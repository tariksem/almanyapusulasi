import test from 'node:test';
import assert from 'node:assert/strict';
import {freshLocalD1} from './local-d1-runtime.mjs';
import {createRepository} from './repository.mjs';
import {importV31Fixture} from './fixture-v31-import.mjs';
import {buildV31Data,renderV31Fixture} from './v31-bridge.mjs';
const bi=(tr,de)=>({tr,de});
const sample={
  categories:[{id:'gundem',tr:'Gündem',de:'Aktuell',number:'01',bg:'#D9E5F0',text:'#102A43',contrast:11.45,subs:[{id:'news/de',tr:'Almanya',de:'Deutschland',activation:'core'}]}],
  formats:{quiz:bi('Quiz','Quiz'),feature:bi('Dosya','Magazinbeitrag')},geo:{de:bi('Almanya','Deutschland')},
  series:[{id:'brief',title:bi('Kısa','Kurz'),description:bi('Deneme','Test')}],
  stories:[{id:'synthetic-quiz',category:'gundem',sub:'news/de',format:'quiz',geo:'de',art:'fixture-image',title:bi('Soru </script><script>bad()</script>','Frage'),teaser:bi('Deneme','Test'),blocks:[{heading:bi('Başlık','Titel'),text:bi('Örnek','Beispiel')}],series:'brief',minutes:2,prototype:true,kind:'visual',
    questions:[{q:bi('Soru','Frage'),options:[{id:'zeta',text:bi('A','A'),art:'fixture-image',description:bi('Görsel A','Bild A')},{id:'alpha',text:bi('B','B'),art:'fixture-image',description:bi('Görsel B','Bild B')}],correct:'alpha',explanation:bi('Açıklama','Erklärung'),hint:bi('İpucu','Hinweis')}]},
  {id:'synthetic-preference',category:'gundem',sub:'news/de',format:'quiz',geo:'de',art:'fixture-image',title:bi('Seçim','Wahl'),teaser:bi('Deneme','Test'),blocks:[],series:'brief',minutes:1,prototype:true,kind:'preference',
    questions:[{q:bi('Seç','Wähle'),options:[{id:'0',text:bi('A','A'),art:'fixture-image'},{id:'1',text:bi('B','B'),art:'fixture-image'}]}]}]
};
const template='<meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; connect-src \'none\'"><script id="data" type="application/json">{"old":"REMOVE_ME"}</script><script id="art" type="application/json">{"fixture-image":"data:image/png;base64,AAAA"}</script>';
const local=await freshLocalD1();const db=local.db,repo=createRepository(db);
try{await importV31Fixture(db,sample);}catch(e){await local.dispose();throw e;}
test.after(()=>local.dispose());
const snapshot=()=>repo.readFixtureV31Preview();
test('actual local D1: migrations, schema, publication disabled',async()=>{
  assert.equal((await db.prepare("SELECT count(*) n FROM sqlite_master WHERE type='table' AND name NOT LIKE '_cf_%'").first()).n,23);
  assert.equal((await db.prepare('select enabled from publishing_control').first()).enabled,0);
  assert.deepEqual(await repo.inspectStructuralEligibility(),[]);
});
test('real D1 batch round-trip: localized V3.1 data, visuals, hints and preference',async()=>{
  const s=await snapshot();assert.equal(s.stories.length,4);assert.deepEqual(buildV31Data(s),sample);
});
test('client template data island replaced; script injection escaped; original UI bytes otherwise unchanged',async()=>{
  const h=renderV31Fixture(template,await snapshot());
  assert(!h.includes('REMOVE_ME'));assert(!h.includes('<script>bad()'));
  const rx=/<script id="data" type="application\/json">([\s\S]*?)<\/script>/;
  assert.deepEqual(JSON.parse(h.match(rx)[1]),sample);
  assert.equal(h.replace(rx,'DATA'),template.replace(rx,'DATA'));
});
test('fail closed: no missing locale, missing presentation, wrong answer, unsafe option, absent art',async()=>{
  for(const [mutate,pattern] of [
    [s=>s.stories.pop(),/locale pair/],[s=>s.fixturePresentation.pop(),/presentation missing/],
    [s=>s.answers[0].option_id='not-an-option',/answer key/],
    [s=>s.options[0].option_id='" onclick="bad()',/option identity/],
    [s=>{s.stories[0].fixture=0;},/locale pair/]
  ]){const s=await snapshot();mutate(s);assert.throws(()=>renderV31Fixture(template,s),pattern);}
  const w=await snapshot();assert.throws(()=>renderV31Fixture(template.replace('data:image/png;base64,AAAA','https://invalid.example/photo'),w),/missing or invalid offline image/);
});
test('real D1 sealed UI immutable; fixture cannot be relabelled',async()=>{
  for(const sql of ["UPDATE fixture_story_ui SET presentation_json='{}'","DELETE FROM fixture_story_ui","UPDATE story SET fixture=0","UPDATE story_locale SET title='changed'","UPDATE fixture_ui_config SET config_json='{}'"])
    await assert.rejects(db.prepare(sql).run());
});
test('actual D1 rejects non-fixture import',async()=>{
  const bad=structuredClone(sample);bad.stories[0].prototype=false;await assert.rejects(importV31Fixture(db,bad),/fixture only/);
});
test('real D1 role-specific lease, race, stale token, ACK',async()=>{
  assert.equal(await repo.claimJob({role:'publisher',owner:'p',now:1}),null);
  const a=await Promise.all([repo.claimJob({role:'editor',owner:'a',now:1,leaseSeconds:2}),repo.claimJob({role:'editor',owner:'b',now:1,leaseSeconds:2}),repo.claimJob({role:'editor',owner:'c',now:1,leaseSeconds:2})]);
  assert.equal(a.filter(Boolean).length,2);assert.equal(new Set(a.filter(Boolean).map(x=>x.job_id)).size,2);
  const first=a.find(Boolean);const b=await repo.claimJob({role:'editor',owner:'next',now:4,leaseSeconds:20});assert.equal(b.fencing_token,2);
  assert.equal(await repo.ackJob({jobId:first.job_id,owner:'a',fencingToken:1,now:5}),null);
  assert.equal((await repo.ackJob({jobId:b.job_id,owner:'next',fencingToken:b.fencing_token,now:5})).job_id,b.job_id);
});
test('real D1 transaction rollback and foreign key enforcement',async()=>{
  await assert.rejects(db.batch([db.prepare("INSERT INTO category VALUES('rollback','A','A')"),db.prepare("INSERT INTO subcategory VALUES('absent','bad','B','B','core')")]));
  assert.equal(await db.prepare("SELECT * FROM category WHERE category_id='rollback'").first(),null);
});
test('private non-fixture sealed revision never exported, no fixture publishing even when enabled',async()=>{
  const rev='a'.repeat(64),sid='never-export';
  const sqls=[
    "INSERT INTO story VALUES('never-export','never-export','gundem','news/de','feature','brief','de','low',0,'tr-de')",
    "INSERT INTO story_revision VALUES('never-export',1,'"+rev+"','fixture-v31',0,NULL,0)",
    "INSERT INTO route_registry VALUES('never-export','tr','/pusulamix/yazi/never-export/'),('never-export','de','/de/pusulamix/artikel/never-export/')",
    "INSERT INTO story_locale VALUES('never-export',1,'tr','PRIVATE','PRIVATE','[]','/pusulamix/yazi/never-export/'),('never-export',1,'de','PRIVATE','PRIVATE','[]','/de/pusulamix/artikel/never-export/')",
    "UPDATE story_revision SET sealed=1 WHERE story_id='never-export'",
    "UPDATE publishing_control SET enabled=1,authorized_policy='fixture-v31',authorization_ref='synthetic local test'"
  ];
  await db.batch(sqls.map(s=>db.prepare(s)));const s=await snapshot();assert(!JSON.stringify(s).includes(sid));assert.deepEqual(buildV31Data(s),sample);assert.deepEqual(await repo.inspectStructuralEligibility(),[]);
  await db.prepare("INSERT INTO release_record VALUES('r',?,'local-only','prepared',NULL,NULL)").bind('c'.repeat(64)).run();
  await assert.rejects(db.prepare("INSERT INTO release_item VALUES('r','synthetic-quiz',1,'tr')").run());
});
test('new sealed DB revision drives the output, not stale template content',async()=>{
  const sid='synthetic-quiz';
  const sqls=[
    "INSERT INTO story_revision SELECT story_id,2,'"+'b'.repeat(64)+"',policy_version,1,NULL,0 FROM story_revision WHERE story_id='"+sid+"' AND revision=1",
    "INSERT INTO story_locale SELECT story_id,2,locale,CASE WHEN locale='tr' THEN 'NEW DATABASE TITLE' ELSE title END,teaser,blocks_json,path FROM story_locale WHERE story_id='"+sid+"' AND revision=1",
    "INSERT INTO question SELECT story_id,2,question_id,kind,text_tr,text_de,explanation_tr,explanation_de FROM question WHERE story_id='"+sid+"' AND revision=1",
    "INSERT INTO option_choice SELECT story_id,2,question_id,option_id,text_tr,text_de,art_ref,alt_tr,alt_de FROM option_choice WHERE story_id='"+sid+"' AND revision=1",
    "INSERT INTO answer_key SELECT story_id,2,question_id,option_id FROM answer_key WHERE story_id='"+sid+"' AND revision=1",
    "INSERT INTO fixture_story_ui SELECT story_id,2,presentation_json FROM fixture_story_ui WHERE story_id='"+sid+"' AND revision=1",
    "UPDATE story_revision SET sealed=1 WHERE story_id='"+sid+"' AND revision=2"
  ];
  await db.batch(sqls.map(s=>db.prepare(s)));
  const s=await snapshot(),rendered=renderV31Fixture(template,s);
  assert.equal(buildV31Data(s).stories[0].title.tr,'NEW DATABASE TITLE');
  assert(rendered.includes('NEW DATABASE TITLE'));
  assert(!rendered.includes('bad()'));assert(!rendered.includes('REMOVE_ME'));
  assert(s.stories.filter(x=>x.story_id===sid).every(x=>x.revision===2));
});
