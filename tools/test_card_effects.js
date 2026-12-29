// node tools/test_card_effects.js：技能卡說明寫的效果，實際要真的發生（2026-12-25 逐張核對 225 張時修好的那些）。
const assert=require('assert/strict');
const source=require('./battle_rules')().replace('module.exports={dispatch,','module.exports={E:s=>eval(s),dispatch,');
function battle(cls,job){
  const m={exports:{}};new Function('module','require',source)(m,require);
  const r=JSON.parse(m.exports.dispatch(JSON.stringify({profile:{cls,jobLv:30,baseLv:30},stage:1})));
  assert(!r.error,r.error);const E=m.exports.E;
  // field(卡, 敵人座標, 秒, 每格要跑的程式)：放木樁跑幾秒，回傳每隻受到的傷害。
  E(`globalThis.field=function(cards,spots,sec,each){const P=G.P;P.job=${job||0};for(const k in G.skills)if(!['basic','talent'].includes(k))delete G.skills[k];
    for(const k of cards)G.skills[k]=mkSkill();G.skills.basic.cd=1e9;recalc();G.st.crit=0;G.enemies.length=0;const x=P.x,y=P.y,D=[];
    for(const [dx,dy] of spots){spawnEnemy(Object.keys(ENEMIES)[0],x+dx,y+dy);const e=G.enemies[G.enemies.length-1];e.hp=e.maxHp=1e12;e.dmg=e.speed=0;D.push([e,x+dx,y+dy]);}
    for(let i=0;i<sec*60;i++){G.enemies=D.map(d=>d[0]);G.skills.basic.cd=1e9;for(const [e,ex,ey] of D){if(!e.pull&&!field.free){e.x=ex;e.y=ey;}e.stun=0;e.rank=null;}P.x=x;P.y=y;P.hp=G.st.maxHp;G.pending=0;mode='play';if(each)each(D.map(d=>d[0]),i);update(1/60);}
    return D.map(d=>1e12-d[0].hp);}`);
  return E;
}
const ring=(n,r)=>Array.from({length:n},(_,i)=>[Math.cos(i/n*6.2832)*r,Math.sin(i/n*6.2832)*r]);
const row=(n,gap,x0=50)=>Array.from({length:n},(_,i)=>[x0+i*gap,0]);
const hurt=list=>list.filter(v=>v>1).length;
const run=(cls,cards,spots,sec,job,each)=>battle(cls,job)(`field(${JSON.stringify(cards)},${JSON.stringify(spots)},${sec}${each?','+each:''})`);
let n=0;const check=(name,ok)=>{n++;assert(ok,name);};

check('箭幕 12 支圍一圈都打得到',hurt(run('ranger',['barrage'],ring(12,60),3))>=11);
check('毒牙亂舞一圈都打得到',hurt(run('assassin',['fangdance'],ring(12,60),3,2))>=11);
check('旋鉤亂舞一圈都打得到',hurt(run('thief',['hookstorm'],ring(16,90),4,2))>=14);
check('千刃 8 刀打 8 隻',hurt(run('bladesaint',['senjin'],ring(8,90),3,2))===8);
check('天罰、聖裁不當機',run('paladin',['smite','heavenhammer','holyshock'],ring(10,100),4,2).length===10);
check('聚氣外：氣功砲貫穿整排',hurt(run('monk',['qiball','qicannon'],row(10,30),12))===10);
check('魔刃精通第 3 發貫穿整排',hurt(run('spellblade',['sbwave','sbwaveM'],row(10,30),12))===10);
check('萬咒打到所有被詛咒的敵人',run('warlock',['curse','allcurse'],ring(12,120),12,2,'(L,i)=>{for(const e of L)wlCurse(e,"curse");if(!field.mark){delete G.skills.curse.b.x;}}').every(v=>v>0));
{ // 萬咒會吃到詛咒卡的傷害升級
  const E=battle('warlock',2),one=b=>E(`(function(){field(['curse','allcurse'],[[80,0]],0.1);G.skills.curse.b.dmg=${b};G.skills.curse.cd=1e9;let got=0;const h=hitEnemy;hitEnemy=function(e,base,id,...a){if(id==='allcurse')got=base;return h(e,base,id,...a)};G.skills.allcurse.cd=0;for(let i=0;i<400&&!got;i++){G.enemies[0].wlC={n:1,t:5,tick:9,id:'curse'};mode='play';G.skills.allcurse.cd=Math.min(0,G.skills.allcurse.cd);update(1/60);}hitEnemy=h;return got})()`);
  const a=one(0),b=one(1);check('萬咒吃得到詛咒傷害升級',a>0&&Math.abs(b/a-2)<0.05);
}
{ // 中毒、燃燒：有中的每一隻都會跳傷
  const v=battle('assassin')(`field(['pblade'],${JSON.stringify(ring(10,30))},1,(L)=>{G.skills.pblade.cd=1e9;for(const e of L)if(!e.psnT)asPoison(e,false)})`);
  check('中毒的敵人都會扣血',hurt(v)===10);
}
{ // 黑洞自己就有牽引與易傷
  const v=battle('chrono',1)(`(function(){field.free=true;field(['riftgate','blackhole'],[[200,0],[260,40],[240,-60]],6,(L)=>{for(const e of L)if(e.vulnT>0&&e.vuln>=0.2)field.v=1});return field.v})()`);
  check('只有黑洞、沒有引力也會易傷',v===1);
}
{ // 共用輔助卡的冷卻：說明幾秒就是幾秒（加吟唱）
  const r=battle('swordsman')(`(function(){const T=[];field(['aegis'],[[600,0]],24,(L,i)=>{if(G.P.extraShield>0){T.push(i/60);G.P.extraShield=0}});return [cooldown('aegis'),castTime('aegis'),T]})()`);
  const gap=r[2][2]-r[2][1];check(`劍氣護體間隔 ${gap}`,Math.abs(gap-r[0]-r[1])<0.3);
}
check('只有臨時護盾時，打破也會反擊',battle('swordsman')(`(function(){field(['aegis','counter','bash'],[[60,0]],0.1);G.skills.bash.cd=1e9;G.P.shield=0;G.P.extraShield=1;const h=G.enemies[0].hp;G.P.invuln=0;for(let i=0;i<50&&G.P.extraShield>0;i++){G.P.invuln=0;hurtPlayer(50,false);}return h-G.enemies[0].hp})()`)>5);
{ // 百裂每 8 秒一次
  const T=battle('monk')(`(function(){const T=[];let on=false;field(['combo','hundred'],[[600,0]],30,(L,i)=>{if(G.mkBurstT>0&&!on)T.push(i/60);on=G.mkBurstT>0});return T})()`);
  check('百裂每 8 秒一次',Math.abs(T[1]-T[0]-8)<0.1);
}
{ // 升級預覽的起點
  const E=battle('ranger',1),pv=(id,k,a)=>E(`(function(){G.skills.${id}=mkSkill();return upPreview('${id}',{key:'${k}',amount:${a}})})()`);
  check('星隕陣',pv('starfield','dur',.5)==='持續 5 → 5.5 秒'&&pv('starfield','vuln',.03)==='多受傷害 12% → 15%');
  check('庇護看得到小數',battle('paladin')(`(function(){G.skills.refuge=mkSkill();return upPreview('refuge',{key:'far',amount:.003})})()`)==='累計 +0% → +0.3%');
  // 說明裡寫了「持續 N 秒」的卡，預覽起點要一樣。
  for(const cls in E('CLS_ORDER')){
    const bad=battle(cls)(`(function(){const out=[];for(const id of CLS_ORDER.${cls}.skills.concat(CLS_ORDER.${cls}.saint||[])){const d=SKILLS[id];if(!d.ups.dur||UP_DUR_ADD[id]||['prayer','endless'].includes(id))continue;G.skills[id]=mkSkill();const n=upPreview(id,{key:'dur',amount:1}).match(/持續 ([0-9.]+)/)[1];if(!new RegExp('(^|[^0-9.])'+n.replace('.','[.]')+' 秒').test(d.desc))out.push(d.name+' '+n+'｜'+d.desc)}return out})()`);
    check('持續秒數 '+bad.join('\n'),bad.length===0);
  }
}
{ // 天賦頁、流派介紹用的 jobs.gd 卡表，名稱與說明要跟戰鬥規則一樣
  const table=require('fs').readFileSync(require('path').join(__dirname,'../game/scripts/jobs.gd'),'utf8');
  const other={bladesaint:'sword_saint',knight:'heavy_knight',monk:'fighter',chrono:'chronomancer',necro:'necromancer'};
  for(const cls in battle('swordsman')('CLS_ORDER')){
    const list=battle(cls)(`CLS_ORDER.${cls}.skills.map(k=>[SKILLS[k].name,SKILLS[k].school,SKILLS[k].desc.replace(/<[^>]+>/g,'')])`);
    const grow=battle(cls)('!!G.grow');   // 改成進化天賦的職業只剩流派介紹用到每派第一招的名字
    list.forEach((want,i)=>{
      const id=`${other[cls]||cls}_${i%4===3?10+(i-3)/4:Math.floor(i/4)*3+i%4+1}`, row=table.match(new RegExp(`"${id}": \\{"name":"([^"]*)".*?"school":"([^"]*)","desc":"([^"]*)"`));
      if(grow){if(i%4===0)check('jobs.gd '+id,row?row[1]===want[0]:table.split('\n').find(l=>l.startsWith(`\t"${cls}": [`)).includes(`"desc":"${want[0]}、`));return;}   // 劍士的卡表編號不同，改查流派介紹
      if(row)check('jobs.gd '+id+' '+want.join('｜'),row.slice(1,4).join('｜')===want.join('｜'));
    });
  }
}
console.log('技能卡效果與說明一致：',n,'項');
