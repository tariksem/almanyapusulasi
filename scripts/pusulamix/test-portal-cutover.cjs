'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs');
const {magazine,cat,cats,retiredRoots,homeSection,integrateHome,validateHome,redirectHtml,rewritePortalLinks}=require('./portal-cutover.cjs');
test('the legacy news section is replaced in every language and on repeated generation',()=>{
 for(const lang of ['tr','de','en']){
  const old='<main><section class="section news-home" id="news"><div><a class="news-card" href="/haberler/foo/">Old</a><!-- AP_HOME_NEWS_START --><!-- AP_HOME_NEWS_END --><!-- AP_HOME_CREDITS_START --><details><ul><li>Rheinpanorama_mit_Hohenzollernbr</li><li>removed news photo</li></ul></details><!-- AP_HOME_CREDITS_END --></div></section></main>';
  const transformed=integrateHome(old,lang);
  assert.equal(validateHome(transformed,lang),6);
  assert.equal(integrateHome(transformed,lang),transformed);
  assert(transformed.includes('Rheinpanorama_mit_Hohenzollernbr'));
  assert(!transformed.includes('removed news photo'));
  for(const [id] of cats)assert(transformed.includes(cat(lang,id)));
 }
});
test('exact old root redirects never affect any article, feed or guide paths',()=>{
 assert.equal(Object.keys(retiredRoots).length,9);
 assert(!retiredRoots['/haberler/story/']);
 for(const lang of ['tr','en','de']){
  const prefix=lang==='tr'?'':'/'+lang;
  const root=prefix+'/haberler/';
  const story=root+'story/';
  const h='<a href="'+root+'">Haberler</a><a href="'+story+'">Haber</a><a href="/rss.xml">RSS</a>';
  const updated=rewritePortalLinks(h);
  assert(updated.includes('href="'+magazine(lang)+'"'));
  assert(updated.includes('>PusulaMix</a>'));
  assert(updated.includes('href="'+story+'">Haber</a>'));
  assert(updated.includes('href="/rss.xml">RSS</a>'));
  assert(redirectHtml(lang).includes('url='+magazine(lang)));
 }
});
test('checked-in localized home source and homepage HTML match the cutover',()=>{
 const source=JSON.parse(fs.readFileSync('data/home-v53.json','utf8'));
 for(const lang of ['tr','en','de']){
  assert.equal(validateHome(source[lang],lang),6);
  assert.equal(validateHome(fs.readFileSync((lang==='tr'?'':lang+'/')+'index.html','utf8'),lang),6);
 }
});

test('only changed UI assets receive cache-busting release version',()=>{
 const {versionAssets}=require('./portal-cutover.cjs');
 const sha='a'.repeat(40);
 const html='<script src="/assets/js/analytics-consent.js"></script><link href="/assets/home-v53.css?v=old"><script src="/assets/js/i18n-core.js"></script>';
 const updated=versionAssets(html,sha);
 assert(updated.includes('/assets/js/analytics-consent.js?v='+sha));
 assert(updated.includes('/assets/home-v53.css?v='+sha));
 assert(updated.includes('/assets/js/i18n-core.js"'));
 assert.equal(versionAssets(updated,sha),updated);
});

test('life hub retirement is strictly TR/DE root only, with English guide index and all article paths intact',()=>{
 const {lifeRetiredRoots}=require('./portal-cutover.cjs');
 assert.equal(Object.keys(lifeRetiredRoots).length,6);
 for(const lang of ['tr','de']){
  const prefix=lang==='tr'?'':'/de';
  const base=prefix+'/almanyada-yasam/';
  for(const old of [base,base.slice(0,-1),base+'index.html'])assert.equal(lifeRetiredRoots[old],cat(lang,'hayat'));
  const original='<a href="'+base+'#discover">Return</a><a href="'+base+'cop-ayristirma-takvimi/">Guide</a>';
  const transformed=rewritePortalLinks(original);
  assert(transformed.includes('href="'+cat(lang,'hayat')+'#discover"'));
  assert(transformed.includes('href="'+base+'cop-ayristirma-takvimi/"'));
  assert.equal(rewritePortalLinks(transformed),transformed);
  assert(redirectHtml(lang,'life').includes('url='+cat(lang,'hayat')));
 }
 const en='<a href="/en/almanyada-yasam/">Everyday guides</a><a href="/en/almanyada-yasam/kita-ve-okul/">School</a>';
 assert.equal(rewritePortalLinks(en),en);
});
test('retired homepage life band is absent but old fragment anchor remains',()=>{
 const source=JSON.parse(fs.readFileSync('data/home-v53.json','utf8'));
 for(const lang of ['tr','de','en']){
  const h=source[lang];
  assert(!h.includes('class="block life-band"'));
  assert(h.includes('id="life"'));
  assert.equal(validateHome(h,lang),6);
 }
 assert(source.en.includes('href="/en/almanyada-yasam/">Everyday guides'));
});
