/** Reproduce the offline V3.1 prototype against an ephemeral local Miniflare D1.
 * Input must be the previously approved, trusted standalone V3.1 fixture HTML (not in public Git).
 * Writes only to a newly created OS temporary directory, never to the checked-out website or a remote binding.
 */
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {freshLocalD1} from './local-d1-runtime.mjs';
import {importV31Fixture} from './fixture-v31-import.mjs';
import {createRepository} from './repository.mjs';
import {buildV31Data,renderV31Fixture} from './v31-bridge.mjs';
const arg=process.argv.slice(2);
if(arg.length!==1)throw new Error('Usage: node build-v31-local.mjs <trusted offline V3.1 fixture HTML>');
const template=await readFile(arg[0],'utf8');
const rx=/<script id="data" type="application\/json">([\s\S]*?)<\/script>/g;
const matches=[...template.matchAll(rx)];assert.equal(matches.length,1);
const input=JSON.parse(matches[0][1]);
const local=await freshLocalD1();
try{
  await importV31Fixture(local.db,input);
  const repo=createRepository(local.db),snapshot=await repo.readFixtureV31Preview(),output=buildV31Data(snapshot);
  assert.deepEqual(output,input);
  const html=renderV31Fixture(template,snapshot);
  assert.equal(html.replace(rx,'[DATA]'),template.replace(rx,'[DATA]'));
  assert.deepEqual(JSON.parse([...html.matchAll(rx)][0][1]),output);
  assert.deepEqual(await repo.inspectStructuralEligibility(),[]);
  const count=async table=>(await local.db.prepare('SELECT count(*) n FROM '+table).first()).n;
  const dir=await mkdtemp(join(tmpdir(),'pusulamix-v31-d1-'));
  const dest=join(dir,'PusulaMix-V3.1-D1-Yerel-Onizleme.html');
  await writeFile(dest,html,{flag:'wx',mode:0o600});
  console.log(JSON.stringify({output:dest,stories:output.stories.length,localeRows:snapshot.stories.length,categories:snapshot.categories.length,subcategories:snapshot.subcategories.length,series:snapshot.series.length,questions:snapshot.questions.length,options:snapshot.options.length,correct:snapshot.answers.length,media:await count('media_usage'),jobs:await count('editorial_job'),publishCandidates:0,exactDataParity:true,exactNonDataHTMLParity:true}));
}finally{await local.dispose();}
