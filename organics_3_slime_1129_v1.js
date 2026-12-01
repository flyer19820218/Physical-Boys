/* ==================================================================
   organics_3_slime_1129_v1.js ｜ Tab 1-2：天然與合成聚合物・史萊姆搭橋（cvs-slime，960×540）
   四步：1 天然 vs 合成聚合物（卡片分類） → 2 白膠倒立擠入杯中・長鏈互相滑動
        → 3 沿玻棒倒硼砂水、攪拌、硼砂搭橋成史萊姆 → 4 慢拉變長・快拉斷裂（夾具＋力箭頭，不畫手）
   draw 為時間的純函式（只看 s.t / s.u / s.n）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O3 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = O3.L, T = O3.T, P = O3.P, fin = O3.fin, withA = O3.withA;
  const B_COL = O3.EL.B.col;               /* 硼 B：橘 */
  const CH_COLS = ['#ffe066', '#4dd2ff', '#f472b6', '#33cc99', '#c4b5fd', '#fb923c'];
  const backOut = x => { x = clamp01(x); const k = 1.70158; return 1 + (k + 1) * Math.pow(x - 1, 3) + k * Math.pow(x - 1, 2); };

  /* ================================================================
     共用：放大鏡裡的 PVA 長鏈場（每條鏈各自漂移；鏈段有頭有尾，形狀跟著鏈一起平移）
     ================================================================ */
  const VEL = [22, -16, 28, -24, 12, -30];
  const PH = [0, 120, 60, 200, 30, 150];
  const PD = 290, LC = 196;
  function chainField(cx, cy, r, t, offs, sp, wig) {
    const rowY = i => cy + (i - 2.5) * sp;
    const kOf = (i, s) => Math.floor((s - PH[i]) / PD);
    const pos = (i, s) => {
      const k = kOf(i, s);
      const A = 6 + 6 * hash(i * 17 + k * 3 + 5);
      return {
        x: cx + s + offs[i],
        y: rowY(i) + A * Math.sin(0.05 * s + i * 1.3 + k) + wig * Math.sin(0.11 * s - t * 2.4 + i * 2)
      };
    };
    const inSeg = (i, s) => { const m = ((s - PH[i]) % PD + PD) % PD; return m > 14 && m < LC - 14; };
    const draw = (c, arrowA) => {
      for (let i = 0; i < 6; i++) {
        const sMin = -r - 40 - offs[i], sMax = r + 40 - offs[i];
        for (let k = Math.floor((sMin - PH[i]) / PD) - 1; k <= Math.floor((sMax - PH[i]) / PD); k++) {
          const s0 = PH[i] + k * PD, s1 = s0 + LC;
          if (s1 < sMin || s0 > sMax) continue;
          const pts = [];
          for (let s = s0; s <= s1 + 0.1; s += 7) pts.push(pos(i, s));
          O3.polymerChain(c, pts, CH_COLS[i], 5, { beads: true, beadStep: 3, beadR: 4.2 });
          if (arrowA > 0.02) {
            const pm = pos(i, s0 + LC / 2), d = Math.sign(VEL[i]);
            const ph = (t * 1.6 + i * 0.3) % 1;
            withA(c, arrowA * (0.55 + 0.45 * Math.sin(ph * Math.PI)), () => {
              const ax = pm.x - d * 16 + d * 8 * ph, ay = pm.y - 15;
              W5.arrow(c, ax, ay, ax + d * 26, ay, 'rgba(11,26,21,0.9)', 6.5, 13);
              W5.arrow(c, ax, ay, ax + d * 26, ay, CH_COLS[i], 3.2, 10);
            });
          }
        }
      }
    };
    return { rowY, pos, inSeg, draw };
  }

  /* ================================================================
     第 1 步：卡片從中央分類台飛入左右分類槽
     ================================================================ */
  const ITEMS = [
    { side: 0, slot: 3, icon: 'latex', col: COL.teal, name: () => L('天然橡膠', 'Natural rubber'), sub: () => [L('橡膠樹汁液採集', 'Rubber-tree latex')] },
    { side: 1, slot: 2, icon: 'tire', col: COL.coral, name: () => L('合成橡膠與輪胎', 'Synthetic rubber'), sub: () => [L('人工聚合、硫化交聯', 'Cross-linked'), L('耐磨有彈性', 'Tough car tires')] },
    { side: 0, slot: 2, icon: 'silk', col: COL.pink, name: () => L('蛋白質', 'Proteins'), sub: () => [L('蠶絲、羊毛（胺基酸）', 'Silk, wool')] },
    { side: 1, slot: 1, icon: 'nylon', col: COL.yellow, name: () => L('合成纖維', 'Synthetic fibers'), sub: () => [L('耐綸（尼龍）、聚酯', 'Nylon, polyester'), L('壓克力纖維', 'Acrylic fibers')] },
    { side: 0, slot: 1, icon: 'cotton', col: COL.green, name: () => L('纖維素', 'Cellulose'), sub: () => [L('棉、麻（葡萄糖）', 'Cotton, linen')] },
    { side: 1, slot: 0, icon: 'bag', col: COL.teal, name: () => L('各種塑膠', 'Plastics'), sub: () => [L('PE、PP、PET、PVC', 'PE, PP, PET, PVC'), L('PS、美耐皿', 'PS, melamine')] },
    { side: 0, slot: 0, icon: 'starch', col: COL.yellow, name: () => L('澱粉・肝糖', 'Starch, glycogen'), sub: () => [L('多醣（葡萄糖）', 'Glucose polymers')] }
  ];
  const NAT_Y = [146, 225, 304, 383], SYN_Y = [146, 252, 358];
  const slotRect = it => it.side === 0
    ? { x: 47, y: NAT_Y[it.slot], w: 316, h: 72 }
    : { x: 597, y: SYN_Y[it.slot], w: 316, h: 96 };
  const T0 = i => 0.9 + i * 1.12;

  function icon(c, kind, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.lineJoin = 'round'; c.lineCap = 'round';
    if (kind === 'starch') {
      [[-11, 7, 12, 9.5, 0.3], [8, -7, 13, 10.5, -0.4], [11, 12, 8, 6.5, 0.8]].forEach(([gx, gy, rx, ry, rot], i) => {
        c.save(); c.translate(gx, gy); c.rotate(rot);
        const g = c.createRadialGradient(-rx * 0.3, -ry * 0.3, 1, 0, 0, rx);
        g.addColorStop(0, '#fffdf0'); g.addColorStop(1, '#e6dcb4');
        c.fillStyle = g; c.strokeStyle = '#9c8c5c'; c.lineWidth = 1.6;
        c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fill(); c.stroke();
        c.strokeStyle = 'rgba(156,140,92,0.55)'; c.lineWidth = 1;
        [0.68, 0.42].forEach(f => { c.beginPath(); c.ellipse(rx * 0.12, 0, rx * f, ry * f, 0, 0, TAU); c.stroke(); });
        c.fillStyle = '#9c8c5c'; c.beginPath(); c.arc(rx * 0.2, 0, 1.4, 0, TAU); c.fill();
        c.restore();
      });
      const sp = (t * 0.7) % 1, sx = -16 + 30 * hash(Math.floor(t * 0.7)), sy = -14 + 26 * hash(Math.floor(t * 0.7) + 9);
      c.fillStyle = 'rgba(255,255,255,' + (0.9 * Math.sin(sp * Math.PI)).toFixed(3) + ')';
      c.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? 1.4 : 5; c.lineTo(sx + Math.cos(k * Math.PI / 4) * rr, sy + Math.sin(k * Math.PI / 4) * rr); } c.closePath(); c.fill();
    } else if (kind === 'cotton') {
      c.strokeStyle = 'rgba(246,243,234,0.85)'; c.lineWidth = 1.4;
      for (let k = 0; k < 3; k++) {
        c.beginPath();
        for (let q = 0; q <= 10; q++) {
          const xx = 6 + q * 2.2, yy = -6 + k * 6 + Math.sin(q * 0.9 + t * 3 + k) * 2.2 * (q / 10);
          q ? c.lineTo(xx, yy) : c.moveTo(xx, yy);
        }
        c.stroke();
      }
      c.fillStyle = '#7a5a3a'; c.strokeStyle = '#3e2a1a'; c.lineWidth = 1.4;
      [-0.9, 0, 0.9].forEach(an => {
        c.beginPath(); c.moveTo(-6, 14); c.lineTo(-6 + Math.sin(an) * 14 - 4, 14 + Math.cos(an) * 9); c.lineTo(-6 + Math.sin(an) * 6, 12); c.closePath(); c.fill(); c.stroke();
      });
      const br = 1 + 0.04 * Math.sin(t * 2.4);
      [[-14, 0, 9], [-2, -8, 10], [-4, 6, 10], [8, 1, 8.5], [-12, -10, 7]].forEach(([px, py, pr]) => {
        const g = c.createRadialGradient(px - pr * 0.3, py - pr * 0.4, 1, px, py, pr * br);
        g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d7dcd6');
        c.fillStyle = g; c.strokeStyle = 'rgba(120,130,125,0.8)'; c.lineWidth = 1.2;
        c.beginPath(); c.arc(px, py, pr * br, 0, TAU); c.fill(); c.stroke();
      });
    } else if (kind === 'silk') {
      c.strokeStyle = '#fff6d8'; c.lineWidth = 1.6;
      c.beginPath();
      for (let q = 0; q <= 16; q++) {
        const xx = 8 + q * 1.4, yy = 4 + q * 1.2 + Math.sin(q * 0.8 - t * 4) * 2.4;
        q ? c.lineTo(xx, yy) : c.moveTo(xx, yy);
      }
      c.stroke();
      const sh = (t * 0.6) % 1;
      W5.glow(c, 8 + sh * 22, 4 + sh * 19, 6, COL.yellow, 0.7);
      c.save(); c.translate(-4, -2); c.rotate(-0.45);
      const g = c.createRadialGradient(-5, -5, 1, 0, 0, 20);
      g.addColorStop(0, '#fffdf2'); g.addColorStop(1, '#e8dcae');
      c.fillStyle = g; c.strokeStyle = '#a8965c'; c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(0, 0, 19, 12, 0, 0, TAU); c.fill(); c.stroke();
      c.save(); c.beginPath(); c.ellipse(0, 0, 19, 12, 0, 0, TAU); c.clip();
      c.strokeStyle = 'rgba(168,150,92,0.45)'; c.lineWidth = 1;
      for (let k = -24; k < 24; k += 5) { c.beginPath(); c.moveTo(k, -14); c.lineTo(k + 10, 14); c.stroke(); c.beginPath(); c.moveTo(k + 10, -14); c.lineTo(k, 14); c.stroke(); }
      c.restore(); c.restore();
    } else if (kind === 'latex') {
      c.fillStyle = '#6b4a2e'; c.strokeStyle = '#2e1e12'; c.lineWidth = 1.6;
      W5.rr(c, -24, -24, 16, 48, 4); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(46,30,18,0.7)'; c.lineWidth = 1;
      for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(-21 + k * 3.5, -22); c.lineTo(-20 + k * 3.5, 22); c.stroke(); }
      c.strokeStyle = '#f6f3ea'; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(-24, -14); c.lineTo(-8, -4); c.stroke();
      const cyc = (t * 0.75) % 1;
      const grow = clamp01(cyc / 0.55), fall = clamp01((cyc - 0.55) / 0.3);
      const dx = -6, dy = -3 + fall * 22, dr = 2 + grow * 2.8;
      c.fillStyle = '#fbf8ee';
      c.beginPath(); c.arc(dx + fall * 4, dy, dr, 0, TAU); c.fill();
      if (fall === 0) { c.beginPath(); c.moveTo(dx - dr, dy); c.lineTo(dx, dy - dr * 2.1); c.lineTo(dx + dr, dy); c.fill(); }
      c.fillStyle = '#8a6440'; c.strokeStyle = '#2e1e12';
      c.beginPath(); c.moveTo(-6, 16); c.quadraticCurveTo(6, 30, 20, 16); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#fbf8ee';
      c.beginPath(); c.ellipse(7, 17, 11.5, 2.6 + 0.4 * Math.sin(t * 3), 0, 0, TAU); c.fill();
    } else if (kind === 'bag') {
      c.rotate(Math.sin(t * 2.1) * 0.08);
      c.fillStyle = 'rgba(214,240,255,0.38)'; c.strokeStyle = 'rgba(235,250,255,0.95)'; c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(-16, -8); c.lineTo(16, -8); c.lineTo(19, 22); c.quadraticCurveTo(0, 26, -19, 22); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-14, -8); c.quadraticCurveTo(-15, -26, -5, -24); c.quadraticCurveTo(-3, -16, -5, -8); c.stroke();
      c.beginPath(); c.moveTo(14, -8); c.quadraticCurveTo(15, -26, 5, -24); c.quadraticCurveTo(3, -16, 5, -8); c.stroke();
      c.strokeStyle = 'rgba(235,250,255,0.5)'; c.lineWidth = 1.1;
      c.beginPath(); c.moveTo(-8, -2); c.lineTo(-4, 14); c.moveTo(6, 0); c.lineTo(9, 16); c.moveTo(-12, 6); c.lineTo(-10, 18); c.stroke();
    } else if (kind === 'nylon') {
      const rot = t * 2.2;
      c.fillStyle = '#c89d66'; c.strokeStyle = '#4a3520'; c.lineWidth = 1.5;
      c.beginPath(); c.ellipse(-14, 0, 5, 19, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#3aa8d0';
      c.fillRect(-14, -14, 28, 28);
      c.save(); c.beginPath(); c.rect(-14, -14, 28, 28); c.clip();
      c.strokeStyle = 'rgba(220,248,255,0.75)'; c.lineWidth = 1.2;
      for (let k = -6; k < 10; k++) {
        const xx = -14 + ((k * 4 + rot * 6) % 32 + 32) % 32;
        c.beginPath(); c.moveTo(xx, -14); c.lineTo(xx - 3, 14); c.stroke();
      }
      c.restore();
      c.strokeStyle = '#1f6d88'; c.lineWidth = 1.3; c.strokeRect(-14, -14, 28, 28);
      c.fillStyle = '#c89d66'; c.strokeStyle = '#4a3520'; c.lineWidth = 1.5;
      c.beginPath(); c.ellipse(14, 0, 5, 19, 0, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = '#8fe3ff'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(14, -10);
      c.quadraticCurveTo(22, -20 + Math.sin(t * 3) * 3, 26, -6 + Math.sin(t * 3 + 1) * 3); c.stroke();
    } else if (kind === 'tire') {
      c.rotate(t * 1.6);
      c.fillStyle = '#2b3136'; c.strokeStyle = '#111a17'; c.lineWidth = 1.6;
      c.beginPath(); c.arc(0, 0, 23, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#3a434a';
      for (let k = 0; k < 14; k++) {
        c.save(); c.rotate(k * TAU / 14);
        c.fillRect(-2.6, -24.5, 5.2, 6); c.restore();
      }
      const g = c.createRadialGradient(-3, -3, 1, 0, 0, 12);
      g.addColorStop(0, '#f1f6f8'); g.addColorStop(1, '#8a989e');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, 11.5, 0, TAU); c.fill();
      c.strokeStyle = '#56656b'; c.lineWidth = 2;
      for (let k = 0; k < 5; k++) { const an = k * TAU / 5; c.beginPath(); c.moveTo(Math.cos(an) * 3, Math.sin(an) * 3); c.lineTo(Math.cos(an) * 10, Math.sin(an) * 10); c.stroke(); }
      c.fillStyle = '#56656b'; c.beginPath(); c.arc(0, 0, 3, 0, TAU); c.fill();
    }
    c.restore();
  }

  function drawCard(c, it, cxC, cyC, w, h, m, a, subA, t) {
    withA(c, a, () => {
      const x0 = cxC - w / 2, y0 = cyC - h / 2;
      c.save();
      c.shadowColor = 'rgba(5,14,11,0.55)'; c.shadowBlur = 12; c.shadowOffsetY = 4;
      c.fillStyle = 'rgba(11,26,21,0.92)';
      W5.rr(c, x0, y0, w, h, 12); c.fill();
      c.restore();
      c.save();
      c.lineWidth = 2.2; c.strokeStyle = it.col;
      W5.rr(c, x0, y0, w, h, 12); c.stroke();
      c.restore();
      const ix = lerp(cxC, x0 + 38, m), iy = lerp(cyC - 26, cyC, m), isc = lerp(1.3, 0.95, m);
      c.save(); c.fillStyle = W5.rgba(it.col, 0.16);
      c.beginPath(); c.arc(ix, iy, 28 * isc, 0, TAU); c.fill(); c.restore();
      icon(c, it.icon, ix, iy, isc, t);
      const nm = it.name(), subs = it.sub();
      const nw = W5.tw(c, nm, 22, false);
      const top = it.side === 0 ? 22 : 20;
      const nx = lerp(cxC - nw / 2, x0 + 76, m), ny = lerp(cyC + 46, y0 + top, m);
      T(c, 1, nm, nx, ny, it.col, 22, 'left', false);
      subs.forEach((sTxt, k) => T(c, subA, sTxt, x0 + 76, y0 + top + 28 * (k + 1), COL.white, 22, 'left', false));
    });
  }

  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 1, 0, 0.4), L('依來源分兩大類：生物體製造 vs 人工石化合成', 'Two Origins: Natural Polymers vs Synthetic Polymers'), COL.yellow);

    /* 分類槽：左天然、右合成 */
    const bA = fin(s, 1, 0.3, 0.5);
    const landFlash = side => {
      let f = 0;
      ITEMS.forEach((it, i) => { if (it.side === side) { const tau = u - (T0(i) + 1.15); if (tau >= 0) f = Math.max(f, Math.exp(-3.5 * tau)); } });
      return f;
    };
    [[0, 40, COL.green, L('天然聚合物（來自生物體）', 'Natural polymers (from life)'), NAT_Y, 72],
     [1, 590, COL.teal, L('合成聚合物（石化人工合成）', 'Synthetic (man-made)'), SYN_Y, 96]].forEach(([side, bx, col, head, ys, hh]) => {
      const fl = landFlash(side);
      withA(c, bA, () => {
        if (fl > 0.02) W5.glow(c, bx + 165, 280, 230, col, 0.16 * fl);
        O3.panel(c, bx, 96, 330, 370, { col, lw: 2.2 + 2.2 * fl, bg: 'rgba(23,51,42,0.72)' });
        T(c, 1, head, bx + 165, 122, col, 22, 'center', false);
        ys.forEach(yy => {
          c.save(); c.setLineDash([6, 6]); c.strokeStyle = W5.rgba(col, 0.35); c.lineWidth = 1.6;
          W5.rr(c, bx + 7, yy, 316, hh, 12); c.stroke(); c.restore();
        });
      });
    });

    /* 中央分類台 */
    const stA = fin(s, 1, 0.5, 0.5);
    let cur = -1;
    ITEMS.forEach((it, i) => { if (u >= T0(i) - 0.05 && u < T0(i) + 0.62) cur = i; });
    withA(c, stA, () => {
      const g = c.createRadialGradient(480, 336, 4, 480, 336, 100);
      g.addColorStop(0, 'rgba(255,224,102,0.22)'); g.addColorStop(1, 'rgba(255,224,102,0)');
      c.fillStyle = g; c.beginPath(); c.ellipse(480, 336, 100, 22, 0, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(255,224,102,0.5)'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(480, 336, 92, 16, 0, 0, TAU); c.stroke();
      const sideCur = cur >= 0 ? ITEMS[cur].side : -1;
      const hk = cur >= 0 ? seg(u, T0(cur) + 0.2, T0(cur) + 0.4) : 0;
      P(c, sideCur === 0 ? 0.4 + 0.6 * hk : 0.4, L('← 生物體製造', '← From life'), 480, 382, COL.green, 22, 'center', false, 214);
      P(c, sideCur === 1 ? 0.4 + 0.6 * hk : 0.4, L('人工合成 →', 'Man-made →'), 480, 430, COL.teal, 22, 'center', false, 214);
    });

    /* 卡片：出現 → 停在分類台 → 沿弧線飛入槽 → 落定回彈＋光暈 */
    ITEMS.forEach((it, i) => {
      const a0 = T0(i);
      if (u < a0) return;
      const sr = slotRect(it);
      const pop = backOut(seg(u, a0, a0 + 0.4));
      const p = ease(seg(u, a0 + 0.62, a0 + 1.15));
      const tau = u - (a0 + 1.15);
      const scx = sr.x + sr.w / 2, scy = sr.y + sr.h / 2;
      let cx = lerp(480, scx, p), cy = lerp(250, scy, p) - 70 * Math.sin(Math.PI * p);
      if (tau > 0) cy += -8 * Math.exp(-6 * tau) * Math.sin(15 * tau);
      const w = lerp(206, sr.w, p), h = lerp(150, sr.h, p);
      const subA = tau > 0 ? ease(seg(tau, 0, 0.35)) : 0;
      if (tau > 0) {
        const gk = Math.exp(-2.6 * tau);
        if (gk > 0.03) {
          W5.glow(c, cx, cy, 120, it.col, 0.35 * gk);
          c.save(); c.globalAlpha *= gk; c.strokeStyle = it.col; c.lineWidth = 6;
          W5.rr(c, cx - w / 2 - 4, cy - h / 2 - 4, w + 8, h + 8, 14); c.stroke(); c.restore();
        }
      }
      c.save();
      if (pop < 1) { c.translate(cx, cy); c.scale(Math.max(0.05, pop), Math.max(0.05, pop)); c.translate(-cx, -cy); }
      drawCard(c, it, cx, cy, w, h, p, clamp01(pop * 1.5), subA, t);
      c.restore();
      /* 停在台上時：往目的槽方向的流動箭頭 */
      if (p < 0.05) {
        const hk = seg(u, a0 + 0.2, a0 + 0.4) * (1 - seg(u, a0 + 0.55, a0 + 0.65));
        if (hk > 0.02) {
          const d = it.side === 0 ? -1 : 1, col = it.side === 0 ? COL.green : COL.teal;
          for (let k = 0; k < 3; k++) {
            const ph = (t * 2.4 + k / 3) % 1;
            const xx = 480 + d * (112 + ph * 26);
            withA(c, hk * Math.sin(ph * Math.PI), () => {
              c.strokeStyle = O3.INK; c.lineWidth = 7; c.lineCap = 'round'; c.lineJoin = 'round';
              c.beginPath(); c.moveTo(xx - d * 7, 236); c.lineTo(xx + d * 5, 250); c.lineTo(xx - d * 7, 264); c.stroke();
              c.strokeStyle = col; c.lineWidth = 4;
              c.beginPath(); c.moveTo(xx - d * 7, 236); c.lineTo(xx + d * 5, 250); c.lineTo(xx - d * 7, 264); c.stroke();
            });
          }
        }
      }
    });

    O3.caption(c, fin(s, 1, 9.2, 0.5), L('分清楚：天然橡膠、蠶絲、棉麻是「天然」；塑膠袋、耐綸、輪胎是「合成」！', 'Natural rubber, silk & cotton are natural; plastics, nylon & tires are synthetic!'), COL.yellow);
  }

  /* ================================================================
     第 2 步：白膠瓶倒立擠壓 → 粗細起伏的膠柱 → 杯底堆丘再攤平；放大鏡：鏈互相滑動
     ================================================================ */
  const BX = 220, BOT = 446, BW = 170, BH = 170, IN_L = BX - BW / 2 + 3, IN_R = BX + BW / 2 - 3, IN_W = IN_R - IN_L;
  const PULSES = [1.3, 2.5, 3.7, 4.9];
  const glueV = u => {
    let v = 0.16 * seg(u, 1.25, 6.0);
    PULSES.forEach(a => { v += 0.21 * ease(seg(u, a, a + 0.9)); });
    return v;
  };
  const glueQn = u => (glueV(u + 0.02) - glueV(u - 0.02)) / 0.04 / 0.38;
  const GLUE_H = 66;           /* 白膠攤平後的高度（px） */
  const NOZ_X = BX + 6, NOZ_Y = 238, VS = 260;

  function glueSurface(u, t) {
    const vb = glueV(u - 0.55);
    const flat = seg(u, 6.6, 8.8);
    let mh = (8 + 18 * clamp01(glueQn(u - 0.5))) * (1 - flat);
    mh = Math.min(mh, 2 + vb * 240);
    const sig = 14 + 18 * Math.min(1, vb * 6) + 10 * flat;
    const layer = Math.max(0, vb * GLUE_H - mh * sig * 1.77 / IN_W);
    const xi = NOZ_X + 2.5 * Math.sin(t * 3);
    return { layer, mh, sig, xi, y: x => BOT - 3 - layer - mh * Math.exp(-Math.pow((x - xi) / sig, 2)) - 0.8 * Math.sin(x * 0.07 + t * 1.3) * Math.min(1, layer / 10) };
  }

  function drawGlueBody(c, sf, alpha, colTop, colBot, t) {
    if (sf.layer + sf.mh < 0.6) return;
    c.save(); c.globalAlpha *= alpha;
    c.beginPath(); c.rect(IN_L, BOT - BH, IN_W, BH - 3); c.clip();
    const yTop = BOT - 3 - sf.layer - sf.mh;
    const g = c.createLinearGradient(0, yTop, 0, BOT);
    g.addColorStop(0, colTop); g.addColorStop(1, colBot);
    c.fillStyle = g;
    c.beginPath(); c.moveTo(IN_L, BOT);
    for (let x = IN_L; x <= IN_R + 0.1; x += 4) c.lineTo(x, sf.y(x));
    c.lineTo(IN_R, BOT); c.closePath(); c.fill();
    /* 平坦液層的立體橢圓液面 */
    if (sf.layer > 4) {
      const ly = BOT - 3 - sf.layer;
      c.fillStyle = 'rgba(255,255,255,0.35)';
      c.beginPath(); c.ellipse(BX, ly, IN_W / 2, 6, 0, 0, TAU); c.fill();
    }
    c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 2;
    c.beginPath();
    for (let x = IN_L; x <= IN_R + 0.1; x += 4) x === IN_L ? c.moveTo(x, sf.y(x)) : c.lineTo(x, sf.y(x));
    c.stroke();
    /* 膠柱落點：盤繞的小圈（黏稠液體堆疊） */
    if (sf.mh > 4) {
      const top = sf.y(sf.xi);
      c.strokeStyle = 'rgba(205,210,200,0.9)'; c.lineWidth = 1.6;
      for (let k = 0; k < 2; k++) {
        c.beginPath();
        c.ellipse(sf.xi, top + 4 + k * 5, sf.sig * (0.35 + 0.2 * k), 2.5, 0, Math.PI * 0.1 + t * 3 * (k ? -1 : 1), Math.PI * 0.9 + t * 3 * (k ? -1 : 1));
        c.stroke();
      }
    }
    c.restore();
  }

  function drawBottle(c, x, y, ang, sq, a) {
    withA(c, a, () => {
      c.save(); c.translate(x, y); c.rotate(ang);
      const bw = 27, pin = sq * 11;
      const g = c.createLinearGradient(-bw, 0, bw, 0);
      g.addColorStop(0, '#d9d6ca'); g.addColorStop(0.35, '#fbfaf4'); g.addColorStop(1, '#cfccc0');
      c.fillStyle = g; c.strokeStyle = '#6d7c78'; c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(-bw + 4, 50);
      c.quadraticCurveTo(-bw, 50, -bw, 44);
      c.quadraticCurveTo(-bw + pin * 2, 0, -bw, -34);
      c.quadraticCurveTo(-bw, -48, -10, -52);
      c.lineTo(10, -52);
      c.quadraticCurveTo(bw, -48, bw, -34);
      c.quadraticCurveTo(bw - pin * 2, 0, bw, 44);
      c.quadraticCurveTo(bw, 50, bw - 4, 50);
      c.closePath(); c.fill(); c.stroke();
      /* 標籤帶隨擠壓變窄 */
      c.save(); c.clip();
      c.fillStyle = '#4dd2ff'; c.fillRect(-bw, -10, bw * 2, 26);
      c.fillStyle = 'rgba(11,26,21,0.25)'; c.fillRect(-bw, 13, bw * 2, 3);
      c.fillStyle = '#f6f3ea';
      c.beginPath(); c.ellipse(-4, 3, 9 - pin * 0.3, 6, 0, 0, TAU); c.fill();
      c.restore();
      c.fillStyle = 'rgba(255,255,255,0.55)';
      W5.rr(c, -bw + 6 + pin * 0.8, -30, 4, 60, 2); c.fill();
      /* 瓶蓋與尖嘴 */
      c.fillStyle = '#ff6b4a'; c.strokeStyle = '#5a1f12'; c.lineWidth = 2;
      W5.rr(c, -13, -66, 26, 15, 4); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-8, -66); c.lineTo(-2.5, -88); c.lineTo(2.5, -88); c.lineTo(8, -66); c.closePath(); c.fill(); c.stroke();
      c.restore();
      /* 擠壓的力箭頭（不畫手） */
      if (sq > 0.05 && Math.abs(ang - Math.PI) < 0.05) {
        withA(c, clamp01(sq * 1.6), () => {
          [-1, 1].forEach(d => {
            const x0 = x + d * 62, x1 = x + d * (32 - sq * 4);
            W5.arrow(c, x0, y, x1, y, 'rgba(11,26,21,0.9)', 8, 16);
            W5.arrow(c, x0, y, x1, y, COL.yellow, 4.5, 13);
          });
        });
      }
    });
  }

  function drawGlueStream(c, u, t, surfAt) {
    const yTopFront = NOZ_Y + Math.max(0, VS * (u - 6.0));
    const yFront = NOZ_Y + VS * (u - 1.25);
    if (u < 1.25 || yTopFront > 440) return;
    const left = [], right = [];
    let yEnd = NOZ_Y;
    for (let y = yTopFront; y <= 446; y += 3) {
      const tt = u - (y - NOZ_Y) / VS;
      const sx = NOZ_X + 3 * Math.sin(t * 2.6 - y * 0.035) * clamp01((y - NOZ_Y) / 60);
      if (y > yFront || y > surfAt(sx) + 2) break;
      let w = 4 + 12 * clamp01(glueQn(tt));
      w *= 1 + 0.12 * Math.sin(y * 0.18 - t * 9);
      if (u > 6.0) w *= clamp01((y - yTopFront) / 40) * 0.8 + 0.2;
      left.push({ x: sx - w / 2, y }); right.push({ x: sx + w / 2, y });
      yEnd = y;
    }
    if (left.length < 2) return;
    c.save();
    const g = c.createLinearGradient(NOZ_X - 8, 0, NOZ_X + 8, 0);
    g.addColorStop(0, '#d8d6cc'); g.addColorStop(0.4, '#fdfcf6'); g.addColorStop(1, '#cbc8bc');
    c.fillStyle = g; c.strokeStyle = 'rgba(120,128,120,0.7)'; c.lineWidth = 1.2;
    c.beginPath();
    left.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y));
    for (let i = right.length - 1; i >= 0; i--) c.lineTo(right[i].x, right[i].y);
    c.closePath(); c.fill(); c.stroke();
    if (yEnd < yFront - 2 || true) {
      const lp = left[left.length - 1], rp = right[right.length - 1];
      c.fillStyle = '#f4f3ec';
      c.beginPath(); c.ellipse((lp.x + rp.x) / 2, rp.y, Math.max(2, (rp.x - lp.x) / 2 + 1), 3, 0, 0, TAU); c.fill();
    }
    c.restore();
  }

  function drawStep2(c, s) {
    O3.backdrop(c, { bench: 446 });
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 2, 0, 0.4), L('白膠含長鏈「聚乙烯醇（PVA）」：分子鏈彼此滑動而能流動', 'White glue contains long PVA chains that slide past each other'), COL.teal);

    /* 瓶子：桌上直立 → 翻轉倒立到杯口上方 → 擠壓 → 翻回放下 */
    const pIn = ease(seg(u, 0.15, 1.15)), pOut = ease(seg(u, 6.35, 7.4));
    const bx = lerp(lerp(76, BX + 6, pIn), 76, pOut);
    const by = lerp(lerp(392, 150, pIn), 392, pOut) - 46 * Math.sin(Math.PI * pIn) - 46 * Math.sin(Math.PI * pOut);
    const ang = Math.PI * pIn * (1 - pOut);
    const sq = u > 1.1 && u < 6.2 ? clamp01(glueQn(u + 0.12) * 1.05) : 0;

    const sf = glueSurface(u, t);
    drawGlueStream(c, u, t, sf.y);
    drawGlueBody(c, sf, 1, 'rgba(252,251,245,0.97)', 'rgba(222,222,210,0.97)', t);
    O3.beaker(c, BX, BOT, BW, BH, { level: 0 });
    drawBottle(c, bx, by + (pIn >= 1 && pOut <= 0 ? Math.sin(t * 4) * 1.5 : 0), ang, sq, 1);
    T(c, 1, L('白膠（PVA 水溶液）', 'White glue (PVA)'), BX, 470, COL.white, 22, 'center', false);

    /* 右側放大鏡：長鏈各自漂移、互相滑過 */
    const lk = ease(seg(u, 1.8, 2.6));
    const LX = 650, LY = 240, LR = 140;
    const offs = VEL.map((v, i) => v * u * 0.9 + 40 * Math.sin(u * 0.4 + i));
    const fld = chainField(LX, LY, LR, t, offs, 40, 3);
    O3.loupe(c, LX, LY, LR, lk, cc => {
      fld.draw(cc, ease(seg(u, 2.8, 3.4)));
    }, { from: [BX + 6, Math.min(sf.y(BX + 6), 420) - 4], rim: COL.teal });

    P(c, fin(s, 2, 3.0, 0.5), L('微觀：長鏈分子彼此滑動，沒有橫橋綁住', 'Long chains slide freely, no cross-links'), LX, 418, COL.teal, 22, 'center', false, 520);
    O3.caption(c, fin(s, 2, 7.8, 0.5), L('還沒加硼砂前，長鏈像滑溜的麵條互相滑開，所以白膠仍是會流動的液體。', 'Before borax, the long PVA chains slide past one another like wet noodles.'), COL.yellow);
  }

  /* ================================================================
     第 3 步：沿玻棒倒硼砂水 → 攪拌（旋渦） → 變稠 → 史萊姆包住玻棒被拉起
     ================================================================ */
  const ST_A = 3.6, ST_B = 7.6;                 /* 攪拌起訖 */
  const stirTheta = u => {
    const D = ST_B - ST_A, tau = clamp01((u - ST_A) / D) * D;
    return 5.2 * (tau - 0.32 * tau * tau / D);
  };
  const BR_A = 3.9, BR_B = 7.3;
  const slideT3 = u => {
    if (u <= BR_A) return u;
    const D = BR_B - BR_A, p = clamp01((u - BR_A) / D);
    return BR_A + D * (1 - Math.pow(1 - p, 4)) / 4;
  };
  const BRIDGES3 = [];
  for (let j = 0; j < 11; j++) BRIDGES3.push({ ri: [1, 3, 0, 2, 4, 1, 3, 2, 0, 4, 2][j], xf: hash(j * 7 + 3), tau: BR_A + j * 0.3 });

  function drawSlimeColumn(c, xT, yT, xB, yB, R1, R1v, R2, R2v, neck, floorY, t, a, seed) {
    if (a <= 0.02) return;
    const top = Math.min(yT - R1v, yB - R2v), bot = Math.min(floorY, yB + R2v);
    const rightPts = [], leftPts = [];
    const n = 4;
    for (let y = top; y <= bot + 0.1; y += 3) {
      const w1 = R1 * Math.sqrt(Math.max(0, 1 - Math.pow((y - yT) / R1v, 2)));
      const w2 = R2 * Math.sqrt(Math.max(0, 1 - Math.pow((y - yB) / R2v, 2)));
      const wn = (y >= yT && y <= yB) ? neck : 0;
      let w = Math.pow(Math.pow(w1, n) + Math.pow(w2, n) + Math.pow(wn, n), 1 / n);
      w *= 1 + 0.035 * Math.sin(y * 0.11 + t * 2.6 + seed);
      const k = yB > yT ? clamp01((y - yT) / (yB - yT)) : 0.5;
      const ax = lerp(xT, xB, k);
      if (w < 0.5) continue;
      rightPts.push({ x: ax + w, y }); leftPts.push({ x: ax - w, y });
    }
    if (rightPts.length < 3) return;
    const pts = rightPts.concat(leftPts.reverse());
    O3.slimeGoo(c, pts, { a, bubbles: 7, seed, shine: t * 1.3 });
  }

  function drawStep3(c, s) {
    O3.backdrop(c, { bench: 446 });
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 3, 0, 0.4), L('加入硼砂水攪拌：硼砂在長鏈分子之間「搭橋」連成網狀！', 'Add Borax & Stir: Borax builds cross-link bridges between chains!'), COL.yellow);

    const appP = ease(seg(u, 0.2, 0.9));
    const pourP = ease(seg(u, 0.9, 2.8));
    const pourA = 1 - ease(seg(u, 2.9, 3.3));
    const gel = ease(seg(u, 4.6, 7.4));
    const lift = ease(seg(u, 7.8, 9.4));
    const th = stirTheta(u);
    const stirOn = seg(u, ST_A - 0.1, ST_A + 0.3) * (1 - seg(u, ST_B - 0.4, ST_B));

    const liqH = (GLUE_H + 14 * pourP) * (1 - 0.84 * gel);
    const surfY = BOT - 3 - liqH;

    /* 玻棒位置：倒液姿勢 → 攪拌姿勢（底端畫橢圓）→ 拉起 */
    const rodPour = { tx: BX - 80, ty: 180, bx: BX + 30, by: BOT - 16 };
    const trans = ease(seg(u, 3.15, ST_A));
    const rr = 34 * (1 - 0.55 * gel);
    const stipX = BX + rr * Math.cos(th), stipY = BOT - 22 + 6 * Math.sin(th) - 100 * lift;
    const stopX = BX - 20 + 8 * Math.cos(th), stopY = 196 + 3 * Math.sin(th) - 100 * lift;
    const rTop = { x: lerp(rodPour.tx, stopX, trans), y: lerp(rodPour.ty, stopY, trans) };
    const rTip = { x: lerp(rodPour.bx, stipX, trans), y: lerp(rodPour.by, stipY, trans) };

    /* 1. 倒液（含玻棒）——AGENTS 3.2：左上順時針、尖脣貼棒、水平液面、液流貼棒 */
    if (pourA > 0.02) {
      O3.pourAlongRod(c, {
        rod: rodPour, uLip: 0.16, kind: 'beaker', R: 28, H: 80,
        fill0: 0.5, fill1: 0.0,
        approachP: appP, pourP, a: pourA,
        from: { x: 70, y: 170, ang: 0.2 },
        colTop: 'rgba(130,225,255,0.9)', col: 'rgba(77,195,245,0.84)',
        meniscusCol: 'rgba(225,250,255,0.65)',
        surfY, t
      });
      P(c, pourA, L('硼砂水溶液', 'Borax solution'), 96, 118, COL.teal, 22, 'center', false, 190);
    }
    if (u > 2.85) O3.glassRod(c, rTop.x, rTop.y, rTip.x, rTip.y, { a: 1 });

    /* 2. 杯中液體：白膠＋藍色硼砂水 → 攪勻 → 變稠、析出凝膠，剩下清水 */
    const sf = { layer: liqH, mh: 0, sig: 1, xi: BX, y: x => surfY + 1.2 * (1 - gel) * Math.sin(x * 0.09 + t * 4) * stirOn };
    const milk = 1 - gel;
    const topCol = 'rgba(' + Math.round(lerp(252, 200, gel)) + ',' + Math.round(lerp(251, 236, gel)) + ',' + Math.round(lerp(245, 240, gel)) + ',' + lerp(0.95, 0.32, gel).toFixed(3) + ')';
    const botCol = 'rgba(' + Math.round(lerp(222, 170, gel)) + ',' + Math.round(lerp(222, 220, gel)) + ',' + Math.round(lerp(210, 230, gel)) + ',' + lerp(0.95, 0.38, gel).toFixed(3) + ')';
    drawGlueBody(c, sf, 1, topCol, botCol, t);

    c.save();
    c.beginPath(); c.rect(IN_L, surfY - 10, IN_W, BOT - surfY + 7); c.clip();
    /* 藍色硼砂水團：倒入時在棒底擴散，攪拌時被捲成螺旋而消失 */
    const plume = pourP * (1 - seg(u, ST_A, 5.4));
    if (plume > 0.02) {
      const pg = c.createRadialGradient(BX + 28, BOT - 22, 2, BX + 28, BOT - 22, 16 + 46 * pourP);
      pg.addColorStop(0, 'rgba(77,195,245,' + (0.55 * plume).toFixed(3) + ')');
      pg.addColorStop(1, 'rgba(77,195,245,0)');
      c.fillStyle = pg; c.fillRect(IN_L, surfY, IN_W, BOT - surfY);
    }
    /* 液面橢圓＋旋渦螺旋紋 */
    const ry = 8;
    c.fillStyle = 'rgba(255,255,255,' + (0.28 * milk + 0.12).toFixed(3) + ')';
    c.beginPath(); c.ellipse(BX, surfY, IN_W / 2, ry, 0, 0, TAU); c.fill();
    if (stirOn > 0.02) {
      for (let arm = 0; arm < 3; arm++) {
        c.save(); c.globalAlpha *= stirOn * (1 - 0.6 * gel);
        c.strokeStyle = arm === 0 && plume > 0.05 ? 'rgba(77,195,245,0.85)' : 'rgba(150,160,150,0.75)';
        c.lineWidth = 2;
        c.beginPath();
        for (let q = 0; q <= 24; q++) {
          const rho = 0.12 + 0.82 * q / 24;
          const an = th + arm * TAU / 3 + rho * 3.2;
          const xx = BX + Math.cos(an) * rho * IN_W / 2, yy = surfY + Math.sin(an) * rho * ry;
          q ? c.lineTo(xx, yy) : c.moveTo(xx, yy);
        }
        c.stroke(); c.restore();
      }
      /* 漩渦中心微凹 */
      c.fillStyle = 'rgba(11,26,21,' + (0.12 * stirOn * milk).toFixed(3) + ')';
      c.beginPath(); c.ellipse(BX, surfY + 1, 16, 3.5, 0, 0, TAU); c.fill();
    }
    /* 越攪越稠：一塊塊凝膠被捲向玻棒 */
    for (let j = 0; j < 7; j++) {
      const tj = 4.3 + j * 0.36;
      const al = seg(u, tj, tj + 0.4) * (1 - seg(u, 6.9, 7.6));
      if (al <= 0.02) continue;
      const pr = seg(u, tj, tj + 2.4);
      const an = th * 0.92 + j * 0.9;
      const rho = lerp(0.85, 0.15, pr) * IN_W / 2;
      const lx = rTip.x + Math.cos(an) * rho * 0.9, ly = lerp(surfY + 12, BOT - 18, 0.25 + 0.6 * hash(j * 3 + 1)) + Math.sin(an) * 5;
      const lr = 6 + 7 * pr;
      const pts = [];
      for (let k = 0; k < 9; k++) {
        const aa = k * TAU / 9, rv = lr * (1 + 0.18 * Math.sin(k * 2.3 + j + t * 2));
        pts.push({ x: lx + Math.cos(aa) * rv * 1.3, y: Math.min(BOT - 5, ly + Math.sin(aa) * rv * 0.8) });
      }
      O3.slimeGoo(c, pts, { a: al, lw: 1.6 });
    }
    c.restore();

    /* 3. 史萊姆團：包住玻棒底端；拉起時上團連著杯底團，中間有頸部與拉絲 */
    const gA = seg(gel, 0.05, 0.3);
    if (gA > 0.02) {
      const R2 = 16 + 50 * Math.sqrt(gel) - 12 * lift, R2v = 14 + 34 * Math.sqrt(gel) - 10 * lift;
      const xB = lerp(BX, rTip.x, 0.55 * (1 - lift) + 0.2 * lift), yB = BOT - 4 - R2v * 0.72;
      const R1 = 16 + 12 * gel + 12 * lift, R1v = 14 + 10 * gel + 16 * lift;
      const neck = lerp(Math.min(R1, R2) * 0.9, 8 + 1.5 * Math.sin(t * 2.2), lift);
      const xT = rTip.x, yT = Math.min(rTip.y - 4, yB - 2);
      /* 拉絲 */
      if (lift > 0.35) {
        const sa = seg(lift, 0.35, 0.8);
        for (let k = 0; k < 3; k++) {
          const off = (k - 1) * (12 + 4 * k) + 4 * Math.sin(t * 1.8 + k);
          const y0 = yT + R1v * 0.75, y1 = yB - R2v * 0.55;
          const x0 = xT + off * 0.6, x1 = xB + off * 1.4;
          const sag = 10 * Math.sin(t * 1.5 + k * 2) + off * 0.5;
          withA(c, sa * 0.85, () => {
            c.strokeStyle = 'rgba(18,96,90,0.85)'; c.lineWidth = 3.6 - k * 0.6;
            c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + sag, (y0 + y1) / 2, x1, y1); c.stroke();
            c.strokeStyle = 'rgba(170,245,222,0.9)'; c.lineWidth = 1.8 - k * 0.3;
            c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + sag, (y0 + y1) / 2, x1, y1); c.stroke();
          });
        }
      }
      drawSlimeColumn(c, xT, yT, xB, yB, R1, R1v, R2, R2v, neck, BOT - 4, t, gA, 11);
    }

    O3.beaker(c, BX, BOT, BW, BH, { level: 0 });
    T(c, 1, L('反應燒杯', 'Reaction beaker'), BX, 470, COL.white, 22, 'center', false);

    /* 宏觀階段提示 */
    const lab1 = seg(u, ST_A, ST_A + 0.4) * (1 - seg(u, 7.6, 7.9));
    const lab2 = seg(u, 7.9, 8.3);
    P(c, lab1, L('玻棒攪拌：越攪越稠', 'Stir: it thickens'), 360, 214, COL.coral, 22, 'center', false, 260);
    P(c, lab2, L('拉起來：會牽絲、有彈性', 'Lift: stretchy strands'), 360, 214, COL.green, 22, 'center', false, 290);

    /* 右側放大鏡：硼砂 B 一顆顆出現 → 在相鄰鏈之間搭橋 → 鏈被拉近、擺幅變小 */
    const LX = 650, LY = 236, LR = 140;
    const crossK = ease(seg(u, BR_A, BR_B));
    const sT = slideT3(u);
    const offAt = (i, uu) => VEL[i] * 0.55 * slideT3(uu) + 40 * Math.sin(Math.min(uu, BR_A) * 0.4 + i);
    const offs = VEL.map((v, i) => offAt(i, u));
    void sT;
    const fld = chainField(LX, LY, LR, t, offs, 40 - 8 * crossK, 3 * (1 - 0.75 * crossK));
    O3.loupe(c, LX, LY, LR, 1, cc => {
      fld.draw(cc, 0);
      BRIDGES3.forEach((b, j) => {
        const offA = offAt(b.ri, b.tau), offB = offAt(b.ri + 1, b.tau);
        let sA = null, sB = null;
        const X = LX + (b.xf - 0.5) * 1.3 * LR;
        for (let tr = 0; tr < 26; tr++) {
          const d = (tr % 2 ? -1 : 1) * Math.ceil(tr / 2) * 9;
          const a1 = X + d - LX - offA, b1 = X + d - LX - offB;
          if (fld.inSeg(b.ri, a1) && fld.inSeg(b.ri + 1, b1)) { sA = a1; sB = b1; break; }
        }
        if (sA === null) return;
        const pA = fld.pos(b.ri, sA), pB = fld.pos(b.ri + 1, sB);
        const mx = (pA.x + pB.x) / 2, my = (pA.y + pB.y) / 2;
        const kb = seg(u, b.tau, b.tau + 0.35);
        if (kb < 1) {
          /* 硼砂粒子游進來 */
          const ap = seg(u, b.tau - 1.6, b.tau - 1.3);
          if (ap > 0.02) {
            const ea = Math.PI * (0.85 + 0.6 * hash(j * 11 + 2));
            const ex = LX + Math.cos(ea) * (LR + 12), ey = LY + Math.sin(ea) * (LR + 12);
            const mp = ease(seg(u, b.tau - 1.5, b.tau));
            const wob = 10 * (1 - mp);
            const bx = lerp(ex, mx, mp) + wob * Math.sin(t * 5 + j), by = lerp(ey, my, mp) + wob * Math.cos(t * 4.3 + j * 2);
            withA(cc, ap * (1 - kb), () => {
              W5.glow(cc, bx, by, 18, B_COL, 0.5);
              W5.ball(cc, bx, by, 7.5, B_COL);
            });
          }
        }
        if (kb > 0) {
          if (kb < 1) W5.glow(cc, mx, my, 30 * (1 - kb) + 10, COL.yellow, 0.6 * (1 - kb));
          O3.crossBridge(cc, pA.x, pA.y, pB.x, pB.y, B_COL, kb);
        }
      });
    }, { from: [BX, BOT - 48], rim: COL.coral });

    P(c, fin(s, 3, 2.6, 0.5), L('● 硼砂（B）在鏈與鏈之間搭起「交聯橋」', '● Borax (B) bridges link the chains'), LX, 418, B_COL, 22, 'center', false, 560);
    O3.caption(c, fin(s, 3, 9.0, 0.5), L('長鏈分子被連結成網狀結構，不容易滑開，就變成有彈性的史萊姆！', 'Linked into a 3D network, the chains resist sliding and become stretchy slime!'), COL.green);
  }

  /* ================================================================
     第 4 步：慢拉（頸縮、越拉越長、鏈滑動再搭橋） vs 快拉（橋拉直、斷裂回彈）
     ================================================================ */
  function clampBody(c, x, y, dir, h) {
    const d = dir < 0 ? -1 : 1;
    c.save();
    c.fillStyle = '#c8d5d8'; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
    W5.rr(c, d < 0 ? x - 18 : x - 4, y - h / 2, 22, h, 5); c.fill(); c.stroke();
    c.fillStyle = '#526468';
    W5.rr(c, d < 0 ? x - 28 : x + 16, y - 9, 12, 18, 3); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(11,26,21,0.45)'; c.lineWidth = 1.6;
    [-12, -4, 4, 12].forEach(dy => {
      c.beginPath(); c.moveTo(x + (d < 0 ? -13 : 1), y + dy); c.lineTo(x + (d < 0 ? -3 : 11), y + dy); c.stroke();
    });
    c.fillStyle = 'rgba(255,255,255,0.5)';
    W5.rr(c, d < 0 ? x - 15 : x - 1, y - h / 2 + 3, 3, h - 6, 1.5); c.fill();
    c.restore();
  }
  function forceArrow(c, x, y, dir, len, col, t, spd) {
    if (len < 6) return;
    const x0 = x + dir * 32, x1 = x0 + dir * len;
    W5.arrow(c, x0, y, x1, y, 'rgba(11,26,21,0.88)', 10, 19);
    W5.arrow(c, x0, y, x1, y, col, 5.5, 15);
    for (let k = 0; k < 2; k++) {
      const ph = (t * spd + k * 0.5) % 1;
      const xx = lerp(x0 + dir * 4, x1 - dir * 14, ph);
      withA(c, Math.sin(ph * Math.PI) * 0.9, () => {
        c.strokeStyle = '#ffffff'; c.lineWidth = 2.2; c.lineCap = 'round';
        c.beginPath(); c.moveTo(xx - dir * 4, y - 4); c.lineTo(xx, y); c.lineTo(xx - dir * 4, y + 4); c.stroke();
      });
    }
  }
  function stripPts(xl, xr, cy, he, hm, sag) {
    const xc = (xl + xr) / 2, half = (xr - xl) / 2;
    const top = [], bot = [];
    const N = 24;
    for (let i = 0; i <= N; i++) {
      const x = xl + (xr - xl) * i / N, q = Math.abs(x - xc) / half;
      const h = hm + (he - hm) * Math.pow(q, 2.2);
      const yc = cy + sag * (1 - q * q);
      top.push({ x, y: yc - h }); bot.push({ x, y: yc + h });
    }
    return { pts: top.concat(bot.reverse()), topAt: x => { const q = Math.abs(x - xc) / half; return cy + sag * (1 - q * q) - (hm + (he - hm) * Math.pow(q, 2.2)); } };
  }

  /* 小放大鏡：三條鏈＋硼砂橋 */
  function miniChains(c, cx, cy, r, offs, dys, t) {
    const rows = [-30, 0, 30];
    const pos = (i, s) => ({ x: cx + s + offs[i], y: cy + rows[i] + dys[i] + 5 * Math.sin(0.075 * s + i * 2) + 1.5 * Math.sin(0.15 * s - t * 2.5 + i) });
    for (let i = 0; i < 3; i++) {
      const pts = [];
      for (let x = cx - r - 12; x <= cx + r + 12; x += 6) pts.push(pos(i, x - cx - offs[i]));
      O3.polymerChain(c, pts, CH_COLS[i + 1], 4);
      const sMin = -r - 20 - offs[i];
      for (let s0 = Math.ceil(sMin / 18) * 18; s0 < sMin + 2 * r + 40; s0 += 18) {
        const p = pos(i, s0); W5.ball(c, p.x, p.y, 3.6, CH_COLS[i + 1]);
      }
    }
    return pos;
  }
  function miniBridge(c, A, B, k, taut, t, strain) {
    if (k <= 0.02) return;
    const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
    const dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1;
    const slack = 7 * (1 - taut) * Math.sin(t * 3 + A.x * 0.05);
    const qx = mx + (-dy / len) * slack, qy = my + (dx / len) * slack;
    const col = O3.mixHex('#ffffff', '#ff4d4d', clamp01(strain));
    c.save(); c.globalAlpha *= Math.min(1, k * 1.3); c.lineCap = 'round';
    const ex0 = lerp(mx, A.x, ease(k)), ey0 = lerp(my, A.y, ease(k)), ex1 = lerp(mx, B.x, ease(k)), ey1 = lerp(my, B.y, ease(k));
    [[O3.INK, 6.5 - 1.5 * taut], [col, 3.2 - 1 * taut]].forEach(([cl, lw]) => {
      c.strokeStyle = cl; c.lineWidth = lw;
      c.beginPath(); c.moveTo(ex0, ey0); c.quadraticCurveTo(qx, qy, ex1, ey1); c.stroke();
    });
    if (strain > 0.3) W5.glow(c, mx, my, 16, '#ff4d4d', 0.4 * strain);
    W5.ball(c, mx, my, 5.5, B_COL);
    c.restore();
  }

  function slimeMaterial(xl, xr, cy, he, hm, sag, t, a, shift) {
    const sp = stripPts(xl, xr, cy, he, hm, sag);
    const xc = (xl + xr) / 2, half = (xr - xl) / 2;
    const hls = [];
    [-0.62, -0.24, 0.24, 0.62].forEach((f, k) => {
      const x = xc + f * half;
      hls.push({ x, y: sp.topAt(x) + 4.5, rx: 10 + 4 * Math.sin(t * 2 + k), ry: 2.2, rot: 0, a: 0.55 });
    });
    const fl = ((t * 0.35 + shift) % 1) * 2 - 1;
    const fx = xc + fl * half * 0.9;
    hls.push({ x: fx, y: sp.topAt(fx) + 5, rx: 16, ry: 2.8, rot: 0, a: 0.75 * Math.sin((fl + 1) / 2 * Math.PI) });
    return { pts: sp.pts, hls };
  }

  function drawRowFrame(c, cy, col, title, sub, gaugeTitle, a) {
    O3.panel(c, 42, cy - 90, 876, 182, { col, bg: 'rgba(23,51,42,0.78)', a });
    T(c, a, title, 66, cy - 64, col, 22, 'left', false);
    T(c, a, sub, 604, cy - 64, COL.white, 22, 'right', false);
    T(c, a, gaugeTitle, 850, cy - 64, COL.dim, 22, 'center', false);
  }

  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 4, 0, 0.4), L('史萊姆的雙重脾氣：慢慢拉會變長，用力猛拉會斷掉！', 'Slime Behavior: Stretches When Pulled Slowly, Snaps When Yanked!'), COL.yellow);
    const XC = 330;

    /* ── 上排：慢慢拉 ── */
    const cyS = 178;
    const aS = fin(s, 4, 0.3, 0.4);
    drawRowFrame(c, cyS, COL.green, L('① 慢慢拉', '1. Pull slowly'), L('交聯網有時間伸展重排 ➔ 越拉越長！', 'Time to rearrange: it stretches'), L('拉的速度', 'Pull speed'), aS);
    withA(c, aS, () => {
      const p = seg(u, 0.6, 10.2);
      const span = 150 + 232 * (0.45 * p + 0.55 * ease(p)) + 2.5 * Math.sin(t * 2.2) * seg(u, 9.8, 10.6);
      const xl = XC - span / 2, xr = XC + span / 2;
      const hm = Math.max(5, 22 * Math.pow(150 / span, 1.8)), sag = 7 * (span - 150) / 232;
      const mat = slimeMaterial(xl, xr, cyS + 4, 26, hm, sag, t, 1, 0);
      O3.slimeGoo(c, mat.pts, { hls: mat.hls, bubbles: 6, seed: 3 });
      clampBody(c, xl, cyS + 4, -1, 58); clampBody(c, xr, cyS + 4, 1, 58);
      forceArrow(c, xl, cyS + 4, -1, 36, COL.green, t, 0.9);
      forceArrow(c, xr, cyS + 4, 1, 36, COL.green, t, 0.9);

      /* 小放大鏡：鏈慢慢滑過彼此，橋放開後在新位置重新搭上 */
      const MX = 700, MY = cyS + 2, MR = 60;
      const vel = [-7, 0, 7];
      O3.loupe(c, MX, MY, MR, 1, cc => {
        const offs = vel.map(v => v * u);
        const pos = miniChains(cc, MX, MY, MR, offs, [0, 0, 0], t);
        const Pc = 2.4;
        [[0, 0], [0, 1.2], [1, 0.6], [1, 1.8]].forEach(([ri, ph], b) => {
          const n = Math.floor((u + ph) / Pc), tn = n * Pc - ph, q = (u - tn) / Pc;
          const xb = MX + (hash(n * 7 + b * 13) - 0.5) * 56 + (b % 2 ? 18 : -18);
          const dt = u - tn;
          const A = pos(ri, xb + vel[ri] * dt - MX - offs[ri]);
          const B = pos(ri + 1, xb + vel[ri + 1] * dt - MX - offs[ri + 1]);
          if (q < 0.8) {
            const k = seg(q, 0, 0.12);
            if (k < 1) W5.glow(cc, (A.x + B.x) / 2, (A.y + B.y) / 2, 16, COL.yellow, 0.7 * (1 - k));
            miniBridge(cc, A, B, k, 0.2, t, clamp01((q - 0.4) / 0.4) * 0.5);
          } else {
            const r2 = seg(q, 0.8, 1);
            const bx = lerp((A.x + B.x) / 2, A.x, r2 * 0.5), by = lerp((A.y + B.y) / 2, A.y + 10, r2);
            withA(cc, 1 - r2, () => {
              cc.strokeStyle = 'rgba(255,255,255,0.8)'; cc.lineWidth = 2.4;
              cc.beginPath(); cc.moveTo(A.x, A.y); cc.lineTo(bx, by); cc.stroke();
              W5.ball(cc, bx, by, 5.5, B_COL);
            });
          }
        });
      }, { rim: COL.green, handle: false });
      T(c, 1, L('鏈滑動、重新搭橋', 'Slide & re-bridge'), MX, cyS + 78, COL.green, 22, 'center', false);
      O3.slimeSpeedDial(c, 850, cyS + 10, 44, 0.16 + 0.03 * Math.sin(t * 2.6), { label: L('慢', 'Slow'), col: COL.green });
    });

    /* ── 下排：用力快拉 ── */
    const cyF = 372;
    const aF = fin(s, 4, 0.8, 0.4);
    drawRowFrame(c, cyF, COL.coral, L('② 用力快拉', '2. Yank fast'), L('分子鏈來不及滑移 ➔ 當場斷成兩截！', 'No time to slide: it snaps!'), L('拉的速度', 'Pull speed'), aF);
    const Y0 = 3.6, Y1 = 4.15;
    const yp = seg(u, Y0, Y1), yk = yp * yp;
    const snapped = u >= Y1, ts = u - Y1;
    withA(c, aF, () => {
      const yC = cyF + 6, floorY = cyF + 66;
      c.save(); c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(70, floorY); c.lineTo(600, floorY); c.stroke(); c.restore();
      let gaugeK;
      if (!snapped) {
        const span = 150 + 120 * yk + 1.5 * Math.sin(t * 2) * (1 - yp);
        const xl = XC - span / 2, xr = XC + span / 2;
        const tremble = yp > 0.6 ? 1.2 * Math.sin(t * 60) : 0;
        const mat = slimeMaterial(xl, xr, yC + tremble, 26, 24 - 8 * yk, 2, t, 1, 0.5);
        O3.slimeGoo(c, mat.pts, { hls: mat.hls, bubbles: 5, seed: 8 });
        if (yp > 0.5) {
          withA(c, seg(yp, 0.5, 1), () => {
            c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.4;
            for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(XC - 14, yC + k * 7); c.lineTo(XC + 14, yC + k * 7 + 2); c.stroke(); }
          });
        }
        clampBody(c, xl, yC, -1, 58); clampBody(c, xr, yC, 1, 58);
        const al = 18 + 62 * seg(u, Y0 - 0.15, Y0 + 0.1);
        forceArrow(c, xl, yC, -1, al, COL.coral, t, yp > 0 ? 3.2 : 0.8);
        forceArrow(c, xr, yC, 1, al, COL.coral, t, yp > 0 ? 3.2 : 0.8);
        if (u < Y0 - 0.3) {
          withA(c, seg(u, 1.3, 1.7) * (0.6 + 0.4 * Math.sin(t * 5)), () => T(c, 1, L('預備…', 'Ready…'), XC, yC - 46, COL.dim, 22, 'center', false));
        }
        gaugeK = 0.04 + 0.92 * ease(seg(u, Y0 - 0.1, Y0 + 0.25));
      } else {
        const ext = 26 * (1 - Math.exp(-6 * ts));
        const half = 135 + ext;
        const xl = XC - half, xr = XC + half;
        /* 碎片：從斷口飛出，落在桌面 */
        for (let j = 0; j < 7; j++) {
          const vx = (hash(j * 5 + 1) - 0.5) * 300, vy = -90 - 150 * hash(j * 5 + 2), g = 760;
          const rr0 = 2.6 + 3.4 * hash(j * 5 + 3);
          let x = XC + vx * ts, y = yC + vy * ts + 0.5 * g * ts * ts;
          const tLand = (-vy + Math.sqrt(vy * vy + 2 * g * (floorY - rr0 - yC))) / g;
          let flat = 0;
          if (ts > tLand) { x = XC + vx * tLand; y = floorY - rr0 * 0.6; flat = 1; }
          const pts = [];
          for (let k = 0; k < 7; k++) {
            const aa = k * TAU / 7;
            pts.push({ x: x + Math.cos(aa) * rr0 * (1 + 0.5 * flat), y: y + Math.sin(aa) * rr0 * (1 - 0.45 * flat) });
          }
          O3.slimeGoo(c, pts, { lw: 1.2, hls: [{ x: x - rr0 * 0.3, y: y - rr0 * 0.35, rx: rr0 * 0.35, ry: rr0 * 0.25, a: 0.7 }] });
        }
        /* 兩截回彈（阻尼振盪）＋斷口拉絲 */
        const Ls = Math.max(36, 56 + (135 - 56) * Math.exp(-5 * ts) * Math.cos(12 * ts));
        [[-1, xl], [1, xr]].forEach(([d, xcl], side) => {
          const fx = xcl - d * Ls;
          const droop = 7 * (1 - Math.exp(-3 * ts)) + 6 * Math.exp(-3 * ts) * Math.sin(14 * ts + side);
          const top = [], bot = [];
          const N = 14;
          for (let i = 0; i <= N; i++) {
            const f = i / N, x = lerp(xcl, fx, f);
            const h = lerp(26, 13, Math.pow(f, 1.4));
            const yy = yC + droop * f * f;
            top.push({ x, y: yy - h }); bot.push({ x, y: yy + h });
          }
          const tip = [];
          for (let k = 1; k < 6; k++) {
            const aa = -Math.PI / 2 + k * Math.PI / 6;
            const rj = 13 * (0.75 + 0.5 * hash(k * 3 + side * 17));
            tip.push({ x: fx - d * Math.cos(aa) * rj * 0.9, y: yC + droop + Math.sin(aa) * rj });
          }
          const pts = d < 0 ? top.concat(tip, bot.reverse()) : top.concat(tip, bot.reverse());
          const hx = lerp(xcl, fx, 0.45);
          O3.slimeGoo(c, pts, { bubbles: 4, seed: 20 + side, hls: [{ x: hx, y: yC - 18 + droop * 0.2, rx: 14, ry: 2.4, a: 0.6 }, { x: lerp(xcl, fx, 0.8), y: yC - 9 + droop * 0.6, rx: 5, ry: 1.8, a: 0.5 + 0.3 * Math.sin(t * 3) }] });
          /* 斷口殘線 */
          for (let k = 0; k < 2; k++) {
            const tb = 0.04 + 0.07 * k;
            const yy0 = yC + droop + (k ? 5 : -4);
            const len = ts < tb ? Math.abs(XC - fx) * (1 - ts / tb * 0.3) : lerp(Math.abs(XC - fx) * 0.7, 14 + 8 * k, ease(clamp01((ts - tb) * 2.5)));
            const ex = fx - d * len, ey = yy0 + (ts < tb ? 0 : (16 + 6 * k) * ease(clamp01((ts - tb) * 2.5)) + 2 * Math.sin(t * 2.4 + k + side));
            c.save(); c.lineCap = 'round';
            c.strokeStyle = 'rgba(18,96,90,0.85)'; c.lineWidth = 3;
            c.beginPath(); c.moveTo(fx, yy0); c.quadraticCurveTo((fx + ex) / 2, Math.max(yy0, ey) + 4, ex, ey); c.stroke();
            c.strokeStyle = 'rgba(170,245,222,0.95)'; c.lineWidth = 1.5;
            c.beginPath(); c.moveTo(fx, yy0); c.quadraticCurveTo((fx + ex) / 2, Math.max(yy0, ey) + 4, ex, ey); c.stroke();
            c.restore();
          }
        });
        clampBody(c, xl, yC, -1, 58); clampBody(c, xr, yC, 1, 58);
        const al = 80 * Math.exp(-5 * ts);
        forceArrow(c, xl, yC, -1, al, COL.coral, t, 3.2);
        forceArrow(c, xr, yC, 1, al, COL.coral, t, 3.2);
        if (ts < 0.4) W5.glow(c, XC, yC, 70 * (1 - ts * 1.5), COL.yellow, 0.75 * (1 - ts / 0.4));
        const sl = clamp01(ts / 0.12);
        T(c, sl, L('啪！斷裂', 'SNAP!'), XC, yC - 30 - 8 * Math.exp(-6 * ts) * Math.sin(16 * ts), COL.coral, 26, 'center', false);
        gaugeK = 0.96 * Math.exp(-2.2 * ts) + 0.02 * Math.sin(t * 7) * Math.exp(-ts);
      }

      /* 小放大鏡：橋被拉直、變紅 → 鏈來不及滑動 → 橋斷、兩邊回彈分開 */
      const MX = 700, MY = cyF + 2, MR = 60;
      O3.loupe(c, MX, MY, MR, 1, cc => {
        let dA, dyA, dB, dyB;
        if (!snapped) { dA = -12 * yk; dyA = 0; dB = 12 * yk; dyB = 0; }
        else {
          const e = 1 - Math.exp(-5 * ts), osc = 4 * Math.exp(-4 * ts) * Math.sin(16 * ts);
          dA = -12 - 10 * e + osc; dyA = -6 * e; dB = 12 + 10 * e - osc; dyB = 8 * e;
        }
        const offs = [dA, dA, dB], dys = [dyA, dyA, dyB];
        const pos = miniChains(cc, MX, MY, MR, offs, dys, t * (snapped ? 1 : 1 - yp * 0.8));
        [[0, -20], [0, 22]].forEach(([ri, xb]) => {
          miniBridge(cc, pos(ri, xb), pos(ri + 1, xb), 1, 0.2, t, 0);
        });
        [-26, 2, 28].forEach((xb, k) => {
          const A0 = pos(1, xb - dA), B0 = pos(2, xb - dB);
          if (!snapped) {
            miniBridge(cc, A0, B0, 1, clamp01(yp * 1.6), t, yp);
          } else {
            const rk = ease(clamp01(ts * 4));
            const mx = (A0.x + B0.x) / 2, my = (A0.y + B0.y) / 2;
            cc.save(); cc.lineCap = 'round';
            [[A0, -1], [B0, 1]].forEach(([Q, sd]) => {
              const ex = lerp(mx, Q.x, rk * 0.6), ey = lerp(my, Q.y, rk * 0.6) + sd * 2;
              cc.strokeStyle = O3.INK; cc.lineWidth = 5.5;
              cc.beginPath(); cc.moveTo(Q.x, Q.y); cc.lineTo(ex, ey); cc.stroke();
              cc.strokeStyle = '#ffd0c4'; cc.lineWidth = 2.6;
              cc.beginPath(); cc.moveTo(Q.x, Q.y); cc.lineTo(ex, ey); cc.stroke();
            });
            cc.restore();
            W5.ball(cc, lerp(mx, A0.x, rk * 0.6) + 3 * (k - 1) * rk, lerp(my, A0.y, rk * 0.6) - 2, 5, B_COL);
            if (ts < 0.45) {
              const sk = 1 - ts / 0.45;
              withA(cc, sk, () => {
                cc.strokeStyle = COL.yellow; cc.lineWidth = 2;
                for (let q = 0; q < 6; q++) {
                  const an = q * TAU / 6 + k, r0 = 4 + 16 * (1 - sk), r1 = r0 + 7;
                  cc.beginPath(); cc.moveTo(mx + Math.cos(an) * r0, my + Math.sin(an) * r0); cc.lineTo(mx + Math.cos(an) * r1, my + Math.sin(an) * r1); cc.stroke();
                }
              });
            }
          }
        });
      }, { rim: COL.coral, handle: false });
      T(c, 1, snapped ? L('橋來不及重搭 ➔ 斷開', 'Bridges snap apart') : L('來不及滑動，橋被拉直', 'No time to slide'), MX, cyF + 78, COL.coral, 22, 'center', false);
      O3.slimeSpeedDial(c, 850, cyF + 10, 44, gaugeK, { label: L('快', 'Fast'), col: COL.coral });
    });

    O3.caption(c, fin(s, 4, 2.4, 0.5), L('安全提醒：史萊姆含硼砂，實驗完一定要用肥皂洗手，絕對不可放進嘴巴！', 'Safety: slime contains borax. Wash hands with soap; never put it in your mouth!'), COL.yellow);
  }

  W5.register('slime', {
    canvas: 'cvs-slime',
    steps: [11, 11, 11, 12],
    draw(c, s) {
      O3.backdrop(c);
      if (s.n === 1) drawStep1(c, s);
      else if (s.n === 2) drawStep2(c, s);
      else if (s.n === 3) drawStep3(c, s);
      else drawStep4(c, s);
    }
  });
})();
