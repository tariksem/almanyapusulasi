import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'d32-visual-'));
const preview=path.join(dir,'D32.html');
fs.writeFileSync(preview,gunzipSync(fs.readFileSync(new URL('./d32-preview.html.gz',import.meta.url))));
const out=process.env.ACADEMY_SCREENSHOTS||'audit-output/academy-v18';
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,channel:'chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
const url=pathToFileURL(preview).href;
async function ready(page){
  await page.goto(url);
  await page.waitForFunction(()=>document.body.classList.contains('js-enabled'));
  await page.evaluate(()=>document.fonts.ready);
}
// Reusable fold gate: first visible authored lesson, with no unit-specific or German-text selectors.
// Not applied to desktop/tablet or to a learner's deep link/return scroll.
async function firstWinFold(page){
  const stats=await page.locator('[data-ref-panel]:not([hidden]) .ref-first-win').first().evaluate(node=>{
    const r=node.getBoundingClientRect();
    return {top:Math.round(r.top),height:Math.round(r.height),
      visible:Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0)),
      fraction:Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0))/r.height};
  });
  assert.ok(stats.top<=600,'firstWin top must be <=600px: '+JSON.stringify(stats));
  assert.ok(stats.fraction>=.5,'at least half of firstWin must be visible: '+JSON.stringify(stats));
  return stats;
}
try{
 for(const [width,height] of [[375,667],[768,1024],[1280,900]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await ready(page);
  const compact=width<1024;
  const stats=await page.evaluate(()=>{const R=s=>document.querySelector(s).getBoundingClientRect();return {
    width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,
    detailsOpen:document.querySelector('.ref-route-details').open,sidebarPosition:getComputedStyle(document.querySelector('.ref-sidebar')).position,
    firstWinTop:Math.round(R('#l01 .ref-first-win').top),firstWinHeight:Math.round(R('#l01 .ref-first-win').height),
    firstWinWidth:Math.round(R('#l01 .ref-first-win').width),illustrationWidth:Math.round(R('#l01 .ref-first-win .ref-illustration').width),
    summaryHeight:Math.round(R('.ref-route-details summary').height),
    statusTargets:document.querySelectorAll('[data-ref-completion]').length,svgHidden:document.querySelectorAll('.ref-illustration svg[aria-hidden=true]').length,
    svgNamed:document.querySelectorAll('.ref-illustration svg[aria-label]').length,
    lessonProgress:document.querySelector('#l01 .ref-block-nav p').textContent,
    unitAboutClosed:document.querySelector('.d32-unit-about')?.open===false,
    compact:document.body.classList.contains('d32-compact')
  }});
  if(width===375)stats.fold=await firstWinFold(page);
  console.log('D32_VISUAL_QA '+JSON.stringify(stats));
  await page.screenshot({path:path.join(out,'d32-'+width+'-initial.png')});
  await page.locator('#l01 .ref-first-win').screenshot({path:path.join(out,'d32-'+width+'-guten-tag.png')});
  assert.equal(stats.scrollWidth,width,'viewport overflow');
  assert.equal(stats.detailsOpen,!compact);
  assert.equal(stats.sidebarPosition,compact?'static':'sticky');
  assert.equal(stats.compact,compact);
  assert.equal(stats.statusTargets,10);assert.equal(stats.svgHidden,9);assert.equal(stats.svgNamed,3);
  if(compact){
    assert.ok(stats.summaryHeight>=44);
    assert.equal(stats.unitAboutClosed,true);
    assert.match(stats.lessonProgress,/Ders 1\/6 · Blok\s*1 \/ 3/);
    await page.locator('.d32-unit-about > summary').click();
    assert.equal(await page.locator('.d32-unit-about').evaluate(x=>x.open),true);
    assert.ok(await page.locator('.d32-unit-about .ref-progress').isVisible());
    assert.ok(await page.locator('.d32-unit-about .ref-meta').isVisible());
    await page.locator('.d32-unit-about > summary').click();
    const firstWin=page.locator('#l01 .ref-first-win');
    const about=page.locator('#l01 .d32-lesson-about');
    const list=page.locator('#l01 .d32-block-list');
    assert.equal(await about.evaluate(x=>x.open),false);
    assert.equal(await list.evaluate(x=>x.open),false);
    assert.ok((await about.boundingBox()).y >= (await firstWin.boundingBox()).y+(await firstWin.boundingBox()).height-1);
    await about.locator(':scope > summary').focus();await page.keyboard.press('Enter');
    assert.equal(await about.evaluate(x=>x.open),true);
    assert.ok(await about.locator('.ref-goal').isVisible());
    assert.ok(await about.locator('.ref-recall').isVisible());
    await about.locator(':scope > summary').click();
    await list.locator(':scope > summary').click();
    await list.locator('[data-block-link]').nth(1).click();
    await page.waitForFunction(()=>location.hash==='#block-l01-kurzgespraech');
    assert.equal(await page.locator('#l01 [data-block-progress]').getAttribute('max'),'3');
    assert.equal(await page.locator('#l01 [data-block-progress]').evaluate(e=>e.value),2);
    await page.locator('.ref-route-details summary').click();
    assert.equal(await page.locator('.ref-route-details').evaluate(x=>x.open),true);
  }
  assert.ok(await page.locator('[data-ref-step=l01]').evaluate(x=>x.getBoundingClientRect().height>=44));
  await page.locator('[data-ref-step=l02]').click();
  await page.waitForFunction(()=>!document.querySelector('#l02').hidden);
  assert.match(await page.locator('[data-route-current]').textContent(),/Ders 2 \/ 6/);
  if(compact){
    assert.equal(await page.locator('.ref-route-details').evaluate(x=>x.open),false);
    const max=await page.locator('#l02 [data-block-progress]').getAttribute('max');
    assert.match(await page.locator('#l02 .ref-block-nav p').textContent(),new RegExp('Ders 2/6 · Blok\\s*1 / '+max));
  }
  await page.evaluate(()=>{state.completed.push('l01');refresh()});
  assert.match(await page.locator('[data-ref-step=l01] [data-ref-completion]').textContent(),/Tamamlandı/);
  if(compact)await page.locator('.ref-route-details summary').click();
  assert.match(await page.locator('[data-ref-step=l01]').ariaSnapshot(),/Tamamlandı/);
  assert.deepEqual(errors,[]);
  await page.close();
 }
 const resize=await browser.newPage({viewport:{width:375,height:667}});
 await ready(resize);
 const idCount=await resize.locator('[id]').count();
 await resize.setViewportSize({width:1280,height:900});
 await resize.waitForFunction(()=>!document.body.classList.contains('d32-compact'));
 assert.ok(await resize.locator('.ref-hero > .ref-progress').isVisible());
 assert.ok(await resize.locator('#l01 .ref-block-nav ol').isVisible());
 assert.equal(await resize.locator('.d32-unit-about').count(),0);
 await resize.setViewportSize({width:375,height:667});
 await resize.waitForFunction(()=>document.body.classList.contains('d32-compact'));
 assert.equal(await resize.locator('[id]').count(),idCount);
 assert.equal(await resize.locator('.d32-unit-about').count(),1);
 await resize.evaluate(()=>scrollTo(0,0));
 await firstWinFold(resize);
 console.log('PASS responsive resize restores original desktop layout/IDs and mobile fold gate.');
 // Freshly entered lesson (not a deep link); exercise the same threshold for every authored lesson.
 const lessonIds=await resize.locator('.ref-structured-lesson').evaluateAll(panels=>panels.map(p=>p.id));
 for(const id of lessonIds){
   await resize.evaluate(id=>{show(id,false);window.scrollTo(0,0)},id);
   const fold=await firstWinFold(resize);
   console.log('D32_LESSON_FOLD '+id+' '+JSON.stringify(fold));
 }
 await resize.close();
}finally{await browser.close();fs.rmSync(dir,{recursive:true,force:true});}
