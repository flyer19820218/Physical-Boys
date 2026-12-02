/* ==================================================================
   organics_4_salt_1202_v1.js ｜ 鹽析：飽和食鹽水讓肥皂浮上來（cvs-salt，960×540）
   接續 saponif：小燒杯裡是皂化完的混合液（肥皂＋甘油＋水，酒精已蒸掉）。
   四步：
     1 反應完的混合液：燒杯裡乳白糊糊的液體（殘餘熱氣散去、玻棒慢慢攪），放大鏡：肥皂小蝌蚪（O4.saponifSoap
       detail:false）、甘油、水分子、Na⁺ 混在一起、肥皂分散；左側圖例逐列亮起並讓對應分子發光 →「要怎樣把肥皂分離出來？」
     2 沿玻棒倒入飽和食鹽水（O4.pourAlongRod：左上順時針、尖脣貼玻棒、水平液面面積守恆、液流貼棒）；液面上升、
       白色小固體一點點析出；放大鏡：Na⁺、Cl⁻ 大量落入，水分子被離子拉過去圍住離子（吸引虛線），
       肥皂分子被擠到一起排成一團（析出）
     3 肥皂浮、甘油沉：白色固體一團團上浮聚成上層、下層變清；放大鏡：上層＝肥皂團、下層＝甘油＋離子＋水；
       右下密度小卡：小管鹽水上浮著肥皂塊＋向上箭頭、「密度：肥皂 < 鹽水」；印章「肥皂在上層，甘油在底層」
     4 撈出肥皂：藥匙（器具，不畫手）兩次撈起上層肥皂放到濾紙上 → 三格回顧（皂化 → 鹽析 → 撈出）→ 白色肥皂特寫
   【示意／簡化（黃區）】
     ① 分子為平面示意；肥皂分子用簡化小蝌蚪（藍頭＝−COO⁻、米色尾＝長碳鏈），碳數、大小不按比例。
     ② 放大鏡內各粒子個數（5 肥皂、5 Na⁺、3 甘油、12 水、6 個鹽離子）只是示意，不代表真實比例。
     ③「水分子被離子拉走、肥皂被擠在一起析出」是分鏡指定的微觀示意；頁面只講「肥皂不易溶於食鹽水」。
        水分子朝向：Na⁺ 旁 O 朝內、Cl⁻ 旁 H 朝內（示意）。
     ④ 析出的肥皂畫成白色團塊、上層厚度、密度小卡的大小都是示意；甘油溶在鹽水中留在下層。
     ⑤ 倒入的食鹽水量、液面高度為示意；步驟 4 只撈兩匙示意。
   draw 為時間純函式（只看 s.n / s.u / s.t），粒子一律用 W5.hash＋解析式；不畫手（容器、玻棒、藥匙自己移動）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O4 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = O4.L, T = O4.T, P = O4.P, fin = O4.fin, withA = O4.withA;

  const GLY = '#ffd27a', NA = '#ffb347', CL = '#7fe3a1', NEG = '#4dd2ff', BRINE = '#9fd6f2', SOAPW = '#f6f3ea';

  /* ── 小工具 ── */
  const back = k => { k = clamp01(k); const s = 1.70158; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
  const bump = (u, a, b, c2, d) => seg(u, a, b) * (1 - seg(u, c2, d));
  const qb = (p0, p1, p2, k) => { const m = 1 - k; return { x: m * m * p0.x + 2 * m * k * p1.x + k * k * p2.x, y: m * m * p0.y + 2 * m * k * p1.y + k * k * p2.y }; };
  const lp2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

  function glyph(c, x, y, r, plus, col) {
    c.strokeStyle = col; c.lineWidth = Math.max(1.6, r * 0.22); c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - r * 0.45, y); c.lineTo(x + r * 0.45, y);
    if (plus) { c.moveTo(x, y - r * 0.45); c.lineTo(x, y + r * 0.45); }
    c.stroke();
  }
  function naIon(c, x, y, r, a, glowCol) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (glowCol) W5.glow(c, x, y, r * 2.6, glowCol, 0.5);
    W5.ball(c, x, y, r, NA);
    c.lineWidth = 1.5; c.strokeStyle = '#7a4a10'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    glyph(c, x, y, r, true, '#3a2208');
    c.restore();
  }
  function clIon(c, x, y, r, a, glowCol) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (glowCol) W5.glow(c, x, y, r * 2.6, glowCol, 0.5);
    W5.ball(c, x, y, r, CL);
    c.lineWidth = 1.5; c.strokeStyle = '#1d5a35'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    glyph(c, x, y, r, false, '#0d2a18');
    c.restore();
  }
  /* 甘油 C₃H₅(OH)₃（示意：三個 C 鋸齒＋三個 −OH） */
  function glycerol(c, x, y, s, ang, a, glowCol) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.translate(x, y); c.rotate(ang); c.scale(s, s);
    if (glowCol) W5.glow(c, 0, 0, 36, glowCol, 0.55);
    const C3 = [[-15, 4], [0, -4], [15, 4]], O3 = [[-17, 20], [0, -20], [17, 20]], H3 = [[-27, 27], [9, -29], [27, 27]];
    for (let i = 0; i < 2; i++) O4.bond(c, C3[i][0], C3[i][1], C3[i + 1][0], C3[i + 1][1], { lw: 3 });
    for (let i = 0; i < 3; i++) {
      O4.bond(c, C3[i][0], C3[i][1], O3[i][0], O3[i][1], { lw: 2.6 });
      O4.bond(c, O3[i][0], O3[i][1], H3[i][0], H3[i][1], { lw: 2.2 });
    }
    C3.forEach(p => O4.atom(c, p[0], p[1], 'C', 7.5, { label: false }));
    H3.forEach(p => O4.atom(c, p[0], p[1], 'H', 4.6, { label: false }));
    O3.forEach(p => O4.atom(c, p[0], p[1], 'O', 6.4, { label: false }));
    c.restore();
  }
  /* 簡化肥皂小蝌蚪（沿用 O4.saponifSoap detail:false） */
  const SOAP_O = { detail: false, s: 0.55, r: 16, n: 9, pitch: 18 };
  function soap(c, x, y, ang, t, ph, wig, a) {
    return O4.saponifSoap(c, x, y, { detail: false, s: SOAP_O.s, r: SOAP_O.r, n: SOAP_O.n, pitch: SOAP_O.pitch, ang, t, ph, wig, a });
  }
  /* 白色肥皂團塊（凹凸邊） */
  function curd(c, x, y, r, seed, a) {
    if (a <= 0.02 || r < 0.6) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.beginPath();
    for (let i = 0; i <= 10; i++) {
      const an = i / 10 * TAU, rr = r * (0.78 + 0.32 * hash(seed * 13.1 + i));
      const px = x + Math.cos(an) * rr, py = y + Math.sin(an) * rr * 0.8;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath();
    const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r * 1.1);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#f3efe2'); g.addColorStop(1, '#d6d0bf');
    c.fillStyle = g; c.fill();
    c.lineWidth = 1.2; c.strokeStyle = 'rgba(120,112,96,0.55)'; c.stroke();
    c.restore();
  }

  /* ================================================================
     實驗台
     ================================================================ */
  const BENCH = 470;
  const BX = 380, BW = 170, BH = 200;
  const X0 = BX - BW / 2 + 3, XW = BW - 6, BOT = BENCH - 3;
  const MIX_H = 72, BRINE_H = 66, TOP = 30;
  const VR = 34, VH = 96;
  const OFF_ROD = { tx: -300, ty: -300, bx: -300, by: -200 };
  const VES = { x: 190, f0: 0.7, f1: 0.06, t0: 0.5 };

  function rodAt(stir, t, lift) {
    const dx = Math.sin(t * 3.4) * 20 * stir, dy = Math.cos(t * 3.4) * 3 * stir, ly = (lift || 0) * 270;
    const bx = BX + 16 + dx, by = BENCH - 12 + dy - ly;
    return { bx, by, tx: bx - 72 + dx * 0.16 - dx, ty: by - 250 };
  }
  function pourPh(s) {
    const u = s.n < 2 ? -1 : s.n > 2 ? 99 : s.u, t0 = VES.t0;
    return {
      lift: seg(u, t0, t0 + 0.3), app: seg(u, t0 + 0.25, t0 + 0.8), pour: seg(u, t0 + 0.8, t0 + 4.8),
      back: seg(u, t0 + 4.85, t0 + 5.25), down: seg(u, t0 + 5.2, t0 + 5.5)
    };
  }
  const pourActive = q => q.lift > 0 && q.down < 1;
  function drawVessel(c, q, rod, surfY, t, a) {
    const act = pourActive(q);
    const restY = BENCH - VH, liftY = 280;
    let fy = lerp(restY, liftY, ease(q.lift));
    if (q.back >= 1) fy = lerp(liftY, restY, ease(q.down));
    let f0, f1, pourP, appP;
    if (!act) { const lv = q.down >= 1 ? VES.f1 : VES.f0; f0 = f1 = lv; pourP = 0; appP = 0; }
    else if (q.back > 0) { f0 = f1 = VES.f1; pourP = 0; appP = 1 - q.back; }
    else { f0 = VES.f0; f1 = VES.f1; pourP = q.pour; appP = q.app; }
    const r = O4.pourAlongRod(c, {
      rod: act ? rod : OFF_ROD, uLip: 0.15, kind: 'beaker', R: VR, H: VH,
      fill0: f0, fill1: f1, approachP: appP, pourP, a,
      from: { x: VES.x, y: fy, ang: 1e-6 },
      colTop: 'rgba(215,240,252,0.86)', col: 'rgba(160,210,240,0.78)', meniscusCol: 'rgba(235,250,255,0.6)', surfY, t
    });
    const la = a * (act ? 0 : 1);
    T(c, la, L('飽和食鹽水', 'Saturated brine'), VES.x, restY - 22, BRINE, 22, 'center', false, 170);
    return r;
  }

  /* 主燒杯：st = { brine px, curd 0..1, sep 0..1, scoop 0..1, stir 0..1, steam 0..1 } */
  function levels(st) {
    const thick = TOP * ease(st.sep || 0) * (1 - 0.72 * (st.scoop || 0));
    const H = MIX_H + (st.brine || 0) - TOP * 0.72 * (st.scoop || 0) * ease(st.sep || 0);
    return { H, surf: BOT - H, thick };
  }
  const FLK = 30;
  function drawMain(c, st, t) {
    const lv = levels(st), H = lv.H, surf = lv.surf;
    const sep = ease(st.sep || 0), fb = clamp01((st.brine || 0) / BRINE_H);
    const k = st.stir || 0, amp = 0.8 + 1.8 * k, ph = t * 2.6;
    c.save();
    W5.rr(c, X0, BENCH - BH + 2, XW, BH - 5, 6); c.clip();
    /* 下層液體：乳白糊 → 加鹽水變稀 → 分層後變清（帶淡藍） */
    const cr = Math.round(lerp(lerp(240, 228, fb), 178, sep)), cg = Math.round(lerp(lerp(230, 230, fb), 216, sep)),
      cb = Math.round(lerp(lerp(192, 214, fb), 236, sep)), ca = lerp(lerp(0.9, 0.82, fb), 0.5, sep);
    c.fillStyle = 'rgba(' + cr + ',' + cg + ',' + cb + ',' + ca.toFixed(3) + ')';
    c.beginPath(); c.moveTo(X0, BOT); c.lineTo(X0, surf);
    for (let x = X0; x <= X0 + XW + 0.1; x += 6) c.lineTo(x, surf + Math.sin((x - X0) * 0.09 + ph) * amp);
    c.lineTo(X0 + XW, BOT); c.closePath(); c.fill();
    /* 糊糊的混濁小點 */
    const turb = (1 - sep) * (1 - 0.5 * fb);
    if (turb > 0.03) {
      for (let i = 0; i < 40; i++) {
        const x = X0 + 8 + hash(i * 3.7) * (XW - 16) + Math.sin(t * 0.7 + i) * 4;
        const y = surf + 6 + hash(i * 5.3 + 1) * (H - 10) + Math.cos(t * 0.6 + i * 1.3) * 3;
        c.fillStyle = 'rgba(255,250,232,' + (0.55 * turb).toFixed(3) + ')';
        c.beginPath(); c.arc(x, y, 1.6 + hash(i) * 1.4, 0, TAU); c.fill();
      }
    }
    /* 攪拌漩渦 */
    if (k > 0.05) {
      c.strokeStyle = 'rgba(255,255,255,' + (0.4 * k).toFixed(3) + ')'; c.lineWidth = 1.8;
      for (let q = 0; q < 3; q++) {
        const an = t * 3.2 + q * 2.1;
        c.beginPath(); c.ellipse(BX + 4, BOT - H * (0.25 + q * 0.24), 38 + q * 9, 4, 0, an, an + 1.4); c.stroke();
      }
    }
    /* 上層肥皂 */
    if (lv.thick > 0.5) {
      const tY = surf, bY = surf + lv.thick;
      const g = c.createLinearGradient(0, tY - 4, 0, bY);
      g.addColorStop(0, '#fffdf6'); g.addColorStop(1, '#e4dfcf');
      c.fillStyle = g;
      c.beginPath(); c.moveTo(X0, bY);
      for (let x = X0; x <= X0 + XW + 0.1; x += 5) c.lineTo(x, tY - 3 * sep * (0.5 + 0.5 * Math.sin(x * 0.21 + 1.3) * Math.sin(x * 0.07)) + Math.sin(x * 0.05 + t * 1.2) * 0.8);
      for (let x = X0 + XW; x >= X0 - 0.1; x -= 6) c.lineTo(x, bY + Math.sin(x * 0.13 + t) * 1.6);
      c.closePath(); c.fill();
      c.strokeStyle = 'rgba(150,140,120,0.5)'; c.lineWidth = 1.2; c.stroke();
      for (let i = 0; i < 12; i++) {
        const x = X0 + 10 + (i + 0.5) / 12 * (XW - 20) + (hash(i * 9.1) - 0.5) * 8;
        curd(c, x, tY + lv.thick * (0.3 + 0.35 * hash(i * 2.2)), Math.min(lv.thick * 0.32, 7 + 3 * hash(i)), i + 40, 0.85);
      }
    }
    /* 析出的白色小固體（第 2 步出現；第 3 步上浮） */
    const cu = st.curd || 0;
    if (cu > 0.01) {
      for (let i = 0; i < FLK; i++) {
        const on = clamp01(cu * 1.6 - (i / FLK) * 0.6);
        if (on <= 0.01) continue;
        const rk = ease(clamp01(((st.sep || 0) - hash(i * 4.1) * 0.45) / 0.55));
        const x = X0 + 12 + hash(i * 6.1) * (XW - 24) + Math.sin(t * 0.8 + i * 1.7) * 5 * (1 - rk);
        const y0 = surf + 10 + hash(i * 7.9 + 3) * (H - 18) + Math.cos(t * 0.9 + i) * 3;
        const y1 = surf + lv.thick * 0.4;
        const y = lerp(y0, y1, rk);
        curd(c, x, y, 2.6 + 3.4 * hash(i * 1.3) * (0.6 + 0.4 * on), i, on * (1 - rk * 0.7));
      }
    }
    c.restore();
    /* 殘餘熱氣 */
    if ((st.steam || 0) > 0.02) O4.smoke(c, BX, BENCH - BH + 10, t, { a: 0.6 * st.steam, h: 70, n: 7, r: 6, col: '#e7eef0', spread: 24 });
    O4.beaker(c, BX, BENCH, BW, BH, {});
    return lv;
  }

  /* ================================================================
     放大鏡（基準半徑 150，以鏡心為原點）
     ================================================================ */
  const SOAP = [
    { s: [-105, -50], a: 0.35, na: [-118, -18] },
    { s: [35, -105], a: 2.7, na: [62, -80] },
    { s: [-20, 10], a: -0.55, na: [-40, 40] },
    { s: [85, 45], a: 3.0, na: [112, 10] },
    { s: [-88, 100], a: -0.1, na: [-50, 122] }
  ];
  const GL1 = [[10, -48], [95, 95], [-110, 40]], GL2 = [[40, -118], [126, -24], [-126, -24]], GL3 = [[-62, 8], [62, 14], [40, 72]];
  const W_S = [[-60, -112], [100, -70], [-128, 10], [-55, -5], [60, -5], [130, 40], [-30, 60], [40, 105], [-120, 75], [0, 135], [-10, -130], [70, 75]];
  const ION = [
    { e: 'Na', p: [-105, 45], a: Math.PI * 0.85 }, { e: 'Cl', p: [-45, 90], a: Math.PI * 0.6 },
    { e: 'Na', p: [15, 118], a: Math.PI * 0.5 }, { e: 'Cl', p: [78, 105], a: Math.PI * 0.3 },
    { e: 'Na', p: [108, 52], a: 0.1 }, { e: 'Cl', p: [-8, 54], a: -Math.PI / 2 }
  ];
  /* st: { salt 0..1, clump 0..1, layer 0..1, t, hl:{soap,gly,water,na,cl} } */
  function paintLoupe(c, cx, cy, r, st) {
    const t = st.t, sc = r / 150, hl = st.hl || {};
    const salt = st.salt || 0, clump = st.clump || 0, layer = ease(st.layer || 0);
    c.save(); c.translate(cx, cy); c.scale(sc, sc);
    c.fillStyle = 'rgba(240,225,170,' + (0.1 * (1 - layer)).toFixed(3) + ')'; c.fillRect(-150, -150, 300, 300);
    if (layer > 0.02) {
      c.fillStyle = 'rgba(246,243,234,' + (0.13 * layer).toFixed(3) + ')'; c.fillRect(-150, -150, 300, 122);
      c.fillStyle = 'rgba(140,200,240,' + (0.14 * layer).toFixed(3) + ')'; c.fillRect(-150, -28, 300, 180);
      c.save(); c.globalAlpha *= layer; c.setLineDash([7, 6]); c.lineDashOffset = -t * 14;
      c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 2.2;
      c.beginPath(); for (let x = -150; x <= 150; x += 10) { const yy = -28 + Math.sin(x * 0.05 + t * 1.5) * 2; x === -150 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke();
      c.restore();
    }
    const jit = 2.6;
    const J = (i, k, m) => [Math.sin(t * 1.7 + i * 2.1 + k) * jit * (m == null ? 1 : m), Math.cos(t * 1.5 + i * 1.3 + k * 0.7) * jit * (m == null ? 1 : m)];
    const cyc = lerp(-30, -80, layer);

    /* 肥皂團背景（析出） */
    if (clump > 0.05) {
      const ck = ease(clump);
      c.save(); c.globalAlpha *= ck;
      W5.glow(c, 0, cyc, 120, SOAPW, 0.22);
      c.fillStyle = 'rgba(246,243,234,0.13)';
      c.beginPath(); c.ellipse(0, cyc, 112, 56, 0, 0, TAU); c.fill();
      c.setLineDash([6, 5]); c.lineDashOffset = t * 10; c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 2;
      c.stroke();
      c.restore();
    }

    /* 鹽離子位置 */
    const ions = ION.map((d, i) => {
      const k = clamp01((salt - i * 0.09) / 0.45);
      const j = J(i, 8.3);
      const p = [d.p[0] + j[0], lerp(-178 - i * 6, d.p[1], ease(k)) + j[1]];
      const w = clamp01((salt - i * 0.09 - 0.25) / 0.3);
      return { d, k, p, w };
    });
    /* 水分子 */
    const wat = W_S.map((s0, j) => {
      const io = ions[j >> 1], side = j % 2 ? 0.95 : -0.95;
      const an = io.d.a + side, dist = io.d.e === 'Na' ? 20 : 25;
      const tgt = [io.p[0] + Math.cos(an) * dist, io.p[1] + Math.sin(an) * dist];
      const wk = ease(io.w);
      const jj = J(j, 0.3);
      const p = lp2([s0[0] + jj[0], s0[1] + jj[1]], tgt, wk);
      const free = Math.PI / 2 + 0.6 * Math.sin(t * 1.4 + j * 1.9);
      const tAng = io.d.e === 'Na' ? an : an + Math.PI;
      return { p, ang: lerp(free, tAng, wk), io, wk };
    });
    /* 吸引虛線（水被離子拉過去） */
    wat.forEach(w => {
      const a = w.wk * (w.io.k > 0.99 ? 1 : 0) * (1 - 0.6 * layer);
      if (a < 0.05) return;
      c.save(); c.globalAlpha *= a; c.setLineDash([3, 4]); c.lineDashOffset = -t * 10;
      c.strokeStyle = w.io.d.e === 'Na' ? NA : CL; c.lineWidth = 2;
      c.beginPath(); c.moveTo(w.io.p[0], w.io.p[1]); c.lineTo(w.p[0], w.p[1]); c.stroke();
      c.restore();
    });
    wat.forEach(w => O4.water(c, w.p[0], w.p[1], 6.5, w.ang, { glow: hl.water > 0.05 ? '#8fd8ff' : null, a: 1 }));

    /* 甘油 */
    GL1.forEach((g1, i) => {
      const p = lp2(lp2(g1, GL2[i], ease(clump)), GL3[i], layer), j = J(i, 4.4);
      glycerol(c, p[0] + j[0], p[1] + j[1], 0.95, 0.3 * Math.sin(t * 0.9 + i * 2), 1, hl.gly > 0.05 ? GLY : null);
    });
    /* 離子 */
    ions.forEach(io => {
      if (io.k <= 0.01) return;
      const gc = io.k < 1 ? (io.d.e === 'Na' ? NA : CL) : (hl.na > 0.05 && io.d.e === 'Na' ? NA : (hl.cl > 0.05 && io.d.e === 'Cl' ? CL : null));
      if (io.d.e === 'Na') naIon(c, io.p[0], io.p[1], 9, Math.min(1, io.k * 3), gc);
      else clIon(c, io.p[0], io.p[1], 11, Math.min(1, io.k * 3), gc);
    });
    /* 肥皂＋它的 Na⁺ */
    SOAP.forEach((d, i) => {
      const k = ease(clamp01((clump - i * 0.08) / 0.68));
      const left = i % 2 === 0;
      const rowY = cyc + (i - 2) * 18;
      const head = [left ? -70 : 70, rowY], ang = left ? 0 : Math.PI;
      const j = J(i, 2.2, 1 - 0.6 * k);
      const hp = lp2(d.s, head, k);
      if (hl.soap > 0.05) { c.save(); c.globalAlpha *= hl.soap; W5.glow(c, hp[0] + j[0], hp[1] + j[1], 26, NEG, 0.65); c.restore(); }
      soap(c, hp[0] + j[0], hp[1] + j[1], lerp(d.a, ang, k), t, i * 1.3, 15 * (1 - 0.7 * k), 1);
      const np = lp2(d.na, [left ? -86 : 86, rowY + 10], k), jn = J(i, 6.6, 1 - 0.5 * k);
      naIon(c, np[0] + jn[0], np[1] + jn[1], 8, 1, hl.na > 0.05 ? NA : null);
    });
    c.restore();
    /* 鏡內小標（粒子小標 18px） */
  }

  /* ── 左側圖例 ── */
  const LEG = { x: 16, y: 92, w: 164 };
  function legend(c, a, rows, t) {
    if (a <= 0.02) return;
    const n = rows.filter(r => r.k > 0.02).length;
    if (!n) return;
    const h = 20 + 40 * n;
    O4.panel(c, LEG.x, LEG.y, LEG.w, h, { a, col: 'rgba(246,243,234,0.3)' });
    let y = LEG.y + 30;
    rows.forEach((r, i) => {
      if (r.k <= 0.02) return;
      const ka = a * r.k, ix = LEG.x + 30, pk = back(r.k);
      withA(c, ka, () => {
        c.save(); c.translate(ix, y); c.scale(pk, pk);
        if (r.hl > 0.02) W5.glow(c, 0, 0, 26, r.col, 0.5 * r.hl);
        if (r.id === 'soap') O4.saponifSoap(c, -14, 0, { detail: false, s: 0.42, r: 16, n: 4, pitch: 18, t, wig: 8 });
        else if (r.id === 'gly') glycerol(c, 0, 0, 0.62, 0, 1);
        else if (r.id === 'water') O4.water(c, 0, 0, 7.5, Math.PI / 2 + 0.3 * Math.sin(t * 2), {});
        else if (r.id === 'na') naIon(c, 0, 0, 10, 1);
        else clIon(c, 0, 0, 11, 1);
        c.restore();
      });
      if (r.fx) O4.fx(c, r.fx, LEG.x + 64, y, r.col, 22, 'left', ka);
      else T(c, ka, r.txt, LEG.x + 64, y, r.col, 22, 'left', false, LEG.w - 72);
      y += 40;
    });
  }

  /* ================================================================
     第 1 步：反應完的混合液
     ================================================================ */
  const LP = { x: 772, y: 268, r: 140 };
  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 1, 0, 0.4), L('皂化完的混合液：肥皂、甘油、水全混在一起', 'After saponification: soap, glycerol and water are all mixed'), COL.yellow);
    const stir = bump(u, 0.6, 1.0, 3.6, 4.2);
    const lv = drawMain(c, { brine: 0, stir, steam: 1 - seg(u, 0, 2.6) }, t);
    const rod = rodAt(stir, t, 0);
    O4.glassRod(c, rod.tx, rod.ty, rod.bx, rod.by);
    drawVessel(c, pourPh(s), OFF_ROD, 0, t, fin(s, 1, 6.0, 0.6));

    /* 狀態籤 → 提問 */
    P(c, fin(s, 1, 0.4, 0.4) * (1 - seg(u, 7.6, 8.0)), L('✔ 皂化完成，酒精已蒸掉', '✔ Saponified, alcohol gone'), BX, 150, COL.green, 22, 'center', false, 360);
    const qa = seg(u, 8.0, 8.4);
    if (qa > 0.02) {
      const pk = back(qa);
      c.save(); c.translate(BX, 150); c.scale(pk, pk); c.translate(-BX, -150);
      P(c, qa, L('要怎樣把肥皂分離出來？', 'How do we separate the soap?'), BX, 150, COL.yellow, 24, 'center', false, 380);
      c.restore();
    }
    T(c, seg(u, 1.0, 1.4) * (1 - seg(u, 4.4, 4.8)), L('糊糊的乳白色', 'Milky mix'), BX + BW / 2 + 14, lv.surf + 26, '#f3ead0', 22, 'left', false, 160);

    /* 放大鏡 */
    const lk = fin(s, 1, 1.8, 0.6), lr = LP.r * (0.6 + 0.4 * ease(lk));
    const hl = {
      soap: bump(u, 2.6, 2.9, 3.6, 3.9) + bump(u, 5.0, 5.3, 6.6, 6.9),
      gly: bump(u, 3.2, 3.5, 4.2, 4.5) + bump(u, 6.8, 7.1, 7.9, 8.2),
      water: bump(u, 3.8, 4.1, 4.8, 5.1), na: bump(u, 4.4, 4.7, 5.4, 5.7)
    };
    O4.loupe(c, LP.x, LP.y, lr, lk, cc => paintLoupe(cc, LP.x, LP.y, lr, { t, hl }), { from: [BX + 30, lv.surf + 30] });
    legend(c, fin(s, 1, 2.4, 0.3), [
      { id: 'soap', txt: L('肥皂', 'Soap'), col: NEG, k: seg(u, 2.6, 2.9), hl: hl.soap },
      { id: 'gly', txt: L('甘油', 'Glycerol'), col: GLY, k: seg(u, 3.2, 3.5), hl: hl.gly },
      { id: 'water', txt: L('水', 'Water'), col: '#8fd8ff', k: seg(u, 3.8, 4.1), hl: hl.water },
      { id: 'na', fx: 'Na^+', col: NA, k: seg(u, 4.4, 4.7), hl: hl.na }
    ], t);
    T(c, bump(u, 5.0, 5.3, 6.6, 6.9), L('肥皂分子分散在水中', 'Soap is spread through the water'), LP.x, 440, NEG, 22, 'center', false, 360);
    T(c, seg(u, 6.8, 7.1), L('甘油也溶在水裡', 'Glycerol is dissolved too'), LP.x, 440, GLY, 22, 'center', false, 360);

    O4.caption(c, fin(s, 1, 9.2, 0.5), L('肥皂和甘油都分散在水中，混成糊糊的一杯，分不出來', 'Soap and glycerol are both spread in water: one murky blend, not yet separated'), COL.yellow);
  }

  /* ================================================================
     第 2 步：沿玻棒倒入飽和食鹽水
     ================================================================ */
  function drawStep2(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 2, 0, 0.4), L('沿玻棒倒入飽和食鹽水：肥皂開始析出', 'Pour saturated brine along the rod: the soap starts to separate'), COL.teal);
    const q = pourPh(s);
    const brine = BRINE_H * ease(q.pour);
    const curdK = seg(u, 2.2, 7.0);
    const rl = ease(seg(u, 7.6, 8.4));
    const st = { brine, curd: curdK };
    const lv = levels(st);
    const rod = rodAt(0, t, rl);
    const act = pourActive(q);
    if (!act) drawVessel(c, q, rod, lv.surf, t, 1);
    drawMain(c, st, t);
    if (!act) O4.glassRod(c, rod.tx, rod.ty, rod.bx, rod.by, { a: 1 - seg(u, 8.0, 8.4) });
    /* 食鹽水從玻棒底端散入混合液的淡色流痕 */
    if (q.pour > 0.02 && q.pour < 0.98) {
      c.save(); W5.rr(c, X0, BENCH - BH + 2, XW, BH - 5, 6); c.clip();
      for (let i = 0; i < 6; i++) {
        const k = (t * 0.9 + i / 6) % 1, sp = (hash(i * 2.7) - 0.5) * 120 * k;
        c.fillStyle = 'rgba(215,240,252,' + (0.5 * Math.sin(k * Math.PI)).toFixed(3) + ')';
        c.beginPath(); c.ellipse(rod.bx - 18 + sp, lv.surf + 8 + k * (lv.H - 14), 9 + 10 * k, 3.5, 0, 0, TAU); c.fill();
      }
      c.restore();
    }
    let pr = null;
    if (act) pr = drawVessel(c, q, rod, lv.surf, t, 1);
    /* 尖嘴靠在玻棒上 */
    const ca = bump(u, 1.3, 1.7, 5.0, 5.4);
    if (ca > 0.02 && pr) {
      withA(c, ca * (0.75 + 0.25 * Math.sin(t * 6)), () => {
        W5.arrow(c, 448, 168, pr.P.x + 8, pr.P.y - 6, COL.yellow, 3, 11);
        c.strokeStyle = COL.yellow; c.lineWidth = 2.2; c.beginPath(); c.arc(pr.P.x, pr.P.y, 11 + 2 * Math.sin(t * 6), 0, TAU); c.stroke();
      });
      T(c, ca, L('尖嘴靠在玻棒上', 'Spout rests on the rod'), 470, 150, COL.yellow, 22, 'center', false, 260);
    }
    T(c, seg(u, 3.4, 3.8), L('白色固體析出', 'White solid'), BX + BW / 2 + 14, lv.surf + 20, SOAPW, 22, 'left', false, 160);

    /* 放大鏡 */
    const salt = seg(u, 1.6, 5.8), clump = seg(u, 4.6, 8.2);
    const hl = { cl: bump(u, 1.8, 2.1, 3.0, 3.3), na: bump(u, 1.8, 2.1, 3.0, 3.3) };
    O4.loupe(c, LP.x, LP.y, LP.r, 1, cc => paintLoupe(cc, LP.x, LP.y, LP.r, { t, salt, clump, hl }), { from: [BX + 40, lv.surf + 16] });
    legend(c, 1, [
      { id: 'soap', txt: L('肥皂', 'Soap'), col: NEG, k: 1 },
      { id: 'gly', txt: L('甘油', 'Glycerol'), col: GLY, k: 1 },
      { id: 'water', txt: L('水', 'Water'), col: '#8fd8ff', k: 1 },
      { id: 'na', fx: 'Na^+', col: NA, k: 1, hl: hl.na },
      { id: 'cl', fx: 'Cl^-', col: CL, k: seg(u, 1.6, 1.9), hl: hl.cl }
    ], t);
    T(c, bump(u, 1.9, 2.2, 3.8, 4.1), L('食鹽的離子大量湧入', 'Salt ions flood in'), LP.x, 440, CL, 22, 'center', false, 360);
    T(c, bump(u, 4.0, 4.3, 5.8, 6.1), L('水分子被離子拉過去', 'Ions pull water molecules away'), LP.x, 440, '#8fd8ff', 22, 'center', false, 360);
    T(c, seg(u, 6.1, 6.4), L('肥皂被擠在一起 ➔ 析出', 'Soap clumps ➔ separates'), LP.x, 440, SOAPW, 22, 'center', false, 360);
    O4.stamp(c, L('肥皂不易溶於食鹽水', 'Soap is poorly soluble in brine'), BX, 150, COL.teal, seg(u, 7.0, 7.5), 1, 24, 380);

    O4.caption(c, fin(s, 2, 9.2, 0.5), L('加入飽和食鹽水：肥皂不易溶於食鹽水，析出成白色固體', 'Add saturated brine: soap is poorly soluble in it and comes out as a white solid'), COL.teal);
  }

  /* ================================================================
     第 3 步：肥皂浮、甘油沉
     ================================================================ */
  const LP3 = { x: 790, y: 205, r: 112 };
  function densityCard(c, a, t, u) {
    if (a <= 0.02) return;
    O4.panel(c, 490, 350, 450, 104, { a, col: COL.yellow });
    withA(c, a, () => {
      /* 小管鹽水＋浮著的肥皂塊 */
      const tx = 532, top = 362, bot = 444, lvY = 382;
      c.fillStyle = 'rgba(160,210,240,0.45)'; W5.rr(c, tx - 18, lvY, 36, bot - lvY, 6); c.fill();
      c.strokeStyle = 'rgba(225,245,255,0.86)'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(tx - 20, top); c.lineTo(tx - 20, bot - 8); c.arcTo(tx - 20, bot, tx - 12, bot, 8); c.lineTo(tx + 12, bot); c.arcTo(tx + 20, bot, tx + 20, bot - 8, 8); c.lineTo(tx + 20, top); c.stroke();
      const bob = Math.sin(t * 2.6) * 2.5;
      c.fillStyle = '#f7f3e6'; c.strokeStyle = 'rgba(120,112,96,0.8)'; c.lineWidth = 1.5;
      W5.rr(c, tx - 11, lvY - 8 + bob, 22, 14, 3); c.fill(); c.stroke();
      const ar = 0.7 + 0.3 * Math.sin(t * 5);
      c.globalAlpha *= ar;
      W5.arrow(c, tx + 34, 432, tx + 34, 386, COL.green, 3.5, 11);
    });
    T(c, a * seg(u, 5.4, 5.8), L('肥皂不易溶於鹽水', 'Soap barely dissolves in brine'), 590, 380, COL.white, 22, 'left', false, 340);
    T(c, a * seg(u, 6.0, 6.4), L('密度：肥皂 < 鹽水 ➔ 浮在液面', 'Density: soap < brine ➔ floats'), 590, 422, COL.yellow, 22, 'left', false, 340);
  }
  function drawStep3(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 3, 0, 0.4), L('肥皂浮在上層、甘油留在下層', 'Soap floats on top, glycerol stays below'), COL.coral);
    const sep = seg(u, 0.4, 4.6);
    const st = { brine: BRINE_H, curd: 1, sep };
    const lv = drawMain(c, st, t);
    /* 空的食鹽水燒杯淡出 */
    drawVessel(c, pourPh(s), OFF_ROD, 0, t, 1 - seg(u, 0, 0.5));
    /* 上浮箭頭 */
    const ua = bump(u, 0.6, 1.0, 3.8, 4.4);
    if (ua > 0.02) withA(c, ua, () => {
      for (let i = 0; i < 3; i++) {
        const k = (t * 0.8 + i / 3) % 1, x = BX - 50 + i * 50;
        c.globalAlpha = ua * Math.sin(k * Math.PI);
        W5.arrow(c, x, BOT - 14 - k * 30, x, BOT - 44 - k * 30, SOAPW, 3, 10);
      }
    });
    T(c, ua, L('白色固體往上浮', 'White solid rises'), 155, 330, SOAPW, 22, 'center', false, 270);

    /* 層標籤（左側） */
    const la = seg(u, 4.6, 5.0);
    const topY = lv.surf + lv.thick / 2, lowY = lv.surf + lv.thick + (BOT - lv.surf - lv.thick) / 2;
    withA(c, la, () => {
      c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(X0 - 4, topY); c.lineTo(X0 - 14, topY); c.moveTo(X0 - 4, lowY); c.lineTo(X0 - 14, lowY); c.stroke();
    });
    T(c, la, L('肥皂（上層）', 'Soap (top)'), X0 - 20, topY, SOAPW, 22, 'right', false, 250);
    T(c, la, L('甘油（下層）', 'Glycerol (bottom)'), X0 - 20, lowY - 14, GLY, 22, 'right', false, 250);
    T(c, la, L('溶在鹽水中', 'in the brine'), X0 - 20, lowY + 16, BRINE, 22, 'right', false, 250);

    /* 放大鏡 */
    const lk = fin(s, 3, 0.6, 0.5);
    O4.loupe(c, LP3.x, LP3.y, LP3.r, lk, cc => paintLoupe(cc, LP3.x, LP3.y, LP3.r, {
      t, salt: 1, clump: 1, layer: seg(u, 0.8, 4.4)
    }), { from: [BX + 50, lv.surf + lv.thick + 2] });
    const ll = seg(u, 4.4, 4.8);
    withA(c, ll, () => {
      c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(LP3.x - LP3.r - 8, 150); c.lineTo(LP3.x - LP3.r + 26, 150); c.stroke();
      c.strokeStyle = 'rgba(159,214,242,0.7)';
      c.beginPath(); c.moveTo(LP3.x - LP3.r - 8, 225); c.lineTo(LP3.x - LP3.r + 18, 225); c.stroke();
    });
    T(c, ll, L('肥皂', 'Soap'), LP3.x - LP3.r - 14, 150, SOAPW, 22, 'right', false, 200);
    T(c, ll, L('甘油＋鹽水', 'Glycerol + brine'), LP3.x - LP3.r - 14, 225, BRINE, 22, 'right', false, 200);

    densityCard(c, fin(s, 3, 5.0, 0.4), t, u);
    O4.stamp(c, L('肥皂在上層，甘油在底層', 'Soap on top, glycerol at the bottom'), BX, 160, COL.coral, seg(u, 7.4, 7.9), 1, 24, 420);

    O4.caption(c, fin(s, 3, 9.2, 0.5), L('肥皂密度比鹽水小，浮在液面；甘油沉在底層 —— 這種分離法叫鹽析', 'Soap is less dense than brine and floats; glycerol stays below. This is salting out'), COL.coral);
  }

  /* ================================================================
     第 4 步：撈出肥皂＋回顧
     ================================================================ */
  const PAP = { x: 700, y: 452 };
  const R0 = { x: 640, y: 262 }, A0 = { x: 400, y: 222 }, PP = { x: 700, y: 404 };
  const SC = [0.4, 3.0];
  const SP_ANG = -1.0, SP_LEN = 160;
  function spoonDraw(c, x, y, tilt, load, seed, a, sc) {
    if (a <= 0.02) return;
    sc = sc || 1;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.translate(x, y); c.rotate(SP_ANG + tilt); c.scale(sc, sc);
    c.lineCap = 'round';
    c.strokeStyle = O4.INK; c.lineWidth = 9; c.beginPath(); c.moveTo(14, 0); c.lineTo(SP_LEN, 0); c.stroke();
    c.strokeStyle = '#c4d0d4'; c.lineWidth = 5.5; c.beginPath(); c.moveTo(14, 0); c.lineTo(SP_LEN, 0); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(18, -1.5); c.lineTo(SP_LEN - 4, -1.5); c.stroke();
    const g = c.createLinearGradient(-18, -9, 18, 9);
    g.addColorStop(0, '#e6eef0'); g.addColorStop(1, '#8e9ca2');
    c.fillStyle = g; c.strokeStyle = O4.INK; c.lineWidth = 2;
    c.beginPath(); c.ellipse(0, 0, 18, 9, 0, 0, TAU); c.fill(); c.stroke();
    c.restore();
    if (load > 0.02) {
      const lx = x, ly = y - 7 * sc;
      curd(c, lx, ly, 12 * load * sc, seed, a);
      curd(c, lx + 6 * sc, ly - 4 * sc, 7 * load * sc, seed + 5, a);
    }
  }
  /* 第 i 次撈：回傳 { x, y, tilt, load, drop(0..1 落下), done } */
  function scoopAt(u, i, surfY) {
    const s0 = SC[i], st = i === 0 ? R0 : PP;
    const D = { x: BX + 10, y: surfY + 8 };
    const k = v => seg(u, s0 + v[0], s0 + v[1]);
    let x, y, tilt = 0, load = 0;
    const m1 = ease(k([0, 0.6])), m2 = ease(k([0.6, 1.0])), sc = ease(k([1.0, 1.25])), m3 = ease(k([1.25, 1.7])), m4 = k([1.7, 2.3]), tl = ease(k([2.3, 2.55]));
    if (m1 < 1) { const p = qb(st, { x: (st.x + A0.x) / 2 + 40, y: Math.min(st.y, A0.y) - 70 }, A0, m1); x = p.x; y = p.y; }
    else if (m2 < 1) { x = lerp(A0.x, D.x, m2); y = lerp(A0.y, D.y, m2); }
    else if (m3 <= 0) { x = D.x + 16 * sc; y = D.y + 4 * Math.sin(sc * Math.PI); load = sc; }
    else if (m4 <= 0) { x = lerp(D.x + 16, A0.x, m3); y = lerp(D.y, A0.y, m3); load = 1; }
    else { const p = qb(A0, { x: 560, y: 170 }, PP, ease(m4)); x = p.x; y = p.y; load = 1; tilt = 0.9 * tl; }
    return { x, y, tilt, load: tl > 0 ? 1 - tl : load, drop: k([2.35, 2.7]), started: u >= s0 };
  }
  function paperDraw(c, a, t) {
    withA(c, a, () => {
      c.fillStyle = 'rgba(190,228,242,0.18)'; c.strokeStyle = 'rgba(225,245,255,0.8)'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(PAP.x, PAP.y + 6, 104, 16, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#f2efe6'; c.strokeStyle = 'rgba(150,145,130,0.8)'; c.lineWidth = 1.5;
      c.beginPath(); c.ellipse(PAP.x, PAP.y, 86, 12, 0, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(150,145,130,0.35)';
      c.beginPath(); c.ellipse(PAP.x, PAP.y, 60, 8, 0, 0, TAU); c.stroke();
    });
  }

  function card(c, x, y, w, h, a, pop, col, title, sub, hiK, icon) {
    if (a <= 0.02) return;
    const pk = back(pop);
    c.save(); c.translate(x + w / 2, y + h / 2); c.scale(pk, pk); c.translate(-(x + w / 2), -(y + h / 2));
    O4.panel(c, x, y, w, h, { a, col, lw: 2.2 + 2.2 * hiK });
    if (hiK > 0.02) withA(c, a * hiK, () => W5.glow(c, x + w / 2, y + 70, 110, col, 0.16));
    withA(c, a, icon);
    T(c, a, title, x + w / 2, y + h - 62, col, 24, 'center', false, w - 24);
    T(c, a, sub, x + w / 2, y + h - 28, COL.white, 22, 'center', false, w - 20);
    c.restore();
  }
  function miniBeaker(c, cx, by, fill, t, layered) {
    const w = 70, h = 78;
    c.save();
    W5.rr(c, cx - w / 2 + 3, by - h + 2, w - 6, h - 5, 5); c.clip();
    if (!layered) {
      c.fillStyle = 'rgba(240,230,192,0.9)'; c.fillRect(cx - w / 2, by - 3 - fill, w, fill + 3);
    } else {
      c.fillStyle = 'rgba(178,216,236,0.55)'; c.fillRect(cx - w / 2, by - 3 - fill, w, fill + 3);
      c.fillStyle = '#f4f0e2'; c.fillRect(cx - w / 2, by - 3 - fill, w, 14 + Math.sin(t * 3) * 1.2);
    }
    c.restore();
    O4.beaker(c, cx, by, w, h, {});
  }
  function soapBar(c, cx, cy, k, t) {
    if (k <= 0.02) return;
    const sc = back(k), w = 230, h = 92;
    c.save(); c.translate(cx, cy); c.scale(sc, sc);
    W5.glow(c, 0, 0, 170, SOAPW, 0.12 + 0.05 * Math.sin(t * 2));
    c.fillStyle = 'rgba(11,26,21,0.35)'; W5.rr(c, -w / 2 + 6, -h / 2 + 10, w, h, 26); c.fill();
    const g = c.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#f3efe2'); g.addColorStop(1, '#d9d2bf');
    c.fillStyle = g; W5.rr(c, -w / 2, -h / 2, w, h, 26); c.fill();
    c.lineWidth = 2.4; c.strokeStyle = 'rgba(140,130,110,0.8)'; c.stroke();
    c.strokeStyle = 'rgba(190,180,160,0.7)'; c.lineWidth = 2; W5.rr(c, -w / 2 + 14, -h / 2 + 12, w - 28, h - 24, 18); c.stroke();
    /* 光澤掃過 */
    c.save(); W5.rr(c, -w / 2, -h / 2, w, h, 26); c.clip();
    const sx = -w / 2 - 60 + ((t * 120) % (w + 120));
    const sg = c.createLinearGradient(sx - 40, 0, sx + 40, 0);
    sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.55)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = sg; c.fillRect(sx - 40, -h / 2, 80, h);
    c.restore();
    /* 泡泡與閃光 */
    for (let i = 0; i < 8; i++) {
      const kk = (t * 0.35 + i / 8) % 1, bx = -w / 2 + 20 + hash(i * 3.3) * (w - 40) + Math.sin(t * 2 + i) * 6, byy = -h / 2 - kk * 34;
      c.globalAlpha = Math.sin(kk * Math.PI) * 0.85;
      c.strokeStyle = 'rgba(200,235,255,0.9)'; c.lineWidth = 1.6;
      c.beginPath(); c.arc(bx, byy, 4 + 5 * hash(i * 1.7), 0, TAU); c.stroke();
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 3; i++) {
      const tw = Math.max(0, Math.sin(t * 3 + i * 2.1));
      const sxp = [-80, 70, 100][i], syp = [-30, -36, 20][i], rr = 9 * tw;
      if (rr < 1) continue;
      c.strokeStyle = 'rgba(255,255,240,' + tw.toFixed(3) + ')'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(sxp - rr, syp); c.lineTo(sxp + rr, syp); c.moveTo(sxp, syp - rr); c.lineTo(sxp, syp + rr); c.stroke();
    }
    c.restore();
  }

  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 4, 0, 0.4), L('用藥匙撈出上層的肥皂，放在濾紙上', 'Scoop the top-layer soap onto filter paper'), COL.green);
    const labA = 1 - seg(u, 5.7, 6.2);
    if (labA > 0.02) withA(c, labA, () => {
      /* 已撈走的量 */
      let scoop = 0;
      for (let i = 0; i < 2; i++) scoop += 0.5 * ease(seg(u, SC[i] + 1.0, SC[i] + 1.3));
      const lv = drawMain(c, { brine: BRINE_H, curd: 1, sep: 1, scoop }, t);
      paperDraw(c, 1, t);
      /* 濾紙上的肥皂堆 */
      for (let i = 0; i < 2; i++) {
        const sp = scoopAt(u, i, lv.surf);
        if (sp.drop > 0) {
          const k = ease(sp.drop);
          const tx = PAP.x - 18 + 34 * i, ty = PAP.y - 8 - 4 * i;
          const sx = sp.x + 14, sy = sp.y - 4;
          const x = lerp(sx, tx, k), y = lerp(sy, ty, k * k);
          curd(c, x, y, 14 + 3 * k, 60 + i * 7, 1);
          curd(c, x + 8, y - 5, 8, 65 + i * 7, 1);
          if (sp.drop < 1) W5.glow(c, x, y, 24, SOAPW, 0.3);
        }
      }
      /* 藥匙 */
      let sp = scoopAt(u, 0, lv.surf);
      if (u >= SC[1]) sp = scoopAt(u, 1, lv.surf);
      const at = u < SC[0] ? { x: R0.x, y: R0.y + Math.sin(t * 2) * 3, tilt: 0, load: 0 } : (u > SC[1] + 2.7 ? { x: PP.x, y: PP.y, tilt: 0.9 * (1 - seg(u, SC[1] + 2.7, SC[1] + 3.0)), load: 0 } : sp);
      spoonDraw(c, at.x, at.y, at.tilt, at.load, 30, 1);
      T(c, seg(u, 0, 0.4) * (1 - seg(u, 1.8, 2.2)), L('藥匙', 'Spatula'), at.x + 62, at.y - 70, '#c4d0d4', 22, 'left', false, 160);
      T(c, fin(s, 4, 0.4, 0.4), L('濾紙', 'Filter paper'), PAP.x + 100, PAP.y - 30, '#f2efe6', 22, 'left', false, 150);
      T(c, seg(u, 1.6, 2.0), L('甘油留在下層', 'Glycerol stays below'), X0 - 20, lv.surf + lv.thick + 50, GLY, 22, 'right', false, 260);
      P(c, bump(u, 0.6, 1.0, 5.0, 5.4), L('撈的是「上層」', 'Scoop the TOP layer'), 180, 220, COL.green, 22, 'center', false, 320);
    });

    /* 三格回顧 */
    const cw = 270, gap = 45, cx0 = 30, cy = 92, ch = 226;
    const items = [
      { t0: 6.0, col: COL.coral, ti: L('① 皂化', '① Saponify'), sub: L('做出肥皂和甘油', 'Makes soap + glycerol') },
      { t0: 6.6, col: COL.teal, ti: L('② 鹽析', '② Salt out'), sub: L('加飽和食鹽水', 'Add saturated brine') },
      { t0: 7.2, col: COL.green, ti: L('③ 撈出', '③ Scoop out'), sub: L('撈出上層肥皂', 'Take the top layer') }
    ];
    const cyc = u > 7.6 ? Math.floor((u - 7.6) / 0.8) % 3 : -1;
    items.forEach((it, i) => {
      const x = cx0 + i * (cw + gap), mx = x + cw / 2;
      const a = seg(u, it.t0, it.t0 + 0.35);
      const hi = cyc === i ? Math.sin(((u - 7.6) % 0.8) / 0.8 * Math.PI) : 0;
      card(c, x, cy, cw, ch, a, seg(u, it.t0, it.t0 + 0.45), it.col, it.ti, it.sub, hi, () => {
        if (i === 0) {
          c.strokeStyle = '#7d8688'; c.lineWidth = 4; c.lineCap = 'round';
          c.beginPath(); c.moveTo(mx - 50, 194); c.lineTo(mx + 50, 194); c.moveTo(mx - 44, 194); c.lineTo(mx - 52, 206); c.moveTo(mx + 44, 194); c.lineTo(mx + 52, 206); c.stroke();
          miniBeaker(c, mx, 190, 38, t, false);
          O4.flame(c, mx, 214, 22, t, { seed: 2 });
          O4.smoke(c, mx, 118, t, { a: 0.4, h: 16, n: 4, r: 3.5, col: '#e7eef0', spread: 8 });
        } else if (i === 1) {
          miniBeaker(c, mx, 200, 52, t, true);
          const k = (t * 1.2) % 1;
          c.fillStyle = 'rgba(215,240,252,' + Math.sin(k * Math.PI).toFixed(3) + ')';
          c.beginPath(); c.ellipse(mx + 52, 112 + k * 40, 4, 5.5, 0, 0, TAU); c.fill();
          O4.fx(c, 'NaCl', mx + 84, 120, BRINE, 22, 'center', 1);
        } else {
          c.fillStyle = '#f2efe6'; c.beginPath(); c.ellipse(mx, 196, 70, 11, 0, 0, TAU); c.fill();
          const by = 160 + Math.sin(t * 2.4) * 8;
          spoonDraw(c, mx - 30, by, 0, 0.8, 70, 1, 0.55);
          curd(c, mx + 4, 190, 12, 80, 1);
        }
      });
      if (i < 2) {
        const aa = seg(u, items[i + 1].t0 - 0.2, items[i + 1].t0 + 0.1);
        withA(c, aa, () => W5.arrow(c, x + cw + 6 + Math.sin(t * 5) * 3, cy + 80, x + cw + gap - 6 + Math.sin(t * 5) * 3, cy + 80, COL.yellow, 4, 13));
      }
    });
    /* 肥皂特寫 */
    const bk = seg(u, 7.8, 8.4);
    soapBar(c, 560, 400, bk, t);
    T(c, bk, L('白白的肥皂', 'White soap'), 330, 400, SOAPW, 24, 'right', false, 260);

    O4.caption(c, fin(s, 4, 9.3, 0.5), L('鹽析後撈出上層的肥皂；甘油留在下層的鹽水裡', 'After salting out, scoop the soap off the top; glycerol stays in the brine below'), COL.green);
  }

  W5.register('salt', {
    canvas: 'cvs-salt',
    steps: [11, 11, 11, 11],
    draw(c, s) {
      O4.backdrop(c, { bench: s.n === 4 && s.u > 6.2 ? 0 : BENCH });
      if (s.n === 1) drawStep1(c, s);
      else if (s.n === 2) drawStep2(c, s);
      else if (s.n === 3) drawStep3(c, s);
      else drawStep4(c, s);
    }
  });
})();
