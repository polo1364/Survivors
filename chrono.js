'use strict';
// 時空法師（2026-12-02）：第六個職業。拿魔導書的控場法師，三個流派：停滯流、加速流、裂隙流；二轉時空導師、三轉刻時者。
// 這個檔要在 game.js、ranger.js 之後載入（用到 rgDensest）。文字的來源是 docs/職業文字草稿.md。
// 職業特性：每 6 秒讓周圍的敵人緩速 40%（2 秒）；自己固定多 10% 吟唱速度。時空導師：緩速升級成短暫定身。刻時者：定身更久、吟唱速度與範圍 +10%。

Object.assign(BASE_CD, cdAdj({ stopfield: 7, timebolt: 0.8, riftgate: 5, timeprison: 9, timebeam: 8, slowfield: 16 }));
// 2026-12-02 機器人第一輪：48 場贏 44 場、輸出是法師的 2 倍以上（裂隙、時停場最多）→ 裂隙 44→24、時停場 7→4、時光彈 11→9、時之牢 60→45、時光洪流 9→7、普攻 11→10。
// 第二輪：41/48，前中期還是偏強（時停場、裂隙）、第 6 關只有 4/8 → 裂隙 24→18、時停場 4→3；時之牢 45→70、時光洪流 7→12。
// 第三輪：41/48，第 4、5 關輸出還是法師的 1.3 倍（時停場佔一半）→ 時停場 3→2.5。
// 第四輪（全職業同批）：32/48、重跑 36、38，偏弱；時光彈只佔輸出 9% 左右、第 4 關常打不完頭目。時光彈 9→13：46、39（偏高）→ 改 11：38/48、39/48，定案。
Object.assign(BASE_DMG, { stopfield: 3.5, timebolt: 14, riftgate: 24, timeprison: 70, timebeam: 12 });
const CH_BASIC = 12, CH_RANGE = 320, CH_FIELD_R = 110, CH_FIELD_TIME = 4, CH_BOLT_RANGE = 380, CH_RIFT_R = 130, CH_PULL_R = 180;
const CH_SLOW_CD = 6, CH_SLOW_R = 170, CH_STUN = [0, 0.6, 1.0], CH_CAST = 0.10, CH_AREA = [0, 0.05, 0.10];
const CH_SF_TIME = 5, CH_SF_R = 200, CH_SF_SLOW = 0.6, CH_SF_VULN = 0.12;

Object.assign(SKILLS, {
  // ---- 停滯流 ----
  stopfield: { name: '時停場', school: '停滯流', role: '主攻', icon: 'icon_chrono_s00.webp', desc: `每 ${BASE_CD.stopfield} 秒在一群敵人的位置放置持續 ${CH_FIELD_TIME} 秒的區域，半徑 ${CH_FIELD_R}，區域內敵人緩速 50% 並每 0.5 秒受到 ${BASE_DMG.stopfield} 傷害`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 } },
  stillness: { name: '凝滯', school: '停滯流', role: '輔助', needs: 'stopfield', icon: 'icon_chrono_s01.webp', desc: '時停場消失前的最後 0.8 秒，區域內敵人定身（頭目不會被定身）', ups: { dur: 0.2 } },
  stasisM: { name: '停滯精通', school: '停滯流', role: '強化', needs: 'stopfield', icon: 'icon_chrono_s02.webp', desc: '時停場持續時間 +1 秒', ups: { dur: 0.3 } },
  freezeT: { name: '時間凍結', school: '停滯流', role: '奧義', needs: 'stopfield', icon: 'icon_chrono_s03.webp', desc: '時停場出現的瞬間，區域內的敵人定身 2 秒（頭目不會被定身）', ups: { dur: 0.25 } },
  // ---- 加速流 ----
  timebolt: { name: '時光彈', school: '加速流', role: '主攻', icon: 'icon_chrono_s10.webp', desc: `朝最近的敵人發射快速彈，射程 ${CH_BOLT_RANGE}，傷害 ${BASE_DMG.timebolt}，冷卻 ${BASE_CD.timebolt} 秒`, ups: { dmg: 0.2, cdr: 0.05, pierce: 1, crit: 0.05 } },
  quicken: { name: '急速', school: '加速流', role: '輔助', needs: 'timebolt', icon: 'icon_chrono_s11.webp', desc: '吟唱速度 +15%', ups: { aspd: 0.03 } },
  accelM: { name: '加速精通', school: '加速流', role: '強化', needs: 'timebolt', icon: 'icon_chrono_s12.webp', desc: '每施放 10 次時光彈，下一次同時射出 4 發', ups: { count: 1 } },
  timerush: { name: '時間加速', school: '加速流', role: '奧義', needs: 'timebolt', icon: 'icon_chrono_s13.webp', desc: '每擊殺 20 個敵人，5 秒內吟唱速度 +50%', ups: { dur: 0.5 } },
  // ---- 裂隙流 ----
  riftgate: { name: '時空裂隙', school: '裂隙流', role: '主攻', icon: 'icon_chrono_s20.webp', desc: `在敵人最密集的位置開啟裂隙，1.5 秒後爆發，半徑 ${CH_RIFT_R}，傷害 ${BASE_DMG.riftgate}，冷卻 ${BASE_CD.riftgate} 秒`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 } },
  gravity: { name: '引力', school: '裂隙流', role: '輔助', needs: 'riftgate', icon: 'icon_chrono_s21.webp', desc: `裂隙爆發前持續牽引半徑 ${CH_PULL_R} 內的敵人`, ups: { area: 0.1 } },
  riftM: { name: '裂隙精通', school: '裂隙流', role: '強化', needs: 'riftgate', icon: 'icon_chrono_s22.webp', desc: '爆發後 2 秒在同一位置再爆發一次，傷害為 40%', ups: { dmg: 0.1 } },
  blackhole: { name: '黑洞', school: '裂隙流', role: '奧義', needs: 'riftgate', icon: 'icon_chrono_s23.webp', desc: '裂隙的牽引範圍與爆發半徑 +50%，被牽引的敵人易傷 20%', ups: { area: 0.1 } },
  // ---- 刻時者（三轉）專屬 ----
  timeprison: { name: '時之牢', school: '天止流', role: '主攻', job3: true, icon: 'icon_chrono_t3a.webp', desc: `每 ${BASE_CD.timeprison} 秒把附近 6 個敵人關進時間牢籠，定身 1.5 秒，解除時受到 ${BASE_DMG.timeprison} 傷害（頭目不會被定身，但一樣受傷）`, ups: { dmg: 0.2, cdr: 0.05, count: 1 } },
  timebeam: { name: '時光洪流', school: '天瞬流', role: '主攻', job3: true, icon: 'icon_chrono_t3b.webp', desc: `每 ${BASE_CD.timebeam} 秒朝最近的敵人放出一道持續 2 秒的光束，光束會慢慢轉向跟著敵人，每 0.2 秒對線上的敵人造成 ${BASE_DMG.timebeam} 傷害`, ups: { dmg: 0.2, cdr: 0.05, dur: 0.5 } },
  slowfield: { name: '時緩領域', school: '天淵流', role: '輔助', job3: true, icon: 'icon_chrono_t3c.webp', desc: `每 ${BASE_CD.slowfield} 秒展開跟著自己的領域 ${CH_SF_TIME} 秒（半徑 ${CH_SF_R}）：裡面的敵人緩速 40%，並多受 12% 傷害`, ups: { cdr: 0.06, area: 0.1, dur: 0.5, vuln: 0.03 } },
});
PASSIVES.timeheart = { name: '時心', tag: '刻時者被動', job3: true, cls: 'chrono', icon: 'icon_passive_chrono.webp', desc: '爆擊率 +3%、爆擊傷害 +10%', unit: v => `爆擊率 +${pct(0.03 * v)}、爆擊傷害 +${pct(0.10 * v)}`, maxed: () => G.st.crit >= 0.6 && G.st.critDmg >= 4 };
CLS_ORDER.chrono = { skills: ['stopfield', 'stillness', 'stasisM', 'freezeT', 'timebolt', 'quicken', 'accelM', 'timerush', 'riftgate', 'gravity', 'riftM', 'blackhole'], support: ['stillness', 'quicken', 'gravity', 'aegis', 'breath', 'daunt', 'stride', 'slowfield'], saint: ['timeprison', 'timebeam', 'slowfield'] };

function chIs() { return heroClass() === 'chrono'; }
function chSwap(obj, key, mine) {
  const d = Object.getOwnPropertyDescriptor(obj, key), prev = d && d.get ? d.get : () => d.value;
  Object.defineProperty(obj, key, { get: () => chIs() ? mine : prev(), enumerable: true, configurable: true });
}
chSwap(SKILLS.basic, 'icon', 'icon_chrono_basic.webp');
chSwap(SKILLS.basic, 'desc', `朝最近的敵人射出一顆時光彈，一次只打 1 個目標（每抽到一張「攻擊目標」多打 1 個，沒有上限），射程 ${CH_RANGE}，傷害 ${CH_BASIC}，冷卻 ${BASE_CD.basic} 秒`);
for (const id of ['breath', 'daunt', 'stride', 'aegis']) chSwap(SKILLS[id], 'school', '時空法師');
chSwap(SKILLS.aegis, 'name', '時之障壁'); chSwap(SKILLS.aegis, 'icon', 'icon_sup_chrono.webp');
chSwap(SKILLS.aegis, 'desc', `每 ${BASE_CD.aegis} 秒在身上凝出一層 ${AEGIS_BASE} 點的時之障壁（臨時護盾，先扣這一層，不會疊加）`);
chSwap(PASSIVES.edge, 'name', '時術修練');
chSwap(PASSIVES.thirst, 'name', '汲時');

Object.assign(ULTS, {
  stopfield: { name: '雙重時停', desc: '每次同時放出兩個時停場，落在不同的敵群', icon: 'ult_chrono_1.webp' },
  stillness: { name: '碎時', desc: '凝滯讓敵人定身的瞬間，受到時停場 6 倍的傷害', icon: 'ult_chrono_2.webp' },
  stasisM: { name: '延滯', desc: '離開時停場的敵人，緩速效果多留 2 秒', icon: 'ult_chrono_3.webp' },
  timebolt: { name: '殘響', desc: '時光彈命中後 1 秒，在原地再爆一次，傷害為 50%', icon: 'ult_chrono_4.webp' },
  quicken: { name: '超頻', desc: '每施放 15 次技能，下一個技能不進入冷卻', icon: 'ult_chrono_5.webp' },
  accelM: { name: '彈幕', desc: '同時射出的 4 發變成 8 發，向整個圓周散開', icon: 'ult_chrono_6.webp' },
  riftgate: { name: '雙生裂隙', desc: '每第 3 次改成同時開啟兩道裂隙', icon: 'ult_chrono_7.webp' },
  gravity: { name: '重壓', desc: '被牽引中的敵人緩速 40%', icon: 'ult_chrono_8.webp' },
  riftM: { name: '坍縮', desc: '第二次爆發的傷害從 40% 提高到 100%', icon: 'ult_chrono_9.webp' },
});
chSwap(ULTS.basic, 'name', '回溯'); chSwap(ULTS.basic, 'desc', '每第 4 發普攻打中敵人後，0.5 秒後在同一個位置再打一次'); chSwap(ULTS.basic, 'icon', 'ult_chrono_0.webp');
ULT_EVERY.riftgate = 3; ULT_EVERY.quicken = 15;

// ---------- 小工具 ----------
function chExtra(id) {
  const b = SKILL_BRANCH[id]; let v = 0;
  if (b && tl(b, 'bmastery')) v += 0.015 * tl(b, 'bmastery') * Math.min(4, CLS_ORDER.chrono.skills.filter(k => SKILL_BRANCH[k] === b && G.skills[k]).length);
  if (id === 'timeprison') v += 0.10 * tl('stasis3', 'sig');
  if (id === 'timebeam') v += 0.10 * tl('accel3', 'sig');
  return v;
}
function chVuln(e, v, t) { if (!e.dead && v > 0) { e.vuln = Math.max(e.vulnT > 0 && e.vuln ? e.vuln : 0, v); e.vulnT = Math.max(e.vulnT || 0, t || 3); } }
function chSlow(e, k, t) { e.slowK = Math.min(e.slowK && e.slowT > 0 ? e.slowK : 1, k); e.slowT = Math.max(e.slowT || 0, t); }
// 每放一次技能：超頻（每 15 次，下一個技能不進入冷卻）。回傳這次要不要免冷卻。
function chCast() {
  if (G.chFree) { G.chFree = false; return true; }
  if (hasUlt('quicken') && ultTick('quicken')) G.chFree = true;
  return false;
}
function chField(e, s) {
  const st = G.st, r = CH_FIELD_R * st.area * (1 + s.b.area) * (1 + 0.06 * tl('stasis', 'expand'));
  const dur = CH_FIELD_TIME + (G.skills.stasisM ? (1 + G.skills.stasisM.b.dur) * (1 + talentEff('stasisM')) : 0) + s.b.dur;
  const f = { x: e.x, y: e.y, r, t: 0, dur, tick: 0.5, stilled: false, hits: 0 };
  G.chfields.push(f);
  if (G.skills.freezeT) for (const o of G.enemies) if (!o.dead && Math.hypot(o.x - f.x, o.y - f.y) <= r + o.r) stunEnemy(o, (2 + G.skills.freezeT.b.dur) * (1 + talentEff('freezeT')));
  addRing(f.x, f.y, 10, r, 0.4, '#bfe4ff', 6);
}
function chRift(e) {
  const S = G.skills, s = S.riftgate, st = G.st, bh = S.blackhole ? 1 + (0.5 + S.blackhole.b.area) * (1 + talentEff('blackhole')) : 1;
  G.chrifts.push({ x: e.x, y: e.y, t: 0, delay: 1.5, r: CH_RIFT_R * st.area * (1 + s.b.area) * (1 + 0.06 * tl('rift', 'expand')) * (1 + 0.05 * tl('rift2', 'sig')) * bh, pull: CH_PULL_R * (1 + (S.gravity ? S.gravity.b.area : 0)) * (1 + (S.gravity ? talentEff('gravity') : 0)) * st.area * bh });
}
function chBurst(x, y, r, base) {
  let n = 0;
  for (const o of G.enemies) {
    if (o.dead || o.under || Math.hypot(o.x - x, o.y - y) > r + o.r) continue;
    hitEnemy(o, base, 'riftgate', false, chExtra('riftgate')); n++;
    chVuln(o, 0.03 * tl('rift', 'specB2'));
  }
  addRing(x, y - 8, r * 0.2, r, 0.35, '#9a6cff', 8); addParts(x, y - 10, 14, '#d6c2ff', 300, 0.4, 5); shake(4); SFX.play('riftboom');
  G.chbooms.push({ x, y, r, t: 0 });
  return n;
}

CLS_HOOK.chrono = {
  start() {
    G.chorbs = []; G.chfields = []; G.chrifts = []; G.chbooms = []; G.chdelay = []; G.chprisons = []; G.chbeam = null; G.chsf = null;
    G.chSlowT = 2; G.chKills = 0; G.chRushT = 0; G.chFree = false; G.chPulse = 0;
    for (const [br, id] of [['stasis', 'stopfield'], ['accel', 'timebolt'], ['rift', 'riftgate']]) {
      if (tl(br, 'headstart') >= 1 && !G.skills[id]) {
        const w = G.skills[id] = mkSkill(); G.branchGot[br] = true;
        if (tl(br, 'headstart') >= 2) { w.level = 2; w.b.dmg = 0.2; w.picks.dmg = 0.2; }
      }
    }
  },
  // 數值：和法師一樣，傷害吃魔法傷害、冷卻吃吟唱速度；拿掉劍士的固定傷害加成。
  stats(st) {
    const P = G.P, a = P.attrs, j = P.job, flat = j >= 2 ? 0.20 : j ? 0.15 : 0.10, gs = k => G.gear.stats[k] || 0, S = G.skills;
    const dmg = 0.02 * (tl('stasis', 'specB') + tl('rift', 'specA')) + advSum('rift', 'stat', ADV_STAT.rift[1], ADV_STAT.rift[2]) + 0.015 * tl('rift3', 'extra') * ownedIn('主動') - flat;
    st.magic += dmg + itemValue('sword');
    st.phys = st.magic;
    st.atkSpeed = Math.min(2, st.atkSpeed - a.agility * 0.01 - gs('atkSpeed') + a.intelligence * 0.01 + gs('cast') + CH_CAST + 0.02 * (tl('accel', 'specA') + tl('rift', 'specB'))
      + (S.quicken ? (0.15 + S.quicken.b.aspd) * (1 + talentEff('quicken')) : 0) + (G.chRushT > 0 ? 0.5 : 0));
    st.crit = Math.min(0.6, st.crit + advSum('accel', 'stat', ADV_STAT.accel[1], ADV_STAT.accel[2]) + 0.03 * passive('timeheart') + (P.focus ? 0.08 * tl('stasis', 'affinity') : 0));
    st.critDmg = Math.min(4, st.critDmg + 0.06 * tl('accel2', 'sig') + 0.08 * tl('accel3', 'extra') + 0.10 * passive('timeheart'));
    st.maxHp *= 1 + advSum('stasis', 'stat', ADV_STAT.stasis[1], ADV_STAT.stasis[2]);
    st.mdef += 2 * tl('stasis', 'specA');
    st.def += Math.round(a.spirit * 0.5) + 3 * tl('stasis2', 'sig');
    st.area *= 1 + CH_AREA[Math.min(2, j)];
    const sp = CLASS_DEF.chrono.speed;
    st.speed = st.speed * sp / 200 + sp * (0.015 * tl('accel', 'specB') + (P.moving ? 0.03 * tl('rift', 'affinity') : 0));
  },
  hitMult() { return 0; },
  kill(e) {
    const S = G.skills, lv = tl('accel', 'affinity');
    if (lv && ++G.chKills >= 20) { G.chKills = 0; const v = G.st.maxHp * 0.02 * lv; G.P.hp = Math.min(G.st.maxHp, G.P.hp + v); G.nums.push({ x: G.P.x, y: G.P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); }
    if (S.timerush && ++G.chRushN >= 20) { G.chRushN = 0; const was = G.chRushT > 0; G.chRushT = 5 + S.timerush.b.dur; if (!was) recalc(); }
  },
  skills(dt) {
    const P = G.P, S = G.skills, st = G.st;
    let s, e;
    if (G.chRushN === undefined) G.chRushN = 0;
    // 普攻：時光彈
    s = S.basic;
    if (s.cd <= 0) {
      const range = CH_RANGE * (1 + s.b.area);
      if ((e = nearest(range))) {
        const list = G.enemies.filter(o => !o.dead && !o.under && Math.hypot(o.x - P.x, o.y - P.y) - o.r <= range).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y)).slice(0, basicTargets());
        const echo = s.ult && ultTick('basic');
        for (const o of list) { const ang = Math.atan2(o.y - P.y, o.x - P.x); G.chorbs.push({ x: P.x + Math.cos(ang) * 14, y: P.y + Math.sin(ang) * 14, ang, v: 620, w: 9, left: range, id: 'basic', base: CH_BASIC, hit: new Set(), pierce: 0, echo }); }
        SFX.play('timebolt'); s.cd = cooldown('basic'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
      }
    }
    // 時停場
    if ((s = S.stopfield) && s.cd <= 0 && (e = rgDensest(420, CH_FIELD_R))) {
      chField(e, s);
      if (hasUlt('stopfield') || Math.random() < 0.08 * tl('stasis', 'specA2')) { const o = G.enemies.filter(x => !x.dead && !x.under && Math.hypot(x.x - e.x, x.y - e.y) > 220 && Math.hypot(x.x - P.x, x.y - P.y) < 460)[0]; if (o) chField(o, s); }
      SFX.play('timestop'); s.cd = chCast() ? 0.2 : cooldown('stopfield'); P.atkT = 0;
    }
    // 時光彈
    if ((s = S.timebolt) && s.cd <= 0) {
      const range = CH_BOLT_RANGE * (1 + 0.10 * tl('accel', 'expand'));
      if ((e = nearest(range))) {
        s.n++;
        const burst = S.accelM && s.n % 10 === 0, ang0 = Math.atan2(e.y - P.y, e.x - P.x);
        const angs = burst ? (hasUlt('accelM') ? Array.from({ length: 8 + S.accelM.b.count }, (_, i) => ang0 + i / (8 + S.accelM.b.count) * Math.PI * 2) : Array.from({ length: 4 + S.accelM.b.count }, (_, i) => ang0 + (i - (3 + S.accelM.b.count) / 2) * 0.16)) : [ang0];
        if (Math.random() < 0.08 * tl('accel', 'specA2')) angs.push(ang0 + 0.12);
        for (const a of angs) G.chorbs.push({ x: P.x + Math.cos(a) * 14, y: P.y + Math.sin(a) * 14, ang: a, v: 720, w: 10, left: range * 1.1, id: 'timebolt', base: BASE_DMG.timebolt * (burst ? 1 + talentEff('accelM') : 1), hit: new Set(), pierce: s.b.pierce, big: true });
        SFX.play('timebolt'); s.cd = chCast() ? 0.05 : cooldown('timebolt'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
      }
    }
    // 時空裂隙
    if ((s = S.riftgate) && s.cd <= 0 && (e = rgDensest(440, CH_RIFT_R))) {
      chRift(e);
      const twin = hasUlt('riftgate') && ultTick('riftgate');
      if (twin || Math.random() < 0.08 * tl('rift', 'specA2')) { const o = G.enemies.filter(x => !x.dead && !x.under && Math.hypot(x.x - e.x, x.y - e.y) > 240 && Math.hypot(x.x - P.x, x.y - P.y) < 460)[0]; if (o) chRift(o); }
      SFX.play('rift'); s.cd = chCast() ? 0.2 : cooldown('riftgate'); P.atkT = 0;
    }
    // ---- 刻時者專屬 ----
    if ((s = S.timeprison) && s.cd <= 0) {
      const near = G.enemies.filter(o => !o.dead && !o.under && Math.hypot(o.x - P.x, o.y - P.y) <= 260).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y)).slice(0, hitShown('timeprison'));
      if (near.length) { for (const o of near) { stunEnemy(o, 1.5); G.chprisons.push({ e: o, t: 0 }); } SFX.play('timestop'); s.cd = cooldown('timeprison'); }
    }
    if ((s = S.timebeam) && s.cd <= 0 && (e = nearest(380))) {
      G.chbeam = { ang: Math.atan2(e.y - P.y, e.x - P.x), t: 0, dur: 2 + s.b.dur, tick: 0 };
      SFX.play('beam'); s.cd = cooldown('timebeam');
    }
    if ((s = S.slowfield) && s.cd <= 0 && nearest(CH_SF_R)) {
      G.chsf = { t: 0, dur: CH_SF_TIME + s.b.dur + 0.6 * tl('rift3', 'sig'), r: CH_SF_R * st.area * (1 + s.b.area), vuln: CH_SF_VULN + s.b.vuln };
      SFX.play('timestop'); s.cd = cooldown('slowfield'); addRing(P.x, P.y, 20, G.chsf.r, 0.5, '#bfe4ff', 6, true);
    }
    // ---- 通用輔助技 ----
    if ((s = S.aegis)) {
      s.cd -= dt;
      const v = AEGIS_BASE + s.b.shield;
      if (s.cd <= 0 && P.extraShield < v) { P.extraShield = v; s.cd = cooldown('aegis'); SFX.play('holy'); addRing(P.x, P.y, 14, 64, 0.45, '#9fd4ff', 7, true); addParts(P.x, P.y - 20, 10, '#e2f2ff', 180, 0.5, 4); }
    }
    if ((s = S.breath)) {
      s.cd -= dt;
      if (s.cd <= 0 && P.hp < st.maxHp * 0.92) {
        const v = st.maxHp * (BREATH_BASE + s.b.heal); P.hp = Math.min(st.maxHp, P.hp + v); s.cd = cooldown('breath'); SFX.play('heal');
        G.nums.push({ x: P.x, y: P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); addRing(P.x, P.y, 10, 50, 0.5, '#8fe08a', 6, true); addParts(P.x, P.y - 10, 12, '#b8f2a8', 140, 0.7, 4);
      }
    }
    if ((s = S.daunt)) {
      s.cd -= dt;
      if (s.cd <= 0) {
        const r = 160 * st.area * (1 + s.b.area); let any = false;
        for (const o of G.enemies) { if (o.dead || Math.hypot(o.x - P.x, o.y - P.y) > r + o.r) continue; stunEnemy(o, DAUNT_STUN); o.vuln = Math.max(o.vulnT > 0 && o.vuln ? o.vuln : 0, DAUNT_VULN + s.b.vuln); o.vulnT = 4; any = true; }
        if (any) { s.cd = cooldown('daunt'); SFX.play('roar'); addRing(P.x, P.y, 20, r, 0.4, '#e0503a', 8); addRing(P.x, P.y, 10, r * 0.7, 0.5, 'rgba(255,220,120,.8)', 4); shake(3); }
      }
    }
    if ((s = S.stride)) {
      s.cd -= dt;
      if (s.cd <= 0 && P.moving) { G.buffs.gale = Math.max(G.buffs.gale, 3 + s.b.dur); s.cd = cooldown('stride'); SFX.play('dash'); addParts(P.x, P.y, 10, '#a8f0e0', 220, 0.4, 4); recalc(); }
    }
  },
  tick(dt) {
    const P = G.P, S = G.skills, st = G.st;
    // 職業特性：定時緩速（時空導師起改成定身）
    if ((G.chSlowT -= dt) <= 0) {
      const r = CH_SLOW_R * st.area; let any = false;
      for (const o of G.enemies) { if (o.dead || o.under || Math.hypot(o.x - P.x, o.y - P.y) > r + o.r) continue; chSlow(o, 0.6, 2); if (P.job >= 1) stunEnemy(o, CH_STUN[Math.min(2, P.job)]); any = true; }
      G.chSlowT = any ? CH_SLOW_CD : 0.5;
      if (any) { G.chPulse = 0.5; addRing(P.x, P.y, 20, r, 0.5, '#bfe4ff', 5, true); G.nums.push({ x: P.x, y: P.y - 70, text: P.job >= 1 ? '時停' : '時緩', color: '#bfe4ff', t: 0, loot: true }); }   // 頭上跳字，和普攻終極技「回溯」分得出來
    }
    if (G.chPulse > 0) G.chPulse -= dt;
    if (G.chRushT > 0 && (G.chRushT -= dt) <= 0) recalc();
    // 時光彈、普攻
    for (const a of G.chorbs) {
      const step = a.v * dt;
      a.x += Math.cos(a.ang) * step; a.y += Math.sin(a.ang) * step; a.left -= step;
      for (const e of G.enemies) {
        if (e.dead || e.under || a.hit.has(e)) continue;
        if (Math.hypot(e.x - a.x, e.y - a.y) > a.w + e.r + 4) continue;
        a.hit.add(e);
        const extra = a.id === 'timebolt' ? chExtra('timebolt') : 0;
        hitEnemy(e, a.base, a.id, false, extra);
        if (a.id === 'timebolt') {
          chVuln(e, 0.03 * tl('accel', 'specB2'));
          if (S.timebolt && tl('accel', 'haste')) S.timebolt.cd = Math.max(0, S.timebolt.cd - 0.02 * tl('accel', 'haste'));
          if (hasUlt('timebolt')) G.chdelay.push({ t: 1, x: e.x, y: e.y, kind: 'echo' });
        }
        if (a.echo) G.chdelay.push({ t: 0.5, x: e.x, y: e.y, kind: 'basic' });
        if (a.pierce <= 0) { a.left = 0; break; }
        a.pierce--;
      }
    }
    G.chorbs = G.chorbs.filter(a => a.left > 0);
    for (const d of G.chdelay) {
      d.t -= dt; if (d.t > 0 || d.done) continue; d.done = true;
      if (d.kind === 'echo') { const r = 50 * ultA('timebolt'); for (const o of G.enemies) if (!o.dead && !o.under && Math.hypot(o.x - d.x, o.y - d.y) <= r + o.r) hitEnemy(o, BASE_DMG.timebolt * 0.5, 'timebolt', false, chExtra('timebolt')); addRing(d.x, d.y - 10, 6, r, 0.25, '#ffe08a', 4); }
      else if (d.kind === 'basic') { const o = G.enemies.find(x => !x.dead && !x.under && Math.hypot(x.x - d.x, x.y - d.y) <= 40 + x.r); if (o) { hitEnemy(o, CH_BASIC, 'basic'); addRing(o.x, o.y - 14, 4, 28, 0.25, '#bfe4ff', 4); } }
      else if (d.kind === 'rift2') chBurst(d.x, d.y, d.r, d.base);
    }
    G.chdelay = G.chdelay.filter(d => !d.done);
    // 時停場
    const sl = S.stillness, keep = hasUlt('stasisM') ? 2 : 0.3;
    for (const f of G.chfields) {
      f.t += dt; f.tick -= dt;
      const hit = f.tick <= 0; if (hit) f.tick += 0.5;
      let n = 0;
      for (const o of G.enemies) {
        if (o.dead || o.under || Math.hypot(o.x - f.x, o.y - f.y) > f.r + o.r) continue;
        chSlow(o, 0.5, keep); n++;
        chVuln(o, 0.03 * tl('stasis', 'specB2'), 3);   // 說明寫易傷 3 秒
        if (hit && S.stopfield) hitEnemy(o, BASE_DMG.stopfield, 'stopfield', false, chExtra('stopfield'));
      }
      if (hit && S.stopfield && tl('stasis', 'haste')) S.stopfield.cd = Math.max(0, S.stopfield.cd - 0.01 * tl('stasis', 'haste') * Math.min(10, n));
      if (sl && !f.stilled && f.t >= f.dur - 0.8 - sl.b.dur) {
        f.stilled = true;
        for (const o of G.enemies) if (!o.dead && Math.hypot(o.x - f.x, o.y - f.y) <= f.r + o.r) { stunEnemy(o, (0.8 + sl.b.dur) * (1 + talentEff('stillness'))); if (hasUlt('stillness')) hitEnemy(o, BASE_DMG.stopfield * 6 * ultA('stillness'), 'stopfield', false, chExtra('stopfield')); }
        addRing(f.x, f.y, 10, f.r, 0.3, '#ffffff', 5);
      }
    }
    G.chfields = G.chfields.filter(f => f.t < f.dur);
    // 裂隙：爆發前牽引，時間到爆發
    const gv = S.gravity;
    for (const r of G.chrifts) {
      r.t += dt;
      if (gv && r.t < r.delay) for (const o of G.enemies) {
        if (o.dead || o.under || o.rank) continue;
        const dx = r.x - o.x, dy = r.y - o.y, d = Math.hypot(dx, dy);
        if (d > r.pull + o.r || d < 6) continue;
        const k = Math.min(d, 150 * (1 + gv.b.area) * (1 + talentEff('gravity')) * dt); o.x += dx / d * k; o.y += dy / d * k;
        if (hasUlt('gravity')) chSlow(o, 0.6, 0.3);
        if (S.blackhole) chVuln(o, 0.20, 1);
      }
      if (!r.done && r.t >= r.delay) {
        r.done = true;
        const n = chBurst(r.x, r.y, r.r, BASE_DMG.riftgate);
        if (S.riftgate && tl('rift', 'haste')) S.riftgate.cd *= 1 - 0.01 * tl('rift', 'haste') * Math.min(10, n);
        if (S.riftM) G.chdelay.push({ t: 2, kind: 'rift2', x: r.x, y: r.y, r: r.r, base: BASE_DMG.riftgate * (hasUlt('riftM') ? 1 : 0.4) * (1 + S.riftM.b.dmg) * (1 + talentEff('riftM')) });
      }
    }
    G.chrifts = G.chrifts.filter(r => !r.done);
    // 時之牢：定身結束時受傷
    for (const p of G.chprisons) { p.t += dt; if (!p.done && p.t >= 1.5) { p.done = true; if (!p.e.dead) { hitEnemy(p.e, BASE_DMG.timeprison, 'timeprison', false, chExtra('timeprison')); addRing(p.e.x, p.e.y - 14, 6, 40, 0.3, '#ffe08a', 5); } } }
    G.chprisons = G.chprisons.filter(p => !p.done);
    // 時光洪流
    const b = G.chbeam;
    if (b) {
      b.t += dt; b.tick -= dt;
      const e = nearest(420);
      if (e) { const want = Math.atan2(e.y - P.y, e.x - P.x); let d = want - b.ang; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; b.ang += Math.max(-1.4 * dt, Math.min(1.4 * dt, d)); }
      if (b.tick <= 0) {
        b.tick += 0.2;
        const c = Math.cos(b.ang), s2 = Math.sin(b.ang);
        for (const o of G.enemies) { if (o.dead || o.under) continue; const dx = o.x - P.x, dy = o.y - P.y, al = dx * c + dy * s2, side = Math.abs(-dx * s2 + dy * c); if (al > -o.r && al < 420 + o.r && side < 17 * st.area + o.r) hitEnemy(o, BASE_DMG.timebeam, 'timebeam', false, chExtra('timebeam')); }
      }
      if (b.t >= b.dur) G.chbeam = null;
    }
    // 時緩領域
    const z = G.chsf;
    if (z) {
      z.t += dt;
      for (const o of G.enemies) if (!o.dead && Math.hypot(o.x - P.x, o.y - P.y) <= z.r + o.r) { chSlow(o, CH_SF_SLOW, 0.3); chVuln(o, z.vuln, 0.3); }
      if (z.t >= z.dur) G.chsf = null;
    }
    for (const bm of G.chbooms) bm.t += dt;
    G.chbooms = G.chbooms.filter(bm => bm.t < 0.35);
  },
  draw() {
    const P = G.P, now = G.t;
    const fi = img('fx_chrono_0.webp'), ri = img('fx_chrono_2.webp'), oi = img('fx_chrono_1.webp');
    const ringAt = (x, y, r, k, rot, slot, frame) => {
      if (ctx.skillFrame) {
        ctx.save(); ctx.globalAlpha = k;
        ctx.skillFrame(fi.file, slot, x, y, r * 2.45, frame);
        ctx.restore(); return;
      }
      ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.72); ctx.globalAlpha = k;
      if (ready(fi)) { ctx.rotate(rot); ctx.drawImage(fi, -r, -r, r * 2, r * 2); }
      else { ctx.strokeStyle = 'rgba(150,200,255,.9)'; ctx.fillStyle = 'rgba(150,200,255,.15)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    };
    if (G.chsf) { const z = G.chsf; ringAt(P.x, P.y, z.r, 0.5 * Math.min(1, z.t / 0.3) * Math.min(1, (z.dur - z.t) / 0.4), now * 0.3, 16); }
    if (G.chPulse > 0) ringAt(P.x, P.y, CH_SLOW_R * G.st.area, 0.35 * G.chPulse / 0.5, -now, 1, 6);
    for (const f of G.chfields) ringAt(f.x, f.y, f.r, 0.6 * Math.min(1, f.t / 0.2) * Math.min(1, (f.dur - f.t) / 0.4), -now * 0.6, G.skills.freezeT && f.t < 0.5 ? 10 : G.skills.stillness && f.dur - f.t < 0.8 ? 2 : 1, Math.min(11, Math.floor(12 * f.t / f.dur)));
    for (const r of G.chrifts) {
      const k = Math.min(1, r.t / 0.3), sz = r.r * (0.5 + 0.5 * k);
      ctx.save(); ctx.translate(r.x, r.y - 10); ctx.scale(1, 0.75); ctx.rotate(now * 4); ctx.globalAlpha = 0.85;
      if (ctx.skillFrame) { ctx.rotate(-now * 4); ctx.skillFrame(ri.file, G.skills.blackhole ? 12 : 7, 0, 0, sz * 2.25); }
      else if (ready(ri)) ctx.drawImage(ri, -sz, -sz, sz * 2, sz * 2);
      else { ctx.fillStyle = 'rgba(60,20,110,.6)'; ctx.beginPath(); ctx.arc(0, 0, sz * 0.6, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    for (const bm of G.chbooms) { const k = bm.t / 0.35; ctx.save(); ctx.globalAlpha = 1 - k; ctx.fillStyle = 'rgba(170,120,255,.5)'; ctx.beginPath(); ctx.ellipse(bm.x, bm.y - 8, bm.r * (0.6 + 0.5 * k), bm.r * 0.7 * (0.6 + 0.5 * k), 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    for (const p of G.chprisons) { const e = p.e; if (e.dead) continue;
      if (ctx.skillFrame) { ctx.skillFrame(fi.file, 14, e.x, e.y - e.h * 0.5, e.h * 1.65, Math.min(11, Math.floor(p.t * 8))); continue; }
      ctx.save(); ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 3; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.ellipse(e.x, e.y - e.h * 0.5, e.r + 10, e.h * 0.6 + 6, 0, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(e.x, e.y - e.h * 0.5); ctx.lineTo(e.x + Math.cos(now * 6) * (e.r + 4), e.y - e.h * 0.5 + Math.sin(now * 6) * (e.r + 4)); ctx.stroke(); ctx.restore(); }
    if (G.chbeam) {
      const b = G.chbeam, k = Math.min(1, b.t / 0.15) * Math.min(1, (b.dur - b.t) / 0.2);
      ctx.save(); ctx.translate(P.x, P.y - 20); ctx.rotate(b.ang); ctx.globalAlpha = k; ctx.lineCap = 'round';
      if (ctx.skillFrame) { ctx.scale(1, 0.23); ctx.skillFrame(oi.file, 15, 215, 0, 466); }
      else for (const [w, c] of [[26, 'rgba(255,214,110,.45)'], [14, '#ffe08a'], [5, '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(420, 0); ctx.stroke(); }
      ctx.restore();
    }
    for (const a of G.chorbs) {
      ctx.save(); ctx.translate(a.x, a.y - 18); ctx.rotate(a.ang);
      const sz = a.big ? 34 : 28;
      if (ctx.skillFrame) ctx.skillFrame(oi.file, a.big ? 4 : jobTier() ? 13 : 0, 0, 0, sz * 1.62);
      else if (ready(oi)) ctx.drawImage(oi, -sz / 2, -sz / 2, sz, sz);
      else { ctx.fillStyle = '#ffd86a'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, sz * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
  },
};
['fx_chrono_0.webp', 'fx_chrono_1.webp', 'fx_chrono_2.webp', 'icon_chrono_basic.webp'].forEach(img);
for (const id of CLS_ORDER.chrono.skills.concat(CLS_ORDER.chrono.saint)) img(SKILLS[id].icon);
