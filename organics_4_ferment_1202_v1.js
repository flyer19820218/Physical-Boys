/* ==================================================================
   organics_4_ferment_1202_v1.js ｜ 食品發酵：微生物把大分子分解成小分子（cvs-ferment，960×540）
   四步：
     1 酵母菌：滴管把酵母菌液垂直滴進糖水 → 杯中酵母菌散開、不斷冒泡、液面泡沫升高；
       放大鏡：酵母菌（出芽）吸收糖分子，放出更小的酒精分子與二氧化碳氣泡；右欄原子數 24 → 9、3；酒、麵包小卡
     2 乳酸菌：滴管把乳酸菌液滴進牛奶，pH 計探頭懸在杯中；放大鏡：桿狀乳酸菌把乳糖切開、再拆成小分子乳酸，
       pH 6.6 → 4.5 跳動、牛奶由稀變稠（蛋白質聚在一起）；優酪乳、乳酸飲料小卡
     3 左：黃豆長出絲狀麴菌（菌絲＋孢子頭）；放大鏡：蛋白質長鏈被一段段切開成胺基酸 → 流入醬油瓶；
       右：酒＋醋酸菌（液面菌膜）；放大鏡：酒精分子在液面附近變成醋酸（示意）→ 變酸成醋
     4 配對：四張微生物卡 ↔ 四種發酵食品，逐條飛線＋✔，總結「大分子 → 小分子；延長保存＋獨特風味」
   示意說明：
     - 酵母菌、乳酸菌、麴菌、醋酸菌的形狀與顏色為示意，大小不按比例；分子為平面球棒示意（原子大小、鍵長不按比例）。
     - 酵母菌產生「酒精＋二氧化碳」、醋酸菌（課文只寫「醋」）、乳糖、牛奶變稠是「酸使蛋白質聚集」皆屬課文外補充，畫面標「示意」；
       不寫總反應式。葡萄糖、乳糖本身也是小分子，此處只說「分解成更小的分子」。
     - 酒精 → 醋酸實際需要空氣中的氧（氧化），畫面只以「液面菌膜處變化」示意，不畫氧分子、不寫反應式。
     - pH 6.6 → 4.5 為常見參考值示意；麴菌切斷蛋白質的小光點代表麴菌分泌的物質（示意）。
   draw 為時間純函式（只看 s.n / s.u / s.t），粒子一律用 W5.hash＋解析式；不畫手（滴管直接懸在容器口正上方）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O4 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = O4.L, T = O4.T, P = O4.P, fin = O4.fin, withA = O4.withA, mixHex = O4.mixHex;

  const AA = ['#ff8040', '#f472b6', '#ffe066', '#33cc99'];   /* 胺基酸珠色（同 nutri／denat） */
  const WOOL = '#e3cfa9';
  const YEAST = '#ecd6a0', LACTO = '#7fd9a6', KOJI = '#eef3e6', SPORE = '#c8d86a', ACETO = '#f6a6c9';
  const SOY = '#5a3220', VIN = '#d9a24e', WINE = '#a8324f';

  /* ── 小工具 ── */
  const back = k => { k = clamp01(k); const s = 1.70158; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
  const bump = (u, a, b, c2, d) => seg(u, a, b) * (1 - seg(u, c2, d));
  const qb = (p0, p1, p2, k) => { const m = 1 - k; return { x: m * m * p0.x + 2 * m * k * p1.x + k * k * p2.x, y: m * m * p0.y + 2 * m * k * p1.y + k * k * p2.y }; };
  const frac = v => v - Math.floor(v);

  function spark(c, x, y, k, col, sc) {
    if (k <= 0.01 || k >= 0.99) return;
    const a = 1 - k, s = sc || 1;
    c.save();
    W5.glow(c, x, y, (12 + 22 * k) * s, col || COL.yellow, 0.75 * a);
    c.lineCap = 'round'; c.lineWidth = 2.4 * Math.max(0.6, s);
    c.strokeStyle = 'rgba(255,246,200,' + (0.95 * a).toFixed(3) + ')';
    for (let i = 0; i < 8; i++) {
      const an = i / 8 * TAU + 0.3, r0 = (5 + 12 * k) * s, r1 = (10 + 22 * ease(k)) * s;
      c.beginPath(); c.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); c.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); c.stroke();
    }
    c.restore();
  }

  /* ================================================================
     分子（平面球棒示意）
     ================================================================ */
  function mol(c, x, y, s, rot, a, atoms, bonds, glow) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.translate(x, y); c.rotate(rot || 0); c.scale(s, s);
    if (glow) W5.glow(c, 0, 0, 46, glow, 0.45);
    bonds.forEach(b => {
      const A = atoms[b[0]], B = atoms[b[1]];
      O4.bond(c, A[1], A[2], B[1], B[2], { lw: 3, order: b[2] || 1, gap: 5 });
    });
    atoms.forEach(at => {
      const r = at[0] === 'C' ? 9 : at[0] === 'O' ? 8.5 : 5.5;
      O4.atom(c, at[1], at[2], at[0], r, { label: false });
    });
    c.restore();
  }
  const ETH_A = [['C', -11, 2], ['C', 11, -2], ['O', 28, 8], ['H', 40, 2], ['H', -22, -7], ['H', -17, 14], ['H', -6, -13], ['H', 12, -17], ['H', 8, 13]];
  const ETH_B = [[0, 1], [1, 2], [2, 3], [0, 4], [0, 5], [0, 6], [1, 7], [1, 8]];
  const ACE_A = [['C', -11, 2], ['C', 11, -2], ['O', 28, 8], ['H', 40, 2], ['H', -22, -7], ['H', -17, 14], ['H', -6, -13], ['O', 15, -20]];
  const ACE_B = [[0, 1], [1, 2], [2, 3], [0, 4], [0, 5], [0, 6], [1, 7, 2]];
  const CO2_A = [['O', -17, 0], ['C', 0, 0], ['O', 17, 0]];
  const CO2_B = [[0, 1, 2], [1, 2, 2]];
  const LAC_A = [['C', -18, 6], ['C', 0, -2], ['C', 18, 6], ['O', 0, -20], ['H', 11, -27], ['O', 20, 24], ['O', 35, -3], ['H', 46, 3], ['H', -29, -2], ['H', -25, 17]];
  const LAC_B = [[0, 1], [1, 2], [1, 3], [3, 4], [2, 5, 2], [2, 6], [6, 7], [0, 8], [0, 9]];
  const ethanol = (c, x, y, s, r, a, g) => mol(c, x, y, s, r, a, ETH_A, ETH_B, g);
  const acetic = (c, x, y, s, r, a, g) => mol(c, x, y, s, r, a, ACE_A, ACE_B, g);
  const co2 = (c, x, y, s, r, a, g) => mol(c, x, y, s, r, a, CO2_A, CO2_B, g);
  const lactic = (c, x, y, s, r, a, g) => mol(c, x, y, s, r, a, LAC_A, LAC_B, g);

  /* 乳糖：兩個六角環以 O 相連（示意） */
  function lactose(c, x, y, r, rot, a, gap) {
    if (a <= 0.02) return;
    const g = gap || 0;
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.rotate(rot || 0);
    if (g < 0.5) {
      O4.bond(c, -r * 1.2, 0, r * 1.2, 0, { lw: 3.5 });
      O4.atom(c, 0, 0, 'O', 6, { label: false });
    }
    O4.hexGlucose(c, -r * 1.2 - g, 0, r, COL.yellow, {});
    O4.hexGlucose(c, r * 1.2 + g, 0, r, '#ffc96b', {});
    c.restore();
  }

  /* 氣泡 */
  function bubble(c, x, y, r, a) {
    if (a <= 0.02 || r <= 0.5) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(225,246,255,0.14)';
    c.strokeStyle = 'rgba(235,250,255,0.85)'; c.lineWidth = Math.max(1, r * 0.16);
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.85)';
    c.beginPath(); c.arc(x - r * 0.35, y - r * 0.38, Math.max(0.8, r * 0.2), 0, TAU); c.fill();
    c.restore();
  }

  /* ================================================================
     微生物（示意）
     ================================================================ */
  function yeastCell(c, x, y, rx, ry, ang, bud, t, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.rotate(ang);
    const rim = '#6b4f22';
    const ell = (ex, ey, erx, ery) => {
      const g = c.createRadialGradient(ex - erx * 0.35, ey - ery * 0.4, erx * 0.08, ex, ey, Math.max(erx, ery));
      g.addColorStop(0, '#fff6d8'); g.addColorStop(0.45, YEAST); g.addColorStop(1, '#a8803f');
      c.fillStyle = g; c.beginPath(); c.ellipse(ex, ey, erx, ery, 0, 0, TAU); c.fill();
      c.lineWidth = Math.max(1, erx * 0.05); c.strokeStyle = rim; c.stroke();
    };
    if (bud > 0.02) {
      const ba = -0.75, br = rx * 0.44 * bud;
      const bx = Math.cos(ba) * (rx * 0.86 + br * 0.75), by = Math.sin(ba) * (ry * 0.86 + br * 0.75);
      ell(bx, by, br, br * 0.88);
    }
    ell(0, 0, rx, ry);
    if (rx >= 14) {
      c.fillStyle = 'rgba(150,100,52,0.55)';
      c.beginPath(); c.arc(-rx * 0.18, ry * 0.12, rx * 0.27, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.22)';
      c.beginPath(); c.arc(rx * 0.3, -ry * 0.18, rx * 0.22, 0, TAU); c.fill();
      c.fillStyle = 'rgba(120,84,40,0.6)';
      for (let i = 0; i < 9; i++) {
        const an = hash(i * 3.1 + 7) * TAU + t * 0.4 * (i % 2 ? 1 : -1), rr = 0.35 + 0.45 * hash(i * 5.7 + 1);
        c.beginPath(); c.arc(Math.cos(an) * rx * rr, Math.sin(an) * ry * rr, Math.max(1, rx * 0.05), 0, TAU); c.fill();
      }
    }
    c.restore();
  }

  /* 桿菌（乳酸菌、醋酸菌；示意） */
  function rodCell(c, x, y, len, w, ang, col, a, div) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.rotate(ang);
    const g = c.createLinearGradient(0, -w / 2, 0, w / 2);
    g.addColorStop(0, mixHex(col, '#ffffff', 0.45)); g.addColorStop(0.5, col); g.addColorStop(1, mixHex(col, '#0b1a15', 0.45));
    c.fillStyle = g; W5.rr(c, -len / 2, -w / 2, len, w, w / 2); c.fill();
    c.lineWidth = Math.max(1, w * 0.12); c.strokeStyle = mixHex(col, '#0b1a15', 0.6); c.stroke();
    if (w >= 8) {
      c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = Math.max(1, w * 0.12); c.lineCap = 'round';
      c.beginPath(); c.moveTo(-len / 2 + w * 0.6, -w * 0.2); c.lineTo(len / 2 - w * 0.6, -w * 0.2); c.stroke();
    }
    if (div) {
      c.strokeStyle = mixHex(col, '#0b1a15', 0.6); c.lineWidth = Math.max(1, w * 0.12);
      c.beginPath(); c.moveTo(0, -w / 2); c.lineTo(0, w / 2); c.stroke();
    }
    c.restore();
  }

  /* 麴菌菌絲（從 bx,by 往上長，k 0..1 生長，sp 孢子頭 0..1） */
  function hypha(c, bx, by, ang0, len, t, seed, k, sp, sc) {
    if (k <= 0.01) return;
    const s = sc || 1;
    const pts = [], n = 14;
    for (let i = 0; i <= n; i++) {
      const q = i / n * k;
      const an = ang0 + 0.35 * Math.sin(q * 5 + seed) + 0.06 * Math.sin(t * 1.6 + seed + q * 3);
      const prev = i ? pts[i - 1] : { x: bx, y: by };
      const dl = len * k / n;
      pts.push(i ? { x: prev.x + Math.cos(an) * dl, y: prev.y + Math.sin(an) * dl } : { x: bx, y: by });
    }
    const line = (P2, w, col) => {
      c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); P2.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke();
    };
    line(pts, 4 * s, 'rgba(11,26,21,0.7)'); line(pts, 2.2 * s, KOJI);
    /* 分枝 */
    if (k > 0.5) {
      const bk = seg(k, 0.5, 1), b0 = pts[Math.round(n * 0.55)], an = ang0 + 0.8 * (hash(seed) > 0.5 ? 1 : -1);
      const bp = [b0];
      for (let i = 1; i <= 6; i++) {
        const q = i / 6 * bk;
        bp.push({ x: b0.x + Math.cos(an + 0.2 * Math.sin(q * 4)) * len * 0.4 * q, y: b0.y + Math.sin(an + 0.2 * Math.sin(q * 4)) * len * 0.4 * q });
      }
      line(bp, 3.6 * s, 'rgba(11,26,21,0.7)'); line(bp, 1.9 * s, KOJI);
    }
    if (sp > 0.02) {
      const tip = pts[n];
      c.save(); c.globalAlpha *= Math.min(1, sp);
      W5.ball(c, tip.x, tip.y, 4.5 * s * sp, SPORE);
      for (let i = 0; i < 8; i++) {
        const an = i / 8 * TAU + t * 0.5;
        c.fillStyle = mixHex(SPORE, '#ffffff', 0.25);
        c.beginPath(); c.arc(tip.x + Math.cos(an) * 7 * s * sp, tip.y + Math.sin(an) * 7 * s * sp, 1.8 * s, 0, TAU); c.fill();
      }
      c.restore();
    }
  }

  function bean(c, x, y, rx, ry, ang) {
    c.save(); c.translate(x, y); c.rotate(ang);
    const g = c.createRadialGradient(-rx * 0.35, -ry * 0.4, 1, 0, 0, rx);
    g.addColorStop(0, '#fff1bf'); g.addColorStop(0.5, '#efcf7c'); g.addColorStop(1, '#b48a3c');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fill();
    c.lineWidth = 1.6; c.strokeStyle = '#6e5220'; c.stroke();
    c.strokeStyle = 'rgba(110,82,32,0.7)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-rx * 0.3, ry * 0.1); c.lineTo(rx * 0.15, ry * 0.1); c.stroke();
    c.restore();
  }

  /* ================================================================
     器材與食品小圖示
     ================================================================ */
  /* 滴管（不畫手）：尖端在 (x, tipY)，sq 橡皮頭擠壓 0..1 */
  function dropper(c, x, tipY, a, liq, sq) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    const top = tipY - 96;
    c.fillStyle = 'rgba(200,235,245,0.16)';
    c.beginPath();
    c.moveTo(x - 6, top); c.lineTo(x + 6, top); c.lineTo(x + 6, tipY - 22); c.lineTo(x + 2, tipY); c.lineTo(x - 2, tipY); c.lineTo(x - 6, tipY - 22); c.closePath(); c.fill();
    c.fillStyle = liq;
    c.beginPath(); c.moveTo(x - 5, tipY - 56); c.lineTo(x + 5, tipY - 56); c.lineTo(x + 5, tipY - 22); c.lineTo(x + 1.6, tipY - 1); c.lineTo(x - 1.6, tipY - 1); c.lineTo(x - 5, tipY - 22); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(225,245,255,0.85)'; c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(x - 6, top); c.lineTo(x - 6, tipY - 22); c.lineTo(x - 2, tipY); c.lineTo(x + 2, tipY); c.lineTo(x + 6, tipY - 22); c.lineTo(x + 6, top); c.stroke();
    const bw = 12 * (1 + 0.22 * sq), bh = 40 * (1 - 0.16 * sq);
    const g = c.createLinearGradient(x - bw, 0, x + bw, 0);
    g.addColorStop(0, '#e2786c'); g.addColorStop(0.5, '#c0504a'); g.addColorStop(1, '#7c2c28');
    c.fillStyle = g; W5.rr(c, x - bw, top - bh, bw * 2, bh + 4, bw); c.fill();
    c.strokeStyle = '#4a1a17'; c.lineWidth = 1.6; c.stroke();
    c.restore();
  }
  function drop(c, x, y, a, col) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = col;
    c.beginPath(); c.moveTo(x, y - 8); c.quadraticCurveTo(x + 5, y, x, y + 4); c.quadraticCurveTo(x - 5, y, x, y - 8); c.fill();
    c.restore();
  }

  function bottle(c, x, y, h, liq, level, a, glass) {
    if (a <= 0.02) return;
    const w = h * 0.42;
    c.save(); c.globalAlpha *= Math.min(1, a);
    const bodyTop = y - h * 0.62, neckTop = y - h;
    const shape = () => {
      c.beginPath();
      c.moveTo(x - w / 2, y - 6); c.lineTo(x - w / 2, bodyTop + 10);
      c.quadraticCurveTo(x - w / 2, bodyTop - 6, x - w * 0.18, bodyTop - 14);
      c.lineTo(x - w * 0.18, neckTop); c.lineTo(x + w * 0.18, neckTop); c.lineTo(x + w * 0.18, bodyTop - 14);
      c.quadraticCurveTo(x + w / 2, bodyTop - 6, x + w / 2, bodyTop + 10);
      c.lineTo(x + w / 2, y - 6); c.quadraticCurveTo(x + w / 2, y, x + w / 2 - 6, y);
      c.lineTo(x - w / 2 + 6, y); c.quadraticCurveTo(x - w / 2, y, x - w / 2, y - 6); c.closePath();
    };
    shape(); c.fillStyle = glass || 'rgba(200,235,245,0.14)'; c.fill();
    if (level > 0.01) {
      c.save(); shape(); c.clip();
      const ly = lerp(y, bodyTop - 4, clamp01(level));
      c.fillStyle = liq; c.fillRect(x - w, ly, w * 2, y - ly + 2);
      c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(x - w, ly); c.lineTo(x + w, ly); c.stroke();
      c.restore();
    }
    shape(); c.strokeStyle = 'rgba(225,245,255,0.85)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#c9b48a'; W5.rr(c, x - w * 0.22, neckTop - 8, w * 0.44, 10, 3); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.22)'; W5.rr(c, x - w / 2 + 4, bodyTop + 6, 4, y - bodyTop - 16, 2); c.fill();
    c.restore();
  }

  function wineIcon(c, x, y, t, a) {
    withA(c, a, () => {
      bottle(c, x - 14, y + 24, 46, WINE, 0.75, 1, 'rgba(60,120,80,0.35)');
      /* 酒杯 */
      const gx = x + 18, gy = y + 4;
      c.fillStyle = 'rgba(200,235,245,0.16)'; c.strokeStyle = 'rgba(225,245,255,0.85)'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(gx - 11, gy - 14); c.quadraticCurveTo(gx - 11, gy + 6, gx, gy + 7); c.quadraticCurveTo(gx + 11, gy + 6, gx + 11, gy - 14); c.closePath(); c.fill();
      const sl = 2 * Math.sin(t * 2);
      c.fillStyle = WINE;
      c.beginPath(); c.moveTo(gx - 10, gy - 4 + sl * 0.3); c.lineTo(gx + 10, gy - 4 - sl * 0.3); c.quadraticCurveTo(gx + 9, gy + 6, gx, gy + 6); c.quadraticCurveTo(gx - 9, gy + 6, gx - 10, gy - 4 + sl * 0.3); c.fill();
      c.beginPath(); c.moveTo(gx - 11, gy - 14); c.quadraticCurveTo(gx - 11, gy + 6, gx, gy + 7); c.quadraticCurveTo(gx + 11, gy + 6, gx + 11, gy - 14); c.stroke();
      c.beginPath(); c.moveTo(gx, gy + 7); c.lineTo(gx, gy + 20); c.moveTo(gx - 8, gy + 21); c.lineTo(gx + 8, gy + 21); c.stroke();
    });
  }
  function breadIcon(c, x, y, t, a, rise) {
    withA(c, a, () => {
      const s = 0.92 + 0.12 * (rise || 0) + 0.02 * Math.sin(t * 2.2);
      c.save(); c.translate(x, y + 14); c.scale(s, s);
      const g = c.createLinearGradient(0, -30, 0, 6);
      g.addColorStop(0, '#f2b45e'); g.addColorStop(1, '#a8652a');
      c.fillStyle = g;
      c.beginPath(); c.moveTo(-30, 4); c.lineTo(-30, -10); c.bezierCurveTo(-30, -34, 30, -34, 30, -10); c.lineTo(30, 4); c.closePath(); c.fill();
      c.strokeStyle = '#5e3412'; c.lineWidth = 1.8; c.stroke();
      c.strokeStyle = 'rgba(255,230,180,0.7)'; c.lineWidth = 2;
      [-12, 0, 12].forEach(dx => { c.beginPath(); c.moveTo(dx - 5, -22); c.lineTo(dx + 5, -16); c.stroke(); });
      c.fillStyle = 'rgba(94,52,18,0.55)';
      for (let i = 0; i < 6; i++) {
        const r = (1.5 + 1.6 * (rise || 0)) * (0.7 + 0.5 * hash(i * 2.3));
        c.beginPath(); c.arc(-22 + i * 9, -6 + 4 * Math.sin(i * 1.7), r, 0, TAU); c.fill();
      }
      c.restore();
    });
  }
  function yogurtIcon(c, x, y, t, a) {
    withA(c, a, () => {
      c.fillStyle = '#f6f3ea'; c.strokeStyle = 'rgba(11,26,21,0.7)'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(x - 20, y - 10); c.lineTo(x + 20, y - 10); c.lineTo(x + 15, y + 24); c.lineTo(x - 15, y + 24); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#7fd9a6'; c.fillRect(x - 18, y + 2, 35, 8);
      /* 濃稠頂部 */
      c.fillStyle = '#fffaf0';
      c.beginPath(); c.moveTo(x - 20, y - 10);
      for (let i = 0; i <= 8; i++) c.lineTo(x - 20 + i * 5, y - 14 - 4 * Math.abs(Math.sin(i * 0.9 + t * 0.8)));
      c.lineTo(x + 20, y - 10); c.closePath(); c.fill(); c.stroke();
    });
  }
  function drinkIcon(c, x, y, t, a) {
    withA(c, a, () => {
      bottle(c, x, y + 24, 46, 'rgba(255,214,226,0.95)', 0.8 + 0.03 * Math.sin(t * 2), 1, 'rgba(240,240,240,0.25)');
    });
  }
  function soyIcon(c, x, y, t, a) { withA(c, a, () => bottle(c, x, y + 24, 46, SOY, 0.8 + 0.03 * Math.sin(t * 2), 1)); }
  function vinegarIcon(c, x, y, t, a) { withA(c, a, () => bottle(c, x, y + 24, 46, VIN, 0.78 + 0.03 * Math.sin(t * 2.3), 1)); }

  /* 液面泡沫 */
  function foam(c, x0, x1, y, n, t) {
    for (let i = 0; i < n; i++) {
      const fx = x0 + 6 + (x1 - x0 - 12) * hash(i * 4.1 + 3);
      const r = 3 + 3.5 * hash(i * 2.7 + 9);
      bubble(c, fx + Math.sin(t * 2 + i) * 1.2, y - r * 0.6 - 3 * hash(i * 1.3) + Math.sin(t * 3 + i * 2) * 0.8, r, 0.9);
    }
  }

  /* 右欄小卡（icon＋標籤） */
  function card(c, x, y, w, h, col, a, flash, icon, lbl, t) {
    if (a <= 0.02) return;
    const pop = back(clamp01(a));
    c.save(); c.translate(x + w / 2, y + h / 2); c.scale(pop, pop); c.translate(-x - w / 2, -y - h / 2);
    O4.panel(c, x, y, w, h, { a: clamp01(a), col, lw: 2.2 + 2 * (flash || 0) });
    icon(c, x + 38, y + h / 2 - 6, t, clamp01(a));
    T(c, clamp01(a), lbl, x + 38 + (w - 38) / 2 + 6, y + h / 2, col, 22, 'center', false, w - 86);
    c.restore();
  }

  /* 原子數比較列 */
  function atomRow(c, a, y, icon, name, n, nMax, col) {
    if (a <= 0.02) return;
    withA(c, a, () => {
      icon();
      T(c, 1, name, 766, y, COL.white, 22, 'left');
      T(c, 1, String(Math.round(n)), 924, y, col, 22, 'right', true);
      c.fillStyle = 'rgba(246,243,234,0.08)'; W5.rr(c, 724, y + 18, 200, 10, 5); c.fill();
      if (n > 0.2) {
        const g = c.createLinearGradient(0, y + 18, 0, y + 28);
        g.addColorStop(0, mixHex(col, '#ffffff', 0.35)); g.addColorStop(1, mixHex(col, '#0b1a15', 0.3));
        c.fillStyle = g; W5.rr(c, 724, y + 18, Math.max(8, 200 * n / nMax), 10, 5); c.fill();
      }
    });
  }

  /* ================================================================
     第 1 步：酵母菌——糖 → 酒精＋二氧化碳（示意）
     ================================================================ */
  const J1 = { cx: 150, bot: 400, w: 150, h: 190 };
  const LP = { x: 528, y: 262, r: 172 };
  const GL1 = [
    { x: 432, y: 196 }, { x: 410, y: 262 }, { x: 428, y: 330 }, { x: 462, y: 150 }, { x: 470, y: 380 }, { x: 420, y: 230 }, { x: 440, y: 300 }
  ];
  const g1Ta = i => 3.0 + i * 0.95;
  const CELL1 = { x: 505, y: 268 };

  function jarLevel1(u) { return 0.6 + 0.06 * seg(u, 3, 9); }

  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 1, 0, 0.4), L('酵母菌：把糖分解成更小的酒精和二氧化碳', 'Yeast breaks sugar into smaller alcohol and CO₂'), COL.yellow);

    /* ── 左：糖水＋酵母菌 ── */
    const aL = fin(s, 1, 0.2, 0.45);
    O4.panel(c, 24, 86, 262, 384, { a: aL, col: COL.yellow });
    const lev = jarLevel1(u);
    const ly = J1.bot - 3 - (J1.h - 6) * lev;
    O4.beaker(c, J1.cx, J1.bot, J1.w, J1.h, { a: aL, level: lev, liq: 'rgba(240,206,120,0.34)', meniscus: 'rgba(255,240,200,0.8)' });
    withA(c, aL, () => {
      c.save();
      W5.rr(c, J1.cx - J1.w / 2 + 3, ly, J1.w - 6, J1.bot - ly - 3, 6); c.clip();
      /* 酵母菌：滴入後散開 */
      for (let j = 0; j < 12; j++) {
        const td = 1.2 + (j % 3) * 0.4 + 0.2;
        const k = ease(seg(u, td, td + 1.2));
        if (k <= 0.01) continue;
        const hx = J1.cx - 55 + 110 * hash(j * 3.3 + 1), hy = ly + 20 + (J1.bot - ly - 34) * hash(j * 7.7 + 2);
        const x = lerp(J1.cx, hx, k) + 3 * Math.sin(t * 1.3 + j), y = lerp(ly + 6, hy, k) + 3 * Math.cos(t * 1.1 + j * 2);
        yeastCell(c, x, y, 5.5, 4.4, j + t * 0.3, seg(u, 4 + j * 0.3, 7 + j * 0.3), t, 1);
      }
      /* 氣泡：從酵母菌附近冒出，升到液面 */
      for (let i = 0; i < 26; i++) {
        const st = 2.4 + 2.6 * hash(i * 9.1 + 4);
        if (u < st) continue;
        const dur = 1.1 + 0.7 * hash(i * 2.9 + 5);
        const ph = frac((u - st) / dur + hash(i * 6.1));
        const j = i % 12;
        const sx = J1.cx - 55 + 110 * hash(j * 3.3 + 1), sy = ly + 20 + (J1.bot - ly - 34) * hash(j * 7.7 + 2);
        const y = lerp(sy, ly + 4, ph);
        bubble(c, sx + 4 * Math.sin(ph * 9 + i), y, 1.8 + 2.4 * ph, seg(u, st, st + 0.3));
      }
      c.restore();
      foam(c, J1.cx - J1.w / 2 + 3, J1.cx + J1.w / 2 - 3, ly, Math.floor(18 * seg(u, 3, 8.5)), t);
    });
    /* 滴管：垂直懸在杯口正上方 */
    const dIn = ease(seg(u, 0.6, 1.0)), dOut = ease(seg(u, 2.4, 2.9));
    const tipY = lerp(176, 204, dIn) - 60 * dOut;
    const sq = [1.2, 1.6, 2.0].reduce((m, td) => Math.max(m, bump(u, td - 0.2, td - 0.05, td + 0.05, td + 0.2)), 0);
    dropper(c, J1.cx, tipY, aL * (1 - dOut), 'rgba(236,214,160,0.75)', sq);
    [1.2, 1.6, 2.0].forEach(td => {
      const k = seg(u, td, td + 0.3);
      if (k > 0 && k < 1) drop(c, J1.cx, lerp(208, ly, k * k), aL, 'rgba(236,214,160,0.95)');
    });
    T(c, aL * bump(u, 0.7, 1.0, 2.5, 2.8), L('滴入酵母菌', 'Add yeast'), J1.cx + 18, 150, COL.yellow, 22, 'left', false, 112);
    T(c, aL * seg(u, 3.2, 3.6), L('不斷冒出氣泡', 'Bubbling!'), J1.cx, 160, COL.white, 22, 'center');
    P(c, aL, L('糖水＋酵母菌', 'Sugar water + yeast'), J1.cx, 438, COL.yellow, 22, 'center', false, 250);

    /* ── 放大鏡：酵母菌吸收糖 → 放出酒精、二氧化碳 ── */
    const kL = fin(s, 1, 1.6, 0.6);
    O4.loupe(c, LP.x, LP.y, LP.r, kL, c2 => {
      c2.fillStyle = 'rgba(240,206,120,0.10)'; c2.fillRect(LP.x - LP.r, LP.y - LP.r, LP.r * 2, LP.r * 2);
      /* 背景漂浮的小顆粒 */
      for (let i = 0; i < 14; i++) {
        const px = LP.x - 150 + 300 * hash(i * 1.7 + 3) + 8 * Math.sin(t * 0.7 + i);
        const py = LP.y - 150 + 300 * hash(i * 4.3 + 8) + 8 * Math.cos(t * 0.6 + i);
        c2.fillStyle = 'rgba(255,240,200,0.12)'; c2.beginPath(); c2.arc(px, py, 2.2, 0, TAU); c2.fill();
      }
      /* 酵母菌（出芽） */
      const cx = CELL1.x + 4 * Math.sin(t * 0.9), cy = CELL1.y + 3 * Math.cos(t * 1.1);
      const absorbing = GL1.reduce((m, g, i) => Math.max(m, bump(u, g1Ta(i) - 0.1, g1Ta(i), g1Ta(i) + 0.2, g1Ta(i) + 0.5)), 0);
      if (absorbing > 0.02) W5.glow(c2, cx, cy, 110, COL.yellow, 0.25 * absorbing);
      yeastCell(c2, cx, cy, 64 * (1 + 0.03 * absorbing), 52, 0.15 * Math.sin(t * 0.7), 0.25 + 0.75 * seg(u, 2.0, 9.5), t, 1);
      /* 糖分子：等待 → 游向細胞 → 被吸收 */
      GL1.forEach((g, i) => {
        const ta = g1Ta(i), k = ease(seg(u, ta - 1.0, ta));
        if (u > ta + 0.35) return;
        const wx = g.x + 6 * Math.sin(t * 1.4 + i * 2), wy = g.y + 6 * Math.cos(t * 1.2 + i);
        const mx = cx - 40 + 10 * Math.cos(i), my = cy + (g.y - cy) * 0.35;
        const x = lerp(wx, mx, k), y = lerp(wy, my, k);
        const ab = seg(u, ta, ta + 0.35);
        c2.save(); c2.translate(x + 20 * ab, y); c2.rotate(0.3 * Math.sin(t + i) + k * 2);
        O4.hexGlucose(c2, 0, 0, 17 * (1 - 0.6 * ab), COL.yellow, { a: (1 - ab) * (i < 5 ? 1 : seg(u, ta - 2.6, ta - 2.0)), glow: k > 0.6 });
        c2.restore();
      });
      /* 放出的酒精（往右漂）與二氧化碳（往上升成氣泡） */
      GL1.forEach((g, i) => {
        const te = g1Ta(i) + 0.35;
        [0, 1].forEach(q => {
          const id = i * 2 + q;
          const ke = seg(u, te + q * 0.25, te + q * 0.25 + 3.6);
          if (ke <= 0) return;
          const e = ease(ke);
          const an = -0.55 + 1.5 * ((id * 0.37) % 1), rad = lerp(60, 150, e);
          const ex = cx + Math.cos(an) * rad + 6 * Math.sin(t * 1.5 + id);
          const ey = cy + 10 + Math.sin(an) * rad * 0.9 + 5 * Math.cos(t * 1.3 + id);
          ethanol(c2, ex, ey, 0.8, t * 0.6 + id, Math.min(1, ke * 5) * (1 - seg(ke, 0.75, 1)), ke < 0.2 ? COL.yellow : null);
          const kc = seg(u, te + q * 0.25 + 0.1, te + q * 0.25 + 2.3);
          if (kc <= 0 || kc >= 1) return;
          const bx = cx + 10 + 60 * (hash(id * 2.3) - 0.3) + 10 * Math.sin(kc * 8 + id);
          const by = lerp(cy - 48, LP.y - LP.r + 10, kc);
          const br = 15 + 8 * kc;
          bubble(c2, bx, by, br, 1 - seg(kc, 0.8, 1));
          co2(c2, bx, by, 0.62, 0.4 * Math.sin(t * 2 + id), 1 - seg(kc, 0.8, 1));
        });
      });
    }, { from: [J1.cx, ly + 50] });
    T(c, kL, L('酵母菌', 'Yeast'), CELL1.x - 10, CELL1.y + 82, YEAST, 22, 'center');
    P(c, kL, L('示意', 'Model'), 330, 112, COL.dim, 22, 'center');

    /* ── 右欄：原子數（大 → 小） ── */
    const aR = fin(s, 1, 2.3, 0.45);
    O4.panel(c, 712, 86, 224, 238, { a: aR, col: COL.yellow });
    T(c, aR, L('分子大小（原子數）', 'Size (atom count)'), 824, 110, COL.yellow, 22, 'center', false, 204);
    const nG = 24 * seg(u, 2.6, 3.3), nE = 9 * seg(u, 3.5, 4.0), nC = 3 * seg(u, 3.8, 4.2);
    atomRow(c, aR * seg(u, 2.5, 2.8), 140, () => O4.hexGlucose(c, 740, 140, 12, COL.yellow, { ringO: false }), L('糖', 'Sugar'), nG, 24, COL.yellow);
    atomRow(c, aR * seg(u, 3.4, 3.7), 196, () => ethanol(c, 740, 140 + 56, 0.42, 0, 1), L('酒精', 'Alcohol'), nE, 24, COL.teal);
    atomRow(c, aR * seg(u, 3.7, 4.0), 252, () => co2(c, 740, 252, 0.5, 0, 1), L('二氧化碳', 'CO₂'), nC, 24, COL.white);
    P(c, aR * seg(u, 4.4, 4.8), L('分子變小了', 'Big ➜ smaller'), 824, 300, COL.green, 22, 'center', false, 210);

    /* ── 右下：用途小卡 ── */
    card(c, 712, 336, 224, 64, COL.coral, seg(u, 6.6, 7.0), bump(u, 6.6, 6.8, 7.0, 7.6), wineIcon, L('酒（酒精）', 'Wine'), t);
    card(c, 712, 410, 224, 64, COL.yellow, seg(u, 7.3, 7.7), bump(u, 7.3, 7.5, 7.7, 8.3), (cc, x, y, tt, a) => breadIcon(cc, x, y, tt, a, seg(u, 7.6, 9.5)), L('麵包膨鬆', 'Bread rises'), t);

    T(c, seg(u, 3.2, 3.6), L('糖被吸收，放出更小的分子', 'Sugar in, smaller molecules out'), LP.x, 458, COL.white, 22, 'center');
    O4.caption(c, fin(s, 1, 9.2, 0.5), L('酵母菌把糖分解成更小的酒精和二氧化碳：用來釀酒、讓麵包膨鬆', 'Yeast turns sugar into smaller alcohol and CO₂ — for wine and fluffy bread'), COL.yellow);
  }

  /* ================================================================
     第 2 步：乳酸菌——乳糖 → 乳酸，牛奶變酸、變稠
     ================================================================ */
  const LAC = [
    { x: 440, y: 196, r: -0.3 }, { x: 470, y: 330, r: 0.4 }, { x: 600, y: 170, r: 0.2 }, { x: 620, y: 300, r: -0.5 }
  ];
  const lacTc = i => 2.9 + i * 1.15;
  const RODH = [{ x: 400, y: 262 }, { x: 540, y: 390 }, { x: 680, y: 236 }];
  const CASEIN = [
    { x: 395, y: 300 }, { x: 520, y: 140 }, { x: 560, y: 312 }, { x: 680, y: 330 }, { x: 430, y: 380 }, { x: 640, y: 120 }
  ];
  const CAS_LINK = [[0, 4], [2, 3], [1, 5], [0, 2], [2, 1], [3, 5]];

  function pHOf(u) { return 6.6 - 2.1 * ease(seg(u, 3.3, 8.6)); }

  function drawStep2(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 2, 0, 0.4), L('乳酸菌：把乳糖分解成乳酸，牛奶變酸、變稠', 'Lactic bacteria turn lactose into lactic acid: milk gets sour and thick'), COL.green);

    /* ── 左：牛奶＋乳酸菌＋ pH 計 ── */
    const aL = fin(s, 2, 0.2, 0.45);
    O4.panel(c, 24, 86, 262, 384, { a: aL, col: COL.green });
    const thick = ease(seg(u, 6.6, 9.0));
    const lev = 0.6;
    const ly = J1.bot - 3 - (J1.h - 6) * lev;
    const milk = 'rgba(' + Math.round(lerp(238, 250, thick)) + ',' + Math.round(lerp(242, 240, thick)) + ',' + Math.round(lerp(244, 214, thick)) + ',' + lerp(0.72, 0.9, thick).toFixed(3) + ')';
    const splash = [1.2, 1.6, 2.0].reduce((m, td) => Math.max(m, bump(u, td + 0.3, td + 0.35, td + 0.4, td + 1.0)), 0);
    O4.beaker(c, J1.cx, J1.bot, J1.w, J1.h, { a: aL, level: lev, liq: milk, meniscus: 'rgba(255,255,255,0.85)', wob: (1 - thick) * (1 + 2.5 * splash), phase: t * 4 });
    withA(c, aL, () => {
      c.save();
      W5.rr(c, J1.cx - J1.w / 2 + 3, ly - 12, J1.w - 6, J1.bot - ly + 9, 6); c.clip();
      /* 變稠：液面隆起的凝乳 */
      if (thick > 0.02) {
        c.fillStyle = 'rgba(255,250,232,' + (0.95 * thick).toFixed(3) + ')';
        c.beginPath(); c.moveTo(J1.cx - J1.w / 2, ly + 2);
        for (let x = J1.cx - J1.w / 2; x <= J1.cx + J1.w / 2; x += 6) {
          c.lineTo(x, ly + 1 - thick * (4 + 4 * Math.abs(Math.sin(x * 0.07 + 1.3)) + 1.2 * Math.sin(t * 1.2 + x * 0.1)));
        }
        c.lineTo(J1.cx + J1.w / 2, ly + 6); c.closePath(); c.fill();
        c.fillStyle = 'rgba(230,222,196,' + (0.55 * thick).toFixed(3) + ')';
        for (let i = 0; i < 10; i++) {
          c.beginPath(); c.ellipse(J1.cx - 55 + 110 * hash(i * 3.9), ly + 20 + 80 * hash(i * 6.1 + 1), 9, 5, 0, 0, TAU); c.fill();
        }
      }
      /* 乳酸菌：滴入後繁殖變多 */
      const nR = Math.floor(6 + 24 * seg(u, 2.6, 9));
      for (let j = 0; j < nR; j++) {
        const td = j < 6 ? 1.4 + (j % 3) * 0.4 : 0;
        const k = j < 6 ? ease(seg(u, td, td + 1.2)) : 1;
        if (k <= 0.01) continue;
        const hx = J1.cx - 58 + 100 * hash(j * 3.1 + 11), hy = ly + 16 + (J1.bot - ly - 28) * hash(j * 5.9 + 3);
        const x = lerp(J1.cx - 30, hx, k) + 3 * Math.sin(t * 1.2 * (1 - 0.7 * thick) + j), y = lerp(ly + 6, hy, k) + 2 * Math.cos(t * 1.4 + j);
        const born = j < 6 ? 1 : seg(u, 2.6 + (j - 6) / 24 * 6.4, 3.0 + (j - 6) / 24 * 6.4);
        rodCell(c, x, y, 11, 4, j * 0.9 + t * 0.2, LACTO, born, false);
      }
      c.restore();
    });
    /* pH 計探頭：夾具從上方懸入，不碰杯壁 */
    withA(c, aL, () => {
      const px = 196;
      c.fillStyle = '#8a9aa2'; W5.rr(c, px - 24, 112, 44, 12, 4); c.fill();
      c.strokeStyle = O4.INK; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = '#2c3e46'; W5.rr(c, px - 6, 124, 12, 180, 5); c.fill();
      c.fillStyle = 'rgba(200,235,245,0.35)'; W5.rr(c, px - 5, 300, 10, 52, 5); c.fill();
      c.strokeStyle = 'rgba(225,245,255,0.8)'; c.lineWidth = 1.5; c.stroke();
      W5.glow(c, px, 346, 12, COL.coral, 0.25 + 0.25 * seg(u, 3.3, 8.6) * (0.6 + 0.4 * Math.sin(t * 4)));
    });
    /* 滴管：在杯口正上方（避開探頭） */
    const dx = 120;
    const dIn = ease(seg(u, 0.6, 1.0)), dOut = ease(seg(u, 2.4, 2.9));
    const tipY = lerp(176, 204, dIn) - 60 * dOut;
    const sq = [1.2, 1.6, 2.0].reduce((m, td) => Math.max(m, bump(u, td - 0.2, td - 0.05, td + 0.05, td + 0.2)), 0);
    dropper(c, dx, tipY, aL * (1 - dOut), 'rgba(170,230,195,0.7)', sq);
    [1.2, 1.6, 2.0].forEach(td => {
      const k = seg(u, td, td + 0.3);
      if (k > 0 && k < 1) drop(c, dx, lerp(208, ly, k * k), aL, 'rgba(170,230,195,0.95)');
    });
    P(c, aL * bump(u, 0.5, 0.8, 2.5, 2.8), L('滴入乳酸菌', 'Add lactic bacteria'), J1.cx, 438, COL.green, 22, 'center', false, 250);
    P(c, aL * seg(u, 2.8, 3.1) * (1 - seg(u, 6.6, 7.0)), L('牛奶（稀）', 'Milk (runny)'), J1.cx, 438, COL.white, 22, 'center', false, 250);
    P(c, aL * seg(u, 7.0, 7.4), L('優酪乳（稠）', 'Yogurt (thick)'), J1.cx, 438, COL.green, 22, 'center', false, 250);

    /* ── 放大鏡 ── */
    const kL = fin(s, 2, 1.6, 0.6);
    let nLac = 0;
    LAC.forEach((g, i) => { if (u > lacTc(i) + 0.55) nLac += 4; });
    O4.loupe(c, LP.x, LP.y, LP.r, kL, c2 => {
      c2.fillStyle = 'rgba(246,243,234,' + lerp(0.07, 0.12, thick).toFixed(3) + ')';
      c2.fillRect(LP.x - LP.r, LP.y - LP.r, LP.r * 2, LP.r * 2);
      /* 牛奶蛋白質團：變酸後聚在一起（示意） */
      const agg = ease(seg(u, 6.6, 8.4));
      const casP = CASEIN.map((p, i) => ({
        x: lerp(p.x, LP.x + (p.x - LP.x) * 0.72, agg) + 5 * Math.sin(t * 0.9 + i),
        y: lerp(p.y, LP.y + (p.y - LP.y) * 0.72, agg) + 5 * Math.cos(t * 0.8 + i * 2)
      }));
      CAS_LINK.forEach(([a, b], j) => {
        const k = seg(u, 6.8 + j * 0.22, 7.2 + j * 0.22);
        if (k <= 0.02) return;
        const A = casP[a], B = casP[b];
        c2.save(); c2.globalAlpha *= k; c2.setLineDash([7, 6]); c2.lineDashOffset = -t * 12;
        c2.strokeStyle = WOOL; c2.lineWidth = 3;
        c2.beginPath(); c2.moveTo(A.x, A.y); c2.lineTo(lerp(A.x, B.x, k), lerp(A.y, B.y, k)); c2.stroke();
        c2.restore();
      });
      casP.forEach((p, i) => {
        for (let q = 0; q < 5; q++) {
          const an = q / 5 * TAU + t * 0.5 + i;
          O4.aminoBead(c2, p.x + Math.cos(an) * 9, p.y + Math.sin(an) * 8, 6.5, mixHex(AA[(i + q) % 4], '#e8e0cc', 0.45), { a: 0.85 });
        }
      });
      /* 乳糖 → 切開 → 乳酸 */
      LAC.forEach((g, i) => {
        const tc = lacTc(i);
        const gx = g.x + 6 * Math.sin(t * 1.1 + i * 2), gy = g.y + 5 * Math.cos(t * 1.3 + i);
        const sep = ease(seg(u, tc, tc + 0.4)) * 14;
        const split = seg(u, tc + 0.45, tc + 0.8);
        lactose(c2, gx, gy, 15, g.r, 1 - split, sep);
        if (split > 0) {
          for (let q = 0; q < 4; q++) {
            const id = i * 4 + q;
            const dk = ease(seg(u, tc + 0.5, tc + 2.4));
            const qa = g.r + Math.PI / 4 + q * Math.PI / 2, qr = 18 + 30 * dk;
            const ox = Math.cos(qa) * qr + 5 * Math.sin(t * 1.2 + id) * dk;
            const oy = Math.sin(qa) * qr + 5 * Math.cos(t * 1.1 + id) * dk;
            lactic(c2, gx + ox, gy + oy, 0.55, t * 0.5 + id, split, split < 0.9 ? COL.green : null);
          }
        }
        spark(c2, gx, gy, seg(u, tc - 0.05, tc + 0.45), COL.green);
      });
      /* 乳酸菌靠近乳糖 */
      LAC.forEach((g, i) => {
        const j = i % 3, tc = lacTc(i);
        const go = ease(seg(u, tc - 0.9, tc - 0.15)) * (1 - ease(seg(u, tc + 0.4, tc + 1.0)));
        if (i >= 3 && u < lacTc(i) - 0.9) return;
        if (i < 3 && i + 3 < LAC.length && u > lacTc(i + 3) - 0.9) return;
        const h = RODH[j];
        const x = lerp(h.x, g.x + (h.x < g.x ? -30 : 30), go) + 4 * Math.sin(t * 2 + j);
        const y = lerp(h.y, g.y + 22, go) + 4 * Math.cos(t * 1.7 + j);
        rodCell(c2, x, y, 52, 16, 0.3 * Math.sin(t * 0.8 + j) + j, LACTO, 1, seg(u, 7.5, 8.0) > 0 && j === 1);
      });
    }, { from: [J1.cx - 20, ly + 50] });
    T(c, kL * seg(u, 2.0, 2.4) * (1 - seg(u, 3.0, 3.4)), L('乳糖', 'Lactose'), 440, 160, COL.yellow, 22, 'center');
    T(c, kL * seg(u, 2.0, 2.4) * (1 - seg(u, 3.0, 3.4)), L('乳酸菌', 'Bacteria'), 405, 300, LACTO, 22, 'center');
    T(c, kL * seg(u, 3.6, 4.0) * (1 - seg(u, 6.4, 6.8)), L('乳酸', 'Lactic acid'), 530, 262, COL.green, 22, 'center');
    P(c, kL, L('示意', 'Model'), 330, 112, COL.dim, 22, 'center');
    T(c, bump(u, 3.0, 3.4, 6.4, 6.7), L('乳糖被切成小分子：乳酸', 'Lactose → small lactic acid'), LP.x, 458, COL.white, 22, 'center');
    T(c, seg(u, 6.8, 7.2), L('酸讓蛋白質聚在一起 ➜ 變稠', 'Acid clumps protein ➜ thick'), LP.x, 458, WOOL, 22, 'center');

    /* ── 右欄：pH 計 ── */
    const aR = fin(s, 2, 2.3, 0.45);
    O4.panel(c, 712, 86, 224, 238, { a: aR, col: COL.green });
    T(c, aR, L('pH 計讀數', 'pH meter'), 824, 110, COL.green, 22, 'center');
    const pH = pHOf(u);
    const acidK = seg(u, 3.3, 8.6);
    withA(c, aR, () => {
      W5.glow(c, 824, 160, 80, COL.coral, 0.1 + 0.18 * acidK * (0.6 + 0.4 * Math.sin(t * 5)));
      c.fillStyle = 'rgba(11,26,21,0.9)'; W5.rr(c, 752, 132, 144, 56, 10); c.fill();
      c.strokeStyle = mixHex('#7fd9a6', '#ff8040', acidK); c.lineWidth = 2.2; c.stroke();
    });
    T(c, aR, pH.toFixed(1), 824, 161, mixHex('#7fd9a6', '#ffb347', acidK), 40, 'center', true);
    withA(c, aR, () => {
      const x0 = 734, x1 = 914, y = 218;
      const g = c.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, '#ff8040'); g.addColorStop(0.5, '#ffe066'); g.addColorStop(1, '#33cc99');
      c.fillStyle = g; W5.rr(c, x0, y - 7, x1 - x0, 14, 7); c.fill();
      const mx = lerp(x0, x1, (pH - 3) / 4.2);
      c.fillStyle = '#f6f3ea'; c.strokeStyle = O4.INK; c.lineWidth = 2;
      c.beginPath(); c.moveTo(mx, y - 10); c.lineTo(mx - 8, y - 22); c.lineTo(mx + 8, y - 22); c.closePath(); c.fill(); c.stroke();
    });
    T(c, aR, L('酸', 'Acid'), 744, 246, COL.coral, 22, 'left');
    T(c, aR, L('中性', 'Neutral'), 904, 246, COL.green, 22, 'right');
    P(c, aR * seg(u, 5.2, 5.6), L('越來越酸 ➜ 酸味', 'More sour'), 824, 296, COL.coral, 22, 'center', false, 210);

    card(c, 712, 336, 224, 64, COL.green, seg(u, 7.6, 8.0), bump(u, 7.6, 7.8, 8.0, 8.6), yogurtIcon, L('優酪乳', 'Yogurt'), t);
    card(c, 712, 410, 224, 64, COL.pink, seg(u, 8.1, 8.5), bump(u, 8.1, 8.3, 8.5, 9.1), drinkIcon, L('乳酸飲料', 'Lactic drinks'), t);

    O4.caption(c, fin(s, 2, 9.2, 0.5), L('乳酸菌把乳糖分解成小分子乳酸：牛奶變酸、變稠，成了優酪乳', 'Lactic bacteria break lactose into small lactic acid: sour, thick yogurt'), COL.green);
  }

  /* ================================================================
     第 3 步：左 麴菌 → 醬油；右 酒＋醋酸菌 → 醋（示意）
     ================================================================ */
  const BEANS = [];
  for (let i = 0; i < 13; i++) {
    const row = i < 6 ? 0 : i < 11 ? 1 : 2;
    const col = row === 0 ? i : row === 1 ? i - 6 : i - 11;
    BEANS.push({ x: 64 + col * 30 + row * 15, y: 372 - row * 20, r: hash(i * 3.3) * 2 - 1 });
  }
  const HY = Array.from({ length: 13 }, (_, i) => ({
    b: i, ang: -Math.PI / 2 + (hash(i * 7.1 + 2) - 0.5) * 1.1, len: 46 + 26 * hash(i * 2.3 + 5), seed: i * 1.7, t0: 0.9 + 0.12 * i
  }));
  const LS = { x: 350, y: 206, r: 90 };
  const LV = { x: 822, y: 222, r: 90 };
  const NB3 = 10;
  const CUT_ORDER = [4, 1, 7, 2, 6, 0, 5, 3, 8];
  const cutT = b => 3.0 + CUT_ORDER.indexOf(b) * 0.3;
  const V = { cx: 600, bot: 430, w: 150, h: 196 };

  function chainPos(q, t) { return { x: LS.x - 66 + q * 14.6, y: LS.y + 12 + 14 * Math.sin(q * 0.95 + t * 1.2) }; }
  function beadFree(q) {
    const l = q > 0 ? cutT(q - 1) : 0, r = q < NB3 - 1 ? cutT(q) : 0;
    return Math.max(l, r);
  }

  function drawStep3(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 3, 0, 0.4), L('麴菌把黃豆蛋白質分解做醬油；酒再變成醋', 'Koji breaks soy protein for soy sauce; wine turns into vinegar'), COL.coral);

    /* ═════ 左：黃豆＋麴菌 → 醬油 ═════ */
    const aL = fin(s, 3, 0.2, 0.45);
    O4.panel(c, 24, 86, 444, 384, { a: aL, col: COL.coral });
    P(c, aL, L('黃豆＋麴菌', 'Soybeans + koji'), 40, 114, COL.coral, 22, 'left', false, 200);
    withA(c, aL, () => {
      /* 淺盤 */
      c.fillStyle = 'rgba(200,235,245,0.14)'; c.strokeStyle = 'rgba(225,245,255,0.8)'; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(40, 378); c.lineTo(52, 400); c.lineTo(246, 400); c.lineTo(258, 378); c.stroke();
      c.fillRect(52, 390, 194, 10);
      BEANS.forEach((b, i) => {
        const k = back(seg(u, 0.3 + i * 0.05, 0.6 + i * 0.05));
        if (k <= 0.01) return;
        c.save(); c.translate(b.x, b.y); c.scale(k, k);
        bean(c, 0, 0, 15, 11, b.r * 0.4);
        c.restore();
      });
      /* 白色絨毛（菌絲覆蓋）＋菌絲 */
      const cov = seg(u, 1.5, 3.6);
      if (cov > 0.02) {
        BEANS.forEach((b, i) => W5.glow(c, b.x, b.y - 4, 22, '#f2f6ec', 0.35 * cov));
      }
      HY.forEach((h, i) => {
        const b = BEANS[h.b];
        const k = ease(seg(u, h.t0, h.t0 + 2.0));
        hypha(c, b.x, b.y - 8, h.ang, h.len, t, h.seed, k, seg(u, 2.6 + i * 0.06, 3.2 + i * 0.06), 1);
      });
    });
    T(c, aL * seg(u, 1.6, 2.0), L('絲狀麴菌長出來', 'Koji mold grows'), 40, 160, KOJI, 22, 'left');

    /* 放大鏡：蛋白質被切成胺基酸 */
    const k1 = fin(s, 3, 2.1, 0.5);
    O4.loupe(c, LS.x, LS.y, LS.r, k1, c2 => {
      c2.fillStyle = 'rgba(239,207,124,0.10)'; c2.fillRect(LS.x - LS.r, LS.y - LS.r, LS.r * 2, LS.r * 2);
      /* 菌絲穿過鏡面左上 */
      const hp = [];
      for (let i = 0; i <= 10; i++) hp.push({ x: LS.x - 96 + i * 9, y: LS.y - 92 + i * 5 + 4 * Math.sin(i * 0.8 + t * 1.3) });
      c2.lineCap = 'round';
      c2.strokeStyle = 'rgba(11,26,21,0.7)'; c2.lineWidth = 13; c2.beginPath(); hp.forEach((p, i) => i ? c2.lineTo(p.x, p.y) : c2.moveTo(p.x, p.y)); c2.stroke();
      c2.strokeStyle = KOJI; c2.lineWidth = 9; c2.beginPath(); hp.forEach((p, i) => i ? c2.lineTo(p.x, p.y) : c2.moveTo(p.x, p.y)); c2.stroke();
      const tip = hp[10];
      W5.glow(c2, tip.x, tip.y, 18, '#ffffff', 0.35 + 0.2 * Math.sin(t * 4));
      /* 胺基酸珠位置 */
      const pos = [];
      for (let q = 0; q < NB3; q++) {
        const base = chainPos(q, t), tf = beadFree(q);
        const k = ease(seg(u, tf, tf + 1.0));
        const sx = base.x + (hash(q * 3.7) - 0.5) * 50, sy = base.y + (hash(q * 5.3 + 1) - 0.5) * 60 + 10;
        pos.push({ x: lerp(base.x, sx + 6 * Math.sin(t * 1.4 + q), k), y: lerp(base.y, sy + 6 * Math.cos(t * 1.2 + q), k) });
      }
      /* 鍵（未切斷的） */
      for (let b = 0; b < NB3 - 1; b++) {
        if (u >= cutT(b)) continue;
        O4.bond(c2, pos[b].x, pos[b].y, pos[b + 1].x, pos[b + 1].y, { col: WOOL, lw: 3.5 });
      }
      /* 麴菌放出的小光點飛向要切的鍵（示意） */
      for (let b = 0; b < NB3 - 1; b++) {
        const tc = cutT(b), k = seg(u, tc - 0.45, tc);
        if (k <= 0 || k >= 1) continue;
        const mx = (pos[b].x + pos[b + 1].x) / 2, my = (pos[b].y + pos[b + 1].y) / 2;
        const p = qb(tip, { x: (tip.x + mx) / 2 + 20, y: tip.y }, { x: mx, y: my }, ease(k));
        W5.glow(c2, p.x, p.y, 10, '#ffffff', 0.7); W5.ball(c2, p.x, p.y, 3.2, '#ffffff');
      }
      pos.forEach((p, q) => O4.aminoBead(c2, p.x, p.y, 8, AA[q % 4], { glow: bump(u, beadFree(q), beadFree(q) + 0.1, beadFree(q) + 0.3, beadFree(q) + 0.7) > 0.05 ? AA[q % 4] : null }));
      for (let b = 0; b < NB3 - 1; b++) {
        const tc = cutT(b);
        spark(c2, (pos[b].x + pos[b + 1].x) / 2, (pos[b].y + pos[b + 1].y) / 2, seg(u, tc, tc + 0.4), COL.yellow, 0.6);
      }
    }, { from: [150, 350], handleAng: 2.4 });
    const lblA = seg(u, 2.8, 3.2);
    T(c, lblA * (1 - seg(u, 4.8, 5.1)), L('蛋白質（長鏈）', 'Protein (long chain)'), LS.x, 316, WOOL, 22, 'center');
    T(c, seg(u, 5.0, 5.3), L('➜ 胺基酸（小分子）', '➜ amino acids (small)'), LS.x, 316, COL.yellow, 22, 'center');

    /* 胺基酸流入醬油瓶 */
    const flowA = seg(u, 5.3, 5.7);
    const fill = ease(seg(u, 5.6, 8.4));
    withA(c, flowA, () => {
      for (let i = 0; i < 5; i++) {
        const ph = frac(u * 0.9 + i / 5);
        const p = qb({ x: LS.x + 40, y: 330 }, { x: 430, y: 320 }, { x: 412, y: 366 }, ph);
        O4.aminoBead(c, p.x, p.y, 5, AA[i % 4], { a: Math.sin(ph * Math.PI) });
      }
    });
    bottle(c, 412, 458, 92, SOY, 0.05 + 0.75 * fill, aL);
    P(c, seg(u, 6.4, 6.8), L('醬油（麴菌）', 'Soy sauce (koji)'), 268, 438, COL.coral, 22, 'center', false, 220);

    /* ═════ 右：酒＋醋酸菌 → 醋（示意） ═════ */
    const aR = fin(s, 3, 0.7, 0.45);
    O4.panel(c, 492, 86, 444, 384, { a: aR, col: COL.pink });
    P(c, aR, L('酒＋醋酸菌（示意）', 'Wine + acetic bacteria'), 508, 114, COL.pink, 22, 'left', false, 280);
    const vk = ease(seg(u, 4.0, 8.0));
    const vly = V.bot - 3 - (V.h - 6) * 0.6;
    const liq = 'rgba(' + Math.round(lerp(178, 222, vk)) + ',' + Math.round(lerp(62, 160, vk)) + ',' + Math.round(lerp(96, 78, vk)) + ',0.5)';
    O4.beaker(c, V.cx, V.bot, V.w, V.h, { a: aR, level: 0.6, liq, wob: 0.8, phase: t * 1.5 });
    withA(c, aR, () => {
      /* 液面菌膜（醋酸菌聚在接觸空氣的液面） */
      const film = seg(u, 2.2, 5.5);
      if (film > 0.02) {
        c.fillStyle = 'rgba(246,230,200,' + (0.75 * film).toFixed(3) + ')';
        c.beginPath(); c.moveTo(V.cx - V.w / 2 + 3, vly);
        for (let x = V.cx - V.w / 2 + 3; x <= V.cx + V.w / 2 - 3; x += 5) c.lineTo(x, vly - 1 + 1.5 * Math.sin(x * 0.2 + t * 2));
        for (let x = V.cx + V.w / 2 - 3; x >= V.cx - V.w / 2 + 3; x -= 5) c.lineTo(x, vly + 3 + 4 * film + 1.5 * Math.sin(x * 0.15 + t * 1.6));
        c.closePath(); c.fill();
      }
      const nA = Math.floor(14 * seg(u, 1.6, 6));
      for (let j = 0; j < nA; j++) {
        const x = V.cx - 62 + 124 * hash(j * 2.9 + 4) + 3 * Math.sin(t * 1.5 + j);
        const y = vly + 6 + 22 * hash(j * 7.3) + 2 * Math.cos(t * 1.3 + j);
        rodCell(c, x, y, 9, 3.6, j + t * 0.2, ACETO, seg(u, 1.6 + j * 0.3, 2.0 + j * 0.3), false);
      }
    });
    T(c, aR * seg(u, 2.4, 2.8), L('液面接觸空氣', 'Surface meets air'), V.cx, 196, COL.dim, 22, 'center');

    const k2 = fin(s, 3, 3.0, 0.5);
    O4.loupe(c, LV.x, LV.y, LV.r, k2, c2 => {
      const sy = LV.y - 34;
      c2.fillStyle = 'rgba(200,235,245,0.05)'; c2.fillRect(LV.x - LV.r, LV.y - LV.r, LV.r * 2, sy - LV.y + LV.r);
      c2.fillStyle = 'rgba(214,140,90,0.16)'; c2.fillRect(LV.x - LV.r, sy, LV.r * 2, LV.r * 2);
      c2.fillStyle = 'rgba(246,230,200,0.5)';
      c2.beginPath(); c2.moveTo(LV.x - LV.r, sy);
      for (let x = LV.x - LV.r; x <= LV.x + LV.r; x += 6) c2.lineTo(x, sy + 2 * Math.sin(x * 0.12 + t * 2));
      for (let x = LV.x + LV.r; x >= LV.x - LV.r; x -= 6) c2.lineTo(x, sy + 14 + 2 * Math.sin(x * 0.1 + t * 1.5));
      c2.closePath(); c2.fill();
      [-52, 0, 50].forEach((ox, j) => rodCell(c2, LV.x + ox + 4 * Math.sin(t * 1.3 + j), sy + 8 + 2 * Math.cos(t * 2 + j), 40, 12, 0.15 * Math.sin(t + j), ACETO, 1, false));
      [0, 1, 2].forEach(i => {
        const tm = 4.2 + i * 0.85;
        const up = ease(seg(u, tm - 1.0, tm)), dn = ease(seg(u, tm + 0.3, tm + 1.4));
        const hx = LV.x - 58 + i * 58 + 4 * Math.sin(t * 1.2 + i);
        const y0 = LV.y + 40 + (i % 2) * 22 + 5 * Math.cos(t * 1.1 + i);
        const y = lerp(y0, sy + 34, up) + (y0 - 4 - (sy + 34)) * dn;
        const mk = seg(u, tm - 0.05, tm + 0.35);
        ethanol(c2, hx, y, 0.62, 0.3 * Math.sin(t + i), 1 - mk, null);
        acetic(c2, hx, y, 0.62, 0.3 * Math.sin(t + i), mk, mk > 0 && mk < 1 ? ACETO : null);
        spark(c2, hx, y, seg(u, tm, tm + 0.4), ACETO, 0.6);
      });
    }, { from: [V.cx + 20, vly + 4], handleAng: 0.9 });
    T(c, seg(u, 3.4, 3.8) * (1 - seg(u, 4.4, 4.7)), L('酒精', 'Alcohol'), LV.x, 332, COL.teal, 22, 'center');
    T(c, seg(u, 4.6, 4.9), L('酒精 ➜ 醋酸', 'Alcohol ➜ acetic acid'), 800, 332, ACETO, 22, 'center', false, 240);
    O4.stamp(c, L('變酸 ➜ 醋', 'Sour ➜ vinegar'), 790, 380, COL.pink, seg(u, 7.0, 7.5), aR, 22, 220);
    vinegarIcon(c, 892, 414, t, seg(u, 7.4, 7.8));

    O4.caption(c, fin(s, 3, 9.2, 0.5), L('麴菌把黃豆蛋白質分解成胺基酸 ➜ 醬油；酒再經醋酸菌作用 ➜ 醋', 'Koji turns soy protein into amino acids ➜ soy sauce; wine ➜ vinegar'), COL.coral);
  }

  /* ================================================================
     第 4 步：微生物 ↔ 發酵食品 配對
     ================================================================ */
  const ROWY = [160, 238, 316, 394];
  const MIC = [
    { name: () => L('酵母菌', 'Yeast'), col: YEAST, food: 1 },
    { name: () => L('乳酸菌', 'Lactic bacteria'), col: LACTO, food: 3 },
    { name: () => L('麴菌', 'Koji mold'), col: KOJI, food: 0 },
    { name: () => L('醋酸菌', 'Acetic bacteria'), col: ACETO, food: 2, extra: true }
  ];
  const FOOD = [
    { name: () => L('醬油', 'Soy sauce'), icon: soyIcon, col: COL.coral },
    { name: () => L('酒', 'Wine'), icon: wineIcon, col: '#ff7a95' },
    { name: () => L('醋', 'Vinegar'), icon: vinegarIcon, col: VIN },
    { name: () => L('乳酸飲料', 'Lactic drinks'), icon: drinkIcon, col: COL.pink }
  ];
  const lineT = i => 1.8 + i * 1.55;

  function micIcon(c, i, x, y, t) {
    if (i === 0) yeastCell(c, x, y, 18, 15, 0.2 * Math.sin(t), 0.5 + 0.3 * Math.sin(t * 1.5), t, 1);
    else if (i === 1) { rodCell(c, x - 6, y - 7, 26, 9, 0.5 + 0.1 * Math.sin(t * 1.4), LACTO, 1); rodCell(c, x + 6, y + 8, 26, 9, -0.3 + 0.1 * Math.cos(t * 1.2), LACTO, 1, true); }
    else if (i === 2) {
      c.save(); c.translate(x, y + 12);
      bean(c, 0, 4, 14, 9, 0);
      hypha(c, -4, 0, -Math.PI / 2 - 0.4, 30, t, 1, 1, 1, 0.8);
      hypha(c, 6, 0, -Math.PI / 2 + 0.4, 26, t, 3, 1, 1, 0.8);
      c.restore();
    } else { rodCell(c, x - 6, y - 6, 20, 8, 0.2 + 0.1 * Math.sin(t * 1.6), ACETO, 1); rodCell(c, x + 7, y + 7, 20, 8, -0.4 + 0.1 * Math.cos(t * 1.3), ACETO, 1); }
  }

  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 4, 0, 0.4), L('配對：哪一種微生物做出哪一種發酵食品？', 'Match each microbe to its fermented food'), COL.teal);
    const aH = fin(s, 4, 0.2, 0.4);
    T(c, aH, L('微生物', 'Microbes'), 210, 106, COL.teal, 22, 'center');
    T(c, aH, L('發酵食品', 'Fermented foods'), 770, 106, COL.teal, 22, 'center');

    /* 配對線（先畫在卡片底下） */
    MIC.forEach((m, i) => {
      const t0 = lineT(i), k = ease(seg(u, t0, t0 + 0.7));
      if (k <= 0.01) return;
      const A = { x: 380, y: ROWY[i] }, B = { x: 620, y: ROWY[m.food] };
      const p1 = { x: 495, y: A.y }, p2 = { x: 490, y: B.y };
      const pt = q => { const r = 1 - q; return { x: r * r * r * A.x + 3 * r * r * q * p1.x + 3 * r * q * q * p2.x + q * q * q * B.x, y: r * r * r * A.y + 3 * r * r * q * p1.y + 3 * r * q * q * p2.y + q * q * q * B.y }; };
      const pts = []; for (let q = 0; q <= k + 1e-6; q += 0.04) pts.push(pt(Math.min(q, k)));
      c.save(); c.lineCap = 'round';
      c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = 8; c.beginPath(); pts.forEach((p, j) => j ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke();
      c.strokeStyle = m.col; c.lineWidth = 4;
      if (k >= 1) { c.setLineDash([12, 8]); c.lineDashOffset = -t * 30; }
      c.beginPath(); pts.forEach((p, j) => j ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke();
      c.restore();
      const head = pt(k < 1 ? k : frac(t * 0.45 + i * 0.25));
      W5.glow(c, head.x, head.y, 16, m.col, 0.8); W5.ball(c, head.x, head.y, 5, m.col);
    });

    /* 左：微生物卡 */
    MIC.forEach((m, i) => {
      const a = seg(u, 0.3 + i * 0.15, 0.7 + i * 0.15);
      if (a <= 0.02) return;
      const t0 = lineT(i);
      const hi = bump(u, t0 - 0.4, t0 - 0.2, t0 + 0.6, t0 + 0.9);
      const x = 40, y = ROWY[i] - 32, w = 340, h = 64;
      if (hi > 0.02) W5.glow(c, x + w / 2, ROWY[i], 170, m.col, 0.15 * hi);
      O4.panel(c, x, y, w, h, { a, col: m.col, lw: 2.2 + 2 * hi });
      withA(c, a, () => micIcon(c, i, 82, ROWY[i], t));
      T(c, a, m.name(), 116, ROWY[i], m.col, 22, 'left', false, 170);
      if (m.extra) P(c, a, L('補充', 'Extra'), 366, ROWY[i], COL.dim, 22, 'right');
    });
    /* 右：食品卡 */
    FOOD.forEach((f, j) => {
      const a = seg(u, 0.5 + j * 0.15, 0.9 + j * 0.15);
      if (a <= 0.02) return;
      const mi = MIC.findIndex(m => m.food === j), t0 = lineT(mi);
      const ok = seg(u, t0 + 0.7, t0 + 1.0);
      const flash = bump(u, t0 + 0.7, t0 + 0.8, t0 + 1.0, t0 + 1.5);
      const x = 620, y = ROWY[j] - 32, w = 300, h = 64;
      if (flash > 0.02) W5.glow(c, x + w / 2, ROWY[j], 170, f.col, 0.18 * flash);
      O4.panel(c, x, y, w, h, { a, col: ok > 0.5 ? f.col : 'rgba(246,243,234,0.3)', lw: 2.2 + 2 * flash });
      f.icon(c, 668, ROWY[j] - 4, t, a);
      T(c, a, f.name(), 712, ROWY[j], ok > 0.5 ? f.col : COL.white, 22, 'left', false, 150);
      O4.okBadge(c, 890, ROWY[j], 17, true, ok);
      spark(c, 890, ROWY[j], seg(u, t0 + 0.7, t0 + 1.2), f.col);
    });

    /* 總結 */
    const sk = seg(u, 8.0, 8.5);
    if (sk > 0.02) withA(c, sk, () => W5.glow(c, 480, 448, 240, COL.yellow, 0.1 + 0.06 * Math.sin(t * 3)));
    P(c, sk, L('大分子 ➜ 小分子；延長保存＋獨特風味', 'Big ➜ small molecules: longer keeping + unique flavor'), 480, 448, COL.yellow, 24, 'center', false, 880);

    O4.caption(c, fin(s, 4, 9.3, 0.5), L('發酵：微生物把大分子分解成小分子，能延長保存、產生獨特風味', 'Microbes break big molecules into small ones: longer keeping, unique flavor'), COL.teal);
  }

  W5.register('ferment', {
    canvas: 'cvs-ferment',
    steps: [11, 11, 11, 11],
    draw(c, s) {
      O4.backdrop(c);
      if (s.n === 1) drawStep1(c, s);
      else if (s.n === 2) drawStep2(c, s);
      else if (s.n === 3) drawStep3(c, s);
      else drawStep4(c, s);
    }
  });
})();
