/* ==================================================================
   chem1_dist_1205_v1.js ｜ 動能分布曲線與活化能 Ea（🎓 資優加強，cvs-dist，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。本檔不改共用庫，畫法寫在檔內。
   畫風與同課 chem1_measure／speed／effective／lowhigh／nature／surface／temp 一致：深色黑板底、說明卡、讀數牌、蓋章結論。
   物理模型與動手做 chem1_lab_mb 相同（顏色也一致：0°C 藍色虛線 #8fe9ff、目前溫度粉紅實線 #ff9ed2、Ea 右邊尾巴橘色 #ff8040）：
     氣體分子動能分布 f(E,T)＝2/√π·(kT)^(−3/2)·√E·e^(−E/kT)，Ea＝3.0 kcal/mol，R＝1.987×10⁻³ kcal/(mol·K)，
     Ea 右邊面積（E ≥ Ea）＝erfc(√x)＋2√(x/π)·e^(−x)，x＝Ea/kT（erfc 用 Abramowitz–Stegun 近似）→ 0°C 約 1.1%、100°C 約 4.4%、約 3.9 倍。
   版面（四步固定，不跳位）：
     左欄（x 30～342）＝上方「一盒分子」（90 顆，顏色＝動能：藍慢→綠→黃→橘快，快的拖殘影），下方說明卡／讀數牌；
     右欄（x 392～920）＝動能分布圖（橫軸 0～5 kcal/mol、20 個能量欄位），Ea＝3.0 的黃色虛線，右上角放大視窗（只看 Ea 右邊、縱軸放大）。
   盒中 90 顆分子的動能取自 0°C 分布的 90 個等分位數（第 i 顆＝累積機率 (i+½)/90 的能量）；
     升溫時每顆能量 ×(T＋273)/273（等分位數剛好照此縮放），所以 0°C 有 1 顆（1/90≈1.1%）、100°C 有 4 顆（4/90≈4.4%）在 Ea 右邊，與公式一致。
   四步（steps [10,10,10,10]）：
     1 低溫曲線 T₁ — 一盒 0°C 分子各自亂跑、速度不同（顏色與殘影表示快慢，下方色條「慢→快」）；u＝1.8 起分子的「分身」一顆顆飛出，
       依動能落進橫軸的欄位疊成一柱柱（前 4 顆慢慢飛並標「慢／中／快」，其餘加速），計數 0→90；疊完後描出平滑曲線（藍），
       標出「最多的分子：動能不高」「少數很快的分子：長尾巴」「曲線下的面積＝分子總數」。
     2 活化能門檻 Ea — 黃色虛線由上往下落在 Ea＝3.0；欄位珠子淡去，Ea 右邊唯一的那顆珠子與盒中那顆分子亮黃圈；
       Ea 右邊面積塗橘色（由門檻往右掃），虛線框選尾巴→放大視窗展開（縱軸 ×7）；讀數牌：能反應的分子 1 / 90 ≈ 1.1%；蓋章「低溫：只有約 1%」。
     3 高溫曲線 T₂ — 0°C 曲線留成藍色虛線；溫度由 0 升到 100°C（u 1.0～6.2），粉紅曲線連續變矮、變寬、右移，橘色尾巴與放大視窗同步長大；
       盒中分子變快、顏色變暖，跨過 Ea 的分子依序亮黃圈閃光（1→4）；讀數牌顯示溫度、計數與百分比 1.1%→4.4%；
       最後列出「變矮／變寬／右移」與「兩條曲線下面積相等（分子總數 90 不變）」。
     4 門檻右邊暴增 — 左上兩盒並排（0°C 1 顆、100°C 4 顆高能分子亮黃圈）；放大視窗中兩條尾巴並排，多出來的面積閃動；
       下方兩根量條 1.1% 與 4.4%，箭頭標「×3.9」；蓋章「約 3.9 倍」。
   【示意／簡化（黃區）】
     ① 百分比由上述公式即時算出（0°C 1.1%、100°C 4.4%、約 3.9 倍），與動手做同一模型；以 0°C 與 100°C 為例。
     ② 盒中 90 顆分子取自分布的等分位數（不是隨機抽樣），所以欄位疊出的柱狀圖與曲線吻合得特別好；真實氣體分子數多到數不清。
     ③ 分子速度在畫面上取「√動能」成比例（約 7～125 px/秒），顏色分級（藍→綠→黃→橘）只是示意快慢；分子彼此碰撞不畫（直線反彈）。
     ④ 橫軸只畫到 5 kcal/mol（動手做畫到 8），曲線形狀相同、只是橫向放大；縱軸（峰高）為示意，不標數值。
     ⑤ 放大視窗縱軸放大倍數由程式算出（約 ×7），橫軸也略為拉寬（Ea～5 的範圍）。
     ⑥ 分子「分身」飛進欄位的動作、閃光、黃圈都是示意；不畫手；draw 為時間純函式（只看 s.n／s.u／s.t／s.k，隨機性一律 W5.hash）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const COLD = '#8fe9ff', HOT = '#ff9ed2', TAIL = '#ff8040', DIM = '#cfdad5', C_OK = '#4ade80';
  const bump = k => (k <= 0 || k >= 1) ? 0 : Math.sin(Math.PI * k);

  /* ══════════════ 模型（與動手做 chem1_lab_mb 相同） ══════════════ */
  const EA = 3.0, RG = 1.987e-3, EMAX = 5;
  function erfc(x) { const t = 1 / (1 + 0.3275911 * x), y = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))); return y * Math.exp(-x * x); }
  const kT = Tc => RG * (Tc + 273.15);
  const fE = (E, Tc) => { const k = kT(Tc); return 2 / Math.sqrt(Math.PI) * Math.pow(k, -1.5) * Math.sqrt(Math.max(0, E)) * Math.exp(-E / k); };
  const tailX = x => erfc(Math.sqrt(x)) + 2 * Math.sqrt(x / Math.PI) * Math.exp(-x);     /* E/kT ≥ x 的比例 */
  const frac = Tc => tailX(EA / kT(Tc));
  const f0 = frac(0), f100 = frac(100), pct = v => (v * 100).toFixed(1) + '%', RATIO = (f100 / f0).toFixed(1);

  /* 90 顆分子：0°C 分布的等分位數（由慢到快） */
  const N = 90, K0 = kT(0);
  const E0 = [];
  for (let i = 0; i < N; i++) {
    const p = (i + 0.5) / N; let lo = 0, hi = 40;
    for (let q = 0; q < 60; q++) { const m = (lo + hi) / 2; if (1 - tailX(m) < p) lo = m; else hi = m; }
    E0.push(K0 * (lo + hi) / 2);
  }
  const eAt = (i, Tc) => E0[i] * (Tc + 273.15) / 273.15;
  const nOver = Tc => E0.filter((e, i) => eAt(i, Tc) >= EA).length;

  /* 顏色＝動能：藍（慢）→ 綠 → 黃 → 橘（≥ Ea） */
  const ESTOPS = [[0, '#4dd2ff'], [0.33, '#6fe0b8'], [0.66, '#ffe066'], [1, '#ff8040']];
  function eCol(E) {
    const r = clamp01(E / EA);
    for (let q = 1; q < ESTOPS.length; q++) if (r <= ESTOPS[q][0]) return C3.mixHex(ESTOPS[q - 1][1], ESTOPS[q][1], (r - ESTOPS[q - 1][0]) / (ESTOPS[q][0] - ESTOPS[q - 1][0]));
    return ESTOPS[ESTOPS.length - 1][1];
  }

  /* ══════════════ 幾何 ══════════════ */
  const G = { x0: 392, x1: 920, yTop: 112, yAxis: 420 };
  const PEAK = fE(K0 / 2, 0) * 1.08, GH = G.yAxis - G.yTop;
  const gx = E => G.x0 + (G.x1 - G.x0) * E / EMAX, gy = f => G.yAxis - GH * f / PEAK, XEA = gx(EA);
  const NBIN = 20, BW = EMAX / NBIN, BPX = (G.x1 - G.x0) / NBIN;
  const PITCH = GH / PEAK / (N * BW);                    /* 一顆珠子的高度：讓柱狀圖與曲線同比例 */
  const BR = PITCH / 2 - 0.8;
  const LX0 = 30, LX1 = 342, LW = LX1 - LX0;             /* 左欄 */
  const BOX = { x0: 30, y0: 92, x1: 342, y1: 290 };      /* 一盒分子 */
  const CARD = { x: 30, y: 304, w: 312, h: 172 };        /* 左下說明卡 */
  const RD = 6.5;

  function clipTop(c) { c.beginPath(); c.rect(0, 32, 960, 508); c.clip(); }

  /* 分子速度（px/s）∝ √E */
  const V0 = 50;
  const vOf = i => V0 * Math.sqrt(E0[i] / K0);

  /* ══════════════ 第 1 步：分身落入欄位的排程 ══════════════ */
  const FIRST = [44, 10, 89, 70];
  const ORDER = (() => {
    const rest = []; for (let i = 0; i < N; i++) if (FIRST.indexOf(i) < 0) rest.push(i);
    rest.sort((a, b) => hash(a * 7.13 + 3) - hash(b * 7.13 + 3));
    return FIRST.concat(rest);
  })();
  const D0 = 1.8, FLY = 0.55;
  const LAUNCH = new Array(N), SLOT = new Array(N), BIN = new Array(N);
  (() => {
    const cnt = new Array(NBIN).fill(0);
    ORDER.forEach((i, j) => {
      LAUNCH[i] = j < 4 ? D0 + j * 0.5 : D0 + 2.1 + (j - 4) / (N - 5) * 2.4;
      const b = Math.min(NBIN - 1, Math.floor(E0[i] / BW));
      BIN[i] = b; SLOT[i] = cnt[b]++;
    });
  })();
  const beadXY = i => [G.x0 + (BIN[i] + 0.5) * BPX, G.yAxis - (SLOT[i] + 0.5) * PITCH];

  /* ══════════════ 盒子與分子 ══════════════ */
  function boxShell(c, b, a, tint) {
    C3.withA(c, a, () => {
      const w = b.x1 - b.x0, h = b.y1 - b.y0;
      c.fillStyle = W5.rgba(tint, 0.07); W5.rr(c, b.x0, b.y0, w, h, 14); c.fill();
      c.lineWidth = 2.6; c.strokeStyle = W5.rgba(tint, 0.72); c.stroke();
      c.lineWidth = 1.2; c.strokeStyle = 'rgba(246,243,234,0.18)'; W5.rr(c, b.x0 + 5, b.y0 + 5, w - 10, h - 10, 10); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.09)'; W5.rr(c, b.x0 + 10, b.y0 + 12, 5, h - 24, 2.5); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.05)'; W5.rr(c, b.x1 - 16, b.y0 + 20, 4, h - 60, 2); c.fill();
    });
  }
  /* o: {tau(t) → 位置時間, Tc, ring(i) 0..1, flash(i) 0..1, r, mark(i) 0..1} */
  function molecules(c, b, a, o) {
    if (a <= 0.02) return;
    const r = o.r || RD, pad = r + 5, Tc = o.Tc || 0, sc = Math.sqrt((Tc + 273.15) / 273.15);
    const x0 = b.x0 + pad, y0 = b.y0 + pad, x1 = b.x1 - pad, y1 = b.y1 - pad;
    const pos = [];
    C3.withA(c, a, () => {
      c.lineCap = 'round';
      for (let i = 0; i < N; i++) {
        const seed = i * 3 + 17, sp = vOf(i) * (o.spScale || 1), tau = o.tau, E = eAt(i, Tc), col = eCol(E);
        const p0 = C3.bounce(seed, tau, x0, y0, x1, y1, sp);
        pos.push(p0);
        /* 殘影：越快越長 */
        const v = sp * sc;
        if (v > 30) for (let q = 1; q <= 4; q++) {
          const pq = C3.bounce(seed, tau - q * 0.045 * sc, x0, y0, x1, y1, sp);
          if (Math.hypot(pq.x - p0.x, pq.y - p0.y) > 40) break;
          c.strokeStyle = W5.rgba(col, 0.32 * (1 - q / 5)); c.lineWidth = r * 1.5 * (1 - q / 5);
          c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(pq.x, pq.y); c.stroke();
        }
        const rg = o.ring ? o.ring(i) : 0;
        if (rg > 0.02) W5.glow(c, p0.x, p0.y, r * 3.4, COL.yellow, 0.55 * rg);
        W5.ball(c, p0.x, p0.y, r, col);
        if (rg > 0.02) C3.withA(c, rg, () => { c.strokeStyle = COL.yellow; c.lineWidth = 2.8; c.beginPath(); c.arc(p0.x, p0.y, r + 4, 0, TAU); c.stroke(); });
        const mk = o.mark ? o.mark(i) : 0;
        if (mk > 0.02) C3.withA(c, mk, () => { c.strokeStyle = COL.white; c.lineWidth = 2.2; c.beginPath(); c.arc(p0.x, p0.y, r + 3 + 8 * (1 - mk), 0, TAU); c.stroke(); });
      }
    });
    if (o.flash) for (let i = 0; i < N; i++) { const f = o.flash(i); if (f > 0.01) C3.flash(c, pos[i].x, pos[i].y, f * a, COL.yellow, 26); }
    return pos;
  }

  /* ══════════════ 分布圖 ══════════════ */
  function axes(c, a, o) {
    o = o || {};
    C3.withA(c, a, () => {
      /* 欄位格線（淡） */
      c.strokeStyle = 'rgba(246,243,234,' + (0.07 * (o.bins == null ? 1 : o.bins)).toFixed(3) + ')'; c.lineWidth = 1;
      for (let b = 1; b < NBIN; b++) { const x = G.x0 + b * BPX + 0.5; c.beginPath(); c.moveTo(x, G.yTop); c.lineTo(x, G.yAxis); c.stroke(); }
      const col = 'rgba(246,243,234,0.85)';
      c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(G.x0, G.yTop - 12); c.lineTo(G.x0, G.yAxis); c.lineTo(G.x1 + 12, G.yAxis); c.stroke();
      c.beginPath(); c.moveTo(G.x0, G.yTop - 22); c.lineTo(G.x0 - 7, G.yTop - 8); c.lineTo(G.x0 + 7, G.yTop - 8); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(G.x1 + 24, G.yAxis); c.lineTo(G.x1 + 10, G.yAxis - 7); c.lineTo(G.x1 + 10, G.yAxis + 7); c.closePath(); c.fill();
      c.lineWidth = 2;
      for (let e = 0; e <= 5; e++) { const x = gx(e); c.beginPath(); c.moveTo(x, G.yAxis); c.lineTo(x, G.yAxis + 7); c.stroke(); }
    });
    T(c, a, L('分子數', 'Molecules'), G.x0 + 14, G.yTop - 16, COL.white, 22, 'left', false, 140);
    for (let e = 0; e <= 5; e++) {
      if (e === 3 && o.ea) continue;
      T(c, a, String(e), gx(e), G.yAxis + 22, DIM, 22, 'center', true);
    }
    if (o.ea) T(c, a, '3.0 (Ea)', XEA, G.yAxis + 22, COL.yellow, 22, 'center', true);
    T(c, a, L('分子動能（kcal/mol）', 'Kinetic energy (kcal/mol)'), (G.x0 + G.x1) / 2, G.yAxis + 50, COL.white, 22, 'center', false, 360);
  }
  function curvePath(c, Tc, e0, e1, n, cont) {
    n = n || Math.max(2, Math.ceil(260 * (e1 - e0) / EMAX));
    for (let q = 0; q <= n; q++) { const E = lerp(e0, e1, q / n), x = gx(E), y = gy(fE(E, Tc)); (q || cont) ? c.lineTo(x, y) : c.moveTo(x, y); }
  }
  /* o: {e1（畫到哪）, fill, dash, lw, glow} */
  function curve(c, Tc, col, a, o) {
    o = o || {}; const e1 = o.e1 == null ? EMAX : o.e1;
    if (a <= 0.02 || e1 <= 0.001) return;
    C3.withA(c, a, () => {
      if (o.fill) {
        c.beginPath(); curvePath(c, Tc, 0, e1); c.lineTo(gx(e1), G.yAxis); c.lineTo(gx(0), G.yAxis); c.closePath();
        c.fillStyle = o.fill; c.fill();
      }
      c.lineJoin = 'round'; c.lineCap = 'round';
      c.beginPath(); curvePath(c, Tc, 0, e1);
      if (o.glow) { c.strokeStyle = W5.rgba(col, 0.2); c.lineWidth = (o.lw || 4.5) + o.glow; c.stroke(); }
      if (o.dash) { c.setLineDash(o.dash); c.lineDashOffset = o.dashOff || 0; }
      c.strokeStyle = col; c.lineWidth = o.lw || 4.5; c.stroke(); c.setLineDash([]);
    });
  }
  /* Ea 右邊的橘色面積；sweep 0..1 由門檻往右掃 */
  function tailFill(c, Tc, a, sweep, col) {
    const s1 = lerp(EA, EMAX, sweep == null ? 1 : sweep);
    if (a <= 0.02 || s1 <= EA + 0.001) return;
    C3.withA(c, a, () => {
      c.beginPath(); c.moveTo(XEA, G.yAxis); curvePath(c, Tc, EA, s1, 80, true);
      c.lineTo(gx(s1), G.yAxis); c.closePath(); c.fillStyle = col || 'rgba(255,128,64,0.75)'; c.fill();
    });
  }
  function eaLine(c, a, p, labelA) {
    if (a <= 0.02) return;
    const y = lerp(G.yTop - 10, G.yAxis, p);
    C3.withA(c, a, () => {
      W5.glow(c, XEA, y, 16, COL.yellow, 0.5 * (1 - p));
      c.save(); c.setLineDash([8, 6]); c.strokeStyle = COL.yellow; c.lineWidth = 3;
      c.beginPath(); c.moveTo(XEA, G.yTop - 10); c.lineTo(XEA, y); c.stroke(); c.restore();
    });
    P(c, a * (labelA == null ? 1 : labelA), L('活化能 Ea', 'Threshold Ea'), XEA - 10, 338, COL.yellow, 22, 'right', false, 190);
  }

  /* ══════════════ 放大視窗（只看 Ea 右邊） ══════════════ */
  const IN = { x0: 652, y0: 112, x1: 932, y1: 306 };
  const IX0 = IN.x0 + 20, IX1 = IN.x1 - 18, IYB = IN.y1 - 22, IH = 112;
  const FREF = fE(EA, 100);
  const MAG = Math.round((IH / FREF) / (GH / PEAK));
  const iX = E => IX0 + (IX1 - IX0) * (E - EA) / (EMAX - EA), iY = f => IYB - IH * f / FREF;
  function iPath(c, Tc, cont) { for (let q = 0; q <= 90; q++) { const E = lerp(EA, EMAX, q / 90); (q || cont) ? c.lineTo(iX(E), iY(fE(E, Tc))) : c.moveTo(iX(E), iY(fE(E, Tc))); } }
  /* list: [{Tc, line, fill, dash}]；z: 展開 0..1；sel: 主圖上的框選與引線 */
  function inset(c, a, z, list, extra) {
    if (a <= 0.02) return;
    const zz = ease(clamp01(z));
    /* 主圖尾巴的虛線框與引線 */
    const sx0 = XEA - 4, sy0 = G.yAxis - 38, sx1 = G.x1 + 6, sy1 = G.yAxis + 4;
    C3.withA(c, a * Math.min(1, z * 3), () => {
      c.save(); c.setLineDash([6, 5]); c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 2;
      W5.rr(c, sx0, sy0, sx1 - sx0, sy1 - sy0, 6); c.stroke();
      c.globalAlpha *= zz * 0.6; c.beginPath(); c.moveTo(sx0, sy0); c.lineTo(IN.x0, IN.y1); c.moveTo(sx1, sy0); c.lineTo(IN.x1, IN.y1); c.stroke();
      c.restore();
    });
    if (zz <= 0.01) return;
    /* 由框選處長大成視窗 */
    const bx0 = lerp(sx0, IN.x0, zz), by0 = lerp(sy0, IN.y0, zz), bx1 = lerp(sx1, IN.x1, zz), by1 = lerp(sy1, IN.y1, zz);
    const scx = (bx1 - bx0) / (IN.x1 - IN.x0), scy = (by1 - by0) / (IN.y1 - IN.y0);
    C3.withA(c, a * Math.min(1, zz * 1.5), () => {
      c.save(); c.translate(bx0, by0); c.scale(scx, scy); c.translate(-IN.x0, -IN.y0);
      c.fillStyle = 'rgba(11,26,21,0.94)'; W5.rr(c, IN.x0, IN.y0, IN.x1 - IN.x0, IN.y1 - IN.y0, 12); c.fill();
      c.lineWidth = 2.2; c.strokeStyle = W5.rgba(TAIL, 0.7); c.stroke();
      c.save(); W5.rr(c, IN.x0, IN.y0, IN.x1 - IN.x0, IN.y1 - IN.y0, 12); c.clip();
      list.forEach(q => {
        if (q.fill) { c.beginPath(); c.moveTo(IX0, IYB); iPath(c, q.Tc, true); c.lineTo(IX1, IYB); c.closePath(); c.fillStyle = q.fill; c.fill(); }
      });
      if (extra) extra(c);
      list.forEach(q => {
        c.beginPath(); iPath(c, q.Tc); c.lineJoin = 'round';
        if (q.dash) c.setLineDash(q.dash); c.strokeStyle = q.line; c.lineWidth = q.lw || 3.5; c.stroke(); c.setLineDash([]);
      });
      c.restore();
      c.strokeStyle = 'rgba(246,243,234,0.75)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(IX0, IYB); c.lineTo(IX1, IYB); c.stroke();
      c.setLineDash([6, 5]); c.strokeStyle = COL.yellow; c.lineWidth = 2.6; c.beginPath(); c.moveTo(IX0, IN.y0 + 44); c.lineTo(IX0, IYB); c.stroke(); c.setLineDash([]);
      c.restore();
    });
    const ta = a * seg(zz, 0.7, 1);
    T(c, ta, L('放大 Ea 右邊（縱軸 ×' + MAG + '）', 'Zoom: beyond Ea (y ×' + MAG + ')'), (IN.x0 + IN.x1) / 2, IN.y0 + 22, COL.white, 22, 'center', false, IN.x1 - IN.x0 - 20);
  }

  /* ══════════════ 左卡、溫度計 ══════════════ */
  function card(c, a, col) { C3.panel(c, CARD.x, CARD.y, CARD.w, CARD.h, { a, bg: 'rgba(11,26,21,0.9)', col: col || 'rgba(246,243,234,0.3)', lw: 2.2 }); }
  function thermo(c, x, y, frac, a) {
    C3.withA(c, a, () => {
      c.fillStyle = 'rgba(230,245,255,0.16)'; W5.rr(c, x - 6, y - 30, 12, 46, 6); c.fill();
      c.strokeStyle = 'rgba(230,245,255,0.85)'; c.lineWidth = 1.8; c.stroke();
      c.fillStyle = '#ff5a4f'; c.fillRect(x - 2.2, y + 12 - 38 * frac, 4.4, 38 * frac);
      W5.ball(c, x, y + 18, 9, '#ff5a4f');
      c.strokeStyle = 'rgba(230,245,255,0.6)'; c.lineWidth = 1;
      for (let q = 1; q < 5; q++) { const yy = y + 12 - 38 * q / 5; c.beginPath(); c.moveTo(x + 6, yy); c.lineTo(x + 2, yy); c.stroke(); }
    });
  }
  function boxTitle(c, a, str, col) { P(c, a, str, (BOX.x0 + BOX.x1) / 2, BOX.y0, col || COL.white, 22, 'center', false, LW - 20); }

  /* ══════════════ 第 1 步 ══════════════ */
  function step1(c, s) {
    const k = s.k, u = s.u, t = s.t, t0 = t - u;
    C3.backdrop(c, {});
    /* 盒子 */
    boxShell(c, BOX, k, COLD);
    molecules(c, BOX, k, {
      tau: t,
      mark: i => bump(seg(u, LAUNCH[i] - 0.15, LAUNCH[i] + (FIRST.indexOf(i) >= 0 ? 0.6 : 0.35)))
    });
    boxTitle(c, k, L('一盒氣體分子（0°C）', 'Gas molecules (0°C)'), COLD);
    /* 說明卡：顏色＝快慢；計數 */
    card(c, k);
    const la = k * ease(seg(u, 0.4, 1.0));
    T(c, la, L('每顆分子速度都不同', 'Every speed is different'), CARD.x + CARD.w / 2, CARD.y + 26, COL.white, 22, 'center', false, CARD.w - 24);
    C3.withA(c, la, () => {
      const x0 = CARD.x + 56, x1 = CARD.x + CARD.w - 56, y = CARD.y + 58, g = c.createLinearGradient(x0, 0, x1, 0);
      ESTOPS.forEach(([p, h]) => g.addColorStop(p, h));
      c.fillStyle = g; W5.rr(c, x0, y - 8, x1 - x0, 16, 8); c.fill();
      c.strokeStyle = 'rgba(246,243,234,0.4)'; c.lineWidth = 1.5; c.stroke();
      const sx = x0 + (x1 - x0) * (0.5 + 0.5 * Math.sin(t * 1.3));
      W5.ball(c, sx, y, 9, eCol(EA * (sx - x0) / (x1 - x0)));
    });
    T(c, la, L('慢', 'slow'), CARD.x + 30, CARD.y + 58, '#4dd2ff', 22, 'center', false, 50);
    T(c, la, L('快', 'fast'), CARD.x + CARD.w - 30, CARD.y + 58, TAIL, 22, 'center', false, 50);
    T(c, la, L('顏色、殘影＝快慢', 'Colour & trail = speed'), CARD.x + CARD.w / 2, CARD.y + 92, DIM, 22, 'center', false, CARD.w - 24);
    /* 已落入欄位計數 */
    let nIn = 0, lastLand = -9;
    for (let i = 0; i < N; i++) if (u >= LAUNCH[i] + FLY) { nIn++; lastLand = Math.max(lastLand, LAUNCH[i] + FLY); }
    const ca = k * ease(seg(u, 1.6, 2.0)), cfl = u - lastLand < 0.3 ? 1 - (u - lastLand) / 0.3 : 0;
    C3.counter(c, CARD.x + 12, CARD.y + 140, CARD.w - 24, L('落入欄位', 'Sorted'), nIn + ' / ' + N, COL.yellow, { a: ca, h: 44, size: 26, flash: cfl });

    /* 分布圖 */
    const ga = k * ease(seg(u, 0.8, 1.5));
    axes(c, ga, { bins: 1 - 0.6 * ease(seg(u, 6.6, 7.6)) });
    /* 已落下的珠子 */
    const cv = ease(seg(u, 6.6, 7.6));
    C3.withA(c, k, () => {
      for (let i = 0; i < N; i++) {
        if (u < LAUNCH[i] + FLY) continue;
        const [bx, by] = beadXY(i), land = bump(seg(u, LAUNCH[i] + FLY, LAUNCH[i] + FLY + 0.35));
        if (land > 0.02) W5.glow(c, bx, by, 18, eCol(E0[i]), 0.6 * land);
        W5.ball(c, bx, by, BR * (1 + 0.25 * land), eCol(E0[i]));
      }
    });
    /* 飛行中的分身 */
    for (let i = 0; i < N; i++) {
      const p = seg(u, LAUNCH[i], LAUNCH[i] + FLY);
      if (p <= 0 || p >= 1) continue;
      const tl = t0 + LAUNCH[i], st = C3.bounce(i * 3 + 17, tl, BOX.x0 + RD + 5, BOX.y0 + RD + 5, BOX.x1 - RD - 5, BOX.y1 - RD - 5, vOf(i));
      const [bx, by] = beadXY(i), e = ease(p), qx = (st.x + bx) / 2, qy = Math.min(st.y, by) - 90;
      const m = 1 - e, x = m * m * st.x + 2 * m * e * qx + e * e * bx, y = m * m * st.y + 2 * m * e * qy + e * e * by;
      C3.withA(c, k, () => { W5.glow(c, x, y, 16, eCol(E0[i]), 0.5); W5.ball(c, x, y, lerp(RD, BR, e), eCol(E0[i])); });
      if (FIRST.indexOf(i) >= 0) {
        const E = E0[i], tag = E < 0.45 ? L('慢', 'slow') : E < 1.5 ? L('中', 'medium') : L('快', 'fast');
        T(c, k * bump(p) * 1.4, tag, x, y - 24, eCol(E), 22, 'center', false, 100);
      }
    }
    P(c, k * ease(seg(u, 1.9, 2.3)) * (1 - ease(seg(u, 5.6, 6.0))), L('依動能，落進橫軸的欄位', 'Each one drops into its energy bin'), 664, 150, COL.white, 22, 'center', false, 420);
    /* 平滑曲線 */
    curve(c, 0, COLD, k, { e1: EMAX * cv, fill: W5.rgba(COLD, 0.1 * cv), lw: 4.5, glow: 6 });
    const pe = K0 / 2, px = gx(pe), py = gy(fE(pe, 0));
    const pa = k * ease(seg(u, 7.4, 7.9));
    C3.withA(c, pa, () => { W5.glow(c, px, py, 20, COL.yellow, 0.5 + 0.2 * Math.sin(t * 4)); W5.ball(c, px, py, 7, COL.yellow); });
    P(c, pa, L('最多的分子：動能不高', 'Most molecules: low energy'), 600, 142, COL.yellow, 22, 'center', false, 320);
    C3.withA(c, pa, () => { c.strokeStyle = W5.rgba(COL.yellow, 0.8); c.lineWidth = 2; c.beginPath(); c.moveTo(px + 10, py); c.lineTo(440, 142); c.stroke(); });
    const ta = k * ease(seg(u, 7.9, 8.4));
    P(c, ta, L('少數很快：長長的尾巴', 'A few very fast: long tail'), 770, 352, TAIL, 22, 'center', false, 300);
    C3.withA(c, ta, () => { c.strokeStyle = W5.rgba(TAIL, 0.8); c.lineWidth = 2; c.beginPath(); c.moveTo(770, 370); c.lineTo(gx(3.4), gy(fE(3.4, 0)) - 4); c.stroke(); });
    P(c, k * ease(seg(u, 8.4, 8.9)), L('曲線下的面積＝分子總數', 'Area under curve = all molecules'), 664, 226, COLD, 22, 'center', false, 380);
    C3.title(c, k, L('低溫曲線 T₁：分子動能的分布', 'Cold curve T₁: how energy is spread'));
    C3.caption(c, C3.fin(s, 1, 9.0), L('把每顆分子依動能排好，就疊出動能分布曲線：多數偏慢，少數很快', 'Sorted by energy, they pile into a curve: most are slow, a few very fast'), COL.yellow, 504);
  }

  /* 盒中、欄位中的「能反應」分子（0°C） */
  const OVER0 = []; for (let i = 0; i < N; i++) if (E0[i] >= EA) OVER0.push(i);

  /* ══════════════ 第 2 步 ══════════════ */
  function step2(c, s) {
    const k = s.k, u = s.u, t = s.t;
    C3.backdrop(c, {});
    const hi = ease(seg(u, 2.0, 2.6)), hiFl = bump(seg(u, 2.0, 2.8));
    boxShell(c, BOX, k, COLD);
    molecules(c, BOX, k, { tau: t, ring: i => (E0[i] >= EA ? hi : 0), flash: i => (E0[i] >= EA ? hiFl : 0) });
    boxTitle(c, k, L('一盒氣體分子（0°C）', 'Gas molecules (0°C)'), COLD);
    /* 圖 */
    const ba = 1 - 0.75 * ease(seg(u, 0.4, 1.6));
    axes(c, k, { bins: 0.4, ea: u > 1.4 });
    C3.withA(c, k, () => {
      for (let i = 0; i < N; i++) {
        const [bx, by] = beadXY(i), over = E0[i] >= EA;
        const a = over ? 1 : ba;
        C3.withA(c, a, () => {
          if (over && hi > 0.02) W5.glow(c, bx, by, 22, COL.yellow, (0.45 + 0.2 * Math.sin(t * 5)) * hi);
          W5.ball(c, bx, by, BR, eCol(E0[i]));
          if (over && hi > 0.02) { c.globalAlpha *= hi; c.strokeStyle = COL.yellow; c.lineWidth = 2.4; c.beginPath(); c.arc(bx, by, BR + 3.5, 0, TAU); c.stroke(); }
        });
      }
    });
    const sw = ease(seg(u, 2.8, 4.0));
    tailFill(c, 0, k, sw, 'rgba(255,128,64,0.78)');
    curve(c, 0, COLD, k, { fill: W5.rgba(COLD, 0.1), lw: 4.5, glow: 6 });
    eaLine(c, k * ease(seg(u, 0.6, 1.0)), ease(seg(u, 0.7, 1.6)), ease(seg(u, 1.3, 1.8)));
    if (seg(u, 1.4, 2.0) > 0 && u < 2.4) C3.flash(c, XEA, G.yAxis, bump(seg(u, 1.4, 2.2)) * k, COL.yellow, 30);
    P(c, k * ease(seg(u, 2.0, 2.4)) * (1 - ease(seg(u, 4.0, 4.3))), L('只有這顆跨過門檻', 'Only this one is past Ea'), 760, 300, COL.yellow, 22, 'center', false, 330);
    /* 放大視窗 */
    inset(c, k * ease(seg(u, 3.9, 4.2)), seg(u, 4.2, 5.0), [{ Tc: 0, line: COLD, fill: 'rgba(255,128,64,0.75)' }]);
    /* 讀數牌 */
    card(c, k, W5.rgba(TAIL, 0.6));
    const ra = k * ease(seg(u, 0.9, 1.4)), cnt = ease(seg(u, 4.4, 5.6)), nfl = bump(seg(u, 2.0, 2.6));
    T(c, ra, L('能反應的分子', 'Molecules that can react'), CARD.x + CARD.w / 2, CARD.y + 26, COL.white, 22, 'center', false, CARD.w - 24);
    c.save(); c.translate(CARD.x + 26, CARD.y + 72); c.scale(1 + 0.2 * nfl, 1 + 0.2 * nfl);
    T(c, ra, (u < 2.0 ? '? ' : OVER0.length) + ' / ' + N, 0, 0, COL.yellow, 30, 'left', true); c.restore();
    const pf = bump(seg(u, 5.5, 6.1));
    c.save(); c.translate(CARD.x + CARD.w - 24, CARD.y + 72); c.scale(1 + 0.2 * pf, 1 + 0.2 * pf);
    T(c, ra * ease(seg(u, 4.3, 4.6)), '≈ ' + pct(f0 * cnt), 0, 0, TAIL, 34, 'right', true); c.restore();
    C3.meterBar(c, CARD.x + 24, CARD.y + 100, CARD.w - 48, 16, (f0 * cnt) / 0.05, TAIL, { a: ra });
    T(c, ra * ease(seg(u, 4.4, 4.8)), L('＝ Ea 右邊的橘色面積', '= orange area right of Ea'), CARD.x + CARD.w / 2, CARD.y + 146, DIM, 22, 'center', false, CARD.w - 24);
    C3.stamp(c, L('只有約 1%', 'Only ~1%'), 548, 200, COL.coral, seg(u, 6.6, 7.2), k, 26, 190);
    C3.title(c, k, L('活化能門檻 Ea', 'The activation-energy threshold Ea'));
    C3.caption(c, C3.fin(s, 2, 7.6), L('動能超過 Ea 的分子才可能有效碰撞；低溫時只佔右邊很小的一塊', 'Only molecules above Ea can collide effectively — just a sliver when cold'), COL.yellow, 504);
  }

  /* ══════════════ 第 3 步 ══════════════ */
  const H0 = 1.0, H1 = 6.2;
  const heatK = u => ease(seg(u, H0, H1));
  const TcOf = u => 100 * heatK(u);
  /* 位置時間：速度隨 √(T/273) 變快，位置用積分 */
  function tau3(s) {
    const u = s.u, n = 48; let d = 0;
    for (let q = 0; q < n; q++) { const uu = u * (q + 0.5) / n; d += Math.sqrt((TcOf(uu) + 273.15) / 273.15); }
    return (s.t - s.u) + d * u / n;
  }
  /* 第 i 顆跨過 Ea 的時刻 */
  const CROSS3 = E0.map((e, i) => {
    if (e >= EA) return -1;
    const Tc = EA * 273.15 / e - 273.15; if (Tc > 100) return Infinity;
    let lo = H0, hi = H1; for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (TcOf(m) < Tc) lo = m; else hi = m; } return (lo + hi) / 2;
  });
  function step3(c, s) {
    const k = s.k, u = s.u, t = s.t, Tc = TcOf(u), fr = frac(Tc);
    C3.backdrop(c, {});
    const warm = Tc / 100;
    boxShell(c, BOX, k, C3.mixHex(COLD, HOT, warm));
    molecules(c, BOX, k, {
      tau: tau3(s), Tc,
      ring: i => (CROSS3[i] < 0 ? 1 : ease(seg(u, CROSS3[i], CROSS3[i] + 0.25))),
      flash: i => (CROSS3[i] > 0 ? bump(seg(u, CROSS3[i], CROSS3[i] + 0.6)) : 0)
    });
    boxTitle(c, k, L('一盒氣體分子（', 'Gas molecules (') + Math.round(Tc) + '°C' + L('）', ')'), C3.mixHex(COLD, HOT, warm));
    /* 圖 */
    axes(c, k, { bins: 0.4, ea: true });
    const da = ease(seg(u, 0.2, 0.9));
    curve(c, 0, COLD, k * (1 - da), { lw: 4.5 });
    curve(c, 0, COLD, k * da, { dash: [8, 7], lw: 3 });
    tailFill(c, Tc, k, 1, 'rgba(255,128,64,0.6)');
    curve(c, Tc, HOT, k * ease(seg(u, 0.6, 1.1)), { fill: W5.rgba(HOT, 0.08), lw: 5, glow: 6 });
    eaLine(c, k, 1, 1);
    /* 峰頂移動的軌跡 */
    const pc = K0 / 2, ph = kT(Tc) / 2;
    C3.withA(c, k * ease(seg(u, 1.2, 1.6)), () => {
      W5.glow(c, gx(ph), gy(fE(ph, Tc)), 18, HOT, 0.5 + 0.2 * Math.sin(t * 5));
      W5.ball(c, gx(ph), gy(fE(ph, Tc)), 6.5, HOT);
    });
    C3.oneArrow(c, gx(pc) + 14, gy(fE(pc, 0)) - 4, gx(pc) + 14, gy(fE(ph, Tc)) - 10, COL.white, { k: ease(seg(u, 6.4, 6.9)), lw: 4, a: k * (fE(pc, 0) - fE(ph, Tc) > 0.08 ? 1 : 0) });
    /* 圖例 */
    const lg = k * da;
    C3.withA(c, lg, () => {
      c.lineCap = 'round';
      c.save(); c.setLineDash([7, 6]); c.strokeStyle = COLD; c.lineWidth = 3; c.beginPath(); c.moveTo(470, 132); c.lineTo(504, 132); c.stroke(); c.restore();
      c.strokeStyle = HOT; c.lineWidth = 5; c.beginPath(); c.moveTo(470, 164); c.lineTo(504, 164); c.stroke();
    });
    T(c, lg, L('0°C（虛線）', '0°C (dashed)'), 514, 132, COLD, 22, 'left', false, 120);
    T(c, lg * ease(seg(u, 0.6, 1.1)), Math.round(Tc) + '°C', 514, 164, HOT, 22, 'left', true, 120);
    /* 放大視窗：兩條尾巴 */
    inset(c, k, 1, [{ Tc: 0, line: COLD, dash: [6, 5], lw: 3 }, { Tc, line: HOT, fill: 'rgba(255,128,64,0.6)' }]);
    /* 讀數牌 */
    card(c, k, W5.rgba(HOT, 0.6));
    thermo(c, CARD.x + 30, CARD.y + 40, 0.3 + 0.6 * warm, k);
    T(c, k, Math.round(Tc) + '°C', CARD.x + 56, CARD.y + 38, HOT, 34, 'left', true);
    const nO = nOver(Tc), lastC = Math.max(-9, ...CROSS3.filter(x => x > 0 && x <= u)), cfl = u - lastC < 0.5 ? 1 - (u - lastC) / 0.5 : 0;
    T(c, k, L('能反應', 'Can react'), CARD.x + CARD.w - 20, CARD.y + 24, DIM, 22, 'right', false, 140);
    c.save(); c.translate(CARD.x + CARD.w - 20, CARD.y + 56); c.scale(1 + 0.2 * cfl, 1 + 0.2 * cfl);
    T(c, k, nO + ' / ' + N, 0, 0, COL.yellow, 28, 'right', true); c.restore();
    const endA = ease(seg(u, 6.6, 7.1));
    C3.meterBar(c, CARD.x + 24, CARD.y + 86, CARD.w - 140, 16, fr / 0.05, TAIL, { a: k, ghost: f0 / 0.05 });
    T(c, k, pct(fr), CARD.x + CARD.w - 20, CARD.y + 94, TAIL, 28, 'right', true);
    const w3 = [L('變矮', 'Lower'), L('變寬', 'Wider'), L('右移', '→ Right')];
    w3.forEach((w, q) => {
      const qa = k * ease(seg(u, 6.6 + q * 0.35, 7.0 + q * 0.35)), x = CARD.x + 16 + q * 94;
      C3.withA(c, qa, () => { c.strokeStyle = C_OK; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, CARD.y + 140); c.lineTo(x + 6, CARD.y + 147); c.lineTo(x + 16, CARD.y + 131); c.stroke(); });
      T(c, qa, w, x + 22, CARD.y + 140, COL.white, 22, 'left', false, q === 2 ? 84 : 72);
    });
    C3.stamp(c, L('面積相等：總數 90 不變', 'Equal areas: still 90'), (BOX.x0 + BOX.x1) / 2, 196, COL.yellow, seg(u, 7.6, 8.2), k, 24, LW);
    T(c, k * ease(seg(u, 1.4, 1.9)) * (1 - ease(seg(u, 6.2, 6.6))), L('分子變快，能量變大', 'Faster, more energetic'), CARD.x + CARD.w / 2, CARD.y + 140, DIM, 22, 'center', false, CARD.w - 24);
    P(c, k * ease(seg(u, 1.2, 1.6)) * (1 - ease(seg(u, 6.2, 6.6))), L('加熱中…', 'Heating…'), 560, 196, HOT, 22, 'center', false, 200);
    C3.title(c, k, L('高溫曲線 T₂', 'Hot curve T₂'));
    C3.caption(c, C3.fin(s, 3, 8.4) * endA, L('升溫後分子總數不變，曲線變矮變寬並往高能區移動，Ea 右邊面積跟著變大', 'Heated: lower, wider, shifted right — and the area past Ea grows'), COL.yellow, 504);
  }

  /* ══════════════ 第 4 步 ══════════════ */
  const SB = [{ x0: 30, y0: 92, x1: 180, y1: 236 }, { x0: 192, y0: 92, x1: 342, y1: 236 }];
  function step4(c, s) {
    const k = s.k, u = s.u, t = s.t;
    C3.backdrop(c, {});
    /* 兩盒並排 */
    const r1 = ease(seg(u, 2.2, 2.6)), r2 = [0, 1, 2, 3].map(q => ease(seg(u, 2.8 + q * 0.3, 3.1 + q * 0.3)));
    const OVER100 = []; for (let i = 0; i < N; i++) if (eAt(i, 100) >= EA) OVER100.push(i);
    boxShell(c, SB[0], k, COLD); boxShell(c, SB[1], k, HOT);
    molecules(c, SB[0], k, { tau: t, r: 4.6, spScale: 0.6, ring: i => (E0[i] >= EA ? r1 : 0), flash: i => (E0[i] >= EA ? bump(seg(u, 2.2, 2.8)) : 0) });
    molecules(c, SB[1], k, {
      tau: t * Math.sqrt(373.15 / 273.15), r: 4.6, spScale: 0.6, Tc: 100,
      ring: i => { const q = OVER100.length - 1 - OVER100.indexOf(i); return OVER100.indexOf(i) >= 0 ? r2[q] : 0; },
      flash: i => { const q = OVER100.length - 1 - OVER100.indexOf(i); return OVER100.indexOf(i) >= 0 ? bump(seg(u, 2.8 + q * 0.3, 3.4 + q * 0.3)) : 0; }
    });
    T(c, k, 'T₁ 0°C', (SB[0].x0 + SB[0].x1) / 2, 256, COLD, 24, 'center', true);
    T(c, k, 'T₂ 100°C', (SB[1].x0 + SB[1].x1) / 2, 256, HOT, 24, 'center', true);
    /* 圖 */
    axes(c, k, { bins: 0.4, ea: true });
    curve(c, 0, COLD, k, { dash: [8, 7], lw: 3 });
    tailFill(c, 100, k, 1, 'rgba(255,128,64,0.6)');
    curve(c, 100, HOT, k, { fill: W5.rgba(HOT, 0.08), lw: 5, glow: 6 });
    eaLine(c, k, 1, 1);
    /* 放大視窗：0°C 尾巴（深橘斜線）與 100°C 尾巴（橘）並排；多出來的面積閃動 */
    const pulse = 0.5 + 0.5 * Math.sin(t * 4), ex = ease(seg(u, 0.8, 1.4)), c0 = ease(seg(u, 1.4, 2.0));
    inset(c, k, 1, [{ Tc: 0, line: COLD, dash: [6, 5], lw: 3 }, { Tc: 100, line: HOT }], cc => {
      /* 100°C 尾巴（只有多出來的部分＝兩曲線之間） */
      cc.beginPath(); iPath(cc, 100);
      for (let q = 90; q >= 0; q--) { const E = lerp(EA, EMAX, q / 90); cc.lineTo(iX(E), iY(fE(E, 0))); }
      cc.closePath(); cc.fillStyle = 'rgba(255,128,64,' + (0.35 + 0.35 * ex * pulse).toFixed(3) + ')'; cc.fill();
      /* 0°C 尾巴 */
      cc.save(); cc.beginPath(); cc.moveTo(IX0, IYB); iPath(cc, 0, true); cc.lineTo(IX1, IYB); cc.closePath();
      cc.fillStyle = 'rgba(160,70,30,' + (0.55 + 0.3 * c0).toFixed(3) + ')'; cc.fill(); cc.clip();
      cc.strokeStyle = 'rgba(143,233,255,0.55)'; cc.lineWidth = 2;
      for (let x = IX0 - 120; x < IX1; x += 10) { cc.beginPath(); cc.moveTo(x, IYB); cc.lineTo(x + 60, IYB - 60); cc.stroke(); }
      cc.restore();
    });
    P(c, k * ex, L('升溫多出來的', 'Extra from heating'), 820, 168, TAIL, 22, 'center', false, 210);
    T(c, k * c0, L('斜線＝0°C 原有的', 'Hatched = at 0°C'), 820, 204, COLD, 22, 'center', false, 200);
    /* 量條卡 */
    C3.panel(c, 30, 276, 312, 200, { a: k, bg: 'rgba(11,26,21,0.9)', col: W5.rgba(TAIL, 0.6), lw: 2.2 });
    T(c, k, L('能反應的分子', 'Molecules that can react'), 186, 302, COL.white, 22, 'center', false, 290);
    const g1 = ease(seg(u, 3.6, 4.4)), g2 = ease(seg(u, 4.4, 5.6)), BX0 = 46, BWM = 270, SC = BWM / f100;
    const row = (y, lab, col, f, g, n) => {
      const w = T(c, k, lab, BX0, y, col, 22, 'left', true);
      T(c, k * ease(seg(g, 0.8, 1)), L('（' + n + ' 顆）', '(' + n + ' of 90)'), BX0 + w + 8, y, COL.white, 22, 'left', false, 130);
      T(c, k * Math.min(1, g * 3), pct(f * g), BX0 + BWM, y, TAIL, 26, 'right', true);
      C3.withA(c, k, () => {
        c.fillStyle = 'rgba(246,243,234,0.08)'; W5.rr(c, BX0, y + 16, BWM, 18, 9); c.fill();
        if (g > 0.01) { const gr = c.createLinearGradient(BX0, 0, BX0 + BWM, 0); gr.addColorStop(0, '#ffb070'); gr.addColorStop(1, TAIL); c.fillStyle = gr; W5.rr(c, BX0, y + 16, Math.max(8, f * SC * g), 18, 9); c.fill(); }
      });
    };
    row(334, '0°C', COLD, f0, g1, OVER0.length);
    row(392, '100°C', HOT, f100, g2, OVER100.length);
    const aa = ease(seg(u, 5.6, 6.1)), xf = bump(seg(u, 5.8, 6.5));
    if (xf > 0.02) C3.withA(c, k, () => W5.glow(c, 186, 452, 90, COL.yellow, 0.3 * xf));
    c.save(); c.translate(186, 452); c.scale(1 + 0.2 * xf, 1 + 0.2 * xf);
    T(c, k * aa, L('多了 ×' + RATIO, '×' + RATIO + ' more'), 0, 0, COL.yellow, 30, 'center', false, 280); c.restore();
    C3.stamp(c, L('約 ' + RATIO + ' 倍', '≈ ' + RATIO + '×'), 548, 196, COL.coral, seg(u, 6.6, 7.2), k, 32, 180);
    C3.title(c, k, L('門檻右邊暴增', 'Beyond Ea the area soars'));
    C3.caption(c, C3.fin(s, 4, 7.6), L('只升溫 100°C，能反應的分子就多了約 4 倍——這就是升溫讓反應變快的原因', '+100°C gives ~4× more molecules that can react — so heat speeds reactions'), COL.yellow, 504);
  }

  W5.register('dist', {
    canvas: 'cvs-dist',
    steps: [10, 10, 10, 10],
    draw(c, s) {
      c.save(); clipTop(c);
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
      c.restore();
    }
  });
})();
