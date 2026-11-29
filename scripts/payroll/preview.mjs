import {calculateNet2026,wageTax2026} from './net2026.mjs';
const $=id=>document.getElementById(id),locale=document.documentElement.lang;
const labels={
 tr:{wageTaxCents:'Ücret vergisi',soliCents:'Dayanışma vergisi',churchCents:'Kilise vergisi',rvCents:'Emeklilik sigortası',avCents:'İşsizlik sigortası',kvCents:'Sağlık sigortası',pvCents:'Bakım sigortası',socialCents:'Toplam sosyal sigorta',netCents:'Tahmini net maaş',error:'Girdileri ve kapsamı kontrol edin. Bu durum için yalnızca ücret vergisi hesabını kullanabilir veya resmî hesaplayıcıya başvurabilirsiniz.'},
 en:{wageTaxCents:'Wage tax',soliCents:'Solidarity surcharge',churchCents:'Church tax',rvCents:'Pension insurance',avCents:'Unemployment insurance',kvCents:'Health insurance',pvCents:'Long-term care insurance',socialCents:'Total social insurance',netCents:'Estimated net pay',error:'Check inputs and scope. Use wage-tax-only mode or an official calculator for unsupported cases.'},
 de:{wageTaxCents:'Lohnsteuer',soliCents:'Solidaritätszuschlag',churchCents:'Kirchensteuer',rvCents:'Rentenversicherung',avCents:'Arbeitslosenversicherung',kvCents:'Krankenversicherung',pvCents:'Pflegeversicherung',socialCents:'Sozialversicherung gesamt',netCents:'Geschätztes Nettoentgelt',error:'Eingaben und Geltungsbereich prüfen. Bei nicht unterstützten Fällen nur Lohnsteuer berechnen oder amtlichen Rechner verwenden.'}
}[locale];
const fmt=new Intl.NumberFormat({tr:'tr-DE',en:'en-GB',de:'de-DE'}[locale],{style:'currency',currency:'EUR'});
$('taxClass').addEventListener('change',()=>{$('factor').disabled=$('taxClass').value!=='4';if($('factor').disabled)$('factor').value='';$('child').disabled=Number($('taxClass').value)>=5;if($('child').disabled)$('child').value=0;});
$('pvz').addEventListener('change',()=>{if($('pvz').checked)$('pva').value=0;$('pva').disabled=$('pvz').checked;});
$('payroll').addEventListener('input',()=>{$('result').replaceChildren();});
$('payroll').addEventListener('submit',e=>{e.preventDefault();$('result').replaceChildren();
 try{
 const n=(id,m=1)=>Math.round(Number($(id).value)*m);
 const o={grossCents:n('gross',100),taxClass:n('taxClass'),factorThousandths:$('factor').value?n('factor',1000):null,childAllowanceTenths:n('child',10),extraRateHundredths:n('extra',100),childlessSurcharge:$('pvz').checked,pvDiscountCount:n('pva'),saxonEmployment:$('sax').checked,churchRate:n('church'),scopeConfirmed:$('scope').checked};
 const r=$('taxOnly').checked?wageTax2026(o):calculateNet2026(o);
 const dl=document.createElement('dl');for(const [k,v] of Object.entries(r)){if(!labels[k])continue;const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=labels[k];dd.textContent=fmt.format(v/100);dd.dataset.metric=k;dl.append(dt,dd);}$('result').append(dl);
 }catch{$('result').textContent=labels.error;}
});
