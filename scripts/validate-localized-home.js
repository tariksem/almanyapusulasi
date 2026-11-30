const fs=require('node:fs'),assert=require('node:assert/strict');
const sections=['top','start','tools','careers','guides','topics','learn','life','news'];
const search=fs.readFileSync('assets/js/local-home-search.js','utf8');
assert.ok(search.includes('findForm')&&search.includes('searchResults')&&search.includes('ap-news-search'),'Homepage search missing');
for(const lang of ['tr','en','de']){
 const prefix=lang==='tr'?'':'/'+lang;
 const html=fs.readFileSync((prefix?prefix.slice(1)+'/':'')+'index.html','utf8');
 assert.ok(html.includes('<html lang="'+lang+'">'),lang+' language');
 assert.ok(html.includes('<link rel="canonical" href="https://almanyapusulasi.de'+prefix+'/">'),lang+' canonical');
 let position=-1;
 for(const section of sections){const next=html.indexOf('id="'+section+'"');assert.ok(next>position,lang+' missing/reordered '+section);position=next;}
 assert.ok(html.includes('id="findForm"')&&html.includes('id="searchResults"')&&html.includes('/assets/js/local-home-search.js'),lang+' actual search');
 assert.ok(html.includes('href="'+prefix+'/blue-card-uygunluk-kontrolu-2026/"'),lang+' Blue Card tool');
 assert.ok(html.includes('href="'+prefix+'/chancenkarte-puan-hesaplayici-2026/"'),lang+' Opportunity Card tool');
 for(const code of ['tr','en','de'])assert.ok(html.includes('hreflang="'+code+'"'),lang+' hreflang '+code);
 assert.equal((html.match(/<h1\b/g)||[]).length,1,lang+' one H1');
 assert.ok(!/<meta[^>]+content="[^"]*noindex/i.test(html),lang+' indexed homepage');
 for(const m of html.matchAll(/<a\b[^>]*data-tr-only="1"[^>]*>/g))assert.ok(m[0].includes('hreflang="tr"')&&m[0].includes('/gunluk-almanca/'),lang+' unlabeled Turkish-only link');
 const learn=html.slice(html.indexOf('id="learn"'),html.indexOf('id="life"'));
 const academyLabels={tr:'Almanca öğrenmeye başla',en:'Start learning German',de:'Deutsch lernen'};
 assert.ok(learn.includes('<a class="button navy" href="'+prefix+'/almanca/">'+academyLabels[lang]+'</a>'),lang+' home academy CTA must point to localized academy');
 assert.ok(fs.existsSync((prefix?prefix.slice(1)+'/':'')+'almanca/index.html'),lang+' academy target missing');
 assert.ok(!learn.includes('class="button navy" href="/gunluk-almanca/"'),lang+' outdated primary German course CTA');
 assert.ok(learn.includes('href="/gunluk-almanca/"'),lang+' secondary everyday German practice link');
 const hubs=html.slice(html.indexOf('id="topics"'),html.indexOf('id="learn"'));
 for(const slug of ['goc-kariyer','is-gelir','yerlesim','aile-cocuk','finans','sigorta','vatandaslik','saglik-sigortasi','vergi','mobilite-arac'])assert.ok(hubs.includes('href="'+prefix+'/'+slug+'/"'),lang+' hub missing: '+slug);
}
console.log('V5.3 TR/EN/DE structural parity, source, tools, hub links, search and canonical passed.');
