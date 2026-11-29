const fs=require('node:fs');
const {items}=JSON.parse(fs.readFileSync('data/news-languages.json','utf8'));
const photos=JSON.parse(fs.readFileSync('data/news-photos.json','utf8')).items;
const editorial=JSON.parse(fs.readFileSync('data/news-editorial.json','utf8')).items;
const SITE='https://almanyapusulasi.de';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const languages=['tr','en','de'];
const copy={
 tr:['Kaynak','Yayın','Kaynak tarihi','Son kaynak kontrolü','Tüm haberlere dön','Ana sayfa','Konum'],
 en:['Source','Published','Source date','Last source check','All news','Homepage','Location'],
 de:['Quelle','Veröffentlicht','Quellendatum','Letzte Quellenprüfung','Alle Nachrichten','Startseite','Ort']
};
const route=(l,id)=> (l==='tr'?'':'/'+l)+'/haberler/'+(id?id+'/':'');
let count=0;
for(const [id,story] of Object.entries(items)){
 if(story.format!=='report')continue;
 const e=editorial[id],photo=photos[id];
 if(!e||!photo)throw Error('Missing report editorial or image record: '+id);
 for(const lang of languages){
  const v=story[lang],labels=copy[lang],url=SITE+route(lang,id),image=SITE+photo.image;
  const hreflang=languages.concat('x-default').map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+SITE+route(l==='x-default'?'tr':l,id)+'">').join('');
  const schema={'@context':'https://schema.org','@type':'NewsArticle',headline:v.title,description:v.description,datePublished:story.published,dateModified:e.verifiedOn,inLanguage:lang,articleSection:v.category,mainEntityOfPage:url,isAccessibleForFree:true,publisher:{'@type':'Organization',name:'Almanya Pusulası',url:SITE+'/'},image:[image],citation:story.additionalSources?[story.source,...story.additionalSources.map(s=>s.url)]:story.source};
  if(story.city)schema.contentLocation={'@type':'Place',name:story.city+', '+story.state};
  const metadata='<div class="article-meta">'+esc(v.category)+' · '+labels[1]+': '+story.published+' · '+labels[2]+': '+story.sourceDate+' · '+labels[3]+': '+e.verifiedOn+(story.city?' · '+labels[6]+': '+esc(story.city+', '+story.state):'')+'</div>';
  const extraSources=(story.additionalSources||[]).map(s=>'<p><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.name)+' · '+(s.dateType==='checked'?labels[3]+': ':'')+esc(s.date)+'</a></p>').join('');
  const html='<!DOCTYPE html><html lang="'+lang+'"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>'+esc(v.title)+' | Almanya Pusulası</title><meta name="description" content="'+esc(v.description)+'"><meta property="og:image" content="'+image+'"><link rel="canonical" href="'+url+'">'+hreflang+'<meta property="og:type" content="article"><meta property="og:title" content="'+esc(v.title)+'"><meta property="og:description" content="'+esc(v.description)+'"><meta property="og:url" content="'+url+'"><link rel="stylesheet" href="/assets/style.css"><link rel="stylesheet" href="/assets/news.css"><link rel="icon" href="/favicon.ico"><script defer src="/assets/js/analytics-consent.js"></script><script type="application/ld+json">'+JSON.stringify(schema)+'</script></head><body><header class="site-header"></header><main class="article-wrap"><article class="article"><h1>'+esc(v.title)+'</h1>'+metadata+'<div class="info-box"><p>'+esc(v.description)+'</p></div><h2>'+esc(v.heading)+'</h2>'+v.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')+'<h2>'+labels[0]+'</h2><p><a href="'+esc(story.source)+'" target="_blank" rel="noopener noreferrer">'+esc(story.sourceName)+' · '+story.sourceDate+'</a></p>'+extraSources+'<p><a href="'+route(lang)+'">'+labels[4]+'</a> · <a href="'+(lang==='tr'?'/':'/'+lang+'/')+'">'+labels[5]+'</a></p></article></main><footer class="footer"></footer></body></html>';
  const file=route(lang,id).slice(1)+'index.html';
  fs.mkdirSync(file.slice(0,file.lastIndexOf('/')),{recursive:true});fs.writeFileSync(file,html);count++;
 }
}
console.log('Rendered '+count+' independently authored tr/en/de news report pages');
