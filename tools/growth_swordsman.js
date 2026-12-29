// 劍士的進化天賦：三頁天賦樹、九招的三段進化，和它們的戰鬥效果與畫面。接在 growth_art.js 後面、battle_growth.js 前面執行。
// 旋風流靠貼身轉圈和龍捲，劍氣流靠遠距離的斬擊和插在地上的劍，鐵壁流靠撞擊、飛盾和護壁。
addGrowTrees('swordsman', [{
  whirl: '0 1 2|0 0 dmg:0 5 P|0 1 cdr:1 3 P|0 2 area:2 5 P|1 0 s1 1 00|1 1 s2 1 01|1 2 s3 1 02|1 3 haste 3 12|2 0 crit 5 10|2 1 dmg:1 5 11|3 0 area:0 3 20|3 2 dur:2 3 12|4 1 critd 5 21|4 2 boss 3 32',
  wave: '0 1 3|0 0 crit 5 P|0 1 area:1 3 P|0 3 dmg:2 5 P|1 1 s2 1 01|1 3 cdr:2 3 03|2 0 s1 1 00|2 1 count:1 1 11|2 2 critd 5 21|2 3 s3 1 13|3 0 dmg:0 5 20|3 3 area:2 3 23|4 0 cdr:0 3 30|4 2 boss 3 22',
  wall: '0 2 3|0 0 dmg:0 5 P|0 2 bounce 2 P|0 3 shield 5 P|1 0 s1 1 00|1 2 s2 1 02|2 0 knock:0 3 10|2 1 hp 3 20|2 2 dmg:1 5 12|2 3 s3 1 03|3 1 def 3 21|3 3 dmg:2 5 23|4 0 cdr:0 3 20|4 1 boss 3 31|4 3 cdr:2 3 33',
}, {
  whirl: '0 1 3|0 0 spinT 3 P|0 1 dmg:1 5 P|0 3 dur:2 3 P|1 0 s1 1 00|1 1 hover 3 01|1 3 s3 1 03|2 0 pull 3 10|2 1 s2 1 11|2 3 dmg:2 5 13|3 0 dmg:0 5 20|3 2 crit 5 21|4 1 critd 5 32|4 3 haste 3 23',
  wave: '0 2 3|0 0 dmg:0 5 P|0 2 swordT 3 P|0 3 riftT 3 P|1 0 s1 1 00|1 2 s2 1 02|1 3 dmg:2 5 03|2 1 crit 5 10|2 2 linkD 5 12|2 3 s3 1 13|3 1 critd 5 21|3 2 dmg:1 5 22|3 3 pull 3 23|4 0 cdr:0 3 10|4 1 boss 3 31',
  wall: '0 1 3|0 0 quakeR 3 P|0 1 haloR 3 P|0 3 reflD 5 P|1 0 stun 3 00|1 1 s2 1 01|1 3 s3 1 03|2 0 s1 1 10|2 2 crit 5 11|2 3 guardV 3 13|3 0 dmg:0 5 20|3 1 dmg:1 5 11|3 3 def 3 23|4 1 haste 3 31|4 2 boss 3 22',
}, {
  whirl: '0 2 3|0 0 area:0 5 P|0 2 blades 2 P|0 3 dmg:2 5 P|1 0 gustR 3 00|1 2 ringN 2 02|2 0 s1 1 10|2 2 s2 1 12|2 3 s3 1 03|3 0 crit 5 20|3 1 dmg:0 5 30|3 2 dmg:1 5 22|3 3 dur:2 3 23|4 0 critd 5 30|4 2 boss 5 32',
  wave: '0 1 3|0 0 dmg:0 5 P|0 1 count:1 2 P|0 3 area:2 3 P|1 0 s1 1 00|1 1 dmg:1 5 01|1 3 crit 5 03|2 0 moonR 3 10|2 1 s2 1 11|2 3 s3 1 13|3 1 bladeR 3 21|3 2 critd 5 31|3 3 dmg:2 5 23|4 0 cdr:0 3 20|4 2 boss 5 32',
  wall: '0 1 3|0 0 dmg:0 5 P|0 1 bounce 2 P|0 3 guardT 3 P|1 1 cdr:1 3 01|1 3 lightD 5 03|2 0 s1 1 00|2 1 s2 1 11|2 3 s3 1 13|3 0 quakeR 3 20|3 1 stun 3 21|3 2 crit 5 31|3 3 shield 5 23|4 0 boss 5 30|4 1 dmg:1 5 31',
}]);
Object.assign(GROW_STATS, {
  spinT: ['talent_head_start', 0.25, 's', ['旋轉時間', 'Spin Time', '回転時間']], hover: ['talent_head_start', 0.3, 's', ['停留時間', 'Hover Time', '滞空時間']], blades: ['icon_wave_mastery', 1, 'n', ['風刃數量', 'Wind Blades', '風刃の数']], ringN: ['icon_wave_mastery', 1, 'n', ['護身刃數', 'Ring Blades', '護りの刃の数']], gustR: ['talent_reach', 0.1, '%', ['風爆範圍', 'Gust Area', '風爆の範囲']],
  swordT: ['talent_head_start', 0.5, 's', ['插地時間', 'Planted Time', '突き立つ時間']], linkD: ['talent_mastery', 0.1, '%', ['劍陣傷害', 'Array Damage', '剣陣ダメージ']], riftT: ['talent_head_start', 0.4, 's', ['裂縫時間', 'Rift Time', '裂け目の時間']], moonR: ['talent_reach', 0.1, '%', ['月牙大小', 'Moon Size', '三日月の大きさ']], bladeR: ['talent_reach', 0.1, '%', ['天劍範圍', 'Great Sword Area', '天剣の範囲']],
  bounce: ['icon_wave_mastery', 1, 'n', ['彈跳次數', 'Bounces', '跳ねる回数']], knock: ['icon_shield_bash', 0.15, '%', ['擊退', 'knockback', 'ノックバック']], quakeR: ['talent_reach', 0.1, '%', ['震波範圍', 'Quake Area', '震波の範囲']], haloR: ['talent_reach', 0.12, '%', ['光圈範圍', 'Halo Area', '光輪の範囲']], reflD: ['talent_mastery', 0.1, '%', ['反彈傷害', 'Reflect Damage', '反射ダメージ']], guardV: ['talent_shield', 0.15, '%', ['護壁厚度', 'Guard Shield', '護壁の厚さ']], guardT: ['talent_head_start', 0.5, 's', ['護壁時間', 'Guard Time', '護壁の時間']], lightD: ['talent_mastery', 0.1, '%', ['聖光傷害', 'Light Damage', '聖光ダメージ']],
});
GROW_MOVES.swordsman = {
  whirl: [
    { skill: 'whirl', art: 'whirl', base: 1.2, step: 0.875, name: ['迴旋斬', 'Whirl Slash', '回転斬り'], text: ['轉一圈，砍身邊的敵人', 'Spin once and cut everyone around you', '一回転して周りの敵を斬る'], steps: [
      ['hurricane', ['颶風斬', 'Hurricane Slash', '颶風斬り'], ['砍完再繼續轉 1 秒', 'Keep spinning for another second', '斬った後、さらに1秒回り続ける']],
      [17, ['暴風眼', 'Eye of the Storm', '嵐の目'], ['多轉 1 秒，還會把敵人吸過來', 'Spin 1 second longer and pull enemies in', 'さらに1秒回り、敵を引き寄せる']],
      [18, ['破天旋', 'Sky Breaker', '破天旋'], ['轉完炸開一大圈風，把敵人震飛', 'Ends in a huge blast that throws enemies back', '回り終わりに大きな風が爆発し、敵を吹き飛ばす']]] },
    { skill: 'windblade', free: true, art: 19, like: 'whirlM', cd: 3, dmg: 22, base: 0.674, step: 1.03, ups: { dmg: 0.2, cdr: 0.05, count: 1, area: 0.1 }, name: ['風刃', 'Wind Blade', '風刃'], text: ['丟出會飛回來的風刃，去回都能砍', 'A blade that flies out and back, cutting both ways', '戻ってくる風刃を投げ、行きも帰りも斬る'], steps: [
      [20, ['懸停風刃', 'Hovering Blade', '滞空の風刃'], ['飛到最遠處會停下來一直轉', 'Stops at the far end and keeps spinning', '一番遠くで止まり、回り続ける']],
      [21, ['三向風刃', 'Triple Blade', '三方の風刃'], ['一次往三個方向丟', 'Throws in three directions at once', '一度に3方向へ投げる']],
      [22, ['護身刃環', 'Blade Ring', '護りの刃'], ['飛回來後繞著你轉，還會打掉子彈', 'Returning blades circle you and destroy shots', '戻った刃が周りを回り、弾を消す']]] },
    { skill: 'tempest', art: 'tempest', base: 1.37, step: 1.05, name: ['龍捲風', 'Tornado', '竜巻'], text: ['放出往前走的龍捲風，持續 3.5 秒', 'A tornado that moves forward for 3.5 seconds', '前へ進む竜巻を放つ（3.5秒）'], steps: [
      [23, ['裂風龍捲', 'Razor Tornado', '裂風の竜巻'], ['一路往旁邊甩出風刃', 'Flings wind blades as it moves', '進みながら風刃を飛ばす']],
      [24, ['巨龍捲', 'Giant Tornado', '巨大竜巻'], ['越走越大，捲進更多敵人', 'Grows as it travels, catching more enemies', '進むほど大きくなり、多くの敵を巻き込む']],
      [25, ['三頭龍捲', 'Split Tornado', '三つの竜巻'], ['消失時分成 3 道，各自追敵人', 'Splits into 3 that chase enemies', '消えるときに3つに分かれ、敵を追う']]] },
  ],
  wave: [
    { skill: 'wave', art: 'wave', base: 1.15, step: 0.814, name: ['劍氣斬', 'Sword Wave', '剣気斬り'], text: ['往前劈出一道劍氣', 'Slashes a wave of energy forward', '前へ剣気を放つ'], steps: [
      ['cross', ['十字劍氣', 'Cross Wave', '十字剣気'], ['同時劈向前後左右', 'Slashes in all four directions', '前後左右へ同時に放つ']],
      [26, ['巨刃劍氣', 'Great Wave', '巨刃の剣気'], ['劍氣變成兩倍寬，穿過所有敵人', 'Twice as wide, and passes through everyone', '2倍の幅になり、すべての敵を貫く']],
      [27, ['月輪', 'Moon Wheel', '月輪'], ['每第 3 次再劈出一輪大月牙，連子彈都掃掉', 'Every 3rd cast adds a giant moon that clears shots', '3回ごとに大きな三日月を放ち、弾も消す']]] },
    { skill: 'skyblade', art: 'skyblade', base: 1.09, step: 0.836, name: ['天墜劍', 'Falling Swords', '天墜剣'], text: ['3 把劍從天上砸向敵人', '3 swords fall on enemies', '3本の剣が敵に落ちる'], steps: [
      [28, ['插地劍', 'Planted Sword', '突き立つ剣'], ['劍插在地上 3 秒，持續割傷旁邊的敵人', 'Swords stay for 3 seconds and cut enemies nearby', '剣が3秒残り、近くの敵を斬り続ける']],
      [29, ['劍陣', 'Sword Array', '剣陣'], ['劍和劍之間連起光線，碰到就受傷', 'Beams link the swords and hurt enemies', '剣と剣を光が結び、触れた敵を傷つける']],
      [30, ['天劍', 'Heavenly Sword', '天剣'], ['最後落下一把巨劍，地上的劍一起炸開', 'A giant sword falls and all swords explode', '最後に巨剣が落ち、地面の剣がすべて爆発する']]] },
    { skill: 'riftcut', art: 31, like: 'charge', cd: 3.4, dmg: 34, base: 1.02, step: 0.846, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['破空斬', 'Sky Cutter', '破空斬'], text: ['一刀劃過前方，線上的敵人全砍到', 'One cut that hits everyone in a line', '一太刀で前方の一直線を斬る'], steps: [
      [32, ['裂空', 'Rift', '裂空'], ['空中留下一道裂縫，持續割傷敵人', 'Leaves a rift in the air that keeps cutting', '空に裂け目が残り、敵を斬り続ける']],
      [33, ['吞噬裂縫', 'Devouring Rift', '呑み込む裂け目'], ['裂縫會把敵人吸進去', 'The rift pulls enemies in', '裂け目が敵を吸い込む']],
      [34, ['空間崩裂', 'Rift Collapse', '空間崩壊'], ['裂縫消失時大爆炸', 'The rift explodes when it closes', '裂け目が消えるときに大爆発する']]] },
  ],
  wall: [
    { skill: 'bash', art: 44, base: 1.42, step: 0.902, name: ['盾擊', 'Shield Bash', '盾撃'], text: ['往前猛撞，打退敵人；有拿盾牌會更痛', 'Smash forward and knock back; stronger with a shield', '前へ突撃して敵を押し返す。盾があるとさらに強い'], steps: [
      [35, ['震地擊', 'Ground Shock', '震地撃'], ['再震出一圈，身邊的敵人都會暈', 'A shock ring stuns everyone around you', '衝撃波が広がり、周りの敵を気絶させる']],
      [36, ['三連擊', 'Triple Bash', '三連撃'], ['再追加 2 下，自己轉向別的敵人', '2 more hits that turn to other enemies', 'さらに2回、別の敵へ向けて打つ']],
      [37, ['崩山', 'Mountain Break', '崩山'], ['最後一下砸裂地面，往六個方向裂開', 'The last hit splits the ground in 6 directions', '最後の一撃で地面が6方向に裂ける']]] },
    { skill: 'shieldthrow', free: true, art: 38, like: 'counter', cd: 3.2, dmg: 26, base: 0.428, step: 1.05, ups: { dmg: 0.2, cdr: 0.05, count: 1 }, name: ['飛盾', 'Shield Throw', '飛盾'], text: ['丟出盾牌，在敵人之間彈 3 次再飛回來', 'A shield that bounces 3 times and returns', '盾を投げ、敵の間を3回跳ねて戻る'], steps: [
      [39, ['光輪盾', 'Halo Shield', '光輪の盾'], ['每次打中都會炸出一圈光', 'Each hit bursts into a ring of light', '当たるたびに光の輪が広がる']],
      [40, ['雙飛盾', 'Twin Shields', '双飛盾'], ['往前後各丟一面', 'Throws one forward and one back', '前と後ろへ1枚ずつ投げる']],
      [41, ['天盾', 'Falling Aegis', '天盾'], ['再從天上砸下一面巨盾，壓暈一群敵人', 'A giant shield also falls and stuns a crowd', 'さらに空から巨大な盾が落ち、群れを気絶させる']]] },
    { skill: 'bulwark', free: 0, art: 'wall', like: 'wall', cd: 6, dmg: 40, base: 1.41, step: 0.871, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['護壁', 'Bulwark', '護壁'], text: ['得到護盾，並把身邊的敵人推開', 'Gain a shield and push enemies away', 'シールドを得て、周りの敵を押し返す'], steps: [
      [42, ['反射壁', 'Reflect Wall', '反射の壁'], ['盾牌繞身 3 秒，把子彈彈回去', 'Shields circle you for 3 seconds and reflect shots', '盾が3秒間回り、弾をはね返す']],
      [43, ['反震壁', 'Shock Guard', '反震の壁'], ['這段時間內，靠近的敵人一直被震開', 'Meanwhile, enemies close to you are blasted back', 'その間、近づく敵を何度も弾き返す']],
      ['domain', ['聖域', 'Sanctuary', '聖域'], ['腳下展開聖域，敵人變慢，還會被聖光打', 'Holy ground slows enemies and strikes them with light', '足元に聖域が広がり、敵を遅くして聖光を落とす']]] },
  ],
};

// 盾擊的名字和圖示原本跟著有沒有盾牌換，進化天賦的局改用天賦的名字。
for (const k of ['name', 'icon']) {
  const old = Object.getOwnPropertyDescriptor(SKILLS.bash, k).get; let own = k === 'name' ? '盾擊' : 'icon_shield_bash.webp';   // 還沒開局時的名字
  Object.defineProperty(SKILLS.bash, k, { get: () => own ?? old(), set: v => { own = G && G.grow ? v : null; }, enumerable: true, configurable: true });
}

// ---- 零件 ----
const swUp = (b, k) => growSum(b, k), swArea = id => G.st.area * (1 + (G.skills[id]?.b.area || 0));
// 一圈範圍都打到，不佔名額。each：每打到一隻做的事。
function swRing(x, y, r, v, id, each) {
  let n = 0;
  for (const e of [...G.enemies]) if (!e.dead && !e.under && farOf(e, x, y) <= r + e.r) { growHit(e, v, id); n++; if (!e.dead && each) each(e); }
  return n;
}
// 敵人最多的地方。
function thickest(range, r) {
  let best = null, most = 0;
  for (const e of foesNear(range).slice(0, 60)) { const n = G.enemies.reduce((s, o) => s + (!o.dead && farOf(o, e.x, e.y) < r ? 1 + (o.rank ? 4 : 0) : 0), 0); if (n > most) { most = n; best = e; } }
  return best;
}
const nearLine = (e, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, k = clamp(((e.x - x1) * dx + (e.y - y1) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(e.x - x1 - dx * k, e.y - y1 - dy * k); };
// 每隔 every 秒做一次；o.next 記在自己身上。
const swEvery = (o, key, every, dt) => { o[key] = (o[key] ?? 0) - dt; if (o[key] > 0) return false; o[key] += every; return true; };
const swLive = (T, key, dt, step) => { const list = T[key]; if (!list?.length) return; for (const o of list) { o.t += dt; step(o); } T[key] = list.filter(o => !o.gone && o.t < o.dur); };

// ---- 旋風流 ----
const whirlBeforeSword = whirlAfter;
whirlAfter = function (s, r) {
  whirlBeforeSword(s, r);
  if (G.grow && grown('whirl', 1)) treeState().spin = { t: 0, tick: 0.2, r, dur: (grown('whirl', 2) ? 2 : 1) + swUp('whirl', 'spinT') };
};
function tickSpin(dt) {
  const T = treeState(), s = T.spin, P = G.P;
  if (!s || !G.skills.whirl) return;
  s.t += dt; P.atkT = Math.min(P.atkT, 0.2);
  if (swEvery(s, 'tick', 0.25, dt)) { swRing(P.x, P.y, s.r, BASE_DMG.whirl * 0.26, 'whirl'); if (growReady('spinSound', 0.5)) SFX.play('whirl'); }
  if (grown('whirl', 2) && swEvery(s, 'pull', 0.3, dt)) for (const e of foesNear(s.r * 1.9)) if (farOf(e, P.x, P.y) > 52) pullTo(e, P.x, P.y, Math.min(0.6, 0.3 * (1 + swUp('whirl', 'pull'))));
  if (s.t < s.dur) return;
  T.spin = null;
  if (!grown('whirl', 3)) return;
  const R = s.r * 1.9 * (1 + swUp('whirl', 'gustR'));
  swRing(P.x, P.y, R, BASE_DMG.whirl * 1.5, 'whirl', e => { pushAway(e, P.x, P.y, 120); stunEnemy(e, 0.5); });
  art('skyburst', P.x, P.y - 4, R * 2.1, 0.55); shake(4); SFX.play('gust');
}
function castWindBlade() {
  const s = G.skills.windblade, P = G.P, e = nearest(380);
  if (!e) return;
  const n = (grown('windblade', 2) ? 3 + swUp('whirl', 'blades') : 1) + s.b.count, a = Math.atan2(e.y - P.y, e.x - P.x), r = 34 * swArea('windblade');
  for (let i = 0; i < n; i++) growList('blades').push({ x: P.x, y: P.y, ang: a + (i - (n - 1) / 2) * (grown('windblade', 2) ? 0.5 : 0.12), left: 290, out: true, r, t: 0, dur: 9, hold: grown('windblade', 1) ? 1.2 + swUp('whirl', 'hover') : 0, hit: new Map() });
  SFX.play('gust'); s.cd = cooldown('windblade'); faceTo(e);
}
function tickBlades(dt) {
  const T = treeState(), P = G.P;
  swLive(T, 'blades', dt, b => {
    if (b.out) { const go = 440 * dt; b.x += Math.cos(b.ang) * go; b.y += Math.sin(b.ang) * go; b.left -= go; if (b.left <= 0) b.out = false; }
    else if (b.hold > 0) b.hold -= dt;
    else {
      const d = farOf(b, P.x, P.y), a = Math.atan2(P.y - b.y, P.x - b.x), go = Math.min(d, 520 * dt); b.x += Math.cos(a) * go; b.y += Math.sin(a) * go;
      if (d < 24) { b.gone = true; if (grown('windblade', 3)) addBladeRing(b.r); return; }
    }
    if (!G.skills.windblade) return;
    for (const e of G.enemies) if (!e.dead && !e.under && farOf(e, b.x, b.y) <= b.r + e.r && G.t - (b.hit.get(e) ?? -9) >= 0.4) { b.hit.set(e, G.t); growHit(e, BASE_DMG.windblade * (b.hit.size > 1 || !b.out ? 0.6 : 1), 'windblade'); art('windhit', e.x, e.y - 14, 60, 0.25, { gap: 0.06 }); }
  });
  const o = T.orbits.find(o => o.kind === 'g_windblade');
  if (o) blockShots(o);
}
// 飛回來的風刃最多 3 片（點天賦可以更多）繞著自己轉，再飛回來就延長時間。
function addBladeRing() {
  const T = treeState(); let o = T.orbits.find(o => o.kind === 'g_windblade');
  if (!o) T.orbits.push(o = { kind: 'g_windblade', id: 'windblade', n: 0, t: 0, dur: 0, r: 86, size: 46, hit: new Map() });
  o.n = Math.min(3 + swUp('whirl', 'ringN'), o.n + 1); o.dur = o.t + 3; o.dmg = BASE_DMG.windblade * 0.45;
}
// 繞身的東西碰到子彈就打掉。
function blockShots(o) {
  const P = G.P;
  for (const s of G.shots) if (s.left > 0) for (let i = 0; i < o.n; i++) {
    const a = o.t * 3.6 + i * Math.PI * 2 / o.n;
    if (Math.hypot(P.x + Math.cos(a) * o.r - s.x, P.y - 10 + Math.sin(a) * o.r - s.y) < 38) { s.left = 0; addParts(s.x, s.y, 6, '#d8f6ff', 160, 0.3, 4); break; }
  }
}
function tickTornado(dt) {
  const T = treeState(), live = G.twisters, was = T.twist || [];
  for (const w of live) {
    if (w.mini) { const e = nearestTo(w.x, w.y, 420); if (e && farOf(e, w.x, w.y) > 12) { const a = Math.atan2(e.y - w.y, e.x - w.x); w.vx = Math.cos(a) * 170; w.vy = Math.sin(a) * 170; } continue; }
    w.r0 ??= w.r;
    if (grown('tempest', 2)) w.r = w.r0 * (1 + 0.8 * Math.min(1, w.t / w.dur));
    if (grown('tempest', 1) && swEvery(w, 'cut', 0.4, dt)) { const e = nearestTo(w.x, w.y, 300), a = e ? Math.atan2(e.y - w.y, e.x - w.x) : w.t * 5; for (const k of [0, Math.PI]) treeShot('blade', w.x, w.y, a + k, { id: 'tempest', dmg: BASE_DMG.tempest * 0.9, left: 260, max: 3 }); }
  }
  if (grown('tempest', 3)) for (const w of was) if (!w.mini && !live.includes(w) && w.t >= w.dur) for (let i = 0; i < 3; i++) { const a = w.t + i * 2.1; live.push({ x: w.x + Math.cos(a) * 40, y: w.y + Math.sin(a) * 40, vx: 0, vy: 0, t: 0, tk: 0, dur: 2.4, r: (w.r0 || w.r) * 0.62, mini: true }); }
  T.twist = [...live];
}

// ---- 劍氣流 ----
const wavesBeforeSword = updateWaves;
updateWaves = function (dt) {
  if (!G.grow || !G.skills.wave || !grown('wave', 1)) return wavesBeforeSword(dt);
  const fresh = G.waves.filter(w => !w.grow), T = treeState();
  if (fresh.length) {
    const w = fresh[0], big = grown('wave', 2);
    if (big) for (const o of fresh) { o.w *= 2; o.pierce = true; }
    for (const k of [1, 2, 3]) G.waves.push({ ...w, x: G.P.x, y: G.P.y, ang: w.ang + k * Math.PI / 2, base: w.base * 0.7, hit: new Set() });
    for (const o of G.waves) o.grow = true;
    if (grown('wave', 3) && (T.waveN = (T.waveN || 0) + 1) % 3 === 0) { growList('moons').push({ x: G.P.x, y: G.P.y, ang: w.ang, t: 0, dur: 1.5, h: 120 * G.st.area * (1 + swUp('wave', 'moonR')), hit: new Set() }); SFX.play('skyblade'); shake(3); }
  }
  freely(() => wavesBeforeSword(dt));
};
function tickMoons(dt) {
  swLive(treeState(), 'moons', dt, m => {
    const c = Math.cos(m.ang), s = Math.sin(m.ang), go = 380 * dt; m.x += c * go; m.y += s * go;
    const inside = o => { const dx = o.x - m.x, dy = o.y - m.y; return Math.abs(dx * c + dy * s) < 46 + (o.r || 0) && Math.abs(dy * c - dx * s) < m.h + (o.r || 0); };
    for (const o of G.shots) if (o.left > 0 && inside(o)) { o.left = 0; addParts(o.x, o.y, 5, '#d8f6ff', 160, 0.3, 4); }
    if (G.skills.wave) for (const e of G.enemies) if (!e.dead && !e.under && !m.hit.has(e) && inside(e)) { m.hit.add(e); growHit(e, BASE_DMG.wave * 1.9, 'wave'); }
  });
}
function tickSwords(dt) {
  const T = treeState();
  if (!G.skills.skyblade) return;
  const v = BASE_DMG.skyblade, swords = growList('swords');
  for (const b of G.skyblades) if (b.done && !b.grow) {
    b.grow = true;
    if (!grown('skyblade', 1)) continue;
    art('swordburst', b.x, b.y, b.r * 2.1, 0.4);
    swords.push({ x: b.x, y: b.y, r: b.r * 0.85, t: 0, dur: 3 + swUp('wave', 'swordT'), tick: 0.4 }); if (swords.length > 8) swords.shift();
  }
  // 一批劍都落地之後，巨劍才砸下來。
  if (grown('skyblade', 3) && G.skyblades.some(b => !b.mega)) {
    const wait = Math.max(...G.skyblades.map(b => -b.t)); for (const b of G.skyblades) b.mega = true;
    later(wait + 2.1 + swUp('wave', 'swordT'), () => { const e = thickest(430, 130) || growList('swords')[0]; if (e) growList('megas').push({ x: e.x, y: e.y, t: 0, dur: 0.8, r: 140 * swArea('skyblade') * (1 + swUp('wave', 'bladeR')) }); });
  }
  swLive(T, 'swords', dt, s => { if (swEvery(s, 'tick', 0.5, dt)) swRing(s.x, s.y, s.r, v * 0.2, 'skyblade'); });
  if (grown('skyblade', 2) && T.swords.length > 1 && growReady('link', 0.4)) {
    const lines = swordLinks(T.swords);
    for (const e of G.enemies) if (!e.dead && !e.under && lines.some(([a, b]) => nearLine(e, a.x, a.y, b.x, b.y) <= 14 + e.r)) growHit(e, v * 0.24 * (1 + swUp('wave', 'linkD')), 'skyblade');
  }
  swLive(T, 'megas', dt, m => {
    if (m.t < 0.35 || m.done) return;
    m.done = true;
    swRing(m.x, m.y, m.r, v * 2, 'skyblade', e => stunEnemy(e, 0.6));
    art('swordburst', m.x, m.y, m.r * 2, 0.55); shake(5); SFX.play('impact');
    for (const s of T.swords) { swRing(s.x, s.y, s.r * 1.2, v * 0.5, 'skyblade'); art('swordburst', s.x, s.y, s.r * 2, 0.4); s.gone = true; }
  });
}
// 每把劍和下一把連一條，最後一把接回第一把；太遠的不連。
const swordLinks = list => list.map((a, i) => [a, list[(i + 1) % list.length]]).filter(([a, b], i) => a !== b && farOf(a, b.x, b.y) < 380 && !(list.length === 2 && i));
function castRiftCut() {
  const s = G.skills.riftcut, P = G.P, e = nearest(300);
  if (!e) return;
  const k = swArea('riftcut'), a = Math.atan2(e.y - P.y, e.x - P.x), L = 300 * k, x2 = P.x + Math.cos(a) * L, y2 = P.y + Math.sin(a) * L;
  for (const o of foesNear(L).sort((p, q) => farOf(p, P.x, P.y) - farOf(q, P.x, P.y))) if (nearLine(o, P.x, P.y, x2, y2) <= 24 * k + o.r) hitEnemy(o, BASE_DMG.riftcut, 'riftcut');
  growList('cuts').push({ x: P.x, y: P.y, ang: a, len: L, w: 34 * k, t: 0, dur: 0.24 });
  if (grown('riftcut', 1)) { const d = clamp(farOf(e, P.x, P.y), 90, 210); growList('rifts').push({ x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, r: 76 * k, t: 0, dur: 2 + swUp('wave', 'riftT'), tick: 0.2 }); }
  SFX.play('skyblade'); s.cd = cooldown('riftcut'); faceTo(e);
}
function tickRifts(dt) {
  const T = treeState(), v = BASE_DMG.riftcut;
  swLive(T, 'cuts', dt, () => {});
  if (!G.skills.riftcut) return;
  swLive(T, 'rifts', dt, f => {
    if (swEvery(f, 'tick', 0.4, dt)) swRing(f.x, f.y, f.r, v * 0.2, 'riftcut');
    if (grown('riftcut', 2) && swEvery(f, 'suck', 0.3, dt)) for (const e of G.enemies) { const d = farOf(e, f.x, f.y); if (d < f.r * 2.4 && d > 16) pullTo(e, f.x, f.y, Math.min(0.6, 0.32 * (1 + swUp('wave', 'pull')))); }
    if (f.t >= f.dur && grown('riftcut', 3)) { swRing(f.x, f.y, f.r * 1.7, v * 1.3, 'riftcut', e => stunEnemy(e, 0.4)); art('collapse', f.x, f.y - 14, f.r * 3.2, 0.5); shake(5); SFX.play('impact'); }
  });
}

// ---- 鐵壁流 ----
function bashAfter(ang) {
  const r = 100 * swArea('bash'), v = BASE_DMG.bash * (hasShield() ? 1 + SHIELD_BASH_DMG : 1);
  if (grown('bash', 1)) later(0.12, () => {
    const R = 125 * swArea('bash') * (1 + swUp('wall', 'quakeR')), { x, y } = G.P;
    swRing(x, y, R, v * 0.3, 'bash', e => stunEnemy(e, 0.6 + swUp('wall', 'stun')));
    art('quake', x, y + 4, R * 2, 0.45, { floor: true }); shake(3);
  });
  if (!grown('bash', 2)) return;
  for (const i of [1, 2]) later(i * 0.26, () => {
    const P = G.P, near = foesNear(r * 1.2).sort((a, b) => farOf(a, P.x, P.y) - farOf(b, P.x, P.y)), e = near.find(o => angleDiff(Math.atan2(o.y - P.y, o.x - P.x), ang) > 0.7 * i) || near[0];
    if (e) {
      const a = Math.atan2(e.y - P.y, e.x - P.x);
      for (const o of near) if (angleDiff(Math.atan2(o.y - P.y, o.x - P.x), a) <= Math.PI / 3) { growHit(o, v * 0.45, 'bash'); if (!o.dead) pushAway(o, P.x, P.y, 40); }
      addFx('fx_bash.webp', P.x + Math.cos(a) * r * 0.55, P.y - 14 + Math.sin(a) * r * 0.55, r * 1.25, a, 0.25); SFX.play('bash'); faceTo(e);
    }
    if (i === 2 && grown('bash', 3)) later(0.16, () => mountainBreak(v, ang));
  });
}
function mountainBreak(v, ang) {
  const P = G.P, L = 230 * swArea('bash') * (1 + swUp('wall', 'quakeR')), dirs = [0, 1, 2, 3, 4, 5].map(i => ang + i * Math.PI / 3);
  for (const e of foesNear(L)) if (farOf(e, P.x, P.y) < 90 || dirs.some(a => nearLine(e, P.x, P.y, P.x + Math.cos(a) * L, P.y + Math.sin(a) * L) <= 30 + e.r)) { growHit(e, v * 0.75, 'bash'); if (!e.dead) stunEnemy(e, 0.8 + swUp('wall', 'stun')); }
  growList('splits').push({ x: P.x, y: P.y, dirs, len: L, t: 0, dur: 0.8 });
  art('quake', P.x, P.y + 4, 260, 0.6, { floor: true }); shake(7); SFX.play('impact');
}
function castShield() {
  const s = G.skills.shieldthrow, P = G.P, e = nearest(400);
  if (!e) return;
  const a = Math.atan2(e.y - P.y, e.x - P.x), one = 1 + s.b.count;
  for (const side of grown('shieldthrow', 2) ? [0, Math.PI] : [0]) for (let i = 0; i < one; i++) {
    treeShot('shield', P.x, P.y, a + side + (i - (one - 1) / 2) * 0.4, { id: 'shieldthrow', dmg: BASE_DMG.shieldthrow * (side ? 0.6 : 1), left: 400, speed: 520, w: 34, max: 99, turns: 3 + swUp('wall', 'bounce'), size: 46 });
    const t = treeState().shots.at(-1); if (t) growList('discs').push(t);
  }
  if (grown('shieldthrow', 3)) later(0.5, () => { const o = thickest(420, 120); if (o) growList('drops').push({ x: o.x, y: o.y, t: 0, dur: 1, r: 115 * G.st.area }); });
  SFX.play('gust'); s.cd = cooldown('shieldthrow'); faceTo(e);
}
function tickShields(dt) {
  const T = treeState(), v = BASE_DMG.shieldthrow;
  if (!G.skills.shieldthrow) return;
  if (T.discs?.length) {
    if (grown('shieldthrow', 1)) for (const s of T.discs) {
      if (s.back && !s.home) { s.home = true; s.seen = 0; }
      if (s.hit.size > (s.seen || 0)) { s.seen = s.hit.size; const r = 58 * G.st.area * (1 + swUp('wall', 'haloR')); swRing(s.x, s.y, r, v * 0.26, 'shieldthrow'); art('holyring', s.x, s.y - 6, r * 2.1, 0.35); }
    }
    T.discs = T.discs.filter(s => s.left > 0);
  }
  swLive(T, 'drops', dt, d => {
    if (d.t < 0.3 || d.done) return;
    d.done = true; swRing(d.x, d.y, d.r, v * 1.7, 'shieldthrow', e => stunEnemy(e, 0.8 + swUp('wall', 'stun')));
    art('quake', d.x, d.y + 4, d.r * 2, 0.5, { floor: true }); shake(5); SFX.play('impact');
  });
}
function castBulwark() {
  const s = G.skills.bulwark, P = G.P, r = 125 * swArea('bulwark');
  if (!nearest(r)) return;
  const T = treeState(), v = (6 + G.st.maxHp * 0.06) * (1 + swUp('wall', 'guardV')), dur = 3 + swUp('wall', 'guardT');
  P.extraShield = Math.max(P.extraShield || 0, v);
  for (const e of foesNear(r)) { hitEnemy(e, BASE_DMG.bulwark, 'bulwark'); if (!e.dead) pushAway(e, P.x, P.y, 90); }
  art('holyring', P.x, P.y - 4, r * 2.1, 0.45); SFX.play('holy'); shake(2);
  if (grown('bulwark', 1)) T.guard = { t: 0, dur };
  if (grown('bulwark', 3)) T.holy = { x: P.x, y: P.y, r: 165 * swArea('bulwark'), t: 0, dur: dur + 1 };
  s.cd = cooldown('bulwark');
}
function tickBulwark(dt) {
  const T = treeState(), P = G.P, v = BASE_DMG.bulwark, g = T.guard, h = T.holy;
  if (!G.skills.bulwark) return;
  if (g) {
    g.t += dt;
    for (const s of G.shots) if (s.left > 0 && farOf(s, P.x, P.y - 10) < 78) {
      s.left = 0; const e = nearestTo(s.x, s.y, 460); art('holyring', s.x, s.y, 50, 0.25);
      treeShot('g_lightbolt', s.x, s.y, e ? Math.atan2(e.y - s.y, e.x - s.x) : Math.atan2(-s.vy, -s.vx), { id: 'bulwark', dmg: v * 0.6 * (1 + swUp('wall', 'reflD')), left: 480, speed: 560, w: 22, max: 2, size: 40 });
    }
    if (grown('bulwark', 2) && swEvery(g, 'tick', 0.5, dt)) { const r = 96 * swArea('bulwark'); if (swRing(P.x, P.y, r, v * 0.24, 'bulwark', e => pushAway(e, P.x, P.y, 36))) art('holyring', P.x, P.y - 4, r * 2, 0.3); }
    if (g.t >= g.dur) T.guard = null;
  }
  if (h) {
    h.t += dt;
    const inside = G.enemies.filter(e => !e.dead && !e.under && farOf(e, h.x, h.y) <= h.r + e.r);
    for (const e of inside) if (!(e.slowT > 0.3 && e.slowK < 0.6)) { e.slowT = 0.25; e.slowK = 0.6; }
    if (swEvery(h, 'tick', 0.45, dt)) for (const e of shuffled(inside).slice(0, 4)) { art('lightpillar', e.x, e.y + 8, 170, 0.4, { stand: true }); growHit(e, v * 0.42 * (1 + swUp('wall', 'lightD')), 'bulwark'); }
    if (h.t >= h.dur) T.holy = null;
  }
}

// ---- 每一步與畫面 ----
GROW_HOOK.swordsman = {
  before() { const s = G.skills.bash, e = s && s.cd < 0.05 && nearest(100 * swArea('bash')); return e ? { cd: s.cd, ang: Math.atan2(e.y - G.P.y, e.x - G.P.x) } : null; },
  after(dt, was) {
    const S = G.skills;
    if (was && S.bash.cd > was.cd + 0.2) bashAfter(was.ang);
    if (S.windblade?.cd <= 0) castWindBlade();
    if (S.riftcut?.cd <= 0) castRiftCut();
    if (S.shieldthrow?.cd <= 0) castShield();
    if (S.bulwark?.cd <= 0) castBulwark();
    tickSpin(dt); tickBlades(dt); tickTornado(dt); tickMoons(dt); tickSwords(dt); tickRifts(dt); tickShields(dt); tickBulwark(dt);
    swLive(treeState(), 'splits', dt, () => {});
  },
};
GROW_ART.swordsman = {
  sheet: { gale: [0, .83, .53], skyburst: [1, .78, .52], windhit: [2, .65, .46], rift: [3, .95, .5], collapse: [4, .9, .49], swordburst: [5, .82, .78], quake: [6, .76, .57], holyring: [7, .72, .46], shielddrop: [8, .84], holyseal: [10, .86, .49], lightpillar: [11, .91] },
  one: { windblade: [0, 187, 218], lightsword: [1, 96, 218], greatsword: [2, 143, 218], moon: [3, 200, 218], disc: [4, 218, 218], lightbolt: [5, 218, 64] },
  max: { skyburst: 330, quake: 270, collapse: 260, swordburst: 250, holyring: 300, lightpillar: 170 },
  draw(T, P, now) {
    const loop = (name, x, y, size, o, fps = 12) => growCell(name, Math.floor(now * fps) % 6, x, y, size, o);
    if (T.spin) { const s = T.spin, a = Math.min(1, s.t * 8, (s.dur - s.t) * 6); loop('gale', P.x, P.y - 6, Math.min(330, s.r * 2.15), { alpha: 0.9 * a }, 18); }
    if (T.holy) { const h = T.holy, a = Math.min(1, h.t * 4, (h.dur - h.t) * 3); growCell('holyseal', h.t < 0.12 ? 1 : 2 + Math.floor(now * 3) % 2, h.x, h.y, Math.min(300, h.r * 1.7), { floor: true, alpha: a * 0.6 }); }
    for (const s of T.splits || []) for (const a of s.dirs) prop('crack', s.x + Math.cos(a) * s.len / 2, s.y + Math.sin(a) * s.len / 2, s.len, { rot: a, floor: true, grow: Math.min(1, s.t / 0.12), alpha: (1 - s.t / s.dur) * 1.8, slot: 7 });
    if (grown('skyblade', 2) && T.swords?.length > 1) for (const [a, b] of swordLinks(T.swords)) beam('blue', a.x, a.y - 16, Math.atan2(b.y - a.y, b.x - a.x), farOf(a, b.x, b.y), 9 + 3 * Math.sin(now * 14), -1, Math.min(1, a.t * 4, (a.dur - a.t) * 3) * 0.85);
    for (const s of T.swords || []) { const a = Math.min(1, (s.dur - s.t) * 4); growOne('lightsword', s.x, s.y + 8, 92, { stand: true, alpha: a }); }
    for (const m of T.megas || []) { const k = Math.min(1, m.t / 0.35); growOne('greatsword', m.x, m.y + 16 - (1 - k * k) * 320, 210, { stand: true, alpha: Math.min(1, (m.dur - m.t) * 5) }); }
    for (const c of T.cuts || []) { const k = c.t / c.dur; beam('blue', c.x + Math.cos(c.ang) * 14, c.y - 12 + Math.sin(c.ang) * 14, c.ang, c.len * Math.min(1, 0.35 + k * 3), c.w * (1 - k * k), 4); }
    for (const f of T.rifts || []) growCell('rift', f.t < 0.08 ? 0 : f.t < 0.16 ? 1 : f.dur - f.t < 0.12 ? 5 : 2 + Math.floor(now * 9) % 3, f.x, f.y - 26, f.r * 1.9);
    for (const b of T.blades || []) growOne('windblade', b.x, b.y - 14, b.r * 1.9, { rot: b.t * 16 });
    for (const m of T.moons || []) growOne('moon', m.x, m.y - 12, Math.min(170, m.h * 2), { rot: m.ang, alpha: Math.min(1, m.t * 8, (m.dur - m.t) * 4) * 0.95 });
    if (T.guard) for (let i = 0; i < 4; i++) { const g = T.guard, a = g.t * 3 + i * TAU / 4; growOne('disc', P.x + Math.cos(a) * 74, P.y - 14 + Math.sin(a) * 50, 44, { alpha: Math.min(1, g.t * 6, (g.dur - g.t) * 5) }); }
    for (const d of T.drops || []) growCell('shielddrop', d.t < 0.3 ? 0 : Math.min(5, 1 + Math.floor((d.t - 0.3) * 7)), d.x, d.y + 14 - Math.max(0, 0.3 - d.t) * 800, 145, { stand: true });
  },
};
