/** Offline SQLite structural checks. No cloud runtime, network or real content. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {openLocalTestDB,applyLocalMigrations} from './local-test-binding.mjs';
import {importV31Fixture} from './fixture-v31-import.mjs';
import {createRepository} from './repository.mjs';
import {readPilotReview,validatePilotEvidence} from './pilot-evidence.mjs';
import {buildStaticFixture} from './static-v31.mjs';
import {readRevision,verifyRevision} from './release-projection.mjs';
import {sha256,auditArtifact} from './artifact-guard.mjs';
const bi=(tr,de)=>({tr,de}),checkedAt='2026-12-05T12:00:00Z',image=Buffer.from('AAAA','base64');
const data={categories:[{id:'gundem',tr:'Gündem',de:'Aktuell',number:'01',bg:'#D9E5F0',text:'#102A43',contrast:11.45,subs:[{id:'news/de',tr:'Almanya',de:'Deutschland',activation:'core'}]}],formats:{brief:bi('Kısa','Kurz')},geo:{de:bi('Almanya','Deutschland')},series:[],stories:[{id:'synthetic-draft',category:'gundem',sub:'news/de',format:'brief',geo:'de',art:'synthetic-cover',title:bi('Örnek','Beispiel'),teaser:bi('Taslak','Entwurf'),blocks:[{heading:bi('Başlık','Titel'),text:bi('Örnek <script>not executable</script>','Beispiel')}],series:null,minutes:1,prototype:true}]};
const evidence={'synthetic-draft':{mode:'private-pilot',status:'HOLD',aiSupported:true,independentReview:'pending',checkedAt,sources:[{id:'source',url:'https://example.test/record',publisher:'Synthetic <source>',kind:'primary',independenceGroup:'synthetic',checkedAt,publishedAt:null,access:'exact-page-web-retrieval',locator:'PRIVATE locator',note:'PRIVATE note',terms:'PRIVATE terms'}],claims:[{id:'claim',fact:'PRIVATE fact',scope:'block1',sources:['source']}],editorialNotes:'PRIVATE note',asset:{id:'synthetic-cover',status:'pending',provenance:'ai-assisted-original-illustration',alt:bi('Kapak','Titelbild'),caption:bi('Temsili','Illustration'),holder:'pending',source:'original synthetic',allowedUse:['private-preview'],sha256:sha256(image)},expiresAt:'2026-12-06T00:00:00Z'}};
const template='<meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="connect-src \'none\'"><style>body{color:black}</style><script id="art" type="application/json">{"synthetic-cover":"data:image/webp;base64,AAAA"}</script><!-- Bundled font licence: synthetic test -->';
function open(t){const {database,binding:db}=openLocalTestDB();applyLocalMigrations(database);t.after(()=>database.close());return {database,db};}
async function fixture(t){const {database,db}=open(t);await importV31Fixture(db,data,{pilotEvidence:evidence});const repo=createRepository(db),snapshot=await repo.readFixtureV31Preview(),review=await readPilotReview(db,snapshot);return {database,db,repo,snapshot,review};}
test('pilot draft imports exact source, claim, evidence and pending media rows without QA',async t=>{
 const {db,repo,review}=await fixture(t);assert.equal((await db.prepare("select fixture from story").first()).fixture,1);
 for(const table of ['story','source','claim','claim_source','pm_revision_review','media_usage'])assert.equal((await db.prepare('select count(*) n from '+table).first()).n,1);
 assert.equal((await db.prepare("select rights_status from media_usage").first()).rights_status,'pending');
 assert.equal((await db.prepare("select count(*) n from qa_result").first()).n,0);
 assert.equal((await db.prepare("select enabled from publishing_control").first()).enabled,0);
 assert.deepEqual(await repo.inspectStructuralEligibility(),[]);
 assert(!JSON.stringify(review).includes('PRIVATE'));assert.equal(review['synthetic-draft'].status,'HOLD');
 const raw=await readRevision(db,'synthetic-draft',1);
 assert.throws(()=>verifyRevision(raw,{policyVersion:'private-pilot-v31',editor:'no-editor',now:Date.parse(checkedAt)/1000,sourceDomains:['example.test']}),/non-fixture/);
});
test('pilot article source aids private preview only, escaping titles and source names',async t=>{
 const {snapshot,review}=await fixture(t),r=await buildStaticFixture(snapshot,template,{pilotReview:review});t.after(()=>rm(r.parent,{recursive:true,force:true}));
 const tr=await readFile(join(r.output,'pusulamix/yazi/synthetic-draft/index.html'),'utf8'),de=await readFile(join(r.output,'de/pusulamix/artikel/synthetic-draft/index.html'),'utf8');
 assert(tr.includes('data-pm-pilot="1"'));assert(tr.includes('data-pm-fixture="1"'));assert(tr.includes('data-pm-pilot-sources'));assert(tr.includes('https://example.test/record'));assert(tr.includes('Synthetic &lt;source&gt;'));assert(!tr.includes('PRIVATE'));assert(!tr.includes('<script>not executable'));assert(tr.includes('alt="Kapak"'));assert(de.includes('alt="Titelbild"'));assert(de.includes('Unabhängige Redaktion'));
 await assert.rejects(auditArtifact(r.output,{purpose:'verified-public-release',repoSha:'a'.repeat(40),releaseId:'test',indexable:true,files:r.allowlist.files.map(f=>({...f,fixture:false,visibility:'public'}))},{purpose:'verified-public-release'}));
});
for(const [name,mutate,pattern] of [
 ['PASS status',e=>e.status='PASS',/remain HOLD/],['rights promotion',e=>e.asset.status='cleared',/draft asset/],['non-HTTPS source',e=>e.sources[0].url='javascript:alert(1)',/source record/],['missing source claim',e=>e.claims[0].sources=['unknown'],/claim\/source mapping/],['missing independent review pending',e=>e.independentReview='approved',/remain HOLD/]
])test('pilot rejects '+name,()=>{const bad=structuredClone(evidence);mutate(bad['synthetic-draft']);assert.throws(()=>validatePilotEvidence(data,bad),pattern);});
test('sealed evidence, source and claim cannot mutate; no relabel',async t=>{
 const {database}=await fixture(t);
 for(const sql of ["UPDATE pm_revision_review SET review_json='{}'","UPDATE source SET url='https://example.test/other'","UPDATE claim SET fact_json='{}'","UPDATE story SET fixture=0"])
   assert.throws(()=>database.exec(sql),/sealed|frozen|identity locked/);
});
test('wrong cover bytes and unsanitized preview projection cannot build',async t=>{
 const {snapshot,review}=await fixture(t);
 await assert.rejects(buildStaticFixture(snapshot,template.replace('base64,AAAA','base64,BBBB'),{pilotReview:review}),/media bytes differ/);
 const unsafe=structuredClone(review);unsafe['synthetic-draft'].sources[0].url='javascript:alert(1)';await assert.rejects(buildStaticFixture(snapshot,template,{pilotReview:unsafe}),/unsafe pilot projection/);
});
