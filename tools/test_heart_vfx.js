const src=require('./battle_rules')(),mod={exports:{}}
function check(){
 begin({profile:{cls:'swordsman',jobLv:75},stage:6})
 G.enemies=[];G.t=1
 const mobs=heartKinds.map((kind,i)=>spawnEnemy(kind,0,0,i===2))
 const ids=new Set()
 function images(){
  const {above,ground,hero}=battleDraw(G.P)
  const rows=[...ground,...hero,...above].filter(o=>o[0]==='image')
  for(const o of rows){
   if(![...o[1],...o[4]].every(Number.isFinite))throw Error(o[3])
   if(o[3].startsWith('heart_'))ids.add(o[3].slice(6,-4))
  }
  return rows
 }
 for(const e of mobs){e.hurtT=e.atkT=0;e.contactAt=1}
 mobs[7].state='inhale';mobs[7].stateT=1
 G.beat.on=.2;mobs[4].fuse=.1
 G.shots=[{ring:true},{kind:'blight'},{kind:'blight',ownerKind:'blight_heart'}].map(o=>({...o,x:0,y:0,vx:1,vy:0}))
 G.blasts=[{x:0,y:0,r:70,t:.15,source:'throb_tumor'}]
 G.quakes=[{zones:[{x:0,y:30},{x:140,y:0}],r:110,t:1,delay:3}]
 G.pulses=[{x:0,y:0,r:175,safeAng:1,safe:.7,max:620,col:'blood',t:.6}]
 G.pools=['right_heart','blight_heart'].map(ownerKind=>({ownerKind,img:'fx_blightpool.webp',x:0,y:0,r:80,delay:1,life:5,t:2,a:0}))
 for(const [file,kind] of [['hatch','left_heart'],['hatch','right_heart'],['frenzy'],['heartburst'],['tendrilwhip']])addFx('fx_'+file+'.webp',0,0,175,0,.5,false,0,kind)
 const rows=images()
 if(rows.filter(o=>o[3]==='heart_m8-safe.png').length!==2)throw Error('safe zones')
 if(Math.abs(rows.find(o=>o[3]==='heart_m6-cast.png')[1][0]-Math.cos(1))>.001)throw Error('gap')
 for(const e of mobs){e.dead=true;e.deadT=.12}
 images()
 function slots(expected){
  const {above,ground,hero}=battleDraw(G.P)
  const have=[...ground,...hero,...above].map(o=>o[{image:8,cell:6,weapon:5}[o[0]]])
  for(const slot of expected)if(!have.includes(slot))throw Error('missing '+slot)
 }
 begin({profile:{cls:'engineer',jobLv:75},stage:6})
 G.enturrets=['rail','mg','mg'].map((kind,j)=>({kind,heavy:j===2,t:1,life:4,ang:.7,x:0,y:0}))
 G.enmines=[{x:0,y:0,t:.7}]
 G.endrones=[{x:0,y:0,ang:.7,bob:0}]
 slots([14,1,10,5,7])
 begin({profile:{cls:'necro',jobLv:75},stage:6})
 G.ncmin=[false,true].map(big=>({big,x:0,y:0,t:.4,life:5,bob:0,face:1}))
 G.ncpops=[{x:0,y:0,t:.12,r:90}]
 G.ncmarch={x:0,y:0,h:160,t:.35,dir:1}
 slots([1,10,7,14])
 return [...ids]
}
new Function('module','require',src.replace('module.exports={dispatch,',check.toString()+';module.exports={check,dispatch,'))(mod,require)
const ids=mod.exports.check()
const files=require('node:fs').readdirSync(require('node:path').join(__dirname,'../game/assets/sprites/battle'))
const expected=files.filter(f=>/^heart_.*\.png$/.test(f)).map(f=>f.slice(6,-4))
require('node:assert/strict').deepEqual(expected.filter(id=>!ids.includes(id)),['m6-ring','m8-cast'])
require('node:assert/strict').equal(ids.length,42)
console.log('42 heart effects verified, 2 formations use individual shots')
