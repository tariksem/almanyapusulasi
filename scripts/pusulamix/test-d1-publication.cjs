'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {DatabaseSync}=require('node:sqlite');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {collectLegacyPublication,build}=require('./public-build.cjs');
const {encode,stage,readRelease,readCurrent,activate,head}=require('./publication-store.cjs');
const {localDb,readEnvelope,writeEnvelope,restoreArticles}=require('./d1-publication.cjs');
const migration=fs.readFileSync(path.join(__dirname,'migrations/0005_published_projection.sql'),'utf8');
const cwd=process.env.PM_TEST_ROOT||process.cwd();
const day='2026-12-06',commit='a'.repeat(40);
function setup(){const db=new DatabaseSync(':memory:');db.exec(migration);return {db,api:localDb(db)};}
const source=()=>collectLegacyPublication({root:cwd,asOf:day});
function revise(p,title){
 const r=p.rows[0],href=r.copies.tr.href,old=r.copies.tr.title;
 r.copies.tr.title=title;
 // Update actual structured article metadata as well as listing text.
 p.articles[href]=p.articles[href].replace(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,(tag,json)=>{
  try{const value=JSON.parse(json);const nodes=Array.isArray(value)?value:Array.isArray(value?.['@graph'])?value['@graph']:[value];for(const n of nodes)if(n?.['@type']==='NewsArticle'&&n.headline===old)n.headline=title;return tag.replace(json,JSON.stringify(value).replace(/</g,'\\u003c'));}catch{return tag}
 });
}

test('existing published content is round-tripped exactly, including all 30 guides and original archived URLs',async t=>{
 const {db,api}=setup();t.after(()=>db.close());
 const p=source(),res=await stage(api,p,commit);
 assert(p.rows.length>=2);
 assert.equal(p.guides.length,10);
 assert.equal(Object.keys(p.articles).filter(x=>x.includes('/almanyada-yasam/')).length,30);
 assert.deepEqual(res.publication,p);
 assert.equal(await head(api),null,'stage must not activate');
 assert.equal((await stage(api,p,commit)).id,res.id);
 await assert.rejects(readCurrent(api),/no activated/);
 assert.equal((await activate(api,res.id,0)).generation,1);
 assert.deepEqual((await readCurrent(api)).publication,p);
 console.log('Round-trip:',p.rows.length,'TR/DE news pairs;',p.guides.length,'guide pairs;',Object.keys(p.articles).length,'article HTML pages');
});
test('D1 output matches the legacy design exactly, with no JSON or source hub available to renderer',async t=>{
 const {db,api}=setup();t.after(()=>db.close());
 const p=source(),res=await stage(api,p,commit);
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'pm-d1-parity-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const a=path.join(root,'baseline'),b=path.join(root,'database');
 fs.mkdirSync(a);fs.mkdirSync(b);
 // Copy only required public fixtures/assets, preserving original route assertions.
 const knownPaths=new Set();
 for(const x of Object.keys(p.articles))knownPaths.add(x.slice(1)+'index.html');
 for(const r of p.rows)if(r.photo)knownPaths.add(r.photo.image.slice(1));
 for(const file of ['assets/brand/almanya-pusulasi-logo.png','assets/brand/almanya-pusulasi-logo-64.png','assets/pusulamix/mix.css','assets/pusulamix/mix.js','assets/font-rendering.css','assets/encyclopedia.js','favicon.ico','index.html','de/index.html','impressum/index.html','privacy/index.html']){
  knownPaths.add(file);
  if(fs.existsSync(path.join(cwd,file)))for(const dest of [a,b]){const to=path.join(dest,file);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(path.join(cwd,file),to);}
 }
 // Render from trusted original input versus an independently read D1 release.
 const baseline=build({root:a,asOf:day,knownPaths,publication:p});
 const saved=path.join(root,'readback.json');
 writeEnvelope(saved,res);
 const read=readEnvelope(saved);
 const rendered=build({root:b,asOf:day,knownPaths,publication:read.publication,dataRelease:read.id});
 assert.equal(rendered.pages.length,14);
 for(const file of baseline.pages){
  const before=fs.readFileSync(path.join(a,file),'utf8'),after=fs.readFileSync(path.join(b,file),'utf8');
  assert.equal(after.replace('<meta name="pusulamix-data-release" content="'+res.id+'">',''),before,file+' changed');
 }
 assert(!fs.existsSync(path.join(b,'data/news-editorial.json')));
 assert(!fs.existsSync(path.join(b,'almanyada-yasam/index.html')));
 console.log('14 pages are byte-identical except D1 release evidence marker.');
 // Proof of authority: a new public revision in DB changes the actual rendered headline.
 const changed=structuredClone(p);revise(changed,'D1 projection verification');
 const next=await stage(api,changed,'b'.repeat(40));
 build({root:b,asOf:day,knownPaths,publication:next.publication,dataRelease:next.id});
 assert(fs.readFileSync(path.join(b,'pusulamix/index.html'),'utf8').includes('D1 projection verification'));
});
test('sealed history, CAS rollback, corrupted snapshot, and missing D1 fail closed',async t=>{
 const {db,api}=setup();t.after(()=>db.close());
 const p=source(),r=await stage(api,p,commit);
 assert.throws(()=>db.exec("UPDATE pm_pub_blob SET payload='tamper'"),/immutable/);
 await activate(api,r.id,0);
 const next=structuredClone(p);revise(next,next.rows[0].copies.tr.title+' updated');
 const advance=await stage(api,next,'b'.repeat(40));
 await assert.rejects(activate(api,advance.id,0),/head moved/);
 await activate(api,advance.id,1);
 assert.equal((await readCurrent(api)).id,advance.id);
 await activate(api,r.id,2);
 assert.equal((await readCurrent(api)).id,r.id);
 const mismatch=structuredClone(p);mismatch.rows[0].copies.tr.title+=' mismatch';assert.throws(()=>encode(mismatch,commit),/metadata differs/);
 const bad=structuredClone(p);delete bad.articles[bad.guides[0].copies.tr.href];
 assert.throws(()=>encode(bad,commit),/missing article/);
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'pm-d1-tamper-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const f=path.join(root,'bad.json');fs.writeFileSync(f,JSON.stringify({...r,publication:next}));
 assert.throws(()=>readEnvelope(f),/digest mismatch/);
 process.env.PUSULAMIX_REQUIRE_D1='1';
 try{assert.throws(()=>build({root:cwd,asOf:day}),/D1 release required/);}finally{delete process.env.PUSULAMIX_REQUIRE_D1;}
});
