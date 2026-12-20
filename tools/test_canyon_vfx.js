const src=require('./battle_rules')(),mod={exports:{}}
function check(){
 begin({profile:{cls:'swordsman',jobLv:75},stage:2})
 G.enemies=[];G.t=1
 const mobs=canyonKinds.map((kind,i)=>spawnEnemy(kind,0,0,i===2))
 const ids=new Set()
 function frame(){
  const {above,ground}=battleDraw(G.P)
  for(const o of [...ground,...above])if(o[0]==='image'&&o[3].startsWith('canyon_')){
   if(!o[4].every(Number.isFinite))throw Error(o[3])
   ids.add(o[3].slice(7,-4))
  }
 }
 for(const e of mobs){e.hurtT=e.atkT=0;e.contactAt=1}
 G.hazards=[{x:10,y:10,r:78,t:.6,delay:2.2,icon:'fx_crystal.webp',fx:'fx_crystal_burst.webp'}]
 const telegraph=battleDraw(G.P).ground
 if(!telegraph.some(op=>op[3]==='canyon_m7-cast.png')||telegraph.some(op=>op[3]==='fx_crystal.webp'))throw Error('crystal')
 G.shots=[{needle:true},{shard:true},{shard:true,ownerKind:'crystal_queen'}].map(o=>({...o,x:0,y:0,vx:1,vy:0}))
 G.blasts=['shard_bomber','burrow_worm'].map(source=>({source,x:0,y:0,t:.1,r:45}))
 for(const [file,kind] of [['sweep','flayer'],['sweep','rift_lizard'],['frenzy','flayer'],['crystal_burst'],['scalefall'],['hatch','rift_lizard'],['hatch','crystal_queen']])addFx('fx_'+file+'.webp',0,0,120,0,.5,false,0,kind)
 frame()
 for(const i of [6,8])Object.assign(mobs[i],{state:'dash',stateT:.1,dir:{x:1,y:0}})
 frame()
 for(const e of mobs){e.dead=true;e.deadT=.12}
 frame()
 return [...ids]
}
new Function('module','require',src.replace('module.exports={dispatch,',check.toString()+';module.exports={check,dispatch,'))(mod,require)
const ids=mod.exports.check()
const files=require('node:fs').readdirSync(require('node:path').join(__dirname,'../game/assets/sprites/battle'))
const expected=files.filter(f=>/^canyon_.*\.png$/.test(f)).map(f=>f.slice(7,-4))
require('node:assert/strict').deepEqual(expected.filter(id=>!ids.includes(id)),['m3-cast','m7-fan'])
require('node:assert/strict').equal(ids.length,39)
console.log('39 canyon effects verified, two fan previews use individual shots')
