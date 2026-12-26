'use strict';
// 聖騎士（2026-12-02）：第九個職業。戰錘配盾的攻守兼備近戰，三個流派：聖盾流、聖錘流、聖域流；二轉聖殿騎士、三轉曙光聖衛。
// 這個檔要在 game.js 之後載入。文字的來源是 docs/職業文字草稿.md。
// 職業特性：天生帶護盾（上限是最大生命的 10%／14%／18%），護盾被打破時神聖爆炸。聖殿騎士：爆炸後回復 3% 生命。
// 曙光聖衛：護盾回復速度 +10%、範圍 +10%（範圍算在共用的轉職加成裡）、終極技觸發加快 10%。

Object.assign(BASE_CD, cdAdj({ holyshock: 2.5, judgehammer: 2, sanctum: 8, smite: 4, heavenhammer: 7, dawnaegis: 16 }));
// 2026-12-02 機器人第一輪：47/48（劍士 35/48），最低生命平均 64% 太耐打 → 護盾上限 15/20/25%→12/16/20%、聖光衝擊 18→15、審判之錘 15→13。
// 第二輪：38/48（第 6 關 4/8），和劍士（35）、刺客（42）同一個範圍，定案。
// 第三輪（全職業同批）：41、44，最高。護盾上限 12/16/20%→10/14/18%、聖光衝擊 15→14：41、43（沒降）；再把聖光衝擊 13、審判之錘 11、聖域 3.5：35、30（降過頭）；取中間 聖光衝擊 13、審判之錘 12、聖域 4：41、40，定案。
Object.assign(BASE_DMG, { holyshock: 18, judgehammer: 17, sanctum: 6, smite: 44, heavenhammer: 32 });
// 2026-12-26 滿級實測輸出倒數第二 → 聖光衝擊 13→18、審判之錘 12→17、聖域 4→6、聖裁 30→44、天罰之錘 20→32、普攻 11→13。
const PL_BASIC = 13, PL_RANGE = 90, PL_SHOCK_R = 110, PL_HAMMER_OUT = 300, PL_SANCT_R = 120, PL_SANCT_T = 6;
const PL_SHIELD = [0.10, 0.14, 0.18], PL_WAIT = 3, PL_BURST = 14, PL_BURST_R = 120;
const PL_AEGIS_TIME = 5, PL_AEGIS_R = 200;

Object.assign(SKILLS, {
  // ---- 聖盾流 ----
  holyshock: { name: '聖光衝擊', school: '聖盾流', role: '主攻', icon: 'icon_paladin_s00.webp', desc: `以自己為中心環形衝擊，半徑 ${PL_SHOCK_R}，傷害 ${BASE_DMG.holyshock}，冷卻 ${BASE_CD.holyshock} 秒；身上有護盾時傷害 +50%`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, crit: 0.05 } },
  prayer: { name: '祈禱', school: '聖盾流', role: '輔助', needs: 'holyshock', icon: 'icon_paladin_s01.webp', desc: '護盾開始回復前的等待時間縮短 0.5 秒', ups: { dur: 0.2 } },
  shieldM: { name: '聖盾精通', school: '聖盾流', role: '強化', needs: 'holyshock', icon: 'icon_paladin_s02.webp', desc: '護盾 +25', ups: { shield: 6 } },
  holynova: { name: '聖光新星', school: '聖盾流', role: '奧義', needs: 'holyshock', icon: 'icon_paladin_s03.webp', desc: '護盾回復到全滿的瞬間，釋放一次環形衝擊（半徑 160），傷害等於護盾上限', ups: { dmg: 0.1 } },
  // ---- 聖錘流 ----
  judgehammer: { name: '審判之錘', school: '聖錘流', role: '主攻', icon: 'icon_paladin_s10.webp', desc: `朝最近的敵人投出戰錘，飛出 ${PL_HAMMER_OUT} 後飛回，來回各造成 ${BASE_DMG.judgehammer} 傷害，冷卻 ${BASE_CD.judgehammer} 秒`, ups: { dmg: 0.2, cdr: 0.05, range: 0.1, crit: 0.05 } },
  twinhammer: { name: '雙錘', school: '聖錘流', role: '輔助', needs: 'judgehammer', icon: 'icon_paladin_s11.webp', desc: '每 3 次投擲，額外多投一把', ups: { dmg: 0.1 } },
  hammerM: { name: '聖錘精通', school: '聖錘流', role: '強化', needs: 'judgehammer', icon: 'icon_paladin_s12.webp', desc: '戰錘飛回時的傷害 +50%', ups: { dmg: 0.1 } },
  spinhammer: { name: '旋轉聖錘', school: '聖錘流', role: '奧義', needs: 'judgehammer', icon: 'icon_paladin_s13.webp', desc: '戰錘飛回後不消失，環繞自己 3 秒，持續對碰到的敵人造成傷害', ups: { dur: 0.5 } },
  // ---- 聖域流 ----
  sanctum: { name: '聖域', school: '聖域流', role: '主攻', icon: 'icon_paladin_s20.webp', desc: `每 ${BASE_CD.sanctum} 秒在腳下放置一個持續 ${PL_SANCT_T} 秒的區域，半徑 ${PL_SANCT_R}，區域內敵人每 0.5 秒受到 ${BASE_DMG.sanctum} 傷害`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, dur: 0.5 } },
  refuge: { name: '庇護', school: '聖域流', role: '輔助', needs: 'sanctum', icon: 'icon_paladin_s21.webp', desc: '自己站在聖域內時，每秒回復 1% 最大生命', farLabel: '聖域內每秒回復的最大生命比例', ups: { far: 0.003 } },
  sanctM: { name: '聖域精通', school: '聖域流', role: '強化', needs: 'sanctum', icon: 'icon_paladin_s22.webp', desc: '聖域內的敵人緩速 20%', ups: { dmg: 0.1 } },
  holyland: { name: '神聖領域', school: '聖域流', role: '奧義', needs: 'sanctum', icon: 'icon_paladin_s23.webp', desc: '聖域改為跟著自己移動', ups: { dmg: 0.1 } },
  // ---- 曙光聖衛（三轉）專屬 ----
  smite: { name: '聖裁', school: '天光流', role: '主攻', job3: true, icon: 'icon_paladin_t3a.webp', desc: `每 ${BASE_CD.smite} 秒，一道光柱落在最近的敵人身上，對半徑 90 內造成 ${BASE_DMG.smite} 傷害；身上有護盾時多落一道`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 } },
  heavenhammer: { name: '天罰之錘', school: '天罰流', role: '主攻', job3: true, icon: 'icon_paladin_t3b.webp', desc: `每 ${BASE_CD.heavenhammer} 秒投出一把巨大的光錘直線前進，貫穿途中的敵人（${BASE_DMG.heavenhammer} 傷害），到盡頭時爆炸（半徑 100，傷害 1.5 倍）`, ups: { dmg: 0.2, cdr: 0.05, count: 1 } },
  dawnaegis: { name: '曙光庇護', school: '天佑流', role: '輔助', job3: true, icon: 'icon_paladin_t3c.webp', desc: `每 ${BASE_CD.dawnaegis} 秒展開跟著自己的光域 ${PL_AEGIS_TIME} 秒（半徑 ${PL_AEGIS_R}）：裡面的敵人緩速 30%，自己每秒回復 1% 最大生命`, ups: { cdr: 0.06, area: 0.1, dur: 0.5 } },
});
PASSIVES.holyheart = { name: '聖心', tag: '曙光聖衛被動', job3: true, cls: 'paladin', icon: 'icon_passive_paladin.webp', desc: '爆擊率 +3%、爆擊傷害 +10%', unit: v => `爆擊率 +${pct(0.03 * v)}、爆擊傷害 +${pct(0.10 * v)}`, maxed: () => G.st.crit >= 0.6 && G.st.critDmg >= 4 };
CLS_ORDER.paladin = { skills: ['holyshock', 'prayer', 'shieldM', 'holynova', 'judgehammer', 'twinhammer', 'hammerM', 'spinhammer', 'sanctum', 'refuge', 'sanctM', 'holyland'], support: ['prayer', 'twinhammer', 'refuge', 'aegis', 'breath', 'daunt', 'stride', 'dawnaegis'], saint: ['smite', 'heavenhammer', 'dawnaegis'] };

function plIs() { return heroClass() === 'paladin'; }
function plSwap(obj, key, mine) {
  const d = Object.getOwnPropertyDescriptor(obj, key), prev = d && d.get ? d.get : () => d.value;
  Object.defineProperty(obj, key, { get: () => plIs() ? mine : prev(), enumerable: true, configurable: true });
}
plSwap(SKILLS.basic, 'icon', 'icon_paladin_basic.webp');
plSwap(SKILLS.basic, 'desc', `用戰錘砸向身前的敵人，一次只打 1 個目標（每抽到一張「攻擊目標」多打 1 個，沒有上限），傷害 ${PL_BASIC}，冷卻 ${BASE_CD.basic} 秒`);
for (const id of ['breath', 'daunt', 'stride', 'aegis']) plSwap(SKILLS[id], 'school', '聖騎士');
plSwap(SKILLS.aegis, 'name', '聖光護體'); plSwap(SKILLS.aegis, 'icon', 'icon_sup_paladin.webp');
plSwap(SKILLS.aegis, 'desc', `每 ${BASE_CD.aegis} 秒在身上凝出一層 ${AEGIS_BASE} 點的聖光（臨時護盾，先扣這一層，不會疊加）`);
plSwap(PASSIVES.edge, 'name', '錘術修練');

Object.assign(ULTS, {
  holyshock: { name: '餘暉', desc: '聖光衝擊後 2 秒，原地再衝擊一次，傷害為 50%', icon: 'ult_paladin_1.webp' },
  prayer: { name: '禱言', desc: '護盾全滿時，每秒回復 0.5% 最大生命', icon: 'ult_paladin_2.webp' },
  shieldM: { name: '光甲', desc: '身上有護盾時，防禦 +15', icon: 'ult_paladin_3.webp' },
  judgehammer: { name: '裁決', desc: '戰錘打中的第一個敵人定身 0.8 秒（頭目不會被定身）', icon: 'ult_paladin_4.webp' },
  twinhammer: { name: '三連錘', desc: '多投的那一把改成向左右各多投一把', icon: 'ult_paladin_5.webp' },
  hammerM: { name: '迴光', desc: '戰錘飛回手上時，回復 5 點護盾', icon: 'ult_paladin_6.webp' },
  sanctum: { name: '光柱', desc: '聖域每 2 秒在裡面隨機一個敵人身上落下光柱，傷害是聖域的 5 倍', icon: 'ult_paladin_7.webp' },
  refuge: { name: '恩典', desc: '站在聖域內時，護盾回復速度加倍', icon: 'ult_paladin_8.webp' },
  sanctM: { name: '禁錮', desc: '聖域消失的瞬間，裡面的敵人定身 1 秒', icon: 'ult_paladin_9.webp' },
});
plSwap(ULTS.basic, 'name', '聖印'); plSwap(ULTS.basic, 'desc', '每第 4 下普攻在敵人身上留下聖印，2 秒後爆炸（半徑 60，傷害為普攻的 2 倍）'); plSwap(ULTS.basic, 'icon', 'ult_paladin_0.webp');
plSwap(ULT_EVERY, 'basic', 4);

// 護盾被打破：神聖爆炸（包在原本的受傷函式外面）。
const plHurtBase = hurtPlayer;
hurtPlayer = function (amount, magic) {
  const had = plIs() && G && G.P && G.P.shield > 0;
  const r = plHurtBase(amount, magic);
  if (had && G && G.P && G.P.shield <= 0 && !G.P.dead) plBurst();
  return r;
};

// ---------- 小工具 ----------
function plExtra(id) {
  const b = SKILL_BRANCH[id]; let v = 0;
  if (b && tl(b, 'bmastery')) v += 0.015 * tl(b, 'bmastery') * Math.min(4, CLS_ORDER.paladin.skills.filter(k => SKILL_BRANCH[k] === b && G.skills[k]).length);
  if (id === 'smite') v += 0.10 * tl('radiant3', 'sig');
  if (id === 'heavenhammer') v += 0.10 * tl('verdict3', 'sig');
  return v;
}
function plVuln(e, v, t) { if (!e.dead && v > 0) { e.vuln = Math.max(e.vulnT > 0 && e.vuln ? e.vuln : 0, v); e.vulnT = Math.max(e.vulnT || 0, t || 3); } }
function plSlow(e, k, t) { e.slowK = Math.min(e.slowK && e.slowT > 0 ? e.slowK : 1, k); e.slowT = Math.max(e.slowT || 0, t); }
function plShielded() { return G.P.shield + G.P.extraShield > 0; }
function plRing(x, y, r, base, id, extra) {
  const hit = [];
  for (const o of G.enemies) if (!o.dead && !o.under && Math.hypot(o.x - x, o.y - y) <= r + o.r) { hitEnemy(o, base, id, false, extra); hit.push(o); }
  return hit;
}
function plHeal(v) { const P = G.P; if (v <= 0 || P.hp >= G.st.maxHp) return; P.hp = Math.min(G.st.maxHp, P.hp + v); }
// 職業特性：護盾被打破時神聖爆炸；二轉以後回復 3% 生命。
function plBurst() {
  const P = G.P, st = G.st, r = PL_BURST_R * st.area;
  plRing(P.x, P.y, r, PL_BURST + st.shieldMax * 0.25, 'basic', 0);
  if (P.job >= 1) plHeal(st.maxHp * 0.03);
  addRing(P.x, P.y, 20, r, 0.4, '#ffe08a', 10, true); addParts(P.x, P.y - 20, 16, '#fff3c4', 300, 0.5, 5);
  SFX.play('shieldburst'); shake(3);
}
// 聖光衝擊（含餘暉的延遲衝擊）
function plShock(x, y, ratio) {
  const S = G.skills, s = S.holyshock, st = G.st;
  const r = PL_SHOCK_R * st.area * (1 + s.b.area) * (1 + 0.06 * tl('radiant', 'expand'));
  const hit = plRing(x, y, r, BASE_DMG.holyshock * ratio * (plShielded() ? 1.5 : 1), 'holyshock', plExtra('holyshock'));
  for (const o of hit) plVuln(o, 0.03 * tl('radiant', 'specB2'));
  addRing(x, y, 16, r, 0.35, '#ffd86a', 9, ratio >= 1); addParts(x, y - 16, 12, '#fff1b8', 260, 0.4, 4);
  return hit;
}
function plPillar(x, y, r, base, id, extra) {
  const hit = plRing(x, y, r, base, id, extra);
  G.plpillars.push({ x, y, r, t: 0, dur: 0.45 });
  addRing(x, y, 8, r, 0.3, '#ffe9a0', 6);
  return hit;
}
function plThrow(ang, main, mult) {
  const P = G.P, s = G.skills.judgehammer, out = PL_HAMMER_OUT * (1 + s.b.range) * (1 + 0.06 * tl('verdict', 'expand'));
  G.plhammers.push({ x: P.x, y: P.y - 20, ang, out, back: false, t: 0, hit: new Set(), first: !!main, mult: mult || 1, orbit: 0, oa: 0, tick: 0, n: 0 });
}

CLS_HOOK.paladin = {
  start() {
    G.plhammers = []; G.plzones = []; G.plpillars = []; G.plmarks = []; G.pldelay = []; G.plbig = [];
    G.plAegis = null; G.plInit = false; G.plFull = true; G.plShieldOn = false; G.plThrows = 0; G.plKills = 0;
    for (const [br, id] of [['radiant', 'holyshock'], ['verdict', 'judgehammer'], ['sanct', 'sanctum']]) {
      if (tl(br, 'headstart') >= 1 && !G.skills[id]) {
        const w = G.skills[id] = mkSkill(); G.branchGot[br] = true;
        if (tl(br, 'headstart') >= 2) { w.level = 2; w.b.dmg = 0.2; w.picks.dmg = 0.2; }
      }
    }
  },
  stats(st) {
    const P = G.P, j = P.job, flat = j >= 2 ? 0.20 : j ? 0.15 : 0.10, S = G.skills;
    const dmg = 0.02 * tl('verdict', 'specA') + advSum('verdict', 'stat', ADV_STAT.verdict[1], ADV_STAT.verdict[2]) + 0.015 * tl('sanct3', 'extra') * ownedIn('主動') - flat;
    st.phys += dmg; st.magic += dmg;
    st.crit = Math.min(0.6, st.crit + 0.01 * tl('verdict', 'specB') + advSum('sanct', 'stat', ADV_STAT.sanct[1], ADV_STAT.sanct[2]) + 0.03 * passive('holyheart') + (P.focus ? 0.08 * tl('radiant', 'affinity') : 0));
    st.critDmg = Math.min(4, st.critDmg + 0.06 * tl('verdict2', 'sig') + 0.08 * tl('verdict3', 'extra') + 0.10 * passive('holyheart'));
    st.maxHp *= 1 + advSum('radiant', 'stat', ADV_STAT.radiant[1], ADV_STAT.radiant[2]);
    st.def += 2 * tl('radiant', 'specB') + (G.plShieldOn && hasUlt('shieldM') ? 15 * ultA('shieldM') : 0);
    st.mdef += 2 * tl('sanct', 'specB');
    st.regen += 0.15 * tl('sanct', 'specA');
    st.shieldMax += st.maxHp * PL_SHIELD[Math.min(2, j)] + (S.shieldM ? (25 + S.shieldM.b.shield) * (1 + talentEff('shieldM')) : 0) + 6 * tl('radiant', 'specA') + 8 * tl('radiant2', 'sig');
    const sp = CLASS_DEF.paladin.speed;
    st.speed = st.speed * sp / 200 + sp * (P.moving ? 0.03 * tl('sanct', 'affinity') : 0);
  },
  kill(e) {
    const lv = tl('verdict', 'affinity');
    if (lv && ++G.plKills >= 20) { G.plKills = 0; const v = G.st.maxHp * 0.02 * lv; plHeal(v); G.nums.push({ x: G.P.x, y: G.P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); }
  },
  skills(dt) {
    const P = G.P, S = G.skills, st = G.st;
    let s, e;
    // 普攻：戰錘砸擊。終極技「聖印」：每第 4 下在打中的敵人身上留下聖印，2 秒後爆炸。
    s = S.basic;
    if (s.cd <= 0) {
      const r = PL_RANGE * st.area * (1 + s.b.area);
      if ((e = nearest(r))) {
        const ang = Math.atan2(e.y - P.y, e.x - P.x), mark = s.ult && ultTick('basic');
        const list = [];
        for (const o of G.enemies) {
          if (o.dead || o.under) continue;
          const dx = o.x - P.x, dy = o.y - P.y, d = Math.hypot(dx, dy);
          if (d > r + o.r || (d > o.r && angleDiff(Math.atan2(dy, dx), ang) > Math.PI / 3 + Math.asin(Math.min(1, o.r / d)))) continue;
          o.fanD = d; list.push(o);
        }
        list.sort((a, b) => a.fanD - b.fanD); list.length = Math.min(list.length, basicTargets());
        for (const o of list) { hitEnemy(o, PL_BASIC, 'basic'); if (mark) G.plmarks.push({ e: o, t: 0, r: 60 * ultA('basic') }); }
        addFx('fx_slash.webp', P.x + Math.cos(ang) * r * 0.5, P.y - 18 + Math.sin(ang) * r * 0.5, r * 1.4, ang, 0.2);
        SFX.play('mace'); s.cd = cooldown('basic'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
      }
    }
    // 聖光衝擊；終極技「餘暉」2 秒後原地再衝擊一次。
    if ((s = S.holyshock) && s.cd <= 0) {
      const r = PL_SHOCK_R * st.area * (1 + s.b.area) * (1 + 0.06 * tl('radiant', 'expand'));
      if (nearest(r)) {
        const hit = plShock(P.x, P.y, 1);
        if (hasUlt('holyshock')) G.pldelay.push({ t: 2, x: P.x, y: P.y, kind: 'shock' });
        SFX.play('holynova'); shake(2); P.atkT = 0;
        s.cd = cooldown('holyshock') * (1 - 0.01 * tl('radiant', 'haste') * Math.min(10, hit.length));
        if (!s.echoed && Math.random() < 0.08 * tl('radiant', 'specA2')) { s.cd = 0.15; s.echoed = true; } else s.echoed = false;
      }
    }
    // 審判之錘；雙錘每 3 次多投一把（三連錘改成左右各一把）。
    if ((s = S.judgehammer) && s.cd <= 0) {
      const out = PL_HAMMER_OUT * (1 + s.b.range) * (1 + 0.06 * tl('verdict', 'expand'));
      if ((e = nearest(out))) {
        const ang = Math.atan2(e.y - P.y, e.x - P.x);
        plThrow(ang, true);
        if (S.twinhammer && ++G.plThrows >= 3) {
          G.plThrows = 0; const tw = 1 + talentEff('twinhammer');
          if (hasUlt('twinhammer')) { plThrow(ang - 0.4, false, tw); plThrow(ang + 0.4, false, tw); } else plThrow(ang + 0.3, false, tw);
        }
        if (Math.random() < 0.08 * tl('verdict', 'specA2')) G.pldelay.push({ t: 0.15, ang, kind: 'throw' });
        SFX.play('hammer'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
        s.cd = cooldown('judgehammer');
      }
    }
    // 聖域：在腳下（神聖領域：跟著自己）。
    if ((s = S.sanctum) && s.cd <= 0 && nearest(PL_SANCT_R * 1.5)) {
      const z = { x: P.x, y: P.y, r: PL_SANCT_R * st.area * (1 + s.b.area) * (1 + 0.06 * tl('sanct', 'expand')) * (1 + 0.05 * tl('sanct2', 'sig')), t: 0, dur: PL_SANCT_T + s.b.dur, tick: 0.5, pil: 2, follow: !!S.holyland };
      G.plzones.push(z);
      if (Math.random() < 0.08 * tl('sanct', 'specA2')) G.plzones.push(Object.assign({}, z, { x: P.x + rand(-60, 60), y: P.y + rand(-60, 60), follow: false }));
      SFX.play('holy'); s.cd = cooldown('sanctum'); addRing(P.x, P.y, 20, z.r, 0.4, '#ffe08a', 6);
    }
    // ---- 曙光聖衛專屬 ----
    if ((s = S.smite) && s.cd <= 0 && (e = nearest(420))) {
      const r = 90 * st.area * (1 + s.b.area), ex = plExtra('smite');
      plPillar(e.x, e.y, r, BASE_DMG.smite, 'smite', ex);
      if (plShielded()) {
        const others = G.enemies.filter(o => o !== e && !o.dead && !o.under && Math.hypot(o.x - P.x, o.y - P.y) < 420);
        const o2 = others.length ? others[Math.floor(Math.random() * others.length)] : e;
        hitFresh('smite'); plPillar(o2.x, o2.y, r, BASE_DMG.smite, 'smite', ex);
      }
      SFX.play('smite'); shake(2); s.cd = cooldown('smite');
    }
    if ((s = S.heavenhammer) && s.cd <= 0 && (e = nearest(450))) {
      const n = 1 + s.b.count, a0 = Math.atan2(e.y - P.y, e.x - P.x);
      for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.3; G.plbig.push({ x: P.x, y: P.y - 20, ang: a, left: 450, hit: new Set() }); }
      SFX.play('hammer'); s.cd = cooldown('heavenhammer');
    }
    if ((s = S.dawnaegis) && s.cd <= 0 && nearest(PL_AEGIS_R)) {
      G.plAegis = { t: 0, dur: PL_AEGIS_TIME + s.b.dur + 0.6 * tl('sanct3', 'sig'), r: PL_AEGIS_R * st.area * (1 + s.b.area) };
      SFX.play('holy'); s.cd = cooldown('dawnaegis'); addRing(P.x, P.y, 20, G.plAegis.r, 0.5, '#ffe08a', 6, true);
    }
    // ---- 通用輔助技 ----
    if ((s = S.aegis)) {
      const v = AEGIS_BASE + s.b.shield;
      if (s.cd <= 0 && P.extraShield < v) { P.extraShield = v; s.cd = cooldown('aegis'); SFX.play('holy'); addRing(P.x, P.y, 14, 64, 0.45, '#ffe08a', 7, true); addParts(P.x, P.y - 20, 10, '#fff3c4', 180, 0.5, 4); }
    }
    if ((s = S.breath)) {
      if (s.cd <= 0 && P.hp < st.maxHp * 0.92) {
        const v = st.maxHp * (BREATH_BASE + s.b.heal); plHeal(v); s.cd = cooldown('breath'); SFX.play('heal');
        G.nums.push({ x: P.x, y: P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); addRing(P.x, P.y, 10, 50, 0.5, '#8fe08a', 6, true); addParts(P.x, P.y - 10, 12, '#b8f2a8', 140, 0.7, 4);
      }
    }
    if ((s = S.daunt)) {
      if (s.cd <= 0) {
        const r = 160 * st.area * (1 + s.b.area); let any = false;
        for (const o of G.enemies) { if (o.dead || Math.hypot(o.x - P.x, o.y - P.y) > r + o.r) continue; stunEnemy(o, DAUNT_STUN); o.vuln = Math.max(o.vulnT > 0 && o.vuln ? o.vuln : 0, DAUNT_VULN + s.b.vuln); o.vulnT = 4; any = true; }
        if (any) { s.cd = cooldown('daunt'); SFX.play('roar'); addRing(P.x, P.y, 20, r, 0.4, '#e0b03a', 8); addRing(P.x, P.y, 10, r * 0.7, 0.5, 'rgba(255,230,140,.8)', 4); shake(3); }
      }
    }
    if ((s = S.stride)) {
      if (s.cd <= 0 && P.moving) { G.buffs.gale = Math.max(G.buffs.gale, 3 + s.b.dur); s.cd = cooldown('stride'); SFX.play('dash'); addParts(P.x, P.y, 10, '#fff0b0', 220, 0.4, 4); recalc(); }
    }
  },
  tick(dt) {
    const P = G.P, S = G.skills, st = G.st;
    if (!G.plInit) { G.plInit = true; P.shield = st.shieldMax; }
    // 光甲：有沒有護盾改變時重算防禦。
    const on = plShielded();
    if (on !== G.plShieldOn) { G.plShieldOn = on; if (hasUlt('shieldM')) recalc(); }
    // 護盾回復：沒被打滿一段時間後每秒回復上限的 20%（共用的回復要等 5 秒，聖騎士比較早開始、也比較快）。
    const inZone = G.plzones.some(z => Math.hypot(P.x - z.x, P.y - z.y) <= z.r);
    if (st.shieldMax > 0 && P.shield < st.shieldMax) {
      const wait = Math.max(0.5, PL_WAIT - (S.prayer ? (0.5 + S.prayer.b.dur) * (1 + talentEff('prayer')) : 0));
      if (P.sinceHit >= wait) {
        const rate = 0.2 * (1 + (P.job >= 2 ? 0.10 : 0)) * (inZone && hasUlt('refuge') ? 2 : 1), common = P.sinceHit >= 5 ? 0.2 : 0;
        P.shield = Math.min(st.shieldMax, P.shield + st.shieldMax * Math.max(0, rate - common) * dt);
      }
    }
    // 聖光新星：護盾回到全滿的瞬間。
    const full = st.shieldMax > 0 && P.shield >= st.shieldMax - 0.01;
    if (full && !G.plFull && S.holynova) {
      const r = 160 * st.area;
      plRing(P.x, P.y, r, st.shieldMax * (1 + S.holynova.b.dmg) * (1 + talentEff('holynova')), 'holyshock', plExtra('holyshock'));
      addRing(P.x, P.y, 20, r, 0.5, '#fff1a8', 12, true); addParts(P.x, P.y - 20, 20, '#ffe58a', 340, 0.5, 5); SFX.play('holynova'); shake(3);
    }
    G.plFull = full;
    if (full && S.prayer && hasUlt('prayer')) plHeal(st.maxHp * 0.005 * ultA('prayer') * dt);
    // 延遲的動作（餘暉、連投）
    for (const d of G.pldelay) {
      d.t -= dt;
      if (d.t <= 0 && !d.done) {
        d.done = true;
        if (d.kind === 'shock' && S.holyshock) { plShock(d.x, d.y, 0.5); SFX.play('holynova'); }
        if (d.kind === 'throw' && S.judgehammer) { plThrow(d.ang, true); SFX.play('hammer'); }
      }
    }
    G.pldelay = G.pldelay.filter(d => !d.done);
    // 聖印：2 秒後爆炸
    for (const m of G.plmarks) {
      m.t += dt;
      if (m.t >= 2 && !m.done) {
        m.done = true; const x = m.e.x, y = m.e.y;
        plRing(x, y, m.r, PL_BASIC * 2, 'basic', 0);
        addRing(x, y, 6, m.r, 0.3, '#ffe08a', 6); addParts(x, y - 10, 8, '#fff3c4', 200, 0.35, 4);
      }
    }
    G.plmarks = G.plmarks.filter(m => !m.done);
    // 審判之錘：飛出去、飛回來（每一趟每個敵人只打一次）；旋轉聖錘：回來後繞著自己轉。
    const hs = S.judgehammer;
    for (const h of G.plhammers) {
      h.t += dt;
      if (h.orbit > 0) {
        h.orbit -= dt; h.oa += dt * 6; h.tick -= dt;
        h.x = P.x + Math.cos(h.oa) * 70; h.y = P.y - 20 + Math.sin(h.oa) * 50;
        if (h.tick <= 0 && hs) { h.tick += 0.3; for (const o of G.enemies) if (!o.dead && !o.under && Math.hypot(o.x - h.x, o.y - 14 - h.y + 14) <= 34 + o.r) hitEnemy(o, BASE_DMG.judgehammer * 0.6, 'judgehammer', false, plExtra('judgehammer')); }
        if (h.orbit <= 0) h.done = true;
        continue;
      }
      const sp = 560 * dt;
      if (!h.back) { h.x += Math.cos(h.ang) * sp; h.y += Math.sin(h.ang) * sp; h.out -= sp; if (h.out <= 0) { h.back = true; h.hit = new Set(); } }
      else {
        const dx = P.x - h.x, dy = P.y - 20 - h.y, d = Math.hypot(dx, dy);
        if (d < 24) {
          if (S.hammerM && hasUlt('hammerM')) P.shield = Math.min(st.shieldMax, P.shield + 5 * ultA('hammerM'));
          if (S.spinhammer) { h.orbit = (3 + S.spinhammer.b.dur) * (1 + talentEff('spinhammer')); h.oa = Math.atan2(h.y - P.y, h.x - P.x); continue; }
          h.done = true; continue;
        }
        h.x += dx / d * sp * 1.2; h.y += dy / d * sp * 1.2;
      }
      if (!hs) continue;
      const base = BASE_DMG.judgehammer * h.mult * (h.back && S.hammerM ? 1.5 + S.hammerM.b.dmg + talentEff('hammerM') * 0.5 : 1);
      for (const o of G.enemies) {
        if (o.dead || o.under || h.hit.has(o) || Math.hypot(o.x - h.x, o.y - h.y) > 32 + o.r) continue;
        h.hit.add(o); h.n++;
        hitEnemy(o, base, 'judgehammer', false, plExtra('judgehammer'));
        plVuln(o, 0.03 * tl('verdict', 'specB2'));
        if (h.first && hasUlt('judgehammer')) { h.first = false; stunEnemy(o, 0.8 * ultA('judgehammer')); }
        if (hs.cd > 0) hs.cd = Math.max(0, hs.cd - cooldown('judgehammer') * 0.01 * tl('verdict', 'haste'));
      }
      if (h.t > 5) h.done = true;
    }
    G.plhammers = G.plhammers.filter(h => !h.done);
    // 聖域
    const sz = S.sanctum;
    for (const z of G.plzones) {
      z.t += dt; z.tick -= dt; z.pil -= dt;
      if (z.follow) { z.x = P.x; z.y = P.y; }
      const inside = G.enemies.filter(o => !o.dead && !o.under && Math.hypot(o.x - z.x, o.y - z.y) <= z.r + o.r);
      if (S.sanctM) for (const o of inside) plSlow(o, 1 - 0.2 * (1 + talentEff('sanctM')), 0.3);
      if (z.tick <= 0 && sz) {
        z.tick += 0.5;
        const base = BASE_DMG.sanctum * (S.sanctM ? 1 + S.sanctM.b.dmg : 1) * (S.holyland ? 1 + S.holyland.b.dmg : 1);
        for (const o of inside) { hitEnemy(o, base, 'sanctum', false, plExtra('sanctum')); plVuln(o, 0.03 * tl('sanct', 'specB2')); }
        if (inside.length && sz.cd > 0) sz.cd = Math.max(0, sz.cd - 0.02 * tl('sanct', 'haste') * Math.min(10, inside.length));
      }
      if (z.pil <= 0 && hasUlt('sanctum') && sz) {
        z.pil += 2 / ultA('sanctum');
        if (inside.length) { const o = inside[Math.floor(Math.random() * inside.length)]; plPillar(o.x, o.y, 50, BASE_DMG.sanctum * 5, 'sanctum', plExtra('sanctum')); SFX.play('smite'); }
      }
      if (z.t >= z.dur && !z.done) {
        z.done = true;
        if (hasUlt('sanctM')) for (const o of inside) stunEnemy(o, 1 * ultA('sanctM'));
      }
    }
    G.plzones = G.plzones.filter(z => !z.done);
    if (inZone && S.refuge) plHeal(st.maxHp * (0.01 + S.refuge.b.far) * (1 + talentEff('refuge')) * dt);
    // 天罰之錘：直線貫穿，到盡頭爆炸
    for (const b of G.plbig) {
      const sp = 480 * dt;
      b.x += Math.cos(b.ang) * sp; b.y += Math.sin(b.ang) * sp; b.left -= sp;
      for (const o of G.enemies) {
        if (o.dead || o.under || b.hit.has(o) || Math.hypot(o.x - b.x, o.y - b.y) > 46 + o.r) continue;
        b.hit.add(o); hitEnemy(o, BASE_DMG.heavenhammer, 'heavenhammer', false, plExtra('heavenhammer'));
      }
      if (b.left <= 0) {
        b.done = true; const r = 100 * st.area; hitFresh('heavenhammer');
        plRing(b.x, b.y + 20, r, BASE_DMG.heavenhammer * 1.5, 'heavenhammer', plExtra('heavenhammer'));
        addRing(b.x, b.y + 20, 10, r, 0.35, '#ffe08a', 10); addParts(b.x, b.y, 16, '#fff3c4', 320, 0.45, 5); SFX.play('holynova'); shake(3);
      }
    }
    G.plbig = G.plbig.filter(b => !b.done);
    // 曙光庇護
    const a = G.plAegis;
    if (a) {
      a.t += dt;
      for (const o of G.enemies) if (!o.dead && Math.hypot(o.x - P.x, o.y - P.y) <= a.r + o.r) plSlow(o, 0.7, 0.3);
      plHeal(st.maxHp * 0.01 * dt);
      if (a.t >= a.dur) G.plAegis = null;
    }
    for (const p of G.plpillars) p.t += dt;
    G.plpillars = G.plpillars.filter(p => p.t < p.dur);
  },
  draw() {
    const P = G.P, now = G.t;
    const zi = img('fx_paladin_0.webp'), pi = img('fx_paladin_1.webp'), hi = img('fx_paladin_2.webp');
    const field = (x, y, r, alpha, spin) => {
      ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.72); ctx.globalAlpha = alpha;
      if (ready(zi)) { ctx.rotate(now * spin); ctx.drawImage(zi, -r, -r, r * 2, r * 2); }
      else { ctx.strokeStyle = 'rgba(255,220,120,.9)'; ctx.fillStyle = 'rgba(255,230,150,.15)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    };
    for (const z of G.plzones) field(z.x, z.y, z.r, 0.55 * Math.min(1, z.t / 0.3) * Math.min(1, (z.dur - z.t) / 0.4), 0.3);
    if (G.plAegis) { const a = G.plAegis; field(P.x, P.y, a.r, 0.4 * Math.min(1, a.t / 0.3) * Math.min(1, (a.dur - a.t) / 0.4), -0.4); }
    // 聖印
    for (const m of G.plmarks) {
      if (m.e.dead && m.t > 1.9) continue;
      ctx.save(); ctx.globalAlpha = 0.6 + 0.4 * Math.sin(now * 12); ctx.strokeStyle = '#ffd86a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(m.e.x, m.e.y - 10, 14 + m.t * 4, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    // 光柱
    for (const p of G.plpillars) {
      const k = 1 - p.t / p.dur, h = 220;
      ctx.save(); ctx.globalAlpha = k;
      if (ready(pi)) ctx.drawImage(pi, p.x - p.r * 0.7, p.y - h, p.r * 1.4, h + 20);
      else { ctx.fillStyle = 'rgba(255,240,170,.7)'; ctx.fillRect(p.x - p.r * 0.3, p.y - h, p.r * 0.6, h); }
      ctx.restore();
    }
    // 戰錘（投擲、環繞）與天罰之錘
    for (const h of G.plhammers) {
      ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(now * 14);
      if (ready(hi)) ctx.drawImage(hi, -30, -30, 60, 60);
      else { ctx.fillStyle = '#d8dce6'; ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    for (const b of G.plbig) {
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(now * 10); ctx.globalAlpha = 0.95;
      if (ready(hi)) ctx.drawImage(hi, -60, -60, 120, 120);
      else { ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
  },
};
['fx_paladin_0.webp', 'fx_paladin_1.webp', 'fx_paladin_2.webp', 'icon_paladin_basic.webp'].forEach(img);
for (const id of CLS_ORDER.paladin.skills.concat(CLS_ORDER.paladin.saint)) img(SKILLS[id].icon);
