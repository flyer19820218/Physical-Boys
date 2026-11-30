/* ==================================================================
   organics_3_manmade_1129_v1.js ｜ Tab 4-2：人造纖維（再生 vs 合成）（cvs-manmade，960×540）
   四步：1 再生纖維（植物纖維再製嫘縈） → 2 合成纖維（石化聚合耐綸、聚酯） → 3 吸水性 vs 強韌抗皺實測 → 4 四大纖維特性收束
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O3 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, seg = W5.seg, TAU = Math.PI * 2;
  const L = O3.L, T = O3.T, P = O3.P, fin = O3.fin, withA = O3.withA;

  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 1, 0, 0.4), L('再生纖維（嫘縈、醋酸纖維）：把天然植物纖維溶解後再抽成絲！', 'Regenerated Fibers (Rayon & Acetate): Plant Cellulose Dissolved & Respun!'), COL.yellow);

    /* 左：木漿植物纖維 */
    const a1 = fin(s, 1, 0.3, 0.5);
    O3.panel(c, 42, 118, 250, 320, { a: a1, col: COL.green });
    P(c, a1, L('① 原料：植物纖維', '1. Plant Cellulose'), 167, 152, COL.green, 21, 'center', false, 226);
    withA(c, a1, () => {
      for (let i = 0; i < 4; i++) {
        O3.hexGlucose(c, 114 + i * 36, 254 + Math.sin(t * 2 + i) * 4, 15, '#9ce89e');
        if (i > 0) O3.bond(c, 114 + (i - 1) * 36, 254, 114 + i * 36, 254, { col: COL.green, lw: 4 });
      }
      T(c, 1, L('木材紙漿或棉絨（纖維素）', 'Wood pulp / short cotton fibers'), 167, 344, COL.white, 19, 'center', false, 224);
      T(c, 1, L('天然短纖維較粗糙', 'Short raw plant fibers'), 167, 386, COL.dim, 18, 'center', false, 224);
    });

    const k1 = ease(seg(u, 1.2, 1.9));
    if (k1 > 0.02) W5.arrow(c, 300, 278, lerp(300, 348, k1), 278, COL.yellow, 5, 14);

    /* 中：化學處理溶解抽絲 */
    const a2 = fin(s, 1, 1.5, 0.5);
    O3.panel(c, 355, 118, 250, 320, { a: a2, col: COL.yellow });
    P(c, a2, L('② 化學藥劑處理抽絲', '2. Chemical Spinning'), 480, 152, COL.yellow, 20, 'center', false, 230);
    withA(c, a2, () => {
      O3.beaker(c, 480, 312, 128, 108, { level: 0.68, liq: 'rgba(255,224,102,0.42)', wob: 2.5, phase: t * 3 });
      c.strokeStyle = '#fff5b8'; c.lineWidth = 2.6;
      for (let i = -2; i <= 2; i++) {
        c.beginPath(); c.moveTo(480 + i * 12, 312); c.lineTo(480 + i * 8, 366); c.stroke();
      }
      T(c, 1, L('溶解重排再噴絲凝固', 'Dissolved & extruded into threads'), 480, 396, COL.white, 19, 'center', false, 228);
    });

    const k2 = ease(seg(u, 2.5, 3.2));
    if (k2 > 0.02) W5.arrow(c, 612, 278, lerp(612, 660, k2), 278, COL.teal, 5, 14);

    /* 右：嫘縈（人造絲） */
    const a3 = fin(s, 1, 2.8, 0.5);
    O3.panel(c, 668, 118, 250, 320, { a: a3, col: COL.teal });
    P(c, a3, L('③ 嫘縈・醋酸纖維', '3. Rayon & Acetate'), 793, 152, COL.teal, 21, 'center', false, 228);
    withA(c, a3, () => {
      O3.swatch(c, 793, 252 + Math.sin(t * 2.2) * 3, 148, 72, '#bfe8ff');
      T(c, 1, L('✔ 成分仍是「纖維素」', '✔ Still cellulose inside!'), 793, 336, COL.yellow, 20, 'center', false, 232);
      T(c, 1, L('吸水性佳、易染色、似絲柔順', 'Absorbent, dyes well, silky feel'), 793, 384, COL.white, 18, 'center', false, 232);
    });

    O3.caption(c, fin(s, 1, 4.0, 0.5), L('必考：嫘縈雖然屬於「人造纖維（再生纖維）」，但原料來自植物，燃燒一樣有燒紙味！', 'Exam key: Rayon is man-made (regenerated), yet its cellulose core still smells like burning paper!'), COL.yellow);
  }

  function drawStep2(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 2, 0, 0.4), L('合成纖維（耐綸、達克綸／聚酯、奧綸）：完全由石油化學小分子合成！', 'Synthetic Fibers (Nylon, Polyester, Orlon): Polymerized from Petrochemicals!'), COL.teal);

    /* 左：石油石化原料 */
    const a1 = fin(s, 2, 0.3, 0.5);
    O3.panel(c, 44, 112, 290, 332, { a: a1, col: COL.coral });
    P(c, a1, L('原料：石油化學製品', 'Petrochemical Monomers'), 189, 148, COL.coral, 21, 'center', false, 266);
    withA(c, a1, () => {
      /* 油桶示意 */
      c.fillStyle = '#38464c'; c.strokeStyle = COL.coral; c.lineWidth = 2.6;
      W5.rr(c, 134, 198, 110, 132, 12); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(134, 240); c.lineTo(244, 240); c.moveTo(134, 286); c.lineTo(244, 286); c.stroke();
      T(c, 1, 'OIL', 189, 263, COL.coral, 24, 'center', true);
      T(c, 1, L('完全不靠農牧植物與動物', 'Zero plant or animal raw fiber'), 189, 384, COL.white, 19, 'center', false, 266);
    });

    const k = ease(seg(u, 1.1, 1.9));
    if (k > 0.02) W5.arrow(c, 344, 278, lerp(344, 404, k), 278, COL.teal, 5.5, 16);

    /* 右：三大合成纖維代表 */
    const a2 = fin(s, 2, 1.5, 0.5);
    O3.panel(c, 414, 112, 502, 332, { a: a2, col: COL.teal });
    P(c, a2, L('三大合成纖維代表（熱塑性高分子）', 'Major Synthetic Fibers (Thermoplastic)'), 665, 148, COL.teal, 22, 'center', false, 470);

    const syns = [
      [L('耐綸（Nylon，尼龍）', 'Nylon'), L('人類最早合成的纖維！強韌耐磨（絲襪、降落傘、釣魚線）', 'First synthetic fiber ever made — super tough & wear-resistant'), COL.yellow],
      [L('聚酯纖維（達克綸 Dacron）', 'Polyester (Dacron)'), L('抗皺挺拔、快乾不縮水（運動衣、襯衫；與寶特瓶同族）', 'Crease-free, shrink-proof & quick-drying sportswear'), COL.teal],
      [L('壓克力纖維（奧綸 Orlon）', 'Acrylic (Orlon)'), L('蓬鬆保暖似羊毛，俗稱「人造羊毛」（毛線衣、毛毯）', 'Fluffy and warm like wool ("synthetic wool" sweaters)'), COL.pink]
    ];
    syns.forEach((it, i) => {
      const ia = fin(s, 2, 2.0 + i * 0.6, 0.45);
      const yy = 212 + i * 74 + Math.sin(t * 2.2 + i) * 1.5;
      O3.panel(c, 436, yy - 26, 458, 60, { a: ia, col: it[2], bg: 'rgba(11,26,21,0.78)', r: 10, lw: 1.6 });
      T(c, ia, it[0], 452, yy - 6, it[2], 21, 'left', false, 424);
      T(c, ia, it[1], 452, yy + 18, COL.white, 17, 'left', false, 430);
    });

    O3.caption(c, fin(s, 2, 4.0, 0.5), L('合成纖維便宜、強韌不易破、不變形、不縮水，但最大弱點是「吸水性差」！', 'Synthetic fibers are cheap, tough, and shrink-proof — their main weakness is poor water absorption!'), COL.yellow);
  }

  function drawStep3(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 3, 0, 0.4), L('實測對決：合成纖維「不易吸水、悶汗」，卻「強韌抗皺不縮水」！', 'Lab Test: Synthetic Fibers Repel Water, Yet Excel in Strength & Shape!'), COL.yellow);

    /* 左：滴水吸水性對照 */
    const aL = fin(s, 3, 0.3, 0.5);
    O3.panel(c, 42, 106, 420, 350, { a: aL, col: COL.teal });
    P(c, aL, L('💧 吸水性測試', '💧 Water Absorption Test'), 252, 138, COL.teal, 22, 'center', false, 380);
    withA(c, aL, () => {
      /* 上：棉／嫘縈吸水攤平 */
      O3.swatch(c, 252, 224, 260, 44, '#f2efe6');
      const sp = 0.5 + 0.5 * Math.sin(t * 2.4);
      c.fillStyle = 'rgba(77,210,255,0.52)';
      c.beginPath(); c.ellipse(252, 224, 54 + 28 * sp, 16, 0, 0, TAU); c.fill();
      T(c, 1, L('棉／麻／嫘縈：迅速吸水透氣 ✔', 'Cotton / Rayon: absorbs fast ✔'), 252, 268, COL.green, 19, 'center', false, 380);

      /* 下：合成纖維水珠圓滾滾不滲入 */
      O3.swatch(c, 252, 356, 260, 44, '#6aa6dc');
      [-55, 0, 55].forEach((dx, i) => {
        const wob = Math.sin(t * 3.5 + i) * 2;
        W5.ball(c, 252 + dx, 326 + wob, 12, '#7ce0ff');
      });
      T(c, 1, L('合成纖維：水珠停在表面・吸水性差 ✕', 'Synthetics: water beads up · poor absorbency ✕'), 252, 404, COL.coral, 19, 'center', false, 392);
    });

    /* 右：拉力與防皺不縮水測試 */
    const aR = fin(s, 3, 1.0, 0.5);
    O3.panel(c, 498, 106, 420, 350, { a: aR, col: COL.green });
    P(c, aR, L('💪 強韌・不縮水・耐酸鹼測試', '💪 Toughness & Shrink Test'), 708, 138, COL.green, 22, 'center', false, 386);
    withA(c, aR, () => {
      const pull = Math.sin(t * 3) * 10;
      const w = 186 + pull;
      O3.swatch(c, 708, 240, w, 58, '#5eb8e8');
      O3.pullClamp(c, 708 - w / 2, 240, -1, COL.yellow, { h: 42, arrowLen: 38 });
      O3.pullClamp(c, 708 + w / 2, 240, +1, COL.yellow, { h: 42, arrowLen: 38 });

      T(c, 1, L('✔ 便宜、強韌不易破損', '✔ Inexpensive & tear-resistant'), 708, 324, COL.green, 21, 'center', false, 380);
      T(c, 1, L('✔ 不變形、不易皺、洗後不縮水', '✔ Keeps shape, wrinkle-free, no shrinking'), 708, 364, COL.white, 20, 'center', false, 386);
      O3.stamp(c, L('常與棉混紡（結合吸汗＋挺拔）', 'Often blended with cotton!'), 708, 414, COL.yellow, seg(u, 2.6, 3.2), 1, 19, 384);
    });

    O3.caption(c, fin(s, 3, 3.8, 0.5), L('日常衣服常寫「65% 聚酯纖維＋35% 棉」混紡，同時兼顧棉的吸汗與合成纖維的不皺耐穿！', '65% polyester / 35% cotton blends combine cotton comfort with synthetic durability!'), COL.green);
  }

  function drawStep4(c, s) {
    const t = s.t;
    O3.titlePill(c, fin(s, 4, 0, 0.4), L('四大衣料纖維關鍵性質一張圖收束！', 'Four Textile Fiber Families at a Glance!'), COL.yellow);

    const cols = [
      { x: 34,  col: COL.green,  h: L('植物纖維', 'Plant'),       r1: L('棉、麻', 'Cotton, linen'),       r2: L('成分：纖維素', 'Cellulose'),     r3: L('易吸水・透氣', 'Absorbs well'),   r4: L('燃燒：燒紙味', 'Paper smell') },
      { x: 264, col: COL.coral,  h: L('動物纖維', 'Animal'),      r1: L('蠶絲、羊毛', 'Silk, wool'),     r2: L('成分：蛋白質', 'Protein'),       r3: L('保暖・不耐鹼！', 'Warm · No alkali!'), r4: L('燃燒：燒羽毛味', 'Feather smell') },
      { x: 494, col: COL.yellow, h: L('再生纖維', 'Regenerated'), r1: L('嫘縈、醋酸纖維', 'Rayon, acetate'), r2: L('植物纖維再製', 'Treated cellulose'), r3: L('易吸水・易染色', 'Absorbent & dyes'), r4: L('燃燒：燒紙味', 'Paper smell') },
      { x: 724, col: COL.teal,   h: L('合成纖維', 'Synthetic'),   r1: L('耐綸、聚酯', 'Nylon, polyester'), r2: L('石化原料合成', 'Petrochemicals'), r3: L('強韌・吸水性差', 'Tough · Low water'), r4: L('熔化捲縮硬黑球', 'Melts to hard bead') }
    ];

    cols.forEach((cl, i) => {
      const a = fin(s, 4, 0.25 + i * 0.35, 0.45);
      const dy = Math.sin(t * 2 + i) * 2;
      O3.panel(c, cl.x, 102 + dy, 202, 356, { a, col: cl.col });
      P(c, a, cl.h, cl.x + 101, 136 + dy, cl.col, 22, 'center', false, 184);
      T(c, a, cl.r1, cl.x + 101, 198 + dy, COL.white, 20, 'center', false, 186);
      T(c, a, cl.r2, cl.x + 101, 258 + dy, COL.yellow, 19, 'center', false, 186);
      T(c, a, cl.r3, cl.x + 101, 318 + dy, COL.white, 19, 'center', false, 186);
      T(c, a, cl.r4, cl.x + 101, 384 + dy, cl.col, 18, 'center', false, 186);
    });

    O3.caption(c, fin(s, 4, 2.8, 0.5), L('下一頁我們就進鑑識實驗室，親眼看看這幾類布料燒起來有什麼差別！', 'Next up: step into the forensics lab to burn, waft, and pinch each fiber type!'), COL.teal);
  }

  W5.register('manmade', {
    canvas: 'cvs-manmade',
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
