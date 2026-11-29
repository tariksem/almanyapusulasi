(() => {
  const root=document.querySelector('[data-news-detail-v4]');
  if(!root)return;
  const actions=root.querySelector('.nd-actions'),save=actions.querySelector('[data-save]'),copy=actions.querySelector('[data-copy]'),size=actions.querySelector('[data-size]'),body=root.querySelector('.nd-body'),feedback=actions.querySelector('.nd-feedback'),progress=root.querySelector('.nd-progress');
  const key='ap-news-saved:'+location.pathname,original=save.textContent;
  let saved=false;
  try{saved=localStorage.getItem(key)==='1'}catch{}
  const show=()=>{save.setAttribute('aria-pressed',String(saved));save.textContent=saved?'★ '+actions.dataset.saved:original};
  show();
  save.addEventListener('click',()=>{saved=!saved;try{if(saved)localStorage.setItem(key,'1');else localStorage.removeItem(key)}catch{}show()});
  copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.origin+location.pathname);feedback.textContent=actions.dataset.copied}catch{feedback.textContent=actions.dataset.copyError}});
  size.addEventListener('click',()=>{const large=body.classList.toggle('is-large');size.setAttribute('aria-pressed',String(large));size.textContent=large?'A−':'A+'});
  const update=()=>{const rect=body.getBoundingClientRect();const amount=Math.max(0,Math.min(1,(innerHeight-rect.top)/Math.max(1,rect.height)));progress.style.width=(amount*100)+'%'};
  addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update();
})();
