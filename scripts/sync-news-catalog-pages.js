// Legacy news keeps every paragraph and link in the full bulk translation catalog.
// Synchronize metadata only, without replacing any editorial sections.
const fs=require('node:fs');
const items=require('../data/news-languages.json').items;
const editorial=require('../data/news-editorial.json').items;
const site='https://almanyapusulasi.de';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
for(const [id,story] of Object.entries(items)){
 if(story.format!=='catalog')continue;
 for(const lang of ['tr','en','de']){
  const url=site+(lang==='tr'?'':'/'+lang)+'/haberler/'+id+'/';
  const file=url.slice(site.length+1)+'index.html';
  const v=story[lang],e=editorial[id];
  let html=fs.readFileSync(file,'utf8');
  // Bulk translation already strips generated recommendations. Clear the
  // same stale widget from legacy originals before active stories rebuild it.
  html=html.replace(/<aside data-ap-related="true">[\s\S]*?<\/aside>/g,'');
  // Exact metadata and consistent canonical/alternates even on the original TR page.
  html=html.replace(/<link\b[^>]*rel="alternate"[^>]*hreflang="[^"]+"[^>]*>/g,'');
  const alt=['tr','en','de','x-default'].map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+site+(l==='tr'||l==='x-default'?'':'/'+l)+'/haberler/'+id+'/">').join('');
  html=html.replace('</head>',alt+'</head>');
  html=html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(all,raw)=>{
   const schema=JSON.parse(raw);if(schema['@type']!=='NewsArticle')return all;
   Object.assign(schema,{headline:v.title,description:v.description,datePublished:story.published,dateModified:e.verifiedOn,inLanguage:lang,articleSection:v.category,mainEntityOfPage:url});
   return '<script type="application/ld+json">'+JSON.stringify(schema)+'</script>';
  });
  html=html.replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+esc(v.description)+'">');
  for(const [key,val] of [['og:title',v.title],['og:description',v.description],['og:url',url]]){
   const tag='<meta property="'+key+'" content="'+esc(val)+'">';
   const re=new RegExp('<meta property="'+key+'" content="[^"]*">','g');
   html=html.replace(re,'').replace('</head>',tag+'</head>');
  }
  fs.writeFileSync(file,html);
 }
}
console.log('Full legacy news translations synchronized with multilingual metadata');
