// 進化：第 10、20、30 級選一招主動技能換打法（每招一次）；道具升到 Lv 5 後，下次開寶箱選一種新效果。
// 只有新版會用到，接在 battle_combos.js 後面執行。技能的進化存在 G.skills[id].evo，道具存在 G.items[id].evo。
const EVO_LEVELS = 3, EVO_COLOR = '#8e2f4a', EVO_ITEM_LV = 5;
const EVO_NAME = { repeat: '連發', huge: '巨大化', blast: '引爆', king: '獵王', more: '增員' };
const EVO_REPEAT = 0.35, EVO_AREA = 0.6, EVO_TARGETS = 3, EVO_BLAST = 0.3, EVO_BLAST_R = 90, EVO_KING = 0.6;
// 這些招放完還要持續一陣子，或同時只能有一個，立刻再放一次只會蓋掉自己。
const EVO_ONCE = new Set(['frostfield', 'axespin', 'starfist', 'fallhammer', 'timebeam', 'railgun', 'elemstorm', 'mgturret', 'raise', 'ghostgate', 'thornmail', 'ironhoof', 'drone', 'shade', 'curse']);
const EVO_SUMMON = new Set(['mgturret', 'raise']);
const EVO_COUNT = { chain: 2, skyblade: 2, windarrow: 3, skyfire: 2, skybolt: 3, shadowbury: 3, fangdance: 6, senjin: 4, timeprison: 3, bonestorm: 4 };   // 其他的一次多 1 個
const evoLoss = id => EVO_SUMMON.has(id) || EVO_COUNT[id] ? 0.15 : 0.25;   // 從 1 個變 2 個的，單發要少一點
// 飛劍的軌道變大，貼身的敵人反而打不到，所以不給巨大化。
const evoReach = id => id === 'flysword' ? '' : SKILLS[id].ups.area !== undefined ? 'area' : SKILLS[id].ups.range !== undefined ? 'range' : '';
const evoSlow = id => castable(id) && !['thornmail', 'ironhoof', 'drone', 'shade'].includes(id);   // 有冷卻可以拉長
function evoKinds(id) {
  const ups = SKILLS[id].ups, list = ['blast', 'king'];
  if (castable(id) && !EVO_ONCE.has(id)) list.push('repeat');
  if (evoReach(id)) list.push('huge');
  if (EVO_SUMMON.has(id) || ups.count !== undefined) list.push('more');
  return list;
}
const minusText = v => `−${pct1(v)}`;
// 一種進化的說明：[效果, 代價或補充]
function evoText(id, kind) {
  if (kind === 'repeat') return [`${pct1(EVO_REPEAT)} 機率立刻再放一次`, `代價：每下傷害 ${minusText(0.1)}`];
  if (kind === 'huge') return [`${upgradeText(evoReach(id), EVO_AREA, id)}${SKILLS[id].ups.targets !== undefined ? `<br>攻擊目標 +${EVO_TARGETS}` : ''}`, evoSlow(id) ? '代價：冷卻時間 +20%' : `代價：每下傷害 ${minusText(0.1)}`];
  if (kind === 'blast') return [`打倒的敵人會爆炸，<br>傷害是這一招的 ${pct1(EVO_BLAST)}`, '爆炸不會再引發爆炸'];
  if (kind === 'king') return [`對頭目傷害 +${pct1(EVO_KING)}`, `代價：對其他敵人傷害 ${minusText(0.1)}`];
  if (id === 'mgturret') return ['每次架設 2 座，<br>同時最多 5 座', `代價：每下傷害 ${minusText(evoLoss(id))}`];
  if (id === 'raise') return ['每次多召喚 1 隻，<br>數量上限 +2', `代價：每下傷害 ${minusText(evoLoss(id))}`];
  return [`數量 +${EVO_COUNT[id] || 1}`, `代價：每下傷害 ${minusText(evoLoss(id))}`];
}
// 奧義改變的是同流派的主攻，打出來的傷害跟著主攻的進化走。
const evoOwner = id => SKILLS[id]?.role === '奧義' && SKILL_BRANCH[id] ? BRANCHES[SKILL_BRANCH[id]].main : id;
const evoOf = id => G.skills[evoOwner(id)]?.evo;

// ---- 道具 ----
const DEFEND = '以守為攻';
// n：以守為攻時，每多少點換多少傷害
const ITEM_EVO = {
  sword: ['先制', '對生命 80% 以上的敵人，<br>傷害 +20%'], staff: ['終結', '對生命 35% 以下的敵人，<br>傷害 +30%'],
  lens: ['弱點', '爆擊時有 20% 機率<br>追加一擊', '追加的那一下傷害是 50%'], dagger: ['致命', '爆擊時，對頭目的傷害<br>再 +25%'],
  gloves: ['連打', '普攻有 25% 機率<br>追加一擊', '追加的那一下傷害是 60%'], tome: ['餘韻', '施放技能後 2 秒內，<br>傷害 +12%'],
  fang: ['嗜血', '每 1% 吸血，<br>所有傷害 +2%'], cloak: ['影步', '每 1% 迴避率，<br>所有傷害 +0.6%'], boots: ['疾行', '移動時，所有傷害 +12%'], coin: ['投資', '撿金幣增加的傷害，<br>上限提高到 40%'],
  orb: [DEFEND, '每 100 點最大生命，<br>所有傷害 +4%', '最多 +30%'], ring: [DEFEND, '每秒回復每 1 點，<br>所有傷害 +4%', '最多 +30%'], armor: [DEFEND, '每 10 點防禦，<br>所有傷害 +2%', '最多 +30%'],
  robe: [DEFEND, '每 10 點魔法防禦，<br>所有傷害 +2%', '最多 +30%'], emblem: [DEFEND, '每 10 點護盾上限，<br>所有傷害 +2%', '最多 +30%'],
};
const ITEM_MAX = 0.4;
const itemOwn = id => G.items[id]?.evo === 'own';
const itemBoost = (id, key) => G.items[id]?.evo === 'max' && key !== 'coin' ? 1 + ITEM_MAX : 1;   // 掉落率不跟著變高
// 道具目前真正給的數值（含「極致」）。
function itemLive(id, it) { const b = { ...itemStats(id, it) }; for (const k in b) b[k] *= itemBoost(id, k); return b; }
const itemEvoText = (id, kind) => kind === 'max' ? ['這件道具的所有效果<br>提高 40%', id === 'coin' ? '掉落率除外' : '之後升級的部分也算'] : [ITEM_EVO[id][1], ITEM_EVO[id][2] || '原本的加成照常保留'];
const itemEvoName = (id, kind) => `${ITEMS[id].name}・${kind === 'max' ? '極致' : ITEM_EVO[id][0]}`;
function itemEvoMult(e, id) {
  const st = G.st, cap = v => Math.min(0.3, v);
  let m = 0;
  if (itemOwn('sword') && e.hp >= e.maxHp * 0.8) m += 0.2;
  if (itemOwn('staff') && e.hp <= e.maxHp * 0.35) m += 0.3;
  if (itemOwn('dagger') && e.rank && G.critHit) m += 0.25;
  if (itemOwn('tome') && G.castAt > G.t - 2) m += 0.12;
  if (itemOwn('fang')) m += st.lifesteal * 2;
  if (itemOwn('cloak')) m += st.dodge * 0.6;
  if (itemOwn('boots') && G.P.moving) m += 0.12;
  if (itemOwn('coin')) m += Math.max(0, Math.min(0.4, 0.01 * Math.floor((G.coinGot || 0) / 10)) - 0.2);
  if (itemOwn('orb')) m += cap(st.maxHp / 100 * 0.04);
  if (itemOwn('ring')) m += cap(st.regen * 0.04);
  if (itemOwn('armor')) m += cap(st.def / 10 * 0.02);
  if (itemOwn('robe')) m += cap(st.mdef / 10 * 0.02);
  if (itemOwn('emblem')) m += cap(st.shieldMax / 10 * 0.02);
  return 1 + m;
}

// ---- 傷害與施放 ----
const rollBeforeEvo = rollDamage;
rollDamage = function (...a) { const d = rollBeforeEvo(...a); G.critHit = d.crit; return d; };
const hitMultBeforeEvo = talentHitMult;
talentHitMult = function (e, id) {
  const kind = evoOf(id), main = evoOwner(id);
  const m = kind === 'king' ? (e.rank ? 1 + EVO_KING : 0.9) : kind === 'repeat' || (kind === 'huge' && !evoSlow(main)) ? 0.9 : kind === 'more' ? 1 - evoLoss(main) : 1;
  return hitMultBeforeEvo(e, id) * m * itemEvoMult(e, id);
};
const cooldownBeforeEvo = cooldown;
cooldown = function (id) { return cooldownBeforeEvo(id) * (G.skills[id]?.evo === 'huge' && evoSlow(id) ? 1.2 : 1); };
const hitBeforeEvo = hitEnemy;
hitEnemy = function (e, base, id, force, extra) {
  const alive = !e.dead, d = hitBeforeEvo(e, base, id, force, extra);
  if (!d || !alive || G.evoHit) return d;
  // 追加的這幾下不會再觸發追加。
  const again = k => hitBeforeEvo(e, base * k, id, false, extra), free = G.hitFree;
  G.evoHit = true;
  try {
    if (e.dead && evoOf(id) === 'blast') {
      G.hitFree = true;
      if (G.rings.length < 24) addRing(e.x, e.y - 10, 12, EVO_BLAST_R, 0.3, '#ffb45c', 6);
      const v = Math.max(base, BASE_DMG[evoOwner(id)] || 0) * EVO_BLAST;
      for (const o of [...G.enemies]) if (!o.dead && !o.under && Math.hypot(o.x - e.x, o.y - e.y) <= EVO_BLAST_R + o.r) hitEnemy(o, v, id, false, extra);
    }
    if (!e.dead && d.crit && itemOwn('lens') && Math.random() < 0.2) again(0.5);
    if (!e.dead && id === 'basic' && itemOwn('gloves') && Math.random() < 0.25) again(0.6);
  } finally { G.evoHit = false; G.hitFree = free; }
  return d;
};
const castsBeforeEvo = updateCasts;
updateCasts = function (dt) {
  const S = G.skills, was = {};
  for (const id in S) was[id] = S[id].firedAt;
  castsBeforeEvo(dt);
  for (const id in S) {
    const s = S[id];
    if (s.firedAt === undefined || s.firedAt === was[id]) continue;
    G.castAt = G.t;
    if (s.evo === 'more' && EVO_SUMMON.has(id)) {
      const x = G.P.x + rand(-60, 60), y = G.P.y + rand(-40, 40);
      if (id === 'raise') ncSummon(x, y, 'raise'); else enTurret('mg', x, y);
    }
    if (s.evo !== 'repeat') continue;
    s.again = !s.again && Math.random() < EVO_REPEAT;
    if (s.again) { s.cd = s.pcd = 0.12; s.castRdy = true; s.firedAt = undefined; }
  }
};
if (typeof ncCap === 'function') { const capBeforeEvo = ncCap; ncCap = function () { return capBeforeEvo() + (G.skills.raise?.evo === 'more' ? 2 : 0); }; }
const turretBeforeEvo = enTurret;
enTurret = function (kind, ...a) {
  if (kind !== 'mg' || G.skills.mgturret?.evo !== 'more') return turretBeforeEvo(kind, ...a);
  // 規則本身最多留 3 座：先把最新的 2 座收起來再架，就變成最多 5 座，超過時一樣收掉最舊的。
  const kept = G.enturrets.filter(t => t.kind === 'mg' && !t.gone).slice(-2);
  G.enturrets = G.enturrets.filter(t => !kept.includes(t));
  turretBeforeEvo(kind, ...a);
  G.enturrets.splice(G.enturrets.length - 1, 0, ...kept);
};

// ---- 選卡 ----
RUN_FIELDS.push('evoN');
const promptLevel = () => G.P.level - G.pending + 1;
// 一輪最多三張，盡量不同招、不同種。
function evoPicks() {
  const picks = [], all = shuffled(comboMains().filter(id => G.skills[id] && !G.skills[id].evo).flatMap(id => evoKinds(id).map(kind => ({ type: 'evo', id, kind }))));
  while (picks.length < 3 && all.length) {
    const seen = c => picks.filter(p => p.id === c.id).length * 2 + picks.filter(p => p.kind === c.kind).length * 3;
    all.sort((a, b) => seen(a) - seen(b));
    picks.push(all.shift());
  }
  return picks;
}
const rollCardsBeforeEvo = rollCards;
rollCards = function () {
  const lv = promptLevel(), due = n => Math.min(EVO_LEVELS, Math.floor(n / 10));
  if (G.evoN === undefined) G.evoN = due(lv - 1);   // 打到一半的舊存檔：從下一次進化等級開始
  const list = rollCardsBeforeEvo();
  if (due(lv) <= G.evoN) return list;
  const picks = evoPicks();
  return picks.length ? [...picks, ...list].slice(0, 3) : list;
};
const rollItemsBeforeEvo = rollItems;
rollItems = function () {
  const due = shuffled(Object.keys(G.items).filter(id => G.items[id].tier + 1 >= EVO_ITEM_LV && !G.items[id].evo));
  const list = rollItemsBeforeEvo();
  if (!due.length) return list;
  return [...due.map(id => ({ type: 'itemevo', id, kind: 'own' })), ...due.map(id => ({ type: 'itemevo', id, kind: 'max' }))].slice(0, 3).concat(list).slice(0, 3);
};
const banishBeforeEvo = banishCard;
banishCard = function (i) { if (cards[i]?.type !== 'evo') banishBeforeEvo(i); };
const evoName = id => SKILLS[id].name + (G.skills[id]?.evo ? '・' + EVO_NAME[G.skills[id].evo] : '');
const cardViewBeforeEvo = cardView;
cardView = function (c) {
  if (c.type === 'evo') {
    const [desc, more] = evoText(c.id, c.kind);
    return { icon: SKILLS[c.id].icon, name: `${SKILLS[c.id].name}・${EVO_NAME[c.kind]}`, role: catOf(c.id), sub: `Lv ${G.skills[c.id].level}`, band: '突破', color: EVO_COLOR, desc, more };
  }
  if (c.type === 'itemevo') {
    const [desc, more] = itemEvoText(c.id, c.kind);
    return { icon: itemIcon(c.id), glyph: ITEMS[c.id].glyph, glyphColor: ITEMS[c.id].color, name: itemEvoName(c.id, c.kind), role: '道具', sub: `Lv ${G.items[c.id].tier + 1}`, band: '突破', color: EVO_COLOR, desc, more };
  }
  const own = c.type === 'item' && G.items[c.id]?.evo;
  const v = cardViewBeforeEvo(own === 'max' ? { ...c, gains: c.gains.map(g => ({ ...g, amount: g.amount * itemBoost(c.id, g.key) })) } : c);
  if (own) v.name = itemEvoName(c.id, own);
  if (c.type === 'up' && G.skills[c.id]?.evo) v.name = evoName(c.id);
  return v;
};
const applyCardBeforeEvo = applyCard;
applyCard = function (c) {
  if (c.type === 'evo') {
    const s = G.skills[c.id];
    s.evo = c.kind; G.evoN = (G.evoN || 0) + 1;
    // 直接加在這一招的數值裡，畫面、說明和存檔才會一致。
    if (c.kind === 'huge') { s.b[evoReach(c.id)] += EVO_AREA; if (SKILLS[c.id].ups.targets !== undefined) s.b.targets = (s.b.targets || 0) + EVO_TARGETS; }
    if (c.kind === 'more' && !EVO_SUMMON.has(c.id)) s.b.count += EVO_COUNT[c.id] || 1;
  } else if (c.type === 'itemevo') G.items[c.id].evo = c.kind;
  if (c.type === 'evo' || c.type === 'itemevo') { addRing(G.P.x, G.P.y, 20, 200, 0.5, '#ffd23a', 8, true); return applyCardBeforeEvo({ type: 'done' }); }
  return applyCardBeforeEvo(c);
};
const skillTipBeforeEvo = skillTip;
skillTip = function (id) {
  const t = skillTipBeforeEvo(id), kind = G.skills[id]?.evo;
  if (kind) { t[0] = t[0].replace(SKILLS[id].name, evoName(id)); t[1] += '\n◆ 突破\n' + evoText(id, kind).map(x => x.replace(/<br>/g, '\n')).join('\n'); }
  return t;
};
