const assert=require('node:assert/strict');
const src=require('./battle_rules')();
const mod={exports:{}};
new Function('module','require',src.replace('module.exports={dispatch,','module.exports={test:()=>{G.god=true;for(const k of saintSkills())G.skills[k]=mkSkill();G.pending=1; nextPrompt()},dispatch,'))(mod,require);
const {dispatch,test,catalog}=mod.exports;
function step(obj){
  const s=JSON.parse(dispatch(JSON.stringify(obj)));
  if(s.error) throw Error(s.error+' '+s.where);
  return s;
}
for(const [i,cls] of Object.keys(catalog.jobs).entries()){
 const profile={cls,job2:true,job3:true,jobLv:75};
 const stage=i%6+1;
 let s=step({profile,stage});
 assert.equal(s.title,catalog.jobs[cls].tiers[2]);
 const run=s.run;
 run.t=[599,599,719,719,899,899][stage-1];run.scheduleIdx=2;run.kills=42;
 run.gear.afx=Object.fromEntries(Object.entries(catalog.affixes).map(([k,v])=>[k,v.v[0]]));
 run.gear.sp=Object.fromEntries(Object.keys(catalog.cards).map(k=>[k,true]));
 run.gear.fz=Object.fromEntries(Object.values(catalog.fusions).map(v=>[v.name,true]));run.gear.fzOn=true;
 s=step({profile,stage,run});
 assert.equal(s.kills,42);
 test();
 for(let i=0;i<160||i<700&&s.heroSkills.length<4&&s.mode!=='dead';i++) s=step(s.mode==='cards'?{action:'pick',index:0}:{dt:.1,x:1});
 assert(s.t>run.t+5);assert(s.heroSkills.length>=4);
 s=step({save:true});
 assert(s.run.bossOut);
 const next=step({profile,stage,run:s.run});
 assert.equal(s.kills,next.kills);assert.equal(s.level,next.level);
 assert.equal(step({action:'leave'}).mode,'over');
 const won={...s.run,won:true};
 step({profile,stage,run:won});
 assert.equal(step({dt:0.03}).mode,'over');
 console.log(cls,stage,s.kills);
}

// A resumed deal keeps every pending card, including a fourth one or a short deal.
{
 const profile={cls:'swordsman'},run=step({profile,stage:1}).run;
 const deal=[{type:'new',id:'bash'},{type:'pnew',id:'swift'},{type:'scroll',id:'constitution'},{type:'pnew',id:'rend'}];
 for(let n=1;n<=4;n++){
  const s=step({profile,stage:1,run:{...run,pending:1,chestPick:false,pendingCards:deal.slice(0,n)}});
  assert.equal(s.mode,'cards');
  assert.deepEqual(s.run.pendingCards,deal.slice(0,n));
  assert.equal(s.choices.length,n);
 }
}

// Compare the same crowded encounter with and without Web frame batching.
function replay(ticks){
  let seed=42;
  const math=Object.create(Math);
  math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const mod={exports:{}};
  const hooks=`module.exports={dispatch,pack(){
    for(let i=0;i<320;i++)spawnEnemy(stageData().swarm,i%20*18-180,Math.floor(i/20)*18-144,false);
  },`;
  new Function('module','require','Math',src.replace('module.exports={dispatch,',hooks))(mod,require,math);
  const send=req=>JSON.parse(mod.exports.dispatch(JSON.stringify({...req,compact:true})));
  send({profile:{cls:'knight',job2:true,job3:true,jobLv:75},stage:1});
  mod.exports.pack();
  const audio=[];
  let frame;
  for(let i=0;i<48;i+=ticks){
    frame=send({dt:1/60,ticks,x:0.3,y:0.1});
    assert(!frame.error,frame.error);
    for(const cue of [...(frame.priorAudio||[]),frame]){
      if(cue.sounds.length||cue.casts)audio.push([cue.sounds,cue.casts,cue.weapon]);
    }
    if(frame.mode==='cards')break;
  }
  assert.equal(frame.mode,'cards');
  const {t,x,y,hp,kills,crowd,mobs,visuals,fx,choices}=frame;
  return {t,x,y,hp,kills,crowd,mobs,visuals,fx,choices,audio};
}
assert.deepEqual(replay(8),replay(1));
