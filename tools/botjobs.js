// 平衡測試的批次設定（搭配 tools/bot.js，只在測試時從主控台載入）。
//   BOTJOBS.probe(diff)            少量試跑：4 個職業 × 第 2、4、6 站 × 2 場，用來找合適的難度
//   BOTJOBS.full(k, diff)          全職業：第 k 組（0～2，每組 5 個職業）× 每站 8 場（第 1 站 highg，其餘 g、top 各 4 場）
//   BOTJOBS.sum()                  目前結果的摘要（每個職業的勝場、各站勝場、平均每秒輸出、平均存活秒數）
window.BOTJOBS = {
  probe(diff) {
    const jobs = [];
    for (const c of ['swordsman', 'mage', 'spellblade', 'knight']) for (const s of [1, 3, 5]) jobs.push({ profile: 's' + (s + 1) + 'g', stage: s, cls: c, runs: 2, diff });
    BOT.batch(jobs); return jobs.length;
  },
  // full(['spellblade'], diff)：只跑指定的職業（調整某個職業後重測用）
  full(k, diff) {
    const cl = Array.isArray(k) ? k : Object.keys(CLASS_DEF).slice(k * 5, k * 5 + 5), jobs = [];
    for (const c of cl) {
      jobs.push({ profile: 'highg', stage: 0, cls: c, runs: 8, diff });
      for (let s = 1; s < 6; s++) { jobs.push({ profile: 's' + (s + 1) + 'g', stage: s, cls: c, runs: 4, diff }); jobs.push({ profile: 's' + (s + 1) + 'top', stage: s, cls: c, runs: 4, diff }); }
    }
    BOT.batch(jobs); return cl.join();
  },
  // stage(k, s, diff, runs)：第 k 組職業只跑第 s 站（0 起算；g、top 各 runs 場），調關卡難度時用
  stage(k, s, diff, runs) {
    const cl = Object.keys(CLASS_DEF).slice(k * 5, k * 5 + 5), jobs = [];
    for (const c of cl) for (const p of ['g', 'top']) jobs.push({ profile: 's' + (s + 1) + p, stage: s, cls: c, runs: runs || 2, diff });
    BOT.batch(jobs); return cl.join();
  },
  // 這批結果裡輸在哪：每個設定檔的勝場、死亡時間（分鐘）分布、死的時候首領剩多少血
  where() {
    const o = {};
    for (const r of BOT.results) {
      const c = o[r.profile] = o[r.profile] || { n: 0, w: 0, dieMin: {}, bossLeft: [] }; c.n++;
      if (r.won) c.w++; else { const m = Math.floor(r.t / 60); c.dieMin[m] = (c.dieMin[m] || 0) + 1; if (r.bossHpLeft !== null) c.bossLeft.push(r.bossHpLeft); }
    }
    return JSON.stringify([BOT.busy, BOT.error, o]);
  },
  sum() {
    const o = {};
    for (const r of BOT.results) { const c = o[r.cls] = o[r.cls] || { n: 0, w: 0, st: [0, 0, 0, 0, 0, 0], dps: 0, t: 0 }; c.n++; c.dps += r.dps; c.t += r.t; if (r.won) { c.w++; c.st[r.stage]++; } }
    return JSON.stringify([BOT.busy, BOT.error, BOT.results.length, Object.entries(o).map(([k, c]) => k + ' ' + c.w + '/' + c.n + ' [' + c.st.join(' ') + '] dps' + Math.round(c.dps / c.n) + ' t' + Math.round(c.t / c.n))]);
  },
};
