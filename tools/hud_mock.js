// 戰鬥版面改版的示意圖（只在測試時從主控台載入，遊戲本身不會用到）。
// 把現有的 #hud 藏起來，用目前這一場的真實資料畫一份新版面，方便截圖討論。再載入一次頁面就恢復原狀。
(() => {
  const old = document.getElementById('hudmock'); if (old) old.remove();
  document.getElementById('hud').style.visibility = 'hidden';
  const P = G.P, st = G.st, sd = stageData();
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const portrait = document.querySelector('#portrait img').src;
  const slotImgs = [...document.querySelectorAll('#slots img')];
  const big = slotImgs.filter(i => i.getBoundingClientRect().width >= 30).map(i => i.src);
  const small = slotImgs.filter(i => i.getBoundingClientRect().width < 30).map(i => i.src);
  const mini = document.getElementById('mini').toDataURL();
  const total = sd.bossTime, prog = Math.min(1, G.t / total);
  const marks = sd.schedule.map(e => ({ x: e.time / total, boss: e.time >= total, left: e.time - G.t }));
  const next = marks.find(m => m.left > 0);
  const hpPct = Math.round(P.hp / st.maxHp * 100);

  const css = `
#hudmock{position:fixed;inset:0;z-index:20;pointer-events:none;font-family:"Microsoft JhengHei","PingFang TC","Noto Sans TC",sans-serif;font-weight:700;color:var(--ink)}
#hudmock .pp{background:var(--paper);border:3px solid var(--ink);box-shadow:3px 3px 0 rgba(33,26,23,.55)}
/* 左上：角色貼紙 + 心跳血條 + 尺規經驗條 */
.hm-me{position:absolute;left:18px;top:14px;display:flex;gap:12px;align-items:flex-start}
.hm-face{position:relative;width:82px;height:82px;border-radius:12px;overflow:hidden;transform:rotate(-5deg);background:var(--paper-dark)}
.hm-face img{width:100%;height:100%;object-fit:cover}
.hm-tape{position:absolute;left:26px;top:4px;width:46px;height:16px;background:rgba(255,219,56,.85);border:2px solid var(--ink);transform:rotate(-12deg);z-index:2}
.hm-lv{position:absolute;left:4px;top:78px;padding:1px 10px;border-radius:12px;background:var(--moss);color:#fff;border:3px solid var(--ink);font-size:14px;transform:rotate(-5deg);z-index:3}
.hm-bars{padding-top:2px}
.hm-job{display:inline-block;padding:1px 10px;border-radius:8px;background:var(--sticker);border:3px solid var(--ink);font-size:14px;transform:rotate(1.5deg)}
.hm-hp{position:relative;width:270px;height:26px;margin-top:6px;border-radius:13px;overflow:hidden;background:#4a2a26;border:3px solid var(--ink);box-shadow:3px 3px 0 rgba(33,26,23,.55)}
.hm-hp i{position:absolute;left:0;top:0;bottom:0;background:var(--hp)}
.hm-hp svg{position:absolute;left:0;top:0;width:100%;height:100%}
.hm-hp b{position:absolute;right:10px;top:0;line-height:20px;font-size:14px;color:#fff;text-shadow:0 0 3px #000,0 1px 0 #000}
.hm-exp{position:relative;width:250px;height:12px;margin:5px 0 0 8px;background:var(--paper);border:2px solid var(--ink);border-radius:3px;overflow:hidden}
.hm-exp i{position:absolute;left:0;top:0;bottom:0;background:#58b8e8}
.hm-exp u{position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 23px,rgba(33,26,23,.75) 23px 25px)}
.hm-expt{margin:1px 0 0 10px;font-size:11px;color:#fff;text-shadow:0 0 3px #000,0 1px 0 #000}
/* 左緣：戰利品書籤 */
.hm-tabs{position:absolute;left:0;top:132px;display:flex;flex-direction:column;gap:7px}
.hm-tab{display:flex;align-items:center;gap:8px;height:34px;padding:0 14px 0 0;border-left:0!important;border-radius:0 17px 17px 0;font-size:16px}
.hm-tab s{align-self:stretch;width:12px;text-decoration:none}
.hm-tab img{width:22px;height:22px}
.hm-tab small{font-size:11px;font-weight:400;color:var(--soft);white-space:nowrap}
.hm-tab:nth-child(1){width:104px} .hm-tab:nth-child(2){width:176px} .hm-tab:nth-child(3){width:124px}
.hm-skull{width:18px;height:18px;background:var(--hp);border:2px solid var(--ink);border-radius:50% 50% 45% 45%}
/* 上方：路線帶（這一場的行程：小頭目、首領在哪、現在走到哪） */
.hm-route{position:absolute;left:50%;top:16px;width:520px;height:40px;margin-left:-260px;border-radius:20px 6px 20px 6px;transform:rotate(-.6deg)}
.hm-line{position:absolute;left:26px;right:34px;top:17px;height:0;border-top:4px dashed var(--ink);opacity:.55}
.hm-done{position:absolute;left:26px;top:15px;height:8px;border-radius:4px;background:var(--moss);border:2px solid var(--ink)}
.hm-mk{position:absolute;top:3px;width:28px;height:28px;margin-left:-14px;border-radius:50%;border:3px solid var(--ink);background:var(--paper-dark);font-size:14px;line-height:22px;text-align:center}
.hm-mk.boss{width:34px;height:34px;top:0;margin-left:-17px;line-height:28px;font-size:16px;background:var(--hp);color:#fff}
.hm-mk.past{background:var(--moss);color:#fff}
.hm-pin{position:absolute;top:-8px;width:40px;height:40px;margin-left:-20px;border-radius:50% 50% 50% 6px;transform:rotate(-45deg);overflow:hidden;border:3px solid var(--ink);background:var(--paper);box-shadow:2px 2px 0 rgba(33,26,23,.5)}
.hm-pin img{width:100%;height:100%;object-fit:cover;transform:rotate(45deg) scale(1.25)}
.hm-time{position:absolute;top:44px;margin-left:-38px;width:76px;text-align:center;font-size:26px;line-height:32px;border-radius:8px;background:var(--sticker);border:3px solid var(--ink);box-shadow:3px 3px 0 rgba(33,26,23,.55);transform:rotate(2deg)}
.hm-next{position:absolute;left:50%;top:64px;margin-left:150px;padding:2px 12px;font-size:14px;border-radius:6px;border:3px solid var(--hp);color:var(--hp);background:rgba(247,237,209,.92);transform:rotate(-3deg)}
/* 右上：圓形地圖鏡 */
.hm-map{position:absolute;right:22px;top:16px;width:176px;height:176px}
.hm-ring{position:absolute;inset:0;border-radius:50%;background:repeating-conic-gradient(var(--ink) 0 2deg,var(--paper) 2deg 15deg);border:3px solid var(--ink);box-shadow:4px 4px 0 rgba(33,26,23,.55)}
.hm-lens{position:absolute;inset:13px;border-radius:50%;overflow:hidden;border:3px solid var(--ink);background:#22301c}
.hm-lens img{width:100%;height:100%;object-fit:cover}
.hm-n{position:absolute;left:50%;top:-9px;width:22px;height:22px;margin-left:-11px;border-radius:50%;background:var(--hp);color:#fff;border:3px solid var(--ink);font-size:12px;line-height:16px;text-align:center}
.hm-place{position:absolute;left:50%;bottom:-12px;transform:translateX(-50%) rotate(-2deg);padding:2px 16px;font-size:15px;white-space:nowrap;border-radius:4px}
.hm-rb{position:absolute;width:38px;height:38px;border-radius:50%;font-size:13px;line-height:32px;text-align:center}
.hm-rb.a{left:-22px;top:92px} .hm-rb.b{left:-6px;top:136px;background:var(--sticker)}
/* 下方：技能腰帶 */
.hm-belt{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:12px;align-items:center;padding:8px 22px;border-radius:14px;background:#b98a52;border:3px solid var(--ink);box-shadow:4px 4px 0 rgba(33,26,23,.55)}
.hm-belt::before{content:'';position:absolute;inset:4px;border:2px dashed rgba(247,237,209,.75);border-radius:10px}
.hm-sk{position:relative;width:56px;height:56px;border-radius:10px;background:var(--paper)}
.hm-sk:nth-child(odd){transform:rotate(-3deg)} .hm-sk:nth-child(even){transform:rotate(2.5deg)}
.hm-sk img{width:100%;height:100%;object-fit:contain;border-radius:7px}
.hm-sk em{position:absolute;right:-8px;bottom:-8px;min-width:20px;height:20px;border-radius:10px;background:var(--sticker);border:2px solid var(--ink);font-style:normal;font-size:12px;line-height:16px;text-align:center}
.hm-sk.cd::after{content:'';position:absolute;inset:0;border-radius:7px;background:conic-gradient(rgba(33,26,23,.72) 0 62%,transparent 62%)}
.hm-sk.cd b{position:absolute;inset:0;z-index:2;color:#fff;font-size:20px;line-height:50px;text-align:center;text-shadow:0 0 4px #000}
.hm-sk.empty{background:rgba(247,237,209,.35);border-style:dashed!important;box-shadow:none!important}
.hm-buckle{width:8px;align-self:stretch;margin:2px 4px;border-radius:4px;background:var(--sticker);border:2px solid var(--ink)}
.hm-ps{position:relative;width:36px;height:36px;border-radius:50%;background:var(--paper);overflow:hidden}
.hm-ps img{width:100%;height:100%;object-fit:contain}
.hm-ps.empty{background:rgba(247,237,209,.35);border-style:dashed!important;box-shadow:none!important}
/* 右下：工具袋 */
.hm-kit{position:absolute;right:20px;bottom:16px;display:grid;grid-template-columns:auto auto;gap:7px;justify-items:end}
.hm-kb{height:34px;padding:0 14px;border-radius:17px;font-size:14px;line-height:28px;white-space:nowrap}
.hm-kb.on{background:var(--sticker)}
.hm-note{position:absolute;left:18px;bottom:16px;font-size:12px;font-weight:400;color:#fff;text-shadow:0 0 3px #000,0 1px 0 #000;opacity:.9}`;

  const beat = `<svg viewBox="0 0 270 20" preserveAspectRatio="none"><polyline fill="none" stroke="rgba(255,255,255,.75)" stroke-width="2" stroke-linejoin="round" points="0,11 30,11 38,11 44,3 50,17 56,7 61,11 110,11 118,11 124,3 130,17 136,7 141,11 190,11 198,11 204,3 210,17 216,7 221,11 270,11"/></svg>`;
  const sk = big.slice(0, 5).map((src, i) => `<div class="hm-sk pp${i === 3 ? ' cd' : ''}"><img src="${src}">${i === 3 ? '<b>11</b>' : ''}<em>${i < 2 ? 2 : 1}</em></div>`).join('');
  const ps = Array.from({ length: 5 }, (_, i) => small[i] ? `<div class="hm-ps pp"><img src="${small[i]}"></div>` : '<div class="hm-ps pp empty"></div>').join('');
  const W = 460;   // 路線帶裡虛線的長度
  const el = document.createElement('div'); el.id = 'hudmock';
  el.innerHTML = `<style>${css}</style>
  <div class="hm-me">
    <div style="position:relative"><div class="hm-tape"></div><div class="hm-face pp"><img src="${portrait}"></div><div class="hm-lv">Lv ${P.level}</div></div>
    <div class="hm-bars"><span class="hm-job">${$('jobtag').textContent}</span>
      <div class="hm-hp"><i style="width:${hpPct}%"></i>${beat}<b>${Math.round(P.hp)} / ${Math.round(st.maxHp)}</b></div>
      <div class="hm-exp"><i style="width:${Math.round(P.exp / expToNext(P.level) * 100)}%"></i><u></u></div>
      <div class="hm-expt">經驗 ${Math.round(P.exp / expToNext(P.level) * 100)}%</div></div>
  </div>
  <div class="hm-tabs">
    <div class="hm-tab pp"><s style="background:var(--hp)"></s><i class="hm-skull"></i>${G.kills}</div>
    <div class="hm-tab pp"><s style="background:var(--sticker)"></s><img src="img/gold_coin.webp">${Math.floor(G.gold)} <small>寶箱還差 10</small></div>
    <div class="hm-tab pp"><s style="background:var(--moss)"></s><img src="img/equip_iron_sword.webp">0 / 200</div>
  </div>
  <div class="hm-route pp">
    <div class="hm-line"></div><div class="hm-done" style="width:${Math.round(prog * W)}px"></div>
    ${marks.map(m => `<div class="hm-mk${m.boss ? ' boss' : ''}${m.left <= 0 ? ' past' : ''}" style="left:${26 + Math.round(m.x * W)}px">${m.boss ? '首' : '王'}</div>`).join('')}
    <div class="hm-pin" style="left:${26 + Math.round(prog * W)}px"><img src="${portrait}"></div>
    <div class="hm-time" style="left:${26 + Math.round(prog * W)}px">${fmt(G.t)}</div>
  </div>
  ${next ? `<div class="hm-next">${next.boss ? '首領' : '小頭目'}還有 ${fmt(next.left)}</div>` : ''}
  <div class="hm-map"><div class="hm-ring"></div><div class="hm-lens"><img src="${mini}"></div><div class="hm-n">北</div>
    <div class="hm-place pp">${sd.name}</div><div class="hm-rb pp a">全圖</div><div class="hm-rb pp b">戰況</div></div>
  <div class="hm-belt">${sk}<div class="hm-buckle"></div>${ps}</div>
  <div class="hm-kit"><div class="hm-kb pp">暫停</div><div class="hm-kb pp">1x</div><div class="hm-kb pp">撿取：全部</div><div class="hm-kb pp">精簡掉落</div></div>
  <div class="hm-note">示意圖：版面改版提案，尚未套用</div>`;
  document.body.appendChild(el);
})();
