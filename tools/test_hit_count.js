// node tools/test_hit_count.js [職業,職業]：範圍招範圍內有幾隻就打幾隻；單體招（穿透）寫幾隻就打幾隻，也不能超過。
// 把 60 隻不會死、不會動的敵人圍在身邊，每招放 12 秒，記下一次最多打到幾隻；單體招再加 3 張「穿透」各測一次。
const assert=require('assert/strict');
const source=require('./battle_rules')().replace('module.exports={dispatch,','module.exports={E:s=>eval(s),dispatch,');
function battle(cls){
  const m={exports:{}};new Function('module','require',source)(m,require);
  const r=JSON.parse(m.exports.dispatch(JSON.stringify({profile:{cls,jobLv:30,baseLv:30},stage:1})));
  assert(!r.error,r.error);return m.exports.E;
}
function measure(E,id,bonus){
  return E(`(function(){
    const id=${JSON.stringify(id)},P=G.P,key='pierce',D=[],x=P.x,y=P.y;
    for(const k in G.skills)if(!['basic','talent'].includes(k))delete G.skills[k];
    const s=G.skills[id]=mkSkill();s.b[key]=(s.b[key]||0)+${bonus};recalc();G.enemies.length=0;
    for(let i=0;i<60;i++){const r=14+Math.sqrt(i)*9,a=i*2.39996;spawnEnemy(Object.keys(ENEMIES)[0],x+Math.cos(a)*r,y+Math.sin(a)*r);
      const e=G.enemies[G.enemies.length-1];e.hp=e.maxHp=1e12;e.dmg=e.speed=0;D.push([e,e.x,e.y]);}
    let most=0;
    for(let k=0;k<720;k++){
      G.enemies=D.map(d=>d[0]);for(const [e,ex,ey] of D){e.x=ex;e.y=ey;e.stun=0;e.rank=null;}
      if(['shade','ironhoof'].includes(id)){STICK.x=Math.sin(k/20);STICK.y=Math.cos(k/20);}else{P.x=x;P.y=y;}
      P.hp=G.st.maxHp;G.pending=0;mode='play';update(1/60);
      for(const k of [id,id+':tick']){const h=G.hitN&&G.hitN[k];if(h)most=Math.max(most,h.set.size);}   // :tick＝持續傷害自己的名額
    }
    return {name:SKILLS[id].name,shown:hitShown(id),cap:hitCap(id),most};})()`);
}
// 詛咒是持續傷害、萬咒只打被詛咒的敵人；追風箭每支隨機挑目標，會有兩支打到同一隻。
// 冰錐、雷球每一發各自算穿透與目標，不走共用的名額；noCap 的招範圍內全部打得到，沒有上限。
const skip=['curse','allcurse','windarrow','icelance','ballbolt','falconhunt'];
const only=(process.argv[2]||'').split(',').filter(Boolean);
const order=battle('swordsman')('CLS_ORDER');let n=0,areas=0;
for(const cls in order){
  if(only.length&&!only.includes(cls))continue;
  {const E=battle(cls),bad=E(`(()=>{G.enemies.length=0;for(let i=0;i<60;i++)spawnEnemy('mossball',i,0);const out=[];
    for(const id of ['basic',...clsOrder().skills]){if(id!=='basic')gainSkill(id);
      if(SKILLS[id].ups.targets!==undefined)out.push(id+' 還有加隻數的升級');
      for(let i=0;i<60;i++)if(rollUpgrade(id).gains.some(g=>g.key==='targets'))out.push(id+' 抽到加隻數的卡');
      G.hitN={};if(id!=='basic'&&!hitSingle(id)&&G.enemies.some(e=>!hitAllowed(e,id)))out.push(id+' 範圍招還有隻數上限');}
    return [...new Set(out)];})()`);assert.deepEqual(bad,[],cls+' '+bad.join('、'));areas++;}
  const list=battle(cls)(`clsOrder().skills.concat(clsOrder().saint||[]).filter(k=>SKILLS[k].role==='主攻')`);
  for(const id of list)if(!skip.includes(id)&&!battle(cls)(`SKILLS['${id}'].noCap`)&&battle(cls)(`hitSingle('${id}')`))for(const bonus of [0,3]){
    const r=measure(battle(cls),id,bonus);n++;
    // 召喚物、鬼門同時有好幾隻在打，合起來可以比一隻多，但不能超過上限。
    // 向四周射一圈的招，擠成一團時好幾支會打到同一隻；圍成一圈打得滿由 test_card_effects.js 檢查。
    const least=['fangdance','hookstorm'].includes(id)?3:r.shown;
    assert(r.most>=least&&r.most<=r.cap,`${cls} ${r.name}（加 ${bonus}）說明 ${r.shown} 隻，實際 ${r.most} 隻，上限 ${r.cap}`);
  }
}
assert(areas&&(only.length||n));console.log('範圍招沒有隻數上限：',areas,'職業；單體招隻數與說明一致：',n,'項');
