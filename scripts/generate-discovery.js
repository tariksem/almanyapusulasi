const fs=require('node:fs');
const cp=require('node:child_process');
const {metaDescription}=require('./news-meta.js');
const SITE='https://almanyapusulasi.de';
const {magazine}=require('./pusulamix/portal-cutover.cjs');
const editorial=JSON.parse(fs.readFileSync('data/news-editorial.json','utf8')).items;
const photoRegistry=JSON.parse(fs.readFileSync('data/news-photos.json','utf8')).items;
const photoCard=(n)=>{const slug=new URL(n.url).pathname.split('/').filter(Boolean).at(-1);const item=photoRegistry[slug];if(!item)return '<div class="news-card-photo ap-news-topic-art" aria-hidden="true"><span>'+escape(n.category||'Almanya')+'</span></div>';return '<div class="news-card-photo"><img src="'+escape(item.image)+'" alt="'+escape(item.alt)+'" loading="lazy" decoding="async" width="1200" height="675"></div>';};
const today=(process.env.NEWS_AS_OF||new Date().toISOString().slice(0,10));
// The deployment pipeline supplies a verified immutable D1 release. Ordinary PR QA
// can still render the legacy baseline for parity until production D1 cutover.
const snapshotPath=process.env.PUSULAMIX_D1_SNAPSHOT;
if(process.env.PUSULAMIX_REQUIRE_D1==='1'&&!snapshotPath)throw Error('Required PusulaMix D1 snapshot missing; refuse to build');
if(snapshotPath){
  const {readEnvelope,restoreArticles}=require('./pusulamix/d1-publication.cjs');
  const release=readEnvelope(snapshotPath);
  if(release.publication.asOf!==today)throw Error('PusulaMix D1 snapshot is not from this publication day; retain preceding live release');
  restoreArticles(process.cwd(),release.publication);
  require('./pusulamix/public-build.cjs').build({asOf:release.publication.asOf,publication:release.publication,dataRelease:release.id});
}else require('./pusulamix/public-build.cjs').build({asOf:today});
const editorialState=n=>{const slug=new URL(n.url).pathname.split('/').filter(Boolean).at(-1);const item=editorial[slug];if(!item)throw new Error('Missing editorial record: '+slug);return {...item,state:item.state==='published'&&item.expiresOn&&item.expiresOn<today?'archived':item.state};};

const files=cp.execSync('git ls-files',{encoding:'utf8'}).trim().split(/\r?\n/);
// Generated and reviewed translations are produced before discovery; include them in sitemap.
const generatedLocales=require('./i18n-registry.js').localizedFiles();
for(const file of generatedLocales){if(!fs.existsSync(file))throw new Error('Missing generated translated page: '+file);if(!files.includes(file))files.push(file);}

// Apply the shared rendering stylesheet to standalone pages without style.css.
 // Both production builds run this after locale generation, including noindex demos.
for(const file of files.filter(f=>f.endsWith('.html'))){
  const html=fs.readFileSync(file,'utf8');
  if(!/<\/head>/i.test(html)||html.includes('/assets/style.css')||html.includes('/assets/font-rendering.css'))continue;
  fs.writeFileSync(file,html.replace(/<\/head>/i,'<link rel="stylesheet" href="/assets/font-rendering.css">\n</head>'));
}
const changed=new Set(cp.execSync('git diff --name-only HEAD',{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim().split(/\r?\n/));
const escape=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const redirects=new Map(fs.readFileSync('_redirects','utf8').split(/\r?\n/).map(l=>l.trim().split(/\s+/)).filter(a=>a.length===3&&a[0].startsWith('/')&&/^30[18]$/.test(a[2])).map(a=>[a[0],a[1]]));
const groups=['priority','migration','family','finance-housing','career','commercial','tools','news'];
const memberships=new Map();
const lastmods=new Map();
for(const group of groups){
  const text=fs.readFileSync('sitemap-'+group+'.xml','utf8');
  for(const m of text.matchAll(/<url\s*>([\s\S]*?)<\/url\s*>/g)){
    const url=m[1].match(/<loc\s*>([^<]+)<\/loc\s*>/)?.[1];
    if(url&&!memberships.has(url))memberships.set(url,group);
    const date=m[1].match(/<lastmod\s*>([^<]+)<\/lastmod\s*>/)?.[1];
    if(date&&(!lastmods.has(url)||date>lastmods.get(url)))lastmods.set(url,date);
  }
}
const pages=[];
const news=[];
for(const file of files.filter(f=>f==='index.html'||f.endsWith('/index.html'))){
  const html=fs.readFileSync(file,'utf8');
  const path=file==='index.html'?'/':'/'+file.slice(0,-10);
  if(redirects.has(path)||/<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html))continue;
  const canonical=html.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)/i)?.[1];
  if(canonical!==SITE+path)continue;
  const schemas=[...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map(m=>JSON.parse(m[1]));
  const nodes=schemas.flatMap(s=>s['@graph']||[s]);
  const article=nodes.find(s=>s['@type']==='NewsArticle');
  if(article){const e=editorialState({url:canonical});if(e.state!=='published'||(e.reviewBy&&e.reviewBy<today))continue;}
  const modified=nodes.map(s=>s.dateModified||s.datePublished).filter(Boolean).sort().at(-1)?.slice(0,10);
  const date=[modified,lastmods.get(canonical),changed.has(file)?new Date().toISOString().slice(0,10):null].filter(Boolean).sort().at(-1);
  pages.push({url:canonical,path,date});
  if(article&&/^\/(?:en\/|de\/)?haberler\//.test(path)){
    news.push({url:canonical,title:article.headline,description:article.description||metaDescription(html)||'',date:article.datePublished,modified:article.dateModified||article.datePublished,category:article.articleSection||'Gündem'});
  }
}
pages.sort((a,b)=>a.url.localeCompare(b.url));
function classify(p){
  if(/^\/(?:de\/)?pusulamix\//.test(p.path))return 'priority';
  if(/^\/(?:en\/|de\/)?haberler\//.test(p.path))return 'news';
  if(memberships.has(p.url))return memberships.get(p.url);
  if(/hesaplayici|araci|motoru|kontrolu|planlayici|kontrol-paneli/.test(p.path))return 'tools';
  if(/karsilastirma|versicherung|strom|internet-tarife|girokonto|kredit/.test(p.path))return 'commercial';
  if(/kindergeld|kinderzuschlag|eltern|kinder|kita|aile|mutterschutz/.test(p.path))return 'family';
  if(/blue-card|chancenkarte|vatandas|denklik|goc|gelis|sperrkonto/.test(p.path))return 'migration';
  if(/kariyer|meslek|ausbildung|fahrer|elektroniker|almanca|schulbegleiter|lagerhelfer|sachbearbeiter/.test(p.path))return 'career';
  return 'finance-housing';
}
for(const group of groups){
  const body=pages.filter(p=>classify(p)===group).map(p=>'  <url><loc>'+escape(p.url)+'</loc>'+(p.date?'<lastmod>'+escape(p.date)+'</lastmod>':'')+'</url>').join('\n');
  fs.writeFileSync('sitemap-'+group+'.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+body+'\n</urlset>\n');
}
// The news hub promises publication-date order; editing old articles must not
// make September stories appear newer than genuinely new November reporting.
news.sort((a,b)=>b.date.localeCompare(a.date)||b.modified.localeCompare(a.modified)||a.url.localeCompare(b.url));
const activeNews=news.filter(n=>{const e=editorialState(n);return e.state==='published'&&(!e.reviewBy||e.reviewBy>=today);});
const archiveNews=news.filter(n=>!activeNews.includes(n));
for(const [lang,prefix,title,description] of [['tr','','Haberler','Almanya’dan güncel haberler'],['en','en/','News','Current news from Germany'],['de','de/','Nachrichten','Aktuelle Nachrichten aus Deutschland']]){
 const local=activeNews.filter(n=>new URL(n.url).pathname.startsWith('/'+prefix+'haberler/'));
 const items=local.map(n=>'<item><title>'+escape(n.title)+'</title><link>'+escape(n.url)+'</link><guid isPermaLink="true">'+escape(n.url)+'</guid><pubDate>'+new Date(n.date).toUTCString()+'</pubDate><category>'+escape(n.category)+'</category><description>'+escape(n.description)+'</description></item>').join('\n');
 const file=prefix+'rss.xml';
 fs.writeFileSync(file,'<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Almanya Pusulası — '+title+'</title><link>'+SITE+magazine(lang)+'</link><description>'+description+'</description><language>'+lang+'</language>'+ (local.length?'<lastBuildDate>'+new Date(local[0].date).toUTCString()+'</lastBuildDate>':'')+'\n'+items+'\n</channel></rss>\n');
}
fs.writeFileSync('scripts/redirect-map.json',JSON.stringify(Object.fromEntries(redirects),null,2)+'\n');
console.log('Generated '+pages.length+' unique sitemap URLs, '+activeNews.length+' active news, '+archiveNews.length+' archive/review items.');
module.exports={pages,news};
