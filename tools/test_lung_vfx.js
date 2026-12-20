const src=require('./battle_rules')(),mod={exports:{}}
function check(){
 begin({profile:{cls:'swordsman',jobLv:75},stage:3})
 G.enemies=[];G.t=1
 const mobs=lungKinds.map((kind,i)=>spawnEnemy(kind,0,0,i===2))
 const ids=new Set()
 function frame(){
  const {above,ground}=battleDraw(G.P)
  for(const o of [...ground,...above])if(o[0]==='image'&&o[3].startsWith('lung_')){
   if(!o[4].every(Number.isFinite))throw Error(o[3])
   ids.add(o[3].slice(5,-4))
  }
 }
 for(const e of mobs){e.hurtT=e.atkT=0;e.contactAt=1}
 mobs[5].auraT=.32
 G.shots=[{kind:'mist'},{kind:'mist',ownerKind:'choke_mist'},{kind:'blade',ownerKind:'wind_singer'},{kind:'blade',ownerKind:'wheeze_queen'}].map(o=>({...o,x:0,y:0,vx:1,vy:0}))
 G.blasts=[{x:0,y:0,r:70,t:.15,source:'burst_sac'}]
 G.pools=[{x:0,y:0,r:95,delay:1,life:7,t:2,a:0}]
 G.pulses=[{x:0,y:0,r:140,t:.4,safe:.62,safeAng:1.2,max:560}]
 for(const [file,kind] of [['hatch','choke_mist'],['hatch','wind_singer'],['frenzy','wheeze_queen'],['sweep','wheeze_queen']])addFx('fx_'+file+'.webp',0,0,175,0,.5,false,0,kind)
 mobs[8].state='inhale';mobs[8].stateT=1
 frame()
 const arc=battleDraw(G.P).ground.find(o=>o[3]==='lung_m7-cast.png')
 if(!arc||Math.abs(arc[1][0]-Math.cos(1.2))>.001)throw Error('unsafe pulse rotation')
 for(const e of mobs){e.dead=true;e.deadT=.12}
 frame()
 return [...ids]
}
new Function('module','require',src.replace('module.exports={dispatch,',check.toString()+';module.exports={check,dispatch,'))(mod,require)
const ids=mod.exports.check()
const files=require('node:fs').readdirSync(require('node:path').join(__dirname,'../game/assets/sprites/battle'))
const expected=files.filter(f=>/^lung_.*\.png$/.test(f)).map(f=>f.slice(5,-4))
require('node:assert/strict').deepEqual(expected.filter(id=>!ids.includes(id)),['m6-fan','m7-fan','m8-fan'])
require('node:assert/strict').equal(ids.length,40)
console.log('40 lung effects verified, three fan previews use individual shots')
