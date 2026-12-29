// Generate real resume snapshots. No gameplay hooks are shipped.
const fs=require('node:fs'),path=require('node:path'),dir=process.argv[2];
fs.mkdirSync(dir,{recursive:true});
const source=require('./battle_rules')(),mod={exports:{}};
let seed=18;
const math=Object.create(Math);
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const hooks=`module.exports={dispatch,make(stage,boss){
  begin({stage,profile:{cls:'swordsman',job2:true,job3:true,jobLv:75,baseLv:50}});
  const sd=stageData();
  G.enemies=[]; G.t=sd.bossTime-(boss?0:15); G.scheduleIdx=sd.schedule.length-(boss?1:0);
  G.eliteNext=G.t+90;G.spawnT=30;
  for(const id of ['whirl','hurricane','wave','tempest'])G.skills[id]=mkSkill();
  const kinds=spawnKinds();
  for(let n=0;n<(boss?120:FIELD_CAP);n++){
    const a=n*2.4,r=80+Math.sqrt(n)*23;
    const e=spawnEnemy(kinds[n%kinds.length],G.P.x+r*Math.cos(a),G.P.y+r*0.61*Math.sin(a),n%71===0);
    e.hp=e.maxHp=100000;
  }
  if(boss){
    updateSpawner(0);
    if(!G.boss||G.boss.rank!=='boss')throw Error('No boss '+stage);
    G.boss.x=G.P.x+195;G.boss.y=G.P.y;
  }
  G.P.exp=-1e9;   // 首領戰也會補怪：量測時不升級，才不會跳出選卡
  mode='play';cards=[];   // 不停在開局選招
  return snapshotRun();
},`;
new Function('module','require','Math',source.replace('module.exports={dispatch,',hooks))(mod,require,math);
for(let i=1;i<=6;i++)for(const kind of ['swarm','boss']){
  const run=mod.exports.make(i,kind==='boss');
  console.log(kind,i,run.enemies.length,run.enemies.at(-1).k);
  fs.writeFileSync(path.join(dir,kind+i+'.json'),JSON.stringify(run));
}
