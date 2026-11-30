import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'d3-visual-'));
const preview=path.join(dir,'D3.html');
fs.writeFileSync(preview,gunzipSync(fs.readFileSync(new URL('./d3-preview.html.gz',import.meta.url))));
const out=process.env.ACADEMY_SCREENSHOTS||'audit-output/academy-v18';
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,channel:'chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
try{
 for(const [width,height] of [[375,667]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(pathToFileURL(preview).href);
  await page.waitForFunction(()=>document.body.classList.contains('js-enabled'));
  await page.evaluate(()=>document.fonts.ready);
  const stats=await page.evaluate(()=>{const R=s=>document.querySelector(s).getBoundingClientRect();return {width:innerWidth,scrollWidth:document.documentElement.scrollWidth,detailsOpen:document.querySelector('.ref-route-details').open,sidebarPosition:getComputedStyle(document.querySelector('.ref-sidebar')).position,firstWinTop:Math.round(R('#l01 .ref-first-win').top),firstWinWidth:Math.round(R('#l01 .ref-first-win').width),illustrationWidth:Math.round(R('#l01 .ref-first-win .ref-illustration').width),summaryHeight:Math.round(R('.ref-route-details summary').height),statusTargets:document.querySelectorAll('[data-ref-completion]').length,svgHidden:document.querySelectorAll('.ref-illustration svg[aria-hidden=true]').length,svgNamed:document.querySelectorAll('.ref-illustration svg[aria-label]').length}});
  const breakdown=await page.evaluate(()=>{
   const elements=[
    ['Marka başlığı','.site-header'],['Prototip etiketi','.preview-switch'],['Akademi ve diller','.academy-header'],['Sayfa yolu','.breadcrumb'],['Ünite giriş başlığı','.ref-hero .eyebrow'],['Ünite başlığı','.ref-hero h1'],['Ünite hedefi','.ref-hero p'],['Ünite istatistikleri','.ref-meta'],['Ünite ilerlemesi ve notu','.ref-progress'],['Dilbilgisi haritası','.ref-grammar'],['Ders rotası','.ref-sidebar'],['Ders başlığı','#l01 .ref-section-head'],['Ders hedefi','#l01 .ref-goal'],['Hatırlama','#l01 .ref-recall'],['Blok navigasyonu','#l01 .ref-block-nav'],['Blok üst satır','#l01 .ref-block-kicker'],['Blok başlığı','#l01 .ref-learning-block h3'],['Blok hedefi','#l01 .ref-block-goal'],['İlk öğrenme kartı','#l01 .ref-first-win']
   ];
   return elements.map(([name,sel])=>{const r=document.querySelector(sel).getBoundingClientRect();return {name,top:Math.round(r.top),bottom:Math.round(r.bottom),height:Math.round(r.height)}})
  });
  console.log('D31_BREAKDOWN '+JSON.stringify(breakdown));
  await page.screenshot({path:path.join(out,'d3-'+width+'-initial.png')});
  await page.locator('#l01 .ref-first-win').screenshot({path:path.join(out,'d3-'+width+'-guten-tag.png')});
  assert.equal(stats.scrollWidth,width,'viewport overflow');
  assert.equal(stats.detailsOpen,width>760);
  assert.equal(stats.sidebarPosition,width>760?'sticky':'static');
  assert.equal(stats.statusTargets,10);assert.equal(stats.svgHidden,9);assert.equal(stats.svgNamed,3);
  if(width<=760){assert.ok(stats.summaryHeight>=44);await page.locator('.ref-route-details summary').click();assert.equal(await page.locator('.ref-route-details').evaluate(x=>x.open),true);}
  assert.ok(await page.locator('[data-ref-step=l01]').evaluate(x=>x.getBoundingClientRect().height>=44));
  await page.locator('[data-ref-step=l02]').click();
  await page.waitForFunction(()=>!document.querySelector('#l02').hidden);
  assert.match(await page.locator('[data-route-current]').textContent(),/Ders 2 \/ 6/);
  if(width<=760)assert.equal(await page.locator('.ref-route-details').evaluate(x=>x.open),false);
  await page.evaluate(()=>{state.completed.push('l01');refresh()});
  assert.match(await page.locator('[data-ref-step=l01] [data-ref-completion]').textContent(),/Tamamlandı/);
  if(width<=760)await page.locator('.ref-route-details summary').click();
  assert.match(await page.locator('[data-ref-step=l01]').ariaSnapshot(),/Tamamlandı/);
  assert.deepEqual(errors,[]);
  console.log('D3 VISUAL QA',JSON.stringify(stats));
  await page.close();
 }
}finally{await browser.close();fs.rmSync(dir,{recursive:true,force:true});}
