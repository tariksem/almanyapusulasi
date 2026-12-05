/** Synthetic examples and ephemeral test keys only. No production content or network except loopback. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync,sign} from 'node:crypto';
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {createServer} from 'node:http';
import {freshLocalD1} from './local-d1-runtime.mjs';
import {auditArtifact,sha256} from './artifact-guard.mjs';
import {readRevision,revisionDigest,canonicalJSON,PILOT_FORMATS} from './release-projection.mjs';
import {createReleaseSimulation,attestationClaims,expectedEvidence} from './release-simulation.mjs';
import {route} from './routes.mjs';
const local=await freshLocalD1(),db=local.db;
const roots=[];test.after(async()=>{await local.dispose();await Promise.all(roots.map(r=>rm(r,{recursive:true,force:true})));});
let t=1796403600;
const statement=(sql,...args)=>db.prepare(sql).bind(...args),run=(sql,...args)=>statement(sql,...args).run();
const policy='synthetic-policy',repoSha='a'.repeat(40);
const pairs=(tr,de)=>({tr,de});
const asset=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a+EwAAAAASUVORK5CYII=','base64');
const assetHash=sha256(asset),assetPath='pusulamix/assets/image-'+assetHash.slice(0,16)+'.png';
const roles=['editor','authorizer','ci','operator','watchdog'],keys={},privateKeys={};
for(const role of roles){const k=generateKeyPairSync('ed25519');keys[role]={actor:'test-'+role,keyId:'test-'+role+'-key',publicKey:k.publicKey.export({type:'spki',format:'pem'})};privateKeys[role]=k.privateKey;}
const config={mode:'simulation',keys,clock:()=>t,policyVersion:policy,repoSha,sourceDomains:['example.test'],occupied:['/haberler/']};
const service=createReleaseSimulation(db,config);
await db.batch([
 statement("INSERT INTO category VALUES('gundem','Gündem','Aktuell')"),
 statement("INSERT INTO subcategory VALUES('gundem','news/de','Almanya','Deutschland','core')"),
 ...['feature','quiz','brief','explain','list','event'].map(f=>statement('INSERT INTO format VALUES(?,?,?)',f,f==='quiz'?'play':'article','{}')),
 statement("INSERT INTO series VALUES('short','Kısa','Kurz')")
]);
async function seed(id,{revision=1,format='feature',risk='low',fixture=0,checked=t-60,rights='cleared',expiry=t+86400,producer='test-producer',reviewer='test-editor',qaCount=10,sourceKind='primary',wrongDigest=false,disclosure=pairs('Yapay zekâ destekli örnek','KI-gestütztes Beispiel')}={}){
 const source=id+'-source-'+revision,assetId='sample-cover';
 const review={producer,aiSupported:true,disclosure,sources:{[source]:{kind:sourceKind,independenceGroup:'test-primary',access:'verified-exact',contradiction:'clear',termsEvidence:'PRIVATE-TERMS'}},assets:{[assetId]:{sha256:assetHash,holder:'Synthetic',license:'Synthetic fixture only',sourceUrl:'https://example.test/asset',allowedUse:['web','ads'],territory:'worldwide',attribution:pairs('Örnek','Beispiel'),caption:pairs('Temsili','Beispielbild'),provenance:'illustration',personConsent:'not-required',checkedAt:t-60,role:'cover'}}};
 const st=[];
 if(revision===1)st.push(statement('INSERT INTO story VALUES(?,?,?,?,?,?,?,?,?,?)',id,id,'gundem','news/de',format,'short','de',risk,fixture,'tr-de'));
 st.push(statement('INSERT INTO story_revision VALUES(?,?,?,?,?,?,0)',id,revision,'0'.repeat(64),policy,t-100,expiry));
 for(const locale of ['tr','de']){
   const path=route(locale,'story',id);
   if(revision===1)st.push(statement('INSERT INTO route_registry VALUES(?,?,?)',id,locale,path));
   st.push(statement('INSERT INTO story_locale VALUES(?,?,?,?,?,?,?)',id,revision,locale,'Synthetic '+locale+' '+id,'Deneme / Test',JSON.stringify([{heading:'Synthetic heading',text:'Synthetic <script>alert(1)</script>'}]),path));
 }
 st.push(statement('INSERT INTO source VALUES(?,?,?,?,?,?)',source,'https://example.test/'+source,'Synthetic publisher',checked,null,'PRIVATE-SOURCE'));
 st.push(statement('INSERT INTO claim VALUES(?,?,?,?)',id,revision,'fact','{"synthetic":true}'),statement('INSERT INTO claim_source VALUES(?,?,?,?)',id,revision,'fact',source));
 st.push(statement('INSERT INTO media_usage VALUES(?,?,?,?,?,?,?,?,?)',id,revision,assetId,assetPath,rights,'PRIVATE-RIGHTS',expiry,'Örnek','Beispiel'));
 if(format==='quiz'){
   st.push(statement('INSERT INTO question VALUES(?,?,?,?,?,?,?,?)',id,revision,'q1','scored','Soru','Frage','Açıklama','Erklärung'));
   for(const option of ['a','b'])st.push(statement('INSERT INTO option_choice VALUES(?,?,?,?,?,?,?,?,?)',id,revision,'q1',option,option,option,null,null,null));
   st.push(statement('INSERT INTO answer_key VALUES(?,?,?,?)',id,revision,'q1','a'));
 }
 st.push(statement('INSERT INTO pm_revision_review VALUES(?,?,?)',id,revision,JSON.stringify(review)));
 await db.batch(st);
 const digest=wrongDigest?'1'.repeat(64):revisionDigest(await readRevision(db,id,revision));
 await db.batch([statement('UPDATE story_revision SET digest=?,sealed=1 WHERE story_id=? AND revision=?',digest,id,revision),...Array.from({length:qaCount},(_,i)=>statement('INSERT INTO qa_result VALUES(?,?,?,?,?,?,?,?,?)',id,revision,digest,policy,i,'PASS',reviewer,'PRIVATE-QA-'+i,t-20))]);
}
const draft=(releaseId,storyId,revision=1)=>service.draft({releaseId,items:[{storyId,revision}]});
function signed(action,role,m,generation=m.baseGeneration,evidence=expectedEvidence(action,m),expiresAt=t+1200){
 const claims=attestationClaims(action,m,{keyId:keys[role].keyId,generation,issuedAt:t,expiresAt,evidence});
 return {claims,evidence,signature:sign(null,Buffer.from(canonicalJSON(claims)),privateKeys[role]).toString('base64')};
}
function approvals(m){return {manifest:m,editorReview:signed('editor-review','editor',m),authorization:signed('authorize','authorizer',m)};}
async function packageRoot(d){
 const root=await mkdtemp(join(tmpdir(),'pm-sim-'));roots.push(root);
 for(const [path,data] of [...d.pages,[assetPath,asset]]){await mkdir(dirname(join(root,path)),{recursive:true});await writeFile(join(root,path),data);}
 return root;
}
async function probe(m,root){
 const allowed=new Map(m.discovery.pages.map(p=>[p.path,p.path.slice(1)+'index.html']));
 const server=createServer(async(req,res)=>{try{const file=allowed.get(req.url);if(!file){res.writeHead(404);res.end();return;}const bytes=await readFile(join(root,file));res.writeHead(200,{'content-type':'text/html'});res.end(bytes);}catch{res.writeHead(500);res.end();}});
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 try{
   const observations=[];
   for(const p of m.discovery.pages){const r=await fetch('http://127.0.0.1:'+server.address().port+p.path);observations.push({path:p.path,status:r.status,sha256:sha256(Buffer.from(await r.arrayBuffer())),releaseId:m.releaseId});}
   return {status:'SIMULATED_VERIFIED',observations};
 }finally{await new Promise(resolve=>server.close(resolve));}
}
const stageArgs=(d,action,role,root,evidence)=>({releaseId:d.manifest.releaseId,root,attestation:signed(action,role,d.manifest,d.manifest.baseGeneration,evidence??expectedEvidence(action,d.manifest))});
async function advance(d,root){await service.prepare(approvals(d.manifest));await service.k10(stageArgs(d,'k10','ci',root));await service.simulateDeploy(stageArgs(d,'deploy','operator',root));const evidence=await probe(d.manifest,root);await service.simulateVerify(stageArgs(d,'k11','watchdog',root,evidence));}
test('simulation disabled outside explicit isolated mode; roles and keys distinct',async()=>{
 assert.throws(()=>createReleaseSimulation(db,{...config,mode:'production'}),/simulation context/);
 assert.throws(()=>createReleaseSimulation(db,{...config,keys:{...keys,ci:keys.editor}}),/separate actors/);
 assert.throws(()=>createReleaseSimulation(db,{...config,keys:{...keys,ci:{...keys.ci,publicKey:keys.editor.publicKey}}}),/distinct Ed25519/);
 assert.deepEqual(await service.inspectHead(),{active_release:null,generation:0,mode:'simulation'});
 assert.equal((await db.prepare('select enabled from publishing_control').first()).enabled,0);
 assert.deepEqual(PILOT_FORMATS,['brief','explain','feature','list','quiz']);
});
test('projection strips private evidence, escapes HTML, pairs native routes, and has no invented publication date',async()=>{
 await seed('first-story');const d=await draft('candidate-one','first-story'),html=[...d.pages.values()].join(''),str=JSON.stringify(d.projection)+html;
 assert(!str.includes('PRIVATE-'));assert(!html.includes('<script>alert'));assert(html.includes('&lt;script&gt;'));
 assert.equal(d.manifest.discovery.pages.length,8);assert.equal(d.manifest.discovery.rssCandidates.length,2);
 assert(!JSON.stringify(d.manifest.discovery).includes('pubDate'));
 assert([ ...d.pages.values()].every(h=>h.includes('data-pm-simulation="1"')&&h.includes('noindex,nofollow')));
 const root=await packageRoot(d);
 await assert.rejects(auditArtifact(root,{purpose:'verified-public-release',releaseId:d.manifest.releaseId,repoSha,indexable:true,files:d.manifest.files},{purpose:'verified-public-release'}),/simulation artifact isolation/);
});
for(const [id,settings,pattern] of [
 ['fixture',{fixture:1},/low-risk/],['risk',{risk:'high'},/low-risk/],['held-format',{format:'event'},/format held/],
 ['stale-source',{format:'brief',checked:t-21601},/source stale/],['pending-rights',{rights:'pending'},/asset rights/],
 ['qa-missing',{qaCount:9},/K0-K9/],['wrong-reviewer',{reviewer:'test-other'},/K0-K9/],
 ['self-review',{producer:'test-editor'},/independent/],['weak-source',{sourceKind:'secondary'},/independent evidence/],
 ['digest-mismatch',{wrongDigest:true},/digest mismatch/],['disclosure-extra',{disclosure:{tr:'TR',de:'DE',extra:'PRIVATE'}},/bilingual disclosure/]
])test('candidate rejects '+id,async()=>{await seed(id,settings);await assert.rejects(draft('bad-'+id,id),pattern);});
test('new unsealed revision invalidates previously approved version; sealed review cannot mutate',async()=>{
 await seed('superseded');await assert.rejects(run("UPDATE pm_revision_review SET review_json='{}' WHERE story_id='superseded'"),/sealed release review metadata/);
 await run('INSERT INTO story_revision VALUES(?,?,?,?,?,?,0)','superseded',2,'a'.repeat(64),policy,t,t+100);
 await assert.rejects(draft('bad-latest','superseded'),/current low-risk/);
});
test('real D1 quiz projection includes scored answer; protected route collision rejected',async()=>{
 await seed('quiz-story',{format:'quiz'});const d=await draft('quiz-test','quiz-story');assert.equal(d.projection[0].quizzes[0].correct,'a');
 const blocked=createReleaseSimulation(db,{...config,occupied:['/de/pusulamix/']});
 await assert.rejects(blocked.draft({releaseId:'collision',items:[{storyId:'quiz-story',revision:1}]}),/protected route collision/);
});
test('attestations reject tampering, mismatched role, expired envelope and changed manifest',async()=>{
 const d=await draft('bad-signature','first-story'),m=d.manifest,a=approvals(m);
 await assert.rejects(service.prepare({...a,authorization:{...a.authorization,signature:Buffer.alloc(64).toString('base64')}}),/invalid attestation signature/);
 await assert.rejects(service.prepare({...a,authorization:signed('authorize','editor',m)}),/unauthorized attestation role/);
 await assert.rejects(service.prepare({...a,authorization:signed('authorize','authorizer',m,m.baseGeneration,expectedEvidence('authorize',m),t)}),/expired/);
 await assert.rejects(service.prepare({...a,manifest:{...m,expiresAt:m.expiresAt-1}}),/scope or evidence mismatch/);
});
let first,firstRoot,second,secondRoot;
test('exact files, K10 before deploy, complete independently observed K11, and no production writes',async()=>{
 first=await draft('release-one','first-story');firstRoot=await packageRoot(first);
 await service.prepare(approvals(first.manifest));
 await assert.rejects(service.prepare(approvals(first.manifest)));
 await assert.rejects(service.simulateDeploy(stageArgs(first,'deploy','operator',firstRoot)),/invalid simulation transition/);
 const file=join(firstRoot,assetPath);await writeFile(file,'tampered');
 await assert.rejects(service.k10(stageArgs(first,'k10','ci',firstRoot)),/digest mismatch/);
 await writeFile(file,asset);await writeFile(join(firstRoot,'extra.json'),'{}');
 await assert.rejects(service.k10(stageArgs(first,'k10','ci',firstRoot)),/unapproved artifact path/);await rm(join(firstRoot,'extra.json'));
 await service.k10(stageArgs(first,'k10','ci',firstRoot));await service.simulateDeploy(stageArgs(first,'deploy','operator',firstRoot));
 const evidence=await probe(first.manifest,firstRoot);
 assert.deepEqual(evidence,expectedEvidence('k11',first.manifest));
 await assert.rejects(service.simulateVerify(stageArgs(first,'k11','watchdog',firstRoot,{...evidence,observations:evidence.observations.slice(1)})),/scope or evidence mismatch/);
 assert.equal((await service.inspectHead()).active_release,null);
 await service.simulateVerify(stageArgs(first,'k11','watchdog',firstRoot,evidence));
 assert.deepEqual(await service.inspectHead(),{active_release:'release-one',generation:1,mode:'simulation'});
 assert.equal((await db.prepare('select count(*) n from release_record').first()).n,0);
 assert.equal((await db.prepare('select enabled from publishing_control').first()).enabled,0);
});
test('hold is terminal; QA update after prepare blocks progress and immutable logs',async()=>{
 await seed('hold-story');const d=await draft('hold-release','hold-story'),root=await packageRoot(d);await service.prepare(approvals(d.manifest));
 await run("UPDATE qa_result SET status='HOLD' WHERE story_id='hold-story' AND gate=2");
 await assert.rejects(service.k10(stageArgs(d,'k10','ci',root)),/K0-K9/);
 const reason='synthetic QA hold';await service.hold({releaseId:d.manifest.releaseId,reason,attestation:signed('hold','authorizer',d.manifest,1,expectedEvidence('hold',d.manifest,{reason}))});
 await run("UPDATE qa_result SET status='PASS' WHERE story_id='hold-story' AND gate=2");
 await assert.rejects(service.k10(stageArgs(d,'k10','ci',root)),/invalid simulation transition/);
 await assert.rejects(run("DELETE FROM pm_release_simulation_event WHERE release_id='hold-release'"),/retain release evidence/);
});
test('second verified candidate changes generation; stale concurrent draft rejected',async()=>{
 const stale=await draft('stale-proposal','first-story');
 await seed('second-story');second=await draft('release-two','second-story');secondRoot=await packageRoot(second);
 // Both candidates share generation 1, but only one can activate.
 await service.prepare(approvals(stale.manifest));await advance(second,secondRoot);
 assert.equal((await service.inspectHead()).generation,2);
 await assert.rejects(service.k10(stageArgs(stale,'k10','ci',firstRoot)),/stale simulation head/);
});
test('rollback requires previous verified exact bytes, independent signatures and fresh QA',async()=>{
 const reason='synthetic rollback',m=second.manifest,target=first.manifest,observations=(await probe(target,firstRoot)).observations;
 const authorization=signed('rollback-authorize','authorizer',m,2,expectedEvidence('rollback-authorize',m,{target,reason}));
 const verification=signed('rollback-verify','watchdog',m,2,{status:'SIMULATED_ROLLBACK_VERIFIED',targetRelease:target.releaseId,targetManifestDigest:expectedEvidence('rollback-verify',m,{target}).targetManifestDigest,observations});
 const args={releaseId:m.releaseId,reason,authorization,verification,targetRoot:firstRoot};
 await assert.rejects(service.rollback({...args,targetRoot:secondRoot}),/unapproved directory|differs|digest mismatch/);
 await run("UPDATE qa_result SET status='HOLD' WHERE story_id='first-story' AND gate=0");await assert.rejects(service.rollback(args),/K0-K9/);
 await run("UPDATE qa_result SET status='PASS' WHERE story_id='first-story' AND gate=0");
 await service.rollback(args);assert.deepEqual(await service.inspectHead(),{active_release:'release-one',generation:3,mode:'simulation'});
 await assert.rejects(service.rollback(args),/no active prior verified target/);
 assert.equal((await db.prepare('select count(*) n from release_record').first()).n,0);
});
