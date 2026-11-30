// Pure, browser-independent local assessment rules. No network or account.
export const isOpen=q=>q.type==='role'||q.type==='free';
export const normalize=x=>String(x??'').normalize('NFC').toLocaleLowerCase('de').replace(/[,.!?;:„“"’']/g,'').trim().replace(/\s+/g,' ');
export const optionText=(q,id)=>q.options?.[q.optionIds.indexOf(id)]??'';
export function answerText(q,value){
 if(q.type==='order'||q.type==='pairs')return (Array.isArray(value)?value:[]).map(id=>optionText(q,id)).join(' ');
 return q.options?optionText(q,value):value??'';
}
export function validAnswer(q,value){
 if(q.type==='pairs'||q.type==='order')return Array.isArray(value)&&value.length===(q.type==='pairs'?q.answer.length:q.options.length)&&value.every(id=>q.optionIds.includes(id))&&(q.type!=='order'||new Set(value).size===value.length);
 if(q.options)return q.optionIds.includes(value);
 return typeof value==='string'&&value.trim().length>0;
}
export function isCorrect(q,value){
 if(!validAnswer(q,value))return false;
 if(q.type==='pairs')return value.every((id,i)=>normalize(optionText(q,id))===normalize(q.answer[i]));
 return (Array.isArray(q.answer)?q.answer:[q.answer]).some(a=>normalize(a)===normalize(answerText(q,value)));
}
export const freshState=firstStep=>({version:2,answers:{},checks:{},mistakes:{},completed:[],reviews:{},draft:'',last:firstStep,completedAt:null,firstAttempts:{},legacyUnknown:{},testAttempts:[],testEditing:true,reviewSessions:{},migration:null});
export function migrateV1(old,model,at){
 const state={...freshState(model.steps[0]),...structuredClone(old),version:2,firstAttempts:{},legacyUnknown:{},testAttempts:[],testEditing:true,reviewSessions:{}};
 const byId=new Map(model.exercises.map(q=>[q.id,q]));
 const converted=[],unmapped=[];
 for(const [id,a] of Object.entries(state.answers??{})){
  const q=byId.get(id);
  if(!q||!a||!q.options)continue;
  const map=value=>{if(typeof value==='number'&&Number.isInteger(value)){const optionId=q.legacyOptionIds[value];if(optionId&&q.optionIds.includes(optionId))return optionId;unmapped.push({id,value});return null}if(value==null||q.optionIds.includes(value))return value;unmapped.push({id,value});return null};
  const value=Array.isArray(a.value)?a.value.map(map):map(a.value);
  if(JSON.stringify(value)!==JSON.stringify(a.value))converted.push(id);
  state.answers[id]={...a,value}; // Old check/correct status is preserved, never inferred as first try.
 }
 for(const q of model.exercises)if(!isOpen(q)&&model.stepKinds[model.owners[q.id]]==='lesson'){
  if(Object.hasOwn(old.answers??{},q.id)||old.mistakes?.[q.id]||old.completed.includes(model.owners[q.id]))state.legacyUnknown[q.id]=true;
 }
 state.migration={from:1,at,converted,unmapped,originalKey:'AP-REF-'+model.id+'-v1',legacyTestRecorded:model.exercises.some(q=>model.stepKinds[model.owners[q.id]]==='test'&&(old.answers?.[q.id]?.checked||old.mistakes?.[q.id]))||model.completionSteps.some(id=>model.stepKinds[id]==='test'&&old.completed.includes(id))};
 return state;
}
export function dueDate(completedAt,day){
 if(!completedAt)return null;
 const d=new Date(completedAt);if(!Number.isFinite(d.getTime()))return null;
 d.setHours(0,0,0,0);d.setDate(d.getDate()+day);return d;
}
export const percent=(n,d)=>d?Math.round(n*100/d):null;
