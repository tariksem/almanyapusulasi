// D1 binding-only service prototype. Trusted internal callers, not an HTTP API.
// This module cannot deploy, publish to production, generate content or start automations.
const id = (v, name) => {
  if (typeof v !== 'string' || !v.trim() || v.length > 512) throw new Error(`invalid ${name}`);
  return v;
};
const integer = (v, min, max, name) => {
  if(!Number.isSafeInteger(v) || v<min || v>max) throw new Error(`invalid ${name}`);
  return v;
};
const hash = (v) => {
  if(typeof v!=='string' || !/^[0-9a-f]{64}$/.test(v)) throw new Error('invalid SHA-256');
  return v;
};
const evidence = (v) => {
  if(!v || typeof v!=='object' || Array.isArray(v) || !Object.keys(v).length) throw new Error('nonempty evidence object required');
  const s=JSON.stringify(v);
  if(new TextEncoder().encode(s).length>32_000) throw new Error('evidence too large');
  return s;
};
const first = (db, sql, ...params) => db.prepare(sql).bind(...params).first();
const all = async (db, sql, ...params) => (await db.prepare(sql).bind(...params).all()).results;
const run = (db, sql, ...params) => db.prepare(sql).bind(...params).run();
const requireRow = (r, message) => {if(!r) throw new Error(message);return r;};

export async function plan(db) {
  return all(db,`SELECT w.*,p.level_id,p.unit_number,p.topic_tr,p.grammar_focus,p.dialogue,
    (SELECT count(*) FROM academy_jobs j WHERE j.program_id=w.program_id AND j.unit_id=w.unit_id AND j.state IN ('queued','running')) AS active_jobs
    FROM academy_work_items w JOIN curriculum_plan p USING(program_id,unit_id)
    ORDER BY p.program_id,p.level_id,p.unit_number`);
}
export async function registerCandidate(db, input) {
  const {candidateId,programId,unitId,versionId,contentSha,artifactSha,sourceRef}=input;
  return first(db,`INSERT INTO academy_candidates(id,program_id,unit_id,version_id,content_sha256,artifact_sha256,source_ref)
    VALUES(?,?,?,?,?,?,?) RETURNING *`,id(candidateId,'candidate'),id(programId,'program'),id(unitId,'unit'),id(versionId,'version'),hash(contentSha),hash(artifactSha),id(sourceRef,'source ref'));
}
export async function enqueue(db,input) {
  const {key,programId,unitId,stage,candidateId=null,maxAttempts=3}=input;
  id(key,'idempotency key');id(programId,'program');id(unitId,'unit');integer(maxAttempts,1,10,'max attempts');
  if(!['author','quality'].includes(stage)) throw new Error('invalid stage');
  if(candidateId!==null) id(candidateId,'candidate');
  const existing=()=>first(db,'SELECT * FROM academy_jobs WHERE idempotency_key=?',key);
  const match=(row)=>{
    if(row.program_id!==programId || row.unit_id!==unitId || row.stage!==stage || row.candidate_id!==candidateId || row.max_attempts!==maxAttempts) throw new Error('idempotency key reused for different job');
    return row;
  };
  const prior=await existing();if(prior) return match(prior);
  try {
    const inserted=await first(db,`INSERT INTO academy_jobs(idempotency_key,program_id,unit_id,stage,candidate_id,max_attempts)
      VALUES(?,?,?,?,?,?) ON CONFLICT(idempotency_key) DO NOTHING RETURNING *`,key,programId,unitId,stage,candidateId,maxAttempts);
    if(inserted) return inserted;
  } catch(e) {const row=await existing();if(row) return match(row);throw e;}
  return match(requireRow(await existing(),'idempotent job missing'));
}
// SQLite evaluates time inside the guarded UPDATE. Fenced token per attempt.
export async function claimNext(db,{leaseSeconds=60}={}) {
  integer(leaseSeconds,1,3600,'lease seconds');
  await run(db,`UPDATE academy_jobs SET state='failed',lease_token=NULL,lease_until=NULL,result_json='{"reason":"lease expired; attempts exhausted"}'
    WHERE state='running' AND lease_until<=unixepoch() AND attempts=max_attempts`);
  const token=crypto.randomUUID();
  return first(db,`UPDATE academy_jobs SET state='running',attempts=attempts+1,lease_token=?,lease_until=unixepoch()+?,result_json=NULL
    WHERE seq=(SELECT seq FROM academy_jobs WHERE attempts<max_attempts AND (state='queued' OR (state='running' AND lease_until<=unixepoch())) ORDER BY seq LIMIT 1)
    AND attempts<max_attempts AND (state='queued' OR (state='running' AND lease_until<=unixepoch())) RETURNING *`,token,leaseSeconds);
}
export async function renew(db,{jobSeq,token,leaseSeconds=60}) {
  integer(jobSeq,1,Number.MAX_SAFE_INTEGER,'job');id(token,'lease token');integer(leaseSeconds,1,3600,'lease seconds');
  return requireRow(await first(db,`UPDATE academy_jobs SET lease_until=max(lease_until,unixepoch()+?) WHERE seq=? AND state='running' AND lease_token=? AND lease_until>unixepoch() RETURNING *`,leaseSeconds,jobSeq,token),'expired or stale lease');
}
export async function finish(db,{jobSeq,token,outcome,result}) {
  integer(jobSeq,1,Number.MAX_SAFE_INTEGER,'job');id(token,'lease token');
  if(!['done','failed'].includes(outcome)) throw new Error('invalid outcome');
  return requireRow(await first(db,`UPDATE academy_jobs SET state=?,lease_token=NULL,lease_until=NULL,result_json=?
    WHERE seq=? AND state='running' AND lease_token=? AND lease_until>unixepoch() RETURNING *`,outcome,evidence(result),jobSeq,token),'expired or stale lease');
}
export async function retry(db,{jobSeq}) {
  integer(jobSeq,1,Number.MAX_SAFE_INTEGER,'job');
  return requireRow(await first(db,`UPDATE academy_jobs SET state='queued',result_json=NULL WHERE seq=? AND state='failed' AND attempts<max_attempts RETURNING *`,jobSeq),'retry not eligible');
}
// Stage a draft under the current fenced author attempt. This does not make
// content available, validate teaching quality, or create a release candidate.
export async function submitDraft(db,{jobSeq,attempt,token,programId,unitId,document,authoredBy}) {
  integer(jobSeq,1,Number.MAX_SAFE_INTEGER,'job');integer(attempt,1,10,'attempt');id(token,'lease token');id(programId,'program');id(unitId,'unit');id(authoredBy,'author');
  if(!document || typeof document!=='object' || Array.isArray(document) || document.id!==unitId || document.schemaVersion!==2) throw new Error('draft schema or unit mismatch');
  for(const key of ['title','goal']) if(!['tr','en','de'].every(l=>typeof document[key]?.[l]==='string' && document[key][l].trim())) throw new Error('draft requires TR/EN/DE title and goal');
  for(const key of ['lessons','audio','grammarTopics','test','reviews','steps']) if(!Array.isArray(document[key])) throw new Error(`draft missing ${key}`);
  if(!document.lessons.length || !document.steps.length || !document.test.length || !Number.isInteger(document.testPass) || document.testPass<1 || document.testPass>document.test.length) throw new Error('draft lesson/step/test outline invalid');
  if(!Number.isFinite(document.estimatedHours?.min) || !Number.isFinite(document.estimatedHours?.max) || document.estimatedHours.min<=0 || document.estimatedHours.max<document.estimatedHours.min) throw new Error('draft estimated hours invalid');
  // Digest covers these exact serialized UTF-8 draft bytes, not the normalized
  // content_version's canonical source hash (that is calculated at ingestion).
  const payload=JSON.stringify(document);
  const bytes=new TextEncoder().encode(payload);
  if(bytes.length>1_000_000) throw new Error('draft document too large');
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(x=>x.toString(16).padStart(2,'0')).join('');
  return first(db,`INSERT INTO academy_draft_documents(job_seq,attempt,lease_token,program_id,unit_id,document_sha256,document_json,authored_by)
    VALUES(?,?,?,?,?,?,?,?) RETURNING seq,job_seq,attempt,program_id,unit_id,document_sha256,authored_by`,jobSeq,attempt,token,programId,unitId,digest,payload,authoredBy);
}
export async function readDraft(db,{draftSeq}) {
  integer(draftSeq,1,Number.MAX_SAFE_INTEGER,'draft');
  const row=await first(db,'SELECT seq,job_seq,attempt,program_id,unit_id,document_sha256,document_json,authored_by FROM academy_draft_documents WHERE seq=?',draftSeq);
  if(!row) return null;
  const {document_json,...metadata}=row;
  return {...metadata,document:JSON.parse(document_json)};
}
export async function recordGate(db,{jobSeq,attempt,token,gateId,result,artifactSha,details}) {
  integer(jobSeq,1,Number.MAX_SAFE_INTEGER,'job');integer(attempt,1,10,'attempt');id(token,'lease token');id(gateId,'gate');hash(artifactSha);
  if(!['pass','fail'].includes(result)) throw new Error('invalid gate result');
  return first(db,`INSERT INTO academy_gate_results(job_seq,attempt,lease_token,gate_id,result,artifact_sha256,evidence_json)
    VALUES(?,?,?,?,?,?,?) RETURNING job_seq,attempt,gate_id,result,artifact_sha256`,jobSeq,attempt,token,gateId,result,artifactSha,evidence(details));
}
export async function gateStatus(db,{candidateId}) {
  id(candidateId,'candidate');
  const job=await first(db,"SELECT seq,state,attempts FROM academy_jobs WHERE candidate_id=? AND stage='quality' ORDER BY seq DESC LIMIT 1",candidateId);
  const rows=await all(db,`SELECT g.id,g.description,coalesce(r.result,'pending') AS result FROM academy_required_gates g
    LEFT JOIN academy_gate_results r ON r.gate_id=g.id AND r.job_seq=? AND r.attempt=? ORDER BY g.id`,job?.seq??null,job?.attempts??null);
  const ready=!!(await first(db,'SELECT candidate_id FROM academy_ready_candidates WHERE candidate_id=?',candidateId));
  return {job,gates:rows,ready};
}
// A trusted pilot caller explicitly supplies a PREVIEW authorization. The DB checks
// completeness, matching artifact and latest run atomically. No production authorization path.
export async function approvePreview(db,{approvalId,candidateId,approvedBy,reason}) {
  id(approvalId,'approval');id(candidateId,'candidate');id(approvedBy,'authorized actor');id(reason,'approval reason');
  return requireRow(await first(db,`INSERT INTO academy_preview_approvals(id,candidate_id,quality_job_seq,quality_attempt,artifact_sha256,approved_by,reason)
    SELECT ?,candidate_id,quality_job_seq,quality_attempt,artifact_sha256,?,? FROM academy_ready_candidates WHERE candidate_id=? RETURNING *`,approvalId,approvedBy,reason,candidateId),'all current quality gates required');
}
export async function selectPreview(db,{candidateId,approvalId,previousSeq=null,action,actor,reason}) {
  id(candidateId,'candidate');id(approvalId,'approval');id(actor,'actor');id(reason,'reason');
  if(previousSeq!==null) integer(previousSeq,1,Number.MAX_SAFE_INTEGER,'previous event');
  if(!['activate','rollback'].includes(action)) throw new Error('invalid preview action');
  return requireRow(await first(db,`INSERT INTO academy_preview_events(program_id,unit_id,candidate_id,approval_id,previous_seq,action,actor,reason)
    SELECT program_id,unit_id,id,?,?,?,?,? FROM academy_candidates WHERE id=? RETURNING *`,approvalId,previousSeq,action,actor,reason,candidateId),'unknown candidate');
}
export async function currentPreview(db,{programId,unitId}) {
  return first(db,'SELECT * FROM academy_current_preview WHERE program_id=? AND unit_id=?',id(programId,'program'),id(unitId,'unit'));
}
