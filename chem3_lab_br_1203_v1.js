/* ==================================================================
   chem3_lab_br_1203_v1.js ｜ Tab 3 動手做：溴水加酸加鹼（濃度改變，平衡往哪邊移）
   依賴：chem3_common_1203_v1.js（window.C3）、chem3_labkit_1203_v1.js（C3Lab.make）。key=br、tab=tab3。
   版面：h2 → 小標 → 畫布 → 結果框 → 說明小字 → 操作鈕（AGENTS 3.5）；不畫手、不用輸入框。
   平衡式：Br₂（暗紅）＋ H₂O ⇌ H⁺ ＋ Br⁻ ＋ HBrO（只有 Br₂ 有顏色）
   畫面：左＝燒杯（暗紅溴水，顏色濃淡＝Br₂ 的量）、滴管垂直懸在杯口上方（自己壓扁、滴下液滴）、
         桌上兩小瓶「NaOH」「HCl」（可直接點瓶子）；
         右＝放大鏡（Br₂、H₂O、H⁺、Br⁻、HBrO、OH⁻ 粒子）＋ 圖例 ＋ 反應式 ⇌（箭頭長短標示方向）＋「Br₂ 的量（顏色深淺）」長條。
   流程：
     1 先猜（🤔 變深｜🤔 變淡）
     2 按「滴一滴 NaOH」（可連按，上限 8 滴）：OH⁻ 飛進放大鏡、撞掉一個 H⁺ 變成 H₂O（閃光），
       平衡向右：Br₂ 分裂成 Br⁻＋HBrO＋H⁺，Br₂ 變少、燒杯顏色變淡、長條下降；第一次滴 NaOH 時揭曉猜測（猜對 ✔；猜錯給提示）
     3 按「滴一滴 HCl」（上限 8 滴）：新的 H⁺ 飛進來，逆反應加快，平衡向左：Br⁻＋HBrO＋H⁺ 合成 Br₂，Br₂ 變多、顏色變深
     4 「⟲ 重來」
   實作重點：
     - 狀態 x ＝ （已滴 HCl 滴數）－（已滴 NaOH 滴數），範圍 −8…＋8。
       Br₂ 個數由 x 查表（四捨五入公式 BR2），Br⁻ ＝ HBrO ＝ 8 − Br₂，H⁺ ＝ Br⁻ ＋ x（限制在 1…8），
       所以「加 HCl → H⁺ 多、Br₂ 多；加 NaOH → H⁺ 少、Br₂ 少」彼此一致。
     - 燒杯顏色用同一個 x 算出 Br₂ 量 b（logistic），再慢慢追上目標值（約 2 秒）。
     - 放大鏡內粒子是小型「彈跳＋互斥」模擬（有狀態），粒子增減用淡入淡出與閃光，不會突然跳出來。
     - 每隔約 2 秒有一組「Br₂ 分裂、另一組 Br⁻＋HBrO＋H⁺ 合成」的互換，個數不變，示意「動態平衡：反應沒有停」。
   【示意／簡化（黃區）】
     ① 每一滴對應的顏色變化量、Br₂ 個數表、「一滴 NaOH 剛好中和一個 H⁺」皆為示意（用 logistic 曲線與四捨五入表），
        真實的變化量由濃度、溶液體積與平衡常數決定；最多 8 滴也是為了畫面清楚。
     ② Na⁺（來自 NaOH）、Cl⁻（來自 HCl）當旁觀者省略不畫；水分子只畫 3 個且數量不隨反應改變，反應物 H₂O 的消耗省略。
     ③ 粒子個數、大小、速度、飛行時間皆不按真實比例；HBrO 以「H–O–Br」彎曲小分子、淡色（＝無色）示意；
        HBrO 是弱酸（極少解離）、Br₂ 在水中的溶解度與其他副反應（例如鹼性下生成 BrO⁻）全部省略。
     ④ H⁺ 個數用 ＝ Br⁻ ＋ 加酸滴數 － 加鹼滴數 的簡化算法，並限制至少留 1 個（避免畫面上完全沒有 H⁺），不是真實的酸鹼度計算。
     ⑤ 「平衡達成後仍在互換」的頻率（約每 2 秒一組）只是示意，不代表真實的反應速率。
     ⑥ 顏色條與燒杯顏色是「Br₂ 量」的示意：真實溴水顏色與濃度不是線性關係。
     ⑦ 實驗台被框架插在 #tab3 最後面，所以「鉻酸根」與「溴水」兩個子分頁底下都看得到。
   ================================================================== */
(function () {
  'use strict';
  if (typeof C3Lab === 'undefined' || typeof C3 === 'undefined' || typeof W5 === 'undefined') return;
  const T = C3Lab.T, COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, hash = W5.hash, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ── 幾何（畫布 960×540） ── */
  const BENCH = 470, BX = 160, BW = 220, BH = 190, BOT = 468;      /* 桌面 y、燒杯中心 x／寬／高／杯底 */
  const DX = 205, TIPY = 262;                                       /* 滴管 x、管尖 y（杯口 y=278 上方） */
  const LX = 700, LY = 210, LR = 122;                               /* 放大鏡 */
  const MAXD = 8;                                                    /* 每種最多 8 滴 */
  const TEAL = '#4dd2ff', CORAL = '#ff8040';
  const BTL = { na: { cx: 330, name: 'NaOH', col: TEAL }, cl: { cx: 420, name: 'HCl', col: COL.Hp } };
  const BTW = 76, BTH = 108;

  /* 粒子池與尺寸 */
  const POOL = { br2: 7, brm: 7, hbro: 7, hp: 8, h2o: 3 };
  const RAD = { br2: 17, brm: 11, hbro: 18, hp: 11, h2o: 13 };
  const SPD = { br2: 20, brm: 30, hbro: 24, hp: 34, h2o: 26 };
  const TYPES = ['h2o', 'br2', 'hbro', 'brm', 'hp'];                 /* 畫的順序 */

  /* ── 狀態 x → 各種數量 ── */
  const bOf = x => 1 / (1 + Math.exp(-(0.33 * x + 0.2)));           /* Br₂ 量（0..1），x=0 時 ≈0.55 */
  const BR2 = x => clamp(Math.round(0.2 + 7 * bOf(x)), 1, 7);
  const countsOf = x => { const br2 = BR2(x), m = 8 - br2; return { br2, brm: m, hbro: m, hp: clamp(m + x, 1, 8) }; };
  const liqCol = b => { b = clamp01(b); const col = b < 0.4 ? C3.mixHex('#bfe3f0', '#e0a040', b / 0.4) : C3.mixHex('#e0a040', '#a8141c', (b - 0.4) / 0.6); return C3.rgba(col, 0.14 + 0.76 * b); };

  function init() {
    const S = {
      guess: '', judged: false, na: 0, cl: 0, land: { na: 0, cl: 0 }, last: '',
      queue: [], seq: C3Lab.Seq(), cur: '', sq: 0, dropK: -1, rip: -9,
      tt: 0, nudge: 0, bT: bOf(0), b: bOf(0), dir: 0, dirT: -9,
      hc: 1, ps: [], tr: [], fl: [], ev: [], swapT: 2.2
    };
    S.reset = () => {
      const n = init();
      Object.keys(n).forEach(k => { if (k !== 'reset') S[k] = n[k]; });
    };
    buildParticles(S);
    return S;
  }

  /* ── 放大鏡裡的粒子（小型模擬） ── */
  function freeSpot(S, rad) {
    let best = [LX, LY], bd = -1e9;
    for (let k = 0; k < 24; k++) {
      const a = hash(S.hc * 1.7 + k * 5.3) * TAU, d = Math.sqrt(hash(S.hc * 2.9 + k * 3.1 + 1)) * (LR - rad - 12);
      const x = LX + Math.cos(a) * d, y = LY + Math.sin(a) * d;
      let md = 1e9;
      for (const p of S.ps) { if (!p.on && p.a < 0.2) continue; md = Math.min(md, Math.hypot(p.x - x, p.y - y) - p.rad); }
      if (md > bd) { bd = md; best = [x, y]; }
    }
    S.hc++;
    return best;
  }
  function buildParticles(S) {
    const want = { br2: 4, brm: 4, hbro: 4, hp: 4, h2o: 3 };
    TYPES.forEach(type => {
      for (let i = 0; i < POOL[type]; i++) {
        const an = hash(S.hc * 3.3 + i * 1.9) * TAU;
        const p = {
          type, i, x: LX, y: LY, rad: RAD[type], spd: SPD[type], vx: Math.cos(an) * SPD[type], vy: Math.sin(an) * SPD[type],
          ang: hash(S.hc * 4.1 + i) * TAU, spin: (hash(S.hc * 5.9 + i * 2.3) - 0.5) * 1.6, ph: hash(S.hc * 7.7 + i) * TAU, a: 0, on: false
        };
        S.hc++;
        if (i < want[type]) { const sp = freeSpot(S, p.rad); p.x = sp[0]; p.y = sp[1]; p.a = 1; p.on = true; }
        S.ps.push(p);
      }
    });
  }
  function activate(S, p, x, y, a0) {
    p.x = x; p.y = y; p.a = a0 == null ? 0 : a0; p.on = true;
    const an = hash(S.hc++ * 2.3) * TAU; p.vx = Math.cos(an) * p.spd; p.vy = Math.sin(an) * p.spd;
  }
  function simulate(S, dt) {
    const ps = S.ps, N = 2, h = dt / N;
    for (let s = 0; s < N; s++) {
      for (const p of ps) {
        if (!p.on && p.a < 0.05) continue;
        const w = 0.9 * Math.sin(S.tt * 1.3 + p.ph) * h, cs = Math.cos(w), sn = Math.sin(w);
        const vx = p.vx * cs - p.vy * sn, vy = p.vx * sn + p.vy * cs;
        const sp = Math.hypot(vx, vy) || 1;
        p.vx = vx / sp * p.spd; p.vy = vy / sp * p.spd;
        p.x += p.vx * h; p.y += p.vy * h; p.ang += p.spin * h;
        const dx = p.x - LX, dy = p.y - LY, d = Math.hypot(dx, dy), lim = LR - p.rad - 8;
        if (d > lim) {
          const nx = dx / d, ny = dy / d, vn = p.vx * nx + p.vy * ny;
          if (vn > 0) { p.vx -= 2 * vn * nx; p.vy -= 2 * vn * ny; }
          p.x = LX + nx * lim; p.y = LY + ny * lim;
        }
      }
      for (let i = 0; i < ps.length; i++) {
        const A = ps[i]; if (!A.on && A.a < 0.3) continue;
        for (let j = i + 1; j < ps.length; j++) {
          const B = ps[j]; if (!B.on && B.a < 0.3) continue;
          const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 0.01, md = (A.rad + B.rad) * 0.9;
          if (d < md) {
            const nx = dx / d, ny = dy / d, push = (md - d) / 2;
            A.x -= nx * push; A.y -= ny * push; B.x += nx * push; B.y += ny * push;
            const rv = (B.vx - A.vx) * nx + (B.vy - A.vy) * ny;
            if (rv < 0) { A.vx += rv * nx; A.vy += rv * ny; B.vx -= rv * nx; B.vy -= rv * ny; }
          }
        }
      }
    }
    for (const p of ps) p.a = clamp01(p.a + (p.on ? 1 : -1) * dt * 2.4);
  }

  /* ── 事件排程與閃光 ── */
  function at(S, dt, fn) {
    const e = { at: S.tt + dt, fn };
    let i = S.ev.length; while (i > 0 && S.ev[i - 1].at > e.at) i--;
    S.ev.splice(i, 0, e);
  }
  const flash = (S, x, y, col) => S.fl.push({ x, y, t0: S.tt, col: col || COL.yellow });
  const near = (site, k) => [site[0] + Math.cos(k * 2.1 + 0.6) * 14, site[1] + Math.sin(k * 2.1 + 0.6) * 14];
  function clampIn(x, y, rad) {
    const dx = x - LX, dy = y - LY, d = Math.hypot(dx, dy), lim = LR - rad - 8;
    return d > lim ? [LX + dx / d * lim, LY + dy / d * lim] : [x, y];
  }
  /* 讓放大鏡裡的個數追上查表結果（減少者淡出＋閃光；增加者從反應位置淡入） */
  function applyCounts(S) {
    const x = S.land.cl - S.land.na, want = countsOf(x);
    const sitesBr2 = [], sitesProd = [];
    ['br2', 'brm', 'hbro', 'hp'].forEach(type => {
      const act = S.ps.filter(p => p.type === type && p.on);
      for (let k = act.length - 1; k >= want[type]; k--) {
        const p = act[k]; p.on = false;
        (type === 'br2' ? sitesBr2 : sitesProd).push([p.x, p.y]);
        flash(S, p.x, p.y, COL.yellow);
      }
    });
    let used = 0;
    ['br2', 'brm', 'hbro', 'hp'].forEach(type => {
      const act = S.ps.filter(p => p.type === type && p.on);
      const free = S.ps.filter(p => p.type === type && !p.on).sort((p, q) => p.a - q.a);
      for (let k = act.length; k < want[type] && free.length; k++) {
        const p = free.shift();
        const src = type === 'br2' ? sitesProd : sitesBr2;
        let pos;
        if (src.length) { pos = clampIn.apply(null, near(src[used % src.length], used).concat([p.rad])); used++; }
        else pos = freeSpot(S, p.rad);
        activate(S, p, pos[0], pos[1], 0);
      }
    });
  }
  /* 每滴的放大鏡動作 */
  function pickActive(S, type) {
    const act = S.ps.filter(p => p.type === type && p.on && p.a > 0.6);
    return act.length ? act[Math.floor(hash(S.hc++ * 1.3) * act.length) % act.length] : null;
  }
  function fxNa(S) {
    const tgt = pickActive(S, 'hp');
    const sx = LX + (hash(S.hc++ * 2.1) - 0.5) * 120, sy = LY - LR + 22;
    const tr = { kind: 'oh', t0: S.tt, dur: 0.9, sx, sy, tgt };
    S.tr.push(tr);
    at(S, 0.9, () => {
      const px = tgt ? tgt.x : LX, py = tgt ? tgt.y : LY;
      if (tgt) tgt.on = false;
      flash(S, px, py, TEAL);
      S.tr.push({ kind: 'h2o', t0: S.tt, dur: 1.7, x: px, y: py, ang: hash(S.hc++ * 3.7) * TAU });
    });
    at(S, 1.45, () => applyCounts(S));
  }
  function fxCl(S) {
    const sp = freeSpot(S, 11);
    const sx = LX + (hash(S.hc++ * 2.7) - 0.5) * 120, sy = LY - LR + 22;
    S.tr.push({ kind: 'hp', t0: S.tt, dur: 0.9, sx, sy, tx: sp[0], ty: sp[1] });
    at(S, 0.9, () => {
      const free = S.ps.filter(p => p.type === 'hp' && !p.on).sort((p, q) => p.a - q.a);
      if (free.length) activate(S, free[0], sp[0], sp[1], 1);
      flash(S, sp[0], sp[1], COL.Hp);
    });
    at(S, 1.45, () => applyCounts(S));
  }
  /* 動態平衡：一組 Br₂ 分裂、另一組 Br⁻＋HBrO＋H⁺ 合成，個數不變 */
  function swapEv(S) {
    const pick = (type, on) => S.ps.filter(p => p.type === type && p.on === on && (on ? p.a > 0.8 : p.a < 0.05));
    const A = pick('br2', true), fB = pick('br2', false);
    const prods = ['brm', 'hbro', 'hp'], act = prods.map(t => pick(t, true)), fr = prods.map(t => pick(t, false));
    if (!A.length || !fB.length || act.some(a => !a.length) || fr.some(a => !a.length)) return;
    const p1 = A[Math.floor(hash(S.hc++ * 1.1) * A.length) % A.length];
    const trio = act.map(a => a[Math.floor(hash(S.hc++ * 1.7) * a.length) % a.length]);
    const s1 = [p1.x, p1.y], s2 = [trio[0].x, trio[0].y];
    p1.on = false; trio.forEach(p => { p.on = false; });
    flash(S, s1[0], s1[1], COL.yellow); flash(S, s2[0], s2[1], COL.yellow);
    activate(S, fB[0], s2[0], s2[1], 0);
    fr.forEach((a, k) => { const q = clampIn.apply(null, near(s1, k).concat([a[0].rad])); activate(S, a[0], q[0], q[1], 0); });
  }

  /* ── 滴管動作 ── */
  function startDrop(S, kind) {
    S.seq.run([
      { d: 0.35, s: () => { S.cur = kind; }, u: p => { S.sq = ease(p); } },
      { d: 0.55, u: p => { S.dropK = p; }, e: () => { S.dropK = -1; land(S, kind); } },
      { d: 0.3, u: p => { S.sq = 1 - ease(p); }, e: () => { S.cur = ''; } }
    ]);
  }
  function land(S, kind) {
    S.land[kind]++; S.last = kind; S.dir = kind === 'na' ? 1 : -1; S.dirT = S.tt; S.rip = S.tt;
    S.bT = bOf(S.land.cl - S.land.na);
    if (kind === 'na' && !S.judged && S.guess) S.judged = true;
    if (kind === 'na') fxNa(S); else fxCl(S);
  }
  function press(S, kind) {
    if (!S.guess) { S.nudge = 2.2; return false; }
    if (S[kind] >= MAXD) return false;
    S[kind]++; S.queue.push(kind);
    return true;
  }

  /* ── 畫：HBrO（H–O–Br 彎曲，淡色＝無色） ── */
  function hbro(c, x, y, ang, a) {
    c.save(); c.globalAlpha *= a;
    W5.glow(c, x, y, 26, '#e8f4ff', 0.2);
    const bx = x + Math.cos(ang) * 12.5, by = y + Math.sin(ang) * 12.5;
    const ha = ang + 1.82, hx = x + Math.cos(ha) * 9, hy = y + Math.sin(ha) * 9;
    C3.bond(c, x, y, bx, by, { lw: 3 });
    C3.bond(c, x, y, hx, hy, { lw: 2.6 });
    C3.atom(c, bx, by, 'Br', 8.5, { col: '#e8c4c8', rim: '#a3737a' });
    C3.atom(c, x, y, 'O', 6.5, { col: '#ffb3a8' });
    C3.atom(c, hx, hy, 'H', 4.8, {});
    c.restore();
  }
  function drawP(c, p) {
    const a = p.a; if (a <= 0.02) return;
    if (p.type === 'br2') C3.br2(c, p.x, p.y, 9, p.ang, { a });
    else if (p.type === 'brm') C3.ion(c, p.x, p.y, 10, 'Br', { a });
    else if (p.type === 'hp') C3.ion(c, p.x, p.y, 10, 'H', { a });
    else if (p.type === 'hbro') hbro(c, p.x, p.y, p.ang, a);
    else C3.h2o(c, p.x, p.y, 7, p.ang, { a: a * 0.9 });
  }

  function paintLoupe(c, S) {
    const b = S.b;
    c.fillStyle = 'rgba(70,140,240,0.10)'; c.fillRect(LX - LR, LY - LR, 2 * LR, 2 * LR);
    c.fillStyle = C3.rgba('#b3202a', 0.04 + 0.2 * b); c.fillRect(LX - LR, LY - LR, 2 * LR, 2 * LR);
    TYPES.forEach(type => S.ps.forEach(p => { if (p.type === type) drawP(c, p); }));
    /* 飛行中的 OH⁻、H⁺、剛生成的 H₂O */
    S.tr.forEach(tr => {
      const u = clamp01((S.tt - tr.t0) / tr.dur);
      if (tr.kind === 'oh') {
        const px = tr.tgt ? tr.tgt.x : LX, py = tr.tgt ? tr.tgt.y : LY, e = ease(u);
        C3.ion(c, lerp(tr.sx, px, e), lerp(tr.sy, py, e) + Math.sin(u * 9) * 3, 10, 'OH', { glow: TEAL });
      } else if (tr.kind === 'hp') {
        const e = ease(u);
        C3.ion(c, lerp(tr.sx, tr.tx, e), lerp(tr.sy, tr.ty, e) + Math.sin(u * 9) * 3, 10, 'H', { glow: COL.Hp });
      } else {
        C3.h2o(c, tr.x + u * 6, tr.y - u * 10, 7, tr.ang + u * 1.2, { a: (1 - u) * 0.95 });
      }
    });
    S.fl.forEach(f => { const age = S.tt - f.t0; if (age < 0.6) C3.flash(c, f.x, f.y, 1 - age / 0.6, f.col, 24); });
  }

  /* ── 左：燒杯、滴管、瓶子 ── */
  function drawBottle(c, S, kind, t) {
    const B = BTL[kind], active = S.cur === kind;
    if (active) W5.glow(c, B.cx, BOT - 54, 78, B.col, 0.22 + 0.12 * Math.sin(t * 8));
    C3.bottle(c, B.cx, BOT, BTW, BTH, { level: 0.62, liq: C3.rgba(B.col, 0.3), liq2: C3.rgba(B.col, 0.5), cap: 1, t });
    C3.T(c, 1, B.name, B.cx, BOT - 34, COL.white, 22, 'center', false, BTW - 10);
  }
  function drawBeaker(c, S, t) {
    const bk = C3.beaker(c, BX, BOT, BW, BH, { level: 0.7, liq: liqCol(S.b), t });
    /* 杯裡飄的 Br₂（深紅小點，數量跟著 Br₂ 的量） */
    c.save();
    for (let i = 0; i < 14; i++) {
      const al = clamp01(14 * S.b - i) * 0.85; if (al <= 0.02) continue;
      const q = C3.bounce(90 + i, t, BX - BW / 2 + 16, bk.surfY + 16, BX + BW / 2 - 16, BOT - 16, 14);
      c.fillStyle = C3.rgba('#7a0f12', al); c.beginPath(); c.arc(q.x, q.y, 3.6, 0, TAU); c.fill();
    }
    c.restore();
    /* 液滴落下的漣漪 */
    const ra = (S.tt - S.rip) / 0.9;
    if (ra >= 0 && ra < 1) {
      c.save(); c.strokeStyle = 'rgba(246,243,234,' + (0.7 * (1 - ra)).toFixed(3) + ')'; c.lineWidth = 2.4;
      c.beginPath(); c.ellipse(DX, bk.surfY + 1, 8 + 40 * ease(ra), 3 + 8 * ease(ra), 0, 0, TAU); c.stroke(); c.restore();
    }
    C3.T(c, 1, T('溴水', 'Bromine water'), 24, 250, COL.dim, 22, 'left', false, 165);
    return bk;
  }
  function drawDropper(c, S, bk) {
    const rc = S.cur ? BTL[S.cur] : (S.last ? BTL[S.last] : BTL.na);
    C3.dropper(c, DX, TIPY, { len: 110, squeeze: S.sq, liq: C3.rgba(rc.col, 0.8), fill: 0.55 });
    if (S.cur) C3.T(c, 1, rc.name, DX + 30, 196, rc.col, 22, 'left');
    if (S.dropK >= 0) C3.drop(c, DX, C3.dripY(S.dropK, TIPY + 4, bk.surfY - 2), 5, C3.rgba(rc.col, 0.95), 1);
  }

  /* ── 右：圖例、反應式、量條 ── */
  function legend(c, y) {
    const items = [
      ['Br₂', '#ff6b6b', (x, yy) => C3.br2(c, x, yy, 5.5, 0.4)],
      ['H₂O', COL.water, (x, yy) => C3.h2o(c, x, yy, 5.5, 0.4)],
      ['H⁺', COL.Hp, (x, yy) => C3.ion(c, x, yy, 8, 'H')],
      ['Br⁻', COL.Brm, (x, yy) => C3.ion(c, x, yy, 8, 'Br')],
      ['HBrO', '#f1d9dc', (x, yy) => { c.save(); c.translate(x, yy); c.scale(0.75, 0.75); hbro(c, 0, 0, 0.4, 1); c.restore(); }],
      ['OH⁻', TEAL, (x, yy) => C3.ion(c, x, yy, 8, 'OH')]
    ];
    const gap = 16, ws = items.map(it => 26 + W5.tw(c, it[0], 18, false));
    let x = LX - (ws.reduce((a, b) => a + b, 0) + gap * (items.length - 1)) / 2;
    items.forEach((it, i) => {
      it[2](x + 11, y);
      C3.T(c, 1, it[0], x + 26, y, it[1], 18, 'left');
      x += ws[i] + gap;
    });
  }
  function equation(c, S, y, t) {
    const sz = 22, g = 22, aw = 70;
    const L = [['Br₂', '#ff6b6b'], [' ＋ ', COL.white], ['H₂O', COL.water]];
    const R = [['H⁺', COL.Hp], [' ＋ ', COL.white], ['Br⁻', COL.Brm], [' ＋ ', COL.white], ['HBrO', '#f1d9dc']];
    const wOf = P => P.reduce((a, q) => a + W5.tw(c, q[0], sz, false), 0);
    const wl = wOf(L), wr = wOf(R), total = wl + g + aw + g + wr;
    let x = LX - total / 2;
    const draw = P => P.forEach(q => { x += C3.T(c, 1, q[0], x, y, q[1], sz, 'left'); });
    draw(L); x += g;
    const acx = x + aw / 2;
    const pulse = S.dir ? Math.max(0, 1 - (S.tt - S.dirT) / 2.6) : 0.35 + 0.25 * Math.sin(t * 3);
    const fw = S.dir === 1 ? 1 : S.dir === -1 ? 0.5 : 0.8, rv = S.dir === -1 ? 1 : S.dir === 1 ? 0.5 : 0.8;
    C3.eqArrows(c, acx, y, aw, { fw, rv, pulse, lw: 4, gap: 9 });
    x += aw + g; draw(R);
  }

  /* ── 結果框 ── */
  const gName = g => g === 'dark' ? T('變深', 'darker') : T('變淡', 'lighter');
  function result(S) {
    const na = S.land.na, cl = S.land.cl;
    const base = `<div><span class="lw-y">${T('觀察：', 'Observation: ')}</span>${T('燒杯裡是<b>暗紅色溴水</b>，顏色來自 <b>Br₂</b>；它和水反應成 H⁺、Br⁻、HBrO，<b>只有 Br₂ 有顏色</b>。', 'The beaker holds <b>dark-red bromine water</b>; the color comes from <b>Br₂</b>, which reacts with water to give H⁺, Br⁻ and HBrO. <b>Only Br₂ is colored</b>.')}</div>`;
    if (!na && !cl) {
      if (!S.guess) return base + `<div class="lw-big lw-y">${T('👇 步驟 1：先猜猜看，加 NaOH 後，溴水的顏色會變深還是變淡？', '👇 Step 1: predict first. After adding NaOH, will the bromine water get darker or lighter?')}</div>`;
      return base + `<div><span class="lw-c">${T('已記錄你的預測：', 'Prediction saved: ')}</span>${T('加 NaOH 會', 'with NaOH it gets ')}${gName(S.guess)}</div><div class="lw-big lw-y">${T('👇 步驟 2：按「滴一滴 NaOH」（也可以點 NaOH 瓶），可連按，最多 8 滴。', '👇 Step 2: tap "Add a drop of NaOH" (or tap the NaOH bottle). You can press repeatedly, up to 8 drops.')}</div>`;
    }
    let h = `<div><span class="lw-y">${T('已滴：', 'Added: ')}</span>NaOH <b>${na}</b>${T(' 滴、', ' drops, ')}HCl <b>${cl}</b>${T(' 滴。', ' drops.')}</div>`;
    if (S.judged) {
      if (S.guess === 'light') h += `<div><span class="lw-ok">${T('✔ 你猜對了！', '✔ Spot on! ')}</span>${T('加 NaOH 後顏色變淡。', 'Adding NaOH made the color lighter.')}</div>`;
      else h += `<div><span class="lw-bad">${T('✘ 你猜「變深」，但實際變淡了。', '✘ You guessed "darker", but it got lighter. ')}</span>${T('提示：OH⁻ 會和生成物端的 H⁺ 反應，看放大鏡裡 H⁺ 被撞掉。', 'Hint: OH⁻ reacts with the H⁺ on the product side. Watch an H⁺ get hit in the magnifier.')}</div>`;
    }
    if (S.last === 'na') h += `<div><span class="lw-c">${T('加 NaOH：', 'Adding NaOH: ')}</span>${T('OH⁻ 和生成物端的 H⁺ 中和成水，生成物變少，<b style="color:#4dd2ff">平衡向右移</b>，Br₂ 被用掉，<b>顏色變淡</b>。', 'OH⁻ neutralizes the product-side H⁺ into water, so the products decrease and the <b style="color:#4dd2ff">equilibrium shifts right</b>. Br₂ is used up and the <b>color fades</b>.')}</div>`;
    else h += `<div><span class="lw-bad">${T('加 HCl：', 'Adding HCl: ')}</span>${T('生成物端的 H⁺ 變多，逆反應加快，<b style="color:#ff8040">平衡向左移</b>，Br₂ 變多，<b>顏色變深</b>。', 'The product-side H⁺ increases and the reverse reaction speeds up, so the <b style="color:#ff8040">equilibrium shifts left</b>. Br₂ increases and the <b>color deepens</b>.')}</div>`;
    let hint;
    if (S.na >= MAXD && S.cl === 0) hint = T('NaOH 已滴滿 8 滴，Br₂ 幾乎用完。👇 按「滴一滴 HCl」看它回來。', 'All 8 drops of NaOH are in and almost no Br₂ is left. 👇 Tap "Add a drop of HCl" to bring it back.');
    else if (S.cl >= MAXD) hint = T('HCl 已滴滿 8 滴。想再試一次就按「⟲ 重來」。', 'All 8 drops of HCl are in. Tap "⟲ Restart" to try again.');
    else if (!na) hint = T('👇 還沒驗證你的預測：按「滴一滴 NaOH」。', '👇 Your prediction is not tested yet: tap "Add a drop of NaOH".');
    else if (!cl) hint = T('👇 步驟 3：再按「滴一滴 HCl」，看看反過來會怎樣？', '👇 Step 3: now tap "Add a drop of HCl". What happens the other way?');
    else hint = T('👇 繼續滴看看顏色怎麼來回變；想重做就按「⟲ 重來」。', '👇 Keep adding drops and watch the color swing back and forth, or tap "⟲ Restart".');
    return h + `<div class="lw-big lw-y">${hint}</div>`;
  }

  /* ── 組裝實驗台 ── */
  const lab = C3Lab.make({
    key: 'br',
    tab: 'tab3',
    titleZh: '🧪 實驗台：溴水加酸加鹼',
    titleEn: '🧪 Lab Bench: Bromine Water with Acid & Base',
    subZh: '這是上面「延伸：溴水」那一題。先猜：加 NaOH 顏色會變深還是變淡？再按按鈕驗證。',
    subEn: 'This is the “Extension: bromine water” question above. Predict first: will NaOH make the color darker or lighter? Then press the buttons to test.',
    tipZh: '💡 每按一次滴一滴：看燒杯顏色、放大鏡裡 Br₂ 和 H⁺ 的個數，還有 ⇌ 哪一邊的箭頭變長。',
    tipEn: '💡 Each press adds one drop: watch the beaker color, the number of Br₂ and H⁺ in the magnifier, and which arrow of ⇌ grows longer.',
    init,

    pointer(S, type, x, y) {
      if (type !== 'down') return false;
      for (const k of ['na', 'cl']) {
        const B = BTL[k];
        if (x > B.cx - BTW / 2 - 6 && x < B.cx + BTW / 2 + 6 && y > BOT - BTH - 14 && y < BOT + 4) { press(S, k); return true; }
      }
      return false;
    },

    controls(S) {
      const pick = g => () => { S.guess = g; };
      return [
        {
          kind: 'buttons',
          items: [
            { id: 'gDark', cls: 'teal', zh: '🤔 猜：變深', en: '🤔 Guess: darker', active: () => S.guess === 'dark', disabled: () => S.judged, on: pick('dark') },
            { id: 'gLight', cls: 'teal', zh: '🤔 猜：變淡', en: '🤔 Guess: lighter', active: () => S.guess === 'light', disabled: () => S.judged, on: pick('light') }
          ]
        },
        {
          kind: 'buttons',
          items: [
            { id: 'na', cls: 'green', zh: '💧 滴一滴 NaOH', en: '💧 Add a drop of NaOH', disabled: () => !S.guess || S.na >= MAXD, on: () => press(S, 'na') },
            { id: 'cl', cls: 'coral', zh: '💧 滴一滴 HCl', en: '💧 Add a drop of HCl', disabled: () => !S.guess || S.cl >= MAXD, on: () => press(S, 'cl') },
            { id: 'reset', zh: '⟲ 重來', en: '⟲ Restart', on: () => S.reset() }
          ]
        }
      ];
    },

    step(S, dt) {
      S.tt += dt;
      if (S.nudge > 0) S.nudge = Math.max(0, S.nudge - dt);
      while (S.ev.length && S.ev[0].at <= S.tt) S.ev.shift().fn();
      if (!S.seq.busy && S.queue.length) startDrop(S, S.queue.shift());
      S.seq.step(dt);
      S.b += (S.bT - S.b) * (1 - Math.exp(-dt * 1.6));
      S.swapT -= dt;
      if (S.swapT <= 0) { S.swapT = 2.0 + hash(S.hc++ * 1.9) * 1.2; if (!S.ev.length) swapEv(S); }
      simulate(S, dt);
      S.fl = S.fl.filter(f => S.tt - f.t0 < 0.6);
      S.tr = S.tr.filter(r => S.tt - r.t0 < r.dur);
      return true;
    },

    result,

    snapshot(S) {
      const cnt = {}; Object.keys(POOL).forEach(k => { cnt[k] = S.ps.filter(p => p.type === k && p.on).length; });
      return {
        guess: S.guess, judged: S.judged, na: S.na, cl: S.cl, landNa: S.land.na, landCl: S.land.cl,
        b: +S.b.toFixed(3), bT: +S.bT.toFixed(3), dir: S.dir, busy: S.seq.busy, queue: S.queue.length,
        want: countsOf(S.land.cl - S.land.na), cnt
      };
    },

    draw(c, S) {
      const t = S.tt;
      C3.backdrop(c, { bench: BENCH });

      /* 頂端：已滴數量與放大鏡標題 */
      C3.P(c, 1, T('NaOH ' + S.land.na + '/8 滴', 'NaOH ' + S.land.na + '/8 drops'), 24, 60, TEAL, 22, 'left', false, 200);
      C3.P(c, 1, T('HCl ' + S.land.cl + '/8 滴', 'HCl ' + S.land.cl + '/8 drops'), 236, 60, COL.Hp, 22, 'left', false, 200);
      C3.P(c, 1, T('放大鏡：溴水裡的粒子', 'Magnifier: particles in bromine water'), LX, 60, COL.white, 22, 'center', false, 380);

      /* 左：瓶子、燒杯、滴管 */
      drawBottle(c, S, 'na', t); drawBottle(c, S, 'cl', t);
      const bk = drawBeaker(c, S, t);
      drawDropper(c, S, bk);
      const fx = 128, fy = 395;
      c.save(); c.strokeStyle = TEAL; c.lineWidth = 2.6; c.setLineDash([6, 5]);
      c.beginPath(); c.arc(fx, fy, 26 + Math.sin(t * 3) * 1.5, 0, TAU); c.stroke(); c.restore();

      /* 右：放大鏡 */
      C3.loupe(c, LX, LY, LR, 1, cc => paintLoupe(cc, S), { from: [fx + 20, fy - 12], rim: COL.yellow, handle: false });
      legend(c, 352);
      equation(c, S, 386, t);
      C3.meterBar(c, 478, 430, 444, 18, S.b, '#d83a3a', { label: T('Br₂ 的量（顏色深淺）', 'Amount of Br₂ (color depth)'), ghost: bOf(0) });
      const dtxt = S.dir === 1 ? T('平衡向右移 ⟶ Br₂ 變少', 'Shifts right ⟶ less Br₂') : S.dir === -1 ? T('⟵ 平衡向左移 Br₂ 變多', '⟵ Shifts left, more Br₂') : T('＝ 動態平衡：正、逆反應速率相等', '＝ Dynamic equilibrium: equal rates');
      C3.P(c, 1, dtxt, LX, 474, S.dir === 1 ? TEAL : S.dir === -1 ? CORAL : COL.yellow, 22, 'center', false, 440);

      /* 字幕條 */
      let cap, ccol = COL.yellow;
      if (S.nudge > 0 && !S.guess) { cap = T('請先在下方按「變深」或「變淡」猜一猜', 'Pick "darker" or "lighter" below first'); ccol = CORAL; }
      else if (!S.guess && !S.land.na && !S.land.cl) cap = T('步驟 1：先猜，加 NaOH 顏色會變深還是變淡？', 'Step 1: predict. Will NaOH make it darker or lighter?');
      else if (!S.land.na && !S.land.cl) cap = T('步驟 2：按「滴一滴 NaOH」（也可以點瓶子）', 'Step 2: tap "Add a drop of NaOH" (or tap the bottle)');
      else if (S.last === 'na') { cap = T('加 NaOH：H⁺ 被中和 → 平衡向右 → 顏色變淡', 'NaOH: H⁺ neutralized → shifts right → fades'); ccol = TEAL; }
      else { cap = T('加 HCl：H⁺ 變多 → 平衡向左 → 顏色變深', 'HCl: more H⁺ → shifts left → darkens'); ccol = CORAL; }
      C3.caption(c, 1, cap, ccol, 516);
    }
  });
})();
