/* ==================================================================
   conc2_vol_1208_v1.js ｜ concerntration_2 tab3「體積百分濃度」步驟動畫（cvs-vol，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）、assets/chem_glass25d_1207_v1.js（ChemGlass.cylGrad／shadow）、
         assets/chem_pour_rod_1207_v1.js（ChemPour）。本檔不改共用庫；量筒（2.5D、mL 刻度、水平液面＋微弱凹液面）、
         啤酒瓶剖面、色條、分式卡、放大鏡裡的水分子與酒精分子寫在檔內（球棍模型用 organics_2_common 的 O2.mol）。
   與第 1、2 支（conc2_sat／conc2_wt）同款：實驗桌、沿玻璃棒倒液（ChemPour）、粉紅＝溶質（酒精）、青＝溶劑（水）、
   綠＝溶液總量、黃＝結果；右下兩條色條（同一比例尺）、右上分式卡；「示意」小字。
   版面：
     左＝實驗桌（桌面 y 470）。量筒 A（50 mL，x 190）、量筒 B（200 mL，x 420）；第 1、5 步是 100 mL 量筒（x 290）。
       刻度數字寫在量筒右側（16px），讀數（黃）寫在量筒左側並以箭頭指到液面。
       倒液一律 ChemPour：倒液容器在左上、順時針傾斜、杯嘴貼玻璃棒，液流順棒面流到液面；液面只在液體流進來時上升。
     右＝分式卡（586～948, 122～358）＋色條（綠 y 392；粉紅＋青 y 462；1 mL＝2.2 px）；右上 y 98 一行重點。
   五步（steps [10,11,10,12,12]）：
     1 酒標 5 度：啤酒瓶剖面（標籤「5 %vol」）旁一支 100 mL 量筒（示意：酒精與水分開看）＝上 5 mL 粉紅＋下 95 mL 青；
       右側「5 度 ＝ 5 %vol」與「100 mL 酒裡有 5 mL 純酒精」，再列出紅酒、米酒、高粱的度數。
     2 量酒精 30 mL：量筒 A 出現；小燒杯的純酒精沿玻璃棒倒入，液面升到 30 刻度；粉紅條同步長；卡片寫出分子 30 mL。
     3 量水 120 mL：量筒 B 出現；燒杯的水沿玻璃棒倒入到 120；青條接在粉紅條後；卡片分母「30 mL ＋ 120 mL」。
     4 混合算濃度：量筒 A 拿起、沿玻璃棒把酒精倒進 B，液面 120→150；綠條 150；分母變成 150 mL；結果「＝ 20 %vol」。
     5 體積小彩蛋：100 mL 量筒先裝 50 mL 水，再沿玻璃棒倒入 50 mL 酒精，液面停在約 97 mL（低於 100 的虛線）；
       放大鏡：水分子與酒精分子錯開、鑽進彼此空隙，分子堆的頂面變低；底部「國中題目若沒特別說明，體積直接相加」。
   【示意／簡化（黃區）】
     ① 第 1 步把啤酒裡的酒精與水「分開來看」只是示意（真實的酒是均勻混合的）；分開時酒精畫在上層。
     ② 酒精、水的顏色都只是示意（畫面註明真實兩者都無色透明）；混合後的顏色依酒精比例調淡粉紅。
     ③ 第 5 步約 97 mL 只是示意「略小於 100 mL」；放大鏡裡分子大小、形狀、數量與排列都是示意。
     ④ 第 4 步按國中規則把體積直接相加（30＋120＝150 mL）。
   draw 為時間純函式（只看 s.n／s.u／s.t／s.k）；無 Math.random。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined' || typeof ChemGlass === 'undefined' || typeof ChemPour === 'undefined' || typeof O2 === 'undefined') return;
  const ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const E = (u, a, b) => ease(seg(u, a, b));
  const PINK = '#f472b6', TEAL = '#4dd2ff', GREEN = '#33cc99', YEL = '#ffe066', CORAL = '#ff8040', DIM = '#a3b8b0', WHITE = '#f6f3ea';
  const STEPS = [10, 11, 10, 12, 12];

  /* ══════════════ 版面 ══════════════ */
  const BENCH = 470;
  const WATER = '120,205,238', ALC = '244,114,182', BEER = '236,176,70';
  const W_STREAM = 'rgba(120,205,238,0.78)', A_STREAM = 'rgba(244,114,182,0.8)';

  /* 量筒幾何：mouth＝筒口中心 y；H＝筒口到桌面（與 ChemPour 的 cylinder 同一套）；yb＝內底；ppm＝每 mL 幾 px */
  function cylGeo(o) {
    const H = BENCH - 2 - o.mouth, yb = o.mouth + H - 12, top = o.mouth + 26;
    const g = Object.assign({}, o, { H, yb, ry: o.R * 0.24, ppm: (yb - top) / o.cap });
    g.y = v => yb - v * g.ppm;
    g.f = v => v * g.ppm / (H - 8);          /* 給 ChemPour 的「內腔面積比例」 */
    return g;
  }
  const C100 = cylGeo({ x: 290, mouth: 150, R: 29, cap: 100, major: 20, minor: 5 });
  const CA = cylGeo({ x: 190, mouth: 225, R: 24, cap: 50, major: 10, minor: 2 });
  const CB = cylGeo({ x: 420, mouth: 172, R: 34, cap: 200, major: 50, minor: 10 });
  const RODA = { tx: 174, ty: 150, bx: 207, by: 452 };
  const RODB = { tx: 398, ty: 128, bx: 440, by: 452 };
  const RODC = { tx: 266, ty: 104, bx: 308, by: 452 };
  const BOT = { x: 120 };                                    /* 啤酒瓶 */
  const HEADX = 767, HEADY = 98, HW = 360;                   /* 右側重點行 */
  const CARD = { x: 586, y: 122, w: 362, h: 236 }, FY = 214;  /* 分式卡、分數線 y */
  const BX = 598, PXG = 2.2, GY = 392, PY = 462, BH = 30, LABY = 427;
  const LP = { x: 752, y: 246, r: 128 };                     /* 第 5 步放大鏡 */

  /* ══════════════ 每一步的狀態 ══════════════ */
  function plan(n, u) {
    const S = { n, u };
    /* 第 1 步的瓶子與 100 mL 量筒 */
    S.s1 = n === 1 ? 1 : n === 2 ? 1 - E(u, 0, 0.7) : 0;
    S.bottle = n === 1 ? E(u, 0, 0.8) : 1;
    S.c1 = n === 1 ? E(u, 1.2, 2.0) : 1;
    S.split = n === 1 ? E(u, 2.8, 4.4) : 1;
    /* 量筒 A、B 出場 */
    S.aA = n === 2 ? E(u, 0.4, 1.1) : n === 3 || n === 4 ? 1 : n === 5 ? 1 - E(u, 0, 0.7) : 0;
    S.aB = n === 3 ? E(u, 0.2, 0.9) : n === 4 ? 1 : n === 5 ? 1 - E(u, 0, 0.7) : 0;
    /* 倒液 */
    S.app2 = n === 2 ? E(u, 1.2, 2.0) * (1 - E(u, 7.4, 8.2)) : 0;
    S.pour2 = n === 2 ? seg(u, 2.2, 7.0) : n > 2 ? 1 : 0;
    S.app3 = n === 3 ? E(u, 1.0, 1.8) * (1 - E(u, 7.0, 7.8)) : 0;
    S.pour3 = n === 3 ? seg(u, 2.0, 6.6) : n > 3 ? 1 : 0;
    S.app4 = n === 4 ? E(u, 0.6, 1.6) * (1 - E(u, 5.4, 6.4)) : 0;
    S.pour4 = n === 4 ? seg(u, 1.8, 5.0) : n > 4 ? 1 : 0;
    S.app5 = n === 5 ? E(u, 1.8, 2.5) * (1 - E(u, 5.9, 6.6)) : 0;
    S.pour5 = n === 5 ? seg(u, 2.6, 5.6) : 0;
    S.vA = n < 2 ? 0 : 30 * S.pour2 * (1 - S.pour4);
    S.vBw = n < 3 ? 0 : 120 * S.pour3;
    S.vBa = n < 4 ? 0 : 30 * S.pour4;
    S.v5 = 50 + 47 * S.pour5;
    /* 色條 */
    S.track = n === 2 ? E(u, 1.8, 2.4) : n === 3 || n === 4 ? 1 : n === 5 ? 1 - E(u, 0, 0.7) : 0;
    S.barA = n === 2 ? S.vA : n >= 3 ? 30 : 0;
    S.barW = S.vBw;
    S.green = n === 4 ? E(u, 6.2, 7.2) : 0;
    /* 分式卡 */
    S.card = n === 2 ? E(u, 7.8, 8.4) : n === 3 || n === 4 ? 1 : n === 5 ? 1 - E(u, 0, 0.7) : 0;
    S.num = n === 2 ? E(u, 8.0, 8.6) : n > 2 ? 1 : 0;
    S.den = n === 3 ? E(u, 7.6, 8.2) : n > 3 ? 1 : 0;
    S.x100 = n === 4 ? E(u, 0.2, 0.7) : n > 4 ? 1 : 0;
    S.morph = n === 4 ? E(u, 7.4, 8.0) : n > 4 ? 1 : 0;
    S.add = n === 4 ? E(u, 7.8, 8.4) : n > 4 ? 1 : 0;
    S.res = n === 4 ? seg(u, 8.8, 9.5) : n > 4 ? 1 : 0;
    /* 第 5 步 */
    S.c5 = n === 5 ? E(u, 0.6, 1.3) : 0;
    S.loupe = n === 5 ? E(u, 6.4, 7.1) : 0;
    S.mix = n === 5 ? E(u, 7.4, 9.6) : 0;
    return S;
  }

  /* ══════════════ 器材 ══════════════ */
  const rgbA = (col, a) => 'rgba(' + col + ',' + a + ')';
  function mixCol(f) {                         /* 水→酒精，f＝酒精比例（顏色只是示意） */
    const A = WATER.split(',').map(Number), B = ALC.split(',').map(Number), k = Math.min(1, f * 1.25);
    return A.map((v, i) => Math.round(lerp(v, B[i], k))).join(',');
  }
  function ell(c, x, y, rx, ry, a0, a1) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, a0 == null ? 0 : a0, a1 == null ? TAU : a1); }

  /* 2.5D 量筒。o.layers：由下往上 [{v, col:'r,g,b'}]；o.a 透明度 */
  function cylinder(c, G, o) {
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const x = G.x, R = G.R, ry = G.ry, x0 = x - R, x1 = x + R, top = G.mouth, yb = G.yb;
    c.save(); c.globalAlpha *= Math.min(1, a); c.lineJoin = 'round'; c.lineCap = 'round';
    ChemGlass.shadow(c, x, BENCH - 2, (R + 18) * 2.4, 0.9);
    /* 底座（厚玻璃圓盤） */
    const fr = R + 16, fy = BENCH - 9;
    c.fillStyle = 'rgba(200,232,246,0.22)'; c.beginPath(); c.moveTo(x - fr, fy); c.lineTo(x - fr, fy + 5); c.ellipse(x, fy + 5, fr, 5, 0, Math.PI, 0, true); c.lineTo(x + fr, fy); c.closePath(); c.fill();
    c.fillStyle = 'rgba(214,240,250,0.30)'; ell(c, x, fy, fr, 5); c.fill();
    c.strokeStyle = 'rgba(225,245,252,0.75)'; c.lineWidth = 1.5; ell(c, x, fy, fr, 5); c.stroke();
    c.beginPath(); c.moveTo(x - fr, fy); c.lineTo(x - fr, fy + 5); c.ellipse(x, fy + 5, fr, 5, 0, Math.PI, 0, true); c.lineTo(x + fr, fy); c.stroke();
    /* 後壁 */
    const side = () => { c.beginPath(); c.moveTo(x0, top); c.lineTo(x0, yb); c.ellipse(x, yb, R, ry, 0, Math.PI, 0, true); c.lineTo(x1, top); c.ellipse(x, top, R, ry, 0, 0, Math.PI, true); c.closePath(); };
    c.fillStyle = ChemGlass.cylGrad(c, x0, x1, '170,215,235', 0.15); side(); c.fill();
    c.strokeStyle = 'rgba(200,235,248,0.5)'; c.lineWidth = 1.4; ell(c, x, top, R, ry, Math.PI, TAU); c.stroke();
    /* 厚玻璃底 */
    c.fillStyle = 'rgba(190,230,245,0.22)'; c.fillRect(x0 + 1, yb, 2 * R - 2, fy - yb); ell(c, x, yb + 1, R - 2, ry * 0.9); c.fill();
    /* 液體（由下往上一層一層，液面永遠水平） */
    let v0 = 0;
    const layers = (o.layers || []).filter(l => l.v > 0.02);
    layers.forEach((l, i) => {
      const yA = G.y(v0), yB = G.y(v0 + l.v), last = i === layers.length - 1;
      c.save(); side(); c.clip();
      const g = c.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, rgbA(l.col, 0.78)); g.addColorStop(0.3, rgbA(l.col, 0.55)); g.addColorStop(0.6, rgbA(l.col, 0.62)); g.addColorStop(1, rgbA(l.col, 0.82));
      c.fillStyle = g;
      c.beginPath(); c.moveTo(x0, yB); c.lineTo(x0, yA);
      if (i === 0) c.ellipse(x, yA, R, ry, 0, Math.PI, 0, true); else c.ellipse(x, yA, R, ry, 0, Math.PI, 0, true);
      c.lineTo(x1, yB); c.ellipse(x, yB, R, ry, 0, 0, Math.PI, false); c.closePath(); c.fill();
      c.restore();
      const rx = R - 1.5;
      if (last) {
        c.fillStyle = rgbA(l.col, 0.5); ell(c, x, yB, rx, ry * 0.9); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.16)'; ell(c, x - rx * 0.2, yB - ry * 0.1, rx * 0.55, ry * 0.45); c.fill();
        /* 微弱凹液面：貼壁處略往上翹 */
        c.strokeStyle = 'rgba(235,250,255,0.55)'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(x0 + 1, yB - 3.5); c.quadraticCurveTo(x0 + 3, yB + ry * 0.5, x0 + 10, yB + ry * 0.85); c.stroke();
        c.beginPath(); c.moveTo(x1 - 1, yB - 3.5); c.quadraticCurveTo(x1 - 3, yB + ry * 0.5, x1 - 10, yB + ry * 0.85); c.stroke();
        c.strokeStyle = 'rgba(235,250,255,0.75)'; c.lineWidth = 1.3; ell(c, x, yB, rx, ry * 0.9, 0, Math.PI); c.stroke();
      } else {
        c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 1.2; ell(c, x, yB, rx, ry * 0.9, 0, Math.PI); c.stroke();
      }
      v0 += l.v;
    });
    /* 前壁 */
    c.strokeStyle = 'rgba(214,240,250,0.92)'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(x0, top); c.lineTo(x0, fy); c.moveTo(x1, top + 4); c.lineTo(x1, fy); c.stroke();
    const hl = c.createLinearGradient(0, top, 0, yb);
    hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(0.12, 'rgba(255,255,255,0.38)'); hl.addColorStop(0.9, 'rgba(255,255,255,0.24)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = hl; c.fillRect(x0 + R * 0.2, top + ry + 4, 3, yb - top - ry - 8);
    /* 刻度（前面的短弧，主刻度長） */
    c.strokeStyle = 'rgba(240,250,255,0.8)';
    for (let v = G.minor; v <= G.cap + 0.01; v += G.minor) {
      const yv = G.y(v), maj = Math.abs(v / G.major - Math.round(v / G.major)) < 1e-6;
      c.lineWidth = maj ? 1.6 : 1.1;
      ell(c, x, yv, R, ry, maj ? Math.PI * 0.3 : Math.PI * 0.45, maj ? Math.PI * 0.95 : Math.PI * 0.8); c.stroke();
    }
    /* 筒口前半圈＋右側小杯嘴 */
    c.strokeStyle = 'rgba(214,240,250,0.92)'; c.lineWidth = 2.6; ell(c, x, top, R, ry, 0, Math.PI); c.stroke();
    c.beginPath(); c.moveTo(x1 - 2, top + 2); c.quadraticCurveTo(x1 + 4, top - 1, x1 + 7, top - 5); c.stroke();
    c.restore();
    /* 刻度數字（量筒右側，16px） */
    for (let v = G.major; v <= G.cap + 0.01; v += G.major) T(c, a * (o.numA == null ? 1 : o.numA), String(v), x1 + 6, G.y(v), WHITE, 16, 'left', true);
    T(c, a * (o.numA == null ? 1 : o.numA), 'mL', x1 + 6, G.y(G.cap) - 22, DIM, 16, 'left', true);
  }

  /* 讀數：箭頭由左指到液面 */
  function reading(c, a, G, v, str, col, glow) {
    if (a <= 0.02) return;
    const yv = G.y(v), xe = G.x - G.R - 6, xs = xe - 40;
    if (glow > 0.02) W5.glow(c, G.x, yv, 44, col, 0.4 * glow);
    C3.withA(c, a, () => W5.arrow(c, xs, yv, xe, yv, col, 3, 10));
    T(c, a, str, xs - 6, yv, col, 24, 'right', true);
  }

  /* 啤酒瓶（剖面） */
  function bottleOutline(c, x) {
    const b = BENCH - 8, bw = 52, sh = 300, nk = 16, nt = 176;
    c.beginPath();
    c.moveTo(x - nk, nt); c.lineTo(x - nk, 232);
    c.quadraticCurveTo(x - bw, 262, x - bw, sh); c.lineTo(x - bw, b);
    c.ellipse(x, b, bw, 8, 0, Math.PI, 0, true);
    c.lineTo(x + bw, sh); c.quadraticCurveTo(x + bw, 262, x + nk, 232); c.lineTo(x + nk, nt); c.closePath();
  }
  function bottle(c, S) {
    const a = S.s1 * S.bottle; if (a <= 0.02) return;
    const x = BOT.x, u = S.u, n = S.n;
    c.save(); c.globalAlpha *= a;
    ChemGlass.shadow(c, x, BENCH - 2, 150, 1);
    /* 瓶身（茶色玻璃） */
    bottleOutline(c, x);
    const g = c.createLinearGradient(x - 52, 0, x + 52, 0);
    g.addColorStop(0, 'rgba(120,70,30,0.55)'); g.addColorStop(0.3, 'rgba(150,95,45,0.25)'); g.addColorStop(0.38, 'rgba(255,240,220,0.35)');
    g.addColorStop(0.5, 'rgba(150,95,45,0.25)'); g.addColorStop(1, 'rgba(110,62,26,0.6)');
    c.fillStyle = g; c.fill();
    /* 酒（液面在瓶肩上方，水平） */
    const lv = 246;
    c.save(); bottleOutline(c, x); c.clip();
    c.fillStyle = 'rgba(' + BEER + ',0.55)'; c.fillRect(x - 60, lv, 120, BENCH - lv);
    c.fillStyle = 'rgba(255,250,235,0.65)'; c.fillRect(x - 60, lv - 1, 120, 2);
    c.restore();
    bottleOutline(c, x); c.strokeStyle = 'rgba(226,196,160,0.9)'; c.lineWidth = 2.2; c.stroke();
    /* 瓶口與瓶蓋 */
    c.fillStyle = 'rgba(214,190,160,0.8)'; W5.rr(c, x - 19, 170, 38, 8, 3); c.fill();
    c.fillStyle = '#b9c3c0'; W5.rr(c, x - 18, 158, 36, 13, 3); c.fill();
    c.strokeStyle = 'rgba(80,96,92,0.9)'; c.lineWidth = 1; for (let i = -14; i <= 14; i += 4) { c.beginPath(); c.moveTo(x + i, 160); c.lineTo(x + i, 169); c.stroke(); }
    /* 亮光 */
    c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(x - 36, 306, 5, 140);
    c.restore();
    /* 標籤 */
    const pulse = n === 1 ? Math.sin(Math.PI * seg(u, 0.9, 2.6)) : 0;
    if (pulse > 0.02) W5.glow(c, x, 378, 80, YEL, 0.45 * pulse * a);
    C3.withA(c, a, () => {
      c.save(); c.fillStyle = 'rgba(11,26,21,0.92)'; W5.rr(c, x - 46, 336, 92, 86, 8); c.fill();
      c.strokeStyle = YEL; c.lineWidth = 2 + 1.5 * pulse; c.stroke(); c.restore();
    });
    T(c, a, L('啤酒', 'Beer'), x, 360, WHITE, 22, 'center', false, 80);
    T(c, a, '5 %vol', x, 398, YEL, 24, 'center', true, 80);
  }


  /* ══════════════ 量筒倒液（照 ChemPour.pourAlongRod 的做法，多一個「倒空時傾角超過水平」） ══════════════
     AGENTS 3.2：細長容器倒液時傾角要超過水平（約 98°～110°），封閉筒底明顯高於筒口。
     ChemPour 依面積守恆求傾角，量筒快倒空時只到 ~91°；這裡在最後 40% 逐漸把傾角補到 o.drain（弧度）。
     傾角超過 90° 後筒口是最低點，剩下的一點液體聚在筒口邊、從杯嘴流出，液面仍水平。 */
  const rot = (x, y, a) => { const cs = Math.cos(a), sn = Math.sin(a); return { x: x * cs - y * sn, y: x * sn + y * cs }; };
  function areaBelow(pts, Y) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], ia = a.y >= Y, ib = b.y >= Y;
      if (ia) out.push(a);
      if (ia !== ib) { const k = (Y - a.y) / (b.y - a.y); out.push({ x: a.x + (b.x - a.x) * k, y: Y }); }
    }
    let s = 0; for (let i = 0; i < out.length; i++) { const a = out[i], b = out[(i + 1) % out.length]; s += a.x * b.y - b.x * a.y; }
    return Math.abs(s) / 2;
  }
  function levelY(shape, a, area) {
    const pts = shape.map(p => rot(p[0], p[1], a));
    let lo = Infinity, hi = -Infinity; pts.forEach(q => { lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); });
    if (area <= 0.5) return hi;
    for (let it = 0; it < 26; it++) { const mid = (lo + hi) / 2; if (areaBelow(pts, mid) > area) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  function tiltFor(shape, lip, area) {
    const ok = th => levelY(shape, th, area) <= rot(lip[0], lip[1], th).y + 0.5;
    let lo = 0.12, hi = 2.6;
    if (ok(lo)) return lo; if (!ok(hi)) return hi;
    for (let it = 0; it < 22; it++) { const mid = (lo + hi) / 2; if (ok(mid)) hi = mid; else lo = mid; }
    return hi;
  }
  function pourCyl(c, o) {
    const r = o.rod, R = o.R, H = o.H, ri = R - 2;
    const shape = [[-ri, 2], [ri + 3, 0], [ri, 8], [ri, H - 6], [-ri, H - 6]], lipIn = [ri + 2, 0.5], lipOut = [R + 4, -1];
    const Pt = { x: lerp(r.tx, r.bx, o.u), y: lerp(r.ty, r.by, o.u) };
    const full = areaBelow(shape.map(q => ({ x: q[0], y: q[1] })), -1e9);
    const pour = clamp01(o.pour || 0), app = clamp01(o.app == null ? 1 : o.app);
    const area = lerp(o.f0, o.f1, pour) * full;
    const start = tiltFor(shape, lipIn, o.f0 * full) + 0.015;
    let tgt = pour > 0 ? Math.max(start, tiltFor(shape, lipIn, area) + 0.02) : start;
    tgt = Math.max(tgt, (o.drain || 0) * ease(seg(pour, 0.6, 1)));
    const e = ease(app), ang = tgt * e;
    const lip = rot(lipOut[0], lipOut[1], tgt);
    const ax = lerp(o.from.x, Pt.x - lip.x, e), ay = lerp(o.from.y, Pt.y - lip.y, e) - Math.sin(e * Math.PI) * 16;
    const sY = o.surfY, uE = clamp01((sY - r.ty) / (r.by - r.ty)), Ep = { x: lerp(r.tx, r.bx, uE), y: lerp(r.ty, r.by, uE) };
    ChemPour.glassRod(c, r, o.rodA == null ? 1 : o.rodA);
    if (app > 0.98 && pour > 0.005 && pour < 0.995) {
      c.save(); c.lineCap = 'round';
      c.strokeStyle = o.col; c.lineWidth = 4.5; c.beginPath(); c.moveTo(Pt.x + 2.5, Pt.y); c.lineTo(Ep.x + 2.5, Ep.y); c.stroke();
      c.fillStyle = 'rgba(245,250,255,0.85)';
      for (let i = 0; i < 5; i++) { const k = ((o.t || 0) * 1.6 + i / 5) % 1; c.beginPath(); c.arc(lerp(Pt.x, Ep.x, k) + 2.5, lerp(Pt.y, Ep.y, k), 2, 0, TAU); c.fill(); }
      c.restore();
    }
    c.save(); c.globalAlpha *= clamp01(app * 2.5); c.translate(ax, ay);
    if (area > 0.5 && pour < 0.999) {
      const lv = levelY(shape, ang, area);
      c.save(); c.beginPath();
      shape.forEach((q, i) => { const w = rot(q[0], q[1], ang); if (i) c.lineTo(w.x, w.y); else c.moveTo(w.x, w.y); });
      c.closePath(); c.clip(); c.fillStyle = o.col; c.fillRect(-400, lv, 800, 800);
      c.fillStyle = 'rgba(235,248,255,0.55)'; c.fillRect(-400, lv, 800, 1.5); c.restore();
    }
    c.rotate(ang);
    c.strokeStyle = 'rgba(225,245,255,0.85)'; c.lineWidth = 2.2; c.lineJoin = 'round';
    c.fillStyle = 'rgba(200,235,250,0.10)';
    c.fillRect(-R, 0, 2 * R, H - 4);
    c.beginPath(); c.moveTo(-R, 0); c.lineTo(-R, H - 4); c.lineTo(R, H - 4); c.lineTo(R, 6); c.lineTo(R + 4, -1); c.stroke();
    c.fillStyle = 'rgba(220,240,255,0.5)'; c.fillRect(-R - 12, H - 4, 2 * R + 24, 6);
    c.strokeStyle = 'rgba(230,245,255,0.5)'; c.lineWidth = 1.2;
    for (let i = 1; i <= 5; i++) { const y = H - 4 - (H - 30) * i / 5; c.beginPath(); c.moveTo(R - 16, y); c.lineTo(R - 2, y); c.stroke(); }
    c.restore();
  }

  /* ══════════════ 放大鏡：水分子與酒精分子 ══════════════ */
  /* 用有機化學課共用的球棍模型（O2.mol，原子色全站一致：C 深灰藍、H 米白、O 珊瑚紅）；
     本課「溶質＝粉紅、溶劑＝青」的語意改由分子底下的淡色光暈表示。 */
  const MS = 8.5, MK = 0.28;                       /* 分子 scale／atomScale（兩種分子同一比例） */
  const A_OFF = 0.17 * MS;                        /* C2H5OH 外框中心偏左，畫的時候補回來 */
  function halo(c, x, y, rx, ry, ang, rgb, a, k) {
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.rotate(ang); c.scale(1, ry / rx);
    const g = c.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx);
    g.addColorStop(0, 'rgba(' + rgb + ',' + (0.6 * k) + ')'); g.addColorStop(0.7, 'rgba(' + rgb + ',' + (0.34 * k) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore();
  }
  function waterHalo(c, x, y, ang, a) { if (a > 0.02) halo(c, x, y + 1, 15, 14, ang, '77,210,255', a, 1); }
  function alcoholHalo(c, x, y, ang, a) { if (a > 0.02) halo(c, x, y, 27, 16, ang, '244,114,182', a, 1.45); }
  function water(c, x, y, ang, a) {
    if (a <= 0.02) return;
    O2.mol(c, O2.MOL.H2O, x, y, { scale: MS, atomScale: MK, label: false, rot: ang, a });
  }
  function alcohol(c, x, y, ang, a) {            /* 乙醇 C2H5OH 球棍（整顆一起平移、旋轉） */
    if (a <= 0.02) return;
    O2.mol(c, O2.MOL.C2H5OH, x + A_OFF * Math.cos(ang), y + A_OFF * Math.sin(ang), { scale: MS, atomScale: MK, label: false, rot: ang, a });
  }
  let MOL = null;
  function molLayout() {
    if (MOL) return MOL;
    const bot = 76, W_ = [], A_ = [], W2 = [], A2 = [];
    /* 混合前：左半水 13 個（3-2-3-2-3 五列，列距 33.75）、右半酒精 12 個（每列 2 個 × 6 列，列距 27）；兩堆頂面同高 */
    for (let r = 0; r < 5; r++) {
      const xs = r % 2 ? [-66, -42] : [-78, -54, -30];
      xs.forEach(x => W_.push({ x, y: bot - r * 33.75 }));
    }
    for (let r = 0; r < 6; r++) [20, 67].forEach(x => A_.push({ x, y: bot - r * 27 }));
    /* 混合後：5 列，水 酒 水 酒 水／酒 水 酒 水 酒 交錯成棋盤，水分子鑽進酒精分子的空隙，列距 28 → 頂面下降 */
    const COLS = [-72, -36, 0, 36, 72];
    for (let r = 0; r < 5; r++) {
      COLS.forEach((x, j) => ((j + r) % 2 ? A2 : W2).push({ x, y: bot - r * 28 }));
    }
    const byY = (p, q) => q.y - p.y || p.x - q.x;
    W_.sort(byY); A_.sort(byY); W2.sort(byY); A2.sort(byY);
    MOL = { W_, A_, W2, A2, top0: bot - 135 - 15, top1: bot - 4 * 28 - 15 };
    return MOL;
  }
  function micro(c, S, t) {
    const a = S.loupe; if (a <= 0.02) return;
    const M = molLayout(), m = S.mix, cx = LP.x, cy = LP.y;
    C3.loupe(c, cx, cy, LP.r, a, (cc) => {
      cc.fillStyle = 'rgba(40,70,80,0.35)'; cc.fillRect(cx - LP.r, cy + lerp(M.top0, M.top1, m), LP.r * 2, LP.r * 2);
      /* 原本的頂面（虛線）與現在的頂面 */
      cc.save(); cc.setLineDash([6, 5]); cc.strokeStyle = 'rgba(255,224,102,' + (0.8 * m) + ')'; cc.lineWidth = 2;
      cc.beginPath(); cc.moveTo(cx - LP.r, cy + M.top0); cc.lineTo(cx + LP.r, cy + M.top0); cc.stroke(); cc.restore();
      cc.strokeStyle = 'rgba(235,250,255,0.6)'; cc.lineWidth = 1.6; const ty = cy + lerp(M.top0, M.top1, m);
      cc.beginPath(); cc.moveTo(cx - LP.r, ty); cc.lineTo(cx + LP.r, ty); cc.stroke();
      if (m < 0.98) { cc.save(); cc.setLineDash([4, 6]); cc.strokeStyle = 'rgba(246,243,234,' + (0.4 * (1 - m)) + ')'; cc.lineWidth = 1.5; cc.beginPath(); cc.moveTo(cx - 10, cy + M.top0); cc.lineTo(cx - 10, cy + LP.r); cc.stroke(); cc.restore(); }
      /* 先算位置，再「光暈一層、分子一層」，光暈不蓋到鄰近分子 */
      const ws = M.W_.map((p, i) => {
        const q = M.W2[i], j = C3.jig(i + 3, t, 1.2), e = ease(clamp01(m * 1.25 - hash(i * 1.7) * 0.25));
        return { x: cx + lerp(p.x, q.x, e) + j.x, y: cy + lerp(p.y, q.y, e) + j.y, r: (hash(i * 4.1) - 0.5) * 0.6 + 0.15 * Math.sin(t + i) };
      });
      const as = M.A_.map((p, i) => {
        const q = M.A2[i], j = C3.jig(i + 70, t, 1.2), e = ease(clamp01(m * 1.25 - hash(i * 2.3 + 5) * 0.25));
        return { x: cx + lerp(p.x, q.x, e) + j.x, y: cy + lerp(p.y, q.y, e) + j.y, r: (hash(i * 5.7) - 0.5) * 0.12 + 0.05 * Math.sin(t * 0.8 + i) };
      });
      ws.forEach(o => waterHalo(cc, o.x, o.y, o.r, 1));
      as.forEach(o => alcoholHalo(cc, o.x, o.y, o.r, 1));
      ws.forEach(o => water(cc, o.x, o.y, o.r, 1));
      as.forEach(o => alcohol(cc, o.x, o.y, o.r, 1));
    }, { from: [C100.x + 8, C100.y(75)], handle: false });
    /* 頂面下降的小箭頭（鏡外右側） */
    const da = a * E(S.u, 9.0, 9.5);
    if (da > 0.02) {
      const ax = cx + LP.r + 22;
      C3.withA(c, da, () => W5.arrow(c, ax, cy + M.top0, ax, cy + M.top1, YEL, 3, 9));
    }
  }
  /* 圖例：放大鏡下方一列，依文字實際寬度置中（字級 18） */
  function legend(c, a) {
    if (a <= 0.02) return;
    const tw = L('水分子 H₂O', 'Water molecule H₂O'), ta = L('酒精分子 C₂H₅OH', 'Alcohol molecule C₂H₅OH');
    c.save(); c.font = W5.font(18, false);
    const ww = c.measureText(tw).width, wa = c.measureText(ta).width; c.restore();
    const GAP = 30, wTot = 28 + 8 + ww + GAP + 50 + 8 + wa;
    let x = Math.min(950 - wTot, Math.max(360, LP.x - wTot / 2));
    const y = 400;
    waterHalo(c, x + 14, y, 0, a); water(c, x + 14, y, 0, a); x += 28 + 8;
    T(c, a, tw, x, y, TEAL, 18, 'left'); x += ww + GAP;
    alcoholHalo(c, x + 25, y, 0, a); alcohol(c, x + 25, y, 0, a); x += 50 + 8;
    T(c, a, ta, x, y, PINK, 18, 'left');
  }

  /* ══════════════ 文字小工具（同 conc2_wt） ══════════════ */
  function multi(c, a, parts, x, y, size, maxW, align) {
    let sz = size;
    const meas = s => parts.reduce((w, p) => w + W5.tw(c, p[0], s), 0);
    while (sz > 22 && meas(sz) > maxW) sz -= 0.5;
    const tot = meas(sz);
    let x0 = align === 'left' ? x : x - tot / 2;
    const r = { x0, w: tot };
    if (a <= 0.02) return r;
    parts.forEach(p => { T(c, a * (p[2] == null ? 1 : p[2]), p[0], x0, y, p[1], sz, 'left'); x0 += W5.tw(c, p[0], sz); });
    return r;
  }

  /* ══════════════ 右上：分式卡 ══════════════ */
  const NUM = '30 mL', XS = '×100%';
  const DEN1 = [['30 mL', PINK], [' ＋ ', WHITE], ['120 mL', TEAL]], DEN2 = '150 mL';
  const isMono = str => str.trim() !== '＋';
  const denW = (c, s) => DEN1.reduce((w, p) => w + W5.tw(c, p[0], s, isMono(p[0])), 0);
  function fracLayout(c) {
    let sz = 28;
    const wd = s => Math.max(W5.tw(c, NUM, s, true), denW(c, s)) + 16;
    while (sz > 22 && wd(sz) + 10 + W5.tw(c, XS, sz, true) > CARD.w - 30) sz -= 0.5;
    const fw = wd(sz), tot = fw + 10 + W5.tw(c, XS, sz, true), x0 = CARD.x + (CARD.w - tot) / 2;
    return { sz, fw, x0, cx: x0 + fw / 2 };
  }
  function card(c, S) {
    const a = S.card; if (a <= 0.02) return;
    C3.panel(c, CARD.x, CARD.y, CARD.w, CARD.h, { a, bg: 'rgba(11,26,21,0.88)', col: 'rgba(246,243,234,0.28)' });
    T(c, a, L('體積百分濃度', 'Volume percent'), CARD.x + CARD.w / 2, CARD.y + 28, YEL, 24, 'center', false, CARD.w - 24);
    const F = fracLayout(c), sz = F.sz, cx = F.cx;
    /* 分數線 */
    C3.withA(c, a * S.num, () => {
      c.save(); c.strokeStyle = WHITE; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(cx - F.fw / 2, FY); c.lineTo(cx + F.fw / 2, FY); c.stroke(); c.restore();
    });
    T(c, a * S.num, NUM, cx, FY - 25, PINK, sz, 'center', true);
    /* 分母：30 mL ＋ 120 mL → 150 mL */
    const hi = S.n === 4 ? Math.sin(Math.PI * seg(S.u, 6.6, 8.2)) : 0;
    if (hi > 0.02) W5.glow(c, cx, FY + 27, 110, GREEN, 0.35 * hi);
    const d1 = a * S.den * (1 - S.morph);
    if (d1 > 0.02) {
      let xx = cx - denW(c, sz) / 2;
      DEN1.forEach(p => { T(c, d1, p[0], xx, FY + 27, p[1], sz, 'left', isMono(p[0])); xx += W5.tw(c, p[0], sz, isMono(p[0])); });
    }
    T(c, a * S.morph, DEN2, cx, FY + 27, GREEN, sz, 'center', true);
    T(c, a * S.x100, XS, F.x0 + F.fw + 10, FY + 1, WHITE, sz, 'left', true);
    T(c, a * S.add, L('國中：體積直接相加', 'Junior high: just add volumes'), CARD.x + CARD.w / 2, FY + 66, DIM, 22, 'center', false, CARD.w - 30);
    /* 結果 */
    const rk = S.res;
    if (rk > 0.01) {
      const e = ease(rk), sc = lerp(1.35, 1, e), rx = CARD.x + CARD.w / 2, ry = CARD.y + CARD.h - 30;
      const hl = S.n === 4 ? Math.sin(Math.PI * seg(S.u, 8.8, 11)) : 0;
      if (hl > 0.02) W5.glow(c, rx, ry, 100, YEL, 0.3 * hl);
      c.save(); c.translate(rx, ry); c.scale(sc, sc); c.translate(-rx, -ry);
      T(c, a * clamp01(rk * 2), '＝ 20 %vol', rx, ry, YEL, 34, 'center', true);
      c.restore();
    }
  }

  /* ══════════════ 右下：色條 ══════════════ */
  function bar(c, x, y, w, col, a, r) {
    if (w <= 0.5 || a <= 0.02) return;
    C3.withA(c, a, () => {
      c.save(); c.fillStyle = col; W5.rr(c, x, y - BH / 2, w, BH, Math.min(r == null ? 6 : r, w / 2)); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.18)'; W5.rr(c, x + 2, y - BH / 2 + 3, Math.max(0, w - 4), 6, 3); c.fill();
      c.restore();
    });
  }
  function bars(c, S) {
    const ta = S.track; if (ta <= 0.02) return;
    C3.withA(c, ta, () => {
      c.save(); c.fillStyle = 'rgba(11,26,21,0.7)'; c.strokeStyle = 'rgba(246,243,234,0.22)'; c.lineWidth = 1.5;
      W5.rr(c, BX - 3, PY - BH / 2 - 3, 150 * PXG + 6, BH + 6, 8); c.fill(); c.stroke(); c.restore();
    });
    const wa = S.barA * PXG, ww = S.barW * PXG;
    bar(c, BX, PY, wa, PINK, ta, 6);
    bar(c, BX + wa, PY, ww, TEAL, ta, 6);
    if (ww > 1) C3.withA(c, ta, () => { c.save(); c.strokeStyle = 'rgba(11,26,21,0.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(BX + wa, PY - BH / 2); c.lineTo(BX + wa, PY + BH / 2); c.stroke(); c.restore(); });
    const n = S.n, u = S.u;
    const la = n === 2 ? E(u, 2.6, 3.2) : 1;
    if (wa > 1) T(c, ta * la, L('酒精（溶質）' + Math.round(S.barA) + ' mL', 'Alcohol (solute) ' + Math.round(S.barA) + ' mL'), BX, LABY, PINK, 22, 'left', false, 340);
    const wl = L('水（溶劑）' + Math.round(S.barW) + ' mL', 'Water (solvent) ' + Math.round(S.barW) + ' mL');
    if (W5.tw(c, wl, 22) + 20 < ww) T(c, ta, wl, BX + wa + 10, PY + 1, WHITE, 22, 'left');
    if (S.green > 0.01) {
      const wg = 150 * PXG * S.green;
      bar(c, BX, GY, wg, GREEN, ta, 6);
      T(c, ta * E(u, 6.8, 7.4), L('溶液 30＋120＝150 mL', 'Solution 30 + 120 = 150 mL'), BX + 12, GY + 1, WHITE, 22, 'left', false, wg - 22);
    }
  }

  /* ══════════════ 主畫面 ══════════════ */
  const TITLES = [
    ['酒標 5 度', '“5%” on the label'],
    ['量酒精 30 mL', 'Measure 30 mL of alcohol'],
    ['量水 120 mL', 'Measure 120 mL of water'],
    ['混合算濃度', 'Mix and compute'],
    ['體積小彩蛋', 'A volume surprise']
  ];
  const NOTE_XY = { x: 24, y: 500 };

  function draw(c, s) {
    const S = plan(s.n, s.u), t = s.t, u = s.u, n = s.n;
    C3.backdrop(c, { bench: BENCH });

    /* ── 第 1 步：酒瓶＋100 mL 量筒 ── */
    if (S.s1 > 0.02) {
      bottle(c, S);
      const a = S.s1 * S.c1, sp = S.split;
      const beer = [{ v: 100, col: BEER }];
      const parts = [{ v: 95, col: WATER }, { v: 5, col: ALC }];
      if (sp < 0.02) cylinder(c, C100, { a, layers: beer });
      else if (sp > 0.98) cylinder(c, C100, { a, layers: parts });
      else {
        /* 交叉淡入：均勻的酒 → 分成上 5 mL 酒精、下 95 mL 水（示意） */
        cylinder(c, C100, { a: a, layers: beer, numA: 1 });
        c.save(); c.globalAlpha *= sp; cylinder(c, C100, { a: a, layers: parts, numA: 0 }); c.restore();
      }
      T(c, a, L('100 mL 的酒', '100 mL of drink'), C100.x, 116, WHITE, 22, 'center', false, 190);
      /* 量筒右側標籤 */
      const la = S.s1 * (n === 1 ? E(u, 4.4, 5.0) : 1);
      if (la > 0.02) {
        C3.withA(c, la, () => {
          c.save(); c.lineWidth = 2.5; c.lineCap = 'round';
          c.strokeStyle = PINK; c.beginPath(); c.moveTo(360, C100.y(100) + 1); c.lineTo(366, C100.y(100) + 1); c.lineTo(366, C100.y(95) - 1); c.lineTo(360, C100.y(95) - 1); c.stroke();
          c.strokeStyle = TEAL; c.beginPath(); c.moveTo(360, C100.y(94.5)); c.lineTo(366, C100.y(94.5)); c.lineTo(366, C100.y(0)); c.lineTo(360, C100.y(0)); c.stroke();
          c.restore();
        });
        T(c, la, L('純酒精 5 mL', 'Pure alcohol 5 mL'), 376, C100.y(97.5), PINK, 22, 'left', false, 200);
        T(c, la, L('水 95 mL', 'Water 95 mL'), 376, C100.y(55), TEAL, 22, 'left', false, 200);
      }
      const na = S.s1 * (n === 1 ? E(u, 3.0, 3.6) : 1);
      T(c, na, L('示意：把酒精和', 'Sketch: alcohol and'), 376, C100.y(30), DIM, 17, 'left', false, 190);
      T(c, na, L('水分開來看', 'water shown apart'), 376, C100.y(30) + 22, DIM, 17, 'left', false, 190);
      /* 右側 */
      C3.stamp(c, L('5 度 ＝ 5 %vol', '5° = 5 %vol'), HEADX, 150, YEL, n === 1 ? seg(u, 5.4, 6.0) : 1, S.s1, 34, HW);
      const l1 = S.s1 * (n === 1 ? E(u, 6.4, 7.0) : 1);
      multi(c, l1, [[L('100 mL 酒', '100 mL of drink'), GREEN], [L(' 裡，有', ' holds'), WHITE]], HEADX, 220, 26, HW);
      multi(c, l1, [[L('5 mL 純酒精', '5 mL of pure alcohol'), PINK]], HEADX, 256, 26, HW);
      const ta = S.s1 * (n === 1 ? E(u, 7.8, 8.4) : 1);
      if (ta > 0.02) {
        C3.panel(c, 620, 300, 294, 140, { a: ta, bg: 'rgba(11,26,21,0.7)', col: 'rgba(246,243,234,0.2)' });
        const rows = [[L('紅酒', 'Red wine'), L('約 12 度', '≈ 12 %vol')], [L('米酒', 'Rice wine'), L('約 19.5 度', '≈ 19.5 %vol')], [L('高粱酒', 'Kaoliang'), '58 %vol']];
        rows.forEach((r, i) => {
          T(c, ta, r[0], 640, 330 + i * 40, WHITE, 22, 'left', false, 120);
          T(c, ta, r[1], 896, 330 + i * 40, YEL, 22, 'right', false, 140);
        });
      }
    }

    /* ── 量筒 A（酒精）── */
    const colB = S.vBw + S.vBa > 0 ? mixCol(S.vBa / Math.max(1, S.vBw + S.vBa)) : WATER;
    const hideA = n === 4 ? clamp01(S.app4 * 2.5) : 0;
    cylinder(c, CA, { a: S.aA * (1 - hideA), layers: [{ v: S.vA, col: ALC }] });
    cylinder(c, CB, { a: S.aB, layers: [{ v: S.vBw + S.vBa, col: colB }] });

    /* 第 2 步：純酒精沿玻璃棒倒入 A */
    if (n === 2 && S.app2 > 0.01) {
      ChemPour.pourAlongRod(c, {
        rod: RODA, u: 0.05, R: 30, H: 64, f0: 0.62, f1: 0.04, pour: S.pour2, app: S.app2,
        from: { x: 20, y: 170 }, surfY: CA.y(S.vA), col: A_STREAM, t, rodA: S.app2
      });
      T(c, E(u, 2.0, 2.4) * (1 - E(u, 6.8, 7.3)), L('純酒精', 'Pure alcohol'), 88, 232, PINK, 22, 'center', false, 150);
    }
    /* 第 3 步：水沿玻璃棒倒入 B */
    if (n === 3 && S.app3 > 0.01) {
      ChemPour.pourAlongRod(c, {
        rod: RODB, u: 0.065, R: 33, H: 66, f0: 0.7, f1: 0.16, pour: S.pour3, app: S.app3,
        from: { x: 300, y: 60 }, surfY: CB.y(S.vBw), col: W_STREAM, t, rodA: S.app3
      });
      T(c, E(u, 1.8, 2.2) * (1 - E(u, 6.2, 6.7)), L('水', 'Water'), 296, 196, TEAL, 24, 'center', false, 100);
    }
    /* 第 4 步：量筒 A 拿起，沿玻璃棒把酒精倒進 B */
    if (n === 4 && S.app4 > 0.01) {
      pourCyl(c, {
        rod: RODB, u: 0.06, R: CA.R, H: CA.H, f0: CA.f(30), f1: 0.002, drain: 1.83, pour: S.pour4, app: S.app4,
        from: { x: CA.x, y: CA.mouth }, surfY: CB.y(S.vBw + S.vBa), col: A_STREAM, t, rodA: S.app4
      });
    }

    /* 讀數 */
    if (n === 2) reading(c, E(u, 7.0, 7.5), CA, 30, '30 mL', YEL, Math.sin(Math.PI * seg(u, 7.0, 9.0)));
    if (n === 3) reading(c, E(u, 6.8, 7.3), CB, 120, '120 mL', YEL, Math.sin(Math.PI * seg(u, 6.8, 8.8)));
    if (n === 4) reading(c, E(u, 6.4, 6.9), CB, 150, '150 mL', YEL, Math.sin(Math.PI * seg(u, 6.4, 8.4)));
    if (n === 3 || n === 4) {
      const ra = n === 3 ? E(u, 0.4, 0.9) : 1 - E(u, 0.3, 0.7);
      if (ra > 0.02) T(c, ra, '30 mL', CA.x - CA.R - 8, CA.y(30), PINK, 22, 'right', true);
    }
    /* 顏色示意註記 */
    const noteA = n === 2 ? E(u, 3.2, 3.8) : n === 3 || n === 4 ? 1 : n === 5 ? E(u, 3.0, 3.5) * (1 - E(u, 9.6, 10.1)) : 0;
    T(c, noteA, L('示意：真實酒精和水都無色透明', 'Colours for show: both are clear'), NOTE_XY.x, NOTE_XY.y, DIM, 17, 'left', false, 520);

    /* ── 第 5 步 ── */
    if (n === 5) {
      const a5 = S.c5;
      const fa = S.pour5 > 0 ? 47 * S.pour5 / S.v5 : 0;
      cylinder(c, C100, { a: a5, layers: [{ v: S.v5, col: fa > 0 ? mixCol(fa) : WATER }] });
      T(c, a5 * (1 - E(u, 2.4, 2.9)), L('水 50 mL', 'Water 50 mL'), C100.x + C100.R + 44, C100.y(25), TEAL, 22, 'left', false, 160);
      /* 100 mL 的虛線（預期） */
      const dA = E(u, 1.4, 2.0);
      if (dA > 0.02) {
        C3.withA(c, dA, () => {
          c.save(); c.setLineDash([7, 5]); c.strokeStyle = YEL; c.lineWidth = 2;
          const yv = C100.y(100);
          c.beginPath(); c.moveTo(C100.x - C100.R - 6, yv); c.lineTo(C100.x + C100.R + 2, yv); c.moveTo(C100.x + C100.R + 44, yv); c.lineTo(C100.x + C100.R + 66, yv); c.stroke();
          c.restore();
        });
        T(c, dA, L('50＋50＝100？', '50 + 50 = 100?'), C100.x + C100.R + 72, C100.y(100), YEL, 22, 'left', false, 200);
      }
      if (S.app5 > 0.01) {
        ChemPour.pourAlongRod(c, {
          rod: RODC, u: 0.04, R: 34, H: 70, f0: 0.64, f1: 0.03, pour: S.pour5, app: S.app5,
          from: { x: 110, y: 70 }, surfY: C100.y(S.v5), col: A_STREAM, t, rodA: S.app5
        });
        T(c, S.app5 * (1 - E(u, 5.0, 5.5)), L('酒精 50 mL', 'Alcohol 50 mL'), 140, 168, PINK, 22, 'center', false, 170);
      }
      reading(c, E(u, 6.4, 6.9), C100, 97, L('約 97 mL', '≈ 97 mL'), CORAL, Math.sin(Math.PI * seg(u, 6.4, 8.4)));
      const nA = E(u, 6.8, 7.3);
      T(c, nA, L('示意：約略小於 100 mL', 'Sketch: a bit under 100 mL'), C100.x - C100.R - 10, C100.y(97) + 34, DIM, 17, 'right', false, 220);
      micro(c, S, t);
      /* 圖例與說明 */
      const lg = S.loupe;
      if (lg > 0.02) {
        legend(c, lg);
      }
      multi(c, E(u, 9.4, 10.0), [[L('分子鑽進彼此空隙', 'Molecules fill the gaps'), WHITE], [L(' → 總體積略小', ' → less volume'), CORAL]], LP.x, 438, 22, 390);
      C3.caption(c, E(u, 10.2, 10.8), L('國中題目若沒特別說明，體積直接相加', 'In school problems, unless told otherwise, just add the volumes'), YEL, 504);
    }

    /* 右側 */
    bars(c, S);
    card(c, S);

    /* 重點行 */
    if (n === 2) multi(c, E(u, 8.8, 9.4), [[L('溶質是液體', 'Liquid solute'), PINK], [L(' → 量體積 mL', ' → measure in mL'), WHITE]], HEADX, HEADY, 24, HW);
    if (n === 3) multi(c, E(u, 8.4, 9.0), [[L('溶劑', 'Solvent'), TEAL], [L('也量體積 mL', ' in mL too'), WHITE]], HEADX, HEADY, 24, HW);
    if (n === 4) multi(c, E(u, 10.0, 10.6), [[L('算法和重量百分比一樣', 'Same math as mass %'), YEL]], HEADX, HEADY, 24, HW);

    C3.title(c, s.k, L(TITLES[n - 1][0], TITLES[n - 1][1]));
  }

  W5.register('vol', { canvas: 'cvs-vol', steps: STEPS, draw });
})();
