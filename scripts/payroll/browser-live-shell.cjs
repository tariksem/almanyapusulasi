// Post-deploy smoke test against the actual production origin.
// The embedding host is a controlled HTTPS test document, not a public third-party site.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:process.env.AP_BROWSER_CHANNEL||'chrome',headless:true});
 const origin='https://almanyapusulasi.de';
 const base='/brutto-netto-hesaplayici-2026/';
 const paths={tr:base,en:'/en'+base,de:'/de'+base};
 try{
  for(const lang of ['tr','en','de']){
   const page=await browser.newPage({viewport:{width:390,height:844}});
   await page.addInitScript(()=>{
    try{localStorage.setItem('ap_cookie_consent','rejected')}catch{}
    Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.__testShare=data;}});
   });
   const res=await page.goto(origin+paths[lang],{waitUntil:'load'});
   assert.equal(res.status(),200);
   await page.locator('.ap-lang-picker').waitFor({state:'visible'});
   for(const code of ['tr','en','de'])assert.equal(await page.locator('.ap-lang-picker a[hreflang='+code+']').getAttribute('href'),paths[code]);
   assert.equal(await page.locator('.footer-brand-name').textContent(),'Almanya Pusulası');
   assert.equal(await page.locator('.site-brand-copy strong').textContent(),'Almanya Pusulası');
   assert.equal(await page.locator('.ap-share-page .ap-share-label').textContent(),{tr:'Paylaş',en:'Share',de:'Teilen'}[lang]);
   await page.locator('.ap-share-page .ap-native').click();
   const payload=await page.evaluate(()=>window.__testShare);
   assert(payload&&payload.url.startsWith(origin+paths[lang]));
   // Test actual cross-origin HTTPS framing in Chromium; only the parent document is mocked.
   await page.route('https://embed-test.invalid/',r=>r.fulfill({contentType:'text/html',body:'<iframe src="'+origin+paths[lang]+'?embed=1" width="390" height="850"></iframe>'}));
   await page.goto('https://embed-test.invalid/');
   const frame=page.frameLocator('iframe');
   await frame.locator('html.payroll-embed').waitFor({timeout:20000});
   await frame.locator('#pvz').check();await frame.locator('#scope').check();
   await frame.locator('#payroll button[type=submit]').click();
   assert((await frame.locator('[data-metric=netCents]').textContent()).replace(/\D/g,'').includes('260550'));
   assert.equal(await frame.locator('.payroll-share-row').isVisible(),false);
   console.log(lang,'PASS: live shell, canonical brand, localized sharing API payload, HTTPS cross-origin iframe calculation');
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
