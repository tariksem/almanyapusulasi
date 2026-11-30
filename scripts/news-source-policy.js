'use strict';
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {isIP}=require('node:net');

const kinds=new Set(['official','primary','reporting']);
const methods=new Set(['original-publication','firsthand-report','corroborated-report']);
const reviewedDate=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
const hasText=value=>typeof value==='string'&&value.trim().length>0;
const host=url=>url.hostname.toLowerCase().replace(/^www\./,'');
function publicUrl(value,label,article=true){
  assert.ok(typeof value==='string'&&value===value.trim(),label+' URL missing');
  const url=new URL(value);
  assert.ok(url.protocol==='https:'&&!url.username&&!url.password&&!url.port,label+' needs a public HTTPS URL');
  const hn=host(url);
  assert.ok(/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9-]+$/.test(hn)&&!isIP(hn)&&!/\.(?:localhost|local|test|invalid|example|internal|onion)$/.test(hn),label+' needs a public publisher hostname');
  if(article)assert.ok(url.pathname!=='/'||url.search,label+' needs a specific publication URL');
  return url;
}
function legacyFingerprint(slug,story){
  return createHash('sha256').update(JSON.stringify([slug,story.source,story.sourceDate,story.legalStatus])).digest('hex');
}
function validateNewsSource(slug,story,status,legacyFingerprints){
  const label=slug+' source review';
  assert.equal(status.source,story.source,label+' source mismatch');
  assert.equal(status.sourceDate,story.sourceDate,label+' source date mismatch');
  assert.equal(status.legalStatus,story.legalStatus,label+' legal status mismatch');
  const source=publicUrl(story.source,label);
  // Migration only: exact previously accepted records, not blanket publisher permissions.
  // Never append hashes to this snapshot for new or changed sources.
  if(!status.sourceReview&&legacyFingerprints.has(legacyFingerprint(slug,story)))return;
  const r=status.sourceReview;
  assert.ok(r&&typeof r==='object',label+' missing evidence record');
  assert.equal(r.sourceUrl,story.source,label+' URL mismatch');
  assert.ok(hasText(r.publisher),label+' publisher missing');
  if(story.sourceName)assert.equal(r.publisher,story.sourceName,label+' publisher mismatch');
  publicUrl(r.publisherUrl,label+' publisher identity',false);
  assert.ok(kinds.has(r.kind),label+' unknown source kind');
  assert.ok(methods.has(r.method),label+' unknown verification method');
  assert.ok(r.kind==='reporting'?r.method!=='original-publication':r.method==='original-publication',label+' source kind/method mismatch');
  assert.ok(reviewedDate(story.sourceDate)&&reviewedDate(r.verifiedOn)&&reviewedDate(status.verifiedOn)&&story.sourceDate<=r.verifiedOn&&r.verifiedOn<=status.verifiedOn,label+' invalid verification date');
  assert.ok(r.risk==='standard'||r.risk==='legal-financial',label+' risk missing');
  assert.ok(hasText(r.notes)&&r.notes.trim().length>=20,label+' claim-specific verification notes required');
  assert.ok(Array.isArray(r.supportingSources),label+' supporting sources must be an array');
  const seen=new Set([story.source]);
  for(const s of r.supportingSources){
    publicUrl(s.url,label+' supporting source');
    assert.ok(!seen.has(s.url),label+' duplicate evidence URL');seen.add(s.url);
    assert.ok(kinds.has(s.kind)&&hasText(s.publisher)&&hasText(s.supports),label+' incomplete supporting evidence');
    assert.ok(reviewedDate(s.verifiedOn)&&s.verifiedOn<=status.verifiedOn,label+' invalid supporting verification date');
    assert.ok((story.additionalSources||[]).some(a=>a.url===s.url),label+' supporting source must also appear in additionalSources');
  }
  if(r.method==='corroborated-report'){
    assert.ok(r.supportingSources.some(s=>host(new URL(s.url))!==host(source)),label+' independent corroboration required');
  }
  const ordinaryStatuses=new Set(['reported_event','reported_offer','announced_event','proposal']);
  const highRisk=r.risk==='legal-financial'||status.topic==='money'||!ordinaryStatuses.has(story.legalStatus);
  const primary=r.kind!=='reporting'||r.supportingSources.some(s=>s.kind!=='reporting');
  if(highRisk)assert.ok(primary,label+' legal/financial or official claims need primary evidence');
  const legislative=/^(?:government_bill|bundestag_|bundesrat_|parliament_|promulgated|in_force|cabinet_decision|effective_date_announced|temporary_tax_reduction)/.test(story.legalStatus);
  if(legislative)assert.ok(r.kind==='official'||r.supportingSources.some(s=>s.kind==='official'),label+' legislative status needs official evidence');
}
module.exports={validateNewsSource,legacyFingerprint};
