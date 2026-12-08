/* ==================================================================
   conc2_pick_1208_v1.js ｜ concerntration_2 tab5「三種濃度怎麼選分母」概念整合步驟動畫（cvs-pick，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）、assets/chem_glass25d_1207_v1.js（ChemGlass.beaker／shadow／cylGrad）。
         本檔不改共用庫；小量筒（同第 3 支 conc2_vol 畫法縮小）、牙膏管（同第 4 支 conc2_ppm 畫法縮小）、分式、色條、尺條寫在檔內。
   與第 1～4 支同款：分式卡、色條、「示意」小字；顏色：溶質＝粉紅、溶劑（水）＝青、溶液總量＝綠、結果＝黃、警示＝珊瑚。
   不畫計算機介面（學生在頁面下方的計算機操作；這支只講「分母怎麼選」）。
   版面（五步固定，不跳位）：
     上＝三張題目卡（x 18／330／642，寬 300；y 86～448）：卡頭（編號＋題名）、左小圖示（燒杯／量筒／牙膏管）、右題目數據；
       中線上掛單位小牌（wt%：g／g、vol%：mL／mL、ppm：mg／L）；下半＝分式、色條、結果（黃）。
     下＝每步一行重點（y 492）。
     第 5 步：三張卡收短成 y 86～240（只留圖示＋結果）；下方左＝同一杯 10 g 糖＋90 g 水的分式，右＝三條尺（分數／%／ppm）並排。
   五步（steps [10,10,10,11,12]）：
     1 三種題目：三張卡依序滑入；分式先寫成 ？／？；重點「分母該寫誰？」
     2 看質量：卡①分子 20 g、分母 20 g＋80 g、×100%；粉紅＋青色條＝綠條 100 g；分母收成 100 g；＝ 20%。
     3 看體積：卡②分子 30 mL、分母 30 mL＋120 mL；色條；分母收成 150 mL；＝ 20%；重點「國中：體積直接相加」。
     4 微量 ppm：卡③ 15 mg／5 L → ÷5 → 3 mg／1 L；1 L 水溶液視為 1 kg；＝ 3 ppm；寫成 % 是 0.0003%，所以用 mg 與 L。
     5 一次換算：同一杯 10 g 糖＋90 g 水：10 g／100 g ×100% ＝ 10%；三條尺 0.1／10 %／100,000 ppm 同一位置；
       10% ＝ 100,000 ppm（1% ＝ 10,000 ppm）；結語「分子＝溶質；分母＝整份溶液；單位要一致」。
   【示意／簡化（黃區）】
     ① 燒杯、量筒裡液體的淡色只是示意（真實糖水、酒精水溶液都無色透明）；卡③畫燒杯加一小點粉紅（微量氟離子，題目是水溶液；2026-12-08 改掉原本的牙膏管圖示，避免和題目不一致），
        卡③題目本身是 5 L 含氟水溶液。
     ② 卡②依國中規則把體積直接相加（30＋120＝150 mL）。
     ③ 卡③依國中近似：稀薄水溶液 1 L 視為 1 kg，所以 3 mg／L ＝ 3 mg／kg ＝ 3 ppm。
     ④ 色條、尺條長度依比例畫；卡③的氟太少，不畫色條，只寫成 % 對照（0.0003%）。
   draw 為時間純函式（只看 s.n／s.u／s.t／s.k）；無 Math.random。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined' || typeof ChemGlass === 'undefined') return;
  const ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T;
  const E = (u, a, b) => ease(seg(u, a, b));
  const PINK = '#f472b6', TEAL = '#4dd2ff', GREEN = '#33cc99', YEL = '#ffe066', CORAL = '#ff8040', DIM = '#a3b8b0', WHITE = '#f6f3ea';
  const STEPS = [10, 10, 10, 11, 12];

  /* ══════════════ 版面 ══════════════ */
  const CW = 300, CY = 86, CH_FULL = 362, CH_MIN = 154;
  const CXS = [18, 330, 642];
  const HEADY = 110, ICON_BASE = 214, GIV1 = 160, GIV2 = 196, DIVY = 240;
  const NUMY = 280, FY = 304, DENY = 329, GBY = 362, CBY = 392, RESY = 428;
  const KEYY = 492;
  const LIQ = '151,182,224';                        /* 淡色液體（示意） */
  /* 第 5 步 */
  const LB = { cx: 168, h1: 282, h2: 314, num: 349, fy: 373, den: 398, r1: 438, r2: 470 };
  const RL = { lx: 470, x0: 484, x1: 820, rows: [300, 368, 436], h: 20 };
  const BOXY = 510;

  const DATA = [
    { head: ['① 糖水', '① Sugar water'], chip: ['wt%：g／g', 'wt%: g/g'],
      g1: ['20 g 糖', '20 g sugar'], g2: ['＋ 80 g 水', '+ 80 g water'], g2c: TEAL,
      num: '20 g', dA: '20 g', dB: '80 g', dC: '100 g', s: 20, w: 80,
      sLab: '20 g', wLab: ['80 g 水', '80 g water'], tot: ['溶液 100 g', 'Solution 100 g'], res: '＝ 20%', sum: '20%' },
    { head: ['② 酒', '② Alcohol'], chip: ['vol%：mL／mL', 'vol%: mL/mL'],
      g1: ['30 mL 酒精', '30 mL alcohol'], g2: ['＋ 120 mL 水', '+ 120 mL water'], g2c: TEAL,
      num: '30 mL', dA: '30 mL', dB: '120 mL', dC: '150 mL', s: 30, w: 120,
      sLab: '30 mL', wLab: ['120 mL 水', '120 mL water'], tot: ['溶液 150 mL', 'Solution 150 mL'], res: '＝ 20%', sum: '20%' },
    { head: ['③ 微量氟', '③ Trace fluoride'], chip: ['ppm：mg／L', 'ppm: mg/L'],
      g1: ['15 mg 氟離子', '15 mg fluoride'], g2: ['在 5 L 水溶液', 'in 5 L solution'], g2c: GREEN,
      res: '＝ 3 ppm', sum: '3 ppm' }
  ];
  const TITLES = [
    ['三種題目', 'Three problems'],
    ['看質量：wt%', 'By mass: wt%'],
    ['看體積：vol%', 'By volume: vol%'],
    ['微量：ppm', 'Trace: ppm'],
    ['一次換算', 'One conversion']
  ];

  /* ══════════════ 文字小工具 ══════════════ */
  function multi(c, a, parts, x, y, size, maxW, align) {
    let sz = size;
    const meas = s => parts.reduce((w, p) => w + W5.tw(c, p[0], s), 0);
    while (sz > 22 && meas(sz) > maxW) sz -= 0.5;
    const tot = meas(sz);
    let x0 = align === 'left' ? x : align === 'right' ? x - tot : x - tot / 2;
    const r = { x0, w: tot, sz };
    if (a <= 0.02) return r;
    parts.forEach(p => { T(c, a * (p[2] == null ? 1 : p[2]), p[0], x0, y, p[1], sz, 'left'); x0 += W5.tw(c, p[0], sz); });
    return r;
  }
  const fit22 = (c, str, maxW, size) => C3.fitSize(c, str, maxW, size || 24, 22);
  const PLUS = ' ＋ ', X100 = '×100%';
  const denW = (d, c, s) => W5.tw(c, d.dA, s) + W5.tw(c, PLUS, s) + W5.tw(c, d.dB, s);
  const fracW = (d, c, s) => Math.max(W5.tw(c, d.num, s), denW(d, c, s), W5.tw(c, d.dC, s)) + 16;
  function fracSize(c) {
    let sz = 26;
    const ok = s => [0, 1].every(i => fracW(DATA[i], c, s) + 10 + W5.tw(c, X100, s) <= CW - 30);
    while (sz > 22 && !ok(sz)) sz -= 0.5;
    return sz;
  }
  function fracLine(c, a, cx, w) {
    C3.withA(c, a, () => {
      c.save(); c.strokeStyle = WHITE; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(cx - w / 2, FY); c.lineTo(cx + w / 2, FY); c.stroke(); c.restore();
    });
  }

  /* ══════════════ 小圖示 ══════════════ */
  function ell(c, x, y, rx, ry, a0, a1) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, a0 == null ? 0 : a0, a1 == null ? TAU : a1); }
  const rgbA = (s, a) => 'rgba(' + s + ',' + a + ')';

  function beakerIcon(c, x, base, a) {
    ChemGlass.beaker(c, { x, y: base, w: 76, h: 64, level: 0.6, col: LIQ, colA: 0.45, a });
  }

  /* 小量筒（第 3 支畫法縮小）：base＝桌面 y；fill 0..1 */
  function cylIcon(c, x, base, a) {
    if (a <= 0.02) return;
    const R = 16, ry = R * 0.24, top = base - 84, fy = base - 6, yb = fy - 6, x0 = x - R, x1 = x + R;
    const yAt = f => yb - f * (yb - top - 14);
    const fill = 0.75;
    c.save(); c.globalAlpha *= Math.min(1, a); c.lineJoin = 'round'; c.lineCap = 'round';
    ChemGlass.shadow(c, x, base - 1, (R + 12) * 2.4, 0.9);
    const fr = R + 11;
    c.fillStyle = 'rgba(200,232,246,0.22)'; c.beginPath(); c.moveTo(x - fr, fy); c.lineTo(x - fr, fy + 4); c.ellipse(x, fy + 4, fr, 4, 0, Math.PI, 0, true); c.lineTo(x + fr, fy); c.closePath(); c.fill();
    c.fillStyle = 'rgba(214,240,250,0.30)'; ell(c, x, fy, fr, 4); c.fill();
    c.strokeStyle = 'rgba(225,245,252,0.75)'; c.lineWidth = 1.3; ell(c, x, fy, fr, 4); c.stroke();
    const side = () => { c.beginPath(); c.moveTo(x0, top); c.lineTo(x0, yb); c.ellipse(x, yb, R, ry, 0, Math.PI, 0, true); c.lineTo(x1, top); c.ellipse(x, top, R, ry, 0, 0, Math.PI, true); c.closePath(); };
    c.fillStyle = ChemGlass.cylGrad(c, x0, x1, '170,215,235', 0.15); side(); c.fill();
    c.strokeStyle = 'rgba(200,235,248,0.5)'; c.lineWidth = 1.2; ell(c, x, top, R, ry, Math.PI, TAU); c.stroke();
    /* 液體（液面水平） */
    const yS = yAt(fill);
    c.save(); side(); c.clip();
    const g = c.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, rgbA(LIQ, 0.78)); g.addColorStop(0.3, rgbA(LIQ, 0.55)); g.addColorStop(0.6, rgbA(LIQ, 0.62)); g.addColorStop(1, rgbA(LIQ, 0.82));
    c.fillStyle = g;
    c.beginPath(); c.moveTo(x0, yS); c.lineTo(x0, yb); c.ellipse(x, yb, R, ry, 0, Math.PI, 0, true); c.lineTo(x1, yS); c.ellipse(x, yS, R, ry, 0, 0, Math.PI, false); c.closePath(); c.fill();
    c.restore();
    c.fillStyle = rgbA(LIQ, 0.5); ell(c, x, yS, R - 1.2, ry * 0.9); c.fill();
    c.strokeStyle = 'rgba(235,250,255,0.75)'; c.lineWidth = 1.2; ell(c, x, yS, R - 1.2, ry * 0.9, 0, Math.PI); c.stroke();
    /* 前壁、刻度、筒口 */
    c.strokeStyle = 'rgba(214,240,250,0.92)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x0, top); c.lineTo(x0, fy); c.moveTo(x1, top + 3); c.lineTo(x1, fy); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(x0 + R * 0.25, top + ry + 4, 2.5, yb - top - ry - 8);
    c.strokeStyle = 'rgba(240,250,255,0.8)';
    for (let i = 1; i <= 10; i++) {
      const maj = i % 5 === 0;
      c.lineWidth = maj ? 1.5 : 1.1;
      ell(c, x, yAt(i / 10), R, ry, maj ? Math.PI * 0.3 : Math.PI * 0.45, maj ? Math.PI * 0.95 : Math.PI * 0.8); c.stroke();
    }
    c.strokeStyle = 'rgba(214,240,250,0.92)'; c.lineWidth = 2.2; ell(c, x, top, R, ry, 0, Math.PI); c.stroke();
    c.beginPath(); c.moveTo(x1 - 2, top + 2); c.quadraticCurveTo(x1 + 3, top - 1, x1 + 6, top - 4); c.stroke();
    c.restore();
  }

  /* 牙膏管（第 4 支畫法縮小）：原點在管身中段，管軸沿 +x 指向管口 */
  function tubeIcon(c, x, y, ang, sc, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    ChemGlass.shadow(c, x + 6, ICON_BASE - 1, 120, 0.8);
    c.translate(x, y); c.rotate(ang); c.scale(sc, sc);
    c.beginPath();
    c.moveTo(-110, -36); c.lineTo(68, -28); c.quadraticCurveTo(88, -26, 92, -10); c.lineTo(100, -10);
    c.lineTo(100, 10); c.lineTo(92, 10); c.quadraticCurveTo(88, 26, 68, 28); c.lineTo(-110, 36); c.closePath();
    const g = c.createLinearGradient(0, -36, 0, 36);
    g.addColorStop(0, '#b9c9c6'); g.addColorStop(0.25, '#f2f7f5'); g.addColorStop(0.55, '#dfe9e6'); g.addColorStop(1, '#93a6a2');
    c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(214,236,230,0.8)'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#9fb2ae'; c.fillRect(-110, -36, 14, 72);
    c.strokeStyle = 'rgba(60,90,84,0.6)'; c.lineWidth = 2;
    for (let i = 0; i < 5; i++) { const xx = -108 + i * 2.8; c.beginPath(); c.moveTo(xx, -34); c.lineTo(xx, 34); c.stroke(); }
    c.fillStyle = '#16465a'; W5.rr(c, -86, -20, 148, 40, 8); c.fill();
    c.fillStyle = 'rgba(77,210,255,0.55)'; c.fillRect(-86, 14, 148, 4);
    /* 管面上一顆粉紅小點＝含氟（示意） */
    c.fillStyle = PINK; c.beginPath(); c.arc(-12, 0, 9, 0, TAU); c.fill();
    const cg = c.createLinearGradient(0, -14, 0, 14); cg.addColorStop(0, '#2c6f86'); cg.addColorStop(0.4, '#5fb6cf'); cg.addColorStop(1, '#1d4f60');
    c.fillStyle = cg; W5.rr(c, 100, -14, 28, 28, 5); c.fill();
    c.strokeStyle = 'rgba(214,236,230,0.6)'; c.lineWidth = 2; c.stroke();
    c.restore();
  }

  /* ══════════════ 每張卡的進度 ══════════════ */
  const FULL = { num: 1, den: 1, x100: 1, bar: 1, green: 1, col: 1, res: 1, div: 1, morph: 1, divOut: 1, kg: 1, pct: 1 };
  function prog(i, n, u) {
    const act = i + 2;
    if (n === 1 || n < act) return null;
    if (n > act) return FULL;
    if (i < 2) return { num: E(u, 0.8, 1.5), den: E(u, 1.8, 2.5), x100: E(u, 2.6, 3.2), bar: E(u, 3.4, 4.4), green: E(u, 4.6, 5.6), col: E(u, 6.0, 6.8), res: seg(u, 7.2, 7.9) };
    return { num: E(u, 0.8, 1.5), den: E(u, 1.8, 2.5), div: E(u, 3.0, 3.5), morph: E(u, 3.9, 4.7), divOut: E(u, 5.2, 5.7), kg: E(u, 5.2, 5.8), res: seg(u, 6.4, 7.1), pct: E(u, 7.8, 8.4) };
  }
  /* 卡片在第 n 步的「內容亮度」：作答中的卡 1，其他卡 0.5 */
  const dimFor = (i, n) => (n === 1 || n === 5) ? 1 : (i + 2 === n ? 1 : 0.5);

  function cardState(i, n, u, k) {
    const S = { i, x: CXS[i], dx: 0, dy: 0, a: 1, h: CH_FULL, low: 1, giv: 1, sum: 0, qA: 1, hi: 0 };
    if (n === 1) {
      const t0 = 0.3 + 1.6 * i, e = E(u, t0, t0 + 0.8);
      S.a = e; S.dy = (1 - e) * 40;
      S.qA = E(u, 5.0, 5.6);
    }
    S.dim = n === 1 ? 1 : lerp(dimFor(i, n - 1), dimFor(i, n), k);
    S.hi = n >= 2 && n <= 4 && i + 2 === n ? k : 0;
    if (n === 5) {
      S.low = 1 - E(u, 0, 0.6);
      S.h = lerp(CH_FULL, CH_MIN, E(u, 0.4, 1.4));
      S.giv = 1 - E(u, 0.6, 1.1);
      S.sum = E(u, 1.1, 1.7);
    }
    S.p = prog(i, n, u);
    S.chip = S.p ? (n === i + 2 ? E(u, 0.2, 0.8) : 1) : 0;
    return S;
  }

  /* ══════════════ 一張卡 ══════════════ */
  function card(c, S, FS, t, n, u) {
    const d = DATA[S.i], a = S.a; if (a <= 0.02) return;
    const x = S.x + S.dx, y0 = CY + S.dy, cx = x + CW / 2, dy = S.dy;
    const D = S.dim * a;
    /* 面板 */
    if (S.hi > 0.02) C3.withA(c, S.hi, () => {
      c.save(); c.shadowColor = YEL; c.shadowBlur = 18; c.strokeStyle = YEL; c.lineWidth = 3;
      W5.rr(c, x - 2, y0 - 2, CW + 4, S.h + 4, 18); c.stroke(); c.restore();
    });
    C3.panel(c, x, y0, CW, S.h, { a, bg: 'rgba(11,26,21,0.9)', col: S.hi > 0.5 ? YEL : 'rgba(246,243,234,0.28)' });
    /* 卡頭 */
    const hs = fit22(c, L(d.head[0], d.head[1]), CW - 32, 24);
    T(c, D, L(d.head[0], d.head[1]), x + 16, HEADY + dy, YEL, hs, 'left');
    /* 圖示 */
    const ix = x + 66, base = ICON_BASE + dy;
    C3.withA(c, D, () => {
      if (S.i === 0) beakerIcon(c, ix, base, 1);
      else if (S.i === 1) cylIcon(c, ix, base, 1);
      else {                       /* 卡③是水溶液：燒杯裡只有一小點粉紅（微量氟離子） */
        beakerIcon(c, ix, base, 1);
        c.save(); c.fillStyle = '#f472b6'; c.beginPath(); c.arc(ix, base - 26, 3, 0, Math.PI * 2); c.fill(); c.restore();
      }
    });
    /* 題目數據 */
    const gx = x + 126, gw = CW - 126 - 12;
    const g1 = L(d.g1[0], d.g1[1]), g2 = L(d.g2[0], d.g2[1]);
    T(c, D * S.giv, g1, gx, GIV1 + dy, PINK, Math.min(fit22(c, g1, gw), fit22(c, g2, gw)), 'left');
    T(c, D * S.giv, g2, gx, GIV2 + dy, d.g2c, Math.min(fit22(c, g1, gw), fit22(c, g2, gw)), 'left');
    /* 第 5 步：圖示右邊只留結果 */
    if (S.sum > 0.02) T(c, a * S.sum, d.sum, x + 126 + gw / 2, 176 + dy, YEL, 34, 'center');
    /* 中線 */
    const low = D * S.low;
    if (low > 0.02) C3.withA(c, low * 0.6, () => {
      c.save(); c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 1.5; c.setLineDash([6, 6]);
      c.beginPath(); c.moveTo(x + 14, DIVY + dy); c.lineTo(x + CW - 14, DIVY + dy); c.stroke(); c.restore();
    });
    /* 單位小牌（掛在中線上；第 5 步卡收短後剛好掛在卡底） */
    if (S.chip > 0.02) C3.P(c, a * S.chip * (n === 5 ? 1 : S.dim), L(d.chip[0], d.chip[1]), cx, DIVY + dy, YEL, 22, 'center', false, CW - 20);
    if (low <= 0.02) return;
    if (S.i < 2) lowerMassVol(c, S, d, FS, cx, low, t, n);
    else lowerPpm(c, S, d, FS, cx, low, t, n);
  }

  /* 卡①②下半：分式、色條、結果 */
  function lowerMassVol(c, S, d, FS, cx, a, t, n) {
    const p = S.p || { num: 0, den: 0, x100: 0, bar: 0, green: 0, col: 0, res: 0 };
    const fw = fracW(d, c, FS), xw = W5.tw(c, X100, FS), tot = fw + 10 + xw;
    const fx0 = cx - tot / 2, fcx = fx0 + fw / 2;
    const q = S.qA;
    /* 問號 */
    const pulse = n === 1 ? 0.75 + 0.25 * Math.sin(t * 4 + S.i) : 1;
    fracLine(c, a * Math.max(q, p.num), fcx, fw);
    T(c, a * q * (1 - p.num), '？', fcx, NUMY, PINK, FS, 'center');
    T(c, a * q * (1 - p.den) * pulse, '？', fcx, DENY, WHITE, FS, 'center');
    /* 分子 */
    T(c, a * p.num, d.num, fcx, NUMY, PINK, FS, 'center');
    /* 分母：溶質＋溶劑 → 收成溶液 */
    const dw = denW(d, c, FS), dA = a * p.den * (1 - p.col);
    if (dA > 0.02) {
      const sh = p.col * 10;
      let xx = fcx - dw / 2;
      T(c, dA, d.dA, xx + sh, DENY, PINK, FS, 'left'); xx += W5.tw(c, d.dA, FS);
      T(c, dA, PLUS, xx, DENY, WHITE, FS, 'left'); xx += W5.tw(c, PLUS, FS);
      T(c, dA, d.dB, xx - sh, DENY, TEAL, FS, 'left');
    }
    if (p.col > 0.02) {
      const gl = S.p === FULL ? 0 : Math.sin(Math.PI * seg(p.col, 0, 1));
      if (gl > 0.02) W5.glow(c, fcx, DENY, 70, GREEN, 0.45 * gl);
      T(c, a * p.col, d.dC, fcx, DENY, GREEN, FS, 'center');
    }
    T(c, a * p.x100, X100, fx0 + fw + 10, FY + 1, WHITE, FS, 'left');
    /* 色條：上綠（溶液）、下粉紅＋青（溶質＋溶劑） */
    const bx = S.x + S.dx + 16, bw = CW - 32, BH = 24, tot2 = d.s + d.w;
    const ps = bw * d.s / tot2, pw = bw * d.w / tot2;
    if (p.bar > 0.01) {
      const k1 = clamp01(p.bar * 2), k2 = clamp01(p.bar * 2 - 1);
      bar(c, bx, CBY, ps * k1, PINK, a, BH);
      bar(c, bx + ps, CBY, pw * k2, TEAL, a, BH);
      if (k2 > 0.02) { c.save(); c.globalAlpha *= a; c.strokeStyle = 'rgba(11,26,21,0.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx + ps, CBY - BH / 2); c.lineTo(bx + ps, CBY + BH / 2); c.stroke(); c.restore(); }
      T(c, a * clamp01((k1 - 0.7) * 3.3), d.sLab, bx + ps / 2, CBY + 1, WHITE, C3.fitSize(c, d.sLab, ps - 6, 22, 16), 'center');
      T(c, a * clamp01((k2 - 0.7) * 3.3), L(d.wLab[0], d.wLab[1]), bx + ps + 10, CBY + 1, WHITE, 22, 'left', false, pw - 20);
    }
    if (p.green > 0.01) {
      bar(c, bx, GBY, bw * p.green, GREEN, a, BH);
      T(c, a * clamp01((p.green - 0.6) * 2.5), L(d.tot[0], d.tot[1]), bx + 10, GBY + 1, WHITE, 22, 'left', false, bw - 20);
    }
    resultStamp(c, a, d.res, cx, p.res, S.p === FULL);
  }

  /* 卡③下半：15 mg／5 L → 3 mg／1 L ＝ 3 ppm */
  function lowerPpm(c, S, d, FS, cx, a, t, n) {
    const p = S.p || { num: 0, den: 0, div: 0, morph: 0, divOut: 0, kg: 0, res: 0, pct: 0 };
    const fw = Math.max(W5.tw(c, '15 mg', FS), W5.tw(c, '5 L', FS)) + 16, fcx = cx - 18;
    const q = S.qA, pulse = n === 1 ? 0.75 + 0.25 * Math.sin(t * 4 + S.i) : 1;
    fracLine(c, a * Math.max(q, p.num), fcx, fw);
    T(c, a * q * (1 - p.num), '？', fcx, NUMY, PINK, FS, 'center');
    T(c, a * q * (1 - p.den) * pulse, '？', fcx, DENY, WHITE, FS, 'center');
    T(c, a * p.num * (1 - p.morph), '15 mg', fcx, NUMY, PINK, FS, 'center');
    T(c, a * p.morph, '3 mg', fcx, NUMY, PINK, FS, 'center');
    T(c, a * p.den * (1 - p.morph), '5 L', fcx, DENY, GREEN, FS, 'center');
    T(c, a * p.morph, '1 L', fcx, DENY, GREEN, FS, 'center');
    const dv = a * p.div * (1 - p.divOut);
    if (dv > 0.02) {
      const xr = fcx + fw / 2 + 10;
      T(c, dv, '÷ 5', xr, NUMY, YEL, 22, 'left');
      T(c, dv, '÷ 5', xr, DENY, YEL, 22, 'left');
    }
    /* 1 L 水溶液視為 1 kg */
    if (p.kg > 0.02) multi(c, a * p.kg, [[L('1 L 水溶液', '1 L solution'), GREEN], [L(' 視為 ', ' ≈ '), WHITE], ['1 kg', GREEN]], cx, GBY, 24, CW - 32);
    if (p.pct > 0.02) multi(c, a * p.pct, [[L('寫成 %：', 'As a %: '), WHITE], ['0.0003%', CORAL]], cx, CBY + 2, 24, CW - 32);
    resultStamp(c, a, d.res, cx, p.res, S.p === FULL);
  }

  function resultStamp(c, a, str, cx, rk, done) {
    if (rk <= 0.01) return;
    const e = ease(rk), sc = done ? 1 : lerp(1.35, 1, e);
    if (!done) { const gl = Math.sin(Math.PI * clamp01(rk)); if (gl > 0.02) W5.glow(c, cx, RESY, 80, YEL, 0.3 * gl); }
    c.save(); c.translate(cx, RESY); c.scale(sc, sc); c.translate(-cx, -RESY);
    T(c, a * clamp01(rk * 2), str, cx, RESY, YEL, 30, 'center');
    c.restore();
  }

  function bar(c, x, y, w, col, a, BH) {
    if (w <= 0.5 || a <= 0.02) return;
    C3.withA(c, a, () => {
      c.save(); c.fillStyle = col; W5.rr(c, x, y - BH / 2, w, BH, Math.min(6, w / 2)); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.18)'; W5.rr(c, x + 2, y - BH / 2 + 3, Math.max(0, w - 4), 5, 2.5); c.fill();
      c.restore();
    });
  }

  /* ══════════════ 第 5 步：同一杯，三種寫法 ══════════════ */
  function step5(c, u, FS) {
    const aH = E(u, 1.4, 2.0), aG = E(u, 1.7, 2.3);
    T(c, aH, L('同一杯糖水', 'One cup of sugar water'), LB.cx, LB.h1, WHITE, 24, 'center', false, 300);
    multi(c, aG, [[L('10 g 糖', '10 g sugar'), PINK], [PLUS, WHITE], [L('90 g 水', '90 g water'), TEAL]], LB.cx, LB.h2, 24, 300);
    /* 分式 10 g／100 g ×100% ＝ 10% */
    const aN = E(u, 2.4, 3.0), aD = E(u, 2.8, 3.4), aX = E(u, 3.2, 3.7), aR = E(u, 3.7, 4.3);
    const fw = W5.tw(c, '100 g', FS) + 16, xw = W5.tw(c, X100, FS), rs = '＝ 10%', rw = W5.tw(c, rs, FS);
    const tot = fw + 10 + xw + 12 + rw, x0 = LB.cx - tot / 2, fcx = x0 + fw / 2;
    C3.withA(c, aN, () => { c.save(); c.strokeStyle = WHITE; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(fcx - fw / 2, LB.fy); c.lineTo(fcx + fw / 2, LB.fy); c.stroke(); c.restore(); });
    T(c, aN, '10 g', fcx, LB.num, PINK, FS, 'center');
    T(c, aD, '100 g', fcx, LB.den, GREEN, FS, 'center');
    T(c, aX, X100, x0 + fw + 10, LB.fy + 1, WHITE, FS, 'left');
    T(c, aR, rs, x0 + fw + 10 + xw + 12, LB.fy + 1, YEL, FS, 'left');
    /* 1% ＝ 10,000 ppm → 10% ＝ 100,000 ppm */
    const a1 = E(u, 8.2, 8.8), a2 = E(u, 8.9, 9.5);
    multi(c, a2, [['10% ＝ ', YEL], ['100,000 ppm', YEL]], LB.cx, LB.r1, 26, 300);
    multi(c, a1, [[L('（1% ＝ 10,000 ppm）', '(1% = 10,000 ppm)'), WHITE]], LB.cx, LB.r2, 22, 300);

    /* 三條尺 */
    const names = [['分數', 'Fraction'], ['百分比', 'Percent'], ['ppm', 'ppm']];
    const ends = ['1', '100 %', '1,000,000'];
    const labs = [
      [[L('10 g ÷ 100 g ＝ ', '10 g ÷ 100 g = '), WHITE], ['0.1', YEL]],
      [[L('0.1 × 100 ＝ ', '0.1 × 100 = '), WHITE], ['10 %', YEL]],
      [[L('0.1 × 1,000,000 ＝ ', '0.1 × 1,000,000 = '), WHITE], ['100,000 ppm', YEL]]
    ];
    const tr = E(u, 4.4, 5.0), mx = lerp(RL.x0, RL.x1, 0.1), H = RL.h;
    RL.rows.forEach((y, r) => {
      if (tr <= 0.02) return;
      const gk = E(u, 5.0 + r * 0.8, 5.7 + r * 0.8);
      C3.withA(c, tr, () => {
        c.save();
        c.fillStyle = 'rgba(11,26,21,0.7)'; c.strokeStyle = 'rgba(246,243,234,0.22)'; c.lineWidth = 1.5;
        W5.rr(c, RL.x0 - 3, y - H / 2 - 3, RL.x1 - RL.x0 + 6, H + 6, 7); c.fill(); c.stroke();
        c.fillStyle = W5.rgba(GREEN, 0.85); W5.rr(c, RL.x0, y - H / 2, RL.x1 - RL.x0, H, 5); c.fill();
        c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = 1.2;
        for (let j = 1; j < 10; j++) { const xx = lerp(RL.x0, RL.x1, j / 10); c.beginPath(); c.moveTo(xx, y - H / 2); c.lineTo(xx, y + H / 2); c.stroke(); }
        if (gk > 0.01) { c.fillStyle = PINK; W5.rr(c, RL.x0, y - H / 2, (mx - RL.x0) * gk, H, 4); c.fill(); }
        c.restore();
      });
      T(c, tr, L(names[r][0], names[r][1]), RL.lx, y, WHITE, 22, 'right');
      T(c, tr, ends[r], RL.x1 + 10, y, WHITE, 22, 'left');
      T(c, tr, '0', RL.x0, y + H / 2 + 12, DIM, 16, 'center');
      multi(c, E(u, 5.4 + r * 0.8, 5.9 + r * 0.8), labs[r], mx + 12, y - 25, 22, 940 - mx - 12, 'left');
    });
    /* 同一個位置：虛線 */
    const dl = E(u, 7.6, 8.2);
    if (dl > 0.02) C3.withA(c, dl, () => {
      c.save(); c.strokeStyle = YEL; c.lineWidth = 2.5; c.setLineDash([7, 6]);
      const ya = RL.rows[0] - H / 2 - 6, yb = lerp(ya, RL.rows[2] + H / 2 + 6, dl);
      c.beginPath(); c.moveTo(mx, ya); c.lineTo(mx, yb); c.stroke(); c.restore();
    });
    /* 結語 */
    const sa = E(u, 9.8, 10.4);
    if (sa > 0.02) {
      const parts = [[L('分子＝', 'Top = '), WHITE], [L('溶質', 'solute'), PINK], [L('；分母＝', ';  bottom = '), WHITE], [L('整份溶液', 'whole solution'), GREEN], [L('；單位要一致', ';  same units'), YEL]];
      const r = multi(c, 0, parts, 480, BOXY, 24, 760);
      C3.withA(c, sa, () => { c.save(); c.fillStyle = 'rgba(11,26,21,0.93)'; W5.rr(c, r.x0 - 22, BOXY - 22, r.w + 44, 44, 14); c.fill(); c.lineWidth = 2; c.strokeStyle = YEL; c.stroke(); c.restore(); });
      multi(c, sa, parts, 480, BOXY, 24, 760);
    }
  }

  /* ══════════════ 主畫面 ══════════════ */
  function draw(c, s) {
    const n = s.n, u = s.u, t = s.t;
    C3.backdrop(c, {});
    const FS = fracSize(c);
    for (let i = 0; i < 3; i++) card(c, cardState(i, n, u, s.k), FS, t, n, u);

    /* 每步一行重點 */
    const KW = 920;
    if (n === 1) multi(c, E(u, 6.0, 6.6), [[L('三題都要算濃度：', 'All three ask for a concentration: '), WHITE], [L('分母該寫誰？', 'what goes on the bottom?'), YEL]], 480, KEYY, 24, KW);
    if (n === 2) multi(c, E(u, 4.8, 5.4), [[L('分母＝', 'Bottom = '), WHITE], [L('溶質質量', 'solute mass'), PINK], [PLUS, WHITE], [L('溶劑質量', 'solvent mass'), TEAL], [' ＝ ', WHITE], [L('溶液質量', 'solution mass'), GREEN]], 480, KEYY, 24, KW);
    if (n === 3) multi(c, E(u, 4.8, 5.4), [[L('分母＝', 'Bottom = '), WHITE], [L('溶液體積', 'solution volume'), GREEN], [L('（國中：體積直接相加）', '  (school rule: volumes just add up)'), DIM]], 480, KEYY, 24, KW);
    if (n === 4) multi(c, E(u, 8.6, 9.2), [[L('量很少：', 'Tiny amount: '), WHITE], [L('用 mg 和 L 算 ppm', 'use mg and L (ppm)'), YEL], [L('，不用 %', ', not %'), CORAL]], 480, KEYY, 24, KW);
    if (n === 5) step5(c, u, FS);

    /* 示意註記 */
    const na = n === 1 ? E(u, 4.4, 5.0) : n === 5 ? 1 - E(u, 9.4, 9.8) : 1;
    T(c, na, L('圖示與液體顏色為示意', 'Icons and colours are for show'), 944, 527, DIM, 16, 'right');

    C3.title(c, s.k, L(TITLES[n - 1][0], TITLES[n - 1][1]));
  }

  W5.register('pick', { canvas: 'cvs-pick', steps: STEPS, draw });
})();
