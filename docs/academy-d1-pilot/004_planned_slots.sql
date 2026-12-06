-- Explicit local future-slot materialization. No published route, content or job is created.
-- Apply after 001, 002, 003 and the baseline seed; no UPDATE to original catalog rows.
CREATE TABLE academy_planned_slots (
  unit_id TEXT PRIMARY KEY, program_id TEXT NOT NULL, level_id TEXT NOT NULL,
  position INTEGER NOT NULL CHECK(position>=0), slug TEXT NOT NULL,
  catalog_json TEXT NOT NULL CHECK(json_valid(catalog_json)),
  plan_source_blob_sha TEXT NOT NULL CHECK(length(plan_source_blob_sha)=40),
  created_at INTEGER NOT NULL DEFAULT(unixepoch()),
  FOREIGN KEY(program_id,unit_id) REFERENCES curriculum_plan(program_id,unit_id),
  FOREIGN KEY(program_id,level_id) REFERENCES levels(program_id,id),
  UNIQUE(program_id,position), UNIQUE(program_id,level_id,slug)
);
CREATE TRIGGER academy_slot_valid BEFORE INSERT ON academy_planned_slots BEGIN
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM curriculum_plan p
    JOIN academy_work_items w ON w.program_id=p.program_id AND w.unit_id=p.unit_id
    JOIN levels l ON l.program_id=p.program_id AND l.id=p.level_id
    WHERE p.program_id=NEW.program_id AND p.unit_id=NEW.unit_id AND p.level_id=NEW.level_id
      AND p.source_blob_sha=NEW.plan_source_blob_sha AND w.disposition='planned'
      AND p.level_id IN ('a2','b1','b2') AND p.unit_number<=json_extract(l.catalog_json,'$.total')
      AND NEW.position=p.unit_number-1+COALESCE((SELECT SUM(json_extract(x.catalog_json,'$.total'))
        FROM levels x WHERE x.program_id=l.program_id AND x.position<l.position),0)
      AND json_extract(NEW.catalog_json,'$.id')=p.unit_id
      AND json_extract(NEW.catalog_json,'$.level')=p.level_id
      AND json_extract(NEW.catalog_json,'$.number')=printf('%02d',p.unit_number)
      AND json_extract(NEW.catalog_json,'$.slug')=NEW.slug
      AND json_extract(NEW.catalog_json,'$.status')='planned'
      AND json_extract(NEW.catalog_json,'$.title.tr')=p.topic_tr
      AND json_type(NEW.catalog_json,'$.title.en')='text' AND length(trim(json_extract(NEW.catalog_json,'$.title.en')))>0
      AND json_type(NEW.catalog_json,'$.title.de')='text' AND length(trim(json_extract(NEW.catalog_json,'$.title.de')))>0
      AND length(NEW.slug)>0 AND NEW.slug NOT GLOB '*[^a-z0-9-]*'
      AND json_type(NEW.catalog_json,'$.json') IS NULL AND json_type(NEW.catalog_json,'$.legacy') IS NULL
      AND (SELECT count(*) FROM json_each(NEW.catalog_json))=6
      AND (SELECT count(*) FROM json_each(NEW.catalog_json,'$.title'))=3
  ) THEN RAISE(ABORT,'slot requires exact future planned curriculum identity and three-language metadata') END;
  SELECT CASE WHEN EXISTS (
    SELECT 1 FROM academy_planned_slots s WHERE s.unit_id=NEW.unit_id
      AND (s.program_id!=NEW.program_id OR s.level_id!=NEW.level_id OR s.position!=NEW.position
        OR s.slug!=NEW.slug OR s.catalog_json!=NEW.catalog_json OR s.plan_source_blob_sha!=NEW.plan_source_blob_sha)
  ) THEN RAISE(ABORT,'planned slot specification differs') END;
  SELECT CASE WHEN EXISTS (SELECT 1 FROM units u WHERE u.id=NEW.unit_id)
    AND NOT EXISTS (SELECT 1 FROM academy_planned_slots s JOIN units u ON u.id=s.unit_id
      WHERE s.unit_id=NEW.unit_id AND u.program_id=s.program_id AND u.level_id=s.level_id
        AND u.position=s.position AND u.slug=s.slug AND u.catalog_json=s.catalog_json AND u.source_status='planned')
  THEN RAISE(ABORT,'existing unit cannot be replaced by slot') END;
END;
-- A new local unit row can only come from the explicit, validated specification.
CREATE TRIGGER academy_new_unit_requires_slot BEFORE INSERT ON units BEGIN
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM academy_planned_slots s WHERE s.unit_id=NEW.id AND s.program_id=NEW.program_id
      AND s.level_id=NEW.level_id AND s.position=NEW.position AND s.slug=NEW.slug
      AND s.catalog_json=NEW.catalog_json AND NEW.source_status='planned'
  ) THEN RAISE(ABORT,'new pilot unit requires matching planned slot specification') END;
END;
CREATE TRIGGER academy_slot_insert_unit AFTER INSERT ON academy_planned_slots BEGIN
  INSERT INTO units(id,program_id,level_id,position,slug,catalog_json,source_status)
  VALUES(NEW.unit_id,NEW.program_id,NEW.level_id,NEW.position,NEW.slug,NEW.catalog_json,'planned');
END;
CREATE TRIGGER academy_slot_no_update BEFORE UPDATE ON academy_planned_slots BEGIN SELECT RAISE(ABORT,'planned slot immutable'); END;
CREATE TRIGGER academy_slot_no_delete BEFORE DELETE ON academy_planned_slots BEGIN SELECT RAISE(ABORT,'planned slot immutable'); END;
CREATE TRIGGER academy_reserved_unit_no_update BEFORE UPDATE ON units
WHEN EXISTS(SELECT 1 FROM academy_planned_slots WHERE unit_id=OLD.id OR unit_id=NEW.id)
BEGIN SELECT RAISE(ABORT,'reserved pilot unit immutable'); END;
CREATE TRIGGER academy_reserved_unit_no_delete BEFORE DELETE ON units
WHEN EXISTS(SELECT 1 FROM academy_planned_slots WHERE unit_id=OLD.id)
BEGIN SELECT RAISE(ABORT,'reserved pilot unit immutable'); END;
-- Source catalog re-export explicitly excludes the new local-only slots.
CREATE VIEW academy_source_catalog_units AS
 SELECT u.* FROM units u WHERE NOT EXISTS (SELECT 1 FROM academy_planned_slots s WHERE s.unit_id=u.id);
