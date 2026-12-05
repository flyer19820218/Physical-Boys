/* ==================================================================
   chem1_effective_1205_v1.js ｜ 有效碰撞的兩大要件（cvs-effective，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。本檔不改共用庫，分子畫法寫在檔內。
   畫風與同課 chem1_measure／chem1_speed 一致：深色黑板底、說明卡、計數器、蓋章結論；
   分子與閃圈顏色和本課「碰撞模擬器」動手做（chem1_lab_cc）一致：
     A＝青色球、身上一塊黃色「反應位置」（±60°，約 1/3 的方向）；B＝珊瑚色球；AB＝A、B 以白色發光鍵相連；
     碰撞閃圈：綠＝有效、灰＝方向不對、藍＝能量不夠。
   三種結果各有一個圖示徽章：灰圈＋旋轉箭頭＋✗（方向不對）、藍圈＋閃電＋✗（能量不夠）、綠圈＋✓（有效）。
   版面：
     第 1 步：左＝玻璃反應盒（x 30～600），右＝計數卡（A、B 互撞／方向不對／能量不夠／有效碰撞／有效比例／生成的 AB）；
             盒下方先放圖例（A 的黃色＝反應位置），最後換成字幕。
     第 2～4 步：左＝慢動作碰撞台（A 靜置在左、B 從右邊衝過來），右＝「有效碰撞檢查」卡：
             方向對嗎？／能量夠嗎？兩列打勾打叉，下面是「撞擊能量」量柱（每一次碰撞一根，①②），黃色虛線＝Ea（活化能）。
   四步（steps [10,10,10,11]）：
     1 分子不停亂撞 — 盒內 18 顆分子（A、B 各半）真的彼此彈性碰撞（確定性模擬）；每次 A–B 相撞閃一圈並計數，
       灰圈／藍圈都彈開；約 4.5 s、7.6 s 各有一次綠色閃光，A、B 結合成 AB（「有效！」小牌）；
       10 秒約 55 次碰撞（方向不對約 12、能量不夠約 41）只有 2 次有效；蓋章「大部分的碰撞都沒用！」。
     2 方向不對：彈開 — ① A 的黃色位置朝後（背面對著 B）、② 朝上（側面對著 B）；
       B 先往後一縮（預備）、抖動蓄力，再拖著殘影高速衝來，量柱衝過 Ea（能量 ✓）；
       撞上的是青色背面／側面：灰色閃圈＋白色火花、兩顆球被壓扁再彈開、A 被撞得打轉；方向 ✗；蓋章「用背面撞：彈開」「用側面撞：彈開」（英文 Back hit／Side hit）。
     3 能量不夠：彈開 — 黃色位置對準 B（黃色虛線瞄準、方向 ✓），但 B 慢慢飄過來：
       ① 量柱遠低於 Ea（撞得太慢）、② 差一點到 Ea（還是彈開）；輕輕碰一下，藍色閃圈、黃色位置與 B 之間閃出一條虛線「差一點成鍵」又斷掉，B 慢慢退回；能量 ✗。
     4 方向對＋能量夠 — A 先轉身把黃色位置對準 B（瞄準框鎖定、方向 ✓），B 蓄力衝來、量柱越過 Ea（Ea 線閃亮、能量 ✓）；
       撞擊瞬間綠色星芒閃光＋衝擊圈＋火花，兩球壓扁後拉近、白色新鍵亮起，結合成 AB 並慢慢轉動漂移；
       蓋章「有效碰撞！」，再出現算式卡「方向對 ✓ ＋ 能量夠 ✓ ＝ 有效碰撞」，最後蓋章「兩個條件缺一不可」。
   【示意／簡化（黃區）】
     ① 分子畫成圓球、反應位置畫成 ±60° 的黃色扇形（與動手做相同，約 1/3 方向算對），不是真實分子形狀與大小。
     ② 第 1 步是 2D 彈性碰撞的確定性模擬（18 顆、半徑 18 px、速度約 110 px/s 高斯分布；相對法向速度 > 240 px/s 算能量夠），
       用固定種子（803）挑出「約 55 次碰撞、2 次有效、兩次有效都在盒子中間看得到」的一段；次數與比例只是示意（真實氣體每秒碰撞數億次，有效比例更小），
       也和下一頁模擬器的數字不同；能量不夠（藍圈）占大多數，是因為這段設定的溫度偏低。
     ③ 第 2～4 步是慢動作；量柱高度、Ea 位置（量柱一半高）與各次撞擊能量（約 0.80、0.86／0.22、0.44／0.84）都是示意。
     ④ 撞擊時球被壓扁、火花、A 被撞得打轉、AB 的鍵長與鍵的發光，都是為了看清楚而誇大的畫法。
     ⑤ 「舊鍵斷開、新鍵形成」只畫成 A、B 之間出現一條新鍵（本例 A、B 視為單一粒子，沒有畫出 A、B 內部原本的鍵）。
     ⑥ 不畫手；draw 為時間純函式（第 1 步的模擬第一次畫時算好一次存起來，同一時間永遠畫出同一格）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const INK = '#0b1a15';
  const ACOL = '#4dd2ff', BCOL = '#ff8040', SITE = '#ffe066';
  const C_OK = '#4ade80', C_DIR = '#a3b8b0', C_EN = '#4dd2ff';     /* 與動手做的閃圈同色 */
  const HALF = Math.PI / 3;                                          /* 反應位置半角 ±60° */
  const bump = k => (k <= 0 || k >= 1) ? 0 : Math.sin(Math.PI * k);
  const easeOut = k => 1 - Math.pow(1 - clamp01(k), 3);

  /* ══════════════ 分子畫法 ══════════════ */
  function specular(c, r) {
    const hg = c.createRadialGradient(-r * 0.38, -r * 0.42, 0, -r * 0.38, -r * 0.42, r * 0.62);
    hg.addColorStop(0, 'rgba(255,255,255,0.55)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = hg; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  }
  function rim(c, r) { c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = Math.max(1.2, r * 0.045); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); }
  function letter(c, str, x, y, r) {
    if (r < 13) return;
    const sz = r >= 30 ? 26 : 16;
    c.font = W5.font(sz, true); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,0.35)'; c.strokeText(str, x, y + 1);
    c.fillStyle = INK; c.fillText(str, x, y + 1);
  }
  /* A：青色球＋黃色反應位置（朝 ang）；o.a 透明度、o.sq 壓扁量（沿 x）、o.halo 光暈強度、o.siteGlow 反應位置發光 */
  function molA(c, x, y, r, ang, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    C3.withA(c, a, () => {
      if (o.halo !== 0) W5.glow(c, x, y, r * 1.9, ACOL, 0.16 * (o.halo == null ? 1 : o.halo));
      if (o.siteGlow > 0.02) W5.glow(c, x + Math.cos(ang) * r * 0.85, y + Math.sin(ang) * r * 0.85, r * 1.3, SITE, 0.55 * o.siteGlow);
      c.save(); c.translate(x, y); if (o.sq) c.scale(1 - o.sq, 1 + o.sq * 0.6);
      W5.ball(c, 0, 0, r, ACOL);
      c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
      const sg = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.08, 0, 0, r * 1.05);
      sg.addColorStop(0, '#fff8d2'); sg.addColorStop(0.45, SITE); sg.addColorStop(1, '#a88412');
      c.fillStyle = sg; c.beginPath(); c.moveTo(Math.cos(ang) * r * 0.16, Math.sin(ang) * r * 0.16); c.arc(0, 0, r + 1, ang - HALF, ang + HALF); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(110,84,10,0.65)'; c.lineWidth = Math.max(1, r * 0.05); c.stroke();
      specular(c, r);
      c.restore();
      rim(c, r);
      /* 反應位置外緣一道亮邊 */
      c.strokeStyle = W5.rgba(SITE, 0.85); c.lineWidth = Math.max(1.5, r * 0.07); c.beginPath(); c.arc(0, 0, r + r * 0.03, ang - HALF + 0.05, ang + HALF - 0.05); c.stroke();
      if (o.label !== false) letter(c, 'A', -Math.cos(ang) * r * 0.3, -Math.sin(ang) * r * 0.3, r);
      c.restore();
    });
  }
  function molB(c, x, y, r, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    C3.withA(c, a, () => {
      if (o.halo !== 0) W5.glow(c, x, y, r * 1.9, BCOL, 0.16 * (o.halo == null ? 1 : o.halo));
      c.save(); c.translate(x, y); if (o.sq) c.scale(1 - o.sq, 1 + o.sq * 0.6);
      W5.ball(c, 0, 0, r, BCOL);
      specular(c, r); rim(c, r);
      if (o.label !== false) letter(c, 'B', 0, 0, r);
      c.restore();
    });
  }
  /* AB：A、B 以白色發光鍵相連（軸向 ax，A 在後、B 在前）；d＝兩球心距離 */
  function molAB(c, x, y, r, ax, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const d = o.d == null ? r * 1.7 : o.d, ux = Math.cos(ax), uy = Math.sin(ax);
    const xa = x - ux * d / 2, ya = y - uy * d / 2, xb = x + ux * d / 2, yb = y + uy * d / 2;
    C3.withA(c, a, () => {
      W5.glow(c, x, y, r * 2.6, C_OK, 0.18 * (o.halo == null ? 1 : o.halo));
      molA(c, xa, ya, r, ax, { halo: 0, label: o.label });
      molB(c, xb, yb, r, { halo: 0, label: o.label });
      /* 新鍵：接觸處一段白色發光短棒 */
      const bk = o.bond == null ? 1 : o.bond;
      if (bk > 0.02) {
        const jx = xa + ux * r * 0.92, jy = ya + uy * r * 0.92;
        W5.glow(c, jx, jy, r * (0.9 + 0.5 * (o.pulse || 0)), '#ffffff', 0.5 * bk);
        c.save(); c.globalAlpha *= bk; c.lineCap = 'round';
        c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = Math.max(3, r * 0.2);
        c.beginPath(); c.moveTo(jx - uy * r * 0.42, jy + ux * r * 0.42); c.lineTo(jx + uy * r * 0.42, jy - ux * r * 0.42); c.stroke();
        c.restore();
      }
    });
  }

  /* ══════════════ 碰撞效果 ══════════════ */
  function rings(c, x, y, col, k, r0, r1) {
    if (k <= 0 || k >= 1) return;
    c.save(); c.strokeStyle = col;
    for (let i = 0; i < 2; i++) {
      const kk = clamp01(k * 1.25 - i * 0.25); if (kk <= 0 || kk >= 1) continue;
      c.globalAlpha = (1 - kk) * (i ? 0.55 : 0.95); c.lineWidth = i ? 2.5 : 4.5;
      c.beginPath(); c.arc(x, y, lerp(r0, r1, easeOut(kk)), 0, TAU); c.stroke();
    }
    c.restore();
  }
  function sparks(c, x, y, k, col, n, seed, len, spread, dir) {
    if (k <= 0 || k >= 1) return;
    c.save(); c.lineCap = 'round'; c.strokeStyle = col; c.globalAlpha = 1 - k;
    for (let i = 0; i < n; i++) {
      const an = (dir || 0) + (i / n - 0.5) * (spread || TAU) + (hash(seed + i) - 0.5) * 0.35;
      const L1 = len * (0.6 + 0.6 * hash(seed + i * 3.1)), r0 = L1 * easeOut(k) * 0.6, r1 = L1 * easeOut(k);
      c.lineWidth = 2.5 + 1.5 * hash(seed + i * 7.7);
      c.beginPath(); c.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); c.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); c.stroke();
    }
    c.restore();
  }
  /* 速度線＋殘影（物體往左跑，線拖在右側） */
  function streaks(c, x, y, r, sp, col) {
    if (sp <= 0.02) return;
    c.save(); c.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const yy = y + (i - 1) * r * 0.55, x0 = x + r * (i === 1 ? 1.05 : 0.9) + 6, len = (i === 1 ? 70 : 48) * sp;
      const g = c.createLinearGradient(x0, 0, x0 + len, 0); g.addColorStop(0, W5.rgba(col, 0.75 * Math.min(1, sp))); g.addColorStop(1, W5.rgba(col, 0));
      c.strokeStyle = g; c.lineWidth = i === 1 ? 4 : 3; c.beginPath(); c.moveTo(x0, yy); c.lineTo(x0 + len, yy); c.stroke();
    }
    c.restore();
  }
  /* 結果徽章：kind 'ok'｜'dir'｜'en' */
  function badge(c, x, y, kind, k, r) {
    const kk = clamp01(k); if (kk <= 0.02) return;
    r = r || 22; const col = kind === 'ok' ? C_OK : kind === 'dir' ? C_DIR : C_EN;
    const sc = lerp(1.6, 1, ease(kk));
    c.save(); c.globalAlpha *= Math.min(1, kk * 2.2); c.translate(x, y); c.scale(sc, sc);
    W5.glow(c, 0, 0, r * 2, col, 0.35);
    c.fillStyle = 'rgba(11,26,21,0.95)'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.strokeStyle = col; c.lineWidth = 3.5; c.stroke();
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (kind === 'ok') {
      c.strokeStyle = C_OK; c.lineWidth = r * 0.22;
      c.beginPath(); c.moveTo(-r * 0.45, r * 0.02); c.lineTo(-r * 0.12, r * 0.36); c.lineTo(r * 0.5, -r * 0.38); c.stroke();
    } else if (kind === 'dir') {
      /* 旋轉箭頭：方向（取向）不對 */
      c.strokeStyle = '#e4ece8'; c.fillStyle = '#e4ece8'; c.lineWidth = r * 0.14;
      c.beginPath(); c.arc(0, 0, r * 0.5, -Math.PI * 0.15, Math.PI * 1.35); c.stroke();
      const ea = Math.PI * 1.35, ex = Math.cos(ea) * r * 0.5, ey = Math.sin(ea) * r * 0.5;
      c.beginPath(); c.moveTo(ex + r * 0.26, ey - r * 0.02); c.lineTo(ex - r * 0.06, ey - r * 0.3); c.lineTo(ex - r * 0.1, ey + r * 0.14); c.closePath(); c.fill();
    } else {
      /* 閃電：能量 */
      c.fillStyle = C_EN;
      c.beginPath(); c.moveTo(r * 0.12, -r * 0.62); c.lineTo(-r * 0.36, r * 0.08); c.lineTo(-r * 0.02, r * 0.08); c.lineTo(-r * 0.14, r * 0.62); c.lineTo(r * 0.38, -r * 0.1); c.lineTo(r * 0.04, -r * 0.1); c.closePath(); c.fill();
    }
    if (kind !== 'ok') {
      /* 右下角紅色小 ✗ */
      const cx = r * 0.72, cy = r * 0.72, cr = r * 0.42;
      c.fillStyle = 'rgba(11,26,21,0.95)'; c.beginPath(); c.arc(cx, cy, cr, 0, TAU); c.fill();
      c.strokeStyle = COL.red; c.lineWidth = 2.5; c.stroke();
      c.lineWidth = r * 0.12; const d = cr * 0.45;
      c.beginPath(); c.moveTo(cx - d, cy - d); c.lineTo(cx + d, cy + d); c.moveTo(cx + d, cy - d); c.lineTo(cx - d, cy + d); c.stroke();
    }
    c.restore();
  }
  /* 勾／叉／待定（檢查卡用） */
  function mark(c, x, y, v, k) {
    const kk = clamp01(k);
    if (!v || kk <= 0.02) {
      c.save(); c.fillStyle = 'rgba(246,243,234,0.10)'; c.beginPath(); c.arc(x, y, 17, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 2; c.setLineDash([4, 4]); c.stroke(); c.restore();
      if (!v || kk <= 0.02) return;
    }
    const col = v > 0 ? C_OK : COL.red, sc = lerp(1.3, 1, ease(kk));
    c.save(); c.globalAlpha *= Math.min(1, kk * 2); c.translate(x, y); c.scale(sc, sc);
    if (kk < 1) W5.glow(c, 0, 0, 34, col, 0.4 * (1 - kk));
    c.fillStyle = 'rgba(11,26,21,0.95)'; c.beginPath(); c.arc(0, 0, 19, 0, TAU); c.fill();
    c.strokeStyle = col; c.lineWidth = 3; c.stroke();
    c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 5;
    c.beginPath();
    if (v > 0) { c.moveTo(-9, 0); c.lineTo(-3, 7); c.lineTo(10, -8); }
    else { c.moveTo(-7, -7); c.lineTo(7, 7); c.moveTo(7, -7); c.lineTo(-7, 7); }
    c.stroke(); c.restore();
  }

  /* ══════════════ 第 1 步：確定性彈性碰撞模擬 ══════════════ */
  const BX0 = 30, BY0 = 92, BX1 = 600, BY1 = 470;               /* 反應盒外框 */
  const SP = { R: 18, N: 18, sd: 110, EAV: 240, X0: 38, Y0: 100, X1: 592, Y1: 462, T: 10.3, seed: 803 };
  let SIM = null;
  function runSim() {
    const { R, N, sd, EAV, X0, Y0, X1, Y1 } = SP, RAB = R * 1.45, seed = SP.seed;
    let kk = 0; const rnd = () => hash(seed * 1000 + (kk++) * 7.13);
    const g = () => { const u = 1 - rnd(), v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); };
    const ps = [];
    for (let i = 0; i < N; i++) {
      let x, y, ok, tries = 0;
      do { x = X0 + R + rnd() * (X1 - X0 - 2 * R); y = Y0 + R + rnd() * (Y1 - Y0 - 2 * R); ok = ps.every(p => Math.hypot(p.x - x, p.y - y) > 2 * R + 6); } while (!ok && tries++ < 200);
      ps.push({ id: i, t: i % 2 ? 'B' : 'A', x, y, vx: g() * sd, vy: g() * sd, a: rnd() * TAU, va: (rnd() - 0.5) * 2.4, m: 1, r: R });
    }
    const ev = [], frames = [], dt = 1 / 240; let nid = N;
    for (let s = 0; s <= SP.T * 240; s++) {
      if (s % 4 === 0) frames.push(ps.filter(p => !p.dead).map(p => [p.id, p.t, p.x, p.y, p.a]));
      const tt = s * dt;
      for (const p of ps) {
        if (p.dead) continue;
        p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
        if (p.x < X0 + p.r) { p.x = X0 + p.r; p.vx = Math.abs(p.vx); } if (p.x > X1 - p.r) { p.x = X1 - p.r; p.vx = -Math.abs(p.vx); }
        if (p.y < Y0 + p.r) { p.y = Y0 + p.r; p.vy = Math.abs(p.vy); } if (p.y > Y1 - p.r) { p.y = Y1 - p.r; p.vy = -Math.abs(p.vy); }
      }
      for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
        const a = ps[i], b = ps[j]; if (a.dead || b.dead) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d >= a.r + b.r || d === 0) continue;
        const nx = dx / d, ny = dy / d, rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (rv <= 0) continue;
        const mx = a.x + nx * a.r, my = a.y + ny * a.r;
        if ((a.t === 'A' && b.t === 'B') || (a.t === 'B' && b.t === 'A')) {
          const A = a.t === 'A' ? a : b, hit = a.t === 'A' ? Math.atan2(ny, nx) : Math.atan2(-ny, -nx);
          const diff = Math.abs((((hit - A.a) % TAU) + 3 * Math.PI) % TAU - Math.PI);
          const dOK = diff < HALF, eOK = rv > EAV;
          if (dOK && eOK) {
            a.dead = b.dead = true;
            ps.push({ id: nid++, t: 'AB', x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, vx: (a.vx + b.vx) / 2, vy: (a.vy + b.vy) / 2, a: hit, va: (rnd() - 0.5) * 1.2, m: 2, r: RAB });
            ev.push({ t: tt, x: mx, y: my, k: 'ok' });
            continue;
          }
          ev.push({ t: tt, x: mx, y: my, k: eOK ? 'dir' : 'en' });
        }
        const M = a.m + b.m, j2 = 2 * rv / M;
        a.vx -= j2 * b.m * nx; a.vy -= j2 * b.m * ny; b.vx += j2 * a.m * nx; b.vy += j2 * a.m * ny;
        const ov = a.r + b.r - d; a.x -= nx * ov / 2; a.y -= ny * ov / 2; b.x += nx * ov / 2; b.y += ny * ov / 2;
      }
    }
    return { ev, frames };
  }
  const sim = () => SIM || (SIM = runSim());

  function glassBox(c, a, t) {
    C3.withA(c, a, () => {
      const g = c.createLinearGradient(0, BY0, 0, BY1); g.addColorStop(0, 'rgba(14,30,25,0.92)'); g.addColorStop(1, 'rgba(9,22,18,0.95)');
      c.fillStyle = g; W5.rr(c, BX0, BY0, BX1 - BX0, BY1 - BY0, 14); c.fill();
      /* 玻璃壁：外框＋內框兩道線，左上角一道反光 */
      c.strokeStyle = 'rgba(190,230,240,0.55)'; c.lineWidth = 3; W5.rr(c, BX0, BY0, BX1 - BX0, BY1 - BY0, 14); c.stroke();
      c.strokeStyle = 'rgba(190,230,240,0.18)'; c.lineWidth = 1.5; W5.rr(c, BX0 + 6, BY0 + 6, BX1 - BX0 - 12, BY1 - BY0 - 12, 10); c.stroke();
    });
  }

  /* 計數卡 */
  const KX = 620, KW = 310, KY0 = 92, KY1 = 470;
  function countRow(c, a, y, ring, label, val, col, fl) {
    if (fl > 0.02) W5.glow(c, KX + KW - 46, y, 60, ring || COL.white, 0.4 * fl);
    if (ring) C3.withA(c, a, () => { c.strokeStyle = ring; c.lineWidth = 3.5; c.beginPath(); c.arc(KX + 30, y, 11, 0, TAU); c.stroke(); });
    T(c, a, label, KX + (ring ? 52 : 20), y, '#cfdad5', 22, 'left', false, 170);
    c.save(); c.globalAlpha *= a; c.translate(KX + KW - 20, y); const sc = 1 + 0.25 * fl; c.scale(sc, sc);
    W5.label(c, String(val), 0, 0, col, 28, 'right', true); c.restore();
  }

  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    glassBox(c, k, t);
    const S = sim(), fi = Math.max(0, Math.min(S.frames.length - 1, Math.floor(u * 60))), fr = S.frames[fi];
    const evs = S.ev.filter(e => e.t <= u);
    C3.withA(c, k, () => {
      c.save(); W5.rr(c, BX0 + 2, BY0 + 2, BX1 - BX0 - 4, BY1 - BY0 - 4, 12); c.clip();
      /* 閃圈（0.6 s） */
      for (const e of evs) {
        const q = (u - e.t) / 0.6; if (q >= 1) continue;
        const col = e.k === 'ok' ? C_OK : e.k === 'dir' ? C_DIR : C_EN;
        if (e.k === 'ok') { C3.flash(c, e.x, e.y, bump(q * 0.9 + 0.1), C_OK, 46); rings(c, e.x, e.y, C_OK, q, 16, 64); }
        else { rings(c, e.x, e.y, col, q, 12, 42); if (e.k === 'dir') sparks(c, e.x, e.y, q * 1.4, '#ffffff', 6, e.t * 100, 26); }
      }
      for (const p of fr) {
        const [id, ty, x, y, a] = p;
        if (ty === 'A') molA(c, x, y, SP.R, a, { halo: 0.8 });
        else if (ty === 'B') molB(c, x, y, SP.R, { halo: 0.8 });
      }
      for (const p of fr) {
        const [id, ty, x, y, a] = p; if (ty !== 'AB') continue;
        const born = S.ev.filter(e => e.k === 'ok')[id - SP.N], age = born ? u - born.t : 9;
        const pop = 1 + 0.35 * bump(clamp01(age / 0.5));
        molAB(c, x, y, SP.R * 0.86 * pop, a, { halo: 1.8 + 2 * Math.max(0, 1 - age / 1.2), pulse: 0.5 + 0.5 * Math.sin(t * 6) });
      }
      c.restore();
    });
    /* 有效碰撞的小牌 */
    S.ev.filter(e => e.k === 'ok').forEach((e, i) => {
      const age = u - e.t; if (age < 0 || age > 2.0) return;
      const a = k * ease(seg(age, 0.05, 0.3)) * (1 - ease(seg(age, 1.6, 2.0)));
      const lift = 10 * ease(seg(age, 0, 0.5));
      const y = e.y < BY0 + 90 ? e.y + 62 : e.y - 52 - lift;
      P(c, a, L('有效！→ AB', 'Effective! → AB'), Math.max(BX0 + 100, Math.min(BX1 - 100, e.x)), y, C_OK, 22, 'center', false, 200);
    });
    /* 計數卡 */
    const n = { all: 0, dir: 0, en: 0, ok: 0 }, last = { all: -9, dir: -9, en: -9, ok: -9 };
    for (const e of evs) { n.all++; n[e.k]++; last.all = e.t; last[e.k] = e.t; }
    const fl = key => clamp01(1 - (u - last[key]) / 0.45);
    C3.panel(c, KX, KY0, KW, KY1 - KY0, { a: k, bg: 'rgba(11,26,21,0.9)', col: 'rgba(246,243,234,0.3)' });
    T(c, k, L('A、B 碰撞計數', 'A–B collision count'), KX + KW / 2, KY0 + 30, COL.white, 22, 'center', false, KW - 30);
    C3.withA(c, k, () => { c.strokeStyle = 'rgba(246,243,234,0.2)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(KX + 18, KY0 + 54); c.lineTo(KX + KW - 18, KY0 + 54); c.stroke(); });
    countRow(c, k, KY0 + 86, null, L('互撞次數', 'Collisions'), n.all, COL.yellow, fl('all') * 0.6);
    countRow(c, k, KY0 + 134, C_DIR, L('方向不對', 'Wrong direction'), n.dir, COL.white, fl('dir'));
    countRow(c, k, KY0 + 178, C_EN, L('能量不夠', 'Too little energy'), n.en, COL.white, fl('en'));
    countRow(c, k, KY0 + 222, C_OK, L('有效碰撞', 'Effective'), n.ok, C_OK, fl('ok'));
    C3.withA(c, k, () => { c.strokeStyle = 'rgba(246,243,234,0.2)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(KX + 18, KY0 + 252); c.lineTo(KX + KW - 18, KY0 + 252); c.stroke(); });
    const pct = n.all ? n.ok / n.all * 100 : 0;
    T(c, k, L('有效比例', 'Effective share'), KX + 20, KY0 + 282, '#cfdad5', 22, 'left', false, 180);
    T(c, k, pct.toFixed(0) + '%', KX + KW - 20, KY0 + 282, C_OK, 26, 'right', true);
    /* 比例條：灰、藍、綠三段堆疊 */
    C3.withA(c, k, () => {
      const x0 = KX + 20, w = KW - 40, y0 = KY0 + 302, h = 20;
      c.fillStyle = 'rgba(246,243,234,0.08)'; W5.rr(c, x0, y0, w, h, 8); c.fill();
      if (n.all) {
        c.save(); W5.rr(c, x0, y0, w, h, 8); c.clip();
        let xx = x0; [['dir', C_DIR], ['en', C_EN], ['ok', C_OK]].forEach(([kk, cl]) => { const ww = w * n[kk] / n.all; c.fillStyle = W5.rgba(cl, kk === 'ok' ? 1 : 0.55); c.fillRect(xx, y0, ww, h); xx += ww; });
        c.restore();
      }
      c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 1.5; W5.rr(c, x0, y0, w, h, 8); c.stroke();
    });
    /* 生成的 AB */
    C3.withA(c, k, () => molAB(c, KX + 40, KY0 + 350, 11, 0, { halo: 0.6, label: false }));
    T(c, k, L('生成的 AB', 'AB formed'), KX + 66, KY0 + 350, '#cfdad5', 22, 'left', false, 160);
    c.save(); c.globalAlpha *= k; c.translate(KX + KW - 20, KY0 + 350); const sc = 1 + 0.25 * fl('ok'); c.scale(sc, sc);
    W5.label(c, String(n.ok), 0, 0, C_OK, 28, 'right', true); c.restore();

    /* 圖例（盒子下方，字幕出現前） */
    const la = k * (1 - ease(seg(u, 8.3, 8.7)));
    if (la > 0.02) {
      const sA = L('A（黃色＝反應位置）', 'A (yellow = reactive site)'), sB = 'B';
      const wA = W5.tw(c, sA, 22, false), wB = W5.tw(c, sB, 22, false), tot = 26 + 8 + wA + 40 + 26 + 8 + wB;
      let x = 315 - tot / 2; const y = 504;
      C3.withA(c, la, () => {
        c.fillStyle = 'rgba(11,26,21,0.85)'; W5.rr(c, x - 18, y - 22, tot + 36, 44, 14); c.fill();
        c.strokeStyle = 'rgba(246,243,234,0.25)'; c.lineWidth = 1.5; c.stroke();
        molA(c, x + 13, y, 13, -0.4 + 0.3 * Math.sin(t * 1.5), { halo: 0.6 });
      });
      T(c, la, sA, x + 34, y, COL.white, 22, 'left'); x += 34 + wA + 40;
      C3.withA(c, la, () => molB(c, x + 13, y, 13, { halo: 0.6 }));
      T(c, la, sB, x + 34, y, COL.white, 22, 'left');
    }
    C3.stamp(c, L('大部分的碰撞都沒用！', 'Most collisions do nothing!'), 315, 282, COL.coral, seg(u, 8.0, 8.5), k, 30, 500);
    C3.title(c, k, L('分子不停亂撞，但大部分撞了也沒用', 'Molecules collide nonstop, but most hits do nothing'));
    C3.caption(c, ease(seg(u, 8.7, 9.3)), L('撞了好幾十次，只有零星幾次是有效碰撞', 'Dozens of collisions, only a few are effective'), COL.yellow, 504);
  }

  /* ══════════════ 第 2～4 步：慢動作碰撞台＋檢查卡 ══════════════ */
  const SX0 = 30, SY0 = 92, SX1 = 620, SY1 = 470;
  const QX = 640, QW = 290, QY0 = 92, QY1 = 470;
  const EA = 0.5, GY0 = 290, GH = 110, GW = 48;

  function stage(c, a, t) {
    C3.withA(c, a, () => {
      const g = c.createLinearGradient(0, SY0, 0, SY1); g.addColorStop(0, 'rgba(14,30,25,0.9)'); g.addColorStop(1, 'rgba(9,22,18,0.92)');
      c.fillStyle = g; W5.rr(c, SX0, SY0, SX1 - SX0, SY1 - SY0, 14); c.fill();
      c.strokeStyle = 'rgba(246,243,234,0.28)'; c.lineWidth = 2; c.stroke();
    });
    /* 慢動作標示：小圓點閃爍 */
    C3.withA(c, a, () => { c.fillStyle = W5.rgba(COL.coral, 0.5 + 0.5 * Math.sin(t * 4)); c.beginPath(); c.arc(SX1 - 160, SY1 - 24, 6, 0, TAU); c.fill(); });
    T(c, a, L('慢動作', 'Slow motion'), SX1 - 146, SY1 - 24, COL.dim, 22, 'left', false, 130);
  }

  /* 一條碰撞跑道。cfg: y r xA bStart t0 tApp E kind ang(q) back(反彈距離) */
  function laneState(u, cfg) {
    const q = u - cfg.t0, r = cfg.r, xA0 = cfg.xA;
    const tW = 0.45, tL = tW + 0.45, tHit = tL + cfg.tApp;
    const xHit = xA0 + 2 * r;
    const wind = seg(q, tW, tL), app = seg(q, tL, tHit);
    const fast = cfg.E >= EA;
    let xb = cfg.bStart + 16 * bump(wind) * (fast ? 1 : 0.4);
    const appP = fast ? (app * app * 0.35 + app * 0.65) : app;
    if (q >= tL) xb = lerp(cfg.bStart, xHit, appP);
    const hitK = seg(q, tHit, tHit + 0.24), after = seg(q, tHit + 0.08, tHit + 0.08 + (fast ? 1.3 : 2.2));
    let xa = xA0, spin = 0;
    if (q >= tHit && cfg.kind !== 'ok') {
      xb = xHit + cfg.back * easeOut(after) + (fast ? 14 : 4) * Math.max(0, q - tHit - 1.5);
      xa = xA0 - (fast ? 34 : 6) * easeOut(after);
      spin = (fast ? 0.4 : 0.12) * easeOut(after) * (cfg.spinDir || 1);
    }
    const sq = (fast ? 0.2 : 0.08) * bump(hitK);
    const speed = q < tL ? 0 : q < tHit ? (fast ? 0.4 + 0.6 * appP : 0.25) : 0;
    const e = cfg.E * ease(app);
    return { q, tHit, xa, xb, sq, spin, speed, e, hitK, after, live: q >= 0, contactX: xA0 + r };
  }

  function lane(c, s, cfg) {
    const u = s.u, t = s.t, st = laneState(u, cfg), y = cfg.y, r = cfg.r;
    if (cfg.noFade && !st.live) return st;
    const a = (cfg.noFade ? 1 : cfg.showAt != null ? ease(seg(u, cfg.showAt, cfg.showAt + 0.4)) * lerp(0.45, 1, ease(seg(st.q, -0.4, 0))) : ease(seg(st.q, 0, 0.4))) * s.k;
    if (a <= 0.02) return st;
    const ang = cfg.ang(st.q, t) + st.spin;
    const wob = C3.jig(cfg.seed || 1, t, 1.6);
    const ya = y + wob.y * 0.6, yb = y + (st.q < st.tHit - 0.9 ? 1.2 * Math.sin(t * 9 + cfg.y) * (cfg.E >= EA ? 1 : 0.3) * bump(seg(st.q, 0.45, 0.9)) : 0);
    c.save(); W5.rr(c, SX0 + 2, SY0 + 2, SX1 - SX0 - 4, SY1 - SY0 - 4, 12); c.clip();
    C3.withA(c, a, () => {
      /* 跑道底線 */
      c.save(); c.strokeStyle = 'rgba(246,243,234,0.10)'; c.lineWidth = 2; c.setLineDash([3, 9]);
      c.beginPath(); c.moveTo(SX0 + 60, y + r + 12); c.lineTo(SX1 - 20, y + r + 12); c.stroke(); c.restore();
      /* 瞄準線：B → A 的接觸點（灰＝撞到青色面；黃＝對著反應位置） */
      const aimA = ease(seg(st.q, 0.2, 0.6)) * (1 - ease(seg(st.q, st.tHit - 0.15, st.tHit)));
      if (aimA > 0.02 && st.xb - r > cfg.xA + r + 6) {
        const aligned = cfg.kind !== 'dir';
        c.save(); c.globalAlpha *= aimA * 0.85; c.strokeStyle = aligned ? SITE : C_DIR; c.lineWidth = 2.5; c.setLineDash([7, 7]); c.lineDashOffset = -t * 30;
        c.beginPath(); c.moveTo(st.xb - r - 4, y); c.lineTo(cfg.xA + r + 4, y); c.stroke(); c.restore();
      }
      /* 速度線（衝過來時） */
      streaks(c, st.xb, yb, r, st.speed, BCOL);
      if (st.speed > 0.5) for (let i = 1; i <= 2; i++) molB(c, st.xb + i * 18 * st.speed, yb, r, { a: 0.14 / i, halo: 0, label: false });
      /* 反彈後的速度線（往右跑：線拖在左邊） */
      if (st.q > st.tHit && cfg.kind !== 'ok') {
        const sp = (1 - st.after) * (cfg.E >= EA ? 1 : 0.35);
        if (sp > 0.03) { c.save(); c.translate(st.xb * 2, 0); c.scale(-1, 1); streaks(c, st.xb, yb, r, sp, BCOL); c.restore(); }
      }
      if (cfg.kind === 'ok' && st.q > st.tHit) return;
      molA(c, st.xa + wob.x * 0.5, ya, r, ang, { sq: st.sq, siteGlow: cfg.kind === 'dir' ? 0 : 0.35 + 0.25 * Math.sin(t * 3) });
      molB(c, st.xb, yb, r, { sq: st.sq });
    });
    c.restore();
    /* 撞擊回饋 */
    if (st.q >= st.tHit - 0.02 && cfg.kind !== 'ok') {
      const k2 = seg(st.q, st.tHit, st.tHit + 0.8), cx = st.contactX, col = cfg.kind === 'dir' ? C_DIR : C_EN;
      C3.withA(c, s.k, () => {
        W5.glow(c, cx, y, r * 1.1, '#ffffff', (cfg.E >= EA ? 0.6 : 0.3) * bump(seg(st.q, st.tHit - 0.02, st.tHit + 0.3)));
        rings(c, cx, y, col, k2, r * 0.3, r * (cfg.E >= EA ? 2.2 : 1.4));
        if (cfg.E >= EA) sparks(c, cx, y, seg(st.q, st.tHit, st.tHit + 0.5), '#ffffff', 9, cfg.y, r * 1.5);
        /* 能量不夠：反應位置與 B 之間閃一下「差一點成鍵」的虛線又斷掉 */
        if (cfg.kind === 'en') {
          const fa = bump(seg(st.q, st.tHit + 0.05, st.tHit + 0.9));
          if (fa > 0.02) {
            c.save(); c.globalAlpha *= fa * (0.6 + 0.4 * Math.sin(t * 22)); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.setLineDash([4, 5]);
            const x0 = st.xa + r * 0.95, x1 = st.xb - r * 0.95, gap = 10 * seg(st.q, st.tHit + 0.4, st.tHit + 0.9);
            const mid = (x0 + x1) / 2;
            c.beginPath(); c.moveTo(x0, y); c.lineTo(mid - gap, y); c.moveTo(mid + gap, y); c.lineTo(x1, y); c.stroke(); c.restore();
          }
        }
      });
      badge(c, cx, y - r - 46, cfg.kind, seg(st.q, st.tHit + 0.1, st.tHit + 0.45) * s.k);
      C3.stamp(c, cfg.stamp, cfg.stampX || 452, y - r - 46, COL.coral, seg(st.q, st.tHit + 0.45, st.tHit + 0.95), s.k, 24, 320);
    }
    /* 跑道編號 */
    if (cfg.tag) P(c, a, cfg.tag, SX0 + 30, y, COL.dim, 22, 'center');
    return st;
  }

  /* 有效碰撞檢查卡：dir/en（-1 ✗, 0 待定, 1 ✓）＋入場係數；cols＝量柱 [{e, peak, tag, live}] */
  function checkCard(c, s, o) {
    const a = s.k;
    C3.panel(c, QX, QY0, QW, QY1 - QY0, { a, bg: 'rgba(11,26,21,0.9)', col: 'rgba(246,243,234,0.3)' });
    T(c, a, L('有效碰撞檢查', 'Effective-collision check'), QX + QW / 2, QY0 + 30, COL.white, 22, 'center', false, QW - 24);
    C3.withA(c, a, () => { c.strokeStyle = 'rgba(246,243,234,0.2)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(QX + 16, QY0 + 54); c.lineTo(QX + QW - 16, QY0 + 54); c.stroke(); });
    /* 列 1：方向（小 A 圖示） */
    C3.withA(c, a, () => molA(c, QX + 30, QY0 + 80, 12, -0.2 + 0.25 * Math.sin(s.t * 1.4), { halo: 0.5 }));
    T(c, a, L('方向對嗎？', 'Right direction?'), QX + 52, QY0 + 80, COL.white, 22, 'left', false, 170);
    C3.withA(c, a, () => mark(c, QX + QW - 40, QY0 + 80, o.dir, o.dirK));
    /* 列 2：能量（小閃電） */
    C3.withA(c, a, () => {
      c.save(); c.translate(QX + 30, QY0 + 126); c.fillStyle = COL.yellow;
      c.beginPath(); c.moveTo(3, -13); c.lineTo(-8, 2); c.lineTo(-1, 2); c.lineTo(-4, 13); c.lineTo(8, -3); c.lineTo(1, -3); c.closePath(); c.fill(); c.restore();
    });
    T(c, a, L('能量夠嗎？', 'Enough energy?'), QX + 52, QY0 + 126, COL.white, 22, 'left', false, 170);
    C3.withA(c, a, () => mark(c, QX + QW - 40, QY0 + 126, o.en, o.enK));
    C3.withA(c, a, () => { c.strokeStyle = 'rgba(246,243,234,0.2)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(QX + 16, QY0 + 156); c.lineTo(QX + QW - 16, QY0 + 156); c.stroke(); });
    T(c, a, L('撞擊能量', 'Collision energy'), QX + QW / 2, QY0 + 178, COL.dim, 22, 'center', false, QW - 30);
    /* 量柱 */
    const n = o.cols.length, gap = 24, totW = n * GW + (n - 1) * gap, x0 = QX + (QW - totW - 56) / 2;
    const ey = GY0 + GH * (1 - EA);
    let eaHot = 0;
    o.cols.forEach((cl, i) => {
      const x = x0 + i * (GW + gap);
      C3.withA(c, a, () => {
        c.fillStyle = 'rgba(246,243,234,0.07)'; W5.rr(c, x, GY0, GW, GH, 8); c.fill();
        const lv = clamp01(cl.e), hh = GH * lv, above = lv >= EA;
        if (hh > 1) {
          const col = above ? C_OK : C_EN;
          const g = c.createLinearGradient(x, 0, x + GW, 0); g.addColorStop(0, C3.mixHex(col, '#0b1a15', 0.35)); g.addColorStop(0.4, col); g.addColorStop(1, C3.mixHex(col, '#0b1a15', 0.45));
          c.save(); W5.rr(c, x, GY0, GW, GH, 8); c.clip();
          c.fillStyle = g; c.fillRect(x, GY0 + GH - hh, GW, hh);
          c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x, GY0 + GH - hh, GW, 3);
          c.restore();
          if (cl.live) W5.glow(c, x + GW / 2, GY0 + GH - hh, 30, col, 0.4);
        }
        c.strokeStyle = 'rgba(246,243,234,0.5)'; c.lineWidth = 2; W5.rr(c, x, GY0, GW, GH, 8); c.stroke();
      });
      if (cl.tag) T(c, a * (cl.on == null ? 1 : cl.on), cl.tag, x + GW / 2, GY0 + GH + 22, COL.dim, 22, 'center');
      eaHot = Math.max(eaHot, cl.cross || 0);
    });
    /* Ea 虛線 */
    const xe0 = x0 - 14, xe1 = x0 + totW + 14;
    C3.withA(c, a, () => {
      if (eaHot > 0.02) W5.glow(c, (xe0 + xe1) / 2, ey, 70, COL.yellow, 0.45 * eaHot);
      c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 3 + 2 * eaHot; c.setLineDash([8, 5]); c.lineDashOffset = -s.t * 12;
      c.beginPath(); c.moveTo(xe0, ey); c.lineTo(xe1, ey); c.stroke(); c.restore();
    });
    T(c, a, 'Ea', xe1 + 8, ey, COL.yellow, 24, 'left', true);
    T(c, a, L('Ea＝活化能（門檻）', 'Ea = activation energy'), QX + QW / 2, QY1 - 19, COL.yellow, 22, 'center', false, QW - 24);
  }

  /* ── 第 2 步：方向不對 ── */
  const L2 = [
    { y: 214, r: 36, xA: 190, bStart: 548, t0: 0.5, tApp: 0.9, E: 0.80, kind: 'dir', back: 200, seed: 3, spinDir: -1, tag: '①',
      ang: (q, t) => Math.PI + 0.12 * Math.sin(t * 1.6) },
    { y: 384, r: 36, xA: 190, bStart: 548, t0: 4.3, showAt: 0.3, tApp: 0.9, E: 0.86, kind: 'dir', back: 200, seed: 5, spinDir: -1, tag: '②',
      ang: (q, t) => -Math.PI / 2 + 0.12 * Math.sin(t * 1.4 + 1) }
  ];
  function step2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    stage(c, k, t);
    L2[0].stamp = L('用背面撞：彈開', 'Back hit: bounces'); L2[1].stamp = L('用側面撞：彈開', 'Side hit: bounces');
    const st = L2.map(cfg => lane(c, s, cfg));
    /* 黃色＝反應位置 說明（第一條跑道） */
    const la = k * ease(seg(u, 0.5, 1.0)) * (1 - ease(seg(u, 4.0, 4.5)));
    if (la > 0.02) {
      const sx = L2[0].xA - L2[0].r - 4, sy = L2[0].y;
      C3.withA(c, la, () => { c.strokeStyle = W5.rgba(SITE, 0.75); c.lineWidth = 1.8; c.beginPath(); c.moveTo(sx, sy + 12); c.lineTo(sx - 4, sy + 64); c.stroke(); });
      T(c, la, L('黃色＝反應位置', 'Yellow = reactive site'), sx + 4, sy + 80, SITE, 22, 'left', false, 380);
    }
    const hit1 = st[0].q - st[0].tHit, hit2 = st[1].q - st[1].tHit;
    const crossK = cl => bump(seg(cl.q, cl.tHit - 0.35, cl.tHit + 0.4));
    checkCard(c, s, {
      dir: hit1 > 0.15 ? -1 : 0, dirK: seg(hit1, 0.15, 0.5),
      en: st[0].e >= EA ? 1 : 0, enK: seg(st[0].q, st[0].tHit - 0.3, st[0].tHit + 0.1),
      cols: [
        { e: st[0].e, tag: '①', live: st[0].q > 0.9 && hit1 < 0.6, cross: crossK(st[0]) },
        { e: Math.max(0, st[1].e), tag: '②', on: ease(seg(u, 4.3, 4.7)), live: st[1].q > 0.9 && hit2 < 0.6, cross: crossK(st[1]) }
      ]
    });
    C3.title(c, k, L('能量夠，但方向不對', 'Enough energy, wrong direction'));
    C3.caption(c, ease(seg(u, 8.4, 9.0)), L('黃色反應位置沒有對著 B，就算撞得很用力，也會彈開', 'If the yellow site does not face B, a hard hit still bounces off'));
  }

  /* ── 第 3 步：能量不夠 ── */
  const L3 = [
    { y: 214, r: 36, xA: 190, bStart: 470, t0: 0.5, tApp: 2.0, E: 0.22, kind: 'en', back: 64, seed: 7, tag: '①', ang: (q, t) => 0.08 * Math.sin(t * 1.5) },
    { y: 384, r: 36, xA: 190, bStart: 500, t0: 4.2, showAt: 0.3, tApp: 1.7, E: 0.44, kind: 'en', back: 80, seed: 9, tag: '②', ang: (q, t) => 0.08 * Math.sin(t * 1.3 + 2) }
  ];
  function step3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    stage(c, k, t);
    L3[0].stamp = L('撞得太慢：彈開', 'Too slow: bounces'); L3[1].stamp = L('差一點到 Ea：還是彈開', 'Just under Ea: bounces');
    const st = L3.map(cfg => lane(c, s, cfg));
    /* 「對準了」小標（第一條跑道，瞄準線上方） */
    const aa = k * ease(seg(u, 0.9, 1.3)) * (1 - ease(seg(st[0].q, st[0].tHit - 0.4, st[0].tHit)));
    P(c, aa, L('對準了', 'Aimed'), 340, L3[0].y - 64, SITE, 22, 'center', false, 200);
    const hit1 = st[0].q - st[0].tHit;
    checkCard(c, s, {
      dir: u > 1.1 ? 1 : 0, dirK: seg(u, 1.1, 1.5),
      en: hit1 > 0.15 ? -1 : 0, enK: seg(hit1, 0.15, 0.5),
      cols: [
        { e: st[0].e, tag: '①', live: st[0].q > 0.9 && hit1 < 0.6 },
        { e: Math.max(0, st[1].e), tag: '②', on: ease(seg(u, 4.2, 4.6)), live: st[1].q > 0.9 && st[1].q - st[1].tHit < 0.6 }
      ]
    });
    C3.title(c, k, L('方向對，但能量不夠', 'Right direction, too little energy'));
    C3.caption(c, ease(seg(u, 8.4, 9.0)), L('位置對準了，但撞得太慢，能量沒超過活化能，還是彈開', 'The site is aligned, but the hit is too gentle — below the activation energy — so it bounces'));
  }

  /* ── 第 4 步：方向對＋能量夠 ── */
  const L4 = { y: 232, r: 50, xA: 196, bStart: 540, t0: 1.6, tApp: 0.85, E: 0.84, kind: 'ok', back: 0, seed: 11,
    ang: (q, t) => lerp(2.3, 0, ease(seg(q + 1.6, 0.5, 1.6))) + 0.05 * Math.sin(t * 1.5) * ease(seg(q + 1.6, 1.6, 2.4)) };
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    stage(c, k, t);
    const cfg = L4, r = cfg.r, y = cfg.y;
    /* t0 之前 A 就在台上轉身（lane 自己從 t0 才淡入，所以這裡先畫） */
    if (u < cfg.t0) {
      const a0 = k * ease(seg(u, 0, 0.4));
      C3.withA(c, a0, () => {
        molA(c, cfg.xA, y, r, cfg.ang(u - cfg.t0, t), { siteGlow: 0.3 });
        molB(c, cfg.bStart, y, r);
      });
    }
    const st = lane(c, s, Object.assign({}, cfg, { stamp: '', noFade: true }));
    /* A 轉身時的旋轉提示弧 */
    const ra = k * bump(seg(u, 0.4, 1.7));
    if (ra > 0.02) C3.withA(c, ra, () => {
      c.save(); c.strokeStyle = SITE; c.lineWidth = 3; c.setLineDash([6, 6]);
      c.beginPath(); c.arc(cfg.xA, y, r + 16, -2.4, -0.3); c.stroke(); c.restore();
      W5.arrow(c, cfg.xA + Math.cos(-0.5) * (r + 16), y + Math.sin(-0.5) * (r + 16), cfg.xA + Math.cos(-0.2) * (r + 16), y + Math.sin(-0.2) * (r + 16), SITE, 3, 12);
    });
    /* 瞄準框鎖定 B */
    const lk = seg(u, 1.6, 2.1), lkA = k * ease(lk) * (1 - ease(seg(st.q, st.tHit - 0.5, st.tHit - 0.1)));
    if (lkA > 0.02) C3.withA(c, lkA, () => {
      const bx = st.xb, R2 = r + lerp(26, 10, ease(lk)), b = 14;
      c.save(); c.strokeStyle = C_OK; c.lineWidth = 3.5; c.lineCap = 'round';
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        c.beginPath(); c.moveTo(bx + sx * R2, y + sy * (R2 - b)); c.lineTo(bx + sx * R2, y + sy * R2); c.lineTo(bx + sx * (R2 - b), y + sy * R2); c.stroke();
      }
      c.restore();
    });
    /* 撞擊與結合 */
    const tHitG = cfg.t0 + st.tHit, hq = u - tHitG;
    if (hq >= 0) {
      const cx = cfg.xA + r;                             /* 接觸點 */
      const mv = ease(seg(hq, 0.12, 0.7)), d = lerp(2 * r, r * 1.7, mv);
      const drift = 46 * ease(seg(hq, 0.9, 7.5));
      const axAng = 0.1 * Math.sin((u - tHitG - 0.9) * 0.9) * ease(seg(hq, 0.9, 2));
      const sq = 0.22 * bump(seg(hq, 0, 0.26));
      const mx = cx + drift, my = y + 4 * Math.sin(t * 1.7) * ease(seg(hq, 1, 2));
      C3.withA(c, k, () => {
        if (hq < 0.12) {
          molA(c, cfg.xA, y, r, 0, { sq, siteGlow: 1 });
          molB(c, cfg.xA + 2 * r, y, r, { sq });
        } else {
          molAB(c, mx, my, r, axAng, { d, bond: ease(seg(hq, 0.3, 0.8)), pulse: 0.5 + 0.5 * Math.sin(t * 5), halo: 1 + 2.5 * bump(seg(hq, 0.1, 1.6)) });
        }
        C3.flash(c, cx, y, bump(seg(hq, -0.02, 0.6)), C_OK, 96);
        rings(c, cx, y, C_OK, seg(hq, 0, 0.9), 20, 150);
        sparks(c, cx, y, seg(hq, 0, 0.6), '#fff6c8', 14, 21, 80);
      });
      badge(c, cx + drift, y - r - 50, 'ok', seg(hq, 0.15, 0.5) * k, 24);
      P(c, k * ease(seg(hq, 0.9, 1.4)), L('AB（產物）', 'AB (product)'), mx, y + r + 36, C_OK, 22, 'center', false, 240);
      C3.stamp(c, L('有效碰撞！', 'Effective collision!'), 484, y - r - 50, COL.green, seg(hq, 0.5, 1.0), k, 28, 250);
    }
    /* 算式卡 */
    const crossT = (() => { /* 量柱越過 Ea 的時刻 */
      for (let q = 0; q < 3; q += 0.01) if (laneState(cfg.t0 + q, cfg).e >= EA) return cfg.t0 + q; return 99; })();
    /* 算式卡：一開始就在下半部，三格先是「？」待定，條件達成時逐格亮起打勾 */
    const fa = k * ease(seg(u, 0.3, 0.8));
    if (fa > 0.02) {
      const okD = seg(u, 1.8, 2.2), okE = seg(u, crossT, crossT + 0.35), okR = seg(u, tHitG + 0.4, tHitG + 0.8);
      const parts = [
        [L('方向對 ✓', 'Right way ✓'), L('方向對 ？', 'Right way ?'), C_OK, 'p', okD],
        ['＋', '＋', COL.white, 't', 1],
        [L('能量夠 ✓', 'Enough energy ✓'), L('能量夠 ？', 'Enough energy ?'), C_OK, 'p', okE],
        ['＝', '＝', COL.white, 't', 1],
        [L('有效碰撞', 'Effective'), L('有效碰撞', 'Effective'), COL.yellow, 'p', okR]];
      const avail = 540;
      let sz = 22, ws;
      const meas = z => parts.map(([str, , , kd]) => W5.tw(c, str, z, false) + (kd === 'p' ? 28 : 8) + 10);
      ws = meas(sz); let tot = ws.reduce((p, q) => p + q, 0);
      for (let it = 0; it < 4 && tot > avail; it++) { sz = Math.max(16, sz * avail / tot); ws = meas(sz); tot = ws.reduce((p, q) => p + q, 0); }
      const cy = 386;
      C3.panel(c, 325 - tot / 2 - 20, cy - 34, tot + 40, 68, { a: fa, bg: 'rgba(11,26,21,0.94)', col: COL.teal, lw: 2.4, r: 14 });
      let x = 325 - tot / 2;
      parts.forEach(([sOK, sWait, col, kd, ok], i) => {
        const w = ws[i], cx = x + w / 2;
        if (kd === 'p') {
          if (ok < 1) P(c, fa * 0.5 * (1 - ok), sWait, cx, cy, COL.dim, sz, 'center');
          if (ok > 0) {
            const sc = 1 + 0.25 * bump(ok);
            if (ok < 1) W5.glow(c, cx, cy, w * 0.7, col, 0.4 * bump(ok) * fa);
            c.save(); c.translate(cx, cy); c.scale(sc, sc); P(c, fa * ok, sOK, 0, 0, col, sz, 'center'); c.restore();
          }
        } else T(c, fa * 0.8, sOK, cx, cy, col, sz + 4, 'center');
        x += w;
      });
      if (okR >= 1) W5.glow(c, 325 + tot / 2 - ws[4] / 2, cy, 80, COL.yellow, (0.12 + 0.06 * Math.sin(t * 3)) * fa);
    }
    C3.stamp(c, L('兩個條件缺一不可', 'Both are needed'), 502, y + r + 36, COL.yellow, seg(u, 6.6, 7.1), k, 24, 236);
    /* 檢查卡 */
    const dirK = seg(u, 1.8, 2.2);
    checkCard(c, s, {
      dir: u > 1.8 ? 1 : 0, dirK,
      en: u > crossT ? 1 : 0, enK: seg(u, crossT, crossT + 0.35),
      cols: [{ e: Math.max(0, st.e), live: st.q > 0.9 && hq < 0.6, cross: bump(seg(u, crossT - 0.2, crossT + 0.6)) }]
    });
    C3.title(c, k, L('方向對 ＋ 能量夠 ＝ 有效碰撞', 'Right direction + enough energy = effective collision'));
    C3.caption(c, ease(seg(u, 9.0, 9.6)), L('兩個條件同時達成，舊鍵斷開、新鍵形成：A 和 B 結合成產物 AB', 'Both conditions met: old bonds break, new ones form, and A + B becomes AB'));
  }

  W5.register('effective', {
    canvas: 'cvs-effective',
    steps: [10, 10, 10, 11],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
