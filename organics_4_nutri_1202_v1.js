/* ==================================================================
   organics_4_nutri_1202_v1.js ｜ 三大營養素：醣類、蛋白質、脂質（cvs-nutri，960×540）
   四步：
     1 三大營養素：餐桌上白飯（冒蒸氣）、荷包蛋、炒菜油瓶依序彈出 → 三個標籤從食物飛出（醣類／蛋白質／脂質）
       → 能量光點從食物升到標籤旁的小火焰、火焰長大 → 「都能提供熱量」印章
     2 醣類 C、H、O：葡萄糖球棒模型（C₆H₁₂O₆，環狀，示意）緩慢擺動，逐一點亮原子數數：
       C 0→6、H 0→12、O 0→6 計數器跳動 → 化學式組成 → 「碳水化合物」名稱由來：6 C ＋ 6 H₂O（H:O＝2:1，示意）
       → 底下元素色塊 C H O
     3 蛋白質多了 N：胺基酸結構（胺基 –NH₂、羧基 –COOH、側鏈 R），N 藍光閃爍 → 胺基酸珠一顆顆飛出串成長鏈
       （接合處放出 H₂O），每顆珠上的 N 藍點依序閃光 → 元素比較列：醣類 C H O vs 蛋白質 C H O N（N 高亮）
     4 脂質：三酸甘油酯＝甘油骨架＋3 條脂肪酸長鏈（示意）依序接上、尾巴搖擺 → 三張功能卡（熱量・保暖・保護內臟）
       → 三大營養素元素比較表收束
   示意說明：分子為平面球棒示意（葡萄糖取環狀、原子大小與鍵長不按比例）；胺基酸珠顏色只代表「不同種胺基酸」；
            脂肪酸鏈長度、碳數為示意；「碳＋水」只是名稱由來，醣類並不是真的由碳和水組成。
   draw 為時間純函式（只看 s.n / s.u / s.t），粒子一律用 W5.hash＋解析式；不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O4 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = O4.L, T = O4.T, P = O4.P, fin = O4.fin, withA = O4.withA, mixHex = O4.mixHex;

  const AA = ['#ff8040', '#f472b6', '#ffe066', '#33cc99'];   /* 胺基酸珠色（同 organics_3 mono 第 3 步） */
  const WOOL = '#e3cfa9';                                     /* 蛋白質骨架線色 */
  const C_CARB = COL.yellow, C_PROT = COL.pink, C_LIP = COL.coral;
  const N_BLUE = '#5b8cff', WATER_LBL = '#8fd8ff', GLY = '#ffd27a';

  /* ── 小工具 ── */
  const back = k => { k = clamp01(k); const s = 1.70158; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
  const bump = (u, a, b, c2, d) => seg(u, a, b) * (1 - seg(u, c2, d));
  const qb = (p0, p1, p2, k) => { const m = 1 - k; return { x: m * m * p0.x + 2 * m * k * p1.x + k * k * p2.x, y: m * m * p0.y + 2 * m * k * p1.y + k * k * p2.y }; };
  const frac = v => v - Math.floor(v);

  /* 扣合火花 */
  function spark(c, x, y, k, col) {
    if (k <= 0.01 || k >= 0.99) return;
    const a = 1 - k;
    c.save();
    W5.glow(c, x, y, 12 + 22 * k, col || COL.yellow, 0.75 * a);
    c.lineCap = 'round'; c.lineWidth = 2.4;
    c.strokeStyle = 'rgba(255,246,200,' + (0.95 * a).toFixed(3) + ')';
    for (let i = 0; i < 8; i++) {
      const an = i / 8 * TAU + 0.3, r0 = 5 + 12 * k, r1 = 10 + 22 * ease(k);
      c.beginPath(); c.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); c.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); c.stroke();
    }
    c.restore();
  }

  /* 擴散光環（數到某顆原子時） */
  function ping(c, x, y, r, k, col) {
    if (k <= 0.01 || k >= 0.99) return;
    c.save();
    c.globalAlpha *= (1 - k);
    c.strokeStyle = col; c.lineWidth = 3;
    c.beginPath(); c.arc(x, y, r + 18 * ease(k), 0, TAU); c.stroke();
    c.restore();
  }

  /* 元素色塊（方形晶片，字 22px） */
  function chip(c, x, y, el, a, o) {
    o = o || {};
    if (a <= 0.02) return;
    const E = O4.EL[el], s = o.s || 40, sc = o.sc == null ? 1 : o.sc;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.translate(x, y); c.scale(sc, sc);
    if (o.glow) W5.glow(c, 0, 0, s * 1.35, o.glow, o.glowA == null ? 0.55 : o.glowA);
    const g = c.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
    g.addColorStop(0, mixHex(E.col, '#ffffff', 0.35)); g.addColorStop(0.55, E.col); g.addColorStop(1, mixHex(E.col, '#0b1a15', 0.35));
    c.fillStyle = g; W5.rr(c, -s / 2, -s / 2, s, s, 9); c.fill();
    c.lineWidth = o.lw || 2.2; c.strokeStyle = o.rim || E.rim; c.stroke();
    c.restore();
    T(c, a, el, x, y + 1, E.txt === '#ffffff' ? '#ffffff' : O4.INK, 22, 'center', true);
  }

  /* 一排元素色塊；回傳結尾 x */
  function chipRow(c, x0, y, els, a, o) {
    o = o || {};
    const gap = o.gap || 48;
    els.forEach((el, i) => {
      const ka = o.stagger ? seg(o.u, o.t0 + i * o.stagger, o.t0 + i * o.stagger + 0.3) : 1;
      const isN = el === 'N' && o.hiN;
      chip(c, x0 + i * gap, y, el, a * ka, {
        sc: o.stagger ? lerp(0.6, 1, back(ka)) : 1,
        glow: isN ? N_BLUE : null, glowA: isN ? o.hiN : 0,
        rim: isN && o.hiN > 0.3 ? '#cfe0ff' : null, lw: isN ? 2.2 + 1.5 * o.hiN : 2.2
      });
    });
    return x0 + (els.length - 1) * gap;
  }

  /* ================================================================
     第 1 步：餐桌三樣食物 → 三大營養素標籤 → 都提供熱量
     ================================================================ */
  const FOOD = [
    { x: 196, ta: 0.3, col: C_CARB, lbl: () => L('醣類', 'Carbohydrates'), name: () => L('白飯（澱粉）', 'Rice (starch)'), lt: 2.0 },
    { x: 480, ta: 0.7, col: C_PROT, lbl: () => L('蛋白質', 'Proteins'), name: () => L('荷包蛋', 'Fried egg'), lt: 3.0 },
    { x: 764, ta: 1.1, col: C_LIP, lbl: () => L('脂質', 'Lipids'), name: () => L('炒菜用油', 'Cooking oil'), lt: 4.0 }
  ];
  const LBL_Y = 132, TABLE_Y = 344;

  function drawTable(c, a) {
    withA(c, a, () => {
      /* 桌面（透視梯形）＋前緣 */
      const g = c.createLinearGradient(0, TABLE_Y - 20, 0, TABLE_Y + 34);
      g.addColorStop(0, '#6b4a33'); g.addColorStop(1, '#8a6244');
      c.fillStyle = g;
      c.beginPath(); c.moveTo(60, TABLE_Y - 22); c.lineTo(900, TABLE_Y - 22); c.lineTo(948, TABLE_Y + 30); c.lineTo(12, TABLE_Y + 30); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(40,24,14,0.35)'; c.lineWidth = 1.4;
      for (let k = 0; k < 5; k++) {
        const yy = TABLE_Y - 14 + k * 10;
        c.beginPath();
        for (let x = 30; x <= 930; x += 30) { const y2 = yy + 1.6 * Math.sin(x * 0.03 + k * 2); x === 30 ? c.moveTo(x, y2) : c.lineTo(x, y2); }
        c.stroke();
      }
      const g2 = c.createLinearGradient(0, TABLE_Y + 30, 0, TABLE_Y + 52);
      g2.addColorStop(0, '#5a3d29'); g2.addColorStop(1, '#3b2819');
      c.fillStyle = g2; c.fillRect(12, TABLE_Y + 30, 936, 22);
      c.fillStyle = 'rgba(255,236,210,0.25)'; c.fillRect(12, TABLE_Y + 30, 936, 2);
    });
  }

  function drawRice(c, x, t) {
    const rimY = 268;
    /* 碗身 */
    const g = c.createLinearGradient(x - 80, 0, x + 80, 0);
    g.addColorStop(0, '#c9d6dd'); g.addColorStop(0.45, '#f6f3ea'); g.addColorStop(1, '#9fb0b8');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(x - 80, rimY); c.bezierCurveTo(x - 76, rimY + 52, x - 42, rimY + 70, x - 30, rimY + 72);
    c.lineTo(x + 30, rimY + 72); c.bezierCurveTo(x + 42, rimY + 70, x + 76, rimY + 52, x + 80, rimY); c.closePath(); c.fill();
    c.strokeStyle = '#4b5c64'; c.lineWidth = 2; c.stroke();
    /* 青花紋 */
    c.strokeStyle = '#3d74c9'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x - 74, rimY + 18); c.quadraticCurveTo(x, rimY + 32, x + 74, rimY + 18); c.stroke();
    c.lineWidth = 2;
    for (let k = -3; k <= 3; k++) { const xx = x + k * 18; c.beginPath(); c.arc(xx, rimY + 40 - Math.abs(k) * 1.5, 4, 0, TAU); c.stroke(); }
    /* 碗腳 */
    c.fillStyle = '#b4c3ca'; W5.rr(c, x - 32, rimY + 70, 64, 10, 4); c.fill(); c.strokeStyle = '#4b5c64'; c.lineWidth = 1.6; c.stroke();
    /* 飯 */
    const rg = c.createRadialGradient(x - 20, rimY - 40, 6, x, rimY - 10, 90);
    rg.addColorStop(0, '#ffffff'); rg.addColorStop(1, '#d9d4c4');
    c.fillStyle = rg;
    c.beginPath(); c.ellipse(x, rimY, 80, 12, 0, 0, Math.PI); c.lineTo(x - 80, rimY);
    c.bezierCurveTo(x - 76, rimY - 40, x - 30, rimY - 50, x, rimY - 48); c.bezierCurveTo(x + 30, rimY - 50, x + 76, rimY - 40, x + 80, rimY);
    c.fill();
    c.strokeStyle = 'rgba(150,140,120,0.6)'; c.lineWidth = 1.3;
    for (let i = 0; i < 44; i++) {
      const gx = x + (hash(i * 3.1 + 7) - 0.5) * 140, gy = rimY - 4 - hash(i * 5.7 + 1) * 40 * (1 - Math.pow((gx - x) / 80, 2));
      c.beginPath(); c.ellipse(gx, gy, 4.5, 2.2, hash(i * 9.3) * 3, 0, TAU); c.stroke();
    }
    /* 蒸氣 */
    for (let k = 0; k < 3; k++) {
      const ph = frac(t * 0.45 + k / 3);
      const a = Math.sin(ph * Math.PI) * 0.8;
      c.strokeStyle = 'rgba(246,243,234,' + a.toFixed(3) + ')'; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath();
      for (let q = 0; q <= 12; q++) {
        const yy = rimY - 56 - ph * 60 - q * 4;
        const xx = x - 30 + k * 30 + 7 * Math.sin(q * 0.6 + t * 2.4 + k * 2);
        q ? c.lineTo(xx, yy) : c.moveTo(xx, yy);
      }
      c.stroke();
    }
  }

  function drawEgg(c, x, t) {
    const py = 326;
    /* 盤子 */
    c.fillStyle = 'rgba(11,26,21,0.35)'; c.beginPath(); c.ellipse(x, py + 10, 120, 24, 0, 0, TAU); c.fill();
    const pg = c.createLinearGradient(0, py - 30, 0, py + 30);
    pg.addColorStop(0, '#f6f3ea'); pg.addColorStop(1, '#b9c6c0');
    c.fillStyle = pg; c.beginPath(); c.ellipse(x, py, 120, 30, 0, 0, TAU); c.fill();
    c.strokeStyle = '#6d7a74'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(109,122,116,0.5)'; c.beginPath(); c.ellipse(x, py - 2, 92, 21, 0, 0, TAU); c.stroke();
    /* 蛋白 */
    c.beginPath();
    for (let i = 0; i <= 48; i++) {
      const th = i / 48 * TAU;
      const r = 1 + 0.09 * Math.sin(3 * th + 1) + 0.05 * Math.sin(5 * th + 0.4);
      const xx = x - 4 + Math.cos(th) * 80 * r, yy = py - 6 + Math.sin(th) * 22 * r;
      i ? c.lineTo(xx, yy) : c.moveTo(xx, yy);
    }
    c.closePath();
    c.fillStyle = '#fffdf6'; c.fill();
    c.strokeStyle = '#d9a659'; c.lineWidth = 3; c.stroke();
    /* 蛋黃（微微晃動） */
    const wob = 1 + 0.04 * Math.sin(t * 3.2);
    const yx = x + 8, yy = py - 14;
    const yg = c.createRadialGradient(yx - 7, yy - 8, 2, yx, yy, 26);
    yg.addColorStop(0, '#fff3b0'); yg.addColorStop(0.4, '#ffc23a'); yg.addColorStop(1, '#e08a16');
    c.fillStyle = yg; c.beginPath(); c.ellipse(yx, yy, 25 * wob, 18 / wob, 0, 0, TAU); c.fill();
    c.strokeStyle = '#b8660e'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(yx - 9, yy - 7, 6, 3.5, -0.4, 0, TAU); c.fill();
  }

  function drawBottle(c, x, t) {
    const bot = 350, top = 232, w = 66;
    /* 瓶身路徑 */
    const path = () => {
      c.beginPath();
      c.moveTo(x - w / 2, bot - 8); c.lineTo(x - w / 2, top + 6);
      c.quadraticCurveTo(x - w / 2, top - 14, x - 13, top - 26); c.lineTo(x - 13, top - 56);
      c.lineTo(x + 13, top - 56); c.lineTo(x + 13, top - 26);
      c.quadraticCurveTo(x + w / 2, top - 14, x + w / 2, top + 6); c.lineTo(x + w / 2, bot - 8);
      c.quadraticCurveTo(x + w / 2, bot, x + w / 2 - 8, bot); c.lineTo(x - w / 2 + 8, bot);
      c.quadraticCurveTo(x - w / 2, bot, x - w / 2, bot - 8); c.closePath();
    };
    c.fillStyle = 'rgba(11,26,21,0.35)'; c.beginPath(); c.ellipse(x, bot + 2, 46, 7, 0, 0, TAU); c.fill();
    path(); c.fillStyle = 'rgba(200,235,225,0.14)'; c.fill();
    /* 油（液面水平） */
    const lv = top + 22 + 1.2 * Math.sin(t * 1.6);
    c.save(); path(); c.clip();
    const og = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    og.addColorStop(0, '#d79a1c'); og.addColorStop(0.45, '#ffd25a'); og.addColorStop(1, '#c4820e');
    c.fillStyle = og; c.fillRect(x - w / 2 - 2, lv, w + 4, bot - lv + 2);
    c.fillStyle = 'rgba(255,240,170,0.75)'; c.beginPath(); c.ellipse(x, lv, w / 2, 4, 0, 0, TAU); c.fill();
    /* 標籤帶（油滴圖示，無字） */
    c.fillStyle = '#2f6b4f'; c.fillRect(x - w / 2, top + 50, w, 44);
    c.fillStyle = '#ffe066';
    c.beginPath(); c.moveTo(x, top + 58); c.bezierCurveTo(x + 12, top + 74, x + 10, top + 86, x, top + 86); c.bezierCurveTo(x - 10, top + 86, x - 12, top + 74, x, top + 58); c.fill();
    /* 反光掃過 */
    const gx = x - 50 + frac(t * 0.35) * 130;
    const gl = c.createLinearGradient(gx - 14, 0, gx + 14, 0);
    gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(0.5, 'rgba(255,255,255,0.45)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gl; c.fillRect(gx - 14, top - 60, 28, bot - top + 60);
    c.restore();
    path(); c.strokeStyle = 'rgba(220,245,238,0.85)'; c.lineWidth = 2.4; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x - w / 2 + 7, top + 4, 5, bot - top - 20);
    /* 瓶蓋 */
    const cg = c.createLinearGradient(x - 16, 0, x + 16, 0);
    cg.addColorStop(0, '#b8443a'); cg.addColorStop(0.5, '#ff7a6a'); cg.addColorStop(1, '#8f2f27');
    c.fillStyle = cg; W5.rr(c, x - 16, top - 76, 32, 22, 4); c.fill();
    c.strokeStyle = '#5a1612'; c.lineWidth = 1.6; c.stroke();
  }

  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 1, 0, 0.4), L('一頓飯裡，吃進三大營養素：醣類、蛋白質、脂質', 'One meal, three big nutrients: carbs, proteins, lipids'), COL.yellow);
    drawTable(c, fin(s, 1, 0.1, 0.4));

    const drawers = [drawRice, drawEgg, drawBottle];
    const anchor = [{ x: 196, y: 224 }, { x: 488, y: 300 }, { x: 764, y: 196 }];
    FOOD.forEach((f, j) => {
      const pk = back(seg(u, f.ta, f.ta + 0.5));
      if (pk <= 0.01) return;
      /* 食物被「讀出」標籤時亮一下 */
      const flash = bump(u, f.lt - 0.05, f.lt + 0.1, f.lt + 0.3, f.lt + 0.9);
      if (flash > 0.02) W5.glow(c, f.x, 280, 130, f.col, 0.28 * flash);
      c.save(); c.translate(f.x, TABLE_Y); c.scale(pk, pk); c.translate(-f.x, -TABLE_Y);
      drawers[j](c, f.x, t);
      c.restore();
      T(c, seg(u, f.ta + 0.3, f.ta + 0.7), f.name(), f.x, 408, COL.white, 22, 'center');
    });

    /* 標籤飛出 */
    const pillBoxes = [];
    FOOD.forEach((f, j) => {
      const k = ease(seg(u, f.lt, f.lt + 0.8));
      if (k <= 0) { pillBoxes.push(null); return; }
      const p0 = anchor[j], p2 = { x: f.x, y: LBL_Y };
      const pt = qb(p0, { x: f.x + (j - 1) * 60 - 40, y: LBL_Y - 40 }, p2, k);
      /* 拖尾光點 */
      for (let q = 1; q <= 5; q++) {
        const kk = Math.max(0, k - q * 0.05);
        if (k >= 1) break;
        const pp = qb(p0, { x: f.x + (j - 1) * 60 - 40, y: LBL_Y - 40 }, p2, kk);
        W5.glow(c, pp.x, pp.y, 12 - q, f.col, 0.5 * (1 - q / 6));
      }
      const sz = lerp(22, 24, k) + 3 * Math.sin(seg(u, f.lt + 0.8, f.lt + 1.2) * Math.PI);
      const r = P(c, 1, f.lbl(), pt.x, pt.y, f.col, sz, 'center');
      pillBoxes.push(k >= 1 ? r : null);
      spark(c, p2.x, p2.y, seg(u, f.lt + 0.75, f.lt + 1.2), f.col);
    });

    /* 能量光點：食物 → 標籤旁小火焰 */
    const eA = seg(u, 5.3, 5.8);
    FOOD.forEach((f, j) => {
      const w = W5.tw(c, f.lbl(), 24, false) + 28;
      const fx = f.x + w / 2 + 26, fy = LBL_Y + 16;
      const grow = ease(seg(u, 5.6 + j * 0.35, 6.8 + j * 0.35));
      if (eA > 0.02) {
        for (let i = 0; i < 6; i++) {
          const ph = frac(u * 0.55 + hash(j * 17 + i * 3.3));
          const p0 = { x: f.x + (hash(i * 7.7 + j) - 0.5) * 60, y: 250 };
          const p1 = { x: (p0.x + fx) / 2 + 30 * Math.sin(i + j), y: 210 };
          const pt = qb(p0, p1, { x: fx, y: fy + 4 }, ph);
          const aa = eA * Math.sin(ph * Math.PI);
          withA(c, aa, () => { W5.glow(c, pt.x, pt.y, 11, COL.yellow, 0.8); W5.ball(c, pt.x, pt.y, 3.2, '#fff6c8'); });
        }
      }
      if (grow > 0.02) {
        O4.flame(c, fx, fy + 6, 14 + 26 * grow, t, { seed: j * 2.1, a: Math.min(1, grow * 2) });
      }
    });
    /* 熱量字樣 */
    P(c, seg(u, 7.0, 7.4), L('都能提供人體熱量（能量）', 'All three supply energy (Calories)'), 480, 214, COL.yellow, 22, 'center');

    O4.stamp(c, L('✔ 三大營養素：醣類・蛋白質・脂質', '✔ 3 nutrients: carbs · proteins · lipids'), 480, 448, COL.green, seg(u, 8.0, 8.5), 1, 22, 600);
    O4.caption(c, fin(s, 1, 9.2, 0.5), L('白飯→醣類、雞蛋→蛋白質、油→脂質；三者都能提供熱量', 'Rice → carbs, egg → protein, oil → lipid; all three give energy'), COL.yellow);
  }

  /* ================================================================
     第 2 步：葡萄糖數原子（C₆H₁₂O₆）＋碳水化合物名稱由來
     ================================================================ */
  const GL = (function () {
    const R = 70, d2r = Math.PI / 180, A = [], B = [];
    const at = (el, x, y) => { A.push({ el, x, y }); return A.length - 1; };
    const pol = (p, deg, len) => ({ x: p.x + Math.cos(deg * d2r) * len, y: p.y + Math.sin(deg * d2r) * len });
    const ringDeg = [0, 60, 120, 180, 240];                       /* C1..C5 */
    const ringC = ringDeg.map(dg => at('C', Math.cos(dg * d2r) * R, Math.sin(dg * d2r) * R));
    const o5 = at('O', Math.cos(-60 * d2r) * R, Math.sin(-60 * d2r) * R);
    for (let i = 0; i < 5; i++) B.push([ringC[i], i < 4 ? ringC[i + 1] : o5]);
    B.push([o5, ringC[0]]);
    /* 取代基：[OH 方向, H 方向, OH 的 H 方向] */
    const sub = [[32, -32, 0], [92, 28, 42], [88, 152, 138], [148, 212, 180]];
    const C6 = (() => {
      sub.forEach((sd, i) => {
        const p = A[ringC[i]];
        const oP = pol(p, sd[0], 50), hP = pol(p, sd[1], 42);
        const oi = at('O', oP.x, oP.y), hi = at('H', hP.x, hP.y);
        const ohP = pol(oP, sd[2], 30), ohi = at('H', ohP.x, ohP.y);
        B.push([ringC[i], oi], [ringC[i], hi], [oi, ohi]);
      });
      const p5 = A[ringC[4]];
      const h5 = pol(p5, 278, 42), c6 = pol(p5, 208, 52);
      const h5i = at('H', h5.x, h5.y), c6i = at('C', c6.x, c6.y);
      B.push([ringC[4], h5i], [ringC[4], c6i]);
      const ha = pol(c6, 262, 40), hb = pol(c6, 150, 40), o6 = pol(c6, 206, 48), o6h = pol(o6, 250, 30);
      const hai = at('H', ha.x, ha.y), hbi = at('H', hb.x, hb.y), o6i = at('O', o6.x, o6.y), o6hi = at('H', o6h.x, o6h.y);
      B.push([c6i, hai], [c6i, hbi], [c6i, o6i], [o6i, o6hi]);
      return c6i;
    })();
    /* 數數順序：依元素分組，同元素沿畫面順時針 */
    const order = { C: [], H: [], O: [] };
    A.forEach((a, i) => order[a.el].push(i));
    Object.keys(order).forEach(k => order[k].sort((i, j) => Math.atan2(A[i].y + 20, A[i].x) - Math.atan2(A[j].y + 20, A[j].x)));
    return { A, B, order, C6 };
  })();
  const CNT = { C: { t0: 0.9, dt: 0.27 }, H: { t0: 2.5, dt: 0.165 }, O: { t0: 4.7, dt: 0.25 } };
  const cntTime = (el, k) => CNT[el].t0 + k * CNT[el].dt;
  const countOf = (el, u) => { let n = 0; GL.order[el].forEach((_, k) => { if (u >= cntTime(el, k)) n++; }); return n; };
  const ATOM_R = { C: 18, O: 16, H: 11 };

  function drawStep2(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 2, 0, 0.4), L('醣類（碳水化合物）：葡萄糖只有 C、H、O 三種元素', 'Carbohydrates: glucose has only C, H and O'), C_CARB);

    /* 左：葡萄糖模型 */
    const aL = fin(s, 2, 0.15, 0.45);
    O4.panel(c, 28, 92, 434, 378, { a: aL, col: C_CARB });
    P(c, aL, L('葡萄糖分子（示意）', 'Glucose molecule (model)'), 48, 116, C_CARB, 22, 'left', false, 380);

    const cx = 252, cy = 312, sc = 1.0 * lerp(0.6, 1, back(seg(u, 0.2, 0.8)));
    const rot = 0.07 * Math.sin(t * 0.8);
    const pos = i => {
      const a = GL.A[i];
      const vib = 1.2 * Math.sin(t * 5 + i * 1.7);
      const x = a.x * Math.cos(rot) - a.y * Math.sin(rot), y = a.x * Math.sin(rot) + a.y * Math.cos(rot);
      return { x: cx + x * sc + vib * 0.4, y: cy + y * sc + vib * 0.6 + 3 * Math.sin(t * 1.4) };
    };
    withA(c, aL * seg(u, 0.2, 0.6), () => {
      GL.B.forEach(([i, j]) => { const p = pos(i), q = pos(j); O4.bond(c, p.x, p.y, q.x, q.y, { lw: 4 }); });
      const drawOrder = GL.A.map((a, i) => i).sort((i, j) => (GL.A[i].el === 'H') - (GL.A[j].el === 'H'));
      drawOrder.forEach(i => {
        const a = GL.A[i], p = pos(i), el = a.el;
        const k = GL.order[el].indexOf(i), tc = cntTime(el, k);
        const counted = u >= tc;
        const inWin = u >= CNT[el].t0 - 0.3 && u < cntTime(el, GL.order[el].length - 1) + 0.4;
        const r = ATOM_R[el] * (1 + 0.28 * bump(u, tc, tc + 0.08, tc + 0.15, tc + 0.4));
        const ringCol = el === 'C' ? '#c9d8e4' : el === 'H' ? '#ffffff' : '#ffb3a8';
        if (counted) withA(c, 0.5 + 0.5 * (inWin ? 1 : 0.6), () => {
          c.strokeStyle = ringCol; c.lineWidth = 2.2;
          c.beginPath(); c.arc(p.x, p.y, r + 4, 0, TAU); c.stroke();
        });
        O4.atom(c, p.x, p.y, el, r, { glow: counted && u < tc + 0.5 ? COL.yellow : null, a: (!counted && inWin) ? 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 9 + i)) : 1 });
        ping(c, p.x, p.y, r, seg(u, tc, tc + 0.5), COL.yellow);
      });
    });

    /* 右：計數器 */
    const aR = fin(s, 2, 0.5, 0.45);
    O4.panel(c, 476, 92, 456, 378, { a: aR, col: COL.teal });
    P(c, aR, L('數一數原子', 'Count the atoms'), 704, 116, COL.teal, 22, 'center');
    const rows = [
      { el: 'C', y: 158, name: L('碳', 'Carbon'), n: 6 },
      { el: 'H', y: 204, name: L('氫', 'Hydrogen'), n: 12 },
      { el: 'O', y: 250, name: L('氧', 'Oxygen'), n: 6 }
    ];
    rows.forEach(r => {
      const ra = aR * seg(u, CNT[r.el].t0 - 0.5, CNT[r.el].t0 - 0.1);
      if (ra <= 0.02) return;
      const cnt = countOf(r.el, u);
      const lastT = cnt > 0 ? cntTime(r.el, cnt - 1) : -9;
      const pop = 1 + 0.3 * bump(u, lastT, lastT + 0.06, lastT + 0.12, lastT + 0.35);
      const done = cnt === r.n;
      chip(c, 516, r.y, r.el, ra, { s: 36 });
      T(c, ra, r.name, 548, r.y, COL.white, 22, 'left');
      withA(c, ra, () => {
        c.fillStyle = 'rgba(246,243,234,0.08)'; W5.rr(c, 672, r.y - 8, 128, 16, 6); c.fill();
        if (cnt > 0) {
          const E = O4.EL[r.el];
          c.fillStyle = mixHex(E.col, '#ffffff', 0.15); W5.rr(c, 672, r.y - 8, Math.max(10, 128 * cnt / r.n), 16, 6); c.fill();
        }
        if (done) W5.glow(c, 870, r.y, 50, COL.yellow, 0.18 + 0.1 * Math.sin(t * 4));
      });
      T(c, ra, cnt + ' / ' + r.n, 912, r.y, done ? COL.yellow : COL.white, 22 * pop, 'right', true);
    });

    /* 化學式 */
    const fA = seg(u, 6.1, 6.5);
    if (fA > 0.02) {
      const pop = 1 + 0.15 * Math.sin(seg(u, 6.1, 6.6) * Math.PI);
      c.save(); c.translate(704, 300); c.scale(pop, pop);
      O4.fxPill(c, fA * aR, 'C6H12O6', 0, 0, COL.yellow, 30);
      c.restore();
    }

    /* 碳水化合物：6 C ＋ 6 H₂O（示意） */
    const dA = aR * seg(u, 6.7, 7.0);
    if (dA > 0.02) withA(c, dA, () => {
      for (let i = 0; i < 6; i++) {
        const k = back(seg(u, 6.7 + i * 0.08, 7.0 + i * 0.08));
        if (k <= 0.01) continue;
        O4.atom(c, 506 + i * 26, 352 + 2 * Math.sin(t * 3 + i), 'C', 11 * k, { label: false });
      }
      T(c, seg(u, 7.1, 7.3), '＋', 676, 352, COL.white, 22, 'center');
      for (let i = 0; i < 6; i++) {
        const t0 = 7.2 + i * 0.12, k = ease(seg(u, t0, t0 + 0.45));
        if (k <= 0.01) continue;
        const wx = 712 + i * 37, wy = 352 + 2 * Math.sin(t * 2.6 + i * 1.3);
        if (k < 1) {
          /* 一顆 O 與兩顆 H 靠攏成水 */
          const spread = (1 - k) * 18;
          W5.ball(c, wx, wy - spread, 9, '#ff5d4d');
          [-0.91, 0.91].forEach((da, q) => {
            const an = Math.PI / 2 + da;
            W5.ball(c, wx + Math.cos(an) * 9.2 + (q ? spread : -spread), wy + Math.sin(an) * 9.2 + spread * 0.6, 5.6, '#f6f3ea');
          });
        } else {
          O4.water(c, wx, wy, 9, Math.PI / 2 + 0.25 * Math.sin(t * 2 + i), { glow: u < t0 + 0.8 ? '#4dd2ff' : null });
        }
      }
    });
    T(c, aR * seg(u, 7.9, 8.3), L('名稱由來：碳＋水（H：O＝2：1）', 'Name origin: carbon + water (H:O = 2:1)'), 704, 398, WATER_LBL, 22, 'center', false, 430);

    /* 元素色塊 */
    const eA = aR * seg(u, 8.3, 8.6);
    T(c, eA, L('組成元素', 'Elements'), 600, 444, COL.white, 22, 'right');
    chipRow(c, 640, 444, ['C', 'H', 'O'], eA, { gap: 52, stagger: 0.15, u, t0: 8.3 });

    O4.caption(c, fin(s, 2, 9.3, 0.5), L('醣類＝碳水化合物，只由 C、H、O 三種元素組成', 'Carbohydrates are made of only three elements: C, H, O'), C_CARB);
  }

  /* ================================================================
     第 3 步：胺基酸（–NH₂、–COOH、R）→ 串成蛋白質；元素多了 N
     ================================================================ */
  const AAX = {
    ca: { x: 224, y: 226 }, ha: { x: 224, y: 176 }, n: { x: 146, y: 226 }, hn1: { x: 112, y: 198 }, hn2: { x: 112, y: 254 },
    cc: { x: 302, y: 226 }, o1: { x: 334, y: 190 }, o2: { x: 338, y: 262 }, ho: { x: 372, y: 276 }, r: { x: 224, y: 286 }
  };
  const NB = 14;
  const beadTa = i => 3.7 + i * 0.27;
  const chainP = (i, u, t) => {
    const amp = lerp(18, 30, ease(seg(u, 7.6, 8.6)));
    return { x: 486 + i * 31, y: 226 + amp * Math.sin(i * 0.75 + t * 1.3) };
  };

  function drawStep3(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 3, 0, 0.4), L('蛋白質：由胺基酸串成，比醣類多了「氮 N」', 'Proteins: chains of amino acids, with extra nitrogen (N)'), C_PROT);

    /* 左：胺基酸結構 */
    const aL = fin(s, 3, 0.15, 0.45);
    O4.panel(c, 28, 92, 412, 270, { a: aL, col: C_PROT });
    P(c, aL, L('胺基酸（蛋白質的單體）', 'Amino acid (monomer)'), 44, 112, C_PROT, 22, 'left', false, 300);

    const bob = 2 * Math.sin(t * 1.5);
    const ap = k => ({ x: AAX[k].x + 1.2 * Math.sin(t * 5 + AAX[k].x * 0.05), y: AAX[k].y + bob + 1.2 * Math.cos(t * 4.3 + AAX[k].y * 0.05) });
    const nFlash = bump(u, 1.8, 2.0, 2.6, 3.2) + 0.35 * seg(u, 3.2, 3.6) * (0.5 + 0.5 * Math.sin(t * 4));
    const emit = (() => { let e = 0; for (let i = 0; i < NB; i++) e = Math.max(e, bump(u, beadTa(i) - 0.62, beadTa(i) - 0.56, beadTa(i) - 0.5, beadTa(i) - 0.35)); return e; })();
    withA(c, aL * seg(u, 0.3, 0.8), () => {
      if (emit > 0.02) W5.glow(c, ap('ca').x, ap('ca').y, 70, C_PROT, 0.3 * emit);
      /* 群組框 */
      const grp = (k, x, y, rx, ry, col) => withA(c, k, () => {
        c.save(); c.setLineDash([6, 5]); c.lineDashOffset = -t * 12;
        c.strokeStyle = col; c.lineWidth = 2.4; c.beginPath(); c.ellipse(x, y + bob, rx, ry, 0, 0, TAU); c.stroke();
        c.restore();
      });
      grp(seg(u, 1.8, 2.2), 132, 226, 46, 50, N_BLUE);
      grp(seg(u, 2.4, 2.8), 340, 230, 52, 64, '#ff8c7a');
      grp(seg(u, 3.0, 3.4), 224, 286, 30, 30, C_PROT);
      const bd = (a, b, o) => { const p = ap(a), q = ap(b); O4.bond(c, p.x, p.y, q.x, q.y, Object.assign({ lw: 4 }, o || {})); };
      bd('ca', 'ha'); bd('ca', 'n'); bd('n', 'hn1'); bd('n', 'hn2'); bd('ca', 'cc'); bd('cc', 'o1', { order: 2, gap: 6 }); bd('cc', 'o2'); bd('o2', 'ho'); bd('ca', 'r');
      /* 側鏈 R（不同胺基酸 R 不同：顏色輪替） */
      const rp = ap('r');
      const rCol = AA[Math.floor(frac(u / 2.4) * 4) % 4];
      W5.glow(c, rp.x, rp.y, 34, rCol, 0.3);
      W5.ball(c, rp.x, rp.y, 20, rCol);
      c.strokeStyle = O4.INK; c.lineWidth = 2; c.beginPath(); c.arc(rp.x, rp.y, 20, 0, TAU); c.stroke();
      T(c, 1, 'R', rp.x, rp.y + 1, O4.INK, 22, 'center', true);
      ['ha', 'hn1', 'hn2', 'ho'].forEach(k => { const p = ap(k); O4.atom(c, p.x, p.y, 'H', 12); });
      ['o1', 'o2'].forEach(k => { const p = ap(k); O4.atom(c, p.x, p.y, 'O', 16); });
      ['ca', 'cc'].forEach(k => { const p = ap(k); O4.atom(c, p.x, p.y, 'C', 18); });
      const np = ap('n');
      if (nFlash > 0.02) { W5.glow(c, np.x, np.y, 60, N_BLUE, 0.7 * Math.min(1, nFlash)); ping(c, np.x, np.y, 19, frac(u * 1.2), '#cfe0ff'); }
      O4.atom(c, np.x, np.y, 'N', 19 * (1 + 0.2 * bump(u, 1.8, 1.95, 2.1, 2.4)));
    });

    /* 右：串成長鏈 */
    const aR = fin(s, 3, 3.3, 0.45);
    O4.panel(c, 452, 92, 480, 270, { a: aR, col: COL.teal });
    P(c, aR, L('胺基酸串成長鏈 ➔ 蛋白質', 'Amino acids link ➔ protein'), 692, 116, COL.teal, 22, 'center', false, 440);
    let nL = 0; for (let i = 0; i < NB; i++) if (u >= beadTa(i)) nL++;
    withA(c, aR, () => {
      if (nL >= 2) {
        const pts = [];
        for (let q = 0; q <= (nL - 1) * 4; q++) {
          const f = q / 4, i0 = Math.floor(f), k = f - i0;
          const A = chainP(i0, u, t), B = chainP(Math.min(nL - 1, i0 + 1), u, t);
          pts.push({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k) });
        }
        O4.polymerChain(c, pts, WOOL, 3.5);
      }
      for (let i = 0; i < nL; i++) {
        const p = chainP(i, u, t), ta = beadTa(i);
        const land = seg(u, ta, ta + 0.3);
        const r = 12 * (1 + 0.22 * Math.sin(land * Math.PI) * (1 - land));
        O4.aminoBead(c, p.x, p.y, r, AA[i % 4], { glow: land > 0 && land < 1 });
        /* 每顆胺基酸上的 N（藍點）：接上時閃、之後藍光沿鏈掃過 */
        const sweep = u > 7.8 ? Math.max(0, 1 - Math.abs(frac((u - 7.8) * 0.55) * (NB + 4) - 2 - i) / 1.6) : 0;
        const nf = Math.max(bump(u, ta, ta + 0.05, ta + 0.2, ta + 0.5), sweep);
        const nx = p.x - 7, ny = p.y - 8;
        if (nf > 0.02) W5.glow(c, nx, ny, 18, N_BLUE, 0.9 * nf);
        W5.ball(c, nx, ny, 4.6, N_BLUE);
        c.strokeStyle = '#14224f'; c.lineWidth = 1.2; c.beginPath(); c.arc(nx, ny, 4.6, 0, TAU); c.stroke();
        if (i > 0) spark(c, (p.x + chainP(i - 1, u, t).x) / 2, (p.y + chainP(i - 1, u, t).y) / 2, seg(u, ta - 0.02, ta + 0.35), AA[i % 4]);
      }
      /* 釋出的水分子 */
      for (let i = 1; i < NB; i++) {
        const k = seg(u, beadTa(i), beadTa(i) + 1.1);
        if (k <= 0 || k >= 1) continue;
        const A = chainP(i - 1, u, t), B = chainP(i, u, t);
        const a = Math.min(1, k * 7) * (1 - ease(seg(k, 0.55, 1)));
        const wx = (A.x + B.x) / 2 + 10 * k, wy = Math.min(A.y, B.y) - 16 - 38 * ease(k);
        O4.water(c, wx, wy, 7.5, -Math.PI / 2 + 0.7 * Math.sin(k * 7), { a, glow: k < 0.3 ? '#4dd2ff' : null });
        if (i === 1) T(c, a, 'H₂O', wx + 22, wy - 4, WATER_LBL, 22, 'left');
      }
    });
    /* 飛行中的胺基酸（從左邊結構縮成一顆珠飛出） */
    for (let i = 0; i < NB; i++) {
      const ta = beadTa(i), tf = ta - 0.5;
      if (u < tf || u >= ta) continue;
      const k = ease(seg(u, tf, ta));
      const p0 = ap('ca'), q = chainP(i, u, t);
      const pt = qb(p0, { x: 380, y: 60 }, q, k);
      O4.aminoBead(c, pt.x, pt.y, lerp(18, 12, k), AA[i % 4], { glow: true });
      W5.ball(c, pt.x - 7, pt.y - 8, 4.6, N_BLUE);
    }
    /* 結構標籤畫在飛行珠之上，避免被遮 */
    T(c, aL * seg(u, 1.9, 2.3), L('胺基 –NH₂', 'Amino –NH₂'), 118, 298, '#9db9ff', 22, 'center');
    T(c, aL * seg(u, 2.5, 2.9), L('羧基 –COOH', 'Carboxyl –COOH'), 336, 146, '#ff8c7a', 22, 'center');
    T(c, aL * seg(u, 3.1, 3.5), L('側鏈 R', 'Side chain R'), 224, 336, C_PROT, 22, 'center');
    T(c, aR * seg(u, 6.4, 6.8), L('由 20 種胺基酸組合而成', 'Built from 20 kinds of amino acids'), 692, 300, COL.white, 22, 'center', false, 456);
    T(c, aR * seg(u, 6.9, 7.3), L('人體約有 10 萬種蛋白質（如酵素）', '~100,000 body proteins, e.g. enzymes'), 692, 334, COL.dim, 22, 'center', false, 456);

    /* 下：元素比較 */
    const bA = fin(s, 3, 7.4, 0.4);
    O4.panel(c, 28, 376, 904, 96, { a: bA, col: 'rgba(246,243,234,0.3)' });
    const hiN = seg(u, 8.2, 8.5) * (0.6 + 0.4 * Math.sin(t * 5));
    T(c, bA, L('醣類', 'Carbs'), 176, 401, C_CARB, 22, 'right');
    chipRow(c, 210, 401, ['C', 'H', 'O'], bA, { gap: 48, stagger: 0.1, u, t0: 7.5 });
    const b2 = seg(u, 7.8, 8.1);
    T(c, b2, L('蛋白質', 'Proteins'), 176, 448, C_PROT, 22, 'right');
    chipRow(c, 210, 448, ['C', 'H', 'O', 'N'], b2, { gap: 48, stagger: 0.1, u, t0: 7.8, hiN });
    if (hiN > 0.02) withA(c, seg(u, 8.2, 8.5), () => W5.arrow(c, 384, 446, 418 + 6 * Math.sin(t * 6), 432, N_BLUE, 4, 13));
    O4.stamp(c, L('多了 N（氮）！', 'Extra N (nitrogen)!'), 540, 424, '#9db9ff', seg(u, 8.3, 8.8), 1, 22, 260);
    T(c, seg(u, 8.6, 9.0), L('（另含 S 等元素）', '(also S and more)'), 800, 424, COL.dim, 22, 'center');

    O4.caption(c, fin(s, 3, 9.3, 0.5), L('必考：蛋白質比醣類多含「氮 N」——胺基 –NH₂ 裡就有 N', 'Exam point: proteins contain N (in –NH₂); carbohydrates do not'), C_PROT);
  }

  /* ================================================================
     第 4 步：三酸甘油酯（甘油＋3 脂肪酸）→ 功能卡 → 元素比較表
     ================================================================ */
  const TG_Y = [156, 228, 300], GX = 118, NC = 14;
  const chainTa = j => 1.4 + j * 0.7;

  function fatty(c, j, u, t, a) {
    const y0 = TG_Y[j], k = ease(seg(u, chainTa(j), chainTa(j) + 0.7));
    const dx = 440 * (1 - k);
    const pts = [];
    for (let q = 0; q <= NC; q++) {
      const x = 208 + q * 25 + dx;
      const amp = 15 * Math.pow(q / NC, 1.3);
      const y = y0 + (q % 2 ? -8 : 8) * (q ? 1 : 0) + amp * Math.sin(q * 0.55 - t * 2.6 + j * 1.1);
      pts.push({ x, y });
    }
    withA(c, a * k, () => {
      c.save();
      c.beginPath(); c.rect(150, 92, 454, 270); c.clip();
      /* 連到酯基 O 的鍵 */
      O4.bond(c, GX + 50 + dx * 0, y0, pts[0].x, pts[0].y, { lw: 3.5, a: k > 0.95 ? 1 : 0 });
      for (let q = 1; q <= NC; q++) O4.bond(c, pts[q - 1].x, pts[q - 1].y, pts[q].x, pts[q].y, { lw: 3.5, col: '#e9dcc2' });
      /* 羰基 C=O */
      O4.bond(c, pts[0].x, pts[0].y, pts[0].x + 14, pts[0].y + 30, { order: 2, lw: 3, gap: 5 });
      O4.atom(c, pts[0].x + 14, pts[0].y + 30, 'O', 11, { label: false });
      for (let q = 0; q <= NC; q++) O4.atom(c, pts[q].x, pts[q].y, 'C', q === 0 ? 12 : 8, { label: false });
      c.restore();
    });
    return pts;
  }

  function iconFlame(c, x, y, t) {
    W5.glow(c, x, y - 18, 40, '#ffa640', 0.3);
    O4.flame(c, x, y + 8, 50, t, { seed: 1.7 });
  }
  function iconWarm(c, x, y, t) {
    /* 雪花飄落 */
    c.save();
    c.strokeStyle = 'rgba(220,240,255,0.85)'; c.lineWidth = 1.6; c.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const sx = x - 32 + hash(i * 4.1) * 64 + 4 * Math.sin(t * 1.5 + i);
      const sy = y - 34 + frac(t * 0.3 + hash(i * 2.3)) * 68;
      for (let q = 0; q < 3; q++) { const an = q * Math.PI / 3 + t; c.beginPath(); c.moveTo(sx - Math.cos(an) * 4, sy - Math.sin(an) * 4); c.lineTo(sx + Math.cos(an) * 4, sy + Math.sin(an) * 4); c.stroke(); }
    }
    c.restore();
    /* 溫度計（外圍包一層黃色脂肪層） */
    c.save();
    c.strokeStyle = 'rgba(255,210,122,0.75)'; c.lineWidth = 7;
    W5.rr(c, x - 15, y - 36, 30, 74, 15); c.stroke();
    c.fillStyle = '#e8f1ee'; W5.rr(c, x - 7, y - 30, 14, 52, 7); c.fill();
    c.beginPath(); c.arc(x, y + 24, 11, 0, TAU); c.fill();
    const lv = 6 + 2.5 * Math.sin(t * 2);
    c.fillStyle = '#ff4d4d'; c.fillRect(x - 3.5, y - lv, 7, lv + 24);
    c.beginPath(); c.arc(x, y + 24, 8, 0, TAU); c.fill();
    c.restore();
  }
  function iconOrgan(c, x, y, t) {
    /* 外圍脂肪泡泡層 */
    for (let i = 0; i < 12; i++) {
      const an = i / 12 * TAU + 0.2;
      const pr = 1 - 0.12 * Math.max(0, Math.cos(an - t * 2.2)) * (0.5 + 0.5 * Math.sin(t * 4.4));
      W5.ball(c, x + Math.cos(an) * 30 * pr, y + Math.sin(an) * 28 * pr, 7.5, GLY);
    }
    /* 內臟（腎形） */
    const g = c.createRadialGradient(x - 6, y - 6, 2, x, y, 22);
    g.addColorStop(0, '#ffb3a8'); g.addColorStop(1, '#b8443a');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x + 6, y - 6);
    c.bezierCurveTo(x + 20, y - 26, x - 24, y - 26, x - 18, y);
    c.bezierCurveTo(x - 14, y + 22, x + 22, y + 20, x + 6, y + 6);
    c.quadraticCurveTo(x + 2, y, x + 6, y - 6);
    c.fill();
  }

  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 4, 0, 0.4), L('脂質：三酸甘油酯＝1 個甘油＋3 條脂肪酸', 'Lipids: triglyceride = 1 glycerol + 3 fatty acids'), C_LIP);

    const aL = fin(s, 4, 0.15, 0.45);
    O4.panel(c, 28, 92, 576, 270, { a: aL, col: C_LIP });
    P(c, aL, L('三酸甘油酯（示意）', 'Triglyceride (model)'), 44, 112, C_LIP, 22, 'left', false, 300);

    for (let j = 0; j < 3; j++) fatty(c, j, u, t, aL);
    /* 甘油骨架 */
    const gA = aL * seg(u, 0.4, 0.9);
    withA(c, gA, () => {
      W5.glow(c, GX, 228, 110, GLY, 0.12 + 0.05 * Math.sin(t * 2));
      c.fillStyle = 'rgba(255,210,122,0.22)'; W5.rr(c, GX - 26, 130, 52, 196, 18); c.fill();
      c.strokeStyle = GLY; c.lineWidth = 2.2; c.stroke();
      for (let j = 0; j < 2; j++) O4.bond(c, GX, TG_Y[j], GX, TG_Y[j + 1], { lw: 4 });
      TG_Y.forEach((y, j) => {
        const on = u >= chainTa(j) + 0.7;
        O4.bond(c, GX, y, GX + 50, y, { lw: 4 });
        O4.atom(c, GX + 50, y, 'O', 14, { glow: on && u < chainTa(j) + 1.3 ? COL.yellow : null });
        O4.atom(c, GX, y, 'C', 17);
      });
    });
    T(c, gA, L('甘油', 'Glycerol'), GX, 344, GLY, 22, 'center');
    for (let j = 0; j < 3; j++) {
      spark(c, GX + 74, TG_Y[j], seg(u, chainTa(j) + 0.65, chainTa(j) + 1.1), COL.yellow);
    }
    T(c, aL * seg(u, 3.4, 3.8), L('脂肪酸長鏈 ×3（尾巴會擺動）', '3 fatty-acid tails (they wiggle)'), 400, 344, COL.white, 22, 'center', false, 380);

    /* 功能卡 */
    const cards = [
      { y: 92, col: COL.yellow, icon: iconFlame, t1: () => L('提供熱量', 'Supplies energy'), t2: () => L('身體儲存能量', 'Stored fuel') },
      { y: 182, col: COL.teal, icon: iconWarm, t1: () => L('保暖', 'Keeps us warm'), t2: () => L('皮下脂肪隔熱', 'Insulating layer') },
      { y: 272, col: COL.green, icon: iconOrgan, t1: () => L('保護內臟', 'Protects organs'), t2: () => L('像緩衝墊', 'Like a cushion') }
    ];
    cards.forEach((cd, k) => {
      const t0 = 4.0 + k * 0.8, ca = seg(u, t0, t0 + 0.4);
      if (ca <= 0.02) return;
      const pop = back(ca), cy = cd.y + 41;
      c.save(); c.translate(776, cy); c.scale(pop, pop); c.translate(-776, -cy);
      const flash = bump(u, t0, t0 + 0.2, t0 + 0.4, t0 + 0.9);
      O4.panel(c, 620, cd.y, 312, 82, { a: ca, col: cd.col, lw: 2.2 + 2 * flash });
      withA(c, ca, () => cd.icon(c, 668, cy, t));
      T(c, ca, cd.t1(), 716, cy - 15, cd.col, 22, 'left', false, 204);
      T(c, ca, cd.t2(), 716, cy + 17, COL.dim, 22, 'left', false, 204);
      c.restore();
    });

    /* 元素比較表 */
    const tA = fin(s, 4, 6.8, 0.4);
    O4.panel(c, 28, 380, 904, 88, { a: tA, col: 'rgba(246,243,234,0.32)' });
    withA(c, tA, () => {
      c.strokeStyle = 'rgba(246,243,234,0.2)'; c.lineWidth = 1.5;
      [330, 630].forEach(x => { c.beginPath(); c.moveTo(x, 392); c.lineTo(x, 456); c.stroke(); });
    });
    const groups = [
      { cx: 179, name: L('醣類', 'Carbs'), col: C_CARB, els: ['C', 'H', 'O'], t0: 7.0 },
      { cx: 480, name: L('蛋白質', 'Proteins'), col: C_PROT, els: ['C', 'H', 'O', 'N'], t0: 7.4 },
      { cx: 781, name: L('脂質', 'Lipids'), col: C_LIP, els: ['C', 'H', 'O'], t0: 7.8 }
    ];
    const hiN = seg(u, 8.4, 8.7) * (0.6 + 0.4 * Math.sin(t * 5));
    groups.forEach(g => {
      const ga = tA * seg(u, g.t0, g.t0 + 0.3);
      if (ga <= 0.02) return;
      const nw = W5.tw(c, g.name, 22, false), gap = 44;
      const total = nw + 16 + (g.els.length - 1) * gap + 38;
      const x0 = g.cx - total / 2;
      T(c, ga, g.name, x0, 424, g.col, 22, 'left');
      chipRow(c, x0 + nw + 16 + 19, 424, g.els, ga, { gap, stagger: 0.08, u, t0: g.t0, hiN: g.els.length === 4 ? hiN : 0 });
    });

    O4.caption(c, fin(s, 4, 9.3, 0.5), L('醣類、脂質只含 C、H、O；蛋白質多了 N——三者都能提供熱量', 'Carbs and lipids: only C, H, O; proteins add N — all three give energy'), C_LIP);
  }

  W5.register('nutri', {
    canvas: 'cvs-nutri',
    steps: [11, 11, 11, 11],
    draw(c, s) {
      O4.backdrop(c);
      if (s.n === 1) drawStep1(c, s);
      else if (s.n === 2) drawStep2(c, s);
      else if (s.n === 3) drawStep3(c, s);
      else drawStep4(c, s);
    }
  });
})();
