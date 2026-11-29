/* ==================================================================
   organics_2_fats_1128_v1.js ｜ 生物體內的酯類：油脂＝三酸甘油酯（cvs-fats，960×540）
   四步：1 甘油＋三個脂肪酸 → 2 動物脂：飽和・固態 → 3 植物油：不飽和・液態 → 4 生理功能與飲食提醒
   純函式 draw(c, s)，確定性時間軸，無 Math.random。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O2 === 'undefined') return;

  const COL = W5.COL, TAU = Math.PI * 2;
  const clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp, seg = W5.seg, hash = W5.hash;
  const L = O2.L, T = O2.T, P = O2.P;
  const DUR = [10, 10, 10, 10];

  /* ── 步驟 1：1 甘油（丙三醇）＋ 3 脂肪酸 → 三酸甘油酯 ＋ 3 H₂O ── */
  function drawStep1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('1 油脂也是酯類！1 甘油 ＋ 3 脂肪酸 → 三酸甘油酯 ＋ 3 水', '1 Fats Are Esters! 1 Glycerol + 3 Fatty Acids → Triglyceride + 3 H₂O'));

    O2.panel(c, 36, 94, 888, 368, { a: k, col: 'rgba(255,224,102,0.5)' });
    const join = ease(seg(u, 1.2, 3.0));
    const gx = lerp(156, 268, join);
    const fx0 = lerp(388, 336, join);
    const ys = [196, 268, 340];

    O2.withA(c, k, () => {
      /* 甘油直立三碳骨架 */
      c.fillStyle = 'rgba(77,210,255,0.22)'; c.strokeStyle = COL.teal; c.lineWidth = 3;
      W5.rr(c, gx - 34, 162, 68, 212, 22); c.fill(); c.stroke();
      ys.forEach(y => O2.atom(c, gx, y, 'C', 16, {}));
      if (join < 0.45) {
        T(c, 1 - join * 2, L('甘油（丙三醇）', 'Glycerol (3 −OH)'), gx, 134, COL.teal, 20, 'center', false, 200);
      }

      /* 三條長脂肪酸鏈 */
      ys.forEach((y, r) => {
        const wave = Math.sin(t * 2.4 + r) * 2;
        if (join < 0.5) {
          O2.fx(c, '−OH', gx + 54, y, COL.teal, 19, 'center', 1 - join * 2);
          O2.fx(c, 'HOOC−', fx0 - 38, y, COL.coral, 19, 'center', 1 - join * 2);
        } else {
          const kE = (join - 0.5) * 2;
          c.fillStyle = 'rgba(51,204,153,0.25)'; c.strokeStyle = COL.green; c.lineWidth = 2.2;
          W5.rr(c, gx + 34, y - 16, 72, 32, 10); c.fill(); c.stroke();
          O2.fx(c, '−COO−', gx + 70, y, COL.green, 17, 'center', kE);
        }

        /* 鋸齒長碳鏈尾巴 */
        const startX = join < 0.5 ? fx0 + 6 : gx + 114;
        for (let m = 0; m < 8; m++) {
          const x1 = startX + m * 24, y1 = y + (m % 2 ? 7 : -7) + wave;
          if (m < 7) O2.bond(c, x1, y1, startX + (m + 1) * 24, y + ((m + 1) % 2 ? 7 : -7) + wave, { lw: 4, col: COL.yellow });
          O2.atom(c, x1, y1, 'C', 8, { label: false });
        }
      });

      if (join < 0.45) {
        T(c, 1 - join * 2, L('3 分子長鏈脂肪酸', '3 Long Fatty Acid Chains'), 510, 134, COL.coral, 20);
      } else {
        const aP = ease(seg(u, 2.5, 3.3));
        T(c, aP, L('三酸甘油酯（大分子酯類，含 C・H・O）', 'Triglyceride (Large Ester of C, H, O)'), 472, 134, COL.green, 21, 'center', false, 440);
        /* 右側脫出的 3 顆水分子 */
        ys.forEach((y, r) => {
          O2.mol(c, O2.MOL.H2O, 812, y + Math.sin(t * 3 + r) * 3, { scale: 26, atomScale: 0.58, a: aP });
        });
        O2.fxPill(c, aP, '+ 3 H2O', 812, 134, COL.teal, 22, 150);
      }

      P(c, ease(seg(u, 3.2, 4.0)), L('注意：油脂分子量雖大，但不是聚合物！', 'Note: Large Ester Molecule (Not a Polymer)'), 480, 422, COL.yellow, 20, 'center', false, 580);
    });

    O2.caption(c, ease(seg(u, 3.8, 4.6)), L('生物體內的脂肪與油統稱「油脂」，學名三酸甘油酯，由甘油與脂肪酸脫水酯化而成', 'Biological fats and oils are triglycerides formed from glycerol plus three fatty acids'));
  }

  /* ── 步驟 2：動物性脂肪（飽和脂肪酸多 → 碳鏈筆直緊密堆疊 → 室溫固態） ── */
  function drawStep2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('2 動物性脂肪（豬油・牛油）：飽和脂肪酸多 → 室溫固態', '2 Animal Fats (Lard & Butter): Saturated Chains Pack Tightly → Solid'));

    /* 左半：筆直飽和碳鏈像磚塊一樣緊密堆疊 */
    O2.panel(c, 36, 94, 468, 368, { a: k, col: 'rgba(255,128,64,0.55)' });
    T(c, k, L('微觀：飽和脂肪酸（全單鍵・筆直）', 'Microscopic: Straight Saturated Chains'), 270, 128, COL.coral, 21, 'center', false, 436);

    O2.withA(c, k, () => {
      for (let r = 0; r < 5; r++) {
        const ry = 186 + r * 36 + Math.sin(t * 5 + r) * 1.0;
        for (let m = 0; m < 11; m++) {
          const rx = 92 + m * 34, yy = ry + (m % 2 ? 5 : -5);
          if (m < 10) O2.bond(c, rx, yy, 92 + (m + 1) * 34, ry + ((m + 1) % 2 ? 5 : -5), { lw: 4, col: '#f2c97d' });
          O2.atom(c, rx, yy, 'C', 8, { label: false });
        }
      }
      P(c, 1, L('彼此緊密堆疊 → 熔點高・不易流動', 'Pack Tightly Together → Higher Melting Point'), 270, 416, COL.yellow, 20, 'center', false, 436);
    });

    /* 右半：室溫固態奶油／豬油塊＋健康提醒 */
    const aR = ease(seg(u, 1.2, 2.1));
    O2.panel(c, 520, 94, 404, 368, { a: aR, col: 'rgba(255,224,102,0.55)' });
    if (aR > 0.02) {
      T(c, aR, L('常溫（25°C）狀態：固態（脂）', 'At Room Temp (25°C): SOLID Fat'), 722, 128, COL.yellow, 22, 'center', false, 372);
      O2.withA(c, aR, () => {
        /* 瓷盤上的固態奶油／豬油方塊 */
        c.fillStyle = '#dce4e1'; c.beginPath(); c.ellipse(722, 276, 128, 28, 0, 0, TAU); c.fill();
        const bg = c.createLinearGradient(646, 204, 798, 276);
        bg.addColorStop(0, '#fff5c0'); bg.addColorStop(1, '#e8cb68');
        c.fillStyle = bg; c.strokeStyle = '#9c8230'; c.lineWidth = 2.5;
        W5.rr(c, 648, 202, 148, 68, 10); c.fill(); c.stroke();
        W5.label(c, L('豬油・牛油・奶油', 'Lard · Butter'), 722, 236, O2.INK, 20);

        T(c, 1, L('• 來源：多取自動物皮下或內臟脂肪', '• Mostly from animal sources'), 546, 336, COL.white, 19, 'left', false, 360);
        T(c, 1, L('• 飲食提醒：過量易提高心血管疾病風險', '• Excess intake raises heart risk'), 546, 376, COL.coral, 19, 'left', false, 364);
        P(c, 1, L('飽和脂肪酸較多 → 室溫呈固態', 'Rich in Saturated Fat → Solid at 25°C'), 722, 422, COL.coral, 19, 'center', false, 372);
      });
    }

    O2.caption(c, ease(seg(u, 3.2, 4.0)), L('動物性脂肪含較多「飽和脂肪酸」，分子筆直容易緊密排列，在室溫下多呈固態', 'Animal fats contain straight saturated fatty acids that pack closely into a solid at room temp'));
  }

  /* ── 步驟 3：植物性油（不飽和脂肪酸多 → C=C 雙鍵彎折 → 室溫液態） ── */
  function drawStep3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('3 植物性油脂（沙拉油・橄欖油）：不飽和脂肪酸多 → 室溫液態', '3 Plant Oils (Olive & Soybean): Bent Unsaturated Chains → Liquid'));

    /* 左半：含 C=C 雙鍵彎折的不飽和脂肪酸鏈，空隙大易滑動 */
    O2.panel(c, 36, 94, 468, 368, { a: k, col: 'rgba(51,204,153,0.55)' });
    T(c, k, L('微觀：不飽和脂肪酸（C＝C 雙鍵彎折）', 'Microscopic: Bent Unsaturated Chains (C=C)'), 270, 128, COL.green, 21, 'center', false, 436);

    O2.withA(c, k, () => {
      for (let r = 0; r < 3; r++) {
        const baseX = 96 + Math.sin(t * 2.2 + r * 1.9) * 14;
        const baseY = 192 + r * 74;
        const pts = [];
        for (let m = 0; m < 10; m++) {
          const bendY = m > 4 ? (m - 4) * 9 : 0;
          pts.push({ x: baseX + m * 33, y: baseY + bendY + (m % 2 ? 4 : -4) });
        }
        for (let m = 0; m < 9; m++) {
          const isDbl = m === 4;
          O2.bond(c, pts[m].x, pts[m].y, pts[m + 1].x, pts[m + 1].y, {
            order: isDbl ? 2 : 1, lw: 3.8, gap: 6, col: isDbl ? COL.teal : '#a8e6a3'
          });
        }
        pts.forEach((p, m) => O2.atom(c, p.x, p.y, 'C', 8, { label: false, glow: m === 4 || m === 5 ? COL.teal : null }));
      }
      P(c, 1, L('鏈彎曲留空隙 → 不易堆疊・自由流動', 'Kinks Leave Gaps → Flows as Liquid'), 270, 416, COL.green, 20, 'center', false, 436);
    });

    /* 右半：室溫液態橄欖油／大豆油瓶＋勿高溫油炸提醒 */
    const aR = ease(seg(u, 1.2, 2.1));
    O2.panel(c, 520, 94, 404, 368, { a: aR, col: 'rgba(77,210,255,0.55)' });
    if (aR > 0.02) {
      T(c, aR, L('常溫（25°C）狀態：液態（油）', 'At Room Temp (25°C): LIQUID Oil'), 722, 128, COL.teal, 22, 'center', false, 372);
      O2.withA(c, aR, () => {
        /* 燒杯內晃動的金黃植物油 */
        O2.beaker(c, 722, 312, 148, 138, {
          level: 0.66, colTop: 'rgba(255,224,92,0.82)', col: 'rgba(218,172,44,0.86)',
          inner: (cc, g) => {
            const wv = Math.sin(t * 3) * 3;
            cc.fillStyle = 'rgba(255,248,190,0.45)';
            cc.beginPath(); cc.ellipse(722 + wv * 4, g.waterTop + 8, 56, 5, 0, 0, TAU); cc.fill();
          }
        });
        T(c, 1, L('• 來源：大豆油、橄欖油、葵花油等', '• Soybean, olive, sunflower oils'), 546, 344, COL.white, 19, 'left', false, 360);
        T(c, 1, L('• 注意：高溫反覆油炸易變質產生致癌物', '• Avoid overheating / deep-frying!'), 546, 382, COL.coral, 19, 'left', false, 364);
        P(c, 1, L('不飽和脂肪酸較多 → 室溫呈液態', 'Rich in Unsaturated Fat → Liquid at 25°C'), 722, 424, COL.teal, 19, 'center', false, 372);
      });
    }

    O2.caption(c, ease(seg(u, 3.2, 4.0)), L('植物性油脂含較多「不飽和脂肪酸」，碳鏈彎折不易堆疊，室溫下呈液態，但不宜高溫油炸', 'Plant oils contain bent unsaturated chains so they stay liquid at room temp; avoid overheating'));
  }

  /* ── 步驟 4：油脂三大生理功能與浮於水面特性 ── */
  function drawStep4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('4 油脂在人體的三大功能 與 難溶於水・比水輕', '4 Three Roles of Fats in the Body & Floating on Water'));

    const roles = [
      { x: 36,  cx: 178, col: COL.yellow, t0: 0.3, title: L('① 提供熱量', '① Supply Energy'), desc: L('每公克產熱高達 9 大卡', '9 kcal per gram — rich fuel'), icon: 'fire' },
      { x: 338, cx: 480, col: COL.coral,  t0: 1.0, title: L('② 維持體溫保暖', '② Thermal Insulation'), desc: L('皮下脂肪減少熱量散失', 'Subcutaneous fat keeps warm'), icon: 'warm' },
      { x: 640, cx: 782, col: COL.green,  t0: 1.7, title: L('③ 保護內臟緩衝', '③ Cushion Organs'), desc: L('像軟墊吸收外力撞擊', 'Soft pad absorbs shock'), icon: 'shield' }
    ];

    roles.forEach((r, idx) => {
      const a = ease(seg(u, r.t0, r.t0 + 0.6));
      if (a <= 0.02) return;
      O2.panel(c, r.x, 96, 284, 198, { a, col: W5.rgba(r.col, 0.6) });
      c.save(); c.globalAlpha *= a;
      const iy = 154 + Math.sin(t * 2.6 + idx) * 3;
      W5.glow(c, r.cx, iy, 36, r.col, 0.28);
      if (r.icon === 'fire') {
        c.fillStyle = r.col;
        c.beginPath(); c.moveTo(r.cx - 16, iy + 18); c.quadraticCurveTo(r.cx, iy - 24, r.cx + 16, iy + 18); c.fill();
      } else if (r.icon === 'warm') {
        c.strokeStyle = r.col; c.lineWidth = 4;
        c.beginPath(); c.arc(r.cx, iy, 20, 0, TAU); c.stroke();
        W5.label(c, '37°C', r.cx, iy, COL.white, 16, 'center', true);
      } else {
        c.strokeStyle = r.col; c.lineWidth = 4;
        c.beginPath(); c.moveTo(r.cx, iy - 22); c.lineTo(r.cx + 22, iy - 10); c.lineTo(r.cx + 16, iy + 14); c.lineTo(r.cx, iy + 24); c.lineTo(r.cx - 16, iy + 14); c.lineTo(r.cx - 22, iy - 10); c.closePath(); c.stroke();
      }
      c.restore();
      T(c, a, r.title, r.cx, 218, r.col, 23, 'center', false, 260);
      T(c, a, r.desc, r.cx, 260, COL.white, 19, 'center', false, 260);
    });

    /* 下半部：雞湯／水杯表面浮油示意 */
    const aBot = ease(seg(u, 2.4, 3.2));
    O2.panel(c, 36, 312, 888, 150, { a: aBot, col: 'rgba(77,210,255,0.5)' });
    if (aBot > 0.02) {
      O2.withA(c, aBot, () => {
        /* 湯碗剖面：金黃油珠浮在湯水最上層 */
        c.fillStyle = 'rgba(75,165,235,0.38)'; c.strokeStyle = '#dce8ec'; c.lineWidth = 3;
        W5.rr(c, 92, 344, 196, 94, 18); c.fill(); c.stroke();
        for (let i = 0; i < 6; i++) {
          const ox = 118 + i * 28 + Math.sin(t * 2 + i) * 3;
          c.fillStyle = 'rgba(255,220,86,0.9)';
          c.beginPath(); c.ellipse(ox, 354, 12, 5.5, 0, 0, TAU); c.fill();
        }
        T(c, 1, L('生活觀察：喝湯時油滴總是浮在湯水最上層！', 'Everyday Clue: Oil Droplets Always Float on Soup!'), 332, 366, COL.yellow, 22, 'left', false, 566);
        T(c, 1, L('→ 因為所有酯類（包含油脂）都「難溶於水，且密度比水小」', '→ Because all esters (including fats & oils) are insoluble and less dense than water'), 332, 412, COL.teal, 20, 'left', false, 566);
      });
    }

    O2.caption(c, ease(seg(u, 3.6, 4.4)), L('油脂能提供熱量、保暖並保護內臟；和所有酯類一樣難溶於水且密度比水小', 'Fats supply energy, insulate and cushion organs; like all esters they float on water'));
  }

  function draw(c, s) {
    O2.backdrop(c);
    if (s.n === 1) drawStep1(c, s);
    else if (s.n === 2) drawStep2(c, s);
    else if (s.n === 3) drawStep3(c, s);
    else drawStep4(c, s);
  }

  W5.register('fats', { canvas: 'cvs-fats', steps: DUR, draw });
})();
