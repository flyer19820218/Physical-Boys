/* ==================================================================
   organics_2_fuels_1128_v1.js ｜ 天然氣、液化石油氣與無鉛汽油（cvs-fuels，960×540）
   四步：1 天然氣 vs 液化石油氣 → 2 打火機與卡式罐 → 3 抗爆震：異辛烷與正庚烷 → 4 92・95・98 無鉛汽油
   純函式 draw(c, s)，確定性時間軸，無 Math.random。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O2 === 'undefined') return;

  const COL = W5.COL, TAU = Math.PI * 2;
  const clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp, seg = W5.seg, hash = W5.hash;
  const L = O2.L, T = O2.T, P = O2.P;
  const DUR = [10, 10, 10, 10];

  /* ── 步驟 1：天然氣（管線甲烷） vs 液化石油氣（鋼瓶丙烷＋丁烷） ── */
  function drawStep1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('1 家用兩大氣體燃料：天然氣（管線）vs 液化石油氣（桶裝）', '1 Household Fuels: Piped Natural Gas vs Cylinder LPG'));

    /* 左卡：天然氣（CH4 為主，管線輸送） */
    O2.panel(c, 36, 94, 430, 368, { a: k, col: 'rgba(77,210,255,0.55)' });
    T(c, k, L('天然氣 Natural Gas', 'Natural Gas (Piped)'), 251, 128, COL.teal, 24, 'center', false, 396);

    O2.withA(c, k, () => {
      /* 黃色天然氣管線橫越畫面 */
      c.strokeStyle = O2.INK; c.lineWidth = 30; c.lineCap = 'round';
      c.beginPath(); c.moveTo(68, 226); c.lineTo(432, 226); c.stroke();
      c.strokeStyle = '#d9a938'; c.lineWidth = 24; c.stroke();
      /* 管線透明視窗顯示氣態 CH4 流動 */
      c.fillStyle = '#0e241d'; c.strokeStyle = COL.teal; c.lineWidth = 2;
      W5.rr(c, 122, 208, 258, 36, 10); c.fill(); c.stroke();
      for (let i = 0; i < 6; i++) {
        const f = (t * 0.45 + i / 6) % 1;
        const px = lerp(138, 364, f), py = 226 + Math.sin(t * 4 + i * 2) * 5;
        O2.atom(c, px, py, 'C', 8, { label: false });
        O2.atom(c, px + 8, py, 'H', 5, { label: false });
        O2.atom(c, px - 8, py, 'H', 5, { label: false });
      }
      /* 分子放大模型 */
      O2.mol(c, O2.MOL.CH4, 152, 326 + Math.sin(t * 2.4) * 3, { scale: 34, atomScale: 0.72 });
      O2.fxPill(c, 1, 'CH4', 306, 306, COL.yellow, 25, 160);
      T(c, 1, L('主要成分：甲烷（含少量乙烷）', 'Mainly Methane (+ trace ethane)'), 306, 352, COL.white, 19, 'center', false, 248);
      P(c, 1, L('常溫氣態・不易液化 → 管線輸送', 'Gas at Room Temp → Delivered by Pipe'), 251, 418, COL.teal, 20, 'center', false, 398);
    });

    /* 右卡：液化石油氣 LPG（桶裝瓦斯：丙烷 C3H8 ＋ 丁烷 C4H10） */
    const aR = ease(seg(u, 1.4, 2.3));
    O2.panel(c, 494, 94, 430, 368, { a: aR, col: 'rgba(255,128,64,0.55)' });
    T(c, aR, L('液化石油氣 LPG（桶裝瓦斯）', 'LPG (Bottled Gas Cylinder)'), 709, 128, COL.coral, 24, 'center', false, 396);

    if (aR > 0.02) {
      O2.withA(c, aR, () => {
        /* 瓦斯鋼瓶剖面（下半液態、上半氣態） */
        const cx = 594, topY = 186, w = 112, h = 186;
        /* 護圈與閥門 */
        c.strokeStyle = '#7e8c8e'; c.lineWidth = 5;
        c.strokeRect(cx - 28, topY - 22, 56, 22);
        c.fillStyle = '#d4a640'; W5.rr(c, cx - 10, topY - 16, 20, 16, 3); c.fill();
        /* 瓶身 */
        const cg = c.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
        cg.addColorStop(0, '#5a6668'); cg.addColorStop(0.5, '#96a4a6'); cg.addColorStop(1, '#4c5759');
        c.fillStyle = cg; c.strokeStyle = O2.INK; c.lineWidth = 2.5;
        W5.rr(c, cx - w / 2, topY, w, h, 28); c.fill(); c.stroke();

        /* 內部透明剖面窗 */
        c.save();
        W5.rr(c, cx - 40, topY + 20, 80, h - 40, 18); c.clip();
        c.fillStyle = '#0e221b'; c.fillRect(cx - 42, topY + 18, 84, h - 36);
        const wave = Math.sin(t * 3) * 2.5;
        c.fillStyle = 'rgba(255,168,76,0.76)';
        c.fillRect(cx - 42, topY + 86 + wave, 84, 90);
        c.fillStyle = 'rgba(255,235,190,0.75)';
        c.fillRect(cx - 42, topY + 86 + wave, 84, 2.2);
        /* 上方蒸發氣泡粒子 */
        for (let i = 0; i < 4; i++) {
          const ph = (t * 0.6 + i / 4) % 1;
          c.fillStyle = COL.yellow;
          c.beginPath(); c.arc(cx - 22 + i * 15, topY + 82 - ph * 46, 3.5, 0, TAU); c.fill();
        }
        c.restore();
        c.strokeStyle = 'rgba(246,243,234,0.45)'; c.lineWidth = 2;
        W5.rr(c, cx - 40, topY + 20, 80, h - 40, 18); c.stroke();

        /* 右側成分標示 */
        O2.fxPill(c, 1, 'C3H8 + C4H10', 790, 232, COL.yellow, 22, 212);
        T(c, 1, L('主要成分：丙烷＋丁烷', 'Mainly Propane + Butane'), 790, 278, COL.white, 19, 'center', false, 220);
        T(c, 1, L('石油分餾之石油氣加壓液化', 'Petroleum gas liquefied'), 790, 314, COL.dim, 18, 'center', false, 220);
        T(c, 1, L('上氣態・下液態共存', 'Gas above, liquid below'), 790, 348, COL.coral, 18, 'center', false, 220);

        P(c, 1, L('易加壓液化 → 裝入鋼瓶運送', 'Liquefies Under Pressure → Steel Cylinder'), 709, 418, COL.coral, 20, 'center', false, 398);
      });
    }

    O2.caption(c, ease(seg(u, 3.2, 4.0)), L('必考區分：管線「天然氣」主要是甲烷 CH₄；桶裝「液化石油氣」主要是丙烷 C₃H₈ 與丁烷 C₄H₁₀', 'Exam key: piped natural gas is mainly CH₄; bottled LPG is mainly propane C₃H₈ and butane C₄H₁₀'));
  }

  /* ── 步驟 2：打火機與卡式瓦斯罐（液態丁烷 C4H10） ── */
  function drawStep2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('2 隨身可見的液態烷類：打火機與卡式瓦斯罐（丁烷 C₄H₁₀）', '2 Visible Liquid Alkane: Lighters & Portable Canisters (Butane)'));

    /* 左半：透明打火機剖面 */
    O2.panel(c, 36, 94, 430, 368, { a: k, col: 'rgba(255,224,102,0.5)' });
    T(c, k, L('透明打火機（加壓液態丁烷）', 'Transparent Lighter (Liquid Butane)'), 251, 128, COL.yellow, 22, 'center', false, 396);

    O2.withA(c, k, () => {
      const lx = 172, ly = 214, lw = 84, lh = 176;
      /* 金屬防風罩與小藍黃火苗 */
      c.fillStyle = '#9aa8ac'; c.strokeStyle = O2.INK; c.lineWidth = 2;
      W5.rr(c, lx + 8, ly - 32, 38, 32, 5); c.fill(); c.stroke();
      c.fillStyle = '#d9534f'; W5.rr(c, lx + 48, ly - 18, 30, 16, 5); c.fill(); c.stroke();
      const fh = 32 + Math.sin(t * 14) * 3;
      W5.glow(c, lx + 27, ly - 48, 34, '#4dd2ff', 0.35);
      c.fillStyle = '#4da6ff';
      c.beginPath(); c.moveTo(lx + 18, ly - 32); c.quadraticCurveTo(lx + 27, ly - 32 - fh, lx + 36, ly - 32); c.fill();
      c.fillStyle = '#ffe066';
      c.beginPath(); c.moveTo(lx + 22, ly - 32); c.quadraticCurveTo(lx + 27, ly - 32 - fh * 0.65, lx + 32, ly - 32); c.fill();

      /* 透明塑膠機身＋內部晃動的液態丁烷 */
      c.save();
      W5.rr(c, lx, ly, lw, lh, 12); c.clip();
      c.fillStyle = 'rgba(185,232,248,0.16)'; c.fillRect(lx, ly, lw, lh);
      const slosh = Math.sin(t * 2.6) * 4;
      c.fillStyle = 'rgba(110,210,255,0.48)';
      c.beginPath();
      c.moveTo(lx, ly + 62 + slosh); c.lineTo(lx + lw, ly + 62 - slosh);
      c.lineTo(lx + lw, ly + lh); c.lineTo(lx, ly + lh); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(lx + lw / 2, ly); c.lineTo(lx + lw / 2, ly + lh); c.stroke();
      c.restore();
      c.strokeStyle = 'rgba(225,244,252,0.85)'; c.lineWidth = 2.6;
      W5.rr(c, lx, ly, lw, lh, 12); c.stroke();

      /* 丁烷碳鏈模型 */
      O2.alkaneChain(c, 4, 356, 266, 36, { atomScale: 0.56, zigzag: true });
      O2.fxPill(c, 1, 'C4H10', 356, 336, COL.yellow, 24, 150);
      T(c, 1, L('按壓減壓 → 瞬間氣化點燃', 'Press valve → vaporizes & burns'), 251, 420, COL.teal, 20, 'center', false, 396);
    });

    /* 右半：攜帶式卡式瓦斯罐 */
    const aR = ease(seg(u, 1.4, 2.3));
    O2.panel(c, 494, 94, 430, 368, { a: aR, col: 'rgba(51,204,153,0.5)' });
    T(c, aR, L('卡式瓦斯罐（火鍋攜帶爐）', 'Portable Stove Butane Canister'), 709, 128, COL.green, 22, 'center', false, 396);

    if (aR > 0.02) {
      O2.withA(c, aR, () => {
        const cx = 618, cy = 198, cw = 98, ch = 188;
        c.fillStyle = '#c8d2d0'; W5.rr(c, cx + 36, cy - 22, 26, 22, 4); c.fill();
        c.fillStyle = '#e05344'; W5.rr(c, cx, cy, cw, 38, 10); c.fill();
        c.fillStyle = '#ecefe9'; W5.rr(c, cx, cy + 32, cw, ch - 32, 10); c.fill();
        c.strokeStyle = O2.INK; c.lineWidth = 2.4; W5.rr(c, cx, cy, cw, ch, 10); c.stroke();
        W5.label(c, 'BUTANE', cx + cw / 2, cy + 72, '#d6453a', 18, 'center', true);
        O2.fx(c, 'C4H10', cx + cw / 2, cy + 104, O2.INK, 20);

        T(c, 1, L('• 丁烷沸點約 −0.5°C', '• Butane b.p. ≈ −0.5°C'), 732, 232, COL.yellow, 19, 'left', false, 180);
        T(c, 1, L('• 稍加壓即成液態', '• Liquefies easily'), 732, 274, COL.white, 19, 'left', false, 180);
        T(c, 1, L('• 遠離高溫防爆裂', '• Keep away from heat'), 732, 316, COL.coral, 19, 'left', false, 180);
        P(c, 1, L('主要成分：丁烷 C₄H₁₀', 'Main Component: Butane C₄H₁₀'), 709, 420, COL.green, 21, 'center', false, 396);
      });
    }

    O2.caption(c, ease(seg(u, 3.2, 4.0)), L('丁烷（C₄H₁₀）稍加壓就能變成液體，廣泛裝在透明打火機與卡式瓦斯罐中', 'Butane (C₄H₁₀) liquefies under modest pressure for lighters and portable stove canisters'));
  }

  /* ── 步驟 3：抗爆震能力（正庚烷＝0 vs 異辛烷＝100） ── */
  function drawStep3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('3 補充｜抗爆震指標（辛烷值）：正庚烷＝0 vs 異辛烷＝100', '3 Extra | Anti-Knock Scale: n-Heptane = 0 vs Isooctane = 100'));

    const cyc = (t * 0.9) % 1; /* 活塞循環 0..1 */
    const comp = 0.5 - 0.5 * Math.cos(cyc * TAU); /* 0 底 -> 1 頂 -> 0 底 */

    function drawEngine(cx, col, titleStr, knock, a) {
      if (a <= 0.02) return;
      O2.panel(c, cx - 214, 94, 428, 368, { a, col: W5.rgba(col, 0.55) });
      T(c, a, titleStr, cx, 128, col, 22, 'center', false, 396);

      c.save(); c.globalAlpha *= a;
      const shakeX = knock && comp > 0.68 ? Math.sin(t * 58) * 5 : 0;
      const gx = cx + shakeX, gy = 172, gw = 132, gh = 176;

      /* 汽缸外殼 */
      c.fillStyle = '#1b2c26'; c.strokeStyle = '#9fb0ad'; c.lineWidth = 4;
      W5.rr(c, gx - gw / 2, gy, gw, gh, 12); c.fill(); c.stroke();
      /* 火星塞 */
      c.fillStyle = '#ecefe9'; W5.rr(c, gx - 8, gy - 18, 16, 20, 3); c.fill();
      c.strokeStyle = COL.yellow; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(gx, gy + 2); c.lineTo(gx, gy + 10); c.stroke();

      /* 燃燒室火光 */
      const pistY = lerp(gy + 114, gy + 44, comp);
      if (knock && comp > 0.62) {
        /* 提前多點自燃爆震！ */
        W5.glow(c, gx - 28, pistY - 18, 38, COL.red, 0.72);
        W5.glow(c, gx + 26, gy + 26, 36, COL.coral, 0.72);
      } else if (!knock && comp > 0.86) {
        /* 火星塞準時點火平順推進 */
        W5.glow(c, gx, gy + 24, 58, COL.teal, 0.78);
      }

      /* 活塞與連桿 */
      c.fillStyle = '#8b999c'; c.strokeStyle = O2.INK; c.lineWidth = 2.5;
      W5.rr(c, gx - gw / 2 + 6, pistY, gw - 12, 34, 6); c.fill(); c.stroke();
      c.strokeStyle = '#6c7a7d'; c.lineWidth = 10; c.lineCap = 'round';
      c.beginPath(); c.moveTo(gx, pistY + 34); c.lineTo(gx + Math.sin(cyc * TAU) * 18, gy + gh - 8); c.stroke();
      c.restore();
    }

    drawEngine(251, COL.coral, L('正庚烷（抗爆震定為 0）', 'n-Heptane (Set at 0)'), true, k);
    P(c, k, L('壓縮時易提前自燃 → 引擎爆震！', 'Auto-ignites Early → Engine Knock!'), 251, 416, COL.coral, 20, 'center', false, 396);

    const aR = ease(seg(u, 1.2, 2.1));
    drawEngine(709, COL.green, L('異辛烷（抗爆震定為 100）', 'Isooctane (Set at 100)'), false, aR);
    P(c, aR, L('準時平順燃燒 → 抗爆震極佳！', 'Smooth Spark Burn → Knock-Free!'), 709, 416, COL.green, 20, 'center', false, 396);

    O2.caption(c, ease(seg(u, 3.0, 3.8)), L('辛烷值用來表示汽油在引擎內的「抗爆震能力」：異辛烷定為 100、正庚烷定為 0', 'Octane number rates knock resistance inside an engine: isooctane = 100, n-heptane = 0'));
  }

  /* ── 步驟 4：92、95、98 無鉛汽油與禁鉛原因 ── */
  function drawStep4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('4 加油站 92・95・98 無鉛汽油代表什麼？', '4 What Do 92, 95, and 98 Unleaded Mean at the Pump?'));

    const grades = [
      { num: '92', pct: 0.92, x: 52,  cx: 186, col: COL.teal,   t0: 0.3, eq: L('相當於 92% 異辛烷＋8% 正庚烷', 'Matches 92% isooctane + 8% heptane') },
      { num: '95', pct: 0.95, x: 346, cx: 480, col: COL.yellow, t0: 1.1, eq: L('相當於 95% 異辛烷＋5% 正庚烷', 'Matches 95% isooctane + 5% heptane') },
      { num: '98', pct: 0.98, x: 640, cx: 774, col: COL.green,  t0: 1.9, eq: L('相當於 98% 異辛烷＋2% 正庚烷', 'Matches 98% isooctane + 2% heptane') }
    ];

    grades.forEach(g => {
      const a = ease(seg(u, g.t0, g.t0 + 0.7));
      if (a <= 0.02) return;
      O2.panel(c, g.x, 96, 268, 272, { a, col: W5.rgba(g.col, 0.65) });
      c.save(); c.globalAlpha *= a;
      /* 加油牌大數字徽章 */
      W5.glow(c, g.cx, 168, 54, g.col, 0.25 + 0.08 * Math.sin(t * 3));
      c.fillStyle = g.col; W5.rr(c, g.cx - 64, 124, 128, 76, 16); c.fill();
      W5.label(c, g.num, g.cx, 162, O2.INK, 44, 'center', true);
      W5.label(c, L('無鉛汽油', 'UNLEADED'), g.cx, 224, g.col, 21);

      /* 抗爆震百分比條 */
      const bw = 224, bx = g.cx - bw / 2, by = 256;
      c.fillStyle = 'rgba(255,255,255,0.12)'; W5.rr(c, bx, by, bw, 18, 9); c.fill();
      c.fillStyle = g.col; W5.rr(c, bx, by, bw * g.pct * ease(seg(u, g.t0 + 0.3, g.t0 + 1.2)), 18, 9); c.fill();
      c.restore();

      T(c, a, g.eq, g.cx, 314, COL.white, 17, 'center', false, 244);
    });

    /* 下方無鉛環保說明橫幅 */
    const aLead = ease(seg(u, 2.8, 3.6));
    O2.panel(c, 52, 384, 856, 76, { a: aLead, col: 'rgba(255,128,64,0.55)', bg: 'rgba(23,44,36,0.92)' });
    T(c, aLead, L('為什麼叫「無鉛」？早期曾加「四乙基鉛」抗爆震，因鉛具神經毒性且汙染空氣，現已全面禁用！', 'Why “Unleaded”? Toxic tetraethyl lead was once added to stop knocking and is now banned worldwide!'), 480, 422, COL.yellow, 20, 'center', false, 824);

    O2.caption(c, ease(seg(u, 3.8, 4.6)), L('92、95、98 代表辛烷值（抗爆震能力），依愛車引擎壓縮比選用即可，不是號碼越高越高級', '92, 95 and 98 indicate knock resistance — match your engine compression ratio'));
  }

  function draw(c, s) {
    O2.backdrop(c);
    if (s.n === 1) drawStep1(c, s);
    else if (s.n === 2) drawStep2(c, s);
    else if (s.n === 3) drawStep3(c, s);
    else drawStep4(c, s);
  }

  W5.register('fuels', { canvas: 'cvs-fuels', steps: DUR, draw });
})();
