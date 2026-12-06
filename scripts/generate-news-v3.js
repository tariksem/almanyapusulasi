const fs=require('node:fs');
const {integrateHome,validateHome}=require("./pusulamix/portal-cutover.cjs");
const {select}=require('../assets/js/news-selection.js');
const editorial=JSON.parse(fs.readFileSync('data/news-editorial.json','utf8')).items;
const photos=JSON.parse(fs.readFileSync('data/news-photos.json','utf8')).items;
const languageItems=JSON.parse(fs.readFileSync('data/news-languages.json','utf8')).items;
const today=process.env.NEWS_AS_OF||new Date().toISOString().slice(0,10);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={tr:['HABER','Almanya’nın gündemi. Hayatınızın gündemi.','Son haberler','Haberi oku','Tüm haberler','Temsili görsel'],en:['NEWS','Germany’s news. Your everyday life.','Latest news','Read story','All news','Illustrative image'],de:['NACHRICHTEN','Deutschlands Nachrichten. Ihr Alltag.','Aktuelle Nachrichten','Artikel lesen','Alle Nachrichten','Symbolbild']};
const prefix=l=>l==='tr'?'':'/'+l;
const path=(l,id='')=>prefix(l)+'/haberler/'+(id?id+'/':'');
function metadata(l,id){
 const file=path(l,id).slice(1)+'index.html';
 if(!fs.existsSync(file))return null;
 const html=fs.readFileSync(file,'utf8');
 for(const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
  const s=JSON.parse(m[1]);const a=(s['@graph']||[s]).find(x=>x['@type']==='NewsArticle');
  if(a&&a.headline&&a.datePublished)return {id,title:a.headline,description:a.description||languageItems[id]?.[l]?.description||'',category:a.articleSection||languageItems[id]?.[l]?.category||'',date:a.datePublished.slice(0,10)};
 }
 return null;
}
function topic(s){s=s.toLowerCase();return /iyi haber|good news|gute nachrichten/.test(s)?'good':/tüketici|consumer|verbraucher/.test(s)?'consumer':/bilim|teknoloji|science|technology|wissenschaft|technik/.test(s)?'tech': /spor|sport/.test(s)?'sport':/magazin|culture|kultur/.test(s)?'culture':/asayiş|crime|polizei/.test(s)?'crime':/kahve|coffee|kaffee/.test(s)?'coffee':/göç|migration|vatandaş|citizen|einbürger/.test(s)?'migration':/vergi|tax|steuer|gelir|income|wirtschaft|ekonomi|finanz|energy|enerji/.test(s)?'money':/yerel|local|regional/.test(s)?'local':'general';}
const langs=['tr','en','de'];
const editions=new Map();
for(const id of Object.keys(editorial)){
 const versions=Object.fromEntries(langs.map(l=>[l,metadata(l,id)]));
 if(langs.every(l=>versions[l]))editions.set(id,versions);
 else if(editorial[id].state==='published')throw Error('Missing localized article: '+id);
}
const base=[...editions.values()].map(v=>v.tr);
const active=select(base,editorial,today,base.length).sort((a,b)=>editions.get(b.id).tr.date.localeCompare(editions.get(a.id).tr.date)||b.priority-a.priority||a.id.localeCompare(b.id));
// The main portal highlights everyday decisions; the news archive retains all topics.
const homePriority=new Set(['money','migration','consumer']);
const lead=select(base.filter(n=>{const e=editorial[n.id];return homePriority.has(e.topic)||(e.topic==='general'&&e.priority>=15&&e.legalStatus);}),editorial,today,3);
const featured=select(base.filter(n=>photos[n.id]?.image),editorial,today,10);
const featuredIds=new Set(featured.map(n=>n.id));
const spotlight=active.filter(n=>!featuredIds.has(n.id)&&photos[n.id]?.image).slice(0,4);
const sliderLabels={tr:{title:"Manşetler",spotlight:"Gündemden",prev:"Önceki haber",next:"Sonraki haber",pause:"Otomatik geçişi durdur",play:"Otomatik geçişi başlat",go:"Habere git",slide:"Haber"},en:{title:"Top stories",spotlight:"In the news",prev:"Previous story",next:"Next story",pause:"Pause automatic rotation",play:"Start automatic rotation",go:"Go to story",slide:"Story"},de:{title:"Topmeldungen",spotlight:"Im Fokus",prev:"Vorherige Meldung",next:"Nächste Meldung",pause:"Automatischen Wechsel anhalten",play:"Automatischen Wechsel starten",go:"Zur Meldung",slide:"Meldung"}};
function slider(l){
 const copy=sliderLabels[l];
 if(!featured.length)return "";
 const slides=featured.map(({id},i)=>{
  const n=editions.get(id)[l],p=photos[id];
  return '<a class="news-slide" data-slide-index="'+i+'" href="'+path(l,id)+'"'+(i?" hidden":"")+'><img src="'+esc(p.image)+'" alt="'+esc(p.altI18n?.[l]||(l==='tr'?p.alt:labels[l][5]))+'" decoding="async" loading="eager" fetchpriority="'+(i?'low':'high')+'" width="1200" height="675"><div class="news-slide-copy"><div class="news-slide-meta"><span>'+esc(n.category)+'</span><time datetime="'+esc(n.date)+'">'+esc(new Intl.DateTimeFormat(l,{dateStyle:'long',timeZone:'UTC'}).format(new Date(n.date+'T12:00:00Z')))+'</time></div><h3>'+esc(n.title)+'</h3><p>'+esc(n.description)+'</p><span class="news-slide-read">'+labels[l][3]+' →</span></div></a>';
 }).join("");
 const controls=featured.map(({id},i)=>'<button type="button" data-slider-go="'+i+'" aria-label="'+esc(copy.go+' '+(i+1)+': '+editions.get(id)[l].title)+'"'+(i?'':' aria-current="true"')+'>'+(i+1)+'</button>').join("");
 const highlights=spotlight.map(({id})=>{
  const n=editions.get(id)[l],p=photos[id];
  return '<a class="news-spotlight-card" href="'+path(l,id)+'"><div class="news-spotlight-photo"><img src="'+esc(p.image)+'" alt="" decoding="async" loading="eager" fetchpriority="low" width="1200" height="675"></div><div class="news-spotlight-copy"><span>'+esc(n.category)+'</span><h3>'+esc(n.title)+'</h3></div></a>';
 }).join("");
 return '<section class="news-featured" aria-labelledby="news-featured-title" data-slider-pause="'+esc(copy.pause)+'" data-slider-play="'+esc(copy.play)+'" data-slider-label="'+esc(copy.slide)+'"><div class="container"><div class="news-featured-heading"><h2 id="news-featured-title">'+copy.title+'</h2><div class="news-featured-tools"><p class="news-slider-count" role="status" aria-live="polite" hidden>'+copy.slide+' 1 / '+featured.length+'</p><button class="news-slider-pause" type="button" aria-label="'+esc(copy.pause)+'" hidden>Ⅱ</button></div></div><div class="news-featured-layout'+(spotlight.length?'':' news-featured-solo')+'"><div class="news-slider"><div class="news-slider-stage">'+slides+'<button type="button" class="news-slider-arrow news-slider-prev" aria-label="'+esc(copy.prev)+'" hidden>‹</button><button type="button" class="news-slider-arrow news-slider-next" aria-label="'+esc(copy.next)+'" hidden>›</button></div><div class="news-slider-controls" hidden>'+controls+'</div></div>'+(spotlight.length?'<aside class="news-spotlight" aria-labelledby="news-spotlight-title"><h2 id="news-spotlight-title">'+copy.spotlight+'</h2><div class="news-spotlight-list">'+highlights+'</div></aside>':'')+'</div></div></section>';
}

function card(l,id,home=false){
 const n=editions.get(id)[l],p=photos[id],label=labels[l];
 const date=home?(editorial[id].sourceDate||n.date):n.date;
 const dateLabel=home?({tr:'Kaynak tarihi: ',en:'Source date: ',de:'Quellendatum: '})[l]:'';
 const photo=p&&p.image?'<div class="news-card-photo"><img src="'+esc(p.image)+'" alt="'+esc(p.altI18n?.[l]||(l==='tr'?p.alt:label[5]))+'" loading="lazy" decoding="async" width="1200" height="675"></div>':'';
 return '<a class="news-card" href="'+path(l,id)+'" data-topic="'+(editorial[id].topic||topic(editorial[id].category||n.category))+'" data-region="'+esc(editorial[id].region||'')+'">'+photo+'<div class="news-card-body"><div class="news-meta"><span class="news-tag">'+esc(n.category)+'</span><time datetime="'+esc(date)+'">'+esc(dateLabel)+esc(new Intl.DateTimeFormat(l,{dateStyle:'long',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z')))+'</time></div><h3>'+esc(n.title)+'</h3><p>'+esc(n.description)+'</p>'+(editorial[id].city?'<p class="news-location">'+esc(editorial[id].city+', '+editorial[id].region)+'</p>':'')+'<span class="news-read">'+label[3]+' →</span></div></a>';
}
for(const l of langs){
 const relatedTitles={tr:'İlgili haberler',en:'Related news',de:'Verwandte Nachrichten'};
 for(const {id} of active){
  const file=path(l,id).slice(1)+'index.html';
  const key=editorial[id].topic||topic(editorial[id].category);
  const related=active.filter(n=>n.id!==id&&(editorial[n.id].topic||topic(editorial[n.id].category))===key).slice(0,3);
  let html=fs.readFileSync(file,'utf8').replace(/<aside data-ap-related="true">[\s\S]*?<\/aside>/g,'');
  if(related.length){
   const block='<aside data-ap-related="true"><h3>'+relatedTitles[l]+'</h3>'+related.map(n=>'<p><a href="'+path(l,n.id)+'">'+esc(editions.get(n.id)[l].title)+'</a></p>').join('')+'</aside>';
   html=html.replace('</article>',block+'</article>');
  }
  fs.writeFileSync(file,html);
 }
 const label=labels[l],home=(prefix(l)||'')+'/index.html',homeFile=home.slice(1);
 const file=path(l).slice(1)+'index.html';
 const original=fs.readFileSync(homeFile,'utf8');
 const pattern=/(<!-- AP_HOME_NEWS_START -->)[\s\S]*?(<!-- AP_HOME_NEWS_END -->)/;
 if(!pattern.test(original))throw Error('Missing home news block: '+l);
 let homeHtml=integrateHome(original,l);
 const creditsLabel={tr:'Görsel kaynakları ve lisansları',en:'Image sources and licenses',de:'Bildquellen und Lizenzen'}[l];
 const panorama={tr:'Köln panoraması (kırpılmıştır)',en:'Cologne panorama (cropped)',de:'Köln-Panorama (zugeschnitten)'}[l];
 const credit=(name,author,page,license,licenseUrl)=>'<li><a href="'+esc(page)+'" rel="noopener noreferrer">'+esc(name)+'</a> · '+esc(author)+' · <a href="'+esc(licenseUrl)+'" rel="noopener noreferrer">'+esc(license)+'</a></li>';
 const photoCredits=lead.filter(n=>photos[n.id]?.image).map(n=>{const p=photos[n.id];return credit(editions.get(n.id)[l].title,p.author,p.page,p.license,p.licenseUrl);}).join('');
 const heroCredit=credit(panorama,'Juri Kowski','https://commons.wikimedia.org/wiki/File:Rheinpanorama_mit_Hohenzollernbr%C3%BCcke,_K%C3%B6lner_Dom,_Gro%C3%9F_St._Martin_und_Deutzer_Br%C3%BCcke.jpg','CC BY-SA 3.0','https://creativecommons.org/licenses/by-sa/3.0/');
 const creditPattern=/(<!-- AP_HOME_CREDITS_START -->)[\s\S]*?(<!-- AP_HOME_CREDITS_END -->)/;
 if(!creditPattern.test(homeHtml))throw Error('Missing image credit block: '+l);
 homeHtml=homeHtml.replace(creditPattern,(_,a,b)=>a+'<details class="home-image-credits"><summary>'+creditsLabel+'</summary><ul>'+heroCredit+'</ul></details>'+b);
 const newsSearch=active.map(({id})=>{const n=editions.get(id)[l];return {title:n.title,url:path(l,id),type:label[0],tags:[n.description,n.category,editorial[id].city,editorial[id].region].filter(Boolean).join(' ')};});
 const searchPayload='<script type="application/json" id="ap-news-search">'+JSON.stringify(newsSearch).replace(/</g,'\\u003c')+'</script>';
 homeHtml=homeHtml.replace(/<script type="application\/json" id="ap-news-search">[\s\S]*?<\/script>/g,'');
 homeHtml=homeHtml.replace('</body>',searchPayload+'</body>');
 if(!homeHtml.includes(searchPayload))throw Error('Failed to install localized news search index: '+l);
 validateHome(homeHtml,l);
 fs.writeFileSync(homeFile,homeHtml);
 const existing=fs.existsSync(file)?fs.readFileSync(file,'utf8'):fs.readFileSync('haberler/index.html','utf8');
 const sections={tr:{general:'Gündem ve siyaset',migration:'Göç ve vatandaşlık',sport:'Spor Arenası',culture:'Magazin & Kültür',crime:'3. Sayfa · Asayiş',coffee:'Kahve Molası',money:'Cüzdan & Ekonomi',local:'Yerel Haberler',good:'İyi Haberler',consumer:'Tüketici ve Fırsatlar',tech:'Bilim ve Teknoloji'},en:{general:'Current affairs and politics',migration:'Migration and citizenship',sport:'Sports Arena',culture:'Culture & Entertainment',crime:'Crime & Safety',coffee:'Coffee Break',money:'Money & Economy',local:'Local News',good:'Good News',consumer:'Consumer News',tech:'Science and Technology'},de:{general:'Politik und Zeitgeschehen',migration:'Migration und Einbürgerung',sport:'Sportarena',culture:'Kultur & Unterhaltung',crime:'Polizei & Sicherheit',coffee:'Kaffeepause',money:'Geld & Wirtschaft',local:'Regionalnachrichten',good:'Gute Nachrichten',consumer:'Verbraucher und Angebote',tech:'Wissenschaft und Technik'}};
 const extras=Object.entries(sections[l]).map(([key,title])=>{const stories=active.filter(n=>(editorial[n.id].topic||topic(editorial[n.id].category||n.category))===key);return stories.length?'<section class="section v3-topic v3-'+key+'"><div class="container"><h2>'+esc(title)+'</h2><ul>'+stories.slice(0,4).map(n=>'<li><a href="'+path(l,n.id)+'">'+esc(editions.get(n.id)[l].title)+'</a></li>').join('')+'</ul></div></section>':'';}).join('');
 const main='<main class="ap-news-v3"><section class="news-hero"><div class="container"><div class="news-hero-title"><div><span class="badge">Almanya Pusulası · '+label[0]+'</span><h1>'+label[1]+'</h1></div><div class="news-hero-actions"></div></div><div class="news-topic-strip"></div></div></section>'+slider(l)+'<section class="section news-latest"><div class="container"><div class="section-header"><h2>'+label[2]+'</h2></div><div class="news-grid">'+active.map(n=>card(l,n.id)).join('')+'</div></div></section>'+extras+'</main>';
 let html=existing.replace(/<main\b[^>]*>[\s\S]*?<\/main>/,()=>main).replace(/<html lang="[^"]+"/,'<html lang="'+l+'"').replace(/<link rel="canonical" href="[^"]+"/,'<link rel="canonical" href="https://almanyapusulasi.de'+path(l)+'"');
 const alternates=langs.concat('x-default').map(code=>'<link rel="alternate" hreflang="'+code+'" href="https://almanyapusulasi.de'+path(code==='x-default'?'tr':code)+'">').join('');
 html=html.replace(/<link\b[^>]*rel="alternate"[^>]*hreflang="[^"]+"[^>]*>/g,'').replace('</head>',alternates+'</head>');
 if(!html.includes('/assets/news-v3.css'))html=html.replace('</head>','<link rel="stylesheet" href="/assets/news-v3.css"></head>');
 if(!html.includes('/assets/js/news-v3.js'))html=html.replace('</head>','<script defer src="/assets/js/news-v3.js"></script></head>');
 fs.mkdirSync(file.slice(0,file.lastIndexOf('/')),{recursive:true});fs.writeFileSync(file,html);
}
console.log('V3 rendered '+active.length+' stories across three editions');
