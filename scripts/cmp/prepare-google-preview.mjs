// Offline-only candidate: output outside the repository; never deployed.
import {readFileSync,mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
export function buildPreview(html, adsTxt){
  const match=adsTxt.match(/^google\.com,\s*(pub-\d{16}),\s*DIRECT,\s*f08c47fec0942fa0\s*$/m);
  assert.ok(match,'Expected exactly configured Google publisher in ads.txt');
  assert.equal((adsTxt.match(/^google\.com,/gm)||[]).length,1,'No ambiguous account');
  assert.ok(!/adsbygoogle\.js|fundingchoicesmessages/i.test(html),'Duplicate CMP/AdSense integration');
  assert.ok(/<\/head>/i.test(html),'Missing head');
  // Inert template: does not request any Google origin when opened locally.
  const tag='<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-'+match[1]+'" crossorigin="anonymous"></script>';
  return html.replace(/<\/head>/i,'<template id="ap-google-cmp-candidate">'+tag+'</template>\n</head>');
}
if(process.argv.includes('--preview')){
  const out=mkdtempSync(join(tmpdir(),'ap-cmp-preview-'));
  for(const [name,path] of [['tr','index.html'],['en','en/index.html'],['de','de/index.html']]){
    writeFileSync(join(out,name+'.html'),buildPreview(readFileSync(path,'utf8'),readFileSync('ads.txt','utf8')));
  }
  console.log('Inert preview (no network activation): '+out);
}
