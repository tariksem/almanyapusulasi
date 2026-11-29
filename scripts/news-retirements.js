const fs=require('node:fs');
const plan=JSON.parse(fs.readFileSync('data/news-retirement-plan.json','utf8'));
const retired=plan.status==='removed'?plan.retired: [];
const routes=retired.map(item=>{
 if(!/^[a-z0-9-]+$/.test(item.id)||!item.reason||!item.expiresOn||item.expiresOn>=plan.removedOn)throw Error('Invalid or premature news retirement: '+item.id);
 return 'haberler/'+item.id;
});
if(new Set(routes).size!==routes.length)throw Error('Duplicate news retirement');
module.exports={routes,retired};
