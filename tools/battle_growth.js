// 進化天賦：每個流派三招基本招，每一轉有一段進化，要先點前一轉的那一段。樹在 growth_trees.js。
// 局內選到這招就直接是進化後的樣子，沒點天賦的就一直是基本招。這裡放共用的規則和法師，其他職業在 growth_職業.js；接在 battle_nodes.js 後面執行。
// 改版前打到一半的那一局（存檔沒有 grow）照舊規則打完。
// 每一段：[圖示用哪一招的, 名字（中英日）, 說明（中英日）]
const GROWTH = {
  ...GROW_MOVES,
  mage: {
    fire: [
      { skill: 'fireball', art: 'fireball', name: ['火球', 'Fireball', '火球'], text: ['丟出火球，打中會爆炸', 'Throws a fireball that explodes', '当たると爆発する火球を放つ'], steps: [
        ['fireM', ['爆裂火球', 'Twin Blast', '爆裂火球'], ['原地再炸一次', 'It explodes a second time', '同じ場所でもう一度爆発する']],
        ['meteor', ['隕石', 'Meteor', '隕石'], ['從天上砸下，更大，還會暈', 'Falls from the sky: bigger, and stuns', '空から落ちて大きくなり、気絶させる']],
        [17, ['隕石雨', 'Meteor Shower', '隕石の雨'], ['再多落 3 顆，最後一顆特別大', '3 more fall, and the last is huge', 'さらに3つ落ち、最後は特大']]] },
      { skill: 'skyfire', art: 'skyfire', name: ['天火', 'Skyfire', '天火'], text: ['3 顆火從天上砸向附近的敵人', '3 flames fall on nearby enemies', '3つの炎が近くの敵に落ちる'], steps: [
        ['burn', ['火海', 'Sea of Fire', '火の海'], ['落點留下火焰，燒 3 秒', 'Leaves fire on the ground for 3 seconds', '落ちた場所が3秒燃える']],
        [18, ['燎原', 'Wildfire', '燎原'], ['敵人著火，還會燒到旁邊的人', 'Enemies catch fire and spread it', '敵が燃え、近くの敵にも燃え移る']],
        [19, ['焚天', 'Scorched Earth', '焦土'], ['著火的敵人走到哪燒到哪，倒下再燒一大片', 'Burning enemies leave a trail of fire', '燃える敵の跡に火が残り、倒れると大きく燃える']]] },
      { skill: 'flamering', art: 20, like: 'burn', cd: 3.4, dmg: 24, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['火環', 'Flame Ring', '炎の輪'], text: ['從腳下往外燒出一圈火', 'A ring of fire bursts out from you', '足元から炎の輪が広がる'], steps: [
        [21, ['雙重火環', 'Double Ring', '二重の輪'], ['再燒一圈更大的', 'A second, larger ring follows', 'さらに大きな2つ目の輪が広がる']],
        [22, ['爆炎環', 'Blast Ring', '爆炎の輪'], ['燒倒的敵人會爆開', 'Enemies it defeats explode', '倒した敵が爆発する']],
        [23, ['烈日', 'Blazing Sun', '烈日'], ['火環再往四周射出 8 顆火球', 'Also fires 8 fireballs all around', 'さらに周囲へ火球を8発放つ']]] },
    ],
    frost: [
      { skill: 'aura', art: 'aura', name: ['冰霜光環', 'Frost Aura', '氷のオーラ'], text: ['身邊的敵人持續受傷、變慢', 'Hurts and slows enemies around you', '周りの敵を傷つけ、遅くする'], steps: [
        ['freeze', ['冰封光環', 'Freezing Aura', '氷結のオーラ'], ['敵人在裡面待 2 秒就會結冰', 'Enemies freeze after 2 seconds inside', '中に2秒いる敵が凍る']],
        ['blizzard', ['暴風雪', 'Blizzard', '吹雪'], ['範圍變大，還會把敵人捲進來', 'Grows wider and pulls enemies in', '範囲が広がり、敵を引き寄せる']],
        [26, ['絕對零度', 'Absolute Zero', '絶対零度'], ['每 8 秒全部結冰，再一起碎開', 'Every 8 seconds all freeze, then shatter', '8秒ごとに全員凍り、一斉に砕ける']]] },
      { skill: 'icelance', art: 27, like: 'frostM', cd: 2.6, dmg: 17, ups: { dmg: 0.2, cdr: 0.05, count: 1, pierce: 1 }, name: ['冰錐', 'Ice Lance', '氷の槍'], text: ['往前射出 3 根冰錐', 'Fires 3 ice lances forward', '前へ氷の槍を3本放つ'], steps: [
        [28, ['追蹤冰錐', 'Seeking Lance', '追尾の槍'], ['會自己追敵人', 'The lances chase enemies', '氷の槍が敵を追う']],
        [29, ['碎裂冰錐', 'Splitting Lance', '砕ける槍'], ['打中後裂成 2 根', 'Each splits in 2 when it hits', '当たると2本に分かれる']],
        [30, ['冰雨', 'Ice Rain', '氷の雨'], ['每次再落下 4 塊冰，砸中會結冰', '4 ice blocks also fall and freeze', '氷塊が4つ落ち、当たると凍る']]] },
      { skill: 'frostfield', art: 'frostfield', dmg: 7, ups: { dmg: 0.2, cdr: 0.06, area: 0.1, dur: 0.5 }, name: ['冰域', 'Frost Field', '氷域'], text: ['展開 5 秒冰域，敵人受傷又變慢', 'A 5-second field that hurts and slows', '5秒間、敵を傷つけ遅くする氷域'], steps: [
        [31, ['冰晶冰域', 'Crystal Field', '氷晶の域'], ['3 顆冰晶繞著轉，會打掉子彈', '3 crystals circle and destroy shots', '氷の結晶3つが回り、弾を消す']],
        [32, ['冰牢', 'Ice Prison', '氷の牢'], ['踏進冰域的敵人會被凍住', 'Enemies who step in are frozen', '氷域に入った敵が凍る']],
        [33, ['永冬', 'Endless Winter', '永遠の冬'], ['冰域結束時，整片炸開', 'The whole field explodes at the end', '氷域が終わると全体が爆発する']]] },
    ],
    bolt: [
      { skill: 'chain', art: 'chain', name: ['連鎖閃電', 'Chain Lightning', '連鎖稲妻'], text: ['閃電在敵人之間跳', 'Lightning jumps between enemies', '稲妻が敵の間を跳ねる'], steps: [
        [24, ['雙重閃電', 'Twin Lightning', '双雷'], ['同時打兩個方向', 'Strikes in two directions at once', '2方向へ同時に放つ']],
        ['thunderstorm', ['雷暴', 'Thunderstorm', '雷嵐'], ['閃電的終點落下大雷，還會暈', 'A stunning thunderbolt falls at the end', '終点に大きな雷が落ち、気絶させる']],
        [25, ['萬雷', 'Myriad Bolts', '万雷'], ['每第 4 次，附近的敵人全被雷打', 'Every 4th cast strikes everyone nearby', '4回ごとに、近くの敵全員に落雷する']]] },
      { skill: 'skybolt', art: 'skybolt', name: ['天雷', 'Skybolt', '天雷'], text: ['劈向敵人最多的地方，再跳到旁邊', 'Strikes the thickest crowd, then jumps', '敵の多い場所に落ち、周りへ跳ねる'], steps: [
        ['shock', ['感電天雷', 'Charged Bolt', '感電の天雷'], ['打中的敵人 4 秒內受傷更多', 'Enemies hit take more damage for 4 seconds', '当たった敵の被ダメージが4秒増える']],
        [34, ['雙天雷', 'Double Skybolt', '二重の天雷'], ['再劈一道在另一群敵人', 'A second bolt strikes another crowd', '別の群れにもう一度落ちる']],
        [35, ['雷獄', 'Thunder Prison', '雷獄'], ['落點連打 4 秒雷', 'Lightning keeps falling there for 4 seconds', '落ちた場所に4秒間雷が落ち続ける']]] },
      { skill: 'ballbolt', art: 36, like: 'boltM', cd: 5, dmg: 15, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, dur: 0.5 }, name: ['雷球', 'Ball Lightning', '雷球'], text: ['放出雷球，一路電附近的敵人', 'An orb that zaps enemies as it flies', '進みながら周りの敵を感電させる球'], steps: [
        [37, ['追擊雷球', 'Seeking Orb', '追う雷球'], ['會自己追敵人', 'The orb chases enemies', '雷球が敵を追う']],
        [38, ['雙生雷球', 'Twin Orbs', '双子の雷球'], ['一次放出兩顆', 'Releases two at once', '一度に2つ放つ']],
        [39, ['雷核', 'Thunder Core', '雷核'], ['消失時大爆炸', 'A big explosion when the orb ends', '消えるときに大爆発する']]] },
    ],
  },
};
const GROW_FREE = ['aegis', 'breath', 'daunt'];
// 每一招進化附帶的傷害再乘這個，模擬後調整。
const GROW_K = {};
// 基本招本身的傷害倍率：九招拿來比，不要有一招特別強或特別弱。
const GROW_BASE = { skybolt: 0.928, aura: 1.93, frostfield: 1.37, skyfire: 1.26, flamering: 1.2, chain: 1.27, ballbolt: 1.04, fireball: 1.15, icelance: 1.05 };
// 每進化一段再乘一次：進化和屬性一起點滿時，三派差不多強，也和其他職業差不多。
const GROW_STEP = { fireball: 0.86, skyfire: 0.93, flamering: 0.91, aura: 1.08, icelance: 1.07, frostfield: 1.06, chain: 0.78, skybolt: 0.74, ballbolt: 0.85 };
RUN_FIELDS.push('grow', 'startList');
for (const cls in GROWTH) for (const b in GROWTH[cls]) for (const o of GROWTH[cls][b]) if (o.like) {
  if (SKILLS[o.skill]) throw new Error('進化天賦的招式代號重複：' + o.skill);
  SKILLS[o.skill] = { name: o.name[0], school: SKILLS[o.like].school, role: '主攻', icon: SKILLS[o.like].icon, desc: o.text[0], ups: { ...o.ups } };
  SKILL_BRANCH[o.skill] = b; BASE_CD[o.skill] = o.cd; BASE_DMG[o.skill] = o.dmg;
} else if (o.dmg) BASE_DMG[o.skill] = o.dmg;

// 其他職業的倍率寫在招式那一列（base、step）。
for (const cls in GROW_MOVES) for (const o of Object.values(GROW_MOVES[cls]).flat()) { GROW_BASE[o.skill] = o.base; if (o.step) GROW_STEP[o.skill] = o.step; }
const growAll = cls => Object.entries(GROWTH[cls]).flatMap(([b, list]) => list.map((o, i) => ({ ...o, b, i })));
const growRows = {};
for (const cls in GROWTH) for (const o of growAll(cls)) growRows[o.skill] = o;
// 這一招進化到第幾段了（0～每一轉一段）。前一段沒點就不算。
function growStep(id) {
  const o = growRows[id];
  if (!G || !G.grow || !o) return 0;
  let n = 0;
  while (n < o.steps.length && G.P.job >= n && growPoint(growTreeId(o.b, n), 's' + (o.i + 1)) > 0) n++;
  return n;
}
const grown = (id, n) => growStep(id) >= n;

// ---- 開局與選卡 ----
const GROW_PLAIN = {}, GROW_DMG = {}, GROW_ORDER = {};
for (const cls in GROWTH) { GROW_ORDER[cls] = { skills: growAll(cls).map(o => o.skill), support: GROW_FREE, saint: [] }; for (const id of GROW_ORDER[cls].skills) { const d = SKILLS[id]; GROW_PLAIN[id] = { name: d.name, icon: d.icon, desc: d.desc, role: d.role, ups: d.ups, school: d.school }; GROW_DMG[id] = BASE_DMG[id]; } }
const orderBeforeGrow = clsOrder;
clsOrder = function () { return G && G.grow ? GROW_ORDER[heroClass()] : orderBeforeGrow(); };
let growOldRun = false;
// 名字、圖示、說明換成進化後的樣子。
function dressGrowth() {
  comboFor = '';
  for (const id in GROW_PLAIN) { Object.assign(SKILLS[id], GROW_PLAIN[id]); if (GROW_BASE[id]) BASE_DMG[id] = GROW_DMG[id] * (G.grow ? GROW_BASE[id] * (GROW_STEP[id] || 1) ** growStep(id) : PLAIN_DMG[id] ? BASE_DMG[id] / GROW_DMG[id] : 1); }
  if (!G.grow) return;
  for (const id of clsOrder().skills) {
    const o = growRows[id], got = o.steps.slice(0, growStep(id)), last = got.at(-1);
    Object.assign(SKILLS[id], { role: '主攻', school: GROW_PLAIN[clsOrder().skills.find(k => growRows[k].b === o.b)].school, name: (last ? last[1] : o.name)[0], icon: (GROW_PLAIN[last?.[0]] || SKILLS[last?.[0]] || GROW_PLAIN[id]).icon, desc: [last ? null : o.text[0], ...got.map(s => s[2][0])].filter(Boolean).join('<br>') });
    if (o.free !== undefined) SKILLS[id].noCap = o.free || !got.length;   // free：每一發都打得到，不算隻數（0＝只有還沒進化時）
    if (o.ups) SKILLS[id].ups = { ...o.ups };
  }
}
// 圖示表裡的位置：新招和進化後的招借用原本那幾招的圖。
const growArt = (order, art, adv) => typeof art === 'number' ? art : artSlot(order, art, adv);   // 數字＝這一招自己的圖示
function growSlot(id) { const o = growRows[id]; if (!o) return -1; const n = growStep(id), art = n ? o.steps[n - 1][0] : o.art; return growArt(CLS_ORDER[heroClass()], art, jobTier() > 0); }
// 底層特效和音效沿用原本那幾招的格（圖集只有 0～16），圖示才用上面自己的格。
function growFx(id) { const o = growRows[id], art = o.steps[growStep(id) - 1]?.[0] ?? o.art; return artSlot(CLS_ORDER[heroClass()], typeof art === 'string' ? art : o.like || id, jobTier() > 0); }
const newGameBeforeGrow = newGame;
newGame = function () {
  growStarting = !!GROWTH[heroClass()] && !growOldRun;
  try { newGameBeforeGrow(); } finally { G.grow = growStarting; growStarting = false; }
  dressGrowth();
  if (G.grow) recalc();
};
const restoreBeforeGrow = restoreRun;
restoreRun = function (s) {
  growOldRun = !s.grow;
  try { restoreBeforeGrow(s); } finally { growOldRun = false; }
  dressGrowth();
  // 舊規則的那一局：學會哪些招要看那一局自己帶的天賦。
  if (!G.grow && GROWTH[heroClass()]) G.learned = G.nd.flatMap(({ t, set }) => t.tier === 0 ? [['main', t.skill], ['sup', t.sup], ['ult', t.ult]].filter(r => set.has(r[0])).map(r => r[1]) : t.tier === 2 && set.has('saint') ? [t.skill] : [])
    .concat(G.treeOn ? [...Object.keys(TREE_IDS).filter(b => has(b, 'root')).map(b => BRANCHES[b].main), ...TREE_TEACH.filter(([b, k]) => has(b, k)).map(r => r[2])] : []);
};
const startMainsBeforeGrow = startMains, learnedBeforeGrow = learnedLeft;
// 開局三選一：點過天賦的招先放，不夠就用其他基本招補滿。離開再回來要看到同樣三張。
startMains = () => {
  if (!G.grow) return startMainsBeforeGrow();
  if (!G.startList) { const all = clsOrder().skills, list = [...shuffled(all.filter(id => growStep(id))), ...shuffled(all.filter(id => !growStep(id)))].slice(0, 3); G.startList = all.filter(id => list.includes(id)); }
  return G.startList;
};
// 點過天賦的招，升級時優先出現。
learnedLeft = () => G.grow ? clsOrder().skills.filter(id => !G.skills[id] && growStep(id)) : learnedBeforeGrow();
const gainBeforeGrow = gainSkill;
// 拿到招的當下，把天賦的屬性加進這一招；之後跟著這一局存檔。
gainSkill = function (id) {
  const s = gainBeforeGrow(id), o = G.grow && growRows[id];
  if (!o) return s;
  for (const k of ['dmg', 'area', 'cdr', 'dur', 'count', 'targets', 'knock']) s.b[k] = (s.b[k] || 0) + growSum(o.b, k, o.i);
  s.b.count += growSum(o.b, 'hops', o.i); s.b.crit += growSum(o.b, 'crit');
  if (id === 'aura' && grown('aura', 2)) s.b.area += 0.5;
  return s;
};
const cooldownBeforeGrow = cooldown;
cooldown = function (id) { const v = cooldownBeforeGrow(id); return G && G.grow && growRows[id] ? v / (1 + growSum(growRows[id].b, 'haste')) : v; };
const statsBeforeGrow = computeStatsBase;
computeStatsBase = function () {
  const st = statsBeforeGrow(); if (!G || !G.grow) return st;
  st.maxHp *= 1 + growAny('hp'); st.shieldMax += st.maxHp * growAny('shield'); if (G.tn?.hasteK) st.atkSpeed = Math.min(2, st.atkSpeed + G.tn.hasteK); const d = growAny('def'); st.def += d; st.mdef += d;
  return st;
};
const rollBeforeGrow = rollDamage;
rollDamage = function (base, id, ...a) {
  const d = rollBeforeGrow(base, id, ...a), o = G.grow && growRows[id];
  if (!o) return d;
  if (d.crit) d.v *= 1 + growSum(o.b, 'critd') / G.st.critDmg;
  if (G.growFoe?.rank) d.v *= 1 + growSum(o.b, 'boss');
  return d;
};
const fireUp = k => growSum('fire', k), iceUp = k => growSum('frost', k), boltUp = k => growSum('bolt', k);

// ---- 零件 ----
// 進化附帶的傷害：算在這一招上，不佔「一次最多打幾隻」。
const growHit = (e, v, id) => SKILLS[id] && !G.skills[id] || freely(() => hitEnemy(e, v * (GROW_K[id] || 1), id));
function growBoom(x, y, r, v, id, ramp, o = {}) {
  for (const e of [...G.enemies]) if (!e.dead && !e.under && farOf(e, x, y) <= r + e.r) { growHit(e, v, id); if (o.stun && !e.dead) stunEnemy(e, o.stun); if (o.ice && !e.dead) freezeFoe(e, o.ice); if (o.fallen && e.dead) o.fallen(e); }
  art(o.art || (ramp === 'fire' ? 'bloom' : 'icehit'), x, y, r * 2.3, 0.45, o.look);
}
const growZone = (kind, x, y, v, id, o) => treeZone(kind, x, y, { id, k: 1, dmg: v * (GROW_K[id] || 1), every: 0.5, ...o });
const growReady = (key, sec) => { const T = treeState(), at = T.grow || (T.grow = {}); if (G.t - (at[key] ?? -99) < sec) return false; at[key] = G.t; return true; };
// 任何一秒內最多 n 次，可以同時發生好幾次。
const growRate = (key, n) => { const T = treeState(), all = T.rate || (T.rate = {}), at = (all[key] || []).filter(t => t > G.t - 1 && t <= G.t); all[key] = at; if (at.length >= n) return false; at.push(G.t); return true; };
const foesNear = r => G.enemies.filter(e => !e.dead && !e.under && farOf(e, G.P.x, G.P.y) <= r + e.r);
const growList = key => treeState()[key] || (treeState()[key] = []);
const faceTo = e => { G.P.atkT = 0; G.P.facing = e.x < G.P.x ? -1 : 1; };

// ---- 火球 ----
const explodeBeforeGrow = mgExplode;
mgExplode = function (x, y, r, base, o = {}) {
  if (!G.grow || !o.main) return explodeBeforeGrow(x, y, r, base, o);
  const rain = G.mfalls.some(f => f.done && f.rain && f.x === x && f.y === y);
  explodeBeforeGrow(x, y, r, base, o);
  if (o.big) { G.mbooms.pop(); art('impact', x, y, r * 2.4, 0.7); shake(rain ? 3 : 2); }
  if (rain) return;
  if (o.big) for (const e of G.enemies) if (!e.dead && !e.under && farOf(e, x, y) <= r + e.r) stunEnemy(e, 0.7 + fireUp('stun'));
  if (grown('fireball', 1)) later(0.2, () => { growBoom(x, y, r * 0.85, base * 0.4, 'fireball', 'fire'); SFX.play('fireboom'); });
};
function growFire(before) {
  if (!grown('fireball', 2)) return;
  const r0 = MG_FIRE_R * G.st.area * (1 + G.skills.fireball?.b.area || 1);
  for (const a of G.orbs.slice(before)) {
    if (a.kind !== 'fire') continue;
    a.gone = true; SFX.play('fall');
    G.mfalls.push({ x: a.x + Math.cos(a.ang) * (a.left - 44), y: a.y + Math.sin(a.ang) * (a.left - 44), r: a.r * 1.4, t: 0, delay: 0.45, base: a.base * 1.25, kind: 'meteor' });
    if (!grown('fireball', 3)) continue;
    const count = 3 + fireUp('meteors'), near = shuffled(foesNear(480)).slice(0, count);
    for (let i = 0; i < count && near.length; i++) {
      const o = near[i % near.length], big = i === count - 1;
      G.mfalls.push({ x: o.x + rand(-16, 16), y: o.y + rand(-16, 16), r: r0 * (big ? 1.9 : 0.95), t: -0.18 - i * 0.16 - (big ? 0.15 : 0), delay: 0.45, base: BASE_DMG.fireball * (big ? 1.3 : 0.5) * (GROW_K.fireball || 1), kind: 'meteor', rain: true });
    }
  }
  G.orbs = G.orbs.filter(a => !a.gone);
}

// ---- 天火 ----
const ignite = e => { if (e.dead) return; e.burnT = MG_BURN_TIME + fireUp('burnT'); e.burnDps = BASE_DMG.skyfire * 0.1 * (1 + fireUp('burnD')) * (GROW_K.skyfire || 1); if (!(e.burnTick > 0)) e.burnTick = 0.5; };
function skyfireLands(f) {
  if (grown('skyfire', 1)) growZone('fire', f.x, f.y, BASE_DMG.skyfire * 0.09 * (1 + fireUp('burnD')), 'skyfire', { r: f.r * 0.8 * (1 + fireUp('burnR')), dur: 3 + fireUp('burnT') });
  if (grown('skyfire', 2)) for (const e of G.enemies) if (!e.under && farOf(e, f.x, f.y) <= f.r + e.r) ignite(e);
}
function tickBurning(dt) {
  if (!grown('skyfire', 2)) return;
  const burning = G.enemies.filter(e => !e.dead && !e.under && e.burnT > 0);
  if (!burning.length) return;
  for (const e of burning) { e.burnT -= dt; e.burnTick -= dt; if (e.burnTick <= 0) { e.burnTick += 0.5; hitEnemy(e, e.burnDps, 'burn'); } }
  if (growReady('spread', 0.6)) for (const e of burning.slice(0, 12)) { const o = G.enemies.find(o => !o.dead && !o.under && !(o.burnT > 0) && farOf(o, e.x, e.y) < 80 * (1 + fireUp('spread')) + o.r); if (o) ignite(o); }
  if (grown('skyfire', 3) && growReady('trail', 0.45)) for (const e of burning.slice(0, 10)) growZone('fire', e.x, e.y, BASE_DMG.skyfire * 0.025 * (1 + fireUp('burnD')), 'skyfire', { r: 34 * (1 + fireUp('burnR')), dur: 1.5, trail: true });
}

// ---- 火環 ----
function castFlameRing() {
  const s = G.skills.flamering, P = G.P, r = 125 * G.st.area * (1 + s.b.area);
  const e = nearest(r);
  if (!e) return;
  const ring = (R, k, free) => {
    const x = G.P.x, y = G.P.y, hit = [];
    growList('flameRings').push({ x, y, r: R, t: 0, dur: 0.45 });
    const run = () => { for (const o of [...G.enemies]) if (!o.dead && !o.under && farOf(o, x, y) <= R + o.r) { hitEnemy(o, BASE_DMG.flamering * k, 'flamering'); if (o.dead) hit.push(o); } };
    if (free) freely(run); else run();
    if (grown('flamering', 2)) hit.slice(0, 8).forEach((o, i) => later(0.1 + i * 0.04, () => growBoom(o.x, o.y, 66 * (1 + fireUp('blastR')), BASE_DMG.flamering * 0.45, 'flamering', 'fire')));
    SFX.play('fireboom');
  };
  ring(r, 1);
  if (grown('flamering', 1)) later(0.35, () => ring(r * 1.4, 0.32 * (GROW_K.flamering || 1), true));
  if (grown('flamering', 3)) later(0.2, () => { art('sun', 0, -6, 230, 0.55, { on: G.P, floor: true }); for (let i = 0; i < 8; i++) treeShot('g_fireshot', G.P.x, G.P.y, i * Math.PI / 4, { id: 'flamering', dmg: BASE_DMG.flamering * 0.7 * (GROW_K.flamering || 1), left: 360, speed: 420, w: 30, max: 3, size: 44 }); });
  s.cd = cooldown('flamering'); faceTo(e);
}

// ---- 冰霜光環 ----
function freezeFoe(e, sec) { e.frzAt = G.t; e.frzFor = sec + iceUp('freezeT'); stunEnemy(e, e.frzFor); }
function growAura() {   // 光環每 0.5 秒結算一次之後
  const r = G.mauraR, v = BASE_DMG.aura;
  if (grown('aura', 1)) for (const e of G.enemies) {
    if (e.dead || e.under) continue;
    if (farOf(e, G.P.x, G.P.y) > r + e.r) { e.coldT = 0; continue; }
    e.coldT = (e.coldT || 0) + MG_AURA_TICK;
    if (e.coldT >= 2 && G.t - (e.frzAt ?? -99) >= 5) { e.coldT = 0; freezeFoe(e, 1); }
  }
  if (grown('aura', 2) && growReady('pull', 1.5) && foesNear(r * 1.15).length) { for (const e of foesNear(r * 1.15)) if (farOf(e, G.P.x, G.P.y) > 60) pullTo(e, G.P.x, G.P.y, Math.min(0.8, 0.4 * (1 + iceUp('pull')))); }
  if (grown('aura', 3) && foesNear(r).length && growReady('zero', 8 - iceUp('zero'))) {
    const list = foesNear(r);
    for (const e of list) freezeFoe(e, 1.5);
    art('seal', G.P.x, G.P.y, r * 2.1, 1.4, { floor: true }); SFX.play('frost'); shake(4);
    later(1.4, () => { for (const e of list) if (!e.dead) growHit(e, v * 12 * (1 + iceUp('shatter')), 'aura'); list.slice(0, 14).forEach(e => art('icehit', e.x, e.y - 14, 110, 0.4)); shake(4); });
  }
}

// ---- 冰錐 ----
function lance(x, y, ang, k, o = {}) {
  treeShot(o.child ? 'g_shard' : 'g_lance', x, y, ang, { id: 'icelance', dmg: BASE_DMG.icelance * k, left: 420, speed: 470, w: 22, max: 1 + (G.skills.icelance.b.pierce || 0), homing: grown('icelance', 1), size: 62, ...o });
  const s = treeState().shots.at(-1); if (s && !o.child) growList('lances').push(s);
}
function castIceLance() {
  const s = G.skills.icelance, P = G.P, e = nearest(400);
  if (!e) return;
  const n = 3 + s.b.count, a = Math.atan2(e.y - P.y, e.x - P.x);
  for (let i = 0; i < n; i++) lance(P.x, P.y, a + (i - (n - 1) / 2) * 0.2, 1);
  if (grown('icelance', 3)) shuffled(foesNear(420)).slice(0, 4).forEach((o, i) => later(0.05 + i * 0.12, () => { const { x, y } = o; art('iceblock', x, y, 78, 0.22); later(0.22, () => growBoom(x, y, 62 * (1 + iceUp('rainR')), BASE_DMG.icelance * 0.7, 'icelance', 'ice', { ice: 0.7, art: 'icefall', look: { stand: true, from: 1 } })); }));
  SFX.play('frost'); s.cd = cooldown('icelance'); faceTo(e);
}
function tickLances() {   // 打中之後裂開
  const T = treeState();
  if (!T.lances?.length) return;
  if (grown('icelance', 2)) for (const s of T.lances) if (s.hit.size > (s.cut || 0)) { s.cut = s.hit.size; const n = 2 + iceUp('shards'); for (let i = 0; i < n; i++) { const k = -0.7 + i * 1.4 / (n - 1); lance(s.x, s.y, s.ang + k, 0.45 * (GROW_K.icelance || 1), { child: true, hit: new Set(s.hit), left: 260, max: 1, size: 44 }); } art('icehit', s.x, s.y - 14, 64, 0.28); }
  T.lances = T.lances.filter(s => s.left > 0);
}

// ---- 冰域 ----
function tickField() {
  const T = treeState(), P = G.P, f = G.mfield;
  if (f && G.skills.frostfield) {
    if (T.field?.f !== f && grown('frostfield', 2)) art('icenova', P.x, P.y, f.r * 2.2, 0.7, { floor: true, alpha: 0.9 });
    T.field = { f, r: f.r };
    if (growReady('field', 0.5)) { G.hitKey = 'frostfield:tick'; for (const e of foesNear(f.r)) hitEnemy(e, BASE_DMG.frostfield, 'frostfield'); G.hitKey = undefined; }
    if (grown('frostfield', 2)) for (const e of foesNear(f.r)) if (e.cageBy !== f) { e.cageBy = f; freezeFoe(e, 1.2); }
  } else if (T.field) {
    const r = T.field.r; T.field = null;
    if (grown('frostfield', 3)) { growBoom(P.x, P.y, r, BASE_DMG.frostfield * 7 * (1 + iceUp('winter')), 'frostfield', 'ice', { ice: 1, art: 'icenova', look: { size: Math.min(520, r * 2.5), dur: 0.8 } }); art('icehit', P.x, P.y - 10, Math.min(420, r * 1.9), 0.5); shake(6); SFX.play('impact'); }
  }
  let o = T.orbits.find(o => o.crystal);
  if (!f || !grown('frostfield', 1)) { if (o) o.dur = 0; return; }
  if (!o) T.orbits.push(o = { kind: 'g_crystal', id: 'frostfield', n: 3, dur: 1e9, t: 0, hit: new Map(), crystal: true });
  o.dmg = BASE_DMG.frostfield * 1.6 * (GROW_K.frostfield || 1); o.r = Math.min(120, f.r * 0.6);
  for (const s of G.shots) if (s.left > 0) for (let i = 0; i < o.n; i++) {
    const a = o.t * 3.6 + i * Math.PI * 2 / o.n;
    if (Math.hypot(P.x + Math.cos(a) * o.r - s.x, P.y - 10 + Math.sin(a) * o.r - s.y) < 36) { s.left = 0; addParts(s.x, s.y, 6, '#d8f6ff', 160, 0.3, 4); break; }
  }
}

// ---- 連鎖閃電、天雷 ----
function skyStrike(x, y, r, v, id, stun) { growBoom(x, y, r, v, id, 'ice', { stun, art: 'thunder', look: { stand: true, size: clamp(r * 2.6, 150, 260), dur: 0.36 } }); }
const chainBeforeGrow = mgChain;
mgChain = function (sx, sy, e, hops, hopR, base, id, extra) {
  const run = (...a) => chainBeforeGrow(...a);
  if (!G.grow || G.growZap || id !== 'chain' && id !== 'skybolt') return run(sx, sy, e, hops, hopR, base, id, extra);
  G.growZap = true;
  try {
    const area = G.st.area, k = GROW_K[id] || 1, end = run(sx, sy, e, hops, hopR, base, id, extra), { x, y } = end, { x: ex, y: ey } = e;
    if (id === 'skybolt') {
      if (grown('skybolt', 2)) later(0.35, () => {
        const o = shuffled(foesNear(480).filter(o => farOf(o, ex, ey) > 120)).sort((a, b) => b.maxHp - a.maxHp)[0] || nearest(480); if (!o) return;
        G.growZap = true; try { art('thunder', o.x, o.y + 8, 250, 0.4, { stand: true }); freely(() => run(o.x, o.y - 40, o, hops, hopR, base * 0.6 * k, id, extra)); } finally { G.growZap = false; }
        SFX.play('thunder'); shake(4);
      });
      if (grown('skybolt', 3)) (treeState().prisons ||= []).push({ x: ex, y: ey, r: 105 * area, t: -0.4, dur: 4.2 });
      if (grown('skybolt', 3)) for (let i = 0; i < 8 + boltUp('strikes'); i++) later(0.5 + i * 4 / (8 + boltUp('strikes')), () => { const a = rand(0, 6.28), d = rand(0, 70); skyStrike(ex + Math.cos(a) * d, ey + Math.sin(a) * d, 78 * area, BASE_DMG.skybolt * 0.15, 'skybolt'); });
      return end;
    }
    if (grown('chain', 1)) {
      const a0 = Math.atan2(ey - sy, ex - sx), o = foesNear(MG_CHAIN_RANGE).filter(o => o !== e && angleDiff(Math.atan2(o.y - sy, o.x - sx), a0) > 1).sort((a, b) => farOf(a, sx, sy) - farOf(b, sx, sy))[0];
      if (o) freely(() => run(sx, sy, o, hops, hopR, base * 0.7 * k, id, extra));
    }
    if (grown('chain', 2)) later(0.12, () => { skyStrike(x, y, 82 * area * (1 + boltUp('stormR')), base * 0.8, 'chain', 0.8 + boltUp('stun')); shake(3); });
    const T = treeState();
    if (grown('chain', 3) && (T.casts = (T.casts || 0) + 1) % 4 === 0) later(0.25, () => {
      shuffled(foesNear(430)).slice(0, 16).forEach((o, i) => later(i * 0.03, () => { if (o.dead) return; art('thunder', o.x, o.y + 8, 200, 0.4, { stand: true }); growHit(o, base * 1.4, 'chain'); }));
      SFX.play('thunder'); shake(5);
    });
    return end;
  } finally { G.growZap = false; }
};

// ---- 雷球 ----
function castBall() {
  const s = G.skills.ballbolt, P = G.P, e = nearest(420);
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x), dur = 3 + s.b.dur;
  for (const [i, turn] of (grown('ballbolt', 2) ? [0, Math.PI] : [0]).entries()) growList('balls').push({ x: P.x, y: P.y, ang: a + turn, t: 0, dur, tick: 0.15, r: 125 * G.st.area * (1 + s.b.area), k: i ? 0.7 * (GROW_K.ballbolt || 1) : 1 });
  SFX.play('chainzap'); s.cd = cooldown('ballbolt'); faceTo(e);
}
function tickBalls(dt) {
  const T = treeState(); if (!T.balls?.length) return;
  for (const b of T.balls) {
    b.t += dt; b.tick -= dt;
    const e = grown('ballbolt', 1) && nearestTo(b.x, b.y, 420);
    if (e && farOf(e, b.x, b.y) > 26) b.ang = Math.atan2(e.y - b.y, e.x - b.x);
    if (!e || farOf(e, b.x, b.y) > 26) { const v = e ? 150 : 95; b.x += Math.cos(b.ang) * v * dt; b.y += Math.sin(b.ang) * v * dt; }
    if (b.tick <= 0) {
      b.tick += 0.35;
      const near = G.enemies.filter(o => !o.dead && !o.under && farOf(o, b.x, b.y) <= b.r + o.r);
      freely(() => { for (const [i, o] of near.entries()) { if (i < 6) mgZap(b.x, b.y - 26, o.x, o.y - o.h * 0.5); if (i < 6) art('zaphit', o.x, o.y - o.h * 0.5, 56, 0.25, { gap: 0.1 }); hitEnemy(o, BASE_DMG.ballbolt * b.k, 'ballbolt'); } });
    }
    if (b.t >= b.dur && grown('ballbolt', 3)) { growBoom(b.x, b.y, 135 * G.st.area * (1 + boltUp('coreR')), BASE_DMG.ballbolt * 1.8 * (b.k < 1 ? 0.7 : 1), 'ballbolt', 'ice', { stun: 0.5, art: 'zapburst', look: { dur: 0.5 } }); shake(4); SFX.play('thunder'); }
  }
  T.balls = T.balls.filter(b => b.t < b.dur);
}

// ---- 命中、打倒、每一步 ----
const hitBeforeGrow = hitEnemy;
hitEnemy = function (e, base, id, force, extra) {
  if (!G.grow) return hitBeforeGrow(e, base, id, force, extra);
  if (id === 'burn') return G.skills.skyfire && freely(() => hitBeforeGrow(e, base, 'skyfire', force));
  G.growFoe = e;
  const d = hitBeforeGrow(e, base, id, force, extra);
  G.growFoe = null;
  if (d && !e.dead && id === 'skybolt' && grown('skybolt', 1)) { weaken(e); e.vuln = Math.max(e.vuln, 0.2 + boltUp('shockD')); e.vulnT = 4 + boltUp('shockT'); }
  return d;
};
const killBeforeGrow = killEnemy;
killEnemy = function (e, byPlayer) {
  const live = !e.dead;
  killBeforeGrow(e, byPlayer);
  if (live && e.dead && byPlayer && e.burnT > 0 && grown('skyfire', 3)) { art('pillar', e.x, e.y + 8, 170, 0.6, { stand: true, gap: 0.08 }); growZone('fire', e.x, e.y, BASE_DMG.skyfire * 0.04 * (1 + fireUp('burnD')), 'skyfire', { r: 66 * (1 + fireUp('burnR')), dur: 2.6 + fireUp('burnT') }); }
};
const skillsBeforeGrow = updateSkills;
updateSkills = function (dt) {
  const hook = G.grow && GROW_HOOK[heroClass()];
  if (!hook) return skillsBeforeGrow(dt);
  const T = treeState(); for (const k of ['shots', 'orbits']) if (T[k]) T[k] = T[k].filter(o => !SKILLS[o.id] || G.skills[o.id]);   // 招式沒了，飛在外面的也收掉
  const was = hook.before(dt); skillsBeforeGrow(dt); hook.after(dt, was); tickArt(dt);
};
if (CLS_HOOK.mage) {
  const skillsBefore = CLS_HOOK.mage.skills, tickBefore = CLS_HOOK.mage.tick, S = () => G.skills;
  CLS_HOOK.mage.skills = function (dt) {
    if (!G.grow) return skillsBefore.call(this, dt);
    const n = G.orbs.length, aura = S().aura && S().aura.cd <= 0;
    skillsBefore.call(this, dt);
    growFire(n);
    if (aura) growAura();
    if (S().flamering?.cd <= 0) castFlameRing();
    if (S().icelance?.cd <= 0) castIceLance();
    if (S().ballbolt?.cd <= 0) castBall();
  };
  CLS_HOOK.mage.tick = function (dt) {
    if (!G.grow) return tickBefore.call(this, dt);
    const falling = G.mfalls.filter(f => f.kind === 'skyfire');
    tickBefore.call(this, dt);
    for (const f of falling) if (f.done) skyfireLands(f);
    tickBurning(dt); tickLances(); tickField(); tickBalls(dt);
    const T = treeState(); tickArt(dt); if (T.prisons) { for (const z of T.prisons) z.t += dt; T.prisons = T.prisons.filter(z => z.t < z.dur); } if (T.flameRings) { for (const f of T.flameRings) f.t += dt; T.flameRings = T.flameRings.filter(f => f.t < f.dur); }
  };
}
Object.assign(MOVE_LISTS.mage, { mfalls: f => G.grow && f.kind === 'meteor' });
const hideBeforeGrow = hideMoves;
hideMoves = function (cls) {   // 冰域和各職業列在 hide 的東西改用新的圖，舊的不畫
  const back = hideBeforeGrow(cls), field = G.mfield; if (!G.grow) return back;
  const old = (growArtNow().hide || []).map(k => [k, G[k]]);
  G.mfield = null; for (const r of old) G[r[0]] = []; return () => { G.mfield = field; for (const [k, v] of old) G[k] = v; back(); };
};
const drawMovesBeforeGrow = drawMoves;
drawMoves = function (cls, layers) {
  const T = G.grow && treeState(); if (!T) return drawMovesBeforeGrow(cls, layers);
  const { shots, orbits, zones } = T, plain = o => !o.kind.startsWith('g_');
  T.shots = shots.filter(plain); T.orbits = orbits.filter(plain);
  let near = []; T.zones = zones.filter(z => z.kind !== 'fire' || near.length < 9 && !near.some(o => farOf(o, z.x, z.y) < 70) && near.push(z));   // 火只畫幾處，不然整片都是
  const old = (growArtNow().hide || []).map(k => [k, G[k]]); for (const [k] of old) G[k] = [];
  try { drawMovesBeforeGrow(cls, layers); } finally { T.shots = shots; T.orbits = orbits; T.zones = zones; for (const [k, v] of old) G[k] = v; }
  drawGrowArt();
};

// ---- 給天賦頁的資料 ----
function growthCatalog() {
  const jobs = {};
  for (const cls in GROWTH) {
    const slot = id => growArt(CLS_ORDER[cls], id, true);
    jobs[cls] = Object.entries(GROWTH[cls]).map(([b, list]) => ({ branch: b, name: BRANCHES[b].name, color: ADV_BRANCHES[b + '2'].color,
      skills: list.map(o => ({ slot: slot(o.art), name: o.name, text: o.text, steps: o.steps.map(s => ({ slot: slot(s[0]), name: s[1], text: s[2] })) })),
      pages: GROW_TREES[cls].map((_, t) => { const { pre, nodes } = GROW_NODES[growTreeId(b, t)]; return { pre, nodes: nodes.map(n => ({ id: n.id, r: n.r, c: n.c, step: n.step, stat: n.step < 0 ? n.stat : '', skill: n.skill, max: n.max, from: n.from || [] })) }; }) }));
  }
  return { jobs, tiers: GROW_TIERS, stats: GROW_STATS, order: 'swordsman bladesaint berserker knight paladin assassin monk ranger thief mage chrono necro warlock spellblade engineer'.split(' ') };
}
