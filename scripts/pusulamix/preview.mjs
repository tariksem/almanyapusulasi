/** Offline technical preview, not production HTML or final visual implementation. */
import {posix,join,resolve} from 'node:path';
import {mkdtemp,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {buildManifest,route,other} from './routes.mjs';
function esc(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function link(path,target,label){return '<a href="'+esc(posix.relative(path.slice(1),target.slice(1)+'index.html'))+'">'+esc(label)+'</a>';}
const COPY={
 tr:{badge:'Yerel teknik önizleme — yayın değil',home:'Ana sayfa',lang:'Deutsch',quiz:'Soru önizlemesi (puanlama yok)'},
 de:{badge:'Lokale technische Vorschau — nicht veröffentlicht',home:'Start',lang:'Türkçe',quiz:'Fragenvorschau (keine Wertung)'},
};
const CSS=':root{color-scheme:light;--background:#fcf9f3;--ink:#1d1d28;--accent:#3445ca}*{box-sizing:border-box}body{max-width:950px;margin:auto;padding:1.5rem;color:var(--ink);background:var(--background);font:1rem/1.65 system-ui,sans-serif}a{color:var(--accent);text-underline-offset:.2em}a:focus-visible{outline:2px solid var(--accent);outline-offset:3px}header{border-bottom:1px solid #d5cec2;padding-bottom:1rem}h1,h2{line-height:1.2;font-family:Georgia,serif}article{padding:1rem;border:1px solid #d5cec2}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:1rem}main{padding:1.5rem 0}section{max-width:68ch}.label{font-weight:bold;font-size:.85rem}footer{border-top:1px solid #d5cec2;padding-top:1rem}';
const titleOf=(r,locale)=>r?.['label_'+locale];
export function renderPage(snapshot,page){
  const l=page.locale,c=COPY[l],path=page.path,a=(target,label)=>link(path,target,label);
  let title='',content='';
  const variants=snapshot.stories.filter(x=>x.locale===l);
  const card=x=>'<article><h2>'+a(route(l,'story',x.story_id),x.title)+'</h2><p>'+esc(x.teaser)+'</p></article>';
  if(page.kind==='story'){
    const s=variants.find(x=>x.story_id===page.id);if(!s)throw new Error('missing story variant');
    if(s.fixture!==1)throw new Error('not fixture');
    title=s.title;
    const blocks=JSON.parse(s.blocks_json);
    if(!Array.isArray(blocks)||blocks.some(b=>typeof b.heading!=='string'||typeof b.text!=='string'))throw new Error('invalid fixture blocks');
    content='<p class="label">'+esc(s.format_id)+'</p><h1>'+esc(title)+'</h1><p>'+esc(s.teaser)+'</p>'+blocks.map(b=>'<section><h2>'+esc(b.heading)+'</h2><p>'+esc(b.text)+'</p></section>').join('');
    const questions=snapshot.questions.filter(q=>q.story_id===page.id&&q.revision===s.revision);
    if(questions.length){content+='<section><h2>'+esc(c.quiz)+'</h2>'+questions.map(q=>{
      const choices=snapshot.options.filter(o=>o.story_id===q.story_id&&o.revision===q.revision&&o.question_id===q.question_id);
      const keyed=snapshot.answers.filter(o=>o.story_id===q.story_id&&o.revision===q.revision&&o.question_id===q.question_id);
      if(choices.length<2||(q.kind==='scored'&&(keyed.length!==1||!choices.some(o=>o.option_id===keyed[0].option_id)))||(q.kind==='preference'&&keyed.length!==0))throw new Error('question data integrity');
      return '<h3>'+esc(q['text_'+l])+'</h3><ul>'+choices.map(o=>'<li>'+esc(o['text_'+l])+'</li>').join('')+'</ul>';
    }).join('')+'</section>';}
  }else if(page.kind==='home'){
    title='PusulaMix';
    content='<h1>PusulaMix</h1><nav aria-label="'+esc(c.home)+'">'+snapshot.categories.map(x=>a(route(l,'category',x.category_id),titleOf(x,l))).join(' · ')+'</nav><nav>'+snapshot.series.map(x=>a(route(l,'series',x.series_id),titleOf(x,l))).join(' · ')+'</nav><div class="cards">'+variants.map(card).join('')+'</div>';
  }else if(page.kind==='category'){
    title=titleOf(snapshot.categories.find(x=>x.category_id===page.id),l);content='<h1>'+esc(title)+'</h1><div class="cards">'+variants.filter(x=>x.category_id===page.id).map(card).join('')+'</div>';
  }else if(page.kind==='series'){
    title=titleOf(snapshot.series.find(x=>x.series_id===page.id),l);content='<h1>'+esc(title)+'</h1><div class="cards">'+variants.filter(x=>x.series_id===page.id).map(card).join('')+'</div>';
  }else throw new Error('page kind');
  return '<!doctype html><html lang="'+l+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>'+esc(title)+' — '+esc(c.badge)+'</title><style>'+CSS+'</style></head><body><header>'+a(route(l,'home'),'PusulaMix')+'<p class="label">'+esc(c.badge)+'</p>'+a(page.alternate,c.lang)+'</header><main>'+content+'</main><footer>'+a(route(l,'home'),c.home)+'</footer></body></html>';
}
/** Outputs only to a newly created OS temporary directory, never to project/public dist. */
export async function buildFixturePreview(snapshot){
  const manifest=buildManifest(snapshot);
  const output=await mkdtemp(join(tmpdir(),'pusulamix-fixture-preview-'));
  for(const page of manifest){
    const folder=join(output,page.path.slice(1));
    if(!resolve(folder).startsWith(resolve(output)+'/'))throw new Error('unsafe output');
    await mkdir(folder,{recursive:true});
    await writeFile(join(folder,'index.html'),renderPage(snapshot,page),'utf8');
  }
  await writeFile(join(output,'fixture-route-manifest.json'),JSON.stringify(manifest,null,2),'utf8');
  return {output,manifest};
}
