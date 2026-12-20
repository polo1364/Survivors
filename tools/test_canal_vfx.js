const src=require('./battle_rules')(),mod={exports:{}}
function check(){
 begin({profile:{cls:'swordsman',jobLv:75},stage:4})
 G.enemies=[];G.t=1
 const mobs=canalKinds.map((kind,i)=>spawnEnemy(kind,0,0,i===2))
 const ids=new Set()
 function frame(){
  const {above,ground}=battleDraw(G.P)
  for(const o of [...ground,...above])if(o[0]==='image'&&o[3].startsWith('canal_')){
   if(!o[4].every(Number.isFinite))throw Error(o[3])
   ids.add(o[3].slice(6,-4))
  }
 }
 for(const e of mobs){e.hurtT=e.atkT=0;e.contactAt=1}
 mobs[5].healFx={at:.85,x:100,y:-30}
 G.shots=[{needle:true},{needle:true,ownerKind:'guard_captain'}].map(o=>({...o,x:0,y:0,vx:1,vy:0}))
 G.blasts=['clot_general','pustule'].map(source=>({x:0,y:0,r:70,t:.15,source}))
 G.pools=['fx_acidpool.webp','fx_bloodpool.webp'].map(img=>({img,x:0,y:0,r:95,delay:1,life:7,t:2,a:0}))
 for(const [file,kind] of [['hatch','guard_captain'],['hatch','crimson_lord'],['frenzy','crimson_lord'],['sweep','clot_general'],['tide'],['clotburst'],['needlefall']])addFx('fx_'+file+'.webp',0,0,175,0,.5,false,0,kind)
 frame()
 for(const e of mobs){e.dead=true;e.deadT=.12}
 frame()
 return [...ids]
}
new Function('module','require',src.replace('module.exports={dispatch,',check.toString()+';module.exports={check,dispatch,'))(mod,require)
const ids=mod.exports.check()
const files=require('node:fs').readdirSync(require('node:path').join(__dirname,'../game/assets/sprites/battle'))
const expected=files.filter(f=>/^canal_.*\.png$/.test(f)).map(f=>f.slice(6,-4))
require('node:assert/strict').deepEqual(expected.filter(id=>!ids.includes(id)),['m8-cast','m8-fan'])
require('node:assert/strict').equal(ids.length,43)
console.log('43 canal effects verified, needle rain and fan use individual shots')
