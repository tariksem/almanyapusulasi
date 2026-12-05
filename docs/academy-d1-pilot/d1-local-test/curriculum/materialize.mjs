// Explicit local-only materialization; no scheduling or publication.
import {spawnSync} from 'node:child_process';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const here=dirname(fileURLToPath(import.meta.url));
export function prepareCurriculum(source,fixtures,output){
 const p=spawnSync('python3',[join(here,'prepare.py'),source,fixtures,output],{encoding:'utf8',maxBuffer:10*1024*1024});
 assert.equal(p.status,0,p.stderr||p.stdout);
}
export function slotStatement(s){
 const columns=['unit_id','program_id','level_id','position','slug','catalog_json','plan_source_blob_sha'];
 return {sql:'INSERT INTO academy_planned_slots('+columns.join(',')+') VALUES (?,?,?,?,?,?,?) ON CONFLICT(unit_id) DO NOTHING',params:columns.map(k=>s[k])};
}
export async function materializeSlots(batch,index){
 assert.equal(index.specs.length,42);
 await batch(index.specs.map(slotStatement));
}
