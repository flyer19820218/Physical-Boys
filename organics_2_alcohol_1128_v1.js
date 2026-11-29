/* ==================================================================
   organics_2_alcohol_1128_v1.js ｜ 醇類（−OH）：不解離的中性有機物（cvs-alcohol，960×540）
   四步：1 官能基 −OH → 2 溶於水卻不解離 → 3 甲醇與變性酒精 → 4 75% 酒精殺菌最佳
   純函式 draw(c, s)，確定性時間軸，無 Math.random。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O2 === 'undefined') return;

  const COL = W5.COL, TAU = Math.PI * 2;
  const clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp, seg = W5.seg, hash = W5.hash;
  const L = O2.L, T = O2.T, P = O2.P;
  const DUR = [10, 10, 10, 10];

  /* ── 步驟 1：醇類通式 CₙH₂ₙ₊₁OH 與 −OH 官能基（對比鹼性 OH⁻） ── */
  function drawStep1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('1 醇類（CₙH₂ₙ₊₁OH）：含有共價結合的「−OH 官能基」', '1 Alcohols (CₙH₂ₙ₊₁OH): Covalent “−OH” Functional Group'));

    /* 左大面板：甲醇與乙醇分子，圈出 −OH */
    O2.panel(c, 36, 94, 588, 368, { a: k, col: 'rgba(77,210,255,0.55)' });
    T(c, k, L('碳氫鏈末端接上 −OH（醇基／羥基）', 'Carbon Chain Attached to −OH (Hydroxyl Group)'), 330, 126, COL.teal, 22, 'center', false, 548);

    const bob = Math.sin(t * 2.3) * 3;
    O2.withA(c, k, () => {
      /* 甲醇 CH3OH */
      O2.mol(c, O2.MOL.CH3OH, 168, 238 + bob, {
        scale: 38, atomScale: 0.74,
        glowAtom: i => (i === 1 || i === 2) ? COL.teal : null
      });
      c.save(); c.strokeStyle = COL.teal; c.lineWidth = 2.6; c.setLineDash([6, 4]);
      W5.rr(c, 174, 206 + bob, 78, 66, 18); c.stroke(); c.restore();
      O2.fx(c, 'CH3OH', 176, 326, COL.yellow, 24);
      T(c, 1, L('甲醇（1 個碳）', 'Methanol (1 C)'), 176, 358, COL.white, 20);

      /* 乙醇 C2H5OH */
      O2.mol(c, O2.MOL.C2H5OH, 446, 238 - bob, {
        scale: 38, atomScale: 0.74,
        glowAtom: i => (i === 2 || i === 3) ? COL.teal : null
      });
      c.save(); c.strokeStyle = COL.teal; c.lineWidth = 2.6; c.setLineDash([6, 4]);
      W5.rr(c, 470, 206 - bob, 82, 66, 18); c.stroke(); c.restore();
      O2.fx(c, 'C2H5OH', 456, 326, COL.yellow, 24);
      T(c, 1, L('乙醇（2 個碳，俗稱酒精）', 'Ethanol (2 C, alcohol)'), 456, 358, COL.white, 20, 'center', false, 250);

      O2.fxPill(c, ease(seg(u, 1.2, 2.0)), 'CnH_{2n+1}OH', 330, 418, COL.teal, 25, 280);
    });

    /* 右面板：必考迷思破解（−OH ≠ 鹼性 OH⁻ 離子！） */
    const aR = ease(seg(u, 2.0, 2.9));
    O2.panel(c, 640, 94, 284, 368, { a: aR, col: 'rgba(255,128,64,0.55)' });
    T(c, aR, L('⚠️ 別被化學式騙了！', '⚠️ Classic Exam Trap!'), 782, 128, COL.coral, 22, 'center', false, 256);

    if (aR > 0.02) {
      O2.withA(c, aR, () => {
        /* NaOH 離子對照 */
        O2.panel(c, 658, 156, 248, 128, { bg: 'rgba(11,26,21,0.7)', col: 'rgba(246,243,234,0.18)', r: 12 });
        T(c, 1, L('氫氧化鈉 NaOH（無機鹼）', 'NaOH (Inorganic Base)'), 782, 178, COL.dim, 18, 'center', false, 232);
        /* Na+ 與 OH- 分開漂浮 */
        c.fillStyle = '#9aa8ac'; c.beginPath(); c.arc(722, 228, 18, 0, TAU); c.fill();
        W5.label(c, 'Na⁺', 722, 228, O2.INK, 16, 'center', true);
        O2.atom(c, 812, 228, 'O', 17, {});
        O2.atom(c, 836, 228, 'H', 12, { charge: -1 });
        T(c, 1, L('會解離出 OH⁻ → 鹼性', 'Splits into OH⁻ → Alkaline'), 782, 266, COL.coral, 18, 'center', false, 236);

        /* 乙醇 −OH 緊緊拉住碳 */
        O2.panel(c, 658, 298, 248, 144, { bg: 'rgba(11,26,21,0.7)', col: 'rgba(51,204,153,0.45)', r: 12 });
        T(c, 1, L('乙醇 C₂H₅OH（醇類）', 'Ethanol C₂H₅OH (Alcohol)'), 782, 322, COL.green, 18, 'center', false, 232);
        O2.bond(c, 742, 366, 788, 366, { lw: 6, col: COL.yellow });
        O2.bond(c, 788, 366, 822, 366, { lw: 5 });
        O2.atom(c, 742, 366, 'C', 17, {});
        O2.atom(c, 788, 366, 'O', 16, {});
        O2.atom(c, 822, 366, 'H', 12, {});
        T(c, 1, L('−OH 不解離 → 中性！', '−OH Stays Bound → Neutral!'), 782, 418, COL.green, 20, 'center', false, 236);
      });
    }

    O2.caption(c, ease(seg(u, 3.6, 4.4)), L('醇類的 −OH 與碳緊密結合，不是鹼性的氫氧根離子（OH⁻），千萬別當成鹼！', 'An alcohol’s −OH is covalently bound to carbon — NOT an alkaline OH⁻ ion!'));
  }

  /* ── 步驟 2：小分子醇易溶於水，但不解離、不導電、呈中性 ── */
  function drawStep2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.backdrop(c, { bench: 440 });
    O2.titlePill(c, k, L('2 乙醇溶於水：整顆分子均勻分散，不解離・中性・不導電', '2 Ethanol in Water: Dissolves as Intact Molecules — Neutral & Non-Conducting'));

    /* 左半：大燒杯內完整乙醇分子與水分子均勻混合 */
    const bkX = 276, bkBot = 440;
    O2.beaker(c, bkX, bkBot, 268, 272, {
      a: k, level: 0.72, colTop: 'rgba(92,190,245,0.34)', col: 'rgba(48,132,202,0.48)',
      inner: (cc, g) => {
        /* 背景水分子 H2O */
        for (let i = 0; i < 8; i++) {
          const wx = bkX - 96 + (i % 4) * 64 + Math.sin(t * 1.8 + i) * 7;
          const wy = g.waterTop + 34 + Math.floor(i / 4) * 86 + Math.cos(t * 1.5 + i) * 6;
          O2.mol(cc, O2.MOL.H2O, wx, wy, { scale: 17, atomScale: 0.42, label: false, a: 0.55 });
        }
        /* 4 顆完整不拆開的乙醇分子 C2H5OH */
        const pos = [[-56, 56], [54, 62], [-48, 134], [52, 138]];
        pos.forEach((p, idx) => {
          const mx = bkX + p[0] + Math.sin(t * 2.1 + idx * 1.7) * 9;
          const my = g.waterTop + p[1] + Math.cos(t * 1.9 + idx * 2.2) * 7;
          O2.mol(cc, O2.MOL.C2H5OH, mx, my, { scale: 22, atomScale: 0.52, label: false, rot: Math.sin(t + idx) * 0.14 });
        });
      }
    });
    P(c, k, L('0 個離子！全部保持完整分子', 'Zero Ions! 100% Intact Molecules'), bkX, 138, COL.teal, 20, 'center', false, 320);

    /* 右半：檢測結果卡＋溶解度規律 */
    const aR = ease(seg(u, 1.3, 2.2));
    O2.panel(c, 488, 102, 436, 178, { a: aR, col: 'rgba(51,204,153,0.55)' });
    if (aR > 0.02) {
      T(c, aR, L('乙醇水溶液檢測結果', 'Aqueous Ethanol Test Results'), 706, 134, COL.green, 22, 'center', false, 400);
      O2.litmusTile(c, 564, 198, 0, true, { a: aR });
      T(c, aR, L('石蕊試紙不變色 → 中性', 'Litmus Unchanged → Neutral'), 624, 188, COL.white, 20, 'left', false, 286);
      T(c, aR, L('沒有自由離子 → 不導電（非電解質）', 'No Free Ions → Non-Electrolyte'), 624, 232, COL.yellow, 20, 'left', false, 286);
    }

    const aSol = ease(seg(u, 2.5, 3.4));
    O2.panel(c, 488, 298, 436, 142, { a: aSol, col: 'rgba(255,224,102,0.5)' });
    if (aSol > 0.02) {
      T(c, aSol, L('醇類溶解度隨碳鏈長度改變', 'Solubility Shifts with Chain Length'), 706, 330, COL.yellow, 21, 'center', false, 400);
      T(c, aSol, L('• 小分子醇（甲醇、乙醇）：既溶於水、也溶於油', '• Small alcohols (C₁–C₂): dissolve in water & oil'), 510, 372, COL.teal, 19, 'left', false, 398);
      T(c, aSol, L('• 碳鏈很長的大分子醇：難溶於水、只溶於油', '• Long-chain alcohols: dissolve only in oil'), 510, 410, COL.coral, 19, 'left', false, 398);
    }

    O2.caption(c, ease(seg(u, 3.8, 4.6)), L('乙醇可與水無限互溶，但不會解離出 H⁺ 或 OH⁻，水溶液呈中性且不導電', 'Ethanol mixes freely with water without ionizing, forming a neutral non-conducting solution'));
  }

  /* ── 步驟 3：甲醇（木精）劇毒 vs 變性酒精（工業酒精） ── */
  function drawStep3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('3 甲醇（木精）劇毒致盲 與 染色的變性酒精', '3 Toxic Methanol (Wood Spirit) & Dyed Denatured Alcohol'));

    /* 左卡：甲醇 CH3OH */
    O2.panel(c, 36, 94, 430, 368, { a: k, col: 'rgba(255,77,77,0.62)' });
    T(c, k, L('甲醇 CH₃OH（俗稱：木精）', 'Methanol CH₃OH (Wood Alcohol)'), 251, 128, COL.red, 23, 'center', false, 396);

    O2.withA(c, k, () => {
      O2.mol(c, O2.MOL.CH3OH, 162, 232 + Math.sin(t * 2.4) * 3, { scale: 40, atomScale: 0.78 });

      /* 危險警示三角與視神經警告 */
      const pulse = 0.75 + 0.25 * Math.sin(t * 5);
      c.save();
      W5.glow(c, 344, 224, 52, COL.red, 0.35 * pulse);
      c.fillStyle = 'rgba(255,77,77,0.18)'; c.strokeStyle = COL.red; c.lineWidth = 3.5;
      c.beginPath(); c.moveTo(344, 174); c.lineTo(394, 260); c.lineTo(294, 260); c.closePath(); c.fill(); c.stroke();
      W5.label(c, '!', 344, 232, COL.yellow, 42, 'center', true);
      c.restore();

      T(c, 1, L('• 化工溶劑與燃料原料', '• Chemical solvent & fuel'), 72, 326, COL.white, 20, 'left', false, 360);
      T(c, 1, L('• 劇毒！誤飲傷視神經 → 失明／死亡', '• Toxic! Causes blindness or death!'), 72, 366, COL.coral, 20, 'left', false, 368);
      P(c, 1, L('假酒中毒元凶：嚴禁飲用！', 'Never Drink Methanol!'), 251, 420, COL.red, 20, 'center', false, 396);
    });

    /* 右卡：變性酒精（工業酒精／酒精燈燃料） */
    const aR = ease(seg(u, 1.4, 2.3));
    O2.panel(c, 494, 94, 430, 368, { a: aR, col: 'rgba(244,114,182,0.6)' });
    T(c, aR, L('工業酒精（變性酒精）', 'Denatured (Industrial) Alcohol'), 709, 128, COL.pink, 23, 'center', false, 396);

    if (aR > 0.02) {
      O2.withA(c, aR, () => {
        /* 玻璃酒精燈（內裝紫粉紅色變性酒精＋點燃燈芯） */
        const lx = 602, botY = 368;
        const flH = 38 + Math.sin(t * 12) * 3;
        W5.glow(c, lx, 206, 44, '#ffaa44', 0.36);
        c.fillStyle = 'rgba(255,168,58,0.88)';
        c.beginPath(); c.moveTo(lx - 11, 228); c.quadraticCurveTo(lx, 228 - flH, lx + 11, 228); c.fill();
        c.fillStyle = 'rgba(110,210,255,0.75)';
        c.beginPath(); c.moveTo(lx - 7, 228); c.quadraticCurveTo(lx, 228 - flH * 0.45, lx + 7, 228); c.fill();
        /* 瓷燈芯座＋棉芯 */
        c.strokeStyle = '#ecefe9'; c.lineWidth = 4;
        c.beginPath(); c.moveTo(lx, 228); c.lineTo(lx, 338); c.stroke();
        c.fillStyle = '#d6dcd9'; c.strokeStyle = O2.INK; c.lineWidth = 2;
        W5.rr(c, lx - 14, 228, 28, 18, 4); c.fill(); c.stroke();

        /* 玻璃壺身＋紫粉紅變性酒精 */
        c.save();
        c.beginPath();
        c.moveTo(lx - 22, 246); c.lineTo(lx - 58, 304);
        c.quadraticCurveTo(lx - 62, botY, lx - 38, botY);
        c.lineTo(lx + 38, botY);
        c.quadraticCurveTo(lx + 62, botY, lx + 58, 304);
        c.lineTo(lx + 22, 246); c.closePath();
        c.clip();
        c.fillStyle = 'rgba(215,240,250,0.14)'; c.fillRect(lx - 66, 244, 132, 130);
        c.fillStyle = 'rgba(226,88,162,0.68)'; c.fillRect(lx - 66, 294, 132, 80);
        c.fillStyle = 'rgba(255,210,238,0.7)'; c.fillRect(lx - 66, 294, 132, 2.5);
        c.restore();

        c.strokeStyle = 'rgba(225,244,252,0.88)'; c.lineWidth = 2.6;
        c.beginPath();
        c.moveTo(lx - 22, 246); c.lineTo(lx - 58, 304);
        c.quadraticCurveTo(lx - 62, botY, lx - 38, botY);
        c.lineTo(lx + 38, botY);
        c.quadraticCurveTo(lx + 62, botY, lx + 58, 304);
        c.lineTo(lx + 22, 246); c.closePath(); c.stroke();

        T(c, 1, L('乙醇 ＋ 有毒甲醇', 'Ethanol + Toxic Methanol'), 792, 232, COL.yellow, 20, 'center', false, 230);
        T(c, 1, L('＋ 紫紅色色素警示', '+ Purple-Pink Warning Dye'), 792, 272, COL.pink, 20, 'center', false, 230);
        T(c, 1, L('用途：實驗室酒精燈燃料', 'Use: Lab spirit-lamp fuel'), 792, 316, COL.white, 19, 'center', false, 230);
        P(c, 1, L('染色防誤飲！不可當藥用酒精', 'Dyed to Prevent Drinking!'), 709, 420, COL.pink, 20, 'center', false, 396);
      });
    }

    O2.caption(c, ease(seg(u, 3.2, 4.0)), L('甲醇（木精）誤飲會失明甚至死亡；工業變性酒精添加了甲醇並染成紫紅色以防誤飲', 'Methanol causes blindness or death; denatured industrial alcohol adds methanol and warning dye'));
  }

  /* ── 步驟 4：為什麼 70～75% 酒精殺菌效果比 95% 更好？ ── */
  function drawStep4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('4 消毒秘密：為什麼選 70～75% 酒精，不用 95% 純酒精？', '4 Why 70–75% Ethanol Disinfects Better Than 95% Alcohol'));

    /* 左卡：95% 酒精（濃度太高 → 表面瞬間凝固成保護殼，進不去！） */
    O2.panel(c, 36, 94, 430, 368, { a: k, col: 'rgba(255,128,64,0.55)' });
    T(c, k, L('✘ 95% 酒精（濃度過高）', '✘ 95% Ethanol (Too Concentrated)'), 251, 128, COL.coral, 23, 'center', false, 396);

    O2.withA(c, k, () => {
      const bx = 251, by = 262;
      /* 細菌外殼瞬間硬化形成厚硬殼 */
      c.fillStyle = 'rgba(51,204,153,0.22)';
      c.beginPath(); c.ellipse(bx, by, 98, 62, 0, 0, TAU); c.fill();
      c.lineWidth = 10; c.strokeStyle = '#d97736'; c.stroke();
      /* 內部仍活躍的蛋白質螺旋 */
      c.strokeStyle = COL.green; c.lineWidth = 3.5;
      c.beginPath();
      for (let x = -54; x <= 54; x += 4) {
        const y = Math.sin(x * 0.22 + t * 5) * 14;
        x === -54 ? c.moveTo(bx + x, by + y) : c.lineTo(bx + x, by + y);
      }
      c.stroke();
      W5.label(c, L('內部仍存活', 'Alive Inside'), bx, by + 34, COL.yellow, 18);

      /* 外部酒精分子撞到硬殼彈回 */
      for (let i = 0; i < 6; i++) {
        const an = (i / 6) * TAU + 0.3;
        const bounce = Math.abs(Math.sin(t * 3.5 + i)) * 22;
        const px = bx + Math.cos(an) * (112 + bounce), py = by + Math.sin(an) * (74 + bounce * 0.7);
        c.fillStyle = COL.coral; c.beginPath(); c.arc(px, py, 6, 0, TAU); c.fill();
      }
      P(c, 1, L('外殼蛋白質瞬間凝固 → 擋住酒精！', 'Outer Coat Hardens → Blocks Entry!'), 251, 418, COL.coral, 20, 'center', false, 398);
    });

    /* 右卡：70～75% 酒精（水分延緩表面凝固 → 穿透外殼徹底破壞內部！） */
    const aR = ease(seg(u, 1.3, 2.2));
    O2.panel(c, 494, 94, 430, 368, { a: aR, col: 'rgba(51,204,153,0.62)' });
    T(c, aR, L('✔ 70～75% 乙醇（消毒最佳）', '✔ 70–75% Ethanol (Best Disinfectant)'), 709, 128, COL.green, 23, 'center', false, 396);

    if (aR > 0.02) {
      O2.withA(c, aR, () => {
        const bx = 709, by = 258;
        c.fillStyle = 'rgba(77,210,255,0.14)';
        c.beginPath(); c.ellipse(bx, by, 98, 62, 0, 0, TAU); c.fill();
        c.lineWidth = 4; c.strokeStyle = COL.teal; c.setLineDash([8, 6]); c.stroke(); c.setLineDash([]);

        /* 水＋乙醇分子一路穿透進細菌內部 */
        for (let i = 0; i < 6; i++) {
          const an = (i / 6) * TAU + 0.5;
          const f = (t * 0.65 + i / 6) % 1;
          const rNow = lerp(128, 22, f);
          const px = bx + Math.cos(an) * rNow, py = by + Math.sin(an) * rNow * 0.64;
          c.fillStyle = i % 2 ? COL.teal : COL.yellow;
          c.beginPath(); c.arc(px, py, 5.5, 0, TAU); c.fill();
        }
        /* 內部蛋白質變性瓦解 */
        W5.label(c, L('蛋白質徹底變性失活！', 'Inner Proteins Denatured!'), bx, by, COL.green, 19);

        T(c, 1, L('補充：75% 異丙醇亦常作消毒酒精', 'Extra: 75% isopropanol also disinfects'), 709, 366, COL.dim, 18, 'center', false, 396);
        P(c, 1, L('穿透細菌外殼 → 由內而外徹底殺菌', 'Penetrates Coat → Kills Completely'), 709, 418, COL.green, 20, 'center', false, 398);
      });
    }

    O2.caption(c, ease(seg(u, 3.2, 4.0)), L('乙醇可由甘蔗或穀物發酵製得；調配成 70～75% 水溶液時穿透與變性殺菌效果最佳', 'Fermented from grain or cane, 70–75% aqueous ethanol penetrates and denatures bacteria best'));
  }

  function draw(c, s) {
    if (s.n !== 2) O2.backdrop(c);
    if (s.n === 1) drawStep1(c, s);
    else if (s.n === 2) drawStep2(c, s);
    else if (s.n === 3) drawStep3(c, s);
    else drawStep4(c, s);
  }

  W5.register('alcohol', { canvas: 'cvs-alcohol', steps: DUR, draw });
})();
