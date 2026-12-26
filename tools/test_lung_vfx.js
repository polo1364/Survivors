const src=require('./battle_rules')(),mod={exports:{}}
const KINDS=['air_sac','swift_bat','slime_blob','mist_worm','burst_sac','echo_moth','choke_mist','wind_singer','wheeze_queen']
function check(kinds){
 begin({profile:{cls:'swordsman',jobLv:75},stage:3})
 G.enemies=[];G.t=1
 const names=new Map(Object.entries(PROPS).filter(([,p])=>p[3]===5).map(([n,p])=>[p[0],n])),seen=new Set()
 let notes=0
 function frame(){
  const {above,ground}=battleDraw(G.P)
  for(const o of [...ground,...above]){
   if(o[0]==='image'&&/^(lung_|fx_)/.test(o[3]))throw Error('old picture '+o[3])
   if(o[0]!=='cell')continue
   if(![...o[1],...o[4],...o[5]].every(Number.isFinite))throw Error('cell')
   if(o[3]!==5)continue
   const name=names.get(Math.floor(o[5][0]/256)+8*Math.floor(o[5][1]/256));seen.add(name)
   // Both notes stand at the ends of the opening, never inside the wave.
   if(name==='note'){notes++;const a=Math.atan2(o[1][5]+8-300,o[1][4]-300);if(Math.abs(Math.abs(angleDiff(a,1.2))-.62)>.001)throw Error('note')}
  }
 }
 const mobs=kinds.map((kind,i)=>spawnEnemy(kind,60,0,i===2))
 for(const e of mobs){e.hurtT=e.atkT=0;e.contactAt=1}
 mobs[0].hasteT=.5;mobs[8].frenzied=true
 G.shots=[{kind:'mist'},{kind:'mist',ownerKind:'choke_mist'},{kind:'blade',ownerKind:'wind_singer'},{kind:'blade',ownerKind:'wheeze_queen'}].map(o=>({...o,x:0,y:0,vx:1,vy:0}))
 G.blasts=[{x:0,y:0,r:70,t:.15,source:'burst_sac'}]
 G.pools=[{x:0,y:0,r:95,delay:1,life:7,t:2,a:0}]
 G.pulses=[{x:300,y:300,r:140,t:.4,safe:.62,safeAng:1.2,max:560}]
 for(const kind of ['air_sac','echo_moth'])spawnEnemy(kind,0,40)
 for(const [file,kind] of [['hatch','choke_mist'],['hatch','wind_singer'],['frenzy','wheeze_queen'],['sweep','wheeze_queen']])addFx('fx_'+file+'.webp',0,0,627,0,.5,false,0,kind)
 frame()
 mobs[8].state='inhale';mobs[8].stateT=1;G.t+=.1
 frame()
 for(const e of mobs){e.dead=true;e.deadT=.12}
 frame()
 if(notes!==6)throw Error('notes '+notes)
 return [...seen]
}
new Function('module','require',src.replace('module.exports={dispatch,',check.toString()+';module.exports={check,dispatch,'))(mod,require)
const seen=mod.exports.check(KINDS)
const expected='mist toxic blade fog cocoon bubble fist gust feather birdmask whirl note clawN sonic crown'.split(' ')
require('node:assert/strict').deepEqual(expected.filter(n=>!seen.includes(n)),[])
console.log(`${expected.length} lung pictures verified, no retired sheet is drawn`)
