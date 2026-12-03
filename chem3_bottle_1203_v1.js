/* ==================================================================
   chem3_bottle_1203_v1.js ｜ 不可逆與可逆：開著的瓶子 vs 蓋緊的瓶子（cvs-bottle，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。
   四步（steps [11,11,11,11]）：
     1 木材燃燒：回不去 — 鐵架網上的木塊點燃（火焰、煙）→ 焦黑 → 縮成灰燼；CO₂ 小分子（C＋2O）從火焰飄散到空氣中；
       右側面板「木材 → 灰燼 + CO₂」，一條珊瑚色虛線彎箭頭想從產物繞回木材，被紅色 ✗ 擋住；大字籤「不可逆：回不去」。
     2 開著的瓶子：水蒸氣跑光 — 開蓋寶特瓶剖面，水面的 H₂O 一顆顆離開液面、從瓶口飄走消散（沒有一顆回來）；
       快轉計數「經過天數 0 → 5」，水位從黃色虛線（第 0 天）明顯下降；右側「瓶內的水量」條變短；標籤「水蒸氣逸散，回不來」「水越來越少」。
     3 蓋緊的瓶子：蒸發＝凝結 — 瓶蓋落下蓋緊；放大鏡看水面：水分子離開液面（青、向上＝蒸發）與回到液面（珊瑚、向下＝凝結）
       交替不停發生；「蒸發 N 次」「凝結 N 次」兩個計數器一起往上跑（差 ≤1）；天數 0 → 5 但水位停在虛線上；字幕「蒸發和凝結同時進行」。
     4 兩個箭頭：⇌ 可逆 — 左右並排：左＝開著的瓶子＋單向箭頭（不可逆），右＝蓋緊的瓶子＋⇌（上青「蒸發」、下珊瑚「凝結」等長同時閃）；
       兩邊下方式子 H₂O(液) ⟶ H₂O(氣)／H₂O(液) ⇌ H₂O(氣)；結論字幕「只有在封閉條件下，正反應與逆反應才能同時進行」。
   【示意／簡化（黃區）】
     ① 水分子個數、大小、飛行速度皆為示意；瓶中與放大鏡內的分子數不代表真實數量。
     ② 「第 0 → 5 天」為時間快轉；開瓶水位由 85% 降到約 28% 只是示意比例（真實蒸發速率依溫度、瓶口大小而定）。
     ③ 木材燃燒產物只畫灰燼與 CO₂（省略水蒸氣等其他產物）；燃燒時間壓縮成約 5 秒。
     ④ 密閉瓶放大鏡內「每 0.68 秒蒸發一次、錯開半拍凝結一次」是為了讓兩個計數器一起跑的示意節奏；
        真實情況是剛蓋上時蒸發較快、之後才達到蒸發＝凝結（本動畫直接畫已平衡的狀態）。
     ⑤ 瓶蓋顏色、瓶子外形為示意；分子為平面示意。
   draw 為時間純函式（只看 s.n / s.u / s.t / s.k），粒子一律 W5.hash＋解析式；不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const BENCH = 470;

  /* ── 開口瓶：分子從液面離開、出瓶口後飄散（不回來） ── */
  function escaping(c, u, t, B, cx, w, levelAt, o) {
    const n = o.n || 34, t0 = o.t0 == null ? -1.5 : o.t0, per = o.per || 0.34, r = o.r || 9;
    for (let j = 0; j < n; j++) {
      const tj = t0 + j * per, age = u - tj;
      if (age < 0) continue;
      const sy = C3.bottleSurfY(B.botY, o.h, levelAt(Math.max(0, tj)));
      const sx = cx + (hash(j * 3.7 + o.seed) - 0.5) * w * 0.66;
      const mx = cx + (hash(j * 5.1 + o.seed) - 0.5) * (B.neckX1 - B.neckX0) * 0.5;
      const DA = (sy - B.mouthY + 12) / 150, DB = o.DB || 2.8;
      if (age > DA + DB) continue;
      let x, y, a = 1;
      if (age < DA) {
        const k = age / DA;
        x = lerp(sx, mx, ease(k)); y = lerp(sy - 4, B.mouthY - 12, k);
        a = clamp01(age / 0.25);
      } else {
        const k = (age - DA) / DB, ex = o.ex0 + hash(j * 7.9 + o.seed) * o.exW, ey = o.ey0 + hash(j * 9.3 + o.seed) * o.eyH;
        const m = 1 - k, qx = mx, qy = ey + 10;
        x = m * m * mx + 2 * m * k * qx + k * k * ex; y = m * m * (B.mouthY - 12) + 2 * m * k * qy + k * k * ey;
        a = 1 - ease(seg(k, 0.55, 1));
      }
      const jg = C3.jig(j + o.seed, t, 3);
      C3.h2o(c, x + jg.x, y + jg.y, r, -Math.PI / 2 + Math.sin(t * 2 + j) * 1.2, { a: a * (o.a == null ? 1 : o.a) });
    }
  }
  /* 瓶內液態水分子（被液面裁切，水位下降時上層分子淡出） */
  function liquidMols(c, t, B, cols, rows, r, seed, a) {
    const x0 = B.x0 + 20, dx = (B.x1 - B.x0 - 40) / (cols - 1);
    for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
      const id = seed + row * 17 + col;
      const jg = C3.jig(id, t, 3.5);
      const x = x0 + col * dx + (row % 2 ? dx * 0.5 : 0) * (col < cols - 1 ? 1 : 0) + jg.x, y = B.botY - 18 - row * 30 + jg.y;
      const al = clamp01((y - B.surfY - 8) / 14);
      if (al <= 0.02) continue;
      C3.h2o(c, x, y, r, t * 0.7 + id, { a: al * 0.8 * a });
    }
  }
  /* 密閉瓶頂部空間的水蒸氣分子（來回反彈） */
  function vaporMols(c, t, B, n, r, seed, a) {
    for (let i = 0; i < n; i++) {
      const inNeck = i % 3 === 2;
      const p = inNeck
        ? C3.bounce(seed + i, t, B.neckX0 + 12, B.mouthY + 14, B.neckX1 - 12, B.shoulderY, 55)
        : C3.bounce(seed + i, t, B.x0 + 16, B.shoulderY + 4, B.x1 - 16, B.surfY - 14, 70);
      C3.h2o(c, p.x, p.y, r, t * 1.3 + i, { a });
    }
  }

  /* ───────── 第 1 步：木材燃燒 ───────── */
  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, { bench: BENCH });
    C3.title(c, k, L('木材燃燒：木材 → 灰燼 + CO₂', 'Burning wood: wood → ash + CO₂'));
    const cx = 250, gy = 380;
    C3.withA(c, k, () => {
      C3.gauze(c, cx, gy, 200, BENCH);
      const b = seg(u, 1.0, 6.2), fs = ease(seg(u, 0.6, 1.6)) * (1 - ease(seg(u, 5.4, 6.6)));
      /* 灰燼堆 */
      const ash = ease(seg(b, 0.35, 1));
      if (ash > 0.01) {
        const aw = 150, ah = 20 * ash;
        c.fillStyle = '#959b98'; c.beginPath(); c.moveTo(cx - aw / 2, gy); c.quadraticCurveTo(cx - aw * 0.2, gy - ah * 1.6, cx, gy - ah); c.quadraticCurveTo(cx + aw * 0.25, gy - ah * 1.5, cx + aw / 2, gy); c.closePath(); c.fill();
        c.fillStyle = 'rgba(48,40,34,0.6)';
        for (let i = 0; i < 14; i++) { const px = cx - 60 + hash(i + 3) * 120, py = gy - 3 - hash(i + 9) * ah * 0.8; c.beginPath(); c.arc(px, py, 2.2, 0, TAU); c.fill(); }
        /* 餘燼：一閃一閃 */
        for (let i = 0; i < 6; i++) {
          const fl = 0.5 + 0.5 * Math.sin(t * (3 + hash(i) * 3) + i * 2), al = (1 - 0.6 * seg(u, 6.5, 11)) * fl * ash;
          W5.glow(c, cx - 50 + hash(i + 20) * 100, gy - 4 - hash(i + 30) * ah * 0.6, 9, '#ff8040', 0.8 * al);
        }
      }
      /* 木塊：變黑、縮小 */
      const wh = 46 * (1 - ease(seg(b, 0.15, 1))), ww = lerp(150, 120, b);
      if (wh > 1.5) {
        const wc = C3.mixHex('#a8743e', '#2a211c', seg(b, 0, 0.6));
        c.fillStyle = wc; W5.rr(c, cx - ww / 2, gy - wh - ash * 8, ww, wh, 5); c.fill();
        c.strokeStyle = C3.mixHex('#6b4423', '#14100d', seg(b, 0, 0.6)); c.lineWidth = 2; c.stroke();
        c.strokeStyle = 'rgba(60,36,18,' + (0.6 * (1 - b)) + ')'; c.lineWidth = 1.5;
        for (let i = 1; i < 4; i++) { const yy = gy - ash * 8 - wh * i / 4; c.beginPath(); c.moveTo(cx - ww / 2 + 8, yy); c.bezierCurveTo(cx - 20, yy - 4, cx + 20, yy + 4, cx + ww / 2 - 8, yy); c.stroke(); }
      }
      /* 火焰與煙 */
      const topY = gy - wh - ash * 8;
      C3.smoke(c, cx, topY - 60, t, { a: 0.25 + 0.75 * fs, n: 10, h: 150, spread: 40, r: 10 });
      for (let i = 0; i < 4; i++) C3.flame(c, cx - 48 + i * 32, topY + 4, (78 + 18 * hash(i)) * fs, t, { seed: i * 1.7, w: 26 });
      /* CO₂ 分子飄到空氣中 */
      for (let i = 0; i < 14; i++) {
        const tb = 1.3 + i * 0.36, age = u - tb; if (age < 0) continue;
        const sx = cx - 40 + hash(i + 70) * 80, sy = topY - 70;
        const left = i % 3 === 0;
        const tx = left ? 60 + hash(i + 80) * 130 : 400 + hash(i + 80) * 510, ty = 100 + hash(i + 90) * 120;
        const kk = ease(seg(age, 0, 3.2)), m = 1 - kk;
        const x = m * m * sx + 2 * m * kk * sx + kk * kk * tx, y = m * m * sy + 2 * m * kk * ty + kk * kk * ty;
        const jg = C3.jig(i + 300, t, 6 + 4 * kk);
        C3.co2(c, x + jg.x, y + jg.y, 9, t * 0.6 + i, { a: clamp01(age / 0.4) });
      }
    });
    /* 木材／灰燼小標 */
    const b2 = seg(u, 1.0, 6.2);
    T(c, k * (1 - ease(seg(b2, 0.6, 0.72))), L('木材', 'Wood'), 132, 358, '#e0b07a', 22, 'right');
    T(c, k * ease(seg(b2, 0.76, 0.9)), L('灰燼', 'Ash'), 132, 358, '#cfd6d3', 22, 'right');
    /* 右側面板：木材 → 灰燼 + CO₂，逆向被擋 */
    const pa = ease(seg(u, 6.3, 7.0));
    if (pa > 0.01) {
      C3.panel(c, 520, 255, 410, 205, { a: pa });
      C3.withA(c, pa, () => {
        c.fillStyle = '#a8743e'; W5.rr(c, 550, 297, 70, 30, 4); c.fill(); c.strokeStyle = '#6b4423'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#959b98'; c.beginPath(); c.moveTo(728, 328); c.quadraticCurveTo(765, 292, 802, 328); c.closePath(); c.fill();
        C3.co2(c, 878, 312, 9, 0, {});
        C3.oneArrow(c, 634, 312, 708, 312, COL.fwd, { lw: 6 });
      });
      T(c, pa, L('燃燒', 'burn'), 671, 282, COL.fwd, 22);
      T(c, pa, '+', 838, 312, COL.white, 26);
      T(c, pa, L('木材', 'Wood'), 585, 356, '#e0b07a', 22);
      T(c, pa, L('灰燼', 'Ash'), 765, 356, '#cfd6d3', 22);
      T(c, pa, 'CO₂', 878, 356, COL.white, 22, 'center', true);
      const ka = seg(u, 7.0, 8.3);
      C3.curveArrow(c, 878, 384, 730, 476, 590, 384, COL.rev, { k: ka, dash: [10, 7], lw: 5 });
      const xs = seg(u, 8.3, 8.8);
      C3.cross(c, 732, 428, 24 * (1 + 0.06 * Math.sin(t * 5) * seg(u, 8.8, 9.2)), xs);
    }
    C3.stamp(c, L('不可逆：回不去', 'Irreversible: no way back'), 480, 503, COL.coral, seg(u, 8.8, 9.3), 1, 30, 600);
  }

  /* ───────── 第 2 步：開著的瓶子 ───────── */
  function step2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, { bench: BENCH });
    C3.title(c, k, L('開著的瓶子：水蒸氣跑掉了', 'Open bottle: the vapor escapes'));
    const cx = 250, w = 190, h = 330, MARK = 0.85;
    const fd = seg(u, 1.0, 9.8);
    const levelAt = uu => lerp(MARK, 0.28, seg(uu, 1.0, 9.8));
    const lv = levelAt(u);
    let B;
    C3.withA(c, k, () => {
      B = C3.bottle(c, cx, BENCH, w, h, { level: lv, t, ticks: true, mark: MARK });
      c.save(); C3.bottlePath(c, cx, BENCH, w, h); c.closePath(); c.clip();
      liquidMols(c, t, B, 5, 8, 7, 40, 1);
      c.restore();
      escaping(c, u, t, B, cx, w, levelAt, { h, seed: 3, ex0: 320, exW: 240, ey0: 80, eyH: 120 });
      /* 水位下降的箭頭 */
      const markY = C3.bottleSurfY(BENCH, h, MARK);
      if (B.surfY - markY > 34) C3.oneArrow(c, 378, markY + 4, 378, B.surfY - 4, COL.coral, { lw: 6, a: 0.75 + 0.25 * Math.sin(t * 4) });
    });
    const markY = C3.bottleSurfY(BENCH, h, MARK);
    T(c, k, L('第 0 天', 'Day 0'), 142, markY, COL.yellow, 22, 'right');
    /* 右側：天數、標籤、水量條 */
    const day = Math.min(5, Math.floor(fd * 5 + 1e-6)), fr = fd * 5 - day;
    C3.counter(c, 600, 128, 320, L('經過天數 ▶▶', 'Days ▶▶'), day, COL.yellow,
      { a: k, unit: L('天', 'd'), flash: day > 0 && day < 5 ? 1 - clamp01(fr * 4) : (day === 5 ? 1 - clamp01((u - 9.8) * 3) : 0) });
    P(c, k * ease(seg(u, 1.6, 2.2)), L('水蒸氣逸散，回不來', 'Vapor escapes, never returns'), 760, 208, COL.teal, 22, 'center', false, 370);
    T(c, k * ease(seg(u, 2.6, 3.2)), L('沒有分子飛回瓶裡', 'No molecule flies back in'), 760, 258, COL.dim, 22, 'center', false, 330);
    C3.meterBar(c, 610, 330, 300, 24, lv, COL.water, { a: k, label: L('瓶內的水量', 'Water in bottle'), ghost: MARK });
    P(c, k * ease(seg(u, 4.0, 4.6)), L('水越來越少', 'Less and less water'), 760, 410, COL.coral, 24, 'center', false, 330);
  }

  /* ───────── 第 3 步：蓋緊的瓶子 ───────── */
  const PER = 0.68;
  const EV = []; const CN = [];
  for (let i = 0; i < 14; i++) { EV.push(1.4 + i * PER + (hash(i * 3.1 + 5) - 0.5) * 0.16); CN.push(1.4 + PER / 2 + i * PER + (hash(i * 4.7 + 9) - 0.5) * 0.16); }
  function step3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, { bench: BENCH });
    C3.title(c, k, L('蓋緊的瓶子：蒸發＝凝結', 'Capped bottle: evaporation = condensation'));
    const cx = 190, w = 170, h = 330, LV = 0.6;
    const cap = ease(seg(u, 0.2, 1.4));
    let B;
    C3.withA(c, k, () => {
      B = C3.bottle(c, cx, BENCH, w, h, { level: LV, t, ticks: true, mark: LV, cap: Math.max(cap, 0.001) });
      c.save(); C3.bottlePath(c, cx, BENCH, w, h); c.closePath(); c.clip();
      liquidMols(c, t, B, 5, 5, 7, 90, 1);
      vaporMols(c, t, B, 5, 7, 120, 0.9);
      c.restore();
    });
    /* 放大鏡 */
    const lk = k * ease(seg(u, 0.8, 1.5));
    const LX = 500, LY = 280, LR = 145, SY = LY + 40;
    C3.loupe(c, LX, LY, LR, lk, cc => {
      cc.fillStyle = 'rgba(77,210,255,0.06)'; cc.fillRect(LX - LR, LY - LR, LR * 2, SY - LY + LR);
      cc.fillStyle = W5.rgba(COL.water, 0.32);
      cc.beginPath(); cc.moveTo(LX - LR, SY);
      for (let x = LX - LR; x <= LX + LR; x += 6) cc.lineTo(x, SY + Math.sin(x * 0.05 + t * 3) * 2.5);
      cc.lineTo(LX + LR, LY + LR); cc.lineTo(LX - LR, LY + LR); cc.closePath(); cc.fill();
      cc.strokeStyle = 'rgba(225,246,255,0.7)'; cc.lineWidth = 2;
      cc.beginPath(); for (let x = LX - LR; x <= LX + LR; x += 6) { const y = SY + Math.sin(x * 0.05 + t * 3) * 2.5; x === LX - LR ? cc.moveTo(x, y) : cc.lineTo(x, y); } cc.stroke();
      /* 液態水分子 */
      for (let row = 0; row < 3; row++) for (let col = 0; col < 8; col++) {
        const id = 500 + row * 11 + col, jg = C3.jig(id, t, 4);
        C3.h2o(cc, LX - 130 + col * 37 + (row % 2) * 18 + jg.x, SY + 24 + row * 30 + jg.y, 11, t + id, { a: 0.75 });
      }
      /* 背景水蒸氣 */
      for (let i = 0; i < 3; i++) { const p = C3.bounce(700 + i, t, LX - 115, LY - 120, LX + 115, SY - 30, 65); C3.h2o(cc, p.x, p.y, 11, t * 1.4 + i, { a: 0.7 }); }
      const top = LY - LR + 18;
      /* 蒸發：離開液面向上（青） */
      EV.forEach((e, i) => {
        const a = u - e; if (a < -0.5 || a > 1.3) return;
        const x = LX - 100 + hash(i * 7 + 1) * 200 + Math.sin(t * 3 + i) * 4;
        const y = a < 0 ? lerp(SY + 26, SY, (a + 0.5) / 0.5) : lerp(SY, top, a / 1.3);
        const al = 1 - ease(seg(a, 1.0, 1.3));
        C3.h2o(cc, x, y, 12, -Math.PI / 2 + Math.sin(t * 2 + i), { a: al, glow: COL.fwd, glowR: 2.6 });
        if (a > -0.2 && a < 0.9) C3.oneArrow(cc, x + 26, y + 14, x + 26, y - 18, COL.fwd, { lw: 4, a: al });
        if (Math.abs(a) < 0.3) { cc.strokeStyle = W5.rgba(COL.fwd, 0.7 * (1 - Math.abs(a) / 0.3)); cc.lineWidth = 2; cc.beginPath(); cc.ellipse(x, SY, 14 + (a + 0.3) * 40, 4 + (a + 0.3) * 6, 0, 0, TAU); cc.stroke(); }
      });
      /* 凝結：回到液面向下（珊瑚） */
      CN.forEach((e, i) => {
        const a = u - e; if (a < -1.3 || a > 0.5) return;
        const x = LX - 100 + hash(i * 5 + 40) * 200 + Math.sin(t * 3 + i) * 4;
        const y = a < 0 ? lerp(SY, top, -a / 1.3) : lerp(SY, SY + 26, a / 0.5);
        const al = ease(seg(a, -1.3, -1.0)) * (1 - 0.25 * seg(a, 0, 0.5));
        C3.h2o(cc, x, y, 12, Math.PI / 2 + Math.sin(t * 2 + i), { a: al, glow: COL.rev, glowR: 2.6 });
        if (a > -1.1 && a < 0) C3.oneArrow(cc, x - 26, y - 18, x - 26, y + 14, COL.rev, { lw: 4, a: al });
        if (Math.abs(a) < 0.3) { cc.strokeStyle = W5.rgba(COL.rev, 0.7 * (1 - Math.abs(a) / 0.3)); cc.lineWidth = 2; cc.beginPath(); cc.ellipse(x, SY, 14 + (a + 0.3) * 40, 4 + (a + 0.3) * 6, 0, 0, TAU); cc.stroke(); }
      });
    }, { from: [B ? B.x1 - 40 : 235, B ? B.surfY : 329] });
    /* 計數器 */
    const ne = C3.countUntil(EV, u), nc = C3.countUntil(CN, u);
    const fe = 1 - clamp01(C3.sinceLast(EV, u) / 0.45), fc = 1 - clamp01(C3.sinceLast(CN, u) / 0.45);
    C3.counter(c, 690, 160, 210, L('蒸發 ↑', 'Evaporate ↑'), ne, COL.fwd, { a: k, unit: L('次', ''), flash: fe });
    C3.counter(c, 690, 250, 210, L('凝結 ↓', 'Condense ↓'), nc, COL.rev, { a: k, unit: L('次', ''), flash: fc });
    T(c, k * (0.75 + 0.25 * Math.sin(t * 4)), '＝', 928, 205, COL.eq, 34);
    const fd = seg(u, 1.0, 9.8), day = Math.min(5, Math.floor(fd * 5 + 1e-6));
    C3.counter(c, 690, 340, 230, L('經過天數', 'Days passed'), day, COL.yellow, { a: k, unit: L('天', 'd'), flash: day > 0 ? 1 - clamp01((fd * 5 - day) * 4) : 0 });
    P(c, k * ease(seg(u, 3.0, 3.6)), L('水位不變', 'Level unchanged'), 805, 410, COL.yellow, 22, 'center', false, 240);
    C3.caption(c, k * ease(seg(u, 2.0, 2.6)), L('蒸發和凝結同時進行，不是停止', 'Evaporation and condensation go on together — nothing stops'), COL.yellow);
  }

  /* ───────── 第 4 步：兩個箭頭 ───────── */
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    const BY = 410, w = 130, h = 250;
    /* 分隔線 */
    C3.withA(c, k * 0.6, () => { c.save(); c.setLineDash([8, 8]); c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(480, 80); c.lineTo(480, 470); c.stroke(); c.restore(); });
    P(c, k, L('開著的瓶子', 'Open bottle'), 240, 62, COL.white, 24);
    P(c, k, L('蓋緊的瓶子', 'Capped bottle'), 720, 62, COL.white, 24);
    /* 左：開瓶 */
    const lvAt = uu => lerp(0.7, 0.42, seg(uu, 0.3, 10.8));
    C3.withA(c, k, () => {
      const B = C3.bottle(c, 140, BY, w, h, { level: lvAt(u), t, ticks: false });
      c.save(); C3.bottlePath(c, 140, BY, w, h); c.closePath(); c.clip(); liquidMols(c, t, B, 4, 6, 6, 140, 1); c.restore();
      escaping(c, u, t, B, 140, w, lvAt, { h, seed: 9, r: 8, per: 0.4, t0: -1.8, ex0: 180, exW: 120, ey0: 100, eyH: 40, DB: 2.4 });
    });
    const ka = ease(seg(u, 1.0, 2.0));
    const pl = 0.5 + 0.5 * Math.sin(t * TAU / 1.2);
    C3.oneArrow(c, 262, 290, 440, 290, COL.fwd, { k: ka, lw: 8, a: k, glow: pl });
    T(c, k * ka, L('蒸發', 'evaporate'), 351, 252, COL.fwd, 22);
    P(c, k * ease(seg(u, 2.0, 2.6)), L('不可逆', 'Irreversible'), 351, 370, COL.coral, 24);
    /* 右：密閉瓶 */
    C3.withA(c, k, () => {
      const B = C3.bottle(c, 600, BY, w, h, { level: 0.6, t, ticks: false, cap: 1 });
      c.save(); C3.bottlePath(c, 600, BY, w, h); c.closePath(); c.clip();
      liquidMols(c, t, B, 4, 4, 6, 160, 1); vaporMols(c, t, B, 5, 6, 180, 0.9);
      c.restore();
    });
    C3.eqArrows(c, 810, 290, 170, { a: k * ka, lw: 7, gap: 13, pulse: pl, fw: ka, rv: ka });
    T(c, k * ka, L('蒸發', 'evaporate'), 810, 252, COL.fwd, 22);
    T(c, k * ka, L('凝結', 'condense'), 810, 330, COL.rev, 22);
    P(c, k * ease(seg(u, 2.0, 2.6)), L('可逆 ⇌', 'Reversible ⇌'), 810, 378, COL.eq, 24);
    /* 式子 */
    const fa = k * ease(seg(u, 3.0, 3.6));
    T(c, fa, L('H₂O(液) ⟶ H₂O(氣)', 'H₂O(l) ⟶ H₂O(g)'), 240, 448, COL.white, 26, 'center', false, 440);
    T(c, fa, L('H₂O(液) ⇌ H₂O(氣)', 'H₂O(l) ⇌ H₂O(g)'), 720, 448, COL.white, 26, 'center', false, 440);
    C3.caption(c, k * ease(seg(u, 4.5, 5.1)), L('只有在封閉條件下，正反應與逆反應才能同時進行', 'Only in a closed system can the forward and reverse reactions run at the same time'), COL.yellow);
  }

  W5.register('bottle', {
    canvas: 'cvs-bottle',
    steps: [11, 11, 11, 11],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
