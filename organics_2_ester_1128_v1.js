/* ==================================================================
   organics_2_ester_1128_v1.js ｜ 酯化脫水原理（cvs-ester，960×540）
   四步：1 有機酸遇上醇類 → 2 酸脫 −OH、醇脫 −H → 3 濃硫酸雙重功能 → 4 酯的結構與果香
   純函式 draw(c, s)，科學精準呈現：羧酸失去 −OH、醇失去 −H 結合成 H₂O，接成 R−COO−R′。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O2 === 'undefined') return;

  const COL = W5.COL, TAU = Math.PI * 2;
  const clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp, seg = W5.seg;
  const L = O2.L, T = O2.T, P = O2.P;
  const DUR = [10, 10, 10, 10];

  /* 共用：畫 CH3−C(=O)− 與 −O−C5H11 的接合／拆解動畫 */
  function drawReactionMols(c, joinP, dropP, showBox, t) {
    /* joinP: 0 分開 → 1 接成乙酸戊酯；dropP: 0 原位 → 1 H2O 往下脫離 */
    const bob = Math.sin(t * 2.2) * 2.5;
    const shiftL = lerp(0, 66, joinP), shiftR = lerp(0, -68, joinP);

    /* 左半：乙酸骨架 CH3 - C(=O) - [OH] */
    const c1x = 186 + shiftL, cy = 248 + bob;
    const c2x = 262 + shiftL;
    const oTopX = c2x, oTopY = cy - 68;

    /* 脫離的酸 −OH 與 醇 −H 座標 */
    const ohOx = lerp(c2x + 68, 476, dropP), ohOy = lerp(cy, 388, dropP);
    const ohHx = lerp(c2x + 114, 444, dropP), ohHy = lerp(cy + 26, 412, dropP);
    const alHx = lerp(520 + shiftR, 508, dropP), alHy = lerp(cy + 26, 412, dropP);

    /* 醇的氧與戊基 C5H11 */
    const alOx = 568 + shiftR, alOy = cy;
    const r5x = 656 + shiftR;

    /* 1. 畫化學鍵 */
    O2.bond(c, c1x, cy, c2x, cy, { lw: 5.5 });
    O2.bond(c, c2x, cy, oTopX, oTopY, { order: 2, lw: 5, gap: 8, col: COL.yellow });

    if (dropP < 0.45) {
      const fadeB = 1 - dropP * 2;
      O2.bond(c, c2x, cy, ohOx, ohOy, { a: fadeB, lw: 5, dash: [5, 4], col: COL.coral });
      O2.bond(c, alOx, alOy, alHx, alHy, { a: fadeB, lw: 5, dash: [5, 4], col: COL.teal });
    }
    /* 新生成的酯鍵 C - O（酸的羰基碳接上醇的氧！） */
    if (joinP > 0.25) {
      const kE = clamp01((joinP - 0.25) / 0.65);
      O2.bond(c, c2x, cy, alOx, alOy, { a: kE, lw: 6.5, col: COL.green });
    }
    /* 脫離水分子內的 O-H 鍵 */
    O2.bond(c, ohOx, ohOy, ohHx, ohHy, { lw: 4.8 });
    if (dropP > 0.3) {
      O2.bond(c, ohOx, ohOy, alHx, alHy, { a: clamp01((dropP - 0.3) / 0.5), lw: 4.8 });
    }
    /* 醇 O − C5H11 鍵 */
    O2.bond(c, alOx, alOy, r5x, cy, { lw: 5.5 });

    /* 2. 虛線脫水框（標明酸出 −OH、醇出 −H） */
    if (showBox > 0.02) {
      c.save(); c.globalAlpha *= showBox;
      c.fillStyle = 'rgba(255,128,64,0.12)';
      c.strokeStyle = COL.coral; c.lineWidth = 3; c.setLineDash([7, 5]);
      W5.rr(c, 304, cy - 34, 240, 88, 18); c.fill(); c.stroke();
      c.restore();
    }

    /* 3. 畫原子與基團膠囊 */
    /* CH3 基團 */
    c.save();
    c.fillStyle = '#314940'; c.strokeStyle = '#9fb0ad'; c.lineWidth = 2.2;
    W5.rr(c, c1x - 42, cy - 24, 72, 48, 20); c.fill(); c.stroke();
    O2.fx(c, 'CH3', c1x - 6, cy, COL.white, 22);
    c.restore();

    O2.atom(c, c2x, cy, 'C', 24, { glow: joinP > 0.5 ? COL.green : null });
    O2.atom(c, oTopX, oTopY, 'O', 21, {});

    /* 脫離的 OH 與 H */
    O2.atom(c, ohOx, ohOy, 'O', 21, { glow: dropP > 0.2 ? COL.teal : null });
    O2.atom(c, ohHx, ohHy, 'H', 15, {});
    O2.atom(c, alHx, alHy, 'H', 15, {});

    /* 醇的 O 與 C5H11 基團 */
    O2.atom(c, alOx, alOy, 'O', 21, { glow: joinP > 0.5 ? COL.green : null });
    c.save();
    c.fillStyle = '#314940'; c.strokeStyle = '#9fb0ad'; c.lineWidth = 2.2;
    W5.rr(c, r5x - 14, cy - 24, 112, 48, 20); c.fill(); c.stroke();
    O2.fx(c, 'C5H11', r5x + 42, cy, COL.white, 22);
    c.restore();
  }

  /* ── 步驟 1：有機酸（乙酸）遇上醇類（戊醇） ── */
  function drawStep1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('1 酯化反應主角登場：有機酸（乙酸）＋ 醇類（戊醇）', '1 Reactants Meet: Organic Acid (Acetic) + Alcohol (Pentanol)'));

    O2.panel(c, 36, 94, 888, 368, { a: k, col: 'rgba(77,210,255,0.45)' });
    O2.withA(c, k, () => {
      drawReactionMols(c, 0, 0, ease(seg(u, 2.0, 2.9)), t);

      T(c, 1, '＋', 442, 248, COL.yellow, 30);
      P(c, 1, L('乙酸 CH₃COOH（刺鼻酸味）', 'Acetic Acid CH₃COOH (Sharp)'), 254, 134, COL.coral, 21, 'center', false, 340);
      P(c, 1, L('戊醇 C₅H₁₁OH（醇類）', 'Pentanol C₅H₁₁OH (Alcohol)'), 662, 134, COL.teal, 21, 'center', false, 320);

      const aHint = ease(seg(u, 2.2, 3.1));
      P(c, aHint, L('酸的 −COOH 出「−OH」｜醇的 −OH 出「−H」', 'Acid Gives −OH · Alcohol Gives −H'), 480, 412, COL.yellow, 21, 'center', false, 580);
    });

    O2.caption(c, ease(seg(u, 3.6, 4.4)), L('把有機酸與醇類放在一起：兩者的官能基面對面，準備脫去一分子水（H₂O）', 'When an organic acid meets an alcohol, their functional groups align to split out H₂O'));
  }

  /* ── 步驟 2：脫去 H₂O，接成酯基 R−COO−R′ ── */
  function drawStep2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('2 脫水結合：生成「乙酸戊酯（香蕉香）」＋ 水 H₂O', '2 Dehydration Synthesis: Pentyl Acetate (Banana Scent) + H₂O'));

    O2.panel(c, 36, 94, 888, 368, { a: k, col: 'rgba(51,204,153,0.55)' });
    const dropP = ease(seg(u, 0.7, 2.5));
    const joinP = ease(seg(u, 1.3, 3.1));
    const boxA = 1 - ease(seg(u, 0.5, 1.2));

    O2.withA(c, k, () => {
      drawReactionMols(c, joinP, dropP, boxA, t);

      if (joinP > 0.75) {
        const aProd = ease(seg(u, 2.8, 3.6));
        /* 圈出新生成的酯基 −COO− */
        c.save(); c.globalAlpha *= aProd;
        c.strokeStyle = COL.green; c.lineWidth = 3; c.setLineDash([7, 5]);
        W5.rr(c, 294, 152, 238, 138, 20); c.stroke(); c.restore();

        P(c, aProd, L('酯基 −COO−｜乙酸戊酯 CH₃COOC₅H₁₁（香蕉香）', 'Ester Group −COO− · Pentyl Acetate (Banana)'), 480, 128, COL.green, 21, 'center', false, 640);
        P(c, aProd, L('脫去的水分子 H₂O', 'Water Split Out (H₂O)'), 662, 402, COL.teal, 20, 'center', false, 260);
      }
    });

    O2.caption(c, ease(seg(u, 3.8, 4.6)), L('有機酸失去 −OH、醇類失去 −H 結合成 H₂O，剩餘部分接成含「−COO−」的酯類！', 'Acid loses −OH and alcohol loses −H to form H₂O, linking the rest into an R−COO−R′ ester!'));
  }

  /* ── 步驟 3：可逆反應 ⇌ 與濃硫酸的雙重功能 ── */
  function drawStep3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('3 常溫反應很慢且可逆：濃硫酸扮演「雙重角色」！', '3 Slow & Reversible: Two Vital Roles of Concentrated H₂SO₄'));

    /* 上半部：可逆反應平衡式 */
    O2.panel(c, 36, 94, 888, 126, { a: k, col: 'rgba(255,224,102,0.55)' });
    O2.withA(c, k, () => {
      P(c, 1, L('有機酸 ＋ 醇類', 'Acid + Alcohol'), 194, 156, COL.coral, 23, 'center', false, 260);
      /* 雙向可逆箭頭（正反應加粗推進） */
      const pulse = 382 + Math.sin(t * 4) * 8;
      W5.arrow(c, 352, 146, 566, 146, COL.yellow, 5, 14);
      W5.arrow(c, 566, 170, 352, 170, COL.dim, 3, 10);
      W5.label(c, L('濃 H₂SO₄・熱水浴', 'Conc. H₂SO₄ · Warm'), 460, 122, COL.yellow, 19);
      c.fillStyle = COL.yellow; c.beginPath(); c.arc(pulse + 70, 146, 5, 0, TAU); c.fill();

      P(c, 1, L('酯類 ＋ 水 H₂O', 'Ester + Water'), 746, 156, COL.green, 23, 'center', false, 260);
    });

    /* 下半部兩張角色卡：1 催化劑、2 脫水劑 */
    const a1 = ease(seg(u, 1.0, 1.9));
    O2.panel(c, 36, 238, 430, 224, { a: a1, col: 'rgba(77,210,255,0.55)' });
    if (a1 > 0.02) {
      T(c, a1, L('角色 ①：催化劑 Catalyst', 'Role ①: Catalyst'), 251, 274, COL.teal, 24, 'center', false, 396);
      T(c, a1, L('• 常溫下酯化反應速率非常慢', '• Esterification is very slow at 25°C'), 66, 324, COL.white, 20, 'left', false, 380);
      T(c, a1, L('• 濃硫酸能大幅加快反應速率！', '• Speeds up the reaction rate!'), 66, 366, COL.yellow, 20, 'left', false, 380);
      P(c, a1, L('縮短等待時間', 'Faster Reaction Rate'), 251, 422, COL.teal, 20, 'center', false, 340);
    }

    const a2 = ease(seg(u, 2.0, 2.9));
    O2.panel(c, 494, 238, 430, 224, { a: a2, col: 'rgba(51,204,153,0.55)' });
    if (a2 > 0.02) {
      T(c, a2, L('角色 ②：脫水劑 Dehydrating Agent', 'Role ②: Dehydrating Agent'), 709, 274, COL.green, 24, 'center', false, 396);
      T(c, a2, L('• 強烈吸走反應產生的水（H₂O）', '• Absorbs product water (H₂O)'), 524, 324, COL.white, 20, 'left', false, 380);
      T(c, a2, L('• 減少逆反應，推動生成更多酯！', '• Shifts equilibrium toward more ester!'), 524, 366, COL.yellow, 20, 'left', false, 380);
      P(c, a2, L('提高酯的產量', 'Higher Ester Yield'), 709, 422, COL.green, 20, 'center', false, 340);
    }

    O2.caption(c, ease(seg(u, 3.5, 4.3)), L('必考重點：酯化反應加入「濃硫酸」，同時作為「催化劑」與吸收水分的「脫水劑」', 'Exam key: concentrated H₂SO₄ serves as BOTH catalyst and water-absorbing dehydrating agent'));
  }

  /* ── 步驟 4：酯類命名規則與天然水果香 ── */
  function drawStep4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('4 命名口訣「某酸＋某醇 → 某酸某酯」與天然水果香', '4 Naming Rule & Fruity Esters in Nature'));

    /* 命名公式橫幅 */
    O2.panel(c, 36, 94, 888, 86, { a: k, col: 'rgba(255,224,102,0.6)' });
    T(c, k, L('命名規則：［某酸］＋［某醇］ ⇌ ［某酸某酯］＋ 水（通用結構 R−COO−R′）', 'Rule: [Acid] + [Alcohol] ⇌ [Alkyl Alkanoate] + H₂O   (Structure: R−COO−R′)'), 480, 137, COL.yellow, 22, 'center', false, 852);

    const fruits = [
      { x: 36,  cx: 178, col: COL.yellow, t0: 0.8,
        eq: L('乙酸 ＋ 戊醇', 'Acetic + Pentanol'),
        name: L('乙酸戊酯', 'Pentyl Acetate'),
        scent: L('香蕉香（香蕉油）', 'Banana Aroma'), kind: 'banana' },
      { x: 338, cx: 480, col: COL.coral,  t0: 1.6,
        eq: L('乙酸 ＋ 乙醇', 'Acetic + Ethanol'),
        name: L('乙酸乙酯', 'Ethyl Acetate'),
        scent: L('蘋果・梨子甜香', 'Apple / Pear Aroma'), kind: 'apple' },
      { x: 640, cx: 782, col: COL.green,  t0: 2.4,
        eq: L('丁酸 ＋ 乙醇', 'Butyric + Ethanol'),
        name: L('丁酸乙酯', 'Ethyl Butyrate'),
        scent: L('鳳梨熱帶果香', 'Pineapple Aroma'), kind: 'pine' }
    ];

    fruits.forEach((f, idx) => {
      const a = ease(seg(u, f.t0, f.t0 + 0.7));
      if (a <= 0.02) return;
      O2.panel(c, f.x, 196, 284, 266, { a, col: W5.rgba(f.col, 0.6) });
      const bob = Math.sin(t * 2.5 + idx) * 3;

      c.save(); c.globalAlpha *= a;
      /* 繪製清爽水果向量圖示（零白底！） */
      const fy = 268 + bob;
      if (f.kind === 'banana') {
        c.strokeStyle = '#ffe066'; c.lineWidth = 18; c.lineCap = 'round';
        c.beginPath(); c.arc(f.cx, fy - 14, 34, 0.35, 2.55); c.stroke();
        c.strokeStyle = '#a16207'; c.lineWidth = 5;
        c.beginPath(); c.moveTo(f.cx + 31, fy - 3); c.lineTo(f.cx + 37, fy - 9); c.stroke();
      } else if (f.kind === 'apple') {
        c.fillStyle = '#ef5344';
        c.beginPath(); c.arc(f.cx - 11, fy, 22, 0, TAU); c.arc(f.cx + 11, fy, 22, 0, TAU); c.fill();
        c.fillStyle = '#33cc99';
        c.beginPath(); c.ellipse(f.cx + 10, fy - 26, 10, 5, -0.4, 0, TAU); c.fill();
      } else {
        c.fillStyle = '#f59e0b';
        c.beginPath(); c.ellipse(f.cx, fy + 6, 22, 26, 0, 0, TAU); c.fill();
        c.fillStyle = '#33cc99';
        for (let m = -1; m <= 1; m++) {
          c.beginPath(); c.moveTo(f.cx + m * 8, fy - 18); c.lineTo(f.cx + m * 15, fy - 36); c.lineTo(f.cx + m * 2, fy - 22); c.fill();
        }
      }
      c.restore();

      T(c, a, f.eq, f.cx, 332, COL.dim, 19, 'center', false, 260);
      P(c, a, f.name, f.cx, 376, f.col, 23, 'center', false, 250);
      T(c, a, f.scent, f.cx, 428, COL.white, 20, 'center', false, 262);
    });

    O2.caption(c, ease(seg(u, 3.4, 4.2)), L('小分子酯類多具有迷人的花果香味，常存在於天然水果中或用作食品香料與溶劑', 'Small esters carry pleasant floral or fruity aromas found in ripe fruits and flavourings'));
  }

  function draw(c, s) {
    O2.backdrop(c);
    if (s.n === 1) drawStep1(c, s);
    else if (s.n === 2) drawStep2(c, s);
    else if (s.n === 3) drawStep3(c, s);
    else drawStep4(c, s);
  }

  W5.register('ester', { canvas: 'cvs-ester', steps: DUR, draw });
})();
