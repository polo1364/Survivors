// 魔劍士的進化天賦：魔刃流（雙極磁場與彈刃）、附魔流（元素彈與元素劍）、地劍流（劍環與魔紋陣）。
// 共用零件在 growth_swordsman.js；addFire、addRunner 在 growth_ranger.js；justCast、growBar 在 growth_warlock.js。
addGrowTrees('spellblade', [{
  mblade: '0 2 3|0 0 dmg:0 5 P|0 2 dmg:1 5 P|0 3 dmg:2 5 P|1 0 s1 1 00|1 2 cdr:1 3 02|1 3 s3 1 03|2 0 cdr:0 3 10|2 1 crit 5 20|2 2 s2 1 12|3 1 critd 5 21|3 2 dur:1 3 22|3 3 cdr:2 3 13|4 0 haste 3 20|4 2 hp 3 32|4 3 dur:2 3 33',
  enchant: '0 2 3|0 0 dmg:0 5 P|0 2 dmg:1 5 P|0 3 dmg:2 5 P|1 0 cdr:0 3 00|1 2 s2 1 02|1 3 cdr:2 3 03|2 0 s1 1 10|2 2 cdr:1 3 12|2 3 s3 1 13|3 0 area:0 3 20|3 1 crit 5 32|3 2 area:1 3 22|3 3 dur:2 3 23|4 0 hp 3 30|4 1 haste 3 31|4 2 critd 5 32',
  gsword: '1 2 3|0 1 dmg:0 5 P|0 2 dmg:1 5 P|0 3 dmg:2 5 P|1 1 s1 1 01|1 2 s2 1 02|1 3 cdr:2 3 03|2 0 crit 5 21|2 1 cdr:0 3 11|2 2 cdr:1 3 12|2 3 s3 1 13|3 0 critd 5 20|3 2 area:1 3 22|3 3 area:2 3 23|4 0 haste 3 30|4 2 hp 3 32',
}, {
  mblade: '0 2 3|0 0 sbCross 5 P|0 2 sbThird 3 P|0 3 sbSplit 5 P|1 0 dmg:0 5 00|1 2 s2 1 02|1 3 dmg:2 5 03|2 0 s1 1 10|2 2 dmg:1 5 12|2 3 s3 1 13|3 0 sbBack 5 20|3 1 critd 5 32|3 2 sbSlam 5 22|3 3 sbPair 3 23|4 0 cdr:0 3 30|4 1 boss 3 31|4 2 cdr:1 3 32',
  enchant: '1 2 3|0 1 sbTri 3 P|0 2 sbBoth 5 P|0 3 sbEdge 5 P|1 1 s1 1 01|1 2 s2 1 02|1 3 dmg:2 5 03|2 0 critd 5 21|2 1 dmg:0 5 11|2 2 dmg:1 5 12|2 3 s3 1 13|3 0 boss 3 20|3 2 sbReact 5 22|3 3 sbHover 3 23|4 0 crit 5 30|4 2 cdr:1 3 32',
  gsword: '0 1 3|0 0 sbScarT 3 P|0 1 sbOuter 5 P|0 3 sbDraw 3 P|1 0 s1 1 00|1 1 dmg:1 5 01|1 3 s3 1 03|2 1 s2 1 11|2 2 critd 5 23|2 3 dmg:2 5 13|3 0 dmg:0 5 10|3 1 sbFence 3 21|3 2 boss 3 22|4 0 sbGrove 2 30|4 1 cdr:1 3 31|4 3 sbMore 2 23',
}, {
  mblade: '1 2 3|0 1 sbBack 5 P|0 2 sbSlam 5 P|0 3 sbPair 3 P|1 1 s1 1 01|1 2 s2 1 02|1 3 sbPrism 2 03|2 0 boss 3 21|2 1 sbSky 5 11|2 2 sbCore 3 12|2 3 s3 1 13|3 0 crit 5 20|3 2 dmg:1 5 22|3 3 dmg:2 5 23|4 0 critd 5 30|4 2 cdr:1 3 32',
  enchant: '0 1 3|0 0 sbTwice 5 P|0 1 sbReact 5 P|0 3 sbHover 3 P|1 0 s1 1 00|1 1 sbComet 3 01|1 3 s3 1 03|2 1 s2 1 11|2 2 boss 3 23|2 3 sbDrake 5 13|3 0 sbStormT 3 10|3 1 dmg:1 5 21|3 2 crit 5 22|4 0 dmg:0 5 30|4 1 cdr:1 3 31|4 3 dmg:2 5 23',
  gsword: '0 1 3|0 0 sbGrove 2 P|0 1 sbFence 3 P|0 3 sbMore 2 P|1 0 sbTomb 5 00|1 1 s2 1 01|1 3 sbGrand 5 03|2 0 s1 1 10|2 1 sbFly 2 11|2 3 s3 1 13|3 0 dmg:0 5 20|3 1 dmg:1 5 21|3 2 boss 3 31|3 3 dmg:2 5 23|4 1 cdr:1 3 31|4 2 crit 5 32|4 3 cdr:2 3 33',
}]);
Object.assign(GROW_STATS, {
  sbCross: ['talent_mastery', 0.1, '%', ['交錯傷害', 'Cross Damage', '交錯ダメージ']], sbBack: ['talent_mastery', 0.1, '%', ['回刃傷害', 'Return Damage', '返し刃ダメージ']], sbSky: ['talent_mastery', 0.1, '%', ['極光傷害', 'Aurora Damage', '極光ダメージ']],
  sbThird: ['talent_reach', 0.12, '%', ['磁場寬度', 'Field Width', '磁場の太さ']], sbSlam: ['talent_mastery', 0.1, '%', ['相吸傷害', 'Slam Damage', '引き合いダメージ']], sbCore: ['talent_head_start', 0.5, 's', ['磁核時間', 'Core Time', '磁核の時間']],
  sbSplit: ['talent_mastery', 0.1, '%', ['分光傷害', 'Split Damage', '分光ダメージ']], sbPair: ['talent_head_start', 0.5, 's', ['彈刃時間', 'Blade Time', '跳ね刃の時間']], sbPrism: ['icon_wave_mastery', 2, 'n', ['稜光數量', 'Prism Blades', '稜光の数']],
  sbTri: ['talent_affinity', 0.03, '%', ['感電加深', 'Shock Power', '感電の強化']], sbTwice: ['talent_mastery', 0.1, '%', ['連爆傷害', 'Echo Damage', '連爆ダメージ']], sbStormT: ['talent_head_start', 0.5, 's', ['風暴時間', 'Storm Time', '嵐の時間']],
  sbBoth: ['talent_mastery', 0.1, '%', ['同發傷害', 'Second Orb', '同時弾ダメージ']], sbReact: ['talent_mastery', 0.1, '%', ['反應傷害', 'React Damage', '反応ダメージ']], sbComet: ['talent_reach', 0.12, '%', ['彗星範圍', 'Comet Area', '彗星の範囲']],
  sbEdge: ['talent_mastery', 0.1, '%', ['元素爆傷害', 'Element Damage', '属性爆発ダメージ']], sbHover: ['talent_head_start', 0.5, 's', ['元素劍時間', 'Sword Time', '属性剣の時間']], sbDrake: ['talent_mastery', 0.1, '%', ['元素龍傷害', 'Dragon Damage', '属性竜ダメージ']],
  sbScarT: ['talent_head_start', 0.5, 's', ['劍痕時間', 'Scar Time', '剣痕の時間']], sbGrove: ['icon_wave_mastery', 1, 'n', ['劍林數量', 'Grove Swords', '剣林の数']], sbTomb: ['talent_mastery', 0.1, '%', ['巨劍傷害', 'Titan Damage', '巨剣ダメージ']],
  sbOuter: ['talent_mastery', 0.1, '%', ['外環傷害', 'Outer Damage', '外輪ダメージ']], sbFence: ['talent_head_start', 0.5, 's', ['劍欄時間', 'Fence Time', '剣柵の時間']], sbFly: ['icon_wave_mastery', 2, 'n', ['飛劍數量', 'Flying Swords', '飛剣の数']],
  sbDraw: ['talent_reach', 0.12, '%', ['引陣範圍', 'Pull Area', '引陣の範囲']], sbMore: ['icon_wave_mastery', 1, 'n', ['連陣數量', 'Extra Circles', '連陣の数']], sbGrand: ['talent_mastery', 0.1, '%', ['大陣傷害', 'Grand Damage', '大陣ダメージ']],
});
GROW_MOVES.spellblade = {
  mblade: [
    { skill: 'sbwave', art: 'sbwave', base: 0.803, step: 0.798, name: ['魔刃波', 'Blade Wave', '魔刃波'], text: ['射出劍氣，物理和魔法輪流', 'Fires sword waves, physical and magic in turn', '物理と魔法が交互の剣気を放つ'], steps: [
      ['twinblade', ['交錯', 'Crossing Waves', '交錯'], ['每第 2 次，左右再各射一道', 'Every 2nd cast adds one more wave on each side', '2回ごとに左右へもう1本ずつ放つ']],
      ['resonance', ['回刃', 'Returning Blade', '返し刃'], ['劍氣飛到底會再飛回來', 'Each wave flies back from the far end', '剣気は端まで飛ぶと戻ってくる']],
      ['aurora', ['極光斬', 'Aurora Slash', '極光斬'], ['每第 3 次，斬出一道巨大的極光', 'Every 3rd cast unleashes a giant aurora slash', '3回ごとに巨大な極光を斬り放つ']]] },
    { skill: 'twinpole', free: true, art: 17, like: 'resonance', cd: 6, dmg: 14, base: 0.273, step: 1.43, ups: { dmg: 0.2, cdr: 0.05, dur: 0.5 }, name: ['雙極磁場', 'Twin Poles', '双極磁場'], text: ['紅、藍兩把魔劍插在怪堆兩側，中間通電 4 秒', 'A red and a blue sword flank a crowd, linked by lightning for 4 seconds', '赤と青の魔剣が群れを挟み、4秒間電流が走る'], steps: [
      [18, ['三角陣', 'Triangle', '三角陣'], ['多插一把，連成三角形', 'A third sword turns it into a triangle', 'もう1本加わり、三角形につながる']],
      [19, ['相吸', 'Attraction', '引き合い'], ['結束時魔劍互相吸住，撞在一起爆開', 'At the end the swords slam together and explode', '最後に魔剣が引き合い、ぶつかって爆発する']],
      [20, ['磁核', 'Magnetic Core', '磁核'], ['每第 2 次，中央生出磁核，把敵人吸進去電', 'Every 2nd cast a core forms, pulling in and shocking enemies', '2回ごとに中央に磁核が生まれ、敵を吸い込む']]] },
    { skill: 'prismblade', free: true, art: 21, like: 'sbwaveM', cd: 5.6, dmg: 18, base: 0.562, step: 1.33, ups: { dmg: 0.2, cdr: 0.05, dur: 0.5 }, name: ['彈刃', 'Ricochet Blade', '跳ね刃'], text: ['丟出光刃，在你周圍彈來彈去 4 秒', 'A blade of light bounces around you for 4 seconds', '光の刃が4秒間、周りを跳ね回る'], steps: [
      [22, ['分光', 'Split Light', '分光'], ['每彈一次，分出一把小光刃', 'Each bounce splits off a small blade', '跳ねるたびに小さな刃が分かれる']],
      [23, ['雙刃', 'Twin Blades', '双刃'], ['紅、藍兩把一起丟出去', 'Throws a red and a blue blade together', '赤と青の2本を一緒に投げる']],
      [24, ['稜光匯聚', 'Prism Collapse', '稜光収束'], ['每第 2 次，8 把光刃從四面八方斬向怪堆', 'Every 2nd cast 8 blades strike a crowd from all sides', '2回ごとに8本の刃が四方から群れを斬る']]] },
  ],
  enchant: [
    { skill: 'enchslash', art: 'enchslash', base: 1.08, step: 1.04, name: ['附魔斬', 'Enchanted Slash', '付呪斬り'], text: ['砍向身前，砍中的地方引發元素爆發', 'A slash that sets off an elemental burst', '前を斬り、当たった場所で元素が爆発する'], steps: [
      [41, ['三相', 'Three Elements', '三相'], ['爆發輪流變成火、冰、雷：燃燒、變慢、多受傷害', 'Bursts turn to fire, ice, then lightning, each with its own effect', '爆発が火・氷・雷と順に変わり、効果も変わる']],
      ['chainburst', ['連爆', 'Chain Burst', '連爆'], ['原地馬上再爆一次', 'It bursts again on the same spot', '同じ場所ですぐにもう一度爆発する']],
      ['elemstorm', ['元素風暴', 'Elemental Storm', '元素の嵐'], ['每第 3 次，捲起火冰雷風暴，追著敵人跑', 'Every 3rd cast a storm of three elements chases enemies', '3回ごとに火氷雷の嵐が巻き起こり、敵を追う']]] },
    { skill: 'elemorb', free: true, art: 25, like: 'infuse', cd: 3, dmg: 24, base: 0.301, step: 1.26, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['元素彈', 'Elemental Orb', '元素弾'], text: ['輪流丟出火、冰、雷：燒地板、凍住、電旁邊', 'Throws fire, ice, then lightning: burns, freezes or arcs', '火・氷・雷を順に投げ、燃やし、凍らせ、感電させる'], steps: [
      [26, ['同發', 'Double Throw', '同時投げ'], ['一次丟出兩種元素', 'Throws two elements at once', '一度に2種類を投げる']],
      [27, ['元素反應', 'Reaction', '元素反応'], ['中過別種元素的敵人，再中會額外爆炸', 'Enemies already hit by another element explode', '別の元素を受けた敵に当たると、さらに爆発する']],
      [28, ['三元彗星', 'Trinity Comet', '三元彗星'], ['每第 3 次，火冰雷合成彗星砸下來', 'Every 3rd cast all three fuse into a falling comet', '3回ごとに三つの元素が彗星となって落ちる']]] },
    { skill: 'elemsword', free: true, art: 29, like: 'enchM', cd: 9, dmg: 16, base: 0.593, step: 1.38, ups: { dmg: 0.2, cdr: 0.05, dur: 0.5 }, name: ['元素劍', 'Elemental Swords', '元素の剣'], text: ['火、冰、雷三把劍浮在身後，輪流刺敵人 5 秒', 'Three elemental swords float behind you and stab for 5 seconds', '火・氷・雷の剣が背後に浮かび、5秒間敵を突く'], steps: [
      [30, ['元素爆', 'Element Break', '元素爆発'], ['刺中時爆出該元素：火燒一片、冰凍住、雷電旁邊', 'Each stab breaks into fire, frost or arcs', '突くと火の爆発、凍結、感電が起こる']],
      [31, ['六劍', 'Six Swords', '六剣'], ['變成 6 把，一次刺出兩把', 'Six swords that strike two at a time', '6本になり、一度に2本で突く']],
      [32, ['元素龍', 'Elemental Dragon', '元素竜'], ['每第 2 次，三劍合成元素龍衝過戰場', 'Every 2nd cast the swords become a dragon that charges', '2回ごとに剣が竜となり、戦場を駆け抜ける']]] },
  ],
  gsword: [
    { skill: 'risesword', free: true, art: 'risesword', base: 0.492, step: 1.02, name: ['地劍', 'Rising Sword', '地剣'], text: ['魔劍從 3 個敵人腳下刺出來', 'Magic swords thrust up under 3 enemies', '3体の敵の足元から魔剣が突き出る'], steps: [
      ['scar', ['劍痕', 'Sword Scar', '剣痕'], ['刺過的地面裂開 2 秒，踩到會受傷', 'The ground stays cracked for 2 seconds, hurting enemies', '突いた地面が2秒間裂け、踏むと傷つく']],
      ['riseM', ['劍林', 'Sword Grove', '剣林'], ['怪最多的地方再刺出 3 把', '3 more swords rise in the thickest crowd', '敵の多い場所にさらに3本突き出る']],
      [42, ['擎天巨劍', 'Titan Sword', '巨剣'], ['每第 3 次，巨大的魔劍破土而出', 'Every 3rd cast a titanic sword bursts from the ground', '3回ごとに巨大な魔剣が地面を破る']]] },
    { skill: 'swordring', free: true, art: 33, like: 'riseM', cd: 4.6, dmg: 26, base: 1.17, step: 1.09, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['劍環', 'Sword Ring', '剣の輪'], text: ['一圈魔劍從你周圍的地面刺出來', 'A ring of swords thrusts up around you', '周りの地面から魔剣が輪になって突き出る'], steps: [
      [34, ['外環', 'Outer Ring', '外輪'], ['外面再刺出更大的一圈', 'A second, wider ring follows', '外側にさらに大きな輪が続く']],
      [35, ['劍欄', 'Sword Fence', '剣の柵'], ['劍留在原地 2 秒，擋住並割傷敵人', 'The swords stay 2 seconds, blocking and cutting enemies', '剣が2秒残り、敵を阻んで切り裂く']],
      [36, ['萬劍朝宗', 'Sword Exodus', '万剣乱舞'], ['每第 3 次，所有的劍拔地而起，射向四周', 'Every 3rd cast all the swords fly out in every direction', '3回ごとにすべての剣が抜け、四方へ飛ぶ']]] },
    { skill: 'runecircle', free: true, art: 37, like: 'swordtomb', cd: 3.6, dmg: 32, base: 0.543, step: 1.14, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['魔紋陣', 'Rune Circle', '魔紋陣'], text: ['在怪堆腳下畫出魔紋，隨後光柱沖天', 'Draws a rune under a crowd, then a pillar of light erupts', '群れの足元に魔紋を描き、光の柱が噴き上がる'], steps: [
      [38, ['引陣', 'Drawing Circle', '引き寄せの陣'], ['發動前把敵人吸進陣裡', 'Pulls enemies in before it erupts', '発動前に敵を陣へ引き込む']],
      [39, ['連陣', 'Linked Circles', '連陣'], ['旁邊再畫出 2 個小魔紋', '2 smaller circles appear beside it', '隣に小さな魔紋が2つ現れる']],
      [40, ['天地大陣', 'Grand Circle', '天地大陣'], ['每第 3 次，畫出超大魔紋，光柱吞沒一切', 'Every 3rd cast a grand circle engulfs everything in light', '3回ごとに巨大な魔紋が光ですべてを飲み込む']]] },
  ],
};

// ---- 物理／魔法輪流：新招也吃得到、也會點亮「交替增傷」 ----
const SB_KIND = { twinpole: 'm', prismblade: 'p', elemorb: 'm', elemsword: 'm', swordring: 'p', runecircle: 'm', enchslash: 'm', risesword: 'm' };
let sbInside = false;
const sbHitBeforeGrow = sbHit;
sbHit = function (...a) { sbInside = true; try { return sbHitBeforeGrow(...a); } finally { sbInside = false; } };
const hitBeforeBlade = hitEnemy;
hitEnemy = function (e, base, id, ...rest) {
  const kind = G.grow && !sbInside && heroClass() === 'spellblade' && SB_KIND[id]; if (!kind) return hitBeforeBlade(e, base, id, ...rest);
  const st = G.st, p = st.phys; if (kind === 'm') st.phys = st.magic;
  try { return hitBeforeBlade(e, base * (G.skills[id]?.alt || 1), id, ...rest); } finally { st.phys = p; }
};
const bladeCast = (id, e, snd) => { const s = G.skills[id]; s.alt = sbCast(SB_KIND[id]); SFX.play(snd); s.cd = cooldown(id); faceTo(e); return s.k = (s.k || 0) + 1; };

// ---- 魔刃流 ----
const plasma = (x, y, r, v, id, each) => { swRing(x, y, r, v, id, each); art('plasma', x, y - 8, r * 2.1, 0.42); };
function tickWaves() {
  const s = G.skills.sbwave, P = G.P; if (!s) return; const fresh = G.sbwaves.filter(w => !w.seen); if (!fresh.length) return; for (const w of fresh) w.seen = true;
  const w = fresh[0], k = s.k = (s.k || 0) + 1, more = (x, y, ang, m, o) => G.sbwaves.push({ ...w, x, y, ang, hit: new Set(), n: 0, seen: true, dmg: w.dmg * m, ...o }), L = SB_WAVE_RANGE, back = (x, y, ang, m) => later(L / 620, () => { if (G.skills.sbwave) more(x + Math.cos(ang) * L, y + Math.sin(ang) * L, ang + Math.PI, m * 0.7 * (1 + swUp('mblade', 'sbBack')), { left: L, hits: Infinity, all: true }); }), out = [[w.ang, 1]];
  if (grown('sbwave', 1) && k % 2 === 0) for (const d of [-0.24, 0.24]) { const m = 0.75 * (1 + swUp('mblade', 'sbCross')); more(w.x, w.y, w.ang + d, m); out.push([w.ang + d, m]); }
  if (grown('sbwave', 2)) for (const [a, m] of out) back(w.x, w.y, a, m);
  if (grown('sbwave', 3) && k % 3 === 0) { addRunner('aurora', 'sbwave', P.x, P.y, w.ang, { v: w.dmg * w.k * 2.2 * (1 + swUp('mblade', 'sbSky')), sp: 430, dur: 1, r: 86, push: 40, size: 200 }); SFX.play('aurora'); shake(4); }
}
function castPoles() {
  const P = G.P, c = thickest(320, 110) || nearest(320); if (!c) return;
  const k = bladeCast('twinpole', c, 'risesword'), a = Math.atan2(c.y - P.y, c.x - P.x) + Math.PI / 2, n = grown('twinpole', 1) ? 3 : 2, r = 98 * G.st.area;
  growList('poles').push({ x: c.x, y: c.y, pts: Array.from({ length: n }, (_, i) => [c.x + Math.cos(a + i / n * TAU) * r, c.y + Math.sin(a + i / n * TAU) * r * 0.85]), t: 0, dur: 4 + (G.skills.twinpole.b.dur || 0), tick: 0.25 });
  if (grown('twinpole', 3) && k % 2 === 0) growList('cores').push({ x: c.x, y: c.y, t: -0.3, dur: 2.5 + swUp('mblade', 'sbCore'), tick: 0.1 });
}
const poleEdges = p => p.pts.length > 2 ? [[0, 1], [1, 2], [2, 0]] : [[0, 1]];
function tickPoles(dt) {
  const T = treeState(), v = BASE_DMG.twinpole; if (!G.skills.twinpole) return;
  swLive(T, 'poles', dt, p => {
    if (p.t > 0.2 && p.t < p.dur && swEvery(p, 'tick', 0.3, dt)) { const w = 24 * G.st.area * (1 + (p.pts.length > 2 ? swUp('mblade', 'sbThird') : 0)); for (const e of [...G.enemies]) if (!e.dead && !e.under && poleEdges(p).some(([i, j]) => nearLine(e, ...p.pts[i], ...p.pts[j]) <= w + e.r)) growHit(e, v, 'twinpole'); if (growReady('poleSnd', 0.5)) SFX.play('beam'); }
    if (p.t >= p.dur && grown('twinpole', 2)) { const { x, y } = p; growList('slams').push({ x, y, pts: p.pts, t: 0, dur: 0.18 }); later(0.17, () => { plasma(x, y, 118 * G.st.area, v * 5 * (1 + swUp('mblade', 'sbSlam')), 'twinpole'); SFX.play('elemburst'); shake(4); }); }
  });
  for (const o of T.slams || []) o.t += dt; if (T.slams) T.slams = T.slams.filter(o => o.t < o.dur);
  swLive(T, 'cores', dt, c => { if (c.t <= 0) return; if (swEvery(c, 'tick', 0.3, dt)) { swRing(c.x, c.y, 88 * G.st.area, v * 0.9, 'twinpole'); for (const e of G.enemies) if (!e.dead && !e.under && farOf(e, c.x, c.y) < 200) pullTo(e, c.x, c.y, 0.35); } if (c.t >= c.dur) { plasma(c.x, c.y, 120 * G.st.area, v * 3, 'twinpole'); shake(4); } });
}
const addPblade = (x, y, ang, k, red, dur) => { const L = growList('pblades'); if (L.length < 14) L.push({ x, y, ang, k, red, t: 0, dur, hit: new Map() }); };
function castPrism() {
  const P = G.P, e = nearest(340); if (!e) return;
  const k = bladeCast('prismblade', e, 'bladewave'), v = BASE_DMG.prismblade, a = Math.atan2(e.y - P.y, e.x - P.x), dur = 4 + (G.skills.prismblade.b.dur || 0) + swUp('mblade', 'sbPair');
  addPblade(P.x, P.y, a, 1, true, dur); if (grown('prismblade', 2)) addPblade(P.x, P.y, a + 2.2, 1, false, dur);
  if (grown('prismblade', 3) && k % 2 === 0) later(0.45, () => { const c = thickest(330, 120) || nearest(330); if (!c) return; const { x, y } = c, n = 8 + swUp('mblade', 'sbPrism'); for (let i = 0; i < n; i++) { const q = i / n * TAU; treeShot(i % 2 ? 'g_bblade' : 'g_rblade', x + Math.cos(q) * 230, y + Math.sin(q) * 230, q + Math.PI, { id: 'prismblade', dmg: v * 0.9, left: 230, speed: 620, w: 32, max: 20, size: 78 }); } SFX.play('aurora'); later(0.36, () => { plasma(x, y, 110 * G.st.area, v * 2.4, 'prismblade'); SFX.play('elemburst'); shake(5); }); });
}
function tickPblades(dt) {
  const P = G.P, v = BASE_DMG.prismblade; if (!G.skills.prismblade) return;
  swLive(treeState(), 'pblades', dt, b => {
    let c = Math.cos(b.ang), s = Math.sin(b.ang); b.x += c * 440 * dt; b.y += s * 440 * dt; const dx = b.x - P.x, dy = b.y - P.y, bx = Math.abs(dx) > 270 && dx * c > 0, by = Math.abs(dy) > 185 && dy * s > 0;
    if (bx) c = -c; if (by) s = -s; if (bx || by) { const e = nearestTo(b.x, b.y, 420); b.ang = Math.atan2(s, c); if (e) { let d = Math.atan2(e.y - b.y, e.x - b.x) - b.ang; b.ang += clamp(Math.atan2(Math.sin(d), Math.cos(d)), -0.5, 0.5); } addParts(b.x, b.y, 4, b.red ? '#ff9a8a' : '#9ac8ff', 160, 0.25, 4); if (grown('prismblade', 1) && b.k === 1) addPblade(b.x, b.y, b.ang + (Math.random() < 0.5 ? -0.6 : 0.6), 0.5 * (1 + swUp('mblade', 'sbSplit')) * 0.999, !b.red, 1.3); }
    for (const e of [...G.enemies]) if (!e.dead && !e.under && farOf(e, b.x, b.y) <= 28 + e.r && G.t - (b.hit.get(e) ?? -9) >= 0.5) { b.hit.set(e, G.t); growHit(e, v * b.k, 'prismblade'); }
  });
}

// ---- 附魔流 ----
const elemFx = ['fireburst', 'iceburst', 'zapburst2'];
const burstBeforeGrow = sbBurst;
sbBurst = function (x, y, k, ratio) {
  const s = G.skills.enchslash, on = G.grow && s; burstBeforeGrow(x, y, k, (ratio || 1) * (on ? BASE_DMG.enchslash / 20 : 1)); if (!on) return;
  const b = G.sbbursts.at(-1), r = b.r, T = treeState();
  if (grown('enchslash', 1)) { const el = s.el = ((s.el ?? -1) + 1) % 3; G.sbbursts.pop(); art(elemFx[el], x, y - 8, r * 2.3, 0.42); for (const o of sbNear(x, y, r)) if (el === 0) sbBurn(o, 2 * k); else if (el === 1) sbSlow(o, 0.45, 2); else sbVuln(o, 0.12 + swUp('enchant', 'sbTri'), 3); }
  if (grown('enchslash', 2) && !T.again) later(0.35, () => { T.again = true; sbBurst(x, y, k, 0.8 * (1 + swUp('enchant', 'sbTwice'))); T.again = false; });
};
function tickStorms(dt) {
  const s = G.skills.enchslash, P = G.P, v = BASE_DMG.enchslash; if (!s) return;
  if (justCast('enchslash') && (s.k = (s.k || 0) + 1) % 3 === 0 && grown('enchslash', 3) && growList('storms').length < 3) { const e = nearest(300) || P; growList('storms').push({ x: e.x, y: e.y, ang: Math.atan2(e.y - P.y, e.x - P.x), t: 0, dur: 3 + swUp('enchant', 'sbStormT'), hit: new Map() }); SFX.play('elemstorm'); }
  swLive(treeState(), 'storms', dt, w => bzChase(w, dt, 150, 58, 0.4, e => growHit(e, v * 0.55, 'enchslash')));
}
const zapNear = (x, y, n, v, id) => { const seen = new Set(); for (let i = 0; i < n; i++) { const o = nearestTo(x, y, 150, seen); if (!o) break; seen.add(o); growHit(o, v, id); art('zapburst2', o.x, o.y - 18, 74, 0.28); } };
function orbLands(o) {
  const { x, y, el, k } = o, id = 'elemorb', v = BASE_DMG.elemorb * k, R = 74 * swArea(id), left = { n: 5 };
  swRing(x, y, R, v, id, e => { const m = e.elemMark; if (grown(id, 2) && m && m.el !== el && G.t - m.at < 3 && left.n-- > 0) { const X = e.x, Y = e.y; later(0.12, () => plasma(X, Y, 52 * G.st.area, BASE_DMG.elemorb * 0.55 * (1 + swUp('enchant', 'sbReact')), id)); e.elemMark = null; } else e.elemMark = { el, at: G.t }; if (el === 1) { sbSlow(e, 0.5, 1.5); stunEnemy(e, 0.5); } });
  art(elemFx[el], x, y - 8, R * 2.2, 0.42); if (el === 0) addFire(id, x, y, R * 0.8, v * 0.22, 2); if (el === 2) zapNear(x, y, 3, v * 0.5, id); if (growReady('orbSnd', 0.1)) SFX.play('elemburst');
}
function castOrb() {
  const P = G.P, c = thickest(340, 85) || nearest(340); if (!c) return;
  const k = bladeCast('elemorb', c, 'talisman'), v = BASE_DMG.elemorb, L = growList('eorbs'); L.push({ el: k % 3, x0: P.x, y0: P.y - 20, x: c.x, y: c.y, k: 1, t: 0, dur: 0.42 });
  if (grown('elemorb', 1)) { const o = shuffled(foesNear(340)).find(e => farOf(e, c.x, c.y) > 70) || c; L.push({ el: (k + 1) % 3, x0: P.x, y0: P.y - 20, x: o.x, y: o.y, k: 0.8 * (1 + swUp('enchant', 'sbBoth')), t: -0.12, dur: 0.42 }); }
  if (grown('elemorb', 3) && k % 3 === 0) later(0.5, () => { const c = thickest(340, 150) || nearest(340); if (!c) return; const { x, y } = c; art('comet', x, y, 200, 0.4); later(0.39, () => { const R = 150 * G.st.area * (1 + swUp('enchant', 'sbComet')); swRing(x, y, R, v * 3.2, 'elemorb', e => stunEnemy(e, 0.6)); plasma(x, y, R * 0.6, 0.01, 'elemorb'); elemFx.forEach((n, i) => { const a = i / 3 * TAU - Math.PI / 2; art(n, x + Math.cos(a) * R * 0.52, y + Math.sin(a) * R * 0.44, R * 1.25, 0.5); }); SFX.play('riftboom'); shake(8); }); });
}
const tickOrbs = dt => G.skills.elemorb && swLive(treeState(), 'eorbs', dt, o => { if (o.t >= o.dur) orbLands(o); });
function castElemSwords() {
  const P = G.P, s = G.skills.elemsword, e = nearest(340); if (!e) return;
  const k = bladeCast('elemsword', e, 'runefield'); treeState().eswords = { n: grown('elemsword', 2) ? 6 : 3, i: 0, t: 0, dur: 5 + (s.b.dur || 0) + swUp('enchant', 'sbHover'), shot: 0.4 };
  if (grown('elemsword', 3) && k % 2 === 0) { const a = Math.atan2(e.y - P.y, e.x - P.x); later(0.4, () => { addRunner('drake', 'elemsword', G.P.x - Math.cos(a) * 130, G.P.y - Math.sin(a) * 130, a, { v: BASE_DMG.elemsword * 6 * (1 + swUp('enchant', 'sbDrake')), sp: 420, dur: 1.3, r: 78, push: 40, size: 225 }); SFX.play('roar'); shake(5); }); }
}
const swordSpot = (o, i) => { const P = G.P, d = (i - (o.n - 1) / 2) * (o.n > 3 ? 0.36 : 0.5) - Math.PI / 2, r = 62; return { x: P.x + Math.cos(d) * r * 1.15, y: P.y - 26 + Math.sin(d) * r + Math.sin(G.t * 3 + i) * 3, a: d }; };
function tickElemSwords(dt) {
  const T = treeState(), o = T.eswords, id = 'elemsword', v = BASE_DMG.elemsword; if (!G.skills[id]) return;
  swLive(T, 'stabs', dt, b => { if (b.done || b.t < 0.13) return; b.done = true; const el = b.el, boom = grown(id, 1), d = 1 + swUp('enchant', 'sbEdge'); swRing(b.x, b.y, 34 * G.st.area, v, id, e => { if (el === 1 && boom) stunEnemy(e, 0.45); }); if (growReady('stabSnd', 0.12)) SFX.play('stab'); if (!boom) return; if (el < 2) swRing(b.x, b.y, 64 * G.st.area, v * (el ? 0.3 : 0.5) * d, id); else zapNear(b.x, b.y, 3, v * 0.5 * d, id); art(elemFx[el], b.x, b.y - 8, 112 * G.st.area, 0.36); });
  if (!o) return; if ((o.t += dt) >= o.dur) { T.eswords = null; return; }
  if (swEvery(o, 'shot', 0.4, dt)) { const seen = new Set(); for (let q = 0; q < o.n / 3; q++) { const e = nearestTo(G.P.x, G.P.y, 340, seen); if (!e) { if (!q) o.shot = 0.12; break; } seen.add(e); const i = o.i++ % o.n, p = swordSpot(o, i); growList('stabs').push({ i, el: i % 3, x0: p.x, y0: p.y, x: e.x, y: e.y, t: 0, dur: 0.32 }); } }
}

// ---- 地劍流 ----
const bladesUp = (x, y, size, o = {}) => art('swords', x, y + size * 0.14, size, 0.5, { stand: true, ...o });
const swordHitBeforeGrow = sbSwordHit;
sbSwordHit = function (w, base) { swordHitBeforeGrow(w, base); if (G.grow && G.skills.risesword && grown('risesword', 1) && growList('scars').length < 14) growList('scars').push({ x: w.x, y: w.y, r: sbSwordR() * 1.15, k: w.k, t: 0, dur: 2 + swUp('gsword', 'sbScarT'), tick: 0.3 }); };
function tickRise(dt) {
  const s = G.skills.risesword, T = treeState(), v = BASE_DMG.risesword; if (!s) return; for (const b of T.titans || []) b.t += dt; if (T.titans) T.titans = T.titans.filter(b => b.t < b.dur);
  swLive(T, 'scars', dt, c => { if (swEvery(c, 'tick', 0.5, dt)) swRing(c.x, c.y, c.r, v * 0.22 * c.k, 'risesword'); });
  const fresh = G.sbswords.filter(w => !w.seen); if (!fresh.length) return; for (const w of fresh) w.seen = true; const w = fresh[0], k = s.k = (s.k || 0) + 1;
  if (grown('risesword', 2)) { const c = thickest(360, 90) || w; for (let i = 0, n = 3 + swUp('gsword', 'sbGrove'); i < n; i++) { const a = i / n * TAU + k; sbSword(c.x + Math.cos(a) * 48, c.y + Math.sin(a) * 38, w.k, 0.12 + i * 0.05, 0.6); G.sbswords.at(-1).seen = true; } }
  if (grown('risesword', 3) && k % 3 === 0) later(0.45, () => { const c = thickest(340, 140) || nearest(340); if (!c) return; const { x, y } = c, R = 138 * swArea('risesword'); swRing(x, y, R, v * 3.2 * (1 + swUp('gsword', 'sbTomb')), 'risesword', o => stunEnemy(o, 0.8)); growList('titans').push({ x, y, t: 0, dur: 0.95 }); for (const d of [-1, 1]) bladesUp(x + d * R * 0.55, y + 12, 120); SFX.play('quake'); shake(8); });
}
function castSwordRing() {
  const r = 98 * swArea('swordring'), e = nearest(r + 45); if (!e) return;
  const P = G.P, k = bladeCast('swordring', e, 'risesword'), v = BASE_DMG.swordring, { x, y } = P;
  const ring = (R, n, m, wide) => { for (const o of [...G.enemies]) { const d = farOf(o, x, y); if (!o.dead && !o.under && d <= R + 34 + o.r && (!wide || d > R - 50 - o.r)) growHit(o, v * m, 'swordring'); } for (let i = 0; i < n; i++) { const a = i / n * TAU + (wide ? 0.2 : 0); bladesUp(x + Math.cos(a) * R, y + Math.sin(a) * R * 0.86, wide ? 92 : 84); } shake(2); };
  ring(r, 8, 1); if (grown('swordring', 1)) later(0.22, () => { ring(r * 1.75, 13, 0.8 * (1 + swUp('gsword', 'sbOuter')), true); SFX.play('risesword'); });
  if (grown('swordring', 2)) growList('fences').push({ x, y, r: r * 1.05, t: 0, dur: 2 + swUp('gsword', 'sbFence'), tick: 0.4 });
  if (grown('swordring', 3) && k % 3 === 0) later(0.5, () => { const n = 14 + swUp('gsword', 'sbFly'); for (let i = 0; i < n; i++) { const a = i / n * TAU; treeShot('g_rsword', x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.6, a, { id: 'swordring', dmg: v * 1.3, left: 400, speed: 560, w: 34, max: 12, size: 92 }); } SFX.play('bladewave'); shake(4); });
}
const tickFences = dt => G.skills.swordring && swLive(treeState(), 'fences', dt, f => { if (swEvery(f, 'tick', 0.4, dt)) for (const e of [...G.enemies]) { const d = farOf(e, f.x, f.y); if (e.dead || e.under || Math.abs(d - f.r) > 30 + e.r) continue; growHit(e, BASE_DMG.swordring * 0.3, 'swordring'); if (!e.dead && d > f.r - 10) pushAway(e, f.x, f.y, 45); } });
function castCircle() {
  const c = thickest(340, 90) || nearest(340); if (!c) return;
  const k = bladeCast('runecircle', c, 'runefield'), r = 86 * swArea('runecircle'), add = (x, y, m, R, dur, t = 0) => growList('circles').push({ x, y, k: m, r: R, t, dur }), a0 = Math.random() * TAU; add(c.x, c.y, 1, r, 0.8);
  if (grown('runecircle', 2)) for (let i = 0, n = 2 + swUp('gsword', 'sbMore'); i < n; i++) { const a = a0 + i / n * TAU; add(c.x + Math.cos(a) * r * 1.45, c.y + Math.sin(a) * r * 1.2, 0.55, r * 0.7, 0.8, -0.15 - i * 0.1); }
  if (grown('runecircle', 3) && k % 3 === 0) later(0.5, () => { const c = thickest(340, 160) || nearest(340); if (c) { add(c.x, c.y, 3.2 * (1 + swUp('gsword', 'sbGrand')), r * 1.85, 1.1); treeState().circles.at(-1).big = true; } });
}
const tickCircles = dt => G.skills.runecircle && swLive(treeState(), 'circles', dt, c => {
  if (c.t > 0 && grown('runecircle', 1) && swEvery(c, 'draw', 0.2, dt)) { const R = c.r * 1.7 * (1 + swUp('gsword', 'sbDraw')); for (const e of G.enemies) if (!e.dead && !e.under && farOf(e, c.x, c.y) < R) pullTo(e, c.x, c.y, 0.3); }
  if (c.t < c.dur) return; swRing(c.x, c.y, c.r, BASE_DMG.runecircle * c.k, 'runecircle', e => { if (c.big) stunEnemy(e, 0.8); }); art('pillar', c.x, c.y + c.r * 0.3, c.big ? 270 : c.r * 2.1, c.big ? 0.65 : 0.45, { stand: true }); if (c.big) for (const d of [-1, 1]) art('pillar', c.x + d * c.r * 0.6, c.y + 12, 190, 0.6, { stand: true }); if (growReady('circSnd', 0.1)) SFX.play(c.big ? 'riftboom' : 'elemburst'); shake(c.big ? 8 : 2);
});

GROW_HOOK.spellblade = {
  before() {},
  after(dt) {
    const S = G.skills;
    if (S.twinpole?.cd <= 0) castPoles();
    if (S.prismblade?.cd <= 0) castPrism();
    if (S.elemorb?.cd <= 0) castOrb();
    if (S.elemsword?.cd <= 0) castElemSwords();
    if (S.swordring?.cd <= 0) castSwordRing();
    if (S.runecircle?.cd <= 0) castCircle();
    tickWaves(); tickPoles(dt); tickPblades(dt); tickStorms(dt); tickOrbs(dt); tickElemSwords(dt); tickRise(dt); tickFences(dt); tickCircles(dt); tickBurns(dt); tickRunners(dt);
  },
};
GROW_ART.spellblade = {
  sheet: { aurora: [0, 0.845, .5], plasma: [1, 0.867, .5], core: [2, 0.841, .5], fireburst: [3, 0.841, .5], iceburst: [4, 0.811, .5], zapburst2: [5, 0.829, .5], storm: [6, 0.919], drake: [7, 0.655, .5], scar: [8, 0.77, .5], swords: [9, 0.912], circle: [10, 0.758, .5], pillar: [11, 0.861] },
  one: { fsword: [0, 218, 88], isword: [1, 218, 96], tsword: [2, 218, 89], rsword: [3, 218, 107], rblade: [4, 218, 87], bblade: [5, 218, 87], comet: [6, 82, 218], arc: [7, 218, 65], stone: [8, 197, 218] },
  max: { plasma: 330, pillar: 280, fireburst: 260, iceburst: 260, zapburst2: 260 },
  draw(T, P, now) {
    const fade = (o, a = 5, b = 3) => Math.min(1, o.t * a, (o.dur - o.t) * b), loop = (o, n = 10) => Math.floor((now + (o.x || 0)) * n) % 6, SW = ['fsword', 'isword', 'tsword'];
    for (const c of T.circles || []) if (c.t > 0) { const k = c.t / c.dur; growCell('circle', Math.min(5, Math.floor(k * 6)), c.x, c.y, Math.min(400, c.r * 2.15), { floor: true, alpha: Math.min(1, c.t * 9) }); }
    for (const c of T.scars || []) growCell('scar', loop(c, 7), c.x, c.y, c.r * 2, { floor: true, alpha: fade(c, 7, 3) * 0.9 });
    for (const f of T.groundfires || []) for (let i = 0; i < 3; i++) growCell('fireburst', 4 + Math.floor(now * 8 + i) % 2, f.x + (i - 1) * f.r * 0.6, f.y - 4 + (i % 2) * 12, f.r * 1.1, { alpha: fade(f, 6, 3) * 0.8 });
    for (const f of T.fences || []) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; growCell('swords', f.dur - f.t < 0.12 ? 4 : 2, f.x + Math.cos(a) * f.r, f.y + 10 + Math.sin(a) * f.r * 0.86, 78, { stand: true, alpha: fade(f, 8, 6) }); }
    for (const p of T.poles || []) { const al = Math.min(1, p.t * 6, (p.dur - p.t) * 8); if (p.t > 0.15) for (const [i, j] of poleEdges(p)) { const [x, y] = p.pts[i], [X, Y] = p.pts[j], d = Math.hypot(X - x, Y - y), a = Math.atan2(Y - y, X - x), q = Math.floor(now * 14 + i) % 2; growBar('arc', q ? X : x, (q ? Y : y) - 26, q ? a + Math.PI : a, d, 46 + 12 * Math.sin(now * 31 + i), al); } p.pts.forEach(([x, y], i) => growOne(SW[i], x, y - 34 - (1 - Math.min(1, p.t * 7)) * 160, 112, { rot: Math.PI / 2, alpha: al })); }
    for (const o of T.slams || []) o.pts.forEach(([x, y], i) => { const k = o.t / o.dur; growOne(SW[i], x + (o.x - x) * k, y - 30 + (o.y - y) * k, 112, { rot: Math.atan2(o.y - y, o.x - x) }); });
    for (const c of T.cores || []) if (c.t > 0) growCell('core', loop(c, 13), c.x, c.y - 18, 150 * Math.min(1, c.t * 5), { alpha: fade(c, 8, 7) });
    for (const b of T.pblades || []) growOne(b.red ? 'rblade' : 'bblade', b.x, b.y - 14, b.k === 1 ? 82 : 52, { rot: b.ang, alpha: fade(b, 9, 7) });
    for (const o of T.eorbs || []) if (o.t > 0) { const k = clamp(o.t / o.dur, 0, 1); growCell(elemFx[o.el], Math.floor(now * 14) % 2, o.x0 + (o.x - o.x0) * k, o.y0 + (o.y - o.y0) * k - Math.sin(k * Math.PI) * 64, 100); }
    for (const w of T.storms || []) growCell('storm', loop(w, 13), w.x, w.y + 26, 172, { stand: true, alpha: fade(w) * 0.94 });
    if (T.eswords) { const o = T.eswords; for (let i = 0; i < o.n; i++) if (!(T.stabs || []).some(b => b.i === i)) { const p = swordSpot(o, i); growOne(SW[i % 3], p.x, p.y, 74, { rot: p.a, alpha: fade(o, 5, 5) }); } }
    for (const b of T.stabs || []) { const k = b.t < 0.13 ? b.t / 0.13 : 1 - (b.t - 0.13) / 0.19, a = Math.atan2(b.y - 14 - b.y0, b.x - b.x0); growOne(SW[b.el], b.x0 + (b.x - b.x0) * k, b.y0 + (b.y - 14 - b.y0) * k, 84, { rot: a }); }
    for (const b of T.titans || []) { const k = Math.min(1, b.t / 0.14); growOne('rsword', b.x, b.y + 20 - 118 * k, 240, { rot: -Math.PI / 2, alpha: Math.min(1, b.t * 14, (b.dur - b.t) * 5) }); }
    for (const k of T.runners || []) growCell(k.key, Math.floor(now * 13) % 6, k.x, k.y - 20, k.size, k.key === 'aurora' ? { rot: k.ang, flipY: Math.cos(k.ang) < 0, alpha: fade(k, 8, 5) } : { rot: levelAng(k.ang), flipY: Math.cos(k.ang) < 0, alpha: fade(k, 8, 5) });
  },
};
