/* ==================================================================
   chem3_graph_1203_v1.js ｜ 讀懂平衡圖表：速率圖與濃度圖（cvs-graph，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3，用到檔尾 graph／graphAxes／plotCurve／flowDots／odeTable）。
   畫面：左＝速率－時間圖（R正 青、R逆 珊瑚）；右＝濃度－時間圖（[NO₂] 紅棕、[N₂O₄] 淡藍白）；
         兩圖共用時間軸，一條同步移動的黃色時間游標；左上角小燒瓶圖示，瓶內紅棕色隨游標時刻的 [NO₂] 變淡。
   曲線：2NO₂ ⇌ N₂O₄，d[NO₂]/dt = −2·kf·[NO₂]² + 2·kr·[N₂O₄]，d[N₂O₄]/dt = kf·[NO₂]² − kr·[N₂O₄]，
         R正 = kf·[NO₂]²、R逆 = kr·[N₂O₄]；kf = 0.35、kr = kf ÷ 1.875（平衡 [NO₂] = 0.40、[N₂O₄] = 0.30，守恆 0.40 + 2×0.30 = 1.0）；
         初始 [NO₂] = 1.0、[N₂O₄] = 0。載入時以 RK4 固定步長 0.01 積分到 τ = 10（純函式，draw 只查表）。
   四步（steps [11,11,11,12]）：
     1 起點：R正最大、R逆＝0 — 游標停在 t＝0；左圖 R正 起點大圓點（標「R正 最大」）、R逆 在 0 的圓點（標「R逆＝0」）呼吸發光；
       右圖只有 [NO₂] 的起點圓點；右圖中央「一開始只有反應物」；燒瓶最深紅棕。
     2 R正變小、R逆變大 — 游標由 t＝0 走到 τ＝2，四條曲線跟著畫出；游標處的 R正 旁有向下小箭頭、R逆 旁向上小箭頭（右圖濃度也各有一個），
       左圖「R正 變小 ↓」「R逆 變大 ↑」標籤；燒瓶變淡。
     3 兩線交會：R正＝R逆 — 游標由 τ＝2 走到 τ＝6；走過 τ＝4.5 時兩速率線交會處出現黃色圓點與「R正＝R逆」標籤，
       交會後的區段塗淡黃色底（隨游標向右長）並寫「平衡」；右圖同一時間點拉一條黃色垂直虛線「達到平衡」。交會後 R正 改畫虛線疊在 R逆 上（兩線重合）。
     4 濃度變水平，但不必相等 — 游標走到 τ＝10，曲線畫完；右圖兩條濃度線平坦，延伸兩條不同高度的橫向虛線到縱軸，
       兩線之間黃色「≠」、標籤「水平但不必相等」；光點沿所有曲線持續向右流動、游標呼吸發光，畫面不靜止。
   【示意／簡化（黃區）】
     ① 曲線由示意速率常數（kf = 0.35、kr ≈ 0.187）積分而得，數值與時間尺度不代表任何真實實驗；
        平衡 [NO₂] = 0.40、[N₂O₄] = 0.30（單位 M）是為了「看得出不相等」而選的示意值。
     ② 座標軸不標刻度數字，只標量與單位（R：M/s、濃度：M、時間：s）；動畫時間大幅壓縮，τ 約 4.5 就畫成「交會」（兩線差 < 4 px），
        實際上兩線是漸近地越來越接近。
     ③ 用簡單的「速率＝k×濃度次方」寫法（R正 ∝ [NO₂]²），國中課本不談速率定律，只用來畫出合理形狀。
     ④ 速率圖縱軸只畫正、逆反應速率（不是淨速率）；左上燒瓶顏色＝[NO₂] 的示意深淺（半透明疊加），不是真實吸光度。
   draw 為時間純函式（只看 s.n / s.u / s.t / s.k）；不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;

  /* ── 動力學（載入時積分一次） ── */
  const KF = 0.35, KR = KF / 1.875, TMAX = 10;
  const TAB = C3.odeTable(y => {
    const rf = KF * y[0] * y[0], rr = KR * y[1];
    return [-2 * rf + 2 * rr, rf - rr];
  }, [1.0, 0.0], 0.01, TMAX);
  const cNO2 = tau => TAB.at(tau)[0];
  const cN2O4 = tau => TAB.at(tau)[1];
  const Rf = tau => KF * cNO2(tau) * cNO2(tau);
  const Rr = tau => KR * cN2O4(tau);
  const TEQ = 4.5, TA = 2.0, TB = 6.0;            /* 交會、第 2 步終點、第 3 步終點 */
  const REQ = (Rf(TMAX) + Rr(TMAX)) / 2;

  /* ── 版面 ── */
  const PL = { x: 20, y: 84, w: 450, h: 388 }, PR = { x: 490, y: 84, w: 450, h: 388 };
  const GR = C3.graph(84, 140, 440, 424, TMAX, KF * 1.08);      /* 速率圖 */
  const GC = C3.graph(554, 140, 910, 424, TMAX, 1.05);          /* 濃度圖 */
  const C_NO2 = '#ff9a5e';                                       /* NO₂ 曲線用亮一點的紅棕，深底看得清楚（語意色 #c8602a 系） */
  const C_N2O4 = COL.N2O4;

  /* 各步游標時刻 τc 與曲線畫到哪 */
  function cursorTau(s) {
    const u = s.u;
    if (s.n === 1) return 0;
    if (s.n === 2) return TA * ease(seg(u, 0.8, 8.6));
    if (s.n === 3) return lerp(TA, TB, ease(seg(u, 0.6, 7.2)));
    return lerp(TB, TMAX, ease(seg(u, 0.4, 3.6)));
  }

  /* ── 共用畫面元件 ── */
  function frame(c) {
    C3.backdrop(c, {});
    C3.panel(c, PL.x, PL.y, PL.w, PL.h, { bg: 'rgba(11,26,21,0.66)' });
    C3.panel(c, PR.x, PR.y, PR.w, PR.h, { bg: 'rgba(11,26,21,0.66)' });
    C3.graphAxes(c, GR, { yLabel: L('反應速率 R（M/s）', 'Reaction rate R (M/s)'), xLabel: L('時間（s）', 'Time (s)'), yMaxW: 330 });
    C3.graphAxes(c, GC, { yLabel: L('濃度（M）', 'Concentration (M)'), xLabel: L('時間（s）', 'Time (s)'), yMaxW: 330 });
  }

  function legend(c, G, items, a) {
    const x1 = G.x1 - 4;
    items.forEach((it, i) => {
      const y = G.yTop + 6 + i * 34;
      const w = W5.tw(c, it[0], 22, true);
      C3.withA(c, a * it[2], () => {
        c.save(); c.strokeStyle = it[1]; c.lineWidth = 4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x1 - w - 46, y); c.lineTo(x1 - w - 14, y); c.stroke(); c.restore();
      });
      T(c, a * it[2], it[0], x1, y, it[1], 22, 'right', true);
    });
  }

  /* 小燒瓶圖示（左上角）：顏色隨 [NO₂] */
  function flaskIcon(c, s, tauC) {
    const t = s.t, conc = cNO2(tauC);
    const g = C3.flask(c, 46, 82, 44, 36, { gas: C3.no2Tint(conc * (0.92 + 0.08 * Math.sin(t * 2.4)), 0.85), stopper: 1 });
    /* 瓶內幾顆小亮點晃動（熱運動示意） */
    C3.withA(c, 0.7, () => {
      for (let i = 0; i < 4; i++) {
        const j = C3.jig(i * 7 + 3, t, 4);
        c.fillStyle = 'rgba(255,220,190,0.75)'; c.beginPath(); c.arc(46 + (i - 1.5) * 8 + j.x, 70 + (i % 2) * 5 + j.y * 0.4, 1.8, 0, TAU); c.fill();
      }
    });
    return g;
  }

  /* 游標：兩圖同一時刻的黃色垂直線＋頂端小三角 */
  function cursor(c, tauC, t, a) {
    const br = 0.65 + 0.35 * Math.sin(t * 4);
    [GR, GC].forEach(G => {
      const x = G.X(tauC);
      C3.withA(c, a, () => {
        c.save(); c.strokeStyle = W5.rgba(COL.yellow, 0.25 * br); c.lineWidth = 10;
        c.beginPath(); c.moveTo(x, G.yTop + 58); c.lineTo(x, G.yAxis); c.stroke();
        c.strokeStyle = W5.rgba(COL.yellow, 0.85); c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(x, G.yTop + 58); c.lineTo(x, G.yAxis); c.stroke();
        c.fillStyle = COL.yellow; c.beginPath(); c.moveTo(x, G.yAxis + 2); c.lineTo(x - 7, G.yAxis + 12); c.lineTo(x + 7, G.yAxis + 12); c.closePath(); c.fill();
        c.restore();
      });
    });
  }

  /* 向外擴散的光環（第 1 步提示起點） */
  function ring(c, x, y, col, t, a) {
    for (let i = 0; i < 2; i++) {
      const q = ((t * 0.7 + i * 0.5) % 1);
      C3.withA(c, a * (1 - q), () => { c.save(); c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 12 + q * 34, 0, TAU); c.stroke(); c.restore(); });
    }
  }
  function dot(c, x, y, col, t, r, a) {
    C3.withA(c, a, () => {
      W5.glow(c, x, y, r * 2.6 + 3 * Math.sin(t * 4), col, 0.55);
      W5.ball(c, x, y, r, col);
    });
  }

  /* 曲線：畫到 tauC；交會後 R正 用虛線疊在 R逆 上 */
  function curves(c, s, tauC, o) {
    const t = s.t;
    if (tauC > 0.001) {
      C3.plotCurve(c, GR, Rr, 0, tauC, COL.rev, { lw: 4.5, glow: 6 });
      C3.plotCurve(c, GR, Rf, 0, Math.min(tauC, TEQ), COL.fwd, { lw: 4.5, glow: 6 });
      if (tauC > TEQ) C3.plotCurve(c, GR, Rf, TEQ, tauC, COL.fwd, { lw: 4.5, dash: [14, 12], dashOff: -t * 18 });
      C3.plotCurve(c, GC, cN2O4, 0, tauC, C_N2O4, { lw: 4.5, glow: 6 });
      C3.plotCurve(c, GC, cNO2, 0, tauC, C_NO2, { lw: 4.5, glow: 6 });
      const fa = o.flow == null ? 1 : o.flow;
      C3.flowDots(c, GR, Rf, 0, Math.min(tauC, TEQ), t, COL.fwd, { a: fa });
      C3.flowDots(c, GR, Rr, 0, tauC, t, COL.rev, { a: fa });
      C3.flowDots(c, GC, cNO2, 0, tauC, t, C_NO2, { a: fa });
      C3.flowDots(c, GC, cN2O4, 0, tauC, t, C_N2O4, { a: fa });
    }
    /* 游標處的點 */
    const pa = o.pts == null ? 1 : o.pts;
    dot(c, GR.X(tauC), GR.Y(Rf(tauC)), COL.fwd, t, 7, pa);
    dot(c, GR.X(tauC), GR.Y(Rr(tauC)), COL.rev, t + 0.8, 7, pa);
    dot(c, GC.X(tauC), GC.Y(cNO2(tauC)), C_NO2, t + 0.4, 7, pa);
    if (tauC > 0.001 || o.n2o4Dot) dot(c, GC.X(tauC), GC.Y(cN2O4(tauC)), C_N2O4, t + 1.2, 7, pa);
  }

  /* 小箭頭（在點的右側上下擺動） */
  function bobArrow(c, x, y, dir, col, t, a) {
    /* dir=1：箭頭在點的上方往下指；dir=-1：在點的下方往上指（兩點靠近時不互相重疊） */
    const b = 3 * Math.sin(t * 5), y0 = y - dir * 34 + b, y1 = y - dir * 8 + b;
    C3.withA(c, a, () => W5.arrow(c, x, y0, x, y1, col, 4, 12));
  }

  /* 平衡區淡黃底（左圖） */
  function shade(c, tauTo, a) {
    if (tauTo <= TEQ) return;
    C3.withA(c, a, () => {
      const x0 = GR.X(TEQ), x1 = GR.X(tauTo);
      c.fillStyle = W5.rgba(COL.yellow, 0.11); c.fillRect(x0, GR.yTop - 6, x1 - x0, GR.yAxis - GR.yTop + 6);
    });
  }
  function meetMark(c, s, a, lab) {
    const x = GR.X(TEQ), y = GR.Y(REQ);
    C3.withA(c, a, () => { W5.glow(c, x, y, 24 + 4 * Math.sin(s.t * 4), COL.eq, 0.6); W5.ball(c, x, y, 9, COL.eq); });
    if (lab > 0.02) {
      C3.withA(c, a * lab, () => { c.save(); c.strokeStyle = W5.rgba(COL.eq, 0.8); c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x, y - 40); c.stroke(); c.restore(); });
      P(c, a * lab, L('R正＝R逆', 'R(fwd) = R(rev)'), x, y - 60, COL.eq, 24, 'center', false, 230);
    }
  }
  function eqVLine(c, s, a) {
    const x = GC.X(TEQ);
    C3.withA(c, a, () => {
      c.save(); c.strokeStyle = W5.rgba(COL.eq, 0.85); c.lineWidth = 2.5; c.setLineDash([9, 8]); c.lineDashOffset = -s.t * 12;
      c.beginPath(); c.moveTo(x, GC.yTop + 26); c.lineTo(x, GC.yAxis); c.stroke(); c.restore();
    });
    T(c, a, L('達到平衡', 'Equilibrium'), x, GC.yTop + 6, COL.eq, 22, 'center', false, 150);
  }

  function legends(c, a) {
    legend(c, GR, [[L('R正', 'R(fwd)'), COL.fwd, 1], [L('R逆', 'R(rev)'), COL.rev, 1]], a);
    legend(c, GC, [['[NO₂]', C_NO2, 1], ['[N₂O₄]', C_N2O4, 1]], a);
  }

  /* ───────── 第 1 步 ───────── */
  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    frame(c);
    legends(c, 1);
    flaskIcon(c, s, 0);
    curves(c, s, 0, { pts: 0 });
    cursor(c, 0, t, k);
    /* 左圖兩個起點 */
    const a1 = k * ease(seg(u, 0.8, 1.4)), a2 = k * ease(seg(u, 2.2, 2.8)), a3 = k * ease(seg(u, 3.6, 4.2));
    ring(c, GR.X(0), GR.Y(KF), COL.fwd, t, a1);
    ring(c, GR.X(0), GR.Y(0), COL.rev, t + 0.3, a2);
    ring(c, GC.X(0), GC.Y(1), C_NO2, t + 0.6, a3);
    dot(c, GR.X(0), GR.Y(KF), COL.fwd, t, 10, a1);
    P(c, a1, L('R正 最大', 'R(fwd) largest'), GR.X(0) + 28, GR.Y(KF), COL.fwd, 22, 'left', false, 230);
    dot(c, GR.X(0), GR.Y(0), COL.rev, t + 1, 10, a2);
    P(c, a2, L('R逆＝0', 'R(rev) = 0'), GR.X(0) + 28, GR.Y(0) - 34, COL.rev, 22, 'left', false, 230);
    /* 右圖只有 [NO₂] */
    dot(c, GC.X(0), GC.Y(1), C_NO2, t + 0.5, 10, a3);
    P(c, a3, L('只有 [NO₂]', 'Only [NO₂]'), GC.X(0) + 28, GC.Y(1), C_NO2, 22, 'left', false, 200);
    const a4 = k * ease(seg(u, 5.0, 5.6));
    C3.stamp(c, L('一開始只有反應物', 'At first: reactant only'), (GC.x0 + GC.x1) / 2, 290, COL.yellow, seg(u, 5.0, 5.7), a4, 26, 330);
    C3.title(c, k, L('起點：R正最大、R逆＝0', 'Start: R(fwd) is largest, R(rev) = 0'));
    C3.caption(c, k * ease(seg(u, 6.4, 7.0)), L('一開始只有 NO₂，還沒有 N₂O₄ 可以分解：R正最大，R逆＝0', 'At first only NO₂, no N₂O₄ to split yet: R(fwd) is largest, R(rev) = 0'), COL.yellow);
  }

  /* ───────── 第 2 步 ───────── */
  function step2(c, s) {
    const u = s.u, t = s.t, k = s.k, tc = cursorTau(s);
    frame(c);
    legends(c, 1);
    flaskIcon(c, s, tc);
    curves(c, s, tc, {});
    cursor(c, tc, t, 1);
    /* 游標處上下小箭頭 */
    const ab = k * ease(seg(u, 1.0, 1.6)) * (1 - 0.6 * seg(u, 9.4, 10.2));
    bobArrow(c, GR.X(tc) + 22, GR.Y(Rf(tc)), 1, COL.fwd, t, ab);
    bobArrow(c, GR.X(tc) + 22, GR.Y(Rr(tc)), -1, COL.rev, t + 0.6, ab);
    bobArrow(c, GC.X(tc) + 22, GC.Y(cNO2(tc)), 1, C_NO2, t + 0.3, ab);
    bobArrow(c, GC.X(tc) + 22, GC.Y(cN2O4(tc)), -1, C_N2O4, t + 0.9, ab);
    const a1 = k * ease(seg(u, 2.0, 2.6)), a2 = k * ease(seg(u, 3.0, 3.6));
    P(c, a1, L('R正 變小 ↓', 'R(fwd) falls ↓'), GR.X(5.6), 232, COL.fwd, 22, 'center', false, 220);
    P(c, a2, L('R逆 變大 ↑', 'R(rev) rises ↑'), GR.X(5.6), 284, COL.rev, 22, 'center', false, 220);
    C3.title(c, k, L('R正變小、R逆變大', 'R(fwd) falls, R(rev) rises'));
    C3.caption(c, k * ease(seg(u, 4.2, 4.8)), L('NO₂ 越用越少 → R正變小；N₂O₄ 越積越多 → R逆變大', 'Less and less NO₂ → R(fwd) falls; more and more N₂O₄ → R(rev) rises'), COL.yellow);
  }

  /* ───────── 第 3 步 ───────── */
  function step3(c, s) {
    const u = s.u, t = s.t, k = s.k, tc = cursorTau(s);
    frame(c);
    shade(c, tc, 1);
    legends(c, 1);
    flaskIcon(c, s, tc);
    const met = clamp01((tc - TEQ) / 0.25);
    T(c, ease(seg(tc, 5.4, 5.9)), L('平衡', 'Equilibrium'), (GR.X(TEQ) + GR.X(tc)) / 2, 248, COL.eq, 24);
    eqVLine(c, s, ease(met));
    curves(c, s, tc, {});
    cursor(c, tc, t, 1);
    meetMark(c, s, ease(met), ease(seg(u, 4.6, 5.2)));
    C3.title(c, k, L('兩線交會：R正＝R逆', 'The lines meet: R(fwd) = R(rev)'));
    C3.caption(c, k * ease(seg(u, 5.6, 6.2)), L('兩條速率線交會：R正＝R逆，從這一刻起達到平衡', 'The rate lines meet: R(fwd) = R(rev); from here on the system is at equilibrium'), COL.yellow);
  }

  /* ───────── 第 4 步 ───────── */
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k, tc = cursorTau(s);
    frame(c);
    shade(c, tc, 1);
    legends(c, 1);
    flaskIcon(c, s, tc);
    T(c, 1, L('平衡', 'Equilibrium'), (GR.X(TEQ) + GR.X(TMAX)) / 2, 248, COL.eq, 24, 'center', false, GR.X(TMAX) - GR.X(TEQ) - 10);
    eqVLine(c, s, 1);
    /* 兩條橫向虛線：從平坦段延伸到縱軸 */
    const hk = ease(seg(u, 3.4, 4.6));
    const yA = GC.Y(cNO2(TMAX)), yB = GC.Y(cN2O4(TMAX));
    C3.withA(c, hk, () => {
      c.save(); c.lineWidth = 2.5; c.setLineDash([10, 8]);
      c.strokeStyle = W5.rgba(C_NO2, 0.9); c.lineDashOffset = t * 14;
      c.beginPath(); c.moveTo(GC.X(TEQ), yA); c.lineTo(lerp(GC.X(TEQ), GC.x0, hk), yA); c.stroke();
      c.strokeStyle = W5.rgba(C_N2O4, 0.9);
      c.beginPath(); c.moveTo(GC.X(TEQ), yB); c.lineTo(lerp(GC.X(TEQ), GC.x0, hk), yB); c.stroke();
      c.restore();
    });
    curves(c, s, tc, {});
    cursor(c, tc, t, 1);
    meetMark(c, s, 1, 1);
    /* 標籤：線上方／下方的名稱、≠、「水平但不必相等」 */
    const la = ease(seg(u, 4.4, 5.0)), xm = GC.X(7.4);
    T(c, la, '[NO₂]', xm, yA - 22, C_NO2, 22, 'center', true);
    T(c, la, '[N₂O₄]', xm, yB + 22, C_N2O4, 22, 'center', true);
    const ne = ease(seg(u, 5.2, 5.8));
    C3.withA(c, ne, () => W5.glow(c, GC.X(5.6), (yA + yB) / 2, 26 + 4 * Math.sin(t * 4), COL.eq, 0.45));
    T(c, ne, '≠', GC.X(5.6), (yA + yB) / 2, COL.eq, 30, 'center', true);
    C3.withA(c, ne, () => {   /* 量出高度差的雙箭頭 */
      const x = GC.X(9.2);
      c.save(); c.strokeStyle = COL.eq; c.fillStyle = COL.eq; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(x, yA + 5); c.lineTo(x, yB - 5); c.stroke();
      [[yA + 2, 1], [yB - 2, -1]].forEach(([y, d]) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + d * 8); c.lineTo(x + 5, y + d * 8); c.closePath(); c.fill(); });
      c.restore();
    });
    C3.stamp(c, L('水平但不必相等', 'Flat, yet not equal'), (GC.x0 + GC.x1) / 2 + 20, 236, COL.yellow, seg(u, 6.0, 6.7), k, 26, 400);
    C3.title(c, k, L('濃度變水平，但不必相等', 'Concentrations go flat, but need not be equal'));
    C3.caption(c, k * ease(seg(u, 7.2, 7.8)), L('平衡時濃度不再改變（線變水平），但 [NO₂] 和 [N₂O₄] 不必相等', 'At equilibrium the lines go flat, yet [NO₂] and [N₂O₄] can differ'), COL.yellow);
  }

  W5.register('graph', {
    canvas: 'cvs-graph',
    steps: [11, 11, 11, 12],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
