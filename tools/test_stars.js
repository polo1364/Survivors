// node tools/test_stars.js：打到一半離開再接續，星座的效果要跟離開前一樣。
const assert=require('assert/strict');
const source=require('./battle_rules')().replace('module.exports={dispatch,','module.exports={E:s=>eval(s),dispatch,');
const m={exports:{}};new Function('module','require',source)(m,require);const {E,dispatch}=m.exports;
const go=o=>{const r=JSON.parse(dispatch(JSON.stringify(o)));assert(!r.error,r.error+' '+r.where);return r;};
const stars=JSON.parse(E('JSON.stringify(Object.keys(STARS))'));
for(const star of stars){
  const profile={cls:'swordsman',jobLv:30,baseLv:30,star,pet:'moss',pets:{moss:{aff:300,evo:1}}};
  const look=()=>JSON.parse(E('JSON.stringify([G.st,G.sign,G.gear.stats,!!G.P.shell,G.starT||0,G.starGems||0,!!G.starUsed,G.rerolls])'));
  let s=go({profile,stage:1});
  E("starUp();starUp();G.P.shell=G.sign.id==='cancer';G.starT=.2;G.starGems=7;G.starUsed=G.sign.id==='crux';recalc();G.P.hp=G.st.maxHp");
  s=go({save:true});const before=look(),hp=E('G.P.hp');
  for(const extra of [{},{rebuildGear:true}]){
    go({profile,stage:1,run:{...s.run,...extra}});
    assert.deepEqual(look(),before,star+' 接續 '+JSON.stringify(extra));assert.equal(E('G.P.hp'),hp,star+' 生命');
  }
}
// 舊的戰局沒有記星殼，也要能接續。
const profile={cls:'swordsman',star:'cancer',baseLv:30};const s=go({profile,stage:1,save:true});delete s.run.P.shell;
go({profile,stage:1,run:s.run});assert.equal(E('!!G.P.shell'),false);
// 天蠍座的毒和刺客自己的毒是兩回事，不能互相蓋掉。
go({profile:{cls:'assassin',star:'scorpio',baseLv:30},stage:1});
const [layers,poison]=JSON.parse(E("(()=>{spawnEnemy(stageData().swarm,G.P.x+50,G.P.y);const e=G.enemies.at(-1);e.hp=e.maxHp=1e9;G.st.crit=0;hitEnemy(e,1000,'basic');return JSON.stringify([e.psn||0,e.starPsn])})()"));
assert(layers<=5&&poison>=100,'天蠍座與刺客的毒 '+layers+' '+poison);
console.log('星座接續正常：',stars.length,'個');
