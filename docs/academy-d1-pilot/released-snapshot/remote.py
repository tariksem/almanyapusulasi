"""Explicit administration of the owner's EXISTING isolated academy test D1 only.
Default is read-only discovery. --verify checks exact published content records.
--apply-empty-test refuses every nonempty database and requires the matched UUID.
No database creation, credential export, production Worker binding or deployment.
Run in a trusted CI or CLI environment with approved D1 Read/Write credentials.
"""
import argparse, json, os, re, subprocess, sys, tempfile, urllib.error, urllib.parse, urllib.request
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
NAME='pusulaakademi-test'
class D1:
    def __init__(self):
        token,account=os.environ.get('CLOUDFLARE_API_TOKEN'),os.environ.get('CLOUDFLARE_ACCOUNT_ID')
        if not token or not account: raise RuntimeError('Cloudflare D1 credentials are missing in this execution environment')
        self.token=token
        self.base='https://api.cloudflare.com/client/v4/accounts/'+urllib.parse.quote(account,safe='')+'/d1/database'
    def request(self,suffix='',data=None):
        try:
            request=urllib.request.Request(self.base+suffix,data=None if data is None else json.dumps(data).encode(),headers={'Authorization':'Bearer '+self.token,'Content-Type':'application/json'})
            with urllib.request.urlopen(request,timeout=60) as res: result=json.load(res)
        except urllib.error.HTTPError as ex:
            try: codes=[e.get('code') for e in json.load(ex).get('errors',[])]
            except Exception: codes=[]
            raise RuntimeError(f'D1 HTTP {ex.code}; Cloudflare error codes {codes}') from None
        if not result.get('success'): raise RuntimeError('D1 rejected the request; codes '+str([e.get('code') for e in result.get('errors',[])]))
        return result['result']
    def target(self):
        matches=[d for d in self.request('?'+urllib.parse.urlencode({'name':NAME,'per_page':100})) if d.get('name')==NAME]
        if len(matches)!=1: raise RuntimeError('Exact pre-existing test database not found uniquely; refusing writes')
        uuid=matches[0]['uuid']
        if not re.fullmatch(r'[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}',uuid): raise RuntimeError('Invalid database identifier')
        return uuid
    def query(self,uuid,sql,params=()):
        results=self.request('/'+uuid+'/query',{'sql':sql,'params':list(params)})
        if len(results)!=1 or not results[0].get('success'): raise RuntimeError('Unexpected D1 query result')
        return results[0]['results']
    def objects(self,uuid):
        return self.query(uuid,"SELECT type,name FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' AND name != '_cf_KV' ORDER BY type,name")

def verify(client,uuid,folder):
    rows=json.loads((folder/'rows.json').read_text()); counts={}
    for t,expected in rows.items():
        if not re.fullmatch('[a-z_]+',t): raise ValueError('Unsafe table identity')
        actual=[]
        for start in range(0,len(expected),100):
            actual+=client.query(uuid,f'SELECT * FROM "{t}" ORDER BY rowid LIMIT 100 OFFSET ?', [start])
        n=client.query(uuid,f'SELECT count(*) AS n FROM "{t}"')[0]['n']
        if n!=len(expected) or actual!=expected: raise RuntimeError(f'Exact row comparison failed: {t}; expected {len(expected)}, found {n}')
        counts[t]=n
    work=client.query(uuid,'SELECT disposition,count(*) AS n FROM academy_work_items GROUP BY disposition ORDER BY disposition')
    held=int(any(u['id']=='A1-05' and u['source_status']!='available' for u in rows['units']))
    expected={k:v for k,v in {'existing':len(rows['content_versions']),'held':held,'planned':len(rows['units'])-len(rows['content_versions'])-held}.items() if v}
    if {r['disposition']:r['n'] for r in work}!=expected: raise RuntimeError('Workflow plan mismatch')
    if client.query(uuid,'PRAGMA foreign_key_check'): raise RuntimeError('Remote foreign-key integrity failure')
    return {'status':'pass','database_name':NAME,'database_id':uuid,'scope':'remote D1 exact row readback','counts':counts,'work_plan':work,'commit':json.loads((folder/'manifest.json').read_text())['commit']}

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--snapshot',type=Path);p.add_argument('--verify',action='store_true');p.add_argument('--apply-empty-test',action='store_true');p.add_argument('--database-id');a=p.parse_args()
    client=D1();uuid=client.target();objects=client.objects(uuid)
    print(json.dumps({'database':NAME,'database_id':uuid,'existing_schema_objects':objects},ensure_ascii=False))
    if not(a.verify or a.apply_empty_test): return
    if not a.snapshot: p.error('--snapshot required for verification or bootstrap')
    if a.apply_empty_test:
        if a.database_id!=uuid or objects: raise RuntimeError('Bootstrap refused: explicit matched UUID and empty isolated D1 required')
        # Only a successfully locally verified immutable snapshot can be bootstrapped.
        local=json.loads((a.snapshot/'d1-report.json').read_text()); manifest=json.loads((a.snapshot/'manifest.json').read_text())
        if local.get('status')!='pass' or local.get('commit')!=manifest['commit']: raise RuntimeError('Local D1 validation missing or inconsistent')
        with tempfile.TemporaryDirectory() as tmp:
            sql=Path(tmp)/'academy-bootstrap.sql';sql.write_text((a.snapshot/'seed-empty-test-only.sql').read_text()+'\n'+(ROOT/'002_workflow.sql').read_text()+'\n'+(ROOT/'003_draft_ingestion.sql').read_text())
            # Repeat identity/empty check immediately before the single import.
            if client.target()!=uuid or client.objects(uuid): raise RuntimeError('Target changed; no import')
            result=subprocess.run(['npx','--yes','wrangler@4','d1','execute',NAME,'--remote','--file',str(sql),'--yes','--json'],capture_output=True,encoding='utf-8',timeout=300)
            if result.returncode: raise RuntimeError('Wrangler import failed; verify remote state before retrying')
    print(json.dumps(verify(client,uuid,a.snapshot),ensure_ascii=False,indent=2))
if __name__=='__main__':
    try: main()
    except (RuntimeError, ValueError, OSError) as exc: sys.exit(str(exc))
