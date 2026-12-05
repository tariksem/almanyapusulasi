/** Progressive-only enhancement; no fetch, no third-party code or network writes.
 * Static navigation, headlines, article text and quiz questions are native HTML.
 */
'use strict';
(()=>{
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const tr=document.documentElement.lang==='tr',t=(a,b)=>tr?a:b;
  document.documentElement.classList.add('pm-enhanced');
  $$('[data-enhanced]').forEach(x=>x.hidden=false);
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('pusulamix-static-v31-'+key))??fallback;}catch{return fallback;}};
  const write=(key,value)=>{try{localStorage.setItem('pusulamix-static-v31-'+key,JSON.stringify(value));}catch{/* storage unavailable */}};
  const savedSet=()=>{const v=read('saved',[]);return new Set(Array.isArray(v)?v.filter(x=>typeof x==='string'):[]);};
  function showSaved(){
    const saved=savedSet();
    $$('[data-save]').forEach(b=>{const on=saved.has(b.dataset.save);b.setAttribute('aria-pressed',String(on));b.textContent=on?t('Kaydedildi','Gemerkt'):t('Daha sonra oku','Später lesen');});
    const area=$('[data-utility="saved"]');if(area){area.hidden=false;const cards=$$('[data-card]',area);cards.forEach(c=>c.hidden=!saved.has(c.dataset.story));const count=cards.filter(c=>!c.hidden).length;$('[data-count]',area).textContent=t(count+' kaydedilen içerik',count+' gemerkte Beiträge');const empty=$('[data-saved-empty]');if(empty)empty.hidden=count!==0;}
  }
  $$('[data-save]').forEach(b=>b.addEventListener('click',()=>{const s=savedSet(),id=b.dataset.save;s.has(id)?s.delete(id):s.add(id);write('saved',[...s]);showSaved();}));
  showSaved();
  const search=$('[data-search]'),filters=$$('[data-filter]'),sort=$('[data-sort]'),editorialCards=$$('[data-card]');
  function filterCards(){
    const q=(search?.value??'').trim().toLocaleLowerCase(tr?'tr':'de');
    const cards=$$('[data-card]');
    for(const c of cards)c.hidden=!(filters.every(f=>!f.value||c.dataset[f.dataset.filter]===f.value)&&(!q||c.textContent.toLocaleLowerCase(tr?'tr':'de').includes(q)));
    if(sort&&cards.length){const ordered=sort.value==='alpha'?[...editorialCards].sort((a,b)=>$('h3',a).textContent.localeCompare($('h3',b).textContent,tr?'tr':'de')):editorialCards;ordered.forEach(c=>c.parentElement.append(c));}
    const n=cards.filter(c=>!c.hidden).length,count=$('[data-count]');if(count)count.textContent=t(n+' örnek içerik',n+' Beispielbeiträge');
  }
  search?.addEventListener('input',filterCards);filters.forEach(f=>f.addEventListener('change',filterCards));sort?.addEventListener('change',filterCards);$('[data-reset-filters]')?.addEventListener('click',()=>{filters.forEach(f=>f.value='');if(sort)sort.value='editorial';filterCards();});
  // Main category only. Native anchors stay in the document; without JS all
  // latest articles remain readable. The slider is independent of grid filters.
  for(const slider of $$('[data-category-slider]')){
    const slides=$$('[data-slider-slide]',slider),dots=$$('[data-slider-go]',slider);
    if(slides.length<2)continue;
    const stage=$('[data-slider-stage]',slider),count=$('[data-slider-count]',slider),pause=$('[data-slider-pause]',slider);
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    let index=0,playing=!reduced.matches,hover=false,focus=false,touch=null,preference=reduced.matches;
    const setPlaying=value=>{playing=value;pause.dataset.playing=String(value);pause.setAttribute('aria-label',value?t('Otomatik geçişi duraklat','Automatischen Wechsel pausieren'):t('Otomatik geçişi başlat','Automatischen Wechsel starten'));pause.setAttribute('aria-pressed',String(!value));};
    const show=(i,manual=false)=>{
      index=(i+slides.length)%slides.length;
      slides.forEach((s,n)=>s.hidden=n!==index);
      dots.forEach((d,n)=>{if(n===index)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current');});
      count.setAttribute('aria-live',manual?'polite':'off');count.textContent=(index+1)+' / '+slides.length;
    };
    const manual=i=>{
      const active=document.activeElement,wasLink=slides[index].contains(active);
      setPlaying(false);show(i,true);
      if(wasLink)slides[index].focus({preventScroll:true});
    };
    stage.classList.add('pm-slider-ready');setPlaying(playing);show(0);
    $('[data-slider-prev]',slider).addEventListener('click',()=>manual(index-1));
    $('[data-slider-next]',slider).addEventListener('click',()=>manual(index+1));
    dots.forEach((d,i)=>d.addEventListener('click',()=>manual(i)));
    pause.addEventListener('click',()=>setPlaying(!playing));
    slider.addEventListener('mouseenter',()=>hover=true);slider.addEventListener('mouseleave',()=>hover=false);
    slider.addEventListener('focusin',()=>focus=true);slider.addEventListener('focusout',e=>{if(!slider.contains(e.relatedTarget))focus=false;});
    slider.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();manual(index+(e.key==='ArrowRight'?1:-1));}});
    stage.addEventListener('touchstart',e=>{const p=e.changedTouches[0];touch=p?{x:p.clientX,y:p.clientY}:null;},{passive:true});
    stage.addEventListener('touchend',e=>{if(!touch)return;const p=e.changedTouches[0],dx=p.clientX-touch.x,dy=p.clientY-touch.y;touch=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)manual(index+(dx<0?1:-1));},{passive:true});
    stage.addEventListener('touchcancel',()=>touch=null,{passive:true});
    // Detached single-file preview routes must not keep timers alive.
    const timer=setInterval(()=>{
      if(!slider.isConnected){clearInterval(timer);return;}
      if(reduced.matches!==preference){preference=reduced.matches;if(preference)setPlaying(false);}
      if(playing&&!hover&&!focus&&!slider.hidden&&!document.hidden)show(index+1);
    },6000);
  }
  const quiz=$('[data-quiz]');if(!quiz)return;
  const key='quiz-'+quiz.dataset.quiz+'-'+quiz.dataset.revision;
  const questions=$$('[data-question]',quiz),start=$('[data-quiz-start]',quiz),result=$('[data-result]',quiz),cover=$('.quiz-cover',quiz);
  const preference=quiz.dataset.quizKind==='preference', choices=q=>$$('[data-answer]',q);
  function fresh(){return {started:false,index:0,answers:[]};}
  let state=read(key,fresh());
  if(!state||typeof state.started!=='boolean'||!Number.isInteger(state.index)||state.index<0||state.index>questions.length||!Array.isArray(state.answers)||state.answers.length<state.index||state.answers.length>Math.min(questions.length,state.index+1)||state.answers.some((id,i)=>!choices(questions[i]).some(b=>b.dataset.answer===id)))state=fresh();
  function draw(focus=false){
    cover.hidden=state.started;start.hidden=state.started;
    for(const [i,q] of questions.entries()){
      q.hidden=!state.started||state.index!==i;
      const selection=state.answers[i],answered=selection!==undefined,sol=$('[data-solution]',q),feedback=$('[data-feedback]',q),next=$('[data-next]',q);
      q.toggleAttribute('data-answered',answered);if(sol){sol.hidden=!answered;sol.open=answered;}
      for(const b of choices(q)){
        const selected=b.dataset.answer===selection,correct=sol?.dataset.correct===b.dataset.answer;
        b.disabled=answered||!state.started;b.classList.toggle('chosen',answered&&selected);
        b.classList.toggle('correct',answered&&!preference&&correct);b.classList.toggle('wrong',answered&&!preference&&selected&&!correct);
      }
      feedback.hidden=!answered;feedback.textContent=answered?(preference?t('Seçimin kaydedildi.','Deine Wahl ist gespeichert.'):selection===sol?.dataset.correct?t('Doğru cevap!','Richtig!'):t('Doğru cevabı aşağıda görebilirsin.','Die richtige Antwort siehst du unten.')):'';
      next.hidden=!answered;
    }
    result.hidden=!state.started||state.index!==questions.length;
    if(!result.hidden){const score=$('[data-score]',result);score.textContent=preference?t('Seçimlerin sana özel.','Deine Wahl gehört dir.'):state.answers.filter((id,i)=>id===$('[data-solution]',questions[i])?.dataset.correct).length+' / '+questions.length;if(focus)$('h2',result).focus();}
    else if(focus&&state.started)$('h2',questions[state.index])?.focus();
    write(key,state);
  }
  start.addEventListener('click',()=>{state.started=true;draw(true);});
  for(const [i,q] of questions.entries()){
    for(const b of choices(q))b.addEventListener('click',()=>{if(state.started&&state.index===i&&state.answers[i]===undefined){state.answers[i]=b.dataset.answer;draw();$('[data-next]',q).focus();}});
    $('[data-next]',q).addEventListener('click',()=>{if(state.index===i&&state.answers[i]!==undefined){state.index++;draw(true);}});
  }
  $('[data-restart]',result).addEventListener('click',()=>{state=fresh();draw();start.focus();});
  draw();
})();
