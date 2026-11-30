'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {validateNewsSource,legacyFingerprint}=require('../scripts/news-source-policy.js');
const legacy=new Set();
function fixture(overrides={}){
  const story={source:'https://www.vzbv.de/pressemitteilungen/verbraucherschutz',sourceName:'vzbv',sourceDate:'2026-11-30',legalStatus:'proposal',additionalSources:[],...overrides};
  const status={source:story.source,sourceDate:story.sourceDate,legalStatus:story.legalStatus,verifiedOn:'2026-11-30',topic:'money',sourceReview:{sourceUrl:story.source,publisher:story.sourceName,publisherUrl:'https://www.vzbv.de/ueber-uns',kind:'primary',method:'original-publication',verifiedOn:'2026-11-30',risk:'legal-financial',notes:'Original statement checked; this is a proposal, not enacted law.',supportingSources:[]}};
  return {story,status};
}
function verify(f,b=legacy){return validateNewsSource('test-story',f.story,f.status,b);}
test('previously excluded publisher can be the primary source for its own proposal',()=>verify(fixture()));
test('firsthand local reporting on a previously unlisted domain',()=>{
  const f=fixture({source:'https://www.example-newsroom.de/local/transport',sourceName:'Local newsroom',legalStatus:'reported_event'});
  Object.assign(f.status,{topic:'local'});Object.assign(f.status.sourceReview,{publisherUrl:'https://www.example-newsroom.de/impressum',kind:'reporting',method:'firsthand-report',risk:'standard'});verify(f);
});
test('new source cannot pass without editorial review',()=>{const f=fixture();delete f.status.sourceReview;assert.throws(()=>verify(f),/missing evidence/);});
test('legal reporting without official primary evidence fails; cited evidence passes',()=>{
  const f=fixture({source:'https://www.newsroom.de/politik/bill',sourceName:'Newsroom',legalStatus:'government_bill_not_enacted'});
  Object.assign(f.status.sourceReview,{publisherUrl:'https://www.newsroom.de/impressum',kind:'reporting',method:'firsthand-report'});
  assert.throws(()=>verify(f),/primary evidence/);
  const url='https://www.bundestag.de/dokumente/gesetz';
  f.status.sourceReview.supportingSources.push({url,kind:'official',publisher:'Bundestag',verifiedOn:'2026-11-30',supports:'Bill status'});
  assert.throws(()=>verify(f),/additionalSources/);
  f.story.additionalSources.push({url,name:'Bundestag',date:'2026-11-30'});verify(f);
});
test('financial reporting requires primary evidence even with ordinary status',()=>{
  const f=fixture({legalStatus:'reported_event'});Object.assign(f.status.sourceReview,{kind:'reporting',method:'firsthand-report',risk:'standard'});
  assert.throws(()=>verify(f),/primary evidence/);
});
test('official legal status must have official evidence',()=>{
  const f=fixture({legalStatus:'in_force'});assert.throws(()=>verify(f),/official evidence/);
});
test('corroborated report requires independent cited publication',()=>{
  const f=fixture({legalStatus:'reported_event'});Object.assign(f.status,{topic:'local'});Object.assign(f.status.sourceReview,{kind:'reporting',method:'corroborated-report',risk:'standard'});
  assert.throws(()=>verify(f),/independent corroboration/);
  const url='https://www.other-newsroom.de/news/response';f.story.additionalSources.push({url,name:'Second newsroom',date:'2026-11-30'});
  f.status.sourceReview.supportingSources.push({url,publisher:'Second newsroom',kind:'reporting',verifiedOn:'2026-11-30',supports:'Event date and outcome'});verify(f);
});
test('source URL and review chronology must match',()=>{
  const f=fixture();f.status.sourceReview.sourceUrl+='-other';assert.throws(()=>verify(f),/URL mismatch/);f.status.sourceReview.sourceUrl=f.story.source;
  f.status.sourceReview.verifiedOn='2026-11-29';assert.throws(()=>verify(f),/verification date/);
});
test('reject insecure, private, or non-article URLs',()=>{
  for(const source of ['http://newsroom.de/story','https://127.0.0.1/story','https://localhost/story','https://publisher.test/a','https://newsroom.de/','https://user:pass@newsroom.de/story']){
    const f=fixture({source});assert.throws(()=>verify(f));}
});
test('migration fingerprints authorize only exact legacy record, not another URL or changed legal status',()=>{
  const f=fixture();delete f.status.sourceReview;const b=new Set([legacyFingerprint('test-story',f.story)]);verify(f,b);
  const next=fixture({source:f.story.source+'-other'});delete next.status.sourceReview;assert.throws(()=>verify(next,b),/missing evidence/);
  const changed=fixture({legalStatus:'in_force'});delete changed.status.sourceReview;assert.throws(()=>verify(changed,b),/missing evidence/);
  assert.throws(()=>validateNewsSource('another-slug',f.story,f.status,b),/missing evidence/);
});
