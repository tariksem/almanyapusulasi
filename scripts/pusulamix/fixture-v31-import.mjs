/** Local fixture import only. Never invoke against a cloud binding, a live database or as an ingest endpoint. */
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {route,LOCALES} from './routes.mjs';
import {validatePilotEvidence,pilotStatements,pilotDigest} from './pilot-evidence.mjs';
const formats=JSON.parse(readFileSync(new URL('./formats.json',import.meta.url),'utf8'));
const json=JSON.stringify;
const digest=s=>createHash('sha256').update(json(s)).digest('hex');
const key=s=>/^[a-z0-9][a-z0-9/-]*$/.test(s??'');
const bilingual=o=>o&&LOCALES.every(l=>typeof o[l]==='string'&&o[l].trim());
function need(ok,msg){if(!ok)throw new Error(msg);}
export async function importV31Fixture(db,data,{pilotEvidence=null}={}){
  need(data?.stories?.length&&data.stories.every(s=>s.prototype===true),'fixture only');
  if(pilotEvidence!==null)validatePilotEvidence(data,pilotEvidence);
  // Explicit presentation allowlist. No title, teaser, blocks, question, option or answer duplication.
  const config={
    categories:data.categories.map(({id,number,bg,text,contrast,subs})=>({id,number,bg,text,contrast,subs:subs.map(s=>s.id)})),
    series:data.series.map(({id,description})=>({id,description})),
    formats:data.formats,geo:data.geo
  };
  const make=(sql,...args)=>db.prepare(sql).bind(...args);
  async function batch(stmts){const out=await db.batch(stmts);need(out.every(r=>r.success===true),'fixture write failed');}
  const taxonomy=[make('INSERT INTO fixture_ui_config VALUES(1,?)',json(config))];
  for(const c of data.categories){
    need(key(c.id)&&bilingual(c),'category');
    taxonomy.push(make('INSERT INTO category VALUES(?,?,?)',c.id,c.tr,c.de));
    for(const s of c.subs)taxonomy.push(make('INSERT INTO subcategory VALUES(?,?,?,?,?)',c.id,s.id,s.tr,s.de,s.activation));
  }
  for(const [id,f] of Object.entries(formats))taxonomy.push(make('INSERT INTO format VALUES(?,?,?)',id,f.shell,json(f)));
  for(const s of data.series)taxonomy.push(make('INSERT INTO series VALUES(?,?,?)',s.id,s.title.tr,s.title.de));
  // Local D1 accepts this bounded taxonomy batch, and each story is written independently and atomically.
  await batch(taxonomy);
  for(const [position,s] of data.stories.entries()){
    need(key(s.id)&&bilingual(s.title)&&bilingual(s.teaser)&&s.blocks.every(b=>bilingual(b.heading)&&bilingual(b.text)),'story data');
    need(key(s.art)&&Number.isSafeInteger(s.minutes)&&s.minutes>0,'story presentation');
    const fmt=s.kind==='preference'?'personality':s.format, sid=s.id, rev=1,pilot=pilotEvidence?.[sid]??null;
    need(Object.hasOwn(formats,fmt),'format');
    const qset=s.questions??[];
    need((fmt==='quiz'||fmt==='personality')===Boolean(qset.length),'activity format');
    const hints={},optionOrder={};
    const stmts=[
      make('INSERT INTO story VALUES(?,?,?,?,?,?,?,?,?,?)',sid,'fixture:'+sid,s.category,s.sub,fmt,s.series??null,s.geo,'low',1,'tr-de'),
      make('INSERT INTO story_revision VALUES(?,?,?,?,?,?,?)',sid,rev,pilot?pilotDigest(s,pilot):digest(s),pilot?'private-pilot-v31':'fixture-v31',pilot?Math.floor(Date.parse(pilot.checkedAt)/1000):0,pilot?.expiresAt?Math.floor(Date.parse(pilot.expiresAt)/1000):null,0)
    ];
    for(const l of LOCALES){
      const path=route(l,'story',sid);
      stmts.push(make('INSERT INTO route_registry VALUES(?,?,?)',sid,l,path));
      stmts.push(make('INSERT INTO story_locale VALUES(?,?,?,?,?,?,?)',sid,rev,l,s.title[l],s.teaser[l],json(s.blocks.map(b=>({heading:b.heading[l],text:b.text[l]}))),path));
    }
    const arts=new Set([s.art]);
    for(const [i,q] of qset.entries()){
      const qid='q-'+String(i+1).padStart(3,'0'),kind=fmt==='personality'?'preference':'scored';
      need(bilingual(q.q)&&q.options.length>=2,'question');
      if(q.hint){need(bilingual(q.hint),'hint');hints[qid]=q.hint;}
      need(kind==='preference'?q.correct===undefined&&q.explanation===undefined:bilingual(q.explanation)&&q.options.some(o=>o.id===q.correct),'answer');
      stmts.push(make('INSERT INTO question VALUES(?,?,?,?,?,?,?,?)',sid,rev,qid,kind,q.q.tr,q.q.de,q.explanation?.tr??null,q.explanation?.de??null));
      optionOrder[qid]=q.options.map(o=>o.id);
      need(new Set(optionOrder[qid]).size===q.options.length,'duplicate option ID');
      for(const o of q.options){
        // Stable IDs are not necessarily numeric; preserve editorial ordering separately.
        need(typeof o.id==='string'&&/^[a-z0-9][a-z0-9-]*$/.test(o.id)&&bilingual(o.text)&&(!o.art||key(o.art))&&(!o.description||bilingual(o.description)),'option');
        if(o.art)arts.add(o.art);
        stmts.push(make('INSERT INTO option_choice VALUES(?,?,?,?,?,?,?,?,?)',sid,rev,qid,o.id,o.text.tr,o.text.de,o.art??null,o.description?.tr??null,o.description?.de??null));
      }
      if(kind==='scored')stmts.push(make('INSERT INTO answer_key VALUES(?,?,?,?)',sid,rev,qid,q.correct));
    }
    for(const art of arts)stmts.push(make('INSERT INTO media_usage VALUES(?,?,?,?,?,?,?,?,?)',sid,rev,art,pilot?'pusulamix/assets/image-'+pilot.asset.sha256.slice(0,16)+'.webp':'fixture:'+art,'pending',null,null,pilot?pilot.asset.alt.tr:'Temsili görsel',pilot?pilot.asset.alt.de:'Beispielbild'));
    if(pilot)stmts.push(...pilotStatements(make,s,pilot,rev));
    stmts.push(make('INSERT INTO fixture_story_ui VALUES(?,?,?)',sid,rev,json({position,art:s.art,minutes:s.minutes,kind:s.kind??null,hints,optionOrder})));
    stmts.push(make('UPDATE story_revision SET sealed=1 WHERE story_id=? AND revision=?',sid,rev));
    stmts.push(make('INSERT INTO editorial_job(job_id,story_id,revision,role,state,idempotency_key,next_attempt) VALUES(?,?,?,?,?,?,?)','fixture-job-'+sid,sid,rev,'editor','queued','fixture-editor:'+sid+':1',0));
    await batch(stmts);
  }
}
