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
  return catalog;
};
