'use strict';
// 遊俠（2026-11-30）：第二個職業。弓的遠程職業，三個流派：連射流、狙擊流、箭雨流；二轉神射手、三轉穿雲獵手。
// 這個檔要在 game.js 之後載入：技能卡加進 SKILLS，技能清單加進 CLS_ORDER，每格的運作掛在 CLS_HOOK.ranger。
// 職業特性：不像劍士有固定的傷害加成，而是「移動中」所有傷害 +10%（神射手 +15%、穿雲獵手 +20%）；神射手起，箭多穿透 1 個敵人。

Object.assign(BASE_CD, cdAdj({ volley: 1.3, barrage: 6, snipe: 3.6, rain: 4.2, windarrow: 7, skyshot: 11, starfield: 16 }));
// 2026-11-30 機器人第一輪：遠程不用貼上去挨打，原本的數值每關全勝、輸出是劍士的 2 到 3 倍，所以整體下修（箭雨 30→16、貫穿箭 60→38、連射 14→11、穹光矢 90→45）。
// 第二輪：前四關仍然全勝，一轉的三招再降兩成（連射 9、貫穿箭 30、箭雨 13），普攻的箭也比劍士的揮砍低一點（10）。
// 第四輪：再降一成（連射 8、貫穿箭 27、箭雨 12）。第 4 關對傷害很敏感（降兩成只剩五成勝率），第 2、3 關則幾乎不受影響。
// 第五輪：補上其餘終極技之後第 6 關只剩四成勝率，三轉的兩招調高一點（追風箭 18→22、穹光矢 45→55）。
// 2026-12-01 傷害平衡（兩個職業同樣的設定檔各跑 5 場比每秒輸出）：
//   一轉的三招：箭雨佔四成、連射只有一成多 → 連射 8→9、箭雨 12→11，三招的比重拉近。
//   三轉：遊俠的輸出只有劍士的七成，而且穹光矢一招就佔了一半、追風箭不到一成
//   → 追風箭 22→36、每次 5→6 支、冷卻 8→7 秒；穹光矢 55→62。
Object.assign(BASE_DMG, { volley: 9, barrage: 4, snipe: 27, rain: 11, ember: 4, windarrow: 36, skyshot: 62 });
const RG_BASIC = 10;
// 射程（第三輪下修：普攻 420→340、連射 460→380、箭雨的瞄準距離 520→420）：有裝備後在第 2 到 4 關幾乎不掉血，射程短一點才需要走位。
const RG_RANGE = 340, RG_VOLLEY_RANGE = 380, RG_SNIPE_RANGE = 600, RG_RAIN_AIM = 420, RG_RAIN_R = 90, RG_RAIN_DELAY = 0.45, RG_EMBER_TIME = 3;
const RG_MOVE = [0.10, 0.15, 0.20];   // 職業特性：移動中的增傷（遊俠、神射手、穿雲獵手）
const RG_STAR_TIME = 5, RG_STAR_R = 180, RG_STAR_SLOW = 0.7, RG_STAR_VULN = 0.12;

Object.assign(SKILLS, {
  // ---- 連射流 ----
  volley: { name: '連射', school: '連射流', role: '主攻', icon: 'icon_volley.webp', desc: `朝最近的敵人快速射一箭，可穿透 1 個敵人，射程 ${RG_VOLLEY_RANGE}，傷害 ${BASE_DMG.volley}，冷卻 ${BASE_CD.volley} 秒`, ups: { dmg: 0.2, cdr: 0.05, count: 1, pierce: 1 } },
  multi: { name: '多重箭', school: '連射流', role: '輔助', needs: 'volley', icon: 'icon_multi.webp', desc: '每第 3 次連射，額外向兩側各多射一箭', ups: { dmg: 0.2 } },
  volleyM: { name: '連射精通', school: '連射流', role: '強化', needs: 'volley', icon: 'icon_volley_mastery.webp', desc: '攻擊速度 +15%', ups: { aspd: 0.03 } },
  barrage: { name: '箭幕', school: '連射流', role: '奧義', needs: 'volley', icon: 'icon_barrage.webp', desc: `每 ${BASE_CD.barrage} 秒向四周射出一圈箭，共 12 支，每支傷害 ${BASE_DMG.barrage}`, ups: { dmg: 0.2, count: 2 } },
  // ---- 狙擊流 ----
  snipe: { name: '貫穿箭', school: '狙擊流', role: '主攻', icon: 'icon_snipe.webp', desc: `朝最近的敵人射出貫穿整條直線的重箭，射程 ${RG_SNIPE_RANGE}，傷害 ${BASE_DMG.snipe}，冷卻 ${BASE_CD.snipe} 秒`, ups: { dmg: 0.2, cdr: 0.05, range: 0.1, crit: 0.05 } },
  eagle: { name: '鷹眼', school: '狙擊流', role: '輔助', needs: 'snipe', icon: 'icon_eagle.webp', desc: '敵人離自己越遠，受到你的傷害越高；距離 400 以上時 +30%', ups: { far: 0.05 } },
  snipeM: { name: '狙擊精通', school: '狙擊流', role: '強化', needs: 'snipe', icon: 'icon_snipe_mastery.webp', desc: '貫穿箭的爆擊率 +25%', ups: { crit: 0.05 } },
  heartshot: { name: '穿心', school: '狙擊流', role: '奧義', needs: 'snipe', icon: 'icon_heartshot.webp', desc: '貫穿箭每穿過一個敵人，對後面敵人的傷害 +15%，最多 +150%', ups: { stack: 0.03 } },
  // ---- 箭雨流 ----
  rain: { name: '箭雨', school: '箭雨流', role: '主攻', icon: 'icon_rain.webp', desc: `在敵人最密集的地方落下箭雨，半徑 ${RG_RAIN_R}，傷害 ${BASE_DMG.rain}，冷卻 ${BASE_CD.rain} 秒`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 } },
  ember: { name: '燃燒箭', school: '箭雨流', role: '輔助', needs: 'rain', icon: 'icon_ember.webp', desc: `箭雨的落點留下持續 ${RG_EMBER_TIME} 秒的火焰，範圍內的敵人每 0.5 秒受 ${BASE_DMG.ember} 傷害`, ups: { burn: 0.2, dur: 0.5 } },
  rainM: { name: '箭雨精通', school: '箭雨流', role: '強化', needs: 'rain', icon: 'icon_rain_mastery.webp', desc: '箭雨的半徑 +25%', ups: { area: 0.05 } },
  storm: { name: '暴風箭雨', school: '箭雨流', role: '奧義', needs: 'rain', icon: 'icon_storm.webp', desc: '箭雨改為持續 2 秒，每 0.5 秒落下一波，每波傷害是原本的 50%', ups: { dur: 0.5 } },
  // ---- 穿雲獵手（三轉）專屬：追風箭（天羽流）、穹光矢（天穹流）放主動欄；星隕陣（天隕流）放輔助欄 ----
  windarrow: { name: '追風箭', school: '天羽流', role: '主攻', job3: true, icon: 'icon_windarrow.webp', desc: `每 ${BASE_CD.windarrow} 秒放出 6 支會自己追蹤敵人的箭，每支 ${BASE_DMG.windarrow} 傷害`, ups: { dmg: 0.2, cdr: 0.05, count: 1 } },
  skyshot: { name: '穹光矢', school: '天穹流', role: '主攻', job3: true, icon: 'icon_skyshot.webp', desc: `每 ${BASE_CD.skyshot} 秒朝敵人最密集的方向射出一道貫穿全場的光矢，寬 70，傷害 ${BASE_DMG.skyshot}`, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 } },
  starfield: { name: '星隕陣', school: '天隕流', role: '輔助', job3: true, icon: 'icon_starfield.webp', desc: `每 ${BASE_CD.starfield} 秒在敵人最密集的地方展開星隕陣 ${RG_STAR_TIME} 秒（半徑 ${RG_STAR_R}）：裡面的敵人緩速 30%，並多受 12% 傷害`, ups: { cdr: 0.06, area: 0.1, dur: 0.5, vuln: 0.03 } },
});
Object.assign(UP_LABEL, { pierce: '穿透', aspd: '攻擊速度', far: '遠距增傷', burn: '火焰傷害', stack: '每穿過一個敵人的增傷' });
PASSIVES.bowheart = { name: '弓心', tag: '穿雲獵手被動', job3: true, cls: 'ranger', icon: 'icon_passive_bowheart.webp', desc: '爆擊率 +3%、爆擊傷害 +10%', unit: v => `爆擊率 +${pct(0.03 * v)}、爆擊傷害 +${pct(0.10 * v)}`, maxed: () => G.st.crit >= 0.6 && G.st.critDmg >= 4 };
CLS_ORDER.ranger = { skills: ['volley', 'multi', 'volleyM', 'barrage', 'snipe', 'eagle', 'snipeM', 'heartshot', 'rain', 'ember', 'rainM', 'storm'], support: ['multi', 'eagle', 'ember', 'aegis', 'breath', 'daunt', 'stride', 'starfield'], saint: ['windarrow', 'skyshot', 'starfield'] };

// 同一張卡在不同職業顯示不同的名字、圖示與說明（普攻、通用輔助技、職業被動）。
function rgIs() { return heroClass() === 'ranger'; }
function rgSwap(obj, key, mine) { const base = obj[key]; Object.defineProperty(obj, key, { get: () => rgIs() ? mine : base, enumerable: true, configurable: true }); }
rgSwap(SKILLS.basic, 'icon', 'icon_basic_bow.webp');
rgSwap(SKILLS.basic, 'desc', `朝最近的敵人射一箭，一次只射 1 個目標（每抽到一張「攻擊目標」多射 1 個，沒有上限），射程 ${RG_RANGE}，傷害 ${RG_BASIC}，冷卻 ${BASE_CD.basic} 秒`);
for (const id of ['breath', 'daunt', 'stride', 'aegis']) rgSwap(SKILLS[id], 'school', '遊俠');
// 劍士的「劍氣護體」在遊俠身上是「風障」：做法一樣（一層臨時護盾），名字、圖示、說明不同。
rgSwap(SKILLS.aegis, 'name', '風障'); rgSwap(SKILLS.aegis, 'icon', 'icon_sup_windguard.webp');
rgSwap(SKILLS.aegis, 'desc', `每 ${BASE_CD.aegis} 秒在身邊捲起一層 ${AEGIS_BASE} 點的風障（臨時護盾，先扣這一層，不會疊加）`);
rgSwap(PASSIVES.edge, 'name', '弓術修練');
rgSwap(PASSIVES.thirst, 'name', '血矢');

// 終極技（那一招升到 5 級後才會出現）。普攻的終極技兩個職業不一樣。
Object.assign(ULTS, {
  volley: { name: '爆裂箭', desc: '每第 5 次連射，主箭換成爆裂箭：命中時爆炸，半徑 90、傷害 300%', icon: 'ult_volley.webp' },
  snipe: { name: '回馬箭', desc: '貫穿箭飛到盡頭後折返飛回來，回程再造成 70% 傷害', icon: 'ult_snipe.webp' },
  rain: { name: '天羅', desc: '箭雨落下前先把周圍（半徑 1.6 倍）的敵人往中心拉，被箭雨打中的敵人定身 0.6 秒', icon: 'ult_rain.webp' },
  // 輔助卡與強化卡的終極技（和劍士一樣，每一張技能卡都有自己的終極技）
  multi: { name: '散華', desc: '多重箭觸發時，兩側各再多射一支（一共多射 4 支）', icon: 'ult_multi.webp' },
  volleyM: { name: '疾風連弩', desc: '每第 3 次連射立刻補射一輪，補射的箭傷害 60%', icon: 'ult_volleyM.webp' },
  eagle: { name: '鷹擊', desc: '箭命中距離 300 以上的敵人時，額外有 20% 機率爆擊', icon: 'ult_eagle.webp' },
  snipeM: { name: '破甲箭', desc: '被貫穿箭射中的敵人易傷 4 秒，受到的所有傷害 +12%', icon: 'ult_snipeM.webp' },
  ember: { name: '烈焰爆', desc: '燃燒箭的火焰熄滅時爆炸一次，對範圍內的敵人造成 6 倍的火焰傷害', icon: 'ult_ember.webp' },
  rainM: { name: '餘波', desc: '箭雨落地 0.6 秒後，外圈（1.5 倍半徑）再落下一波，傷害 50%', icon: 'ult_rainM.webp' },
});
ULT_EVERY.volleyM = 3;
rgSwap(ULTS.basic, 'name', '三連矢'); rgSwap(ULTS.basic, 'desc', '每第 4 下普攻改成一次射出 3 支箭，每支傷害 200%'); rgSwap(ULTS.basic, 'icon', 'ult_basic_bow.webp');
ULT_EVERY.volley = 5;

// ---------- 小工具 ----------
function rgPierce() { return G.P.job >= 1 ? 1 : 0; }   // 神射手起：箭多穿透 1 個敵人
// 這一系的卡每持有一張，那一系的傷害就提高（連射之心、箭雨之心）；加上三轉分支的修練。
function rgExtra(id) {
  const b = SKILL_BRANCH[id]; let v = 0;
  if (b && tl(b, 'bmastery') && b !== 'snipe') v += 0.015 * tl(b, 'bmastery') * Math.min(4, CLS_ORDER.ranger.skills.filter(k => SKILL_BRANCH[k] === b && G.skills[k]).length);
  if (id === 'windarrow') v += 0.10 * tl('volley3', 'sig');
  if (id === 'skyshot') v += 0.10 * tl('snipe3', 'sig');
  if (id === 'barrage') v += talentDmg('volley');
  return v;
}
// 敵人最密集的地方：在射程內找「周圍 r 內同伴最多」的那一隻（最多看 40 隻，免得太慢）。
function rgDensest(range, r) {
  const P = G.P, cand = [];
  for (const e of G.enemies) { if (!e.dead && !e.under && Math.hypot(e.x - P.x, e.y - P.y) <= range + e.r) cand.push(e); }
  if (!cand.length) return null;
  let best = null, bn = -1;
  const step = Math.max(1, Math.floor(cand.length / 40));
  for (let i = 0; i < cand.length; i += step) {
    const c = cand[i]; let n = c.rank ? 3 : c.elite ? 1.5 : 0;
    for (const o of cand) if (Math.hypot(o.x - c.x, o.y - c.y) <= r) n++;
    if (n > bn) { bn = n; best = c; }
  }
  return best;
}
// 射出一支箭。o：id 哪一招、base 基礎傷害、range 射程、pierce 還能穿透幾個、w 判定半徑、v 速度，其餘是各招自己的旗標。
function rgShoot(ang, o) {
  const P = G.P;
  G.arrows.push(Object.assign({ x: P.x + Math.cos(ang) * 14, y: P.y + Math.sin(ang) * 14, ang, v: 760, w: 8, left: o.range, pierce: 0, hit: new Set(), n: 0, t: 0 }, o));
}
function rgBoom(x, y, r, base, id, extra) {
  for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - x, e.y - y) <= r + e.r) hitEnemy(e, base, id, false, extra);
  addRing(x, y - 10, 12, r, 0.3, '#ffb347', 7); addParts(x, y - 10, 14, '#ffd27a', 280, 0.4, 5); shake(3); SFX.play('impact');
}

// ---------- 掛點 ----------
CLS_HOOK.ranger = {
  start() {
    G.arrows = []; G.rains = []; G.embers = []; G.rbeams = []; G.star = null; G.rgKills = 0;
    if (tl('volley', 'headstart') >= 1) {
      const w = G.skills.volley = mkSkill(); G.branchGot.volley = true;
      if (tl('volley', 'headstart') >= 2) { w.level = 2; w.b.dmg = 0.2; w.picks.dmg = 0.2; }
    }
  },
  // 數值：先把劍士的固定傷害加成拿掉（遊俠的特性是移動中的增傷，算在 hitMult），再加上遊俠天賦與被動給的。
  stats(st) {
    const P = G.P, j = P.job, flat = j >= 2 ? 0.20 : j ? 0.15 : 0.10, S = G.skills;
    const dmg = 0.02 * (tl('snipe', 'specB') + tl('rain', 'specA')) + advSum('rain', 'stat', ADV_STAT.rain[1], ADV_STAT.rain[2]) + 0.015 * tl('volley3', 'extra') * ownedIn('主動')
      + (G.t - G.t0 < 30 ? 0.10 * tl('rain', 'headstart') : 0) - flat;
    st.phys += dmg; st.magic += dmg;
    st.crit = Math.min(0.6, st.crit + 0.01 * tl('volley', 'specB') + advSum('snipe', 'stat', ADV_STAT.snipe[1], ADV_STAT.snipe[2]) + 0.03 * passive('bowheart') + (P.focus ? 0.08 * tl('snipe', 'affinity') : 0));
    st.critDmg = Math.min(4, st.critDmg + 0.06 * tl('snipe', 'specA') + 0.06 * tl('snipe2', 'sig') + 0.08 * tl('snipe3', 'extra') + 0.10 * passive('bowheart'));
    st.atkSpeed = Math.min(2, st.atkSpeed + 0.02 * (tl('volley', 'specA') + tl('rain', 'specB')) + advSum('volley', 'stat', ADV_STAT.volley[1], ADV_STAT.volley[2])
      + (S.volleyM ? (0.15 + S.volleyM.b.aspd) * (1 + talentEff('volleyM')) : 0));
    st.speed = st.speed * CLASS_DEF.ranger.speed / 200 + CLASS_DEF.ranger.speed * (0.03 * tl('volley2', 'sig') + (P.moving ? 0.03 * tl('volley', 'affinity') : 0));
  },
  // 依情況的增傷（加在一起）：移動中、鷹眼、先手、獵王。
  hitMult(e, id) {
    const P = G.P, S = G.skills; let m = 0;
    if (P.moving) m += RG_MOVE[Math.min(2, P.job)];
    if (S.eagle) m += Math.min(1, Math.hypot(e.x - P.x, e.y - P.y) / 400) * (0.30 + S.eagle.b.far) * (1 + talentEff('eagle'));
    if (tl('snipe', 'headstart') && e.hp >= e.maxHp) m += 0.15 * tl('snipe', 'headstart');
    if (id === 'snipe' && (e.elite || e.rank)) m += 0.06 * tl('snipe', 'bmastery');
    return m;
  },
  kill() {
    const lv = tl('rain', 'affinity');
    if (lv && ++G.rgKills >= 20) { G.rgKills = 0; const v = G.st.maxHp * 0.02 * lv; G.P.hp = Math.min(G.st.maxHp, G.P.hp + v); G.nums.push({ x: G.P.x, y: G.P.y - 70, text: '+' + Math.round(v), t: 0, own: true }); }
  },
  skills(dt) {
    const P = G.P, S = G.skills, st = G.st;
    let s, e;
    // 普攻：朝最近的敵人射一箭；「攻擊目標」每多 1，就多射一個不同的敵人。
    s = S.basic;
    if (s.cd <= 0) {
      const range = RG_RANGE * (1 + s.b.area);
      e = nearest(range);
      if (e) {
        const list = G.enemies.filter(o => !o.dead && !o.under && Math.hypot(o.x - P.x, o.y - P.y) - o.r <= range).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y)).slice(0, basicTargets());
        const triple = s.ult && ultTick('basic');
        for (const o of list) {
          const ang = Math.atan2(o.y - P.y, o.x - P.x);
          if (triple) for (const d of [-0.16, 0, 0.16]) rgShoot(ang + d, { id: 'basic', base: RG_BASIC * 2, range: range * ultA('basic'), pierce: rgPierce() + 1, big: true });
          else rgShoot(ang, { id: 'basic', base: RG_BASIC, range, pierce: rgPierce() });
        }
        SFX.play(triple ? 'bowheavy' : 'bow'); s.cd = cooldown('basic'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
      }
    }
    // 連射
    if ((s = S.volley) && s.cd <= 0) {
      const range = RG_VOLLEY_RANGE * (1 + 0.10 * tl('volley', 'expand'));
      if ((e = nearest(range))) {
        const ang = Math.atan2(e.y - P.y, e.x - P.x), n = 1 + s.b.count, extra = rgExtra('volley');
        s.n++; s.hits = 0;
        const boom = s.ult && ultTick('volley');
        for (let i = 0; i < n; i++) rgShoot(ang + (i - (n - 1) / 2) * 0.14, { id: 'volley', base: BASE_DMG.volley, range, pierce: 1 + s.b.pierce + rgPierce(), extra, boom: boom && i === Math.floor((n - 1) / 2), big: boom && i === Math.floor((n - 1) / 2) });
        if (S.multi && s.n % 3 === 0) for (const d of (S.multi.ult ? [-0.58, -0.3, 0.3, 0.58] : [-0.42, 0.42])) rgShoot(ang + d, { id: 'volley', base: BASE_DMG.volley * (1 + S.multi.b.dmg) * (1 + talentEff('multi')), range, pierce: 1 + s.b.pierce + rgPierce(), extra });
        // 疾風連弩（終極技）：立刻補射一輪。
        if (hasUlt('volleyM') && ultTick('volleyM')) for (let i = 0; i < n; i++) rgShoot(ang + (i - (n - 1) / 2) * 0.14 + 0.07, { id: 'volley', base: BASE_DMG.volley * 0.6 * ultA('volleyM'), range, pierce: 1 + s.b.pierce + rgPierce(), extra, v: 680 });
        SFX.play('bow'); s.cd = cooldown('volley'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
        // 連珠：有機率立刻再射一次（不會連續觸發）。
        if (!s.echoed && Math.random() < 0.08 * tl('volley', 'specA2')) { s.cd = 0.16; s.echoed = true; }
        else s.echoed = false;
      }
    }
    // 箭幕（奧義）：向四周射一圈。附近有敵人才放。
    if ((s = S.barrage) && s.cd <= 0 && nearest(320)) {
      const n = 12 + s.b.count, a0 = rand(0, Math.PI * 2), extra = rgExtra('barrage');
      for (let i = 0; i < n; i++) rgShoot(a0 + i / n * Math.PI * 2, { id: 'barrage', base: BASE_DMG.barrage, range: 380, pierce: 1 + rgPierce(), extra });
      SFX.play('bowheavy'); s.cd = cooldown('barrage'); addRing(P.x, P.y - 10, 10, 60, 0.25, '#bfe8a8', 5);
    }
    // 貫穿箭
    if ((s = S.snipe) && s.cd <= 0) {
      const range = RG_SNIPE_RANGE * (1 + s.b.range) * (1 + 0.10 * tl('snipe', 'expand'));
      if ((e = nearest(range))) {
        const ang = Math.atan2(e.y - P.y, e.x - P.x), hl = tl('snipe', 'haste');
        const n = 1 + (hl && ++s.m % 4 === 0 ? hl : 0), M = S.snipeM;
        for (let i = 0; i < n; i++) rgShoot(ang + (i - (n - 1) / 2) * 0.12, { id: 'snipe', base: BASE_DMG.snipe, range, pierce: Infinity, w: 13 * ultA('snipe'), v: 980, heavy: true,
          crit: !!M && Math.random() < (0.25 + M.b.crit) * (1 + talentEff('snipeM')), ret: s.ult, stack: S.heartshot ? (0.15 + S.heartshot.b.stack) * (1 + talentEff('heartshot')) : 0 });
        SFX.play('bowheavy'); s.cd = cooldown('snipe'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1; shake(2);
      }
    }
    // 箭雨
    if ((s = S.rain) && s.cd <= 0) {
      const M = S.rainM, r = RG_RAIN_R * st.area * (1 + s.b.area) * (1 + 0.06 * tl('rain', 'expand') + 0.05 * tl('rain2', 'sig')) * (M ? 1 + (0.25 + M.b.area) * (1 + talentEff('rainM')) : 1);
      if ((e = rgDensest(RG_RAIN_AIM, r))) { rgRain(e.x, e.y, r, false); s.cd = cooldown('rain'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1; }
    }
    // ---- 穿雲獵手專屬 ----
    // 追風箭：一次放出好幾支會自己追蹤的箭。
    if ((s = S.windarrow) && s.cd <= 0) {
      const near = G.enemies.filter(o => !o.dead && !o.under && Math.hypot(o.x - P.x, o.y - P.y) <= 520);
      if (near.length) {
        const n = hitShown('windarrow'), extra = rgExtra('windarrow');
        for (let i = 0; i < n; i++) rgShoot(-Math.PI / 2 + (i - (n - 1) / 2) * 0.5, { id: 'windarrow', base: BASE_DMG.windarrow, range: 900, pierce: rgPierce(), v: 520, home: near[Math.floor(Math.random() * near.length)], extra, glow: '#9ff0c8' });
        SFX.play('gust'); s.cd = cooldown('windarrow');
      }
    }
    // 穹光矢：一道貫穿全場的光，立刻命中整條線上的敵人。
    if ((s = S.skyshot) && s.cd <= 0 && (e = rgDensest(560, 120))) {
      const ang = Math.atan2(e.y - P.y, e.x - P.x), w = 70 * st.area * (1 + s.b.area), len = 1000, cx = Math.cos(ang), cy = Math.sin(ang), extra = rgExtra('skyshot');
      for (const o of G.enemies) {
        if (o.dead) continue;
        const dx = o.x - P.x, dy = o.y - P.y, along = dx * cx + dy * cy;
        if (along < -o.r || along > len) continue;
        if (Math.abs(dx * cy - dy * cx) <= w / 2 + o.r) hitEnemy(o, BASE_DMG.skyshot, 'skyshot', false, extra);
      }
      G.rbeams.push({ x: P.x, y: P.y - 18, ang, w, len, t: 0 }); SFX.play('skyshot'); shake(5); s.cd = cooldown('skyshot'); P.atkT = 0; P.facing = e.x < P.x ? -1 : 1;
    }
    // 星隕陣：定點的削弱區域。
    if ((s = S.starfield) && s.cd <= 0 && (e = rgDensest(520, RG_STAR_R))) {
      G.star = { x: e.x, y: e.y, r: RG_STAR_R * st.area * (1 + s.b.area), t: 0, dur: RG_STAR_TIME + s.b.dur + 0.6 * tl('rain3', 'sig'), vuln: RG_STAR_VULN + s.b.vuln };
      SFX.play('starfield'); s.cd = cooldown('starfield'); addRing(e.x, e.y, 20, G.star.r, 0.5, '#ffd27a', 6);
    }
    // ---- 通用輔助技（和劍士共用同一套做法） ----
    if ((s = S.aegis)) {   // 風障
      s.cd -= dt;
      const v = AEGIS_BASE + s.b.shield;
      if (s.cd <= 0 && P.extraShield < v) { P.extraShield = v; s.cd = cooldown('aegis'); SFX.play('gust'); addRing(P.x, P.y, 14, 64, 0.45, '#a8f0c8', 7, true); addParts(P.x, P.y - 20, 10, '#d6ffe6', 180, 0.5, 4); }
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
        for (const o of G.enemies) {
          if (o.dead || Math.hypot(o.x - P.x, o.y - P.y) > r + o.r) continue;
          stunEnemy(o, DAUNT_STUN); o.vuln = Math.max(o.vulnT > 0 && o.vuln ? o.vuln : 0, DAUNT_VULN + s.b.vuln); o.vulnT = 4; any = true;
        }
        if (any) { s.cd = cooldown('daunt'); SFX.play('roar'); addRing(P.x, P.y, 20, r, 0.4, '#e0503a', 8); addRing(P.x, P.y, 10, r * 0.7, 0.5, 'rgba(255,220,120,.8)', 4); shake(3); }
      }
    }
    if ((s = S.stride)) {
      s.cd -= dt;
      if (s.cd <= 0 && P.moving) { G.buffs.gale = Math.max(G.buffs.gale, 3 + s.b.dur); s.cd = cooldown('stride'); SFX.play('dash'); addParts(P.x, P.y, 10, '#a8f0e0', 220, 0.4, 4); recalc(); }
    }
  },
  tick(dt) {
    const S = G.skills;
    // 開場火力：30 秒到了要重算一次數值。
    if (!G.rgHs && G.t - G.t0 >= 30) { G.rgHs = true; if (tl('rain', 'headstart')) recalc(); }
    // 箭
    for (const a of G.arrows) {
      a.t += dt;
      if (a.home) {   // 追蹤：目標死了就換一個最近的
        if (a.home.dead) { let bd = 400, b = null; for (const o of G.enemies) { if (o.dead || a.hit.has(o)) continue; const d = Math.hypot(o.x - a.x, o.y - a.y); if (d < bd) { bd = d; b = o; } } a.home = b; }
        if (a.home) { const want = Math.atan2(a.home.y - a.y, a.home.x - a.x); let d = want - a.ang; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; a.ang += Math.max(-7 * dt, Math.min(7 * dt, d)); }
      }
      const step = a.v * dt;
      a.x += Math.cos(a.ang) * step; a.y += Math.sin(a.ang) * step; a.left -= step;
      for (const e of G.enemies) {
        if (e.dead || e.under || a.hit.has(e)) continue;
        if (Math.hypot(e.x - a.x, e.y - a.y) > a.w + e.r + 4) continue;
        a.hit.add(e);
        const far = hasUlt('eagle') && Math.hypot(e.x - G.P.x, e.y - G.P.y) >= 300 && Math.random() < 0.2 * ultA('eagle');   // 鷹擊
        const res = hitEnemy(e, a.base * (a.back ? 0.7 : 1), a.id, a.crit || far, (a.extra || 0) + (a.stack ? Math.min(1.5, a.stack * a.n) : 0));
        a.n++;
        if (a.id === 'volley') {
          const sv = S.volley;
          if (sv && tl('volley', 'haste') && sv.hits < 5) { sv.hits++; sv.cd *= 1 - 0.02 * tl('volley', 'haste'); }   // 順手
          if (!a.bounced && Math.random() < 0.10 * tl('volley', 'specB2')) {   // 彈射
            let bd = 220, b = null; for (const o of G.enemies) { if (o.dead || o === e || a.hit.has(o)) continue; const d = Math.hypot(o.x - e.x, o.y - e.y); if (d < bd) { bd = d; b = o; } }
            if (b) G.arrows.push({ x: e.x, y: e.y, ang: Math.atan2(b.y - e.y, b.x - e.x), v: 760, w: 8, left: 260, pierce: 0, hit: new Set([e]), n: 0, t: 0, id: 'volley', base: a.base * 0.5, extra: a.extra, bounced: true });
          }
        }
        if (a.id === 'snipe') {
          if (hasUlt('snipeM') && !e.dead) { e.vulnT = 4; e.vuln = Math.max(e.vuln || 0, 0.12 * ultA('snipeM')); }   // 破甲箭
          if (e.dead && S.snipe && Math.random() < 0.12 * tl('snipe', 'specA2')) S.snipe.cd = Math.min(S.snipe.cd, 0.05);   // 獵殺
          if (res && res.crit && tl('snipe', 'specB2') && !e.dead) { e.vulnT = 3; e.vuln = Math.max(e.vuln || 0, 0.04 * tl('snipe', 'specB2')); }   // 碎甲
        }
        if (a.boom) { a.boom = false; rgBoom(e.x, e.y, 90 * ultA('volley'), BASE_DMG.volley * 3, 'volley', a.extra); }
        if (a.pierce <= 0) { a.left = 0; break; }
        a.pierce--;
      }
      // 回馬箭：飛到盡頭折返一次。
      if (a.left <= 0 && a.ret && !a.back && a.pierce > 0) { a.back = true; a.ang += Math.PI; a.left = a.range; a.hit = new Set(); a.n = 0; }
    }
    G.arrows = G.arrows.filter(a => a.left > 0);
    // 箭雨：延遲一下才落地；暴風箭雨是連續好幾波。
    for (const r of G.rains) {
      r.t += dt;
      while (r.waves > 0 && r.t >= r.next) {
        r.next += 0.5; r.waves--;
        const sr = S.rain; let hits = 0;
        for (const e of G.enemies) {
          if (e.dead || e.under || Math.hypot(e.x - r.x, e.y - r.y) > r.r + e.r) continue;
          hitEnemy(e, BASE_DMG.rain * r.ratio, 'rain', false, r.extra); hits++;
          if (e.dead) continue;
          if (tl('rain', 'specB2')) { e.slowT = 1.5; e.slowK = 1 - 0.1 * tl('rain', 'specB2'); }   // 釘地
          if (r.net) stunEnemy(e, 0.6);
        }
        if (r.first) {
          r.first = false;
          if (sr && tl('rain', 'haste')) sr.cd *= 1 - 0.01 * tl('rain', 'haste') * Math.min(10, hits);   // 密集
          if (!r.echo && Math.random() < 0.08 * tl('rain', 'specA2')) rgRain(r.x, r.y, r.r, true);   // 追加
          if (hasUlt('rainM') && !r.outer) G.rains.push({ x: r.x, y: r.y, r: r.r * 1.5 * ultA('rainM'), t: 0, next: 0.6, waves: 1, ratio: 0.5 * r.ratio, first: false, echo: true, outer: true, net: false, extra: r.extra, dur: 0, seeds: r.seeds });   // 餘波
          if (S.ember) G.embers.push({ x: r.x, y: r.y, r: r.r, t: 0, tick: 0.5, dur: RG_EMBER_TIME + S.ember.b.dur + (r.dur || 0), base: BASE_DMG.ember * (1 + S.ember.b.burn) * (1 + talentEff('ember')) });
        }
        addRing(r.x, r.y, r.r * 0.3, r.r, 0.25, '#e8f4c8', 5); addParts(r.x, r.y - 6, 10, '#d8e8a8', 200, 0.3, 3); SFX.play('arrowrain'); shake(2);
      }
    }
    G.rains = G.rains.filter(r => r.waves > 0 || r.t < r.next + 0.2);
    // 燃燒箭留下的火
    for (const f of G.embers) {
      f.t += dt; f.tick -= dt;
      if (f.tick <= 0) { f.tick += 0.5; for (const e of G.enemies) if (!e.dead && !e.under && Math.hypot(e.x - f.x, e.y - f.y) <= f.r + e.r) hitEnemy(e, f.base, 'ember', false, rgExtra('ember')); }
    }
    if (hasUlt('ember')) for (const f of G.embers) if (f.t >= f.dur) rgBoom(f.x, f.y, f.r * ultA('ember'), f.base * 6, 'ember', rgExtra('ember'));   // 烈焰爆
    G.embers = G.embers.filter(f => f.t < f.dur);
    // 星隕陣
    const z = G.star;
    if (z) {
      z.t += dt;
      for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - z.x, e.y - z.y) <= z.r + e.r) { e.slowT = Math.max(e.slowT || 0, 0.3); e.slowK = RG_STAR_SLOW; e.vuln = Math.max(e.vulnT > 0 && e.vuln ? e.vuln : 0, z.vuln); e.vulnT = Math.max(e.vulnT || 0, 0.3); }
      if (z.t >= z.dur) G.star = null;
    }
    for (const b of G.rbeams) b.t += dt;
    G.rbeams = G.rbeams.filter(b => b.t < 0.35);
  },
  draw() {
    const now = G.t;
    // 星隕陣
    const z = G.star, zi = img('fx_starfield.webp');
    if (z) {
      const k = Math.min(1, z.t / 0.3) * Math.min(1, (z.dur - z.t) / 0.4);
      ctx.save(); ctx.translate(z.x, z.y); ctx.scale(1, 0.72); ctx.globalAlpha = 0.5 * k;
      if (ready(zi)) { ctx.rotate(now * 0.25); ctx.drawImage(zi, -z.r, -z.r, z.r * 2, z.r * 2); }
      else { ctx.fillStyle = 'rgba(255,214,120,.16)'; ctx.strokeStyle = 'rgba(255,214,120,.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, z.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    // 燃燒箭的火
    const fi = img('fx_ember.webp');
    for (const f of G.embers) {
      const k = Math.min(1, f.t / 0.2) * Math.min(1, (f.dur - f.t) / 0.5);
      ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, 0.7); ctx.globalAlpha = (0.6 + 0.12 * Math.sin(now * 12 + f.x)) * k;
      if (ready(fi)) ctx.drawImage(fi, -f.r, -f.r, f.r * 2, f.r * 2);
      else { const g = ctx.createRadialGradient(0, 0, f.r * 0.1, 0, 0, f.r); g.addColorStop(0, 'rgba(255,200,90,.85)'); g.addColorStop(0.6, 'rgba(240,110,40,.5)'); g.addColorStop(1, 'rgba(200,60,20,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, f.r, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    // 箭雨：落點的圈，加上從天上落下來的箭。
    const ai = img('fx_arrow.webp');
    for (const r of G.rains) {
      const pre = r.t < RG_RAIN_DELAY;
      ctx.save(); ctx.translate(r.x, r.y); ctx.scale(1, 0.7);
      ctx.strokeStyle = 'rgba(60,40,20,.55)'; ctx.fillStyle = 'rgba(60,40,20,.14)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.arc(0, 0, r.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
      for (let i = 0; i < r.seeds.length; i++) {
        const sd = r.seeds[i], ph = ((r.t * 2.4 + sd[2]) % 1), fall = pre ? Math.min(1, r.t / RG_RAIN_DELAY + sd[2] * 0.3) : ph;
        const x = r.x + sd[0] * r.r, gy = r.y + sd[1] * r.r * 0.7, y = gy - (1 - fall) * 260;
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 2 + 0.12); ctx.globalAlpha = 0.9;
        if (ctx.skillFrame) ctx.skillFrame(ai.file, 7, 0, 0, 39, Math.floor(fall * 11));
        else rgArrowShape(ai, 32, false, null);
        ctx.restore();
      }
    }
    // 穹光矢
    for (const b of G.rbeams) {
      const k = 1 - b.t / 0.35;
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.ang); ctx.globalAlpha = k;
      const g = ctx.createLinearGradient(0, -b.w / 2, 0, b.w / 2); g.addColorStop(0, 'rgba(160,220,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(160,220,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, -b.w / 2 * (0.6 + 0.4 * k), b.len, b.w * (0.6 + 0.4 * k));
      ctx.fillStyle = 'rgba(190,235,255,.9)'; ctx.fillRect(0, -3, b.len, 6);
      ctx.restore();
    }
    // 箭
    for (const a of G.arrows) {
      ctx.save(); ctx.translate(a.x, a.y - 18); ctx.rotate(a.ang);
      if (ctx.skillFrame) ctx.skillFrame(ai.file, artSlot(clsOrder(), a.id, jobTier() > 0), 0, 0, a.heavy ? 82 : a.big ? 65 : 52);
      else rgArrowShape(ai, a.heavy ? 58 : a.big ? 46 : 36, a.heavy, a.glow || (a.boom ? '#ff9a3c' : a.heavy ? '#bfe0ff' : null));
      ctx.restore();
    }
  },
};
// 畫一支朝右的箭（原點在箭身中央）。圖畫好了用圖，還沒有就用線條畫。
function rgArrowShape(im, len, heavy, glow) {
  if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 14; }
  if (ready(im)) { ctx.drawImage(im, -len / 2, -len / 2, len, len); ctx.shadowBlur = 0; return; }
  const h = len / 2;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#211a17'; ctx.lineWidth = heavy ? 6 : 5; ctx.beginPath(); ctx.moveTo(-h, 0); ctx.lineTo(h - 4, 0); ctx.stroke();
  ctx.strokeStyle = heavy ? '#dfeeff' : '#d8b98a'; ctx.lineWidth = heavy ? 3 : 2.4; ctx.beginPath(); ctx.moveTo(-h, 0); ctx.lineTo(h - 4, 0); ctx.stroke();
  ctx.fillStyle = heavy ? '#ffffff' : '#e9eef2'; ctx.strokeStyle = '#211a17'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(h + 3, 0); ctx.lineTo(h - 7, -5); ctx.lineTo(h - 7, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = heavy ? '#7fb8ff' : '#6fae4a';
  ctx.beginPath(); ctx.moveTo(-h, 0); ctx.lineTo(-h - 5, -5); ctx.lineTo(-h + 5, -5); ctx.lineTo(-h + 9, 0); ctx.lineTo(-h + 5, 5); ctx.lineTo(-h - 5, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0;
}
// 在 (x, y) 下一場箭雨。echo：天賦「追加」多出來的那一場（不會再觸發追加）。
function rgRain(x, y, r, echo) {
  const S = G.skills, st = S.storm, waves = st ? Math.max(2, Math.round((2 + st.b.dur) / 0.5)) : 1, seeds = [];
  for (let i = 0; i < 12; i++) { const a = rand(0, Math.PI * 2), d = Math.sqrt(Math.random()); seeds.push([Math.cos(a) * d, Math.sin(a) * d, Math.random()]); }
  const net = hasUlt('rain');
  if (net) {   // 天羅：先把周圍的敵人往中心拉
    const pr = r * 1.6 * ultA('rain');
    for (const e of G.enemies) if (!e.dead && !e.rank && Math.hypot(e.x - x, e.y - y) <= pr + e.r) e.pull = { x, y, t: RG_RAIN_DELAY };
    addRing(x, y, pr, r * 0.4, RG_RAIN_DELAY, '#bfe8a8', 5);
  }
  G.rains.push({ x, y, r, t: 0, next: RG_RAIN_DELAY, waves, ratio: st ? 0.5 * (1 + talentEff('storm')) : 1, first: true, echo, net, extra: rgExtra('rain'), dur: st ? (waves - 1) * 0.5 : 0, seeds });
}
// 預先載入遊俠的圖
['fx_arrow.webp', 'fx_ember.webp', 'fx_starfield.webp', 'icon_basic_bow.webp'].forEach(img);
for (const id of CLS_ORDER.ranger.skills.concat(CLS_ORDER.ranger.saint)) img(SKILLS[id].icon);
