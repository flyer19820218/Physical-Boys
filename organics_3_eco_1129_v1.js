/* ==================================================================
   organics_3_eco_1129_v1.js ｜ Tab 3-2：塑膠污染與生物可分解塑膠（聚乳酸 PLA）（cvs-eco，960×540）
   四步：1 百年難分解的塑膠垃圾 → 2 減塑三行動（重複用・減量・回收） → 3 玉米變聚乳酸 PLA → 4 微生物分解循環
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O3 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, TAU = Math.PI * 2;
  const L = O3.L, T = O3.T, P = O3.P, fin = O3.fin, withA = O3.withA;

  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 1, 0, 0.4), L('石化塑膠很難被微生物分解，埋在土裡數百年仍造成垃圾污染', 'Petrochemical plastics resist microbes and persist as pollution for centuries'), COL.coral);

    const decayK = ease(seg(u, 0.8, 4.5));

    /* 左：落葉果皮（天然有機物）→ 幾個月分解成養分 */
    O3.panel(c, 44, 106, 418, 350, { a: fin(s, 1, 0.3, 0.5), col: COL.green });
    P(c, 1, L('天然落葉與果皮', 'Fallen leaves & peels'), 253, 138, COL.green, 22, 'center', false, 380);
    withA(c, fin(s, 1, 0.4, 0.5), () => {
      c.fillStyle = '#3a2b1e'; W5.rr(c, 68, 290, 370, 140, 12); c.fill();
      /* 樹葉隨時間縮小分解成綠點養分 */
      const leafA = 1 - decayK * 0.82;
      c.save(); c.globalAlpha *= leafA;
      c.fillStyle = '#6dd47e'; c.strokeStyle = O3.INK; c.lineWidth = 2;
      c.beginPath(); c.ellipse(253, 250 + decayK * 45, 48 * (1 - decayK * 0.5), 24 * (1 - decayK * 0.5), -0.3, 0, TAU); c.fill(); c.stroke();
      c.restore();
      for (let i = 0; i < 10; i++) {
        W5.ball(c, 130 + i * 28, 344 + Math.sin(t * 3 + i) * 5, 5.5 * decayK + 2, COL.green);
      }
      T(c, 1, L('微生物數週～數月即可分解回歸自然', 'Microbes break them down in weeks/months'), 253, 404, COL.white, 19, 'center', false, 360);
    });

    /* 右：一般石化塑膠 → 百年完好堆積污染 */
    O3.panel(c, 498, 106, 418, 350, { a: fin(s, 1, 0.8, 0.5), col: COL.coral });
    P(c, 1, L('一般石化塑膠垃圾', 'Conventional plastic waste'), 707, 138, COL.coral, 22, 'center', false, 380);
    withA(c, fin(s, 1, 0.9, 0.5), () => {
      c.fillStyle = '#243a47'; W5.rr(c, 522, 290, 370, 140, 12); c.fill();
      /* 寶特瓶與塑膠袋在水中漂浮不爛 */
      const bob = Math.sin(t * 2.4) * 6;
      c.fillStyle = 'rgba(255,128,64,0.32)'; c.strokeStyle = COL.coral; c.lineWidth = 2.4;
      W5.rr(c, 600, 226 + bob, 74, 82, 10); c.fill(); c.stroke();
      c.fillStyle = 'rgba(77,210,255,0.36)'; c.strokeStyle = COL.teal;
      c.save(); c.translate(768, 266 - bob); c.rotate(0.35);
      W5.rr(c, -24, -46, 48, 92, 10); c.fill(); c.stroke();
      c.restore();

      O3.stamp(c, L('數百年難分解・造成環境污染', 'Lasts centuries · Severe litter'), 707, 392, COL.coral, seg(u, 2.8, 3.4), 1, 20, 366);
    });

    O3.caption(c, fin(s, 1, 4.2, 0.5), L('合成塑膠便宜耐用，但也因為太穩定而難以自然分解，造成陸地與海洋垃圾危機！', 'Because synthetic plastics resist decay, careless disposal creates long-lasting pollution!'), COL.yellow);
  }

  function drawStep2(c, s) {
    const t = s.t;
    O3.titlePill(c, fin(s, 2, 0, 0.4), L('解決塑膠垃圾問題的三把鑰匙：重複使用、垃圾減量、分類回收', 'Three Solutions: Reuse, Waste Reduction, and Sorted Recycling'), COL.green);

    const cards = [
      { x: 44,  col: COL.teal,   icon: '🥤', h: L('重複使用', 'Reuse'),    p1: L('自備環保杯、購物袋與餐具', 'Bring reusable cups, bags & cutlery'), p2: L('延長物品壽命最環保', 'Extend product life first') },
      { x: 346, col: COL.yellow, icon: '📉', h: L('垃圾減量', 'Reduce'),   p1: L('少拿一次性塑膠袋、吸管與包裝', 'Cut down single-use bags & wraps'),   p2: L('從源頭減少塑膠消耗', 'Stop waste at the source') },
      { x: 648, col: COL.green,  icon: '♻️', h: L('資源分類回收', 'Recycle'), p1: L('把鏈狀（熱塑性）塑膠洗淨分類', 'Sort clean thermoplastic items'),    p2: L('熔化再製成再生原料', 'Remelt into new products') }
    ];

    cards.forEach((cd, i) => {
      const a = fin(s, 2, 0.3 + i * 0.55, 0.5);
      const dy = Math.sin(t * 2.2 + i * 1.4) * 3;
      O3.panel(c, cd.x, 108 + dy, 268, 344, { a, col: cd.col });
      T(c, a, cd.icon, cd.x + 134, 168 + dy, COL.white, 44, 'center');
      P(c, a, cd.h, cd.x + 134, 232 + dy, cd.col, 23, 'center', false, 238);
      T(c, a, cd.p1, cd.x + 134, 306 + dy, COL.white, 20, 'center', false, 240);
      T(c, a, cd.p2, cd.x + 134, 356 + dy, COL.dim, 19, 'center', false, 240);
    });

    O3.caption(c, fin(s, 2, 2.8, 0.5), L('記住：只有「鏈狀（熱塑性）塑膠」能加熱熔化回收再製；網狀塑膠不能重塑！', 'Only chain (thermoplastic) plastics can be melted and reshaped in recycling!'), COL.yellow);
  }

  function drawStep3(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 3, 0, 0.4), L('環保生質塑膠「聚乳酸（PLA）」：從玉米澱粉變出來的塑膠！', 'Biodegradable Plastic — Polylactic Acid (PLA) Made from Plant Starch!'), COL.green);

    /* 1 玉米植物澱粉 */
    const a1 = fin(s, 3, 0.3, 0.5);
    O3.panel(c, 42, 118, 252, 322, { a: a1, col: COL.yellow });
    P(c, a1, L('① 植物澱粉（玉米）', '1. Corn Starch'), 168, 152, COL.yellow, 21, 'center', false, 228);
    withA(c, a1, () => {
      /* 玉米圖示 */
      c.fillStyle = '#ffe066'; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
      c.beginPath(); c.ellipse(168, 262 + Math.sin(t * 2) * 3, 32, 62, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#33cc99';
      c.beginPath(); c.moveTo(136, 306); c.quadraticCurveTo(118, 250, 154, 320); c.fill();
      c.beginPath(); c.moveTo(200, 306); c.quadraticCurveTo(218, 250, 182, 320); c.fill();
      T(c, 1, L('天然可再生原料', 'Renewable crop feedstock'), 168, 386, COL.white, 20, 'center', false, 224);
    });

    const k1 = ease(seg(u, 1.2, 1.9));
    if (k1 > 0.02) W5.arrow(c, 302, 278, lerp(302, 348, k1), 278, COL.yellow, 5, 14);

    /* 2 發酵成乳酸單體 */
    const a2 = fin(s, 3, 1.5, 0.5);
    O3.panel(c, 354, 118, 252, 322, { a: a2, col: COL.teal });
    P(c, a2, L('② 發酵成「乳酸」單體', '2. Lactic Acid Monomers'), 480, 152, COL.teal, 20, 'center', false, 232);
    withA(c, a2, () => {
      for (let i = 0; i < 6; i++) {
        const ax = 428 + (i % 2) * 104 + Math.sin(t * 2.6 + i) * 5;
        const ay = 224 + Math.floor(i / 2) * 52;
        W5.ball(c, ax, ay, 16, COL.teal);
      }
      T(c, 1, L('小分子有機酸單體', 'Small lactic acid units'), 480, 386, COL.white, 20, 'center', false, 224);
    });

    const k2 = ease(seg(u, 2.5, 3.2));
    if (k2 > 0.02) W5.arrow(c, 614, 278, lerp(614, 660, k2), 278, COL.green, 5, 14);

    /* 3 聚合成聚乳酸 PLA */
    const a3 = fin(s, 3, 2.8, 0.5);
    O3.panel(c, 666, 118, 252, 322, { a: a3, col: COL.green });
    P(c, a3, L('③ 聚乳酸（PLA）', '3. Polylactic Acid (PLA)'), 792, 152, COL.green, 22, 'center', false, 232);
    withA(c, a3, () => {
      /* 透明生質冷飲杯 */
      c.fillStyle = 'rgba(51,204,153,0.25)'; c.strokeStyle = '#9ef0ce'; c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(748, 212); c.lineTo(760, 324); c.lineTo(824, 324); c.lineTo(836, 212);
      c.closePath(); c.fill(); c.stroke();
      T(c, 1, 'PLA', 792, 268, COL.green, 26, 'center', true);
      T(c, 1, L('可被生物分解的環保塑膠', 'Biodegradable eco-plastic'), 792, 386, COL.yellow, 19, 'center', false, 232);
    });

    O3.caption(c, fin(s, 3, 4.0, 0.5), L('必考名詞：可被生物分解的環保塑膠代表就是「聚乳酸（PLA）」！', 'Exam favorite: The textbook biodegradable eco-plastic is Polylactic Acid (PLA)!'), COL.green);
  }

  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 4, 0, 0.4), L('聚乳酸（PLA）的自然循環：被微生物分解回二氧化碳與水', 'PLA Life Cycle: Broken Down by Microbes Back into CO₂ and H₂O'), COL.yellow);

    const cx = 480, cy = 278, rx = 275, ry = 128;
    const nodes = [
      { ang: -Math.PI / 2, col: COL.green,  title: L('🌱 玉米與植物光合作用', '🌱 Corn & Photosynthesis') },
      { ang: 0,            col: COL.teal,   title: L('🥤 聚乳酸（PLA）環保製品', '🥤 PLA Eco-Plastic Cup') },
      { ang: Math.PI / 2,  col: COL.yellow, title: L('🦠 堆肥環境微生物分解', '🦠 Microbial Breakdown') },
      { ang: Math.PI,      col: COL.coral,  title: L('💧 變成 CO₂ 與 H₂O 回歸自然', '💧 Returns as CO₂ & H₂O') }
    ];

    /* 循環橢圓虛線＋流動綠球 */
    c.save();
    c.strokeStyle = 'rgba(51,204,153,0.45)'; c.lineWidth = 4; c.setLineDash([10, 8]);
    c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, TAU); c.stroke();
    c.restore();

    for (let i = 0; i < 6; i++) {
      const a = t * 1.1 + i * TAU / 6;
      W5.ball(c, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 6.5, COL.green);
    }

    nodes.forEach((nd, i) => {
      const nx = cx + Math.cos(nd.ang) * rx;
      const ny = cy + Math.sin(nd.ang) * ry;
      const a = fin(s, 4, 0.3 + i * 0.55, 0.45);
      P(c, a, nd.title, nx, ny, nd.col, 21, 'center', false, 310);
    });

    T(c, fin(s, 4, 2.8, 0.5), L('生質循環・減少石化垃圾堆積', 'Bio-cycle · Cuts persistent plastic waste'), cx, cy, COL.white, 22, 'center', false, 340);
    O3.caption(c, fin(s, 4, 3.6, 0.5), L('雖然 PLA 可被生物分解，日常仍應優先做到「重複使用、源頭減量」！', 'Even with biodegradable PLA, reusing and reducing waste at the source always comes first!'), COL.yellow);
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
