/** Read-only adapter for the existing news catalogue; never writes/releases legacy news.
 * Article metadata must be extracted from the corresponding pinned repository pages.
 * Repository verification is not a live HTTP or independent editorial review. */
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
const ORIGIN='https://almanyapusulasi.de';
const slug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const text=s=>typeof s==='string'&&s.trim().length>0;
const localePath=(locale,id)=>(locale==='tr'?'/':'/de/')+'haberler/'+id+'/';
/** Read only a trusted local checkout; caller pins repoSha to the actual checkout. */
export async function loadLegacyNewsSnapshot(checkoutRoot,{repoSha,asOf}){
 const json=async path=>JSON.parse(await readFile(join(checkoutRoot,path),'utf8'));
 const editorial=(await json('data/news-editorial.json')).items,catalog=(await json('data/news-languages.json')).items,articles=[];
 for(const [id,e] of Object.entries(editorial)){
  if(!slug.test(id)||e?.state!=='published')continue;
  for(const locale of ['tr','de']){
   const path=localePath(locale,id).slice(1)+'index.html';
   let html;try{html=await readFile(join(checkoutRoot,path),'utf8');}catch(error){if(error.code==='ENOENT')continue;throw error;}
   const canonical=html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i)?.[1];
   const schemas=[];
   for(const match of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
    try{const data=JSON.parse(match[1]);schemas.push(...(Array.isArray(data)?data:Array.isArray(data?.['@graph'])?data['@graph']:[data]));}catch{/* Unusable metadata cannot create an eligible news card. */}
   }
   const news=schemas.filter(x=>x?.['@type']==='NewsArticle');
   if(news.length===1)articles.push({id,locale,path,canonical,article:news[0]});
  }
 }
 return {repoSha,asOf,editorial,catalog,articles};
}
export function projectLegacyNews({repoSha,asOf,editorial,catalog,articles}){
 if(!/^[a-f0-9]{40}$/.test(repoSha)||!date(asOf)||!editorial||!catalog||!Array.isArray(articles))throw Error('invalid news snapshot');
 const pairs=new Map(),duplicate=new Set();
 for(const a of articles){
  if(!a||!slug.test(a.id)||!['tr','de'].includes(a.locale))continue;
  const key=a.id+':'+a.locale;
  if(pairs.has(key))duplicate.add(a.id);else pairs.set(key,a);
 }
 const rows=[];
 for(const [id,e] of Object.entries(editorial)){
  if(!slug.test(id)||!e||e.state!=='published'||duplicate.has(id))continue;
  if((e.reviewBy&&(!date(e.reviewBy)||e.reviewBy<asOf))||(e.expiresOn&&(!date(e.expiresOn)||e.expiresOn<asOf)))continue;
  if(!date(e.verifiedOn)||e.verifiedOn>asOf||!text(e.source)||!/^https:\/\//.test(e.source))continue;
  const published=catalog[id]?.published;
  if(!date(published)||published>asOf)continue;
  const copies={};
  for(const locale of ['tr','de']){
   const p=localePath(locale,id),r=pairs.get(id+':'+locale),m=r?.article;
   if(!r||r.error||r.path!==p.slice(1)+'index.html'||r.canonical!==ORIGIN+p||typeof m?.datePublished!=='string'||m.datePublished.slice(0,10)!==published||!text(m.headline)||!text(m.description))break;
   copies[locale]={url:ORIGIN+p,title:m.headline,description:m.description,category:text(m.articleSection)?m.articleSection:(locale==='tr'?'Haber':'Nachrichten')};
  }
  if(!copies.tr||!copies.de)continue;
  rows.push({id,published,topic:e.topic||'general',copies});
 }
 rows.sort((a,b)=>b.published.localeCompare(a.published)||(a.id<b.id?-1:a.id>b.id?1:0));
 return {repoSha,asOf,latest:rows.slice(0,10)};
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const d=(str,lang)=>new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(str+'T12:00:00Z'));
export function renderLegacyNews(feed,locale,kind,categoryUrl){
 if(!feed?.latest?.length)return '';
 const tr=locale==='tr',t=(a,b)=>tr?a:b,rows=feed.latest;
 const info=r=>'<div class="pm-news-meta"><span>'+esc(r.copies[locale].category)+'</span><time datetime="'+esc(r.published)+'">'+esc(d(r.published,locale))+'</time></div>';
 const title=r=>esc(r.copies[locale].title),desc=r=>esc(r.copies[locale].description),url=r=>esc(r.copies[locale].url);
 const link=(r,body,cls)=>'<a class="'+cls+'" data-legacy-news="'+esc(r.id)+'" href="'+url(r)+'" target="_blank" rel="noopener noreferrer">'+body+'</a>';
 const note='<p class="pm-news-note">'+t('Mevcut haber kataloğu · Son kayıt: ','Bestehender Nachrichtenkatalog · Neuester Eintrag: ')+esc(d(rows[0].published,locale))+t(' · Arşiv adresleri korunuyor.',' · Bestehende URLs bleiben erhalten.')+'</p>';
 if(kind==='home'){
  const [lead,...rest]=rows,highlights=[],topics=new Set([lead.topic]);
  for(const r of rest)if(!topics.has(r.topic)&&highlights.length<2){highlights.push(r);topics.add(r.topic)}
  const other=rest.filter(r=>!highlights.includes(r));
  return '<section class="pm-news-home" data-news-first><div class="pm-news-heading"><h1>'+t('Gündem','Aktuell')+'</h1><a href="'+esc(categoryUrl)+'">'+t('Tüm haberler','Alle Nachrichten')+' →</a></div>'+note+'<div class="pm-news-layout"><div class="pm-news-main">'+link(lead,info(lead)+'<h2>'+title(lead)+'</h2><p>'+desc(lead)+'</p><span class="pm-news-read">'+t('Haberi oku','Artikel lesen')+' →</span>','pm-news-lead')+'<div class="pm-news-highlights">'+highlights.map(r=>link(r,info(r)+'<h3>'+title(r)+'</h3>','pm-news-highlight')).join('')+'</div></div><aside class="pm-news-latest"><h2>'+t('Son haberler','Neueste Nachrichten')+'</h2>'+other.map(r=>link(r,info(r)+'<h3>'+title(r)+'</h3>','pm-news-item')).join('')+'</aside></div></section>';
 }
 if(kind!=='category')throw Error('invalid news surface');
 const n=rows.length;
 return '<section class="pm-category-slider pm-news-carousel" data-category-slider aria-labelledby="latest-slider-heading"><div class="pm-slider-head"><div><h2 id="latest-slider-heading">'+t('En yeni haberler','Neueste Nachrichten')+'</h2>'+note+'</div><div class="pm-slider-status"'+(n>1?' data-enhanced hidden':'')+'><span data-slider-count aria-live="off">1 / '+n+'</span>'+(n>1?'<button type="button" class="pm-slider-toggle" data-slider-pause aria-label="'+t('Otomatik geçişi duraklat','Automatischen Wechsel pausieren')+'" aria-pressed="false" data-playing="true"></button>':'')+'</div></div><div class="pm-slider-stage" data-slider-stage>'+rows.map((r,i)=>'<a class="pm-slider-slide pm-news-text-slide" data-slider-slide data-slide-index="'+i+'" data-slide-story="'+esc(r.id)+'" data-legacy-news="'+esc(r.id)+'" href="'+url(r)+'" target="_blank" rel="noopener noreferrer"><div class="pm-news-slide-number" aria-hidden="true">'+String(i+1).padStart(2,'0')+'</div><div class="pm-slider-copy">'+info(r)+'<h3>'+title(r)+'</h3><p>'+desc(r)+'</p><span class="pm-slider-read">'+t('Haberi oku','Artikel lesen')+' →</span></div></a>').join('')+(n>1?'<button type="button" class="pm-slider-arrow pm-slider-prev" data-slider-prev data-enhanced hidden aria-label="'+t('Önceki haber','Vorherige Meldung')+'">‹</button><button type="button" class="pm-slider-arrow pm-slider-next" data-slider-next data-enhanced hidden aria-label="'+t('Sonraki haber','Nächste Meldung')+'">›</button>':'')+'</div>'+(n>1?'<div class="pm-slider-controls" data-enhanced hidden>'+rows.map((r,i)=>'<button type="button" data-slider-go="'+i+'" aria-label="'+t('Haber','Meldung')+' '+(i+1)+': '+title(r)+'"'+(i===0?' aria-current="true"':'')+'>'+(i+1)+'</button>').join('')+'</div>':'')+'</section><div class="pm-news-archive-grid">'+rows.map(r=>link(r,info(r)+'<h3>'+title(r)+'</h3>','pm-news-item')).join('')+'</div>';
}
