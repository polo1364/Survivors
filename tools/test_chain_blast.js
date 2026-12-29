// 連環爆會停、地上的金幣有上限且金額不變；舊存檔堆滿的金幣也會收攏。
const assert=require('assert');
const src=require('./battle_rules')();
const m={exports:{}};new Function('module','require',src.replace('module.exports={dispatch,','module.exports={E:s=>eval(s),dispatch,'))(m,require);
const {E,dispatch}=m.exports;
const go=o=>{const s=JSON.parse(dispatch(JSON.stringify(o)));assert(!s.error,s.error);return s;};
go({profile:{cls:'necro',jobLv:75,baseLv:40,job2:true,job3:true,talents:{plague:{s1:1},plague2:{s1:1},plague3:{s1:1}}},stage:1});
E("mode='play';cards=[];if(!G.skills.corpse)gainSkill('corpse');recalc()");
// 金幣：沒有 v 的舊金幣算 1 枚，被吸過來的不會被搬走。
E('G.golds=[];for(let i=0;i<1500;i++)G.golds.push({x:G.P.x+600+i%50*60,y:G.P.y+600+Math.floor(i/50)*60,pull:false,...(i%2?{v:3}:{})});G.golds.push({x:G.P.x+9000,y:G.P.y,v:7,pull:true})');
E('trimGold()');
assert.equal(E('G.golds.length'),200);assert.equal(E('G.golds.reduce((a,g)=>a+(g.v||1),0)'),750+2250+7);assert.equal(E('G.golds.filter(g=>g.pull).length'),1);
// 滿地一碰就倒的怪，連續 20 秒一直補滿，每秒爆炸不超過上限。
E('globalThis.booms=[];const boom0=ncBoom;ncBoom=b=>{globalThis.booms.push([G.t,b.link]);boom0(b)}');
for(let f=0;f<1200;f++){
  E("G.god=true;G.P.exp=0;G.P.hp=G.st.maxHp;while(G.enemies.length<250){const a=Math.random()*7,r=60+Math.random()*300,e=spawnEnemy(stageData().swarm,G.P.x+Math.cos(a)*r,G.P.y+Math.sin(a)*r,false);e.hp=e.maxHp=5}");
  if(E('mode')==='cards')go({action:'pick',index:0});else go({dt:1/60});
}
const booms=globalThis.booms;assert(booms.length>60,'爆炸太少 '+booms.length);
for(const [t] of booms)assert(booms.filter(b=>b[0]>t-0.9&&b[0]<=t).length<=22,'一秒內爆太多次');
assert(booms.some(b=>b[1]>0),'沒有連鎖');assert(Math.max(...booms.map(b=>b[1]))<=4,'連鎖太長');
assert(E('G.golds.length')<=200+40);
console.log('連環爆與金幣上限檢查通過，20 秒爆炸 '+booms.length+' 次');
// 咒術師：死一隻爆一次的咒爆也有每秒上限，連線圖不會堆成一片。
go({profile:{cls:'warlock',jobLv:75,baseLv:40,job2:true,job3:true,talents:{hex:{s1:1},hex2:{s1:1},hex3:{s1:1}}},stage:1});
E("mode='play';cards=[];if(!G.skills.curse)gainSkill('curse');recalc();globalThis.pops=[];globalThis.lines=0;const ring0=swRing;swRing=(...a)=>{if(treeState().hexing)globalThis.pops.push(G.t);return ring0(...a)}");
for(let f=0;f<900;f++){
  E("G.god=true;G.P.exp=0;G.P.hp=G.st.maxHp;while(G.enemies.length<250){const a=Math.random()*7,r=60+Math.random()*300,e=spawnEnemy(stageData().swarm,G.P.x+Math.cos(a)*r,G.P.y+Math.sin(a)*r,false);e.hp=e.maxHp=5}");
  if(E('mode')==='cards')go({action:'pick',index:0});else go({dt:1/60});
  E('globalThis.lines=Math.max(globalThis.lines,G.wlpops.length)');
}
assert(globalThis.pops.length>60,'咒爆太少 '+globalThis.pops.length);assert(globalThis.lines<=60,'連線圖太多 '+globalThis.lines);
for(const t of globalThis.pops)assert(globalThis.pops.filter(q=>q>t-0.8&&q<=t).length<=40,'一秒內咒爆太多次');
// 旋風：一直轉著的風刃不會記住死掉的敵人。
E("G.tn.orbits=[{kind:'g_x',id:'curse',n:0,t:0,dur:9,r:1,hit:new Map(Array.from({length:500},(_,i)=>[{dead:i>9},0]))}];tickOrbits(0)");
assert.equal(E('G.tn.orbits[0].hit.size'),10);
console.log('咒爆與命中名單檢查通過，15 秒咒爆 '+globalThis.pops.length+' 次');
