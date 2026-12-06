"""Offline adapter tests: no network or credentials; model the exact readback in SQLite."""
import json, sqlite3, sys
from pathlib import Path
from remote import D1, NAME, verify
root=Path(__file__).resolve().parents[1]
folder=Path(sys.argv[1]);uuid='11111111-2222-3333-4444-555555555555'
class Sim(D1):
    def __init__(self):
        self.db=sqlite3.connect(':memory:');self.db.row_factory=sqlite3.Row
        self.db.execute('PRAGMA foreign_keys=ON')
        self.items=[{'name':NAME,'uuid':uuid},{'name':'pusulamix-test','uuid':'other'}]
    def request(self,suffix='',data=None):
        assert data is None and suffix.startswith('?'), 'unexpected network operation'
        return self.items
    def query(self,actual,sql,params=()):
        assert actual==uuid
        assert sql.lstrip().upper().startswith(('SELECT','PRAGMA FOREIGN_KEY_CHECK'))
        return [dict(r) for r in self.db.execute(sql,params)]
c=Sim();assert c.target()==uuid and c.objects(uuid)==[]
c.db.executescript((folder/'seed-empty-test-only.sql').read_text()+(root/'002_workflow.sql').read_text()+(root/'003_draft_ingestion.sql').read_text())
assert c.objects(uuid);report=verify(c,uuid,folder);assert report['status']=='pass'
print('PASS exact target name, empty preflight, complete normalized readback and workflow plan on simulated SQLite')
c.db.execute('UPDATE quality_checks SET evidence_json=? WHERE rowid=(SELECT min(rowid) FROM quality_checks)', ('{}',))
try: verify(c,uuid,folder)
except RuntimeError as err: assert 'quality_checks' in str(err)
else: raise AssertionError('Changed content was accepted')
print('PASS modified row rejected')
for items in [[{'name':'pusulamix-test','uuid':uuid}],[{'name':NAME,'uuid':uuid},{'name':NAME,'uuid':uuid}]]:
    c.items=items
    try: c.target()
    except RuntimeError: pass
    else: raise AssertionError('Missing or ambiguous target accepted')
print('PASS missing/ambiguous target rejected')
