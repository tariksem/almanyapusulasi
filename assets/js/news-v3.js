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
let topic="all";
const select=document.createElement("select");select.setAttribute("aria-label",loc[1]);
for(const region of ["",...regions]){const opt=document.createElement("option");opt.value=region;opt.textContent=region||loc[0];select.append(opt);}
select.hidden=true;
function apply(){for(const c of cards)c.hidden=(topic!=="all"&&c.dataset.topic!==topic)||(topic==="local"&&select.value&&c.dataset.region!==select.value);select.hidden=topic!=="local";}
select.addEventListener("change",apply);
keys.forEach((key,i)=>{const b=document.createElement("button");b.type="button";b.textContent=labels[i]||key;b.setAttribute("aria-pressed",String(i===0));b.addEventListener("click",()=>{for(const x of nav.querySelectorAll("button"))x.setAttribute("aria-pressed",String(x===b));topic=key;if(key!=="local")select.value="";apply();});nav.append(b);});nav.append(select);
})();