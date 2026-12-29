// 磁鐵：地上最多一個、有間隔、不吃掉落率加成；接續舊存檔時把堆滿地的磁鐵收成一個。
const assert=require('assert');
const src=require('./battle_rules')();
const m={exports:{}};new Function('module','require',src.replace('module.exports={dispatch,','module.exports={E:s=>eval(s),dispatch,'))(m,require);
const {E,dispatch}=m.exports,n=()=>E(`G.drops.filter(p=>p.kind==='magnet').length`);
dispatch(JSON.stringify({profile:{cls:'swordsman',jobLv:1,baseLv:1,talents:{}},stage:1}));
E('for(let i=0;i<30;i++)addMagnet(i*50,0)');assert.equal(n(),1);assert(E('G.drops[0].x')>1400);
E(`globalThis.rnd=Math.random;globalThis.kill=(t)=>{G.t=t;G.drops=[];const e=spawnEnemy(Object.keys(ENEMIES).find(k=>!ENEMIES[k].rank),0,0);G.enemies.length=0;Math.random=()=>0.00005;try{killEnemy(e,true)}finally{Math.random=globalThis.rnd}}`);
E('G.lastMagnet=0;kill(60)');assert.equal(n(),0);
E('kill(130)');assert.equal(n(),1);assert.equal(E('G.lastMagnet'),130);
E(`G.t=200;G.drops=[{kind:'heal',x:1,y:1}];for(let i=0;i<40;i++)G.drops.push({kind:'magnet',x:i,y:0});globalThis.old=JSON.parse(JSON.stringify(snapshotRun()));delete globalThis.old.lastMagnet;restoreRun(globalThis.old)`);
assert.equal(n(),1);assert.equal(E('G.drops.length'),2);assert.equal(E('G.lastMagnet'),0);
console.log('磁鐵檢查通過');
