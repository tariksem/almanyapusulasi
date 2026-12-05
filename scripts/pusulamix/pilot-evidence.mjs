/** Private real-source draft review. Never an editorial PASS, release projection or production importer.
 * All rows remain fixture=1 and media rights pending. Only explicitly allowlisted preview fields are rendered.
 */
import {canonicalJSON,hashJSON,readRevision,PILOT_FORMATS} from './release-projection.mjs';
import {buildV31Data} from './v31-bridge.mjs';
const need=(v,m)=>{if(!v)throw Error(m);};
const id=x=>typeof x==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x);
const text=x=>typeof x==='string'&&x.trim().length>0&&x.length<=10000;
const bi=x=>x&&Object.keys(x).sort().join(',')==='de,tr'&&text(x.tr)&&text(x.de);
const instant=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/.test(x)&&Number.isFinite(Date.parse(x));
const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x));
const unix=x=>Math.floor(Date.parse(x)/1000);
export const safeSourceUrl=x=>{try{const u=new URL(x);return u.protocol==='https:'&&u.username===''&&u.password===''&&u.port===''&&!u.search&&!u.hash&&u.pathname!=='/'&&u.href===x;}catch{return false;}};
const keys=(obj,expected)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).sort().join('|')===[...expected].sort().join('|');
export const pilotDigest=(story,review)=>hashJSON({mode:'private-pilot',story,review});
export function validatePilotEvidence(data,evidence){
  need(data?.stories?.length&&data.stories.length<=50&&keys(evidence,data.stories.map(s=>s.id)),'exact pilot evidence set');
  for(const s of data.stories){
    const r=evidence[s.id];
    need(s.prototype===true&&PILOT_FORMATS.includes(s.format)&&s.kind!== 'preference','private pilot format only');
    need(keys(r,['mode','status','aiSupported','independentReview','checkedAt','sources','claims','editorialNotes','asset','expiresAt'])&&r.mode==='private-pilot'&&r.status==='HOLD'&&r.aiSupported===true&&r.independentReview==='pending'&&instant(r.checkedAt)&&text(r.editorialNotes)&&(r.expiresAt===null||instant(r.expiresAt)&&unix(r.expiresAt)>unix(r.checkedAt)),'pilot must remain HOLD');
    const a=r.asset;
    need(keys(a,['id','status','provenance','alt','caption','holder','source','allowedUse','sha256'])&&id(a.id)&&a.id===s.art&&a.status==='pending'&&a.provenance==='ai-assisted-original-illustration'&&bi(a.alt)&&bi(a.caption)&&text(a.holder)&&text(a.source)&&Array.isArray(a.allowedUse)&&a.allowedUse.length===1&&a.allowedUse[0]==='private-preview'&&/^[0-9a-f]{64}$/.test(a.sha256??''),'private draft asset');
    need((s.questions??[]).every(q=>q.options.every(o=>!o.art)),'pilot cover only');
    need(Array.isArray(r.sources)&&r.sources.length>0&&r.sources.length<=20&&new Set(r.sources.map(x=>x.id)).size===r.sources.length&&new Set(r.sources.map(x=>x.url)).size===r.sources.length,'unique exact source records');
    const sources=new Map();
    for(const src of r.sources){
      need(keys(src,['id','url','publisher','kind','independenceGroup','checkedAt','publishedAt','access','locator','note','terms'])&&id(src.id)&&safeSourceUrl(src.url)&&text(src.publisher)&&['primary','secondary'].includes(src.kind)&&text(src.independenceGroup)&&instant(src.checkedAt)&&unix(src.checkedAt)<=unix(r.checkedAt)&&(src.publishedAt===null||date(src.publishedAt)&&unix(src.publishedAt)<=unix(src.checkedAt))&&src.access==='exact-page-web-retrieval'&&text(src.locator)&&text(src.note)&&text(src.terms),'invalid pilot source record');
      sources.set(src.id,src);
    }
    need(Array.isArray(r.claims)&&r.claims.length>0&&r.claims.length<=100&&new Set(r.claims.map(x=>x.id)).size===r.claims.length,'claim set');
    const used=new Set();
    for(const c of r.claims){
      need(keys(c,['id','fact','sources','scope'])&&id(c.id)&&text(c.fact)&&text(c.scope)&&Array.isArray(c.sources)&&c.sources.length&&new Set(c.sources).size===c.sources.length&&c.sources.every(x=>sources.has(x)),'claim/source mapping');
      c.sources.forEach(x=>used.add(x));
    }
    need(used.size===sources.size,'unused evidence source');
  }
  return evidence;
}
export function pilotStatements(make,story,r,revision){
  const sid=story.id,sourceKey=id=>sid+':'+id,stmts=[];
  for(const s of r.sources)stmts.push(make('INSERT INTO source VALUES(?,?,?,?,?,?)',sourceKey(s.id),s.url,s.publisher,unix(s.checkedAt),s.publishedAt===null?null:unix(s.publishedAt),'private-pilot-evidence:'+sourceKey(s.id)));
  for(const c of r.claims){
    stmts.push(make('INSERT INTO claim VALUES(?,?,?,?)',sid,revision,c.id,canonicalJSON({fact:c.fact,scope:c.scope})));
    for(const source of c.sources)stmts.push(make('INSERT INTO claim_source VALUES(?,?,?,?)',sid,revision,c.id,sourceKey(source)));
  }
  stmts.push(make('INSERT INTO pm_revision_review VALUES(?,?,?)',sid,revision,canonicalJSON(r)));
  return stmts;
}
/** Reads the sealed private draft evidence and validates that it still matches the exact stored draft.
 * Does not call the release verifier: pilot fixture identity is intentionally ineligible.
 */
export async function readPilotReview(db,snapshot){
  const data=buildV31Data(snapshot),reviews={},projection={};
  for(const story of data.stories){
    const s=await readRevision(db,story.id,1),r=s.review;
    need(s.head.fixture===1&&s.head.sealed===1&&s.head.latest===1&&s.head.policy_version==='private-pilot-v31'&&pilotDigest(story,r)===s.head.digest,'sealed pilot digest or identity mismatch');
    need(s.qa.length===0&&s.media.length===1&&s.media[0].rights_status==='pending','pilot must have no QA or rights PASS');
    const expectedSources=r.sources.map(src=>({source_id:story.id+':'+src.id,url:src.url,publisher:src.publisher,checked_at:unix(src.checkedAt),published_at:src.publishedAt===null?null:unix(src.publishedAt),evidence_ref:'private-pilot-evidence:'+story.id+':'+src.id})).sort((a,b)=>a.source_id.localeCompare(b.source_id,'en'));
    const by=(a,b)=>a.source_id<b.source_id?-1:a.source_id>b.source_id?1:0;
    need(canonicalJSON(s.sources.slice().sort(by))===canonicalJSON(expectedSources.sort(by)),'pilot source rows changed');
    const expectedClaims=r.claims.map(c=>({claim_id:c.id,fact_json:canonicalJSON({fact:c.fact,scope:c.scope})})).sort((a,b)=>a.claim_id<b.claim_id?-1:a.claim_id>b.claim_id?1:0);
    need(canonicalJSON(s.claims)===canonicalJSON(expectedClaims),'pilot claim rows changed');
    const links=r.claims.flatMap(c=>c.sources.map(x=>({claim_id:c.id,source_id:story.id+':'+x}))).sort((a,b)=>a.claim_id<b.claim_id?-1:a.claim_id>b.claim_id?1:by(a,b));
    need(canonicalJSON(s.links)===canonicalJSON(links),'pilot claim links changed');
    need(s.media[0].asset_id===r.asset.id&&s.media[0].asset_ref==='pusulamix/assets/image-'+r.asset.sha256.slice(0,16)+'.webp'&&s.media[0].alt_tr===r.asset.alt.tr&&s.media[0].alt_de===r.asset.alt.de,'pilot media identity mismatch');
    reviews[story.id]=r;
    projection[story.id]={mode:'private-pilot',status:'HOLD',checkedAt:r.checkedAt,expiresAt:r.expiresAt,asset:{sha256:r.asset.sha256,alt:r.asset.alt,caption:r.asset.caption},sources:r.sources.map(src=>({url:src.url,publisher:src.publisher,publishedAt:src.publishedAt,checkedAt:src.checkedAt}))};
  }
  validatePilotEvidence(data,reviews);
  return projection;
}
export function validatePilotProjection(data,p){
  need(keys(p,data.stories.map(s=>s.id)),'exact pilot projection set');
  for(const s of data.stories){
    const r=p[s.id];
    need(keys(r,['mode','status','checkedAt','expiresAt','asset','sources'])&&r.mode==='private-pilot'&&r.status==='HOLD'&&instant(r.checkedAt)&&(r.expiresAt===null||instant(r.expiresAt))&&keys(r.asset,['sha256','alt','caption'])&&/^[a-f0-9]{64}$/.test(r.asset.sha256)&&bi(r.asset.alt)&&bi(r.asset.caption)&&Array.isArray(r.sources)&&r.sources.length>0&&r.sources.every(x=>keys(x,['url','publisher','publishedAt','checkedAt'])&&safeSourceUrl(x.url)&&text(x.publisher)&&(x.publishedAt===null||date(x.publishedAt))&&instant(x.checkedAt)),'unsafe pilot projection');
  }
  return p;
}
