/* ==================================================================
   organics_3_smart_1129_v1.js ｜ Tab 5-2：補充——機能性布料（cvs-smart，960×540）
   四步：1 汗水與細菌異味 → 2 除臭襪：奈米銀抑菌 → 3 排汗透濕孔隙尺度 → 4 異形斷面毛細導汗
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O3 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, TAU = Math.PI * 2;
  const L = O3.L, T = O3.T, P = O3.P, fin = O3.fin, withA = O3.withA;

  function drawGerm(c, x, y, r, deadK, t, seed) {
    c.save();
    c.translate(x, y);
    c.rotate(Math.sin(t * 3 * (1 - deadK) + seed) * 0.25);
    const col = W5.mix('#98e65c', '#6c7572', deadK);
    c.fillStyle = col; c.strokeStyle = O3.INK; c.lineWidth = 2;
    W5.rr(c, -r * 1.25, -r * 0.72, r * 2.5, r * 1.44, r * 0.7); c.fill(); c.stroke();
    /* 小鞭毛 */
    c.strokeStyle = col; c.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      c.beginPath(); c.moveTo(r * 1.25, i * r * 0.35);
      c.lineTo(r * 1.85, i * r * 0.45 + Math.sin(t * 8 * (1 - deadK) + i) * 3);
      c.stroke();
    }
    c.restore();
  }

  function drawStep1(c, s) {
    const t = s.t;
    O3.titlePill(c, fin(s, 1, 0, 0.4), L('流汗為什麼會臭？細菌分解襪子上的汗液有機物產生異味！', 'Why Do Sweaty Socks Smell? Bacteria Break Down Sweat on Fibers!'), COL.coral);

    O3.panel(c, 84, 110, 792, 344, { a: fin(s, 1, 0.2, 0.5), col: COL.coral });

    /* 纖維橫條 */
    for (let r = 0; r < 3; r++) {
      const yy = 286 + r * 44;
      c.fillStyle = '#d6cfc2'; c.strokeStyle = O3.INK; c.lineWidth = 2;
      W5.rr(c, 130, yy - 12, 700, 24, 12); c.fill(); c.stroke();
    }

    /* 汗珠＋活躍細菌＋臭氣波 */
    for (let i = 0; i < 5; i++) {
      const gx = 200 + i * 140 + Math.sin(t * 2.4 + i) * 14;
      const gy = 252 + (i % 2) * 44 + Math.cos(t * 2.8 + i) * 6;
      drawGerm(c, gx, gy, 15, 0, t, i);
      O3.smoke(c, gx, gy - 20, t + i * 0.3, { a: 0.65, col: '#d4e157', h: 78, spread: 18, r: 7, n: 5 });
    }
    P(c, fin(s, 1, 1.2, 0.5), L('一般襪子：潮濕悶熱 ➔ 細菌大量繁殖產生臭味分子', 'Ordinary socks: warm moisture lets odor-producing bacteria thrive'), 480, 414, COL.coral, 20, 'center', false, 720);
    O3.caption(c, fin(s, 1, 2.8, 0.5), L('想讓機能襪除臭，關鍵就是抑制纖維表面的細菌滋生！', 'To stop odor in functional socks, we must inhibit bacterial growth on the fibers!'), COL.yellow);
  }

  function drawStep2(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 2, 0, 0.4), L('機能除臭襪：在纖維中加入「奈米銀（Ag）」，抑菌又除臭！', 'Deodorizing Socks: Nano-Silver (Ag) Embedded in Fibers Stops Bacteria!'), COL.green);

    const killK = ease(seg(u, 1.0, 4.0));
    O3.panel(c, 84, 110, 792, 344, { a: fin(s, 2, 0.2, 0.4), col: COL.green });

    /* 嵌有奈米銀微粒的機能纖維 */
    for (let r = 0; r < 3; r++) {
      const yy = 286 + r * 44;
      c.fillStyle = '#5a8eb8'; c.strokeStyle = O3.INK; c.lineWidth = 2;
      W5.rr(c, 130, yy - 13, 700, 26, 13); c.fill(); c.stroke();
      for (let k = 0; k < 9; k++) {
        const ax = 170 + k * 78 + (r % 2) * 28;
        O3.atom(c, ax, yy, 'Ag', 11, { label: false, glow: COL.teal });
      }
    }

    /* 放大標示一顆 Ag 奈米銀粒子 */
    O3.atom(c, 210, 172, 'Ag', 24, { glow: COL.teal });
    P(c, fin(s, 2, 0.6, 0.5), L('奈米銀微粒（Ag）：表面積大、長效抑菌', 'Nano-silver (Ag) particles: high surface area, antibacterial'), 508, 172, COL.teal, 21, 'center', false, 500);

    /* 細菌接觸後失活變灰 */
    for (let i = 0; i < 5; i++) {
      const gx = 200 + i * 140;
      const gy = 252 + (i % 2) * 44;
      drawGerm(c, gx, gy, 15, killK, t, i);
      if (killK > 0.6) O3.okBadge(c, gx + 18, gy - 14, 11, false, killK);
    }

    O3.stamp(c, L('✔ 除臭襪關鍵成分：奈米銀', '✔ Deodorizing socks: Nano-silver'), 480, 412, COL.green, seg(u, 3.0, 3.6), 1, 22, 460);
    O3.caption(c, fin(s, 2, 4.2, 0.5), L('必考應用：除臭襪利用「奈米銀」微粒抑制細菌繁殖，達到抗菌除臭效果！', 'Exam point: Deodorizing socks incorporate nano-silver particles to inhibit bacteria!'), COL.green);
  }

  function drawStep3(c, s) {
    const t = s.t;
    O3.titlePill(c, fin(s, 3, 0, 0.4), L('防水透濕排汗衣：布料孔隙「比水珠小、比水蒸氣大」！', 'Breathable Waterproof Fabric: Pores Smaller Than Drops, Larger Than Vapor!'), COL.teal);

    /* 左側：外界雨水／液態大水珠；中央：微孔薄膜布料；右側：體表汗氣水蒸氣往外穿過 */
    O3.panel(c, 52, 106, 856, 350, { col: COL.teal });

    T(c, 1, L('🌧️ 外界液態水珠（雨水）', '🌧️ Outside Liquid Water Drops'), 228, 144, COL.teal, 22, 'center', false, 310);
    T(c, 1, L('🏃 體表氣態水蒸氣（汗氣）', '🏃 Body Water Vapor (Sweat Gas)'), 732, 144, COL.yellow, 22, 'center', false, 310);

    /* 中央微孔布料牆（x = 460..500），留出 4 個小孔（孔高 22px） */
    const wallX = 462, wallW = 36;
    const poreYs = [196, 256, 316, 376], poreH = 20;
    c.fillStyle = '#33cc99'; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
    let curY = 166;
    poreYs.concat([426]).forEach((py, idx) => {
      const segBot = idx < poreYs.length ? py - poreH / 2 : 426;
      if (segBot > curY) {
        W5.rr(c, wallX, curY, wallW, segBot - curY, 6); c.fill(); c.stroke();
      }
      curY = py + poreH / 2;
    });
    P(c, 1, L('微孔布料', 'Micropores'), 480, 444, COL.green, 19, 'center', false, 160);

    /* 大水珠（半徑 24px > 孔寬 20px）：撞到布料外側彈回進不來！ */
    for (let i = 0; i < 3; i++) {
      const cyc = (t * 0.75 + i * 0.33) % 1;
      const bounce = cyc < 0.55 ? (cyc / 0.55) : 1 - ((cyc - 0.55) / 0.45) * 0.55;
      const dx = lerp(130, wallX - 28, ease(bounce));
      const dy = 216 + i * 74;
      W5.ball(c, dx, dy, 24, '#38bdf8');
      T(c, 1, L('水珠太大進不來', 'Drop too big!'), 228, 414, COL.teal, 20, 'center', false, 280);
    }

    /* 小水蒸氣分子（半徑 5px << 孔寬 20px）：從右側皮膚穿過微孔順利排到外側！ */
    poreYs.forEach((py, i) => {
      for (let k = 0; k < 2; k++) {
        const u = ((t * 0.65 + i * 0.21 + k * 0.5) % 1);
        const vx = lerp(810, 140, u);
        const vy = py + Math.sin(u * 10 + i) * 3.5;
        W5.glow(c, vx, vy, 11, COL.yellow, 0.5);
        W5.ball(c, vx, vy, 5.2, COL.yellow);
      }
    });
    T(c, 1, L('水蒸氣分子小 ➔ 順利排出！', 'Tiny vapor molecules pass out!'), 732, 414, COL.yellow, 20, 'center', false, 320);

    O3.caption(c, fin(s, 3, 1.8, 0.5), L('必考尺度比較：水珠 ＞ 布料微孔孔隙 ＞ 水蒸氣分子（防風擋雨又能排出汗氣）！', 'Exam key: Liquid water drop > Fabric pore size > Water vapor molecule!'), COL.yellow);
  }

  function drawStep4(c, s) {
    const t = s.t;
    O3.titlePill(c, fin(s, 4, 0, 0.4), L('吸濕排汗衣：利用纖維溝槽「毛細現象」把汗水導向外層快乾！', 'Wicking Sportswear: Micro-Grooved Fibers Pull Sweat Outward to Evaporate!'), COL.green);

    O3.panel(c, 64, 110, 832, 344, { col: COL.green });

    /* 下層：皮膚表面 */
    c.fillStyle = '#d99b78'; W5.rr(c, 110, 382, 740, 42, 10); c.fill();
    T(c, 1, L('皮膚表面（流汗）', 'Skin surface (sweat)'), 480, 403, O3.INK, 21, 'center', false, 300);

    /* 中層：異形斷面排汗纖維管道（垂直微溝槽） */
    for (let i = 0; i < 5; i++) {
      const fx = 200 + i * 140;
      c.fillStyle = '#4a8ab8'; c.strokeStyle = O3.INK; c.lineWidth = 2.2;
      W5.rr(c, fx - 26, 224, 20, 158, 8); c.fill(); c.stroke();
      W5.rr(c, fx + 6,  224, 20, 158, 8); c.fill(); c.stroke();

      /* 汗珠沿著中間微細溝槽往上爬（毛細現象），到頂端攤開蒸發 */
      for (let k = 0; k < 2; k++) {
        const u = (t * 0.7 + i * 0.18 + k * 0.5) % 1;
        if (u < 0.7) {
          const sy = lerp(376, 224, u / 0.7);
          W5.ball(c, fx, sy, 6, '#4dd2ff');
        } else {
          const ev = (u - 0.7) / 0.3;
          const spread = (k ? 1 : -1) * ev * 38;
          c.save(); c.globalAlpha = 1 - ev;
          W5.ball(c, fx + spread, 214 - ev * 52, 5, COL.yellow);
          c.restore();
        }
      }
    }

    P(c, 1, L('外層大面積擴散・迅速蒸發乾爽！', 'Spreads wide on outer layer & evaporates fast!'), 480, 152, COL.yellow, 21, 'center', false, 520);
    P(c, fin(s, 4, 1.2, 0.5), L('纖維微溝槽產生「毛細現象」向上導汗', 'Micro-grooves pull sweat up by capillary action'), 480, 304, COL.teal, 20, 'center', false, 480);

    O3.caption(c, fin(s, 4, 2.4, 0.5), L('機能性合成纖維改良了傳統合成纖維悶汗的缺點，成為現代運動服的主力！', 'Engineered micro-grooves turn hydrophobic synthetics into fast-drying athletic wear!'), COL.green);
  }

  W5.register('smart', {
    canvas: 'cvs-smart',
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
