// Draft, not production. Monthly regular employment in 2026 only.
// Sources: BMAS 2026 Rechengrößen and 2026 changes; BMG financing GKV/SPV;
// BVV §§1–2; SGB V §249; SGB XI §§55,58. See VALIDATION.md.
import {pap2026} from './pap2026.mjs';
export const LIMITS=Object.freeze({minGrossCents:200001,rvAvCents:845000,kvPvCents:581250});
function whole(n,min,max,label){if(!Number.isSafeInteger(n)||n<min||n>max)throw RangeError(label);return n;}
function roundRatio(n,d){return Number((BigInt(n)*2n+BigInt(d))/(2n*BigInt(d)));}
function contribution(cents,rate){return roundRatio(BigInt(cents)*BigInt(rate),100000n);}
function xmlInputs(o){
 const gross=whole(o.grossCents,0,100000000,'grossCents'),klasse=whole(o.taxClass,1,6,'taxClass');
 const child=whole(o.childAllowanceTenths,0,100,'childAllowanceTenths');
 const extra=whole(o.extraRateHundredths,0,10000,'extraRateHundredths');
 const discount=whole(o.pvDiscountCount,0,4,'pvDiscountCount');
 if(typeof o.childlessSurcharge!=='boolean'||typeof o.saxonEmployment!=='boolean')throw TypeError('PV flags');
 if(o.childlessSurcharge&&discount)throw RangeError('inconsistent PV status');
 if(klasse>=5&&child!==0)throw RangeError('child allowance not applicable');
 if(![0,8,9].includes(o.churchRate))throw RangeError('churchRate');
 const factor=o.factorThousandths??null;
 if(factor!==null){if(klasse!==4)throw RangeError('factor only in IV');whole(factor,1,999,'factorThousandths');}
 return {RE4:gross,LZZ:2,STKL:klasse,ZKF:(child/10).toFixed(1),KVZ:(extra/100).toFixed(2),PVA:discount,PVZ:Number(o.childlessSurcharge),PVS:Number(o.saxonEmployment),R:Number(o.churchRate!==0),af:Number(factor!==null),f:factor===null?1:factor/1000};
}
export function wageTax2026(o){
 const pap=pap2026(xmlInputs(o));
 return {wageTaxCents:pap.LSTLZZ,soliCents:pap.SOLZLZZ,churchCents:Number(BigInt(pap.BK)*BigInt(o.churchRate)/100n),churchBaseCents:pap.BK};
}
export function calculateNet2026(o){
 xmlInputs(o);
 // One regular job, full month, general statutory insurance; unsupported combinations fail closed.
 if(o.scopeConfirmed!==true||o.taxClass===6||o.grossCents<LIMITS.minGrossCents)
  throw RangeError('Unsupported employment; use separate official payroll tools');
 const gross=o.grossCents,rvBase=Math.min(gross,LIMITS.rvAvCents),kvBase=Math.min(gross,LIMITS.kvPvCents);
 const rv=contribution(rvBase,9300),av=contribution(rvBase,1300);
 const kv=contribution(kvBase,7300)+contribution(kvBase,5*o.extraRateHundredths);
 // GKV-Spitzenverband 31 March 2025, section 3.3: permitted two-step rounding.
 const pv=contribution(kvBase,o.saxonEmployment?2300:1800)+contribution(kvBase,o.childlessSurcharge?600:0)-contribution(kvBase,250*o.pvDiscountCount);
 const tax=wageTax2026(o),social=rv+av+kv+pv;
 return {...tax,rvCents:rv,avCents:av,kvCents:kv,pvCents:pv,socialCents:social,netCents:gross-social-tax.wageTaxCents-tax.soliCents-tax.churchCents};
}
