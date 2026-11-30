/* ==================================================================
   organics_3_mono_1129_v1.js ｜ Tab 1-1：單體串成巨鏈——什麼是聚合物？（cvs-mono，960×540）
   四步：1 小分子 vs 巨分子 → 2 澱粉與纖維素（單體：葡萄糖） → 3 蛋白質（單體：胺基酸） → 4 必考陷阱快篩
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O3 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, TAU = Math.PI * 2;
  const L = O3.L, T = O3.T, P = O3.P, fin = O3.fin, withA = O3.withA;

  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 1, 0, 0.4), L('小分子只有幾顆原子；聚合物由數千個單體串成巨鏈', 'Small molecules have few atoms; polymers link thousands of monomers'), COL.yellow);

    /* 左框：小分子（非聚合物） */
    const aL = fin(s, 1, 0.3, 0.5);
    O3.panel(c, 36, 94, 420, 366, { a: aL, col: COL.coral });
    P(c, aL, L('小分子（不是聚合物）', 'Small molecules (NOT polymers)'), 246, 122, COL.coral, 22, 'center', false, 390);

    withA(c, aL, () => {
      /* 水 H2O */
      const wy = 192 + Math.sin(t * 2.2) * 5;
      O3.bond(c, 124, wy - 6, 102, wy + 14, { lw: 4.5 });
      O3.bond(c, 124, wy - 6, 146, wy + 14, { lw: 4.5 });
      O3.atom(c, 124, wy - 6, 'O', 18);
      O3.atom(c, 102, wy + 14, 'H', 13, { label: false });
      O3.atom(c, 146, wy + 14, 'H', 13, { label: false });
      O3.fx(c, 'H_2O', 124, 242, COL.white, 22, 'center');
      T(c, 1, L('3 顆原子', '3 atoms'), 124, 272, COL.dim, 19, 'center', false, 140);

      /* 二氧化碳 CO2 */
      const cy = 192 + Math.cos(t * 2.0 + 1) * 5;
      O3.bond(c, 298, cy, 342, cy, { order: 2, lw: 4 });
      O3.bond(c, 342, cy, 386, cy, { order: 2, lw: 4 });
      O3.atom(c, 298, cy, 'O', 17);
      O3.atom(c, 342, cy, 'C', 19);
      O3.atom(c, 386, cy, 'O', 17);
      O3.fx(c, 'CO_2', 342, 242, COL.white, 22, 'center');
      T(c, 1, L('3 顆原子', '3 atoms'), 342, 272, COL.dim, 19, 'center', false, 140);

      /* 葡萄糖 C6H12O6（單體小分子！） */
      const gx = 152, gy = 344 + Math.sin(t * 2.5 + 2) * 4;
      O3.hexGlucose(c, gx, gy, 28, COL.yellow, { glow: true });
      T(c, 1, L('葡萄糖 C₆H₁₂O₆', 'Glucose C₆H₁₂O₆'), 306, 332, COL.yellow, 22, 'center', false, 250);
      T(c, 1, L('24 顆原子（只是單體！）', '24 atoms (just 1 monomer!)'), 306, 366, COL.white, 20, 'center', false, 265);
    });
    O3.stamp(c, L('✕ 原子數少・非聚合物', '✕ Few atoms · Not polymer'), 246, 422, COL.coral, seg(u, 3.2, 3.7), 1, 22, 380);

    /* 右框：聚合物（巨型分子） */
    const aR = fin(s, 1, 1.2, 0.5);
    O3.panel(c, 488, 94, 436, 366, { a: aR, col: COL.green });
    P(c, aR, L('聚合物（巨大分子）', 'Polymers (giant molecules)'), 706, 122, COL.green, 22, 'center', false, 400);

    /* 迴紋針一節一節扣起來 */
    const linkK = ease(seg(u, 1.8, 4.4));
    withA(c, aR, () => {
      const cols = [COL.teal, COL.yellow, COL.pink, COL.green, COL.coral];
      for (let i = 0; i < 8; i++) {
        const sx = 540 + (i % 4) * 105 + Math.sin(i * 2.1) * 18;
        const sy = 185 + Math.floor(i / 4) * 58;
        const tx = 536 + i * 48;
        const ty = 204 + Math.sin(t * 2.6 + i * 0.7) * 9;
        const x = lerp(sx, tx, linkK), y = lerp(sy, ty, linkK);
        const rot = lerp((i % 2 ? 0.45 : -0.4), Math.cos(t * 2.6 + i * 0.7) * 0.14, linkK);
        O3.paperclip(c, x, y, 52, 24, cols[i % cols.length], rot, 1);
      }
      T(c, fin(s, 1, 2.2, 0.5), L('單體像迴紋針，用化學鍵一節節串成長鏈', 'Monomers link like paper clips via chemical bonds'), 706, 266, COL.white, 20, 'center', false, 404);

      /* 長鏈縮圖：數千～數十萬個單體 */
      const pts = [];
      const nPts = Math.max(2, Math.round(38 * ease(seg(u, 2.8, 5.2))));
      for (let i = 0; i < nPts; i++) {
        const px = 524 + i * 10;
        const py = 336 + Math.sin(i * 0.42 + t * 2.8) * 18;
        pts.push({ x: px, y: py });
      }
      if (pts.length > 1) O3.polymerChain(c, pts, COL.green, 6, { beads: true, beadStep: 2, beadR: 5 });
      T(c, fin(s, 1, 4.2, 0.5), L('數千～數十萬個單體 ➔ 數千個以上原子', 'Thousands of monomers ➔ thousands+ of atoms'), 706, 382, COL.yellow, 20, 'center', false, 408);
    });
    O3.stamp(c, L('✔ 數千單體串成聚合物', '✔ Giant chain polymer'), 706, 424, COL.green, seg(u, 5.2, 5.7), 1, 22, 390);

    O3.caption(c, fin(s, 1, 6.0, 0.5), L('記住：水、CO₂、葡萄糖、胺基酸都是小分子，絕對不是聚合物！', 'Water, CO₂, glucose and amino acids are small molecules — NOT polymers!'), COL.yellow);
  }

  function drawStep2(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 2, 0, 0.4), L('同一個單體「葡萄糖」，串出澱粉與纖維素兩種天然聚合物', 'One monomer (glucose) builds both starch and cellulose'), COL.yellow);

    /* 左側單體供應區 */
    O3.panel(c, 34, 102, 220, 354, { a: fin(s, 2, 0.2, 0.4), col: COL.yellow });
    P(c, fin(s, 2, 0.2, 0.4), L('單體：葡萄糖', 'Monomer: Glucose'), 144, 132, COL.yellow, 22, 'center', false, 198);
    withA(c, fin(s, 2, 0.4, 0.5), () => {
      for (let i = 0; i < 4; i++) {
        const gx = 98 + (i % 2) * 92;
        const gy = 212 + Math.floor(i / 2) * 86 + Math.sin(t * 2.4 + i) * 5;
        O3.hexGlucose(c, gx, gy, 24, COL.yellow, { glow: i === 0 });
      }
      O3.fx(c, 'C_6H_{12}O_6', 144, 368, COL.white, 23, 'center');
      T(c, 1, L('小分子單醣', 'Simple sugar unit'), 144, 408, COL.dim, 20, 'center', false, 190);
    });

    /* 上軌：澱粉（彎曲分支鏈） */
    const aTop = fin(s, 2, 1.0, 0.5);
    O3.panel(c, 286, 102, 638, 168, { a: aTop, col: COL.teal });
    T(c, aTop, L('澱粉（米飯・馬鈴薯・麵包）', 'Starch (rice, potato, bread)'), 312, 134, COL.teal, 23, 'left', false, 410);
    P(c, aTop, L('天然聚合物', 'Natural polymer'), 822, 134, COL.teal, 19, 'center', false, 176);

    const k1 = ease(seg(u, 1.4, 4.2));
    const n1 = Math.max(1, Math.round(10 * k1));
    withA(c, aTop, () => {
      let prev = null;
      for (let i = 0; i < n1; i++) {
        const x = 332 + i * 54;
        const y = 204 + Math.sin(i * 0.75 + t * 2.2) * 16;
        if (prev) O3.bond(c, prev.x, prev.y, x, y, { col: COL.teal, lw: 5 });
        O3.hexGlucose(c, x, y, 18, COL.yellow);
        /* 分支示意 */
        if (i === 4 && k1 > 0.6) {
          const bx = x + 24, by = y - 36 + Math.cos(t * 2.2) * 4;
          O3.bond(c, x, y, bx, by, { col: COL.teal, lw: 4 });
          O3.hexGlucose(c, bx, by, 15, COL.yellow);
        }
        prev = { x, y };
      }
      T(c, fin(s, 2, 3.2, 0.5), L('數千個葡萄糖接成彎曲分支長鏈（植物儲存能量；動物對應為肝糖）', 'Thousands of glucose units in coiled/branched chains (glycogen in animals)'), 605, 248, COL.white, 19, 'center', false, 608);
    });

    /* 下軌：纖維素（筆直成束鏈） */
    const aBot = fin(s, 2, 3.6, 0.5);
    O3.panel(c, 286, 288, 638, 168, { a: aBot, col: COL.green });
    T(c, aBot, L('纖維素（棉花・麻・植物細胞壁）', 'Cellulose (cotton, linen, cell walls)'), 312, 320, COL.green, 23, 'left', false, 430);
    P(c, aBot, L('天然聚合物', 'Natural polymer'), 822, 320, COL.green, 19, 'center', false, 176);

    const k2 = ease(seg(u, 4.0, 6.8));
    const n2 = Math.max(1, Math.round(11 * k2));
    withA(c, aBot, () => {
      for (let row = 0; row < 2; row++) {
        const baseY = 364 + row * 34 + Math.sin(t * 2.0 + row) * 2;
        for (let i = 0; i < n2; i++) {
          const x = 326 + i * 52;
          if (i > 0) O3.bond(c, x - 52, baseY, x, baseY, { col: COL.green, lw: 4.5 });
          O3.hexGlucose(c, x, baseY, 15.5, '#9be89d');
        }
      }
      T(c, fin(s, 2, 5.8, 0.5), L('葡萄糖排成筆直緊密的纖維束 ➔ 強韌、構成植物細胞壁與棉麻衣料', 'Straight, tightly packed glucose bundles ➔ tough plant fibers & cell walls'), 605, 434, COL.white, 19, 'center', false, 608);
    });

    O3.caption(c, fin(s, 2, 6.8, 0.5), L('必背：澱粉、纖維素、肝糖的單體全部都是「葡萄糖」！', 'Key fact: Starch, cellulose, and glycogen ALL have glucose as their monomer!'), COL.yellow);
  }

  function drawStep3(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 3, 0, 0.4), L('多種「胺基酸」單體串聯摺疊，構成生命體的蛋白質', 'Amino acid monomers link and fold into proteins'), COL.teal);

    /* 左：胺基酸單體池 */
    const a1 = fin(s, 3, 0.3, 0.5);
    O3.panel(c, 36, 104, 260, 350, { a: a1, col: COL.pink });
    P(c, a1, L('單體：胺基酸', 'Monomer: Amino acid'), 166, 134, COL.pink, 22, 'center', false, 232);

    const aaCols = [COL.pink, COL.teal, COL.yellow, COL.coral, COL.green];
    withA(c, a1, () => {
      for (let i = 0; i < 6; i++) {
        const ax = 104 + (i % 2) * 120 + Math.sin(t * 2.3 + i) * 5;
        const ay = 198 + Math.floor(i / 2) * 62 + Math.cos(t * 2.1 + i) * 4;
        O3.aminoBead(c, ax, ay, 19, aaCols[i % aaCols.length], { glow: true });
      }
      T(c, 1, L('含 C、H、O、N 等元素', 'Contains C, H, O, N, etc.'), 166, 378, COL.white, 20, 'center', false, 236);
      T(c, 1, L('小分子單體（非聚合物）', 'Small monomer unit'), 166, 414, COL.dim, 19, 'center', false, 236);
    });

    /* 箭頭：聚合 */
    const ak = ease(seg(u, 1.2, 2.2));
    if (ak > 0.02) {
      W5.arrow(c, 308, 275, lerp(308, 378, ak), 275, COL.yellow, 5, 16);
      T(c, ak, L('聚合', 'Link'), 343, 244, COL.yellow, 21, 'center', false, 84);
    }

    /* 右：蛋白質長鏈與立體摺疊 */
    const a2 = fin(s, 3, 1.6, 0.5);
    O3.panel(c, 390, 104, 534, 350, { a: a2, col: COL.teal });
    P(c, a2, L('天然聚合物：蛋白質', 'Natural Polymer: Protein'), 657, 134, COL.teal, 23, 'center', false, 480);

    const foldK = ease(seg(u, 2.2, 5.4));
    withA(c, a2, () => {
      const N = 18, pts = [];
      for (let i = 0; i < N; i++) {
        const q = i / (N - 1);
        /* 從水平珠串漸變成螺旋摺疊團 */
        const lx = 434 + q * 444;
        const ly = 235 + Math.sin(q * 6 + t * 2) * 10;
        const ang = q * Math.PI * 3.4 + t * 0.6;
        const rad = 32 + 68 * Math.sin(q * Math.PI);
        const fx = 656 + Math.cos(ang) * rad * 1.35;
        const fy = 258 + Math.sin(ang * 1.3) * rad * 0.72;
        pts.push({ x: lerp(lx, fx, foldK), y: lerp(ly, fy, foldK) });
      }
      for (let i = 1; i < pts.length; i++) {
        O3.bond(c, pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y, { col: '#e6f0ec', lw: 5 });
      }
      pts.forEach((p, i) => {
        O3.aminoBead(c, p.x, p.y, 14, aaCols[i % aaCols.length]);
      });

      /* 底部三個實例標籤 */
      const exA = fin(s, 3, 4.8, 0.6);
      P(c, exA, L('蠶絲', 'Silk'), 490, 392, COL.pink, 21, 'center', false, 140);
      P(c, exA, L('羊毛', 'Wool'), 656, 392, COL.yellow, 21, 'center', false, 140);
      P(c, exA, L('肌肉・酵素', 'Muscle & enzymes'), 822, 392, COL.green, 21, 'center', false, 168);
      T(c, exA, L('補充：橡膠樹採集的「天然橡膠」也是天然聚合物！', 'Also natural: natural rubber tapped from rubber trees!'), 657, 434, COL.dim, 19, 'center', false, 504);
    });

    O3.caption(c, fin(s, 3, 6.2, 0.5), L('蛋白質的單體是「胺基酸」；蠶絲、羊毛的主要成分都是蛋白質！', 'Proteins are chains of amino acids — silk and wool are both protein fibers!'), COL.teal);
  }

  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 4, 0, 0.4), L('考場一秒判別：是小分子單體，還是聚合物？', 'Exam Quick-Check: Small Molecule or Polymer?'), COL.yellow);

    const cards = [
      { x: 44,  y: 104, title: L('水 H₂O・二氧化碳 CO₂', 'Water H₂O · CO₂'), sub: L('只有 3 顆原子', 'Only 3 atoms each'), poly: false, t0: 0.8 },
      { x: 496, y: 104, title: L('葡萄糖・胺基酸', 'Glucose · Amino acid'), sub: L('構成聚合物的「小分子單體」', 'Small monomer building blocks'), poly: false, t0: 2.2 },
      { x: 44,  y: 284, title: L('澱粉・纖維素・肝糖', 'Starch · Cellulose · Glycogen'), sub: L('數千個葡萄糖串成的巨分子', 'Thousands of linked glucose units'), poly: true, t0: 3.6 },
      { x: 496, y: 284, title: L('蛋白質・塑膠・合成纖維', 'Proteins · Plastics · Synthetics'), sub: L('上千至數十萬單體連接而成', 'Thousands+ of linked monomers'), poly: true, t0: 5.0 }
    ];

    cards.forEach((cd, idx) => {
      const ca = fin(s, 4, 0.2 + idx * 0.25, 0.45);
      const col = cd.poly ? COL.green : COL.coral;
      const wob = Math.sin(t * 2.4 + idx) * 2;
      O3.panel(c, cd.x, cd.y + wob, 420, 158, { a: ca, col });
      T(c, ca, cd.title, cd.x + 24, cd.y + 42 + wob, COL.white, 25, 'left', false, 326);
      T(c, ca, cd.sub,   cd.x + 24, cd.y + 84 + wob, COL.dim, 20, 'left', false, 366);

      const sk = seg(u, cd.t0, cd.t0 + 0.45);
      O3.okBadge(c, cd.x + 382, cd.y + 42 + wob, 20, cd.poly, sk);
      O3.stamp(
        c,
        cd.poly ? L('✔ 聚合物（巨大分子）', '✔ Polymer (macromolecule)') : L('✕ 小分子（非聚合物）', '✕ Small molecule (NOT polymer)'),
        cd.x + 210, cd.y + 128 + wob, col, sk, 1, 21, 376
      );
    });

    O3.caption(c, fin(s, 4, 6.2, 0.5), L('口訣：單體（葡萄糖、胺基酸）是磚塊＝小分子；蓋好的長城（澱粉、蛋白質）才是聚合物！', 'Monomers (glucose, amino acid) are bricks; polymers (starch, protein) are the giant wall!'), COL.green);
  }

  W5.register('mono', {
    canvas: 'cvs-mono',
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
