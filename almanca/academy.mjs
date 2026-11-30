import { ui, languages } from './content.mjs';
import {available} from './catalog-runtime.mjs';
const locale=document.body.dataset.locale;
const page=document.body.dataset.page;
document.body.classList.add('js-enabled');
// The shared site header is sticky and changes height with the language and
// viewport. Set the scroll offset on this page only, never in the shared shell.
const siteHeader=document.querySelector('.site-header');
function updateShellHeight(){
 if(siteHeader)document.documentElement.style.setProperty('--academy-shell-height',Math.ceil(siteHeader.getBoundingClientRect().height)+'px');
}
if(siteHeader){
 updateShellHeight();
 if(typeof ResizeObserver==='function')new ResizeObserver(updateShellHeight).observe(siteHeader);
 window.addEventListener('resize',updateShellHeight);
 document.addEventListener('ap:shell-ready',updateShellHeight);
}
const unitId=document.body.dataset.unit;
const labels=key=>ui[key][locale];
const prefix='AP-V18-';
const unitById=new Map(available.map(u=>[u.id,u]));
const localeRoot=l=>(l==='tr'?'/':'/'+l+'/')+'almanca/';
const unitUrl=(id,l=locale)=>localeRoot(l)+unitById.get(id).level+'/'+unitById.get(id).slug+'/';
const memory=new Map();
let storageAvailable=true;
function warnStorage(){
 storageAvailable=false;
 const warning=document.getElementById('storage-warning');
 if(warning)warning.hidden=false;
}
function get(key){
 if(memory.has(key))return memory.get(key);
 try{return localStorage.getItem(key);}catch{warnStorage();return null;}
}
function set(key,value){
 memory.set(key,value);
 if(!storageAvailable)return;
 try{localStorage.setItem(key,value);}catch{warnStorage();}
}
function json(key){
 try{return JSON.parse(get(key));}catch{return null;}
}
function setJSON(key,value){set(key,JSON.stringify(value));}
const progressKey=id=>unitById.get(id).storageKey;
function readProgress(id){
 const value=json(progressKey(id));
 if(!value||typeof value!=='object'||Array.isArray(value))return {checked:{},completed:[]};
 const checked=value.checked&&typeof value.checked==='object'&&!Array.isArray(value.checked)?value.checked:{};
 const completed=Array.isArray(value.completed)?[...new Set(value.completed.filter(x=>unitById.get(id).steps.includes(x)))]:[];
 return {checked,completed};
}
const stepTotal=id=>unitById.get(id).steps.length;
function progressCount(id){
 const unit=unitById.get(id);
 if(!unit)return 0;
 if(unit.reference){const ref=json(unit.storageKey)??json(unit.legacyStorageKey);return Array.isArray(ref?.completed)?unit.steps.filter(x=>ref.completed.includes(x)).length:0;}
 return readProgress(id).completed.length;
}
function completeUnits(level){return available.filter(u=>u.level===level.toLowerCase()&&progressCount(u.id)===stepTotal(u.id)).length;}
function updateProgress(){
 for(const box of document.querySelectorAll('[data-progress-kind]')){
  const total=box.dataset.progressKind==='unit'&&unitById.has(box.dataset.progressId)?stepTotal(box.dataset.progressId):Number(box.dataset.progressTotal);
  box.querySelector('progress').max=total;
  const count=box.dataset.progressKind==='level'?completeUnits(box.dataset.progressId):progressCount(box.dataset.progressId);
  box.querySelector('progress').value=count;
  box.querySelector('[data-progress-label]').textContent=count+' / '+total;
 }
 for(const card of document.querySelectorAll('[data-unit-card]')){
  const id=card.dataset.unitCard;
  if(unitById.has(id)&&progressCount(id)===stepTotal(id))card.querySelector('[data-unit-status]').textContent=labels('completed');
 }
 const done=document.querySelector('[data-unit-complete]');
 if(done)done.hidden=progressCount(unitId)!==stepTotal(unitId);
}
function updateResume(){
 const last=json(prefix+'last');
 const unit=unitById.get(last?.unit);
 const fragment=typeof last?.step==='string'?last.step.toLowerCase():'';
 const resumeStep=unit?.reference?(unit.aliases[fragment]||fragment):last?.step;
 if(unit&&unit.steps.includes(resumeStep)){
  for(const link of document.querySelectorAll('[data-resume-link]')){
   if(progressCount(last.unit)===stepTotal(last.unit)){
    const next=available.find(u=>progressCount(u.id)<stepTotal(u.id));
    if(next){link.href=unitUrl(next.id);continue;}
   }
   link.href=unitUrl(last.unit)+'#'+last.step.toLowerCase();
   const text=Array.from(link.childNodes).find(n=>n.nodeType===Node.TEXT_NODE);
   if(text)text.textContent=labels('resume')+' ';
  }
 }
}
function showLegacySummary(){
 const previous=json('ap-gunluk-almanca:a1-metin-ve-gorsel-v1');
 if(previous?.results&&typeof previous.results==='object'){
  const count=Object.values(previous.results).filter(x=>x===4).length;
  for(const text of document.querySelectorAll('[data-legacy-progress]')){
   text.textContent=labels('legacyProgress')+': '+count+' / 14';
   text.hidden=false;
  }
 }
 const last=get('ap-gunluk-almanca:last-lesson');
 const legacyIds=['telefon','randevu','pazar','yol-tarifi','doktor','ev-arama','urun-degisimi','belediye-randevusu','apartman','banka','belge-teslimi','tren-aktarmasi'];
 const names={
  telefon:['Telefonda numara doğrulama','Confirming a phone number','Telefonnummer bestätigen'],
  randevu:['Randevu alma','Making an appointment','Termin vereinbaren'],
  pazar:['Pazarda ödeme','Paying at the market','Auf dem Markt bezahlen'],
  'yol-tarifi':['Yol tarifi','Directions','Wegbeschreibung'],
  doktor:['Doktor','Doctor','Arztbesuch'],
  'ev-arama':['Ev arama','Finding a home','Wohnungssuche'],
  'urun-degisimi':['Ürün değişimi','Product exchange','Umtausch'],
  'belediye-randevusu':['Belediye randevusu','Municipal appointment','Termin beim Bürgerbüro'],
  apartman:['Komşuluk','Neighbours','Nachbarschaft'],
  banka:['Banka','Bank','Bank'],
  'belge-teslimi':['Belge teslimi','Submitting documents','Unterlagen abgeben'],
  'tren-aktarmasi':['Tren aktarması','Train connection','Zuganschluss'],
 };
 if(legacyIds.includes(last)){
  for(const text of document.querySelectorAll('[data-legacy-last]')){
   const link=document.createElement('a');
   link.href='/gunluk-almanca/'+(legacyIds.indexOf(last)<4?last+'/':'#'+last);
   link.textContent=names[last][languages.indexOf(locale)];
   text.replaceChildren(labels('legacyLast')+': ',link);text.hidden=false;
  }
 }
}
// Preserve the explicit selection; the first visit to the Turkish academy
// landing page follows the browser locale only when no selection exists.
const langKey=prefix+'language';
const explicit=get(langKey);
if(page==='home'&&locale==='tr'&&!explicit&&location.pathname===localeRoot('tr')){
 const siteLanguage=get('ap_preferred_language');
 const inferred=languages.includes(siteLanguage)?siteLanguage:(navigator.languages||[navigator.language]).map(x=>x.toLowerCase().split('-')[0]).find(x=>languages.includes(x));
 if(inferred&&inferred!=='tr')location.replace(localeRoot(inferred)+location.hash);
}
for(const link of document.querySelectorAll('[data-language]')){
 link.addEventListener('click',()=>{
  set(langKey,link.dataset.language);
  set('ap_preferred_language',link.dataset.language);
  if(page==='unit'&&location.hash)link.href=new URL(link.href,location.href).pathname+location.hash;
 });
}
for(const textarea of document.querySelectorAll('[data-draft-key]')){
 const key=textarea.dataset.draftKey;
 const saved=get(key);
 if(saved!==null)textarea.value=saved; // Never rewrite or reset an existing V16 draft on read.
 textarea.addEventListener('input',()=>set(key,textarea.value));
}
for(const panel of document.querySelectorAll('[data-audio-panel]')){
 const audio=panel.querySelector('audio');
 const rate=panel.querySelector('[data-rate]');
 const error=panel.querySelector('.audio-error');
 rate.addEventListener('change',()=>{audio.playbackRate=Number(rate.value);});
 panel.querySelector('[data-replay]').addEventListener('click',()=>{
  audio.currentTime=0;
  audio.play().catch(()=>{error.hidden=false;});
 });
 panel.querySelector('[data-audio-retry]').addEventListener('click',()=>{
  error.hidden=true; audio.load(); audio.play().catch(()=>{error.hidden=false;});
 });
 audio.addEventListener('error',()=>{error.hidden=false;});
 audio.addEventListener('loadedmetadata',()=>{error.hidden=true;});
 audio.addEventListener('play',()=>{
  for(const other of document.querySelectorAll('audio'))if(other!==audio)other.pause();
 });
}
if(page==='unit'&&unitById.has(unitId)){
 const sections=[...document.querySelectorAll('[data-step]')];
 const firstStep=unitById.get(unitId).steps[0];
 const byStep=new Map(sections.map(s=>[s.dataset.step,s]));
 let data=readProgress(unitId);
 const sessionChecks=new Set();
 const priorChecks=new Set();
 const getQuestions=section=>[...section.querySelectorAll('fieldset[data-question-id]')];
 function scoreText(correct,total){return correct+' / '+total+' '+labels('score');}
 function showScore(section,choices){
  const fields=getQuestions(section);
  let correct=0;
  fields.forEach((field,index)=>{
   const right=String(choices[index])===field.dataset.answer;
   if(right)correct++;
   const feedback=field.querySelector('[data-feedback]');
   feedback.hidden=false;
   feedback.dataset.correct=String(right);
   feedback.querySelector('[data-feedback-label]').textContent=labels(right?'right':'wrong');
  });
  section.querySelector('[data-score]').textContent=scoreText(correct,fields.length);
  return correct;
 }
 function updateStepNav(){
  for(const link of document.querySelectorAll('[data-step-link]')){
   link.dataset.complete=String(data.completed.includes(link.dataset.stepLink));
  }
  for(const section of sections){
   const button=section.querySelector('[data-finish]');
   const done=data.completed.includes(section.dataset.step);
   button.dataset.done=String(done);
   if(done){
    button.firstChild.textContent=labels('completed')+' ';
   }
  }
  updateProgress();
 }
 function saveProgress(){setJSON(progressKey(unitId),data);updateStepNav();}
 function activate(step,scroll){
  if(!byStep.has(step))step=firstStep;
  for(const section of sections){
   const isActive=section.dataset.step===step;
   section.hidden=!isActive;
   if(!isActive)for(const audio of section.querySelectorAll('audio'))audio.pause();
  }
  for(const link of document.querySelectorAll('[data-step-link]')){
   if(link.dataset.stepLink===step)link.setAttribute('aria-current','step');
   else link.removeAttribute('aria-current');
  }
  setJSON(prefix+'last',{unit:unitId,step});
  set(prefix+unitId+'-last-step',step);
  if(scroll){
   const section=byStep.get(step);
   section.querySelector('h2').focus({preventScroll:true});
   section.scrollIntoView({block:'start',behavior:'instant'});
  }
 }
 function selectFromHash(scroll=false){
  const requested=location.hash.slice(1).toUpperCase();
  // Other existing anchors (e.g. the skip link) should not change the active lesson.
  if(requested&&!byStep.has(requested))return;
  const saved=get(prefix+unitId+'-last-step');
  activate(byStep.has(requested)?requested:byStep.has(saved)?saved:firstStep,scroll);
 }
 for(const section of sections){
  const step=section.dataset.step;
  const fields=getQuestions(section);
  const result=section.querySelector('[data-score]');
  const finishMessage=section.querySelector('[data-finish-message]');
  const practice=section.querySelector('[data-practice-confirm]');
  const commId=section.dataset.commId;
  const cached=data.checked[step];
  if(commId){
   const previous=json('AP-V16-'+commId+'-objective');
   if(previous&&Number.isInteger(previous.correct)&&Number.isInteger(previous.answered)&&previous.total===fields.length&&previous.correct>=0&&previous.correct<=previous.answered&&previous.answered<=previous.total){
    const prior=section.querySelector('[data-legacy-objective]');
    prior.textContent=labels('previousResult')+': '+scoreText(previous.correct,previous.total)+' ('+previous.answered+'/'+previous.total+')';
    prior.hidden=false;
    if(previous.answered===previous.total)priorChecks.add(step);
   }
  }
  if(cached&&Array.isArray(cached.choices)&&cached.choices.length===fields.length&&cached.choices.every((v,i)=>/^[0-9]+$/.test(String(v))&&Number(v)<fields[i].querySelectorAll('input').length)){
   fields.forEach((field,i)=>{field.querySelectorAll('input')[Number(cached.choices[i])].checked=true;});
   showScore(section,cached.choices);
   sessionChecks.add(step);
  }
  if(practice&&data.completed.includes(step))practice.checked=true;
  section.addEventListener('change',event=>{
   if(!event.target.matches('input[type=radio]'))return;
   sessionChecks.delete(step);
   priorChecks.delete(step);
   for(const field of fields)field.querySelector('[data-feedback]').hidden=true;
   result.textContent='';
   finishMessage.textContent='';
  });
  section.querySelector('[data-check]').addEventListener('click',()=>{
   const choices=fields.map(field=>field.querySelector('input:checked')?.value);
   if(choices.some(v=>v===undefined)){result.textContent=labels('checkAll');return;}
   const correct=showScore(section,choices);
   data.checked[step]={choices,correct,total:fields.length};
   sessionChecks.add(step);
   if(commId)setJSON('AP-V16-'+commId+'-objective',{correct,answered:fields.length,total:fields.length,at:new Date().toISOString()});
   saveProgress();
   finishMessage.textContent='';
  });
  section.querySelector('[data-finish]').addEventListener('click',()=>{
   if(!sessionChecks.has(step)&&!priorChecks.has(step)){
    finishMessage.textContent=labels('needCheck');return;
   }
   if(practice&&!practice.checked){finishMessage.textContent=labels('needPractice');return;}
   if(!data.completed.includes(step))data.completed.push(step);
   saveProgress();
   finishMessage.textContent=labels('completed');
  });
 }
 window.addEventListener('hashchange',()=>selectFromHash(true));
 // An invalid fragment should leave a usable default unit, not 6 expanded lessons.
 const initial=location.hash.slice(1).toUpperCase();
 if(initial&&!byStep.has(initial)){activate(firstStep,false);}else selectFromHash(false);
 updateStepNav();
}else{
 updateProgress();updateResume();showLegacySummary();
}
