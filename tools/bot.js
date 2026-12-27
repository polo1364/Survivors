// 平衡測試用的機器人：自動走位、自動選卡，把一整場跑完並記錄過程。只在測試時由瀏覽器主控台載入，遊戲本身不會用到。
// 用法（在遊戲頁面的主控台）：
//   eval(await (await fetch('tools/bot.js', { cache: 'reload' })).text());
//   BOT.batch([{ name: '新角色', profile: 'fresh', runs: 3 }]);   // 跑完後結果在 BOT.results
(() => {
  const PROFILES = {
    // 剛開新遊戲：什麼都沒有。
    fresh: s => s,
    // 稍微養成過：基礎 Lv 6、職業 Lv 10，屬性與天賦照平常會點的方式點，鐵匠強化各買一兩級。
    mid: s => {
      s.baseLv = 6; s.jobLv = 10;
      s.alloc = { strength: 6, constitution: 6, agility: 4, intelligence: 0, luck: 2, spirit: 2 };
      s.talents = { whirl: { mastery: 5, support: 1, specA: 2 }, wave: {}, wall: { mastery: 2 } };
      s.perm = { attack: 2, hp: 2, speed: 1, pickup: 1, fortune: 0, reroll: 0 };
      return s;
    },
    // 第 2 關的建議程度：基礎 Lv 12、職業 Lv 20，身上有幾件第 1 階裝備（用屬性點代替）。
    s2: s => {
      s.baseLv = 12; s.jobLv = 20; s.cleared = true;
      s.alloc = { strength: 10, constitution: 9, agility: 6, intelligence: 0, luck: 3, spirit: 3 };
      s.talents = { whirl: { mastery: 5, support: 3, specA: 5, expand: 3, aid: 2 }, wave: {}, wall: { mastery: 2 } };
      s.perm = { attack: 3, hp: 3, speed: 2, pickup: 2, fortune: 1, reroll: 1 };
      return s;
    },
    // 第 2 關的建議程度再加上一身第 1 階裝備（每個部位一件，至少優良），裝備分數大約落在建議的 80 上下。
    s2g: s => { PROFILES.s2(s); gearUp(s, 1); return s; },
    // 同上，但裝備至少精良、而且基礎 Lv 16（第 2 關建議等級的上限）。
    s2top: s => { PROFILES.s2(s); s.baseLv = 16; s.alloc.strength = 13; s.alloc.constitution = 11; gearUp(s, 2); return s; },
    // 第 3 關的建議程度：基礎 Lv 20、職業 Lv 30，一身第 2 階裝備（至少優良）。
    s3g: s => {
      s.baseLv = 20; s.jobLv = 30; s.cleared = true; s.cleared2 = true;
      s.alloc = { strength: 14, constitution: 12, agility: 8, intelligence: 0, luck: 4, spirit: 4 };
      s.talents = { whirl: { mastery: 5, support: 3, specA: 5, expand: 3, aid: 3, enhance: 1, psv: 2 }, wave: {}, wall: { mastery: 5, support: 1, specA: 2 } };
      s.perm = { attack: 4, hp: 4, speed: 3, pickup: 2, fortune: 2, reroll: 2 };
      gearUp(s, 1, 2); return s;
    },
    // 同上，但基礎 Lv 24、裝備至少精良。
    s3top: s => { PROFILES.s3g(s); s.bag = []; s.equipped = {}; s.baseLv = 24; s.alloc.strength = 17; s.alloc.constitution = 14; gearUp(s, 2, 2); return s; },
    // 第 4 關的建議程度：基礎 Lv 28、職業 Lv 38，一身第 3 階裝備（至少優良）。
    s4g: s => {
      s.baseLv = 28; s.jobLv = 38; s.cleared = s.cleared2 = s.cleared3 = true;
      s.alloc = { strength: 18, constitution: 15, agility: 10, intelligence: 0, luck: 5, spirit: 5 };
      s.talents = { whirl: { mastery: 5, support: 3, specA: 5, expand: 3, aid: 3, enhance: 2, psv: 3, haste: 3 }, wave: {}, wall: { mastery: 5, support: 2, specA: 4 } };
      s.perm = { attack: 5, hp: 5, speed: 3, pickup: 3, fortune: 2, reroll: 2 };
      gearUp(s, 1, 3); return s;
    },
    s4top: s => { PROFILES.s4g(s); s.bag = []; s.equipped = {}; s.baseLv = 32; s.alloc.strength = 20; s.alloc.constitution = 17; gearUp(s, 2, 3); return s; },
    // 第 5 關的建議程度：基礎 Lv 36、職業 Lv 45，一身第 4 階裝備（至少優良）。
    s5g: s => {
      s.baseLv = 36; s.jobLv = 45; s.cleared = s.cleared2 = s.cleared3 = s.cleared4 = true;
      s.alloc = { strength: 22, constitution: 18, agility: 12, intelligence: 0, luck: 6, spirit: 6 };
      s.talents = { whirl: { mastery: 5, support: 3, specA: 5, expand: 3, aid: 3, enhance: 3, psv: 3, haste: 3, bmastery: 3 }, wave: {}, wall: { mastery: 5, support: 3, specA: 5, psv: 1 } };
      s.perm = { attack: 5, hp: 5, speed: 4, pickup: 3, fortune: 3, reroll: 3 };
      gearUp(s, 1, 4); return s;
    },
    s5top: s => { PROFILES.s5g(s); s.bag = []; s.equipped = {}; s.baseLv = 41; s.alloc.strength = 25; s.alloc.constitution = 20; gearUp(s, 2, 4); return s; },
    // 第 6 關的建議程度：基礎 Lv 45、職業 Lv 50，一身第 5 階裝備（至少優良）。
    s6g: s => {
      PROFILES.s5g(s); s.bag = []; s.equipped = {}; s.baseLv = 45; s.jobLv = 50; s.cleared5 = true;
      s.alloc = { strength: 27, constitution: 22, agility: 14, intelligence: 0, luck: 8, spirit: 8 };
      gearUp(s, 1, 5); return s;
    },
    s6top: s => { PROFILES.s6g(s); s.bag = []; s.equipped = {}; s.baseLv = 50; s.alloc.strength = 30; s.alloc.constitution = 25; gearUp(s, 2, 5); return s; },
    s6j2: s => { PROFILES.s6g(s); s.job2 = true; return s; },   // 只有二轉的對照組
    // 三轉後的破軍劍客：職業 Lv 60，破軍劍客天賦投 10 點。用來和 s6g 比。
    s6s: s => {
      PROFILES.s6g(s); s.job2 = true; s.job3 = true; s.jobLv = 60;
      s.talents.wave3 = { power: 5, sig: 2 }; s.talents.wall3 = { stat: 3 }; return s;
    },
    // 以下三組是「同樣的角色，再把裝備的卡槽都插上卡」，用來看卡片讓角色強多少。
    // 第 2 關的角色只插第 1 關的卡（剛到第 2 關時手上只會有這些）；最後一組連第 2 關的卡也插。
    s2gc: s => { PROFILES.s2g(s); cardUp(s, STAGE1_CARDS); return s; },
    s2topc: s => { PROFILES.s2top(s); cardUp(s, STAGE1_CARDS.concat(STAGE2_CARDS)); return s; },
    // 第 1 關用：養成得不錯的角色，穿一身第 1 階裝備並插滿第 1 關的卡（刷第 1 關刷很久的樣子）。
    highg: s => { PROFILES.high(s); gearUp(s, 1); return s; },
    highgc: s => { PROFILES.high(s); gearUp(s, 1); cardUp(s, STAGE1_CARDS); return s; },
    // 養成得不錯：基礎 Lv 15、職業 Lv 20，有幾件裝備的程度用屬性點代替。
    high: s => {
      s.baseLv = 15; s.jobLv = 20;
      s.alloc = { strength: 12, constitution: 10, agility: 8, intelligence: 0, luck: 4, spirit: 4 };
      s.talents = { whirl: { mastery: 5, support: 3, specA: 5, expand: 3, aid: 2 }, wave: {}, wall: { mastery: 2 } };   // 含新的輔助節點
      s.perm = { attack: 4, hp: 4, speed: 2, pickup: 2, fortune: 1, reroll: 1 };
      return s;
    },
  };

  // 幫測試角色每個裝備部位各穿一件品階至少 minQ 的裝備（隨機擲出來的，所以每次分數略有不同）。
  // 一轉天賦只有 20 點：設定檔寫超過的，照寫的順序留到 20 點為止。
  function trimTalents(s) {
    let left = 20;
    for (const b of CLASS_DEF[s.cls].branches) { const t = s.talents[b] || {}; for (const k in t) { const v = Math.min(t[k], left); if (v > 0) t[k] = v; else delete t[k]; left -= v; } }
    return s;
  }
  // 讓設定檔符合現在的規則：一轉天賦最多 20 點；職業等級夠了就當作已經轉職（二轉 20 級、三轉 50 級且通關第 4 關），
  // 二轉、三轉的天賦點照固定順序投在旋風這一系（主修），多的投鐵壁那一系的主攻傷害。設定檔自己寫好的就不動。
  const ADV_ORDER = [['power', 5], ['stat', 5], ['tempo', 3], ['psv', 3], ['sig', 3], ['ult', 3], ['aid', 3]];
  function spendAdv(s, tier, pts) {
    const suf = tier === 1 ? '2' : '3';
    const br = CLASS_DEF[s.cls].branches;
    if (br.some(b => Object.keys(s.talents[b + suf] || {}).length)) return;
    const main = s.talents[br[0] + suf] = {}, sub = s.talents[br[2] + suf] = {};
    for (const [k, m] of ADV_ORDER) { const v = Math.min(m, pts); if (v > 0) main[k] = v; pts -= v; }
    if (pts > 0) sub.power = Math.min(5, pts);
  }
  // 把劍士的設定檔換成另一個職業：天賦照同樣的位置搬到那個職業的三個分支（兩個職業的天賦樹是同一副骨架），
  // 武器換成那個職業的起始武器種類，不能拿的盾牌拿掉。
  function toClass(s, cls) {
    if (!cls || cls === 'swordsman' || !CLASS_DEF[cls]) return s;
    const from = CLASS_DEF.swordsman.branches, to = CLASS_DEF[cls].branches;
    for (let i = 0; i < 3; i++) for (const suf of ['', '2', '3']) { s.talents[to[i] + suf] = s.talents[from[i] + suf] || {}; s.talents[from[i] + suf] = {}; }
    s.cls = cls;
    // 法師的傷害看智力：設定檔裡點在力量上的配點改點到智力。
    if ((cls === 'mage' || cls === 'chrono' || cls === 'necro') && s.alloc) { const t = s.alloc.strength || 0; s.alloc.strength = s.alloc.intelligence || 0; s.alloc.intelligence = t; }
    const w = s.bag.find(it => it.uid === s.equipped.weapon); if (w) w.base = CLASS_DEF[cls].starter;
    if (!CLASS_GEAR[cls].shield) { s.bag = s.bag.filter(it => it.uid !== s.equipped.shield); delete s.equipped.shield; }
    return s;
  }
  function realize(s) {
    trimTalents(s);
    starterGear(s);   // 沒有武器的設定檔（新角色）和真的新角色一樣拿到起始鐵劍
    if (s.jobLv >= 20 && s.cleared) s.job2 = true;
    if (s.job2 && s.jobLv >= 50 && s.cleared4) s.job3 = true;
    if (s.job2) spendAdv(s, 1, Math.max(0, Math.min(30, s.jobLv - 20)));
    if (s.job3) spendAdv(s, 2, Math.max(0, Math.min(25, s.jobLv - 50)));
    // 裝備是幾轉的：照那一階的關卡會掉的最高轉數，但不超過這個角色穿得了的。
    for (const it of s.bag) it.rank = RANK_NAME[it.base] ? Math.min(s.job3 ? 3 : s.job2 ? 2 : 1, it.tier >= 5 ? 3 : it.tier >= 3 ? 2 : 1) : 1;
    return s;
  }
  function gearUp(s, minQ, tier) {
    const keep = SAVE; SAVE = s;
    for (const slot of SLOTS) {
      let it = null;
      for (let i = 0; i < 400 && !it; i++) { const c = rollEquip(minQ); if (BASE_BY_ID[c.base].type === slot.type && weaponOk(c)) it = c; }   // 只挑這個職業能用的
      if (!it) continue;
      it.tier = tier || 1; it.uid = s.uid++; s.bag.push(it); s.equipped[slot.id] = it.uid;
    }
    s.gearScore = gearBonus().score;
    SAVE = keep;
  }
  const STAGE1_CARDS = ['mossball', 'flea', 'tick', 'sporecap', 'bloater', 'molter', 'horn_king'];
  const STAGE2_CARDS = ['scale_ant', 'gale_lizard', 'crystal_crab', 'quill_worm', 'shard_bomber', 'burrow_worm', 'flayer'];
  // 把身上每件裝備的卡槽都插滿：只插部位符合的卡，同一張卡全身最多 3 張（超過的沒有效果）。
  function cardUp(s, pool) {
    const used = {}; let n = 0;
    for (const it of s.bag) {
      const fits = pool.filter(c => cardFits(c, it));
      for (let i = 0; it.cards.length < it.slots && i < 12 && fits.length; i++) {
        const c = fits[i % fits.length];
        if ((used[c] || 0) >= 3) continue;
        used[c] = (used[c] || 0) + 1; it.cards.push(c); n++;
      }
    }
    const keep = SAVE; SAVE = s; s.gearScore = gearBonus().score; s.cardCount = n; SAVE = keep;
  }
  // ---- 選卡：新的主攻技能 > 終極技 > 技能升級 > 新被動 > 其他 ----
  function cardScore(c) {
    const P = G.P, low = P.hp < G.st.maxHp * 0.35;
    if (c.type === 'heal') return low ? 90 : 1;
    if (c.type === 'ult') return 100;
    if (c.type === 'evo' || c.type === 'itemevo') return 98;
    if (c.type === 'new') return SKILLS[c.id].role === '主攻' ? 95 : 80;
    if (c.type === 'up') return (c.id === 'basic' ? 55 : 60) + (c.tier || 0) * 4 + (c.gains.some(g => g.key === 'dmg' || g.key === 'targets' || g.key === 'count') ? 6 : 0);
    if (c.type === 'ultup') return 58 + (c.tier || 0) * 4;
    if (c.type === 'pnew') return c.id === 'tough' || c.id === 'sharpen' ? 75 : 62;
    if (c.type === 'pup') return 50 + (c.tier || 0) * 4;
    if (c.type === 'item') return 70;
    if (c.type === 'scroll') return 30;
    return 10;
  }
  function pickCard() {
    let best = 0, bs = -1;
    cards.forEach((c, i) => { const s = cardScore(c); if (s > bs) { bs = s; best = i; } });
    cardLock = 0; chooseCard(best);
  }

  // ---- 走位：遠離靠近的敵人和子彈，沒有威脅時去撿東西 ----
  function steer() {
    const P = G.P;
    let fx = 0, fy = 0, danger = 0;
    // 像一般玩家那樣「貼著打、邊打邊退」：一般敵人只在快碰到時才閃，沒有敵人在攻擊距離內就往最近的那隻靠過去。
    // 生命低於四成時改成拉開距離逃跑。頭目、精英怪、自爆蟲一律保持距離。
    // 遠程職業（遊俠）：不貼上去，和敵人保持一段距離邊退邊射。
    const rg = heroClass() === 'ranger' || heroClass() === 'mage' || heroClass() === 'chrono' || heroClass() === 'necro';   // 遊俠、法師是遠程；劍士、刺客是近戰
    const low = P.hp < G.st.maxHp * 0.4, reachN = low ? 220 : rg ? 115 : 52;
    let near = null, nd = 1e9, big = null, bigD = 1e9;   // big：附近正在追人的頭目，近戰要貼上去才打得到
    for (const e of G.enemies) {
      if (e.dead) continue;
      const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) - e.r;
      const special = e.rank || e.elite || e.def.behavior === 'bomber';
      if (!special && d < nd) { nd = d; near = e; }
      if (e.rank && (!e.state || e.state === 'chase') && d < 900 && d < bigD) { bigD = d; big = e; }
      if (e.under) continue;
      // 大範圍的扇形橫掃（赤潮這類半徑很大的）：往後退是退不出去的，要繞到頭目背後。
      if (e.rank && e.state === 'sweepWind' && e.dir && e.def.moves.sweep.radius > 300) {
        const bx = e.x - e.dir.x * (e.r + 90), by = e.y - e.dir.y * (e.r + 90), ddx = bx - P.x, ddy = by - P.y, dd = Math.hypot(ddx, ddy) || 1;
        // 先往側邊繞開頭目本體，再靠向牠背後。
        const side = (P.x - e.x) * -e.dir.y + (P.y - e.y) * e.dir.x >= 0 ? 1 : -1;
        fx += ddx / dd * 6 + -e.dir.y * side * 2; fy += ddy / dd * 6 + e.dir.x * side * 2; danger += 3;
        continue;
      }
      const reach = e.rank ? (e.state === 'inhale' ? 460 : e.state && e.state !== 'chase' ? 300 : rg ? 190 : 46) : e.elite ? (rg ? 170 : 110) : e.def.behavior === 'bomber' ? 150 : reachN;
      if (d > reach) continue;
      const w = (e.rank ? 5 : e.elite ? 2.5 : 1) * Math.pow(1 - Math.max(0, d) / reach, 2) + (d < 30 ? 1 : 0);
      fx += dx / (d + e.r + 1) * w; fy += dy / (d + e.r + 1) * w; danger += w;
    }
    const range = rg ? 250 : 70 * G.st.area * (1 + G.skills.basic.b.area) - 8;
    if (!low && big && bigD > (rg ? 300 : 62)) { const dx = big.x - P.x, dy = big.y - P.y, d = Math.hypot(dx, dy) || 1; fx += dx / d * 1.6; fy += dy / d * 1.6; }
    else if (!low && near && nd > range) { const dx = near.x - P.x, dy = near.y - P.y, d = Math.hypot(dx, dy) || 1; fx += dx / d * 1.2; fy += dy / d * 1.2; }
    for (const sh of G.shots) {
      const dx = P.x - sh.x, dy = P.y - sh.y, d = Math.hypot(dx, dy);
      if (d > 140) continue;
      // 往子彈飛行方向的垂直方向閃。
      const sp = Math.hypot(sh.vx, sh.vy) || 1, nx = -sh.vy / sp, ny = sh.vx / sp, side = dx * nx + dy * ny >= 0 ? 1 : -1;
      const w = 1.5 * (1 - d / 140);
      fx += nx * side * w; fy += ny * side * w; danger += w * 0.5;
    }
    for (const q of G.quakes) {   // 心跳震波：衝進最近的安全圈，進去了就待在中間
      if (q.done) continue;
      let bz = null, bd = 1e9;
      for (const z of q.zones) { const d = Math.hypot(z.x - P.x, z.y - P.y); if (d < bd) { bd = d; bz = z; } }
      if (bz && bd > q.r * 0.4) { fx += (bz.x - P.x) / bd * 14; fy += (bz.y - P.y) / bd * 14; danger += 5; }
    }
    for (const c of G.cages) {   // 骨籠：往缺口衝
      if (c.out) continue;
      const tx = c.x + Math.cos(c.gapAng) * (c.r + 60), ty = c.y + Math.sin(c.gapAng) * (c.r + 60), dx = tx - P.x, dy = ty - P.y, d = Math.hypot(dx, dy) || 1;
      fx += dx / d * 9; fy += dy / d * 9; danger += 4;
    }
    for (const b of G.beams) for (let i = 0; i < b.pts.length; i++) {   // 骨柱連線：離線遠一點
      const p1 = b.pts[i], p2 = b.pts[(i + 1) % b.pts.length], vx = p2.x - p1.x, vy = p2.y - p1.y;
      const u = Math.max(0, Math.min(1, ((P.x - p1.x) * vx + (P.y - p1.y) * vy) / (vx * vx + vy * vy)));
      const dx = P.x - (p1.x + vx * u), dy = P.y - (p1.y + vy * u), d = Math.hypot(dx, dy);
      if (d < 70) { fx += dx / (d + 1) * 4; fy += dy / (d + 1) * 4; danger += 1.5; }
    }
    for (const pl of G.pools) {   // 毒霧區：別站在裡面
      const dx = P.x - pl.x, dy = P.y - pl.y, d = Math.hypot(dx, dy);
      if (d < pl.r + 30) { fx += dx / (d + 1) * 3; fy += dy / (d + 1) * 3; danger += 1; }
    }
    for (const h of G.hazards) {
      const dx = P.x - h.x, dy = P.y - h.y, d = Math.hypot(dx, dy);
      if (d < h.r + 40) { fx += dx / (d + 1) * 4; fy += dy / (d + 1) * 4; danger += 2; }
    }
    // 靠近地圖邊緣時往中間拉，免得被擠在角落。
    const lim = MAP - 500;
    if (Math.abs(P.x) > lim) fx -= Math.sign(P.x) * (Math.abs(P.x) - lim) / 200;
    if (Math.abs(P.y) > lim) fy -= Math.sign(P.y) * (Math.abs(P.y) - lim) / 200;
    // 威脅不大時去撿東西：寶箱（付得起的）、回復藥、經驗寶石。
    if (danger < 0.6 && (!near || nd > 120 || G.gems.length > 6)) {
      let tx = null, ty = null, bd = 1e9;
      const want = (x, y, bonus) => { const d = Math.hypot(x - P.x, y - P.y) - bonus; if (d < bd) { bd = d; tx = x; ty = y; } };
      for (const c of G.chests) if (c.free || G.gold >= 10 + 5 * G.chestOpens) want(c.x, c.y, 300);
      for (const d of G.drops) if (d.kind !== 'heal' || P.hp < G.st.maxHp * 0.8) want(d.x, d.y, 200);
      for (const l of G.loot) want(l.x, l.y, 250);
      for (const g of G.gems) want(g.x, g.y, 0);
      for (const g of G.golds) want(g.x, g.y, 50);
      if (tx !== null && bd < 260) { const dx = tx - P.x, dy = ty - P.y, d = Math.hypot(dx, dy) || 1; fx += dx / d * 0.8 * (1 - danger); fy += dy / d * 0.8 * (1 - danger); }
    }
    const m = Math.hypot(fx, fy);
    keys.KeyW = keys.KeyS = keys.KeyA = keys.KeyD = false;
    if (m < 0.05) return;
    const ax = fx / m, ay = fy / m;
    if (ax > 0.38) keys.KeyD = true; else if (ax < -0.38) keys.KeyA = true;
    if (ay > 0.38) keys.KeyS = true; else if (ay < -0.38) keys.KeyW = true;
  }

  // ---- 跑一場 ----
  async function runOnce(profile, diff, maxT, stage, cls) {
    SAVE = realize(toClass(PROFILES[profile](defaultSave()), cls));
    SAVE.perm = permFromOld(SAVE.perm); SAVE.permV = 2;   // 養成設定檔寫的是舊的 5 階制，換算成 10 階制
    SAVE.diff = diffClean(diff || null);
    // BOT.afx = true：身上每件還沒有後綴的裝備，都補一個稀有品階水準的後綴（品階與其他數值不動），用來看後綴對職業平衡的影響。新角色（fresh）不補。
    if (BOT.afx && profile !== 'fresh') for (const id in SAVE.equipped) { const it = SAVE.bag.find(x => x.uid === SAVE.equipped[id]); if (it && !itemAffixes(it).length) it.afx = rollAffixes(3, BASE_BY_ID[it.base].type); }
    // BOT.full = true：所有養成系統一起套用（2026-12-04）——後綴（同 BOT.afx）、卡槽插滿（含打到這一關為止的小頭目卡、首領卡，特殊效果的卡每種只插 1 張）、
    // 每件裝備精煉 +5、帶一隻滿級寵物出戰（到這一關為止拿得到的寵物輪流帶；第 3 關起成長體、第 5 關起完全體）。新角色（fresh）不套。
    if (BOT.full && profile !== 'fresh') {
      const st = stage || 0, ids = Object.keys(CARDS), norm = ids.filter(k => !CARDS[k].mini && !CARDS[k].boss), minis = ids.filter(k => CARDS[k].mini), bosses = ids.filter(k => CARDS[k].boss);
      const sp = bosses.slice(0, st + 1).concat(minis.slice(0, (st + 1) * 2)).reverse(), pool = norm.slice(0, (st + 1) * 6).reverse(), used = {};
      let n = 0;
      for (const id in SAVE.equipped) {
        const it = SAVE.bag.find(x => x.uid === SAVE.equipped[id]); if (!it) continue;
        if (!itemAffixes(it).length) it.afx = rollAffixes(3, BASE_BY_ID[it.base].type);
        it.refine = 5;
        it.cards = it.cards || [];
        const slots = itemSlots(it);
        for (const c of sp) if (it.cards.length < slots && !used[c] && cardFits(c, it)) { used[c] = 1; it.cards.push(c); n++; }
        for (let lap = 0; lap < 3; lap++) for (const c of pool) if (it.cards.length < slots && (used[c] || 0) < 3 && cardFits(c, it) && (used[c] || 0) <= lap) { used[c] = (used[c] || 0) + 1; it.cards.push(c); n++; }
      }
      const pets = Object.keys(PETS).slice(0, (st + 1) * 4), key = profile + '|' + st + '|' + (cls || '');
      BOT.petN = BOT.petN || {}; const pid = pets[(BOT.petN[key] = (BOT.petN[key] || 0) + 1) % pets.length];
      SAVE.pets = SAVE.pets || {}; SAVE.pets[pid] = { aff: 300, evo: st < 2 ? 0 : st < 4 ? 1 : 2 }; SAVE.pet = pid;
      // BOT.fuse = true：身上每件裝備的第一個後綴都合成過（2026-12-04）；另一半的後綴 18 種輪流配，跑多了每種配方都會出現。
      if (BOT.fuse) { BOT.fzN = BOT.fzN || 0; const all = Object.keys(AFFIX); for (const id in SAVE.equipped) { const it = SAVE.bag.find(x => x.uid === SAVE.equipped[id]), a = it && itemAffixes(it)[0]; if (a && !a.fz) { a.fz2 = all[BOT.fzN++ % all.length]; a.fz = fuseOf(a.id, a.fz2).name; } } }
      SAVE.gearScore = gearBonus().score; SAVE.cardCount = n;
    }
    clearRun();
    startGame(null, stage || 0);
    buildMap();
    G.P.target = null; mouse.down = false;
    const log = [], DT = 0.05;
    let nextLog = 60, steps = 0, minHp = 1, hits = 0, lastHp = G.P.hp;
    const bossDown = {};   // 每隻頭目從出場到被打倒花了幾秒
    while (mode !== 'over' && G && G.t < (maxT || stageData().bossTime + 320)) {
      if (mode === 'cards') { pickCard(); continue; }
      if (mode !== 'play') { $('modal').classList.add('hidden'); mode = 'play'; }
      if (steps % 3 === 0) steer();
      update(DT); steps++;
      if (!G) break;
      if (G.P.hp < lastHp - 0.01) hits++;
      lastHp = G.P.hp; minHp = Math.min(minHp, G.P.hp / G.st.maxHp);
      if (steps % 10 === 0) for (const e of G.enemies) if (e.rank && e.dead && !bossDown[e.kind]) bossDown[e.kind] = Math.round(G.t - stageData().schedule.find(x => x.kind === e.kind).time);
      if (G.t >= nextLog) {
        const boss = G.enemies.find(e => e.rank && !e.dead);
        log.push({ t: nextLog, lv: G.P.level, hp: Math.round(G.P.hp / G.st.maxHp * 100), alive: G.enemies.filter(e => !e.dead).length, kills: G.kills, boss: boss ? Math.round(boss.hp / boss.maxHp * 100) : null });
        nextLog += 60;
      }
      // 讓出執行權用 MessageChannel：分頁在背景時 setTimeout 會被瀏覽器拖慢到一秒一次。
      if (steps % 1500 === 0) await new Promise(r => { const ch = new MessageChannel(); ch.port1.onmessage = () => r(); ch.port2.postMessage(0); });
    }
    keys.KeyW = keys.KeyS = keys.KeyA = keys.KeyD = false;
    const boss = G.enemies.find(e => e.rank === 'boss');
    const dealt = {}; let total = 0;
    for (const id in G.skills) { dealt[id] = Math.round(G.skills[id].dealt); total += G.skills[id].dealt; }
    const res = {
      profile, cls: cls || 'swordsman', stage: stage || 0, pet: SAVE.pet || '', score: SAVE.gearScore || 0, cardCount: SAVE.cardCount || 0, won: !!G.won, dead: G.P.dead, t: Math.round(G.t), lv: G.P.level, kills: G.kills, hits, minHp: Math.round(minHp * 100),
      bossHpLeft: G.won ? 0 : boss ? Math.round(boss.hp / boss.maxHp * 100) : null, bossT: Math.round(G.bossT),
      skills: Object.fromEntries(Object.keys(G.skills).filter(k => k !== 'talent').map(k => [k, G.skills[k].level + (G.skills[k].ult ? '★' + G.skills[k].u.lv : '')])),
      share: Object.fromEntries(Object.keys(dealt).filter(k => dealt[k] > 0).map(k => [k, Math.round(dealt[k] / total * 100)])),
bossDown, dps: Math.round(total / Math.max(1, G.t)),
      passives: Object.fromEntries(Object.keys(G.passives).map(k => [k, G.passives[k].level])),
      items: Object.keys(G.items).length, gold: Math.floor(G.gold), log,
    };
    if (mode !== 'over') { G.quit = true; endGame(); }
    $('modal').classList.add('hidden'); $('choose').classList.add('hidden');
    return res;
  }
  async function batch(list) {
    BOT.busy = true; BOT.results = []; BOT.error = null;
    const muted = SFX.muted; if (!muted) SFX.toggle();
    try {
      for (const job of list) for (let i = 0; i < (job.runs || 1); i++) {
        const r = await runOnce(job.profile, job.diff, job.maxT, job.stage, job.cls); r.name = job.name || job.profile;
        BOT.results.push(r);
      }
    } catch (e) { BOT.error = String(e && e.stack || e); }
    if (!muted) SFX.toggle();
    clearRun(); try { localStorage.removeItem('rpgs_save_v1'); } catch (e) { /* 測試存檔清不掉也沒關係 */ }
    scene = 'title'; mode = 'title'; G = null;
    BOT.busy = false;
  }
  window.BOT = { batch, runOnce, results: [], busy: false, error: null, afx: false, PROFILES };
})();
