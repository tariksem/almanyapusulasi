import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir,rm} from 'node:fs/promises';
import {join,dirname,resolve} from 'node:path';
import {createRepository} from './repository.mjs';
import {route,buildManifest} from './routes.mjs';
import {buildFixturePreview,renderPage} from './preview.mjs';
import {openLocalTestDB,applyLocalMigrations} from './local-test-binding.mjs';
const schema='fixture-policy';
function seed(db){
  db.exec(`INSERT INTO category VALUES('gundem','Gündem','Aktuell');
INSERT INTO subcategory VALUES('gundem','news/de','Almanya','Deutschland','core');
INSERT INTO format VALUES('feature','article','{}'),('quiz','play','{}');
INSERT INTO series VALUES('brief','Kısa','Kurz');`);
  for(const [id,fixture,format] of [['fixture-test',1,'feature'],['fixture-quiz',1,'quiz'],['never-export',0,'feature']]){
    db.prepare("INSERT INTO story VALUES(?,?,?,?,?,?,?,?,?,?)").run(id,id,'gundem','news/de',format,'brief','de','low',fixture,'tr-de');
    db.prepare("INSERT INTO story_revision VALUES(?,?,?,?,?,?,0)").run(id,1,'a'.repeat(64),schema,0,null);
    for(const l of ['tr','de']){
      const p=route(l,'story',id);db.prepare('INSERT INTO route_registry VALUES(?,?,?)').run(id,l,p);
      db.prepare('INSERT INTO story_locale VALUES(?,?,?,?,?,?,?)').run(id,1,l,'Synthetic <fixture> '+l,'Test only',JSON.stringify([{heading:'Heading',text:'<script>test</script>'}]),p);
    }
    if(format==='quiz'){
      db.prepare("INSERT INTO question VALUES(?,?,?,?,?,?,?,?)").run(id,1,'q1','scored','Soru','Frage','Açıklama','Erklärung');
      for(const o of ['a','b'])db.prepare('INSERT INTO option_choice VALUES(?,?,?,?,?,?,?,?,?)').run(id,1,'q1',o,'Seçenek '+o,'Antwort '+o,null,null,null);
      db.prepare("INSERT INTO answer_key VALUES(?,?,?,?)").run(id,1,'q1','a');
    }
    db.prepare("UPDATE story_revision SET sealed=1 WHERE story_id=?").run(id);
  }
  db.exec("INSERT INTO editorial_job(job_id,story_id,revision,role,state,idempotency_key,next_attempt) VALUES('job','fixture-test',1,'editor','queued','unique-job',0)");
}
function adapter(t){
  const {database,binding}=openLocalTestDB();applyLocalMigrations(database);seed(database);t.after(()=>database.close());
  return {db:database,repo:createRepository(binding)};
}
test('migration and foreign keys',t=>{
  const {db}=adapter(t);assert.equal(db.prepare("SELECT count(*) n FROM sqlite_master WHERE type='table'").get().n,21);
  assert.equal(db.prepare("PRAGMA integrity_check").get().integrity_check,'ok');assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(),[]);
});
test('fixture preview never exports non-fixture editorial rows',async t=>{
  const {repo}=adapter(t),s=await repo.readFixturePreview();assert.equal(s.stories.length,4);assert(!JSON.stringify(s).includes('never-export'));assert.equal(s.questions.length,1);assert.equal(s.answers[0].option_id,'a');
});
test('approved locale routes and collision check',async t=>{
  const {repo}=adapter(t),s=await repo.readFixturePreview(),m=buildManifest(s),paths=new Set(m.map(x=>x.path));assert.equal(m.length,10);assert.equal(paths.size,m.length);
  for(const x of m){assert.equal(m.find(y=>y.path===x.alternate).alternate,x.path);assert.equal(x.indexable,false);assert.equal(x.fixture,true);}
  assert.equal(route('tr','story','fixture-test'),'/pusulamix/yazi/fixture-test/');assert.equal(route('de','story','fixture-test'),'/de/pusulamix/artikel/fixture-test/');
});
test('reject unsupported locale, unsafe path and unknown kind',()=>{
  assert.throws(()=>route('en','home'));assert.throws(()=>route('tr','story','../escape'));assert.throws(()=>route('de','constructor','id'));
});
test('reject incomplete locale pair',async t=>{
  const {repo}=adapter(t),s=await repo.readFixturePreview();s.stories.pop();assert.throws(()=>buildManifest(s),/locale pair/);
});
test('reject mismatched revision digest',async t=>{
  const {repo}=adapter(t),s=await repo.readFixturePreview();s.stories[0].digest='b'.repeat(64);assert.throws(()=>buildManifest(s),/revision mismatch/);
});
test('reject fixture relabelled',async t=>{
  const {repo}=adapter(t),s=await repo.readFixturePreview();s.stories[0].fixture=0;assert.throws(()=>buildManifest(s),/locale pair/);
});
test('preview build renders noindex file-only links and escapes strings',async t=>{
  const {repo}=adapter(t),s=await repo.readFixturePreview(),{output,manifest}=await buildFixturePreview(s);t.after(()=>rm(output,{recursive:true,force:true}));
  for(const row of manifest){
    const p=join(output,row.path.slice(1),'index.html'),h=await readFile(p,'utf8');
    assert(h.includes('noindex,nofollow'));assert(h.includes('Content-Security-Policy'));assert(!h.includes('<script>'));assert.equal((h.match(/<h1>/g)||[]).length,1);assert(!/href="https?:/.test(h));
    for(const [,href] of h.matchAll(/href="([^"]+)"/g)){const target=resolve(dirname(p),href);assert(target.startsWith(resolve(output)+'/'));await readFile(target);}
  }
  const h=await readFile(join(output,'pusulamix/yazi/fixture-test/index.html'),'utf8');assert(h.includes('&lt;script&gt;test&lt;/script&gt;'));assert(!h.includes('never-export'));
});
test('question key not leaked in markup and option IDs validated',async t=>{
  const {repo}=adapter(t),s=await repo.readFixturePreview(),p=buildManifest(s).find(x=>x.id==='fixture-quiz'&&x.locale==='tr');
  assert(renderPage(s,p).includes('Seçenek a'));assert(!renderPage(s,p).includes('Açıklama'));s.answers[0].option_id='not-an-option';assert.throws(()=>renderPage(s,p),/question data integrity/);
});
test('lease, stale fencing and ack',async t=>{
  const {repo}=adapter(t),a=await repo.claimJob({role:'editor',owner:'worker-a',now:100,leaseSeconds:10});assert.equal(a.fencing_token,1);
  assert.equal(await repo.claimJob({role:'editor',owner:'worker-b',now:101,leaseSeconds:10}),null);
  const b=await repo.claimJob({role:'editor',owner:'worker-b',now:111,leaseSeconds:10});assert.equal(b.fencing_token,2);
  assert.equal(await repo.ackJob({jobId:a.job_id,owner:'worker-a',fencingToken:1,now:112}),null);
  assert.equal((await repo.ackJob({jobId:b.job_id,owner:'worker-b',fencingToken:2,now:112})).job_id,'job');
});
test('role isolation, duration bounds',async t=>{
  const {repo}=adapter(t);assert.equal(await repo.claimJob({role:'publisher',owner:'x',now:0}),null);
  await assert.rejects(repo.claimJob({role:'previously-unknown',owner:'x',now:0}));await assert.rejects(repo.claimJob({role:'editor',owner:'x',now:0,leaseSeconds:0}));
});
test('3 attempts then exhausted, role-specific dead letter',async t=>{
  const {repo}=adapter(t);
  for(const now of [1,3,5])assert(await repo.claimJob({role:'editor',owner:'x',now,leaseSeconds:1}));
  assert.equal(await repo.claimJob({role:'editor',owner:'y',now:7,leaseSeconds:1}),null);
  assert.deepEqual(await repo.exhaustJobs({role:'publisher',now:7}),[]);
  assert.equal((await repo.exhaustJobs({role:'editor',now:7}))[0].job_id,'job');
});
test('sealed revision and children immutable',t=>{
  const {db}=adapter(t);assert.throws(()=>db.exec("UPDATE story_locale SET title='edited' WHERE story_id='fixture-test'"));assert.throws(()=>db.exec("UPDATE story SET fixture=0 WHERE story_id='fixture-test'"));assert.throws(()=>db.exec("UPDATE story_revision SET digest='changed' WHERE story_id='fixture-test'"));
});
test('publishing off; even synthetic passed QA cannot make fixture eligible',async t=>{
  const {db,repo}=adapter(t);assert.deepEqual(await repo.inspectStructuralEligibility(),[]);
  db.exec("UPDATE publishing_control SET enabled=1, authorized_policy='fixture-policy',authorization_ref='unit-test'");
  for(let n=0;n<10;n++)db.prepare("INSERT INTO qa_result SELECT story_id,revision,digest,policy_version,?,'PASS','unit','synthetic',0 FROM story_revision WHERE story_id='fixture-test'").run(n);
  assert.deepEqual(await repo.inspectStructuralEligibility(),[]);
  db.prepare("INSERT INTO release_record VALUES('r',?,'local-only','prepared',NULL,NULL)").run('c'.repeat(64));
  assert.throws(()=>db.exec("INSERT INTO release_item VALUES('r','fixture-test',1,'tr')"),/not structurally eligible/);
});
test('direct verified release blocked, no publish method',t=>{
  const {db,repo}=adapter(t);assert.equal(repo.publish,undefined);assert.throws(()=>db.prepare("INSERT INTO release_record VALUES('r',?,'local-only','verified',?,1)").run('c'.repeat(64),'d'.repeat(64)));
});
