// node tools/test_levelup_cards.js：15 職業真的升級、選卡（含重抽、排除、選卡中存檔重開），卡面寫的要跟選完的結果一樣。
const assert=require('assert/strict'),fs=require('fs');
const source=require('./battle_rules')().replace('module.exports={dispatch,','module.exports={E:s=>eval(s),dispatch,');
let seed=1,picks=0;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const texts=new Set(),first=s=>(s.match(/[\d.]+%?/)||[''])[0],last=s=>(s.match(/[\d.]+%?(?!.*\d)/)||[''])[0];
// 最後一位差 1 是四捨五入的尾差
const same=(a,b)=>a===b||Math.abs(parseFloat(a)-parseFloat(b))<=1.01*10**-((a.split('.')[1]||'').replace('%','').length)&&a.includes('.');
const start=(cls,job)=>{
  const m={exports:{}};new Function('module','require',source)(m,require);const E=m.exports.E;
  const go=o=>{const r=JSON.parse(m.exports.dispatch(JSON.stringify(o)));assert(!r.error,cls+' '+r.error+' '+r.where);return r;};
  const s=go({profile:{cls,job2:job>0,job3:job>1,jobLv:[30,50,75][job],baseLv:30,perm:{reroll:2,banish:2}},stage:1});
  E('G.god=true;for(const br of Object.values(SKILL_BRANCH))G.tal[br]={ultimate:1,support:1,enhance:1};recalc()');
  return {E,go,s};
};
const LINES=[[2,2],[2,3],[3,3],[3,4],[4,4],[5,5]];
// 條數要照品階，同一張不能有重複的條，至少一條和攻擊有關。
const checkLines=(tag,tier,keys)=>{
  assert(keys.length>=LINES[tier][0]&&keys.length<=LINES[tier][1],`${tag} 品階 ${tier} 有 ${keys.length} 條`);
  assert.equal(new Set(keys).size,keys.length,tag+' 重複的條 '+keys);
};
let itemPicks=0;const rolled={};
// 同一種卡、同一品階，抽到的數值要會變，而且不超出區間。
const track=(k,v)=>(rolled[k]??=new Set()).add(v);
const pickItem=(E,go,s,cls)=>{
  const J=x=>JSON.parse(E(`JSON.stringify(${x})`)),list=J('cards');
  for(const c of s.choices){assert(!/undefined|NaN|null|Infinity/.test(JSON.stringify(c))&&c[2],'道具卡面 '+c);for(const t of [c[1],c[2],c[3]])for(const line of t.split('\n'))if(line)texts.add(line);}
  for(const c of list)if(c.type==='item'){
    checkLines(cls+' 道具 '+c.id,c.tier,c.gains.map(g=>g.key));
    track('道具 '+c.id+c.tier,c.gains[0].amount);
    assert(!E(`itemUseless('${c.id}')`),cls+' 不該出現 '+c.id);
    assert(c.gains.every(g=>g.key!=='coin'||c.id==='coin'&&g.amount>=.045&&g.amount<=.06),'掉落率只有幸運幣有，不能比原本高');
  }
  const i=Math.floor(Math.random()*list.length),c=list[i],a=J('G.items'),lv=a[c.id]?.tier??-1,sum=k=>E(`itemValue('${k}')`);
  const before=c.gains?.map(g=>sum(g.key));
  s=go({action:'pick',index:i});
  if(c.type==='item'){itemPicks++;assert.equal(E(`G.items['${c.id}'].tier`),lv+1);c.gains.forEach((g,k)=>assert(Math.abs(sum(g.key)-before[k]-g.amount*E(`itemBoost('${c.id}','${g.key}')`))<1e-3,cls+' 道具數值 '+c.id+g.key));assert.equal(s.journal.items.length,E('Object.keys(G.items).length'));}
  return s;
};
for(const cls of start('swordsman',0).E('Object.keys(CLS_ORDER)'))for(let job=0;job<3;job++){
  seed=job*991+7;let {E,go,s}=start(cls,job);const J=x=>JSON.parse(E(`JSON.stringify(${x})`));
  for(let lv=0;lv<60;lv++){
    for(let k=0;k<4&&s.mode==='play';k++)s=go({dt:.1,x:Math.sin(k+lv),y:Math.cos(lv),compact:true});
    if(lv%4===3){E("G.chests.push({x:G.P.x,y:G.P.y,free:true});openCards(rollItems(),'chest')");s=go({dt:0});while(s.mode==='cards')s=pickItem(E,go,s,cls);E('G.chests.pop()');}
    if(s.mode!=='cards'){
      const from=E('G.P.level');E("G.P.exp=0;gainExp((expToNext(G.P.level)+.01)/(starExpMult()*(1+afx('learned')+fzExp())))");s=go({dt:0});
      assert.equal(E('G.P.level'),from+1,'升一級');assert.equal(s.mode,'cards',cls+' 升級要跳出選卡');
    }
    while(s.mode==='cards'){
      if(E('cardCtx')!=='level'){s=pickItem(E,go,s,cls);continue;}
      const names=s.choices.map(c=>c[0]+c[1]+c[9]);assert.equal(new Set(names).size,names.length,'重複的卡 '+names);
      if(E('ownedAll()<SHARED_SLOTS'))assert(s.choices.length>=3,'至少三張');
      for(const c of s.choices){
        assert(!/undefined|NaN|null|Infinity/.test(JSON.stringify(c))&&c[2],'卡面文字 '+c);
        for(const t of [c[1],c[2],c[3]])for(const line of t.split('\n'))if(line)texts.add(line);
        const q=c[3].match(/([+\d.]+%?) → ([+\d.]+%?)/);if(q)assert.notEqual(q[1],q[2],'選了數字沒變：'+c.slice(0,4));
      }
      if(lv===5&&s.rerolls){const n=s.rerolls;s=go({action:'reroll'});assert.equal(s.rerolls,n-1);}
      if(lv===6&&s.banishes){const i=s.choices.findIndex(c=>c[4]);if(i>=0){const key=E(`cardKey(cards[${i}])`);s=go({action:'banish',index:i});assert(!J('cards.map(cardKey)').includes(key),'排除後不能再出現');}}
      if(lv===20){const before=s.choices.map(c=>c.slice(0,3)+'');s=go({profile:J('SAVE'),stage:s.stage,run:s.run});assert.deepEqual(s.choices.map(c=>c.slice(0,3)+''),before,'重開後要是同一組卡');E('G.god=true');}
      const cs=J('cards');let i=cs.findIndex(c=>c.type==='ult');if(i<0)i=Math.floor(Math.random()*cs.length);
      const c=cs[i],snap=()=>J('({s:Object.fromEntries(Object.entries(G.skills).map(([k,v])=>[k,[v.level,v.ult,v.b]])),p:G.passives,a:G.P.attrs,st:G.st,n:G.pending})');
      if(c.type==='up')for(const g of c.gains)if(g.key==='dmg'&&c.id==='basic'){track('普攻傷害'+c.tier,g.amount);const m=E(`.2*LINE_MULT[${c.tier}]`);assert(g.amount>=m*.75-.001&&g.amount<=m*1.25+.001,'超出區間');}
      if(c.type==='up'){checkLines(cls+' '+c.id,c.tier,c.gains.map(g=>g.key));assert(c.gains.some(g=>['dmg','aid'].includes(g.key)),'要有攻擊條 '+c.id);}
      if(c.type==='pup')checkLines(cls+' '+c.id,c.tier,['',...c.gains.map(g=>g.key)]);
      const plan=c.type==='up'?c.gains.map((g,j)=>E(`upPreview('${c.id}',cards[${i}].gains[${j}],cards[${i}].gains)`)):[];
      const a=snap();s=go({action:'pick',index:i});picks++;const b=snap(),tag=`${cls} ${c.type} ${c.id} `;
      assert.equal(b.n,a.n-1,tag+'用掉一次升級');
      for(const k in b.s)if(k!==c.id)assert.deepEqual(b.s[k],a.s[k],tag+'不能動到 '+k);
      if(c.type==='new')assert(b.s[c.id],tag+'拿到新卡');
      if(c.type==='ult')assert(b.s[c.id][1],tag+'終極技開啟');
      if(c.type==='scroll')assert.equal(b.a[c.id],a.a[c.id]+3,tag);
      if(c.type==='pnew'||c.type==='pup')assert(Object.keys(b.st).some(k=>b.st[k]!==a.st[k]),tag+'要改變數值');
      if(c.type==='up'){
        assert.equal(b.s[c.id][0],a.s[c.id][0]+1,tag+'等級 +1');
        c.gains.forEach((g,j)=>{const x=first(plan[j].split(' → ')[1]),y=last(E(`upPreview('${c.id}',{key:'${g.key}',amount:1})`).split(' → ')[0]);assert(same(x,y),tag+plan[j]+' 選完是 '+y);});
      }
    }
  }
}
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify([...texts]));
// 舊存檔：道具只有品階、選到一半的是舊格式的卡，數值不能變少，也要能繼續選。
{
  const {E,go,s}=start('swordsman',0);
  E("G.items={sword:{tier:2},staff:{tier:0}};G.passives={sharpen:{level:3,val:2}};recalc()");
  assert.equal(E("itemValue('sword')").toFixed(3),'0.180');const old=E('G.st.phys');
  let r=go({dt:.01,save:true});const run=r.run;for(const id in run.skills)for(const k of ['cdm','boss','aid','acrit','acdm','aboss'])delete run.skills[id].b[k];
  run.chestPick=true;run.pendingCards=[{type:'item',id:'sword'},{type:'item',id:'staff'},{type:'heal',id:'heal'}];
  r=go({profile:JSON.parse(E('JSON.stringify(SAVE)')),stage:1,run});
  assert.equal(r.mode,'cards');assert.equal(E('G.st.phys').toFixed(4),old.toFixed(4));
  go({action:'pick',index:0});assert.equal(E("itemValue('sword')").toFixed(3),'0.240');
  E("G.pending=1;openCards([{type:'pup',id:'sharpen',tier:1},{type:'up',id:'basic',tier:0,gains:[{key:'dmg',amount:.2}]}],'level')");
  go({action:'pick',index:0});assert(E('G.passives.sharpen.val')>2);assert(Number.isFinite(E('G.st.phys')));
}
// 輔助卡的「搭配傷害」真的會加到同流派的技能，而且不影響別的流派。
{
  const {E}=start('swordsman',0);
  E("G.skills.whirl=mkSkill();G.skills.wave=mkSkill();G.skills.cry=mkSkill();G.skills.aegis=mkSkill();recalc()");
  const dmg=id=>E(`(()=>{const r=Math.random;Math.random=()=>.999;const v=rollDamage(100,'${id}').v;Math.random=r;return v})()`),a=dmg('whirl'),b=dmg('wave');
  E("G.skills.cry.b.aid=.5;recalc()");assert((dmg('whirl')-a)/a>.3);assert.equal(dmg('wave'),b);
  E("G.skills.aegis.b.aid=.5;recalc()");assert(dmg('wave')>b);
  const c=E("castTime('whirl')");E("G.items.tome={tier:3};recalc()");assert(E("castTime('whirl')")<c,'咒文書要縮短吟唱');
}
// 搭配：15 職業每張輔助配每一招都要有效果；條件成立時才加，更新完數值要還原。
let combos=0;
for(const cls of start('swordsman',0).E('Object.keys(CLS_ORDER)')){
  const {E,go}=start(cls,2),J=x=>JSON.parse(E(`JSON.stringify(${x})`));
  const mains=J('comboMains()'),sups=J('supportOrder()');const grow=E('G.grow');assert(grow?mains.length===9&&sups.length===3:mains.length>=5&&sups.length>=8);
  E("mode='play';cards=[];for(const id of [...comboMains(),...supportOrder()])G.skills[id]=mkSkill();recalc()");
  for(const sup of sups){
    const row=mains.map(m=>J(`comboOf('${sup}','${m}')`));combos+=row.length;
    assert(new Set(row.map(c=>c.key)).size>=4,cls+' '+sup+' 的搭配太重複');
    for(const c of row){assert(c.amount>0);assert.equal(E(`mkSkill().b.${c.key}`),0);texts.add(E(`comboEffect(${JSON.stringify(c)})`));texts.add(E(`comboEffect(${JSON.stringify(c)},COMBO_SHORT)`));}
    texts.add(E(`comboWhen('${sup}')`));
  }
  const all="JSON.stringify(comboMains().map(m=>G.skills[m].b))",kept=E(all);
  // 更新途中看得到加成，更新後看不到。
  E(`globalThis.seen=0;const probe=updateCasts;updateCasts=function(dt){if(${all}!==${JSON.stringify(kept)})globalThis.seen++;return probe(dt)}`);
  for(let i=0;i<40;i++){const r=go({dt:.1,x:Math.cos(i),y:Math.sin(i),compact:true});if(r.mode==='cards')go({action:'skip'});}
  assert(globalThis.seen>0,cls+' 搭配沒有生效');
  assert.equal(E(all),kept,cls+' 更新後數值沒還原');
  for(const id of [...mains,...sups]){const tip=E(`skillTip('${id}')`)[1];assert(tip.includes('目前的搭配')&&!/undefined|NaN/.test(tip));}
}
// 施放型輔助：放出去才開始算時間。
{
  const {E,go}=start('swordsman',0);
  E("mode='play';cards=[];G.skills.daunt=mkSkill();G.skills.wave=mkSkill();recalc();G.skills.daunt.cd=30");
  assert.equal(E("comboOn('daunt')"),false);
  E("G.skills.daunt.cd=0;G.skills.daunt.castRdy=true;for(let i=0;i<6;i++)spawnEnemy(stageData().kinds[0][1],G.P.x+120,G.P.y+i*8,false).hp=1e6");
  let on=0;for(let i=0;i<40&&!on;i++){go({dt:.05,compact:true});on=E("comboOn('daunt')");}
  assert(on,'威嚇放出去後要啟動搭配');for(let i=0;i<90;i++)go({dt:.05,compact:true});assert.equal(E("comboOn('daunt')"),false,'時間到要結束');
}
// 道具湊對：沒湊齊沒效果，湊齊才有。
{
  const {E}=start('swordsman',0),mult=id=>E(`pairMult('${id}')`),near=(a,b)=>assert(Math.abs(a-b)<1e-9,a+' 應為 '+b);
  const only=s=>E(`G.items={${s.split(',').map(k=>k+':{tier:0}')}};recalc();G.P.hp=G.st.maxHp;G.critAt=G.dodgeAt=-9;G.basicN=0`);
  only('orb');near(mult('basic'),1);only('orb,ring');near(mult('basic'),1.12);E('G.P.hp=1');near(mult('basic'),1);
  only('lens,dagger');near(mult('basic'),1);E('G.critAt=G.t');near(mult('basic'),1.1);
  only('cloak,boots');E('afxDodge()');near(mult('basic'),1.15);
  only('sword,gloves');E('G.basicN=4');near(mult('basic'),1);E('G.basicN=5');near(mult('basic'),2);
  only('sword,tome');E('G.skills.wave=mkSkill();G.skills.wave.hot=true');near(mult('wave'),1.5);near(mult('basic'),1);
  only('coin');E('G.coinGot=95');near(mult('basic'),1.09);E('G.coinGot=9999');near(mult('basic'),1.2);
  only('robe,fang');E('G.P.extraShield=0;starOverheal(5)');near(E('G.P.extraShield'),5);E('starOverheal(1e6)');assert(E('G.P.extraShield')<=E('G.st.maxHp')*.15+1e-6);
  only('armor,emblem');E('G.god=false;G.P.invuln=0;G.P.shield=1;G.P.extraShield=0;G.enemies=[];globalThis.mob=spawnEnemy(stageData().kinds[0][1],G.P.x+60,G.P.y,false);mob.hp=mob.maxHp=1e6;G.st.dodge=0;hurtPlayer(50)');assert(E('mob.hp')<1e6,'破盾要有震波');
  for(const id of JSON.parse(E('JSON.stringify(Object.keys(ITEMS))'))){E(`G.items={'${id}':{tier:0}}`);for(const line of E(`journalItem('${id}')`)[2].split('\n')){assert(!line.includes('undefined'));texts.add(line);}}
}
assert(rolled['普攻傷害0'].size>10,'傷害要隨機');assert(rolled['道具 sword0'].size>5,'道具要隨機');
console.log('升級選卡與結果一致：',picks,'次；道具',itemPicks,'次；搭配',combos,'種');
