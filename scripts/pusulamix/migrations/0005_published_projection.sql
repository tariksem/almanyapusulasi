-- Production-compatible, immutable public projection of existing approved publications.
-- Separate from native editorial drafts, QA and simulation tables; no synthetic QA statements.
CREATE TABLE IF NOT EXISTS pm_pub_blob (
 digest TEXT PRIMARY KEY CHECK(length(digest)=64),
 payload TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS pm_pub_release (
 release_id TEXT PRIMARY KEY CHECK(length(release_id)=64),
 as_of TEXT NOT NULL,
 source_commit TEXT NOT NULL CHECK(length(source_commit)=40),
 expected_items INTEGER NOT NULL CHECK(expected_items>0),
 sealed INTEGER NOT NULL DEFAULT 0 CHECK(sealed IN (0,1))
);
CREATE TABLE IF NOT EXISTS pm_pub_member (
 release_id TEXT NOT NULL REFERENCES pm_pub_release(release_id),
 item_key TEXT NOT NULL,
 digest TEXT NOT NULL REFERENCES pm_pub_blob(digest),
 PRIMARY KEY(release_id,item_key)
);
CREATE TABLE IF NOT EXISTS pm_pub_head (
 singleton INTEGER PRIMARY KEY CHECK(singleton=1),
 release_id TEXT NOT NULL REFERENCES pm_pub_release(release_id),
 generation INTEGER NOT NULL CHECK(generation>0)
);
CREATE TRIGGER IF NOT EXISTS pm_pub_blob_update BEFORE UPDATE ON pm_pub_blob
BEGIN SELECT RAISE(ABORT,'public content immutable'); END;
CREATE TRIGGER IF NOT EXISTS pm_pub_blob_delete BEFORE DELETE ON pm_pub_blob
BEGIN SELECT RAISE(ABORT,'retain public content'); END;
CREATE TRIGGER IF NOT EXISTS pm_pub_member_update BEFORE UPDATE ON pm_pub_member
BEGIN SELECT RAISE(ABORT,'release membership immutable'); END;
CREATE TRIGGER IF NOT EXISTS pm_pub_member_delete BEFORE DELETE ON pm_pub_member
BEGIN SELECT RAISE(ABORT,'retain release membership'); END;
CREATE TRIGGER IF NOT EXISTS pm_pub_member_insert BEFORE INSERT ON pm_pub_member
WHEN (SELECT sealed FROM pm_pub_release WHERE release_id=NEW.release_id)=1
BEGIN SELECT RAISE(ABORT,'sealed release'); END;
CREATE TRIGGER IF NOT EXISTS pm_pub_release_frozen BEFORE UPDATE ON pm_pub_release
WHEN OLD.sealed=1 OR NEW.release_id<>OLD.release_id OR NEW.as_of<>OLD.as_of
 OR NEW.source_commit<>OLD.source_commit OR NEW.expected_items<>OLD.expected_items
BEGIN SELECT RAISE(ABORT,'release immutable'); END;
CREATE TRIGGER IF NOT EXISTS pm_pub_release_seal BEFORE UPDATE OF sealed ON pm_pub_release
WHEN NEW.sealed=1 AND (SELECT count(*) FROM pm_pub_member WHERE release_id=NEW.release_id)<>NEW.expected_items
BEGIN SELECT RAISE(ABORT,'incomplete release'); END;
CREATE TRIGGER IF NOT EXISTS pm_pub_release_delete BEFORE DELETE ON pm_pub_release
BEGIN SELECT RAISE(ABORT,'retain release'); END;
CREATE TRIGGER IF NOT EXISTS pm_pub_head_insert BEFORE INSERT ON pm_pub_head
WHEN (SELECT sealed FROM pm_pub_release WHERE release_id=NEW.release_id)<>1
BEGIN SELECT RAISE(ABORT,'release not sealed'); END;
CREATE TRIGGER IF NOT EXISTS pm_pub_head_update BEFORE UPDATE ON pm_pub_head
WHEN (SELECT sealed FROM pm_pub_release WHERE release_id=NEW.release_id)<>1 OR NEW.generation<>OLD.generation+1
BEGIN SELECT RAISE(ABORT,'invalid release transition'); END;
