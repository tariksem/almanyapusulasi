"""Generate a browser-safe module from the SHA-pinned BMF XML. No runtime XML or eval."""
import hashlib, re, xml.etree.ElementTree as ET
from pathlib import Path
from pap_prototype import SHA
raw=Path('pap2026.xml').read_bytes()
assert hashlib.sha256(raw).hexdigest()==SHA
root=ET.fromstring(raw)
def expr(s):
 return s.replace('{','[').replace('}',']')
def block(n,indent='  '):
 out=[]
 for c in n:
  if c.tag=='EVAL': out.append(indent+expr(c.attrib['exec'])+';')
  elif c.tag=='EXECUTE': out.append(indent+c.attrib['method']+'();')
  elif c.tag=='IF':
   out.append(indent+'if ('+expr(c.attrib['expr'])+') {')
   out+=block(c.find('THEN'),indent+'  ')
   out.append(indent+'}')
   if c.find('ELSE') is not None:
    out[-1]+=' else {';out+=block(c.find('ELSE'),indent+'  ');out.append(indent+'}')
  else: raise ValueError(c.tag)
 return out
out=['// Generated from official BMF Lohnsteuer2026 XML; SHA-256 '+SHA,
     '// Regenerate using compile_pap.py. Do not hand edit.',
     "import { BigDecimal } from './decimal.mjs';",
     'export function pap2026(input = {}) {']
for tag in ('CONSTANT','INPUT','INTERNAL','OUTPUT'):
 for x in root.findall('.//'+tag):
  a=x.attrib; n=a['name']; t=a['type']; v=a.get('value',a.get('default','BigDecimal.ZERO' if t=='BigDecimal' else '0'))
  if tag=='INPUT':
   cv='BigDecimal.valueOf' if t=='BigDecimal' else 'Number'
   v=f'Object.hasOwn(input, "{n}") ? {cv}(input.{n}) : {expr(v)}'
  else:v=expr(v)
  out.append('  let '+n+' = '+v+';')
for m in root.findall('.//METHOD'):
 out+=['  function '+m.attrib['name']+'() {',*block(m,'    '),'  }']
out+=block(root.find('.//MAIN'))
out.append('  return {'+', '.join(x.attrib['name']+': '+x.attrib['name']+'.longValue()' for x in root.findall('.//OUTPUT'))+'};')
out.append('}')
Path('pap2026.mjs').write_text('\n'.join(out)+'\n')
