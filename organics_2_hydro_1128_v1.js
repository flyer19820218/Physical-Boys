/* ==================================================================
   organics_2_hydro_1128_v1.js ｜ 碳與氫的積木：烴類（cvs-hydro，960×540）
   四步：1 只含碳與氫 → 2 烷類通式與命名 → 3 碳數與三態 → 4 難溶於水、比水輕
   純函式 draw(c, s)，確定性時間軸，無 Math.random。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O2 === 'undefined') return;

  const COL = W5.COL, TAU = Math.PI * 2;
  const clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp, seg = W5.seg, hash = W5.hash;
  const L = O2.L, T = O2.T, P = O2.P;
  const DUR = [10, 10, 10, 10];

  /* ── 步驟 1：只含碳與氫 ── */
  function drawStep1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('1 烴類：只由「碳」與「氫」組成的有機物', '1 Hydrocarbons: Organic Compounds of C and H Only'));

    /* 左卡：字源拆解 碳＋氫＝烴 */
    O2.panel(c, 36, 94, 276, 366, { a: k, col: 'rgba(77,210,255,0.45)' });
    T(c, k, L('字形密碼', 'Word Clue'), 174, 126, COL.teal, 23, 'center', false, 240);

    const merge = ease(seg(u, 0.5, 1.8));
    const cxL = lerp(112, 144, merge), cxR = lerp(236, 204, merge);
    O2.atom(c, cxL, 192, 'C', 26, { a: k, glow: COL.yellow });
    O2.atom(c, cxR, 192, 'H', 19, { a: k, glow: COL.teal });
    T(c, k * (1 - merge * 0.8), '＋', 174, 192, COL.white, 24);

    const kChar = ease(seg(u, 1.3, 2.2));
    if (kChar > 0.02) {
      W5.glow(c, 174, 294, 62, COL.yellow, 0.35 * kChar * (0.85 + 0.15 * Math.sin(t * 3.2)));
      T(c, kChar, '烴', 174, 292, COL.yellow, 64);
      T(c, kChar, L('讀音：聽（tīng）', 'Carbon + Hydrogen'), 174, 356, COL.white, 22, 'center', false, 248);
      P(c, kChar, L('只含 C 與 H', 'Only C & H'), 174, 412, COL.green, 21, 'center', false, 236);
    }

    /* 中卡：真正的烴類（甲烷、乙烷，微幅呼吸擺動） */
    const aMid = ease(seg(u, 0.8, 1.6));
    O2.panel(c, 328, 94, 304, 366, { a: aMid, col: 'rgba(51,204,153,0.55)' });
    T(c, aMid, L('✔ 屬於烴類', '✔ Hydrocarbons'), 480, 126, COL.green, 23, 'center', false, 270);

    const bob1 = Math.sin(t * 2.4) * 4, bob2 = Math.cos(t * 2.1) * 4;
    O2.withA(c, aMid, () => {
      O2.mol(c, O2.MOL.CH4, 430, 216 + bob1, { scale: 42, atomScale: 0.78, rot: Math.sin(t * 1.4) * 0.06 });
      O2.fx(c, 'CH4', 556, 206, COL.yellow, 25, 'center');
      T(c, 1, L('甲烷', 'Methane'), 556, 238, COL.white, 21);

      O2.mol(c, O2.MOL.C2H6, 434, 358 + bob2, { scale: 38, atomScale: 0.72, rot: -Math.sin(t * 1.3) * 0.05 });
      O2.fx(c, 'C2H6', 562, 348, COL.yellow, 24, 'center');
      T(c, 1, L('乙烷', 'Ethane'), 562, 380, COL.white, 21);
    });

    /* 右卡：反例（乙醇含氧 O → 不是烴！） */
    const aRight = ease(seg(u, 2.5, 3.3));
    O2.panel(c, 648, 94, 276, 366, { a: aRight, col: 'rgba(255,128,64,0.55)' });
    T(c, aRight, L('✘ 不是烴類', '✘ Not a Hydrocarbon'), 786, 126, COL.coral, 23, 'center', false, 254);
    if (aRight > 0.02) {
      const pulse = 0.65 + 0.35 * Math.sin(t * 5);
      O2.mol(c, O2.MOL.C2H5OH, 774, 236 + Math.sin(t * 2) * 3, {
        scale: 35, atomScale: 0.72, a: aRight,
        glowAtom: i => i === 2 ? COL.coral : null
      });
      /* 圈出氧原子 */
      const ox = 774 + 1.15 * 35, oy = 236 + Math.sin(t * 2) * 3;
      c.save(); c.globalAlpha *= aRight;
      c.strokeStyle = W5.rgba(COL.coral, pulse); c.lineWidth = 3; c.setLineDash([6, 4]);
      c.beginPath(); c.arc(ox, oy, 26, 0, TAU); c.stroke();
      c.restore();

      O2.fx(c, 'C2H5OH', 786, 336, COL.white, 24, 'center', aRight);
      T(c, aRight, L('乙醇（酒精）', 'Ethanol'), 786, 368, COL.dim, 20, 'center', false, 240);
      P(c, ease(seg(u, 3.4, 4.1)), L('多了氧 O → 醇類', 'Has O → Alcohol'), 786, 414, COL.coral, 20, 'center', false, 246);
    }

    O2.caption(c, ease(seg(u, 4.0, 4.8)), L('烴類只含碳（C）與氫（H）；只要多了氧或其他元素，就不屬於烴類', 'Hydrocarbons contain ONLY C and H; any oxygen or other element makes it another family'));
  }

  /* ── 步驟 2：烷類通式與命名＋鏈狀／環狀 ── */
  function drawStep2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('2 直鏈烷類通式 CₙH₂ₙ₊₂ 與碳數命名', '2 Alkane Formula CₙH₂ₙ₊₂ & Naming'));

    /* 左大面板：碳鏈一節一節長長（n = 1 → 2 → 3 → 4） */
    O2.panel(c, 36, 94, 572, 366, { a: k, col: 'rgba(255,224,102,0.45)' });
    const nNow = u < 2.0 ? 1 : u < 3.8 ? 2 : u < 5.6 ? 3 : 4;
    const namesZh = ['甲烷', '乙烷', '丙烷', '丁烷'];
    const namesEn = ['Methane (1 C)', 'Ethane (2 C)', 'Propane (3 C)', 'Butane (4 C)'];
    const formulas = ['CH4', 'C2H6', 'C3H8', 'C4H10'];

    T(c, k, L('每多 1 個碳，上下各多 1 個氫（＋CH₂）', 'Each extra C adds 2 H (+CH₂)'), 322, 128, COL.teal, 21, 'center', false, 536);

    const sway = Math.sin(t * 2.2) * 3;
    O2.alkaneChain(c, nNow, 322, 236 + sway, 68, { a: k, atomScale: 0.88, zigzag: true, glowC: COL.yellow });

    /* 公式計數膠囊 */
    O2.fxPill(c, k, `${formulas[nNow - 1]}`, 216, 344, COL.yellow, 28, 190);
    P(c, k, L(`${namesZh[nNow - 1]}（n＝${nNow}）`, namesEn[nNow - 1]), 408, 344, COL.green, 22, 'center', false, 260);

    /* 十天干碳數列 */
    const stems = ['1甲', '2乙', '3丙', '4丁', '5戊', '6己', '7庚', '8辛', '9壬', '10癸'];
    const aStem = ease(seg(u, 1.2, 2.0));
    O2.withA(c, aStem, () => {
      stems.forEach((st, idx) => {
        const sx = 68 + idx * 54, sy = 404;
        const active = idx + 1 === nNow;
        c.fillStyle = active ? COL.yellow : 'rgba(255,255,255,0.08)';
        W5.rr(c, sx - 23, sy - 16, 46, 32, 7); c.fill();
        W5.label(c, L(st.slice(-1), String(idx + 1)), sx, sy, active ? O2.INK : COL.dim, 19, 'center', false);
      });
      W5.label(c, L('11 碳以上直接用數字（如：正二十烷 C₂₀H₄₂）', '>10 carbons use numbers (e.g. C₂₀H₄₂ icosane)'), 322, 440, COL.dim, 18, 'center', false);
    });

    /* 右面板：鏈狀烴 vs 環狀烴（烯、炔、苯） */
    const aR = ease(seg(u, 2.2, 3.0));
    O2.panel(c, 624, 94, 300, 366, { a: aR, col: 'rgba(77,210,255,0.45)' });
    T(c, aR, L('烴的家族分類', 'Hydrocarbon Families'), 774, 126, COL.teal, 22, 'center', false, 270);

    if (aR > 0.02) {
      /* 上半：鏈狀（烯 C=C、炔 C≡C） */
      O2.panel(c, 642, 148, 264, 122, { a: aR, bg: 'rgba(11,26,21,0.65)', col: 'rgba(246,243,234,0.16)', r: 12 });
      T(c, aR, L('鏈狀烴：烷・烯・炔', 'Chains: alkane/alkene/alkyne'), 774, 170, COL.yellow, 19, 'center', false, 248);
      /* 乙烯 C=C 與 乙炔 C≡C 示意 */
      O2.bond(c, 682, 218, 730, 218, { order: 2, a: aR, lw: 4, gap: 6, col: COL.teal });
      O2.atom(c, 682, 218, 'C', 15, { a: aR }); O2.atom(c, 730, 218, 'C', 15, { a: aR });
      T(c, aR, L('烯 C=C', 'Alkene'), 706, 250, COL.dim, 17);

      O2.bond(c, 814, 218, 864, 218, { order: 3, a: aR, lw: 3.5, gap: 5.5, col: COL.coral });
      O2.atom(c, 814, 218, 'C', 15, { a: aR }); O2.atom(c, 864, 218, 'C', 15, { a: aR });
      T(c, aR, L('炔 C≡C', 'Alkyne'), 839, 250, COL.dim, 17);

      /* 下半：環狀烴（苯環 C6H6 緩慢轉動） */
      O2.panel(c, 642, 282, 264, 162, { a: aR, bg: 'rgba(11,26,21,0.65)', col: 'rgba(246,243,234,0.16)', r: 12 });
      T(c, aR, L('環狀烴：例 苯（C₆H₆）', 'Rings: e.g. Benzene C₆H₆'), 774, 304, COL.green, 19, 'center', false, 248);
      const rcx = 774, rcy = 376, rr = 38, rot = t * 0.45;
      const rPts = [];
      for (let i = 0; i < 6; i++) {
        const an = rot + i * TAU / 6;
        rPts.push({ x: rcx + Math.cos(an) * rr, y: rcy + Math.sin(an) * rr });
      }
      for (let i = 0; i < 6; i++) {
        const nxt = rPts[(i + 1) % 6];
        O2.bond(c, rPts[i].x, rPts[i].y, nxt.x, nxt.y, { order: i % 2 === 0 ? 2 : 1, a: aR, lw: 3.5, gap: 5, col: '#d9e2dd' });
      }
      rPts.forEach(p => O2.atom(c, p.x, p.y, 'C', 12, { a: aR, label: false }));
    }

    O2.caption(c, ease(seg(u, 5.8, 6.6)), L('直鏈烷類符合 CₙH₂ₙ₊₂（如丙烷 C₃H₈）；另有鏈狀與環狀（如苯）等不同結構', 'Straight-chain alkanes follow CₙH₂ₙ₊₂ (propane C₃H₈); hydrocarbons form chains or rings'));
  }

  /* ── 步驟 3：碳數越多，常溫狀態越重（氣 → 液 → 固） ── */
  function drawStep3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('3 常溫（25°C）下：碳數越多，狀態由氣態→液態→固態', '3 At Room Temp: More Carbons → Gas → Liquid → Solid'));

    const cards = [
      { x: 36,  cx: 178, col: COL.teal,   t0: 0.3, title: L('碳數少（C₁～C₄）', 'Few Carbons (C₁–C₄)'), state: L('氣態 Gas', 'Gas'), ex: L('甲烷 CH₄、乙烷、丙烷', 'Methane, ethane, propane') },
      { x: 342, cx: 484, col: COL.yellow, t0: 1.4, title: L('碳數較多（C₅～C₁₆）', 'Medium (C₅–C₁₆)'), state: L('液態 Liquid', 'Liquid'), ex: L('正己烷 C₆H₁₄、汽油', 'Hexane C₆H₁₄, gasoline') },
      { x: 648, cx: 790, col: COL.coral,  t0: 2.5, title: L('碳數很多（≥ C₂₀）', 'Many Carbons (≥ C₂₀)'), state: L('固態 Solid', 'Solid'), ex: L('石蠟（約 C₂₀～C₄₀）', 'Paraffin wax (C₂₀–C₄₀)') }
    ];

    cards.forEach((cd, idx) => {
      const a = ease(seg(u, cd.t0, cd.t0 + 0.7));
      if (a <= 0.02) return;
      O2.panel(c, cd.x, 94, 284, 366, { a, col: W5.rgba(cd.col, 0.55) });
      T(c, a, cd.title, cd.cx, 126, cd.col, 22, 'center', false, 260);

      if (idx === 0) {
        /* 氣態：圓瓶內小分子快速自由飛舞 */
        c.save(); c.globalAlpha *= a;
        c.fillStyle = 'rgba(77,210,255,0.06)'; c.strokeStyle = 'rgba(220,244,252,0.8)'; c.lineWidth = 2.5;
        W5.rr(c, cd.cx - 102, 156, 204, 186, 18); c.fill(); c.stroke();
        for (let i = 0; i < 7; i++) {
          const px = cd.cx - 72 + ((hash(i * 5 + 1) * 144 + t * (48 + i * 7) * (i % 2 ? 1 : -1)) % 144 + 144) % 144;
          const py = 186 + ((hash(i * 9 + 2) * 126 + t * (36 + i * 6) * (i % 3 ? 1 : -1)) % 126 + 126) % 126;
          O2.atom(c, px, py, 'C', 11, { label: false });
          O2.atom(c, px + 11, py, 'H', 6, { label: false });
          O2.atom(c, px - 11, py, 'H', 6, { label: false });
        }
        c.restore();
      } else if (idx === 1) {
        /* 液態：燒杯內中長鏈彼此靠近滑動 */
        O2.beaker(c, cd.cx, 342, 176, 176, {
          a, level: 0.62, colTop: 'rgba(255,224,102,0.42)', col: 'rgba(218,170,52,0.55)',
          inner: (cc, g) => {
            for (let r = 0; r < 3; r++) {
              const sx = cd.cx + Math.sin(t * 2 + r * 2.1) * 18;
              const sy = g.waterTop + 26 + r * 28;
              for (let m = -2; m <= 2; m++) {
                const ax = sx + m * 15, ay = sy + (m % 2 ? 4 : -4);
                if (m < 2) O2.bond(cc, ax, ay, sx + (m + 1) * 15, sy + ((m + 1) % 2 ? 4 : -4), { lw: 3 });
                O2.atom(cc, ax, ay, 'C', 7.5, { label: false });
              }
            }
          }
        });
      } else {
        /* 固態：石蠟塊＋蠟燭，長碳鏈整齊排列微幅振動 */
        c.save(); c.globalAlpha *= a;
        const bx = cd.cx - 88, by = 228, bw = 176, bh = 112;
        const wg = c.createLinearGradient(bx, by, bx, by + bh);
        wg.addColorStop(0, '#f4efe2'); wg.addColorStop(1, '#cfc7b4');
        c.fillStyle = wg; c.strokeStyle = '#8b8372'; c.lineWidth = 2.5;
        W5.rr(c, bx, by, bw, bh, 12); c.fill(); c.stroke();
        /* 蠟燭小示意在上方 */
        c.fillStyle = '#f6f2e6'; W5.rr(c, cd.cx - 16, 172, 32, 54, 5); c.fill(); c.stroke();
        c.strokeStyle = '#3a322a'; c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(cd.cx, 172); c.lineTo(cd.cx, 162); c.stroke();
        /* 固體內部整齊長碳鏈微幅原地熱振動 */
        for (let r = 0; r < 3; r++) {
          const vib = Math.sin(t * 7 + r) * 1.4;
          const sy = by + 26 + r * 30;
          for (let m = -4; m <= 4; m++) {
            const ax = cd.cx + m * 16 + vib, ay = sy + (m % 2 ? 3 : -3);
            if (m < 4) O2.bond(c, ax, ay, cd.cx + (m + 1) * 16 + vib, sy + ((m + 1) % 2 ? 3 : -3), { lw: 3, col: '#6d7a74' });
            O2.atom(c, ax, ay, 'C', 6.8, { label: false });
          }
        }
        c.restore();
      }

      P(c, a, cd.state, cd.cx, 382, cd.col, 23, 'center', false, 240);
      T(c, a, cd.ex, cd.cx, 428, COL.white, 19, 'center', false, 262);
    });

    /* 箭頭連接氣 → 液 → 固 */
    const aArr = ease(seg(u, 3.4, 4.2));
    if (aArr > 0.02) {
      c.save(); c.globalAlpha *= aArr;
      W5.arrow(c, 316, 260, 346, 260, COL.yellow, 4, 12);
      W5.arrow(c, 622, 260, 652, 260, COL.yellow, 4, 12);
      c.restore();
    }

    O2.caption(c, ease(seg(u, 4.2, 5.0)), L('碳鏈越長、分子量越大：常溫下由氣態（甲烷）→ 液態（正己烷）→ 固態（石蠟）', 'Longer carbon chains are heavier: gas (methane) → liquid (hexane) → solid (paraffin wax)'));
  }

  /* ── 步驟 4：難溶於水、密度多半比水小（沿玻璃棒倒入裝水燒杯） ── */
  function drawStep4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.backdrop(c, { bench: 432 });
    O2.titlePill(c, k, L('4 烴類物理性質：難溶於水、密度多半比水小', '4 Hydrocarbon Properties: Insoluble & Less Dense Than Water'));

    const appP = seg(u, 0.25, 0.85);
    const pourP = seg(u, 0.85, 3.35);
    const oilGrow = ease(seg(u, 1.05, 3.65));
    const bkX = 336, bkBot = 432, bkW = 196, bkH = 216;

    /* 燒杯（水＋上浮正己烷油層） */
    const bk = O2.beaker(c, bkX, bkBot, bkW, bkH, {
      a: k, level: 0.56, oilH: 38 * oilGrow,
      oilColTop: 'rgba(255,226,108,0.84)', oilCol: 'rgba(232,182,62,0.78)',
      inner: (cc, g) => {
        /* 倒入期間沿玻棒流下後，油滴因密度小往上浮起聚成上層油膜！ */
        if (pourP > 0.02 && pourP < 0.98) {
          for (let i = 0; i < 8; i++) {
            const ph = (t * 1.35 + i / 8) % 1;
            const dx = bkX + 6 + (hash(i * 13) - 0.5) * 44;
            const depth = (1 - ph) * 62;
            const dy = g.waterTop + depth;
            cc.fillStyle = 'rgba(255,222,98,0.86)';
            cc.beginPath(); cc.arc(dx, dy, 5.2 - ph * 1.2, 0, TAU); cc.fill();
          }
        }
      }
    });

    /* 玻璃棒與左上方順時針傾倒的正己烷燒杯（尖脣貼玻棒、水平液面面積守恆） */
    const rod = { tx: bkX - 60, ty: 146, bx: bkX + 28, by: bkBot - 20 };
    const aPour = seg(u, 0.15, 0.55) * (1 - ease(seg(u, 3.55, 4.15)));
    if (aPour > 0.02) {
      O2.pourAlongRod(c, {
        rod, uLip: 0.15, kind: 'beaker', R: 30, H: 84,
        fill0: 0.46, fill1: 0.0,
        approachP: appP, pourP, a: aPour,
        from: { x: 176, y: 186, ang: 0.18 },
        colTop: 'rgba(255,230,118,0.88)', col: 'rgba(232,182,62,0.82)',
        meniscusCol: 'rgba(255,245,190,0.62)',
        surfY: bk.wTop - 38 * oilGrow + 2, t
      });
      P(c, aPour, L('正己烷 C₆H₁₄', 'Hexane C₆H₁₄'), 122, 266, COL.yellow, 19, 'center', false, 188);
    } else {
      O2.glassRod(c, rod.tx, rod.ty, rod.bx, rod.by, { a: k * (1 - ease(seg(u, 3.8, 4.3))) });
    }

    /* 右側清楚標示雙層與密度比較 */
    const aLab = ease(seg(u, 2.8, 3.6));
    if (aLab > 0.02) {
      const oilMidY = bk.wTop - 19 * oilGrow;
      const watMidY = (bk.wTop + bkBot) / 2 + 12;
      c.save(); c.globalAlpha *= aLab;
      W5.arrow(c, 502, oilMidY, bkX + bkW / 2 + 8, oilMidY, COL.yellow, 3.5, 11);
      W5.arrow(c, 502, watMidY, bkX + bkW / 2 + 8, watMidY, COL.teal, 3.5, 11);
      c.restore();

      P(c, aLab, L('上層：正己烷（ρ ≈ 0.66 g/cm³）', 'Top: Hexane (ρ ≈ 0.66 g/cm³)'), 716, oilMidY, COL.yellow, 21, 'center', false, 400);
      P(c, aLab, L('下層：水 H₂O（ρ ＝ 1.0 g/cm³）', 'Bottom: Water (ρ = 1.0 g/cm³)'), 716, watMidY, COL.teal, 21, 'center', false, 400);
    }

    O2.stamp(c, L('難溶於水・密度多半比水小', 'Insoluble · Less Dense Than Water'), 716, 178, COL.green, seg(u, 4.2, 4.7), u > 4.2 ? 1 : 0, 24);
    O2.caption(c, ease(seg(u, 4.4, 5.2)), L('液態烴（如汽油、正己烷）沿玻棒倒入水中，難溶於水且密度比水小，會浮在上層', 'Liquid hydrocarbons (petrol, hexane) poured down a rod do not dissolve and float on water'));
  }

  function draw(c, s) {
    if (s.n !== 4) O2.backdrop(c);
    if (s.n === 1) drawStep1(c, s);
    else if (s.n === 2) drawStep2(c, s);
    else if (s.n === 3) drawStep3(c, s);
    else drawStep4(c, s);
  }

  W5.register('hydro', { canvas: 'cvs-hydro', steps: DUR, draw });
})();
