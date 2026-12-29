// 全職業天賦樹（劍士一轉以外）：每一個節點點下去，戰鬥真的會不一樣，數值也不會壞掉。
// 用法：node tools/test_nodes.js [職業 或 樹:節點]；不給參數時十五個職業同時跑。SHOW=1 看數字。
const assert=require('node:assert/strict'),{spawn}=require('node:child_process');
const JOBS='swordsman bladesaint berserker knight paladin assassin monk ranger thief mage chrono necro warlock spellblade engineer'.split(' ');
const arg=process.argv[2];
if(!arg){
  let bad=0,left=JOBS.length;
  const next=()=>{const cls=JOBS.shift();if(!cls)return;
    const p=spawn(process.execPath,[__filename,cls],{stdio:'inherit'});p.on('exit',c=>{if(c)bad=1;if(!--left)process.exit(bad);next();});};
  for(let i=0;i<15;i++)next();
}else{
  const source=require('./battle_rules')().replace('module.exports={dispatch,','module.exports={begin(q){growOldRun=true;try{return begin(q)}finally{growOldRun=false}},advance,x:{g:()=>G,trees:NODE_TREES,spawn:spawnEnemy,stage:stageData,mk:mkSkill,hit:hitEnemy,main:b=>BRANCHES[b].main,all(){for(let l;(l=learnedLeft()).length;)l.forEach(gainSkill);mode="play";recalc();}},dispatch,');
  let seed=1;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const mod={exports:{}};new Function('module','require','Math',source)(mod,require,math);
  const {x,begin,advance}=mod.exports;
  let tough=400;
  const run=(t,ids,secs,fast=true)=>{
    seed=7;
    begin({profile:{cls:t.cls,jobLv:75,baseLv:40,job2:t.tier>0,job3:t.tier>1,alloc:{strength:40,agility:60,intelligence:40},talents:{[t.id]:Object.fromEntries(ids.map(k=>[k,1]))}},stage:1});
    x.all();   // 局內要升級才拿得到的天賦招，測試時直接全拿
    const G=x.g(),P=G.P,out={dmg:0,shield:0,move:0,shots:0,stun:0,kills:0,slow:0,vuln:0,where:0,cd:0,loot:0,heal:0,hurt:0};
    let born=0,lit=0;
    if(!ids.includes('main')&&!ids.includes('saint')&&ids[0]!=='x'&&!G.skills[t.skill])G.skills[t.skill]=x.mk();
    if(t.tier===2)G.skills[x.main(t.branch)]??=x.mk();   // 開局送的是隨機一招，三轉的招要靠本流派主招才有東西可引爆
    if(t.tier===1)for(const o of Object.values(x.trees))if(o.cls===t.cls&&o.tier===2)G.skills[x.main(o.branch)]??=x.mk();
    for(const k in G.skills)if(k!=='basic')G.skills[k].b.dmg+=1;
    G.t=1;
    for(let f=0;f<secs*60;f++){
      G.enemies=G.enemies.filter(e=>Math.hypot(e.x-P.x,e.y-P.y)<520);
      if(G.enemies.length<40&&f%4===0){const a=math.random()*7,r=60+math.random()*math.random()*400;x.spawn(x.stage().swarm,P.x+Math.cos(a)*r,P.y+Math.sin(a)*r,false);}
      for(const e of G.enemies)if(!e.big){e.big=true;e.hp=e.maxHp=++born%3?6:tough;if(born%9===0){e.maxHp=4000;e.hp=460;}}
      if(f%50===0)for(const s of [-1,1])G.shots.push({x:P.x+s*150,y:P.y-14,vx:-s*160,vy:0,left:300,dmg:4,r:7});
      G.god=false;if(P.hp<G.st.maxHp*0.3)P.hp=G.st.maxHp*0.39;if(f===420)P.hp=G.st.maxHp*0.35;
      if(ids.at(-1)==='extra'&&f===600){P.hp=P.shield=P.extraShield=0.001;P.invuln=0;}   // 真的受一次致命傷
      if(t.tier===1&&f%12===0)for(const e of G.enemies.filter(e=>e.maxHp<9&&!e.dead).slice(0,2))x.hit(e,90,'basic');
      const main=G.skills[t.skill];if(main&&t.cast&&fast&&main.cd>0.2)main.cd-=4/60;   // 讓「每第 5 次」的節點在短時間內也輪得到P.exp=0;
      const px=P.x,py=P.y,hp=P.hp,go=f%240<150,s=advance({dt:1/60,x:go?Math.cos(f/80):0,y:go?Math.sin(f/80):0});
      assert(!s.error,t.id+':'+ids.at(-1)+' '+s.error);
      if(s.mode==='cards')advance({action:'pick',index:0});
      for(const k of [P.x,P.y,P.hp,P.shield,G.dmgTotal])assert(Number.isFinite(k),t.id+':'+ids.at(-1)+' 數值壞掉');
      out.move+=Math.hypot(P.x-px,P.y-py);out.shield+=P.shield+P.extraShield;out.shots+=G.shots.length;if(P.dead)break;if(P.hp>hp)out.heal+=P.hp-hp;else out.hurt+=hp-P.hp;
      for(const e of G.enemies){if(e.stunT>0||e.stun>0)out.stun++;if(e.slowT>0)out.slow++;if(e.vulnT>0)out.vuln++;out.where+=Math.hypot(e.x-P.x,e.y-P.y);}
      out.loot+=[...G.gems,...G.golds].filter(g=>g.pull).length;lit=Math.max(lit,(G.tn?.shots.length||0)+(G.tn?.zones.length||0));
    }
    out.dmg=G.dmgTotal;out.kills=G.kills;out.cd=(G.skills[t.skill]?.firedAt||0);return Object.assign(out,{lit});
  };
  const [who,only]=arg.split(':');let n=0;const bad=[];
  for(const id in x.trees){
    const t=x.trees[id];if(t.cls!==who&&id!==who)continue;
    const secs=24,base=run(t,[t.nodes[0]],secs),none=run(t,['x'],secs);
    for(const node of t.nodes){
      if(only&&only!==node)continue;
      const root=node===t.nodes[0],changed=()=>Object.keys(before).filter(k=>Math.abs(before[k]-after[k])>1e-6);
      const fast=!['kfast','k_fast','b_fast','long'].includes(node);   // 這幾個改的就是冷卻，不能先幫它加速
      let before=root?none:fast?base:run(t,[t.nodes[0]],secs,false),after=run(t,root?[node]:[t.nodes[0],node],secs,fast),diff=changed();
      if(!diff.length){before=run(t,root?['x']:[t.nodes[0]],secs*4,fast);after=run(t,root?[node]:[t.nodes[0],node],secs*4,fast);diff=changed();}   // 比較慢才輪到的，打久一點再比
      if(!diff.length){tough=1600;before=run(t,root?['x']:[t.nodes[0]],secs*2,fast);after=run(t,root?[node]:[t.nodes[0],node],secs*2,fast);diff=changed();tough=400;}   // 一下就打死的看不出印記和灼燒，換耐打的敵人
      if(process.env.SHOW)console.log((id+':'+node).padEnd(20),'傷害 '+Math.round(before.dmg)+'→'+Math.round(after.dmg)+' ('+Math.round((after.dmg/before.dmg-1)*100)+'%)','擊倒 '+before.kills+'→'+after.kills,'飛行物 '+after.lit,diff.join(','));
      if(!diff.length)bad.push(id+':'+node);n++;
    }
  }
  console.log(who,n,bad.length?'沒差別：'+bad.join(' '):'ok');if(bad.length)process.exit(1);
}
