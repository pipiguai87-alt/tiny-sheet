import {readdirSync,readFileSync,mkdirSync,writeFileSync} from "node:fs"
const value="#VALUE!",na="#N/A",num="#NUM!",div="#DIV/0!",ref="#REF!",unknown="#NAME?",cycle="#CIRC!"
class Fault extends Error{}
function bad(s){throw new Fault(s)}
const fault=x=>x instanceof Fault
function safe(x){if(fault(x))throw x;return x}
const finite=x=>isFinite(x)?x:bad(num)
const decimal=/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?%?$/i
const str=x=>typeof x==="string"
const nmb=x=>typeof x==="number"
const bl=x=>typeof x==="boolean"
const capBool=x=>bl(x)?String(x).toUpperCase():x
function number(x){
 if(!str(x))return +x
 x=x.trim()
 if(!decimal.test(x))return bad(value)
 return +x.replace(/%$/,"")/(x.endsWith("%")?100:1)
}
const text=x=>x===null?"":nmb(x)?String(+x.toPrecision(15)):capBool(x)
function bool(x){
 if(!str(x))return !!x
 const s=x.toUpperCase()
 return s==="TRUE"?true:s==="FALSE"?false:bad(value)
}
const integer=x=>Math.trunc(number(x))
const rank=x=>nmb(x)?0:str(x)?1:2
function compare(a,b){
 if(a===null)a=str(b)?"":bl(b)?false:0
 if(b===null)b=str(a)?"":bl(a)?false:0
 const d=rank(a)-rank(b)
 if(d)return d
 if(str(a)){a=a.toLowerCase();b=b.toLowerCase()}
 return +(a>b)-(a<b)
}
const address=/^\$?[A-Z]\$?[1-9]\d{0,2}$/
function key(s){s=s.replaceAll("$","");return +s.slice(1)*32+s.charCodeAt(0)-65}
const prec={"=":1,"<>":1,"<":1,">":1,"<=":1,">=":1,"&":2,"+":3,"-":3,"*":4,"/":4,"^":5,"%":6}
function parse(s){
 const t=s.match(/"(?:[^"]|"")*"|[A-Z_$][\w$.]*|\d+(?:\.\d+)?|<>|<=|>=|\S/gi)
 let i=0
 function expr(p){
  let x=t[i++],a
  if(x==="+"||x==="-")a=["u",x,expr(7)]
  else if(x==="("){a=expr(1);i++}
  else if(x[0]==='"')a=x.slice(1,-1).replaceAll('""','"')
  else if(/^\d/.test(x))a=+x
  else{
   x=x.toUpperCase()
   if(t[i]==="("){
    i++
    const args=[]
    if(t[i]!==")"){do{args.push(expr(1))}while(t[i++]===",")}
    else i++
    a=["!",x,args]
   }else if(address.test(x)){
    const l=key(x)
    if(t[i]===":"){
     const r=key(t[++i].toUpperCase());i++
     const c=l%32,d=r%32,m=l-c,n=r-d
     a=["@",Math.min(m,n)+Math.min(c,d),Math.max(m,n)+Math.max(c,d)]
    }else a=["@",l]
   }else a=x==="TRUE"?true:x==="FALSE"?false:["?"]
  }
  for(let op;prec[op=t[i]]>=p;){
   i++
   a=op==="%"?["%",a]:[op,a,expr(prec[op]+1)]
  }
  return a
 }
 return expr(1)
}
function* cells(a){
 const l=a[1],h=a[2]??l
 for(let r=l-l%32;r<=h-h%32;r+=32)for(let c=l%32;c<=h%32;c++)yield r+c
}
function* links(a){
 if(!Array.isArray(a))return
 if(a[0]==="@")yield* cells(a)
 else for(const node of a[0]==="!"?a[2]:a.slice(1))yield* links(node)
}
const arity={IF:23,VLOOKUP:34,INDEX:23,MATCH:23,LEFT:12,RIGHT:12,LEN:11,DATE:33,YEAR:11,MONTH:11,DAY:11}
const folds=new Set(["SUM","AVERAGE","MIN","MAX","COUNT","CONCAT"])
const day=86400000,epoch=Date.UTC(1899,11,30)
function serial(n){return n>=61&&n<=2958465?n:bad(num)}
function workbook(input){
 const ast=new Map(),memo=new Map()
 for(const line of input.split("\n")){
  if(!line)continue
  const [r,s]=line.split("\t"),k=key(r)
  if(s[0]==="=")ast.set(k,parse(s.slice(1)))
  else memo.set(k,s[0]==="'"?s.slice(1):s==="TRUE"?true:s==="FALSE"?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s)
 }
 const graph=new Map([...ast].map(([k,a])=>[k,new Set([...links(a)].filter(j=>ast.has(j)))]))
 for(const k of ast.keys()){
  const seen=new Set([k])
  function reaches(j){
   for(const q of graph.get(j)){
    if(q===k)return true
    if(!seen.has(q)){seen.add(q);if(reaches(q))return true}
   }
  }
  if(reaches(k))memo.set(k,new Fault(cycle))
 }
 function capture(a){try{return run(a)}catch(e){if(!fault(e))throw e;return e}}
 function get(k){
  if(!memo.has(k)&&ast.has(k))memo.set(k,capture(ast.get(k)))
  return memo.get(k)??null
 }
 function call(f,a){
  const v=i=>run(a[i]),n=i=>integer(v(i)),r=i=>a[i]?.[0]==="@"?a[i]:bad(value)
  if(folds.has(f)){
   let sum=0,c=0,b,out=""
   for(const arg of a){
    const r=arg?.[0]==="@"
    for(const k of r?cells(arg):[0]){
     let x=r?get(k):capture(arg)
     if(f==="COUNT"){c+=+(nmb(x)||!r&&(bl(x)||str(x)&&decimal.test(x.trim())));continue}
     safe(x)
     if(f==="CONCAT")out+=text(x)
     else if(!r||nmb(x)){x=number(x);sum+=x;c++;if(b===undefined||(f==="MIN"?x<b:x>b))b=x}
    }
   }
   return f==="CONCAT"?out:f==="COUNT"?c:f==="SUM"?finite(sum):f!=="AVERAGE"?b??0:c?finite(sum/c):bad(div)
  }
  const limits=arity[f]
  if(!limits)return bad(unknown)
  if(a.length<(limits/10|0)||a.length>limits%10)return bad(value)
  if(f==="IF")return bool(v(0))?v(1):a.length===3?v(2):false
  if(f==="LEN"||f==="LEFT"||f==="RIGHT"){
   const s=text(v(0))
   if(f==="LEN")return s.length
   const q=a.length===2?n(1):1
   return q<0?bad(value):f==="LEFT"?s.slice(0,q):s.slice(Math.max(0,s.length-q))
  }
  if(f==="DATE"){
   const y=n(0),m=n(1),d=n(2)
   return y<1900||y>9999?bad(num):serial((Date.UTC(y,m-1,d)-epoch)/day)
  }
  if(f==="YEAR"||f==="MONTH"||f==="DAY"){
   const d=new Date(epoch+day*serial(Math.floor(number(v(0)))))
   return f==="YEAR"?d.getUTCFullYear():f==="MONTH"?d.getUTCMonth()+1:d.getUTCDate()
  }
  const idx=f==="INDEX",look=f==="VLOOKUP",needle=idx?null:v(0)
  if(!idx&&needle===null)return bad(na)
  const b=r(+!idx),l=b[1],h=b[2]??l,w=h%32-l%32+1,z=(h>>5)-(l>>5)+1
  if(idx){
   let y=n(1),x=a.length===3?n(2):1
   if(a.length===2&&z===1&&w>1){x=y;y=1}
   return x<1||y<1?bad(value):x>w||y>z?bad(ref):safe(get(l+(y-1)*32+x-1))
  }
  const col=look?n(2):1
  const mode=look?+(a.length===3||bool(v(3))):a.length===3?Math.sign(n(2)):1
  if(col<1)return bad(value)
  if(col>w)return bad(ref)
  if(!look&&w>1&&z>1)return bad(na)
  let found=-1
  const length=look?z:w*z,step=!look&&z===1?1:32
  for(let j=0;j<length;j++){
   const x=get(l+j*step)
   if(x===null||fault(x)||typeof x!==typeof needle)continue
   const d=compare(x,needle)
   if(!mode&&d===0){found=j;break}
   if(mode){if(d*mode>0)break;found=j}
  }
  return found<0?bad(na):look?safe(get(l+found*32+col-1)):found+1
 }
 function run(a){
  if(!Array.isArray(a))return a
  const [op,x,y]=a
  if(op==="?")return bad(unknown)
  if(op==="@")return y===undefined?safe(get(x)):bad(value)
  if(op==="!")return call(x,y)
  if(op==="u")return finite((x==="-"?-1:1)*number(run(y)))
  const l=run(x)
  if(op==="%")return finite(number(l)/100)
  if(op==="&")return text(l)+text(run(y))
  if(prec[op]===1){
   const d=compare(l,run(y))
   return op==="="?d===0:op==="<>"?d!==0:op==="<"?d<0:op===">"?d>0:op==="<="?d<=0:d>=0
  }
  const u=number(l),v=number(run(y))
  if(op==="/"&&v===0)return bad(div)
  if(op==="^"&&u===0&&v<=0)return bad(v===0?num:div)
  return finite(op==="+"?u+v:op==="-"?u-v:op==="*"?u*v:op==="/"?u/v:u**v)
 }
 let out=""
 for(const k of ast.keys()){
  const x=get(k)
  out+=String.fromCharCode(65+k%32)+(k>>5)+"\t"+(fault(x)?x.message:str(x)?JSON.stringify(x):capBool(x??0))+"\n"
 }
 return out
}
const source=process.env.MAKEFUN_INPUT_DIR||"/input",dest=process.env.MAKEFUN_OUTPUT_DIR||"/output"
for(const id of readdirSync(source)){
 const target=dest+"/"+id
 mkdirSync(target,{recursive:true})
 writeFileSync(target+"/values.txt",workbook(readFileSync(source+"/"+id+"/workbook.txt","utf8")))
}
