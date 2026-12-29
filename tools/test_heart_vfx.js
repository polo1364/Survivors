const KINDS=['blight_spore','heart_wisp','valve_guard','vein_caster','throb_tumor','blight_tendril','left_heart','right_heart','blight_heart']
const src=require('./battle_rules')(),mod={exports:{}}
function check(kinds){
 begin({profile:{cls:'swordsman',jobLv:75},stage:6})
 G.enemies=[];G.t=1
 const mobs=kinds.map((kind,i)=>spawnEnemy(kind,60,0,i===2))
 const names=new Map(Object.entries(PROPS).filter(([,p])=>p[3]===5).map(([n,p])=>[p[0],n])),seen=new Set()
 function images(){
  const {above,ground,hero}=battleDraw(G.P)
  const cells=[]
  for(const o of [...ground,...hero,...above]){
   if(o[0]==='image'&&/^(heart_|fx_(?!blood|sword))/.test(o[3]))throw Error('old picture '+o[3])
   if(o[0]!=='cell')continue
   if(![...o[1],...o[4],...o[5]].every(Number.isFinite))throw Error('cell')
   if(o[3]!==5)continue
   const name=names.get(Math.floor(o[5][0]/256)+8*Math.floor(o[5][1]/256))
   seen.add(name);cells.push([name,o[1]])
  }
  return cells
 }
 for(const e of mobs){e.hurtT=e.atkT=0;e.contactAt=1}
 mobs[7].state='inhale';mobs[7].stateT=1
 mobs[8].frenzied=true
 G.beat.on=.2;mobs[4].fuse=.1
 G.shots=[{ring:true},{kind:'blight'},{kind:'blight',ownerKind:'blight_heart'}].map(o=>({...o,x:0,y:0,vx:1,vy:0}))
 G.blasts=[{x:0,y:0,r:70,t:.15,source:'throb_tumor'}]
 G.quakes=[{zones:[{x:0,y:30},{x:140,y:0}],r:110,t:1,delay:3}]
 G.pulses=[{x:0,y:0,r:175,safeAng:1,safe:.7,max:620,col:'blood',t:.6}]
 G.pools=['right_heart','blight_heart'].map(ownerKind=>({ownerKind,img:'fx_blightpool.webp',x:0,y:0,r:80,delay:1,life:5,t:2,a:0}))
 for(const kind of ['heart_wisp','blight_tendril'])spawnEnemy(kind,0,40)
 for(const [file,kind] of [['hatch','left_heart'],['hatch','right_heart'],['frenzy'],['heartburst'],['tendrilwhip'],['heartquake']])addFx('fx_'+file+'.webp',0,0,175,0,.5,false,0,kind)
 const rows=images()
 if(rows.filter(([n])=>n==='shrine').length!==2)throw Error('safe zones')
 const gems=rows.filter(([n,m])=>n==='bloodgem'&&Math.abs(Math.hypot(m[4],m[5])-175)<1).map(([,m])=>Math.atan2(m[5],m[4]))
 if(![.3,1.7].every(a=>gems.some(g=>Math.abs(g-a)<.01)))throw Error('gap')
 G.quakes=[];images()
 for(const e of mobs){e.dead=true;e.deadT=.12}
 images()
 function slots(expected){
  const {above,ground,hero}=battleDraw(G.P)
  const have=[...ground,...hero,...above].map(o=>o[{image:8,cell:6,weapon:5}[o[0]]])
  for(const slot of expected)if(!have.includes(slot))throw Error('missing '+slot)
 }
 begin({profile:{cls:'engineer',jobLv:75},stage:6});G.grow=null   // 接續改版前的局才用這些舊圖
 G.enturrets=['rail','mg','mg'].map((kind,j)=>({kind,heavy:j===2,t:1,life:4,ang:.7,x:0,y:0}))
 G.enmines=[{x:0,y:0,t:.7}]
 G.endrones=[{x:0,y:0,ang:.7,bob:0}]
 slots([14,1,10,5,7])
 begin({profile:{cls:'necro',jobLv:75},stage:6});G.grow=null   // 接續改版前的局才用這些舊圖
 G.ncmin=[false,true].map(big=>({big,x:0,y:0,t:.4,life:5,bob:0,face:1}))
 G.ncpops=[{x:0,y:0,t:.12,r:90}]
 G.ncmarch={x:0,y:0,h:160,t:.35,dir:1}
 slots([1,10,7,14])
 return [...seen]
}
new Function('module','require',src.replace('module.exports={dispatch,',check.toString()+';module.exports={check,dispatch,'))(mod,require)
const seen=mod.exports.check(KINDS)
const expected='fireheart gauntfist hexorb slime tentacle shrine bloodgem icequill eyeheart emberegg bulb bigheart clawP gustI crown'.split(' ')
require('node:assert/strict').deepEqual(expected.filter(n=>!seen.includes(n)),[])
console.log(`${expected.length} heart pictures verified, no retired sheet is drawn`)
