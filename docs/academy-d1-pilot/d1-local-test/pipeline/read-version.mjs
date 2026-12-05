// Independent D1 read path, reused from the prior compatibility proof.
async function payloads(all,db,t,condition,...args) {
  return (await all(db,`SELECT payload_json FROM ${t} WHERE ${condition} ORDER BY position`,...args)).map(r=>JSON.parse(r.payload_json));
}
// Independent D1 read path: rebuild exactly the locked Schema v2 shape.
export async function exportUnit(all, db, version) {
  const [rec] = await all(db,'SELECT metadata_json,fields_json FROM content_versions WHERE id=?',version);
  const d=JSON.parse(rec.metadata_json), fields=JSON.parse(rec.fields_json);
  if(fields.includes('lessons')) {
    d.lessons=[];
    for(const row of await all(db,'SELECT id,payload_json,fields_json FROM lessons WHERE version_id=? ORDER BY position',version)) {
      const l=JSON.parse(row.payload_json), lf=JSON.parse(row.fields_json);
      if(lf.includes('blocks')) l.blocks=await payloads(all,db,'learning_blocks','version_id=? AND lesson_id=?',version,row.id);
      if(lf.includes('vocab')) l.vocab=await payloads(all,db,'vocabulary','version_id=? AND lesson_id=?',version,row.id);
      if(lf.includes('exercises')) l.exercises=await payloads(all,db,'exercises',"version_id=? AND lesson_id=? AND kind='lesson'",version,row.id);
      d.lessons.push(l);
    }
  }
  for(const [key,table] of [['audio','media_assets'],['grammarTopics','grammar_topics'],['steps','unit_steps']]) {
    if(fields.includes(key)) d[key]=await payloads(all,db,table,'version_id=?',version);
  }
  if(fields.includes('turkishReadings')) d.turkishReadings=Object.fromEntries((await all(db,'SELECT german_text,turkish_reading FROM pronunciations WHERE version_id=?',version)).map(x=>[x.german_text,x.turkish_reading]));
  if(fields.includes('project')) d.project=JSON.parse((await all(db,'SELECT payload_json FROM projects WHERE version_id=?',version))[0].payload_json);
  if(fields.includes('testPass')) d.testPass=(await all(db,'SELECT pass_score FROM assessments WHERE version_id=?',version))[0].pass_score;
  if(fields.includes('test')) d.test=await payloads(all,db,'exercises',"version_id=? AND kind='test'",version);
  if(fields.includes('reviews')) {
    d.reviews=[];
    for(const row of await all(db,'SELECT day,payload_json FROM reviews WHERE version_id=? ORDER BY position',version)) {
      const r=JSON.parse(row.payload_json);
      r.exercises=await payloads(all,db,'exercises',"version_id=? AND kind='review' AND review_day=?",version,row.day);
      d.reviews.push(r);
    }
  }
  return d;
}
