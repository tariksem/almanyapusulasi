/** Rebuild the private V3.1 offline data island from one database snapshot.
 * Trusted original HTML provides design/runtime/assets only. Never a production renderer.
 */
import {buildManifest} from './routes.mjs';
const pair=(tr,de)=>({tr,de});
const labels=(x,a,b)=>pair(x[a],x[b]);
const safeId=/^[a-z0-9][a-z0-9/-]*$/;
const color=/^#[0-9a-f]{6}$/i;
function requireThat(ok,msg){if(!ok)throw new Error(msg);}
const one=(xs,fn,label)=>{const a=xs.filter(fn);requireThat(a.length===1,label);return a[0];};
const bi=o=>o&&['tr','de'].every(l=>typeof o[l]==='string'&&o[l].trim());
const safeKey=s=>typeof s==='string'&&safeId.test(s);
function revisionRows(rows,a){return rows.filter(r=>r.story_id===a.story_id&&r.revision===a.revision);}
export function buildV31Data(snapshot){
  buildManifest(snapshot); // exact TR/DE pair, fixture flag, route and revision.
  requireThat(snapshot.fixtureConfig.length===1,'fixture config missing');
  const config=JSON.parse(snapshot.fixtureConfig[0].config_json);
  const categories=config.categories.map(c=>{
    requireThat(safeKey(c.id)&&/^\d{2}$/.test(c.number)&&color.test(c.bg)&&color.test(c.text)&&Number.isFinite(c.contrast),'category design');
    const r=one(snapshot.categories,x=>x.category_id===c.id,'category data');
    const subs=c.subs.map(id=>{
      requireThat(safeKey(id),'subcategory id');
      const s=one(snapshot.subcategories,x=>x.category_id===c.id&&x.sub_id===id,'subcategory data');
      return {id,tr:s.label_tr,de:s.label_de,activation:s.activation};
    });
    requireThat(subs.length===snapshot.subcategories.filter(x=>x.category_id===c.id).length,'subcategory count');
    return {id:c.id,tr:r.label_tr,de:r.label_de,number:c.number,bg:c.bg,text:c.text,contrast:c.contrast,subs};
  });
  const series=config.series.map(s=>{
    const row=one(snapshot.series,x=>x.series_id===s.id,'series data');
    requireThat(safeKey(s.id)&&bi(s.description),'series presentation');
    return {id:s.id,title:labels(row,'label_tr','label_de'),description:s.description};
  });
  requireThat(categories.length===snapshot.categories.length&&series.length===snapshot.series.length,'taxonomy count');
  for(const m of [config.formats,config.geo])requireThat(Object.entries(m).every(([k,v])=>safeKey(k)&&bi(v)),'label config');
  const stories=snapshot.stories.filter(r=>r.locale==='tr').map(a=>{
    const b=one(snapshot.stories,r=>r.story_id===a.story_id&&r.locale==='de','locale');
    const ui=JSON.parse(one(snapshot.fixturePresentation,r=>r.story_id===a.story_id&&r.revision===a.revision,'fixture presentation missing').presentation_json);
    requireThat(Number.isSafeInteger(ui.position)&&ui.position>=0&&Number.isSafeInteger(ui.minutes)&&ui.minutes>0&&safeKey(ui.art)&&[null,'visual','preference'].includes(ui.kind),'story UI');
    requireThat(a.category_id===b.category_id&&a.sub_id===b.sub_id&&a.format_id===b.format_id&&a.geography===b.geography&&a.series_id===b.series_id,'locale identity');
    requireThat(categories.some(c=>c.id===a.category_id&&c.subs.some(s=>s.id===a.sub_id))&&(!a.series_id||series.some(s=>s.id===a.series_id)),'taxonomy identity');
    const tr=JSON.parse(a.blocks_json),de=JSON.parse(b.blocks_json);
    requireThat(Array.isArray(tr)&&Array.isArray(de)&&tr.length===de.length,'localized blocks');
    const blocks=tr.map((x,i)=>({heading:pair(x.heading,de[i].heading),text:pair(x.text,de[i].text)}));
    requireThat(blocks.every(v=>bi(v.heading)&&bi(v.text)),'block content');
    const story={id:a.story_id,category:a.category_id,sub:a.sub_id,format:a.format_id==='personality'?'quiz':a.format_id,geo:a.geography,art:ui.art,title:pair(a.title,b.title),teaser:pair(a.teaser,b.teaser),blocks,series:a.series_id,minutes:ui.minutes,prototype:true};
    requireThat(Object.hasOwn(config.formats,story.format)&&Object.hasOwn(config.geo,story.geo)&&bi(story.title)&&bi(story.teaser),'story labels');
    if(ui.kind)story.kind=ui.kind;
    const qs=revisionRows(snapshot.questions,a),os=revisionRows(snapshot.options,a),as=revisionRows(snapshot.answers,a);
    requireThat((story.format==='quiz')===Boolean(qs.length)&&(ui.kind==='preference')===(a.format_id==='personality'),'activity identity');
    if(qs.length)story.questions=qs.map(q=>{
      requireThat(safeKey(q.question_id)&&q.kind===(ui.kind==='preference'?'preference':'scored'),'question kind');
      const qOptions=os.filter(o=>o.question_id===q.question_id),order=ui.optionOrder[q.question_id];
      requireThat(Array.isArray(order)&&order.length===qOptions.length&&new Set(order).size===order.length,'option identity');
      const question={q:labels(q,'text_tr','text_de'),options:order.map(id=>{
        const o=one(qOptions,x=>x.option_id===id,'option identity');
        const option={id:o.option_id,text:labels(o,'text_tr','text_de')};
        requireThat(typeof o.option_id==='string'&&/^[a-z0-9][a-z0-9-]*$/.test(o.option_id)&&bi(option.text),'option identity');
        if(o.art_ref){requireThat(safeKey(o.art_ref),'option art');option.art=o.art_ref;}
        if(o.alt_tr!==null||o.alt_de!==null){option.description=labels(o,'alt_tr','alt_de');requireThat(bi(option.description),'option alt');}
        return option;
      })};
      requireThat(bi(question.q)&&question.options.length>=2,'question structure');
      if(ui.kind==='visual')requireThat(question.options.every(o=>o.art&&o.description),'visual accessibility');
      const answers=as.filter(k=>k.question_id===q.question_id);
      if(q.kind==='scored'){
        requireThat(answers.length===1&&question.options.some(o=>o.id===answers[0].option_id),'answer key');
        question.correct=answers[0].option_id;question.explanation=labels(q,'explanation_tr','explanation_de');
        requireThat(bi(question.explanation),'answer explanation');
      }else requireThat(!answers.length,'preference answer forbidden');
      if(Object.hasOwn(ui.hints,q.question_id)){question.hint=ui.hints[q.question_id];requireThat(bi(question.hint),'question hint');}
      return question;
    });
    requireThat(os.every(o=>qs.some(q=>q.question_id===o.question_id))&&as.every(k=>qs.some(q=>q.question_id===k.question_id))&&Object.keys(ui.hints).every(id=>qs.some(q=>q.question_id===id))&&Object.keys(ui.optionOrder).every(id=>qs.some(q=>q.question_id===id)),'orphan question detail');
    return {position:ui.position,story};
  }).sort((a,b)=>a.position-b.position);
  requireThat(stories.every((s,i)=>s.position===i)&&stories.length===snapshot.fixturePresentation.length,'fixture story ordering');
  return {categories,stories:stories.map(x=>x.story),formats:config.formats,series,geo:config.geo};
}
export function renderV31Fixture(template,snapshot){
  requireThat(template.includes('noindex,nofollow')&&template.includes("connect-src 'none'")&&template.includes("default-src 'none'"),'offline template required');
  const marker=/<script id="data" type="application\/json">[\s\S]*?<\/script>/g;
  requireThat([...template.matchAll(marker)].length===1,'exactly one trusted data island required');
  const artMatch=[...template.matchAll(/<script id="art" type="application\/json">([\s\S]*?)<\/script>/g)];
  requireThat(artMatch.length===1,'template art island');
  const arts=JSON.parse(artMatch[0][1]),data=buildV31Data(snapshot);
  const refs=data.stories.flatMap(s=>[s.art,...(s.questions??[]).flatMap(q=>q.options.map(o=>o.art).filter(Boolean))]);
  requireThat(refs.every(id=>Object.hasOwn(arts,id)&&/^data:image\/(?:jpeg|png|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(arts[id])),'missing or invalid offline image');
  // Escape every opening angle bracket, never interpolate via replacement-string substitutions.
  const payload=JSON.stringify(data).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  return template.replace(marker,()=>'<script id="data" type="application/json">'+payload+'</script>');
}
