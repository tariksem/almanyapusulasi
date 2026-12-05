// Explicit multi-document pilot ingestion in ONE fresh persistent local D1.
// No generator API, no scheduler, no production deployment and no inferred successful QA.
import assert from 'node:assert/strict';
import {readFile,mkdtemp,mkdir,rm,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {join,resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {Miniflare} from 'miniflare';
import {exportUnit} from '../pipeline/read-version.mjs';
import {prepareCurriculum,materializeSlots} from './materialize.mjs';
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../..');
if(process.argv.length<6)throw Error('Usage: node curriculum/series.mjs PINNED_SOURCE FIXTURES NEW_OUTPUT_DIR DRAFT_JSON [DRAFT_JSON ...]');
const source=resolve(process.argv[2]),fixtures=resolve(process.argv[3]),dest=resolve(process.argv[4]),inputs=process.argv.slice(5).map(x=>resolve(x));
for(const r of [source,root])if(dest===r||dest.startsWith(r+'/')||r.startsWith(dest+'/'))throw Error('Output must be separate from pinned source and pilot code');
await mkdir(dest);const tmp=await mkdtemp(join(tmpdir(),'academy-series-'));let mf;
const json=async p=>JSON.parse(await readFile(p,'utf8'));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const blob=bytes=>createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
const report={status:'pass',scope:'single persistent local D1, explicit authored drafts, no QA gate evidence or publication',checks:[],units:[]};
async function check(name,fn){try{const r=await fn();report.checks.push(name);return r;}catch(e){throw Error(name+': '+e.message,{cause:e});}}
function command(cmd,args,options={}){const p=spawnSync(cmd,args,{encoding:'utf8',maxBuffer:20*1024*1024,...options});assert.equal(p.status,0,p.stderr||p.stdout);return p.stdout;}
const splitSQL=file=>JSON.parse(command('python3',['-c','import sys,json;from pathlib import Path;sys.path.insert(0,sys.argv[1]);from prepare import statements;print(json.dumps(list(statements(Path(sys.argv[2]).read_text()))))',join(here,'..'),file]));
const options={rootPath:join(here,'..'),modules:true,scriptPath:join(here,'../workflow/worker.mjs'),compatibilityDate:'2026-07-30',host:'127.0.0.1',port:0,cf:false,d1Persist:join(dest,'d1'),d1Databases:{ACADEMY_WORKFLOW:'academy-local-series'}};
async function call(action,input={},extra={}){const res=await mf.dispatchFetch('http://localhost/test',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action,input,...extra})});const v=await res.json();if(!res.ok)throw Error(v.error??`HTTP ${res.status}`);return v;}
async function query(sql,...params){const r=await call('fixtureQuery',{}, {sql,params});assert.equal(r.meta.served_by,'miniflare.db');return r.results;}
async function batch(statements){const r=await call('fixtureBatch',{}, {statements});assert.equal(r.length,statements.length);for(const x of r){assert.equal(x.success,true);assert.equal(x.meta.served_by,'miniflare.db');}}
async function chunks(sqls){for(let i=0;i<sqls.length;i+=40)await batch(sqls.slice(i,i+40).map(sql=>({sql})));}
const count=async table=>(await query(`SELECT count(*) AS n FROM ${table}`))[0].n;
const rebuild=ver=>exportUnit((_db,sql,...params)=>query(sql,...params),null,ver);
function correctValue(q){if(q.type==='pairs')return q.answer.map(a=>q.optionIds[q.options.indexOf(a)]);if(q.type==='order')return q.answer.split(' ').map(a=>q.optionIds[q.options.indexOf(a)]);return q.options?q.optionIds[q.options.indexOf(q.answer)]:Array.isArray(q.answer)?q.answer[0]:q.answer;}
try{
 const pins=await json(join(here,'../pipeline/pinned-sources.json'));for(const f of pins.files)assert.equal(blob(await readFile(join(source,f.path))),f.blob_sha,f.path);
 const {normalizeReference}=await import(pathToFileURL(join(source,'almanca/reference/schema.mjs')).href);
 const {validAnswer,isCorrect}=await import(pathToFileURL(join(source,'almanca/reference/assessment.mjs')).href);
 command('python3',[join(here,'../prepare.py'),'--fixtures',fixtures,'--target',tmp]);const {seed,tables}=await json(join(tmp,'input.json'));
 prepareCurriculum(source,fixtures,join(dest,'curriculum-index.json'));const idx=await json(join(dest,'curriculum-index.json'));
 const drafts=await Promise.all(inputs.map(json));
 assert.equal(new Set(drafts.map(d=>d.id)).size,drafts.length,'duplicate unit in explicit batch');
 // Prevalidate every document, including all actual audio bytes, before starting D1.
 await check('All explicit documents pass pinned schema and assessment, titles and five original audio references and byte digests',async()=>{
  for(const d of drafts){
   const b=idx.briefs.find(x=>x.unit_id===d.id);assert.ok(b,'held, existing or out-of-scope unit');
   assert.equal(d.schemaVersion,2);normalizeReference(d);assert.deepEqual(d.title,b.title);const path=join(tmp,d.id+'.brief.json');
   command('python3',[join(here,'prepare.py'),source,fixtures,path,'--unit',d.id]);const brief=await json(path);
   const aud=new Map(brief.audio.map(x=>['/almanca-akademisi-demo/'+x.path,x]));assert.equal(d.audio.length,5);assert.equal(new Set(d.audio.map(a=>a.src)).size,5);
   for(const a of d.audio){const x=aud.get(a.src);assert.ok(x&&a.original===true);assert.equal(a.sha256,x.sha256);assert.equal(a.seconds,x.seconds);assert.equal(a.de,x.transcript);const path=join(source,a.src.slice(1));assert.equal(hash(await readFile(path)),a.sha256);const sec=Number(command('ffprobe',['-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',path]).trim());assert.ok(Math.abs(sec-a.seconds)<0.1);}
   const qs=[...d.lessons.flatMap(l=>l.exercises),...d.test,...d.reviews.flatMap(r=>r.exercises)];for(const q of qs){if(q.options){assert.deepEqual(q.optionIds,q.legacyOptionIds);assert.equal(new Set(q.options).size,q.options.length);}const value=correctValue(q);assert.ok(validAnswer(q,value)&&isCorrect(q,value),q.id);}
   assert.deepEqual(d.reviews.map(r=>r.day),[1,3,7]);assert.ok(d.lessons.every(l=>l.firstWin&&l.recall?.length&&l.integrationTask&&l.blocks.length>=3&&l.blocks.length<=4&&l.blocks.every(b=>b.minutes>=8&&b.minutes<=15&&b.vocab.length<=6)));
  }
 });
 mf=new Miniflare(options);await mf.ready;
 await check('Initialize baseline, workflow, ingestion and 42 future slots',async()=>{await chunks(seed);for(const f of ['002_workflow.sql','003_draft_ingestion.sql','004_planned_slots.sql'])await chunks(splitSQL(join(root,f)));await materializeSlots(batch,idx);assert.equal(await count('units'),54);assert.equal(await count('academy_jobs'),0);});
 const counts={};
 async function ingest(d){
  const [slot]=await query('SELECT * FROM units WHERE id=?',d.id);assert.equal(slot.source_status,'planned');
  const [level]=await query('SELECT * FROM levels WHERE program_id=? AND id=?',slot.program_id,slot.level_id);const [program]=await query('SELECT * FROM programs WHERE id=?',slot.program_id);
  const sha=hash(JSON.stringify(d)),job=await call('enqueue',{key:'author:'+d.id+':'+sha,programId:slot.program_id,unitId:d.id,stage:'author'});
  let draft;
  if(job.state==='done'){
   [draft]=await query('SELECT * FROM academy_draft_documents WHERE job_seq=? AND attempt=?',job.seq,job.attempts);
   assert.ok(draft&&draft.document_sha256===sha,'existing completed author job has mismatched draft');
  }else{
   assert.equal(job.state,'queued');const lease=await call('claimNext',{leaseSeconds:600});assert.equal(lease.seq,job.seq);
   draft=await call('submitDraft',{jobSeq:lease.seq,attempt:lease.attempts,token:lease.lease_token,programId:slot.program_id,unitId:d.id,document:d,authoredBy:'PusulaAkademi assistant / explicit local series draft'});
   await call('finish',{jobSeq:lease.seq,token:lease.lease_token,outcome:'done',result:{draft_seq:draft.seq,document_sha256:sha,phase:'authored draft only'}});
  }
  const [stored]=await query('SELECT document_json,document_sha256 FROM academy_draft_documents WHERE seq=?',draft.seq);assert.equal(hash(stored.document_json),sha);assert.equal(stored.document_sha256,sha);
  const rows=JSON.parse(command('python3',[join(here,'../pipeline/draft-rows.py')],{input:JSON.stringify({...stored,slot,level,program})}));
  const [existing]=await query('SELECT * FROM academy_draft_ingestions WHERE draft_seq=?',draft.seq);
  if(existing){assert.equal(existing.version_id,rows.version_id);assert.equal(existing.content_sha256,rows.content_sha256);assert.deepEqual(await rebuild(existing.version_id),d);return {unit_id:d.id,version_id:existing.version_id,document_sha256:sha,content_sha256:rows.content_sha256,draft_seq:draft.seq,normalized_rows:rows.statements.length,replay:true};}
  const link={sql:'INSERT INTO academy_draft_ingestions(draft_seq,document_sha256,version_id,content_sha256,validator_ref) VALUES (?,?,?,?,?)',params:[draft.seq,sha,rows.version_id,rows.content_sha256,pins.commit]};
  await batch([...rows.statements,link]);assert.deepEqual(await rebuild(rows.version_id),d);for(const [t,n] of Object.entries(rows.counts))counts[t]=(counts[t]??0)+n;return {unit_id:d.id,version_id:rows.version_id,document_sha256:sha,content_sha256:rows.content_sha256,draft_seq:draft.seq,normalized_rows:rows.statements.length,replay:false};
 }
 await check('Explicit documents are authored, staged, atomically normalized and reconstructed in the SAME database',async()=>{for(const d of drafts)report.units.push(await ingest(d));assert.equal(await count('academy_draft_ingestions'),drafts.length);assert.equal(await count('content_versions'),4+drafts.length);});
 await check('Replaying identical documents creates no jobs, drafts or versions',async()=>{for(const d of drafts)assert.equal((await ingest(d)).replay,true);assert.equal(await count('academy_jobs'),drafts.length);assert.equal(await count('academy_draft_documents'),drafts.length);assert.equal(await count('academy_draft_ingestions'),drafts.length);});
 await mf.dispose();mf=new Miniflare(options);await mf.ready;
 await check('All draft documents and independent normalized reconstructions survive workerd restart',async()=>{for(let i=0;i<drafts.length;i++){assert.deepEqual((await call('readDraft',{draftSeq:report.units[i].draft_seq})).document,drafts[i]);assert.deepEqual(await rebuild(report.units[i].version_id),drafts[i]);}});
 await check('Original 1,470 rows unchanged; new slots and draft row totals exact; FK integrity intact',async()=>{for(const [t,expected] of Object.entries(tables)){let actual=await query(`SELECT * FROM "${t}" ORDER BY rowid`);assert.deepEqual(actual.slice(0,expected.length),expected,t);assert.equal(actual.length,expected.length+(counts[t]??0)+(t==='units'?42:0),t);}assert.deepEqual(await query('PRAGMA foreign_key_check'),[]);});
 await check('No candidates, quality gate evidence, preview approvals or production rows; all new units remain planned',async()=>{for(const t of ['academy_candidates','academy_gate_results','academy_preview_approvals','academy_preview_events','production_jobs','publications']){assert.equal(await count(t),0);}for(const d of drafts)assert.equal((await query('SELECT source_status FROM units WHERE id=?',d.id))[0].source_status,'planned');assert.equal((await call('plan')).find(p=>p.unit_id==='A1-05').disposition,'held');});
 report.total_normalized_rows=report.units.reduce((n,u)=>n+u.normalized_rows,0);report.baseline_rows_unchanged=1470;report.reserved_slots=42;report.check_count=report.checks.length;report.limitations=['Local D1 only','Explicit authored JSON inputs; no autonomous author generator','No candidate builds in this series runner or full quality release approval','No user data, deployment or schedule'];
 await writeFile(join(dest,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
}finally{if(mf)await mf.dispose();await rm(tmp,{recursive:true,force:true});}
