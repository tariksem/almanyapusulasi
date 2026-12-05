// Candidate-only browser checks mirror the pinned D.3.2 acceptance thresholds.
// This does NOT replace the repository's full all-unit browser-test.mjs.
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const types={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.ico':'image/x-icon','.woff2':'font/woff2','.mp3':'audio/mpeg','.json':'application/json; charset=utf-8'};
export async function inspectCandidate({source,output,document,slot,screenshots}){
 const server=createServer((req,res)=>{
  try{
   const pn=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
   let file;for(const root of [output,source]){let candidate=path.resolve(root,'.'+pn);if(candidate!==root&&!candidate.startsWith(root+path.sep))throw Error('outside local root');if(fs.existsSync(candidate)&&fs.statSync(candidate).isDirectory())candidate=path.join(candidate,'index.html');if(fs.existsSync(candidate)&&fs.statSync(candidate).isFile()){file=candidate;break;}}
   if(!file){res.writeHead(404).end();return;}
   const size=fs.statSync(file).size;const headers={'Content-Type':types[path.extname(file)]||'application/octet-stream','Content-Length':size,'Accept-Ranges':'bytes','Cache-Control':'no-store'};
   const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');if(range){const start=Number(range[1]),end=range[2]?Math.min(Number(range[2]),size-1):size-1;if(start>=size||start>end){res.writeHead(416,{'Content-Range':'bytes */'+size}).end();return;}res.writeHead(206,{...headers,'Content-Length':end-start+1,'Content-Range':`bytes ${start}-${end}/${size}`});fs.createReadStream(file,{start,end}).pipe(res);}else{res.writeHead(200,headers);fs.createReadStream(file).pipe(res);}
  }catch(e){res.writeHead(500).end(String(e));}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port;
 let browser;const measurements=[],problems=[],localErrors=new Set();
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  fs.mkdirSync(screenshots,{recursive:true});
  for(const locale of ['tr','en','de'])for(const [width,height] of [[375,560],[360,640],[375,667],[768,1024],[1280,720]]){
   const ctx=await browser.newContext({locale:{tr:'tr-TR',en:'en-GB',de:'de-DE'}[locale],viewport:{width,height},deviceScaleFactor:1});
   try{
    await ctx.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
    await ctx.addInitScript(()=>localStorage.setItem('ap_cookie_consent','rejected'));
    const page=await ctx.newPage();page.on('pageerror',e=>problems.push(String(e)));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(origin+'/'))localErrors.add(r.status()+' '+new URL(r.url()).pathname);});
    const url=origin+(locale==='tr'?'/':'/'+locale+'/')+'almanca/'+slot.level+'/'+slot.slug+'/';
    const response=await page.goto(url,{waitUntil:'domcontentloaded'});assert.equal(response.status(),200);
    await page.waitForFunction(()=>document.body.classList.contains('js-enabled')&&window.__apShellReady===true&&document.querySelector('.site-header .site-brand-logo')?.naturalWidth>0&&document.documentElement.lang===document.body.dataset.locale,{},{timeout:20000});
    await page.evaluate(()=>document.fonts.ready);
    const route=page.locator('.ref-route-details'),about=page.locator('.ref-unit-about');const compact=width<1024;
    assert.equal(await route.evaluate(e=>e.open),!compact);assert.equal(await page.locator('.ref-sidebar').evaluate(e=>getComputedStyle(e).position),compact?'static':'sticky');
    assert.equal(await about.evaluate(e=>e.open),false);await about.locator(':scope > summary').focus();await page.keyboard.press('Enter');assert.equal(await about.evaluate(e=>e.open),true);assert.equal(await about.locator('.ref-unit-info > p').textContent(),document.goal[locale]);await about.locator(':scope > summary').focus();await page.keyboard.press('Enter');assert.equal(await about.evaluate(e=>e.open),false);
    if(compact)assert.ok(await route.locator(':scope > summary').evaluate(e=>e.getBoundingClientRect().height>=44));
    assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'noindex, follow');
    const model=JSON.parse(await page.locator('#ref-model').textContent());assert.equal(model.id,document.id);assert.equal(model.exercises.length,document.lessons.reduce((n,l)=>n+l.exercises.length,0)+document.test.length+document.reviews.reduce((n,r)=>n+r.exercises.length,0));
    assert.equal(await page.locator('audio').count(),document.audio.length);
    assert.equal(await page.locator('[data-ref-panel]').count(),document.steps.length);
    assert.equal(await page.locator('[data-tr-reading]').count()>0,locale==='tr');
    assert.equal(await page.locator('#test [data-tr-reading],#review [data-tr-reading],#project [data-tr-reading]').count(),0);
    for(const lesson of document.lessons){
     const visible=page.locator('[data-ref-panel]:visible');if(await visible.getAttribute('id')!==lesson.id){if(!await route.evaluate(e=>e.open))await route.locator(':scope > summary').click();await page.locator(`[data-ref-step="${lesson.id}"]`).click();await page.waitForFunction(id=>document.getElementById(id)?.hidden===false,lesson.id);}
     if(compact)assert.equal(await route.evaluate(e=>e.open),false);
     await page.evaluate(()=>window.scrollTo({top:0,left:0,behavior:'instant'}));await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
     const panel=page.locator('#'+lesson.id);assert.equal(await panel.locator('.ref-first-win').count(),1);
     assert.equal(await panel.locator('.ref-win-phrase').textContent(),lesson.firstWin);
     const metrics=await panel.locator('.ref-first-win').evaluate(el=>{const r=el.getBoundingClientRect(),p=el.querySelector('.ref-win-phrase').getBoundingClientRect();return {top:r.top,height:r.height,visible:Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0))/r.height,phraseBottom:p.bottom,viewport:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,bodyFont:getComputedStyle(document.body).fontFamily,headingFont:getComputedStyle(document.querySelector('h1')).fontFamily,filters:[document.body,document.querySelector('main'),document.querySelector('h1')].map(e=>getComputedStyle(e).filter)};});
     const row={locale,width,height,lesson:lesson.id,top:metrics.top,visible:metrics.visible,phraseBottom:metrics.phraseBottom,scrollWidth:metrics.scrollWidth};measurements.push(row);
     const info=JSON.stringify(row);assert.ok(metrics.top<=(width>=1024?450:600),info);assert.ok(metrics.visible>=.5,info);assert.ok(metrics.phraseBottom<=height+1,info);assert.ok(metrics.scrollWidth<=metrics.viewport+1,info);assert.match(metrics.bodyFont,/Source Sans 3/);assert.match(metrics.headingFont,/Inter/);assert.ok(metrics.filters.every(f=>f==='none'));
     if(lesson.id===document.lessons[0].id)await page.screenshot({path:path.join(screenshots,`${document.id}-${locale}-${width}x${height}.png`)});
    }
   }finally{await ctx.close();}
  }
  assert.deepEqual(problems,[]);assert.deepEqual([...localErrors],[]);assert.equal(measurements.length,document.lessons.length*15);
  return {status:'pass',scope:'candidate-only actual static shell, original runtime and CSS; not full-repository browser-test suite',checks:measurements.length,max_mobile_top:Math.max(...measurements.filter(x=>x.width<1024).map(x=>x.top)),max_desktop_top:Math.max(...measurements.filter(x=>x.width>=1024).map(x=>x.top)),min_visible:Math.min(...measurements.map(x=>x.visible)),measurements};
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
}
