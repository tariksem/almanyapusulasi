from compare_bmf import URL
import urllib.request as u,urllib.parse as p,http.cookiejar
from lxml import html,etree
s=u.build_opener(u.HTTPCookieProcessor(http.cookiejar.CookieJar()))
d=html.fromstring(s.open(URL,timeout=20).read());f=d.get_element_by_id('bl_form')
data={}
for e in f.xpath('.//input[@name]|.//select[@name]'):
 if e.tag=='select':data[e.get('name')]=(e.xpath('option[@selected]') or e.xpath('option'))[0].get('value')
 elif e.get('type') not in ('submit','button','checkbox','radio'):data[e.get('name')]=e.get('value','')
data['bl_form:in_steuerklasse']='7'
ajax=dict(data,**{'javax.faces.partial.ajax':'true','javax.faces.source':'bl_form:in_steuerklasse','javax.faces.partial.execute':'bl_form:in_steuerklasse bl_form:div_faktor bl_form:div_kindfreibetrag bl_form:render_in_betragLohnZu bl_form:render_in_betragLohnAb','javax.faces.partial.render':'bl_form:div_faktor bl_form:div_kindfreibetrag','javax.faces.behavior.event':'change','javax.faces.partial.event':'change'})
r=s.open(u.Request(URL,data=p.urlencode(ajax).encode(),headers={'Faces-Request':'partial/ajax','X-Requested-With':'XMLHttpRequest'}),timeout=25);raw=r.read();open('factor-ajax.xml','wb').write(raw)
root=etree.fromstring(raw)
for x in root.xpath('//update'):
 if 'ViewState' in x.get('id',''):data['javax.faces.ViewState']=x.text
 if x.get('id')=='bl_form:div_faktor':
  h=html.fromstring(x.text);print([(z.get('name'),z.get('value')) for z in h.xpath('//input')])
  for z in h.xpath('//input[@name]'):data[z.get('name')]='0,900'
data.update({'bl_form:in_geburtsjahr':'1990','bl_form:in_steuerklasse':'7','bl_form:in_kinderfrei':'0.5','bl_form:in_kirchensteuer':'WAHL','bl_form:in_lohnart':'2','bl_form:in_bruttolohn':'4200,00','bl_form:in_zusatzBeiKv':'2,90','bl_form:in_pv':'0','bl_form:in_pva':'0','bl_form:income_bl':'Berechnen'})
r=s.open(URL,data=p.urlencode(data).encode(),timeout=25);print(r.status,r.url);d=html.fromstring(r.read())
for e in d.xpath('//*[contains(@id,"out_result")]'):print(e.get('id'),e.text_content().strip())
