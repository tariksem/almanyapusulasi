// Reference-unit interaction. State is local, isolated from V15/V16/V18.
const model=JSON.parse(document.getElementById('ref-model').textContent);
const {labels,locale,steps,owners,audioOwners,completionSteps,stepKinds,aliases,legacyStorageKeys,completionMessages}=model;
const key='AP-REF-'+model.id+'-v1';
const fresh=()=>({version:1,answers:{},checks:{},mistakes:{},completed:[],reviews:{},draft:'',last:steps[0],completedAt:null});
let state=fresh();
const $=(s,p=document)=>p.querySelector(s);
const $$=(s,p=document)=>[...p.querySelectorAll(s)];
function storageWarning(){$('[data-ref-storage]').hidden=false}
try{
 const saved=JSON.parse(localStorage.getItem(key)||'null');
 if(saved?.version===1&&Array.isArray(saved.completed))state={...fresh(),...saved};
 if(legacyStorageKeys.some(key=>localStorage.getItem(key)))$('[data-ref-legacy]').hidden=false;
}catch{storageWarning()}
function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch{storageWarning()}}
function saveLast(id){try{localStorage.setItem('AP-V18-last',JSON.stringify({unit:model.id,step:id}));}catch{storageWarning()}}
const exam=model.exercises.filter(x=>stepKinds[owners[x.id]]==='test');
const exercises=new Map(model.exercises.map(x=>[x.id,x]));
const normalize=x=>String(x??'').normalize('NFC').toLocaleLowerCase('de').replace(/[,.!?;:„“"’']/g,'').trim().replace(/\s+/g,' ');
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
function show(id,focus=false,target=null){
 if(!steps.includes(id))id=steps[0];
 active=id;
 panels.forEach(p=>{p.hidden=p.dataset.refPanel!==id});
 for(const link of $$('[data-ref-step]')){
  if(link.dataset.refStep===id)link.setAttribute('aria-current','step');else link.removeAttribute('aria-current');
 }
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
const isOpen=x=>x.type==='role'||x.type==='free';
function rawValue(field,x){
 if(x.type==='pairs')return $$('[data-pair]',field).map(v=>v.value===''?null:Number(v.value));
 if(x.options&&x.type!=='order'){const r=$('input:checked',field);return r?Number(r.value):null}
 if(x.type==='order')return (state.answers[x.id]?.value||[]);
 return $('[data-ex-input]',field)?.value||'';
}
function answerText(x,value){
 if(x.type==='order'||x.type==='pairs')return (value||[]).map(i=>x.options[i]).join(' ');
 if(x.options)return x.options[value]??'';
 return value||'';
}
function expected(x){return Array.isArray(x.answer)?x.answer.join(' / '):x.answer}
function isCorrect(x,value){
 const raw=answerText(x,value);
 if(x.type==='pairs')return value.length===x.answer.length&&value.every((v,i)=>normalize(x.options[v])===normalize(x.answer[i]));
 if(x.type==='order'&&value.length!==x.options.length)return false;
 return (Array.isArray(x.answer)?x.answer:[x.answer]).some(a=>normalize(a)===normalize(raw));
}
function feedback(field,x,a){
 const el=$('[data-feedback]',field);el.hidden=!a?.checked;
 if(!a?.checked)return;
 el.className='ref-feedback '+(a.correct?'ref-correct':'ref-wrong');
 el.textContent=a.correct?labels.correct:`${labels.wrong} ${x.feedback} ${labels.answer}: ${expected(x)}`;
}
function changed(field,x,value){
 const prev=state.answers[x.id]||{};
 state.answers[x.id]={...prev,value,checked:false,correct:false};
 // Completion is a historical achievement; redoing a task never deletes it.
 feedback(field,x,state.answers[x.id]);save();refresh();
}
function renderOrder(field,x){
 const v=state.answers[x.id]?.value||[];
 $$('[data-token]',field).forEach(b=>b.disabled=v.includes(Number(b.dataset.token)));
 $('[data-order-output]',field).textContent=answerText(x,v);
}
for(const field of $$('[data-ex]')){
 const x=exercises.get(field.dataset.ex),a=state.answers[x.id];
 if(x.type==='order'){
  renderOrder(field,x);
  $$('[data-token]',field).forEach(b=>b.addEventListener('click',()=>{changed(field,x,[...(state.answers[x.id]?.value||[]),Number(b.dataset.token)]);renderOrder(field,x)}));
  $('[data-reset-order]',field).addEventListener('click',()=>{changed(field,x,[]);renderOrder(field,x)});
 }else if(x.type==='pairs'){
  $$('[data-pair]',field).forEach((v,i)=>{v.value=a?.value?.[i]??'';v.addEventListener('change',()=>changed(field,x,rawValue(field,x)))})
 }else if(x.options){
  $$('input[type=radio]',field).forEach(r=>{r.checked=a?.value===Number(r.value);r.addEventListener('change',()=>changed(field,x,Number(r.value)))});
 }else{
  const input=$('[data-ex-input]',field);
  if(input){input.value=a?.value||'';input.addEventListener('input',()=>{if(isOpen(x)){const c=$('[data-self]',field);c.checked=false;changed(field,x,input.value)}else changed(field,x,input.value)})}
 }
 if(isOpen(x)){
  const c=$('[data-self]',field);c.checked=!!a?.checked;
  c.addEventListener('change',()=>{state.answers[x.id]={value:rawValue(field,x),checked:c.checked,correct:c.checked};save();refresh()});
 }else{
  feedback(field,x,a);
  $('[data-check-answer]',field).addEventListener('click',()=>{
   const value=rawValue(field,x);
   if(value===null||value===''||Array.isArray(value)&&(value.length!==(x.type==='pairs'?x.answer.length:x.options.length)||value.some(v=>v===null))){const f=$('[data-feedback]',field);f.hidden=false;f.textContent=labels.missing;f.className='ref-feedback ref-wrong';return}
   const correct=isCorrect(x,value);
   state.answers[x.id]={value,checked:true,correct};
   if(!correct){state.mistakes[x.id]={count:(state.mistakes[x.id]?.count||0)+1,value:answerText(x,value),corrected:false,at:new Date().toISOString()}}
   else if(state.mistakes[x.id])state.mistakes[x.id].corrected=true;
   feedback(field,x,state.answers[x.id]);save();refresh();
  });
 }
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
 if(completionSteps.every(x=>state.completed.includes(x))&&!state.completedAt)state.completedAt=new Date().toISOString();
 save();refresh();
}
for(const button of $$('[data-finish]'))button.addEventListener('click',()=>{
 const id=button.dataset.finish,section=document.getElementById(id),msg=$('[data-finish-status]',section);
 let ok,missing;
 if(stepKinds[id]==='project'){ok=state.draft.trim().length>0&&checked(id);missing=completionMessages[id]}
 else if(stepKinds[id]==='test'){ok=exam.every(q=>state.answers[q.id]?.checked)&&exam.filter(q=>state.answers[q.id]?.correct).length>=model.testPass;missing=labels.needTest}
 else{ok=sectionAnswers(id).every(q=>state.answers[q.id]?.checked)&&checked(id);missing=completionMessages[id]}
 if(ok){mark(id);msg.textContent=labels.done}else msg.textContent=missing;
});
function dueDate(day){if(!state.completedAt)return null;const d=new Date(state.completedAt);d.setDate(d.getDate()+day);return d}
for(const review of $$('[data-review]')){
 const day=Number(review.dataset.review);
 $('[data-review-finish]',review).addEventListener('click',()=>{
  const items=$$('[data-ex]',review);const result=$('[data-review-status]',review);
  if(!items.every(x=>state.answers[x.dataset.ex]?.checked)){result.textContent=model.reviewNeed;return}
  const due=dueDate(day),now=new Date();
  state.reviews[day]={at:now.toISOString(),scheduled:!!due&&now>=due,score:items.filter(x=>state.answers[x.dataset.ex]?.correct).length};
  result.textContent=state.reviews[day].scheduled?labels.done:labels.reviewEarly;save();refresh();
 });
}
function refresh(){
 const count=completionSteps.filter(x=>state.completed.includes(x)).length;
 $('[data-ref-progress-label]').textContent=count+' / '+completionSteps.length;$('.ref-progress progress').value=count;
 for(const link of $$('[data-ref-step]')){$('[data-ref-tick]',link).textContent=state.completed.includes(link.dataset.refStep)?'✓':'';link.dataset.complete=String(state.completed.includes(link.dataset.refStep))}
 $('[data-test-score]').textContent=exam.filter(x=>state.answers[x.id]?.correct).length+' / '+exam.length;
 for(const review of $$('[data-review]')){
  const day=Number(review.dataset.review),date=dueDate(day),done=state.reviews[day]?.scheduled;
  $('[data-review-date]',review).textContent=date?labels.due+': '+new Intl.DateTimeFormat(locale,{dateStyle:'medium'}).format(date)+(done?' · ✓':''):labels.reviewWait;
 }
 const list=$('[data-errors]');list.replaceChildren();
 for(const [id,m] of Object.entries(state.mistakes)){
  const q=exercises.get(id);if(!q)continue;
  const li=document.createElement('li'),h=document.createElement('strong'),p=document.createElement('p'),a=document.createElement('a');
  h.textContent=q.prompt+' · '+m.count+'×';p.textContent=m.value+' → '+expected(q)+' · '+(m.corrected?labels.mastered:q.feedback);a.href='#'+id;a.textContent=labels.retry;
  li.append(h,p,a);list.append(li);
 }
 $('[data-errors-empty]').hidden=list.children.length>0;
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
