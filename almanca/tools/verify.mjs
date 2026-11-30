// Offline source, link and generated-page regression checks.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import os from 'node:os';
import {loadCatalog,unitRoute} from './catalog.mjs';
import {normalizeReference} from '../reference/schema.mjs';
import {renderReference} from '../reference/render.mjs';
import {migrateV1,isCorrect,validAnswer,dueDate} from '../reference/assessment.mjs';
import {languages,genreOverrides,pilots,ui} from '../content.mjs';
const academy=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const root=path.dirname(academy);
const origin='https://almanyapusulasi.de';
const source=JSON.parse(fs.readFileSync(path.join(root,'almanca-akademisi-demo/dinleme-v15-kaynak.json'),'utf8'));
const quality=JSON.parse(fs.readFileSync(path.join(root,'almanca-akademisi-demo/dinleme-v17-kalite.json'),'utf8'));
const manifest=new Map(JSON.parse(fs.readFileSync(path.join(root,'almanca-akademisi-demo/MP3_SHA256.json'),'utf8')).map(x=>[x.file,x.sha256]));
const tracked=new Set(execFileSync('git',['ls-files'],{cwd:root,encoding:'utf8'}).trim().split('\n'));
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
assert.equal(sha(path.join(root,'gunluk-almanca/apartman.mp3')),'47b5664ad16d056a56c453699b73a271363ee51d8a72b13d7735660a2a3cbd9e');
const catalog=loadCatalog();
const {levels,available:pilot}=catalog;
assert.equal(genreOverrides['A1-U03-COMM'],'Telefongespräch');
assert.equal(quality.scenarios.find(x=>x.id==='A1-U03-COMM').genre,'telefon görüşmesi');
for(const [k,v] of Object.entries(ui))for(const l of languages)assert.ok(v[l],k+' '+l);
execFileSync(process.execPath,[path.join(academy,'tools/build.mjs'),'--check'],{stdio:'inherit'});
const prefix=l=>(l==='tr'?'/':'/'+l+'/')+'almanca/';
let pages=0,links=0,audioRefs=0,sourceQuestions=0;
const uniqueAudio=new Set();
function existsRoute(url){
 const name=decodeURIComponent(url.pathname).slice(1);
 const target=url.pathname.endsWith('/')?name+'index.html':name;
 return fs.existsSync(path.join(root,target))||tracked.has(target);
}
for(const l of languages){
 for(const route of ['','telaffuz/',...levels.filter(x=>x.available).map(x=>x.id+'/'),...pilot.map(unitRoute)]){
  const url=origin+prefix(l)+route;
  const file=path.join(root,prefix(l).slice(1)+route,'index.html');
  const html=fs.readFileSync(file,'utf8');pages++;
  assert.ok(html.includes('/assets/js/analytics-consent.js'));
  assert.ok(html.includes('<header class="site-header"></header>'));
  assert.ok(html.includes('<html lang="'+l+'">'));
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1);
  assert.ok(html.includes('rel="canonical" href="'+url+'"'));
  for(const lang of languages)assert.ok(html.includes('hreflang="'+lang+'" href="'+origin+prefix(lang)+route+'"'));
  // Generated HTML only uses double-quoted attributes, escapes content,
  // and marks every user-visible route as nonindexable during pilot.
  assert.ok(html.includes('name="robots" content="noindex, follow"'));
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,file+' duplicate IDs');
  for(const match of html.matchAll(/\s(?:href|src)="([^"]+)"/g)){
   const ref=match[1].replaceAll('&amp;','&');
   if(ref.startsWith('#')){assert.ok(ids.includes(ref.slice(1)),file+' missing fragment '+ref);continue;}
   const dest=new URL(ref,url);
   if(dest.origin!==origin)continue;
   assert.ok(existsRoute(dest),file+' missing route '+dest.pathname);links++;
  }
  const unit=pilot.find(x=>route===unitRoute(x));
  if(!unit)continue;
  if(unit.data){
   if(unit.data.turkishReadings){
    assert.equal(html.includes('data-pronunciation-toggle'),l==='tr');
    assert.equal(html.includes('class="ref-tr-reading"'),l==='tr');
    assert.ok(html.includes(prefix(l)+'telaffuz/'));
    for(const field of html.matchAll(/<fieldset class="ref-question"[^>]*>[\s\S]*?<\/fieldset>/g))assert.ok(!field[0].includes('data-tr-reading'));
    for(const panel of html.matchAll(/<section class="ref-section" id="(?:project|test|review|errors)"[\s\S]*?<\/section>/g))assert.ok(!panel[0].includes('data-tr-reading'));
   }
   const ref=unit.data, exercises=[...ref.lessons.flatMap(s=>s.exercises),...ref.test,...ref.reviews.flatMap(r=>r.exercises)];
   assert.equal((html.match(/<audio controls/g)||[]).length,ref.audio.length);
   assert.equal((html.match(/data-ref-panel="/g)||[]).length,ref.steps.length);
   assert.equal((html.match(/data-ex="/g)||[]).length,exercises.length);
   const model=JSON.parse(html.match(/<script type="application\/json" id="ref-model">(.*?)<\/script>/s)[1]);
   assert.deepEqual(model.completionSteps,unit.steps);assert.equal(model.testPass,ref.testPass);
   assert.deepEqual(model.exercises.map(x=>x.id),exercises.map(x=>x.id));
   for(const q of model.exercises.filter(q=>q.options)){assert.equal(q.optionIds.length,q.options.length);assert.ok(q.optionIds.every(id=>html.includes('data-option-id="'+id+'"')));}
   if(html.includes('data-ref-design="d32"')){
    const illustrations=ref.lessons.flatMap(x=>[x.firstWinIllustration,...(x.blocks??[]).map(b=>b.illustration)]).filter(Boolean);
    assert.equal((html.match(/class="ref-illustration"/g)||[]).length,illustrations.length);
    for(const art of illustrations)assert.ok(fs.existsSync(path.join(academy,'reference/illustrations',art.asset+'.svg')),'missing illustration '+art.asset);
    assert.equal((html.match(/data-ref-completion/g)||[]).length,ref.steps.length);
    for(const lesson of ref.lessons.filter(x=>x.blocks?.length&&x.firstWin)){
     const section=html.slice(html.indexOf('id="'+lesson.id+'" data-ref-panel'),html.indexOf('id="'+lesson.id+'" data-ref-panel')+html.length);
     if(lesson.recall?.length)assert.ok(section.indexOf('ref-first-win')<section.indexOf('ref-recall')&&section.indexOf('ref-recall')<section.indexOf('data-ex="'),'recall must precede practice');
    }
   }
   assert.deepEqual([...html.matchAll(/data-ex="([^"]+)"/g)].map(m=>m[1]),exercises.map(x=>x.id));
   assert.ok(html.includes('/impressum/')&&html.includes('/privacy/'));
   assert.ok(!html.includes('Mevcut dinleme soruları'));
   assert.ok(!["🇹🇷","🇬🇧","🇩🇪"].some(flag=>html.includes(flag)));
   assert.equal((html.match(/<noscript>/g)||[]).length,1);
   for(const item of ref.audio){
    assert.ok(html.includes('src="'+item.src+'"'));
    assert.equal(sha(path.join(root,item.src.slice(1))),item.sha256);
    if(item.original)assert.equal(item.sha256,manifest.get(item.src.replace('/almanca-akademisi-demo/','')));
    else assert.ok(item.seconds>=30&&item.seconds<=60);
    audioRefs++;uniqueAudio.add(item.src);
   }
   for(const lesson of ref.lessons){if(lesson.pronunciation?.audio){const clip=ref.audio.find(a=>a.id===lesson.pronunciation.audio);for(const word of lesson.pronunciation.words) assert.ok(clip.de.toLocaleLowerCase('de').includes(word.toLocaleLowerCase('de')),lesson.id+' missing pronunciation word '+word);}}
   assert.equal(new Set(exercises.map(x=>x.id)).size,exercises.length);
   continue;
  }
  const content=pilots[unit.id];
  assert.equal(content.objectives.length,3);assert.equal(content.mini.length,5);
  const id=unit.legacy.sourcePrefix;
  const items=unit.legacy.steps.filter(x=>x.type!=='test').map(x=>(x.type==='listening'?quality.scenarios:source.base_lessons).find(i=>i.id===id+'-'+x.id));
  assert.equal((html.match(/<audio controls/g)||[]).length,unit.audioCount);
  assert.equal((html.match(/data-step="[^"]+"/g)||[]).length,unit.steps.length);
  for(const item of items){
   const audio='/almanca-akademisi-demo/'+item.audio_path;
   assert.ok(html.includes('src="'+audio+'"'));
   assert.equal(sha(path.join(root,audio.slice(1))),manifest.get(item.audio_path));
   audioRefs++;uniqueAudio.add(audio);
   for(const question of item.questions||item.objective){assert.ok(html.includes('data-question-id="'+question.id+'" data-answer="'+question.answer_index+'"'));sourceQuestions++;}
  }
 }
}
console.log(`PASS ${pages} static pages, ${links} local resource/route references, ${audioRefs} locale-specific audio references (${uniqueAudio.size} unique), ${sourceQuestions} source question IDs/keys, canonical and hreflang parity, SHA-256 including apartman.mp3.`);

// Same build and stale-output checks, separate test-only catalog and output root.
const fixturePath=path.join(root,'scripts/tests/academy/catalog.json');
const fixture=loadCatalog(fixturePath), synthetic=fixture.available.find(u=>u.data),legacyFixture=fixture.available.find(u=>u.legacy);
assert.ok(!pilot.some(u=>u.id===synthetic.id),'fixture leaked into production catalog');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'academy-fixture-'));
try{
 const args=[path.join(academy,'tools/build.mjs'),'--fixture','--output-dir',temp];
 execFileSync(process.execPath,args,{stdio:'inherit'});
 execFileSync(process.execPath,[...args,'--check'],{stdio:'inherit'});
 // The previous legacy pilot remains fully tested, but its fixture URL is not published.
 assert.ok(!pilot.some(u=>unitRoute(u)===unitRoute(legacyFixture)));
 const sourceItems=[...source.base_lessons,...quality.scenarios].filter(i=>i.id.startsWith('A1-U02-'));
 for(const l of languages){
  const html=fs.readFileSync(path.join(temp,prefix(l).slice(1),unitRoute(legacyFixture),'index.html'),'utf8');
  for(const item of sourceItems){
   assert.ok(html.includes('src="/almanca-akademisi-demo/'+item.audio_path+'"'));
   for(const q of item.questions||item.objective)assert.ok(html.includes('data-question-id="'+q.id+'" data-answer="'+q.answer_index+'"'));
  }
 }
 const u02=pilot.find(u=>u.id==='A1-02').data;
 assert.equal(u02.audio.length,sourceItems.length);
 for(const item of sourceItems){
  const audio=u02.audio.find(a=>a.src==='/almanca-akademisi-demo/'+item.audio_path);
  assert.ok(audio&&audio.original,item.id);assert.equal(audio.de,item.transcript);assert.equal(audio.sha256,manifest.get(item.audio_path));
 }
 const q02=u02.lessons.flatMap(l=>l.exercises).concat(u02.test,u02.reviews.flatMap(r=>r.exercises));
 for(const l of u02.lessons){
  assert.ok(l.blocks.length>=3&&l.blocks.length<=4);
  assert.deepEqual(l.blocks.flatMap(b=>b.exerciseIds),l.exercises.map(q=>q.id));
  for(const b of l.blocks)assert.ok(b.vocab.length<=6,b.id+' exceeds 6 focus items');
 }
 for(const locale of languages)assert.equal(new Set(q02.map(q=>q.feedback[locale])).size,q02.length,'Repeated feedback '+locale);
 assert.equal(u02.testPass,12);assert.equal(u02.test.length,15);
 console.log('PASS A1-02: all five original transcripts/paths/hashes identical; preserved 15 legacy source question keys in isolated fixture; '+q02.length+' questions with unique TR/EN/DE feedback and ordered blocks.');
 const d=synthetic.data;
 for(const l of languages){
  const html=fs.readFileSync(path.join(temp,prefix(l).slice(1),unitRoute(synthetic),'index.html'),'utf8');
  const model=JSON.parse(html.match(/<script type="application\/json" id="ref-model">(.*?)<\/script>/s)[1]);
  assert.equal(d.lessons.length,3);assert.equal(d.project,undefined);assert.equal(d.test.length,12);
  assert.deepEqual(model.completionSteps,['start','middle','end','checkpoint']);assert.equal(model.testPass,9);
  assert.ok(html.includes('max="4"')&&html.includes('data-option-id="yes"')&&html.includes('block-start-begin')&&html.includes('id="start-q"'));
  assert.ok(!html.includes('data-project-draft'));
  assert.equal((html.match(/data-ref-panel="/g)||[]).length,d.steps.length);
  assert.ok(html.includes('name="robots" content="noindex, follow"'));
 }
 const blockless=structuredClone(d);
 for(const lesson of blockless.lessons)for(const field of ['blocks','firstWin','integrationTask','recall'])delete lesson[field];
 const baseline=JSON.parse(fs.readFileSync(path.join(root,'scripts/tests/academy/no-block-assessment-sha256.json'),'utf8'));
 for(const l of languages){
  const html=renderReference(blockless,l);
  assert.equal(crypto.createHash('sha256').update(html).digest('hex'),baseline[l],l+' blockless renderer changed');
  assert.ok(!html.includes('data-ref-block'));
 }
 console.log('PASS blockless synthetic fixture: no block UI; exact Package 4 assessment HTML in TR/EN/DE (Package 3 baseline retained).');
 // A real v1-shaped document (same input fields as the original v1 JSON);
 // reader populates v2 metadata without modifying the v1 source.
 const v1=structuredClone(d);v1.schemaVersion=1;
 for(const field of ['steps','testPass','estimatedHours','aliases','legacyStorageKeys','completionSteps','level','number'])delete v1[field];
 const normalized=normalizeReference(v1);
 assert.deepEqual(normalized.completionSteps,['start','middle','end','test']);
 assert.equal(normalized.testPass,9);
 for(const l of languages)assert.equal(renderReference(v1,l),renderReference(normalized,l));
 console.log('PASS schema v1 reader: identical normalized rendering in TR/EN/DE; v2 fixture: 3 lessons, no project, 12 questions (9 pass), 4 required steps; fixture absent from production catalog.');
}finally{fs.rmSync(temp,{recursive:true,force:true});}

// Full pre-Package-4 snapshot: reverse only explicitly approved changes and
// new assessment metadata, then compare entire content and old P3 baseline.
const protectedData=JSON.parse(fs.readFileSync(path.join(root,'scripts/tests/academy/package3-regression.json'),'utf8'));
const snapshot4=JSON.parse(fs.readFileSync(path.join(root,'scripts/tests/academy/package4-regression.json'),'utf8'));
const ref=JSON.parse(fs.readFileSync(path.join(academy,'reference/a1-u01.json'),'utf8'));
const all=d=>d.lessons.flatMap(l=>l.exercises).concat(d.test,d.reviews.flatMap(r=>r.exercises));
const hashObject=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const actual=all(ref);
assert.equal(actual.length,snapshot4.exerciseCount);
assert.deepEqual(actual.map(q=>q.id),snapshot4.exerciseIds);
const reconstructed=structuredClone(ref),allowed=snapshot4.allowed;
// Package 5 permits presentation metadata only; all teaching data still
// compares against the pre-existing independent content hash.
assert.ok(ref.shortGoal&&ref.lessons.every(l=>l.firstWinIllustration));
const arts=ref.lessons.flatMap(l=>[l.firstWinIllustration,...l.blocks.map(b=>b.illustration)]).filter(Boolean);
assert.equal(arts.length,12);assert.equal(arts.filter(a=>a.alt).length,3);
assert.equal(new Set(arts.map(a=>a.asset)).size,12);
delete reconstructed.shortGoal;
delete reconstructed.turkishReadings;
for(const lesson of reconstructed.lessons){delete lesson.firstWinIllustration;for(const block of lesson.blocks??[])delete block.illustration;}
const bad=structuredClone(ref);bad.lessons[0].firstWinIllustration.asset='../bad';assert.throws(()=>normalizeReference(bad),/local illustration basename/);
const badAlt=structuredClone(ref);badAlt.lessons[0].firstWinIllustration.alt={tr:'Tek dil'};assert.throws(()=>normalizeReference(badAlt),/TR\/EN\/DE/);

const approved={'l03-e08':'Ich bin aus der Türkei.','l04-e08':'Ich verstehe das nicht.','l04-e09':'Bitte sprechen Sie langsamer.','test-11':'Ich kann ein bisschen Deutsch.'};
// Independent review approved six additional translation variants (five items).
const additional={'l04-e08':['Das verstehe ich nicht.'],'l04-e09':['Sprechen Sie bitte langsamer.','Können Sie bitte langsamer sprechen?'],'l06-e06':['Ich lebe in Bonn.'],'r1-04':['Bitte wiederholen Sie das.'],'r7-03':['Ich bin aus Polen.']};
for(const q of all(reconstructed)){
 if(q.options){assert.equal(q.optionIds.length,q.options.length);assert.equal(new Set(q.optionIds).size,q.options.length);assert.deepEqual(q.legacyOptionIds,q.optionIds);}
 assert.ok(q.errorTag);
 delete q.optionIds;delete q.legacyOptionIds;delete q.errorTag;
 if(additional[q.id]){const variants=additional[q.id];assert.equal(q.type,'translate');assert.deepEqual(q.answer.slice(-variants.length),variants);for(const variant of variants)assert.ok(isCorrect(q,variant),q.id+' '+variant);q.answer.splice(-variants.length);}
 if(approved[q.id]){assert.equal(q.answer.at(-1),approved[q.id]);assert.ok(isCorrect(q,approved[q.id]));q.answer.pop();}
 if(q.id==='l05-e03'){assert.ok(q.feedback.tr.includes('Kairo')&&q.feedback.tr.includes('Cairo'));assert.ok(q.feedbackOnCorrect);delete q.feedbackOnCorrect;q.feedback=allowed[q.id].oldFeedback;assert.ok(isCorrect(q,'Kairo')&&isCorrect(q,'Cairo'));}
}
assert.equal(hashObject(reconstructed),snapshot4.sha256,'non-approved content changed');
const oldExercises=all(reconstructed).filter(q=>protectedData.exerciseIds.includes(q.id));
assert.deepEqual(oldExercises.map(q=>q.id),protectedData.exerciseIds);
assert.equal(hashObject(oldExercises),protectedData.exercisesSha256);
assert.equal(hashObject(ref.audio),protectedData.audioSha256);
assert.deepEqual(ref.lessons.map(l=>l.id),protectedData.lessonIds);
assert.equal(hashObject(ref.lessons.map(l=>l.goal)),protectedData.lessonGoalsSha256);
assert.equal(hashObject(Object.fromEntries(Object.entries(reconstructed).filter(([k])=>k!=='lessons'))),protectedData.protectedUnitSha256);
assert.equal(ref.lessons.reduce((n,l)=>n+l.exercises.length,0),57);
assert.equal(ref.lessons.reduce((n,l)=>n+l.blocks.length,0),21);
const choice=synthetic.data.lessons[0].exercises[0];
const migrated=migrateV1({version:1,answers:{'start-q':{value:0,checked:true,correct:true}},completed:['start']},{id:synthetic.id,steps:synthetic.steps,completionSteps:synthetic.steps,owners:{'start-q':'start'},stepKinds:{start:'lesson'},exercises:[choice]},'2026-10-01T12:00:00Z');
assert.equal(migrated.answers['start-q'].value,'yes');assert.equal(choice.optionIds[1],'yes');assert.ok(isCorrect(choice,'yes'));assert.equal(migrated.legacyUnknown['start-q'],true);
assert.ok(!validAnswer(choice,'missing'));assert.ok(!isCorrect({type:'short',answer:['Köln']},'Koln'));
for(const day of [1,3,7])assert.equal(dueDate('2026-10-01T12:00:00',day).getDate(),1+day);
console.log('PASS Package 5: 12 local optional illustrations (9 decorative, 3 localized contextual); presentation metadata isolated from protected content.');
console.log('PASS Package 4 content diff: all 90 IDs/order, full data SHA-256 after reversing only 4 Package 4 + 6 independently reviewed answer appends, Kairo note, and assessment metadata; 87 P3 original questions and all audio metadata also unchanged.');
console.log('PASS stable-option migration after fixture reorder/text edit, accented answer strictness, local calendar dates +1/+3/+7.');

// Pronunciation-only addition: prior full unit content and audio unchanged.
const oldUnitHashes={'a1-u01':'a481ecf781bfc73415013337baa6007752896c984fe7cf522f8c4e0b54df4b43','a1-u02':'0fa9af44bdefa21343e95b4b200b259c4649f1076a3f7fe7c4e76db9ba880228'};
let readings=0;
for(const [name,hash] of Object.entries(oldUnitHashes)){
 const d=JSON.parse(fs.readFileSync(path.join(academy,'reference',name+'.json'),'utf8'));
 const norm=normalizeReference(d);readings+=Object.keys(norm.turkishReadings).length;
 const stripped=structuredClone(d);delete stripped.turkishReadings;assert.equal(hashObject(stripped),hash,name+' protected content changed');
 const invalid=structuredClone(d);delete invalid.turkishReadings[Object.keys(invalid.turkishReadings)[0]];assert.throws(()=>normalizeReference(invalid),/must cover/);
 const a2=structuredClone(d);a2.id='A2-99';assert.ok(renderReference(a2,'tr').includes('data-pronunciation-toggle data-default="off"'));assert.ok(renderReference(a2,'tr').includes('data-tr-reading hidden'));
 const b1=structuredClone(d);b1.id='B1-99';b1.turkishReadings=Object.fromEntries(Object.entries(b1.turkishReadings).slice(0,1));assert.ok(renderReference(b1,'tr').includes('data-pronunciation-toggle data-default="off"'));
}
for(const l of languages){
 const g=fs.readFileSync(path.join(root,prefix(l).slice(1),'telaffuz/index.html'),'utf8');
 assert.ok(g.includes('id="ch1"')&&g.includes('id="ch2"')&&g.includes('class="ref-mouth-diagram"'));
 assert.equal(g.includes('class="ref-approx"'),l==='tr');
 assert.equal((g.match(/class="ref-mouth-diagram"/g)||[]).length,2);
 assert.ok(g.includes('name="robots" content="noindex, follow"'));
}
console.log('PASS pronunciation: '+readings+' unique authored reading entries, full A1/A2 coverage, B1 selective, default on/off, no answer hints in practice/test, original A1-01/02 JSON hashes after removing display-only field, guide TR/EN/DE.');
