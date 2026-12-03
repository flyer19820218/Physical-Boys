/* ==================================================================
   chem3_nacl_1203_v1.js ｜ 飽和食鹽水：溶解與析出同時進行（cvs-nacl，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。
   畫面：右側大框＝放大觀察「杯底食鹽晶體表面＋水」（偽 3D 晶格：Na⁺ 橘、Cl⁻ 綠交錯，11×5×3 格，斜投影、深度方向緩慢擺動）；
         左欄＝計數器、圖例、小燒杯（杯底鹽堆，黃框＝放大處，鹽堆大小跟著晶體離子數變）。
   四步（steps [11,11,11,12]）：
     1 水分子圍住離子 — 晶體泡在水中，極性水分子一個個飛來貼上表面離子（O 端朝 Na⁺、H 端朝 Cl⁻），
       上方虛線框放大示意兩種水合離子；左上「水合離子數 0 → 15」。
     2 離子離開晶體：溶解 — 表面離子（先從邊角）帶著一圈水分子外殼被拉離晶體，飄進溶液；晶體邊角變圓、溶液中水合離子變多；
       右側青色大箭頭「溶解」；計數「離開晶體 N /秒」（實際量最近 2 秒的事件數）、「晶體離子數」遞減。
     3 離子回到晶體：析出 — 溶液中的水合離子從上方游回、碰到晶體表面，脫掉水分子外殼、卡回晶格（珊瑚色閃光）；
       珊瑚色箭頭「析出」只有溶解箭頭的一半長；計數「離開 2 /秒」「回到 1 /秒」，晶體離子數仍緩慢減少（尚未飽和）。
     4 飽和：兩邊速率相等 — 溶解、析出兩箭頭等長同時閃動，中間黃色「＝」；兩計數器都是 2 /秒；
       晶體離子數維持不變（只在 ±1 間跳），但離子仍一顆顆離開、回來；上方公式 NaCl(固) ⇌ Na⁺(aq) + Cl⁻(aq)；字幕「飽和不是停止」。
   【示意／簡化（黃區）】
     ① 晶格只畫 11×5×3＝165 個離子；離子大小（Cl⁻ 半徑畫成 Na⁺ 的 1.4 倍）、間距、水分子大小皆示意，不按真實比例。
     ② 水合外殼個數示意：Na⁺ 畫 5 個、Cl⁻ 畫 6 個水分子；晶體表面的離子只畫上方 3 個；未畫第二層以外的水分子結構。
     ③ 速率數字為動畫時間（時間大幅放慢）：溶解固定「每秒 2 個」（溶解速率只看晶體表面，示意為定值）；
        析出第 2 步 0、第 3 步 1 /秒、第 4 步 2 /秒，表示「溶液越濃、回來的越多」；計數器顯示的是最近 2 秒事件數 ÷ 2。
     ④ 晶體離子數 165 → 約 146（第 2 步）→ 約 135（第 3 步）→ 第 4 步持平；變小幅度為示意（真實晶體含天文數字個離子）。
     ⑤ 偽 3D（斜投影＋深度方向擺動）為平面示意；離開的水合離子飄出視野、回來的離子從視野上方游入，表示與整杯溶液交換。
     ⑥ 第 1 步的「水合離子數」計的是被水分子貼上的表面離子（課文用語「水合」）。
   draw 為時間純函式（只看 s.n / s.u / s.t / s.k）；所有離開／回來事件在載入時以固定規則排定（W5.hash 決定次序），不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P, DEG = Math.PI / 180;

  /* ── 版面 ── */
  const PX0 = 280, PY0 = 84, PX1 = 944, PY1 = 476;          /* 放大觀察框 */
  const CW = 214, CX = 18;                                    /* 左欄計數器 */
  const AUP = 846, ADN = 904, AY0 = 232, AY1 = 392;          /* 溶解／析出箭頭 */
  /* ── 晶格 ── */
  const NX = 11, NY = 5, NZ = 3, A = 32, X0 = 362, YB = 450;
  const IR = { Na: 10, Cl: 14 }, WR = 6, SR = { Na: 17.5, Cl: 24 }, NSH = { Na: 5, Cl: 6 };
  const NS = NX * NY * NZ;
  const idxOf = (i, j, k) => i + NX * (j + NY * k);
  const SITES = [];
  for (let k = 0; k < NZ; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const id = idxOf(i, j, k);
    SITES.push({ id, i, j, k, kind: (i + j + k) % 2 === 0 ? 'Cl' : 'Na',
      m: Math.pow((i - 5) / 5, 2) + 1.3 * Math.pow(j / 4, 2) + (k === 1 ? 0 : 0.25) + hash(id * 1.37 + 5) * 0.08 });
  }
  const DRAW_ORDER = SITES.slice().sort((p, q) => q.k - p.k || p.j - q.j || p.i - q.i);

  function proj(i, j, k, t) {
    const dxk = 20 + 3 * Math.sin(0.45 * t), dyk = 15 + 1.6 * Math.sin(0.45 * t + 1.1);
    return { x: X0 + i * A + k * dxk, y: YB - j * A - k * dyk, sc: 1 - 0.07 * k };
  }
  function sitePos(st, t) {
    const p = proj(st.i, st.j, st.k, t), jg = C3.jig(st.id + 7, t, 1.1);
    p.x += jg.x; p.y += jg.y; return p;
  }

  /* ── 事件排程（載入時算一次；全域時間 T：第 1 步 0–11、第 2 步 11–22、第 3 步 22–33、第 4 步 33–45） ── */
  const sched = [];
  for (let m = 0; m < 19; m++) sched.push({ ty: 'L', t: 12.2 + 0.5 * m });                     /* 第 2 步：溶解 2/s */
  for (let m = 0; m < 21; m++) sched.push({ ty: 'L', t: 22.4 + 0.5 * m });                     /* 第 3 步：溶解 2/s */
  for (let m = 0; m < 10; m++) sched.push({ ty: 'R', t: 23.1 + 1.0 * m });                     /*        析出 1/s */
  for (let m = 0; m < 23; m++) { sched.push({ ty: 'L', t: 33.3 + 0.5 * m }); sched.push({ ty: 'R', t: 33.55 + 0.5 * m }); }  /* 第 4 步：2/s＝2/s */
  sched.sort((p, q) => p.t - q.t);
  const occ = new Array(NS).fill(true), lastCh = new Array(NS).fill(-99), VAC = SITES.map(() => []);
  const LEAVES = [], RETS = [];
  const up = s => (s.j < NY - 1 ? idxOf(s.i, s.j + 1, s.k) : -1);
  const dn = s => (s.j > 0 ? idxOf(s.i, s.j - 1, s.k) : -1);
  const openTop = s => s.j === NY - 1 || !occ[up(s)];
  const seen = s => s.k === 0 || s.j === NY - 1 || !occ[idxOf(s.i, s.j + 1, s.k - 1)];
  const want = { L: 'Cl', R: 'Cl' };                          /* 離開／回來的離子 Na⁺、Cl⁻ 輪流（溶液保持電中性） */
  const pick = (ok, better, kind) => {
    let b1 = null, b2 = null;
    SITES.forEach(s => { if (!ok(s)) return; if (!b2 || better(s, b2)) b2 = s; if (s.kind === kind && (!b1 || better(s, b1))) b1 = s; });
    return b1 || b2;
  };
  sched.forEach((ev, n) => {
    if (ev.ty === 'L') {
      const best = pick(s => occ[s.id] && openTop(s) && seen(s) && ev.t - lastCh[s.id] > 1.5, (p, q) => p.m > q.m, want.L);
      if (best) want.L = best.kind === 'Cl' ? 'Na' : 'Cl';
      if (!best) return;
      occ[best.id] = false; lastCh[best.id] = ev.t; VAC[best.id].push([ev.t, Infinity]);
      LEAVES.push({ t: ev.t, s: best, kind: best.kind, seed: 100 + n });
    } else {
      const best = pick(s => !occ[s.id] && openTop(s) && (s.j === 0 || occ[dn(s)]) && ev.t - lastCh[s.id] > 1.2, (p, q) => p.m < q.m, want.R);
      if (best) want.R = best.kind === 'Cl' ? 'Na' : 'Cl';
      if (!best) return;
      occ[best.id] = true; lastCh[best.id] = ev.t; VAC[best.id][VAC[best.id].length - 1][1] = ev.t;
      RETS.push({ t: ev.t, s: best, kind: best.kind, seed: 600 + n });
    }
  });
  /* 第 1 步：前 15 個將要離開的表面離子先被水分子貼上 */
  const NHYD = 15;
  LEAVES.forEach((e, m) => { e.att = m < NHYD ? 1.0 + 0.62 * m : null; });
  const ATT = LEAVES.slice(0, NHYD).map(e => e.att);
  const LT = LEAVES.map(e => e.t), RT = RETS.map(e => e.t);
  const isOcc = (id, t) => { for (const v of VAC[id]) if (t >= v[0] && t < v[1]) return false; return true; };
  const crystalCount = t => { let n = 0; for (let id = 0; id < NS; id++) if (isOcc(id, t)) n++; return n; };
  const rate = (times, t) => { let n = 0; for (const x of times) if (x > t - 2 && x <= t) n++; return Math.round(n / 2); };

  /* ── 水分子方向：Na⁺ → O 端朝內（H 朝外）；Cl⁻ → H 端朝內 ── */
  const hAng = (kind, phi) => (kind === 'Na' ? phi : phi + Math.PI);
  const ATT_ANG = [-90 * DEG, -35 * DEG, -145 * DEG];        /* 表面離子只貼上方 3 個 */
  const ringAng = (kind, m, rot) => -90 * DEG + rot + ringSlot(kind, m);
  function ringSlot(kind, m) {                                /* m=0 正上、1 右上、2 左上，其餘依序補滿一圈 */
    const n = NSH[kind], st = 360 / n;
    if (m === 0) return 0; if (m === 1) return st * DEG; if (m === 2) return -st * DEG;
    const rest = []; for (let q = 2; q <= n - 2; q++) rest.push(q * st);
    return rest[m - 3] * DEG;
  }
  const water = (c, x, y, phi, kind, sc, a) => C3.h2o(c, x, y, WR * sc, hAng(kind, phi) + 0.12 * Math.sin(x * 0.05 + y * 0.03), { a });

  /* ── 水合離子（完整一圈外殼）：示意圖與游動用 ── */
  function hydrated(c, x, y, kind, sc, rot, a) {
    const n = NSH[kind];
    for (let m = 0; m < n; m++) {
      const ph = ringAng(kind, m, rot);
      water(c, x + Math.cos(ph) * SR[kind] * sc, y + Math.sin(ph) * SR[kind] * sc, ph, kind, sc, a);
    }
    C3.ion(c, x, y, IR[kind] * sc, kind, { a });
  }

  /* ── 背景：水中自由的水分子 ── */
  function bulkWater(c, t, a) {
    for (let i = 0; i < 22; i++) {
      const p = C3.bounce(40 + i, t, PX0 + 16, PY0 + 16, PX1 - 16, PY1 - 14, 26);
      C3.h2o(c, p.x, p.y, 5.5, t * (0.6 + hash(i) * 0.8) + i * 2, { a: 0.34 * a });
    }
  }

  /* ── 晶體 ── */
  function crystal(c, t, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    /* 晶格線（鄰近離子間的細線，增加立體感） */
    c.strokeStyle = 'rgba(246,243,234,0.15)'; c.lineWidth = 2; c.beginPath();
    SITES.forEach(s => {
      if (!isOcc(s.id, t)) return;
      const p = proj(s.i, s.j, s.k, t);
      [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach(d => {
        const i2 = s.i + d[0], j2 = s.j + d[1], k2 = s.k + d[2];
        if (i2 >= NX || j2 >= NY || k2 >= NZ || !isOcc(idxOf(i2, j2, k2), t)) return;
        const q = proj(i2, j2, k2, t); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y);
      });
    });
    c.stroke();
    DRAW_ORDER.forEach(s => {
      if (!isOcc(s.id, t)) return;
      const p = sitePos(s, t);
      C3.ion(c, p.x, p.y, IR[s.kind] * p.sc, s.kind);
      if (s.k > 0) { c.fillStyle = 'rgba(11,26,21,' + (0.2 * s.k) + ')'; c.beginPath(); c.arc(p.x, p.y, IR[s.kind] * p.sc + 0.5, 0, TAU); c.fill(); }
    });
    c.restore();
  }

  /* ── 會離開的離子：貼水 → 被拉離 → 在溶液中游動 → 飄出視野 ── */
  const RISE = 1.4, WANDER = 3.4, EXIT = 1.8;
  const wander = (e, t) => C3.bounce(e.seed, t, 326, 128, 768, 246, 30);
  function leaver(c, e, t) {
    const kind = e.kind, n = NSH[kind], R = SR[kind];
    if (t < e.t) {
      /* 還在晶格上：畫已貼上的水分子（飛來的過程） */
      const p = sitePos(e.s, t), sc = p.sc;
      for (let w = 0; w < 3; w++) {
        const ph = ATT_ANG[w], sx = p.x + Math.cos(ph) * R * sc, sy = p.y + Math.sin(ph) * R * sc;
        let aw, fly, ox, oy;
        if (e.att != null) {
          aw = e.att - 0.3 + 0.15 * w; fly = 1.3;
          const h1 = hash(e.seed * 3 + w), h2 = hash(e.seed * 5 + w);
          if (h1 < 0.45) { ox = 800 + h2 * 120; oy = 110 + hash(e.seed * 7 + w) * 300; } else { ox = 300 + h2 * 480; oy = 266 + hash(e.seed * 7 + w) * 16; }
        }
        else { aw = e.t - 0.5 + 0.15 * w; fly = 0.8; ox = sx + Math.cos(ph) * R * 2.6; oy = sy + Math.sin(ph) * R * 2.6; }
        const k0 = seg(t, aw - fly, aw); if (k0 <= 0) continue;
        const kk = ease(k0), x = lerp(ox, sx, kk), y = lerp(oy, sy, kk) - Math.sin(Math.PI * kk) * 18;
        const ang = kk < 1 ? lerp(hash(e.seed + w) * TAU, ph, kk) : ph;
        water(c, x, y, ang, kind, lerp(1, sc, kk), clamp01(k0 * 4));
        if (k0 >= 1 && t - aw < 0.35) W5.glow(c, sx, sy, 16, COL.teal, 0.5 * (1 - (t - aw) / 0.35));
      }
      return;
    }
    const age = t - e.t; if (age > RISE + WANDER + EXIT) return;
    /* 位置 */
    const s0 = sitePos(e.s, Math.min(t, e.t + RISE));
    let x, y, a = 1;
    if (age < RISE) {
      const w1 = wander(e, e.t + RISE), k = ease(age / RISE), m = 1 - k;
      const qx = s0.x, qy = s0.y - 90;
      x = m * m * s0.x + 2 * m * k * qx + k * k * w1.x; y = m * m * s0.y + 2 * m * k * qy + k * k * w1.y;
    } else if (age < RISE + WANDER) { const w = wander(e, t); x = w.x; y = w.y; }
    else {
      const w = wander(e, e.t + RISE + WANDER), k = seg(age, RISE + WANDER, RISE + WANDER + EXIT), kk = k * k;
      x = lerp(w.x, w.x + (hash(e.seed * 9) - 0.5) * 220, kk); y = lerp(w.y, 40, kk); a = 1 - seg(k, 0.6, 1);
    }
    const sc = lerp(s0.sc, 1, ease(age / RISE)), rot = 0.7 * age, kr = ease(seg(age, 0, 1.0));
    /* 剛離開：晶格位置留下一圈青色漣漪 */
    if (age < 0.6) { c.save(); c.strokeStyle = W5.rgba(COL.fwd, 0.8 * (1 - age / 0.6)); c.lineWidth = 2.5; c.beginPath(); c.arc(s0.x, s0.y, 10 + age * 40, 0, TAU); c.stroke(); c.restore(); }
    for (let m = 0; m < n; m++) {
      const ring = ringAng(kind, m, rot);
      let ph, rr = R * sc, al = a;
      if (m < 3) ph = lerp(ATT_ANG[m], ring, kr);
      else { const kk = ease(seg(age, 0.15 + 0.12 * (m - 3), 1.0 + 0.12 * (m - 3))); ph = ring; rr = lerp(2.4 * R, R, kk) * sc; al = a * kk; }
      water(c, x + Math.cos(ph) * rr, y + Math.sin(ph) * rr, ph, kind, sc, al);
    }
    C3.ion(c, x, y, IR[kind] * sc, kind, { a });
  }

  /* ── 回來的離子：從上方游入 → 碰到晶體 → 脫掉外殼、卡回晶格（閃光） ── */
  const COME = 2.6, DESC = 0.6, SHED = 0.9;
  function returner(c, e, t) {
    const kind = e.kind, n = NSH[kind], R = SR[kind], age = t - e.t;
    if (age < -COME || age > SHED) return;
    const p = sitePos(e.s, t);
    if (age < 0) {
      let x, y;
      const hx = p.x + (hash(e.seed * 2) - 0.5) * 30, hy = p.y - 52;
      if (age < -DESC) {
        const k = ease(seg(age, -COME, -DESC)), m = 1 - k;
        const sx = 330 + hash(e.seed * 7) * 430, sy = 52, qx = (sx + hx) / 2 + (hash(e.seed * 11) - 0.5) * 160, qy = 170;
        x = m * m * sx + 2 * m * k * qx + k * k * hx; y = m * m * sy + 2 * m * k * qy + k * k * hy;
      } else { const k = ease(seg(age, -DESC, 0)); x = lerp(hx, p.x, k); y = lerp(hy, p.y, k); }
      const sc = lerp(1, p.sc, ease(seg(age, -DESC, 0)));
      hydrated(c, x, y, kind, sc, 0.7 * (age + 5), 1);
      return;
    }
    /* 已卡回晶格（晶格本身由 crystal 畫）：外殼水分子向上散開、淡出；閃光 */
    const ks = ease(age / SHED);
    for (let m = 0; m < n; m++) {
      const ph0 = ringAng(kind, m, 0.7 * 5), dir = Math.atan2(-Math.abs(Math.sin(ph0)) - 0.3, Math.cos(ph0));
      const rr = R * p.sc + 46 * ks;
      water(c, p.x + Math.cos(dir) * rr, p.y + Math.sin(dir) * rr, ph0 + ks * 2, kind, p.sc, 1 - ks);
    }
    const fl = age < 0.15 ? age / 0.15 : 1 - seg(age, 0.15, 0.7);
    C3.flash(c, p.x, p.y, fl, COL.rev, 22);
  }

  /* ── 左欄：圖例、小燒杯 ── */
  function legend(c, a) {
    C3.withA(c, a, () => {
      C3.ion(c, 36, 318, 10, 'Na'); C3.ion(c, 140, 318, 13, 'Cl');
      C3.h2o(c, 36, 356, 7, -Math.PI / 2, {});
    });
    T(c, a, 'Na⁺', 54, 318, COL.Na, 22, 'left', true);
    T(c, a, 'Cl⁻', 160, 318, COL.Cl, 22, 'left', true);
    T(c, a, L('H₂O 水分子', 'H₂O water'), 54, 356, COL.water, 22, 'left', false, 200);
  }
  function beakerInset(c, t, a, frac) {
    C3.withA(c, a, () => {
      C3.beaker(c, 96, 468, 120, 76, { level: 0.78, t, ticks: false });
      /* 杯底鹽堆（大小跟著晶體離子數） */
      const hw = 34 * (0.75 + 0.25 * frac), hh = 16 * (0.6 + 0.4 * frac);
      c.fillStyle = '#eef3f1'; c.beginPath(); c.moveTo(96 - hw, 465); c.quadraticCurveTo(96 - hw * 0.3, 465 - hh * 1.5, 96, 465 - hh);
      c.quadraticCurveTo(96 + hw * 0.4, 465 - hh * 1.6, 96 + hw, 465); c.closePath(); c.fill();
      c.fillStyle = 'rgba(160,185,180,0.7)';
      for (let i = 0; i < 9; i++) { c.fillRect(96 - hw * 0.8 + hash(i + 3) * hw * 1.6, 463 - hash(i + 8) * hh * 0.8, 3, 3); }
      /* 放大處（黃框）與引線 */
      const pl = 0.7 + 0.3 * Math.sin(t * 3);
      c.strokeStyle = W5.rgba(COL.yellow, pl); c.lineWidth = 2.4; c.strokeRect(88, 450, 16, 14);
      c.setLineDash([6, 5]); c.lineWidth = 2; c.beginPath(); c.moveTo(104, 457); c.lineTo(PX0, 440); c.stroke(); c.setLineDash([]);
    });
    T(c, a, L('杯底放大', 'Zoom in'), 214, 422, COL.yellow, 22, 'center', false, 112);
  }

  /* ── 計數器列 ── */
  const ROW = [116, 176, 236];
  function rateCounter(c, row, lab, val, col, a, since) {
    C3.counter(c, CX, ROW[row], CW, lab, val, col, { a, unit: L('/秒', '/s'), size: 26, h: 50, flash: 1 - clamp01(since / 0.45) });
  }
  function crystalCounter(c, t, a, col) {
    C3.counter(c, CX, ROW[2], CW, L('晶體離子數', 'In crystal'), crystalCount(t), col || COL.white, { a, size: 26, h: 50,
      flash: 1 - clamp01(Math.min(C3.sinceLast(LT, t), C3.sinceLast(RT, t)) / 0.35) * 1 });
  }

  /* ── 溶解／析出箭頭 ── */
  function rateArrows(c, t, a, fwd, rev, eq) {
    const gU = 1 - clamp01(C3.sinceLast(LT, t) / 0.4), gD = 1 - clamp01(C3.sinceLast(RT, t) / 0.4);
    const len = AY1 - AY0;
    if (fwd > 0.01) {
      C3.oneArrow(c, AUP, AY1, AUP, AY1 - len * fwd, COL.fwd, { lw: 11, a, glow: 0.5 + 0.5 * gU });
      T(c, a, L('溶解', 'dissolve'), 875, 208, COL.fwd, 24, 'center', false, 132);
    }
    if (rev > 0.01) {
      C3.oneArrow(c, ADN, AY0, ADN, AY0 + len * rev, COL.rev, { lw: 11, a, glow: 0.5 + 0.5 * gD });
      T(c, a, L('析出', 'crystallize'), 875, 418, COL.rev, 24, 'center', false, 132);
    }
    if (eq > 0.01) T(c, a * eq * (0.75 + 0.25 * Math.sin(t * 5)), '＝', 875, 312, COL.eq, 32);
  }

  /* ── 共用場景（放大框＋水＋晶體＋移動離子） ── */
  function scene(c, s, opt) {
    const t = s.t;
    C3.backdrop(c, {});
    /* 放大框底（水） */
    c.save();
    const g = c.createLinearGradient(0, PY0, 0, PY1); g.addColorStop(0, 'rgba(95,180,224,0.16)'); g.addColorStop(1, 'rgba(95,180,224,0.28)');
    c.fillStyle = '#0c1f1a'; W5.rr(c, PX0, PY0, PX1 - PX0, PY1 - PY0, 16); c.fill();
    c.fillStyle = g; c.fill();
    W5.rr(c, PX0, PY0, PX1 - PX0, PY1 - PY0, 16); c.clip();
    /* 水中光紋 */
    for (let i = 0; i < 3; i++) {
      const bx = PX0 + ((t * 22 + i * 240) % 900) - 120;
      const lg = c.createLinearGradient(bx, 0, bx + 120, 0); lg.addColorStop(0, 'rgba(159,214,242,0)'); lg.addColorStop(0.5, 'rgba(159,214,242,0.06)'); lg.addColorStop(1, 'rgba(159,214,242,0)');
      c.fillStyle = lg; c.fillRect(bx, PY0, 120, PY1 - PY0);
    }
    /* 杯底 */
    c.fillStyle = 'rgba(225,245,255,0.18)'; c.fillRect(PX0, 468, PX1 - PX0, 8);
    c.fillStyle = 'rgba(225,245,255,0.55)'; c.fillRect(PX0, 467, PX1 - PX0, 2);
    bulkWater(c, t, 1);
    crystal(c, t, 1);
    if (opt.under) opt.under(c);
    LEAVES.forEach(e => { if (t > e.t - 3 || e.att != null) leaver(c, e, t); });
    RETS.forEach(e => returner(c, e, t));
    c.restore();
    c.save(); c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,224,102,0.7)'; W5.rr(c, PX0, PY0, PX1 - PX0, PY1 - PY0, 16); c.stroke(); c.restore();
    beakerInset(c, t, 1, (crystalCount(t) - 120) / 45);
  }

  /* ───────── 第 1 步 ───────── */
  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    const ex = ease(seg(u, 1.2, 2.0));
    scene(c, s, {
      under: cc => {
        if (ex <= 0.02) return;
        C3.panel(cc, 300, 96, 486, 168, { a: ex, bg: 'rgba(11,26,21,0.62)', col: 'rgba(255,224,102,0.55)', dash: [8, 6] });
        C3.withA(cc, ex, () => {
          hydrated(cc, 420, 160, 'Na', 1.45, 0.5 * t, 1);
          hydrated(cc, 664, 160, 'Cl', 1.3, -0.45 * t, 1);
        });
      }
    });
    T(c, ex, L('O 端朝向 Na⁺', 'O end faces Na⁺'), 420, 236, COL.Na, 22, 'center', false, 230);
    T(c, ex * ease(seg(u, 2.4, 3.0)), L('H 端朝向 Cl⁻', 'H end faces Cl⁻'), 664, 236, COL.Cl, 22, 'center', false, 230);
    C3.title(c, k, L('水分子圍住離子', 'Water molecules surround the ions'));
    const nh = C3.countUntil(ATT, u);
    C3.counter(c, CX, ROW[0], CW, L('水合離子數', 'Hydrated'), nh, COL.teal, { a: k, size: 26, h: 50, flash: 1 - clamp01(C3.sinceLast(ATT, u) / 0.4) });
    crystalCounter(c, t, k * 0.9);
    legend(c, k);
    C3.caption(c, k * ease(seg(u, 3.2, 3.8)), L('極性水分子：O 端朝 Na⁺、H 端朝 Cl⁻，一個個貼上晶體表面', 'Polar water: O end toward Na⁺, H end toward Cl⁻, sticking to the surface'), COL.yellow);
  }

  /* ───────── 第 2 步 ───────── */
  function step2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    scene(c, s, {});
    C3.title(c, k, L('離子離開晶體：溶解', 'Ions leave the crystal: dissolving'));
    rateCounter(c, 0, L('離開晶體', 'Leaving'), rate(LT, t), COL.fwd, k, C3.sinceLast(LT, t));
    crystalCounter(c, t, k);
    legend(c, k);
    rateArrows(c, t, k * ease(seg(u, 0.6, 1.4)), ease(seg(u, 0.6, 1.6)), 0, 0);
    C3.caption(c, k * ease(seg(u, 2.4, 3.0)), L('表面離子帶著水分子外殼離開，晶體邊角變圓、變小', 'Surface ions leave wrapped in water; the crystal’s corners round off'), COL.yellow);
  }

  /* ───────── 第 3 步 ───────── */
  function step3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    scene(c, s, {});
    C3.title(c, k, L('離子回到晶體：析出', 'Ions return to the crystal: crystallizing'));
    rateCounter(c, 0, L('離開晶體', 'Leaving'), rate(LT, t), COL.fwd, k, C3.sinceLast(LT, t));
    rateCounter(c, 1, L('回到晶體', 'Returning'), rate(RT, t), COL.rev, k, C3.sinceLast(RT, t));
    crystalCounter(c, t, k);
    legend(c, k);
    rateArrows(c, t, k, 1, 0.5 * ease(seg(u, 0.8, 2.2)), 0);
    C3.caption(c, k * ease(seg(u, 3.0, 3.6)), L('回來的比離開的少：還沒飽和，晶體仍略小', 'Fewer return than leave: not saturated, the crystal still shrinks'), COL.yellow);
  }

  /* ───────── 第 4 步 ───────── */
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    scene(c, s, {});
    C3.title(c, k, L('飽和：兩邊速率相等', 'Saturated: the two rates are equal'));
    rateCounter(c, 0, L('離開晶體', 'Leaving'), rate(LT, t), COL.fwd, k, C3.sinceLast(LT, t));
    rateCounter(c, 1, L('回到晶體', 'Returning'), rate(RT, t), COL.rev, k, C3.sinceLast(RT, t));
    const eqA = k * ease(seg(u, 1.6, 2.2));
    T(c, eqA * (0.75 + 0.25 * Math.sin(t * 5)), '＝', 254, 146, COL.eq, 32);
    crystalCounter(c, t, k, COL.yellow);
    T(c, k * ease(seg(u, 2.6, 3.2)), L('大小不變', 'Size steady'), CX + CW / 2, 282, COL.yellow, 22, 'center', false, CW);
    legend(c, k);
    rateArrows(c, t, k, 1, lerp(0.5, 1, ease(seg(u, 0.3, 1.5))), eqA);
    P(c, k * ease(seg(u, 3.4, 4.0)), L('NaCl(固) ⇌ Na⁺(aq) + Cl⁻(aq)', 'NaCl(s) ⇌ Na⁺(aq) + Cl⁻(aq)'), 548, 112, COL.white, 24, 'center', false, 480);
    C3.caption(c, k * ease(seg(u, 5.0, 5.6)), L('飽和不是停止：離子仍一顆顆離開、回來，溶解速率＝析出速率', 'Saturated ≠ stopped: ions still leave and return; dissolving rate = crystallizing rate'), COL.yellow);
  }

  W5.register('nacl', {
    canvas: 'cvs-nacl',
    steps: [11, 11, 11, 12],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
