import {calculateNet2026,wageTax2026} from './net2026.mjs';
const $=id=>document.getElementById(id), lang=document.documentElement.lang;
const t={
tr:['Ücret vergisi','Dayanışma vergisi','Kilise vergisi','Emeklilik sigortası','İşsizlik sigortası','Sağlık sigortası','Bakım sigortası','Toplam sosyal sigorta','Tahmini net maaş','Kira sonrası bakiye','Girdilerinizi ve hesaplama kapsamını kontrol edin.','Sonuç ve bağlantı kopyalandı.','Bağlantı kopyalandı.','Paylaşım veya kopyalama yapılamadı.','Tahmini maaş sonucu'],
en:['Wage tax','Solidarity surcharge','Church tax','Pension insurance','Unemployment insurance','Health insurance','Long-term care insurance','Total social insurance','Estimated net pay','Balance after rent','Check your inputs and calculation scope.','Result and link copied.','Link copied.','Sharing or copying failed.','Estimated salary result'],
de:['Lohnsteuer','Solidaritätszuschlag','Kirchensteuer','Rentenversicherung','Arbeitslosenversicherung','Krankenversicherung','Pflegeversicherung','Sozialversicherung gesamt','Geschätztes Nettoentgelt','Betrag nach Miete','Bitte Eingaben und Geltungsbereich prüfen.','Ergebnis und Link kopiert.','Link kopiert.','Teilen oder Kopieren fehlgeschlagen.','Geschätztes Gehaltsergebnis']
}[lang];
const keys=['wageTaxCents','soliCents','churchCents','rvCents','avCents','kvCents','pvCents','socialCents','netCents','afterRentCents'];
const fmt=new Intl.NumberFormat({tr:'tr-DE',en:'en-GB',de:'de-DE'}[lang],{style:'currency',currency:'EUR'});
const url=new URL(location.pathname,'https://almanyapusulasi.de').href;
let last=null;
function reset(){last=null;$('result').replaceChildren();$('shareResult').disabled=true;$('shareStatus').textContent='';}
function sync(){const k=Number($('taxClass').value);$('factor').disabled=k!==4;if(k!==4)$('factor').value='';$('child').disabled=k>=5;if(k>=5)$('child').value=0;$('pva').disabled=$('pvz').checked;if($('pvz').checked)$('pva').value=0;}
$('payroll').addEventListener('input',()=>{sync();reset();});
$('payroll').addEventListener('change',()=>{sync();reset();});
$('payroll').addEventListener('submit',e=>{e.preventDefault();reset();try{
 const n=(id,m=1)=>Math.round(Number($(id).value)*m);
 const o={grossCents:n('gross',100),taxClass:n('taxClass'),factorThousandths:$('factor').value?n('factor',1000):null,childAllowanceTenths:n('child',10),extraRateHundredths:n('extra',100),childlessSurcharge:$('pvz').checked,pvDiscountCount:n('pva'),saxonEmployment:$('sax').checked,churchRate:n('church'),scopeConfirmed:$('scope').checked};
 if(!o.scopeConfirmed)throw Error('scope');
 // Voluntary coverage and employer subsidy handling are not independently validated.
 if(!$('taxOnly').checked && o.grossCents>645000)throw Error('scope');
 const r=$('taxOnly').checked?wageTax2026(o):calculateNet2026(o);
 if('netCents' in r&&$('rent').value!==''){const rent=n('rent',100);if(!Number.isSafeInteger(rent)||rent<0)throw Error('rent');r.afterRentCents=r.netCents-rent;}
 const dl=document.createElement('dl');for(const [i,k] of keys.entries()){if(!(k in r))continue;const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=t[i];dd.textContent=fmt.format(r[k]/100);dd.dataset.metric=k;dl.append(dt,dd);}
 $('result').append(dl);last=r;$('shareResult').disabled=false;
 }catch{$('result').textContent=t[10];}
});
$('shareResult').addEventListener('click',async()=>{if(!last)return;const text=keys.filter(k=>k in last).map(k=>t[keys.indexOf(k)]+': '+fmt.format(last[k]/100)).join('\n');try{if(navigator.share){await navigator.share({title:t[14],text,url});}else{await navigator.clipboard.writeText(text+'\n'+url);$('shareStatus').textContent=t[11];}}catch(e){if(e.name!=='AbortError')$('shareStatus').textContent=t[13];}});
$('copyToolLink').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(url);$('shareStatus').textContent=t[12];}catch{$('shareStatus').textContent=url;}});
if(new URLSearchParams(location.search).get('embed')==='1')document.documentElement.classList.add('payroll-embed');
sync();reset();
