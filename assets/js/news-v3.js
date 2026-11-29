(()=>{"use strict";
const main=document.querySelector(".ap-news-v3");if(!main)return;
const lang=document.documentElement.lang.slice(0,2);
const labels={tr:["Tümü","Gündem","Göç","Ekonomi","Spor","Magazin & Kültür","Asayiş","Kahve Molası","Yerel","İyi Haberler","Tüketici","Bilim & Teknoloji"],en:["All","News","Migration","Economy","Sport","Culture & Entertainment","Crime","Coffee Break","Local","Good News","Consumer","Science & Tech"],de:["Alle","Aktuelles","Migration","Wirtschaft","Sport","Kultur & Unterhaltung","Polizei","Kaffeepause","Regional","Gute Nachrichten","Verbraucher","Wissenschaft & Technik"]}[lang]||[];
const keys=["all","general","migration","money","sport","culture","crime","coffee","local","good","consumer","tech"];
const nav=main.querySelector(".news-topic-strip");if(!nav)return;
nav.replaceChildren();const cards=[...main.querySelectorAll(".news-latest .news-card")];
for(const card of cards){const s=(card.querySelector(".news-tag")?.textContent||"").toLowerCase();card.dataset.topic=card.dataset.topic||(/spor|sport/.test(s)?"sport":/magazin|culture|kultur/.test(s)?"culture":/asayiş|crime|polizei/.test(s)?"crime":/kahve|coffee|kaffee/.test(s)?"coffee":/göç|migration|vatandaş|citizen|einbürger/.test(s)?"migration":/vergi|tax|steuer|gelir|income|wirtschaft|ekonomi|finanz|energy|enerji/.test(s)?"money":/yerel|local|regional/.test(s)?"local":"general");}
const regions=[...new Set(cards.filter(c=>c.dataset.topic==="local").map(c=>c.dataset.region).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"de"));
const loc={tr:["Tüm eyaletler","Eyalet"],en:["All states","State"],de:["Alle Bundesländer","Bundesland"]}[lang]||["All states","State"];
const slider=main.querySelector(".news-featured");
if(slider){
 const slides=[...slider.querySelectorAll(".news-slide")], dots=[...slider.querySelectorAll("[data-slider-go]")];
 const prev=slider.querySelector(".news-slider-prev"),next=slider.querySelector(".news-slider-next"),pause=slider.querySelector(".news-slider-pause"),controls=slider.querySelector(".news-slider-controls"),count=slider.querySelector(".news-slider-count"),stage=slider.querySelector(".news-slider-stage");
 if(slides.length>1){
  let index=0,playing=!window.matchMedia("(prefers-reduced-motion: reduce)").matches,hover=false,focused=false,touchX=null,touchY=null;
  const toggle=()=>{pause.textContent=playing?"Ⅱ":"▶";pause.dataset.playing=String(playing);pause.setAttribute("aria-label",playing?slider.dataset.sliderPause:slider.dataset.sliderPlay);};
  const show=(i,manual=false)=>{index=(i+slides.length)%slides.length;slides.forEach((slide,n)=>slide.hidden=n!==index);dots.forEach((dot,n)=>{if(n===index)dot.setAttribute("aria-current","true");else dot.removeAttribute("aria-current");});count.setAttribute("aria-live",manual?"polite":"off");count.textContent=slider.dataset.sliderLabel+" "+(index+1)+" / "+slides.length;};
  const manual=i=>{playing=false;toggle();show(i,true);};
  [prev,next,pause,controls,count].forEach(el=>el.hidden=false);
  toggle();show(0);
  prev.addEventListener("click",()=>manual(index-1));next.addEventListener("click",()=>manual(index+1));
  dots.forEach((dot,i)=>dot.addEventListener("click",()=>manual(i)));
  pause.addEventListener("click",()=>{playing=!playing;toggle();});
  slider.addEventListener("mouseenter",()=>hover=true);slider.addEventListener("mouseleave",()=>hover=false);
  slider.addEventListener("focusin",()=>focused=true);slider.addEventListener("focusout",e=>{if(!slider.contains(e.relatedTarget))focused=false;});
  slider.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();manual(index+(e.key==="ArrowRight"?1:-1));}});
  stage.addEventListener("touchstart",e=>{touchX=e.changedTouches[0].clientX;touchY=e.changedTouches[0].clientY;},{passive:true});
  stage.addEventListener("touchend",e=>{if(touchX===null)return;const dx=e.changedTouches[0].clientX-touchX,dy=e.changedTouches[0].clientY-touchY;touchX=touchY=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)manual(index+(dx<0?1:-1));},{passive:true});
  stage.addEventListener("touchcancel",()=>{touchX=touchY=null;},{passive:true});
  setInterval(()=>{if(playing&&!hover&&!focused&&!slider.hidden&&!document.hidden)show(index+1);},6000);
 }
}
let topic="all";
const searchLabels={tr:["Haberlerde ara","Sonuç bulunamadı"],en:["Search the news","No matching stories"],de:["Nachrichten suchen","Keine passenden Nachrichten"]}[lang]||["Search news","No matching stories"];
const search=document.createElement("input");search.type="search";search.className="news-v3-search";search.placeholder=searchLabels[0];search.setAttribute("aria-label",searchLabels[0]);
const empty=document.createElement("p");empty.setAttribute("role","status");empty.textContent=searchLabels[1];empty.hidden=true;
main.querySelector(".news-latest .news-grid").after(empty);
const normalize=s=>s.toLocaleLowerCase(lang).normalize("NFD").replace(/\p{Diacritic}/gu,"").replace(/ı/g,"i");
const sections=[...main.querySelectorAll(".v3-topic")];

const select=document.createElement("select");select.setAttribute("aria-label",loc[1]);
for(const region of ["",...regions]){const opt=document.createElement("option");opt.value=region;opt.textContent=region||loc[0];select.append(opt);}
select.hidden=true;
function apply(){
 const q=normalize(search.value.trim());let count=0;
 for(const c of cards){c.hidden=(topic!=="all"&&c.dataset.topic!==topic)||(topic==="local"&&select.value&&c.dataset.region!==select.value)||(q&&!normalize(c.textContent+" "+c.dataset.region).includes(q));if(!c.hidden)count++;}
 select.hidden=topic!=="local";empty.hidden=count>0;
 if(slider)slider.hidden=topic!=="all"||!!q;
 for(const section of sections)section.hidden=topic!=="all"||!!q;
}
search.addEventListener("input",apply);
select.addEventListener("change",apply);
keys.forEach((key,i)=>{const b=document.createElement("button");b.type="button";b.textContent=labels[i]||key;b.setAttribute("aria-pressed",String(i===0));b.addEventListener("click",()=>{for(const x of nav.querySelectorAll("button"))x.setAttribute("aria-pressed",String(x===b));topic=key;if(key!=="local")select.value="";apply();});nav.append(b);});(main.querySelector(".news-hero-actions")||nav).append(select,search);
})();