"""Read-only, fail-closed D1 export of a pinned approved release.

The bootstrap lock identifies already-live units; it is NOT a new approval.
An author draft or an arbitrary newest database revision is never exported.
This module is deliberately not yet wired into the production deployment.
"""
import argparse
import json
import os
import re
import sqlite3
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
import migrate

HERE = Path(__file__).resolve().parent
SEED = HERE / 'bootstrap-release.json'
TABLES = (
    'programs', 'levels', 'units', 'content_versions', 'lessons',
    'learning_blocks', 'vocabulary', 'grammar_topics', 'media_assets',
    'pronunciations', 'projects', 'assessments', 'reviews', 'exercises',
    'unit_steps',
)

def require(condition, message):
    if not condition:
        raise ValueError(message)

class D1Reader:
    def __init__(self, name, database_id):
        account = os.environ.get('CLOUDFLARE_ACCOUNT_ID')
        self.token = os.environ.get('ACADEMY_D1_READ_TOKEN')
        require(account and self.token, 'Dedicated D1 read credential is missing')
        require(re.fullmatch(r'[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}', database_id), 'Invalid D1 UUID')
        self.base = 'https://api.cloudflare.com/client/v4/accounts/' + urllib.parse.quote(account, safe='') + '/d1/database/' + database_id
        meta = self.request()
        require(meta['uuid'] == database_id and meta['name'] == name, 'D1 identity mismatch')

    def request(self, suffix='', body=None):
        data = None if body is None else json.dumps(body).encode()
        req = urllib.request.Request(self.base+suffix, data=data, headers={'Authorization': 'Bearer '+self.token, 'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(req, timeout=60) as response:
                result = json.load(response)
        except urllib.error.HTTPError as error:
            raise RuntimeError(f'D1 read failed: HTTP {error.code}') from None
        require(result.get('success') is True, 'D1 rejected read')
        return result['result']

    def query(self, sql, params=()):
        require(sql.startswith('SELECT '), 'Only SELECT is supported')
        result = self.request('/query', {'sql': sql, 'params': list(params)})
        require(len(result) == 1 and result[0].get('success') is True, 'D1 query failed')
        return result[0]['results']

def version_ids(lock):
    require(lock['schemaVersion']==1 and lock['program']=='german', 'Unsupported release lock')
    require(lock['versions'], 'Empty release lock')
    for unit, sha in lock['versions'].items():
        require(re.fullmatch(r'(A1|A2|B1|B2)-[0-9]{2}', unit) and re.fullmatch(r'[0-9a-f]{64}', sha), 'Invalid release identity')
    return [f'{u}:{s}' for u,s in lock['versions'].items()]

def copy_remote(reader, lock):
    """Read only allowlisted content tables and only pinned versions (not drafts)."""
    db = sqlite3.connect(':memory:')
    db.execute('PRAGMA foreign_keys=ON')
    db.executescript((HERE/'001_content.sql').read_text())
    ids = version_ids(lock)
    markers = ','.join('?' for _ in ids)
    try:
        for table in TABLES:
            if table in ('programs','levels','units'):
                field = 'id' if table=='programs' else 'program_id'
                where, args = f'{field}=?', ('german',)
            else:
                field = 'id' if table=='content_versions' else 'version_id'
                where, args = f'{field} IN ({markers})', tuple(ids)
            columns = {r[1] for r in db.execute(f'PRAGMA table_info({table})')}
            offset = 0
            while True:
                rows = reader.query(f'SELECT * FROM {table} WHERE {where} ORDER BY rowid LIMIT 100 OFFSET ?', (*args,offset))
                for row in rows:
                    require(set(row)==columns, f'Schema mismatch: {table}')
                    migrate.insert(db,table,**row)
                if len(rows)<100:
                    break
                offset += len(rows)
        require(not db.execute('PRAGMA foreign_key_check').fetchall(), 'Foreign key integrity failed')
        return db
    except Exception:
        db.close()
        raise

def reconstruct(db, lock):
    ids=version_ids(lock)
    catalog = {'levels': [json.loads(r[0]) for r in db.execute("SELECT catalog_json FROM levels WHERE program_id='german' ORDER BY position")],
               'units': [json.loads(r[0]) for r in db.execute("SELECT catalog_json FROM units WHERE program_id='german' ORDER BY position")]}
    require(migrate.canonical_sha(catalog)==lock['catalogSha256'], 'Catalog does not match approved release')
    available={u['id']:u for u in catalog['units'] if u['status']=='available'}
    require(set(available)==set(lock['versions']), 'Release lock/catalog availability mismatch')
    files={'catalog.json': catalog}
    for ver in ids:
        unit, expected = ver.split(':',1)
        row = db.execute('SELECT unit_id,content_sha256,state FROM content_versions WHERE id=?',(ver,)).fetchone()
        require(row is not None and row[0]==unit and row[1]==expected and row[2] in ('imported','approved'), f'Unapproved or missing version: {unit}')
        doc = migrate.export_unit(db,ver)
        require(doc['id']==unit and migrate.canonical_sha(doc)==expected, f'Content hash mismatch: {unit}')
        migrate.validate_refs(doc)
        path=available[unit]['json']
        require(re.fullmatch(r'reference/(a1|a2|b1|b2)-u[0-9]{2}\.json',path), 'Unsafe reference path')
        require(path not in files, 'Duplicate reference path')
        files[path]=doc
    return files

def export(db, lock, dest):
    files = reconstruct(db,lock)  # all checks happen before any output
    dest.mkdir(parents=False,exist_ok=False)
    (dest/'reference').mkdir()
    for path,doc in files.items():
        (dest/path).write_text(json.dumps(doc,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    return len(files)-1

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    source=parser.add_mutually_exclusive_group(required=True)
    source.add_argument('--sqlite',type=Path,help='Local verification only')
    source.add_argument('--database-id',help='Exact verified remote D1 UUID')
    parser.add_argument('--database-name',help='Exact approved remote D1 name')
    parser.add_argument('--output',type=Path,required=True,help='New staging directory; never a source checkout')
    args=parser.parse_args()
    lock=json.loads(SEED.read_text(encoding='utf-8'))
    if args.sqlite:
        db=sqlite3.connect(args.sqlite.resolve().as_uri()+'?mode=ro',uri=True)
    else:
        require(args.database_name,'Exact D1 name required')
        db=copy_remote(D1Reader(args.database_name,args.database_id),lock)
    try:
        count=export(db,lock,args.output)
    finally:
        db.close()
    print(f'Verified and exported {count} pinned units; scope={"local" if args.sqlite else "remote D1"}. No publish performed.')

if __name__=='__main__':
    main()
