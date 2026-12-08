'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pairedNews,inCategory,route}=require('./public-build.cjs');
const {pairs,routes,validateManifest,validateIndexed}=require('./public-routes.cjs');
function sample(){
 const editorial={},catalog={},photos={},files=new Map();
 for(let i=0;i<13;i++){
  const id='news-'+String(i).padStart(2,'0'),published='2026-12-'+String(i%5+1).padStart(2,'0');
  editorial[id]={state:'published',source:'https://example.test/source',verifiedOn:published,reviewBy:'2026-12-10',topic:i%2?'money':'culture'};
  catalog[id]={published};
  for(const lang of ['tr','de']){
   const href=(lang==='tr'?'/':'/de/')+'haberler/'+id+'/';
   files.set(href.slice(1)+'index.html','<link rel="canonical" href="https://almanyapusulasi.de'+href+'"><script type="application/ld+json">'+JSON.stringify({'@type':'NewsArticle',datePublished:published,headline:'Title',description:'Text',articleSection:'News'})+'</script>');
  }
 }
 return {editorial,catalog,photos,files,asOf:'2026-12-06',read:f=>files.get(f),exists:f=>files.has(f)}
}
test('sorted by first publication date, stable tie, categories only from published original pairs',()=>{const r=pairedNews(sample());assert.equal(r.length,13);assert.equal(r[0].id,'news-04');assert(r.every((x,i)=>!i||r[i-1].date>=x.date));assert(r.filter(x=>inCategory(x,'magazin')).every(x=>x.topic==='culture'));assert(!r.some(x=>inCategory(x,'testler')))});
test('review, expiration, future, missing locale, bad canonical and date mismatch fail closed',()=>{const s=sample();s.editorial['news-00'].state='review';s.editorial['news-01'].reviewBy='2026-12-05';s.editorial['news-02'].expiresOn='2026-12-05';s.catalog['news-03'].published='2026-12-07';s.files.delete('de/haberler/news-04/index.html');s.files.set('haberler/news-05/index.html',s.files.get('haberler/news-05/index.html').replace('almanyapusulasi.de','example.test'));s.files.set('haberler/news-06/index.html',s.files.get('haberler/news-06/index.html').replace('"datePublished":"2026-12-02"','"datePublished":"2026-12-01"'));assert.deepEqual(pairedNews(s).map(x=>x.id).sort(),['news-07','news-08','news-09','news-10','news-11','news-12'])});
test('only exact TR/DE route set, no English or extra namespace allowed',t=>{const r=fs.mkdtempSync(path.join(os.tmpdir(),'pm-routes-'));t.after(()=>fs.rmSync(r,{recursive:true,force:true}));let rows=pairs.flatMap(([tr,de],i)=>[{locale:'tr',path:tr,group:i?'category:'+tr.split('/').at(-2):'home:home',fixture:false,indexable:true},{locale:'de',path:de,group:i?'category:'+tr.split('/').at(-2):'home:home',fixture:false,indexable:true}]);fs.writeFileSync(path.join(r,'pusulamix-public-routes.json'),JSON.stringify(rows));assert.deepEqual(validateManifest(r),routes);assert.equal(validateIndexed([...routes],{root:r}).size,14);assert.throws(()=>validateIndexed([...routes,'/en/pusulamix/'],{root:r}));assert.throws(()=>validateIndexed([...routes].slice(1),{root:r}));assert.equal(route('de','hayat'),'/de/pusulamix/rubrik/hayat/');});

test('real original life discovery cards, SVGs, filters and original bilingual guide URLs migrate without alteration',()=>{
 const {readGuides,lifeDiscovery}=require('./public-build.cjs');
 const read=f=>fs.existsSync(f)?fs.readFileSync(f,'utf8'):null;
 const guides=readGuides(read);
 assert.equal(guides.length,10);
 for(const lang of ['tr','de']){
  const source=read((lang==='tr'?'':'de/')+'almanyada-yasam/index.html');
  const h=lifeDiscovery(source,lang,guides);
  assert.equal((h.match(/<svg class="life-card-illustration"[^>]*>[\s\S]*?<\/svg>/g)||[]).length,10);
  assert.deepEqual(h.match(/<svg class="life-card-illustration"[^>]*>[\s\S]*?<\/svg>/g),source.match(/<svg class="life-card-illustration"[^>]*>[\s\S]*?<\/svg>/g));
  assert.equal((h.match(/<h2\b/g)||[]).length,(h.match(/<\/h2>/g)||[]).length);
  assert.equal((h.match(/<h3\b/g)||[]).length,(h.match(/<\/h3>/g)||[]).length);
  for(const g of guides)assert(h.includes('href="'+g.copies[lang].href+'"'));
  for(const filter of ['all','home','social','family','student','new'])assert(h.includes('data-filter="'+filter+'"'));
  assert(h.includes('id="life-random-hero"')&&h.includes('id="ency-query"'));
 }
});

// Regression: no coffee or entertainment padding, no review-date freshness, no missing-date freshness.
test('Gündem is sorted by original source date and only the publication day or preceding day is current',()=>{
 const {agendaRows,isFreshAgenda}=require('./public-build.cjs');
 const row=(id,topic,date,sourceDate)=>({id,topic,date,sourceDate});
 const rows=[row('old','general','2026-12-08','2026-12-03'),row('coffee','coffee','2026-12-08','2026-12-08'),row('new','local','2026-12-08','2026-12-07'),row('culture','culture','2026-12-08','2026-12-08'),row('unknown','general','2026-12-08',null),row('today','general','2026-12-08','2026-12-08')];
 assert.deepEqual(agendaRows(rows).map(r=>r.id),['today','new','old','unknown']);
 assert.deepEqual(agendaRows(rows).filter(r=>isFreshAgenda(r,'2026-12-08')).map(r=>r.id),['today','new']);
 assert(!isFreshAgenda(rows[2],'2026-12-09')); assert(!isFreshAgenda(rows[2],'2026-12-06'));
 assert(inCategory(rows[1],'eglence')); assert(inCategory(rows[3],'magazin'));
});

test('current home never promotes an archive story as the lead; single German story and empty states are accurate',()=>{
 const {renderFactory}=require('./public-build.cjs');
 const row=(id,topic,date,sourceDate)=>({id,topic,date,sourceDate,copies:{tr:{href:'/haberler/'+id+'/',title:id,description:id,category:'Haber'},de:{href:'/de/haberler/'+id+'/',title:id,description:id,category:'Nachricht'}},photo:null});
 const rows=[row('current-story','general','2026-12-08','2026-12-07'),row('old-story','general','2026-12-08','2026-12-01'),row('coffee-story','coffee','2026-12-08','2026-12-08')];
 const root=renderFactory('tr','2026-12-08',rows,[],null,()=>false)(null);
 const news=root.split('<section class="pm-news-home">')[1].split('</section>')[0];
 assert(news.includes('current-story')&&news.includes('Önceki gündem')&&news.includes('Arşiv'));assert(!news.includes('coffee-story'));
 assert(renderFactory('de','2026-12-08',rows,[],null,()=>false)(null).includes('1 geprüfte Meldung mit einer Quelle'));
 const empty=renderFactory('tr','2026-12-10',rows,[],null,()=>false)(null);assert(empty.includes('doğrulanmış yeni gelişme yok')&&!empty.includes('class="pm-lead"'));
});
