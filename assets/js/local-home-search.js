(function(){
"use strict";
const rows=(...values)=>values;
const LIVE_HOME_SEARCH=[
 ['gunluk-almanca','learnType',rows('Almanya’da Günlük Almanca','Everyday German','Deutsch im Alltag'),'almanca günlük dinleme kurs doktor alışveriş randevu a1 a2 b1 deutsch german everyday',true],
 ['blue-card-uygunluk-kontrolu-2026','tool',rows('Blue Card uygunluk kontrolü','EU Blue Card eligibility','Blaue Karte EU prüfen'),'mavi kart oturum calisma vize work visa bluecard'],
 ['chancenkarte-puan-hesaplayici-2026','tool',rows('Chancenkarte puan hesabı','Opportunity Card points check','Chancenkarte-Punktecheck'),'fırsat kartı is bulma puan iş arama opportunity'],
 ['brutto-netto-hesaplayici-2026','tool',rows('Brüt–Net maaş hesaplayıcı','Gross-net salary calculator','Brutto-Netto-Gehaltsrechner'),'maas brutto netto vergi ücret salary steuer gehalt'],
 ['kindergeld','guide',rows('Kindergeld çocuk parası','Child benefit (Kindergeld)','Kindergeld'),'çocuk yardımı aile family child benefit'],
 ['kindergeld-hesaplayici-2026','tool',rows('Kindergeld hesaplayıcı','Kindergeld calculator','Kindergeld-Rechner'),'çocuk parası aile desteği child benefit'],
 ['wohngeld','guide',rows('Wohngeld kira yardımı','Housing allowance (Wohngeld)','Wohngeld'),'konut yardımı kira desteği rent miete'],
 ['nebenkosten-abrechnung-kontrolu','tool',rows('Nebenkosten hesap dökümü kontrolü','Service charge statement check','Nebenkostenabrechnung prüfen'),'ek gider kiracı faturası nachzahlung rent'],
 ['krankenkasse-degistirme','guide',rows('Krankenkasse değiştirme','Switch health insurers','Krankenkasse wechseln'),'sigorta sağlık aok tk barmer health'],
 ['familienversicherung','guide',rows('Familienversicherung aile sigortası','Family health insurance','Familienversicherung'),'aile sağlık gkv family health'],
 ['sigorta-secim-araci','tool',rows('Sigorta seçim aracı','Insurance selection tool','Versicherung auswählen'),'haftpflicht hausrat berufsunfaehigkeit insurance'],
 ['blue-card-suresiz-oturum','guide',rows('Blue Card – süresiz oturum','EU Blue Card to permanent residence','Blaue Karte EU zur Niederlassungserlaubnis'),'mavi kart niederlassungserlaubnis 21 27 ay permanent residence'],
 ['almanya-2026-resmi-esikler','guide',rows('Almanya 2026 resmî eşikleri','2026 official thresholds','Amtliche Grenzwerte 2026'),'resmi rakamlar kindergeld maaş official threshold'],
 ['araba-toplam-maliyet-hesaplayici','tool',rows('Araba toplam maliyet hesaplayıcı','Car total cost calculator','Autokostenrechner'),'oto maliyet kfz araç masraf car auto'],
 ['pusulamix','newsType',rows('PusulaMix','PusulaMix','PusulaMix'),'haber güncel news nachrichten dergi magazin quiz test pusulamix']
];

function init(){
 const form=document.getElementById("findForm");
 const input=document.getElementById("site-search");
 const panel=document.getElementById("searchResults");
 if(!form||!input||!panel)return;
 const lang=["tr","en","de"].includes(document.documentElement.lang)?document.documentElement.lang:"tr";
 const idx=["tr","en","de"].indexOf(lang);
 const prefix=lang==="tr"?"":"/"+lang;
 const labels=lang==="tr"?{none:"Eşleşen sonuç bulunamadı",type:"Rehber",tr:"Türkçe",open:"Aç"}:lang==="de"?{none:"Keine passenden Ergebnisse",type:"Ratgeber",tr:"Auf Türkisch",open:"Öffnen"}:{none:"No matching results",type:"Guide",tr:"In Turkish",open:"Open"};
 const fold=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ß/g,"ss").replace(/ı/g,"i");
 const entries=LIVE_HOME_SEARCH.map(([slug,type,titles,tags,onlyTR])=>({url:(onlyTR||slug==="pusulamix"&&lang==="en"?"":prefix)+"/"+slug+"/",title:titles[idx],tags,tr:lang!=="tr"&&(!!onlyTR||slug==="pusulamix"&&lang==="en"),type:({tr:{tool:"Araç",guide:"Rehber",learnType:"Öğrenme",newsType:"Haber"},en:{tool:"Tool",guide:"Guide",learnType:"Learning",newsType:"News"},de:{tool:"Rechner",guide:"Ratgeber",learnType:"Lernen",newsType:"Nachrichten"}})[lang][type]}));
 for(const a of document.querySelectorAll("main.ap-home-v53-main a[href^='/']")){
  const url=a.getAttribute("href");
  if(entries.some(e=>e.url===url)||url.includes("#"))continue;
  const heading=a.querySelector("h2,h3,h4,strong");
  const title=(heading?.textContent||a.textContent).replace(/\s+/g," ").trim();
  if(title)entries.push({url,title,tags:a.textContent,tr:a.hasAttribute("data-tr-only")});
 }
 const news=document.getElementById("ap-news-search");
 if(news)for(const item of JSON.parse(news.textContent)){entries.push({...item,tr:false});}
 const unique=[...new Map(entries.map(x=>[x.url,x])).values()];
 function render(){
  const query=fold(input.value).trim();
  panel.replaceChildren();
  if(!query){panel.classList.remove("visible");return;}
  const words=query.split(/\s+/).filter(Boolean);
  const found=unique.filter(e=>words.every(w=>fold(e.title+" "+(e.tags||"")).includes(w))).slice(0,9);
  if(!found.length){const p=document.createElement("p");p.className="ap-search-none";p.textContent=labels.none;panel.append(p);}
  for(const item of found){
    const a=document.createElement("a");a.href=item.url;a.className="result";
    const name=document.createElement("strong");name.textContent=item.title;
    const note=document.createElement("small");note.textContent=item.tr?labels.tr:(item.type||labels.type);
    a.append(name,note);panel.append(a);
  }
  panel.classList.add("visible");
 }
 form.addEventListener("submit",e=>{e.preventDefault();render();const target=panel.querySelector("a.result");if(target)location.assign(target.href);});
 input.addEventListener("input",render);
 input.addEventListener("focus",render);
 document.addEventListener("click",e=>{if(!form.contains(e.target))panel.classList.remove("visible");});
 document.addEventListener("keydown",e=>{if(e.key==="Escape")panel.classList.remove("visible");});
 document.querySelectorAll(".popular button").forEach(button=>button.addEventListener("click",()=>{input.value=button.dataset.term||button.textContent;input.focus();render();}));
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
