// 搭配：輔助卡 × 主動技能、道具 × 道具，湊齊就自動生效。只有新版會用到，接在 battle_cards.js 後面執行。
// 技能搭配的做法：條件成立的那一步，更新前把加成放進技能自己的數值，更新完原樣放回，所以存檔與卡面看到的還是原本的數值。

// ---- 每張輔助配每一招主動技能 ----
// when：什麼時候生效；k：強度（生效時間越短越強）；own：配同流派主攻時的傷害；其餘依 list 的順序，一招拿一種，盡量不重複。
const PULL = ['targets', 'area', 'count', 'crit', 'cdr', 'boss'], FIELD = ['area', 'dmg', 'cdr', 'crit', 'count', 'boss'];
const PASSIVE_LISTS = [['crit', 'area', 'cdr', 'boss', 'cdm'], ['cdr', 'boss', 'crit', 'cdm', 'area'], ['cdm', 'crit', 'boss', 'cdr', 'area']];
const COMBO_KIND = {
  cry: { when: 'after', t: 4, k: 1.5, own: 0.4, list: PULL }, taunt: { when: 'after', t: 4, k: 1.3, own: 0.35, list: PULL }, charge: { when: 'after', t: 4, k: 1.5, own: 0.4, list: ['crit', 'area', 'dmg', 'count', 'cdm'] }, mine: { when: 'after', t: 2, k: 1.2, own: 0.3, list: ['targets', 'dmg', 'area', 'cdr', 'crit'] },
  aegis: { when: 'shield', k: 0.7, list: ['dmg', 'area', 'boss', 'cdr', 'crit', 'cdm'] }, breath: { when: 'hp', k: 0.6, list: ['crit', 'cdr', 'dmg', 'cdm', 'area', 'boss'] },
  daunt: { when: 'after', t: 4, k: 1, list: ['cdm', 'dmg', 'targets', 'crit', 'area', 'boss'] }, stride: { when: 'after', t: 3, k: 1.3, list: ['cdr', 'count', 'dmg', 'targets', 'area', 'crit'] },
};
const COMBO_BASE = { dmg: 0.2, area: 0.2, crit: 0.1, cdm: 0.3, cdr: 0.12, boss: 0.25 };
const COMBO_TEXT = { dmg: '傷害', area: '範圍', crit: '爆擊率', cdm: '爆擊傷害', cdr: '冷卻縮減', boss: '對頭目傷害', targets: '攻擊目標', count: '數量' };
// 卡面的搭配條放不下長名稱，用短的。
const COMBO_SHORT = { dmg: '傷害', area: '範圍', crit: '爆擊', cdm: '爆傷', cdr: '冷卻', boss: '打頭目', targets: '目標', count: '數量' };
const comboKind = id => COMBO_KIND[id] || (BASE_CD[id] > 10 ? { when: 'after', t: 5, k: 1.6, list: FIELD } : { when: 'always', k: 0.5, own: 0.15, list: PASSIVE_LISTS[Math.max(0, clsBranchIds().indexOf(SKILL_BRANCH[id])) % 3] });
const comboMains = () => [...clsOrder().skills, ...clsOrder().saint].filter(id => SKILLS[id].role === '主攻');
let comboTable = {}, comboFor = '';
// 輔助 sup 配上 main 的效果：{ key, amount }
function comboOf(sup, main) {
  if (comboFor !== heroClass()) { comboFor = heroClass(); comboTable = {}; }
  addTargetUps();
  if (!comboTable[sup]) {
    const kind = comboKind(sup), row = comboTable[sup] = {}, used = new Set();
    const can = (id, key) => key === 'dmg' || key === 'boss' || (key === 'crit' || key === 'cdm' ? !NO_CRIT.has(id) : SKILLS[id].ups[key] !== undefined);
    // 不能太多樣的技能先挑，剩下的才不會重複。
    const mains = comboMains().filter(id => !(kind.own && SKILL_BRANCH[id] === SKILL_BRANCH[sup]));
    const order = [...mains].sort((a, b) => kind.list.filter(k => can(a, k)).length - kind.list.filter(k => can(b, k)).length);
    for (const id of order) {
      const key = kind.list.find(k => can(id, k) && !used.has(k)) || kind.list.find(k => can(id, k)) || 'dmg';
      used.add(key);
      row[id] = { key, amount: key === 'targets' ? (kind.k >= 1 ? 3 : 2) : key === 'count' ? 1 : Math.round(COMBO_BASE[key] * kind.k * 100) / 100 };
    }
    for (const id of comboMains()) row[id] ||= { key: 'dmg', amount: kind.own };
  }
  return comboTable[sup][main];
}
const comboSpan = id => comboKind(id).t + (['stride'].includes(id) || BASE_CD[id] > 10 ? (G.skills[id]?.b.dur || 0) : 0);
function comboOn(id) {
  const P = G.P, d = comboKind(id), s = G.skills[id];
  if (d.when === 'always') return true;
  if (d.when === 'shield') return P.extraShield > 0;
  if (d.when === 'hp') return P.hp >= G.st.maxHp * 0.8;
  return s.supAt !== undefined && G.t - s.supAt < comboSpan(id);
}
const comboEffect = (c, name = COMBO_TEXT) => c.key === 'targets' || c.key === 'count' ? `${name[c.key]} +${c.amount}` : `${name[c.key]} ${name === COMBO_SHORT && c.key === 'cdr' ? '−' : '+'}${pct1(c.amount)}`;
const comboWhen = id => ({ always: '隨時有效', shield: '有臨時護盾時', hp: '生命 80% 以上時' })[comboKind(id).when] || `施放後 ${secText(comboSpan(id))} 秒內`;
// 這張卡和手上的卡能湊成的搭配：[對方, 效果, 條件看哪張輔助]
function comboPairs(id) {
  if (!SKILLS[id]) return [];
  if (SKILLS[id].role === '輔助') return comboMains().filter(m => G.skills[m]).map(m => [m, comboOf(id, m), id]);
  if (SKILLS[id].role === '主攻') return supportOrder().filter(s => G.skills[s]).map(s => [s, comboOf(s, id), s]);
  return [];
}

// ---- 道具湊對 ----
const ITEM_PAIR = { gloves: '@', tome: '@', lens: 'dagger', dagger: 'lens', orb: 'ring', ring: 'orb', armor: 'emblem', emblem: 'armor', robe: 'fang', fang: 'robe', cloak: 'boots', boots: 'cloak' };
const PAIR_TEXT = {
  gloves: '普攻每第 5 下，傷害加倍', tome: '每第 5 次施放技能，那一招傷害 +50%', lens: '爆擊後 3 秒內，傷害 +10%', orb: '生命 80% 以上時，傷害 +12%',
  armor: '護盾被打破時，震波打擊周圍敵人', robe: '滿血時，多餘的吸血變成護盾', cloak: '迴避後 3 秒內，傷害 +15%', coin: '每撿 10 枚金幣，傷害 +1%，最多 +20%',
};
const pairKey = id => PAIR_TEXT[id] ? id : ITEM_PAIR[id];
const weaponPair = id => id === 'sword' || id === 'staff';
const itemHas = id => id === '@' ? !!(G.items.sword || G.items.staff) : !!G.items[id];
// 一件道具的搭配：[對方, 說明, 湊齊了沒]。武器類可以配手套和咒文書兩種。
function itemPairs(id) {
  if (id === 'coin') return [];
  if (weaponPair(id)) return ['gloves', 'tome'].map(k => [k, PAIR_TEXT[k], itemHas(k)]);
  const k = ITEM_PAIR[id];
  return [[k === '@' ? (G.items.sword ? 'sword' : G.items.staff ? 'staff' : attackStat()) : k, PAIR_TEXT[pairKey(id)], itemHas(k)]];
}
const paired = id => itemHas(id) && itemHas(ITEM_PAIR[id]);
function pairMult(id) {
  let m = 1;
  if (id === 'basic') { if (G.basicN && G.basicN % 5 === 0 && paired('gloves')) m += 1; }
  else if (G.skills[id]?.hot && paired('tome')) m += 0.5;
  if (G.critAt > G.t - 3 && paired('lens')) m += 0.1;
  if (G.dodgeAt > G.t - 3 && paired('cloak')) m += 0.15;
  if (G.P.hp >= G.st.maxHp * 0.8 && paired('orb')) m += 0.12;
  if (G.items.coin) m += Math.min(0.2, 0.01 * Math.floor((G.coinGot || 0) / 10));
  return m;
}
RUN_FIELDS.push('coinGot', 'castN', 'basicN');
const hitMultBeforePairs = talentHitMult;
talentHitMult = function (e, id) { return hitMultBeforePairs(e, id) * pairMult(id); };
const rollBeforePairs = rollDamage;
rollDamage = function (...a) { const d = rollBeforePairs(...a); if (d.crit) G.critNow = G.t; return d; };
const dodgeBeforePairs = afxDodge;
afxDodge = function () { G.dodgeAt = G.t; return dodgeBeforePairs(); };
const overhealBeforePairs = starOverheal;
starOverheal = function (v) {
  const P = G.P, top = G.st.maxHp * 0.15;
  if (paired('robe') && P.extraShield < top) P.extraShield = Math.min(top, P.extraShield + v);
  return overhealBeforePairs(v);
};
const hurtBeforePairs = hurtPlayer;
hurtPlayer = function (...a) {
  const P = G.P, had = P.shield + P.extraShield, r = hurtBeforePairs(...a);
  if (had > 0 && P.shield + P.extraShield <= 0 && !P.dead && paired('armor')) {
    addRing(P.x, P.y, 20, 160, 0.4, '#9fd4ff', 8); SFX.play('holy');
    G.hitFree = true;
    for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - P.x, e.y - P.y) <= 160 + e.r) hitEnemy(e, 60, 'talent');
    G.hitFree = false;
  }
  return r;
};
const castsBeforePairs = updateCasts;
updateCasts = function (dt) {
  const S = G.skills, busy = Object.keys(S).filter(id => S[id].castT !== undefined);
  castsBeforePairs(dt);
  for (const id of busy) if (S[id].castT === undefined && SKILLS[id].role === '主攻') { G.castN = (G.castN || 0) + 1; S[id].hot = G.castN % 5 === 0; }
};

// ---- 每一步套用 ----
const updateBeforeCombos = update;
function withCombos(run) {
  const S = G.skills, kept = [], sups = supportOrder().filter(id => S[id] && comboOn(id));
  if (sups.length) for (const m of comboMains()) if (S[m]) {
    const b = S[m].b;
    for (const id of sups) { const c = comboOf(id, m); kept.push([b, c.key, b[c.key]]); b[c.key] += c.amount; }
  }
  try { return run(); } finally { for (let i = kept.length - 1; i >= 0; i--) kept[i][0][kept[i][1]] = kept[i][2]; }
}
const drawBeforeCombos = battleDraw;
battleDraw = function (P) { return withCombos(() => drawBeforeCombos(P)); };   // 畫出來的範圍要和實際打到的一樣
update = function (dt) {
  const S = G.skills, gold = G.gold, t0 = G.t, owned = supportOrder().filter(id => S[id]), cd = owned.map(id => S[id].cd), basicCd = S.basic.cd;
  G.critAt = G.critNow;
  withCombos(() => updateBeforeCombos(dt));
  // 輔助剛放出去：冷卻從零跳回去。吟唱中是固定值，不算。
  owned.forEach((id, i) => { const s = S[id]; if (s.castT === undefined && s.cd > 0 && (s.cd > cd[i] || cd[i] === CAST_HOLD) && (s.supAt === undefined || t0 - s.supAt > 0.3)) s.supAt = G.t; });
  if (S.basic.cd > basicCd) G.basicN = (G.basicN || 0) + 1;
  if (G.items.coin && G.gold > gold) G.coinGot = (G.coinGot || 0) + G.gold - gold;
};

// ---- 說明與卡面 ----
const skillTipBeforeCombos = skillTip;
skillTip = function (id) {
  const t = skillTipBeforeCombos(id), list = comboPairs(id);
  if (list.length) t[1] += '\n◆ 目前的搭配\n' + list.map(([o, c, s]) => `${SKILLS[o].name} · ${comboWhen(s)} · ${comboEffect(c)}`).join('\n');
  return t;
};
// 卡面下方的搭配條：[技能圖示格（-1 用圖檔、-2 是道具）, 圖檔, 文字, 湊齊了沒]
function cardCombos(c) {
  if (c.type === 'item') return itemPairs(c.id).sort((a, b) => b[2] - a[2]).slice(0, 1).map(([o, , on]) => [-2, itemIcon(o), ITEMS[o].name, on]);
  if (c.type !== 'new' && c.type !== 'up') return [];
  return comboPairs(c.id).map(([o, e]) => [cardSlot({ id: o }), SKILLS[o].icon || '', comboEffect(e, COMBO_SHORT), true]);
}
const cardViewBeforeCombos = cardView;
cardView = function (c) {
  const v = cardViewBeforeCombos(c);
  if (c.type === 'item' && (c.gains?.length || 1) < 4) { const on = itemPairs(c.id).find(p => p[2]); const text = c.id === 'coin' ? PAIR_TEXT.coin : on?.[1]; if (text) v.more = text; }
  return v;
};
