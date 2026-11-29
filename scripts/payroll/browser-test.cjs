const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({...(process.env.AP_BROWSER_CHANNEL?{channel:process.env.AP_BROWSER_CHANNEL}:{executablePath:'/usr/bin/chromium'}),args:['--no-sandbox'],headless:true});try{
for(const lang of ['tr','en','de']){
 const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:8765/preview-'+lang+'.html');
 await page.locator('#pvz').check();await page.locator('#scope').check();await page.locator('button[type=submit]').click();
 const output=await page.locator('[data-metric=netCents]').textContent();assert(output&&output.replace(/\D/g,'').includes('260550'));
 await page.locator('#taxClass').selectOption('4');await page.locator('#gross').fill('4200');await page.locator('#factor').fill('0.900');await page.locator('#child').fill('0.5');await page.locator('#pvz').uncheck();await page.locator('button[type=submit]').click();
 assert((await page.locator('[data-metric=wageTaxCents]').textContent()).replace(/\D/g,'').includes('52358'));
 await page.locator('#taxClass').selectOption('6');await page.locator('button[type=submit]').click();assert.equal(await page.locator('[data-metric=netCents]').count(),0);
 await page.locator('#taxOnly').check();await page.locator('button[type=submit]').click();assert.equal(await page.locator('[data-metric=wageTaxCents]').count(),1);
 assert.equal(await page.locator('[data-metric=netCents]').count(),0);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.deepEqual(errors,[]);
 console.log(lang,'PASS: base, factor, unsupported class VI, wage-only, responsive');await page.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
