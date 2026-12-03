// Initialize a NEW persistent local D1 database. No fake jobs, drafts or approvals.
import assert from 'node:assert/strict';
import {readFile,mkdtemp,mkdir,rm} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {join,resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
import {Miniflare} from 'miniflare';
const here=dirname(fileURLToPath(import.meta.url));const root=resolve(here,'../..');
if(!process.argv[2]) throw new Error('Specify a NEW local persistence directory; no existing directories accepted');
const dest=resolve(process.argv[2]), fixtures=resolve(process.argv[3]??join(root,'fixtures'));
await mkdir(dest); // No overwriting, deleting or reusing an existing directory.
const tmp=await mkdtemp(join(tmpdir(),'academy-workflow-init-'));let mf;
const options={modules:true,scriptPath:join(here,'worker.mjs'),compatibilityDate:'2026-07-30',host:'127.0.0.1',port:0,cf:false,d1Persist:dest,d1Databases:{ACADEMY_WORKFLOW:'academy-workflow-local'}};
async function call(action,extra={}){const r=await mf.dispatchFetch('http://localhost/test',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action,...extra})});const v=await r.json();if(!r.ok)throw new Error(v.error??`HTTP ${r.status}`);return v;}
async function chunks(sqls){for(let i=0;i<sqls.length;i+=40){const res=await call('fixtureBatch',{statements:sqls.slice(i,i+40).map(sql=>({sql}))});for(const r of res){assert.equal(r.success,true);assert.equal(r.meta.served_by,'miniflare.db');}}}
async function query(sql){const r=await call('fixtureQuery',{sql});assert.equal(r.meta.served_by,'miniflare.db');return r.results;}
try {
 const prep=spawnSync('python3',[join(here,'../prepare.py'),'--fixtures',fixtures,'--target',tmp],{encoding:'utf8'});assert.equal(prep.status,0,prep.stderr||prep.stdout);
 const {seed,tables}=JSON.parse(await readFile(join(tmp,'input.json'),'utf8'));
 const mig=spawnSync('python3',['-c',`import sys,json;from pathlib import Path;sys.path.insert(0,sys.argv[1]);from prepare import statements;print(json.dumps(list(statements(Path(sys.argv[2]).read_text()))))`,join(here,'..'),join(root,'002_workflow.sql')],{encoding:'utf8'});assert.equal(mig.status,0,mig.stderr);
 mf=new Miniflare(options);await mf.ready;await chunks(seed);await chunks(JSON.parse(mig.stdout));await mf.dispose();
 mf=new Miniflare(options);await mf.ready;
 for(const [table,expected] of Object.entries(tables)) assert.deepEqual(await query(`SELECT * FROM "${table}" ORDER BY rowid`),expected,table);
 const plan=await call('plan');assert.equal(plan.length,54);assert.deepEqual(plan.reduce((a,x)=>(a[x.disposition]=(a[x.disposition]??0)+1,a),{}),{existing:4,held:1,planned:49});
 assert.equal((await query('SELECT count(*) AS n FROM academy_required_gates'))[0].n,16);
 for(const table of ['academy_jobs','academy_job_events','academy_draft_documents','academy_gate_results','academy_candidates','academy_preview_approvals','academy_preview_events','publications','production_jobs']) assert.equal((await query(`SELECT count(*) AS n FROM ${table}`))[0].n,0,table);
 assert.deepEqual(await query('PRAGMA foreign_key_check'),[]);
 console.log(JSON.stringify({status:'pass',persistent_local:true,workerd_reopened:true,content_rows:1470,plan_items:54,required_gates:16,queued_jobs:0,stored_drafts:0,approvals:0,preview_events:0,production_publications:0,scope:'local only; no remote account or production deployment'},null,2));
}finally{if(mf)await mf.dispose();await rm(tmp,{recursive:true,force:true});}
