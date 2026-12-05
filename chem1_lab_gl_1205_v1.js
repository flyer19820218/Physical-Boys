/* ==================================================================
   chem1_lab_gl_1205_v1.js ｜ Tab 4「溫度影響」動手做：螢光棒泡在三杯不同溫度的水裡
   依賴：chem3_common_1203_v1.js（C3）、chem3_labkit_1203_v1.js（C3Lab.make）。key=gl、tab=tab4。
   螢光棒發光就是化學反應（化學發光）。溫度越高 → 反應越快 → 越亮，但原料用得越快、越早變暗。
   模型（與動畫「溫度影響」相同）：亮度 B(h) ＝ k·e^(−k·h/4)；k ＝ 0.35／1／3.2（0°C／25°C／60°C）；
     模擬 0～12 小時，真實 1 秒 ＝ 20 分鐘（1/3 小時）。
   版面：h2 → 小標 → 畫布 → 結果框 → 說明小字 → 操作鈕（AGENTS 3.5）。
   【示意／簡化（黃區）】① k 值 0.35／1／3.2 與「亮度＝k·e^(−kh/4)」為示意，不是螢光棒的實測曲線；
     ② 三支螢光棒的外觀、熱水蒸氣、冰塊只是裝飾；③ 無任何隨機。
   ================================================================== */
(function () {
  'use strict';
  if (typeof C3Lab === 'undefined' || typeof C3 === 'undefined' || typeof W5 === 'undefined') return;
  const T = C3Lab.T, COL = C3.COL, lerp = W5.lerp, TAU = Math.PI * 2;
  const TMAX = 12, SPD = 1 / 3;
  const KS = [
    { T: 0, k: 0.35, zh: '冰水 0°C', en: 'Ice water 0°C', w: '#9fd8ff', col: '#8fe9ff' },
    { T: 25, k: 1, zh: '室溫 25°C', en: 'Room 25°C', w: '#b8e6ff', col: '#b7ffb0' },
    { T: 60, k: 3.2, zh: '熱水 60°C', en: 'Hot water 60°C', w: '#ffd2b0', col: '#ffb070' }
  ];
  const B = (k, h) => k * Math.exp(-k * h / 4);
  const BASE = 360, CH = 190, CW = 120;
  const G = C3.graph(650, 150, 920, 410, TMAX, 3.3);

  function init() { return { run: false, h: 0, tt: 0 }; }

  C3Lab.make({
    key: 'gl', tab: 'tab4',
    titleZh: '動手做：螢光棒與溫度', titleEn: 'Hands-on: Glow Sticks and Temperature',
    subZh: '三支一樣的螢光棒，分別泡進冰水、室溫水、熱水，看誰最亮、誰最先變暗。',
    subEn: 'Three identical glow sticks go into ice water, room-temperature water and hot water. Which is brightest, and which fades first?',
    tipZh: '畫面上 1 秒 ＝ 20 分鐘，共 12 小時。亮度曲線是示意的簡化模型。',
    tipEn: '1 second on screen = 20 minutes, 12 hours in all. The brightness curve is a simplified model.',
    init,
    controls(S) {
      const goZh = S.run ? '⏸ 暫停' : S.h >= TMAX ? '▶ 再做一次' : S.h > 0 ? '▶ 繼續' : '✨ 折亮三支螢光棒，放進水裡';
      const goEn = S.run ? '⏸ Pause' : S.h >= TMAX ? '▶ Run again' : S.h > 0 ? '▶ Continue' : '✨ Snap three glow sticks into the water';
      return [{ kind: 'buttons', items: [
        { id: 'go', cls: 'green', zh: goZh, en: goEn, active: () => S.run, on: () => { if (S.h >= TMAX) { S.h = 0; } S.run = !S.run; } },
        { id: 'rs', cls: 'coral', zh: '🔄 重來', en: '🔄 Start over', on: () => { S.run = false; S.h = 0; } }
      ] }];
    },
    step(S, dt) {
      S.tt += dt;
      if (S.run) { S.h = Math.min(TMAX, S.h + dt * SPD); if (S.h >= TMAX) S.run = false; }
      return S.run || true;
    },
    result(S) {
      return `<div>${S.h > 3 ? T('熱水裡的<b>最亮，但最早變暗</b>；冰水裡的很暗，卻亮得最久。溫度高 → 反應快 → 單位時間放出的光多，原料也用得快。', 'The one in hot water is <b>brightest but fades first</b>; the one in ice water is dim but lasts longest. Higher temperature → faster reaction → more light per second, and the chemicals run out sooner.')
        : S.h > 0 ? T('螢光棒的光來自化學反應。溫度越高，<b>反應越快、越亮</b>。', 'A glow stick\'s light comes from a chemical reaction. The hotter it is, <b>the faster the reaction and the brighter the glow</b>.')
        : T('三支一樣的螢光棒，分別放進冰水、室溫水、熱水。畫面上 1 秒 ＝ 20 分鐘。', 'Three identical glow sticks go into ice water, room-temperature water and hot water. 1 second on screen = 20 minutes.')}</div>`;
    },
    snapshot(S) { return { h: +S.h.toFixed(2), run: S.run, B: KS.map(K => +B(K.k, S.h).toFixed(2)) }; },
    draw(c, S) {
      const t = S.tt, on = S.h > 0 || S.run;
      C3.backdrop(c, {});
      c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(0, BASE, 960, 8);
      KS.forEach((K, i) => {
        const x = 100 + i * 175, L = x - CW / 2, br = on ? B(K.k, S.h) : 0, a = Math.min(1, Math.pow(br / 2, 0.6));
        if (a > 0.01) W5.glow(c, x, BASE - 90, 120 + 60 * a, '#7dff8a', 0.55 * a);
        c.fillStyle = 'rgba(190,230,245,0.06)'; c.fillRect(L, BASE - CH, CW, CH);
        c.save(); c.globalAlpha = 0.18; c.fillStyle = K.w; c.fillRect(L + 2, BASE - CH + 30, CW - 4, CH - 32); c.restore();
        if (K.T === 0) { c.fillStyle = 'rgba(230,245,255,0.55)'; for (let q = 0; q < 4; q++) { W5.rr(c, L + 10 + q * 26, BASE - CH + 34 + (q % 2) * 10, 20, 18, 4); c.fill(); } }
        if (K.T === 60) for (let q = 0; q < 3; q++) { const p = (t * 0.5 + q / 3) % 1; c.strokeStyle = `rgba(230,240,245,${(0.35 * (1 - p)).toFixed(3)})`; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 20 + q * 20, BASE - CH + 10 - p * 40); c.quadraticCurveTo(x - 10 + q * 20, BASE - CH - 10 - p * 40, x - 20 + q * 20, BASE - CH - 30 - p * 40); c.stroke(); }
        c.save(); c.translate(x + 20, BASE - 12); c.rotate(-0.18);
        c.fillStyle = a > 0.01 ? `rgba(${Math.round(120 + 100 * a)},255,${Math.round(130 + 60 * a)},${(0.45 + 0.55 * a).toFixed(3)})` : 'rgba(170,200,170,0.5)';
        W5.rr(c, -9, -190, 18, 190, 9); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 1.5; c.stroke(); c.restore();
        c.strokeStyle = 'rgba(220,240,255,0.7)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(L, BASE - CH); c.lineTo(L, BASE); c.lineTo(L + CW, BASE); c.lineTo(L + CW, BASE - CH); c.stroke();
        C3.T(c, 1, T(K.zh, K.en), x, BASE + 38, COL.white, 22, 'center', false, 165);
        C3.T(c, 1, T('亮度', 'Brightness'), x, BASE + 82, COL.dim, 22, 'center', false, 150);
        C3.meterBar(c, x - 55, BASE + 94, 110, 16, Math.max(0.03, Math.min(1, br / 3.2)), '#7dff8a', {});
      });
      C3.panel(c, 570, 70, 370, 410, { bg: 'rgba(11,26,21,0.7)' });
      C3.graphAxes(c, G, { yLabel: T('亮度', 'Brightness'), yMaxW: 120 });
      C3.T(c, 1, T('經過時間（小時）', 'Time elapsed (h)'), (G.x0 + G.x1) / 2, G.yAxis + 52, COL.dim, 22, 'center', false, 270);
      for (const v of [0, 4, 8, 12]) C3.T(c, 1, v + 'h', G.X(v), G.yAxis + 24, COL.dim, 20, 'center', true);
      if (on) KS.forEach(K => { C3.plotCurve(c, G, h => B(K.k, h), 0, S.h, K.col, { lw: 4 }); W5.ball(c, G.X(S.h), G.Y(B(K.k, S.h)), 6, K.col); });
      KS.forEach((K, i) => C3.T(c, 1, K.T + '°C', 905, 110 + i * 28, K.col, 22, 'right', true, 80));
      C3.T(c, 1, T('經過 ', '') + S.h.toFixed(1) + T(' 小時', ' h elapsed'), 440, 56, COL.yellow, 24, 'center', false, 330);
    }
  });
})();
