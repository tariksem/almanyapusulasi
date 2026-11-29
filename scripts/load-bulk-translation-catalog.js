// Keep the reviewed baseline catalog intact; additive route updates carry reviewed translations.
const fs=require('node:fs');
module.exports=function loadBulkCatalog(){
  const catalog=JSON.parse(fs.readFileSync('data/i18n-bulk-translations.json','utf8'));
  const update=JSON.parse(fs.readFileSync('data/i18n-citizenship-runtime.json','utf8'));
  if(!catalog.pages[update.route])throw Error('Unknown citizenship translation route');
  Object.assign(catalog.strings,update.strings);
  catalog.pages[update.route].runtime=update.runtime;
  const {routes}=require('./news-retirements.js');
  for(const route of routes){
    if(!catalog.pages[route])throw Error('Retired route absent from frozen baseline: '+route);
    delete catalog.pages[route];
  }
  if(Object.keys(catalog.pages).length!==185-routes.length)throw Error('Unexpected change to reviewed baseline catalog');
  // A legacy news route may be promoted to independently authored editions.
  // Preserve the frozen source catalog but publish that route through one pipeline.
  const curated=JSON.parse(fs.readFileSync('data/news-languages.json','utf8')).items;
  catalog.promotedNewsRoutes=Object.keys(catalog.pages).filter(route=>route.startsWith('haberler/')&&curated[route.slice(9)]);
  for(const route of catalog.promotedNewsRoutes)delete catalog.pages[route];
  return catalog;
};
