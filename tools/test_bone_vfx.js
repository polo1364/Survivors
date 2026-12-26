const src=require('./battle_rules')(),mod={exports:{}}
function check(){
 begin({profile:{cls:'swordsman',jobLv:75},stage:5})
 G.enemies=[];G.t=1
 const mobs=boneKinds.map((kind,i)=>spawnEnemy(kind,0,0,i===2))
 const ids=new Set()
 function frame(){
  const {above,ground}=battleDraw(G.P)
  for(const o of [...ground,...above])if(o[0]==='image'&&o[3].startsWith('bone_')){
   if(!o[4].every(Number.isFinite))throw Error(o[3])
   if(o[3]==='bone_m8-post.png'&&Math.abs(Math.atan2(o[1][5]+24,o[1][4]))<=.5)throw Error('blocked gap')
   ids.add(o[3].slice(5,-4))
  }
 }
 for(const e of mobs){e.hurtT=e.atkT=0;e.contactAt=1}
 mobs[6].state='dash';mobs[6].dir={x:1,y:0}
 G.shots=[{needle:true},{kind:'bone'},{kind:'bone',ownerKind:'crab_empress'}].map(o=>({...o,x:0,y:0,vx:1,vy:0}))
 G.blasts=[{x:0,y:0,r:70,t:.15,source:'calc_bomb'}]
 G.cages=[{x:0,y:0,r:175,gapAng:0,gap:.5}]
 G.beams=[{pts:[{x:5,y:12},{x:105,y:12}],t:2,delay:1,life:4,w:16}]
 G.pools=[.3,.35].map(delay=>({img:'fx_bonespikes.webp',x:0,y:0,r:46,delay,life:3,t:2,a:0}))
 for(const [file,kind] of [['hatch','crab_empress'],['hatch','marrow_sage'],['frenzy'],['sweep'],['bonespear','marrow_sage'],['bonespear','spine_bishop']])addFx('fx_'+file+'.webp',0,0,175,0,.5,false,0,kind)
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
 return [...ids]
}
new Function('module','require',src.replace('module.exports={dispatch,',check.toString()+';module.exports={check,dispatch,'))(mod,require)
const ids=mod.exports.check()
const files=require('node:fs').readdirSync(require('node:path').join(__dirname,'../game/assets/sprites/battle'))
const expected=files.filter(f=>/^bone_.*\.png$/.test(f)).map(f=>f.slice(5,-4))
require('node:assert/strict').deepEqual(expected.filter(id=>!ids.includes(id)),['m3-cast','m6-fan','m7-cast','m7-fall','m8-cage','m8-cast'])
require('node:assert/strict').equal(ids.length,41)
console.log('41 bone effects verified, 6 formations use individual parts')
