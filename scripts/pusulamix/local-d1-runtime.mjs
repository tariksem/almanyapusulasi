/** Local-only Cloudflare workerd/Miniflare harness. No remote bindings, accounts, deploys or credentials. */
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url);
export async function freshLocalD1(){
  const {Miniflare}=require('miniflare'); // Node resolves pinned development dependency via NODE_PATH.
  const mf=new Miniflare({
    modules:true,script:'export default { fetch(){return new Response("private local D1 test",{status:404})} }',
    host:'127.0.0.1',port:0,d1Databases:{DB:'00000000-0000-4000-8000-000000000001'},d1Persist:false
  });
  try{
    const db=await mf.getD1Database('DB');
    for(const f of ['0001_editorial.sql','0002_release_guard.sql','0003_fixture_presentation.sql','0004_release_simulation.sql']){
      // sqlite3.complete_statement recognizes trigger BEGIN/END, quoted semicolons and comments.
      // Execute statements through the real local D1 batch API, not a Node SQLite mock.
      const sql=readFileSync(new URL('./migrations/'+f,import.meta.url),'utf8');
      const statements=JSON.parse(execFileSync('python3',['-c',`import sys,sqlite3,json
buf=''
out=[]
for c in sys.stdin.read():
    buf+=c
    if c==';' and sqlite3.complete_statement(buf):
        out.append(buf.strip())
        buf=''
if any(line.strip() and not line.lstrip().startswith('--') for line in buf.splitlines()):
    raise SystemExit('incomplete SQL migration')
print(json.dumps(out))`],{input:sql,encoding:'utf8'}));
      const result=await db.batch(statements.map(s=>db.prepare(s)));
      if(result.length!==statements.length||result.some(r=>r.success!==true))throw new Error('D1 migration failed: '+f);
    }
    return {db,dispose:()=>mf.dispose()};
  }catch(e){await mf.dispose();throw e;}
}
