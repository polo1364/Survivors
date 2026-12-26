const KINDS=['bone_mite','marrow_bat','rib_guard','needle_priest','calc_bomb','husk_crab','crab_empress','marrow_sage','spine_bishop']
const src=require('./battle_rules')(),mod={exports:{}}
function check(kinds){
 begin({profile:{cls:'swordsman',jobLv:75},stage:5})
 G.enemies=[];G.t=1
 const mobs=kinds.map((kind,i)=>spawnEnemy(kind,60,0,i===2))
 const names=new Map(Object.entries(PROPS).filter(([,p])=>p[3]===5).map(([n,p])=>[p[0],n])),seen=new Set()
 function frame(){
  const {above,ground}=battleDraw(G.P)
  for(const o of [...ground,...above]){
   if(o[0]==='image'&&/^(bone_|fx_)/.test(o[3]))throw Error('old picture '+o[3])
   if(o[0]!=='cell')continue
   if(![...o[1],...o[4],...o[5]].every(Number.isFinite))throw Error('cell')
   if(o[3]!==5)continue
   const name=names.get(Math.floor(o[5][0]/256)+8*Math.floor(o[5][1]/256))
   if(name==='ribpost'&&Math.abs(Math.atan2(o[1][5]+26,o[1][4]))<=.5)throw Error('blocked gap')
   seen.add(name)
  }
 }
 for(const e of mobs){e.hurtT=e.atkT=0;e.contactAt=1}
 mobs[6].state='dash';mobs[6].dir={x:1,y:0}
 G.shots=[{needle:true},{kind:'bone'},{kind:'bone',ownerKind:'crab_empress'}].map(o=>({...o,x:0,y:0,vx:1,vy:0}))
 G.blasts=[{x:0,y:0,r:70,t:.15,source:'calc_bomb'}]
 mobs[8].frenzied=true
 G.hazards=[{x:0,y:0,r:62,t:1,delay:1.2,warn:true,fx:'fx_bonespear.webp'}]
 G.cages=[{x:0,y:0,r:175,gapAng:0,gap:.5}]
 G.beams=[{pts:[{x:5,y:12},{x:105,y:12}],t:2,delay:1,life:4,w:16}]
 G.pools=[.3,.35].map(delay=>({img:'fx_bonespikes.webp',x:0,y:0,r:46,delay,life:3,t:2,a:0}))
 for(const kind of ['husk_crab','marrow_bat'])spawnEnemy(kind,0,40)
 for(const [file,kind] of [['hatch','crab_empress'],['hatch','marrow_sage'],['boneburst'],['sweep','spine_bishop'],['bonespear','marrow_sage'],['bonespear','spine_bishop']])addFx('fx_'+file+'.webp',0,0,175,0,.5,false,0,kind)
 frame()
 for(const e of mobs){e.dead=true;e.deadT=.12}
 frame()
 begin({profile:{cls:'thief',jobLv:75},stage:5})
 G.enemies=[]
 G.skills.beartrap={cd:0,b:{area:0}}
 thPlaceTrap(30,50)
 const trap=G.thtraps[0]
 trap.t=.5
 function trapFrame(){
  // The open trap lies on the ground; the sprung one is drawn above and fades.
  const {ground,above}=battleDraw(G.P),own=o=>o[0]==='cell'&&o[6]===4
  return {open:ground.filter(own).length,shut:above.filter(own).map(o=>o[2])}
 }
 let art=trapFrame()
 if(art.open!==1||art.shut.length)throw Error('trap did not stay open')
 // 旁邊沒有敵人的陷阱不會白白引爆，放一隻打不死的。
 spawnEnemy('mossball',30,50,false)
 G.enemies.at(-1).hp=G.enemies.at(-1).maxHp=1e9
 thTrapGo(trap,null)
 G.enemies=[]
 G.thtraps=[]
 art=trapFrame()
 if(art.open||art.shut[0]!==1)throw Error('missing trap trigger')
 G.fx.find(f=>f.ownerKind==='beartrap').t=.24
 art=trapFrame()
 if(art.open||!(art.shut[0]<.5))throw Error('trap did not close')
 return [...seen]
}
new Function('module','require',src.replace('module.exports={dispatch,',check.toString()+';module.exports={check,dispatch,'))(mod,require)
const seen=mod.exports.check(KINDS)
const expected='bneedle splint nipper spikes column bonelance goldarc bonearc ribpost wisp mitre crabegg batwrap clawM crown'.split(' ')
require('node:assert/strict').deepEqual(expected.filter(n=>!seen.includes(n)),[])
console.log(`${expected.length} bone pictures verified, no retired sheet is drawn`)
