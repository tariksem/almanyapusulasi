/** A local SIMULATION, never a deployment API, worker, remote D1 command or live verification.
 * Trusted policy, clock, and public keys are injected by the future private service.
 */
import {createPublicKey,verify as verifySignature} from 'node:crypto';
import {canonicalJSON,hashJSON,readRevision,verifyRevision,discoveryPlan,requireThat} from './release-projection.mjs';
import {sha256,auditArtifact} from './artifact-guard.mjs';
const roleList=['editor','authorizer','ci','operator','watchdog'];
const gates=Array.from({length:10},(_,i)=>i);
export const K10_CHECKS=Object.freeze(['artifact','protected-tr','protected-en','protected-de','academy','legacy-routes']);
const int=x=>Number.isSafeInteger(x)&&x>=0;
const slug=x=>typeof x==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x);
const compare=(a,b)=>a<b?-1:a>b?1:0;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sortRows=(a,b)=>compare(a.path,b.path);
const exact=(a,b)=>canonicalJSON(a)===canonicalJSON(b);
const hashManifest=m=>hashJSON(m);
const artifactDigest=m=>hashJSON(m.files);
export const manifestDigest=hashManifest;
export function expectedEvidence(action,m,{target=null,reason=null}={}){
  const digest=artifactDigest(m);
  if(action==='editor-review')return {status:'PASS',gates,reviewHashes:m.stories.map(s=>({storyId:s.storyId,digest:s.digest,qaHash:s.qaHash}))};
  if(action==='authorize')return {decision:'ALLOW_SIMULATION',scope:'release-simulation'};
  if(action==='k10')return {status:'PASS',checks:K10_CHECKS,repoSha:m.repoSha,artifactDigest:digest};
  if(action==='deploy')return {status:'SIMULATED_DEPLOY',artifactDigest:digest};
  if(action==='k11')return {status:'SIMULATED_VERIFIED',observations:m.discovery.pages.map(p=>{
    const f=m.files.find(f=>f.path===p.path.slice(1)+'index.html');
    return {path:p.path,status:200,sha256:f.sha256,releaseId:m.releaseId};
  })};
  if(action==='hold')return {decision:'HOLD_SIMULATION',reason};
  if(action==='rollback-authorize')return {decision:'ROLLBACK_SIMULATION',targetRelease:target.releaseId,targetManifestDigest:hashManifest(target),targetArtifactDigest:artifactDigest(target),reason};
  if(action==='rollback-verify')return {status:'SIMULATED_ROLLBACK_VERIFIED',targetRelease:target.releaseId,targetManifestDigest:hashManifest(target),observations:expectedEvidence('k11',target).observations};
  throw Error('unknown action');
}
export function attestationClaims(action,m,{keyId,generation,issuedAt,expiresAt,evidence}){
  return {version:1,mode:'simulation',action,releaseId:m.releaseId,manifestDigest:hashManifest(m),keyId,generation,issuedAt,expiresAt,evidenceHash:hashJSON(evidence)};
}
function prepareKeys(keys){
  requireThat(keys&&typeof keys==='object','trusted keys required');const map=new Map(),fingerprints=new Set(),actors=new Set();
  for(const role of roleList){
    const row=keys[role];requireThat(row&&slug(row.keyId)&&slug(row.actor)&&!map.has(row.keyId)&&!actors.has(row.actor),'separate actors and key IDs required');
    const key=createPublicKey(row.publicKey),fingerprint=sha256(key.export({type:'spki',format:'der'}));
    requireThat(key.asymmetricKeyType==='ed25519'&&!fingerprints.has(fingerprint),'distinct Ed25519 keys required');
    fingerprints.add(fingerprint);actors.add(row.actor);map.set(row.keyId,{role,actor:row.actor,key});
  }return map;
}
function verifyEnvelope(envelope,action,role,m,generation,evidence,keys,now){
  requireThat(envelope&&envelope.claims&&typeof envelope.signature==='string'&&/^[A-Za-z0-9+/]+={0,2}$/.test(envelope.signature),'signed attestation required');
  const c=envelope.claims,record=keys.get(c.keyId);
  requireThat(record?.role===role,'unauthorized attestation role');
  requireThat(int(c.issuedAt)&&int(c.expiresAt)&&c.issuedAt<=now&&c.expiresAt>now&&c.expiresAt-c.issuedAt<=1800,'attestation expired or invalid time');
  requireThat(exact(envelope.evidence,evidence)&&exact(c,attestationClaims(action,m,{keyId:c.keyId,generation,issuedAt:c.issuedAt,expiresAt:c.expiresAt,evidence})),'attestation scope or evidence mismatch');
  requireThat(verifySignature(null,Buffer.from(canonicalJSON(c)),record.key,Buffer.from(envelope.signature,'base64')),'invalid attestation signature');
  return record.actor;
}
/**
 * Deliberately minimal synthetic release HTML, not the full V3.1 public renderer.
 * Exact bytes are deterministic from the allowlisted projection, not arbitrary independently supplied HTML.
 * No generated package is written by this module. Only tests write temporary synthetic examples.
 */
export function renderSimulationPages(projections,discovery){
  const byId=new Map(projections.map(p=>[p.storyId,p])),files=new Map();
  for(const p of discovery.pages){
    const l=p.locale,tc=(tr,de)=>l==='tr'?tr:de,localized=s=>s.locales.find(x=>x.locale===l);
    const heading=p.kind==='story'?localized(byId.get(p.id)).title:p.kind==='category'?projections.find(s=>s.category.id===p.id).category.label[l]:p.kind==='series'?projections.find(s=>s.series?.id===p.id).series.label[l]:'PusulaMix';
    let body='<p>SIMULATION ONLY — NO LIVE PUBLICATION</p><h1>'+esc(heading)+'</h1>';
    if(p.kind==='story'){
      const s=byId.get(p.id),v=localized(s);
      body+='<p>'+esc(v.teaser)+'</p>'+s.media.filter(a=>a.role==='cover'||a.role==='inline').map(a=>'<figure><img src="'+esc(a.path)+'" alt="'+esc(a.alt[l])+'"><figcaption>'+esc(a.caption[l])+' · '+esc(a.attribution[l])+' · '+esc(a.provenance)+'</figcaption></figure>').join('')+
        v.blocks.map(b=>'<section><h2>'+esc(b.heading)+'</h2><p>'+esc(b.text)+'</p></section>').join('')+
        s.quizzes.map(q=>'<section><h2>'+esc(q.text[l])+'</h2><ul>'+q.options.map(o=>'<li>'+esc(o.text[l])+(o.asset?'<img src="'+esc(s.media.find(a=>a.id===o.asset).path)+'" alt="'+esc(o.alt[l])+'">':'')+'</li>').join('')+'</ul><p>'+esc(q.explanation[l])+'</p></section>').join('')+
        '<p>'+esc(s.disclosure[l])+'</p><h2>'+tc('Kaynaklar','Quellen')+'</h2><ul>'+s.sourceLinks.map(a=>'<li><a href="'+esc(a.url)+'">'+esc(a.publisher)+'</a></li>').join('')+'</ul>';
    }else{
      body+='<ul>'+projections.filter(s=>p.kind==='home'||p.kind==='category'&&s.category.id===p.id||p.kind==='series'&&s.series?.id===p.id).map(s=>'<li><a href="'+localized(s).path+'">'+esc(localized(s).title)+'</a></li>').join('')+'</ul>';
    }
    const html='<!doctype html><html lang="'+l+'" data-pm-simulation="1"><head><meta name="robots" content="noindex,nofollow"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(heading)+' — PusulaMix</title><link rel="canonical" href="'+p.canonical+'"><link rel="alternate" hreflang="'+l+'" href="'+p.canonical+'"><link rel="alternate" hreflang="'+(l==='tr'?'de':'tr')+'" href="'+p.alternate+'"></head><body>'+body+'</body></html>';
    files.set(p.path.slice(1)+'index.html',Buffer.from(html));
  }return files;
}
function renderContract(verified,occupied){
  const projections=verified.map(v=>v.projection),discovery=discoveryPlan(projections,occupied),pages=renderSimulationPages(projections,discovery),assets=new Map();
  for(const p of projections)for(const a of p.media){
    const path=a.path.slice(1);
    requireThat(!assets.has(path)||assets.get(path)===a.sha256,'asset hash conflict');assets.set(path,a.sha256);
  }
  const files=[...pages].map(([path,data])=>({path,sha256:sha256(data),fixture:false,visibility:'public'})).concat([...assets].map(([path,sha256])=>({path,sha256,fixture:false,visibility:'public'}))).sort(sortRows);
  return {projections,discovery,pages,files};
}
export function createReleaseSimulation(db,{mode,keys,clock,policyVersion,repoSha,sourceDomains,occupied=[]}){
  requireThat(mode==='simulation'&&typeof clock==='function'&&typeof policyVersion==='string'&&/^[a-f0-9]{40}$/.test(repoSha)&&Array.isArray(sourceDomains)&&sourceDomains.length&&Array.isArray(occupied),'simulation context only');
  const trusted=prepareKeys(keys),editor=[...trusted.values()].find(x=>x.role==='editor').actor;
  const now=()=>{const t=clock();requireThat(int(t),'trusted clock invalid');return t;};
  const stmt=(sql,...args)=>db.prepare(sql).bind(...args);
  async function first(sql,...args){return stmt(sql,...args).first();}
  async function batch(stmts){const r=await db.batch(stmts);requireThat(r.length===stmts.length&&r.every(x=>x.success===true),'simulation batch failed');return r;}
  const head=()=>first('SELECT active_release,generation FROM pm_release_simulation_head WHERE singleton=1');
  async function row(releaseId){
    const r=await first('SELECT * FROM pm_release_simulation WHERE release_id=?',releaseId);
    requireThat(r&&r.mode==='simulation','unknown simulation release');
    const manifest=JSON.parse(r.manifest_json);requireThat(hashManifest(manifest)===r.manifest_digest,'ledger digest mismatch');return {r,manifest};
  }
  async function readCandidate(items,t){
    requireThat(Array.isArray(items)&&items.length>0&&items.length<=50&&new Set(items.map(x=>x.storyId)).size===items.length,'unique bounded edition');
    const sorted=[...items].sort((a,b)=>compare(a.storyId,b.storyId)),verified=[];
    for(const i of sorted){
      const s=await readRevision(db,i.storyId,i.revision),v=verifyRevision(s,{policyVersion,editor,now:t,sourceDomains});
      const {projection,...rest}=v;
      verified.push({...rest,projection,qaChecks:s.qa});
    }
    return verified;
  }
  const storyRows=verified=>verified.map(({projection,...v})=>v); // private stamps, not exported HTML
  async function currentCandidate(m,t,{rollback=false}={}){
    requireThat(m.mode==='simulation'&&m.version===1&&m.policyVersion===policyVersion&&m.repoSha===repoSha&&int(m.createdAt)&&t>=m.createdAt&&int(m.expiresAt)&&(rollback||t<m.expiresAt),'manifest scope or expiry');
    const verified=await readCandidate(m.stories,t),contract=renderContract(verified,occupied);
    requireThat(exact(m.stories,storyRows(verified))&&exact(m.discovery,contract.discovery)&&exact(m.files,contract.files),'revision, evidence, discovery or artifact changed');
    return contract;
  }
  async function audit(root,m){
    const r=await auditArtifact(root,{purpose:'simulated-public-release',mode:'simulation',releaseId:m.releaseId,repoSha:m.repoSha,indexable:true,files:m.files},{purpose:'simulated-public-release'});
    requireThat(r.pages===m.discovery.pages.length&&r.files===m.files.length,'artifact audit incomplete');return r;
  }
  const event=(m,kind,actor,t,evidence,generation,target=null)=>stmt('INSERT INTO pm_release_simulation_event(release_id,kind,actor,occurred_at,evidence_json,expected_generation,target_release) VALUES(?,?,?,?,?,?,?)',m.releaseId,kind,actor,t,canonicalJSON(evidence),generation,target);
  async function stage(releaseId,action,role,kind,envelope,root){
    const t=now(),{manifest:m}=await row(releaseId),h=await head();
    requireThat(h.generation===m.baseGeneration&&h.active_release===m.previousRelease,'stale simulation head');
    const actor=verifyEnvelope(envelope,action,role,m,h.generation,expectedEvidence(action,m),trusted,t);
    await currentCandidate(m,t);
    await audit(root,m);
    // SQL rechecks current revision, QA, ordering and CAS within the event transaction.
    const commitAt=now();verifyEnvelope(envelope,action,role,m,h.generation,expectedEvidence(action,m),trusted,commitAt);
    await batch([event(m,kind,actor,commitAt,envelope,h.generation)]);return {mode:'simulation',kind,releaseId};
  }
  return Object.freeze({
    async inspectHead(){return {...await head(),mode:'simulation'};},
    async draft({releaseId,items}){
      requireThat(slug(releaseId),'release ID');const t=now(),h=await head(),verified=await readCandidate(items,t),contract=renderContract(verified,occupied);
      const m={version:1,mode:'simulation',releaseId,repoSha,policyVersion,createdAt:t,expiresAt:Math.min(t+1800,...verified.map(s=>s.validUntil)),previousRelease:h.active_release,baseGeneration:h.generation,stories:storyRows(verified),discovery:contract.discovery,files:contract.files};
      return {manifest:m,projection:contract.projections,pages:contract.pages}; // private candidate, no filesystem writes
    },
    async prepare({manifest:m,editorReview,authorization}){
      const t=now(),h=await head();
      requireThat(m&&slug(m.releaseId)&&h.generation===m.baseGeneration&&h.active_release===m.previousRelease&&m.expiresAt<=m.createdAt+1800,'stale proposal');
      const actor=verifyEnvelope(authorization,'authorize','authorizer',m,h.generation,expectedEvidence('authorize',m),trusted,t);
      verifyEnvelope(editorReview,'editor-review','editor',m,h.generation,expectedEvidence('editor-review',m),trusted,t);
      await currentCandidate(m,t);
      requireThat(m.expiresAt<=Math.min(...m.stories.map(s=>s.validUntil)),'proposal expiry exceeds evidence');
      const commitAt=now();verifyEnvelope(authorization,'authorize','authorizer',m,h.generation,expectedEvidence('authorize',m),trusted,commitAt);
      verifyEnvelope(editorReview,'editor-review','editor',m,h.generation,expectedEvidence('editor-review',m),trusted,commitAt);
      await batch([stmt('INSERT INTO pm_release_simulation VALUES(?,?,?,?,?,?,?,?)',m.releaseId,'simulation',canonicalJSON(m),hashManifest(m),m.previousRelease,m.baseGeneration,m.createdAt,m.expiresAt),event(m,'prepared',actor,commitAt,{authorization,editorReview},h.generation)]);
      return {mode:'simulation',kind:'prepared',releaseId:m.releaseId};
    },
    k10({releaseId,attestation,root}){return stage(releaseId,'k10','ci','k10_passed',attestation,root);},
    simulateDeploy({releaseId,attestation,root}){return stage(releaseId,'deploy','operator','simulated_deployed',attestation,root);},
    simulateVerify({releaseId,attestation,root}){return stage(releaseId,'k11','watchdog','simulated_verified',attestation,root);},
    async hold({releaseId,attestation,reason}){
      const t=now(),{manifest:m}=await row(releaseId),h=await head();
      requireThat(typeof reason==='string'&&reason.trim()&&reason.length<=500,'hold reason');
      const actor=verifyEnvelope(attestation,'hold','authorizer',m,h.generation,expectedEvidence('hold',m,{reason}),trusted,t);
      await batch([event(m,'held',actor,t,attestation,h.generation)]);return {mode:'simulation',kind:'held',releaseId};
    },
    async rollback({releaseId,authorization,verification,reason,targetRoot}){
      const t=now(),h=await head(),{manifest:m}=await row(releaseId);
      requireThat(h.active_release===releaseId&&m.previousRelease&&typeof reason==='string'&&reason.trim()&&reason.length<=500,'no active prior verified target');
      const {manifest:target}=await row(m.previousRelease);
      const actor=verifyEnvelope(authorization,'rollback-authorize','authorizer',m,h.generation,expectedEvidence('rollback-authorize',m,{reason,target}),trusted,t);
      verifyEnvelope(verification,'rollback-verify','watchdog',m,h.generation,expectedEvidence('rollback-verify',m,{target}),trusted,t);
      await currentCandidate(target,t,{rollback:true});await audit(targetRoot,target);
      const commitAt=now();verifyEnvelope(authorization,'rollback-authorize','authorizer',m,h.generation,expectedEvidence('rollback-authorize',m,{reason,target}),trusted,commitAt);
      verifyEnvelope(verification,'rollback-verify','watchdog',m,h.generation,expectedEvidence('rollback-verify',m,{target}),trusted,commitAt);
      await batch([event(m,'simulated_rolled_back',actor,commitAt,{authorization,verification},h.generation,target.releaseId)]);
      return {mode:'simulation',kind:'simulated_rolled_back',releaseId,targetRelease:target.releaseId};
    }
  });
}
