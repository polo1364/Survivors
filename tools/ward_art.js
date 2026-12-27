// 護盾的畫面：幾片盾板繞著角色轉，血條外剩多少盾就剩幾片；挨打時擋那一邊的盾板會亮，破掉時碎開。只管畫面，不影響數值。
// 圖在 game/assets/fields/wards.png（第 7 張圖集）：每一列一種顏色，依序是正面、斜面、側面、裂開、腳下光紋、碎裂、火花、閃光；steel 只有前三格換成塔盾。
const WARD_RAMPS = ['ice', 'holy', 'violet', 'teal', 'blood', 'steel'];
const WARD_SIZE = [[0.72, 1.0], [0.46, 1.0], [0.34, 1.0], [0.72, 1.0], [1.0, 0.62], [1.0, 1.0], [1.0, 1.0], [1.0, 0.99]];
const WARD_OF = { swordsman: 'ice', bladesaint: 'teal', berserker: 'blood', knight: 'ice', paladin: 'holy', assassin: 'violet', monk: 'holy', ranger: 'teal', thief: 'violet', mage: 'ice', chrono: 'ice', necro: 'teal', warlock: 'violet', spellblade: 'violet', engineer: 'ice' };
let wardReady = false;
function wardProps() {
  if (wardReady) return; wardReady = true;
  WARD_RAMPS.forEach((r, row) => WARD_SIZE.forEach(([w, h], i) => { PROPS[`w_${r}_${i}`] = [row * 8 + i, w, h, 7]; }));
}
const wardNow = P => P.shield + P.extraShield;
// 每一格時間更新一次：看盾量變多、變少還是歸零。
function tickWard(dt) {
  const P = G.P, W = G.ward || (G.ward = { was: 0, full: 1, born: 9, hit: 9, broke: 9, ang: 0, n: 0 }), now = P.dead ? 0 : wardNow(P);
  W.born += dt; W.hit += dt; W.broke += dt; W.spin = (W.spin || 0) + dt * 1.5;
  if (now > 0 && W.was <= 0) { W.born = 0; W.full = now; W.look = G.skills.will && P.shield > 0 ? 'steel' : WARD_OF[heroClass()] || 'ice'; }
  W.full = Math.max(now, G.st.shieldMax || 0, now > W.was ? now : W.full || 1);
  if (now > 0 && now < W.was - 0.01) {
    let near = null, best = 1e9;   // 打過來的方向：最近的敵人那一側
    for (const e of G.enemies) if (!e.dead) { const q = (e.x - P.x) ** 2 + (e.y - P.y) ** 2; if (q < best) { best = q; near = e; } }
    if (W.hit > 0.12) { W.hit = 0; W.ang = near ? Math.atan2(near.y - P.y, near.x - P.x) : 0; }
  }
  if (now <= 0 && W.was > 0 && !P.dead) W.broke = 0;
  W.was = now; W.n = now > 0 ? Math.max(1, Math.ceil(now / W.full * 4 - 0.01)) : 0;
}
// front=false 畫在角色後面（含腳下光紋），true 畫在角色前面。
function drawWard(P, front) {
  const W = G.ward; if (!W || P.dead) return;
  wardProps();
  const name = i => `w_${W.look || 'ice'}_${i}`, ease = 1 - (1 - Math.min(1, W.born / 0.3)) ** 3, cy = P.y - 24;
  if (!front) {
    const glow = Math.max(1 - W.born / 1.1, 0.8 * (1 - W.hit / 0.5));   // 腳下光紋只在得到護盾和挨打時亮一下
    if (W.n && glow > 0) prop(name(4), P.x, P.y + 6, 112 * (0.7 + 0.3 * ease), { floor: true, alpha: Math.min(0.85, glow * 1.6) });
    if (W.broke < 0.4) prop(name(5), P.x, cy, 80 + 80 * (1 - (1 - W.broke / 0.4) ** 2), { alpha: Math.min(1, (0.4 - W.broke) * 5) });
  }
  const push = W.hit < 0.22 ? 1 - W.hit / 0.22 : 0;
  for (let i = 0; i < W.n; i++) {
    const a = W.spin + i * Math.PI * 2 / W.n, c = Math.cos(a), s = Math.sin(a);
    if (s >= 0 !== front) continue;
    let d = a - W.ang; d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
    const struck = push && d < Math.PI / W.n + 0.1, r = 47 * (1 + 0.9 * (1 - ease)) - (struck ? 7 * push : 0);
    const side = Math.abs(c), view = side > 0.86 ? 2 : side > 0.45 ? 1 : W.n === 1 && W.look !== 'steel' ? 3 : 0;   // 只剩一片時是裂開的
    prop(name(view), P.x + c * r, cy + s * r * 0.36 + Math.sin(G.t * 2.4 + i) * 1.5, (front ? 42 : 35) * (struck ? 1 + 0.18 * push : 1), { flip: c < 0, alpha: ease * (front ? 1 : 0.9) });
    const tw = (G.t * 0.9 + i / W.n) % 1;   // 盾板輪流閃一下
    if (front && tw < 0.3) prop(name(7), P.x + c * r + 6, cy + s * r * 0.36 - 12, 22 * Math.sin(tw / 0.3 * Math.PI));
  }
  if (W.hit < 0.22 && Math.sin(W.ang) >= 0 === front) prop(name(6), P.x + Math.cos(W.ang) * 56, cy + Math.sin(W.ang) * 36, 38 + 26 * W.hit / 0.22, { rot: W.ang, alpha: Math.min(1, (0.22 - W.hit) * 9) });
}
const updateBeforeWard = update;
update = function (dt) { updateBeforeWard(dt); tickWard(dt); };
