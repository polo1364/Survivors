// Runs inside the rules closure. Only JSON crosses the engine boundary.
// Only replace an obstructed or unreachable spawn. Preserve the original two-pass placement elsewhere.
function placeChest(chest,x,y){
  const clear=(x,y)=>Math.max(Math.abs(x),Math.abs(y))<=MAP-EDGE && !mapCollide({x,y},30,false);
  if(clear(chest.x,chest.y))return;
  for(let r=10;r<=400;r+=10)for(let i=0;i<16;i++){
    const a=i*Math.PI/8,px=x+r*Math.cos(a),py=y+r*Math.sin(a);
    if(clear(px,py)){chest.x=px;chest.y=py;return}
  }
}
const spawnChest=addChest;
addChest=function(x,y,free){
  spawnChest(x,y,free);
  placeChest(G.chests.at(-1),x,y);
};
const baseGear = gearBonus;
const hit = hitEnemy;
// The skill pool interleaves an ultimate after every three branch skills.
// The Godot atlas stores the three ultimates at 10..12 and third-rank skills at 14..16.
function artSlot(order,id,advanced){
  const saint=order.saint.indexOf(id);
  if(saint>=0)return 14+saint;
  const i=order.skills.indexOf(id);
  if(i<0)return advanced?13:0;
  const branch=Math.floor(i/4);
  return i%4===3?10+branch:1+3*branch+i%4;
}
let impacts = [];
const castAudio = new Set();
const castMoves = new Set();   // 看過施放的招，之後打到人不用再發聲
const moveAudio = new Set();   // 進化天賦的職業：這一刻放了九招裡的哪幾招，每招有自己的音效
function cardSlot(c){
  if(G?.grow&&growRows[c.id])return growSlot(c.id);
  const order=G?.grow?CLS_ORDER[heroClass()]:clsOrder();
  return c.id==='basic'||order.skills.includes(c.id)||order.saint.includes(c.id)
    ?artSlot(order,c.id,jobTier()>0):-1;
}
// Keep one cast per skill. Group nearby hits without changing the damage pass.
function pulse(slot,size,learned=false){
  castAudio.add(slot);
  const existing=impacts.find(f=>f[6]&&f[5]===slot);
  // Keep the cast ID stable, but resample position and direction on a recast.
  const f=existing||[];
  Object.assign(f,[G.P.x,G.P.y,0,size,0,slot,true,slot,G.P.facing<0?-1:1,learned]);
  if(!existing)impacts.push(f);
}
function impact(x,y,slot){
  let hits=0, same=0;
  for(const f of impacts){
    if(f[6])continue;
    hits++;
    if(f[5]!==slot)continue;
    if((x-f[0])**2+(y-f[1])**2<48**2||++same>=4)return;
  }
  if(hits<12)impacts.push([x,y,0,slot>=14?145:100,0,slot]);
}
function resolvedSlot(order,id){
  if(G.grow&&growRows[id])return growFx(id);
  const slot=artSlot(order,id,jobTier()>0);
  if(slot===1||slot===4||slot===7){
    const branch=(slot-1)/3;
    if(G.skills[order.skills[branch*4+3]])return 10+branch;
  }
  return slot;
}
function animateCasts(step){
  // Advance existing effects only. A hit on this substep starts on frame zero.
  for(const f of impacts)f[2]+=step*3;
  impacts=impacts.filter(f=>f[2]<1-1e-8);
  const order=clsOrder();
  // Rank-two ultimates modify their parent cast instead of owning a timer.
  const ids=['basic',...order.skills.filter((id,i)=>(G.grow||i%4!==3)&&G.skills[id]),...order.saint];
  const before=ids.map(id=>G.skills[id]?.cd||0);
  update(step);
  setTick(step);
  for(let i=0;i<ids.length;i++){
    const id=ids[i],sk=G.skills[id];
    if(!sk||sk.castT!==undefined||!(sk.cd>0))continue;
    if(sk.cd>before[i]||before[i]>CAST_HOLD-1){   // 蓄勢中的冷卻固定在 CAST_HOLD，邊走邊放的招會再少一點點
      setAttack();if(id!=='basic')setCast();
      if(G.grow&&id!=='basic'){moveAudio.add(order.skills.indexOf(id));castMoves.add(id);}
      const slot=resolvedSlot(order,id);
      pulse(slot,id==='basic'?76:slot>=14?175:132);
    }
  }
}
hitEnemy = function(e,base,id,...args){
  const hp=e.hp;
  const result=hit(e,base,id,...args);
  if(e.hp<hp){
    const order=clsOrder();
    const slot=resolvedSlot(order,id);
    impact(e.x,e.y-15,slot);
    // 沒有冷卻的招（飛劍、鐵蹄、殘影…）不會有施放的那一刻，改成打到人時發聲。
    const sk=G.grow&&growRows[id]&&G.skills[id];
    if(sk&&!(sk.cd>0)&&!castMoves.has(id))moveAudio.add(order.skills.indexOf(id));
    setStrike(e);
  }
  return result;
};
let extra = {}, lastSave = -10;
gearBonus = function(){
  const g = baseGear();
  for(const group of ['stats','attrs']) for(const [key,value] of Object.entries(extra[group]||{}))
    g[group][key]=(g[group][key]||0)+value;
  for(const card of extra.cards||[]) if(CARD_SP[card]) g.sp[card]=true;
  for(const it of extra.gear||[]) for(const a of itemAffixes(it)){
    for(const x of a.fz?[a,{id:a.fz2,p:0}]:[a]){
      const v=affixValue(it,x);
      if(g.afx[x.id]===undefined||affixBetter(x.id,v,g.afx[x.id]))g.afx[x.id]=v;
    }
    if(a.fz){g.fz[a.fz]=true;g.fzOn=true}
  }
  return g;
};
let savedWon=false;   // 打倒頭目的當下馬上存檔，撿東西時關掉遊戲也算過關
function begin(request){
  savedWon=false;
  hudTime=-1;
  const d=request.profile;
  d.perm=Object.assign({},defaultSave().perm,d.perm);
  d.alloc=Object.assign({},defaultSave().alloc,d.alloc);
  SAVE=Object.assign(defaultSave(),d);
  extra=request.extra||{};setOwned=request.sets||null;impacts=[];
  nextStage=request.stage-1;
  mode='play';scene='run';cards=[];cardCtx='level';lastSave=-10;
  if(request.run){
    const run=request.run;
    if(!Number.isFinite(run.t)||run.t<0||run.t>1e7||!Number.isFinite(run.P.hp)||!Number.isFinite(run.P.x)||!Number.isFinite(run.P.y))throw Error('Invalid run');
    if(!Array.isArray(run.enemies)||run.enemies.length>5000||!Number.isInteger(run.stage)||!STAGE_DATA[run.stage])throw Error('Invalid stage');
    // Only replace cached bonuses if migration removed an incompatible hand item.
    if(run.rebuildGear){
      const gear=gearBonus();
      // 天狼星的加成直接加在裝備裡，重算時要補回來。
      const pet=run.sign?.id==='sirius'&&SAVE.pets?.[run.pet]&&PETS[run.pet];
      if(pet)gear.stats[pet.stat]=(gear.stats[pet.stat]||0)+petValue(run.pet)*starValue('sirius',run.sign.tier);
      const attrs=Object.fromEntries(Object.keys(BASE_ATTRS).map(k=>[k,jobBaseAttr(k)+(SAVE.alloc[k]||0)+(gear.attrs[k]||0)]));
      restoreRun({...run,gear,attrs});
    }else restoreRun(run);
    for(const chest of G.chests)placeChest(chest,chest.x,chest.y);
    if(Array.isArray(run.pendingCards)&&run.pendingCards.length>=1&&run.pendingCards.length<=4&&!G.won&&!G.P.dead&&(run.chestPick||G.pending>0))
      openCards(run.pendingCards,run.chestPick?'chest':'level');
    else if(request.run.chestPick && !G.won && !G.P.dead) openCards(rollItems(),'chest');
    else if(!(run.startPick&&openStart())) nextPrompt();
  }else{
    if(request.trial && Object.hasOwn(STARS,request.trial) && !STARS[request.trial].soon && starOpen() && !SAVE.star)
      pendingTrial=request.trial;
    newGame();
    if(G.trial)trialStart();
    if(!openStart()&&G.trial)nextPrompt();
  }
}
const clean=s=>String(s||'').replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]*>/g,'');
// Ordinary walk cycles use four frames at 8 fps. Pack only rendering data,
// leaving authoritative positions, health and save snapshots untouched.
function splitCrowd(state){
  const kinds=[],indices=new Map(),walk=[],other=[];
  for(const row of state.mobs){
    const hurt=state.mobs.length>=100&&row[6]==='hurt';
    const attack=state.mobs.length>=100&&state.stage>1&&row[6]==='attack';
    if(row[5]||(!hurt&&!attack&&(row[6]!=='move'||row[11]))||row[9]||row[10]>=0||ENEMIES[row[0]].rank){
      other.push(row);
      continue;
    }
    let index=indices.get(row[0]);
    if(index===undefined){index=kinds.length;indices.set(row[0],index);kinds.push(row[0]);}
    const frame=attack?2:hurt?Math.min(1,Math.floor(row[7]*10)):Math.floor(row[7]*8)%4;
    const packed=[Math.round(row[1]*16),Math.round(row[2]*16),index*8+(row[8]?4:0)+frame,row[12]];
    // Optional flash flag distinguishes special poses from walking.
    if(hurt||attack)packed.push(+row[11]);
    walk.push(packed);
  }
  walk.sort((a,b)=>a[1]-b[1]);
  state.crowd=[kinds,walk];
  state.mobs=other;
}
function mobFrame(e){
  let pose='move',time=e.animT;
  if(e.dead){pose='death';time=e.deadT}
  else if(e.fuse>=0){pose='attack';time=e.fuse*.3}
  else if(['dashWind','sweepWind','stompWind','pulseWind','dash','inhale'].includes(e.state)){
    pose='attack';time=e.state==='dash'?.6:e.state==='inhale'?.3:e.stateT*.5;
  }else if(e.atkT<.3){pose='attack';time=e.atkT}
  else if(e.hurtT<.15){pose='hurt';time=e.hurtT}
  return [e.kind,e.x,e.y,e.hp,e.maxHp,!!e.elite,pose,time,!!e.flip,!!e.under,e.fuse??-1,e.hurtT<.08,e.r];
}
function preview(key,weapon,actions,rank=1){
  const poses={};
  for(const action of actions){
    const anim=ANIMS[key+'_b'][action];
    poses[action]=Array.from({length:anim.frames},(_,i)=>{
      const c=new BattleCanvas();
      // Same native rig command as combat doubles, without retired character sheets.
      drawDoll(c,key,action,(i+.01)/anim.fps,0,0,154,false,1);
      return c.output;
    });
  }
  return poses;
}
// Keep the same skill formulas and upgrade text as the original journal.
// Send plain text through the bridge, never HTML or executable markup.
function tipText(html){
  return clean(String(html||'').replace(/<\/(div|h4|p|small|span|u)>/g,'\n').replace(/<\/b>/g,'   '))
    .replace(/🔒/g,'').replace(/\n+/g,'\n').trim();
}
function skTipRow(name,value,note){return name+'   '+value+(note?' · '+note:'')}
function skTipCard(o){
  const lines=[o.sub,clean(o.desc),...(o.rows||[])];
  for(const [label,body] of o.secs||[])if(body)lines.push('◆ '+label,tipText(body).replace(/Lv (\d+)\n之後/g,'Lv $1 之後'));
  if(o.foot)lines.push(o.foot);
  return [o.title+'  Lv '+o.level,lines.filter(Boolean).join('\n')];
}
function journalItem(id){
  const d=ITEMS[id],it=G.items[id],b=itemLive(id,it);
  return [itemIcon(id)||d.icon||'',it.evo?itemEvoName(id,it.evo):d.name,'Lv '+(it.tier+1)+'\n'+Object.keys(b).map(k=>statLine(k,b[k])).concat(id==='coin'?['◆ 特效',PAIR_TEXT.coin]:itemPairs(id).flatMap(([o,text,on])=>['◆ '+(on?'搭配中':'還缺')+' · '+ITEMS[o].name,text])).concat(it.evo?['◆ 突破',...itemEvoText(id,it.evo).map(t=>t.replace(/<br>/g,'\n'))]:[]).join('\n'),TIERS[it.top??Math.min(it.tier,TIERS.length-1)].color];
}
// Sample the heavier map and damage breakdown at 5 Hz, independently of simulation speed.
let hudTime = -1, barIds = [];
function journal(){
  const sd=stageData(), total=sd.bossTime||600;
  const route=(sd.schedule||[]).filter(e=>ENEMIES[e.kind]?.rank==='miniboss').map(e=>e.time);
  let recent=0;
  for(let k=Math.max(Math.floor(G.t*2)-9,G.dmgBi-9,0);k<=G.dmgBi;k++) recent+=G.dmgB[k%10];
  const skills=Object.keys(G.skills).filter(id=>G.skills[id].dealt>0)
    .sort((a,b)=>G.skills[b].dealt-G.skills[a].dealt).slice(0,7)
    .map(id=>[SKILLS[id]?.name||id,G.skills[id].dealt/Math.max(1,G.dmgTotal)]);
  if(G.csetDealt>0){
    skills.push([CLASS_SETS[G.gear.cset.id].effects[2][1],G.csetDealt/Math.max(1,G.dmgTotal)]);
    skills.sort((a,b)=>b[1]-a[1]);
  }
  barIds=['basic',...activeOrder(),...supportOrder(),...enhOrder()].filter(id=>G.skills[id]);
  const bar=barIds.map(id=>[cardSlot({id}),SKILLS[id]?.icon||'',G.skills[id].level,...skillTip(id)]);
  for(const [id,p] of Object.entries(G.passives)) bar.push([-1,PASSIVES[id]?.icon||'',p.level,...passiveTip(id)]);
  return {route,total,difficulty:[...Object.keys(DIFF).map(k=>DIFF[k].label+'   '+diffVal(k,G.diff[k])),diffRewardText(G.diff)],limit:G.won?Math.max(0,G.lootT||0):G.bossOut?Math.max(0,BOSS_LIMIT-G.bossT):null,
    damage:[recent/5,G.dmgTotal/Math.max(1,G.t-G.t0),G.dmgTotal],skills,bar,
    items:Object.keys(G.items).map(journalItem),star:[G.sign?.id||G.trial||'',tipText(starSlotTip()),G.sign?G.sign.tier+1:0],
    salvage:G.got.salvaged||0,loot:[G.got.equips.slice(-8).map(equipName),G.got.cards.length,G.got.eggs.length,G.got.stones],cost:chestCost({free:false}),
    bag:G.got.equips.length,extent:MAP,markers:G.enemies.filter(e=>!e.dead).map(e=>[Math.round(e.x),Math.round(e.y),e.rank?2:e.elite?1:0]),
    boxes:G.chests.map(c=>[c.x,c.y])};
}
// Seconds left and full length for each skill on the bar, in journal order.
function barCooldown(id){
  const s=G.skills[id];
  if(!s||!BASE_CD[id]||(id==='charge'&&G.P.charged))return [0,0];
  if(s.castT!==undefined)return [Math.max(0,s.castDur-s.castT),s.castDur];
  const left=Math.max(0,s.cd);
  return [left,Math.max(left,cooldown(id))];
}
function attachAudio(frame){
  frame.sounds=[...sounds];
  if(moveAudio.size)frame.moves=[...moveAudio];
  if(castAudio.size){
    frame.casts=[...castAudio];
    frame.weapon=weaponType(findItem(SAVE.equipped.weapon)||{base:CLASS_DEF[SAVE.cls]?.starter});
  }
}
const BLASTS=new Set(['skysword','warhammer','fire','meteor','grenade'].map(n=>WEAPONS.indexOf(n)));
// 這一場改成隨機選卡：升級和寶箱各有開關，直接從發出來的卡裡抽一張。跟著這一局存檔，下一場重新開始。
RUN_FIELDS.push('autoLevel','autoChest');
let autoPicked=[];
function pickCard(index){
  const c=cards[index],selected=G.grow&&growRows[c.id]?growFx(c.id):cardSlot(c);
  SFX.play(['ult','evo','itemevo'].includes(c.type)?'ult':'pick');
  applyCard(c);
  // Passive mastery skills have no cast timer. Show the acquisition once.
  if(selected>=0)pulse(selected,148,true);
  if(cardCtx==='level') G.pending--;
  mode='play';nextPrompt();
}
function autoPick(){
  while(mode==='cards'&&(cardCtx==='level'&&G.autoLevel||cardCtx==='chest'&&G.autoChest)){
    const index=Math.floor(Math.random()*cards.length),v=cardLook(cards[index]);
    autoPicked.push([v[0],v[1],v[7],v[11]]);
    pickCard(index);
  }
}
// 卡片畫面要的資料：名字、副標、說明……圖示、流派、圖示格。
function cardLook(c){
  const v=cardView(c),slot=cardSlot(c);
  const icon=(c.type==='ult'||c.type==='ultup')?SKILLS[c.id]?.icon:v.icon;
  return [clean(v.name),clean(v.sub),clean(v.desc),clean(v.more),!['up','pup','heal','star','evo','luck'].includes(c.type),clean(v.band),v.color||'',slot>=0?'':icon||'',!!v.isNew,clean(v.school),clean(v.role),slot];
}
function advance(r){
  sounds.clear();
  castAudio.clear();
  moveAudio.clear();
  if(Number.isInteger(r.minQ)&&r.minQ>=0&&r.minQ<=3)OPTS.minQ=r.minQ;
  if(typeof r.mergeDrops==='boolean')OPTS.compact=r.mergeDrops;

  if(r.preview && HERO_KEYS.includes(r.preview.key.replace(/f$/,'')))
    return preview(r.preview.key,r.preview.weapon,['idle'],r.preview.rank);
  if(r.shop){
    SAVE=Object.assign(defaultSave(),r.profile);
    const {list,per}=shopStock();
    return {period:per.id,tier:shopTier(),items:list.map(it=>({item:it,price:buyPrice(it)})),stone:STONE_PRICE};
  }
  if(r.prize){   // 蝕刻獎勵：指定部位、目前職業能用的傳說裝備
    SAVE=Object.assign(defaultSave(),r.profile);
    if(!EQUIP_BASES.some(b=>b.type===r.prize&&weaponOk({base:b.id}))) return {};
    let item;
    do item=rollEquip(Q.length-1); while(BASE_BY_ID[item.base].type!==r.prize||!weaponOk(item));
    item.tier=shopTier(); item.rank=Math.min(rollRank(item.tier),jobTier()+1);
    return {item};
  }
  if(r.profile) begin(r);
  if(mode==='cards'){
    if(r.action==='reroll') rerollCards();
    if(r.action==='banish' && cardCtx==='level' && G.banishes>0 && cards[r.index]) banishCard(r.index);
    if(r.action==='skip' && cardCtx==='level'){
      G.P.hp=Math.min(G.st.maxHp,G.P.hp+G.st.maxHp*0.1);
      G.pending--; mode='play'; nextPrompt();
    }
    if(r.action==='pick' && cards[r.index]){
      pickCard(r.index);
    }
  }
  if(typeof r.autoLevel==='boolean')G.autoLevel=r.autoLevel;
  if(typeof r.autoChest==='boolean')G.autoChest=r.autoChest;
  autoPicked=[];autoPick();
  if(r.action==='leave') mode='over';
  STICK.x=r.x||0; STICK.y=r.y||0;
  if(r.target && (!G.P.target || r.target.x!==G.P.target.x || r.target.y!==G.P.target.y)) G.P.target=r.target;
  // Godot schedules up to eight physics ticks before presenting one frame.
  const count=Number.isInteger(r.ticks) && r.ticks>1 ? Math.min(8,r.ticks) : 1;
  let ticks=0,priorAudio;
  while(mode==='play' && ticks<count && r.dt>0){
    if(ticks && (sounds.size || castAudio.size || moveAudio.size)){
      const cue={};
      attachAudio(cue);
      (priorAudio??=[]).push(cue);
      sounds.clear();
      castAudio.clear();
      moveAudio.clear();
    }
    let dt=Math.min(0.1,r.dt);
    while(mode==='play' && dt>0){
      const step=Math.min(dt,1/60); animateCasts(step);dt-=step;
    }
    autoPick();
    ticks++;
  }
  const p=G.P;
  const near=o=>Math.abs(o.x-p.x)<1300 && Math.abs(o.y-p.y)<840;
  const points=a=>a.filter(near).map(o=>[o.x,o.y,o.kind||'',!!o.free]);
  const state={
    visuals:battleDraw(p),mode,hasTarget:!!p.target,t:G.t,stage:G.stage+1,level:p.level,hp:p.hp,max:G.st.maxHp,shield:p.shield+p.extraShield,
    exp:p.exp,need:expToNext(p.level),kills:G.kills,gold:G.gold,x:p.x,y:p.y,face:p.facing,
    attackTime:p.atkT,
    pose:p.dead?'death':p.hurtT<0.2?'hurt':p.atkT<0.33?'attack':p.moving?'move':'idle',
    title:jobName(),won:G.won,levelPick:cardCtx==='level',startPick:cardCtx==='start',autoLevel:!!G.autoLevel,autoChest:!!G.autoChest,banishes:G.banishes,rerolls:cardCtx==='level'?G.rerolls:0,
    heroSkills:Object.keys(G.skills).filter(k=>k!=='talent').map(k=>[SKILLS[k]?.name||'普攻',G.skills[k].level]).concat(Object.keys(G.passives).map(k=>[PASSIVES[k]?.name||k,G.passives[k].level])),
    mobs:G.enemies.filter(e=>(!e.dead||e.deadT<.45)&&e.state!=='split'&&(e.rank||near(e))).map(mobFrame),
    blink:!p.dead && p.invuln>0 && Math.floor(p.invuln*20)%2===0,
    gems:G.gems.filter(near).map(g=>[g.x,g.y,g.exp>=20?2:g.exp>=5?1:0]),loot:G.loot.filter(near).map(o=>[o.x,o.y,o.kind,(o.kind==='equip'?o.data.base:o.data)||'']),goldDrops:points(G.golds),drops:points(G.drops),chests:points(G.chests),
    boss:G.boss&&!G.boss.dead?[G.boss.def.name,G.boss.hp,G.boss.maxHp]:null,
    finale:!!(G.boss&&!G.boss.dead&&G.boss.rank==='boss'),
    fx:impacts,
    banner:bannerT>0?bannerText:'',pet:G.pet?G.petPos:null
  };
  // The generic hit layer must not replay an atlas already drawn at its live position.
  // Flying weapons still show where they hit; those that explode have their own picture.
  const drawn=new Set(),flown=new Set();
  for(const layer of [state.visuals.ground,state.visuals.hero,state.visuals.above]){
    for(const op of layer)if(op[0]==='field')drawn.add(16);
    else if(op[0]==='weapon'){if(op[5]>=0)drawn.add(op[5]);if(!BLASTS.has(op[3]))flown.add(op[5]);}
    else if(op[0]==='cell'){if(op[6]>=0)drawn.add(op[6]);if(op[3]===1||op[3]===3)flown.add(op[6]);}
    else if(op[0]==='image'&&op.length>=10&&!op[3].startsWith('icon_'))drawn.add(op[8]);
  }
  const casting=new Set(impacts.filter(f=>f[6]).map(f=>f[5]));
  state.fx=impacts.filter(f=>f[9]||(!f[6]&&flown.has(f[5]))||(!drawn.has(f[5])&&(f[6]||!casting.has(f[5]))));
  // A suppressed duplicate cast still drives the player's attack pose.
  if(state.pose==='idle'||state.pose==='move'){
    state.motion=impacts.filter(f=>f[6]&&!f[9]).map(f=>[f[5],f[2]]);
  }
  if(r.compact)splitCrowd(state);
  attachAudio(state);
  if(ticks>1)state.ticks=ticks;
  if(priorAudio)state.priorAudio=priorAudio;
  if(G.t-hudTime>=0.2||!r.dt||mode!=='play'){state.journal=journal();hudTime=G.t;}
  state.cooldowns=barIds.map(barCooldown);
  // 卡片上的「一次最多打幾隻」：[哪一招（這張卡自己就空白）, 拿之前, 拿之後]。輔助、強化卡看它幫的那一招。
  const cardHits=c=>{
    if(c.type!=='new'&&c.type!=='up') return [];
    const count=id=>id==='basic'?basicTargets():hitShown(id), hurts=id=>id==='basic'||hitCounted(id);
    const own=G.skills[c.id], needs=SKILLS[c.id].needs, helped=needs&&G.skills[needs]?needs:'';
    const kept=own&&{...own.b}, before=own?count(c.id):0, was=helped?count(helped):0;
    if(own) c.gains.forEach(g=>{own.b[g.key]=(own.b[g.key]||0)+g.amount;}); else gainSkill(c.id);
    const after=count(c.id), now=helped?count(helped):0;
    if(own) Object.assign(own.b,kept); else delete G.skills[c.id];
    if(now!==was) return [SKILLS[helped].name,was,now];
    // 升級卡的隻數沒變就不寫，畫面才乾淨。
    return hurts(c.id)&&(before!==after||c.type==='new')?['',before,after]:[];
  };
  if(mode==='cards') state.choices=cards.map(c=>[...cardLook(c),cardHits(c),cardCombos(c)]);
  if(autoPicked.length)state.picked=autoPicked;
  if(G.trial){
    state.trial=G.trial;
    state.objective=trialHud();
    state.ground=TR().ground;
    return state;
  }
  if(mode==='over'){
    state.got=G.got;state.expRate=G.rw.exp;state.tier=G.rw.tier;
  }else if(G.t-lastSave>=3 || G.won!==savedWon || r.action || r.save || mode==='cards'){
    lastSave=G.t;savedWon=G.won;state.run=snapshotRun();
    if(mode==='cards')state.run.pendingCards=cards;
  }
  return state;
}
function dispatch(raw){
  try{
    const r=JSON.parse(raw,(k,v)=>['__proto__','prototype','constructor'].includes(k)?undefined:v);
    return JSON.stringify(advance(r));
  }catch(e){return JSON.stringify({error:String(e.message),where:String(e.stack).split('\n')[1]})}
}
// Prime update, sprite packing and serialization before the first live profile.
// This isolated throwaway run never receives save data or writes to storage.
let warmed=false;
function prepareBattle(){
  if(warmed||G)return;
  warmed=true;
  const previous=SAVE;
  try{
    begin({profile:{cls:'swordsman'},stage:1});
    const desktop=typeof window==='undefined';
    const kinds=[stageData().swarm,...stageData().kinds.flatMap(row=>row.slice(1))];
    for(let i=0;i<(desktop?320:220);i++){
      const r=80+Math.sqrt(i)*16;
      const enemy=spawnEnemy(kinds[i%kinds.length],Math.cos(i)*r,Math.sin(i)*r,false);
      if(i<4)enemy.hp=1;
    }
    for(let i=0;i<(desktop?16:8);i++)JSON.stringify(advance({dt:1/60,compact:true}));
    G.pending=1;
    nextPrompt();
    JSON.stringify(advance({compact:true}));
    JSON.stringify(advance({action:'pick',index:0,compact:true}));
  }finally{
    SAVE=previous;G=null;impacts=[];bannerText='';bannerT=0;
  }
}
if(typeof module!=='undefined' && module.exports){
  if(require.main===module&&process.argv.includes('--warm'))prepareBattle();
  module.exports={dispatch,preview,artSlot,terrain:()=>{
    buildMap();
    return {cells:Object.fromEntries(mapCells),size:MAP_CELL,props:MAP_PROPS,decals:MAP_DECALS};
  },catalog:{talents:{trees:talentCatalog(),text:NODE_TEXT,paths:PATH_NAMES,art:ART,floor:FLOOR,solo:SOLO_AT,mix:MIX_AT},growth:growthCatalog(),classSets:CLASS_SETS,statFormat:STATS,rankPower:RANK_POWER,rollRange:[ROLL_MIN,ROLL_MAX,FINE_ROLL],sets:SAINT_SET,pieces:SAINT_BASES.map(b=>[b.id,b.name,b.cls]),classGear:CLASS_GEAR,twoHand:TWO_HAND,offhandAtk:OFFHAND_ATK,tips:weaponTips,grips:weaponGrips,weaponTypes:WEAPON_TYPE,skillArt:Object.fromEntries(Object.entries(CLS_ORDER).map(([key,order])=>[key,order.saint.map(id=>({id,name:SKILLS[id].name,slot:artSlot(order,id,true),icon:SKILLS[id].icon,role:SKILLS[id].role}))])),stages:STAGES,encounters:STAGES.map(encounterPages),lootPages:STAGES.map(lootPages),
    petSources:Object.fromEntries(Object.entries(PETS).map(([key,p])=>[key,[p.fromName,!!ENEMIES[p.from]?.rank,PET_EVO_BASE.map((_,e)=>PET_AFF.map((_,i)=>statText(p.stat,p.per*petMult(e,i+1)))),PET_EVO_NAMES[key]]])),
    cardSources:Object.fromEntries(Object.entries(CARDS).map(([key,c])=>[key,[ENEMIES[key]?.name,c.boss?'boss':c.mini?'mini':'',STAGES.find(s=>s.mobs.some(m=>m[1]===key)||s.minis.some(m=>m[2]===key)||s.boss[1]===key)?.name,fxLines(c.fx).join(' · ')]])),difficulty:DIFF,rewards:DIFF_TIERS,permanent:Object.fromEntries(Object.entries(PERM).map(([k,v])=>[k,{name:v.name,per:v.per,totals:Array.from({length:11},(_,i)=>v.total(i))}])),rates:PERM_RATE,cost:PERM_COST,dropFrom:PERM_DROP_FROM,starLevel:STAR_LEVEL,stars:Object.fromEntries(STAR_IDS.map(id=>{
    const d=STARS[id];return [id,{name:d.name,desc:d.soon||d.text(starValue(id,0)),trial:d.trial?.text||'',tiers:d.soon?[]:[0,1,2,3,4].map(i=>d.short(starValue(id,i)))}]
  })),bases:Object.fromEntries(Object.entries(BASE_BY_ID).map(([id,b])=>[id,{stat:b.stat,trait:b.trait||"",extra:b.extra||"",attack:b.apower||1,power:b.power||1,cls:b.cls||"",set:b.set||"",saint:!!b.job3}])),jobs:CLASS_DEF,trees:ADV_BRANCHES,affixes:Object.fromEntries(Object.entries(AFFIX).map(([k,v])=>[k,{...v,desc:v.text(v.v[0]),template:v.text(0.1234567).replace("12.3%","@%").replace("0.1234567","@")}])),cards:CARD_SP,fusions:FUSE}};
  if(require.main===module) require('node:readline').createInterface({input:process.stdin}).on('line',s=>{
    const data=Buffer.from(dispatch(s)), size=Buffer.alloc(4);
    size.writeUInt32LE(data.length);
    process.stdout.write(Buffer.concat([size,data]));
  });
}else{
  window.rpgBattle=dispatch;
  window.rpgEndBattle=()=>{
    G=null;SAVE=defaultSave();ctx=null;cards=[];impacts=[];extra={};
    sounds.clear();castAudio.clear();moveAudio.clear();bannerText='';bannerT=0;
  };
  window.rpgPrepare=()=>{if(!warmed&&!G)setTimeout(prepareBattle,0)};
  // Use the WASM download window, even when resuming straight from the title.
  window.rpgPrepare();
}
