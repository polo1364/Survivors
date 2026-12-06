'use strict';
// 音效：用 Web Audio 播。有音檔的播音檔（assets/sfx/），還沒載好或沒有音檔的即時合成。要在 game.js 之前載入。
// 按 M 或點左下角的按鈕可以開關；設定存在瀏覽器裡。
const SFX = (() => {
  let ac = null, master = null, muted = false, vol = 1;   // vol：音量（0 到 1），存在瀏覽器裡
  const last = {};
  try { muted = localStorage.getItem('rpgs_mute') === '1'; } catch (e) { /* 讀不到就當成開著 */ }
  try { const v = parseFloat(localStorage.getItem('rpgs_vol')); if (v >= 0 && v <= 1) vol = v; } catch (e) { /* 讀不到就用全音量 */ }

  // 瀏覽器要等使用者按過鍵或點過畫面才准發聲，所以第一次播放時才建立。
  function ctx() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ac = new AC(); master = ac.createGain(); master.gain.value = 0.5 * vol; master.connect(ac.destination); } catch (e) { return null; }
      for (const n in raws) decode(n);   // 先前已經下載好的音檔，現在有 AudioContext 了就解碼
    }
    if (ac.state !== 'running') { try { ac.resume().catch(() => { /* 還沒有使用者手勢：下次再試 */ }); } catch (e) { /* 舊瀏覽器 */ } }   // iPhone 被來電、切 App 打斷後是 'interrupted'，一樣要叫醒
    return ac;
  }
  // 一個音：波形、起始頻率、結束頻率、長度、音量、延遲。
  function tone(type, f0, f1, dur, vol, delay) {
    const c = ac, t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  // 一段雜訊：長度、音量、濾波頻率起點與終點、濾波種類、延遲。
  let noiseBuf = null;
  function noise(dur, vol, f0, f1, kind, delay) {
    const c = ac, t = c.currentTime + (delay || 0);
    if (!noiseBuf) {
      noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf; s.loop = true;
    f.type = kind || 'bandpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur); f.Q.value = 0.9;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.02);
  }
  // 每種音效怎麼組成，以及同一種音效最短要隔多久才能再響（怪多的時候才不會吵成一片）。
  const defs = {
    hit: [0.07, () => { noise(0.05, 0.10, 2200, 900); }],
    crit: [0.09, () => { noise(0.07, 0.14, 3200, 1200); tone('square', 880, 440, 0.07, 0.05); }],
    slash: [0.1, () => { noise(0.11, 0.12, 3600, 700, 'highpass'); }],
    // 法師：魔彈、火球、爆炸
    // 劍聖、時空法師（2026-12-02）：合成的備用音，有 ElevenLabs 的檔案時改用檔案
    katana: [0.06, () => { noise(0.06, 0.09, 3000, 8000, 'highpass'); }],
    iai: [0.2, () => { noise(0.18, 0.12, 2000, 9000, 'highpass'); tone('sine', 1200, 400, 0.15, 0.05); }],
    timebolt: [0.08, () => { tone('sine', 1320, 880, 0.08, 0.06); }],
    timestop: [0.4, () => { tone('triangle', 660, 220, 0.4, 0.07); tone('sine', 990, 330, 0.4, 0.04); }],
    rift: [0.3, () => { tone('sawtooth', 120, 60, 0.4, 0.06); }],
    riftboom: [0.15, () => { noise(0.25, 0.14, 200, 1200, 'lowpass'); tone('sine', 160, 50, 0.25, 0.1); }],
    beam: [0.4, () => { tone('sawtooth', 440, 480, 0.6, 0.05); }],
    // 狂戰士、死靈法師（2026-12-02）：合成的備用音，有 ElevenLabs 的檔案時改用檔案
    axe: [0.1, () => { noise(0.12, 0.12, 900, 3000, 'bandpass'); tone('sine', 160, 70, 0.12, 0.12); }],
    cleave: [0.2, () => { noise(0.2, 0.14, 700, 3200, 'bandpass'); tone('sawtooth', 140, 60, 0.18, 0.08); }],
    bloodrite: [0.4, () => { tone('sawtooth', 110, 50, 0.45, 0.12); noise(0.35, 0.12, 600, 150, 'lowpass'); }],
    soulbolt: [0.09, () => { tone('sine', 520, 260, 0.1, 0.06); noise(0.08, 0.04, 800, 2000, 'bandpass'); }],
    summon: [0.4, () => { tone('triangle', 200, 400, 0.3, 0.07); noise(0.25, 0.06, 300, 900, 'lowpass'); }],
    corpseboom: [0.12, () => { noise(0.18, 0.13, 400, 1400, 'lowpass'); tone('sine', 140, 60, 0.18, 0.1); }],
    march: [0.8, () => { for (let i = 0; i < 6; i++) noise(0.06, 0.1, 300, 900, 'lowpass', i * 0.12); }],
    // 聖騎士、武鬥家（2026-12-02）：合成的備用音
    mace: [0.1, () => { tone('sine', 160, 70, 0.12, 0.2); noise(0.08, 0.12, 800, 300, 'lowpass'); }],
    holynova: [0.2, () => { [660, 880, 1320].forEach((f, i) => tone('sine', f, f * 1.2, 0.3, 0.06, i * 0.02)); noise(0.2, 0.06, 2000, 600, 'bandpass'); }],
    hammer: [0.15, () => { noise(0.25, 0.1, 600, 2000, 'bandpass'); tone('triangle', 260, 180, 0.2, 0.05); }],
    shieldburst: [0.4, () => { tone('sine', 900, 300, 0.3, 0.1); noise(0.3, 0.14, 3000, 500, 'lowpass'); }],
    smite: [0.15, () => { tone('sine', 1200, 600, 0.25, 0.08); tone('sine', 110, 50, 0.25, 0.18); }],
    punch: [0.05, () => { tone('sine', 220, 90, 0.06, 0.14); noise(0.04, 0.1, 1200, 400, 'lowpass'); }],
    qiball: [0.12, () => { tone('sine', 300, 700, 0.12, 0.08); noise(0.12, 0.06, 1500, 3500, 'bandpass'); }],
    stomp: [0.25, () => { tone('sine', 100, 40, 0.3, 0.3); noise(0.25, 0.16, 600, 150, 'lowpass'); }],
    starfist: [0.4, () => { noise(0.3, 0.12, 800, 4000, 'bandpass'); for (let i = 0; i < 4; i++) tone('sine', 200, 90, 0.05, 0.1, 0.06 * i); }],
    // 重騎士、咒術師（2026-12-02）：合成的備用音
    lance: [0.1, () => { noise(0.08, 0.1, 2500, 5000, 'highpass'); tone('triangle', 380, 160, 0.08, 0.06); }],
    hoof: [0.15, () => { tone('sine', 140, 60, 0.1, 0.18); noise(0.06, 0.1, 900, 300, 'lowpass'); }],
    spikes: [0.3, () => { noise(0.18, 0.14, 2200, 600); tone('square', 420, 180, 0.12, 0.06); }],
    talisman: [0.09, () => { noise(0.08, 0.06, 3000, 6000, 'highpass'); tone('sine', 700, 500, 0.06, 0.04); }],
    curse: [0.2, () => { tone('sawtooth', 220, 110, 0.25, 0.05); tone('sine', 330, 160, 0.25, 0.05); }],
    wraith: [0.15, () => { tone('sine', 600, 300, 0.3, 0.06); noise(0.2, 0.04, 800, 2400, 'bandpass'); }],
    mire: [0.4, () => { for (let i = 0; i < 4; i++) tone('sine', 140 + i * 40, 260 + i * 30, 0.06, 0.08, i * 0.08); }],
    hexburst: [0.12, () => { noise(0.16, 0.12, 600, 1800, 'lowpass'); tone('sawtooth', 180, 70, 0.16, 0.08); }],
    ghostgate: [0.6, () => { tone('sine', 120, 260, 0.6, 0.1); noise(0.5, 0.06, 400, 1200, 'bandpass'); }],
    // 盜賊、機械師（2026-12-02）：合成的備用音
    hook: [0.1, () => { noise(0.1, 0.08, 1800, 5000, 'bandpass'); tone('triangle', 900, 500, 0.07, 0.04); }],
    hookstorm: [0.4, () => { noise(0.3, 0.12, 1200, 5000, 'bandpass'); for (let i = 0; i < 4; i++) tone('triangle', 900, 500, 0.06, 0.04, 0.05 * i); }],
    trap: [0.12, () => { tone('square', 1400, 500, 0.05, 0.08); noise(0.06, 0.12, 3000, 800); }],
    cointoss: [0.1, () => { tone('square', 1500, 1900, 0.05, 0.04); tone('sine', 2200, 2200, 0.08, 0.03, 0.03); }],
    smoke: [0.4, () => { noise(0.4, 0.1, 1800, 300, 'lowpass'); }],
    blast: [0.12, () => { noise(0.3, 0.2, 900, 120, 'lowpass'); tone('sine', 120, 40, 0.25, 0.2); }],
    pop: [0.08, () => { noise(0.1, 0.1, 1200, 300, 'lowpass'); tone('sine', 200, 80, 0.08, 0.08); }],
    gunshot: [0.09, () => { noise(0.07, 0.14, 2600, 500); tone('square', 300, 90, 0.05, 0.06); }],
    // 魔劍士（2026-12-02）：合成的備用音
    runeslash: [0.1, () => { noise(0.1, 0.1, 2400, 6000, 'bandpass'); tone('sine', 1200, 600, 0.1, 0.04); }],
    bladewave: [0.12, () => { noise(0.18, 0.09, 1500, 4500, 'bandpass'); tone('triangle', 700, 1100, 0.14, 0.04); }],
    elemburst: [0.12, () => { noise(0.18, 0.14, 1400, 300, 'lowpass'); tone('sine', 500, 160, 0.16, 0.08); }],
    risesword: [0.2, () => { noise(0.12, 0.12, 600, 2400, 'bandpass'); tone('square', 300, 900, 0.1, 0.05); }],
    aurora: [0.4, () => { noise(0.3, 0.14, 1800, 5200, 'bandpass'); tone('sine', 900, 1500, 0.3, 0.06); tone('sine', 1350, 2000, 0.3, 0.04, 0.15); }],
    elemstorm: [0.6, () => { noise(0.9, 0.12, 500, 2400, 'bandpass'); tone('sawtooth', 160, 320, 0.8, 0.04); }],
    runefield: [0.4, () => { tone('sine', 400, 800, 0.35, 0.07); tone('sine', 600, 1200, 0.35, 0.04, 0.08); }],
    turret: [0.07, () => { noise(0.04, 0.07, 2200, 700); tone('square', 420, 200, 0.03, 0.03); }],
    deploy: [0.3, () => { tone('square', 200, 320, 0.08, 0.05); tone('square', 420, 420, 0.06, 0.05, 0.1); noise(0.05, 0.06, 2000, 900, 'bandpass'); }],
    lob: [0.15, () => { tone('sine', 300, 520, 0.2, 0.05); }],
    laser: [0.2, () => { tone('sawtooth', 1400, 300, 0.3, 0.07); tone('sine', 2200, 600, 0.3, 0.05); }],
    pew: [0.07, () => { tone('square', 1500, 600, 0.06, 0.03); }],
    // 刺客（2026-12-01）：合成的備用音，有 ElevenLabs 的檔案時會改用檔案（見下面的 FILES）
    dagger: [0.06, () => { noise(0.05, 0.08, 3500, 7000, 'highpass'); }],
    stab: [0.07, () => { noise(0.06, 0.1, 2500, 6000, 'highpass'); tone('triangle', 520, 180, 0.07, 0.06); }],
    ambush: [0.15, () => { noise(0.12, 0.12, 1200, 5000, 'bandpass'); tone('sawtooth', 300, 90, 0.14, 0.07); }],
    poison: [0.12, () => { noise(0.1, 0.07, 800, 2500, 'bandpass'); tone('sine', 240, 420, 0.12, 0.05); }],
    veil: [0.3, () => { tone('sine', 180, 90, 0.4, 0.08); noise(0.3, 0.04, 300, 1200, 'lowpass'); }],
    magicbolt: [0.09, () => { tone('sine', 880, 440, 0.09, 0.07); noise(0.07, 0.05, 3000, 6000, 'highpass'); }],
    fireball: [0.2, () => { noise(0.22, 0.10, 600, 2400, 'bandpass'); tone('sawtooth', 220, 110, 0.14, 0.05); }],
    fireboom: [0.15, () => { tone('sine', 120, 50, 0.2, 0.22); noise(0.2, 0.14, 1400, 300, 'lowpass'); }],
    // 遊俠：放箭、重箭、箭雨落地
    bow: [0.09, () => { tone('triangle', 420, 180, 0.07, 0.07); noise(0.09, 0.08, 2400, 5200, 'highpass'); }],
    bowheavy: [0.2, () => { tone('triangle', 300, 110, 0.12, 0.10); noise(0.16, 0.11, 1800, 5600, 'highpass'); }],
    arrowrain: [0.25, () => { noise(0.18, 0.10, 4200, 900, 'bandpass'); tone('sine', 140, 70, 0.10, 0.10); }],
    whirl: [0.2, () => { noise(0.3, 0.14, 500, 2600); noise(0.22, 0.08, 2600, 600, 'bandpass', 0.12); }],
    wave: [0.12, () => { noise(0.16, 0.10, 1200, 4200); tone('sine', 620, 1100, 0.14, 0.05); }],
    bash: [0.2, () => { tone('sine', 150, 55, 0.16, 0.3); noise(0.09, 0.16, 900, 300, 'lowpass'); }],
    roar: [0.5, () => { tone('sawtooth', 180, 90, 0.4, 0.14); tone('sawtooth', 135, 70, 0.4, 0.10); noise(0.35, 0.08, 500, 200, 'lowpass'); }],
    hurt: [0.2, () => { tone('square', 240, 110, 0.16, 0.12); noise(0.08, 0.12, 700, 300, 'lowpass'); }],
    gem: [0.045, () => { tone('sine', 1150 + Math.random() * 250, 1700, 0.06, 0.05); }],
    coin: [0.06, () => { tone('square', 1320, 1320, 0.04, 0.04); tone('square', 1760, 1760, 0.07, 0.04, 0.04); }],
    heal: [0.2, () => { tone('sine', 520, 780, 0.12, 0.10); tone('sine', 780, 1040, 0.16, 0.08, 0.09); }],
    loot: [0.15, () => { [660, 880, 1320].forEach((f, i) => tone('triangle', f, f, 0.12, 0.10, i * 0.07)); }],
    levelup: [0.3, () => { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.16, 0.12, i * 0.08)); }],
    pick: [0.08, () => { tone('triangle', 700, 1050, 0.09, 0.10); }],
    click: [0.05, () => { tone('square', 520, 420, 0.04, 0.05); }],
    // 精煉：先一聲打鐵，成功往上的亮音、失敗往下的悶音
    refineok: [0.3, () => { tone('square', 1400, 500, 0.07, 0.12); tone('triangle', 2100, 1800, 0.25, 0.07); [659, 880, 1175, 1568].forEach((f, i) => tone('triangle', f, f, 0.18, 0.12, 0.12 + i * 0.07)); }],
    refinefail: [0.3, () => { tone('square', 1400, 500, 0.07, 0.12); tone('sawtooth', 300, 90, 0.35, 0.12, 0.1); tone('square', 160, 70, 0.3, 0.08, 0.2); }],
    chest: [0.3, () => { noise(0.1, 0.12, 400, 1200, 'lowpass'); [392, 523, 659, 784].forEach((f, i) => tone('triangle', f, f, 0.14, 0.10, 0.08 + i * 0.07)); }],
    ult: [0.5, () => { [262, 330, 392, 523, 659, 784].forEach((f, i) => tone('sawtooth', f, f * 1.01, 0.5, 0.06, i * 0.05)); noise(0.6, 0.10, 400, 5000, 'bandpass'); }],
    boss: [1, () => { tone('sawtooth', 110, 55, 0.9, 0.18); tone('sawtooth', 82, 41, 0.9, 0.14, 0.05); noise(0.7, 0.08, 300, 100, 'lowpass'); }],
    die: [1, () => { [440, 349, 262, 196].forEach((f, i) => tone('triangle', f, f * 0.94, 0.26, 0.12, i * 0.16)); }],
    win: [1, () => { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone('triangle', f, f, 0.2, 0.12, i * 0.11)); }],
    // 終極技
    dash: [0.2, () => { noise(0.16, 0.14, 800, 5000, 'highpass'); tone('sine', 900, 1500, 0.12, 0.05); }],
    spread: [0.3, () => { noise(0.45, 0.14, 2800, 400); tone('sine', 500, 180, 0.35, 0.08); }],
    wind: [0.5, () => { noise(1.1, 0.12, 300, 1500); noise(0.9, 0.07, 1400, 500, 'bandpass', 0.2); }],
    fall: [0.4, () => { tone('sine', 1500, 220, 0.6, 0.09); }],
    impact: [0.3, () => { tone('sine', 120, 35, 0.5, 0.4); noise(0.4, 0.22, 1400, 150, 'lowpass'); }],
    thunder: [0.25, () => { noise(0.05, 0.22, 6000, 2500, 'highpass'); noise(0.5, 0.2, 1200, 90, 'lowpass', 0.03); }],
    frost: [0.6, () => { [1900, 2400, 3000].forEach((f, i) => tone('sine', f, f * 0.9, 0.12, 0.03, i * 0.04)); }],
    quake: [0.3, () => { tone('sine', 90, 38, 0.5, 0.35); noise(0.5, 0.18, 500, 120, 'lowpass'); }],
    holy: [0.4, () => { [784, 988, 1175, 1568].forEach((f, i) => tone('sine', f, f, 0.5, 0.06, i * 0.03)); }],
    thorn: [0.3, () => { noise(0.12, 0.14, 1600, 400); tone('square', 300, 140, 0.12, 0.07); }],
  };
  // 錄好的音效檔（assets/sfx/名稱.mp3，用 ElevenLabs 生成）。數字是 [最短間隔秒數, 音量]。
  // 有檔案就播檔案；檔案還沒載好或載不到，就退回上面的合成音，所以缺檔也不會沒聲音。
  // 用 <audio> 而不是把檔案抓進 WebAudio，是因為直接雙擊 index.html（file://）時瀏覽器不准抓檔。
  const FILES = {
    magicbolt: [0.09, 0.4], fireball: [0.2, 0.5], fireboom: [0.15, 0.55], chainzap: [0.2, 0.5],   // 法師（2026-12-01，ElevenLabs）
    dagger: [0.07, 0.35], stab: [0.08, 0.45], ambush: [0.2, 0.5], poison: [0.15, 0.45], veil: [0.4, 0.5],   // 刺客（2026-12-01，ElevenLabs）
    mace: [0.1, 0.4], holynova: [0.2, 0.45], hammer: [0.15, 0.4], shieldburst: [0.4, 0.55], smite: [0.15, 0.45],   // 聖騎士（2026-12-02，ElevenLabs）
    punch: [0.05, 0.3], qiball: [0.12, 0.4], stomp: [0.25, 0.55], starfist: [0.4, 0.5],   // 武鬥家（2026-12-02，ElevenLabs）
    lance: [0.1, 0.4], hoof: [0.15, 0.4], spikes: [0.3, 0.5],   // 重騎士（2026-12-02，ElevenLabs）
    hook: [0.1, 0.35], trap: [0.12, 0.45], cointoss: [0.1, 0.35], smoke: [0.4, 0.45], blast: [0.12, 0.5],   // 盜賊（2026-12-02，ElevenLabs）
    gunshot: [0.09, 0.35], turret: [0.07, 0.22], deploy: [0.3, 0.4], laser: [0.2, 0.45], pew: [0.07, 0.25],   // 機械師（2026-12-02，ElevenLabs）
    runeslash: [0.1, 0.4], bladewave: [0.12, 0.4], elemburst: [0.12, 0.4], risesword: [0.2, 0.45], aurora: [0.4, 0.55], elemstorm: [0.6, 0.45], runefield: [0.4, 0.45],   // 魔劍士（2026-12-02，ElevenLabs）
    talisman: [0.09, 0.35], curse: [0.2, 0.45], wraith: [0.15, 0.4], mire: [0.4, 0.4], hexburst: [0.12, 0.45], ghostgate: [0.6, 0.5],   // 咒術師（2026-12-02，ElevenLabs）
    axe: [0.1, 0.4], cleave: [0.2, 0.5], bloodrite: [0.4, 0.55], soulbolt: [0.09, 0.35], summon: [0.4, 0.5], corpseboom: [0.12, 0.45], march: [0.8, 0.5],   // 狂戰士、死靈法師（2026-12-02，ElevenLabs）
    katana: [0.06, 0.35], iai: [0.2, 0.5], timebolt: [0.08, 0.35], timestop: [0.4, 0.5], rift: [0.3, 0.45], riftboom: [0.15, 0.55], beam: [0.5, 0.4],   // 劍聖、時空法師（2026-12-02，ElevenLabs）
    bow: [0.09, 0.4], bowheavy: [0.2, 0.5], arrowrain: [0.25, 0.5], skyshot: [0.3, 0.55], starfield: [0.5, 0.5],   // 遊俠（2026-11-30，ElevenLabs）
    slash: [0.1, 0.45], hit: [0.12, 0.28], crit: [0.15, 0.4], kill: [0.14, 0.3], whirl: [0.2, 0.55], wave: [0.12, 0.5], bash: [0.2, 0.6],
    roar: [0.5, 0.6], dash: [0.2, 0.6], spread: [0.3, 0.5], wind: [0.5, 0.55], fall: [0.4, 0.55], impact: [0.3, 0.7], thunder: [0.25, 0.6],
    frost: [0.6, 0.55], quake: [0.3, 0.65], holy: [0.4, 0.5], thorn: [0.3, 0.5],
    sweep: [0.3, 0.6], mineset: [0.5, 0.45], mineboom: [0.12, 0.55], scalefall: [0.12, 0.6], burrow: [0.2, 0.4], pounce: [0.25, 0.6], shardpop: [0.2, 0.5],
    lizard: [1, 0.75], queen: [1, 0.75], flayerroar: [1, 0.85],
    gust: [2, 0.6], gaspool: [0.3, 0.45], pulse: [0.4, 0.6], inhale: [1, 0.6], breath: [0.4, 0.65], airpop: [0.2, 0.55], windblade: [0.25, 0.5],
    choke: [1, 0.75], singer: [1, 0.75], queenroar: [1, 0.85],
    split: [0.5, 0.6], reform: [0.5, 0.6], tide: [0.5, 0.7], transfuse: [1.5, 0.3], acid: [0.3, 0.45], needlefall: [0.15, 0.5], bloodpool: [0.3, 0.45],
    clotroar: [1, 0.75], captainroar: [1, 0.75], lordroar: [1, 0.85],
    bonespike: [0.15, 0.4], bonerain: [0.15, 0.5], cage: [0.5, 0.65], cagesnap: [0.5, 0.75], pillar: [0.5, 0.55], beam: [0.5, 0.5], bonepop: [0.2, 0.5],
    empress: [1, 0.75], sage: [1, 0.75], bishop: [1, 0.85],
    heartbeat: [1, 0.55], tendril: [0.2, 0.5], blightshot: [0.2, 0.45], blighttide: [0.4, 0.6], quakewarn: [1, 0.7], heartquake: [0.5, 0.85], heartburst: [0.5, 0.75],
    lheart: [1, 0.75], rheart: [1, 0.75], bheart: [1, 0.9],
    skyblade: [0.4, 0.5], skyhit: [0.1, 0.45], domain: [1, 0.6],
    needle: [0.3, 0.5], hatch: [0.5, 0.55], sporefall: [0.12, 0.45], blightbolt: [0.12, 0.5], frenzy: [1, 0.8],
    spit: [0.25, 0.3], fuse: [0.4, 0.35], boom: [0.2, 0.55], elite: [1, 0.6], boss: [1, 0.8], miniboss: [1, 0.7], bcharge: [0.5, 0.65], bspore: [0.5, 0.6],
  };
  // 音檔用 Web Audio 播（2026-12-05）：原本每個音效開 3 個 <audio>，一百多個音效就是四百多個媒體元件，
  // iPhone 的 Safari 每次手指一點都要把它們全部檢查一遍，畫面會整個停住好幾秒。現在改成先把音檔下載下來，
  // 解碼成 AudioBuffer 後用 Web Audio 播放，頁面上不留任何 <audio>。還沒準備好的音效先用下面的合成音代替。
  const bufs = {}, raws = {};   // bufs[name]：AudioBuffer、'loading' 或 'bad'；raws：已下載、還沒解碼的資料
  const fileUrl = name => `assets/sfx/${name}.${FILES[name][2] || 'mp3'}`;   // 第三個欄位是副檔名，沒寫就是 mp3
  function decode(name) {
    const ab = raws[name]; if (!ab || !ac) return; delete raws[name];
    try { ac.decodeAudioData(ab, b => { bufs[name] = b; }, () => { bufs[name] = 'bad'; }); } catch (e) { bufs[name] = 'bad'; }
  }
  function load(name) {
    if (bufs[name]) return Promise.resolve();
    bufs[name] = 'loading';
    return fetch(fileUrl(name)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(ab => { raws[name] = ab; decode(name); }).catch(() => { bufs[name] = 'bad'; });
  }
  // 開場後慢慢下載，一次 3 個，不跟畫面搶頻寬。
  addEventListener('load', () => setTimeout(() => {
    const names = Object.keys(FILES); let i = 0;
    const next = () => { if (i < names.length) load(names[i++]).then(next); };
    for (let k = 0; k < 3; k++) next();
  }, 1500));
  let clock = () => performance.now() / 1000;
  function playFile(name) {
    const f = FILES[name]; if (!f) return false;
    const b = bufs[name];
    if (!b) { load(name); return false; }
    if (typeof b === 'string') return false;   // 還在載或載不到：先用合成音
    const now = clock();
    if (now - (last[name] || -9) < f[0]) return true;
    const c = ctx(); if (!c) return false;
    last[name] = now;
    try { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = Math.min(1, f[1] * vol); s.connect(g); g.connect(c.destination); s.start(); } catch (e) { return false; }
    return true;
  }
  function play(name) {
    if (muted) return;
    if (playFile(name)) return;
    const d = defs[name], c = ctx();
    if (!d || !c) return;
    const now = c.currentTime;
    if (now - (last['s_' + name] || -9) < d[0]) return;
    last['s_' + name] = now;
    try { d[1](); } catch (e) { /* 合成失敗就安靜，不影響遊戲 */ }
  }
  function refresh() {
    const b = document.getElementById('mute');
    if (b) b.innerHTML = `音效：${muted ? '關' : '開'}<span class="kbk">（M）</span>`;   // 觸控時（M）藏起來
  }
  function toggle() {
    muted = !muted;
    try { localStorage.setItem('rpgs_mute', muted ? '1' : '0'); } catch (e) { /* 存不了就只在這次有效 */ }
    refresh();
    if (!muted) play('pick');
  }
  addEventListener('keydown', ev => { if (ev.code === 'KeyM' && !ev.repeat && !(ev.target && ev.target.tagName === 'INPUT')) toggle(); });
  addEventListener('DOMContentLoaded', () => { refresh(); const b = document.getElementById('mute'); if (b) b.onclick = toggle; });
  function setVol(v) {
    vol = Math.max(0, Math.min(1, v));
    try { localStorage.setItem('rpgs_vol', String(vol)); } catch (e) { /* 存不了就只在這次有效 */ }
    if (master) master.gain.value = 0.5 * vol;
  }
  return { play, toggle, setVol, get muted() { return muted; }, get vol() { return vol; } };
})();
