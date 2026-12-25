'use strict';
// 武鬥家（2026-12-02）：第十個職業。拳套貼身連打的近戰，三個流派：連拳流、氣功流、震腳流；二轉武道宗師、三轉裂空拳聖。
// 這個檔要在 game.js 之後載入。文字的來源是 docs/職業文字草稿.md。
// 職業特性：技能範圍縮小（×0.85），換取攻擊速度 +25%；擊殺回復少量生命。
// 武道宗師：連續擊殺累積鬥氣，滿了就放出一次範圍衝擊波。裂空拳聖：鬥氣累積更快、攻擊速度與範圍 +10%、終極技觸發加快 10%。

Object.assign(BASE_CD, cdAdj({ combo: 0.35, qiball: 1.4, stomp: 2.8, starfist: 6, qisea: 8, qiaura: 16 }, 0.6));   // 0.6 = 武僧普攻冷卻 MK_BASIC_CD（技能冷卻不能比普攻快）
// 2026-12-02 機器人第一輪：34/48（劍士 35/48），第 6 關只有 2/8、三轉技能幾乎沒傷害 → 流星拳 6→9、氣海 7→9。
// 第二輪：36/48（第 6 關 4/8），和劍士（35/48）相當，定案。
// 2026-12-24 各流派模擬：連拳流三轉輸出墊底 → 連環拳 5→10、流星拳 9→18。
Object.assign(BASE_DMG, { combo: 10, qiball: 14, stomp: 18, starfist: 18, qisea: 9 });
const MK_BASIC = 7, MK_RANGE = 75, MK_BASIC_CD = 0.6, MK_COMBO_R = 80, MK_QI_RANGE = 400, MK_STOMP_R = 120, MK_STOMP_ZONE = 4;
const MK_AREA = [0.85, 0.81, 0.85], MK_ASPD = 0.25, MK_HEAL = 0.004, MK_QI_FULL = 30, MK_WAVE = 20, MK_WAVE_R = 170;
const MK_AURA_TIME = 5, MK_AURA_R = 200;

Object.assign(SKILLS, {
  // ---- 連拳流 ----
  combo: { name: '連環拳', school: '連拳流', role: '主攻', icon: 'icon_monk_s00.webp', desc: `對身前小範圍（半徑 ${MK_COMBO_R}）快速出拳，傷害 ${BASE_DMG.combo}，冷卻 ${BASE_CD.combo} 秒`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, crit: 0.05 } },
  inch: { name: '寸勁', school: '連拳流', role: '輔助', needs: 'combo', icon: 'icon_monk_s01.webp', desc: '每第 5 拳造成 2 倍傷害並擊退', ups: { dmg: 0.15, knock: 0.2 } },
  comboM: { name: '連拳精通', school: '連拳流', role: '強化', needs: 'combo', icon: 'icon_monk_s02.webp', desc: '攻擊速度 +15%', ups: { aspd: 0.03 } },
  hundred: { name: '百裂', school: '連拳流', role: '奧義', needs: 'combo', icon: 'icon_monk_s03.webp', desc: '每 8 秒進入 2 秒的爆發狀態，期間攻擊速度 +100%', ups: { dur: 0.3 } },
  // ---- 氣功流 ----
  qiball: { name: '氣功彈', school: '氣功流', role: '主攻', icon: 'icon_monk_s10.webp', desc: `朝最近的敵人發射氣彈，可穿透 2 個敵人，射程 ${MK_QI_RANGE}，傷害 ${BASE_DMG.qiball}，冷卻 ${BASE_CD.qiball} 秒`, ups: { dmg: 0.2, cdr: 0.05, range: 0.1, crit: 0.05 } },
  gather: { name: '聚氣', school: '氣功流', role: '輔助', needs: 'qiball', icon: 'icon_monk_s11.webp', desc: '每擊殺 12 個敵人，下一發氣功彈變成穿透所有敵人的大型氣彈（傷害 2 倍）', ups: { dmg: 0.2 } },
  qiM: { name: '氣功精通', school: '氣功流', role: '強化', needs: 'qiball', icon: 'icon_monk_s12.webp', desc: '氣功彈命中後小範圍爆炸，半徑 50，傷害為本體的 40%', ups: { dmg: 0.1, area: 0.1 } },
  qicannon: { name: '氣功砲', school: '氣功流', role: '奧義', needs: 'qiball', icon: 'icon_monk_s13.webp', desc: '每第 4 發氣功彈變成貫穿到底的光束，傷害 3 倍', ups: { dmg: 0.2 } },
  // ---- 震腳流 ----
  stomp: { name: '震腳', school: '震腳流', role: '主攻', icon: 'icon_monk_s20.webp', desc: `以自己為中心環形震擊並擊退，半徑 ${MK_STOMP_R}，傷害 ${BASE_DMG.stomp}，冷卻 ${BASE_CD.stomp} 秒`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, crit: 0.05 } },
  vajra: { name: '金剛', school: '震腳流', role: '輔助', needs: 'stomp', icon: 'icon_monk_s21.webp', desc: '震腳後 2 秒內防禦 +15', ups: { dur: 0.3 } },
  stompM: { name: '震腳精通', school: '震腳流', role: '強化', needs: 'stomp', icon: 'icon_monk_s22.webp', desc: `震腳後留下持續 2 秒的震波區域，區域內每 0.5 秒 ${MK_STOMP_ZONE} 傷害`, ups: { dmg: 0.2 } },
  rumble: { name: '撼地', school: '震腳流', role: '奧義', needs: 'stomp', icon: 'icon_monk_s23.webp', desc: '震腳的範圍 +50%，命中的敵人易傷 20%，持續 3 秒', ups: { dmg: 0.1 } },
  // ---- 裂空拳聖（三轉）專屬 ----
  starfist: { name: '流星拳', school: '天拳流', role: '主攻', job3: true, icon: 'icon_monk_t3a.webp', desc: `每 ${BASE_CD.starfist} 秒衝向最近的敵人（衝刺中不會受傷），沿途打出一串拳影，路上的敵人每 0.1 秒受到 ${BASE_DMG.starfist} 傷害`, ups: { dmg: 0.2, cdr: 0.05, range: 0.1 } },
  qisea: { name: '氣海', school: '天勁流', role: '主攻', job3: true, icon: 'icon_monk_t3b.webp', desc: `每 ${BASE_CD.qisea} 秒放出一顆緩慢前進的巨大氣團（半徑 70），經過的敵人每 0.3 秒受到 ${BASE_DMG.qisea} 傷害`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 } },
  qiaura: { name: '鬥氣圈', school: '天剛流', role: '輔助', job3: true, icon: 'icon_monk_t3c.webp', desc: `每 ${BASE_CD.qiaura} 秒展開跟著自己的氣場 ${MK_AURA_TIME} 秒（半徑 ${MK_AURA_R}）：裡面的敵人緩速 30%，自己的攻擊速度 +15%`, ups: { cdr: 0.06, area: 0.1, dur: 0.5 } },
});
PASSIVES.fistheart = { name: '拳心', tag: '裂空拳聖被動', job3: true, cls: 'monk', icon: 'icon_passive_monk.webp', desc: '爆擊率 +3%、爆擊傷害 +10%', unit: v => `爆擊率 +${pct(0.03 * v)}、爆擊傷害 +${pct(0.10 * v)}`, maxed: () => G.st.crit >= 0.6 && G.st.critDmg >= 4 };
CLS_ORDER.monk = { skills: ['combo', 'inch', 'comboM', 'hundred', 'qiball', 'gather', 'qiM', 'qicannon', 'stomp', 'vajra', 'stompM', 'rumble'], support: ['inch', 'gather', 'vajra', 'aegis', 'breath', 'daunt', 'stride', 'qiaura'], saint: ['starfist', 'qisea', 'qiaura'] };

function mkIs() { return heroClass() === 'monk'; }
function mkSwap(obj, key, mine) {
  const d = Object.getOwnPropertyDescriptor(obj, key), prev = d && d.get ? d.get : () => d.value;
  Object.defineProperty(obj, key, { get: () => mkIs() ? mine : prev(), enumerable: true, configurable: true });
}
mkSwap(BASE_CD, 'basic', MK_BASIC_CD);   // 拳頭比武器快：普攻的冷卻短
mkSwap(SKILLS.basic, 'icon', 'icon_monk_basic.webp');
mkSwap(SKILLS.basic, 'desc', `用拳頭打身前的敵人，一次只打 1 個目標（每抽到一張「攻擊目標」多打 1 個，沒有上限），傷害 ${MK_BASIC}，冷卻 ${MK_BASIC_CD} 秒`);
for (const id of ['breath', 'daunt', 'stride', 'aegis']) mkSwap(SKILLS[id], 'school', '武鬥家');
mkSwap(SKILLS.aegis, 'name', '金鐘罩'); mkSwap(SKILLS.aegis, 'icon', 'icon_sup_monk.webp');
mkSwap(SKILLS.aegis, 'desc', `每 ${BASE_CD.aegis} 秒在身上凝出一層 ${AEGIS_BASE} 點的真氣（臨時護盾，先扣這一層，不會疊加）`);
mkSwap(PASSIVES.edge, 'name', '拳術修練');

Object.assign(ULTS, {
  combo: { name: '殘拳', desc: '連環拳每一拳有 20% 機率多打出一道拳影，傷害為 60%', icon: 'ult_monk_1.webp' },
  inch: { name: '透勁', desc: '寸勁的那一拳穿透到敵人身後一整排', icon: 'ult_monk_2.webp' },
  comboM: { name: '熱身', desc: '連續出拳 3 秒後，攻擊速度再 +15%，停手 2 秒歸零', icon: 'ult_monk_3.webp' },
  qiball: { name: '雙掌', desc: '氣功彈每次同時打出兩發', icon: 'ult_monk_4.webp' },
  gather: { name: '蓄勁', desc: '聚氣需要的擊殺數減半', icon: 'ult_monk_5.webp' },
  qiM: { name: '氣爆', desc: '氣功彈的爆炸把敵人推開，並緩速 30% 持續 1 秒', icon: 'ult_monk_6.webp' },
  stomp: { name: '連震', desc: '震腳後 0.5 秒再震一次，傷害為 60%', icon: 'ult_monk_7.webp' },
  vajra: { name: '不壞', desc: '金剛的期間，每 0.5 秒對碰到自己的敵人造成 5 傷害', icon: 'ult_monk_8.webp' },
  stompM: { name: '地鳴', desc: '震波區域的持續時間加倍，並緩速 20%', icon: 'ult_monk_9.webp' },
});
mkSwap(ULTS.basic, 'name', '三連踢'); mkSwap(ULTS.basic, 'desc', '每第 4 下普攻改成一記迴旋踢，打整個圓周並擊退'); mkSwap(ULTS.basic, 'icon', 'ult_monk_0.webp');
mkSwap(ULT_EVERY, 'basic', 4);

// ---------- 小工具 ----------
function mkExtra(id) {
  const b = SKILL_BRANCH[id]; let v = 0;
  if (b && tl(b, 'bmastery')) v += 0.015 * tl(b, 'bmastery') * Math.min(4, CLS_ORDER.monk.skills.filter(k => SKILL_BRANCH[k] === b && G.skills[k]).length);
  if (id === 'starfist') v += 0.10 * tl('fist3', 'sig');
  if (id === 'qisea') v += 0.10 * tl('qi3', 'sig');
  return v;
}
function mkVuln(e, v, t) { if (!e.dead && v > 0) { e.vuln = Math.max(e.vulnT > 0 && e.vuln ? e.vuln : 0, v); e.vulnT = Math.max(e.vulnT || 0, t || 3); } }
function mkSlow(e, k, t) { e.slowK = Math.min(e.slowK && e.slowT > 0 ? e.slowK : 1, k); e.slowT = Math.max(e.slowT || 0, t); }
function mkKnock(e, fx, fy, k) { if (e.dead || e.rank) return; const dx = e.x - fx, dy = e.y - fy, d = Math.hypot(dx, dy) || 1; e.x += dx / d * k; e.y += dy / d * k; }
function mkHeal(v) { const P = G.P; if (v <= 0 || P.hp >= G.st.maxHp) return; P.hp = Math.min(G.st.maxHp, P.hp + v); }
function mkFan(ang, r, half, base, id, extra, max) {
  const P = G.P, list = [];
  for (const o of G.enemies) {
    if (o.dead || o.under) continue;
    const dx = o.x - P.x, dy = o.y - P.y, d = Math.hypot(dx, dy);
    if (d > r + o.r) continue;
    if (half < Math.PI && d > o.r && angleDiff(Math.atan2(dy, dx), ang) > half + Math.asin(Math.min(1, o.r / d))) continue;
    o.fanD = d - o.r; list.push(o);
  }
  list.sort((a, b) => a.fanD - b.fanD); if (max) list.length = Math.min(list.length, max);
  for (const o of list) hitEnemy(o, base, id, false, extra);
  return list;
}
function mkLine(x, y, ang, len, w, base, id, extra) {
  const c = Math.cos(ang), s = Math.sin(ang), hit = [];
  for (const o of G.enemies) {
    if (o.dead || o.under) continue;
    const dx = o.x - x, dy = o.y - y, along = dx * c + dy * s, side = Math.abs(-dx * s + dy * c);
    if (along < -o.r || along > len + o.r || side > w / 2 + o.r) continue;
    hitEnemy(o, base, id, false, extra); hit.push(o);
  }
  return hit;
}
function mkRing(x, y, r, base, id, extra) {
  const hit = [];
  for (const o of G.enemies) if (!o.dead && !o.under && Math.hypot(o.x - x, o.y - y) <= r + o.r) { hitEnemy(o, base, id, false, extra); hit.push(o); }
  return hit;
}
// 震腳（含撼地、連震的第二下）。ratio 是這一下的傷害倍率。
function mkStomp(ratio) {
  const P = G.P, S = G.skills, s = S.stomp, st = G.st;
  const r = MK_STOMP_R * st.area * (1 + s.b.area) * (1 + 0.06 * tl('tremor', 'expand')) * (S.rumble ? 1.5 : 1);
  const base = BASE_DMG.stomp * ratio * (S.rumble ? 1 + S.rumble.b.dmg : 1);
  const hit = mkRing(P.x, P.y, r, base, 'stomp', mkExtra('stomp'));
  for (const o of hit) {
    mkKnock(o, P.x, P.y, 50); mkVuln(o, 0.03 * tl('tremor', 'specB2'));
    if (S.rumble) mkVuln(o, 0.20 * (1 + talentEff('rumble')), 3);
  }
  if (S.stompM) {
    const long = hasUlt('stompM') ? 2 * ultA('stompM') : 1;
    G.mkzones.push({ x: P.x, y: P.y, r: r * 0.8, t: 0, dur: 2 * long, tick: 0.5, slow: hasUlt('stompM'), base: MK_STOMP_ZONE * (1 + S.stompM.b.dmg) * (1 + talentEff('stompM')) });
  }
  addRing(P.x, P.y, 16, r, 0.35, '#d8a84a', 10); addParts(P.x, P.y, 14, '#a07a3a', 260, 0.4, 5);
  return hit;
}
// 發一顆氣功彈（kind：一般、大型、光束）。
function mkShoot(ang, kind) {
  const P = G.P, S = G.skills, s = S.qiball;
  const range = MK_QI_RANGE * (1 + s.b.range) * (1 + 0.06 * tl('qi', 'expand'));
  if (kind === 'beam') {
    G.hitFree = true;   // 貫穿到底：線上的敵人全部打到
    const hit = mkLine(P.x, P.y - 20, ang, range * 1.3, 40, BASE_DMG.qiball * 3 * (1 + S.qicannon.b.dmg), 'qiball', mkExtra('qiball'));
    G.hitFree = false;
    for (const o of hit) mkVuln(o, 0.03 * tl('qi', 'specB2'));
    G.mkbeams.push({ x: P.x, y: P.y - 20, ang, len: range * 1.3, t: 0, dur: 0.3 });
    SFX.play('beam'); shake(2);
    return;
  }
  const big = kind === 'big';
  G.mkballs.push({ x: P.x, y: P.y - 20, ang, left: range, pierce: big ? 999 : 2 + hitMore('qiball'), hit: new Set(), big, r: big ? 30 : 16, dmg: BASE_DMG.qiball * (big ? 2 * (1 + S.gather.b.dmg) * (1 + talentEff('gather')) : 1) });
}

CLS_HOOK.monk = {
  start() {
    G.mkballs = []; G.mkbeams = []; G.mkzones = []; G.mkdelay = []; G.mkfists = []; G.mkseas = [];
    G.mkPunch = 0; G.mkQiKills = 0; G.mkGather = false; G.mkShots = 0; G.mkKills = 0; G.mkHealT = 0;
    G.mkChi = 0; G.mkBurstT = 0; G.mkBurstCd = 8; G.mkVajraT = 0; G.mkVajraTick = 0; G.mkHeatT = 0; G.mkIdleT = 9; G.mkHot = false;
    G.mkDash = null; G.mkAura = null;
    for (const [br, id] of [['fist', 'combo'], ['qi', 'qiball'], ['tremor', 'stomp']]) {
      if (tl(br, 'headstart') >= 1 && !G.skills[id]) {
        const w = G.skills[id] = mkSkill(); G.branchGot[br] = true;
        if (tl(br, 'headstart') >= 2) { w.level = 2; w.b.dmg = 0.2; w.picks.dmg = 0.2; }
      }
    }
  },
  stats(st) {
    const P = G.P, j = P.job, flat = j >= 2 ? 0.20 : j ? 0.15 : 0.10, S = G.skills;
    const dmg = 0.02 * tl('qi', 'specB') + 0.015 * tl('fist3', 'extra') * ownedIn('主動') - flat;
    st.phys += dmg; st.magic += dmg;
    st.crit = Math.min(0.6, st.crit + 0.01 * tl('qi', 'specA') + advSum('qi', 'stat', ADV_STAT.qi[1], ADV_STAT.qi[2]) + 0.03 * passive('fistheart') + (P.focus ? 0.08 * tl('fist', 'affinity') : 0));
    st.critDmg = Math.min(4, st.critDmg + 0.06 * tl('qi2', 'sig') + 0.08 * tl('qi3', 'extra') + 0.10 * passive('fistheart'));
    st.atkSpeed = Math.min(2, st.atkSpeed + MK_ASPD + 0.02 * tl('fist', 'specA') + advSum('fist', 'stat', ADV_STAT.fist[1], ADV_STAT.fist[2])
      + (S.comboM ? (0.15 + S.comboM.b.aspd) * (1 + talentEff('comboM')) : 0) + (G.mkBurstT > 0 ? 1 : 0) + (G.mkHot ? 0.15 * ultA('comboM') : 0) + (G.mkAura ? 0.15 : 0));
    st.maxHp = st.maxHp * (1 + advSum('tremor', 'stat', ADV_STAT.tremor[1], ADV_STAT.tremor[2])) + 10 * tl('tremor', 'specB');
    st.def += 2 * tl('tremor', 'specA') + 3 * tl('tremor2', 'sig') + (G.mkVajraT > 0 ? 15 : 0);
    st.lifesteal = Math.min(0.15, st.lifesteal + 0.003 * tl('fist', 'specB'));
    st.area *= MK_AREA[Math.min(2, j)];
    const sp = CLASS_DEF.monk.speed;
    st.speed = st.speed * sp / 200 + sp * (0.03 * tl('fist2', 'sig') + (P.moving ? 0.03 * tl('tremor', 'affinity') : 0));
  },
  kill(e) {
    const P = G.P, S = G.skills, st = G.st;
    // 職業特性：擊殺回復少量生命（每 0.15 秒最多一次）。
    if (G.t >= G.mkHealT) { G.mkHealT = G.t + 0.15; mkHeal(st.maxHp * MK_HEAL); }
    const lv = tl('qi', 'affinity');
    if (lv && ++G.mkKills >= 20) { G.mkKills = 0; const v = st.maxHp * 0.02 * lv; mkHeal(v); G.nums.push({ x: P.x, y: P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); }
    if (S.gather && !G.mkGather && ++G.mkQiKills >= (hasUlt('gather') ? 6 / ultA('gather') : 12)) { G.mkQiKills = 0; G.mkGather = true; }
    // 二轉：鬥氣（三轉累積 1.5 倍）
    if (P.job >= 1) {
      G.mkChi += P.job >= 2 ? 1.5 : 1;
      if (G.mkChi >= MK_QI_FULL) {
        G.mkChi = 0; const r = MK_WAVE_R * st.area;
        for (const o of mkRing(P.x, P.y, r, MK_WAVE, 'basic', 0)) mkKnock(o, P.x, P.y, 60);
        addRing(P.x, P.y, 20, r, 0.4, '#9fd8ff', 10, true); addParts(P.x, P.y - 20, 16, '#cfeeff', 300, 0.45, 5);
        G.nums.push({ x: P.x, y: P.y - 80, text: '鬥氣爆發', color: '#9fd8ff', t: 0, loot: true });
        SFX.play('stomp'); shake(3);
      }
    }
  },
  skills(dt) {
    const P = G.P, S = G.skills, st = G.st;
    let s, e;
    // 普攻：拳頭。終極技「三連踢」：每第 4 下改成迴旋踢打整圈並擊退。
    s = S.basic;
    if (s.cd <= 0) {
      const r0 = MK_RANGE * st.area * (1 + s.b.area);
      if ((e = nearest(r0))) {
        const ang = Math.atan2(e.y - P.y, e.x - P.x), kick = s.ult && ultTick('basic');
        if (kick) {
          const r = r0 * 1.4 * ultA('basic');
          for (const o of mkFan(ang, r, Math.PI, MK_BASIC * 1.5, 'basic', 0)) mkKnock(o, P.x, P.y, 40);
          addRing(P.x, P.y, 10, r, 0.25, '#ffb86a', 8, true);
        } else {
          mkFan(ang, r0, Math.PI / 4, MK_BASIC, 'basic', 0, basicTargets());
          addFx('fx_slash.webp', P.x + Math.cos(ang) * r0 * 0.6, P.y - 18 + Math.sin(ang) * r0 * 0.6, r0, ang, 0.12);
        }
        SFX.play('punch'); s.cd = cooldown('basic'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
      }
    }
    // 連環拳；寸勁每第 5 拳 2 倍並擊退（透勁：穿透一整排）；殘拳 20% 多打一道拳影。
    if ((s = S.combo) && s.cd <= 0) {
      const r = MK_COMBO_R * st.area * (1 + s.b.area) * (1 + 0.06 * tl('fist', 'expand'));
      if ((e = nearest(r))) {
        const ang = Math.atan2(e.y - P.y, e.x - P.x), ex = mkExtra('combo');
        const inch = S.inch && ++G.mkPunch >= 5;
        if (inch) G.mkPunch = 0;
        const base = BASE_DMG.combo * (inch ? 2 * (1 + S.inch.b.dmg) * (1 + talentEff('inch')) : 1);
        const list = mkFan(ang, r, 0.6, base, 'combo', ex);
        if (inch) {
          for (const o of list) mkKnock(o, P.x, P.y, 40 * (1 + S.inch.b.knock));
          if (hasUlt('inch')) { G.hitFree = true; mkLine(P.x, P.y, ang, r + 220 * ultA('inch'), 40, base, 'combo', ex); G.hitFree = false; }
          addFx('fx_monk_2.webp', P.x + Math.cos(ang) * r * 0.8, P.y - 20 + Math.sin(ang) * r * 0.8, 70, ang, 0.2);
        }
        for (const o of list) {
          mkVuln(o, 0.03 * tl('fist', 'specB2'));
          if (hasUlt('combo') && Math.random() < 0.2) hitEnemy(o, BASE_DMG.combo * 0.6, 'combo', false, ex);
        }
        G.mkfists.push({ x: P.x + Math.cos(ang) * r * 0.55, y: P.y - 20 + Math.sin(ang) * r * 0.55 + rand(-10, 10), ang, t: 0, dur: 0.15 });
        SFX.play('punch'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1; G.mkIdleT = 0;
        s.cd = cooldown('combo') * (1 - 0.01 * tl('fist', 'haste') * Math.min(10, list.length));
        if (!s.echoed && Math.random() < 0.08 * tl('fist', 'specA2')) { s.cd = 0.05; s.echoed = true; } else s.echoed = false;
      }
    }
    // 氣功彈；聚氣→大型氣彈；氣功砲每第 4 發變光束；雙掌一次兩發。
    if ((s = S.qiball) && s.cd <= 0) {
      const range = MK_QI_RANGE * (1 + s.b.range) * (1 + 0.06 * tl('qi', 'expand'));
      if ((e = nearest(range))) {
        const ang = Math.atan2(e.y - P.y, e.x - P.x);
        const kind = S.qicannon && ultTickCannon() ? 'beam' : G.mkGather ? 'big' : 'ball';
        if (kind === 'big') G.mkGather = false;
        const angs = hasUlt('qiball') ? [ang - 0.12, ang + 0.12] : [ang];
        for (const a of angs) mkShoot(a, kind);
        if (Math.random() < 0.08 * tl('qi', 'specA2')) G.mkdelay.push({ t: 0.15, kind: 'qi', ang });
        if (kind !== 'beam') SFX.play('qiball');
        P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
        s.cd = cooldown('qiball');
      }
    }
    // 震腳；連震 0.5 秒後再震一次（60%）；金剛 2 秒內防禦 +15。
    if ((s = S.stomp) && s.cd <= 0) {
      const r = MK_STOMP_R * st.area * (1 + s.b.area) * (1 + 0.06 * tl('tremor', 'expand')) * (S.rumble ? 1.5 : 1);
      if (nearest(r * 0.9)) {
        const hit = mkStomp(1);
        if (hasUlt('stomp')) G.mkdelay.push({ t: 0.5, kind: 'stomp' });
        if (S.vajra) { G.mkVajraT = (2 + S.vajra.b.dur) * (1 + talentEff('vajra')); recalc(); }
        if (Math.random() < 0.08 * tl('tremor', 'specA2')) G.mkdelay.push({ t: 0.3, kind: 'stomp2' });
        SFX.play('stomp'); shake(3); P.atkT = 0;
        s.cd = cooldown('stomp') * (1 - 0.01 * tl('tremor', 'haste') * Math.min(10, hit.length));
      }
    }
    // ---- 裂空拳聖專屬 ----
    if ((s = S.starfist) && s.cd <= 0 && !G.mkDash) {
      const range = 350 * (1 + s.b.range);
      if ((e = nearest(range))) {
        const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1, go = Math.min(range, d + 40), v = 1100;
        P.kb = { vx: dx / d * v, vy: dy / d * v, t: go / v };
        P.invuln = Math.max(P.invuln || 0, go / v + 0.15);
        G.mkDash = { t: go / v + 0.05, tick: 0, ang: Math.atan2(dy, dx) };
        SFX.play('starfist'); s.cd = cooldown('starfist'); P.facing = e.x < P.x ? -1 : 1;
      }
    }
    if ((s = S.qisea) && s.cd <= 0 && (e = nearest(450))) {
      G.mkseas.push({ x: P.x, y: P.y - 20, ang: Math.atan2(e.y - P.y, e.x - P.x), left: 520, r: 70 * st.area * (1 + s.b.area), tick: 0, t: 0 });
      SFX.play('qiball'); s.cd = cooldown('qisea');
    }
    if ((s = S.qiaura) && s.cd <= 0 && nearest(MK_AURA_R)) {
      G.mkAura = { t: 0, dur: MK_AURA_TIME + s.b.dur + 0.6 * tl('tremor3', 'sig'), r: MK_AURA_R * st.area * (1 + s.b.area) };
      SFX.play('roar'); s.cd = cooldown('qiaura'); addRing(P.x, P.y, 20, G.mkAura.r, 0.5, '#9fd8ff', 6, true); recalc();
    }
    // ---- 通用輔助技 ----
    if ((s = S.aegis)) {
      const v = AEGIS_BASE + s.b.shield;
      if (s.cd <= 0 && P.extraShield < v) { P.extraShield = v; s.cd = cooldown('aegis'); SFX.play('holy'); addRing(P.x, P.y, 14, 64, 0.45, '#ffc86a', 7, true); addParts(P.x, P.y - 20, 10, '#ffe8b8', 180, 0.5, 4); }
    }
    if ((s = S.breath)) {
      if (s.cd <= 0 && P.hp < st.maxHp * 0.92) {
        const v = st.maxHp * (BREATH_BASE + s.b.heal); mkHeal(v); s.cd = cooldown('breath'); SFX.play('heal');
        G.nums.push({ x: P.x, y: P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); addRing(P.x, P.y, 10, 50, 0.5, '#8fe08a', 6, true); addParts(P.x, P.y - 10, 12, '#b8f2a8', 140, 0.7, 4);
      }
    }
    if ((s = S.daunt)) {
      if (s.cd <= 0) {
        const r = 160 * st.area * (1 + s.b.area); let any = false;
        for (const o of G.enemies) { if (o.dead || Math.hypot(o.x - P.x, o.y - P.y) > r + o.r) continue; stunEnemy(o, DAUNT_STUN); o.vuln = Math.max(o.vulnT > 0 && o.vuln ? o.vuln : 0, DAUNT_VULN + s.b.vuln); o.vulnT = 4; any = true; }
        if (any) { s.cd = cooldown('daunt'); SFX.play('roar'); addRing(P.x, P.y, 20, r, 0.4, '#e08a3a', 8); addRing(P.x, P.y, 10, r * 0.7, 0.5, 'rgba(255,220,120,.8)', 4); shake(3); }
      }
    }
    if ((s = S.stride)) {
      if (s.cd <= 0 && P.moving) { G.buffs.gale = Math.max(G.buffs.gale, 3 + s.b.dur); s.cd = cooldown('stride'); SFX.play('dash'); addParts(P.x, P.y, 10, '#ffd8a0', 220, 0.4, 4); recalc(); }
    }
  },
  tick(dt) {
    const P = G.P, S = G.skills, st = G.st;
    // 百裂：每 8 秒進入 2 秒的爆發
    if (S.hundred) {
      if (G.mkBurstT > 0) { if ((G.mkBurstT -= dt) <= 0) { G.mkBurstT = 0; recalc(); } }
      if ((G.mkBurstCd -= dt) <= 0) { G.mkBurstCd = 8; G.mkBurstT = (2 + S.hundred.b.dur) * (1 + talentEff('hundred')); recalc(); addRing(P.x, P.y, 14, 70, 0.4, '#ff7a4a', 6, true); G.nums.push({ x: P.x, y: P.y - 80, text: '百裂', color: '#ff9a6a', t: 0, loot: true }); }
    }
    // 熱身：連續出拳 3 秒後攻擊速度 +15%，停手 2 秒歸零
    if (hasUlt('comboM')) {
      G.mkIdleT += dt;
      if (G.mkIdleT < 2) G.mkHeatT += dt; else G.mkHeatT = 0;
      const hot = G.mkHeatT >= 3;
      if (hot !== G.mkHot) { G.mkHot = hot; recalc(); }
    }
    // 金剛（不壞：每 0.5 秒對碰到自己的敵人造成傷害）
    if (G.mkVajraT > 0) {
      G.mkVajraT -= dt;
      if (hasUlt('vajra') && (G.mkVajraTick -= dt) <= 0) { G.mkVajraTick = 0.5; for (const o of G.enemies) if (!o.dead && !o.under && Math.hypot(o.x - P.x, o.y - P.y) <= 24 + o.r + 10) hitEnemy(o, 5 * ultA('vajra'), 'stomp', false, 0); }
      if (G.mkVajraT <= 0) { G.mkVajraT = 0; recalc(); }
    }
    // 延遲的動作
    for (const d of G.mkdelay) {
      d.t -= dt;
      if (d.t <= 0 && !d.done) {
        d.done = true;
        if (d.kind === 'stomp' && S.stomp) { mkStomp(0.6); SFX.play('stomp'); }
        if (d.kind === 'stomp2' && S.stomp) { mkStomp(1); SFX.play('stomp'); }
        if (d.kind === 'qi' && S.qiball) { mkShoot(d.ang, 'ball'); SFX.play('qiball'); }
      }
    }
    G.mkdelay = G.mkdelay.filter(d => !d.done);
    // 氣功彈
    for (const b of G.mkballs) {
      const sp = 620 * dt;
      b.x += Math.cos(b.ang) * sp; b.y += Math.sin(b.ang) * sp; b.left -= sp;
      for (const o of G.enemies) {
        if (o.dead || o.under || b.hit.has(o) || Math.hypot(o.x - b.x, o.y - 14 - b.y) > b.r + o.r) continue;
        b.hit.add(o); G.hitFree = b.big; hitEnemy(o, b.dmg, 'qiball', false, mkExtra('qiball')); G.hitFree = false; mkVuln(o, 0.03 * tl('qi', 'specB2'));
        if (S.qiM) {
          const r = 50 * st.area * (1 + S.qiM.b.area) * (b.big ? 1.5 : 1);
          for (const q of G.enemies) {
            if (q.dead || q.under || Math.hypot(q.x - o.x, q.y - o.y) > r + q.r) continue;
            hitEnemy(q, b.dmg * 0.4 * (1 + S.qiM.b.dmg) * (1 + talentEff('qiM')), 'qiball', false, mkExtra('qiball'));
            if (hasUlt('qiM')) { mkKnock(q, o.x, o.y, 30 * ultA('qiM')); mkSlow(q, 0.7, 1); }
          }
          addRing(o.x, o.y - 10, 6, r, 0.25, '#9fd8ff', 5);
        }
        if (G.skills.qiball.cd > 0) G.skills.qiball.cd = Math.max(0, G.skills.qiball.cd - cooldown('qiball') * 0.01 * tl('qi', 'haste'));
        if (--b.pierce < 0) { b.done = true; break; }
      }
      if (b.left <= 0) b.done = true;
    }
    G.mkballs = G.mkballs.filter(b => !b.done);
    for (const b of G.mkbeams) b.t += dt;
    G.mkbeams = G.mkbeams.filter(b => b.t < b.dur);
    // 震波區域
    for (const z of G.mkzones) {
      z.t += dt; z.tick -= dt;
      if (z.tick <= 0) {
        z.tick += 0.5;
        for (const o of G.enemies) if (!o.dead && !o.under && Math.hypot(o.x - z.x, o.y - z.y) <= z.r + o.r) { hitEnemy(o, z.base, 'stomp', false, mkExtra('stomp')); if (z.slow) mkSlow(o, 0.8, 0.6); }
      }
    }
    G.mkzones = G.mkzones.filter(z => z.t < z.dur);
    // 流星拳：衝刺中沿途打
    if (G.mkDash) {
      const d = G.mkDash; d.t -= dt; d.tick -= dt;
      if (d.tick <= 0 && S.starfist) {
        d.tick += 0.1;
        for (const o of G.enemies) if (!o.dead && !o.under && Math.hypot(o.x - P.x, o.y - P.y) <= 60 + o.r) hitEnemy(o, BASE_DMG.starfist, 'starfist', false, mkExtra('starfist'));
        G.mkfists.push({ x: P.x + rand(-20, 20), y: P.y - 20 + rand(-20, 20), ang: d.ang, t: 0, dur: 0.25 });
      }
      if (d.t <= 0) G.mkDash = null;
    }
    // 氣海
    for (const q of G.mkseas) {
      q.t += dt; q.tick -= dt;
      const sp = 150 * dt; q.x += Math.cos(q.ang) * sp; q.y += Math.sin(q.ang) * sp; q.left -= sp;
      if (q.tick <= 0 && S.qisea) { q.tick += 0.3; mkRing(q.x, q.y + 20, q.r, BASE_DMG.qisea, 'qisea', mkExtra('qisea')); }
      if (q.left <= 0) q.done = true;
    }
    G.mkseas = G.mkseas.filter(q => !q.done);
    // 鬥氣圈
    const a = G.mkAura;
    if (a) {
      a.t += dt;
      for (const o of G.enemies) if (!o.dead && Math.hypot(o.x - P.x, o.y - P.y) <= a.r + o.r) mkSlow(o, 0.7, 0.3);
      if (a.t >= a.dur) { G.mkAura = null; recalc(); }
    }
    for (const f of G.mkfists) f.t += dt;
    G.mkfists = G.mkfists.filter(f => f.t < f.dur);
  },
  draw() {
    const P = G.P, now = G.t;
    const zi = img('fx_monk_0.webp'), bi = img('fx_monk_1.webp'), fi = img('fx_monk_2.webp');
    if (G.mkAura) {
      const a = G.mkAura, k = Math.min(1, a.t / 0.3) * Math.min(1, (a.dur - a.t) / 0.4);
      ctx.save(); ctx.translate(P.x, P.y); ctx.scale(1, 0.72); ctx.globalAlpha = 0.5 * k;
      if (ready(zi)) { ctx.rotate(now * 0.6); ctx.drawImage(zi, -a.r, -a.r, a.r * 2, a.r * 2); }
      else { ctx.strokeStyle = 'rgba(150,210,255,.9)'; ctx.fillStyle = 'rgba(150,210,255,.15)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, a.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    // 震波區域
    for (const z of G.mkzones) {
      ctx.save(); ctx.translate(z.x, z.y); ctx.scale(1, 0.72); ctx.globalAlpha = 0.35 * Math.min(1, (z.dur - z.t) / 0.4);
      ctx.strokeStyle = '#c99a4a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, z.r * (0.7 + 0.3 * ((now * 2) % 1)), 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(180,140,70,.18)'; ctx.beginPath(); ctx.arc(0, 0, z.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // 氣海、氣功彈、光束
    for (const q of G.mkseas) {
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(now * 3); ctx.globalAlpha = 0.85;
      if (ready(bi)) ctx.drawImage(bi, -q.r * 1.2, -q.r * 1.2, q.r * 2.4, q.r * 2.4);
      else { ctx.fillStyle = 'rgba(150,210,255,.7)'; ctx.beginPath(); ctx.arc(0, 0, q.r, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    for (const b of G.mkballs) {
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.ang);
      if (ready(bi)) ctx.drawImage(bi, -b.r * 2, -b.r * 1.3, b.r * 3, b.r * 2.6);
      else { ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.arc(0, 0, b.r, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    for (const b of G.mkbeams) {
      const k = 1 - b.t / b.dur;
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.ang); ctx.globalAlpha = k;
      ctx.fillStyle = 'rgba(160,220,255,.55)'; ctx.fillRect(0, -22 * k, b.len, 44 * k);
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(0, -8 * k, b.len, 16 * k);
      ctx.restore();
    }
    // 拳影
    for (const f of G.mkfists) {
      const k = 1 - f.t / f.dur;
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.ang); ctx.globalAlpha = k;
      if (ready(fi)) ctx.drawImage(fi, -26, -20, 52, 40);
      else { ctx.fillStyle = '#ff9a5a'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
  },
};
// 氣功砲：每第 4 發氣功彈變光束。
function ultTickCannon() { const sk = G.skills.qicannon; sk.acc = (sk.acc || 0) + 1; if (sk.acc < 4 - 1e-6) return false; sk.acc = 0; return true; }
['fx_monk_0.webp', 'fx_monk_1.webp', 'fx_monk_2.webp', 'icon_monk_basic.webp'].forEach(img);
for (const id of CLS_ORDER.monk.skills.concat(CLS_ORDER.monk.saint)) img(SKILLS[id].icon);
