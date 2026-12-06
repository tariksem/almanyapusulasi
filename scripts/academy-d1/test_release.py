"""Test the pinned currently published catalog and normalized reconstruction."""
import json
import sqlite3
import tempfile
import unittest
from pathlib import Path
import migrate
import release

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
class ReleaseTest(unittest.TestCase):
    def setUp(self):
        self.lock=json.loads(release.SEED.read_text())
        self.catalog=json.loads((ROOT/'almanca/catalog.json').read_text())
        self.db=sqlite3.connect(':memory:')
        self.db.execute('PRAGMA foreign_keys=ON')
        self.db.executescript((HERE/'001_content.sql').read_text())
        migrate.insert(self.db,'programs',id='german',title='{}')
        for i,l in enumerate(self.catalog['levels']):
            migrate.insert(self.db,'levels',program_id='german',id=l['id'],position=i,catalog_json=migrate.dump(l))
        for i,u in enumerate(self.catalog['units']):
            migrate.insert(self.db,'units',id=u['id'],program_id='german',level_id=u['level'],position=i,slug=u['slug'],source_status=u['status'],catalog_json=migrate.dump(u))
            if u['status']=='available':
                raw=(ROOT/'almanca'/u['json']).read_bytes()
                migrate.import_unit(self.db,json.loads(raw),migrate.blob_sha(raw))
    def tearDown(self):
        self.db.close()
    def test_roundtrip(self):
        files=release.reconstruct(self.db,self.lock)
        self.assertEqual(len(files),14)
        for path,doc in files.items():
            self.assertEqual(doc,json.loads((ROOT/'almanca'/path).read_text()),path)
    def test_remote_rows(self):
        source=self.db
        class MockD1:
            def query(self,sql,params=()):
                cur=source.execute(sql,params)
                return [dict(zip([c[0] for c in cur.description],r)) for r in cur.fetchall()]
        replica=release.copy_remote(MockD1(),self.lock)
        try:
            self.assertEqual(release.reconstruct(replica,self.lock),release.reconstruct(self.db,self.lock))
        finally:
            replica.close()
    def test_tampering_blocks_export(self):
        self.db.execute("UPDATE vocabulary SET payload_json='{}' WHERE rowid=(SELECT min(rowid) FROM vocabulary)")
        with tempfile.TemporaryDirectory() as tmp:
            dest=Path(tmp)/'output'
            with self.assertRaises(ValueError):
                release.export(self.db,self.lock,dest)
            self.assertFalse(dest.exists())
    def test_unapproved_version_blocks_export(self):
        self.db.execute("UPDATE content_versions SET state='draft' WHERE unit_id='A2-01'")
        with self.assertRaises(ValueError):
            release.reconstruct(self.db,self.lock)
    def test_catalog_change_blocks_export(self):
        self.db.execute("UPDATE units SET catalog_json=json_set(catalog_json,'$.status','available') WHERE id='A2-02'")
        with self.assertRaises(ValueError):
            release.reconstruct(self.db,self.lock)
if __name__=='__main__':
    unittest.main()
