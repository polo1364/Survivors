// 機械師的進化天賦：砲塔流（火焰塔與電磁塔）、炸彈流（發條炸彈與鑽地彈）、無人機流（鋸輪機與轟炸機）。
// 共用零件在 growth_swordsman.js；addFire、growToss、addRunner 在 growth_ranger.js；bzChase 在 growth_berserker.js；justCast、growBar 在 growth_warlock.js。
addGrowTrees('engineer', [{
  turret: '0 1 3|0 0 dmg:0 5 P|0 1 dmg:1 5 P|0 3 dmg:2 5 P|1 0 s1 1 00|1 1 cdr:1 3 01|1 3 s3 1 03|2 1 s2 1 11|2 2 crit 5 23|2 3 cdr:2 3 13|3 0 cdr:0 3 10|3 1 dur:1 3 21|3 2 critd 5 22|4 0 dur:0 3 30|4 1 haste 3 31|4 3 dur:2 3 23',
  bomb: '0 1 3|0 0 dmg:0 5 P|0 1 dmg:1 5 P|0 3 dmg:2 5 P|1 0 cdr:0 3 00|1 1 s2 1 01|1 3 cdr:2 3 03|2 0 s1 1 10|2 1 cdr:1 3 11|2 3 s3 1 13|3 0 area:0 3 20|3 1 count:1 2 21|3 2 crit 5 31|3 3 area:2 3 23|4 1 critd 5 31|4 2 haste 3 32|4 3 hp 3 33',
  wing: '0 1 2|0 0 dmg:0 5 P|0 1 dmg:1 5 P|0 2 dmg:2 5 P|1 0 cdr:0 3 00|1 1 s2 1 01|1 2 s3 1 02|2 0 s1 1 10|2 1 cdr:1 3 11|2 2 cdr:2 3 12|2 3 crit 5 22|3 0 haste 3 20|3 1 dur:1 3 21|3 3 critd 5 23|4 1 def 3 31|4 3 hp 3 33',
}, {
  turret: '0 1 3|0 0 egTwin 5 P|0 1 egBack 5 P|0 3 egHop 2 P|1 0 dmg:0 5 00|1 1 s2 1 01|1 3 dmg:2 5 03|2 0 s1 1 10|2 1 dmg:1 5 11|2 3 s3 1 13|3 0 egShell 3 20|3 1 egMelt 3 21|3 2 critd 5 31|3 3 egPull 3 23|4 1 cdr:1 3 31|4 2 boss 3 32|4 3 cdr:2 3 33',
  bomb: '0 1 2|0 0 egFrag 2 P|0 1 egAgain 5 P|0 2 egStone 5 P|1 0 dmg:0 5 00|1 1 s2 1 01|1 2 s3 1 02|2 0 s1 1 10|2 1 dmg:1 5 11|2 2 dmg:2 5 12|2 3 critd 5 22|3 0 egBurn 3 20|3 1 egKid 2 21|3 3 boss 3 23|4 1 cdr:1 3 31|4 3 crit 5 33',
  wing: '0 2 3|0 0 egWing 5 P|0 2 egSpark 5 P|0 3 egCross 5 P|1 0 s1 1 00|1 2 dmg:1 5 02|1 3 s3 1 03|2 0 dmg:0 5 10|2 1 critd 5 20|2 2 s2 1 12|3 1 boss 3 21|3 2 egSaw 3 22|3 3 dmg:2 5 13|4 0 egLance 5 20|4 2 cdr:1 3 32|4 3 egStrafe 5 33',
}, {
  turret: '0 1 2|0 0 egShell 3 P|0 1 egMelt 3 P|0 2 egPull 3 P|1 0 egRail 5 00|1 1 s2 1 01|1 2 s3 1 02|2 0 s1 1 10|2 1 egErupt 3 11|2 2 egOver 5 12|2 3 boss 3 22|3 0 dmg:0 5 20|3 1 dmg:1 5 21|3 3 crit 5 23|4 1 cdr:1 3 31|4 3 critd 5 33',
  bomb: '0 2 3|0 0 egBurn 3 P|0 2 egKid 2 P|0 3 egFan 2 P|1 0 s1 1 00|1 2 egBoss 5 02|1 3 s3 1 03|2 0 egHuge 3 10|2 1 boss 3 20|2 2 s2 1 12|3 1 crit 5 21|3 2 dmg:1 5 22|3 3 egCore 3 13|4 0 dmg:0 5 20|4 2 cdr:1 3 32|4 3 dmg:2 5 33',
  wing: '0 2 3|0 0 egLance 5 P|0 2 egSaw 3 P|0 3 egStrafe 5 P|1 0 egBee 2 00|1 2 s2 1 02|1 3 egFort 3 03|2 0 s1 1 10|2 2 egGiant 5 12|2 3 s3 1 13|3 0 dmg:0 5 20|3 1 boss 3 32|3 2 dmg:1 5 22|3 3 dmg:2 5 23|4 0 cdr:0 3 30|4 1 crit 5 31|4 2 cdr:1 3 32',
}]);
Object.assign(GROW_STATS, {
  egTwin: ['talent_mastery', 0.1, '%', ['雙管傷害', 'Twin Damage', '双管ダメージ']], egShell: ['talent_reach', 0.12, '%', ['重砲範圍', 'Shell Area', '重砲の範囲']], egRail: ['talent_mastery', 0.1, '%', ['軌道砲傷害', 'Rail Damage', 'レール砲ダメージ']],
  egBack: ['talent_mastery', 0.1, '%', ['雙噴口傷害', 'Nozzle Damage', '双噴口ダメージ']], egMelt: ['talent_head_start', 0.5, 's', ['熔地時間', 'Melt Time', '溶けた床の時間']], egErupt: ['talent_reach', 0.12, '%', ['爆發範圍', 'Eruption Area', '噴火の範囲']],
  egHop: ['icon_wave_mastery', 1, 'n', ['導電次數', 'Extra Jumps', '導電の回数']], egPull: ['talent_reach', 0.12, '%', ['磁力範圍', 'Magnet Area', '磁力の範囲']], egOver: ['talent_mastery', 0.1, '%', ['超載傷害', 'Surge Damage', '過負荷ダメージ']],
  egFrag: ['icon_wave_mastery', 1, 'n', ['集束數量', 'Bomblets', '子爆弾の数']], egBurn: ['talent_head_start', 0.5, 's', ['燃燒時間', 'Burn Time', '燃焼の時間']], egHuge: ['talent_reach', 0.12, '%', ['巨彈範圍', 'Big Bomb Area', '巨大弾の範囲']],
  egAgain: ['talent_mastery', 0.1, '%', ['連環爆傷害', 'Echo Damage', '連爆ダメージ']], egKid: ['icon_wave_mastery', 1, 'n', ['小發條數量', 'Mini Bombs', '小ゼンマイの数']], egBoss: ['talent_mastery', 0.1, '%', ['發條王傷害', 'King Damage', 'ゼンマイ王の威力']],
  egStone: ['talent_mastery', 0.1, '%', ['碎石傷害', 'Rock Damage', '岩ダメージ']], egFan: ['icon_wave_mastery', 1, 'n', ['鑽頭數量', 'Extra Drills', 'ドリルの数']], egCore: ['talent_reach', 0.12, '%', ['巨鑽範圍', 'Titan Area', '巨大ドリル範囲']],
  egWing: ['talent_mastery', 0.1, '%', ['僚機傷害', 'Wing Damage', '僚機ダメージ']], egLance: ['talent_mastery', 0.1, '%', ['光束傷害', 'Beam Damage', 'ビームダメージ']], egBee: ['icon_wave_mastery', 2, 'n', ['蜂機數量', 'Bee Drones', '蜂型機の数']],
  egSpark: ['talent_mastery', 0.1, '%', ['火花傷害', 'Spark Damage', '火花ダメージ']], egSaw: ['talent_head_start', 0.5, 's', ['鋸輪時間', 'Saw Time', '丸鋸の時間']], egGiant: ['talent_mastery', 0.1, '%', ['巨鋸傷害', 'Giant Damage', '巨大丸鋸の威力']],
  egCross: ['talent_mastery', 0.1, '%', ['雙機傷害', 'Second Plane', '2機目ダメージ']], egStrafe: ['talent_mastery', 0.1, '%', ['掃射傷害', 'Strafe Damage', '掃射ダメージ']], egFort: ['talent_head_start', 0.5, 's', ['堡壘時間', 'Fortress Time', '要塞の時間']],
});
GROW_MOVES.engineer = {
  turret: [
    { skill: 'mgturret', art: 'mgturret', base: 0.806, step: 0.829, name: ['機槍塔', 'Gun Turret', '機関銃タワー'], text: ['在原地架一座機槍塔，射擊附近的敵人 10 秒', 'A turret that shoots nearby enemies for 10 seconds', '近くの敵を10秒間撃つ機関銃を設置する'], steps: [
      ['turretM', ['雙管', 'Twin Barrels', '双管'], ['同時射擊兩個敵人', 'Shoots two enemies at once', '同時に2体の敵を撃つ']],
      ['heavygun', ['重砲', 'Heavy Shells', '重砲'], ['每第 4 發改成砲彈，落地爆炸', 'Every 4th shot is a shell that explodes', '4発ごとに爆発する砲弾を撃つ']],
      ['railgun', ['軌道砲', 'Rail Cannon', 'レール砲'], ['每第 2 次再架一座軌道砲，光束貫穿整排敵人', 'Every 2nd cast adds a rail cannon with piercing beams', '2回ごとに敵を貫くレール砲も設置する']]] },
    { skill: 'flametower', free: true, art: 17, like: 'mgturret', cd: 8, dmg: 10, base: 0.403, step: 1.14, ups: { dmg: 0.2, cdr: 0.05, dur: 0.5 }, name: ['火焰塔', 'Flame Tower', '火炎タワー'], text: ['在怪堆架起火焰塔，噴火轉圈 5 秒', 'A tower in the crowd sprays a turning flame for 5 seconds', '群れの中に設置し、5秒間炎を回しながら噴く'], steps: [
      [18, ['雙噴口', 'Twin Nozzles', '双噴口'], ['前後同時噴火', 'Sprays fire from both sides', '前後から同時に炎を噴く']],
      [19, ['熔地', 'Molten Ground', '溶ける床'], ['火掃過的地面會繼續燒', 'The ground keeps burning where the flame passes', '炎が通った地面が燃え続ける']],
      [20, ['熔爐爆發', 'Furnace Eruption', '溶鉱炉の噴火'], ['結束時火焰塔噴發，炸開一大圈', 'The tower erupts at the end', '最後にタワーが噴火し、周りを吹き飛ばす']]] },
    { skill: 'teslacoil', free: true, art: 21, like: 'turretM', cd: 7, dmg: 16, base: 0.403, step: 1.07, ups: { dmg: 0.2, cdr: 0.05, dur: 0.5 }, name: ['電磁塔', 'Tesla Coil', '電磁タワー'], text: ['在怪堆架起電磁塔，5 秒內不停電擊 4 個敵人', 'A coil in the crowd zaps 4 enemies at a time for 5 seconds', '群れの中に設置し、5秒間4体ずつ感電させる'], steps: [
      [22, ['導電', 'Conduction', '導電'], ['電會再跳到旁邊的敵人', 'The current jumps on to another enemy', '電気が隣の敵へさらに跳ねる']],
      [23, ['磁力線圈', 'Magnet Coil', '磁力コイル'], ['把附近的敵人吸過來', 'Pulls nearby enemies towards it', '近くの敵を引き寄せる']],
      [24, ['超載', 'Overload', '過負荷'], ['結束時電爆一大圈，敵人被電暈', 'It blows up at the end and stuns enemies', '最後に大放電し、敵を気絶させる']]] },
  ],
  bomb: [
    { skill: 'grenade', art: 'grenade', base: 1.02, step: 0.93, name: ['榴彈', 'Grenade', 'グレネード'], text: ['拋向一群敵人，落地爆炸', 'Lobbed at a crowd and explodes on landing', '敵の群れに投げ、着地で爆発する'], steps: [
      ['cluster', ['集束彈', 'Cluster Bomb', '集束弾'], ['爆炸後散出 4 顆小炸彈', 'Scatters 4 bomblets when it explodes', '爆発すると4つの子爆弾が飛び散る']],
      ['bombM', ['燃燒彈', 'Fire Bomb', '焼夷弾'], ['爆炸的地面會燒 3 秒', 'The ground burns for 3 seconds', '爆発した地面が3秒間燃える']],
      [25, ['超級炸彈', 'Super Bomb', 'スーパー爆弾'], ['每第 4 次，丟出超大炸彈，炸暈整群敵人', 'Every 4th throw is a super bomb that stuns the crowd', '4回ごとに超大型爆弾を投げ、群れを気絶させる']]] },
    { skill: 'windupbomb', free: true, art: 26, like: 'mine', cd: 4.6, dmg: 26, base: 0.563, step: 0.893, ups: { dmg: 0.2, cdr: 0.05, count: 1 }, name: ['發條炸彈', 'Wind-up Bomb', 'ゼンマイ爆弾'], text: ['放出 3 個發條炸彈，自己走向敵人爆炸', '3 bombs march to enemies and explode', '3体の爆弾が敵へ歩いて爆発する'], steps: [
      [27, ['連環爆', 'Double Blast', '連続爆発'], ['每個炸彈會爆兩次', 'Each bomb explodes twice', '爆弾が1体につき2回爆発する']],
      [28, ['小發條', 'Mini Bombs', '小ゼンマイ'], ['爆開後跳出 2 個小發條，繼續找敵人', '2 mini bombs hop out and hunt on', '爆発から小さな爆弾が2体飛び出し、敵を追う']],
      [29, ['發條王', 'Wind-up King', 'ゼンマイ王'], ['每第 3 次，巨大的發條王走進怪堆爆炸', 'Every 3rd cast a giant bomb marches into the crowd', '3回ごとに巨大なゼンマイ王が群れで爆発する']]] },
    { skill: 'drillbomb', free: true, art: 30, like: 'cluster', cd: 4.4, dmg: 24, base: 0.614, step: 0.958, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['鑽地彈', 'Drill Bomb', 'ドリル爆弾'], text: ['鑽頭貼地衝過敵人，最後爆炸', 'A drill tears through enemies, then explodes', 'ドリルが敵を突き抜け、最後に爆発する'], steps: [
      [31, ['碎石', 'Rock Burst', '岩砕き'], ['一路掀起碎石，打到兩旁的敵人', 'Throws up rocks that hit both sides', '通り道に岩が噴き上がり、両側の敵に当たる']],
      [32, ['三連鑽', 'Triple Drill', '三連ドリル'], ['一次射出 3 個鑽頭', 'Fires 3 drills at once', '一度に3つのドリルを放つ']],
      [33, ['巨鑽破土', 'Titan Drill', '巨大ドリル'], ['每第 3 次，巨大鑽頭從怪堆腳下衝出來', 'Every 3rd cast a titan drill bursts up under a crowd', '3回ごとに巨大ドリルが群れの足元から突き出る']]] },
  ],
  wing: [
    { skill: 'drone', art: 'drone', base: 1.08, step: 1.02, name: ['浮游砲', 'Gun Drone', '浮遊砲'], text: ['一架浮游砲跟著你，自動射擊敵人', 'A drone follows you and shoots enemies', '浮遊砲がついてきて、自動で敵を撃つ'], steps: [
      ['formation', ['編隊', 'Formation', '編隊'], ['浮游砲變成 2 架', 'You get 2 drones', '浮遊砲が2機になる']],
      ['droneM', ['光束砲', 'Beam Cannon', 'ビーム砲'], ['每第 5 發改成貫穿光束', 'Every 5th shot is a piercing beam', '5発ごとに貫通ビームを撃つ']],
      ['hive', ['蜂群', 'Bee Swarm', '蜂の群れ'], ['每 6 秒放出 6 架小蜂機，撞向敵人爆炸', 'Every 6 seconds 6 bee drones dive and explode', '6秒ごとに6機の蜂型機が突っ込み爆発する']]] },
    { skill: 'sawdrone', free: true, art: 34, like: 'droneM', cd: 7, dmg: 16, base: 0.542, step: 1.1, ups: { dmg: 0.2, cdr: 0.05, dur: 0.5 }, name: ['鋸輪機', 'Saw Drone', '丸鋸ドローン'], text: ['放出鋸輪，追著敵人切 4 秒', 'A saw chases and cuts enemies for 4 seconds', '丸鋸が4秒間敵を追って切り続ける'], steps: [
      [35, ['火花', 'Hot Sparks', '火花'], ['切到敵人時噴出火花，燙傷旁邊的敵人', 'Each cut sprays sparks on enemies nearby', '切るたびに火花が散り、周りの敵を焼く']],
      [36, ['雙鋸', 'Twin Saws', '双鋸'], ['一次放出 2 個鋸輪', 'Releases 2 saws at once', '一度に2つの丸鋸を放つ']],
      [37, ['巨鋸', 'Giant Saw', '巨大丸鋸'], ['每第 2 次，巨大的鋸輪輾過戰場', 'Every 2nd cast a giant saw rolls across the field', '2回ごとに巨大な丸鋸が戦場を転がる']]] },
    { skill: 'bomberplane', free: true, art: 'carpet', like: 'hive', cd: 6, dmg: 22, base: 0.542, step: 1.15, ups: { dmg: 0.2, cdr: 0.05, area: 0.1 }, name: ['轟炸機', 'Bomber', '爆撃機'], text: ['轟炸機飛過怪堆，沿路丟下 7 顆炸彈', 'A plane flies over the crowd and drops 7 bombs', '爆撃機が群れの上を飛び、7発の爆弾を落とす'], steps: [
      [38, ['雙機交叉', 'Cross Raid', '交差爆撃'], ['另一架從對面飛來一起轟炸', 'A second plane bombs from the other side', '反対側からもう1機が爆撃する']],
      [39, ['機槍掃射', 'Strafing Run', '機銃掃射'], ['飛機一邊飛，一邊用機槍掃射', 'Planes also fire machine guns as they fly', '飛びながら機銃でも撃つ']],
      [40, ['空中堡壘', 'Sky Fortress', '空中要塞'], ['每第 3 次，飛船停在怪堆上空，連續轟炸 4 秒', 'Every 3rd cast an airship bombs the crowd for 4 seconds', '3回ごとに飛行船が現れ、4秒間爆撃を続ける']]] },
  ],
};

// ---- 共用 ----
const egBoom = (x, y, r, v, id, o = {}) => { swRing(x, y, r, v, id, o.stun ? e => stunEnemy(e, o.stun) : undefined); art(o.zap ? 'zapboom' : 'blast', x, y - 8, r * 2.25, o.long || 0.4); if (growReady(o.zap ? 'egZap' : 'egBang', 0.09)) SFX.play(o.zap ? 'thunder' : r > 110 ? 'riftboom' : 'blast'); };
// 一道貫穿光束：線上的敵人全打到。
const egBeam = (x, y, ang, len, w, v, id) => { const c = Math.cos(ang), s = Math.sin(ang); for (const e of [...G.enemies]) if (!e.dead && !e.under && nearLine(e, x, y + 20, x + c * len, y + 20 + s * len) <= w + e.r) growHit(e, v, id); growList('egbeams').push({ x, y, ang, len, w, t: 0, dur: 0.24 }); SFX.play('laser'); };
const egCast = (id, e, snd) => { const s = G.skills[id]; SFX.play(snd); s.cd = cooldown(id); faceTo(e); return s.k = (s.k || 0) + 1; };
// 架在怪堆旁、離主角有一點距離的位置，塔才不會被主角擋住。
const egSpot = c => { const P = G.P, d = farOf(c, P.x, P.y), a = Math.atan2(c.y - P.y, c.x - P.x), k = Math.max(d, 78); return { x: P.x + Math.cos(a) * k, y: P.y + Math.sin(a) * k }; };

// ---- 砲塔流 ----
const bulletBeforeGrow = enBullet;
enBullet = function (x, y, ang, o) {
  if (!G.grow || !(o.turret === 'mg' || o.drone)) return bulletBeforeGrow(x, y, ang, o);
  const s = G.skills[o.id]; if (!s) return; const n = s.shotN = (s.shotN || 0) + 1, v = BASE_DMG[o.id];
  if (o.drone) { if (grown('drone', 2) && n % 5 === 0) egBeam(x, y, ang, 420, 20, v * 2.4 * (1 + swUp('wing', 'egLance')), 'drone'); else bulletBeforeGrow(x, y, ang, grown('drone', 1) ? { ...o, dmg: o.dmg * (1 + swUp('wing', 'egWing')) } : o); return; }
  const first = nearestTo(x, y + 22, 380), shell = grown('mgturret', 2) && n % 4 === 0 && first;
  if (shell) { const R = 58 * G.st.area * (1 + swUp('turret', 'egShell')); growToss('ironbomb', x, y, first.x, first.y, 0.3, { id: 'mgturret', size: 34, high: 34, land: (X, Y) => egBoom(X, Y, R, v * 2, 'mgturret') }); }
  else bulletBeforeGrow(x, y, ang, o);
  if (grown('mgturret', 1)) { const e = nearestTo(x, y + 22, 340, new Set([first])); if (e) bulletBeforeGrow(x, y, Math.atan2(e.y - 14 - y, e.x - x), { ...o, hit: new Set(), dmg: o.dmg * 0.8 * (1 + swUp('turret', 'egTwin')) }); }
};
function tickRails(dt) {
  const s = G.skills.mgturret, P = G.P; if (!s) return;
  if (justCast('mgturret') && (s.k = (s.k || 0) + 1) % 2 === 0 && grown('mgturret', 3)) { const e = nearest(420) || P, mg = [...G.enturrets].reverse().find(t => t.kind === 'mg'), a = mg ? Math.atan2(P.y - mg.y, P.x - mg.x) : Math.atan2(e.y - P.y, e.x - P.x) + Math.PI; growList('rails').push({ x: P.x + Math.cos(a) * 84, y: P.y + Math.sin(a) * 56, ang: Math.atan2(e.y - P.y, e.x - P.x), t: 0, dur: 6, shot: 0.6 }); SFX.play('deploy'); }
  swLive(treeState(), 'rails', dt, r => { const e = nearestTo(r.x, r.y, 520); if (e && r.shot > 0.15) r.ang = Math.atan2(e.y - r.y, e.x - r.x); if (e && swEvery(r, 'shot', 1.2, dt)) { r.at = G.t; egBeam(r.x + Math.cos(r.ang) * 40, r.y - 34 + Math.sin(r.ang) * 40, r.ang, 560, 28, BASE_DMG.mgturret * 6 * (1 + swUp('turret', 'egRail')), 'mgturret'); shake(3); } });
}
function castFlameTower() {
  const c = thickest(300, 110) || nearest(300); if (!c) return; const s = G.skills.flametower; egCast('flametower', c, 'deploy');
  growList('ftowers').push({ ...egSpot(c), ang: Math.random() * TAU, t: 0, dur: 5 + (s.b.dur || 0), tick: 0.3, melt: 0.6 });
}
const egJets = f => grown('flametower', 1) ? [0, Math.PI] : [0];
const egJetLen = () => 140 * G.st.area;
function tickFlameTowers(dt) {
  const v = BASE_DMG.flametower; if (!G.skills.flametower) return;
  swLive(treeState(), 'ftowers', dt, f => {
    if (f.t < 0.25) return; f.ang += 2.3 * dt; const L = egJetLen();
    if (swEvery(f, 'tick', 0.2, dt)) for (const [i, d] of egJets(f).entries()) { const c = Math.cos(f.ang + d), q = Math.sin(f.ang + d); for (const e of [...G.enemies]) if (!e.dead && !e.under && nearLine(e, f.x, f.y, f.x + c * L, f.y + q * L) <= 26 + e.r) growHit(e, v * (i ? 0.8 * (1 + swUp('turret', 'egBack')) : 1), 'flametower'); }
    if (growReady('egFire', 0.5)) SFX.play('fire');
    if (grown('flametower', 2) && swEvery(f, 'melt', 0.45, dt)) for (const d of egJets(f)) addFire('flametower', f.x + Math.cos(f.ang + d) * L * 0.72, f.y + Math.sin(f.ang + d) * L * 0.72, 40, v * 0.5, 1.6 + swUp('turret', 'egMelt'));
    if (f.t >= f.dur && grown('flametower', 3)) { const { x, y } = f, R = 135 * G.st.area * (1 + swUp('turret', 'egErupt')); egBoom(x, y, R, v * 6, 'flametower', { long: 0.5 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; later(0.1 + i * 0.05, () => egBoom(x + Math.cos(a) * R * 0.75, y + Math.sin(a) * R * 0.62, 56, v * 1.2, 'flametower')); } shake(6); }
  });
}
function castTesla() {
  const c = thickest(300, 120) || nearest(300); if (!c) return; const s = G.skills.teslacoil; egCast('teslacoil', c, 'deploy');
  growList('coils').push({ ...egSpot(c), t: 0, dur: 5 + (s.b.dur || 0), tick: 0.3, pull: 0.4 });
}
const egArc = (x, y, X, Y) => { const L = growList('egarcs'); if (L.length < 26) L.push({ x, y, ang: Math.atan2(Y - y, X - x), len: Math.hypot(X - x, Y - y), t: 0, dur: 0.3 }); };
function tickCoils(dt) {
  const T = treeState(), v = BASE_DMG.teslacoil; if (!G.skills.teslacoil) return; for (const a of T.egarcs || []) a.t += dt; if (T.egarcs) T.egarcs = T.egarcs.filter(a => a.t < a.dur);
  swLive(T, 'coils', dt, c => {
    if (swEvery(c, 'tick', 0.55, dt)) { const seen = new Set(); let any = false; for (let i = 0; i < 4; i++) { const near = G.enemies.filter(o => !o.dead && !o.under && !seen.has(o) && farOf(o, c.x, c.y) < 185 * G.st.area), wide = near.filter(o => farOf(o, c.x, c.y) > 60), from0 = wide.length ? wide : near, e = from0[Math.floor(Math.random() * from0.length)]; if (!e) break; seen.add(e); any = true; egArc(c.x, c.y - 84, e.x, e.y - 14); growHit(e, v, 'teslacoil'); let from = e; if (grown('teslacoil', 1)) for (let j = 0, n = 1 + swUp('turret', 'egHop'); j < n; j++) { const o = nearestTo(from.x, from.y, 130, seen); if (!o) break; seen.add(o); egArc(from.x, from.y - 14, o.x, o.y - 14); growHit(o, v * 0.7, 'teslacoil'); from = o; } } if (any && growReady('egArcSnd', 0.3)) SFX.play('chainzap'); }
    if (grown('teslacoil', 2) && swEvery(c, 'pull', 0.35, dt)) for (const e of G.enemies) { const d = farOf(e, c.x, c.y); if (!e.dead && !e.under && d < 205 * G.st.area * (1 + swUp('turret', 'egPull')) && d > 44) pullTo(e, c.x, c.y, 0.28); }
    if (c.t >= c.dur && grown('teslacoil', 3)) { egBoom(c.x, c.y, 150 * G.st.area, v * 4 * (1 + swUp('turret', 'egOver')), 'teslacoil', { zap: true, stun: 1, long: 0.5 }); shake(6); }
  });
}

// ---- 炸彈流 ----
const grenadeBeforeGrow = enGrenadeBoom;
enGrenadeBoom = function (x, y, mult) {
  grenadeBeforeGrow(x, y, mult); const s = G.skills.grenade; if (!G.grow || !s) return; const v = BASE_DMG.grenade, R = EN_GRENADE_R * swArea('grenade');
  art('blast', x, y - 8, R * 2.2, 0.4);
  if (grown('grenade', 1)) for (let i = 0, n = 4 + swUp('bomb', 'egFrag'), a0 = Math.random() * TAU; i < n; i++) { const a = a0 + i / n * TAU; growToss('ironbomb', x, y, x + Math.cos(a) * R * 1.15, y + Math.sin(a) * R * 0.95, 0.34, { id: 'grenade', size: 28, high: 40, land: (X, Y) => egBoom(X, Y, R * 0.55, v * 0.4, 'grenade') }); }
  if (grown('grenade', 2)) addFire('grenade', x, y, R * 0.85, v * 0.14, 3 + swUp('bomb', 'egBurn'));
};
function tickGrenade() {
  const s = G.skills.grenade, P = G.P; if (!s || !justCast('grenade') || (s.k = (s.k || 0) + 1) % 4 || !grown('grenade', 3)) return;
  const c = thickest(360, 140) || nearest(360); if (!c) return;
  growToss('superbomb', P.x, P.y - 20, c.x, c.y, 0.7, { id: 'grenade', size: 96, high: 130, still: true, land: (x, y) => { egBoom(x, y, 150 * G.st.area * (1 + swUp('bomb', 'egHuge')), BASE_DMG.grenade * 3.2, 'grenade', { stun: 0.9, long: 0.55 }); shake(8); } });
}
// 自己走向敵人、碰到就炸的小東西。kind：walk 發條、kid 小發條、king 發條王、bee 蜂機。
const addSeeker = (id, kind, x, y, o) => { const L = growList('seekers'); if (L.length < 34) L.push({ id, kind, x, y, t: 0, dur: 5, sp: 150, face: 1, ...o }); };
function castWindup() {
  const P = G.P, e = nearest(380), s = G.skills.windupbomb; if (!e) return; const k = egCast('windupbomb', e, 'deploy'), v = BASE_DMG.windupbomb, n = 3 + (s.b.count || 0), a0 = Math.atan2(e.y - P.y, e.x - P.x);
  const kid = (x, y) => { for (let i = 0, m = 2 + swUp('bomb', 'egKid'); i < m; i++) { const a = Math.random() * TAU; addSeeker('windupbomb', 'kid', x + Math.cos(a) * 26, y + Math.sin(a) * 20, { sp: 190, wait: 0.35, boom: (X, Y) => egBoom(X, Y, 44 * G.st.area, v * 0.45, 'windupbomb') }); } };
  const boom = (x, y) => { const R = 62 * G.st.area; egBoom(x, y, R, v, 'windupbomb'); if (grown('windupbomb', 1)) later(0.28, () => egBoom(x, y, R * 1.2, v * 0.6 * (1 + swUp('bomb', 'egAgain')), 'windupbomb')); if (grown('windupbomb', 2)) kid(x, y); };
  for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.7; addSeeker('windupbomb', 'walk', P.x + Math.cos(a) * 34, P.y + Math.sin(a) * 28, { ang: a, wait: 0.35 + i * 0.12, boom }); }
  if (grown('windupbomb', 3) && k % 3 === 0) addSeeker('windupbomb', 'king', P.x + Math.cos(a0) * 50, P.y + Math.sin(a0) * 40, { ang: a0, sp: 95, dur: 2.2, wait: 0.3, big: true, boom: (x, y) => { egBoom(x, y, 155 * G.st.area, v * 3.6 * (1 + swUp('bomb', 'egBoss')), 'windupbomb', { stun: 0.8, long: 0.55 }); shake(8); } });
}
function tickSeekers(dt) {
  const L = growList('seekers'); if (!L.length) return; const taken = new Set();
  for (const b of [...L]) {
    if (!G.skills[b.id]) { b.gone = true; continue; } b.t += dt; if (b.t < (b.wait || 0)) continue;
    let e = b.big ? thickest(340, 120) : b.to; if (!b.big && (!e || e.dead || e.under)) { const free = G.enemies.filter(o => !o.dead && !o.under && !taken.has(o) && farOf(o, b.x, b.y) < 330), far = b.t < 1.5 ? free.filter(o => farOf(o, G.P.x, G.P.y) > 105) : []; e = far.length ? far[Math.floor(Math.random() * far.length)] : nearestTo(b.x, b.y, 460, taken) || nearestTo(b.x, b.y, 460); b.to = e; } if (e) taken.add(e);
    if (e) { const a = Math.atan2(e.y - b.y, e.x - b.x), d = farOf(e, b.x, b.y), go = Math.min(d, b.sp * dt); b.ang = a; if (Math.abs(Math.cos(a)) > 0.2) b.face = Math.cos(a) < 0 ? -1 : 1; b.x += Math.cos(a) * go; b.y += Math.sin(a) * go; }
    if (e && !b.big && farOf(e, b.x, b.y) <= 16 + e.r || b.t >= b.dur) { b.gone = true; b.boom(b.x, b.y); }
  }
  treeState().seekers = treeState().seekers.filter(b => !b.gone);
}
function castDrill() {
  const P = G.P, e = thickest(340, 90) || nearest(340); if (!e) return; const k = egCast('drillbomb', e, 'lob'), v = BASE_DMG.drillbomb, a = Math.atan2(e.y - P.y, e.x - P.x), n = grown('drillbomb', 2) ? 3 + swUp('bomb', 'egFan') : 1;
  for (let i = 0; i < n; i++) growList('drills').push({ x: P.x, y: P.y, ang: a + (i - (n - 1) / 2) * 0.42, k: i === (n - 1) >> 1 ? 1 : 0.65, t: 0, dur: 1.05, hit: new Set(), rock: 0.12 });
  if (grown('drillbomb', 3) && k % 3 === 0) later(0.5, () => { const c = thickest(340, 140) || nearest(340); if (!c) return; const { x, y } = egSpot(c), R = 135 * swArea('drillbomb') * (1 + swUp('bomb', 'egCore')); growList('titandrills').push({ x, y, t: 0, dur: 0.95 }); swRing(x, y, R, v * 3.4, 'drillbomb', o => stunEnemy(o, 0.8)); for (let i = 0; i < 5; i++) { const q = i / 5 * TAU + 0.3; art('rocks', x + Math.cos(q) * R * 0.6, y + 14 + Math.sin(q) * R * 0.45, 120, 0.5, { stand: true }); } SFX.play('quake'); shake(8); });
}
function tickDrills(dt) {
  const T = treeState(), v = BASE_DMG.drillbomb; if (!G.skills.drillbomb) return; const R = 34 * swArea('drillbomb');
  for (const b of T.titandrills || []) b.t += dt; if (T.titandrills) T.titandrills = T.titandrills.filter(b => b.t < b.dur);
  swLive(T, 'drills', dt, d => {
    const c = Math.cos(d.ang), s = Math.sin(d.ang); d.x += c * 370 * dt; d.y += s * 370 * dt;
    for (const e of [...G.enemies]) if (!e.dead && !e.under && !d.hit.has(e) && farOf(e, d.x, d.y) <= R + e.r) { d.hit.add(e); growHit(e, v * d.k, 'drillbomb'); }
    if (grown('drillbomb', 1) && swEvery(d, 'rock', 0.17, dt)) for (const q of [-1, 1]) { const x = d.x - s * q * 46, y = d.y + c * q * 46; swRing(x, y, 32 * G.st.area, v * 0.4 * d.k * (1 + swUp('bomb', 'egStone')), 'drillbomb'); art('rocks', x, y + 12, 82, 0.4, { stand: true }); }
    if (d.t >= d.dur) egBoom(d.x, d.y, 70 * swArea('drillbomb'), v * d.k, 'drillbomb');
  });
}

// ---- 無人機流 ----
const dronesBeforeGrow = enDroneCount;
enDroneCount = function () { const s = G.skills.drone; return G.grow ? s ? 1 + (s.b.count || 0) + (grown('drone', 1) ? 1 : 0) : 0 : dronesBeforeGrow(); };
function tickHive() {
  const s = G.skills.drone, P = G.P; if (!s) return;
  if (!grown('drone', 3) || !nearest(330) || !growReady('hive', 6)) return; const v = BASE_DMG.drone;
  for (let i = 0, n = 6 + swUp('wing', 'egBee'); i < n; i++) { const a = i / n * TAU; addSeeker('drone', 'bee', P.x + Math.cos(a) * 54, P.y - 20 + Math.sin(a) * 40, { ang: a, sp: 330, wait: 0.25 + i * 0.09, boom: (x, y) => egBoom(x, y, 46 * G.st.area, v * 1.6, 'drone') }); } SFX.play('deploy');
}
function castSaw() {
  const P = G.P, e = nearest(330), s = G.skills.sawdrone; if (!e) return; const k = egCast('sawdrone', e, 'whirl'), a = Math.atan2(e.y - P.y, e.x - P.x);
  for (const d of grown('sawdrone', 2) ? [0, Math.PI] : [0]) growList('saws').push({ x: P.x, y: P.y, ang: a + d, t: 0, dur: 4 + (s.b.dur || 0) + swUp('wing', 'egSaw'), hit: new Map() });
  if (grown('sawdrone', 3) && k % 2 === 0) { addRunner('saw', 'sawdrone', P.x - Math.cos(a) * 120, P.y - Math.sin(a) * 120, a, { v: BASE_DMG.sawdrone * 4.5 * (1 + swUp('wing', 'egGiant')), sp: 380, dur: 1.35, r: 82, push: 30, size: 190 }); SFX.play('quake'); shake(4); }
}
function tickSaws(dt) {
  const v = BASE_DMG.sawdrone; if (!G.skills.sawdrone) return;
  swLive(treeState(), 'saws', dt, w => bzChase(w, dt, 250, 34, 0.35, e => { growHit(e, v, 'sawdrone'); if (grown('sawdrone', 1) && swEveryAt(w, 0.12)) { const { x, y } = e; swRing(x, y, 58 * G.st.area, v * 0.4 * (1 + swUp('wing', 'egSpark')), 'sawdrone'); art('sparks', x, y - 12, 96, 0.28); addParts(x, y - 10, 6, '#ffd860', 260, 0.3, 4); } }));
}
const swEveryAt = (o, sec) => { if (G.t - (o.lastAt ?? -9) < sec) return false; o.lastAt = G.t; return true; };
function castBomber() {
  const c = thickest(330, 130) || nearest(330); if (!c) return; const P = G.P, k = egCast('bomberplane', c, 'lob'), dir = c.x < P.x ? -1 : 1;
  const plane = (d, m, wait, slope) => growList('planes').push({ cx: c.x, cy: c.y, d, m, slope, t: -wait, dur: 1.35, n: 0, gun: 0.1, x: 0, y: 0 });
  plane(dir, 1, 0, 0.12); if (grown('bomberplane', 1)) plane(-dir, 0.75 * (1 + swUp('wing', 'egCross')), 0.35, 0.42);
  if (grown('bomberplane', 3) && k % 3 === 0) later(0.6, () => { const c = thickest(330, 150) || nearest(330); if (c) { growList('forts').push({ x: c.x, y: c.y, t: 0, dur: 4 + swUp('wing', 'egFort'), drop: 0.5 }); SFX.play('ghostgate'); } });
}
const egDrop = (x, y, X, Y, m) => growToss('airbomb', x, y, X, Y, 0.34, { id: 'bomberplane', size: 46, high: 0, still: true, land: (a, b) => egBoom(a, b, 60 * swArea('bomberplane'), BASE_DMG.bomberplane * m, 'bomberplane') });
function tickPlanes(dt) {
  const v = BASE_DMG.bomberplane; if (!G.skills.bomberplane) return;
  swLive(treeState(), 'planes', dt, p => {
    const k = clamp(p.t / p.dur, 0, 1), off = (k - 0.5) * 760; p.x = p.cx + off * p.d; p.y = p.cy + off * p.slope * p.d; if (p.t < 0) return;
    while (p.n < 7 && k > 0.27 + p.n * 0.066) { egDrop(p.x, p.y - 96, p.x, p.y, p.m); p.n++; }
    if (grown('bomberplane', 2) && swEvery(p, 'gun', 0.11, dt)) { const e = nearestTo(p.x, p.y, 230), a = e ? Math.atan2(e.y - p.y + 60, e.x - p.x) : p.d > 0 ? 0.6 : Math.PI - 0.6; treeShot('g_bullet', p.x + p.d * 24, p.y - 70, a, { id: 'bomberplane', dmg: v * 0.45 * (1 + swUp('wing', 'egStrafe')), left: 300, speed: 760, w: 24, max: 2, size: 40 }); if (growReady('egGun', 0.12)) SFX.play('turret'); }
  });
  swLive(treeState(), 'forts', dt, f => {
    const c = thickest(330, 130); if (c) { const d = farOf(c, f.x, f.y), a = Math.atan2(c.y - f.y, c.x - f.x), go = Math.min(d, 70 * dt); f.x += Math.cos(a) * go; f.y += Math.sin(a) * go; }
    if (f.t > 0.4 && swEvery(f, 'drop', 0.26, dt)) { const near = G.enemies.filter(e => !e.dead && !e.under && farOf(e, f.x, f.y) < 170), e = near[Math.floor(Math.random() * near.length)], x = e ? e.x : f.x + rand(-90, 90), y = e ? e.y : f.y + rand(-60, 60); egDrop(f.x + clamp(x - f.x, -60, 60), f.y - 120, x, y, 0.8); }
  });
}

GROW_HOOK.engineer = {
  before() {},
  after(dt) {
    const S = G.skills;
    if (S.flametower?.cd <= 0) castFlameTower();
    if (S.teslacoil?.cd <= 0) castTesla();
    if (S.windupbomb?.cd <= 0) castWindup();
    if (S.drillbomb?.cd <= 0) castDrill();
    if (S.sawdrone?.cd <= 0) castSaw();
    if (S.bomberplane?.cd <= 0) castBomber();
    tickRails(dt); tickFlameTowers(dt); tickCoils(dt); tickGrenade(); tickSeekers(dt); tickDrills(dt); tickHive(); tickSaws(dt); tickPlanes(dt); tickToss(dt); tickBurns(dt); tickRunners(dt);
    const T = treeState(); for (const b of T.egbeams || []) b.t += dt; if (T.egbeams) T.egbeams = T.egbeams.filter(b => b.t < b.dur);
  },
};
GROW_ART.engineer = {
  sheet: { gunner: [0, 0.784], furnace: [1, 0.845], coil: [2, 0.821], blast: [3, 0.85, .513], zapboom: [4, 0.85, .497], jet: [5, 0.676, .44], walker: [6, 0.867], drill: [7, 0.672, .492], rocks: [8, 0.797], hover: [9, 0.845, .47], bomber: [10, 0.787, .5], airship: [11, 0.872, .485], flames: [12, 0.703], sparks: [13, 0.689, .444] },
  one: { saw: [0, 218, 214], bullet: [1, 218, 66], ironbomb: [2, 160, 218], airbomb: [3, 121, 218], bee: [4, 218, 171], superbomb: [5, 169, 218], egbeam: [6, 218, 31], bolt: [7, 218, 66], railcannon: [8, 218, 149] },
  max: { blast: 350, zapboom: 350 }, upright: ['bee'], hide: ['enturrets', 'endrones'],
  draw(T, P, now) {
    const fade = (o, a = 5, b = 3) => Math.min(1, o.t * a, (o.dur - o.t) * b), loop = (o, n = 10) => Math.floor((now + (o.x || 0)) * n) % 6, tilt = a => Math.atan2(Math.sin(a), Math.abs(Math.cos(a)));
    for (const f of T.groundfires || []) for (let i = 0; i < 3; i++) growCell('flames', Math.floor(now * 10 + i * 2) % 6, f.x + (i - 1) * f.r * 0.62, f.y + 8 + (i % 2) * 12, f.r * 1.5, { stand: true, alpha: fade(f, 6, 3) * 0.85 });
    for (const f of T.ftowers || []) { const al = fade(f, 7, 6), L = egJetLen(); if (f.t > 0.25) for (const d of egJets(f)) { const a = f.ang + d; growCell('jet', Math.floor(now * 14) % 6, f.x + Math.cos(a) * L * 0.56, f.y - 28 + Math.sin(a) * L * 0.56, L * 1.12, { rot: a, flipY: Math.cos(a) < 0, alpha: al }); } growCell('furnace', loop(f, 9), f.x, f.y + 16, 112 * Math.min(1, f.t * 7), { stand: true, alpha: al }); }
    for (const c of T.coils || []) growCell('coil', loop(c, 11), c.x, c.y + 16, 142 * Math.min(1, c.t * 7), { stand: true, alpha: Math.min(1, (c.dur - c.t) * 7) });
    for (const t of G.enturrets) { if (t.gone) continue; const e = Math.min(1, t.t * 5, (t.life - t.t) * 5), hot = t.cd > 0.16, left = Math.cos(t.ang) < 0; growCell('gunner', hot ? 1 + 4 * (Math.floor(now * 8) % 2) : 0, t.x, t.y + 14, (t.kind === 'auto' ? 74 : 92) * e, { stand: true, flip: left }); }
    for (const r of T.rails || []) { const kick = Math.max(0, 1 - (now - (r.at ?? -9)) / 0.2) * 8, left = Math.cos(r.ang) < 0; growOne('railcannon', r.x - Math.cos(r.ang) * kick, r.y - 26 - Math.sin(r.ang) * kick, 142 * Math.min(1, r.t * 6), { rot: left ? Math.PI - tilt(r.ang) * 0.5 : tilt(r.ang) * 0.5, flipY: left, alpha: Math.min(1, (r.dur - r.t) * 6) }); }
    for (const d of T.drills || []) growCell('drill', Math.floor(now * 18) % 6, d.x, d.y - 12, 104, { rot: d.ang, flipY: Math.cos(d.ang) < 0, alpha: Math.min(1, d.t * 12) });
    for (const b of T.titandrills || []) { const up = Math.min(1, b.t / 0.14); growCell('drill', Math.floor(now * 18) % 6, b.x, b.y - 30 + (1 - up) * 90, 200, { rot: -Math.PI / 2, alpha: Math.min(1, b.t * 14, (b.dur - b.t) * 5) }); }
    for (const b of T.seekers || []) if (b.kind === 'bee') growOne('bee', b.x, b.y - 24 + Math.sin(now * 12 + b.sp + b.wait * 20) * 3, 46, { rot: b.ang, flipY: Math.cos(b.ang) < 0, alpha: Math.min(1, b.t * 8) }); else { const big = b.kind === 'king'; growCell('walker', Math.floor(now * (big ? 8 : 12) + b.x * 0) % 6, b.x, b.y + (big ? 26 : 12), (big ? 190 : b.kind === 'kid' ? 56 : 92) * Math.min(1, b.t * 6), { stand: true, flip: b.face < 0 }); }
    for (const w of T.saws || []) growOne('saw', w.x, w.y - 14, 78, { rot: now * 18, alpha: fade(w, 8, 6) });
    for (const k of T.runners || []) growOne('saw', k.x, k.y - 24, k.size, { rot: now * 12 * (Math.cos(k.ang) < 0 ? -1 : 1), alpha: fade(k, 8, 5) });
    G.endrones.forEach(d => { const left = Math.cos(d.ang) < 0; growCell('hover', Math.floor(now * 10) % 6, d.x, d.y - 6 + Math.sin(now * 5 + d.x * 0.01) * 2, 104, { rot: left ? -tilt(d.ang) * 0.6 : tilt(d.ang) * 0.6, flip: left }); });
    for (const b of T.egbeams || []) growBar('egbeam', b.x, b.y, b.ang, b.len, b.w * 2.1 * (1 - b.t / b.dur * 0.6), (b.dur - b.t) * 9);
    for (const a of T.egarcs || []) growBar('bolt', a.x, a.y, a.ang, a.len, 58, (a.dur - a.t) * 8);
    drawToss(T);
    for (const p of T.planes || []) if (p.t > 0) growCell('bomber', Math.floor(now * 16) % 6, p.x, p.y - 118, 168, { flip: p.d < 0, rot: p.slope * 0.5, alpha: fade(p, 9, 7) });
    for (const f of T.forts || []) growCell('airship', Math.floor(now * 9) % 6, f.x, f.y - 168 - Math.max(0, 1 - f.t * 2.5) * 90 + Math.sin(now * 2) * 4, 250, { alpha: fade(f, 4, 3) });
  },
};
