/* ==================================================================
   organics_3_natural_1129_v1.js ｜ Tab 4-1：天然纖維（植物 vs 動物）（cvs-natural，960×540）
   四步：1 衣料纖維分類樹 → 2 植物纖維（棉、麻＝纖維素） → 3 動物纖維（蠶絲、羊毛＝蛋白質） → 4 洗滌禁忌：動物纖維不耐鹼
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O3 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, TAU = Math.PI * 2;
  const L = O3.L, T = O3.T, P = O3.P, fin = O3.fin, withA = O3.withA;

  function drawStep1(c, s) {
    const t = s.t;
    O3.titlePill(c, fin(s, 1, 0, 0.4), L('衣料纖維家族樹：先分「天然」與「人造」，底下再各分兩支！', 'Textile Fiber Family Tree: Natural vs Man-Made, Two Branches Each!'), COL.yellow);

    /* 頂層總根 */
    P(c, fin(s, 1, 0.2, 0.4), L('🧶 衣料纖維（皆為聚合物）', '🧶 Textile Fibers (All Polymers)'), 480, 116, COL.yellow, 23, 'center', false, 380);

    /* 第二層：天然纖維 vs 人造纖維 */
    const a2 = fin(s, 1, 0.7, 0.5);
    withA(c, a2, () => {
      W5.arrow(c, 420, 138, 250, 188, COL.green, 4.5, 14);
      W5.arrow(c, 540, 138, 710, 188, COL.teal, 4.5, 14);
    });
    P(c, a2, L('天然纖維', 'Natural Fibers'), 250, 212, COL.green, 23, 'center', false, 240);
    P(c, a2, L('人造纖維', 'Man-Made Fibers'), 710, 212, COL.teal, 23, 'center', false, 240);

    /* 第三層四大家族卡片 */
    const leaves = [
      { x: 34,  pX: 210, col: COL.green,  h: L('植物纖維', 'Plant'),       c1: L('成分：纖維素', 'Cellulose'),     ex: L('棉、麻', 'Cotton, linen'), t0: 1.5 },
      { x: 264, pX: 290, col: COL.coral,  h: L('動物纖維', 'Animal'),      c1: L('成分：蛋白質', 'Protein'),       ex: L('蠶絲、羊毛', 'Silk, wool'), t0: 2.0 },
      { x: 494, pX: 670, col: COL.yellow, h: L('再生纖維', 'Regenerated'), c1: L('植物纖維化學再製', 'Treated cellulose'), ex: L('嫘縈、醋酸纖維', 'Rayon, acetate'), t0: 2.5 },
      { x: 724, pX: 750, col: COL.teal,   h: L('合成纖維', 'Synthetic'),   c1: L('石化原料合成', 'Petrochemical'), ex: L('耐綸、聚酯、壓克力', 'Nylon, polyester'), t0: 3.0 }
    ];

    leaves.forEach((lf, i) => {
      const a = fin(s, 1, lf.t0, 0.45);
      const dy = Math.sin(t * 2.2 + i) * 2;
      withA(c, a, () => {
        W5.arrow(c, lf.pX, 234, lf.x + 101, 282 + dy, lf.col, 3.8, 12);
      });
      O3.panel(c, lf.x, 286 + dy, 202, 174, { a, col: lf.col });
      T(c, a, lf.h,  lf.x + 101, 322 + dy, lf.col, 22, 'center', false, 184);
      T(c, a, lf.c1, lf.x + 101, 372 + dy, COL.white, 18, 'center', false, 186);
      T(c, a, lf.ex, lf.x + 101, 422 + dy, COL.yellow, 19, 'center', false, 186);
    });

    O3.caption(c, fin(s, 1, 3.8, 0.5), L('注意：人造纖維包含「再生纖維（如嫘縈）」與「合成纖維（如耐綸、聚酯）」兩種！', 'Note: Man-made fibers include BOTH regenerated fibers (rayon) and synthetic fibers (nylon)!'), COL.yellow);
  }

  function drawStep2(c, s) {
    O3.backdrop(c, { bench: 450 });
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 2, 0, 0.4), L('植物纖維（棉、麻）：主要成分是「纖維素」，易吸水又透氣！', 'Plant Fibers (Cotton & Linen): Made of Cellulose — Absorb Water Well!'), COL.green);

    /* 左側：棉花球＋棉麻布吸水水滴 */
    withA(c, fin(s, 2, 0.3, 0.5), () => {
      /* 蓬鬆棉花朵 */
      const cx = 148, cy = 228 + Math.sin(t * 2) * 3;
      c.fillStyle = '#5c432d'; c.fillRect(cx - 4, cy + 20, 8, 56);
      [[-20, -6], [20, -6], [0, -24], [-14, 14], [14, 14]].forEach(([dx, dy]) => {
        c.fillStyle = '#f8f6ef';
        c.beginPath(); c.arc(cx + dx, cy + dy, 22, 0, TAU); c.fill();
      });
      T(c, 1, L('棉花與亞麻', 'Cotton & flax'), 148, 314, COL.green, 21, 'center', false, 180);

      /* 棉布＋水滴迅速擴散吸收 */
      O3.swatch(c, 280, 404, 230, 56, '#f2efe6');
      const dropPhase = (t * 0.65) % 1;
      if (dropPhase < 0.45) {
        const dy = lerp(280, 376, (dropPhase / 0.45) * (dropPhase / 0.45));
        c.fillStyle = '#4dd2ff';
        c.beginPath(); c.arc(280, dy, 8, 0, TAU); c.fill();
      } else {
        const sp = (dropPhase - 0.45) / 0.55;
        c.fillStyle = `rgba(77,210,255,${0.55 * (1 - sp * 0.4)})`;
        c.beginPath(); c.ellipse(280, 404, 18 + 68 * ease(sp), 14 + 8 * ease(sp), 0, 0, TAU); c.fill();
      }
      P(c, fin(s, 2, 1.4, 0.5), L('💧 水滴迅速滲透吸收！', '💧 Absorbs water quickly!'), 280, 344, COL.teal, 20, 'center', false, 260);
    });

    /* 右側放大鏡：葡萄糖串成的纖維素束 */
    O3.loupe(c, 678, 256, 134, fin(s, 2, 0.8, 0.6), cc => {
      for (let row = -1; row <= 1; row++) {
        const by = 256 + row * 42;
        for (let i = -3; i <= 3; i++) {
          const bx = 678 + i * 44;
          if (i > -3) O3.bond(cc, bx - 44, by, bx, by, { col: COL.green, lw: 4.5 });
          O3.hexGlucose(cc, bx, by, 15, '#9ce89e');
        }
      }
      /* 水分子親近纖維素 */
      for (let i = 0; i < 5; i++) {
        const wx = 600 + i * 38 + Math.sin(t * 3 + i) * 5;
        const wy = 234 + (i % 2) * 44 + Math.cos(t * 2.6 + i) * 4;
        W5.ball(cc, wx, wy, 6.5, COL.teal);
      }
    }, { from: [356, 396], rim: COL.green });

    P(c, fin(s, 2, 2.2, 0.5), L('主要成分：纖維素（單體為葡萄糖）', 'Main component: Cellulose (monomer = glucose)'), 678, 430, COL.green, 20, 'center', false, 490);
    O3.caption(c, fin(s, 2, 3.6, 0.5), L('棉T恤夏天穿起來涼爽吸汗，就是因為植物纖維（纖維素）非常容易吸水！', 'Cotton shirts feel cool and absorbent because plant cellulose readily attracts water!'), COL.yellow);
  }

  function drawStep3(c, s) {
    O3.backdrop(c, { bench: 450 });
    const t = s.t;
    O3.titlePill(c, fin(s, 3, 0, 0.4), L('動物纖維（蠶絲、羊毛）：主要成分是「蛋白質」，柔軟又保暖！', 'Animal Fibers (Silk & Wool): Made of Protein — Soft & Warm!'), COL.coral);

    withA(c, fin(s, 3, 0.3, 0.5), () => {
      /* 蠶繭與蠶絲圍巾 */
      O3.panel(c, 48, 114, 382, 152, { col: COL.pink });
      c.fillStyle = '#faf5e8'; c.strokeStyle = '#9c8f78'; c.lineWidth = 2.2;
      c.beginPath(); c.ellipse(114, 190, 32, 22, -0.3, 0, TAU); c.fill(); c.stroke();
      T(c, 1, L('蠶絲（Silk）', 'Silk'), 182, 154, COL.pink, 23, 'left', false, 230);
      T(c, 1, L('光滑柔軟、具光澤、不易起皺', 'Smooth, glossy, soft & crease-resistant'), 182, 194, COL.white, 19, 'left', false, 236);
      T(c, 1, L('保暖透氣的高級衣料', 'Warm and breathable luxury fabric'), 182, 230, COL.dim, 18, 'left', false, 236);

      /* 羊毛線球 */
      O3.panel(c, 48, 286, 382, 152, { col: COL.yellow });
      c.fillStyle = '#e8d7b9'; c.strokeStyle = '#78664c'; c.lineWidth = 2.4;
      c.beginPath(); c.arc(114, 362, 34, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = '#998262'; c.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        c.beginPath(); c.arc(114, 362, 28, i * 0.5, i * 0.5 + 1.1); c.stroke();
      }
      T(c, 1, L('羊毛（Wool）', 'Wool'), 182, 326, COL.yellow, 23, 'left', false, 230);
      T(c, 1, L('捲曲蓬鬆留住空氣、保暖性極佳', 'Crimped & fluffy — traps air for warmth'), 182, 366, COL.white, 19, 'left', false, 236);
      T(c, 1, L('有彈性且容易染色', 'Elastic and easy to dye'), 182, 402, COL.dim, 18, 'left', false, 236);
    });

    /* 放大鏡：胺基酸串成的蛋白質鏈 */
    const aaCols = [COL.pink, COL.yellow, COL.teal, COL.coral, COL.green];
    O3.loupe(c, 686, 256, 134, fin(s, 3, 0.9, 0.6), cc => {
      for (let r = -1; r <= 1; r++) {
        const pts = [];
        for (let i = 0; i <= 9; i++) {
          pts.push({
            x: 560 + i * 28,
            y: 256 + r * 44 + Math.sin(i * 0.9 + t * 2.5 + r) * 10
          });
        }
        for (let i = 1; i < pts.length; i++) {
          O3.bond(cc, pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y, { col: '#e8f0ec', lw: 4.5 });
        }
        pts.forEach((p, i) => O3.aminoBead(cc, p.x, p.y, 11, aaCols[(i + r + 5) % aaCols.length]));
      }
    }, { from: [430, 276], rim: COL.coral });

    P(c, fin(s, 3, 2.2, 0.5), L('主要成分：蛋白質（單體為胺基酸）', 'Main component: Protein (monomer = amino acid)'), 686, 430, COL.coral, 20, 'center', false, 490);
    O3.caption(c, fin(s, 3, 3.6, 0.5), L('蠶絲和羊毛跟我們的頭髮一樣都是「蛋白質」，燃燒時也會有燒羽毛／頭髮味！', 'Like human hair, silk and wool are made of protein — and smell like burnt hair when burned!'), COL.yellow);
  }

  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 4, 0, 0.4), L('洗衣必考陷阱：動物纖維（蛋白質）不耐鹼，不可用鹼性肥皂洗！', 'Laundry Exam Alert: Animal Protein Fibers Are Damaged by Alkali!'), COL.coral);

    const dmgK = ease(seg(u, 1.2, 4.2));

    /* 左盆：棉衫泡鹼性肥皂水 → 完好 */
    const aL = fin(s, 4, 0.3, 0.5);
    O3.panel(c, 42, 104, 420, 354, { a: aL, col: COL.green });
    P(c, aL, L('植物纖維（棉衫）＋ 鹼性肥皂水', 'Cotton Shirt + Alkaline Soap'), 232, 136, COL.green, 20, 'center', false, 344);
    withA(c, aL, () => {
      O3.beaker(c, 252, 378, 220, 152, { level: 0.72, liq: 'rgba(182,156,255,0.34)', wob: 2.5, phase: t * 3 });
      O3.swatch(c, 252, 314 + Math.sin(t * 2.2) * 3, 126, 62, '#f2efe6');
      T(c, 1, L('纖維素較耐弱鹼 ➔ 布料完好無損', 'Cellulose resists mild alkali ➔ intact'), 252, 420, COL.green, 20, 'center', false, 392);
      O3.okBadge(c, 432, 136, 17, true, seg(u, 2.2, 2.7));
    });

    /* 右盆：羊毛衣泡鹼性肥皂水 → 蛋白質分解受損縮水！ */
    const aR = fin(s, 4, 0.8, 0.5);
    O3.panel(c, 498, 104, 420, 354, { a: aR, col: COL.coral });
    P(c, aR, L('動物纖維（羊毛／蠶絲）＋ 鹼性肥皂', 'Wool / Silk + Alkaline Soap'), 688, 136, COL.coral, 20, 'center', false, 344);
    withA(c, aR, () => {
      O3.beaker(c, 708, 378, 220, 152, { level: 0.72, liq: 'rgba(182,156,255,0.42)', wob: 3, phase: t * 4 });
      /* 羊毛縮水變形＋斷裂毛屑 */
      const swW = lerp(126, 78, dmgK), swH = lerp(62, 40, dmgK);
      O3.swatch(c, 708, 316 + Math.sin(t * 4) * 3, swW, swH, W5.mix('#e8d7b9', '#9c8669', dmgK), { rot: dmgK * 0.14 });
      if (dmgK > 0.3) {
        for (let i = 0; i < 6; i++) {
          W5.ball(c, 645 + i * 25 + Math.sin(t * 3 + i) * 6, 280 + (i % 2) * 66, 4, COL.pink);
        }
      }
      O3.stamp(c, L('✕ 蛋白質不耐鹼・變硬受損！', '✕ Protein damaged by alkali!'), 708, 418, COL.coral, seg(u, 2.8, 3.4), 1, 20, 390);
      O3.okBadge(c, 888, 136, 17, false, seg(u, 2.8, 3.3));
    });

    O3.caption(c, fin(s, 4, 4.0, 0.5), L('羊毛毛衣與蠶絲衣物含有蛋白質「不耐鹼」，清洗時應改用中性洗劑！', 'Wool and silk are proteins that alkali damages — wash them gently with neutral detergent!'), COL.yellow);
  }

  W5.register('natural', {
    canvas: 'cvs-natural',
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
