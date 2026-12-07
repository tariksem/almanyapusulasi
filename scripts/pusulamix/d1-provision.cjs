'use strict';
// Provision only the PusulaMix database. No secret output, no deletion, no billing changes.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const path=require('node:path');
const {remoteDb}=require('./d1-publication.cjs');
async function ensure({create=false}={}){
 const token=process.env.CLOUDFLARE_D1_API_TOKEN,account=process.env.CLOUDFLARE_ACCOUNT_ID;
 assert(token&&/^[a-f0-9]{32}$/i.test(account??''),'dedicated Cloudflare D1 credential required');
 const root='https://api.cloudflare.com/client/v4/accounts/'+account+'/d1/database';
 async function api(suffix,body){
  const res=await fetch(root+suffix,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(60000)});
  const data=await res.json();
  if(!res.ok||!data.success)throw Error('D1 provisioning failed: HTTP '+res.status+' codes '+JSON.stringify((data.errors??[]).map(x=>x.code)));
  return data.result;
 }
 let candidates=[];
 for(let page=1; ;page++){
  const result=await api('?per_page=100&page='+page);
  candidates.push(...result.filter(x=>['pusulamix','pusulamixproduction','pusulamixprod'].includes(x.name?.toLowerCase().replace(/[-_]/g,''))));
  if(result.length<100)break;
 }
 assert(candidates.length<=1,'multiple PusulaMix databases; not selecting or creating another');
 const dbInfo=candidates[0]??(create?await api('',{name:'pusulamix',jurisdiction:'eu'}):null);
 assert(dbInfo&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(dbInfo.uuid??''),'PusulaMix database not found');
 const db=remoteDb({token,account,id:dbInfo.uuid});
 // No destructive migration: no alteration of unrelated tables and no draft/simulation data.
 if(create){
  const file=path.join(__dirname,'migrations/0005_published_projection.sql');
  const statements=JSON.parse(execFileSync('python3',['-c',`import sqlite3,json,sys
buf=''
out=[]
for line in open(sys.argv[1]):
    buf+=line
    if sqlite3.complete_statement(buf):
        out.append(buf);buf=''
assert not buf.strip()
print(json.dumps(out))
`,file],{encoding:'utf8'}));
  for(const sql of statements)await db.query(sql);
 }
 console.log('Verified PusulaMix database:',dbInfo.name,dbInfo.uuid);
 if(process.env.GITHUB_ENV)fs.appendFileSync(process.env.GITHUB_ENV,'PUSULAMIX_D1_DATABASE_ID='+dbInfo.uuid+'\n');
 return dbInfo.uuid;
}
if(require.main===module)ensure({create:process.argv.includes('--create-and-migrate')}).catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={ensure};
