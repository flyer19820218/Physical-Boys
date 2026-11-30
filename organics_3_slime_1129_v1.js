/* ==================================================================
   organics_3_slime_1129_v1.js ｜ Tab 1-2：天然與合成聚合物・史萊姆搭橋（cvs-slime，960×540）
   四步：1 天然 vs 合成聚合物 → 2 白膠裡的長鏈分子 → 3 硼砂水搭橋成網 → 4 慢拉變長・快拉斷裂（使用官方 3D 手部姿勢庫）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O3 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, TAU = Math.PI * 2;
  const L = O3.L, T = O3.T, P = O3.P, fin = O3.fin, withA = O3.withA;

  const CH_COLS = ['#ffe066', '#4dd2ff', '#ff8040', '#33cc99', '#f472b6', '#c4b5fd'];
  const BRIDGES = [
    [0, 0.24], [0, 0.68], [1, 0.42], [1, 0.80],
    [2, 0.20], [2, 0.58], [3, 0.35], [3, 0.74],
    [4, 0.28], [4, 0.64]
  ];

  function drawLoupeChains(c, cx, cy, r, t, crossK) {
    const slide = 1 - crossK * 0.88;
    const rowY = (i, x) => {
      const offX = Math.sin(t * (1.1 + i * 0.18) + i * 1.4) * 30 * slide;
      return cy - 88 + i * 35 + Math.sin((x - cx + offX) * 0.055 + i + t * 1.6 * slide) * 7;
    };
    for (let i = 0; i < 6; i++) {
      const pts = [];
      const shift = Math.sin(t * (1.1 + i * 0.18) + i * 1.4) * 26 * slide;
      for (let x = cx - r - 12; x <= cx + r + 12; x += 10) {
        pts.push({ x: x + shift * 0.3, y: rowY(i, x) });
      }
      O3.polymerChain(c, pts, CH_COLS[i], 5.2);
    }
    if (crossK > 0.02) {
      BRIDGES.forEach(([ri, u], bi) => {
        const kk = clamp01((crossK * 1.35) - bi * 0.04);
        const bx = cx - r * 0.72 + u * r * 1.44 + Math.sin(t * 2.2 + bi) * 2.5;
        O3.crossBridge(c, bx, rowY(ri, bx), bx, rowY(ri + 1, bx), COL.coral, kk);
      });
    }
  }

  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 1, 0, 0.4), L('依來源分兩大類：生物體製造 vs 人工石化合成', 'Two Origins: Natural Polymers vs Synthetic Polymers'), COL.yellow);

    /* 左欄：天然聚合物 */
    const aL = fin(s, 1, 0.3, 0.5);
    O3.panel(c, 40, 100, 424, 360, { a: aL, col: COL.green });
    P(c, aL, L('🌱 天然聚合物（來自生物體）', '🌱 Natural Polymers (from life)'), 252, 132, COL.green, 22, 'center', false, 392);

    const natItems = [
      [L('澱粉・肝糖', 'Starch & glycogen'), L('儲存能量的多醣（單體：葡萄糖）', 'Energy polysaccharides (glucose)'), COL.yellow],
      [L('纖維素', 'Cellulose'), L('棉、麻、植物細胞壁（單體：葡萄糖）', 'Cotton, linen, cell walls (glucose)'), COL.green],
      [L('蛋白質', 'Proteins'), L('蠶絲、羊毛、肌肉（單體：胺基酸）', 'Silk, wool, muscle (amino acids)'), COL.pink],
      [L('天然橡膠', 'Natural rubber'), L('由橡膠樹汁液採集而成', 'Tapped from rubber tree latex'), COL.teal]
    ];
    natItems.forEach((it, i) => {
      const ia = fin(s, 1, 0.8 + i * 0.5, 0.45);
      const yy = 182 + i * 66 + Math.sin(t * 2 + i) * 1.5;
      O3.panel(c, 62, yy - 24, 380, 54, { a: ia, col: it[2], bg: 'rgba(11,26,21,0.72)', r: 10, lw: 1.6 });
      T(c, ia, it[0], 78, yy - 4, it[2], 21, 'left', false, 160);
      T(c, ia, it[1], 78, yy + 18, COL.white, 17, 'left', false, 350);
    });

    /* 右欄：合成聚合物 */
    const aR = fin(s, 1, 1.4, 0.5);
    O3.panel(c, 496, 100, 424, 360, { a: aR, col: COL.teal });
    P(c, aR, L('🏭 合成聚合物（石化人工合成）', '🏭 Synthetic Polymers (man-made)'), 708, 132, COL.teal, 22, 'center', false, 392);

    const synItems = [
      [L('各種塑膠', 'Plastics'), L('PE、PP、PET、PVC、PS、美耐皿', 'PE, PP, PET, PVC, PS, melamine'), COL.teal],
      [L('合成纖維', 'Synthetic fibers'), L('耐綸（尼龍）、聚酯纖維、壓克力纖維', 'Nylon, polyester, acrylic fibers'), COL.yellow],
      [L('合成橡膠與輪胎', 'Synthetic rubber'), L('人工聚合再硫化交聯，耐磨有彈性', 'Cross-linked for tough car tires'), COL.coral]
    ];
    synItems.forEach((it, i) => {
      const ia = fin(s, 1, 2.0 + i * 0.6, 0.45);
      const yy = 194 + i * 82 + Math.cos(t * 2 + i) * 1.5;
      O3.panel(c, 518, yy - 28, 380, 66, { a: ia, col: it[2], bg: 'rgba(11,26,21,0.72)', r: 10, lw: 1.6 });
      T(c, ia, it[0], 536, yy - 6, it[2], 22, 'left', false, 200);
      T(c, ia, it[1], 536, yy + 20, COL.white, 18, 'left', false, 348);
    });

    O3.caption(c, fin(s, 1, 4.8, 0.5), L('分清楚：天然橡膠、蠶絲、棉麻是「天然」；塑膠袋、耐綸、輪胎是「合成」！', 'Natural rubber, silk & cotton are natural; plastics, nylon & tires are synthetic!'), COL.yellow);
  }

  function drawStep2(c, s) {
    O3.backdrop(c, { bench: 446 });
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 2, 0, 0.4), L('白膠含長鏈「聚乙烯醇（PVA）」：分子鏈彼此滑動而能流動', 'White glue contains long PVA chains that slide past each other'), COL.teal);

    const pourK = ease(seg(u, 0.6, 3.2));
    const lv = 0.12 + 0.46 * pourK;

    /* 燒杯裝白膠 */
    O3.beaker(c, 250, 446, 156, 162, {
      level: lv,
      liq: 'rgba(244,243,236,0.92)',
      meniscus: '#ffffff',
      wob: 2.5,
      phase: t * 3
    });
    T(c, 1, L('白膠（PVA 水溶液）', 'White glue (PVA)'), 250, 464, COL.white, 20, 'center', false, 240);

    /* 擠壓白膠瓶（倒立擠出白膠柱） */
    const bottleA = 1 - ease(seg(u, 4.0, 4.8));
    if (bottleA > 0.02) {
      withA(c, bottleA, () => {
        const bx = 250, by = 166 + Math.sin(t * 4) * 3;
        if (u > 0.5 && u < 3.6) {
          c.strokeStyle = '#f6f5ee'; c.lineWidth = 8; c.lineCap = 'round';
          c.beginPath(); c.moveTo(bx, by + 68); c.lineTo(bx + Math.sin(t * 7) * 3, 446 - 156 * lv); c.stroke();
        }
        c.save(); c.translate(bx, by);
        c.fillStyle = '#f2f0e6'; c.strokeStyle = '#6d7c78'; c.lineWidth = 2;
        W5.rr(c, -28, -46, 56, 86, 12); c.fill(); c.stroke();
        c.fillStyle = '#4dd2ff'; c.fillRect(-27, -14, 54, 24);
        c.fillStyle = '#ff6b4a';
        c.beginPath(); c.moveTo(-12, 40); c.lineTo(12, 40); c.lineTo(4, 68); c.lineTo(-4, 68); c.closePath(); c.fill();
        c.restore();
      });
    }

    /* 右側放大鏡：自由滑動的長鏈 */
    const lk = ease(seg(u, 1.4, 2.4));
    O3.loupe(c, 660, 268, 134, lk, cc => {
      drawLoupeChains(cc, 660, 268, 134, t, 0);
    }, { from: [290, 392], rim: COL.teal });

    P(c, fin(s, 2, 2.4, 0.5), L('微觀：長鏈分子彼此滑動，沒有橫橋綁住', 'Microscopic: long chains slide freely with no cross-links'), 660, 434, COL.teal, 20, 'center', false, 500);
    O3.caption(c, fin(s, 2, 4.5, 0.5), L('還沒加硼砂前，長鏈像滑溜的麵條互相滑開，所以白膠仍是會流動的液體。', 'Before borax, the long PVA chains slide past one another like wet noodles.'), COL.yellow);
  }

  function drawStep3(c, s) {
    O3.backdrop(c, { bench: 446 });
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 3, 0, 0.4), L('加入硼砂水攪拌：硼砂在長鏈分子之間「搭橋」連成網狀！', 'Add Borax & Stir: Borax builds cross-link bridges between chains!'), COL.yellow);

    const appP = ease(seg(u, 0.15, 0.75));
    const pourP = ease(seg(u, 0.75, 2.55));
    const pourA = 1 - ease(seg(u, 2.65, 3.15));
    const crossK = ease(seg(u, 2.75, 5.8));

    /* 杯中白膠漸變成彈性史萊姆團 */
    const cx = 256, botY = 446;
    const liqLv = (0.52 + 0.10 * pourP) * (1 - clamp01((crossK - 0.15) / 0.65) * 0.65);
    const surfY = botY - 3 - 156 * liqLv;
    if (crossK < 0.78) {
      O3.beaker(c, cx, botY, 156, 162, {
        level: liqLv,
        liq: 'rgba(235,244,238,0.9)',
        wob: 2.8, phase: t * 5
      });
    } else {
      O3.beaker(c, cx, botY, 156, 162, { level: 0 });
    }
    if (crossK > 0.25) {
      const bk = clamp01((crossK - 0.25) / 0.75);
      c.save(); c.globalAlpha = bk;
      const g = c.createRadialGradient(cx - 16, botY - 48, 6, cx, botY - 38, 64);
      g.addColorStop(0, '#c8f7dc'); g.addColorStop(0.55, '#6ce0a3'); g.addColorStop(1, '#2b8a5e');
      c.fillStyle = g; c.strokeStyle = O3.INK; c.lineWidth = 2.5;
      c.beginPath();
      c.ellipse(cx + Math.sin(t * 5) * 4 * (1 - bk * 0.5), botY - 36, 58, 34 + Math.sin(t * 3.5) * 3, 0, 0, TAU);
      c.fill(); c.stroke();
      c.restore();
    }
    T(c, 1, L('反應燒杯', 'Reaction beaker'), cx, 464, COL.white, 20, 'center', false, 200);

    /* 前段：左上方順時針沿玻棒倒入硼砂水（AGENTS 3.2）；後段：玻棒攪拌成團 */
    const rodPour = { tx: cx - 58, ty: 168, bx: cx + 26, by: botY - 18 };
    if (pourA > 0.02) {
      O3.pourAlongRod(c, {
        rod: rodPour, uLip: 0.16, kind: 'beaker', R: 28, H: 80,
        fill0: 0.50, fill1: 0.0,
        approachP: appP, pourP, a: pourA,
        from: { x: 146, y: 184, ang: 0.2 },
        colTop: 'rgba(130,225,255,0.88)', col: 'rgba(77,195,245,0.82)',
        meniscusCol: 'rgba(225,250,255,0.65)',
        surfY, t
      });
      P(c, pourA, L('硼砂水溶液', 'Borax solution'), 118, 268, COL.teal, 19, 'center', false, 184);
    } else {
      const stirWave = Math.sin(t * 7.2) * (u < 6.2 ? 1 : 0.2);
      O3.glassRod(c, cx - 44 + stirWave * 28, 176, cx + 18 + stirWave * 22, botY - 20, { a: 1 });
      P(c, fin(s, 3, 3.0, 0.4), L('玻棒攪拌成團', 'Stir with rod'), cx, 146, COL.coral, 20, 'center', false, 210);
    }

    /* 右側放大鏡：硼砂搭起交聯橋 */
    O3.loupe(c, 664, 262, 136, 1, cc => {
      drawLoupeChains(cc, 664, 262, 136, t, crossK);
    }, { from: [296, 404], rim: COL.coral });

    P(c, fin(s, 3, 2.2, 0.5), L('● 硼砂搭起「交聯橋」把長鏈綁成彈性網', '● Borax bridges tie the chains into a stretchy net'), 664, 434, COL.coral, 20, 'center', false, 510);
    O3.caption(c, fin(s, 3, 5.2, 0.5), L('長鏈分子被連結成網狀結構，不容易滑開，就變成有彈性的史萊姆！', 'Linked into a 3D network, the chains resist sliding and become stretchy slime!'), COL.green);
  }

  function drawSlimePullRow(c, cy, span, snapped, labelTitle, subTxt, col, t) {
    const cx = 480, xl = cx - span / 2, xr = cx + span / 2;
    O3.panel(c, 42, cy - 72, 876, 152, { col, bg: 'rgba(23,51,42,0.78)' });
    T(c, 1, labelTitle, 66, cy - 42, col, 22, 'left', false, 420);
    T(c, 1, subTxt, 894, cy - 42, COL.white, 20, 'right', false, 430);

    /* 史萊姆本體 */
    c.save();
    c.fillStyle = '#62db9c'; c.strokeStyle = '#194d35'; c.lineWidth = 2.6;
    if (!snapped) {
      const th = Math.max(8, 34 - (span - 150) * 0.065);
      const sag = (span - 150) * 0.045;
      c.beginPath();
      c.moveTo(xl, cy - 18);
      c.quadraticCurveTo(cx, cy - th / 2 + sag, xr, cy - 18);
      c.lineTo(xr, cy + 18);
      c.quadraticCurveTo(cx, cy + th / 2 + sag, xl, cy + 18);
      c.closePath(); c.fill(); c.stroke();
    } else {
      const sw = Math.sin(t * 6) * 4;
      [[xl, 1], [xr, -1]].forEach(([x, dir]) => {
        c.beginPath();
        c.moveTo(x, cy - 18);
        c.quadraticCurveTo(x + dir * 48, cy - 8, x + dir * 34 + sw, cy + 38);
        c.quadraticCurveTo(x + dir * 18 + sw, cy + 50, x + dir * 8, cy + 32);
        c.lineTo(x, cy + 18);
        c.closePath(); c.fill(); c.stroke();
      });
      O3.T(c, 1, L('啪！斷裂', 'SNAP!'), cx, cy + 8, COL.coral, 24, 'center', false, 160);
    }
    c.restore();

    /* 左右對稱拉力夾具＋力箭頭（不使用手部動畫） */
    const aLen = snapped ? 38 : 48;
    O3.pullClamp(c, xl, cy, -1, col, { h: 40, arrowLen: aLen });
    O3.pullClamp(c, xr, cy, +1, col, { h: 40, arrowLen: aLen });
  }

  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 4, 0, 0.4), L('史萊姆的雙重脾氣：慢慢拉會變長，用力猛拉會斷掉！', 'Slime Behavior: Stretches When Pulled Slowly, Snaps When Yanked!'), COL.yellow);

    /* 上排：慢慢拉 → 越拉越長 */
    const slowCyc = (Math.sin(t * 1.4 - 0.8) + 1) * 0.5;
    const spanSlow = 160 + 270 * slowCyc;
    drawSlimePullRow(
      c, 184, spanSlow, false,
      L('① 慢慢施力拉開', '1. Pull slowly'),
      L('交聯網有時間伸展重排 ➔ 越拉越長！', 'Network has time to uncoil ➔ stretches long!'),
      COL.green, t
    );

    /* 下排：用力快拉 → 瞬間斷裂 */
    const fastPhase = ((u > 1.2 ? (u - 1.2) : 0) % 3.2) / 3.2;
    const yank = clamp01(fastPhase / 0.22);
    const snapped = fastPhase >= 0.22;
    const spanFast = snapped ? 390 + Math.min(36, (fastPhase - 0.22) * 80) : 160 + 230 * yank;
    if (u > 0.8) {
      withA(c, fin(s, 4, 0.8, 0.4), () => {
        drawSlimePullRow(
          c, 368, spanFast, snapped,
          L('② 猛力快速拉扯', '2. Yank quickly'),
          L('分子鏈來不及滑移 ➔ 當場斷成兩截！', 'No time for chains to give ➔ snaps cleanly!'),
          COL.coral, t
        );
      });
    }

    O3.caption(c, fin(s, 4, 2.4, 0.5), L('安全提醒：史萊姆含硼砂，實驗完一定要用肥皂洗手，絕對不可放進嘴巴！', 'Safety: Slime contains borax — always wash hands after playing and never put it in your mouth!'), COL.yellow);
  }

  W5.register('slime', {
    canvas: 'cvs-slime',
    steps: [11, 11, 11, 12],
    draw(c, s) {
      O3.backdrop(c);
      if (s.n === 1) drawStep1(c, s);
      else if (s.n === 2) drawStep2(c, s);
      else if (s.n === 3) drawStep3(c, s);
      else drawStep4(c, s);
    }
  });
})();
