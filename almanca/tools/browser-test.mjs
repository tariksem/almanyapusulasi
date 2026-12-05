// Browser QA for the pilot; requires Node + Playwright with Chromium available.
// Run from repository root: node almanca/tools/browser-test.mjs
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {languages} from '../content.mjs';
import {loadCatalog,unitRoute} from './catalog.mjs';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
const require=createRequire(import.meta.url);
const { chromium }=require('playwright');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const fixtureOutput=fs.mkdtempSync(path.join(os.tmpdir(),'academy-browser-'));
execFileSync(process.execPath,[path.join(root,'almanca/tools/build.mjs'),'--fixture','--output-dir',fixtureOutput],{stdio:'inherit'});
const fixtureCatalog=loadCatalog(path.join(root,'scripts/tests/academy/catalog.json'));
const synthetic=fixtureCatalog.available.find(u=>u.data),legacyFixture=fixtureCatalog.available.find(u=>u.legacy);
const staticTypes={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.ico':'image/x-icon','.woff2':'font/woff2','.mp3':'audio/mpeg','.json':'application/json; charset=utf-8'};
const server=createServer((req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  let file=path.resolve(root,'.'+pathname);
  if(req.headers['x-academy-fixture']==='1' && (file===root||file.startsWith(root+path.sep))){
   let candidate=path.resolve(fixtureOutput,'.'+pathname);
   if(candidate.startsWith(fixtureOutput+path.sep)&&fs.existsSync(candidate))file=candidate;
  }
  if(!file.startsWith(root+path.sep)&&file!==root&&!file.startsWith(fixtureOutput+path.sep)){res.writeHead(403).end();return;}
  if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
  if(!fs.existsSync(file)){res.writeHead(404).end();return;}
  const stat=fs.statSync(file);
  const type=staticTypes[path.extname(file)]||'application/octet-stream';
  const headers={'Content-Type':type,'Content-Length':stat.size,'Accept-Ranges':'bytes'};
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
  if(range){
   const start=Number(range[1]),end=range[2]?Math.min(Number(range[2]),stat.size-1):stat.size-1;
   if(start>=stat.size||start>end){res.writeHead(416,{'Content-Range':'bytes */'+stat.size}).end();return;}
   res.writeHead(206,{...headers,'Content-Length':end-start+1,'Content-Range':`bytes ${start}-${end}/${stat.size}`});
   fs.createReadStream(file,{start,end}).pipe(res);
  }else{res.writeHead(200,headers);fs.createReadStream(file).pipe(res);}
 }catch(error){res.writeHead(500).end(String(error));}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{channel:'chrome'}),args:['--no-sandbox','--disable-dev-shm-usage']});
const catalog=loadCatalog();
const pilot=catalog.available;
const reference=pilot.find(u=>u.id==='A1-01'), second=pilot.find(u=>u.id==='A1-02');
const langRoot=l=>(l==='tr'?'/':'/'+l+'/')+'almanca/';
const unitPath=(l,u)=>langRoot(l)+unitRoute(u);
const source=JSON.parse(fs.readFileSync(path.join(root,'almanca-akademisi-demo/dinleme-v15-kaynak.json'),'utf8'));
const quality=JSON.parse(fs.readFileSync(path.join(root,'almanca-akademisi-demo/dinleme-v17-kalite.json'),'utf8'));
const baseMap=new Map(source.base_lessons.map(x=>[x.id,x]));
const commMap=new Map(quality.scenarios.map(x=>[x.id,x]));
const errors=[];
let visited=0, audioTests=0, verifiedQuestions=0;
const screenshotDir=process.env.ACADEMY_SCREENSHOTS;
if(screenshotDir)fs.mkdirSync(screenshotDir,{recursive:true});
function watch(page){page.on('pageerror',e=>errors.push(String(e)));}
async function go(page,p){
 const previous=new URL(page.url()),target=new URL(origin+p);
 const response=await page.goto(target.href,{waitUntil:'domcontentloaded'});
 if(response)assert.equal(response.status(),200,p);
 else assert.equal(previous.origin+previous.pathname,target.origin+target.pathname,'Unexpected missing navigation response: '+p);
 await page.waitForFunction(()=>document.body.classList.contains('js-enabled'));
 await page.evaluate(()=>document.fonts.ready);
 await page.waitForFunction(()=>{ const img=document.querySelector('.site-header .site-brand-logo');return window.__apShellReady===true&&img?.complete&&img.naturalWidth>0&&document.documentElement.lang===document.body.dataset.locale; });
}
async function noOverflow(page,p){
 const metrics=await page.evaluate(()=>({
  viewport:document.documentElement.clientWidth,
  width:document.documentElement.scrollWidth,
  bodyFont:getComputedStyle(document.body).fontFamily,
  headingFont:getComputedStyle(document.querySelector('h1')).fontFamily,
  filters:[document.body,document.querySelector('main'),document.querySelector('h1')].map(el=>getComputedStyle(el).filter),
  overflow:[...document.querySelectorAll('body *')].filter(el=>!el.closest('.ap-secondary-nav')&&el.getBoundingClientRect().right>document.documentElement.clientWidth+1&&el.getBoundingClientRect().width>0).slice(0,15).map(el=>({tag:el.tagName,className:String(el.className),right:Math.round(el.getBoundingClientRect().right)})),
 }));
 assert.ok(metrics.width<=metrics.viewport+1,JSON.stringify({p,metrics}));
 assert.match(metrics.bodyFont,/Source Sans 3/);
 assert.match(metrics.headingFont,/Inter/);
 assert.ok(metrics.filters.every(x=>x==='none'));
}
async function openDisclosure(locator){
 if(await locator.count()&&!(await locator.evaluate(el=>el.open)))await locator.locator(':scope > summary').click();
}
async function clickRefStep(page,id){
 await openDisclosure(page.locator('.ref-route-details'));
 await page.locator('[data-ref-step="'+id+'"]').click();
 // Hash navigation dispatches asynchronously. Wait for actual activation and
 // the mobile disclosure to close before another test opens it.
 await page.waitForFunction(step=>{
  const link=document.querySelector('[data-ref-step="'+step+'"]'),panel=document.querySelector('[data-ref-panel="'+step+'"]'),details=document.querySelector('.ref-route-details');
  return location.hash===link?.hash&&link?.getAttribute('aria-current')==='step'&&panel?.hidden===false&&(!details||matchMedia('(min-width: 1024px)').matches||!details.open);
 },id);
}
async function clickUnitStart(page,unit){
 if(unit.data)await clickRefStep(page,unit.steps[0]);
 else await page.locator('[data-step-link="'+unit.steps[0]+'"]').click();
}
async function assertFirstWinFold(page,unit,locale,width,height,lesson){
 await page.evaluate(()=>window.scrollTo({top:0,left:0,behavior:'instant'}));
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const panel=page.locator('[data-ref-panel]:visible');
 const win=panel.locator('.ref-first-win');if(!await win.count())return;
 const art=win.locator('.ref-illustration');
 if(await art.count())await page.waitForFunction(()=>{const img=document.querySelector('[data-ref-panel]:not([hidden]) .ref-first-win .ref-illustration');return img?.complete&&img.naturalWidth>0;});
 const metrics=await win.evaluate(el=>{
  const r=el.getBoundingClientRect(),phrase=el.querySelector('.ref-win-phrase').getBoundingClientRect();
  return {top:r.top,height:r.height,visible:Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0))/r.height,phraseTop:phrase.top,phraseBottom:phrase.bottom, layout:Object.fromEntries([".site-header",".academy-header",".ref-hero",".ref-sidebar",".ref-section-head",".ref-block-nav"].map(s=>{const e=document.querySelector(s);const b=e.getBoundingClientRect();return [s,{top:b.top,height:b.height}]}))};
 });
 const limit=width>=1024?450:600;
 const info=JSON.stringify({unit:unit.id,locale,width,height,lesson,metrics});
 console.log('D32_FOLD '+info);
 if(screenshotDir&&lesson===unit.data.lessons[0].id)
  await page.screenshot({path:path.join(screenshotDir,'P5-'+unit.id+'-'+locale+'-'+width+'x'+height+'.png')});
 assert.ok(metrics.top<=limit, 'First win top exceeds '+limit+'px: '+info);
 assert.ok(metrics.visible>=.5,'Less than half of first win card visible: '+info);
 assert.ok(metrics.phraseBottom<=height+1,'First German phrase must be readable without scrolling: '+info);
}
async function assertUnit(page,u){
 if(u.data){
  assert.equal(await page.locator('[data-ref-panel]').count(),u.data.steps.length);
  assert.equal(await page.locator('[data-ref-panel]:visible').count(),1);
  assert.equal(await page.locator('audio').count(),u.audioCount);
  const model=JSON.parse(await page.locator('#ref-model').textContent());assert.equal(model.exercises.length,u.data.lessons.reduce((n,s)=>n+s.exercises.length,0)+u.data.test.length+u.data.reviews.reduce((n,r)=>n+r.exercises.length,0));
  for(const q of model.exercises.filter(x=>['choice','match','dialogue','truefalse'].includes(x.type))){
   assert.deepEqual(await page.locator('#'+q.id+' .ref-options label span').allTextContents(),q.options);
   assert.equal(await page.locator('#'+q.id+' input[type=radio]').count(),q.options.length);
  }
  for(const id of model.steps){await clickRefStep(page,id);await page.waitForFunction(s=>document.querySelector('[data-ref-panel="'+s+'"]')?.hidden===false,id);await noOverflow(page,id);}
  return;
 }
 const steps=u.steps;
 assert.equal(await page.locator('[data-step]').count(),steps.length);
 assert.equal(await page.locator('[data-step]:visible').count(),1);
 assert.equal(await page.locator('audio').count(),u.audioCount);
 const ids=await page.locator('[data-step]').evaluateAll(els=>els.map(x=>x.dataset.step));
 assert.deepEqual(ids,steps);
 const sourcePrefix=u.legacy.sourcePrefix;
 for(const step of steps.filter(x=>x!=='TEST')){
  const item=step==='COMM'?commMap.get(sourcePrefix+'-COMM'):baseMap.get(sourcePrefix+'-'+step);
  const section=page.locator('[data-step="'+step+'"]');
  assert.equal(await section.locator('audio').getAttribute('src'),'/almanca-akademisi-demo/'+item.audio_path);
  const text=await section.locator('.transcript p').textContent();
  assert.equal(text,item.transcript);
  const questions=step==='COMM'?item.objective:item.questions;
  const rendered=await section.locator('fieldset[data-question-id]').evaluateAll(els=>els.map(el=>({id:el.dataset.questionId,correct:Number(el.dataset.answer),options:[...el.querySelectorAll('.answers label span')].map(v=>v.textContent),evidence:el.querySelector('.evidence span').textContent})));
  assert.deepEqual(rendered,questions.map(q=>({id:q.id,correct:q.answer_index,options:q.options,evidence:q.evidence_de||q.evidence})));
  verifiedQuestions+=rendered.length;
  if(step==='COMM')assert.equal(await section.locator('.model-text').textContent(),item.reflection.model_answer_de);
 }
 for(const step of steps){await page.locator('[data-step-link="'+step+'"]').click();await page.waitForFunction(s=>document.querySelector('[data-step="'+s+'"]')?.hidden===false,step);assert.equal(await page.locator('[data-step]:visible').getAttribute('data-step'),step);await noOverflow(page,step);
  const positioning=await page.evaluate(()=>({top:document.querySelector('[data-step]:not([hidden]) h2').getBoundingClientRect().top,header:document.querySelector('.site-header').getBoundingClientRect().bottom}));
  assert.ok(positioning.top>=positioning.header-1,JSON.stringify({step,positioning}));
 }
}
async function validateAudio(page){
 for(const audio of await page.locator('audio').all()){
  const data=await audio.evaluate(el=>new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>reject(new Error('audio metadata timeout '+el.src)),10000);
   const finish=()=>{clearTimeout(timeout);resolve({src:el.src,duration:el.duration,ready:el.readyState});};
   if(el.readyState>=1){finish();return;}
   el.addEventListener('loadedmetadata',finish,{once:true});el.addEventListener('error',()=>{clearTimeout(timeout);reject(new Error('audio error '+el.src));},{once:true});el.preload='metadata';el.load();
  }));
  assert.ok(data.duration>0&&Number.isFinite(data.duration),JSON.stringify(data));audioTests++;
 }
}
try{
 // Auto-select browser language for first visit; a user's explicit selection wins.
 const auto=await browser.newContext({locale:'de-DE',viewport:{width:390,height:844}});
 await auto.addInitScript(()=>localStorage.setItem('ap_cookie_consent','rejected'));
 const autoPage=await auto.newPage();watch(autoPage);await autoPage.goto(origin+'/almanca/');await autoPage.waitForURL('**/de/almanca/');
 await autoPage.locator('[data-language="tr"]').click();await autoPage.waitForURL('**/almanca/');
 assert.equal(await autoPage.locator('html').getAttribute('lang'),'tr');await auto.close();

 // Every physical route at desktop and narrow mobile (320) plus common phone width.
 for(const locale of languages){
  for(const width of [320,390,1366]){
   const context=await browser.newContext({locale:locale==='tr'?'tr-TR':locale==='en'?'en-GB':'de-DE',viewport:{width,height:width===1366?900:844},deviceScaleFactor:1});
   await context.addInitScript(()=>localStorage.setItem('ap_cookie_consent','rejected'));
   const page=await context.newPage();watch(page);
   for(const route of [langRoot(locale),...catalog.levels.filter(l=>l.available).map(l=>langRoot(locale)+l.id+'/'),...pilot.map(u=>unitPath(locale,u))]){
    await go(page,route);visited++;
    assert.equal(await page.locator('html').getAttribute('lang'),locale);
    assert.equal(await page.locator('h1').count(),1);
    assert.equal(await page.locator('link[rel=alternate][hreflang]').count(),4);
    await noOverflow(page,route);
    const level=catalog.levels.find(l=>route===langRoot(locale)+l.id+'/');if(level){const badgeLines=await page.locator('.level-token.big').evaluate(el=>{const range=document.createRange();range.selectNodeContents(el);return range.getClientRects().length;});assert.equal(badgeLines,1);assert.equal(await page.locator('[data-unit-card]').count(),catalog.units.filter(u=>u.level===level.id).length);assert.equal(await page.locator('.unit-open').count(),level.availableCount);}
    if(route===langRoot(locale))assert.equal(await page.locator('.level-card').count(),catalog.levels.length);
    const unit=pilot.find(u=>route.endsWith(u.slug+'/'));
    if(unit)await assertUnit(page,unit);
    if(screenshotDir&&locale==='tr'&&[390,1366].includes(width)){
     if(unit){await clickUnitStart(page,unit);await page.evaluate(()=>window.scrollTo({top:0,left:0,behavior:'instant'}));}
     await page.screenshot({path:path.join(screenshotDir,(unit?unit.id:route.endsWith('a1/')?'level':'home')+'-'+width+'.png'),fullPage:false});
    }
   }
   await context.close();
  }
 }
 // Pronunciation aid: persistent independent preference, exact language
 // isolation, reachable CH markers, and no grading/assessment assistance.
 {
 const pronCtx=await browser.newContext({locale:'tr-TR',viewport:{width:375,height:667},deviceScaleFactor:1});
 await pronCtx.addInitScript(()=>localStorage.setItem('ap_cookie_consent','rejected'));
 const pronPage=await pronCtx.newPage();watch(pronPage);
 await go(pronPage,unitPath('tr',reference));
 let panel=pronPage.locator('[data-ref-panel]:visible');
 assert.ok(await panel.locator('.ref-pronunciation-tools [data-pronunciation-toggle]').isChecked());
 assert.ok(await panel.locator('.ref-pronunciation-tools .ref-tr-reading').isVisible());
 assert.match(await panel.locator('.ref-pronunciation-tools .ref-tr-reading').textContent(),/guutın taak/);
 const before=await pronPage.evaluate(key=>localStorage.getItem(key),reference.storageKey);
 await panel.locator('[data-pronunciation-toggle]').uncheck();
 assert.equal(await pronPage.locator('[data-tr-reading]:visible').count(),0);
 assert.equal(await pronPage.evaluate(key=>localStorage.getItem(key),reference.storageKey),before);
 await clickRefStep(pronPage,'l02');await pronPage.waitForFunction(()=>document.getElementById('l02')?.hidden===false);
 panel=pronPage.locator('[data-ref-panel]:visible');assert.ok(!await panel.locator('[data-pronunciation-toggle]').isChecked());
 await pronPage.reload();await pronPage.waitForFunction(()=>document.body.classList.contains('js-enabled'));
 assert.equal(await pronPage.locator('[data-tr-reading]:visible').count(),0);
 const after=await pronPage.evaluate(key=>JSON.parse(localStorage.getItem(key)),reference.storageKey);
 if(before!==null)for(const field of ['answers','completed','firstAttempts'])assert.deepEqual(after?.[field],JSON.parse(before)?.[field]);
 await go(pronPage,unitPath('tr',second));panel=pronPage.locator('[data-ref-panel]:visible');assert.ok(!await panel.locator('[data-pronunciation-toggle]').isChecked());
 await panel.locator('[data-pronunciation-toggle]').check();
 assert.ok(await panel.locator('.ref-pronunciation-tools .ref-tr-reading').isVisible());
 await clickRefStep(pronPage,'l03');await pronPage.waitForFunction(()=>document.getElementById('l03')?.hidden===false);
 panel=pronPage.locator('[data-ref-panel]:visible');
 assert.ok(await panel.locator('.ref-sound-marker[href$="#ch1"]').first().isVisible());
 assert.ok(await panel.locator('.ref-sound-marker[href$="#ch2"]').first().isVisible());
 if(screenshotDir)await pronPage.screenshot({path:path.join(screenshotDir,'pronunciation-A1-02-375.png'),fullPage:false});
 await panel.locator('.ref-sound-marker[href$="#ch1"]').first().click();
 await pronPage.waitForURL('**/almanca/telaffuz/#ch1');
 await pronPage.waitForFunction(()=>document.body.classList.contains('js-enabled'));
 await pronPage.evaluate(()=>document.fonts.ready);
 assert.ok(await pronPage.locator('#ch1').isVisible());
 await noOverflow(pronPage,'pronunciation guide 375');
 if(screenshotDir)await pronPage.screenshot({path:path.join(screenshotDir,'pronunciation-guide-375.png'),fullPage:false});
 for(const l of ['en','de']){
  await go(pronPage,unitPath(l,second));
  assert.equal(await pronPage.locator('[data-tr-reading],[data-pronunciation-toggle]').count(),0);
  assert.ok(await pronPage.locator('[data-ref-panel]:visible .ref-pron-guide-link').isVisible());
 }
 await go(pronPage,unitPath('tr',reference));assert.ok(await pronPage.locator('[data-ref-panel]:visible [data-pronunciation-toggle]').isChecked());
 for(const id of ['test','project','review','errors']){await clickRefStep(pronPage,id);await pronPage.waitForFunction(id=>document.getElementById(id)?.hidden===false,id);assert.equal(await pronPage.locator('[data-ref-panel]:visible [data-tr-reading]').count(),0);}
 await pronCtx.close();
 for(const l of languages)for(const width of [375,1280]){
  const c=await browser.newContext({locale:l==='tr'?'tr-TR':l==='en'?'en-GB':'de-DE',viewport:{width,height:900},deviceScaleFactor:1});
  await c.addInitScript(()=>localStorage.setItem('ap_cookie_consent','rejected'));
  const p=await c.newPage();watch(p);await go(p,langRoot(l)+'telaffuz/');
  await noOverflow(p,'pronunciation guide '+l+' '+width);
  assert.equal(await p.locator('.ref-mouth-diagram').count(),2);
  assert.equal(await p.locator('.ref-approx').count()>0,l==='tr');
  const summary=p.locator('#ch1 details summary');await summary.focus();await p.keyboard.press('Enter');
  assert.ok(await p.locator('#ch1 details').evaluate(el=>el.open));
  if(screenshotDir&&l==='tr')await p.screenshot({path:path.join(screenshotDir,'pronunciation-guide-'+width+'.png'),fullPage:false});
  await c.close();
 }
 console.log('PASS Turkish approximation toggle persists across lessons/reloads/units; separate storage, CH marker links, TR only, no assessment hints; guide TR/EN/DE mobile/desktop and keyboard IPA disclosure.');
 }
 // Package 5: read the production-generated routes (not a standalone HTML
 // prototype). A future unit uses this same gate solely by entering the catalog.
 for(const u of pilot.filter(u=>u.data)){
  for(const locale of languages){
   for(const [width,height] of [[375,560],[360,640],[375,667],[768,1024],[1280,720]]){
    const context=await browser.newContext({locale:locale==='tr'?'tr-TR':locale==='en'?'en-GB':'de-DE',viewport:{width,height},deviceScaleFactor:1});
    await context.addInitScript(()=>localStorage.setItem('ap_cookie_consent','rejected'));
    const page=await context.newPage();watch(page);
    await go(page,unitPath(locale,u));
    const compact=width<1024,route=page.locator('.ref-route-details');
    if(!await route.count()){await context.close();continue;} // legacy blockless unit
    assert.equal(await route.evaluate(el=>el.open),!compact);
    assert.equal(await page.locator('.ref-sidebar').evaluate(el=>getComputedStyle(el).position),compact?'static':'sticky');
    const unitAbout=page.locator('.ref-unit-about');
    assert.equal(await unitAbout.evaluate(el=>el.open),false);
    // Native keyboard activation, full untruncated goal, all statistics, original
    // privacy explanation and grammar map remain in the same single DOM.
    await unitAbout.locator(':scope > summary').focus();await page.keyboard.press('Enter');
    assert.equal(await unitAbout.evaluate(el=>el.open),true);
    assert.ok(await unitAbout.locator('.ref-progress').isVisible());
    assert.ok(await unitAbout.locator('.ref-meta').isVisible());
    assert.ok(await unitAbout.locator('.ref-grammar').isVisible());
    const fullGoal=typeof u.data.goal==='string'?u.data.goal:u.data.goal[locale];
    assert.equal(await unitAbout.locator('.ref-unit-info > p').textContent(),fullGoal);
    await unitAbout.locator(':scope > summary').focus();await page.keyboard.press('Enter');
    assert.equal(await unitAbout.evaluate(el=>el.open),false);
    if(compact)assert.ok(await route.locator(':scope > summary').evaluate(el=>el.getBoundingClientRect().height>=44));
    for(const lesson of u.data.lessons){
     if((await page.locator('[data-ref-panel]:visible').getAttribute('id'))!==lesson.id){
      await clickRefStep(page,lesson.id);
      await page.waitForFunction(id=>document.getElementById(id)?.hidden===false,lesson.id);
     }
     if(compact)assert.equal(await route.evaluate(el=>el.open),false);
     await noOverflow(page,lesson.id+' '+width+'x'+height);
     await assertFirstWinFold(page,u,locale,width,height,lesson.id);
     const panel=page.locator('#'+lesson.id);
     if(await panel.locator('.ref-first-win').count()){
      // Recall is visible and before all first practice items; goal is complete.
      const recall=panel.locator('.ref-recall');
      if(lesson.recall?.length){
       assert.equal(await recall.evaluate(el=>el.open),true);
       assert.deepEqual(await recall.locator('li').allTextContents(),lesson.recall.map(v=>typeof v==='string'?v:v[locale]));
       assert.ok(await recall.evaluate(el=>!!(el.compareDocumentPosition(el.closest('[data-ref-panel]').querySelector('[data-ex]'))&Node.DOCUMENT_POSITION_FOLLOWING)));
      }
      const goal=panel.locator('.ref-lesson-goal');await goal.locator(':scope > summary').focus();await page.keyboard.press('Enter');
      const text=typeof lesson.goal==='string'?lesson.goal:lesson.goal[locale];
      assert.equal(await goal.locator('.ref-goal').textContent(),text);
      await goal.locator(':scope > summary').focus();await page.keyboard.press('Enter');
      assert.equal(await goal.evaluate(el=>el.open),false);
     }
    }
    // All artwork is a local static asset. Decorative images are silent and
    // contextual images have genuine locale-specific text, without fake logos.
    for(const img of await page.locator('.ref-illustration').all()){
     const meta=await img.evaluate(el=>({alt:el.alt,hidden:el.getAttribute('aria-hidden'),src:el.getAttribute('src')}));
     assert.equal(meta.hidden==='true',meta.alt==='');
     assert.match(meta.src,/^\/almanca\/reference\/illustrations\/[a-z0-9-]+\.svg$/);
     assert.ok(await img.evaluate(el=>new Promise(resolve=>{const probe=new Image();probe.onload=()=>resolve(probe.naturalWidth>0);probe.onerror=()=>resolve(false);probe.src=el.src;})),meta.src);
    }
    await context.close();
   }
  }
 }
 console.log('PASS Package 5 production fold: all authored lessons, TR/EN/DE; 375x560, 360x640, 375x667, 768x1024, 1280x720; native disclosures, complete recall and goals.');
 // Pedagogical blocks: actual responsive rendering, keyboard focus, progress,
 // deep links and the optional lookup list; block position is display-only.
 for(const width of [375,1280]){
  const context=await browser.newContext({locale:'tr-TR',viewport:{width,height:width===375?812:900},deviceScaleFactor:1});
  await context.addInitScript(()=>localStorage.setItem('ap_cookie_consent','rejected'));
  const page=await context.newPage();watch(page);
  for(const lid of ['l01','l03','l05']){
   await go(page,unitPath('tr',reference)+'#'+lid);
   const lesson=reference.data.lessons.find(l=>l.id===lid), panel=page.locator('#'+lid);
   await panel.waitFor({state:'visible'});
   assert.equal(await panel.locator('[data-ref-block]').count(),lesson.blocks.length);
   assert.equal(await panel.locator('.ref-first-win').count(),1);
   assert.equal(await panel.locator('.ref-integration [data-ref-check]').count(),lesson.checklist.length);
   const blocks=panel.locator('[data-ref-block]'), first=blocks.first();
   const firstId=await first.getAttribute('id'), secondId=await blocks.nth(1).getAttribute('id');
   await openDisclosure(panel.locator('.ref-block-list'));
   await panel.locator('[data-block-link]').first().click();
   await page.waitForFunction(id=>document.activeElement?.id===id,firstId);
   await noOverflow(page,lid+' '+width);
   if(screenshotDir)await page.screenshot({path:path.join(screenshotDir,'A1-01-'+lid+'-'+width+'.png'),fullPage:false});
   const next=first.locator('.ref-block-actions a').last();
   await next.focus();await page.keyboard.press('Enter');
   await page.waitForFunction(id=>document.activeElement?.id===id,secondId);
   await page.waitForFunction(({lid,n})=>document.querySelector('#'+lid+' [data-block-progress]')?.value===n,{lid,n:2});
   assert.equal(await panel.locator('[aria-current=location]').getAttribute('href'),'#'+secondId);
   const audio=lesson.audio[0];
   if(audio){await page.goto(origin+unitPath('tr',reference)+'#audio-'+audio);await page.waitForFunction(id=>{const a=document.getElementById('audio-'+id);return a&&(!a.closest('details')||a.closest('details').open)},audio);}
   if(lid==='l03'){
    const lookup=panel.locator('#reference-l03');
    assert.equal(await lookup.locator('.ref-vocab').count(),2);
    assert.deepEqual(await lookup.locator('.ref-vocab').evaluateAll(els=>els.map(el=>el.querySelectorAll('dt').length)),[15,10]);
    await lookup.locator('summary').click();await noOverflow(page,'lookup '+width);
   }
   await blocks.last().locator('.ref-block-actions a').last().click();
   await page.waitForFunction(id=>document.activeElement?.id==='integration-'+id,lid);
   await noOverflow(page,'integration '+width);
  }
  await context.close();
 }
 console.log('PASS 375/1280px lesson 1, 3, 5; block keyboard navigation, focus, position, audio deep links, lookup 15+10, integration anchors and horizontal overflow.');
 // Pre-existing AP-REF v1 state from before this refactor, including all payload fields.
 const oldCtx=await browser.newContext({locale:'tr-TR',viewport:{width:390,height:844}});
 const oldState={version:1,answers:{'l01-e02':{value:1,checked:true,correct:true},'l01-e01':{value:[0,1,2],checked:true,correct:true},'l01-e06':{value:[0,1,2,3],checked:true,correct:true},'l01-e05':{value:'Ihnen',checked:true,correct:true},'test-01':{value:0,checked:true,correct:false},'r1-01':{value:1,checked:true,correct:true},'l02-e09':{value:'Guten Tag!',checked:true,correct:true}},checks:{'l01-c0':true},mistakes:{'l01-e02':{count:1,value:'Hallo',corrected:true,at:'2026-10-01T00:00:00.000Z'}},completed:['l01'],reviews:{1:{at:'2026-10-02T00:00:00.000Z',scheduled:false,score:4}},draft:'Guten Tag.',last:'l02',completedAt:null};
 await oldCtx.addInitScript(({key,state})=>{localStorage.setItem('ap_cookie_consent','rejected');if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(state));},{key:reference.legacyStorageKey,state:oldState});
 const oldPage=await oldCtx.newPage();watch(oldPage);
 await go(oldPage,unitPath('tr',reference));
 assert.equal(await oldPage.locator('[data-ref-progress-label]').textContent(),'1 / '+reference.steps.length);
 assert.equal(await oldPage.locator('[data-ref-panel]:visible').getAttribute('id'),'l02');
 assert.ok(await oldPage.locator('[data-ref-migration-note]').isVisible());
 assert.match(await oldPage.locator('[data-ref-migration-note]').textContent(),/Eski kayıtta/);
 await openDisclosure(oldPage.locator('.ref-route-details'));
 assert.match(await oldPage.locator('[data-ref-step=l01]').ariaSnapshot(),/Tamamlandı/);
 await oldPage.locator('.ref-route-details > summary').click();
 await oldPage.reload();await oldPage.waitForFunction(()=>document.body.classList.contains('js-enabled'));
 assert.deepEqual(await oldPage.evaluate(key=>JSON.parse(localStorage.getItem(key)),reference.legacyStorageKey),oldState);
 const migrated=await oldPage.evaluate(key=>JSON.parse(localStorage.getItem(key)),reference.storageKey);
 assert.equal(migrated.version,2);assert.equal(migrated.answers['l01-e02'].value,'opt-02');
 for(const k of ['checks','mistakes','completed','reviews','draft','last','completedAt'])assert.deepEqual(migrated[k],oldState[k]);
 assert.ok(migrated.legacyUnknown['l01-e02']);assert.equal(Object.keys(migrated.firstAttempts).length,0);
 assert.deepEqual(migrated.migration.converted,['l01-e02','l01-e01','l01-e06','test-01','r1-01']);
 assert.deepEqual(migrated.answers['l01-e01'].value,['opt-01','opt-02','opt-03']);
 assert.deepEqual(migrated.answers['l01-e06'].value,['opt-01','opt-02','opt-03','opt-04']);
 for(const id of Object.keys(oldState.answers)){assert.equal(migrated.answers[id].checked,oldState.answers[id].checked);assert.equal(migrated.answers[id].correct,oldState.answers[id].correct);}
 assert.equal(migrated.answers['l01-e05'].value,'Ihnen');assert.equal(migrated.answers['l02-e09'].value,'Guten Tag!');assert.equal(migrated.migration.legacyTestRecorded,true);
 await clickRefStep(oldPage,'l01');await oldPage.locator('#l01').waitFor({state:'visible'});assert.ok(await oldPage.locator('#l01-e02 [data-option-id=opt-02]').isChecked());assert.match(await oldPage.locator('#l01 [data-lesson-result]').textContent(),/Eski kayıtta/);
 await clickRefStep(oldPage,'l02');await oldPage.locator('#l02').waitFor({state:'visible'});
 await go(oldPage,'/almanca/a1/');
 assert.equal(await oldPage.locator('[data-progress-id="'+reference.id+'"] [data-progress-label]').textContent(),'1 / '+reference.steps.length);
 assert.ok((await oldPage.locator('[data-resume-link]').getAttribute('href')).endsWith('#l02'));
 await oldPage.evaluate(id=>localStorage.setItem('AP-V18-last',JSON.stringify({unit:id,step:'COMM'})),reference.id);
 await oldPage.reload();await oldPage.waitForFunction(()=>document.body.classList.contains('js-enabled'));
 assert.ok((await oldPage.locator('[data-resume-link]').getAttribute('href')).endsWith('#comm'));
 await oldPage.locator('[data-resume-link]').click();
 await oldPage.waitForFunction(()=>document.querySelector('[data-ref-panel=l04]')?.hidden===false);
 await oldCtx.close();
 console.log('PASS pre-existing v1 backup unchanged; v2 stable ID, checks, mistakes, draft, reviews, completed, last, completedAt preserved; first attempt unknown; resume and catalog correct.');
 // Progress, old storage preservation, exact content plus playback across two units.
 const ctx=await browser.newContext({locale:'tr-TR',timezoneId:'Europe/Berlin',viewport:{width:375,height:812}});
 await ctx.addInitScript(()=>{
  localStorage.setItem('ap_cookie_consent','rejected');
  const set=(k,v)=>{if(localStorage.getItem(k)===null)localStorage.setItem(k,v);};
  set('AP-V16-A1-U01-COMM-response','Mina ist neu im Kurs.');
  set('AP-V16-A1-U01-COMM-objective',JSON.stringify({correct:2,answered:3,total:4,at:'2026-10-01T00:00:00.000Z'}));
  set('ap-gunluk-almanca:a1-metin-ve-gorsel-v1',JSON.stringify({last:'tanisma',results:{tanisma:4}}));
  set('ap-gunluk-almanca:last-lesson','apartman');
  set('ap-gunluk-almanca:apartman','Könnten Sie bitte die Tür leise schließen?');
 });
 const page=await ctx.newPage();watch(page);await page.clock.setFixedTime(new Date('2026-10-10T10:00:00Z'));
 await go(page,'/almanca/');assert.match(await page.locator('[data-legacy-progress]').textContent(),/1 \/ 14/);assert.equal(await page.locator('[data-legacy-last] a').getAttribute('href'),'/gunluk-almanca/#apartman');
 await go(page,unitPath('tr',reference));assert.equal(await page.locator('[data-ref-progress-label]').textContent(),'0 / 8');
 const saved=await page.evaluate(()=>localStorage.getItem('AP-V16-A1-U01-COMM-objective'));
 assert.equal(await page.locator('[data-ref-legacy]').isVisible(),true);
 await validateAudio(page);
 await page.goto(origin+unitPath('tr',reference)+'#comm');await page.waitForFunction(()=>document.querySelector('[data-ref-panel=l04]')?.hidden===false);
 await page.locator('[data-language=en]').click();await page.waitForURL('**/en/almanca/a1/'+reference.slug+'/#comm');
 await page.waitForFunction(()=>document.querySelector('[data-ref-panel=l04]')?.hidden===false);
 await page.locator('[data-language=tr]').click();await page.waitForURL('**/a1/'+reference.slug+'/#comm');
 await clickRefStep(page,'l01');
 const q=page.locator('#l01-e02');await q.locator('input').first().check();await q.locator('[data-check-answer]').click();
 assert.match(await q.locator('[data-feedback]').textContent(),/Tekrar deneyin/);
 await clickRefStep(page,'errors');assert.match(await page.locator('[data-errors]').textContent(),/Guten Tag/);
 await page.locator('[data-errors] a').click();await page.waitForFunction(()=>document.querySelector('[data-ref-panel=l01]')?.hidden===false);
 await q.locator('input[value="1"]').check();await q.locator('[data-check-answer]').click();assert.match(await q.locator('[data-feedback]').textContent(),/Doğru/);
 const data=JSON.parse(await page.locator('#ref-model').textContent());
 const alternate={'l03-e08':'Ich bin aus der Türkei.','l04-e08':'Ich verstehe das nicht.','l04-e09':'Bitte sprechen Sie langsamer.','test-11':'Ich kann ein bisschen Deutsch.','l05-e03':'Cairo'};
 const additional={'l04-e08':['Das verstehe ich nicht.'],'l04-e09':['Sprechen Sie bitte langsamer.','Können Sie bitte langsamer sprechen?'],'l06-e06':['Ich lebe in Bonn.'],'r1-04':['Bitte wiederholen Sie das.'],'r7-03':['Ich bin aus Polen.']};
 const additionalAccepted=new Set();
 async function solveAdditional(x){
  for(const variant of additional[x.id]??[]){await solve(x,{override:variant});additionalAccepted.add(x.id+' '+variant)}
 }
 async function fillQ(x,{wrong=false,override}={}){
  const f=page.locator('#'+x.id);
  if(x.type==='pairs'){for(let i=0;i<x.answer.length;i++)await f.locator('[data-pair="'+i+'"]').selectOption(String(x.options.indexOf(x.answer[i])));}
  else if(x.type==='order'){await f.locator('[data-reset-order]').click();const sorted=x.answer.replace(/[,.!?]/g,'').split(' ');for(const w of sorted){const i=x.options.findIndex(y=>y.replace(/[,.!?]/g,'')===w);assert.ok(i>=0);await f.locator('[data-token="'+i+'"]').click();}}
  else if(x.options){const i=x.options.indexOf(x.answer);await f.locator('input[value="'+(wrong?(i+1)%x.options.length:i)+'"]').check();}
  else if(['role','free'].includes(x.type)){await f.locator('textarea').fill(x.model);await f.locator('[data-self]').check();assert.equal(await f.locator('[data-feedback]').textContent(),x.feedback);return}
  else await f.locator('input').fill(wrong?'falsch':override??alternate[x.id]??x.answer[0]);
 }
 async function solve(x,opts={}){
  await fillQ(x,opts);
  const f=page.locator('#'+x.id);
  if(['role','free'].includes(x.type))return;
  await f.locator('[data-check-answer]').click();assert.match(await f.locator('[data-feedback]').textContent(),opts.wrong?/Tekrar deneyin/:/Doğru/,x.id);
 }
 async function screen(target,name){
  if(!screenshotDir)return;await target.scrollIntoViewIfNeeded();await page.screenshot({path:path.join(screenshotDir,name+'.png'),fullPage:false});
 }
 for(const id of data.completionSteps){
  await clickRefStep(page,id);
  const section=page.locator('#'+id);await section.waitFor({state:'visible'});
  await section.locator('[data-finish]').click();assert.ok(!(await section.locator('[data-finish-status]').textContent()).includes('Tamamlandı'));
  const items=data.exercises.filter(x=>data.owners[x.id]===id);
  if(id==='test'){
   for(const [n,x] of items.entries())await fillQ(x,{wrong:n<5});
   assert.equal(await section.locator('[data-check-answer]').count(),0);
   assert.equal(await section.locator('[data-feedback]:visible').count(),0);
   assert.equal(await section.locator('[data-test-score]').isVisible(),false);
   await section.locator('[data-finish]').click();
   assert.equal(await section.locator('[data-feedback]:visible').count(),18);
   assert.equal(await section.locator('[data-test-score]').textContent(),'13 / 18');
   assert.match(await section.locator('[data-test-pass]').textContent(),/geçmedi/);
   await section.locator('[data-test-retry]').click();
   assert.equal(await section.locator('[data-feedback]:visible').count(),0);
   for(const x of items)await fillQ(x);
   await section.locator('[data-finish]').click();
   assert.equal(await section.locator('[data-test-score]').textContent(),'13 / 18');
   assert.match(await section.locator('[data-test-latest]').textContent(),/18 \/ 18/);
   assert.match(await section.locator('[data-test-pass]').textContent(),/geçmedi/);
   await screen(section.locator('[data-test-result]'),'P4-test-first-correction-375');
  }else{
   for(const x of items){await solve(x);await solveAdditional(x);}
   if(id==='l05'){const x=items.find(q=>q.id==='l05-e03');assert.match(await page.locator('#l05-e03 [data-feedback]').textContent(),/Kairo/);await solve(x,{override:'Kairo'});}
   if(id==='project')await section.locator('textarea').fill('Guten Tag! Ich heiße Sara. Ich komme aus Ägypten. Ich wohne in Bonn. Ich spreche Arabisch. Langsamer, bitte. Auf Wiedersehen!');
   for(const c of await section.locator('[data-ref-check]').all())await c.check();
   await section.locator('[data-finish]').click();
   if(id==='l01'){assert.match(await section.locator('[data-lesson-result]').textContent(),/Tamamlandı.*İlk deneme.*8 \/ 9/);await screen(section.locator('[data-lesson-result]'),'P4-lesson-completion-first-375')}
  }
  assert.equal(await page.locator('[data-ref-step="'+id+'"]').getAttribute('data-complete'),'true');
 }
 assert.equal(await page.locator('[data-ref-progress-label]').textContent(),'8 / 8');
 assert.equal(await page.locator('[data-test-score]').textContent(),'13 / 18');
 const v2save=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),reference.storageKey);
 let state=await v2save();assert.equal(state.testAttempts[0].correct,13);assert.equal(state.testAttempts[0].passed,false);assert.equal(state.testAttempts[1].correct,18);assert.equal(state.firstAttempts['l01-e02'].correct,false);
 assert.ok(state.firstAttempts['l03-e08'].correct&&state.firstAttempts['l04-e08'].correct&&state.firstAttempts['l04-e09'].correct);assert.equal(state.testAttempts[0].answers['test-11'].correct,true);
 await page.reload();await page.waitForFunction(()=>document.body.classList.contains('js-enabled'));
 assert.equal(await page.locator('[data-ref-progress-label]').textContent(),'8 / 8');
 assert.equal((await v2save()).testAttempts[0].correct,13);
 await clickRefStep(page,'review');await page.locator('#review').waitFor({state:'visible'});
 assert.match(await page.locator('[data-review-priority]').textContent(),/Selamlaşma/);
 for(const day of [1,3,7]){
  const review=page.locator('[data-review="'+day+'"]');assert.match(await review.locator('[data-review-date]').textContent(),/Tekrar tarihi/);
  await review.locator('summary').click();await page.waitForFunction(d=>document.querySelector('[data-review="'+d+'"] [data-review-mode]').textContent.includes('Erken pratik'),day);
  const items=data.exercises.filter(x=>data.reviewOwners[x.id]===day);
  if(day===1){await solve(items[0],{wrong:true});await solve(items[0]);}
  for(const x of items){await solve(x);await solveAdditional(x);}
  await review.locator('[data-review-finish]').click();assert.match(await review.locator('[data-review-status]').textContent(),/Erken pratik/);
  assert.ok(!(await review.locator('[data-review-date]').textContent()).includes('✓'));
  await review.locator('summary').click();
 }
 assert.equal((await v2save()).reviewSessions[1].attempts[0].correct,4);
 for(const day of [1,3,7]){
  await page.clock.setFixedTime(new Date('2026-10-'+(10+day)+'T00:01:00+02:00'));
  const review=page.locator('[data-review="'+day+'"]');await review.locator('summary').click();
  await page.waitForFunction(d=>document.querySelector('[data-review="'+d+'"] [data-review-mode]').textContent.includes('Planlı tekrar'),day);
  const items=data.exercises.filter(x=>data.reviewOwners[x.id]===day);
  assert.equal(await review.locator('input[type=radio]:checked').count(),0);assert.equal(await review.locator('[data-feedback]:visible').count(),0);
  await review.locator('[data-review-finish]').click();assert.match(await review.locator('[data-review-status]').textContent(),/Tüm alıştırmaları/);
  for(const x of items)await solve(x);
  await review.locator('[data-review-finish]').click();assert.match(await review.locator('[data-review-date]').textContent(),/✓/);
  const records=(await v2save()).reviewSessions[day].attempts;assert.equal(records[0].mode,'early');assert.equal(records[1].mode,'scheduled');assert.equal(records[1].correct,5);assert.notEqual(records[0].at,records[1].at);
  if(day===1)await screen(review.locator('[data-review-history]'),'P4-review-375');
  await review.locator('summary').click();
 }
 await page.reload();await page.waitForFunction(()=>document.body.classList.contains('js-enabled'));state=await v2save();
 assert.ok([1,3,7].every(day=>state.reviewSessions[day].attempts.some(a=>a.mode==='scheduled')));
 assert.equal(additionalAccepted.size,6);console.log('PASS independent review: each of the 6 extra translations accepted by the real browser.');
 console.log('PASS P4: lesson first 8/9 immutable; first test 13/18 failed but complete, correction 18/18, answers hidden until submit; four approved variants + Kairo/Cairo accepted; 3 open task feedbacks visible; early vs scheduled 1/3/7 calendar-day sessions reset, scored and retained.');
 assert.equal(await page.evaluate(()=>localStorage.getItem('AP-V16-A1-U01-COMM-objective')),saved);
 assert.equal(await page.evaluate(()=>localStorage.getItem('AP-V16-A1-U01-COMM-response')),'Mina ist neu im Kurs.');
 assert.equal(await page.evaluate(()=>localStorage.getItem('ap-gunluk-almanca:apartman')),'Könnten Sie bitte die Tür leise schließen?');
 await go(page,'/almanca/a1/');assert.match(await page.locator('[data-progress-id=A1] [data-progress-label]').textContent(),/1 \/ 12/);
 assert.equal(await page.locator('[data-unit-card=A1-01] [data-unit-status]').textContent(),'Tamamlandı');
 assert.ok((await page.locator('[data-resume-link]').getAttribute('href')).includes(second.slug));
 await go(page,unitPath('tr',second));await validateAudio(page);
 await page.goto(origin+unitPath('tr',second)+'#audio-old-d01');
 const panel=page.locator('#audio-old-d01');
 await panel.waitFor({state:'visible'});
 await panel.locator('[data-rate]').selectOption('0.75');
 assert.equal(await panel.locator('audio').evaluate(el=>el.playbackRate),0.75);
 await panel.locator('[data-replay]').click();
 await page.waitForFunction(()=>{const a=document.querySelector('#audio-old-d01 audio');return !a.paused&&a.readyState>=2;});await panel.locator('audio').evaluate(el=>el.pause());
 await ctx.close();
 // The original pilot overlay remains a test-only fixture: retain the same
 // source question, exact transcript, model response, playback and route checks.
 for(const locale of languages)for(const width of [320,390,1366]){
  const legacyCtx=await browser.newContext({locale:locale==='tr'?'tr-TR':locale==='en'?'en-GB':'de-DE',viewport:{width,height:width===1366?900:844},extraHTTPHeaders:{'x-academy-fixture':'1'}});
  await legacyCtx.addInitScript(()=>localStorage.setItem('ap_cookie_consent','rejected'));
  const legacyPage=await legacyCtx.newPage();watch(legacyPage);
  await go(legacyPage,unitPath(locale,legacyFixture));
  await assertUnit(legacyPage,legacyFixture);visited++;
  if(locale==='tr'&&width===390){
   await validateAudio(legacyPage);await legacyPage.locator('[data-step-link=D01]').click();
   await legacyPage.waitForFunction(()=>document.querySelector('[data-step=D01]')?.hidden===false);
   const oldPanel=legacyPage.locator('[data-step=D01] [data-audio-panel]');
   await oldPanel.locator('[data-rate]').selectOption('0.75');assert.equal(await oldPanel.locator('audio').evaluate(el=>el.playbackRate),0.75);
   await oldPanel.locator('[data-replay]').click();await legacyPage.waitForFunction(()=>{const a=document.querySelector('[data-step=D01] audio');return !a.paused&&a.readyState>=2;});await oldPanel.locator('audio').evaluate(el=>el.pause());
  }
  await legacyCtx.close();
 }
 // Real second unit runs the SAME renderer and assessment with different
 // lesson/test totals and legacy aliases; no special unit runtime.
 const secondCtx=await browser.newContext({locale:'tr-TR',timezoneId:'Europe/Berlin',viewport:{width:375,height:812}});
 const legacyRecords={'AP-V18-A1-02-progress':JSON.stringify({checked:{'A1-U02-D01-Q1':0},completed:['D01']}),'AP-V16-A1-U02-COMM-response':'Eda buchstabiert ihren Namen.','AP-V16-A1-U02-COMM-objective':JSON.stringify({correct:2,answered:3,total:3})};
 await secondCtx.addInitScript(records=>{localStorage.setItem('ap_cookie_consent','rejected');for(const [k,v] of Object.entries(records))if(localStorage.getItem(k)===null)localStorage.setItem(k,v);},legacyRecords);
 const p2=await secondCtx.newPage();watch(p2);await p2.clock.setFixedTime(new Date('2026-10-10T10:00:00Z'));
 await go(p2,unitPath('tr',second)+'#d01');
 assert.ok(await p2.locator('[data-ref-legacy]').isVisible());assert.equal(await p2.locator('[data-ref-progress-label]').textContent(),'0 / 7');
 await p2.goto(origin+unitPath('tr',second)+'#comm');
 await p2.waitForFunction(()=>document.querySelector('[data-ref-panel=l04]')?.hidden===false);
 await p2.locator('[data-language=en]').click();await p2.waitForURL('**/en/almanca/a1/'+second.slug+'/#comm');
 await p2.waitForFunction(()=>document.querySelector('[data-ref-panel=l04]')?.hidden===false);
 await p2.locator('[data-language=tr]').click();await p2.waitForURL('**/a1/'+second.slug+'/#comm');
 const m2=JSON.parse(await p2.locator('#ref-model').textContent());
 assert.equal(m2.testPass,12);assert.equal(m2.completionSteps.length,7);
 async function fillSecond(q,wrong=false){
  const field=p2.locator('#'+q.id);
  if(q.type==='pairs'){for(let i=0;i<q.answer.length;i++)await field.locator('[data-pair="'+i+'"]').selectOption(String(q.options.indexOf(q.answer[i])));}
  else if(q.type==='order'){await field.locator('[data-reset-order]').click();const used=new Set();for(const w of q.answer.replace(/[,.!?]/g,'').split(' ')){const i=q.options.findIndex((v,j)=>!used.has(j)&&v.replace(/[,.!?]/g,'')===w);assert.ok(i>=0,q.id);used.add(i);await field.locator('[data-token="'+i+'"]').click();}}
  else if(q.options){const i=q.options.indexOf(q.answer);await field.locator('input[value="'+(wrong?(i+1)%q.options.length:i)+'"]').check();}
  else if(['role','free'].includes(q.type)){await field.locator('textarea').fill(q.model);await field.locator('[data-self]').check();assert.equal(await field.locator('[data-feedback]').textContent(),q.feedback);}
  else await field.locator('input').fill(wrong?'falsch':q.answer[0]);
 }
 async function solveSecond(q){await fillSecond(q);if(!['role','free'].includes(q.type)){const field=p2.locator('#'+q.id);await field.locator('[data-check-answer]').click();assert.match(await field.locator('[data-feedback]').textContent(),/Doğru/,q.id);}}
 for(const id of m2.completionSteps){
  await clickRefStep(p2,id);const section=p2.locator('#'+id);await section.waitFor({state:'visible'});
  const items=m2.exercises.filter(q=>m2.owners[q.id]===id);
  if(id==='test'){
   for(const [n,q] of items.entries())await fillSecond(q,n<4);
   assert.equal(await section.locator('[data-feedback]:visible').count(),0);
   await section.locator('[data-finish]').click();
   assert.equal(await section.locator('[data-test-score]').textContent(),'11 / 15');
   assert.match(await section.locator('[data-test-pass]').textContent(),/geçmedi/);
   assert.equal(await section.locator('[data-feedback]:visible').count(),15);
   await section.locator('[data-test-retry]').click();for(const q of items)await fillSecond(q);
   await section.locator('[data-finish]').click();
   assert.equal(await section.locator('[data-test-score]').textContent(),'11 / 15');
   assert.match(await section.locator('[data-test-latest]').textContent(),/15 \/ 15/);
   assert.match(await section.locator('[data-test-pass]').textContent(),/geçmedi/);
  }else{
   for(const q of items)await solveSecond(q);
   if(id==='project')await section.locator('textarea').fill('Guten Tag! Ich heiße Ada Kaya. K – A – Y – A. Meine E-Mail-Adresse ist ada Punkt kaya bei example Punkt com. Nein, mit Y, bitte. Ja, das ist richtig.');
   for(const c of await section.locator('[data-ref-check]').all())await c.check();
   await section.locator('[data-finish]').click();
  }
  assert.equal(await p2.locator('[data-ref-step="'+id+'"]').getAttribute('data-complete'),'true',id);
 }
 assert.equal(await p2.locator('[data-ref-progress-label]').textContent(),'7 / 7');
 await clickRefStep(p2,'review');const r2=p2.locator('[data-review="1"]');await r2.locator('summary').click();
 await p2.waitForFunction(()=>document.querySelector('[data-review="1"] [data-review-mode]').textContent.includes('Erken pratik'));
 for(const q of m2.exercises.filter(q=>m2.reviewOwners[q.id]===1))await solveSecond(q);
 await r2.locator('[data-review-finish]').click();assert.match(await r2.locator('[data-review-status]').textContent(),/Erken pratik/);
 await p2.reload();await p2.waitForFunction(()=>document.body.classList.contains('js-enabled'));
 assert.equal(await p2.locator('[data-ref-progress-label]').textContent(),'7 / 7');
 assert.deepEqual(await p2.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),Object.keys(legacyRecords)),legacyRecords);
 const s2=await p2.evaluate(key=>JSON.parse(localStorage.getItem(key)),second.storageKey);
 assert.equal(s2.testAttempts[0].correct,11);assert.equal(s2.testAttempts[1].correct,15);assert.equal(s2.reviewSessions[1].attempts[0].mode,'early');
 await secondCtx.close();
 console.log('PASS A1-02: 5 lessons + project + test, 7/7 completion; first 11/15 fails, correction 15/15 separate; 5 audio files playable, legacy aliases, unchanged V16/V18 records, early practice and persistence.');
 const fixtureCtx=await browser.newContext({locale:'tr-TR',viewport:{width:390,height:844},extraHTTPHeaders:{'x-academy-fixture':'1'}});
 await fixtureCtx.addInitScript(({key})=>{localStorage.setItem('ap_cookie_consent','rejected');if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify({version:1,answers:{'start-q':{value:0,checked:true,correct:true}},completed:[],last:'start'}));},{key:synthetic.legacyStorageKey});
 const fpage=await fixtureCtx.newPage();watch(fpage);
 await go(fpage,unitPath('tr',synthetic));
 assert.ok(await fpage.locator('[data-ref-design=d32] .ref-first-win').isVisible());
 assert.equal(await fpage.locator('.ref-illustration').count(),0);
 await assertFirstWinFold(fpage,synthetic,'tr',390,844,synthetic.data.lessons[0].id);
 const model=JSON.parse(await fpage.locator('#ref-model').textContent());
 assert.deepEqual(model.completionSteps,['start','middle','end','checkpoint']);
 assert.equal(await fpage.locator('[data-ref-progress-label]').textContent(),'0 / 4');
 assert.equal(await fpage.locator('.ref-progress progress').getAttribute('max'),'4');
 assert.equal(await fpage.locator('[data-ref-panel]').count(),6);
 assert.equal(await fpage.locator('[data-project-draft]').count(),0);
 assert.equal(await fpage.locator('#block-start-begin').count(),1);
 assert.equal(await fpage.locator('#start-q [data-option-id=yes]').count(),1);
 assert.equal(await fpage.locator('#start-q [data-option-id=yes]').getAttribute('value'),'1');
 assert.ok(await fpage.locator('#start-q [data-option-id=yes]').isChecked());
 assert.match(await fpage.locator('#start-q label:has([data-option-id=yes])').textContent(),/Ja, gern/);
 await fpage.reload();await fpage.waitForFunction(()=>document.body.classList.contains('js-enabled'));
 assert.ok(await fpage.locator('#start-q [data-option-id=yes]').isChecked());
 assert.equal(await fpage.evaluate(key=>JSON.parse(localStorage.getItem(key)).answers['start-q'].value,synthetic.storageKey),'yes');
 console.log('PASS fixture legacy index 0 → stable yes at new index 1 and revised text, remains selected after v2 reload.');
 assert.equal(await fpage.locator('#middle [data-ref-block],#middle .ref-structured-lesson').count(),0);
 await clickRefStep(fpage,'middle');
 // A fragment click schedules a hashchange task; wait for the actual
 // activation and persisted resume pointer before leaving the document.
 await fpage.waitForFunction(id=>{const last=JSON.parse(localStorage.getItem('AP-V18-last')||'null');return document.querySelector('[data-ref-panel=middle]')?.hidden===false&&last?.unit===id&&last.step==='middle';},synthetic.id);
 await go(fpage,'/almanca/a2/');
 const fixtureResume=await fpage.locator('[data-resume-link]').getAttribute('href');
 assert.ok(fixtureResume.endsWith('#middle'),JSON.stringify({fixtureResume,last:await fpage.evaluate(()=>localStorage.getItem('AP-V18-last'))}));
 await fpage.locator('[data-resume-link]').click();
 await fpage.waitForFunction(()=>document.querySelector('[data-ref-panel=middle]')?.hidden===false);
 for(const [i,id] of model.completionSteps.entries()){
  await clickRefStep(fpage,id);
  const panel=fpage.locator('[data-ref-panel="'+id+'"]');
  await panel.waitFor({state:'visible'});
  await panel.locator('[data-finish]').click();
  assert.notEqual(await panel.locator('[data-finish-status]').textContent(),'Tamamlandı.');
  const qs=model.exercises.filter(q=>model.owners[q.id]===id);
  for(const [n,q] of qs.entries()){
   const field=panel.locator('#'+q.id);
   // Test requires 9/12: intentionally answer four incorrectly first.
   const pos=q.options.indexOf(q.answer);
   await field.locator('input[value="'+(id==='checkpoint'&&n<4?(pos+1)%q.options.length:pos)+'"]').check();
   if(id!=='checkpoint')await field.locator('[data-check-answer]').click();
  }
  for(const c of await panel.locator('[data-ref-check]').all())await c.check();
  await panel.locator('[data-finish]').click();
  if(id==='checkpoint'){
   assert.equal(await panel.locator('[data-test-score]').textContent(),'8 / 12');
   assert.equal(await fpage.locator('[data-ref-progress-label]').textContent(),'4 / 4');
   await panel.locator('[data-test-retry]').click();
   const q=panel.locator('#'+qs[0].id);
   await q.locator('input[value="'+qs[0].options.indexOf(qs[0].answer)+'"]').check();
   await panel.locator('[data-finish]').click();
   assert.equal(await panel.locator('[data-test-score]').textContent(),'8 / 12');
   assert.match(await panel.locator('[data-test-latest]').textContent(),/9 \/ 12/);
   assert.match(await panel.locator('[data-test-pass]').textContent(),/geçmedi/);
  }
  assert.equal(await fpage.locator('[data-ref-progress-label]').textContent(),(i+1)+' / 4');
 }
 await fpage.reload();await fpage.waitForFunction(()=>document.body.classList.contains('js-enabled'));
 assert.equal(await fpage.locator('[data-ref-progress-label]').textContent(),'4 / 4');
 assert.ok(await fpage.evaluate(key=>JSON.parse(localStorage.getItem(key)).completedAt,synthetic.storageKey));
 await go(fpage,'/almanca/a2/');
 assert.equal(await fpage.locator('[data-progress-id="'+synthetic.id+'"] [data-progress-label]').textContent(),'4 / 4');
 assert.equal(await fpage.locator('[data-unit-status]').textContent(),'Tamamlandı');
 // Both resume branches remain covered: with another fixture available,
 // completion offers that next unit; once all fixtures are done, it resumes
 // the current checkpoint (the original single-fixture assertion).
 assert.equal(await fpage.locator('[data-resume-link]').getAttribute('href'),unitPath('tr',legacyFixture));
 await fpage.evaluate(({key,steps})=>localStorage.setItem(key,JSON.stringify({checked:{},completed:steps})),{key:legacyFixture.storageKey,steps:legacyFixture.steps});
 await fpage.reload();await fpage.waitForFunction(()=>document.body.classList.contains('js-enabled'));
 assert.match(await fpage.locator('[data-resume-link]').getAttribute('href'),/#checkpoint$/);
 await fixtureCtx.close();
 console.log('PASS synthetic browser: 3 lessons + checkpoint, 6 panels, 4 required steps, resume #middle, 8/12 initial fails, correction 9/12 separately stored, 4/4 persisted and level card complete.');
 assert.deepEqual(errors,[]);
 console.log(`PASS ${visited} responsive route visits (TR/EN/DE × 320/390/1366), ${verifiedQuestions} source-question comparisons, ${audioTests} playable MP3 metadata checks, 8-step reference completion, legacy storage preservation, language switching and audio controls.`);
}finally{await browser.close();server.close();fs.rmSync(fixtureOutput,{recursive:true,force:true});}
