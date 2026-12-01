/* ==================================================================
   organics_3_eco_1129_v1.js ｜ Tab 3-2：塑膠污染與生物可分解塑膠（聚乳酸 PLA）（cvs-eco，960×540）
   四步：1 百年難分解的塑膠垃圾 → 2 減塑三行動（重複用・減量・回收） → 3 玉米變聚乳酸 PLA → 4 微生物分解循環
   V2（細膩版）：
     1 時間軸滾動（今天→數月→數十年→數百年）：左落葉果皮被微生物圍上、縮小變腐植土、長出新芽；
       右塑膠袋＋寶特瓶幾乎原封不動（微微褪色、細裂紋），微生物繞過不理會
     2 三張卡各一段小動畫：環保杯重複裝水 ×3／塑膠袋一疊減到一個＋垃圾堆縮小／瓶子→回收箱→洗淨→粉碎→熔化再製
     3 玉米粒飛進發酵槽（冒泡、變色）→ 乳酸單體一顆顆串成長鏈（接合處放出 H₂O）→ 顆粒落入擠出機 → 模具裡長出 PLA 杯
     4 循環圖：光點帶著物件沿橢圓繞行（玉米→PLA 杯→堆肥微生物→CO₂＋H₂O 散開→光合作用長回玉米），中央字不再被壓
   draw 為時間純函式（只看 s.t / s.u / s.n；粒子用 W5.hash＋解析式）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O3 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = O3.L, T = O3.T, P = O3.P, fin = O3.fin, withA = O3.withA, mixHex = O3.mixHex;

  const bump = (u, a, b, c2, d) => seg(u, a, b) * (1 - seg(u, c2, d));
  const qb = (p0, p1, p2, k) => { const m = 1 - k; return { x: m * m * p0.x + 2 * m * k * p1.x + k * k * p2.x, y: m * m * p0.y + 2 * m * k * p1.y + k * k * p2.y }; };
  const frac = v => v - Math.floor(v);
  const WATER_LBL = '#8fd8ff';
  const PLA_COL = '#9ef0ce';

  /* ── 細菌（桿菌）：與 organics_3_smart 第 1 步同一造型（len 半長、w 半寬、sc 縮放） ── */
  function germ(c, x, y, ang, o) {
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const sc = o.sc == null ? 1 : o.sc;
    const Lh = (o.len || 17) * sc, Wh = (o.w || 8.5) * sc, t = o.t || 0, sd = o.seed || 0;
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.rotate(ang);
    const outline = () => {
      const N = 18, top = [], bot = [];
      for (let j = 0; j <= N; j++) {
        const q = -1 + 2 * j / N, xx = q * Lh;
        const hw = Wh * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(q), 3)), 1 / 3);
        top.push([xx, -hw]); bot.push([xx, hw]);
      }
      c.beginPath();
      top.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
      for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]);
      c.closePath();
    };
    c.save(); c.translate(1.5, 2.5); c.fillStyle = 'rgba(11,26,21,0.32)'; outline(); c.fill(); c.restore();
    c.strokeStyle = '#6fbf45'; c.lineWidth = 1.6; c.lineCap = 'round';
    for (let k = -1; k <= 1; k += 2) {
      c.beginPath();
      for (let j = 0; j <= 10; j++) {
        const s = j / 10, px = -Lh - s * Wh * 2.3;
        const py = k * Wh * 0.3 + k * s * 4 + Math.sin(s * 7 - t * 9 + sd + k) * 3 * s;
        j ? c.lineTo(px, py) : c.moveTo(px, py);
      }
      c.stroke();
    }
    const body = '#8fdc5a';
    const g = c.createLinearGradient(0, -Wh, 0, Wh);
    g.addColorStop(0, mixHex(body, '#ffffff', 0.35)); g.addColorStop(0.45, body); g.addColorStop(1, mixHex(body, '#0b1a15', 0.35));
    c.fillStyle = g; outline(); c.fill();
    c.lineWidth = 1.6; c.strokeStyle = '#2f6b1e'; c.stroke();
    c.fillStyle = '#4e9a2c';
    [-0.5, 0.05, 0.52].forEach((q, i) => { c.beginPath(); c.arc(q * Lh, (hash(sd * 3.1 + i) - 0.5) * Wh * 0.7, Wh * 0.2, 0, TAU); c.fill(); });
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(-Lh * 0.55, -Wh * 0.5); c.lineTo(Lh * 0.55, -Wh * 0.5); c.stroke();
    c.restore();
  }

  /* 小閃光（四芒星） */
  function twinkle(c, x, y, r, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    W5.glow(c, x, y, r * 1.8, '#fff6c8', 0.55);
    c.fillStyle = '#fffbe6';
    c.beginPath();
    c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r);
    c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill();
    c.restore();
  }

  /* 土壤剖面：天空條＋地表線＋分層土壤＋小石子 */
  function soilScene(c, x0, x1, skyY, surfY, botY, seed, tint) {
    const sg = c.createLinearGradient(0, skyY, 0, surfY);
    sg.addColorStop(0, 'rgba(77,210,255,0.06)'); sg.addColorStop(1, 'rgba(77,210,255,0.14)');
    c.fillStyle = sg; W5.rr(c, x0, skyY, x1 - x0, surfY - skyY + 8, 10); c.fill();
    c.save(); W5.rr(c, x0, skyY, x1 - x0, botY - skyY, 10); c.clip();
    const g = c.createLinearGradient(0, surfY, 0, botY);
    g.addColorStop(0, tint ? '#4a3a2a' : '#5a4230'); g.addColorStop(0.35, tint ? '#3d3127' : '#47331f'); g.addColorStop(1, '#2a2119');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(x0, surfY);
    for (let x = x0; x <= x1; x += 12) c.lineTo(x, surfY + 2.5 * Math.sin(x * 0.07 + seed));
    c.lineTo(x1, botY); c.lineTo(x0, botY); c.closePath(); c.fill();
    /* 分層線與小石子 */
    c.strokeStyle = 'rgba(246,243,234,0.06)'; c.lineWidth = 2;
    for (let k = 1; k <= 2; k++) {
      const yy = surfY + (botY - surfY) * k / 3;
      c.beginPath(); for (let x = x0; x <= x1; x += 14) { const y = yy + 3 * Math.sin(x * 0.05 + k * 2 + seed); x === x0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
    }
    for (let i = 0; i < 22; i++) {
      const px = x0 + 10 + hash(i * 3.1 + seed) * (x1 - x0 - 20), py = surfY + 14 + hash(i * 5.7 + seed) * (botY - surfY - 22);
      c.fillStyle = i % 3 ? 'rgba(160,130,100,0.35)' : 'rgba(200,180,150,0.28)';
      c.beginPath(); c.ellipse(px, py, 3 + 3 * hash(i * 2.3 + seed), 2 + 2 * hash(i * 4.4 + seed), hash(i) * 3, 0, TAU); c.fill();
    }
    c.restore();
    c.strokeStyle = 'rgba(160,220,140,0.55)'; c.lineWidth = 2;
    c.beginPath(); for (let x = x0 + 2; x <= x1 - 2; x += 12) { const y = surfY + 2.5 * Math.sin(x * 0.07 + seed); x === x0 + 2 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
  }

  /* ================================================================
     第 1 步：時間軸滾動 → 落葉被分解 vs 塑膠原封不動
     ================================================================ */
  const TL = { x0: 170, x1: 790, y: 104 };
  const TICKS = [L('今天', 'Today'), L('數月', 'Months'), L('數十年', 'Decades'), L('數百年', 'Centuries')];
  const tlK = u => (ease(seg(u, 1.0, 3.6)) + ease(seg(u, 4.2, 5.6)) + ease(seg(u, 6.2, 7.6))) / 3;
  const SURF = 288, SKY = 204, SOILB = 420;

  /* 樹葉（有被啃食的鋸齒缺口）：d 0..1 分解程度 */
  function leaf(c, x, y, len, ang, d, t) {
    if (d >= 0.98) return;
    const sc = 1 - 0.8 * d;
    const col = d < 0.5 ? mixHex('#6dd47e', '#b58a46', d * 2) : mixHex('#b58a46', '#5a3d22', (d - 0.5) * 2);
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(sc, sc);
    c.globalAlpha *= 1 - seg(d, 0.75, 0.98);
    const N = 40;
    c.beginPath();
    for (let j = 0; j <= N; j++) {
      const th = j / N * TAU;
      const base = Math.abs(Math.sin(th)) ** 0.9;
      const bite = d * 0.55 * Math.max(0, Math.sin(th * 7 + 1.3) * 0.5 + hash(j * 1.7) - 0.45);
      const rx = len * Math.cos(th), ry = len * 0.42 * Math.sin(th) * (0.25 + 0.75 * base);
      const k = 1 - bite;
      j ? c.lineTo(rx * k, ry * k) : c.moveTo(rx * k, ry * k);
    }
    c.closePath();
    c.fillStyle = col; c.fill();
    c.lineWidth = 2; c.strokeStyle = mixHex(col, '#0b1a15', 0.5); c.stroke();
    c.strokeStyle = mixHex(col, '#fff6c8', 0.35); c.lineWidth = 2;
    c.beginPath(); c.moveTo(-len * 0.95, 0); c.lineTo(len * 0.9, 0); c.stroke();
    c.lineWidth = 1.2;
    for (let k = -3; k <= 3; k++) {
      if (!k) continue;
      c.beginPath(); c.moveTo(k * len * 0.22, 0); c.lineTo(k * len * 0.22 + len * 0.16, (k % 2 ? 1 : -1) * len * 0.22); c.stroke();
    }
    c.restore();
    /* 葉柄 */
    if (d < 0.6) {
      c.save(); c.globalAlpha *= 1 - d / 0.6; c.strokeStyle = '#7a5a30'; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x - Math.cos(ang) * len * sc, y - Math.sin(ang) * len * sc);
      c.lineTo(x - Math.cos(ang) * (len + 16) * sc, y - Math.sin(ang) * (len + 16) * sc + 4); c.stroke(); c.restore();
    }
  }

  /* 橘子皮（彎月形）：d 0..1 分解 */
  function peel(c, x, y, r, d) {
    if (d >= 0.98) return;
    const sc = 1 - 0.75 * d;
    const col = d < 0.5 ? mixHex('#ff9f3d', '#a8692e', d * 2) : mixHex('#a8692e', '#4f3520', (d - 0.5) * 2);
    c.save(); c.translate(x, y); c.scale(sc, sc); c.globalAlpha *= 1 - seg(d, 0.75, 0.98);
    c.beginPath(); c.arc(0, 0, r, Math.PI * 1.05, Math.PI * 1.95); c.arc(0, -r * 0.18, r * 0.72, Math.PI * 1.92, Math.PI * 1.08, true); c.closePath();
    c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = mixHex(col, '#0b1a15', 0.5); c.stroke();
    c.fillStyle = mixHex(col, '#fff1d6', 0.5);
    for (let i = 0; i < 6; i++) { const a = Math.PI * (1.15 + i * 0.13); c.beginPath(); c.arc(Math.cos(a) * r * 0.87, Math.sin(a) * r * 0.87 - 2, 1.6, 0, TAU); c.fill(); }
    c.restore();
  }

  /* 塑膠袋（皺皺的半透明袋，部分埋在土裡）：fade 0..1 褪色 */
  function plasticBag(c, x, y, fade, crack, t) {
    const col = mixHex('#e8f4ff', '#b9b2a0', fade * 0.5);
    c.save(); c.translate(x, y); c.rotate(-0.12);
    c.beginPath();
    c.moveTo(-56, 10); c.lineTo(-50, -34); c.quadraticCurveTo(-44, -40, -36, -36);
    c.lineTo(-30, -46); c.quadraticCurveTo(-22, -64, -12, -44); c.lineTo(-8, -38);
    c.lineTo(10, -40); c.lineTo(16, -50); c.quadraticCurveTo(26, -66, 34, -46); c.lineTo(38, -38);
    c.quadraticCurveTo(48, -36, 54, -26); c.lineTo(60, 10); c.closePath();
    c.fillStyle = W5.rgba(col, 0.62); c.fill();
    c.lineWidth = 2; c.strokeStyle = W5.rgba('#f6f3ea', 0.9); c.stroke();
    /* 提把孔 */
    c.fillStyle = 'rgba(13,32,26,0.55)';
    c.beginPath(); c.ellipse(-21, -44, 5, 7, 0.2, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(25, -46, 5, 7, -0.2, 0, TAU); c.fill();
    /* 皺褶 */
    c.strokeStyle = 'rgba(160,190,210,0.6)'; c.lineWidth = 1.5;
    [[-40, -20, -24, 4], [-10, -28, 4, 0], [20, -24, 36, 2], [-30, -6, -14, 8]].forEach(z => { c.beginPath(); c.moveTo(z[0], z[1]); c.quadraticCurveTo((z[0] + z[2]) / 2 + 6, (z[1] + z[3]) / 2 - 6, z[2], z[3]); c.stroke(); });
    /* 印字色塊（褪色） */
    c.fillStyle = W5.rgba(mixHex('#ff5d4d', '#b9a090', fade), 0.7);
    W5.rr(c, -14, -22, 30, 14, 4); c.fill();
    /* 細小裂紋 */
    if (crack > 0.02) {
      c.strokeStyle = 'rgba(90,80,70,' + (0.75 * crack).toFixed(3) + ')'; c.lineWidth = 1;
      [[-44, -10, 1], [30, -30, 2], [44, -4, 3]].forEach(([cx, cy, sd]) => {
        c.beginPath(); c.moveTo(cx, cy);
        for (let j = 1; j <= 4; j++) c.lineTo(cx + j * 4 * crack * (hash(sd + j) > 0.5 ? 1 : 0.6), cy + (hash(sd * 3 + j) - 0.5) * 8 * crack);
        c.stroke();
      });
    }
    c.restore();
  }

  /* 寶特瓶（橫躺）：中心 x,y，長 len；fade 褪色；crack 裂紋 */
  function petBottle(c, x, y, len, ang, fade, crack, o) {
    o = o || {};
    const R = o.r || 20, body = mixHex('#4dd2ff', '#a9b4b0', fade * 0.55);
    c.save(); c.translate(x, y); c.rotate(ang);
    const hl = len / 2;
    c.beginPath();
    c.moveTo(-hl + 6, -R); c.lineTo(hl - 28, -R); c.quadraticCurveTo(hl - 14, -R, hl - 10, -R * 0.45);
    c.lineTo(hl - 4, -R * 0.42); c.lineTo(hl - 4, R * 0.42); c.lineTo(hl - 10, R * 0.45);
    c.quadraticCurveTo(hl - 14, R, hl - 28, R); c.lineTo(-hl + 6, R);
    c.quadraticCurveTo(-hl, R, -hl, R - 6); c.lineTo(-hl, -R + 6); c.quadraticCurveTo(-hl, -R, -hl + 6, -R); c.closePath();
    const g = c.createLinearGradient(0, -R, 0, R);
    g.addColorStop(0, W5.rgba(mixHex(body, '#ffffff', 0.5), 0.55)); g.addColorStop(0.5, W5.rgba(body, 0.3)); g.addColorStop(1, W5.rgba(mixHex(body, '#0b1a15', 0.3), 0.5));
    c.fillStyle = g; c.fill();
    c.lineWidth = 2; c.strokeStyle = W5.rgba(mixHex('#c8f0ff', '#c0c4b8', fade), 0.95); c.stroke();
    /* 瓶身環紋 */
    c.strokeStyle = W5.rgba('#e1f6ff', 0.35); c.lineWidth = 1.5;
    for (let k = 0; k < 3; k++) { const xx = -hl + 14 + k * 8; c.beginPath(); c.moveTo(xx, -R + 2); c.lineTo(xx, R - 2); c.stroke(); }
    /* 標籤 */
    c.fillStyle = mixHex(o.label || '#ff8040', '#a8a090', fade * 0.7);
    c.fillRect(-hl * 0.25, -R + 1, hl * 0.62, R * 2 - 2);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-hl * 0.25, -R + 4, hl * 0.62, 3);
    /* 瓶蓋 */
    c.fillStyle = mixHex('#2f7fd8', '#8a9aa4', fade * 0.5); c.strokeStyle = O3.INK; c.lineWidth = 1.5;
    W5.rr(c, hl - 4, -R * 0.5, 12, R, 3); c.fill(); c.stroke();
    /* 高光 */
    c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 2.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-hl + 10, -R * 0.55); c.lineTo(hl - 34, -R * 0.55); c.stroke();
    if (crack > 0.02) {
      c.strokeStyle = 'rgba(60,70,70,' + (0.8 * crack).toFixed(3) + ')'; c.lineWidth = 1;
      [[-hl + 20, -R + 4, 5], [hl * 0.5, R - 4, 9]].forEach(([cx, cy, sd]) => {
        c.beginPath(); c.moveTo(cx, cy);
        for (let j = 1; j <= 4; j++) c.lineTo(cx + j * 3.5 * crack, cy + (cy < 0 ? 1 : -1) * j * 2.2 * crack + (hash(sd + j) - 0.5) * 3);
        c.stroke();
      });
    }
    c.restore();
  }

  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 1, 0, 0.4), L('石化塑膠很難被微生物分解，埋在土裡數百年仍造成垃圾污染', 'Microbes can’t break down plastic — it lasts for centuries'), COL.coral);

    const k = tlK(u);
    /* 時間軸 */
    const aT = fin(s, 1, 0.2, 0.5);
    withA(c, aT, () => {
      c.lineCap = 'round';
      c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 8;
      c.beginPath(); c.moveTo(TL.x0, TL.y); c.lineTo(TL.x1, TL.y); c.stroke();
      const cx = lerp(TL.x0, TL.x1, k);
      const g = c.createLinearGradient(TL.x0, 0, TL.x1, 0);
      g.addColorStop(0, COL.green); g.addColorStop(0.5, COL.yellow); g.addColorStop(1, COL.coral);
      c.strokeStyle = g; c.lineWidth = 8;
      c.beginPath(); c.moveTo(TL.x0, TL.y); c.lineTo(Math.max(TL.x0 + 0.1, cx), TL.y); c.stroke();
      /* 快轉箭頭（推進時流動） */
      const mv = bump(u, 1.0, 1.2, 3.4, 3.6) + bump(u, 4.2, 4.4, 5.4, 5.6) + bump(u, 6.2, 6.4, 7.4, 7.6);
      if (mv > 0.02) {
        for (let j = 0; j < 3; j++) {
          const x = cx - 18 - j * 14 - ((t * 60) % 14);
          c.save(); c.globalAlpha *= mv * (1 - j * 0.28);
          c.strokeStyle = '#fff6c8'; c.lineWidth = 2.5;
          c.beginPath(); c.moveTo(x - 4, TL.y - 6); c.lineTo(x + 3, TL.y); c.lineTo(x - 4, TL.y + 6); c.stroke(); c.restore();
        }
      }
      TICKS.forEach((lb, i) => {
        const x = lerp(TL.x0, TL.x1, i / 3), on = k >= i / 3 - 0.004;
        c.fillStyle = on ? COL.yellow : '#3b5a50'; c.strokeStyle = O3.INK; c.lineWidth = 2;
        c.beginPath(); c.arc(x, TL.y, 7, 0, TAU); c.fill(); c.stroke();
        const lx = i === 0 ? x - 16 : i === 3 ? x + 16 : x;
        T(c, 1, lb, lx, TL.y + 27, on ? COL.yellow : COL.dim, 22, i === 0 ? 'left' : i === 3 ? 'right' : 'center');
      });
      /* 游標（沙漏時鐘） */
      W5.glow(c, cx, TL.y, 22 + 4 * Math.sin(t * 4), COL.yellow, 0.5);
      c.fillStyle = '#fffbe6'; c.strokeStyle = O3.INK; c.lineWidth = 2.5;
      c.beginPath(); c.arc(cx, TL.y, 11, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = O3.INK; c.lineWidth = 2;
      const ha = t * 5;
      c.beginPath(); c.moveTo(cx, TL.y); c.lineTo(cx + Math.cos(ha) * 7, TL.y + Math.sin(ha) * 7); c.stroke();
      c.beginPath(); c.moveTo(cx, TL.y); c.lineTo(cx, TL.y - 6); c.stroke();
    });
    T(c, aT, L('時間', 'Time'), 116, TL.y, COL.white, 22, 'center');

    /* ── 左：天然落葉與果皮 ── */
    const aL = fin(s, 1, 0.3, 0.5);
    O3.panel(c, 30, 156, 440, 314, { a: aL, col: COL.green });
    P(c, aL, L('天然落葉與果皮', 'Fallen leaves & peels'), 250, 182, COL.green, 22, 'center');
    const dLeaf = ease(seg(u, 1.6, 3.7));
    withA(c, aL, () => {
      soilScene(c, 44, 456, SKY, SURF, SOILB, 1.3, false);
      /* 腐植土斑（落葉分解後） */
      const hum = ease(seg(u, 2.2, 4.0));
      if (hum > 0.02) {
        c.save(); c.globalAlpha *= hum;
        const hg = c.createRadialGradient(250, SURF + 6, 4, 250, SURF + 6, 120);
        hg.addColorStop(0, '#1f1510'); hg.addColorStop(0.7, 'rgba(31,21,16,0.6)'); hg.addColorStop(1, 'rgba(31,21,16,0)');
        c.fillStyle = hg; c.beginPath(); c.ellipse(250, SURF + 10, 130, 34, 0, 0, TAU); c.fill();
        for (let i = 0; i < 26; i++) {
          const px = 250 + (hash(i * 2.9) - 0.5) * 210, py = SURF + 4 + hash(i * 6.1) * 28;
          c.fillStyle = i % 2 ? 'rgba(120,90,60,0.7)' : 'rgba(70,50,32,0.9)';
          c.beginPath(); c.arc(px, py, 2 + 2 * hash(i * 4.3), 0, TAU); c.fill();
        }
        c.restore();
      }
      /* 養分：分解時綠色小點往土裡滲 */
      const nut = bump(u, 1.9, 2.4, 4.6, 6.0) + 0.25 * seg(u, 6.0, 6.5);
      if (nut > 0.02) {
        for (let i = 0; i < 16; i++) {
          const p = frac(u * 0.42 + hash(i * 3.3));
          const px = 250 + (hash(i * 7.7) - 0.5) * 200 + 5 * Math.sin(t * 1.4 + i);
          const py = SURF + 8 + p * (SOILB - SURF - 20);
          c.save(); c.globalAlpha *= nut * Math.sin(p * Math.PI);
          W5.ball(c, px, py, 3.6, '#7ee08a'); c.restore();
        }
      }
      /* 落葉與果皮 */
      leaf(c, 196, SURF - 8, 54, -0.18, dLeaf, t);
      peel(c, 320, SURF - 2, 30, ease(seg(u, 1.9, 3.9)));
      leaf(c, 382, SURF - 5, 34, 0.35, ease(seg(u, 1.7, 3.6)), t);
      /* 新芽（數月後長出、數十年後變小苗） */
      const g1 = ease(seg(u, 3.8, 5.4)), g2 = ease(seg(u, 5.8, 7.6));
      if (g1 > 0.02) {
        const sway = Math.sin(t * 1.6) * 0.06;
        const hgt = 34 * g1 + 34 * g2, bx = 252, by = SURF + 2;
        c.save(); c.translate(bx, by); c.rotate(sway);
        c.strokeStyle = '#4fb85e'; c.lineWidth = 4 + 2 * g2; c.lineCap = 'round';
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-4, -hgt * 0.5, 0, -hgt); c.stroke();
        const lf = (yy, sz, dir) => {
          c.save(); c.translate(0, yy); c.rotate(dir * 0.7);
          c.fillStyle = '#6dd47e'; c.strokeStyle = '#2b6b34'; c.lineWidth = 1.5;
          c.beginPath(); c.ellipse(dir * sz, 0, sz, sz * 0.45, 0, 0, TAU); c.fill(); c.stroke(); c.restore();
        };
        lf(-hgt, 13 * g1, -1); lf(-hgt, 13 * g1, 1);
        if (g2 > 0.02) { lf(-hgt * 0.5, 14 * g2, -1); lf(-hgt * 0.55, 12 * g2, 1); }
        c.restore();
        /* 根 */
        c.strokeStyle = 'rgba(230,214,170,0.75)'; c.lineWidth = 1.8;
        [[-1, 0.8], [1, 0.9], [0, 1.2]].forEach(([dx, l]) => { c.beginPath(); c.moveTo(bx, by + 4); c.quadraticCurveTo(bx + dx * 10, by + 18 * l * g1, bx + dx * 22 * g1, by + (26 + 20 * g2) * l); c.stroke(); });
      }
      /* 微生物：從土裡游向落葉 → 圍著啃 → 分解完散回土中 */
      for (let i = 0; i < 12; i++) {
        const hx = 70 + hash(i * 4.7) * 360, hy = SURF + 40 + hash(i * 8.3) * (SOILB - SURF - 56);
        const side = i < 7 ? 0 : 1;
        const tgx = side === 0 ? 196 + Math.cos(i * 0.9) * 50 : 332 + Math.cos(i * 1.3) * 34;
        const tgy = SURF + 4 + Math.abs(Math.sin(i * 1.7)) * 10 - (i % 3 === 0 ? 20 : 0);
        const go = ease(seg(u, 1.2 + i * 0.07, 2.3 + i * 0.07)) * (1 - ease(seg(u, 3.9, 5.2)));
        const x = lerp(hx, tgx, go) + 6 * Math.sin(t * 1.3 + i * 2.1);
        const y = lerp(hy, tgy, go) + 3 * Math.cos(t * 1.7 + i);
        const ang = go > 0.05 && go < 0.95 ? Math.atan2(tgy - hy, tgx - hx) : (hash(i * 2.2) - 0.5) * 2 + 0.3 * Math.sin(t + i);
        germ(c, x, y, ang, { sc: 0.5, t, seed: i, a: seg(u, 0.9 + i * 0.05, 1.3 + i * 0.05) });
      }
    });
    P(c, bump(u, 1.4, 1.8, 4.0, 4.4), L('微生物', 'Microbes'), 120, 232, '#8fdc5a', 22, 'center');
    P(c, seg(u, 4.6, 5.0), L('變成土壤養分', 'Back to soil'), 150, 232, '#7ee08a', 22, 'center');
    T(c, fin(s, 1, 3.8, 0.5), L('微生物數週～數月即可分解回歸自然', 'Microbes break them down in months'), 250, 446, COL.white, 22, 'center');

    /* ── 右：一般石化塑膠垃圾 ── */
    const aR = fin(s, 1, 0.6, 0.5);
    O3.panel(c, 490, 156, 440, 314, { a: aR, col: COL.coral });
    P(c, aR, L('一般石化塑膠垃圾', 'Plastic waste'), 710, 182, COL.coral, 22, 'center');
    const fade = 0.35 * k, crack = clamp01((k - 0.3) / 0.7);
    withA(c, aR, () => {
      soilScene(c, 504, 916, SKY, SURF, SOILB, 4.1, true);
      plasticBag(c, 628, SURF + 4, fade, crack, t);
      petBottle(c, 790, SURF - 8, 130, -0.08, fade, crack, {});
      /* 前方土堆唇（半埋效果） */
      c.fillStyle = '#4a3a2a';
      c.beginPath(); c.moveTo(560, SURF + 18); c.quadraticCurveTo(630, SURF + 2, 700, SURF + 16); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(722, SURF + 14); c.quadraticCurveTo(790, SURF + 4, 858, SURF + 14); c.closePath(); c.fill();
      /* 微生物：游近 → 轉頭繞開（塑膠旁永遠不停留） */
      for (let i = 0; i < 9; i++) {
        const ph = t * 0.45 + i * TAU / 9;
        const cx = 710 + Math.cos(ph) * (150 + 30 * hash(i * 3.3));
        const cy = 360 + Math.sin(ph) * 46 + 8 * Math.sin(t * 1.1 + i);
        const dx = -Math.sin(ph), dy = Math.cos(ph) * 0.3;
        germ(c, cx, cy, Math.atan2(dy, dx), { sc: 0.5, t, seed: i + 20, a: seg(u, 1.0 + i * 0.05, 1.4 + i * 0.05) });
      }
      /* 「繞過」虛線箭頭 */
      const ar = bump(u, 2.0, 2.5, 5.0, 5.6);
      if (ar > 0.02) {
        c.save(); c.globalAlpha *= ar; c.setLineDash([6, 6]); c.lineDashOffset = -t * 20;
        c.strokeStyle = 'rgba(143,220,90,0.8)'; c.lineWidth = 2.2;
        c.beginPath(); c.ellipse(710, SURF + 4, 170, 52, 0, Math.PI * 0.05, Math.PI * 0.95); c.stroke();
        c.restore();
      }
    });
    P(c, bump(u, 2.0, 2.4, 5.0, 5.4), L('微生物繞過、不分解', 'Microbes ignore it'), 710, 232, '#8fdc5a', 22, 'center');
    P(c, bump(u, 5.6, 6.0, 7.4, 7.7), L('數十年後：幾乎沒變', 'Decades later: barely changed'), 710, 232, COL.white, 22, 'center');
    P(c, seg(u, 7.7, 8.1), L('數百年後：還在土裡', 'Centuries later: still there'), 710, 232, COL.coral, 22, 'center');
    O3.stamp(c, L('數百年難分解・造成環境污染', 'Lasts centuries · Pollution'), 710, 438, COL.coral, seg(u, 7.6, 8.1), 1, 22, 420);

    O3.caption(c, fin(s, 1, 8.4, 0.5), L('合成塑膠便宜耐用，卻因太穩定而難以自然分解，造成陸地與海洋垃圾危機！', 'Plastics are too stable to rot, so litter piles up on land and at sea!'), COL.yellow);
  }

  /* ================================================================
     第 2 步：三張卡各一段小動畫
     ================================================================ */
  const CARD = { y: 92, w: 290, h: 358, xs: [32, 335, 638] };

  /* 卡 1：環保杯（含不鏽鋼吸管），level 0..1 */
  function reuseCup(c, cx, bot, level, t, sip) {
    const top = bot - 104, wt = 40, wb = 31;
    const shape = () => { c.beginPath(); c.moveTo(cx - wt, top); c.lineTo(cx + wt, top); c.lineTo(cx + wb, bot - 8); c.quadraticCurveTo(cx + wb, bot, cx + wb - 8, bot); c.lineTo(cx - wb + 8, bot); c.quadraticCurveTo(cx - wb, bot, cx - wb, bot - 8); c.closePath(); };
    /* 杯體玻璃 */
    shape(); c.fillStyle = 'rgba(185,228,242,0.10)'; c.fill();
    /* 水 */
    if (level > 0.01) {
      const ly = bot - 4 - (bot - top - 10) * level;
      c.save(); shape(); c.clip();
      const g = c.createLinearGradient(0, ly, 0, bot);
      g.addColorStop(0, 'rgba(120,210,255,0.62)'); g.addColorStop(1, 'rgba(60,150,230,0.72)');
      c.fillStyle = g;
      c.beginPath(); c.moveTo(cx - 50, ly);
      for (let x = cx - 50; x <= cx + 50; x += 6) c.lineTo(x, ly + 1.6 * Math.sin(x * 0.2 + t * 5));
      c.lineTo(cx + 50, bot + 2); c.lineTo(cx - 50, bot + 2); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(225,246,255,0.85)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(cx - 44, ly); c.lineTo(cx + 44, ly); c.stroke();
      c.restore();
    }
    /* 杯套 */
    c.save(); shape(); c.clip();
    c.fillStyle = 'rgba(51,204,153,0.55)'; c.fillRect(cx - 50, top + 40, 100, 30);
    c.strokeStyle = 'rgba(220,255,240,0.5)'; c.lineWidth = 1.2;
    for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(cx - 40 + k * 16, top + 42); c.lineTo(cx - 46 + k * 16, top + 68); c.stroke(); }
    c.restore();
    shape(); c.lineWidth = 2.6; c.strokeStyle = 'rgba(225,245,255,0.9)'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(cx - wt + 8, top + 8, 5, bot - top - 24);
    /* 吸管（喝水時管內水往上流） */
    c.lineCap = 'round';
    c.strokeStyle = '#2a3a38'; c.lineWidth = 8;
    c.beginPath(); c.moveTo(cx - 12, bot - 10); c.lineTo(cx - 22, top - 22); c.lineTo(cx - 36, top - 34); c.stroke();
    c.strokeStyle = '#c9d6dc'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(cx - 12, bot - 10); c.lineTo(cx - 22, top - 22); c.lineTo(cx - 36, top - 34); c.stroke();
    if (sip > 0.02) {
      c.save(); c.setLineDash([5, 7]); c.lineDashOffset = t * 40;
      c.strokeStyle = 'rgba(120,210,255,' + (0.95 * sip).toFixed(3) + ')'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(cx - 12, bot - 10); c.lineTo(cx - 22, top - 22); c.lineTo(cx - 36, top - 34); c.stroke(); c.restore();
    }
  }

  function drawCard1(c, cx, u, t, a) {
    const bot = 318;
    const S = n => 1.2 + n * 2.4;
    let level = 0.06, stream = 0, sip = 0, cnt = 0, flash = 0;
    for (let n = 0; n < 3; n++) {
      const s0 = S(n);
      if (u >= s0) {
        level = lerp(0.06, 0.86, ease(seg(u, s0, s0 + 1.1)));
        stream = bump(u, s0 - 0.1, s0, s0 + 1.05, s0 + 1.25);
        if (n < 2) { const dk = ease(seg(u, s0 + 1.5, s0 + 2.2)); level = lerp(level, 0.06, dk); sip = bump(u, s0 + 1.45, s0 + 1.6, s0 + 2.1, s0 + 2.3); }
        if (u >= s0 + 1.1) { cnt = n + 1; flash = 1 - seg(u, s0 + 1.1, s0 + 1.6); }
      }
    }
    withA(c, a, () => {
      /* 水龍頭 */
      const fx = cx - 6, fy = 176;
      c.fillStyle = '#9aa7ad'; c.strokeStyle = O3.INK; c.lineWidth = 2;
      W5.rr(c, fx - 6, 150, 74, 16, 6); c.fill(); c.stroke();
      W5.rr(c, fx - 8, 150, 16, 30, 5); c.fill(); c.stroke();
      c.fillStyle = '#c8d5d8'; W5.rr(c, fx + 34, 140, 22, 10, 4); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(fx, 153, 60, 3);
      if (stream > 0.02) {
        const ly = bot - 4 - (bot - 104 - 10) * level;
        c.save(); c.globalAlpha *= stream;
        const sg = c.createLinearGradient(fx - 4, 0, fx + 4, 0);
        sg.addColorStop(0, 'rgba(120,210,255,0.5)'); sg.addColorStop(0.5, 'rgba(225,246,255,0.95)'); sg.addColorStop(1, 'rgba(120,210,255,0.5)');
        c.fillStyle = sg; c.fillRect(fx - 4, fy + 4, 8, ly - fy - 4);
        c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1.5; c.setLineDash([6, 10]); c.lineDashOffset = -t * 120;
        c.beginPath(); c.moveTo(fx, fy + 4); c.lineTo(fx, ly); c.stroke(); c.setLineDash([]);
        for (let j = 0; j < 5; j++) {
          const p = frac(t * 2.2 + j / 5), an = -Math.PI / 2 + (j - 2) * 0.5;
          W5.ball(c, fx + Math.cos(an) * 16 * p, ly + Math.sin(an) * 12 * p + 14 * p * p, 2.4 * (1 - p), '#bfe9ff');
        }
        c.restore();
      }
      reuseCup(c, cx, bot, level, t, sip);
      /* 計數 */
      if (cnt > 0) {
        W5.glow(c, cx - 92, 258, 34, COL.teal, 0.5 * flash);
        const sc = 1 + 0.25 * flash;
        c.save(); c.translate(cx - 92, 258); c.scale(sc, sc);
        P(c, 1, '×' + cnt, 0, 0, COL.teal, 26, 'center');
        c.restore();
        twinkle(c, cx + 30, 226, 9, flash);
      }
      if (u > 8.2) twinkle(c, cx - 26, 230 + 4 * Math.sin(t * 2), 7 + 2 * Math.sin(t * 5), 0.5 + 0.5 * Math.sin(t * 3));
    });
  }

  /* 卡 2：一疊塑膠袋 → 只剩一個；垃圾堆縮小 */
  function flatBag(c, x, y, w, col, a) {
    c.save(); c.globalAlpha *= a;
    c.fillStyle = W5.rgba(col, 0.85); c.strokeStyle = 'rgba(11,26,21,0.7)'; c.lineWidth = 1.5;
    W5.rr(c, x - w / 2, y - 6, w, 12, 4); c.fill(); c.stroke();
    c.strokeStyle = W5.rgba(col, 0.95); c.lineWidth = 2.4;
    c.beginPath(); c.ellipse(x - w * 0.22, y - 6, 8, 7, 0, Math.PI, TAU); c.stroke();
    c.beginPath(); c.ellipse(x + w * 0.22, y - 6, 8, 7, 0, Math.PI, TAU); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(x - w / 2 + 4, y - 4, w - 8, 2);
    c.restore();
  }
  const BAGC = ['#f6f3ea', '#ffd0c0', '#d7f0ff', '#fff3b0', '#f6f3ea', '#e0ffe8'];
  function drawCard2(c, cx, u, t, a) {
    withA(c, a, () => {
      
      T(c, 1, L('垃圾量', 'Trash'), cx + 66, 170, COL.white, 22, 'center');
      /* 袋子堆：最上面的先一個個飄走 */
      const bx = cx - 78, by0 = 330;
      let left = 6;
      for (let j = 0; j < 6; j++) {
        const lt = 1.4 + (5 - j) * 0.9;
        const k = j === 0 ? 0 : ease(seg(u, lt, lt + 0.7));
        if (j > 0 && u >= lt + 0.35) left--;
        if (k >= 0.99) continue;
        const y = by0 - j * 16 - 70 * k, x = bx - 40 * k + 4 * Math.sin(t * 2 + j) * k;
        c.save(); c.translate(x, y); c.rotate(-0.6 * k + 0.03 * Math.sin(t * 1.5 + j));
        flatBag(c, 0, 0, 84, BAGC[j], 1 - k);
        c.restore();
        if (k > 0.05) { c.save(); c.globalAlpha *= (1 - k) * 0.8; c.strokeStyle = '#ff5d4d'; c.lineWidth = 3; c.lineCap = 'round';
          c.beginPath(); c.moveTo(x - 12, y - 12); c.lineTo(x + 12, y + 12); c.moveTo(x + 12, y - 12); c.lineTo(x - 12, y + 12); c.stroke(); c.restore(); }
      }
      /* 垃圾堆（高度縮小） */
      const hx = cx + 66, base = 330, sh = 1 - 0.7 * ease(seg(u, 1.6, 6.6));
      const H = 96 * sh, Wd = 48 + 16 * sh;
      c.save();
      c.beginPath(); c.moveTo(hx - Wd, base);
      for (let j = 0; j <= 16; j++) { const q = j / 16, xx = hx - Wd + 2 * Wd * q; c.lineTo(xx, base - H * Math.sin(Math.PI * q) ** 0.8 - 4 * hash(j * 2.1) * sh); }
      c.lineTo(hx + Wd, base); c.closePath();
      const g = c.createLinearGradient(0, base - H, 0, base);
      g.addColorStop(0, '#6b6f63'); g.addColorStop(1, '#3d4038');
      c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = O3.INK; c.stroke();
      c.clip();
      const bits = ['#ff8040', '#4dd2ff', '#f6f3ea', '#ffe066', '#f472b6', '#33cc99'];
      for (let i = 0; i < 18; i++) {
        const px = hx + (hash(i * 3.9) - 0.5) * 2 * Wd * 0.8, py = base - hash(i * 6.7) * 92 + 6;
        c.save(); c.translate(px, py); c.rotate(hash(i * 1.1) * 3);
        c.fillStyle = bits[i % 6]; c.strokeStyle = O3.INK; c.lineWidth = 1;
        if (i % 3 === 0) { W5.rr(c, -8, -4, 16, 8, 3); c.fill(); c.stroke(); }
        else if (i % 3 === 1) { c.beginPath(); c.moveTo(-7, 5); c.lineTo(0, -7); c.lineTo(7, 5); c.closePath(); c.fill(); c.stroke(); }
        else { c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill(); c.stroke(); }
        c.restore();
      }
      c.restore();
      /* 蒼蠅（垃圾多時才有）→ 隨垃圾變少飛走 */
      for (let i = 0; i < 3; i++) {
        const fa = sh > 0.5 ? 1 : seg(sh, 0.3, 0.5);
        if (fa <= 0.02) break;
        const fx = hx + Math.cos(t * 3 + i * 2) * 30, fy = base - H - 14 + Math.sin(t * 4.2 + i) * 8;
        c.save(); c.globalAlpha *= fa; c.fillStyle = '#2a3330'; c.beginPath(); c.arc(fx, fy, 3, 0, TAU); c.fill();
        c.fillStyle = 'rgba(220,240,255,0.6)'; c.beginPath(); c.ellipse(fx - 3, fy - 3, 3, 1.6, -0.6 + 0.4 * Math.sin(t * 40 + i), 0, TAU); c.fill(); c.restore();
      }
      /* 下降箭頭 */
      const ar = seg(u, 2.0, 2.6);
      if (ar > 0.02) { c.save(); c.globalAlpha *= ar * (0.75 + 0.25 * Math.sin(t * 4)); W5.arrow(c, cx + 4, 214, cx + 4, 214 + 60 * ar + 4 * Math.sin(t * 3), COL.yellow, 5, 14); c.restore(); }
      T(c, 1, L('塑膠袋 ×', 'Bags ×') + left, bx, 170, left === 1 ? COL.green : COL.white, 22, 'center');
    });
  }

  /* 卡 3：瓶子 → 回收箱 → 洗淨 → 粉碎 → 熔化再製 */
  function smallBottle(c, x, y, sc, ang, col, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang); c.scale(sc, sc);
    c.beginPath();
    c.moveTo(-11, 22); c.lineTo(-11, -6); c.quadraticCurveTo(-11, -14, -5, -18); c.lineTo(-5, -24); c.lineTo(5, -24); c.lineTo(5, -18);
    c.quadraticCurveTo(11, -14, 11, -6); c.lineTo(11, 22); c.quadraticCurveTo(11, 26, 7, 26); c.lineTo(-7, 26); c.quadraticCurveTo(-11, 26, -11, 22); c.closePath();
    c.fillStyle = W5.rgba(col, 0.42); c.fill(); c.lineWidth = 2; c.strokeStyle = W5.rgba(mixHex(col, '#ffffff', 0.5), 0.95); c.stroke();
    c.fillStyle = '#2f7fd8'; c.strokeStyle = O3.INK; c.lineWidth = 1.2; W5.rr(c, -6, -30, 12, 7, 2); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(-7, -8, 3, 26);
    c.restore();
  }
  function recycleArrows(c, x, y, r, rot, col, lw) {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.strokeStyle = col; c.fillStyle = col; c.lineWidth = lw || 4; c.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const a0 = k * TAU / 3 + 0.25, a1 = a0 + TAU / 3 - 0.6;
      c.beginPath(); c.arc(0, 0, r, a0, a1); c.stroke();
      const hx = Math.cos(a1) * r, hy = Math.sin(a1) * r, ta = a1 + Math.PI / 2, hs = r * 0.55;
      c.beginPath(); c.moveTo(hx + Math.cos(ta) * hs * 0.7, hy + Math.sin(ta) * hs * 0.7);
      c.lineTo(hx + Math.cos(ta + 2.3) * hs * 0.5, hy + Math.sin(ta + 2.3) * hs * 0.5);
      c.lineTo(hx + Math.cos(ta - 2.3) * hs * 0.5, hy + Math.sin(ta - 2.3) * hs * 0.5); c.closePath(); c.fill();
    }
    c.restore();
  }
  function drawCard3(c, cx, u, t, a) {
    const A = { x: cx - 70, y: 204 }, B = { x: cx + 70, y: 204 }, C = { x: cx + 70, y: 296 }, D = { x: cx - 70, y: 296 };
    const P0 = 1.2, PER = 3.6;
    const ph = u < P0 ? -1 : frac((u - P0) / PER);
    withA(c, a, () => {
      /* 流程箭頭（虛線流動） */
      c.save(); c.setLineDash([7, 7]); c.lineDashOffset = -t * 24; c.strokeStyle = 'rgba(51,204,153,0.65)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(A.x + 34, A.y); c.lineTo(B.x - 34, B.y); c.moveTo(B.x, B.y + 32); c.lineTo(C.x, C.y - 32);
      c.moveTo(C.x - 34, C.y); c.lineTo(D.x + 34, D.y); c.stroke(); c.restore();
      W5.arrow(c, B.x - 44, B.y, B.x - 30, B.y, COL.green, 3, 11);
      W5.arrow(c, C.x, C.y - 42, C.x, C.y - 28, COL.green, 3, 11);
      W5.arrow(c, D.x + 44, D.y, D.x + 30, D.y, COL.green, 3, 11);
      /* A 回收箱 */
      c.fillStyle = '#2f7fd8'; c.strokeStyle = O3.INK; c.lineWidth = 2;
      c.beginPath(); c.moveTo(A.x - 26, A.y - 14); c.lineTo(A.x + 26, A.y - 14); c.lineTo(A.x + 21, A.y + 26); c.lineTo(A.x - 21, A.y + 26); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#5aa0f0'; W5.rr(c, A.x - 30, A.y - 22, 60, 9, 3); c.fill(); c.stroke();
      c.fillStyle = O3.INK; W5.rr(c, A.x - 14, A.y - 21, 28, 4, 2); c.fill();
      recycleArrows(c, A.x, A.y + 6, 10, t * 0.6, '#e8f6ff', 3);
      /* B 洗淨槽 */
      c.fillStyle = 'rgba(120,210,255,0.35)'; c.strokeStyle = 'rgba(225,245,255,0.9)'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(B.x - 30, B.y - 10); c.lineTo(B.x + 30, B.y - 10); c.lineTo(B.x + 24, B.y + 24); c.lineTo(B.x - 24, B.y + 24); c.closePath(); c.fill(); c.stroke();
      for (let j = 0; j < 5; j++) {
        const p = frac(t * 0.8 + j / 5), bx2 = B.x - 20 + j * 10 + 3 * Math.sin(t * 3 + j);
        c.save(); c.globalAlpha *= Math.sin(p * Math.PI); c.strokeStyle = 'rgba(235,250,255,0.9)'; c.lineWidth = 1.4;
        c.beginPath(); c.arc(bx2, B.y + 20 - p * 40, 3 + 2 * hash(j), 0, TAU); c.stroke(); c.restore();
      }
      /* C 粉碎機（兩個齒輪滾輪） */
      [-1, 1].forEach(sd => {
        const gx = C.x + sd * 13, gy = C.y, rot = sd * t * 3;
        c.save(); c.translate(gx, gy); c.rotate(rot);
        c.fillStyle = '#8d9a9f'; c.strokeStyle = O3.INK; c.lineWidth = 1.6;
        c.beginPath();
        for (let k = 0; k < 16; k++) { const an = k / 16 * TAU, rr = k % 2 ? 11 : 15; c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
        c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#4c5b60'; c.beginPath(); c.arc(0, 0, 4, 0, TAU); c.fill();
        c.restore();
      });
      /* D 熔化再製（模具＋熱） */
      c.fillStyle = '#6e5144'; c.strokeStyle = O3.INK; c.lineWidth = 2;
      W5.rr(c, D.x - 26, D.y + 14, 52, 14, 4); c.fill(); c.stroke();
      W5.glow(c, D.x, D.y + 20, 26, '#ff6a2a', 0.25 + 0.1 * Math.sin(t * 5));
      smallBottle(c, D.x, D.y - 6, 0.9, 0, '#8fd8ff', 0.18);
      /* 站名 */
      T(c, 1, L('回收箱', 'Bin'), A.x, A.y + 46, COL.white, 22, 'center');
      T(c, 1, L('洗淨', 'Wash'), B.x, B.y + 46, COL.white, 22, 'center');
      T(c, 1, L('粉碎', 'Shred'), C.x, C.y + 40, COL.white, 22, 'center');
      T(c, 1, L('熔化再製', 'Remelt'), D.x, D.y + 46, COL.white, 22, 'center');

      if (ph < 0) return;
      /* 移動物件 */
      const col0 = '#9bb0a8', colC = '#8fd8ff';
      if (ph < 0.16) {                                  /* 丟進回收箱 */
        const k = ease(ph / 0.16);
        c.save(); W5.rr(c, A.x - 40, 150, 80, A.y - 14 - 150 + 30 * (1 - k), 0); c.clip();
        smallBottle(c, A.x, lerp(150, A.y + 4, k), 0.8, 0.4 * (1 - k), col0, 1); c.restore();
      } else if (ph < 0.34) {                           /* A → B */
        const k = ease((ph - 0.16) / 0.18);
        smallBottle(c, lerp(A.x, B.x, k), A.y - 26 - 18 * Math.sin(k * Math.PI), 0.8, 0.5 * Math.sin(k * Math.PI), col0, 1);
      } else if (ph < 0.48) {                           /* 洗淨：搖晃變乾淨 */
        const k = (ph - 0.34) / 0.14;
        smallBottle(c, B.x + 3 * Math.sin(k * 40), B.y + 2, 0.8, 0.12 * Math.sin(k * 30), mixHex(col0, colC, k), 1);
        twinkle(c, B.x + 16, B.y - 18, 7, Math.sin(k * Math.PI));
      } else if (ph < 0.6) {                            /* B → C */
        const k = ease((ph - 0.48) / 0.12);
        smallBottle(c, B.x, lerp(B.y + 2, C.y - 26, k), 0.8 * (1 - 0.2 * k), 0, colC, 1);
      } else if (ph < 0.9) {                            /* 粉碎成碎片 → 往 D 移動 */
        const k1 = ease(seg(ph, 0.6, 0.7)), k2 = ease(seg(ph, 0.72, 0.9));
        if (k1 < 1) smallBottle(c, C.x, C.y - 26 + 20 * k1, 0.64, 0, colC, 1 - k1);
        for (let j = 0; j < 7; j++) {
          const sx = C.x + (hash(j * 2.7) - 0.5) * 30 * k1, sy = C.y + 18 + 8 * hash(j * 5.1) * k1;
          const ex = D.x + (hash(j * 3.9) - 0.5) * 26, ey = D.y + 2 + (hash(j * 6.3) - 0.5) * 10;
          const x = lerp(sx, ex, k2), y = lerp(sy, ey, k2) - 22 * Math.sin(k2 * Math.PI);
          c.save(); c.globalAlpha *= k1; c.translate(x, y); c.rotate(j + t * 2 * (1 - k2));
          c.fillStyle = W5.rgba(colC, 0.85); c.strokeStyle = 'rgba(225,245,255,0.9)'; c.lineWidth = 1;
          c.beginPath(); c.moveTo(-5, -3); c.lineTo(4, -5); c.lineTo(5, 3); c.lineTo(-3, 5); c.closePath(); c.fill(); c.stroke();
          c.restore();
        }
      } else {                                          /* 熔化 → 新瓶 */
        const k = ease((ph - 0.9) / 0.1);
        W5.glow(c, D.x, D.y - 4, 30, COL.green, 0.5 * Math.sin(k * Math.PI));
        smallBottle(c, D.x, D.y - 6, 0.6 + 0.3 * k, 0, '#9ef0ce', k);
        twinkle(c, D.x + 16, D.y - 26, 8, Math.sin(k * Math.PI));
      }
    });
  }

  function drawStep2(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 2, 0, 0.4), L('解決塑膠垃圾問題的三把鑰匙：重複使用、垃圾減量、分類回收', 'Three keys: Reuse, Reduce, Recycle'), COL.green);
    const cards = [
      { col: COL.teal,   h: L('重複使用', 'Reuse'),     p1: L('自備環保杯、購物袋', 'Bring your own cup & bag'), p2: L('延長物品壽命最環保', 'Make things last longer') },
      { col: COL.yellow, h: L('垃圾減量', 'Reduce'),    p1: L('少拿一次性袋子、吸管', 'Skip single-use plastics'), p2: L('從源頭減少塑膠消耗', 'Cut waste at the source') },
      { col: COL.green,  h: L('資源分類回收', 'Recycle'), p1: L('把鏈狀塑膠洗淨分類', 'Rinse & sort chain plastics'), p2: L('熔化再製成再生原料', 'Remelt into new products') }
    ];
    cards.forEach((cd, i) => {
      const a = fin(s, 2, 0.3 + i * 0.4, 0.5), x = CARD.xs[i], cx = x + CARD.w / 2;
      O3.panel(c, x, CARD.y, CARD.w, CARD.h, { a, col: cd.col });
      P(c, a, cd.h, cx, CARD.y + 28, cd.col, 23, 'center');
      withA(c, a, () => {
        c.fillStyle = 'rgba(9,22,18,0.55)'; W5.rr(c, x + 12, CARD.y + 56, CARD.w - 24, 200, 12); c.fill();
      });
      if (i === 0) drawCard1(c, cx, u, t, a);
      else if (i === 1) drawCard2(c, cx, u, t, a);
      else drawCard3(c, cx, u, t, a);
      T(c, a, cd.p1, cx, 376, COL.white, 22, 'center');
      T(c, a, cd.p2, cx, 414, COL.dim, 22, 'center');
    });
    O3.caption(c, fin(s, 2, 6.0, 0.5), L('記住：只有「鏈狀（熱塑性）塑膠」能加熱熔化回收再製；網狀塑膠不能重塑！', 'Only chain (thermoplastic) plastics can be remelted; network plastics cannot!'), COL.yellow);
  }

  /* ================================================================
     第 3 步：玉米 → 發酵 → 乳酸單體串成長鏈（放出 H₂O）→ 擠出成型 → PLA 杯
     ================================================================ */
  const FER = { cx: 317, bot: 250, w: 124, h: 100 };
  const COB = { x: 115, y: 194 };
  const KER = [0, 1, 2, 3, 4, 5].map(i => ({ tf: 0.8 + i * 0.28, row: 1 + (i * 3) % 7, side: i % 2 ? 1 : -1 }));
  const NM = 9;
  const CH = { x0: 478, dx: 52, y: 192 };
  const monTf = i => 3.3 + i * 0.42;
  const monTa = i => monTf(i) + 0.6;
  const EXT = { x0: 262, x1: 800, y: 330, hop: 770 };
  const CUP = { x: 196, top: 372, bot: 456, wt: 44, wb: 32 };

  function lactic(c, x, y, r, hasH, hasOH, a, glow) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    if (glow) W5.glow(c, x, y, r * 2.4, COL.teal, 0.45);
    if (hasH) { O3.bond(c, x - r, y, x - r - 7, y, { lw: 2.5, col: '#d9e2dd' }); W5.ball(c, x - r - 9, y, r * 0.42, '#f6f3ea'); }
    if (hasOH) { O3.bond(c, x + r, y, x + r + 8, y, { lw: 2.5, col: '#d9e2dd' }); W5.ball(c, x + r + 10, y, r * 0.5, '#ff5d4d'); W5.ball(c, x + r + 17, y - 5, r * 0.32, '#f6f3ea'); }
    W5.ball(c, x, y, r, '#6fd3c0');
    c.lineWidth = 1.6; c.strokeStyle = '#1d5a50'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    /* 甲基小突起＋羰基 O */
    W5.ball(c, x - 2, y - r - 3, r * 0.3, '#7d8f9c');
    W5.ball(c, x + 4, y + r + 2, r * 0.34, '#ff5d4d');
    c.restore();
  }
  function monPos(i, u, t) {
    const x = CH.x0 + i * CH.dx, wav = seg(u, monTa(i), monTa(i) + 0.3);
    return { x, y: CH.y + 5 * Math.sin(i * 0.9 - t * 2.4) * wav };
  }
  function poolPos(i, t) {
    const a = t * 0.9 + i * 2.1;
    return { x: FER.cx + Math.cos(a) * (30 + 8 * hash(i)), y: FER.bot - 30 + Math.sin(a * 1.3) * 12 };
  }

  function cornCob(c, x, y, t, popped) {
    /* 外葉 */
    c.fillStyle = '#5fbf6a'; c.strokeStyle = '#24502b'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x - 6, y + 62); c.quadraticCurveTo(x - 52, y + 10, x - 30, y - 50); c.quadraticCurveTo(x - 30, y + 10, x + 2, y + 58); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x + 6, y + 62); c.quadraticCurveTo(x + 52, y + 10, x + 34, y - 44); c.quadraticCurveTo(x + 30, y + 12, x - 2, y + 58); c.closePath(); c.fill(); c.stroke();
    /* 玉米穗 */
    c.save();
    c.beginPath(); c.ellipse(x, y, 26, 56, 0, 0, TAU); c.fillStyle = '#d9a92e'; c.fill(); c.clip();
    for (let r = 0; r < 12; r++) {
      for (let q = -3; q <= 3; q++) {
        const kx = x + q * 8 + (r % 2) * 4, ky = y - 50 + r * 9;
        const gone = popped.some(p => p.row === r && p.q === q);
        if (gone) { c.fillStyle = '#7a5a1e'; W5.rr(c, kx - 3.5, ky - 3.5, 7, 7, 2.5); c.fill(); continue; }
        const g = c.createRadialGradient(kx - 1.5, ky - 1.5, 0.5, kx, ky, 5);
        g.addColorStop(0, '#fff6b0'); g.addColorStop(1, '#f0c232');
        c.fillStyle = g; W5.rr(c, kx - 3.8, ky - 3.8, 7.6, 7.6, 3); c.fill();
      }
    }
    c.restore();
    c.lineWidth = 2; c.strokeStyle = '#7a5a1e'; c.beginPath(); c.ellipse(x, y, 26, 56, 0, 0, TAU); c.stroke();
    /* 玉米鬚 */
    c.strokeStyle = '#e8c890'; c.lineWidth = 1.5;
    for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + k * 3, y - 54); c.quadraticCurveTo(x + k * 6 + 3 * Math.sin(t * 2 + k), y - 62, x + k * 8, y - 66); c.stroke(); }
  }

  function drawStep3(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 3, 0, 0.4), L('環保生質塑膠「聚乳酸（PLA）」：從玉米澱粉變出來的塑膠！', 'PLA: a biodegradable plastic made from corn starch'), COL.green);

    /* ① 玉米 */
    const a1 = fin(s, 3, 0.2, 0.5);
    O3.panel(c, 20, 90, 192, 174, { a: a1, col: COL.yellow });
    P(c, a1, L('① 玉米澱粉', '1 Corn starch'), 116, 112, COL.yellow, 22, 'center');
    const popped = KER.filter(k => u >= k.tf).map(k => ({ row: k.row, q: k.side * 2 }));
    withA(c, a1, () => cornCob(c, COB.x, COB.y + 12, t, popped));

    /* ② 發酵槽 */
    const a2 = fin(s, 3, 0.4, 0.5);
    O3.panel(c, 222, 90, 192, 174, { a: a2, col: COL.teal });
    P(c, a2 * (1 - seg(u, 2.6, 2.9)), L('② 發酵', '2 Ferment'), FER.cx, 112, COL.teal, 22, 'center');
    P(c, a2 * seg(u, 2.9, 3.2), L('② 發酵成乳酸', '2 → Lactic acid'), FER.cx, 112, COL.yellow, 22, 'center');
    const fk = ease(seg(u, 2.4, 4.4));
    const liq = 'rgba(' + Math.round(lerp(225, 255, fk)) + ',' + Math.round(lerp(222, 226, fk)) + ',' + Math.round(lerp(205, 130, fk)) + ',' + lerp(0.82, 0.7, fk).toFixed(3) + ')';
    const lvl = 0.5 + 0.12 * ease(seg(u, 0.9, 2.6));
    withA(c, a2, () => {
      O3.beaker(c, FER.cx, FER.bot, FER.w, FER.h, { level: lvl, liq, wob: 1.5 + 1.5 * fk, phase: t * 4, meniscus: 'rgba(255,246,220,0.8)' });
      const ly = FER.bot - 3 - (FER.h - 6) * lvl;
      /* 發酵氣泡 */
      const bub = seg(u, 2.2, 2.8);
      if (bub > 0.02) {
        c.save(); W5.rr(c, FER.cx - FER.w / 2 + 3, ly, FER.w - 6, FER.bot - ly - 3, 6); c.clip();
        for (let j = 0; j < 14; j++) {
          const p = frac(t * (0.5 + 0.3 * hash(j * 1.9)) + hash(j * 4.4));
          const bx = FER.cx - 48 + hash(j * 2.3) * 96 + 3 * Math.sin(t * 4 + j);
          const by = lerp(FER.bot - 6, ly + 4, p);
          c.save(); c.globalAlpha *= bub * (0.4 + 0.6 * Math.sin(p * Math.PI)); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 1.4;
          c.beginPath(); c.arc(bx, by, 2 + 2.5 * p * hash(j * 7.1), 0, TAU); c.stroke(); c.restore();
        }
        c.restore();
        /* 液面泡沫 */
        for (let j = 0; j < 7; j++) { c.save(); c.globalAlpha *= bub * 0.6; c.fillStyle = 'rgba(255,250,235,0.8)';
          c.beginPath(); c.arc(FER.cx - 44 + j * 15, ly - 1 + Math.sin(t * 3 + j) * 1.5, 3 + 1.5 * hash(j * 9.2), 0, TAU); c.fill(); c.restore(); }
      }
      /* 液中的乳酸單體（等待出發） */
      for (let i = 0; i < NM; i++) {
        const ap = seg(u, 2.8 + i * 0.1, 3.2 + i * 0.1);
        if (ap <= 0.02 || u >= monTf(i)) continue;
        const p = poolPos(i, t);
        lactic(c, p.x, Math.max(p.y, ly + 12), 7, true, true, ap, false);
      }
    });

    /* 玉米粒飛入發酵槽 */
    KER.forEach((kk, i) => {
      if (u < kk.tf || u > kk.tf + 0.75) return;
      const k = ease(seg(u, kk.tf, kk.tf + 0.7));
      const p0 = { x: COB.x + kk.side * 18, y: COB.y - 34 + kk.row * 9 }, p2 = { x: FER.cx - 20 + i * 8, y: FER.bot - FER.h * 0.55 };
      const pt = qb(p0, { x: (p0.x + p2.x) / 2, y: 92 }, p2, k);
      c.save(); c.globalAlpha *= 1 - seg(k, 0.85, 1); c.translate(pt.x, pt.y); c.rotate(k * 6);
      const g = c.createRadialGradient(-1.5, -1.5, 0.5, 0, 0, 6); g.addColorStop(0, '#fff6b0'); g.addColorStop(1, '#f0c232');
      c.fillStyle = g; W5.rr(c, -5, -5, 10, 10, 3.5); c.fill(); c.restore();
      if (k > 0.85) { c.save(); c.globalAlpha *= 1 - seg(k, 0.85, 1); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1.5;
        c.beginPath(); c.ellipse(p2.x, p2.y + 6, 6 + 14 * seg(k, 0.85, 1), 3, 0, 0, TAU); c.stroke(); c.restore(); }
    });
    if (seg(u, 0.8, 1.2) > 0.02 && u < 3) {
      c.save(); c.globalAlpha *= bump(u, 0.8, 1.1, 2.4, 2.8);
      W5.arrow(c, 210, 150, 248, 150, COL.yellow, 4, 12); c.restore();
    }

    /* ③ 乳酸單體串成長鏈 */
    const a3 = fin(s, 3, 0.6, 0.5);
    O3.panel(c, 424, 90, 516, 174, { a: a3, col: COL.green });
    P(c, a3, L('③ 乳酸（單體）一顆顆串成長鏈', '3 Lactic acid units link up'), 682, 112, COL.green, 22, 'center');
    withA(c, a3, () => {
      c.fillStyle = 'rgba(9,22,18,0.55)'; W5.rr(c, 436, 140, 492, 110, 10); c.fill();
      /* 預留位置 */
      for (let i = 0; i < NM; i++) {
        if (u >= monTa(i)) continue;
        c.save(); c.setLineDash([3, 4]); c.strokeStyle = 'rgba(111,211,192,0.28)'; c.lineWidth = 1.5;
        c.beginPath(); c.arc(CH.x0 + i * CH.dx, CH.y, 12, 0, TAU); c.stroke(); c.restore();
      }
    });
    /* 鍵 */
    for (let i = 1; i < NM; i++) {
      if (u < monTa(i)) continue;
      const p = monPos(i - 1, u, t), q = monPos(i, u, t), k = ease(seg(u, monTa(i) - 0.04, monTa(i) + 0.16));
      O3.bond(c, p.x + 12, p.y, lerp(p.x + 12, q.x - 12, k), lerp(p.y, q.y, k), { col: PLA_COL, lw: 4 });
    }
    /* 已到位單體（接上後，與前一顆之間的 H、OH 脫去） */
    for (let i = 0; i < NM; i++) {
      if (u < monTa(i)) continue;
      const q = monPos(i, u, t);
      const hasH = i === 0 || u < monTa(i) + 0.05;
      const hasOH = i === NM - 1 || u < monTa(i + 1) + 0.05;
      const land = seg(u, monTa(i), monTa(i) + 0.3);
      lactic(c, q.x, q.y, 12 * (1 + 0.15 * Math.sin(land * Math.PI)), hasH, hasOH, 1, land > 0 && land < 1);
    }
    /* 放出的 H₂O */
    for (let i = 1; i < NM; i++) {
      const kk = seg(u, monTa(i), monTa(i) + 1.15);
      if (kk <= 0 || kk >= 1) continue;
      const p = monPos(i - 1, u, t), q = monPos(i, u, t);
      const al = Math.min(1, kk * 7) * (1 - ease(seg(kk, 0.55, 1)));
      const wx = (p.x + q.x) / 2 + 10 * kk + 3 * Math.sin(kk * 9), wy = CH.y - 8 - 30 * ease(kk);
      O3.naturalWater(c, wx, wy, 7, -Math.PI / 2 + 0.7 * Math.sin(kk * 7), { a: al, glow: kk < 0.3 ? '#4dd2ff' : null });
    }
    P(c, bump(u, monTa(1), monTa(1) + 0.3, 6.6, 7.0), L('接合處放出 H₂O', 'Each link releases H₂O'), 682, 232, WATER_LBL, 22, 'center');
    P(c, seg(u, 7.2, 7.6), L('聚乳酸（PLA）長鏈', 'Polylactic acid (PLA) chain'), 682, 232, PLA_COL, 22, 'center');
    /* 飛行中的單體（發酵槽 → 鏈） */
    for (let i = 0; i < NM; i++) {
      if (u < monTf(i) || u >= monTa(i)) continue;
      const k = ease(seg(u, monTf(i), monTa(i)));
      const p0 = poolPos(i, t), q = monPos(i, u, t);
      const pt = k < 0.3 ? { x: lerp(p0.x, FER.cx, k / 0.3), y: lerp(p0.y, FER.bot - FER.h + 4, k / 0.3) } : qb({ x: FER.cx, y: FER.bot - FER.h + 4 }, { x: (FER.cx + q.x) / 2, y: 128 }, q, (k - 0.3) / 0.7);
      lactic(c, pt.x, pt.y, lerp(7, 12, k), true, true, 1, true);
    }

    /* ④ 擠出成型 */
    const a4 = fin(s, 3, 1.0, 0.5);
    O3.panel(c, 20, 276, 920, 194, { a: a4, col: COL.coral });
    const heat = ease(seg(u, 7.2, 8.0));
    withA(c, a4, () => {
      /* 料斗 */
      c.fillStyle = '#9aa7ad'; c.strokeStyle = O3.INK; c.lineWidth = 2;
      c.beginPath(); c.moveTo(EXT.hop - 34, 282); c.lineTo(EXT.hop + 34, 282); c.lineTo(EXT.hop + 10, EXT.y - 22); c.lineTo(EXT.hop - 10, EXT.y - 22); c.closePath(); c.fill(); c.stroke();
      /* 筒身 */
      const g = c.createLinearGradient(0, EXT.y - 24, 0, EXT.y + 24);
      g.addColorStop(0, '#c8d5d8'); g.addColorStop(0.5, '#7d8f96'); g.addColorStop(1, '#4c5b60');
      c.fillStyle = g; c.strokeStyle = O3.INK; c.lineWidth = 2;
      W5.rr(c, EXT.x0, EXT.y - 24, EXT.x1 - EXT.x0, 48, 8); c.fill(); c.stroke();
      c.save(); W5.rr(c, EXT.x0 + 10, EXT.y - 13, EXT.x1 - EXT.x0 - 20, 26, 6); c.clip();
      c.fillStyle = '#1a252c'; c.fillRect(EXT.x0, EXT.y - 14, EXT.x1 - EXT.x0, 28);
      const fill = ease(seg(u, 7.6, 8.6));
      const mx0 = lerp(EXT.x1, EXT.x0, fill);
      const mg = c.createLinearGradient(EXT.x1, 0, EXT.x0, 0);
      mg.addColorStop(0, 'rgba(158,240,206,0.45)'); mg.addColorStop(1, 'rgba(240,200,120,' + (0.4 + 0.45 * heat).toFixed(3) + ')');
      c.fillStyle = mg; c.fillRect(mx0, EXT.y - 14, EXT.x1 - mx0, 28);
      c.strokeStyle = 'rgba(220,230,232,0.8)'; c.lineWidth = 3;
      const sp = (t * (u > 7.4 ? 40 : 8)) % 18;
      for (let x = EXT.x1 - sp + 18; x > EXT.x0; x -= 18) { c.beginPath(); c.moveTo(x, EXT.y - 13); c.lineTo(x - 10, EXT.y + 13); c.stroke(); }
      c.restore();
      for (let k = 0; k < 4; k++) {
        const hx = EXT.x0 + 120 + k * 110;
        if (heat > 0.05) W5.glow(c, hx, EXT.y, 30, '#ff6a2a', 0.3 * heat);
        c.fillStyle = mixHex('#8a3a24', '#ff6a2a', heat * (0.7 + 0.3 * Math.sin(t * 5 + k))); c.strokeStyle = O3.INK; c.lineWidth = 1.6;
        W5.rr(c, hx - 5, EXT.y - 28, 10, 56, 3); c.fill(); c.stroke();
      }
      O3.thermoHeatWaves(c, EXT.x0 + 100, EXT.x1 - 60, EXT.y - 30, 30, t, heat * 0.8, { n: 5 });
      /* 噴嘴（朝下，對準杯模） */
      c.fillStyle = '#9aa7ad'; c.strokeStyle = O3.INK; c.lineWidth = 2;
      c.beginPath(); c.moveTo(EXT.x0 + 4, EXT.y - 20); c.lineTo(CUP.x + 22, EXT.y - 20); c.quadraticCurveTo(CUP.x + 8, EXT.y - 20, CUP.x + 8, EXT.y);
      c.lineTo(CUP.x + 6, CUP.top - 12); c.lineTo(CUP.x - 6, CUP.top - 12); c.lineTo(CUP.x - 8, EXT.y);
      c.quadraticCurveTo(CUP.x - 8, EXT.y + 20, CUP.x + 22, EXT.y + 20); c.lineTo(EXT.x0 + 4, EXT.y + 20); c.closePath(); c.fill(); c.stroke();

      /* 杯模：熔融 PLA 由下往上填滿 → 模具打開 → 透明 PLA 杯 */
      const cf = ease(seg(u, 8.3, 9.4)), open = ease(seg(u, 9.4, 9.9));
      const cupPath = () => { c.beginPath(); c.moveTo(CUP.x - CUP.wt, CUP.top); c.lineTo(CUP.x + CUP.wt, CUP.top); c.lineTo(CUP.x + CUP.wb, CUP.bot); c.lineTo(CUP.x - CUP.wb, CUP.bot); c.closePath(); };
      if (u > 8.2 && u < 9.5) {
        c.save(); c.globalAlpha *= bump(u, 8.2, 8.3, 9.3, 9.5);
        c.fillStyle = 'rgba(240,210,140,0.85)'; c.fillRect(CUP.x - 3, CUP.top - 12, 6, CUP.bot - CUP.top + 12 - (CUP.bot - CUP.top) * cf);
        c.restore();
      }
      if (cf > 0.01) {
        c.save(); cupPath(); c.clip();
        const fy = CUP.bot - (CUP.bot - CUP.top) * cf;
        const pg = c.createLinearGradient(CUP.x - CUP.wt, 0, CUP.x + CUP.wt, 0);
        const hot = 1 - open;
        pg.addColorStop(0, W5.rgba(mixHex('#33cc99', '#f0c878', hot), 0.30)); pg.addColorStop(0.5, W5.rgba(mixHex('#9ef0ce', '#ffe0a0', hot), 0.18)); pg.addColorStop(1, W5.rgba(mixHex('#33cc99', '#f0c878', hot), 0.38));
        c.fillStyle = pg; c.fillRect(CUP.x - CUP.wt, fy, CUP.wt * 2, CUP.bot - fy);
        c.restore();
        c.save(); c.globalAlpha *= cf; cupPath(); c.lineWidth = 2.6; c.strokeStyle = PLA_COL; c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(CUP.x - CUP.wt + 8, CUP.top + 8, 4, CUP.bot - CUP.top - 18); c.restore();
      }
      /* 模具左右兩半（打開時往外滑） */
      const mo = 70 * open;
      c.save(); c.globalAlpha *= (1 - open);
      c.fillStyle = 'rgba(110,120,128,0.85)'; c.strokeStyle = O3.INK; c.lineWidth = 2;
      c.beginPath(); c.moveTo(CUP.x - CUP.wt - 20 - mo, CUP.top); c.lineTo(CUP.x - CUP.wt - mo, CUP.top); c.lineTo(CUP.x - CUP.wb - mo, CUP.bot); c.lineTo(CUP.x - CUP.wb - 20 - mo, CUP.bot + 6); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(CUP.x + CUP.wt + 20 + mo, CUP.top); c.lineTo(CUP.x + CUP.wt + mo, CUP.top); c.lineTo(CUP.x + CUP.wb + mo, CUP.bot); c.lineTo(CUP.x + CUP.wb + 20 + mo, CUP.bot + 6); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(90,100,108,0.9)'; W5.rr(c, CUP.x - CUP.wt - 24 - mo, CUP.bot + 4, 2 * (CUP.wt + 24 + mo), 8, 3); c.fill(); c.stroke();
      c.setLineDash([5, 5]); c.strokeStyle = 'rgba(240,210,140,0.7)'; c.lineWidth = 1.8; cupPath(); c.stroke();
      c.restore();
      T(c, a4 * bump(u, 1.2, 1.6, 8.0, 8.4), L('杯模', 'Mould'), CUP.x - 104, (CUP.top + CUP.bot) / 2, COL.dim, 22, 'center');
      /* PLA 標籤（貼上） */
      const lab = seg(u, 9.8, 10.2);
      if (lab > 0.02) {
        const sc = lerp(1.6, 1, ease(lab));
        c.save(); c.globalAlpha *= Math.min(1, lab * 2); c.translate(CUP.x, (CUP.top + CUP.bot) / 2 + 4); c.scale(sc, sc); c.rotate(-0.04);
        c.fillStyle = 'rgba(11,26,21,0.92)'; W5.rr(c, -30, -16, 60, 32, 8); c.fill(); c.lineWidth = 2.4; c.strokeStyle = COL.green; c.stroke();
        c.restore();
        T(c, Math.min(1, lab * 2), 'PLA', CUP.x, (CUP.top + CUP.bot) / 2 + 4, COL.green, 22, 'center');
      }
      /* 掃光（完成後） */
      const sw = seg(u, 10.0, 10.2);
      if (sw > 0) {
        const sx = CUP.x - 60 + ((t * 70) % 160);
        c.save(); cupPath(); c.clip();
        const gg = c.createLinearGradient(sx - 14, 0, sx + 14, 0);
        gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,255,255,' + (0.28 * sw).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = gg; c.fillRect(sx - 14, CUP.top, 28, CUP.bot - CUP.top); c.restore();
      }
    });
    /* 長鏈 → 切成 PLA 顆粒 → 落入料斗 */
    if (u > 7.4 && u < 9.6) {
      for (let j = 0; j < 10; j++) {
        const p = frac((u - 7.4) * 1.1 + j / 10);
        const cyc = Math.floor((u - 7.4) * 1.1 + j / 10);
        if ((u - 7.4) * 1.1 + j / 10 < 1 && p < 0.001) continue;
        const sx = 880 + (hash(j * 3.1 + cyc) - 0.5) * 30, sy = 210;
        const x = lerp(sx, EXT.hop + (hash(j * 5.3) - 0.5) * 20, p), y = lerp(sy, 300, p * p);
        c.save(); c.globalAlpha *= a4 * bump(u, 7.4, 7.6, 9.3, 9.6) * (1 - seg(p, 0.85, 1));
        W5.ball(c, x, y, 5, '#7fe3c0'); c.restore();
      }
    }
    P(c, a4, L('④ 加熱擠出成型', '4 Heat & extrude'), 530, 396, COL.coral, 22, 'center');
    T(c, seg(u, 10.0, 10.4), L('可被生物分解的環保塑膠', 'A biodegradable eco-plastic'), 530, 440, COL.yellow, 22, 'center');
    /* 可再生 */
    const aR = fin(s, 3, 1.4, 0.5);
    withA(c, aR, () => {
      W5.glow(c, 860, 410, 44, COL.green, 0.18);
      recycleArrows(c, 860, 400, 24, t * 0.9, COL.green, 5);
      W5.ball(c, 860, 400, 7, '#7fe3c0');
    });
    T(c, aR, L('可再生', 'Renewable'), 860, 446, COL.green, 22, 'center');

    O3.caption(c, fin(s, 3, 9.0, 0.5), L('必考名詞：可被生物分解的環保塑膠代表就是「聚乳酸（PLA）」！', 'Exam favorite: the classic biodegradable plastic is polylactic acid (PLA)!'), COL.green);
  }

  /* ================================================================
     第 4 步：PLA 循環圖（光點帶物件繞行）
     ================================================================ */
  const CY = { cx: 480, cy: 284, rx: 300, ry: 126 };
  const CY0 = 0.8, CYP = 8;
  const nodePt = i => { const a = -Math.PI / 2 + i * Math.PI / 2; return { x: CY.cx + Math.cos(a) * CY.rx, y: CY.cy + Math.sin(a) * CY.ry }; };

  function miniCorn(c, x, y, sc, t) {
    c.save(); c.translate(x, y); c.scale(sc, sc);
    c.fillStyle = '#5fbf6a'; c.strokeStyle = '#24502b'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(-3, 18); c.quadraticCurveTo(-20, 0, -10, -18); c.quadraticCurveTo(-10, 2, 1, 16); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#f0c232'; c.strokeStyle = '#7a5a1e';
    c.beginPath(); c.ellipse(2, -2, 8, 17, 0.1, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,246,176,0.9)';
    for (let r = 0; r < 5; r++) for (let q = -1; q <= 1; q++) { c.beginPath(); c.arc(2 + q * 4.5, -12 + r * 5.5, 1.6, 0, TAU); c.fill(); }
    c.restore();
  }
  function miniCup(c, x, y, sc, a, frag) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(sc, sc);
    const f = frag || 0;
    c.beginPath(); c.moveTo(-15, -20); c.lineTo(15, -20); c.lineTo(10, 20); c.lineTo(-10, 20); c.closePath();
    c.fillStyle = 'rgba(158,240,206,0.28)'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = PLA_COL; c.stroke();
    c.fillStyle = 'rgba(51,204,153,0.55)'; c.fillRect(-12, -4, 24, 9);
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(-11, -16, 3, 30);
    if (f > 0.02) {
      c.strokeStyle = 'rgba(90,60,40,' + f.toFixed(3) + ')'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(-12, -14); c.lineTo(-4, -6); c.lineTo(-8, 4); c.moveTo(8, -18); c.lineTo(3, -8); c.lineTo(9, 2); c.stroke();
    }
    c.restore();
  }
  function co2(c, x, y, r, ang, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    const dx = Math.cos(ang) * r * 1.7, dy = Math.sin(ang) * r * 1.7;
    W5.ball(c, x - dx, y - dy, r * 0.85, '#ff5d4d'); W5.ball(c, x + dx, y + dy, r * 0.85, '#ff5d4d');
    W5.ball(c, x, y, r, '#7d8f9c');
    c.lineWidth = 1.2; c.strokeStyle = '#1a252c'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    c.restore();
  }
  function sprout(c, x, y, sc, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(sc, sc);
    c.strokeStyle = '#4fb85e'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 12); c.lineTo(0, -6); c.stroke();
    c.fillStyle = '#6dd47e'; c.strokeStyle = '#2b6b34'; c.lineWidth = 1.2;
    c.beginPath(); c.ellipse(-8, -8, 9, 4.5, -0.5, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(8, -8, 9, 4.5, 0.5, 0, TAU); c.fill(); c.stroke();
    c.restore();
  }

  function nodeDisc(c, p, col, a, pulse) {
    withA(c, a, () => {
      W5.glow(c, p.x, p.y, 62, col, 0.18 + 0.3 * pulse);
      const g = c.createRadialGradient(p.x - 14, p.y - 16, 4, p.x, p.y, 46);
      g.addColorStop(0, 'rgba(40,80,66,0.98)'); g.addColorStop(1, 'rgba(14,34,28,0.98)');
      c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, 46, 0, TAU); c.fill();
      c.lineWidth = 3 + 2 * pulse; c.strokeStyle = col; c.stroke();
    });
  }

  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 4, 0, 0.4), L('聚乳酸（PLA）的自然循環：被微生物分解回二氧化碳與水', 'PLA life cycle: microbes turn it back into CO₂ and H₂O'), COL.yellow);

    const aRing = fin(s, 4, 0.2, 0.5);
    /* 循環軌道 */
    withA(c, aRing, () => {
      c.save();
      c.strokeStyle = 'rgba(51,204,153,0.22)'; c.lineWidth = 14;
      c.beginPath(); c.ellipse(CY.cx, CY.cy, CY.rx, CY.ry, 0, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(51,204,153,0.6)'; c.lineWidth = 3; c.setLineDash([10, 10]); c.lineDashOffset = -t * 30;
      c.beginPath(); c.ellipse(CY.cx, CY.cy, CY.rx, CY.ry, 0, 0, TAU); c.stroke();
      c.restore();
      /* 方向箭頭（四段中點） */
      for (let i = 0; i < 4; i++) {
        const a = -Math.PI / 2 + (i + 0.5) * Math.PI / 2;
        const x = CY.cx + Math.cos(a) * CY.rx, y = CY.cy + Math.sin(a) * CY.ry;
        const tx = -Math.sin(a) * CY.rx, ty = Math.cos(a) * CY.ry, tl = Math.hypot(tx, ty);
        W5.arrow(c, x - tx / tl * 12, y - ty / tl * 12, x + tx / tl * 12, y + ty / tl * 12, COL.green, 4, 16);
      }
    });

    /* 行進中的光點：θ 從頂端順時針 */
    const run = u >= CY0;
    const ph = run ? (u - CY0) / CYP : 0;
    const arrive = i => CY0 + i * CYP / 4;       /* 第 i 站首次到達時間（i=0 起點） */
    const segI = Math.floor(ph * 4) % 4, sp = frac(ph * 4);
    const pulseOf = i => { const d = frac(ph - i / 4 + 0.02); return run ? Math.max(0, 1 - d * 4 / 0.35) * (u >= arrive(i) - 0.1 ? 1 : 0) : 0; };

    const nodes = [
      { col: COL.green,  title: L('玉米行光合作用', 'Corn photosynthesis'), lx: 0, ly: 72, al: 'center' },
      { col: COL.teal,   title: L('PLA 製品', 'PLA goods'),            lx: -22, ly: 66, al: 'left' },
      { col: COL.yellow, title: L('堆肥中微生物分解', 'Microbes in compost'), lx: 0, ly: -72, al: 'center' },
      { col: COL.coral,  title: L('變成 CO₂ 與 H₂O', 'CO₂ + H₂O'),        lx: 22, ly: 66, al: 'right' }
    ];
    nodes.forEach((nd, i) => {
      const p = nodePt(i);
      const a = fin(s, 4, i === 0 ? 0.3 : arrive(i) - 0.35, 0.45);
      const pulse = pulseOf(i);
      nodeDisc(c, p, nd.col, a, pulse);
      withA(c, a, () => {
        if (i === 0) {
          /* 太陽＋光線 → 玉米株 */
          const sx = p.x - 28, sy = p.y - 24;
          W5.glow(c, sx, sy, 22, COL.yellow, 0.5);
          c.strokeStyle = COL.yellow; c.lineWidth = 2; c.lineCap = 'round';
          for (let k = 0; k < 8; k++) { const an = k / 8 * TAU + t * 0.6; c.beginPath(); c.moveTo(sx + Math.cos(an) * 10, sy + Math.sin(an) * 10); c.lineTo(sx + Math.cos(an) * 15, sy + Math.sin(an) * 15); c.stroke(); }
          W5.ball(c, sx, sy, 8, COL.yellow);
          const gr = 0.85 + 0.15 * pulse;
          c.strokeStyle = '#4fb85e'; c.lineWidth = 3;
          c.beginPath(); c.moveTo(p.x + 8, p.y + 36); c.quadraticCurveTo(p.x + 4 + 2 * Math.sin(t * 1.5), p.y, p.x + 8, p.y - 30); c.stroke();
          c.fillStyle = '#6dd47e'; c.strokeStyle = '#2b6b34'; c.lineWidth = 1.2;
          c.beginPath(); c.ellipse(p.x - 4, p.y + 14, 14, 4, -0.5, 0, TAU); c.fill(); c.stroke();
          c.beginPath(); c.ellipse(p.x + 22, p.y + 4, 14, 4, 0.5, 0, TAU); c.fill(); c.stroke();
          miniCorn(c, p.x + 16, p.y - 6, 0.85 * gr, t);
        } else if (i === 1) {
          miniCup(c, p.x - 12, p.y + 4, 1.0, 1, 0);
          c.save(); c.translate(p.x + 18, p.y + 8); c.rotate(0.25);
          c.fillStyle = 'rgba(158,240,206,0.3)'; c.strokeStyle = PLA_COL; c.lineWidth = 2;
          W5.rr(c, -10, -16, 20, 30, 4); c.fill(); c.stroke();          /* 餐盒／吸管小物 */
          c.restore();
          c.strokeStyle = PLA_COL; c.lineWidth = 3; c.lineCap = 'round';
          c.beginPath(); c.moveTo(p.x - 4, p.y - 34); c.lineTo(p.x - 10, p.y - 12); c.stroke();
          twinkle(c, p.x + 22, p.y - 22, 6, 0.5 + 0.5 * Math.sin(t * 3));
        } else if (i === 2) {
          /* 堆肥土堆＋碎片被微生物吃掉 */
          c.fillStyle = '#5a4230'; c.strokeStyle = '#2a1d12'; c.lineWidth = 2;
          c.beginPath(); c.moveTo(p.x - 40, p.y + 26); c.quadraticCurveTo(p.x, p.y - 30, p.x + 40, p.y + 26); c.closePath(); c.fill(); c.stroke();
          const cyc = frac(t * 0.35);
          for (let j = 0; j < 4; j++) {
            const fx = p.x - 18 + j * 12, fy = p.y + 6 + (j % 2) * 8, fs = 1 - cyc;
            c.save(); c.globalAlpha *= fs; c.translate(fx, fy); c.rotate(j);
            c.fillStyle = 'rgba(158,240,206,0.85)'; c.fillRect(-4 * fs - 1, -3 * fs - 1, 8 * fs + 2, 6 * fs + 2); c.restore();
          }
          for (let j = 0; j < 3; j++) {
            const an = t * 0.9 + j * TAU / 3;
            germ(c, p.x + Math.cos(an) * 22, p.y + 8 + Math.sin(an) * 10, an + Math.PI / 2, { sc: 0.42, t, seed: j + 40 });
          }
        } else {
          /* CO₂ 與 H₂O 往上飄散 */
          for (let j = 0; j < 4; j++) {
            const pp = frac(t * 0.3 + j / 4);
            const x = p.x - 20 + (j % 2) * 34 + 6 * Math.sin(t + j), y = p.y + 24 - pp * 46;
            const al = Math.sin(pp * Math.PI);
            if (j % 2) O3.naturalWater(c, x, y, 7, -Math.PI / 2 + Math.sin(t + j), { a: al });
            else co2(c, x, y, 6.5, 0.3 * Math.sin(t + j), al);
          }
        }
      });
      const p2 = nodePt(i);
      T(c, a, nd.title, p2.x + nd.lx, p2.y + nd.ly, nd.col, 22, nd.al);
    });

    /* 光點與攜帶物件 */
    if (run) {
      const th = -Math.PI / 2 + ph * TAU;
      const x = CY.cx + Math.cos(th) * CY.rx, y = CY.cy + Math.sin(th) * CY.ry;
      const aC = fin(s, 4, CY0, 0.3);
      withA(c, aC, () => {
        /* 尾跡 */
        for (let j = 1; j <= 8; j++) {
          const tt = th - j * 0.045;
          c.save(); c.globalAlpha *= (1 - j / 9) * 0.6;
          W5.ball(c, CY.cx + Math.cos(tt) * CY.rx, CY.cy + Math.sin(tt) * CY.ry, 6 - j * 0.5, COL.yellow); c.restore();
        }
        W5.glow(c, x, y, 34, '#fff6c8', 0.5);
        c.fillStyle = 'rgba(11,26,21,0.85)'; c.beginPath(); c.arc(x, y, 27, 0, TAU); c.fill();
        c.lineWidth = 2.5; c.strokeStyle = COL.yellow; c.stroke();
        if (segI === 0) {               /* 玉米 → PLA 杯 */
          const m = ease(seg(sp, 0.45, 0.85));
          c.save(); c.globalAlpha *= 1 - m; miniCorn(c, x, y, 0.95, t); c.restore();
          miniCup(c, x, y, 0.75, m, 0);
        } else if (segI === 1) {        /* 杯子 → 開始碎裂 */
          miniCup(c, x, y, 0.75, 1, ease(seg(sp, 0.4, 0.9)));
        } else if (segI === 2) {        /* 碎片 → CO₂＋H₂O 小分子散開 */
          const m = ease(seg(sp, 0.1, 0.5));
          miniCup(c, x, y, 0.75 * (1 - m), 1 - m, 1);
          for (let j = 0; j < 4; j++) {
            const an = j * TAU / 4 + t * 1.5, rr = 14 * m;
            if (j % 2) O3.naturalWater(c, x + Math.cos(an) * rr, y + Math.sin(an) * rr, 5, an, { a: m });
            else co2(c, x + Math.cos(an) * rr, y + Math.sin(an) * rr, 4.5, an, m);
          }
        } else {                         /* 小分子 → 被植物吸收長出新芽 */
          const m = ease(seg(sp, 0.35, 0.85));
          for (let j = 0; j < 4; j++) {
            const an = j * TAU / 4 + t * 1.5, rr = 14 * (1 - m);
            if (j % 2) O3.naturalWater(c, x + Math.cos(an) * rr, y + Math.sin(an) * rr, 5, an, { a: 1 - m });
            else co2(c, x + Math.cos(an) * rr, y + Math.sin(an) * rr, 4.5, an, 1 - m);
          }
          sprout(c, x, y + 2, 1.3, m);
        }
      });
    }

    /* 中央字（橢圓內正中，左右節點的字放在節點下方，不互壓） */
    const aMid = fin(s, 4, 7.4, 0.5);
    withA(c, aMid, () => {
      c.fillStyle = 'rgba(11,26,21,0.7)'; W5.rr(c, CY.cx - 170, CY.cy - 26, 340, 52, 26); c.fill();
      c.lineWidth = 2; c.strokeStyle = W5.rgba(COL.green, 0.5 + 0.3 * Math.sin(t * 2.5)); c.stroke();
    });
    T(c, aMid, L('生質循環・減少石化垃圾堆積', 'Bio-cycle · less lasting waste'), CY.cx, CY.cy, COL.white, 22, 'center');

    O3.caption(c, fin(s, 4, 8.4, 0.5), L('雖然 PLA 可被生物分解，日常仍應優先做到「重複使用、源頭減量」！', 'Even with PLA, reuse and cutting waste at the source come first!'), COL.yellow);
  }

  W5.register('eco', {
    canvas: 'cvs-eco',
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
