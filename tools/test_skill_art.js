const assert=require('node:assert/strict');
const source=require('./battle_rules')();
const mod={exports:{}};
const hooks=`module.exports={dispatch,grows:c=>!!GROWTH[c],orders:CLS_ORDER,pool:buildPool,icons(){
  const ids=new Set(['basic',...clsOrder().skills,...clsOrder().saint,...clsOrder().support]);
  const result=[];
  for(const id of ids){
    const skill=SKILLS[id],file=skill.icon,slot=cardSlot({id});
    const previous=G.skills[id];
    G.skills[id]={...mkSkill(),castT:0.1,castDur:0.5};
    result.push([id,file,slot,activeLayers()[file]]);
    if(previous)G.skills[id]=previous;
    else delete G.skills[id];
  }
  for(const [id,p] of Object.entries(PASSIVES))result.push([id,p.icon,-1]);
  return result;
},offer(id){
  cards=[{type:'new',id}];cardCtx='test';mode='cards';impacts=[];
},learn(ids){
  G.god=true;
  for(const id of ids)G.skills[id]=mkSkill();
  for(const br of CLASS_DEF[heroClass()].branches)G.tal[br]={ultimate:1,support:1,enhance:1};
  for(let n=0;n<18;n++)spawnEnemy(stageData().swarm,65*Math.sin(n),65*Math.cos(n),false);
  for(const mob of G.enemies)mob.hp=mob.maxHp=1e7;
  recalc();
},`;
new Function('module','require',source.replace('module.exports={dispatch,',hooks))(mod,require);
const {dispatch,grows,orders,learn,pool,artSlot,offer}=mod.exports;
function run(req){
  const result=JSON.parse(dispatch(JSON.stringify(req)));
  assert(!result.error,result.error+' '+result.where);
  return result;
}
const fs=require('node:fs');
const output=process.argv[2];
if(output)fs.mkdirSync(output,{recursive:true});
// Some skills render directly at a projectile or target instead of replaying a generic cast.
function observeArt(state,slots){
  for(const fx of state.fx){
    assert(Number.isInteger(fx[5])&&fx[5]>=0&&fx[5]<=16);
    slots.add(fx[5]);
  }
  for(const layer of [state.visuals.ground,state.visuals.hero,state.visuals.above,state.visuals.front]){
    for(const op of layer){
      if(op[0]==='field'){
        assert(op.length===6&&op.slice(1).every(Number.isFinite)&&op[3]>0&&op[4]>=0&&op[4]<=1);
        slots.add(16);
        continue;
      }
      if(op[0]==='cell'){
        assert(op.length===7&&op[1].every(Number.isFinite)&&op[2]>0&&op[2]<=1&&op[3]>=0&&op[3]<9);
        assert(op[4].every(Number.isFinite)&&op[5].every(Number.isFinite)&&op[5][2]>0&&op[5][3]>0&&op[6]<=16);
        if(op[6]>=0)slots.add(op[6]);
        continue;
      }
      if(op[0]==='ring'||op[0]==='dots'){
        assert(op.flat().every(v=>typeof v!=='number'||Number.isFinite(v)));
        continue;
      }
      if(op[0]==='weapon'){
        assert(op.length===8&&op[1].every(Number.isFinite)&&op[3]>=0&&op[3]<30&&op[4]>0&&op[5]<=16);
        if(op[5]>=0)slots.add(op[5]);
        continue;
      }
      if(op[0]!=='image'||op.length<10||op[3].startsWith('icon_'))continue;
      assert(Number.isInteger(op[8])&&op[8]>=0&&op[8]<=16);
      assert(Number.isInteger(op[9])&&op[9]>=0&&op[9]<12);
      slots.add(op[8]);
    }
  }
}
let verified=0;
for(const [cls,order] of Object.entries(orders)){
  const stream=output&&fs.createWriteStream(output+'/'+cls+'.jsonl');
  function capture(state,rank,frame){
    if(!stream)return;
    const {run,...data}=state;
    stream.write(JSON.stringify({...data,rank,frame,branch:-1})+'\n');
  }
  run({profile:{cls,jobLv:18},stage:1});
  // Support art is assigned during class selection, including shared skill IDs.
  for(const [id,file,slot,layer] of mod.exports.icons()){
    if(grows(cls)&&slot>16)assert(require('node:fs').existsSync(__dirname+`/../game/assets/sprites/skill/${require('../game/locales/advancement.json').growth.order.indexOf(cls)}_${slot}.webp`)&&layer>=0&&layer<=16,cls+' '+id+' '+layer);   // 進化天賦：自己的圖示、原本的特效格
    else if(slot>=0)assert.equal(layer,slot,cls+' '+id);
    else assert(require('node:fs').existsSync('game/assets/sprites/battle/'+file),cls+' '+file);
  }
  learn([]);
  const first=order.skills.filter((_,i)=>i%4!==3);
  for(const [i,id] of first.entries()){
    offer(id);
    const slot=run({}).choices[0][11],fresh=grows(cls)&&slot>16;   // 進化天賦的職業，基本招可能用新畫的圖示
    assert(slot===i+1||fresh,cls+' card '+id+' '+slot);
    const state=run({action:'pick',index:0});
    capture(state,1,0);
    if(stream)for(let n=1;n<21;n++)capture(run({dt:1/60}),1,n);
    assert(fresh||state.fx.some(x=>x[5]===i+1),cls+' learned '+id);
  }
  const observed=new Set();
  for(let i=0;i<90;i++){
    const state=run({dt:1/60,x:0.2,y:0.1});
    capture(state,1,i);
    observeArt(state,observed);
    if(state.mode==='cards')run({action:'pick',index:0});
  }
  assert(observed.has(0),cls+' basic '+[...observed]);
  verified+=10;
  const ults=[3,7,11].map(i=>order.skills[i]);
  const mains=[0,4,8].map(i=>order.skills[i]);
  for(let rank=1;rank<=3&&!grows(cls);rank++){   // 進化天賦的職業改由 test_growth 檢查
    run({profile:{cls,job2:rank>=2,job3:rank===3,jobLv:75},stage:1});
    learn(mains);
    const unlocked=new Set(pool().filter(c=>c.type==='new').map(c=>c.id));
    for(const id of ults)assert.equal(unlocked.has(id),rank>=2,cls+' '+id+' '+rank);
    for(const id of order.saint)assert.equal(unlocked.has(id),rank===3,cls+' '+id+' '+rank);
  }
  const slots=new Set();
  for(const [index,id] of [...order.skills,...order.saint].entries()){
    const slot=artSlot(order,id,true);
    assert.equal(slot,[1,2,3,10,4,5,6,11,7,8,9,12,14,15,16][index]);
    slots.add(slot);
  }
  assert.equal(slots.size,15);
  if(grows(cls))continue;   // 沒有另外的奧義和三轉招，畫面由 test_growth 檢查
  learn(ults.concat(order.saint));
  const effects=new Set();
  for(let frame=0;frame<150;frame++){
    const state=run({dt:1/60,x:0.5,y:0.3});
    capture(state,3,frame);
    observeArt(state,effects);
    if(state.mode==='cards')run({action:'pick',index:0});
  }
  for(const slot of [10,11,12,14,15,16])assert(effects.has(slot),cls+' missing skill art '+slot);
  console.log(cls,[...effects].sort((a,b)=>a-b).join(','));
  assert(effects.has(13),cls+' advanced basic');
  stream?.end();
  verified+=7;
}
console.log('Verified rank gates and effect mapping:',verified);
