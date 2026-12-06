import fs from 'node:fs';
import assert from 'node:assert/strict';
import cutover from './pusulamix/portal-cutover.cjs';

const SHA=process.env.GITHUB_SHA||'';
const BASE='https://almanyapusulasi.de';
const mode=process.argv[2];
assert.match(SHA,/^[a-f0-9]{40}$/i,'A real GITHUB_SHA is required');
const langs=['tr','de','en'];
const root=lang=>lang==='tr'?'/':'/'+lang+'/';
function validateMagazine(html,lang){
 assert.match(html,new RegExp('<html\\b[^>]*lang="'+lang+'"'),lang+' magazine language');
 assert(html.includes('data-pusulamix="1"'),lang+' magazine shell');
 for(const [id] of cutover.cats)assert(html.includes('href="'+cutover.cat(lang,id)+'"'),lang+' magazine missing category '+id);
 assert(!/<a\b[^>]*href="\/(?:en\/|de\/)?haberler\/"/.test(html),lang+' legacy hub visible');
}
function validateGundem(html,lang){
 const links=[...html.matchAll(/<article class="pm-slide" data-slide data-news-id="([^"]+)">([\s\S]*?)<\/article>/g)];
 assert(links.length>0&&links.length<=10,lang+' newest article slider missing or over 10');
 assert.equal(new Set(links.map(m=>m[1])).size,links.length,lang+' duplicate slider items');
 const prefix=lang==='tr'?'/':'/de/';
 for(const [,id,body] of links)assert(body.includes('href="'+prefix+'haberler/'+id+'/"'),lang+' wrong locale or missing canonical story link '+id);
 const archive=[...html.matchAll(/<article\b[^>]*data-news-card[^>]*data-news-id="([^"]+)"[^>]*>/g)].map(m=>m[1]);
 assert(archive.length>=links.length&&new Set(archive).size===archive.length,lang+' archive coverage or duplication');
 assert.deepEqual(archive.slice(0,links.length),links.map(m=>m[1]),lang+' slider must match newest archive stories');
 return {slides:links.map(m=>m[1]),archive};
}
function verifyMenu(shell,ui){
 assert(shell.includes('href:"/pusulamix/",label:"PusulaMix"'),'TR global menu missing PusulaMix');
 assert(!shell.includes('href:"/haberler/",label:"Haberler"'),'Legacy global menu remains');
 assert(ui.includes('["PusulaMix","PusulaMix","/pusulamix/",null]')&&ui.includes('"/de/pusulamix/"'),'Localized global menu missing PusulaMix');
}
async function inspect(read){
 for(const lang of langs)cutover.validateHome(await read(root(lang)),lang);
 verifyMenu(await read('/assets/js/analytics-consent.js'),await read('/assets/js/i18n-ui.js'));
 const ids={};
 for(const lang of ['tr','de']){
  validateMagazine(await read(cutover.magazine(lang)),lang);
  ids[lang]=validateGundem(await read(cutover.cat(lang,'gundem')),lang);
 }
 assert.deepEqual(ids.tr,ids.de,'Gündem slider IDs must match TR/DE');
 for(const lang of ['tr','de']){
  const article=(lang==='tr'?'/':'/de/')+'haberler/'+ids[lang].slides[0]+'/';
  const content=await read(article);
  assert(content.includes('rel="canonical" href="'+BASE+article+'"'),article+' canonical story broken');
 }
 return {homeCount:0,archiveCount:ids.tr.archive.length,pusulamixSliderCount:ids.tr.slides.length,pusulamixCategories:6};
}
if(mode==='bundle'){
 const read=async p=>fs.readFileSync('dist'+p+(p.endsWith('/')?'index.html':''),'utf8');
 const counts=await inspect(read);
 for(const lang of langs){
  const legacy=root(lang)+'haberler/';
  const content=await read(legacy);
  assert(content.includes('http-equiv="refresh"')&&content.includes('url='+cutover.magazine(lang))&&!content.includes('class="news-card"'),legacy+' fallback not retired');
 }
 const stamp={commit:SHA,createdAt:new Date().toISOString(),...counts};
 fs.writeFileSync('dist/release-status.json',JSON.stringify(stamp)+'\n');
 console.log('PusulaMix release bundle verified',stamp);
}else if(mode==='live'){
 const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 async function get(path,redirect='follow'){
  const url=BASE+path+(path.includes('?')?'&':'?')+'release='+SHA;
  return fetch(url,{redirect,cache:'no-store',headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(15000)});
 }
 async function read(path){
  const response=await get(path);
  if(!response.ok)throw Error(path+' HTTP '+response.status);
  return response.text();
 }
 let last;
 for(let attempt=1;attempt<=6;attempt++){
  try{
   const stamp=JSON.parse(await read('/release-status.json'));
   assert.equal(stamp.commit,SHA,'Cloudflare is still serving a different release');
   const counts=await inspect(read);
   for(const [key,value] of Object.entries(counts))assert.equal(value,stamp[key],'Deployed '+key+' is from a different build');
   for(const lang of langs){
    const from=root(lang)+'haberler/',response=await get(from,'manual');
    assert.equal(response.status,301,from+' legacy portal not retired');
    assert.equal(response.headers.get('location'),BASE+cutover.magazine(lang)+'?release='+SHA,from+' wrong redirect destination');
   }
   console.log('Live PusulaMix cutover verified:',SHA,counts);last=null;break;
  }catch(error){last=error;console.error('Live release check '+attempt+'/6:',error.message);if(attempt<6)await sleep(5000);}
 }
 if(last)throw last;
}else throw Error('Use: node scripts/verify-news-release.mjs bundle|live');
