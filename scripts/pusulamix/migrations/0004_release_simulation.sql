-- Stage 5F. Separate, simulation-only lifecycle. No production authorization or LIVE_VERIFIED state.
-- The private service must own the binding; raw D1 writers are not an authentication boundary.
CREATE TABLE pm_revision_review (
  story_id TEXT NOT NULL, revision INTEGER NOT NULL,
  review_json TEXT NOT NULL CHECK(json_valid(review_json)),
  PRIMARY KEY(story_id,revision),
  FOREIGN KEY(story_id,revision) REFERENCES story_revision(story_id,revision)
);
CREATE TRIGGER pm_revision_review_insert BEFORE INSERT ON pm_revision_review
WHEN NOT EXISTS(SELECT 1 FROM story_revision r WHERE r.story_id=NEW.story_id AND r.revision=NEW.revision AND r.sealed=0)
BEGIN SELECT RAISE(ABORT,'unsealed revision required'); END;
CREATE TRIGGER pm_revision_review_update BEFORE UPDATE ON pm_revision_review
WHEN EXISTS(SELECT 1 FROM story_revision r WHERE (r.story_id=OLD.story_id AND r.revision=OLD.revision OR r.story_id=NEW.story_id AND r.revision=NEW.revision) AND r.sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed release review metadata'); END;
CREATE TRIGGER pm_revision_review_delete BEFORE DELETE ON pm_revision_review
WHEN EXISTS(SELECT 1 FROM story_revision r WHERE r.story_id=OLD.story_id AND r.revision=OLD.revision AND r.sealed=1)
BEGIN SELECT RAISE(ABORT,'sealed release review metadata'); END;
CREATE TABLE pm_release_simulation (
  release_id TEXT PRIMARY KEY, mode TEXT NOT NULL CHECK(mode='simulation'),
  manifest_json TEXT NOT NULL CHECK(json_valid(manifest_json)),
  manifest_digest TEXT NOT NULL UNIQUE CHECK(length(manifest_digest)=64),
  previous_release TEXT REFERENCES pm_release_simulation(release_id),
  base_generation INTEGER NOT NULL CHECK(base_generation>=0),
  created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL CHECK(expires_at>created_at)
);
CREATE TABLE pm_release_simulation_event (
  event_id INTEGER PRIMARY KEY,
  release_id TEXT NOT NULL REFERENCES pm_release_simulation(release_id),
  kind TEXT NOT NULL CHECK(kind IN ('prepared','k10_passed','simulated_deployed','simulated_verified','held','simulated_rolled_back')),
  actor TEXT NOT NULL, occurred_at INTEGER NOT NULL,
  evidence_json TEXT NOT NULL CHECK(json_valid(evidence_json)),
  expected_generation INTEGER NOT NULL CHECK(expected_generation>=0),
  target_release TEXT REFERENCES pm_release_simulation(release_id),
  UNIQUE(release_id,kind),
  CHECK(kind='simulated_rolled_back' OR target_release IS NULL)
);
CREATE TABLE pm_release_simulation_head (
  singleton INTEGER PRIMARY KEY CHECK(singleton=1),
  active_release TEXT REFERENCES pm_release_simulation(release_id),
  generation INTEGER NOT NULL CHECK(generation>=0)
);
INSERT INTO pm_release_simulation_head VALUES(1,NULL,0);
CREATE TRIGGER pm_release_simulation_update BEFORE UPDATE ON pm_release_simulation
BEGIN SELECT RAISE(ABORT,'immutable simulation manifest'); END;
CREATE TRIGGER pm_release_simulation_delete BEFORE DELETE ON pm_release_simulation
BEGIN SELECT RAISE(ABORT,'retain simulation manifest'); END;
CREATE TRIGGER pm_release_event_update BEFORE UPDATE ON pm_release_simulation_event
BEGIN SELECT RAISE(ABORT,'immutable release evidence'); END;
CREATE TRIGGER pm_release_event_delete BEFORE DELETE ON pm_release_simulation_event
BEGIN SELECT RAISE(ABORT,'retain release evidence'); END;
CREATE TRIGGER pm_release_event_order BEFORE INSERT ON pm_release_simulation_event
BEGIN
  SELECT CASE WHEN NEW.occurred_at<(SELECT created_at FROM pm_release_simulation WHERE release_id=NEW.release_id)
    OR NEW.occurred_at<COALESCE((SELECT max(occurred_at) FROM pm_release_simulation_event WHERE release_id=NEW.release_id),0)
    THEN RAISE(ABORT,'event time reversed') END;
  SELECT CASE WHEN NEW.kind IN ('prepared','k10_passed','simulated_deployed','simulated_verified')
    AND NEW.occurred_at >= (SELECT expires_at FROM pm_release_simulation WHERE release_id=NEW.release_id)
    THEN RAISE(ABORT,'simulation authorization expired') END;
  SELECT CASE WHEN NOT COALESCE((
    (NEW.kind='prepared' AND NOT EXISTS(SELECT 1 FROM pm_release_simulation_event WHERE release_id=NEW.release_id))
    OR (NEW.kind='k10_passed' AND (SELECT kind FROM pm_release_simulation_event WHERE release_id=NEW.release_id ORDER BY event_id DESC LIMIT 1)='prepared')
    OR (NEW.kind='simulated_deployed' AND (SELECT kind FROM pm_release_simulation_event WHERE release_id=NEW.release_id ORDER BY event_id DESC LIMIT 1)='k10_passed')
    OR (NEW.kind='simulated_verified' AND (SELECT kind FROM pm_release_simulation_event WHERE release_id=NEW.release_id ORDER BY event_id DESC LIMIT 1)='simulated_deployed')
    OR (NEW.kind='held' AND (SELECT kind FROM pm_release_simulation_event WHERE release_id=NEW.release_id ORDER BY event_id DESC LIMIT 1) IN ('prepared','k10_passed','simulated_deployed'))
    OR (NEW.kind='simulated_rolled_back' AND (SELECT kind FROM pm_release_simulation_event WHERE release_id=NEW.release_id ORDER BY event_id DESC LIMIT 1)='simulated_verified')
  ),0) THEN RAISE(ABORT,'invalid simulation transition') END;
  SELECT CASE WHEN NEW.kind IN ('prepared','k10_passed','simulated_deployed','simulated_verified') AND NOT EXISTS(
    SELECT 1 FROM pm_release_simulation r JOIN pm_release_simulation_head h ON h.singleton=1
    WHERE r.release_id=NEW.release_id AND h.generation=r.base_generation AND h.generation=NEW.expected_generation
      AND h.active_release IS r.previous_release)
    THEN RAISE(ABORT,'stale simulation head') END;
  SELECT CASE WHEN NEW.kind='simulated_rolled_back' AND NOT EXISTS(
    SELECT 1 FROM pm_release_simulation r JOIN pm_release_simulation_head h ON h.singleton=1
    WHERE r.release_id=NEW.release_id AND h.active_release=NEW.release_id AND h.generation=NEW.expected_generation
      AND r.previous_release=NEW.target_release
      AND (SELECT kind FROM pm_release_simulation_event WHERE release_id=NEW.target_release ORDER BY event_id DESC LIMIT 1)='simulated_verified')
    THEN RAISE(ABORT,'invalid rollback target or stale head') END;
END;
CREATE TRIGGER pm_release_event_activate AFTER INSERT ON pm_release_simulation_event WHEN NEW.kind='simulated_verified'
BEGIN UPDATE pm_release_simulation_head SET active_release=NEW.release_id,generation=generation+1 WHERE singleton=1; END;
CREATE TRIGGER pm_release_event_rollback AFTER INSERT ON pm_release_simulation_event WHEN NEW.kind='simulated_rolled_back'
BEGIN UPDATE pm_release_simulation_head SET active_release=NEW.target_release,generation=generation+1 WHERE singleton=1; END;
-- Recheck revision identity and all QA stamps inside the same D1 write as each forward event.
-- QA evidence remains private in manifest_json; it is never part of rendered HTML or artifact paths.
CREATE TRIGGER pm_release_event_revision_guard BEFORE INSERT ON pm_release_simulation_event
WHEN NEW.kind IN ('prepared','k10_passed','simulated_deployed','simulated_verified','simulated_rolled_back')
BEGIN
  SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM pm_release_simulation r,
    json_each(r.manifest_json,'$.stories') j WHERE r.release_id=CASE WHEN NEW.kind='simulated_rolled_back' THEN NEW.target_release ELSE NEW.release_id END)
    THEN RAISE(ABORT,'empty simulation manifest') END;
  SELECT CASE WHEN EXISTS(
    SELECT 1 FROM pm_release_simulation r, json_each(r.manifest_json,'$.stories') j
    WHERE r.release_id=CASE WHEN NEW.kind='simulated_rolled_back' THEN NEW.target_release ELSE NEW.release_id END AND (
      COALESCE(json_extract(j.value,'$.validUntil'),0)<=NEW.occurred_at OR NOT EXISTS(
        SELECT 1 FROM story_revision v JOIN story s USING(story_id)
        WHERE v.story_id=json_extract(j.value,'$.storyId') AND v.revision=json_extract(j.value,'$.revision')
          AND v.digest=json_extract(j.value,'$.digest') AND v.policy_version=json_extract(r.manifest_json,'$.policyVersion')
          AND s.fixture=0 AND s.risk='low' AND v.sealed=1 AND v.expires_at>NEW.occurred_at
          AND v.revision=(SELECT max(x.revision) FROM story_revision x WHERE x.story_id=v.story_id))
      OR (SELECT COUNT(*) FROM qa_result q WHERE q.story_id=json_extract(j.value,'$.storyId')
          AND q.revision=json_extract(j.value,'$.revision') AND q.status='PASS')!=10
      OR json_array_length(json_extract(j.value,'$.qaChecks'))!=10
      OR EXISTS(SELECT 1 FROM json_each(j.value,'$.qaChecks') k WHERE NOT EXISTS(
        SELECT 1 FROM qa_result q WHERE q.story_id=json_extract(j.value,'$.storyId') AND q.revision=json_extract(j.value,'$.revision')
          AND q.gate=json_extract(k.value,'$.gate') AND q.digest=json_extract(k.value,'$.digest')
          AND q.policy_version=json_extract(k.value,'$.policy_version') AND q.status='PASS'
          AND q.reviewer=json_extract(k.value,'$.reviewer') AND q.evidence_ref=json_extract(k.value,'$.evidence_ref')
          AND q.reviewed_at=json_extract(k.value,'$.reviewed_at')))
    )) THEN RAISE(ABORT,'simulation revision or QA changed') END;
END;
