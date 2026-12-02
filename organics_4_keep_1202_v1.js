/* ==================================================================
   organics_4_keep_1202_v1.js ｜ 食物怎麼保存：擋住氧氣、細菌與光線（cvs-keep，960×540）
   四步：
     1 防止氧化：切開的蘋果被 O₂ 分子不斷撞上、切面逐漸褐變；中：真空包裝——袋內空氣分子從封口被抽走、
       袋子縮緊貼住洋芋片、熱封；右：充氮氣（太空包）——N₂ 分子灌入、袋子鼓起，袋外 O₂ 撞到袋膜被彈開
     2 防止細菌滋生：左：細菌在麵包上一分為二、越來越多；中：醃漬（大量鹽或糖）——放大鏡看細菌周圍擠滿
       Na⁺、Cl⁻，細胞內的水分子穿過細胞膜往外流（箭頭）、細菌脫水皺縮；右：乾燥、防腐劑、乾燥劑、低溫冷凍四格輪流亮起
     3 殺菌：左右兩個溫度計並排——高溫殺菌：液柱衝過 100°C 線、杯中沸騰，放大鏡裡細菌全部變灰破裂（保久乳、罐頭）；
       低溫殺菌：液柱停在 62～65°C 區間、計時器轉到約 30 分鐘，大部分細菌死亡、少數仍在，之後仍需冷藏（鮮奶、冷藏果汁）
     4 鋁箔包：光子（波浪箭頭）從光源射出，穿過透明瓶使牛奶變質（示意）；打到鋁箔包被反射、裡面牛奶不變；
       接著四格總整理：防止氧化／防止細菌滋生／殺菌／隔絕光線
   示意說明：
     - O₂、N₂、H₂O、Na⁺、Cl⁻ 為球狀示意，大小不按比例；空氣中 N₂ 與 O₂ 的個數比只是示意。
     - 細菌的形狀、顏色、分裂速度與數量皆為示意（不標任何數量）；牛奶「變質」的色斑為示意。
     - 溫度計刻度不標其他數字，只標頁面提到的 100°C 與 62～65°C；計時器只跑到「約 30 分鐘」。
     - 醃漬只畫「細胞外鹽（或糖）很多 → 水分子流出」，不談半透膜細節；低溫只表示「細菌分裂變慢」。
   draw 為時間純函式（只看 s.n / s.u / s.t），粒子一律用 W5.hash＋解析式；不畫手（防腐劑滴瓶直接懸在食物正上方）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O4 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = O4.L, T = O4.T, P = O4.P, fin = O4.fin, withA = O4.withA, mixHex = O4.mixHex;

  const NA = '#ffb347', CL = '#7fe3a1';
  const BACT = '#9be27a', DEAD = '#7d8a85';
  const MILK = '#f4f1e6', CHIP = '#f2c25a', FOIL = '#cfd8de';

  /* ── 小工具 ── */
  const back = k => { k = clamp01(k); const s = 1.70158; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
  const bump = (u, a, b, c2, d) => seg(u, a, b) * (1 - seg(u, c2, d));
  const frac = v => v - Math.floor(v);
  const tri = v => { const f = frac(v); return f < 0.5 ? f * 2 : 2 - f * 2; };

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

  /* 雙原子分子（O₂ 珊瑚紅、N₂ 藍） */
  function diat(c, x, y, r, ang, el, a, glow) {
    if (a <= 0.02) return;
    const dx = Math.cos(ang) * r * 0.8, dy = Math.sin(ang) * r * 0.8;
    withA(c, a, () => {
      if (glow) W5.glow(c, x, y, r * 2.8, glow, 0.5);
      O4.atom(c, x - dx, y - dy, el, r, { label: false });
      O4.atom(c, x + dx, y + dy, el, r, { label: false });
    });
  }
  /* 離子小球（Na⁺ 琥珀、Cl⁻ 淺綠） */
  function ion(c, x, y, r, col, a) {
    if (a <= 0.02) return;
    withA(c, a, () => {
      W5.ball(c, x, y, r, col);
      c.lineWidth = 1.2; c.strokeStyle = mixHex(col, '#0b1a15', 0.6);
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    });
  }

  /* 細菌：桿菌（dead＝變灰、破裂） */
  function rod(c, x, y, len, w, ang, a, dead, div) {
    if (a <= 0.02) return;
    const col = dead > 0 ? mixHex(BACT, DEAD, dead) : BACT;
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.rotate(ang);
    const g = c.createLinearGradient(0, -w / 2, 0, w / 2);
    g.addColorStop(0, mixHex(col, '#ffffff', 0.45)); g.addColorStop(0.5, col); g.addColorStop(1, mixHex(col, '#0b1a15', 0.45));
    c.fillStyle = g; W5.rr(c, -len / 2, -w / 2, len, w, w / 2); c.fill();
    c.lineWidth = Math.max(1, w * 0.14); c.strokeStyle = mixHex(col, '#0b1a15', 0.6);
    if (dead > 0.5) c.setLineDash([3, 3]);
    c.stroke(); c.setLineDash([]);
    /* 鞭毛 */
    if (dead < 0.5) {
      c.strokeStyle = mixHex(col, '#ffffff', 0.2); c.lineWidth = 1.2;
      c.beginPath();
      for (let q = 0; q <= 8; q++) { const xx = len / 2 + q * 2.2, yy = Math.sin(q * 1.2 + x * 0.1) * 2.2; q ? c.lineTo(xx, yy) : c.moveTo(xx, yy); }
      c.stroke();
    }
    if (w >= 7) {
      c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = Math.max(1, w * 0.12); c.lineCap = 'round';
      c.beginPath(); c.moveTo(-len / 2 + w * 0.6, -w * 0.2); c.lineTo(len / 2 - w * 0.6, -w * 0.2); c.stroke();
    }
    if (div) {
      c.strokeStyle = mixHex(col, '#0b1a15', 0.6); c.lineWidth = Math.max(1, w * 0.14);
      c.beginPath(); c.moveTo(0, -w / 2); c.lineTo(0, w / 2); c.stroke();
    }
    if (dead > 0.6) {
      /* 破裂的小碎屑 */
      c.fillStyle = mixHex(DEAD, '#ffffff', 0.2);
      for (let q = 0; q < 3; q++) { c.beginPath(); c.arc(-len / 3 + q * len / 3, w * 0.9, 1.6, 0, TAU); c.fill(); }
    }
    c.restore();
  }
  function coccus(c, x, y, r, a, dead) {
    if (a <= 0.02) return;
    const col = dead > 0 ? mixHex('#c4e46a', DEAD, dead) : '#c4e46a';
    withA(c, a, () => {
      W5.ball(c, x, y, r, col);
      c.lineWidth = 1.2; c.strokeStyle = mixHex(col, '#0b1a15', 0.6);
      if (dead > 0.5) c.setLineDash([2.5, 2.5]);
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.setLineDash([]);
    });
  }

  /* 洋芋片 */
  function chip(c, x, y, rx, ry, ang) {
    c.save(); c.translate(x, y); c.rotate(ang);
    const g = c.createLinearGradient(-rx, -ry, rx, ry);
    g.addColorStop(0, '#ffe39a'); g.addColorStop(0.6, CHIP); g.addColorStop(1, '#c98f2e');
    c.fillStyle = g;
    c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fill();
    c.strokeStyle = '#7a5418'; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = 'rgba(160,100,30,0.55)';
    c.beginPath(); c.arc(-rx * 0.3, -ry * 0.1, 1.8, 0, TAU); c.arc(rx * 0.25, ry * 0.25, 1.5, 0, TAU); c.fill();
    c.restore();
  }

  /* 包裝袋外形（bulge>0 鼓起；<0 被吸扁） */
  function bagPath(c, cx, cy, w, h, bulge) {
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2;
    c.beginPath(); c.moveTo(x0, y0);
    c.quadraticCurveTo(cx, y0 - bulge * 0.5, x1, y0);
    c.quadraticCurveTo(x1 + bulge, cy, x1, y1);
    c.quadraticCurveTo(cx, y1 + bulge * 0.5, x0, y1);
    c.quadraticCurveTo(x0 - bulge, cy, x0, y0);
    c.closePath();
  }
  function bag(c, cx, cy, w, h, bulge, tint, inner, wrinkle) {
    c.save();
    bagPath(c, cx, cy, w, h, bulge);
    const g = c.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
    g.addColorStop(0, 'rgba(' + tint + ',0.24)'); g.addColorStop(0.45, 'rgba(' + tint + ',0.10)'); g.addColorStop(1, 'rgba(' + tint + ',0.26)');
    c.fillStyle = g; c.fill();
    c.save(); bagPath(c, cx, cy, w, h, bulge); c.clip(); if (inner) inner();
    /* 反光 */
    c.fillStyle = 'rgba(255,255,255,0.10)';
    c.beginPath(); c.ellipse(cx - w * 0.28, cy - h * 0.1, w * 0.08, h * 0.38, 0.05, 0, TAU); c.fill();
    if (wrinkle > 0.02) {
      c.strokeStyle = 'rgba(235,250,255,' + (0.55 * wrinkle).toFixed(3) + ')'; c.lineWidth = 1.6;
      for (let k = 0; k < 6; k++) {
        const yy = cy - h * 0.38 + k * h * 0.15, xx = cx + (k % 2 ? -1 : 1) * w * 0.18;
        c.beginPath(); c.moveTo(xx - 18, yy); c.quadraticCurveTo(xx, yy + 8, xx + 18, yy - 2); c.stroke();
      }
    }
    c.restore();
    bagPath(c, cx, cy, w, h, bulge);
    c.strokeStyle = 'rgba(225,245,255,0.85)'; c.lineWidth = 2.4; c.stroke();
    /* 上下封口鋸齒 */
    [cy - h / 2, cy + h / 2].forEach((yy, i) => {
      const yb = yy + (i ? -bulge * 0.0 : 0);
      c.fillStyle = 'rgba(200,225,235,0.55)';
      W5.rr(c, cx - w / 2 - 2, yb - 6, w + 4, 12, 3); c.fill();
      c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = 1.2;
      c.beginPath();
      for (let x = cx - w / 2; x <= cx + w / 2; x += 8) { c.moveTo(x, yb - 5); c.lineTo(x, yb + 5); }
      c.stroke();
    });
    c.restore();
  }

  /* 溫度計：level/max 0..1；mark＝{lo,hi} 刻度高亮帶（0..1） */
  function thermo(c, x, top, bot, level, a, mark, markCol, markA) {
    if (a <= 0.02) return;
    withA(c, a, () => {
      const tw = 20, br = 19, tubeBot = bot - br * 0.6;
      /* 外殼 */
      c.fillStyle = 'rgba(200,235,245,0.14)';
      W5.rr(c, x - tw / 2, top, tw, tubeBot - top + 4, tw / 2); c.fill();
      c.beginPath(); c.arc(x, bot, br, 0, TAU); c.fill();
      /* 刻度 */
      c.strokeStyle = 'rgba(225,245,255,0.45)'; c.lineWidth = 1.5;
      for (let k = 0; k <= 12; k++) {
        const yy = tubeBot - 8 - (tubeBot - 8 - top - 12) * k / 12;
        c.beginPath(); c.moveTo(x - tw / 2 - (k % 2 ? 5 : 10), yy); c.lineTo(x - tw / 2, yy); c.stroke();
      }
      /* 高亮帶 */
      if (mark && markA > 0.02) {
        const yy0 = tubeBot - 8 - (tubeBot - 8 - top - 12) * mark.hi, yy1 = tubeBot - 8 - (tubeBot - 8 - top - 12) * mark.lo;
        withA(c, markA, () => {
          W5.glow(c, x, (yy0 + yy1) / 2, 40, markCol, 0.35);
          c.fillStyle = markCol; c.globalAlpha *= 0.85;
          c.fillRect(x + tw / 2 + 2, yy0 - 1.5, 14, Math.max(3, yy1 - yy0 + 3));
          c.fillRect(x - tw / 2 - 16, yy0 - 1.5, 14, Math.max(3, yy1 - yy0 + 3));
        });
      }
      /* 液柱 */
      const ly = tubeBot - 8 - (tubeBot - 8 - top - 12) * clamp01(level);
      const g = c.createLinearGradient(x - 6, 0, x + 6, 0);
      g.addColorStop(0, '#ff8a7a'); g.addColorStop(0.5, '#ff4d4d'); g.addColorStop(1, '#b8302c');
      c.fillStyle = g;
      W5.rr(c, x - 5, ly, 10, bot - ly, 5); c.fill();
      W5.ball(c, x, bot, br - 5, '#ff4d4d');
      /* 玻璃邊 */
      c.strokeStyle = 'rgba(225,245,255,0.85)'; c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(x - tw / 2, tubeBot); c.lineTo(x - tw / 2, top + tw / 2); c.arc(x, top + tw / 2, tw / 2, Math.PI, 0); c.lineTo(x + tw / 2, tubeBot);
      c.arc(x, bot, br, -Math.PI / 2 + 0.55, -Math.PI / 2 - 0.55 + TAU);
      c.closePath(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.25)'; W5.rr(c, x - tw / 2 + 3, top + 10, 3, tubeBot - top - 20, 1.5); c.fill();
    });
  }
  const thermoY = (top, bot, lv) => { const tubeBot = bot - 19 * 0.6; return tubeBot - 8 - (tubeBot - 8 - top - 12) * lv; };

  /* 計時器：k 0..1 代表 0～30 分鐘（半圈） */
  function timer(c, x, y, r, k, a, t) {
    if (a <= 0.02) return;
    withA(c, a, () => {
      c.fillStyle = 'rgba(11,26,21,0.9)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      if (k > 0.001) {
        c.fillStyle = 'rgba(77,210,255,0.32)';
        c.beginPath(); c.moveTo(x, y); c.arc(x, y, r - 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * k); c.closePath(); c.fill();
      }
      c.strokeStyle = COL.teal; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 1.6;
      for (let q = 0; q < 12; q++) {
        const an = q / 12 * TAU;
        c.beginPath(); c.moveTo(x + Math.cos(an) * (r - 3), y + Math.sin(an) * (r - 3)); c.lineTo(x + Math.cos(an) * (r - 8), y + Math.sin(an) * (r - 8)); c.stroke();
      }
      const an = -Math.PI / 2 + Math.PI * k;
      c.strokeStyle = COL.white; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an) * (r - 9), y + Math.sin(an) * (r - 9)); c.stroke();
      /* 秒針（一直轉，表示時間在走） */
      const sa = t * 4;
      c.strokeStyle = COL.coral; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(sa) * (r - 6), y + Math.sin(sa) * (r - 6)); c.stroke();
      W5.ball(c, x, y, 3.5, COL.white);
      /* 按鈕 */
      c.fillStyle = COL.teal; W5.rr(c, x - 6, y - r - 9, 12, 7, 2); c.fill();
    });
  }

  /* 熱板與熱波 */
  function hotPlate(c, cx, y, w, heat, t) {
    c.save();
    const g = c.createLinearGradient(0, y, 0, y + 16);
    g.addColorStop(0, mixHex('#5a6670', '#ff6a3d', heat)); g.addColorStop(1, '#2b343a');
    c.fillStyle = g; W5.rr(c, cx - w / 2, y, w, 16, 4); c.fill();
    c.strokeStyle = 'rgba(225,245,255,0.5)'; c.lineWidth = 1.4; c.stroke();
    if (heat > 0.02) W5.glow(c, cx, y + 2, w * 0.6, '#ff6a3d', 0.35 * heat);
    c.fillStyle = '#3a454c'; W5.rr(c, cx - w / 2 + 6, y + 16, w - 12, 10, 3); c.fill();
    c.restore();
  }

  /* 燒杯內液面高度 */
  function beakerLiqY(botY, h, lv) { return botY - 3 - (h - 6) * lv; }

  /* ── 產品小圖示 ── */
  function brick(c, x, y, w, h, band, a) {     /* 紙盒（保久乳／鮮奶）：底中心 (x,y) */
    if (a <= 0.02) return;
    withA(c, a, () => {
      const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#cfd6d2');
      c.fillStyle = g; W5.rr(c, x - w / 2, y - h, w, h, 4); c.fill();
      c.fillStyle = band; c.fillRect(x - w / 2, y - h * 0.55, w, h * 0.3);
      c.fillStyle = '#e9ecea';
      c.beginPath(); c.moveTo(x - w / 2, y - h); c.lineTo(x, y - h - w * 0.32); c.lineTo(x + w / 2, y - h); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(11,26,21,0.6)'; c.lineWidth = 1.6;
      c.stroke(); W5.rr(c, x - w / 2, y - h, w, h, 4); c.stroke();
      W5.ball(c, x, y - h * 0.4, w * 0.13, '#ffffff');
    });
  }
  function can(c, x, y, w, h, a) {
    if (a <= 0.02) return;
    withA(c, a, () => {
      const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      g.addColorStop(0, '#8e9aa2'); g.addColorStop(0.35, '#eef3f5'); g.addColorStop(1, '#6f7a82');
      c.fillStyle = g; c.fillRect(x - w / 2, y - h, w, h);
      c.fillStyle = COL.coral; c.fillRect(x - w / 2, y - h * 0.72, w, h * 0.44);
      c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(x - w * 0.3, y - h * 0.72, w * 0.12, h * 0.44);
      c.fillStyle = '#dfe6ea'; c.beginPath(); c.ellipse(x, y - h, w / 2, w * 0.16, 0, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(11,26,21,0.6)'; c.lineWidth = 1.5; c.stroke();
      c.beginPath(); c.ellipse(x, y, w / 2, w * 0.16, 0, 0, Math.PI); c.stroke();
      c.beginPath(); c.moveTo(x - w / 2, y - h); c.lineTo(x - w / 2, y); c.moveTo(x + w / 2, y - h); c.lineTo(x + w / 2, y); c.stroke();
    });
  }
  function bottlePath(c, x, y, w, h) {
    const bodyTop = y - h * 0.62, neckTop = y - h;
    c.beginPath();
    c.moveTo(x - w / 2, y - 6); c.lineTo(x - w / 2, bodyTop + 10);
    c.quadraticCurveTo(x - w / 2, bodyTop - 6, x - w * 0.2, bodyTop - 16);
    c.lineTo(x - w * 0.2, neckTop); c.lineTo(x + w * 0.2, neckTop); c.lineTo(x + w * 0.2, bodyTop - 16);
    c.quadraticCurveTo(x + w / 2, bodyTop - 6, x + w / 2, bodyTop + 10);
    c.lineTo(x + w / 2, y - 6); c.quadraticCurveTo(x + w / 2, y, x + w / 2 - 6, y);
    c.lineTo(x - w / 2 + 6, y); c.quadraticCurveTo(x - w / 2, y, x - w / 2, y - 6); c.closePath();
  }
  function bottle(c, x, y, w, h, liq, level, a, extra) {
    if (a <= 0.02) return;
    withA(c, a, () => {
      bottlePath(c, x, y, w, h); c.fillStyle = 'rgba(200,235,245,0.14)'; c.fill();
      c.save(); bottlePath(c, x, y, w, h); c.clip();
      const ly = lerp(y, y - h * 0.62 - 6, level);
      c.fillStyle = liq; c.fillRect(x - w, ly, w * 2, y - ly + 2);
      c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(x - w, ly); c.lineTo(x + w, ly); c.stroke();
      if (extra) extra(ly);
      c.restore();
      bottlePath(c, x, y, w, h); c.strokeStyle = 'rgba(225,245,255,0.85)'; c.lineWidth = 2; c.stroke();
      c.fillStyle = COL.teal; W5.rr(c, x - w * 0.24, y - h - 9, w * 0.48, 11, 3); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.22)'; W5.rr(c, x - w / 2 + 4, y - h * 0.62 + 6, 4, h * 0.62 - 16, 2); c.fill();
    });
  }
  function fish(c, x, y, s, ang, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.rotate(ang || 0); c.scale(s, s);
    const g = c.createLinearGradient(0, -14, 0, 14);
    g.addColorStop(0, '#dfe7ea'); g.addColorStop(1, '#8a9aa2');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(-30, 0); c.quadraticCurveTo(-4, -18, 26, 0); c.quadraticCurveTo(-4, 18, -30, 0); c.fill();
    c.beginPath(); c.moveTo(-26, 0); c.lineTo(-42, -12); c.lineTo(-40, 12); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(11,26,21,0.6)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(-30, 0); c.quadraticCurveTo(-4, -18, 26, 0); c.quadraticCurveTo(-4, 18, -30, 0); c.stroke();
    c.strokeStyle = 'rgba(11,26,21,0.3)';
    for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(-14 + k * 8, 0, 6, -0.9, 0.9); c.stroke(); }
    c.fillStyle = '#1a252c'; c.beginPath(); c.arc(16, -3, 2.4, 0, TAU); c.fill();
    c.restore();
  }
  function saltGrain(c, x, y, s, ang) {
    c.save(); c.translate(x, y); c.rotate(ang);
    c.fillStyle = 'rgba(250,252,255,0.95)'; c.fillRect(-s / 2, -s / 2, s, s);
    c.strokeStyle = 'rgba(140,170,190,0.9)'; c.lineWidth = 1; c.strokeRect(-s / 2, -s / 2, s, s);
    c.restore();
  }
  function snowflake(c, x, y, r, ang, a) {
    if (a <= 0.02) return;
    withA(c, a, () => {
      c.save(); c.translate(x, y); c.rotate(ang);
      W5.glow(c, 0, 0, r * 1.8, '#8fd8ff', 0.3);
      c.strokeStyle = '#cfefff'; c.lineWidth = 2.4; c.lineCap = 'round';
      for (let q = 0; q < 6; q++) {
        c.rotate(TAU / 6);
        c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r);
        c.moveTo(0, -r * 0.55); c.lineTo(-r * 0.25, -r * 0.75); c.moveTo(0, -r * 0.55); c.lineTo(r * 0.25, -r * 0.75); c.stroke();
      }
      c.restore();
    });
  }
  function sun(c, x, y, r, t, a) {
    if (a <= 0.02) return;
    withA(c, a, () => {
      W5.glow(c, x, y, r * 3, COL.yellow, 0.35 + 0.08 * Math.sin(t * 3));
      c.strokeStyle = COL.yellow; c.lineWidth = 3.2; c.lineCap = 'round';
      for (let q = 0; q < 12; q++) {
        const an = q / 12 * TAU + t * 0.4, l = r * (1.35 + 0.15 * Math.sin(t * 4 + q));
        c.beginPath(); c.moveTo(x + Math.cos(an) * r * 1.15, y + Math.sin(an) * r * 1.15); c.lineTo(x + Math.cos(an) * l * 1.15, y + Math.sin(an) * l * 1.15); c.stroke();
      }
      W5.ball(c, x, y, r, '#ffd84a');
    });
  }
  /* 光子：波浪箭頭（頭在 hx,hy，朝 ang 方向） */
  function photon(c, hx, hy, ang, len, a, col) {
    if (a <= 0.02) return;
    withA(c, a, () => {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      c.strokeStyle = col || COL.yellow; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath();
      for (let q = 0; q <= 24; q++) {
        const d = -len + len * q / 24, w = 5 * Math.sin(q / 24 * len / 11 * TAU);
        const px = hx + ca * d - sa * w, py = hy + sa * d + ca * w;
        q ? c.lineTo(px, py) : c.moveTo(px, py);
      }
      c.stroke();
      W5.glow(c, hx, hy, 14, col || COL.yellow, 0.6);
      c.fillStyle = col || COL.yellow;
      c.beginPath(); c.moveTo(hx + ca * 8, hy + sa * 8);
      c.lineTo(hx - ca * 5 - sa * 7, hy - sa * 5 + ca * 7); c.lineTo(hx - ca * 5 + sa * 7, hy - sa * 5 - ca * 7); c.closePath(); c.fill();
    });
  }
  /* 鋁箔包（底中心 x,y）；cut＝剖面窗 0..1 */
  function foilPack(c, x, y, w, h, cut, a, t) {
    if (a <= 0.02) return;
    withA(c, a, () => {
      const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      g.addColorStop(0, '#8fd0f0'); g.addColorStop(0.5, '#4db3e6'); g.addColorStop(1, '#2d7fb0');
      c.fillStyle = g; W5.rr(c, x - w / 2, y - h, w, h, 6); c.fill();
      c.fillStyle = '#f6f3ea'; W5.rr(c, x - w / 2 + 8, y - h * 0.5, w - 16, h * 0.22, 4); c.fill();
      c.fillStyle = '#2d7fb0'; c.beginPath(); c.arc(x, y - h * 0.39, h * 0.07, 0, TAU); c.fill();
      /* 吸管孔 */
      c.fillStyle = '#e9ecea'; c.beginPath(); c.arc(x + w * 0.25, y - h + 10, 5, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(11,26,21,0.6)'; c.lineWidth = 1.8; W5.rr(c, x - w / 2, y - h, w, h, 6); c.stroke();
      /* 頂部摺邊 */
      c.fillStyle = '#7cc4ea'; c.fillRect(x - w / 2, y - h, w, 6);
      if (cut > 0.02) {
        /* 剖面：紙層＋鋁箔層＋內層，裡面是白牛奶 */
        const cx0 = x - w / 2 - 2, cy0 = y - h * 0.92, ch = h * 0.34 * ease(cut), cw = w * 0.5;
        c.save(); c.globalAlpha *= ease(cut);
        c.translate(2 * x, 0); c.scale(-1, 1);
        c.fillStyle = MILK; c.fillRect(cx0 + 14, cy0, cw - 14, ch);
        c.fillStyle = '#c8a874'; c.fillRect(cx0, cy0, 5, ch);
        const fg = c.createLinearGradient(0, cy0, 0, cy0 + ch);
        for (let q = 0; q <= 6; q++) fg.addColorStop(q / 6, q % 2 ? '#f4f8fa' : FOIL);
        c.fillStyle = fg; c.fillRect(cx0 + 5, cy0, 6, ch);
        const sh = cy0 + frac(t * 0.6) * ch;
        W5.glow(c, cx0 + 8, sh, 10, '#ffffff', 0.7);
        c.fillStyle = 'rgba(220,240,250,0.8)'; c.fillRect(cx0 + 11, cy0, 3, ch);
        c.strokeStyle = 'rgba(11,26,21,0.5)'; c.lineWidth = 1.2; c.strokeRect(cx0, cy0, cw, ch);
        c.restore();
      }
    });
  }
  function bread(c, x, y, w, h) {
    c.save();
    const path = () => {
      c.beginPath();
      c.moveTo(x - w / 2, y + h / 2); c.lineTo(x - w / 2, y - h * 0.15);
      c.bezierCurveTo(x - w / 2 - 14, y - h / 2 - 10, x - w * 0.05, y - h / 2 - 22, x, y - h / 2 + 2);
      c.bezierCurveTo(x + w * 0.05, y - h / 2 - 22, x + w / 2 + 14, y - h / 2 - 10, x + w / 2, y - h * 0.15);
      c.lineTo(x + w / 2, y + h / 2); c.closePath();
    };
    path(); c.fillStyle = '#b8743a'; c.fill();
    c.save(); c.translate(x, y + 2); c.scale(0.9, 0.88); c.translate(-x, -y);
    path(); const g = c.createRadialGradient(x, y, 10, x, y, w * 0.6);
    g.addColorStop(0, '#fbebc6'); g.addColorStop(1, '#ecd09a'); c.fillStyle = g; c.fill();
    c.restore();
    c.fillStyle = 'rgba(184,140,80,0.35)';
    for (let q = 0; q < 26; q++) { c.beginPath(); c.arc(x - w * 0.36 + w * 0.72 * hash(q * 3.1), y - h * 0.3 + h * 0.7 * hash(q * 5.7 + 1), 1.6 + 1.4 * hash(q), 0, TAU); c.fill(); }
    path(); c.strokeStyle = '#6e4020'; c.lineWidth = 2; c.stroke();
    c.restore();
  }

  /* ================================================================
     第 1 步：防止氧化
     ================================================================ */
  const AP = { x: 169, y: 262, R: 78 };
  const O2S = Array.from({ length: 10 }, (_, i) => {
    const an = -Math.PI - 0.45 + i / 9 * (Math.PI + 0.9) + (hash(i * 4.1) - 0.5) * 0.2;
    return { an, hit: an + (hash(i * 2.3) - 0.5) * 0.6, per: 1.5 + 0.7 * hash(i * 7.7), ph: hash(i * 9.3) };
  });
  const BROWN = Array.from({ length: 22 }, (_, i) => ({ an: hash(i * 3.3) * TAU, r: 0.25 + 0.68 * Math.sqrt(hash(i * 6.1 + 2)), s: 0.5 + 0.8 * hash(i * 8.8) }));

  function apple(c, br, t) {
    const { x, y, R } = AP;
    const shape = (rr) => {
      c.beginPath();
      c.moveTo(x, y - rr * 0.78);
      c.bezierCurveTo(x + rr * 0.35, y - rr * 1.05, x + rr * 1.05, y - rr * 0.95, x + rr * 1.0, y - rr * 0.05);
      c.bezierCurveTo(x + rr * 0.98, y + rr * 0.75, x + rr * 0.45, y + rr * 1.02, x, y + rr * 0.9);
      c.bezierCurveTo(x - rr * 0.45, y + rr * 1.02, x - rr * 0.98, y + rr * 0.75, x - rr * 1.0, y - rr * 0.05);
      c.bezierCurveTo(x - rr * 1.05, y - rr * 0.95, x - rr * 0.35, y - rr * 1.05, x, y - rr * 0.78);
      c.closePath();
    };
    c.save();
    c.fillStyle = 'rgba(11,26,21,0.45)'; c.beginPath(); c.ellipse(x, y + R * 0.98, R * 0.85, 10, 0, 0, TAU); c.fill();
    /* 果柄＋葉 */
    c.strokeStyle = '#6e4020'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y - R * 0.72); c.quadraticCurveTo(x + 4, y - R * 1.0, x + 10, y - R * 1.18); c.stroke();
    c.fillStyle = '#4fae5a'; c.beginPath(); c.ellipse(x + 26, y - R * 1.1, 17, 8, -0.4 + 0.08 * Math.sin(t * 2), 0, TAU); c.fill();
    shape(R); c.fillStyle = '#d23b33'; c.fill();
    c.strokeStyle = '#7a1a16'; c.lineWidth = 2; c.stroke();
    shape(R * 0.9);
    const g = c.createRadialGradient(x - R * 0.2, y - R * 0.2, 5, x, y, R);
    g.addColorStop(0, '#fff7da'); g.addColorStop(1, '#f1dfa6');
    c.fillStyle = g; c.fill();
    /* 褐變：斑點逐漸擴大、連成一片 */
    c.save(); shape(R * 0.9); c.clip();
    if (br > 0.01) {
      c.fillStyle = 'rgba(150,90,40,' + (0.55 * br).toFixed(3) + ')'; c.fillRect(x - R, y - R, R * 2, R * 2);
      BROWN.forEach((b, i) => {
        const k = clamp01(br * 1.6 - b.s * 0.5);
        if (k <= 0.01) return;
        const bx = x + Math.cos(b.an) * b.r * R * 0.85, by = y + Math.sin(b.an) * b.r * R * 0.85;
        const gg = c.createRadialGradient(bx, by, 0, bx, by, 26 * k * b.s + 4);
        gg.addColorStop(0, 'rgba(120,64,24,0.75)'); gg.addColorStop(1, 'rgba(120,64,24,0)');
        c.fillStyle = gg; c.beginPath(); c.arc(bx, by, 26 * k * b.s + 4, 0, TAU); c.fill();
      });
    }
    c.restore();
    /* 果核 */
    c.strokeStyle = 'rgba(160,120,60,0.6)'; c.lineWidth = 2;
    c.beginPath();
    for (let q = 0; q <= 10; q++) { const an = q / 10 * TAU, rr = (q % 2 ? 12 : 26); q ? c.lineTo(x + Math.cos(an - Math.PI / 2) * rr, y + 4 + Math.sin(an - Math.PI / 2) * rr) : c.moveTo(x + Math.cos(an - Math.PI / 2) * rr, y + 4 + Math.sin(an - Math.PI / 2) * rr); }
    c.closePath(); c.stroke();
    for (let q = 0; q < 5; q++) {
      const an = q / 5 * TAU - Math.PI / 2;
      c.fillStyle = '#4a2a18';
      c.beginPath(); c.ellipse(x + Math.cos(an) * 15, y + 4 + Math.sin(an) * 15, 3.5, 6, an + Math.PI / 2, 0, TAU); c.fill();
    }
    c.restore();
  }

  const VB = { x: 478, y: 268, w: 168, h: 196 };
  const NB = { x: 788, y: 272, w: 168, h: 188 };
  const VCHIPS = [[-40, -40, 0.4], [30, -50, -0.3], [-20, 10, 0.9], [40, 20, -0.6], [-35, 60, -0.2], [25, 70, 0.5]];
  const VAIR = Array.from({ length: 10 }, (_, i) => ({ el: i % 4 === 1 ? 'O' : 'N', vx: 0.23 + 0.2 * hash(i * 3.9), vy: 0.19 + 0.18 * hash(i * 5.1), px: hash(i * 7.3), py: hash(i * 1.7 + 3), te: 3.2 + i * 0.2 }));
  const NIN = Array.from({ length: 11 }, (_, i) => ({ vx: 0.2 + 0.22 * hash(i * 2.9 + 1), vy: 0.17 + 0.2 * hash(i * 6.3 + 2), px: hash(i * 8.1 + 4), py: hash(i * 3.3 + 5), te: 5.5 + i * 0.17 }));
  const OOUT = [{ side: -1, y: -50, ph: 0 }, { side: 1, y: -20, ph: 1.7 }, { side: -1, y: 50, ph: 3.1 }, { side: 1, y: 70, ph: 4.4 }];

  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 1, 0, 0.4), L('防止氧化：讓食物碰不到氧氣', 'Stop oxidation: keep oxygen away from food'), COL.coral);

    /* ── 左：切開的蘋果 ── */
    const aA = fin(s, 1, 0.2, 0.45);
    O4.panel(c, 24, 86, 290, 384, { a: aA, col: COL.coral });
    P(c, aA, L('切開的蘋果', 'A cut apple'), 169, 114, COL.coral, 22, 'center', false, 270);
    const br = ease(seg(u, 1.0, 8.6));
    withA(c, aA, () => {
      apple(c, br, t);
      /* O₂ 分子不斷撞上切面 */
      O2S.forEach((m, i) => {
        const st = 0.7 + 0.12 * i;
        if (u < st) return;
        const ph = frac((u - st) / m.per + m.ph);
        const sx = AP.x + Math.cos(m.an) * 136, sy = AP.y + Math.sin(m.an) * 118;
        const hx = AP.x + Math.cos(m.hit) * AP.R * 0.6, hy = AP.y + Math.sin(m.hit) * AP.R * 0.55;
        const a0 = seg(u, st, st + 0.3);
        if (ph < 0.72) {
          const k = ph / 0.72;
          diat(c, lerp(sx, hx, k), lerp(sy, hy, k), 7.5, m.an + t * 2 + i, 'O', a0 * Math.min(1, k * 5));
        } else {
          const k = (ph - 0.72) / 0.28;
          spark(c, hx, hy, k, COL.coral, 0.6);
          diat(c, hx, hy, 7.5 * (1 - 0.5 * k), m.an + t * 2 + i, 'O', a0 * (1 - k));
        }
      });
    });
    /* 圖例與褐變計 */
    const lgA = aA * seg(u, 0.9, 1.3);
    withA(c, lgA, () => diat(c, 56, 376, 8, 0.4 + 0.3 * Math.sin(t * 2), 'O', 1));
    T(c, lgA, L('氧氣 O₂ 撞上切面', 'O₂ hits the cut face'), 80, 376, COL.white, 22, 'left', false, 224);
    const mA = aA * seg(u, 1.2, 1.6);
    withA(c, mA, () => {
      T(c, 1, L('褐變', 'Browning'), 48, 414, COL.dim, 22, 'left');
      const bx = 166, bw = 132;
      c.fillStyle = 'rgba(246,243,234,0.08)'; W5.rr(c, bx, 405, bw, 18, 6); c.fill();
      const gg = c.createLinearGradient(bx, 0, bx + bw, 0);
      gg.addColorStop(0, '#f1dfa6'); gg.addColorStop(1, '#8a4c1e');
      c.fillStyle = gg; W5.rr(c, bx, 405, Math.max(8, bw * br), 18, 6); c.fill();
      if (br > 0.05 && br < 0.99) W5.glow(c, bx + bw * br, 414, 14, COL.coral, 0.5 + 0.3 * Math.sin(t * 8));
    });
    O4.stamp(c, L('✕ 氧化變褐', '✕ Oxidized'), 169, 446, COL.coral, seg(u, 4.2, 4.7), aA, 22, 260);

    /* ── 中：真空包裝 ── */
    const aB = fin(s, 1, 1.0, 0.45);
    O4.panel(c, 330, 86, 296, 384, { a: aB, col: COL.teal });
    P(c, aB, L('真空包裝', 'Vacuum packing'), VB.x, 114, COL.teal, 22, 'center', false, 276);
    const vk = ease(seg(u, 3.3, 5.6));
    const seal = seg(u, 5.6, 6.0);
    withA(c, aB, () => {
      const w = VB.w - 44 * vk, h = VB.h - 34 * vk;
      /* 抽氣管 */
      const tubeA = 1 - seg(u, 5.8, 6.3);
      withA(c, tubeA, () => {
        c.strokeStyle = 'rgba(225,245,255,0.7)'; c.lineWidth = 12; c.lineCap = 'butt';
        c.beginPath(); c.moveTo(VB.x, VB.y - h / 2 + 2); c.lineTo(VB.x, 146); c.stroke();
        c.strokeStyle = 'rgba(13,32,26,0.95)'; c.lineWidth = 7;
        c.beginPath(); c.moveTo(VB.x, VB.y - h / 2 + 2); c.lineTo(VB.x, 146); c.stroke();
        if (vk > 0.01 && vk < 0.99) {
          const fa = 0.6 + 0.4 * Math.sin(t * 10);
          withA(c, fa, () => W5.arrow(c, VB.x + 24, 182, VB.x + 24, 146, COL.teal, 4, 12));
        }
      });
      bag(c, VB.x, VB.y, w, h, -18 * vk, '140,200,235', () => {
        VCHIPS.forEach(([dx, dy, an], i) => chip(c, VB.x + dx * (1 - 0.3 * vk), VB.y + dy * (1 - 0.22 * vk) + (1 - vk) * 2 * Math.sin(t * 1.5 + i), 28, 15, an));
        VAIR.forEach((m, i) => {
          const bx0 = VB.x - w / 2 + 16, bw = w - 32, by0 = VB.y - h / 2 + 22, bh = h - 44;
          let x = bx0 + bw * tri(t * m.vx + m.px), y = by0 + bh * tri(t * m.vy + m.py);
          let a = 1;
          if (u > m.te) {
            const k = ease(seg(u, m.te, m.te + 0.6));
            x = lerp(x, VB.x, k); y = lerp(y, VB.y - h / 2 + 4, k);
            a = 1 - seg(u, m.te + 0.5, m.te + 0.65);
          }
          diat(c, x, y, 7, t * 2.2 + i, m.el, a);
        });
      }, vk);
      /* 管內被抽走的分子 */
      VAIR.forEach((m, i) => {
        const k = seg(u, m.te + 0.55, m.te + 1.1);
        if (k <= 0 || k >= 1) return;
        diat(c, VB.x, lerp(VB.y - h / 2, 150, k), 5.5, t * 3 + i, m.el, 1 - k * 0.6);
      });
      /* 熱封 */
      if (seal > 0.01) {
        const y0 = VB.y - h / 2;
        W5.glow(c, VB.x, y0, 90, COL.coral, 0.45 * bump(u, 5.6, 5.8, 6.0, 6.6));
        c.fillStyle = 'rgba(255,128,64,' + (0.85 * seal).toFixed(3) + ')';
        W5.rr(c, VB.x - w / 2 - 2, y0 - 6, (w + 4) * seal, 12, 3); c.fill();
      }
    });
    T(c, aB * bump(u, 1.5, 1.9, 3.0, 3.3), L('袋裡有空氣（含氧氣）', 'Air inside (with O₂)'), VB.x, 400, COL.white, 22, 'center', false, 276);
    T(c, aB * bump(u, 3.4, 3.7, 6.0, 6.3), L('抽走空氣', 'Pump the air out'), VB.x, 400, COL.teal, 22, 'center', false, 276);
    T(c, aB * seg(u, 6.2, 6.6), L('袋子貼緊、封口', 'Bag shrinks tight, sealed'), VB.x, 400, COL.white, 22, 'center', false, 276);
    O4.stamp(c, L('✔ 袋內沒有氧氣', '✔ No oxygen inside'), VB.x, 446, COL.green, seg(u, 6.4, 6.9), aB, 22, 270);

    /* ── 右：充氮氣（太空包） ── */
    const aC = fin(s, 1, 1.6, 0.45);
    O4.panel(c, 640, 86, 296, 384, { a: aC, col: COL.green });
    P(c, aC, L('充氮氣（太空包）', 'Nitrogen-filled pack'), NB.x, 114, COL.green, 22, 'center', false, 276);
    const nk = ease(seg(u, 5.5, 7.6));
    withA(c, aC, () => {
      const bulge = lerp(-6, 24, nk);
      const tubeA = bump(u, 4.9, 5.3, 7.6, 8.0);
      withA(c, tubeA, () => {
        c.strokeStyle = 'rgba(225,245,255,0.7)'; c.lineWidth = 12;
        c.beginPath(); c.moveTo(NB.x, NB.y - NB.h / 2 + 2); c.lineTo(NB.x, 146); c.stroke();
        c.strokeStyle = 'rgba(13,32,26,0.95)'; c.lineWidth = 7;
        c.beginPath(); c.moveTo(NB.x, NB.y - NB.h / 2 + 2); c.lineTo(NB.x, 146); c.stroke();
        if (nk > 0.01 && nk < 0.99) withA(c, 0.6 + 0.4 * Math.sin(t * 10), () => W5.arrow(c, NB.x + 24, 146, NB.x + 24, 182, '#5b8cff', 4, 12));
      });
      /* 管內灌入的 N₂ */
      NIN.forEach((m, i) => {
        const k = seg(u, m.te - 0.45, m.te);
        if (k <= 0 || k >= 1) return;
        diat(c, NB.x, lerp(150, NB.y - NB.h / 2, k), 5.5, t * 3 + i, 'N', 1);
      });
      bag(c, NB.x, NB.y, NB.w, NB.h, bulge, '150,230,190', () => {
        VCHIPS.forEach(([dx, dy, an], i) => chip(c, NB.x + dx * 0.95, NB.y + dy * 0.9 + 3 * Math.sin(t * 1.6 + i * 1.3) * nk, 28, 15, an + 0.1 * Math.sin(t + i) * nk));
        NIN.forEach((m, i) => {
          if (u < m.te) return;
          const bx0 = NB.x - NB.w / 2 + 12 - bulge * 0.4, bw = NB.w - 24 + bulge * 0.8, by0 = NB.y - NB.h / 2 + 18, bh = NB.h - 36;
          const tx = bx0 + bw * tri(t * m.vx + m.px), ty = by0 + bh * tri(t * m.vy + m.py);
          const k = ease(seg(u, m.te, m.te + 0.5));
          diat(c, lerp(NB.x, tx, k), lerp(NB.y - NB.h / 2 + 6, ty, k), 7, t * 2 + i, 'N', 1, k < 1 ? '#5b8cff' : null);
        });
      }, 0);
      /* 袋外 O₂ 撞到袋膜被彈開 */
      const oA = seg(u, 7.0, 7.5);
      OOUT.forEach((m, i) => {
        const yy = NB.y + m.y;
        const edge = NB.x + m.side * (NB.w / 2 + bulge * (1 - Math.pow(m.y / (NB.h / 2), 2)) * 0.5);
        const ss = Math.abs(Math.sin(t * 2.4 + m.ph));
        const x = edge + m.side * (12 + 30 * ss);
        diat(c, x, yy, 7, t * 2.5 + i, 'O', oA);
        if (ss < 0.25 && oA > 0.5) {
          withA(c, oA * (1 - ss / 0.25), () => {
            W5.glow(c, edge, yy, 22, COL.coral, 0.6);
            c.strokeStyle = COL.coral; c.lineWidth = 2.5; c.lineCap = 'round';
            c.beginPath(); c.moveTo(edge + m.side * 6 - 5, yy - 5); c.lineTo(edge + m.side * 6 + 5, yy + 5);
            c.moveTo(edge + m.side * 6 + 5, yy - 5); c.lineTo(edge + m.side * 6 - 5, yy + 5); c.stroke();
          });
        }
      });
    });
    T(c, aC * bump(u, 5.4, 5.8, 7.0, 7.3), L('灌入氮氣 N₂，袋子鼓起', 'N₂ fills the bag, it puffs up'), NB.x, 400, '#8fb4ff', 22, 'center', false, 276);
    T(c, aC * seg(u, 7.3, 7.7), L('O₂ 被擋在袋外', 'O₂ is kept outside'), NB.x, 400, COL.white, 22, 'center', false, 276);
    O4.stamp(c, L('✔ 擋住氧氣', '✔ Oxygen blocked'), NB.x, 446, COL.green, seg(u, 8.2, 8.7), aC, 22, 270);

    O4.caption(c, fin(s, 1, 9.2, 0.5), L('防止氧化：真空包裝把空氣抽走、充氮氣把氧氣擋在外面', 'Stop oxidation: vacuum packs remove the air; nitrogen packs keep oxygen out'), COL.yellow);
  }

  /* ================================================================
     第 2 步：防止細菌滋生
     ================================================================ */
  const BR = { x: 149, y: 262, w: 176, h: 150 };
  const GEN = [0.8, 1.35, 1.9, 2.45, 3.0];            /* 第 k 代出現時間（示意，不標數量） */
  const BPOS = Array.from({ length: 32 }, (_, i) => ({ x: BR.x - 66 + 132 * hash(i * 4.7 + 2), y: BR.y - 40 + 100 * hash(i * 2.3 + 7), an: hash(i * 9.9) * TAU }));
  const genOf = i => i === 0 ? -1 : Math.floor(Math.log2(i));
  const parentOf = i => i - Math.pow(2, Math.floor(Math.log2(i)));

  const LP = { x: 452, y: 306, r: 94 };
  const WIN = Array.from({ length: 8 }, (_, i) => ({ an: i / 8 * TAU + 0.3, r: 0.25 + 0.35 * hash(i * 3.1), te: 3.0 + i * 0.36 }));
  const IONS = Array.from({ length: 34 }, (_, i) => ({ an: hash(i * 5.5 + 1) * TAU, rr: 0.62 + 0.36 * hash(i * 7.1 + 3), na: i % 2 === 0, ph: hash(i * 2.2) * TAU }));

  function drawStep2(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 2, 0, 0.4), L('防止細菌滋生：讓細菌無法繁殖', 'Stop bacteria from growing'), COL.green);

    /* ── 左：細菌在食物上繁殖 ── */
    const aA = fin(s, 2, 0.2, 0.45);
    O4.panel(c, 24, 86, 250, 384, { a: aA, col: COL.coral });
    P(c, aA, L('細菌在食物上繁殖', 'Bacteria multiply'), 149, 114, COL.coral, 22, 'center', false, 236);
    withA(c, aA, () => {
      bread(c, BR.x, BR.y, BR.w, BR.h);
      /* 腐敗色斑 */
      const sp = ease(seg(u, 2.0, 6.0));
      if (sp > 0.01) {
        for (let q = 0; q < 7; q++) {
          const bx = BR.x - 55 + 110 * hash(q * 6.6 + 1), by = BR.y - 30 + 80 * hash(q * 1.9 + 4);
          const gg = c.createRadialGradient(bx, by, 0, bx, by, 18 * sp + 2);
          gg.addColorStop(0, 'rgba(110,140,70,0.6)'); gg.addColorStop(1, 'rgba(110,140,70,0)');
          c.fillStyle = gg; c.beginPath(); c.arc(bx, by, 18 * sp + 2, 0, TAU); c.fill();
        }
      }
      for (let i = 0; i < 32; i++) {
        const g = genOf(i);
        const tb = g < 0 ? 0.5 : GEN[g];
        if (u < tb) continue;
        const k = ease(seg(u, tb, tb + 0.4));
        const p = BPOS[i];
        let x = p.x, y = p.y;
        if (i > 0) { const q = BPOS[parentOf(i)]; x = lerp(q.x, p.x, k); y = lerp(q.y, p.y, k); }
        const wob = 2 * Math.sin(t * 2 + i);
        /* 即將分裂時中間出現隔線 */
        const nextG = GEN[Math.max(0, g + 1)];
        const div = g + 1 < GEN.length && u > nextG - 0.25 && u < nextG;
        rod(c, x + wob, y + 1.5 * Math.cos(t * 1.7 + i), 22, 9, p.an + 0.2 * Math.sin(t + i), seg(u, tb - 0.05, tb + 0.15), 0, div);
        if (i > 0 && k > 0 && k < 1) spark(c, x, y, k, BACT, 0.4);
      }
    });
    T(c, aA * seg(u, 1.0, 1.4), L('一分為二、越來越多', 'They keep splitting'), 149, 380, COL.white, 22, 'center', false, 236);
    O4.stamp(c, L('✕ 食物腐敗', '✕ Food spoils'), 149, 436, COL.coral, seg(u, 3.4, 3.9), aA, 22, 230);

    /* ── 中：醃漬（滲透壓） ── */
    const aB = fin(s, 2, 1.4, 0.45);
    O4.panel(c, 286, 86, 306, 384, { a: aB, col: COL.yellow });
    P(c, aB, L('醃漬：滲透壓', 'Pickling: osmosis'), 439, 114, COL.yellow, 22, 'center', false, 292);
    /* 醃漬罐：鹹魚＋鹽 */
    withA(c, aB, () => {
      const jx = 330, jb = 236, jw = 62, jh = 82;
      c.fillStyle = 'rgba(200,235,245,0.12)'; W5.rr(c, jx - jw / 2, jb - jh, jw, jh, 10); c.fill();
      c.save(); W5.rr(c, jx - jw / 2, jb - jh, jw, jh, 10); c.clip();
      c.fillStyle = 'rgba(240,240,225,0.22)'; c.fillRect(jx - jw / 2, jb - jh * 0.75, jw, jh);
      fish(c, jx, jb - 40 + 2 * Math.sin(t * 1.4), 0.62, -0.25, 1);
      for (let q = 0; q < 14; q++) {
        const gy = jb - 4 - frac(hash(q * 3.3) + t * 0.12) * jh * 0.7;
        saltGrain(c, jx - 24 + 48 * hash(q * 7.7 + 1), gy, 4, q + t * 0.5);
      }
      c.restore();
      c.strokeStyle = 'rgba(225,245,255,0.85)'; c.lineWidth = 2; W5.rr(c, jx - jw / 2, jb - jh, jw, jh, 10); c.stroke();
      c.fillStyle = '#c9b48a'; W5.rr(c, jx - jw / 2 - 3, jb - jh - 10, jw + 6, 12, 4); c.fill();
    });
    T(c, aB * seg(u, 1.7, 2.1), L('大量鹽或糖', 'Lots of salt or sugar'), 372, 154, COL.white, 22, 'left', false, 212);
    T(c, aB * seg(u, 1.9, 2.3), L('鹹魚、糖漬水果', 'Salted fish, fruit'), 372, 184, COL.dim, 22, 'left', false, 212);

    const shr = ease(seg(u, 3.2, 6.6));
    O4.loupe(c, LP.x, LP.y, LP.r, aB * seg(u, 2.2, 2.7), (cc) => {
      cc.fillStyle = 'rgba(240,235,200,0.08)'; cc.fillRect(LP.x - LP.r, LP.y - LP.r, LP.r * 2, LP.r * 2);
      /* 細胞外：大量 Na⁺、Cl⁻ */
      IONS.forEach((m, i) => {
        const a = seg(u, 2.3 + (i % 8) * 0.06, 2.7 + (i % 8) * 0.06);
        const x = LP.x + Math.cos(m.an) * m.rr * LP.r + 3 * Math.sin(t * 3 + m.ph), y = LP.y + Math.sin(m.an) * m.rr * LP.r + 3 * Math.cos(t * 2.6 + m.ph);
        ion(cc, x, y, m.na ? 6 : 7, m.na ? NA : CL, a);
      });
      /* 細菌細胞：皺縮 */
      const rx = lerp(56, 40, shr), ry = lerp(32, 21, shr);
      const cx0 = LP.x, cy0 = LP.y;
      const memb = () => {
        cc.beginPath();
        for (let q = 0; q <= 60; q++) {
          const an = q / 60 * TAU, wr = 1 + shr * 0.09 * Math.sin(an * 9 + t * 1.5);
          const x = cx0 + Math.cos(an) * rx * wr, y = cy0 + Math.sin(an) * ry * wr;
          q ? cc.lineTo(x, y) : cc.moveTo(x, y);
        }
        cc.closePath();
      };
      memb();
      const g = cc.createRadialGradient(cx0 - 10, cy0 - 8, 4, cx0, cy0, rx);
      g.addColorStop(0, mixHex(BACT, '#ffffff', 0.35 - 0.2 * shr)); g.addColorStop(1, mixHex(BACT, '#4a5a40', 0.25 + 0.4 * shr));
      cc.fillStyle = g; cc.globalAlpha = 0.85; cc.fill(); cc.globalAlpha = 1;
      cc.strokeStyle = mixHex(BACT, '#0b1a15', 0.55); cc.lineWidth = 3; cc.stroke();
      /* 細胞內／穿出細胞膜的水分子 */
      WIN.forEach((m, i) => {
        const ix = cx0 + Math.cos(m.an + 0.3 * Math.sin(t + i)) * m.r * 56, iy = cy0 + Math.sin(m.an + 0.3 * Math.sin(t + i)) * m.r * 30;
        const ox = cx0 + Math.cos(m.an) * 92, oy = cy0 + Math.sin(m.an) * 74;
        const k = ease(seg(u, m.te, m.te + 1.0));
        const x = lerp(ix, ox, k), y = lerp(iy, oy, k);
        O4.water(cc, x, y, 7, t * 1.5 + i, { a: 1 - 0.35 * seg(u, m.te + 1.0, m.te + 1.6), glow: k > 0 && k < 1 ? '#4dd2ff' : null });
      });
      /* 往外流的箭頭 */
      const arA = bump(u, 3.0, 3.4, 7.0, 7.6);
      if (arA > 0.02) {
        for (let q = 0; q < 4; q++) {
          const an = q / 4 * TAU + Math.PI / 4;
          const f = frac(t * 0.9 + q * 0.25);
          const r0 = 30 + 34 * f, r1 = r0 + 22;
          withA(cc, arA * (1 - f) * 1.2, () => W5.arrow(cc, cx0 + Math.cos(an) * r0, cy0 + Math.sin(an) * r0 * 0.8, cx0 + Math.cos(an) * r1, cy0 + Math.sin(an) * r1 * 0.8, COL.teal, 3.5, 11));
        }
      }
    }, { from: [348, 214], rim: COL.yellow, handleAng: 0.9 });
    T(c, aB * seg(u, 4.0, 4.4), L('水分子流出細胞', 'Water leaves the cell'), 439, 426, COL.teal, 22, 'center', false, 292);
    T(c, aB * seg(u, 5.6, 6.0), L('細菌脫水皺縮', 'Bacteria dry up and shrink'), 439, 454, COL.yellow, 22, 'center', false, 292);

    /* ── 右：其他方法四格 ── */
    const aC = fin(s, 2, 4.6, 0.45);
    O4.panel(c, 604, 86, 332, 384, { a: aC, col: COL.green });
    P(c, aC, L('還有這些方法', 'More ways'), 770, 114, COL.green, 22, 'center', false, 316);
    const cells = [
      { x: 614, y: 140, ta: 5.0, name: L('乾燥', 'Drying'), icon: iconDry },
      { x: 776, y: 140, ta: 5.8, name: L('防腐劑', 'Preservative'), icon: iconPres },
      { x: 614, y: 302, ta: 6.6, name: L('乾燥劑', 'Desiccant'), icon: iconDesic },
      { x: 776, y: 302, ta: 7.4, name: L('低溫冷凍', 'Cold storage'), icon: iconCold }
    ];
    cells.forEach((ce, i) => {
      const a = aC * seg(u, ce.ta, ce.ta + 0.4);
      if (a <= 0.02) return;
      const on = bump(u, ce.ta, ce.ta + 0.3, ce.ta + 1.2, ce.ta + 1.8);
      if (on > 0.02) withA(c, a, () => W5.glow(c, ce.x + 73, ce.y + 74, 100, COL.green, 0.22 * on));
      O4.panel(c, ce.x, ce.y, 146, 152, { a, col: on > 0.3 ? COL.green : 'rgba(246,243,234,0.28)', lw: 2 + 1.6 * on, r: 12, bg: 'rgba(11,26,21,0.55)' });
      withA(c, a, () => { c.save(); W5.rr(c, ce.x + 2, ce.y + 2, 142, 108, 10); c.clip(); ce.icon(c, ce.x + 73, ce.y + 62, t, u - ce.ta); c.restore(); });
      T(c, a, ce.name, ce.x + 73, ce.y + 128, on > 0.3 ? COL.green : COL.white, 22, 'center', false, 136);
    });

    O4.caption(c, fin(s, 2, 9.2, 0.5), L('醃漬靠「滲透壓」讓細菌脫水；乾燥、防腐劑、乾燥劑、低溫冷凍也能抑制細菌', 'Pickling: osmosis dries bacteria. Also: drying, preservatives, desiccants, cold'), COL.yellow);
  }

  /* 四格小圖示（中心 x,y；lu＝出現後經過秒數） */
  function iconDry(c, x, y, t, lu) {
    const sh = clamp01(lu / 3);
    /* 太陽 */
    sun(c, x + 42, y - 32, 10, t, 1);
    /* 果乾片 */
    c.save(); c.translate(x - 6, y + 22);
    c.scale(1 - 0.18 * sh, 1 - 0.25 * sh);
    const g = c.createRadialGradient(0, 0, 2, 0, 0, 30);
    g.addColorStop(0, mixHex('#ffcf7a', '#d98a3a', sh)); g.addColorStop(1, mixHex('#f0a040', '#9a5a22', sh));
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 32, 16, 0, 0, TAU); c.fill();
    c.strokeStyle = '#6e4020'; c.lineWidth = 1.6; c.stroke();
    c.restore();
    /* 水分子往上蒸發 */
    for (let q = 0; q < 4; q++) {
      const f = frac(t * 0.6 + q * 0.25);
      O4.water(c, x - 30 + q * 16 + 4 * Math.sin(f * 7 + q), y + 6 - 56 * f, 5.5, -Math.PI / 2 + q, { a: Math.min(1, f * 4) * (1 - f) });
    }
  }
  function iconPres(c, x, y, t, lu) {
    /* 滴瓶懸在食物正上方，液滴垂直落下 */
    const bx = x, tip = y - 22;
    c.fillStyle = 'rgba(200,235,245,0.2)'; W5.rr(c, bx - 12, tip - 34, 24, 28, 6); c.fill();
    c.fillStyle = 'rgba(255,150,200,0.55)'; W5.rr(c, bx - 10, tip - 24, 20, 17, 4); c.fill();
    c.strokeStyle = 'rgba(225,245,255,0.85)'; c.lineWidth = 1.6; W5.rr(c, bx - 12, tip - 34, 24, 28, 6); c.stroke();
    c.fillStyle = 'rgba(200,235,245,0.4)';
    c.beginPath(); c.moveTo(bx - 4, tip - 6); c.lineTo(bx + 4, tip - 6); c.lineTo(bx + 1.5, tip); c.lineTo(bx - 1.5, tip); c.closePath(); c.fill();
    c.fillStyle = '#c0504a'; W5.rr(c, bx - 8, tip - 44, 16, 11, 4); c.fill();
    const f = frac(t * 1.1);
    const dy = lerp(tip + 4, y + 24, f * f);
    c.fillStyle = 'rgba(255,150,200,0.9)';
    c.beginPath(); c.moveTo(bx, dy - 7); c.quadraticCurveTo(bx + 4.5, dy, bx, dy + 3.5); c.quadraticCurveTo(bx - 4.5, dy, bx, dy - 7); c.fill();
    /* 食物＋停住的細菌 */
    c.fillStyle = '#e8c890'; W5.rr(c, x - 44, y + 28, 88, 14, 6); c.fill();
    c.strokeStyle = '#8a6a3a'; c.lineWidth = 1.4; W5.rr(c, x - 44, y + 28, 88, 14, 6); c.stroke();
    const st = clamp01((lu - 0.6) / 1.2);
    rod(c, x - 26, y + 18 + 2 * Math.sin(t * 6) * (1 - st), 18, 7, 0.1, 1, st * 0.8, false);
    rod(c, x + 28, y + 18 + 2 * Math.cos(t * 6) * (1 - st), 18, 7, -0.15, 1, st * 0.8, false);
    if (st > 0.3) withA(c, st, () => {
      c.strokeStyle = COL.coral; c.lineWidth = 2.6; c.lineCap = 'round';
      [[x - 26, y + 2], [x + 28, y + 2]].forEach(([px, py]) => {
        c.beginPath(); c.moveTo(px - 5, py - 5); c.lineTo(px + 5, py + 5); c.moveTo(px + 5, py - 5); c.lineTo(px - 5, py + 5); c.stroke();
      });
    });
  }
  function iconDesic(c, x, y, t, lu) {
    /* 乾燥劑小包＋周圍水分子被吸進去 */
    c.save(); c.translate(x, y + 6); c.rotate(-0.06);
    c.fillStyle = '#f6f3ea'; W5.rr(c, -30, -24, 60, 48, 6); c.fill();
    c.strokeStyle = 'rgba(11,26,21,0.5)'; c.lineWidth = 1.4; W5.rr(c, -30, -24, 60, 48, 6); c.stroke();
    c.strokeStyle = 'rgba(11,26,21,0.35)';
    for (let x2 = -26; x2 <= 26; x2 += 5) { c.beginPath(); c.moveTo(x2, -24); c.lineTo(x2, -19); c.moveTo(x2, 19); c.lineTo(x2, 24); c.stroke(); }
    for (let q = 0; q < 9; q++) {
      const fill = clamp01(lu / 3 - q * 0.05);
      W5.ball(c, -16 + (q % 3) * 16, -8 + Math.floor(q / 3) * 9, 4, mixHex('#8fd8ff', '#c4b5fd', fill));
    }
    c.restore();
    for (let q = 0; q < 5; q++) {
      const f = frac(t * 0.5 + q * 0.2), an = q / 5 * TAU + 0.4;
      const r = lerp(58, 18, ease(f));
      O4.water(c, x + Math.cos(an) * r, y + 6 + Math.sin(an) * r * 0.8, 5.5, an + Math.PI, { a: Math.min(1, f * 5) * (1 - seg(f, 0.8, 1)) });
    }
  }
  function iconCold(c, x, y, t, lu) {
    /* 溫度計液柱下降＋雪花＋細菌分裂很慢 */
    const lv = lerp(0.75, 0.2, ease(clamp01(lu / 2.5)));
    const tx = x - 44, top = y - 46, bot = y + 34;
    c.fillStyle = 'rgba(200,235,245,0.16)'; W5.rr(c, tx - 6, top, 12, bot - top, 6); c.fill();
    c.beginPath(); c.arc(tx, bot, 10, 0, TAU); c.fill();
    const ly = lerp(bot - 6, top + 6, lv);
    c.fillStyle = '#4dd2ff'; W5.rr(c, tx - 3, ly, 6, bot - ly, 3); c.fill();
    W5.ball(c, tx, bot, 7, '#4dd2ff');
    c.strokeStyle = 'rgba(225,245,255,0.8)'; c.lineWidth = 1.6; W5.rr(c, tx - 6, top, 12, bot - top, 6); c.stroke();
    snowflake(c, x + 34, y - 24, 16, t * 0.6, 1);
    /* 很慢的分裂：一個週期 4 秒 */
    const f = frac(t * 0.25);
    const sep = 9 * ease(seg(f, 0.5, 1));
    rod(c, x + 6 - sep, y + 22, 20, 8, 0, 1, 0, f > 0.3 && f < 0.5);
    if (sep > 0.5) rod(c, x + 6 + sep + 2, y + 22, 20, 8, 0, 1, 0, false);
    else rod(c, x + 6 + 0.01, y + 22, 1, 1, 0, 0);
  }

  /* ================================================================
     第 3 步：高溫與低溫殺菌
     ================================================================ */
  const BUG3 = Array.from({ length: 14 }, (_, i) => ({ an: hash(i * 3.7 + 1) * TAU, r: 0.2 + 0.62 * Math.sqrt(hash(i * 5.9 + 2)), cocc: i % 3 === 2, rot: hash(i * 8.3) * TAU, die: hash(i * 6.1 + 7) }));
  const SURV = [2, 7, 11];   /* 低溫殺菌後仍存活的少數（示意） */
  const TH = { top: 146, bot: 418 };
  const LV100 = 100 / 120, LVL = 62 / 120, LVH = 65 / 120;

  function sterPanel(c, s, o) {
    const t = s.t, u = s.u, px = o.px;
    const a = fin(s, 3, o.t0, 0.45);
    O4.panel(c, px, 86, 448, 384, { a, col: o.col });
    P(c, a, o.title, px + 224, 114, o.col, 22, 'center', false, 420);
    const lv = o.level(u, t);
    thermo(c, px + 50, TH.top, TH.bot, lv, a, o.mark, o.col, o.markA(u) * (0.75 + 0.25 * Math.sin(t * 4)));
    /* 燒杯＋熱板 */
    const bcx = px + 152, bbot = 400, bw = 112, bh = 112;
    const heat = o.heat(u);
    withA(c, a, () => {
      hotPlate(c, bcx, bbot + 2, 140, heat, t);
      O4.beaker(c, bcx, bbot, bw, bh, { level: 0.72, liq: 'rgba(244,241,230,0.82)', meniscus: 'rgba(255,255,255,0.9)', wob: o.boil(u) * 2.2, phase: t * 6 });
      const ly = beakerLiqY(bbot, bh, 0.72);
      const bo = o.boil(u);
      /* 沸騰氣泡（只有高溫）或微微熱對流 */
      c.save(); W5.rr(c, bcx - bw / 2 + 3, ly, bw - 6, bbot - ly - 3, 6); c.clip();
      for (let q = 0; q < 14; q++) {
        const f = frac(t * (0.8 + 0.5 * hash(q)) + hash(q * 3.1));
        const bx = bcx - 44 + 88 * hash(q * 7.7 + 1) + 3 * Math.sin(f * 8 + q);
        const by = lerp(bbot - 6, ly, f);
        const ba = q < 14 * bo ? 1 : (q < 4 ? 0.5 * heat : 0);
        if (ba > 0.02) {
          c.globalAlpha = ba; c.strokeStyle = 'rgba(150,170,175,0.9)'; c.lineWidth = 1.4;
          c.beginPath(); c.arc(bx, by, 2 + 3 * f, 0, TAU); c.stroke(); c.globalAlpha = 1;
        }
      }
      c.restore();
      /* 蒸氣 */
      const st = Math.max(bo, 0.35 * heat);
      for (let q = 0; q < 5; q++) {
        const f = frac(t * 0.45 + q * 0.2);
        const sx = bcx - 36 + q * 18 + 8 * Math.sin(f * 6 + q), sy = bbot - bh - 6 - 50 * f;
        c.fillStyle = 'rgba(235,245,250,' + (0.28 * st * Math.sin(f * Math.PI)).toFixed(3) + ')';
        c.beginPath(); c.arc(sx, sy, 6 + 8 * f, 0, TAU); c.fill();
      }
    });
    /* 放大鏡：細菌 */
    const lx = px + 334, lyy = 204, lr = 66;
    const lA = a * seg(u, o.t0 + 0.6, o.t0 + 1.1);
    O4.loupe(c, lx, lyy, lr, lA, (cc) => {
      cc.fillStyle = 'rgba(244,241,230,0.12)'; cc.fillRect(lx - lr, lyy - lr, lr * 2, lr * 2);
      BUG3.forEach((b, i) => {
        const td = o.dieT(i, b);
        const dk = td == null ? 0 : ease(seg(u, td, td + 0.6));
        const live = 1 - dk;
        const x = lx + Math.cos(b.an + 0.25 * Math.sin(t * 0.7 + i) * live) * b.r * lr, y = lyy + Math.sin(b.an + 0.25 * Math.sin(t * 0.7 + i) * live) * b.r * lr + 6 * dk;
        if (b.cocc) coccus(cc, x, y, 7, 1 - 0.45 * dk, dk);
        else rod(cc, x, y, 24, 9, b.rot + 0.4 * Math.sin(t * 1.3 + i) * live, 1 - 0.45 * dk, dk, false);
        if (td != null) spark(cc, x, y, seg(u, td, td + 0.5), COL.coral, 0.5);
      });
    }, { from: [bcx + 30, 330], rim: o.col, handleAng: 2.4 });
    /* 狀態文字 */
    T(c, a * seg(u, o.okT, o.okT + 0.4), o.status, lx, 292, o.col, 22, 'center', false, 224);
    /* 產品 */
    const pA = a * seg(u, o.t0 + 0.9, o.t0 + 1.3);
    o.products(c, px, pA, t, u);
    return { px, a, bcx };
  }

  function drawStep3(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 3, 0, 0.4), L('殺菌：用加熱把細菌殺死', 'Sterilizing: heat kills bacteria'), COL.coral);

    /* 左：高溫殺菌 */
    const hiLv = (uu, tt) => lerp(0.18, 0.9, ease(seg(uu, 0.8, 2.8))) + 0.006 * Math.sin(tt * 5);
    const L1 = sterPanel(c, s, {
      px: 24, t0: 0.2, col: COL.coral, title: L('高溫殺菌', 'High-temp sterilizing'),
      level: hiLv, mark: { lo: LV100, hi: LV100 }, markA: uu => seg(uu, 0.6, 1.0),
      heat: uu => ease(seg(uu, 0.6, 1.8)), boil: uu => ease(seg(uu, 2.3, 3.0)),
      dieT: (i, b) => 3.0 + b.die * 1.6, okT: 4.8,
      status: L('細菌被殺死', 'Bacteria killed'),
      products(c2, px, pA, tt) {
        brick(c2, px + 290, 408, 38, 46, '#4dd2ff', pA);
        can(c2, px + 380, 408, 44, 48, pA);
        T(c2, pA, L('保久乳、罐頭', 'UHT milk, cans'), px + 330, 440, COL.white, 22, 'center', false, 236);
      }
    });
    /* 100°C 線與數值 */
    const y100 = thermoY(TH.top, TH.bot, LV100);
    const a100 = L1.a * seg(u, 0.6, 1.0);
    withA(c, a100, () => {
      c.strokeStyle = 'rgba(255,128,64,0.75)'; c.lineWidth = 2; c.setLineDash([6, 5]); c.lineDashOffset = -t * 12;
      c.beginPath(); c.moveTo(24 + 66, y100); c.lineTo(24 + 92, y100); c.stroke(); c.setLineDash([]);
    });
    const pass = seg(u, 2.2, 2.6);
    if (pass > 0.02) withA(c, L1.a, () => W5.glow(c, 24 + 50, y100, 46, COL.coral, 0.5 * bump(u, 2.2, 2.4, 2.8, 3.6)));
    O4.P(c, L1.a * seg(u, 0.6, 1.0), L('100°C 以上', 'Above 100°C'), 24 + 152, 162, pass > 0.5 ? COL.coral : COL.white, 22, 'center', false, 170);
    T(c, L1.a * bump(u, 2.4, 2.7, 4.4, 4.8), L('沸騰！', 'Boiling!'), 24 + 152, 252, COL.coral, 22, 'center');

    /* 右：低溫殺菌 */
    const loLv = (uu, tt) => lerp(0.18, (LVL + LVH) / 2, ease(seg(uu, 3.6, 5.0))) + 0.008 * Math.sin(tt * 3) * seg(uu, 5.0, 5.4);
    const tk = ease(seg(u, 5.2, 8.2));
    const R1 = sterPanel(c, s, {
      px: 488, t0: 3.0, col: COL.teal, title: L('低溫殺菌', 'Low-temp sterilizing'),
      level: loLv, mark: { lo: LVL, hi: LVH }, markA: uu => seg(uu, 4.6, 5.0),
      heat: uu => 0.45 * ease(seg(uu, 3.4, 4.4)), boil: () => 0,
      dieT: (i, b) => SURV.indexOf(i) >= 0 ? null : 5.6 + b.die * 2.4, okT: 8.2,
      status: L('細菌大量減少', 'Most are killed'),
      products(c2, px, pA, tt, uu) {
        brick(c2, px + 290, 408, 38, 46, COL.green, pA);
        bottle(c2, px + 380, 408, 32, 52, 'rgba(255,170,60,0.75)', 0.85, pA);
        T(c2, pA, L('鮮奶、冷藏果汁', 'Fresh milk, cold juice'), px + 330, 440, COL.white, 22, 'center', false, 236);
      }
    });
    O4.P(c, R1.a * seg(u, 4.6, 5.0), L('62～65°C', '62–65°C'), 488 + 152, 162, COL.teal, 22, 'center', false, 150);
    timer(c, 488 + 152, 216, 30, tk, R1.a * seg(u, 4.9, 5.3), t);
    const mins = Math.round(30 * tk);
    T(c, R1.a * seg(u, 5.0, 5.4), tk > 0.995 ? L('約 30 分鐘', 'About 30 min') : L(mins + ' 分鐘', mins + ' min'), 488 + 152, 264, tk > 0.995 ? COL.teal : COL.white, 22, 'center', false, 140);
    O4.stamp(c, L('之後仍需冷藏', 'Keep it cold after'), 488 + 334, 334, COL.teal, seg(u, 8.6, 9.0), R1.a, 22, 200);
    const fr = R1.a * seg(u, 8.8, 9.2);
    snowflake(c, 488 + 226, 334, 12, t * 0.8, fr);
    snowflake(c, 488 + 436, 334, 11, -t * 0.7, fr);

    O4.caption(c, fin(s, 3, 9.3, 0.5), L('高溫殺菌 100°C 以上；低溫殺菌 62～65°C 約 30 分鐘，之後仍要冷藏', 'High-temp: above 100°C. Low-temp: 62–65°C for about 30 min, then keep it cold'), COL.yellow);
  }

  /* ================================================================
     第 4 步：鋁箔包隔絕光線＋四格總整理
     ================================================================ */
  const SUN4 = { x: 480, y: 150 };
  const BOT4 = { x: 270, y: 420, w: 96, h: 190 };
  const FP4 = { x: 690, y: 420, w: 110, h: 180 };
  const SPOIL = Array.from({ length: 9 }, (_, i) => ({ x: (hash(i * 4.4) - 0.5) * 70, y: 0.15 + 0.75 * hash(i * 2.7 + 3), s: 0.5 + 0.8 * hash(i * 6.6) }));

  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 4, 0, 0.4), L('鋁箔包：把光線擋在外面', 'Foil pack: keep light out'), COL.yellow);

    /* ── 場景：光照實驗 ── */
    const sceneA = fin(s, 4, 0.2, 0.45) * (1 - ease(seg(u, 5.0, 5.6)));
    const txtA = 1 - seg(u, 4.8, 5.2);
    if (sceneA > 0.02) {
      const spoil = ease(seg(u, 1.6, 4.6));
      withA(c, sceneA, () => {
        sun(c, SUN4.x, SUN4.y, 26, t, 1);
        /* 透明瓶 */
        bottle(c, BOT4.x, BOT4.y, BOT4.w, BOT4.h, 'rgba(244,241,230,0.9)', 0.86, 1, (ly) => {
          SPOIL.forEach((p, i) => {
            const k = clamp01(spoil * 1.5 - p.s * 0.5);
            if (k <= 0.01) return;
            const bx = BOT4.x + p.x, by = lerp(BOT4.y, ly, p.y);
            const gg = c.createRadialGradient(bx, by, 0, bx, by, 22 * k + 3);
            gg.addColorStop(0, 'rgba(214,190,90,0.7)'); gg.addColorStop(1, 'rgba(214,190,90,0)');
            c.fillStyle = gg; c.beginPath(); c.arc(bx, by, 22 * k + 3, 0, TAU); c.fill();
          });
        });
        foilPack(c, FP4.x, FP4.y, FP4.w, FP4.h, seg(u, 2.4, 3.2), 1, t);
        /* 光子 → 透明瓶：穿進去 */
        const toB = Math.atan2(BOT4.y - 90 - SUN4.y, BOT4.x - SUN4.x);
        for (let q = 0; q < 5; q++) {
          const st = 0.7 + q * 0.2;
          if (u < st) continue;
          const f = frac((u - st) / 1.4 + q * 0.2);
          const ox = (q - 2) * 16;
          const sx = SUN4.x - 34 + ox * 0.3, sy = SUN4.y + 20 + ox;
          const ex = BOT4.x + 10 + ox * 0.8, ey = BOT4.y - 70 + ox * 1.2;
          const hx = lerp(sx, ex, f), hy = lerp(sy, ey, f);
          const inA = f > 0.82 ? 1 - (f - 0.82) / 0.18 : 1;
          photon(c, hx, hy, toB, 46, seg(u, st, st + 0.2) * inA);
          if (f > 0.82) spark(c, ex, ey, (f - 0.82) / 0.18, COL.yellow, 0.5);
        }
        /* 光子 → 鋁箔包：被反射 */
        const toF = Math.atan2(FP4.y - 110 - SUN4.y, FP4.x - 40 - SUN4.x);
        for (let q = 0; q < 5; q++) {
          const st = 0.8 + q * 0.2;
          if (u < st) continue;
          const f = frac((u - st) / 1.6 + q * 0.2);
          const ox = (q - 2) * 16;
          const sx = SUN4.x + 34 + ox * 0.3, sy = SUN4.y + 20 + ox;
          const hx0 = FP4.x - FP4.w / 2, hy0 = FP4.y - 130 + ox * 1.3;
          const k1 = 0.6;
          if (f < k1) {
            const k = f / k1;
            photon(c, lerp(sx, hx0, k), lerp(sy, hy0, k), Math.atan2(hy0 - sy, hx0 - sx), 46, seg(u, st, st + 0.2));
          } else {
            const k = (f - k1) / (1 - k1);
            const ang = Math.atan2(hy0 - sy, hx0 - sx);
            const ra = Math.PI - ang;           /* 被側面反射回左上 */
            spark(c, hx0, hy0, Math.min(1, k * 2.5), '#ffffff', 0.55);
            photon(c, hx0 + Math.cos(ra) * 120 * k, hy0 + Math.sin(ra) * 120 * k - 0, ra, 40, 1 - k);
          }
        }
      });
      /* 標籤 */
      const la = sceneA * txtA;
      P(c, la * seg(u, 0.4, 0.8), L('光線', 'Light'), SUN4.x, SUN4.y + 62, COL.yellow, 22, 'center');
      T(c, la * seg(u, 0.6, 1.0), L('透明瓶', 'Clear bottle'), BOT4.x, 200, COL.white, 22, 'center', false, 200);
      T(c, la * seg(u, 0.7, 1.1), L('鋁箔包', 'Foil pack'), FP4.x, 200, COL.white, 22, 'center', false, 200);
      T(c, la * seg(u, 2.6, 3.0), L('← 鋁箔層', '← Foil layer'), FP4.x + FP4.w / 2 + 14, FP4.y - 150, FOIL, 22, 'left', false, 190);
      T(c, la * seg(u, 2.2, 2.6), L('光線照進去', 'Light gets in'), BOT4.x - 66, 300, COL.yellow, 22, 'right', false, 190);
      T(c, la * seg(u, 3.2, 3.6), L('光線被擋住', 'Light bounces off'), FP4.x + FP4.w / 2 + 14, 330, COL.green, 22, 'left', false, 200);
      O4.stamp(c, L('✕ 牛奶變質（示意）', '✕ Milk spoils (model)'), BOT4.x, 460, COL.coral, seg(u, 3.6, 4.1), la, 22, 300);
      O4.stamp(c, L('✔ 隔絕光線', '✔ Light blocked'), FP4.x, 460, COL.green, seg(u, 4.0, 4.5), la, 22, 300);
    }

    /* ── 四格總整理 ── */
    const cards = [
      { x: 30, y: 90, ta: 5.6, col: COL.coral, title: L('防止氧化', 'Stop oxidation'),
        lines: [L('真空包裝', 'Vacuum packing'), L('充氮氣（太空包）', 'Nitrogen-filled pack')], icon: cardIconOx },
      { x: 490, y: 90, ta: 6.1, col: COL.green, title: L('防止細菌滋生', 'Stop bacteria'),
        lines: [L('醃漬（滲透壓）、乾燥', 'Pickling (osmosis),'), L('防腐劑、乾燥劑', 'drying, preservatives,'), L('低溫冷凍', 'desiccants, cold storage')], icon: cardIconBact },
      { x: 30, y: 280, ta: 6.6, col: COL.teal, title: L('殺菌', 'Sterilizing'),
        lines: [L('高溫：100°C 以上', 'High: above 100°C'), L('低溫：62～65°C 約 30 分鐘', 'Low: 62–65°C, ~30 min')], icon: cardIconHeat },
      { x: 490, y: 280, ta: 7.1, col: COL.yellow, title: L('隔絕光線', 'Block light'),
        lines: [L('鋁箔包', 'Foil pack'), L('擋住光線', 'keeps light out')], icon: cardIconFoil }
    ];
    cards.forEach((cd, i) => {
      const k = seg(u, cd.ta, cd.ta + 0.45);
      if (k <= 0.02) return;
      const pop = back(k);
      const sweep = bump(frac((u - 8.0) / 2.0) * 4, i, i + 0.3, i + 0.7, i + 1);
      const hl = u > 8.0 ? sweep : 0;
      c.save();
      c.translate(cd.x + 220, cd.y + 89); c.scale(lerp(0.85, 1, pop), lerp(0.85, 1, pop)); c.translate(-(cd.x + 220), -(cd.y + 89));
      if (hl > 0.02) W5.glow(c, cd.x + 220, cd.y + 89, 230, cd.col, 0.16 * hl);
      O4.panel(c, cd.x, cd.y, 440, 178, { a: k, col: cd.col, lw: 2.2 + 1.5 * hl });
      withA(c, k, () => { c.save(); W5.rr(c, cd.x + 8, cd.y + 8, 124, 162, 12); c.clip(); cd.icon(c, cd.x + 70, cd.y + 92, t, u - cd.ta); c.restore(); });
      c.restore();
      const ta = seg(u, cd.ta + 0.2, cd.ta + 0.6);
      T(c, ta, cd.title, cd.x + 146, cd.y + 36, cd.col, 24, 'left', false, 230);
      O4.okBadge(c, cd.x + 408, cd.y + 34, 17, true, seg(u, cd.ta + 0.4, cd.ta + 0.8));
      spark(c, cd.x + 408, cd.y + 34, seg(u, cd.ta + 0.4, cd.ta + 0.9), cd.col);
      cd.lines.forEach((ln, j) => T(c, seg(u, cd.ta + 0.35 + j * 0.15, cd.ta + 0.75 + j * 0.15), ln, cd.x + 146, cd.y + 80 + j * 34, COL.white, 22, 'left', false, 284));
    });

    O4.caption(c, fin(s, 4, 9.2, 0.5), L('保存食物：擋住氧氣、擋住細菌（或先殺菌）、擋住光線', 'Keeping food: block oxygen, stop or kill bacteria, block light'), COL.yellow);
  }

  function cardIconOx(c, x, y, t) {
    bag(c, x + 8, y, 72, 104, 10, '150,230,190', () => {
      for (let q = 0; q < 6; q++) diat(c, x - 16 + 48 * tri(t * (0.21 + 0.13 * hash(q * 3.1)) + hash(q * 7.7)), y - 36 + 72 * tri(t * (0.17 + 0.12 * hash(q * 5.3)) + hash(q * 2.9 + 1)), 5.5, t * 2 + q, 'N', 1);
    }, 0);
    const ss = Math.abs(Math.sin(t * 2.4));
    diat(c, x - 33 - 8 - 8 * ss, y + 20, 5.5, t * 2.5, 'O', 1);
  }
  function cardIconBact(c, x, y, t, lu) {
    fish(c, x, y + 30, 0.9, -0.1, 1);
    for (let q = 0; q < 8; q++) {
      const gy = y + 4 - frac(hash(q * 3.3) + t * 0.15) * 70;
      saltGrain(c, x - 36 + 72 * hash(q * 7.7 + 1), gy, 5, q + t * 0.5);
    }
    const sh = 0.75 + 0.25 * Math.cos(t * 1.5);
    rod(c, x + 4, y - 30, 36 * sh, 13 * sh, 0.2, 1, 0.3 * (1 - sh) * 4, false);
  }
  function cardIconHeat(c, x, y, t) {
    const lv = 0.55 + 0.3 * (0.5 + 0.5 * Math.sin(t * 1.5));
    thermo(c, x - 24, y - 62, y + 50, lv, 1, null);
    brick(c, x + 26, y + 58, 38, 54, '#4dd2ff', 1);
    for (let q = 0; q < 3; q++) {
      const f = frac(t * 0.5 + q / 3);
      c.fillStyle = 'rgba(235,245,250,' + (0.4 * Math.sin(f * Math.PI)).toFixed(3) + ')';
      c.beginPath(); c.arc(x + 18 + q * 8, y - 22 - 40 * f, 5 + 5 * f, 0, TAU); c.fill();
    }
  }
  function cardIconFoil(c, x, y, t) {
    foilPack(c, x + 10, y + 64, 70, 116, 1, 1, t);
    const f = frac(t * 0.7);
    const hx0 = x - 25, hy0 = y - 10;
    if (f < 0.55) { const k = f / 0.55; photon(c, lerp(x - 60, hx0, k), lerp(y - 70, hy0, k), Math.atan2(60, 35), 30, 1); }
    else { const k = (f - 0.55) / 0.45; spark(c, hx0, hy0, Math.min(1, k * 2.5), '#ffffff', 0.4); photon(c, hx0 - 35 * k, hy0 + 30 * k, Math.atan2(30, -35), 26, 1 - k); }
  }

  W5.register('keep', {
    canvas: 'cvs-keep',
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
