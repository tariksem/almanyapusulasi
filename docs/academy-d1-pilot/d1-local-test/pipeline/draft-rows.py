"""Use the already verified normalization mapping; output bound SQL, not executable scripts.
Only existing planned catalog slots are accepted in this stage. No production mutation.
"""
import sys, json, sqlite3, hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]; sys.path.insert(0,str(ROOT))
import migrate
from export_d1 import TABLES

def main():
    report=json.loads(sys.stdin.read()); raw=report['document_json'].encode(); d=json.loads(raw); slot=report['slot']; level=report['level']; program=report['program']
    assert hashlib.sha256(raw).hexdigest()==report['document_sha256']
    assert d['id']==slot['id'] and slot['source_status']=='planned' and d['title']==json.loads(slot['catalog_json'])['title']
    assert d['schemaVersion']==2 and level['id']==slot['level_id'] and program['id']==slot['program_id']==level['program_id']
    migrate.validate_refs(d)
    db=sqlite3.connect(':memory:');db.row_factory=sqlite3.Row;db.execute('PRAGMA foreign_keys=ON');db.executescript((ROOT/'001_content.sql').read_text())
    for t,r in [('programs',program),('levels',level),('units',slot)]:migrate.insert(db,t,**r)
    ver=migrate.import_unit(db,d,migrate.blob_sha(raw)); db.execute("UPDATE content_versions SET state='draft' WHERE id=?",(ver,)); assert migrate.export_unit(db,ver)==d
    assert not db.execute('PRAGMA foreign_key_check').fetchall()
    statements=[]; counts={}
    for t in TABLES:
        if t in ['programs','levels','units','quality_checks','publications','production_jobs','curriculum_plan','curriculum_audio_plan']:continue
        rows=[dict(r) for r in db.execute(f'SELECT * FROM {t} ORDER BY rowid')];counts[t]=len(rows)
        for r in rows:
            cols=list(r);statements.append({'sql':f'INSERT INTO {t} ('+','.join(cols)+') VALUES ('+','.join('?'*len(cols))+')','params':list(r.values())})
    print(json.dumps(dict(version_id=ver,content_sha256=migrate.canonical_sha(d),counts=counts,statements=statements),ensure_ascii=False))
if __name__=='__main__': main()
