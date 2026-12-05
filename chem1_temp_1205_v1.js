/* ==================================================================
   chem1_temp_1205_v1.js ｜ 溫度：每升 10°C，速率約加倍（cvs-temp，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。
   四步（steps [10,10,10,10]）：
     1 三支螢光棒入水 — 冰水 0°C／室溫 25°C／熱水 60°C 各一支；折亮瞬間：熱水的最亮、冰水的最暗；右側圖上標出起始亮度
     2 最亮的先暗 — 時間快轉 0→12 小時：亮度 B(h)＝k·e^(−k·h/4)（k：0.35／1／3.2），熱水最亮但最早暗，冰水暗但最久
     3 每升 10°C 約 ×2 — 20→60°C 五根長條 1、2、4、8、16，每升 10°C 長條加倍（相對 20°C）
     4 為什麼：能量夠的多了 — 20°C 與 30°C 兩盒分子：速度只快約 2%，高能分子（黃圈）卻由 3 顆變 6 顆
   【示意／簡化（黃區）】① 步驟 1、2 沿用原「螢光棒動手做」的模型與常數（k＝0.35：1：3.2 對應 0、25、60°C，1 秒＝約 1 小時）；
     該模型只描述「亮度與時間」，其升溫倍率並非每 10°C 剛好 ×2；
     ② 步驟 3 的「每升 10°C ×2」是一般經驗規則（室溫附近），長條以 20°C 為 1 作示意，不是螢光棒的實測；
     ③ 步驟 4 的 18 顆分子、高能 3→6 顆、「速度快約 2%」（√(303/293)≈1.017）為示意；
     ④ 冰塊與蒸氣為裝飾；不畫手；draw 為時間純函式。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const KS = [
    { T: 0, k: 0.35, x: 130, w: 'rgba(159,216,255,0.42)', n: L('冰水 0°C', 'Ice 0°C'), col: '#8fe9ff' },
    { T: 25, k: 1, x: 300, w: 'rgba(184,230,255,0.38)', n: L('室溫 25°C', 'Room 25°C'), col: '#b7ffb0' },
    { T: 60, k: 3.2, x: 470, w: 'rgba(255,178,128,0.42)', n: L('熱水 60°C', 'Hot 60°C'), col: '#ffb070' }
  ];
  const BOT = 360, BW = 130, BH = 190;
  const G = C3.graph(630, 150, 910, 380, 12, 3.3);
  const glB = (k, h) => k * Math.exp(-k * h / 4);

  function stick(c, x, bot, a, t, i) {
    c.save(); c.translate(x + 22, bot - 10); c.rotate(-0.18);
    if (a > 0.01) { W5.glow(c, 0, -90, 80 + 50 * a, '#7dff8a', 0.55 * a); }
    c.fillStyle = a > 0.01 ? 'rgba(' + Math.round(120 + 100 * a) + ',255,' + Math.round(130 + 60 * a) + ',' + (0.45 + 0.55 * a).toFixed(2) + ')' : 'rgba(170,200,170,0.5)';
    W5.rr(c, -9, -200, 18, 200, 9); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 1.5; c.stroke();
    c.restore();
  }
  /* 三只燒杯＋螢光棒；h＝經過小時；age＝折亮後秒數（<0 尚未折亮）；aLive＝整體淡入 */
  function rig(c, s, h, age, a) {
    KS.forEach((K, i) => {
      const g = C3.beaker(c, K.x, BOT, BW, BH, { a, level: 0.78, liq: K.w, t: s.t, wob: 1 });
      if (i === 0) C3.withA(c, a, () => { c.fillStyle = 'rgba(230,245,255,0.6)'; for (let q = 0; q < 3; q++) { W5.rr(c, K.x - 46 + q * 30, g.surfY - 6 + (q % 2) * 8, 24, 20, 4); c.fill(); } });
      if (i === 2) C3.withA(c, a * 0.8, () => {
        for (let q = 0; q < 3; q++) { const p = (((s.t * 0.5 + q / 3) % 1) + 1) % 1; c.strokeStyle = 'rgba(230,240,245,' + (0.4 * (1 - p)).toFixed(2) + ')'; c.lineWidth = 3; c.beginPath(); c.moveTo(K.x - 24 + q * 24, g.topY - 4 - p * 36); c.quadraticCurveTo(K.x - 14 + q * 24, g.topY - 24 - p * 36, K.x - 24 + q * 24, g.topY - 40 - p * 36); c.stroke(); }
      });
      const ramp = age < 0 ? 0 : ease(clamp01(age / 0.7)), br = glB(K.k, h) * ramp, ga = Math.min(1, Math.pow(br / 2, 0.6));
      C3.withA(c, a, () => stick(c, K.x, BOT, ga, s.t, i));
      if (age >= 0 && age < 0.5) C3.flash(c, K.x + 10, BOT - 150, (1 - age / 0.5) * a, COL.yellow, 44);
      T(c, a, K.n, K.x, BOT + 32, K.col, 22, 'center', false, 150);
      C3.meterBar(c, K.x - 55, BOT + 52, 110, 16, Math.min(1, br / 3.3), '#7dff8a', { a });
    });
  }
  function graph(c, a, h, drawn) {
    C3.graphAxes(c, G, { a, yLabel: L('亮度', 'Brightness'), size: 20 });
    T(c, a, L('時間（小時）', 'Time (h)'), (G.x0 + G.x1) / 2, G.yAxis + 46, COL.white, 20, 'center', false, 200);
    C3.withA(c, a, () => {
      c.fillStyle = COL.dim; c.font = W5.font(16, true); c.textAlign = 'center'; c.textBaseline = 'middle';
      [0, 4, 8, 12].forEach(v => c.fillText(String(v), G.X(v), G.yAxis + 20));
    });
    if (drawn) KS.forEach(K => { C3.plotCurve(c, G, hh => glB(K.k, hh), 0, h, K.col, { a, lw: 4 }); });
  }

  /* ---------- 1 三支螢光棒入水 ---------- */
  function step1(c, s) {
    const k = s.k, u = s.u, age = u < 3.0 ? -1 : u - 3.0;
    C3.backdrop(c, {});
    rig(c, s, 0, age, k);
    graph(c, C3.fin(s, 1, 4.0), 0, false);
    const ga = ease(seg(u, 4.0, 5.2));
    KS.forEach((K, i) => {
      const a = k * ease(seg(u, 4.4 + i * 0.7, 5.2 + i * 0.7)); if (a <= 0.02) return;
      C3.withA(c, a, () => { W5.glow(c, G.X(0), G.Y(K.k), 18, K.col, 0.6); W5.ball(c, G.X(0), G.Y(K.k), 7, K.col); });
      T(c, a, ['0°C', '25°C', '60°C'][i], G.X(0) + 20, G.Y(K.k) - 16 * (i === 0 ? -1 : 1) * (i === 0 ? 0.6 : 1), K.col, 20, 'left', true);
    });
    if (u < 3.0) C3.P(c, C3.fin(s, 1, 1.0), L('三支一樣的螢光棒，放進不同溫度的水', 'Identical glow sticks in water of different temperatures'), 480, 104, COL.white, 22, 'center', false, 860);
    else C3.P(c, ease(seg(u, 3.4, 4.0)), L('折亮！熱水裡的最亮', 'Crack! The hot one is brightest'), 480, 104, COL.yellow, 22, 'center', false, 620);
    C3.title(c, k, L('三支螢光棒入水', 'Three glow sticks in water'));
    C3.caption(c, C3.fin(s, 1, 6.6), L('溫度越高，化學反應越快，一開始就越亮', 'The hotter the water, the faster the reaction — and the brighter at the start'), COL.yellow, 504);
  }
  /* ---------- 2 最亮的先暗 ---------- */
  function step2(c, s) {
    const k = s.k, u = s.u, h = 12 * seg(u, 1.0, 8.5);
    C3.backdrop(c, {});
    rig(c, s, h, 5, k);
    graph(c, k, h, true);
    KS.forEach(K => { const a = k; C3.withA(c, a, () => { const x = G.X(h), y = G.Y(glB(K.k, h)); W5.glow(c, x, y, 16, K.col, 0.6); W5.ball(c, x, y, 6, K.col); }); });
    C3.P(c, k, L('經過 ' + h.toFixed(1) + ' 小時', 'After ' + h.toFixed(1) + ' h'), 770, 104, COL.yellow, 22, 'center', true, 240);
    C3.stamp(c, L('最亮的最早暗', 'Brightest fades first'), 770, 222, COL.coral, seg(u, 4.4, 5.1), k, 24, 280);
    C3.title(c, k, L('最亮的先暗', 'The brightest fades first'));
    C3.caption(c, C3.fin(s, 2, 8.6), L('熱水反應快、用光原料也快；冰水又暗又慢，卻亮得最久', 'Hot: fast and used up first. Ice: dim and slow, but it lasts longest'), COL.yellow, 504);
  }
  /* ---------- 3 每升 10°C 約 ×2 ---------- */
  function step3(c, s) {
    const k = s.k, u = s.u, BASE = 410, X0 = 150, PIT = 150, W = 80, UNIT = 18;
    C3.backdrop(c, {});
    C3.withA(c, k, () => { c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(80, BASE); c.lineTo(880, BASE); c.stroke(); });
    for (let i = 0; i < 5; i++) {
      const t0 = 0.8 + i * 1.4, g = ease(seg(u, t0, t0 + 0.9)), v = Math.pow(2, i), hh = UNIT * v * g, x = X0 + i * PIT;
      C3.withA(c, k, () => {
        const col = C3.mixHex ? C3.mixHex('#4dd2ff', '#ff6a3d', i / 4) : '#ffb347';
        c.fillStyle = col; W5.rr(c, x, BASE - hh, W, Math.max(hh, 2), 8); c.fill();
      });
      T(c, k, (20 + i * 10) + '°C', x + W / 2, BASE + 26, COL.white, 22, 'center', true);
      T(c, k * g, '×' + v, x + W / 2, BASE - hh - 22, COL.yellow, 26, 'center', true);
      if (i > 0) {
        const ga = k * ease(seg(u, t0 - 0.3, t0 + 0.2));
        C3.withA(c, ga, () => { W5.arrow(c, x - PIT + W + 8, BASE - UNIT * Math.pow(2, i - 1) - 40, x - 8, BASE - UNIT * Math.pow(2, i - 1) - 40, COL.yellow, 3, 10); });
        T(c, ga, '+10°C', x - (PIT - W) / 2, BASE - UNIT * Math.pow(2, i - 1) - 62, COL.yellow, 18, 'center', true);
      }
    }
    T(c, k, L('反應速率（以 20°C 為 ×1）', 'Rate (20°C = ×1)'), 480, 100, COL.white, 22, 'center', false, 560);
    C3.stamp(c, L('每升 10°C，約 ×2', 'Every +10°C ≈ ×2'), 270, 192, COL.coral, seg(u, 8.0, 8.7), k, 28, 360);
    C3.title(c, k, L('每升 10°C，速率約 ×2', 'Each +10°C roughly doubles the rate'));
    C3.caption(c, C3.fin(s, 3, 8.2), L('室溫附近的經驗規則：升 20°C 約 ×4，升 40°C 約 ×16', 'Rule of thumb near room temperature: +20°C ≈ ×4, +40°C ≈ ×16'), COL.yellow, 504);
  }
  /* ---------- 4 為什麼：能量夠的多了 ---------- */
  const NB = 18;
  function box(c, s, x0, hot, a) {
    const y0 = 130, x1 = x0 + 280, y1 = 390, nHi = hot ? 6 : 3, RD = 12;
    C3.withA(c, a, () => {
      c.fillStyle = hot ? 'rgba(255,128,64,0.10)' : 'rgba(77,210,255,0.10)'; W5.rr(c, x0 - 8, y0 - 8, x1 - x0 + 16, y1 - y0 + 16, 14); c.fill();
      c.lineWidth = 3; c.strokeStyle = hot ? 'rgba(255,128,64,0.7)' : 'rgba(77,210,255,0.7)'; c.stroke();
    });
    for (let i = 0; i < NB; i++) {
      const hi = i < nHi, sp = (hi ? 118 : 70 + 22 * hash(i)) * (hot ? 1.017 : 1);
      const p = C3.bounce(i + 40, s.t, x0 + RD, y0 + RD, x1 - RD, y1 - RD, sp);
      C3.withA(c, a, () => {
        if (hi) W5.glow(c, p.x, p.y, RD * 2.6, COL.yellow, 0.5);
        W5.ball(c, p.x, p.y, RD, hi ? COL.coral : COL.teal);
        if (hi) { c.strokeStyle = COL.yellow; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y, RD + 4, 0, TAU); c.stroke(); }
      });
    }
  }
  function step4(c, s) {
    const k = s.k, u = s.u;
    C3.backdrop(c, {});
    const a1 = k, a2 = k * ease(seg(u, 2.4, 3.2));
    box(c, s, 70, false, a1); box(c, s, 610, true, a2);
    T(c, a1, '20°C', 210, 112, COL.teal, 24, 'center', true);
    T(c, a2, '30°C', 750, 112, COL.coral, 24, 'center', true);
    C3.withA(c, a2, () => { W5.arrow(c, 420, 262, 540, 262, COL.yellow, 5, 14); });
    T(c, a2, '+10°C', 480, 234, COL.yellow, 22, 'center', true);
    const ca = C3.fin(s, 4, 4.2);
    C3.counter(c, 70, 436, 280, L('高能分子', 'High-energy'), '3 / ' + NB, COL.yellow, { a: ca, h: 44, size: 26 });
    C3.counter(c, 610, 436, 280, L('高能分子', 'High-energy'), '6 / ' + NB, COL.yellow, { a: ca * ease(seg(u, 4.8, 5.4)), h: 44, size: 26 });
    C3.P(c, C3.fin(s, 4, 6.0), L('分子只快了約 2%', 'Molecules only ~2% faster'), 480, 190, COL.teal, 22, 'center', false, 250);
    C3.stamp(c, L('能越過門檻的多了一倍', 'Twice as many clear the barrier'), 480, 335, COL.coral, seg(u, 6.6, 7.3), k, 22, 270);
    C3.title(c, k, L('為什麼：能量夠的多了', 'Why: more molecules are energetic enough'));
    C3.caption(c, C3.fin(s, 4, 7.6), L('升溫的關鍵不是跑得快一點，而是「能量夠」的分子數大增', 'What matters is not slightly faster molecules but many more with enough energy'), COL.yellow, 504);
  }

  W5.register('temp', {
    canvas: 'cvs-temp',
    steps: [10, 10, 10, 10],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
