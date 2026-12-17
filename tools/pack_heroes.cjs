// Convert a transparent 4 pose by 6 appearance master into four-frame Godot strips.
// Usage: node tools/pack_heroes.cjs <source directory> <output directory> [job...]
// Requires sharp. All drawing is baked into the original sprite sheets.
const fs=require('node:fs'), path=require('node:path'), sharp=require('sharp')
const [input,out,...jobs]=process.argv.slice(2)
const partsMode=path.basename(input)==='hero-parts'
const roster=Object.keys(require('../game/locales/advancement.json').jobs)
fs.mkdirSync(out,{recursive:true})
async function pack(job){
 const {data,info:{width:w,height:h,channels}}=await sharp(path.join(input,job+'.png')).raw().toBuffer({resolveWithObject:true})
 if(channels!==4)throw Error(job+' requires transparent artwork')
 const labels=new Int32Array(w*h), queue=new Int32Array(w*h), parts=[]
 for(let i=0;i<labels.length;i++){
   if(labels[i]||data[i*4+3]<32)continue
   let n=1,l=w,t=h,r=0,b=0
   const id=parts.length+1
   queue[0]=i;labels[i]=id
   for(let k=0;k<n;k++){
     const p=queue[k],x=p%w,y=Math.floor(p/w)
     l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)
     for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
       const j=p+dx+dy*w
       if(x+dx>=0&&x+dx<w&&j>=0&&j<w*h&&!labels[j]&&data[j*4+3]>=32){labels[j]=id;queue[n++]=j}
     }
   }
   parts.push({id,n,l,t,r,b,x:(l+r)/2,y:(t+b)/2})
 }
 const cells=Array.from({length:24},()=>[])
 for(const p of parts.filter(p=>p.n>15)){
   const col=Math.floor(p.x*4/w),row=Math.floor(p.y*6/h)
   cells[row*4+col].push(p)
 }
 const counts=cells.map(c=>c.reduce((sum,p)=>sum+(p.n>2500),0))
 console.log(job,w,h,counts.join(''),parts.filter(p=>p.n>100&&p.n<=2500).length,'minor')
 if(counts.some(n=>n!==1)||process.env.AUDIT){
   if(!process.env.AUDIT)process.exitCode=1
   console.log(parts.filter(p=>p.n>1500).map(p=>[p.id,p.l,p.t,p.r,p.b].join(',')).join(' '))
   return
 }
 for(let row=0;row<6;row++){
   const images=[]
   for(let col=0;col<4;col++){
     const cell=cells[row*4+col],ids=new Set(cell.map(p=>p.id))
     const left=Math.min(...cell.map(p=>p.l)),top=Math.min(...cell.map(p=>p.t))
     const width=Math.max(...cell.map(p=>p.r))+1-left,height=Math.max(...cell.map(p=>p.b))+1-top
     const pixels=Buffer.alloc(width*height*4)
     for(let y=0;y<height;y++)for(let x=0;x<width;x++){
       const p=(y+top)*w+x+left
       if(ids.has(labels[p]))data.copy(pixels,4*(y*width+x),4*p,4*p+4)
     }
     const sprite=sharp(pixels,{raw:{width,height,channels:4}})
     if(partsMode){
       const png=await sprite.resize(192,192,{fit:'fill'}).png().toBuffer()
       images.push({input:png,left:192*col,top:0})
     }else{
       const {data:png,info}=await sprite.resize(236,222,{fit:'inside'}).png().toBuffer({resolveWithObject:true})
       images.push({input:png,left:256*col+Math.floor((256-info.width)/2),top:233-info.height})
     }
   }
   const name=job+'_'+(row%2?'f':'m')+(1+Math.floor(row/2))+'.png'
   await sharp({create:{width:partsMode?768:1024,height:partsMode?192:256,channels:4,background:'#00000000'}}).composite(images).png().toFile(path.join(out,name))
 }
}
;(async()=>{for(const job of jobs.length?jobs:roster)await pack(job)})()
