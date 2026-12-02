import{readdirSync as rd,readFileSync as rf,mkdirSync as mk,writeFileSync as wf}from'node:fs';
import{join}from'node:path';const[D,V,R,N,A,U,C]=['#DIV/0!','#VALUE!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'].map(Symbol);
const E=v=>typeof v==='symbol';const G=v=>typeof v==='number';const I=v=>typeof v==='string';const B=v=>v?'TRUE':'FALSE';
const fin=v=>Number.isFinite(v)?v:U;const Q=v=>{if(!I(v))return E(v)?v:+v;const m=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v);
return m?+m[1]/(m[2]?100:1):V;};const S=v=>v===null?'':G(v)?String(+v.toPrecision(15)):typeof v==='boolean'?B(v):v;
const T=v=>{if(!I(v))return G(v)?v!==0:v??false;v=v.toUpperCase();return v==='TRUE'||(v==='FALSE'?false:V);
};const K=v=>G(v)?0:I(v)?1:2;
function cmp(a,b){const zero=v=>[0,'',false][K(v)];a??=zero(b);b??=zero(a);const d=K(a)-K(b);if(d)return Math.sign(d);
if(I(a))a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:+(a>b);}const X=s=>s.charCodeAt(0)-64;const Y=(c,r)=>32*r+c;
const Z=s=>Y(X(s),+s.slice(1));const F=Math.floor,L=Math.min,H=Math.max;const P=new Map(['= <> < > <= >=','&','+ -','* /','^'].flatMap((s,i)=>s.split(' ').map(op=>[op,i+1])));
function parse(src,rr){const rx=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
let t;
function J(){t=rx.exec(src)||[];}
function M(op){if(t[5]!==op)return false;J();return true;}
function prim(){const[,n,s,re,w]=t;J();if(n)return['v',+n];if(s)return['v',s.slice(1,-1).replaceAll('""','"')];
if(re){const[a,b=a]=re.replaceAll('$','').split(':');const x=X(a),y=X(b),r=+a.slice(1),q=+b.slice(1);
const node=['r',L(x,y),L(r,q),H(x,y),H(r,q),!re.includes(':')];rr.push(node);return node;}if(w){const f=w.toUpperCase(),as=[];
if(!M('('))return['v',f==='TRUE'?true:f==='FALSE'?false:N];if(!M(')')){do as.push(O(1));while(M(','));
J();}return['f',f,as];}const a=O(1);J();return a;}
function sign(){const op=t[5];return M('+')||M('-')?['u',op,sign()]:prim();}
function O(lv){let a=sign(),p;while(M('%'))a=['u','%',a];while((p=P.get(t[5]))>=lv){const op=t[5];J();
a=['b',op,a,O(p+1)];}return a;}J();return O(1);}
function dy(y,m,d){y-=+(m<=2);const e=F(y/400),z=y-e*400;const day=F((153*(m+(m>2?-3:9))+2)/5)+d-1;return e*146097+(z*365+F(z/4)-F(z/100)+day)-719468;
}const ep=dy(1899,12,30);
function cv(z){z+=719468;const e=F(z/146097),d=z-e*146097;const y=F((d-F(d/1460)+F(d/36524)-F(d/146096))/365);
const a=d-(365*y+F(y/4)-F(y/100)),p=F((5*a+2)/153);const m=p+(p<10?3:-9);return[y+e*400+(m<=2?1:0),m,a-F((153*p+2)/5)+1];
}const bad=n=>n<61||n>2958465;const rect=a=>a[0]==='r';
function bin(op,a,b){const p=P.get(op),ca=p===1?v=>v:p===2?S:Q;a=ca(a);if(E(a))return a;b=ca(b);if(E(b))return b;
if(p===1){const d=cmp(a,b);return op==='='?d===0:op==='<>'?d!==0:op==='<'?d<0:op==='>'?d>0:op==='<='?d<=0:d>=0;
}if(op==='&')return a+b;if(a===0&&op==='^'){if(b===0)return U;if(b<0)return D;}if(op==='/'&&b===0)return D;
return fin(op==='+'?a+b:op==='-'?a-b:op==='*'?a*b:op==='/'?a/b:Math.pow(a,b));}
function W(fs){let i=0;const st=[];
function vs(v){let low=v.i=++i;st.push(v);for(const w of v.dp){if(!w.i)low=L(low,vs(w));else if(w.i>0)low=L(low,w.i);
}if(low===v.i){const cy=st.at(-1)!==v||v.dp.includes(v);let w;do{w=st.pop();w.i=-w.i;if(cy)w.val=C;}while(w!==v);
}return low;}for(const v of fs)if(!v.i)vs(v);}const fmt=v=>E(v)?v.description:I(v)?JSON.stringify(v):typeof v==='boolean'?B(v):String(v);
function wb(text){const g=new Map(),out=[];for(const line of text.split('\n'))if(line){const tab=line.indexOf('\t'),s=line.slice(tab+1),re=line.slice(0,tab),k=Z(re);
const ce={k};if(s[0]==='='){ce.rr=[];ce.a=parse(s.slice(1),ce.rr);out.push([re,k]);}else ce.val=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
g.set(k,ce);}const fs=[...g.values()].filter(x=>x.a);for(const v of fs){v.dp=fs.filter(w=>v.rr.some(([,a,b,c,d])=>{
const x=w.k%32,y=w.k>>5;return a<=x&&x<=c&&b<=y&&y<=d;}));}W(fs);
function get(k){const x=g.get(k);return x?(x.val??=(ev(x.a)??0)):null;}
function*$([,a,b,c,d]){for(let y=b;y<=d;y++)for(let x=a;x<=c;x++)yield get(Y(x,y));}
function lk(v,list,t){let k=0,fd=0;for(const x of list){k++;if(x===null||typeof x!==typeof v)continue;
const d=cmp(x,v);if(t===0){if(d===0)return k;}else if(t===1?d<=0:d>=0)fd=k;else break;}return fd;}
function ag(f,as){let cnt=0,sum=0,ext=0,text='';for(const a of as){const r=rect(a);for(let v of r?$(a):[ev(a)]){
if(f==='COUNT'){if(G(v)||(!r&&v!==null&&!E(Q(v))))cnt++;continue;}if(E(v))return v;if(f==='CONCAT'){text+=S(v);
continue;}if(r&&!G(v))continue;v=Q(v);if(E(v))return v;if(!cnt||(f==='MIN'?v<ext:v>ext))ext=v;cnt++;sum+=v;
}}switch(f){case'COUNT':return cnt;case'CONCAT':return text;case'MIN':case'MAX':return ext;case'SUM':return fin(sum);
default:return cnt?fin(sum/cnt):D;}}
function call(f,as){const n=as.length,val=i=>ev(as[i]);const it=i=>{if(i>=n)return 1;const v=Q(val(i));return E(v)?v:Math.trunc(v);};
let a,b,c,q;switch(f){case'SUM':case'AVERAGE':case'MIN':case'MAX':case'COUNT':case'CONCAT':return ag(f,as);
case'IF':if(n<2||n>3)return V;a=T(val(0));return E(a)?a:a?val(1):n===3?val(2):false;case'INDEX':case'VLOOKUP':case'MATCH':{
const index=f==='INDEX',v=f==='VLOOKUP',lo=v?3:2;if(n<lo||n>lo+1)return V;if(!index){a=val(0);if(E(a))return a;
if(a===null)return A;}q=as[index?0:1];if(!rect(q))return V;const[,x,y,u,w]=q;if(index){b=it(1);if(E(b))return b;
c=it(2);if(E(c))return c;if(n===2&&x!==u&&y===w)[b,c]=[c,b];if(b<1||c<1)return V;if(b>w-y+1||c>u-x+1)return R;
return get(Y(x+c-1,y+b-1));}if(v){b=it(2);if(E(b))return b;c=n===4?T(val(3)):true;if(E(c))return c;if(b<1)return V;
if(b>u-x+1)return R;const k=lk(a,$(['r',x,y,x,w]),+c);return k?get(Y(x+b-1,y+k-1)):A;}b=it(2);if(E(b))return b;
return x!==u&&y!==w?A:lk(a,$(q),Math.sign(b))||A;}case'LEFT':case'RIGHT':case'LEN':if(n<1||n>(f==='LEN'?1:2))return V;
a=S(val(0));if(E(a)||f==='LEN')return E(a)?a:a.length;b=it(1);if(E(b))return b;return b<0?V:f==='LEFT'?a.slice(0,b):b===0?'':a.slice(-b);
case'DATE':if(n!==3)return V;a=it(0);if(E(a))return a;b=it(1);if(E(b))return b;c=it(2);if(E(c))return c;
if(a<1900||a>9999)return U;b=a*12+(b-1);a=F(b/12);c=dy(a,b-a*12+1,1)+(c-1)-ep;return bad(c)?U:c;case'YEAR':case'MONTH':case'DAY':
if(n!==1)return V;a=Q(val(0));if(E(a))return a;a=F(a);return bad(a)?U:cv(a+ep)[f==='YEAR'?0:f==='MONTH'?1:2];
default:return N;}}
function ev([t,a,b,c,d,s]){switch(t){case'v':return a;case'r':return s?get(Y(a,b)):V;case'f':return call(a,b);
case'b':return bin(a,ev(b),ev(c));case'u':{const v=ev(b);if(a==='+')return v;const n=Q(v);return E(n)?n:a==='%'?n/100:n===0?0:-n;
}}}return out.map(([re,k])=>`${re}\t${fmt(get(k))}\n`).join('');}const{MAKEFUN_INPUT_DIR:ip='/input',MAKEFUN_OUTPUT_DIR:ot='/output'}=process.env;
for(const id of rd(ip,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name).sort()){const dir=join(ot,id);
mk(dir,{recursive:true});wf(join(dir,'values.txt'),wb(rf(join(ip,id,'workbook.txt'),'utf8')));}
