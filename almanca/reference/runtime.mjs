// Reference-unit interaction. State is local, isolated from V15/V16/V18.
import {isOpen,answerText,validAnswer,isCorrect,freshState,migrateV1,dueDate,percent} from './assessment.mjs';
const model=JSON.parse(document.getElementById('ref-model').textContent);
const {labels,locale,steps,owners,audioOwners,completionSteps,stepKinds,aliases,legacyStorageKeys,completionMessages}=model;
const key='AP-REF-'+model.id+'-v2',oldKey='AP-REF-'+model.id+'-v1';
let state=freshState(steps[0]),lastWritten=null,storageBlocked=false;
const $=(s,p=document)=>p.querySelector(s);
const $$=(s,p=document)=>[...p.querySelectorAll(s)];
// One independent, display-only preference shared between reference units.
const pronKey='AP-REF-turkish-readings-v1';
const pronToggles=$$('[data-pronunciation-toggle]');
if(pronToggles.length){
 const update=enabled=>{for(const el of $$('[data-tr-reading]'))el.hidden=!enabled;for(const control of pronToggles){control.checked=enabled;control.closest('[data-pronunciation-control]').hidden=false;}};
 let enabled=pronToggles[0].dataset.default==='on';
 try{const saved=localStorage.getItem(pronKey);if(saved==='on'||saved==='off')enabled=saved==='on';}catch{}
 update(enabled);
 for(const control of pronToggles)control.addEventListener('change',()=>{update(control.checked);try{localStorage.setItem(pronKey,control.checked?'on':'off');}catch{}});
 window.addEventListener('storage',ev=>{if(ev.key===pronKey)update(ev.newValue==='on'||ev.newValue===null&&pronToggles[0].dataset.default==='on');});
}
function storageWarning(message){const el=$('[data-ref-storage]');if(message)el.textContent=message;el.hidden=false}
function save(){
 if(storageBlocked)return;
 try{
  if(localStorage.getItem(key)!==lastWritten){storageBlocked=true;storageWarning(labels.storageConflict);return}
  const payload=JSON.stringify(state);localStorage.setItem(key,payload);lastWritten=payload;
 }catch{storageWarning()}
}
try{
 lastWritten=localStorage.getItem(key);
 if(lastWritten!==null){
  const saved=JSON.parse(lastWritten);
  if(saved?.version!==2||!Array.isArray(saved.completed))throw Error('Invalid v2 record');
  state={...freshState(steps[0]),...saved};
 }else{
  const raw=localStorage.getItem(oldKey),old=JSON.parse(raw??'null');
  if(raw!==null){
   if(old?.version!==1||!Array.isArray(old.completed))throw Error('Invalid v1 record');
   state=migrateV1(old,model,new Date().toISOString());save();
  }
 }
 if(legacyStorageKeys.some(key=>localStorage.getItem(key)))$('[data-ref-legacy]').hidden=false;
}catch{storageBlocked=true;storageWarning()}
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue!==lastWritten){storageBlocked=true;storageWarning(labels.storageConflict)}});
function saveLast(id){if(storageBlocked)return;try{localStorage.setItem('AP-V18-last',JSON.stringify({unit:model.id,step:id}));}catch{storageWarning()}}
const exam=model.exercises.filter(x=>stepKinds[owners[x.id]]==='test');
const exercises=new Map(model.exercises.map(x=>[x.id,x]));
const panels=$$('[data-ref-panel]');
let active=steps[0];
// Block position is UI-only; no new storage key or completion requirement.
let blockFrame=0;
function updateBlockPosition(panel,chosen=null){
 if(!panel)return;
 const blocks=$$('[data-ref-block]',panel);if(!blocks.length)return;
 const header=$('.site-header');
 const line=(header?.getBoundingClientRect().bottom??0)+90;
 const selected=chosen?.closest('[data-ref-block]')??blocks.filter(b=>b.getBoundingClientRect().top<=line).at(-1)??blocks[0];
 const n=blocks.indexOf(selected)+1;
 if(n<1)return;
 const progress=$('[data-block-progress]',panel);
 progress.value=n;
 $('[data-block-position]',panel).textContent=n+' / '+blocks.length;
 for(const link of $$('[data-block-link]',panel)){
  if(link.dataset.blockLink===selected.id)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
 }
}
function scheduleBlockPosition(){
 if(blockFrame)return;
 blockFrame=requestAnimationFrame(()=>{blockFrame=0;updateBlockPosition(document.getElementById(active))});
}
window.addEventListener('scroll',scheduleBlockPosition,{passive:true});
window.addEventListener('resize',scheduleBlockPosition);
function revealDetails(target){
 for(let el=target;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;
}
// Visual disclosure only; native details remain usable without JavaScript.
const routeDetails=$('.ref-route-details');
const routeMedia=window.matchMedia('(min-width: 1024px)');
function syncRouteLayout(){
 if(!routeDetails)return;
 const focused=routeDetails.contains(document.activeElement),summary=$('summary',routeDetails);
 const summaryFocused=document.activeElement===summary;
 routeDetails.open=routeMedia.matches;
 routeDetails.classList.toggle('ref-route-desktop',routeMedia.matches);
 if(focused&&!routeMedia.matches)summary.focus();
 if(summaryFocused&&routeMedia.matches)$('[data-ref-step][aria-current]',routeDetails)?.focus();
}
syncRouteLayout();
routeMedia.addEventListener('change',syncRouteLayout);
function updateRouteLabel(id){
 if(!routeDetails)return;
 const link=$$('[data-ref-step]').find(a=>a.dataset.refStep===id);
 const lessons=steps.filter(step=>stepKinds[step]==='lesson');
 const index=lessons.indexOf(id),name=link.children[1].textContent;
 $('[data-route-current]',routeDetails).textContent=index>=0?labels.lesson+' '+(index+1)+' / '+lessons.length+' · '+name:name;
}
function show(id,focus=false,target=null){
 if(!steps.includes(id))id=steps[0];
 active=id;
 panels.forEach(p=>{p.hidden=p.dataset.refPanel!==id});
 for(const link of $$('[data-ref-step]')){
  if(link.dataset.refStep===id)link.setAttribute('aria-current','step');else link.removeAttribute('aria-current');
 }
 updateRouteLabel(id);
 if(focus&&routeDetails&&!routeMedia.matches)routeDetails.open=false;
 for(const a of $$('audio'))if(a.closest('[data-ref-panel]')?.hidden)a.pause();
 if(completionSteps.includes(id)){state.last=id;saveLast(id);save()}
 if(focus){
  const dest=target||document.getElementById('heading-'+id);
  if(dest){if(target){revealDetails(dest);if(!dest.hasAttribute('tabindex'))dest.tabIndex=-1;}dest.focus({preventScroll:true});dest.scrollIntoView({block:'start'});}
 }
 updateBlockPosition(document.getElementById(id),target);
}
function route(focus=false){
 const hash=location.hash.slice(1).toLowerCase();
 const id=aliases[hash]||hash;
 if(steps.includes(id)){show(id,focus);return}
 if(owners[id]){const target=document.getElementById(id);if(target)revealDetails(target);show(owners[id],focus,target);return}
 if(id.startsWith('audio-')&&audioOwners[id.slice(6)]){const target=document.getElementById(id);if(target)revealDetails(target);show(audioOwners[id.slice(6)],focus,target);return}
 const target=document.getElementById(id);
 if(target?.matches('[data-ref-block],[data-ref-anchor]')){revealDetails(target);show(target.closest('[data-ref-panel]').dataset.refPanel,focus,target);return}
 show(steps.includes(state.last)?state.last:steps[0],false);
}
window.addEventListener('hashchange',()=>route(true));
for(const link of $$('[data-ref-step],.ref-next a,[data-ref-audio],[data-block-link],.ref-block-actions a,.ref-structured-lesson a[href^="#reference-"]'))link.addEventListener('click',()=>{if(link.hash===location.hash)route(true)});
for(const link of $$('[data-language]'))link.addEventListener('click',()=>{
 try{localStorage.setItem('AP-V18-language',link.dataset.language);localStorage.setItem('ap_preferred_language',link.dataset.language)}catch{storageWarning()}
 link.href=new URL(link.href).pathname+(location.hash||'#'+active);
});
const siteHeader=$('.site-header');
const updateHeader=()=>{if(siteHeader)document.documentElement.style.setProperty('--academy-shell-height',Math.ceil(siteHeader.getBoundingClientRect().height)+'px')};
if(siteHeader){updateHeader();if(typeof ResizeObserver==='function')new ResizeObserver(updateHeader).observe(siteHeader);window.addEventListener('resize',updateHeader);document.addEventListener('ap:shell-ready',updateHeader)}
const reviewBoxes=$$('[data-review]');
const reviewItems=day=>model.exercises.filter(q=>model.reviewOwners[q.id]===day);
const testItem=q=>stepKinds[owners[q.id]]==='test';
const stamp=()=>new Date().toISOString();
const fmtDate=at=>new Intl.DateTimeFormat(locale,{dateStyle:'medium'}).format(new Date(at));
const expected=q=>Array.isArray(q.answer)?q.answer.join(' / '):q.answer;
const fieldFor=q=>document.getElementById(q.id);
const stat=(n,d)=>n+' / '+d+' · '+percent(n,d)+'%';
function snapshot(items){return Object.fromEntries(items.filter(q=>state.answers[q.id]).map(q=>[q.id,structuredClone(state.answers[q.id])]))}
function rawValue(field,q){
 if(q.type==='pairs')return $$('[data-pair]',field).map(v=>v.value===''?null:q.optionIds[Number(v.value)]);
 if(q.options&&q.type!=='order'){const r=$('input:checked',field);return r?r.dataset.optionId:null}
 if(q.type==='order')return state.answers[q.id]?.value||[];
 return $('[data-ex-input]',field)?.value||'';
}
function feedback(field,q,a){
 const el=$('[data-feedback]',field),examHidden=testItem(q)&&state.testEditing;
 el.hidden=examHidden||!a?.checked;
 el.textContent='';el.className='ref-feedback';
 if(el.hidden)return;
 if(isOpen(q)){el.textContent=q.feedback;el.classList.add('ref-self-feedback');return}
 el.classList.add(a.correct?'ref-correct':'ref-wrong');
 el.textContent=a.correct?(labels.correct+(testItem(q)||q.feedbackOnCorrect?' '+q.feedback+(testItem(q)?' '+labels.answer+': '+expected(q):''):'')):(labels.wrong+' '+q.feedback+' '+labels.answer+': '+expected(q));
}
function renderOrder(field,q,locked=false){
 const v=Array.isArray(state.answers[q.id]?.value)?state.answers[q.id].value:[];
 $$('[data-token]',field).forEach(b=>b.disabled=locked||v.includes(b.dataset.optionId));
 $('[data-reset-order]',field).disabled=locked;
 $('[data-order-output]',field).textContent=answerText(q,v);
}
function hydrate(q){
 const field=fieldFor(q),a=state.answers[q.id];
 const day=model.reviewOwners[q.id],locked=testItem(q)?!state.testEditing:day?!!state.reviewSessions[day]?.submitted:false;
 if(q.type==='order')renderOrder(field,q,locked);
 else if(q.type==='pairs')$$('[data-pair]',field).forEach((v,i)=>{const pos=q.optionIds.indexOf(a?.value?.[i]);v.value=pos<0?'':String(pos);v.disabled=locked});
 else if(q.options)$$('input[type=radio]',field).forEach(r=>{r.checked=a?.value===r.dataset.optionId;r.disabled=locked});
 else {const input=$('[data-ex-input]',field);if(input){input.value=a?.value??'';input.disabled=locked;}}
 if(isOpen(q)){$('[data-self]',field).checked=!!a?.checked;$('[data-self]',field).disabled=locked}
 const check=$('[data-check-answer]',field);if(check)check.disabled=locked;
 feedback(field,q,a);
}
function scheduledDone(day,s=state.reviewSessions[day]){return !!state.reviews[day]?.scheduled||!!s?.attempts.some(x=>x.mode==='scheduled')}
function reviewMode(day,s){const due=dueDate(state.completedAt,day);return scheduledDone(day,s)?'extra':due&&new Date()>=due?'scheduled':'early'}
function reviewLabel(mode){return labels[mode==='extra'?'extraPractice':mode]}
function startReview(day,s,mode){
 const items=reviewItems(day),old=snapshot(items);
 if(Object.keys(old).length&&!s.submitted)s.archivedDrafts.push({mode:s.mode??'legacy',at:stamp(),answers:old,first:s.first});
 for(const q of items)delete state.answers[q.id];
 s.mode=mode;s.startedAt=stamp();s.submitted=false;s.first={};
 items.forEach(hydrate);save();
}
function ensureReview(day){
 let s=state.reviewSessions[day];
 if(!s){
  s=state.reviewSessions[day]={mode:null,startedAt:null,submitted:false,first:{},attempts:[],archivedDrafts:[]};
  const previous=state.reviews[day];
  if(previous){s.attempts.push({mode:previous.scheduled?'legacy-scheduled':'legacy-early',at:previous.at,correct:previous.score,total:reviewItems(day).length,firstUnknown:true,answers:snapshot(reviewItems(day))});s.mode=previous.scheduled?'scheduled':'early';s.submitted=true;}
  if(!previous||!previous.scheduled&&reviewMode(day,s)==='scheduled')startReview(day,s,reviewMode(day,s));
  else reviewItems(day).forEach(hydrate);
  save();
  return s;
 }
 if(s.mode==='early'&&reviewMode(day,s)==='scheduled')startReview(day,s,'scheduled');
 return s;
}
function changed(field,q,value){
 const day=model.reviewOwners[q.id];
 if(day){const s=ensureReview(day);if(s.submitted)return}
 if(testItem(q)&&!state.testEditing)return;
 state.answers[q.id]={...(state.answers[q.id]||{}),value,checked:false,correct:false};
 if(isOpen(q))$('[data-self]',field).checked=false;
 feedback(field,q,state.answers[q.id]);save();refresh();
}
function recordMistake(q,value,correct){
 if(!correct){state.mistakes[q.id]={count:(state.mistakes[q.id]?.count||0)+1,value:answerText(q,value),corrected:false,at:stamp()}}
 else if(state.mistakes[q.id])state.mistakes[q.id].corrected=true;
}
function checkAnswer(q,field){
 const day=model.reviewOwners[q.id];
 if(day){const s=ensureReview(day);if(s.submitted)return}
 const value=rawValue(field,q);
 if(!validAnswer(q,value)){const f=$('[data-feedback]',field);f.hidden=false;f.textContent=labels.missing;f.className='ref-feedback ref-wrong';return}
 const correct=isCorrect(q,value);
 state.answers[q.id]={value,checked:true,correct};
 if(day){const s=state.reviewSessions[day];s.first[q.id]??={value:structuredClone(value),correct,at:stamp()}}
 else if(!state.legacyUnknown[q.id])state.firstAttempts[q.id]??={value:structuredClone(value),correct,at:stamp()};
 recordMistake(q,value,correct);feedback(field,q,state.answers[q.id]);save();refresh();
}
for(const field of $$('[data-ex]')){
 const q=exercises.get(field.dataset.ex);
 if(q.type==='order'){
  $$('[data-token]',field).forEach(b=>b.addEventListener('click',()=>{changed(field,q,[...(state.answers[q.id]?.value||[]),b.dataset.optionId]);renderOrder(field,q)}));
  $('[data-reset-order]',field).addEventListener('click',()=>{changed(field,q,[]);renderOrder(field,q)});
 }else if(q.type==='pairs')$$('[data-pair]',field).forEach(v=>v.addEventListener('change',()=>changed(field,q,rawValue(field,q))));
 else if(q.options)$$('input[type=radio]',field).forEach(r=>r.addEventListener('change',()=>changed(field,q,r.dataset.optionId)));
 else {const input=$('[data-ex-input]',field);if(input)input.addEventListener('input',()=>changed(field,q,input.value))}
 if(isOpen(q)){
  const c=$('[data-self]',field);c.addEventListener('change',()=>{state.answers[q.id]={value:rawValue(field,q),checked:c.checked,correct:c.checked};feedback(field,q,state.answers[q.id]);save();refresh()});
 }else if(!testItem(q))$('[data-check-answer]',field).addEventListener('click',()=>checkAnswer(q,field));
 hydrate(q);
}
for(const c of $$('[data-ref-check]')){
 c.checked=!!state.checks[c.dataset.refCheck];
 c.addEventListener('change',()=>{state.checks[c.dataset.refCheck]=c.checked;save()});
}
const draft=$('[data-project-draft]');
if(draft){draft.value=state.draft;draft.addEventListener('input',()=>{state.draft=draft.value;save()});}
function checked(id){return $$('[data-ref-check]',document.getElementById(id)).every(x=>x.checked)}
function sectionAnswers(id){return model.exercises.filter(x=>owners[x.id]===id)}
function mark(id){
 if(!state.completed.includes(id))state.completed.push(id);
 if(completionSteps.every(x=>state.completed.includes(x))&&!state.completedAt)state.completedAt=stamp();
 save();refresh();
}
for(const button of $$('[data-finish]'))button.addEventListener('click',()=>{
 const id=button.dataset.finish,section=document.getElementById(id),msg=$('[data-finish-status]',section);
 if(stepKinds[id]==='test'){
  if(!state.testEditing)return;
  if(!exam.every(q=>validAnswer(q,state.answers[q.id]?.value))){msg.textContent=labels.needTest;return}
  for(const q of exam){const value=state.answers[q.id].value,correct=isCorrect(q,value);state.answers[q.id]={value,checked:true,correct};recordMistake(q,value,correct)}
  const correct=exam.filter(q=>state.answers[q.id].correct).length;
  state.testAttempts.push({at:stamp(),correct,total:exam.length,passThreshold:model.testPass,passed:correct>=model.testPass,answers:snapshot(exam)});
  state.testEditing=false;exam.forEach(hydrate);mark(id);msg.textContent=labels.done;return;
 }
 const ok=stepKinds[id]==='project'?state.draft.trim().length>0&&checked(id):sectionAnswers(id).every(q=>state.answers[q.id]?.checked)&&checked(id);
 if(ok){mark(id);msg.textContent=labels.done}else msg.textContent=completionMessages[id];
});
$('[data-test-retry]').addEventListener('click',()=>{
 state.testEditing=true;for(const q of exam){const a=state.answers[q.id];if(a)state.answers[q.id]={...a,checked:false,correct:false};hydrate(q)}
 save();refresh();const first=fieldFor(exam[0]);first.tabIndex=-1;first.focus({preventScroll:true});first.scrollIntoView({block:'start'});
});
function refreshOpenReviews(){for(const box of reviewBoxes)if(box.open)ensureReview(Number(box.dataset.review));refresh()}
for(const review of reviewBoxes){
 const day=Number(review.dataset.review);
 review.addEventListener('toggle',()=>{if(review.open){ensureReview(day);refresh()}});
 // If a tab stays open past midnight, reset an early draft before interaction.
 for(const ev of ['pointerdown','focusin','keydown'])review.addEventListener(ev,()=>{if(review.open){const s=state.reviewSessions[day];if(!s||s.mode==='early'&&reviewMode(day,s)==='scheduled'){ensureReview(day);refresh()}}},true);
 $('[data-review-retry]',review).addEventListener('click',()=>{const s=ensureReview(day);if(s.submitted)startReview(day,s,reviewMode(day,s));refresh()});
 $('[data-review-finish]',review).addEventListener('click',()=>{
  const s=ensureReview(day),items=reviewItems(day),result=$('[data-review-status]',review);
  if(s.submitted)return;
  if(!items.every(q=>state.answers[q.id]?.checked)){result.textContent=model.reviewNeed;return}
  const objective=items.filter(q=>!isOpen(q)),correct=objective.filter(q=>s.first[q.id]?.correct).length;
  s.attempts.push({mode:s.mode,at:stamp(),correct,total:objective.length,first:structuredClone(s.first),answers:snapshot(items)});
  s.submitted=true;items.forEach(hydrate);save();refresh();
 });
}
window.addEventListener('focus',refreshOpenReviews);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshOpenReviews()});
function refresh(){
 const count=completionSteps.filter(x=>state.completed.includes(x)).length;
 $('[data-ref-progress-label]').textContent=count+' / '+completionSteps.length;$('.ref-progress progress').value=count;
 for(const link of $$('[data-ref-step]')){
  const completed=state.completed.includes(link.dataset.refStep), status=$('[data-ref-completion]',link);
  $('[data-ref-tick]',link).textContent=completed?'✓':'';
  link.dataset.complete=String(completed);
  if(status)status.textContent=completed?' · '+labels.done:'';
 }
 const migrationNote=$('[data-ref-migration-note]');
 if(migrationNote)migrationNote.hidden=!(Object.values(state.legacyUnknown).some(Boolean)||state.migration?.legacyTestRecorded);
 for(const section of panels.filter(p=>stepKinds[p.id]==='lesson')){
  const qs=sectionAnswers(section.id).filter(q=>!isOpen(q)),first=qs.filter(q=>state.firstAttempts[q.id]),right=first.filter(q=>state.firstAttempts[q.id].correct).length,unknown=qs.filter(q=>state.legacyUnknown[q.id]).length;
  const output=$('[data-lesson-result]',section);
  const parts=[state.completed.includes(section.id)?labels.done:'',first.length?labels.first+': '+stat(right,first.length)+' ('+first.length+'/'+qs.length+' '+labels.coverage+')':unknown?labels.firstUnknown:labels.firstPending,first.length&&unknown?labels.firstUnknown:'',first.length&&percent(right,first.length)<75?labels.recommend:'',sectionAnswers(section.id).some(isOpen)?labels.notCounted:''];
  output.textContent=parts.filter(Boolean).join(' · ');
 }
 const t=state.testAttempts[0],latest=state.testAttempts.at(-1),score=$('[data-test-score]');
 score.hidden=!t;score.textContent=t?t.correct+' / '+t.total:'';
 $('[data-test-first]').textContent=t?labels.first+': '+stat(t.correct,t.total):labels.firstPending;
 $('[data-test-pass]').textContent=t?(t.passed?labels.passed:labels.notPassed+' '+labels.recommend):'';
 $('[data-test-latest]').textContent=state.testAttempts.length>1?labels.correction+' '+(state.testAttempts.length-1)+': '+stat(latest.correct,latest.total)+' · '+fmtDate(latest.at):'';
 $('[data-test-legacy]').textContent=state.migration?.legacyTestRecorded?labels.firstUnknown:'';
 $('[data-test-retry]').hidden=state.testEditing;
 const testPanel=panels.find(p=>stepKinds[p.id]==='test');$('[data-finish]',testPanel).disabled=!state.testEditing;
 for(const review of reviewBoxes){
  const day=Number(review.dataset.review),date=dueDate(state.completedAt,day),s=state.reviewSessions[day],done=scheduledDone(day,s);
  $('[data-review-date]',review).textContent=date?labels.due+': '+fmtDate(date)+(done?' · ✓':''):labels.reviewWait;
  $('[data-review-mode]',review).textContent=s?reviewLabel(s.mode)+' · '+(s.submitted?labels.done:labels.reviewFresh):'';
  $('[data-review-finish]',review).disabled=!!s?.submitted;
  $('[data-review-retry]',review).hidden=!s?.submitted;
  $('[data-review-status]',review).textContent=s?.submitted?(s.mode==='early'?labels.reviewEarly:labels.done):'';
  const history=$('[data-review-history]',review);history.replaceChildren();
  const attempts=s?.attempts??[];
  if(attempts.length){const h=document.createElement('strong');h.textContent=labels.reviewHistory;history.append(h);
   for(const a of attempts){const p=document.createElement('p');const mode=a.mode.replace('legacy-','');p.textContent=reviewLabel(mode)+' · '+fmtDate(a.at)+' · '+(a.firstUnknown?labels.firstUnknown+' ('+a.correct+'/'+a.total+')':labels.first+': '+stat(a.correct,a.total))+(a.firstUnknown||percent(a.correct,a.total)>=75?'':' · '+labels.recommend);history.append(p)}
  }
 }
 const list=$('[data-errors]');list.replaceChildren();
 const tags=new Set();
 const mistakes=Object.entries(state.mistakes).sort((a,b)=>Number(!!a[1].corrected)-Number(!!b[1].corrected)||b[1].count-a[1].count);
 for(const [id,m] of mistakes){
  const q=exercises.get(id);if(!q||testItem(q)&&state.testEditing)continue;
  const tag=q.errorTag??'general';tags.add(tag);
  const li=document.createElement('li'),h=document.createElement('strong'),p=document.createElement('p'),a=document.createElement('a');
  h.textContent=(model.errorTags[tag]??tag)+' · '+q.prompt+' · '+m.count+'×';p.textContent=m.value+' → '+expected(q)+' · '+(m.corrected?labels.mastered:q.feedback);a.href='#'+id;a.textContent=labels.retry;
  li.append(h,p,a);list.append(li);
 }
 $('[data-errors-empty]').hidden=list.children.length>0;
 const priority=$('[data-review-priority]');if(priority){
  const ul=$('[data-priority-list]',priority);ul.replaceChildren();
  for(const tag of tags){const q=model.exercises.find(q=>model.reviewOwners[q.id]&&q.errorTag===tag&&!scheduledDone(model.reviewOwners[q.id]))??(tags.has(tag)?model.exercises.find(q=>model.reviewOwners[q.id]&&q.errorTag===tag):null);
   const li=document.createElement('li');if(q){const a=document.createElement('a');a.href='#'+q.id;a.textContent=model.errorTags[tag]??tag;li.append(a)}else li.textContent=model.errorTags[tag]??tag;ul.append(li);
  }
  priority.hidden=!ul.children.length;
 }
}
for(const box of $$('[data-ref-audio-panel]')){
 const audio=$('audio',box),error=$('[data-audio-error]',box),rate=$('[data-rate]',box);
 rate.addEventListener('change',()=>{audio.playbackRate=Number(rate.value)});
 $('[data-replay]',box).addEventListener('click',()=>{audio.currentTime=0;audio.play().catch(()=>error.hidden=false)});
 audio.addEventListener('error',()=>error.hidden=false);
 audio.addEventListener('loadedmetadata',()=>error.hidden=true);
 audio.addEventListener('play',()=>{$$('audio').filter(x=>x!==audio).forEach(x=>x.pause())});
}
document.body.classList.add('js-enabled');refresh();route();
