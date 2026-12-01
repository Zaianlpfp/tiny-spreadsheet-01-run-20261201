import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs'
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:W='/output'}=process.env
const N=v=>typeof v=='number',S=v=>typeof v=='string',B=v=>typeof v=='boolean'
const[D,V,R,NM,NA,NU,CI]=['#DIV/0!','#VALUE!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'].map(c=>({e:c}))
const ie=v=>v!=null&&typeof v=='object'
const th=x=>{throw x}
const fin=x=>isFinite(x)?x:NU
const NR=/^\s*([+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?)\s*(%?)\s*$/
const num=v=>N(v)?v:v==null?0:ie(v)?th(v):B(v)?+v:((m)=>m?+m[1]/(m[4]?100:1):th(V))(NR.exec(v))
const txt=v=>ie(v)?th(v):S(v)?v:v==null?'':B(v)?v?'TRUE':'FALSE':String(+v.toPrecision(15))
const bol=v=>B(v)?v:ie(v)?th(v):v==null?false:N(v)?v!=0:({TRUE:true,FALSE:false})[v]??th(V)
const rk=v=>N(v)?0:S(v)?1:2
const cmp=(a,b)=>{a??=N(b)?0:S(b)?'':false;b??=N(a)?0:S(a)?'':false;const x=rk(a)-rk(b);a=S(a)?a.toLowerCase():a;b=S(b)?b.toLowerCase():b;return x||(a>b)-(a<b)}
const D0=-2209161600000
let cell=()=>null
const cellsOf=q=>{const o=[];for(let r=q[1],c;r<=q[3];r++)for(c=q[0];c<=q[2];c++)o.push(cell(c,r));return o}
const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||ie(x)||rk(x)!=rk(v))continue;const o=cmp(x,v);if(!t){if(o==0)return k}else if(o*t<1)f=k;else break}return f}
const K={'=':o=>!o,'<>':o=>!!o,'<':o=>o<0,'>':o=>o>0,'<=':o=>o<=0,'>=':o=>o>=0}
function bin(op,a,b){if(op=='&')return txt(a)+txt(b);if(K[op]){if(ie(a))throw a;if(ie(b))throw b;return K[op](cmp(a,b))}const x=num(a),y=num(b);if(op=='/')return!y?D:fin(x/y);if(op=='^'){const p=x**y;return!x&&y<=0?(y?D:NU):p!=p?NU:fin(p)}return fin(op=='+'?x+y:op=='-'?x-y:x*y)}
const argc=(a,l,h)=>a.length<l||a.length>h
const arg=(a,i)=>num(a[i]())|0
const vl=(a,l,h)=>{if(argc(a,l,h))throw V;const v=a[0]();if(ie(v))throw v;if(v==null)throw NA;const q=a[1].q;if(!q)throw V;return[v,q]}
const side=(a,l)=>{if(argc(a,1,2))return V;const t=txt(a[0]());const n=a[1]?arg(a,1):1;if(n<0)return V;return l?t.slice(0,n):t.slice(t.length-n)}
const part=(a,k)=>{if(a.length!=1)return V;const n=arg(a,0);if(n<61||n>2958465)return NU;const t=new Date(D0+n*864e5);return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()][k]}
const ag=f=>a=>{const o=[];for(const n of a){const q=n.q;for(const v of q?cellsOf(q):[num(n())]){if(ie(v))throw v;if(N(v))o.push(v)}}return f(o)}
const F={
SUM:ag(x=>fin(x.reduce((s,v)=>s+v,0))),
AVERAGE:ag(x=>x.length?fin(x.reduce((s,v)=>s+v,0)/x.length):D),
MIN:ag(x=>x.length?Math.min(...x):0),
MAX:ag(x=>x.length?Math.max(...x):0),
COUNT:a=>{let n=0;for(const x of a){const q=x.q;if(q){for(const v of cellsOf(q))if(N(v))n++;continue}const v=(()=>{try{return x()}catch(e){if(e&&e.e)return null;throw e}})();if(N(v))n++;else if(B(v)||S(v)&&NR.test(v))n++}return n},
IF:a=>{if(argc(a,2,3))return V;if(bol(a[0]()))return a[1]();return a[2]?a[2]():false},
VLOOKUP:a=>{const[v,q]=vl(a,3,4);const c=arg(a,2);const p=a[3]?+bol(a[3]()):1;if(c<1)return V;if(c>q[2]-q[0]+1)return R;const k=look(v,cellsOf([q[0],q[1],q[0],q[3]]),p);return k<0?NA:cell(q[0]+c-1,q[1]+k)},
INDEX:a=>{if(argc(a,2,3))return V;const q=a[0].q;if(!q)return V;let r=arg(a,1),c=a[2]?arg(a,2):1;if(!a[2]&&q[1]==q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)return V;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return R;return cell(q[0]+c-1,q[1]+r-1)},
MATCH:a=>{const[v,q]=vl(a,2,3);const t=a[2]?Math.sign(arg(a,2)):1;if(q[1]!=q[3]&&q[0]!=q[2])return NA;const k=look(v,cellsOf(q),t);return k<0?NA:k+1},
CONCAT:a=>{let s='';for(const n of a){const q=n.q;for(const v of q?cellsOf(q):[n()])s+=txt(v)}return s},
LEFT:a=>side(a,1),
RIGHT:a=>side(a,0),
LEN:a=>a.length==1?txt(a[0]()).length:V,
DATE:a=>{if(a.length!=3)return V;const[y,m,d]=[0,1,2].map(i=>arg(a,i));if(y<1900||y>9999)return NU;const s=(new Date(0).setUTCFullYear(y,m-1,1)-D0)/864e5+(d-1);return s>=61&&s<=2958465?s:NU},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2)}
const TR=/^\s*(?:(\d+\.?\d*)|("[^"]*")|([A-Z$]+[1-9]\d{0,2}(?::[A-Z$]+[1-9]\d{0,2})?)|([A-Za-z]\w*)|(<>|<=|>=|[-+*/^&=<>%(),]))/
const cv=[x=>+x,x=>x.slice(1,-1),x=>x.replace(/\$/g,''),x=>x]
const rc=s=>[s.charCodeAt(0)-64,+s.slice(1)]
const dq=(f,q)=>(f.q=q,f)
function parse(s){let i=1,k=0,v,j;const q=[];const nx=()=>{const m=TR.exec(s.slice(i));if(!m)return k=-1;i+=m[0].length;for(j=1;!m[j];j++);v=j==5?(k=4,m[5]):cv[k=j-1](m[j])};const op=w=>k==4&&v==w;const cl=()=>{if(!op(')'))throw 0;nx()};const prim=()=>{const kk=k,x=v;nx();if(kk<2)return()=>x;if(kk==2){const[p,q2]=x.split(':');const A=rc(p),C=q2?rc(q2):A,r=[A[0],A[1],C[0],C[1]];q.push(r);return q2?dq(()=>th(V),r):dq(()=>cell(A[0],A[1]),r)}if(kk==3){if(op('(')){nx();const a=[];while(!op(')')){a.push(cm());if(!op(','))break;nx()}cl();return()=>F[x]?F[x](a):NM}return()=>({TRUE:true,FALSE:false})[x]??th(NM)}if(x=='('){const e=cm();cl();return e}throw 0};const un=()=>{let a;if(op('-')|op('+')){const o=v;nx();const b=un();a=o=='+'?b:()=>-num(b())}else a=prim();while(op('%')){nx();const f=a;a=()=>num(f())/100}return a};const bn=(n,o)=>()=>{let a=n();while(k==4&o.includes(v)){const p=v;nx();const b=n(),f=a;a=()=>bin(p,f(),b())}return a};const pw=bn(un,'^'),pr=bn(pw,'*/'),sm=bn(pr,'+-'),am=bn(sm,'&'),cm=bn(am,'><=<>=');nx();const r=cm();if(k+1)throw 0;return[r,q]}
const fmt=v=>ie(v)?v.e:B(v)?v?'TRUE':'FALSE':S(v)?JSON.stringify(v):''+v
function wb(t){const cs=[],fs=[];for(const l of t.split('\n'))if(l){const[f,s]=l.split('\t'),c=f.charCodeAt(0)-64,r=+f.slice(1),x={c,r,t:f};if(s[0]=='='){x.d=parse(s);fs.push(x)}else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d/.test(s)?+s:s;cs[r*32+c]=x}
const cc=new Set()
const reach=(a,b,s=new Set())=>{for(const[c1,r1,c2,r2]of a.d[1])for(let y=r1;y<=r2;y++)for(let x=c1;x<=c2;x++){const w=cs[y*32+x];if(w&&w.d&&!s.has(w)&&s.add(w)&&(w==b||reach(w,b,s)))return 1}return 0}
for(const f of fs)if(reach(f,f))cc.add(f)
cell=(c,r)=>{const x=cs[r*32+c];if(!x||!x.d)return x&&x.v;if(cc.has(x))return CI;if(x.v===undefined){try{x.v=x.d[0]()}catch(e){x.v=e}x.v??=0}return x.v}
return fs.map(x=>x.t+'\t'+fmt(cell(x.c,x.r))+'\n').join('')}
for(const id of readdirSync(I)){mkdirSync(W+'/'+id,{recursive:true});writeFileSync(W+'/'+id+'/values.txt',wb(readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
