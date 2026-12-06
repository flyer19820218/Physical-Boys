/* ==================================================================
   chem1_temp_1205_v1.js ｜ 溫度：每升 10°C，速率約加倍（cvs-temp，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。本檔不改共用庫，器材畫法寫在檔內。
   畫風與同課 chem1_measure／speed／effective／lowhigh／nature／surface 一致：深色黑板底、說明卡、讀數牌、蓋章結論。
   螢光棒、水色、曲線色與本課動手做「螢光棒與溫度」（chem1_lab_gl）一致：
     冰水 #9fd8ff／室溫 #b8e6ff／熱水 #ffd2b0；曲線 0°C #8fe9ff、25°C #b7ffb0、60°C #ffb070；螢光 #7dff8a。
   版面（第 1、2 步固定，不跳位）：
     左（x 40～520）＝實驗桌上三個燒杯（冰水 0°C／室溫 25°C／熱水 60°C），各插一支溫度計、斜靠一支螢光棒；
       冰水有浮冰與杯外水珠，熱水冒蒸氣。螢光棒＝半透明塑膠外管＋內部玻璃小管＋螢光液＋頂端掛環蓋；
       發光時棒子有光暈、杯中的水被照亮、桌面有綠色光斑（都隨亮度變化）。杯下寫溫度並有亮度量條。
     右（x 560～940）＝說明卡：第 1 步先是「放大：螢光棒裡面」（標出塑膠外管／玻璃小管／螢光液，折彎→小管破裂→混合發光），
       再換成「起始亮度」讀數牌；第 2 步換成亮度－時間圖。
   四步（steps [10,10,10,10]）：
     1 三支螢光棒入水 — 三支一樣的螢光棒先泡在三杯水裡（與水同溫）；右側放大圖說明構造；u＝2.4 起三支同時折彎（預備），
       u＝3.0 玻璃小管破裂（閃光、碎片），螢光由折點向兩端擴散：熱水的最亮、冰水的最暗；
       右側換成「起始亮度（室溫＝1）」讀數牌 0.35／1／3.2，蓋章「越熱，一開始越亮」。
     2 最亮的先暗 — 時間快轉 0→12 小時（u 1.0～8.5）：亮度 B(h)＝k·e^(−k·h/4)（k：0.35／1／3.2），
       三支棒子的亮度、光暈、杯水被照亮的程度與右圖三條曲線同步；熱水曲線先後超越處閃光；
       熱水棒約 4 小時就暗（標「先暗了」），12 小時時冰水棒還亮著（標「還亮著」）；蓋章「最亮的最早暗」。
     3 每升 10°C 約 ×2 — 20→60°C 五根長條 ×1、×2、×4、×8、×16：每一根都是「前一根的複製品疊兩份」
       （虛線複製品滑過來→第二份落下疊上、閃光），溫度標籤之間寫「×2」；最後畫出通過長條頂端的指數曲線（虛線）。
       右卡逐列寫出 +10°C ×2、+20°C 2×2＝×4、+30°C ×8、+40°C ×16，蓋章「每升 10°C，約 ×2」。
     4 為什麼：能量夠的多了 — 20°C 與 30°C 兩盒同樣的 18 顆分子（30°C 每顆速度 ×1.017）；盒下是「每顆分子的能量」長條
       （由大到小排）與門檻虛線：20°C 只有 3 根超過門檻；升溫後每根只長高約 3%，卡在門檻下的 3 根先後跨過去（閃光），
       盒中對應的分子亮起黃圈，計數 3→6；中欄寫「分子只快了約 2%」「能量夠的分子 3 → 6」，蓋章「能越過門檻的多了一倍」。
   【示意／簡化（黃區）】
     ① 第 1、2 步沿用原「螢光棒動手做」的模型與常數：B(h)＝k·e^(−k·h/4)，k＝0.35：1：3.2 對應 0、25、60°C，
       時間 0～12 小時（畫面約 1 秒＝1.6 小時）；不是螢光棒的實測曲線，其升溫倍率也不是每 10°C 剛好 ×2。
     ② 「先泡水再一起折亮」（讓棒內與水同溫）是示意流程；棒子在水中折彎、玻璃碎片、螢光由折點擴散約 0.8 秒、
       杯水被照亮與桌面光斑、浮冰、杯外水珠、蒸氣都是示意畫法。
     ③ 螢光棒構造只標「塑膠外管／玻璃小管／螢光液」，不寫內部化學物質；溫度計刻度與液柱高度只是示意。
     ④ 第 3 步「每升 10°C ×2」是室溫附近的經驗規則，長條以 20°C 為 ×1 作示意，不是螢光棒的實測；指數曲線只是連過長條頂端。
     ⑤ 第 4 步 18 顆分子、高能 3→6 顆、「速度快約 2%」（√(303/293)≈1.017）、每顆能量 ×1.034 都是示意；
       能量長條刻意讓 3 根卡在門檻下方，好讓「多一點點就跨過去」看得見（真實是整個分布的高能尾巴變大）。
     ⑥ 不畫手（折彎由棒子自己彎）；draw 為時間純函式（只看 s.n／s.u／s.t／s.k，隨機性一律 W5.hash）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const GLOW = '#7dff8a', C_OK = '#4ade80', DIM = '#cfdad5';
  const bump = k => (k <= 0 || k >= 1) ? 0 : Math.sin(Math.PI * k);

  /* 三杯水：與動手做 chem1_lab_gl 同色 */
  const KS = [
    { T: 0, k: 0.35, zh: '冰水 0°C', en: 'Ice 0°C', w: '#9fd8ff', col: '#8fe9ff', th: 0.18 },
    { T: 25, k: 1, zh: '室溫 25°C', en: 'Room 25°C', w: '#b8e6ff', col: '#b7ffb0', th: 0.42 },
    { T: 60, k: 3.2, zh: '熱水 60°C', en: 'Hot 60°C', w: '#ffd2b0', col: '#ffb070', th: 0.76 }
  ];
  const glB = (k, h) => k * Math.exp(-k * h / 4);
  const gaOf = B => Math.min(1, Math.pow(Math.max(0, B) / 2, 0.6));     /* 亮度 → 光暈強度 0..1（與動手做相同） */

  /* ══════════════ 幾何 ══════════════ */
  const BENCH = 400;
  const BX = [112, 282, 452], BW = 128, TOP = 222, BOT = 400, SURF = 262, RY = 8;
  const SL = 236, SW = 18;                                             /* 螢光棒長、寬 */
  const PX0 = 560, PY0 = 84, PW = 380, PH = 390;                       /* 右側卡片 */
  const TCRACK = 3.0;                                                  /* 第 1 步折斷時刻 */
  const G = C3.graph(614, 196, 900, 410, 12, 3.3);

  function clipTop(c) { c.beginPath(); c.rect(0, 32, 960, 508); c.clip(); }
  function ell(c, cx, cy, rx, ry, a0, a1, ccw) { c.ellipse(cx, cy, rx, ry, 0, a0 == null ? 0 : a0, a1 == null ? TAU : a1, !!ccw); }

  /* 螢光棒在燒杯裡的擺法：底端在杯底偏中，斜靠左杯口 */
  function stickPose(i) {
    const cx = BX[i], bx = cx - 4, by = BOT - 10, rx = cx - BW / 2 + 3, ry = TOP;
    const dx = rx - bx, dy = ry - by, len = Math.hypot(dx, dy);
    return { bx, by, ux: dx / len, uy: dy / len, ang: Math.atan2(dx, -dy) };
  }

  /* ══════════════ 螢光棒 ══════════════ */
  /* 局部座標：底端在 (0,0)、沿 −y 長 Ls；o: {lit 0..1, spread 0..1（螢光由 fc 處向兩端擴散）, fc, broken, a} */
  function vialPiece(c, vw, ya, yb, jagTop, jagBot, dx, rot) {
    c.save(); c.translate(dx, (ya + yb) / 2); c.rotate(rot); c.translate(0, -(ya + yb) / 2);
    c.beginPath();
    c.moveTo(-vw, yb);
    if (jagBot) { c.lineTo(-vw * 0.3, yb + 2.5); c.lineTo(vw * 0.35, yb - 2); c.lineTo(vw, yb + 1.5); }
    else { c.quadraticCurveTo(-vw, yb + vw, 0, yb + vw); c.quadraticCurveTo(vw, yb + vw, vw, yb); }
    c.lineTo(vw, ya);
    if (jagTop) { c.lineTo(vw * 0.4, ya + 2.5); c.lineTo(-vw * 0.25, ya - 2); c.lineTo(-vw, ya + 1.5); }
    else { c.quadraticCurveTo(vw, ya - vw, 0, ya - vw); c.quadraticCurveTo(-vw, ya - vw, -vw, ya); }
    c.closePath();
    c.fillStyle = 'rgba(255,255,255,0.13)'; c.fill();
    c.strokeStyle = 'rgba(240,252,255,0.85)'; c.lineWidth = Math.max(1.1, vw * 0.22); c.stroke();
    c.restore();
  }
  function stickBody(c, Ls, wd, o) {
    const lit = clamp01(o.lit || 0), sp = clamp01(o.spread || 0), fc = o.fc == null ? 0.5 : o.fc;
    const capH = Math.max(14, wd * 0.8), top = -Ls, vw = wd * 0.26;
    /* 外管裡的液體（未發光：淡黃綠半透明） */
    c.save();
    W5.rr(c, -wd / 2, top + capH - 2, wd, Ls - capH + 2, wd / 2);
    c.fillStyle = 'rgba(206,236,168,0.36)'; c.fill();
    c.clip();
    if (sp > 0.01) {
      const yc = -Ls * fc, ext = sp * Ls, a = 0.45 + 0.55 * lit;
      const col = 'rgba(' + Math.round(lerp(176, 150, lit)) + ',' + Math.round(lerp(222, 255, lit)) + ',' + Math.round(lerp(160, 140, lit)) + ',' + a.toFixed(3) + ')';
      const g = c.createLinearGradient(0, yc - ext, 0, yc + ext);
      const e = Math.min(0.2, 14 / Math.max(1, 2 * ext));
      g.addColorStop(0, 'rgba(150,255,140,0)'); g.addColorStop(e, col); g.addColorStop(1 - e, col); g.addColorStop(1, 'rgba(150,255,140,0)');
      c.fillStyle = g; c.fillRect(-wd, yc - ext, wd * 2, ext * 2);
      if (lit > 0.02) {
        c.fillStyle = 'rgba(240,255,232,' + (0.78 * lit).toFixed(3) + ')';
        c.fillRect(-wd * 0.2, Math.max(top, yc - ext + 6), wd * 0.4, Math.min(Ls, ext * 2 - 12));
      }
    }
    c.restore();
    /* 內部玻璃小管 */
    const vy0 = top + capH + 8, vy1 = -wd * 0.55;
    if (!o.broken) vialPiece(c, vw, vy0, vy1, false, false, 0, 0);
    else {
      const br = [0.3, 0.52, 0.74].map(f => lerp(vy1, vy0, f)), cuts = [vy1, ...br, vy0];
      for (let q = 0; q < 4; q++) {
        const ya = cuts[q + 1], yb = cuts[q];
        vialPiece(c, vw, ya + 1.5, yb - 1.5, q < 3, q > 0, (hash(q * 3.7 + 1) - 0.5) * wd * 0.12, (hash(q * 5.1 + 2) - 0.5) * 0.07);
      }
      c.fillStyle = 'rgba(240,252,255,0.8)';
      br.forEach((y, q) => {
        for (let m = 0; m < 2; m++) {
          const sx = (hash(q * 7 + m) - 0.5) * wd * 0.6, sy = y + (hash(q * 11 + m) - 0.5) * wd * 0.6, r = Math.max(1.2, wd * 0.07);
          c.beginPath(); c.moveTo(sx, sy - r); c.lineTo(sx + r, sy + r * 0.6); c.lineTo(sx - r * 0.8, sy + r * 0.4); c.closePath(); c.fill();
        }
      });
    }
    /* 外管輪廓與高光 */
    W5.rr(c, -wd / 2, top + capH - 2, wd, Ls - capH + 2, wd / 2);
    c.strokeStyle = 'rgba(235,255,225,' + (0.55 + 0.3 * lit).toFixed(3) + ')'; c.lineWidth = Math.max(1.4, wd * 0.08); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.32)'; W5.rr(c, -wd / 2 + wd * 0.14, top + capH + 6, Math.max(2, wd * 0.14), Ls - capH - 18, wd * 0.07); c.fill();
    /* 頂端掛環蓋 */
    c.fillStyle = '#3f8a57'; W5.rr(c, -wd / 2 - 2, top, wd + 4, capH, Math.min(5, wd * 0.25)); c.fill();
    c.strokeStyle = 'rgba(200,255,210,0.55)'; c.lineWidth = 1.3; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(-wd / 2 + 1, top + 3, wd + 2, 2);
    c.strokeStyle = '#3f8a57'; c.lineWidth = Math.max(2.5, wd * 0.14);
    c.beginPath(); c.arc(0, top - wd * 0.3, wd * 0.3, 0, TAU); c.stroke();
  }
  /* 光暈（加色混合），沿棒長畫一串 */
  function stickGlow(c, Ls, lit, a) {
    if (lit <= 0.01 || a <= 0.02) return;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= Math.min(1, a);
    for (let q = 0; q < 4; q++) W5.glow(c, 0, -Ls * (0.15 + q * 0.24), 38 + 62 * lit, GLOW, 0.26 * lit);
    c.restore();
  }
  /* 折彎：以 fc 處為支點，上半段轉 bend */
  function stickBent(c, Ls, wd, o, bend) {
    const py = -Ls * (o.fc == null ? 0.5 : o.fc);
    if (Math.abs(bend) < 0.003) { stickBody(c, Ls, wd, o); return; }
    c.save(); c.beginPath(); c.rect(-400, py, 800, 400); c.clip(); stickBody(c, Ls, wd, o); c.restore();
    c.save(); c.translate(0, py); c.rotate(bend); c.translate(0, -py);
    c.beginPath(); c.rect(-400, -Ls - 400, 800, Ls + 400 + py); c.clip(); stickBody(c, Ls, wd, o); c.restore();
  }

  /* ══════════════ 燒杯（2.5D：杯口、杯底橢圓、水面） ══════════════ */
  function waterPath(c, cx) {
    const x0 = cx - BW / 2 + 2, x1 = cx + BW / 2 - 2, rx = BW / 2 - 2;
    c.beginPath(); c.moveTo(x0, SURF); c.lineTo(x0, BOT);
    ell(c, cx, BOT, rx, RY - 1, Math.PI, 0, true);
    c.lineTo(x1, SURF); ell(c, cx, SURF, rx, RY - 1, 0, -Math.PI, true); c.closePath();
  }
  function thermoLean(c, i, a) {
    const cx = BX[i], xb = cx + BW / 2 - 30, yb = BOT - 16, xt = cx + BW / 2 + 6, yt = TOP - 40;
    const len = Math.hypot(xt - xb, yt - yb), ang = Math.atan2(xt - xb, -(yt - yb));
    C3.withA(c, a, () => {
      c.save(); c.translate(xb, yb); c.rotate(ang);
      c.fillStyle = 'rgba(230,245,255,0.16)'; W5.rr(c, -4.5, -len, 9, len - 4, 4.5); c.fill();
      c.strokeStyle = 'rgba(230,245,255,0.75)'; c.lineWidth = 1.6; c.stroke();
      const colTop = -lerp(8, len - 12, KS[i].th);
      c.fillStyle = '#ff5a4f'; c.fillRect(-1.8, colTop, 3.6, -colTop);
      W5.ball(c, 0, 0, 7, '#ff5a4f'); c.strokeStyle = 'rgba(230,245,255,0.75)'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(230,245,255,0.5)'; c.lineWidth = 1;
      for (let q = 1; q < 10; q++) { const y = -lerp(8, len - 12, q / 10); c.beginPath(); c.moveTo(4.5, y); c.lineTo(q % 5 ? 2 : 0, y); c.stroke(); }
      c.restore();
    });
  }
  function iceCube(c, x, y, s, rot) {
    c.save(); c.translate(x, y); c.rotate(rot);
    const g = c.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(250,254,255,0.85)'); g.addColorStop(0.5, 'rgba(215,240,252,0.55)'); g.addColorStop(1, 'rgba(180,220,240,0.6)');
    c.fillStyle = g; W5.rr(c, -s / 2, -s / 2, s, s, s * 0.2); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.4; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(-s * 0.28, -s * 0.3); c.lineTo(s * 0.2, -s * 0.3); c.moveTo(-s * 0.3, -s * 0.28); c.lineTo(-s * 0.3, s * 0.16); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.arc(s * 0.12, s * 0.1, s * 0.07, 0, TAU); c.fill();
    c.restore();
  }
  function steam(c, cx, t, a) {
    C3.withA(c, a, () => {
      c.lineCap = 'round';
      for (let q = 0; q < 4; q++) {
        const p = ((t * 0.42 + q / 4) % 1 + 1) % 1, x = cx - 36 + q * 24, y = TOP - 8 - p * 58, w = 6 + 4 * Math.sin(t * 1.7 + q);
        c.strokeStyle = 'rgba(232,242,246,' + (0.42 * Math.sin(Math.PI * p)).toFixed(3) + ')'; c.lineWidth = 4 + 3 * p;
        c.beginPath(); c.moveTo(x, y + 18); c.bezierCurveTo(x + w, y + 10, x - w, y - 2, x + w * 0.4, y - 16); c.stroke();
      }
    });
  }
  /* 一個燒杯＋溫度計＋螢光棒；st: {lit, spread, broken, bend, crackFl} */
  function beaker(c, i, s, st, a) {
    const K = KS[i], cx = BX[i], x0 = cx - BW / 2, x1 = cx + BW / 2, rx = BW / 2, t = s.t, lit = st.lit || 0;
    const ps = stickPose(i);
    C3.withA(c, a, () => {
      /* 桌面陰影與光斑 */
      c.fillStyle = 'rgba(5,15,12,0.35)'; c.beginPath(); ell(c, cx + 6, BOT + 5, rx + 6, 9); c.fill();
      if (lit > 0.01) {
        c.save(); c.globalCompositeOperation = 'lighter';
        const g = c.createRadialGradient(cx - 10, BOT + 6, 4, cx - 10, BOT + 6, 110);
        g.addColorStop(0, W5.rgba(GLOW, 0.42 * lit)); g.addColorStop(1, W5.rgba(GLOW, 0));
        c.fillStyle = g; c.beginPath(); ell(c, cx - 10, BOT + 6, 110, 16); c.fill(); c.restore();
      }
      /* 杯身背面、後杯口 */
      c.fillStyle = 'rgba(190,230,245,0.05)'; c.beginPath(); c.moveTo(x0, TOP); c.lineTo(x0, BOT); ell(c, cx, BOT, rx, RY, Math.PI, 0, true); c.lineTo(x1, TOP); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(225,245,255,0.42)'; c.lineWidth = 2; c.beginPath(); ell(c, cx, TOP, rx, RY, Math.PI, TAU); c.stroke();
      c.strokeStyle = 'rgba(225,245,255,0.2)'; c.beginPath(); ell(c, cx, BOT, rx, RY, Math.PI, TAU); c.stroke();
      /* 水體 */
      waterPath(c, cx); c.fillStyle = W5.rgba(K.w, 0.24); c.fill();
      c.fillStyle = W5.rgba(K.w, 0.16); c.beginPath(); ell(c, cx, SURF, rx - 2, RY - 1); c.fill();
      if (lit > 0.01) {
        c.save(); waterPath(c, cx); c.clip(); c.globalCompositeOperation = 'lighter';
        const mx = ps.bx + ps.ux * 80, my = ps.by + ps.uy * 80;
        W5.glow(c, mx, my, 120, GLOW, 0.36 * lit); c.restore();
      }
      /* 溫度計 */
      thermoLean(c, i, 1);
      /* 螢光棒（先畫光暈，再畫棒身） */
      c.save(); c.translate(ps.bx, ps.by); c.rotate(ps.ang);
      stickGlow(c, SL, lit, 1);
      stickBent(c, SL, SW, { lit, spread: st.spread || 0, fc: 0.5, broken: st.broken }, st.bend || 0);
      c.restore();
      /* 浮冰 */
      if (i === 0) {
        [[-14, 0, 26, 0.25], [18, 3, 22, -0.4], [40, -1, 18, 0.7]].forEach(([dx, dy, sz, r0], q) => {
          const bob = 2 * Math.sin(t * 1.3 + q * 2.1), rot = r0 + 0.06 * Math.sin(t * 0.9 + q);
          iceCube(c, cx + dx + 1.5 * Math.sin(t * 0.5 + q), SURF + dy + bob, sz, rot);
        });
        c.save(); c.beginPath(); c.rect(x0, SURF + RY + 40, BW, 60); c.clip(); iceCube(c, cx - 30, SURF + 70 + 2 * Math.sin(t + 1), 14, 0.5); c.restore();
      }
      /* 水面以下的部分加一層水色 */
      c.save(); waterPath(c, cx); c.clip();
      c.fillStyle = W5.rgba(K.w, 0.16); c.fillRect(x0, SURF + 1, BW, BOT - SURF + RY);
      c.restore();
      /* 水面 */
      c.strokeStyle = 'rgba(235,250,255,0.35)'; c.lineWidth = 1.4; c.beginPath(); ell(c, cx, SURF, rx - 2, RY - 1, Math.PI, TAU); c.stroke();
      c.strokeStyle = 'rgba(235,250,255,0.78)'; c.lineWidth = 1.8; c.beginPath();
      for (let q = 0; q <= 40; q++) {
        const an = Math.PI * q / 40, x = cx + (rx - 2) * Math.cos(an), y = SURF + (RY - 1) * Math.sin(an) + 0.9 * Math.sin(an * 7 + t * 3 + i);
        if (q) c.lineTo(x, y); else c.moveTo(x, y);
      }
      c.stroke();
      /* 前杯壁、杯底、前杯口、倒液嘴 */
      c.strokeStyle = 'rgba(225,245,255,0.86)'; c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(x0, TOP); c.lineTo(x0, BOT); ell(c, cx, BOT, rx, RY, Math.PI, 0, true); c.lineTo(x1, TOP); c.stroke();
      c.beginPath(); ell(c, cx, TOP, rx, RY, 0, Math.PI); c.stroke();
      c.beginPath(); c.moveTo(x0 + 2, TOP - 1); c.quadraticCurveTo(x0 - 6, TOP - 4, x0 - 10, TOP - 9); c.stroke();
      /* 刻度與高光 */
      c.strokeStyle = 'rgba(225,245,255,0.45)'; c.lineWidth = 1.6;
      for (let q = 1; q <= 5; q++) { const y = BOT - 26 * q; c.beginPath(); c.moveTo(cx + 22, y + 3); c.lineTo(cx + (q % 2 ? 34 : 40), y + 3); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,0.15)'; W5.rr(c, x0 + 7, TOP + 16, 5, BOT - TOP - 34, 2.5); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.07)'; W5.rr(c, x1 - 15, TOP + 24, 4, BOT - TOP - 50, 2); c.fill();
      /* 冰水杯外的水珠 */
      if (i === 0) for (let q = 0; q < 16; q++) {
        const dxq = x0 + 14 + hash(q * 2.7) * (BW - 28), dyq = SURF + 14 + hash(q * 4.3) * (BOT - SURF - 30), r = 1.6 + 1.8 * hash(q * 6.1);
        c.fillStyle = 'rgba(225,245,255,0.38)'; c.beginPath(); c.arc(dxq, dyq + 1.5 * seg((t * 0.08 + hash(q)) % 1, 0.8, 1), r, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.arc(dxq - r * 0.35, dyq - r * 0.35, r * 0.35, 0, TAU); c.fill();
      }
    });
    if (i === 2) steam(c, cx, t, a);
    if (st.crackFl > 0.01) {
      const fx = ps.bx + ps.ux * SL * 0.5, fy = ps.by + ps.uy * SL * 0.5;
      C3.flash(c, fx, fy, st.crackFl * a, COL.white, 34);
    }
  }
  function rig(c, s, sts, a) {
    for (let i = 0; i < 3; i++) beaker(c, i, s, sts[i], a);
    KS.forEach((K, i) => {
      T(c, a, L(K.zh, K.en), BX[i], 430, K.col, 22, 'center', false, 160);
      C3.meterBar(c, BX[i] - 55, 450, 110, 14, Math.min(1, (sts[i].B || 0) / 3.2), GLOW, { a });
    });
  }

  /* ══════════════ 第 1 步：右側卡片 ══════════════ */
  function anatomy(c, s, a) {
    if (a <= 0.02) return;
    const u = s.u, t = s.t, cx = 750, cy = 240, Ls = 330, wd = 46;
    C3.panel(c, PX0, PY0, PW, PH, { a, bg: 'rgba(11,26,21,0.9)', col: W5.rgba(COL.teal, 0.6), lw: 2.4 });
    T(c, a, L('放大：螢光棒裡面', 'Inside a glow stick'), cx, 114, COL.teal, 24, 'center', false, 340);
    const pre = ease(seg(u, 2.4, 3.0)), snap = ease(seg(u, TCRACK, TCRACK + 0.3));
    const bend = 0.3 * pre * (1 - snap) + 0.012 * Math.sin(t * 22) * pre * (1 - snap);
    const spread = ease(seg(u, TCRACK, TCRACK + 0.9)), lit = 0.85 * spread + 0.08 * Math.sin(t * 2.4) * spread;
    C3.withA(c, a, () => {
      c.save(); c.translate(cx - Ls / 2, cy + 6); c.rotate(Math.PI / 2);
      stickGlow(c, Ls, lit, 1);
      stickBent(c, Ls, wd, { lit, spread, fc: 0.5, broken: u >= TCRACK }, -bend);
      c.restore();
    });
    const fl = bump(seg(u, TCRACK, TCRACK + 0.5));
    if (fl > 0.01) C3.flash(c, cx, cy + 6, fl * a, COL.white, 60);
    /* 構造標籤（引線） */
    const la = a * ease(seg(u, 0.6, 1.2)) * (1 - 0.55 * spread);
    const lead = (x0, y0, x1, y1) => C3.withA(c, la, () => {
      c.strokeStyle = 'rgba(246,243,234,0.75)'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
      c.fillStyle = COL.white; c.beginPath(); c.arc(x1, y1, 3.5, 0, TAU); c.fill();
    });
    lead(636, 186, 646, 223); lead(848, 186, 838, 236); lead(700, 302, 704, 258);
    T(c, la, L('塑膠外管', 'Plastic tube'), 636, 168, COL.white, 22, 'center', false, 150);
    T(c, la, L('玻璃小管', 'Glass vial'), 852, 168, '#dff4ff', 22, 'center', false, 150);
    T(c, la, L('螢光液', 'Glow liquid'), 700, 318, '#d6f5b0', 22, 'center', false, 170);
    /* 狀態說明 */
    const p1 = a * ease(seg(u, 1.2, 1.7)) * (1 - ease(seg(u, 2.3, 2.5)));
    const p2 = a * ease(seg(u, 2.45, 2.7)) * (1 - ease(seg(u, TCRACK + 0.25, TCRACK + 0.45)));
    const p3 = a * ease(seg(u, TCRACK + 0.4, TCRACK + 0.8));
    P(c, p1, L('兩種液體被玻璃小管隔開', 'The glass vial keeps two liquids apart'), cx, 372, COL.white, 22, 'center', false, 360);
    P(c, p2, L('折彎 → 玻璃小管破裂', 'Bend it → the vial cracks'), cx, 372, COL.yellow, 22, 'center', false, 360);
    P(c, p3, L('兩液混合 → 化學反應 → 發光', 'Liquids mix → react → glow'), cx, 372, C_OK, 22, 'center', false, 360);
    T(c, a * ease(seg(u, TCRACK + 0.8, TCRACK + 1.2)), L('光來自化學反應', 'The light comes from a reaction'), cx, 428, DIM, 22, 'center', false, 350);
  }
  function miniStick(c, x, y, ga, t) {
    c.save(); c.translate(x - 26, y); c.rotate(Math.PI / 2);
    stickGlow(c, 52, ga * (0.95 + 0.05 * Math.sin(t * 3)), 0.8);
    stickBody(c, 52, 12, { lit: ga, spread: 1, fc: 0.5, broken: true });
    c.restore();
  }
  function startCard(c, s, a, u0) {
    if (a <= 0.02) return;
    const u = s.u, t = s.t;
    C3.panel(c, PX0, PY0, PW, PH, { a, bg: 'rgba(11,26,21,0.9)', col: W5.rgba(GLOW, 0.55), lw: 2.4 });
    T(c, a, L('起始亮度（室溫＝1）', 'Starting brightness (room = 1)'), 750, 116, COL.white, 24, 'center', false, 350);
    C3.withA(c, a, () => { c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(PX0 + 16, 140); c.lineTo(PX0 + PW - 16, 140); c.stroke(); });
    KS.forEach((K, i) => {
      const y = 180 + i * 80, ra = a * ease(seg(u, u0 + i * 0.4, u0 + 0.4 + i * 0.4)), fk = ease(seg(u, u0 + 0.2 + i * 0.4, u0 + 1.0 + i * 0.4));
      if (ra <= 0.02) return;
      C3.withA(c, ra, () => miniStick(c, 612, y, gaOf(K.k) * fk, t + i));
      T(c, ra, L(K.zh, K.en), 652, y, K.col, 22, 'left', false, 170);
      const fl = bump(seg(u, u0 + 0.9 + i * 0.4, u0 + 1.6 + i * 0.4));
      c.save(); c.translate(918, y); c.scale(1 + 0.25 * fl, 1 + 0.25 * fl);
      T(c, ra, String(K.k), 0, 0, COL.white, 28, 'right', true); c.restore();
      C3.meterBar(c, 584, y + 26, 334, 16, (K.k / 3.2) * fk, GLOW, { a: ra });
    });
  }

  /* ══════════════ 第 2 步：亮度－時間圖 ══════════════ */
  function clockIcon(c, x, y, r, h, a) {
    C3.withA(c, a, () => {
      c.fillStyle = 'rgba(11,26,21,0.9)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      c.strokeStyle = COL.yellow; c.lineWidth = 2.4; c.stroke();
      c.lineCap = 'round'; c.strokeStyle = COL.white;
      const am = h * TAU - Math.PI / 2, ah = h / 12 * TAU - Math.PI / 2;
      c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(am) * r * 0.75, y + Math.sin(am) * r * 0.75); c.stroke();
      c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ah) * r * 0.5, y + Math.sin(ah) * r * 0.5); c.stroke();
    });
  }
  function graphCard(c, s, a, h) {
    if (a <= 0.02) return;
    const u = s.u, t = s.t;
    C3.panel(c, PX0, PY0, PW, PH, { a, bg: 'rgba(11,26,21,0.9)', col: 'rgba(246,243,234,0.3)', lw: 2.2 });
    clockIcon(c, 648, 116, 18, h, a);
    T(c, a, L('經過 ', '') + h.toFixed(1) + L(' 小時', ' h elapsed'), 676, 116, COL.yellow, 24, 'left', true, 250);
    C3.withA(c, a, () => {
      c.strokeStyle = 'rgba(246,243,234,0.1)'; c.lineWidth = 1;
      for (const v of [1, 2, 3]) { c.beginPath(); c.moveTo(G.x0, G.Y(v)); c.lineTo(G.x1, G.Y(v)); c.stroke(); }
      for (const v of [4, 8, 12]) { c.beginPath(); c.moveTo(G.X(v), G.yTop); c.lineTo(G.X(v), G.yAxis); c.stroke(); }
    });
    C3.graphAxes(c, G, { a, yLabel: L('亮度', 'Brightness'), yMaxW: 150 });
    for (const v of [0, 4, 8, 12]) T(c, a, String(v), G.X(v), G.yAxis + 22, DIM, 22, 'center', true);
    T(c, a, L('時間（小時）', 'Time (h)'), (G.x0 + G.x1) / 2, G.yAxis + 50, COL.white, 22, 'center', false, 220);
    /* 圖例 */
    KS.forEach((K, i) => {
      const y = 204 + i * 28;
      C3.withA(c, a, () => { c.strokeStyle = K.col; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(812, y); c.lineTo(838, y); c.stroke(); });
      T(c, a, K.T + '°C', 848, y, K.col, 22, 'left', true);
    });
    KS.forEach(K => {
      C3.plotCurve(c, G, hh => glB(K.k, hh), 0, Math.max(0.001, h), K.col, { a, lw: 4, glow: 6 });
      const x = G.X(h), y = G.Y(glB(K.k, h));
      C3.withA(c, a, () => { W5.glow(c, x, y, 18, K.col, 0.55 + 0.15 * Math.sin(t * 5)); W5.ball(c, x, y, 6.5, K.col); });
    });
    /* 交叉點閃光：熱水跌破室溫（約 2.1 h）、跌破冰水（約 3.1 h）、室溫跌破冰水（約 6.5 h） */
    [[3.2, 1, Math.log(3.2) / 0.55], [3.2, 0.35, Math.log(3.2 / 0.35) / 0.7125], [1, 0.35, Math.log(1 / 0.35) / 0.1625]].forEach(([k1, k2, hx]) => {
      const fl = h >= hx ? Math.max(0, 1 - (h - hx) / 1.2) : 0;
      if (fl > 0.01) C3.flash(c, G.X(hx), G.Y(glB(k1, hx)), fl * a, COL.yellow, 30);
    });
  }

  /* ══════════════ 第 1、2 步 ══════════════ */
  function step1(c, s) {
    const k = s.k, u = s.u, t = s.t;
    C3.backdrop(c, { bench: BENCH });
    const pre = ease(seg(u, 2.4, 3.0)), snap = ease(seg(u, TCRACK, TCRACK + 0.25));
    const sts = KS.map((K, i) => {
      const spread = ease(seg(u, TCRACK + 0.05 * i, TCRACK + 0.85 + 0.05 * i)), ga = gaOf(K.k) * spread;
      return {
        lit: ga * (1 + 0.04 * Math.sin(t * 2.6 + i)), spread, broken: u >= TCRACK,
        bend: (0.16 * pre + 0.01 * Math.sin(t * 25 + i) * pre) * (1 - snap),
        crackFl: bump(seg(u, TCRACK, TCRACK + 0.45)), B: K.k * spread
      };
    });
    rig(c, s, sts, k);
    const cardOut = ease(seg(u, 4.3, 4.7)), cardIn = ease(seg(u, 4.7, 5.1));
    anatomy(c, s, k * (1 - cardOut));
    startCard(c, s, k * cardIn, 5.0);
    C3.stamp(c, L('越熱，一開始越亮', 'Hotter → brighter'), 750, 434, COL.coral, seg(u, 6.7, 7.3), k, 26, 340);
    const s1 = k * (1 - ease(seg(u, 2.2, 2.4))), s2 = k * ease(seg(u, 2.4, 2.6)) * (1 - ease(seg(u, 3.3, 3.5))), s3 = k * ease(seg(u, 3.6, 4.0));
    P(c, s1, L('三支一樣的螢光棒，先泡在水裡', 'Three identical glow sticks soak in the water'), 282, 104, COL.white, 22, 'center', false, 500);
    P(c, s2, L('三支同時折亮！', 'Snap all three at once!'), 282, 104, COL.yellow, 22, 'center', false, 500);
    P(c, s3, L('熱水裡的最亮，冰水裡的最暗', 'Hot water: brightest. Ice water: dimmest'), 282, 104, COL.yellow, 22, 'center', false, 500);
    C3.title(c, k, L('三支螢光棒入水', 'Three glow sticks in water'));
    C3.caption(c, C3.fin(s, 1, 7.6), L('溫度越高，化學反應越快，一開始就越亮', 'The hotter the water, the faster the reaction — and the brighter at the start'), COL.yellow, 504);
  }
  function step2(c, s) {
    const k = s.k, u = s.u, t = s.t, h = 12 * seg(u, 1.0, 8.5);
    C3.backdrop(c, { bench: BENCH });
    const sts = KS.map((K, i) => { const B = glB(K.k, h); return { lit: gaOf(B) * (1 + 0.04 * Math.sin(t * 2.6 + i)), spread: 1, broken: true, bend: 0, crackFl: 0, B }; });
    rig(c, s, sts, k);
    const gk = ease(seg(u, 0, 0.8));
    startCard(c, s, k * (1 - gk), -10);
    graphCard(c, s, k * gk, h);
    P(c, k * ease(seg(u, 0.8, 1.2)), L('時間快轉 12 小時', 'Fast-forward 12 hours'), 282, 98, COL.white, 22, 'center', false, 420);
    /* 熱水先暗、冰水還亮 */
    const hDark = 4.0, darkA = k * ease(seg(h, hDark, hDark + 0.6));
    P(c, darkA, L('先暗了', 'Dark first'), BX[2], 150, COL.coral, 22, 'center', false, 150);
    const liveA = k * ease(seg(h, 10.5, 11.3));
    P(c, liveA, L('還亮著', 'Still glowing'), BX[0], 150, '#8fe9ff', 22, 'center', false, 160);
    C3.stamp(c, L('最亮的最早暗', 'Brightest fades first'), 805, 300, COL.coral, seg(u, 8.6, 9.1), k, 24, 250);
    C3.title(c, k, L('最亮的先暗', 'The brightest fades first'));
    C3.caption(c, C3.fin(s, 2, 9.0), L('熱水反應快、用光原料也快；冰水又暗又慢，卻亮得最久', 'Hot: fast and used up first. Ice: dim and slow, but it lasts longest'), COL.yellow, 504);
  }

  /* ══════════════ 第 3 步：每升 10°C 約 ×2 ══════════════ */
  const B3 = { x0: 100, x1: 596, yAxis: 416, yTop: 150 }, UNIT = (416 - 150) / 16, BXS = [150, 252, 354, 456, 558], BWD = 60;
  const barCol = i => C3.mixHex('#4dd2ff', '#ff6a3d', i / 4);
  function barRect(c, x, yb, hgt, col, a, sheen) {
    if (hgt < 0.5) return;
    C3.withA(c, a, () => {
      const g = c.createLinearGradient(x - BWD / 2, 0, x + BWD / 2, 0);
      g.addColorStop(0, C3.mixHex(col, '#ffffff', 0.35)); g.addColorStop(0.45, col); g.addColorStop(1, C3.mixHex(col, '#0b1a15', 0.35));
      c.fillStyle = g; W5.rr(c, x - BWD / 2, yb - hgt, BWD, hgt, Math.min(7, hgt / 2)); c.fill();
      if (sheen != null) {
        c.save(); W5.rr(c, x - BWD / 2, yb - hgt, BWD, hgt, Math.min(7, hgt / 2)); c.clip();
        const sy = yb - ((sheen % 1) * (hgt + 80)) + 40;
        const sg = c.createLinearGradient(0, sy - 30, 0, sy + 30);
        sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.22)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = sg; c.fillRect(x - BWD / 2, sy - 30, BWD, 60); c.restore();
      }
    });
  }
  function step3(c, s) {
    const k = s.k, u = s.u, t = s.t;
    C3.backdrop(c, {});
    C3.panel(c, 30, PY0, 602, PH, { a: k, bg: 'rgba(11,26,21,0.88)' });
    const Gb = C3.graph(B3.x0, B3.yTop, B3.x1, B3.yAxis, 1, 16);
    C3.withA(c, k, () => {
      c.strokeStyle = 'rgba(246,243,234,0.12)'; c.lineWidth = 1; c.setLineDash([5, 5]);
      for (const v of [4, 8, 12, 16]) { const y = B3.yAxis - v * UNIT; c.beginPath(); c.moveTo(B3.x0, y); c.lineTo(B3.x1, y); c.stroke(); }
      c.setLineDash([]);
    });
    for (const v of [4, 8, 12, 16]) T(c, k, String(v), B3.x0 - 12, B3.yAxis - v * UNIT, DIM, 22, 'right', true);
    C3.graphAxes(c, Gb, { a: k, yLabel: L('反應速率（20°C＝1）', 'Rate (20°C = 1)'), yMaxW: 320 });
    /* 指數曲線（通過長條頂端） */
    const ck = ease(seg(u, 7.0, 7.9));
    if (ck > 0.01) C3.withA(c, k, () => {
      c.save(); c.setLineDash([8, 6]); c.lineDashOffset = -t * 20; c.strokeStyle = COL.yellow; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath();
      const T0 = 14, T1 = lerp(14, 60, ck);
      for (let q = 0; q <= 60; q++) {
        const TT = lerp(T0, T1, q / 60), x = BXS[0] + (TT - 20) * 10.2, y = B3.yAxis - UNIT * Math.pow(2, (TT - 20) / 10);
        if (q) c.lineTo(x, y); else c.moveTo(x, y);
      }
      c.stroke(); c.restore();
    });
    const TS = [0.6, 1.85, 3.1, 4.35, 5.6];
    let rowsOn = 0;
    for (let i = 0; i < 5; i++) {
      const ti = TS[i], v = Math.pow(2, i), x = BXS[i], col = barCol(i);
      T(c, k, (20 + i * 10) + '°C', x, 442, i === 0 || u >= ti ? COL.white : DIM, 22, 'center', true);
      if (u < ti) continue;
      if (i === 0) {
        const g = ease(seg(u, ti, ti + 0.6));
        barRect(c, x, B3.yAxis, UNIT * v * g, col, k, t * 0.35);
        T(c, k * g, '×1', x, B3.yAxis - UNIT * v * g - 20, COL.white, 24, 'center', true);
        continue;
      }
      const hp = UNIT * v / 2, px = BXS[i - 1];
      const slide = ease(seg(u, ti, ti + 0.5)), solid = seg(u, ti + 0.45, ti + 0.6), drop = seg(u, ti + 0.65, ti + 1.05);
      const land = bump(seg(u, ti + 1.05, ti + 1.6));
      /* 下半：前一根的複製品滑過來 */
      const sx = lerp(px, x, slide);
      if (solid < 1) C3.withA(c, k * (1 - solid), () => {
        c.save(); c.setLineDash([6, 4]); c.strokeStyle = W5.rgba(barCol(i - 1), 0.95); c.lineWidth = 2.4;
        W5.rr(c, sx - BWD / 2, B3.yAxis - hp, BWD, hp, Math.min(7, hp / 2)); c.stroke(); c.restore();
      });
      if (solid > 0) barRect(c, x, B3.yAxis, hp, col, k * solid);
      /* 上半：第二份落下疊上 */
      if (drop > 0) {
        const dy = lerp(-90, 0, drop * drop);
        if (drop >= 1) barRect(c, x, B3.yAxis, hp * 2, col, k, t * 0.35 + i * 0.2);
        else barRect(c, x, B3.yAxis - hp + dy, hp, col, k * ease(drop * 3));
        C3.withA(c, k * 0.8, () => {
          c.save(); c.setLineDash([4, 4]); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1.6;
          c.beginPath(); c.moveTo(x - BWD / 2 + 4, B3.yAxis - hp); c.lineTo(x + BWD / 2 - 4, B3.yAxis - hp); c.stroke(); c.restore();
        });
      }
      if (land > 0.01) C3.flash(c, x, B3.yAxis - hp, land * k, COL.yellow, 40);
      const la = k * ease(seg(u, ti + 1.05, ti + 1.4));
      c.save(); c.translate(x, B3.yAxis - hp * 2 - 20); c.scale(1 + 0.25 * land, 1 + 0.25 * land);
      T(c, la, '×' + v, 0, 0, COL.white, 24, 'center', true); c.restore();
      T(c, la, '×2', (px + x) / 2, 442, COL.yellow, 22, 'center', true);
      if (u >= ti + 1.05) rowsOn = i;
    }
    P(c, k * ease(seg(u, 7.6, 8.0)), L('指數曲線上揚', 'Exponential rise'), 290, 214, COL.yellow, 22, 'center', false, 260);
    /* 右卡 */
    const CX0 = 648, CW = 282, cx1 = CX0 + CW - 16;
    C3.panel(c, CX0, PY0, CW, PH, { a: k, bg: 'rgba(11,26,21,0.9)', col: W5.rgba(COL.yellow, 0.5), lw: 2.4 });
    T(c, k, L('升溫 → 速率', 'Warmer → rate'), CX0 + CW / 2, 116, COL.white, 24, 'center', false, CW - 30);
    C3.withA(c, k, () => { c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(CX0 + 14, 140); c.lineTo(CX0 + CW - 14, 140); c.stroke(); });
    const rows = [['+10°C', '', '×2'], ['+20°C', '2×2', '×4'], ['+30°C', '2×2×2', '×8'], ['+40°C', '2×2×2×2', '×16']];
    rows.forEach((r, q) => {
      const y = 174 + q * 52, i = q + 1, ra = k * ease(seg(u, TS[i] + 1.05, TS[i] + 1.4)), fl = bump(seg(u, TS[i] + 1.05, TS[i] + 1.7));
      if (ra <= 0.02) { T(c, k * 0.5, r[0], CX0 + 16, y, DIM, 22, 'left', true); return; }
      if (fl > 0.02) C3.withA(c, ra, () => W5.glow(c, cx1 - 20, y, 50, barCol(i), 0.4 * fl));
      T(c, ra, r[0], CX0 + 16, y, COL.yellow, 22, 'left', true);
      if (r[1]) T(c, ra, r[1], cx1 - 62, y, DIM, 22, 'right', true, 110);
      c.save(); c.translate(cx1, y); c.scale(1 + 0.25 * fl, 1 + 0.25 * fl); T(c, ra, r[2], 0, 0, COL.white, 26, 'right', true); c.restore();
    });
    T(c, k * ease(seg(u, 7.2, 7.6)), L('不是每個反應都剛好 ×2', 'Not always exactly ×2'), CX0 + CW / 2, 384, DIM, 22, 'center', false, CW - 24);
    C3.stamp(c, L('每升 10°C，約 ×2', 'Every +10°C ≈ ×2'), CX0 + CW / 2, 436, COL.coral, seg(u, 8.0, 8.6), k, 26, CW - 10);
    C3.title(c, k, L('每升 10°C，速率約 ×2', 'Each +10°C roughly doubles the rate'));
    C3.caption(c, C3.fin(s, 3, 8.4), L('室溫附近的經驗規則：升 20°C 約 ×4，升 40°C 約 ×16', 'Rule of thumb near room temperature: +20°C ≈ ×4, +40°C ≈ ×16'), COL.yellow, 504);
  }

  /* ══════════════ 第 4 步：為什麼：能量夠的多了 ══════════════ */
  const NB = 18;
  /* 每顆分子的能量（20°C，門檻＝1；由大到小）；30°C 每顆 ×1.034 → 速度 ×√1.034 ≈ 1.017 */
  const E20 = [1.55, 1.3, 1.12, 0.985, 0.975, 0.968, 0.85, 0.75, 0.66, 0.58, 0.5, 0.43, 0.36, 0.3, 0.24, 0.18, 0.13, 0.08];
  const EF = 1.034, VF = Math.sqrt(EF);
  const BOXL = 40, BOXR = 630, BOXW = 290, BY0 = 124, BY1 = 314, RD = 10;
  const EB0 = 416, ESC = 38;                                  /* 能量長條：基線 y、每單位能量 px */
  /* 第 4 步右盒：第 j 顆（3～5）跨過門檻的時刻 */
  const GR0 = 3.6, GR1 = 5.2;
  const growAt = u => ease(seg(u, GR0, GR1));
  function crossTime(j) {
    for (let q = 0; q <= 200; q++) { const uu = lerp(GR0, GR1, q / 200); if (E20[j] * lerp(1, EF, growAt(uu)) >= 1) return uu; }
    return GR1;
  }
  const CROSS = [3, 4, 5].map(crossTime);
  function molBox(c, s, x0, hot, a, energ) {
    const t = s.t, x1 = x0 + BOXW, tint = hot ? '#ff8040' : '#4dd2ff';
    C3.withA(c, a, () => {
      c.fillStyle = W5.rgba(tint, 0.08); W5.rr(c, x0, BY0, BOXW, BY1 - BY0, 14); c.fill();
      c.lineWidth = 2.6; c.strokeStyle = W5.rgba(tint, 0.7); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.08)'; W5.rr(c, x0 + 8, BY0 + 10, 5, BY1 - BY0 - 20, 2.5); c.fill();
    });
    for (let i = 0; i < NB; i++) {
      const sp = 100 * Math.sqrt(E20[i]) * (hot ? VF : 1), seed = i * 3 + 41;
      const P0 = C3.bounce(seed, t, x0 + RD + 4, BY0 + RD + 4, x1 - RD - 4, BY1 - RD - 4, sp);
      const hiK = energ[i];
      C3.withA(c, a, () => {
        c.strokeStyle = W5.rgba(hiK > 0.5 ? '#ffb070' : '#7fd8ff', 0.35); c.lineCap = 'round';
        for (let q = 1; q <= 3; q++) {
          const Pq = C3.bounce(seed, t - q * 0.05, x0 + RD + 4, BY0 + RD + 4, x1 - RD - 4, BY1 - RD - 4, sp);
          if (Math.hypot(Pq.x - P0.x, Pq.y - P0.y) > 40) break;
          c.lineWidth = (RD * 1.2) * (1 - q / 4); c.beginPath(); c.moveTo(P0.x, P0.y); c.lineTo(Pq.x, Pq.y); c.stroke();
        }
        if (hiK > 0.02) W5.glow(c, P0.x, P0.y, RD * 2.8, COL.yellow, 0.5 * hiK);
        W5.ball(c, P0.x, P0.y, RD, hiK > 0.5 ? COL.coral : COL.teal);
        if (hiK > 0.02) { c.globalAlpha *= hiK; c.strokeStyle = COL.yellow; c.lineWidth = 3; c.beginPath(); c.arc(P0.x, P0.y, RD + 4, 0, TAU); c.stroke(); }
      });
    }
  }
  /* 能量長條（由大到小），門檻虛線 */
  function energyBars(c, x0, a, grow, scaleK, hot, flashes) {
    const bw = 12, gap = (BOXW - 20 - NB * bw) / (NB - 1), yTh = EB0 - ESC;
    C3.withA(c, a, () => {
      c.strokeStyle = 'rgba(246,243,234,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + 4, EB0); c.lineTo(x0 + BOXW - 4, EB0); c.stroke();
      for (let i = 0; i < NB; i++) {
        const E = E20[i] * lerp(1, EF, scaleK), hgt = E * ESC * grow, bx = x0 + 10 + i * (bw + gap), over = E >= 1;
        if (hgt < 0.5) continue;
        c.fillStyle = over ? COL.coral : W5.rgba(COL.teal, 0.85);
        W5.rr(c, bx, EB0 - hgt, bw, hgt, 3); c.fill();
        if (over && hgt > ESC) { c.fillStyle = COL.yellow; W5.rr(c, bx, EB0 - hgt, bw, hgt - ESC, 3); c.fill(); }
        const f = flashes ? flashes[i] || 0 : 0;
        if (f > 0.01) { W5.glow(c, bx + bw / 2, yTh, 26, COL.yellow, 0.7 * f); }
      }
      c.save(); c.setLineDash([7, 5]); c.strokeStyle = COL.yellow; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(x0 + 4, yTh); c.lineTo(x0 + BOXW - 4, yTh); c.stroke(); c.restore();
    });
    T(c, a, L('門檻', 'Barrier'), x0 + BOXW - 6, yTh - 16, COL.yellow, 22, 'right', false, 110);
  }
  function miniThermo(c, x, y, frac, col, a) {
    C3.withA(c, a, () => {
      c.fillStyle = 'rgba(230,245,255,0.16)'; W5.rr(c, x - 4, y - 16, 8, 28, 4); c.fill();
      c.strokeStyle = 'rgba(230,245,255,0.8)'; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = col; c.fillRect(x - 1.6, y + 10 - 24 * frac, 3.2, 24 * frac);
      W5.ball(c, x, y + 14, 6, col);
    });
  }
  function step4(c, s) {
    const k = s.k, u = s.u, t = s.t;
    C3.backdrop(c, {});
    const aL = k, aR = k * ease(seg(u, 2.4, 3.1));
    const gL = ease(seg(u, 0.6, 1.4)), gR = ease(seg(u, 2.7, 3.4)), sc = growAt(u);
    /* 左盒：高能分子依序亮起 */
    const hiL = E20.map((e, i) => i < 3 ? ease(seg(u, 1.6 + i * 0.25, 1.9 + i * 0.25)) : 0);
    const hiR = E20.map((e, i) => i < 3 ? ease(seg(u, 2.8, 3.2)) : i < 6 ? ease(seg(u, CROSS[i - 3], CROSS[i - 3] + 0.25)) : 0);
    molBox(c, s, BOXL, false, aL, hiL); molBox(c, s, BOXR, true, aR, hiR);
    miniThermo(c, BOXL + BOXW / 2 - 50, 100, 0.35, '#ff5a4f', aL);
    T(c, aL, '20°C', BOXL + BOXW / 2 + 4, 100, COL.teal, 26, 'center', true);
    miniThermo(c, BOXR + BOXW / 2 - 50, 100, 0.5, '#ff5a4f', aR);
    T(c, aR, '30°C', BOXR + BOXW / 2 + 4, 100, COL.coral, 26, 'center', true);
    T(c, k * ease(seg(u, 0.6, 1.0)), L('每顆分子的能量', 'Energy of each molecule'), BOXL + 6, 336, DIM, 22, 'left', false, 220);
    T(c, aR * ease(seg(u, 2.7, 3.1)), L('每顆分子的能量', 'Energy of each molecule'), BOXR + 6, 336, DIM, 22, 'left', false, 220);
    energyBars(c, BOXL, k * gL, gL, 0, false, null);
    const flR = E20.map((e, i) => i >= 3 && i < 6 ? bump(seg(u, CROSS[i - 3], CROSS[i - 3] + 0.6)) : 0);
    energyBars(c, BOXR, aR * gR, gR, sc, true, flR);
    flR.forEach((f, i) => { if (f > 0.01) { const bw = 12, gap = (BOXW - 20 - NB * bw) / (NB - 1); C3.flash(c, BOXR + 10 + i * (bw + gap) + bw / 2, EB0 - ESC, f * aR, COL.yellow, 26); } });
    /* 計數器 */
    const nL = hiL.filter(v => v > 0.5).length, nR = hiR.filter(v => v > 0.5).length;
    const ca = k * ease(seg(u, 1.6, 2.0)), cr = k * ease(seg(u, 2.9, 3.3));
    const lastR = Math.max(...CROSS.map(x => (u >= x + 0.12 ? x + 0.12 : -9)));
    const flc = u - lastR < 0.5 ? 1 - (u - lastR) / 0.5 : 0;
    C3.counter(c, BOXL, 452, BOXW, L('能量夠的分子', 'Enough energy'), nL + ' / ' + NB, COL.yellow, { a: ca, h: 44, size: 26 });
    C3.counter(c, BOXR, 452, BOXW, L('能量夠的分子', 'Enough energy'), nR + ' / ' + NB, COL.yellow, { a: cr, h: 44, size: 26, flash: flc });
    const hk = k * ease(seg(u, 1.0, 1.4)) * (1 - ease(seg(u, 2.1, 2.4)));
    T(c, hk, L('超過門檻的分子', 'Only molecules above'), 480, 236, COL.yellow, 22, 'center', false, 250);
    T(c, hk, L('才可能反應', 'the barrier can react'), 480, 268, COL.yellow, 22, 'center', false, 250);
    /* 中欄 */
    const MX = 480, ma = k * ease(seg(u, 2.4, 2.9));
    T(c, ma, '+10°C', MX, 150, COL.yellow, 28, 'center', true);
    C3.oneArrow(c, 360, 184, 600, 184, COL.coral, { k: ease(seg(u, 2.4, 3.0)), lw: 7, a: k, glow: 0.6 + 0.4 * Math.sin(t * 3) });
    const sa = k * ease(seg(u, 3.3, 3.7));
    T(c, sa, L('分子速度', 'Molecule speed'), MX, 232, DIM, 22, 'center', false, 250);
    P(c, sa, L('只快了約 2%', 'only ~2% faster'), MX, 268, COL.teal, 24, 'center', false, 250);
    const ea = k * ease(seg(u, 5.5, 5.9)), efl = bump(seg(u, 5.6, 6.3));
    T(c, ea, L('能量夠的分子', 'Energetic enough'), MX, 326, DIM, 22, 'center', false, 250);
    c.save(); c.translate(MX, 364); c.scale(1 + 0.2 * efl, 1 + 0.2 * efl);
    if (efl > 0.02) C3.withA(c, ea, () => W5.glow(c, 0, 0, 80, COL.yellow, 0.3 * efl));
    T(c, ea, '3 → 6', 0, 0, COL.yellow, 30, 'center', true); c.restore();
    C3.stamp(c, L('能越過門檻的多了一倍', '×2 above the barrier'), MX, 438, COL.coral, seg(u, 6.4, 7.0), k, 24, 284);
    C3.title(c, k, L('為什麼：能量夠的多了', 'Why: more molecules are energetic enough'));
    C3.caption(c, C3.fin(s, 4, 7.4), L('升溫的關鍵不是跑得快一點，而是「能量夠」的分子數大增', 'What matters is not slightly faster molecules but many more with enough energy'), COL.yellow, 504);
  }

  W5.register('temp', {
    canvas: 'cvs-temp',
    steps: [10, 10, 10, 10],
    draw(c, s) {
      c.save(); clipTop(c);
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
      c.restore();
    }
  });
})();
