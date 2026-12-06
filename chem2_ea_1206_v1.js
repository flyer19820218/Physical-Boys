/* ==================================================================
   chem2_ea_1206_v1.js ｜ 活化能：瓦斯為什麼不會自己燒（tab1 子頁 ea，cvs-ea，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。本檔不改共用庫；瓦斯爐、點火器、球棍模型、熱量波紋寫在檔內。
   畫風與同課 chem2_profile／chem2_path 一致：深色黑板底、右上「能量量條」卡（藍色量條＋黃色虛線 Ea，Ea 在量條 71% 處，同 profile 的 meterCard）、
     右下「本步重點」卡、中間蓋章、頂端標題膠囊 y＝58、底部字幕條 y＝504。
   版面（四步固定，不跳位）：
     左＝瓦斯爐上方的氣體區（x 40～600，y 96～398）；瓦斯爐爐頭固定在下方（中心 x＝300，爐面 y＝452）：
       爐頭座＋分火器（側面一排出火孔 y≈423）＋火蓋；左右兩支爐架；點火器（白色陶瓷棒＋金屬電極）在爐頭右側 x≈400，電極尖端 (400,409)。
     第 2、4 步的慢動作放大窗蓋在氣體區上（x 40～600，y 88～398），爐頭仍在下方。
     右上卡（636～936, 92～224）＝「碰撞能量」量條＋指針（三角形）＋狀態字；蓋章 (786, 271)；右下卡（636～936, 318～470）＝本步重點四行。
   顏色：反應物（CH₄、O₂）外暈藍 #4dd2ff、生成物（CO₂、H₂O）外暈橘 #ff8040、Ea 黃 #ffe066、放出的熱 C3.COL.exo；
         原子：C 深灰 #5b666e（不用純黑）、H 白 #f6f3ea、O 紅 #ff5d4d（O、H 同 chem3_common 的 C3.EL）；瓦斯爐火焰藍色。
   四步（steps [11,11,11,12]）：
     1 瓦斯遇到空氣 — 爐頭上方 3 個 CH₄、5 個 O₂ 亂飛互撞（2D 彈性碰撞確定性模擬），每次相撞閃灰圈、彈開；
       量條每次都停在 Ea 以下；右下卡數「瓦斯撞氧氣 N 次／燒起來 0 次」；蓋章「一直接觸，卻不會燒」。
     2 撞得不夠用力 — 慢動作放大一個 CH₄ 撞 O₂（兩次：輕撞、稍用力），指針都停在黃色 Ea 線以下，鍵都沒斷 → 彈開；
       字籤「能量 < Ea：彈開」「還是 < Ea：彈開」；蓋章「能量 < Ea：彈開」。
     3 點火：能量 ≥ Ea — 點火器在電極與爐頭之間打出 4 下電火花（鋸齒狀白藍電弧＋光暈）；火花附近一對 CH₄、O₂ 發黃光、加速對撞，
       量條越過 Ea（變黃）、字籤「能量 ≥ Ea」、大閃光；接著出火孔從點火器那側起一個接一個點著藍色火焰；蓋章「能量 ≥ Ea：點著了」。
     4 舊鍵斷、新鍵成 — 慢動作：CH₄ ＋ 2O₂ 撞在一起（能量 ≥ Ea），4 條 C–H 鍵與 2 條 O＝O 鍵閃一下斷開，原子散開再重新組合成
       CO₂（O＝C＝O）＋ 2H₂O，新鍵亮起、熱量波紋往外放出（「放出熱」）；反應式「CH₄ ＋ 2O₂ → CO₂ ＋ 2H₂O」寫在放大窗上方。
       最後放大窗收起，回到爐頭：火焰附近的分子被熱推過 Ea，一處接一處閃光（連鎖），量條一再越過 Ea；蓋章「連鎖反應：火焰持續」。
   【示意／簡化（黃區）】
     ① 空氣只畫 O₂（實際空氣約 78% 是 N₂，未畫）；分子數（3 個 CH₄、5 個 O₂）、大小、速度（約 95～135 px/s）都只是示意，不按真實比例或計量比。
     ② CH₄ 畫成平面十字（真實是正四面體，鍵角 109.5°）；O₂ 碰撞時當成圓盤（半徑 33 px）、CH₄ 半徑 42 px；第 1 步是 2D 彈性碰撞的確定性模擬
        （固定初始位置與 W5.hash 速度），只看 CH₄–O₂ 的相撞次數；分子自轉角速度是固定值，不參與碰撞計算。
     ③ 量條上 Ea 的位置（量條 71% 處，同 profile）與每次撞擊能量（第 1 步約 0.2～0.66 Ea、第 2 步 0.42、0.62 Ea、第 3 步 1.25 Ea、第 4 步 1.1～1.3 Ea）都是示意數字。
     ④ 第 2、4 步是慢動作放大；第 4 步把 CH₄ ＋ 2O₂ 畫成「一次撞在一起、一次重組」，真實燃燒要經過很多步驟（自由基連鎖反應），這裡只表達
        「舊鍵斷開、原子重組、新鍵形成、放出熱」的觀念；原子移動路線（上方兩個 H 繞弧線過去）是為了不重疊的示意。
     ⑤ 電火花畫成鋸齒狀電弧（每 1/30 秒換一次形狀）；「火花讓附近分子得到能量」以黃光＋加速表示，實際是電火花使局部氣體溫度極高。
        點火器打火 4 下的節奏、火焰由點火器那側依序點著、11 個出火孔都是示意。
     ⑥ 瓦斯爐為側視簡化圖：只畫爐面、爐頭座、分火器（出火孔）、火蓋、爐架、點火器；不畫瓦斯管、旋鈕與開關；不畫手。
     ⑦ 熱量波紋只示意「放出熱」，不代表方向或大小；第 4 步末段的連鎖閃光位置與時間（每 0.42 秒一處）是示意。
     ⑧ draw 為時間純函式（只看 s.n／s.u／s.t／s.k）；第 1 步的碰撞模擬在第一次畫時算好存起來（同一時間永遠畫出同一格），無 Math.random。
   字級：畫布文字 22px 以上（字幕 22、標題 24、反應式 24、蓋章 24～26）；例外：球棍模型上的原子字母 C／H／O 為 18～22px（深色描邊），
         不經 W5.label，所以 qa_text 不會列出；碰撞瞬間原子球（含字母）會短暫相疊。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const STEPS = [11, 11, 11, 12];
  const INK = '#0b1a15';
  const C_REACT = '#4dd2ff', C_PROD = '#ff8040', C_EA = '#ffe066', C_DIM = '#a3b8b0', C_EXO = COL.exo || '#ff6a3d';

  /* ══════════════ 版面 ══════════════ */
  const BOX = { x0: 40, y0: 96, x1: 600, y1: 398 };            /* 氣體區 */
  const ZOOM = { x: 40, y: 88, w: 560, h: 310 };                /* 慢動作放大窗 */
  const BX = 300, TOP = 452;                                     /* 爐頭中心 x、爐面 y */
  const IGN = { x: 400, tipX: 400, tipY: 409, gapX: 376, gapY: 412 };   /* 點火器：電極尖端 → 火蓋邊緣 */
  const CARD1 = { x: 636, y: 92, w: 300, h: 132 }, CARD2 = { x: 636, y: 318, w: 300, h: 152 };
  const SX = 786, SY = 271, EMAX = 1.4;
  const swap = (u, a) => [1 - ease(seg(u, a - 0.3, a)), ease(seg(u, a, a + 0.3))];
  const bump = (u, a, b) => { const q = seg(u, a, b); return q <= 0 || q >= 1 ? 0 : Math.sin(Math.PI * q); };

  /* ══════════════ 原子與球棍模型 ══════════════ */
  const EL = {
    C: { col: '#5b666e', rim: '#c3cdd2', txt: '#f6f3ea' },
    H: { col: '#f6f3ea', rim: '#6d7a74', txt: '#0d201a' },
    O: { col: '#ff5d4d', rim: '#5a1612', txt: '#ffffff' }
  };
  function atom(c, x, y, el, r, o) {
    o = o || {}; const E = EL[el], a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (o.glow) W5.glow(c, x, y, r * 2.2, o.glow, o.glowA == null ? 0.45 : o.glowA);
    const g = c.createRadialGradient(x - r * 0.34, y - r * 0.38, r * 0.08, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.32, E.col); g.addColorStop(1, W5.mix(E.col, INK, 0.5));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.lineWidth = 1.6; c.strokeStyle = E.rim; c.stroke();
    const fs = Math.max(18, Math.round(r * 0.95));
    c.font = W5.font(fs, true); c.textAlign = 'center'; c.textBaseline = 'middle';
    if (el !== 'H') { c.lineJoin = 'round'; c.lineWidth = 3.5; c.strokeStyle = 'rgba(11,26,21,0.85)'; c.strokeText(el, x, y + 1); }
    c.fillStyle = E.txt; c.fillText(el, x, y + 1);
    c.restore();
  }
  const bond = (c, x0, y0, x1, y1, o) => C3.bond(c, x0, y0, x1, y1, o);
  /* 分子外暈（反應物藍／生成物橘） */
  function halo(c, x, y, r, col, a) { if (a > 0.02) W5.glow(c, x, y, r, col, 0.16 * a); }

  /* CH₄：C 在中、四個 H 成十字（平面示意）；s 縮放、ang 旋轉 */
  function ch4Pts(x, y, s, ang) {
    const d = 28 * s, pts = [];
    for (let i = 0; i < 4; i++) { const an = ang + Math.PI / 4 + i * Math.PI / 2; pts.push([x + Math.cos(an) * d, y + Math.sin(an) * d]); }
    return pts;
  }
  function ch4(c, x, y, s, ang, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    halo(c, x, y, 62 * s, o.halo || C_REACT, 1);
    if (o.glow) W5.glow(c, x, y, 66 * s, o.glow, o.glowA == null ? 0.5 : o.glowA);
    const H = ch4Pts(x, y, s, ang);
    H.forEach(p => bond(c, x, y, p[0], p[1], { lw: 4.5 * s }));
    H.forEach(p => atom(c, p[0], p[1], 'H', 13 * s));
    atom(c, x, y, 'C', 18 * s);
    c.restore();
  }
  /* O₂：O＝O */
  function o2(c, x, y, s, ang, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    halo(c, x, y, 52 * s, o.halo || C_REACT, 1);
    if (o.glow) W5.glow(c, x, y, 56 * s, o.glow, o.glowA == null ? 0.5 : o.glowA);
    const d = 15 * s, ux = Math.cos(ang) * d, uy = Math.sin(ang) * d;
    bond(c, x - ux, y - uy, x + ux, y + uy, { order: 2, lw: 3.6 * s, gap: 6.5 * s });
    atom(c, x - ux, y - uy, 'O', 17 * s); atom(c, x + ux, y + uy, 'O', 17 * s);
    c.restore();
  }

  /* ══════════════ 第 1 步：2D 彈性碰撞模擬（第一次畫時算好） ══════════════ */
  const SIM_T = 26, FPS = 30;
  const MOLS = [
    { k: 'M', x: 120, y: 170 }, { k: 'M', x: 330, y: 300 }, { k: 'M', x: 505, y: 175 },
    { k: 'O', x: 250, y: 150 }, { k: 'O', x: 420, y: 320 }, { k: 'O', x: 120, y: 320 },
    { k: 'O', x: 380, y: 170 }, { k: 'O', x: 540, y: 330 }
  ];
  let SIM = null;
  function runSim() {
    const n = MOLS.length, dt = 1 / 240, sub = 240 / FPS;
    const B = MOLS.map((m, i) => {
      const an = hash(i * 7.3 + 11) * TAU, sp = 95 + 40 * hash(i * 3.1 + 5);
      return { k: m.k, x: m.x, y: m.y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp,
        r: m.k === 'M' ? 42 : 33, m: m.k === 'M' ? 16 : 32,
        a0: hash(i * 5.7 + 2) * TAU, w: (hash(i * 9.1 + 4) < 0.5 ? -1 : 1) * (0.5 + 0.8 * hash(i * 2.3 + 8)) };
    });
    const frames = [], events = [];
    const steps = Math.ceil(SIM_T * 240);
    for (let st = 0; st <= steps; st++) {
      if (st % sub === 0) frames.push(B.map(b => [b.x, b.y]));
      const t = st * dt;
      B.forEach(b => {
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x - b.r < BOX.x0 && b.vx < 0) b.vx = -b.vx;
        if (b.x + b.r > BOX.x1 && b.vx > 0) b.vx = -b.vx;
        if (b.y - b.r < BOX.y0 && b.vy < 0) b.vy = -b.vy;
        if (b.y + b.r > BOX.y1 && b.vy > 0) b.vy = -b.vy;
      });
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const A = B[i], C = B[j], dx = C.x - A.x, dy = C.y - A.y, d = Math.hypot(dx, dy), rr = A.r + C.r;
        if (d >= rr || d < 1e-6) continue;
        const nx = dx / d, ny = dy / d, vn = (C.vx - A.vx) * nx + (C.vy - A.vy) * ny;
        if (vn >= 0) continue;
        const jj = -2 * vn / (1 / A.m + 1 / C.m);
        A.vx -= jj * nx / A.m; A.vy -= jj * ny / A.m; C.vx += jj * nx / C.m; C.vy += jj * ny / C.m;
        const mo = A.k !== C.k;
        events.push({ t, x: A.x + nx * A.r, y: A.y + ny * A.r, mo, e: Math.min(0.66, Math.max(0.2, 0.12 + (-vn) / 520)) });
      }
    }
    SIM = { B, frames, events, moTimes: events.filter(e => e.mo).map(e => e.t) };
  }
  function simAt(tau) {
    if (!SIM) runSim();
    const f = clamp01(tau / SIM_T) * SIM_T * FPS, i0 = Math.min(SIM.frames.length - 2, Math.floor(f)), q = f - i0;
    const F0 = SIM.frames[i0], F1 = SIM.frames[i0 + 1];
    return SIM.B.map((b, i) => ({ k: b.k, x: lerp(F0[i][0], F1[i][0], q), y: lerp(F0[i][1], F1[i][1], q), ang: b.a0 + b.w * tau }));
  }
  /* 畫氣體分子；o.a 整體透明度、o.hide {x,y,r} 這一圈內淡掉 */
  function drawGas(c, tau, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    simAt(tau).forEach(m => {
      let ma = a;
      if (o.hide) ma *= clamp01((Math.hypot(m.x - o.hide.x, m.y - o.hide.y) - o.hide.r) / 60);
      if (ma <= 0.02) return;
      if (m.k === 'M') ch4(c, m.x, m.y, 1, m.ang, { a: ma }); else o2(c, m.x, m.y, 1, m.ang, { a: ma });
    });
  }
  function ringsAt(c, tau, a) {
    if (a <= 0.02) return;
    SIM.events.forEach(e => {
      const q = (tau - e.t) / 0.55; if (q < 0 || q > 1) return;
      C3.withA(c, a * (1 - q), () => {
        c.save(); c.strokeStyle = e.mo ? '#d9e2dd' : C_DIM; c.lineWidth = 3;
        c.beginPath(); c.arc(e.x, e.y, 8 + 26 * ease(q), 0, TAU); c.stroke(); c.restore();
      });
    });
  }

  /* ══════════════ 瓦斯爐 ══════════════ */
  const PORTS = 11, portX = i => BX - 82 + i * 16.4, PORT_Y = 423;
  function stove(c, a) {
    if (a <= 0.02) return;
    C3.withA(c, a, () => {
      c.save();
      /* 爐面（玻璃面板）＋機身 */
      let g = c.createLinearGradient(0, TOP, 0, TOP + 14); g.addColorStop(0, '#4a5a56'); g.addColorStop(1, '#2c3936');
      c.fillStyle = g; W5.rr(c, 60, TOP, 480, 14, 4); c.fill();
      c.fillStyle = 'rgba(246,243,234,0.28)'; c.fillRect(64, TOP, 472, 2);
      g = c.createLinearGradient(0, TOP + 14, 0, 478); g.addColorStop(0, '#3a4744'); g.addColorStop(1, '#25302d');
      c.fillStyle = g; c.fillRect(70, TOP + 14, 460, 478 - TOP - 14);
      /* 爐架（左右兩支，上緣托鍋的爪） */
      c.strokeStyle = '#2e3638'; c.lineWidth = 9; c.lineCap = 'round';
      [[BX - 150, BX - 108], [BX + 150, BX + 108]].forEach(([x0, x1]) => { c.beginPath(); c.moveTo(x0, TOP); c.lineTo(x0, 400); c.lineTo(x1, 400); c.stroke(); });
      c.strokeStyle = '#5c686b'; c.lineWidth = 4;
      [[BX - 150, BX - 108], [BX + 150, BX + 108]].forEach(([x0, x1]) => { c.beginPath(); c.moveTo(x0, TOP); c.lineTo(x0, 400); c.lineTo(x1, 400); c.stroke(); });
      /* 爐頭座 */
      g = c.createLinearGradient(BX - 66, 0, BX + 66, 0); g.addColorStop(0, '#6e7a7e'); g.addColorStop(0.45, '#aeb8bb'); g.addColorStop(1, '#5d686c');
      c.fillStyle = g; c.beginPath(); c.moveTo(BX - 70, TOP); c.lineTo(BX - 60, 432); c.lineTo(BX + 60, 432); c.lineTo(BX + 70, TOP); c.closePath(); c.fill();
      /* 分火器（側面一排出火孔） */
      g = c.createLinearGradient(BX - 86, 0, BX + 86, 0); g.addColorStop(0, '#76705f'); g.addColorStop(0.45, '#c8bf9f'); g.addColorStop(1, '#6a6556');
      c.fillStyle = g; W5.rr(c, BX - 88, 414, 176, 19, 4); c.fill();
      c.fillStyle = '#2a2d2b';
      for (let i = 0; i < PORTS; i++) W5.rr(c, portX(i) - 3, PORT_Y - 3, 6, 7, 2), c.fill();
      /* 火蓋 */
      g = c.createLinearGradient(0, 403, 0, 415); g.addColorStop(0, '#59626a'); g.addColorStop(1, '#2f363c');
      c.fillStyle = g; W5.rr(c, BX - 76, 404, 152, 11, 5); c.fill();
      c.fillStyle = 'rgba(246,243,234,0.25)'; c.fillRect(BX - 70, 405, 140, 2);
      /* 點火器：白色陶瓷棒＋金屬電極（尖端彎向火蓋） */
      c.fillStyle = '#e8e4d8'; W5.rr(c, IGN.x - 6, 420, 12, TOP - 420, 4); c.fill();
      c.strokeStyle = 'rgba(11,26,21,0.4)'; c.lineWidth = 1.2; c.stroke();
      c.strokeStyle = '#9aa4a8'; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(IGN.x, 421); c.lineTo(IGN.x, IGN.tipY + 3); c.lineTo(IGN.tipX - 6, IGN.tipY); c.stroke();
      c.restore();
    });
  }
  function stoveLabels(c, a) {
    T(c, a, L('爐頭', 'Burner'), BX, 466, C_DIM, 22, 'center', false, 120);
    T(c, a, L('點火器', 'Igniter'), 470, 436, C_DIM, 22, 'left', false, 120);
  }
  /* 藍色瓦斯火焰（從出火孔往外斜上）；lit(i) 0..1 每孔火焰大小 */
  function flames(c, t, lit) {
    for (let i = 0; i < PORTS; i++) {
      const k = lit(i); if (k <= 0.02) continue;
      const x = portX(i), an = lerp(-0.85, 0.85, i / (PORTS - 1)), h = (26 + 6 * Math.sin(i * 1.7)) * k;
      c.save(); c.translate(x, PORT_Y); c.rotate(an);
      C3.flame(c, 0, 2, h, t, { a: k, w: 8, seed: i * 1.9, glowCol: '#4d8dff', outer: 'rgba(77,141,255,0.85)', mid: 'rgba(140,200,255,0.9)', blue: true });
      c.restore();
    }
  }
  /* 電火花：電極尖端 → 火蓋邊緣的鋸齒電弧 */
  function spark(c, k, t) {
    if (k <= 0.02) return;
    const fr = Math.floor(t * 30);
    C3.withA(c, k, () => {
      W5.glow(c, (IGN.tipX + IGN.gapX) / 2, IGN.tipY, 46, '#bfe4ff', 0.8);
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      const pts = [[IGN.tipX - 6, IGN.tipY]];
      for (let i = 1; i < 5; i++) pts.push([lerp(IGN.tipX - 6, IGN.gapX, i / 5), lerp(IGN.tipY, IGN.gapY, i / 5) + (hash(fr * 13 + i) - 0.5) * 12]);
      pts.push([IGN.gapX, IGN.gapY]);
      [['#4dd2ff', 7], ['#ffffff', 3]].forEach(([cl, w]) => {
        c.strokeStyle = cl; c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
      });
      /* 兩三條小枝 */
      c.strokeStyle = '#e6f6ff'; c.lineWidth = 2;
      for (let b = 0; b < 3; b++) {
        const p = pts[1 + b], an = hash(fr * 7 + b) * TAU, l = 8 + 8 * hash(fr * 3 + b);
        c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + Math.cos(an) * l, p[1] + Math.sin(an) * l); c.stroke();
      }
      c.restore();
    });
  }

  /* ══════════════ 熱量波紋（放出，往外散） ══════════════ */
  function heatOut(c, a, x, y, t, angs, r0, len, col) {
    if (a <= 0.02) return;
    col = col || C_EXO;
    C3.withA(c, a, () => {
      c.save(); c.lineCap = 'round';
      angs.forEach((an, i) => {
        for (let w = 0; w < 2; w++) {
          const ph = ((t * 0.9 + i * 0.31 + w * 0.5) % 1 + 1) % 1, al = Math.sin(Math.PI * ph);
          if (al < 0.05) continue;
          const d0 = r0 + ph * len, ux = Math.cos(an), uy = Math.sin(an), px = -uy, py = ux, sl = 26;
          c.globalAlpha = al * Math.min(1, a); c.strokeStyle = col; c.lineWidth = 3;
          c.beginPath();
          for (let q = 0; q <= 12; q++) {
            const s = q / 12, dd = d0 + s * sl, wv = Math.sin(s * TAU * 1.2 + t * 6) * 3.4;
            const xx = x + ux * dd + px * wv, yy = y + uy * dd + py * wv;
            if (q) c.lineTo(xx, yy); else c.moveTo(xx, yy);
          }
          c.stroke();
          const hx = x + ux * (d0 + sl), hy = y + uy * (d0 + sl);
          c.fillStyle = col; c.beginPath(); c.moveTo(hx + ux * 7, hy + uy * 7);
          c.lineTo(hx + px * 6 - ux * 3, hy + py * 6 - uy * 3); c.lineTo(hx - px * 6 - ux * 3, hy - py * 6 - uy * 3); c.closePath(); c.fill();
        }
      });
      c.restore();
    });
  }

  /* ══════════════ 卡片 ══════════════ */
  /* 右上：碰撞能量量條（hits＝[{t, e}]，e 以 Ea＝1 為單位） */
  function meterCard(c, a, hits, u, t) {
    if (a <= 0.02) return;
    C3.panel(c, CARD1.x, CARD1.y, CARD1.w, CARD1.h, { a, bg: 'rgba(11,26,21,0.82)' });
    T(c, a, L('碰撞能量', 'Hit energy'), CARD1.x + 16, CARD1.y + 24, COL.white, 22, 'left', false, 150);
    let i = -1; for (let j = 0; j < hits.length; j++) if (hits[j].t <= u) i = j;
    const prevE = i > 0 ? hits[i - 1].e : 0, h = i >= 0 ? hits[i] : null;
    const v = h ? lerp(prevE, h.e, ease(seg(u, h.t, h.t + 0.35))) : 0;
    const ok = v >= 1;
    const bx = CARD1.x + 16, bw = CARD1.w - 32, by = CARD1.y + 46;
    C3.meterBar(c, bx, by, bw, 22, v / EMAX, ok ? C_EA : C_REACT, { a, ghost: 1 / EMAX });
    T(c, a, 'Ea', bx + 3 + (bw - 6) / EMAX, CARD1.y + 24, C_EA, 22, 'center', true);
    /* 指針（三角形）：指在目前能量 */
    const px = bx + 3 + clamp01(v / EMAX) * (bw - 6), fl = h ? bump(u, h.t, h.t + 0.6) : 0;
    C3.withA(c, a, () => {
      if (fl > 0.02) W5.glow(c, px, by + 11, 30, ok ? C_EA : C_REACT, 0.5 * fl);
      c.save(); c.fillStyle = ok ? C_EA : '#f6f3ea'; c.strokeStyle = INK; c.lineWidth = 2;
      c.beginPath(); c.moveTo(px, by + 25); c.lineTo(px - 8, by + 39); c.lineTo(px + 8, by + 39); c.closePath(); c.fill(); c.stroke(); c.restore();
    });
    if (h) {
      const sa = a * ease(seg(u, h.t + 0.3, h.t + 0.6));
      T(c, sa, ok ? L('≥ Ea → 反應', '≥ Ea → reacts') : L('< Ea → 彈開', '< Ea → bounces off'), bx, CARD1.y + 110, ok ? C_EA : C_DIM, 22, 'left', false, bw);
    }
  }
  /* 右下：本步重點（每行 [中, 英, 色, 出現秒]） */
  function noteCard(c, a, lines, u) {
    if (a <= 0.02) return;
    C3.panel(c, CARD2.x, CARD2.y, CARD2.w, CARD2.h, { a, bg: 'rgba(11,26,21,0.82)' });
    lines.forEach((ln, i) => {
      const la = a * ease(seg(u, ln[3], ln[3] + 0.5));
      T(c, la, L(ln[0], ln[1]), CARD2.x + 14, CARD2.y + 28 + i * 32, ln[2], 22, 'left', false, CARD2.w - 28);
    });
  }
  function zoomPanel(c, a) {
    C3.panel(c, ZOOM.x, ZOOM.y, ZOOM.w, ZOOM.h, { a, bg: '#0d201a', col: W5.rgba(C_EA, 0.55), dash: [8, 6] });
    P(c, a, L('慢動作放大', 'Slow motion'), ZOOM.x + 14, ZOOM.y + 30, C_EA, 22, 'left', false, 190);
  }
  /* 速度線（拖尾） */
  function streaks(c, a, x, y, dir, r, col) {
    if (a <= 0.02) return;
    C3.withA(c, a, () => {
      c.save(); c.strokeStyle = col || '#d9e2dd'; c.lineCap = 'round';
      [-0.5, 0, 0.5].forEach((f, i) => {
        c.lineWidth = 3 - Math.abs(f) * 2;
        const yy = y + f * r * 1.1, x0 = x - dir * (r + 10), x1 = x0 - dir * (34 - Math.abs(f) * 14);
        c.beginPath(); c.moveTo(x0, yy); c.lineTo(x1, yy); c.stroke();
      });
      c.restore();
    });
  }

  /* ══════════════ 舞台 ══════════════ */
  function scene(c, t, o) {
    o = o || {};
    C3.backdrop(c, {});
    stove(c, 1);
    if (o.lit) flames(c, t, o.lit);
    stoveLabels(c, o.lblA == null ? 1 : o.lblA);
  }

  /* ───────── 第 1 步：瓦斯遇到空氣 ───────── */
  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    scene(c, t);
    const ga = ease(seg(u, 0.2, 1.2));
    drawGas(c, u, { a: ga });
    ringsAt(c, u, ga);
    const mo = SIM.events.filter(e => e.mo && e.t <= SIM_T).map(e => ({ t: e.t, e: e.e }));
    meterCard(c, ease(seg(u, 0.6, 1.2)), mo, u, t);
    const nHit = C3.countUntil(SIM.moTimes, u);
    noteCard(c, ease(seg(u, 0.6, 1.2)), [
      ['CH₄＝瓦斯（甲烷）', 'CH₄ = natural gas', C_REACT, 0.8],
      ['O₂＝空氣中的氧氣', 'O₂ = oxygen in air', C_REACT, 1.4],
      ['瓦斯撞氧氣：' + nHit + ' 次', 'Gas hits O₂: ' + nHit, COL.white, 2.2],
      ['燒起來：0 次', 'Catches fire: 0', C_DIM, 3.2]
    ], u);
    C3.stamp(c, L('一直接觸，卻不會燒', 'Touching, no fire'), SX, SY, C_EA, seg(u, 6.6, 7.2), k, 24, 290);
    C3.title(c, k, L('瓦斯遇到空氣', 'Gas meets air'));
    const [f1, f2] = swap(u, 6.2);
    C3.caption(c, k * f1 * ease(seg(u, 0.5, 1.0)), L('瓦斯（甲烷 CH₄）從爐頭冒出來，和空氣中的氧氣 O₂ 一直互相碰撞', 'Gas (methane, CH₄) leaves the burner and keeps hitting the O₂ in the air'), COL.yellow);
    C3.caption(c, k * f2, L('撞了這麼多次都只是彈開：常溫下，瓦斯不會自己燒起來', 'All those hits just bounce off: at room temperature the gas does not light itself'), COL.yellow);
  }

  /* ───────── 第 2 步：撞得不夠用力（慢動作） ───────── */
  const Z2 = [ /* 兩次碰撞：t0 出發、tc 接觸、tr 彈回停住 */
    { t0: 0.8, tc: 3.0, tr: 5.0, e: 0.42 },
    { t0: 5.6, tc: 7.3, tr: 9.4, e: 0.62 }
  ];
  const Z2Y = 262, Z2S = 1.5, MX0 = 160, OX0 = 480, MXC = 268, OXC = 378;   /* 接觸時兩中心距 110 */
  function z2Pos(u) {
    let mx = MX0, ox = OX0, mv = 0, dir = 0;
    for (const z of Z2) {
      if (u < z.t0) break;
      if (u < z.tc) { const q = (u - z.t0) / (z.tc - z.t0); mx = lerp(MX0, MXC, q * q * 0.35 + q * 0.65); ox = lerp(OX0, OXC, q * q * 0.35 + q * 0.65); mv = 1; dir = 1; break; }
      if (u < z.tr) { const q = 1 - Math.pow(1 - (u - z.tc) / (z.tr - z.tc), 2); mx = lerp(MXC, MX0, q); ox = lerp(OXC, OX0, q); mv = 1 - q; dir = -1; break; }
      mx = MX0; ox = OX0;
    }
    /* 停著時也慢慢飄動 */
    mx += 4 * Math.sin(u * 1.3); ox += 4 * Math.sin(u * 1.1 + 1);
    return { mx, ox, mv, dir, my: Z2Y + 5 * Math.sin(u * 0.9), oy: Z2Y + 5 * Math.sin(u * 0.8 + 2) };
  }
  function step2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    scene(c, t);
    drawGas(c, u + 11, { a: 0.6 });
    const za = ease(seg(u, 0, 0.6));
    zoomPanel(c, za);
    const p = z2Pos(u);
    C3.withA(c, za, () => {
      if (p.mv > 0.05) {
        streaks(c, p.mv, p.mx, p.my, p.dir, 62, '#d9e2dd');
        streaks(c, p.mv, p.ox, p.oy, -p.dir, 48, '#d9e2dd');
      }
      ch4(c, p.mx, p.my, Z2S, 0.15 * Math.sin(u * 0.7));
      o2(c, p.ox, p.oy, Z2S, 0.12 * Math.sin(u * 0.6));
      T(c, 1, 'CH₄', p.mx, Z2Y + 92, C_REACT, 24, 'center', true);
      T(c, 1, 'O₂', p.ox, Z2Y + 92, C_REACT, 24, 'center', true);
      Z2.forEach((z, i) => {
        const cx = (MXC + OXC) / 2, rq = seg(u, z.tc, z.tc + 0.7);
        if (rq > 0 && rq < 1) {
          c.save(); c.globalAlpha *= 1 - rq; c.strokeStyle = '#d9e2dd'; c.lineWidth = 4;
          c.beginPath(); c.arc(cx, Z2Y, 14 + 50 * ease(rq), 0, TAU); c.stroke(); c.restore();
        }
        const la = ease(seg(u, z.tc + 0.2, z.tc + 0.6)) * (i === 0 ? 1 - ease(seg(u, 5.3, 5.7)) : 1);
        P(c, la, i === 0 ? L('能量 < Ea：彈開', 'Energy < Ea: bounce') : L('還是 < Ea：彈開', 'Still < Ea: bounce'), cx, 162, C_DIM, 22, 'center', false, 300);
      });
    });
    meterCard(c, 1, Z2.map(z => ({ t: z.tc, e: z.e })), u, t);
    noteCard(c, 1, [
      ['慢動作看一次碰撞', 'One hit, slowed down', COL.white, 0.3],
      ['能量沒有到 Ea', 'Energy below Ea', C_EA, 3.3],
      ['舊的鍵拆不開', 'Old bonds hold', COL.white, 3.9],
      ['→ 彈開，不反應', '→ bounce, no reaction', C_DIM, 4.5]
    ], u);
    C3.stamp(c, L('能量 < Ea：彈開', 'Energy < Ea: bounce'), SX, SY, C_DIM, seg(u, 3.6, 4.2), k, 26, 290);
    C3.title(c, k, L('撞得不夠用力', 'Too gentle a hit'));
    const [f1, f2] = swap(u, 5.4);
    C3.caption(c, k * f1 * ease(seg(u, 0.4, 0.9)), L('慢動作放大一次碰撞：撞擊的能量比活化能 Ea 低', 'One collision in slow motion: the hit has less energy than Ea'), COL.yellow);
    C3.caption(c, k * f2, L('能量 < Ea：舊的化學鍵拆不開，分子只會彈開', 'Energy < Ea: the old bonds cannot break, so the molecules just bounce apart'), COL.yellow);
  }

  /* ───────── 第 3 步：點火：能量 ≥ Ea ───────── */
  const SPARKS = [1.3, 1.75, 2.2, 2.65];
  const sparkK = u => SPARKS.reduce((m, s0) => Math.max(m, bump(u, s0, s0 + 0.2)), 0);
  const HIT3 = 3.7, PAIR = { cx: 452, cy: 338 };
  const litIgn = (u, t0) => i => ease(seg(u, t0 + (PORTS - 1 - i) * 0.2, t0 + (PORTS - 1 - i) * 0.2 + 0.4));
  function step3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    scene(c, t, { lit: litIgn(u, 4.6) });
    drawGas(c, u + 2, { a: 0.85, hide: { x: PAIR.cx, y: PAIR.cy - 10, r: 110 * (1 - ease(seg(u, 5.0, 7.0))) - 60 * ease(seg(u, 5.0, 7.0)) } });
    /* 被火花加熱的一對分子 */
    const en = ease(seg(u, 1.4, 2.8));                       /* 得到能量（發黃光） */
    const rush = seg(u, 2.8, HIT3), rq = rush * rush;
    const gone = ease(seg(u, HIT3 + 0.2, HIT3 + 0.9));
    const sh = en * (1 - rush) * 2.5;
    const mx = lerp(530, PAIR.cx + 37, rq) + sh * Math.sin(t * 40) + (1 - en) * 6 * Math.sin(u * 1.2);
    const my = lerp(268, PAIR.cy, rq) + sh * Math.cos(t * 37);
    const ox = lerp(360, PAIR.cx - 37, rq) + sh * Math.sin(t * 43 + 1);
    const oy = lerp(300, PAIR.cy, rq) + sh * Math.cos(t * 41) + (1 - en) * 5 * Math.sin(u * 1.0);
    const pa = ease(seg(u, 0.3, 0.9)) * (1 - gone);
    if (rush > 0.05 && rush < 1) { streaks(c, pa * 0.9, mx, my, -1, 40, C_EA); streaks(c, pa * 0.9, ox, oy, 1, 32, C_EA); }
    ch4(c, mx, my, 1, 0.3 + u * 0.8 + rq * 3, { a: pa, glow: C_EA, glowA: 0.55 * en });
    o2(c, ox, oy, 1, 1.1 - u * 0.7 - rq * 3, { a: pa, glow: C_EA, glowA: 0.55 * en });
    /* 撞上：大閃光、小火團 */
    const fl = bump(u, HIT3 - 0.05, HIT3 + 0.9);
    C3.flash(c, PAIR.cx, PAIR.cy, fl, C_EA, 46);
    if (u > HIT3) C3.flame(c, PAIR.cx, PAIR.cy + 18, 46 * bump(u, HIT3, HIT3 + 1.4), t, { a: bump(u, HIT3, HIT3 + 1.4), w: 18, seed: 3 });
    P(c, ease(seg(u, HIT3 + 0.2, HIT3 + 0.6)) * (1 - ease(seg(u, 8.6, 9.0))), L('能量 ≥ Ea', 'Energy ≥ Ea'), PAIR.cx, 222, C_EA, 24, 'center', false, 220);
    /* 火花能量往外的光圈（給附近分子能量） */
    SPARKS.forEach(s0 => {
      const q = seg(u, s0, s0 + 0.7); if (q <= 0 || q >= 1) return;
      C3.withA(c, 1 - q, () => { c.save(); c.strokeStyle = C_EA; c.lineWidth = 3; c.beginPath(); c.arc((IGN.tipX + IGN.gapX) / 2, IGN.tipY, 20 + 110 * ease(q), Math.PI * 1.05, Math.PI * 1.95); c.stroke(); c.restore(); });
    });
    spark(c, sparkK(u), t);
    P(c, ease(seg(u, 1.0, 1.4)) * (1 - ease(seg(u, 4.0, 4.4))), L('電火花', 'Spark'), 500, 397, '#bfe4ff', 22, 'center', false, 140);
    meterCard(c, 1, [{ t: 0.6, e: 0.35 }, { t: 2.0, e: 0.5 }, { t: HIT3, e: 1.25 }], u, t);
    noteCard(c, 1, [
      ['點火器打出電火花', 'Igniter makes a spark', '#bfe4ff', 1.4],
      ['附近分子得到能量', 'Molecules gain energy', COL.white, 2.4],
      ['能量 ≥ Ea → 反應', 'Energy ≥ Ea → react', C_EA, 4.0],
      ['瓦斯點著了', 'The gas lights', C_PROD, 6.0]
    ], u);
    C3.stamp(c, L('能量 ≥ Ea：點著了', 'Energy ≥ Ea: it lights'), SX, SY, C_EA, seg(u, 7.0, 7.6), k, 26, 290);
    C3.title(c, k, L('點火：能量 ≥ Ea', 'Spark: energy ≥ Ea'));
    const [f1, f2] = swap(u, 4.0);
    C3.caption(c, k * f1 * ease(seg(u, 0.4, 0.9)), L('點火器在電極和爐頭之間打出電火花，火花附近的分子得到很多能量', 'The igniter sparks; molecules near the spark gain a lot of energy'), COL.yellow);
    C3.caption(c, k * f2, L('撞擊能量 ≥ Ea：這次一撞就反應，瓦斯點著了', 'Hit energy ≥ Ea: this time the hit reacts, and the gas lights'), COL.yellow);
  }

  /* ───────── 第 4 步：舊鍵斷、新鍵成（慢動作） ───────── */
  /* 原子：起點 p0（反應物）→ 接近 p1（撞上時）→ 散開 p2 → 新位置 p3；arc＝重組路線的二次曲線控制點 */
  const DX1 = 100, DXO = -95, DYO = 30;
  const C0 = [170, 265];
  const H0 = ch4Pts(C0[0], C0[1], 1.2, 0);                       /* 右下、左下、左上、右上 */
  const OA0 = [[430, 185], [466, 185]], OB0 = [[430, 345], [466, 345]];
  const W1 = [405, 192], W2 = [405, 338];
  const hW = (O, up) => [-0.91, 0.91].map(da => { const an = (up ? Math.PI / 2 : -Math.PI / 2) + da; return [O[0] + Math.cos(an) * 30, O[1] + Math.sin(an) * 30]; });
  const W1H = hW(W1, true), W2H = hW(W2, false);
  function mkAtom(el, p0, d1, p3, arc) {
    const p1 = [p0[0] + d1[0], p0[1] + d1[1]];
    return { el, p0, p1, p3, arc };
  }
  const CENTER = [315, 265];
  const ATOMS = [
    mkAtom('C', C0, [DX1, 0], [268, 265]),
    mkAtom('H', H0[3], [DX1, 0], W1H[1]),                         /* 右上 H → 上方水 */
    mkAtom('H', H0[2], [DX1, 0], W1H[0], [292, 128]),             /* 左上 H 繞上方弧線 → 上方水 */
    mkAtom('H', H0[0], [DX1, 0], W2H[1]),                         /* 右下 H → 下方水 */
    mkAtom('H', H0[1], [DX1, 0], W2H[0], [292, 402]),             /* 左下 H 繞下方弧線 → 下方水 */
    mkAtom('O', OA0[0], [DXO, DYO], [268, 219]),                  /* O₂(上) 的左 O → CO₂ 上 */
    mkAtom('O', OA0[1], [DXO, DYO], W1),                          /* O₂(上) 的右 O → 上方水 */
    mkAtom('O', OB0[0], [DXO, -DYO], [268, 311]),                 /* O₂(下) 的左 O → CO₂ 下 */
    mkAtom('O', OB0[1], [DXO, -DYO], W2)                          /* O₂(下) 的右 O → 下方水 */
  ];
  const RAD = { C: 22, H: 15, O: 20 };
  const OLD = [[0, 1], [0, 2], [0, 3], [0, 4], [5, 6, 2], [7, 8, 2]];
  const NEW = [[0, 5, 2], [0, 7, 2], [6, 1], [6, 2], [8, 3], [8, 4]];
  const T4 = { go: 0.8, hit: 2.4, brk0: 2.8, brk1: 4.0, mv0: 4.4, mv1: 6.6, heat0: 6.4, heat1: 8.8, zOut0: 8.4, zOut1: 8.9 };
  function atomPos(A, u) {
    const ap = ease(seg(u, T4.go, T4.hit));
    let x = lerp(A.p0[0], A.p1[0], ap), y = lerp(A.p0[1], A.p1[1], ap);
    const ex = ease(seg(u, T4.brk0, T4.brk1)) * (1 - ease(seg(u, T4.mv0, T4.mv1)));
    const p2 = [CENTER[0] + (A.p1[0] - CENTER[0]) * 1.3, CENTER[1] + (A.p1[1] - CENTER[1]) * 1.3];
    if (u >= T4.mv0) {
      const q = ease(seg(u, T4.mv0, T4.mv1)), a0 = p2;
      if (A.arc) { const m = 1 - q; x = m * m * a0[0] + 2 * m * q * A.arc[0] + q * q * A.p3[0]; y = m * m * a0[1] + 2 * m * q * A.arc[1] + q * q * A.p3[1]; }
      else { x = lerp(a0[0], A.p3[0], q); y = lerp(a0[1], A.p3[1], q); }
    } else if (ex > 0) { x = lerp(x, p2[0], ex); y = lerp(y, p2[1], ex); }
    /* 鍵斷開時的抖動 */
    const jg = bump(u, T4.brk0 - 0.3, T4.brk1 + 0.2) * 3;
    return [x + jg * Math.sin(u * 47 + A.p0[0]), y + jg * Math.cos(u * 43 + A.p0[1])];
  }
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    scene(c, t, { lit: () => 1 });
    drawGas(c, u + 4, { a: 0.85 });
    /* 末段：連鎖（火焰附近一處接一處閃光） */
    const CH = [[392, 372], [318, 358], [250, 372], [206, 382], [356, 330], [278, 326], [432, 352]];
    const chT = i => 9.0 + i * 0.42;
    CH.forEach((p, i) => {
      const q = bump(u, chT(i), chT(i) + 0.8); if (q <= 0) return;
      C3.flash(c, p[0], p[1], q, C_EA, 30);
      heatOut(c, q, p[0], p[1], t, [-2.3, -1.57, -0.84], 18, 30);
    });
    /* 放大窗 */
    const za = ease(seg(u, 0, 0.5)) * (1 - ease(seg(u, T4.zOut0, T4.zOut1)));
    if (za > 0.02) {
      zoomPanel(c, za);
      C3.withA(c, za, () => {
        P(c, 1, 'CH₄ ＋ 2O₂ → CO₂ ＋ 2H₂O', 588, ZOOM.y + 30, COL.white, 22, 'right', true, 370);
        const pos = ATOMS.map(A => atomPos(A, u));
        const reactA = 1 - ease(seg(u, T4.brk0, T4.brk1)), prodA = ease(seg(u, T4.mv1 - 0.6, T4.mv1));
        /* 外暈：反應物藍 → 生成物橘 */
        if (reactA > 0.02) {
          halo(c, pos[0][0], pos[0][1], 78, C_REACT, reactA);
          halo(c, (pos[5][0] + pos[6][0]) / 2, (pos[5][1] + pos[6][1]) / 2, 62, C_REACT, reactA);
          halo(c, (pos[7][0] + pos[8][0]) / 2, (pos[7][1] + pos[8][1]) / 2, 62, C_REACT, reactA);
        }
        if (prodA > 0.02) {
          halo(c, 268, 265, 84, C_PROD, prodA * 1.3); halo(c, W1[0], W1[1] + 10, 62, C_PROD, prodA * 1.3); halo(c, W2[0], W2[1] - 10, 62, C_PROD, prodA * 1.3);
        }
        /* 舊鍵：斷開（閃一下變虛線消失） */
        const brk = seg(u, T4.brk0, T4.brk1);
        OLD.forEach((b, i) => {
          const tb = T4.brk0 + i * 0.16, q = seg(u, tb, tb + 0.5), ba = 1 - q;
          if (ba <= 0.02) return;
          const A = pos[b[0]], B = pos[b[1]], fl = bump(u, tb - 0.15, tb + 0.35);
          bond(c, A[0], A[1], B[0], B[1], { order: b[2] || 1, lw: 5, gap: 8, a: ba, col: fl > 0.1 ? '#fff6c8' : '#d9e2dd', dash: q > 0 ? [6, 6] : null });
          if (fl > 0.05) C3.flash(c, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, fl, C_EA, 16);
        });
        /* 新鍵：形成（亮白發光） */
        NEW.forEach((b, i) => {
          const tb = T4.mv1 - 0.5 + i * 0.12, q = ease(seg(u, tb, tb + 0.4));
          if (q <= 0.02) return;
          const A = pos[b[0]], B = pos[b[1]], gl = bump(u, tb, tb + 1.0);
          if (gl > 0.05) W5.glow(c, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 26, '#ffffff', 0.55 * gl);
          bond(c, A[0], A[1], B[0], B[1], { order: b[2] || 1, lw: 5, gap: 8, a: q });
        });
        /* 原子 */
        ATOMS.forEach((A, i) => atom(c, pos[i][0], pos[i][1], A.el, RAD[A.el], { glow: brk > 0 && brk < 1 ? C_EA : null, glowA: 0.35 * bump(u, T4.brk0, T4.mv0) }));
        /* 撞上的閃光 */
        C3.flash(c, CENTER[0], CENTER[1], bump(u, T4.hit - 0.1, T4.hit + 0.7), C_EA, 50);
        /* 名稱標籤 */
        const ra = ease(seg(u, 0.3, 0.8)) * (1 - ease(seg(u, T4.go, T4.go + 0.4)));
        T(c, ra, 'CH₄', C0[0], C0[1] + 76, C_REACT, 24, 'center', true);
        T(c, ra, 'O₂', 520, OA0[0][1], C_REACT, 24, 'left', true);
        T(c, ra, 'O₂', 520, OB0[0][1], C_REACT, 24, 'left', true);
        T(c, prodA, 'CO₂', 230, 265, C_PROD, 24, 'right', true);
        T(c, prodA, 'H₂O', 450, W1[1] + 12, C_PROD, 24, 'left', true);
        T(c, prodA, 'H₂O', 450, W2[1] - 12, C_PROD, 24, 'left', true);
        /* 階段字籤 */
        const b1 = ease(seg(u, T4.brk0 + 0.35, T4.brk0 + 0.6)) * (1 - ease(seg(u, T4.mv0 + 0.4, T4.mv0 + 0.7)));
        const b2 = ease(seg(u, T4.mv1 - 0.4, T4.mv1));
        P(c, ease(seg(u, T4.hit, T4.hit + 0.3)) * (1 - ease(seg(u, T4.brk0, T4.brk0 + 0.3))), L('能量 ≥ Ea', 'Energy ≥ Ea'), 54, 376, C_EA, 22, 'left', false, 220);
        P(c, b1, L('舊鍵斷開', 'Old bonds break'), 54, 376, C_EA, 22, 'left', false, 220);
        P(c, b2 * (1 - ease(seg(u, T4.heat0 + 0.5, T4.heat0 + 0.8))), L('新鍵形成', 'New bonds form'), 54, 376, COL.white, 22, 'left', false, 220);
        /* 放出熱 */
        const ha = ease(seg(u, T4.heat0, T4.heat0 + 0.4));
        heatOut(c, ha, 268, 265, t, [Math.PI * 0.8, Math.PI * 1.2], 64, 30);
        heatOut(c, ha, W1[0], W1[1], t, [-0.3, -0.65], 34, 24);
        heatOut(c, ha, W2[0], W2[1], t, [0.35, 0.8], 34, 24);
        P(c, ease(seg(u, T4.heat0 + 0.85, T4.heat0 + 1.15)), L('放出熱', 'Heat out'), 54, 376, C_EXO, 22, 'left', false, 220);
      });
    }
    meterCard(c, 1, [{ t: T4.hit, e: 1.3 }].concat(CH.map((p, i) => ({ t: chT(i), e: 1.1 + 0.2 * hash(i * 3.3 + 1) }))), u, t);
    noteCard(c, 1, [
      ['舊鍵斷開', 'Old bonds break', C_EA, 2.9],
      ['原子重新組合', 'Atoms regroup', COL.white, 4.6],
      ['新鍵形成、放出熱', 'New bonds, heat out', C_EXO, 6.6],
      ['熱讓旁邊分子 ≥ Ea', 'Heat lifts others ≥ Ea', C_EA, 9.0]
    ], u);
    C3.stamp(c, L('連鎖反應：火焰持續', 'Chain: flame stays lit'), SX, SY, C_PROD, seg(u, 10.0, 10.6), k, 24, 290);
    C3.title(c, k, L('舊鍵斷、新鍵成', 'Old bonds break, new bonds form'));
    const [f1, f2] = swap(u, T4.mv0), f3 = ease(seg(u, 8.7, 9.0));
    C3.caption(c, k * f1 * ease(seg(u, 0.4, 0.9)), L('能量 ≥ Ea 的碰撞：CH₄ 和 O₂ 的舊鍵斷開', 'A hit with energy ≥ Ea: the old bonds in CH₄ and O₂ break'), COL.yellow);
    C3.caption(c, k * f2 * (1 - ease(seg(u, 8.4, 8.7))), L('原子重新組合成 CO₂ 和 H₂O，形成新鍵時放出熱', 'The atoms regroup into CO₂ and H₂O; forming the new bonds gives out heat'), COL.yellow);
    C3.caption(c, k * f3, L('放出的熱讓旁邊的分子也撞到 ≥ Ea：一個接一個反應，火焰就一直燒', 'That heat pushes nearby hits to ≥ Ea: one reaction sets off the next'), COL.yellow);
  }

  W5.register('ea', {
    canvas: 'cvs-ea',
    steps: STEPS,
    draw(c, s) {
      if (!SIM) runSim();
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
