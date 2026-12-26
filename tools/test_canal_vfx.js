const src=require('./battle_rules')(),mod={exports:{}}
const KINDS=['red_cell','leech','clot_giant','white_guard','pustule','transfuser','clot_shard','clot_general','guard_captain','crimson_lord']
function check(kinds){
 begin({profile:{cls:'swordsman',jobLv:75},stage:4})
 G.enemies=[];G.t=1
 const names=new Map(Object.entries(PROPS).filter(([,p])=>p[3]===5).map(([n,p])=>[p[0],n])),seen=new Set()
 function frame(){
  const {above,ground}=battleDraw(G.P)
  for(const o of [...ground,...above]){
   if(o[0]==='image'&&/^(canal_|fx_)/.test(o[3]))throw Error('old picture '+o[3])
   if(o[0]!=='cell')continue
   if(![...o[1],...o[4],...o[5]].every(Number.isFinite))throw Error('cell')
   if(o[3]===5)seen.add(names.get(Math.floor(o[5][0]/256)+8*Math.floor(o[5][1]/256)))
  }
 }
 const mobs=kinds.map((kind,i)=>spawnEnemy(kind,60,0,i===2))
 for(const e of mobs){e.hurtT=e.atkT=0;e.contactAt=1}
 mobs[5].healFx={at:.85,x:100,y:-30};mobs[9].frenzied=true
 G.shots=[{needle:true},{needle:true,ownerKind:'guard_captain'}].map(o=>({...o,x:0,y:0,vx:1,vy:0}))
 G.hazards=[{x:0,y:0,r:52,t:1,delay:1.1,warn:true,fx:'fx_needlefall.webp'}]
 G.blasts=['clot_general','pustule','fx_needlefall.webp'].map(source=>({x:0,y:0,r:70,t:.15,source}))
 G.pools=['fx_acidpool.webp','fx_bloodpool.webp'].map(img=>({img,x:0,y:0,r:95,delay:1,life:7,t:2,a:0}))
 for(const kind of ['white_guard','red_cell'])spawnEnemy(kind,0,40)
 for(const [file,kind] of [['hatch','guard_captain'],['hatch','crimson_lord'],['frenzy','crimson_lord'],['sweep','clot_general'],['tide','crimson_lord'],['clotburst'],['needlefall']])addFx('fx_'+file+'.webp',0,0,980,0,.5,false,0,kind)
 frame()
 mobs[7].reformAt=1;G.t+=.2
 frame()
 for(const e of mobs){e.dead=true;e.deadT=.12}
 frame()
 return [...seen]
}
new Function('module','require',src.replace('module.exports={dispatch,',check.toString()+';module.exports={check,dispatch,'))(mod,require)
const seen=mod.exports.check(KINDS)
const expected='rapier sucker fistR tide acid armor slashR aid drop watermask clot cell gore clawR crown'.split(' ')
require('node:assert/strict').deepEqual(expected.filter(n=>!seen.includes(n)),[])
console.log(`${expected.length} canal pictures verified, no retired sheet is drawn`)
