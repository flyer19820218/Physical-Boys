/* ==================================================================
   chem1_dist_1205_v1.js ｜ 動能分布曲線與活化能 Ea（資優加強，cvs-dist，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。
   物理模型沿用原「動能分布曲線動手做」：氣體分子動能分布 f(E,T)＝2/√π·(kT)^(−3/2)·√E·e^(−E/kT)，
   活化能 Ea＝3.0 kcal/mol，R＝1.987×10⁻³ kcal/(mol·K)，右邊面積（E ≥ Ea）＝erfc(√x)＋2√(x/π)e^(−x)，x＝Ea/kT。
   四步（steps [10,10,10,10]）：
     1 低溫曲線 T₁ — 畫出 0°C 的曲線：峰在左、尾巴長；曲線下面積＝分子總數（畫面標示）
     2 活化能門檻 Ea — 黃色虛線落在 Ea＝3.0；Ea 右邊那一小塊（珊瑚色）＝能反應的分子，顯示約 1%
     3 高溫曲線 T₂ — 溫度由 0 升到 100°C，曲線連續變矮、變寬、右移；T₁ 留成虛線；右邊面積由約 1% 長到約 4%；標示「兩條曲線下面積相等」
     4 門檻右邊暴增 — 兩條曲線的右尾並排；兩根長條比較（T₁、T₂）；標示約 4 倍
   【示意／簡化（黃區）】① 百分比由上述公式即時算出（0°C 約 1.1%、100°C 約 4.4%），與原動手做頁同一模型；
     ② 以 0°C 與 100°C 為例（原頁預設 0、100、200°C 三檔）；③ 縱軸比例（峰高）為示意，不標數值；
     ④ 為資優加強內容，Ea＝3.0 kcal/mol 為課本簡報的例子；不畫手；draw 為時間純函式。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg;
  const L = C3.L, T = C3.T, P = C3.P;
  const EA = 3.0, RG = 1.987e-3, EMAX = 8, COLD = '#8fe9ff', HOT = '#ff8040';
  function erfc(x) { const t = 1 / (1 + 0.3275911 * x), y = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))); return y * Math.exp(-x * x); }
  const kT = Tc => RG * (Tc + 273.15);
  const fE = (E, Tc) => { const k = kT(Tc); return 2 / Math.sqrt(Math.PI) * Math.pow(k, -1.5) * Math.sqrt(E) * Math.exp(-E / k); };
  const frac = Tc => { const x = EA / kT(Tc); return erfc(Math.sqrt(x)) + 2 * Math.sqrt(x / Math.PI) * Math.exp(-x); };
  const G = { x0: 90, x1: 650, yAxis: 430, yTop: 130 };
  const PEAK = fE(kT(0) / 2, 0) * 1.08;
  const gx = E => G.x0 + (G.x1 - G.x0) * E / EMAX, gy = f => G.yAxis - (G.yAxis - G.yTop) * f / PEAK;
  const f0 = frac(0), f100 = frac(100), pct = v => (v * 100).toFixed(1) + '%';

  function axes(c, a) {
    C3.withA(c, a, () => {
      c.strokeStyle = 'rgba(246,243,234,0.85)'; c.fillStyle = 'rgba(246,243,234,0.85)'; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(G.x0, G.yTop - 20); c.lineTo(G.x0, G.yAxis); c.lineTo(G.x1 + 16, G.yAxis); c.stroke();
      c.beginPath(); c.moveTo(G.x0, G.yTop - 30); c.lineTo(G.x0 - 7, G.yTop - 16); c.lineTo(G.x0 + 7, G.yTop - 16); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(G.x1 + 28, G.yAxis); c.lineTo(G.x1 + 14, G.yAxis - 7); c.lineTo(G.x1 + 14, G.yAxis + 7); c.closePath(); c.fill();
    });
    T(c, a, L('分子數', 'Molecules'), G.x0 + 14, G.yTop - 36, COL.white, 22, 'left', false, 140);
    T(c, a, L('動能', 'Kinetic energy'), G.x1 - 10, G.yAxis + 30, COL.white, 22, 'right', false, 200);
  }
  function curve(c, Tc, col, a, o) {
    o = o || {}; const e1 = o.e1 == null ? EMAX : o.e1;
    C3.withA(c, a, () => {
      c.beginPath();
      const n = Math.max(2, Math.ceil(240 * e1 / EMAX));
      for (let i = 0; i <= n; i++) { const E = e1 * i / n, x = gx(E), y = gy(fE(E, Tc)); i ? c.lineTo(x, y) : c.moveTo(x, y); }
      if (o.fill) { c.save(); c.lineTo(gx(e1), G.yAxis); c.lineTo(gx(0), G.yAxis); c.closePath(); c.fillStyle = o.fill; c.fill(); c.restore(); c.beginPath(); for (let i = 0; i <= n; i++) { const E = e1 * i / n, x = gx(E), y = gy(fE(E, Tc)); i ? c.lineTo(x, y) : c.moveTo(x, y); } }
      if (o.dash) c.setLineDash(o.dash);
      c.strokeStyle = col; c.lineWidth = o.lw || 4.5; c.lineJoin = 'round'; c.stroke();
    });
  }
  function tail(c, Tc, col, a) {
    C3.withA(c, a, () => {
      c.beginPath(); c.moveTo(gx(EA), G.yAxis);
      for (let i = 0; i <= 120; i++) { const E = EA + (EMAX - EA) * i / 120; c.lineTo(gx(E), gy(fE(E, Tc))); }
      c.lineTo(gx(EMAX), G.yAxis); c.closePath(); c.fillStyle = col; c.fill();
    });
  }
  function eaLine(c, a, p) {
    C3.withA(c, a, () => {
      const y = lerp(G.yTop - 10, G.yAxis, p);
      c.setLineDash([8, 6]); c.strokeStyle = COL.yellow; c.lineWidth = 3; c.beginPath(); c.moveTo(gx(EA), G.yTop - 10); c.lineTo(gx(EA), y); c.stroke(); c.setLineDash([]);
    });
    P(c, a, L('活化能 Ea', 'Ea threshold'), gx(EA) + 14, G.yTop - 6, COL.yellow, 22, 'left', false, 230);
  }
  /* 放大視窗：只看 E ≥ Ea 的右尾，縱軸放大（比例由程式算出並標在視窗上） */
  const IX0 = 392, IX1 = 650, IYB = 402, IH = 100, IYT = 262;
  const MAG = (IH / fE(EA, 100)) / ((G.yAxis - G.yTop) / PEAK);
  function inset(c, a, list) {
    if (a <= 0.02) return;
    C3.withA(c, a, () => {
      c.fillStyle = 'rgba(11,26,21,0.88)'; W5.rr(c, IX0 - 22, IYT - 40, IX1 - IX0 + 36, IYB - IYT + 66, 12); c.fill();
      c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.35)'; c.stroke();
      c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(IX0, IYB); c.lineTo(IX1, IYB); c.stroke();
      c.setLineDash([6, 5]); c.strokeStyle = COL.yellow; c.lineWidth = 2.5; c.beginPath(); c.moveTo(IX0, IYT - 8); c.lineTo(IX0, IYB); c.stroke(); c.setLineDash([]);
      list.forEach(q => {
        const X = E => IX0 + (IX1 - IX0) * (E - EA) / (EMAX - EA), Y = Tc => E => IYB - IH * fE(E, Tc) / fE(EA, 100);
        c.beginPath(); c.moveTo(IX0, IYB);
        for (let i = 0; i <= 80; i++) { const E = EA + (EMAX - EA) * i / 80; c.lineTo(X(E), Y(q.Tc)(E)); }
        c.lineTo(IX1, IYB); c.closePath(); c.fillStyle = q.fill; c.fill();
        c.beginPath(); for (let i = 0; i <= 80; i++) { const E = EA + (EMAX - EA) * i / 80; i ? c.lineTo(X(E), Y(q.Tc)(E)) : c.moveTo(X(E), Y(q.Tc)(E)); }
        c.strokeStyle = q.col; c.lineWidth = 3.5; c.stroke();
      });
    });
    T(c, a, L('放大 Ea 右邊（縱軸 ×' + Math.round(MAG) + '）', 'Zoom beyond Ea (y-axis ×' + Math.round(MAG) + ')'), (IX0 + IX1) / 2, IYT - 20, COL.white, 20, 'center', false, 270);
    T(c, a, 'Ea', IX0 + 4, IYB + 18, COL.yellow, 20, 'left', true);
  }
  function panel(c, a, lines) {
    C3.panel(c, 690, 96, 240, 340, { bg: 'rgba(11,26,21,0.78)', a });
    lines.forEach(l => { if (l) T(c, a * (l.a == null ? 1 : l.a), l.t, 810, l.y, l.col || COL.white, l.size || 22, 'center', !!l.mono, 215); });
  }

  /* ---------- 1 低溫曲線 T₁ ---------- */
  function step1(c, s) {
    const k = s.k, u = s.u, p = ease(seg(u, 0.8, 3.4));
    C3.backdrop(c, {});
    axes(c, k);
    curve(c, 0, COLD, k, { e1: EMAX * p, fill: 'rgba(143,233,255,0.12)' });
    const pe = kT(0) / 2;
    C3.withA(c, k * ease(seg(u, 3.4, 4.0)), () => { W5.glow(c, gx(pe), gy(fE(pe, 0)), 18, COL.yellow, 0.6); W5.ball(c, gx(pe), gy(fE(pe, 0)), 7, COL.yellow); });
    P(c, ease(seg(u, 3.8, 4.4)) * k, L('最多的分子：動能不高', 'Most molecules: low energy'), gx(pe) + 200, gy(fE(pe, 0)) - 26, COL.yellow, 22, 'center', false, 330);
    P(c, ease(seg(u, 5.4, 6.0)) * k, L('曲線下的面積＝分子總數', 'Area under the curve = all molecules'), gx(3.6), gy(0.16 * PEAK), COL.white, 22, 'center', false, 380);
    T(c, k * ease(seg(u, 2.0, 2.6)), L('T₁ ＝ 0°C', 'T₁ = 0°C'), gx(0.9), gy(fE(0.45, 0)) - 6, COLD, 26, 'left', true, 160);
    panel(c, k, [
      { t: L('橫軸：分子動能', 'x: kinetic energy'), y: 140 }, { t: L('縱軸：分子數', 'y: molecules'), y: 190 },
      { t: L('一條曲線', 'One curve'), y: 262, col: COL.dim, size: 20, a: ease(seg(u, 4.6, 5.2)) },
      { t: L('＝ 所有分子', '= all molecules'), y: 300, col: COLD, a: ease(seg(u, 5.0, 5.6)) },
      { t: L('的動能分布', 'and their energies'), y: 338, col: COL.dim, size: 20, a: ease(seg(u, 5.4, 6.0)) }
    ]);
    C3.title(c, k, L('低溫曲線 T₁', 'Cold curve T₁'));
    C3.caption(c, C3.fin(s, 1, 6.8), L('低溫時多數分子動能偏低，曲線高聳而狹窄，右邊拖著細長的尾巴', 'When cold the curve is tall and narrow, with a thin tail to the right'), COL.yellow, 504);
  }
  /* ---------- 2 活化能門檻 ---------- */
  function step2(c, s) {
    const k = s.k, u = s.u;
    C3.backdrop(c, {});
    axes(c, k);
    curve(c, 0, COLD, k, { fill: 'rgba(143,233,255,0.12)' });
    T(c, k, L('T₁ ＝ 0°C', 'T₁ = 0°C'), gx(0.9), gy(fE(0.45, 0)) - 6, COLD, 26, 'left', true, 160);
    eaLine(c, k * ease(seg(u, 0.6, 1.2)), ease(seg(u, 0.8, 2.2)));
    const ta = ease(seg(u, 2.6, 3.8));
    tail(c, 0, 'rgba(255,128,64,0.75)', k * ta);
    inset(c, k * ease(seg(u, 3.4, 4.2)), [{ Tc: 0, col: COLD, fill: 'rgba(255,128,64,0.7)' }]);
    P(c, ease(seg(u, 5.0, 5.6)) * k, L('跨過門檻 → 才能反應', 'Over the barrier → can react'), 520, 196, COL.coral, 22, 'center', false, 300);
    panel(c, k, [
      { t: L('能反應的分子', 'Can react'), y: 150, col: COL.dim, size: 22 },
      { t: pct(f0), y: 214, col: COL.coral, size: 52, mono: true, a: ta },
      { t: L('＝ Ea 右邊的面積', '= area right of Ea'), y: 280, col: COL.white, size: 22, a: ta },
      { t: L('其餘都能量不夠', 'The rest lack energy'), y: 340, col: COL.dim, size: 20, a: ease(seg(u, 5.6, 6.2)) }
    ]);
    C3.title(c, k, L('活化能門檻 Ea', 'The activation-energy threshold Ea'));
    C3.caption(c, C3.fin(s, 2, 6.8), L('只有動能超過 Ea 的分子才有機會發生有效碰撞，低溫時只佔很少的一小塊', 'Only molecules above Ea can collide effectively — a small sliver when cold'), COL.yellow, 504);
  }
  /* ---------- 3 高溫曲線 T₂ ---------- */
  function step3(c, s) {
    const k = s.k, u = s.u, m = ease(seg(u, 1.0, 5.4)), Tc = lerp(0, 100, m), fr = frac(Tc);
    C3.backdrop(c, {});
    axes(c, k);
    curve(c, 0, COLD, k, { dash: [8, 7], lw: 3 });
    eaLine(c, k, 1);
    curve(c, Tc, HOT, k, { lw: 5 });
    T(c, k, L('T₁ ＝ 0°C（虛線）', 'T₁ = 0°C (dashed)'), gx(0.5), gy(fE(0.6, 0)) - 30, COLD, 22, 'left', false, 230);
    inset(c, k, [{ Tc: 0, col: COLD, fill: 'rgba(143,233,255,0.28)' }, { Tc: Tc, col: HOT, fill: 'rgba(255,128,64,0.55)' }]);
    P(c, k, L('T ＝ ' + Math.round(Tc) + '°C', 'T = ' + Math.round(Tc) + '°C'), 610, 100, HOT, 24, 'center', true, 200);
    P(c, ease(seg(u, 5.6, 6.2)) * k, L('變矮、變寬、右移', 'Lower, wider, shifted right'), 500, 162, COL.white, 22, 'center', false, 270);
    P(c, ease(seg(u, 6.8, 7.4)) * k, L('兩條曲線下面積相等', 'Equal areas under both curves'), 500, 200, COL.yellow, 22, 'center', false, 270);
    panel(c, k, [
      { t: L('能反應的分子', 'Can react'), y: 150, col: COL.dim },
      { t: pct(fr), y: 214, col: COL.coral, size: 52, mono: true },
      { t: L('0°C 時：', 'At 0°C: ') + pct(f0), y: 280, col: COLD, size: 22, mono: true },
      { t: L('分子總數不變', 'Same total molecules'), y: 340, col: COL.dim, size: 20, a: ease(seg(u, 6.8, 7.4)) }
    ]);
    C3.title(c, k, L('高溫曲線 T₂', 'Hot curve T₂'));
    C3.caption(c, C3.fin(s, 3, 7.4), L('升溫時分子總數不變，曲線變矮變寬並往高能區移動，Ea 右邊面積跟著變大', 'Heating keeps the molecule count; the curve flattens and shifts, and the area beyond Ea grows'), COL.yellow, 504);
  }
  /* ---------- 4 門檻右邊暴增 ---------- */
  function step4(c, s) {
    const k = s.k, u = s.u;
    C3.backdrop(c, {});
    axes(c, k);
    curve(c, 0, COLD, k, { dash: [8, 7], lw: 3 });
    curve(c, 100, HOT, k, { lw: 5 });
    eaLine(c, k, 1);
        inset(c, k, [{ Tc: 0, col: COLD, fill: 'rgba(143,233,255,0.45)' }, { Tc: 100, col: HOT, fill: 'rgba(255,128,64,0.4)' }]);
    T(c, k * ease(seg(u, 0.8, 1.4)), 'T₁ 0°C', IX0 + 150, IYB - 26, COLD, 20, 'left', true, 100);
    T(c, k * ease(seg(u, 1.8, 2.4)), 'T₂ 100°C', IX0 + 80, IYB - 76, HOT, 20, 'left', true, 140);
    C3.panel(c, 690, 96, 240, 340, { bg: 'rgba(11,26,21,0.78)', a: k });
    const BH = 190, BASE = 400, bx = [730, 840], hs = [f0, f100], cols = [COLD, HOT], names = ['T₁', 'T₂'];
    for (let i = 0; i < 2; i++) {
      const g = ease(seg(u, 3.0 + i * 1.4, 4.6 + i * 1.4)), hh = BH * (hs[i] / 0.06) * g;
      C3.withA(c, k, () => {
        c.fillStyle = 'rgba(246,243,234,0.1)'; W5.rr(c, bx[i], BASE - BH, 70, BH, 8); c.fill();
        c.fillStyle = cols[i]; W5.rr(c, bx[i], BASE - hh, 70, Math.max(hh, 2), 8); c.fill();
        c.strokeStyle = 'rgba(246,243,234,0.5)'; c.lineWidth = 2; W5.rr(c, bx[i], BASE - BH, 70, BH, 8); c.stroke();
      });
      T(c, k, names[i], bx[i] + 35, BASE + 20, cols[i], 22, 'center', true);
      T(c, k * g, pct(hs[i] * g), bx[i] + 35, BASE - hh - 18, cols[i], 22, 'center', true, 100);
    }
    T(c, k, L('Ea 右邊的面積', 'Area right of Ea'), 810, 124, COL.white, 20, 'center', false, 220);
    C3.stamp(c, L('約 ' + (f100 / f0).toFixed(1) + ' 倍', '≈ ' + (f100 / f0).toFixed(1) + '×'), 540, 186, COL.coral, seg(u, 6.4, 7.1), k, 32, 240);
    C3.title(c, k, L('門檻右邊暴增', 'Beyond Ea the area soars'));
    C3.caption(c, C3.fin(s, 4, 7.6), L('只升溫 100°C，能反應的分子就增加好幾倍，這就是升溫讓反應變快的原因', 'Heating by 100°C multiplies the molecules able to react — that is why heat speeds reactions up'), COL.yellow, 504);
  }

  W5.register('dist', {
    canvas: 'cvs-dist',
    steps: [10, 10, 10, 10],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
