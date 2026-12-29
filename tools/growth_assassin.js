// 刺客的進化天賦：暗殺流（飛刀與死亡印記）、毒刃流（毒瓶與蛛網）、殘影流（煙霧與夜鴉）。
// 共用零件（swRing、swLive、swEvery、thickest、nearLine…）在 growth_swordsman.js；會自己追敵人的 bzChase、飛出去再回來的 flyBack 在 growth_berserker.js。
addGrowTrees('assassin', [{
  kill: '0 2 3|0 0 dmg:0 5 P|0 2 dmg:1 5 P|0 3 dmg:2 5 P|1 0 s1 1 00|1 2 cdr:1 3 02|1 3 s3 1 03|2 0 cdr:0 3 10|2 1 crit 5 20|2 2 s2 1 12|3 1 critd 5 21|3 2 count:1 2 22|3 3 cdr:2 3 13|4 0 area:0 3 20|4 2 haste 3 32|4 3 hp 3 33',
  venom: '0 2 3|0 0 dmg:0 5 P|0 2 dmg:1 5 P|0 3 dmg:2 5 P|1 0 cdr:0 3 00|1 2 s2 1 02|1 3 cdr:2 3 03|2 0 s1 1 10|2 2 cdr:1 3 12|2 3 s3 1 13|3 0 area:0 3 20|3 1 crit 5 32|3 2 area:1 3 22|3 3 area:2 3 23|4 0 hp 3 30|4 1 haste 3 31|4 2 critd 5 32',
  shade: '1 2 3|0 1 dmg:0 5 P|0 2 dmg:1 5 P|0 3 dmg:2 5 P|1 1 s1 1 01|1 2 s2 1 02|1 3 cdr:2 3 03|2 0 crit 5 21|2 1 cdr:0 3 11|2 2 cdr:1 3 12|2 3 s3 1 13|3 0 critd 5 20|3 2 area:1 3 22|3 3 dur:2 3 23|4 0 haste 3 30|4 2 hp 3 32',
}, {
  kill: '0 2 3|0 0 aExec 3 P|0 2 aBack 5 P|0 3 aSpread 2 P|1 0 dmg:0 5 00|1 2 s2 1 02|1 3 dmg:2 5 03|2 0 s1 1 10|2 2 dmg:1 5 12|2 3 s3 1 13|3 0 aLeap 2 20|3 1 critd 5 32|3 2 aHop 2 22|3 3 aCross 3 23|4 0 cdr:0 3 30|4 1 boss 3 31|4 2 cdr:1 3 32',
  venom: '1 2 3|0 1 aCloud 3 P|0 2 aFlask 2 P|0 3 aSpider 2 P|1 1 s1 1 01|1 2 s2 1 02|1 3 dmg:2 5 03|2 0 critd 5 21|2 1 dmg:0 5 11|2 2 dmg:1 5 12|2 3 s3 1 13|3 0 boss 3 20|3 2 aAcid 3 22|3 3 aReel 5 23|4 0 crit 5 30|4 2 cdr:1 3 32',
  shade: '0 1 3|0 0 aClone 5 P|0 1 aHidden 5 P|0 3 aCrow 2 P|1 0 s1 1 00|1 1 dmg:1 5 01|1 3 s3 1 03|2 1 s2 1 11|2 2 critd 5 23|2 3 dmg:2 5 13|3 0 dmg:0 5 10|3 1 aSmoke 3 21|3 2 boss 3 22|4 0 aShade 3 30|4 1 cdr:1 3 31|4 3 aPeck 3 23',
}, {
  kill: '1 2 3|0 1 aLeap 2 P|0 2 aHop 2 P|0 3 aCross 3 P|1 1 s1 1 01|1 2 s2 1 02|1 3 aReap 3 03|2 0 boss 3 21|2 1 aMoon 3 11|2 2 aRain 2 12|2 3 s3 1 13|3 0 crit 5 20|3 2 dmg:1 5 22|3 3 dmg:2 5 23|4 0 critd 5 30|4 2 cdr:1 3 32',
  venom: '0 1 3|0 0 aBurst 3 P|0 1 aAcid 3 P|0 3 aReel 5 P|1 0 s1 1 00|1 1 aGeyser 3 01|1 3 s3 1 03|2 1 s2 1 11|2 2 boss 3 23|2 3 aQueen 3 13|3 0 aSnake 5 10|3 1 dmg:1 5 21|3 2 crit 5 22|4 0 dmg:0 5 30|4 1 cdr:1 3 31|4 3 dmg:2 5 23',
  shade: '0 1 3|0 0 aShade 3 P|0 1 aSmoke 3 P|0 3 aPeck 3 P|1 0 aForm 5 00|1 1 s2 1 01|1 3 aKing 5 03|2 0 s1 1 10|2 1 aBlast 3 11|2 3 s3 1 13|3 0 dmg:0 5 20|3 1 dmg:1 5 21|3 2 boss 3 31|3 3 dmg:2 5 23|4 1 cdr:1 3 31|4 2 crit 5 32|4 3 cdr:2 3 33',
}]);
Object.assign(GROW_STATS, {
  aExec: ['talent_mastery', 0.03, '%', ['斬殺門檻', 'Execute Threshold', '処刑ライン']], aLeap: ['icon_wave_mastery', 1, 'n', ['連斬目標', 'Chain Targets', '連斬の対象数']], aMoon: ['talent_reach', 0.12, '%', ['血月範圍', 'Blood Moon Area', '血月の範囲']],
  aBack: ['talent_mastery', 0.1, '%', ['回刃傷害', 'Return Damage', '戻り刃ダメージ']], aHop: ['icon_wave_mastery', 1, 'n', ['彈射次數', 'Ricochets', '跳弾の回数']], aRain: ['icon_wave_mastery', 2, 'n', ['刃雨數量', 'Falling Daggers', '刃の雨の数']],
  aSpread: ['icon_wave_mastery', 1, 'n', ['蔓延數量', 'Spread Marks', '広がる刻印の数']], aCross: ['talent_reach', 0.12, '%', ['處刑範圍', 'Execution Area', '処刑の範囲']], aReap: ['talent_reach', 0.12, '%', ['鐮刀範圍', 'Scythe Area', '大鎌の範囲']],
  aCloud: ['talent_head_start', 0.5, 's', ['毒霧時間', 'Miasma Time', '毒霧の時間']], aBurst: ['talent_reach', 0.12, '%', ['毒爆範圍', 'Burst Area', '毒爆の範囲']], aSnake: ['talent_mastery', 0.1, '%', ['巨蛇傷害', 'Serpent Damage', '大蛇ダメージ']],
  aFlask: ['icon_wave_mastery', 1, 'n', ['毒瓶數量', 'Flasks', '毒瓶の数']], aAcid: ['talent_affinity', 0.03, '%', ['酸蝕加深', 'Acid Power', '酸の強化']], aGeyser: ['talent_reach', 0.12, '%', ['毒泉範圍', 'Geyser Area', '毒泉の範囲']],
  aSpider: ['icon_wave_mastery', 1, 'n', ['毒蛛數量', 'Spiders', '毒蜘蛛の数']], aReel: ['talent_mastery', 0.1, '%', ['收網傷害', 'Reel Damage', '引き網ダメージ']], aQueen: ['talent_reach', 0.12, '%', ['蛛后範圍', 'Queen Area', '女王の範囲']],
  aClone: ['talent_mastery', 0.1, '%', ['分身傷害', 'Clone Damage', '分身ダメージ']], aShade: ['talent_reach', 0.12, '%', ['影爆範圍', 'Burst Area', '影爆の範囲']], aForm: ['talent_mastery', 0.1, '%', ['影陣傷害', 'Formation Damage', '影陣ダメージ']],
  aHidden: ['talent_mastery', 0.1, '%', ['藏刃傷害', 'Hidden Blade Damage', '隠し刃ダメージ']], aSmoke: ['talent_head_start', 0.5, 's', ['煙霧時間', 'Smoke Time', '煙幕の時間']], aBlast: ['talent_reach', 0.12, '%', ['爆燃範圍', 'Blast Area', '爆燃の範囲']],
  aCrow: ['icon_wave_mastery', 1, 'n', ['夜鴉數量', 'Crows', '鴉の数']], aPeck: ['icon_shield_bash', 0.15, 's', ['啄擊暈眩', 'Peck Stun', 'ついばみ気絶']], aKing: ['talent_mastery', 0.1, '%', ['鴉王傷害', 'King Damage', '鴉王ダメージ']],
});
Object.assign(HIT_NAMED, { deathmark: 4 });
GROW_MOVES.assassin = {
  kill: [
    { skill: 'ambush', art: 'ambush', base: 1.19, step: 0.904, name: ['影襲', 'Ambush', '影襲'], text: ['瞬間斬擊最近的敵人，旁邊的也會受傷', 'Instantly slashes the nearest enemy and those beside it', '一番近い敵を瞬時に斬り、周りも傷つける'], steps: [
      ['lethal', ['致命一擊', 'Lethal Strike', '致命の一撃'], ['敵人生命低於 30% 時，補上重重的一刀', 'Enemies below 30% health take a second, brutal cut', 'HP30%以下の敵に、さらに重い一太刀を加える']],
      ['killM', ['連環影襲', 'Chain Ambush', '連環影襲'], ['斬完立刻閃到下一個，再斬 3 個敵人', 'Flashes on to slash 3 more enemies in a row', '斬った後、続けて3体の敵を斬る']],
      [17, ['血月', 'Blood Moon', '血月'], ['每第 3 次，斬出一輪巨大的血月', 'Every 3rd cast cuts a giant blood moon', '3回ごとに巨大な血の月を描いて斬る']]] },
    { skill: 'throwdagger', free: true, art: 18, like: 'killM', cd: 1.6, dmg: 20, base: 0.332, step: 1.18, ups: { dmg: 0.2, cdr: 0.05, count: 1 }, name: ['飛刀', 'Throwing Daggers', '投げナイフ'], text: ['丟出 3 把飛刀，各找不同的敵人', 'Throws 3 daggers at different enemies', '3本のナイフを別々の敵に投げる'], steps: [
      [19, ['回刃', 'Returning Blade', '戻り刃'], ['飛刀飛到底會折回來，再割一次', 'Daggers fly back and cut again', 'ナイフが戻ってきて、もう一度斬る']],
      [20, ['彈射', 'Ricochet', '跳弾'], ['打中後彈向別的敵人，最多 3 次', 'Bounces to other enemies up to 3 times', '当たると別の敵へ跳ね、最大3回']],
      [21, ['刃雨', 'Rain of Blades', '刃の雨'], ['每第 3 次，怪堆上空落下一陣刀雨', 'Every 3rd cast rains daggers on a crowd', '3回ごとに群れの上から刃が降り注ぐ']]] },
    { skill: 'deathmark', art: 22, like: 'weak', cd: 4.5, dmg: 34, base: 0.867, step: 0.849, ups: { dmg: 0.2, cdr: 0.05 }, name: ['死亡印記', 'Death Mark', '死の刻印'], text: ['在 4 個敵人身上刻印記，1 秒後引爆', 'Marks 4 enemies, then the marks detonate after 1 second', '4体の敵に刻印し、1秒後に弾ける'], steps: [
      [23, ['蔓延', 'Spreading Mark', '広がる刻印'], ['引爆時，印記會跳到旁邊 2 個敵人身上', 'When it detonates, the mark jumps to 2 nearby enemies', '弾けると、近くの2体に刻印が移る']],
      [24, ['處刑', 'Execution', '処刑'], ['引爆變成十字斬，連旁邊一起砍', 'Detonation becomes a cross slash that hits everyone nearby', '弾けると十字斬りになり、周りも斬る']],
      [25, ['死神', 'Reaper', '死神'], ['每第 3 次，死神現身橫掃一大片', 'Every 3rd cast a reaper appears and sweeps a huge area', '3回ごとに死神が現れ、広範囲を刈り取る']]] },
  ],
  venom: [
    { skill: 'pblade', art: 'pblade', base: 1.14, step: 1.27, name: ['毒刃', 'Poison Blade', '毒刃'], text: ['斬擊身前的敵人，讓他們中毒', 'Slashes ahead and poisons those hit', '前方を斬り、当たった敵を毒にする'], steps: [
      ['miasma', ['毒霧', 'Miasma', '毒霧'], ['斬過的地方留下一片毒霧', 'Leaves a cloud of poison where you slashed', '斬った場所に毒の霧が残る']],
      ['toxic', ['毒爆', 'Toxic Burst', '毒爆'], ['中毒的敵人倒下時炸開，把毒傳給旁邊', 'Poisoned enemies burst when they fall, poisoning others', '毒の敵が倒れると弾け、周りにも毒が移る']],
      [26, ['巨蛇', 'Great Serpent', '大蛇'], ['每第 4 次，放出一條毒蛇往前衝', 'Every 4th cast sends a giant serpent charging ahead', '4回ごとに毒の大蛇が前へ突進する']]] },
    { skill: 'poisonflask', art: 27, like: 'venomM', cd: 3, dmg: 18, base: 0.31, step: 1.25, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['毒瓶', 'Poison Flask', '毒瓶'], text: ['往怪堆丟毒瓶，留下 3 秒毒池', 'Throws a flask at a crowd, leaving a poison pool for 3 seconds', '群れに毒瓶を投げ、3秒間の毒だまりを残す'], steps: [
      [28, ['連瓶', 'Triple Flask', '三連瓶'], ['一次丟 3 瓶，各砸不同的地方', 'Throws 3 flasks at different spots', '3本を別々の場所へ投げる']],
      [29, ['酸蝕', 'Acid', '酸'], ['毒池裡的敵人變慢，受到的傷害提高 15%', 'Enemies in the pool slow down and take 15% more damage', '毒だまりの敵は遅くなり、受けるダメージ +15%']],
      [30, ['毒泉', 'Venom Geyser', '毒泉'], ['毒池最後噴發成一道毒泉', 'The pool ends by erupting into a geyser', '毒だまりが最後に噴き上がる']]] },
    { skill: 'spiderweb', art: 31, like: 'miasma', cd: 5, dmg: 16, base: 0.342, step: 1.29, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['蛛網', 'Spider Web', '蜘蛛の巣'], text: ['在怪堆張開蛛網 3 秒，踩到的敵人走不快', 'Spreads a web for 3 seconds that hurts and slows enemies', '群れに3秒間の蜘蛛の巣を張り、敵を遅くする'], steps: [
      [32, ['毒蛛', 'Venom Spiders', '毒蜘蛛'], ['網裡爬出 3 隻毒蛛，自己去咬敵人', '3 spiders crawl out and hunt enemies', '巣から3匹の毒蜘蛛が出て、敵を襲う']],
      [33, ['收網', 'Reel In', '引き網'], ['最後蛛網收緊，把敵人拉成一團', 'The web tightens at the end and drags enemies together', '最後に巣が締まり、敵を一か所に集める']],
      [34, ['蛛后', 'Spider Queen', '蜘蛛の女王'], ['每第 2 次，蛛后從天而降撲咬', 'Every 2nd cast the spider queen drops down and bites', '2回ごとに蜘蛛の女王が降ってきて噛みつく']]] },
  ],
  shade: [
    { skill: 'shade', art: 'shade', base: 1.57, step: 0.81, name: ['殘影', 'Shade', '残影'], text: ['走過的地方會留下殘影，殘影會刺向敵人', 'You leave shades behind that stab at enemies', '通った場所に残影が残り、敵を突く'], steps: [
      ['clone', ['影分身', 'Shadow Clone', '影分身'], ['殘影刺完不消失，還會再刺 2 次', 'Shades stay to stab 2 more times', '残影が消えず、さらに2回突く']],
      [35, ['影爆', 'Shadow Burst', '影爆'], ['每次突刺都炸出一團暗影', 'Every stab bursts into shadow', '突くたびに影が弾ける']],
      [36, ['影陣', 'Shadow Formation', '影陣'], ['每刺 6 次，三道影子同時斬過怪堆', 'Every 6 stabs, three shadows cut through a crowd at once', '6回突くごとに、三つの影が群れを斬り抜ける']]] },
    { skill: 'smokebomb', art: 37, like: 'dashstep', cd: 6, dmg: 14, base: 0.535, step: 1.24, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['煙霧彈', 'Smoke Bomb', '煙玉'], text: ['腳下炸開煙霧 3 秒，嗆傷裡面的敵人並讓他們變慢', 'Smoke fills the area for 3 seconds, choking and slowing enemies', '足元に3秒間の煙幕。中の敵を傷つけ、遅くする'], steps: [
      [38, ['藏刃', 'Hidden Blades', '隠し刃'], ['煙霧裡不停飛出影刃', 'Shadow blades keep flying out of the smoke', '煙の中から影の刃が飛び続ける']],
      [39, ['隨身煙幕', 'Moving Smoke', '動く煙幕'], ['煙霧跟著你走，在裡面能打掉子彈', 'The smoke follows you and swallows enemy shots', '煙幕がついてきて、敵の弾を消す']],
      [40, ['爆燃', 'Ignition', '爆燃'], ['煙霧散去前猛烈爆炸', 'The smoke explodes violently at the end', '煙が消える前に激しく爆発する']]] },
    { skill: 'nightcrow', free: true, art: 41, like: 'shadeM', cd: 5.5, dmg: 13, base: 0.223, step: 1.52, ups: { dmg: 0.2, cdr: 0.05, count: 1, dur: 0.5 }, name: ['夜鴉', 'Night Crows', '夜鴉'], text: ['放出 3 隻夜鴉，追著敵人啄 4 秒', '3 crows hunt enemies for 4 seconds', '3羽の夜鴉が4秒間、敵を追ってつつく'], steps: [
      [42, ['鴉群', 'Murder of Crows', '鴉の群れ'], ['再多 3 隻夜鴉', '3 more crows join', 'さらに3羽増える']],
      [43, ['啄目', 'Eye Peck', '目つぶし'], ['被啄到的敵人會暈眩', 'Pecked enemies are stunned', 'つつかれた敵が気絶する']],
      ['nightveil', ['鴉王', 'Crow King', '鴉王'], ['每第 2 次，巨大的鴉王俯衝而過', 'Every 2nd cast a giant crow swoops across the field', '2回ごとに巨大な鴉王が急降下して駆け抜ける']]] },
  ],
};

// ---- 暗殺流 ----
const ambushBeforeGrow = asAmbushHit;
asAmbushHit = function (e, ratio, fx, fy) {
  const killed = ambushBeforeGrow(e, ratio, fx, fy); if (!G.grow || ratio !== 1) return killed;
  const s = G.skills.ambush, v = BASE_DMG.ambush, R = 64 * swArea('ambush'), low = o => o.hp < o.maxHp * (0.3 + swUp('kill', 'aExec'));
  const finish = o => { if (grown('ambush', 1) && !o.dead && low(o)) { growHit(o, v * 2.6, 'ambush'); art('deathcross', o.x, o.y - 14, 120, 0.3); } };
  for (const o of foesNear(400)) if (farOf(o, e.x, e.y) <= R + o.r) finish(o);
  if (grown('ambush', 2)) { const seen = new Set([e]); let a = e; for (let i = 0; i < 3 + swUp('kill', 'aLeap'); i++) later(0.1 * (i + 1), () => { const o = nearestTo(a.x, a.y, 260, seen); if (!o) return; seen.add(o); asSlashFx(a.x, a.y - 18, o.x, o.y - o.h * 0.5); art('deathcross', o.x, o.y - 14, 95, 0.25); const { x, y } = o; swRing(x, y, R * 0.8, v * 0.5, 'ambush', finish); a = { x, y }; SFX.play('stab'); }); }
  if (grown('ambush', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) { const { x, y } = e; later(0.25, () => { const B = 150 * swArea('ambush') * (1 + swUp('kill', 'aMoon')); swRing(x, y, B, v * 1.8, 'ambush'); art('bloodmoon', x, y - 6, B * 2.1, 0.5); SFX.play('ambush'); shake(5); }); }
  return killed;
};
function castDaggers() {
  const s = G.skills.throwdagger, P = G.P, v = BASE_DMG.throwdagger, foes = foesNear(330);
  if (!foes.length) return;
  const n = 3 + (s.b.count || 0), near = foes.sort((a, b) => farOf(a, P.x, P.y) - farOf(b, P.x, P.y));
  for (let i = 0; i < n; i++) {
    const e = near[i % near.length], a = Math.atan2(e.y - P.y, e.x - P.x) + (i >= near.length ? (Math.random() - 0.5) * 0.7 : 0);
    growList('knives').push({ x: P.x, y: P.y - 16, ang: a, k: 1, t: 0, dur: 4, out: 300, back: !1, hop: grown('throwdagger', 2) ? 3 + swUp('kill', 'aHop') : 0, hit: new Map() });
  }
  if (grown('throwdagger', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) { const c = thickest(330, 110) || near[0], { x, y } = c; for (let i = 0, m = 10 + swUp('kill', 'aRain'); i < m; i++) later(0.2 + i * 0.06, () => { const o = shuffled(G.enemies.filter(e => !e.dead && !e.under && farOf(e, x, y) < 150))[0], q = Math.random() * TAU, d = Math.random() * 110, px = o ? o.x : x + Math.cos(q) * d, py = o ? o.y : y + Math.sin(q) * d; art('daggerfall', px, py, 74, 0.22); later(0.2, () => swRing(px, py, 40 * G.st.area, v * 0.7, 'throwdagger')); }); }
  SFX.play('dagger'); s.cd = cooldown('throwdagger'); faceTo(near[0]);
}
function tickKnives(dt) {
  const T = treeState(), v = BASE_DMG.throwdagger; if (!G.skills.throwdagger) return;
  swLive(T, 'knives', dt, k => {
    const was = k.back;
    flyBack(k, dt, 560, 18, 0.3, e => {
      growHit(e, v * k.k * (k.back ? 0.7 * (1 + swUp('kill', 'aBack')) : 1), 'throwdagger');
      if (k.back || k.turned === G.t) return; k.turned = G.t;
      const o = k.hop > 0 && nearestTo(e.x, e.y, 240, new Set(k.hit.keys())); if (o) { k.hop--; k.k *= 0.85; k.ang = Math.atan2(o.y - e.y, o.x - e.x); k.out = 260; } else if (k.hit.size >= 3) k.out = 0;
    });
    if (k.back && !was) { if (!grown('throwdagger', 1)) k.gone = true; else k.hit = new Map(); }
  });
}
const addMark = (e, gen) => { const M = growList('marks'); if (e.dead || M.length > 40 || M.some(m => m.e === e)) return; M.push({ e, gen, x: e.x, y: e.y, t: 0, dur: gen ? 0.7 : 1 }); };
function castMark() {
  const s = G.skills.deathmark, foes = foesNear(320).sort((a, b) => !!b.rank - !!a.rank || b.hp - a.hp);
  if (!foes.length) return;
  for (const e of foes.slice(0, hitShown('deathmark'))) addMark(e, 0);
  if (grown('deathmark', 3) && (s.k = (s.k || 0) + 1) % 3 === 0) later(0.5, () => { const c = thickest(320, 130) || nearest(320); if (!c) return; const { x, y } = c, R = 165 * swArea('deathmark') * (1 + swUp('kill', 'aReap')); art('reaper', x, y + 24, 250, 0.9, { stand: true }); later(0.5, () => { swRing(x, y, R, BASE_DMG.deathmark * 2.2, 'deathmark'); SFX.play('ambush'); shake(6); }); });
  SFX.play('veil'); s.cd = cooldown('deathmark'); faceTo(foes[0]);
}
function tickMarks(dt) {
  if (!G.skills.deathmark) return; const v = BASE_DMG.deathmark;
  for (const m of [...growList('marks')]) {
    m.t += dt; if (!m.e.dead) { m.x = m.e.x; m.y = m.e.y; } if (m.t < m.dur) continue;
    m.gone = true; const k = m.gen ? 0.55 : 1, { x, y } = m;
    if (grown('deathmark', 2)) { const R = 78 * swArea('deathmark') * (1 + swUp('kill', 'aCross')); swRing(x, y, R, v * k, 'deathmark'); art('deathcross', x, y - 12, R * 2.1, 0.35); } else { if (!m.e.dead) { if (m.gen) growHit(m.e, v * k, 'deathmark'); else hitEnemy(m.e, v, 'deathmark'); } art('deathcross', x, y - 12, 90, 0.3); }
    SFX.play('stab');
    if (grown('deathmark', 1) && m.gen < 1) shuffled(foesNear(420).filter(e => e !== m.e && farOf(e, x, y) < 170)).slice(0, 2 + swUp('kill', 'aSpread')).forEach(e => addMark(e, m.gen + 1));
  }
  treeState().marks = treeState().marks.filter(m => !m.gone);
}

// ---- 毒刃流 ----
const poisonBeforeGrow = asPoison;
asPoison = function (e, full) {
  poisonBeforeGrow(e, full); if (!G.grow || e.dead) return;
  e.psnDps = BASE_DMG.pblade * 0.24; const s = G.skills.pblade, P = G.P, v = BASE_DMG.pblade; if (!s || !growReady('pbladeCast', 0.25)) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x), x = P.x + Math.cos(a) * 62, y = P.y + Math.sin(a) * 62;
  if (grown('pblade', 1) && growReady('pbladeMist', 1)) growList('pools').push({ id: 'pblade', mist: true, x, y, r: 62 * swArea('pblade'), v: v * 0.3, t: 0, dur: 2.5 + swUp('venom', 'aCloud'), tick: 0.3 });
  if (grown('pblade', 3) && (s.k = (s.k || 0) + 1) % 4 === 0) { growList('snakes').push({ x: P.x, y: P.y, ang: a, t: 0, dur: 0.95, hit: new Set() }); SFX.play('poison'); shake(2); }
};
const killBeforeVenom = CLS_HOOK.assassin.kill;
CLS_HOOK.assassin.kill = function (e) {
  killBeforeVenom.call(this, e); if (!G.grow || !(e.psnT > 0) || !G.skills.pblade || !grown('pblade', 2) || !growReady('toxicPop', 0.06)) return;
  const { x, y } = e; later(0.08, () => { const R = 74 * swArea('pblade') * (1 + swUp('venom', 'aBurst')); art('venomgeyser', x, y + 10, R * 1.6, 0.4, { stand: true }); swRing(x, y, R, BASE_DMG.pblade * 1.3, 'pblade', o => { o.psn = 1; o.psnT = AS_PSN_TIME; o.psnAge = 0; o.psnId = 'pblade'; o.psnDps = BASE_DMG.pblade * 0.24; if (!(o.psnTick > 0)) o.psnTick = 0.5; }); });
};
function castFlask() {
  const s = G.skills.poisonflask, P = G.P, e = thickest(320, 90) || nearest(320);
  if (!e) return;
  const n = grown('poisonflask', 1) ? 3 + swUp('venom', 'aFlask') : 1, more = shuffled(foesNear(320).filter(o => farOf(o, e.x, e.y) > 70)), at = [e, ...more].slice(0, n);
  while (at.length < n) { const a = Math.random() * TAU; at.push({ x: e.x + Math.cos(a) * 80, y: e.y + Math.sin(a) * 60 }); }
  at.forEach((o, i) => growList('flasks').push({ x0: P.x, y0: P.y - 20, x: o.x, y: o.y, k: i ? 0.6 : 1, t: -0.08 * i, dur: 0.4 })); SFX.play('gust'); s.cd = cooldown('poisonflask'); faceTo(e);
}
function castWeb() {
  const s = G.skills.spiderweb, e = thickest(320, 110) || nearest(320), v = BASE_DMG.spiderweb, R = 105 * swArea('spiderweb');
  if (!e) return;
  const { x, y } = e; for (const o of shuffled(foesNear(480))) if (farOf(o, x, y) <= R + o.r) hitEnemy(o, v, 'spiderweb');
  growList('webs').push({ x, y, r: R, t: 0, dur: 3, tick: 0.5 });
  if (grown('spiderweb', 1)) for (let i = 0, n = 3 + swUp('venom', 'aSpider'); i < n; i++) growList('spiders').push({ x: x + Math.cos(i * 2.1) * 30, y: y + Math.sin(i * 2.1) * 24, ang: i * 2.1, t: 0, dur: 4, hit: new Map() });
  if (grown('spiderweb', 3) && (s.k = (s.k || 0) + 1) % 2 === 0) later(0.5, () => { const c = thickest(330, 120) || nearest(330); if (!c) return; const { x, y } = c, B = 130 * swArea('spiderweb') * (1 + swUp('venom', 'aQueen')); art('spiderqueen', x, y + 30, 230, 0.95, { stand: true }); for (const t of [0.35, 0.65]) later(t, () => { swRing(x, y, B, v * 1.9, 'spiderweb', o => stunEnemy(o, 0.4)); SFX.play('impact'); shake(4); }); });
  SFX.play('veil'); s.cd = cooldown('spiderweb'); faceTo(e);
}
function tickVenomThings(dt) {
  const T = treeState(), S = G.skills;
  swLive(T, 'snakes', dt, k => { k.x += Math.cos(k.ang) * 400 * dt; k.y += Math.sin(k.ang) * 400 * dt; for (const e of G.enemies) if (!e.dead && !e.under && !k.hit.has(e) && farOf(e, k.x, k.y) <= 52 + e.r) { k.hit.add(e); growHit(e, BASE_DMG.pblade * 4 * (1 + swUp('venom', 'aSnake')), 'pblade'); if (!e.dead) pushAway(e, k.x, k.y, 40); } });
  swLive(T, 'flasks', dt, f => {
    if (f.t < f.dur || !S.poisonflask) return;
    const R = 78 * swArea('poisonflask'), v = BASE_DMG.poisonflask; let i = 0;
    for (const o of shuffled(G.enemies)) if (!o.dead && !o.under && farOf(o, f.x, f.y) <= R + o.r) { if (f.k === 1) hitEnemy(o, v, 'poisonflask'); else growHit(o, v * f.k, 'poisonflask'); }
    growList('pools').push({ id: 'poisonflask', x: f.x, y: f.y, r: R, v: v * 0.3 * f.k, k: f.k, t: 0, dur: 3, tick: 0.4 }); addParts(f.x, f.y, 10, '#8fd94a', 220, 0.35, 5); SFX.play('poison');
  });
  swLive(T, 'pools', dt, p => {
    const flask = !p.mist, hit = swEvery(p, 'tick', 0.5, dt);
    if (hit) swRing(p.x, p.y, p.r, p.v, p.id, e => { if (flask && grown('poisonflask', 2)) { e.slowK = Math.min(e.slowT > 0 && e.slowK || 1, 0.65); e.slowT = Math.max(e.slowT || 0, 0.7); e.vuln = Math.max(e.vulnT > 0 && e.vuln ? e.vuln : 0, 0.15 + swUp('venom', 'aAcid')); e.vulnT = Math.max(e.vulnT || 0, 0.7); } });
    if (flask && p.t >= p.dur && grown('poisonflask', 3)) { const R = p.r * 1.3 * (1 + swUp('venom', 'aGeyser')); swRing(p.x, p.y, R, BASE_DMG.poisonflask * 1.7 * p.k, 'poisonflask'); art('venomgeyser', p.x, p.y + 14, 190, 0.5, { stand: true }); SFX.play('impact'); shake(2); }
  });
  if (!S.spiderweb) return;
  const v = BASE_DMG.spiderweb;
  swLive(T, 'webs', dt, w => {
    if (swEvery(w, 'tick', 0.5, dt)) swRing(w.x, w.y, w.r, v * 0.28, 'spiderweb', e => { e.slowK = Math.min(e.slowT > 0 && e.slowK || 1, 0.45); e.slowT = Math.max(e.slowT || 0, 0.7); });
    if (w.t >= w.dur && grown('spiderweb', 2)) { swRing(w.x, w.y, w.r * 1.35, v * 1.4 * (1 + swUp('venom', 'aReel')), 'spiderweb', e => { pullTo(e, w.x, w.y, 0.4); stunEnemy(e, 0.5); e.asWeb = G.t + 0.8; }); SFX.play('gust'); }
  });
  swLive(T, 'spiders', dt, w => bzChase(w, dt, 230, 18, 0.6, e => growHit(e, v * 0.5, 'spiderweb')));
}

// ---- 殘影流 ----
const stabBeforeGrow = asShadeStab;
asShadeStab = function (sh, ratio) {
  const e = G.grow && nearestTo(sh.x, sh.y, AS_SHADE_RANGE * swArea('shade')), at = e && { x: e.x, y: e.y }, ok = stabBeforeGrow(sh, sh.gen ? ratio * 0.7 * (1 + swUp('shade', 'aClone')) : ratio); if (!ok || !at) return ok;
  const s = G.skills.shade, v = BASE_DMG.shade;
  if (grown('shade', 1) && (sh.gen || 0) < 2 && G.shades.length < 24) G.shades.push({ x: sh.x, y: sh.y, t: 0.2, face: sh.face, gen: (sh.gen || 0) + 1 });
  if (grown('shade', 2)) { const R = 58 * swArea('shade') * (1 + swUp('shade', 'aShade')); swRing(at.x, at.y, R, v * 0.6, 'shade'); art('shadowburst', at.x, at.y - 12, R * 2, 0.35, { gap: 0.05 }); }
  if (grown('shade', 3) && (s.k = (s.k || 0) + 1) % 6 === 0) {
    const c = thickest(330, 110) || nearest(330); if (!c) return ok; const { x, y } = c, a0 = Math.random() * TAU, L = 170 * swArea('shade');
    for (let i = 0; i < 3; i++) later(0.12 * i, () => { const a = a0 + i * TAU / 3 / 2, x1 = x - Math.cos(a) * L, y1 = y - Math.sin(a) * L, x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L; for (const o of [...G.enemies]) if (!o.dead && !o.under && nearLine(o, x1, y1, x2, y2) <= 30 + o.r) growHit(o, v * 1.7 * (1 + swUp('shade', 'aForm')), 'shade'); growList('formcuts').push({ x1, y1, ang: a, len: L * 2, t: 0, dur: 0.22 }); SFX.play('ambush'); shake(2); });
  }
  return ok;
};
function castSmoke() {
  const s = G.skills.smokebomb, P = G.P, R = 125 * swArea('smokebomb');
  if (!nearest(R)) return;
  for (const o of shuffled(foesNear(R))) hitEnemy(o, BASE_DMG.smokebomb, 'smokebomb');
  growList('smokes').push({ x: P.x, y: P.y, r: R, t: 0, dur: 3 + swUp('shade', 'aSmoke'), tick: 0.5, knife: 0.2 }); art('shadowburst', P.x, P.y - 6, R * 1.6, 0.35); SFX.play('veil'); s.cd = cooldown('smokebomb');
}
function tickSmoke(dt) {
  const v = BASE_DMG.smokebomb, P = G.P; if (!G.skills.smokebomb) return;
  swLive(treeState(), 'smokes', dt, z => {
    if (grown('smokebomb', 2)) { z.x = P.x; z.y = P.y; for (const b of G.shots) if (b.left > 0 && farOf(b, z.x, z.y) < z.r * 0.8) { b.left = 0; addParts(b.x, b.y, 4, '#8f7fc0', 140, 0.3, 4); } }
    if (swEvery(z, 'tick', 0.5, dt)) swRing(z.x, z.y, z.r, v * 0.32, 'smokebomb', e => { e.slowK = Math.min(e.slowT > 0 && e.slowK || 1, 0.7); e.slowT = Math.max(e.slowT || 0, 0.7); });
    if (grown('smokebomb', 1) && swEvery(z, 'knife', 0.22, dt)) { const e = shuffled(G.enemies.filter(o => !o.dead && !o.under && farOf(o, z.x, z.y) < z.r * 1.8))[0]; if (e) { const q = Math.random() * TAU, x = z.x + Math.cos(q) * z.r * 0.5, y = z.y + Math.sin(q) * z.r * 0.4; treeShot('g_shadowblade', x, y, Math.atan2(e.y - y, e.x - x), { id: 'smokebomb', dmg: v * 0.6 * (1 + swUp('shade', 'aHidden')), left: 260, speed: 560, w: 26, max: 3, size: 52 }); } }
    if (z.t >= z.dur && grown('smokebomb', 3)) { const R = z.r * 1.25 * (1 + swUp('shade', 'aBlast')); swRing(z.x, z.y, R, v * 3.2, 'smokebomb', e => pushAway(e, z.x, z.y, 60)); art('shadowburst', z.x, z.y - 6, R * 2, 0.5); SFX.play('impact'); shake(5); }
  });
}
function castCrow() {
  const s = G.skills.nightcrow, P = G.P, e = nearest(330);
  if (!e) return;
  const n = 3 + (s.b.count || 0) + (grown('nightcrow', 1) ? 3 : 0) + swUp('shade', 'aCrow');
  for (let i = 0; i < n; i++) growList('crows').push({ x: P.x, y: P.y - 10, ang: i / n * TAU, t: 0, dur: 4 + (s.b.dur || 0), hit: new Map() });
  if (grown('nightcrow', 3) && (s.k = (s.k || 0) + 1) % 2 === 0) { const c = thickest(330, 110) || e, a = Math.atan2(c.y - P.y, c.x - P.x); growList('crowkings').push({ x: P.x - Math.cos(a) * 230, y: P.y - Math.sin(a) * 230, ang: a, t: 0, dur: 1.2, hit: new Set() }); shake(3); }
  SFX.play('gust'); s.cd = cooldown('nightcrow'); faceTo(e);
}
function tickCrows(dt) {
  const T = treeState(), v = BASE_DMG.nightcrow; for (const f of T.formcuts || []) f.t += dt; if (T.formcuts) T.formcuts = T.formcuts.filter(f => f.t < f.dur);
  if (!G.skills.nightcrow) return;
  swLive(T, 'crows', dt, w => bzChase(w, dt, 310, 18, 0.6, e => { growHit(e, v * 0.7, 'nightcrow'); if (!e.dead && grown('nightcrow', 2)) stunEnemy(e, 0.35 + swUp('shade', 'aPeck')); }));
  swLive(T, 'crowkings', dt, k => { k.x += Math.cos(k.ang) * 560 * dt; k.y += Math.sin(k.ang) * 560 * dt; for (const e of G.enemies) if (!e.dead && !e.under && !k.hit.has(e) && farOf(e, k.x, k.y) <= 80 + e.r) { k.hit.add(e); growHit(e, v * 5 * (1 + swUp('shade', 'aKing')), 'nightcrow'); if (!e.dead) pushAway(e, k.x, k.y, 50); } });
}

GROW_HOOK.assassin = {
  before() {},
  after(dt) {
    const S = G.skills, T = treeState();
    // 站著不動時，殘影每 2 秒也會留一個。
    if (S.shade) { if (G.shades.length !== T.shadeLen) T.shadeT = 2; T.shadeLen = G.shades.length; if ((T.shadeT = (T.shadeT ?? 2) - dt) <= 0) { T.shadeT = 2; asAddShade(G.P.x, G.P.y); } }
    if (S.throwdagger?.cd <= 0) castDaggers();
    if (S.deathmark?.cd <= 0) castMark();
    if (S.poisonflask?.cd <= 0) castFlask();
    if (S.spiderweb?.cd <= 0) castWeb();
    if (S.smokebomb?.cd <= 0) castSmoke();
    if (S.nightcrow?.cd <= 0) castCrow();
    tickKnives(dt); tickMarks(dt); tickVenomThings(dt); tickSmoke(dt); tickCrows(dt);
  },
};
GROW_ART.assassin = {
  sheet: { bloodmoon: [0, 0.848, .5], deathcross: [1, 0.812, .5], reaper: [2, 0.91], snake: [3, 0.676, .5], poisonpool: [4, 0.693, .5], venomgeyser: [5, 0.885], web: [6, 0.791, .5], spider: [7, 0.698, .5], spiderqueen: [8, 0.858], shadowburst: [9, 0.856, .5], smoke: [10, 0.752, .5], crow: [11, 0.806, .5] },
  one: { dagger: [0, 218, 83], daggerfall: [1, 87, 218], skull: [2, 184, 218], flask: [3, 160, 218], venomglob: [4, 218, 97], fang: [5, 218, 106], shadowblade: [6, 214, 218], raven: [7, 218, 74], cocoon: [8, 218, 217] },
  max: { bloodmoon: 330, reaper: 260, spiderqueen: 240, shadowburst: 300, deathcross: 220 },
  upright: ['dagger'],
  draw(T, P, now) {
    const fade = (o, a = 5, b = 3) => Math.min(1, o.t * a, (o.dur - o.t) * b);
    for (const w of T.webs || []) growCell('web', w.t < 0.1 ? 0 : w.t < 0.2 ? 1 : w.dur - w.t < 0.2 ? 4 : 2 + Math.floor(now * 3) % 2, w.x, w.y, Math.min(300, w.r * 2.2), { floor: true, alpha: 0.85 });
    for (const p of T.pools || []) growCell('poisonpool', Math.floor((now + p.x) * 7) % 6, p.x, p.y, Math.min(260, p.r * 2.2), { floor: true, alpha: fade(p) * (p.mist ? 0.55 : 0.85) });
    for (const z of T.smokes || []) growCell('smoke', Math.floor(now * 7) % 6, z.x, z.y - 6, Math.min(320, z.r * 2.3), { alpha: fade(z) * 0.72 });
    for (const f of T.flasks || []) if (f.t > 0) { const k = f.t / f.dur; growOne('flask', f.x0 + (f.x - f.x0) * k, f.y0 + (f.y - f.y0) * k - Math.sin(k * Math.PI) * 60, 44, { rot: k * 9 }); }
    for (const k of T.knives || []) growOne('dagger', k.x, k.y, 52, { rot: k.back ? Math.atan2(P.y - 20 - k.y, P.x - k.x) : k.ang });
    for (const k of T.snakes || []) growCell('snake', Math.floor(now * 14) % 6, k.x, k.y - 16, 190, { rot: k.ang, flipY: Math.cos(k.ang) < 0, alpha: fade(k, 8, 5) });
    for (const w of T.spiders || []) growCell('spider', Math.floor((now + w.ang) * 14) % 6, w.x, w.y - 10, 62, { flip: Math.cos(w.ang) < 0, alpha: fade(w) });
    for (const w of T.crows || []) growCell('crow', Math.floor((now * 1.3 + w.dur + w.ang) * 11) % 6, w.x, w.y - 26, 74, { rot: w.ang, flipY: Math.cos(w.ang) < 0, alpha: fade(w) });
    for (const k of T.crowkings || []) growCell('crow', Math.floor(now * 10) % 6, k.x, k.y - 30, 230, { rot: k.ang, flipY: Math.cos(k.ang) < 0, alpha: fade(k, 6, 5) });
    for (const f of T.formcuts || []) { const k = f.t / f.dur, d = f.len * Math.min(1, k * 1.4); growOne('shadowblade', f.x1 + Math.cos(f.ang) * d, f.y1 + Math.sin(f.ang) * d - 14, 150, { rot: f.ang, alpha: Math.min(1, (1 - k) * 4) }); }
    let n = 0; for (const m of T.marks || []) if (n++ < 14) growOne('skull', m.x, m.y - (m.e.h || 40) * 0.9 - 8 + Math.sin(now * 8) * 2, 34, { alpha: Math.min(1, m.t * 8) });
    n = 0; for (const e of G.enemies) if (!e.dead && e.asWeb > now && n++ < 12) growOne('cocoon', e.x, e.y - e.r * 0.5, clamp(e.r * 2.4, 40, 90), { alpha: 0.9 });
  },
};
