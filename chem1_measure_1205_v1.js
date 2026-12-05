/* ==================================================================
   chem1_measure_1205_v1.js ｜ 怎麼量反應速率：鎂帶＋稀鹽酸（cvs-measure，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。
   畫面：左上＝注射筒（收集 H₂，活塞隨體積外移）；左下＝錐形瓶（稀鹽酸＋鎂帶＋氣泡）；
         中間＝碼錶與體積讀數；右＝「生成氣體體積－時間」圖。
   模型（與舊版實驗台一致）：V(t) = 60·(1 − e^(−t/14)) mL，t 0～60 s；前 10 s 平均速率 3.06 mL/s，40～50 s 只剩 0.18 mL/s。
   四步（steps [9,9,10,10]）：
     1 鎂帶冒出氫氣 — 塞子塞上、氣泡從鎂帶冒出、導管把氣體送進注射筒（碼錶 0→10 s 示意）
     2 注射筒計體積、碼錶計時 — 整個 0→60 s 快轉，圖上一路畫出 V－t 曲線
     3 速率＝體積÷時間 — 前 10 s：ΔV、Δt 標出，算出 30.6 mL ÷ 10 s ＝ 3.06 mL/s
     4 越來越慢 — 40～50 s：鎂帶變短、氣泡變少；同樣 10 s 只多 1.8 mL，0.18 mL/s，曲線已很平
   【示意／簡化（黃區）】① 時間壓縮（1 秒畫面＝約 7～10 秒實驗）；② V(t) 為示意指數曲線，不代表真實的鎂帶用量；
     ③ 反應式 Mg ＋ 2HCl → MgCl₂ ＋ H₂↑ 只作示意，反應完全結束的時間、鎂帶長度變化不按真實比例；④ 不畫手。
   draw 為時間純函式。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;

  const VMAX = 60, TAU_K = 14, TMAX = 60;
  const V = t => VMAX * (1 - Math.exp(-t / TAU_K));
  const RATE = t => (VMAX / TAU_K) * Math.exp(-t / TAU_K);
  const VA = V(10), RA = VA / 10, VB = V(50) - V(40), RB = VB / 10;
  const G = C3.graph(600, 150, 900, 400, TMAX, 62);
  const H2COL = '#ffe066', MGCOL = '#cfd8dc';

  const FX = 170, FBOT = 440, FW = 180, FH = 170;      /* 錐形瓶 */
  const SYX = 128, SYY = 148, SYL = 320, SYD = 58;     /* 注射筒 */

  function apparatus(c, s, ts, o) {
    const t = s.t, flask = C3.flask(c, FX, FBOT, FW, FH, { level: 0.5, t, stopper: o.stopper == null ? 1 : o.stopper, liq: W5.rgba(COL.teal, 0.2) });
    const frac = V(ts) / VMAX;
    /* 鎂帶（越用越短） */
    const len = lerp(96, 12, clamp01(frac / 0.9));
    c.save(); c.fillStyle = MGCOL; W5.rr(c, FX - 60, FBOT - 24, len, 11, 4); c.fill(); c.strokeStyle = 'rgba(11,26,21,0.7)'; c.lineWidth = 1.5; c.stroke(); c.restore();
    /* 氣泡：數量與目前速率成正比 */
    const act = Math.round(1 + 14 * Math.exp(-ts / TAU_K));
    if (o.bubbles !== false) {
      for (let i = 0; i < 15; i++) {
        if (i >= act) break;
        const per = 1.1 + hash(i + 3) * 0.9, q = ((t / per) + hash(i + 11)) % 1;
        const bx = FX - 56 + hash(i + 21) * 96 + Math.sin(t * 2 + i) * 4, by = lerp(FBOT - 26, flask.surfY + 6, q);
        c.strokeStyle = 'rgba(255,230,120,0.85)'; c.fillStyle = 'rgba(255,230,120,0.18)'; c.lineWidth = 1.6;
        c.beginPath(); c.arc(bx, by, 4 + hash(i + 31) * 3, 0, TAU); c.fill(); c.stroke();
      }
    }
    /* 導管 */
    c.save(); c.strokeStyle = 'rgba(190,225,235,0.9)'; c.lineWidth = 6; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(FX, flask.mouthY - 8); c.lineTo(FX, 212); c.lineTo(60, 212); c.lineTo(60, SYY); c.lineTo(SYX - 20, SYY); c.stroke();
    c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = 1.5; c.stroke(); c.restore();
    /* 導管裡的氣體光點：隨速率移動 */
    if (o.bubbles !== false && ts > 0.05) {
      const pathPts = [[FX, flask.mouthY - 8], [FX, 212], [60, 212], [60, SYY], [SYX - 20, SYY]];
      let Ltot = 0; const segL = []; for (let i = 1; i < pathPts.length; i++) { const d = Math.hypot(pathPts[i][0] - pathPts[i - 1][0], pathPts[i][1] - pathPts[i - 1][1]); segL.push(d); Ltot += d; }
      const sp = 0.25 + 0.75 * RATE(ts) / RATE(0);
      for (let k = 0; k < 6; k++) {
        let d = (((t * 0.28 * sp + k / 6) % 1) * Ltot), i = 0; while (i < segL.length - 1 && d > segL[i]) { d -= segL[i]; i++; }
        const q = d / segL[i], x = lerp(pathPts[i][0], pathPts[i + 1][0], q), y = lerp(pathPts[i][1], pathPts[i + 1][1], q);
        W5.glow(c, x, y, 9, H2COL, 0.75); c.fillStyle = H2COL; c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill();
      }
    }
    /* 注射筒：活塞隨體積外移 */
    C3.syringe(c, SYX, SYY, SYL, SYD, { pos: 0.02 + 0.92 * (V(ts) / VMAX), gas: W5.rgba(H2COL, 0.22), rod: 60 });
    T(c, 1, L('注射筒', 'Syringe'), SYX + 70, SYY - 50, COL.dim, 22, 'center');
    T(c, 1, L('鎂帶', 'Mg strip'), FX - 36, FBOT + 30, COL.dim, 22, 'center');
    T(c, 1, L('稀鹽酸', 'Dilute HCl'), FX + 78, FBOT - 78, COL.teal, 22, 'left');
    return flask;
  }

  function stopwatch(c, ts, a) {
    C3.withA(c, a, () => {
      C3.panel(c, 330, 250, 220, 180, { bg: 'rgba(11,26,21,0.9)', col: COL.yellow, lw: 3 });
      W5.label(c, L('碼錶', 'Stopwatch'), 440, 276, COL.dim, 22, 'center');
      c.save(); c.font = W5.font(46, true); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = COL.yellow; c.fillText(ts.toFixed(1), 424, 322); c.restore();
      W5.label(c, 's', 520, 330, COL.yellow, 24, 'center', true);
      W5.label(c, L('體積', 'Volume'), 440, 368, COL.dim, 22, 'center');
      c.save(); c.font = W5.font(40, true); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = H2COL; c.fillText(V(ts).toFixed(1), 424, 408); c.restore();
      W5.label(c, 'mL', 514, 414, H2COL, 24, 'center', true);
    });
  }

  function graphBase(c, a) {
    C3.panel(c, 570, 90, 370, 360, { bg: 'rgba(11,26,21,0.66)', a });
    C3.graphAxes(c, G, { a, yLabel: L('氣體體積 V（mL）', 'Gas volume V (mL)'), yMaxW: 300 });
    T(c, a, L('時間 t（s）', 'Time t (s)'), G.x1 + 8, G.yAxis - 22, COL.white, 22, 'right', false, 190);
    C3.withA(c, a, () => {
      c.save(); c.strokeStyle = 'rgba(246,243,234,0.22)'; c.lineWidth = 1;
      for (const v of [20, 40, 60]) { c.beginPath(); c.moveTo(G.x0, G.Y(v)); c.lineTo(G.x1, G.Y(v)); c.stroke(); }
      c.restore();
    });
    for (const v of [0, 10, 20, 30, 40, 50, 60]) T(c, a, String(v), G.X(v), G.yAxis + 22, COL.dim, 20, 'center', true);
    for (const v of [20, 40, 60]) T(c, a, String(v), G.x0 - 8, G.Y(v), COL.dim, 20, 'right', true);
  }

  function curve(c, s, tTo, a) {
    if (tTo > 0.05) {
      C3.plotCurve(c, G, V, 0, tTo, COL.yellow, { lw: 5, glow: 7, a });
      const x = G.X(tTo), y = G.Y(V(tTo));
      C3.withA(c, a, () => { W5.glow(c, x, y, 20 + 3 * Math.sin(s.t * 5), COL.yellow, 0.7); W5.ball(c, x, y, 7, COL.yellow); });
    }
  }

  /* 斜率三角：從 t0 到 t1，標 Δt、ΔV */
  function slopeTri(c, t0, t1, col, k, tag) {
    const x0 = G.X(t0), x1 = G.X(t1), y0 = G.Y(V(t0)), y1 = G.Y(V(t1));
    C3.withA(c, k, () => {
      c.save(); c.strokeStyle = col; c.lineWidth = 3; c.setLineDash([8, 6]);
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x1, y1); c.stroke(); c.setLineDash([]);
      c.fillStyle = W5.rgba(col, 0.12); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x1, y1); c.closePath(); c.fill();
      W5.glow(c, x0, y0, 14, col, 0.7); W5.ball(c, x0, y0, 6, col); W5.glow(c, x1, y1, 14, col, 0.7); W5.ball(c, x1, y1, 6, col);
      c.restore();
    });
    return { x0, x1, y0, y1 };
  }

  function step1(c, s) {
    const u = s.u, k = s.k;
    C3.backdrop(c, {});
    const ts = 10 * clamp01((u - 1.4) / 6.4);
    graphBase(c, 0);
    apparatus(c, s, ts, { stopper: ease(seg(u, 0.0, 1.0)), bubbles: u > 1.2 });
    stopwatch(c, ts, k);
    C3.P(c, ease(seg(u, 2.0, 2.7)), 'Mg + 2HCl → MgCl₂ + H₂↑', 755, 200, COL.yellow, 22, 'center', true, 360);
    T(c, ease(seg(u, 4.0, 4.7)), L('冒出的氣體是氫氣 H₂', 'The gas is hydrogen, H₂'), 755, 256, COL.white, 22, 'center', false, 330);
    C3.title(c, k, L('鎂帶放進稀鹽酸，冒出氫氣', 'Mg in dilute HCl gives off hydrogen'));
    C3.caption(c, ease(seg(u, 5.6, 6.4)), L('氣體經導管進入注射筒，氣體越多，活塞被推得越外面', 'The gas travels into the syringe — the more gas, the further the piston moves'));
  }

  function step2(c, s) {
    const u = s.u, k = s.k;
    C3.backdrop(c, {});
    const p = clamp01((u - 0.8) / 7.4), ts = TMAX * p;
    graphBase(c, 1);
    apparatus(c, s, ts, {});
    stopwatch(c, ts, 1);
    curve(c, s, ts, 1);
    C3.title(c, k, L('用注射筒量體積、用碼錶量時間', 'Syringe for volume, stopwatch for time'));
    C3.caption(c, ease(seg(u, 5.2, 6.0)), L('每隔一小段時間記下體積，就能畫出「體積－時間」圖', 'Record the volume every so often to plot a volume–time graph'));
  }

  function step3(c, s) {
    const u = s.u, k = s.k;
    C3.backdrop(c, {});
    const ts = 10 * clamp01((u - 0.6) / 4.6);
    graphBase(c, 1);
    apparatus(c, s, ts, {});
    stopwatch(c, ts, 1);
    C3.plotCurve(c, G, V, 0, TMAX, W5.rgba(COL.yellow, 0.5), { lw: 4 });
    curve(c, s, ts, 1);
    const tri = slopeTri(c, 0, 10, COL.teal, ease(seg(u, 5.0, 5.8)), 'A');
    C3.withA(c, ease(seg(u, 5.6, 6.4)), () => {
      W5.label(c, 'Δt = 10 s', tri.x1 + 10, tri.y0 - 18, COL.teal, 22, 'left', true);
      W5.label(c, 'ΔV = ' + VA.toFixed(1) + ' mL', tri.x1 + 8, (tri.y0 + tri.y1) / 2, COL.teal, 22, 'left', true);
    });
    C3.P(c, ease(seg(u, 6.6, 7.4)), RA.toFixed(1).length ? VA.toFixed(1) + ' mL ÷ 10 s = ' + RA.toFixed(2) + ' mL/s' : '', 480, 456, COL.teal, 24, 'center', true, 640);
    C3.title(c, k, L('速率 ＝ 體積 ÷ 時間', 'Rate = volume ÷ time'));
    C3.caption(c, ease(seg(u, 7.6, 8.4)), L('前 10 秒生成約 30.6 mL 氫氣，平均速率約 3.06 mL/s', 'About 30.6 mL of H₂ in the first 10 s: an average rate of about 3.06 mL/s'));
  }

  function step4(c, s) {
    const u = s.u, k = s.k;
    C3.backdrop(c, {});
    const ts = 40 + 10 * clamp01((u - 0.8) / 5.0);
    graphBase(c, 1);
    apparatus(c, s, ts, {});
    stopwatch(c, ts, 1);
    C3.plotCurve(c, G, V, 0, TMAX, W5.rgba(COL.yellow, 0.5), { lw: 4 });
    curve(c, s, ts, 1);
    slopeTri(c, 0, 10, COL.teal, 0.45, 'A');
    const tri = slopeTri(c, 40, 50, COL.coral, ease(seg(u, 4.6, 5.4)), 'B');
    C3.withA(c, ease(seg(u, 5.2, 6.0)), () => {
      W5.label(c, 'Δt = 10 s', (tri.x0 + tri.x1) / 2, tri.y0 + 34, COL.coral, 22, 'center', true);
      W5.label(c, 'ΔV = ' + VB.toFixed(1) + ' mL', tri.x0 + 6, tri.y0 - 28, COL.coral, 22, 'right', true);
    });
    C3.P(c, ease(seg(u, 6.4, 7.2)), VB.toFixed(1) + ' mL ÷ 10 s = ' + RB.toFixed(2) + ' mL/s', 480, 456, COL.coral, 24, 'center', true, 640);
    C3.stamp(c, L('越來越慢', 'Slower and slower'), 790, 300, COL.coral, seg(u, 7.4, 8.2), k, 28, 340);
    C3.title(c, k, L('反應物越來越少，速率越來越慢', 'Less reactant, slower and slower'));
    C3.caption(c, ease(seg(u, 8.2, 9.0)), L('同樣 10 秒，剛開始 3.06 mL/s，後來只剩 0.18 mL/s，曲線也越來越平', 'The same 10 s: 3.06 mL/s at first, only 0.18 mL/s later — the curve flattens'));
  }

  W5.register('measure', {
    canvas: 'cvs-measure',
    steps: [9, 9, 10, 10],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
