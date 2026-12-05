"""Create a fresh canonical content snapshot from a specific published repository revision.
Never writes to the remote database, source tree, production assets or scheduling state.
The manifest is independently obtained from GitHub at the requested immutable commit.
"""
import argparse, json, shutil, sqlite3, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
import migrate
from export_d1 import export, TABLES

def main(source, curriculum, manifest_path, dest):
    manifest=json.loads(manifest_path.read_text())
    assert len(manifest['commit'])==40
    files=manifest['files']
    catalog_path='almanca/catalog.json'
    catalog=json.loads((source/catalog_path).read_text())
    units=[u for u in catalog['units'] if u['status']=='available']
    paths=[catalog_path]+['almanca/'+u['json'] for u in units]
    assert len(paths)==len(set(paths)) and set(paths)==set(files)
    assert migrate.blob_sha(curriculum.read_bytes())==manifest['curriculum_blob_sha']
    for path in paths:
        f=(source/path).resolve()
        assert source.resolve() in f.parents and migrate.blob_sha(f.read_bytes())==files[path],path
    assert len(catalog['units'])==sum(l['total'] for l in catalog['levels'])
    assert all(u['id']!='A1-05' for u in units)
    dest.mkdir() # abort if existing
    fixtures=dest/'fixtures';fixtures.mkdir()
    for path in paths: shutil.copyfile(source/path, fixtures/Path(path).name)
    shutil.copyfile(curriculum,fixtures/'curriculum.md')
    db_path=dest/'snapshot.sqlite'
    migrate.run(fixtures,db_path,dest/'roundtrip')
    export(db_path,dest/'seed-empty-test-only.sql')
    db=sqlite3.connect(db_path);db.row_factory=sqlite3.Row
    rows={t:[dict(r) for r in db.execute(f'SELECT * FROM "{t}" ORDER BY rowid')] for t in TABLES}
    db.close()
    (dest/'rows.json').write_text(json.dumps(rows,ensure_ascii=False))
    shutil.copyfile(manifest_path,dest/'manifest.json')
    print(f'Pinned release snapshot: {len(units)} available, {len(catalog["units"])} total, {sum(map(len,rows.values()))} baseline rows.')

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--source',type=Path,required=True);p.add_argument('--curriculum',type=Path,required=True);p.add_argument('--manifest',type=Path,required=True);p.add_argument('--dest',type=Path,required=True)
    a=p.parse_args();main(a.source,a.curriculum,a.manifest,a.dest)
