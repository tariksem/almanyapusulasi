'use strict';
// Exact, independently maintained public TR/DE route set. Do not treat this as a portal-wide locale exception.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const ids=['gundem','bizden','magazin','hayat','eglence','testler'];
const pairs=[['/pusulamix/','/de/pusulamix/'],...ids.map(id=>['/pusulamix/kategori/'+id+'/','/de/pusulamix/rubrik/'+id+'/'])];
const routes=new Set(pairs.flat());
const isNamespace=p=>/^\/(?:(?:en|de|tr)\/)?pusulamix(?:\/|$)/.test(p);
function validateManifest(root=process.cwd()){
 const rows=JSON.parse(fs.readFileSync(path.join(root,'pusulamix-public-routes.json'),'utf8'));
 assert(Array.isArray(rows)&&rows.length===routes.size,'invalid public magazine manifest');
 const seen=new Set();
 for(const row of rows){
  assert(routes.has(row.path)&&!seen.has(row.path)&&row.fixture===false&&row.indexable===true,'invalid or duplicate public magazine route');
  const i=pairs.findIndex(p=>p.includes(row.path));
  assert.equal(row.locale,row.path.startsWith('/de/')?'de':'tr');
  assert.equal(row.group,i===0?'home:home':'category:'+ids[i-1]);
  seen.add(row.path);
 }
 return seen;
}
function validateIndexed(urls,{required=false,root=process.cwd()}={}){
 const actual=urls.filter(isNamespace);
 if(!actual.length&&!required)return new Set();
 const expected=validateManifest(root);
 assert(actual.length===expected.size&&actual.every(p=>expected.has(p))&&new Set(actual).size===expected.size,'PusulaMix sitemap requires exact TR/DE pairs');
 return expected;
}
module.exports={routes,pairs,isNamespace,validateManifest,validateIndexed};
