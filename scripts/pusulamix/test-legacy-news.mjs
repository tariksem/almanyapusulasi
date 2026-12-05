import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {loadLegacyNewsSnapshot,projectLegacyNews,renderLegacyNews} from './legacy-news.mjs';
function sample(n=12){
 const editorial={},catalog={},articles=[];
 for(let i=0;i<n;i++){
  const id='news-'+String(i).padStart(2,'0'),published='2026-12-'+String(i%5+1).padStart(2,'0');
  editorial[id]={state:'published',source:'https://example.test/source',verifiedOn:published,reviewBy:'2026-12-10',topic:i%2?'money':'local'};
  catalog[id]={published};
  for(const locale of ['tr','de']){
   const p=(locale==='tr'?'/':'/de/')+'haberler/'+id+'/';
   articles.push({id,locale,path:p.slice(1)+'index.html',canonical:'https://almanyapusulasi.de'+p,article:{datePublished:published,headline:'Title <example> '+id,description:'Description',articleSection:'News'}});
  }
 }
 return {repoSha:'a'.repeat(40),asOf:'2026-12-05',editorial,catalog,articles};
}
test('real-news projection selects ten newest paired rows, stable tie, regardless of input order',()=>{
 const s=sample(),a=projectLegacyNews(s),b=projectLegacyNews({...s,articles:s.articles.reverse()});
 assert.equal(a.latest.length,10);assert.deepEqual(a,b);assert.equal(a.latest[0].id,'news-04');
 assert(a.latest.every((r,i)=>!i||a.latest[i-1].published>=r.published));
});
test('expired, overdue, future, unpublished, absent translations, duplicate or wrong canonical and publication date are rejected',()=>{
 const s=sample(9);s.editorial['news-00'].state='review';s.editorial['news-01'].reviewBy='2026-12-04';s.editorial['news-02'].expiresOn='2026-12-04';s.catalog['news-03'].published='2026-12-06';
 s.articles=s.articles.filter(r=>!(r.id==='news-04'&&r.locale==='de'));s.articles.find(r=>r.id==='news-05').canonical='https://example.test/';
 s.articles.find(r=>r.id==='news-06').article.datePublished='2026-12-01';s.articles.push(s.articles.find(r=>r.id==='news-07'));
 assert.deepEqual(projectLegacyNews(s).latest.map(r=>r.id),['news-08']);
});
test('native old canonical links only, escaped titles, no copied images or fake urgency, up to 10 slides',()=>{
 const a=projectLegacyNews(sample()),h=renderLegacyNews(a,'tr','home','/pusulamix/kategori/gundem/'),g=renderLegacyNews(a,'de','category','/de/pusulamix/rubrik/gundem/');
 assert.equal((h.match(/data-legacy-news=/g)||[]).length,10);assert.equal((g.match(/data-slider-slide/g)||[]).length,10);
 assert(h.includes('Title &lt;example&gt;'));assert(!h.includes('Title <example>'));assert(h.includes('href="/pusulamix/kategori/gundem/"'));
 assert(g.includes('https://almanyapusulasi.de/de/haberler/news-04/'));assert(!h.includes('<img'));assert(!h.includes('Son dakika'));
 assert.equal(renderLegacyNews({latest:[]},'tr','home','/'), '');
});

test('reads actual local catalogue and paired JSON-LD without modifying original files',async t=>{
 const s=sample(2),root=await mkdtemp(join(tmpdir(),'pm-news-test-'));t.after(()=>rm(root,{recursive:true,force:true}));
 async function put(p,data){await mkdir(dirname(join(root,p)),{recursive:true});await writeFile(join(root,p),data);}
 await put('data/news-editorial.json',JSON.stringify({items:s.editorial}));await put('data/news-languages.json',JSON.stringify({items:s.catalog}));
 for(const r of s.articles)if(!(r.id==='news-01'&&r.locale==='de'))await put(r.path,'<link rel="canonical" href="'+r.canonical+'"><script type="application/ld+json">'+JSON.stringify({'@type':'NewsArticle',...r.article})+'</script>');
 const loaded=await loadLegacyNewsSnapshot(root,{repoSha:s.repoSha,asOf:s.asOf});
 assert.deepEqual(projectLegacyNews(loaded).latest.map(r=>r.id),['news-00']);
});
