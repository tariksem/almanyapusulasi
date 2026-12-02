const segment={
  tr:{story:'yazi',category:'kategori',series:'seri'},
  de:{story:'artikel',category:'rubrik',series:'serie'},
};
const safeId=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const LOCALES=Object.freeze(['tr','de']);
export function route(locale,kind,id){
  if(!LOCALES.includes(locale))throw new Error('locale');
  const root=locale==='tr'?'/pusulamix/':'/de/pusulamix/';
  if(kind==='home'){if(id!==undefined&&id!==null)throw new Error('home ID');return root;}
  if(!Object.hasOwn(segment[locale],kind)||typeof id!=='string'||!safeId.test(id))throw new Error('route id');
  return root+segment[locale][kind]+'/'+id+'/';
}
export function other(locale){if(!LOCALES.includes(locale))throw new Error('locale');return locale==='tr'?'de':'tr';}
export function buildManifest(snapshot){
  const storyIds=[...new Set(snapshot.stories.map(r=>r.story_id))];
  const records=[['home',[null]],['category',snapshot.categories.map(r=>r.category_id)],['series',snapshot.series.map(r=>r.series_id)],['story',storyIds]];
  const manifest=[];const paths=new Set;
  for(const [kind,ids] of records)for(const id of ids)for(const locale of LOCALES){
    const path=route(locale,kind,id);if(paths.has(path))throw new Error('duplicate path');paths.add(path);
    manifest.push({group:kind+':'+(id??'home'),kind,id,locale,path,alternate:route(other(locale),kind,id),indexable:false,fixture:true});
  }
  for(const id of storyIds){
    const variants=snapshot.stories.filter(r=>r.story_id===id);
    if(variants.length!==2||new Set(variants.map(r=>r.locale)).size!==2||variants.some(r=>!LOCALES.includes(r.locale)||r.fixture!==1||r.path!==route(r.locale,'story',id)))throw new Error('fixture locale pair: '+id);
    if(new Set(variants.map(r=>r.digest)).size!==1||new Set(variants.map(r=>r.revision)).size!==1)throw new Error('revision mismatch: '+id);
  }
  return manifest;
}
