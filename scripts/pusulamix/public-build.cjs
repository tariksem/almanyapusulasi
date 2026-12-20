'use strict';
// Production discovery bridge. Only previously published legacy pages are surfaced.
// Legacy ingestion is isolated from D1-backed publication. Never emit private fixtures.
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const SITE='https://almanyapusulasi.de';
const categories=[
 ['gundem','Gündem','Aktuell','Almanya, Türkiye ve dünyadan gelişmeler','Nachrichten aus Deutschland, der Türkei und der Welt'],
 ['bizden','Bizden','Unsere Storys','Göç, topluluk ve iki kültür arasında yaşam','Migration, Gemeinschaft und Leben zwischen Kulturen'],
 ['magazin','Magazin','Magazin','Film, müzik, kültür ve tanınmış isimler','Film, Musik, Kultur und bekannte Persönlichkeiten'],
 ['hayat','Hayat & Keşfet','Leben & Entdecken','Günlük hayat, şehirler ve ilginç keşifler','Alltag, Städte und spannende Entdeckungen'],
 ['eglence','Eğlence','Spaß','Kahve molası, ilginç gelenekler ve spor','Kaffeepause, kuriose Bräuche und Sport'],
 ['testler','Testler','Quiz','Kendini dene, eğlen ve keşfet','Teste dein Wissen und entdecke Neues']
];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const https=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}};
const str=s=>typeof s==='string'&&s.trim().length>0;
const prefix=lang=>lang==='tr'?'':'/de';
const route=(lang,id)=>prefix(lang)+'/pusulamix/'+(id?(lang==='tr'?'kategori/':'rubrik/')+id+'/':'');
const newsPath=(lang,id)=>prefix(lang)+'/haberler/'+id+'/';
const lifePath=(lang,id='')=>prefix(lang)+'/almanyada-yasam/'+(id?id+'/':'');
const getCanonical=h=>h.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1];
function nodes(h){
 const found=[];
 for(const m of h.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
  try{const x=JSON.parse(m[1]);found.push(...(Array.isArray(x)?x:Array.isArray(x?.['@graph'])?x['@graph']:[x]));}catch{/* malformed data cannot qualify */}
 }
 return found;
}
function pairedNews({asOf,editorial,catalog,photos,read,exists}){
 const result=[];
 for(const [id,e] of Object.entries(editorial)){
  if(!slug.test(id)||e?.state!=='published'||!date(e.verifiedOn)||e.verifiedOn>asOf||!https(e.source))continue;
  if((e.reviewBy&&(!date(e.reviewBy)||e.reviewBy<asOf))||(e.expiresOn&&(!date(e.expiresOn)||e.expiresOn<asOf)))continue;
  const published=catalog[id]?.published;
  if(!date(published)||published>asOf)continue;
  const copies={};
  for(const lang of ['tr','de']){
   const href=newsPath(lang,id),html=read(href.slice(1)+'index.html');
   if(!html||getCanonical(html)!==SITE+href||/<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*(?:noindex|none)/i.test(html))break;
   const articles=nodes(html).filter(n=>n?.['@type']==='NewsArticle');
   if(articles.length!==1)break;
   const a=articles[0];
   if(typeof a.datePublished!=='string'||a.datePublished.slice(0,10)!==published||!str(a.headline)||!str(a.description))break;
   copies[lang]={href,title:a.headline,description:a.description,category:a.articleSection||catalog[id]?.[lang]?.category||''};
  }
  if(!copies.tr||!copies.de)continue;
  const p=photos[id];
  const photo=p&&p.image==='/assets/news/photos/'+id+'.jpg'&&exists(p.image.slice(1))&&str(p.author)&&(p.license==='CC0 1.0'&&p.licenseUrl==='https://creativecommons.org/publicdomain/zero/1.0/'||p.license==='CC BY-SA 4.0'&&p.licenseUrl==='https://creativecommons.org/licenses/by-sa/4.0/')&&https(p.page)&&str(p.alt)&&str(p.altI18n?.de)&&(!p.licenseVerifiedOn||(date(p.licenseVerifiedOn)&&p.licenseVerifiedOn<=asOf))?p:null;
  const sourceDate=date(e.sourceDate)&&e.sourceDate<=published?e.sourceDate:null;
  result.push({id,date:published,sourceDate,topic:e.topic||'general',copies,photo});
 }
 return result.sort((a,b)=>b.date.localeCompare(a.date)||(a.id<b.id?-1:a.id>b.id?1:0));
}
// Each story has one primary section. Curated exceptions use stable article IDs.
const sections={
 "general": [
  "gundem",
  "Almanya gündemi",
  "Deutschland aktuell"
 ],
 "turkey": [
  "gundem",
  "Türkiye",
  "Türkei"
 ],
 "world": [
  "gundem",
  "Dünya",
  "Welt"
 ],
 "local": [
  "gundem",
  "Şehirler",
  "Städte"
 ],
 "money": [
  "gundem",
  "Ekonomi",
  "Wirtschaft"
 ],
 "crime": [
  "gundem",
  "Asayiş",
  "Sicherheit"
 ],
 "migration": [
  "bizden",
  "Göç ve vatandaşlık",
  "Migration & Einbürgerung"
 ],
 "community": [
  "bizden",
  "Toplum ve uyum",
  "Zusammenleben"
 ],
 "work": [
  "bizden",
  "Çalışma hayatı",
  "Arbeitswelt"
 ],
 "culture": [
  "magazin",
  "Kültür ve sanat",
  "Kunst & Kultur"
 ],
 "screen": [
  "magazin",
  "Sinema ve TV",
  "Film & TV"
 ],
 "consumer": [
  "hayat",
  "Günlük hayat",
  "Alltag"
 ],
 "tech": [
  "hayat",
  "Bilim ve teknoloji",
  "Wissen & Technik"
 ],
 "good": [
  "hayat",
  "İyi haberler",
  "Gute Nachrichten"
 ],
 "trip": [
  "hayat",
  "Gezi ve etkinlikler",
  "Ausflüge & Events"
 ],
 "coffee": [
  "eglence",
  "Kahve molası",
  "Kaffeepause"
 ],
 "sport": [
  "eglence",
  "Spor",
  "Sport"
 ],
 "tradition": [
  "eglence",
  "İlginç gelenekler",
  "Kuriose Bräuche"
 ]
};
const reviewedTopics={
 "thueringen-einwanderungsgeschichte-2025": "community",
 "berlin-multeci-katilim-raporu-2025-2026": "community",
 "integrationsbericht-2026-bildung-arbeit": "community",
 "afd-saksonya-anhalt-secim-2026": "community",
 "yabanci-ciraklar-mesleki-egitim-2026": "work",
 "einwanderung-erwerbstaetigkeit-destatis-2026": "work",
 "pflege-yabanci-calisan-sinir-disi-riski-2026": "work",
 "erfurt-sophie-marceau-fotoausstellung-2026": "screen",
 "moritzburg-aschenbroedel-ausstellung-2026": "screen",
 "romy-kitzbuehel-film-tv-preise-2026": "screen",
 "weimar-televisionale-preise-2026": "screen",
 "bremerhaven-schifffahrtsmuseum-sanierung-2026": "trip",
 "koeln-gaudi-casa-batllo-ausstellung-2026": "trip",
 "plaidt-vulkanpark-infozentrum-2026": "trip",
 "zugspitze-wintersaison-2026": "trip",
 "berlin-rotes-rathaus-weihnachtsmarkt-2026": "trip",
 "frankfurt-weihnachtsmarkt-2026": "trip",
 "muenchen-christkindltram-2026": "trip",
 "quedlinburg-advent-hoefe-auszeichnung-2026": "trip",
 "annaberg-weihnachtsstollen-bergwerk-2026": "tradition",
 "hamburg-adventskranz-geschichte-2026": "tradition",
 "himmelpfort-weihnachtspost-2026": "tradition",
 "digitaler-fuehrerschein-ende-2026": "consumer",
 "online-ikamet-kaydi-ulke-geneli-2026": "consumer",
 "erfurt-die-schotte-juergen-fuchs-2026": "culture",
 "erfurt-life-ticker-fotojournalismus-2026": "culture"
};
function sectionKey(r){
 return Object.hasOwn(reviewedTopics,r.id)?reviewedTopics[r.id]:Object.hasOwn(sections,r.topic)?r.topic:'general';
}
function inCategory(r,id){return sections[sectionKey(r)][0]===id;}
// Real agenda: original source date, never a republication or verification date.
function agendaRows(rows){
 return rows.filter(r=>inCategory(r,'gundem')).sort((a,b)=>(b.sourceDate||'').localeCompare(a.sourceDate||'')||b.date.localeCompare(a.date)||a.id.localeCompare(b.id));
}
function isFreshAgenda(r,asOf){
 return date(r.sourceDate)&&date(asOf)&&r.sourceDate<=asOf&&Date.parse(asOf)-Date.parse(r.sourceDate)<=86400000;
}
const lifeIds=['komsuluk-ve-sessizlik','cop-ayristirma-takvimi','arkadas-edinmek','kiralik-ev-bulma','kita-ve-okul','doktor-ve-acil','ogrenci-yasami-ve-butce','adres-kaydi-anmeldung','rundfunkbeitrag','telefon-internet-sozlesmeleri'];
function readGuides(read){
 const rows=[];
 for(const id of lifeIds){
  const copies={};
  for(const lang of ['tr','de']){
   const href=lifePath(lang,id),h=read(href.slice(1)+'index.html');if(!h||getCanonical(h)!==SITE+href)break;
   const item=nodes(h).find(a=>a?.['@type']==='Article'&&str(a.headline)&&str(a.description));
   if(!item)break;
   copies[lang]={href,title:item.headline,description:item.description};
  }
  if(copies.tr&&copies.de)rows.push({id,copies});
 }
 return rows;
}
// Migrate the original curated, illustrated discovery area, with its original
// content and search/filter hooks. The old source hub is an internal build input.
function lifeDiscovery(html,lang,guides){
 const match=html?.match(/<section class="container encyclopedia life-discover" id="discover">[\s\S]*?<\/section>/);
 assert(match,lang+' original life discovery section missing');
 assert.equal(guides.length,lifeIds.length,lang+' expected all ten canonical guide pairs');
 let content=match[0].replace('class="container encyclopedia life-discover"','class="pm-section pm-life-discover"');
 assert.equal((content.match(/class="life-card-illustration"/g)||[]).length,lifeIds.length,lang+' original artwork missing');
 for(const g of guides)assert(content.includes('href="'+g.copies[lang].href+'"'),lang+' guide missing '+g.id);
 content=content.replace(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g,'<h3 id="$1">$2</h3>');
 const title=lang==='tr'?'Almanya’da Hayat':'Alltag in Deutschland';
 const random=lang==='tr'?'Beni şaşırt':'Überrasch mich';
 const kicker=lang==='tr'?'YAŞAM & KEŞİF':'LEBEN & ENTDECKEN';
 content=content.replace(/<div class="life-section-kicker">[\s\S]*?<\/div>/,'<div class="pm-section-head"><h2>'+esc(title)+'</h2><button class="life-btn life-btn-quiet" id="life-random-hero" type="button">'+esc(random)+'</button></div><div class="life-section-kicker">'+esc(kicker)+'</div>');
 content=content.replace(/(<div class="life-discover-heading"><div>)<h2>([^<]*)<\/h2>/,'$1<h3>$2</h3>');
 return content;
}
function renderFactory(lang,asOf,news,guides,lifeHtml,exists){
 const tr=lang==='tr',t=(a,b)=>tr?a:b,other=tr?'de':'tr',home=route(lang),label=id=>{const c=categories.find(x=>x[0]===id);return c[tr?1:2];};
 const fmt=d=>new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
 const link=(href,text,cls='')=>'<a'+(cls?' class="'+cls+'"':'')+' href="'+esc(href)+'">'+text+'</a>';
 const topic=r=>esc(sections[sectionKey(r)][tr?1:2]);
 const info=(r,agenda=false)=>'<div class="pm-meta"><span>'+topic(r)+'</span><time datetime="'+r.date+'">'+esc(fmt(r.date))+'</time>'+(agenda?'<span>'+esc(r.sourceDate?t('Kaynak: ','Quelle: ')+fmt(r.sourceDate):t('Kaynak tarihi belirsiz','Quelldatum unbekannt'))+'</span><span>'+esc(isFreshAgenda(r,asOf)?t('Güncel seçki','Aktuelle Auswahl'):t('Arşiv','Archiv'))+'</span>':'')+'</div>';
 const media=(r,eager=false)=>r.photo?'<figure class="pm-media">'+link(r.copies[lang].href,'<img src="'+esc(r.photo.image)+'" alt="'+esc(tr?r.photo.alt:r.photo.altI18n.de)+'" width="1200" height="675" '+(eager?'loading="eager" fetchpriority="high"':'loading="lazy" decoding="async"')+'>')+'<figcaption>'+esc(t('Görsel: ','Bild: '))+esc(r.photo.author)+' · <a href="'+esc(r.photo.page)+'" rel="noopener noreferrer">'+t('Kaynak','Quelle')+'</a> · <a href="'+esc(r.photo.licenseUrl)+'" rel="noopener noreferrer">'+esc(r.photo.license)+'</a></figcaption></figure>':'<div class="pm-type-art" aria-hidden="true"><span>'+topic(r)+'</span><strong>Mix</strong></div>';
 const title=(r,tag='h3')=>'<'+tag+'>'+link(r.copies[lang].href,esc(r.copies[lang].title))+'</'+tag+'>';
 const card=(r,cls='',agenda=false)=>'<article class="pm-card '+cls+'" data-news-card data-section-key="'+sectionKey(r)+'" data-topic="'+esc(r.topic)+'" data-news-id="'+esc(r.id)+'">'+media(r)+'<div class="pm-card-copy">'+info(r,agenda)+title(r)+'<p>'+esc(r.copies[lang].description)+'</p>'+link(r.copies[lang].href,t('Haberi oku','Artikel lesen')+' →','pm-read')+'</div></article>';
 const compact=r=>'<article class="pm-compact">'+info(r,true)+title(r)+'</article>';
 const section=(name,body,more='')=>'<section class="pm-section"><div class="pm-section-head"><h2>'+esc(name)+'</h2>'+more+'</div>'+body+'</section>';
 const grid=(rows,agenda=false)=>'<div class="pm-grid">'+rows.map(r=>card(r,'',agenda)).join('')+'</div>';
 const more=id=>link(route(lang,id),t('Tümü','Alle')+' →','pm-more');
 const guideGrid=rows=>'<div class="pm-guide-grid">'+rows.map(r=>'<article class="pm-guide"><span class="pm-kicker">'+t('Yaşam rehberi','Alltagsratgeber')+'</span><h3>'+link(r.copies[lang].href,esc(r.copies[lang].title))+'</h3><p>'+esc(r.copies[lang].description)+'</p>'+link(r.copies[lang].href,t('Keşfet','Entdecken')+' →','pm-read')+'</article>').join('')+'</div>';
 const quizSpot=()=>'<a class="pm-quiz-spot" href="'+route(lang,'testler')+'#quiz"><div><span class="pm-kicker">'+t('MIX TEST · 3 SORU','MIX QUIZ · 3 FRAGEN')+'</span><h2>'+t('Almanya’da hayatta kalır mısın?','Überlebst du den deutschen Alltag?')+'</h2><p>'+t('Gündelik Alman hayatını ne kadar tanıyorsun?','Wie gut kennst du den deutschen Alltag?')+'</p><strong>'+t('Hemen oyna','Jetzt spielen')+' →</strong></div><b aria-hidden="true">?</b></a>';
 const slider=(rows,id)=>{
  let ss=rows.slice(0,10);if(!ss.length)return '';
  return '<section class="pm-slider" data-slider aria-labelledby="latest-heading"><div class="pm-section-head"><h2 id="latest-heading">'+(id==='cover'?t('Manşet','Schlagzeilen'):id==='archive'?t('Arşivden seçtiklerimiz','Aus dem Archiv'):id==='gundem'?t('Son 10 gündem haberi','Die 10 neuesten Meldungen'):t('En yeni içerikler','Neueste Beiträge'))+'</h2>'+(ss.length>1?'<div class="pm-slider-status" data-enhanced hidden><span data-slider-count aria-live="off">1 / '+ss.length+'</span><button type="button" data-slider-pause aria-label="'+t('Otomatik geçişi duraklat','Automatischen Wechsel pausieren')+'" aria-pressed="false">Ⅱ</button></div>':'')+'</div><div class="pm-slider-stage" data-slider-stage>'+ss.map((r,i)=>'<article class="pm-slide" data-slide data-news-id="'+esc(r.id)+'">'+media(r,i===0)+'<div class="pm-slide-copy">'+info(r,id==='gundem'||id==='cover'||id==='archive')+title(r)+'</div></article>').join('')+'</div>'+(ss.length>1?'<div class="pm-slider-controls" data-enhanced hidden><button type="button" data-slider-prev aria-label="'+t('Önceki içerik','Vorheriger Beitrag')+'">‹</button><div class="pm-slider-numbers">'+ss.map((r,i)=>'<button type="button" data-slider-go="'+i+'" aria-label="'+esc(t('İçerik','Beitrag')+' '+(i+1)+': '+r.copies[lang].title)+'"'+(i===0?' aria-current="true"':'')+ '></button>').join('')+'</div><button type="button" data-slider-next aria-label="'+t('Sonraki içerik','Nächster Beitrag')+'">›</button></div>':'')+'</section>';
 };
 const agenda=agendaRows(news),fresh=agenda.filter(r=>isFreshAgenda(r,asOf));
 const agendaNote=()=>'<p class="pm-note">'+esc(t('Yayın seçkisi: ','Redaktionelle Auswahl: ')+fmt(asOf)+' · '+(fresh.length?t('Yayın günü veya önceki günün kaynaklarına dayanan '+fresh.length+' doğrulanmış haber.',fresh.length===1?'1 geprüfte Meldung mit einer Quelle vom Auswahltag oder Vortag.':fresh.length+' geprüfte Meldungen mit Quellen vom Auswahltag oder Vortag.'):t('Yayın günü veya önceki günün kaynaklarından doğrulanmış yeni gelişme yok. Önceki haberler arşivde.','Keine neuen geprüften Meldungen mit Quellen vom Auswahltag oder Vortag. Ältere Meldungen stehen im Archiv.')))+'</p>';
 function homeBody(){
  const hero=(fresh.length?fresh:agenda).slice(0,5);
  const used=new Set(hero.map(r=>r.id));
  const take=(pool,n)=>pool.filter(r=>!used.has(r.id)).slice(0,n).map(r=>{used.add(r.id);return r});
  const picks=['magazin','eglence','bizden','hayat'].flatMap(id=>
   take(news.filter(r=>inCategory(r,id)&&(id!=='eglence'||r.topic!=='culture')),1).map(r=>({id,r})));
  const thumbnail=r=>media(r).replace('<figcaption>','<figcaption><details><summary aria-label="'+t('Fotoğraf bilgisi','Bildnachweis')+'">ⓘ</summary>').replace('</figcaption>','</details></figcaption>');
  const side=picks.map(({id,r})=>'<article class="pm-mini">'+thumbnail(r)+'<div><div class="pm-meta"><span>'+esc(label(id))+'</span><time datetime="'+r.date+'">'+esc(fmt(r.date))+'</time></div>'+title(r)+'</div></article>').join('');
  let body='<h1 class="pm-sr">PusulaMix · '+t('Gündemi yakala, hayatı keşfet.','Aktuell bleiben, Neues entdecken.')+'</h1>';
  if(hero.length){
   body+='<div class="pm-front"><section class="pm-news-home">'+
    (fresh.length===1&&agenda.some(r=>!used.has(r.id))?'<details><summary>'+t('Önceki gündem','Frühere Meldungen')+'</summary>'+take(agenda,1).map(compact).join('')+'</details>':'')+
    slider(hero,fresh.length?'cover':'archive')+
    '<details><summary>'+t('Gündem bilgisi','Zur Auswahl')+'</summary>'+agendaNote()+'</details></section>'+
    '<aside class="pm-rail"><div class="pm-section-head"><h2>'+t('Gözden kaçmasın','Nicht verpassen')+'</h2></div>'+side+quizSpot()+'</aside></div>';
  }else body+=section(label('gundem'),agendaNote(),more('gundem'))+quizSpot()+side;
  for(const id of ['gundem','magazin','hayat','bizden','eglence']){
   const rows=take(id==='gundem'?agenda:news.filter(r=>inCategory(r,id)),3);
   if(rows.length)body+=section(label(id),grid(rows,id==='gundem'),more(id));
   if(id==='hayat'&&guides.length)body+=section(t('Almanya’da hayat','Leben in Deutschland'),guideGrid(guides.slice(0,3)),more('hayat'));
  }
  return body;
 }
 function quiz(){
  const m=lifeHtml?.match(/<section class="life-play-break" id="life-quiz">[\s\S]*?<\/section>/);
  if(!m)return '<p>'+link(lifePath(lang)+'#life-quiz',t('Mevcut yaşam testine git','Zum Alltagstest'))+'</p>';
  // Same original published questions and scoring logic, only presentation changes.
  return '<section id="quiz" class="pm-quiz"><p class="pm-kicker">'+t('MEVCUT YAŞAM TESTİ','BESTEHENDER ALLTAGSTEST')+'</p>'+m[0]+'<p>'+t('Cevapları şu rehberlerde inceleyebilirsin: ','Die Antworten findest du in diesen Ratgebern: ')+['komsuluk-ve-sessizlik','rundfunkbeitrag','doktor-ve-acil'].map(id=>{const g=guides.find(r=>r.id===id);return g?link(g.copies[lang].href,esc(g.copies[lang].title)):'';}).filter(Boolean).join(' · ')+'</p></section>';
 }
 function categoryBody(id){
  const cat=categories.find(c=>c[0]===id),rows=id==='gundem'?agenda:news.filter(r=>inCategory(r,id));
  let body='<nav class="pm-breadcrumb" aria-label="'+t('İçerik yolu','Brotkrumennavigation')+'">'+link(home,'PusulaMix')+' › '+esc(label(id))+'</nav><div class="pm-category-title"><h1>'+esc(label(id))+'</h1><p>'+esc(cat[tr?3:4])+'</p></div>';
  if(id==='testler')return body+'<div class="pm-section-head"><h2>'+t('Testler ve oyunlar','Quiz und Spiele')+'</h2></div>'+quiz();
  if(rows.length){
   const filters=Object.keys(sections).filter(k=>rows.some(r=>sectionKey(r)===k));
   const chip=(key,name,n)=>'<button type="button" data-choice="'+key+'" aria-pressed="'+(key==='all')+'">'+esc(name)+' <span>'+n+'</span></button>';
   if(filters.length>1)body+='<div class="pm-choices" data-enhanced hidden role="group" aria-label="'+t('Alt kategoriler','Unterrubriken')+'">'+chip('all',t('Tümü','Alle'),rows.length)+filters.map(k=>chip(k,sections[k][tr?1:2],rows.filter(r=>sectionKey(r)===k).length)).join('')+'</div>';
  }
  if(id==='gundem')body+=agendaNote();
  body+=slider(rows,id);
  if(id==='hayat')body+=lifeDiscovery(lifeHtml,lang,guides)+'<div id="life-quiz">'+quizSpot()+'</div>';
  if(rows.length){
   body+='<section class="pm-section"><div class="pm-section-head"><h2>'+(id==='gundem'?t('Gündem ve arşiv','Aktuell und Archiv'):t('Seçki','Auswahl'))+'</h2><label class="pm-search" data-enhanced hidden>'+t('Bu kategoride ara','In dieser Rubrik suchen')+'<input type="search" data-filter-search></label></div><p data-filter-status role="status" hidden></p>'+grid(rows,id==='gundem')+'</section>';
  }else body+='<p class="pm-note">'+t('Bu kategoride şu anda yayınlanabilir yeni haber bulunmuyor.','In dieser Rubrik gibt es derzeit keine freigegebenen neuen Nachrichten.')+'</p>';
  if(id==='eglence')body+=quizSpot();
  if(id==='bizden'&&guides.some(r=>r.id==='arkadas-edinmek'))body+=section(t('Günlük yaşam','Alltag'),guideGrid(guides.filter(r=>r.id==='arkadas-edinmek')));

  return body;
 }
 function page(id){
  const u=route(lang,id),alt=route(other,id),titleText=(id?label(id)+' — ':'')+'PusulaMix',desc=id?categories.find(c=>c[0]===id)[tr?3:4]:t('Haberler, iki kültür, yaşam, magazin ve eğlence. Almanya Pusulası’nın dijital dergisi.','Nachrichten, zwei Kulturen, Alltag, Magazin und Unterhaltung. Das digitale Magazin von Almanya Pusulası.');
  const logo='/assets/brand/almanya-pusulasi-logo.png';
  const tags=[['og:type','website'],['og:site_name','Almanya Pusulası'],['og:locale',tr?'tr_TR':'de_DE'],['og:title',titleText],['og:description',desc],['og:url',SITE+u],['og:image',SITE+logo],['og:image:alt','Almanya Pusulası']].map(([k,v])=>'<meta property="'+k+'" content="'+esc(v)+'">').join('');
  const schema=JSON.stringify({'@context':'https://schema.org','@type':'CollectionPage',name:titleText,description:desc,url:SITE+u,inLanguage:lang,publisher:{'@type':'Organization',name:'Almanya Pusulası',url:SITE,logo:{'@type':'ImageObject',url:SITE+logo}}}).replace(/</g,'\\u003c');
  const nav=categories.map(c=>'<a href="'+route(lang,c[0])+'"'+(id===c[0]?' aria-current="page"':'')+'>'+esc(label(c[0]))+'</a>').join('');
  const parent=prefix(lang)+'/',legal=[['/impressum/',t('Künye','Impressum')],['/privacy/',t('Gizlilik','Datenschutz')]].filter(([p])=>exists(p.slice(1)+'index.html')).map(([p,n])=>link(p,n)).join('');
  const header='<a class="pm-skip" href="#main">'+t('Ana içeriğe geç','Zum Hauptinhalt')+'</a><header class="pm-masthead"><div class="pm-wrap pm-mast-inner">'+link(home,'Pusula<span>Mix</span>','pm-wordmark')+'<nav class="pm-nav" aria-label="'+t('Dergi kategorileri','Magazinkategorien')+'">'+nav+'</nav>'+link(alt,other.toUpperCase(),'pm-language')+'</div></header>';
  const footer='<footer class="pm-footer"><div class="pm-wrap"><div class="pm-footer-word">Pusula<span>Mix</span></div><p>'+t('Almanya Pusulası’nın dijital dergisi.','Das digitale Magazin von Almanya Pusulası.')+'</p><div>'+nav+link(parent,'Almanya Pusulası')+legal+'</div><small>'+t('Haberler orijinal yayın adreslerinden okunur. Görsel kaynakları her içerikte belirtilir.','Nachrichten bleiben unter ihren Originaladressen. Bildquellen stehen an den jeweiligen Beiträgen.')+'</small></div></footer>';
  return '<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(titleText)+'</title><meta name="description" content="'+esc(desc)+'"><link rel="canonical" href="'+SITE+u+'"><link rel="alternate" hreflang="tr" href="'+SITE+route('tr',id)+'"><link rel="alternate" hreflang="de" href="'+SITE+route('de',id)+'"><link rel="alternate" hreflang="x-default" href="'+SITE+route('tr',id)+'">'+tags+'<meta name="twitter:card" content="summary"><meta name="twitter:image" content="'+SITE+logo+'"><meta name="twitter:image:alt" content="Almanya Pusulası"><link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/assets/pusulamix/mix.css"><link rel="stylesheet" href="/assets/font-rendering.css"><script defer src="/assets/pusulamix/mix.js"></script>'+(id==='testler'||id==='hayat'?'<script defer src="/assets/encyclopedia.js"></script>':'')+'<script type="application/ld+json">'+schema+'</script></head><body data-pusulamix="1">'+header+'<main class="pm-wrap pm-main" id="main">'+(id?categoryBody(id):homeBody())+'</main>'+footer+'</body></html>\n';
 }
 return page;
}
function collectLegacyPublication({root=process.cwd(),asOf,knownPaths=null,strict=true}={}){
 assert(date(asOf),'explicit publication date required');
 const real=f=>path.join(root,f),read=f=>fs.existsSync(real(f))?fs.readFileSync(real(f),'utf8'):null;
 const json=f=>JSON.parse(read(f)),exists=f=>fs.existsSync(real(f))||Boolean(knownPaths?.has(f));
 const editorial=json('data/news-editorial.json').items;
 const catalog=json('data/news-languages.json').items;
 const photos=json('data/news-photos.json').items;
 const rows=pairedNews({asOf,editorial,catalog,photos,read,exists});
 const guides=readGuides(read);
 assert.equal(guides.length,lifeIds.length,'all ten guide pairs required');
 const hubs=Object.fromEntries(['tr','de'].map(lang=>[lang,read(lifePath(lang).slice(1)+'index.html')]));
 for(const lang of ['tr','de']){
  lifeDiscovery(hubs[lang],lang,guides);
  assert(hubs[lang].includes('id="life-quiz"'),'original life quiz missing');
 }
 const articles={};
 for(const [id,e] of Object.entries(editorial)){
  if(!slug.test(id)||!['published','archived'].includes(e?.state))continue;
  for(const lang of ['tr','de','en']){
   const href=(lang==='tr'?'':'/'+lang)+'/haberler/'+id+'/';
   const html=read(href.slice(1)+'index.html');
   if(!html)continue; // existing optional English variants and unavailable archive files remain untouched
   assert.equal(getCanonical(html),SITE+href,'bad article canonical: '+href);
   assert(nodes(html).some(n=>n['@type']==='NewsArticle'),'missing article metadata: '+href);
   articles[href]=html;
  }
 }
 for(const g of guides)for(const lang of ['tr','de','en']){
  const href=(lang==='tr'?'':'/'+lang)+'/almanyada-yasam/'+g.id+'/';
  const html=read(href.slice(1)+'index.html');
  if(strict||lang!=='en')assert(html&&getCanonical(html)===SITE+href,'missing canonical guide '+href);
  if(html)articles[href]=html;
 }
 for(const row of rows)for(const lang of ['tr','de'])assert(articles[row.copies[lang].href],'missing published article');
 return {asOf,rows,guides,hubs,articles};
}
function build({root=process.cwd(),asOf,knownPaths=null,publication=null,dataRelease=null}={}){
 assert(date(asOf),'PusulaMix requires an explicit valid publication date');
 const real=f=>path.join(root,f),exists=f=>fs.existsSync(real(f))||Boolean(knownPaths?.has(f));
 const read=f=>fs.existsSync(real(f))?fs.readFileSync(real(f),'utf8'):null;
 const json=f=>JSON.parse(read(f));
 const write=(f,h)=>{fs.mkdirSync(path.dirname(real(f)),{recursive:true});fs.writeFileSync(real(f),h,'utf8');};
 assert(fs.existsSync(real('assets/brand/almanya-pusulasi-logo.png')),'canonical logo missing');
 if(process.env.PUSULAMIX_REQUIRE_D1==='1')assert(publication&&/^[a-f0-9]{64}$/.test(dataRelease??''),'D1 release required; legacy fallback prohibited');
 const source=publication??{asOf,rows:pairedNews({asOf,editorial:json('data/news-editorial.json').items,catalog:json('data/news-languages.json').items,photos:json('data/news-photos.json').items,read,exists:f=>fs.existsSync(real(f))}),guides:readGuides(read),hubs:Object.fromEntries(['tr','de'].map(lang=>[lang,read(lifePath(lang).slice(1)+'index.html')]))};
 assert.equal(source.asOf,asOf,'publication date differs');
 const {rows,guides,hubs}=source,pages=new Map(),manifest=[];
 for(const lang of ['tr','de']){
  const page=renderFactory(lang,asOf,rows,guides,hubs[lang],exists);
  for(const id of [null,...categories.map(c=>c[0])]){
   const u=route(lang,id);
   const html=page(id);
   pages.set(u.slice(1)+'index.html',dataRelease?html.replace('</head>','<meta name="pusulamix-data-release" content="'+dataRelease+'"></head>'):html);
   manifest.push({locale:lang,path:u,group:id?'category:'+id:'home:home',fixture:false,indexable:true});
  }
 }
 for(const [file,html] of pages){
  assert(!/data-pm-fixture|data-pm-pilot|SIMULATION ONLY|noindex|Private Pilotentw|Özel pilot/.test(html),'private artifact marker');
  assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,'one H1: '+file);
  for(const m of html.matchAll(/\b(?:href|src)="(\/[^"#?]+)(?:#[^"]*)?"/g)){
   const href=m[1],target=href.endsWith('/')?href.slice(1)+'index.html':href.slice(1);
   assert(pages.has(target)||exists(target),file+' unresolved local reference '+href);
  }
  write(file,html);
 }
 write('pusulamix-public-routes.json',JSON.stringify(manifest,null,2)+'\n');
 console.log('PusulaMix: '+pages.size+' public TR/DE pages; '+rows.length+' eligible existing news pairs, '+guides.length+' existing guide pairs; latest '+(rows[0]?.date||'none'));
 return {pages:[...pages.keys()],rows,guides,manifest};
}
if(require.main===module)build({asOf:process.env.NEWS_AS_OF||new Date().toISOString().slice(0,10)});
module.exports={sectionKey,build,collectLegacyPublication,pairedNews,inCategory,readGuides,route,lifeDiscovery,agendaRows,isFreshAgenda,renderFactory};
