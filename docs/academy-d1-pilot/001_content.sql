-- PusulaAkademi: content-only pilot for the existing reference schema v2.
-- SQLite/D1 SQL; no production bindings or student data.
CREATE TABLE programs (
  id TEXT PRIMARY KEY, title TEXT NOT NULL CHECK(json_valid(title))
);
CREATE TABLE levels (
  program_id TEXT NOT NULL REFERENCES programs(id), id TEXT NOT NULL,
  position INTEGER NOT NULL CHECK(position >= 0),
  catalog_json TEXT NOT NULL CHECK(json_valid(catalog_json)),
  PRIMARY KEY(program_id,id), UNIQUE(program_id,position),
  CHECK(json_extract(catalog_json,'$.id')=id)
);
CREATE TABLE units (
  id TEXT PRIMARY KEY, program_id TEXT NOT NULL, level_id TEXT NOT NULL,
  position INTEGER NOT NULL CHECK(position >= 0), slug TEXT NOT NULL,
  catalog_json TEXT NOT NULL CHECK(json_valid(catalog_json)),
  source_status TEXT NOT NULL CHECK(source_status IN ('planned','available','legacy')),
  FOREIGN KEY(program_id,level_id) REFERENCES levels(program_id,id),
  UNIQUE(program_id,position), UNIQUE(program_id,level_id,slug),
  CHECK(json_extract(catalog_json,'$.id')=id)
);
CREATE TABLE content_versions (
  id TEXT PRIMARY KEY, unit_id TEXT NOT NULL REFERENCES units(id),
  parent_version_id TEXT REFERENCES content_versions(id),
  schema_version INTEGER NOT NULL CHECK(schema_version=2),
  content_sha256 TEXT NOT NULL CHECK(length(content_sha256)=64),
  source_blob_sha TEXT,
  metadata_json TEXT NOT NULL CHECK(json_valid(metadata_json)),
  fields_json TEXT NOT NULL CHECK(json_valid(fields_json)),
  state TEXT NOT NULL DEFAULT 'imported' CHECK(state IN ('draft','imported','validated','approved','retired')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(unit_id,content_sha256)
);
CREATE INDEX versions_unit_state ON content_versions(unit_id,state);
CREATE TABLE lessons (
  version_id TEXT NOT NULL REFERENCES content_versions(id),
  id TEXT NOT NULL, position INTEGER NOT NULL CHECK(position>=0),
  payload_json TEXT NOT NULL CHECK(json_valid(payload_json)),
  fields_json TEXT NOT NULL CHECK(json_valid(fields_json)),
  PRIMARY KEY(version_id,id), UNIQUE(version_id,position),
  CHECK(json_extract(payload_json,'$.id')=id)
);
CREATE TABLE learning_blocks (
  version_id TEXT NOT NULL, lesson_id TEXT NOT NULL, id TEXT NOT NULL,
  position INTEGER NOT NULL CHECK(position>=0),
  payload_json TEXT NOT NULL CHECK(json_valid(payload_json)),
  PRIMARY KEY(version_id,lesson_id,id), UNIQUE(version_id,lesson_id,position),
  FOREIGN KEY(version_id,lesson_id) REFERENCES lessons(version_id,id),
  CHECK(json_extract(payload_json,'$.id')=id)
);
CREATE TABLE vocabulary (
  version_id TEXT NOT NULL, lesson_id TEXT NOT NULL,
  position INTEGER NOT NULL CHECK(position>=0),
  payload_json TEXT NOT NULL CHECK(json_valid(payload_json)),
  PRIMARY KEY(version_id,lesson_id,position),
  FOREIGN KEY(version_id,lesson_id) REFERENCES lessons(version_id,id)
);
CREATE TABLE grammar_topics (
  version_id TEXT NOT NULL REFERENCES content_versions(id),
  position INTEGER NOT NULL CHECK(position>=0),
  payload_json TEXT NOT NULL CHECK(json_valid(payload_json)),
  PRIMARY KEY(version_id,position)
);
CREATE TABLE media_assets (
  version_id TEXT NOT NULL REFERENCES content_versions(id), id TEXT NOT NULL,
  position INTEGER NOT NULL CHECK(position>=0), src TEXT NOT NULL,
  sha256 TEXT NOT NULL CHECK(length(sha256)=64),
  payload_json TEXT NOT NULL CHECK(json_valid(payload_json)),
  PRIMARY KEY(version_id,id), UNIQUE(version_id,position),
  CHECK(json_extract(payload_json,'$.id')=id),
  CHECK(json_extract(payload_json,'$.src')=src),
  CHECK(json_extract(payload_json,'$.sha256')=sha256)
);
CREATE TABLE pronunciations (
  version_id TEXT NOT NULL REFERENCES content_versions(id),
  german_text TEXT NOT NULL, turkish_reading TEXT NOT NULL,
  PRIMARY KEY(version_id,german_text)
);
CREATE TABLE projects (
  version_id TEXT PRIMARY KEY REFERENCES content_versions(id),
  payload_json TEXT NOT NULL CHECK(json_valid(payload_json))
);
CREATE TABLE assessments (
  version_id TEXT PRIMARY KEY REFERENCES content_versions(id),
  pass_score INTEGER NOT NULL CHECK(pass_score>0)
);
CREATE TABLE reviews (
  version_id TEXT NOT NULL REFERENCES content_versions(id),
  day INTEGER NOT NULL CHECK(day>0), position INTEGER NOT NULL CHECK(position>=0),
  payload_json TEXT NOT NULL CHECK(json_valid(payload_json)),
  PRIMARY KEY(version_id,day), UNIQUE(version_id,position)
);
CREATE TABLE exercises (
  version_id TEXT NOT NULL REFERENCES content_versions(id), id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('lesson','test','review')),
  lesson_id TEXT, review_day INTEGER,
  position INTEGER NOT NULL CHECK(position>=0), type TEXT NOT NULL,
  payload_json TEXT NOT NULL CHECK(json_valid(payload_json)),
  PRIMARY KEY(version_id,id),
  FOREIGN KEY(version_id,lesson_id) REFERENCES lessons(version_id,id),
  FOREIGN KEY(version_id,review_day) REFERENCES reviews(version_id,day),
  CHECK((kind='lesson' AND lesson_id IS NOT NULL AND review_day IS NULL)
     OR (kind='test' AND lesson_id IS NULL AND review_day IS NULL)
     OR (kind='review' AND lesson_id IS NULL AND review_day IS NOT NULL)),
  CHECK(json_extract(payload_json,'$.id')=id),
  CHECK(json_extract(payload_json,'$.type')=type)
);
CREATE UNIQUE INDEX exercise_lesson_order ON exercises(version_id,lesson_id,position) WHERE kind='lesson';
CREATE UNIQUE INDEX exercise_test_order ON exercises(version_id,position) WHERE kind='test';
CREATE UNIQUE INDEX exercise_review_order ON exercises(version_id,review_day,position) WHERE kind='review';
CREATE TABLE unit_steps (
  version_id TEXT NOT NULL REFERENCES content_versions(id), id TEXT NOT NULL,
  position INTEGER NOT NULL CHECK(position>=0),
  payload_json TEXT NOT NULL CHECK(json_valid(payload_json)),
  PRIMARY KEY(version_id,id), UNIQUE(version_id,position)
);
CREATE TABLE quality_checks (
  version_id TEXT NOT NULL REFERENCES content_versions(id),
  check_name TEXT NOT NULL, result TEXT NOT NULL CHECK(result IN ('pass','fail')),
  evidence_json TEXT NOT NULL CHECK(json_valid(evidence_json)),
  checked_at TEXT DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(version_id,check_name)
);
-- A successful round-trip is not curriculum approval or release authorization.
CREATE TABLE publications (
  id TEXT PRIMARY KEY, version_id TEXT NOT NULL REFERENCES content_versions(id),
  scope TEXT NOT NULL CHECK(scope IN ('preview','production')),
  state TEXT NOT NULL CHECK(state IN ('pending','published','failed','superseded')),
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
-- Run identity and leases prevent parallel workers from silently duplicating the same task.
CREATE TABLE production_jobs (
  id TEXT PRIMARY KEY, unit_id TEXT NOT NULL REFERENCES units(id),
  stage TEXT NOT NULL, target_version_id TEXT REFERENCES content_versions(id),
  idempotency_key TEXT NOT NULL UNIQUE,
  state TEXT NOT NULL CHECK(state IN ('queued','running','done','failed')),
  lease_token TEXT, lease_until TEXT, attempts INTEGER NOT NULL DEFAULT 0,
  CHECK(attempts>=0)
);
-- Separate plan from renderable content: planned A2/B1/B2 records must not
-- accidentally become routes or published units. The curriculum document is
-- a draft reference; import preserves the source wording without approval.
CREATE TABLE curriculum_plan (
  program_id TEXT NOT NULL, unit_id TEXT NOT NULL, level_id TEXT NOT NULL,
  unit_number INTEGER NOT NULL CHECK(unit_number>0),
  topic_tr TEXT NOT NULL, grammar_focus TEXT NOT NULL, dialogue TEXT NOT NULL,
  source_blob_sha TEXT NOT NULL,
  PRIMARY KEY(program_id,unit_id),
  UNIQUE(program_id,level_id,unit_number),
  FOREIGN KEY(program_id,level_id) REFERENCES levels(program_id,id)
);
CREATE TABLE curriculum_audio_plan (
  program_id TEXT NOT NULL, unit_id TEXT NOT NULL, position INTEGER NOT NULL CHECK(position>=0),
  source_path TEXT NOT NULL,
  PRIMARY KEY(program_id,unit_id,position),
  FOREIGN KEY(program_id,unit_id) REFERENCES curriculum_plan(program_id,unit_id),
  UNIQUE(program_id,source_path)
);
