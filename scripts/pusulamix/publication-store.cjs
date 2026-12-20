'use strict';
const validPhotoLicense=require('../news-photo-license.cjs');
// Content-addressed public projection. Only an independently checked sealed release
// can become the current source; never reads fixture/QA/draft tables.
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const hash=s=>createHash('sha256').update(s,'utf8').digest('hex');
const isHash=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const validDay=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const slug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const article=/^\/(?:de\/|en\/)?(?:haberler|almanyada-yasam)\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/;
const site='https://almanyapusulasi.de';
const canonical=h=>h.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1];
function schemaNodes(html){
 const out=[];
 for(const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
  try{const x=JSON.parse(m[1]);out.push(...(Array.isArray(x)?x:Array.isArray(x?.['@graph'])?x['@graph']:[x]));}catch{/* only well-formed authoritative metadata */}
 }
 return out;
}
function validate(p){
 assert(validDay(p.asOf),'invalid as-of');
 assert(Array.isArray(p.rows)&&p.rows.length,'empty news projection');
 assert(Array.isArray(p.guides)&&p.guides.length===10,'guide pair count');
 assert(p.hubs&&p.articles&&typeof p.articles==='object','missing public content');
 const check=(r,kind)=>{
  assert(slug.test(r.id),'invalid ID');
  for(const lang of ['tr','de']){
   const {href,title,description}=r.copies[lang];
   assert.equal(href,(lang==='tr'?'':'/de')+'/'+kind+'/'+r.id+'/');
   assert(typeof title==='string'&&title.trim()&&typeof description==='string'&&description.trim(),'empty localized metadata');
   assert(p.articles[href],'missing article '+href);
   const item=schemaNodes(p.articles[href]).find(n=>n?.['@type']===(kind==='haberler'?'NewsArticle':'Article')&&n.headline===title&&n.description===description);
   assert(item,'localized article metadata differs from D1 listing: '+href);
   if(kind==='haberler')assert.equal(item.datePublished?.slice(0,10),r.date,'original publication date differs');
  }
 };
 const ids=new Set();
 for(const r of p.rows){
  check(r,'haberler');assert(!ids.has(r.id),'duplicate story');ids.add(r.id);
  assert(validDay(r.date)&&r.date<=p.asOf,'invalid publication date');
  if(r.photo){const x=r.photo;assert.equal(x.image,'/assets/news/photos/'+r.id+'.jpg');assert(validPhotoLicense(x)&&x.author&&x.alt&&x.altI18n?.de,'unapproved photo projection');}
 }
 ids.clear();
 for(const r of p.guides){
  check(r,'almanyada-yasam');assert(!ids.has(r.id),'duplicate guide');ids.add(r.id);
  assert(p.articles['/en/almanyada-yasam/'+r.id+'/'],'missing English guide preservation');
 }
 for(const [href,html] of Object.entries(p.articles)){
  assert(article.test(href)&&typeof html==='string'&&html.length>0&&canonical(html)===site+href,'invalid original article: '+href);
  assert(!/data-pm-fixture|data-pm-pilot|SIMULATION ONLY|Private Pilotentw|Özel pilot/.test(html),'private artifact marker');
  assert(Buffer.byteLength(html,'utf8')<900000,'page exceeds safe public projection row size');
 }
 for(const lang of ['tr','de']){
  const html=p.hubs[lang];assert(typeof html==='string'&&html.includes('id="discover"')&&html.includes('id="life-quiz"'),'legacy life source missing');
  assert(!/data-pm-fixture|data-pm-pilot|SIMULATION ONLY/.test(html),'private hub');
 }
 return p;
}
function encode(publication,commit){
 validate(publication);assert(/^[a-f0-9]{40}$/.test(commit),'source SHA required');
 const items=[];
 function add(key,value){
  const payload=JSON.stringify(value);
  assert(Buffer.byteLength(payload,'utf8')<950000,'projection row too large');
  items.push({key,digest:hash(payload),payload});
 }
 publication.rows.forEach((value,i)=>add('news/'+String(i).padStart(6,'0')+'/'+value.id,value));
 publication.guides.forEach((value,i)=>add('guide/'+String(i).padStart(6,'0')+'/'+value.id,value));
 for(const lang of ['tr','de'])add('hub/'+lang,publication.hubs[lang]);
 for(const [href,value] of Object.entries(publication.articles))add('article'+href,value);
 items.sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:0);
 assert.equal(new Set(items.map(x=>x.key)).size,items.length,'duplicate key');
 const id=releaseId(publication.asOf,commit,items);
 return {id,asOf:publication.asOf,commit,items};
}
function releaseId(asOf,commit,items){return hash(JSON.stringify([asOf,commit,items.map(x=>[x.key,x.digest])]));}
function decode(release,items){
 assert(isHash(release.release_id)&&release.sealed===1,'unsealed publication');
 assert.equal(items.length,release.expected_items,'incomplete release');
 let last='';
 const p={asOf:release.as_of,rows:[],guides:[],hubs:{},articles:{}};
 for(const x of items){
  assert(x.key>last&&isHash(x.digest)&&hash(x.payload)===x.digest,'publication integrity failure');last=x.key;
  const v=JSON.parse(x.payload);
  if(/^news\/\d{6}\//.test(x.key)){assert(x.key.endsWith('/'+v.id));p.rows.push(v);}
  else if(/^guide\/\d{6}\//.test(x.key)){assert(x.key.endsWith('/'+v.id));p.guides.push(v);}
  else if(/^hub\/(tr|de)$/.test(x.key))p.hubs[x.key.slice(4)]=v;
  else if(x.key.startsWith('article')){const href=x.key.slice(7);assert(article.test(href));p.articles[href]=v;}
  else throw Error('unexpected projection item');
 }
 assert.equal(releaseId(release.as_of,release.source_commit,items),release.release_id,'manifest digest differs');
 return validate(p);
}
function chunk(items,limit=20,maxBytes=500000){const chunks=[];let group=[],size=0;for(const item of items){const n=Buffer.byteLength(item.payload??'', 'utf8')+160;if(group.length&&(group.length>=limit||n+size>maxBytes)){chunks.push(group);group=[];size=0;}group.push(item);size+=n;}if(group.length)chunks.push(group);return chunks;}
async function stage(db,publication,commit){
 const release=encode(publication,commit),{id,items,asOf}=release;
 await db.query('INSERT OR IGNORE INTO pm_pub_release(release_id,as_of,source_commit,expected_items) VALUES(?,?,?,?)',[id,asOf,commit,items.length]);
 const current=(await db.query('SELECT * FROM pm_pub_release WHERE release_id=?',[id])).rows[0];
 assert(current&&current.as_of===asOf&&current.source_commit===commit&&current.expected_items===items.length,'release collision');
 if(!current.sealed){
  for(const batch of chunk([...new Map(items.map(x=>[x.digest,x])).values()])){
   await db.query('INSERT OR IGNORE INTO pm_pub_blob(digest,payload) VALUES '+batch.map(()=>'(?,?)').join(','),batch.flatMap(x=>[x.digest,x.payload]));
  }
  for(const batch of chunk(items,30,Infinity)){
   // Ignore only identical pre-existing keys; readback checks every digest before activation.
   await db.query('INSERT OR IGNORE INTO pm_pub_member(release_id,item_key,digest) VALUES '+batch.map(()=>'(?,?,?)').join(','),batch.flatMap(x=>[id,x.key,x.digest]));
  }
  await db.query('UPDATE pm_pub_release SET sealed=1 WHERE release_id=? AND sealed=0',[id]);
 }
 const read=await readRelease(db,id);
 // Explicit proof read from DB, not from local file.
 assert.deepEqual(encode(read.publication,commit),release,'D1 staged readback differs');
 return read;
}
async function readRelease(db,id){
 assert(isHash(id),'invalid release ID');
 const release=(await db.query('SELECT * FROM pm_pub_release WHERE release_id=?',[id])).rows[0];
 assert(release&&release.sealed===1,'no sealed publication');
 const items=[];let cursor='';
 // Fetch a few rows at a time: bound result size and don't rely on OFFSET paging.
 while(true){
  const batch=(await db.query('SELECT m.item_key AS key,m.digest,b.payload FROM pm_pub_member m JOIN pm_pub_blob b ON b.digest=m.digest WHERE m.release_id=? AND m.item_key>? ORDER BY m.item_key LIMIT 8',[id,cursor])).rows;
  if(!batch.length)break;
  items.push(...batch);cursor=batch.at(-1).key;
  assert(items.length<=release.expected_items,'excess release items');
 }
 return {id,sourceCommit:release.source_commit,publication:decode(release,items)};
}
async function head(db){return (await db.query('SELECT release_id,generation FROM pm_pub_head WHERE singleton=1',[])).rows[0]??null;}
async function readCurrent(db){const h=await head(db);assert(h,'no activated D1 publication');return {...await readRelease(db,h.release_id),generation:h.generation};}
async function activate(db,id,expectedGeneration){
 await readRelease(db,id);
 const h=await head(db);assert.equal(h?.generation??0,expectedGeneration,'publication head moved');
 if(h?.release_id===id)return h;
 const result=expectedGeneration===0
  ?await db.query('INSERT INTO pm_pub_head(singleton,release_id,generation) VALUES(1,?,1) ON CONFLICT(singleton) DO NOTHING',[id])
  :await db.query('UPDATE pm_pub_head SET release_id=?,generation=generation+1 WHERE singleton=1 AND generation=?',[id,expectedGeneration]);
 assert.equal(result.changes,1,'activation race; do not overwrite');
 return head(db);
}
module.exports={hash,validate,encode,stage,readRelease,readCurrent,head,activate};
