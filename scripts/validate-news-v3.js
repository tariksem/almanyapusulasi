const fs=require('node:fs');
const assert=require('node:assert/strict');
let baseline;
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
 assert.equal(featured.length,Math.min(5,portal.length));
 for(const href of portal){
  assert.ok(href.startsWith('/'+prefix+'haberler/'),lang+': wrong locale '+href);
  assert.ok(fs.existsSync(href.slice(1)+'index.html'),lang+': broken link '+href);
 }
 for(const href of featured)assert.ok(portal.includes(href),lang+': homepage mismatch');
 const search=home.match(/<script type="application\/json" id="ap-news-search">([\s\S]*?)<\/script>/);
 assert.ok(search,lang+': missing news search payload');
 assert.deepEqual(JSON.parse(search[1]).map(x=>x.url),portal,lang+': news search index differs from portal');
 const ids=portal.map(h=>h.split('/').filter(Boolean).at(-1));
 const selected=featured.map(h=>h.split('/').filter(Boolean).at(-1));
 if(baseline)assert.deepEqual({ids,selected},baseline);else baseline={ids,selected};
}
console.log('V3 multilingual portal and homepage parity passed');
