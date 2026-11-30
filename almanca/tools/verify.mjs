// Offline source, link and generated-page regression checks.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {referenceData as ref} from '../reference/render.mjs';
import {catalogA1,languages,levels,genreOverrides,pilots,ui} from '../content.mjs';
const academy=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const root=path.dirname(academy);
const origin='https://almanyapusulasi.de';
const source=JSON.parse(fs.readFileSync(path.join(root,'almanca-akademisi-demo/dinleme-v15-kaynak.json'),'utf8'));
const quality=JSON.parse(fs.readFileSync(path.join(root,'almanca-akademisi-demo/dinleme-v17-kalite.json'),'utf8'));
const manifest=new Map(JSON.parse(fs.readFileSync(path.join(root,'almanca-akademisi-demo/MP3_SHA256.json'),'utf8')).map(x=>[x.file,x.sha256]));
const tracked=new Set(execFileSync('git',['ls-files'],{cwd:root,encoding:'utf8'}).trim().split('\n'));
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
assert.equal(sha(path.join(root,'gunluk-almanca/apartman.mp3')),'47b5664ad16d056a56c453699b73a271363ee51d8a72b13d7735660a2a3cbd9e');
assert.deepEqual(levels.map(x=>x.total),[12,12,15,15]);
assert.equal(catalogA1.length,12);assert.equal(catalogA1.filter(x=>x.available).length,2);
assert.equal(genreOverrides['A1-U03-COMM'],'Telefongespräch');
assert.equal(quality.scenarios.find(x=>x.id==='A1-U03-COMM').genre,'telefon görüşmesi');
for(const [k,v] of Object.entries(ui))for(const l of languages)assert.ok(v[l],k+' '+l);
execFileSync(process.execPath,[path.join(academy,'tools/build.mjs'),'--check'],{stdio:'inherit'});
const prefix=l=>(l==='tr'?'/':'/'+l+'/')+'almanca/';
const pilot=catalogA1.filter(x=>x.available);
let pages=0,links=0,audioRefs=0,sourceQuestions=0;
function existsRoute(url){
 const name=decodeURIComponent(url.pathname).slice(1);
 const target=url.pathname.endsWith('/')?name+'index.html':name;
 return fs.existsSync(path.join(root,target))||tracked.has(target);
}
for(const l of languages){
 for(const route of ['', 'a1/',...pilot.map(x=>'a1/'+x.slug+'/')]){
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
  const unit=pilot.find(x=>route.endsWith(x.slug+'/'));
  if(!unit)continue;
  if(unit.id===ref.id){
   assert.equal((html.match(/<audio controls/g)||[]).length,10);
   assert.equal((html.match(/data-ref-panel="/g)||[]).length,10);
   assert.equal((html.match(/data-ex="/g)||[]).length,87);
   assert.ok(html.includes('/impressum/')&&html.includes('/privacy/'));
   assert.ok(!html.includes('Mevcut dinleme soruları'));
   assert.ok(!["🇹🇷","🇬🇧","🇩🇪"].some(flag=>html.includes(flag)));
   assert.equal((html.match(/<noscript>/g)||[]).length,1);
   for(const item of ref.audio){
    assert.ok(html.includes('src="'+item.src+'"'));
    assert.equal(sha(path.join(root,item.src.slice(1))),item.sha256);
    if(item.original)assert.equal(item.sha256,manifest.get(item.src.replace('/almanca-akademisi-demo/','')));
    else assert.ok(item.seconds>=30&&item.seconds<=60);
    audioRefs++;
   }
   for(const lesson of ref.lessons){assert.equal(lesson.checklist.length,3);assert.ok(lesson.explanation&&lesson.why&&lesson.pitfalls&&lesson.culture&&lesson.pronunciation);assert.equal(lesson.exercises.length,9);const clip=ref.audio.find(a=>a.id===lesson.pronunciation.audio);for(const word of lesson.pronunciation.words) assert.ok(clip.de.toLocaleLowerCase('de').includes(word.toLocaleLowerCase('de')),lesson.id+' missing pronunciation word '+word);}
   assert.equal(ref.lessons.length,6);assert.equal(ref.test.length,18);assert.deepEqual(ref.reviews.map(r=>[r.day,r.exercises.length]),[[1,5],[3,5],[7,5]]);
   const ids=[...ref.lessons.flatMap(s=>s.exercises),...ref.test,...ref.reviews.flatMap(r=>r.exercises)].map(x=>x.id);
   assert.equal(new Set(ids).size,87);
   assert.ok(ref.lessons.reduce((n,s)=>n+s.vocab.length,0)>=60&&ref.lessons.reduce((n,s)=>n+s.vocab.length,0)<=80);
   continue;
  }
  const content=pilots[unit.id];
  assert.equal(content.objectives.length,3);assert.equal(content.mini.length,5);
  const id='A1-U'+unit.number;
  const items=['D01','D02','D03','D04'].map(x=>source.base_lessons.find(i=>i.id===id+'-'+x));
  items.push(quality.scenarios.find(i=>i.id===id+'-COMM'));
  assert.equal((html.match(/<audio controls/g)||[]).length,5);
  assert.equal((html.match(/data-step="[^"]+"/g)||[]).length,6);
  for(const item of items){
   const audio='/almanca-akademisi-demo/'+item.audio_path;
   assert.ok(html.includes('src="'+audio+'"'));
   assert.equal(sha(path.join(root,audio.slice(1))),manifest.get(item.audio_path));
   audioRefs++;
   for(const question of item.questions||item.objective){assert.ok(html.includes('data-question-id="'+question.id+'" data-answer="'+question.answer_index+'"'));sourceQuestions++;}
  }
 }
}
console.log(`PASS ${pages} static pages, ${links} local resource/route references, ${audioRefs} locale-specific audio references (15 unique), ${sourceQuestions} source question IDs/keys, canonical and hreflang parity, SHA-256 including apartman.mp3.`);
