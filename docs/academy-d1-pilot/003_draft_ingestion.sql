-- Normalize fully validated staged drafts without activating a catalog slot.
CREATE TABLE academy_draft_ingestions (
  draft_seq INTEGER PRIMARY KEY REFERENCES academy_draft_documents(seq),
  document_sha256 TEXT NOT NULL CHECK(length(document_sha256)=64),
  version_id TEXT NOT NULL UNIQUE REFERENCES content_versions(id),
  content_sha256 TEXT NOT NULL CHECK(length(content_sha256)=64),
  validator_ref TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT(unixepoch())
);
CREATE TRIGGER academy_ingestion_guard BEFORE INSERT ON academy_draft_ingestions BEGIN
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM academy_draft_documents d JOIN academy_jobs j ON j.seq=d.job_seq
    JOIN academy_work_items w ON w.program_id=d.program_id AND w.unit_id=d.unit_id
    JOIN units u ON u.program_id=d.program_id AND u.id=d.unit_id
    JOIN content_versions v ON v.unit_id=u.id
    WHERE d.seq=NEW.draft_seq AND d.document_sha256=NEW.document_sha256
      AND j.stage='author' AND j.state='done' AND j.attempts=d.attempt
      AND w.disposition='planned' AND u.source_status='planned' AND v.state='draft'
      AND v.id=NEW.version_id AND v.content_sha256=NEW.content_sha256
      AND v.schema_version=2
  ) THEN RAISE(ABORT,'ingestion requires completed current author draft and planned slot') END;
END;
CREATE TRIGGER academy_ingestion_immutable_update BEFORE UPDATE ON academy_draft_ingestions BEGIN SELECT RAISE(ABORT,'draft ingestion immutable'); END;
CREATE TRIGGER academy_ingestion_immutable_delete BEFORE DELETE ON academy_draft_ingestions BEGIN SELECT RAISE(ABORT,'draft ingestion immutable'); END;
-- Existing imported versions are not affected; newly linked draft revisions are immutable.
CREATE TRIGGER academy_linked_version_update BEFORE UPDATE ON content_versions
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.id)
BEGIN SELECT RAISE(ABORT,'linked draft version immutable'); END;
CREATE TRIGGER academy_linked_version_delete BEFORE DELETE ON content_versions
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.id)
BEGIN SELECT RAISE(ABORT,'linked draft version immutable'); END;
CREATE TRIGGER academy_linked_lessons_insert BEFORE INSERT ON lessons
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_lessons_update BEFORE UPDATE ON lessons
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id) OR EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_lessons_delete BEFORE DELETE ON lessons
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_learning_blocks_insert BEFORE INSERT ON learning_blocks
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_learning_blocks_update BEFORE UPDATE ON learning_blocks
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id) OR EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_learning_blocks_delete BEFORE DELETE ON learning_blocks
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_vocabulary_insert BEFORE INSERT ON vocabulary
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_vocabulary_update BEFORE UPDATE ON vocabulary
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id) OR EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_vocabulary_delete BEFORE DELETE ON vocabulary
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_grammar_topics_insert BEFORE INSERT ON grammar_topics
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_grammar_topics_update BEFORE UPDATE ON grammar_topics
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id) OR EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_grammar_topics_delete BEFORE DELETE ON grammar_topics
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_media_assets_insert BEFORE INSERT ON media_assets
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_media_assets_update BEFORE UPDATE ON media_assets
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id) OR EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_media_assets_delete BEFORE DELETE ON media_assets
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_pronunciations_insert BEFORE INSERT ON pronunciations
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_pronunciations_update BEFORE UPDATE ON pronunciations
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id) OR EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_pronunciations_delete BEFORE DELETE ON pronunciations
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_projects_insert BEFORE INSERT ON projects
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_projects_update BEFORE UPDATE ON projects
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id) OR EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_projects_delete BEFORE DELETE ON projects
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_assessments_insert BEFORE INSERT ON assessments
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_assessments_update BEFORE UPDATE ON assessments
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id) OR EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_assessments_delete BEFORE DELETE ON assessments
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_reviews_insert BEFORE INSERT ON reviews
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_reviews_update BEFORE UPDATE ON reviews
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id) OR EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_reviews_delete BEFORE DELETE ON reviews
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_exercises_insert BEFORE INSERT ON exercises
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_exercises_update BEFORE UPDATE ON exercises
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id) OR EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_exercises_delete BEFORE DELETE ON exercises
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_unit_steps_insert BEFORE INSERT ON unit_steps
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_unit_steps_update BEFORE UPDATE ON unit_steps
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id) OR EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=NEW.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
CREATE TRIGGER academy_linked_unit_steps_delete BEFORE DELETE ON unit_steps
WHEN EXISTS(SELECT 1 FROM academy_draft_ingestions WHERE version_id=OLD.version_id)
BEGIN SELECT RAISE(ABORT,'linked draft rows immutable'); END;
