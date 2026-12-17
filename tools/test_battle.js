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
 for(let i=0;i<160;i++) s=step(s.mode==='cards'?{action:'pick',index:0}:{dt:.1,x:1});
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
