'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {collectLegacyPublication,build}=require('./public-build.cjs');
const {stage,readRelease,readCurrent,head,activate,validate,encode}=require('./publication-store.cjs');
const {execFileSync}=require('node:child_process');
const {setTimeout:sleep}=require('node:timers/promises');
// Real Cloudflare D1 API: only existing authorized credentials, never print or persist them.
function remoteDb({token=process.env.CLOUDFLARE_D1_API_TOKEN,account=process.env.CLOUDFLARE_ACCOUNT_ID,id=process.env.PUSULAMIX_D1_DATABASE_ID}={}){
 assert(token&&/^[a-f0-9]{32}$/i.test(account??'')&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id??''),'D1 credentials or verified database ID missing');
 const url='https://api.cloudflare.com/client/v4/accounts/'+account+'/d1/database/'+id+'/query';
 return {async query(sql,params=[]){
  const response=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({sql,params}),signal:AbortSignal.timeout(60000)});
  const data=await response.json();const r=data.result?.[0];
  if(!response.ok||data.success!==true||r?.success!==true)throw Error('D1 query failed: HTTP '+response.status+' codes '+JSON.stringify((data.errors??[]).map(e=>e.code)));
  return {rows:r.results??[],changes:r.meta?.changes??0};
 }};
}
function localDb(database){
 database.exec('PRAGMA foreign_keys=ON');
 return {async query(sql,params=[]){
  const s=database.prepare(sql);
  if(/^SELECT\b/i.test(sql.trim()))return {rows:s.all(...params).map(x=>({...x})),changes:0};
  return {rows:[],changes:Number(s.run(...params).changes)};
 }};
}
function writeEnvelope(file,envelope){assert(path.isAbsolute(file)&&!path.resolve(file).startsWith(path.resolve(process.cwd())+path.sep),'absolute output outside public checkout required');fs.writeFileSync(file,JSON.stringify(envelope),{flag:'wx',mode:0o600});}
function readEnvelope(file){
 const value=JSON.parse(fs.readFileSync(file,'utf8'));
 validate(value.publication);
 assert.equal(encode(value.publication,value.sourceCommit).id,value.id,'snapshot digest mismatch');
 return value;
}
function restoreArticles(root,publication){
 validate(publication);
 for(const [href,html] of Object.entries(publication.articles)){
  const file=path.resolve(root,href.slice(1)+'index.html');
  assert(file.startsWith(path.resolve(root)+path.sep),'invalid publication path');
  assert(fs.existsSync(file),'existing canonical path must be tracked: '+href);
  fs.writeFileSync(file,html);
 }
}
async function main(){
 const [command,...args]=process.argv.slice(2);
 const db=remoteDb();
 if(command==='stage'){
  const [asOf,commit,out]=args;
  assert(asOf&&commit&&out,'stage AS_OF COMMIT OUT');
  const actual=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();assert.equal(actual,commit,'source commit mismatch');
  const previous=await head(db);
  const input=collectLegacyPublication({asOf});
  const result=await stage(db,input,commit);
  writeEnvelope(out,result);
  if(process.env.GITHUB_ENV)fs.appendFileSync(process.env.GITHUB_ENV,
    'PUSULAMIX_D1_SNAPSHOT='+out+'\nPUSULAMIX_D1_RELEASE_ID='+result.id+'\nPUSULAMIX_D1_PREVIOUS_GENERATION='+(previous?.generation??0)+'\nPUSULAMIX_REQUIRE_D1=1\n');
  console.log('D1 STAGED (not activated):',result.id,'news pairs',result.publication.rows.length,'guides',result.publication.guides.length,'article pages',Object.keys(result.publication.articles).length);
 }else if(command==='read'){
  const [out,id]=args;
  const result=id?await readRelease(db,id):await readCurrent(db);
  writeEnvelope(out,result);
  console.log('D1 READBACK:',result.id,'news pairs',result.publication.rows.length,'guide pairs',result.publication.guides.length,'article pages',Object.keys(result.publication.articles).length);
 }else if(command==='wait-for-verified'){
  // Secondary Pages deployment never writes D1 or promotes an unverified primary release.
  const [out,commit,asOf]=args;
  assert(/^[a-f0-9]{40}$/.test(commit??''),'source SHA required');
  let result;
  for(let i=0;i<80;i++){
   const h=await head(db);
   if(h){const meta=(await db.query('SELECT source_commit,as_of FROM pm_pub_release WHERE release_id=?',[h.release_id])).rows[0];if(meta?.source_commit===commit&&meta?.as_of===asOf){result=await readRelease(db,h.release_id);break;}}
   await sleep(10000);
  }
  assert(result,'primary D1 release not verified; retain previous Pages site');
  writeEnvelope(out,result);
  if(process.env.GITHUB_ENV)fs.appendFileSync(process.env.GITHUB_ENV,'PUSULAMIX_D1_SNAPSHOT='+out+'\nPUSULAMIX_REQUIRE_D1=1\n');
  console.log('D1 VERIFIED PRIMARY RELEASE:',result.id);
 }else if(command==='activate'){
  const [id,expected]=args;
  assert(/^\d+$/.test(expected),'explicit prior generation required');
  console.log('D1 HEAD:',JSON.stringify(await activate(db,id,Number(expected))));
 }else if(command==='head'){console.log('D1 HEAD:',JSON.stringify(await head(db)));}
 else throw Error('unknown D1 publication command');
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={remoteDb,localDb,readEnvelope,restoreArticles,writeEnvelope};
