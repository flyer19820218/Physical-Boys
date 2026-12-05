/* ==================================================================
   chem1_invt_1205_v1.js ｜ 反應速率與時間成反比：R ∝ 1/t（cvs-invt，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。
   數據沿用原「硫代硫酸鈉」動手做：遮住十字所需時間 30°C 15 s、40°C 8 s、50°C 4 s、60°C 2.2 s。
   四步（steps [10,10,10,10]）：
     1 四個溫度各做一次 — 四個「往下看」的圓形視野依序進行，各自在 15、8、4、2.2 s 把十字遮住，下方記下 t
     2 溫度越高，t 越短 — 四條橫條（長度∝t）：15、8、4、2.2 s，標示每升 10°C，t 約減半
     3 速率 R ∝ 1/t — 說明「遮住同樣的十字＝生成同樣多的硫」；四根長條畫 1/t：0.067、0.125、0.25、0.45，標示每升 10°C 約 ×2
     4 畫出 1/t－溫度圖 — 四個點與平滑曲線，曲線越來越陡（30→40°C 只升 0.058，50→60°C 升 0.205）
   【示意／簡化（黃區）】① 四個 t 值沿用原動手做常數；② 步驟 1 為了演示把四次實驗用 2 秒左右的動畫依序呈現，
     畫面時間是壓縮的，停錶上的讀數是真實的 t；③ 步驟 4 的平滑曲線是 1/t＝0.0667·e^(0.064(T−30)) 的指數擬合，示意趨勢，
     四個點是實際數據；④ 不畫手；draw 為時間純函式。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const TS = [30, 40, 50, 60], TT = [15, 8, 4, 2.2], TC = ['#4dd2ff', '#7fe3a1', '#ffb347', '#ff6a3d'];
  const inv = TT.map(t => 1 / t);
  const fmt = v => v < 0.1 ? v.toFixed(3) : (v < 0.3 ? v.toFixed(3).replace(/0$/, '') : v.toFixed(2));

  function mini(c, cx, cy, R, p, done, a, col) {
    C3.withA(c, a, () => {
      c.fillStyle = '#f5f4ee'; W5.rr(c, cx - R - 6, cy - R - 6, 2 * R + 12, 2 * R + 12, 10); c.fill();
      c.strokeStyle = '#1b1f20'; c.lineWidth = R * 0.13; c.lineCap = 'round';
      c.beginPath(); c.moveTo(cx - R * 0.58, cy); c.lineTo(cx + R * 0.58, cy); c.moveTo(cx, cy - R * 0.58); c.lineTo(cx, cy + R * 0.58); c.stroke();
      if (p > 0) {
        const o = done ? 1 : Math.min(1, Math.pow(p, 1.4));
        const gr = c.createRadialGradient(cx, cy, 0, cx, cy, R); gr.addColorStop(0, 'rgba(246,236,168,' + o.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(236,222,128,' + o.toFixed(3) + ')');
        c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
        c.fillStyle = '#ffe066';
        for (let j = 0; j < 60; j++) {
          const born = j / 60 * 0.9; if (p < born) continue;
          const an = hash(j * 2.9 + 1) * TAU, r = Math.sqrt(hash(j * 4.7 + 2)) * (R - 4), al = clamp01((p - born) / 0.12) * 0.8;
          c.globalAlpha = a * al; c.beginPath(); c.arc(cx + r * Math.cos(an), cy + r * Math.sin(an), 1.2 + 2 * hash(j * 6.1 + 3), 0, TAU); c.fill();
        }
        c.globalAlpha = a;
      }
      c.lineWidth = 4; c.strokeStyle = col; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
    });
  }

  /* ---------- 1 ---------- */
  function step1(c, s) {
    const k = s.k, u = s.u, XS = [130, 345, 560, 775], R = 76, CY = 270;
    C3.backdrop(c, {});
    for (let i = 0; i < 4; i++) {
      const t0 = 1.0 + i * 2.1, p = seg(u, t0, t0 + 1.7), done = p >= 1;
      const a = k * ease(seg(u, 0.2 + i * 0.1, 0.8 + i * 0.1));
      mini(c, XS[i], CY, R, p, done, a, TC[i]);
      P(c, a, TS[i] + '°C', XS[i], CY - R - 40, TC[i], 24, 'center', true, 120);
      const shown = done ? TT[i] : TT[i] * p;
      T(c, a * ease(seg(u, t0 - 0.2, t0 + 0.2)), (p > 0 ? shown.toFixed(1) : '0.0') + ' s', XS[i], CY + R + 36, done ? TC[i] : COL.dim, 28, 'center', true, 150);
      if (done) { C3.stamp(c, L('t ＝ ' + TT[i] + ' s', 't = ' + TT[i] + ' s'), XS[i], CY + R + 84, TC[i], seg(u, t0 + 1.7, t0 + 2.1), k, 22, 190); }
    }
    C3.title(c, k, L('四個溫度各做一次', 'One run at each of four temperatures'));
    C3.caption(c, C3.fin(s, 1, 8.6), L('每次都遮住同樣的十字，溫度越高，十字消失得越快', 'Each run hides the same cross — the hotter, the faster it vanishes'), COL.yellow, 504);
  }
  /* ---------- 2 ---------- */
  function step2(c, s) {
    const k = s.k, u = s.u, X0 = 200, SC = 36, ROW = [150, 232, 314, 396];
    C3.backdrop(c, {});
    for (let i = 0; i < 4; i++) {
      const t0 = 0.6 + i * 1.3, g = ease(seg(u, t0, t0 + 1.0)), w = TT[i] * SC * g;
      T(c, k, TS[i] + '°C', 150, ROW[i], TC[i], 26, 'right', true, 90);
      C3.withA(c, k, () => {
        c.fillStyle = 'rgba(246,243,234,0.08)'; W5.rr(c, X0, ROW[i] - 24, 15 * SC, 48, 10); c.fill();
        c.fillStyle = TC[i]; W5.rr(c, X0, ROW[i] - 24, Math.max(w, 4), 48, 10); c.fill();
      });
      T(c, k * g, 't ＝ ' + TT[i] + ' s', X0 + w + 14, ROW[i], COL.white, 26, 'left', true, 160);
      if (i > 0) {
        const ga = k * ease(seg(u, t0 + 0.7, t0 + 1.3));
        T(c, ga, L('↓ 約 ÷ 2', '↓ about ÷ 2'), 820, (ROW[i] + ROW[i - 1]) / 2, COL.yellow, 24, 'center', true, 150);
      }
    }
    T(c, k, L('遮住十字所需時間 t', 'Time t to hide the cross'), 480, 100, COL.white, 22, 'center', false, 500);
    C3.stamp(c, L('每升 10°C，t 約減半', 'Each +10°C halves t'), 600, 450, COL.coral, seg(u, 6.4, 7.1), k, 28, 360);
    C3.title(c, k, L('溫度越高，t 越短', 'Hotter, shorter t'));
    C3.caption(c, C3.fin(s, 2, 7.6), L('每升高 10°C，遮住十字的時間大約變成一半', 'Every 10°C rise cuts the time to about half'), COL.yellow, 504);
  }
  /* ---------- 3 ---------- */
  function step3(c, s) {
    const k = s.k, u = s.u, BASE = 410, XS = [500, 620, 740, 860], SC = 600;
    C3.backdrop(c, {});
    C3.panel(c, 40, 100, 330, 330, { bg: 'rgba(11,26,21,0.78)', a: k });
    mini(c, 105, 190, 40, 1, true, k * ease(seg(u, 0.4, 1.0)), COL.yellow);
    T(c, k * ease(seg(u, 0.8, 1.4)), L('遮住同樣的十字', 'Hide the same cross'), 270, 190, COL.white, 22, 'center', false, 200);
    T(c, k * ease(seg(u, 1.8, 2.4)), L('＝ 生成同樣多的硫', '= the same amount of sulfur'), 205, 258, COL.yellow, 22, 'center', false, 290);
    T(c, k * ease(seg(u, 3.0, 3.6)), L('所以：時間越短', 'So: shorter time'), 205, 318, COL.white, 22, 'center', false, 290);
    T(c, k * ease(seg(u, 3.6, 4.2)), L('→ 速率越快', '→ faster rate'), 205, 358, COL.white, 22, 'center', false, 290);
    C3.stamp(c, 'R ∝ 1/t', 205, 404, COL.coral, seg(u, 4.6, 5.3), k, 30, 240);
    C3.withA(c, k, () => { c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(450, BASE); c.lineTo(910, BASE); c.stroke(); });
    for (let i = 0; i < 4; i++) {
      const t0 = 1.2 + i * 1.0, g = ease(seg(u, t0, t0 + 0.9)), h = inv[i] * SC * g;
      C3.withA(c, k, () => { c.fillStyle = TC[i]; W5.rr(c, XS[i] - 36, BASE - h, 72, Math.max(h, 3), 8); c.fill(); });
      T(c, k, TS[i] + '°C', XS[i], BASE + 26, TC[i], 22, 'center', true);
      T(c, k * g, fmt(inv[i]), XS[i], BASE - h - 22, COL.white, 24, 'center', true, 100);
    }
    T(c, k, '1/t（1/s）', 560, 112, COL.white, 22, 'center', true, 220);
    C3.title(c, k, L('速率 R ∝ 1/t', 'Rate R ∝ 1/t'));
    C3.caption(c, C3.fin(s, 3, 7.0), L('反應量相同，時間減半，速率就加倍：1/t 每升 10°C 約 ×2', 'Same amount reacts: half the time means double the rate — 1/t roughly doubles per 10°C'), COL.yellow, 504);
  }
  /* ---------- 4 ---------- */
  const G = C3.graph(130, 140, 820, 410, 40, 0.5);   /* τ ＝ T − 25 */
  const fit = T0 => 0.0667 * Math.exp(0.064 * (T0 - 30));
  function step4(c, s) {
    const k = s.k, u = s.u;
    C3.backdrop(c, {});
    C3.graphAxes(c, G, { a: k, yLabel: L('1/t（1/s）', '1/t (1/s)'), size: 22 });
    T(c, k, L('溫度（°C）', 'Temperature (°C)'), G.x1 - 20, G.yAxis + 50, COL.white, 22, 'right', false, 220);
    C3.withA(c, k, () => {
      c.fillStyle = COL.dim; c.font = W5.font(18, true); c.textAlign = 'center'; c.textBaseline = 'middle';
      TS.forEach(v => c.fillText(String(v), G.X(v - 25), G.yAxis + 20));
      [0.1, 0.2, 0.3, 0.4, 0.5].forEach(v => { c.textAlign = 'right'; c.fillText(v.toFixed(1), G.x0 - 8, G.Y(v)); });
    });
    const p = ease(seg(u, 3.0, 5.4));
    C3.plotCurve(c, G, tau => fit(tau + 25), 0, lerp(0, 40, p), '#ffe066', { a: k * ease(seg(u, 3.0, 3.4)), lw: 4, dash: [9, 7] });
    for (let i = 0; i < 4; i++) {
      const a = k * ease(seg(u, 0.6 + i * 0.6, 1.2 + i * 0.6)); if (a <= 0.02) continue;
      const x = G.X(TS[i] - 25), y = G.Y(inv[i]);
      C3.withA(c, a, () => { W5.glow(c, x, y, 20, TC[i], 0.6); W5.ball(c, x, y, 9, TC[i]); });
      T(c, a, fmt(inv[i]), x - 14, y - 22, TC[i], 20, 'right', true, 90);
    }
    /* 兩段斜率：30→40 與 50→60 */
    const sa = ease(seg(u, 5.8, 6.6)) * k, sb = ease(seg(u, 7.0, 7.8)) * k;
    function tri(i0, i1, a, lab) {
      const x0 = G.X(TS[i0] - 25), y0 = G.Y(inv[i0]), x1 = G.X(TS[i1] - 25), y1 = G.Y(inv[i1]);
      C3.withA(c, a, () => {
        c.strokeStyle = COL.white; c.lineWidth = 2.5; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x1, y1); c.stroke(); c.setLineDash([]);
      });
      T(c, a, lab, x1 + 12, (y0 + y1) / 2 + 8, COL.white, 20, 'left', true, 120);
    }
    tri(0, 1, sa, '+' + (inv[1] - inv[0]).toFixed(3));
    tri(2, 3, sb, '+' + (inv[3] - inv[2]).toFixed(3));
    C3.stamp(c, L('越來越陡', 'Steeper and steeper'), 330, 190, COL.coral, seg(u, 8.0, 8.7), k, 30, 300);
    C3.title(c, k, L('畫出 1/t－溫度圖', 'Plot 1/t against temperature'));
    C3.caption(c, C3.fin(s, 4, 8.6), L('同樣升高 10°C，後面的速率增加得比前面多：曲線越來越陡', 'The same 10°C rise adds more rate later on, so the curve steepens'), COL.yellow, 504);
  }

  W5.register('invt', {
    canvas: 'cvs-invt',
    steps: [10, 10, 10, 10],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
