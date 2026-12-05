import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {createRepository} from './repository.mjs';
import {openLocalTestDB,applyLocalMigrations} from './local-test-binding.mjs';
import {importV31Fixture} from './fixture-v31-import.mjs';
import {buildStaticFixture,formatCoverage,formatContract,selectCategoryLatest} from './static-v31.mjs';
import {auditArtifact,sha256} from './artifact-guard.mjs';
const bi=(tr,de)=>({tr,de});
const sample={
  categories:[{id:'gundem',tr:'Gündem',de:'Aktuell',number:'01',bg:'#D9E5F0',text:'#102A43',contrast:11.45,subs:[{id:'news/de',tr:'Almanya',de:'Deutschland',activation:'core'}]}],
  formats:{feature:bi('Dosya','Beitrag'),quiz:bi('Quiz','Quiz')},geo:{de:bi('Almanya','Deutschland')},
  series:[{id:'brief',title:bi('Kısa','Kurz'),description:bi('Deneme','Test')}],
  stories:[{id:'synthetic-article',category:'gundem',sub:'news/de',format:'feature',geo:'de',art:'fixture-image',title:bi('Başlık <test>','Titel'),teaser:bi('Örnek','Beispiel'),blocks:[{heading:bi('İçerik','Inhalt'),text:bi('Metin <script>bad()</script>','Text')}],series:'brief',minutes:2,prototype:true},
  {id:'synthetic-quiz',category:'gundem',sub:'news/de',format:'quiz',geo:'de',art:'fixture-image',title:bi('Test','Quiz'),teaser:bi('Örnek','Beispiel'),blocks:[],series:'brief',minutes:2,prototype:true,questions:[{q:bi('Soru','Frage'),options:[{id:'a',text:bi('A','A')},{id:'b',text:bi('B','B')}],correct:'b',explanation:bi('Açıklama','Erklärung')}]}]
};
const template='<meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="connect-src \'none\'"><style>body{color:black}</style><script id="art" type="application/json">{"fixture-image":"data:image/png;base64,AAAA"}</script><!-- Bundled font licence: synthetic test -->';
async function fixture(t){
  const {database,binding}=openLocalTestDB();applyLocalMigrations(database);
  t.after(()=>database.close());await importV31Fixture(binding,sample);
  return createRepository(binding).readFixtureV31Preview();
}
async function temporary(t){const path=await mkdtemp(join(tmpdir(),'pm-guard-test-'));t.after(()=>rm(path,{recursive:true,force:true}));return path;}
async function file(root,path,content){const p=join(root,path);await mkdir(dirname(p),{recursive:true});await writeFile(p,content);return {path,sha256:sha256(content),fixture:true};}
const previewPage='<html lang="tr" data-pm-fixture="1"><meta name="robots" content="noindex,nofollow"><h1>Synthetic</h1></html>';
const publicPage=(locale,path,alt)=>'<html lang="'+locale+'"><head><link rel="canonical" href="https://almanyapusulasi.de'+path+'"><link rel="alternate" hreflang="'+locale+'" href="https://almanyapusulasi.de'+path+'"><link rel="alternate" hreflang="'+(locale==='tr'?'de':'tr')+'" href="https://almanyapusulasi.de'+alt+'"></head><h1>Synthetic QA</h1></html>';
async function publicPair(t,{tr=publicPage('tr','/pusulamix/','/de/pusulamix/'),de=publicPage('de','/de/pusulamix/','/pusulamix/')}={}){
  const root=await temporary(t);const files=[await file(root,'pusulamix/index.html',tr),await file(root,'de/pusulamix/index.html',de)].map(x=>({...x,fixture:false,visibility:'public'}));
  return {root,allowlist:{purpose:'verified-public-release',releaseId:'synthetic-qa',repoSha:'a'.repeat(40),indexable:true,files}};
}
test('16 format contracts, 8 fixture format modes, other eight held',()=>{assert.equal(formatCoverage().length,16);assert.equal(formatCoverage().filter(x=>x.implemented).length,8);assert.equal(formatContract('personality').shell,'play');assert.equal(formatContract('interview').implemented,false);assert.throws(()=>formatContract('constructor'),/unknown format/);});
test('static HTML design, native routes, locale pairs, utilities and escaped content',async t=>{
  const s=await fixture(t);const r=await buildStaticFixture(s,template);t.after(()=>rm(r.parent,{recursive:true,force:true}));
  assert.equal(r.pages.length,14);assert.equal(r.audit.pages,14);assert.equal(r.audit.assets,3);
  const a=await readFile(join(r.output,'pusulamix/yazi/synthetic-article/index.html'),'utf8'),q=await readFile(join(r.output,'pusulamix/yazi/synthetic-quiz/index.html'),'utf8');
  assert(a.includes('Metin &lt;script&gt;bad()&lt;/script&gt;'));assert(!a.includes('<script>bad()'));
  assert(a.includes('href="/de/pusulamix/artikel/synthetic-article/"'));
  assert(a.includes('href="/pusulamix/"'));assert(!a.includes('id="data"'));
  assert(q.includes('data-quiz-kind="scored"'));assert(q.includes('data-revision="1"'));assert(q.includes('data-correct="b"'));
  assert(q.includes('data-format-contract="quiz"'));assert(q.includes('Cevap ve açıklama'));
  assert(r.pages.every(p=>p.fixture&&!p.indexable&&r.pages.some(other=>other.path===p.alternate&&other.alternate===p.path)));
});
test('fixture builder rejects collisions, malformed layout, held format',async t=>{
  const s=await fixture(t);await assert.rejects(buildStaticFixture(s,template,{occupied:['/pusulamix/yazi/synthetic-article']}),/legacy route collision/);
  await assert.rejects(buildStaticFixture(s,template,{layout:{hero:'unknown',sides:[],digest:[],discover:[]}}),/unknown editorial slot/);
  const held=structuredClone(s);held.stories.filter(r=>r.story_id==='synthetic-article').forEach(r=>r.format_id='interview');
  await assert.rejects(buildStaticFixture(held,template),/story labels|format renderer held/);
});
test('guard accepts only exact private fixture package, verifies digest',async t=>{
  const root=await temporary(t),f=await file(root,'pusulamix/index.html',previewPage),a={purpose:'private-fixture',files:[f]};
  assert.equal((await auditArtifact(root,a)).pages,1);await writeFile(join(root,f.path),previewPage+'changed');await assert.rejects(auditArtifact(root,a),/digest mismatch/);
});
test('guard denies unlisted extra HTML, database, dotfile and empty directories',async t=>{
  const root=await temporary(t),f=await file(root,'pusulamix/index.html',previewPage),a={purpose:'private-fixture',files:[f]};
  for(const path of ['pusulamix/yazi/extra/index.html','pusulamix/private.sqlite','pusulamix/.env','scripts/private.json']){
    await file(root,path,'synthetic');await assert.rejects(auditArtifact(root,a),/unapproved|differs/);
    const top=path.startsWith('scripts/')?'scripts':path.startsWith('pusulamix/yazi/')?'pusulamix/yazi':path;await rm(join(root,top),{recursive:true,force:true});
  }
  await mkdir(join(root,'pusulamix/empty'));await assert.rejects(auditArtifact(root,a),/unapproved directory/);
});
test('guard denies traversal, duplicate paths, unapproved locale, private extensions',async t=>{
  const root=await temporary(t),f=await file(root,'pusulamix/index.html',previewPage);
  for(const path of ['../pusulamix/index.html','en/pusulamix/index.html','pusulamix/draft/index.html','pusulamix/assets/secret.json','pusulamix/assets/database.sqlite','pusulamix/%2e%2e/index.html'])
    await assert.rejects(auditArtifact(root,{purpose:'private-fixture',files:[{...f,path}]}),/unapproved allowlist path/);
  await assert.rejects(auditArtifact(root,{purpose:'private-fixture',files:[f,f]}),/duplicate/);
});
test('guard denies symlink even with listed hash',async t=>{
  const root=await temporary(t),f=await file(root,'pusulamix/index.html',previewPage);
  const target=join(root,'pusulamix/assets');await mkdir(target);await symlink(join(root,f.path),join(target,'copy.js'));
  await assert.rejects(auditArtifact(root,{purpose:'private-fixture',files:[f,{...f,path:'pusulamix/assets/copy.js'}]}),/symlink/);
});
test('fixture purpose fails public audit by default or on relabel',async t=>{
  const {root,allowlist}=await publicPair(t,{tr:previewPage});
  await assert.rejects(auditArtifact(root,allowlist),/wrong allowlist purpose/);
  await assert.rejects(auditArtifact(root,allowlist,{purpose:'verified-public-release'}),/private fixture leakage/);
  await assert.rejects(auditArtifact(root,{...allowlist,files:allowlist.files.map(x=>({...x,fixture:true}))},{purpose:'verified-public-release'}),/fixture visibility/);
});
test('synthetic public structural pair passes independent allowlist, not authorization',async t=>{
  const {root,allowlist}=await publicPair(t);
  assert.equal((await auditArtifact(root,allowlist,{purpose:'verified-public-release'})).pages,2);
  await assert.rejects(auditArtifact(root,{...allowlist,files:[allowlist.files[0]]},{purpose:'verified-public-release'}),/public home pair/);
});
test('guard rejects bad canonical, raw data island and private references despite matching hashes',async t=>{
  const base=publicPage('tr','/pusulamix/','/de/pusulamix/');
  for(const [html,reason] of [[base.replace('href="https://almanyapusulasi.de/pusulamix/"','href="https://almanyapusulasi.de/"'),/canonical/],[base+'<script id="data" type="application/json">{}</script>',/raw data island/],[base+'<a href="/scripts/secret.json">x</a>',/private reference/]]){
    const {root,allowlist}=await publicPair(t,{tr:html});await assert.rejects(auditArtifact(root,allowlist,{purpose:'verified-public-release'}),reason);
  }
});
test('guard rejects duplicate canonical and extra EN alternate, and comment-only metadata',async t=>{
  const base=publicPage('tr','/pusulamix/','/de/pusulamix/');
  for(const html of [
    base.replace('</head>','<link rel="canonical" href="https://almanyapusulasi.de/pusulamix/"></head>'),
    base.replace('</head>','<link rel="alternate" hreflang="en" href="https://almanyapusulasi.de/en/pusulamix/"></head>'),
    base.replace('<head>','<head><!--').replace('</head>','--></head>')
  ]){const {root,allowlist}=await publicPair(t,{tr:html});await assert.rejects(auditArtifact(root,allowlist,{purpose:'verified-public-release'}),/canonical/);}
});

test('latest category selection is timestamp-descending, stable and at most ten',()=>{
  const stories=Array.from({length:13},(_,i)=>({id:'s-'+String(i).padStart(2,'0'),category:'gundem'})).concat({id:'foreign',category:'other'});
  const dates=new Map(stories.map(s=>[s.id,s.id==='foreign'?9999:Number(s.id.slice(2))]));
  dates.set('s-11',12);
  const latest=selectCategoryLatest(stories,'gundem',dates);
  assert.deepEqual(latest.map(x=>x.id),['s-11','s-12','s-10','s-09','s-08','s-07','s-06','s-05','s-04','s-03']);
  assert.equal(stories[0].id,'s-00');assert.deepEqual(selectCategoryLatest(stories,'empty',dates),[]);
  assert.deepEqual(selectCategoryLatest(stories,'other',dates).map(s=>s.id),['foreign']);
  assert.throws(()=>selectCategoryLatest(stories,'gundem',new Map()),/missing category order timestamp/);
  assert.throws(()=>selectCategoryLatest([...stories,stories[0]],'gundem',dates),/duplicate/);
});
test('category only, exact ten newest native links, locale parity and zero/one control behavior',async t=>{
  const {database,binding}=openLocalTestDB();applyLocalMigrations(database);t.after(()=>database.close());
  const data=structuredClone(sample);
  for(const [id,n] of [['other','02'],['empty','03']])data.categories.push({...structuredClone(data.categories[0]),id,number:n,tr:id,de:id,subs:[{...structuredClone(data.categories[0].subs[0]),id:id+'/de'}]});
  data.stories=Array.from({length:13},(_,i)=>({...structuredClone(sample.stories[0]),id:'s-'+String(i).padStart(2,'0')})).concat({...structuredClone(sample.stories[0]),id:'single',category:'other',sub:'other/de'});
  await importV31Fixture(binding,data);const snapshot=await createRepository(binding).readFixtureV31Preview();
  // Synthetic authoritative creation timestamps, not fabricated publication dates.
  for(const row of snapshot.stories){assert.equal(row.created_at,0);row.created_at=row.story_id==='single'?9999:Number(row.story_id.slice(2));}
  const r=await buildStaticFixture(snapshot,template);t.after(()=>rm(r.parent,{recursive:true,force:true}));
  const read=path=>readFile(join(r.output,path,'index.html'),'utf8');
  for(const [lang,prefix,catPath,storyPath] of [['tr','','kategori','yazi'],['de','de/','rubrik','artikel']]){
    const html=await read(prefix+'pusulamix/'+catPath+'/gundem'),slides=[...html.matchAll(/data-slider-slide data-slide-index="(\d+)" data-slide-story="([^"]+)" href="([^"]+)"/g)];
    assert.equal(slides.length,10);
    assert.deepEqual(slides.map(m=>m[2]),Array.from({length:10},(_,i)=>'s-'+String(12-i).padStart(2,'0')));
    assert(slides.every((m,i)=>Number(m[1])===i&&m[3]==='/'+prefix+'pusulamix/'+storyPath+'/'+m[2]+'/'));
    assert.equal([...html.matchAll(/data-slider-go="\d+"/g)].length,10);
    assert(html.includes('data-slider-pause'));assert(html.indexOf('data-category-slider')<html.indexOf('class="filter-panel"'));
    assert.equal([...html.matchAll(/data-card data-story=/g)].length,13);
    const single=await read(prefix+'pusulamix/'+catPath+'/other');assert.equal([...single.matchAll(/data-slider-slide data-slide-index=/g)].length,1);assert(!single.includes('data-slider-next'));
    const empty=await read(prefix+'pusulamix/'+catPath+'/empty');assert(!empty.includes('data-category-slider'));
    const home=await read(prefix+'pusulamix');assert(!home.includes('data-category-slider'));
    const series=await read(prefix+'pusulamix/'+(lang==='tr'?'seri':'serie')+'/brief');assert(!series.includes('data-category-slider'));
  }
  snapshot.stories.find(row=>row.locale==='de').created_at+=1;
  await assert.rejects(buildStaticFixture(snapshot,template),/fixture time locale mismatch/);
});
