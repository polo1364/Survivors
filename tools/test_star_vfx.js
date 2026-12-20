const src=require('./battle_rules')(),mod={exports:{}}
function check(){
 begin({profile:{cls:'swordsman',jobLv:75},stage:1});G.trial='gemini';trialStart()
 G.enemies=[];G.t=1
 const mobs=trialKinds.map((kind,i)=>spawnEnemy(kind,0,0,i===2))
 const ids=new Set()
 function images(){
  const {above,ground,hero}=battleDraw(G.P)
  const rows=[...ground,...hero,...above].filter(o=>o[0]==='image')
  for(const o of rows){
   if(![...o[1],...o[4]].every(Number.isFinite))throw Error(o[3])
   if(o[3].startsWith('starfx_'))ids.add(o[3].slice(7,-4))
  }
  return rows
 }
 for(const e of mobs){e.hurtT=e.atkT=.08;e.contactAt=.95}
 for(const i of [7,9])Object.assign(mobs[i],{state:'dash',stateT:.1,dir:{x:1,y:0}})
 G.shots=[{needle:true},{ring:true},{}].map(o=>({...o,x:0,y:0,r:7,vx:1,vy:0}))
 G.blasts=['star_lion','star_hunter','bloater'].map(source=>({source,x:0,y:0,r:70,t:.15}))
 images()
 for(const e of mobs){e.dead=true;e.deadT=.12}
 images()
 mobs[5].elite=true
 images()
 return [...ids]
}
new Function('module','require',src.replace('module.exports={dispatch,',check.toString()+';module.exports={check,dispatch,'))(mod,require)
const ids=mod.exports.check()
const files=require('node:fs').readdirSync(require('node:path').join(__dirname,'../game/assets/sprites/battle'))
const expected=files.filter(f=>/^starfx_.*\.png$/.test(f)).map(f=>f.slice(7,-4))
require('node:assert/strict').deepEqual(expected.filter(id=>!ids.includes(id)),['m8-cast','m8-ring'])
require('node:assert/strict').equal(ids.length,39)
console.log('39 star effects verified, 2 formations use individual shots')
