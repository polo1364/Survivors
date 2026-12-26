const KINDS=['mossball','flea','tick','sporecap','bloater','molter','molter_larva','star_lion','star_twin','star_hunter']
const src=require('./battle_rules')(),mod={exports:{}}
function check(kinds){
 begin({profile:{cls:'swordsman',jobLv:75},stage:1});G.trial='gemini';trialStart()
 G.enemies=[];G.t=1
 const mobs=kinds.map((kind,i)=>spawnEnemy(kind,60,0,i===2))
 const names=new Map(Object.entries(PROPS).filter(([,p])=>p[3]===5).map(([n,p])=>[p[0],n])),seen=new Set()
 function images(){
  const {above,ground,hero}=battleDraw(G.P)
  const now=new Set()
  for(const o of [...ground,...hero,...above]){
   if(o[0]==='image'&&/^(starfx_|fx_(?!blood|sword))/.test(o[3]))throw Error('old picture '+o[3])
   if(o[0]!=='cell')continue
   if(![...o[1],...o[4],...o[5]].every(Number.isFinite))throw Error('cell')
   if(o[3]!==5)continue
   const name=names.get(Math.floor(o[5][0]/256)+8*Math.floor(o[5][1]/256))
   seen.add(name);now.add(name)
  }
  return now
 }
 for(const e of mobs){e.hurtT=e.atkT=.08;e.contactAt=.95}
 for(const i of [7,9])Object.assign(mobs[i],{state:'dash',stateT:.1,dir:{x:1,y:0}})
 G.shots=[{needle:true},{ring:true},{}].map(o=>({...o,x:0,y:0,r:7,vx:1,vy:0}))
 const has=(...list)=>{const now=images();for(const n of list)if(!now.has(n))throw Error('missing '+n)}
 G.blasts=['star_lion','star_hunter','bloater'].map(source=>({source,x:0,y:0,r:70,t:.15}))
 has('lionhead','starspear','stararrow','starorb','spore')
 G.t+=.3;has('starbed') // the crystals stand up after the blast
 G.blasts=[];G.shots=[]
 for(const i of [7,9])mobs[i].state='chase'
 for(const e of mobs)if(e.rank)e.contactAt=G.t-.05
 has('starclaw','starorb','starspear')
 Object.assign(mobs[9],{state:'stompWind',stateT:.5});G.t+=2;has('starspear')
 Object.assign(mobs[8].timers,{ring:.3});has('starorb')
 for(const e of mobs){e.dead=true;e.deadT=.12}
 images()
 mobs[5].elite=true
 images()
 return [...seen]
}
new Function('module','require',src.replace('module.exports={dispatch,',check.toString()+';module.exports={check,dispatch,'))(mod,require)
const seen=mod.exports.check(KINDS)
const expected='leaf claw pincer spore lionhead starclaw stararrow starorb starspear starbed crown shellL shellR'.split(' ')
require('node:assert/strict').deepEqual(expected.filter(n=>!seen.includes(n)),[])
console.log(`${expected.length} trial pictures verified, no retired sheet is drawn`)
