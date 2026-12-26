const src=require('./battle_rules')(),mod={exports:{}}
const KINDS=['scale_ant','gale_lizard','crystal_crab','quill_worm','shard_bomber','burrow_worm','rift_lizard','crystal_queen','flayer']
function check(kinds){
 begin({profile:{cls:'swordsman',jobLv:75},stage:2})
 G.enemies=[];G.t=1
 const names=new Map(Object.entries(PROPS).filter(([,p])=>p[3]===5).map(([n,p])=>[p[0],n])),seen=new Set()
 function frame(){
  const {above,ground}=battleDraw(G.P)
  for(const o of [...ground,...above]){
   if(o[0]==='image'&&/^(canyon_|fx_)/.test(o[3]))throw Error('old picture '+o[3])
   if(o[0]!=='cell')continue
   if(![...o[1],...o[4],...o[5]].every(Number.isFinite))throw Error('cell')
   if(o[3]===5)seen.add(names.get(Math.floor(o[5][0]/256)+8*Math.floor(o[5][1]/256)))
  }
 }
 const mobs=kinds.map((kind,i)=>spawnEnemy(kind,60,0,i===2))
 for(const e of mobs){e.hurtT=e.atkT=0;e.contactAt=1}
 G.hazards=[{r:78,delay:2.2,icon:'fx_crystal.webp',fx:'fx_crystal_burst.webp'},{r:115,delay:.8,icon:'fx_scale_shadow.webp',fx:'fx_scalefall.webp'},{r:46,delay:.7,sfx:'burrow'}].map(h=>({...h,x:10,y:10,t:.6}))
 G.shots=[{needle:true},{shard:true},{shard:true,ownerKind:'crystal_queen'}].map(o=>({...o,x:0,y:0,vx:1,vy:0}))
 G.blasts=['shard_bomber','burrow_worm','fx_crystal_burst.webp','fx_scalefall.webp'].map(source=>({source,x:0,y:0,t:.1,r:45}))
 for(const kind of ['gale_lizard','scale_ant'])spawnEnemy(kind,0,40)
 for(const [file,kind] of [['sweep','flayer'],['sweep','rift_lizard'],['frenzy','flayer'],['crystal_burst'],['scalefall'],['hatch','rift_lizard'],['hatch','crystal_queen']])addFx('fx_'+file+'.webp',0,0,200,Math.PI,.5,false,0,kind)
 mobs[8].frenzied=true
 frame()
 for(const i of [6,8])Object.assign(mobs[i],{state:'dash',stateT:.1,dir:{x:1,y:0}})
 Object.assign(mobs[5],{state:'dive',under:true})
 G.t+=.1;frame()
 for(const e of mobs){e.dead=true;e.deadT=.12}
 frame()
 return [...seen]
}
new Function('module','require',src.replace('module.exports={dispatch,',check.toString()+';module.exports={check,dispatch,'))(mod,require)
const seen=mod.exports.check(KINDS)
const expected='quill gem cyan cluster eggT eggA scale tail jaws scythe mask rocks pinA pinB clawT crown'.split(' ')
require('node:assert/strict').deepEqual(expected.filter(n=>!seen.includes(n)),[])
console.log(`${expected.length} canyon pictures verified, no retired sheet is drawn`)
