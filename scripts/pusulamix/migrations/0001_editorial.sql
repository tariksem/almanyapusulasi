-- Candidate D1 migration; verified in local SQLite only. No account IDs, remote commands or publishing.
CREATE TABLE category (
  category_id TEXT PRIMARY KEY, label_tr TEXT NOT NULL, label_de TEXT NOT NULL
);
CREATE TABLE subcategory (
  category_id TEXT NOT NULL REFERENCES category(category_id),
  sub_id TEXT NOT NULL, label_tr TEXT NOT NULL, label_de TEXT NOT NULL,
  activation TEXT NOT NULL, PRIMARY KEY(category_id,sub_id), UNIQUE(sub_id)
);
CREATE TABLE format (
  format_id TEXT PRIMARY KEY, shell TEXT NOT NULL CHECK(shell IN ('article','play')),
  contract_json TEXT NOT NULL CHECK(json_valid(contract_json))
);
CREATE TABLE series (
  series_id TEXT PRIMARY KEY,label_tr TEXT NOT NULL,label_de TEXT NOT NULL
);
CREATE TABLE story (
  story_id TEXT PRIMARY KEY, semantic_key TEXT NOT NULL UNIQUE,
  category_id TEXT NOT NULL, sub_id TEXT NOT NULL,
  format_id TEXT NOT NULL REFERENCES format(format_id),
  series_id TEXT REFERENCES series(series_id),
  geography TEXT NOT NULL, risk TEXT NOT NULL CHECK(risk IN ('low','medium','high','prohibited')),
  fixture INTEGER NOT NULL CHECK(fixture IN (0,1)),
  locale_policy TEXT NOT NULL DEFAULT 'tr-de' CHECK(locale_policy='tr-de'),
  FOREIGN KEY(category_id,sub_id) REFERENCES subcategory(category_id,sub_id)
);
CREATE TABLE story_revision (
  story_id TEXT NOT NULL REFERENCES story(story_id), revision INTEGER NOT NULL CHECK(revision>0),
  digest TEXT NOT NULL CHECK(length(digest)=64), policy_version TEXT NOT NULL,
  created_at INTEGER NOT NULL, expires_at INTEGER,
  sealed INTEGER NOT NULL DEFAULT 0 CHECK(sealed IN (0,1)),
  PRIMARY KEY(story_id,revision), UNIQUE(story_id,revision,digest,policy_version)
);
CREATE TABLE story_locale (
  story_id TEXT NOT NULL,revision INTEGER NOT NULL,
  locale TEXT NOT NULL CHECK(locale IN ('tr','de')),
  title TEXT NOT NULL CHECK(length(trim(title))>0),teaser TEXT NOT NULL CHECK(length(trim(teaser))>0),
  blocks_json TEXT NOT NULL CHECK(json_valid(blocks_json)),path TEXT NOT NULL,
  PRIMARY KEY(story_id,revision,locale),
  FOREIGN KEY(story_id,revision) REFERENCES story_revision(story_id,revision)
);
CREATE TABLE route_registry (
  story_id TEXT NOT NULL REFERENCES story(story_id), locale TEXT NOT NULL CHECK(locale IN ('tr','de')), path TEXT NOT NULL UNIQUE,
  PRIMARY KEY(story_id,locale),
  CHECK((locale='tr' AND path LIKE '/pusulamix/%') OR (locale='de' AND path LIKE '/de/pusulamix/%'))
);
CREATE TABLE source (
  source_id TEXT PRIMARY KEY, url TEXT NOT NULL, publisher TEXT NOT NULL,
  checked_at INTEGER NOT NULL, published_at INTEGER, evidence_ref TEXT NOT NULL
);
CREATE TABLE claim (
  story_id TEXT NOT NULL,revision INTEGER NOT NULL,claim_id TEXT NOT NULL,
  fact_json TEXT NOT NULL CHECK(json_valid(fact_json)),
  PRIMARY KEY(story_id,revision,claim_id),
  FOREIGN KEY(story_id,revision) REFERENCES story_revision(story_id,revision)
);
CREATE TABLE claim_source (
  story_id TEXT NOT NULL,revision INTEGER NOT NULL,claim_id TEXT NOT NULL,source_id TEXT NOT NULL REFERENCES source(source_id),
  PRIMARY KEY(story_id,revision,claim_id,source_id),
  FOREIGN KEY(story_id,revision,claim_id) REFERENCES claim(story_id,revision,claim_id)
);
CREATE TABLE media_usage (
  story_id TEXT NOT NULL,revision INTEGER NOT NULL,asset_id TEXT NOT NULL,
  asset_ref TEXT NOT NULL,rights_status TEXT NOT NULL CHECK(rights_status IN ('pending','cleared','rejected')),
  rights_ref TEXT, expires_at INTEGER, alt_tr TEXT NOT NULL,alt_de TEXT NOT NULL,
  PRIMARY KEY(story_id,revision,asset_id),
  FOREIGN KEY(story_id,revision) REFERENCES story_revision(story_id,revision),
  CHECK(rights_status!='cleared' OR (rights_ref IS NOT NULL AND length(trim(rights_ref))>0))
);
CREATE TABLE question (
  story_id TEXT NOT NULL,revision INTEGER NOT NULL,question_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('scored','preference')),text_tr TEXT NOT NULL,text_de TEXT NOT NULL,
  explanation_tr TEXT,explanation_de TEXT,
  PRIMARY KEY(story_id,revision,question_id),
  FOREIGN KEY(story_id,revision) REFERENCES story_revision(story_id,revision)
);
CREATE TABLE option_choice (
  story_id TEXT NOT NULL,revision INTEGER NOT NULL,question_id TEXT NOT NULL,option_id TEXT NOT NULL,
  text_tr TEXT NOT NULL,text_de TEXT NOT NULL,art_ref TEXT,alt_tr TEXT,alt_de TEXT,
  PRIMARY KEY(story_id,revision,question_id,option_id),
  FOREIGN KEY(story_id,revision,question_id) REFERENCES question(story_id,revision,question_id)
);
CREATE TABLE answer_key (
  story_id TEXT NOT NULL,revision INTEGER NOT NULL,question_id TEXT NOT NULL,option_id TEXT NOT NULL,
  PRIMARY KEY(story_id,revision,question_id),
  FOREIGN KEY(story_id,revision,question_id,option_id) REFERENCES option_choice(story_id,revision,question_id,option_id)
);
CREATE TABLE qa_result (
  story_id TEXT NOT NULL,revision INTEGER NOT NULL,digest TEXT NOT NULL,policy_version TEXT NOT NULL,
  gate INTEGER NOT NULL CHECK(gate BETWEEN 0 AND 9), status TEXT NOT NULL CHECK(status IN ('PASS','HOLD','REJECT')),
  reviewer TEXT NOT NULL CHECK(length(trim(reviewer))>0),evidence_ref TEXT NOT NULL CHECK(length(trim(evidence_ref))>0),reviewed_at INTEGER NOT NULL,
  PRIMARY KEY(story_id,revision,gate),
  FOREIGN KEY(story_id,revision,digest,policy_version) REFERENCES story_revision(story_id,revision,digest,policy_version)
);
CREATE TABLE editorial_job (
  job_id TEXT PRIMARY KEY,story_id TEXT NOT NULL,revision INTEGER NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('scout','studio','editor','publisher','watchdog')),
  state TEXT NOT NULL CHECK(state IN ('queued','leased','done','held','dead_letter')),
  idempotency_key TEXT NOT NULL UNIQUE, attempt INTEGER NOT NULL DEFAULT 0 CHECK(attempt>=0),
  next_attempt INTEGER NOT NULL,lease_until INTEGER,owner TEXT,
  fencing_token INTEGER NOT NULL DEFAULT 0 CHECK(fencing_token>=0),
  FOREIGN KEY(story_id,revision) REFERENCES story_revision(story_id,revision),
  CHECK((state='leased' AND lease_until IS NOT NULL AND owner IS NOT NULL) OR (state!='leased' AND lease_until IS NULL AND owner IS NULL))
);
CREATE TABLE release_record (
  release_id TEXT PRIMARY KEY,manifest_digest TEXT NOT NULL UNIQUE,
  repo_sha TEXT NOT NULL,state TEXT NOT NULL CHECK(state IN ('prepared','deploying','deployed','verified','held','rolled_back')),
  artifact_digest TEXT,verified_at INTEGER,
  CHECK(state!='verified' OR (artifact_digest IS NOT NULL AND verified_at IS NOT NULL))
);
CREATE TABLE release_item (
  release_id TEXT NOT NULL REFERENCES release_record(release_id),story_id TEXT NOT NULL,revision INTEGER NOT NULL,locale TEXT NOT NULL,
  PRIMARY KEY(release_id,story_id,locale),
  FOREIGN KEY(story_id,revision,locale) REFERENCES story_locale(story_id,revision,locale)
);
CREATE TABLE audit_event (
  event_id INTEGER PRIMARY KEY,actor TEXT NOT NULL,event_type TEXT NOT NULL,entity_id TEXT NOT NULL,
  occurred_at INTEGER NOT NULL,reason TEXT NOT NULL
);
CREATE TABLE publishing_control (
  singleton INTEGER PRIMARY KEY CHECK(singleton=1),enabled INTEGER NOT NULL CHECK(enabled IN (0,1)),
  authorized_policy TEXT,authorization_ref TEXT,
  CHECK(enabled=0 OR (authorized_policy IS NOT NULL AND length(trim(authorized_policy))>0 AND authorization_ref IS NOT NULL AND length(trim(authorization_ref))>0))
);
INSERT INTO publishing_control VALUES(1,0,NULL,NULL);
CREATE INDEX idx_job_ready ON editorial_job(role,state,next_attempt,lease_until);
CREATE INDEX idx_story_category ON story(category_id,sub_id);
CREATE INDEX idx_expiry ON story_revision(expires_at);
CREATE INDEX idx_story_series ON story(series_id);
-- Immutable sealed revisions; write metadata/children before seal. Revision hash is app-computed.
CREATE TRIGGER revision_frozen_update BEFORE UPDATE ON story_revision WHEN OLD.sealed=1
BEGIN SELECT RAISE(ABORT,'sealed revision'); END;
CREATE TRIGGER revision_frozen_delete BEFORE DELETE ON story_revision WHEN OLD.sealed=1
BEGIN SELECT RAISE(ABORT,'sealed revision'); END;
CREATE TRIGGER story_frozen_update BEFORE UPDATE ON story WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=OLD.story_id AND sealed=1)
BEGIN SELECT RAISE(ABORT,'story identity locked; add revision or review migration'); END;
CREATE TRIGGER scored_answer_only BEFORE INSERT ON answer_key WHEN EXISTS(
  SELECT 1 FROM question WHERE story_id=NEW.story_id AND revision=NEW.revision AND question_id=NEW.question_id AND kind!='scored')
BEGIN SELECT RAISE(ABORT,'preference cannot be scored'); END;
CREATE TRIGGER seal_required_fields BEFORE UPDATE OF sealed ON story_revision WHEN NEW.sealed=1 AND OLD.sealed=0
BEGIN
  SELECT CASE WHEN (SELECT count(*) FROM story_locale WHERE story_id=NEW.story_id AND revision=NEW.revision)!=2
    THEN RAISE(ABORT,'TR/DE locale pair required') END;
  SELECT CASE WHEN EXISTS(
    SELECT 1 FROM story_locale l WHERE l.story_id=NEW.story_id AND l.revision=NEW.revision AND NOT EXISTS(
      SELECT 1 FROM route_registry r WHERE r.story_id=l.story_id AND r.locale=l.locale AND r.path=l.path))
    THEN RAISE(ABORT,'route registry mismatch') END;
  SELECT CASE WHEN EXISTS(
    SELECT 1 FROM question q WHERE q.story_id=NEW.story_id AND q.revision=NEW.revision AND
      ((SELECT count(*) FROM option_choice o WHERE o.story_id=q.story_id AND o.revision=q.revision AND o.question_id=q.question_id)<2
       OR (q.kind='scored' AND (q.explanation_tr IS NULL OR q.explanation_de IS NULL OR NOT EXISTS(
         SELECT 1 FROM answer_key a WHERE a.story_id=q.story_id AND a.revision=q.revision AND a.question_id=q.question_id)))
       OR (q.kind='preference' AND EXISTS(SELECT 1 FROM answer_key a WHERE a.story_id=q.story_id AND a.revision=q.revision AND a.question_id=q.question_id))))
    THEN RAISE(ABORT,'invalid question set') END;
END;
-- This view is a NON-AUTHORITATIVE structural eligibility check; never a publisher. Real QA must prove source/rights/risk; actual deployment separate.
CREATE VIEW structurally_eligible_revision AS
SELECT r.story_id,r.revision,r.digest,r.policy_version
FROM story_revision r JOIN story s USING(story_id) JOIN publishing_control p ON p.singleton=1
WHERE p.enabled=1 AND p.authorized_policy=r.policy_version AND s.fixture=0 AND s.risk='low' AND r.sealed=1
  AND (r.expires_at IS NULL OR r.expires_at>unixepoch())
  AND r.revision=(SELECT max(x.revision) FROM story_revision x WHERE x.story_id=r.story_id)
  AND (SELECT count(*) FROM qa_result q WHERE q.story_id=r.story_id AND q.revision=r.revision AND q.status='PASS')=10
  AND NOT EXISTS(SELECT 1 FROM media_usage m WHERE m.story_id=r.story_id AND m.revision=r.revision AND (m.rights_status!='cleared' OR (m.expires_at IS NOT NULL AND m.expires_at<=unixepoch())))
  AND NOT EXISTS(SELECT 1 FROM claim c WHERE c.story_id=r.story_id AND c.revision=r.revision AND NOT EXISTS(
    SELECT 1 FROM claim_source cs WHERE cs.story_id=c.story_id AND cs.revision=c.revision AND cs.claim_id=c.claim_id));
CREATE TRIGGER story_locale_frozen_insert BEFORE INSERT ON story_locale WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=NEW.story_id AND revision=NEW.revision AND sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed revision child'); END;
CREATE TRIGGER story_locale_frozen_delete BEFORE DELETE ON story_locale WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=OLD.story_id AND revision=OLD.revision AND sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed revision child'); END;
CREATE TRIGGER story_locale_frozen_update BEFORE UPDATE ON story_locale WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=OLD.story_id AND revision=OLD.revision AND sealed=1) OR EXISTS(SELECT 1 FROM story_revision WHERE story_id=NEW.story_id AND revision=NEW.revision AND sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed revision child'); END;
CREATE TRIGGER claim_frozen_insert BEFORE INSERT ON claim WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=NEW.story_id AND revision=NEW.revision AND sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed revision child'); END;
CREATE TRIGGER claim_frozen_delete BEFORE DELETE ON claim WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=OLD.story_id AND revision=OLD.revision AND sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed revision child'); END;
CREATE TRIGGER claim_frozen_update BEFORE UPDATE ON claim WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=OLD.story_id AND revision=OLD.revision AND sealed=1) OR EXISTS(SELECT 1 FROM story_revision WHERE story_id=NEW.story_id AND revision=NEW.revision AND sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed revision child'); END;
CREATE TRIGGER claim_source_frozen_insert BEFORE INSERT ON claim_source WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=NEW.story_id AND revision=NEW.revision AND sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed revision child'); END;
CREATE TRIGGER claim_source_frozen_delete BEFORE DELETE ON claim_source WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=OLD.story_id AND revision=OLD.revision AND sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed revision child'); END;
CREATE TRIGGER claim_source_frozen_update BEFORE UPDATE ON claim_source WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=OLD.story_id AND revision=OLD.revision AND sealed=1) OR EXISTS(SELECT 1 FROM story_revision WHERE story_id=NEW.story_id AND revision=NEW.revision AND sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed revision child'); END;
CREATE TRIGGER media_usage_frozen_insert BEFORE INSERT ON media_usage WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=NEW.story_id AND revision=NEW.revision AND sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed revision child'); END;
CREATE TRIGGER media_usage_frozen_delete BEFORE DELETE ON media_usage WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=OLD.story_id AND revision=OLD.revision AND sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed revision child'); END;
CREATE TRIGGER media_usage_frozen_update BEFORE UPDATE ON media_usage WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=OLD.story_id AND revision=OLD.revision AND sealed=1) OR EXISTS(SELECT 1 FROM story_revision WHERE story_id=NEW.story_id AND revision=NEW.revision AND sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed revision child'); END;
CREATE TRIGGER question_frozen_insert BEFORE INSERT ON question WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=NEW.story_id AND revision=NEW.revision AND sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed revision child'); END;
CREATE TRIGGER question_frozen_delete BEFORE DELETE ON question WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=OLD.story_id AND revision=OLD.revision AND sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed revision child'); END;
CREATE TRIGGER question_frozen_update BEFORE UPDATE ON question WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=OLD.story_id AND revision=OLD.revision AND sealed=1) OR EXISTS(SELECT 1 FROM story_revision WHERE story_id=NEW.story_id AND revision=NEW.revision AND sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed revision child'); END;
CREATE TRIGGER option_choice_frozen_insert BEFORE INSERT ON option_choice WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=NEW.story_id AND revision=NEW.revision AND sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed revision child'); END;
CREATE TRIGGER option_choice_frozen_delete BEFORE DELETE ON option_choice WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=OLD.story_id AND revision=OLD.revision AND sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed revision child'); END;
CREATE TRIGGER option_choice_frozen_update BEFORE UPDATE ON option_choice WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=OLD.story_id AND revision=OLD.revision AND sealed=1) OR EXISTS(SELECT 1 FROM story_revision WHERE story_id=NEW.story_id AND revision=NEW.revision AND sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed revision child'); END;
CREATE TRIGGER answer_key_frozen_insert BEFORE INSERT ON answer_key WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=NEW.story_id AND revision=NEW.revision AND sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed revision child'); END;
CREATE TRIGGER answer_key_frozen_delete BEFORE DELETE ON answer_key WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=OLD.story_id AND revision=OLD.revision AND sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed revision child'); END;
CREATE TRIGGER answer_key_frozen_update BEFORE UPDATE ON answer_key WHEN EXISTS(SELECT 1 FROM story_revision WHERE story_id=OLD.story_id AND revision=OLD.revision AND sealed=1) OR EXISTS(SELECT 1 FROM story_revision WHERE story_id=NEW.story_id AND revision=NEW.revision AND sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed revision child'); END;
CREATE TRIGGER source_frozen_update BEFORE UPDATE ON source WHEN EXISTS(
    SELECT 1 FROM claim_source cs JOIN story_revision r USING(story_id,revision) WHERE cs.source_id=OLD.source_id AND r.sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed source'); END;
CREATE TRIGGER route_frozen_update BEFORE UPDATE ON route_registry WHEN EXISTS(
    SELECT 1 FROM story_revision r WHERE r.story_id=OLD.story_id AND r.sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed route'); END;
CREATE TRIGGER source_frozen_delete BEFORE DELETE ON source WHEN EXISTS(
    SELECT 1 FROM claim_source cs JOIN story_revision r USING(story_id,revision) WHERE cs.source_id=OLD.source_id AND r.sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed source'); END;
CREATE TRIGGER route_frozen_delete BEFORE DELETE ON route_registry WHEN EXISTS(
    SELECT 1 FROM story_revision r WHERE r.story_id=OLD.story_id AND r.sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed route'); END;
CREATE TRIGGER revision_insert_unsealed BEFORE INSERT ON story_revision WHEN NEW.sealed!=0
BEGIN SELECT RAISE(ABORT,'insert unsealed then validate seal'); END;
-- Structural release guard; actual remote publication is not implemented.
CREATE TRIGGER release_item_eligibility BEFORE INSERT ON release_item WHEN NOT EXISTS(
  SELECT 1 FROM structurally_eligible_revision e WHERE e.story_id=NEW.story_id AND e.revision=NEW.revision)
BEGIN SELECT RAISE(ABORT,'not structurally eligible'); END;
