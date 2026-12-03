-- Private offline prototype metadata only. Not a public release schema.
CREATE TABLE fixture_ui_config (
  singleton INTEGER PRIMARY KEY CHECK(singleton=1),
  config_json TEXT NOT NULL CHECK(json_valid(config_json))
);
CREATE TABLE fixture_story_ui (
  story_id TEXT NOT NULL, revision INTEGER NOT NULL,
  presentation_json TEXT NOT NULL CHECK(json_valid(presentation_json)),
  PRIMARY KEY(story_id,revision),
  FOREIGN KEY(story_id,revision) REFERENCES story_revision(story_id,revision)
);
CREATE TRIGGER fixture_story_ui_insert BEFORE INSERT ON fixture_story_ui
WHEN NOT EXISTS(SELECT 1 FROM story s JOIN story_revision r USING(story_id)
  WHERE s.story_id=NEW.story_id AND r.revision=NEW.revision AND s.fixture=1 AND r.sealed=0)
BEGIN SELECT RAISE(ABORT,'unsealed fixture revision required'); END;
CREATE TRIGGER fixture_story_ui_update BEFORE UPDATE ON fixture_story_ui
BEGIN SELECT RAISE(ABORT,'fixture presentation immutable; create revision'); END;
CREATE TRIGGER fixture_story_ui_delete BEFORE DELETE ON fixture_story_ui
WHEN EXISTS(SELECT 1 FROM story_revision r WHERE r.story_id=OLD.story_id AND r.revision=OLD.revision AND r.sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed fixture presentation'); END;
CREATE TRIGGER fixture_ui_config_update BEFORE UPDATE ON fixture_ui_config
BEGIN SELECT RAISE(ABORT,'fixture config immutable'); END;
CREATE TRIGGER fixture_ui_config_delete BEFORE DELETE ON fixture_ui_config
BEGIN SELECT RAISE(ABORT,'fixture config immutable'); END;
