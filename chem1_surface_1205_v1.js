/* ==================================================================
   chem1_surface_1205_v1.js ｜ 表面積：切得越細，接觸越多（cvs-surface，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。本檔不改共用庫，器材畫法寫在檔內。
   畫風與同課 chem1_measure／speed／effective／lowhigh／nature 一致：深色黑板底、說明卡、讀數牌、蓋章結論。
   灰石外觀（米白 #e9e1cf／#efe6d2／#f6f1e6）與氣球顏色（一大塊 紅 #ff6b61、小碎塊 橘 #ffb070、粉末 青 #8fe9ff）
   與本課動手做「灰石賽跑」（chem1_lab_sf）一致。
   版面（第 1～3 步固定，不跳位）：
     左（x 30～306）＝木製試管架上三支試管（一大塊／小碎塊／粉末），裝等量稀鹽酸；同質量灰石先裝在試管口的氣球裡，
       氣球垂掛在管口旁；把氣球翻正，灰石掉進酸裡開始冒 CO₂ 氣泡，氣球慢慢脹大（脹得越快＝反應越快）。
       目前這一步的試管有放大圈，用虛線連到中間的放大圖；還沒輪到的試管淡淡地等著。
     中（x 322～642）＝「放大：灰石的剖面」：米白色固體、黃色外框＝露在外面的表面；橘色小球＝稀鹽酸中的 H⁺ 在四周亂竄；
       H⁺ 撞上黃色外框時閃光、冒出一顆 CO₂ 小泡。
     右（x 662～940）＝讀數卡：樣品名稱與塊數、露在外面的表面 ×n（黃色量條）、碰撞頻率 ×n、已撞擊次數、反應速率量條、蓋章結論。
   四步（steps [10,10,10,10]）：
     1 一大塊：只有外面反應 — 剖面圖一大塊（1 塊），內部畫成較暗的「裡面」並標「裡面碰不到酸」；H⁺ 約 0.9 秒才撞到外框一次；
       一大塊的試管翻起氣球、灰石落進酸裡，氣泡稀稀落落，紅色氣球脹得很慢。蓋章「只有表面會反應」。
     2 小碎塊：接觸變多 — 一大塊先出現裂痕、輕晃（預備），再裂成 4×4＝16 塊散開，新露出的外框發亮；
       外框總長 ×1 → ×4，碰撞頻率 ×4（約 0.225 秒一次）；左邊一大塊與小碎塊兩支試管同時翻起氣球比賽，橘色氣球脹得較快。
       蓋章「表面 ×4 → 碰撞 ×4」。
     3 粉末：接觸最多 — 16 塊再各裂成 4 粒，共 8×8＝64 粒；外框總長 ×8，碰撞頻率 ×8（約 0.11 秒一次），閃光與氣泡非常密；
       三支試管同時比賽，粉末試管冒泡最兇、液體微濁，青色氣球最先脹大。蓋章「粉末反應最快！」。
     4 邊長切 n 等分 — 三張卡片依序出現：等邊長立方體 n＝1、2、3（切開散開成 1、8、27 塊），黃色邊線＝露在外面的表面；
       每張寫「塊數 × 每塊表面積」並蓋章 ＝ 6a²（×1）、＝ 12a²（×2）、＝ 18a²（×3）；最後蓋章「表面積 × n」。
   【示意／簡化（黃區）】
     ① 第 1～3 步中間是「剖面（二維）」示意：外框總長 ×1／×4／×8 用來代表露在外面的表面倍數；塊數 1／16／64 為示意切法。
     ② 碰撞頻率 ×1／×4／×8（約 0.9／0.225／0.11 秒一次）與反應速率量條 12%／50%／100% 為相對示意，不是實測數值。
     ③ 試管的氣球脹大速度依 V ＝ 1 − e^(−k·t／36 s)，k ＝ 1／4／8（與本動畫的表面倍數一致）；動手做「灰石賽跑」用 1：3：9，
       兩邊都只是示意比例。每一步把已出場的試管「重新同時開始」比賽（第 2 步兩支、第 3 步三支），方便比較快慢。
     ④ 灰石先裝在氣球裡、翻正氣球讓灰石落入酸中是常見的示範做法；氣泡、液體混濁、氣球形狀與大小都是示意。
     ⑤ H⁺ 粒子、撞擊閃光、CO₂ 小泡為示意畫法；粒子大小與數量不按真實比例；H⁺ 從固體後方經過時被固體擋住。
     ⑥ 第 4 步數值依頁面計算（原邊長 a 的表面積 6a²；切 n 等分得 n³ 塊、每塊 6(a/n)²，總和 6a²·n）；立方體為等角投影示意。
     ⑦ 不畫手（氣球自己翻正）；draw 為時間純函式（只看 s.n / s.u / s.t / s.k，隨機性一律 W5.hash）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const INK = '#0b1a15';
  const ACID = '#ff6a3d', C_OK = '#4ade80', LOUPE = '#4dd2ff';
  const bump = k => (k <= 0 || k >= 1) ? 0 : Math.sin(Math.PI * k);
  const easeOut = k => 1 - Math.pow(1 - clamp01(k), 3);

  /* 三種樣品：與動手做 chem1_lab_sf 同色 */
  const KS = [
    { zh: '一大塊', en: 'Lump', rock: '#e9e1cf', ball: '#ff6b61', k: 1, cnt: [1, '塊', 'pc'] },
    { zh: '小碎塊', en: 'Chips', rock: '#efe6d2', ball: '#ffb070', k: 4, cnt: [16, '塊', 'pcs'] },
    { zh: '粉末', en: 'Powder', rock: '#f6f1e6', ball: '#8fe9ff', k: 8, cnt: [64, '粒', 'pcs'] }
  ];
  const TAUK = 36;                                   /* 氣球：V = 1 − e^(−k t / TAUK) */

  /* ══════════════ 幾何 ══════════════ */
  const BENCH = 440;
  const TXS = [80, 170, 260], TW = 46, TT = 210, TB = 412, AS = 280;   /* 試管：中心 x、寬、管口 y、管底 y、液面 y */
  const RK0 = 34, RK1 = 306, RKY = 330;                                  /* 試管架 */
  const TFLIP0 = 1.0, TFLIP1 = 1.8, TLAND = 2.25;                        /* 翻起氣球、灰石落底 */
  const MX0 = 322, MX1 = 642, MY0 = 84, MY1 = 474, CX = 482, CY = 262, S = 184;   /* 放大圖 */
  const BX0 = MX0 + 14, BX1 = MX1 - 14, BY0 = 128, BY1 = 400;            /* H⁺ 活動範圍 */
  const KX = 662, KY = 84, KW = 278, KH = 390;                           /* 讀數卡 */
  const PERS = [0.9, 0.225, 0.1125], RATES = [0.12, 0.5, 1.0], MULT = [1, 4, 8];

  function clipTop(c) { c.beginPath(); c.rect(0, 32, 960, 508); c.clip(); }

  /* ══════════════ 灰石小畫法 ══════════════ */
  /* 不規則石塊（米白，有明暗與小斑點） */
  function rock(c, x, y, r, seed, col, rot) {
    if (r < 0.6) return;
    const n = 7, pts = [];
    for (let i = 0; i < n; i++) {
      const an = (rot || 0) + i / n * TAU, rr = r * (0.78 + 0.3 * hash(seed * 7.1 + i * 3.3));
      pts.push([x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.82]);
    }
    const g = c.createLinearGradient(x - r, y - r, x + r, y + r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, col); g.addColorStop(1, W5.mix(col, '#6e6450', 0.55));
    c.fillStyle = g; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(70,60,40,0.55)'; c.lineWidth = Math.max(0.8, r * 0.08); c.stroke();
    if (r > 7) {
      c.fillStyle = 'rgba(120,105,80,0.45)';
      for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x + (hash(seed + i * 1.7) - 0.5) * r, y + (hash(seed + i * 2.9) - 0.5) * r * 0.7, Math.max(0.8, r * 0.06), 0, TAU); c.fill(); }
    }
  }
  function powderDot(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }

  /* 樣品內容物：在 (x, y) 附近畫一堆（lump／chips／powder），left 剩下比例 */
  function sample(c, i, x, y, left, seed) {
    const K = KS[i];
    if (left < 0.012) return;
    if (i === 0) rock(c, x, y - 2, 15 * Math.sqrt(left), seed, K.rock, 0.3);
    else if (i === 1) {
      const sz = 6.2 * Math.sqrt(left);
      for (let q = 0; q < 7; q++) rock(c, x + (hash(seed + q * 3.1) - 0.5) * 26, y - 1 - hash(seed + q * 5.3) * 9, sz, seed + q * 11, K.rock, q);
    } else {
      const nn = Math.round(46 * left);
      for (let q = 0; q < nn; q++) {
        const f = hash(seed + q * 2.3), hy = hash(seed + q * 4.7);
        powderDot(c, x + (f - 0.5) * 30, y + 2 - hy * 9 * (1 - Math.abs(f - 0.5) * 1.4), 1.9, q % 3 ? K.rock : '#d8cdb3');
      }
    }
  }

  /* ══════════════ 試管與氣球 ══════════════ */
  function tubePath(c, x) {
    const l = x - TW / 2;
    c.beginPath(); c.moveTo(l, TT); c.lineTo(l, TB - TW / 2); c.arc(x, TB - TW / 2, TW / 2, Math.PI, 0, true); c.lineTo(l + TW, TT);
  }
  /* 第 n 步、第 i 支試管此刻的狀態 */
  function tubeState(n, i, u) {
    const active = i <= n - 1;
    if (!active) return { active, flip: 0, fall: -1, V: 0, tr: -1 };
    const flip = ease(seg(u, TFLIP0, TFLIP1)), fall = u < TFLIP1 ? -1 : clamp01((u - TFLIP1) / (TLAND - TFLIP1));
    const tr = Math.max(0, u - TLAND), V = u < TLAND ? 0 : 1 - Math.exp(-KS[i].k * tr / TAUK);
    return { active, flip, fall, V, tr: u < TLAND ? -1 : tr };
  }
  function balloonGeo(st) {
    const br = lerp(9, 13, st.flip) + 30 * st.V, len = lerp(44, 30, st.flip) + 56 * st.V;
    return { br, len, ang: 2.45 * (1 - st.flip) };
  }
  /* 氣球的球體（以管口上方 (x, TT−4) 為支點、ang 0＝朝上） */
  function bulbPath(c, br, len) {
    const nk = 6.5, top = -10 - len;
    c.beginPath(); c.moveTo(-nk, -6);
    c.bezierCurveTo(-nk - br * 1.15, -10 - len * 0.22, -br * 1.0, top - len * 0.02, 0, top);
    c.bezierCurveTo(br * 1.0, top - len * 0.02, nk + br * 1.15, -10 - len * 0.22, nk, -6);
    c.closePath();
  }
  function balloon(c, x, i, st, a, t) {
    const K = KS[i], g = balloonGeo(st);
    C3.withA(c, a, () => {
      c.save(); c.translate(x, TT - 4); c.rotate(g.ang);
      /* 灰石還在氣球裡 */
      if (st.fall < 0) {
        c.save(); c.translate(0, -10 - g.len * 0.62); c.rotate(-g.ang);
        sample(c, i, 0, 6, 1, 40 + i * 9);
        c.restore();
      }
      /* 球體：半透明橡膠 */
      const wob = st.V > 0.02 ? 1 + 0.012 * Math.sin(t * 5 + i) : 1;
      c.scale(wob, 1 / wob);
      bulbPath(c, g.br, g.len);
      const gr = c.createRadialGradient(-g.br * 0.35, -10 - g.len * 0.7, 2, 0, -10 - g.len * 0.5, g.br * 1.4 + 8);
      gr.addColorStop(0, W5.rgba(K.ball, 0.62)); gr.addColorStop(1, W5.rgba(K.ball, 0.86));
      c.fillStyle = gr; c.fill();
      c.strokeStyle = W5.mix(K.ball, INK, 0.45); c.lineWidth = 1.6; c.stroke();
      /* 高光 */
      c.fillStyle = 'rgba(255,255,255,0.38)';
      c.beginPath(); c.ellipse(-g.br * 0.34, -10 - g.len * 0.68, Math.max(2, g.br * 0.17), Math.max(4, g.len * 0.15), -0.35, 0, TAU); c.fill();
      c.restore();
      /* 頸部與套在管口的捲邊 */
      c.fillStyle = W5.mix(K.ball, INK, 0.2);
      W5.rr(c, x - TW / 2 - 3, TT - 6, TW + 6, 13, 5); c.fill();
      c.strokeStyle = W5.mix(K.ball, INK, 0.5); c.lineWidth = 1.4; c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x - TW / 2 + 1, TT - 4, TW - 2, 2.5);
    });
  }
  /* 試管內：液體、灰石、氣泡 */
  function tubeInside(c, x, i, st, a, t, u) {
    const K = KS[i];
    C3.withA(c, a, () => {
      c.fillStyle = 'rgba(190,230,245,0.07)'; tubePath(c, x); c.fill();
      c.save(); tubePath(c, x); c.clip();
      const left = 1 - st.V;
      const cloudy = i === 2 && st.tr >= 0 ? 0.32 * left * clamp01(st.tr * 2) : 0;
      const lg = c.createLinearGradient(0, AS, 0, TB);
      lg.addColorStop(0, `rgba(${Math.round(170 + cloudy * 220)},${Math.round(215 + cloudy * 100)},250,${(0.24 + cloudy).toFixed(3)})`);
      lg.addColorStop(1, `rgba(${Math.round(150 + cloudy * 220)},${Math.round(200 + cloudy * 110)},245,${(0.36 + cloudy).toFixed(3)})`);
      c.fillStyle = lg; c.fillRect(x - TW, AS, TW * 2, TB - AS + 4);
      /* 液面（凹面）與微波 */
      c.strokeStyle = 'rgba(220,245,255,0.75)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x - TW / 2, AS - 3);
      c.quadraticCurveTo(x, AS + 3 + Math.sin(t * 3 + i) * 0.8 * (st.V > 0 ? 1 : 0.3), x + TW / 2, AS - 3); c.stroke();
      /* 灰石：落下中或在管底 */
      if (st.fall >= 0 && st.fall < 1) {
        const y0 = TT - 40, y1 = TB - 8, k = st.fall * st.fall;
        if (i === 2) {
          for (let q = 0; q < 26; q++) {
            const kk = clamp01(st.fall * 1.4 - hash(q * 3.7) * 0.4);
            powderDot(c, x + (hash(q * 5.1) - 0.5) * 18 * kk, lerp(y0, y1, kk * kk), 2, K.rock);
          }
        } else if (i === 1) {
          for (let q = 0; q < 5; q++) rock(c, x + (hash(q * 7.1) - 0.5) * 20 * k, lerp(y0, y1, clamp01(k * (1 + hash(q) * 0.15))), 6, 60 + q, K.rock, q);
        } else rock(c, x, lerp(y0, y1 - 4, k), 15, 52, K.rock, 0.3);
      } else if (st.fall >= 1) {
        sample(c, i, x, TB - 7, left, 70 + i * 13);
        /* 懸浮的細粉 */
        if (i === 2) for (let q = 0; q < 14; q++) {
          const ph = hash(q * 9.3) * TAU;
          powderDot(c, x + Math.sin(t * 0.8 + ph) * 12, AS + 30 + hash(q * 2.2) * 70 + Math.cos(t * 0.6 + ph) * 6, 1.3, W5.rgba(K.rock, 0.7 * left));
        }
      }
      /* 落入時的水花漣漪 */
      if (st.fall >= 0) {
        const sk = seg(u, TFLIP1 + 0.18, TFLIP1 + 0.75);
        if (sk > 0 && sk < 1) { c.strokeStyle = `rgba(230,248,255,${(0.8 * (1 - sk)).toFixed(3)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(x, AS, 4 + 15 * sk, 2 + 3 * sk, 0, 0, TAU); c.stroke(); }
      }
      /* CO₂ 氣泡：生成率 ∝ k·e^(−k t/τ) */
      if (st.tr > 0) {
        const DT = 0.045, LIFE = 1.45, now = st.tr, i0 = Math.max(0, Math.floor((now - LIFE) / DT)), i1 = Math.floor(now / DT);
        c.strokeStyle = 'rgba(240,250,255,0.85)'; c.lineWidth = 1.3;
        for (let q = i0; q <= i1; q++) {
          const tb = q * DT, age = now - tb; if (age < 0 || age > LIFE) continue;
          const rate = KS[i].k * Math.exp(-KS[i].k * tb / TAUK) / 8;
          if (hash(q * 13.7 + i * 101) > rate) continue;
          const bx = x + (hash(q * 3.3 + i) - 0.5) * TW * 0.62 + Math.sin(age * 7 + q) * 2.2;
          const by = TB - 10 - age * 78 - age * age * 6, br = 1.6 + hash(q * 5.9) * 2 + age * 0.6;
          if (by < AS + 2) continue;
          c.beginPath(); c.arc(bx, by, br, 0, TAU); c.stroke();
        }
      }
      c.restore();
      /* 玻璃 */
      c.strokeStyle = 'rgba(220,240,255,0.85)'; c.lineWidth = 2.5; tubePath(c, x); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - TW / 2 + 6, TT + 12); c.lineTo(x - TW / 2 + 6, TB - 26); c.stroke();
      c.strokeStyle = 'rgba(220,240,255,0.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - TW / 2 - 3, TT); c.lineTo(x + TW / 2 + 3, TT); c.stroke();
    });
  }
  function rackBack(c) {
    c.fillStyle = '#5c4430';
    c.fillRect(RK0, RKY, 10, BENCH - RKY); c.fillRect(RK1 - 10, RKY, 10, BENCH - RKY);
    const g = c.createLinearGradient(0, BENCH - 16, 0, BENCH); g.addColorStop(0, '#8d6c48'); g.addColorStop(1, '#6b5035');
    c.fillStyle = g; c.fillRect(RK0 - 4, BENCH - 16, RK1 - RK0 + 8, 16);
    c.fillStyle = 'rgba(255,240,210,0.18)'; c.fillRect(RK0 - 4, BENCH - 16, RK1 - RK0 + 8, 2);
  }
  function rackFront(c) {
    const g = c.createLinearGradient(0, RKY, 0, RKY + 16); g.addColorStop(0, '#a07c54'); g.addColorStop(1, '#76583a');
    c.fillStyle = g; W5.rr(c, RK0 - 6, RKY, RK1 - RK0 + 12, 16, 3); c.fill();
    c.fillStyle = 'rgba(255,240,210,0.22)'; c.fillRect(RK0 - 4, RKY + 1, RK1 - RK0 + 8, 2);
    c.strokeStyle = 'rgba(60,40,20,0.35)'; c.lineWidth = 1;
    for (let q = 0; q < 3; q++) { c.beginPath(); c.moveTo(RK0 + 20 + q * 80, RKY + 6 + q); c.quadraticCurveTo(RK0 + 60 + q * 80, RKY + 9, RK0 + 100 + q * 80, RKY + 7); c.stroke(); }
  }
  function shadow(c, x, w) {
    c.save(); c.translate(x, BENCH + 2); c.scale(1, 0.07);
    const g = c.createRadialGradient(0, 0, 4, 0, 0, w); g.addColorStop(0, 'rgba(5,14,11,0.5)'); g.addColorStop(1, 'rgba(5,14,11,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, TAU); c.fill(); c.restore();
  }
  function rack(c, s) {
    const n = s.n, u = s.u, t = s.t, k = s.k;
    shadow(c, (RK0 + RK1) / 2, 170);
    rackBack(c);
    for (let i = 0; i < 3; i++) {
      const st = tubeState(n, i, u), a = st.active ? 1 : 0.38, x = TXS[i];
      tubeInside(c, x, i, st, a, t, u);
      balloon(c, x, i, st, a, t);
    }
    rackFront(c);
    /* 管名 */
    for (let i = 0; i < 3; i++) {
      const on = i <= n - 1, cur = i === n - 1;
      T(c, on ? 1 : 0.5, L(KS[i].zh, KS[i].en), TXS[i], 464, cur ? KS[i].ball : on ? '#cfdad5' : COL.dim, 22, 'center', false, 88);
    }
    T(c, k, L('同質量灰石＋等量稀鹽酸', 'Same mass · same acid'), (RK0 + RK1) / 2, 104, '#cfdad5', 22, 'center', false, 272);
  }
  /* 目前試管的放大圈與虛線 */
  function loupeLink(c, s) {
    const x = TXS[s.n - 1], y = TB - 14, r = 25, a = s.k * (0.75 + 0.25 * Math.sin(s.t * 3));
    C3.withA(c, a, () => {
      c.strokeStyle = W5.rgba(LOUPE, 0.45); c.lineWidth = 1.6; c.setLineDash([6, 6]); c.lineDashOffset = -s.t * 12;
      c.beginPath(); c.moveTo(x + r * 0.7, y - r * 0.7); c.lineTo(MX0, MY0 + 18); c.moveTo(x + r * 0.7, y + r * 0.7); c.lineTo(MX0, MY1 - 18); c.stroke();
      c.setLineDash([]);
      c.strokeStyle = LOUPE; c.lineWidth = 2.6; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    });
  }

  /* ══════════════ 放大剖面 ══════════════ */
  function rectAt(n, i, j, gap) {
    const e = S / n;
    return { x: CX - S / 2 - (n - 1) * gap / 2 + i * (e + gap), y: CY - S / 2 - (n - 1) * gap / 2 + j * (e + gap), e };
  }
  function pieces(st, m) {
    const out = [];
    if (st === 1) { out.push(rectAt(1, 0, 0, 0)); return out; }
    if (st === 2) { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) out.push(rectAt(4, i, j, 14 * m)); return out; }
    for (let J = 0; J < 8; J++) for (let I = 0; I < 8; I++) {
      const par = rectAt(4, I >> 1, J >> 1, 14), a = { x: par.x + (I & 1) * S / 8, y: par.y + (J & 1) * S / 8 }, b = rectAt(8, I, J, 5);
      out.push({ x: lerp(a.x, b.x, m), y: lerp(a.y, b.y, m), e: lerp(S / 8, b.e, m) });
    }
    return out;
  }
  function rad(e) { return Math.min(6, e * 0.14); }
  function drawPieces(c, list, a, col, edgeGlow, inner) {
    C3.withA(c, a, () => {
      list.forEach((r, q) => {
        const g = c.createLinearGradient(r.x, r.y, r.x + r.e, r.y + r.e);
        g.addColorStop(0, '#fbf7ee'); g.addColorStop(0.5, col); g.addColorStop(1, W5.mix(col, '#7a6e55', 0.45));
        c.fillStyle = g; W5.rr(c, r.x, r.y, r.e, r.e, rad(r.e)); c.fill();
        /* 小斑點紋理 */
        c.fillStyle = 'rgba(130,112,84,0.35)';
        const nd = r.e > 100 ? 26 : r.e > 30 ? 4 : 1;
        for (let d = 0; d < nd; d++) { c.beginPath(); c.arc(r.x + 4 + hash(q * 31 + d * 1.3) * (r.e - 8), r.y + 4 + hash(q * 17 + d * 2.1) * (r.e - 8), r.e > 100 ? 2 : 1.3, 0, TAU); c.fill(); }
      });
      if (inner > 0.02 && list.length === 1) {
        /* 一大塊的「裡面」：內圈較暗 */
        const r = list[0], ins = 26;
        C3.withA(c, inner, () => {
          c.fillStyle = 'rgba(80,70,52,0.30)'; W5.rr(c, r.x + ins, r.y + ins, r.e - 2 * ins, r.e - 2 * ins, 10); c.fill();
          c.strokeStyle = 'rgba(80,70,52,0.6)'; c.setLineDash([6, 5]); c.lineWidth = 1.6; c.stroke(); c.setLineDash([]);
        });
      }
      /* 黃色外框＝露在外面的表面；edgeGlow 新露出的表面發亮 */
      if (edgeGlow > 0.02) {
        c.strokeStyle = W5.rgba(COL.yellow, 0.35 * edgeGlow); c.lineWidth = 9;
        list.forEach(r => { W5.rr(c, r.x, r.y, r.e, r.e, rad(r.e)); c.stroke(); });
      }
      c.strokeStyle = COL.yellow;
      list.forEach(r => { c.lineWidth = r.e < 30 ? 2.2 : r.e < 60 ? 2.8 : 3.4; W5.rr(c, r.x, r.y, r.e, r.e, rad(r.e)); c.stroke(); });
    });
  }
  /* 裂痕（預備）：n 份 → 沿格線裂開；k 0..1 */
  function cracks(c, list, parts, k, a) {
    if (k <= 0.01) return;
    C3.withA(c, a, () => {
      c.strokeStyle = 'rgba(70,58,40,0.85)'; c.lineWidth = 2; c.lineCap = 'round';
      list.forEach((r, q) => {
        for (let d = 1; d < parts; d++) {
          const f = d / parts;
          [[0, 1], [1, 0]].forEach(([vx], o) => {
            c.beginPath();
            const N = 7;
            for (let p = 0; p <= N; p++) {
              const g = p / N; if (g > k) break;
              const jit = (hash(q * 7 + d * 3 + p * 1.7 + o * 5) - 0.5) * Math.min(6, r.e * 0.06);
              const X = vx ? r.x + f * r.e + jit : r.x + g * r.e, Y = vx ? r.y + g * r.e : r.y + f * r.e + jit;
              p ? c.lineTo(X, Y) : c.moveTo(X, Y);
            }
            c.stroke();
          });
        }
      });
    });
  }
  function acid(c, t, a) {
    C3.withA(c, a, () => {
      for (let i = 0; i < 34; i++) {
        const q = C3.bounce(i + 300, t, BX0, BY0, BX1, BY1, 64);
        W5.ball(c, q.x, q.y, 6, ACID);
      }
    });
  }
  function evPoint(list, e) {
    const r = list[Math.floor(hash(e * 3.1 + 1) * list.length) % list.length], sd = Math.floor(hash(e * 7.3 + 2) * 4), f = 0.15 + 0.7 * hash(e * 9.1 + 3);
    if (sd === 0) return { x: r.x + f * r.e, y: r.y, nx: 0, ny: -1 };
    if (sd === 1) return { x: r.x + r.e, y: r.y + f * r.e, nx: 1, ny: 0 };
    if (sd === 2) return { x: r.x + f * r.e, y: r.y + r.e, nx: 0, ny: 1 };
    return { x: r.x, y: r.y + f * r.e, nx: -1, ny: 0 };
  }
  function hits(c, list, evs, u, a, small) {
    const reach = small ? 16 : 36;
    evs.forEach((te, e) => {
      const age = u - te; if (age < 0 || age > 1.7) return;
      const p = evPoint(list, e);
      if (age < 0.3) {
        const q = 1 - age / 0.3;
        C3.withA(c, a, () => W5.ball(c, p.x + p.nx * reach * q, p.y + p.ny * reach * q, 6, ACID));
      } else {
        const fk = clamp01(1 - (age - 0.3) * 3.2);
        C3.flash(c, p.x, p.y, fk * a, COL.yellow, small ? 16 : 22);
        if (age < 0.55) C3.withA(c, a * (1 - (age - 0.3) / 0.25), () => W5.ball(c, p.x + p.nx * reach * 0.6 * (age - 0.3) * 4, p.y + p.ny * reach * 0.6 * (age - 0.3) * 4, 5, ACID));
        const ba = a * clamp01(1 - (age - 0.3) / 1.4), by = p.y - 6 - 46 * easeOut((age - 0.3) / 1.4);
        C3.withA(c, ba, () => {
          c.strokeStyle = 'rgba(225,246,255,0.92)'; c.lineWidth = 2;
          c.beginPath(); c.arc(p.x + p.nx * 8 + Math.sin(age * 6 + e) * 3, by, 4.5, 0, TAU); c.stroke();
        });
      }
    });
  }
  function zoomPanel(c, s, o) {
    const k = s.k, t = s.t, u = s.u;
    C3.panel(c, MX0, MY0, MX1 - MX0, MY1 - MY0, { a: k, bg: 'rgba(11,26,21,0.88)', col: W5.rgba(LOUPE, 0.6), lw: 2.4 });
    T(c, k, L('放大：灰石的剖面', 'Zoom: cross-section'), (MX0 + MX1) / 2, 106, LOUPE, 22, 'center', false, 290);
    c.save(); c.beginPath(); c.rect(MX0 + 3, MY0 + 40, MX1 - MX0 - 6, 292); c.clip();
    /* 酸液底色 */
    C3.withA(c, k, () => { c.fillStyle = 'rgba(255,106,61,0.06)'; c.fillRect(MX0, MY0 + 40, MX1 - MX0, 292); });
    acid(c, t, k);
    const shake = o.shake ? (hash(Math.floor(u * 30)) - 0.5) * 3 * o.shake : 0;
    c.save(); c.translate(shake, 0);
    drawPieces(c, o.list, k, KS[o.kind].rock, o.glow || 0, o.inner || 0);
    if (o.crackList) cracks(c, o.crackList, 2, o.crack, k);
    c.restore();
    if (o.evs) hits(c, o.list, o.evs, u, k, o.list.length > 20);
    c.restore();
    /* 圖例 */
    C3.withA(c, k, () => W5.ball(c, MX0 + 30, 430, 7, ACID));
    T(c, k, L('稀鹽酸中的 H⁺', 'H⁺ in dilute acid'), MX0 + 46, 430, '#cfdad5', 22, 'left', false, 250);
    C3.withA(c, k, () => { c.strokeStyle = COL.yellow; c.lineWidth = 3; W5.rr(c, MX0 + 21, 448, 18, 16, 3); c.stroke(); });
    T(c, k, L('黃框＝露在外面的表面', 'Yellow = exposed surface'), MX0 + 46, 456, COL.yellow, 22, 'left', false, 274);
  }

  /* ══════════════ 讀數卡 ══════════════ */
  function miniIcon(c, i, x, y) {
    if (i === 0) rock(c, x, y, 14, 5, KS[0].rock, 0.4);
    else if (i === 1) for (let q = 0; q < 5; q++) rock(c, x + [-9, 6, -2, 10, -10][q], y + [-6, -7, 2, 5, 7][q], 5.5, 20 + q, KS[1].rock, q);
    else for (let q = 0; q < 22; q++) powderDot(c, x + (hash(q * 3.3) - 0.5) * 26, y + 8 - hash(q * 5.1) * 14 * (1 - Math.abs(hash(q * 3.3) - 0.5)), 1.9, KS[2].rock);
  }
  /* o: {i, cnt, mult, multFl, rate, rateFl, hits, hitFl, stamp, slam} */
  function card(c, s, o) {
    const a = s.k, x0 = KX + 18, x1 = KX + KW - 18, K = KS[o.i];
    C3.panel(c, KX, KY, KW, KH, { a, bg: 'rgba(11,26,21,0.9)', col: W5.rgba(K.ball, 0.7), lw: 2.4 });
    /* 標頭：樣品 */
    C3.withA(c, a, () => {
      W5.glow(c, x0 + 22, KY + 34, 40, K.ball, 0.16 + 0.05 * Math.sin(s.t * 2.4));
      c.fillStyle = 'rgba(255,255,255,0.05)'; W5.rr(c, x0, KY + 12, 46, 46, 9); c.fill();
      c.strokeStyle = W5.rgba(K.ball, 0.8); c.lineWidth = 2; c.stroke();
      miniIcon(c, o.i, x0 + 23, KY + 35);
    });
    T(c, a, L(K.zh, K.en), x0 + 60, KY + 35, K.ball, 26, 'left', false, 110);
    c.save(); c.translate(x1, KY + 35); const cs = 1 + 0.2 * (o.cntFl || 0); c.scale(cs, cs);
    T(c, a, o.cnt, 0, 0, COL.white, 22, 'right', true, 90); c.restore();
    C3.withA(c, a, () => { c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(KX + 14, KY + 70); c.lineTo(KX + KW - 14, KY + 70); c.stroke(); });
    /* 露在外面的表面 */
    const row = (y, lab, val, col, fl) => {
      T(c, a, lab, x0, y, col, 22, 'left', false, 180);
      if (fl > 0.02) C3.withA(c, a, () => W5.glow(c, x1 - 22, y, 50, col, 0.4 * fl));
      c.save(); c.translate(x1, y); const sc = 1 + 0.3 * fl; c.scale(sc, sc);
      T(c, a, val, 0, 0, COL.white, 28, 'right', true, 70); c.restore();
    };
    row(KY + 98, L('露在外面的表面', 'Exposed surface'), '×' + o.mult, COL.yellow, o.multFl || 0);
    C3.meterBar(c, x0, KY + 118, x1 - x0, 18, o.multBar / 8, COL.yellow, { a });
    row(KY + 166, L('碰撞頻率', 'Collision rate'), '×' + o.mult, COL.coral, o.multFl || 0);
    /* 已撞擊次數 */
    if (o.hitFl > 0.02) C3.withA(c, a, () => W5.glow(c, x1 - 24, KY + 204, 40, ACID, 0.4 * o.hitFl));
    T(c, a, L('已撞擊表面', 'Hits so far'), x0, KY + 204, '#cfdad5', 22, 'left', false, 170);
    T(c, a, o.hits + L(' 次', ''), x1, KY + 204, COL.white, 24, 'right', true, 90);
    C3.withA(c, a, () => { c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(KX + 14, KY + 232); c.lineTo(KX + KW - 14, KY + 232); c.stroke(); });
    /* 反應速率 */
    T(c, a, L('反應速率', 'Reaction rate'), x0, KY + 258, C_OK, 22, 'left', false, 180);
    if (o.rateFl > 0.02) C3.withA(c, a, () => W5.glow(c, x0 + (x1 - x0) * o.rate * 0.5, KY + 288, 100, C_OK, 0.25 * o.rateFl));
    C3.meterBar(c, x0, KY + 276, x1 - x0, 24, o.rate, C_OK, { a });
    C3.stamp(c, o.stamp, KX + KW / 2, KY + 344, o.stampCol || COL.coral, o.slam, a, 26, KW - 16);
  }

  /* ══════════════ 第 1～3 步 ══════════════ */
  const TITLES = () => [
    L('一大塊：只有外面反應', 'One lump: only the outside reacts'),
    L('小碎塊：接觸變多', 'Small pieces: more contact'),
    L('粉末：接觸最多', 'Powder: the most contact')
  ];
  const STAMPS = () => [
    L('只有表面會反應', 'Surface only!'),
    L('表面 ×4 → 碰撞 ×4', 'Surface ×4, hits ×4'),
    L('粉末反應最快！', 'Powder: fastest!')
  ];
  const CAPS = () => [
    L('酸只能撞到黃色外框（表面），固體裡面碰不到，所以反應慢', 'Acid only reaches the yellow outline; the inside stays untouched'),
    L('質量沒變，切小塊後外框變長：酸撞到的地方變多，氣球脹得更快', 'Same mass, longer outline: more hits, the balloon fills faster'),
    L('每一粒都被酸包圍：碰撞最頻繁，粉末的氣球脹得最快', 'Every grain is surrounded by acid: most hits, fastest balloon')
  ];
  function stage(c, s) {
    const n = s.n, u = s.u, k = s.k, i = n - 1;
    C3.backdrop(c, { bench: BENCH });
    rack(c, s);
    /* 剖面：第 2、3 步先裂開再散開 */
    const MS = [1.6, 2.8];
    let list, glow = 0, crack = 0, crackList = null, shake = 0, evs = null, inner = 0, multBar = MULT[i], mult = MULT[i], multFl = 0, cntFl = 0;
    let cnt = KS[i].cnt, ci = i;
    if (n === 1) {
      list = pieces(1, 1);
      inner = C3.fin(s, 1, 3.2, 0.6);
      evs = C3.events(11, 12, 2.4, PERS[0], 0.25);
    } else {
      const m = ease(seg(u, MS[0], MS[1]));
      crack = seg(u, 0.8, 1.5);
      shake = bump(seg(u, 1.0, 1.7));
      if (u < MS[0]) { list = pieces(n - 1, 1); crackList = list; }
      else list = pieces(n, m);
      glow = u < MS[0] ? 0 : bump(seg(u, MS[0], MS[1] + 0.9)) * 1.2;
      const t0 = MS[1] + 0.2;
      evs = C3.events(11 * n, Math.ceil((10 - t0) / PERS[i]) + 2, t0, PERS[i], 0.3);
      const done = seg(u, MS[1] - 0.05, MS[1] + 0.05);
      mult = done >= 1 ? MULT[i] : MULT[i - 1];
      multBar = lerp(MULT[i - 1], MULT[i], ease(seg(u, MS[0], MS[1])));
      multFl = bump(seg(u, MS[1], MS[1] + 0.9));
      cntFl = multFl;
      if (u < MS[1]) { cnt = KS[i - 1].cnt; ci = i - 1; }
    }
    loupeLink(c, s);
    zoomPanel(c, s, { list, kind: i, glow, crack, crackList, shake, evs, inner });
    if (n === 1 && inner > 0.02) P(c, inner * k, L('裡面碰不到酸', 'Inside: no acid'), CX, CY, COL.coral, 22, 'center', false, 230);
    /* 卡片數值 */
    const impacts = evs.map(x => x + 0.3);
    const nh = C3.countUntil(impacts, u), since = C3.sinceLast(impacts, u);
    const r0 = n === 1 ? 0 : RATES[i - 1], rk = ease(seg(u, n === 1 ? 2.4 : 2.9, n === 1 ? 3.6 : 4.2));
    card(c, s, {
      i: ci, cnt: cnt[0] + ' ' + L(cnt[1], cnt[2]), cntFl, mult, multFl, multBar,
      hits: nh, hitFl: since < 0.35 ? 1 - since / 0.35 : 0,
      rate: lerp(r0, RATES[i], rk), rateFl: bump(rk),
      stamp: STAMPS()[i], slam: seg(u, 6.4, 7.0), stampCol: n === 3 ? C_OK : COL.coral
    });
    C3.title(c, k, TITLES()[i]);
    C3.caption(c, C3.fin(s, n, 7.4), CAPS()[i], COL.yellow, 504);
  }

  /* ══════════════ 第 4 步：立方體切 n 等分 ══════════════ */
  const C30 = Math.cos(Math.PI / 6), S30 = 0.5;
  function isoCube(c, ox, oy, e, edge, edgeA) {
    const w = e * C30, h = e * S30;
    const face = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); };
    const L1 = [[ox, oy], [ox - w, oy - h], [ox - w, oy - h - e], [ox, oy - e]];
    const R1 = [[ox, oy], [ox + w, oy - h], [ox + w, oy - h - e], [ox, oy - e]];
    const T1 = [[ox, oy - e], [ox - w, oy - h - e], [ox, oy - 2 * h - e], [ox + w, oy - h - e]];
    face(L1, '#d9cfb7'); face(R1, '#b4a78b'); face(T1, '#f7f2e6');
    c.lineJoin = 'round';
    [L1, R1, T1].forEach(pts => {
      c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
      c.strokeStyle = 'rgba(70,60,40,0.7)'; c.lineWidth = Math.max(1, e * 0.035); c.stroke();
      if (edgeA > 0.02) { c.save(); c.globalAlpha *= edgeA; c.strokeStyle = edge; c.lineWidth = Math.max(1.6, e * 0.06); c.stroke(); c.restore(); }
    });
  }
  function cubeN(c, cx, cy, total, n, spread, edgeA, t) {
    const e = total / n, pitch = e * (1 + 0.42 * spread), mid = (n - 1) / 2, items = [];
    for (let kk = 0; kk < n; kk++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) items.push([i, j, kk]);
    items.sort((p, q) => (p[0] + p[1] - p[2]) - (q[0] + q[1] - q[2]) || p[2] - q[2]);
    items.forEach(([i, j, kk], q) => {
      const di = i - mid, dj = j - mid, bob = spread * 2.2 * Math.sin(t * 2 + q * 0.9);
      const x = cx + (di - dj) * pitch * C30, y = cy + e + (di + dj) * pitch * S30 - (kk - mid) * pitch + bob;
      isoCube(c, x, y, e, COL.yellow, edgeA);
    });
  }
  const CPX = [30, 340, 650], CPW = 280, CPY0 = 84, CPY1 = 414;
  function step4(c, s) {
    const k = s.k, u = s.u, t = s.t;
    C3.backdrop(c, {});
    const ns = [1, 2, 3], t0s = [0.3, 2.3, 4.6];
    const subs = [L('每邊不切', 'No cut'), L('每邊切 2 等分', 'Each edge ÷ 2'), L('每邊切 3 等分', 'Each edge ÷ 3')];
    const rows = [L('1 塊 × 6a²', '1 cube × 6a²'), L('8 塊 × 6(a/2)²', '8 cubes × 6(a/2)²'), L('27 塊 × 6(a/3)²', '27 cubes × 6(a/3)²')];
    const res = ['＝ 6a²（×1）', '＝ 12a²（×2）', '＝ 18a²（×3）'];
    const resEn = ['= 6a² (×1)', '= 12a² (×2)', '= 18a² (×3)'];
    for (let q = 0; q < 3; q++) {
      const pa = k * ease(seg(u, 0.1 + q * 0.25, 0.6 + q * 0.25)), on = seg(u, t0s[q], t0s[q] + 0.4);
      const a = k * ease(seg(u, t0s[q], t0s[q] + 0.6));
      const cx = CPX[q] + CPW / 2, hot = on * (0.5 + 0.5 * Math.sin(t * 3)) * (1 - seg(u, t0s[q] + 2.2, t0s[q] + 2.6));
      C3.panel(c, CPX[q], CPY0, CPW, CPY1 - CPY0, { a: pa, bg: 'rgba(11,26,21,0.88)', col: W5.rgba(COL.yellow, 0.3 + 0.4 * hot), lw: 2.2 + 1.2 * hot });
      T(c, pa * (0.45 + 0.55 * on), 'n ＝ ' + ns[q], cx, 112, COL.yellow, 28, 'center', true, 200);
      T(c, pa * (0.45 + 0.55 * on), subs[q], cx, 142, '#cfdad5', 22, 'center', false, 250);
      if (a <= 0.02) { T(c, pa * (0.4 + 0.15 * Math.sin(t * 3 + q)), '?', cx, 250, COL.dim, 48, 'center', true); continue; }
      /* 切開：先出現切割線（預備），再散開 */
      const spread = q === 0 ? 0 : ease(seg(u, t0s[q] + 0.9, t0s[q] + 1.7));
      const cutK = q === 0 ? 0 : seg(u, t0s[q] + 0.4, t0s[q] + 0.9);
      const edgeA = q === 0 ? ease(seg(u, t0s[q] + 0.6, t0s[q] + 1.2)) : spread;
      const total = 70, cy = 246 + (q === 0 ? 2 * Math.sin(t * 1.6) : 0);
      C3.withA(c, a, () => {
        W5.glow(c, cx, cy, 110, COL.yellow, 0.07 + 0.03 * Math.sin(t * 2 + q));
        cubeN(c, cx, cy, total, ns[q], spread, edgeA, t);
        if (cutK > 0 && spread < 0.05) {
          /* 切割虛線：畫在大方塊的可見面上 */
          const e = total, w = e * C30, h = e * S30, oy = cy + e;
          c.save(); c.strokeStyle = W5.rgba('#ff8040', cutK); c.lineWidth = 2.4; c.setLineDash([5, 4]);
          for (let d = 1; d < ns[q]; d++) {
            const f = d / ns[q];
            c.beginPath(); c.moveTo(cx - w, oy - h - e * f); c.lineTo(cx, oy - e * f); c.lineTo(cx + w, oy - h - e * f);
            c.moveTo(cx - w * f, oy - h * f); c.lineTo(cx - w * f, oy - h * f - e); c.lineTo(cx - w * f + w, oy - h * f - e - h);
            c.moveTo(cx + w * f, oy - h * f); c.lineTo(cx + w * f, oy - h * f - e); c.lineTo(cx + w * f - w, oy - h * f - e - h);
            c.stroke();
          }
          c.restore();
        }
      });
      const ra = k * ease(seg(u, t0s[q] + 1.3, t0s[q] + 1.8));
      T(c, ra, rows[q], cx, 352, COL.white, 22, 'center', true, 260);
      C3.stamp(c, L(res[q], resEn[q]), cx, 388, q === 0 ? COL.yellow : COL.coral, seg(u, t0s[q] + 1.7, t0s[q] + 2.2), k, 24, 260);
    }
    /* 卡片之間的箭頭 */
    for (let q = 0; q < 2; q++) {
      const a = k * ease(seg(u, t0s[q + 1], t0s[q + 1] + 0.5)), x = CPX[q] + CPW + 15, p = 0.5 + 0.5 * Math.sin(t * 4);
      C3.withA(c, a, () => { W5.arrow(c, x - 9 + p * 2, 246, x + 9 + p * 2, 246, COL.yellow, 4, 11); });
    }
    C3.stamp(c, L('邊長切 n 等分 → 表面積 × n', 'Cut each edge in n → area × n'), 480, 448, C_OK, seg(u, 7.4, 8.0), k, 26, 600);
    C3.title(c, k, L('邊長切 n 等分：表面積變 n 倍', 'Cut each edge into n: area × n'));
    C3.caption(c, C3.fin(s, 4, 8.3), L('n³ 塊 × 每塊 6(a/n)² ＝ n × 6a²：總表面積變成原來的 n 倍', 'n³ cubes × 6(a/n)² each = n × 6a²: the total area is n times larger'), COL.yellow, 504);
  }

  W5.register('surface', {
    canvas: 'cvs-surface',
    steps: [10, 10, 10, 10],
    draw(c, s) {
      c.save(); clipTop(c);
      if (s.n <= 3) stage(c, s); else step4(c, s);
      c.restore();
    }
  });
})();
