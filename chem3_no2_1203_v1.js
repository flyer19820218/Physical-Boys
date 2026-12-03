/* ==================================================================
   chem3_no2_1203_v1.js ｜ 動態平衡：巨觀靜止，微觀沸騰（cvs-no2，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。
   畫面：左＝密封方形燒瓶（放大看瓶內分子），16 個「NO₂ 當量」在瓶內熱運動、碰壁反彈；瓶內疊一層半透明紅棕色＝NO₂ 氣體顏色，
         NO₂ 越多越深；右＝儀表板：[NO₂]、[N₂O₄] 兩根分子數長條、「正反應（結合）」「逆反應（分解）」兩個累計計數器、反應式。
   四步（steps [11,11,11,12]）：
     1 一開始：只有 NO₂ — 橡皮塞落下塞緊；瓶內 16 個 NO₂ 亂飛，顏色最深；[NO₂] 16、[N₂O₄] 0、兩個計數器都是 0；字幕「一開始只有 NO₂」。
     2 碰撞結合成 N₂O₄ — 兩個 NO₂ 靠近、碰在一起（青色光暈→閃光），合成一個淡藍白（無色）的 N₂O₄（三次）；
       瓶內紅棕色變淡、[NO₂] 長條下降、[N₂O₄] 上升、「正反應」計數 0→3；右下「2NO₂ → N₂O₄」每次結合時亮起。
     3 N₂O₄ 也會分解 — 有的 N₂O₄ 抖動、珊瑚色閃光，裂成兩個 NO₂ 飛開；「逆反應」計數 0→3、正反應 3→7（兩個方向同時發生）；
       右下兩條式子「2NO₂ → N₂O₄」「N₂O₄ → 2NO₂」各自在事件發生時亮起；分子數最後落在 NO₂ 8、N₂O₄ 4。
     4 R正 ＝ R逆 — 每秒都有一對 NO₂ 結合、同時另一個 N₂O₄ 分裂（數量剛好抵消）：顏色與長條不再變化（長條上黃色虛線＝平衡值），
       兩個計數器每秒各加 1；右下「最近 1 秒」R正、R逆兩小條等長，中間黃色「＝」；大字籤「巨觀靜止，微觀沸騰」。
   【示意／簡化（黃區）】
     ① 瓶內只畫 16 個 NO₂ 當量（16 個 N 原子），分子大小、速度、瓶子大小皆放大示意；真實瓶內有天文數字個分子。
     ② 平衡分布「NO₂ 8 個：N₂O₄ 4 個」為示意比例，不代表任何溫度下真實的平衡濃度；長條是分子「個數」，不是 mol/L。
     ③ 瓶內紅棕色深淺＝NO₂ 個數 ÷ 16 的示意（半透明疊加），不是真實吸光度；N₂O₄ 畫成淡藍白小分子表示「無色」。
     ④ 時間大幅壓縮與重排：第 2 步只畫正反應 3 次（真實情況 N₂O₄ 一出現就會有少量逆反應）；第 3 步正 4 次、逆 3 次；
        第 4 步每秒正、逆各 1 次，且每次「結合」與「分裂」安排在同一瞬間完成，讓分子數完全不跳動（真實是統計上相等）。
     ⑤ 「最近 1 秒」速率條＝過去 1 秒動畫時間內的事件數（次／秒）；計數器是累計次數，皆為示意數字。
     ⑥ 結合時兩個 NO₂ 會被「拉向」碰撞點、分解前 N₂O₄ 抖動，用來讓事件看得清楚；未畫第三個分子撞擊、能量傳遞等細節。
     ⑦ 分子為平面示意（NO₂ 彎曲、N₂O₄ 為 O₂N–NO₂），鍵長、原子大小不按真實比例。
   draw 為時間純函式（只看 s.n / s.u / s.t / s.k）；所有結合／分解事件與粒子軌跡在載入時依固定規則排定（W5.hash 決定），不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;

  /* ── 版面 ── */
  const FX0 = 32, FY0 = 116, FX1 = 476, FY1 = 470;           /* 方形燒瓶瓶身 */
  const BOX = [FX0 + 34, FY0 + 32, FX1 - 34, FY1 - 30];      /* 分子活動範圍 */
  const DX0 = 500, DY0 = 92, DW = 444, DH = 372;             /* 右側儀表板 */
  const NP = 16, R_NO2 = 11, R_N2O4 = 10;
  const APPROACH = 0.85, SHAKE = 0.55;

  /* ── 事件時間表（全域時間：第 1 步 0–11、第 2 步 11–22、第 3 步 22–33、第 4 步 33–45） ── */
  const EV = [];
  [1.8, 4.7, 7.7].forEach(u => EV.push({ t: 11 + u, ty: 'M' }));                       /* 第 2 步：只有結合 */
  [[1.4, 'S'], [2.2, 'M'], [4.2, 'M'], [5.6, 'S'], [6.4, 'M'], [8.2, 'S'], [9.0, 'M']]
    .forEach(p => EV.push({ t: 22 + p[0], ty: p[1] }));                               /* 第 3 步：正 4、逆 3 */
  for (let m = 0; m < 12; m++) { EV.push({ t: 33.7 + m, ty: 'M' }); EV.push({ t: 33.7 + m, ty: 'S' }); }   /* 第 4 步：每秒一對 */
  EV.sort((a, b) => a.t - b.t || (a.ty === 'M' ? -1 : 1));

  /* ── 粒子（16 個 NO₂）與 N₂O₄ 的分段軌跡：載入時算一次 ── */
  const PT = [], MOL = [];
  for (let i = 0; i < NP; i++) {
    const gx = i % 4, gy = Math.floor(i / 4);
    const x0 = lerp(BOX[0] + 30, BOX[2] - 30, (gx + 0.5 * hash(i * 3.1 + 1)) / 3.5);
    const y0 = lerp(BOX[1] + 26, BOX[3] - 26, (gy + 0.5 * hash(i * 5.3 + 2)) / 3.5);
    const an = hash(i * 7.7 + 3) * TAU, sp = 62 + 26 * hash(i * 9.1 + 4);
    PT.push({ segs: [{ t0: -1, t1: Infinity, x0, y0, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, b: 0 }],
      phase: hash(i * 2.9 + 5) * TAU, spin: (hash(i * 4.4 + 6) - 0.5) * 2.4 });
  }
  /* 讓 t=0 時正好在格點附近：把起點往回推 1 秒 */
  PT.forEach(p => { const sg = p.segs[0]; sg.x0 -= sg.vx; sg.y0 -= sg.vy; });
  const free = (sg, t) => C3.driftPos(sg, t, BOX);
  const molPos = (m, t) => C3.driftPos(m.sg, t, BOX);
  const molAng = (m, t) => m.ang0 + m.spin * (t - m.t0);
  const lastSeg = i => PT[i].segs[PT[i].segs.length - 1];

  EV.forEach((ev, n) => {
    const te = ev.t;
    if (ev.ty === 'M') {
      const cand = [];
      for (let i = 0; i < NP; i++) { const sg = lastSeg(i); if (sg.t1 === Infinity && !sg.mol && sg.t0 <= te - APPROACH - 0.35) cand.push(i); }
      let best = null, bd = Infinity;
      for (let a = 0; a < cand.length; a++) for (let b = a + 1; b < cand.length; b++) {
        const pa = free(lastSeg(cand[a]), te), pb = free(lastSeg(cand[b]), te), d = Math.hypot(pa.x - pb.x, pa.y - pb.y) + hash(n * 3.7 + a * 1.3 + b) * 12;
        if (d < bd) { bd = d; best = [cand[a], cand[b], pa, pb]; }
      }
      if (!best) return;
      const [i, j, pa, pb] = best;
      const M = { x: Math.min(BOX[2] - 14, Math.max(BOX[0] + 14, (pa.x + pb.x) / 2)), y: Math.min(BOX[3] - 10, Math.max(BOX[1] + 10, (pa.y + pb.y) / 2)) };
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
      const sp = 70 + 14 * hash(n * 2.3 + 1);
      [[best.i, 1], [best.j, -1]].forEach(([k, sgn]) => {
        PT[k].segs.push({ t0: te, t1: Infinity, x0: Q.x + sgn * ux * 13, y0: Q.y + sgn * uy * 13,
          vx: sgn * ux * sp + best.sg.vx * 0.5, vy: sgn * uy * sp + best.sg.vy * 0.5, b: 26 });
      });
      ev.x = Q.x; ev.y = Q.y; ev.mol = best;
    }
  });
  const MT = EV.filter(e => e.ty === 'M' && e.mol).map(e => e.t);
  const ST = EV.filter(e => e.ty === 'S' && e.mol).map(e => e.t);
  const NO2_EV = EV.filter(e => e.mol).map(e => [e.t, e.ty === 'M' ? -2 : 2]);
  const nNO2 = t => NP - 2 * C3.countUntil(MT, t) + 2 * C3.countUntil(ST, t);
  const nN2O4 = t => C3.countUntil(MT, t) - C3.countUntil(ST, t);
  const smNO2 = t => NP + C3.smoothSteps(NO2_EV, t, 0.55);
  const inLast = (times, t, w) => { let n = 0; for (const x of times) if (x > t - w && x <= t) n++; return n; };
  const flashK = (times, t, dur) => 1 - clamp01(C3.sinceLast(times, t) / (dur || 0.5));

  /* ── 瓶內分子 ── */
  function particles(c, t) {
    /* N₂O₄ 先畫（較淡、在後面） */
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
      let q = free(sg, t), a = clamp01((t - sg.t0) / 0.1), glow = null, gA = 0;
      if (sg.t0 < 0) a = 1;
      if (sg.M) {
        const k = seg(t, sg.t1 - APPROACH, sg.t1);
        if (k > 0) { const e = ease(k); q = { x: lerp(q.x, sg.M.x, e), y: lerp(q.y, sg.M.y, e) }; glow = COL.fwd; gA = 0.5 * k; }
        a *= 1 - seg(t, sg.t1 - 0.08, sg.t1);
      }
      if (sg.b && t - sg.t0 < 0.6) { glow = COL.rev; gA = 0.5 * (1 - (t - sg.t0) / 0.6); }
      C3.no2(c, q.x, q.y, R_NO2, p.phase + p.spin * t, { a, glow, glowA: gA, glowR: 3 });
    }
    /* 事件閃光 */
    EV.forEach(e => {
      if (!e.mol) return; const age = t - e.t; if (age < -0.08 || age > 0.6) return;
      const fl = age < 0.06 ? clamp01((age + 0.08) / 0.14) : 1 - seg(age, 0.06, 0.6);
      C3.flash(c, e.x, e.y, fl, e.ty === 'M' ? COL.fwd : COL.rev, 26);
    });
  }

  /* ── 左：密封燒瓶＋瓶內 ── */
  function flaskScene(c, s, stopper) {
    const t = s.t, conc = smNO2(t) / NP;
    C3.sqFlask(c, FX0, FY0, FX1, FY1, { gas: C3.no2Tint(conc, 0.8), stopper });
    c.save(); C3.sqFlaskPath(c, FX0, FY0, FX1, FY1); c.clip();
    /* 氣體中淡淡的流動光紋（顏色深淺不變，只是亮紋流動） */
    for (let i = 0; i < 3; i++) {
      const bx = FX0 + ((t * 26 + i * 190) % 640) - 140;
      const lg = c.createLinearGradient(bx, 0, bx + 110, 0);
      lg.addColorStop(0, 'rgba(255,220,190,0)'); lg.addColorStop(0.5, 'rgba(255,220,190,0.05)'); lg.addColorStop(1, 'rgba(255,220,190,0)');
      c.fillStyle = lg; c.fillRect(bx, FY0 - 30, 110, FY1 - FY0 + 30);
    }
    particles(c, t);
    c.restore();
  }

  /* ── 右：儀表板 ── */
  const ROWY = [154, 204], CNTY = [270, 330], LOWY = [392, 438];
  function dash(c, s, o) {
    const t = s.t, k = s.k;
    C3.panel(c, DX0, DY0, DW, DH, { a: 1, bg: 'rgba(11,26,21,0.72)' });
    T(c, 1, L('瓶內分子數', 'Molecules in the flask'), DX0 + 20, 120, COL.white, 22, 'left', false, 260);
    /* 圖例＋長條 */
    const sm = smNO2(t), n1 = nNO2(t), n2 = nN2O4(t), sm2 = (NP - sm) / 2;
    const bx = 628, bw = 236;
    C3.withA(c, 1, () => {
      C3.no2(c, DX0 + 30, ROWY[0], 9, -Math.PI / 2 + 0.25 * Math.sin(t * 1.7), {});
      C3.n2o4(c, DX0 + 30, ROWY[1], 7, 0.3 * Math.sin(t * 1.3), {});
    });
    T(c, 1, 'NO₂', DX0 + 56, ROWY[0], COL.NO2gas === '#c8602a' ? '#ff9a5e' : COL.NO2gas, 22, 'left', true);
    T(c, 1, 'N₂O₄', DX0 + 56, ROWY[1], COL.N2O4, 22, 'left', true);
    C3.meterBar(c, bx, ROWY[0] - 12, bw, 24, sm / NP, COL.NO2gas, { ghost: o.ghost ? 8 / NP : null, a: 1 });
    C3.meterBar(c, bx, ROWY[1] - 12, bw, 24, sm2 / NP, COL.N2O4, { ghost: o.ghost ? 4 / NP : null, a: 1 });
    const fM = flashK(MT, t, 0.5), fS = flashK(ST, t, 0.5);
    T(c, 1, String(n1), DX0 + DW - 18, ROWY[0], COL.white, 26, 'right', true);
    T(c, 1, String(n2), DX0 + DW - 18, ROWY[1], COL.white, 26, 'right', true);
    /* 累計計數器 */
    C3.counter(c, DX0 + 16, CNTY[0], DW - 32, L('正反應（結合）', 'Forward (combine)'), C3.countUntil(MT, t), COL.fwd,
      { a: 1, size: 26, h: 50, unit: L('次', '×'), flash: fM });
    C3.counter(c, DX0 + 16, CNTY[1], DW - 32, L('逆反應（分解）', 'Reverse (split)'), C3.countUntil(ST, t), COL.rev,
      { a: 1, size: 26, h: 50, unit: L('次', '×'), flash: fS });
    return { fM, fS };
  }
  /* 反應式膠囊：事件發生時亮一下 */
  function eqPill(c, a, str, y, col, fl) {
    if (a <= 0.02) return;
    if (fl > 0.01) C3.withA(c, a * fl, () => W5.glow(c, DX0 + DW / 2, y, 150, col, 0.45));
    c.save(); c.translate(DX0 + DW / 2, y); const sc = 1 + 0.08 * fl; c.scale(sc, sc);
    const prev = W5.debug; W5.debug = false;
    P(c, a, str, 0, 0, col, 24, 'center', true, DW - 40);
    W5.debug = prev; c.restore();
    if (W5.debug) { const w = Math.min(DW - 40, W5.tw(c, str, 24, true) + 28); W5.boxes.push({ str, x0: DX0 + DW / 2 - w / 2, y0: y - 18, x1: DX0 + DW / 2 + w / 2, y1: y + 18, size: 24 }); }
  }

  /* ───────── 第 1 步 ───────── */
  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    flaskScene(c, s, ease(seg(u, 0.3, 1.4)));
    const sl = ease(seg(u, 1.2, 1.8));
    T(c, sl, L('塞緊密封', 'Sealed'), 300, 92, COL.yellow, 22, 'left', false, 150);
    dash(c, s, {});
    /* NO₂ 長條旁的提示：全是 NO₂ */
    const hk = ease(seg(u, 2.2, 2.8));
    eqPill(c, k * hk, L('只有 NO₂（紅棕色）', 'Only NO₂ (red-brown)'), LOWY[0], '#ff9a5e', 0.5 + 0.5 * Math.sin(t * 3));
    T(c, k * ease(seg(u, 3.2, 3.8)), L('N₂O₄ 還是 0 個', 'N₂O₄: still 0'), DX0 + DW / 2, LOWY[1], COL.N2O4, 22, 'center', false, DW - 40);
    C3.title(c, k, L('一開始：只有 NO₂', 'Start: only NO₂'));
    C3.caption(c, k * ease(seg(u, 4.2, 4.8)), L('一開始瓶內只有 NO₂：顏色最深的紅棕色，分子不停亂飛', 'At first the flask holds only NO₂: the darkest red-brown, molecules flying around'), COL.yellow);
  }

  /* ───────── 第 2 步 ───────── */
  function step2(c, s) {
    const u = s.u, k = s.k;
    C3.backdrop(c, {});
    flaskScene(c, s, 1);
    const f = dash(c, s, {});
    eqPill(c, k, '2NO₂ → N₂O₄', LOWY[0], COL.fwd, f.fM);
    T(c, k * ease(seg(u, 2.4, 3.0)), L('N₂O₄ 是無色的', 'N₂O₄ is colorless'), DX0 + DW / 2, LOWY[1], COL.N2O4, 22, 'center', false, DW - 40);
    C3.title(c, k, L('碰撞結合成 N₂O₄', 'NO₂ collide and combine into N₂O₄'));
    C3.caption(c, k * ease(seg(u, 3.4, 4.0)), L('兩個 NO₂ 碰撞結合成無色的 N₂O₄：NO₂ 變少，紅棕色變淡', 'Two NO₂ combine into colorless N₂O₄: less NO₂, a paler red-brown'), COL.yellow);
  }

  /* ───────── 第 3 步 ───────── */
  function step3(c, s) {
    const u = s.u, k = s.k;
    C3.backdrop(c, {});
    flaskScene(c, s, 1);
    const f = dash(c, s, {});
    eqPill(c, k, '2NO₂ → N₂O₄', LOWY[0], COL.fwd, f.fM);
    eqPill(c, k * ease(seg(u, 0.6, 1.2)), 'N₂O₄ → 2NO₂', LOWY[1], COL.rev, f.fS);
    C3.title(c, k, L('N₂O₄ 也會分解', 'N₂O₄ also splits apart'));
    C3.caption(c, k * ease(seg(u, 2.6, 3.2)), L('N₂O₄ 被撞後也會分解回兩個 NO₂：正反應、逆反應同時在發生', 'Hit hard, N₂O₄ splits back into two NO₂: forward and reverse run together'), COL.yellow);
  }

  /* ───────── 第 4 步 ───────── */
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    flaskScene(c, s, 1);
    const f = dash(c, s, { ghost: true });
    /* 最近 1 秒：R正 ＝ R逆 */
    const ra = k * ease(seg(u, 0.8, 1.4));
    T(c, ra, L('最近 1 秒的反應次數', 'Reactions in the last 1 s'), DX0 + DW / 2, LOWY[0] - 4, COL.white, 22, 'center', false, DW - 40);
    const rf = inLast(MT, t, 1), rr = inLast(ST, t, 1), y = LOWY[1] + 2, bw = 106;
    T(c, ra, L('R正', 'R(fwd)'), DX0 + 18, y, COL.fwd, 22, 'left', false);
    C3.withA(c, ra, () => {
      if (f.fM > 0.01) W5.glow(c, DX0 + 96 + bw * 0.5, y, 70, COL.fwd, 0.4 * f.fM);
      if (f.fS > 0.01) W5.glow(c, DX0 + 240 + bw * 0.5, y, 70, COL.rev, 0.4 * f.fS);
    });
    C3.meterBar(c, DX0 + 96, y - 11, bw, 22, rf / 1.2, COL.fwd, { a: ra });
    C3.meterBar(c, DX0 + 240, y - 11, bw, 22, rr / 1.2, COL.rev, { a: ra });
    T(c, ra * (0.78 + 0.22 * Math.sin(t * 5)), '＝', DX0 + 221, y, COL.eq, 30);
    T(c, ra, L('R逆', 'R(rev)'), DX0 + DW - 18, y, COL.rev, 22, 'right', false);
    C3.title(c, k, L('R正 ＝ R逆：動態平衡', 'R(fwd) = R(rev): dynamic equilibrium'));
    C3.stamp(c, L('巨觀靜止，微觀沸騰', 'Still outside, busy inside'), (FX0 + FX1) / 2, 168, COL.eq, seg(u, 5.2, 5.9), k, 30, 420);
    C3.caption(c, k * ease(seg(u, 2.6, 3.2)), L('顏色和分子數不再改變，但每秒結合的數目＝分解的數目，反應沒有停', 'Color and counts hold steady, yet each second as many combine as split'), COL.yellow);
  }

  W5.register('no2', {
    canvas: 'cvs-no2',
    steps: [11, 11, 11, 12],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
