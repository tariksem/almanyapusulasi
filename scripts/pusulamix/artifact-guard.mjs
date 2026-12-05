/** Fail-closed artifact audit. No publisher, remote access, signing or authorization service.
 * A public allowlist must come from an independently authorized release ledger, never this fixture builder.
 */
import {createHash} from 'node:crypto';
import {lstat,readdir,readFile} from 'node:fs/promises';
import {join} from 'node:path';
export const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');
const pagePath=/^(?:pusulamix\/(?:index\.html|(?:yazi|kategori|seri)\/[a-z0-9]+(?:-[a-z0-9]+)*\/index\.html|(?:arama|kaydedilenler)\/index\.html)|de\/pusulamix\/(?:index\.html|(?:artikel|rubrik|serie)\/[a-z0-9]+(?:-[a-z0-9]+)*\/index\.html|(?:suche|merkliste)\/index\.html))$/;
const utilityPath=/\/(?:arama|kaydedilenler|suche|merkliste)\/index\.html$/;
const origin='https://almanyapusulasi.de';
function pair(path){
  const de=path.startsWith('de/'),base=path.replace(/^de\//,'');
  const counterpart=de?base.replace(/\/(artikel|rubrik|serie)\//,(_,seg)=>'/'+({artikel:'yazi',rubrik:'kategori',serie:'seri'}[seg])+'/'):'de/'+base.replace(/\/(yazi|kategori|seri)\//,(_,seg)=>'/'+({yazi:'artikel',kategori:'rubrik',seri:'serie'}[seg])+'/');
  return {locale:de?'de':'tr',counterpart};
}
const canonical=path=>origin+'/'+path.replace(/index\.html$/,'');
const assetPath=/^pusulamix\/assets\/[a-z0-9]+(?:-[a-z0-9]+)*\.(?:css|js|jpeg|png|webp|svg|woff|woff2)$/;
function check(ok,msg){if(!ok)throw new Error(msg);}
function validPath(path){return typeof path==='string'&&(pagePath.test(path)||assetPath.test(path));}
async function scan(root,directories,dir=''){
  const paths=[];
  for(const name of (await readdir(join(root,dir))).sort()){
    const rel=dir?dir+'/'+name:name,stat=await lstat(join(root,rel));
    check(!stat.isSymbolicLink(),'symlink: '+rel);
    if(stat.isDirectory()){
      check(directories.has(rel),'unapproved directory: '+rel);
      paths.push(...await scan(root,directories,rel));
    }else{
      check(stat.isFile()&&validPath(rel),'unapproved artifact path: '+rel);
      paths.push(rel);
    }
  }
  return paths;
}
const fixtureMarker=/data-pm-fixture=["']1["']|\bnoindex\b|\bnofollow\b|fixture-route-manifest|"prototype"\s*:\s*true/i;
const expectedHash=/^[a-f0-9]{64}$/;
export async function auditArtifact(root,allowlist,{purpose='private-fixture'}={}){
  check(['private-fixture','verified-public-release','simulated-public-release'].includes(purpose),'unknown artifact purpose');
  check(allowlist?.purpose===purpose&&Array.isArray(allowlist.files)&&allowlist.files.length>0,'wrong allowlist purpose');
  const simulation=purpose==='simulated-public-release';
  const isPublic=purpose!=='private-fixture';
  if(simulation)check(allowlist.mode==='simulation','simulation mode required');
  if(isPublic){
    check(typeof allowlist.releaseId==='string'&&/^[a-z0-9-]+$/.test(allowlist.releaseId)&&/^[a-f0-9]{40}$/.test(allowlist.repoSha??''),'release identity missing');
    check(allowlist.indexable===true,'public indexability missing');
  }
  const stat=await lstat(root);check(stat.isDirectory()&&!stat.isSymbolicLink(),'artifact root must be a directory');
  const files=new Map();
  for(const row of allowlist.files){
    check(validPath(row.path)&&expectedHash.test(row.sha256??'')&&!files.has(row.path),'invalid, duplicate or unapproved allowlist path');
    check(row.fixture===!isPublic,'fixture visibility mismatch');
    if(isPublic)check(row.visibility==='public'&&!row.path.endsWith('.svg')&&!utilityPath.test(row.path),'public asset or utility restrictions');
    files.set(row.path,row);
  }
  const dirs=new Set();
  for(const path of files.keys()){const parts=path.split('/');parts.pop();while(parts.length){dirs.add(parts.join('/'));parts.pop();}}
  if(isPublic){
    check(files.has('pusulamix/index.html')&&files.has('de/pusulamix/index.html'),'public home pair required');
    for(const path of files.keys())if(pagePath.test(path)){const p=pair(path);check(files.has(p.counterpart),'missing public locale pair: '+path);}
  }
  const actual=await scan(root,dirs);
  check(actual.length===files.size&&actual.every(p=>files.has(p)),'artifact differs from exact allowlist');
  let pages=0,assets=0;
  for(const path of actual){
    const bytes=await readFile(join(root,path)),entry=files.get(path);
    check(sha256(bytes)===entry.sha256,'digest mismatch: '+path);
    if(pagePath.test(path)){
      pages++;
      const h=bytes.toString('utf8');
      if(isPublic){
        // Noindex alone never secures private material; fixture marker and private paths also block release.
        const simMarker=/data-pm-simulation=["']1["']|SIMULATION ONLY/i;
        const robots='<meta name="robots" content="noindex,nofollow">';
        check(simulation?simMarker.test(h)&&h.includes(robots):!simMarker.test(h),'simulation artifact isolation: '+path);
        check(!fixtureMarker.test(simulation?h.replace(robots,''):h),'private fixture leakage: '+path);
        const p=pair(path),other=p.locale==='tr'?'de':'tr';
        // Strict canonical tag form for future reviewed static templates: path-specific and reciprocal.
        const head=h.match(/<head(?:\s[^>]*)?>([\s\S]*?)<\/head>/i)?.[1]?.replace(/<!--[\s\S]*?-->/g,'')??'';
        const canon=[...head.matchAll(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi)].map(m=>m[0]);
        const alts=[...head.matchAll(/<link\b[^>]*\bhreflang=["'][^"']+["'][^>]*>/gi)].map(m=>m[0]);
        check(h.includes('<html lang="'+p.locale+'"')&&canon.length===1&&canon[0]==='<link rel="canonical" href="'+canonical(path)+'">'&&
          alts.length===2&&alts.includes('<link rel="alternate" hreflang="'+p.locale+'" href="'+canonical(path)+'">')&&
          alts.includes('<link rel="alternate" hreflang="'+other+'" href="'+canonical(p.counterpart)+'">'),'public canonical or hreflang mismatch: '+path);
        check(!/<script[^>]+(?:id=["'](?:data|art)["']|type=["']application\/json["'])/i.test(h),'raw data island: '+path);
        check(!/\b(?:href|src)\s*=\s*["'][^"']*(?:\.(?:sqlite3?|db|sql|zip|json)(?:[?#"']|$)|\/scripts\/|\/\.git\/)/i.test(h),'private reference: '+path);
      }else check(/<meta name="robots" content="noindex,nofollow">/.test(h)&&/data-pm-fixture="1"/.test(h),'private page marker missing: '+path);
    }else assets++;
  }
  return {purpose,pages,assets,files:actual.length}; // audit only, never permission to publish
}
