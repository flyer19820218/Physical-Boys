/* ==================================================================
   organics_4_carbs_1202_v1.js ｜ 補充：醣類家族——單醣、雙醣、多醣（cvs-carbs，960×540）
   四步：
     1 單醣 C₆H₁₂O₆：葡萄糖（六角環）、果糖（五角環）、半乳糖三個球棒模型並排擺動 → 三個模型同步數原子
       （C 0→6、H 0→12、O 0→6）→ 三個 C₆H₁₂O₆ 之間出現「＝」→ 積木比喻：三個分子同時拆成「完全相同的一堆零件」
       （6C、12H、6O 排成同樣的零件堆）→ 再組回三種不同形狀 → 「同分異構物：分子式相同、結構不同」印章
     2 雙醣 C₁₂H₂₂O₁₁：三列依序演出——兩個單醣靠近，左邊的 –OH 與右邊 –OH 上的 H 合成 H₂O 飛走，
       剩下的 O 搭成橋 → 麥芽糖（葡萄糖＋葡萄糖）、蔗糖（葡萄糖＋果糖）、乳糖（葡萄糖＋半乳糖）；
       右側原子計數：C₆H₁₂O₆ ＋ C₆H₁₂O₆ － H₂O ＝ C₁₂H₂₂O₁₁（H 24→22、O 12→11 跳動）→ 三者互為同分異構物
     3 多醣 (C₆H₁₀O₅)ₙ：上方長鏈一顆顆接上葡萄糖（每接一顆放出 H₂O），鏡頭跟著鏈尾平移、n 計數器上升；
       下方三格依序長出：澱粉（盤繞螺旋＋分支）、纖維素（筆直長鏈並排成束、鏈間虛線收緊）、肝糖（高度分支、緩慢旋轉）
     4 醣類總整理：單醣 → 雙醣 → 多醣三階樓梯依序升起，分子式與三個例子逐層亮起；階間箭頭「2 個結合（脫掉 1 個水）」
       「許多個」；底部補充一行（蛋白質由 20 種胺基酸組成；脂肪又叫三酸甘油酯——兩句皆為本頁其他子頁既有文字）
   示意說明：
     ・第 1 步球棒模型為平面示意（葡萄糖、半乳糖取六角環，果糖取五角環），原子大小、鍵長、鍵角不按比例；
       葡萄糖畫法與 nutri 第 2 步相同；半乳糖只把一個 –OH 畫成朝另一方向，以示「結構不同」。
     ・第 2～4 步單醣改用簡化環形圖示：葡萄糖＝黃色六角、半乳糖＝綠色六角、果糖＝粉紅五角（顏色只用來區分種類）；
       環上紅點＝環內的 O。雙醣接合位置、橋氧位置為示意。
     ・第 3 步澱粉螺旋、纖維素並排根數、肝糖分支數與 n 的數值皆為示意；鏈間虛線只表示「鏈與鏈彼此吸引、緊密成束」。
   draw 為時間純函式（只看 s.n / s.u / s.t），粒子一律用 W5.hash＋解析式；不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O4 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = O4.L, T = O4.T, P = O4.P, fin = O4.fin, withA = O4.withA, mixHex = O4.mixHex;

  const C_GLU = COL.yellow, C_FRU = COL.pink, C_GAL = COL.green;
  const C_DI = COL.coral, C_POLY = COL.teal;
  const WATER_LBL = '#8fd8ff';

  /* ── 小工具 ── */
  const back = k => { k = clamp01(k); const s = 1.70158; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
  const bump = (u, a, b, c2, d) => seg(u, a, b) * (1 - seg(u, c2, d));
  const qb = (p0, p1, p2, k) => { const m = 1 - k; return { x: m * m * p0.x + 2 * m * k * p1.x + k * k * p2.x, y: m * m * p0.y + 2 * m * k * p1.y + k * k * p2.y }; };
  const frac = v => v - Math.floor(v);
  const d2r = Math.PI / 180;
  const pol = (p, deg, len) => ({ x: p.x + Math.cos(deg * d2r) * len, y: p.y + Math.sin(deg * d2r) * len });

  /* 扣合火花 */
  function spark(c, x, y, k, col) {
    if (k <= 0.01 || k >= 0.99) return;
    const a = 1 - k;
    c.save();
    W5.glow(c, x, y, 12 + 22 * k, col || COL.yellow, 0.75 * a);
    c.lineCap = 'round'; c.lineWidth = 2.4;
    c.strokeStyle = 'rgba(255,246,200,' + (0.95 * a).toFixed(3) + ')';
    for (let i = 0; i < 8; i++) {
      const an = i / 8 * TAU + 0.3, r0 = 5 + 12 * k, r1 = 10 + 22 * ease(k);
      c.beginPath(); c.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); c.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); c.stroke();
    }
    c.restore();
  }

  /* 擴散光環 */
  function ping(c, x, y, r, k, col) {
    if (k <= 0.01 || k >= 0.99) return;
    c.save();
    c.globalAlpha *= (1 - k);
    c.strokeStyle = col; c.lineWidth = 2.6;
    c.beginPath(); c.arc(x, y, r + 14 * ease(k), 0, TAU); c.stroke();
    c.restore();
  }

  /* 元素色塊（同 nutri） */
  function chip(c, x, y, el, a, o) {
    o = o || {};
    if (a <= 0.02) return;
    const E = O4.EL[el], s = o.s || 34, sc = o.sc == null ? 1 : o.sc;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.translate(x, y); c.scale(sc, sc);
    if (o.glow) W5.glow(c, 0, 0, s * 1.35, o.glow, 0.5);
    const g = c.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
    g.addColorStop(0, mixHex(E.col, '#ffffff', 0.35)); g.addColorStop(0.55, E.col); g.addColorStop(1, mixHex(E.col, '#0b1a15', 0.35));
    c.fillStyle = g; W5.rr(c, -s / 2, -s / 2, s, s, 8); c.fill();
    c.lineWidth = 2.2; c.strokeStyle = E.rim; c.stroke();
    c.restore();
    T(c, a, el, x, y + 1, E.txt === '#ffffff' ? '#ffffff' : O4.INK, 22, 'center', true);
  }

  /* 果糖五角環圖示（與 O4.hexGlucose 同畫風；頂點紅點＝環內 O） */
  function pentFru(c, x, y, r, col, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const fill = col || C_FRU;
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (o.glow) W5.glow(c, x, y, r * 2.1, fill, 0.42);
    c.beginPath();
    for (let i = 0; i < 5; i++) {
      const an = -Math.PI / 2 + i * TAU / 5;
      const px = x + Math.cos(an) * r, py = y + 2 + Math.sin(an) * r * 0.92;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath();
    const g = c.createLinearGradient(x - r, y - r, x + r, y + r);
    g.addColorStop(0, W5.mix(fill, '#ffffff', 0.35));
    g.addColorStop(0.55, fill);
    g.addColorStop(1, W5.mix(fill, '#0b1a15', 0.42));
    c.fillStyle = g; c.fill();
    c.lineWidth = o.lw || 2.4; c.strokeStyle = O4.INK; c.stroke();
    if (r >= 13) {
      c.fillStyle = '#ff5d4d';
      c.beginPath(); c.arc(x, y + 2 - r * 0.92, Math.max(3, r * 0.2), 0, TAU); c.fill();
    }
    c.restore();
  }

  /* 單醣圖示：kind = 'glu' | 'fru' | 'gal' */
  function monoIcon(c, kind, x, y, r, o) {
    o = o || {};
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot);
    if (kind === 'fru') pentFru(c, 0, 0, r, C_FRU, o);
    else O4.hexGlucose(c, 0, 0, r, kind === 'gal' ? C_GAL : C_GLU, o);
    c.restore();
  }
  const MONO_COL = { glu: C_GLU, fru: C_FRU, gal: C_GAL };
  const MONO_NAME = { glu: () => L('葡萄糖', 'Glucose'), fru: () => L('果糖', 'Fructose'), gal: () => L('半乳糖', 'Galactose') };

  /* 彎曲箭頭（二次貝茲，k＝畫出比例） */
  function curveArrow(c, p0, p1, p2, col, k, a) {
    if (k <= 0.01 || a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.lineCap = 'round'; c.lineJoin = 'round';
    const n = Math.max(2, Math.round(30 * k));
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push(qb(p0, p1, p2, (i / n) * k));
    c.strokeStyle = O4.INK; c.lineWidth = 8;
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke();
    c.strokeStyle = col; c.lineWidth = 4.5;
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke();
    const e = pts[pts.length - 1], b = pts[Math.max(0, pts.length - 3)];
    if (k > 0.25) W5.arrow(c, b.x, b.y, e.x + (e.x - b.x) * 0.01, e.y + (e.y - b.y) * 0.01, col, 4.5, 16);
    c.restore();
  }

  /* 脫水接合釋出的水分子 */
  function waterPuff(c, x, y, u, ta, r, lbl, rise) {
    const k = seg(u, ta, ta + 1.1);
    if (k <= 0 || k >= 1) return;
    const a = Math.min(1, k * 7) * (1 - ease(seg(k, 0.55, 1)));
    const wx = x + 14 * k + 3 * Math.sin(k * 9), wy = y - 4 - (rise == null ? 34 : rise) * ease(k);
    O4.water(c, wx, wy, r, -Math.PI / 2 + 0.7 * Math.sin(k * 7), { a, glow: k < 0.3 ? '#4dd2ff' : null });
    if (lbl) T(c, a, 'H₂O', wx + r + 10, wy - 4, WATER_LBL, 22, 'left');
  }

  /* ================================================================
     單醣球棒模型（平面示意）：葡萄糖／半乳糖（六角環）、果糖（五角環）
     ================================================================ */
  function mkMol() {
    const A = [], B = [];
    return { A, B, at(el, x, y) { A.push({ el, x, y }); return A.length - 1; }, bd(i, j) { B.push([i, j]); } };
  }
  function finishMol(m, ring, diff) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    m.A.forEach(a => { x0 = Math.min(x0, a.x); x1 = Math.max(x1, a.x); y0 = Math.min(y0, a.y); y1 = Math.max(y1, a.y); });
    const order = { C: [], H: [], O: [] };
    m.A.forEach((a, i) => order[a.el].push(i));
    Object.keys(order).forEach(k => order[k].sort((i, j) => Math.atan2(m.A[i].y + 20, m.A[i].x) - Math.atan2(m.A[j].y + 20, m.A[j].x)));
    const idx = m.A.map((a, i) => order[a.el].indexOf(i));
    return { A: m.A, B: m.B, ring, diff, order, idx, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0 + 36, h: y1 - y0 + 36 };
  }
  /* 葡萄糖（與 nutri 第 2 步同一套座標）；gal=true 時第 4 號碳上的 –OH 改朝另一方向＝半乳糖 */
  function buildPyranose(gal) {
    const m = mkMol(), R = 70;
    const ringC = [0, 60, 120, 180, 240].map(dg => m.at('C', Math.cos(dg * d2r) * R, Math.sin(dg * d2r) * R));
    const o5 = m.at('O', Math.cos(-60 * d2r) * R, Math.sin(-60 * d2r) * R);
    for (let i = 0; i < 5; i++) m.bd(ringC[i], i < 4 ? ringC[i + 1] : o5);
    m.bd(o5, ringC[0]);
    const sub = [[32, -32, 0], [92, 28, 42], [88, 152, 138], gal ? [202, 140, 168] : [148, 212, 180]];
    let diff = -1, diffH = -1;
    sub.forEach((sd, i) => {
      const p = m.A[ringC[i]];
      const oP = pol(p, sd[0], 50), hP = pol(p, sd[1], 42);
      const oi = m.at('O', oP.x, oP.y), hi = m.at('H', hP.x, hP.y);
      const ohP = pol(oP, sd[2], 30), ohi = m.at('H', ohP.x, ohP.y);
      m.bd(ringC[i], oi); m.bd(ringC[i], hi); m.bd(oi, ohi);
      if (i === 3) { diff = oi; diffH = ohi; }
    });
    const p5 = m.A[ringC[4]];
    const h5 = pol(p5, 278, 42), c6 = pol(p5, 208, 52);
    const h5i = m.at('H', h5.x, h5.y), c6i = m.at('C', c6.x, c6.y);
    m.bd(ringC[4], h5i); m.bd(ringC[4], c6i);
    const ha = pol(c6, 262, 40), hb = pol(c6, 150, 40), o6 = pol(c6, 206, 48), o6h = pol(o6, 250, 30);
    const hai = m.at('H', ha.x, ha.y), hbi = m.at('H', hb.x, hb.y), o6i = m.at('O', o6.x, o6.y), o6hi = m.at('H', o6h.x, o6h.y);
    m.bd(c6i, hai); m.bd(c6i, hbi); m.bd(c6i, o6i); m.bd(o6i, o6hi);
    return finishMol(m, ringC.concat([o5]), gal ? [diff, diffH] : null);
  }
  /* 果糖（五角環：環內 1 個 O＋4 個 C，另兩個 C 為 –CH₂OH） */
  function buildFuranose() {
    const m = mkMol(), R = 58;
    const deg = [-90, -18, 54, 126, 198];
    const ri = deg.map((dg, i) => m.at(i ? 'C' : 'O', Math.cos(dg * d2r) * R, Math.sin(dg * d2r) * R));
    for (let i = 0; i < 5; i++) m.bd(ri[i], ri[(i + 1) % 5]);
    const [, c2, c3, c4, c5] = ri;
    const P2 = m.A[c2], P3 = m.A[c3], P4 = m.A[c4], P5 = m.A[c5];
    const add = (el, p) => m.at(el, p.x, p.y);
    /* C2：–CH₂OH（C1）與 –OH */
    const C1 = pol(P2, -45, 52), c1 = add('C', C1); m.bd(c2, c1);
    const h1a = add('H', pol(C1, -120, 40)), h1b = add('H', pol(C1, 20, 40)); m.bd(c1, h1a); m.bd(c1, h1b);
    const O1 = pol(C1, -60, 48), o1 = add('O', O1), o1h = add('H', pol(O1, -100, 30)); m.bd(c1, o1); m.bd(o1, o1h);
    const O2 = pol(P2, 30, 50), o2 = add('O', O2), o2h = add('H', pol(O2, 0, 30)); m.bd(c2, o2); m.bd(o2, o2h);
    /* C3、C4：–OH 與 –H */
    const O3 = pol(P3, 75, 50), o3 = add('O', O3), o3h = add('H', pol(O3, 30, 30)), h3 = add('H', pol(P3, 10, 42));
    m.bd(c3, o3); m.bd(o3, o3h); m.bd(c3, h3);
    const O4p = pol(P4, 105, 50), o4 = add('O', O4p), o4h = add('H', pol(O4p, 150, 30)), h4 = add('H', pol(P4, 170, 42));
    m.bd(c4, o4); m.bd(o4, o4h); m.bd(c4, h4);
    /* C5：–H 與 –CH₂OH（C6） */
    const h5 = add('H', pol(P5, 160, 42)); m.bd(c5, h5);
    const C6 = pol(P5, 225, 52), c6 = add('C', C6); m.bd(c5, c6);
    const h6a = add('H', pol(C6, 300, 40)), h6b = add('H', pol(C6, 160, 40)); m.bd(c6, h6a); m.bd(c6, h6b);
    const O6 = pol(C6, 240, 48), o6 = add('O', O6), o6h = add('H', pol(O6, 280, 30)); m.bd(c6, o6); m.bd(o6, o6h);
    return finishMol(m, ri, null);
  }
  const GLU = buildPyranose(false), FRU = buildFuranose(), GAL = buildPyranose(true);

  /* ================================================================
     第 1 步：單醣 C₆H₁₂O₆——三種模型、數原子、積木比喻
     ================================================================ */
  const PAN1 = [
    { M: GLU, x: 28, col: C_GLU, kind: 'glu', ring: () => L('六角環', '6-membered ring'), ta: 0.3 },
    { M: FRU, x: 338, col: C_FRU, kind: 'fru', ring: () => L('五角環', '5-membered ring'), ta: 0.5 },
    { M: GAL, x: 648, col: C_GAL, kind: 'gal', ring: () => L('六角環', '6-membered ring'), ta: 0.7 }
  ];
  const PW1 = 284, MOL_CY = 252;
  const CNT = { C: { t0: 1.2, dt: 0.17 }, H: { t0: 2.3, dt: 0.1 }, O: { t0: 3.6, dt: 0.15 } };
  const cntTime = (el, k) => CNT[el].t0 + k * CNT[el].dt;
  const countOf = (el, u) => { let n = 0; for (let k = 0; k < 12; k++) if ((el === 'H' || k < 6) && u >= cntTime(el, k)) n++; return n; };
  const ATOM_R1 = { C: 18, O: 16, H: 11 };
  const NEED = { C: 6, H: 12, O: 6 };
  /* 零件堆：同一元素依數數順序排成一列（三個分子的零件堆完全相同） */
  function pilePos(el, k, cx) {
    if (el === 'C') return { x: cx + (k - 2.5) * 36, y: 188 };
    if (el === 'H') return { x: cx + ((k % 6) - 2.5) * 36, y: k < 6 ? 230 : 262 };
    return { x: cx + (k - 2.5) * 36, y: 304 };
  }

  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 1, 0, 0.4), L('單醣：葡萄糖、果糖、半乳糖，分子式都是 C₆H₁₂O₆', 'Monosaccharides: glucose, fructose, galactose — all C₆H₁₂O₆'), C_GLU);

    const bondA = 1 - ease(seg(u, 5.2, 5.5)) + ease(seg(u, 7.9, 8.25));
    const partsA = bump(u, 5.8, 6.1, 7.2, 7.5);

    PAN1.forEach((pn, j) => {
      const M = pn.M, pcx = pn.x + PW1 / 2;
      const aP = fin(s, 1, 0.1 + j * 0.15, 0.45);
      O4.panel(c, pn.x, 88, PW1, 328, { a: aP, col: pn.col });
      P(c, aP, MONO_NAME[pn.kind](), pcx, 114, pn.col, 22, 'center', false, 260);

      /* 環型標籤 ↔ 零件標籤 ↔（半乳糖）–OH 方向不同 */
      const diffA = j === 2 ? seg(u, 8.1, 8.4) : 0;
      T(c, aP * bump(u, 0.9, 1.2, 5.3, 5.6) + aP * seg(u, 7.6, 7.9) * (1 - diffA), pn.ring(), pcx, 150, COL.white, 22, 'center');
      T(c, aP * diffA, L('一個 –OH 方向不同', 'one –OH flipped'), pcx, 150, COL.yellow, 22, 'center');
      T(c, aP * partsA, L('6C ＋ 12H ＋ 6O', '6C + 12H + 6O'), pcx, 150, COL.yellow, 22, 'center', false);

      /* 分子 */
      const pop = back(seg(u, pn.ta, pn.ta + 0.6));
      if (pop <= 0.01) return;
      const sc = Math.min(260 / M.w, 172 / M.h) * lerp(0.6, 1, pop);
      const rot = 0.08 * Math.sin(t * 0.8 + j * 2.1);
      const cr = Math.cos(rot), sr = Math.sin(rot);
      const pos = i => {
        const a = M.A[i], x0 = a.x - M.cx, y0 = a.y - M.cy;
        const vib = 1.1 * Math.sin(t * 5 + i * 1.7 + j);
        const sx = pcx + (x0 * cr - y0 * sr) * sc + vib * 0.4;
        const sy = MOL_CY + (x0 * sr + y0 * cr) * sc + vib * 0.6 + 3 * Math.sin(t * 1.4 + j * 1.3);
        /* 積木比喻：拆成零件堆再組回 */
        const h = hash(i * 3.1 + j * 17.7);
        const k = ease(seg(u, 5.4 + h * 0.35, 6.0 + h * 0.35)) * (1 - ease(seg(u, 7.1 + h * 0.35, 7.7 + h * 0.35)));
        if (k <= 0.001) return { x: sx, y: sy, k: 0 };
        const pp = pilePos(a.el, M.idx[i], pcx);
        const bob = 2.5 * Math.sin(t * 3 + i);
        return { x: lerp(sx, pp.x, k), y: lerp(sy, pp.y + bob, k) - 46 * Math.sin(Math.PI * k) * (u < 6.6 ? 1 : 0.6), k };
      };
      const P_ = M.A.map((_, i) => pos(i));

      withA(c, aP * seg(u, pn.ta, pn.ta + 0.3), () => {
        /* 環形高亮 */
        const ringA = seg(u, 0.9, 1.3) * clamp01(bondA);
        if (ringA > 0.02) withA(c, ringA, () => {
          c.beginPath(); M.ring.forEach((ri, q) => q ? c.lineTo(P_[ri].x, P_[ri].y) : c.moveTo(P_[ri].x, P_[ri].y)); c.closePath();
          c.fillStyle = W5.mix(pn.col, '#0b1a15', 0.2).replace('rgb', 'rgba').replace(')', ',0.22)');
          c.fill();
          c.strokeStyle = pn.col; c.lineWidth = 9; c.globalAlpha *= 0.35 + 0.15 * Math.sin(t * 3); c.stroke();
        });
        /* 鍵 */
        if (bondA > 0.02) M.B.forEach(([i, q]) => O4.bond(c, P_[i].x, P_[i].y, P_[q].x, P_[q].y, { lw: 3, a: clamp01(bondA) }));
        /* 原子（H 先畫在下層） */
        const ord = M.A.map((a, i) => i).sort((i, q) => (M.A[q].el === 'H') - (M.A[i].el === 'H'));
        ord.forEach(i => {
          const a = M.A[i], el = a.el, p = P_[i];
          const kq = M.idx[i], tc = cntTime(el, kq);
          const counted = u >= tc;
          const inWin = u >= CNT[el].t0 - 0.3 && u < cntTime(el, NEED[el] - 1) + 0.4;
          const base = ATOM_R1[el] * Math.min(260 / M.w, 172 / M.h);
          const r = base * lerp(0.6, 1, pop) * (1 + 0.3 * bump(u, tc, tc + 0.08, tc + 0.15, tc + 0.4)) * (1 + 0.25 * p.k);
          if (counted && u < 5.2) withA(c, inWin ? 0.9 : 0.45, () => {
            c.strokeStyle = el === 'C' ? '#c9d8e4' : el === 'H' ? '#ffffff' : '#ffb3a8'; c.lineWidth = 1.8;
            c.beginPath(); c.arc(p.x, p.y, r + 3, 0, TAU); c.stroke();
          });
          O4.atom(c, p.x, p.y, el, r, {
            label: false,
            glow: counted && u < tc + 0.5 ? COL.yellow : (p.k > 0.6 ? W5.COL.white : null),
            a: (!counted && inWin) ? 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 9 + i)) : 1
          });
          ping(c, p.x, p.y, r, seg(u, tc, tc + 0.5), COL.yellow);
        });
        /* 半乳糖：方向不同的 –OH 圈起來 */
        if (M.diff && u > 8.0) {
          const pa = P_[M.diff[0]], pb = P_[M.diff[1]];
          const k = seg(u, 8.1, 8.5);
          const mx = (pa.x + pb.x) / 2, my = (pa.y + pb.y) / 2;
          withA(c, k, () => {
            c.setLineDash([5, 4]); c.lineDashOffset = -t * 14;
            c.strokeStyle = COL.yellow; c.lineWidth = 2.6;
            c.beginPath(); c.arc(mx, my, 22 + 2 * Math.sin(t * 4), 0, TAU); c.stroke();
          });
        }
      });

      /* 計數器 */
      const rows = [{ el: 'C', x: pcx - 92 }, { el: 'H', x: pcx - 12 }, { el: 'O', x: pcx + 68 }];
      rows.forEach(r => {
        const ra = aP * seg(u, CNT[r.el].t0 - 0.5, CNT[r.el].t0 - 0.1);
        if (ra <= 0.02) return;
        const cnt = countOf(r.el, u), done = cnt === NEED[r.el];
        const lastT = cnt > 0 ? cntTime(r.el, cnt - 1) : -9;
        const popN = 1 + 0.3 * bump(u, lastT, lastT + 0.06, lastT + 0.12, lastT + 0.35);
        chip(c, r.x, 356, r.el, ra, { glow: done && u < 5.2 ? COL.yellow : null });
        T(c, ra, String(cnt), r.x + 24, 356, done ? COL.yellow : COL.white, 22 * popN, 'left', true);
      });
      /* 化學式 */
      const fA = aP * seg(u, 4.5 + j * 0.15, 4.9 + j * 0.15);
      if (fA > 0.02) {
        const pk = 1 + 0.15 * Math.sin(seg(u, 4.5 + j * 0.15, 5.0 + j * 0.15) * Math.PI);
        c.save(); c.translate(pcx, 392); c.scale(pk, pk);
        O4.fxPill(c, fA, 'C6H12O6', 0, 0, COL.yellow, 24);
        c.restore();
      }
    });
    /* 化學式之間的等號 */
    const eqA = seg(u, 4.9, 5.2);
    [325, 635].forEach((x, q) => T(c, eqA, '＝', x, 392 + 2 * Math.sin(t * 3 + q), COL.yellow, 26, 'center'));

    /* 中段說明 → 印章 */
    T(c, bump(u, 5.9, 6.3, 7.9, 8.2), L('三堆零件完全相同，只是組合的方式不同', 'Exactly the same parts — just put together differently'), 480, 448, COL.white, 22, 'center', false, 900);
    O4.stamp(c, L('同分異構物：分子式相同、結構不同', 'Isomers: same formula, different structure'), 480, 448, COL.green, seg(u, 8.3, 8.8), 1, 22, 620);

    O4.caption(c, fin(s, 1, 9.4, 0.5), L('葡萄糖、果糖、半乳糖都是 C₆H₁₂O₆，互為同分異構物', 'Glucose, fructose and galactose are all C₆H₁₂O₆ — they are isomers'), C_GLU);
  }

  /* ================================================================
     第 2 步：雙醣 C₁₂H₂₂O₁₁——兩個單醣脫掉 1 個水接在一起
     ================================================================ */
  const DI = [
    { a: 'glu', b: 'glu', name: () => L('麥芽糖', 'Maltose') },
    { a: 'glu', b: 'fru', name: () => L('蔗糖', 'Sucrose') },
    { a: 'glu', b: 'gal', name: () => L('乳糖', 'Lactose') }
  ];
  const DI_Y = [150, 250, 350];
  const diT0 = j => 0.9 + j * 2.25;
  const RR = 26, BRX = 235;

  function drawDiRow(c, j, u, t) {
    const d = DI[j], y0 = DI_Y[j] + 2 * Math.sin(t * 1.6 + j), t0 = diT0(j);
    const popA = back(seg(u, t0 - 0.6, t0 - 0.2));
    if (popA <= 0.01) return;
    const app = ease(seg(u, t0, t0 + 0.8));
    const mg = ease(seg(u, t0 + 0.8, t0 + 1.2));
    const xA = lerp(108, 180, app), xB = lerp(372, 290, app);
    const jig = (1 - mg) * app * 1.5 * Math.sin(t * 14);
    /* 小原子位置 */
    const aO = { x: xA + 38, y: y0 + jig }, aH = { x: xA + 54, y: y0 - 10 };
    const bO = { x: xB - 38, y: y0 - jig }, bH = { x: xB - 54, y: y0 - 10 };
    const W = { x: BRX, y: y0 - 24 };
    const wHa = { x: W.x - 10, y: W.y + 8 }, wHb = { x: W.x + 10, y: W.y + 8 };
    const bridge = { x: BRX, y: y0 + 2 };
    const sa = O4.EL;
    withA(c, Math.min(1, popA), () => {
      if (mg < 1) {
        /* 接合前：–OH 與 H–O– */
        const pAO = { x: lerp(aO.x, W.x, mg), y: lerp(aO.y, W.y, mg) }, pAH = { x: lerp(aH.x, wHa.x, mg), y: lerp(aH.y, wHa.y, mg) };
        const pBO = { x: lerp(bO.x, bridge.x, mg), y: lerp(bO.y, bridge.y, mg) }, pBH = { x: lerp(bH.x, wHb.x, mg), y: lerp(bH.y, wHb.y, mg) };
        O4.bond(c, xA + RR - 2, y0, pAO.x, pAO.y, { lw: 3, a: 1 - mg });
        O4.bond(c, pAO.x, pAO.y, pAH.x, pAH.y, { lw: 2.6 });
        O4.bond(c, xB - RR + 2, y0, pBO.x, pBO.y, { lw: 3 });
        O4.bond(c, pBO.x, pBO.y, pBH.x, pBH.y, { lw: 2.6, a: 1 - mg });
        O4.atom(c, pAH.x, pAH.y, 'H', 6, { label: false });
        O4.atom(c, pBH.x, pBH.y, 'H', 6, { label: false });
        O4.atom(c, pAO.x, pAO.y, 'O', 8.5, { label: false, glow: app > 0.6 ? '#4dd2ff' : null });
        O4.atom(c, pBO.x, pBO.y, 'O', 8.5, { label: false });
        if (app > 0.5 && mg < 0.05) {
          /* 提示：這三顆要離開 */
          withA(c, seg(u, t0 + 0.4, t0 + 0.7) * (0.6 + 0.4 * Math.sin(t * 8)), () => {
            c.setLineDash([4, 4]); c.strokeStyle = '#8fd8ff'; c.lineWidth = 2;
            c.beginPath(); c.ellipse((aO.x + bH.x) / 2 + 4, y0 - 6, 30, 18, 0, 0, TAU); c.stroke();
          });
        }
      } else {
        /* 接合後：橋氧 */
        O4.bond(c, xA + RR - 2, y0, bridge.x, bridge.y, { lw: 3.4, col: '#f6f3ea' });
        O4.bond(c, bridge.x, bridge.y, xB - RR + 2, y0, { lw: 3.4, col: '#f6f3ea' });
        O4.atom(c, bridge.x, bridge.y, 'O', 8.5, { label: false, glow: u < t0 + 2 ? COL.yellow : null });
      }
      monoIcon(c, d.a, xA, y0, RR * lerp(0.6, 1, popA), { rot: 0.06 * Math.sin(t * 1.8 + j), glow: mg > 0 && mg < 1 });
      monoIcon(c, d.b, xB, y0, RR * lerp(0.6, 1, popA), { rot: -0.06 * Math.sin(t * 1.7 + j), glow: mg > 0 && mg < 1 });
    });
    T(c, Math.min(1, popA), MONO_NAME[d.a](), xA, y0 + 42, MONO_COL[d.a], 22, 'center');
    T(c, Math.min(1, popA), MONO_NAME[d.b](), xB, y0 + 42, MONO_COL[d.b], 22, 'center');
    /* 放出的水 */
    if (u >= t0 + 1.2) {
      const k = seg(u, t0 + 1.2, t0 + 2.3);
      if (k < 1) {
        const a = 1 - ease(seg(k, 0.55, 1));
        const wx = W.x + 22 * ease(k) + 3 * Math.sin(k * 9), wy = W.y - 6 * ease(k);
        O4.water(c, wx, wy, 9, -Math.PI / 2 + 0.6 * Math.sin(k * 7), { a, glow: k < 0.4 ? '#4dd2ff' : null });
        T(c, a, '－H₂O', wx + 18, wy - 4, WATER_LBL, 22, 'left');
      }
    } else if (mg >= 1) {
      O4.water(c, W.x, W.y, 9, -Math.PI / 2, {});
    }
    spark(c, bridge.x, bridge.y, seg(u, t0 + 1.15, t0 + 1.6), COL.yellow);
    /* 結果：雙醣名稱＋分子式 */
    const rA = seg(u, t0 + 1.3, t0 + 1.7);
    if (rA > 0.02) {
      const flow = 0.75 + 0.25 * Math.sin(t * 5 + j);
      withA(c, rA * flow, () => W5.arrow(c, 334, y0, 372, y0, C_DI, 4, 13));
      P(c, rA, d.name(), 384, y0, C_DI, 22, 'left');
    }
    const fA = seg(u, t0 + 1.6, t0 + 2.0);
    const hi = bump(u, 8.1 + j * 0.15, 8.4 + j * 0.15, 9.0, 9.6);
    if (hi > 0.02) W5.glow(c, 560, y0, 70, COL.yellow, 0.25 * hi);
    O4.fx(c, 'C12H22O11', 612, y0, hi > 0.3 ? COL.yellow : COL.white, 24, 'right', fA);
  }

  function drawStep2(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 2, 0, 0.4), L('雙醣：兩個單醣接在一起，脫掉 1 個水', 'Disaccharides: two monosaccharides join and lose one H₂O'), C_DI);

    const aL = fin(s, 2, 0.15, 0.45);
    O4.panel(c, 28, 88, 600, 324, { a: aL, col: C_DI });
    withA(c, aL, () => { for (let j = 0; j < 3; j++) drawDiRow(c, j, u, t); });

    /* 右：原子計數 */
    const aR = fin(s, 2, 0.4, 0.45);
    O4.panel(c, 644, 88, 288, 324, { a: aR, col: COL.teal });
    P(c, aR, L('原子計數', 'Atom count'), 788, 114, COL.teal, 22, 'center', false, 270);
    const t1 = diT0(0);
    /* 目前在演哪一列 */
    let cur = 0; for (let j = 0; j < 3; j++) if (u >= diT0(j) - 0.6) cur = j;
    const tc = diT0(cur);
    const pulse = bump(u, tc + 1.15, tc + 1.3, tc + 1.6, tc + 2.0);
    O4.fx(c, 'C6H12O6', 788, 156, C_GLU, 24, 'center', aR * seg(u, t1 - 0.6, t1 - 0.3));
    O4.fx(c, '＋ C6H12O6', 788, 192, C_GLU, 24, 'center', aR * seg(u, t1 - 0.4, t1 - 0.1));
    const l3 = aR * seg(u, t1 + 1.2, t1 + 1.5);
    if (pulse > 0.02 && l3 > 0.02) W5.glow(c, 788, 228, 60, '#4dd2ff', 0.3 * pulse);
    O4.fx(c, '－ H2O', 788, 228, WATER_LBL, 24, 'center', l3);
    const l4 = aR * seg(u, t1 + 1.6, t1 + 1.9);
    withA(c, l4, () => {
      c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(700, 250); c.lineTo(700 + 176 * ease(seg(u, t1 + 1.6, t1 + 2.0)), 250); c.stroke();
    });
    if (l4 > 0.02) {
      const pk = 1 + 0.12 * pulse;
      c.save(); c.translate(788, 280); c.scale(pk, pk);
      O4.fx(c, '＝ C12H22O11', 0, 0, COL.yellow, 26, 'center', l4);
      c.restore();
    }
    /* 計數器：本列兩個單醣合起來 → 脫水後 */
    const cA = aR * seg(u, t1 - 0.3, t1 + 0.1);
    const lost = seg(u, tc + 1.2, tc + 1.5);
    const rise = seg(u, tc - 0.6, tc - 0.1);
    const vals = [
      { el: 'C', x: 690, v: Math.round(12 * rise), drop: false },
      { el: 'H', x: 782, v: Math.round(24 * rise) - Math.round(2 * lost), drop: lost > 0 },
      { el: 'O', x: 874, v: Math.round(12 * rise) - Math.round(lost), drop: lost > 0 }
    ];
    vals.forEach(r => {
      const flash = r.drop ? bump(u, tc + 1.2, tc + 1.3, tc + 1.6, tc + 2.0) : 0;
      chip(c, r.x - 18, 330, r.el, cA, { glow: flash > 0.1 ? '#4dd2ff' : null });
      T(c, cA, String(r.v), r.x + 6, 330, flash > 0.1 ? WATER_LBL : (lost >= 1 ? COL.yellow : COL.white), 22 * (1 + 0.25 * flash), 'left', true);
    });
    T(c, cA * (1 - seg(u, 7.9, 8.2)), L('這一組', 'This pair'), 788, 376, COL.dim, 22, 'center');
    T(c, aR * seg(u, 8.0, 8.3), L('三種都一樣！', 'Same for all three!'), 788, 376, COL.yellow, 22, 'center');

    O4.stamp(c, L('麥芽糖、蔗糖、乳糖：分子式相同 → 互為同分異構物', 'Same formula → maltose, sucrose, lactose are isomers'), 480, 444, COL.green, seg(u, 8.6, 9.1), 1, 22, 760);
    O4.caption(c, fin(s, 2, 9.9, 0.5), L('2 個單醣結合、脫掉 1 個水 → 雙醣 C₁₂H₂₂O₁₁', '2 monosaccharides join and lose 1 H₂O → disaccharide C₁₂H₂₂O₁₁'), C_DI);
  }

  /* ================================================================
     第 3 步：多醣 (C₆H₁₀O₅)ₙ——許多葡萄糖接成長鏈；澱粉、纖維素、肝糖
     ================================================================ */
  const CH_X0 = 76, CH_P = 50, CH_Y = 152, CH_END = 580;
  const chTa = i => i <= 0 ? 0.2 : i <= 10 ? 0.5 + 0.3 * i : 3.5 + (i - 10) * 0.13;
  function chainCount(u) {
    let n = 0;
    for (let i = 0; i < 200; i++) { if (u >= chTa(i)) n++; else break; }
    return n;
  }
  function chainPan(u) {
    const n = chainCount(u);
    if (n < 1) return 0;
    const i = n - 1, k = ease(seg(u, chTa(i), chTa(i) + Math.min(0.3, chTa(i + 1) - chTa(i))));
    const xe = CH_X0 + (i - 1 + k) * CH_P;
    return Math.max(0, xe - CH_END);
  }

  /* 肝糖分支樹（示意）：6 條主臂，每條在第 2、3 顆再分支 */
  const GLY = (function () {
    const N = [{ x: 0, y: 0, d: 0, p: -1 }];
    const add = (x, y, d, p) => { N.push({ x, y, d, p }); return N.length - 1; };
    for (let k = 0; k < 6; k++) {
      const th = (k * 60 + 15) * d2r;
      let prev = 0; const arm = [];
      for (let q = 1; q <= 5; q++) { prev = add(Math.cos(th) * q * 12, Math.sin(th) * q * 12, q, prev); arm.push(prev); }
      const b1 = N[arm[1]], th1 = th + 30 * d2r;
      let pv = arm[1];
      for (let q = 1; q <= 3; q++) pv = add(b1.x + Math.cos(th1) * q * 11.5, b1.y + Math.sin(th1) * q * 11.5, 2 + q, pv);
      const b2 = N[arm[2]], th2 = th - 30 * d2r;
      pv = arm[2];
      for (let q = 1; q <= 2; q++) pv = add(b2.x + Math.cos(th2) * q * 11.5, b2.y + Math.sin(th2) * q * 11.5, 3 + q, pv);
    }
    return N;
  })();

  const PANS3 = [
    { x: 28, col: C_GLU, name: () => L('澱粉', 'Starch'), desc: () => L('盤繞、有分支', 'Coiled and branched'), done: 5.9 },
    { x: 336, col: COL.green, name: () => L('纖維素', 'Cellulose'), desc: () => L('筆直長鏈並排成束', 'Straight, bundled chains'), done: 7.9 },
    { x: 644, col: C_POLY, name: () => L('肝糖', 'Glycogen'), desc: () => L('高度分支', 'Highly branched'), done: 8.6 }
  ];

  function drawStarch(c, px, u, t) {
    const items = [];
    const mainN = 22;
    const ph = q => q * 1.05 + t * 1.2;
    for (let q = 0; q < mainN; q++) {
      const ta = 4.0 + q * 0.065;
      if (u < ta) break;
      items.push({ x: px + 32 + q * 7.2 + 5 * Math.cos(ph(q)), y: 306 + 18 * Math.sin(ph(q)), d: Math.cos(ph(q)), ta, br: 0, q });
    }
    const root = items[9];
    if (root) {
      for (let b = 1; b <= 9; b++) {
        const ta = 5.0 + b * 0.08;
        if (u < ta) break;
        const pb = b * 1.05 + t * 1.2 + 1.3;
        items.push({ x: px + 32 + 9 * 7.2 + b * 9 + 4 * Math.cos(pb), y: 330 + b * 5 + 11 * Math.sin(pb), d: Math.cos(pb), ta, br: 1, q: b });
      }
    }
    /* 骨架線 */
    const main = items.filter(i => !i.br), br = items.filter(i => i.br);
    if (main.length > 1) O4.polymerChain(c, main, W5.mix(C_GLU, '#0b1a15', 0.25), 2.5);
    if (br.length && root) O4.polymerChain(c, [{ x: root.x, y: root.y }].concat(br), W5.mix(C_GLU, '#0b1a15', 0.25), 2.5);
    items.sort((a, b) => a.d - b.d).forEach(it => {
      const land = seg(u, it.ta, it.ta + 0.25);
      const col = mixHex(C_GLU, '#0b1a15', 0.3 * (1 - it.d) / 2);
      O4.hexGlucose(c, it.x, it.y, 8 * (1 + 0.12 * it.d) * (1 + 0.3 * Math.sin(land * Math.PI) * (1 - land)), col, { lw: 1.6, glow: land < 1 });
    });
  }

  function drawCellulose(c, px, u, t) {
    const sq = ease(seg(u, 7.4, 7.9));
    const gap = lerp(27, 21, sq);
    const rowY = r => 316 + (r - 1.5) * gap + 0.8 * Math.sin(t * 1.4 + r * 1.3);
    /* 鏈間吸引（虛線） */
    for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i += 1) {
      const k0 = 6.9 + i * 0.03 + r * 0.06;
      const k = seg(u, k0, k0 + 0.3);
      if (k <= 0.02) continue;
      const x = px + 40 + i * 19.5;
      withA(c, k * (0.6 + 0.3 * Math.sin(t * 4 + i * 0.7 + r)), () => {
        c.setLineDash([3, 3]); c.strokeStyle = COL.yellow; c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(x, rowY(r) + 6); c.lineTo(x, rowY(r + 1) - 6); c.stroke();
      });
    }
    for (let r = 0; r < 4; r++) {
      const pts = [];
      for (let i = 0; i < 12; i++) {
        const ta = 5.5 + r * 0.12 + i * 0.1;
        if (u < ta) break;
        pts.push({ x: px + 40 + i * 19.5, y: rowY(r), ta });
      }
      if (pts.length > 1) O4.polymerChain(c, pts, W5.mix(COL.green, '#0b1a15', 0.2), 2.5);
      pts.forEach(p => {
        const land = seg(u, p.ta, p.ta + 0.25);
        O4.hexGlucose(c, p.x, p.y, 7.5 * (1 + 0.3 * Math.sin(land * Math.PI) * (1 - land)), C_GLU, { lw: 1.6, glow: land < 1 });
      });
    }
    /* 收緊後光帶掃過 */
    const band = seg(u, 7.9, 8.2);
    if (band > 0.02) {
      const bx = px + 20 + ((t * 120) % 260);
      c.save();
      W5.rr(c, px + 22, 262, 248, 110, 10); c.clip();
      const g = c.createLinearGradient(bx - 40, 0, bx + 40, 0);
      g.addColorStop(0, 'rgba(155,232,157,0)'); g.addColorStop(0.5, 'rgba(155,232,157,' + (0.2 * band).toFixed(3) + ')'); g.addColorStop(1, 'rgba(155,232,157,0)');
      c.fillStyle = g; c.fillRect(bx - 40, 262, 80, 110);
      c.restore();
    }
  }

  function drawGlycogen(c, pcx, u, t) {
    const cy = 316, rot = t * 0.22;
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const tp = n => ({ x: pcx + n.x * cr - n.y * sr, y: cy + n.x * sr + n.y * cr });
    const ta = n => 6.9 + n.d * 0.26;
    GLY.forEach(n => {
      if (n.p < 0 || u < ta(n)) return;
      const a = tp(GLY[n.p]), b = tp(n), k = ease(seg(u, ta(n) - 0.05, ta(n) + 0.12));
      O4.bond(c, a.x, a.y, lerp(a.x, b.x, k), lerp(a.y, b.y, k), { lw: 2, col: W5.mix(C_POLY, '#ffffff', 0.3) });
    });
    GLY.forEach((n, i) => {
      if (u < ta(n)) return;
      const p = tp(n), land = seg(u, ta(n), ta(n) + 0.25);
      O4.hexGlucose(c, p.x, p.y, (n.d === 0 ? 7.5 : 6.2) * (1 + 0.35 * Math.sin(land * Math.PI) * (1 - land)), C_GLU, { lw: 1.4, glow: land < 1 });
    });
    /* 分支點小光點 */
    if (u > 8.4) withA(c, seg(u, 8.4, 8.8), () => {
      for (let k = 0; k < 6; k++) {
        const th = (k * 60 + 15) * d2r, ph = frac(t * 0.7 + k / 6);
        const r = 10 + 46 * ph;
        const p = tp({ x: Math.cos(th) * r, y: Math.sin(th) * r });
        W5.glow(c, p.x, p.y, 9, '#ffffff', 0.55 * Math.sin(ph * Math.PI));
      }
    });
  }

  function drawStep3(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 3, 0, 0.4), L('多醣：許多葡萄糖一顆顆接成長鏈 (C₆H₁₀O₅)ₙ', 'Polysaccharides: many glucose units join into a long chain'), C_POLY);

    /* 上：組裝長鏈 */
    const aS = fin(s, 3, 0.1, 0.4);
    O4.panel(c, 28, 88, 904, 128, { a: aS, col: C_POLY });
    const n = chainCount(u), pan = chainPan(u);
    withA(c, aS, () => {
      c.save();
      W5.rr(c, 30, 90, 700, 124, 14); c.clip();
      const yAt = i => CH_Y + 4 * Math.sin(t * 2 + i * 0.7);
      const first = Math.max(0, Math.floor((pan - 60) / CH_P));
      /* 鍵 */
      for (let i = Math.max(1, first); i < n; i++) {
        const x0 = CH_X0 + (i - 1) * CH_P - pan, x1 = CH_X0 + i * CH_P - pan;
        if (x1 < 0) continue;
        const k = ease(seg(u, chTa(i) - 0.02, chTa(i) + 0.12));
        O4.bond(c, x0, yAt(i - 1), lerp(x0, x1, k), lerp(yAt(i - 1), yAt(i), k), { lw: 4, col: '#f6f3ea' });
      }
      for (let i = first; i < n; i++) {
        const x = CH_X0 + i * CH_P - pan;
        if (x < 0) continue;
        const fly = Math.min(0.3, Math.max(0.1, chTa(i + 1) - chTa(i)));
        const land = seg(u, chTa(i), chTa(i) + 0.3);
        O4.hexGlucose(c, x, yAt(i), 15 * (1 + 0.18 * Math.sin(land * Math.PI) * (1 - land)), C_GLU, { glow: land < 1 && land > 0 });
        void fly;
      }
      /* 飛入中的下一顆 */
      const tn = chTa(n), tp = chTa(n - 1);
      const fd = Math.min(0.32, tn - tp);
      const kf = seg(u, tn - fd, tn);
      if (kf > 0 && n > 0) {
        const xT = CH_X0 + n * CH_P - pan;
        const p = qb({ x: xT + 34, y: 108 }, { x: xT + 22, y: 100 }, { x: xT, y: CH_Y }, ease(kf));
        monoIcon(c, 'glu', p.x, p.y, 15, { rot: (1 - kf) * 1.6, glow: true });
      }
      /* 放出 H₂O */
      for (let i = Math.max(1, first); i < n + 1; i++) {
        const xm = CH_X0 + (i - 0.5) * CH_P - pan;
        if (xm < 10) continue;
        waterPuff(c, xm, CH_Y, u, chTa(i), i > 10 ? 6.5 : 7.5, i <= 2, 30);
      }
      /* 左端：鏈還在往左延伸 */
      if (pan > 30) {
        const g = c.createLinearGradient(30, 0, 110, 0);
        g.addColorStop(0, 'rgba(23,51,42,0.95)'); g.addColorStop(1, 'rgba(23,51,42,0)');
        c.fillStyle = g; c.fillRect(30, 90, 80, 124);
      }
      c.restore();
      T(c, bump(u, 0.8, 1.2, 8.6, 8.9), L('每接上一顆葡萄糖，就放出 1 個 H₂O', 'Each glucose that joins releases one H₂O'), 360, 196, WATER_LBL, 22, 'center', false, 640);
      T(c, seg(u, 9.0, 9.4), L('三種多醣都由葡萄糖接成，排列方式不同', 'All three are glucose chains, arranged differently'), 360, 196, COL.white, 22, 'center', false, 640);
    });
    /* 計數器＋通式 */
    const cA = aS * seg(u, 0.4, 0.8);
    const lastT = chTa(Math.max(0, n - 1));
    const popN = 1 + 0.2 * bump(u, lastT, lastT + 0.05, lastT + 0.08, lastT + 0.25);
    if (cA > 0.02) W5.glow(c, 810, 124, 70, COL.yellow, 0.1 + 0.1 * clamp01(popN - 1) * 5);
    P(c, cA, 'n = ' + n, 810, 124, COL.yellow, Math.round(24 * popN), 'center', true);
    O4.fxPill(c, aS * seg(u, 1.4, 1.8), '(C6H10O5)_n', 810, 180, C_POLY, 26);

    /* 下：三種多醣 */
    PANS3.forEach((pn, j) => {
      const t0 = 3.8 + j * 1.4;
      const a = fin(s, 3, t0, 0.4);
      O4.panel(c, pn.x, 228, 288, 214, { a, col: pn.col });
      P(c, a, pn.name(), pn.x + 144, 252, pn.col, 22, 'center', false, 260);
      withA(c, a, () => {
        c.save(); W5.rr(c, pn.x + 4, 270, 280, 128, 10); c.clip();
        if (j === 0) drawStarch(c, pn.x, u, t);
        else if (j === 1) drawCellulose(c, pn.x, u, t);
        else drawGlycogen(c, pn.x + 144, u, t);
        c.restore();
      });
      T(c, a * seg(u, pn.done, pn.done + 0.35), pn.desc(), pn.x + 144, 420, COL.white, 22, 'center', false, 270);
    });

    O4.caption(c, fin(s, 3, 9.9, 0.5), L('許多葡萄糖接成多醣 (C₆H₁₀O₅)ₙ：澱粉、纖維素、肝糖', 'Many glucose units make polysaccharides (C₆H₁₀O₅)ₙ: starch, cellulose, glycogen'), C_POLY);
  }

  /* ================================================================
     第 4 步：醣類總整理——單醣 → 雙醣 → 多醣 階梯
     ================================================================ */
  const TIER = [
    { x: 40, top: 262, col: C_GLU, t0: 0.3, name: () => L('單醣', 'Monosaccharides'), fx: 'C6H12O6',
      ex: [() => L('葡萄糖', 'glucose'), () => L('果糖', 'fructose'), () => L('半乳糖', 'galactose')] },
    { x: 333, top: 212, col: C_DI, t0: 3.0, name: () => L('雙醣', 'Disaccharides'), fx: 'C12H22O11',
      ex: [() => L('麥芽糖', 'maltose'), () => L('蔗糖', 'sucrose'), () => L('乳糖', 'lactose')] },
    { x: 626, top: 162, col: C_POLY, t0: 5.4, name: () => L('多醣', 'Polysaccharides'), fx: '(C6H10O5)_n',
      ex: [() => L('澱粉', 'starch'), () => L('纖維素', 'cellulose'), () => L('肝糖', 'glycogen')] }
  ];
  const TW = 293, TBOT = 438;

  function drawTier(c, tr, j, u, t, s) {
    const rise = ease(seg(u, tr.t0, tr.t0 + 0.7));
    if (rise <= 0.01) return;
    const top = lerp(TBOT, tr.top, rise), cx = tr.x + TW / 2;
    const lit = seg(u, tr.t0 + 0.4, tr.t0 + 0.8);
    /* 階梯本體 */
    const g = c.createLinearGradient(0, top, 0, TBOT);
    g.addColorStop(0, W5.mix(tr.col, '#17332a', 0.72));
    g.addColorStop(1, '#122a22');
    c.fillStyle = g; c.fillRect(tr.x, top, TW, TBOT - top);
    c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1.5; c.strokeRect(tr.x + 0.5, top + 0.5, TW - 1, TBOT - top - 1);
    c.fillStyle = tr.col; c.fillRect(tr.x, top, TW, 5);
    W5.glow(c, cx, top, 120, tr.col, 0.12 * lit);
    /* 文字 */
    const tt = tr.top;
    P(c, lit * seg(u, tr.t0 + 0.5, tr.t0 + 0.8), tr.name(), cx, tt + 30, tr.col, 22, 'center', false, 270);
    O4.fx(c, tr.fx, cx, tt + 68, COL.white, 26, 'center', seg(u, tr.t0 + 0.8, tr.t0 + 1.1));
    tr.ex.forEach((f, q) => {
      const k = seg(u, tr.t0 + 1.1 + q * 0.25, tr.t0 + 1.4 + q * 0.25);
      const col = j === 0 ? [C_GLU, C_FRU, C_GAL][q] : COL.white;
      T(c, k, f(), cx + 10 * (1 - ease(k)), tt + 102 + q * 28, col, 22, 'center');
    });
  }

  function tierIcons(c, j, u, t) {
    const tr = TIER[j], cx = tr.x + TW / 2;
    const k = back(seg(u, tr.t0 + 0.5, tr.t0 + 1.0));
    if (k <= 0.01) return;
    if (j === 0) {
      ['glu', 'fru', 'gal'].forEach((kind, q) => {
        monoIcon(c, kind, cx + (q - 1) * 58, tr.top - 32 + 3 * Math.sin(t * 2.2 + q * 1.4), 18 * k, { rot: 0.12 * Math.sin(t * 1.5 + q) });
      });
    } else if (j === 1) {
      const per = 1.6, ph = t / per;
      const idx = Math.floor(ph) % 3, f = frac(ph);
      const a = Math.min(1, f * 6, (1 - f) * 6);
      const y = tr.top - 34 + 2 * Math.sin(t * 2);
      withA(c, a, () => {
        O4.bond(c, cx - 26, y, cx + 26, y, { lw: 3, col: '#f6f3ea' });
        O4.atom(c, cx, y + 1, 'O', 7, { label: false });
        monoIcon(c, 'glu', cx - 32, y, 18 * k, { rot: 0.08 * Math.sin(t * 1.7) });
        monoIcon(c, DI[idx].b, cx + 32, y, 18 * k, { rot: -0.08 * Math.sin(t * 1.6) });
      });
    } else {
      const pts = [];
      for (let i = 0; i < 11; i++) pts.push({ x: cx - 105 + i * 21, y: tr.top - 38 + 7 * Math.sin(i * 0.7 - t * 2) });
      const shown = Math.max(2, Math.round(11 * seg(u, tr.t0 + 0.5, tr.t0 + 1.3)));
      O4.polymerChain(c, pts.slice(0, shown), '#f6f3ea', 2.5);
      pts.slice(0, shown).forEach(p => O4.hexGlucose(c, p.x, p.y, 9.5, C_GLU, { lw: 1.6 }));
      if (shown >= 11) {
        withA(c, 0.6 + 0.4 * Math.sin(t * 4), () => {
          for (let q = 0; q < 3; q++) W5.ball(c, cx + 126 + q * 9, tr.top - 38 + 7 * Math.sin((11 + q * 0.4) * 0.7 - t * 2), 3, '#f6f3ea');
        });
      }
    }
  }

  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 4, 0, 0.4), L('醣類總整理：單醣 → 雙醣 → 多醣', 'The carbohydrate family: mono- → di- → poly-'), COL.yellow);

    /* 地板線 */
    withA(c, fin(s, 4, 0.2, 0.4), () => {
      c.fillStyle = 'rgba(246,243,234,0.22)'; c.fillRect(30, TBOT, 900, 2);
    });
    TIER.forEach((tr, j) => drawTier(c, tr, j, u, t, s));
    TIER.forEach((tr, j) => tierIcons(c, j, u, t));

    /* 階間箭頭 */
    const k1 = ease(seg(u, 2.4, 3.1));
    curveArrow(c, { x: 262, y: 222 }, { x: 330, y: 150 }, { x: 430, y: 168 }, C_DI, k1, 1);
    T(c, seg(u, 2.6, 3.0), L('2 個結合（脫掉 1 個水）', '2 join (lose 1 H₂O)'), 222, 128, C_DI, 22, 'center');
    if (u > 3.1) {
      const ph = frac(t * 0.55);
      const p = qb({ x: 262, y: 222 }, { x: 330, y: 150 }, { x: 430, y: 168 }, 0.62);
      O4.water(c, p.x + 6, p.y - 10 - 22 * ph, 7.5, -Math.PI / 2 + 0.5 * Math.sin(t * 3), { a: Math.sin(ph * Math.PI) * seg(u, 3.1, 3.4) });
    }
    const k2 = ease(seg(u, 4.8, 5.5));
    curveArrow(c, { x: 548, y: 170 }, { x: 590, y: 120 }, { x: 652, y: 120 }, C_POLY, k2, 1);
    T(c, seg(u, 5.0, 5.4), L('許多個', 'many join'), 560, 104, C_POLY, 22, 'center');

    /* 收尾：光點沿階梯往上爬 */
    if (u > 7.3) {
      const ph = frac((u - 7.3) * 0.45);
      const pts = [{ x: 60, y: 262 }, { x: 333, y: 262 }, { x: 333, y: 212 }, { x: 626, y: 212 }, { x: 626, y: 162 }, { x: 910, y: 162 }];
      const lens = []; let tot = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); lens.push(l); tot += l; }
      let dd = ph * tot, i = 0;
      while (i < lens.length - 1 && dd > lens[i]) { dd -= lens[i]; i++; }
      const kk = dd / lens[i];
      const x = lerp(pts[i].x, pts[i + 1].x, kk), y = lerp(pts[i].y, pts[i + 1].y, kk);
      withA(c, seg(u, 7.3, 7.7) * Math.sin(ph * Math.PI), () => { W5.glow(c, x, y, 26, '#ffffff', 0.7); W5.ball(c, x, y, 5, '#fffbe6'); });
    }

    /* 補充一行（本頁其他子頁已有的內容） */
    P(c, fin(s, 4, 7.6, 0.5), L('補充：蛋白質由 20 種胺基酸組成；脂肪又叫三酸甘油酯', 'Extra: proteins are built from 20 amino acids; fat is a triglyceride'), 480, 461, COL.dim, 22, 'center', false, 900);

    O4.caption(c, fin(s, 4, 9.3, 0.5), L('醣類家族：單醣 C₆H₁₂O₆ → 雙醣 C₁₂H₂₂O₁₁ → 多醣 (C₆H₁₀O₅)ₙ', 'Carbs: mono- C₆H₁₂O₆ → di- C₁₂H₂₂O₁₁ → poly- (C₆H₁₀O₅)ₙ'), COL.yellow);
  }

  W5.register('carbs', {
    canvas: 'cvs-carbs',
    steps: [11, 11.5, 11.5, 11],
    draw(c, s) {
      O4.backdrop(c);
      if (s.n === 1) drawStep1(c, s);
      else if (s.n === 2) drawStep2(c, s);
      else if (s.n === 3) drawStep3(c, s);
      else drawStep4(c, s);
    }
  });
})();
