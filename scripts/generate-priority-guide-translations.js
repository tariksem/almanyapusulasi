const fs=require('node:fs');
const path=require('node:path');
const corpus={...JSON.parse(fs.readFileSync('data/priority-guide-translations.json','utf8')).items,
 ...JSON.parse(fs.readFileSync('data/i18n-migration-translations.json','utf8')).items,
 ...JSON.parse(fs.readFileSync('data/i18n-career-translations.json','utf8')).items,
 ...JSON.parse(fs.readFileSync('data/i18n-family-translations.json','utf8')).items,
 ...JSON.parse(fs.readFileSync('data/i18n-family-care-translations.json','utf8')).items,
 ...JSON.parse(fs.readFileSync('data/i18n-health-finance-translations.json','utf8')).items};
// Source-verified editorial corrections shared by the generated editions.
const kgPdf='https://www.arbeitsagentur.de/datei/kg52-t-merkblattkindergeld_ba014339.pdf';
for(const lang of ['en','de']){
 const en=lang==='en',kg=corpus.kindergeld[lang],tr=corpus['kindergeld-turkiyedeki-cocuk-2026'][lang],wh=corpus.wohngeld[lang];
 const section=kg.sections.find(x=>en?x[0]==='What if the child lives in Turkey?':x[0]==='Wenn das Kind in der Türkei lebt');
 section[1]=(en?'The standard German amount of €259 does not automatically apply to a child resident in Turkey. Under the January 2026 KG 52-tu notice, the special Turkey rates require the applicant to be an employee within the meaning of the German-Turkish Social Security Agreement; Turkish citizenship alone is not sufficient. The Familienkasse determines the individual case.':'Für ein Kind mit Wohnsitz in der Türkei gilt der deutsche Standardsatz von 259 € nicht automatisch. Nach dem Merkblatt KG 52-tu (Januar 2026) setzen die Sonderbeträge voraus, dass die antragstellende Person Arbeitnehmer im Sinne des deutsch-türkischen Sozialversicherungsabkommens ist; die türkische Staatsangehörigkeit allein genügt nicht. Die Familienkasse prüft den Einzelfall.')+" <a href='"+kgPdf+"'>"+(en?'Familienkasse leaflet (January 2026)':'Merkblatt der Familienkasse (Januar 2026)')+"</a>";
 tr.meta=en?'Special rates and Turkey-residence conditions verified: 29.11.2026 · KG 52-tu, January 2026':'Sonderbeträge und Voraussetzungen bei Wohnsitz in der Türkei geprüft: 29.11.2026 · KG 52-tu, Januar 2026';
 tr.sections=tr.sections.map(([t,b])=>[t,b.replaceAll('https://www.arbeitsagentur.de/datei/kg52-t-merkblattkindergeld_ba031100.pdf',kgPdf)]);
 wh.intro+=(en?' For 2026 use the ministry’s 2025 calculator. Section 43 WoGG provides for adjustments of calculation parameters every two years on 1 January by regulation with Bundesrat approval. For the 2027 cycle the annual index averages for 2025 and 2023 are compared; no verified 2027 amounts are given here.':' Für 2026 gilt der Rechner des Ministeriums von 2025. § 43 WoGG sieht alle zwei Jahre zum 1. Januar eine Fortschreibung der Berechnungsgrößen durch Rechtsverordnung mit Zustimmung des Bundesrates vor. Für 2027 werden die Jahresdurchschnittswerte der Indizes von 2025 und 2023 verglichen; bestätigte Beträge für 2027 werden hier nicht angegeben.')+" <a href='https://www.gesetze-im-internet.de/wogg/__43.html'>§ 43 WoGG</a> · <a href='https://www.bmwsb.bund.de/SharedDocs/downloads/DE/veroeffentlichungen/wohnen/wohngeld-2025/rechenbeispiele-2025.pdf'>"+(en?'Official calculation examples':'Amtliche Rechenbeispiele')+"</a>";
}
const base='https://almanyapusulasi.de';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
for(const [slug,langs] of Object.entries(corpus)){
 if(!fs.existsSync(slug+'/index.html'))throw Error('Missing Turkish source '+slug);
 if(!langs.en||!langs.de)throw Error('Missing full translation '+slug);
 for(const lang of ['en','de']){
  const d=langs[lang];
  if(!d.title||!d.description||!d.heading||!d.sections?.length)throw Error('Incomplete translation '+slug+' '+lang);
  const canonical=base+'/'+lang+'/'+slug+'/';
  const alternate=['tr','en','de'].map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+base+'/'+(l==='tr'?'':l+'/')+slug+'/">').join('');
  const bullet=d.highlights?.length?'<div class="trust-card"><h3>'+(lang==='en'?'At a glance':'Auf einen Blick')+'</h3><ul class="trust-list">'+d.highlights.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div>':'';
  const cards=d.cards?.length?'<section class="section"><div class="container"><h2>'+(lang==='en'?'Choose your situation':'Wählen Sie Ihre Situation')+'</h2><div class="grid grid-3">'+d.cards.map(([title,detail,url])=>'<a class="card" href="'+esc(url)+'" hreflang="tr" lang="tr" title="'+(lang==='en'?'Detailed guide in Turkish':'Ausführlicher Ratgeber auf Türkisch')+'"><h3>'+esc(title)+'</h3><p>'+esc(detail)+'</p><small>'+(lang==='en'?'Detailed guide in Turkish':'Ausführlicher Ratgeber auf Türkisch')+'</small></a>').join('')+'</div></div></section>':'';
  const body=d.sections.map(([title,html],i)=>'<h2 id="section-'+(i+1)+'">'+esc(title)+'</h2>'+(/<(?:ul|ol|div|table)\b/.test(html)?html:'<p>'+html+'</p>')).join('');
  const toc=d.sections.map(([title],i)=>'<a href="#section-'+(i+1)+'">'+esc(title)+'</a>').join('');
  const html='<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(d.title)+'</title><meta name="description" content="'+esc(d.description)+'"><link rel="canonical" href="'+canonical+'">'+alternate+'<link rel="stylesheet" href="/assets/style.css"><link rel="stylesheet" href="/assets/v42-preview.css"><script defer src="/assets/js/analytics-consent.js"></script><script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@type':'Article',headline:d.title,inLanguage:lang,mainEntityOfPage:canonical})+'</script></head><body class="v41-preview v42-preview page-rehber"><header class="site-header"></header><main><section class="hero"><div class="container hero-grid"><div><span class="badge">'+esc(d.badge)+'</span><h1>'+esc(d.heading)+'</h1><p>'+d.intro+'</p><small>'+esc(d.meta)+'</small></div>'+bullet+'</div></section>'+cards+'<section class="section"><div class="container"><div class="reading-body">'+body+'</div><aside class="v41-toc" aria-label="'+(lang==='en'?'Contents':'Inhalt')+'"><b>'+(lang==='en'?'On this page':'In diesem Ratgeber')+'</b>'+toc+'</aside></div></section></main><footer class="footer"></footer></body></html>';
  const output=lang+'/'+slug+'/index.html';
  fs.mkdirSync(path.dirname(output),{recursive:true});
  fs.writeFileSync(output,html);
 }
}
console.log('Generated '+Object.keys(corpus).length*2+' fully translated priority guide pages');
