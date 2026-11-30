import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {normalizeReference} from '../reference/schema.mjs';
import {pilots} from '../content.mjs';

export const catalogPath=fileURLToPath(new URL('../catalog.json',import.meta.url));
export const unitRoute=u=>u.level+'/'+u.slug+'/';
export function loadCatalog(file=catalogPath){
 const raw=JSON.parse(fs.readFileSync(file,'utf8'));
 const levels=raw.levels,units=raw.units.map(u=>{
  assert.ok(levels.some(l=>l.id===u.level),'Unknown level '+u.level);
  assert.match(u.slug,/^[a-z0-9-]+$/);
  assert.match(u.level,/^[a-z0-9-]+$/);
  assert.ok(['available','planned'].includes(u.status));
  const available=u.status==='available';
  if(!available)return {...u,available};
  if(u.json){
   const source=path.resolve(path.dirname(file),u.json);
   assert.ok(source.startsWith(path.dirname(file)+path.sep),'JSON outside catalog directory');
   const data=normalizeReference(JSON.parse(fs.readFileSync(source,'utf8')));
   assert.equal(data.id,u.id);assert.equal(data.level.toLowerCase(),u.level);assert.equal(data.number,u.number);assert.deepEqual(data.title,u.title);
   return {...u,available,data,steps:data.completionSteps,storageKey:'AP-REF-'+u.id+'-v2',legacyStorageKey:'AP-REF-'+u.id+'-v1',lessonCount:data.lessons.length,audioCount:data.audio.length};
  }
  assert.ok(u.legacy&&pilots[u.id],'Available unit lacks JSON or existing legacy overlay: '+u.id);
  return {...u,available,steps:u.legacy.steps.map(s=>s.id),storageKey:'AP-V18-'+u.id+'-progress',lessonCount:u.legacy.steps.filter(s=>s.type==='lesson').length,audioCount:u.legacy.steps.filter(s=>s.type!=='test').length};
 });
 assert.equal(new Set(units.map(u=>u.id)).size,units.length,'duplicate unit ID');
 assert.equal(new Set(units.map(unitRoute)).size,units.length,'duplicate route');
 const summaries=levels.map(l=>{
  const entries=units.filter(u=>u.level===l.id);
  const ready=entries.filter(u=>u.available);
  assert.ok(entries.length<=l.total,'Catalog exceeds planned count for '+l.id);
  const pending=l.total-ready.length;
  return {...l,available:ready.length>0,availableCount:ready.length,lessonCount:pending*l.plannedLessonsPerUnit+ready.reduce((n,u)=>n+u.lessonCount,0),audioCount:pending*l.plannedAudioPerUnit+ready.reduce((n,u)=>n+u.audioCount,0)};
 });
 return {levels:summaries,units,available:units.filter(u=>u.available)};
}
export function runtimeCatalog(catalog){
 return catalog.available.map(u=>({id:u.id,level:u.level,slug:u.slug,steps:u.steps,storageKey:u.storageKey,reference:!!u.data,...(u.data?{aliases:u.data.aliases,legacyStorageKey:u.legacyStorageKey}:{})}));
}
