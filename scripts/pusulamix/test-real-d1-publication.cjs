'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {execFileSync}=require('node:child_process');
const {collectLegacyPublication}=require('./public-build.cjs');
const {stage,readCurrent,activate,head}=require('./publication-store.cjs');
const {Miniflare}=require('miniflare');
test('real local workerd D1, all existing publications, immutable projection and readback',async t=>{
 const mf=new Miniflare({modules:true,script:'export default {fetch(){return new Response("local D1 QA only")}}',compatibilityDate:'2026-06-16',d1Databases:{PM_DB:'00000000-0000-4000-8000-000000000001'},d1Persist:false});
 t.after(async()=>await mf.dispose());
 const db=await mf.getD1Database('PM_DB');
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
 for(const stmt of statements)await db.prepare(stmt).run();
 const api={async query(sql,params=[]){const result=await db.prepare(sql).bind(...params).all();assert.equal(result.success,true);return {rows:result.results??[],changes:result.meta?.changes??0};}};
 const p=collectLegacyPublication({asOf:'2026-12-06'});
 assert(p.rows.length>=100,'full archive required');
 const r=await stage(api,p,'a'.repeat(40));
 assert.deepEqual(r.publication,p);
 assert.equal(await head(api),null);
 await activate(api,r.id,0);
 assert.deepEqual((await readCurrent(api)).publication,p);
 console.log('Actual local workerd D1:',p.rows.length,'TR/DE public news pairs;',p.guides.length,'guide pairs;',Object.keys(p.articles).length,'original article pages. No remote Cloudflare changes.');
});
