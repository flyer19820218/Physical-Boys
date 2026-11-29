/* ==================================================================
   organics_2_acid_1128_v1.js ｜ 有機酸（−COOH）：微量解離的弱電解質（cvs-acid，960×540）
   四步：1 羧基 −COOH → 2 微量解離＝弱酸 → 3 必考：數碳陷阱 → 4 蟻酸與冰醋酸
   純函式 draw(c, s)，確定性時間軸，無 Math.random。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O2 === 'undefined') return;

  const COL = W5.COL, TAU = Math.PI * 2;
  const clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp, seg = W5.seg, hash = W5.hash;
  const L = O2.L, T = O2.T, P = O2.P;
  const DUR = [10, 10, 10, 10];

  /* ── 步驟 1：羧基 −COOH 結構拆解 ── */
  function drawStep1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('1 有機酸（CₙH₂ₙ₊₁COOH）：含有「羧基 −COOH」官能基', '1 Organic Acids (CₙH₂ₙ₊₁COOH): The Carboxyl “−COOH” Group'));

    /* 左大面板：乙酸分子放大，圈出 −COOH 並強調 C=O 雙鍵 */
    O2.panel(c, 36, 94, 548, 368, { a: k, col: 'rgba(255,128,64,0.55)' });
    T(c, k, L('乙酸 CH₃COOH：同一個碳接「C＝O 雙鍵」與「−OH」', 'Acetic Acid: One Carbon Holds Both C=O and −OH'), 310, 128, COL.coral, 21, 'center', false, 516);

    const bob = Math.sin(t * 2.2) * 3;
    O2.withA(c, k, () => {
      O2.mol(c, O2.MOL.CH3COOH, 272, 266 + bob, {
        scale: 52, atomScale: 0.92,
        hiBond: bi => bi === 1 ? COL.yellow : null,
        glowAtom: i => (i >= 1 && i <= 4) ? COL.coral : null
      });
      /* 虛線框圈出 −COOH 羧基 */
      c.save(); c.strokeStyle = COL.coral; c.lineWidth = 3; c.setLineDash([7, 5]);
      W5.rr(c, 250, 182 + bob, 162, 146, 22); c.stroke(); c.restore();

      P(c, ease(seg(u, 0.8, 1.6)), L('羧基 −COOH（音：梭基）', 'Carboxyl Group −COOH'), 332, 162, COL.coral, 20, 'center', false, 280);
      O2.fxPill(c, ease(seg(u, 1.4, 2.2)), 'CnH_{2n+1}COOH  (n = 0, 1, 2...)', 310, 418, COL.yellow, 23, 470);
    });

    /* 右面板：為什麼 −COOH 會釋出 H⁺ 而醇的 −OH 不會？ */
    const aR = ease(seg(u, 1.8, 2.7));
    O2.panel(c, 600, 94, 324, 368, { a: aR, col: 'rgba(77,210,255,0.5)' });
    T(c, aR, L('為什麼只有 −COOH 是酸？', 'Why Is −COOH Acidic?'), 762, 128, COL.teal, 22, 'center', false, 296);

    if (aR > 0.02) {
      O2.withA(c, aR, () => {
        T(c, 1, L('① 旁邊多了「C＝O 雙鍵」搶電子', '① Nearby C=O pulls electrons'), 620, 184, COL.yellow, 19, 'left', false, 286);
        T(c, 1, L('② 末端 O−H 鍵變弱，H⁺ 可脫離', '② Weakens O−H so H⁺ can leave'), 620, 226, COL.white, 19, 'left', false, 286);

        /* 動態示範 H+ 輕微往外跳動又彈回（可逆微量解離預告） */
        const sep = 14 + Math.sin(t * 4.2) * 10;
        O2.panel(c, 622, 262, 280, 118, { bg: 'rgba(11,26,21,0.72)', col: 'rgba(246,243,234,0.18)', r: 12 });
        O2.fx(c, '−COO^−', 704, 320, O2.ELEC, 24);
        T(c, 1, '⇌', 776, 320, COL.yellow, 24);
        O2.atom(c, 824 + sep, 320, 'H', 16, { charge: 1, glow: O2.POS });

        P(c, 1, L('釋放 H⁺ → 水溶液呈酸性！', 'Releases H⁺ → Acidic Solution!'), 762, 420, COL.green, 20, 'center', false, 296);
      });
    }

    O2.caption(c, ease(seg(u, 3.4, 4.2)), L('有機酸含有羧基（−COOH），在水中可解離出氫離子（H⁺），使水溶液呈酸性', 'Organic acids contain a carboxyl group (−COOH) that releases H⁺ ions in water'));
  }

  /* ── 步驟 2：微量解離 ＝ 弱電解質・弱酸 ── */
  function drawStep2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.backdrop(c, { bench: 440 });
    O2.titlePill(c, k, L('2 醋酸在水中：只有「少部分」解離 → 弱酸・弱電解質', '2 Acetic Acid in Water: Only Partly Ionizes → Weak Acid & Weak Electrolyte'));

    const bkX = 286, bkBot = 440;
    O2.beaker(c, bkX, bkBot, 288, 276, {
      a: k, level: 0.74, colTop: 'rgba(255,168,120,0.28)', col: 'rgba(215,112,72,0.40)',
      inner: (cc, g) => {
        /* 6 顆保持完整的 CH3COOH 分子（佔大多數！） */
        const intact = [
          [-86, 42], [2, 38], [88, 46],
          [-88, 108], [86, 114], [-42, 162]
        ];
        intact.forEach((p, idx) => {
          const mx = bkX + p[0] + Math.sin(t * 2 + idx * 1.4) * 5;
          const my = g.waterTop + p[1] + Math.cos(t * 1.8 + idx) * 4;
          O2.mol(cc, O2.MOL.CH3COOH, mx, my, { scale: 16, atomScale: 0.42, label: false });
        });

        /* 只有 1 組解離成 CH3COO- 與 H+（閃爍高光標示！） */
        const ix = bkX + 32, iy = g.waterTop + 148;
        W5.glow(cc, ix - 22, iy, 28, O2.ELEC, 0.45);
        O2.fx(cc, 'CH3COO^−', ix - 22, iy, O2.ELEC, 17);
        const hx = ix + 56 + Math.sin(t * 4) * 7, hy = iy - 4 + Math.cos(t * 3.5) * 5;
        O2.atom(cc, hx, hy, 'H', 13, { charge: 1, glow: O2.POS });
      }
    });
    P(c, k, L('大多維持完整分子，僅少量變離子', 'Mostly Intact Molecules, Few Ions'), bkX, 134, COL.yellow, 20, 'center', false, 338);

    /* 右半：解離式＋石蕊試紙變紅＋與強酸比較 */
    const aR = ease(seg(u, 1.2, 2.1));
    O2.panel(c, 496, 100, 428, 340, { a: aR, col: 'rgba(255,224,102,0.55)' });
    if (aR > 0.02) {
      O2.fxPill(c, aR, 'CH3COOH ⇌ CH3COO^− + H^+', 710, 146, COL.yellow, 22, 396);
      T(c, aR, L('雙向箭頭 ⇌ 代表可逆、部分解離', '⇌ Means Reversible Partial Ionization'), 710, 188, COL.dim, 18, 'center', false, 390);

      /* 藍色石蕊變紅 */
      const redK = ease(seg(u, 1.8, 2.8));
      O2.litmusTile(c, 568, 252, redK, true, { a: aR });
      T(c, aR, L('藍色石蕊試紙 → 變紅色（酸性）', 'Blue Litmus → Turns Red (Acidic)'), 618, 252, COL.coral, 20, 'left', false, 290);

      /* 與鹽酸比較條 */
      O2.panel(c, 520, 296, 380, 122, { a: aR, bg: 'rgba(11,26,21,0.72)', col: 'rgba(77,210,255,0.35)', r: 12 });
      T(c, aR, L('同濃度下與強酸（鹽酸 HCl）比較：', 'Compared with Strong Acid (HCl):'), 710, 322, COL.teal, 19, 'center', false, 356);
      T(c, aR, L('• 醋酸 H⁺ 較少 → 燈泡僅「微亮」', '• Fewer H⁺ ions → Bulb glows DIMLY'), 538, 358, COL.yellow, 19, 'left', false, 346);
      T(c, aR, L('• 加鎂帶產生 H₂ 氣泡速率「較慢」', '• Slower H₂ bubbles with Mg ribbon'), 538, 392, COL.green, 19, 'left', false, 346);
    }

    O2.caption(c, ease(seg(u, 3.6, 4.4)), L('小分子有機酸易溶於水，但僅微量解離出 H⁺，屬於「弱酸、弱電解質」', 'Small organic acids dissolve well in water yet ionize only slightly — weak acids & weak electrolytes'));
  }

  /* ── 步驟 3：必考數碳陷阱！（連 −COOH 裡的碳一起數！） ── */
  function drawStep3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('3 必考數碳陷阱：別漏算「−COOH 裡面那 1 個碳」！', '3 Exam Carbon-Count Trap: Always Count the Carbon Inside −COOH!'));

    /* 三張卡片：甲酸(1C)、乙酸(2C)、己酸(6C) */
    /* 卡 1：甲酸 HCOOH */
    const a1 = ease(seg(u, 0.2, 0.9));
    O2.panel(c, 36, 96, 276, 364, { a: a1, col: 'rgba(77,210,255,0.55)' });
    if (a1 > 0.02) {
      T(c, a1, L('n ＝ 0：甲酸（蟻酸）', 'n = 0: Formic Acid'), 174, 128, COL.teal, 21, 'center', false, 252);
      O2.fxPill(c, a1, 'HCOOH', 174, 174, COL.white, 24, 180);
      O2.mol(c, O2.MOL.HCOOH, 166, 268, { scale: 40, atomScale: 0.78, a: a1, glowAtom: i => i === 1 ? COL.yellow : null });
      O2.badge(c, 160, 236, 1, COL.yellow, seg(u, 0.8, 1.3), 15);
      P(c, ease(seg(u, 1.0, 1.6)), L('共 1 個碳 → 甲酸', 'Total 1 C → Methanoic'), 174, 412, COL.teal, 21, 'center', false, 248);
    }

    /* 卡 2：乙酸 CH3COOH */
    const a2 = ease(seg(u, 1.2, 1.9));
    O2.panel(c, 328, 96, 292, 364, { a: a2, col: 'rgba(255,224,102,0.65)' });
    if (a2 > 0.02) {
      T(c, a2, L('n ＝ 1：乙酸（醋酸）', 'n = 1: Acetic Acid'), 474, 128, COL.yellow, 21, 'center', false, 268);
      O2.fxPill(c, a2, 'CH3COOH', 474, 174, COL.yellow, 24, 210);
      O2.mol(c, O2.MOL.CH3COOH, 466, 268, { scale: 38, atomScale: 0.76, a: a2, glowAtom: i => (i === 0 || i === 1) ? COL.yellow : null });
      O2.badge(c, 422, 236, 1, COL.yellow, seg(u, 1.8, 2.3), 15);
      O2.badge(c, 470, 236, 2, COL.yellow, seg(u, 2.1, 2.6), 15);
      P(c, ease(seg(u, 2.2, 2.8)), L('1＋1＝2 個碳 → 乙酸！', '1 + 1 = 2 C → Ethanoic!'), 474, 412, COL.yellow, 21, 'center', false, 266);
    }

    /* 卡 3：C5H11COOH ＝ 己酸（最常錯寫成戊酸！） */
    const a3 = ease(seg(u, 2.4, 3.1));
    O2.panel(c, 636, 96, 288, 364, { a: a3, col: 'rgba(255,128,64,0.65)' });
    if (a3 > 0.02) {
      T(c, a3, L('n ＝ 5：考卷大魔王', 'n = 5: Exam Boss'), 780, 128, COL.coral, 21, 'center', false, 264);
      O2.fxPill(c, a3, 'C5H11COOH', 780, 174, COL.coral, 23, 240);

      /* 畫 6 顆碳鏈球並逐一標號 1..6 */
      O2.withA(c, a3, () => {
        for (let i = 0; i < 6; i++) {
          const cx = 674 + i * 38, cy = 274 + (i % 2 ? 7 : -7);
          if (i < 5) O2.bond(c, cx, cy, 674 + (i + 1) * 38, 274 + ((i + 1) % 2 ? 7 : -7), { lw: 3.8 });
          O2.atom(c, cx, cy, 'C', 15, { glow: i === 5 ? COL.coral : null });
          O2.badge(c, cx, cy - 26, i + 1, i === 5 ? COL.coral : COL.yellow, seg(u, 2.8 + i * 0.14, 3.2 + i * 0.14), 12);
        }
        /* 第 6 顆碳標明是 COOH */
        T(c, 1, L('← −COOH 的碳', '← C in −COOH'), 780, 332, COL.coral, 18);
        T(c, 1, L('✘ 別誤寫成戊酸！', '✘ NOT pentanoic!'), 780, 366, COL.dim, 18);
      });
      P(c, ease(seg(u, 3.5, 4.1)), L('5＋1＝6 個碳 → 己酸！', '5 + 1 = 6 C → Hexanoic!'), 780, 412, COL.green, 21, 'center', false, 264);
    }

    O2.caption(c, ease(seg(u, 4.1, 4.9)), L('數碳口訣：前面烷基碳數 ＋ 尾巴 COOH 那 1 個碳 ＝ 總碳數（CH₃COOH 共 2 碳叫乙酸）', 'Count ALL carbons including −COOH: HCOOH = 1 C, CH₃COOH = 2 C, C₅H₁₁COOH = 6 C'));
  }

  /* ── 步驟 4：生活常見有機酸 —— 蟻酸（甲酸）與冰醋酸（純乙酸） ── */
  function drawStep4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('4 生活中的有機酸：甲酸（蟻酸）與 乙酸（冰醋酸／食用醋）', '4 Everyday Organic Acids: Formic Acid & Glacial Acetic Acid'));

    /* 左卡：甲酸 HCOOH（螞蟻蜜蜂叮咬 → 塗弱鹼氨水中和） */
    O2.panel(c, 36, 94, 430, 368, { a: k, col: 'rgba(255,128,64,0.55)' });
    T(c, k, L('甲酸 HCOOH（俗稱：蟻酸）', 'Formic Acid HCOOH (Ant Acid)'), 251, 128, COL.coral, 23, 'center', false, 396);

    O2.withA(c, k, () => {
      /* 皮膚紅腫區＋螞蟻剪影＋氨水滴落中和 */
      c.fillStyle = 'rgba(235,190,155,0.28)'; c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 2;
      W5.rr(c, 74, 246, 354, 72, 16); c.fill(); c.stroke();
      const neut = ease(seg(u, 1.6, 3.2));
      W5.glow(c, 224, 252, 46 * (1 - 0.55 * neut), COL.red, 0.55 * (1 - 0.6 * neut));

      /* 精緻小螞蟻圖示 */
      c.fillStyle = '#4a2c20';
      c.beginPath(); c.ellipse(134, 234, 15, 9, -0.1, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(156, 236, 10, 7, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(174, 234, 9, 8, 0.1, 0, TAU); c.fill();
      c.strokeStyle = '#4a2c20'; c.lineWidth = 2.2;
      for (let m = -1; m <= 1; m++) {
        c.beginPath(); c.moveTo(156 + m * 6, 238); c.lineTo(152 + m * 11, 250); c.stroke();
      }
      O2.fxPill(c, 1, 'HCOOH', 156, 186, COL.coral, 20, 130);

      /* 氨水滴入酸鹼中和 */
      if (neut > 0.05) {
        const dropY = lerp(176, 242, (t * 1.1) % 1);
        c.fillStyle = COL.teal; c.beginPath(); c.arc(312, dropY, 5.5, 0, TAU); c.fill();
        P(c, neut, L('塗弱鹼「氨水」酸鹼中和', 'Dab Weakly Alkaline Ammonia'), 312, 174, COL.teal, 18, 'center', false, 220);
      }

      T(c, 1, L('• 螞蟻、蜜蜂叮咬分泌甲酸致紅腫癢痛', '• Ant & bee stings inject HCOOH'), 64, 352, COL.white, 19, 'left', false, 376);
      P(c, 1, L('可塗弱鹼性氨水（NH₃ 水溶液）舒緩', 'Neutralize Sting with Ammonia Water'), 251, 418, COL.green, 19, 'center', false, 398);
    });

    /* 右卡：乙酸 CH3COOH（純品 16.7°C 結冰＝冰醋酸；3～5%＝食用醋） */
    const aR = ease(seg(u, 1.3, 2.2));
    O2.panel(c, 494, 94, 430, 368, { a: aR, col: 'rgba(77,210,255,0.55)' });
    T(c, aR, L('乙酸 CH₃COOH（冰醋酸 vs 食用醋）', 'Acetic Acid: Glacial vs Table Vinegar'), 709, 128, COL.teal, 22, 'center', false, 396);

    if (aR > 0.02) {
      O2.withA(c, aR, () => {
        /* 左瓶：100% 純乙酸（< 16.7°C 凝固成冰晶！） */
        O2.beaker(c, 606, 336, 126, 152, {
          level: 0.68, colTop: 'rgba(210,242,255,0.68)', col: 'rgba(155,215,245,0.78)',
          inner: (cc, g) => {
            /* 六角冰晶圖案閃爍 */
            cc.strokeStyle = 'rgba(255,255,255,0.85)'; cc.lineWidth = 2;
            const pts = [[-26, 34], [24, 42], [-4, 74]];
            pts.forEach((p, idx) => {
              const cx = 606 + p[0], cy = g.waterTop + p[1], r = 13 + Math.sin(t * 3 + idx) * 1.5;
              for (let k2 = 0; k2 < 3; k2++) {
                const an = k2 * Math.PI / 3 + t * 0.3;
                cc.beginPath();
                cc.moveTo(cx - Math.cos(an) * r, cy - Math.sin(an) * r);
                cc.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r);
                cc.stroke();
              }
            });
          }
        });
        T(c, 1, L('純乙酸（熔點 16.7°C）', 'Pure (m.p. 16.7°C)'), 606, 364, COL.teal, 18, 'center', false, 184);
        P(c, 1, L('冬天結冰＝冰醋酸', 'Glacial Acetic Acid'), 606, 408, COL.teal, 19, 'center', false, 186);

        /* 右瓶：3～5% 水溶液＝食用白醋／烏醋 */
        c.fillStyle = 'rgba(245,222,162,0.28)'; c.strokeStyle = 'rgba(225,244,252,0.88)'; c.lineWidth = 2.6;
        W5.rr(c, 774, 212, 82, 124, 14); c.fill(); c.stroke();
        c.fillStyle = '#d4843b'; W5.rr(c, 796, 184, 38, 28, 5); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,228,152,0.52)'; W5.rr(c, 777, 250, 76, 83, 10); c.fill();
        W5.label(c, L('醋 3～5%', '3–5%'), 815, 292, COL.yellow, 18);

        T(c, 1, L('加水稀釋至 3～5%', 'Diluted to 3–5%'), 815, 364, COL.yellow, 18, 'center', false, 184);
        P(c, 1, L('廚房食用醋', 'Table Vinegar'), 815, 408, COL.yellow, 19, 'center', false, 186);
      });
    }

    O2.caption(c, ease(seg(u, 3.2, 4.0)), L('純乙酸無水時熔點達 16.7°C，冬天常凝固成冰狀固體故稱「冰醋酸」；3～5% 水溶液即為食用醋', 'Pure anhydrous acetic acid freezes at 16.7°C (“glacial acetic acid”); 3–5% in water is vinegar'));
  }

  function draw(c, s) {
    if (s.n !== 2) O2.backdrop(c);
    if (s.n === 1) drawStep1(c, s);
    else if (s.n === 2) drawStep2(c, s);
    else if (s.n === 3) drawStep3(c, s);
    else drawStep4(c, s);
  }

  W5.register('acid', { canvas: 'cvs-acid', steps: DUR, draw });
})();
