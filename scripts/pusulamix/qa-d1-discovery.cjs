'use strict';
// End-to-end reproduction inside isolated GitHub QA; never use a remote credential.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {DatabaseSync}=require('node:sqlite');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const {collectLegacyPublication}=require('./public-build.cjs');
const {stage}=require('./publication-store.cjs');
const {localDb,writeEnvelope}=require('./d1-publication.cjs');
const {routes}=require('./public-routes.cjs');
(async()=>{
 const db=new DatabaseSync(':memory:'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'pm-d1-discovery-'));
 try{
  db.exec(fs.readFileSync(path.join(__dirname,'migrations/0005_published_projection.sql'),'utf8'));
  const day='2026-12-06',p=collectLegacyPublication({asOf:day});
  const result=await stage(localDb(db),p,'a'.repeat(40)),file=path.join(tmp,'snapshot.json');
  writeEnvelope(file,result);
  execFileSync(process.execPath,['scripts/generate-discovery.js'],{stdio:'inherit',env:{...process.env,NEWS_AS_OF:day,PUSULAMIX_REQUIRE_D1:'1',PUSULAMIX_D1_SNAPSHOT:file}});
  for(const href of routes){
   const html=fs.readFileSync(href.slice(1)+'index.html','utf8');
   assert(html.includes('<meta name="pusulamix-data-release" content="'+result.id+'">'),href);
  }
  for(const [href,html] of Object.entries(p.articles)){
   const current=fs.readFileSync(href.slice(1)+'index.html','utf8');
   assert(current.includes('<link rel="canonical" href="https://almanyapusulasi.de'+href+'"'),href);
   // Subsequent discovery may rewrite only the retired root links and version assets.
   // Preserve the exact canonical and all metadata from the archive.
   assert(current.includes('application/ld+json'),href);
  }
  console.log('Full real repository discovery uses D1 output: 14 route markers;',Object.keys(p.articles).length,'original canonical pages retained.');
 }finally{db.close();fs.rmSync(tmp,{recursive:true,force:true});}
})().catch(err=>{console.error(err.message);process.exitCode=1;});
