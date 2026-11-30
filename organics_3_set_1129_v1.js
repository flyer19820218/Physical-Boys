/* ==================================================================
   organics_3_set_1129_v1.js ｜ Tab 2-2：網狀聚合物（熱固性）（cvs-set，960×540）
   四步：1 立體網狀交聯結構 → 2 150°C 加熱不熔化 → 3 300°C 高溫碳化燒焦 → 4 鏈狀 vs 網狀總對決
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O3 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, TAU = Math.PI * 2;
  const L = O3.L, T = O3.T, P = O3.P, fin = O3.fin, withA = O3.withA;

  function drawNetworkGrid(c, cx, cy, r, t, jig, charK) {
    const N = 6, sp = 38;
    const ox = cx - (N - 1) * sp / 2, oy = cy - (N - 1) * sp / 2;
    const pt = (i, j) => ({
      x: ox + i * sp + Math.sin(t * 11 + i * 2.7 + j) * jig,
      y: oy + j * sp + Math.cos(t * 10 + j * 2.3 + i) * jig
    });
    const broken = (i, j, d) => charK > 0.15 && (((i * 7 + j * 13 + d * 5) % 10) / 10 < charK * 0.75);

    const hCol = W5.mix('#ffe066', '#4a3d34', charK);
    const vCol = W5.mix('#f472b6', '#4a3d34', charK);

    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const p = pt(i, j);
        if (i < N - 1 && !broken(i, j, 0)) {
          const p2 = pt(i + 1, j);
          O3.bond(c, p.x, p.y, p2.x, p2.y, { col: hCol, lw: 4.8 });
        }
        if (j < N - 1 && !broken(i, j, 1)) {
          const p2 = pt(i, j + 1);
          O3.bond(c, p.x, p.y, p2.x, p2.y, { col: vCol, lw: 4.2 });
        }
      }
    }
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const p = pt(i, j);
        W5.ball(c, p.x, p.y, 6.5, O3.mixHex('#4dd2ff', '#2c2520', charK));
      }
    }
  }

  function drawMelamineBowl(c, cx, botY, charK) {
    c.save();
    const bodyCol = W5.mix('#f5f1e6', '#241e19', charK);
    const patCol = W5.mix('#3b82f6', '#332a24', charK);
    c.fillStyle = bodyCol; c.strokeStyle = O3.INK; c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(cx - 64, botY - 46);
    c.quadraticCurveTo(cx - 56, botY, cx - 26, botY);
    c.lineTo(cx + 26, botY);
    c.quadraticCurveTo(cx + 56, botY, cx + 64, botY - 46);
    c.closePath(); c.fill(); c.stroke();
    /* 藍色小花邊 */
    if (charK < 0.85) {
      c.strokeStyle = patCol; c.lineWidth = 3;
      c.beginPath(); c.moveTo(cx - 48, botY - 28); c.lineTo(cx + 48, botY - 28); c.stroke();
    }
    c.restore();
  }

  function drawStep1(c, s) {
    O3.backdrop(c, { bench: 448 });
    const t = s.t;
    O3.titlePill(c, fin(s, 1, 0, 0.4), L('網狀聚合物（熱固性）：分子間有立體交聯鍵，像烤熟的餅乾', 'Network Polymers (Thermosets): 3D cross-linked like a baked cookie'), COL.pink);

    /* 左側：美耐皿碗＋汽車輪胎 */
    withA(c, fin(s, 1, 0.3, 0.5), () => {
      drawMelamineBowl(c, 162, 446, 0);
      T(c, 1, L('美耐皿餐具', 'Melamine ware'), 162, 465, COL.white, 20, 'center', false, 160);

      /* 輪胎 */
      const tx = 344, ty = 392;
      c.fillStyle = '#262d30'; c.strokeStyle = O3.INK; c.lineWidth = 3;
      c.beginPath(); c.arc(tx, ty, 54, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#9aa8ad'; c.beginPath(); c.arc(tx, ty, 26, 0, TAU); c.fill(); c.stroke();
      T(c, 1, L('輪胎・環氧樹脂', 'Tires & epoxy'), 344, 465, COL.white, 20, 'center', false, 180);
    });

    /* 右側：立體網狀放大鏡 */
    O3.loupe(c, 666, 256, 134, fin(s, 1, 0.8, 0.6), cc => {
      drawNetworkGrid(cc, 666, 256, 134, t, 1.2, 0);
    }, { from: [212, 418], rim: COL.pink });

    P(c, fin(s, 1, 1.8, 0.5), L('粉紅直鍵＝立體共價交聯，把整張分子網牢牢鎖死！', 'Pink cross-links lock all chains into a rigid 3D network!'), 666, 430, COL.pink, 20, 'center', false, 520);
    O3.caption(c, fin(s, 1, 3.6, 0.5), L('常見熱固性聚合物：美耐皿（尿素／三聚氰胺樹脂）、環氧樹脂、輪胎！', 'Common thermosets: melamine/urea resins, epoxy resin, and vulcanized tires!'), COL.yellow);
  }

  function drawStep2(c, s) {
    O3.backdrop(c, { bench: 448 });
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 2, 0, 0.4), L('150°C 同台加熱：PE 保鮮膜熔成一灘，美耐皿碗完全不熔化！', 'At 150 °C: PE Cling Film Melts Flat, Melamine Bowl Does Not Melt!'), COL.yellow);

    const k = ease(seg(u, 0.5, 3.4));
    const temp = 25 + 125 * k;

    /* 加熱板 */
    W5.glow(c, 264, 370, 170, '#ff7840', 0.22 * k);
    c.fillStyle = '#dce5e2'; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
    W5.rr(c, 74, 386, 380, 60, 10); c.fill(); c.stroke();
    c.fillStyle = W5.mix('#465254', '#d9482b', k * 0.7);
    W5.rr(c, 92, 374, 344, 12, 4); c.fill(); c.stroke();
    c.fillStyle = '#152520'; W5.rr(c, 96, 398, 120, 36, 6); c.fill();
    W5.label(c, Math.round(temp) + ' °C', 156, 416, COL.coral, 23, 'center', true);

    /* 左：PE 熔成一灘 */
    c.fillStyle = 'rgba(220,242,252,0.72)'; c.strokeStyle = '#ffffff'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(172, 372, lerp(34, 62, k), lerp(30, 8, k), 0, Math.PI, TAU); c.closePath(); c.fill(); c.stroke();
    T(c, 1, L('PE：已熔化', 'PE: melted'), 172, 316, COL.teal, 20, 'center', false, 150);

    /* 右：美耐皿紋風不動 */
    drawMelamineBowl(c, 346, 374, 0);
    T(c, 1, L('美耐皿：不變形！', 'Melamine: rigid!'), 346, 300, COL.yellow, 21, 'center', false, 180);

    /* 放大鏡：網子輕微熱震動但滑不開 */
    O3.loupe(c, 678, 254, 134, 1, cc => {
      drawNetworkGrid(cc, 678, 254, 134, t, 1.2 + 2.2 * k, 0);
    }, { from: [386, 348], rim: COL.yellow });

    P(c, fin(s, 2, 2.4, 0.5), L('網狀鍵結緊緊拉住，分子鏈根本滑不開！', '3D cross-links hold tight — chains cannot slide past each other!'), 678, 430, COL.yellow, 20, 'center', false, 510);
    O3.caption(c, fin(s, 2, 4.4, 0.5), L('這就是美耐皿碗裝熱湯不會熔化變軟的原因（但仍不建議高溫微波）！', 'That is why a melamine bowl stays firm in hot soup without melting!'), COL.teal);
  }

  function drawStep3(c, s) {
    O3.backdrop(c, { bench: 448 });
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 3, 0, 0.4), L('升溫到 300°C 極限高溫：不會熔化，直接斷鍵碳化燒焦！', 'At 300 °C Extreme Heat: Never Melts — Directly Chars Black!'), COL.coral);

    const charK = ease(seg(u, 0.6, 4.4));
    const temp = 150 + 150 * charK;

    W5.glow(c, 264, 368, 210, '#ff4d2e', 0.35);
    c.fillStyle = '#dce5e2'; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
    W5.rr(c, 84, 386, 360, 60, 10); c.fill(); c.stroke();
    c.fillStyle = '#e03e24';
    W5.rr(c, 102, 374, 324, 12, 4); c.fill(); c.stroke();
    c.fillStyle = '#152520'; W5.rr(c, 106, 398, 124, 36, 6); c.fill();
    W5.label(c, Math.round(temp) + ' °C', 168, 416, COL.coral, 23, 'center', true);

    /* 冒刺鼻黑灰煙＋美耐皿燒焦變黑 */
    if (charK > 0.25) {
      O3.smoke(c, 290, 326, t, { a: charK * 0.85, col: '#8d867e', h: 145, spread: 28, r: 10 });
    }
    drawMelamineBowl(c, 290, 374, charK);
    P(c, fin(s, 3, 2.6, 0.5), L('表面碳化燒焦・冒刺鼻煙', 'Chars black with acrid smoke'), 264, 214, COL.coral, 21, 'center', false, 310);

    O3.loupe(c, 678, 254, 134, 1, cc => {
      drawNetworkGrid(cc, 678, 254, 134, t, 3.6 * (1 - charK * 0.5), charK);
    }, { from: [338, 344], rim: COL.coral });

    O3.stamp(c, L('✕ 不會熔化・不可回收再製', '✕ Never melts · Non-recyclable'), 678, 430, COL.coral, seg(u, 3.8, 4.4), 1, 21, 430);
    O3.caption(c, fin(s, 3, 5.0, 0.5), L('受熱不熔化、過熱只會碳化分解的性質稱為「熱固性」，無法加熱重塑回收！', 'Thermoset plastics never melt — overheating breaks bonds and chars them permanently!'), COL.coral);
  }

  function drawStep4(c, s) {
    const t = s.t;
    O3.titlePill(c, fin(s, 4, 0, 0.4), L('必考雙雄對決：鏈狀（熱塑性） vs 網狀（熱固性）', 'Head-to-Head: Chain (Thermoplastic) vs Network (Thermoset)'), COL.yellow);

    /* 左卡：鏈狀 */
    const aL = fin(s, 4, 0.3, 0.5);
    O3.panel(c, 42, 100, 422, 362, { a: aL, col: COL.teal });
    P(c, aL, L('鏈狀聚合物（熱塑性）', 'Chain (Thermoplastic)'), 253, 132, COL.teal, 23, 'center', false, 386);
    withA(c, aL, () => {
      for (let i = 0; i < 3; i++) {
        const pts = [];
        for (let x = 86; x <= 420; x += 12) {
          pts.push({ x, y: 184 + i * 24 + Math.sin(x * 0.05 + t * 2.5 + i) * 5 });
        }
        O3.polymerChain(c, pts, ['#ffe066', '#4dd2ff', '#33cc99'][i], 4.8);
      }
      T(c, 1, L('• 結構：長鏈無交聯（像麵條）', '• Structure: linear chains (like noodles)'), 68, 280, COL.white, 20, 'left', false, 376);
      T(c, 1, L('• 受熱：熔化變軟，冷卻變硬', '• Heated: melts soft, hardens when cooled'), 68, 320, COL.yellow, 20, 'left', false, 376);
      T(c, 1, L('• 回收：✔ 可重新塑形回收', '• Recycling: ✔ Reshapable & recyclable'), 68, 360, COL.green, 20, 'left', false, 376);
      T(c, 1, L('• 例子：PE、PP、PET、PVC、PS', '• Examples: PE, PP, PET, PVC, PS'), 68, 402, COL.teal, 20, 'left', false, 376);
    });

    /* 右卡：網狀 */
    const aR = fin(s, 4, 0.9, 0.5);
    O3.panel(c, 496, 100, 422, 362, { a: aR, col: COL.pink });
    P(c, aR, L('網狀聚合物（熱固性）', 'Network (Thermoset)'), 707, 132, COL.pink, 23, 'center', false, 386);
    withA(c, aR, () => {
      for (let r = 0; r < 3; r++) {
        const yy = 182 + r * 26 + Math.sin(t * 7 + r) * 1.2;
        O3.bond(c, 550, yy, 864, yy, { col: COL.yellow, lw: 4.5 });
        if (r < 2) {
          for (let x = 580; x <= 836; x += 64) {
            O3.bond(c, x, yy, x, yy + 26, { col: COL.pink, lw: 4 });
          }
        }
      }
      T(c, 1, L('• 結構：立體網狀交聯（像餅乾）', '• Structure: 3D cross-links (like cookies)'), 522, 280, COL.white, 20, 'left', false, 376);
      T(c, 1, L('• 受熱：不熔化，過熱碳化燒焦', '• Heated: never melts; chars at high heat'), 522, 320, COL.coral, 20, 'left', false, 376);
      T(c, 1, L('• 回收：✕ 不可熔化重塑回收', '• Recycling: ✕ Cannot melt to recycle'), 522, 360, COL.coral, 20, 'left', false, 376);
      T(c, 1, L('• 例子：美耐皿、環氧樹脂、輪胎', '• Examples: melamine, epoxy, tires'), 522, 402, COL.pink, 20, 'left', false, 376);
    });

    O3.caption(c, fin(s, 4, 2.6, 0.5), L('一句話秒殺考題：能熔化重塑＝鏈狀（熱塑性）；不熔只燒焦＝網狀（熱固性）！', 'Melts & reshapes = Chain (thermoplastic); never melts, only chars = Network (thermoset)!'), COL.yellow);
  }

  W5.register('set', {
    canvas: 'cvs-set',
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
