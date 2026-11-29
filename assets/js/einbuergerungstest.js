(function(){
  'use strict';

  const LOCAL_DATA='/assets/data/einbuergerungstest.json';
  const FALLBACK_DATA='https://raw.githubusercontent.com/leben-in-deutschland/leben-in-deutschland-scrapper/main/data/question.json';
  const STORE='ap_einbuergerungstest_v1';
  const LETTERS=['a','b','c','d'];
  const STATES={bw:'Baden-Württemberg',by:'Bayern',be:'Berlin',bb:'Brandenburg',hb:'Bremen',hh:'Hamburg',he:'Hessen',mv:'Mecklenburg-Vorpommern',ni:'Niedersachsen',nw:'Nordrhein-Westfalen',rp:'Rheinland-Pfalz',sl:'Saarland',sn:'Sachsen',st:'Sachsen-Anhalt',sh:'Schleswig-Holstein',th:'Thüringen'};
  const CATEGORY_TR={
    'Rights & Freedoms':'Haklar ve özgürlükler',
    'Education & Religion':'Eğitim ve din',
    'Law & Governance':'Hukuk ve yönetim',
    'Democracy & Politics':'Demokrasi ve siyaset',
    'Economy & Employment':'Ekonomi ve çalışma hayatı',
    'History & Geography':'Tarih ve coğrafya',
    'Elections':'Seçimler',
    'Press Freedom':'Basın özgürlüğü',
    'Assembly & Protests':'Toplantı ve gösteri hakkı',
    'Federal System':'Federal sistem',
    'Constitution':'Anayasa',
    'General':'Genel'
  };

  let data=[],general=[],state=[],pool=[];
  let index=0,mode='study',exam=null,timerId=null;
  let view='single',batchSize=10,batchDraft={},batchResult=null,showTranslations=true;
  const lang=()=>document.documentElement.lang.startsWith('de')?'de':document.documentElement.lang.startsWith('en')?'en':'tr';
  const t=(tr,en,de)=>({tr,en,de})[lang()];
  function draftKey(){return mode+'|'+stateCode();}
  function restoreDraft(){batchDraft=(loadStore().batchDrafts||{})[draftKey()]||{};batchResult=null;}
  function saveDraft(){storePatch(s=>{s.batchDrafts=s.batchDrafts||{};s.batchDrafts[draftKey()]=batchDraft;});}
  function selectButton(q,i,selected,strict=false){
    const tr=showTranslations&&!strict&&((q.tr||{}).answers||[])[i];
    return '<button type="button" class="citizen-answer '+(selected===i?'is-selected':'')+'" data-pick="'+i+'" aria-pressed="'+(selected===i)+'"><span class="citizen-answer-letter">'+LETTERS[i].toUpperCase()+'</span><span><span class="citizen-answer-de">'+escapeHtml(q.answers[i])+'</span>'+(tr?'<span class="citizen-answer-tr">'+escapeHtml(tr)+'</span>':'')+'</span></button>';
  }
  function renderBatch(){
    const host=el('citizenQuestionHost');
    const start=Math.floor(index/batchSize)*batchSize, list=pool.slice(start,start+batchSize);
    const count=list.filter(q=>Number.isInteger(batchDraft[key(q)])).length;
    const result=batchResult;
    host.innerHTML='<div class="citizen-batch-summary citizen-panel"><strong>'+t('Toplu çöz','Batch practice','Blockweise üben')+' · '+(start+1)+'–'+(start+list.length)+' / '+pool.length+'</strong><span id="batchCount">'+count+' / '+list.length+' '+t('cevaplandı','answered','beantwortet')+'</span></div>'+
      (result?'<div class="citizen-result"><h2>'+t('Sonuç','Result','Ergebnis')+'</h2><strong>'+result.correct+' / '+list.length+'</strong><p>'+t('Doğru / toplam','Correct / total','Richtig / Gesamt')+'</p></div>':'')+
      list.map((q,n)=>{const selected=batchDraft[key(q)],rec=result?{selected,correct:selected===solutionIndex(q)}:null;return '<section class="citizen-question" data-batch="'+n+'"><div class="citizen-question-head"><span class="citizen-pill">'+t('Soru','Question','Frage')+' '+escapeHtml(q.num)+'</span><button class="citizen-fav" data-batch-fav="'+n+'" aria-label="'+t('Favori','Favorite','Favorit')+'" type="button">'+(isFav(q)?'★':'☆')+'</button></div>'+renderImage(q)+'<p class="citizen-de" lang="de">'+escapeHtml(q.question)+'</p>'+(showTranslations&&(q.tr||{}).question?'<p class="citizen-tr" lang="tr">'+escapeHtml(q.tr.question)+'</p>':'')+'<div class="citizen-answers">'+q.answers.map((_,i)=>result?answerButton(q,i,rec):selectButton(q,i,selected)).join('')+'</div>'+explanation(q,rec)+'</section>';}).join('')+
      '<div class="citizen-nav"><button class="btn btn-secondary" id="batchPrev" '+(start===0?'disabled':'')+'>'+t('Önceki grup','Previous group','Vorheriger Block')+'</button>'+(!result?'<button class="btn btn-primary" id="batchFinish" '+(!count?'disabled':'')+'>'+t('Grubu değerlendir','Check answers','Auswerten')+'</button>':'<button class="btn btn-secondary" id="batchRetry">'+t('Tekrar çöz','Retry','Erneut üben')+'</button>')+'<button class="btn btn-primary" id="batchNext" '+(start+list.length>=pool.length?'disabled':'')+'>'+t('Sonraki grup','Next group','Nächster Block')+'</button></div>';
    host.querySelectorAll('[data-batch]').forEach(card=>{const q=list[Number(card.dataset.batch)];card.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{batchDraft[key(q)]=Number(b.dataset.pick);saveDraft();card.querySelectorAll('[data-pick]').forEach(x=>{const yes=x===b;x.classList.toggle('is-selected',yes);x.setAttribute('aria-pressed',yes);});el('batchCount').textContent=list.filter(x=>Number.isInteger(batchDraft[key(x)])).length+' / '+list.length+' '+t('cevaplandı','answered','beantwortet');el('batchFinish').disabled=false;});});
    host.querySelectorAll('[data-batch-fav]').forEach(b=>b.onclick=()=>{const q=list[Number(b.dataset.batchFav)];storePatch(s=>{s.favorites=s.favorites||{};if(s.favorites[key(q)])delete s.favorites[key(q)];else s.favorites[key(q)]=true;});b.textContent=isFav(q)?'★':'☆';});
    if(el('batchFinish'))el('batchFinish').onclick=()=>{const answered=list.filter(q=>Number.isInteger(batchDraft[key(q)]));if(answered.length<list.length&&!confirm(t('Boş sorular var. Yine de değerlendirilsin mi?','Some questions are unanswered. Submit anyway?','Einige Fragen sind offen. Trotzdem auswerten?')))return;storePatch(s=>{s.answers=s.answers||{};answered.forEach(q=>{const selected=batchDraft[key(q)];s.answers[key(q)]={selected,correct:selected===solutionIndex(q),at:Date.now()};});});batchResult={correct:answered.filter(q=>batchDraft[key(q)]===solutionIndex(q)).length};renderStats();renderBatch();scrollCard();};
    if(el('batchRetry'))el('batchRetry').onclick=()=>{list.forEach(q=>delete batchDraft[key(q)]);saveDraft();batchResult=null;renderBatch();scrollCard();};
    el('batchPrev').onclick=()=>{index=start-batchSize;batchResult=null;renderBatch();scrollCard();};
    el('batchNext').onclick=()=>{index=start+batchSize;batchResult=null;renderBatch();scrollCard();};
  }
  function bindView(){
    const panel=document.querySelector('.citizen-tabs');
    const controls=document.createElement('div');controls.className='citizen-view-controls';
    controls.innerHTML='<label for="citizenView">'+t('Çözüm biçimi','Answer layout','Übungsansicht')+'</label><select id="citizenView"><option value="single">'+t('Tek tek çöz','One at a time','Einzelfragen')+'</option><option value="batch">'+t('Toplu çöz','Batch practice','Blockweise üben')+'</option></select><label for="citizenBatchSize">'+t('Grup büyüklüğü','Group size','Blockgröße')+'</label><select id="citizenBatchSize" disabled>'+[10,20,33,50,310].map(n=>'<option value="'+n+'">'+(n===310?t('Tümü','All','Alle'):n)+'</option>').join('')+'</select><button class="citizen-tab" id="strictExam" type="button">'+t('Gerçek sınav simülasyonu','Real exam simulation','Realistische Prüfungssimulation')+'</button>';
    controls.innerHTML+='<label class="citizen-translation-control" for="citizenShowTranslations"><input type="checkbox" id="citizenShowTranslations">'+t('Türkçe çevirileri göster','Show Turkish translations','Türkische Übersetzungen anzeigen')+'</label>';
    panel.after(controls);
    const saved=loadStore();view=saved.view==='batch'?'batch':'single';batchSize=[10,20,33,50,310].includes(saved.batchSize)?saved.batchSize:10;
    showTranslations=saved.showTranslations!==false;
    el('citizenShowTranslations').checked=showTranslations;
    el('citizenShowTranslations').onchange=()=>setTranslationPreference(el('citizenShowTranslations').checked);
    el('citizenView').value=view;el('citizenBatchSize').value=batchSize;el('citizenBatchSize').disabled=view!=='batch';
    el('citizenView').onchange=()=>{view=el('citizenView').value;el('citizenBatchSize').disabled=view!=='batch';storePatch(s=>s.view=view);batchResult=null;if(mode!=='exam')renderQuestion();};
    el('citizenBatchSize').onchange=()=>{batchSize=Number(el('citizenBatchSize').value);storePatch(s=>s.batchSize=batchSize);index=0;batchResult=null;if(mode!=='exam')renderQuestion();};
    el('strictExam').onclick=()=>startExam(true);
    restoreDraft();
  }


  function setTranslationPreference(value){
    if(mode==='exam'&&exam&&exam.strict&&!exam.finished)return;
    showTranslations=!!value;
    storePatch(s=>s.showTranslations=showTranslations);
    renderQuestion();
  }

  const el=id=>document.getElementById(id);
  const safe=v=>String(v==null?'':v);
  const escapeHtml=s=>safe(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function loadStore(){try{return JSON.parse(localStorage.getItem(STORE)||'{}');}catch(_){return {};}}
  function saveStore(s){try{localStorage.setItem(STORE,JSON.stringify(s));}catch(_){}}
  function storePatch(fn){const s=loadStore();fn(s);saveStore(s);return s;}

  function normalize(raw){
    const list=Array.isArray(raw)?raw:(raw.questions||[]);
    return list.map(q=>{
      if(Array.isArray(q.answers))return q;
      // Critical quality rule: the upstream fallback may contain AI-generated Turkish.
      // Never expose that text. Fallback questions remain German-only until reviewed data loads.
      return {num:safe(q.num).trim(),id:q.id||'',question:q.question||'',answers:[q.a||'',q.b||'',q.c||'',q.d||''],solution:safe(q.solution).trim().toLowerCase(),image:q.image||'',context:q.context||'',category:q.category||'General',tr:{question:'',answers:['','','',''],context:'',reviewed:false,source:'Türkçe çeviri henüz editör kontrolünde'}};
    }).filter(q=>q.question&&q.answers&&q.answers.length===4);
  }

  async function fetchData(){
    let res;
    try{res=await fetch(LOCAL_DATA,{cache:'no-store'});if(res.ok)return normalize(await res.json());}catch(_){ }
    res=await fetch(FALLBACK_DATA,{cache:'no-store'});
    if(!res.ok)throw new Error('Soru verileri yüklenemedi.');
    return normalize(await res.json());
  }

  function stateCode(){return (el('citizenState')&&el('citizenState').value)||'nw';}
  function splitData(){
    general=data.filter(q=>/^\d+$/.test(q.num)&&Number(q.num)<=300).sort((a,b)=>Number(a.num)-Number(b.num));
    const code=stateCode().toUpperCase()+'-';
    state=data.filter(q=>q.num.toUpperCase().startsWith(code)).sort((a,b)=>Number(a.num.split('-')[1])-Number(b.num.split('-')[1]));
  }
  function key(q){return q.id||q.num+'|'+q.question.slice(0,30);}
  function solutionIndex(q){
    const s=safe(q.solution).toLowerCase();
    if(LETTERS.includes(s))return LETTERS.indexOf(s);
    if(/^[0-3]$/.test(s))return Number(s);
    if(/^[1-4]$/.test(s))return Number(s)-1;
    const text=q.answers.findIndex(a=>a.trim().toLowerCase()===s.trim().toLowerCase());
    return text>=0?text:0;
  }
  function answerRecord(q){return (loadStore().answers||{})[key(q)]||null;}
  function isFav(q){return !!((loadStore().favorites||{})[key(q)]);}
  function isWrong(q){const r=answerRecord(q);return !!(r&&!r.correct);}
  function isCorrect(q){const r=answerRecord(q);return !!(r&&r.correct);}
  function categoryLabel(q){return CATEGORY_TR[q.category]||q.category||'';}

  function choosePool(){
    splitData();
    if(mode==='wrong')pool=[...general,...state].filter(isWrong);
    else if(mode==='favorites')pool=[...general,...state].filter(isFav);
    else if(mode==='state')pool=[...state];
    else pool=[...general,...state];
    const filter=el('citizenFilter')?el('citizenFilter').value:'all';
    if(filter==='general')pool=pool.filter(q=>/^\d+$/.test(q.num));
    if(filter==='state')pool=pool.filter(q=>!/^\d+$/.test(q.num));
    const search=(el('citizenSearch')?el('citizenSearch').value:'').trim().toLocaleLowerCase('tr');
    if(search)pool=pool.filter(q=>(q.num+' '+q.question+' '+((q.tr||{}).question||'')).toLocaleLowerCase('tr').includes(search));
    index=Math.max(0,Math.min(index,pool.length-1));
    renderStats();renderQuestion();
  }

  function renderStats(){
    const all=[...general,...state];
    const answered=all.filter(q=>answerRecord(q)).length;
    const correct=all.filter(isCorrect).length;
    const wrong=all.filter(isWrong).length;
    el('citizenAnswered').textContent=answered;
    el('citizenCorrect').textContent=correct;
    el('citizenWrong').textContent=wrong;
    el('citizenTotal').textContent=general.length+' + '+state.length;
    const pct=all.length?Math.round(answered/all.length*100):0;
    el('citizenProgressFill').style.width=pct+'%';
    el('citizenProgressText').textContent='%'+pct+' tamamlandı';
    el('citizenDataCount').textContent=general.length+' genel + '+state.length+' '+STATES[stateCode()]+' sorusu';
  }

  function renderImage(q){
    const src=safe(q.image).trim();
    if(!src)return '';
    if(src.startsWith('http')||src.startsWith('data:image/'))return '<img class="citizen-image" src="'+escapeHtml(src)+'" alt="Soru görseli" loading="lazy">';
    return '';
  }

  function answerButton(q,i,rec){
    const correct=solutionIndex(q);
    let cls='citizen-answer';
    if(rec&&i===correct)cls+=' is-correct';
    if(rec&&i===rec.selected&&i!==correct)cls+=' is-wrong';
    const tr=showTranslations?((q.tr||{}).answers||[])[i]||'':'';
    return '<button type="button" class="'+cls+'" data-answer="'+i+'" '+(rec?'disabled':'')+'><span class="citizen-answer-letter">'+LETTERS[i].toUpperCase()+'</span><span><span class="citizen-answer-de">'+escapeHtml(q.answers[i])+'</span>'+(tr?'<span class="citizen-answer-tr">'+escapeHtml(tr)+'</span>':'')+'</span></button>';
  }

  function richExplanation(text){
    const value=safe(text).trim();
    if(!value)return '';
    const marker='Sınav ipucu:';
    const at=value.indexOf(marker);
    if(at<0)return '<p class="citizen-explanation-text">'+escapeHtml(value)+'</p>';
    const main=value.slice(0,at).trim();
    const tip=value.slice(at+marker.length).trim();
    return (main?'<p class="citizen-explanation-text">'+escapeHtml(main)+'</p>':'')+(tip?'<div class="citizen-study-tip"><strong>Sınav ipucu</strong><span>'+escapeHtml(tip)+'</span></div>':'');
  }

  function explanation(q,rec){
    if(!rec)return '';
    const correct=solutionIndex(q);
    const tr=showTranslations?((q.tr||{}).answers||[])[correct]||'':'';
    const trContext=((q.tr||{}).context||'').trim();
    const deContext=(q.context||'').trim();
    const reviewed=!!((q.tr||{}).reviewed);
    return '<div class="citizen-explanation">'+
      '<div class="citizen-correct-head"><span class="citizen-correct-icon">✓</span><div><strong>'+(rec.correct?'Doğru cevap':'Doğru seçenek: '+LETTERS[correct].toUpperCase())+'</strong><div class="citizen-correct-answer" lang="de">'+escapeHtml(q.answers[correct])+'</div>'+(tr?'<div class="citizen-correct-tr" lang="tr">'+escapeHtml(tr)+'</div>':'')+'</div></div>'+
      (trContext?'<div class="citizen-learning"><h3>Neden doğru?</h3>'+richExplanation(trContext)+'</div>':'')+
      (deContext?'<details><summary>Almanca kaynak açıklamasını göster</summary><p>'+escapeHtml(deContext)+'</p></details>':'')+
      '<div class="citizen-explanation-meta">'+(reviewed?'<span class="citizen-reviewed">Editör kontrollü Türkçe</span>':'<span>Türkçe henüz editör kontrolünde</span>')+'<small>Resmî BAMF çevirisi değildir.</small></div></div>';
  }

  function questionLabel(q){return /^\d+$/.test(q.num)?'Genel soru':'Eyalet · '+STATES[stateCode()];}

  function renderQuestion(){
    const host=el('citizenQuestionHost');
    if(!host)return;
    if(mode==='exam'){renderExam();return;}
    if(!pool.length){host.innerHTML='<div class="citizen-empty"><strong>Bu görünümde soru yok.</strong><p>Filtreyi değiştirin veya diğer sorulara dönün.</p></div>';return;}
    if(view==='batch'){renderBatch();return;}
    const q=pool[index],rec=answerRecord(q),trq=showTranslations?((q.tr||{}).question||'').trim():'';
    const trPending=showTranslations&&!trq?'<div class="citizen-translation-pending">Bu sorunun Türkçe çevirisi editör kontrolünden geçiyor. Yanlış çeviri göstermemek için geçici olarak yalnız Almanca metin gösteriliyor.</div>':'';
    const nextDisabled=(index===pool.length-1||!rec)?'disabled':'';
    host.innerHTML='<section class="citizen-question"><div class="citizen-question-head"><div class="citizen-kicker"><span class="citizen-pill">Soru '+escapeHtml(q.num)+'</span><span class="citizen-pill">'+escapeHtml(questionLabel(q))+'</span>'+(q.category?'<span class="citizen-pill">'+escapeHtml(categoryLabel(q))+'</span>':'')+'</div><button class="citizen-fav" id="citizenFav" type="button" aria-label="Favoriye ekle">'+(isFav(q)?'★':'☆')+'</button></div>'+renderImage(q)+'<p class="citizen-de" lang="de">'+escapeHtml(q.question)+'</p>'+(trq?'<p class="citizen-tr" lang="tr">'+escapeHtml(trq)+'</p>':trPending)+'<div class="citizen-answers">'+q.answers.map((_,i)=>answerButton(q,i,rec)).join('')+'</div>'+explanation(q,rec)+'<div class="citizen-nav"><div class="citizen-nav-group"><button class="btn btn-secondary" type="button" id="citizenPrev" '+(index===0?'disabled':'')+'>← Önceki</button><button class="btn btn-primary" type="button" id="citizenNext" '+nextDisabled+'>Sonraki →</button></div><div class="citizen-jump"><span>'+(index+1)+' / '+pool.length+'</span><input id="citizenJumpInput" type="number" min="1" max="'+pool.length+'" placeholder="Soru"><button class="btn btn-secondary" id="citizenJump" type="button">Git</button></div></div></section>';
    host.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>submitAnswer(q,Number(b.dataset.answer)));
    el('citizenFav').onclick=()=>toggleFav(q);
    el('citizenPrev').onclick=()=>{if(index>0){index--;renderQuestion();scrollCard();}};
    el('citizenNext').onclick=()=>{if(answerRecord(q)&&index<pool.length-1){index++;renderQuestion();scrollCard();}};
    el('citizenJump').onclick=()=>{const n=Math.max(1,Math.min(pool.length,Number(el('citizenJumpInput').value)||1));index=n-1;renderQuestion();scrollCard();};
  }

  function submitAnswer(q,selected){
    const correct=selected===solutionIndex(q);
    storePatch(s=>{s.answers=s.answers||{};s.answers[key(q)]={selected,correct,at:Date.now()};});
    if(typeof window.gtag==='function')window.gtag('event','citizenship_question_answer',{question_num:q.num,correct:correct,state:stateCode()});
    renderStats();renderQuestion();
  }
  function toggleFav(q){storePatch(s=>{s.favorites=s.favorites||{};if(s.favorites[key(q)])delete s.favorites[key(q)];else s.favorites[key(q)]=true;});renderQuestion();}
  function scrollCard(){const h=el('citizenQuestionHost');if(h)h.scrollIntoView({behavior:'smooth',block:'start'});}

  function shuffle(arr){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  function startExam(strict=false){
    if(exam&&!exam.finished&&!confirm(t('Mevcut sınav sona erecek. Devam edilsin mi?','End the current exam and start again?','Aktuelle Prüfung beenden und neu starten?')))return;
    splitData();
    if(general.length<30||state.length<3){alert('Deneme sınavı için soru verileri henüz tam yüklenmedi.');return;}
    mode='exam';
    if(!strict)storePatch(s=>delete s.strictExam);
    exam={strict, state:stateCode(), questions:shuffle([...shuffle(general).slice(0,30),...shuffle(state).slice(0,3)]),index:0,answers:{},started:Date.now(),ends:Date.now()+60*60*1000,finished:false};
    setActiveTab('exam');saveExam();startTimer();renderQuestion();scrollCard();
    if(typeof window.gtag==='function')window.gtag('event','citizenship_exam_start',{state:stateCode()});
  }
  function saveExam(){if(exam&&exam.strict){storePatch(s=>{s.strictExam={state:exam.state,keys:exam.questions.map(key),index:exam.index,answers:exam.answers,started:exam.started,ends:exam.ends,finished:exam.finished,correct:exam.correct,passed:exam.passed};});}}
  function startTimer(){clearInterval(timerId);timerId=setInterval(()=>{if(!exam||exam.finished)return;const left=Math.max(0,exam.ends-Date.now());const t=el('citizenTimer');if(t)t.textContent=formatTime(left);if(left<=0)finishExam();},1000);}
  function formatTime(ms){const sec=Math.ceil(ms/1000),m=Math.floor(sec/60),s=sec%60;return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');}
  function renderExam(){
    const host=el('citizenQuestionHost');if(!exam){startExam();return;}if(exam.finished){renderExamResult();return;}
    if(exam.strict){renderStrictExam();return;}
    const q=exam.questions[exam.index],selected=exam.answers[exam.index];
    host.innerHTML='<div class="citizen-exam-banner"><div><strong>Gerçek sınav provası</strong><div>33 soru · 30 genel + 3 '+escapeHtml(STATES[stateCode()])+' · Geçme: 17 doğru</div></div><div class="citizen-timer" id="citizenTimer">'+formatTime(exam.ends-Date.now())+'</div></div><section class="citizen-question"><div class="citizen-question-head"><div class="citizen-kicker"><span class="citizen-pill">Soru '+(exam.index+1)+' / 33</span><span class="citizen-pill">'+escapeHtml(questionLabel(q))+'</span></div></div>'+renderImage(q)+'<p class="citizen-de" lang="de">'+escapeHtml(q.question)+'</p>'+(showTranslations&&(q.tr||{}).question?'<p class="citizen-tr" lang="tr">'+escapeHtml(q.tr.question)+'</p>':'')+'<div class="citizen-answers">'+q.answers.map((a,i)=>'<button type="button" class="citizen-answer '+(selected===i?'is-selected':'')+'" data-exam-answer="'+i+'"><span class="citizen-answer-letter">'+LETTERS[i].toUpperCase()+'</span><span><span class="citizen-answer-de">'+escapeHtml(a)+'</span>'+(showTranslations&&((q.tr||{}).answers||[])[i]?'<span class="citizen-answer-tr">'+escapeHtml(q.tr.answers[i])+'</span>':'')+'</span></button>').join('')+'</div><div class="citizen-nav"><div class="citizen-nav-group"><button class="btn btn-secondary" id="examPrev" type="button" '+(exam.index===0?'disabled':'')+'>← Önceki</button>'+(exam.index===32?'<button class="btn btn-primary" id="examFinish" type="button">Sınavı bitir</button>':'<button class="btn btn-primary" id="examNext" type="button">Sonraki →</button>')+'</div><span>'+Object.keys(exam.answers).length+' / 33 cevaplandı</span></div></section>';
    host.querySelectorAll('[data-exam-answer]').forEach(b=>b.onclick=()=>{exam.answers[exam.index]=Number(b.dataset.examAnswer);renderExam();});
    if(el('examPrev'))el('examPrev').onclick=()=>{exam.index--;renderExam();};
    if(el('examNext'))el('examNext').onclick=()=>{exam.index++;renderExam();};
    if(el('examFinish'))el('examFinish').onclick=finishExam;
  }
  function renderStrictExam(){
    const host=el('citizenQuestionHost'),q=exam.questions[exam.index];
    if(Date.now()>=exam.ends){finishExam();return;}
    saveExam();
    host.innerHTML='<div class="citizen-exam-banner citizen-sticky"><div><strong>'+t('Gerçek sınav simülasyonu','Real exam simulation','Prüfungssimulation')+'</strong><div>33 Fragen · 30 + 3 · '+escapeHtml(STATES[exam.state])+'</div></div><div class="citizen-timer" id="citizenTimer">'+formatTime(exam.ends-Date.now())+'</div></div><div class="citizen-exam-grid">'+exam.questions.map((_,i)=>'<button type="button" data-exam-jump="'+i+'" class="citizen-tab '+(exam.index===i?'is-active':'')+' '+(Number.isInteger(exam.answers[i])?'is-answered':'')+'" aria-label="Frage '+(i+1)+'">'+(i+1)+(Number.isInteger(exam.answers[i])?' ✓':'')+'</button>').join('')+'</div><section class="citizen-question" data-no-i18n><span class="citizen-pill">Frage '+(exam.index+1)+' / 33</span>'+renderImage(q)+'<p class="citizen-de" lang="de">'+escapeHtml(q.question)+'</p><div class="citizen-answers">'+q.answers.map((_,i)=>selectButton(q,i,exam.answers[exam.index],true)).join('')+'</div><div class="citizen-nav"><button class="btn btn-secondary" id="strictPrev" '+(exam.index===0?'disabled':'')+'>← Zurück</button><span>'+Object.keys(exam.answers).length+' / 33 beantwortet</span><button class="btn btn-primary" id="strictNext" '+(exam.index===32?'disabled':'')+'>Weiter →</button></div></section><button class="btn btn-primary" id="strictFinish">Prüfung abgeben</button>';
    host.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{if(Date.now()>=exam.ends){finishExam();return;}exam.answers[exam.index]=Number(b.dataset.pick);renderStrictExam();});
    host.querySelectorAll('[data-exam-jump]').forEach(b=>b.onclick=()=>{exam.index=Number(b.dataset.examJump);renderStrictExam();});
    el('strictPrev').onclick=()=>{exam.index--;renderStrictExam();};el('strictNext').onclick=()=>{exam.index++;renderStrictExam();};
    el('strictFinish').onclick=()=>{if(confirm('Prüfung endgültig abgeben? Noch offene Fragen werden als falsch gewertet.'))finishExam();};
  }
  function finishExam(){if(!exam||exam.finished)return;exam.finished=true;clearInterval(timerId);let correct=0;exam.questions.forEach((q,i)=>{if(exam.answers[i]===solutionIndex(q))correct++;});exam.correct=correct;exam.passed=correct>=17;saveExam();if(typeof window.gtag==='function')window.gtag('event','citizenship_exam_finish',{state:stateCode(),correct,passed:exam.passed});renderExamResult();}
  function renderExamResult(){
    el('citizenShowTranslations').disabled=false;
    if(exam.strict){
      const answered=Object.keys(exam.answers).length;
      el('citizenQuestionHost').innerHTML='<div class="citizen-result '+(exam.passed?'pass':'fail')+'"><h2>'+ (exam.passed?t('Başarılı','Passed','Bestanden'):t('Başarısız','Not passed','Nicht bestanden'))+'</h2><strong>'+exam.correct+' / 33</strong><p>Einbürgerungstest: 17 / 33 · '+t('Yanlış','Wrong','Falsch')+': '+(answered-exam.correct)+' · '+t('Boş','Unanswered','Offen')+': '+(33-answered)+'</p><button class="btn btn-primary" id="strictAgain">'+t('Yeni sınav','New exam','Neue Prüfung')+'</button></div>'+exam.questions.map((q,i)=>{const rec={selected:exam.answers[i],correct:exam.answers[i]===solutionIndex(q)};return '<section class="citizen-question"><span class="citizen-pill">Frage '+(i+1)+' · '+(rec.correct?'✓':'✗')+'</span>'+renderImage(q)+'<p class="citizen-de">'+escapeHtml(q.question)+'</p><div class="citizen-answers">'+q.answers.map((_,j)=>answerButton(q,j,rec)).join('')+'</div>'+explanation(q,rec)+'</section>';}).join('');
      el('strictAgain').onclick=()=>startExam(true);scrollCard();return;
    }
    const missed=exam.questions.map((q,i)=>({q,i,ok:exam.answers[i]===solutionIndex(q)})).filter(x=>!x.ok);
    el('citizenQuestionHost').innerHTML='<div class="citizen-result '+(exam.passed?'pass':'fail')+'"><h2>'+(exam.passed?'Deneme sınavını geçtiniz':'Biraz daha çalışma gerekiyor')+'</h2><strong>'+exam.correct+' / 33</strong><p>Resmî Einbürgerungstest için geçme eşiği 17 doğru cevaptır.</p><button class="btn btn-primary" id="examAgain" type="button">Yeni deneme başlat</button><button class="btn btn-secondary" id="examReview" type="button">Yanlışları çalış</button></div>';
    el('examAgain').onclick=()=>startExam(false);
    el('examReview').onclick=()=>{missed.forEach(x=>storePatch(s=>{s.answers=s.answers||{};s.answers[key(x.q)]={selected:exam.answers[x.i]??-1,correct:false,at:Date.now()};}));mode='wrong';setActiveTab('wrong');restoreDraft();choosePool();};
  }

  function resetProgress(){
    const s=loadStore();
    const answered=Object.keys(s.answers||{}).length;
    if(!answered){alert('Henüz sıfırlanacak bir cevap geçmişi yok.');return;}
    if(!confirm('Cevap geçmişiniz, doğru/yanlış sayıları ve “Yanlışlarım” listesi sıfırlanacak. Favorileriniz ve eyalet seçiminiz korunacak. Devam edilsin mi?'))return;
    const keep={showTranslations:s.showTranslations!==false};
    if(s.state)keep.state=s.state;
    if(s.favorites&&Object.keys(s.favorites).length)keep.favorites=s.favorites;
    saveStore(keep);batchDraft={};batchResult=null;
    clearInterval(timerId);exam=null;mode='study';index=0;setActiveTab('study');choosePool();
    if(typeof window.gtag==='function')window.gtag('event','citizenship_progress_reset',{state:stateCode(),answered_before_reset:answered});
    alert('Çalışma ilerlemeniz sıfırlandı. Favorileriniz ve eyalet seçiminiz korundu.');
  }

  function setActiveTab(name){el('citizenShowTranslations').disabled=name==='exam'&&!!(exam&&exam.strict&&!exam.finished);['citizenState','citizenFilter','citizenSearch','citizenReset','citizenView','citizenBatchSize'].forEach(id=>{const control=el(id);if(control)control.disabled=name==='exam'||(id==='citizenBatchSize'&&view!=='batch');});if(el('strictExam'))el('strictExam').classList.toggle('is-active',name==='exam'&&!!(exam&&exam.strict));document.querySelectorAll('.citizen-tab[data-mode]').forEach(b=>b.classList.toggle('is-active',b.dataset.mode===name&&!(name==='exam'&&exam&&exam.strict)));}
  function bind(){
    el('citizenState').onchange=()=>{storePatch(s=>s.state=stateCode());index=0;if(mode==='exam'){clearInterval(timerId);exam=null;mode='study';setActiveTab('study');}restoreDraft();choosePool();};
    el('citizenFilter').onchange=()=>{index=0;batchResult=null;choosePool();};
    el('citizenSearch').oninput=()=>{index=0;batchResult=null;choosePool();};
    document.querySelectorAll('.citizen-tab[data-mode]').forEach(b=>b.onclick=()=>{const m=b.dataset.mode;if(m!=='exam'&&exam&&!exam.finished&&!confirm(t('Sınavdan çıkılsın mı?','Leave the exam?','Prüfung verlassen?')))return;if(m==='exam'){startExam();return;}clearInterval(timerId);exam=null;storePatch(s=>delete s.strictExam);mode=m;index=0;setActiveTab(m);restoreDraft();choosePool();});
    el('citizenReset').onclick=resetProgress;
  }

  async function init(){
    const host=el('citizenQuestionHost');if(!host)return;
    const s=loadStore();if(s.state&&STATES[s.state])el('citizenState').value=s.state;
    bindView();bind();
    try{data=await fetchData();splitData();const saved=loadStore().strictExam;if(saved&&!saved.finished&&STATES[saved.state]){const questions=saved.keys.map(k=>data.find(q=>key(q)===k));if(questions.length===33&&questions.every(Boolean)){el('citizenState').value=saved.state;exam={...saved,strict:true,questions};mode='exam';setActiveTab('exam');startTimer();}}choosePool();el('citizenLoading').hidden=true;el('citizenAppBody').hidden=false;}catch(err){el('citizenLoading').innerHTML='<strong>Soru verileri şu anda yüklenemedi.</strong><p>Sayfayı yenileyin veya <a href="https://oet.bamf.de/ords/oetut/f?p=514%3A1" target="_blank" rel="noopener">BAMF resmî soru kataloğunu açın</a>.</p>';}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();