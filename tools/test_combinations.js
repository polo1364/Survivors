// Enumerate reachable skill sets through the real four-slot pool, including talent and third-job branches.
const assert=require('node:assert/strict');
const source=require('./battle_rules')();
const mod={exports:{}};
let seed=42;
const math=Object.create(Math);
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const hooks=`module.exports={dispatch,begin,advance,orders:CLS_ORDER,sets(){
  const seen=new Map();
  for(const br of Object.values(SKILL_BRANCH)) G.tal[br]={ultimate:1,support:1,enhance:1};
  function visit(ids){
    const key=ids.slice().sort().join(',');
    if(seen.has(key))return;
    seen.set(key,ids);
    if(ids.length>=SHARED_SLOTS)return;
    for(const c of buildPool()){
      if(c.type!=='new')continue;
      G.skills[c.id]=mkSkill();
      visit([...ids,c.id]);
      delete G.skills[c.id];
    }
  }
  visit([]);
  return [...seen.values()];
},variants(ids){return 2**['basic',...ids].filter(id=>ULTS[id]).length},equip(ids,mask,dense=false){
  for(const br of Object.values(SKILL_BRANCH)) G.tal[br]={ultimate:1,support:1,enhance:1};
  G.god=true;
  for(const id of ids)G.skills[id]=mkSkill();
  for(const id of ['basic',...ids])if(ULTS[id]){
    G.skills[id].ult=!!(mask&1);
    mask>>=1;
  }
  for(let i=0;i<(dense?36:6);i++)spawnEnemy(stageData().swarm,G.P.x+52*Math.cos(i),G.P.y+52*Math.sin(i),false);
  for(const mob of G.enemies)mob.hp=mob.maxHp=1e7;
  recalc();
},`;
new Function('module','require','Math',source.replace('module.exports={dispatch,',hooks))(mod,require,math);
const {begin,advance,sets,equip,variants,catalog,orders}=mod.exports;
const frames=Number(process.argv[2]||180);
let total=0,count=0;
const textures=new Set();
const dest=process.argv[4];
const sync=process.argv[5]==="sync";
let peak=0,variantsRun=0,overlaps=0;
const fs=require('node:fs');
for(const [i,cls] of Object.keys(catalog.jobs).entries()){
  if(process.argv[3]&&process.argv[3]!=="*"&&cls!==process.argv[3])continue;
  if(dest && dest!=='all'){
    fs.mkdirSync(dest,{recursive:true});
    const stream=fs.createWriteStream(dest+'/'+cls+'.jsonl');
    const order=orders[cls];
    for(let rank=1;rank<=3;rank++)for(let branch=0;branch<(sync?3:1);branch++){
      begin({profile:{cls,job2:rank>=2,job3:rank===3,jobLv:75},stage:1});
      const path=order.skills.slice(branch*4,branch*4+4);
      const ids=sync?(rank===1?path.slice(0,3):rank===2?path:[path[0],path[1],path[3],order.saint[branch]]):rank===1?[0,1,4,8].map(n=>order.skills[n]):[order.skills[0],order.skills[3],order.skills[4],rank===3?order.saint[0]:order.skills[7]];
      equip(ids,sync&&rank===1?0:31,!sync);
      for(let n=0;n<frames;n++){
        const s=advance({dt:1/60,x:Math.sin(n/25)*0.2,y:0.1});
        assert.equal(s.mode,'play');
        delete s.run;
        s.rank=rank;
        if(sync){s.branch=branch;s.frame=n;}
        peak=Math.max(peak,s.fx.length);
        stream.write(JSON.stringify(s)+'\n');
        total++;
      }
    }
    stream.end();
    continue;
  }
  for(const rank of dest==='all'?[1,2,3]:[3]){
  const req={profile:{cls,job2:rank>=2,job3:rank===3,jobLv:75},stage:i%6+1};
  begin(req);
  const builds=sets();
  assert(builds.length>10);
  if(!frames){console.log(cls,builds.reduce((sum,ids)=>sum+variants(ids),0));continue;}
  for(const ids of builds){
    for(let ult=0;ult<variants(ids);ult++){
      begin(req);
      equip(ids,ult);
      variantsRun++;
      for(let n=0;n<frames;n++){
        const s=advance({dt:1/60,x:Math.sin(n/25),y:Math.cos(n/25)});
        assert(Math.abs(s.t-(n+1)/60)<1e-5);
        if(s.mode==='cards')advance(s.levelPick?{action:'skip'}:{action:'pick',index:0});
        else assert.equal(s.mode,'play',cls+' '+ids);
        peak=Math.max(peak,s.fx.length);
        const cells=new Set();
        for(const f of s.fx){
          assert(f.slice(0,6).every(Number.isFinite)&&f[2]>=0&&f[2]<1);
          const key=f[6]?'cast:'+f[7]:[Math.floor(f[0]/32),Math.floor(f[1]/32),f[5]].join(':');
          if(cells.has(key))overlaps++;
          cells.add(key);
        }
        for(const layer of [s.visuals.ground,s.visuals.hero,s.visuals.above]){
          for(const op of layer){
            if(op[0]==='image')textures.add(require('./test_texture')(cls,op));
            if(['cell','weapon','ring','dots','field'].includes(op[0]))
              assert(op.flat().every(v=>typeof v!=='number'||Number.isFinite(v)),op[0]);
            if(op[0]==='image'||op[0]==='path'){
              assert(op[1].every(Number.isFinite)&&Number.isFinite(op[2]));
              const points=op[0]==='image'?op[4]:op[5];
              assert(points.every((v,j)=>Number.isFinite(v)||(!j&&v==='arc')));
            }
          }
        }
        total++;
      }
    }
    count++;
  }
  console.log(cls,rank,builds.length,variantsRun,total,peak,overlaps);
  }
}
assert.equal(overlaps,0,'duplicate hit cell or repeated cast');
for(const f of textures)assert(require('fs').existsSync('game/assets/'+f),f);
console.log(JSON.stringify({count,variantsRun,total,peak,overlaps,textures:textures.size}));
