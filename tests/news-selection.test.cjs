const test = require('node:test');
const assert = require('node:assert/strict');
const {select} = require('../assets/js/news-selection.js');
const today = '2026-11-29';
const items = ['a','b','c','d','e','f','g','h'].map(id=>({id,date:'2026-11-28'}));
const editorial = {
 a:{state:'published',priority:10,category:'news'},
 b:{state:'published',category:'news'},
 c:{state:'published',category:'sport'},
 d:{state:'published',category:'culture'},
 e:{state:'archived'},
 f:{state:'review'},
 g:{state:'published',expiresOn:'2026-11-28'},
 h:{state:'published',reviewBy:'2026-11-28'}
};
test('excludes archived, review, expired and overdue items',()=>assert.deepEqual(select(items,editorial,today).map(x=>x.id),['a','c','d','b']));
test('deduplicates and respects limit',()=>assert.deepEqual(select([...items,items[0]],editorial,today,2).map(x=>x.id),['a','c']));
test('new publication and withdrawal change selection',()=>{
 const next={...editorial,a:{state:'archived'},f:{state:'published',priority:11,category:'economy'}};
 assert.equal(select(items,next,today)[0].id,'f');
 assert.ok(!select(items,next,today).some(x=>x.id==='a'));
});
test('empty or zero limit',()=>{assert.deepEqual(select([],editorial,today),[]);assert.deepEqual(select(items,editorial,today,0),[]);});
