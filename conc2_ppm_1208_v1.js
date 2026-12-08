/* ==================================================================
   conc2_ppm_1208_v1.js ｜ concerntration_2 tab4「百萬分點濃度 (ppm)」步驟動畫（cvs-ppm，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）、assets/chem_glass25d_1207_v1.js（ChemGlass.shadow）。
         本檔不改共用庫；格點矩陣、電子秤（同第 2 支 conc2_wt 款式）、牙膏管、秤量皿、色條、分式卡、放大鏡內容寫在檔內。
   與第 1～3 支同款：實驗桌（桌面 y 470）、電子秤（液晶黃字）、右上分式卡、色條、「示意」小字；
   顏色：溶質（氟／粉紅那 1 格）＝粉紅、水＝青、整份（溶液、整條牙膏）＝綠、結果＝黃。
   版面：
     第 1 步：左＝格點視窗（50～410 × 92～452）；右＝格數、粉紅格數、分數、結論。
     第 2～4 步：左＝電子秤（中心 x 200）；右上＝換算小黑板（440～940 × 92～192）、分式卡（440～940 × 208～396）、
               右下色條（460～860，y 446）＋右端小放大鏡。
     第 5 步：左側秤淡出，換成兩條對照條（% 每 100 份／ppm 每 1,000,000 份）＋放大鏡；右下一行 CO₂。
   五步（steps [12,11,11,11,12]）：
     1 一百萬格：格點分級縮放 10 → 100 → 1000 → 1 萬 → 10 萬 → 100 萬（橫向 ×10、再往下 ×10 交替；視窗跟著縮小），
       只有 1 格粉紅；最後放大鏡回頭找到那 1 格；「1 ppm ＝ 一百萬份裡有 1 份」。
     2 1 mg／1 kg：一百萬格縮成一塊放上秤（1000 g）＝ 1 kg 水溶液，每格 1 mg；小黑板 1 kg ＝ 1000 g ＝ 1,000,000 mg；
       分式卡 1 ppm ＝ 1 mg／1 kg ＝ 1 mg／1,000,000 mg；水溶液 1 kg 約 1 L → 1 mg／L。
     3 牙膏 1450 ppm：1 kg 牙膏（示意）放上秤；卡片數字換成 1450 ppm ＝ 1450 mg／1 kg 牙膏；1 kg 牙膏含氟（離子）1450 mg ＝ 1.45 g；
       綠色比例條右端只有極細的粉紅一條（放大鏡看）；小字「常見約 1000～1500 ppm，這裡以 1450 ppm 為例」。
     4 只取 1 g 牙膏：牙膏管拿起、秤量皿歸零、擠出 1 g；卡片 1 g ＝ 1000 mg、1000 mg × 1450／1,000,000 ＝ 1.45 mg；
       放大鏡：1 g＝1000 格（40×25，每格 1 mg），粉紅只有 1.45 格；色條標「比例不變」。
     5 換成百分比：1450 ppm ＝ 1450／1,000,000 × 100% ＝ 0.145 %；左側兩條對照條粉紅一樣長：0.145 份／100 份 vs 1450 份／1,000,000 份；
       放大鏡看第 1 個 %＝10,000 ppm；小黑板「1 % ＝ 10,000 ppm」；右下「空氣中 CO₂ 約 400 ppm ＝ 0.04 %」。
   【示意／簡化（黃區）】
     ① 第 1 步太小的格子只畫成區塊格線；粉紅格在全圖時比真實比例畫得大一點並加光圈，才看得見。
     ② 第 2 步那塊「1 kg 水溶液」畫成平面方塊；1 mg 溶質溶進 1 kg 水，整份仍約 1 kg（國中近似）。
     ③ 1 kg 牙膏管、秤量皿 31.50 g（只為示範歸零）、牙膏白色與管身圖案都是示意；第 4 步放大鏡的 40×25 格是記數用。
     ④ 比例條與對照條上的粉紅寬度依真實比例畫（不到 1 px），只畫成 1 px 並用放大鏡看。
   draw 為時間純函式（只看 s.n／s.u／s.t／s.k）；無 Math.random。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined' || typeof ChemGlass === 'undefined') return;
  const ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const E = (u, a, b) => ease(seg(u, a, b));
  const PINK = '#f472b6', TEAL = '#4dd2ff', GREEN = '#33cc99', YEL = '#ffe066', CORAL = '#ff8040', DIM = '#a3b8b0', WHITE = '#f6f3ea';
  const INK = 'rgba(11,26,21,0.92)';
  const STEPS = [12, 11, 11, 11, 12];

  /* ══════════════ 版面 ══════════════ */
  const BENCH = 470;
  const VP = { x: 50, y: 92, w: 360, h: 360 };                 /* 第 1 步格點視窗 */
  VP.cx = VP.x + VP.w / 2; VP.cy = VP.y + VP.h / 2;
  const PK = { x: 437, y: 562 };                                /* 粉紅格（世界座標，格） */
  const LEVELS = [                                              /* 每一級包含粉紅格的區塊 [x0,y0,x1,y1] */
    [430, 562, 440, 563], [430, 560, 440, 570], [400, 560, 500, 570],
    [400, 500, 500, 600], [0, 500, 1000, 600], [0, 0, 1000, 1000]
  ];
  const COUNTS = ['10', '100', '1,000', '10,000', '100,000', '1,000,000'];
  const NAMES = [['十分之一', 'one tenth'], ['百分之一', 'one hundredth'], ['千分之一', 'one thousandth'],
    ['萬分之一', 'one ten-thousandth'], ['十萬分之一', 'one hundred-thousandth'], ['百萬分之一', 'one millionth']];
  const TR1 = [[0.9, 1.9], [2.3, 3.3], [3.7, 4.7], [5.1, 6.1], [6.5, 7.7]];   /* 第 1 步：五次 ×10 */
  const BLOCK = { x: 100, y: 200, w: 200, h: 200 };             /* 第 2 步：放在秤上的 1 kg 方塊 */

  const SC = { x: 200, back: 384, front: 426, bot: 468, hw: 125, bhw: 110 };
  const LCD = { x: 132, y: 433, w: 136, h: 30 };
  const BTN = { x: 300, y: 448 };
  const PANY = 408;                                             /* 秤盤上物體底部 y */

  const RX = 440, RW = 500;
  const BOARD = { x: RX, y: 92, w: RW, h: 100 };
  const CARD = { x: RX, y: 208, w: RW, h: 188 };
  const FY = 270;                                               /* 卡片分數線 y */
  const BAR = { x: 460, w: 400, y: 446, h: 26 };
  const BL = { x: 904, y: 446, r: 34 };                         /* 色條右端放大鏡 */
  const TUBE_REST = { x: 191, y: 374, a: -Math.atan2(8, 180) };
  const TUBE_SQ = { a: 0.6, tipX: 206, tipY: 338 };
  const FRAC = 1450 / 1e6;

  /* ══════════════ 小工具 ══════════════ */
  const fmt = v => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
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
  function panel(c, R, a, col) { C3.panel(c, R.x, R.y, R.w, R.h, { a, bg: 'rgba(11,26,21,0.88)', col: col || 'rgba(246,243,234,0.28)' }); }
  /* 分式：回傳寬度；draw=false 只量寬 */
  function fracW(c, num, den, size) { return Math.max(W5.tw(c, num, size), W5.tw(c, den, size)) + 16; }
  function fraction(c, cx, fy, num, numCol, den, denCol, size, a, aNum, aDen) {
    const lw = fracW(c, num, den, size);
    if (a * aNum > 0.02) C3.withA(c, a * aNum, () => {
      c.save(); c.strokeStyle = WHITE; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(cx - lw / 2, fy); c.lineTo(cx + lw / 2, fy); c.stroke(); c.restore();
    });
    T(c, a * aNum, num, cx, fy - size * 0.9, numCol, size, 'center');
    T(c, a * aDen, den, cx, fy + size * 0.95, denCol, size, 'center');
    return lw;
  }
  /* 一列：[{t:'text', s, col, a} | {f:[num,numCol,den,denCol], a, aN, aD}]，從 x0 靠左排；回傳總寬 */
  function rowW(c, items, size, gap) {
    return items.reduce((w, it, i) => w + (it.f ? fracW(c, it.f[0], it.f[2], size) : W5.tw(c, it.s, it.size || size)) + (i ? gap : 0), 0);
  }
  function row(c, items, cx, fy, size, gap, a, maxW) {
    let sz = size;
    while (sz > 22 && rowW(c, items, sz, gap) > maxW) sz -= 0.5;
    let x = cx - rowW(c, items, sz, gap) / 2;
    const xs = [];
    items.forEach((it, i) => {
      if (i) x += gap;
      if (it.f) {
        const w = fracW(c, it.f[0], it.f[2], sz);
        fraction(c, x + w / 2, fy, it.f[0], it.f[1], it.f[2], it.f[3], sz, a, it.aN == null ? 1 : it.aN, it.aD == null ? 1 : it.aD);
        xs.push({ x0: x, x1: x + w }); x += w;
      } else {
        const s2 = it.size ? it.size * sz / size : sz, w = W5.tw(c, it.s, s2);
        T(c, a * (it.a == null ? 1 : it.a), it.s, x, fy + 1, it.col || WHITE, s2, 'left', it.mono);
        xs.push({ x0: x, x1: x + w }); x += w;
      }
    });
    return xs;
  }

  /* ══════════════ 格點矩陣 ══════════════ */
  function frameCam(B, margin) {
    const bw = B[2] - B[0], bh = B[3] - B[1];
    const s = Math.min(VP.w / bw, VP.h / bh) * margin;
    return { s, wx: (B[0] + B[2]) / 2, wy: (B[1] + B[3]) / 2 };
  }
  function camAt(u) {
    let lv = 0, k = 0;
    for (let i = 0; i < TR1.length; i++) {
      if (u >= TR1[i][1]) lv = i + 1;
      else if (u > TR1[i][0]) { lv = i; k = ease(seg(u, TR1[i][0], TR1[i][1])); break; }
      else break;
    }
    const mg = i => (i === 5 ? 0.95 : 0.9);
    const A = frameCam(LEVELS[lv], mg(lv));
    if (k <= 0) return { s: A.s, ox: VP.cx - A.wx * A.s, oy: VP.cy - A.wy * A.s, lv, k: 0 };
    const B = frameCam(LEVELS[lv + 1], mg(lv + 1));
    const s = Math.exp(lerp(Math.log(A.s), Math.log(B.s), k));
    const wx = lerp(A.wx, B.wx, k), wy = lerp(A.wy, B.wy, k);
    return { s, ox: VP.cx - wx * s, oy: VP.cy - wy * s, lv, k };
  }
  /* 在 clip 矩形內畫世界區塊 Bk（格點線依縮放分級淡入） */
  function gridArea(c, cam, Bk, clip, a, cellCol) {
    if (a <= 0.02) return;
    const s = cam.s;
    const x0 = Math.max(clip.x, cam.ox + Bk[0] * s), x1 = Math.min(clip.x + clip.w, cam.ox + Bk[2] * s);
    const y0 = Math.max(clip.y, cam.oy + Bk[1] * s), y1 = Math.min(clip.y + clip.h, cam.oy + Bk[3] * s);
    if (x1 <= x0 || y1 <= y0) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
    c.fillStyle = cellCol || 'rgba(77,210,255,0.78)'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    const wx0 = (x0 - cam.ox) / s, wx1 = (x1 - cam.ox) / s, wy0 = (y0 - cam.oy) / s, wy1 = (y1 - cam.oy) / s;
    [[1, 0.9], [10, 0.95], [100, 1]].forEach(([d, base]) => {
      const px = d * s; if (px < 2.6) return;
      const la = clamp01((px - 2.6) / 10) * base;
      const lw = d === 1 ? Math.max(0.7, Math.min(2.4, px * 0.07)) : d === 10 ? Math.min(3, 1 + px * 0.02) : 2.6;
      c.strokeStyle = 'rgba(11,26,21,' + (0.85 * la).toFixed(3) + ')'; c.lineWidth = lw;
      c.beginPath();
      for (let k = Math.ceil(wx0 / d); k * d <= wx1; k++) { const x = cam.ox + k * d * s; c.moveTo(x, y0); c.lineTo(x, y1); }
      for (let k = Math.ceil(wy0 / d); k * d <= wy1; k++) { const y = cam.oy + k * d * s; c.moveTo(x0, y); c.lineTo(x1, y); }
      c.stroke();
    });
    c.restore();
  }
  function pinkCell(c, cam, a, ring) {
    if (a <= 0.02) return null;
    const s = cam.s, x = cam.ox + (PK.x + 0.5) * s, y = cam.oy + (PK.y + 0.5) * s;
    const sz = Math.max(s - Math.min(2.4, s * 0.07), 3.2);
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (s < 8) W5.glow(c, x, y, 18, PINK, 0.8);
    c.fillStyle = PINK; c.fillRect(x - sz / 2, y - sz / 2, sz, sz);
    if (ring > 0.02) {
      c.globalAlpha *= ring; c.strokeStyle = YEL; c.lineWidth = 2.6;
      c.beginPath(); c.arc(x, y, 9 + 3 * Math.sin(ring * 6), 0, TAU); c.stroke();
    }
    c.restore();
    return { x, y };
  }

  /* ══════════════ 電子秤（同 conc2_wt） ══════════════ */
  function readingStr(v, dec) { return (dec ? v.toFixed(2) : String(Math.floor(v + 1e-6))) + ' g'; }
  function scale(c, a, reading, dec, tareFlash) {
    if (a <= 0.02) return;
    const x = SC.x;
    c.save(); c.globalAlpha *= Math.min(1, a);
    ChemGlass.shadow(c, x, SC.bot + 2, SC.hw * 2.3, 1);
    c.fillStyle = '#1c2d28';
    [-1, 1].forEach(sg => { W5.rr(c, x + sg * (SC.hw - 22) - 12, SC.bot - 2, 24, 6, 3); c.fill(); });
    const tg = c.createLinearGradient(0, SC.back, 0, SC.front);
    tg.addColorStop(0, '#3d5a52'); tg.addColorStop(1, '#4b6b62');
    c.fillStyle = tg;
    c.beginPath(); c.moveTo(x - SC.bhw, SC.back); c.lineTo(x + SC.bhw, SC.back); c.lineTo(x + SC.hw, SC.front); c.lineTo(x - SC.hw, SC.front); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(214,236,230,0.35)'; c.lineWidth = 1.4; c.stroke();
    const fg = c.createLinearGradient(0, SC.front, 0, SC.bot);
    fg.addColorStop(0, '#2f4741'); fg.addColorStop(1, '#22352f');
    c.fillStyle = fg; W5.rr(c, x - SC.hw, SC.front, SC.hw * 2, SC.bot - SC.front, 6); c.fill();
    c.strokeStyle = 'rgba(214,236,230,0.3)'; c.stroke();
    const py0 = SC.back + 6, py1 = SC.front - 6, pw0 = SC.bhw - 18, pw1 = SC.hw - 22;
    const pg = c.createLinearGradient(x - pw1, 0, x + pw1, 0);
    pg.addColorStop(0, '#9fb3b4'); pg.addColorStop(0.35, '#dfe9ea'); pg.addColorStop(0.6, '#b9c8ca'); pg.addColorStop(1, '#8a9d9f');
    c.fillStyle = '#6f8284';
    c.beginPath(); c.moveTo(x - pw1, py1); c.lineTo(x + pw1, py1); c.lineTo(x + pw1, py1 + 4); c.lineTo(x - pw1, py1 + 4); c.closePath(); c.fill();
    c.fillStyle = pg;
    c.beginPath(); c.moveTo(x - pw0, py0); c.lineTo(x + pw0, py0); c.lineTo(x + pw1, py1); c.lineTo(x - pw1, py1); c.closePath(); c.fill();
    c.fillStyle = '#0b1a15'; W5.rr(c, LCD.x - 4, LCD.y - 3, LCD.w + 8, LCD.h + 6, 6); c.fill();
    c.fillStyle = '#16302a'; W5.rr(c, LCD.x, LCD.y, LCD.w, LCD.h, 4); c.fill();
    c.restore();
    T(c, a, readingStr(reading, dec), LCD.x + LCD.w - 8, LCD.y + LCD.h / 2 + 1, YEL, 24, 'right', true);
    const fl = tareFlash || 0;
    if (fl > 0.02) W5.glow(c, BTN.x, BTN.y, 26, YEL, 0.6 * fl);
    C3.withA(c, a, () => {
      c.save();
      c.fillStyle = fl > 0.3 ? '#c9b24a' : '#4c6a61'; c.beginPath(); c.arc(BTN.x, BTN.y, 9 - 1.5 * fl, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(230,240,236,0.6)'; c.lineWidth = 1.5; c.stroke();
      c.restore();
    });
  }

  /* ══════════════ 牙膏管（示意）：原點在管身中段，管軸沿 +x 指向管口 ══════════════ */
  function tube(c, x, y, ang, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const sq = o.squeeze || 0, hy = 1 - 0.16 * sq;
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.rotate(ang);
    /* 管身 */
    c.save(); c.scale(1, 1);
    c.beginPath();
    c.moveTo(-110, -36 * hy); c.lineTo(68, -28); c.quadraticCurveTo(88, -26, 92, -10); c.lineTo(100, -10);
    c.lineTo(100, 10); c.lineTo(92, 10); c.quadraticCurveTo(88, 26, 68, 28); c.lineTo(-110, 36 * hy); c.closePath();
    const g = c.createLinearGradient(0, -36, 0, 36);
    g.addColorStop(0, '#b9c9c6'); g.addColorStop(0.25, '#f2f7f5'); g.addColorStop(0.55, '#dfe9e6'); g.addColorStop(1, '#93a6a2');
    c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(214,236,230,0.8)'; c.lineWidth = 1.6; c.stroke();
    /* 封口壓紋 */
    c.fillStyle = '#9fb2ae'; c.fillRect(-110, -36 * hy, 14, 72 * hy);
    c.strokeStyle = 'rgba(60,90,84,0.6)'; c.lineWidth = 1.2;
    for (let i = 0; i < 5; i++) { const xx = -108 + i * 2.8; c.beginPath(); c.moveTo(xx, -34 * hy); c.lineTo(xx, 34 * hy); c.stroke(); }
    /* 印刷色帶 */
    c.fillStyle = '#16465a'; W5.rr(c, -86, -20 * hy, 148, 40 * hy, 8); c.fill();
    c.fillStyle = 'rgba(77,210,255,0.55)'; c.fillRect(-86, 14 * hy, 148, 3);
    c.restore();
    const lab = o.label;
    if (lab) T(c, 1, lab, -12, 1, YEL, 22, 'center', false, 140);
    /* 蓋子 */
    const ca = o.cap == null ? 1 : o.cap;
    if (ca > 0.02) C3.withA(c, ca, () => {
      const cx = 100 + (1 - ca) * 30;
      const cg = c.createLinearGradient(0, -14, 0, 14); cg.addColorStop(0, '#2c6f86'); cg.addColorStop(0.4, '#5fb6cf'); cg.addColorStop(1, '#1d4f60');
      c.fillStyle = cg; W5.rr(c, cx, -14, 28, 28, 5); c.fill();
      c.strokeStyle = 'rgba(214,236,230,0.6)'; c.lineWidth = 1.2; c.stroke();
    });
    c.restore();
  }
  function tubePose(n, u) {
    if (n === 3) {
      const k = E(u, 1.0, 1.7);
      return { x: TUBE_REST.x, y: TUBE_REST.y - (1 - k) * 90, a: TUBE_REST.a, al: E(u, 0.9, 1.4), cap: 1, sq: 0 };
    }
    if (n === 4) {
      const k = E(u, 0, 1.2), ex = E(u, 5.4, 6.4);
      const ca = Math.cos(TUBE_SQ.a), sa = Math.sin(TUBE_SQ.a);
      const sx = TUBE_SQ.tipX - 100 * ca, sy = TUBE_SQ.tipY - 100 * sa;
      const lift = Math.sin(Math.PI * k) * 30;
      return {
        x: lerp(TUBE_REST.x, sx, k) - ex * 130, y: lerp(TUBE_REST.y, sy, k) - lift - ex * 90,
        a: lerp(TUBE_REST.a, TUBE_SQ.a, k), al: 1 - ex, cap: 1 - E(u, 1.9, 2.4), sq: seg(u, 2.9, 5.2)
      };
    }
    return null;
  }

  /* ══════════════ 秤量皿與牙膏 ══════════════ */
  const DISH = { x: 200, y: 400, rx: 46, ry: 7, h: 11 };
  function dishBack(c, dy, a) {
    C3.withA(c, a, () => {
      c.save(); c.strokeStyle = 'rgba(214,236,244,0.55)'; c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(DISH.x, DISH.y + dy, DISH.rx, DISH.ry, 0, Math.PI, TAU); c.stroke(); c.restore();
    });
  }
  function dishFront(c, dy, a) {
    C3.withA(c, a, () => {
      const y = DISH.y + dy;
      c.save();
      c.fillStyle = 'rgba(210,228,236,0.26)';
      c.beginPath(); c.moveTo(DISH.x - DISH.rx, y); c.lineTo(DISH.x - DISH.rx + 5, y + DISH.h); c.lineTo(DISH.x + DISH.rx - 5, y + DISH.h); c.lineTo(DISH.x + DISH.rx, y);
      c.ellipse(DISH.x, y, DISH.rx, DISH.ry, 0, 0, Math.PI); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(226,242,248,0.9)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(DISH.x - DISH.rx, y); c.lineTo(DISH.x - DISH.rx + 5, y + DISH.h); c.lineTo(DISH.x + DISH.rx - 5, y + DISH.h); c.lineTo(DISH.x + DISH.rx, y); c.stroke();
      c.beginPath(); c.ellipse(DISH.x, y, DISH.rx, DISH.ry, 0, 0, Math.PI); c.stroke();
      c.restore();
    });
  }
  function blob(c, m, a) {
    if (m <= 0.01 || a <= 0.02) return;
    const w = 8 + 26 * Math.sqrt(m), h = 4 + 13 * m, bx = DISH.x, by = DISH.y + 4;
    C3.withA(c, a, () => {
      c.save();
      const g = c.createLinearGradient(0, by - h, 0, by);
      g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#cfdeda');
      c.fillStyle = g;
      c.beginPath(); c.moveTo(bx - w, by); c.quadraticCurveTo(bx - w * 0.9, by - h * 0.9, bx - w * 0.2, by - h); c.quadraticCurveTo(bx + w * 0.5, by - h * 1.05, bx + w, by); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(120,170,165,0.6)'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(bx - w * 0.6, by - h * 0.35); c.quadraticCurveTo(bx, by - h * 0.75, bx + w * 0.55, by - h * 0.3); c.stroke();
      c.restore();
    });
  }

  /* ══════════════ 色條（第 3、4 步） ══════════════ */
  function ratioBar(c, a, greenK, pinkA, labStr, trackA) {
    if (a <= 0.02) return;
    C3.withA(c, a * (trackA == null ? 1 : trackA), () => {
      c.save(); c.fillStyle = 'rgba(11,26,21,0.7)'; c.strokeStyle = 'rgba(246,243,234,0.22)'; c.lineWidth = 1.5;
      W5.rr(c, BAR.x - 3, BAR.y - BAR.h / 2 - 3, BAR.w + 6, BAR.h + 6, 8); c.fill(); c.stroke();
      const gw = BAR.w * greenK;
      if (gw > 1) {
        c.fillStyle = GREEN; W5.rr(c, BAR.x, BAR.y - BAR.h / 2, gw, BAR.h, 6); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.18)'; W5.rr(c, BAR.x + 2, BAR.y - BAR.h / 2 + 3, Math.max(0, gw - 4), 6, 3); c.fill();
      }
      if (pinkA > 0.02) {
        c.globalAlpha *= pinkA; c.fillStyle = PINK; c.fillRect(BAR.x + BAR.w - 1, BAR.y - BAR.h / 2, 1, BAR.h);
      }
      c.restore();
    });
    if (labStr && greenK > 0.5) T(c, a * clamp01((greenK - 0.5) * 3), labStr, BAR.x + 12, BAR.y + 1, WHITE, 22, 'left', false, BAR.w - 30);
  }
  function barLoupe(c, k) {
    if (k <= 0.02) return;
    const pinkW = 14;
    C3.loupe(c, BL.x, BL.y, BL.r, k, cc => {
      const endX = BL.x + 16;
      cc.fillStyle = GREEN; cc.fillRect(BL.x - BL.r, BL.y - 20, endX - pinkW - (BL.x - BL.r), 40);
      cc.fillStyle = PINK; cc.fillRect(endX - pinkW, BL.y - 20, pinkW, 40);
      cc.strokeStyle = 'rgba(246,243,234,0.4)'; cc.lineWidth = 2; cc.beginPath(); cc.moveTo(endX + 3, BL.y - 26); cc.lineTo(endX + 3, BL.y + 26); cc.stroke();
    }, { handle: false, from: [BAR.x + BAR.w - 1, BAR.y - BAR.h / 2 - 2], leadCol: 'rgba(244,114,182,0.8)' });
  }

  /* ══════════════ 第 4 步放大鏡：1 g ＝ 1000 格（40×25），粉紅 1.45 格 ══════════════ */
  const ML = { x: 200, y: 204, r: 92 };
  function gramLoupe(c, k, hi) {
    if (k <= 0.02) return;
    C3.loupe(c, ML.x, ML.y, ML.r, k, cc => {
      const cs = 3.0, gw = 40 * cs, gh = 25 * cs, x0 = ML.x - gw / 2, y0 = ML.y - gh / 2;
      cc.fillStyle = 'rgba(223,233,230,0.85)'; cc.fillRect(x0, y0, gw, gh);
      cc.strokeStyle = 'rgba(11,26,21,0.55)'; cc.lineWidth = 0.7; cc.beginPath();
      for (let i = 0; i <= 40; i++) { cc.moveTo(x0 + i * cs, y0); cc.lineTo(x0 + i * cs, y0 + gh); }
      for (let j = 0; j <= 25; j++) { cc.moveTo(x0, y0 + j * cs); cc.lineTo(x0 + gw, y0 + j * cs); }
      cc.stroke();
      const px = x0 + 22 * cs, py = y0 + 12 * cs;
      W5.glow(cc, px + cs * 0.7, py + cs / 2, 18, PINK, 0.5 + 0.4 * hi);
      cc.fillStyle = PINK; cc.fillRect(px + 0.4, py + 0.4, cs - 0.8, cs - 0.8); cc.fillRect(px + cs + 0.4, py + 0.4, cs * 0.45, cs - 0.8);
      if (hi > 0.02) { cc.save(); cc.globalAlpha *= hi; cc.strokeStyle = YEL; cc.lineWidth = 2; cc.beginPath(); cc.arc(px + cs * 0.7, py + cs / 2, 8, 0, TAU); cc.stroke(); cc.restore(); }
      T(cc, 1, L('1 格＝1 mg', '1 cell = 1 mg'), ML.x, ML.y - 54, WHITE, 18, 'center', false, 130);
      T(cc, 1, L('氟 1.45 格', 'F⁻ 1.45 cells'), ML.x, ML.y + 55, PINK, 18, 'center', false, 130);
    }, { handle: false, from: [DISH.x, DISH.y - 12] });
  }

  /* ══════════════ 第 5 步：% 與 ppm 對照條 ══════════════ */
  const CB = { x: 40, w: 360, h: 24, y1: 152, y2: 266 };
  const CL = { x: 132, y: 394, r: 72 };
  function compareBars(c, u) {
    const a1 = E(u, 3.4, 4.0), a2 = E(u, 4.6, 5.2);
    [[CB.y1, a1, 100, L('% ＝ 每 100 份', '% = per 100 parts'), L('氟 0.145 份 → 0.145 %', 'F⁻ 0.145 part → 0.145 %')],
     [CB.y2, a2, 0, L('ppm ＝ 每 1,000,000 份', 'ppm = per 1,000,000 parts'), L('氟 1450 份 → 1450 ppm', 'F⁻ 1450 parts → 1450 ppm')]].forEach(([y, a, segs, title, note], i) => {
      if (a <= 0.02) return;
      T(c, a, title, CB.x, y - 34, i ? GREEN : WHITE, 24, 'left', false, CB.w);
      C3.withA(c, a, () => {
        c.save();
        c.fillStyle = 'rgba(11,26,21,0.7)'; c.strokeStyle = 'rgba(246,243,234,0.22)'; c.lineWidth = 1.5;
        W5.rr(c, CB.x - 3, y - CB.h / 2 - 3, CB.w + 6, CB.h + 6, 7); c.fill(); c.stroke();
        c.fillStyle = 'rgba(223,233,230,0.82)'; c.fillRect(CB.x, y - CB.h / 2, CB.w, CB.h);
        if (segs) {
          c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = 1; c.beginPath();
          for (let k = 1; k < segs; k++) { const x = CB.x + k * CB.w / segs; c.moveTo(x, y - CB.h / 2); c.lineTo(x, y + CB.h / 2); }
          c.stroke();
          c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = 2; c.beginPath();
          for (let k = 10; k < segs; k += 10) { const x = CB.x + k * CB.w / segs; c.moveTo(x, y - CB.h / 2); c.lineTo(x, y + CB.h / 2); }
          c.stroke();
        } else {
          c.fillStyle = 'rgba(11,26,21,0.14)';
          for (let k = 0; k < 90; k++) c.fillRect(CB.x + k * 4, y - CB.h / 2, 1, CB.h);
        }
        W5.glow(c, CB.x + 1, y, 14, PINK, 0.55);
        c.fillStyle = PINK; c.fillRect(CB.x, y - CB.h / 2, 1.2, CB.h);
        c.restore();
      });
      T(c, a * E(u, i ? 5.4 : 4.2, i ? 6.0 : 4.8), note, CB.x + 110, y + 34, PINK, 22, 'left', false, CB.w - 110);
    });
  }
  function compareLoupe(c, k) {
    if (k <= 0.02) return;
    C3.loupe(c, CL.x, CL.y, CL.r, k, cc => {
      const seg1 = 100, x0 = CL.x - 54, pw = seg1 * FRAC / 0.01;        /* 1 % 放大成 100 px → 粉紅 14.5 px */
      [[CL.y - 18, true], [CL.y + 18, false]].forEach(([y, isPct]) => {
        cc.fillStyle = 'rgba(223,233,230,0.85)'; cc.fillRect(CL.x - CL.r, y - 11, CL.r * 2, 22);
        cc.fillStyle = PINK; cc.fillRect(x0, y - 11, pw, 22);
        cc.strokeStyle = 'rgba(11,26,21,0.85)'; cc.lineWidth = 1.2; cc.beginPath();
        if (!isPct) for (let j = 1; j < 10; j++) { const x = x0 + j * 10; cc.moveTo(x, y + 3); cc.lineTo(x, y + 11); }
        cc.stroke();
        cc.lineWidth = 3; cc.beginPath(); cc.moveTo(x0, y - 13); cc.lineTo(x0, y + 13); cc.moveTo(x0 + seg1, y - 13); cc.lineTo(x0 + seg1, y + 13); cc.stroke();
      });
      T(cc, 1, '1 %', x0 + seg1, CL.y - 44, WHITE, 18, 'right');
      T(cc, 1, '10,000 ppm', x0 + seg1, CL.y + 44, GREEN, 18, 'right');
    }, { handle: false, from: [CB.x + 1, CB.y2 + CB.h / 2 + 2] });
  }

  /* 第 1 步：放大鏡回頭找那 1 格（第 2 步開頭淡出） */
  function findLoupe(c, lk) {
    if (lk <= 0.02) return;
    C3.loupe(c, 396, 384, 62, lk, cc => {
      const cs = 12, gx = 396 - cs * 0.5, gy = 384 - cs * 0.5;
      cc.fillStyle = 'rgba(77,210,255,0.78)'; cc.fillRect(396 - 62, 384 - 62, 124, 124);
      cc.strokeStyle = 'rgba(11,26,21,0.7)'; cc.lineWidth = 1.2; cc.beginPath();
      for (let i = -6; i <= 6; i++) { cc.moveTo(gx + i * cs, 384 - 62); cc.lineTo(gx + i * cs, 384 + 62); cc.moveTo(396 - 62, gy + i * cs); cc.lineTo(396 + 62, gy + i * cs); }
      cc.stroke();
      cc.fillStyle = PINK; cc.fillRect(gx + 1, gy + 1, cs - 2, cs - 2);
    }, { handle: false });
  }
  function findLead(c, pc, lk) {
    if (lk <= 0.02) return;
    C3.withA(c, lk, () => { c.save(); c.setLineDash([6, 6]); c.strokeStyle = 'rgba(255,224,102,0.75)'; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(pc.x + 11, pc.y + 6); c.lineTo(396 - 55, 384 - 28); c.stroke(); c.restore(); });
  }

  /* ══════════════ 第 1 步右側文字 ══════════════ */
  function step1Text(c, u, cam, a) {
    if (a <= 0.02) return;
    let shown = cam.lv + (cam.k > 0.5 ? 1 : 0);
    const flash = cam.k > 0.5 ? Math.sin(Math.PI * clamp01((cam.k - 0.5) * 2)) : 0;
    const cx = 690;
    const aa = a * E(u, 0.2, 0.8);
    if (flash > 0.02) W5.glow(c, cx + 40, 130, 90, GREEN, 0.25 * flash * a);
    multi(c, aa, [[L('全部 ', 'All: '), WHITE], [COUNTS[shown], GREEN], [L(' 格', ' cells'), WHITE]], cx, 130, 32, 460);
    multi(c, aa, [[L('粉紅 ', 'Pink: '), WHITE], [L('只有 1', 'only 1'), PINK], [L(' 格', ' cell'), WHITE]], cx, 186, 28, 460);
    const den = COUNTS[shown];
    fraction(c, cx, 268, '1', PINK, den, GREEN, 32, aa, 1, 1);
    T(c, aa, L(NAMES[shown][0], NAMES[shown][1]), cx, 350, YEL, 28, 'center', false, 460);
    const ca = a * E(u, 9.4, 10.0);
    if (ca > 0.02) {
      const str = L('1 ppm ＝ 一百萬份裡有 1 份', '1 ppm = 1 part in 1,000,000 parts');
      const sz = C3.fitSize(c, str, 440, 26, 22), w = W5.tw(c, str, sz) + 40;
      C3.withA(c, ca, () => { c.save(); c.fillStyle = 'rgba(11,26,21,0.93)'; W5.rr(c, cx - w / 2, 386, w, 48, 14); c.fill(); c.lineWidth = 2.4; c.strokeStyle = YEL; c.stroke(); c.restore(); });
      T(c, ca, str, cx, 410, YEL, sz, 'center');
      T(c, ca, L('ppm：parts per million（百萬分點）', 'ppm: parts per million'), cx, 452, DIM, 22, 'center', false, 460);
    }
  }

  /* ══════════════ 主畫面 ══════════════ */
  const TITLES = [
    ['一百萬格裡的 1 格', '1 cell in a million'],
    ['1 ppm ＝ 1 mg／1 kg', '1 ppm = 1 mg per 1 kg'],
    ['牙膏 1450 ppm', 'Toothpaste: 1450 ppm'],
    ['只取 1 g 牙膏', 'Just 1 g of toothpaste'],
    ['換成百分比', 'Convert to percent']
  ];

  function draw(c, s) {
    const n = s.n, u = s.u, t = s.t;
    C3.backdrop(c, { bench: BENCH });
    const finalCam = frameCam(LEVELS[5], 0.95);
    const VPF = { s: finalCam.s, x: VP.cx - 500 * finalCam.s, y: VP.cy - 500 * finalCam.s };

    /* ───── 第 1 步：格點分級縮放 ───── */
    if (n === 1) {
      const cam = camAt(u);
      const a0 = E(u, 0, 0.6);
      const clip = { x: VP.x - 8, y: VP.y - 8, w: VP.w + 16, h: VP.h + 16 };
      if (cam.k > 0) gridArea(c, cam, LEVELS[cam.lv + 1], clip, a0 * cam.k);
      gridArea(c, cam, LEVELS[cam.lv], clip, a0);
      const ring = u > 7.7 ? 0.5 + 0.5 * Math.sin((u - 7.7) * 4) : 0;
      const pc = { x: cam.ox + (PK.x + 0.5) * cam.s, y: cam.oy + (PK.y + 0.5) * cam.s };
      /* 外框（目前整區） */
      const B0 = LEVELS[cam.lv], B1 = cam.k > 0 ? LEVELS[cam.lv + 1] : B0;
      const B = B0.map((v, i) => lerp(v, B1[i], cam.k));
      C3.withA(c, a0, () => {
        c.save(); c.beginPath(); c.rect(clip.x, clip.y, clip.w, clip.h); c.clip(); c.strokeStyle = 'rgba(51,204,153,0.9)'; c.lineWidth = 2.5;
        const x0 = cam.ox + B[0] * cam.s, y0 = cam.oy + B[1] * cam.s;
        c.strokeRect(x0 - 3, y0 - 3, (B[2] - B[0]) * cam.s + 6, (B[3] - B[1]) * cam.s + 6); c.restore();
      });
      /* 放大鏡回頭找那 1 格 */
      const lk = E(u, 8.3, 9.1);
      findLoupe(c, lk);
      pinkCell(c, cam, a0, ring * E(u, 7.7, 8.1));
      findLead(c, pc, lk);
      T(c, a0 * E(u, 7.7, 8.3), L('示意：太小的格子以區塊表示', 'Sketch: tiny cells drawn as blocks'), VP.x, 500, DIM, 17, 'left', false, 400);
      step1Text(c, u, cam, 1);
    }

    if (n === 2 && u < 0.7) {
      step1Text(c, 12, { lv: 5, k: 0 }, 1 - E(u, 0, 0.6));
      T(c, 1 - E(u, 0, 0.4), L('示意：太小的格子以區塊表示', 'Sketch: tiny cells drawn as blocks'), VP.x, 500, DIM, 17, 'left', false, 400);
    }

    /* ───── 第 2～5 步：電子秤 ───── */
    if (n >= 2) {
      /* 讀數 */
      let reading = 0, dec = false, tare = 0, scA = 1;
      if (n === 2) { scA = E(u, 0.6, 1.2); reading = 1000 * E(u, 1.6, 2.2); }
      if (n === 3) { reading = u < 0.3 ? 1000 : 1000 * E(u, 1.7, 2.2); }
      if (n === 4) {
        dec = true;
        const dishOn = u >= 1.8, tared = u >= 2.3;
        reading = u < 0.35 ? 1000 : !dishOn ? 0 : !tared ? 31.5 : seg(u, 2.9, 5.2);
        if (u < 0.35) dec = false;
        tare = Math.sin(Math.PI * seg(u, 2.0, 2.8));
      }
      if (n === 5) { scA = 1 - E(u, 0, 0.8); dec = true; reading = 1; }
      scale(c, scA, reading, dec, tare);
      if (n === 4) T(c, E(u, 2.0, 2.3) * (1 - E(u, 2.9, 3.3)), L('歸零', 'Tare'), BTN.x + 20, BTN.y - 22, YEL, 22, 'left');

      /* 第 2 步：一百萬格縮成方塊放上秤；第 3 步開頭移走 */
      if (n === 2 || (n === 3 && u < 1.0)) {
        let R, ga = 1;
        if (n === 2) {
          const m = E(u, 0.1, 1.1), dr = E(u, 1.2, 1.6);
          R = { x: lerp(VPF.x, BLOCK.x, m), y: lerp(VPF.y, BLOCK.y - 50, m) + 50 * dr, w: lerp(1000 * VPF.s, BLOCK.w, m) };
        } else {
          const m = E(u, 0, 0.8);
          R = { x: BLOCK.x - 60 * m, y: BLOCK.y - 50 * m, w: BLOCK.w }; ga = 1 - m;
        }
        const cam = { s: R.w / 1000, ox: R.x, oy: R.y };
        const clip = { x: R.x, y: R.y, w: R.w, h: R.w };
        C3.withA(c, ga, () => {
          ChemGlass.shadow(c, R.x + R.w / 2, PANY + 2, R.w * 1.05, n === 2 ? E(u, 1.3, 1.6) : 1);
          gridArea(c, cam, LEVELS[5], clip, 1);
          c.save(); c.strokeStyle = 'rgba(51,204,153,0.9)'; c.lineWidth = 2.5; c.strokeRect(R.x - 3, R.y - 3, R.w + 6, R.w + 6); c.restore();
          const pc = pinkCell(c, cam, 1, n === 2 ? E(u, 2.2, 2.6) * (0.5 + 0.5 * Math.sin(u * 4)) : 0);
          if (n === 2) {
            T(c, E(u, 1.6, 2.1), L('1 kg 水溶液', '1 kg water solution'), R.x + R.w / 2, R.y - 22, GREEN, 24, 'center');
            P(c, E(u, 2.3, 2.8), L('1 格＝1 mg', '1 cell = 1 mg'), pc.x + 18, pc.y - 34, PINK, 22, 'left');
          }
        });
      }

      if (n === 2) findLoupe(c, 1 - E(u, 0, 0.4));

      /* 牙膏管 */
      const tp = tubePose(n, u);
      if (n === 4) {
        const da = E(u, 1.0, 1.8), dy = -(1 - da) * 50;
        dishBack(c, dy, da);
        blob(c, seg(u, 2.9, 5.2), 1);
        dishFront(c, dy, da);
        /* 擠出的牙膏條 */
        const fa = seg(u, 2.8, 3.0) * (1 - seg(u, 5.2, 5.6));
        if (fa > 0.01) {
          const top = TUBE_SQ.tipY + 2 + seg(u, 5.1, 5.6) * 50, bot = DISH.y + 4 - (4 + 13 * seg(u, 2.9, 5.2)) + 2;
          const yb = lerp(top, bot, seg(u, 2.8, 3.1));
          if (yb > top + 1) {
            c.save(); c.lineCap = 'round'; c.strokeStyle = '#9fb7b2'; c.lineWidth = 11;
            c.beginPath(); c.moveTo(TUBE_SQ.tipX, top); c.lineTo(TUBE_SQ.tipX, yb); c.stroke();
            c.strokeStyle = '#f4faf8'; c.lineWidth = 8; c.stroke(); c.restore();
          }
        }
        T(c, E(u, 5.6, 6.1), L('1 g 牙膏', '1 g toothpaste'), DISH.x + 58, DISH.y - 22, WHITE, 24, 'left');
      }
      if (tp) tube(c, tp.x, tp.y, tp.a, { a: tp.al, cap: tp.cap, squeeze: tp.sq, label: L('氟 1450 ppm', 'F⁻ 1450 ppm') });
      if (n === 3) T(c, E(u, 1.6, 2.1), L('1 kg 牙膏（示意）', '1 kg toothpaste (sketch)'), SC.x, 300, GREEN, 24, 'center');
      if (n === 4) gramLoupe(c, E(u, 6.4, 7.2) * 1, E(u, 7.4, 7.8) * (0.6 + 0.4 * Math.sin(u * 4)));
      if (n === 5) {
        const fo = 1 - E(u, 0, 0.8);
        if (fo > 0.02) {
          dishBack(c, 0, fo); blob(c, 1, fo); dishFront(c, 0, fo);
          gramLoupe(c, fo, 0);
        }
        compareBars(c, u);
        compareLoupe(c, E(u, 6.4, 7.2));
      }
    }

    /* ───── 右上：換算小黑板 ───── */
    if (n >= 2) {
      const ba = n === 2 ? E(u, 2.5, 3.0) : 1;
      panel(c, BOARD, ba, 'rgba(255,224,102,0.35)');
      const swap = n === 5 ? E(u, 7.4, 8.0) : 0;
      const a1 = ba * (1 - swap);
      if (a1 > 0.02) {
        const k1 = n === 2 ? E(u, 2.7, 3.2) : 1, k2 = n === 2 ? E(u, 3.5, 4.0) : 1, k3 = n === 2 ? E(u, 4.4, 4.9) : 1;
        const hi4 = n === 4 ? Math.sin(Math.PI * seg(u, 6.4, 8.4)) : 0;
        const items = [{ s: '1 kg', col: GREEN, a: k1 }, { s: '＝', a: k2 }, { s: '1000 g', col: GREEN, a: k2 }, { s: '＝', a: k3 }, { s: '1,000,000 mg', col: GREEN, a: k3 }];
        const xs = row(c, items, BOARD.x + BOARD.w / 2, 158, 28, 12, a1, BOARD.w - 40);
        if (hi4 > 0.02) W5.glow(c, (xs[2].x0 + xs[2].x1) / 2, 158, 60, YEL, 0.3 * hi4 * a1);
        [[k2, xs[0], xs[2]], [k3, xs[2], xs[4]]].forEach(([k, A, B]) => {
          if (k <= 0.02) return;
          const xa = (A.x0 + A.x1) / 2, xb = (B.x0 + B.x1) / 2;
          C3.curveArrow(c, xa, 138, (xa + xb) / 2, 104, xb, 138, YEL, { k, lw: 3, a: a1 });
          T(c, a1 * k, '×1000', (xa + xb) / 2, 113, YEL, 22, 'center');
        });
      }
      if (swap > 0.02) {
        multi(c, swap, [['1 % ', WHITE], ['＝ ', WHITE], ['10,000 ppm', YEL]], BOARD.x + BOARD.w / 2, 126, 30, BOARD.w - 40);
        multi(c, swap, [[L('1 份／100 ', '1 per 100 '), WHITE], ['＝ ', WHITE], [L('10,000 份／1,000,000', '10,000 per 1,000,000'), GREEN]], BOARD.x + BOARD.w / 2, 168, 22, BOARD.w - 40);
      }
    }

    /* ───── 右：分式卡 ───── */
    if (n >= 2) {
      const ca = n === 2 ? E(u, 5.6, 6.1) : 1;
      panel(c, CARD, ca);
      const cx = CARD.x + CARD.w / 2, MW = CARD.w - 36;
      if (n === 2) {
        row(c, [{ s: '1 ppm', col: YEL, a: E(u, 5.8, 6.3) }, { s: '＝', a: E(u, 6.3, 6.6) },
          { f: ['1 mg', PINK, '1 kg', GREEN], aN: E(u, 6.4, 6.9), aD: E(u, 6.9, 7.4) }, { s: '＝', a: E(u, 7.6, 8.0) },
          { f: ['1 mg', PINK, '1,000,000 mg', GREEN], aN: E(u, 7.6, 8.0), aD: E(u, 7.9, 8.4) }], cx, FY, 28, 14, ca, MW);
        T(c, E(u, 8.8, 9.4), L('水溶液：1 kg 約 1 L，也可寫成 1 mg／L', 'In water: 1 kg ≈ 1 L, so also 1 mg/L'), cx, 362, WHITE, 22, 'center', false, MW);
      }
      if (n === 3) {
        const sw = E(u, 2.2, 2.8);
        if (sw < 0.98) row(c, [{ s: '1 ppm', col: YEL }, { s: '＝' }, { f: ['1 mg', PINK, '1 kg', GREEN] }, { s: '＝', a: 1 - E(u, 0, 0.5) },
          { f: ['1 mg', PINK, '1,000,000 mg', GREEN], aN: 1 - E(u, 0, 0.5), aD: 1 - E(u, 0, 0.5) }], cx, FY, 28, 14, 1 - sw, MW);
        T(c, 1 - E(u, 0, 0.5), L('水溶液：1 kg 約 1 L，也可寫成 1 mg／L', 'In water: 1 kg ≈ 1 L, so also 1 mg/L'), cx, 362, WHITE, 22, 'center', false, MW);
        const hl = Math.sin(Math.PI * seg(u, 2.6, 4.2));
        if (hl > 0.02) W5.glow(c, cx - 120, FY - 24, 90, YEL, 0.25 * hl);
        if (sw > 0.02) row(c, [{ s: '1450 ppm', col: YEL }, { s: '＝' }, { f: ['1450 mg', PINK, L('1 kg 牙膏', '1 kg toothpaste'), GREEN] }], cx, FY - 8, 28, 14, sw, MW);
        multi(c, E(u, 4.0, 4.6), [[L('1 kg 牙膏含氟（離子）', '1 kg toothpaste has F⁻ '), WHITE], ['1450 mg', PINK], [' ＝ ', WHITE, E(u, 5.0, 5.4)], ['1.45 g', YEL, E(u, 5.0, 5.4)]], cx, 334, 24, MW);
        T(c, E(u, 5.6, 6.1), L('常見含氟牙膏約 1000～1500 ppm，這裡以 1450 ppm 為例', 'Typical: about 1000–1500 ppm; here we use 1450 ppm'), cx, 372, DIM, 17, 'center', false, MW);
      }
      if (n === 4) {
        const fo = 1 - E(u, 5.8, 6.4);
        if (fo > 0.02) {
          row(c, [{ s: '1450 ppm', col: YEL }, { s: '＝' }, { f: ['1450 mg', PINK, L('1 kg 牙膏', '1 kg toothpaste'), GREEN] }], cx, FY - 8, 28, 14, fo, MW);
          multi(c, fo, [[L('1 kg 牙膏含氟（離子）', '1 kg toothpaste has F⁻ '), WHITE], ['1450 mg', PINK], [' ＝ ', WHITE], ['1.45 g', YEL]], cx, 334, 24, MW);
          T(c, fo, L('常見含氟牙膏約 1000～1500 ppm，這裡以 1450 ppm 為例', 'Typical: about 1000–1500 ppm; here we use 1450 ppm'), cx, 372, DIM, 17, 'center', false, MW);
        }
        multi(c, E(u, 6.6, 7.1), [[L('只取 1 g 牙膏', 'Take just 1 g'), WHITE], [' ＝ ', WHITE], ['1000 mg', GREEN]], cx, 240, 26, MW);
        const r2 = E(u, 7.4, 7.9);
        const xs = row(c, [{ s: '1000 mg', col: GREEN }, { s: '×', a: E(u, 7.6, 8.0) },
          { f: ['1450', PINK, '1,000,000', GREEN], aN: E(u, 7.8, 8.3), aD: E(u, 7.8, 8.3) }, { s: '＝', a: E(u, 8.4, 8.8) },
          { s: '1.45 mg', col: YEL, a: E(u, 8.6, 9.1) }], cx, 322, 28, 14, r2, MW);
        const hl = Math.sin(Math.PI * seg(u, 8.6, 10.4));
        if (hl > 0.02 && xs[4]) W5.glow(c, (xs[4].x0 + xs[4].x1) / 2, 322, 70, YEL, 0.3 * hl);
      }
      if (n === 5) {
        const fo = 1 - E(u, 0, 0.6);
        if (fo > 0.02) {
          multi(c, fo, [[L('只取 1 g 牙膏', 'Take just 1 g'), WHITE], [' ＝ ', WHITE], ['1000 mg', GREEN]], cx, 240, 26, MW);
          row(c, [{ s: '1000 mg', col: GREEN }, { s: '×' }, { f: ['1450', PINK, '1,000,000', GREEN] }, { s: '＝' }, { s: '1.45 mg', col: YEL }], cx, 322, 28, 14, fo, MW);
        }
        row(c, [{ s: '1450 ppm', col: YEL, a: E(u, 0.6, 1.1) }, { s: '＝', a: E(u, 1.0, 1.4) },
          { f: ['1450', PINK, '1,000,000', GREEN], aN: E(u, 1.2, 1.7), aD: E(u, 1.2, 1.7) }, { s: '× 100%', a: E(u, 1.9, 2.4) }], cx, FY - 8, 28, 14, 1, MW);
        const rk = seg(u, 2.6, 3.3);
        if (rk > 0.01) {
          const sc = lerp(1.35, 1, ease(rk)), ry = 352;
          c.save(); c.translate(cx, ry); c.scale(sc, sc); c.translate(-cx, -ry);
          multi(c, clamp01(rk * 2), [['＝ ', WHITE], ['0.145 %', YEL]], cx, ry, 34, MW);
          c.restore();
        }
      }
    }

    /* ───── 右下：比例條（第 3、4 步） ───── */
    if (n === 3 || n === 4 || (n === 5 && u < 0.8)) {
      const ba = n === 5 ? 1 - E(u, 0, 0.8) : 1;
      const gk = n === 3 ? E(u, 6.2, 7.2) : 1, pa = n === 3 ? E(u, 7.3, 7.6) : 1;
      const lab = n === 3 ? L('1 kg 牙膏', '1 kg toothpaste') : L('1 g 牙膏', '1 g toothpaste');
      if (n === 4) {
        const sw = E(u, 8.8, 9.4);
        ratioBar(c, ba, gk, pa, null);
        T(c, ba * (1 - sw), L('1 kg 牙膏', '1 kg toothpaste'), BAR.x + 12, BAR.y + 1, WHITE, 22, 'left');
        T(c, ba * sw, L('1 g 牙膏', '1 g toothpaste'), BAR.x + 12, BAR.y + 1, WHITE, 22, 'left');
      } else ratioBar(c, ba, gk, pa, lab, n === 3 ? E(u, 5.9, 6.3) : 1);
      barLoupe(c, ba * (n === 3 ? E(u, 7.8, 8.6) : 1));
      const la = n === 3 ? E(u, 8.6, 9.2) : n === 4 ? 1 - E(u, 8.8, 9.2) : 0;
      T(c, ba * la, L('氟（離子）只占這一細條', 'F⁻ is only this thin sliver'), BAR.x + BAR.w, BAR.y - 32, PINK, 22, 'right', false, 380);
      if (n === 4) T(c, ba * E(u, 9.2, 9.8), L('取多取少，比例不變：1450 ppm', 'Any amount: still 1450 ppm'), BAR.x + BAR.w, BAR.y - 32, YEL, 22, 'right', false, 380);
    }

    /* ───── 第 5 步：右下 CO₂ ───── */
    if (n === 5) {
      const a = E(u, 9.4, 10.0);
      if (a > 0.02) multi(c, a, [[L('空氣中 CO₂ 約 ', 'CO₂ in air: about '), WHITE], ['400 ppm', YEL], [' ＝ ', WHITE], ['0.04 %', YEL]], 930, 446, 24, 480, 'right');
      T(c, E(u, 8.0, 8.6), L('同一點點氟：ppm 寫成整數，比較好讀', 'Same tiny amount: ppm gives a whole number'), 690, 500, WHITE, 22, 'center', false, 480);
    }

    C3.title(c, s.k, L(TITLES[n - 1][0], TITLES[n - 1][1]));
  }

  W5.register('ppm', { canvas: 'cvs-ppm', steps: STEPS, draw });
})();
