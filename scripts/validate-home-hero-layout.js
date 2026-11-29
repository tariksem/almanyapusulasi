const fs=require('node:fs'),assert=require('node:assert/strict');
const css=fs.readFileSync('assets/home-v53.css','utf8');
for(const page of ['index.html','en/index.html','de/index.html']){
 const html=fs.readFileSync(page,'utf8');
 assert.ok(html.includes('href="/assets/home-v53.css"'),page+' home stylesheet missing');
 assert.ok(html.includes('class="hero home-hero"'),page+' hero missing');
 assert.ok(!html.includes('data:image/'),page+' embedded image regressed');
}
assert.match(css,/\.home-hero\{[^}]*height:auto/s,'Hero must size to content');
assert.match(css,/\.hero-inner\{[^}]*height:auto/s,'Inner hero must size to content');
assert.ok(!/filter\s*:\s*blur\(/.test(fs.readFileSync('assets/font-rendering.css','utf8')),'Text blur regressed');
console.log('Homepage hero layout regression checks passed.');
