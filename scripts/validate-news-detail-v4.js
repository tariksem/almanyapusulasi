const fs=require('node:fs');
const assert=require('node:assert/strict');
const {items}=JSON.parse(fs.readFileSync('data/news-languages.json','utf8'));
let checked=0;
for(const [slug,story] of Object.entries(items))for(const lang of ['tr','en','de']){
  const prefix=lang==='tr'?'':lang+'/';
  const path=prefix+'haberler/'+slug+'/index.html';
  const html=fs.readFileSync(path,'utf8');
  assert.ok(html.includes('data-news-detail-v4'),path+' missing V4 template');
  assert.ok(html.includes('/assets/fonts/news-v4/fonts.css')&&html.includes('/assets/news-detail-v4.css')&&html.includes('/assets/js/news-detail-v4.js'),path+' missing V4 assets');
  for(const marker of ['nd-masthead','nd-byline','nd-body','nd-hero','nd-rail','nd-more','data-save','data-copy','data-size'])assert.ok(html.includes(marker),path+' missing '+marker);
  const links=[...html.matchAll(/class="nd-related" href="([^"]+)"/g)].map(m=>m[1]);
  assert.ok(links.length>0,path+' missing recommendations');
  for(const link of links){assert.ok(link.startsWith('/'+prefix+'haberler/')&&link!=='/'+prefix+'haberler/'+slug+'/',path+' recommendation language or self-link');assert.ok(fs.existsSync(link.slice(1)+'index.html'),path+' broken recommendation');}
  for(const m of html.matchAll(/class="nd-contents"[^>]*>([\s\S]*?)<\/nav>/g))for(const link of m[1].matchAll(/href="#([^"]+)"/g))assert.ok(html.includes('id="'+link[1]+'"'),path+' broken section navigation');
  const archive=fs.readFileSync(prefix+'haberler/index.html','utf8');
  assert.ok(!archive.includes('data-news-detail-v4'),prefix+' archive inadvertently changed');
  checked++;
}
for(const asset of ['inter-latin','inter-latin-ext','source-sans-3-latin','source-sans-3-latin-ext'])assert.ok(fs.readFileSync('assets/fonts/news-v4/'+asset+'.woff2').subarray(0,4).toString()==='wOF2',asset+' invalid font');
console.log('V4 news detail QA: '+checked+' localized editions, layout, assets, same-language links, section navigation and unchanged portal.');
