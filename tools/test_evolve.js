// node tools/test_evolve.js [texts.json]：進化卡。15 職業每一招、每一種進化，以及 15 件道具的兩種進化，都要真的有效果。
const assert=require('assert/strict'),fs=require('fs');
const source=require('./battle_rules')().replace('module.exports={dispatch,','module.exports={E:s=>eval(s),dispatch,');
let seed=1;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const texts=new Set(),note=c=>{assert(!/undefined|NaN|null|Infinity/.test(JSON.stringify(c))&&c[2],'卡面 '+c);for(const t of [c[0],c[1],c[2],c[3]])for(const l of t.split('\n'))if(l)texts.add(l);};
const start=cls=>{
  const m={exports:{}};new Function('module','require',source)(m,require);const E=m.exports.E;
  const go=o=>{const r=JSON.parse(m.exports.dispatch(JSON.stringify(o)));assert(!r.error,cls+' '+r.error+' '+r.where);return r;};
  go({profile:{cls,job2:true,job3:true,jobLv:75,baseLv:30,perm:{reroll:2,banish:2}},stage:1});E('G.god=true');
  return {E,go,J:x=>JSON.parse(E(`JSON.stringify(${x})`))};
};
const level=(E,go,n)=>{E(`G.P.level=${n};G.pending=1;nextPrompt()`);return go({dt:0});};
let kinds=0,cards=0;const STEPS=+process.env.STEPS||1200,only=process.argv[3];   // 第三個參數：只跑一個職業
for(const cls of start('swordsman').E('Object.keys(CLS_ORDER)')){
  if(only&&cls!==only)continue;
  const {E,go,J}=start(cls),mains=J('comboMains()');
  // 選卡：第 10、20、30 級各一次，三張都是進化，重抽後還是，不能排除。
  E(`for(const id of comboMains())G.skills[id]=mkSkill();recalc()`);
  for(let lv=9;lv<=41;lv++){
    let s=level(E,go,lv);const due=[10,20,30].includes(lv);
    assert.equal(s.choices.filter(c=>c[5]==='突破').length,due?3:0,`${cls} Lv ${lv}`);
    if(due){
      if(lv===10&&s.rerolls){s=go({action:'reroll'});assert.equal(s.choices.filter(c=>c[5]==='突破').length,3);}
      const list=J('cards'),n=s.choices.length;assert.equal(new Set(list.map(c=>c.id+c.kind)).size,3);assert.equal(new Set(list.map(c=>c.kind)).size,3,'三張不同種');
      assert(s.choices.every(c=>!c[4]&&c[11]>=0));s.choices.forEach(note);cards+=3;
      if(lv===20){const again=go({profile:J('SAVE'),stage:s.stage,run:s.run});assert.deepEqual(again.choices.map(c=>c.slice(0,4)),s.choices.map(c=>c.slice(0,4)),'重開後同一組');E('G.god=true');}
      const c=J('cards')[1];go({action:'pick',index:1});assert.equal(E(`G.skills['${c.id}'].evo`),c.kind);
      const tip=J(`skillTip('${c.id}')`);assert(tip[0].includes('・')&&tip[1].includes('◆ 突破')&&!/undefined|NaN|<br>/.test(tip[1]),cls+tip);
    }else go({action:'pick',index:0});
  }
  assert.equal(E('Object.values(G.skills).filter(s=>s.evo).length'),3,cls+' 一局三招');
  const fired=[0,0];
  // 每一招的每一種進化：實際打一段時間。
  for(const id of mains){
    // big：只算固定那 14 隻打不死的怪。自然出現的怪到後段會停，前後兩次比總傷害會不公平。
    const run=kind=>{
      seed=99;E(`openCards([],'');mode='play';G.skills={basic:mkSkill(),['${id}']:mkSkill()${id==='allcurse'?',curse:mkSkill()':''}};G.items={};G.passives={};G.skills.basic.cd=1e9;G.enemies=[];G.bullets&&(G.bullets=[]);G.enturrets&&(G.enturrets=[]);G.ncmin&&(G.ncmin=[]);G.P.level=1;G.pending=0;recalc()`);
      if(kind)E(`applyCard({type:'evo',id:'${id}',kind:'${kind}'});G.pending=0;mode='play';cards=[]`);
      let fires=0,last,most=0,dealt=0;
      E(`G.dmgTotal=0`);
      for(let i=0;i<STEPS;i++){
        E(`G.pending=0;G.P.hp=G.st.maxHp;G.P.exp=0;while(G.enemies.length<14)spawnEnemy(stageData().kinds[0][1],G.P.x+Math.cos(G.enemies.length)*(70+G.enemies.length*4),G.P.y+Math.sin(G.enemies.length)*(70+G.enemies.length*4),false).hp=1e7;if(mode!=='play')mode='play'`);
        go({dt:.05,x:Math.cos(i/9),y:Math.sin(i/9),compact:true});
        const f=E(`G.skills['${id}'].firedAt`);if(f!==last){fires++;last=f;}
        most=Math.max(most,E(`(G.enturrets||[]).filter(t=>t.kind==='mg'&&!t.gone).length+(G.ncmin||[]).length`));
      }
      return {fires,most,dealt:E(`G.dmgTotal`),big:E(`G.enemies.reduce((n,e)=>n+(e.hp>9e6?1e7-e.hp:0),0)`),b:J(`G.skills['${id}'].b`),cd:E(`cooldown('${id}')`)};
    };
    const base=run();assert(base.dealt>0,cls+' '+id+' 沒打到');
    for(const kind of J(`evoKinds('${id}')`)){
      note(['',...J(`evoText('${id}','${kind}')`)].concat('').map(t=>t.replace(/<br>/g,'\n')).map((t,i)=>i===2?t||'-':t));
      const r=run(kind),tag=`${cls} ${id} ${kind} `;kinds++;
      if(process.env.SHOW)console.log(tag,(r.dealt/base.dealt).toFixed(2),r.fires,base.fires);
      if(kind==='repeat'){assert(r.fires>=base.fires,tag+base.fires+'→'+r.fires);fired[0]+=base.fires;fired[1]+=r.fires;}
      if(kind==='huge'){const k=E(`evoReach('${id}')`);assert(Math.abs(r.b[k]-base.b[k]-.6)<1e-9,tag);assert(r.cd>base.cd*1.19||!E(`evoSlow('${id}')`),tag);}
      if(kind==='more'){if(E(`EVO_SUMMON.has('${id}')`))assert(r.most>=base.most+2,tag+base.most+'→'+r.most);else assert(r.b.count>base.b.count,tag);assert(Math.max(r.dealt/base.dealt,r.big/base.big)>.85,tag+(r.dealt/base.dealt)+' '+r.big/base.big);}
      if(kind==='king'){
        const m=(rank)=>E(`talentHitMult({rank:${rank},hp:50,maxHp:100},'${id}')`),e=[m("'boss'"),m('0')];
        E(`G.skills['${id}'].evo=undefined`);assert(Math.abs(e[0]/m("'boss'")-1.6)<1e-6&&Math.abs(e[1]/m('0')-.9)<1e-6,tag);
      }
      if(kind==='blast'){
        E(`G.hitN={};G.enemies=[];for(let i=0;i<4;i++){const e=spawnEnemy(stageData().kinds[0][1],G.P.x+200+i*20,G.P.y,false);e.hp=i?1e6:1;e.maxHp=1e6}hitEnemy(G.enemies[0],100,'${id}')`);
        assert.equal(E('G.enemies.filter(e=>!e.dead&&e.hp<1e6).length'),3,tag+'爆炸要打到旁邊');
        E(`G.hitN={};G.enemies=[];for(let i=0;i<4;i++){const e=spawnEnemy(stageData().kinds[0][1],G.P.x+200+i*80,G.P.y,false);e.hp=1;}hitEnemy(G.enemies[0],100,'${id}')`);
        assert.equal(E('G.enemies.filter(e=>!e.dead).length'),2,tag+'爆炸不連鎖');
      }
    }
  }
  assert(!fired[0]||fired[1]>fired[0]*1.15,cls+' 連發 '+fired);
}
// 舊存檔：沒有進化紀錄的 15 級存檔，從 20 級開始；更高等的也不會一次補三次。
for(const [lv,next] of [[15,20],[25,30]]){
  const {E,go,J}=start('swordsman');E('mode="play";cards=[];G.skills.whirl=mkSkill();G.skills.wave=mkSkill();recalc()');E(`G.P.level=${lv}`);
  const run=go({dt:0,save:true}).run;delete run.evoN;go({profile:J('SAVE'),stage:1,run});
  for(let l=lv+1;l<=next;l++){const s=level(E,go,l);assert.equal(s.choices.some(c=>c[5]==='突破'),l===next,'舊存檔 '+l);go({action:'pick',index:0});}
}
// 還沒有主動技能時照一般抽卡，下次升級補上。
{const {E,go}=start('swordsman');E('mode="play";cards=[];G.skills={basic:mkSkill()};recalc()');let s=level(E,go,10);assert(!s.choices.some(c=>c[5]==='突破'));E('G.skills.whirl=mkSkill()');go({action:'pick',index:0});s=level(E,go,11);assert(s.choices.some(c=>c[5]==='突破'));}
// 道具：Lv 5 後下次開寶箱出現，極致全部 +40%，專屬每件都有效果。
{
  const {E,go,J}=start('swordsman'),ids=J('Object.keys(ITEMS)');assert.equal(ids.length,15);
  const chest=()=>{E("G.chests.push({x:G.P.x,y:G.P.y,free:true});openCards(rollItems(),'chest')");return go({dt:0});};
  E('G.items={sword:{tier:3}}');assert(!chest().choices.some(c=>c[5]==='突破'));
  for(const id of ids){
    for(const kind of ['own','max']){
      E(`mode='play';G.items={'${id}':{tier:4}};recalc()`);const before=J(`itemLive('${id}',G.items['${id}'])`);
      const s=chest(),list=J('cards'),i=list.findIndex(c=>c.type==='itemevo'&&c.kind===kind);assert(i>=0,id);assert(s.choices.length>=3);note(s.choices[i]);
      go({action:'pick',index:i});assert.equal(E(`G.items['${id}'].evo`),kind);
      const after=J(`itemLive('${id}',G.items['${id}'])`);
      for(const k in before)assert(Math.abs(after[k]-before[k]*(kind==='max'&&k!=='coin'?1.4:1))<1e-9,id+k);
      const row=J(`journalItem('${id}')`);assert(row[2].includes('◆ 突破')&&!/undefined|NaN|<br>/.test(row[2]),row);texts.add(row[1]);
      assert(!chest().choices.some(c=>c[5]==='突破'),'每件只進化一次');E("cards=[];mode='play'");
    }
  }
  // 專屬效果的倍率
  const mult=(id,on,e='{rank:0,hp:100,maxHp:100}')=>{E(`G.items={'${id}':{tier:4,evo:'own'}};recalc();G.critHit=false;G.castAt=-9;G.P.moving=false;G.coinGot=0;${on||''}`);return E(`itemEvoMult(${e},'basic')`);};
  const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' 應為 '+b);
  near(mult('sword'),1.2);near(mult('sword','','{rank:0,hp:70,maxHp:100}'),1);near(mult('staff','','{rank:0,hp:30,maxHp:100}'),1.3);near(mult('staff'),1);
  near(mult('dagger','G.critHit=true',"{rank:'boss',hp:1,maxHp:9}"),1.25);near(mult('dagger','G.critHit=true'),1);near(mult('tome','G.castAt=G.t'),1.12);near(mult('boots','G.P.moving=true'),1.12);near(mult('boots'),1);near(mult('coin','G.coinGot=1e4'),1.2);
  const share={};for(const id of ['fang','cloak','orb','ring','armor','robe','emblem']){const m=mult(id);assert(m>1&&m<=1.301,id+m);share[id]=m.toFixed(3);}console.log('以守為攻',share);
  for(const [id,crit] of [['lens',true],['gloves',false]]){
    E(`G.items={'${id}':{tier:4,evo:'own'}};recalc();G.st.crit=${crit?1:0};G.enemies=[];globalThis.t=spawnEnemy(stageData().kinds[0][1],G.P.x+60,G.P.y,false);t.hp=t.maxHp=1e9`);
    const avg=()=>{E('globalThis.h0=t.hp;for(let i=0;i<4000;i++)hitEnemy(t,100,"basic")');return E('h0-t.hp');};const a=avg();E(`G.items['${id}'].evo=undefined`);const k=a/avg();
    assert(crit?k>1.03&&k<1.17:k>1.08&&k<1.22,id+k);
  }
}
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify([...texts]));
console.log(`進化 ${kinds} 種、進化卡 ${cards} 張、道具 30 種全過`);
