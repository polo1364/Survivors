// Exercise the same tooltip builders used by the battle bridge without loading a player save.
const assert = require('node:assert/strict');
const source = require('./battle_rules')();
const mod = {exports:{}};
const hook = `module.exports={dispatch, inspect(cls){
  begin({profile:{cls,job2:true,job3:true},stage:1});
  for(const id of [...clsOrder().skills,...clsOrder().saint]) G.skills[id]=mkSkill();
  for(const id in PASSIVES) applyCard({type:'pnew',id});
  for(const id in ITEMS) G.items[id]={tier:1};
  return journal();
},`;
new Function('module','require',source.replace('module.exports={dispatch,',hook))(mod,require);
const {inspect,catalog} = mod.exports;
for(const [i,stage] of catalog.stages.entries()){
  assert.equal(catalog.lootPages[i].length,4);
  assert.equal(catalog.encounters[i].length,9);
  for(const [n,entry] of [...stage.mobs,...stage.minis,stage.boss].entries()){
    const [title,body]=catalog.encounters[i][n];
    assert.equal(title,entry[0]);
    assert.match(body,/生命/);
    assert.doesNotMatch(body,/undefined|NaN|<[^>]+>/);
    assert.ok(catalog.cardSources[entry.at(-1)][3]);
  }
  for(const key of stage.pets) for(const levels of catalog.petSources[key][2]) assert.equal(levels.length,5);
}
for(const base of Object.values(catalog.bases)){
  for(const stat of [base.stat,base.trait,base.extra]){
    if(stat) assert.ok(Number.isFinite(catalog.statFormat[stat]?.base),stat);
  }
}
let total = 0;
for(const cls of Object.keys(catalog.jobs)){
  const summary=inspect(cls);
  assert.equal(summary.difficulty.length,Object.keys(catalog.difficulty).length+1);
  assert.match(summary.bar[0][4],/目前冷卻/);
  assert.match(summary.star[1],/星座/);
  for(const [, , ,title,body] of summary.bar){
    assert.ok(title && body, cls);
    assert.doesNotMatch(body,/<[^>]+>|undefined|NaN/);
    total++;
  }
  for(const [,title,body] of summary.items) assert.ok(title && body,cls);
}
console.log('Battle tooltip records:',total);
