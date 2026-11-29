"""Compare synthetic scenarios against the public BMF calculator (no user data)."""
import urllib.request as u, urllib.parse as p, http.cookiejar, re, time
from decimal import Decimal
from lxml import html
from pap_prototype import payroll
URL='https://www.bmf-steuerrechner.de/bl/bl2026/eingabeformbl2026.xhtml'
# id, gross EUR, class, ZKF, PV surcharge, Saxony, children discount, church state, extra
CASES=[
('I-basic',4000,1,'0',1,0,0,'WAHL','2.90'),
('II-parent',3400,2,'1',0,0,0,'WAHL','2.90'),
('III-married',5200,3,'1',0,0,0,'WAHL','2.90'),
('IV-married',4200,4,'0.5',0,0,0,'WAHL','2.90'),
('V-married',3600,5,'0',0,0,0,'WAHL','2.90'),
('VI-second-job',3000,6,'0',1,0,0,'WAHL','2.90'),
('I-Saxony',4500,1,'0',1,1,0,'WAHL','3.20'),
('I-two-children',4700,1,'1',0,0,1,'NRW','2.90'),
('IV-three-children',5500,4,'1.5',0,1,2,'SACHSEN','3.20'),
('I-high-income',11000,1,'0',1,0,0,'BAYERN','2.90'),
]
def ref(gross,stkl,zkf,pvz,pvs,pva,church,extra):
 s=u.build_opener(u.HTTPCookieProcessor(http.cookiejar.CookieJar()))
 d=html.fromstring(s.open(URL,timeout=20).read());f=d.get_element_by_id('bl_form')
 data={}
 for e in f.xpath('.//input[@name]|.//select[@name]'):
  if e.tag=='select':data[e.get('name')]=(e.xpath('option[@selected]') or e.xpath('option'))[0].get('value')
  elif e.get('type') not in ('submit','button','checkbox','radio'):data[e.get('name')]=e.get('value','')
 opts=[x.get('value') for x in f.xpath('.//select[@id="bl_form:in_kirchensteuer"]/option')]
 if church not in opts:
  church=next(x for x in opts if x.replace('_','').replace('-','')==church)
 data.update({'bl_form:in_geburtsjahr':'1990','bl_form:in_steuerklasse':str(stkl),'bl_form:in_kinderfrei':str(float(zkf)),'bl_form:in_kirchensteuer':church,'bl_form:in_lohnart':'2','bl_form:in_bruttolohn':f'{gross},00','bl_form:in_zusatzBeiKv':extra.replace('.',','),'bl_form:in_pv':str(pvz+2*pvs),'bl_form:in_pva':str(pva),'bl_form:income_bl':'Berechnen'})
 r=s.open(URL,data=p.urlencode(data).encode(),timeout=25)
 d=html.fromstring(r.read()); out={}
 for key,element in [('LSTLZZ','out_result_ls'),('SOLZLZZ','out_result_solzu'),('CHURCH','out_result_KV')]:
  nodes=d.xpath(f'//*[@id="{element}"]')
  if nodes:
   m=re.search(r'([\d.]+,\d\d)\s*Euro',nodes[0].text_content())
   if m:out[key]=Decimal(m.group(1).replace('.','').replace(',','.'))*100
 if not {'LSTLZZ','SOLZLZZ'}<=out.keys():raise ValueError('Reference result not returned: '+r.url)
 return out
if __name__=='__main__':
 for row in CASES:
  label,g,stkl,zkf,pvz,pvs,pva,church,extra=row
  try:
   refout=ref(*row[1:]); local=payroll('pap2026.xml',RE4=g*100,LZZ=2,STKL=stkl,ZKF=zkf,PVZ=pvz,PVS=pvs,PVA=pva,R=int(church!='WAHL'),KVZ=extra)
   local['CHURCH']=(local['BK']*(Decimal('0.08') if church=='BAYERN' else Decimal('0.09') if church!='WAHL' else Decimal(0))).quantize(Decimal(1),rounding=__import__('decimal').ROUND_DOWN)
   print(label,'reference',refout,'prototype',{k:local[k] for k in refout},'PASS' if all(local[k]==v for k,v in refout.items()) else 'FAIL',flush=True)
  except Exception as e:print(label,'UNVERIFIED',repr(e),flush=True)
