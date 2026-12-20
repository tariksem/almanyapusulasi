(()=>{'use strict';
const tr=document.documentElement.lang==='tr',motion=matchMedia('(prefers-reduced-motion: reduce)');
for(const el of document.querySelectorAll('[data-enhanced]'))el.hidden=false;
for(const el of document.querySelectorAll('[data-slider]')){
 const slides=[...el.querySelectorAll('[data-slide]')],dots=[...el.querySelectorAll('[data-slider-go]')],count=el.querySelector('[data-slider-count]'),pause=el.querySelector('[data-slider-pause]');
 if(slides.length<2)continue;
 let index=0,playing=!motion.matches,hover=false,focus=false,start=null;
 function toggle(){pause.textContent=playing?'Ⅱ':'▶';pause.setAttribute('aria-pressed',String(!playing));pause.setAttribute('aria-label',playing?(tr?'Otomatik geçişi duraklat':'Automatischen Wechsel pausieren'):(tr?'Otomatik geçişi başlat':'Automatischen Wechsel starten'))}
 function show(i,manual=false){slides.forEach(s=>{s.getAnimations?.().forEach(a=>{a.onfinish=null;a.cancel()});s.inert=false;s.classList.remove('pm-outgoing')});
 const previous=index;index=(i+slides.length)%slides.length;
 slides.forEach((s,n)=>{s.hidden=n!==index});
 if(previous!==index&&!motion.matches&&slides[index].animate){
  const old=slides[previous];
  old.hidden=false;old.inert=true;old.classList.add('pm-outgoing');
  const leaving=old.animate([{transform:'translateX(0)'},{transform:'translateX('+(i>previous?'-100%':'100%')+')'}],{duration:320,easing:'ease-out'});
  leaving.onfinish=()=>{if(index!==previous)old.hidden=true;old.classList.remove('pm-outgoing');old.inert=false};
  const offset=i>previous?'100%':'-100%';
  slides[index].animate([{transform:'translateX('+offset+')'},{transform:'translateX(0)'}],{duration:320,easing:'ease-out'});
 }
 dots.forEach((d,n)=>{if(n===index)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current')});count.setAttribute('aria-live',manual?'polite':'off');count.textContent=(index+1)+' / '+slides.length}
 function manual(i){playing=false;toggle();show(i,true)}
 el.querySelector('[data-slider-prev]').addEventListener('click',()=>manual(index-1));el.querySelector('[data-slider-next]').addEventListener('click',()=>manual(index+1));
 dots.forEach((d,i)=>d.addEventListener('click',()=>manual(i)));pause.addEventListener('click',()=>{playing=!playing;toggle()});
 el.addEventListener('mouseenter',()=>hover=true);el.addEventListener('mouseleave',()=>hover=false);
 el.addEventListener('focusin',()=>focus=true);el.addEventListener('focusout',e=>{if(!el.contains(e.relatedTarget))focus=false});
 el.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();manual(index+(e.key==='ArrowRight'?1:-1))}});
 el.addEventListener('touchstart',e=>{start=[e.changedTouches[0].clientX,e.changedTouches[0].clientY]},{passive:true});el.addEventListener('touchcancel',()=>start=null,{passive:true});
 el.addEventListener('touchend',e=>{if(!start)return;const x=e.changedTouches[0].clientX-start[0],y=e.changedTouches[0].clientY-start[1];start=null;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.3)manual(index+(x<0?1:-1))},{passive:true});
 motion.addEventListener?.('change',e=>{if(e.matches){playing=false;toggle()}});
 toggle();show(0);setInterval(()=>{if(playing&&!hover&&!focus&&!document.hidden)show(index+1)},6000);
}
const current=document.querySelector('.pm-nav [aria-current]');
if(current)current.parentElement.scrollLeft=Math.max(0,current.offsetLeft-current.parentElement.offsetLeft-16);
const search=document.querySelector('[data-filter-search]'),cards=[...document.querySelectorAll('[data-news-card]')],status=document.querySelector('[data-filter-status]');
const norm=x=>x.toLocaleLowerCase(tr?'tr':'de').normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/ı/g,'i');
if(search&&status){
 const choices=[...document.querySelectorAll('[data-choice]')];
 let active='all';
 function update(){
  const q=norm(search.value.trim());
  let n=0;
  for(const card of cards){
   card.hidden=(active!=='all'&&card.dataset.sectionKey!==active)||!norm(card.querySelector('.pm-card-copy').textContent).includes(q);
   if(!card.hidden)n++;
  }
  const filtered=active!=='all'||Boolean(q);
  document.body.classList.toggle('pm-filtering',filtered);
  status.hidden=!filtered;
  status.textContent=n?(tr?n+' sonuç':n+' Treffer'):(tr?'Sonuç bulunamadı. Aramayı değiştir veya Tümü’ne dön.':'Keine Treffer. Suche ändern oder Alle auswählen.');
  choices.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.choice===active)));
 }
 for(const button of choices)button.addEventListener('click',()=>{
  active=button.dataset.choice;
  if(active==='all')search.value='';
  update();
 });
 search.addEventListener('input',update);
 update();
}
})();