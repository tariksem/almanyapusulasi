-- No production publisher is implemented. Keep release items immutable and fixture-free.
CREATE TRIGGER release_item_immutable_update BEFORE UPDATE ON release_item
BEGIN SELECT RAISE(ABORT,'release item must not be changed'); END;
CREATE TRIGGER release_item_immutable_delete BEFORE DELETE ON release_item
BEGIN SELECT RAISE(ABORT,'release item history must be retained'); END;
-- A record cannot be marked verified merely by updating its state without an artifact and timestamp.
-- The application still must independently verify a real deployment; this is structural only.
CREATE TRIGGER release_record_no_direct_verified BEFORE INSERT ON release_record WHEN NEW.state='verified'
BEGIN SELECT RAISE(ABORT,'verify via explicit release transition'); END;
