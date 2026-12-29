// 劍聖的進化天賦：連斬流（紅楓）、居合流（墨色）、劍舞流（翠玉飛劍）。
// 共用零件（swRing、swLive、swEvery、thickest、nearLine…）在 growth_swordsman.js。
addGrowTrees('bladesaint', [{
  rapid: '0 2 3|0 0 crit 5 P|0 2 dmg:1 5 P|0 3 area:2 1 P count2|1 0 s1 1 00|1 2 s2 1 02|1 3 dmg:2 5 03|2 0 dmg:0 5 10|2 1 haste 3 20|2 3 s3 1 13|3 1 critd 5 21|3 2 cdr:1 3 12|4 0 area:0 3 20|4 2 boss 3 32|4 3 cdr:2 3 23',
  iaido: '0 1 3|0 0 dmg:0 5 P|0 1 cdr:1 3 P|0 3 dmg:2 5 P|1 1 dur:1 3 01|1 3 s3 1 03|2 0 s1 1 00|2 1 s2 1 11|2 2 critd 5 21|3 0 crit 5 20|3 1 dmg:1 5 21|3 3 cdr:2 3 13|4 0 cdr:0 3 30|4 2 def 3 22|4 3 boss 3 33',
  sworddance: '1 2 3|0 1 dmg:0 5 P|0 2 dur:1 3 P|0 3 area:2 3 P|1 0 haste 3 11|1 1 s1 1 01|1 2 s2 1 02|1 3 dmg:2 5 03|2 1 count:0 1 11|2 3 s3 1 13|3 0 hp 3 10|3 2 dmg:1 5 12|3 3 dur:2 3 23|4 0 shield 3 30|4 1 area:0 3 21|4 2 crit 5 32',
}, {
  rapid: '0 1 3|0 0 ghostD 5 P|0 1 birdN 1 P|0 3 scarR 3 P|1 0 dmg:0 5 00|1 1 s2 1 01|1 3 s3 1 03|2 0 s1 1 10|2 1 dmg:1 5 11|2 2 crit 5 21|3 0 leafR 3 20|3 2 critd 5 22|3 3 dmg:2 5 13|4 1 haste 3 21|4 2 boss 3 32|4 3 cdr:2 3 33',
  iaido: '0 2 3|0 0 cdr:0 3 P|0 2 eyeT 3 P|0 3 breakV 3 P|1 0 dmg:0 5 00|1 2 s2 1 02|1 3 s3 1 03|2 0 s1 1 10|2 1 critd 5 20|2 2 eyeR 3 12|2 3 dmg:2 5 13|3 0 inkD 5 20|3 1 crit 5 21|3 3 boss 3 23|4 0 inkT 3 30|4 1 haste 3 31|4 2 dmg:1 5 22',
  sworddance: '0 1 2|0 0 dmg:0 5 P|0 1 dmg:1 5 P|0 2 spikeN 2 P|1 0 s1 1 00|1 2 s3 1 02|1 3 pull 3 12|2 0 dartD 5 10|2 1 s2 1 01|2 2 dmg:2 5 12|3 0 ringB 1 20|3 1 shardN 1 21|3 2 cdr:2 3 22|3 3 def 3 13|4 1 crit 5 31|4 2 boss 3 32|4 3 hp 3 33',
}, {
  rapid: '0 2 3|0 0 dmg:0 5 P|0 2 birdT 2 P|0 3 area:2 2 P count2|1 0 crit 5 00|1 2 dmg:1 5 02|1 3 dmg:2 5 03|2 0 s1 1 10|2 2 s2 1 12|2 3 s3 1 13|3 0 cutsN 3 20|3 1 critd 5 30|3 2 fireR 3 22|3 3 scarR 3 23|4 0 cdr:0 3 30|4 2 boss 5 32',
  iaido: '0 1 3|0 0 inkD 5 P|0 1 dmg:1 5 P|0 3 rowW 3 P|1 0 dmg:0 5 00|1 1 eyeT 3 01|1 3 s3 1 03|2 0 s1 1 10|2 1 s2 1 11|2 2 boss 5 23|2 3 skyR 3 13|3 0 cutW 3 20|3 1 mirrorD 5 21|3 2 crit 5 22|3 3 dmg:2 5 23|4 1 critd 5 31|4 3 cdr:2 3 33',
  sworddance: '0 2 3|0 0 ringB 2 P|0 2 shardN 1 P|0 3 spikeN 2 P|1 0 s1 1 00|1 2 dmg:1 5 02|1 3 danceT 3 03|2 0 myriad 2 10|2 2 s2 1 12|2 3 s3 1 13|3 0 dmg:0 5 20|3 1 crit 5 30|3 2 dragonN 3 22|3 3 cageD 5 23|4 0 dartD 5 30|4 1 critd 5 31|4 3 boss 5 33',
}]);
Object.assign(GROW_STATS, {
  ghostD: ['talent_mastery', 0.1, '%', ['殘影傷害', 'Echo Damage', '残像ダメージ']], leafR: ['talent_reach', 0.1, '%', ['楓葉範圍', 'Leaf Area', '紅葉の範囲']], cutsN: ['icon_wave_mastery', 1, 'n', ['千刃刀數', 'Extra Cuts', '千刃の数']],
  birdN: ['icon_wave_mastery', 1, 'n', ['飛燕數量', 'Swallows', '燕の数']], birdT: ['icon_wave_mastery', 1, 'n', ['轉向次數', 'Turns', '向き変え回数']], fireR: ['talent_reach', 0.1, '%', ['火鳳大小', 'Phoenix Size', '鳳凰の大きさ']], scarR: ['talent_reach', 0.12, '%', ['裂痕範圍', 'Scar Area', '傷の範囲']],
  inkT: ['talent_head_start', 0.4, 's', ['墨痕時間', 'Ink Time', '墨の時間']], inkD: ['talent_mastery', 0.1, '%', ['墨痕傷害', 'Ink Damage', '墨ダメージ']], cutW: ['talent_reach', 0.12, '%', ['斷空寬度', 'Sky Cut Width', '断空の幅']],
  eyeT: ['talent_head_start', 0.3, 's', ['心眼時間', 'Eye Time', '心眼の時間']], eyeR: ['talent_reach', 0.08, '%', ['心眼範圍', 'Eye Area', '心眼の範囲']], mirrorD: ['talent_mastery', 0.1, '%', ['止水傷害', 'Stillness Damage', '止水ダメージ']],
  breakV: ['talent_affinity', 0.03, '%', ['破甲加深', 'Armor Break', '破甲強化']], rowW: ['talent_reach', 0.15, '%', ['刀勢寬度', 'Cut Width', '斬撃の幅']], skyR: ['talent_reach', 0.15, '%', ['天地寬度', 'Sky Slash Width', '天地の幅']],
  ringB: ['icon_wave_mastery', 1, 'n', ['外圈飛劍', 'Outer Swords', '外周の剣']], dartD: ['talent_mastery', 0.1, '%', ['御劍傷害', 'Dart Damage', '御剣ダメージ']], myriad: ['icon_wave_mastery', 4, 'n', ['萬劍數量', 'Myriad Swords', '万剣の数']],
  shardN: ['icon_wave_mastery', 1, 'n', ['光劍數量', 'Light Blades', '光剣の数']], dragonN: ['talent_reach', 2, 'n', ['劍龍長度', 'Dragon Length', '剣龍の長さ']],
  spikeN: ['icon_wave_mastery', 1, 'n', ['地劍數量', 'Rising Swords', '地剣の数']], danceT: ['talent_head_start', 0.5, 's', ['刀陣時間', 'Field Time', '陣の時間']], cageD: ['talent_mastery', 0.1, '%', ['劍獄傷害', 'Prison Damage', '剣獄ダメージ']],
});
Object.assign(HIT_NAMED, { bladescar: 4, ironcut: 1 });   // 說明寫明隻數的招
GROW_MOVES.bladesaint = {
  rapid: [
    { skill: 'flurry', art: 'flurry', base: 1.63, step: 1.06, name: ['疾風連斬', 'Gale Flurry', '疾風連斬'], text: ['很快地一直往前砍', 'Very fast cuts at the enemies in front', '目の前の敵を素早く斬り続ける'], steps: [
      ['afterimage', ['殘像斬', 'Echo Slash', '残像斬り'], ['殘影跟著再砍一次', 'An echo repeats every cut', '残像がもう一度斬る']],
      [17, ['紅葉亂斬', 'Maple Storm', '紅葉乱れ斬り'], ['每第 4 刀改成砍一整圈，紅葉四散', 'Every 4th cut sweeps a full circle of leaves', '4回ごとに紅葉を散らして周りを斬る']],
      ['senjin', ['千刃', 'Thousand Blades', '千刃'], ['每第 10 刀，瞬間對身邊的敵人連斬 8 刀', 'Every 10th cut unleashes 8 instant slashes', '10回ごとに、周りの敵を一瞬で8回斬る']]] },
    { skill: 'swallow', art: 18, like: 'flurryM', cd: 2.4, dmg: 24, base: 0.994, step: 0.873, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['燕返', 'Swallow Return', '燕返し'], text: ['先往前砍，馬上回身再砍背後', 'Cut forward, then turn and cut behind you', '前を斬り、すぐに振り向いて後ろも斬る'], steps: [
      [19, ['飛燕', 'Flying Swallow', '飛燕'], ['刀光變成 2 隻飛燕，自己追敵人', 'The slashes become 2 swallows that chase enemies', '斬撃が2羽の燕になり、敵を追う']],
      [20, ['穿燕', 'Darting Swallow', '穿ち燕'], ['飛燕打中後會轉向下一個，最多 3 次', 'Swallows turn to a new enemy up to 3 times', '燕は当たると次の敵へ、最大3回向きを変える']],
      [21, ['火鳳', 'Fire Phoenix', '火の鳳凰'], ['每第 3 次放出火鳳凰，一路燒過去', 'Every 3rd cast sends a phoenix that burns its path', '3回ごとに鳳凰が飛び、通り道を燃やす']]] },
    { skill: 'bladescar', art: 22, like: 'flurry', cd: 2.6, dmg: 18, base: 0.977, step: 0.84, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['刀痕', 'Blade Scar', '刀痕'], text: ['砍中附近的敵人，刀痕過 1 秒再裂開', 'Marks all nearby enemies; scars split after 1 second', '近くの敵に傷を刻み、1秒後に裂ける'], steps: [
      [23, ['裂痕', 'Splitting Scar', '裂ける傷'], ['裂開時連旁邊的敵人一起傷到', 'Splitting scars also hurt enemies nearby', '裂けるとき、近くの敵も傷つける']],
      [24, ['傳痕', 'Spreading Scar', '伝う傷'], ['帶著刀痕倒下，刀痕會傳給旁邊 2 個', 'Fallen enemies pass the scar to 2 others', '傷のある敵が倒れると、近くの2体に移る']],
      [25, ['百痕齊裂', 'Hundred Scars', '百の傷'], ['每第 3 次替一大群刻上刀痕，全部一起炸開', 'Every 3rd cast scars a whole crowd and bursts them all', '3回ごとに群れ全体へ傷を刻み、一斉に裂く']]] },
  ],
  iaido: [
    { skill: 'iai', art: 'iai', base: 1.35, step: 0.908, name: ['居合', 'Iai Draw', '居合'], text: ['拔刀斬出一條很長的直線', 'Draws and cuts one very long line', '抜刀して長い一直線を斬る'], steps: [
      ['iaiM', ['返刀', 'Return Cut', '返し刀'], ['沿著原路再斬回來一次', 'Cuts back along the same line', '同じ道をもう一度斬り返す']],
      [26, ['墨痕', 'Ink Trail', '墨痕'], ['斬過的地方留下墨痕，踩到就受傷', 'Leaves an ink line that hurts whoever stands on it', '斬った跡に墨が残り、踏んだ敵を傷つける']],
      ['danku', ['斷空', 'Sky Sever', '断空'], ['每第 3 次改成斬斷整個畫面的一刀', 'Every 3rd cast cuts across the whole screen', '3回ごとに画面全体を断ち斬る']]] },
    { skill: 'mindeye', art: 27, like: 'calm', cd: 5, dmg: 16, base: 0.635, step: 0.753, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, dur: 0.4 }, name: ['心眼', "Mind's Eye", '心眼'], text: ['進入心眼 2 秒，靠近的敵人自動被斬', 'For 2 seconds, enemies who come close are cut', '2秒間、近づく敵を自動で斬る'], steps: [
      [28, ['斬彈', 'Shot Cutter', '弾斬り'], ['子彈也斬掉，還會飛出一道刀氣', 'Also cuts shots and answers with a blade wave', '弾も斬り、刃の波を返す']],
      [29, ['無念', 'No Thought', '無念'], ['每斬中 5 次就延長時間、範圍變大', 'Every 5 cuts add time and reach', '5回斬るごとに時間と範囲が伸びる']],
      [30, ['明鏡止水', 'Still Water', '明鏡止水'], ['結束時敵人全部定住，再被同時斬過', 'It ends by freezing everyone, then cutting them all at once', '終わりに敵を止め、一斉に斬る']]] },
    { skill: 'ironcut', art: 31, like: 'iai', cd: 3.6, dmg: 70, base: 0.903, step: 0.665, ups: { dmg: 0.2, cdr: 0.05 }, name: ['斬鐵', 'Iron Cutter', '斬鉄'], text: ['挑附近最強的敵人，重重砍一刀', 'One heavy cut on the strongest enemy nearby', '近くで一番強い敵に重い一太刀'], steps: [
      [32, ['破甲', 'Armor Break', '破甲'], ['碎甲飛濺傷到旁邊，砍中的敵人 4 秒內受傷加重', 'Shards hit nearby enemies; the target takes more damage for 4 seconds', '破片が周りに当たり、斬られた敵は4秒間もろくなる']],
      [33, ['一刀兩斷', 'Clean Cut', '一刀両断'], ['砍穿後面一整排，血少的直接倒下', 'Cuts through the row behind and finishes weak enemies', '後ろの列まで斬り抜き、弱った敵を倒す']],
      [34, ['天地一刀', 'Heaven Splitter', '天地一刀'], ['每第 3 次從天上劈下巨大的一刀', 'Every 3rd cast brings a colossal slash from the sky', '3回ごとに天から巨大な一太刀が落ちる']]] },
  ],
  sworddance: [
    { skill: 'flysword', art: 'flysword', base: 1.53, step: 0.923, name: ['飛劍', 'Flying Swords', '飛剣'], text: ['2 把劍一直繞著你轉', '2 swords always circle you', '2本の剣が周りを回り続ける'], steps: [
      ['swordarray', ['雙環', 'Twin Rings', '二重の輪'], ['外圈再多 2 把，反方向轉', '2 more swords circle farther out, the other way', '外側にもう2本、逆向きに回る']],
      ['swordrain', ['御劍', 'Sword Command', '御剣'], ['飛劍輪流射向敵人', 'Swords take turns shooting at enemies', '剣が順番に敵へ飛ぶ']],
      [35, ['萬劍歸宗', 'Myriad Swords', '万剣帰宗'], ['每 7 秒往四面八方射出 16 把劍再飛回來', 'Every 7 seconds, 16 swords burst out and return', '7秒ごとに16本の剣が四方へ飛び、戻ってくる']]] },
    { skill: 'swordspirit', free: true, art: 36, like: 'swordarray', cd: 8, dmg: 16, base: 0.201, step: 1.37, ups: { dmg: 0.2, cdr: 0.05, dur: 0.6 }, name: ['劍靈', 'Sword Spirit', '剣の精'], text: ['召出會自己砍敵人的劍，持續 5 秒', 'Summons a sword that fights on its own for 5 seconds', '自分で敵を斬る剣を呼ぶ（5秒）'], steps: [
      [37, ['雙靈', 'Twin Spirits', '双剣の精'], ['一次召出 2 把', 'Summons 2 at once', '一度に2本呼ぶ']],
      [38, ['分光', 'Split Light', '分光'], ['每次砍中再分出 2 把小光劍', 'Each hit splits off 2 blades of light', '斬るたびに小さな光の剣が2本飛ぶ']],
      [39, ['劍龍', 'Sword Dragon', '剣龍'], ['再召出一條由劍組成的龍，在敵人之間穿梭', 'Also calls a dragon made of swords that sweeps the field', 'さらに剣でできた龍が敵の間を駆ける']]] },
    { skill: 'bladedance', art: 'bladefield', like: 'swordrain', cd: 7, dmg: 14, base: 0.972, step: 1.07, ups: { dmg: 0.2, cdr: 0.05, area: 0.1, dur: 0.5 }, name: ['刀陣', 'Blade Field', '刀陣'], text: ['展開跟著你的刀陣 3 秒，割傷並減慢敵人', 'A field that follows you for 3 seconds, cutting and slowing', '3秒間ついてくる陣が敵を斬り、遅くする'], steps: [
      [40, ['地劍', 'Rising Swords', '地剣'], ['陣裡的地面不斷刺出劍', 'Swords keep bursting up inside the field', '陣の地面から剣が次々に突き出る']],
      [41, ['絕陣', 'Sealed Field', '絶陣'], ['進到陣裡的敵人會被拉住，逃不出去', 'Enemies inside are held and cannot leave', '陣に入った敵を引き止め、逃がさない']],
      [42, ['劍獄', 'Sword Prison', '剣獄'], ['結束時一整圈劍往中間刺', 'It ends with a ring of swords stabbing inward', '終わりに周りの剣が一斉に中央を貫く']]] },
  ],
};

// ---- 連斬流 ----
// 朝最近的敵人補一刀扇形；沒有人就照原本的方向。
function bsCut(ang, r, k, id, turn = true) {
  const P = G.P, e = turn && nearest(r), a = e ? Math.atan2(e.y - P.y, e.x - P.x) : ang;
  for (const o of foesNear(r)) if (farOf(o, P.x, P.y) < o.r + 8 || angleDiff(Math.atan2(o.y - P.y, o.x - P.x), a) <= Math.PI / 4 + 0.2) growHit(o, BASE_DMG[id] * k, id);
  addFx('fx_slash.webp', P.x + Math.cos(a) * r * 0.5, P.y - 18 + Math.sin(a) * r * 0.5, r * 1.5, a, 0.17);
}
function flurryAfter(ang) {
  const s = G.skills.flurry, r = BS_FLURRY_R * swArea('flurry'), P = G.P;
  if (grown('flurry', 1)) later(0.22, () => bsCut(ang, r, 0.45 * (1 + swUp('rapid', 'ghostD')), 'flurry'));
  if (grown('flurry', 2) && s.n % 4 === 0) { const R = r * 1.45 * (1 + swUp('rapid', 'leafR')); swRing(P.x, P.y, R, BASE_DMG.flurry * 1.5, 'flurry'); art('leafring', P.x, P.y - 4, R * 2.1, 0.4); SFX.play('gust'); }
  if (grown('flurry', 3) && s.n % 10 === 0) {
    let bag = [];
    for (let i = 0; i < 8 + swUp('rapid', 'cutsN'); i++) later(0.05 * i, () => {
      bag = bag.filter(o => !o.dead); if (!bag.length) bag = foesNear(175 * G.st.area); if (!bag.length) return;
      const o = bag.splice(Math.floor(Math.random() * bag.length), 1)[0]; art('redcut', o.x, o.y - 14, 96, 0.28); growHit(o, BASE_DMG.flurry * 2.6, 'flurry');
    });
    SFX.play('iai'); shake(3);
  }
}
function castSwallow() {
  const s = G.skills.swallow, P = G.P, r = 115 * swArea('swallow'), bird = grown('swallow', 1), e = nearest(bird ? 330 : r);
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x), v = BASE_DMG.swallow;
  for (const o of foesNear(r)) if (angleDiff(Math.atan2(o.y - P.y, o.x - P.x), a) <= 1) hitEnemy(o, v, 'swallow');
  addFx('fx_slash.webp', P.x + Math.cos(a) * r * 0.5, P.y - 18 + Math.sin(a) * r * 0.5, r * 1.6, a, 0.18);
  later(0.16, () => { for (const o of foesNear(r)) if (angleDiff(Math.atan2(o.y - G.P.y, o.x - G.P.x), a + Math.PI) <= 1) growHit(o, v, 'swallow'); addFx('fx_slash.webp', G.P.x - Math.cos(a) * r * 0.5, G.P.y - 18 - Math.sin(a) * r * 0.5, r * 1.6, a + Math.PI, 0.18); });
  const turns = grown('swallow', 2) ? 3 + swUp('rapid', 'birdT') : 0, n = 2 + swUp('rapid', 'birdN');
  if (bird) for (let i = 0; i < n; i++) treeShot('g_swallow', P.x, P.y, a + (i ? Math.PI / 2 * (i % 2 ? 1 : -1) : 0), { id: 'swallow', dmg: v * 0.6, left: 420, speed: 480, w: 34, max: turns ? turns + 1 : 2, turns, homing: true, size: 58 });
  if (grown('swallow', 3) && (s.n = (s.n || 0) + 1) % 3 === 0) { growList('phoenix').push({ x: P.x, y: P.y, ang: a, t: 0, dur: 1.4, h: 74 * G.st.area * (1 + swUp('rapid', 'fireR')), next: 0.1, hit: new Set() }); SFX.play('fireboom'); shake(3); }
  SFX.play('katana'); s.cd = cooldown('swallow'); faceTo(e);
}
function tickPhoenix(dt) {
  if (!G.skills.swallow) return;
  const v = BASE_DMG.swallow;
  swLive(treeState(), 'phoenix', dt, p => {
    p.x += Math.cos(p.ang) * 370 * dt; p.y += Math.sin(p.ang) * 370 * dt;
    for (const e of G.enemies) if (!e.dead && !e.under && !p.hit.has(e) && farOf(e, p.x, p.y) <= p.h + e.r) { p.hit.add(e); growHit(e, v * 1.5, 'swallow'); }
    if (swEvery(p, 'next', 0.16, dt)) growZone('fire', p.x, p.y, v * 0.12, 'swallow', { r: p.h * 0.7, dur: 1.6, trail: true });
  });
}
// 刀痕：gen 是傳了幾手，最多傳 3 手。
const addScar = (e, dur = 1, gen = 0) => { const list = growList('scars'); if (e && !e.dead && list.length < 60 && !list.some(s => s.e === e && !s.gone)) list.push({ e, t: 0, dur, gen }); };
function castScar() {
  const s = G.skills.bladescar, P = G.P, near = foesNear(230 * swArea('bladescar')).sort((a, b) => farOf(a, P.x, P.y) - farOf(b, P.x, P.y));
  if (!near.length) return;
  const all = grown('bladescar', 3) && (s.n = (s.n || 0) + 1) % 3 === 0;
  for (const [i, e] of near.entries()) { hitEnemy(e, BASE_DMG.bladescar * 0.5, 'bladescar'); if (i < 14) art('redcut', e.x, e.y - 14, 74, 0.24, { gap: 0.02 }); addScar(e); }
  if (all) { for (const e of near.slice(0, 26)) addScar(e, 0.55); treeState().scars.forEach((c, i) => { c.t = 0; c.dur = 0.5 + i * 0.025; c.big = true; }); shake(3); }
  SFX.play('katana'); s.cd = cooldown('bladescar'); faceTo(near[0]);
}
function tickScars(dt) {
  if (!G.skills.bladescar) return;
  const v = BASE_DMG.bladescar, T = treeState(), fresh = [];
  swLive(T, 'scars', dt, c => {
    const e = c.e, pass = () => { if (grown('bladescar', 2) && c.gen < 3) fresh.push([e, c.gen + 1]); };
    if (e.dead) { c.gone = true; return pass(); }
    if (c.t < c.dur) return;
    const k = c.big ? 1.6 : 1; growHit(e, v * k, 'bladescar'); art('scarburst', e.x, e.y - 16, c.big ? 116 : 92, 0.35, { gap: c.big ? 0.05 : 0 });
    if (grown('bladescar', 1)) { const r = 68 * G.st.area * (1 + swUp('rapid', 'scarR')); for (const o of G.enemies) if (o !== e && !o.dead && !o.under && farOf(o, e.x, e.y) <= r + o.r) growHit(o, v * 0.3 * k, 'bladescar'); }
    if (e.dead) pass();
  });
  for (const [e, gen] of fresh) G.enemies.filter(o => !o.dead && !o.under && farOf(o, e.x, e.y) < 150 && !T.scars.some(c => c.e === o)).slice(0, 2).forEach(o => addScar(o, 0.7, gen));
}

// ---- 居合流 ----
function iaiAfter(b) {
  const s = G.skills.iai, v = BASE_DMG.iai, w = b.w, x2 = b.x + Math.cos(b.ang) * b.len, y2 = b.y + Math.sin(b.ang) * b.len;
  s.m2 = (s.m2 || 0) + 1;
  if (grown('iai', 1)) later(0.25, () => freely(() => bsLine(x2, y2, b.ang + Math.PI, b.len, w, v * 0.6, 'iai')));
  if (grown('iai', 2)) growList('inks').push({ x: b.x, y: b.y, x2, y2, ang: b.ang, len: b.len, w: w * 1.3, t: 0, dur: 2.2 + swUp('iaido', 'inkT'), tick: 0.3 });
  if (!grown('iai', 3) || s.m2 % 3) return;
  const W = 62 * G.st.area * (1 + swUp('iaido', 'cutW')), P = G.P, x = P.x - Math.cos(b.ang) * 700, y = P.y - 4 - Math.sin(b.ang) * 700;
  G.bslines.push({ x, y, ang: b.ang, len: 1400, w: 6, t: 0, warn: true });
  later(0.35, () => { freely(() => bsLine(x, y, b.ang, 1400, W, v * 3, 'iai')); shake(6); SFX.play('impact'); });
}
function tickInks(dt) {
  const T = treeState();
  swLive(T, 'strokes', dt, () => {});
  if (!G.skills.iai) return;
  swLive(T, 'inks', dt, k => { if (swEvery(k, 'tick', 0.45, dt)) for (const e of [...G.enemies]) if (!e.dead && !e.under && nearLine(e, k.x, k.y, k.x2, k.y2) <= k.w / 2 + e.r) growHit(e, BASE_DMG.iai * 0.13 * (1 + swUp('iaido', 'inkD')), 'iai'); });
}
const eyeSize = () => 125 * swArea('mindeye') * (1 + swUp('iaido', 'eyeR'));
function castEye() {
  const s = G.skills.mindeye, r = eyeSize(), e = nearest(r);
  if (!e || treeState().eye) return;
  treeState().eye = { t: 0, dur: 2 + (s.b.dur || 0) + swUp('iaido', 'eyeT'), r, n: 0, more: 0, tick: 0, hit: new Map() };
  SFX.play('domain'); s.cd = cooldown('mindeye'); faceTo(e);
}
function tickEye(dt) {
  const T = treeState(), o = T.eye, P = G.P, v = BASE_DMG.mindeye;
  if (!o || !G.skills.mindeye) return;
  o.t += dt;
  if (swEvery(o, 'tick', 0.26, dt)) {
    const near = foesNear(o.r).sort((a, b) => (o.hit.get(a) ?? -9) - (o.hit.get(b) ?? -9));
    for (const [i, e] of near.entries()) { o.hit.set(e, G.t); if (i < 8) art('inkcut', e.x, e.y - 14, 92, 0.26); hitEnemy(e, v, 'mindeye'); o.n++; }
    if (near.length) { P.atkT = 0; if (growReady('eyeSound', 0.3)) SFX.play('katana'); }
    if (grown('mindeye', 2) && o.n >= 5) { o.n -= 5; if (o.more < 4) { o.more++; o.dur += 0.35; o.r *= 1.06; } }
  }
  if (grown('mindeye', 1)) for (const s of G.shots) if (s.left > 0 && farOf(s, P.x, P.y - 10) < o.r) {
    s.left = 0; art('inkcut', s.x, s.y, 60, 0.22);
    const e = nearestTo(s.x, s.y, 460); treeShot('g_inkblade', s.x, s.y, e ? Math.atan2(e.y - s.y, e.x - s.x) : Math.atan2(-s.vy, -s.vx), { id: 'mindeye', dmg: v * 1.2, left: 420, speed: 540, w: 38, max: 4, size: 58 });
  }
  if (o.t < o.dur) return;
  T.eye = null;
  if (!grown('mindeye', 3)) return;
  const list = foesNear(o.r * 1.6); for (const e of list) stunEnemy(e, 0.9);
  T.still = { x: P.x, y: P.y, r: o.r * 1.6, t: 0, dur: 0.7 }; SFX.play('domain');
  later(0.7, () => { list.forEach((e, i) => { if (e.dead) return; growHit(e, v * 3 * (1 + swUp('iaido', 'mirrorD')), 'mindeye'); if (i < 6) art('inkcut', e.x, e.y - 14, 110, 0.35); }); art('shatter', G.P.x, G.P.y - 4, o.r * 2.6, 0.55); shake(5); SFX.play('iai'); });
}
function castIron() {
  const s = G.skills.ironcut, P = G.P, near = foesNear(270), v = BASE_DMG.ironcut;
  if (!near.length) return;
  const rank = e => (e.rank === 'boss' ? 2 : e.rank ? 1 : 0), e = near.sort((a, b) => rank(b) - rank(a) || b.hp - a.hp)[0], a = Math.atan2(e.y - P.y, e.x - P.x);
  hitEnemy(e, v, 'ironcut'); art('inkcut', e.x, e.y - 16, 150, 0.32);
  if (s.b.targets) for (const o of near.slice(1, hitShown('ironcut'))) { hitEnemy(o, v, 'ironcut'); art('inkcut', o.x, o.y - 16, 120, 0.3); }
  if (grown('ironcut', 1)) for (const o of [...G.enemies]) if (o !== e && !o.dead && !o.under && farOf(o, e.x, e.y) <= 90 * G.st.area + o.r) growHit(o, v * 0.3, 'ironcut');   // 碎甲飛濺
  if (grown('ironcut', 1) && !e.dead) { e.vuln = Math.max(e.vulnT > 0 && e.vuln ? e.vuln : 0, 0.15 + swUp('iaido', 'breakV')); e.vulnT = 4; }
  s.cd = cooldown('ironcut');
  if (grown('ironcut', 2)) {
    // 刀勢砍穿後面一排；血少的（頭目除外）直接倒下，有人倒下就更快再砍。
    const wide = 30 * (1 + swUp('iaido', 'rowW')), x2 = P.x + Math.cos(a) * 300, y2 = P.y + Math.sin(a) * 300; let n = 0;
    for (const o of [...G.enemies]) if (!o.dead && !o.under && nearLine(o, P.x, P.y, x2, y2) <= wide + o.r) {
      if (o !== e) { growHit(o, v * 0.45, 'ironcut'); art('inkcut', o.x, o.y - 16, 84, 0.26, { gap: 0.03 }); }
      if (!o.dead && o.rank !== 'boss' && o.hp < o.maxHp * 0.25) { growHit(o, Math.max(v * 0.2, o.hp * 2), 'ironcut'); }
      if (o.dead) n++;
    }
    if (n) s.cd *= 0.7;
  }
  if (grown('ironcut', 3) && (s.n = (s.n || 0) + 1) % 3 === 0) later(0.15, () => {
    const c = thickest(230, 90) || e, W = 62 * G.st.area * (1 + swUp('iaido', 'skyR')), b = Math.atan2(c.y - G.P.y, c.x - G.P.x), x = G.P.x, y = G.P.y, L = 350;
    for (const o of [...G.enemies]) if (!o.dead && !o.under && nearLine(o, x, y, x + Math.cos(b) * L, y + Math.sin(b) * L) <= W + o.r) { growHit(o, v * 0.7, 'ironcut'); if (!o.dead) stunEnemy(o, 0.6); }
    for (const [i, d] of [70, 150, 230].entries()) later(i * 0.07, () => art('skysplit', x + Math.cos(b) * d, y + Math.sin(b) * d + 10, 210, 0.42, { stand: true }));
    growList('splits').push({ x, y, dirs: [b], len: L, t: 0, dur: 0.8 }); shake(7); SFX.play('impact');
  });
  SFX.play('iai'); shake(2); faceTo(e);
}

// ---- 劍舞流 ----
// 外圈飛劍的位置：和內圈反方向轉。
function outerSwords() {
  const n = grown('flysword', 1) ? 2 + swUp('sworddance', 'ringB') : 0, P = G.P, R = BS_ORBIT_R * swArea('flysword') * 1.65;
  return Array.from({ length: n }, (_, i) => { const a = -G.t * 2.6 + i / n * TAU; return { x: P.x + Math.cos(a) * R, y: P.y - 14 + Math.sin(a) * R * 0.8, a }; });
}
function tickFlysword(dt) {
  const s = G.skills.flysword, T = treeState(), P = G.P, v = BASE_DMG.flysword;
  if (!s) return;
  if (grown('flysword', 1)) {
    const hit = T.outer || (T.outer = new Map());
    for (const w of outerSwords()) for (const e of G.enemies) if (!e.dead && !e.under && Math.hypot(e.x - w.x, e.y - 14 - w.y) <= 22 + e.r && G.t - (hit.get(e) ?? -9) >= 0.45) { hit.set(e, G.t); growHit(e, v, 'flysword'); }
    if (hit.size > 400) hit.clear();
  }
  if (grown('flysword', 2) && growReady('dart', 0.45)) {
    const e = nearest(400), from = e && shuffled([...(G.bsSwords || []), ...outerSwords()])[0];
    if (from) treeShot('g_jadesword', from.x, from.y + 14, Math.atan2(e.y - from.y - 14, e.x - from.x), { id: 'flysword', dmg: v * 1.4 * (1 + swUp('sworddance', 'dartD')), left: 420, speed: 620, w: 26, max: 3, homing: true, size: 76 });
  }
  if (grown('flysword', 3) && nearest(320) && growReady('myriad', 7)) { T.myriad = { t: 0, dur: 1.3, n: 16 + swUp('sworddance', 'myriad'), a: G.t, hit: new Map() }; art('swordbloom', 0, -8, 200, 0.6, { on: P }); SFX.play('skyblade'); shake(4); }
  const m = T.myriad; if (!m) return;
  m.t += dt; const back = m.t > m.dur / 2 ? 1 : 0;
  for (const w of myriadSwords(m)) for (const e of G.enemies) if (!e.dead && !e.under && Math.hypot(e.x - w.x, e.y - 14 - w.y) <= 24 + e.r && m.hit.get(e) !== back) { m.hit.set(e, back); growHit(e, v * 2.4, 'flysword'); }
  if (m.t >= m.dur) T.myriad = null;
}
const myriadSwords = m => Array.from({ length: m.n }, (_, i) => { const a = m.a + i / m.n * TAU + m.t * 0.6, r = 34 + 290 * Math.sin(Math.PI * Math.min(1, m.t / m.dur)); return { x: G.P.x + Math.cos(a) * r, y: G.P.y - 14 + Math.sin(a) * r * 0.86, a: a + (m.t > m.dur / 2 ? Math.PI : 0) }; });
function castSpirit() {
  const s = G.skills.swordspirit, P = G.P, e = nearest(400);
  if (!e) return;
  const dur = 5 + (s.b.dur || 0), n = (grown('swordspirit', 1) ? 2 : 1) + (s.b.count || 0), T = treeState();
  T.spirits = Array.from({ length: n }, (_, i) => ({ x: P.x + (i - (n - 1) / 2) * 50, y: P.y - 30, ang: -Math.PI / 2, t: 0, dur, rest: 0.15 + i * 0.12, go: 0, hit: new Set() }));
  if (grown('swordspirit', 3)) T.dragon = { x: P.x, y: P.y, ang: Math.atan2(e.y - P.y, e.x - P.x), t: 0, dur, n: 9 + swUp('sworddance', 'dragonN'), path: [], hit: new Map() };
  SFX.play('holy'); s.cd = cooldown('swordspirit');
}
function tickSpirits(dt) {
  const T = treeState(), P = G.P, v = BASE_DMG.swordspirit;
  if (!G.skills.swordspirit) return;
  swLive(T, 'spirits', dt, o => {
    if (o.go <= 0) {
      if ((o.rest -= dt) > 0) return;
      const list = G.enemies.filter(e => !e.dead && !e.under && farOf(e, o.x, o.y) < 330 && farOf(e, P.x, P.y) < 430), e = list.length && list[Math.floor(Math.random() * list.length)];
      const to = e || { x: P.x, y: P.y - 40 }, d = farOf(to, o.x, o.y);
      if (!e && d < 60) { o.rest = 0.2; return; }
      o.ang = Math.atan2(to.y - o.y, to.x - o.x); o.go = d + (e ? 70 : 0); o.rest = 0.1; o.hit.clear();
    }
    const go = Math.min(o.go, 760 * dt); o.x += Math.cos(o.ang) * go; o.y += Math.sin(o.ang) * go; o.go -= go;
    for (const e of G.enemies) if (!e.dead && !e.under && !o.hit.has(e) && farOf(e, o.x, o.y) <= 24 + e.r) {
      o.hit.add(e); growHit(e, v, 'swordspirit');
      if (grown('swordspirit', 2) && growReady('split', 0.18)) for (let i = 0, n = 2 + swUp('sworddance', 'shardN'); i < n; i++) treeShot('g_lightshard', o.x, o.y, o.ang + (i - (n - 1) / 2) * 1.1, { id: 'swordspirit', dmg: v * 0.45, left: 280, speed: 460, w: 20, max: 1, homing: true, size: 40 });
    }
  });
  const g = T.dragon; if (!g) return;
  g.t += dt;
  const e = G.enemies.filter(e => !e.dead && !e.under && farOf(e, P.x, P.y) < 420 && G.t - (g.hit.get(e) ?? -9) > 0.5).sort((a, b) => farOf(a, g.x, g.y) - farOf(b, g.x, g.y))[0], to = e || P;
  let d = Math.atan2(to.y - g.y, to.x - g.x) - g.ang; d = Math.atan2(Math.sin(d), Math.cos(d));
  g.ang += clamp(d, -4.2 * dt, 4.2 * dt) + Math.sin(g.t * 7) * 0.02; g.x += Math.cos(g.ang) * 330 * dt; g.y += Math.sin(g.ang) * 330 * dt;
  g.path.push([g.x, g.y, g.ang]); if (g.path.length > 220) g.path.shift();
  for (const [x, y] of dragonBody(g)) for (const e of G.enemies) if (!e.dead && !e.under && farOf(e, x, y) <= 22 + e.r && G.t - (g.hit.get(e) ?? -9) >= 0.5) { g.hit.set(e, G.t); growHit(e, v * 0.75, 'swordspirit'); }
  if (g.t >= g.dur) T.dragon = null;
}
// 龍身：沿著龍頭走過的路，每隔 30 距離放一節。
function dragonBody(g) {
  const out = [], p = g.path; let last = p.at(-1), want = 30;
  if (!last) return out;
  out.push(last);
  for (let i = p.length - 2; i >= 0 && out.length < g.n; i--) if (Math.hypot(p[i][0] - last[0], p[i][1] - last[1]) >= want) { out.push(p[i]); last = p[i]; }
  return out;
}
function castDance() {
  const s = G.skills.bladedance, r = 135 * swArea('bladedance');
  if (!nearest(r)) return;
  treeState().dance = { t: 0, dur: 3 + (s.b.dur || 0) + swUp('sworddance', 'danceT'), r, tick: 0.2 };
  SFX.play('domain'); s.cd = cooldown('bladedance');
}
function tickDance(dt) {
  const T = treeState(), o = T.dance, P = G.P, v = BASE_DMG.bladedance;
  if (!o || !G.skills.bladedance) return;
  o.t += dt;
  const inside = foesNear(o.r);
  for (const e of inside) if (!(e.slowT > 0.3 && e.slowK < 0.65)) { e.slowT = 0.25; e.slowK = 0.65; }
  if (swEvery(o, 'tick', 0.4, dt)) for (const e of shuffled(inside)) hitEnemy(e, v, 'bladedance');
  if (grown('bladedance', 1) && swEvery(o, 'spike', 0.4, dt)) for (const e of shuffled(inside).slice(0, 3 + swUp('sworddance', 'spikeN'))) { art('swordspike', e.x, e.y + 8, 112, 0.42, { stand: true }); growHit(e, v * 0.8, 'bladedance'); }
  if (grown('bladedance', 2) && swEvery(o, 'hold', 0.3, dt)) for (const e of foesNear(o.r * 1.25)) if (farOf(e, P.x, P.y) > o.r * 0.55) pullTo(e, P.x, P.y, Math.min(0.6, 0.28 * (1 + swUp('sworddance', 'pull'))));
  if (o.t < o.dur) return;
  T.dance = null;
  if (grown('bladedance', 3)) { const { x, y } = P; art('swordcage', x, y - 4, o.r * 2.2, 0.6); later(0.2, () => { swRing(x, y, o.r * 1.2, v * 3.4 * (1 + swUp('sworddance', 'cageD')), 'bladedance', e => stunEnemy(e, 0.5)); shake(5); SFX.play('impact'); }); }
}

// ---- 每一步與畫面 ----
GROW_HOOK.bladesaint = {
  before() {
    const S = G.skills, P = G.P, e = nearest(400);
    return { n: S.flurry?.n || 0, ang: e ? Math.atan2(e.y - P.y, e.x - P.x) : 0 };
  },
  after(dt, was) {
    const S = G.skills;
    if (S.flurry && S.flurry.n > was.n) flurryAfter(was.ang);
    if (S.iai?.wait === 0) {   // 居合剛斬出去的那一步，凝神的時間會歸零
      const b = G.bslines.filter(b => !b.warn && b.len > 300 && !b.seen).at(-1); if (b) { b.seen = true; iaiAfter(b); }
    }
    if (S.swallow?.cd <= 0) castSwallow();
    if (S.bladescar?.cd <= 0) castScar();
    if (S.mindeye?.cd <= 0) castEye();
    if (S.ironcut?.cd <= 0) castIron();
    if (S.swordspirit?.cd <= 0) castSpirit();
    if (S.bladedance?.cd <= 0) castDance();
    tickPhoenix(dt); tickScars(dt); tickInks(dt); tickEye(dt); tickFlysword(dt); tickSpirits(dt); tickDance(dt);
    // 連斬流的刀光用紅色（普攻的刀光是 0.16 秒，維持原色）；居合畫成一道墨跡。
    for (const f of G.fx) if (f.file === 'fx_slash.webp' && f.dur > 0.16) f.tone = 'red';
    for (const b of G.bslines) if (b.len > 300 && !b.warn && !b.ink) { b.ink = true; growList('strokes').push({ x: b.x + Math.cos(b.ang) * b.len / 2, y: b.y + Math.sin(b.ang) * b.len / 2, ang: b.ang, len: b.len, h: b.len > 1000 ? 200 : 150, t: 0, dur: b.len > 1000 ? 0.4 : 0.26 }); }
    const T = treeState(); T.inner = G.bsSwords; swLive(T, 'splits', dt, () => {}); if (T.still && (T.still.t += dt) >= T.still.dur) T.still = null;
  },
};
GROW_ART.bladesaint = {
  sheet: { leafring: [0, 0.82, .5], redcut: [1, 0.82, .5], phoenix: [2, .7, .5], scarburst: [3, 0.91, .5], inkcut: [4, 0.84, .5], inklotus: [5, 0.73, .5], shatter: [6, 0.76, .6], skysplit: [7, 0.88], swordspike: [8, 0.9], bladeseal: [9, .8, .5], swordcage: [10, 0.82, .55], swordbloom: [11, 0.74, .5] },
  one: { swallow: [0, 218, 168], scar: [1, 212, 218], inkblade: [2, 217, 218], jadesword: [3, 218, 121], spiritsword: [4, 218, 124], dragonhead: [5, 218, 148], inkstroke: [6, 218, 69], lightshard: [7, 218, 71], leaf: [8, 216, 218] },
  max: { leafring: 330, shatter: 270, swordcage: 330, skysplit: 230, swordbloom: 240 },
  hide: ['bsSwords'], upright: ['swallow', 'dragonhead'],
  draw(T, P, now) {
    const loop = (name, x, y, size, o, fps = 10) => growCell(name, Math.floor(now * fps) % 6, x, y, size, o), seal = o => o.t < 0.1 ? 1 : 2 + Math.floor(now * 3) % 2;
    if (T.dance) { const o = T.dance, a = Math.min(1, o.t * 5, (o.dur - o.t) * 4); growCell('bladeseal', seal(o), P.x, P.y, Math.min(320, o.r * 2.1), { floor: true, alpha: a * 0.62 }); }
    if (T.eye) { const o = T.eye, a = Math.min(1, o.t * 5, (o.dur - o.t) * 5); loop('inklotus', P.x, P.y + 12, 150, { floor: true, alpha: a * 0.9 }, 6); }
    if (T.still) { const o = T.still; growCell('shatter', Math.min(1, Math.floor(o.t * 3)), o.x, o.y, Math.min(270, o.r * 1.6), { floor: true, alpha: Math.min(1, o.t * 6) * 0.8 }); }
    for (const k of T.inks || []) { const n = Math.max(2, Math.round(k.len / 165)), c = Math.cos(k.ang), s = Math.sin(k.ang); for (let i = 0; i < n; i++) { const d = (i + 0.5) / n * k.len; growOne('inkstroke', k.x + c * d, k.y + 8 + s * d, k.len / n * 1.12, { rot: k.ang, floor: true, alpha: Math.min(1, (k.dur - k.t) * 3) * 0.85 }); } }
    for (const k of T.strokes || []) for (let n = Math.round(k.len / k.h * 1.15), i = 0; i < n; i++) growOne('inkstroke', k.x + Math.cos(k.ang) * k.len * ((i + 0.5) / n - 0.5), k.y + Math.sin(k.ang) * k.len * ((i + 0.5) / n - 0.5), k.h, { rot: k.ang, alpha: Math.min(1, (1 - k.t / k.dur) * 2) });
    for (const s of T.splits || []) for (const a of s.dirs) prop('crack', s.x + Math.cos(a) * s.len / 2, s.y + Math.sin(a) * s.len / 2, s.len, { rot: a, floor: true, grow: Math.min(1, s.t / 0.12), alpha: (1 - s.t / s.dur) * 1.8, slot: 4 });
    for (const c of T.scars || []) growOne('scar', c.e.x, c.e.y - Math.min(40, (c.e.h || c.e.r * 2) * 0.45), 50 * (1 + 0.25 * Math.max(0, 1 - (c.dur - c.t) * 4)), { alpha: Math.min(1, c.t * 8) });
    for (const p of T.phoenix || []) loop('phoenix', p.x, p.y - 20, Math.min(230, p.h * 2.6), { rot: p.ang, flipY: Math.cos(p.ang) < 0, alpha: Math.min(1, p.t * 6, (p.dur - p.t) * 5) }, 12);
    if (G.skills.flysword) for (const w of outerSwords()) growOne('jadesword', w.x, w.y, 74, { rot: w.a - Math.PI / 2 });
    if (G.skills.flysword) for (const w of T.inner || []) growOne('jadesword', w.x, w.y, 74, { rot: w.a + Math.PI / 2 });
    if (T.myriad) for (const w of myriadSwords(T.myriad)) growOne('jadesword', w.x, w.y, 82, { rot: w.a, alpha: Math.min(1, (T.myriad.dur - T.myriad.t) * 6) });
    if (T.dragon) { const g = T.dragon, a = Math.min(1, g.t * 4, (g.dur - g.t) * 4), body = dragonBody(g); for (let i = body.length - 1; i > 0; i--) growOne('spiritsword', body[i][0], body[i][1] - 18, 78 - i * 3, { rot: body[i][2], alpha: a }); growOne('dragonhead', g.x, g.y - 18, 92, { rot: g.ang, flipY: Math.cos(g.ang) < 0, alpha: a }); }
    for (const o of T.spirits || []) growOne('spiritsword', o.x, o.y - 18 + (o.go > 0 ? 0 : Math.sin(now * 5) * 4), 88, { rot: o.ang, alpha: Math.min(1, o.t * 5, (o.dur - o.t) * 4) });
  },
};
