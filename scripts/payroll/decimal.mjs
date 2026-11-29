// Exact rational arithmetic for PAP decimal expressions. Rounding happens only at the PAP's explicit calls.
const abs=n=>n<0n?-n:n;
function gcd(a,b){a=abs(a);b=abs(b);while(b){[a,b]=[b,a%b];}return a||1n;}
class Decimal {
  constructor(n,d=1n){
    if(d===0n)throw RangeError('division by zero');if(d<0n){n=-n;d=-d;}
    const g=gcd(n,d);this.n=n/g;this.d=d/g;
  }
  static of(x){
    if(x instanceof Decimal)return x;
    const s=String(x);const m=/^(-?)(\d+)(?:\.(\d+))?$/.exec(s);
    if(!m)throw TypeError('Invalid decimal');
    const f=m[3]||'';return new Decimal(BigInt(m[1]+m[2]+f),10n**BigInt(f.length));
  }
  add(x){x=Decimal.of(x);return new Decimal(this.n*x.d+x.n*this.d,this.d*x.d);}
  subtract(x){x=Decimal.of(x);return new Decimal(this.n*x.d-x.n*this.d,this.d*x.d);}
  multiply(x){x=Decimal.of(x);return new Decimal(this.n*x.n,this.d*x.d);}
  divide(x,scale,mode){x=Decimal.of(x);const d=new Decimal(this.n*x.d,this.d*x.n);return scale===undefined?d:d.setScale(scale,mode);}
  setScale(scale,mode){const u=10n**BigInt(scale);const n=this.n*u;let q=n/this.d;const rem=n%this.d;
    if(mode==='UP'&&rem)q+=n<0n?-1n:1n;
    else if(mode!=='UP'&&mode!=='DOWN')throw Error('Unknown rounding mode');
    return new Decimal(q,u);
  }
  compareTo(x){x=Decimal.of(x);const a=this.n*x.d-x.n*this.d;return a<0n?-1:a>0n?1:0;}
  longValue(){const n=Number(this.n/this.d);if(!Number.isSafeInteger(n))throw RangeError('Unsafe output');return n;}
}
export const BigDecimal=Object.freeze({ZERO:Decimal.of(0),ONE:Decimal.of(1),valueOf:Decimal.of,ROUND_UP:'UP',ROUND_DOWN:'DOWN'});
