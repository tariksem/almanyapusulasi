const fs=require('node:fs');
const assert=require('node:assert/strict');
const {curatedRoutes,turkishOnlyRoutes}=require('./i18n-registry.js');
const groups=['priority','migration','family','finance-housing','career','commercial','tools','news'];
const urls=groups.flatMap(g=>[...fs.readFileSync('sitemap-'+g+'.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname));
const pathSet=new Set(urls);
const seenPaths=new Set();
const duplicatePaths=urls.filter(p=>seenPaths.has(p)||!seenPaths.add(p));
assert.deepEqual(duplicatePaths,[],'Duplicate sitemap paths: '+[...new Set(duplicatePaths)].join(', '));
const localizedPaths=[...pathSet].filter(p=>p.startsWith('/en/')||p.startsWith('/de/'));
const sourceForLocalized=p=>p.replace(/^\/(en|de)(?=\/)/,'')||'/';
const orphanLocalizedPaths=localizedPaths.filter(p=>!pathSet.has(sourceForLocalized(p))).sort();
assert.deepEqual(orphanLocalizedPaths,[],'Localized URLs without Turkish source: '+orphanLocalizedPaths.join(', '));
const turkish=[...pathSet].filter(p=>!p.startsWith('/en/')&&!p.startsWith('/de/')).sort();
const turkishOnlyPaths=turkishOnlyRoutes.map(route=>'/'+route+'/');
for(const p of turkishOnlyPaths){
 assert.ok(pathSet.has(p),'Turkish-only edition missing from the sitemap: '+p);
 assert.ok(!pathSet.has('/en'+p)&&!pathSet.has('/de'+p),'Turkish-only edition has an alternate in the sitemap: '+p);
}
const translationScope=turkish.filter(p=>!turkishOnlyPaths.includes(p));
const local=lang=>translationScope.filter(p=>pathSet.has('/'+lang+(p==='/'?'/':p)));
const en=local('en'),de=local('de');
const enSet=new Set(en),deSet=new Set(de);
const missingEnglishPaths=translationScope.filter(p=>!enSet.has(p));
const missingGermanPaths=translationScope.filter(p=>!deSet.has(p));
const singleLanguagePaths=translationScope.filter(p=>enSet.has(p)!==deSet.has(p));
const published=translationScope.filter(p=>enSet.has(p)&&deSet.has(p));
assert.ok(fs.existsSync('i18n-bulk-verification.json'),'Bulk translations may not count as complete before QA');
const bulkReport=JSON.parse(fs.readFileSync('i18n-bulk-verification.json','utf8'));
assert.equal(bulkReport.status,'automated-structural-functional-language-qa-passed');
assert.equal(bulkReport.routes,185-require('./news-retirements.js').routes.length-require('./load-bulk-translation-catalog.js')().promotedNewsRoutes.length);
assert.ok(Array.isArray(bulkReport.verifiedPaths),'Bulk verification must supply an array of verifiedPaths');
for(const p of bulkReport.verifiedPaths){
 assert.equal(typeof p,'string','Verified route must be a string');
 assert.match(p,/^\/(?:[a-z0-9-]+\/)*$/,'Verified route must be a canonical Turkish path: '+p);
 assert.ok(!p.startsWith('/en/')&&!p.startsWith('/de/'),'Localized route cannot masquerade as Turkish verification: '+p);
}
assert.equal(new Set(bulkReport.verifiedPaths).size,bulkReport.verifiedPaths.length,'Duplicate verified routes in bulk report');
const verified=new Set(['/',...curatedRoutes().map(route=>'/'+route+'/'),...bulkReport.verifiedPaths]);
const complete=published.filter(p=>verified.has(p));
const completeSet=new Set(complete);
const missing=translationScope.filter(p=>!completeSet.has(p));
const unpublishedPaths=translationScope.filter(p=>!enSet.has(p)||!deSet.has(p));
const publishedButUnverifiedPaths=published.filter(p=>!verified.has(p));
const verificationOnlyPaths=[...verified].filter(p=>!pathSet.has(p)).sort();
// Structural publication and editorial equivalence are distinct acceptance criteria.
// Expose every claimed verified path missing from the source sitemap, without
// silently treating its EN/DE editions as independently reviewed translations.
const invalidVerificationClaims=bulkReport.verifiedPaths.filter(p=>!pathSet.has(p)).sort();
const unreviewedPublishedPaths=[...published];
const coverage={
  date:new Date().toISOString().slice(0,10),
  turkishPages:turkish.length,
  turkishOnlyPaths,
  englishPages:en.length,
  germanPages:de.length,
  completeTopics:complete.length,
  remainingTopics:missing.length,
  missingEnglishPaths,
  missingGermanPaths,
  singleLanguagePaths,
  orphanLocalizedPaths,
  duplicatePaths,
  publishedButUnverified:publishedButUnverifiedPaths,
  unpublishedPaths,
  verificationOnlyPaths,
  invalidVerificationClaims,
  unreviewedPublishedPaths,
  editorialReviewEvidence:'not-provided',
  qualityGateStatus:'independent-content-functional-seo-design-and-deployment-review-pending',
  qualityGates:{
    editorialTranslationReviewed:false,
    newsAndCategoriesReviewed:false,
    formsSearchAndCalculatorsReviewed:false,
    languageSwitchingReviewed:false,
    seoReviewed:false,
    v41DesignAndLogoReviewed:false,
    productionDeploymentVerified:false
  },
  completePaths:complete,
  missingPaths:missing
};
for(const p of published){
 const tr=p==='/'?'index.html':p.slice(1)+'index.html';
 for(const lang of ['en','de']){
  const loc=lang+(p==='/'?'/index.html':p+'index.html');
  assert.ok(fs.existsSync(loc),'Localized URL indexed without corresponding file: '+loc);
 }
 assert.ok(fs.existsSync(tr),'Turkish source missing for '+p);
}
const essential=['/','/blue-card/','/chancenkarte-firsat-karti/','/kindergeld/','/familienversicherung/','/blue-card-suresiz-oturum/','/almanya-saglik-sigortasi-gkv-pkv/','/almanyada-ev-kiralama-rehberi/'];
for(const p of essential)assert.ok(completeSet.has(p),'Essential EN/DE parity missing: '+p);
fs.writeFileSync('i18n-coverage.json',JSON.stringify(coverage,null,2)+'\n');
console.log('i18n coverage: '+complete.length+'/'+translationScope.length+' multilingual-scope source URLs have EN and DE editions; '+turkishOnlyPaths.length+' Turkish-only editions; '+missing.length+' still need translation.');
console.log('Missing EN: '+missingEnglishPaths.length+'; missing DE: '+missingGermanPaths.length+'; single-language: '+singleLanguagePaths.length+'.');
console.log('Unpublished: '+unpublishedPaths.length+'; published but unverified: '+publishedButUnverifiedPaths.length+'; verification paths absent from sitemap: '+verificationOnlyPaths.length+'.');
console.log('Remaining pages sample: '+missing.slice(0,20).join(', '));
