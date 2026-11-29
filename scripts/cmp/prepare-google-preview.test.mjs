import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildPreview} from './prepare-google-preview.mjs';
import {readFileSync} from 'node:fs';
const ads=readFileSync('ads.txt','utf8');
test('publisher matches existing ads.txt; tag is inert',()=>{
 const out=buildPreview('<html><head></head></html>',ads);
 assert.match(out,/<template id="ap-google-cmp-candidate"><script async src="https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=ca-pub-6014752203462020" crossorigin="anonymous"><\/script><\/template>/);
});
test('no duplicate integration',()=>assert.throws(()=>buildPreview('<head><script src="adsbygoogle.js"></script></head>',ads)));
test('incorrect or ambiguous publisher rejected',()=>{assert.throws(()=>buildPreview('<head></head>',''));assert.throws(()=>buildPreview('<head></head>',ads+'\n'+ads));});
test('all three source home pages support candidate',()=>{for(const p of ['index.html','en/index.html','de/index.html'])assert.match(buildPreview(readFileSync(p,'utf8'),ads),/ap-google-cmp-candidate/);});
