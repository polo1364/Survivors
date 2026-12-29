// 經驗寶石合併：總經驗不變、每顆效果照原本顆數算、試煉不合併、舊存檔（沒有 n）照常撿。
const assert=require('assert');
const src=require('./battle_rules')();
const m={exports:{}};new Function('module','require',src.replace('module.exports={dispatch,','module.exports={E:s=>eval(s),dispatch,'))(m,require);
const {E,dispatch}=m.exports;
dispatch(JSON.stringify({profile:{cls:'swordsman',jobLv:1,baseLv:1,talents:{}},stage:1}));
dispatch(JSON.stringify({action:'pick',index:0}));   // 開局先選一招，戰鬥才會往前走
E('G.gems=[];for(let i=0;i<300;i++)dropGem(500+i%10*20,500+Math.floor(i/10)*10,1)');
assert.equal(E('G.gems.reduce((a,g)=>a+g.exp,0)'),300);
assert.equal(E('G.gems.reduce((a,g)=>a+g.n,0)'),300);
assert(E('G.gems.length')<30);
E('G.gems=[];for(let i=0;i<900;i++)dropGem(i%30*200,Math.floor(i/30)*200,2)');
assert.equal(E('G.gems.length'),400);assert.equal(E('G.gems.reduce((a,g)=>a+g.exp,0)'),1800);
E('G.trial={};G.gems=[];for(let i=0;i<20;i++)dropGem(500,500,1)');assert.equal(E('G.gems.length'),20);
E('G.trial=null;G.enemies=[];G.exp=0;G.gems=[{x:G.P.x,y:G.P.y,exp:3,pull:false},{x:G.P.x,y:G.P.y,exp:4,n:4,pull:false}];globalThis.calls=0;starGem=()=>{globalThis.calls++}');
dispatch(JSON.stringify({dt:1/60}));
assert.equal(E('G.gems.filter(g=>g.exp===3||g.exp===4).length'),0);assert.equal(globalThis.calls,5);
console.log('寶石合併檢查通過');
