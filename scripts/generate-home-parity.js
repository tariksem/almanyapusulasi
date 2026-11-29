const fs=require('node:fs');
const source=JSON.parse(fs.readFileSync('data/home-v53.json','utf8'));
for(const lang of ['tr','en','de']){
 const file=(lang==='tr'?'':lang+'/')+'index.html';
 const html=fs.readFileSync(file,'utf8');
 const pattern=/<main\b[^>]*class="ap-home-v53-main"[^>]*>[\s\S]*?<\/main>/;
 const main=source[lang];
 if(!pattern.test(html)||typeof main!=='string'||!pattern.test(main)||!main.includes('AP_HOME_NEWS_START'))throw Error('Missing V5.3 home source: '+lang);
 // Replace only the localized main; production metadata, consent and shell remain intact.
 fs.writeFileSync(file,html.replace(pattern,()=>main));
}
console.log('V5.3 localized home sections generated; production heads preserved.');
