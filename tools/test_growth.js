// 進化天賦：每一招的每一段都真的改變戰鬥、開局與選卡正確、舊存檔照舊規則打完。
// 用法：node tools/test_growth.js [SHOW=1 看數字]
const assert=require('node:assert/strict');
const source=require('./battle_rules')().replace('module.exports={dispatch,','module.exports={ev:s=>eval(s),dispatch,');
let seed=1;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const mod={exports:{}};new Function('module','require','Math',source)(mod,require,math);
const {dispatch,ev,catalog}=mod.exports,go=o=>{const s=JSON.parse(dispatch(JSON.stringify(o)));assert(!s.error,s.error+(s.where||''));return s;};
const talents=rows=>{const t={};for(const [b,i,n] of rows)for(let k=0;k<n;k++)(t[b+(k?k+1:'')]??={})['s'+(i+1)]=1;return t;};
const profile=(cls,rows,more={})=>({cls,jobLv:75,baseLv:40,job2:true,job3:true,alloc:{intelligence:50,constitution:20},talents:talents(rows),...more});
function fight(cls,rows,id,secs=30,more={}){
  seed=7;go({profile:profile(cls,rows,more),stage:1});
  ev(`mode='play';cards=[];G.skills={basic:G.skills.basic};gainSkill('${id}');G.skills.basic.cd=1e9;recalc()`);
  const out={guard:0,dmg:0,stun:0,vuln:0,where:0,shots:0,zones:0,most:0,fast:0};
  for(let f=0;f<secs*60;f++){
    if(f%6===0)ev(`if(G.enemies.length<36){const a=Math.random()*7,r=80+Math.random()*320,e=spawnEnemy(stageData().swarm,G.P.x+Math.cos(a)*r,G.P.y+Math.sin(a)*r,false);e.hp=e.maxHp=Math.random()<.4?30:${more.tough?6000:420};if(${!!more.boss}){e.rank=1;e.hp=e.maxHp=1e9}}`);
    if(f%50===0)ev('for(const s of [-1,1])G.shots.push({x:G.P.x+s*170,y:G.P.y-14,vx:-s*160,vy:0,left:300,dmg:1,r:7})');
    ev('G.god=true;G.P.exp=0;G.skills.basic.cd=1e9');
    go({dt:1/60,x:f%240<120?Math.cos(f/80):0,y:f%240<120?Math.sin(f/80):0});
    const [gd,d,st,v,w,sh,z,fast]=ev('[G.P.extraShield||0,G.dmgTotal,G.enemies.filter(e=>e.stun>0).length,G.enemies.filter(e=>e.vulnT>0).length,G.enemies.reduce((n,e)=>n+Math.hypot(e.x-G.P.x,e.y-G.P.y),0)/Math.max(1,G.enemies.length),G.shots.length,(G.tn?.zones.length||0)+(G.tn?.shots.length||0),G.st.atkSpeed]');
    assert(Number.isFinite(d+w),id+' 數值壞掉');out.guard+=gd;out.fast+=fast;out.dmg=d;out.stun+=st;out.vuln+=v;out.where+=w;out.shots+=sh;out.zones+=z;out.most=Math.max(out.most,z);
  }
  assert(ev(`Object.keys(G.skills).length`)===2,'多出不該有的招');
  assert(ev(`Math.abs((G.skills['${id}'].dealt+(G.skills.basic.dealt||0))/G.dmgTotal-1)`)<0.02,id+' 傷害沒有算在這一招上 '+ev('JSON.stringify(Object.entries(G.skills).map(([k,s])=>[k,s.dealt]))+G.dmgTotal'));
  return out;
}
// 改版前的天賦：[點過的節點, 那一局會學到的招, 第一招原本的名字]
const OLD={mage:[{fire:{main:1,sup:1,ult:1,kblast:1},fire3:{saint:1}},['fireball','meteor','burn'],'火球'],swordsman:[{whirl:{root:1,cry:1,hurricane:1},wave:{root:1},wave3:{saint:1}},['whirl','cry','hurricane','wave','skyblade'],'迴旋斬'],bladesaint:[{rapid:{main:1,sup:1,ult:1},rapid3:{saint:1}},['flurry','afterimage','stepin','senjin'],'疾風連斬'],berserker:[{blood:{main:1,sup:1,ult:1},blood3:{saint:1}},['rageslash','bloodbath','bloodlust','bloodrite'],'血怒斬'],knight:[{thorns:{main:1,sup:1,ult:1},thorns3:{saint:1}},['thornmail','taunt','spite','spikering'],'荊棘甲'],paladin:[{radiant:{main:1,sup:1,ult:1},radiant3:{saint:1}},['holyshock','prayer','holynova','smite'],'聖光衝擊'],assassin:[{kill:{main:1,sup:1,ult:1},kill3:{saint:1}},['ambush','weak','lethal','shadowbury'],'影襲'],monk:[{fist:{main:1,sup:1,ult:1},fist3:{saint:1}},['combo','inch','hundred','starfist'],'連環拳'],ranger:[{volley:{main:1,sup:1,ult:1},volley3:{saint:1}},['volley','multi','barrage','windarrow'],'連射'],thief:[{hook:{main:1,sup:1,ult:1},hook3:{saint:1}},['hooksweep','backhook','chainhook','hookstorm'],'鉤刃掃'],chrono:[{accel:{main:1,sup:1,ult:1},accel3:{saint:1}},['timebolt'],'時光彈'],necro:[{bone:{main:1,sup:1,ult:1},bone3:{saint:1}},['bonespear'],'骨矛'],warlock:[{hex:{main:1,sup:1,ult:1},hex3:{saint:1}},['curse'],'詛咒'],spellblade:[{mblade:{main:1,sup:1,ult:1},mblade3:{saint:1}},['sbwave'],'魔刃波'],engineer:[{turret:{main:1,sup:1,ult:1},turret3:{saint:1}},['mgturret'],'機槍塔']};
// 天賦頁的箭頭：從上往下或往旁邊，中間不能壓到別的格子，畫面看到的來源才是真的來源。
for(const cls in catalog.growth.jobs)for(const b of catalog.growth.jobs[cls])b.pages.forEach((page,t)=>{for(const o of page.nodes){
  const [r,c]=o.from,tag=cls+' '+b.branch+(t+1)+' '+o.id;if(r===undefined)continue;assert(r<o.r||r===o.r&&Math.abs(c-o.c)===1,tag+' 箭頭方向');
  for(let q=r+1;q<(c===o.c?o.r:o.r+1);q++)assert(!page.nodes.some(z=>z.r===q&&z.c===c),tag+' 箭頭壓到別的格子');
  if(c!==o.c)assert(Math.abs(c-o.c)===1,tag+' 箭頭跨格');
}});
let n=0;
for(const cls in catalog.growth.jobs){
  if(process.env.CLS&&process.env.CLS!==cls)continue;
  const ids=[];
  catalog.growth.jobs[cls].forEach(b=>b.skills.forEach((s,i)=>ids.push([b.branch,i,s])));
  go({profile:profile(cls,[]),stage:1});const order=ev('clsOrder().skills');assert.equal(order.length,9);
  ids.forEach(([b,i,s],k)=>{
    const id=order[k],rows=[];
    for(let step=0;step<=3;step++){
      const r=fight(cls,step?[[b,i,step]]:[],id);rows.push(r);
      const name=ev(`SKILLS['${id}'].name`);assert.equal(name,(step?s.steps[step-1]:s).name[0]);
      assert(r.dmg>0,id+' 沒有傷害');
      if(step){assert(Object.keys(r).some(q=>Math.abs(r[q]-rows[step-1][q])>1e-6),id+' 第 '+step+' 段沒有變化');n++;}
    }
    if(process.env.SHOW)console.log(id.padEnd(11),rows.map(r=>(r.dmg/30).toFixed(0).padStart(5)+' 暈'+(r.stun/1800).toFixed(1)+' 物'+r.most).join(' | '));
  });
  // 樹的資料：格子不重疊、箭頭來源存在、每一格都走得到，點滿一派要花的點數夠用。
  const T=catalog.growth;
  catalog.growth.jobs[cls].forEach(b=>{assert.equal(b.pages.length,T.tiers.length);b.pages.forEach((p,t)=>{
    assert.equal(new Set(p.nodes.map(o=>o.r+','+o.c)).size,p.nodes.length);assert.equal(new Set(p.nodes.map(o=>o.id)).size,p.nodes.length);assert.equal(p.nodes.filter(o=>o.step>=0).length,3);
    let have=0;const done=new Set();for(let more=true;more;){more=false;for(const o of p.nodes){if(done.has(o.id)||have<o.r*T.gate)continue;
      if(o.from.length){const up=p.nodes.find(q=>q.r===o.from[0]&&q.c===o.from[1]);assert(up,o.id+' 箭頭來源不存在');assert(up.r<=o.r);if(!done.has(up.id))continue;}else assert(p.pre.includes(o.c),o.id+' 沒接到前置');
      done.add(o.id);have+=o.max;more=true;}}
    assert.equal(done.size,p.nodes.length,b.branch+t+' 有走不到的格子');assert(have>=T.tiers[t].max,b.branch+t+' 點數太少');
  });});
  // 每一格屬性都真的有作用：同一局只差這一格。
  let stats=0;const weak=[];
  catalog.growth.jobs[cls].forEach((b,bi)=>b.pages.forEach((p,t)=>{for(const o of p.nodes)if(o.step<0){
    const at=k=>{const tal=talents([0,1,2].map(i=>[b.branch,i,3]));if(k)tal[b.branch+(t?t+1:'')][o.id]=o.max;return tal;};
    if(['hp','def','shield'].includes(o.stat)){const f=k=>{go({profile:profile(cls,[],{talents:at(k)}),stage:1});return ev('[G.st.maxHp,G.st.def,G.st.mdef,G.st.shieldMax]').join();};assert.notEqual(f(1),f(0),o.id);stats++;continue;}
    const ok=[[o.stat==='cdr'||o.stat==='dur'?20:10],[28],[28,1]].some(([secs,tough])=>(o.skill<0?[0,1,2]:[o.skill]).some(i=>{const f=k=>fight(cls,[],order[bi*3+i],secs,{talents:at(k),boss:o.stat==='boss',tough}),x=f(0),y=f(1);if(process.env.SHOW)console.log((b.branch+(t+1)).padEnd(8),o.id.padEnd(9),order[bi*3+i].padEnd(11),((y.dmg/x.dmg-1)*100).toFixed(0)+'%');return Object.keys(x).some(q=>Math.abs(x[q]-y[q])>1e-6);}));   // 每第 3 次才出的大招：10 秒看不出來就打久一點
    if(!ok)weak.push(b.branch+(t+1)+':'+o.id);stats++;
  }}));
  assert.deepEqual(weak,[],'沒有作用的屬性');console.log(cls+' 屬性格 '+stats+' 個都有作用');
  // 跳過前一段不算進化。
  go({profile:profile(cls,[],{talents:{[ids[0][0]+'2']:{s1:1}}}),stage:1});assert.equal(ev(`growStep('${order[0]}')`),0);
  // 二轉以前，後面的段數不生效。
  go({profile:profile(cls,[[ids[0][0],0,3]],{job2:false,job3:false}),stage:1});assert.equal(ev(`growStep('${order[0]}')`),1);
  // 開局：進化過的三招一定在，加上隨機；離開再回來是同樣三張。
  for(let r=0;r<40;r++){
    seed=r+1;const pick=[0,1,2,3].slice(0,r%4).map(k=>(r*2+k*3)%9),rows=[...new Set(pick)].map(k=>[ids[k][0],ids[k][1],1+(r%3)]);
    let s=go({profile:profile(cls,rows),stage:1});assert.equal(s.choices.length,4);assert(s.startPick);
    const list=ev('G.startList');for(const k of new Set(pick))assert(list.includes(order[k]),'進化過的招沒出現');
    s=go({profile:profile(cls,rows),stage:1,run:s.run});assert.deepEqual(ev('G.startList'),list);assert(s.startPick);
    go({action:'pick',index:r%4});assert.equal(ev('ownedAll()'),1);
    for(let u=0;u<14;u++){
      const cs=ev('G.pending++,nextPrompt(),cards.map(c=>[c.type,c.id])');
      for(const [t,id] of cs)if(t==='new')assert(order.includes(id)||['aegis','breath','daunt'].includes(id),'抽到不該有的 '+id);
      const at=cs.findIndex(c=>c[0]==='new');go({action:'pick',index:Math.max(0,at)});assert(ev('ownedAll()')<=4);
    }
    s=go({save:true});const was=ev('JSON.stringify([Object.keys(G.skills),G.st])');
    go({profile:profile(cls,rows),stage:1,run:s.run});assert.equal(ev('JSON.stringify([Object.keys(G.skills),G.st])'),was,'接續後不同');
  }
  // 改版前打到一半的那一局：招式與數值照舊。
  seed=3;go({profile:profile(cls,[]),stage:1});
  const was=OLD[cls];
  const old=ev(`(()=>{growOldRun=true;SAVE.talents=${JSON.stringify(was[0])};newGame();growOldRun=false;mode='play';for(let l;(l=learnedLeft()).length;)l.forEach(gainSkill);recalc();const s=JSON.parse(JSON.stringify(snapshotRun()));delete s.grow;delete s.startList;return {s,k:Object.keys(G.skills).join()}})()`);
  for(const id of was[1])assert(old.k.includes(id));
  go({profile:profile(cls,[]),stage:1,run:old.s});
  assert.equal(ev('Object.keys(G.skills).join()'),old.k);assert(!ev('G.grow'));assert.equal(ev(`SKILLS.${was[1][0]}.name`),was[2]);assert(ev('nodesOn()'));
  for(let f=0;f<1200;f++){go({dt:1/60,x:1,y:0});if(ev("mode")==='cards')go({action:'pick',index:0});}
  // 換別的職業不受影響。
  const other=cls==='mage'?'thief':'mage';go({profile:{cls:other,jobLv:75,job2:true,job3:true,talents:{}},stage:1});assert(ev('G.grow'));assert(!ev('clsOrder().skills').some(id=>order.includes(id)));
}
console.log(`進化天賦通過：${n} 段都有變化，開局、選卡、接續與舊存檔正常`);
