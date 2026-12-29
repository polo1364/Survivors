// 寶箱價格每開一次加倍；免費寶箱不收錢也不漲價；舊戰局（每次貴 5）接續時換成接近的價格。
const assert=require('assert');
const src=require('./battle_rules')();
const m={exports:{}};new Function('module','require',src.replace('module.exports={dispatch,','module.exports={E:s=>eval(s),dispatch,'))(m,require);
const {E,dispatch}=m.exports;
dispatch(JSON.stringify({profile:{cls:'swordsman',jobLv:1,baseLv:1,talents:{}},stage:1}));
assert.deepEqual([0,1,2,3,4,5].map(n=>E(`G.chestOpens=${n};chestCost({free:false})`)),[10,20,40,80,160,320]);
assert.equal(E('chestCost({free:true})'),0);
// 真的打開：扣對的錢、下一個加倍；免費的不影響。
const open=free=>{E(`mode='play';cards=[];G.enemies=[];G.P.dead=false;G.chests=[{x:G.P.x,y:G.P.y,free:${free},ignored:false,t:1}]`);dispatch(JSON.stringify({dt:1/60}));return E('[G.gold,G.chestOpens,chestCost({free:false})]');};
E('G.chestOpens=0;G.gold=100;G.golds=[]');
assert.deepEqual(open(false),[90,1,20]);assert.deepEqual(open(false),[70,2,40]);assert.deepEqual(open(true),[70,2,40]);
assert.deepEqual(open(false),[30,3,80]);assert.deepEqual(open(false),[30,3,80]);   // 錢不夠就不開
// 存檔：新的照原樣，舊的換算。
const back=(n,old)=>E(`(()=>{G.chestOpens=${n};const s=JSON.parse(JSON.stringify(snapshotRun()));if(${old})delete s.chestTwice;restoreRun(s);return chestCost({free:false})})()`);
assert.equal(back(4,false),160);assert.equal(back(0,true),10);assert.equal(back(2,true),20);assert.equal(back(6,true),40);assert.equal(back(30,true),160);
E('0');assert.equal(back(3,false),80);
console.log('寶箱價格檢查通過');
