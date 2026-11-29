"""Offline research implementation of the official 2026 BMF XML PAP.
Not a production calculator. The XML is pinned, fetched from the public BMF source.
"""
from decimal import Decimal, ROUND_DOWN, ROUND_UP, localcontext
import hashlib, xml.etree.ElementTree as ET
from pathlib import Path
from types import SimpleNamespace
from dataclasses import dataclass
SHA='63d8981646d139eba2f4dd990c13b43c4fb3883b402a5a40cddf253aa7aa96b4'
SOURCE='https://www.bmf-steuerrechner.de/javax.faces.resource/daten/xmls/Lohnsteuer2026.xml.xhtml'
@dataclass(frozen=True)
class D:
    v: Decimal
    def __init__(self,x=0): object.__setattr__(self,'v',Decimal(str(x.v if isinstance(x,D) else x)))
    def add(self,x): return D(self.v+D(x).v)
    def subtract(self,x): return D(self.v-D(x).v)
    def multiply(self,x): return D(self.v*D(x).v)
    def divide(self,x,scale=None,mode=None):
        q=D(self.v/D(x).v)
        return q if scale is None else q.setScale(scale,mode)
    def setScale(self,scale,mode): return D(self.v.quantize(Decimal(1).scaleb(-scale),rounding=mode))
    def compareTo(self,x): return (self.v>D(x).v)-(self.v<D(x).v)
    def longValue(self): return int(self.v)
    def __str__(self): return str(self.v)
BD=SimpleNamespace(valueOf=D,ZERO=D(0),ONE=D(1),ROUND_UP=ROUND_UP,ROUND_DOWN=ROUND_DOWN)
def payroll(xml, **inputs):
    raw=Path(xml).read_bytes()
    if hashlib.sha256(raw).hexdigest()!=SHA: raise ValueError('Unreviewed BMF XML version')
    root=ET.fromstring(raw)
    env={'BigDecimal':BD}
    def ev(expr):
        # Only reviewed, SHA-pinned BMF expressions are evaluated; no input text is executed.
        return eval(expr.replace('&&',' and ').replace('||',' or ').replace('{','[').replace('}',']'),{'__builtins__':{}},env)
    permitted={i.attrib['name'] for i in root.findall('.//INPUT')}
    if set(inputs)-permitted: raise ValueError('Unknown PAP parameter')
    for tag in ('CONSTANT','INPUT','INTERNAL','OUTPUT'):
        for x in root.findall('.//'+tag):
            a=x.attrib;name=a['name'];typ=a['type'];value=a.get('value',a.get('default'))
            env[name]=ev(value) if value is not None else (D() if typ=='BigDecimal' else 0)
            if tag=='INPUT' and name in inputs:env[name]=D(inputs[name]) if typ=='BigDecimal' else int(inputs[name]) if typ=='int' else Decimal(str(inputs[name]))
    methods={m.attrib['name']:m for m in root.findall('.//METHOD')}
    def run(node):
        for child in node:
            if child.tag=='EVAL':
                target,expr=child.attrib['exec'].split('=',1);env[target.strip()]=ev(expr.strip())
            elif child.tag=='EXECUTE':run(methods[child.attrib['method']])
            elif child.tag=='IF':
                branch=child.find('THEN' if ev(child.attrib['expr']) else 'ELSE')
                if branch is not None:run(branch)
            else:raise ValueError(child.tag)
    with localcontext() as ctx:
        ctx.prec=60
        run(root.find('.//MAIN'))
    return {x.attrib['name']:env[x.attrib['name']].v for x in root.findall('.//OUTPUT')}
if __name__=='__main__':
    for i in range(1,7):
        print(i,payroll('pap2026.xml',RE4=400000,LZZ=2,STKL=i,KVZ='2.90',PVZ=1,R=1))
