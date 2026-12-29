// 隨機選卡：升級、寶箱各自開關；開局那一次不自動；接續這一局會記得，新的一局重新開始。
const assert=require('node:assert/strict');
const source=require('./battle_rules')().replace('module.exports={dispatch,','module.exports={E:s=>eval(s),dispatch,');
function start(cls,extra={}){
  const m={exports:{}};new Function('module','require',source)(m,require);
  const go=r=>{const s=JSON.parse(m.exports.dispatch(JSON.stringify(r)));assert(!s.error,cls+' '+s.error+s.where);return s;};
  return {E:m.exports.E,go,first:go({profile:{cls,jobLv:30,baseLv:30},stage:1,...extra})};
}
const level='G.P.level++;G.pending++;nextPrompt()',chest="openCards(rollItems(),'chest')";
const order=start('swordsman').E('Object.keys(CLS_ORDER)');let n=0;
for(const cls of order){
  const {E,go,first}=start(cls);
  assert(!first.autoLevel&&!first.autoChest);
  if(first.mode==='cards'){const s=go({autoLevel:true,autoChest:true});assert.equal(s.mode,'cards',cls+' 開局自己選');go({autoLevel:false,autoChest:false,action:'pick',index:0});}
  // 沒開：照樣停下來選。
  E(level);let s=go({dt:0});assert(s.mode==='cards'&&s.levelPick&&!s.picked);
  // 升級按了隨機：這一次和之後都自動，寶箱不受影響。
  s=go({autoLevel:true});assert(s.mode==='play'&&s.picked.length===1&&s.autoLevel&&!s.autoChest,cls);
  E('G.pending+=2;'+level);s=go({dt:0});assert(s.mode==='play'&&s.picked.length===3&&E('G.pending')===0,cls+' 連升三級');
  assert(s.picked.every(p=>p[0]&&(p[3]>=0||p[2])),cls+JSON.stringify(s.picked));
  assert(!go({dt:0}).picked,'提示只出現一次');
  E(chest);s=go({dt:0});assert(s.mode==='cards'&&!s.levelPick,cls+' 寶箱還是自己選');
  // 寶箱也按了隨機。
  s=go({autoChest:true});assert(s.mode==='play'&&s.picked.length===1&&s.autoChest);
  E(chest);assert.equal(go({dt:0}).mode,'play');
  // 接續這一局會記得；關掉升級，寶箱照舊。
  const run=go({save:true}).run,again=start(cls,{run});assert(again.first.autoLevel&&again.first.autoChest);
  again.go({autoLevel:false});again.E(level);s=again.go({dt:0});assert(s.mode==='cards'&&s.autoChest,cls);
  // 一路升到 40 級都不會卡住，突破卡也一起選。
  for(let k=0;k<40;k++){E(level);assert.equal(go({dt:1/60}).mode,'play',cls+' '+k);}
  assert(E("Object.keys(G.skills).filter(k=>k!=='talent').length")<=5);n++;
}
// 三張都抽得到。
{const {E,go}=start('ranger');go({action:'pick',index:0});const got=new Set();for(let k=0;k<60;k++){E(`G.autoLevel=false;${level}`);const c=go({dt:0}).choices.map(x=>x[0]+x[1]);const p=go({autoLevel:true}).picked[0];got.add(c.indexOf(p[0]+p[1]));}assert.equal([0,1,2].filter(i=>got.has(i)).length,3);}
console.log('隨機選卡通過：',n,'個職業');
