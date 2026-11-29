const fs=require('node:fs');
const assert=require('node:assert/strict');
const data=JSON.parse(fs.readFileSync('data/news-editorial.json','utf8'));
const asOf=process.env.NEWS_AS_OF||new Date().toISOString().slice(0,10);
const allowed=new Set(['published','archived','review']);
let active=0,archived=0,review=0;
for(const [slug,e] of Object.entries(data.items)){
  assert.match(slug,/^[a-z0-9-]+$/);
  assert.ok(fs.existsSync('haberler/'+slug+'/index.html'),'Missing article: '+slug);
  assert.ok(allowed.has(e.state),'Invalid state: '+slug);
  for(const field of ['reviewBy','expiresOn'])if(e[field])assert.match(e[field],/^\d{4}-\d{2}-\d{2}$/);
  if(e.state==='published'&&e.expiresOn&&e.expiresOn<asOf)archived++;
  else if(e.state==='published'&&e.reviewBy&&e.reviewBy<asOf)review++;
  else if(e.state==='published')active++;
  else if(e.state==='review')review++;
  else archived++;
}
const required=fs.readdirSync('haberler',{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name).filter(x=>{
const html=fs.readFileSync('haberler/'+x+'/index.html','utf8');return html.includes('"@type":"NewsArticle"');
});
for(const slug of required)assert.ok(data.items[slug],'Untracked NewsArticle: '+slug);
const hub=fs.readFileSync('haberler/index.html','utf8');
assert.ok(!hub.includes('id="arsiv"'),'Public archive must not exist');
const rss=fs.readFileSync('rss.xml','utf8');
const home=fs.readFileSync('index.html','utf8');
for(const [slug,e] of Object.entries(data.items)){
 const excluded=e.state!=='published'||(e.expiresOn&&e.expiresOn<asOf)||(e.reviewBy&&e.reviewBy<asOf);
 if(excluded){
  const href='/haberler/'+slug+'/';
  for(const [name,html] of [['hub',hub],['home',home],['RSS',rss]])assert.ok(!html.includes(href),slug+': excluded story in '+name);
 }
}
const {routes:retiredRoutes}=require('./news-retirements.js');
const sitemaps=fs.readdirSync('.').filter(f=>/^sitemap-.*\.xml$/.test(f)).map(f=>fs.readFileSync(f,'utf8'));
for(const route of retiredRoutes){
 const id=route.split('/').at(-1);
 assert.ok(!data.items[id],route+' still has public editorial entry');
 for(const prefix of ['','en/','de/']){
   assert.ok(!fs.existsSync(prefix+route+'/index.html'),prefix+route+' retired article still on disk');
   for(const input of ['rss.xml',prefix+'index.html',prefix+'haberler/index.html']){
     assert.ok(!fs.readFileSync(input,'utf8').includes('/'+prefix+route+'/'),route+' retired link remains in '+input);
   }
   assert.ok(!sitemaps.some(s=>s.includes('https://almanyapusulasi.de/'+prefix+route+'/')),route+' retired URL still indexed');
 }
}
console.log('News editorial QA: '+active+' live, '+archived+' archived, '+review+' under review as of '+asOf);
