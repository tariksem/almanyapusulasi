'use strict';
const assert=require('node:assert/strict');
const SITE='https://almanyapusulasi.de';
const cats=[
 ['gundem','Gündem','Aktuell','News & current affairs'],
 ['bizden','Bizden','Unsere Storys','Community'],
 ['magazin','Magazin','Magazin','Culture & entertainment'],
 ['hayat','Hayat &amp; Keşfet','Leben &amp; Entdecken','Life &amp; discovery'],
 ['eglence','Eğlence','Spaß','Fun'],
 ['testler','Testler','Quiz','Quizzes']
];
const magazine=lang=>lang==='de'?'/de/pusulamix/':'/pusulamix/';
const cat=(lang,id)=>magazine(lang)+(lang==='de'?'rubrik/':'kategori/')+id+'/';
const retiredRoots=Object.fromEntries(['tr','de','en'].flatMap(lang=>{
 const p=(lang==='tr'?'':'/'+lang)+'/haberler/';
 return [p,p.slice(0,-1),p+'index.html'].map(old=>[old,magazine(lang)]);
}));
const lifeRetiredRoots=Object.fromEntries(['tr','de'].flatMap(lang=>{
 const p=(lang==='tr'?'':'/'+lang)+'/almanyada-yasam/';
 return [p,p.slice(0,-1),p+'index.html'].map(old=>[old,cat(lang,'hayat')]);
}));
function homeSection(lang,credits=''){
 const tr=lang==='tr',de=lang==='de';
 const label=tr?'Dijital dergi':de?'Digitales Magazin':'Digital magazine';
 const desc=tr?'Gündemi yakala, hayatı keşfet. Haberler, kültür, yaşam, eğlence ve testler tek bir dergide.':de?'Aktuell bleiben, Neues entdecken. Nachrichten, Kultur, Alltag, Unterhaltung und Quiz in einem Magazin.':'Explore our magazine in Turkish or German: current affairs, culture, everyday life, entertainment and quizzes.';
 const buttons=lang==='en'?'<a class="button navy" href="/pusulamix/" hreflang="tr" lang="tr">PusulaMix Türkçe</a> <a class="button navy" href="/de/pusulamix/" hreflang="de" lang="de">PusulaMix Deutsch</a>':'<a class="button navy" href="'+magazine(lang)+'">'+(tr?'Dergiyi keşfet →':'Magazin entdecken →')+'</a>';
 const links=cats.map(([id,t,d,e])=>'<a class="pm-home-category" href="'+cat(lang,id)+'"'+(lang==='en'?' hreflang="tr"':'')+'>'+ (tr?t:de?d:e)+'</a>').join('');
 return '<section class="section pm-home-integration" id="news" data-pm-home="true"><div class="shell" id="pusulamix"><div class="pm-home-panel"><div class="pm-home-intro"><p class="eyebrow">'+label+'</p><h2 class="pm-home-wordmark">Pusula<span>Mix</span></h2><p class="lead">'+desc+'</p><div class="pm-home-actions">'+buttons+'</div></div><div class="pm-home-categories" aria-label="'+(tr?'Dergi kategorileri':de?'Magazinkategorien':'Magazine categories (Turkish)')+'">'+links+'</div></div><!-- AP_HOME_NEWS_START --><!-- AP_HOME_NEWS_END --><!-- AP_HOME_CREDITS_START -->'+credits+'<!-- AP_HOME_CREDITS_END --></div></section>';
}
function integrateHome(html,lang){
 const old=/<section\b[^>]*(?:class="section news-home"|data-pm-home="true")[^>]*>[\s\S]*?<\/section>/;
 assert(old.test(html),lang+': missing home editorial section');
 const credit=html.match(/<!-- AP_HOME_CREDITS_START -->([\s\S]*?)<!-- AP_HOME_CREDITS_END -->/)?.[1]||'';
 const clean=credit.replace(/<li>[\s\S]*?<\/li>/g,s=>s.includes('Rheinpanorama_mit_Hohenzollernbr')?s:'');
 return html.replace(old,()=>homeSection(lang,clean));
}
function validateHome(html,lang){
 const block=html.match(/<section\b[^>]*data-pm-home="true"[^>]*>[\s\S]*?<\/section>/)?.[0];
 assert(block,lang+': missing PusulaMix home integration');
 assert(!/<section\b[^>]*class="block life-band"/.test(html),lang+': independent life magazine remains');
 assert(!html.includes('class="section news-home"')&&!html.includes('class="news-card"'),lang+': legacy homepage news cards remain');
 assert(block.includes('href="'+magazine(lang)+'"'),lang+': magazine entry missing');
 assert.equal((block.match(/class="pm-home-category"/g)||[]).length,6,lang+': six category links required');
 for(const [id] of cats)assert(block.includes('href="'+cat(lang,id)+'"'),lang+': missing category '+id);
 assert(!/<a\b[^>]*href="\/(?:en\/|de\/)?haberler\/"/.test(block),lang+': old portal entry remains');
 if(lang==='en')assert(block.includes('href="/de/pusulamix/" hreflang="de"')&&block.includes('href="/pusulamix/" hreflang="tr"'),'English page must identify both magazine languages');
 return 6;
}
function redirectHtml(lang,kind='news'){
 const target=kind==='life'?cat(lang,'hayat'):magazine(lang),message=lang==='de'?'Weiter zu PusulaMix':lang==='en'?'Continue to PusulaMix (Turkish / German)':'PusulaMix’e devam et';
 return '<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>PusulaMix</title><meta name="description" content="'+message+'"><meta name="robots" content="noindex,follow"><link rel="canonical" href="'+SITE+target+'"><meta http-equiv="refresh" content="0;url='+target+'"></head><body><main><h1>PusulaMix</h1><p><a href="'+target+'">'+message+'</a></p>'+(lang==='en'?'<p><a href="/de/pusulamix/" hreflang="de">Deutsch</a></p>':'')+'</main></body></html>\n';
}
// At final bundle time only, rewrite exact old hub anchors, not individual story URLs,
// canonical article metadata, feed paths, or text mentioning real news.
function rewritePortalLinks(html){
 const news=html.replace(/<a\b([^>]*?)href=(["'])(\/(?:de\/|en\/)?haberler(?:\/index\.html|\/)?)(?:#(?:news|arsiv))?\2([^>]*)>([\s\S]*?)<\/a>/gi,(all,before,q,old,after,body)=>{
  const target=retiredRoots[old];if(!target)return all;
  const strip=attrs=>attrs.replace(/\s+(?:hreflang|lang)=(["'])[^"']*\1/gi,'');
  const label=body.replace(/^(?:\s*)(?:Haberler|Tüm haberler|Haberler arşivi|Haber arşivi|Haber arşivinin tamamı|News|All news|Latest news|Nachrichten|Alle Nachrichten|Zum gesamten Nachrichtenarchiv)(?:\s*→)?\s*$/i,'PusulaMix');
  return '<a'+strip(before)+'href='+q+target+q+strip(after)+(old.startsWith('/en/')?' hreflang="tr"':'')+'>'+label+'</a>';
 });
 return news.replace(/<a\b([^>]*?)href=(["'])(\/(?:de\/)?almanyada-yasam(?:\/index\.html|\/)?)(#[^"']*)?\2([^>]*)>([\s\S]*?)<\/a>/gi,(all,before,q,old,fragment,after,body)=>{
  const target=lifeRetiredRoots[old];if(!target)return all;
  const label=body.replace(/^(?:\s*)(?:Almanya[’']da Hayat|Almanya[’']da Yaşam|Günlük Yaşam|Leben in Deutschland|Alltag in Deutschland|Alltag)(?:\s*✦)?\s*$/i,old.startsWith('/de/')?'Leben &amp; Entdecken':'Hayat &amp; Keşfet');
  return '<a'+before+'href='+q+target+(fragment||'')+q+after+'>'+label+'</a>';
 });
}
function versionAssets(html,sha){
 const version=/^[a-f0-9]{40}$/i.test(sha||'')?sha:'pm-cutover-20261206';
 return html.replace(/((?:src|href)=["'])(\/assets\/(?:js\/analytics-consent\.js|js\/i18n-ui\.js|js\/local-home-search\.js|home-v53\.css|pusulamix\/mix\.css))(\?[^"']*)?(["'])/g,(_,prefix,asset,old,quote)=>prefix+asset+'?v='+version+quote);
}
module.exports={magazine,cat,cats,retiredRoots,lifeRetiredRoots,homeSection,integrateHome,validateHome,redirectHtml,rewritePortalLinks,versionAssets};
