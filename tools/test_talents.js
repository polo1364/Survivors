// 劍士路線天賦：節點 id 與 Godot 那邊一致，而且每一個節點點下去，戰鬥真的會不一樣。
// 新的一局已經改用進化天賦，這裡測的是改版前打到一半、接回來繼續打的局。
// 用法：node tools/test_talents.js [流派:節點]
const assert=require('node:assert/strict'),fs=require('node:fs');
const gd=fs.readFileSync(__dirname+'/../game/scripts/talent_trees.gd','utf8');
const links=JSON.parse(gd.match(/const LINKS := (\[.*\])/)[1]);
const trees={};
for(const m of gd.matchAll(/\t"(\w+)":\{"color".*?"nodes":\[\n([\s\S]*?)\n\t\]\}/g))
  trees[m[1]]=m[2].split('\n').map(l=>JSON.parse(l.trim().replace(/,$/,'')));
const source=require('./battle_rules')().replace('module.exports={dispatch,','module.exports={begin,advance,x:{old:()=>{growOldRun=true},g:()=>G,ids:TREE_IDS,spawn:spawnEnemy,stage:stageData,mk:mkSkill,recalc,all(){for(let l;(l=learnedLeft()).length;)l.forEach(gainSkill);mode="play";recalc();}},dispatch,');
let seed=1;
const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const mod={exports:{}};new Function('module','require','Math',source)(mod,require,math);
const {x,begin,advance}=mod.exports;x.old();
for(const b in trees)assert.deepEqual(trees[b].map(n=>n.id),x.ids[b],'節點 id 不一致：'+b);
assert.equal(Object.keys(trees).length,3);
// 點到這個節點最少要先點哪些。
function path(b,id){
  const node=k=>trees[b].find(n=>n.id===k),got=[];
  const add=n=>{
    if(got.includes(n.id))return;
    if(n.needs&&!n.needs.some(k=>got.includes(k)))add(node(n.needs[0]));
    const up=links.filter(l=>l[2]===n.x&&l[3]===n.y).map(l=>trees[b].find(o=>o.x===l[0]&&o.y===l[1]));
    if(up.length&&!up.some(o=>got.includes(o.id)))add(up[0]);
    got.push(n.id);
  };
  add(node(id));return got;
}
function run(b,ids,secs=24,extra={}){
  seed=7;
  begin({profile:{cls:'swordsman',jobLv:20,baseLv:10,talents:{[b]:Object.fromEntries(ids.map(k=>[k,1])),...extra}},stage:1});
  x.all();   // 局內要升級才拿得到的天賦招，測試時直接全拿
  const G=x.g(),P=G.P,out={dmg:0,shield:0,move:0,shots:0,stun:0,kills:0,hp:0};
  let born=0;
  for(let f=0;f<secs*60;f++){
    G.enemies=G.enemies.filter(e=>Math.hypot(e.x-P.x,e.y-P.y)<420);
    if(G.enemies.length<26&&f%6===0){const a=math.random()*7,r=60+math.random()*170;x.spawn(x.stage().swarm,P.x+Math.cos(a)*r,P.y+Math.sin(a)*r,false);}
    for(const e of G.enemies)if(!e.big&&!e.rank){e.big=true;e.hp=e.maxHp=++born%3?26:900;}
    if(f%50===0)for(const s of [-1,1])G.shots.push({x:P.x+s*150,y:P.y-14,vx:-s*160,vy:0,left:300,dmg:4,r:7});
    G.god=false;P.hp=G.st.maxHp;P.exp=0;
    const px=P.x,py=P.y,go=f%240<150;
    const s=advance({dt:1/60,x:go?Math.cos(f/80):0,y:go?Math.sin(f/80):0});
    assert(!s.error,s.error);
    if(s.mode==='cards')advance({action:'pick',index:0});
    for(const k of [P.x,P.y,P.hp,P.shield,G.dmgTotal])assert(Number.isFinite(k),b+':'+ids.at(-1)+' 數值壞掉');
    out.move+=Math.hypot(P.x-px,P.y-py);out.shield+=P.shield+P.extraShield;out.shots+=G.shots.length;out.hp+=G.st.maxHp-P.hp;
    out.stun+=G.enemies.filter(e=>e.stunT>0||e.stun>0||e.rootT>0).length;
  }
  out.dmg=G.dmgTotal;out.kills=G.kills;return out;
}
const only=process.argv[2];let n=0;
for(const b in trees)for(const node of trees[b]){
  if(only&&only!==b+':'+node.id)continue;
  const ids=path(b,node.id),changed=()=>Object.keys(before).filter(k=>Math.abs(before[k]-after[k])>1e-6);
  let before=run(b,ids.slice(0,-1)),after=run(b,ids),diff=changed();
  if(!diff.length){before=run(b,ids.slice(0,-1),80);after=run(b,ids,80);diff=changed();}   // 觸發條件較少見的，打久一點再比
  if(process.env.SHOW)console.log((b+':'+node.id).padEnd(18),node.name,'\t',Object.keys(before).map(k=>k+' '+Math.round(before[k])+'→'+Math.round(after[k])).join('  '));
  if(process.env.SHOW&&!diff.length)console.log('^^^^ 沒差');else assert(diff.length,b+':'+node.id+' 點了沒有差別');n++;
}
// 舊的天賦（沒有新節點）照舊規則打。
if(!only){begin({profile:{cls:'swordsman',jobLv:20,talents:{whirl:{mastery:5,support:1}}},stage:1});assert.equal(x.g().treeOn,false);
  begin({profile:{cls:'knight',jobLv:20,talents:{}},stage:1});assert.equal(x.g().treeOn,false);}
console.log(`talents ok: ${n}`);
