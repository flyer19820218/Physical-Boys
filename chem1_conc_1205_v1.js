/* ==================================================================
   chem1_conc_1205_v1.js ｜ 濃度與壓力：越擁擠，碰撞越多（cvs-conc，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。本檔不改共用庫，器材畫法寫在檔內。
   畫風與同課 chem1_measure／speed／effective／lowhigh／nature／surface／temp／dist 一致：深色黑板底、說明卡、讀數牌、蓋章結論。
   活塞筒造型與配色與本課動手做「濃度與壓力」（chem1_lab_pr）一致：灰色活塞與推桿 #9aa6a8、氣體分子 #ff6b61、
   筒內深色、玻璃外框淡藍白、碰撞＝黃色擴散圈。
   版面（第 1～3 步固定，不跳位）：
     左（x 16～690）＝實驗桌上一支橫放的玻璃氣體活塞筒：左端封口接壓力計（錶盤指針隨壓力轉）、筒頂有附活栓的進氣管、
       筒上有刻度、右端有指撐板；活塞＝橡膠封圈＋金屬活塞頭，推桿伸出筒外接推板。筒下兩個 V 形托架、桌前有體積標尺（V／½V）。
     右（x 694～944）＝讀數卡：分子數 N、體積 V、濃度 N／V、壓力（數值＋量條）；「碰撞次數」計數器（本步累計，撞一次閃一下）；
       「平均每秒碰撞」三根長條（4 顆·V／8 顆·V／8 顆·½V），每步結尾長出該步的長條，前一步的保留著做比較。
   四步（steps [10,10,10,10]）：
     1 分子少：碰撞少 — 筒裡只有 4 顆分子亂跑；分子互撞時出現黃色擴散圈，計數器跟著跳（本步約 7 次）；
       結尾長出第一根長條（約 0.8 次／秒），蓋章「分子少，碰撞少」。
     2 加分子：濃度變大 — 左上方接上一個裝 4 顆分子的集氣袋，活栓轉開，分子一顆顆經管子從上方進氣口進入筒內（袋子漸漸變扁），
       活栓關上；N 4→8、濃度 ×1→×2，壓力計指針也跟著升到 ×2；碰撞明顯變多；第二根長條（約 3.9 次／秒），蓋章「濃度變大，碰撞變多」。
     3 推活塞：壓力變大 — 推板旁出現黃色推力箭頭，活塞把體積壓成一半（原位置留虛線、標尺 V→½V）；N 不變、濃度 ×2→×4，
       壓力條與壓力計指針升到 ×4（數值跳動、閃光）；碰撞更頻繁；第三根長條（約 9.3 次／秒），蓋章「壓力變大，碰撞更頻繁」。
     4 空氣 vs 純氧 — 左邊水槽裡用排水集氣法收集氧氣（導管冒泡、倒立瓶內水面下降）；中間兩個蓋著玻璃片的集氣瓶：
       空氣（24 顆中 5 顆 O₂ 紅、其餘 N₂ 等灰色）與純氧（全是 O₂ 紅）；兩支帶火星的線香由上方降下，玻璃片推開、伸進瓶中：
       空氣中火星只是微紅、慢慢燃燒冒煙；純氧中火星先變亮，接著冒出火焰、火花四射、線香很快變短（劇烈燃燒）。
       右卡：O₂ 所占比例（約 21%／100%）與「O₂ 撞上火星」次數（畫面中真的數出來），蓋章「O₂ 越濃，燒得越旺」。
   「碰撞」＝第 1～3 步：載入時用固定種子做一次二維彈性碰撞模擬（每步 10 秒、每秒 60 格，第 2、3 步接續前一步的最後狀態），
     draw 只查表；計數器顯示的是模擬裡真的發生的碰撞。第 4 步：O₂ 分子進入火星周圍小圓的次數（取樣數出，純函式）。
   【示意／簡化（黃區）】
     ① 分子畫成圓球（第 4 步畫成雙原子啞鈴）、二維剖面；分子數 4／8、筒的大小、分子速率（約 115～155 px/s）都是示意，
       分子大小與間距遠大於真實比例。
     ② 第 1～3 步的碰撞是預先算好的二維模擬：活塞推進時分子撞到活塞只反彈、不加速（當作等溫壓縮）；
       「平均每秒碰撞」0.8／3.9／9.3 是同一模型跑 300 秒的平均，不是實測。同種分子互撞的次數約與 N² 成正比，
       所以 4→8 顆時碰撞增加不只 2 倍；同樣 8 顆、體積減半時約 ×2.4（分子本身佔體積的效應），這兩點畫面不另外說明。
     ③ 濃度（相對）與壓力都以 N／V 計算（×1、×2、×4）；壓力計的刻度與指針角度只是示意，沒有單位。
     ④ 第 2 步「集氣袋經活栓把分子一顆顆送進去」是示意流程；袋子變扁、活栓開關由器材自己動（不畫手）。
     ⑤ 空氣中 O₂ 畫 24 顆中的 5 顆（≈21%），其餘都畫成灰色 N₂（略去氬、二氧化碳等）；燃燒時 O₂ 的消耗與生成物不畫。
     ⑥ 第 4 步水槽收集氧氣只當背景（氧氣來源在畫面外）；兩瓶的玻璃片推開一半讓線香伸入；線香由上方降下（不畫手）。
       空氣中「慢慢燃燒、冒煙」、純氧中「火星變亮→起火→火花四射、很快變短」是定性示意，燃燒速度與火焰大小不是實測。
     ⑦ 「O₂ 撞上火星」＝O₂ 分子進入火星周圍小圓的次數，只用來比較兩瓶，不是實際的分子碰撞數。
     ⑧ draw 為時間純函式（只看 s.n／s.u／s.t／s.k；隨機性一律 W5.hash 或固定種子的預算表）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const DIM = '#cfdad5', MOL = '#ff6b61', STEEL = '#9aa6a8', STEEL_D = '#6f7c80', RUB = '#3d4a50';
  const GLASS = 'rgba(220,240,255,0.85)', GLASS_F = 'rgba(185,228,242,0.08)';
  const C_O2 = '#ff5d4d', C_N2 = '#a9b4b8';
  const bump = k => (k <= 0 || k >= 1) ? 0 : Math.sin(Math.PI * k);

  /* ══════════════ 幾何（第 1～3 步） ══════════════ */
  const X0 = 110, W0 = 330, Y0 = 142, H0 = 184, CY = Y0 + H0 / 2, R = 11;
  const XL = X0 - 10, XE = X0 + W0 + 38;                 /* 玻璃筒左端（封口）、右端（開口） */
  const INX = 170;                                       /* 進氣管 x */
  const ROD = 200, BENCH = 372, DIMY = 400;
  const GX = 50, GY = 296, GR = 28;                      /* 壓力計 */
  const CX = 694, CW = 250, CY0 = 84, CH = 396;          /* 右卡 */
  const INJ = [2.0, 2.6, 3.2, 3.8], TRV = 0.9;           /* 第 2 步：第 k 顆進入筒內的時刻、在管中走的時間 */
  const AVG = [0.8, 3.9, 9.3];                            /* 同模型 300 秒平均（每秒碰撞） */
  const wallOf = (n, u) => n === 3 ? 1 - 0.5 * ease(seg(u, 1.5, 3.5)) : 1;

  function clipTop(c) { c.beginPath(); c.rect(0, 32, 960, 508); c.clip(); }

  /* ══════════════ 預先模擬（固定種子；載入時算一次，draw 只查表） ══════════════ */
  function mulberry(seed) {
    let s = seed >>> 0;
    return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function simulate(ps, n, inj, rnd) {
    const N = ps.length, dt = 1 / 240, nF = 601, fr = new Float32Array(nF * N * 2), ev = [];
    let t = 0;
    const rec = f => { for (let i = 0; i < N; i++) { const p = ps[i]; fr[(f * N + i) * 2] = p.on ? p.x : NaN; fr[(f * N + i) * 2 + 1] = p.y; } };
    rec(0);
    for (let f = 1; f < nF; f++) {
      for (let sb = 0; sb < 4; sb++) {
        t += dt; const wx = X0 + W0 * wallOf(n, t);
        for (const q of inj) if (!ps[q.i].on && t >= q.t) {
          const p = ps[q.i], a = (rnd() - 0.5) * 1.2, sp = 115 + rnd() * 40;
          p.on = true; p.x = INX; p.y = Y0 + R + 1; p.vx = Math.sin(a) * sp; p.vy = Math.cos(a) * sp;
        }
        for (const p of ps) {
          if (!p.on) continue;
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.x < X0 + R) { p.x = X0 + R; p.vx = Math.abs(p.vx); }
          if (p.x > wx - R) { p.x = wx - R; p.vx = -Math.abs(p.vx); }
          if (p.y < Y0 + R) { p.y = Y0 + R; p.vy = Math.abs(p.vy); }
          if (p.y > Y0 + H0 - R) { p.y = Y0 + H0 - R; p.vy = -Math.abs(p.vy); }
        }
        for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
          const a = ps[i], b = ps[j]; if (!a.on || !b.on) continue;
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
          if (d >= 2 * R || d === 0) continue;
          const nx = dx / d, ny = dy / d, rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (rv <= 0) continue;
          a.vx -= rv * nx; a.vy -= rv * ny; b.vx += rv * nx; b.vy += rv * ny;
          ev.push({ t, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
        }
      }
      rec(f);
    }
    return { fr, ev, N };
  }
  const SIM = (function () {
    const rnd = mulberry(4), ps = [];
    while (ps.length < 4) {
      const x = X0 + R + 2 + rnd() * (W0 - 2 * R - 4), y = Y0 + R + 2 + rnd() * (H0 - 2 * R - 4);
      if (ps.some(p => Math.hypot(p.x - x, p.y - y) < 2 * R + 4)) continue;
      const a = rnd() * TAU, s = 115 + rnd() * 40;
      ps.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, on: true });
    }
    const s1 = simulate(ps, 1, [], rnd);
    const ps2 = ps.concat([0, 1, 2, 3].map(() => ({ x: 0, y: 0, vx: 0, vy: 0, on: false })));
    const s2 = simulate(ps2, 2, INJ.map((t, k) => ({ t, i: 4 + k })), rnd);
    const s3 = simulate(ps2, 3, [], rnd);
    return [null, s1, s2, s3];
  })();
  function molAt(sm, i, u) {
    const f = clamp01(u / 10) * 600, i0 = Math.min(599, Math.floor(f)), fr = f - i0, N = sm.N;
    const ax = sm.fr[(i0 * N + i) * 2], ay = sm.fr[(i0 * N + i) * 2 + 1];
    if (Number.isNaN(ax)) return null;
    const bx = sm.fr[((i0 + 1) * N + i) * 2], by = sm.fr[((i0 + 1) * N + i) * 2 + 1];
    if (Number.isNaN(bx)) return { x: ax, y: ay };
    return { x: lerp(ax, bx, fr), y: lerp(ay, by, fr) };
  }
  const hitsUntil = (sm, u) => { let n = 0, last = -9; for (const e of sm.ev) { if (e.t <= u) { n++; last = e.t; } else break; } return { n, last }; };

  /* ══════════════ 器材：活塞筒 ══════════════ */
  function gauge(c, a, p, t) {
    C3.withA(c, a, () => {
      /* 接管：噴嘴 → 黃銅接頭 → 往下接到錶 */
      c.fillStyle = '#b08a3e'; W5.rr(c, 70, CY - 8, 16, 16, 3); c.fill();
      c.strokeStyle = '#5c4718'; c.lineWidth = 1.4; c.stroke();
      c.fillStyle = '#8f9da2'; c.fillRect(GX - 5, CY - 5, 22, 10); c.fillRect(GX - 5, CY - 5, 10, GY - GR - CY + 6);
      c.strokeStyle = 'rgba(11,26,21,0.6)'; c.lineWidth = 1.2; c.strokeRect(GX - 5, CY - 5, 22, 10);
      /* 錶殼 */
      const g = c.createRadialGradient(GX - 8, GY - 8, 4, GX, GY, GR + 6);
      g.addColorStop(0, '#d7dee0'); g.addColorStop(1, '#6f7c80');
      c.fillStyle = g; c.beginPath(); c.arc(GX, GY, GR + 5, 0, TAU); c.fill();
      c.fillStyle = '#f2f0e6'; c.beginPath(); c.arc(GX, GY, GR, 0, TAU); c.fill();
      /* 色帶：綠→黃→紅 */
      const a0 = Math.PI * 0.75, span = Math.PI * 1.5;
      [['#33cc99', 0, 0.45], ['#ffe066', 0.45, 0.75], ['#ff6a3d', 0.75, 1]].forEach(([col, f0, f1]) => {
        c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.arc(GX, GY, GR - 5, a0 + span * f0, a0 + span * f1); c.stroke();
      });
      c.strokeStyle = '#2a3a35'; c.lineWidth = 1.5;
      for (let i = 0; i <= 10; i++) {
        const an = a0 + span * i / 10, r0 = GR - (i % 5 === 0 ? 12 : 9);
        c.beginPath(); c.moveTo(GX + Math.cos(an) * r0, GY + Math.sin(an) * r0); c.lineTo(GX + Math.cos(an) * (GR - 2), GY + Math.sin(an) * (GR - 2)); c.stroke();
      }
      const an = a0 + span * clamp01(p / 5) + 0.015 * Math.sin(t * 23) + 0.01 * Math.sin(t * 37);
      c.strokeStyle = '#c62828'; c.lineWidth = 2.6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(GX - Math.cos(an) * 6, GY - Math.sin(an) * 6); c.lineTo(GX + Math.cos(an) * (GR - 6), GY + Math.sin(an) * (GR - 6)); c.stroke();
      c.fillStyle = '#2a3a35'; c.beginPath(); c.arc(GX, GY, 3.5, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(GX - 9, GY - 12, 10, 5, -0.6, 0, TAU); c.fill();
    });
    T(c, a, L('壓力計', 'Gauge'), GX, GY + GR + 22, DIM, 22, 'center', false, 92);
  }
  function stands(c, a) {
    C3.withA(c, a, () => {
      /* 桌面（只畫左半） */
      const tg = c.createLinearGradient(0, BENCH, 0, BENCH + 14);
      tg.addColorStop(0, '#36564b'); tg.addColorStop(1, '#243c34');
      c.fillStyle = tg; c.fillRect(8, BENCH, 676, 14);
      c.fillStyle = 'rgba(246,243,234,0.22)'; c.fillRect(8, BENCH, 676, 2);
      c.fillStyle = 'rgba(11,26,21,0.5)'; c.fillRect(8, BENCH + 14, 676, 4);
      for (const x of [178, 398]) {
        c.fillStyle = '#5d6b70'; W5.rr(c, x - 30, BENCH - 8, 60, 8, 3); c.fill();
        c.fillStyle = '#7d8a8f'; c.fillRect(x - 6, Y0 + H0 + 14, 12, BENCH - 8 - (Y0 + H0 + 14));
        c.beginPath(); c.moveTo(x - 30, Y0 + H0 + 4); c.lineTo(x - 22, Y0 + H0 + 18); c.lineTo(x + 22, Y0 + H0 + 18); c.lineTo(x + 30, Y0 + H0 + 4);
        c.lineTo(x + 24, Y0 + H0 + 4); c.lineTo(x + 16, Y0 + H0 + 12); c.lineTo(x - 16, Y0 + H0 + 12); c.lineTo(x - 24, Y0 + H0 + 4); c.closePath();
        c.fillStyle = '#8f9da2'; c.fill(); c.strokeStyle = 'rgba(11,26,21,0.6)'; c.lineWidth = 1.2; c.stroke();
      }
    });
  }
  /* 進氣管＋活栓（open 0..1：鑰匙由水平轉成直立） */
  function inlet(c, a, open) {
    C3.withA(c, a, () => {
      c.fillStyle = GLASS_F; c.fillRect(INX - 14, 98, 28, Y0 - 98);
      c.strokeStyle = GLASS; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(INX - 14, 98); c.lineTo(INX - 14, Y0 - 7); c.moveTo(INX + 14, 98); c.lineTo(INX + 14, Y0 - 7); c.stroke();
      c.lineWidth = 3; c.beginPath(); c.moveTo(INX - 17, 98); c.lineTo(INX + 17, 98); c.stroke();
      /* 活栓本體 */
      const vy = 118;
      c.fillStyle = 'rgba(220,240,255,0.28)'; c.beginPath(); c.ellipse(INX, vy, 22, 10, 0, 0, TAU); c.fill();
      c.strokeStyle = GLASS; c.lineWidth = 2; c.stroke();
      const an = lerp(0, Math.PI / 2, open);
      c.save(); c.translate(INX, vy); c.rotate(an);
      c.fillStyle = '#e8eef0'; W5.rr(c, -30, -4.5, 60, 9, 4.5); c.fill();
      c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = 1.2; c.stroke();
      c.fillStyle = open > 0.5 ? '#33cc99' : '#ff8040'; c.beginPath(); c.arc(0, 0, 4.5, 0, TAU); c.fill();
      c.restore();
    });
  }
  function barrel(c, a, w, t, ghost) {
    const px = X0 + W0 * w, hx = px + 22 + ROD;
    C3.withA(c, a, () => {
      /* 筒內：深色；氣體區淡淡的藍白 */
      c.fillStyle = 'rgba(11,24,19,0.9)'; W5.rr(c, XL + 2, Y0 - 6, XE - XL - 2, H0 + 12, 12); c.fill();
      c.fillStyle = 'rgba(190,230,245,0.07)'; c.fillRect(X0, Y0, px - X0, H0);
      /* 左端噴嘴（玻璃，漸細） */
      c.fillStyle = 'rgba(185,228,242,0.18)'; c.beginPath(); c.moveTo(XL + 2, CY - 18); c.lineTo(86, CY - 7); c.lineTo(86, CY + 7); c.lineTo(XL + 2, CY + 18); c.closePath(); c.fill();
      c.strokeStyle = GLASS; c.lineWidth = 2.2; c.stroke();
    });
    if (ghost > 0.02) C3.withA(c, a * ghost, () => {
      c.save(); c.setLineDash([7, 6]); c.strokeStyle = W5.rgba(COL.yellow, 0.7); c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(X0 + W0, Y0 + 4); c.lineTo(X0 + W0, Y0 + H0 - 4); c.stroke(); c.restore();
    });
    return { px, hx };
  }
  function barrelFront(c, a, w, t) {
    const px = X0 + W0 * w, hx = px + 22 + ROD;
    C3.withA(c, a, () => {
      /* 活塞：橡膠封圈＋金屬活塞頭 */
      c.fillStyle = RUB; W5.rr(c, px, Y0 - 5, 9, H0 + 10, 3); c.fill();
      c.fillStyle = '#56656c'; c.fillRect(px + 2, Y0 - 5, 2, H0 + 10); c.fillRect(px + 6, Y0 - 5, 2, H0 + 10);
      const hg = c.createLinearGradient(0, Y0, 0, Y0 + H0);
      hg.addColorStop(0, '#c3ccce'); hg.addColorStop(0.5, STEEL); hg.addColorStop(1, STEEL_D);
      c.fillStyle = hg; W5.rr(c, px + 9, Y0 + 2, 14, H0 - 4, 3); c.fill();
      c.strokeStyle = 'rgba(11,26,21,0.6)'; c.lineWidth = 1.3; c.stroke();
      /* 推桿＋推板 */
      const rg = c.createLinearGradient(0, CY - 8, 0, CY + 8);
      rg.addColorStop(0, '#c3ccce'); rg.addColorStop(1, STEEL_D);
      c.fillStyle = rg; c.fillRect(px + 23, CY - 8, hx - px - 23, 16);
      c.strokeStyle = 'rgba(11,26,21,0.45)'; c.lineWidth = 1; c.strokeRect(px + 23, CY - 8, hx - px - 23, 16);
      const pg = c.createLinearGradient(hx, 0, hx + 14, 0);
      pg.addColorStop(0, '#dbe3e5'); pg.addColorStop(1, STEEL_D);
      c.fillStyle = pg; W5.rr(c, hx, CY - 54, 14, 108, 6); c.fill();
      c.strokeStyle = '#1b2a26'; c.lineWidth = 1.6; c.stroke();
      /* 玻璃筒壁 */
      c.strokeStyle = GLASS; c.lineWidth = 3;
      c.beginPath(); c.moveTo(XE, Y0 - 8); c.lineTo(XL + 14, Y0 - 8); c.quadraticCurveTo(XL, Y0 - 8, XL, Y0 + 6);
      c.lineTo(XL, CY - 18); c.moveTo(XL, CY + 18); c.lineTo(XL, Y0 + H0 - 6); c.quadraticCurveTo(XL, Y0 + H0 + 8, XL + 14, Y0 + H0 + 8); c.lineTo(XE, Y0 + H0 + 8); c.stroke();
      c.strokeStyle = 'rgba(220,240,255,0.35)'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(XE, Y0 - 1); c.lineTo(XL + 12, Y0 - 1); c.moveTo(XE, Y0 + H0 + 1); c.lineTo(XL + 12, Y0 + H0 + 1); c.stroke();
      /* 指撐板（右端） */
      c.fillStyle = 'rgba(200,232,245,0.28)'; W5.rr(c, XE, Y0 - 20, 10, H0 + 40, 4); c.fill();
      c.strokeStyle = GLASS; c.lineWidth = 2; c.stroke();
      /* 圓筒立體感：上下兩側較亮、中間透明 */
      const cg = c.createLinearGradient(0, Y0 - 8, 0, Y0 + H0 + 8);
      cg.addColorStop(0, 'rgba(220,240,255,0.16)'); cg.addColorStop(0.12, 'rgba(220,240,255,0.03)'); cg.addColorStop(0.85, 'rgba(220,240,255,0.0)'); cg.addColorStop(1, 'rgba(220,240,255,0.12)');
      c.fillStyle = cg; W5.rr(c, XL, Y0 - 8, XE - XL, H0 + 16, 12); c.fill();
      /* 高光 */
      c.fillStyle = 'rgba(255,255,255,0.16)'; W5.rr(c, XL + 18, Y0 - 5, XE - XL - 30, 5, 2.5); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.07)'; W5.rr(c, XL + 18, Y0 + H0 - 4, XE - XL - 30, 3, 1.5); c.fill();
      /* 刻度：0～W0 每 1/20 一格 */
      c.strokeStyle = 'rgba(225,245,255,0.6)'; c.lineWidth = 1.5;
      for (let i = 0; i <= 20; i++) {
        const x = X0 + W0 * i / 20, len = i % 10 === 0 ? 16 : i % 5 === 0 ? 11 : 6;
        c.beginPath(); c.moveTo(x, Y0 + H0 + 8); c.lineTo(x, Y0 + H0 + 8 - len); c.stroke();
      }
    });
  }
  function dimLine(c, a, w, vstr, col) {
    const px = X0 + W0 * w;
    C3.withA(c, a, () => {
      c.strokeStyle = W5.rgba(col, 0.85); c.lineWidth = 2;
      c.beginPath(); c.moveTo(X0, DIMY - 12); c.lineTo(X0, DIMY + 12); c.moveTo(px, DIMY - 12); c.lineTo(px, DIMY + 12); c.stroke();
      W5.arrow(c, (X0 + px) / 2, DIMY, X0 + 2, DIMY, col, 2.4, 10);
      W5.arrow(c, (X0 + px) / 2, DIMY, px - 2, DIMY, col, 2.4, 10);
    });
    P(c, a, vstr, (X0 + px) / 2, DIMY, col, 22, 'center', true, 130);
  }
  function molecules(c, a, sm, u, t) {
    for (let i = 0; i < sm.N; i++) {
      const p = molAt(sm, i, u); if (!p) continue;
      C3.withA(c, a, () => W5.ball(c, p.x, p.y, R, MOL));
    }
    for (const e of sm.ev) {
      const d = u - e.t; if (d < 0) break; if (d > 0.45) continue;
      C3.withA(c, a, () => {
        c.strokeStyle = 'rgba(255,224,102,' + (0.85 * (1 - d / 0.45)).toFixed(3) + ')'; c.lineWidth = 2.6;
        c.beginPath(); c.arc(e.x, e.y, 10 + d * 70, 0, TAU); c.stroke();
      });
      if (d < 0.18) C3.flash(c, e.x, e.y, a * (1 - d / 0.18), COL.yellow, 20);
    }
  }

  /* ══════════════ 讀數卡 ══════════════ */
  const fmtX = v => { const r = Math.round(v * 100) / 100; return '×' + (Math.abs(r - Math.round(r)) < 0.005 ? String(Math.round(r)) : r.toFixed(Math.abs(r * 10 - Math.round(r * 10)) < 0.05 ? 1 : 2)); };
  function card(c, s, a, d) {
    if (a <= 0.02) return;
    const x0 = CX + 16, x1 = CX + CW - 16;
    C3.panel(c, CX, CY0, CW, CH, { a, bg: 'rgba(11,26,21,0.9)', col: W5.rgba(MOL, 0.5), lw: 2.4 });
    const row = (lab, val, y, col, fl) => {
      T(c, a, lab, x0, y, DIM, 22, 'left', false, 140);
      if (fl > 0.02) C3.withA(c, a, () => W5.glow(c, x1 - 24, y, 44, col, 0.45 * fl));
      c.save(); c.translate(x1, y); const sc = 1 + 0.22 * fl; c.scale(sc, sc);
      T(c, a, val, 0, 0, col, 26, 'right', true); c.restore();
    };
    row(L('分子數 N', 'Molecules N'), String(d.N), 116, '#ff9a8a', d.flN);
    row(L('體積 V', 'Volume V'), d.V, 156, '#8fe9ff', d.flV);
    row(L('濃度 N／V', 'Conc. N/V'), fmtX(d.cTxt == null ? d.conc : d.cTxt), 196, COL.yellow, d.flC);
    row(L('壓力', 'Pressure'), fmtX(d.cTxt == null ? d.conc : d.cTxt), 236, '#ff8a6a', d.flP);
    C3.meterBar(c, x0, 256, x1 - x0, 16, d.conc / 4.4, '#ff6a3d', { a, ghost: d.pGhost });
    if (d.flP > 0.02) C3.withA(c, a, () => W5.glow(c, x0 + (x1 - x0) * d.conc / 4.4, 264, 30, COL.yellow, 0.6 * d.flP));
    C3.withA(c, a, () => { c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0, 288); c.lineTo(x1, 288); c.stroke(); });
    C3.counter(c, CX + 12, 318, CW - 24, L('碰撞次數', 'Collisions'), String(d.hits), COL.yellow, { a, h: 42, size: 28, flash: d.flH });
    T(c, a, L('平均每秒碰撞', 'Avg collisions / s'), CX + CW / 2, 360, DIM, 22, 'center', false, CW - 24);
    const labs = [L('4 顆・V', '4 · V'), L('8 顆・V', '8 · V'), L('8 顆・½V', '8 · ½V')];
    const bx0 = CX + 118, bx1 = CX + CW - 58;
    for (let i = 0; i < 3; i++) {
      const y = 392 + i * 32, g = d.bars[i], cur = i === s.n - 1;
      T(c, a, labs[i], x0 - 4, y, cur ? COL.white : DIM, 22, 'left', false, 96);
      C3.withA(c, a, () => {
        c.fillStyle = 'rgba(246,243,234,0.08)'; W5.rr(c, bx0, y - 9, bx1 - bx0, 18, 5); c.fill();
        if (g > 0.01) {
          const wv = (bx1 - bx0) * AVG[i] / 9.6 * g;
          c.fillStyle = C3.mixHex('#ffb070', '#ff5d4d', i / 2); W5.rr(c, bx0, y - 9, Math.max(4, wv), 18, 5); c.fill();
        }
      });
      if (g > 0.02) T(c, a * clamp01(g * 1.5), AVG[i].toFixed(1), x1 + 4, y, COL.white, 22, 'right', true);
    }
  }

  /* ══════════════ 第 2 步：集氣袋 ══════════════ */
  const BAGX = 56, BAGY = 162;
  const PATH = [[BAGX, 118], [BAGX, 98], [68, 88], [158, 88], [INX, 100], [INX, Y0 + R + 1]];
  const PLEN = (() => { const a = [0]; for (let i = 1; i < PATH.length; i++) a.push(a[i - 1] + Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1])); return a; })();
  function alongPath(f) {
    const d = clamp01(f) * PLEN[PLEN.length - 1];
    for (let i = 1; i < PATH.length; i++) if (d <= PLEN[i] + 1e-6) { const k = (d - PLEN[i - 1]) / Math.max(1e-6, PLEN[i] - PLEN[i - 1]); return [lerp(PATH[i - 1][0], PATH[i][0], k), lerp(PATH[i - 1][1], PATH[i][1], k)]; }
    return PATH[PATH.length - 1];
  }
  const SLOTS = [[-16, -22], [16, -18], [-15, 16], [16, 20]];
  function bag(c, s, a) {
    const u = s.u, t = s.t;
    const left = INJ.reduce((n, ti) => n + (u < ti - TRV ? 1 : 0), 0);
    const fill = clamp01(INJ.reduce((n, ti) => n + (1 - ease(seg(u, ti - TRV, ti - TRV + 0.6))), 0) / 4);
    const bw = lerp(30, 80, fill), bh = lerp(62, 92, fill);
    C3.withA(c, a, () => {
      /* 橡皮管（在管內的分子先畫在管後面） */
      c.strokeStyle = '#a0612f'; c.lineWidth = 30; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(BAGX, 116); c.lineTo(BAGX, 98); c.quadraticCurveTo(BAGX, 88, 70, 88); c.lineTo(156, 88); c.quadraticCurveTo(INX, 88, INX, 100); c.stroke();
      c.strokeStyle = '#3b230f'; c.lineWidth = 24;
      c.beginPath(); c.moveTo(BAGX, 116); c.lineTo(BAGX, 98); c.quadraticCurveTo(BAGX, 88, 70, 88); c.lineTo(156, 88); c.quadraticCurveTo(INX, 88, INX, 100); c.stroke();
    });
    /* 管中的分子 */
    INJ.forEach((ti, k) => {
      const f = seg(u, ti - TRV, ti); if (f <= 0 || f >= 1) return;
      const fe = ease(f), sl = [BAGX + SLOTS[k][0] * bw / 80, BAGY + SLOTS[k][1] * bh / 92];
      let p;
      if (fe < 0.12) { const q = fe / 0.12; p = [lerp(sl[0], PATH[0][0], q), lerp(sl[1], PATH[0][1], q)]; } else p = alongPath((fe - 0.12) / 0.88);
      C3.withA(c, a, () => { W5.glow(c, p[0], p[1], R * 2.6, COL.yellow, 0.45); W5.ball(c, p[0], p[1], R, MOL); });
    });
    C3.withA(c, a, () => {
      c.strokeStyle = 'rgba(160,97,47,0.55)'; c.lineWidth = 2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(BAGX - 15, 116); c.lineTo(BAGX - 15, 98); c.quadraticCurveTo(BAGX - 15, 73, 70, 73); c.lineTo(156, 73); c.stroke();
      /* 袋子 */
      const y0 = BAGY - bh / 2, y1 = BAGY + bh / 2, wob = 1.5 * Math.sin(t * 2.2);
      c.beginPath();
      c.moveTo(BAGX - 10, y0 - 4);
      c.quadraticCurveTo(BAGX - bw / 2 - 4 - wob, y0 - 2, BAGX - bw / 2 - wob, y0 + 18);
      c.quadraticCurveTo(BAGX - bw / 2 - 6 - wob, BAGY, BAGX - bw / 2 - wob, y1 - 10);
      c.quadraticCurveTo(BAGX - bw / 2, y1, BAGX - bw / 2 + 12, y1);
      c.lineTo(BAGX + bw / 2 - 12, y1);
      c.quadraticCurveTo(BAGX + bw / 2, y1, BAGX + bw / 2 + wob, y1 - 10);
      c.quadraticCurveTo(BAGX + bw / 2 + 6 + wob, BAGY, BAGX + bw / 2 + wob, y0 + 18);
      c.quadraticCurveTo(BAGX + bw / 2 + 4 + wob, y0 - 2, BAGX + 10, y0 - 4);
      c.closePath();
      c.fillStyle = 'rgba(200,235,255,0.14)'; c.fill();
      c.strokeStyle = 'rgba(220,240,255,0.75)'; c.lineWidth = 2.2; c.stroke();
      /* 皺褶（扁了才明顯） */
      c.strokeStyle = 'rgba(220,240,255,' + (0.18 + 0.4 * (1 - fill)).toFixed(3) + ')'; c.lineWidth = 1.4;
      for (let q = 0; q < 3; q++) { const yy = y0 + 18 + q * (bh - 30) / 2; c.beginPath(); c.moveTo(BAGX - bw / 2 + 6, yy); c.quadraticCurveTo(BAGX, yy + 6 * (1 - fill), BAGX + bw / 2 - 6, yy - 2); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,0.18)'; W5.rr(c, BAGX - bw / 2 + 5, y0 + 10, 4, bh - 24, 2); c.fill();
      /* 接頭與夾子 */
      c.fillStyle = '#cfd8dc'; W5.rr(c, BAGX - 12, y0 - 10, 24, 10, 3); c.fill();
      c.strokeStyle = 'rgba(11,26,21,0.6)'; c.lineWidth = 1.2; c.stroke();
    });
    /* 袋中的分子 */
    INJ.forEach((ti, k) => {
      if (u >= ti - TRV) return;
      const j = C3.jig(k * 7 + 3, t, 3.5), x = BAGX + SLOTS[k][0] * bw / 80 + j.x, y = BAGY + SLOTS[k][1] * bh / 92 + j.y;
      C3.withA(c, a, () => W5.ball(c, x, y, R, MOL));
    });
    return left;
  }

  /* ══════════════ 第 1～3 步 ══════════════ */
  function rig(c, s, o) {
    const k = s.k, u = s.u, t = s.t, sm = SIM[s.n], w = o.w;
    C3.backdrop(c, {});
    stands(c, k);
    gauge(c, k, o.conc, t);
    barrel(c, k, w, t, o.ghost || 0);
    molecules(c, k, sm, u, t);
    barrelFront(c, k, w, t);
    inlet(c, k, o.open || 0);
    const h = hitsUntil(sm, u), flH = u - h.last < 0.4 ? 1 - (u - h.last) / 0.4 : 0;
    dimLine(c, k * ease(seg(u, 0.4, 0.9)), w, o.vstr, w < 0.99 ? COL.yellow : '#8fe9ff');
    card(c, s, k, { N: o.N, V: o.vstr, conc: o.conc, cTxt: o.cTxt, hits: h.n, flH, flN: o.flN || 0, flV: o.flV || 0, flC: o.flC || 0, flP: o.flP || 0, pGhost: o.pGhost, bars: o.bars });
  }
  const barsFor = (n, u) => [0, 1, 2].map(i => i < n - 1 ? 1 : i === n - 1 ? ease(seg(u, 6.6, 7.4)) : 0);
  function step1(c, s) {
    const k = s.k, u = s.u;
    c.save(); clipTop(c);
    rig(c, s, { w: 1, N: 4, conc: 1, vstr: 'V', bars: barsFor(1, u) });
    const p1 = k * ease(seg(u, 0.5, 0.9)) * (1 - ease(seg(u, 4.0, 4.3))), p2 = k * ease(seg(u, 4.3, 4.7));
    P(c, p1, L('活塞筒裡只有 4 顆氣體分子', 'Only 4 gas molecules in the cylinder'), 420, 104, COL.white, 22, 'center', false, 440);
    P(c, p2, L('空間大、分子少：很少相撞', 'Lots of room, few molecules: rare hits'), 420, 104, COL.yellow, 22, 'center', false, 440);
    C3.stamp(c, L('分子少，碰撞少', 'Few molecules, few collisions'), 300, 446, COL.coral, seg(u, 7.3, 7.9), k, 26, 400);
    C3.title(c, k, L('分子少：碰撞少', 'Few molecules: few collisions'));
    C3.caption(c, C3.fin(s, 1, 8.0), L('空間大、分子少，粒子之間很少相遇，反應就慢', 'Big space, few particles — they seldom meet, so the reaction is slow'), COL.yellow, 504);
    c.restore();
  }
  function step2(c, s) {
    const k = s.k, u = s.u, t = s.t;
    c.save(); clipTop(c);
    const nIn = 4 + INJ.reduce((n, ti) => n + (u >= ti ? 1 : 0), 0);
    const pSmooth = 1 + INJ.reduce((n, ti) => n + ease(seg(u, ti, ti + 0.35)), 0) / 4;
    const lastIn = INJ.reduce((m, ti) => (u >= ti ? ti : m), -9), flN = u - lastIn < 0.5 ? 1 - (u - lastIn) / 0.5 : 0;
    const open = ease(seg(u, 0.7, 1.05)) * (1 - ease(seg(u, 4.05, 4.45)));
    rig(c, s, { w: 1, N: nIn, conc: pSmooth, cTxt: nIn / 4, vstr: 'V', open, flN, flC: flN, flP: flN, bars: barsFor(2, u) });
    bag(c, s, k * ease(seg(u, 0.1, 0.6)));
    /* 活栓開關的提示 */
    const of = bump(seg(u, 0.7, 1.3)), cf = bump(seg(u, 4.05, 4.65));
    if (of > 0.01) C3.flash(c, INX, 118, of * k, '#33cc99', 26);
    if (cf > 0.01) C3.flash(c, INX, 118, cf * k, COL.coral, 22);
    const p1 = k * ease(seg(u, 0.3, 0.7)) * (1 - ease(seg(u, 1.5, 1.8)));
    const p2 = k * ease(seg(u, 1.8, 2.1)) * (1 - ease(seg(u, 4.4, 4.7)));
    const p3 = k * ease(seg(u, 4.7, 5.1));
    P(c, p1, L('接上集氣袋，打開活栓', 'Attach the gas bag, open the valve'), 430, 104, COL.white, 22, 'center', false, 420);
    P(c, p2, L('從上方進氣口再送進 4 顆', '4 more molecules enter from the top'), 430, 104, COL.white, 22, 'center', false, 420);
    P(c, p3, L('同一個空間，分子多一倍', 'Same space, twice the molecules'), 430, 104, COL.yellow, 22, 'center', false, 420);
    C3.stamp(c, L('濃度變大，碰撞變多', 'Higher concentration, more collisions'), 300, 446, COL.coral, seg(u, 7.3, 7.9), k, 26, 420);
    C3.title(c, k, L('加分子：濃度變大', 'Add molecules: concentration rises'));
    C3.caption(c, C3.fin(s, 2, 8.0), L('同一個空間裡粒子變多，互相碰到的機會跟著變多', 'More particles in the same space: they meet more often'), COL.yellow, 504);
    c.restore();
  }
  function step3(c, s) {
    const k = s.k, u = s.u, t = s.t;
    c.save(); clipTop(c);
    const w = wallOf(3, u), conc = 2 / w;
    const vstr = w > 0.995 ? 'V' : w < 0.505 ? '½ V' : w.toFixed(2) + ' V';
    const fl = bump(seg(u, 3.4, 4.1));
    rig(c, s, { w, N: 8, conc, vstr, ghost: ease(seg(u, 1.5, 2.0)), flV: fl, flC: fl, flP: fl, pGhost: ease(seg(u, 0.3, 0.8)) ? 2 / 4.4 : null, bars: barsFor(3, u) });
    /* 推力箭頭（推板上方，跟著推板走） */
    const hx = X0 + W0 * w + 22 + ROD;
    const pa = k * ease(seg(u, 0.4, 0.9)) * (1 - ease(seg(u, 3.6, 4.1)));
    const nudge = u < 1.5 ? 6 * Math.sin(u * 9) * ease(seg(u, 0.6, 1.0)) : 0;
    C3.oneArrow(c, hx + 26 + nudge, CY - 82, hx - 56 + nudge, CY - 82, COL.yellow, { a: pa, lw: 8, glow: 0.6 + 0.4 * Math.sin(t * 6) });
    T(c, pa, L('推', 'Push'), hx - 15 + nudge, CY - 112, COL.yellow, 24, 'center', false, 80);
    const p1 = k * ease(seg(u, 0.3, 0.7)) * (1 - ease(seg(u, 1.5, 1.8)));
    const p2 = k * ease(seg(u, 1.8, 2.1)) * (1 - ease(seg(u, 3.7, 4.0)));
    const p3 = k * ease(seg(u, 4.0, 4.4));
    P(c, p1, L('分子數不變，推活塞', 'Same molecules — push the piston'), 400, 104, COL.white, 22, 'center', false, 400);
    P(c, p2, L('體積越來越小……', 'The volume shrinks…'), 360, 104, COL.white, 22, 'center', false, 320);
    P(c, p3, L('體積減半 → 濃度加倍', 'Half the volume → 2× concentration'), 420, 104, COL.yellow, 22, 'center', false, 460);
    C3.stamp(c, L('壓力變大，碰撞更頻繁', 'More pressure, more collisions'), 300, 446, COL.coral, seg(u, 7.3, 7.9), k, 26, 420);
    C3.title(c, k, L('推活塞：壓力變大', 'Push the piston: pressure rises'));
    C3.caption(c, C3.fin(s, 3, 8.0), L('壓縮氣體等於把分子擠在一起，濃度變大、碰撞更頻繁', 'Compressing a gas crowds the molecules: higher concentration, more collisions'), COL.yellow, 504);
    c.restore();
  }

  /* ══════════════ 第 4 步：空氣 vs 純氧 ══════════════ */
  const BENCH4 = 396;
  const JARS = [{ x: 318, pure: false, seed: 700, side: -1 }, { x: 590, pure: true, seed: 900, side: 1 }];
  const JW = 132, JH = 232;
  const TIN = 3.3, TFIRE = 3.85;                          /* 線香到位、純氧中起火 */
  /* 集氣瓶外形（局部座標：底部中心為原點，往上為負） */
  function jarPath(c, bw, h, inset) {
    const e = inset || 0, hw = bw / 2 - e, nw = bw * 0.31 - e, rw = bw * 0.36 - e, sh = -h * 0.8, nk = -h * 0.9, top = -h + e, cr = 14;
    c.beginPath();
    c.moveTo(-rw, top); c.lineTo(rw, top); c.lineTo(rw, top + 8); c.lineTo(nw, top + 8); c.lineTo(nw, nk);
    c.quadraticCurveTo(hw, nk, hw, sh); c.lineTo(hw, -cr - e); c.quadraticCurveTo(hw, -e, hw - cr, -e);
    c.lineTo(-hw + cr, -e); c.quadraticCurveTo(-hw, -e, -hw, -cr - e); c.lineTo(-hw, sh);
    c.quadraticCurveTo(-hw, nk, -nw, nk); c.lineTo(-nw, top + 8); c.lineTo(-rw, top + 8); c.closePath();
  }
  function jarGlass(c, bw, h) {
    jarPath(c, bw, h, 0);
    c.fillStyle = GLASS_F; c.fill();
    c.strokeStyle = GLASS; c.lineWidth = 2.6; c.stroke();
    c.fillStyle = 'rgba(225,245,255,0.5)'; c.fillRect(-bw * 0.36, -h, bw * 0.72, 3);
    c.fillStyle = 'rgba(255,255,255,0.16)'; W5.rr(c, -bw / 2 + 8, -h * 0.74, 6, h * 0.64, 3); c.fill();
    c.fillStyle = 'rgba(225,245,255,0.22)'; W5.rr(c, -bw / 2 + 6, -7, bw - 12, 5, 2.5); c.fill();
  }
  function diatomic(c, x, y, r, ang, col) {
    const dx = Math.cos(ang) * r * 0.78, dy = Math.sin(ang) * r * 0.78;
    W5.ball(c, x - dx, y - dy, r, col); W5.ball(c, x + dx, y + dy, r, col);
  }
  const jarBox = x => ({ x0: x - JW / 2 + 14, x1: x + JW / 2 - 14, y0: BENCH4 - JH * 0.8 + 10, y1: BENCH4 - 14 });
  const tri = (v, L2) => { const m = ((v % (2 * L2)) + 2 * L2) % (2 * L2); return m < L2 ? m : 2 * L2 - m; };
  /* 瓶中分子：起點用分層取樣（每顆一格）避免擠成一團，方向與速率由 hash 決定 */
  const molPos4 = (J, i, u) => {
    const b = jarBox(J.x), W2 = b.x1 - b.x0, H2 = b.y1 - b.y0, gx = i % 4, gy = Math.floor(i / 4);
    const sx = (gx + 0.2 + 0.6 * hash(J.seed + i * 17.3)) / 4 * W2, sy = (gy + 0.2 + 0.6 * hash(J.seed + i * 29.1 + 5)) / 6 * H2;
    const an = hash(J.seed * 0.37 + i * 41.7 + 3) * TAU, sp = 45 + 30 * hash(J.seed + i * 7.7 + 11);
    return { x: b.x0 + tri(sx + Math.cos(an) * sp * u, W2), y: b.y0 + tri(sy + Math.sin(an) * sp * u, H2) };
  };
  const isO2 = (J, i) => J.pure || i % 5 === 2;   /* 空氣：i＝2、7、12、17、22 共 5 顆 */
  /* 線香位置 */
  const incX = J => J.x + 18 * J.side;
  const burnOf = (J, u) => J.pure ? 0.6 * u + 6.5 * Math.max(0, u - TFIRE) : 0.6 * u;
  const tipOf = (J, u) => lerp(118, 272, ease(seg(u, 2.3, TIN))) - burnOf(J, u);
  function hitsO2(J, u) {
    let n = 0, last = -9; const dt = 0.04, RH = 26;
    if (u <= TIN) return { n, last };
    for (let i = 0; i < 24; i++) {
      if (!isO2(J, i)) continue;
      let inside = true;
      for (let q = TIN; q <= u + 1e-6; q += dt) {
        const p = molPos4(J, i, q), tx = incX(J), ty = tipOf(J, q), now = Math.hypot(p.x - tx, p.y - ty) < RH;
        if (now && !inside) { n++; if (q > last) last = q; }
        inside = now;
      }
    }
    return { n, last };
  }
  function trough(c, a, u, t) {
    const X0t = 22, X1t = 228, TOPt = 284, WAT = 306, IBX = 128, IM = 378, IW = 96, IHt = 196;
    const lvl = lerp(250, 296, ease(seg(u, 0, 10)));
    C3.withA(c, a, () => {
      /* 水槽後壁與水 */
      c.fillStyle = 'rgba(120,190,230,0.10)'; c.fillRect(X0t, WAT, X1t - X0t, BENCH4 - WAT);
      /* 導管（由畫面外的氧氣來源接進水槽） */
      c.strokeStyle = 'rgba(220,240,255,0.75)'; c.lineWidth = 8; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(0, 246); c.lineTo(30, 246); c.quadraticCurveTo(44, 246, 44, 262); c.lineTo(44, 378); c.quadraticCurveTo(44, 388, 56, 388); c.lineTo(104, 388); c.quadraticCurveTo(114, 388, 114, 380); c.stroke();
      c.strokeStyle = 'rgba(11,26,21,0.8)'; c.lineWidth = 3.5;
      c.beginPath(); c.moveTo(0, 246); c.lineTo(30, 246); c.quadraticCurveTo(44, 246, 44, 262); c.lineTo(44, 378); c.quadraticCurveTo(44, 388, 56, 388); c.lineTo(104, 388); c.quadraticCurveTo(114, 388, 114, 380); c.stroke();
      /* 倒立集氣瓶：先畫瓶內的水（路徑在倒立座標建立，再回到畫面座標填色） */
      c.save(); c.translate(IBX, IM - IHt); c.scale(1, -1); jarPath(c, IW, IHt, 3); c.scale(1, -1); c.translate(-IBX, -(IM - IHt)); c.clip();
      c.fillStyle = 'rgba(120,190,230,0.30)'; c.fillRect(IBX - IW, lvl, IW * 2, IM - lvl + 4); c.restore();
    });
    /* 瓶內 O₂ 分子（在水面以上） */
    for (let i = 0; i < 6; i++) {
      const p = C3.bounce(300 + i * 7.31 + 0.5, u, IBX - IW / 2 + 12, IM - IHt + 12, IBX + IW / 2 - 12, lvl - 10, 40 + 20 * hash(i + 3));
      C3.withA(c, a, () => diatomic(c, p.x, p.y, 5.5, u * 1.5 + i, C_O2));
    }
    C3.withA(c, a, () => {
      c.strokeStyle = 'rgba(200,235,255,0.7)'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(IBX - IW * 0.31 + 3, lvl); c.lineTo(IBX + IW * 0.31 - 3, lvl); c.stroke();
      c.save(); c.translate(IBX, IM - IHt); c.scale(1, -1); jarGlass(c, IW, IHt); c.restore();
      /* 氣泡：導管口 → 瓶內水面 */
      for (let i = 0; i < 7; i++) {
        const ph = ((u * 0.9 + i / 7 + hash(i * 3.3) * 0.1) % 1 + 1) % 1, y = lerp(378, lvl + 4, ph);
        const x = 114 + 9 * ph + 3 * Math.sin(ph * 12 + i), r = 3 + 2.5 * hash(i + 9);
        c.strokeStyle = 'rgba(235,250,255,' + (0.85 * Math.sin(ph * Math.PI) + 0.1).toFixed(3) + ')'; c.lineWidth = 1.6;
        c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
      }
      /* 水槽前面的水與玻璃 */
      c.fillStyle = 'rgba(120,190,230,0.16)'; c.fillRect(X0t + 2, WAT, X1t - X0t - 4, BENCH4 - WAT - 2);
      c.strokeStyle = 'rgba(200,235,255,0.75)'; c.lineWidth = 1.8; c.beginPath();
      for (let x = X0t + 2; x <= X1t - 2; x += 4) { const y = WAT + 1.6 * Math.sin(x * 0.09 + t * 3); if (x === X0t + 2) c.moveTo(x, y); else c.lineTo(x, y); }
      c.stroke();
      c.strokeStyle = GLASS; c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(X0t, TOPt); c.lineTo(X0t, BENCH4 - 6); c.quadraticCurveTo(X0t, BENCH4, X0t + 6, BENCH4); c.lineTo(X1t - 6, BENCH4); c.quadraticCurveTo(X1t, BENCH4, X1t, BENCH4 - 6); c.lineTo(X1t, TOPt); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.14)'; c.fillRect(X1t - 10, TOPt + 8, 4, BENCH4 - TOPt - 20);
    });
  }
  function plate(c, x, mouthY, slide, a, side) {
    C3.withA(c, a, () => {
      const pw = 104, x0 = x - pw / 2 + slide * side;
      c.fillStyle = 'rgba(215,235,240,0.55)'; W5.rr(c, x0, mouthY - 7, pw, 7, 2); c.fill();
      c.strokeStyle = 'rgba(240,252,255,0.9)'; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(x0 + 6, mouthY - 6, pw * 0.4, 1.6);
    });
  }
  function incense(c, J, u, t, a) {
    const x = incX(J), tip = tipOf(J, u), top = tip - 200;
    const fire = J.pure ? ease(seg(u, TFIRE, TFIRE + 0.35)) : 0, brighten = J.pure ? ease(seg(u, TIN, TFIRE)) : 0;
    C3.withA(c, a, () => {
      /* 香腳（竹芯）＋香身 */
      c.lineCap = 'butt';
      c.strokeStyle = '#7a4a2a'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, top); c.lineTo(x, tip - 10); c.stroke();
      c.strokeStyle = 'rgba(255,200,150,0.25)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - 1.5, top); c.lineTo(x - 1.5, tip - 10); c.stroke();
      /* 灰燼段 */
      c.strokeStyle = '#9ea3a0'; c.lineWidth = 5.5; c.beginPath(); c.moveTo(x, tip - 10); c.lineTo(x, tip - 2); c.stroke();
    });
    /* 火星 */
    const pulse = 0.85 + 0.15 * Math.sin(t * 5 + J.seed);
    const gl = (0.5 + 0.5 * brighten + 0.6 * fire) * pulse;
    const core = C3.mixHex('#ff6a3d', '#fff6c8', clamp01(brighten * 0.7 + fire));
    C3.withA(c, a, () => {
      W5.glow(c, x, tip, 22 + 30 * brighten + 80 * fire, fire > 0.1 ? '#ffd27a' : '#ff6a3d', 0.7 * gl);
      W5.glow(c, x, tip, 9, '#ffb070', 0.9);
      W5.ball(c, x, tip, 5 + 1.5 * brighten, core);
    });
    if (fire > 0.02) {
      C3.flame(c, x, tip + 4, 46 * fire * (1 + 0.06 * Math.sin(t * 13)), t, { a: a * fire, w: 13, seed: 3 });
      C3.withA(c, a * fire, () => {
        for (let q = 0; q < 12; q++) {
          const ph = ((t * 2.2 + hash(q * 1.7)) % 1 + 1) % 1, an = -Math.PI / 2 + (hash(q * 4.1) - 0.5) * 2.6;
          const r0 = 8 + 50 * ph, r1 = r0 + 7, al = 0.95 * (1 - ph);
          c.strokeStyle = 'rgba(255,236,150,' + al.toFixed(3) + ')'; c.lineWidth = 2.2; c.lineCap = 'round';
          c.beginPath(); c.moveTo(x + Math.cos(an) * r0, tip + Math.sin(an) * r0 + 18 * ph * ph); c.lineTo(x + Math.cos(an) * r1, tip + Math.sin(an) * r1 + 18 * ph * ph); c.stroke();
        }
      });
    } else {
      C3.smoke(c, x, tip - 8, t + J.seed, { a: a * 0.75, n: 7, h: 120, spread: 12, r: 5, speed: 0.35 });
    }
  }
  function card4(c, s, a, hA, hO) {
    if (a <= 0.02) return;
    const u = s.u, X = 696, Wd = 248, x0 = X + 18, x1 = X + Wd - 18;
    C3.panel(c, X, CY0, Wd, CH, { a, bg: 'rgba(11,26,21,0.9)', col: W5.rgba(C_O2, 0.5), lw: 2.4 });
    C3.withA(c, a, () => { diatomic(c, x0 + 14, 114, 8, 0, C_O2); diatomic(c, x0 + 14, 148, 8, 0, C_N2); });
    T(c, a, L('O₂ 氧氣（助燃）', 'O₂ oxygen'), x0 + 36, 114, COL.white, 22, 'left', false, Wd - 70);
    T(c, a, L('N₂ 等其他氣體', 'N₂ and others'), x0 + 36, 148, COL.white, 22, 'left', false, Wd - 70);
    C3.withA(c, a, () => { c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0, 172); c.lineTo(x1, 172); c.stroke(); });
    const ba = a * ease(seg(u, 0.8, 1.3));
    T(c, ba, L('O₂ 所占比例', 'Share of O₂'), X + Wd / 2, 196, DIM, 22, 'center', false, Wd - 30);
    const g = ease(seg(u, 1.0, 1.8));
    T(c, ba, L('空氣', 'Air'), x0, 228, COL.white, 22, 'left', false, 56);
    C3.meterBar(c, x0 + 58, 219, 100, 18, 0.21 * g, C_O2, { a: ba });
    T(c, ba, '21%', x1, 228, COL.white, 22, 'right', true);
    T(c, ba, L('純氧', 'Pure'), x0, 262, COL.yellow, 22, 'left', false, 56);
    C3.meterBar(c, x0 + 58, 253, 100, 18, g, C_O2, { a: ba });
    T(c, ba, '100%', x1, 262, COL.yellow, 22, 'right', true);
    C3.withA(c, a, () => { c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0, 288); c.lineTo(x1, 288); c.stroke(); });
    const ca = a * ease(seg(u, 2.0, 2.4));
    T(c, ca, L('O₂ 撞上火星（次）', 'O₂ hits on ember'), X + Wd / 2, 312, DIM, 22, 'center', false, Wd - 30);
    const fA = u - hA.last < 0.35 ? 1 - (u - hA.last) / 0.35 : 0, fO = u - hO.last < 0.35 ? 1 - (u - hO.last) / 0.35 : 0;
    C3.counter(c, X + 14, 348, Wd - 28, L('空氣', 'Air'), String(hA.n), COL.coral, { a: ca, h: 40, size: 28, flash: fA });
    C3.counter(c, X + 14, 396, Wd - 28, L('純氧', 'Pure O₂'), String(hO.n), COL.yellow, { a: ca, h: 40, size: 28, flash: fO });
    C3.stamp(c, L('O₂ 越濃，燒得越旺', 'More O₂, more fire'), X + Wd / 2, 448, COL.coral, seg(u, 7.0, 7.6), a, 26, Wd - 16);
  }
  function step4(c, s) {
    const k = s.k, u = s.u, t = s.t;
    c.save(); clipTop(c);
    C3.backdrop(c, { bench: BENCH4 });
    trough(c, k, u, t);
    const slide = ease(seg(u, 1.8, 2.4)) * 58, ia = k * ease(seg(u, 1.6, 2.0));
    const hits = JARS.map(J => hitsO2(J, u));
    JARS.forEach((J, j) => {
      const mouthY = BENCH4 - JH, fire = J.pure ? ease(seg(u, TFIRE, TFIRE + 0.35)) : 0;
      /* 瓶內被照亮 */
      if (fire > 0.02) C3.withA(c, k * fire, () => {
        c.save(); c.translate(J.x, BENCH4); jarPath(c, JW, JH, 3); c.restore(); c.save(); c.clip();
        W5.glow(c, incX(J), tipOf(J, u), 150, '#ffd27a', 0.28 * (0.9 + 0.1 * Math.sin(t * 11))); c.restore();
      });
      C3.withA(c, k, () => { c.save(); c.translate(J.x, BENCH4); jarGlass(c, JW, JH); c.restore(); });
      /* 分子 */
      for (let i = 0; i < 24; i++) {
        const p = molPos4(J, i, u), o2 = isO2(J, i);
        C3.withA(c, k, () => diatomic(c, p.x, p.y, 6, u * (0.8 + hash(i)) * 2 + i, o2 ? C_O2 : C_N2));
      }
      /* 撞上火星的閃光 */
      if (u > TIN) {
        const tx = incX(J), ty = tipOf(J, u);
        for (let i = 0; i < 24; i++) {
          if (!isO2(J, i)) continue;
          const p = molPos4(J, i, u), d = Math.hypot(p.x - tx, p.y - ty);
          if (d < 30) C3.withA(c, k * clamp01((30 - d) / 10), () => { c.strokeStyle = COL.yellow; c.lineWidth = 2.4; c.beginPath(); c.arc(p.x, p.y, 11, 0, TAU); c.stroke(); });
        }
      }
      /* 標籤紙 */
      C3.withA(c, k, () => {
        c.fillStyle = 'rgba(246,243,234,0.92)'; W5.rr(c, J.x - 34, BENCH4 - 66, 68, 34, 4); c.fill();
        c.strokeStyle = 'rgba(11,26,21,0.5)'; c.lineWidth = 1.2; c.stroke();
      });
      const lab = J.pure ? L('純氧', 'O₂') : L('空氣', 'Air');
      C3.withA(c, k, () => { const prev = W5.debug; W5.debug = false; c.font = W5.font(22); c.fillStyle = J.pure ? '#b3202a' : '#1b2a26'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lab, J.x, BENCH4 - 49); W5.debug = prev; });
      incense(c, J, u, t, ia);
      plate(c, J.x, mouthY, slide, k, -J.side);
    });
    if (k > 0) {
      const fl = bump(seg(u, TFIRE - 0.05, TFIRE + 0.5));
      if (fl > 0.01) C3.flash(c, incX(JARS[1]), tipOf(JARS[1], u), fl * k, '#fff3c0', 60);
    }
    P(c, k * ease(seg(u, 0.4, 0.8)), L('排水集氣法收集 O₂', 'O₂ over water'), 125, 430, '#8fe9ff', 22, 'center', false, 220);
    P(c, k * ease(seg(u, 0.4, 0.8)) * (1 - ease(seg(u, 1.4, 1.6))), L('兩瓶氣體，蓋著玻璃片', 'Two jars with glass covers'), 454, 112, COL.white, 22, 'center', false, 400);
    P(c, k * ease(seg(u, 4.6, 5.0)), L('緩慢燃燒', 'Burns slowly'), JARS[0].x, 430, COL.coral, 22, 'center', false, 166);
    P(c, k * ease(seg(u, 4.2, 4.6)), L('劇烈燃燒！', 'Burns fiercely!'), JARS[1].x, 430, COL.yellow, 22, 'center', false, 176);
    const ma = k * ease(seg(u, 1.9, 2.3));
    T(c, ma, L('帶火星', 'Glowing'), 454, 232, DIM, 22, 'center', false, 120);
    T(c, ma, L('的線香', 'incense'), 454, 262, DIM, 22, 'center', false, 120);
    C3.withA(c, ma, () => { W5.arrow(c, 400, 247, 352, 247, DIM, 2.4, 10); W5.arrow(c, 508, 247, 556, 247, DIM, 2.4, 10); });
    card4(c, s, k, hits[0], hits[1]);
    C3.title(c, k, L('空氣 vs 純氧', 'Air vs pure oxygen'));
    C3.caption(c, C3.fin(s, 4, 7.8), L('氧氣濃度越高，O₂ 撞上火星的次數越多，線香在純氧中劇烈燃燒', 'More O₂ means more hits on the ember: in pure oxygen the incense burns fiercely'), COL.yellow, 504);
    c.restore();
  }

  W5.register('conc', {
    canvas: 'cvs-conc',
    steps: [10, 10, 10, 10],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
