const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:process.env.AP_BROWSER_CHANNEL||'chrome',headless:true});try{
for(const lang of ['tr','en','de']){
 const page=await browser.newPage({viewport:{width:390,height:844},permissions:['clipboard-read','clipboard-write']});
 await page.addInitScript(()=>{Object.defineProperty(navigator,'share',{value:undefined,configurable:true});});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:8765/')?route.continue():route.abort());
 await page.goto('http://127.0.0.1:8765/'+(lang==='tr'?'':lang+'/')+'brutto-netto-hesaplayici-2026/');
 await page.locator('#pvz').check();await page.locator('#scope').check();await page.locator('#payroll button[type=submit]').click();
 assert((await page.locator('[data-metric=netCents]').textContent()).replace(/\D/g,'').includes('260550'));
 assert((await page.locator('[data-metric=afterRentCents]').textContent()).replace(/\D/g,'').includes('140550'));
 await page.locator('#shareResult').click();
 assert((await page.evaluate(()=>navigator.clipboard.readText())).replace(/\D/g,'').includes('260550'));
 await page.locator('#copyToolLink').click();
 assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'https://almanyapusulasi.de/'+(lang==='tr'?'':lang+'/')+'brutto-netto-hesaplayici-2026/');
 await page.locator('#rent').fill('4000');
 assert(await page.locator('#shareResult').isDisabled());await page.locator('#payroll button[type=submit]').click();
 assert((await page.locator('[data-metric=afterRentCents]').textContent()).includes('-'));
 await page.locator('#gross').fill('6450.01');await page.locator('#payroll button[type=submit]').click();
 assert.equal(await page.locator('[data-metric=netCents]').count(),0);
 await page.locator('#gross').fill('4000');
 await page.locator('#taxClass').selectOption('6');await page.locator('#payroll button[type=submit]').click();
 assert.equal(await page.locator('[data-metric=netCents]').count(),0);
 await page.locator('#taxOnly').check();await page.locator('#payroll button[type=submit]').click();
 assert.equal(await page.locator('[data-metric=wageTaxCents]').count(),1);
 assert.equal(await page.locator('[data-metric=afterRentCents]').count(),0);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(errors,[]);
 await page.goto('http://127.0.0.1:8765/'+(lang==='tr'?'':lang+'/')+'brutto-netto-hesaplayici-2026/?embed=1');
 await page.locator('html.payroll-embed').waitFor();
 assert.equal(await page.locator('.payroll-share-row').isVisible(),false);
 await page.locator('#scope').check();await page.locator('#pvz').check();await page.locator('#payroll button[type=submit]').click();
 assert((await page.locator('[data-metric=netCents]').textContent()).replace(/\D/g,'').includes('260550'));
 assert.deepEqual(errors,[]);
 console.log(lang,'PASS: clipboard, invalidated results, embed, branded page, net, rent deficit, unsupported class VI, wage-only, responsive');
 await page.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
