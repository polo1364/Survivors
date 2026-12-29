// node tools/test_spawn.js：敵人死了馬上補滿、場上數量只增不減、首領出場後照補；星座試煉維持原本的節奏。
const assert=require('assert/strict');
const source=require('./battle_rules')().replace('module.exports={dispatch,','module.exports={E:s=>eval(s),dispatch,');
function battle(q){const m={exports:{}};new Function('module','require',source)(m,require);const r=JSON.parse(m.exports.dispatch(JSON.stringify({profile:{cls:'swordsman',jobLv:30,baseLv:30},stage:1,...q})));assert(!r.error,r.error);return m.exports.E;}
const alive='G.enemies.filter(e=>!e.dead&&!e.rank).length';
for(const stage of [1,3,6]){
  const E=battle({stage}),end=E('stageData().bossTime');let last=0;
  for(let i=0;i<=40;i++){
    E(`G.t=${end*1.1*i/40}`);const want=E('spawnTarget()');
    assert(want>=last,`第 ${stage} 關 ${i}/40：目標從 ${last} 變成 ${want}`);last=want;
    E('G.boss=null;G.scheduleIdx=99;G.eliteNext=1e9;G.bossOut=G.t>=stageData().bossTime;updateSpawner(0.2)');
    assert.equal(E(alive),want,`第 ${stage} 關補滿`);
    E('G.enemies.filter(e=>!e.rank).slice(0,30).forEach(e=>e.dead=true);updateSpawner(0.1)');   // 打死 30 隻，0.1 秒內補回來
    assert.equal(E(alive),want,`第 ${stage} 關 ${i}/40：死掉的沒有馬上補`);
    E('G.enemies=G.enemies.filter(e=>!e.dead)');
  }
  assert(last>E('SPAWN_CURVE[0][1]*FOE.count')*5);
}
// 濃度調到很高也不會超過場上上限。
{const E=battle({stage:6});E('G.diff={...G.diff,count:9};G.t=890;updateSpawner(0.2)');assert(E(alive)<=E('FIELD_CAP'));}
// 試煉：強度不變。
{const E=battle({trial:'leo'});assert.equal(E("foeMult('hp')*foeMult('count')*foeMult('dmg')"),1);E('G.t=0');assert.equal(E('spawnWant()'),Math.round(15*E('G.diff.count')));}
console.log('生怪：死了馬上補、只增不減 OK');
