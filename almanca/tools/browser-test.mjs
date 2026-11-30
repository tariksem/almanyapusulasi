// Browser QA for the pilot; requires Node + Playwright with Chromium available.
// Run from repository root: node almanca/tools/browser-test.mjs
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {catalogA1,languages} from '../content.mjs';
const require=createRequire(import.meta.url);
const { chromium }=require('playwright');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const staticTypes={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.ico':'image/x-icon','.woff2':'font/woff2','.mp3':'audio/mpeg','.json':'application/json; charset=utf-8'};
const server=createServer((req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  let file=path.resolve(root,'.'+pathname);
  if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(403).end();return;}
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
const pilot=catalogA1.filter(u=>u.available);
const steps=['D01','D02','D03','COMM','D04','TEST'];
const langRoot=l=>(l==='tr'?'/':'/'+l+'/')+'almanca/';
const unitPath=(l,u)=>langRoot(l)+'a1/'+u.slug+'/';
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
 const response=await page.goto(origin+p,{waitUntil:'domcontentloaded'});
 assert.equal(response.status(),200,p);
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
async function assertUnit(page,u){
 if(u.id==='A1-01'){
  assert.equal(await page.locator('[data-ref-panel]').count(),10);
  assert.equal(await page.locator('[data-ref-panel]:visible').count(),1);
  assert.equal(await page.locator('audio').count(),10);
  const model=JSON.parse(await page.locator('#ref-model').textContent());assert.equal(model.exercises.length,87);
  for(const q of model.exercises.filter(x=>['choice','match','dialogue','truefalse'].includes(x.type))){
   assert.deepEqual(await page.locator('#'+q.id+' .ref-options label span').allTextContents(),q.options);
   assert.equal(await page.locator('#'+q.id+' input[type=radio]').count(),q.options.length);
  }
  for(const id of model.steps){await page.locator('[data-ref-step="'+id+'"]').click();await page.waitForFunction(s=>document.querySelector('[data-ref-panel="'+s+'"]')?.hidden===false,id);await noOverflow(page,id);}
  return;
 }
 assert.equal(await page.locator('[data-step]').count(),6);
 assert.equal(await page.locator('[data-step]:visible').count(),1);
 assert.equal(await page.locator('audio').count(),5);
 const ids=await page.locator('[data-step]').evaluateAll(els=>els.map(x=>x.dataset.step));
 assert.deepEqual(ids,steps);
 const number=u.number;
 for(const step of steps.filter(x=>x!=='TEST')){
  const item=step==='COMM'?commMap.get('A1-U'+number+'-COMM'):baseMap.get('A1-U'+number+'-'+step);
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
   for(const route of [langRoot(locale),langRoot(locale)+'a1/',...pilot.map(u=>unitPath(locale,u))]){
    await go(page,route);visited++;
    assert.equal(await page.locator('html').getAttribute('lang'),locale);
    assert.equal(await page.locator('h1').count(),1);
    assert.equal(await page.locator('link[rel=alternate][hreflang]').count(),4);
    await noOverflow(page,route);
    if(route.endsWith('a1/')){const badgeLines=await page.locator('.level-token.big').evaluate(el=>{const range=document.createRange();range.selectNodeContents(el);return range.getClientRects().length;});assert.equal(badgeLines,1);assert.equal(await page.locator('[data-unit-card]').count(),12);assert.equal(await page.locator('.unit-open').count(),2);assert.equal(await page.locator('.genre-label').textContent(),'Telefongespräch');}
    if(route===langRoot(locale))assert.equal(await page.locator('.level-card').count(),4);
    const unit=pilot.find(u=>route.endsWith(u.slug+'/'));
    if(unit)await assertUnit(page,unit);
    if(screenshotDir&&locale==='tr'&&[390,1366].includes(width)){
     if(unit){await page.locator(unit.id==='A1-01'?'[data-ref-step=l01]':'[data-step-link=D01]').click();await page.evaluate(()=>window.scrollTo({top:0,left:0,behavior:'instant'}));}
     await page.screenshot({path:path.join(screenshotDir,(unit?unit.id:route.endsWith('a1/')?'level':'home')+'-'+width+'.png'),fullPage:false});
    }
   }
   await context.close();
  }
 }
 // Progress, old storage preservation, exact content plus playback across two units.
 const ctx=await browser.newContext({locale:'tr-TR',viewport:{width:390,height:844}});
 await ctx.addInitScript(()=>{
  localStorage.setItem('ap_cookie_consent','rejected');
  const set=(k,v)=>{if(localStorage.getItem(k)===null)localStorage.setItem(k,v);};
  set('AP-V16-A1-U01-COMM-response','Mina ist neu im Kurs.');
  set('AP-V16-A1-U01-COMM-objective',JSON.stringify({correct:2,answered:3,total:4,at:'2026-10-01T00:00:00.000Z'}));
  set('ap-gunluk-almanca:a1-metin-ve-gorsel-v1',JSON.stringify({last:'tanisma',results:{tanisma:4}}));
  set('ap-gunluk-almanca:last-lesson','apartman');
  set('ap-gunluk-almanca:apartman','Könnten Sie bitte die Tür leise schließen?');
 });
 const page=await ctx.newPage();watch(page);
 await go(page,'/almanca/');assert.match(await page.locator('[data-legacy-progress]').textContent(),/1 \/ 14/);assert.equal(await page.locator('[data-legacy-last] a').getAttribute('href'),'/gunluk-almanca/#apartman');
 await go(page,unitPath('tr',pilot[0]));assert.equal(await page.locator('[data-ref-progress-label]').textContent(),'0 / 8');
 const saved=await page.evaluate(()=>localStorage.getItem('AP-V16-A1-U01-COMM-objective'));
 assert.equal(await page.locator('[data-ref-legacy]').isVisible(),true);
 await validateAudio(page);
 await page.goto(origin+unitPath('tr',pilot[0])+'#comm');await page.waitForFunction(()=>document.querySelector('[data-ref-panel=l04]')?.hidden===false);
 await page.locator('[data-language=en]').click();await page.waitForURL('**/en/almanca/a1/'+pilot[0].slug+'/#comm');
 await page.waitForFunction(()=>document.querySelector('[data-ref-panel=l04]')?.hidden===false);
 await page.locator('[data-language=tr]').click();await page.waitForURL('**/a1/'+pilot[0].slug+'/#comm');
 await page.locator('[data-ref-step=l01]').click();
 const q=page.locator('#l01-e02');await q.locator('input').first().check();await q.locator('[data-check-answer]').click();
 assert.match(await q.locator('[data-feedback]').textContent(),/Tekrar deneyin/);
 await page.locator('[data-ref-step=errors]').click();assert.match(await page.locator('[data-errors]').textContent(),/Guten Tag/);
 await page.locator('[data-errors] a').click();await page.waitForFunction(()=>document.querySelector('[data-ref-panel=l01]')?.hidden===false);
 await q.locator('input[value="1"]').check();await q.locator('[data-check-answer]').click();assert.match(await q.locator('[data-feedback]').textContent(),/Doğru/);
 const data=JSON.parse(await page.locator('#ref-model').textContent());
 async function solve(x){
  const f=page.locator('#'+x.id);
  if(x.type==='pairs'){for(let i=0;i<x.answer.length;i++)await f.locator('[data-pair="'+i+'"]').selectOption(String(x.options.indexOf(x.answer[i])));}
  else if(x.type==='order'){const sorted=x.answer.replace(/[,.!?]/g,'').split(' ');for(const w of sorted){const i=x.options.findIndex(y=>y.replace(/[,.!?]/g,'')===w);assert.ok(i>=0);await f.locator('[data-token="'+i+'"]').click();}}
  else if(x.options)await f.locator('input[value="'+x.options.indexOf(x.answer)+'"]').check();
  else if(['role','free'].includes(x.type)){await f.locator('textarea').fill(x.model);await f.locator('[data-self]').check();return}
  else await f.locator('input').fill(x.answer[0]);
  await f.locator('[data-check-answer]').click();assert.match(await f.locator('[data-feedback]').textContent(),/Doğru/,x.id);
 }
 for(const id of data.steps.slice(0,8)){
  await page.locator('[data-ref-step="'+id+'"]').click();
  const section=page.locator('#'+id);
  await section.locator('[data-finish]').click();assert.ok(!(await section.locator('[data-finish-status]').textContent()).includes('Tamamlandı'));
  for(const x of data.exercises.filter(x=>data.owners[x.id]===id))await solve(x);
  if(id==='project')await section.locator('textarea').fill('Guten Tag! Ich heiße Sara. Ich komme aus Ägypten. Ich wohne in Bonn. Ich spreche Arabisch. Langsamer, bitte. Auf Wiedersehen!');
  for(const c of await section.locator('[data-ref-check]').all())await c.check();
  await section.locator('[data-finish]').click();assert.equal(await page.locator('[data-ref-step="'+id+'"]').getAttribute('data-complete'),'true');
 }
 assert.equal(await page.locator('[data-ref-progress-label]').textContent(),'8 / 8');
 assert.equal(await page.locator('[data-test-score]').textContent(),'18 / 18');
 await page.reload();await page.waitForFunction(()=>document.body.classList.contains('js-enabled'));
 assert.equal(await page.locator('[data-ref-progress-label]').textContent(),'8 / 8');
 await page.locator('[data-ref-step=review]').click();
 for(const day of [1,3,7]){const review=page.locator('[data-review="'+day+'"]');assert.match(await review.locator('[data-review-date]').textContent(),/Tekrar tarihi/);await review.locator('summary').click();for(const x of data.exercises.filter(x=>x.id.startsWith('r'+day+'-')))await solve(x);await review.locator('[data-review-finish]').click();assert.match(await review.locator('[data-review-status]').textContent(),/Erken pratik/);}
 assert.equal(await page.evaluate(()=>localStorage.getItem('AP-V16-A1-U01-COMM-objective')),saved);
 assert.equal(await page.evaluate(()=>localStorage.getItem('AP-V16-A1-U01-COMM-response')),'Mina ist neu im Kurs.');
 assert.equal(await page.evaluate(()=>localStorage.getItem('ap-gunluk-almanca:apartman')),'Könnten Sie bitte die Tür leise schließen?');
 await go(page,'/almanca/a1/');assert.match(await page.locator('[data-progress-id=A1] [data-progress-label]').textContent(),/1 \/ 12/);
 assert.equal(await page.locator('[data-unit-card=A1-01] [data-unit-status]').textContent(),'Tamamlandı');
 assert.ok((await page.locator('[data-resume-link]').getAttribute('href')).includes(pilot[1].slug));
 await go(page,unitPath('tr',pilot[1]));await validateAudio(page);
 // Explicit audio controls must actually set the rate and replay the source.
 const panel=page.locator('[data-step=D01] [data-audio-panel]');
 await panel.locator('[data-rate]').selectOption('0.75');
 assert.equal(await panel.locator('audio').evaluate(el=>el.playbackRate),0.75);
 await panel.locator('[data-replay]').click();
 await page.waitForFunction(()=>{const a=document.querySelector('[data-step=D01] audio');return !a.paused&&a.readyState>=2;});await panel.locator('audio').evaluate(el=>el.pause());
 await ctx.close();
 assert.deepEqual(errors,[]);
 console.log(`PASS ${visited} responsive route visits (TR/EN/DE × 320/390/1366), ${verifiedQuestions} source-question comparisons, ${audioTests} playable MP3 metadata checks, 8-step reference completion, legacy storage preservation, language switching and audio controls.`);
}finally{await browser.close();server.close();}
