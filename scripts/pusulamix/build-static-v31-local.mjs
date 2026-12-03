/** Local-only V3.1 SSG proof. Uses trusted private original HTML, explicit slots and legacy route inventory.
 * Exports a private noindex artifact in a new OS temporary directory; manifest is outside it.
 */
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {freshLocalD1} from './local-d1-runtime.mjs';
import {importV31Fixture} from './fixture-v31-import.mjs';
import {createRepository} from './repository.mjs';
import {buildStaticFixture} from './static-v31.mjs';
const [source,layoutPath,inventoryPath,...rest]=process.argv.slice(2);
if(!source||!layoutPath||!inventoryPath||rest.length)throw Error('Usage: node build-static-v31-local.mjs <trusted-v31.html> <layout.json> <legacy-inventory.json>');
const [template,layout,inventory]=await Promise.all([readFile(source,'utf8'),readFile(layoutPath,'utf8').then(JSON.parse),readFile(inventoryPath,'utf8').then(JSON.parse)]);
const matches=[...template.matchAll(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/g)];assert.equal(matches.length,1);
const fixture=JSON.parse(matches[0][1]);
const local=await freshLocalD1();
try{
  await importV31Fixture(local.db,fixture);const repo=createRepository(local.db),snapshot=await repo.readFixtureV31Preview();
  assert.deepEqual(await repo.inspectStructuralEligibility(),[]);
  assert.equal(inventory.repo,'tariksem/almanyapusulasi');
  const occupied=[...inventory.all_index_routes,...Object.keys(inventory.redirects),...inventory.news_sitemap_routes,...(inventory.legacy_redirect_aliases??[]).map(x=>x.path)];
  const result=await buildStaticFixture(snapshot,template,{layout,occupied});
  const metadata={purpose:'private-fixture',pages:result.pages,files:result.allowlist.files,formatCoverage:result.coverage};
  await writeFile(join(result.parent,'PRIVATE-build-audit.json'),JSON.stringify(metadata,null,2),{flag:'wx'});
  console.log(JSON.stringify({output:result.output,parent:result.parent,legacyOccupied:new Set(occupied).size,pages:result.audit.pages,assets:result.audit.assets,files:result.audit.files,formats:result.coverage.filter(c=>c.implemented).map(c=>c.id),held:result.coverage.filter(c=>!c.implemented).map(c=>c.id),publishCandidates:0}));
}finally{await local.dispose();}
