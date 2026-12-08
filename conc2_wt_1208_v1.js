/* ==================================================================
   conc2_wt_1208_v1.js ｜ concerntration_2 tab2「溶解度 vs 飽和重量百分濃度」步驟動畫（cvs-wt，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）、assets/chem_glass25d_1207_v1.js（ChemGlass）、
         assets/chem_pour_rod_1207_v1.js（ChemPour）。本檔不改共用庫；電子秤、秤量皿、糖晶體、攪拌棒、色條、分式寫在檔內。
   與第 1 支 conc2_sat_1208_v1.js 同款：燒杯（ChemGlass）、秤量皿倒糖（晶體垂直落下）、玻璃棒攪拌、糖水極淡粉紅示意。
   版面（五步固定，不跳位）：
     左＝實驗桌（桌面 y 470）上的電子秤（中心 x 230），秤盤上 2.5D 燒杯（寬 170、高 180）；秤正面液晶顯示讀數（黃字，g）。
       第 1 步倒水用 ChemPour：左上方小燒杯順時針傾斜、杯嘴貼玻璃棒、水沿棒流下；秤讀數＝已倒進的水量。
     右上＝兩張分式卡：左「溶解度（假設）12 g／100 g 水」、右「飽和重量百分濃度 12 g／112 g 溶液 ×100% ≈ 10.7%」。
     右下＝兩條色條（同一比例尺）：上＝綠（整杯糖水）、下＝青（水）＋粉紅（糖）；第 5 步一起縮成 100 g 的比例。
     右上方 y 104 一行重點；第 5 步畫布底部一行總結。
   五步（steps [10,12,10,12,12]）：
     1 100 g 水：燒杯放上秤 → 歸零 → 沿玻璃棒倒 100 g 水（讀數 0→100，青條同步長）；標「溶解度的分母：只看水」。
     2 溶 12 g 到飽和：秤量皿倒 12 g 糖（24 顆晶體垂直落下），讀數 100→112、粉紅條接在青條後；攪拌全溶＝恰好飽和；
       左卡寫出溶解度＝12 g／100 g 水（分子粉紅、分母青）。
     3 整杯 112 g：重點行「水 100 ＋ 糖 12 ＝ 糖水 112」，綠條長到 112；秤讀數框綠光、箭頭指向綠條。
     4 兩個分母：右卡依序寫出 12 g／112 g 溶液 ×100% ≈ 10.7%；兩個分母發光、箭頭各指回青條／綠條；左卡「不是百分比」。
     5 100 g 糖水裡：兩條色條等比縮成 100 g；糖 100×10.7% ≈ 10.7 g、水 ≈ 89.3 g；重點「糖約 10.7 g，不是 12 g」；底部總結。
   【示意／簡化（黃區）】
     ① 糖的溶解度 12 g／100 g 水是為方便計算的假設值（左卡標「假設」）。
     ② 1 顆晶體＝0.5 g（記數用）；加糖後液面微小上升省略；糖水極淡粉紅只是示意（註明真實糖水無色透明）。
     ③ 空燒杯放上秤顯示 52 g 只是示範「歸零」用的數字，不是教學數據。
   draw 為時間純函式（只看 s.n／s.u／s.t／s.k）；無 Math.random。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined' || typeof ChemGlass === 'undefined' || typeof ChemPour === 'undefined') return;
  const ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const E = (u, a, b) => ease(seg(u, a, b));
  const PINK = '#f472b6', TEAL = '#4dd2ff', GREEN = '#33cc99', YEL = '#ffe066', CORAL = '#ff8040', DIM = '#a3b8b0', WHITE = '#f6f3ea';
  const STEPS = [10, 12, 10, 12, 12];

  /* ══════════════ 版面 ══════════════ */
  const BENCH = 470;
  const SC = { x: 230, back: 384, front: 426, bot: 468, hw: 125, bhw: 110 };      /* 電子秤 */
  const LCD = { x: 168, y: 433, w: 104, h: 30 };
  const BTN = { x: 322, y: 448 };
  const BK = { x: 230, y: 418, w: 170, h: 180, level: 0.55 };
  const BRY = BK.w * 0.13, BBOT = BK.y - BRY, BTOP = BBOT - BK.h, SURF = BBOT - 4 - (BK.h - 14) * BK.level;
  const PX = 238, LIPY = BTOP - BRY - 20;                 /* 糖堆中心 x、秤量皿杯嘴 y */
  const ROD = { tx: 168, ty: 128, bx: 212, by: 384 };     /* 倒水用玻璃棒 */
  const POUR_COL = 'rgba(120,205,238,0.72)';
  const COLX = 336;                                        /* 燒杯右側小字欄 */
  const HEADX = 716, HEADY = 104;                          /* 右側重點行 */
  const LC = { x: 480, y: 128, w: 192, h: 220 }, RC = { x: 682, y: 128, w: 268, h: 220 };
  const FY = 230;                                          /* 分數線 y */
  const BX = 520, PXG = 3.5, GY = 392, PY = 462, BH = 30, LABY = 427;   /* 色條 */
  const GRAV = 1900, VSINK = 220;
  const TARE_G = 52;

  /* ══════════════ 每一步的狀態 ══════════════ */
  function plan(n, u) {
    const S = { n, u };
    /* 燒杯放上秤、歸零 */
    S.drop = n === 1 ? E(u, 0.2, 1.2) : 1;
    S.tared = n === 1 ? u >= 2.2 : true;
    S.tareFlash = n === 1 ? Math.sin(Math.PI * seg(u, 1.9, 3.0)) : 0;
    /* 倒水 */
    S.app = n === 1 ? E(u, 2.6, 3.3) * (1 - E(u, 7.7, 8.4)) : 0;
    S.pour = n === 1 ? seg(u, 3.4, 7.4) : 1;
    S.W = 100 * S.pour;
    /* 加糖（第 2 步） */
    S.N = 24;
    if (n === 2) {
      S.dish = { in0: 0.4, in1: 1.1, t0: 1.1, t1: 1.5, r0: 1.4, r1: 2.9, o0: 3.5, o1: 4.2 };
      S.rod = [3.8, 4.4, 8.4, 9.0];
      S.m = lerp(-0.5, 12, seg(u, 4.6, 8.2));
    } else { S.dish = null; S.rod = null; S.m = n > 2 ? 12 : -1; }
    S.D = S.m < 0 ? 0 : Math.min(12, S.m);
    S.sugarIn = n < 2 ? 0 : n > 2 ? 12 : 0.5 * landedCount(S);
    S.reading = !S.tared ? (S.drop >= 1 ? TARE_G : 0) : S.W + S.sugarIn;
    /* 右側 */
    S.satA = n === 2 ? E(u, 9.0, 9.5) : n > 2 ? 1 : 0;
    S.lcA = n === 2 ? E(u, 9.4, 10.0) : n > 2 ? 1 : 0;
    S.lcNum = n === 2 ? E(u, 9.9, 10.4) : n > 2 ? 1 : 0;
    S.lcDen = n === 2 ? E(u, 10.4, 10.9) : n > 2 ? 1 : 0;
    S.green = n === 3 ? E(u, 2.6, 5.0) : n > 3 ? 1 : 0;
    S.rcA = n === 4 ? E(u, 0.3, 0.9) : n > 4 ? 1 : 0;
    S.rcNum = n === 4 ? E(u, 1.3, 1.8) : n > 4 ? 1 : 0;
    S.rcDen = n === 4 ? E(u, 2.1, 2.6) : n > 4 ? 1 : 0;
    S.rcX = n === 4 ? E(u, 2.9, 3.4) : n > 4 ? 1 : 0;
    S.rcRes = n === 4 ? seg(u, 3.8, 4.5) : n > 4 ? 1 : 0;
    S.notPct = n === 4 ? E(u, 9.2, 9.8) : n > 4 ? 1 : 0;
    S.arrL = n === 4 ? seg(u, 5.4, 6.4) : 0;
    S.arrR = n === 4 ? seg(u, 6.7, 7.7) : 0;
    S.arrA = n === 4 ? 1 : 0;
    S.hiL = n === 4 ? Math.max(0, Math.min(1, seg(u, 5.2, 5.7))) * (0.75 + 0.25 * Math.sin(u * 5)) : 0;
    S.hiR = n === 4 ? Math.max(0, Math.min(1, seg(u, 6.5, 7.0))) * (0.75 + 0.25 * Math.cos(u * 5)) : 0;
    /* 第 5 步：縮成 100 g */
    S.shrink = n === 5 ? E(u, 1.0, 3.0) : 0;
    return S;
  }

  /* ══════════════ 糖晶體（同第 1 支） ══════════════ */
  function centerOrder(cnt) {
    const mid = (cnt - 1) / 2, idx = [];
    for (let j = 0; j < cnt; j++) idx.push(j);
    return idx.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid) || a - b);
  }
  const PILE = (() => {
    const rows = [7, 6, 5, 4, 3, 3, 2], out = [];
    rows.forEach((cnt, r) => centerOrder(cnt).forEach(j => out.push({ x: PX + (j - (cnt - 1) / 2) * 11 + (r % 2 ? 2 : 0), y: BBOT - 3 - r * 8 })));
    return out;
  })();
  const DISH_SLOTS = (() => {
    const rows = [10, 9, 7, 4], out = [];
    rows.forEach((cnt, r) => centerOrder(cnt).forEach(j => out.push({ x: -50 + (j - (cnt - 1) / 2) * 8.4, y: 9 - r * 6.2 })));
    return out;
  })();
  let RANK = null;
  function releaseOrder(N) {
    if (RANK) return RANK;
    const ids = []; for (let i = 0; i < N; i++) ids.push(i);
    ids.sort((a, b) => (DISH_SLOTS[b].x - DISH_SLOTS[b].y * 0.6) - (DISH_SLOTS[a].x - DISH_SLOTS[a].y * 0.6));
    const rank = new Array(N); ids.forEach((id, k) => { rank[id] = k; });
    return (RANK = rank);
  }
  const relT = (S, j) => S.dish ? lerp(S.dish.r0, S.dish.r1, j / (S.N - 1)) : -99;
  const T_AIR = Math.sqrt(2 * (SURF - LIPY) / GRAV);
  function landedCount(S) {
    if (!S.dish) return 0;
    let k = 0; for (let j = 0; j < S.N; j++) if (S.u - relT(S, j) >= T_AIR) k++;
    return k;
  }
  function fallPos(S, j) {
    if (!S.dish) return S.n > 2 ? { x: PILE[j].x, y: PILE[j].y, landed: true } : null;
    const tt = S.u - relT(S, j);
    if (tt < 0) return null;
    const slot = PILE[j], jit = (hash(j * 3.7 + 1) - 0.5) * 10;
    if (tt < T_AIR) return { x: PX + jit, y: LIPY + 0.5 * GRAV * tt * tt, landed: false };
    const y = Math.min(slot.y, SURF + (tt - T_AIR) * VSINK), q = clamp01((y - SURF) / Math.max(1, slot.y - SURF));
    return { x: lerp(PX + jit, slot.x, ease(q)), y, landed: y >= slot.y - 0.01 };
  }
  function crystalScale(S, j) {
    const o = S.N - 1 - j;
    return 1 - seg(S.D, o * 0.5, o * 0.5 + 0.5);
  }
  function crystal(c, x, y, sc, seed, a) {
    if (sc <= 0.03 || a <= 0.02) return;
    const sz = 10 * sc;
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.rotate((hash(seed * 5.3 + 2) - 0.5) * 0.9);
    c.fillStyle = '#c94b8f'; c.fillRect(-sz / 2, -sz / 2, sz, sz);
    c.fillStyle = PINK; c.fillRect(-sz / 2, -sz / 2, sz * 0.82, sz * 0.82);
    c.fillStyle = 'rgba(255,240,248,0.85)'; c.fillRect(-sz / 2 + 1, -sz / 2 + 1, sz * 0.34, sz * 0.3);
    c.restore();
  }
  function drawCrystals(c, S, outside) {
    if (S.n > 2) return;
    for (let j = 0; j < S.N; j++) {
      const f = fallPos(S, j); if (!f) continue;
      if (outside && f.y > BTOP + 2) continue;
      crystal(c, f.x, f.y, f.landed ? crystalScale(S, j) : 1, j, 1);
    }
  }
  function ripples(c, S) {
    if (!S.dish) return;
    for (let j = 0; j < S.N; j++) {
      const tt = S.u - relT(S, j) - T_AIR; if (tt < 0 || tt > 0.4) continue;
      const q = tt / 0.4, x = PX + (hash(j * 3.7 + 1) - 0.5) * 10;
      c.save(); c.globalAlpha *= (1 - q) * 0.8; c.strokeStyle = 'rgba(235,250,255,0.9)'; c.lineWidth = 1.4;
      c.beginPath(); c.ellipse(x, SURF, 4 + 14 * q, 2 + 3.5 * q, 0, 0, TAU); c.stroke(); c.restore();
    }
  }

  /* 秤量皿：杯嘴（右上角）在 (px,py)，順時針傾斜倒糖 */
  function dish(c, S) {
    const d = S.dish; if (!d) return;
    const u = S.u, ain = E(u, d.in0, d.in1), aout = E(u, d.o0, d.o1), a = ain * (1 - aout);
    if (a <= 0.02) return;
    const px = PX - (1 - ain) * 170 - aout * 170, py = LIPY;
    const ang = 0.62 * E(u, d.t0, d.t1) * (1 - E(u, d.o0, d.o0 + 0.45));
    const rank = releaseOrder(S.N);
    c.save(); c.globalAlpha *= a; c.translate(px, py); c.rotate(ang);
    c.strokeStyle = 'rgba(214,236,244,0.55)'; c.lineWidth = 1.6;
    c.beginPath(); c.ellipse(-50, 0, 50, 6, 0, Math.PI, TAU); c.stroke();
    for (let i = 0; i < S.N; i++) {
      if (u >= relT(S, rank[i])) continue;
      const sl = DISH_SLOTS[i]; crystal(c, sl.x, sl.y, 0.8, i + 40, 1);
    }
    c.fillStyle = 'rgba(210,228,236,0.30)';
    c.beginPath(); c.moveTo(-100, 0); c.lineTo(-92, 16); c.lineTo(-8, 16); c.lineTo(0, 0); c.ellipse(-50, 0, 50, 6, 0, 0, Math.PI); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(226,242,248,0.9)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-100, 0); c.lineTo(-92, 16); c.lineTo(-8, 16); c.lineTo(0, 0); c.stroke();
    c.beginPath(); c.ellipse(-50, 0, 50, 6, 0, 0, Math.PI); c.stroke();
    c.restore();
    T(c, a * ain * (1 - E(u, d.o0, d.o0 + 0.35)), L('糖 12 g', '12 g sugar'), PX - 112, py + 4, PINK, 24, 'right', false, 120);
  }

  /* 攪拌用玻璃棒：下端在杯底繞圈 */
  function rodGeo(S, t) {
    const R = S.rod; if (!R) return null;
    const u = S.u, a = E(u, R[0], R[1]) * (1 - E(u, R[2], R[3]));
    if (a <= 0.02) return null;
    const stir = u > R[1] && u < R[2] ? 1 : 0;
    const ph = t * 5.2;
    const lift = (1 - E(u, R[0], R[1])) * 70 + E(u, R[2], R[3]) * 70;
    const sw = stir ? 1 : 0.15;
    const tip = { x: BK.x + 32 * Math.cos(ph) * sw, y: BBOT - 22 + 7 * Math.sin(ph) * sw - lift };
    const piv = { x: BK.x + 22, y: BTOP - 34 - lift };
    const dx = piv.x - tip.x, dy = piv.y - tip.y, dl = Math.hypot(dx, dy);
    const top = { x: tip.x + dx / dl * 280, y: tip.y + dy / dl * 280 };
    return { tip, top, a, stir };
  }
  function drawRod(c, g) {
    if (!g) return;
    c.save(); c.globalAlpha *= g.a; c.lineCap = 'round';
    c.strokeStyle = 'rgba(30,60,60,0.55)'; c.lineWidth = 9; c.beginPath(); c.moveTo(g.tip.x, g.tip.y); c.lineTo(g.top.x, g.top.y); c.stroke();
    c.strokeStyle = 'rgba(214,240,250,0.92)'; c.lineWidth = 6; c.beginPath(); c.moveTo(g.tip.x, g.tip.y); c.lineTo(g.top.x, g.top.y); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(g.tip.x - 1.5, g.tip.y); c.lineTo(g.top.x - 1.5, g.top.y); c.stroke();
    c.restore();
  }

  function liquidCol(D) {
    const f = 0.62 * Math.min(D, 12) / 12;
    const A = [120, 205, 238], B = [244, 114, 182];
    return A.map((v, i) => Math.round(lerp(v, B[i], f))).join(',');
  }

  /* ══════════════ 電子秤 ══════════════ */
  function scale(c, S) {
    const x = SC.x;
    ChemGlass.shadow(c, x, SC.bot + 2, SC.hw * 2.3, 1);
    /* 腳 */
    c.fillStyle = '#1c2d28';
    [-1, 1].forEach(sg => { W5.rr(c, x + sg * (SC.hw - 22) - 12, SC.bot - 2, 24, 6, 3); c.fill(); });
    /* 上面（梯形） */
    c.save();
    const tg = c.createLinearGradient(0, SC.back, 0, SC.front);
    tg.addColorStop(0, '#3d5a52'); tg.addColorStop(1, '#4b6b62');
    c.fillStyle = tg;
    c.beginPath(); c.moveTo(x - SC.bhw, SC.back); c.lineTo(x + SC.bhw, SC.back); c.lineTo(x + SC.hw, SC.front); c.lineTo(x - SC.hw, SC.front); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(214,236,230,0.35)'; c.lineWidth = 1.4; c.stroke();
    /* 正面 */
    const fg = c.createLinearGradient(0, SC.front, 0, SC.bot);
    fg.addColorStop(0, '#2f4741'); fg.addColorStop(1, '#22352f');
    c.fillStyle = fg; W5.rr(c, x - SC.hw, SC.front, SC.hw * 2, SC.bot - SC.front, 6); c.fill();
    c.strokeStyle = 'rgba(214,236,230,0.3)'; c.stroke();
    /* 不鏽鋼秤盤 */
    const py0 = SC.back + 6, py1 = SC.front - 6, pw0 = SC.bhw - 18, pw1 = SC.hw - 22;
    const pg = c.createLinearGradient(x - pw1, 0, x + pw1, 0);
    pg.addColorStop(0, '#9fb3b4'); pg.addColorStop(0.35, '#dfe9ea'); pg.addColorStop(0.6, '#b9c8ca'); pg.addColorStop(1, '#8a9d9f');
    c.fillStyle = '#6f8284';
    c.beginPath(); c.moveTo(x - pw1, py1); c.lineTo(x + pw1, py1); c.lineTo(x + pw1, py1 + 4); c.lineTo(x - pw1, py1 + 4); c.closePath(); c.fill();
    c.fillStyle = pg;
    c.beginPath(); c.moveTo(x - pw0, py0); c.lineTo(x + pw0, py0); c.lineTo(x + pw1, py1); c.lineTo(x - pw1, py1); c.closePath(); c.fill();
    c.restore();
    /* 液晶 */
    c.save();
    c.fillStyle = '#0b1a15'; W5.rr(c, LCD.x - 4, LCD.y - 3, LCD.w + 8, LCD.h + 6, 6); c.fill();
    c.fillStyle = '#16302a'; W5.rr(c, LCD.x, LCD.y, LCD.w, LCD.h, 4); c.fill();
    c.restore();
    const val = Math.floor(S.reading + 1e-6) + ' g';
    T(c, 1, val, LCD.x + LCD.w - 8, LCD.y + LCD.h / 2 + 1, YEL, 24, 'right', true);
    /* 歸零鈕 */
    const fl = S.tareFlash;
    if (fl > 0.02) W5.glow(c, BTN.x, BTN.y, 26, YEL, 0.6 * fl);
    c.save();
    c.fillStyle = fl > 0.3 ? '#c9b24a' : '#4c6a61'; c.beginPath(); c.arc(BTN.x, BTN.y, 9 - 1.5 * fl, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(230,240,236,0.6)'; c.lineWidth = 1.5; c.stroke();
    c.restore();
  }

  /* ══════════════ 燒杯 ══════════════ */
  function beaker(c, S, t) {
    const rod = rodGeo(S, t), dy = -(1 - S.drop) * 60;
    const level = BK.level * S.W / 100;
    ChemGlass.beaker(c, {
      x: BK.x, y: BK.y + dy, w: BK.w, h: BK.h, level, col: liquidCol(S.D), colA: 0.4, a: clamp01(S.drop * 1.6),
      inner: (cc) => {
        const act = S.n === 2 && S.m > -0.4 && S.m < 11.95 ? 1 : 0;
        if (act && S.u > 4.4) W5.glow(cc, PX, BBOT - 10, 46, PINK, 0.16);
        drawCrystals(cc, S, false);
        ripples(cc, S);
        drawRod(cc, rod);
      }
    });
    c.save(); c.beginPath(); c.rect(0, 32, 960, BTOP - 32); c.clip();
    drawCrystals(c, S, true);
    drawRod(c, rod);
    c.restore();
    return rod;
  }

  /* ══════════════ 文字小工具 ══════════════ */
  /* 多色一行字（置中或靠左），寬度超過 maxW 時一起縮字；回傳 {x0, w} */
  function multi(c, a, parts, x, y, size, maxW, align) {
    let sz = size;
    const meas = s => parts.reduce((w, p) => w + W5.tw(c, p[0], s), 0);
    while (sz > 22 && meas(sz) > maxW) sz -= 0.5;
    const tot = meas(sz);
    let x0 = align === 'left' ? x : x - tot / 2;
    const r = { x0, w: tot };
    if (a <= 0.02) return r;
    parts.forEach(p => { T(c, a * (p[2] == null ? 1 : p[2]), p[0], x0, y, p[1], sz, 'left'); x0 += W5.tw(c, p[0], sz); });
    return r;
  }
  function cardPanel(c, R, a, col) { C3.panel(c, R.x, R.y, R.w, R.h, { a, bg: 'rgba(11,26,21,0.88)', col: col || 'rgba(246,243,234,0.28)' }); }

  /* 分式：分子、分數線、分母；回傳幾何 */
  function fraction(c, cx, numStr, numCol, numA, denStr, denCol, denA, size, lineA) {
    const wN = W5.tw(c, numStr, size), wD = W5.tw(c, denStr, size), lw = Math.max(wN, wD) + 18;
    if (lineA > 0.02) C3.withA(c, lineA, () => {
      c.save(); c.strokeStyle = WHITE; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(cx - lw / 2, FY); c.lineTo(cx + lw / 2, FY); c.stroke(); c.restore();
    });
    T(c, numA, numStr, cx, FY - 24, numCol, size, 'center');
    T(c, denA, denStr, cx, FY + 25, denCol, size, 'center');
    return { lw, wD, x1: cx + lw / 2 };
  }

  /* ══════════════ 右上：分式卡 ══════════════ */
  function leftCard(c, S) {
    const a = S.lcA; if (a <= 0.02) return;
    cardPanel(c, LC, a);
    const cx = LC.x + LC.w / 2;
    /* 標題＋假設 */
    const tStr = L('溶解度', 'Solubility'), tag = L('（假設）', '(assumed)');
    let ts = 24, gs = 17;
    while (W5.tw(c, tStr, ts) + W5.tw(c, tag, gs) + 4 > LC.w - 24 && ts > 22) ts -= 0.5;
    while (W5.tw(c, tStr, ts) + W5.tw(c, tag, gs) + 4 > LC.w - 24 && gs > 16) gs -= 0.5;
    const tW = W5.tw(c, tStr, ts), gW = W5.tw(c, tag, gs), x0 = cx - (tW + gW + 4) / 2;
    T(c, a, tStr, x0, LC.y + 28, YEL, ts, 'left');
    T(c, a, tag, x0 + tW + 4, LC.y + 30, DIM, gs, 'left');
    const den = L('100 g 水', '100 g water');
    const sz = Math.min(fracSize(c), C3.fitSize(c, den, LC.w - 44, 28, 22));
    if (S.hiL > 0.02) W5.glow(c, cx, FY + 25, 80, TEAL, 0.32 * S.hiL);
    fraction(c, cx, '12 g', PINK, a * S.lcNum, den, TEAL, a * S.lcDen, sz, a * S.lcNum);
    T(c, a * S.notPct, L('不是百分比', 'Not a percent'), cx + 14, LC.y + 186, CORAL, 22, 'center', false, LC.w - 40);
  }
  const RDEN = () => L('112 g 溶液', '112 g solution'), XS = '×100%';
  const need = (c, s) => Math.max(W5.tw(c, '12 g', s), W5.tw(c, RDEN(), s)) + 18 + 10 + W5.tw(c, XS, s);
  function fracSize(c) { let sz = 28; while (sz > 22 && need(c, sz) > RC.w - 28) sz -= 0.5; return sz; }
  function rightCard(c, S) {
    const a = S.rcA; if (a <= 0.02) return;
    cardPanel(c, RC, a);
    const title = L('飽和重量百分濃度', 'Saturated mass %');
    T(c, a, title, RC.x + RC.w / 2, RC.y + 28, YEL, 24, 'center', false, RC.w - 24);
    const den = RDEN(), xs = XS;
    const sz = fracSize(c);
    const fw = Math.max(W5.tw(c, '12 g', sz), W5.tw(c, den, sz)) + 18;
    const x0 = RC.x + (RC.w - need(c, sz)) / 2, cx = x0 + fw / 2;
    if (S.hiR > 0.02) W5.glow(c, cx, FY + 25, 90, GREEN, 0.32 * S.hiR);
    fraction(c, cx, '12 g', PINK, a * S.rcNum, den, GREEN, a * S.rcDen, sz, a * S.rcNum);
    T(c, a * S.rcX, xs, x0 + fw + 10, FY + 1, WHITE, sz, 'left');
    /* 結果 */
    const rk = S.rcRes;
    if (rk > 0.01) {
      const e = ease(rk), sc = lerp(1.35, 1, e);
      const hl = S.n === 5 ? Math.sin(Math.PI * seg(S.u, 3.8, 5.6)) : 0;
      const rx = RC.x + RC.w - 18, ry = RC.y + 186;
      if (hl > 0.02) W5.glow(c, rx - 60, ry, 80, PINK, 0.3 * hl);
      c.save(); c.translate(rx, ry); c.scale(sc, sc); c.translate(-rx, -ry);
      T(c, a * clamp01(rk * 2), '≈ 10.7%', rx, ry, YEL, 30, 'right', true);
      c.restore();
    }
    return cx;
  }
  /* 分母 → 色條 的箭頭（第 4 步） */
  function denArrows(c, S, rcx) {
    if (S.arrA <= 0.02) return;
    if (S.arrL > 0.01) C3.curveArrow(c, LC.x + 20, FY + 44, LC.x - 12, 380, BX - 10, PY - 6, TEAL, { k: S.arrL, lw: 5, a: S.arrA });
    if (S.arrR > 0.01) C3.curveArrow(c, rcx, FY + 46, rcx + 2, 320, rcx, GY - BH / 2 - 6, GREEN, { k: S.arrR, lw: 5, a: S.arrA });
  }

  /* ══════════════ 右下：色條 ══════════════ */
  function bar(c, x, y, w, col, a, r) {
    if (w <= 0.5 || a <= 0.02) return;
    C3.withA(c, a, () => {
      c.save(); c.fillStyle = col; W5.rr(c, x, y - BH / 2, w, BH, Math.min(r == null ? 6 : r, w / 2)); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.18)'; W5.rr(c, x + 2, y - BH / 2 + 3, Math.max(0, w - 4), 6, 3); c.fill();
      c.restore();
    });
  }
  /* 色條外圈發光（第 4 步：分母指回哪一條） */
  function ring(c, x, y, w, col, a) {
    C3.withA(c, a, () => {
      c.save(); c.shadowColor = col; c.shadowBlur = 16; c.strokeStyle = col; c.lineWidth = 3;
      W5.rr(c, x - 6, y - BH / 2 - 6, w + 12, BH + 12, 10); c.stroke(); c.restore();
    });
  }
  function bars(c, S) {
    const k = lerp(1, 100 / 112, S.shrink), px = PXG * k;
    const ww = S.W * px, ws = S.sugarIn * px;
    const n = S.n, u = S.u;
    /* 底槽（第 1 步起出現：讓學生看到比例尺的範圍） */
    const trackA = n === 1 ? E(u, 3.0, 3.6) : 1;
    C3.withA(c, trackA, () => {
      c.save(); c.fillStyle = 'rgba(11,26,21,0.7)'; c.strokeStyle = 'rgba(246,243,234,0.22)'; c.lineWidth = 1.5;
      W5.rr(c, BX - 3, PY - BH / 2 - 3, 112 * px + 6, BH + 6, 8); c.fill(); c.stroke();
      c.restore();
    });
    /* 下排：水＋糖 */
    bar(c, BX, PY, ww, TEAL, trackA, 6);
    bar(c, BX + ww, PY, ws, PINK, 1, 4);
    if (ws > 1) { c.save(); c.strokeStyle = 'rgba(11,26,21,0.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(BX + ww, PY - BH / 2); c.lineTo(BX + ww, PY + BH / 2); c.stroke(); c.restore(); }
    /* 水標籤 */
    const w5 = n === 5 ? E(u, 5.4, 6.0) : 0, wo = n === 5 ? E(u, 0.5, 0.9) : 0;
    if (ww > 100) {
      const wg = Math.round(S.W);
      T(c, 1 - wo, L('水 ' + wg + ' g', 'Water ' + wg + ' g'), BX + 12, PY + 1, WHITE, 22, 'left');
      T(c, w5, L('水 100 − 10.7 ≈ 89.3 g', 'Water 100 − 10.7 ≈ 89.3 g'), BX + 12, PY + 1, WHITE, 22, 'left', false, ww - 20);
    }
    /* 糖標籤（在兩條之間，靠右對齊糖段的右端） */
    if (ws > 1) {
      const s5 = n === 5 ? E(u, 4.0, 4.6) : 0, so = n === 5 ? E(u, 0.5, 0.9) : 0;
      const sa = n === 2 ? E(u, 2.0, 2.6) : 1;
      const rx = BX + ww + ws;
      T(c, sa * (1 - so), L('糖 12 g', 'Sugar 12 g'), rx, LABY, PINK, 22, 'right');
      if (s5 > 0.02) W5.glow(c, rx - 120, LABY, 90, PINK, 0.18 * Math.sin(Math.PI * seg(u, 4.0, 6.0)));
      T(c, s5, L('糖 100 × 10.7% ≈ 10.7 g', 'Sugar 100 × 10.7% ≈ 10.7 g'), rx, LABY, PINK, 22, 'right');
    }
    /* 上排：整杯糖水（綠） */
    if (S.green > 0.01) {
      const wg = 112 * px * S.green;
      if (S.hiR > 0.02) ring(c, BX, GY, wg, GREEN, S.hiR);
      bar(c, BX, GY, wg, GREEN, 1, 6);
      const g5 = n === 5 ? E(u, 3.0, 3.6) : 0, go = n === 5 ? E(u, 0.5, 0.9) : 0;
      const ga = n === 3 ? E(u, 4.6, 5.2) : 1;
      T(c, ga * (1 - go), L('整杯糖水（溶液）112 g', 'Whole cup (solution) 112 g'), BX + 12, GY + 1, WHITE, 22, 'left', false, wg - 20);
      T(c, g5, L('飽和糖水 100 g', 'Saturated solution 100 g'), BX + 12, GY + 1, WHITE, 22, 'left', false, wg - 20);
    }
    if (S.hiL > 0.02) ring(c, BX, PY, ww, TEAL, S.hiL);
  }

  /* ══════════════ 主畫面 ══════════════ */
  const TITLES = [
    ['100 g 水', '100 g of water'],
    ['溶 12 g 到飽和', 'Dissolve 12 g: saturated'],
    ['整杯 112 g', 'The whole cup: 112 g'],
    ['兩個分母', 'Two denominators'],
    ['100 g 糖水裡', 'Inside 100 g of solution']
  ];

  function draw(c, s) {
    const S = plan(s.n, s.u), t = s.t, u = s.u, n = s.n;
    C3.backdrop(c, { bench: BENCH });
    scale(c, S);
    const rod = beaker(c, S, t);
    /* 第 1 步：沿玻璃棒倒水 */
    if (n === 1 && S.app > 0.01) {
      ChemPour.pourAlongRod(c, {
        rod: ROD, u: 0.07, R: 46, H: 96, f0: 0.62, f1: 0.03, pour: S.pour, app: S.app,
        from: { x: 64, y: 170 }, surfY: SURF + (BBOT - 4 - SURF) * (1 - S.W / 100), col: POUR_COL, t, rodA: S.app
      });
      T(c, S.app * (1 - E(u, 6.8, 7.4)), L('100 g 水', '100 g water'), 134, 248, TEAL, 24, 'right', false, 130);
    }
    dish(c, S);
    if (rod && rod.stir) T(c, rod.a, L('攪拌', 'Stir'), BK.x - BK.w / 2 - 14, SURF + 30, WHITE, 22, 'right', false, 120);

    /* 歸零提示 */
    T(c, n === 1 ? E(u, 1.8, 2.2) * (1 - E(u, 3.4, 3.9)) : 0, L('歸零', 'Tare'), BTN.x + 22, BTN.y, YEL, 22, 'left', false, 120);
    /* 飽和 */
    if (S.satA > 0.02) P(c, S.satA, L('恰好飽和', 'Just saturated'), BK.x, BTOP - BRY - 30, YEL, 22, 'center', false, 220);
    /* 顏色示意註記 */
    const noteA = n === 2 ? E(u, 6.0, 6.6) : n > 2 ? 1 : 0;
    T(c, noteA, L('示意：真實糖水', 'Tint for show;'), COLX, 300, DIM, 17, 'left', false, 130);
    T(c, noteA, L('無色透明', 'real one is clear'), COLX, 322, DIM, 17, 'left', false, 130);

    /* 第 3 步：秤讀數＝整杯 */
    if (n === 3) {
      const g = Math.sin(Math.PI * seg(u, 5.2, 8.6));
      if (g > 0.02) {
        W5.glow(c, LCD.x + LCD.w / 2, LCD.y + LCD.h / 2, 70, GREEN, 0.45 * g);
        C3.withA(c, g, () => { c.save(); c.strokeStyle = GREEN; c.lineWidth = 3; W5.rr(c, LCD.x - 6, LCD.y - 5, LCD.w + 12, LCD.h + 10, 8); c.stroke(); c.restore(); });
      }
      C3.curveArrow(c, SC.x + SC.hw + 8, 438, 430, 380, BX - 10, GY + 4, GREEN, { k: seg(u, 5.4, 6.4), lw: 5, a: 1 - E(u, 8.8, 9.4) });
    }

    /* 右側 */
    bars(c, S);
    leftCard(c, S);
    const rcx = rightCard(c, S);
    if (rcx != null) denArrows(c, S, rcx);

    /* 重點行 */
    const HW = 470;
    if (n === 1) multi(c, E(u, 8.2, 8.8), [[L('溶解度的分母：', 'Solubility divides by '), WHITE], [L('只看水', 'water only'), TEAL]], HEADX, HEADY, 24, HW);
    if (n === 2) multi(c, E(u, 9.0, 9.6), [[L('100 g 水', '100 g water'), TEAL], [L('最多溶', ' holds at most '), WHITE], [L(' 12 g 糖', '12 g sugar'), PINK]], HEADX, HEADY, 24, HW);
    if (n === 3) multi(c, 1, [
      [L('水 100', 'Water 100'), TEAL, E(u, 0.4, 0.9)], [' ＋ ', WHITE, E(u, 1.2, 1.7)], [L('糖 12', 'sugar 12'), PINK, E(u, 1.2, 1.7)],
      [' ＝ ', WHITE, E(u, 2.0, 2.5)], [L('糖水 112', 'solution 112'), GREEN, E(u, 2.0, 2.5)]], HEADX, HEADY, 24, HW);
    if (n === 4) multi(c, E(u, 8.2, 8.8), [[L('分子都是 12，', 'Same top (12), '), WHITE], [L('分母不一樣！', 'different bottoms!'), YEL]], HEADX, HEADY, 24, HW);
    if (n === 5) {
      const sw = E(u, 6.6, 7.2);
      multi(c, E(u, 0.3, 0.8) * (1 - sw), [[L('反過來看：', 'Flip it: '), WHITE], [L('100 g 飽和糖水', '100 g of saturated solution'), GREEN]], HEADX, HEADY, 24, HW);
      multi(c, sw, [[L('糖約 10.7 g，', 'Sugar ≈ 10.7 g, '), PINK], [L('不是 12 g', 'not 12 g'), CORAL]], HEADX, HEADY, 24, HW);
      /* 底部總結 */
      const sa = E(u, 8.4, 9.0);
      if (sa > 0.02) {
        const parts = [[L('溶解度分母＝', 'Solubility ÷ '), WHITE], [L('水', 'water'), TEAL], [L('；濃度分母＝', ';  concentration ÷ '), WHITE], [L('溶液', 'solution'), GREEN]];
        const r = multi(c, 0, parts, 480, 512, 24, 860);
        C3.withA(c, sa, () => { c.save(); c.fillStyle = 'rgba(11,26,21,0.93)'; W5.rr(c, r.x0 - 22, 512 - 22, r.w + 44, 44, 14); c.fill(); c.lineWidth = 2; c.strokeStyle = YEL; c.stroke(); c.restore(); });
        multi(c, sa, parts, 480, 512, 24, 860);
      }
    }

    C3.title(c, s.k, L(TITLES[n - 1][0], TITLES[n - 1][1]));
  }

  W5.register('wt', { canvas: 'cvs-wt', steps: STEPS, draw });
})();
