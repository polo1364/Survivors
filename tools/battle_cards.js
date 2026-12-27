// 升級卡、被動卡、道具卡的「多條效果」：依品階一次給 2～5 條，每張至少一條和攻擊有關。
// 只有新版會用到，接在共用規則後面、battle_driver.js 前面執行；經典版照舊一張一條。
const LINE_N = [[2, 2], [2, 3], [3, 3], [3, 4], [4, 4], [5, 5]];   // 普通、優良、精良、稀有、史詩、傳說
const LINE_MULT = [0.4, 0.44, 0.48, 0.52, 0.58, 0.65];               // 條數變多，單條數值就要比舊制小
const swing = () => 0.75 + 0.5 * Math.random();                      // 每一條各自抽數值：平均的 75%～125%
const MAGIC_CLS = new Set(['mage', 'chrono', 'engineer', 'necro', 'warlock']);
const attackStat = () => MAGIC_CLS.has(heroClass()) ? 'staff' : 'sword';
const lineCount = tier => { const [a, b] = LINE_N[tier]; return a + Math.floor(Math.random() * (b - a + 1)); };
const shuffled = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---- 技能卡 ----
// cdm、boss：這一招自己的爆擊傷害、對頭目傷害。a 開頭的四種寫在輔助、強化卡上，加給它搭配的技能：流派卡加給同流派，通用卡加給所有技能。
const EXTRA_UP = { crit: 0.05, cdm: 0.12, boss: 0.1 }, AID_UP = { aid: 0.08, acrit: 0.03, acdm: 0.08, aboss: 0.08 };
Object.assign(UP_LABEL, { cdm: '爆擊傷害', boss: '對頭目傷害' });
const AID_LABEL = { aid: '傷害', acrit: '爆擊率', acdm: '爆擊傷害', aboss: '對頭目傷害' };
const mkSkillOne = mkSkill;
mkSkill = function () { const s = mkSkillOne(); for (const k of ['cdm', 'boss', ...Object.keys(AID_UP)]) s.b[k] = 0; return s; };
const NO_CRIT = new Set(['thornmail']);   // 荊棘甲看最大生命算傷害，不會爆擊
const deals = id => id === 'basic' || BASE_DMG[id] != null || SKILLS[id]?.role === '主攻';
let aidMap = {};
const aidFor = (id, key) => id === 'basic' || !SKILLS[id] ? 0 : (aidMap[SKILL_BRANCH[id]]?.[key] || 0) + (aidMap['*']?.[key] || 0);
const computeStatsOne = computeStats;
computeStats = function () {
  aidMap = {};
  for (const id in G.skills) for (const k in AID_UP) {
    const v = G.skills[id].b[k]; if (!v) continue;
    const m = aidMap[SKILL_BRANCH[id] || '*'] ||= {}; m[k] = (m[k] || 0) + v;
  }
  const st = computeStatsOne(); st.boss = itemValue('boss');
  return st;
};
const talentDmgOne = talentDmg;
talentDmg = function (id) { return talentDmgOne(id) + aidFor(id, 'aid'); };
const rollDamageOne = rollDamage;
rollDamage = function (base, id, force, extra) {
  const st = G.st, crit = st.crit, dmg = st.critDmg;
  st.crit = crit + aidFor(id, 'acrit'); st.critDmg = Math.min(4, dmg + (G.skills[id].b.cdm || 0) + aidFor(id, 'acdm'));
  const d = rollDamageOne(base, id, force, extra);
  st.crit = crit; st.critDmg = dmg;
  return d;
};
const talentHitMultOne = talentHitMult;
talentHitMult = function (e, id) { return talentHitMultOne(e, id) * (e.rank ? 1 + (G.st.boss || 0) + (G.skills[id]?.b.boss || 0) + aidFor(id, 'aboss') : 1); };
const upgradeTextOne = upgradeText;
upgradeText = function (key, amount, id) {
  // 每條都寫成「名稱 +數字」，卡面才能左右對齊。
  if (key === 'targets') return `攻擊目標 +${amount}`;
  if (key === 'pierce') return `穿透 +${amount}`;
  if (!AID_LABEL[key]) return upgradeTextOne(key, amount, id);
  return `${SKILL_BRANCH[id] ? SKILLS[id].school : '技能'}${AID_LABEL[key]} +${pct1(amount)}`;
};
function skillLine(id, key, tier) {
  const own = SKILLS[id].ups[key], m = LINE_MULT[tier];
  if (key === 'count') return { key, amount: (tier >= 4 ? 2 : 1) * (own > 1 ? own : 1) };
  if (key === 'targets' && id !== 'basic') return { key, amount: Math.max(1, tier + Math.floor(Math.random() * 3)) };   // 範圍招：普通 1～2、傳說 5～7
  if (key === 'targets' || key === 'pierce') return { key, amount: 1 };
  const v = (own ?? (key === 'dmg' ? 0.15 : EXTRA_UP[key] ?? AID_UP[key])) * m * swing();
  return { key, amount: key === 'shield' || key === 'def' ? Math.max(1, Math.round(v)) : Math.round(v * 1000) / 1000 };
}
rollUpgrade = function (id) {
  const tier = rollTier(), n = lineCount(tier), ups = SKILLS[id].ups, b = G.skills[id].b, hurts = deals(id);
  const attack = ups.dmg !== undefined || hurts ? 'dmg' : 'aid';
  const usable = k => k !== attack && !((k === 'crit' || k === 'cdm') && NO_CRIT.has(id)) && !(k === 'cdr' && cdMaxed(id)) && !(k === 'crit' && G.st.crit + b.crit >= 0.6) && !(k === 'cdm' && G.st.critDmg + b.cdm >= 4);
  // 多一發、多穿透的效果最明顯，出現機會較低，免得每張都是。
  const pool = Object.keys(ups).filter(usable).map(k => ({ k, w: k === 'count' || k === 'pierce' ? 0.35 : 1 })), keys = [];
  while (pool.length && keys.length < n - 1) keys.push(pickWeighted(pool).k);
  for (const k of shuffled(Object.keys(hurts ? EXTRA_UP : AID_UP))) if (keys.length < n - 1 && !keys.includes(k) && usable(k)) keys.push(k);
  keys.splice(Math.min(1, keys.length), 0, attack);
  return { tier, gains: keys.map(k => skillLine(id, k, tier)) };
};

// ---- 道具卡與被動卡的附加條 ----
// 兩者共用同一組數值名稱：道具存在 G.items[id].b，被動卡的附加條存在 G.passives[id].b。
const BOSS_BASE = 0.08;
const STAT_NAME = { sword: '物理傷害', staff: '魔法傷害', lens: '爆擊率', dagger: '爆擊傷害', gloves: '攻擊速度', tome: '吟唱速度', orb: '最大生命', ring: '每秒生命回復', armor: '防禦', robe: '魔法防禦', cloak: '迴避率', emblem: '護盾', fang: '吸血', coin: '掉落率', boots: '移動速度', boss: '對頭目傷害' };
const WHOLE = new Set(['orb', 'armor', 'robe', 'emblem']);
const statLine = (k, v) => `${STAT_NAME[k]} +${WHOLE.has(k) ? Math.round(v) : k === 'ring' ? v.toFixed(1) : pct1(v)}`;
const statAmount = (k, m) => {
  const v = (k === 'boss' ? BOSS_BASE : ITEMS[k].base) * m;
  return WHOLE.has(k) ? Math.max(1, Math.round(v)) : k === 'ring' ? Math.max(0.1, Math.round(v * 10) / 10) : Math.round(v * 1000) / 1000;
};
const CAPPED = { lens: ['crit', 0.6], dagger: ['critDmg', 4], fang: ['lifesteal', 0.1], cloak: ['dodge', 0.4], coin: ['drop', 1.5], gloves: ['atkSpeed', 2] };
const statOpen = k => !CAPPED[k] || G.st[CAPPED[k][0]] < CAPPED[k][1] - 1e-9;
// 每件道具的附加條，第一條固定會有；@ 是這個職業用的傷害種類。防護類第一條就是傷害，拿了也有輸出。掉落率只有幸運幣有。
const ITEM_WITH = {
  sword: ['gloves', 'boss', 'lens', 'dagger', 'orb'], staff: ['tome', 'boss', 'lens', 'dagger', 'orb'], lens: ['dagger', 'boss', '@', 'gloves', 'orb'], dagger: ['lens', '@', 'boss', 'gloves', 'orb'],
  gloves: ['@', 'lens', 'boots', 'boss', 'orb'], tome: ['@', 'lens', 'boss', 'orb', 'dagger'], orb: ['@', 'ring', 'armor', 'robe', 'boss'], ring: ['@', 'orb', 'robe', 'armor', 'boss'],
  armor: ['@', 'orb', 'robe', 'emblem', 'boss'], robe: ['@', 'orb', 'armor', 'emblem', 'boss'], cloak: ['@', 'boots', 'lens', 'orb', 'boss'], emblem: ['@', 'armor', 'orb', 'robe', 'boss'],
  fang: ['@', 'orb', 'dagger', 'ring', 'boss'], coin: ['boots', '@', 'lens', 'orb', 'boss'], boots: ['gloves', '@', 'cloak', 'orb', 'boss'],
};
const PASSIVE_WITH = {
  sharpen: ['lens', 'boss', 'dagger', 'gloves', 'orb'], haste: ['@', 'lens', 'boots', 'boss', 'orb'], expand: ['@', 'boss', 'gloves', 'lens', 'orb'], swift: ['@', 'cloak', 'gloves', 'orb', 'boss'],
  magnet: ['@', 'boots', 'orb', 'lens', 'boss'], tough: ['@', 'armor', 'robe', 'emblem', 'boss'], edge: ['dagger', '@', 'boss', 'gloves', 'orb'], rend: ['lens', '@', 'boss', 'gloves', 'orb'],
  thirst: ['@', 'orb', 'gloves', 'dagger', 'boss'], iron: ['@', 'orb', 'emblem', 'ring', 'boss'], evade: ['@', 'boots', 'lens', 'orb', 'boss'],
};
const HEART_WITH = ['@', 'boss', 'gloves', 'orb', 'boots'];
const MAIN_MULT = [0.85, 0.95, 1.05, 1.15, 1.3, 1.5], SIDE_MULT = [0.3, 0.32, 0.35, 0.38, 0.42, 0.5];
function sideKeys(list, n, main) {
  const all = list.map(k => k === '@' ? attackStat() : k).filter((k, i, a) => k !== main && a.indexOf(k) === i && statOpen(k));
  return [all[0], ...shuffled(all.slice(1))].filter(Boolean).slice(0, n);
}
const itemStats = (id, it) => it.b || { [id]: ITEMS[id].base * (it.tier + 1) };   // 舊存檔的道具只有品階：照舊制換算成同樣的數值
itemValue = function (key, tier) {
  if (tier !== undefined) return ITEMS[key].base * (tier + 1);
  let v = 0;
  for (const id in G.items) v += (itemStats(id, G.items[id])[key] || 0) * itemBoost(id, key);
  for (const id in G.passives) v += G.passives[id].b?.[key] || 0;
  return v;
};
function rollItem(id) {
  const tier = rollTier(), side = sideKeys(ITEM_WITH[id], lineCount(tier) - 1, id);
  return { type: 'item', id, tier, gains: [{ key: id, amount: statAmount(id, id === 'coin' ? 0.75 + 0.25 * Math.random() : MAIN_MULT[tier] * swing()) }, ...side.map(key => ({ key, amount: statAmount(key, SIDE_MULT[tier] * swing()) }))] };
}
// 對這個職業沒有作用的道具不出現。
const itemUseless = id => heroClass() !== 'spellblade' && id === (attackStat() === 'staff' ? 'sword' : 'staff');
rollItems = function () {
  const full = Object.keys(G.items).length >= ITEM_SLOTS;
  const picks = shuffled(Object.keys(ITEMS).filter(id => (G.items[id] || !full) && !itemUseless(id))).slice(0, 3).map(rollItem);
  while (picks.length < 3) picks.push({ type: 'heal', id: 'heal' });
  return starChestPick(picks);
};
const PASSIVE_MULT = [0.35, 0.4, 0.45, 0.5, 0.6, 0.75];
function rollPassive(c) {
  const side = sideKeys(PASSIVE_WITH[c.id] || HEART_WITH, lineCount(c.tier) - 1);
  c.add = Math.round(PASSIVE_MULT[c.tier] * swing() * 100) / 100;
  c.gains = side.map(key => ({ key, amount: statAmount(key, SIDE_MULT[c.tier] * 0.8 * swing()) }));
  return c;
}
const rollCardsOne = rollCards;
rollCards = function () { const list = rollCardsOne(); for (const c of list) if (c.type === 'pup') rollPassive(c); return list; };
const banishCardOne = banishCard;
banishCard = function (i) { banishCardOne(i); if (cards[i]?.type === 'pup' && !cards[i].gains) rollPassive(cards[i]); };

// ---- 卡面與套用 ----
const bold = list => list.map(t => `<b>${t}</b>`).join('<br>');
const cardViewOne = cardView;
cardView = function (c) {
  if (c.type === 'item') {
    const own = G.items[c.id], T = TIERS[c.tier || 0], gains = c.gains || [{ key: c.id, amount: ITEMS[c.id].base }], lv = own ? own.tier + 1 : 0;
    return { icon: itemIcon(c.id), glyph: ITEMS[c.id].glyph, glyphColor: ITEMS[c.id].color, name: ITEMS[c.id].name, isNew: false, role: '道具', sub: own ? `Lv ${lv} → Lv ${lv + 1}` : '新道具',
      band: T.name, color: T.color, desc: bold(gains.map(g => statLine(g.key, g.amount))), more: '' };
  }
  const v = cardViewOne(c);
  // 升級卡只留效果本身，畫面才乾淨。
  if (c.type === 'up') { v.school = ''; v.more = ''; }
  if (c.type === 'pup' && c.gains) {
    const d = PASSIVES[c.id];
    v.add = c.add;
    v.desc = bold([d.unit(c.add), ...c.gains.map(g => statLine(g.key, g.amount))]);
    v.more = '';
  }
  return v;
};
const applyCardOne = applyCard;
applyCard = function (c) {
  const add = (o, gains) => { for (const g of gains) o[g.key] = Math.round(((o[g.key] || 0) + g.amount) * 1e4) / 1e4; };
  if (c.type === 'item') {
    const it = G.items[c.id] || { tier: -1, b: {} };
    it.b = { ...itemStats(c.id, it) };
    add(it.b, c.gains || [{ key: c.id, amount: ITEMS[c.id].base }]);
    it.tier++; it.top = Math.max(it.top || 0, c.tier || 0);
    G.items[c.id] = it;
  } else if (c.type === 'pup' && c.gains) add(G.passives[c.id].b ||= {}, c.gains);
  applyCardOne(c.type === 'item' ? { type: 'done' } : c);
};
const passiveTipOne = passiveTip;
passiveTip = function (id) {
  const t = passiveTipOne(id), b = G.passives[id].b;
  if (b) t[1] += '\n' + Object.entries(b).map(([k, v]) => statLine(k, v)).join('\n');
  return t;
};
