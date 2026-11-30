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
 for(const route of ['',...levels.filter(x=>x.available).map(x=>x.id+'/'),...pilot.map(unitRoute)]){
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
   const ref=unit.data, exercises=[...ref.lessons.flatMap(s=>s.exercises),...ref.test,...ref.reviews.flatMap(r=>r.exercises)];
   assert.equal((html.match(/<audio controls/g)||[]).length,ref.audio.length);
   assert.equal((html.match(/data-ref-panel="/g)||[]).length,ref.steps.length);
   assert.equal((html.match(/data-ex="/g)||[]).length,exercises.length);
   const model=JSON.parse(html.match(/<script type="application\/json" id="ref-model">(.*?)<\/script>/s)[1]);
   assert.deepEqual(model.completionSteps,unit.steps);assert.equal(model.testPass,ref.testPass);
   assert.deepEqual(model.exercises.map(x=>x.id),exercises.map(x=>x.id));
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
const fixture=loadCatalog(fixturePath), synthetic=fixture.available[0];
assert.ok(!pilot.some(u=>u.id===synthetic.id),'fixture leaked into production catalog');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'academy-fixture-'));
try{
 const args=[path.join(academy,'tools/build.mjs'),'--fixture','--output-dir',temp];
 execFileSync(process.execPath,args,{stdio:'inherit'});
 execFileSync(process.execPath,[...args,'--check'],{stdio:'inherit'});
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
 const baseline=JSON.parse(fs.readFileSync(path.join(root,'scripts/tests/academy/no-block-render-sha256.json'),'utf8'));
 for(const l of languages){
  const html=renderReference(blockless,l);
  assert.equal(crypto.createHash('sha256').update(html).digest('hex'),baseline[l],l+' blockless renderer changed');
  assert.ok(!html.includes('data-ref-block'));
 }
 console.log('PASS blockless synthetic fixture: exact pre-Package-3 HTML SHA-256 in TR/EN/DE.');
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

// Reference U01 immutable pre-Package-3 snapshot. The old question objects
// include IDs, order, answers, options, translations and feedback.
const protectedData=JSON.parse(fs.readFileSync(path.join(root,'scripts/tests/academy/package3-regression.json'),'utf8'));
const ref=JSON.parse(fs.readFileSync(path.join(academy,'reference/a1-u01.json'),'utf8'));
const oldIds=new Set(protectedData.exerciseIds);
const oldExercises=ref.lessons.flatMap(l=>l.exercises).concat(ref.test,ref.reviews.flatMap(r=>r.exercises)).filter(q=>oldIds.has(q.id));
const hashObject=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
assert.deepEqual(oldExercises.map(q=>q.id),protectedData.exerciseIds);
assert.equal(hashObject(oldExercises),protectedData.exercisesSha256);
assert.equal(hashObject(ref.audio),protectedData.audioSha256);
assert.deepEqual(ref.lessons.map(l=>l.id),protectedData.lessonIds);
assert.equal(hashObject(ref.lessons.map(l=>l.goal)),protectedData.lessonGoalsSha256);
assert.equal(hashObject(Object.fromEntries(Object.entries(ref).filter(([k])=>k!=='lessons'))),protectedData.protectedUnitSha256);
assert.equal(ref.lessons.reduce((n,l)=>n+l.exercises.length,0),57);
assert.equal(ref.lessons.reduce((n,l)=>n+l.blocks.length,0),21);
console.log('PASS Package 3: 87 old exercise objects/order, audio metadata, lesson ordering/goals and all other unit fields unchanged; 57 lesson exercises in 21 blocks.');
