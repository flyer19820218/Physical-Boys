/* ==================================================================
   chem1_lab_sf_1205_v1.js ｜ Tab 3「表面積」動手做：灰石賽跑＋切方塊算表面積
   依賴：chem3_common_1203_v1.js（C3）、chem3_labkit_1203_v1.js（C3Lab.make）。key=sf、tab=tab3。
   模式一（race）：同質量的灰石（一大塊／小碎塊／粉末）各加等量稀鹽酸，試管口氣球收集 CO₂。
     相對表面積 1 : 3 : 9；V(t) ＝ 80·(1 − e^(−k·t/30)) mL，k ＝ 表面積倍數；最後三支都是 80 mL（質量相同、酸足量）。
     模擬 0～180 s，真實 1 秒 ＝ 7.2 秒。
   模式二（cut）：每邊切成 n 等分 → n³ 塊，總表面積 ＝ n × 6a²（n＝9 → 729 塊、9 倍）。
   版面：h2 → 小標 → 畫布 → 結果框 → 說明小字 → 操作鈕（AGENTS 3.5）。
   【示意／簡化（黃區）】① 80 mL 與時間常數 30 s 為示意；② 速率＝V(t) 的瞬時斜率；③ 固體碎塊位置、氣泡由種子亂數決定，不用 Math.random。
   ================================================================== */
(function () {
  'use strict';
  if (typeof C3Lab === 'undefined' || typeof C3 === 'undefined' || typeof W5 === 'undefined') return;
  const T = C3Lab.T, COL = C3.COL, lerp = W5.lerp, clamp01 = W5.clamp01, TAU = Math.PI * 2;
  const TMAX = 180, SPD = 7.2, TAUK = 30, VMAX = 80;
  const KS = [
    { zh: '一大塊', en: 'One lump', k: 1, col: '#e9e1cf', ball: '#ff6b61' },
    { zh: '小碎塊', en: 'Small chips', k: 3, col: '#efe6d2', ball: '#ffb070' },
    { zh: '粉末', en: 'Powder', k: 9, col: '#f6f1e6', ball: '#8fe9ff' }
  ];
  const V = (k, t) => VMAX * (1 - Math.exp(-k * t / TAUK));
  const RATE = (k, t) => VMAX * k / TAUK * Math.exp(-k * t / TAUK);
  const TOP = 200, BOT = 470, TW = 64;
  function rnd(s) { s.seed = (s.seed + 0x6D2B79F5) | 0; let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

  function init() { return { mode: 'race', run: false, t: 0, n: 3, g: 0, tt: 0, bub: [[], [], []], seed: 4242, acc: 0 }; }
  function reset(S) { S.run = false; S.t = 0; S.bub = [[], [], []]; S.seed = 4242; }

  function cube(c, x, y, s, top, lf, rt) {
    const dx = s * 0.866, dy = s * 0.5;
    c.fillStyle = top; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + dx, y - dy); c.lineTo(x, y); c.lineTo(x - dx, y - dy); c.closePath(); c.fill();
    c.fillStyle = lf; c.beginPath(); c.moveTo(x - dx, y - dy); c.lineTo(x, y); c.lineTo(x, y + s); c.lineTo(x - dx, y + dy); c.closePath(); c.fill();
    c.fillStyle = rt; c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx, y - dy); c.lineTo(x + dx, y + dy); c.lineTo(x, y + s); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(11,24,19,0.6)'; c.lineWidth = 1; c.stroke();
  }
  function drawRace(c, S) {
    const ts = S.t;
    C3.T(c, 1, T('同質量的灰石 ＋ 等量稀鹽酸，氣球收集 CO₂', 'Same mass of limestone + equal dilute HCl; balloons collect CO₂'), 440, 52, COL.white, 22, 'center', false, 740);
    C3.T(c, 1, ts.toFixed(1) + ' s', 900, 52, COL.yellow, 28, 'center', true, 110);
    KS.forEach((K, i) => {
      const x = 170 + i * 250, L = x - TW / 2, v = V(K.k, ts), left = 1 - v / VMAX;
      const tube = () => { c.beginPath(); c.moveTo(L, TOP); c.lineTo(L, BOT - TW / 2); c.arc(x, BOT - TW / 2, TW / 2, Math.PI, 0, true); c.lineTo(L + TW, TOP); };
      c.fillStyle = 'rgba(190,230,245,0.08)'; tube(); c.fill();
      c.save(); tube(); c.clip();
      const cloudy = K.k === 9 && ts > 0 ? Math.max(0, 0.35 * left) : 0;
      c.fillStyle = `rgba(${Math.round(170 + cloudy * 200)},${Math.round(215 + cloudy * 100)},250,${(0.28 + cloudy).toFixed(3)})`; c.fillRect(L, TOP + 90, TW, BOT - TOP);
      const s = { seed: 700 + i * 31 }; c.fillStyle = K.col;
      if (left < 0.012) { /* 反應完了 */ }
      else if (i === 0) { const sz = 34 * Math.sqrt(Math.max(0.05, left)); W5.rr(c, x - sz / 2, BOT - 8 - sz * 0.8, sz, sz * 0.8, 4); c.fill(); }
      else if (i === 1) { const sz = 14 * Math.sqrt(Math.max(0.05, left)); for (let q = 0; q < 7; q++) { c.save(); c.translate(L + 12 + rnd(s) * (TW - 24), BOT - 10 - rnd(s) * 18); c.rotate(rnd(s) * 3); c.fillRect(-sz / 2, -sz / 2, sz, sz * 0.8); c.restore(); } }
      else { const nn = Math.round(60 * left); for (let q = 0; q < nn; q++) { c.beginPath(); c.arc(L + 8 + rnd(s) * (TW - 16), BOT - 6 - rnd(s) * 10, 2, 0, TAU); c.fill(); } }
      c.strokeStyle = 'rgba(240,250,255,0.8)'; c.lineWidth = 1.3; S.bub[i].forEach(b => { c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.stroke(); });
      c.restore();
      c.strokeStyle = 'rgba(220,240,255,0.85)'; c.lineWidth = 2.5; tube(); c.stroke();
      const br = 14 + 46 * Math.cbrt(v / VMAX);
      c.save(); c.fillStyle = K.ball; c.globalAlpha = 0.85;
      c.beginPath(); c.moveTo(L + 6, TOP); c.quadraticCurveTo(x - br * 1.1, TOP - br * 0.9, x, TOP - br * 2); c.quadraticCurveTo(x + br * 1.1, TOP - br * 0.9, L + TW - 6, TOP); c.closePath(); c.fill(); c.restore();
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(x - br * 0.3, TOP - br * 1.3, br * 0.18, br * 0.3, -0.4, 0, TAU); c.fill();
      C3.T(c, 1, T(K.zh, K.en), x, 510, COL.white, 24, 'center', false, 200);
      C3.T(c, 1, 'CO₂ ' + v.toFixed(0) + ' mL', x + 46, TOP + 40, '#8fe9ff', 22, 'left', true, 180);
      C3.T(c, 1, T('表面積 ×', 'Area ×') + K.k, x + 46, TOP + 84, COL.yellow, 22, 'left', false, 180);
      C3.T(c, 1, T('速率 ', 'Rate ') + RATE(K.k, ts).toFixed(1) + ' mL/s', x + 46, TOP + 128, '#ffb070', 22, 'left', false, 180);
    });
  }
  function drawCut(c, S) {
    const n = S.n, A = 190, s = A / n, gap = S.g * Math.min(10, 40 / n), cx = 260, cy = 305;
    C3.T(c, 1, T('邊長切成 n 等分 → 表面積變成 n 倍', 'Cut each edge into n → area × n'), 480, 52, COL.white, 22, 'center', false, 880);
    const cubes = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) cubes.push([i, j, k]);
    cubes.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
    const u = [(s + gap) * 0.866, (s + gap) * 0.5], v = [0, -(s + gap)], w = [-(s + gap) * 0.866, (s + gap) * 0.5], off = (n - 1) / 2;
    for (const [i, j, k] of cubes) cube(c, cx + (i - off) * u[0] + (j - off) * v[0] + (k - off) * w[0], cy + (i - off) * u[1] + (j - off) * v[1] + (k - off) * w[1], s * 0.5, '#8fe9ff', '#3fa6d6', '#2a7fad');
    const x = 540, pw = 390;
    C3.panel(c, x, 90, pw, 400, { bg: 'rgba(13,32,26,0.86)' });
    const row = (lab, val, y, col, sz) => { C3.T(c, 1, lab, x + 22, y, COL.dim, 22, 'left', false, 170); C3.T(c, 1, val, x + pw - 22, y, col, sz || 24, 'right', true, 190); };
    row(T('每邊切成', 'Cuts per edge'), n + T(' 等分', ' parts'), 140, COL.white);
    row(T('小方塊數', 'Small cubes'), `${n}×${n}×${n}=${n ** 3}`, 194, COL.yellow);
    row(T('每塊邊長', 'Each edge'), n > 1 ? `a/${n}` : 'a', 248, '#8fe9ff');
    row(T('總表面積', 'Total area'), n > 1 ? `${n ** 3}×6(a/${n})²` : '6a²', 302, '#ffb070', 22);
    c.strokeStyle = 'rgba(246,243,234,0.25)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 22, 332); c.lineTo(x + pw - 22, 332); c.stroke();
    C3.T(c, 1, `＝ ${n} × 6a²`, x + pw / 2, 386, '#4ade80', 38, 'center', true, pw - 30);
    C3.T(c, 1, T(`表面積變成原來的 ${n} 倍`, `Surface area × ${n}`), x + pw / 2, 448, COL.yellow, 24, 'center', false, pw - 30);
  }

  C3Lab.make({
    key: 'sf', tab: 'tab3',
    titleZh: '動手做：表面積', titleEn: 'Hands-on: Surface Area',
    subZh: '切換兩種玩法：灰石賽跑，看誰的氣球先脹大；或切方塊，算表面積變幾倍。',
    subEn: 'Two modes: a limestone race to see which balloon inflates first, or cutting a cube to count how the surface area grows.',
    tipZh: '賽跑：質量相同、酸足量，最後三支 CO₂ 一樣多，表面積只決定「多快」。切方塊：每邊切成 n 等分，表面積變 n 倍。',
    tipEn: 'Race: same mass and enough acid, so all three end with the same CO₂; area only decides how fast. Cutting: each edge cut into n makes the area n times larger.',
    init,
    controls(S) {
      const rows = [{ kind: 'buttons', items: [
        { id: 'race', cls: 'teal', zh: '🎈 灰石三兄弟賽跑', en: '🎈 Limestone race', active: () => S.mode === 'race', on: () => { S.mode = 'race'; } },
        { id: 'cut', cls: 'teal', zh: '✂️ 切方塊算表面積', en: '✂️ Cut a cube', active: () => S.mode === 'cut', on: () => { S.mode = 'cut'; } }
      ] }];
      if (S.mode === 'race') {
        const goZh = S.run ? '⏸ 暫停' : S.t >= TMAX ? '▶ 再做一次' : S.t > 0 ? '▶ 繼續' : '▶ 同時倒入稀鹽酸';
        const goEn = S.run ? '⏸ Pause' : S.t >= TMAX ? '▶ Run again' : S.t > 0 ? '▶ Continue' : '▶ Pour in the acid';
        rows.push({ kind: 'buttons', items: [
          { id: 'go', cls: 'green', zh: goZh, en: goEn, active: () => S.run, on: () => { if (S.t >= TMAX) reset(S); S.run = !S.run; } },
          { id: 'rs', cls: 'coral', zh: '🔄 重來', en: '🔄 Start over', on: () => reset(S) }
        ] });
      } else rows.push({ kind: 'slider', id: 'sfN', zh: '每邊切成', en: 'Cuts per edge', min: 1, max: 9, step: 1, get: () => S.n, set: v => { S.n = v; S.g = 0; }, fmt: v => v + (v > 1 ? ' → ' + v ** 3 : '') });
      return rows;
    },
    step(S, dt) {
      S.tt += dt;
      if (S.mode === 'cut') { S.g += ((S.n > 1 ? 1 : 0) - S.g) * Math.min(1, dt * 3); return Math.abs((S.n > 1 ? 1 : 0) - S.g) > 0.003; }
      for (let i = 0; i < 3; i++) {
        S.bub[i].forEach(b => { b.y -= (50 + b.r * 10) * dt; }); S.bub[i] = S.bub[i].filter(b => b.y > TOP + 92);
      }
      if (!S.run) return S.bub.some(a => a.length);
      S.t = Math.min(TMAX, S.t + dt * SPD);
      for (let i = 0; i < 3; i++) {
        const rate = KS[i].k * Math.exp(-KS[i].k * S.t / TAUK) * 3, L = 170 + i * 250 - TW / 2;
        if (rnd(S) < rate * 0.12 * dt * 60) S.bub[i].push({ x: L + 10 + rnd(S) * (TW - 20), y: BOT - 16, r: 1.8 + rnd(S) * 2 });
      }
      if (S.t >= TMAX) S.run = false;
      return true;
    },
    result(S) {
      if (S.mode === 'cut') {
        const n = S.n;
        return `<div>${n === 9 ? T('切成 <b>729 塊</b>：729 ＝ 9 × 9 × 9，每邊切成 9 等分，所以表面積變成原來的 <b>9 倍</b>。', 'Cut into <b>729 pieces</b>: 729 = 9 × 9 × 9, so each edge is cut into 9 and the area becomes <b>9 times</b> as large.')
          : T(`每邊切成 ${n} 等分，共 ${n ** 3} 塊；每塊面積變成 1/${n * n}，塊數變成 ${n ** 3} 倍，合起來表面積是 <b>${n} 倍</b>。拉到 9 看看課本那一題。`, `Cut each edge into ${n}: ${n ** 3} pieces; each face shrinks to 1/${n * n} but there are ${n ** 3} times as many pieces, so the total area is <b>${n} times</b>. Slide to 9 for the textbook problem.`)}</div>`;
      }
      return `<div>${S.t >= TMAX ? T('<b>最後三支一樣多（都是 80 mL）</b>：灰石質量一樣、鹽酸足夠，能生成的 CO<sub>2</sub> 總量就一樣。表面積只決定「多快」，不決定「多少」。', '<b>All three end up with the same 80 mL</b>: same mass of limestone and enough acid means the same total CO<sub>2</sub>. Surface area decides how fast, not how much.')
        : S.t > 6 ? T('<b>粉末最快、一大塊最慢</b>：切得越細，跟鹽酸接觸的表面積越大，H<sup>+</sup> 撞上固體的機會越多。先別下結論，等到最後看三支各收集了多少。', '<b>Powder is fastest, the lump slowest</b>: the finer it is, the more surface touches the acid and the more often H<sup>+</sup> hits the solid. Hold on: wait until the end to compare how much each collected.')
        : T('三支試管裝同質量的灰石（碳酸鈣），只有顆粒大小不同。按下開始，看哪一顆氣球先脹大。', 'Three tubes hold the same mass of limestone (calcium carbonate); only the particle size differs. Start and see which balloon inflates first.')}</div>`;
    },
    snapshot(S) { return { mode: S.mode, t: +S.t.toFixed(1), n: S.n, run: S.run, V: KS.map(K => +V(K.k, S.t).toFixed(1)) }; },
    draw(c, S) {
      if (S.mode === 'race') { C3.backdrop(c, {}); drawRace(c, S); } else { C3.backdrop(c, {}); drawCut(c, S); }
    }
  });
})();
