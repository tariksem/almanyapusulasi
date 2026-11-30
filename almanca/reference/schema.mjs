// Schema normalization is independent of the static renderer and browser storage.
import assert from 'node:assert/strict';
const locales=['tr','en','de'];
const safeId=/^[a-z][a-z0-9-]*$/;
const local=(v,name)=>assert.ok(typeof v==='string'&&v.length||v&&locales.every(l=>typeof v[l]==='string'&&v[l].length),name+' must contain text (TR/EN/DE or a shared string)');
const integer=(v,name,min=0)=>assert.ok(Number.isInteger(v)&&v>=min,name+' must be an integer >= '+min);
const unique=(items,name)=>assert.equal(new Set(items).size,items.length,'duplicate '+name);
const list=(v,name)=>{assert.ok(Array.isArray(v),name+' must be an array');return v;};
const illustration=(v,name)=>{
 assert.ok(v&&typeof v==='object'&&!Array.isArray(v),name+' must be an object');
 assert.match(v.asset,safeId,name+' must use a local illustration basename');
 if(v.alt!==undefined){assert.ok(v.alt&&typeof v.alt==='object',name+' alt must be localized');local(v.alt,name+' alt');}
};
const stepKinds=new Set(['lesson','project','test','review','errors']);
export function normalizeReference(input){
 assert.ok([1,2].includes(input.schemaVersion),'Unsupported reference schema');
 const d=structuredClone(input);
 const unitId=/^([A-Z][0-9]+)-(\d+)$/.exec(d.id);
 assert.ok(unitId,'Invalid unit ID: '+d.id);
 const lessons=list(d.lessons,'lessons');
 assert.ok(lessons.length,'At least one lesson is required');
 d.audio??=[];d.reviews??=[];d.grammarTopics??=[];
 const v1=d.schemaVersion===1;
 // These are the original v1 template defaults, used only when reading old
 // documents; v2 explicitly stores durations, pass score and legacy aliases.
 if(v1){
  const complete=[...lessons.map(x=>({id:x.id,type:'lesson'})),...(d.project?[{id:'project',type:'project',minutes:20}]:[]),{id:'test',type:'test',minutes:20}];
  d.steps=[...complete,...(d.reviews.length?[{id:'review',type:'review'}]:[]),{id:'errors',type:'errors'}];
  d.testPass=Math.ceil(d.test.length*0.75);
  const minutes=lessons.reduce((n,x)=>n+x.minutes,0)+complete.filter(x=>x.type!=='lesson').reduce((n,x)=>n+x.minutes,0);
  const max=Math.ceil(minutes/60);
  d.estimatedHours={min:Math.max(1,max-1),max};
  // Legacy V18 links had these five fragment names in schema v1.
  d.aliases=Object.fromEntries(Object.entries({d01:lessons[0]?.id,d02:lessons[1]?.id,d03:lessons[2]?.id,comm:lessons[3]?.id,d04:lessons.at(-1)?.id}).filter(([,id])=>id));
  d.legacyStorageKeys=['AP-V18-'+d.id+'-progress',...['response','objective'].map(s=>'AP-V16-'+unitId[1]+'-U'+unitId[2]+'-COMM-'+s)];
 }
 d.level=unitId[1];d.number=unitId[2];
 local(d.title,'title');local(d.goal,'goal');
 if(d.shortGoal!==undefined)local(d.shortGoal,'shortGoal');
 const steps=list(d.steps,'steps');
 unique(steps.map(s=>s.id),'step IDs');
 for(const s of steps){assert.match(s.id,safeId,'step ID');assert.ok(stepKinds.has(s.type),'unknown step type '+s.type);if(s.title)local(s.title,'step title');if(s.type==='project'||s.type==='test')integer(s.minutes,s.id+' minutes',1);}
 unique(lessons.map(x=>x.id),'lesson IDs');
 assert.deepEqual(steps.filter(s=>s.type==='lesson').map(s=>s.id).sort(),lessons.map(x=>x.id).sort(),'each lesson needs exactly one matching step');
 for(const kind of ['project','test','review','errors'])assert.ok(steps.filter(s=>s.type===kind).length<=1,'duplicate '+kind+' step');
 assert.equal(steps.some(s=>s.type==='project'),!!d.project,'project data/step mismatch');
 assert.ok(steps.some(s=>s.type==='test'),'test step required');
 assert.equal(steps.some(s=>s.type==='review'),d.reviews.length>0,'review data/step mismatch');
 // Notebook is retained for every unit so incorrect answers remain accessible.
 assert.ok(steps.some(s=>s.type==='errors'),'errors step required');
 const completionSteps=steps.filter(s=>['lesson','project','test'].includes(s.type)).map(s=>s.id);
 assert.ok(steps.slice(0,completionSteps.length).every((s,i)=>s.id===completionSteps[i]),'auxiliary steps must follow required steps');
 assert.ok(steps[0].type==='lesson','first step must be a lesson');
 integer(d.testPass,'testPass',1);assert.ok(d.testPass<=list(d.test,'test').length,'testPass exceeds test length');
 integer(d.estimatedHours?.min,'estimatedHours.min',1);integer(d.estimatedHours?.max,'estimatedHours.max',d.estimatedHours.min);
 const audioIds=d.audio.map(a=>a.id);unique(audioIds,'audio IDs');
 const exerciseIds=[];
 function validateExercises(exercises){
  for(const x of list(exercises,'exercises')){
   assert.match(x.id,safeId);exerciseIds.push(x.id);local(x.prompt,x.id+' prompt');local(x.feedback,x.id+' feedback');
   if(x.audio)assert.ok(audioIds.includes(x.audio),x.id+' unknown audio');
   if(x.options&&!x.optionIds)x.optionIds=x.options.map((_,i)=>'opt-'+String(i+1).padStart(2,'0'));
   if(x.optionIds!==undefined){assert.equal(list(x.optionIds,'optionIds').length,list(x.options,'options').length,x.id+' optionIds length');unique(x.optionIds,x.id+' optionIds');x.optionIds.forEach(id=>assert.match(id,safeId));
    x.legacyOptionIds??=[...x.optionIds];list(x.legacyOptionIds,'legacyOptionIds');unique(x.legacyOptionIds,x.id+' legacyOptionIds');x.legacyOptionIds.forEach(id=>assert.match(id,safeId));
   }
   if(x.errorTag!==undefined)assert.match(x.errorTag,safeId);
   if(x.feedbackOnCorrect!==undefined)assert.equal(typeof x.feedbackOnCorrect,'boolean');
  }
 }
 for(const lesson of lessons){
  integer(lesson.minutes,lesson.id+' minutes',1);local(lesson.title,'lesson title');local(lesson.goal,'lesson goal');
  validateExercises(lesson.exercises);
  for(const id of [...list(lesson.audio,'lesson audio'),lesson.example,lesson.pronunciation?.audio].filter(Boolean))assert.ok(audioIds.includes(id),lesson.id+' unknown audio '+id);
  if(lesson.firstWin!==undefined)local(lesson.firstWin,'firstWin');
  if(lesson.firstWinMeaning!==undefined)local(lesson.firstWinMeaning,'firstWinMeaning');
  if(lesson.firstWinIllustration!==undefined){illustration(lesson.firstWinIllustration,'firstWinIllustration');assert.ok(lesson.firstWin,'illustration needs a firstWin');}
  if(lesson.integrationTask!==undefined)local(lesson.integrationTask,'integrationTask');
  if(lesson.recall!==undefined)list(lesson.recall,'recall').forEach(x=>local(x,'recall item'));
  if(lesson.blocks!==undefined){
   const blocks=list(lesson.blocks,'blocks');unique(blocks.map(b=>b.id),'block IDs');
   for(const b of blocks){
    assert.match(b.id,safeId);local(b.goal,'block goal');integer(b.minutes,'block minutes',1);
    if(b.title!==undefined)local(b.title,'block title');
    if(b.exampleMeaning!==undefined)local(b.exampleMeaning,'block example meaning');
    if(b.illustration!==undefined)illustration(b.illustration,'block illustration');
    if(b.audioIds!==undefined)for(const id of list(b.audioIds,'block audioIds'))assert.ok(lesson.audio.includes(id),'audio not owned by lesson '+id);
    if(b.extraIndices!==undefined)for(const n of list(b.extraIndices,'block extraIndices')){integer(n,'extra index');assert.ok(n<(lesson.extra??[]).length,'unknown extra index');}
    for(const v of list(b.vocab,'block vocab'))local(v,'block vocabulary');
    local(b.example,'block example');local(b.rule,'block rule');
    for(const id of list(b.exerciseIds,'block exerciseIds'))assert.ok(lesson.exercises.some(x=>x.id===id),'unknown block exercise '+id);
   }
   // Full pedagogical blocks (with titles) must partition the existing exercise order.
   if(blocks.some(b=>b.title!==undefined)){
    assert.ok(blocks.every(b=>b.title!==undefined),'all authored blocks need titles');
    assert.deepEqual(blocks.flatMap(b=>b.exerciseIds),lesson.exercises.map(q=>q.id),'blocks must cover exercises once, in source order');
    assert.equal(blocks.reduce((n,b)=>n+b.minutes,0),lesson.minutes,'block minutes must sum to lesson minutes');
    assert.ok(blocks.every(b=>b.vocab.length<=6),'max six focus items per block');
    if(blocks.some(b=>b.audioIds!==undefined))assert.deepEqual(blocks.flatMap(b=>b.audioIds??[]).sort(),[...lesson.audio].sort(),'block audio must cover lesson audio once');
    const extras=blocks.flatMap(b=>b.extraIndices??[]);unique(extras,'block extra index');
   }
  }
  if(lesson.referenceNote!==undefined)local(lesson.referenceNote,'reference note');
  if(lesson.referenceGroups!==undefined){
   const words=[];
   for(const g of list(lesson.referenceGroups,'reference groups')){local(g.title,'reference group title');for(const word of list(g.words,'reference words')){assert.ok(lesson.vocab.some(v=>v.de===word),'unknown reference word '+word);words.push(word);}}
   unique(words,'reference word');
  }
 }
 // Optional display-only Turkish approximation map, keyed by the exact German
 // first-win or vocabulary label. Never used in scoring or source audio.
 if(d.turkishReadings!==undefined){
  const readings=d.turkishReadings;
  assert.ok(readings&&typeof readings==='object'&&!Array.isArray(readings),'turkishReadings must be a map');
  const german=v=>typeof v==='string'?v:v.de;
  const labels=new Set(lessons.flatMap(l=>[l.firstWin,...l.vocab.map(v=>v.de),...(l.blocks??[]).flatMap(b=>b.vocab)].filter(Boolean).map(german)));
  for(const [key,reading] of Object.entries(readings)){
   assert.ok(labels.has(key),'unknown Turkish reading label: '+key);
   assert.ok(typeof reading==='string'&&reading.trim()&&reading.length<=240&&!/[<>\r\n]/.test(reading),'invalid Turkish reading: '+key);
   assert.ok(!/\(ch[^)]*\)/.test(reading.replaceAll('(ch₁)','').replaceAll('(ch₂)','')),'unknown ch marker: '+key);
  }
  if(['A1','A2'].includes(d.level))assert.deepEqual(Object.keys(readings).sort(),[...labels].sort(),'A1/A2 Turkish reading map must cover all first-win and vocabulary labels');
 }
 validateExercises(d.test);
 for(const r of d.reviews){integer(r.day,'review day',1);validateExercises(r.exercises);}
 unique(d.reviews.map(r=>r.day),'review day');unique(exerciseIds,'exercise IDs');
 d.aliases??={};d.legacyStorageKeys??=[];
 for(const [alias,id] of Object.entries(d.aliases)){assert.match(alias,safeId);assert.ok(steps.some(s=>s.id===id),'unknown alias target '+id);}
 assert.ok(Array.isArray(d.legacyStorageKeys)&&d.legacyStorageKeys.every(k=>typeof k==='string'));
 return {...d,schemaVersion:2,completionSteps};
}
