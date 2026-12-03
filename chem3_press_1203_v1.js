/* ==================================================================
   chem3_press_1203_v1.js ｜ 壓力：壓縮體積，平衡往氣體分子數少的一邊（cvs-press，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。本檔不改共用庫，額外的輔助函式都寫在檔內。
   畫面：左大半＝側視透明密封針筒（C3.syringe：左端封口、活塞＋推桿＋推板，器具自己移動、不畫手），
         筒內 NO₂（紅棕）與 N₂O₄（淡藍白＝無色）分子熱運動、碰壁反彈；筒內疊半透明紅棕色＝NO₂ 濃度（個數 ÷ 體積）。
         右側儀表板：反應式「2NO₂ ⇌ 1N₂O₄」與「2 個氣體分子 ⇌ 1 個」、體積（數字＋量條）、氣體分子總數（計數器）
         ＋ NO₂／N₂O₄ 個數、顏色（NO₂ 濃度，色塊＋量條，黃色虛線＝一開始的濃度）、本步「結合」「分解」次數。
   四步（steps [11,11,11,12]）：
     1 針筒裡的平衡 — 活塞停在原位；10 個 NO₂ ＋ 3 個 N₂O₄＝13 個分子；每隔約 2.8 秒同一瞬間有一對 NO₂ 結合（青閃光）、
       另一個 N₂O₄ 分解（珊瑚閃光），結合 3 次＝分解 3 次，總數維持 13、顏色 ×1.0 不變；左下圖例「NO₂ 紅棕色／N₂O₄ 無色」。
     2 瞬間壓縮：變深 — 推桿上方出現推進箭頭，活塞 0.8 秒內推到一半（體積 1→½）；同樣 13 個分子擠進一半空間，
       NO₂ 濃度 ×1.0→×2.0、顏色瞬間變深；原位置留黃色虛線「原來的位置」；大字籤「體積 ½ → 濃度 ×2」＋「分子總數不變：仍是 13 個」。
     3 平衡向右：微降 — 壓縮後結合變多：本步結合 5 次、分解 3 次（多次青色閃光），NO₂ 10→6、N₂O₄ 3→5、
       總數 13→11（只減不增）；顏色 ×2.0→×1.2，退淡一點但仍比一開始（×1.0 虛線）深；左下天平式 ⇌ 向右傾＋「朝氣體分子數少的一邊（右）」。
     4 拔出活塞：向左 — 推桿右方出現拉出箭頭，活塞拉回原位（體積 ½→1），濃度瞬間 ×1.2→×0.6、顏色變淺；
       接著分解變多：本步分解 4 次、結合 2 次，NO₂ 6→10、N₂O₄ 5→3、總數 11→13，顏色微微加深回 ×1.0；
       ⇌ 向左傾＋「減壓：往氣體分子數多的一邊（左）」。
   【示意／簡化（黃區）】
     ① 針筒內只畫 16 個「NO₂ 當量」（10 NO₂＋3 N₂O₄＝13 個分子；規格建議約 8＋4，改成 10＋3 是為了讓第 3 步總數減 2 後
        NO₂ 濃度（6÷½＝12）仍高於一開始（10÷1），顏色才會「退淡但仍比一開始深」）；分子大小、速度、針筒大小皆放大示意。
     ② 平衡移動量刻意放大：依同一個平衡常數計算，體積減半後新平衡約 NO₂ 8.1 個、總數約 12（畫面取 NO₂ 6、總數 11）；
        拉回後再回到 10＋3。分子個數、總數變化量（13→11→13）皆為示意，真實移動量比畫面小（頁面 note 只講方向）。
     ③ 顏色＝NO₂ 個數 ÷ 體積 的線性示意（半透明疊加），不是真實吸光度；「濃度 ×2.0」等倍率以第 1 步濃度為 ×1.0；
        N₂O₄ 畫成淡藍白小分子表示「無色」。
     ④ 時間大幅壓縮與重排：壓縮／拉回各在 0.8 秒內完成；第 2 步壓縮後刻意不畫反應（把平衡移動留到第 3 步看），
        真實情況壓縮後平衡立刻開始移動；第 1 步每次「結合」與「分解」安排在同一瞬間，讓總數完全不跳動（真實是統計上相等）；
        第 3、4 步的結合／分解次數（5：3、2：4）與發生時刻皆為示意。
     ⑤ 筒內分子碰壁反彈；活塞移動時靠近活塞的分子被「彈回」來（摺疊式反射），未畫氣體受壓升溫等細節（視為等溫）。
     ⑥ 結合時兩個 NO₂ 會被「拉向」碰撞點、分解前 N₂O₄ 抖動，用來讓事件看得清楚；分子為平面示意，鍵長、原子大小不按真實比例。
     ⑦ 頁面的手壓活塞改畫成推桿自己移動（全課不畫手）。
   draw 為時間純函式（只看 s.n / s.u / s.t / s.k）；所有結合／分解事件與粒子軌跡在載入時依固定規則排定（W5.hash 決定）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const STEPS = [11, 11, 11, 12], B = [0, 11, 22, 33, 45];

  /* ── 版面 ── */
  const SX0 = 50, SLEN = 340, SCY = 290, SDIA = 200, ROD = 185;     /* 針筒 */
  const SY0 = SCY - SDIA / 2, SY1 = SCY + SDIA / 2;
  const GL = 320, PX_FULL = SX0 + 3 + GL;                          /* 活塞位置（氣體長 320 → 160） */
  const BY0 = SY0 + 26, BY1 = SY1 - 26, BX0 = SX0 + 32;             /* 分子活動範圍（右界隨活塞） */
  const DX0 = 616, DY0 = 88, DW = 328, DH = 380;                    /* 右側儀表板 */
  const N0 = 10, NP = 16, R_NO2 = 10, R_N2O4 = 9;
  const APPROACH = 0.85, SHAKE = 0.55;
  const NO2TXT = '#ff9a5e';

  /* ── 活塞與體積（全域時間的純函式）── */
  const PUSH = [B[1] + 1.6, B[1] + 2.4], PULL = [B[3] + 1.2, B[3] + 2.0];
  function vol(t) {   /* 體積比例 1 → ½ → 1 */
    if (t < PUSH[0]) return 1;
    if (t < PUSH[1]) return lerp(1, 0.5, ease(seg(t, PUSH[0], PUSH[1])));
    if (t < PULL[0]) return 0.5;
    return lerp(0.5, 1, ease(seg(t, PULL[0], PULL[1])));
  }
  const pistonX = t => SX0 + 3 + GL * vol(t);
  const boxAt = t => [BX0, BY0, pistonX(t) - 32, BY1];
  const pistonPos = px => (px - SX0 - 10) / (SLEN - 24);

  /* ── 事件時間表 ── */
  const EV = [];
  [2.4, 5.2, 8.0].forEach(u => { EV.push({ t: B[0] + u, ty: 'M' }); EV.push({ t: B[0] + u, ty: 'S' }); });   /* 第 1 步：同時一對 */
  [[1.0, 'M'], [2.8, 'M'], [2.8, 'S'], [4.4, 'M'], [6.0, 'M'], [6.0, 'S'], [7.8, 'M'], [7.8, 'S']]
    .forEach(p => EV.push({ t: B[2] + p[0], ty: p[1] }));                                                /* 第 3 步：結合 5、分解 3 */
  [[3.0, 'S'], [4.8, 'S'], [4.8, 'M'], [6.6, 'S'], [8.4, 'S'], [8.4, 'M']]
    .forEach(p => EV.push({ t: B[3] + p[0], ty: p[1] }));                                                /* 第 4 步：分解 4、結合 2 */
  EV.sort((a, b) => a.t - b.t || (a.ty === 'M' ? -1 : 1));

  /* ── 粒子：16 個「NO₂ 當量」；0–5 一開始兩兩組成 3 個 N₂O₄，6–15 是 10 個 NO₂ ── */
  const PT = [], MOL = [];
  const free = (sg, t) => C3.driftPos(sg, t, boxAt(t));
  const molPos = (m, t) => C3.driftPos(m.sg, t, boxAt(t));
  const molAng = (m, t) => m.ang0 + m.spin * (t - m.t0);
  const lastSeg = i => PT[i].segs[PT[i].segs.length - 1];
  /* 13 個分子的起點：5×3 格點（取 13 格）加確定性抖動 */
  const SLOT = [0, 2, 4, 6, 8, 10, 12, 14, 1, 3, 5, 7, 9];
  const slotXY = (k, sd) => {
    const gx = k % 5, gy = Math.floor(k / 5);
    return [lerp(BX0 + 18, PX_FULL - 42, (gx + 0.35 * hash(sd * 3.1 + 1)) / 4.35), lerp(BY0 + 14, BY1 - 14, (gy + 0.4 * hash(sd * 5.3 + 2)) / 2.4)];
  };
  for (let i = 0; i < NP; i++) {
    const an = hash(i * 7.7 + 3) * TAU, sp = 60 + 24 * hash(i * 9.1 + 4);
    const segs = [];
    if (i >= 6) { const p = slotXY(SLOT[i - 3], i); segs.push({ t0: -1, t1: Infinity, x0: p[0], y0: p[1], vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, b: 0 }); }
    PT.push({ segs, phase: hash(i * 2.9 + 5) * TAU, spin: (hash(i * 4.4 + 6) - 0.5) * 2.4 });
  }
  for (let m = 0; m < 3; m++) {
    const p = slotXY(SLOT[m], 40 + m), an = hash(m * 6.1 + 8) * TAU, sp = 34 + 10 * hash(m * 2.7 + 9);
    MOL.push({ id: m, i: 2 * m, j: 2 * m + 1, t0: -100, t1: Infinity, M: { x: p[0], y: p[1] }, ang0: hash(m * 1.7 + 3) * TAU,
      spin: (hash(m * 5.5 + 9) - 0.5) * 1.2, sg: { t0: -1, x0: p[0], y0: p[1], vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, b: 0 } });
  }

  EV.forEach((ev, n) => {
    const te = ev.t, bx = boxAt(te);
    if (ev.ty === 'M') {
      const cand = [];
      for (let i = 0; i < NP; i++) { const sg = lastSeg(i); if (sg && sg.t1 === Infinity && !sg.mol && sg.t0 <= te - APPROACH - 0.35) cand.push(i); }
      let best = null, bd = Infinity;
      for (let a = 0; a < cand.length; a++) for (let b = a + 1; b < cand.length; b++) {
        const pa = free(lastSeg(cand[a]), te), pb = free(lastSeg(cand[b]), te), d = Math.hypot(pa.x - pb.x, pa.y - pb.y) + hash(n * 3.7 + a * 1.3 + b) * 12;
        if (d < bd) { bd = d; best = [cand[a], cand[b], pa, pb]; }
      }
      if (!best) return;
      const [i, j, pa, pb] = best;
      const M = { x: Math.min(bx[2] - 12, Math.max(bx[0] + 12, (pa.x + pb.x) / 2)), y: Math.min(bx[3] - 10, Math.max(bx[1] + 10, (pa.y + pb.y) / 2)) };
      const si = lastSeg(i), sj = lastSeg(j);
      si.t1 = te; sj.t1 = te; si.M = M; sj.M = M;
      let vx = (si.vx + sj.vx) / 2, vy = (si.vy + sj.vy) / 2; const sp = Math.hypot(vx, vy) || 1, want = 34 + 10 * hash(n * 1.9 + 7);
      if (sp < 1e-3) { vx = want; vy = 0; } else { vx = vx / sp * want; vy = vy / sp * want; }
      const m = { id: MOL.length, i, j, t0: te, t1: Infinity, M, ang0: Math.atan2(pb.y - pa.y, pb.x - pa.x), spin: (hash(n * 5.5 + 9) - 0.5) * 1.2,
        sg: { t0: te, x0: M.x, y0: M.y, vx, vy, b: 0 } };
      si.mol = m; sj.mol = m; MOL.push(m);
      ev.x = M.x; ev.y = M.y; ev.mol = m;
    } else {
      let best = null;
      MOL.forEach(m => { if (m.t1 === Infinity && m.t0 <= te - 1.6 && (!best || m.t0 < best.t0)) best = m; });
      if (!best) return;
      const Q = molPos(best, te), an = molAng(best, te), ux = Math.cos(an), uy = Math.sin(an);
      best.t1 = te;
      const sp = 66 + 14 * hash(n * 2.3 + 1);
      [[best.i, 1], [best.j, -1]].forEach(([k, sgn]) => {
        PT[k].segs.push({ t0: te, t1: Infinity, x0: Q.x + sgn * ux * 12, y0: Q.y + sgn * uy * 12,
          vx: sgn * ux * sp + best.sg.vx * 0.5, vy: sgn * uy * sp + best.sg.vy * 0.5, b: 22 });
      });
      ev.x = Q.x; ev.y = Q.y; ev.mol = best;
    }
  });
  const MT = EV.filter(e => e.ty === 'M' && e.mol).map(e => e.t);
  const ST = EV.filter(e => e.ty === 'S' && e.mol).map(e => e.t);
  const NO2_EV = EV.filter(e => e.mol).map(e => [e.t, e.ty === 'M' ? -2 : 2]);
  const nNO2 = t => N0 - 2 * C3.countUntil(MT, t) + 2 * C3.countUntil(ST, t);
  const nN2O4 = t => 3 + C3.countUntil(MT, t) - C3.countUntil(ST, t);
  const smNO2 = t => N0 + C3.smoothSteps(NO2_EV, t, 0.5);
  const relConc = t => smNO2(t) / vol(t) / N0;                 /* 以第 1 步為 ×1.0 */
  const flashK = (times, t, dur) => 1 - clamp01(C3.sinceLast(times, t) / (dur || 0.5));
  const inStep = (times, n, t) => { let k = 0; for (const x of times) if (x >= B[n - 1] && x <= t) k++; return k; };
  /* 總數改變的時刻（同時一對結合＋分解不算） */
  const NET_T = (() => { const m = {}; EV.forEach(e => { if (e.mol) m[e.t] = (m[e.t] || 0) + (e.ty === 'M' ? -1 : 1); }); return Object.keys(m).filter(k => m[k] !== 0).map(Number); })();

  /* ── 筒內分子 ── */
  function particles(c, t) {
    MOL.forEach(m => {
      if (t < m.t0 - 0.02 || t >= m.t1) return;
      const p = molPos(m, t), age = t - m.t0;
      let x = p.x, y = p.y, glow = null, gA = 0;
      const pre = m.t1 === Infinity ? 0 : seg(t, m.t1 - SHAKE, m.t1);
      if (pre > 0) { x += Math.sin(t * 71) * 3.2 * pre; y += Math.cos(t * 63) * 2.4 * pre; glow = COL.rev; gA = 0.55 * pre; }
      const sc = 1 + 0.28 * Math.sin(Math.PI * seg(age, 0, 0.45)), a = seg(age, -0.02, 0.1) * (1 - seg(t, m.t1 - 0.06, m.t1));
      C3.n2o4(c, x, y, R_N2O4 * sc, molAng(m, t), { a, glow, glowA: gA, glowR: 4 });
    });
    for (let i = 0; i < NP; i++) {
      const p = PT[i];
      let sg = null;
      for (const g of p.segs) if (t >= g.t0 && t < g.t1) { sg = g; break; }
      if (!sg) continue;
      let q = free(sg, t), a = sg.t0 < 0 ? 1 : clamp01((t - sg.t0) / 0.1), glow = null, gA = 0;
      if (sg.M) {
        const k = seg(t, sg.t1 - APPROACH, sg.t1);
        if (k > 0) { const e = ease(k); q = { x: lerp(q.x, sg.M.x, e), y: lerp(q.y, sg.M.y, e) }; glow = COL.fwd; gA = 0.5 * k; }
        a *= 1 - seg(t, sg.t1 - 0.08, sg.t1);
      }
      if (sg.b && t - sg.t0 < 0.6) { glow = COL.rev; gA = 0.5 * (1 - (t - sg.t0) / 0.6); }
      C3.no2(c, q.x, q.y, R_NO2, p.phase + p.spin * t, { a, glow, glowA: gA, glowR: 3 });
    }
    EV.forEach(e => {
      if (!e.mol) return; const age = t - e.t; if (age < -0.08 || age > 0.6) return;
      const fl = age < 0.06 ? clamp01((age + 0.08) / 0.14) : 1 - seg(age, 0.06, 0.6);
      C3.flash(c, e.x, e.y, fl, e.ty === 'M' ? COL.fwd : COL.rev, 24);
    });
  }

  /* ── 左：針筒 ── */
  function syringeScene(c, s, o) {
    o = o || {};
    const t = s.t, px = pistonX(t);
    const g = C3.syringe(c, SX0, SCY, SLEN, SDIA, { pos: pistonPos(px), gas: C3.no2Tint(relConc(t) / 2, 0.82), rod: ROD });
    c.save(); c.beginPath(); c.rect(SX0 + 3, SY0 + 3, px - SX0 - 9, SDIA - 6); c.clip();
    for (let i = 0; i < 3; i++) {   /* 氣體中淡淡的流動光紋 */
      const bx = SX0 + ((t * 30 + i * 170) % 520) - 120;
      const lg = c.createLinearGradient(bx, 0, bx + 100, 0);
      lg.addColorStop(0, 'rgba(255,220,190,0)'); lg.addColorStop(0.5, 'rgba(255,220,190,0.06)'); lg.addColorStop(1, 'rgba(255,220,190,0)');
      c.fillStyle = lg; c.fillRect(bx, SY0, 100, SDIA);
    }
    particles(c, t);
    c.restore();
    /* 原來的位置（虛線） */
    if (o.ghost > 0.02) C3.withA(c, o.ghost, () => {
      c.save(); c.setLineDash([8, 6]); c.lineWidth = 3; c.strokeStyle = COL.eq;
      c.beginPath(); c.moveTo(PX_FULL, SY0 - 8); c.lineTo(PX_FULL, SY1 + 8); c.stroke(); c.restore();
    });
    return g;
  }
  /* 推／拉箭頭（在針筒上方，與推板同向移動） */
  function moveArrow(c, a, dir, k, t) {
    if (a <= 0.02) return;
    const y = SY0 - 34, x0 = dir < 0 ? 590 : 430, x1 = dir < 0 ? 430 : 590, j = 4 * Math.sin(t * 9);
    C3.oneArrow(c, x0 + j, y, x1 + j, y, COL.eq, { k, a, lw: 8, glow: 0.4 });
  }

  /* ── 右：儀表板 ── */
  const fmtV = v => Math.abs(v - 1) < 0.004 ? '1' : Math.abs(v - 0.5) < 0.004 ? '½' : v.toFixed(2);
  function dash(c, s, o) {
    o = o || {};
    const t = s.t, n = s.n;
    C3.panel(c, DX0, DY0, DW, DH, { a: 1, bg: 'rgba(11,26,21,0.74)' });
    const cx = DX0 + DW / 2, xl = DX0 + 16, xr = DX0 + DW - 16;
    P(c, 1, '2NO₂ ⇌ 1N₂O₄', cx, 118, COL.white, 24, 'center', true, DW - 24);
    T(c, 1, L('2 個氣體分子 ⇌ 1 個', '2 gas molecules ⇌ 1'), cx, 156, COL.eq, 22, 'center', false, DW - 28);
    /* 體積 */
    const v = vol(t), vMov = clamp01(1 - Math.abs(t - (t < B[3] ? (PUSH[0] + PUSH[1]) / 2 : (PULL[0] + PULL[1]) / 2)) / 1.0);
    if (vMov > 0.01) C3.withA(c, vMov, () => W5.glow(c, cx, 206, 150, COL.water, 0.32));
    T(c, 1, L('體積', 'Volume'), xl, 192, COL.water, 22, 'left');
    const vs = fmtV(v); T(c, 1, vs, xr, 192, COL.white, vs === '½' ? 34 : 30, 'right', vs !== '½');
    C3.meterBar(c, xl, 212, DW - 32, 20, v, COL.water, { ghost: 1 });
    /* 總數 */
    const fN = flashK(NET_T, t, 0.6), tot = nNO2(t) + nN2O4(t);
    C3.counter(c, xl, 268, DW - 32, L('氣體分子總數', 'Gas molecules'), tot, COL.eq, { a: 1, size: 28, h: 48, unit: L('個', ''), flash: fN });
    const ry = 314;
    C3.no2(c, xl + 14, ry, 8, -Math.PI / 2 + 0.3 * Math.sin(t * 1.7), {});
    T(c, 1, 'NO₂', xl + 36, ry, NO2TXT, 22, 'left', true);
    T(c, 1, String(nNO2(t)), xl + 122, ry, COL.white, 24, 'right', true);
    C3.n2o4(c, xl + 168, ry, 7, 0.3 * Math.sin(t * 1.3), {});
    T(c, 1, 'N₂O₄', xl + 194, ry, COL.N2O4, 22, 'left', true);
    T(c, 1, String(nN2O4(t)), xr, ry, COL.white, 24, 'right', true);
    /* 顏色（NO₂ 濃度） */
    const rc = relConc(t);
    if (vMov > 0.01) C3.withA(c, vMov, () => W5.glow(c, cx, 374, 150, COL.NO2gas, 0.35));
    T(c, 1, L('顏色（NO₂ 濃度）', 'Color (NO₂ conc.)'), xl, 354, NO2TXT, 22, 'left', false, 210);
    T(c, 1, '×' + rc.toFixed(1), xr, 354, COL.white, 28, 'right', true);
    c.save(); c.fillStyle = '#e8eef0'; W5.rr(c, xl, 372, 40, 28, 6); c.fill();
    c.fillStyle = C3.no2Tint(rc / 2, 0.82); W5.rr(c, xl, 372, 40, 28, 6); c.fill();
    c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.6)'; c.stroke(); c.restore();
    C3.meterBar(c, xl + 52, 374, DW - 84, 24, rc / 2.2, COL.NO2gas, { ghost: 1 / 2.2 });
    /* 本步的結合／分解次數 */
    const fM = flashK(MT, t, 0.5), fS = flashK(ST, t, 0.5), cw = (DW - 42) / 2;
    C3.counter(c, xl, 436, cw, L('結合', 'Join'), inStep(MT, n, t), COL.fwd, { a: 1, size: 26, h: 44, flash: fM });
    C3.counter(c, xl + cw + 10, 436, cw, L('分解', 'Split'), inStep(ST, n, t), COL.rev, { a: 1, size: 26, h: 44, flash: fS });
  }

  /* ───────── 第 1 步 ───────── */
  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    syringeScene(c, s, {});
    T(c, k * ease(seg(u, 0.6, 1.2)), L('密封針筒', 'Sealed syringe'), SX0 + 70, SY0 - 30, COL.white, 22, 'left', false, 300);
    dash(c, s);
    /* 圖例 */
    const lg = k * ease(seg(u, 1.0, 1.6));
    C3.withA(c, lg, () => {
      C3.no2(c, 92, 428, 10, -Math.PI / 2 + 0.35 * Math.sin(t * 2), {});
      C3.n2o4(c, 318, 428, 9, 0.35 * Math.sin(t * 1.6), {});
    });
    T(c, lg, L('NO₂ 紅棕色', 'NO₂ red-brown'), 122, 428, NO2TXT, 22, 'left', false, 170);
    T(c, lg, L('N₂O₄ 無色', 'N₂O₄ colorless'), 348, 428, COL.N2O4, 22, 'left', false, 240);
    C3.title(c, k, L('針筒裡的平衡', 'Equilibrium in the syringe'));
    C3.caption(c, k * ease(seg(u, 3.2, 3.8)), L('密封針筒裡，結合與分解同時進行、次數相等：總數維持 13 個，顏色不變',
      'Sealed syringe: joining and splitting keep pace, 13 molecules, steady color'), COL.yellow);
  }

  /* ───────── 第 2 步 ───────── */
  function step2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    const ga = ease(seg(u, 2.8, 3.3));
    syringeScene(c, s, { ghost: ga });
    T(c, ga, L('原來的位置', 'Original position'), PX_FULL, SY0 - 30, COL.eq, 22, 'center', false, 200);
    const ar = k * ease(seg(u, 0.8, 1.2)) * (1 - ease(seg(u, 2.5, 2.9)));
    moveArrow(c, ar, -1, ease(seg(u, 0.8, 1.5)), t);
    T(c, ar, L('推', 'Push'), 510, SY0 - 70, COL.eq, 24, 'center');
    dash(c, s);
    C3.stamp(c, L('體積 ½ → 濃度 ×2', 'Volume ½ → conc. ×2'), 290, 420, COL.exo, seg(u, 2.8, 3.4), k, 30, 440);
    T(c, k * ease(seg(u, 4.0, 4.6)), L('分子總數不變：仍是 13 個', 'Total unchanged: still 13'), 290, 464, COL.eq, 22, 'center', false, 520);
    C3.title(c, k, L('瞬間壓縮：變深', 'Squeeze: instantly darker'));
    C3.caption(c, k * ease(seg(u, 5.2, 5.8)), L('體積變一半：同樣 13 個分子擠在一起，濃度加倍，顏色瞬間變深',
      'Half the volume: same 13 molecules, conc. doubles, color darkens at once'), COL.yellow);
  }

  /* ───────── 第 3 步 ───────── */
  function step3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    syringeScene(c, s, { ghost: k });
    dash(c, s);
    const sa = k * ease(seg(u, 1.4, 2.0));
    C3.tiltEq(c, 112, 414, 92, 0.2 * ease(seg(u, 1.6, 2.6)) + 0.03 * Math.sin(t * 3), { a: sa, lw: 6, gap: 10, pulse: 0.5 + 0.5 * Math.sin(t * 4) });
    P(c, sa, L('朝氣體分子數少的一邊（右）', 'Toward fewer gas molecules (right)'), 186, 426, COL.fwd, 22, 'left', false, 420);
    T(c, k * ease(seg(u, 0.4, 1.0)), '2NO₂ → N₂O₄', SX0 + 70, SY0 - 30, COL.fwd, 24, 'left', true);
    C3.title(c, k, L('平衡向右：顏色微微變淡', 'Shift right: slightly lighter'));
    C3.caption(c, k * ease(seg(u, 3.4, 4.0)), L('2NO₂ 結合變多：分子總數 13→11，顏色退淡一點，但仍比一開始深',
      'More 2NO₂ → N₂O₄: total 13 → 11, a bit paler but still darker than at first'), COL.yellow);
  }

  /* ───────── 第 4 步 ───────── */
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    syringeScene(c, s, { ghost: k * (1 - ease(seg(u, 1.2, 2.0))) });
    const ar = k * ease(seg(u, 0.4, 0.8)) * (1 - ease(seg(u, 2.2, 2.6)));
    moveArrow(c, ar, 1, ease(seg(u, 0.4, 1.1)), t);
    T(c, ar, L('拉', 'Pull'), 510, SY0 - 70, COL.eq, 24, 'center');
    T(c, k * ease(seg(u, 2.6, 3.2)), 'N₂O₄ → 2NO₂', SX0 + 70, SY0 - 30, COL.rev, 24, 'left', true);
    dash(c, s);
    const sa = k * ease(seg(u, 2.8, 3.4));
    C3.tiltEq(c, 112, 414, 92, -0.2 * ease(seg(u, 3.0, 4.0)) + 0.03 * Math.sin(t * 3), { a: sa, lw: 6, gap: 10, pulse: 0.5 + 0.5 * Math.sin(t * 4) });
    P(c, sa, L('減壓：往氣體分子數多的一邊（左）', 'Toward more gas molecules (left)'), 186, 426, COL.rev, 22, 'left', false, 420);
    C3.title(c, k, L('拔出活塞：平衡向左', 'Pull back: shift left'));
    C3.caption(c, k * ease(seg(u, 4.4, 5.0)), L('體積恢復：顏色先變淺；接著 N₂O₄ 分解，總數回到 13，顏色微微加深',
      'Volume back: paler at once; then N₂O₄ splits, total returns to 13, a bit darker'), COL.yellow);
  }

  W5.register('press', {
    canvas: 'cvs-press',
    steps: STEPS,
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
