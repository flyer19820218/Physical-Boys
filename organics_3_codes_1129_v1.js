/* ==================================================================
   organics_3_codes_1129_v1.js ｜ Tab 3-1：五大常見塑膠特性與溫度地雷（cvs-codes，960×540）
   四步：1 PE 與耐熱王 PP（167°C） → 2 PVC 與 PS 保麗龍高溫地雷 → 3 PET 寶特瓶變聚酯衣 → 4 五大塑膠溫度安全尺
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O3 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, seg = W5.seg, TAU = Math.PI * 2;
  const L = O3.L, T = O3.T, P = O3.P, fin = O3.fin, withA = O3.withA;

  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 1, 0, 0.4), L('PE 與 PP 都是常見鏈狀塑膠，但耐熱本領大不同！', 'PE vs PP: Both Are Common Thermoplastics, Yet Heat Tolerance Differs!'), COL.yellow);

    /* 左：PE 聚乙烯 */
    const aL = fin(s, 1, 0.3, 0.5);
    O3.panel(c, 42, 100, 420, 358, { a: aL, col: COL.teal });
    P(c, aL, L('PE 聚乙烯', 'PE Polyethylene'), 252, 134, COL.teal, 24, 'center', false, 360);
    withA(c, aL, () => {
      /* 塑膠提袋＋牛奶桶示意 */
      c.strokeStyle = COL.teal; c.fillStyle = 'rgba(77,210,255,0.18)'; c.lineWidth = 2.6;
      W5.rr(c, 128, 206, 94, 96, 10); c.fill(); c.stroke();
      c.beginPath(); c.arc(154, 206, 14, Math.PI, 0); c.stroke();
      c.beginPath(); c.arc(196, 206, 14, Math.PI, 0); c.stroke();

      c.fillStyle = 'rgba(246,243,234,0.88)'; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
      W5.rr(c, 274, 198, 82, 104, 12); c.fill(); c.stroke();
      c.fillStyle = COL.teal; W5.rr(c, 298, 182, 34, 16, 4); c.fill(); c.stroke();

      T(c, 1, L('用途：塑膠袋、塑膠薄膜、牛奶桶', 'Uses: bags, cling film, milk jugs'), 252, 344, COL.white, 20, 'center', false, 384);
      T(c, 1, L('質地柔軟防潮，但不耐高溫沸水', 'Flexible & moisture-proof, not for boiling heat'), 252, 386, COL.dim, 19, 'center', false, 384);
    });

    /* 右：PP 聚丙烯（耐熱王 167°C） */
    const aR = fin(s, 1, 1.0, 0.5);
    O3.panel(c, 498, 100, 420, 358, { a: aR, col: COL.green });
    P(c, aR, L('PP 聚丙烯（耐熱王！）', 'PP Polypropylene (Heat Champ!)'), 708, 134, COL.green, 24, 'center', false, 384);
    withA(c, aR, () => {
      /* 熱豆漿杯＋吸管＋冒蒸氣 */
      O3.smoke(c, 668, 196, t, { a: 0.75, col: '#e2f4ff', h: 36, spread: 14, r: 6, n: 6 });
      c.fillStyle = '#f6f1df'; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(626, 204); c.lineTo(638, 304); c.lineTo(698, 304); c.lineTo(710, 204);
      c.closePath(); c.fill(); c.stroke();
      /* 吸管 */
      c.strokeStyle = COL.coral; c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath(); c.moveTo(684, 286); c.lineTo(702, 178); c.lineTo(724, 172); c.stroke();

      O3.stamp(c, L('熔點約 167°C・可蒸氣消毒', 'Melts ~167 °C · Steam-safe'), 708, 346, COL.green, seg(u, 2.2, 2.8), 1, 20, 384);
      T(c, 1, L('用途：豆漿瓶、吸管、水桶、微波盒', 'Uses: soy-milk bottles, straws, buckets'), 708, 398, COL.white, 20, 'center', false, 388);
    });

    O3.caption(c, fin(s, 1, 3.4, 0.5), L('裝熱飲、蒸氣消毒認明「PP 聚丙烯」（熔點約 167°C）最安心！', 'For hot drinks and steam sterilization, choose PP polypropylene (melting point ~167 °C)!'), COL.green);
  }

  function drawStep2(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 2, 0, 0.4), L('兩大高溫地雷：PVC 超過 60°C、PS 保麗龍 70～90°C 釋毒！', 'Two Heat Traps: PVC (>60 °C) and PS Styrofoam (70–90 °C)!'), COL.coral);

    /* 左：PVC 聚氯乙烯 */
    const aL = fin(s, 2, 0.3, 0.5);
    O3.panel(c, 42, 100, 420, 358, { a: aL, col: COL.coral });
    P(c, aL, L('PVC 聚氯乙烯', 'PVC Polyvinyl Chloride'), 252, 134, COL.coral, 24, 'center', false, 370);
    withA(c, aL, () => {
      /* 灰色水管與電線外皮 */
      c.fillStyle = '#8d9ba0'; c.strokeStyle = O3.INK; c.lineWidth = 2.6;
      W5.rr(c, 108, 212, 150, 34, 6); c.fill(); c.stroke();
      W5.rr(c, 224, 212, 34, 86, 6); c.fill(); c.stroke();
      /* 電線外皮＋銅芯 */
      c.strokeStyle = COL.coral; c.lineWidth = 12; c.lineCap = 'round';
      c.beginPath(); c.moveTo(290, 255); c.quadraticCurveTo(335, 220, 374, 255); c.stroke();
      c.strokeStyle = '#e59a54'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(374, 255); c.lineTo(396, 255); c.stroke();

      O3.smoke(c, 190, 206, t, { a: 0.65, col: '#ff8040', h: 42, spread: 16, r: 7, n: 6 });
      T(c, 1, L('用途：水管、電線外皮、玩具', 'Uses: pipes, wire insulation, toys'), 252, 336, COL.white, 20, 'center', false, 384);
      O3.stamp(c, L('⚠ > 60°C 易釋出致癌物質', '⚠ > 60 °C releases carcinogens'), 252, 396, COL.coral, seg(u, 1.8, 2.4), 1, 20, 386);
    });

    /* 右：PS 聚苯乙烯（保麗龍） */
    const aR = fin(s, 2, 1.0, 0.5);
    O3.panel(c, 498, 100, 420, 358, { a: aR, col: COL.pink });
    P(c, aR, L('PS 聚苯乙烯（發泡＝保麗龍）', 'PS Polystyrene (Styrofoam)'), 708, 134, COL.pink, 23, 'center', false, 394);
    withA(c, aR, () => {
      /* 保麗龍泡麵碗示意 */
      c.fillStyle = '#f7f6f0'; c.strokeStyle = '#7e8c88'; c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(638, 210); c.lineTo(652, 296); c.lineTo(764, 296); c.lineTo(778, 210);
      c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = COL.pink; c.lineWidth = 3;
      c.beginPath(); c.moveTo(641, 228); c.lineTo(775, 228); c.stroke();
      O3.smoke(c, 708, 206, t, { a: 0.65, col: '#f472b6', h: 44, spread: 18, r: 7, n: 6 });

      T(c, 1, L('未發泡硬而脆；發泡後即「保麗龍」', 'Hard & brittle; foamed into Styrofoam'), 708, 336, COL.white, 20, 'center', false, 390);
      O3.stamp(c, L('⚠ 70～90°C 釋出有毒物質', '⚠ 70–90 °C releases toxins'), 708, 396, COL.pink, seg(u, 2.6, 3.2), 1, 20, 386);
    });

    O3.caption(c, fin(s, 2, 3.8, 0.5), L('必考：PS 聚苯乙烯發泡＝保麗龍（70～90°C 釋毒）；PVC 超過 60°C 釋致癌物！', 'PS foamed = Styrofoam (70–90 °C toxins); PVC above 60 °C can release carcinogens!'), COL.yellow);
  }

  function drawStep3(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 3, 0, 0.4), L('PET 的華麗變身：回收寶特瓶也能抽絲紡成「聚酯纖維」衣！', 'PET Transformation: Recycled Drink Bottles Spun into Polyester Cloth!'), COL.teal);

    /* 三階段卡片：寶特瓶 → 清洗粉碎抽絲 → 聚酯纖維運動衣 */
    const st1 = fin(s, 3, 0.3, 0.5);
    O3.panel(c, 48, 122, 246, 316, { a: st1, col: COL.teal });
    T(c, st1, L('① PET 寶特瓶', '1. PET Bottles'), 171, 158, COL.teal, 23, 'center', false, 220);
    withA(c, st1, () => {
      [-38, 38].forEach((dx, i) => {
        const yy = 216 + Math.sin(t * 2.4 + i) * 4;
        c.fillStyle = 'rgba(120,215,252,0.38)'; c.strokeStyle = '#dff6ff'; c.lineWidth = 2.2;
        W5.rr(c, 171 + dx - 24, yy, 48, 108, 12); c.fill(); c.stroke();
        c.fillStyle = COL.green; W5.rr(c, 171 + dx - 11, yy - 16, 22, 16, 3); c.fill();
      });
      T(c, 1, L('輕巧透明裝冷飲', 'Clear drink bottles'), 171, 386, COL.white, 20, 'center', false, 220);
    });

    const a1 = ease(seg(u, 1.3, 2.0));
    if (a1 > 0.02) W5.arrow(c, 304, 280, lerp(304, 352, a1), 280, COL.yellow, 5, 15);

    const st2 = fin(s, 3, 1.6, 0.5);
    O3.panel(c, 358, 122, 244, 316, { a: st2, col: COL.yellow });
    T(c, st2, L('② 粉碎熔融抽絲', '2. Melt & Spin'), 480, 158, COL.yellow, 23, 'center', false, 220);
    withA(c, st2, () => {
      /* 噴絲頭與細絲 */
      c.fillStyle = '#8a999e'; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
      W5.rr(c, 424, 196, 112, 28, 6); c.fill(); c.stroke();
      c.strokeStyle = COL.yellow; c.lineWidth = 2.4;
      for (let i = -3; i <= 3; i++) {
        c.beginPath();
        c.moveTo(480 + i * 13, 224);
        c.quadraticCurveTo(480 + i * 8 + Math.sin(t * 5 + i) * 4, 284, 480 + i * 5, 342);
        c.stroke();
      }
      T(c, 1, L('熱塑性熔化再拉成絲', 'Remelted & drawn into yarn'), 480, 386, COL.white, 19, 'center', false, 224);
    });

    const a2 = ease(seg(u, 2.7, 3.4));
    if (a2 > 0.02) W5.arrow(c, 610, 280, lerp(610, 658, a2), 280, COL.green, 5, 15);

    const st3 = fin(s, 3, 3.0, 0.5);
    O3.panel(c, 666, 122, 246, 316, { a: st3, col: COL.green });
    T(c, st3, L('③ 聚酯纖維環保衣', '3. Polyester Jersey'), 789, 158, COL.green, 23, 'center', false, 226);
    withA(c, st3, () => {
      /* T-shirt 圖示 */
      const sy = 268 + Math.sin(t * 2.2) * 3;
      c.fillStyle = '#33cc99'; c.strokeStyle = O3.INK; c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(754, sy - 54); c.lineTo(720, sy - 24); c.lineTo(736, sy - 4);
      c.lineTo(750, sy - 16); c.lineTo(750, sy + 56); c.lineTo(828, sy + 56);
      c.lineTo(828, sy - 16); c.lineTo(842, sy - 4); c.lineTo(858, sy - 24);
      c.lineTo(824, sy - 54);
      c.quadraticCurveTo(789, sy - 36, 754, sy - 54);
      c.closePath(); c.fill(); c.stroke();
      T(c, 1, L('強韌快乾・資源再生', 'Tough, quick-dry & recycled'), 789, 386, COL.white, 19, 'center', false, 226);
    });

    O3.caption(c, fin(s, 3, 4.2, 0.5), L('寶特瓶（PET）和運動衣的「聚酯纖維」，其實是同一家族的聚酯聚合物！', 'PET drink bottles and polyester sportswear belong to the exact same polyester family!'), COL.green);
  }

  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 4, 0, 0.4), L('一張溫度安全尺，記牢常見塑膠的耐熱界線！', 'One Temperature Scale to Master Every Plastic Limit!'), COL.yellow);

    const barK = ease(seg(u, 0.4, 3.6));
    const x0 = 90, x1 = 870, yBar = 266;

    /* 溫度軌道背景 */
    c.fillStyle = 'rgba(11,26,21,0.9)'; c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 2.5;
    W5.rr(c, x0, yBar - 16, x1 - x0, 32, 16); c.fill(); c.stroke();

    /* 漸層水銀柱 */
    const gw = (x1 - x0 - 8) * barK;
    if (gw > 4) {
      const g = c.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, '#4dd2ff');
      g.addColorStop(0.35, '#ffe066');
      g.addColorStop(0.68, '#ff8040');
      g.addColorStop(1, '#33cc99');
      c.fillStyle = g;
      W5.rr(c, x0 + 4, yBar - 12, gw, 24, 12); c.fill();
    }

    const stops = [
      { u: 0.04, deg: '25°C',     top: true,  title: L('常溫冷飲', 'Room temp'),    sub: L('PET 寶特瓶・PE 袋安全', 'PET & PE safe'), col: COL.teal,   t0: 0.5 },
      { u: 0.28, deg: '60°C',     top: false, title: L('PVC 警戒線', 'PVC limit'),  sub: L('超過易釋出致癌物 ✕', 'Releases carcinogens ✕'), col: COL.coral, t0: 1.2 },
      { u: 0.52, deg: '70–90°C',  top: true,  title: L('PS 保麗龍警戒', 'PS Styrofoam'), sub: L('變形並釋出有毒物 ✕', 'Deforms & toxins ✕'), col: COL.pink,  t0: 1.9 },
      { u: 0.74, deg: '100°C',    top: false, title: L('沸水與水蒸氣', 'Boiling steam'), sub: L('一般塑膠易軟化變形', 'Most plastics soften'), col: COL.yellow, t0: 2.6 },
      { u: 0.96, deg: '167°C',    top: true,  title: L('PP 聚丙烯熔點', 'PP melting pt'), sub: L('耐熱王！可蒸氣消毒 ✔', 'Steam-sterilizable ✔'), col: COL.green, t0: 3.3 }
    ];

    stops.forEach((st, i) => {
      const sx = lerp(x0, x1, st.u);
      const a = fin(s, 4, st.t0, 0.45);
      const pulse = Math.sin(t * 3 + i) * 2;
      withA(c, a, () => {
        const cy = st.top ? 148 + pulse : 384 + pulse;
        c.strokeStyle = st.col; c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(sx, yBar + (st.top ? -18 : 18));
        c.lineTo(sx, cy + (st.top ? 46 : -46));
        c.stroke();
        c.fillStyle = st.col;
        c.beginPath(); c.arc(sx, yBar, 9, 0, TAU); c.fill();

        const cw = 196, cx = Math.max(24 + cw / 2, Math.min(936 - cw / 2, sx));
        O3.panel(c, cx - cw / 2, cy - 44, cw, 88, { col: st.col, bg: 'rgba(17,38,31,0.94)', r: 12 });
        T(c, 1, st.deg + ' ' + st.title, cx, cy - 16, st.col, 19, 'center', false, cw - 16);
        T(c, 1, st.sub, cx, cy + 18, COL.white, 17, 'center', false, cw - 16);
      });
    });

    O3.caption(c, fin(s, 4, 4.0, 0.5), L('考前必背：PVC >60°C 危險、PS 保麗龍 70–90°C 危險、PP 熔點 167°C 耐蒸氣！', 'Remember: PVC >60 °C hazard, PS foam 70–90 °C hazard, PP melts at 167 °C (steam-safe)!'), COL.yellow);
  }

  W5.register('codes', {
    canvas: 'cvs-codes',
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
