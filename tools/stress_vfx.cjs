// Generate a test-only worker. The normal bundle never includes these hooks.
const fs=require('node:fs'),assert=require('node:assert/strict')
const source=require('./battle_rules')()
function setup(r){
 const tier=jobTier(),order=clsOrder()
 for(const [i,id] of order.skills.entries())if(i%4!==3||tier)G.skills[id]=mkSkill()
 if(tier===2)for(const id of order.saint)G.skills[id]=mkSkill()
 if(r.trial){G.trial=r.trial;trialStart()}
 const sd=stageData()
 G.god=true;G.enemies=[];G.pending=0;mode='play';G.t=sd.bossTime*.72
 G.scheduleIdx=sd.schedule.length;G.spawnT=60;G.eliteNext=G.t+90
 const kinds=spawnKinds()
 const bosses=r.trial?TR().kinds.slice(0,r.trial==='gemini'?2:1):sd.schedule.map(s=>s.kind)
 for(let n=0;n<(r.count||FIELD_CAP)-bosses.length;n++){
  const a=n*2.4,d=Math.sqrt((n+1)/((r.count||FIELD_CAP)-bosses.length))
  const e=spawnEnemy(kinds[n%kinds.length],G.P.x+555*d*Math.cos(a),G.P.y+273*d*Math.sin(a),n%83===0)
  e.hp=e.maxHp=100000;e.shootT=.4+n%80*.025
 }
 for(const [j,kind] of bosses.entries()){
  const e=spawnEnemy(kind,G.P.x+(j%2?-1:1)*205,G.P.y+90*(j-1),false)
  G.boss=e;e.hp=e.maxHp=100000
  let t=.12+j*.19
  for(const key in e.timers){e.timers[key]=t;t+=.82}
 }
}
const src=source.replace('if(r.profile) begin(r);',setup.toString()+';if(r.profile){begin(r);setup(r)}')
const dir='tmp/vfx-live'
fs.mkdirSync(dir,{recursive:true})
fs.writeFileSync(dir+'/combat.cjs',src)
if(process.argv.includes('--check')){
 const m={exports:{}}
 new Function('module','require',src)(m,require)
 const {dispatch,catalog}=m.exports
 const cases=[]
 function check(cls,tier,stage,trial){
  const slots=new Set(),fx=new Set()
  const req={profile:{cls,jobLv:75,baseLv:50,job2:tier>0,job3:tier===2},stage,trial,count:72}
  for(let n=0;n<=90;n++){
   const s=JSON.parse(dispatch(JSON.stringify(n?{dt:.1,x:Math.sin(n),y:.1}:req)))
   assert.equal(s.mode,'play',cls+' '+(s.error||s.mode)+' '+(s.where||''))
   const live=new Set()
   for(const layer of [s.visuals.above,s.visuals.hero,s.visuals.ground])for(const op of layer){
    if(op[0]!=='image')continue
    assert([...op[1],op[2],...op[4]].every(Number.isFinite),cls+' '+op[3])
    if(op.length>=10&&!op[3].startsWith('icon_')){
     assert(Number.isInteger(op[8])&&op[8]>=0&&op[8]<17&&op[9]>=0&&op[9]<12,JSON.stringify(op))
     live.add(op[8]);slots.add(op[8])
    }else if(op[3].endsWith('.png'))fx.add(op[3])
   }
   for(const row of s.fx){
    assert(!live.has(row[5])||row[9],cls+' redundant slot '+row[5])
    slots.add(row[5])
   }
  }
  cases.push({cls,tier:tier+1,stage:trial||stage,slots:[...slots],fx:[...fx]})
  console.log(cls,tier+1,trial||stage,slots.size,fx.size)
 }
 for(const [i,cls] of Object.keys(catalog.jobs).entries())for(let rank=0;rank<3;rank++)check(cls,rank,1+(i+rank)%6)
 for(const [i,id] of ['leo','gemini','orion'].entries())check(['chrono','warlock','spellblade'][i],2,1,id)
 fs.writeFileSync('dist/VFX-Live/combat.json',JSON.stringify(cases,null,2))
}
