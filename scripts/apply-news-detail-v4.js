// Presentation-only adaptation, after news editions and licensed photos are prepared.
const fs=require('node:fs');
const photos=JSON.parse(fs.readFileSync('data/news-photos.json','utf8')).items;
const editorial=JSON.parse(fs.readFileSync('data/news-editorial.json','utf8')).items;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copy={
 tr:['Ana sayfa','Haberler','Almanya Pusulası Haber Merkezi','dk okuma','Kaydet','Bağlantıyı kopyala','Metni büyüt','Gündemden','Bu haberde','İlgili haberler','30 saniyede bu haber','Kaydedildi','Bağlantı kopyalandı','Bağlantı kopyalanamadı'],
 en:['Home','News','Almanya Pusulası Newsroom','min read','Save','Copy link','Enlarge text','Latest news','In this article','Related news','This story in 30 seconds','Saved','Link copied','Could not copy link'],
 de:['Startseite','Nachrichten','Almanya Pusulası Redaktion','Min. Lesezeit','Merken','Link kopieren','Text vergrößern','Aktuell','In diesem Artikel','Ähnliche Nachrichten','In 30 Sekunden','Gemerkt','Link kopiert','Link konnte nicht kopiert werden']
};
const plain=s=>s.replace(/<[^>]+>/g,' ').replace(/&[^;]+;/g,' ').replace(/\s+/g,' ').trim();
const today=process.env.NEWS_AS_OF||new Date().toISOString().slice(0,10);
const entries=[];
for(const lang of ['tr','en','de']){
 const prefix=lang==='tr'?'':lang+'/';
 const dir=prefix+'haberler';
 for(const slug of fs.readdirSync(dir)){
  const file=dir+'/'+slug+'/index.html';
  if(!fs.existsSync(file))continue;
  const html=fs.readFileSync(file,'utf8');
  const schemas=[...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].flatMap(m=>{const s=JSON.parse(m[1]);return s['@graph']||[s]});
  const schema=schemas.find(s=>s['@type']==='NewsArticle');
  if(schema)entries.push({lang,prefix,slug,file,html,schema,active:editorial[slug]?.state==='published'&&(!editorial[slug].expiresOn||editorial[slug].expiresOn>=today)&&(!editorial[slug].reviewBy||editorial[slug].reviewBy>=today)});
 }
}
let count=0;
for(const item of entries){
 const {lang,prefix,slug,file,html,schema}=item;
 if(html.includes('data-news-detail-v4'))continue;
 const match=html.match(/<main\b[^>]*>\s*<article class="article">([\s\S]*?)<\/article>\s*<\/main>/i);
 if(!match)throw Error('Unexpected news layout: '+file);
 const c=copy[lang], category=esc(schema.articleSection||c[1]);
 let body=match[1];
 const heading=body.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/i);
 if(!heading)throw Error('Missing title: '+file);
 body=body.replace(heading[0],'');
 const meta=body.match(/<div class="article-meta">[\s\S]*?<\/div>/i);
 if(meta)body=body.replace(meta[0],'');
 const badge=body.match(/^\s*<span class="badge">[\s\S]*?<\/span>/i);
 if(badge)body=body.replace(badge[0],'');
 const hero=body.match(/<figure\b[^>]*data-news-photo="licensed"[^>]*>[\s\S]*?<\/figure>/i)||body.match(/<figure\b[^>]*>[\s\S]*?<\/figure>/i);
 if(hero)body=body.replace(hero[0],'');
 const minutes=Math.max(1,Math.ceil(plain(body).split(/\s+/).length/200));
 const headings=[];
 body=body.replace(/<h2(\b[^>]*)>([\s\S]*?)<\/h2>/gi,(all,attrs,label)=>{
  const id=attrs.match(/\bid="([^"]+)"/)?.[1]||'news-section-'+(headings.length+1);
  headings.push({id,label:plain(label)});
  return '<h2'+attrs+(attrs.includes('id=')?'':' id="'+id+'"')+'>'+label+'</h2>';
 });
 body=body.replace(/<div class="info-box">/, '<div class="info-box"><div class="nd-summary-label">'+c[10]+'</div>');
 const candidates=entries.filter(e=>e.active&&e.lang===lang&&e.slug!==slug).sort((a,b)=>Number(b.schema.articleSection===schema.articleSection)-Number(a.schema.articleSection===schema.articleSection)||String(b.schema.datePublished).localeCompare(String(a.schema.datePublished)));
 const card=e=>{
  const photo=photos[e.slug];
  const image=photo?'<img src="'+esc(photo.image)+'" alt="" loading="lazy" decoding="async" width="1200" height="675">':'';
  const credit=photo?'<small class="nd-credit"><a href="'+esc(photo.page)+'" target="_blank" rel="noopener noreferrer">'+esc(photo.author)+'</a> · <a href="'+esc(photo.licenseUrl)+'" target="_blank" rel="noopener noreferrer">'+esc(photo.license)+'</a></small>':'';
  return '<div class="nd-card"><a class="nd-related" href="/'+e.prefix+'haberler/'+esc(e.slug)+'/"><div><span class="nd-eyebrow">'+esc(e.schema.articleSection||c[1])+'</span><strong>'+esc(e.schema.headline)+'</strong><span class="nd-date">'+esc(String(e.schema.datePublished||'').slice(0,10))+'</span></div>'+image+'</a>'+credit+'</div>';
 };
 const rail='<aside class="nd-rail"><section class="nd-railbox"><div class="nd-rail-title" role="heading" aria-level="2">'+c[7]+'</div>'+candidates.slice(0,4).map(card).join('')+'</section>'+(headings.length?'<nav class="nd-railbox nd-contents" aria-label="'+c[8]+'"><div class="nd-rail-title" role="heading" aria-level="2">'+c[8]+'</div>'+headings.map(h=>'<a href="#'+esc(h.id)+'">'+esc(h.label)+'</a>').join('')+'</nav>':'')+'</aside>';
 const more='<section class="nd-more"><div class="nd-rail-title" role="heading" aria-level="2">'+c[9]+'</div><div class="nd-more-grid">'+candidates.slice(4,7).map(card).join('')+'</div></section>';
 const main='<main class="ap-news-v4-detail" data-news-detail-v4><div class="nd-progress" aria-hidden="true"></div><nav class="nd-crumb" aria-label="'+c[1]+'"><a href="/'+prefix+'">'+c[0]+'</a> › <a href="/'+prefix+'haberler/">'+c[1]+'</a> › <span>'+category+'</span></nav><div class="nd-masthead"><span class="nd-tag">'+category+'</span>'+heading[0]+'<p class="nd-dek">'+esc(schema.description)+'</p></div><div class="nd-byline"><div class="nd-author"><strong>'+c[2]+'</strong><span>'+esc(schema.datePublished?.slice(0,10))+' · '+minutes+' '+c[3]+'</span>'+(meta?meta[0]:'')+'</div><div class="nd-actions" data-saved="'+c[11]+'" data-copied="'+c[12]+'" data-copy-error="'+c[13]+'"><button type="button" data-save aria-pressed="false">☆ '+c[4]+'</button><button type="button" data-copy>'+c[5]+'</button><button type="button" data-size aria-label="'+c[6]+'" aria-pressed="false">A+</button><span role="status" class="nd-feedback"></span></div></div><div class="nd-layout"><article class="article nd-article">'+(hero?'<div class="nd-hero">'+hero[0]+'</div>':'')+'<div class="nd-body">'+body+'</div></article>'+rail+'</div>'+more+'</main>';
 const output=html.replace(match[0],main).replace(/<\/head>/i,'<link rel="stylesheet" href="/assets/fonts/news-v4/fonts.css"><link rel="stylesheet" href="/assets/news-detail-v4.css"><script defer src="/assets/js/news-detail-v4.js"></script></head>');
 fs.writeFileSync(file,output);count++;
}
console.log('News detail V4 applied to '+count+' editions ('+entries.length+' total).');
