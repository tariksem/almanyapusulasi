// Keep the reviewed baseline catalog intact; additive route updates carry reviewed translations.
const fs=require('node:fs');
module.exports=function loadBulkCatalog(){
  const catalog=JSON.parse(fs.readFileSync('data/i18n-bulk-translations.json','utf8'));
  const update=JSON.parse(fs.readFileSync('data/i18n-citizenship-runtime.json','utf8'));
  if(!catalog.pages[update.route])throw Error('Unknown citizenship translation route');
  Object.assign(catalog.strings,update.strings,JSON.parse(fs.readFileSync("data/news-legacy-translation-overrides.json","utf8")));
  catalog.pages[update.route].runtime=update.runtime;
  // Explicit, source-verified photo substitutions in two existing news routes.
  // Keep the rest of each frozen translation inventory unchanged.
  const photoUpdates=JSON.parse(fs.readFileSync('data/i18n-news-photo-updates.json','utf8'));
  for(const [route,{removed,added}] of Object.entries(photoUpdates)){
    const page=catalog.pages[route];
    if(!page||!route.startsWith('haberler/'))throw Error('Unknown photo update route '+route);
    if(removed.some(id=>!page.segments.includes(id))||added.some(id=>page.segments.includes(id)))throw Error('Unexpected baseline for '+route);
    page.segments=page.segments.filter(id=>!removed.includes(id)).concat(added);
  }
  const {routes}=require('./news-retirements.js');
  for(const route of routes){
    if(!catalog.pages[route])throw Error('Retired route absent from frozen baseline: '+route);
    delete catalog.pages[route];
  }
  if(Object.keys(catalog.pages).length!==185-routes.length)throw Error('Unexpected change to reviewed baseline catalog');
  // A legacy news route may be promoted to independently authored editions.
  // Preserve the frozen source catalog but publish that route through one pipeline.
  const curated=JSON.parse(fs.readFileSync('data/news-languages.json','utf8')).items;
  catalog.promotedNewsRoutes=Object.keys(catalog.pages).filter(route=>route.startsWith('haberler/')&&curated[route.slice(9)]&&curated[route.slice(9)].format!=='catalog');
  for(const route of catalog.promotedNewsRoutes)delete catalog.pages[route];
  const {segmentId}=require('./bulk-i18n-lib.js');
  const kfz=catalog.pages['kfz-versicherung-30-kasim'];
  for(const [tr,en,de] of require('./editorial-kfz-translations.js')){
    const id=segmentId(tr);
    if(!catalog.strings[id])catalog.strings[id]={tr,en,de};
    if(!kfz.segments.includes(id))kfz.segments.push(id);
  }
  for(const [route,rows] of Object.entries(require('./editorial-copy-corrections.js'))){
    const page=catalog.pages[route];
    for(const [old,tr,en,de] of rows){
      if(old!==null){
        const oldId=segmentId(old);
        if(!page.segments.includes(oldId))throw Error('Unexpected editorial source: '+route+' '+old);
        page.segments=page.segments.filter(key=>key!==oldId);
      }
      if(tr===null)continue;
      const id=segmentId(tr);
      if(!page.segments.includes(id))page.segments.push(id);
      if(!catalog.strings[id])catalog.strings[id]={tr,en,de};
    }
  }
  // Language-only corrections of existing segments; no source facts or review dates change.
  const germanCopy = {
    "Blue Card ile Seyahat: Schengen, Türkiye ve Oturum Kartı Rehberi": "Reisen mit der Blauen Karte EU: Schengen, Türkei und Wiedereinreise",
    "Minijob 2026: Almanya'da 603 Euro sınırı nasıl çalışıyor?": "Minijob 2026: Wie funktioniert die 603-Euro-Grenze in Deutschland?",
    "2026'da Minijob gelir sınırı aylık ortalama": "Die durchschnittliche monatliche Verdienstgrenze für Minijobs beträgt 2026",
    "603 Euro sınırı ne anlama geliyor?": "Was bedeutet die 603-Euro-Grenze?",
    "Minijob değerlendirmesinde temel ölçüt düzenli aylık kazançtır. Yasal formül asgari ücret ile haftalık yaklaşık 10 saatlik çalışma varsayımını esas aldığı için 2026'da sınır 603 €'ya çıkmıştır. Bu rakam eski 538 € veya 556 € sınırlarıyla karıştırılmamalıdır.": "Maßgeblich für die Einstufung als Minijob ist der regelmäßige monatliche Verdienst. Da die gesetzliche Formel auf dem Mindestlohn und einer Arbeitszeit von etwa 10 Stunden pro Woche basiert, stieg die Grenze 2026 auf 603 €. Dieser Betrag darf nicht mit den früheren Grenzen von 538 € oder 556 € verwechselt werden.",
    "Pendlerpauschale 2026: 38 Cent ile Hesaplama": "Pendlerpauschale 2026: Berechnung mit 38 Cent",
    "Kfz sigortasında 30 Kasım herkes için son gün mü?": "Ist der 30. November bei der Kfz-Versicherung für alle der letzte Tag?",
    "Almanya'da Kfz sigortasında 30 Kasım herkes için son gün mü? Sigorta yılı, bir aylık Kündigungsfrist, prim artışı ve Sonderkündigung kurallarını kontrol edin.": "Ist der 30. November bei der Kfz-Versicherung in Deutschland für alle der letzte Tag? Prüfen Sie das Versicherungsjahr, die einmonatige Kündigungsfrist, Beitragserhöhungen und die Regeln zur Sonderkündigung.",
    "Kfz Sigortası 30 Kasım Son Gün mü? | Fesih 2026": "Kfz-Versicherung: Ist der 30. November der letzte Tag? | Kündigung 2026"
  };
  for (const [tr,de] of Object.entries(germanCopy)) {
    const id=segmentId(tr);
    if (!catalog.strings[id]) throw Error('Missing editorial translation: '+tr);
    catalog.strings[id].de=de;
  }
  for (const [tr,en,de] of [[". Bunun temel nedeni yasal asgari ücretin 1 Ocak 2026'dan itibaren", ". Since 1 January 2026, the statutory minimum wage has been", ". Seit dem 1. Januar 2026 beträgt der gesetzliche Mindestlohn"], ["olmasıdır. Minijob sınırı dinamik olarak Mindestlohn'a bağlıdır.", ". The earnings limit rises with the minimum wage.", ". Die Minijob-Grenze ist an den Mindestlohn gekoppelt."], ["2026'da Minijob gelir sınırı aylık ortalama", "In 2026, the average monthly gross earnings limit for a minijob is", "Die durchschnittliche monatliche Bruttoverdienstgrenze für Minijobs beträgt 2026"], ["13,90 € saatlik asgari ücretle 603 € sınırı yaklaşık", "At the minimum hourly wage of €13.90, the €603 limit allows roughly", "Bei einem Mindestlohn von 13,90 € pro Stunde erlaubt die Grenze von 603 € etwa"], ["düzeyine karşılık gelir. Ancak gerçek çalışma süresi saatlik ücretiniz daha yüksekse daha düşük olur. Örneğin 15 €/saat alan biri aynı gelir sınırında daha az saat çalışabilir.", "of work. A higher hourly wage means fewer hours at the same earnings limit; for example, at €15 an hour.", "Arbeit. Bei einem höheren Stundenlohn sind entsprechend weniger Stunden möglich, etwa bei 15 € pro Stunde."], ["Minijob, normal tam zamanlı işten farklı sosyal sigorta kurallarına sahiptir. Özellikle emeklilik sigortası, işveren bildirimleri ve ana iş ile birlikte çalışma durumunda kişisel koşullar önemlidir. Bu nedenle “Minijob = hiçbir kesinti yok” gibi genel bir varsayım doğru değildir.", "Minijobs have different social insurance rules from regular employment. Pension insurance, employer notifications and any main job must be considered. Do not assume that a minijob always means no deductions.", "Für Minijobs gelten andere Sozialversicherungsregeln als für reguläre Beschäftigungen. Rentenversicherung, Arbeitgebermeldungen und ein möglicher Hauptjob sind zu berücksichtigen. Ein Minijob bedeutet nicht automatisch, dass es keine Abzüge gibt."], ["Minijob 2026: 603 Euro Sınırı ve Kurallar", "Minijob 2026: €603 earnings limit and rules", "Minijob 2026: 603-Euro-Grenze und Regeln"], ["Minijob 2026: 603 Euro Sınırı", "Minijob 2026: €603 earnings limit", "Minijob 2026: 603-Euro-Grenze"]]) {
    const entry=catalog.strings[segmentId(tr)];
    if(!entry)throw Error("Missing Minijob segment: "+tr);
    Object.assign(entry,{en,de});
  }

  // Reviewed shared-shell wording changes for the PusulaMix portal cutover.
  // Preserve all unrelated frozen runtime IDs; only remove the two former
  // shared-shell strings if they do not occur elsewhere on that source page.
  const {referencedRuntimeSegments,fileFromPath}=require('./bulk-i18n-lib.js');
  const formerShellIds=['Haberler','Güncel gelişmeler'].map(segmentId);
  const magazineCopy={tr:'Dijital dergi · Gündem, hayat, eğlence',en:'Digital magazine · Current affairs, life and entertainment',de:'Digitales Magazin · Aktuelles, Leben und Unterhaltung'};
  const magazineId=segmentId(magazineCopy.tr);
  catalog.strings[magazineId]=magazineCopy;
  for(const page of Object.values(catalog.pages)){
    const sourceFile=page.sourceFile||fileFromPath(page.path);
    if(!fs.existsSync(sourceFile))continue;
    const source=fs.readFileSync(sourceFile,'utf8');
    if(!source.includes('/assets/js/analytics-consent.js'))continue;
    const actual=new Set(referencedRuntimeSegments(source).map(item=>item.id));
    const prior=new Set(page.runtime||[]);
    for(const id of formerShellIds)if(!actual.has(id))prior.delete(id);
    if(actual.has(magazineId))prior.add(magazineId);
    page.runtime=[...prior];
  }
  return catalog;
};
