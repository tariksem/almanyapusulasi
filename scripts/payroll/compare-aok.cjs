const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url='https://www.aok.de/fk/nordwest/tools/rechner/gehaltsrechner/';
const cases=[
 [400000,1,0,1,'NW',0,0,290,null],
 [340000,2,10,0,'NW',1,0,290,null],
 [520000,3,10,0,'NW',1,0,290,null],
 [420000,4,5,0,'NW',1,0,290,900],
 [360000,5,0,0,'NW',1,0,290,null],
 [450000,1,0,1,'SN',0,0,320,null],
 [470000,1,10,0,'NW',2,9,290,null],
 [550000,4,15,0,'SN',3,9,320,null],
 [620000,1,0,1,'BY',0,8,269,null],
 [200006,1,0,1,'NW',0,0,269,null],
];
const money=(s)=>{assert.match(s,/\d/);return Math.round(Number(s.replace(/[^\d,.-]/g,'').replace(/\./g,'').replace(',','.'))*100)};
(async()=>{
 const {calculateNet2026}=await import('./net2026.mjs');
 const browser=await chromium.launch({channel:process.env.AP_BROWSER_CHANNEL||'chrome',headless:true});
 try {
 const page=await browser.newPage({locale:'de-DE'});
 page.setDefaultTimeout(12000);
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
 const select=async(id,val)=>page.locator('#'+id).selectOption(String(val),{force:true});
 const check=async(id)=>page.locator('#'+id).evaluate(el=>{el.click();if(!el.checked)throw Error('not checked '+el.id)});
 const fill=async(id,val)=>{const el=page.locator('#'+id);await el.evaluate((e,v)=>{if(window.jQuery&&e.hasAttribute('data-autonum')){window.jQuery(e).autoNumeric('set',v).trigger('change').trigger('blur')}else{e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}));}},String(val));};
 await select('pre_landesaok','anderekk');
 const gross=page.locator('#an_bruttolohn');
 await gross.waitFor({state:'visible'});
 let failures=0;
 for(const [g,k,z,p,region,children,church,extra,factor] of cases){
 try{
 await select('an_landesaok','anderekk');
 await check('an_monat');
 await select('an_beschaeftigungsort',region);
 await check('an_lohnsteuer'+k);
 await select('an_kinderfreibetrag',z===0?'0':(z/10).toFixed(1));
 await check(p?'an_beitragszuschlag':'an_beitragszuschlag_nein');
 if(!p)await select('an_childrenU25',children);
 await select('an_kirchensteuerort',church?region:'0');
 if(k===4){const el=page.locator('#an_faktorverfahren');if(await el.isChecked()!==!!factor)await el.evaluate(e=>e.click());if(factor)await fill('an_faktor',factor/1000);}
 await fill('an_iz',extra/100);
 await fill('an_bruttolohn',g/100);
 await page.waitForTimeout(300);
 assert.equal(money(await gross.inputValue()),g,'effective gross');
 const fields={wageTaxCents:'an_lohnsteuer',soliCents:'an_solidaritaetszuschlag',churchCents:'an_kirchensteuer_inp',kvCents:'an_krankenversicherung',rvCents:'an_rentenversicherung',avCents:'an_arbeitslosenversicherung',pvCents:'an_pflegeversicherung',netCents:'an_steuernetto'};
 const reference={};
 for(const [key,id] of Object.entries(fields)){const raw=await page.locator('#'+id).evaluate(e=>e.value??e.textContent);reference[key]=money(raw);}
 const local=calculateNet2026({grossCents:g,taxClass:k,childAllowanceTenths:z,childlessSurcharge:!!p,saxonEmployment:region==='SN',pvDiscountCount:Math.max(0,children-1),churchRate:church,extraRateHundredths:extra,factorThousandths:factor,scopeConfirmed:true});
 const diff=Object.fromEntries(Object.entries(reference).map(([key,val])=>[key,local[key]-val]));
 console.log('AOK_CASE',JSON.stringify({g,k,z,p,region,children,church,extra,factor,reference,local,diff}));
 if(Object.values(diff).some(v=>v!==0))failures++;
 }catch(e){failures++;console.error('AOK_CASE_ERROR',g,k,e.message);}
 }
 assert.equal(failures,0,'All 10 independent AOK cases must match to the cent');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
