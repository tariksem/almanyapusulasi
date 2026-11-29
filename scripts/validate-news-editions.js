const fs=require('node:fs');
const assert=require('node:assert/strict');
const {segmentId,translationEntry}=require('./bulk-i18n-lib.js');
const {metaDescription}=require('./news-meta.js');
const data=JSON.parse(fs.readFileSync('data/news-languages.json','utf8'));
const editorial=JSON.parse(fs.readFileSync('data/news-editorial.json','utf8')).items;
const SITE='https://almanyapusulasi.de';
const digits=s=>(String(s).match(/\d+/g)||[]).sort();

// Regression: a double-quoted description must preserve internal Turkish apostrophes.
const electricityHtml=fs.readFileSync('haberler/strom-netzentgelte-2027/index.html','utf8');
assert.equal(metaDescription(electricityHtml),
  data.revisions['strom-netzentgelte-2027'][0].tr,
  'Turkish apostrophe must not truncate the reviewed source summary');
assert.equal(metaDescription(`<meta name="description" content="Kasım'da karar açıklandı">`),
  "Kasım'da karar açıklandı");
assert.equal(metaDescription(`<meta content='Quoted "text" inside description' name='description'>`),
  'Quoted "text" inside description');
for(const id of ['arbeitsrechtspaket-2026-befristung','rentenbericht-2026-beitrag-2027','elterngeld-reform-2027-entwurf','deutschlandticket-2027-preis','sozialversicherung-grenzen-2027'])assert.ok(data.items[id],id+' previously reviewed edition missing');
const officialDomains=new Set(['www.bund-naturschutz.de','www.mpg.de','www.mpi-halle.mpg.de','www.deutsches-museum.de','www.deutschebahn.com','www.bibb.de','mleuv.brandenburg.de','televisionale.de','www.bundesnetzagentur.de','bafin.de','bundespolizei.de','www.datenschutzkonferenz-online.de','www.dlr.de','datencenter.dfb.de','www.deutscher-engagementpreis.de','mwtek.rlp.de','mobilitaet.bayern.de','www.baden-wuerttemberg.de','www.zoo-schwerin.de','www.brandenburg.de','stellenmarkt.saarbruecken.de','www.stk.niedersachsen.de','www.schleswig-holstein.de','halle.de','brandenburg.de','www.dhb.de','statistik.thueringen.de','www.medienservice.sachsen.de','www.destatis.de','www.bundesregierung.de','www.bundestag.de','www.bmas.de','www.bundesgesundheitsministerium.de','www.arbeitsagentur.de','www.berlin.de','frankfurt.de','www.stuttgart.de','www.stadt-koeln.de','digitalfunk.hessen.de','www.mvg.de','www.hamburg.de','www.mainz.de','bi.mainz.de','rathaus.rostock.de','www.sprengel-museum.de','polizei.brandenburg.de','www.magdeburg.de','mil.brandenburg.de','www.sbahn-hannover.de','www.saarbruecken.de','lbm.rlp.de','www.lfu.bayern.de']);
const reportDomains=new Set(['www.deutschlandfunk.de','www.presseportal.de','www.bunte.de','www.ndr.de','www.zdfheute.de','www.tagesschau.de','www.br.de','www.sportschau.de','www.butenunbinnen.de','www.mdr.de','www.sr.de']);
for(const [slug,story] of Object.entries(data.items)){
  assert.match(slug,/^[a-z0-9-]+$/);
  const status=editorial[slug];
  assert.ok(status,slug+' must have editorial record');
  if(story.format==='catalog'){
    const catalog=require('./load-bulk-translation-catalog.js')();
    assert.ok(catalog.pages['haberler/'+slug],slug+' missing full legacy translation route');
    const sectionCounts=[];
    for(const lang of ['tr','en','de']){
      const file=(lang==='tr'?'':lang+'/')+'haberler/'+slug+'/index.html', html=fs.readFileSync(file,'utf8');
      const url=SITE+(lang==='tr'?'':'/'+lang)+'/haberler/'+slug+'/';
      const article=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
      assert.equal(article.inLanguage,lang);assert.equal(article.mainEntityOfPage,url);
      assert.equal(article.headline,story[lang].title);assert.equal(article.description,story[lang].description);
      assert.equal(article.dateModified,status.verifiedOn);assert.equal(article.datePublished,story.published);
      assert.equal(article.articleSection,story[lang].category);
      for(const l of ['tr','en','de'])assert.ok(html.includes('hreflang="'+l+'" href="'+SITE+(l==='tr'?'':'/'+l)+'/haberler/'+slug+'/">'),file+' missing locale alternate');
      sectionCounts.push((html.match(/<h[2-3]\b/g)||[]).length);
    }
    assert.ok(sectionCounts[0]>=4&&sectionCounts.every(n=>n===sectionCounts[0]),slug+' legacy section parity');
    assert.equal(status.source,story.source);assert.equal(status.legalStatus,story.legalStatus);
    continue;
  }
  assert.equal(status.source,story.source,slug+' official source mismatch');
  assert.equal(status.sourceDate,story.sourceDate,slug+' official event date mismatch');
  // Individual editions can be re-verified after the original batch date.
  // Reject stale verification, but do not require unrelated articles to share one date.
  assert.ok(status.verifiedOn>=data.verifiedOn,slug+' verification predates the reviewed batch');
  assert.ok(status.verifiedOn>=story.sourceDate,slug+' verification precedes official source date');
  assert.equal(status.legalStatus,story.legalStatus);
  assert.ok(status.reviewBy>=data.verifiedOn,slug+' review date expired');
  const hostname=new URL(story.source).hostname;
  assert.ok(officialDomains.has(hostname)||(hostname==='www.presseportal.de'&&story.source.startsWith('https://www.presseportal.de/blaulicht/pm/70139/')&&story.sourceName==='Bundespolizeiinspektion Kaiserslautern')||(story.format==='report'&&story.legalStatus==='reported_event'&&reportDomains.has(hostname)),slug+' lacks approved primary or reporting source');
  if(story.format==='report'){
    assert.match(story.sourceDate,/^\d{4}-\d{2}-\d{2}$/);
    assert.ok(story.sourceDate<=story.published,slug+' source date is after publication');
    assert.ok(story.sourceName&&story.reviewBy>=story.sourceDate);
    if(story.city)assert.ok(story.state&&status.city===story.city&&status.region===story.state);
  }
  for(const field of ['title','description','category']){
    const tr=story.tr[field];
    assert.ok(tr&&story.en[field]&&story.de[field],slug+' missing '+field);
    const item=translationEntry(tr,{});
    assert.ok(item,slug+' source has no registered translation: '+field);
    assert.equal(segmentId(item.tr),segmentId(tr),slug+' source identity changed');
    for(const lang of ['en','de']){
      assert.equal(item[lang],story[lang][field],slug+' translation drift: '+lang+' '+field);
      const trDigits=digits(tr),targetDigits=digits(item[lang]);
      for(const number of new Set(trDigits))
        assert.ok(targetDigits.filter(d=>d===number).length>=trDigits.filter(d=>d===number).length,
          slug+' '+lang+' lost numeric fact '+number+' in '+field);
    }
  }
  for(const lang of ['tr','en','de']){
    const path=(lang==='tr'?'':lang+'/')+'haberler/'+slug+'/index.html';
    const html=fs.readFileSync(path,'utf8');
    const expectedUrl=SITE+(lang==='tr'?'/':'/'+lang+'/')+'haberler/'+slug+'/';
    assert.ok(html.includes('<html lang="'+lang+'">'),path+' language marker');
    assert.ok(html.includes('<link rel="canonical" href="'+expectedUrl+'">'),path+' canonical');
    assert.ok(html.includes('hreflang="tr"')&&html.includes('hreflang="en"')&&html.includes('hreflang="de"'),path+' locale alternates');
    assert.ok(html.includes(story.source),path+' official primary source');
    const json=html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(json,path+' missing structured news data');
    const article=JSON.parse(json[1]);
    assert.equal(article['@type'],'NewsArticle');
    assert.equal(article.inLanguage,lang);
    assert.equal(article.mainEntityOfPage,expectedUrl);
    assert.equal(article.headline,story[lang].title);
    assert.equal(article.description,story[lang].description);
    assert.equal(article.datePublished,story.published);
    assert.equal(article.dateModified,status.verifiedOn,path+' article modification date must match its editorial verification');
    assert.equal((html.match(/<h1\b/g)||[]).length,1,path+' h1');
    if(story.format==='report'){
      const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      const v=story[lang];assert.ok(v.heading&&v.paragraphs.length>=3,slug+' incomplete editorial report');
      assert.equal(v.paragraphs.length,story.tr.paragraphs.length,slug+' paragraph parity');
      assert.equal((html.match(/<h2\b/g)||[]).length,2,path+' report sections');
      for(const paragraph of [v.description,v.heading,...v.paragraphs])assert.ok(html.includes(esc(paragraph)),path+' missing authored content');
      assert.ok(html.includes(story.sourceDate),path+' source date missing');
      for(const extra of story.additionalSources||[]){assert.ok(/^https:\/\//.test(extra.url)&&/^\d{4}-\d{2}-\d{2}$/.test(extra.date));assert.ok(html.includes(esc(extra.url))&&html.includes(extra.date),path+' supplementary source missing');}
      if(story.city)assert.equal(article.contentLocation.name,story.city+', '+story.state);
    }else{
      assert.equal((html.match(/<h2\b/g)||[]).length,5,path+' sections');
      assert.equal((html.match(/<li>/g)||[]).length,3,path+' action steps');
      assert.ok(html.includes(story[lang].status),path+' legal-status banner');
    }
  }
}
for(const [slug,patches] of Object.entries(data.revisions||{})){
  const original=fs.readFileSync('haberler/'+slug+'/index.html','utf8');
  assert.equal(editorial[slug].verifiedOn,data.revisionVerifiedOn?.[slug]||data.verifiedOn,slug+' correction not verified');
  assert.equal(editorial[slug].state,'published',slug+' corrected source not published');
  for(const item of patches){
    const translated=translationEntry(item.tr,{});
    assert.ok(translated&&translated.en===item.en&&translated.de===item.de,slug+' corrected claim missing translation');
    assert.ok(original.includes(item.tr),slug+' corrected claim no longer in source: '+item.tr);
    for(const lang of ['en','de']){
      const a=digits(item.tr),b=digits(item[lang]);
      for(const d of new Set(a))
        assert.ok(b.filter(x=>x===d).length>=a.filter(x=>x===d).length,
         slug+' '+lang+' lost numeric fact '+d+' in a legal-status correction');
    }
  }
}
console.log('Verified '+Object.keys(data.items).length+' source-reviewed news editions in TR/EN/DE, with complete metadata and article content.');
