-- Separate planned curriculum from publishable content. Local pilot only.
CREATE TABLE academy_work_items (
  program_id TEXT NOT NULL, unit_id TEXT NOT NULL,
  disposition TEXT NOT NULL CHECK(disposition IN ('planned','existing','held')),
  note TEXT NOT NULL,
  PRIMARY KEY(program_id,unit_id),
  FOREIGN KEY(program_id,unit_id) REFERENCES curriculum_plan(program_id,unit_id)
);
INSERT INTO academy_work_items(program_id,unit_id,disposition,note)
SELECT p.program_id,p.unit_id,
  CASE WHEN p.unit_id='A1-05' THEN 'held' WHEN u.source_status='available' THEN 'existing' ELSE 'planned' END,
  CASE WHEN p.unit_id='A1-05' THEN 'Open unit PR #187 is outside pilot' WHEN u.source_status='available' THEN 'Imported only; no new authoring job' ELSE 'Curriculum draft; no automatic scheduling' END
FROM curriculum_plan p LEFT JOIN units u ON u.program_id=p.program_id AND u.id=p.unit_id;

-- Pin release evidence to a content identity AND a specific static build artifact.
CREATE TABLE academy_candidates (
  id TEXT PRIMARY KEY, program_id TEXT NOT NULL, unit_id TEXT NOT NULL,
  version_id TEXT NOT NULL REFERENCES content_versions(id),
  content_sha256 TEXT NOT NULL CHECK(length(content_sha256)=64),
  artifact_sha256 TEXT NOT NULL CHECK(length(artifact_sha256)=64),
  source_ref TEXT NOT NULL CHECK(length(source_ref)>0),
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  FOREIGN KEY(program_id,unit_id) REFERENCES academy_work_items(program_id,unit_id),
  UNIQUE(version_id,artifact_sha256,source_ref)
);
CREATE TRIGGER academy_candidate_guard BEFORE INSERT ON academy_candidates BEGIN
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM content_versions v JOIN units u ON u.id=v.unit_id
    JOIN academy_work_items w ON w.program_id=u.program_id AND w.unit_id=u.id
    WHERE v.id=NEW.version_id AND v.unit_id=NEW.unit_id AND u.program_id=NEW.program_id
      AND v.content_sha256=NEW.content_sha256 AND w.disposition!='held'
  ) THEN RAISE(ABORT,'candidate content/plan mismatch or held unit') END;
END;
CREATE TRIGGER academy_candidate_no_update BEFORE UPDATE ON academy_candidates BEGIN SELECT RAISE(ABORT,'candidate immutable'); END;
CREATE TRIGGER academy_candidate_no_delete BEFORE DELETE ON academy_candidates BEGIN SELECT RAISE(ABORT,'candidate immutable'); END;

-- Explicit enqueue only. One active job per unit, stable idempotency key, bounded retry.
CREATE TABLE academy_jobs (
  seq INTEGER PRIMARY KEY AUTOINCREMENT, idempotency_key TEXT NOT NULL UNIQUE,
  program_id TEXT NOT NULL, unit_id TEXT NOT NULL,
  stage TEXT NOT NULL CHECK(stage IN ('author','quality')),
  candidate_id TEXT REFERENCES academy_candidates(id),
  state TEXT NOT NULL DEFAULT 'queued' CHECK(state IN ('queued','running','done','failed')),
  attempts INTEGER NOT NULL DEFAULT 0 CHECK(attempts>=0),
  max_attempts INTEGER NOT NULL CHECK(max_attempts BETWEEN 1 AND 10),
  lease_token TEXT, lease_until INTEGER,
  result_json TEXT CHECK(result_json IS NULL OR json_valid(result_json)),
  created_at INTEGER NOT NULL DEFAULT(unixepoch()),
  FOREIGN KEY(program_id,unit_id) REFERENCES academy_work_items(program_id,unit_id),
  CHECK(attempts<=max_attempts),
  CHECK((stage='author' AND candidate_id IS NULL) OR (stage='quality' AND candidate_id IS NOT NULL)),
  CHECK((state='running' AND lease_token IS NOT NULL AND lease_until IS NOT NULL AND result_json IS NULL)
        OR (state!='running' AND lease_token IS NULL AND lease_until IS NULL)),
  CHECK((state IN ('done','failed') AND result_json IS NOT NULL) OR (state IN ('queued','running') AND result_json IS NULL))
);
CREATE UNIQUE INDEX academy_one_active_unit ON academy_jobs(program_id,unit_id) WHERE state IN ('queued','running');
CREATE INDEX academy_job_claim ON academy_jobs(state,lease_until,seq);
CREATE INDEX academy_job_candidate ON academy_jobs(candidate_id,seq);
CREATE TRIGGER academy_job_insert_guard BEFORE INSERT ON academy_jobs BEGIN
  SELECT CASE WHEN NEW.state!='queued' OR NEW.attempts!=0 OR NOT EXISTS (
    SELECT 1 FROM academy_work_items w WHERE w.program_id=NEW.program_id AND w.unit_id=NEW.unit_id
      AND w.disposition!='held' AND (NEW.stage!='author' OR w.disposition='planned')
  ) THEN RAISE(ABORT,'job is not eligible') END;
  SELECT CASE WHEN NEW.stage='quality' AND NOT EXISTS (
    SELECT 1 FROM academy_candidates c WHERE c.id=NEW.candidate_id AND c.program_id=NEW.program_id AND c.unit_id=NEW.unit_id
  ) THEN RAISE(ABORT,'quality candidate mismatch') END;
END;
CREATE TRIGGER academy_job_identity_immutable BEFORE UPDATE ON academy_jobs
WHEN NEW.seq!=OLD.seq OR NEW.idempotency_key!=OLD.idempotency_key OR NEW.program_id!=OLD.program_id OR NEW.unit_id!=OLD.unit_id
 OR NEW.stage!=OLD.stage OR NEW.candidate_id IS NOT OLD.candidate_id OR NEW.max_attempts!=OLD.max_attempts OR NEW.created_at!=OLD.created_at
BEGIN SELECT RAISE(ABORT,'job identity immutable'); END;
CREATE TRIGGER academy_job_no_delete BEFORE DELETE ON academy_jobs BEGIN SELECT RAISE(ABORT,'job history immutable'); END;

-- Queue state transitions are enforced in addition to the service's fenced CAS writes.
CREATE TRIGGER academy_job_transition BEFORE UPDATE ON academy_jobs WHEN NOT (
  (OLD.state='queued' AND NEW.state='running' AND NEW.attempts=OLD.attempts+1 AND NEW.lease_until>unixepoch())
  OR (OLD.state='running' AND NEW.state='running' AND NEW.attempts=OLD.attempts AND NEW.lease_token=OLD.lease_token AND OLD.lease_until>unixepoch() AND NEW.lease_until>=OLD.lease_until)
  OR (OLD.state='running' AND NEW.state='running' AND OLD.lease_until<=unixepoch() AND NEW.attempts=OLD.attempts+1 AND NEW.lease_token!=OLD.lease_token AND NEW.lease_until>unixepoch())
  OR (OLD.state='running' AND NEW.state IN ('done','failed') AND NEW.attempts=OLD.attempts AND (OLD.lease_until>unixepoch() OR (NEW.state='failed' AND OLD.attempts=OLD.max_attempts)))
  OR (OLD.state='failed' AND NEW.state='queued' AND NEW.attempts=OLD.attempts AND OLD.attempts<OLD.max_attempts)
) BEGIN SELECT RAISE(ABORT,'invalid job state transition'); END;
CREATE TABLE academy_job_events (
  seq INTEGER PRIMARY KEY AUTOINCREMENT, job_seq INTEGER NOT NULL REFERENCES academy_jobs(seq),
  attempt INTEGER NOT NULL, state TEXT NOT NULL, previous_state TEXT, lease_until INTEGER,
  result_json TEXT, created_at INTEGER NOT NULL DEFAULT(unixepoch())
);
CREATE TRIGGER academy_job_log_insert AFTER INSERT ON academy_jobs BEGIN
  INSERT INTO academy_job_events(job_seq,attempt,state,lease_until,result_json) VALUES(NEW.seq,NEW.attempts,NEW.state,NEW.lease_until,NEW.result_json);
END;
CREATE TRIGGER academy_job_log_update AFTER UPDATE ON academy_jobs BEGIN
  INSERT INTO academy_job_events(job_seq,attempt,state,previous_state,lease_until,result_json) VALUES(NEW.seq,NEW.attempts,NEW.state,OLD.state,NEW.lease_until,NEW.result_json);
END;
CREATE TRIGGER academy_job_event_no_update BEFORE UPDATE ON academy_job_events BEGIN SELECT RAISE(ABORT,'job audit immutable'); END;
CREATE TRIGGER academy_job_event_no_delete BEFORE DELETE ON academy_job_events BEGIN SELECT RAISE(ABORT,'job audit immutable'); END;

-- Staged author output is NOT a catalog entry or content version. New A2/B1/B2
-- drafts can be retained before the normalized importer/validator is connected.
CREATE TABLE academy_draft_documents (
  seq INTEGER PRIMARY KEY AUTOINCREMENT, job_seq INTEGER NOT NULL REFERENCES academy_jobs(seq),
  attempt INTEGER NOT NULL CHECK(attempt>0), lease_token TEXT NOT NULL,
  program_id TEXT NOT NULL, unit_id TEXT NOT NULL,
  document_sha256 TEXT NOT NULL CHECK(length(document_sha256)=64),
  document_json TEXT NOT NULL CHECK(json_valid(document_json) AND json_type(document_json)='object' AND length(CAST(document_json AS BLOB))<=1000000),
  authored_by TEXT NOT NULL CHECK(length(trim(authored_by))>0),
  created_at INTEGER NOT NULL DEFAULT(unixepoch()),
  FOREIGN KEY(program_id,unit_id) REFERENCES academy_work_items(program_id,unit_id),
  UNIQUE(job_seq,attempt),
  CHECK(json_extract(document_json,'$.id') IS unit_id AND json_extract(document_json,'$.schemaVersion') IS 2)
);
CREATE TRIGGER academy_draft_guard BEFORE INSERT ON academy_draft_documents BEGIN
  SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM academy_jobs j WHERE j.seq=NEW.job_seq AND j.attempts=NEW.attempt
    AND j.stage='author' AND j.state='running' AND j.lease_token=NEW.lease_token AND j.lease_until>unixepoch()
    AND j.program_id=NEW.program_id AND j.unit_id=NEW.unit_id)
    THEN RAISE(ABORT,'stale author lease or wrong unit') END;
END;
CREATE TRIGGER academy_draft_no_update BEFORE UPDATE ON academy_draft_documents BEGIN SELECT RAISE(ABORT,'draft document immutable'); END;
CREATE TRIGGER academy_draft_no_delete BEFORE DELETE ON academy_draft_documents BEGIN SELECT RAISE(ABORT,'draft document immutable'); END;
CREATE TRIGGER academy_author_completion_guard BEFORE UPDATE ON academy_jobs
WHEN NEW.stage='author' AND NEW.state='done' AND NOT EXISTS(SELECT 1 FROM academy_draft_documents d WHERE d.job_seq=NEW.seq AND d.attempt=NEW.attempts)
BEGIN SELECT RAISE(ABORT,'current author attempt must submit draft'); END;

-- Exact acceptance checklist from almanca/reference/README.md (locked D.3.2 / schema v2).
-- Source commit: 1fe318147d98da650bd73b2b147a3466899e76f8; README blob ab0c2c4010487d15e2262e59d69d269b3e01ae99.
-- These are evidence requirements, NOT fabricated pass results or new pedagogy.
CREATE TABLE academy_required_gates (id TEXT PRIMARY KEY, description TEXT NOT NULL);
INSERT INTO academy_required_gates VALUES
 ('curriculum_cefr','Curriculum and audio mapping, CEFR topic/goal/workload'),
 ('schema_tr_en_de','Schema v2, TR/EN/DE, catalog only, no unit-specific renderer'),
 ('instructional_quality','Three to four small blocks where fully authored, first-win, recall, vocabulary and integration'),
 ('assessment_storage_ids','Stable question and option IDs, feedback, objective scoring, 1/3/7 review and preserved local records'),
 ('pronunciation','Approved TR-only Turkish readings, complete A1/A2 coverage, CH anchors, no assessment hints'),
 ('audio_integrity','Existing media filenames, bytes, IDs and SHA-256; no unauthorized recording'),
 ('d32_accessibility','Approved vertical route and layout, keyboard access, 44px targets, optional art and alt text'),
 ('build','node almanca/tools/build.mjs'),
 ('verify','node almanca/tools/verify.mjs'),
 ('chrome_fold_browser','node almanca/tools/browser-test.mjs; all lessons and languages at the five locked sizes, <=600px mobile/<=450px desktop and >=50% first-win visible'),
 ('qa_v17','node almanca-akademisi-demo/qa-v17.mjs'),
 ('validate_academy_demo','node scripts/validate-academy-demo.mjs'),
 ('validate_brand_lock','node scripts/validate-brand-lock.js'),
 ('site_quality_audit','Site Quality Audit'),
 ('routes_noindex','Preserve existing routes, noindex and unrelated sections'),
 ('reviewable_pr_evidence','Unit-specific PR with content scope, decisions, screenshots, test results and unresolved risks');
CREATE TRIGGER academy_gate_definition_no_insert BEFORE INSERT ON academy_required_gates BEGIN SELECT RAISE(ABORT,'locked gate set'); END;
CREATE TRIGGER academy_gate_definition_no_update BEFORE UPDATE ON academy_required_gates BEGIN SELECT RAISE(ABORT,'locked gate set'); END;
CREATE TRIGGER academy_gate_definition_no_delete BEFORE DELETE ON academy_required_gates BEGIN SELECT RAISE(ABORT,'locked gate set'); END;

-- Gate results belong to ONE attempt of a quality job. Reclaimed attempts cannot
-- contribute evidence to the current run. Gate evidence is append-only.
CREATE TABLE academy_gate_results (
  job_seq INTEGER NOT NULL REFERENCES academy_jobs(seq),
  attempt INTEGER NOT NULL CHECK(attempt>0), lease_token TEXT NOT NULL,
  gate_id TEXT NOT NULL REFERENCES academy_required_gates(id),
  result TEXT NOT NULL CHECK(result IN ('pass','fail')),
  artifact_sha256 TEXT NOT NULL CHECK(length(artifact_sha256)=64),
  evidence_json TEXT NOT NULL CHECK(json_valid(evidence_json) AND json_type(evidence_json)='object' AND length(evidence_json)>2),
  created_at INTEGER NOT NULL DEFAULT(unixepoch()),
  PRIMARY KEY(job_seq,attempt,gate_id)
);
CREATE TRIGGER academy_gate_result_guard BEFORE INSERT ON academy_gate_results BEGIN
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM academy_jobs j JOIN academy_candidates c ON c.id=j.candidate_id
    WHERE j.seq=NEW.job_seq AND j.stage='quality' AND j.state='running' AND j.attempts=NEW.attempt
      AND j.lease_token=NEW.lease_token AND j.lease_until>unixepoch() AND c.artifact_sha256=NEW.artifact_sha256
  ) THEN RAISE(ABORT,'stale lease or wrong artifact') END;
END;
CREATE TRIGGER academy_gate_result_no_update BEFORE UPDATE ON academy_gate_results BEGIN SELECT RAISE(ABORT,'gate evidence immutable'); END;
CREATE TRIGGER academy_gate_result_no_delete BEFORE DELETE ON academy_gate_results BEGIN SELECT RAISE(ABORT,'gate evidence immutable'); END;

-- All required gates must pass in the latest completed quality job's final attempt.
-- A new quality job immediately invalidates previous readiness/approval.
CREATE VIEW academy_ready_candidates AS
SELECT c.id AS candidate_id, c.program_id,c.unit_id,c.version_id,c.artifact_sha256,j.seq AS quality_job_seq,j.attempts AS quality_attempt
FROM academy_candidates c JOIN academy_jobs j ON j.candidate_id=c.id AND j.stage='quality'
WHERE j.seq=(SELECT max(seq) FROM academy_jobs WHERE stage='quality' AND candidate_id=c.id)
 AND j.state='done'
 AND EXISTS(SELECT 1 FROM academy_required_gates)
 AND NOT EXISTS(SELECT 1 FROM academy_required_gates g WHERE NOT EXISTS (
   SELECT 1 FROM academy_gate_results r WHERE r.job_seq=j.seq AND r.attempt=j.attempts AND r.gate_id=g.id AND r.result='pass' AND r.artifact_sha256=c.artifact_sha256
 ));

-- Pilot supports preview approval only; no production approval or publishing capability.
CREATE TABLE academy_preview_approvals (
  id TEXT PRIMARY KEY, candidate_id TEXT NOT NULL REFERENCES academy_candidates(id),
  quality_job_seq INTEGER NOT NULL REFERENCES academy_jobs(seq), quality_attempt INTEGER NOT NULL,
  artifact_sha256 TEXT NOT NULL CHECK(length(artifact_sha256)=64),
  approved_by TEXT NOT NULL CHECK(length(trim(approved_by))>0),
  reason TEXT NOT NULL CHECK(length(trim(reason))>0),
  created_at INTEGER NOT NULL DEFAULT(unixepoch()),
  UNIQUE(candidate_id,quality_job_seq,quality_attempt)
);
CREATE TRIGGER academy_approval_guard BEFORE INSERT ON academy_preview_approvals BEGIN
  SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM academy_ready_candidates r WHERE r.candidate_id=NEW.candidate_id
    AND r.quality_job_seq=NEW.quality_job_seq AND r.quality_attempt=NEW.quality_attempt AND r.artifact_sha256=NEW.artifact_sha256)
    THEN RAISE(ABORT,'all current quality gates required') END;
END;
CREATE TRIGGER academy_approval_no_update BEFORE UPDATE ON academy_preview_approvals BEGIN SELECT RAISE(ABORT,'approval immutable'); END;
CREATE TRIGGER academy_approval_no_delete BEFORE DELETE ON academy_preview_approvals BEGIN SELECT RAISE(ABORT,'approval immutable'); END;
CREATE VIEW academy_valid_preview_approvals AS
SELECT a.* FROM academy_preview_approvals a JOIN academy_ready_candidates r ON r.candidate_id=a.candidate_id
 AND r.quality_job_seq=a.quality_job_seq AND r.quality_attempt=a.quality_attempt AND r.artifact_sha256=a.artifact_sha256;

-- Append-only LOCAL preview intents, not production publications or network actions.
-- Compare-and-swap on previous event protects independent operators against stale updates.
CREATE TABLE academy_preview_events (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  program_id TEXT NOT NULL, unit_id TEXT NOT NULL,
  candidate_id TEXT NOT NULL REFERENCES academy_candidates(id), approval_id TEXT NOT NULL REFERENCES academy_preview_approvals(id),
  previous_seq INTEGER REFERENCES academy_preview_events(seq),
  action TEXT NOT NULL CHECK(action IN ('activate','rollback')),
  actor TEXT NOT NULL CHECK(length(trim(actor))>0), reason TEXT NOT NULL CHECK(length(trim(reason))>0),
  created_at INTEGER NOT NULL DEFAULT(unixepoch()),
  FOREIGN KEY(program_id,unit_id) REFERENCES academy_work_items(program_id,unit_id)
);
CREATE INDEX academy_preview_unit_history ON academy_preview_events(program_id,unit_id,seq);
CREATE TRIGGER academy_preview_guard BEFORE INSERT ON academy_preview_events BEGIN
  SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM academy_valid_preview_approvals a JOIN academy_candidates c ON c.id=a.candidate_id
    WHERE a.id=NEW.approval_id AND c.id=NEW.candidate_id AND c.program_id=NEW.program_id AND c.unit_id=NEW.unit_id)
    THEN RAISE(ABORT,'current preview approval required') END;
  SELECT CASE WHEN NEW.previous_seq IS NOT (SELECT max(seq) FROM academy_preview_events WHERE program_id=NEW.program_id AND unit_id=NEW.unit_id)
    THEN RAISE(ABORT,'stale previous preview event') END;
  SELECT CASE WHEN EXISTS(SELECT 1 FROM academy_preview_events e WHERE e.seq=NEW.previous_seq AND e.candidate_id=NEW.candidate_id AND (e.approval_id=NEW.approval_id OR NEW.action='rollback'))
    THEN RAISE(ABORT,'candidate already selected under this approval') END;
  SELECT CASE WHEN NEW.action='rollback' AND NOT EXISTS(SELECT 1 FROM academy_preview_events WHERE program_id=NEW.program_id AND unit_id=NEW.unit_id AND candidate_id=NEW.candidate_id)
    THEN RAISE(ABORT,'rollback target was never selected') END;
END;
CREATE TRIGGER academy_preview_no_update BEFORE UPDATE ON academy_preview_events BEGIN SELECT RAISE(ABORT,'preview history immutable'); END;
CREATE TRIGGER academy_preview_no_delete BEFORE DELETE ON academy_preview_events BEGIN SELECT RAISE(ABORT,'preview history immutable'); END;
CREATE VIEW academy_current_preview AS
SELECT e.* FROM academy_preview_events e JOIN academy_valid_preview_approvals a ON a.id=e.approval_id
WHERE e.seq=(SELECT max(seq) FROM academy_preview_events WHERE program_id=e.program_id AND unit_id=e.unit_id);
