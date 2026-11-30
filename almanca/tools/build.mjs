// Deterministic static page generator; no edits to V15/V17 sources.
import fs from 'node:fs';
import {referenceData,renderReference} from '../reference/render.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { languages, ui, levels, catalogA1, pilots, genreOverrides, commFeedback, loc } from '../content.mjs';
const academy = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repo = path.dirname(academy);
const source = JSON.parse(fs.readFileSync(path.join(repo,'almanca-akademisi-demo/dinleme-v15-kaynak.json'),'utf8'));
const quality = JSON.parse(fs.readFileSync(path.join(repo,'almanca-akademisi-demo/dinleme-v17-kalite.json'),'utf8'));
const base = new Map(source.base_lessons.map(x=>[x.id,x]));
const comm = new Map(quality.scenarios.map(x=>[x.id,x]));
const origin='https://almanyapusulasi.de';
const checkOnly=process.argv.includes('--check');
const stepOrder=['D01','D02','D03','COMM','D04','TEST'];
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const t=(v,l)=>typeof v==='string'?v:v[l];
const T=(k,l)=>escape(t(ui[k],l));
const localePrefix=l=>(l==='tr'?'/':'/'+l+'/')+'almanca/';
const href=(l,route='')=>localePrefix(l)+route;
const unitRoute=u=>'a1/'+u.slug+'/';
const icons={
 book:'<path d="M4 19V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v16H6a2 2 0 0 1-2-2Zm9-14a2 2 0 0 1 2-2h5v16a2 2 0 0 0-2-2h-5"/>',
 arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
 back:'<path d="M19 12H5m6-6-6 6 6 6"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 audio:'<path d="M3 14v-2a9 9 0 0 1 18 0v2M3 14v5h4v-7H3m18 2v5h-4v-7h4"/>',
 pen:'<path d="M14 5l5 5M4 20l4-.8L20 7l-4-4L4 15z"/>',
 list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7h.01"/>',
 play:'<path d="m8 5 12 7-12 7Z"/>',
};
const icon=name=>`<svg class="ap-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${icons[name]}</svg>`;
const titleOf=(unit,l)=>escape(t(unit.title,l));
const langNames={tr:'Türkçe',en:'English',de:'Deutsch'};
const flags={tr:'🇹🇷',en:'🇬🇧',de:'🇩🇪'};
function shell(l,route,title,description,body,attrs=''){
 const reference=attrs.includes('data-reference');
 const current=href(l,route);
 const alternates=languages.map(x=>`<link rel="alternate" hreflang="${x}" href="${origin+href(x,route)}">`).join('\n');
 const switches=languages.map(x=>`<a class="language-choice${l===x?' selected':''}" data-language="${x}" hreflang="${x}" lang="${x}" href="${href(x,route)}" aria-label="${langNames[x]}"${l===x?' aria-current="true"':''}>${reference?'':'<span aria-hidden="true">'+flags[x]+'</span> '}${x.toUpperCase()}</a>`).join('');
 const mainSite=l==='tr'?'/':`/${l}/`;
 return `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)} | Almanya Pusulası</title>
<meta name="description" content="${escape(description)}">
<meta name="robots" content="noindex, follow">
<link rel="canonical" href="${origin+current}">
${alternates}
<link rel="alternate" hreflang="x-default" href="${origin+href('tr',route)}">
<link rel="icon" href="/favicon.ico">
<link rel="stylesheet" href="/assets/style.css">
<link rel="stylesheet" href="/assets/fonts/news-v4/fonts.css">
<link rel="stylesheet" href="/almanca/academy.css">
<script defer src="/assets/js/analytics-consent.js"></script>
${reference?'<link rel="stylesheet" href="/almanca/reference/reference.css">\n<script type="module" src="/almanca/reference/runtime.mjs"></script>':'<script type="module" src="/almanca/academy.mjs"></script>'}
</head>
<body data-academy="v18" data-locale="${l}" data-route="${route}" ${attrs}>
<a class="skip-link" href="#main">${escape(t(loc('İçeriğe geç','Skip to content','Zum Inhalt'),l))}</a>
<header class="site-header"></header>
<div class="academy-header">
  <div class="wrap academy-nav-inner">
    <a class="academy-nav-title" href="${href(l)}">${T('academy',l)}</a>
    <nav class="language-toggle ap-lang-picker" aria-label="${escape(t(loc('Dil','Language','Sprache'),l))}">${switches}</nav>
  </div>
</div>
<main id="main" class="academy-main" tabindex="-1">${body}</main>
<footer class="academy-footer"><div class="wrap academy-footer-inner"><div><strong>Almanya Pusulası · ${T('academy',l)}</strong><p>${T('privacy',l)}</p><p>${T('unofficial',l)}</p></div><div class="academy-footer-links"><a href="${mainSite}">${T('home',l)}</a><a href="/gunluk-almanca/">${T('legacyDaily',l)}</a><a href="/contact/">${T('report',l)}</a>${reference?'<a href="/impressum/">Impressum</a><a href="/privacy/">Datenschutz</a>':''}</div></div></footer>
<footer class="footer"></footer>
<p class="storage-warning" id="storage-warning" role="status" hidden>${T('noStorage',l)}</p>
</body>
</html>
`;
}
function crumb(l,parts){return `<nav class="breadcrumb" aria-label="${escape(t(loc('Konum','Breadcrumb','Brotkrumennavigation'),l))}"><a href="${href(l)}">${T('academy',l)}</a>${parts.map(x=>`<span aria-hidden="true">/</span>${x.url?`<a href="${x.url}">${escape(x.title)}</a>`:`<span aria-current="page">${escape(x.title)}</span>`}`).join('')}</nav>`;}
function progress(l,kind,id,total){
 return `<div class="progress-block" data-progress-kind="${kind}" data-progress-id="${id}" data-progress-total="${total}"><div class="progress-caption"><span>${T(kind==='level'?'completion':'unitProgress',l)}</span><strong data-progress-label>0 / ${total}</strong></div><progress value="0" max="${total}" aria-label="${T(kind==='level'?'completion':'unitProgress',l)}"></progress></div>`;
}
function legacy(l){return `<section class="legacy-section"><div class="legacy-text"><span class="eyebrow">${T('original',l)}</span><h2>${T('legacyNotice',l)}</h2><p data-legacy-progress hidden></p><p data-legacy-last hidden></p></div><div class="legacy-links"><a class="button button-outline" href="/gunluk-almanca/a1/">${T('legacyA1',l)} ${icon('arrow')}</a><a class="button button-outline" href="/gunluk-almanca/">${T('legacyDaily',l)} ${icon('arrow')}</a></div></section>`;}
function home(l){
 const levelCards=levels.map(level=>{
  const available=level.id==='a1';
  return `<article class="level-card level-${level.id}${available?'':' upcoming'}"><div class="card-top"><span class="level-token">${level.id.toUpperCase()}</span><span class="status-pill${available?' active':''}">${available?T('available',l):T('coming',l)}</span></div><h3>${escape(t(level.name,l))}</h3><p>${escape(t(level.desc,l))}</p><div class="level-count">${level.total} ${T('units',l).toLowerCase()} · ${level.total*4} ${T('lessons',l)} · ${level.total*5} ${T('audio',l)}</div>${available?progress(l,'level','A1',12):''}${available?`<a class="button button-primary" href="${href(l,'a1/')}">${T('plan',l)} ${icon('arrow')}</a>`:`<span class="level-disabled">${icon('lock')} ${T('planned',l)}</span>`}</article>`;
 }).join('');
 const steps=[['book','vocabulary'],['pen','grammar'],['book','reading'],['audio','listening'],['pen','speaking'],['check','test']];
 return shell(l,'',t(ui.academy,l),t(ui.lead,l),`
 <section class="academy-hero"><div class="wrap academy-hero-grid">
  <div><span class="eyebrow hero-eyebrow">${T('pilot',l)}</span><h1>${T('learn',l)}</h1><p class="hero-lead">${T('lead',l)}</p><div class="academy-hero-actions"><a class="button button-gold" data-resume-link href="${href(l,unitRoute(catalogA1[0]))}">${T('start',l)} ${icon('arrow')}</a><a class="button button-on-dark" href="#levels">${T('levels',l)}</a></div></div>
  <div class="hero-summary"><div class="summary-top">${icon('book')}<span>${T('planned',l)}</span></div><div class="hero-stats"><div><strong>54</strong><span>${T('units',l)}</span></div><div><strong>216</strong><span>${T('lessons',l)}</span></div><div><strong>270</strong><span>${T('audio',l)}</span></div></div><div class="pilot-notice">${icon('info')}<p>${T('pilotNotice',l)}</p></div></div>
 </div></section>
 <div class="wrap content-stack">
  <section id="levels"><div class="section-heading"><div><span class="eyebrow">A1 — B2</span><h2>${T('choose',l)}</h2><p>${T('levelLead',l)}</p></div></div><div class="level-grid">${levelCards}</div></section>
  <section class="learning-guide"><div class="section-heading"><div><h2>${T('how',l)}</h2><p>${T('howLead',l)}</p></div></div><ol class="flow-grid">${steps.map(([i,k],n)=>`<li><span class="flow-number">${n+1}</span>${icon(i)}<strong>${T(k,l)}</strong></li>`).join('')}</ol></section>
  ${legacy(l)}
 </div>`,'data-page="home"');
}
function levelPage(l){
 const cards=catalogA1.map(u=>`<article class="unit-card${u.available?'':' upcoming'}" data-unit-card="${u.id}"><div class="unit-number">${u.number}</div><div class="unit-card-body"><div class="unit-card-meta">A1 · ${T('unit',l)} ${u.number}<span class="status-pill${u.available?' active':''}" data-unit-status>${T(u.available?'available':'coming',l)}</span></div><h2 class="unit-name">${titleOf(u,l)}</h2>${u.id==='A1-03'?`<span class="genre-label" lang="de">${escape(genreOverrides['A1-U03-COMM'])}</span>`:''}${u.available?progress(l,'unit',u.id,6):`<p class="muted">4 ${T('lessons',l)} · 1 COMM</p>`}</div>${u.available?`<a class="unit-open" href="${href(l,unitRoute(u))}" aria-label="${T('openUnit',l)}: ${titleOf(u,l)}">${T('openUnit',l)} ${icon('arrow')}</a>`:`<span class="unit-locked" aria-label="${T('coming',l)}">${icon('lock')}</span>`}</article>`).join('');
 return shell(l,'a1/',`A1 · ${t(levels[0].name,l)}`,t(levels[0].desc,l),`
 <div class="wrap level-page">
 ${crumb(l,[{title:'A1'}])}
 <section class="level-intro"><div class="level-title"><span class="level-token big">A1</span><div><span class="eyebrow">${T('level',l)} 01 / 04</span><h1>${escape(t(levels[0].name,l))}</h1><p>${escape(t(levels[0].desc,l))}</p></div></div><div class="level-summary"><div class="level-count">12 ${T('units',l).toLowerCase()} · 48 ${T('lessons',l)} · 60 ${T('audio',l)}</div>${progress(l,'level','A1',12)}<a class="button button-primary" data-resume-link href="${href(l,unitRoute(catalogA1[0]))}">${T('start',l)} ${icon('arrow')}</a></div></section>
 <div class="notice">${icon('info')}<p>${T('pilotNotice',l)}</p></div>
 <div class="section-heading"><div><h2>${T('plan',l)}</h2><p>12 ${T('units',l).toLowerCase()} · 2 ${T('available',l).toLowerCase()}</p></div></div>
 <div class="unit-list">${cards}</div>${legacy(l)}
 </div>`,'data-page="level"');
}
function paragraph(l,text){return `<p>${escape(t(text,l))}</p>`;}
function block(l,b,unit,step,idx){
 if(b.type==='paragraph')return paragraph(l,b.text);
 if(b.type==='note')return `<aside class="learning-note"><strong>${icon('info')} ${escape(t(b.title,l))}</strong>${paragraph(l,b.text)}</aside>`;
 if(b.type==='pairs')return `<div class="vocab-grid">${b.rows.map(r=>`<div class="word-card"><strong lang="de">${escape(r.de)}</strong>${l==='de'&&r.meaning.de===r.de?'':`<span>${escape(t(r.meaning,l))}</span>`}</div>`).join('')}</div>`;
 if(b.type==='table')return `<div class="table-scroll" tabindex="0"><table class="grammar-table"><thead><tr>${b.headers.map(x=>`<th scope="col">${escape(t(x,l))}</th>`).join('')}</tr></thead><tbody>${b.rows.map(row=>`<tr>${row.map((x,i)=>`<${i===0?'th scope="row"':'td'} lang="de">${escape(x)}</${i===0?'th':'td'}>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 if(b.type==='practice')return `<div class="practice-box"><h3>${T('openTask',l)}</h3>${paragraph(l,b.prompt)}<label for="practice-${step}-${idx}">${T('draft',l)}</label><textarea id="practice-${step}-${idx}" lang="de" rows="4" data-draft-key="AP-V18-${unit.id}-${step}-practice-${idx}"></textarea><details><summary>${T('model',l)}</summary><p class="model-text" lang="de">${escape(b.model)}</p><ul>${b.criteria.map(x=>`<li>${escape(t(x,l))}</li>`).join('')}</ul><p class="muted">${T('selfAssess',l)}</p></details></div>`;
 throw Error('Unknown block '+b.type);
}
function audio(l,item){
 const url='/almanca-akademisi-demo/'+item.audio_path;
 const seconds=Math.round(item.audio_duration_seconds);
 return `<div class="audio-panel" data-audio-panel><div class="audio-heading"><span class="audio-symbol">${icon('audio')}</span><div><h3>${T('listen',l)}</h3><p>${escape(item.id)} · ${seconds} s</p></div></div><audio controls preload="none" src="${escape(url)}" aria-label="${T('listen',l)}: ${escape(item.id)}"></audio><div class="audio-tools"><label>${T('speed',l)} <select data-rate><option value="0.75">0.75×</option><option value="1" selected>1×</option><option value="1.15">1.15×</option></select></label><button type="button" class="text-button" data-replay>${T('repeat',l)}</button><a href="${escape(url)}" download>${T('download',l)}</a></div><p class="audio-error" role="status" hidden>${T('audioError',l)} <button type="button" class="text-button" data-audio-retry>${T('retry',l)}</button></p><p class="audio-disclosure">${T('tts',l)}</p><p class="muted">${T('listenHelp',l)}</p><details class="transcript"><summary>${T('transcript',l)}</summary><p lang="de">${escape(item.transcript)}</p></details></div>`;
}
function question(l,{id,prompt,options,correct,feedback,evidence='',isGerman=false},n){
 return `<fieldset class="question" data-question-id="${escape(id)}" data-answer="${correct}"><legend${isGerman?' lang="de"':''}><span class="q-number">${n+1}</span> ${escape(prompt)}</legend><div class="answers">${options.map((o,i)=>`<label><input type="radio" name="${escape(id)}" value="${i}"><span lang="de">${escape(o)}</span></label>`).join('')}</div><div data-feedback class="question-feedback" hidden><strong data-feedback-label></strong><p>${T('correctAnswer',l)} <span lang="de">${escape(options[correct])}</span></p><p>${escape(feedback)}</p>${evidence?`<p class="evidence"><strong>${T('evidence',l)}:</strong> <span lang="de">${escape(evidence)}</span></p>`:''}</div></fieldset>`;
}
function quiz(l,questions){
 return `<div class="quiz" data-quiz><h3>${T('sourceQuestions',l)}</h3>${questions.map((q,i)=>question(l,q,i)).join('')}<button class="button button-outline" type="button" data-check>${T('check',l)} ${icon('check')}</button><output data-score role="status" aria-live="polite"></output></div>`;
}
function baseQuestions(item,l){
 return item.questions.map(q=>({id:q.id,prompt:l==='de'?q.prompt_de:l==='tr'?q.prompt_tr:t(ui.choicePrompt,l),options:q.options,correct:q.answer_index,feedback:t(ui.feedbackBase,l),evidence:q.evidence,isGerman:l==='de'}));
}
function commQuestions(item,l){
 return item.objective.map(q=>({id:q.id,prompt:q.prompt_de,options:q.options,correct:q.answer_index,feedback:t(commFeedback[q.id]??loc(q.explanation_tr,q.explanation_de||q.evidence_de,q.explanation_de||q.evidence_de),l),evidence:q.evidence_de,isGerman:true}));
}
function baseReflection(l,item,step){
 const task=item.open_tasks?.[0]; if(!task)return '';
 const prompt=l==='de'?task.prompt_de:l==='tr'?task.prompt_tr:'What is the recording about? Answer with one simple German sentence.';
 const rubric=l==='tr'?task.rubric:l==='en'?'Main idea: 2 points; a concrete detail: 1 point. An exact word-for-word match alone is not sufficient.':'Kernaussage: 2 Punkte; konkretes Detail: 1 Punkt. Eine bloß wörtliche Übereinstimmung genügt nicht.';
 return `<details class="optional-practice"><summary>${T('openTask',l)}</summary><p>${escape(prompt)}</p><label for="source-task-${step}">${T('draft',l)}</label><textarea rows="3" lang="de" id="source-task-${step}" data-draft-key="AP-V18-${escape(item.id)}-response"></textarea><details><summary>${T('model',l)}</summary><p class="model-text" lang="de">${escape(task.answer_guide_de)}</p><p>${escape(rubric)}</p><p class="muted">${T('selfAssess',l)}</p></details></details>`;
}
const commPrompt={
 'A1-U01-COMM':loc('Mina ve Jonas’ın kim olduğunu ve Jonas’ın Mina’ya nasıl yardım ettiğini iki veya üç basit Almanca cümleyle açıklayın.','Explain in two or three simple German sentences who Mina and Jonas are and how Jonas helps Mina.','Erklären Sie in zwei bis drei einfachen Sätzen, wer Mina und Jonas sind und wie Jonas Mina hilft.'),
 'A1-U02-COMM':loc('İki basit Almanca cümleyle yanıtlayın: Ben e-posta adresini neden tekrar ediyor?','Answer in two simple German sentences: Why does Ben repeat the email address?','Antworten Sie mit zwei einfachen deutschen Sätzen. Warum wiederholt Ben die E-Mail-Adresse?'),
};
const commRubrics={
 'A1-U01-COMM':[loc('Ana fikir ve kişilerin durumu doğru','Correct main idea and people’s positions','Sinn, Kernaussage und Position(en) sachlich richtig'),loc('En az iki uygun ayrıntı','At least two appropriate details','Mindestens zwei passende Belege bzw. Details'),loc('Seviyeye uygun, anlaşılır Almanca','Clear German appropriate to the level','Dem Sprachniveau angemessene, klare Formulierung')],
 'A1-U02-COMM':[loc('İçerik ve konuşmacının tutumu doğru','Correct content and speaker position','Inhaltliche Aussage und Sprecherposition stimmen'),loc('En az iki uygun metin kanıtı','At least two relevant pieces of textual evidence','Begründung mit mindestens zwei passenden Textbelegen'),loc('Seviyeye uygun, anlaşılır Almanca','Clear German appropriate to the level','Für das Niveau angemessene, klare deutsche Formulierung')],
};
function commReflection(l,item){
 const r=item.reflection;
 return `<div class="practice-box"><h3>${T('openTask',l)}</h3><p>${escape(t(commPrompt[item.id],l))}</p><label for="comm-response">${T('draft',l)}</label><textarea id="comm-response" rows="4" lang="de" data-draft-key="AP-V16-${item.id}-response"></textarea><details><summary>${T('model',l)}</summary><p class="model-text" lang="de">${escape(r.model_answer_de)}</p><h4>${T('evidence',l)}</h4><ul lang="de">${r.evidence_de.map(x=>`<li>${escape(x)}</li>`).join('')}</ul><h4>${T('rubric',l)}</h4><ul>${r.rubric.map((x,i)=>`<li>${escape(t(commRubrics[item.id][i],l))} · ${x.points}</li>`).join('')}</ul><p class="muted">${T('selfAssess',l)}</p></details></div>`;
}
function unitPage(l,u){
 if(u.id===referenceData.id)return shell(l,unitRoute(u),'A1 · '+t(referenceData.title,l),t(referenceData.goal,l),renderReference(referenceData,l),'data-page="unit" data-unit="A1-01" data-reference="1"');
 const p=pilots[u.id], prefix='A1-U'+u.number;
 const scenario=comm.get(prefix+'-COMM');
 const titles={...Object.fromEntries(Object.entries(p.sections).map(([s,v])=>[s,t(v.title,l)])),COMM:scenario.title,TEST:t(ui.test,l)};
 const role={D01:'vocabulary',D02:u.number==='02'?'sounds':'grammar',D03:'reading',COMM:'listening',D04:'speaking',TEST:'test'};
 const nav=stepOrder.map((step,i)=>`<li><a href="#${step.toLowerCase()}" data-step-link="${step}"><span class="step-index">${i+1}</span><span class="step-nav-text"><strong>${T(role[step],l)}</strong><small${step==='COMM'?' lang="de"':''}>${escape(titles[step])}</small></span><span class="step-tick" aria-hidden="true">${icon('check')}</span></a></li>`).join('');
 const sections=stepOrder.map((step,i)=>{
  let content;
  const item=step==='COMM'?scenario:base.get(prefix+'-'+step);
  if(step==='TEST'){
   content=`<p class="step-intro">${T('miniLead',l)}</p>`+quiz(l,p.mini.map((q,n)=>({id:u.id+'-MINI-'+(n+1),prompt:t(q.prompt,l),options:q.options,correct:q.correct,feedback:t(q.feedback,l)}))).replace(`<h3>${T('sourceQuestions',l)}</h3>`,'');
  }else if(step==='COMM'){
   content=`<p class="step-intro"><span lang="de">${escape(genreOverrides[scenario.id]||scenario.genre)}</span> · ${T('listenHelp',l)}</p>`+audio(l,item)+`<p data-legacy-objective="${item.id}" class="notice compact" hidden></p>`+quiz(l,commQuestions(item,l))+commReflection(l,item);
  }else{
   const data=p.sections[step];
   content=`<p class="step-intro">${escape(t(data.intro,l))}</p>${data.blocks.map((b,j)=>block(l,b,u,step,j)).join('')}`+audio(l,item)+quiz(l,baseQuestions(item,l))+baseReflection(l,item,step);
  }
  const practiceRequired=['COMM','D04'].includes(step);
  return `<section id="${step.toLowerCase()}" class="lesson-step" data-step="${step}"${step==='COMM'?` data-comm-id="${scenario.id}"`:''} aria-labelledby="heading-${step}"><div class="step-kicker"><span>${i+1} / 6 · ${T(role[step],l)}</span>${step==='TEST'?'':`<span class="source-id">${escape(item.id)}</span>`}</div><h2 tabindex="-1" id="heading-${step}"${step==='COMM'?' lang="de"':''}>${escape(titles[step])}</h2>${content}${practiceRequired?`<label class="practice-confirm"><input type="checkbox" data-practice-confirm> <span>${T('practiceDone',l)}</span></label>`:''}<div class="finish-row"><button type="button" class="button button-primary" data-finish>${T('finish',l)} ${icon('check')}</button><output data-finish-message role="status" aria-live="polite"></output></div><nav class="step-actions" aria-label="${T('lessonPath',l)}">${i>0?`<a class="button button-outline" href="#${stepOrder[i-1].toLowerCase()}">${icon('back')} ${T('prev',l)}</a>`:`<a href="${href(l,'a1/')}">${icon('back')} ${T('back',l)}</a>`}${i<5?`<a class="button button-outline" href="#${stepOrder[i+1].toLowerCase()}">${T('next',l)} ${icon('arrow')}</a>`:u.number==='01'?`<a class="button button-outline" href="${href(l,unitRoute(catalogA1[1]))}">${T('nextUnit',l)} ${icon('arrow')}</a>`:`<a class="button button-outline" href="${href(l,'a1/')}">${T('back',l)} ${icon('arrow')}</a>`}</nav></section>`;
 }).join('');
 return shell(l,unitRoute(u),`A1 · ${t(u.title,l)}`,p.objectives.map(x=>t(x,l)).join(' '),`
 <div class="wrap unit-page">${crumb(l,[{title:'A1',url:href(l,'a1/')},{title:t(u.title,l)}])}
 <section class="unit-intro"><div class="unit-intro-content"><span class="eyebrow">A1 · ${T('unit',l)} ${u.number} / 12</span><h1>${titleOf(u,l)}</h1><div class="level-count">4 ${T('lessons',l)} · 5 ${T('audio',l)} · ${T('test',l)}</div></div><div class="unit-intro-progress">${progress(l,'unit',u.id,6)}</div></section>
 <section class="objectives"><span class="objective-target">${icon('target')}</span><div><h2>${T('objectives',l)}</h2><ul>${p.objectives.map(x=>`<li>${escape(t(x,l))}</li>`).join('')}</ul></div></section>
 <div class="notice complete-banner" data-unit-complete hidden>${icon('check')}<p>${T('unitDone',l)}</p></div>
 <noscript><p class="notice">${T('noJs',l)}</p></noscript>
 <div class="lesson-layout"><aside class="step-sidebar"><nav aria-label="${T('lessonPath',l)}"><h2>${T('lessonPath',l)}</h2><ol>${nav}</ol></nav><a class="back-link" href="${href(l,'a1/')}">${icon('back')} ${T('back',l)}</a></aside><div class="step-column">${sections}</div></div>
 </div>` ,`data-page="unit" data-unit="${u.id}"`);
}
let files=0;
function write(l,route,html){
 const rel=href(l,route).slice(1)+'index.html';
 const file=path.join(repo,rel);
 if(checkOnly){if(fs.readFileSync(file,'utf8')!==html)throw Error('Generated file is stale: '+rel);}
 else{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,html);}
 files++;
}
for(const l of languages){
 write(l,'',home(l));write(l,'a1/',levelPage(l));
 for(const u of catalogA1.filter(u=>u.available))write(l,unitRoute(u),unitPage(l,u));
}
console.log(`${checkOnly?'Verified':'Generated'} ${files} static localized pilot pages.`);
