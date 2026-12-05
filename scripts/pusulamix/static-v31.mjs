/** Static-first V3.1 private fixture renderer. Content in the HTML, progressive enhancements as separate JS.
 * No cloud binding, publish endpoint or live URL declaration. Public data adapters remain gated.
 */
import {buildManifest,route,other} from './routes.mjs';
import {projectLegacyNews,renderLegacyNews} from './legacy-news.mjs';
import {buildV31Data} from './v31-bridge.mjs';
import {sha256,auditArtifact} from './artifact-guard.mjs';
import {validatePilotProjection,safeSourceUrl} from './pilot-evidence.mjs';
import {readFile,mkdir,mkdtemp,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,posix} from 'node:path';
import {readFileSync} from 'node:fs';
const formats=JSON.parse(readFileSync(new URL('./formats.json',import.meta.url),'utf8'));
const implemented=new Set(['brief','explain','feature','list','event','social','quiz','personality']);
const enc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bi=(tr,de)=>({tr,de});
function need(ok,msg){if(!ok)throw new Error(msg);}
export function formatContract(id){
  need(Object.hasOwn(formats,id),'unknown format: '+id);
  return {...formats[id],id,implemented:implemented.has(id)};
}
const utilPath=(locale,kind)=>route(locale,'home')+({tr:{search:'arama',saved:'kaydedilenler'},de:{search:'suche',saved:'merkliste'}}[locale][kind])+'/';
const utilityPages=()=>['search','saved'].flatMap(kind=>['tr','de'].map(locale=>({kind,locale,id:null,path:utilPath(locale,kind),alternate:utilPath(other(locale),kind),fixture:true,indexable:false,group:kind})));
const allFormats=Object.keys(formats);
export const formatCoverage=()=>allFormats.map(formatContract);
function chooseLayout(data,layout){
  const byId=id=>data.stories.find(s=>s.id===id);
  if(layout){
    need(Array.isArray(layout.sides)&&layout.sides.length<=2&&Array.isArray(layout.digest)&&layout.digest.length<=3&&Array.isArray(layout.discover)&&layout.discover.length<=12,'invalid slots');
    const ids=[layout.hero,...layout.sides,...layout.digest,layout.game,layout.breakStory,layout.event,...layout.discover].filter(x=>x!=null);
    need(ids.every(id=>typeof id==='string'&&byId(id)),'unknown editorial slot');
    need(byId(layout.hero)?.format!=='quiz'&&byId(layout.hero),'hero requires article');
    need(!layout.game||byId(layout.game)?.format==='quiz','game slot requires activity');
    return layout;
  }
  // Deterministic fallback for synthetic tests/sparse editions, not a production recommendation.
  const articles=data.stories.filter(s=>s.format!=='quiz'),games=data.stories.filter(s=>s.format==='quiz');
  need(articles.length,'edition requires article');
  const hero=articles[0].id;
  return {hero,sides:articles.slice(1,3).map(s=>s.id),digest:articles.filter(s=>s.category==='gundem').slice(0,3).map(s=>s.id),game:games[0]?.id,breakStory:articles[3]?.id,event:articles.find(s=>s.format==='event')?.id,discover:articles.slice(4,10).map(s=>s.id)};
}
const extension={'jpeg':'jpeg','png':'png','webp':'webp','svg+xml':'svg'};
export function extractTrustedDesign(template,data){
  need(template.includes('noindex,nofollow')&&template.includes("connect-src 'none'"),'trusted offline design required');
  const styles=[...template.matchAll(/<style>([\s\S]*?)<\/style>/g)], art=[...template.matchAll(/<script id="art" type="application\/json">([\s\S]*?)<\/script>/g)];
  need(styles.length===1&&art.length===1,'design asset islands');
  // Original V3.1 CSS/embedded font data and its bundled licence, not HTML/runtime or a data island.
  const license=template.match(/<!-- Bundled font licence:([\s\S]*?)-->/);
  need(license,'bundled font license missing');
  const css=styles[0][1]+'\n/* Bundled font licence:'+license[1].replace(/\*\//g,'* /')+'*/\n'+readFileSync(new URL('./static-v31-extra.css',import.meta.url),'utf8');
  const assets=JSON.parse(art[0][1]),used=new Set(data.stories.flatMap(s=>[s.art,...(s.questions??[]).flatMap(q=>q.options.map(o=>o.art).filter(Boolean))]));
  const files=new Map(),refs=new Map();
  const add=(name,ext,bytes)=>{const path='pusulamix/assets/'+name+'-'+sha256(bytes).slice(0,16)+'.'+ext;files.set(path,Buffer.from(bytes));return '/'+path;};
  for(const id of used){
    const value=Object.hasOwn(assets,id)?assets[id]:null,m=typeof value==='string'&&value.match(/^data:image\/(jpeg|png|webp|svg\+xml);base64,([A-Za-z0-9+/=]+)$/);
    need(m&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id),'invalid local image: '+id);
    refs.set(id,add('image',extension[m[1]],Buffer.from(m[2],'base64')));
  }
  return {files,refs,css:add('mix','css',Buffer.from(css)),js:add('mix','js',readFileSync(new URL('./static-v31-client.js',import.meta.url)))};
}
/** Category-local top 10. Pass authoritative publication timestamps from an
 * already eligible public snapshot in the future; private rendering uses draft
 * creation timestamps only. Never substitutes source dates or update times. */
export function selectCategoryLatest(stories,categoryId,timeById){
  const found=stories.filter(s=>s.category===categoryId);
  need(new Set(found.map(s=>s.id)).size===found.length,'duplicate category story');
  for(const s of found)need(Number.isSafeInteger(timeById.get(s.id))&&timeById.get(s.id)>=0,'missing category order timestamp');
  return found.sort((a,b)=>timeById.get(b.id)-timeById.get(a.id)||(a.id<b.id?-1:a.id>b.id?1:0)).slice(0,10);
}
export function renderStaticPage(data,page,design,layout,pilotReview=null,fixtureTimeById=new Map(),legacyNews=null){
  const l=page.locale, tr=l==='tr',t=(a,b)=>enc(tr?a:b),x=o=>enc(o?.[l]);
  // Use real routes ending in /; assets use hashed root-relative paths. Only local HTTP preview, not file://.
  const a=(href,text,cls='')=>'<a'+(cls?' class="'+cls+'"':'')+' href="'+enc(href)+'">'+text+'</a>';
  const home=route(l,'home'),cat=id=>data.categories.find(c=>c.id===id),ser=id=>data.series.find(s=>s.id===id),story=id=>data.stories.find(s=>s.id===id);
  const cpath=id=>route(l,'category',id),spath=id=>route(l,'story',id),seriesPath=id=>route(l,'series',id);
  const img=(s,loading='lazy',meaningful=false)=>'<img alt="'+(meaningful&&pilotReview?x(pilotReview[s.id].asset.alt):'')+'" src="'+enc(design.refs.get(s.art))+'" loading="'+loading+'" decoding="async">';
  const tag=s=>'<span class="tag">'+x(cat(s.category))+'</span>';
  const fmt=s=>x(data.formats[s.format]),meta=s=>'<p class="meta">'+fmt(s)+' · '+enc(s.minutes)+' '+t('dk','Min.')+'</p>';
  const subtitle=t('Gündemi yakala, hayatı keşfet.','Aktuell bleiben, Neues entdecken.');
  const badge=pilotReview?t('PİLOT · YAYINDA DEĞİL','PILOT · NICHT LIVE'):t('ÖRNEK SAYI · CANLI DEĞİL','BEISPIEL · NICHT LIVE');
  const titles={search:bi('Ara','Suchen'),saved:bi('Kaydedilenler','Merkliste')};
  const linkTitle=(s)=>a(spath(s.id),x(s.title));
  const card=s=>'<article class="story-card" data-card data-story="'+enc(s.id)+'" data-sub="'+enc(s.sub)+'" data-format="'+enc(s.format)+'" data-geo="'+enc(s.geo)+'"><a class="card-media" aria-hidden="true" tabindex="-1" href="'+spath(s.id)+'">'+img(s)+'</a><div class="card-content">'+tag(s)+'<h3>'+linkTitle(s)+'</h3><p>'+x(s.teaser)+'</p>'+meta(s)+'</div></article>';
  const categorySlider=ss=>{
    if(!ss.length)return '';
    const n=ss.length,heading=t('En yeni içerikler','Neueste Beiträge'),filterNote=pilotReview?t('Özel pilot taslakları','Private Pilotentwürfe'):t('Tasarım örnekleri','Designbeispiele');
    return '<section class="pm-category-slider" data-category-slider aria-labelledby="latest-slider-heading"><div class="pm-slider-head"><div><h2 id="latest-slider-heading">'+heading+'</h2><p>'+filterNote+'</p></div><div class="pm-slider-status"'+(n>1?' data-enhanced hidden':'')+'><span data-slider-count aria-live="off">1 / '+n+'</span>'+(n>1?'<button type="button" class="pm-slider-toggle" data-slider-pause aria-label="'+t('Otomatik geçişi duraklat','Automatischen Wechsel pausieren')+'" aria-pressed="false" data-playing="true"></button>':'')+'</div></div><div class="pm-slider-stage" data-slider-stage>'+ss.map((s,i)=>'<a class="pm-slider-slide" data-slider-slide data-slide-index="'+i+'" data-slide-story="'+enc(s.id)+'" href="'+spath(s.id)+'">'+img(s,i===0?'eager':'lazy')+'<div class="pm-slider-copy">'+tag(s)+'<h3>'+x(s.title)+'</h3><p>'+x(s.teaser)+'</p><span class="pm-slider-read">'+t('İçeriği keşfet','Beitrag entdecken')+'</span></div></a>').join('')+(n>1?'<button type="button" class="pm-slider-arrow pm-slider-prev" data-slider-prev data-enhanced hidden aria-label="'+t('Önceki içerik','Vorheriger Beitrag')+'">‹</button><button type="button" class="pm-slider-arrow pm-slider-next" data-slider-next data-enhanced hidden aria-label="'+t('Sonraki içerik','Nächster Beitrag')+'">›</button>':'')+'</div>'+(n>1?'<div class="pm-slider-controls" data-enhanced hidden>'+ss.map((s,i)=>'<button type="button" data-slider-go="'+i+'" aria-label="'+t('İçerik','Beitrag')+' '+(i+1)+': '+x(s.title)+'"'+(i===0?' aria-current="true"':'')+'>'+(i+1)+'</button>').join('')+'</div>':'')+'</section>';
  };
  const grid=ss=>'<div class="card-grid">'+ss.map(card).join('')+'</div>';
  const section=(title,body,sub='')=>'<section class="section"><div class="section-head"><div><h2>'+title+'</h2>'+(sub?'<p>'+sub+'</p>':'')+'</div></div>'+body+'</section>';
  const crumb=(items=[])=>'<nav class="breadcrumb" aria-label="'+t('İçerik yolu','Brotkrumennavigation')+'">'+a(home,'PusulaMix')+items.map(i=>'<span aria-hidden="true">›</span>'+(i.url?a(i.url,i.text):'<span aria-current="page">'+i.text+'</span>')).join('')+'</nav>';
  const related=s=>data.stories.filter(o=>o.id!==s.id).sort((a,b)=>Number(b.category===s.category)-Number(a.category===s.category)).slice(0,3);
  const seriesCards=()=>'<div class="series-grid">'+data.series.map((s,i)=>'<a class="series-card" href="'+seriesPath(s.id)+'"><div class="series-symbol" aria-hidden="true">'+String(i+1).padStart(2,'0')+'</div><div><h3>'+x(s.title)+'</h3><p>'+x(s.description)+'</p></div></a>').join('')+'</div>';
  const short={gundem:bi('Gündem','Aktuell'),bizden:bi('Bizden','Unsere Storys'),magazin:bi('Magazin','Stars'),hayat:bi('Keşfet','Entdecken'),eglence:bi('Eğlence','Spaß'),testler:bi('Testler','Quiz')};
  const active=page.kind==='category'?page.id:page.kind==='story'?story(page.id)?.category:null;
  const nav=data.categories.map(c=>'<a href="'+cpath(c.id)+'" aria-label="'+x(c)+'"'+(active===c.id?' aria-current="page"':'')+'><span class="nav-full">'+x(c)+'</span><span class="nav-short">'+x(short[c.id]??c)+'</span></a>').join('');
  const header='<div class="topbar"><div class="wrap"><span>Almanya Pusulası</span><span class="prototype">'+badge+'</span></div></div><header class="masthead"><div class="wrap masthead-inner"><a class="brand" href="'+home+'" aria-label="PusulaMix – '+t('Ana sayfa','Startseite')+'"><div class="brandword">Pusula<span>Mix</span></div></a><p class="slogan">'+subtitle+'</p><div class="tools">'+'<a class="locale-btn" lang="'+other(l)+'" href="'+page.alternate+'" aria-label="'+t('Almanca sürüme geç','Zur türkischen Version wechseln')+'">'+(tr?'DE':'TR')+'</a>'+a(utilPath(l,'search'),'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg><span class="sr-only">'+x(titles.search)+'</span>','icon-btn')+a(utilPath(l,'saved'),'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 4h12v17l-6-4-6 4z"/></svg><span class="sr-only">'+x(titles.saved)+'</span>','icon-btn')+'</div></div></header><nav id="category-nav" aria-label="'+t('Dergi kategorileri','Magazinkategorien')+'" class="category-nav"><div class="wrap nav-inner">'+nav+'</div></nav>';
  const footer='<footer><div class="wrap"><div class="footer-grid"><div><div class="foot-brand">Pusula<span>Mix</span></div><p>'+subtitle+'</p><p>'+t('Almanya Pusulası’nın dijital dergi tasarımı.','Das Magazindesign von Almanya Pusulası.')+'</p></div><div><h3>'+t('Kategoriler','Kategorien')+'</h3><div class="footer-links">'+data.categories.map(c=>a(cpath(c.id),x(c))).join('')+'</div></div><div><h3>'+t('Keşfet','Entdecken')+'</h3><div class="footer-links">'+a(home+'#series',t('İmza seriler','Serien'))+a(utilPath(l,'search'),x(titles.search))+a(utilPath(l,'saved'),x(titles.saved))+'</div></div></div><p class="footnote">'+(pilotReview?t('Özel pilot · Gerçek kaynaklı taslaklar · Yayın onayı yok.','Privater Pilot · Entwürfe mit realen Quellen · Nicht freigegeben.'):t('Özel tasarım önizlemesi · Temsili içerikler · Canlı yayın değil.','Private Designvorschau · Beispielinhalte · Nicht live.'))+'</p></div></footer>';
  const fixtureTransparency='<div class="source-box"><h3>'+t('Kaynaklar ve editoryal şeffaflık','Quellen und redaktionelle Transparenz')+'</h3><p>'+t('Bu içerik yalnızca tasarım ve altyapı örneğidir. Gerçek içerik yayımlanmamıştır; kaynak ve görsel hak kontrolü beklenmektedir.','Dieser Inhalt dient nur als Design- und Technikbeispiel. Er wurde nicht veröffentlicht; Quellen und Bildrechte sind noch zu prüfen.')+'</p></div>';
  const pilot=pilotReview?.[page.id]??null;
  const transparency=pilot?'<div class="source-box" data-pm-pilot-sources><h3>'+t('Kaynaklar ve editoryal şeffaflık','Quellen und redaktionelle Transparenz')+'</h3><p>'+t('Yapay zekâ desteğiyle hazırlanan, özel pilot taslağı. Bağımsız editör incelemesi ve nihai görsel hak onayı bekliyor; yayında değil.','Privater, KI-unterstützter Pilotentwurf. Unabhängige Redaktion und finale Bildrechteprüfung stehen aus; nicht veröffentlicht.')+'</p><p>'+t('Kaynak incelemesi: ','Quellenprüfung: ')+enc(pilot.checkedAt.slice(0,10))+(pilot.expiresAt?' · '+t('Güncel kullanım sonu: ','Aktualität endet: ')+enc(pilot.expiresAt):'')+'</p><ul>'+pilot.sources.map(src=>{need(safeSourceUrl(src.url),'unsafe pilot source URL');return '<li><a href="'+enc(src.url)+'" target="_blank" rel="noopener noreferrer">'+enc(src.publisher)+'</a>'+(src.publishedAt?' · '+enc(src.publishedAt):'')+'</li>';}).join('')+'</ul></div>':fixtureTransparency;
  const coverCaption=pilot?x(pilot.asset.caption):t('Temsili konsept görseli · Belgesel fotoğraf değildir.','Illustratives Konzeptbild · kein Dokumentarfoto.');
  let title='',desc='',body='',contract=null;
  if(page.kind==='home'){
    title='PusulaMix';desc=subtitle;
    const h=story(layout.hero),game=story(layout.game),sides=layout.sides.map(story),digest=layout.digest.map(story);
    const headline=(s,cl='')=>'<article class="mix-story '+cl+'"><a href="'+spath(s.id)+'" class="mix-photo" tabindex="-1" aria-hidden="true">'+img(s)+'</a><div class="mix-copy">'+tag(s)+'<h3>'+linkTitle(s)+'</h3>'+meta(s)+'</div></article>';
    const gameSpot=compact=>game?'<a class="game-spot'+(compact?' compact':'')+'" href="'+spath(game.id)+'"><div><div class="game-kicker">MIX '+t('OYUN','SPIEL')+' · '+game.questions.length+' '+t('SORU','FRAGEN')+'</div><strong>'+x(game.title)+'</strong><span class="game-cta">'+t('Haydi oyna','Jetzt spielen')+' →</span></div>'+img(game)+'</a>':'';
    body='<section class="mix-home"><div class="mix-edition"><h1>'+t('EDITÖRÜN SEÇKİSİ','AUSWAHL DER REDAKTION')+'</h1><span>'+t('Almanya · Türkiye · İki kültür','Deutschland · Türkei · Zwei Kulturen')+'</span></div><div class="mix-grid"><article class="mix-hero"><a class="hero-photo" href="'+spath(h.id)+'" aria-hidden="true" tabindex="-1">'+img(h,'eager')+'<span class="small-banner">'+tag(h)+'</span></a><h2>'+linkTitle(h)+'</h2><p>'+x(h.teaser)+'</p>'+a(spath(h.id),t('Hikâyeyi oku','Geschichte lesen')+' →','read-link')+'</article><div class="mix-sides">'+sides.map((s,i)=>headline(s,i===0?'first':'second')).join('')+'</div><aside class="mix-digest"><span class="digest-badge">'+t('60 SANİYE','60 SEKUNDEN')+'</span><h2>'+t('Gündemi yakala','Kurz & aktuell')+'</h2><p class="digest-note">'+(pilotReview?t('Pilot seçkisi · gündem ve keşif','Pilotauswahl · Aktuelles und Entdecken'):t('Örnek gündem seçkisi','Beispielauswahl'))+'</p><div class="digest-items">'+digest.map((s,i)=>'<a class="digest-story" href="'+spath(s.id)+'"><span class="digest-num">'+String(i+1).padStart(2,'0')+'</span><span><small>'+x(data.geo[s.geo])+'</small><strong>'+x(s.title)+'</strong></span></a>').join('')+'</div>'+(cat('gundem')?a(cpath('gundem'),t('Gündem sayfası','Alles Aktuelle')+' →','all-btn'):'')+'</aside><div class="mix-mobile-game">'+gameSpot(true)+'</div></div></section>';
    if(legacyNews?.latest.length){
      body=renderLegacyNews(legacyNews,l,'home',cpath('gundem'))+body.replace('<h1>','<h2>').replace('</h1>','</h2>');
    }
    const b=story(layout.breakStory),ev=story(layout.event);
    if(game||b||ev)body+='<section class="section mix-mola"><div class="mix-sectionhead"><h2>'+t('Bir mola ver.','Zeit für eine Pause.')+'</h2><span>'+t('Keşfet, oyna, paylaş.','Entdecken, spielen, teilen.')+'</span></div><div class="mix-break'+(pilotReview&&!ev?' pilot-two-slots':'')+'">'+gameSpot(false)+(b?headline(b):'')+(ev?'<a href="'+spath(ev.id)+'" class="event-spot"><div class="game-kicker">PUSULA '+t('TAKVİM','KALENDER')+'</div><h3>'+x(ev.title)+'</h3><p>'+x(ev.teaser)+'</p><span>'+t('Keşfet','Entdecken')+' →</span></a>':'')+'</div></section>';
    if(layout.discover.length)body+=section(t('Keşfetmeye devam et','Weiter entdecken'),grid(layout.discover.map(story)),t('Kültür, hayat, magazin ve eğlence.','Kultur, Leben, Stars und Unterhaltung.'));
    body+='<div id="series">'+section(t('Derginin ritmini keşfet','Entdecke unsere Serien'),seriesCards())+'</div>'+section(t('İlgi alanını seç','Wähle dein Thema'),'<div class="category-tiles">'+data.categories.map(c=>a(cpath(c.id),'<span class="num">'+enc(c.number)+'</span>'+x(c),'cat-tile')).join('')+'</div>');
  }else if(page.kind==='category'||page.kind==='series'){
    const isCat=page.kind==='category',c=isCat?cat(page.id):ser(page.id);
    title=isCat?x(c):x(c.title);desc=isCat?t('İlgini çeken konuları ve formatları keşfet.','Entdecke Themen und Formate, die dich interessieren.'):x(c.description);
    const ss=data.stories.filter(s=>(isCat?s.category:s.series)===page.id);
    body=crumb([{text:title}])+'<section class="category-hero"><div><div class="eyebrow">'+(isCat?t('Kategori','Kategorie'):t('İmza seri','Serie'))+'</div><h1>'+title+'</h1><p>'+desc+'</p></div>'+(isCat?'<span class="cat-num" aria-hidden="true">'+enc(c.number)+'</span>':'')+'</section>';
    const existingNews=isCat&&page.id==='gundem'&&legacyNews?.latest.length;
    if(existingNews)body+=renderLegacyNews(legacyNews,l,'category',cpath('gundem'));
    if(isCat&&ss.length){
      if(!existingNews)body+=categorySlider(selectCategoryLatest(data.stories,page.id,fixtureTimeById));
      const select=(key,label,values)=>'<label>'+label+'<select data-filter="'+key+'"><option value="">'+t('Tümü','Alle')+'</option>'+values.map(([id,text])=>'<option value="'+enc(id)+'">'+text+'</option>').join('')+'</select></label>';
      body+='<details class="filter-panel" data-enhanced hidden><summary>'+t('Filtrele','Filtern')+'</summary><div class="filters">'+select('sub',t('Alt kategori','Unterkategorie'),c.subs.filter(sc=>ss.some(s=>s.sub===sc.id)).map(sc=>[sc.id,x(sc)]))+select('format',t('Format','Format'),[...new Set(ss.map(s=>s.format))].map(id=>[id,x(data.formats[id])]))+select('geo',t('Bölge','Region'),[...new Set(ss.map(s=>s.geo))].map(id=>[id,x(data.geo[id])]))+'<label>'+t('Sıralama','Sortierung')+'<select data-sort><option value="editorial">'+t('Editör seçkisi','Redaktionell')+'</option><option value="alpha">'+t('Başlığa göre','Nach Titel')+'</option></select></label><button class="chip" type="button" data-reset-filters>'+t('Temizle','Zurücksetzen')+'</button></div></details>';
    }
    body+='<p class="results-summary" role="status" data-count>'+ss.length+' '+(pilotReview?t('pilot taslak','Pilotentwürfe'):t('örnek içerik','Beispielbeiträge'))+'</p>'+grid(ss);
  }else if(page.kind==='story'){
    const s=story(page.id);need(s&&s.prototype===true,'fixture only');const id=s.kind==='preference'?'personality':s.format;contract=formatContract(id);need(contract.implemented,'format renderer held: '+id);
    title=x(s.title);desc=x(s.teaser);
    const c=cat(s.category),sub=c.subs.find(sc=>sc.id===s.sub);
    const articleIntro=tag(s)+' <span class="tag">'+fmt(s)+'</span><h1>'+title+'</h1><p class="article-lead">'+desc+'</p><div class="article-meta"><span><strong>PusulaMix</strong> · '+(pilot?t('Pilot taslak','Pilotentwurf'):t('Tasarım örneği','Designbeispiel'))+'</span><span>'+x(data.geo[s.geo])+' · '+enc(s.minutes)+' '+t('dk','Min.')+'</span></div><div class="action-row"><button type="button" class="icon-btn" data-save="'+enc(s.id)+'" data-enhanced hidden aria-pressed="false">'+t('Daha sonra oku','Später lesen')+'</button></div>';
    body=crumb([{url:cpath(c.id),text:x(c)},{text:sub?x(sub):title}]);
    if(contract.shell==='article'){
      body+='<div class="article-shell"><article class="article-main" data-format-contract="'+id+'"><div class="article-top">'+articleIntro+'</div><figure class="article-figure">'+img(s,'eager',true)+'<figcaption>'+coverCaption+'</figcaption></figure><div class="article-body">'+s.blocks.map(b=>'<h2>'+x(b.heading)+'</h2><p>'+x(b.text)+'</p>').join('')+transparency+'</div></article><aside class="article-aside"><div class="aside-box"><h2>'+t('Bunları da keşfet','Das könnte dich auch interessieren')+'</h2>'+related(s).map(o=>a(spath(o.id),tag(o)+'<div>'+x(o.title)+'</div>','aside-story')).join('')+'</div>'+(s.series?'<div class="aside-box"><h2>'+x(ser(s.series).title)+'</h2><p>'+x(ser(s.series).description)+'</p>'+a(seriesPath(s.series),t('Serinin tüm içerikleri','Alle Beiträge der Serie'),'all-btn')+'</div>':'')+'</aside></div>'+section(t('Keşfe devam et','Weiter entdecken'),grid(related(s)));
    }else{
      const preference=s.kind==='preference',visual=s.kind==='visual';
      body+='<article class="quiz-shell" data-quiz="'+enc(s.id)+'" data-revision="'+enc(page.revision)+'" data-quiz-kind="'+(preference?'preference':visual?'visual':'scored')+'" data-format-contract="'+id+'"><div class="quiz-cover"><div class="quiz-cover-media">'+img(s,'eager',true)+(pilot?'<p class="meta">'+coverCaption+'</p>':'')+'</div><div class="quiz-intro">'+articleIntro+'<p class="game-note">'+(preference?t('Eğlencelik seçim. Doğru veya yanlış cevap yoktur.','Unterhaltung. Es gibt keine richtigen oder falschen Antworten.'):t('Bilgini dene. Sonuçlarını gör.','Teste dein Wissen und sieh dein Ergebnis.'))+'</p></div></div><button class="primary-btn" type="button" data-quiz-start data-enhanced hidden>'+t('Haydi başla','Jetzt starten')+'</button><noscript><p>'+t('JavaScript kapalı. Sorular ve açıklamalar aşağıda okunabilir.','JavaScript ist deaktiviert. Fragen und Erklärungen sind unten lesbar.')+'</p></noscript><div class="focused-game" data-quiz-questions>'+s.questions.map((q,i)=>'<section class="game-question" data-question="'+i+'"><div class="quiz-top"><span>'+t('SORU','FRAGE')+' '+(i+1)+' / '+s.questions.length+'</span></div><div class="progress-segments" aria-hidden="true">'+s.questions.map((_,j)=>'<span'+(j<=i?' class="filled"':'')+'></span>').join('')+'</div><h2 tabindex="-1">'+x(q.q)+'</h2>'+(q.hint?'<details class="hint-box"><summary>'+t('İpucu','Hinweis')+'</summary><p>'+x(q.hint)+'</p></details>':'')+'<div class="answers '+(visual||preference?'photo-answers':'text-answers')+(preference?' preference-answers':'')+'">'+q.options.map(o=>'<button type="button" disabled class="'+(o.art?'photo-choice':'text-choice')+'" data-answer="'+enc(o.id)+'" aria-label="'+(visual?x(o.description):x(o.text))+'">'+(o.art?'<img src="'+enc(design.refs.get(o.art))+'" alt="'+(visual?x(o.description):'')+'" decoding="async"><span class="photo-caption">'+(preference?x(o.text):x(o.description))+'</span>':'<span>'+x(o.text)+'</span>')+'</button>').join('')+'</div>'+(preference?'':'<details class="feedback" data-solution data-correct="'+enc(q.correct)+'"><summary>'+t('Cevap ve açıklama','Antwort und Erklärung')+'</summary><p>'+x(q.options.find(o=>o.id===q.correct).text)+'</p><p>'+x(q.explanation)+'</p></details>')+'<p class="feedback" data-feedback role="status" hidden></p><button class="primary-btn next-btn" type="button" data-next hidden>'+t('Devam et','Weiter')+' →</button></section>').join('')+'</div><section class="game-result" data-result hidden><h2 tabindex="-1">'+t('Tamamladın!','Geschafft!')+'</h2><p class="score" data-score></p><p>'+t('Bir başka keşfe hazır mısın?','Bereit für eine neue Entdeckung?')+'</p><button type="button" class="primary-btn" data-restart>'+t('Tekrar oyna','Noch einmal')+'</button></section>'+transparency+'</article>';
    }
  }else if(page.kind==='search'||page.kind==='saved'){
    title=x(titles[page.kind]);desc=t('İlgini çeken içerikleri keşfet.','Entdecke interessante Beiträge.');
    body=crumb([{text:title}])+'<h1>'+title+'</h1><p>'+desc+'</p>'+(page.kind==='search'?'<div class="search-box" data-enhanced hidden><label>'+t('Başlık veya konu','Titel oder Thema')+'<input type="search" class="search-input" data-search></label></div>':'<p class="empty" data-saved-empty>'+t('Kaydedilenler yalnız bu tarayıcıda tutulur.','Die Merkliste bleibt in diesem Browser.')+'</p>')+'<div data-utility="'+page.kind+'"'+(page.kind==='saved'?' hidden':'')+'><p data-count role="status"></p>'+grid(data.stories)+'</div>';
  }else throw new Error('unknown page kind');
  return '<!doctype html><html lang="'+l+'" data-pm-fixture="1"'+(pilotReview?' data-pm-pilot="1"':'')+'><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'self\'; script-src \'self\'; img-src \'self\'; font-src data:; connect-src \'none\'; base-uri \'none\'; form-action \'none\'"><meta name="description" content="'+desc+'"><title>'+title+' — PusulaMix</title><link rel="stylesheet" href="'+design.css+'"><script defer src="'+design.js+'"></script></head><body><a class="skip" href="#main">'+t('Ana içeriğe geç','Zum Hauptinhalt')+'</a>'+header+'<main id="main" class="wrap" tabindex="-1">'+body+'</main>'+footer+'</body></html>';
}
export async function buildStaticFixture(snapshot,template,{layout,occupied=[],pilotReview=null,legacyNewsSnapshot=null}={}){
  const data=buildV31Data(snapshot);
  const legacyNews=legacyNewsSnapshot===null?null:projectLegacyNews(legacyNewsSnapshot);
  if(pilotReview!==null)validatePilotProjection(data,pilotReview);
  const pages=buildManifest(snapshot).concat(utilityPages());
  const paths=new Set(pages.map(p=>p.path));
  need(paths.size===pages.length,'route collision');
  need(!occupied.some(p=>typeof p!=='string'||paths.has(p.endsWith('/')?p:p+'/')),'legacy route collision');
  // Validate format identity from relational data; held formats are rejected instead of approximated.
  for(const s of snapshot.stories)need(formatContract(s.format_id).implemented,'format renderer held: '+s.format_id);
  const selected=chooseLayout(data,layout),design=extractTrustedDesign(template,data);
  if(pilotReview)for(const s of data.stories){const path=design.refs.get(s.art)?.slice(1);need(path&&design.files.has(path)&&sha256(design.files.get(path))===pilotReview[s.id].asset.sha256,'pilot media bytes differ');}
  const revisions=new Map(snapshot.stories.filter(r=>r.locale==='tr').map(r=>[r.story_id,r.revision]));
  const fixtureTimeById=new Map(snapshot.stories.filter(r=>r.locale==='tr').map(r=>[r.story_id,r.created_at]));
  for(const r of snapshot.stories)need(fixtureTimeById.get(r.story_id)===r.created_at,'fixture time locale mismatch');

  const parent=await mkdtemp(join(tmpdir(),'pusulamix-ssg-private-')),output=join(parent,'artifact');
  await mkdir(output);
  const all=new Map(design.files);
  for(const page of pages)all.set(page.path.slice(1)+'index.html',Buffer.from(renderStaticPage(data,{...page,revision:revisions.get(page.id)},design,selected,pilotReview,fixtureTimeById,legacyNews)));
  const allowlist={purpose:'private-fixture',files:[...all].map(([path,bytes])=>({path,sha256:sha256(bytes),fixture:true}))};
  for(const [rel,bytes] of all){
    const target=join(output,rel);await mkdir(posix.dirname(target),{recursive:true});await writeFile(target,bytes,{flag:'wx'});
  }
  const audit=await auditArtifact(output,allowlist);
  return {output,parent,pages,allowlist,audit,coverage:formatCoverage()};
}
