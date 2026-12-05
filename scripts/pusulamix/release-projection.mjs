/** Isolated release-candidate contract. No production publisher, fetch, or real editorial verification.
 * D1 data and attestations must come from an authenticated private service in production.
 */
import {createHash} from 'node:crypto';
import {route,other,LOCALES} from './routes.mjs';
import {readFileSync} from 'node:fs';
const registry=JSON.parse(readFileSync(new URL('./formats.json',import.meta.url),'utf8'));
export const PILOT_FORMATS=Object.freeze(Object.keys(registry).filter(id=>registry[id].pilot==='candidate'));
const origin='https://almanyapusulasi.de';
export function requireThat(ok,msg){if(!ok)throw new Error(msg);}
const nonempty=x=>typeof x==='string'&&x.trim().length>0;
const int=x=>Number.isSafeInteger(x)&&x>=0;
const id=x=>typeof x==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x);
export const isHash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const bi=x=>exact(x,LOCALES)&&LOCALES.every(l=>cleanText(x[l],500));
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join('|')===[...keys].sort().join('|');
export function canonicalJSON(x){
  if(x===null||typeof x==='string'||typeof x==='boolean')return JSON.stringify(x);
  if(typeof x==='number'){requireThat(Number.isFinite(x),'invalid number');return JSON.stringify(x);}
  if(Array.isArray(x))return '['+x.map(canonicalJSON).join(',')+']';
  requireThat(x&&typeof x==='object'&&Object.getPrototypeOf(x)!==null&&[Object.prototype].includes(Object.getPrototypeOf(x)),'non-JSON value');
  return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonicalJSON(x[k])).join(',')+'}';
}
export const hashJSON=x=>createHash('sha256').update(canonicalJSON(x)).digest('hex');
const rowObjects=r=>{requireThat(r?.success===true&&Array.isArray(r.results),'D1 query failed');return r.results.map(x=>({...x}));};
export async function readRevision(db,storyId,revision){
  requireThat(id(storyId)&&int(revision)&&revision>0,'revision identity');
  const q=(sql,...args)=>db.prepare(sql).bind(...args),args=[storyId,revision];
  const base=' WHERE story_id=? AND revision=?';
  const statements=[
    q(`SELECT s.story_id,s.semantic_key,s.category_id,s.sub_id,s.format_id,s.series_id,s.geography,s.risk,s.fixture,s.locale_policy,
      c.label_tr category_tr,c.label_de category_de,sc.label_tr sub_tr,sc.label_de sub_de,se.label_tr series_tr,se.label_de series_de,
      r.revision,r.digest,r.policy_version,r.created_at,r.expires_at,r.sealed,
      (SELECT max(x.revision) FROM story_revision x WHERE x.story_id=s.story_id) latest
      FROM story s JOIN story_revision r USING(story_id) JOIN category c ON c.category_id=s.category_id
      JOIN subcategory sc ON sc.category_id=s.category_id AND sc.sub_id=s.sub_id
      LEFT JOIN series se ON se.series_id=s.series_id WHERE s.story_id=? AND r.revision=?`,...args),
    q('SELECT locale,title,teaser,blocks_json,path FROM story_locale'+base+' ORDER BY locale',...args),
    q('SELECT claim_id,fact_json FROM claim'+base+' ORDER BY claim_id',...args),
    q('SELECT claim_id,source_id FROM claim_source'+base+' ORDER BY claim_id,source_id',...args),
    q('SELECT DISTINCT s.* FROM source s JOIN claim_source cs USING(source_id) WHERE cs.story_id=? AND cs.revision=? ORDER BY s.source_id',...args),
    q('SELECT asset_id,asset_ref,rights_status,rights_ref,expires_at,alt_tr,alt_de FROM media_usage'+base+' ORDER BY asset_id',...args),
    q('SELECT question_id,kind,text_tr,text_de,explanation_tr,explanation_de FROM question'+base+' ORDER BY question_id',...args),
    q('SELECT question_id,option_id,text_tr,text_de,art_ref,alt_tr,alt_de FROM option_choice'+base+' ORDER BY question_id,option_id',...args),
    q('SELECT question_id,option_id FROM answer_key'+base+' ORDER BY question_id',...args),
    q('SELECT review_json FROM pm_revision_review'+base,...args),
    q('SELECT gate,digest,policy_version,status,reviewer,evidence_ref,reviewed_at FROM qa_result'+base+' ORDER BY gate',...args)
  ];
  const res=await db.batch(statements);requireThat(res.length===statements.length,'incomplete revision batch');
  const [head,locales,claims,links,sources,media,questions,options,answers,review,qa]=res.map(rowObjects);
  requireThat(head.length===1&&review.length===1,'missing revision or release review metadata');
  return {head:head[0],locales,claims,links,sources,media,questions,options,answers,review:JSON.parse(review[0].review_json),qa};
}
export function revisionDigest(s){
  const {digest,sealed,latest,...identity}=s.head;
  // Exact sealed private meaning, including source/evidence references, rights declarations and public labels.
  return hashJSON({identity,locales:s.locales,claims:s.claims,links:s.links,sources:s.sources,media:s.media,
    questions:s.questions,options:s.options,answers:s.answers,review:s.review});
}
function httpsUrl(value,domains){
  try{const u=new URL(value);return u.protocol==='https:'&&u.username===''&&u.password===''&&u.port===''&&u.search===''&&u.hash===''&&u.pathname!=='/'&&domains.includes(u.hostname)&&u.href===value;}catch{return false;}
}
const assetPath=/^pusulamix\/assets\/image-[a-f0-9]{16}\.(?:jpeg|png|webp)$/;
const freshSeconds=id=>['brief','explain'].includes(id)?6*3600:180*86400;
const cleanText=(x,max=20000)=>nonempty(x)&&x.length<=max&&!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(x);
function pairs(a,b){return {tr:a,de:b};}
export function verifyRevision(s,{policyVersion,editor,now,sourceDomains}){
  const h=s.head,m=s.review;
  requireThat(int(now)&&nonempty(policyVersion)&&nonempty(editor)&&Array.isArray(sourceDomains)&&sourceDomains.length>0,'policy context');
  requireThat(h.fixture===0&&h.risk==='low'&&h.locale_policy==='tr-de'&&h.sealed===1&&h.latest===h.revision,'not a current low-risk sealed non-fixture revision');
  requireThat(h.policy_version===policyVersion&&int(h.created_at)&&h.created_at<=now&&int(h.expires_at)&&h.expires_at>now,'policy or revision expiry');
  requireThat(PILOT_FORMATS.includes(h.format_id),'format held by pilot');
  requireThat(revisionDigest(s)===h.digest&&isHash(h.digest),'sealed content digest mismatch');
  requireThat(exact(m,['producer','aiSupported','disclosure','sources','assets'])&&nonempty(m.producer)&&m.producer!==editor&&typeof m.aiSupported==='boolean','independent producer/editor required');
  requireThat(bi(m.disclosure)&&LOCALES.every(l=>cleanText(m.disclosure[l],400)),'bilingual disclosure required');
  requireThat(s.qa.length===10&&s.qa.every((q,i)=>q.gate===i&&q.status==='PASS'&&q.digest===h.digest&&q.policy_version===policyVersion&&q.reviewer===editor&&nonempty(q.evidence_ref)&&int(q.reviewed_at)&&q.reviewed_at>=h.created_at&&q.reviewed_at<=now),'K0-K9 missing, stale, held or non-independent');
  requireThat(s.locales.length===2&&new Set(s.locales.map(x=>x.locale)).size===2&&LOCALES.every(l=>s.locales.some(x=>x.locale===l)),'TR/DE pair');
  let validUntil=h.expires_at;
  requireThat(s.claims.length>0&&s.sources.length>0&&s.links.length>0&&exact(m.sources,s.sources.map(x=>x.source_id)),'claim/source evidence required');
  for(const src of s.sources){
    const r=m.sources[src.source_id];
    requireThat(httpsUrl(src.url,sourceDomains)&&cleanText(src.publisher,200)&&nonempty(src.evidence_ref)&&int(src.checked_at)&&src.checked_at<=now&&src.checked_at+freshSeconds(h.format_id)>now,'source stale or unauthorized');
    requireThat(src.published_at===null||(int(src.published_at)&&src.published_at<=src.checked_at),'source timestamp');
    requireThat(exact(r,['kind','independenceGroup','access','contradiction','termsEvidence'])&&['primary','secondary'].includes(r.kind)&&nonempty(r.independenceGroup)&&r.access==='verified-exact'&&r.contradiction==='clear'&&nonempty(r.termsEvidence),'source review incomplete');
    validUntil=Math.min(validUntil,src.checked_at+freshSeconds(h.format_id));
  }
  for(const c of s.claims){
    const fact=JSON.parse(c.fact_json);requireThat(fact&&typeof fact==='object'&&!Array.isArray(fact),'claim fact invalid');
    const refs=s.links.filter(link=>link.claim_id===c.claim_id).map(link=>m.sources[link.source_id]);
    requireThat(refs.length&&refs.every(Boolean)&&(refs.some(x=>x.kind==='primary')||new Set(refs.map(x=>x.independenceGroup)).size>=2),'claim lacks independent evidence');
  }
  requireThat(s.media.length>0&&exact(m.assets,s.media.map(x=>x.asset_id)),'media review required');
  const media=s.media.map(a=>{
    const v=m.assets[a.asset_id];
    requireThat(a.rights_status==='cleared'&&nonempty(a.rights_ref)&&int(a.expires_at)&&a.expires_at>now&&cleanText(a.alt_tr,500)&&cleanText(a.alt_de,500),'asset rights hold or expired');
    requireThat(exact(v,['sha256','holder','license','sourceUrl','allowedUse','territory','attribution','caption','provenance','personConsent','checkedAt','role'])&&
      isHash(v.sha256)&&assetPath.test(a.asset_ref)&&a.asset_ref.includes(v.sha256.slice(0,16))&&nonempty(v.holder)&&nonempty(v.license)&&httpsUrl(v.sourceUrl,sourceDomains)&&
      Array.isArray(v.allowedUse)&&v.allowedUse.includes('web')&&v.allowedUse.includes('ads')&&v.territory==='worldwide'&&bi(v.attribution)&&bi(v.caption)&&
      ['original_photo','symbolic','illustration','ai'].includes(v.provenance)&&['not-required','documented'].includes(v.personConsent)&&int(v.checkedAt)&&v.checkedAt<=now&&
      ['cover','option','inline'].includes(v.role),'asset review incomplete');
    validUntil=Math.min(validUntil,a.expires_at);
    return {id:a.asset_id,path:'/'+a.asset_ref,sha256:v.sha256,alt:pairs(a.alt_tr,a.alt_de),attribution:v.attribution,caption:v.caption,provenance:v.provenance,role:v.role};
  });
  requireThat(media.filter(a=>a.role==='cover').length===1,'one approved cover required');
  const locales=s.locales.map(l=>{
    requireThat(l.path===route(l.locale,'story',h.story_id)&&cleanText(l.title,250)&&cleanText(l.teaser,1000),'locale route/title');
    const blocks=JSON.parse(l.blocks_json);
    requireThat(Array.isArray(blocks)&&blocks.length<=60&&(h.format_id==='quiz'||blocks.length>0)&&blocks.every(b=>exact(b,['heading','text'])&&cleanText(b.heading,250)&&cleanText(b.text)),'typed article blocks required');
    return {locale:l.locale,path:l.path,title:l.title,teaser:l.teaser,blocks};
  });
  const quizzes=s.questions.map(q=>{
    const opts=s.options.filter(o=>o.question_id===q.question_id),key=s.answers.filter(x=>x.question_id===q.question_id);
    requireThat(h.format_id==='quiz'&&q.kind==='scored'&&cleanText(q.text_tr)&&cleanText(q.text_de)&&cleanText(q.explanation_tr)&&cleanText(q.explanation_de)&&opts.length>=2&&opts.length<=8&&key.length===1&&opts.some(o=>o.option_id===key[0].option_id),'invalid scored quiz');
    return {id:q.question_id,text:pairs(q.text_tr,q.text_de),explanation:pairs(q.explanation_tr,q.explanation_de),correct:key[0].option_id,options:opts.map(o=>{
      requireThat(/^[a-z0-9-]+$/.test(o.option_id)&&cleanText(o.text_tr)&&cleanText(o.text_de)&&(!o.art_ref||media.some(m=>m.id===o.art_ref&&m.role==='option'&&cleanText(o.alt_tr)&&cleanText(o.alt_de))),'invalid quiz option');
      return {id:o.option_id,text:pairs(o.text_tr,o.text_de),asset:o.art_ref??null,alt:o.art_ref?pairs(o.alt_tr,o.alt_de):null};
    })};
  });
  requireThat(h.format_id==='quiz'?quizzes.length>0:s.questions.length===0&&s.options.length===0&&s.answers.length===0,'format question shape');
  const projection={storyId:h.story_id,revision:h.revision,category:{id:h.category_id,label:pairs(h.category_tr,h.category_de)},subcategory:{id:h.sub_id,label:pairs(h.sub_tr,h.sub_de)},series:h.series_id?{id:h.series_id,label:pairs(h.series_tr,h.series_de)}:null,format:h.format_id,geography:h.geography,
    locales,media,quizzes,disclosure:m.disclosure,sourceLinks:s.sources.map(src=>({url:src.url,publisher:src.publisher})),revisionCreatedAt:h.created_at};
  // This is an allowlisted *candidate* data shape, not a publication or source verification.
  return {storyId:h.story_id,revision:h.revision,digest:h.digest,qaHash:hashJSON(s.qa),projectionHash:hashJSON(projection),validUntil,projection};
}
export function discoveryPlan(projections,occupied=[]){
  requireThat(Array.isArray(projections)&&projections.length>0&&new Set(projections.map(p=>p.storyId)).size===projections.length,'edition requires unique stories');
  const records=[['home',null],...new Set(projections.map(p=>p.category.id))].map(x=>typeof x==='string'?['category',x]:x);
  for(const series of new Set(projections.map(p=>p.series?.id).filter(Boolean)))records.push(['series',series]);
  for(const p of projections)records.push(['story',p.storyId]);
  const pages=records.flatMap(([kind,id])=>LOCALES.map(locale=>({kind,id,locale,path:route(locale,kind,id),canonical:origin+route(locale,kind,id),alternate:origin+route(other(locale),kind,id)}))).sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
  const known=new Set(occupied.map(p=>p.endsWith('/')?p:p+'/'));
  requireThat(new Set(pages.map(p=>p.path)).size===pages.length&&!pages.some(p=>known.has(p.path)),'protected route collision');
  // No sitemap/RSS or pubDate is written. Feed discovery is only an enumeration of candidate public routes.
  return {pages,rssCandidates:pages.filter(p=>p.kind==='story').map(p=>({locale:p.locale,url:p.canonical}))};
}
