/* ==================================================================
   organics_2_burn_1128_v1.js ｜ 完全燃燒與不完全燃燒（cvs-burn，960×540）
   四步：1 空氣孔關：黃焰黑煙 → 2 空氣孔開：藍色高溫焰 → 3 微觀反應與一氧化碳 → 4 居家通風保安全
   純函式 draw(c, s)；手轉調節環一律貼官方 3D 手部圖庫 O2.hand('pinch_three', ...)。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O2 === 'undefined') return;

  const COL = W5.COL, TAU = Math.PI * 2;
  const clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp, seg = W5.seg, hash = W5.hash;
  const L = O2.L, T = O2.T, P = O2.P;
  const DUR = [10, 10, 10, 10];

  /* ── 步驟 1：空氣孔關閉 → 黃焰黑煙燻黑蒸發皿 ── */
  function drawStep1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.backdrop(c, { bench: 444 });
    O2.titlePill(c, k, L('1 空氣孔關閉：氧氣不足 → 黃色火焰＋黑煙碳粒', '1 Air Hole Closed: Lack of O₂ → Yellow Flame & Black Soot'));

    const bx = 306, botY = 444;
    const bn = O2.bunsen(c, bx, botY, 0.0, 1, t, { a: k, smokeH: 64 });

    /* 上方白瓷蒸發皿逐漸燻黑 */
    const dishIn = ease(seg(u, 0.6, 1.4));
    const sootAmt = ease(seg(u, 1.3, 4.2));
    if (dishIn > 0.02) {
      const dy = lerp(108, 146, dishIn);
      O2.evapDish(c, bx, dy, { a: dishIn, soot: sootAmt, rx: 48, ry: 20, tongDir: -1 });
      if (sootAmt > 0.25) {
        P(c, ease(seg(u, 2.2, 3.0)), L('皿底燻黑：未燒完的碳粒（C）', 'Blackened Dish: Unburnt Carbon (C)'), bx, 102, COL.coral, 19, 'center', false, 340);
      }
    }

    /* 空氣孔特寫標示 */
    const aNote = ease(seg(u, 1.0, 1.8));
    if (aNote > 0.02) {
      c.save(); c.globalAlpha *= aNote;
      W5.arrow(c, 424, bn.collarY, bx + 26, bn.collarY, COL.coral, 3.5, 11);
      c.restore();
      P(c, aNote, L('空氣孔關閉（空氣進不去）', 'Air Hole Closed (No Premixed Air)'), 596, bn.collarY, COL.coral, 20, 'center', false, 326);
    }

    /* 右側重點面板 */
    const aCard = ease(seg(u, 2.0, 2.9));
    O2.panel(c, 536, 118, 388, 232, { a: aCard, col: 'rgba(255,128,64,0.55)' });
    T(c, aCard, L('不完全燃燒的特徵', 'Incomplete Combustion Signs'), 730, 152, COL.coral, 23, 'center', false, 356);
    if (aCard > 0.02) {
      T(c, aCard, L('• 火焰呈黃色、搖晃且溫度較低', '• Yellow, flickering, cooler flame'), 558, 198, COL.yellow, 20, 'left', false, 346);
      T(c, aCard, L('• 熾熱碳粒（C）發黃光並冒黑煙', '• Glowing carbon soot (C) blackens pots'), 558, 240, COL.white, 20, 'left', false, 346);
      T(c, aCard, L('• 同時產生無色無味劇毒 CO！', '• Produces odourless, toxic CO gas!'), 558, 282, COL.coral, 20, 'left', false, 346);
      P(c, ease(seg(u, 3.2, 4.0)), L('鍋底變黑＝瓦斯爐空氣不足警訊', 'Blackened Pot = Stove Needs More Air'), 730, 324, COL.yellow, 19, 'center', false, 356);
    }

    O2.caption(c, ease(seg(u, 4.2, 5.0)), L('空氣混入不足時發生不完全燃燒：未燒完的碳粒使火焰變黃、燻黑器皿，並產生一氧化碳', 'With too little air, unburnt carbon makes the flame yellow, blackens dishes, and forms toxic CO'));
  }

  /* ── 步驟 2：手轉開空氣調節環 → 氧氣吸入 → 雙層藍焰 ── */
  function drawStep2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.backdrop(c, { bench: 444 });
    O2.titlePill(c, k, L('2 轉開空氣孔：氧氣充足預混 → 高溫藍色火焰', '2 Open Air Hole: Premixed O₂ → Hot Clean Blue Flame'));

    const bx = 306, botY = 444;
    const airOpen = ease(seg(u, 0.7, 2.4));
    const bn = O2.bunsen(c, bx, botY, airOpen, 1, t, { a: k });

    /* 官方 3D 手部模型（pinch_three）轉開調節環後退開 */
    const handA = seg(u, 0.2, 0.6) * (1 - seg(u, 2.7, 3.3));
    if (handA > 0.02) {
      const hx = bx + 20 + lerp(-4, 6, airOpen);
      const hy = bn.collarY + 2;
      O2.hand(c, 'pinch_three', hx, hy, 0.22, { a: handA, flipX: true });
    }

    /* 空氣孔打開後，兩側 O2 氣流吸入燈管！ */
    if (airOpen > 0.25) {
      const kO2 = ease(seg(u, 1.6, 2.5));
      c.save(); c.globalAlpha *= kO2;
      for (let side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const ph = (t * 1.1 + i / 3) % 1;
          const ox = bx + side * lerp(84, 18, ph);
          const oy = bn.collarY + Math.sin(ph * Math.PI) * -4;
          c.fillStyle = W5.rgba(COL.teal, 0.85 * (1 - ph * 0.3));
          c.beginPath(); c.arc(ox, oy, 4.5, 0, TAU); c.fill();
        }
      }
      c.restore();
      P(c, kO2, L('空氣（O₂）由空氣孔吸入混合', 'Air (O₂) Drawn Into Collar'), bx, bn.collarY + 46, COL.teal, 19, 'center', false, 310);
    }

    /* 上方乾淨白瓷蒸發皿（完全燃燒不燻黑！） */
    const dishA = ease(seg(u, 2.2, 3.0));
    if (dishA > 0.02) {
      O2.evapDish(c, bx, 152, { a: dishA, soot: 0, mist: 0.75, rx: 48, ry: 20, tongDir: -1 });
      P(c, dishA, L('皿底潔白無黑煙（僅水蒸氣凝結）', 'Dish Stays Clean (Only H₂O Vapour)'), bx, 104, COL.green, 19, 'center', false, 350);
    }

    /* 右側重點面板 */
    const aCard = ease(seg(u, 2.4, 3.2));
    O2.panel(c, 536, 118, 388, 232, { a: aCard, col: 'rgba(77,210,255,0.55)' });
    T(c, aCard, L('完全燃燒的特徵', 'Complete Combustion Signs'), 730, 152, COL.teal, 23, 'center', false, 356);
    if (aCard > 0.02) {
      T(c, aCard, L('• 火焰呈穩定藍色（內焰＋外焰）', '• Steady double-cone blue flame'), 558, 198, COL.teal, 20, 'left', false, 346);
      T(c, aCard, L('• 燃燒完全、放熱多、火焰溫度高', '• High temperature & clean heat'), 558, 240, COL.yellow, 20, 'left', false, 346);
      T(c, aCard, L('• 產物只有 CO₂ 與 H₂O，無黑煙', '• Only CO₂ and H₂O — zero soot'), 558, 282, COL.green, 20, 'left', false, 346);
      P(c, ease(seg(u, 3.4, 4.2)), L('實驗加熱應調成藍色火焰', 'Use Blue Flame for Lab Heating'), 730, 324, COL.green, 19, 'center', false, 356);
    }

    O2.caption(c, ease(seg(u, 4.3, 5.1)), L('空氣充足時烴類完全燃燒：火焰呈藍色、溫度高，只生成二氧化碳（CO₂）與水（H₂O）', 'With plenty of air, hydrocarbons burn completely with a hot blue flame into CO₂ and H₂O'));
  }

  /* ── 步驟 3：微觀分子方程式對照 ── */
  function drawStep3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('3 微觀產物比一比：CO₂＋H₂O 對決 碳粒 C＋劇毒 CO', '3 Molecular Products: CO₂ + H₂O vs Soot (C) + Toxic CO'));

    const bob = Math.sin(t * 2.5) * 3;

    /* 上半部：完全燃燒 CH4 + 2O2 -> CO2 + 2H2O */
    O2.panel(c, 36, 92, 888, 178, { a: k, col: 'rgba(77,210,255,0.55)' });
    P(c, k, L('氧氣充足（藍焰）', 'Enough O₂ (Blue)'), 138, 122, COL.teal, 19, 'center', false, 184);

    O2.withA(c, k, () => {
      O2.mol(c, O2.MOL.CH4, 150, 194 + bob, { scale: 32, atomScale: 0.68 });
      O2.fx(c, 'CH4', 150, 246, COL.white, 20);

      T(c, 1, '＋', 238, 194, COL.white, 26);

      O2.mol(c, O2.MOL.O2, 322, 174 - bob, { scale: 32, atomScale: 0.68 });
      O2.mol(c, O2.MOL.O2, 322, 214 + bob, { scale: 32, atomScale: 0.68 });
      O2.fx(c, '2 O2', 322, 248, COL.coral, 20);

      W5.arrow(c, 404, 194, 492, 194, COL.teal, 4.5, 13);
      T(c, 1, L('完全燃燒', 'Complete'), 448, 170, COL.teal, 18);

      O2.mol(c, O2.MOL.CO2, 594, 194 + bob, { scale: 34, atomScale: 0.72 });
      O2.fx(c, 'CO2', 594, 246, COL.green, 21);

      T(c, 1, '＋', 694, 194, COL.white, 26);

      O2.mol(c, O2.MOL.H2O, 796, 174 - bob, { scale: 30, atomScale: 0.66 });
      O2.mol(c, O2.MOL.H2O, 796, 216 + bob, { scale: 30, atomScale: 0.66 });
      O2.fx(c, '2 H2O', 796, 248, COL.teal, 21);
    });

    /* 下半部：不完全燃燒 CH4 + 不足 O2 -> C(黑煙) + CO(劇毒) + H2O */
    const aBot = ease(seg(u, 1.8, 2.7));
    O2.panel(c, 36, 286, 888, 180, { a: aBot, col: 'rgba(255,128,64,0.6)' });
    P(c, aBot, L('氧氣不足（黃焰）', 'Low O₂ (Yellow)'), 138, 316, COL.coral, 19, 'center', false, 184);

    if (aBot > 0.02) {
      O2.withA(c, aBot, () => {
        O2.mol(c, O2.MOL.CH4, 150, 388 - bob, { scale: 32, atomScale: 0.68 });
        O2.fx(c, 'CH4', 150, 440, COL.white, 20);

        T(c, 1, '＋', 238, 388, COL.white, 26);

        /* 只有少量 O2 */
        O2.mol(c, O2.MOL.O2, 322, 388 + bob, { scale: 32, atomScale: 0.68 });
        T(c, 1, L('不足 O₂', 'Limited O₂'), 322, 440, COL.coral, 19);

        W5.arrow(c, 404, 388, 492, 388, COL.coral, 4.5, 13);
        T(c, 1, L('不完全燃燒', 'Incomplete'), 448, 364, COL.coral, 18);

        /* 碳粒 C（黑煙） */
        O2.atom(c, 552, 380 + bob, 'C', 18, {});
        O2.atom(c, 582, 396 - bob, 'C', 15, {});
        T(c, 1, L('碳粒 C（黑煙）', 'Soot (C)'), 568, 440, COL.yellow, 19);

        T(c, 1, '＋', 646, 388, COL.white, 24);

        /* 一氧化碳 CO（紅橘警訊光暈） */
        W5.glow(c, 722, 388, 46, COL.red, 0.35 + 0.2 * Math.sin(t * 6));
        O2.mol(c, O2.MOL.CO, 722, 388 - bob, { scale: 34, atomScale: 0.72 });
        T(c, 1, L('CO（劇毒！）', 'CO (Toxic!)'), 722, 440, COL.red, 20);

        T(c, 1, '＋', 798, 388, COL.white, 24);
        O2.mol(c, O2.MOL.H2O, 858, 388 + bob, { scale: 30, atomScale: 0.66 });
        O2.fx(c, 'H2O', 858, 440, COL.teal, 20);
      });
    }

    O2.caption(c, ease(seg(u, 3.6, 4.4)), L('一氧化碳（CO）無色、無味卻有劇毒，會與血紅素結合導致缺氧中毒！', 'Carbon monoxide (CO) is colourless, odourless and deadly, blocking oxygen transport in blood!'));
  }

  /* ── 步驟 4：居家熱水器通風安全對照 ── */
  function drawStep4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('4 居家安全：瓦斯熱水器務必保持室內通風！', '4 Home Safety: Always Ventilate Gas Water Heaters!'));

    /* 左卡：門窗緊閉 → 室內 CO 累積（危險） */
    O2.panel(c, 36, 94, 430, 368, { a: k, col: 'rgba(255,77,77,0.62)' });
    T(c, k, L('✘ 門窗緊閉（通風不良）', '✘ Windows Shut (Poor Airflow)'), 251, 128, COL.red, 23, 'center', false, 396);

    O2.withA(c, k, () => {
      /* 緊閉窗戶 */
      c.fillStyle = 'rgba(180,215,230,0.12)'; c.strokeStyle = '#7e8e8b'; c.lineWidth = 3;
      W5.rr(c, 64, 168, 92, 118, 6); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(110, 168); c.lineTo(110, 286); c.stroke();
      W5.label(c, L('緊閉', 'SHUT'), 110, 308, COL.coral, 18);

      /* 熱水器（黃焰） */
      c.fillStyle = '#d8dedc'; c.strokeStyle = '#4e5b58'; c.lineWidth = 2.5;
      W5.rr(c, 226, 174, 112, 152, 10); c.fill(); c.stroke();
      c.fillStyle = '#1b2623'; W5.rr(c, 250, 266, 64, 38, 6); c.fill();
      for (let i = 0; i < 3; i++) {
        const fx = 264 + i * 18, fh = 22 + Math.sin(t * 11 + i) * 4;
        c.fillStyle = '#ffb038';
        c.beginPath(); c.moveTo(fx - 6, 300); c.quadraticCurveTo(fx, 300 - fh, fx + 6, 300); c.fill();
      }

      /* 室內飄散累積的紅橘 CO 分子 */
      for (let i = 0; i < 8; i++) {
        const px = 84 + ((hash(i * 11) * 330 + Math.sin(t * 1.4 + i) * 28) % 340 + 340) % 340;
        const py = 166 + ((hash(i * 17) * 190 + Math.cos(t * 1.2 + i * 2) * 22) % 190 + 190) % 190;
        W5.glow(c, px, py, 20, COL.red, 0.32);
        c.fillStyle = COL.red; c.beginPath(); c.arc(px, py, 7, 0, TAU); c.fill();
      }
      P(c, 1, L('氧氣越燒越少 → CO 瀰漫室內！', 'O₂ Drops → Deadly CO Builds Up!'), 251, 418, COL.red, 20, 'center', false, 396);
    });

    /* 右卡：開窗通風＋排氣順暢 → 藍焰安全 */
    const aR = ease(seg(u, 1.4, 2.3));
    O2.panel(c, 494, 94, 430, 368, { a: aR, col: 'rgba(51,204,153,0.62)' });
    T(c, aR, L('✔ 保持通風／裝設戶外排氣', '✔ Open Window & Vent Outdoors'), 709, 128, COL.green, 23, 'center', false, 396);

    if (aR > 0.02) {
      O2.withA(c, aR, () => {
        /* 打開的窗戶＋新鮮空氣箭頭 */
        c.fillStyle = 'rgba(77,210,255,0.16)'; c.strokeStyle = COL.teal; c.lineWidth = 3;
        W5.rr(c, 522, 168, 92, 118, 6); c.fill(); c.stroke();
        c.fillStyle = 'rgba(17,38,31,0.85)'; W5.rr(c, 524, 170, 42, 114, 4); c.fill(); c.stroke();
        W5.label(c, L('開窗', 'OPEN'), 568, 308, COL.teal, 18);

        /* 新鮮 O2 流入粒子 */
        for (let i = 0; i < 4; i++) {
          const f = (t * 0.65 + i / 4) % 1;
          const ox = lerp(552, 682, f), oy = 228 + Math.sin(f * 6 + i) * 10;
          c.fillStyle = COL.teal; c.beginPath(); c.arc(ox, oy, 4.5, 0, TAU); c.fill();
        }
        W5.arrow(c, 560, 228, 668, 228, COL.teal, 3.5, 11);

        /* 熱水器（穩定藍焰＋排氣管通往室外） */
        c.strokeStyle = '#9aa8ac'; c.lineWidth = 14; c.lineCap = 'round';
        c.beginPath(); c.moveTo(750, 174); c.lineTo(750, 148); c.lineTo(896, 148); c.stroke();
        c.fillStyle = '#d8dedc'; c.strokeStyle = '#4e5b58'; c.lineWidth = 2.5;
        W5.rr(c, 694, 174, 112, 152, 10); c.fill(); c.stroke();
        c.fillStyle = '#1b2623'; W5.rr(c, 718, 266, 64, 38, 6); c.fill();
        for (let i = 0; i < 3; i++) {
          const fx = 732 + i * 18, fh = 19 + Math.sin(t * 18 + i) * 2;
          c.fillStyle = '#4dd2ff';
          c.beginPath(); c.moveTo(fx - 6, 300); c.quadraticCurveTo(fx, 300 - fh, fx + 6, 300); c.fill();
        }
        W5.arrow(c, 816, 148, 888, 148, COL.green, 3, 10);

        P(c, 1, L('新鮮空氣充足 → 藍色火焰完全燃燒', 'Fresh O₂ → Clean Blue Combustion'), 709, 418, COL.green, 20, 'center', false, 396);
      });
    }

    O2.caption(c, ease(seg(u, 3.2, 4.0)), L('冬天使用瓦斯熱水器與瓦斯爐，務必留窗通風並確認排氣正常，遠離一氧化碳中毒', 'Keep windows cracked and vents clear when using gas heaters or stoves to prevent CO poisoning'));
  }

  function draw(c, s) {
    if (s.n >= 3) O2.backdrop(c);
    if (s.n === 1) drawStep1(c, s);
    else if (s.n === 2) drawStep2(c, s);
    else if (s.n === 3) drawStep3(c, s);
    else drawStep4(c, s);
  }

  W5.register('burn', { canvas: 'cvs-burn', steps: DUR, draw });
})();
