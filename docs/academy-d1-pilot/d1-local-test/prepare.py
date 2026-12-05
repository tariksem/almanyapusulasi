"""Build fresh, pinned-source test input in a temporary directory, never in production."""
import argparse, json, sqlite3, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import migrate
from export_d1 import export, TABLES

def statements(text):
    pending = ''
    for line in text.splitlines(keepends=True):
        pending += line
        if sqlite3.complete_statement(pending):
            yield pending.strip()
            pending = ''
    if pending.strip():
        raise ValueError('Incomplete SQL')

def prepare(fixtures, target):
    for source in json.loads((ROOT/'sources.json').read_text())['files']:
        raw = (fixtures/source['fixture']).read_bytes()
        assert migrate.blob_sha(raw) == source['blob_sha'], source['fixture']
    migrate.run(fixtures,target/'expected.sqlite',target/'sqlite-results')
    export(target/'expected.sqlite',target/'seed.sql')
    db = sqlite3.connect(target/'expected.sqlite')
    db.row_factory = sqlite3.Row
    tables = {}
    for table in TABLES:
        rows = [dict(r) for r in db.execute(f'SELECT * FROM {table} ORDER BY rowid')]
        tables[table] = rows
    schema = list(statements((ROOT/'001_content.sql').read_text()))
    seed = list(statements((target/'seed.sql').read_text()))
    assert len(seed) == len(schema) + sum(map(len,tables.values()))
    data = {'schema':schema,'seed':seed,'tables':tables}
    (target/'input.json').write_text(json.dumps(data,ensure_ascii=False))
    db.close()

if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--fixtures',type=Path,required=True)
    p.add_argument('--target',type=Path,required=True)
    args = p.parse_args()
    prepare(args.fixtures,args.target)
