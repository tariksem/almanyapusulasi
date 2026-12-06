import assert from 'node:assert/strict';
import { readFile, mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { Miniflare } from 'miniflare';

const here = dirname(fileURLToPath(import.meta.url));
const fixtures = resolve(process.argv[2] ?? join(here,'../fixtures'));
const reportPath = resolve(process.argv[3] ?? join(here,'report.json'));
const persistentPath = process.argv[4] ? resolve(process.argv[4]) : false;
if (persistentPath) await mkdir(persistentPath); // Never reuse or overwrite an existing DB directory.
const tmp = await mkdtemp(join(tmpdir(),'pusulaakademi-d1-'));
const checks = [];
const counts = {};
let mf;
const record = (name, fn) => { fn(); checks.push(name); };
const check = async (name, fn) => { await fn(); checks.push(name); };
async function request(database, payload) {
  const res = await mf.dispatchFetch('http://localhost/test', {
    method:'POST', headers:{'content-type':'application/json'},
    body:JSON.stringify({database,...payload})
  });
  const output = await res.json();
  if (!res.ok) throw new Error(output.error ?? `D1 request ${res.status}`);
  return output;
}
const all = async (database,sql,...params) => {
  const result = await request(database,{action:'all',sql,params});
  assert.equal(result.success,true);
  assert.equal(result.meta.served_by,'miniflare.db');
  return result.results;
};
const batch = async (database, statements) => {
  const result = await request(database,{action:'batch',statements});
  assert.equal(result.length,statements.length);
  for (const r of result) { assert.equal(r.success,true); assert.equal(r.meta.served_by,'miniflare.db'); }
};
async function chunks(database, statements, size=50) {
  for(let i=0;i<statements.length;i+=size) await batch(database,statements.slice(i,i+size));
}
async function payloads(db,t,condition,...args) {
  return (await all(db,`SELECT payload_json FROM ${t} WHERE ${condition} ORDER BY position`,...args)).map(r=>JSON.parse(r.payload_json));
}
// Independent D1 read path: rebuild exactly the locked Schema v2 shape.
async function exportUnit(db, version) {
  const [rec] = await all(db,'SELECT metadata_json,fields_json FROM content_versions WHERE id=?',version);
  const d=JSON.parse(rec.metadata_json), fields=JSON.parse(rec.fields_json);
  if(fields.includes('lessons')) {
    d.lessons=[];
    for(const row of await all(db,'SELECT id,payload_json,fields_json FROM lessons WHERE version_id=? ORDER BY position',version)) {
      const l=JSON.parse(row.payload_json), lf=JSON.parse(row.fields_json);
      if(lf.includes('blocks')) l.blocks=await payloads(db,'learning_blocks','version_id=? AND lesson_id=?',version,row.id);
      if(lf.includes('vocab')) l.vocab=await payloads(db,'vocabulary','version_id=? AND lesson_id=?',version,row.id);
      if(lf.includes('exercises')) l.exercises=await payloads(db,'exercises',"version_id=? AND lesson_id=? AND kind='lesson'",version,row.id);
      d.lessons.push(l);
    }
  }
  for(const [key,table] of [['audio','media_assets'],['grammarTopics','grammar_topics'],['steps','unit_steps']]) {
    if(fields.includes(key)) d[key]=await payloads(db,table,'version_id=?',version);
  }
  if(fields.includes('turkishReadings')) d.turkishReadings=Object.fromEntries((await all(db,'SELECT german_text,turkish_reading FROM pronunciations WHERE version_id=?',version)).map(x=>[x.german_text,x.turkish_reading]));
  if(fields.includes('project')) d.project=JSON.parse((await all(db,'SELECT payload_json FROM projects WHERE version_id=?',version))[0].payload_json);
  if(fields.includes('testPass')) d.testPass=(await all(db,'SELECT pass_score FROM assessments WHERE version_id=?',version))[0].pass_score;
  if(fields.includes('test')) d.test=await payloads(db,'exercises',"version_id=? AND kind='test'",version);
  if(fields.includes('reviews')) {
    d.reviews=[];
    for(const row of await all(db,'SELECT day,payload_json FROM reviews WHERE version_id=? ORDER BY position',version)) {
      const r=JSON.parse(row.payload_json);
      r.exercises=await payloads(db,'exercises',"version_id=? AND kind='review' AND review_day=?",version,row.day);
      d.reviews.push(r);
    }
  }
  return d;
}
try {
  const prep=spawnSync('python3',[join(here,'prepare.py'),'--fixtures',fixtures,'--target',tmp], {encoding:'utf8'});
  assert.equal(prep.status,0,prep.stderr||prep.stdout);
  const {schema,seed,tables}=JSON.parse(await readFile(join(tmp,'input.json'),'utf8'));
  record('Pinned fixture blob SHA validation and fresh SQLite baseline',()=>assert.equal(Object.keys(tables).length,20));
  const localOptions={modules:true, scriptPath:join(here,'worker.mjs'), compatibilityDate:'2026-07-30',
    host:'127.0.0.1', port:0, cf:false, d1Persist:persistentPath,
    d1Databases:{ACADEMY:'academy-test-local',SQL_REPLAY:'academy-replay-local'}};
  mf=new Miniflare(localOptions);
  await mf.ready;
  for(const db of ['ACADEMY','SQL_REPLAY']) {
    await check(`${db}: fresh isolated binding`,async()=>assert.equal((await all(db,"SELECT name FROM sqlite_master WHERE type='table' AND name='programs'")).length,0));
  }
  await check('ACADEMY: schema migration via D1 batch',()=>chunks('ACADEMY',schema.map(sql=>({sql}))));
  await check('ACADEMY: parameterized content import via D1 batch',async()=>{
    const inputs=[];
    for(const [table,rows] of Object.entries(tables)) {
      for(const row of rows) {
        const cols=Object.keys(row);
        inputs.push({sql:`INSERT INTO "${table}" (${cols.map(c=>`"${c}"`).join(',')}) VALUES (${cols.map(()=>'?').join(',')})`,params:Object.values(row)});
      }
    }
    await chunks('ACADEMY',inputs);
  });
  console.log('Parameterized D1 import complete');
  await check('Separate D1 SQL replay: original generated seed',()=>chunks('SQL_REPLAY',seed.map(sql=>({sql}))));
  console.log('Independent SQL replay complete');
  for(const db of ['ACADEMY','SQL_REPLAY']) {
    counts[db]={};
    for(const [table,expected] of Object.entries(tables)) {
      await check(`${db}: exact rows in ${table}`,async()=>{
        const actual=await all(db,`SELECT * FROM "${table}" ORDER BY rowid`);
        assert.deepEqual(actual,expected,`${db}.${table}`);
        counts[db][table]=actual.length;
      });
    }
    await check(`${db}: foreign key integrity`,async()=>assert.deepEqual(await all(db,'PRAGMA foreign_key_check'),[]));
    await check(`${db}: no publications or production jobs`,async()=>{
      const [r]=await all(db,'SELECT (SELECT COUNT(*) FROM publications) AS publications, (SELECT COUNT(*) FROM production_jobs) AS jobs');
      assert.deepEqual(r,{publications:0,jobs:0});
    });
    await check(`${db}: correct curriculum plan level totals`,async()=>{
      assert.deepEqual(await all(db,'SELECT level_id, COUNT(*) AS units FROM curriculum_plan GROUP BY level_id ORDER BY level_id'),[{level_id:'a1',units:12},{level_id:'a2',units:12},{level_id:'b1',units:15},{level_id:'b2',units:15}]);
      assert.equal((await all(db,'SELECT count(*) AS n FROM curriculum_audio_plan'))[0].n,270);
    });
    await check(`${db}: complete catalog round-trip`,async()=>{
      const catalog=JSON.parse(await readFile(join(fixtures,'catalog.json'),'utf8'));
      assert.deepEqual({levels:(await all(db,'SELECT catalog_json FROM levels ORDER BY position')).map(x=>JSON.parse(x.catalog_json)),units:(await all(db,'SELECT catalog_json FROM units ORDER BY position')).map(x=>JSON.parse(x.catalog_json))},catalog);
    });
    for(const ver of tables.content_versions) {
      await check(`${db}: ${ver.unit_id} exact Schema v2 round-trip`,async()=>{
        const rebuilt=await exportUnit(db,ver.id);
        const source=JSON.parse(await readFile(join(fixtures,`a1-u${ver.unit_id.split('-')[1]}.json`),'utf8'));
        assert.deepEqual(rebuilt,source);
      });
    }
  }
  // Invalid writes are tested only after equality checks, against the disposable local DB.
  await check('D1 foreign key constraint rejects orphan record',async()=>{
    await assert.rejects(batch('ACADEMY',[{sql:'INSERT INTO content_versions (id,unit_id,schema_version,content_sha256,metadata_json,fields_json) VALUES (?,?,?,?,?,?)',params:['orphan','missing-unit',2,'0'.repeat(64),'{}','[]']}]),/FOREIGN KEY/i);
  });
  await check('D1 schema version guard rejects version 3',async()=>{
    await assert.rejects(batch('ACADEMY',[{sql:'INSERT INTO content_versions (id,unit_id,schema_version,content_sha256,metadata_json,fields_json) VALUES (?,?,?,?,?,?)',params:['wrong-version','A1-01',3,'0'.repeat(64),'{}','[]']}]),/CHECK constraint/i);
  });
  await check('D1 atomic batch rollbacks on duplicate key',async()=>{
    const input={sql:'INSERT INTO programs (id,title) VALUES (?,?)',params:['rollback-probe','{}']};
    await assert.rejects(batch('ACADEMY',[input,input]),/UNIQUE constraint/i);
    assert.equal((await all('ACADEMY','SELECT count(*) AS n FROM programs WHERE id=?','rollback-probe'))[0].n,0);
  });
  await check('Local bindings are independent',async()=>{
    await batch('SQL_REPLAY',[{sql:'INSERT INTO programs (id,title) VALUES (?,?)',params:['isolation-probe','{}']}]);
    assert.equal((await all('ACADEMY','SELECT count(*) AS n FROM programs WHERE id=?','isolation-probe'))[0].n,0);
    await batch('SQL_REPLAY',[{sql:'DELETE FROM programs WHERE id=?',params:['isolation-probe']}]);
    assert.deepEqual(await all('SQL_REPLAY','SELECT * FROM programs ORDER BY rowid'),tables.programs);
  });
  if(persistentPath) {
    await mf.dispose();
    mf=new Miniflare(localOptions);
    await mf.ready;
    for(const db of ['ACADEMY','SQL_REPLAY']) {
      await check(`${db}: persisted rows survive workerd restart`,async()=>{
        for(const [table,expected] of Object.entries(tables)) assert.deepEqual(await all(db,`SELECT * FROM \"${table}\" ORDER BY rowid`),expected);
      });
    }
  }
  const baseline=JSON.parse(await readFile(join(tmp,'sqlite-results/report.json'),'utf8'));
  const report={status:'pass',scope:'isolated Miniflare/workerd local D1 only; no remote Cloudflare account or production deployment',persisted_and_reopened:Boolean(persistentPath),engine:'miniflare.db',miniflare:'4.20260730.0',workerd:'1.20260730.1',passed:checks.length,checks,counts,rows_per_database:Object.values(counts.ACADEMY).reduce((a,b)=>a+b,0),units:baseline.units,limitations:['No remote D1 execution or credentials','No actual MP3 content read or modified','No browser or production regressions','No C1/C2 changes; plan A1–B2 remains draft']};
  await writeFile(reportPath,JSON.stringify(report,null,2)+'\n');
  console.log(`PASS: ${report.passed} checks; ${report.rows_per_database} exact rows per DB; 4 exact units per DB`);
} finally {
  if(mf) await mf.dispose();
  await rm(tmp,{recursive:true,force:true});
}
