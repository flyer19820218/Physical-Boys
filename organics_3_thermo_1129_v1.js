/* ==================================================================
   organics_3_thermo_1129_v1.js ｜ Tab 2-1：鏈狀聚合物（熱塑性）（cvs-thermo，960×540）
   四步：1 鏈狀結構像麵條 → 2 受熱滑動熔化 → 3 冷卻定型可重塑 → 4 五大鏈狀塑膠家族與回收
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O3 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, TAU = Math.PI * 2;
  const L = O3.L, T = O3.T, P = O3.P, fin = O3.fin, withA = O3.withA;
  const COLS = ['#ffe066', '#4dd2ff', '#ff8040', '#33cc99', '#f472b6'];

  function drawHotPlate(c, cx, botY, tempC, hotK) {
    if (hotK > 0.15) {
      W5.glow(c, cx, botY - 82, 180, '#ff6b3d', 0.25 * hotK);
    }
    c.save();
    c.fillStyle = '#dce5e2'; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
    W5.rr(c, cx - 170, botY - 64, 340, 60, 10); c.fill(); c.stroke();
    c.fillStyle = W5.mix('#465254', '#d9482b', hotK);
    W5.rr(c, cx - 154, botY - 74, 308, 12, 4); c.fill(); c.stroke();
    /* 數位溫度窗 */
    c.fillStyle = '#152520'; W5.rr(c, cx - 144, botY - 52, 118, 36, 6); c.fill();
    W5.label(c, Math.round(tempC) + ' °C', cx - 85, botY - 34, hotK > 0.2 ? COL.coral : COL.teal, 23, 'center', true);
    /* 鋁盤 */
    c.fillStyle = '#bcc6c8'; c.strokeStyle = '#435053'; c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(cx - 132, botY - 86); c.lineTo(cx - 122, botY - 74);
    c.lineTo(cx + 122, botY - 74); c.lineTo(cx + 132, botY - 86);
    c.closePath(); c.fill(); c.stroke();
    c.restore();
  }

  function drawChainView(c, cx, cy, r, t, meltK) {
    for (let i = 0; i < 5; i++) {
      const pts = [];
      const slideX = Math.sin(t * (1.2 + i * 0.22) + i * 1.5) * (4 + 34 * meltK);
      const dropY = meltK * Math.sin(t * 0.9 + i * 1.8) * 10;
      const baseY = cy - 72 + i * 36 + dropY;
      for (let x = cx - r - 14; x <= cx + r + 14; x += 10) {
        const wy = baseY + Math.sin((x - cx + slideX) * 0.06 + i + t * (1.4 + 3.2 * meltK)) * (5 + 8 * meltK);
        pts.push({ x, y: wy });
      }
      O3.polymerChain(c, pts, COLS[i], 5.6, { beads: true, beadStep: 4, beadR: 4.5 });
    }
  }

  function drawStep1(c, s) {
    O3.backdrop(c, { bench: 448 });
    const t = s.t;
    O3.titlePill(c, fin(s, 1, 0, 0.4), L('鏈狀聚合物（熱塑性）：一條條分子長鏈並列，彼此沒有橫橋', 'Chain Polymers (Thermoplastics): Separate chains with NO cross-links'), COL.teal);

    /* 左側實物：保鮮膜與寶特瓶 */
    withA(c, fin(s, 1, 0.3, 0.5), () => {
      /* 保鮮膜盒 */
      c.fillStyle = '#ffe066'; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
      W5.rr(c, 84, 388, 168, 56, 8); c.fill(); c.stroke();
      c.fillStyle = 'rgba(220,244,255,0.45)';
      c.beginPath(); c.moveTo(100, 388); c.quadraticCurveTo(168, 344 + Math.sin(t * 2) * 4, 236, 388); c.closePath(); c.fill();
      T(c, 1, L('保鮮膜 PE', 'Cling film (PE)'), 168, 416, O3.INK, 21, 'center', false, 152);

      /* 寶特瓶 PET */
      c.fillStyle = 'rgba(130,215,250,0.36)'; c.strokeStyle = 'rgba(225,246,255,0.9)'; c.lineWidth = 2.4;
      W5.rr(c, 294, 314, 70, 130, 14); c.fill(); c.stroke();
      c.fillStyle = '#33cc99'; W5.rr(c, 313, 294, 32, 20, 4); c.fill(); c.stroke();
      c.fillStyle = 'rgba(77,210,255,0.45)'; c.fillRect(296, 360, 66, 36);
      T(c, 1, 'PET', 329, 378, COL.white, 21, 'center', true);
    });

    /* 右側放大鏡看鏈狀結構 */
    O3.loupe(c, 666, 256, 134, fin(s, 1, 0.8, 0.6), cc => {
      drawChainView(cc, 666, 256, 134, t, 0.05);
    }, { from: [210, 380], rim: COL.teal });

    P(c, fin(s, 1, 1.8, 0.5), L('像一碗義大利麵條：鏈與鏈之間只靠微弱引力靠近', 'Like cooked spaghetti: separate chains with no cross-bridges'), 666, 430, COL.teal, 20, 'center', false, 520);
    O3.caption(c, fin(s, 1, 3.6, 0.5), L('因為分子鏈之間沒有共價鍵綁死，一受熱就能自由滑動！', 'With no covalent cross-links tying them down, the chains can slide when heated!'), COL.yellow);
  }

  function drawStep2(c, s) {
    O3.backdrop(c, { bench: 448 });
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 2, 0, 0.4), L('加熱到 150°C：長鏈分子劇烈晃動滑開 ➔ 塑膠變軟熔化！', 'Heated to 150 °C: Chains slide past one another ➔ softens and melts!'), COL.coral);

    const heatK = ease(seg(u, 0.6, 4.2));
    const temp = 25 + 125 * heatK;
    drawHotPlate(c, 256, 448, temp, heatK);

    /* 盤上保鮮膜團熔化成透明液體攤 */
    const px = 256, py = 362;
    const wid = lerp(42, 86, heatK), ht = lerp(40, 10, heatK);
    c.save();
    c.fillStyle = `rgba(225,244,252,${lerp(0.88, 0.58, heatK)})`;
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2;
    c.beginPath();
    c.ellipse(px, py - ht * 0.45, wid, ht, 0, Math.PI, TAU);
    c.lineTo(px + wid, py); c.lineTo(px - wid, py); c.closePath();
    c.fill(); c.stroke();
    c.restore();
    P(c, fin(s, 2, 2.2, 0.5), heatK > 0.6 ? L('變軟熔化成液態', 'Softens & melts') : L('固態 PE 塑膠', 'Solid PE plastic'), 256, 294, heatK > 0.6 ? COL.coral : COL.white, 21, 'center', false, 240);

    O3.loupe(c, 670, 254, 134, 1, cc => {
      drawChainView(cc, 670, 254, 134, t, heatK);
    }, { from: [286, 356], rim: COL.coral });

    P(c, fin(s, 2, 2.8, 0.5), L('受熱分子鏈滑動分開 ➔ 固體熔化成可流動狀態', 'Heated chains slide apart ➔ solid melts and flows'), 670, 430, COL.coral, 20, 'center', false, 510);
    O3.caption(c, fin(s, 2, 4.8, 0.5), L('受熱會變軟熔化、可以重新塑形的性質，稱為「熱塑性」！', 'Softening and melting on heating so it can be reshaped is called thermoplasticity!'), COL.yellow);
  }

  function drawStar(c, cx, cy, R, col) {
    c.save();
    c.fillStyle = col; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? R * 0.44 : R;
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fill(); c.stroke();
    c.restore();
  }

  function drawStep3(c, s) {
    O3.backdrop(c, { bench: 448 });
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 3, 0, 0.4), L('倒入模具冷卻定型：變硬成新形狀 ➔ 具有可回收性！', 'Pour into Mould & Cool: Hardens into a new shape ➔ Recyclable!'), COL.green);

    const pourK = ease(seg(u, 0.5, 2.6));
    const coolK = ease(seg(u, 2.8, 5.2));

    /* 左：俯視矽膠星星模具（由上往下看：熔化塑膠注入星形凹槽並冷卻定型） */
    O3.panel(c, 58, 114, 396, 310, { a: fin(s, 3, 0.2, 0.4), col: COL.green });
    T(c, 1, L('① 注入模具並冷卻降溫（俯視）', '1. Pour into Mould & Cool (Top View)'), 256, 146, COL.green, 22, 'center', false, 368);

    const popK = ease(seg(u, 4.1, 5.1));
    O3.starMouldTop(c, 256, 272, 168, {
      pourK,
      coolK,
      popK,
      pouring: pourK > 0.04 && pourK < 0.97,
      t
    });
    P(c, fin(s, 3, 3.6, 0.5), L('冷卻變硬 ➔ 全新形狀！', 'Cools & hardens ➔ new shape!'), 256, 398, COL.yellow, 20, 'center', false, 320);

    /* 右：熱塑循環圖 */
    const aR = fin(s, 3, 1.8, 0.5);
    O3.panel(c, 492, 114, 412, 310, { a: aR, col: COL.teal });
    T(c, aR, L('② 熱塑性回收循環', '2. Thermoplastic Recycling Loop'), 698, 148, COL.teal, 23, 'center', false, 380);

    withA(c, aR, () => {
      P(c, 1, L('固態塑膠製品', 'Solid plastic item'), 698, 206, COL.white, 21, 'center', false, 260);
      P(c, 1, L('加熱熔化變軟', 'Heated: melts & flows'), 586, 318, COL.coral, 20, 'center', false, 198);
      P(c, 1, L('冷卻重塑定型', 'Cooled: reshaped solid'), 810, 318, COL.green, 20, 'center', false, 198);

      W5.arrow(c, 640, 228, 586, 290, COL.coral, 4.5, 14);
      W5.arrow(c, 686, 318, 712, 318, COL.yellow, 4.5, 14);
      W5.arrow(c, 810, 290, 756, 228, COL.green, 4.5, 14);
      O3.stamp(c, L('♻️ 可回收再製', '♻️ Recyclable'), 698, 386, COL.green, seg(u, 4.4, 5.0), 1, 22, 280);
    });

    O3.caption(c, fin(s, 3, 5.4, 0.5), L('鏈狀聚合物就像蠟燭與巧克力：加熱熔化、冷卻變硬，能回收重新塑形！', 'Like candle wax, chain polymers melt when hot and harden when cooled — recyclable!'), COL.green);
  }

  function drawStep4(c, s) {
    const t = s.t;
    O3.titlePill(c, fin(s, 4, 0, 0.4), L('五大常見「鏈狀（熱塑性）塑膠」全都是回收常客！', 'Five Everyday Chain (Thermoplastic) Plastics'), COL.yellow);

    const items = [
      { code: 'PE',  name: L('聚乙烯', 'Polyethylene'),       ex: L('保鮮膜、塑膠袋、牛奶桶', 'Cling film, bags, milk jugs'), col: COL.teal,   x: 42,  y: 108, w: 280 },
      { code: 'PP',  name: L('聚丙烯', 'Polypropylene'),      ex: L('豆漿瓶、吸管、微波盒', 'Soy-milk bottles, straws'),   col: COL.green,  x: 340, y: 108, w: 280 },
      { code: 'PET', name: L('聚酯類', 'PET Polyester'),      ex: L('寶特瓶、聚酯纖維衣', 'Drink bottles, polyester cloth'), col: COL.yellow, x: 638, y: 108, w: 280 },
      { code: 'PVC', name: L('聚氯乙烯', 'Polyvinyl chloride'), ex: L('水管、電線外皮、雨衣', 'Pipes, wire coats, raincoats'), col: COL.coral,  x: 160, y: 290, w: 300 },
      { code: 'PS',  name: L('聚苯乙烯', 'Polystyrene'),      ex: L('透明硬盒、發泡成保麗龍', 'CD cases, Styrofoam cups'),   col: COL.pink,   x: 500, y: 290, w: 300 }
    ];

    items.forEach((it, i) => {
      const a = fin(s, 4, 0.3 + i * 0.4, 0.45);
      const dy = Math.sin(t * 2.2 + i) * 2.5;
      O3.panel(c, it.x, it.y + dy, it.w, 154, { a, col: it.col });
      P(c, a, it.code, it.x + 56, it.y + 40 + dy, it.col, 24, 'center', true, 96);
      T(c, a, it.name, it.x + 114, it.y + 40 + dy, COL.white, 23, 'left', false, it.w - 128);
      T(c, a, it.ex, it.x + it.w / 2, it.y + 96 + dy, COL.white, 20, 'center', false, it.w - 28);
      T(c, a, L('✔ 鏈狀・熱塑性', '✔ Chain · Thermoplastic'), it.x + it.w / 2, it.y + 132 + dy, it.col, 18, 'center', false, it.w - 28);
    });

    O3.caption(c, fin(s, 4, 3.4, 0.5), L('必記口訣：PE、PP、PET、PVC、PS 全是鏈狀熱塑性塑膠！', 'Exam memory key: PE, PP, PET, PVC, and PS are ALL chain thermoplastics!'), COL.yellow);
  }

  W5.register('thermo', {
    canvas: 'cvs-thermo',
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
