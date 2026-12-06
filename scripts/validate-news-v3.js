const fs=require('node:fs');
const assert=require('node:assert/strict');
const {validateHome}=require('./pusulamix/portal-cutover.cjs');
let baseline;
// Also guard the tracked source (the build must never resurrect the old section).
const sourceHomes=JSON.parse(fs.readFileSync('data/home-v53.json','utf8'));
for(const lang of ['tr','en','de'])validateHome(sourceHomes[lang],lang);
for(const lang of ['tr','en','de']){
 const prefix=lang==='tr'?'':lang+'/';
 const hub=fs.readFileSync(prefix+'haberler/index.html','utf8');
 const home=fs.readFileSync(prefix+'index.html','utf8');
 assert.ok(hub.includes('class="ap-news-v3"'),lang+': V3 missing');
 assert.ok(!hub.includes('id="arsiv"'),lang+': archive present');
 assert.ok(hub.includes('/assets/news-v3.css')&&hub.includes('/assets/js/news-v3.js'),lang+': assets missing');
 const links=html=>[...html.matchAll(/<a class="news-card" href="([^"]+)"/g)].map(m=>m[1]);
 const portal=links(hub),featured=links(home);
 assert.equal(new Set(portal).size,portal.length);
 assert.equal(new Set(featured).size,featured.length);
 assert.equal(featured.length,0,lang+': legacy home news cards must not return');
 validateHome(home,lang);
 const slideLinks=[...hub.matchAll(/<a class="news-slide" data-slide-index="(\d+)" href="([^"]+)"( hidden)?>/g)];
 const imageCount=portal.filter(h=>hub.includes('src="/assets/news/photos/'+h.split('/').filter(Boolean).at(-1)+'.jpg"')).length;
 assert.equal(slideLinks.length,Math.min(10,imageCount),lang+': headline slider count');
 assert.equal(new Set(slideLinks.map(m=>m[2])).size,slideLinks.length,lang+': duplicate headlines');
 slideLinks.forEach((m,i)=>{assert.equal(Number(m[1]),i);assert.equal(Boolean(m[3]),i!==0);assert.ok(portal.includes(m[2]),lang+': slider links outside active portal');});
 assert.equal([...hub.matchAll(/data-slider-go="\d+"/g)].length,slideLinks.length,lang+': slide control count');
 const spotlightLinks=[...hub.matchAll(/<a class="news-spotlight-card" href="([^"]+)">/g)].map(m=>m[1]);
 assert.equal(spotlightLinks.length,Math.min(4,Math.max(0,imageCount-slideLinks.length)),lang+': spotlight count');
 assert.equal(new Set(spotlightLinks).size,spotlightLinks.length,lang+': duplicate spotlight links');
 spotlightLinks.forEach(h=>{assert.ok(portal.includes(h),lang+': spotlight outside active portal');assert.ok(!slideLinks.some(m=>m[2]===h),lang+': duplicate slider/spotlight story');});
 assert.ok(hub.includes('class="news-hero-actions"'),lang+': compact filter layout missing');
 if(slideLinks.length)assert.ok(hub.includes('class="news-featured-layout'),lang+': editorial layout missing');
 assert.ok(!home.includes('class="news-featured"')&&!home.includes('class="news-spotlight-card"'),lang+': slider leaked to general homepage');
 if(slideLinks.length)assert.ok(hub.indexOf('class="news-featured"')<hub.indexOf('class="section news-latest"'),lang+': slider must precede news feed');

 for(const href of portal){
  assert.ok(href.startsWith('/'+prefix+'haberler/'),lang+': wrong locale '+href);
  assert.ok(fs.existsSync(href.slice(1)+'index.html'),lang+': broken link '+href);
 }
 for(const href of featured)assert.ok(portal.includes(href),lang+': homepage mismatch');
 const topics=new Map([...hub.matchAll(/<a class="news-card" href="([^"]+)" data-topic="([^"]+)" data-region="([^"]*)"/g)].map(m=>[m[1],{topic:m[2],region:m[3]}]));
 assert.equal(topics.size,portal.length,lang+': card topic or region missing');
 const editorial=JSON.parse(fs.readFileSync('data/news-editorial.json','utf8')).items;
 for(const href of featured){const e=editorial[href.split('/').filter(Boolean).at(-1)];assert.ok(['money','migration','consumer'].includes(e.topic)||(e.topic==='general'&&e.priority>=15&&e.legalStatus),lang+': non-service story');}
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const localizedTitle=href=>{
  const article=fs.readFileSync(href.slice(1)+'index.html','utf8');
  for(const m of article.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
   const schema=JSON.parse(m[1]);const news=(schema['@graph']||[schema]).find(x=>x['@type']==='NewsArticle');
   if(news)return esc(news.headline);
  }
  assert.fail(lang+': missing NewsArticle headline '+href);
 };
 const titles=new Map(portal.map(h=>[h,localizedTitle(h)]));
 for(const href of portal){
   const article=fs.readFileSync(href.slice(1)+'index.html','utf8');
   const blocks=[...article.matchAll(/<aside data-ap-related="true">([\s\S]*?)<\/aside>/g)];
   const candidates=portal.filter(other=>other!==href&&topics.get(other).topic===topics.get(href).topic);
   assert.equal(blocks.length,candidates.length?1:0,lang+': related news block mismatch '+href);
   if(blocks.length){
     const refs=[...blocks[0][1].matchAll(/<a href="([^"]+)">([\s\S]*?)<\/a>/g)];
     assert.equal(refs.length,Math.min(3,candidates.length),lang+': related story count '+href);
     assert.equal(new Set(refs.map(r=>r[1])).size,refs.length,lang+': duplicated related story '+href);
     assert.deepEqual(refs.map(r=>r[1]),candidates.slice(0,3),lang+': related ordering or membership differs '+href);
     for(const r of refs){
      assert.ok(candidates.includes(r[1]),lang+': stale, self, wrong locale or topic related link '+r[1]);
      assert.equal(r[2],titles.get(r[1]),lang+': related story title differs '+r[1]);
     }
   }
 }

 const search=home.match(/<script type="application\/json" id="ap-news-search">([\s\S]*?)<\/script>/);
 assert.ok(search,lang+': missing news search payload');
 assert.deepEqual(JSON.parse(search[1]).map(x=>x.url),portal,lang+': news search index differs from portal');
 const ids=portal.map(h=>h.split('/').filter(Boolean).at(-1));
 const selected=featured.map(h=>h.split('/').filter(Boolean).at(-1));
 const slides=slideLinks.map(m=>m[2].split('/').filter(Boolean).at(-1));
 const spotlight=spotlightLinks.map(h=>h.split('/').filter(Boolean).at(-1));
 if(baseline)assert.deepEqual({ids,selected,slides,spotlight},baseline);else baseline={ids,selected,slides,spotlight};
}
console.log('V3 multilingual portal and homepage parity passed');
