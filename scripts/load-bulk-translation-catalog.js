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
  return catalog;
};
