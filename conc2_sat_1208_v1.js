/* ==================================================================
   conc2_sat_1208_v1.js ｜ concerntration_2 tab1「水溶液與飽和」步驟動畫（cvs-sat，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）、assets/chem_glass25d_1207_v1.js（ChemGlass）。
   本檔不改共用庫；秤量皿、玻璃棒、糖晶體、蔗糖分子、青色水分子寫在檔內。
   版面（五步固定，不跳位）：
     左＝實驗桌（桌面 y 440）上的 2.5D 燒杯（中心 x 270、杯底前緣 y 468、寬 250、高 250），100 g 水，液面 y≈302；
       右側小字「100 g 水／25°C」（x 405）；杯口左上方是秤量皿（杯嘴貼 x 272、y 133，順時針傾斜倒糖，晶體垂直落下）。
     右＝放大鏡（微觀，中心 765,256，半徑 140），引線從杯底糖堆附近 (292,405) 拉過來；鏡上方一行重點（y 94）。
     右下卡（575～945, 398～530）：第 1～2 步是圖例／名詞（糖＝溶質、水＝溶劑、糖水＝溶液），第 3～5 步變成
       「溶解度 12 g／100 g 水（假設）」量條：粉紅＝實際溶解、黃虛線＝上限、珊瑚虛框＝未溶。
   五步（steps [10,10,11,12,12]）：
     1 糖放進水：秤量皿倒 5 g 糖（10 顆晶體）落到杯底；放大看水分子圍上晶體表面、把第一顆糖分子拉走。
     2 糖分子散開：玻璃棒繞圈攪拌，晶體變小消失，糖分子均勻散在水分子間；杯內以極淡粉紅示意；卡片寫出溶質／溶劑／溶液。
     3 加 5 g：未飽和：換新的一杯 100 g 水；倒 5 g、攪拌全溶；量條 5 g，離 12 g 上限還有 7 g（放大鏡裡留 7 個虛線空位）。
     4 加 12 g：飽和：換新杯；倒 12 g、全溶；量條剛好頂到 12 g 線，「恰好飽和」。
     5 加 15 g：剩 3 g：換新杯；倒 15 g；只溶 12 g，3 g（6 顆晶體）沉杯底；放大鏡示意「溶進去的＝跑出來的」；
       卡片「溶解度仍是 12 g／100 g 水」、杯下「沉底 3 g：不算溶解量」。
   【示意／簡化（黃區）】
     ① 溶解度 12 g／100 g 水（25°C）是為方便計算的假設值（卡片標「假設」）；真實蔗糖溶解度大得多。
     ② 巨觀 1 顆晶體＝0.5 g；放大鏡裡 1 個糖分子＝1 g（只是記數用的比例，不是真實分子數）；分子大小、形狀、間距都是示意。
     ③ 蔗糖畫成六角環＋五角環的粉紅小分子（分子晶體整顆分散，不畫離子）；水分子青色 V 形。
     ④ 「空位」虛線圈只是表示還能再溶多少的示意，不代表水中真的有固定座位。
     ⑤ 糖水的極淡粉紅只是示意（畫面註明「真實糖水無色透明」）；加糖後液面的微小上升省略不畫。
     ⑥ 第 5 步的「溶進去的＝跑出來的」以晶體表面一顆分子離開、同時另一顆回到晶體來示意速率相同。
   draw 為時間純函式（只看 s.n／s.u／s.t／s.k）；版面在第一次畫時算好（W5.hash 決定，無 Math.random）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined' || typeof ChemGlass === 'undefined') return;
  const ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const E = (u, a, b) => ease(seg(u, a, b));
  const PINK = '#f472b6', TEAL = '#4dd2ff', GREEN = '#33cc99', YEL = '#ffe066', CORAL = '#ff8040', DIM = '#a3b8b0', WHITE = '#f6f3ea', INK = '#0b1a15';
  const STEPS = [10, 10, 11, 12, 12];

  /* ══════════════ 版面 ══════════════ */
  const BENCH = 440;
  const BK = { x: 270, y: 468, w: 250, h: 250, level: 0.55 };
  const BRY = BK.w * 0.13, BBOT = BK.y - BRY, BTOP = BBOT - BK.h, SURF = BBOT - 4 - (BK.h - 14) * BK.level;
  const PX = 272, LIPY = BTOP - BRY - 20;               /* 糖堆中心 x、秤量皿杯嘴 y */
  const MC = { x: 765, y: 256, r: 140 };               /* 放大鏡 */
  const LEAD = [292, 405];
  const CARD = { x: 575, y: 398, w: 370, h: 132 };
  const COLX = 405;                                     /* 燒杯右側小字欄 */
  const GRAV = 1900, VSINK = 240;

  /* ══════════════ 每一步的劇本 ══════════════ */
  function plan(n, u) {
    const S = { n, u, prevD: 0, prevLat: 5, fresh: 1, dish: null, rod: null, swaps: [], ghostA: 0, statusA: 0, loupeA: 1, xtalA: 1, xtalDy: 0 };
    if (n === 1) {
      S.g = 5; S.cap = 5;
      S.dish = { in0: 0.5, in1: 1.3, t0: 1.4, t1: 1.9, r0: 1.7, r1: 2.4, o0: 3.2, o1: 3.9 };
      S.m = lerp(-0.5, 1, E(u, 5.0, 8.6));
      S.loupeA = E(u, 3.6, 4.4);
    } else if (n === 2) {
      S.g = 5; S.cap = 5;
      S.rod = [0.3, 1.0, 7.8, 8.5];
      S.m = lerp(1, 5, seg(u, 1.3, 7.4));
    } else {
      S.fresh = E(u, 0, 0.9);
      const R = {
        3: { g: 5, cap: 5, prevD: 5, prevLat: 5, r1: 2.6, o0: 3.4, rod: [3.9, 4.5, 8.4, 9.0], m: [4.6, 8.2] },
        4: { g: 12, cap: 12, prevD: 5, prevLat: 5, r1: 3.0, o0: 3.6, rod: [4.0, 4.6, 9.4, 10.0], m: [4.7, 9.2] },
        5: { g: 15, cap: 12, prevD: 12, prevLat: 12, r1: 3.2, o0: 3.7, rod: [4.0, 4.6, 8.6, 9.2], m: [4.6, 8.2] }
      }[n];
      S.g = R.g; S.cap = R.cap; S.prevD = R.prevD; S.prevLat = R.prevLat;
      S.dish = { in0: 1.0, in1: 1.7, t0: 1.7, t1: 2.1, r0: 2.0, r1: R.r1, o0: R.o0, o1: R.o0 + 0.7 };
      S.rod = R.rod;
      S.m = lerp(-0.5, R.cap, seg(u, R.m[0], R.m[1]));
      S.xtalA = E(u, R.o0 - 0.4, R.o0 + 0.2); S.xtalDy = -(1 - S.xtalA) * 40;
      if (n === 3) { S.ghostA = E(u, 8.4, 9.0); S.statusA = E(u, 8.6, 9.1); }
      if (n === 4) { S.statusA = E(u, 9.3, 9.8); }
      if (n === 5) {
        S.statusA = E(u, 8.2, 8.7);
        S.swaps = [[8.7, 9.6], [9.8, 10.7], [10.9, 11.8]];
      }
    }
    S.N = S.g * 2;
    S.D = clamp01(S.m / S.cap) * S.cap;
    if (S.m < 0) S.D = 0;
    return S;
  }

  /* ══════════════ 巨觀：糖堆位置、秤量皿裡的晶體 ══════════════ */
  function centerOrder(cnt) {
    const mid = (cnt - 1) / 2, idx = [];
    for (let j = 0; j < cnt; j++) idx.push(j);
    return idx.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid) || a - b);
  }
  const PILE = (() => {
    const rows = [7, 6, 5, 4, 3, 3, 2], out = [];
    rows.forEach((cnt, r) => centerOrder(cnt).forEach(j => out.push({ x: PX + (j - (cnt - 1) / 2) * 12.5 + (r % 2 ? 2 : 0), y: BBOT - 3 - r * 9 })));
    return out;
  })();
  const DISH_SLOTS = (() => {
    const rows = [10, 9, 7, 4], out = [];
    rows.forEach((cnt, r) => centerOrder(cnt).forEach(j => out.push({ x: -50 + (j - (cnt - 1) / 2) * 8.4, y: 9 - r * 6.2 })));
    return out;
  })();
  /* 前 N 顆的釋放順序（離杯嘴近、上層的先倒出） */
  const RELEASE = {};
  function releaseOrder(N) {
    if (RELEASE[N]) return RELEASE[N];
    const ids = []; for (let i = 0; i < N; i++) ids.push(i);
    ids.sort((a, b) => (DISH_SLOTS[b].x - DISH_SLOTS[b].y * 0.6) - (DISH_SLOTS[a].x - DISH_SLOTS[a].y * 0.6));
    const rank = new Array(N); ids.forEach((id, k) => { rank[id] = k; });
    return (RELEASE[N] = rank);
  }
  const relT = (S, j) => S.dish ? lerp(S.dish.r0, S.dish.r1, S.N > 1 ? j / (S.N - 1) : 0) : -99;
  /* 第 j 顆倒出的晶體 → 落到 PILE[j]；回傳 {x,y,landed} 或 null（還在皿裡） */
  const T_AIR = Math.sqrt(2 * (SURF - LIPY) / GRAV);
  function fallPos(S, j) {
    const tt = S.u - relT(S, j);
    if (tt < 0) return null;
    const slot = PILE[j], jit = (hash(j * 3.7 + 1) - 0.5) * 10;
    if (tt < T_AIR) return { x: PX + jit, y: LIPY + 0.5 * GRAV * tt * tt, landed: false, tt };
    const y = Math.min(slot.y, SURF + (tt - T_AIR) * VSINK), q = clamp01((y - SURF) / Math.max(1, slot.y - SURF));
    return { x: lerp(PX + jit, slot.x, ease(q)), y, landed: y >= slot.y - 0.01, tt };
  }
  /* 晶體 j 的大小（溶解中變小） */
  function crystalScale(S, j) {
    const o = S.N - 1 - j;                     /* 上層先溶 */
    return 1 - seg(S.D, o * 0.5, o * 0.5 + 0.5);
  }
  function crystal(c, x, y, sc, seed, a) {
    if (sc <= 0.03 || a <= 0.02) return;
    const sz = 11 * sc;
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.rotate((hash(seed * 5.3 + 2) - 0.5) * 0.9);
    c.fillStyle = '#c94b8f'; c.fillRect(-sz / 2, -sz / 2, sz, sz);
    c.fillStyle = PINK; c.fillRect(-sz / 2, -sz / 2, sz * 0.82, sz * 0.82);
    c.fillStyle = 'rgba(255,240,248,0.85)'; c.fillRect(-sz / 2 + 1, -sz / 2 + 1, sz * 0.34, sz * 0.3);
    c.restore();
  }

  /* 秤量皿：杯嘴（右上角）在 (px,py)，ang>0 順時針傾斜；皿內剩下的晶體 */
  function dish(c, S) {
    const d = S.dish; if (!d) return;
    const u = S.u, ain = E(u, d.in0, d.in1), aout = E(u, d.o0, d.o1), a = ain * (1 - aout);
    if (a <= 0.02) return;
    const px = PX - (1 - ain) * 170 - aout * 170, py = LIPY;
    const ang = 0.62 * E(u, d.t0, d.t1) * (1 - E(u, d.o0, d.o0 + 0.45));
    const rank = releaseOrder(S.N);
    c.save(); c.globalAlpha *= a; c.translate(px, py); c.rotate(ang);
    /* 皿的後緣 */
    c.strokeStyle = 'rgba(214,236,244,0.55)'; c.lineWidth = 1.6;
    c.beginPath(); c.ellipse(-50, 0, 50, 6, 0, Math.PI, TAU); c.stroke();
    /* 皿裡的糖 */
    for (let i = 0; i < S.N; i++) {
      if (u >= relT(S, rank[i])) continue;
      const sl = DISH_SLOTS[i]; crystal(c, sl.x, sl.y, 0.8, i + 40, 1);
    }
    /* 皿身（半透明塑膠）與前緣 */
    c.fillStyle = 'rgba(210,228,236,0.30)';
    c.beginPath(); c.moveTo(-100, 0); c.lineTo(-92, 16); c.lineTo(-8, 16); c.lineTo(0, 0); c.ellipse(-50, 0, 50, 6, 0, 0, Math.PI); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(226,242,248,0.9)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-100, 0); c.lineTo(-92, 16); c.lineTo(-8, 16); c.lineTo(0, 0); c.stroke();
    c.beginPath(); c.ellipse(-50, 0, 50, 6, 0, 0, Math.PI); c.stroke();
    c.restore();
    /* 標籤（不跟著轉） */
    const tag = S.n <= 2 ? L('糖 ' + S.g + ' g', S.g + ' g sugar') : L('加入 ' + S.g + ' g', 'Add ' + S.g + ' g');
    T(c, a * ain * (1 - E(u, d.o0, d.o0 + 0.35)), tag, PX - 112, py + 4, PINK, 24, 'right', false, 150);
  }

  /* 玻璃棒（攪拌）：下端在杯底繞圈，棒身穿過杯口上方的支點 */
  function rodGeo(S, t) {
    const R = S.rod; if (!R) return null;
    const u = S.u, a = E(u, R[0], R[1]) * (1 - E(u, R[2], R[3]));
    if (a <= 0.02) return null;
    const stir = seg(u, R[1], R[2]) > 0 && u < R[2] ? 1 : 0;
    const ph = t * 5.2;
    const lift = (1 - E(u, R[0], R[1])) * 70 + E(u, R[2], R[3]) * 70;
    const sw = stir ? 1 : 0.15;
    const tip = { x: BK.x + 46 * Math.cos(ph) * sw, y: BBOT - 26 + 9 * Math.sin(ph) * sw - lift };
    const piv = { x: BK.x + 28, y: BTOP - 40 - lift };
    const dx = piv.x - tip.x, dy = piv.y - tip.y, dl = Math.hypot(dx, dy);
    const top = { x: tip.x + dx / dl * 300, y: tip.y + dy / dl * 300 };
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

  /* 燒杯裡（或杯口上方）的晶體：落下中＋杯底糖堆 */
  function drawCrystals(c, S, outside) {
    for (let j = 0; j < S.N; j++) {
      const f = fallPos(S, j); if (!f) continue;
      if (outside && f.y > BTOP + 2) continue;
      crystal(c, f.x, f.y, f.landed ? crystalScale(S, j) : 1, j, 1);
    }
  }
  function ripples(c, S) {
    for (let j = 0; j < S.N; j++) {
      const tt = S.u - relT(S, j) - T_AIR; if (tt < 0 || tt > 0.4) continue;
      const q = tt / 0.4, x = PX + (hash(j * 3.7 + 1) - 0.5) * 10;
      c.save(); c.globalAlpha *= (1 - q) * 0.8; c.strokeStyle = 'rgba(235,250,255,0.9)'; c.lineWidth = 1.4;
      c.beginPath(); c.ellipse(x, SURF, 4 + 16 * q, 2 + 4 * q, 0, 0, TAU); c.stroke(); c.restore();
    }
  }

  function liquidCol(D) {
    const f = 0.62 * Math.min(D, 12) / 12;
    const A = [120, 205, 238], B = [244, 114, 182];
    return A.map((v, i) => Math.round(lerp(v, B[i], f))).join(',');
  }

  function beaker(c, S, t) {
    const Dshow = S.fresh < 1 ? lerp(S.prevD, S.D, S.fresh) : S.D;
    const rod = rodGeo(S, t);
    ChemGlass.beaker(c, {
      x: BK.x, y: BK.y, w: BK.w, h: BK.h, level: BK.level, col: liquidCol(Dshow), colA: 0.4,
      inner: (cc) => {
        /* 溶解中：糖堆旁淡淡的粉紅 */
        const act = S.m > -0.4 && S.m < S.cap - 0.05 && S.D < S.cap ? 1 : 0;
        if (act && S.u > 0.5) W5.glow(cc, PX, BBOT - 10, 56, PINK, 0.16);
        drawCrystals(cc, S, false);
        ripples(cc, S);
        drawRod(cc, rod);
      }
    });
    /* 杯口上方的部分（晶體、玻璃棒） */
    c.save(); c.beginPath(); c.rect(0, 32, 960, BTOP - 32); c.clip();
    drawCrystals(c, S, true);
    drawRod(c, rod);
    c.restore();
    return rod;
  }

  /* ══════════════ 微觀：蔗糖分子、水分子、版面 ══════════════ */
  const SUG = 1.12;
  function sugar(c, x, y, ang, a, o) {
    if (a <= 0.02) return;
    o = o || {};
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.rotate(ang); c.scale(SUG, SUG);
    if (o.glow) W5.glow(c, 0, 0, 30, o.glow, 0.45);
    const poly = (cx, cy, r, k, rot) => { c.beginPath(); for (let i = 0; i < k; i++) { const an = rot + i * TAU / k; const px = cx + Math.cos(an) * r, py = cy + Math.sin(an) * r; if (i) c.lineTo(px, py); else c.moveTo(px, py); } c.closePath(); };
    const ring = (cx, cy, r, k, rot) => {
      poly(cx, cy, r, k, rot);
      const g = c.createRadialGradient(cx - r * 0.3, cy - r * 0.35, 1, cx, cy, r);
      g.addColorStop(0, '#ffd3ea'); g.addColorStop(0.45, PINK); g.addColorStop(1, '#a8336f');
      c.fillStyle = g; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#ffe0f0'; c.stroke();
    };
    c.strokeStyle = '#ffc2e0'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-6, 0); c.lineTo(7, 0); c.stroke();
    ring(-8.5, 0, 7.6, 6, Math.PI / 6);
    ring(9, 0, 6.8, 5, -Math.PI / 2);
    c.restore();
  }
  function water(c, x, y, ang, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    const d = 7.8;
    [-0.91, 0.91].forEach(da => C3.atom(c, x + Math.cos(ang + da) * d, y + Math.sin(ang + da) * d, 'H', 4.4, { col: '#c9f1ff', rim: '#2a6c80' }));
    C3.atom(c, x, y, 'O', 7.4, { col: TEAL, rim: '#145066' });
    c.restore();
  }

  /* 晶體格位：rows 由下往上，同一列中間先 */
  const LAT = {};
  function lattice(n) {
    if (LAT[n]) return LAT[n];
    const rows = n === 5 ? [3, 2] : n === 12 ? [4, 4, 4] : [4, 4, 4, 3], out = [];
    rows.forEach((cnt, r) => centerOrder(cnt).forEach(j => out.push({ x: MC.x + (j - (cnt - 1) / 2) * 48, y: MC.y + 92 - r * 24 })));
    return (LAT[n] = out);
  }
  const ATTACH = [[-20, -20], [20, -20]];
  let LAY = null;
  function layout() {
    /* 12 個溶解後的位置（最遠點取樣，前幾個就分散整個視野） */
    const cand = [];
    for (let gy = -120; gy <= 120; gy += 8) for (let gx = -120; gx <= 120; gx += 8) {
      const x = MC.x + gx, y = MC.y + gy;
      if (Math.hypot(gx, gy) > 104) continue;
      if (Math.abs(gx) < 118 && y > MC.y - 4) continue;   /* 晶體與上方水分子的區域 */
      cand.push([x, y]);
    }
    const sites = [];
    let first = cand[0], best = 1e9;
    cand.forEach(p => { const d = Math.hypot(p[0] - (MC.x - 20), p[1] - (MC.y - 70)); if (d < best) { best = d; first = p; } });
    sites.push(first);
    while (sites.length < 12) {
      let bp = null, bd = -1;
      cand.forEach(p => { let md = 1e9; sites.forEach(q => { md = Math.min(md, Math.hypot((p[0] - q[0]) * 0.75, p[1] - q[1])); }); if (md > bd) { bd = md; bp = p; } });
      sites.push(bp);
    }
    /* 每個位置配兩個水分子（上、下），溶解時它們去把糖分子帶過來 */
    const esc = [];
    sites.forEach((p, k) => {
      const th = Math.PI / 2 + (hash(k * 2.9 + 3) - 0.5) * 0.9;
      [1, -1].forEach((sg, e) => esc.push({ k, e, hx: p[0] + Math.cos(th) * 25 * sg, hy: p[1] + Math.sin(th) * 25 * sg, seed: 100 + k * 2 + e }));
    });
    /* 其他自由的水分子（含晶體區域裡、晶體溶掉才看得到的） */
    const free = [];
    const all = () => sites.map(p => [p[0], p[1], 34]).concat(esc.map(w => [w.hx, w.hy, 25])).concat(free.map(w => [w.hx, w.hy, 25]));
    for (let i = 0; i < 400 && free.length < 10; i++) {
      const an = hash(i * 7.7 + 0.3) * TAU, rr = Math.sqrt(hash(i * 3.3 + 0.9)) * 126;
      const x = MC.x + Math.cos(an) * rr, y = MC.y + Math.sin(an) * rr;
      if (all().some(q => Math.hypot(x - q[0], y - q[1]) < q[2])) continue;
      free.push({ hx: x, hy: y, seed: 300 + i });
    }
    LAY = { sites, esc, free };
  }

  /* cfg: lat 晶體分子數、cap 會溶幾個、m 溶解進度、solA 溶解分子透明度、xtalA、xtalDy、t、u、swaps、ghostA */
  function micro(c, cfg) {
    if (!LAY) layout();
    const t = cfg.t, lat = lattice(cfg.lat), n = cfg.lat, m = cfg.m;
    const jig = (seed, amp) => C3.jig(seed, t, amp);
    /* 糖分子 k（溶解順序）的位置 */
    const sugarAt = k => {
      const lp = lat[n - 1 - k];
      const lx = lp.x, ly = lp.y + cfg.xtalDy;
      if (k >= cfg.cap || m <= k) return { x: lx, y: ly, q: 0, inX: true };
      const s = LAY.sites[k], js = jig(k + 50, 3), q = ease(seg(m, k, k + 1));
      return { x: lerp(lx, s[0] + js.x, q), y: lerp(ly, s[1] + js.y, q), q, inX: q < 1 };
    };
    const present = k => k < n && (k >= cfg.cap || m < k + 1);  /* 還在晶體上（或正離開） */
    /* 晶體區的自由水分子：晶體在時看不到 */
    const hidden = (x, y) => {
      if (cfg.xtalA <= 0.02) return 0;
      let h = 0;
      for (let k = 0; k < n; k++) {
        if (!(k >= cfg.cap || m < k)) continue;
        const lp = lat[n - 1 - k]; const d = Math.hypot(x - lp.x, y - lp.y - cfg.xtalDy);
        h = Math.max(h, clamp01((40 - d) / 12));
      }
      return h * cfg.xtalA;
    };
    /* 1. 自由水分子 */
    LAY.free.forEach(w => {
      const j = jig(w.seed, 4), x = w.hx + j.x, y = w.hy + j.y;
      water(c, x, y, hash(w.seed) * TAU + t * 0.5 * (hash(w.seed + 1) < 0.5 ? -1 : 1), 1 - hidden(w.hx, w.hy));
    });
    /* 2. 空位（虛線圈） */
    if (cfg.ghostA > 0.02) {
      for (let k = cfg.cap; k < 12; k++) {
        const s = LAY.sites[k];
        c.save(); c.globalAlpha *= cfg.ghostA * (0.65 + 0.35 * Math.sin(t * 3 + k));
        c.setLineDash([4, 4]); c.strokeStyle = PINK; c.lineWidth = 2;
        c.beginPath(); c.ellipse(s[0], s[1], 19, 12, 0, 0, TAU); c.stroke(); c.restore();
      }
    }
    /* 3. 伴隨的水分子 */
    LAY.esc.forEach(w => {
      const k = w.k, je = jig(w.seed, 4);
      let x = w.hx + je.x, y = w.hy + je.y;
      if (k < cfg.cap && k < n) {
        const lp = lat[n - 1 - k], ax = lp.x + ATTACH[w.e][0], ay = lp.y + cfg.xtalDy + ATTACH[w.e][1];
        const a = ease(seg(m, k - 0.5, k)), q = ease(seg(m, k, k + 1));
        if (m >= k + 1) {
          const js = jig(k + 50, 3); x += js.x * cfg.solA; y += js.y * cfg.solA;
        } else if (m > k) {
          const sp = sugarAt(k), hox = w.hx - LAY.sites[k][0], hoy = w.hy - LAY.sites[k][1];
          x = sp.x + lerp(ATTACH[w.e][0], hox, q) + je.x * q; y = sp.y + lerp(ATTACH[w.e][1], hoy, q) + je.y * q;
        } else if (a > 0) {
          x = lerp(x, ax, a); y = lerp(y, ay, a);
        }
      }
      water(c, x, y, hash(w.seed) * TAU + t * 0.4 * (w.e ? 1 : -1), 1);
    });
    /* 4. 糖分子 */
    const sw = cfg.swaps || [];
    let swapNow = null;
    sw.forEach((p, i) => { if (cfg.u >= p[0] && cfg.u <= p[1]) swapNow = { q: seg(cfg.u, p[0], p[1]), i }; });
    const SWAP_SITES = LAY.swapSites || (LAY.swapSites = (() => {
      const l0 = lattice(15)[1];
      return LAY.sites.map((s, k) => [k, Math.hypot(s[0] - l0.x, s[1] - l0.y)]).sort((a, b) => a[1] - b[1]).slice(0, 3).map(v => v[0]);
    })());
    const SWAP_SLOTS = [0, 1, 2];   /* 晶體剩下的 3 顆（最下排中間） */
    let skipSite = -1, skipSlot = -1;
    if (swapNow) { skipSite = SWAP_SITES[swapNow.i]; skipSlot = SWAP_SLOTS[swapNow.i]; }
    for (let k = 0; k < n; k++) {
      const p = sugarAt(k);
      const onX = present(k);
      const latIdx = n - 1 - k;
      if (onX && p.q === 0) {
        if (latIdx === skipSlot) continue;
        sugar(c, p.x + Math.sin(t * 9 + k) * 0.5, p.y, 0, cfg.xtalA);
      } else if (p.q < 1) {
        sugar(c, p.x, p.y, lerp(0, hash(k + 9) * TAU + t * 0.3, p.q), Math.max(cfg.xtalA, p.q));
      } else {
        if (k === skipSite) continue;
        sugar(c, p.x, p.y, hash(k + 9) * TAU + t * 0.3, cfg.solA);
      }
    }
    /* 5. 溶解＝析出：一顆離開晶體、一顆回到晶體 */
    if (swapNow) {
      const q = ease(swapNow.q), s = LAY.sites[skipSite], l = lattice(n)[skipSlot];
      const js = jig(skipSite + 50, 3), sx = s[0] + js.x, sy = s[1] + js.y;
      const bz = (a0, c0, a1, qq) => { const mq = 1 - qq; return mq * mq * a0 + 2 * mq * qq * c0 + qq * qq * a1; };
      const midX = (sx + l.x) / 2;
      sugar(c, bz(l.x, midX - 46, sx, q), bz(l.y, (sy + l.y) / 2, sy, q), q * 1.2, 1, { glow: PINK });
      sugar(c, bz(sx, midX + 46, l.x, q), bz(sy, (sy + l.y) / 2, l.y, q), (1 - q) * 1.2, 1, { glow: CORAL });
    }
    if (cfg.arrowA > 0.02) {
      C3.curveArrow(c, MC.x - 104, 318, MC.x - 128, 282, MC.x - 100, 246, PINK, { a: cfg.arrowA, lw: 4 });
      C3.curveArrow(c, MC.x + 100, 246, MC.x + 128, 282, MC.x + 104, 318, CORAL, { a: cfg.arrowA, lw: 4 });
    }
  }

  function loupe(c, S, t) {
    const a = S.loupeA; if (a <= 0.02) return;
    C3.loupe(c, MC.x, MC.y, MC.r, a, (cc) => {
      cc.fillStyle = '#0c2a33'; cc.fillRect(MC.x - MC.r, MC.y - MC.r, MC.r * 2, MC.r * 2);
      const base = { t, u: S.u, swaps: [], ghostA: 0, arrowA: 0 };
      if (S.fresh < 1) {
        /* 換新杯：上一杯的糖分子淡出（水分子不動） */
        micro(cc, Object.assign({}, base, { lat: S.prevLat, cap: S.prevLat === 15 ? 12 : S.prevLat, m: S.prevLat === 15 ? 12 : S.prevLat, solA: 1 - S.fresh, xtalA: 0, xtalDy: 0, ghostA: S.n === 4 ? (1 - S.fresh) : 0 }));
      } else {
        micro(cc, Object.assign({}, base, {
          lat: S.g, cap: S.cap, m: S.m, solA: 1, xtalA: S.xtalA, xtalDy: S.xtalDy,
          swaps: S.swaps, ghostA: S.ghostA, arrowA: S.n === 5 ? E(S.u, 8.5, 9.0) : 0
        }));
      }
    }, { from: LEAD, handleAng: 0.62 });
  }

  /* 多色一行字（置中），寬度超過 maxW 時一起縮字 */
  function multi(c, a, parts, x, y, size, maxW) {
    if (a <= 0.02) return;
    let sz = size, tot = 0;
    const meas = s => parts.reduce((w, p) => w + W5.tw(c, p[0], s), 0);
    while (sz > 16 && meas(sz) > maxW) sz -= 0.5;
    tot = meas(sz);
    let x0 = x - tot / 2;
    parts.forEach(p => { T(c, a, p[0], x0, y, p[1], sz, 'left'); x0 += W5.tw(c, p[0], sz); });
  }

  /* ══════════════ 右下卡 ══════════════ */
  function cardPanel(c, a) { C3.panel(c, CARD.x, CARD.y, CARD.w, CARD.h, { a, bg: 'rgba(11,26,21,0.88)', col: 'rgba(246,243,234,0.28)' }); }
  function legendCard(c, S, a, t) {
    if (a <= 0.02) return;
    cardPanel(c, a);
    const terms = S.n === 2 ? E(S.u, 8.0, 8.6) : 0, ix = CARD.x + 36, tx = CARD.x + 70, mw = CARD.w - 86;
    const ys = [CARD.y + 24, CARD.y + 66, CARD.y + 108];
    C3.withA(c, a, () => {
      sugar(c, ix, ys[0], 0, 1);
      water(c, ix, ys[1], -Math.PI / 2, 1);
    });
    T(c, a * (1 - terms), L('糖分子（蔗糖）', 'Sugar molecule'), tx, ys[0], PINK, 24, 'left', false, mw);
    T(c, a * (1 - terms), L('水分子', 'Water molecule'), tx, ys[1], TEAL, 24, 'left', false, mw);
    T(c, a * terms, L('糖＝溶質', 'Sugar = solute'), tx, ys[0], PINK, 24, 'left', false, mw);
    T(c, a * terms, L('水＝溶劑', 'Water = solvent'), tx, ys[1], TEAL, 24, 'left', false, mw);
    const t3 = a * E(S.u, 8.5, 9.1) * (S.n === 2 ? 1 : 0);
    if (t3 > 0.02) {
      C3.withA(c, t3, () => {
        c.save(); c.fillStyle = 'rgba(51,204,153,0.35)'; W5.rr(c, ix - 15, ys[2] - 11, 30, 22, 6); c.fill();
        c.strokeStyle = GREEN; c.lineWidth = 2; c.stroke(); c.restore();
      });
      T(c, t3, L('糖水＝溶液', 'Sugar water = solution'), tx, ys[2], GREEN, 24, 'left', false, mw);
    }
  }
  const BAR = { x: CARD.x + 18, y: CARD.y + 50, w: CARD.w - 36, h: 26, max: 15 };
  const barX = g => BAR.x + 3 + (g / BAR.max) * (BAR.w - 6);
  function meterCard(c, S, a, t) {
    if (a <= 0.02) return;
    cardPanel(c, a);
    const u = S.u, n = S.n;
    const D = S.fresh < 1 ? lerp(S.prevD, 0, S.fresh) : S.D;
    /* 第 1 行：溶解度（假設） */
    const still = n === 5 ? E(u, 9.4, 9.9) : 0;
    const r1 = [
      [L('溶解度 12 g／100 g 水', 'Solubility: 12 g/100 g water'), 1 - still],
      [L('溶解度仍是 12 g／100 g 水', 'Still 12 g/100 g water'), still]
    ];
    const tag = L('（假設）', '(assumed)');
    r1.forEach(([str, aa]) => {
      if (aa * a <= 0.02) return;
      const tagW = W5.tw(c, tag, 17), mw = CARD.w - 36 - tagW - 6;
      const sz = C3.fitSize(c, str, mw, 22, 16);
      const w = W5.tw(c, str, sz);
      if (still > 0.02 && aa === still) W5.glow(c, CARD.x + 18 + w / 2, CARD.y + 23, 120, YEL, 0.22 * still * a);
      T(c, a * aa, str, CARD.x + 18, CARD.y + 23, YEL, sz, 'left');
      T(c, a * aa, tag, CARD.x + 18 + w + 6, CARD.y + 24, DIM, 17, 'left');
    });
    /* 量條 */
    C3.withA(c, a, () => {
      c.save();
      c.fillStyle = 'rgba(11,26,21,0.9)'; W5.rr(c, BAR.x, BAR.y, BAR.w, BAR.h, BAR.h / 2); c.fill();
      const fw = barX(Math.min(D, 12)) - BAR.x - 3;
      if (fw > 1) { c.fillStyle = PINK; W5.rr(c, BAR.x + 3, BAR.y + 3, fw, BAR.h - 6, (BAR.h - 6) / 2); c.fill(); }
      c.lineWidth = 1.8; c.strokeStyle = 'rgba(246,243,234,0.35)'; W5.rr(c, BAR.x, BAR.y, BAR.w, BAR.h, BAR.h / 2); c.stroke();
      /* 未溶（第 5 步） */
      const over = n === 5 ? E(u, 8.0, 8.5) : 0;
      if (over > 0.02) {
        c.globalAlpha *= over; c.setLineDash([5, 4]); c.strokeStyle = CORAL; c.lineWidth = 2;
        c.fillStyle = 'rgba(255,128,64,0.16)';
        W5.rr(c, barX(12) + 2, BAR.y + 3, barX(15) - barX(12) - 2, BAR.h - 6, 6); c.fill(); c.stroke();
        c.setLineDash([]);
      }
      /* 12 g 上限線 */
      const fl = n === 4 ? Math.sin(Math.PI * seg(u, 9.1, 10.3)) : 0;
      if (fl > 0.02) W5.glow(c, barX(12), BAR.y + BAR.h / 2, 40, YEL, 0.6 * fl);
      c.globalAlpha = c.globalAlpha; c.setLineDash([5, 4]); c.strokeStyle = YEL; c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(barX(12), BAR.y - 6); c.lineTo(barX(12), BAR.y + BAR.h + 6); c.stroke();
      c.restore();
    });
    if (n === 5) T(c, a * E(u, 8.0, 8.5), '3 g', (barX(12) + barX(15)) / 2 + 1, BAR.y + BAR.h / 2 + 1, CORAL, 16, 'center');
    if (n === 3) T(c, a * S.statusA, L('還能再溶 7 g', 'room for 7 g'), (barX(5) + barX(12)) / 2, BAR.y + BAR.h / 2 + 1, WHITE, 16, 'center', false, barX(12) - barX(5) - 8);
    /* 第 3 行：實際溶解 x g＋狀態 */
    const ry = CARD.y + 108, lab = L('實際溶解', 'Dissolved');
    const lw = T(c, a, lab, CARD.x + 18, ry, PINK, 22, 'left');
    T(c, a, Math.floor(D + 0.02) + ' g', CARD.x + 18 + lw + 10, ry, YEL, 24, 'left', true);
    const st = n === 3 ? [L('未飽和', 'Unsaturated'), YEL] : n === 4 ? [L('恰好飽和', 'Saturated'), YEL] : [L('未溶 3 g', '3 g left'), CORAL];
    P(c, a * S.statusA, st[0], CARD.x + CARD.w - 14, ry, st[1], 22, 'right', false, 150);
  }

  /* ══════════════ 主畫面 ══════════════ */
  const TITLES = [
    ['糖放進水', 'Sugar into water'],
    ['糖分子散開', 'Sugar molecules spread out'],
    ['加 5 g：未飽和', 'Add 5 g: unsaturated'],
    ['加 12 g：飽和', 'Add 12 g: saturated'],
    ['加 15 g：剩 3 g', 'Add 15 g: 3 g left over']
  ];

  function draw(c, s) {
    const S = plan(s.n, s.u), t = s.t, u = s.u, n = s.n;
    C3.backdrop(c, { bench: BENCH });
    const rod = beaker(c, S, t);
    dish(c, S);

    /* 燒杯右側：100 g 水、25°C */
    const nw = n >= 3 ? E(u, 0, 0.3) * (1 - E(u, 2.4, 2.9)) : 0;
    if (nw > 0.02) W5.glow(c, COLX + 50, 236, 70, YEL, 0.25 * nw);
    T(c, nw, L('新的一杯', 'A fresh cup'), COLX, 206, YEL, 22, 'left', false, 175);
    T(c, 1, L('100 g 水', '100 g water'), COLX, 238, TEAL, 24, 'left', false, 175);
    T(c, 1, '25°C', COLX, 268, WHITE, 22, 'left', true);
    /* 攪拌 */
    if (rod && rod.stir) T(c, rod.a, L('攪拌', 'Stir'), BK.x - BK.w / 2 - 14, SURF + 30, WHITE, 22, 'right', false, 120);
    /* 顏色示意註記 */
    const noteA = n === 1 ? 0 : n === 2 ? E(u, 2.5, 3.1) : 1;
    T(c, noteA, L('示意：真實糖水', 'Tint for show;'), COLX, 424, DIM, 17, 'left', false, 160);
    T(c, noteA, L('無色透明', 'real one is clear'), COLX, 446, DIM, 17, 'left', false, 160);

    /* 放大鏡 */
    loupe(c, S, t);
    const lab = [
      [L('放大看：水分子拉走糖分子', 'Zoom in: water pulls sugar away'), n === 1 ? E(u, 4.6, 5.2) : 0],
      [L('糖沒有消失：分子散在水中', 'Sugar is still there, spread out'), n === 2 ? E(u, 4.0, 4.6) : 0],
      [L('5 g 全溶：還有空位', 'All 5 g dissolved: room left'), n === 3 ? E(u, 8.6, 9.1) : 0],
      [L('12 g 全溶：沒有空位了', 'All 12 g dissolved: no room left'), n === 4 ? E(u, 9.3, 9.8) : 0]
    ];
    lab.forEach(([str, a]) => T(c, a, str, MC.x, 94, WHITE, 22, 'center', false, 330));
    if (n === 5) multi(c, E(u, 8.5, 9.0), [[L('溶進去的', 'In'), PINK], [' ＝ ', WHITE], [L('跑出來的', 'out'), CORAL], [L('（速率相同）', ' (same rate)'), WHITE]], MC.x, 94, 22, 340);

    /* 右下卡 */
    if (n === 1) legendCard(c, S, E(u, 3.6, 4.4), t);
    else if (n === 2) legendCard(c, S, 1, t);
    else if (n === 3) { legendCard(c, S, 1 - E(u, 0, 0.4), t); meterCard(c, S, E(u, 0.4, 0.9), t); }
    else meterCard(c, S, 1, t);

    /* 第 5 步：沉底的 3 g */
    if (n === 5) {
      const a = E(u, 9.6, 10.1);
      if (a > 0.02) {
        C3.withA(c, a, () => { c.save(); c.setLineDash([4, 4]); c.strokeStyle = CORAL; c.lineWidth = 2; c.beginPath(); c.ellipse(PX, BBOT - 6, 40, 14, 0, 0, TAU); c.stroke(); c.restore(); });
        T(c, a, L('沉底 3 g：不算溶解量', '3 g on the bottom: not dissolved'), BK.x, 502, CORAL, 22, 'center', false, 380);
      }
    }

    C3.title(c, s.k, L(TITLES[n - 1][0], TITLES[n - 1][1]));
  }

  W5.register('sat', { canvas: 'cvs-sat', steps: STEPS, draw });
})();
