/* ==================================================================
   organics_3_natural_1129_v1.js ｜ Tab 4-1：天然纖維（植物 vs 動物）（cvs-natural，960×540）
   四步：1 衣料纖維家族樹 → 2 植物纖維（棉、麻＝纖維素，易吸水） → 3 動物纖維（蠶絲、羊毛＝蛋白質，柔軟保暖）
         → 4 洗衣陷阱：動物纖維不耐鹼，不可用鹼性肥皂洗（棉可）
   1129 加強版：
     1 樹狀圖由上往下逐枝生長（連線沿路徑描繪、節點彈出、枝端小圖示），最後光點沿各枝流動、天然／人造兩組輪流亮起
     2 滴管滴水 → 水珠接觸棉布迅速鋪開 → 濕痕以毛細作用向外擴散；放大鏡同步：濕潤前緣掃過，–OH 把水分子拉到鏈間
     3 羊毛纖維捲曲（鱗片紋）→ 困住空氣泡保暖；蠶絲緞帶光澤掃過；放大鏡：胺基酸珠串成鏈 → 捲曲 → 鏈間吸引虛線
     4 對比實驗：鑷子把棉布、羊毛布放進鹼性肥皂水；右杯羊毛逐漸起毛縮皺發黃、碎屑漂出；
       右放大鏡 OH⁻ 逐一切斷蛋白質鏈，左放大鏡 OH⁻ 撞上纖維素鏈又彈開
   draw 為時間純函式（只看 s.t / s.u / s.n），粒子一律用 W5.hash＋解析式。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O3 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = O3.L, T = O3.T, P = O3.P, fin = O3.fin, withA = O3.withA, mixHex = O3.mixHex;

  const back = k => { k = clamp01(k); const s = 1.9; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
  const AA = ['#ff8040', '#f472b6', '#ffe066', '#33cc99'];   /* 胺基酸珠色（與 burnfib 蛋白質鏈一致） */
  const WOOL = '#e3cfa9', COTTON = '#f2efe6', SOAP = 'rgba(182,156,255,0.36)';

  /* ── 小工具 ── */
  function cub(C, k) {
    const m = 1 - k, a = m * m * m, b = 3 * m * m * k, d = 3 * m * k * k, e = k * k * k;
    return { x: a * C[0].x + b * C[1].x + d * C[2].x + e * C[3].x, y: a * C[0].y + b * C[1].y + d * C[2].y + e * C[3].y };
  }
  function vCurve(p, q) {
    const dy = (q.y - p.y) * 0.6;
    return [p, { x: p.x, y: p.y + dy }, { x: q.x, y: q.y - dy }, q];
  }
  function strokeCurve(c, C, k, col, lw, hl) {
    if (k <= 0.002) return null;
    const n = 30, pts = [];
    for (let i = 0; i <= n; i++) pts.push(cub(C, k * i / n));
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    const path = () => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); };
    if (hl > 0.02) { c.strokeStyle = W5.rgba(col, (0.28 * hl).toFixed(3)); c.lineWidth = lw + 12; path(); c.stroke(); }
    c.strokeStyle = 'rgba(11,26,21,0.9)'; c.lineWidth = lw + 4; path(); c.stroke();
    c.strokeStyle = col; c.lineWidth = lw; path(); c.stroke();
    c.restore();
    const tip = pts[pts.length - 1];
    if (k < 0.999) { W5.glow(c, tip.x, tip.y, 18, col, 0.8); W5.ball(c, tip.x, tip.y, 5, '#ffffff'); }
    return tip;
  }
  /* smoothstep 反函數（數值二分；純函式） */
  function invEase(q) {
    q = clamp01(q);
    let lo = 0, hi = 1;
    for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (ease(m) < q) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }

  /* ================================================================
     圖示（第 1 步枝端、第 2 步植株）
     ================================================================ */
  function cottonIcon(c, x, y, sc, t) {
    c.save(); c.translate(x, y); c.scale(sc, sc); c.rotate(Math.sin(t * 1.7) * 0.06);
    c.lineCap = 'round';
    c.strokeStyle = '#6b4a2e'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(0, 30); c.quadraticCurveTo(2, 18, 0, 6); c.stroke();
    c.fillStyle = '#4f8f4a'; c.strokeStyle = O3.INK; c.lineWidth = 1.2;
    c.beginPath(); c.ellipse(9, 22, 8, 3.6, -0.5, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#5c432d';
    c.beginPath();
    for (let i = 0; i < 4; i++) {
      const an = Math.PI * 0.15 + i * Math.PI * 0.233;
      c.moveTo(0, 6); c.lineTo(Math.cos(an) * 20, 6 - Math.sin(an) * 9); c.lineTo(Math.cos(an + 0.2) * 9, 6 - Math.sin(an + 0.2) * 4);
    }
    c.fill();
    [[-13, -8], [13, -8], [0, -18], [-7, 2], [7, 2]].forEach(([dx, dy], i) => {
      const r = i === 2 ? 12.5 : 11.5;
      const g = c.createRadialGradient(dx - 4, dy - 5, 1, dx, dy, r);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#f4f1e8'); g.addColorStop(1, '#cfc7b6');
      c.fillStyle = g; c.strokeStyle = 'rgba(11,26,21,0.35)'; c.lineWidth = 1.2;
      c.beginPath(); c.arc(dx, dy, r, 0, TAU); c.fill(); c.stroke();
    });
    c.restore();
  }

  function sheepIcon(c, x, y, t) {
    const bob = Math.sin(t * 3.2) * 1.4;
    c.save(); c.lineCap = 'round';
    c.strokeStyle = '#3d332c'; c.lineWidth = 4;
    [-14, -6, 6, 14].forEach((dx, i) => {
      const sw = Math.sin(t * 3.2 + i * 1.6) * 1.5;
      c.beginPath(); c.moveTo(x + dx, y + 10); c.lineTo(x + dx + sw, y + 26); c.stroke();
    });
    for (let k = 0; k < 11; k++) {
      const an = k / 11 * TAU;
      W5.ball(c, x + Math.cos(an) * 19, y + bob + Math.sin(an) * 9, 8.5, '#efe6d2');
    }
    c.fillStyle = '#f1e9d6'; c.beginPath(); c.ellipse(x, y + bob, 20, 11, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(156,143,120,0.8)'; c.lineWidth = 1.2;
    for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x - 10 + k * 5, y + bob - 2 + (k % 2) * 4, 3.4, 0, Math.PI * 1.4); c.stroke(); }
    const hb = bob + Math.sin(t * 1.6) * 1.5;
    c.fillStyle = '#4a3f38'; c.strokeStyle = O3.INK; c.lineWidth = 1.2;
    c.beginPath(); c.ellipse(x - 26, y - 5 + hb, 7.5, 10, -0.35, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(x - 20, y - 13 + hb, 6, 2.6, -0.6, 0, TAU); c.fill();
    c.fillStyle = '#f6f3ea'; c.beginPath(); c.arc(x - 28, y - 8 + hb, 1.8, 0, TAU); c.fill();
    c.restore();
  }

  function cocoonIcon(c, x, y, t, sc) {
    sc = sc || 1;
    c.save(); c.translate(x, y); c.scale(sc, sc); c.rotate(-0.35 + Math.sin(t * 1.3) * 0.04);
    const g = c.createRadialGradient(-4, -4, 1, 0, 0, 16);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.65, '#f6efdc'); g.addColorStop(1, '#cdbf9e');
    c.fillStyle = g; c.strokeStyle = '#8c7e62'; c.lineWidth = 1.6;
    c.beginPath(); c.ellipse(0, 0, 15, 10, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(0, 0, 15, 10, 0, 0, TAU); c.save(); c.clip();
    c.strokeStyle = 'rgba(140,126,98,0.45)'; c.lineWidth = 0.9;
    for (let k = -3; k <= 3; k++) {
      c.beginPath(); c.moveTo(k * 5 - 8, -10); c.quadraticCurveTo(k * 5, 0, k * 5 + 8, 10); c.stroke();
    }
    c.restore();
    c.strokeStyle = 'rgba(250,245,232,0.85)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(14, 2); c.bezierCurveTo(24, 6, 22, 16 + Math.sin(t * 2) * 2, 32, 14); c.stroke();
    c.restore();
  }

  function regenIcon(c, x, y, t) {
    /* 樹枝嫩葉（纖維素來源） → 燒瓶（化學處理） */
    const sx = x - 38, sw = Math.sin(t * 1.5) * 0.08;
    c.save(); c.translate(sx, y + 26); c.rotate(sw); c.lineCap = 'round';
    c.strokeStyle = '#6b4a2e'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -40); c.stroke();
    [[-1, -14, -0.6], [1, -24, 0.6], [-1, -34, -0.5], [1, -42, 0.2]].forEach(([sd, ly, rot]) => {
      c.fillStyle = '#4fbf6a'; c.strokeStyle = O3.INK; c.lineWidth = 1.2;
      c.beginPath(); c.ellipse(sd * 9, ly, 10, 4.5, rot, 0, TAU); c.fill(); c.stroke();
    });
    c.restore();
    W5.arrow(c, x - 18, y + 2, x + 6, y + 2, COL.yellow, 3, 8);
    /* 燒瓶 */
    const fx = x + 34, fy = y + 26;
    const flask = () => {
      c.beginPath();
      c.moveTo(fx - 5, fy - 44); c.lineTo(fx - 5, fy - 28); c.lineTo(fx - 18, fy - 2);
      c.quadraticCurveTo(fx - 20, fy + 2, fx - 15, fy + 2); c.lineTo(fx + 15, fy + 2);
      c.quadraticCurveTo(fx + 20, fy + 2, fx + 18, fy - 2); c.lineTo(fx + 5, fy - 28); c.lineTo(fx + 5, fy - 44);
    };
    c.save();
    c.fillStyle = 'rgba(200,235,248,0.14)'; flask(); c.fill();
    flask(); c.save(); c.clip();
    c.fillStyle = 'rgba(255,224,102,0.62)'; c.fillRect(fx - 22, fy - 16 + Math.sin(t * 3) * 1, 44, 20);
    for (let k = 0; k < 3; k++) {
      const p = ((t * 0.7 + k / 3) % 1);
      c.strokeStyle = 'rgba(255,255,255,' + (0.8 * Math.sin(p * Math.PI)).toFixed(3) + ')'; c.lineWidth = 1.2;
      c.beginPath(); c.arc(fx - 6 + k * 6, fy - p * 16, 2.2, 0, TAU); c.stroke();
    }
    c.restore();
    c.strokeStyle = 'rgba(225,246,255,0.88)'; c.lineWidth = 2; flask(); c.stroke();
    c.restore();
  }

  function synthIcon(c, x, y, t) {
    /* 石油桶＋油滴 */
    const bx = x - 30, by = y - 16;
    c.save();
    const g = c.createLinearGradient(bx - 16, 0, bx + 16, 0);
    g.addColorStop(0, '#2c4658'); g.addColorStop(0.4, '#5d8aa6'); g.addColorStop(1, '#25394a');
    c.fillStyle = g; c.strokeStyle = O3.INK; c.lineWidth = 1.6;
    W5.rr(c, bx - 16, by, 32, 44, 5); c.fill(); c.stroke();
    c.fillStyle = '#7fa9c2'; c.beginPath(); c.ellipse(bx, by + 1, 16, 4, 0, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = 2;
    [14, 30].forEach(dy => { c.beginPath(); c.moveTo(bx - 16, by + dy); c.lineTo(bx + 16, by + dy); c.stroke(); });
    /* 油滴（輕輕彈跳＋虹彩反光） */
    const dx = x + 28, dy = y + 4 + Math.sin(t * 2.4) * 2, s = 1 + 0.04 * Math.sin(t * 4.8);
    c.translate(dx, dy); c.scale(s, 1 / s);
    c.beginPath(); c.moveTo(0, -22); c.bezierCurveTo(6, -10, 15, -2, 15, 8); c.arc(0, 8, 15, 0, Math.PI); c.bezierCurveTo(-15, -2, -6, -10, 0, -22);
    const g2 = c.createRadialGradient(-5, 2, 1, 0, 6, 18);
    g2.addColorStop(0, '#5b6a78'); g2.addColorStop(1, '#1d262e');
    c.fillStyle = g2; c.fill(); c.strokeStyle = O3.INK; c.lineWidth = 1.4; c.stroke();
    const hp = (t * 0.5) % 1;
    c.strokeStyle = 'rgba(160,220,255,0.75)'; c.lineWidth = 2;
    c.beginPath(); c.arc(0, 8, 10, Math.PI * (1.1 + hp * 0.4), Math.PI * (1.45 + hp * 0.4)); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.arc(-5, 0, 2.4, 0, TAU); c.fill();
    c.restore();
  }

  /* ================================================================
     第 1 步：家族樹逐枝生長
     ================================================================ */
  const ROOT = { x: 480, y: 118 };
  const MIDS = [
    { x: 250, y: 200, col: COL.green, str: () => L('天然纖維', 'Natural Fibers') },
    { x: 710, y: 200, col: COL.teal,  str: () => L('人造纖維', 'Man-Made Fibers') }
  ];
  const CW = 212, CY = 258, CH = 194;
  const LEAF = [
    { cx: 138, par: 0, col: COL.green,  h: () => L('植物纖維', 'Plant'),       c1: () => L('成分：纖維素', 'Cellulose'),       ex: () => L('棉、麻', 'Cotton, linen'),
      icon: (c, x, y, t) => cottonIcon(c, x, y - 6, 1.05, t) },
    { cx: 366, par: 0, col: COL.coral,  h: () => L('動物纖維', 'Animal'),      c1: () => L('成分：蛋白質', 'Protein'),         ex: () => L('蠶絲、羊毛', 'Silk, wool'),
      icon: (c, x, y, t) => { sheepIcon(c, x - 22, y - 2, t); cocoonIcon(c, x + 44, y + 4, t, 1.15); } },
    { cx: 594, par: 1, col: COL.yellow, h: () => L('再生纖維', 'Regenerated'), c1: () => L('植物纖維化學再製', 'Treated cellulose'), ex: () => L('嫘縈、醋酸纖維', 'Rayon, acetate'),
      icon: (c, x, y, t) => regenIcon(c, x, y, t) },
    { cx: 822, par: 1, col: COL.teal,   h: () => L('合成纖維', 'Synthetic'),   c1: () => L('石化原料合成', 'Petrochemical'),   ex: () => L('耐綸、聚酯、壓克力', 'Nylon, polyester'),
      icon: (c, x, y, t) => synthIcon(c, x, y, t) }
  ];
  const curveA = MIDS.map(m => vCurve({ x: ROOT.x, y: ROOT.y + 20 }, { x: m.x, y: m.y - 19 }));
  const curveB = LEAF.map(lf => vCurve({ x: MIDS[lf.par].x, y: MIDS[lf.par].y + 19 }, { x: lf.cx, y: CY }));
  const leafT0 = i => 2.0 + 0.42 * i;

  function popPill(c, k, str, x, y, col, size, hl) {
    if (k <= 0.01) return;
    const sc = lerp(0.5, 1, back(k));
    c.save(); c.translate(x, y); c.scale(sc, sc);
    if (hl > 0.02) W5.glow(c, 0, 0, 90, col, 0.35 * hl);
    P(c, clamp01(k * 2), str, 0, 0, col, size, 'center', false, 360);
    c.restore();
  }

  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 1, 0, 0.4), L('衣料纖維家族樹：先分「天然」與「人造」，底下再各分兩支！', 'Textile Fiber Family Tree: Natural vs Man-Made, Two Branches Each!'), COL.yellow);

    /* 收尾強調：天然組 → 人造組 輪流亮起 */
    const hlN = seg(u, 6.0, 6.5) * (1 - seg(u, 8.0, 8.5)) + seg(u, 10.2, 10.6);
    const hlM = seg(u, 8.2, 8.7) * (1 - seg(u, 10.0, 10.3)) + seg(u, 10.2, 10.6);
    const hlOf = par => (par === 0 ? hlN : hlM);

    /* 枝條（先畫線，再畫節點） */
    curveA.forEach((C, m) => strokeCurve(c, C, ease(seg(u, 0.8, 1.6)), MIDS[m].col, 4.5 + 1.5 * hlOf(m), hlOf(m)));
    curveB.forEach((C, i) => strokeCurve(c, C, ease(seg(u, leafT0(i), leafT0(i) + 0.6)), LEAF[i].col, 4 + 1.5 * hlOf(LEAF[i].par), hlOf(LEAF[i].par)));

    /* 光點沿枝流動（總根 → 中層 → 枝端） */
    const fa = seg(u, 5.0, 5.6);
    if (fa > 0.01) {
      LEAF.forEach((lf, i) => {
        for (let d = 0; d < 2; d++) {
          const f = (((u - 5.0) / 2.4 + d * 0.5 + i * 0.13) % 1 + 1) % 1;
          const p = f < 0.45 ? cub(curveA[lf.par], f / 0.45) : cub(curveB[i], (f - 0.45) / 0.55);
          const al = fa * Math.pow(Math.sin(f * Math.PI), 0.5) * (0.65 + 0.35 * hlOf(lf.par));
          withA(c, al, () => {
            W5.glow(c, p.x, p.y, 22, lf.col, 0.85);
            W5.ball(c, p.x, p.y, 5.5, mixHex(lf.col, '#ffffff', 0.5));
          });
        }
      });
    }

    /* 總根與中層節點彈出 */
    popPill(c, seg(u, 0.3, 0.8), L('🧶 衣料纖維（皆為聚合物）', '🧶 Textile Fibers (All Polymers)'), ROOT.x, ROOT.y, COL.yellow, 23, 0);
    MIDS.forEach((m, k) => popPill(c, seg(u, 1.45, 1.95), m.str(), m.x, m.y, m.col, 23, hlOf(k)));

    /* 四張枝端卡片 */
    LEAF.forEach((lf, i) => {
      const t0 = leafT0(i) + 0.5;
      const pk = seg(u, t0, t0 + 0.45);
      if (pk <= 0.01) return;
      const hl = hlOf(lf.par);
      const sc = lerp(0.55, 1, back(pk)), a = clamp01(pk * 2);
      const pcx = lf.cx, pcy = CY + CH / 2;
      const breathe = hl * 0.012 * Math.sin(t * 5);
      c.save(); c.translate(pcx, pcy); c.scale(sc + breathe, sc + breathe); c.translate(-pcx, -pcy);
      if (hl > 0.02) W5.glow(c, pcx, pcy, 160, lf.col, 0.22 * hl);
      O3.panel(c, pcx - CW / 2, CY, CW, CH, { a, col: lf.col, lw: 2.2 + 1.4 * hl, bg: 'rgba(23,51,42,0.92)' });
      withA(c, a, () => {
        c.fillStyle = 'rgba(11,26,21,0.55)';
        W5.rr(c, pcx - 90, CY + 10, 180, 80, 12); c.fill();
        lf.icon(c, pcx, CY + 50, t);
      });
      T(c, a * fin(s, 1, t0 + 0.15, 0.35), lf.h(),  pcx, CY + 110, lf.col,    24, 'center', false, 196);
      T(c, a * fin(s, 1, t0 + 0.4, 0.35),  lf.c1(), pcx, CY + 146, COL.white, 22, 'center', false, 198);
      T(c, a * fin(s, 1, t0 + 0.65, 0.35), lf.ex(), pcx, CY + 178, COL.yellow, 22, 'center', false, 206);
      c.restore();
    });

    O3.caption(c, fin(s, 1, 4.8, 0.5), L('注意：人造纖維包含「再生纖維（如嫘縈）」與「合成纖維（如耐綸、聚酯）」兩種！', 'Note: man-made = regenerated (rayon) + synthetic (nylon)!'), COL.yellow);
  }

  /* ================================================================
     第 2 步：棉布吸水（宏觀）＋ –OH 拉住水分子（微觀）
     ================================================================ */
  const CL = { x: 60, y: 286, w: 360, h: 140 };
  const DP = { x: 250, y: 350 };
  const LP2 = { x: 700, y: 236, r: 130 };
  const DROP = [{ g0: 1.4, f0: 2.0, f1: 2.45 }, { g0: 4.85, f0: 5.4, f1: 5.75 }];

  function wetR(u) { return 80 * Math.sqrt(seg(u, 2.85, 7.8)) + 36 * Math.sqrt(seg(u, 5.8, 9.8)); }
  function wetPath(c, R, t) {
    c.beginPath();
    for (let i = 0; i <= 56; i++) {
      const an = i / 56 * TAU;
      const rr = R * (1 + 0.07 * Math.sin(5 * an + 1.3) + 0.05 * Math.sin(9 * an + 0.4 + t * 0.5) + 0.03 * Math.sin(14 * an + 2));
      const x = DP.x + Math.cos(an) * rr * 1.32, y = DP.y + Math.sin(an) * rr * 0.74;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath();
  }
  function clothRect(c) { W5.rr(c, CL.x, CL.y, CL.w, CL.h, 8); }
  function weave(c, x0, y0, w, h, dark, lite) {
    const g = 9;
    for (let j = 0; j * g < h; j++) {
      for (let i = 0; i * g < w; i++) {
        const x = x0 + i * g, y = y0 + j * g;
        if ((i + j) % 2 === 0) {
          c.fillStyle = dark; c.fillRect(x + 1, y + g - 2.4, g - 2, 1.6);
          c.fillStyle = lite; c.fillRect(x + 1, y + 1.2, g - 2, 1.2);
        } else {
          c.fillStyle = dark; c.fillRect(x + g - 2.4, y + 1, 1.6, g - 2);
          c.fillStyle = lite; c.fillRect(x + 1.2, y + 1, 1.2, g - 2);
        }
      }
    }
  }

  function drawCottonCloth(c, u, t) {
    /* 陰影＋布底 */
    c.save();
    c.fillStyle = 'rgba(11,26,21,0.55)'; W5.rr(c, CL.x + 6, CL.y + 8, CL.w, CL.h, 10); c.fill();
    const g = c.createLinearGradient(0, CL.y, 0, CL.y + CL.h);
    g.addColorStop(0, '#fbf9f2'); g.addColorStop(1, '#dcd6c6');
    c.fillStyle = g; clothRect(c); c.fill();
    c.save(); clothRect(c); c.clip();
    weave(c, CL.x, CL.y, CL.w, CL.h, 'rgba(120,110,90,0.28)', 'rgba(255,255,255,0.55)');
    /* 濕痕 */
    const R = wetR(u);
    if (R > 1) {
      const pulse = 0.04 * Math.sin(t * 2.2);
      c.save(); wetPath(c, R, t); c.clip();
      c.fillStyle = 'rgba(58,112,150,' + (0.40 + pulse).toFixed(3) + ')'; c.fillRect(CL.x, CL.y, CL.w, CL.h);
      weave(c, CL.x, CL.y, CL.w, CL.h, 'rgba(18,48,70,0.42)', 'rgba(190,230,255,0.38)');
      /* 濕面反光 */
      const sx = DP.x - 60 + 40 * Math.sin(t * 0.7);
      const gl = c.createLinearGradient(sx - 40, CL.y, sx + 40, CL.y + CL.h);
      gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(0.5, 'rgba(220,245,255,0.16)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = gl; c.fillRect(CL.x, CL.y, CL.w, CL.h);
      c.restore();
      c.strokeStyle = 'rgba(40,86,120,0.7)'; c.lineWidth = 2.6; wetPath(c, R, t); c.stroke();
      c.strokeStyle = 'rgba(150,210,240,0.35)'; c.lineWidth = 1.2; wetPath(c, R * 0.93, t); c.stroke();
      /* 毛細作用：前緣向外的小箭頭（擴散中才出現） */
      const ak = seg(u, 3.1, 3.6) * (1 - seg(u, 8.6, 9.6));
      if (ak > 0.02) {
        for (let k = 0; k < 10; k++) {
          const an = k / 10 * TAU + 0.3;
          const ph = ((t * 0.9 + k * 0.37) % 1);
          const r0 = R * (0.82 + 0.18 * ph);
          const x0 = DP.x + Math.cos(an) * r0 * 1.32, y0 = DP.y + Math.sin(an) * r0 * 0.74;
          const x1 = x0 + Math.cos(an) * 14 * 1.32, y1 = y0 + Math.sin(an) * 14 * 0.74;
          withA(c, ak * Math.sin(ph * Math.PI), () => W5.arrow(c, x0, y0, x1, y1, '#4dd2ff', 2.4, 7));
        }
      }
    }
    c.restore();
    /* 布邊鬚鬚 */
    c.strokeStyle = 'rgba(220,212,192,0.95)'; c.lineWidth = 1.6; c.lineCap = 'round';
    for (let j = 0; j < 15; j++) {
      const y = CL.y + 8 + j * 9;
      const wv = Math.sin(t * 1.4 + j) * 1.2;
      c.beginPath(); c.moveTo(CL.x + 1, y); c.lineTo(CL.x - 7, y + wv + 2); c.stroke();
      c.beginPath(); c.moveTo(CL.x + CL.w - 1, y); c.lineTo(CL.x + CL.w + 7, y - wv + 2); c.stroke();
    }
    c.lineWidth = 2; c.strokeStyle = 'rgba(11,26,21,0.55)'; clothRect(c); c.stroke();
    c.restore();
  }

  function dropShape(c, x, y, r, stretch) {
    c.save(); c.translate(x, y); c.scale(1 / Math.sqrt(stretch), stretch);
    c.beginPath(); c.moveTo(0, -r * 1.5); c.bezierCurveTo(r * 0.5, -r * 0.8, r, -r * 0.2, r, r * 0.15);
    c.arc(0, r * 0.15, r, 0, Math.PI); c.bezierCurveTo(-r, -r * 0.2, -r * 0.5, -r * 0.8, 0, -r * 1.5);
    const g = c.createRadialGradient(-r * 0.3, -r * 0.1, 1, 0, 0, r * 1.4);
    g.addColorStop(0, '#d8f6ff'); g.addColorStop(0.5, '#6fd0f5'); g.addColorStop(1, '#2a8fc0');
    c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(20,70,100,0.9)'; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(-r * 0.35, -r * 0.1, r * 0.2, r * 0.32, -0.3, 0, TAU); c.fill();
    c.restore();
  }

  function drawDrops(c, u, t) {
    /* 滴管：降下 → 擠壓 → 滴兩滴 → 收走 */
    const dy = lerp(-90, 0, ease(seg(u, 0.75, 1.35))) - 120 * ease(seg(u, 6.3, 7.1));
    const da = seg(u, 0.75, 1.1) * (1 - seg(u, 6.6, 7.1));
    const tipY = 234 + dy;
    let sq = 0, fill = 0.62 - 0.14 * seg(u, 1.4, 2.0) - 0.14 * seg(u, 4.85, 5.4);
    DROP.forEach(d => { sq = Math.max(sq, seg(u, d.g0, d.g0 + 0.45) * (1 - seg(u, d.f0, d.f0 + 0.3))); });
    O3.naturalDropper(c, DP.x, tipY, { a: da, sq, fill, liq: 'rgba(90,190,245,0.75)' });

    DROP.forEach((d, n) => {
      const r = 9 * ease(seg(u, d.g0, d.f0));
      if (u < d.f0 && r > 0.5) { withA(c, da, () => dropShape(c, DP.x, tipY + r * 1.3, r, 1 + 0.15 * seg(u, d.f0 - 0.2, d.f0))); return; }
      if (u >= d.f0 && u < d.f1) {
        const p = seg(u, d.f0, d.f1);
        dropShape(c, DP.x, lerp(tipY + 12, DP.y - 10, p * p), 9, 1.25);
        return;
      }
      /* 接觸：圓頂水珠（表面張力）→ 迅速塌平滲入 */
      const ck = seg(u, d.f1, d.f1 + 0.4), sk = seg(u, d.f1 + 0.4, d.f1 + 0.95);
      if (u >= d.f1 && sk < 1) {
        const rx = lerp(11, 16, ease(ck)) + 10 * ease(sk), ry = lerp(10, 7, ease(ck)) * (1 - ease(sk)) + 0.5;
        const wob = Math.sin((u - d.f1) * 28) * 1.4 * (1 - ck);
        c.save(); c.globalAlpha *= 1 - 0.8 * sk;
        c.fillStyle = 'rgba(30,80,110,0.35)'; c.beginPath(); c.ellipse(DP.x + 3, DP.y + 3, rx + 2, Math.max(2, ry * 0.35), 0, 0, TAU); c.fill();
        c.beginPath(); c.ellipse(DP.x, DP.y, rx + wob, ry - wob * 0.5, 0, Math.PI, TAU); c.closePath();
        const g = c.createLinearGradient(0, DP.y - ry, 0, DP.y);
        g.addColorStop(0, '#c8f0ff'); g.addColorStop(1, '#3ea8d8');
        c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(20,70,100,0.85)'; c.lineWidth = 1.3; c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(DP.x - rx * 0.35, DP.y - ry * 0.6, rx * 0.22, Math.max(0.8, ry * 0.18), -0.2, 0, TAU); c.fill();
        c.restore();
        /* 接觸瞬間的漣漪圈 */
        const rp = seg(u, d.f1, d.f1 + 0.6);
        if (rp < 1) {
          c.save(); c.strokeStyle = 'rgba(160,225,255,' + (0.8 * (1 - rp)).toFixed(3) + ')'; c.lineWidth = 2;
          c.beginPath(); c.ellipse(DP.x, DP.y, 14 + 40 * rp, (14 + 40 * rp) * 0.5, 0, 0, TAU); c.stroke(); c.restore();
        }
      }
    });
  }

  function micro2(cc, u, t) {
    const { x: cx, y: cy, r } = LP2;
    const F0 = 3.4, FD = 4.6, xA = cx - r - 30, xB = cx + r + 30;
    const fx = lerp(xA, xB, ease(seg(u, F0, F0 + FD)));
    /* 濕潤區（前緣左側） */
    if (fx > cx - r) {
      const g = cc.createLinearGradient(fx - 70, 0, fx + 10, 0);
      g.addColorStop(0, 'rgba(77,170,230,0.20)'); g.addColorStop(0.85, 'rgba(77,170,230,0.12)'); g.addColorStop(1, 'rgba(77,170,230,0)');
      cc.fillStyle = 'rgba(77,170,230,0.20)'; cc.fillRect(cx - r, cy - r, Math.max(0, fx - 70 - (cx - r)), 2 * r);
      cc.fillStyle = g; cc.fillRect(fx - 70, cy - r, 80, 2 * r);
    }
    const rows = [cy - 56, cy + 56];
    const units = [], sites = [];
    rows.forEach((ry, ri) => {
      const arr = [];
      for (let j = -3; j <= 3; j++) {
        const bx = cx + j * 44 + 2 * Math.sin(t * 1.1 + j + ri), by = ry + 2.2 * Math.sin(t * 1.4 + j * 0.8 + ri * 2);
        arr.push({ x: bx, y: by });
        const odd = Math.abs(j) % 2 === 1;
        const sd = (ri === 0) === odd ? 1 : -1;            /* 奇數位：兩條鏈的 –OH 都朝向鏈間 */
        const O = { x: bx + 6, y: by + sd * 25 }, H = { x: bx + 15, y: by + sd * 32 };
        sites.push({ ri, j, bx, by, sd, O, H, inner: odd });
      }
      units.push(arr);
    });
    const arrive = x => F0 + FD * invEase((x - xA) / (xB - xA));
    /* 鏈：鍵 → 葡萄糖環 → –OH */
    units.forEach(arr => {
      for (let j = 1; j < arr.length; j++) O3.bond(cc, arr[j - 1].x + 14, arr[j - 1].y, arr[j].x - 14, arr[j].y, { col: COL.green, lw: 4.2 });
      arr.forEach(p => O3.hexGlucose(cc, p.x, p.y, 15, '#9ce89e'));
    });
    sites.forEach((st, k) => {
      const wait = 1 - seg(u, arrive(st.O.x), arrive(st.O.x) + 0.3);
      O3.bond(cc, st.bx + 2, st.by + st.sd * 12, st.O.x, st.O.y, { lw: 2.6, col: '#d9e2dd' });
      if (wait > 0.02 && u > 2.2) W5.glow(cc, st.O.x, st.O.y, 15, '#ffe066', 0.35 * wait * (0.6 + 0.4 * Math.sin(t * 4 + k)));
      W5.ball(cc, st.H.x, st.H.y, 4.4, '#f6f3ea');
      W5.ball(cc, st.O.x, st.O.y, 7, '#ff5d4d');
    });
    /* 水分子：鏈間的一顆同時被上下兩個 –OH 拉住；鏈外側的被單一 –OH 拉住 */
    const waters = [];
    sites.forEach(st => {
      if (st.inner) { if (st.ri === 0) waters.push({ x: st.H.x + 2, y: cy, links: sites.filter(q => q.inner && q.j === st.j).map(q => q.H), up: true }); }
      else waters.push({ x: st.H.x + 4, y: st.H.y + st.sd * 15, links: [st.H], up: st.sd < 0 });
    });
    waters.forEach((w, k) => {
      if (Math.hypot(w.x - cx, w.y - cy) > LP2.r - 6) return;
      const ta = arrive(w.x);
      const al = seg(u, ta - 1.1, ta - 0.75);
      if (al <= 0.02) return;
      const S = { x: w.x - 70 - 40 * hash(k * 5.1), y: w.y + (hash(k * 2.9) - 0.5) * 36 };
      const p = ease(seg(u, ta - 0.85, ta));
      const jig = 1.3 * Math.sin(t * 5 + k * 1.9);
      const wx = lerp(S.x, w.x, p) + jig, wy = lerp(S.y, w.y, p) - jig * 0.5;
      const flash = seg(u, ta, ta + 0.1) * (1 - seg(u, ta + 0.1, ta + 0.6));
      w.links.forEach(H => O3.naturalAttract(cc, H.x, H.y, wx, wy + (H.y < wy ? -7 : 7), seg(u, ta - 0.1, ta + 0.35), t, { col: COL.yellow, lw: 2.2 }));
      const ang = (w.links.length > 1 ? 0 : (w.up ? -Math.PI / 2 : Math.PI / 2)) + 0.3 * Math.sin(t * 2 + k);
      O3.naturalWater(cc, wx, wy, 7.5, ang, { a: al, glow: flash > 0.02 ? '#4dd2ff' : null });
    });
    /* 前緣亮線 */
    if (fx > cx - r && fx < cx + r + 20) {
      cc.save(); cc.strokeStyle = 'rgba(140,215,255,0.45)'; cc.lineWidth = 2; cc.setLineDash([6, 6]); cc.lineDashOffset = -t * 20;
      cc.beginPath(); cc.moveTo(fx, cy - r); cc.lineTo(fx, cy + r); cc.stroke(); cc.restore();
    }
  }

  function drawStep2(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 2, 0, 0.4), L('植物纖維（棉、麻）：主要成分是「纖維素」，易吸水又透氣！', 'Plant Fibers (Cotton & Linen): Made of Cellulose — Absorb Water Well!'), COL.green);

    const aM = fin(s, 2, 0.3, 0.5);
    withA(c, aM, () => {
      cottonIcon(c, 104, 160, 1.45, t);
      T(c, 1, L('棉花與亞麻', 'Cotton & flax'), 104, 236, COL.green, 22, 'center', false, 170);
      drawCottonCloth(c, u, t);
    });
    drawDrops(c, u, t);

    /* 放大鏡：瞄準濕痕的右側前緣 */
    const R = wetR(u);
    const fromX = Math.min(CL.x + CL.w - 14, DP.x + Math.max(26, R * 1.2)), fromY = DP.y;
    O3.loupe(c, LP2.x, LP2.y, LP2.r, fin(s, 2, 2.6, 0.6), cc => micro2(cc, u, t), { from: [fromX, fromY], rim: COL.green });

    P(c, fin(s, 2, 3.3, 0.45), L('💧 水迅速被吸入、向外擴散！', '💧 Soaks in & spreads fast!'), 240, 452, COL.teal, 22, 'center', false, 380);
    P(c, fin(s, 2, 3.9, 0.45), L('放大：–OH 把水分子拉進鏈間', 'Zoom: –OH pulls water in'), LP2.x, 398, COL.yellow, 22, 'center', false, 420);
    P(c, fin(s, 2, 7.0, 0.5), L('主要成分：纖維素（單體為葡萄糖）', 'Cellulose (monomer: glucose)'), LP2.x, 450, COL.green, 22, 'center', false, 470);
    O3.caption(c, fin(s, 2, 8.4, 0.5), L('棉T恤夏天穿起來涼爽吸汗，就是因為植物纖維（纖維素）非常容易吸水！', 'Cotton shirts feel cool and absorbent because plant cellulose readily attracts water!'), COL.yellow);
  }

  /* ================================================================
     第 3 步：蠶絲光澤／羊毛捲曲困住空氣（宏觀）＋ 蛋白質鏈組成、捲曲、鏈間吸引（微觀）
     ================================================================ */
  const WF = { x0: 74, x1: 420, ys: [346, 378, 410] };
  const LP3 = { x: 705, y: 272, r: 136 };

  function woolCrimp(u) { return ease(seg(u, 2.6, 4.6)); }
  function woolY(k, x, cr, t) {
    return WF.ys[k] + (2 + 12 * cr) * Math.sin((x - WF.x0) * 0.075 + k * 2.1) + 1.2 * Math.sin(t * 1.5 + x * 0.02 + k);
  }
  function drawWool(c, u, t) {
    const cr = woolCrimp(u);
    /* 保暖光暈 */
    const warm = ease(seg(u, 5.0, 6.0));
    if (warm > 0.02) W5.glow(c, 246, 378, 190, '#ff9a4a', (0.16 + 0.05 * Math.sin(t * 2.4)) * warm);
    for (let k = 0; k < 3; k++) {
      const pts = [];
      for (let x = WF.x0; x <= WF.x1; x += 5) pts.push({ x, y: woolY(k, x, cr, t) });
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      const path = () => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); };
      c.strokeStyle = 'rgba(11,26,21,0.9)'; c.lineWidth = 13; path(); c.stroke();
      c.strokeStyle = WOOL; c.lineWidth = 10; path(); c.stroke();
      c.strokeStyle = 'rgba(255,250,235,0.55)'; c.lineWidth = 2.4;
      c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y - 2.5) : c.moveTo(p.x, p.y - 2.5)); c.stroke();
      /* 鱗片紋（沿纖維的斜 V 形） */
      c.strokeStyle = 'rgba(122,96,58,0.75)'; c.lineWidth = 1.5;
      for (let i = 1; i < pts.length - 1; i += 2) {
        const p = pts[i], q = pts[i + 1], an = Math.atan2(q.y - p.y, q.x - p.x), nx = -Math.sin(an), ny = Math.cos(an);
        const tx = Math.cos(an) * 3, ty = Math.sin(an) * 3;
        c.beginPath(); c.moveTo(p.x + nx * 4.5 - tx, p.y + ny * 4.5 - ty); c.lineTo(p.x + tx, p.y + ty); c.lineTo(p.x - nx * 4.5 - tx, p.y - ny * 4.5 - ty); c.stroke();
      }
      c.restore();
    }
    /* 被困住的空氣泡：從上方飄入 → 卡進纖維縫隙 */
    for (let i = 0; i < 13; i++) {
      const k = i % 2, x = WF.x0 + 22 + i * 25.5;
      const yT = (woolY(k, x, cr, t) + woolY(k + 1, x, cr, t)) / 2;
      const ta = 4.1 + 0.07 * i;
      const p = ease(seg(u, ta, ta + 0.8));
      if (p <= 0.01) continue;
      const y0 = 300 - 20 * hash(i * 3.7);
      const bx = x + 10 * Math.sin(i * 2.3) * (1 - p) + 1.2 * Math.sin(t * 3 + i), by = lerp(y0, yT, p) + 1.2 * Math.cos(t * 2.6 + i);
      const br = 4.2 + 2.6 * hash(i * 1.9);
      c.save(); c.globalAlpha *= Math.min(1, p * 2);
      c.fillStyle = 'rgba(200,236,255,0.28)'; c.strokeStyle = 'rgba(225,246,255,0.9)'; c.lineWidth = 1.5;
      c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.arc(bx - br * 0.35, by - br * 0.35, br * 0.28, 0, TAU); c.fill();
      c.restore();
    }
  }

  function silkPts(t) {
    const top = [], bot = [];
    for (let x = 132; x <= 428; x += 6) {
      const yc = 178 + 16 * Math.sin(x * 0.024 + t * 0.9) + 5 * Math.sin(x * 0.05 - t * 0.6);
      const w = 26 * (0.42 + 0.58 * Math.abs(Math.cos(x * 0.016 + t * 0.45)));
      top.push({ x, y: yc - w / 2 }); bot.push({ x, y: yc + w / 2 });
    }
    return { top, bot };
  }
  function drawSilk(c, u, t) {
    cocoonIcon(c, 94, 184, t, 2.1);
    const { top, bot } = silkPts(t);
    const path = () => {
      c.beginPath(); top.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y));
      for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i].x, bot[i].y); c.closePath();
    };
    /* 蠶絲從繭抽出接到緞帶 */
    c.save(); c.strokeStyle = 'rgba(250,240,245,0.85)'; c.lineWidth = 1.4;
    for (let k = 0; k < 3; k++) {
      c.beginPath(); c.moveTo(118, 178 + k * 3); c.quadraticCurveTo(126, 172 + k * 6 + Math.sin(t * 2 + k) * 3, top[0].x + 2, (top[0].y + bot[0].y) / 2 + (k - 1) * 4); c.stroke();
    }
    const g = c.createLinearGradient(0, 150, 0, 210);
    g.addColorStop(0, '#fbf2f6'); g.addColorStop(0.5, '#ecd3df'); g.addColorStop(1, '#c9a4b6');
    c.fillStyle = g; path(); c.fill();
    c.save(); path(); c.clip();
    /* 翻面暗部 */
    for (let i = 0; i < top.length - 1; i++) {
      const w = bot[i].y - top[i].y;
      if (w < 16) { c.fillStyle = 'rgba(140,90,115,' + ((16 - w) / 16 * 0.35).toFixed(3) + ')'; c.fillRect(top[i].x, 140, 6.5, 90); }
    }
    /* 光澤掃過（第 6.4 秒後更亮） */
    const gs = 0.35 + 0.6 * seg(u, 6.2, 6.8);
    const ph = (((u - 0.8) / 2.4) % 1 + 1) % 1, gx = lerp(90, 480, ph);
    const gg = c.createLinearGradient(gx - 46, 0, gx + 46, 0);
    gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,255,255,' + (0.85 * gs).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gg; c.fillRect(90, 140, 400, 90);
    c.restore();
    c.strokeStyle = 'rgba(120,70,95,0.85)'; c.lineWidth = 1.6; path(); c.stroke();
    c.restore();
    return ph;
  }

  function micro3(cc, u, t, ph) {
    const { x: cx, y: cy } = LP3;
    const coil = woolCrimp(u) * (1 - 0.6 * ease(seg(u, 6.0, 7.0)));
    const rows = [cy - 72, cy, cy + 72], N = 10;
    const helix = (ri, jf) => {
      const dx = lerp(25, 21, coil), x0 = cx - dx * (N - 1) / 2;
      const phi = jf * 1.05 + t * 0.9 + ri * 1.3;
      return {
        x: x0 + jf * dx + coil * 8 * Math.cos(phi),
        y: rows[ri] + coil * 19 * Math.sin(phi) + (1 - coil) * 5 * Math.sin(jf * 0.8 + t * 1.4 + ri),
        d: coil > 0.05 ? Math.cos(phi) : 1
      };
    };
    const chains = rows.map((ry, ri) => {
      const arr = [];
      for (let j = 0; j < N; j++) {
        const H = helix(ri, j);
        const ta = 1.2 + 0.1 * j + 0.07 * ri;
        const an = hash(ri * 31 + j * 7) * TAU, rd = 40 + 80 * hash(ri * 13 + j * 3.3);
        const S = { x: cx + Math.cos(an) * rd + 6 * Math.sin(t * 1.2 + j), y: cy + Math.sin(an) * rd * 0.9 + 6 * Math.cos(t * 1.1 + j) };
        const p = ease(seg(u, ta, ta + 0.6));
        arr.push({ x: lerp(S.x, H.x, p), y: lerp(S.y, H.y, p), d: H.d, ta, p, a: seg(u, 0.9, 1.3) });
      }
      return arr;
    });
    /* 鏈間吸引虛線 */
    let idx = 0;
    for (let ri = 0; ri < 2; ri++) {
      for (let j = (ri ? 1 : 0); j < N; j += 2) {
        const A = chains[ri][j], B = chains[ri + 1][j];
        const k0 = 4.6 + 0.11 * idx++;
        O3.naturalAttract(cc, A.x, A.y + 8, B.x, B.y - 8, seg(u, k0, k0 + 0.4), t, { col: COL.yellow, lw: 2.2 });
      }
    }
    const bead = (p, j, ri, front) => {
      const sc = front ? 1 : 0.82;
      const col = mixHex(AA[(j + ri) % 4], '#0b1a15', front ? 0 : 0.3);
      O3.aminoBead(cc, p.x, p.y, 9.5 * sc, col, { a: p.a });
    };
    chains.forEach((arr, ri) => {
      arr.forEach((p, j) => { if (p.d < 0) bead(p, j, ri, false); });
      for (let j = 1; j < N; j++) {
        const A = arr[j - 1], B = arr[j];
        const k = seg(u, Math.max(A.ta, B.ta) + 0.5, Math.max(A.ta, B.ta) + 0.75);
        if (k <= 0.02) continue;
        if (k >= 1 && A.p >= 1 && B.p >= 1) {
          const sp = [];
          for (let q = 0; q <= 6; q++) sp.push(helix(ri, j - 1 + q / 6));
          O3.polymerChain(cc, sp, WOOL, 3.5);
        } else O3.polymerChain(cc, [A, { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k) }], WOOL, 3.5);
      }
      arr.forEach((p, j) => { if (p.d >= 0) bead(p, j, ri, true); });
    });
    /* 鏈成形瞬間的閃光 */
    chains.forEach((arr, ri) => arr.forEach((p, j) => {
      const fl = seg(u, p.ta + 0.5, p.ta + 0.6) * (1 - seg(u, p.ta + 0.6, p.ta + 1.0));
      if (fl > 0.02) W5.glow(cc, p.x, p.y, 18, '#ffffff', 0.5 * fl);
    }));
    /* 蠶絲階段：光澤同步掃過鏡面 */
    const gs = seg(u, 6.4, 7.0);
    if (gs > 0.02) {
      const gx = lerp(cx - 200, cx + 200, ph);
      const g = cc.createLinearGradient(gx - 50, cy - 100, gx + 50, cy + 100);
      g.addColorStop(0, 'rgba(255,240,250,0)'); g.addColorStop(0.5, 'rgba(255,240,250,' + (0.16 * gs).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,240,250,0)');
      cc.fillStyle = g; cc.fillRect(cx - LP3.r, cy - LP3.r, LP3.r * 2, LP3.r * 2);
    }
  }

  function drawStep3(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 3, 0, 0.4), L('動物纖維（蠶絲、羊毛）：主要成分是「蛋白質」，柔軟又保暖！', 'Animal Fibers (Silk & Wool): Made of Protein — Soft & Warm!'), COL.coral);

    const aP = fin(s, 3, 0.3, 0.5);
    O3.panel(c, 36, 96, 412, 176, { a: aP, col: COL.pink });
    O3.panel(c, 36, 286, 412, 186, { a: aP, col: COL.yellow });
    let ph = 0;
    withA(c, aP, () => {
      c.save(); W5.rr(c, 38, 98, 408, 172, 15); c.clip(); ph = drawSilk(c, u, t); c.restore();
      c.save(); W5.rr(c, 38, 288, 408, 182, 15); c.clip(); drawWool(c, u, t); c.restore();
    });
    T(c, aP, L('蠶絲（Silk）', 'Silk'), 58, 122, COL.pink, 24, 'left', false, 200);
    T(c, aP, L('羊毛（Wool）', 'Wool'), 58, 312, COL.yellow, 24, 'left', false, 200);
    T(c, fin(s, 3, 3.2, 0.4), L('捲曲、有彈性', 'Crimped, springy'), 430, 312, COL.white, 22, 'right', false, 200);
    T(c, fin(s, 3, 6.6, 0.45), L('光滑柔軟、具光澤', 'Smooth, soft & glossy'), 242, 250, COL.white, 22, 'center', false, 380);
    P(c, fin(s, 3, 5.2, 0.45), L('蓬鬆留住空氣 ➔ 保暖！', 'Traps air ➔ keeps warm!'), 242, 448, COL.yellow, 22, 'center', false, 390);

    /* 放大鏡：先看羊毛，6 秒後移到蠶絲 */
    const mv = ease(seg(u, 6.0, 6.9));
    const wx = 404, wy = woolY(1, 404, woolCrimp(u), t);
    const from = [lerp(wx, 424, mv), lerp(wy, 182, mv)];
    O3.loupe(c, LP3.x, LP3.y, LP3.r, fin(s, 3, 0.9, 0.6), cc => micro3(cc, u, t, ph), { from, rim: COL.coral });
    const la = fin(s, 3, 1.0, 0.45);
    P(c, la * (1 - seg(u, 6.0, 6.4)), L('放大：羊毛的蛋白質鏈', 'Zoom: wool protein'), LP3.x, 108, COL.yellow, 22, 'center', false, 360);
    P(c, la * seg(u, 6.4, 6.8), L('蠶絲也是蛋白質鏈', 'Silk: protein too'), LP3.x, 108, COL.pink, 22, 'center', false, 360);
    P(c, fin(s, 3, 7.3, 0.5), L('主要成分：蛋白質（單體為胺基酸）', 'Protein (monomer: amino acid)'), LP3.x, 442, COL.coral, 22, 'center', false, 470);
    O3.caption(c, fin(s, 3, 8.4, 0.5), L('蠶絲和羊毛跟我們的頭髮一樣都是「蛋白質」，燃燒時也會有燒羽毛／頭髮味！', 'Silk & wool are proteins like hair — they burn with a burnt-hair smell!'), COL.yellow);
  }

  /* ================================================================
     第 4 步：鹼性肥皂水對比實驗
     ================================================================ */
  const BK = { botY: 424, w: 200, h: 170, level: 0.74 };
  const LCX = 160, RCX = 624;
  const LL = { x: 368, y: 250, r: 96 }, LR = { x: 830, y: 250, r: 96 };
  const CUTS = [
    { row: 0, b: 2, tc: 3.6 }, { row: 1, b: 5, tc: 4.4 }, { row: 0, b: 6, tc: 5.2 },
    { row: 1, b: 1, tc: 6.0 }, { row: 0, b: 4, tc: 6.8 }, { row: 1, b: 3, tc: 7.6 }
  ];
  const surfY = () => BK.botY - 3 - (BK.h - 6) * BK.level;
  function dmgK(u) { return ease(seg(u, 2.9, 8.2)); }
  function clothY(u) { return lerp(228, 362, ease(seg(u, 0.6, 1.8))); }

  function soapWater(c, cx, t, seed) {
    const x0 = cx - BK.w / 2, ly = surfY();
    c.save();
    W5.rr(c, x0 + 3, BK.botY - BK.h + 2, BK.w - 6, BK.h - 5, 6); c.clip();
    /* 攪動流線 */
    c.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const a0 = t * 1.1 + k * 2.1 + seed;
      c.strokeStyle = 'rgba(235,225,255,0.26)'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(cx, ly + 58 + k * 16, 72 - k * 10, 14, 0, a0, a0 + 1.3); c.stroke();
    }
    /* 泡泡上升 */
    for (let i = 0; i < 11; i++) {
      const p = ((t * 0.32 + hash(i * 3.1 + seed)) % 1);
      const bx = cx - 82 + 164 * hash(i * 7.7 + seed) + 4 * Math.sin(t * 2.5 + i);
      const by = lerp(BK.botY - 10, ly + 4, p);
      const br = 2.2 + 3 * hash(i * 5.3 + seed);
      c.strokeStyle = 'rgba(245,240,255,' + (0.75 * Math.sin(p * Math.PI)).toFixed(3) + ')'; c.lineWidth = 1.3;
      c.beginPath(); c.arc(bx, by, br, 0, TAU); c.stroke();
    }
    c.restore();
    /* 液面泡沫 */
    for (let i = 0; i < 9; i++) {
      const fx = cx - 86 + i * 21.5 + 3 * Math.sin(t * 1.3 + i), fy = ly - 2 + 1.5 * Math.sin(t * 2 + i * 1.7);
      const fr = 3.5 + 2.5 * hash(i * 2.2 + seed);
      c.fillStyle = 'rgba(250,246,255,0.35)'; c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.1;
      c.beginPath(); c.arc(fx, fy, fr, 0, TAU); c.fill(); c.stroke();
    }
  }
  function underwaterTint(c, cx) {
    const x0 = cx - BK.w / 2, ly = surfY();
    c.save(); c.beginPath(); c.rect(x0 + 3, ly, BK.w - 6, BK.botY - ly - 3); c.clip();
    c.fillStyle = 'rgba(182,156,255,0.22)'; c.fillRect(x0, ly, BK.w, BK.botY - ly);
    c.restore();
  }
  function splash(c, cx, u) {
    const sp = seg(u, 1.25, 2.0);
    if (sp <= 0 || sp >= 1) return;
    const ly = surfY();
    c.save(); c.strokeStyle = 'rgba(240,235,255,' + (0.85 * (1 - sp)).toFixed(3) + ')'; c.lineWidth = 2;
    [0, 0.25].forEach(d => { const q = clamp01(sp - d); if (q > 0) { c.beginPath(); c.ellipse(cx, ly, 40 + 50 * q, 5 + 4 * q, 0, 0, TAU); c.stroke(); } });
    c.restore();
  }
  function tweezersIn(c, cx, u) {
    const up = ease(seg(u, 1.9, 2.6));
    const a = seg(u, 0.4, 0.7) * (1 - seg(u, 2.2, 2.6));
    if (a <= 0.02) return;
    const tx = cx + 34 + 50 * up, ty = clothY(u) - 26 - 40 * up;
    O3.tweezers(c, tx, ty, -0.62, 100, lerp(4, 9, seg(u, 1.8, 2.0)), a);
  }

  /* 羊毛布：縮小、皺邊、起毛、發黃 */
  function woolCloth(c, x, y, u, t) {
    const d = dmgK(u);
    const w = lerp(124, 86, d), h = lerp(62, 44, d);
    const rot = Math.sin(t * 1.0) * 0.05 * (1 - d) + 0.12 * d;
    const col = mixHex(WOOL, '#c49a4e', d);
    c.save(); c.translate(x, y); c.rotate(rot);
    const n = 40, pts = [];
    for (let i = 0; i < n; i++) {
      const q = i / n;
      let px, py;
      if (q < 0.25) { px = lerp(-w / 2, w / 2, q / 0.25); py = -h / 2; }
      else if (q < 0.5) { px = w / 2; py = lerp(-h / 2, h / 2, (q - 0.25) / 0.25); }
      else if (q < 0.75) { px = lerp(w / 2, -w / 2, (q - 0.5) / 0.25); py = h / 2; }
      else { px = -w / 2; py = lerp(h / 2, -h / 2, (q - 0.75) / 0.25); }
      const wob = d * 4.5 * Math.sin(i * 2.7 + 1) + d * 2 * Math.sin(i * 5.1);
      const len = Math.hypot(px, py) || 1;
      pts.push({ x: px + px / len * wob, y: py + py / len * wob });
    }
    const path = () => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); };
    /* 起毛：邊緣冒出亂翹的纖維 */
    c.strokeStyle = mixHex(WOOL, '#b38a44', d); c.lineWidth = 1.5; c.lineCap = 'round';
    for (let i = 0; i < 34; i++) {
      const p = pts[(i * 7) % n], len = Math.hypot(p.x, p.y) || 1;
      const fl = d * (6 + 9 * hash(i * 3.3)), cu = Math.sin(t * 2 + i) * 2 * d;
      if (fl < 0.6) continue;
      c.beginPath(); c.moveTo(p.x, p.y);
      c.quadraticCurveTo(p.x + p.x / len * fl * 0.6 + cu, p.y + p.y / len * fl * 0.6 - cu, p.x + p.x / len * fl + cu * 1.5, p.y + p.y / len * fl);
      c.stroke();
    }
    const g = c.createLinearGradient(0, -h / 2, 0, h / 2);
    g.addColorStop(0, mixHex(col, '#ffffff', 0.25)); g.addColorStop(1, mixHex(col, '#6b5434', 0.25));
    c.fillStyle = g; path(); c.fill();
    c.save(); path(); c.clip();
    c.strokeStyle = 'rgba(90,66,36,' + (0.28 + 0.2 * d).toFixed(3) + ')'; c.lineWidth = 1.3;
    for (let x = -w / 2 + 6; x < w / 2; x += 8) {
      c.beginPath();
      for (let y = -h / 2; y <= h / 2; y += 4) { const xx = x + d * 2.2 * Math.sin(y * 0.4 + x); y === -h / 2 ? c.moveTo(xx, y) : c.lineTo(xx, y); }
      c.stroke();
    }
    for (let y = -h / 2 + 6; y < h / 2; y += 8) {
      c.beginPath();
      for (let x = -w / 2; x <= w / 2; x += 4) { const yy = y + d * 2.2 * Math.sin(x * 0.35 + y); x === -w / 2 ? c.moveTo(x, yy) : c.lineTo(x, yy); }
      c.stroke();
    }
    /* 縮皺紋 */
    if (d > 0.1) {
      c.strokeStyle = 'rgba(80,58,30,' + (0.5 * d).toFixed(3) + ')'; c.lineWidth = 1.8;
      for (let k = 0; k < 5; k++) {
        const x0 = -w / 2 + w * (0.15 + 0.17 * k), y0 = -h / 2 + h * (0.2 + 0.5 * hash(k * 4.1));
        c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + 6, y0 + 8, x0 + 2, y0 + 16 * d); c.stroke();
      }
    }
    c.restore();
    c.lineWidth = 2; c.strokeStyle = 'rgba(11,26,21,0.6)'; path(); c.stroke();
    c.restore();
  }

  /* 碎屑：每一次切斷對應一片碎屑脫落漂出 */
  function woolDebris(c, x, y, u, t) {
    const tds = CUTS.map(k => k.tc).concat([6.4, 7.2, 8.0, 8.6]);
    const ly = surfY();
    tds.forEach((td, i) => {
      if (u < td) return;
      const q = 1 - Math.exp(-(u - td) / 1.6);
      const an = hash(i * 9.1) * TAU;
      const sx = x + Math.cos(an) * 46, sy = y + Math.sin(an) * 24;
      const px = sx + (hash(i * 3.7) - 0.5) * 110 * q + 4 * Math.sin(t * 1.4 + i);
      const py = Math.max(ly + 10, sy - 70 * q * hash(i * 5.5) + 26 * q * (1 - hash(i * 5.5)) + 3 * Math.cos(t * 1.7 + i));
      const rot = (u - td) * 0.8 + i;
      c.save(); c.globalAlpha *= seg(u, td, td + 0.2) * 0.95;
      c.translate(px, py); c.rotate(rot);
      c.strokeStyle = 'rgba(11,26,21,0.7)'; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(0, -4, 6, 1); c.stroke();
      c.strokeStyle = mixHex(WOOL, '#c49a4e', 0.6); c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(0, -4, 6, 1); c.stroke();
      c.restore();
      if (u - td < 0.4) W5.glow(c, sx, sy, 14, '#ffe066', 0.6 * (1 - (u - td) / 0.4));
    });
  }

  function ionAppear(u) { return seg(u, 2.6, 3.0); }

  function microCell(cc, u, t) {
    const { x: cx, y: cy } = LL;
    const rows = [cy - 30, cy + 30];
    rows.forEach((ry, ri) => {
      const pts = [];
      for (let j = -4; j <= 4; j++) pts.push({ x: cx + j * 30 + ri * 15 + 1.5 * Math.sin(t * 1.3 + j), y: ry + 1.6 * Math.sin(t * 1.6 + j + ri) });
      for (let j = 1; j < pts.length; j++) O3.bond(cc, pts[j - 1].x + 10, pts[j - 1].y, pts[j].x - 10, pts[j].y, { col: COL.green, lw: 3.6 });
      pts.forEach(p => O3.hexGlucose(cc, p.x, p.y, 11.5, '#9ce89e', { ringO: false, lw: 2 }));
    });
    /* OH⁻ 撞向纖維素鏈又彈開（綠色護盾閃光） */
    const ia = ionAppear(u);
    for (let i = 0; i < 5; i++) {
      const ph = ((t * 0.42 + hash(i * 4.4)) % 1);
      const side = i % 2 ? 1 : -1;
      const ax = cx - 60 + i * 30 + 8 * Math.sin(t * 0.6 + i);
      const hitY = cy + side * 46;
      const dd = Math.abs(ph * 2 - 1);
      const ix = ax + (ph - 0.5) * 30, iy = hitY + side * 34 * dd;
      O3.naturalHydroxide(cc, ix, iy, 7, side < 0 ? -Math.PI / 2 : Math.PI / 2, { a: ia });
      const hit = Math.exp(-Math.pow((ph - 0.5) / 0.06, 2)) * ia;
      if (hit > 0.05) {
        cc.save(); cc.strokeStyle = 'rgba(51,204,153,' + (0.9 * hit).toFixed(3) + ')'; cc.lineWidth = 2.4;
        cc.beginPath(); cc.arc(ix, hitY - side * 4, 10 + 6 * (1 - hit), side < 0 ? 0.2 : Math.PI + 0.2, side < 0 ? Math.PI - 0.2 : TAU - 0.2); cc.stroke();
        cc.restore();
      }
    }
  }

  function microProt(cc, u, t) {
    const { x: cx, y: cy } = LR;
    const rows = [cy - 30, cy + 30], N = 9;
    const chains = rows.map((ry, ri) => {
      const arr = [];
      for (let j = 0; j < N; j++) {
        let ox = 0, oy = 0;
        CUTS.forEach(k => {
          if (k.row !== ri) return;
          const p = ease(seg(u, k.tc, k.tc + 1.3));
          if (p <= 0) return;
          const sgn = j <= k.b ? -1 : 1;
          ox += sgn * 7 * p;
          oy += sgn * (hash(ri * 7 + k.b) - 0.5) * 22 * p;
        });
        const dmgJit = 1.2 * dmgK(u);
        arr.push({
          x: cx - 88 + j * 22 + ox + dmgJit * Math.sin(t * 3 + j),
          y: ry + 6 * Math.sin(j * 1.25 + ri * 1.2) + 1.5 * Math.sin(t * 1.3 + j) + oy + dmgJit * Math.cos(t * 2.7 + j)
        });
      }
      return arr;
    });
    /* 鍵（被切斷前會先變紅閃爍） */
    chains.forEach((arr, ri) => {
      for (let j = 1; j < N; j++) {
        const cut = CUTS.find(k => k.row === ri && k.b === j - 1);
        if (cut && u >= cut.tc) continue;
        const warn = cut ? seg(u, cut.tc - 0.45, cut.tc) : 0;
        O3.polymerChain(cc, [arr[j - 1], arr[j]], mixHex(WOOL, '#ff4d4d', warn * (0.6 + 0.4 * Math.sin(t * 30))), 3.5);
      }
      arr.forEach((p, j) => O3.aminoBead(cc, p.x, p.y, 9.5, mixHex(AA[(j + ri) % 4], '#c49a4e', 0.25 * dmgK(u))));
    });
    /* OH⁻：飄向鍵 → 切斷 → 黏在斷口 */
    const ia = ionAppear(u);
    CUTS.forEach((k, i) => {
      const A = chains[k.row][k.b], B = chains[k.row][k.b + 1];
      const M = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 + (k.row ? 9 : -9) };
      const an = -Math.PI / 2 + (k.row ? Math.PI : 0) + (hash(i * 6.1) - 0.5) * 1.6;
      const S = { x: cx + Math.cos(an) * 112, y: cy + Math.sin(an) * 112 };
      let x, y;
      if (u < k.tc) {
        const p = ease(seg(u, k.tc - 1.15, k.tc));
        x = lerp(S.x, M.x, p) + 5 * Math.sin(t * 2 + i) * (1 - p); y = lerp(S.y, M.y, p);
      } else { x = A.x + 9; y = A.y + (k.row ? 13 : -13); }
      O3.naturalHydroxide(cc, x, y, 7, k.row ? Math.PI / 2 : -Math.PI / 2, { a: ia * seg(u, k.tc - 1.3, k.tc - 1.0) });
      const fl = seg(u, k.tc, k.tc + 0.08) * (1 - seg(u, k.tc + 0.08, k.tc + 0.55));
      if (fl > 0.02) {
        W5.glow(cc, M.x, M.y, 26, '#ffe066', 0.85 * fl);
        cc.save(); cc.strokeStyle = 'rgba(255,224,102,' + fl.toFixed(3) + ')'; cc.lineWidth = 2; cc.lineCap = 'round';
        for (let q = 0; q < 6; q++) {
          const a2 = q / 6 * TAU, r0 = 6 + 10 * (1 - fl);
          cc.beginPath(); cc.moveTo(M.x + Math.cos(a2) * r0, M.y + Math.sin(a2) * r0); cc.lineTo(M.x + Math.cos(a2) * (r0 + 7), M.y + Math.sin(a2) * (r0 + 7)); cc.stroke();
        }
        cc.restore();
      }
    });
    /* 背景游離 OH⁻（持續動態） */
    for (let i = 0; i < 3; i++) {
      const x = cx - 60 + 120 * hash(i * 8.8) + 24 * Math.sin(t * 0.7 + i * 2), y = cy + (i % 2 ? 72 : -72) + 8 * Math.cos(t * 0.9 + i);
      O3.naturalHydroxide(cc, x, y, 6, t * 0.8 + i, { a: ia * 0.8 });
    }
  }

  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 4, 0, 0.4), L('洗衣必考陷阱：動物纖維（蛋白質）不耐鹼，不可用鹼性肥皂洗！', 'Laundry Exam Alert: Animal Protein Fibers Are Damaged by Alkali!'), COL.coral);

    const aL = fin(s, 4, 0.2, 0.45), aR = fin(s, 4, 0.35, 0.45);
    O3.panel(c, 24, 94, 448, 378, { a: aL, col: COL.green });
    O3.panel(c, 488, 94, 448, 378, { a: aR, col: COL.coral });
    P(c, aL, L('植物纖維（棉）＋鹼性肥皂水', 'Cotton + alkaline soap'), 232, 124, COL.green, 22, 'center', false, 380);
    P(c, aR, L('動物纖維（羊毛）＋鹼性肥皂水', 'Wool + alkaline soap'), 696, 124, COL.coral, 22, 'center', false, 380);

    const cy = clothY(u), under = cy + 30 > surfY();
    [[LCX, aL, 0], [RCX, aR, 5]].forEach(([cx, a, sd]) => withA(c, a, () => {
      O3.beaker(c, cx, BK.botY, BK.w, BK.h, { level: BK.level, liq: SOAP, wob: 2.2, phase: t * 3 + sd, meniscus: 'rgba(240,232,255,0.8)' });
      soapWater(c, cx, t, sd);
    }));
    /* 布料：鑷子夾入 */
    withA(c, aL, () => {
      const sw = Math.sin(t * 1.1) * 0.05, bob = u > 1.8 ? 3 * Math.sin(t * 1.3) : 0;
      O3.swatch(c, LCX, cy + bob, 124, 62, COTTON, { rot: sw * seg(u, 1.8, 2.4) });
      if (under) underwaterTint(c, LCX);
      splash(c, LCX, u);
      tweezersIn(c, LCX, u);
    });
    withA(c, aR, () => {
      const bob = u > 1.8 ? 3 * Math.sin(t * 1.3 + 1) * (1 - dmgK(u)) : 0;
      woolCloth(c, RCX, cy + bob, u, t);
      woolDebris(c, RCX, cy, u, t);
      if (under) underwaterTint(c, RCX);
      splash(c, RCX, u);
      tweezersIn(c, RCX, u);
    });

    /* 兩個小放大鏡 */
    const lk = fin(s, 4, 2.2, 0.55);
    O3.loupe(c, LL.x, LL.y, LL.r, lk, cc => microCell(cc, u, t), { from: [LCX + 50, cy], rim: COL.green, handleAng: 0.9 });
    O3.loupe(c, LR.x, LR.y, LR.r, lk, cc => microProt(cc, u, t), { from: [RCX + 40, cy], rim: COL.coral, handleAng: 2.3 });
    P(c, lk, L('纖維素鏈：完好', 'Cellulose: intact'), LL.x, 382, COL.green, 22, 'center', false, 200);
    P(c, lk * (1 - seg(u, 3.5, 3.8)), L('放大：蛋白質鏈', 'Zoom: protein'), LR.x - 8, 382, COL.coral, 22, 'center', false, 200);
    P(c, seg(u, 3.6, 3.9), L('鹼切斷蛋白質鏈', 'Alkali cuts it'), LR.x - 8, 382, COL.coral, 22, 'center', false, 200);

    /* 結果 */
    T(c, fin(s, 4, 3.4, 0.45), L('纖維素較耐弱鹼 ➔ 布料完好無損', 'Cellulose resists mild alkali ➔ intact'), 248, 448, COL.green, 22, 'center', false, 420);
    O3.okBadge(c, 444, 124, 17, true, seg(u, 3.4, 3.9));
    O3.stamp(c, L('✕ 蛋白質不耐鹼・變硬受損！', '✕ Protein damaged by alkali!'), 712, 446, COL.coral, seg(u, 7.9, 8.4), 1, 22, 430);
    O3.okBadge(c, 908, 124, 17, false, seg(u, 7.9, 8.3));
    O3.caption(c, fin(s, 4, 8.6, 0.5), L('羊毛毛衣與蠶絲衣物含有蛋白質「不耐鹼」，清洗時應改用中性洗劑！', 'Wool & silk are proteins harmed by alkali — use neutral detergent!'), COL.yellow);
  }

  W5.register('natural', {
    canvas: 'cvs-natural',
    steps: [11, 11, 11, 11],
    draw(c, s) {
      O3.backdrop(c);
      if (s.n === 1) drawStep1(c, s);
      else if (s.n === 2) drawStep2(c, s);
      else if (s.n === 3) drawStep3(c, s);
      else drawStep4(c, s);
    }
  });
})();
