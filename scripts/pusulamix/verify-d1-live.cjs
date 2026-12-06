'use strict';
const assert=require('node:assert/strict');
const {routes}=require('./public-routes.cjs');
(async()=>{
 const id=process.argv[2];assert(/^[a-f0-9]{64}$/.test(id??''),'D1 release ID required');
 for(const route of routes){
  const url='https://almanyapusulasi.de'+route;
  const response=await fetch(url,{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(25000)});
  assert.equal(response.status,200,url);
  const html=await response.text();
  assert(html.includes('<meta name="pusulamix-data-release" content="'+id+'">'),url+' wrong D1 release');
 }
 console.log('14 live PusulaMix routes serve the exact D1 snapshot',id);
})().catch(err=>{console.error(err.message);process.exitCode=1;});
