/* Shared selection policy; independent of rendering and language. */
(function(root){
  "use strict";
  function select(items, editorial, today, limit=5){
    const seen=new Set();
    const eligible=items.filter(item=>{
      const e=editorial[item.id];
      if(!e || e.state!=="published" || (e.expiresOn && e.expiresOn<today) || (e.reviewBy && e.reviewBy<today) || seen.has(item.id)) return false;
      seen.add(item.id); return true;
    }).map(item=>({...item,category:editorial[item.id].topic||editorial[item.id].category||item.category||"general",priority:Number(editorial[item.id].priority)||0,date:editorial[item.id].sourceDate||item.date||""}));
    eligible.sort((a,b)=>b.date.localeCompare(a.date)||b.priority-a.priority||a.id.localeCompare(b.id));
    if(!eligible.length||limit<=0)return [];
    const lead=eligible.slice().sort((a,b)=>b.priority-a.priority||b.date.localeCompare(a.date)||a.id.localeCompare(b.id))[0];
    const chosen=[lead], categories=new Set([lead.category]);
    for(const item of eligible){if(chosen.length>=limit)break;if(!categories.has(item.category)){chosen.push(item);categories.add(item.category);}}
    for(const item of eligible){if(chosen.length>=limit)break;if(!chosen.some(x=>x.id===item.id))chosen.push(item);}
    return chosen;
  }
  if(typeof module==="object"&&module.exports)module.exports={select};
  else root.APNewsSelection={select};
})(typeof globalThis!=="undefined"?globalThis:this);
