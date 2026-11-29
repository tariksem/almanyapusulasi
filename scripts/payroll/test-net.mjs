import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculateNet2026,wageTax2026} from './net2026.mjs';
// Prior independent BMF observations recorded in COMPARISON-2026-11-29.md; amounts in cents.
const cases=[
 [4000,1,0,1,0,0,0,290,52450,0,0],
 [3400,2,10,0,0,0,0,290,28891,0,0],
 [5200,3,10,0,0,0,0,290,45166,0,0],
 [4200,4,5,0,0,0,0,290,58183,0,0],
 [3600,5,0,0,0,0,0,290,82050,0,0],
 [3000,6,0,1,0,0,0,290,66500,0,0],
 [4500,1,0,1,1,0,0,320,64075,0,0],
 [4700,1,10,0,0,1,9,290,71541,0,4138],
 [5500,4,15,0,1,2,9,320,93008,0,6480],
 [11000,1,0,1,0,0,8,290,305275,16147,24422],
];
const base={grossCents:400000,taxClass:1,childAllowanceTenths:0,childlessSurcharge:true,saxonEmployment:false,pvDiscountCount:0,churchRate:0,extraRateHundredths:290,scopeConfirmed:true};
for(const [g,k,z,p,s,d,c,e,l,sol,church] of cases)test('BMF fixture '+g+' class '+k,()=>{
 const o={...base,grossCents:g*100,taxClass:k,childAllowanceTenths:z,childlessSurcharge:!!p,saxonEmployment:!!s,pvDiscountCount:d,churchRate:c,extraRateHundredths:e};
 const t=wageTax2026(o);assert.deepEqual([t.wageTaxCents,t.soliCents,t.churchCents],[l,sol,church]);
});
// Independently derived expected contribution amounts using published rates and BVV rounding.
test('4000 gross, childless outside Saxony',()=>{let r=calculateNet2026(base);assert.deepEqual([r.rvCents,r.avCents,r.kvCents,r.pvCents,r.netCents],[37200,5200,35000,9600,260550]);});
test('caps and commercial rounding',()=>{let r=calculateNet2026({...base,grossCents:1100000});assert.deepEqual([r.rvCents,r.avCents,r.kvCents,r.pvCents],[78585,10985,50859,13951]);});
test('Saxony childless',()=>assert.equal(calculateNet2026({...base,saxonEmployment:true}).pvCents,11600));
test('parent with two eligible children',()=>assert.equal(calculateNet2026({...base,childlessSurcharge:false,pvDiscountCount:1}).pvCents,6200));
test('five eligible children in Saxony',()=>assert.equal(calculateNet2026({...base,childlessSurcharge:false,pvDiscountCount:4,saxonEmployment:true}).pvCents,5200));
test('reject unsupported scope',()=>{for(const x of [{grossCents:200000},{taxClass:6},{scopeConfirmed:false},{pvDiscountCount:1},{factorThousandths:900}])assert.throws(()=>calculateNet2026({...base,...x}));});
test('TK statutory contribution table caps: separate base and supplementary rounding',()=>{
 const r=calculateNet2026({...base,grossCents:1100000,extraRateHundredths:269});
 assert.deepEqual([r.rvCents,r.avCents,r.kvCents,r.pvCents],[78585,10985,50249,13951]);
});
test('separate supplementary rounding at fractional-cent boundary',()=>{
 // 2000.06 × 7.3% -> 146.00; × 1.345% -> 26.90. Combined first would be 172.91.
 const r=calculateNet2026({...base,grossCents:200006,extraRateHundredths:269});
 assert.equal(r.kvCents,17290);
});
test('BMF IV mit Faktor: 4200 EUR, factor 0.900, 0.5 child allowance (independent public form)',()=>{
 const r=wageTax2026({...base,grossCents:420000,taxClass:4,childAllowanceTenths:5,childlessSurcharge:false,factorThousandths:900});
 assert.deepEqual([r.wageTaxCents,r.soliCents,r.churchCents],[52358,0,0]);
});

test('GKV section 3.3 two-step PV rounding at cap (AOK independent reference)',()=>{
 const r=calculateNet2026({...base,grossCents:620000,extraRateHundredths:269,churchRate:8});
 assert.deepEqual([r.pvCents,r.netCents],[13951,366403]);
});
