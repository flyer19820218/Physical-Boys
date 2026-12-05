/* ==================================================================
   chem1_lowhigh_1205_v1.js ｜ 低溫與高溫的碰撞（cvs-lowhigh，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。本檔不改共用庫，器材與分子畫法寫在檔內。
   畫風與同課 chem1_measure／chem1_speed／chem1_effective 一致：深色黑板底、說明卡、讀數牌、計數器、蓋章結論；
   分子與閃圈和 chem1_effective、動手做「碰撞模擬器」一致：
     A＝青色球、身上一塊黃色「反應位置」（±60°）；B＝珊瑚色球；AB＝A、B 以白色發光鍵相連；
     碰撞閃圈：灰＝方向不對、藍＝能量不夠、綠＝有效。
   版面（第 1～3 步固定，不跳位）：
     左（x 8～212）＝實驗裝置：鐵架＋試管夾夾住一支試管（內裝 A、B 溶液）、溫度計，
       第 1、2 步泡在「冰水浴」燒杯（浮冰）；第 3 步試管與溫度計往上提，冰水浴退場，
       換成三腳架＋陶瓷纖維網上的「熱水浴」燒杯，下面酒精燈點火，水中冒小氣泡、水面冒蒸氣。
     中（x 214～628）＝放大窗：試管上一個黃色放大圈，虛線連到放大窗，窗框顏色隨溫度由青變珊瑚；
       窗內 24 顆分子（A、B 各半）做確定性彈性碰撞模擬，每顆分子拖著速度殘影（跑越快拖越長），
       跑得夠快（能量夠）的分子身上亮一個黃色小閃電。
     右（x 642～940）＝讀數卡：水浴溫度、「跑得夠快的分子 n／24」＋量條；
       下面是「低溫｜高溫」兩欄的碰撞計數表（互撞次數、能量不夠、方向不對、有效碰撞、有效比例）。
   四步（steps [10,10,10,11]）：
     1 低溫：分子慢 — 冰水浴 0°C；放大圈、虛線、放大窗依序出現；分子慢慢晃、殘影很短；
       讀數卡下半部先放「怎麼看速度」圖例（殘影短＝慢、殘影長＝快、黃色閃電＝能量夠）；
       「跑得夠快」只有 1～2 顆，讀數卡這一列閃亮並跳出「能量夠的只有一兩顆！」；蓋章「大多數分子慢吞吞」。
     2 低溫：少數能反應 — 圖例換成計數表，低溫欄框起來開始計數：A、B 每撞一次閃一圈並計數（大多是藍圈「能量不夠」，彈開）；
       第一次藍圈旁標「能量不夠：彈開」；約 3.4 s、7.5 s 各一次綠色閃光，A、B 結合成 AB（「有效！→ AB」小牌），
       AB 飛進讀數卡「有效碰撞」那一列（綠圈亮一下）；10 秒 44 次碰撞只有 2 次有效（約 5%）；蓋章「能量夠的碰撞太少」。
     3 高溫：分子快 — 試管提起、冰水浴退場、熱水浴＋酒精燈進場；溫度計 0 → 80°C，
       分子同步加速（殘影變長、黃色閃電一顆顆亮起，「跑得夠快」升到約 15～20／24）；高溫欄框起來、從 0 開始計數，
       綠色閃光接連出現、AB 一顆顆飛進卡片；9 秒約 95 次碰撞、30 次有效（約 32%）；
       低溫欄的數字留著對照，最後「有效比例」一列兩欄一起亮；蓋章「能量夠的碰撞暴增！」。
     4 有效碰撞比例 — 左右兩張「每 100 次碰撞」方格圖（10×10 個小圈）：一格一格填上（下方「有效 n 次」「能量夠 n 次」即時累計）
       低溫：綠 5、灰 7、藍 88；高溫：綠 32、灰 50、藍 18；填滿後數字換成「有效 5%」「有效 32%」，
       中間箭頭＋蓋章「約 6 倍」；接著藍圈變暗、能量夠的（灰＋綠）亮起黃框：「能量夠：12 次」→「82 次」，
       點出升溫改變的是「能量夠的碰撞」的比例。
   【示意／簡化（黃區）】
     ① 分子畫成圓球、反應位置畫成 ±60° 的黃色扇形（與 effective、動手做相同），不是真實分子形狀與大小。
     ② 放大窗是 2D 彈性碰撞的確定性模擬（24 顆、半徑 16 px、固定種子 5）：低溫速度標準差 30 px/s、
       高溫 130 px/s（約 4 倍，為了看得出差別而誇大；真實 0°C → 80°C 分子平均速率只增加約 14%）；
       相對法向速度 > 90 px/s 算「能量夠」；加熱時以等比例縮放所有速度模擬升溫。
     ③ 放大窗只是試管中的一小塊：生成的 AB 飛出窗外（飛進讀數卡），約 1 秒後窗邊有新的 A、B 流進來補上
       （表示反應物遠多於畫面中的數量），所以反應物不會用完。
     ④ 「跑得夠快的分子」＝單顆分子速率 > 72 px/s 的示意標記（黃色閃電）；真正決定能不能反應的是兩顆分子相撞時的能量，
       這裡用「跑得夠快」讓學生看見高能分子的多寡。
     ⑤ 計數表的數字來自這段模擬（低溫 10 秒 44 次碰撞 2 次有效≈5%；高溫 9 秒 95 次碰撞 30 次有效≈32%），
       與下一頁模擬器每次實際跑出的數字不同；真實氣體每秒碰撞數億次，有效比例遠小於此。
     ⑥ 第 4 步的 5%／32% 是頁面與舊版碰撞模擬器的示意值；方格圖中灰、藍的格數（低溫 7／88、高溫 50／18）是配合
       「方向對約占 1/3」與模擬比例所取的示意分配，格子位置為隨機打散。
     ⑦ 溫度計 0°C、80°C 為示意讀數；冰水浴、熱水浴與酒精燈只表示「降溫／加熱」，不按真實加熱時間（3 秒升到 80°C 是快轉）。
     ⑧ 不畫手：試管、溫度計、燒杯、酒精燈都由器材自己移動。
   draw 為時間純函式（只看 s.n / s.u / s.t / s.k；第一次畫時把整段模擬算好存起來，同一時間永遠畫出同一格；隨機性一律 W5.hash）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const INK = '#0b1a15';
  const ACOL = '#4dd2ff', BCOL = '#ff8040', SITE = '#ffe066', BOLT = '#ffe066';
  const C_OK = '#4ade80', C_DIR = '#a3b8b0', C_EN = '#4dd2ff';
  const COLD = '#7fdcff', HOT = '#ff8a4c';
  const GLASS = 'rgba(205,235,245,0.72)', GLASS_F = 'rgba(205,235,245,0.07)';
  const HALF = Math.PI / 3;
  const bump = k => (k <= 0 || k >= 1) ? 0 : Math.sin(Math.PI * k);
  const easeOut = k => 1 - Math.pow(1 - clamp01(k), 3);

  /* ══════════════ 分子畫法（與 chem1_effective 相同） ══════════════ */
  function specular(c, r) {
    const hg = c.createRadialGradient(-r * 0.38, -r * 0.42, 0, -r * 0.38, -r * 0.42, r * 0.62);
    hg.addColorStop(0, 'rgba(255,255,255,0.55)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = hg; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  }
  function rim(c, r) { c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = Math.max(1.2, r * 0.045); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); }
  function letter(c, str, x, y, r) {
    if (r < 13) return;
    c.font = W5.font(16, true); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,0.35)'; c.strokeText(str, x, y + 1);
    c.fillStyle = INK; c.fillText(str, x, y + 1);
  }
  function molA(c, x, y, r, ang, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    C3.withA(c, a, () => {
      if (o.halo) W5.glow(c, x, y, r * 1.9, ACOL, 0.16 * o.halo);
      c.save(); c.translate(x, y); if (o.sc) c.scale(o.sc, o.sc);
      W5.ball(c, 0, 0, r, ACOL);
      c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
      const sg = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.08, 0, 0, r * 1.05);
      sg.addColorStop(0, '#fff8d2'); sg.addColorStop(0.45, SITE); sg.addColorStop(1, '#a88412');
      c.fillStyle = sg; c.beginPath(); c.moveTo(Math.cos(ang) * r * 0.16, Math.sin(ang) * r * 0.16); c.arc(0, 0, r + 1, ang - HALF, ang + HALF); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(110,84,10,0.65)'; c.lineWidth = Math.max(1, r * 0.05); c.stroke();
      specular(c, r);
      c.restore();
      rim(c, r);
      c.strokeStyle = W5.rgba(SITE, 0.85); c.lineWidth = Math.max(1.5, r * 0.07); c.beginPath(); c.arc(0, 0, r * 1.03, ang - HALF + 0.05, ang + HALF - 0.05); c.stroke();
      if (o.label !== false) letter(c, 'A', -Math.cos(ang) * r * 0.3, -Math.sin(ang) * r * 0.3, r);
      c.restore();
    });
  }
  function molB(c, x, y, r, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    C3.withA(c, a, () => {
      if (o.halo) W5.glow(c, x, y, r * 1.9, BCOL, 0.16 * o.halo);
      c.save(); c.translate(x, y); if (o.sc) c.scale(o.sc, o.sc);
      W5.ball(c, 0, 0, r, BCOL);
      specular(c, r); rim(c, r);
      if (o.label !== false) letter(c, 'B', 0, 0, r);
      c.restore();
    });
  }
  function molAB(c, x, y, r, ax, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const d = r * 1.7, ux = Math.cos(ax), uy = Math.sin(ax);
    const xa = x - ux * d / 2, ya = y - uy * d / 2, xb = x + ux * d / 2, yb = y + uy * d / 2;
    C3.withA(c, a, () => {
      W5.glow(c, x, y, r * 2.6, C_OK, 0.18 * (o.halo == null ? 1 : o.halo));
      molA(c, xa, ya, r, ax, { label: o.label });
      molB(c, xb, yb, r, { label: o.label });
      const jx = xa + ux * r * 0.92, jy = ya + uy * r * 0.92;
      W5.glow(c, jx, jy, r * (0.9 + 0.5 * (o.pulse || 0)), '#ffffff', 0.5);
      c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = Math.max(3, r * 0.2);
      c.beginPath(); c.moveTo(jx - uy * r * 0.42, jy + ux * r * 0.42); c.lineTo(jx + uy * r * 0.42, jy - ux * r * 0.42); c.stroke();
      c.restore();
    });
  }
  /* 小閃電（能量夠） */
  function bolt(c, x, y, s, col, a) {
    if (a != null && a <= 0.02) return;
    c.save(); if (a != null) c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.scale(s / 13, s / 13);
    c.beginPath(); c.moveTo(3, -13); c.lineTo(-8, 2); c.lineTo(-1, 2); c.lineTo(-4, 13); c.lineTo(8, -3); c.lineTo(1, -3); c.closePath();
    c.lineJoin = 'round'; c.lineWidth = 3.5; c.strokeStyle = 'rgba(11,26,21,0.9)'; c.stroke();
    c.fillStyle = col || BOLT; c.fill();
    c.restore();
  }
  function rings(c, x, y, col, k, r0, r1) {
    if (k <= 0 || k >= 1) return;
    c.save(); c.strokeStyle = col;
    for (let i = 0; i < 2; i++) {
      const kk = clamp01(k * 1.25 - i * 0.25); if (kk <= 0 || kk >= 1) continue;
      c.globalAlpha *= 1; c.globalAlpha = (1 - kk) * (i ? 0.55 : 0.95); c.lineWidth = i ? 2.5 : 4.5;
      c.beginPath(); c.arc(x, y, lerp(r0, r1, easeOut(kk)), 0, TAU); c.stroke();
    }
    c.restore();
  }
  function sparks(c, x, y, k, col, n, seed, len) {
    if (k <= 0 || k >= 1) return;
    c.save(); c.lineCap = 'round'; c.strokeStyle = col; c.globalAlpha = 1 - k;
    for (let i = 0; i < n; i++) {
      const an = (i / n) * TAU + (hash(seed + i) - 0.5) * 0.5;
      const L1 = len * (0.6 + 0.6 * hash(seed + i * 3.1)), r0 = L1 * easeOut(k) * 0.6, r1 = L1 * easeOut(k);
      c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); c.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); c.stroke();
    }
    c.restore();
  }
  /* 空心閃圈圖示（計數表、圖例用） */
  function ringIcon(c, x, y, col, r, a) {
    C3.withA(c, a == null ? 1 : a, () => { c.strokeStyle = col; c.lineWidth = 3.5; c.beginPath(); c.arc(x, y, r || 10, 0, TAU); c.stroke(); });
  }

  /* ══════════════ 確定性模擬（低溫 0～21 s → 加熱 21～23 s → 高溫，至 30 s） ══════════════ */
  const BX0 = 214, BY0 = 92, BX1 = 628, BY1 = 470;                 /* 放大窗外框 */
  const SP = { R: 16, N: 24, X0: 222, Y0: 100, X1: 620, Y1: 462, sdC: 30, sdH: 130, EAV: 90, Th0: 21, Th1: 23, T: 30.05, seed: 5 };
  const VTH = 72;                                                   /* 「跑得夠快」的單顆速率門檻（px/s） */
  const T_CNT_C = 10, T_CNT_H = 21;                                 /* 低溫、高溫開始計數的時刻 */
  const FLY = 1.5;                                                  /* AB 從生成到飛進卡片的時間 */
  let SIM = null;
  function runSim() {
    const { R, N, sdC, sdH, EAV, X0, Y0, X1, Y1, Th0, Th1, seed } = SP;
    const sm = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
    let kk = 0; const rnd = () => hash(seed * 1000 + (kk++) * 7.13);
    const g = () => { const u = 1 - rnd(), v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); };
    const ps = []; let nid = 0;
    const free = (x, y) => ps.every(p => p.dead || Math.hypot(p.x - x, p.y - y) > 2 * R + 4);
    for (let i = 0; i < N; i++) {
      let x, y, tr = 0;
      do { x = X0 + R + rnd() * (X1 - X0 - 2 * R); y = Y0 + R + rnd() * (Y1 - Y0 - 2 * R); } while (!free(x, y) && tr++ < 300);
      ps.push({ id: nid++, t: i % 2 ? 'B' : 'A', x, y, vx: g() * sdC, vy: g() * sdC, a: rnd() * TAU, va: (rnd() - 0.5) * 2.4, born: -9 });
    }
    const ev = [], frames = [], dt = 1 / 240, pend = [];
    for (let s = 0; s <= SP.T * 240; s++) {
      const tt = s * dt, sd = sdC + (sdH - sdC) * sm((tt - Th0) / (Th1 - Th0));
      for (let q = pend.length - 1; q >= 0; q--) {
        const spn = pend[q]; if (tt < spn.t) continue;
        for (let tr = 0; tr < 40; tr++) {
          const w = Math.floor(rnd() * 4), f = 0.1 + 0.8 * rnd();
          const x = w === 0 ? X0 + R : w === 1 ? X1 - R : X0 + R + f * (X1 - X0 - 2 * R), y = w === 2 ? Y0 + R : w === 3 ? Y1 - R : Y0 + R + f * (Y1 - Y0 - 2 * R);
          if (!free(x, y)) continue;
          const ang = w === 0 ? 0 : w === 1 ? Math.PI : w === 2 ? Math.PI / 2 : -Math.PI / 2, an = ang + (rnd() - 0.5) * 1.4, v = sd * 1.3;
          ps.push({ id: nid++, t: spn.ty, x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, a: rnd() * TAU, va: (rnd() - 0.5) * 2.4, born: tt, wall: w });
          pend.splice(q, 1); break;
        }
      }
      let ke = 0, n = 0; for (const p of ps) { if (p.dead) continue; ke += p.vx * p.vx + p.vy * p.vy; n++; }
      const f = Math.sqrt(n * 2 * sd * sd / ke);
      if (s % 4 === 0) {
        const fr = new Map();
        for (const p of ps) if (!p.dead) fr.set(p.id, [p.t, p.x, p.y, p.a, Math.hypot(p.vx, p.vy) * f, p.born, p.wall]);
        frames.push(fr);
      }
      for (const p of ps) {
        if (p.dead) continue;
        p.vx *= f; p.vy *= f;
        p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
        if (p.x < X0 + R) { p.x = X0 + R; p.vx = Math.abs(p.vx); } if (p.x > X1 - R) { p.x = X1 - R; p.vx = -Math.abs(p.vx); }
        if (p.y < Y0 + R) { p.y = Y0 + R; p.vy = Math.abs(p.vy); } if (p.y > Y1 - R) { p.y = Y1 - R; p.vy = -Math.abs(p.vy); }
      }
      for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
        const a = ps[i], b = ps[j]; if (a.dead || b.dead) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= 2 * R || d === 0) continue;
        const nx = dx / d, ny = dy / d, rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (rv <= 0) continue;
        const mx = a.x + nx * R, my = a.y + ny * R;
        if (a.t !== b.t) {
          const A = a.t === 'A' ? a : b, hit = a.t === 'A' ? Math.atan2(ny, nx) : Math.atan2(-ny, -nx);
          const diff = Math.abs((((hit - A.a) % TAU) + 3 * Math.PI) % TAU - Math.PI);
          const dOK = diff < HALF, eOK = rv > EAV;
          if (dOK && eOK) {
            a.dead = b.dead = true;
            ev.push({ t: tt, x: mx, y: my, k: 'ok', ang: hit });
            pend.push({ t: tt + 0.9, ty: 'A' }, { t: tt + 1.1, ty: 'B' });
            continue;
          }
          ev.push({ t: tt, x: mx, y: my, k: eOK ? 'dir' : 'en' });
        }
        a.vx -= rv * nx; a.vy -= rv * ny; b.vx += rv * nx; b.vy += rv * ny;
        const ov = 2 * R - d; a.x -= nx * ov / 2; a.y -= ny * ov / 2; b.x += nx * ov / 2; b.y += ny * ov / 2;
      }
    }
    return { ev, frames };
  }
  const sim = () => SIM || (SIM = runSim());
  const frameAt = t => { const S = sim(); return S.frames[Math.max(0, Math.min(S.frames.length - 1, Math.floor(t * 60)))]; };
  /* 某時段的計數 */
  function tally(t0, t1) {
    const n = { all: 0, en: 0, dir: 0, ok: 0 }, last = { all: -9, en: -9, dir: -9, ok: -9 };
    for (const e of sim().ev) { if (e.t < t0 || e.t > t1) continue; n.all++; n[e.k]++; last.all = e.t; last[e.k] = e.t; }
    return { n, last };
  }

  /* ══════════════ 放大窗 ══════════════ */
  function windowFrame(c, a, heat, t) {
    const rc = C3.mixHex(COLD, HOT, heat);
    C3.withA(c, a, () => {
      const g = c.createLinearGradient(0, BY0, 0, BY1);
      g.addColorStop(0, C3.mixHex('#0e2126', '#26170f', heat * 0.8)); g.addColorStop(1, C3.mixHex('#091a18', '#1a120d', heat * 0.8));
      c.fillStyle = g; W5.rr(c, BX0, BY0, BX1 - BX0, BY1 - BY0, 14); c.fill();
      W5.glow(c, (BX0 + BX1) / 2, (BY0 + BY1) / 2, 260, rc, 0.05 + 0.02 * Math.sin(t * 2));
      c.strokeStyle = W5.rgba(rc, 0.85); c.lineWidth = 3.2; W5.rr(c, BX0, BY0, BX1 - BX0, BY1 - BY0, 14); c.stroke();
      c.strokeStyle = W5.rgba(rc, 0.2); c.lineWidth = 1.5; W5.rr(c, BX0 + 6, BY0 + 6, BX1 - BX0 - 12, BY1 - BY0 - 12, 10); c.stroke();
    });
  }
  /* 畫窗內分子；o.rings 顯示閃圈、o.bolts 閃電透明度、o.pillFrom 有效小牌、o.firstEn 標第一個藍圈 */
  function drawMolecules(c, s, o) {
    const S = sim(), t = s.t, fr = frameAt(t), fi = Math.floor(t * 60);
    c.save(); W5.rr(c, BX0 + 2, BY0 + 2, BX1 - BX0 - 4, BY1 - BY0 - 4, 12); c.clip();
    /* 閃圈 */
    if (o.rings) {
      for (const e of S.ev) {
        if (e.t < o.ringFrom || e.t > t) continue;
        const q = (t - e.t) / 0.6; if (q >= 1) continue;
        if (e.k === 'ok') { C3.flash(c, e.x, e.y, bump(q * 0.9 + 0.1), C_OK, 50); rings(c, e.x, e.y, C_OK, q, 16, 70); sparks(c, e.x, e.y, q * 1.3, '#fff6c8', 10, e.t * 37, 44); }
        else rings(c, e.x, e.y, e.k === 'dir' ? C_DIR : C_EN, q, 12, 44);
      }
    }
    /* 速度殘影（過去 0.25 秒的位置） */
    c.lineCap = 'round';
    for (const [id, p] of fr) {
      const born = p[5], ap = clamp01((t - born) / 0.35);
      let px = p[1], py = p[2];
      for (let k = 1; k <= 15; k += 2) {
        const pf = S.frames[fi - k]; if (!pf) break; const q = pf.get(id); if (!q) break;
        if (Math.hypot(q[1] - px, q[2] - py) > 40) break;
        const col = p[0] === 'A' ? ACOL : BCOL, al = 0.42 * (1 - k / 16) * ap;
        c.strokeStyle = W5.rgba(col, al); c.lineWidth = SP.R * 1.2 * (1 - k / 18);
        c.beginPath(); c.moveTo(px, py); c.lineTo(q[1], q[2]); c.stroke();
        px = q[1]; py = q[2];
      }
    }
    /* 分子本體 */
    for (const [id, p] of fr) {
      const [ty, x, y, a, sp, born] = p, ap = clamp01((t - born) / 0.35), sc = lerp(0.4, 1, easeOut(ap));
      const fast = sp > VTH;
      if (fast && o.bolts > 0.02) W5.glow(c, x, y, SP.R * 2.3, '#fff2b0', 0.28 * o.bolts);
      if (ty === 'A') molA(c, x, y, SP.R, a, { a: ap, sc, halo: 0.7 });
      else molB(c, x, y, SP.R, { a: ap, sc, halo: 0.7 });
    }
    for (const [id, p] of fr) {
      const [ty, x, y, a, sp, born] = p; if (sp <= VTH || o.bolts <= 0.02) continue;
      const pop = 1 + 0.4 * bump(clamp01((sp - VTH) / 12));
      bolt(c, x + SP.R * 0.85, y - SP.R * 0.95, 11 * pop, BOLT, o.bolts * clamp01((t - born) / 0.35));
    }
    /* 新生成的 AB：在碰撞點亮起，再飛出窗外（飛向讀數卡，窗外的部分由 flyAB 畫） */
    for (const e of S.ev) {
      if (e.k !== 'ok' || e.t > t || e.t < o.ringFrom) continue;
      const age = t - e.t; if (age > FLY) continue;
      const st = abState(e, age, o.target);
      molAB(c, st.x, st.y, st.r, e.ang + age * 1.5, { a: st.a, halo: 1.5 + 2 * bump(clamp01(age / 0.6)), pulse: 0.5 + 0.5 * Math.sin(t * 7), label: st.r >= 13 });
    }
    c.restore();
  }
  /* AB 的位置：0～0.55 s 在原地彈出，之後沿弧線飛到 target */
  function abState(e, age, target) {
    const pop = 1 + 0.35 * bump(clamp01(age / 0.45));
    const fk = ease(seg(age, 0.55, FLY));
    const tx = target ? target[0] : e.x, ty = target ? target[1] : e.y;
    const x = lerp(e.x, tx, fk), y = lerp(e.y, ty, fk) - 70 * bump(fk);
    return { x, y, r: lerp(15 * pop, 8, fk), fk, a: 1 - ease(seg(fk, 0.8, 1)) };
  }
  /* 窗外那一段的 AB 飛行 */
  function flyAB(c, s, from, target) {
    const S = sim(), t = s.t;
    for (const e of S.ev) {
      if (e.k !== 'ok' || e.t > t || e.t < from) continue;
      const age = t - e.t; if (age > FLY + 0.1) continue;
      const st = abState(e, age, target); if (st.fk <= 0) continue;
      if (st.x < BX1 - 4 && st.y > BY0 + 4) continue;
      molAB(c, st.x, st.y, st.r, e.ang + age * 1.5, { a: st.a, halo: 1.4, label: false });
    }
  }

  /* ══════════════ 左側實驗裝置 ══════════════ */
  const TX = 140, TW = 30, TLEN = 200, RODX = 200;
  function bench(c) {
    const g = c.createLinearGradient(0, 452, 0, 468); g.addColorStop(0, '#3b5c50'); g.addColorStop(1, '#243c34');
    c.fillStyle = g; W5.rr(c, 8, 452, 200, 16, 4); c.fill();
    c.fillStyle = 'rgba(246,243,234,0.22)'; c.fillRect(12, 452, 192, 2);
  }
  function stand(c, clampY) {
    /* 底座＋鐵棒＋試管夾 */
    const pg = c.createLinearGradient(0, 440, 0, 452); pg.addColorStop(0, '#77858b'); pg.addColorStop(1, '#465257');
    c.fillStyle = pg; W5.rr(c, 186, 441, 26, 11, 3); c.fill();
    const rg = c.createLinearGradient(RODX - 4, 0, RODX + 4, 0); rg.addColorStop(0, '#5d6a70'); rg.addColorStop(0.45, '#c3ced3'); rg.addColorStop(1, '#4f5b60');
    c.fillStyle = rg; c.fillRect(RODX - 3.5, 104, 7, 338);
    c.fillStyle = '#a9b5ba'; c.beginPath(); c.arc(RODX, 104, 4.5, 0, TAU); c.fill();
    /* 十字夾＋夾臂 */
    c.fillStyle = '#3f4a4f'; W5.rr(c, RODX - 8, clampY - 9, 16, 18, 3); c.fill();
    c.strokeStyle = '#8b989e'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#8b989e'; c.fillRect(TX + TW / 2 + 2, clampY - 3, RODX - 8 - (TX + TW / 2 + 2), 6);
    /* 夾口（軟木襯墊） */
    c.fillStyle = '#b08a5a'; W5.rr(c, TX - TW / 2 - 5, clampY - 8, 6, 16, 2); c.fill(); W5.rr(c, TX + TW / 2 - 1, clampY - 8, 6, 16, 2); c.fill();
    c.strokeStyle = '#8b989e'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(TX + TW / 2 + 5, clampY - 9); c.quadraticCurveTo(TX, clampY - 18, TX - TW / 2 - 5, clampY - 8); c.stroke();
  }
  function tubePath(c, top) {
    const x0 = TX - TW / 2, x1 = TX + TW / 2, bot = top + TLEN;
    c.beginPath(); c.moveTo(x0, top); c.lineTo(x0, bot - TW / 2); c.arc(TX, bot - TW / 2, TW / 2, Math.PI, 0, true); c.lineTo(x1, top);
  }
  function tube(c, top, t, heat) {
    const bot = top + TLEN, lq = top + 110;
    c.save(); tubePath(c, top); c.closePath(); c.fillStyle = GLASS_F; c.fill(); c.clip();
    const lg = c.createLinearGradient(TX - TW / 2, 0, TX + TW / 2, 0);
    lg.addColorStop(0, 'rgba(150,220,210,0.45)'); lg.addColorStop(0.5, 'rgba(190,240,230,0.62)'); lg.addColorStop(1, 'rgba(120,200,190,0.45)');
    c.fillStyle = lg; c.fillRect(TX - TW / 2, lq, TW, bot - lq + 2);
    c.fillStyle = 'rgba(225,250,245,0.8)'; c.fillRect(TX - TW / 2, lq - 1, TW, 2.5);
    /* 溶液裡的分子（小點，跟溫度一起變快） */
    for (let i = 0; i < 9; i++) {
      const sp = lerp(0.35, 1.6, heat), ph = hash(i + 3) * TAU;
      const px = TX + Math.sin(t * sp * (1.3 + hash(i) * 1.2) + ph) * (TW / 2 - 5), py = lq + 10 + (bot - lq - 22) * (0.5 + 0.5 * Math.sin(t * sp * (0.9 + hash(i + 9)) + ph * 2));
      c.fillStyle = i % 2 ? W5.rgba(BCOL, 0.8) : W5.rgba(ACOL, 0.8); c.beginPath(); c.arc(px, py, 2.6, 0, TAU); c.fill();
    }
    c.restore();
    c.strokeStyle = GLASS; c.lineWidth = 2.6; tubePath(c, top); c.stroke();
    /* 管口外翻 */
    c.lineCap = 'round'; c.beginPath(); c.moveTo(TX - TW / 2 - 4, top - 2); c.lineTo(TX - TW / 2, top + 3); c.moveTo(TX + TW / 2 + 4, top - 2); c.lineTo(TX + TW / 2, top + 3); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.18)'; W5.rr(c, TX - TW / 2 + 4, top + 12, 4, TLEN - 40, 2); c.fill();
    return { lq, bot, zoomY: lq + 48 };
  }
  function iceCube(c, x, y, s, rot) {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.fillStyle = 'rgba(225,245,255,0.55)'; W5.rr(c, -s / 2, -s / 2, s, s, 4); c.fill();
    c.strokeStyle = 'rgba(240,252,255,0.9)'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(-s / 2 + 3, -s / 2 + 3, s * 0.35, 3);
    c.restore();
  }
  /* 冰水浴：燒杯底 452 */
  function coldBath(c, a, t, dy) {
    if (a <= 0.02) return null;
    let res;
    C3.withA(c, a, () => {
      c.save(); c.translate(0, dy || 0);
      res = C3.beaker(c, 110, 452, 150, 170, { level: 0.75, liq: 'rgba(150,215,245,0.34)', t, wob: 0.8, ticks: true });
      [[100, 0], [171, 1], [48, 2]].forEach(([x, i]) => {
        const bob = Math.sin(t * 1.6 + i * 1.7) * 2, s = 17 + 4 * hash(i + 2);
        iceCube(c, x, res.surfY + 4 + bob, s, 0.25 * Math.sin(t * 0.8 + i));
      });
      /* 杯壁上的小水珠（冰涼） */
      for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(220,245,255,0.45)'; c.beginPath(); c.arc(40 + hash(i + 60) * 140, 300 + hash(i + 70) * 140, 1.6 + hash(i) * 1.4, 0, TAU); c.fill(); }
      c.restore();
    });
    return res;
  }
  function lamp(c, a, t, fl) {
    C3.withA(c, a, () => {
      /* 酒精燈：玻璃瓶身＋燈芯管＋燈芯 */
      const cx = 110, by = 452;
      c.fillStyle = 'rgba(14,32,28,0.92)'; c.beginPath(); c.moveTo(cx - 34, by); c.quadraticCurveTo(cx - 40, by - 34, cx - 12, by - 44); c.lineTo(cx + 12, by - 44); c.quadraticCurveTo(cx + 40, by - 34, cx + 34, by); c.closePath(); c.fill();
      c.save(); c.clip(); c.fillStyle = 'rgba(160,210,255,0.35)'; c.fillRect(cx - 40, by - 22, 80, 22); c.restore();
      c.strokeStyle = GLASS; c.lineWidth = 2.4; c.stroke();
      c.fillStyle = '#8b989e'; W5.rr(c, cx - 9, by - 54, 18, 11, 3); c.fill();
      c.fillStyle = '#e8e0cc'; c.fillRect(cx - 3, by - 62, 6, 9);
    });
    if (fl > 0.02) C3.flame(c, 110, 390, 52 * fl, t, { a: a * clamp01(fl * 2), w: 15 });
  }
  /* 熱水浴：三腳架＋網，燒杯底 326 */
  function hotBath(c, a, t, dy, heat) {
    if (a <= 0.02) return null;
    let res;
    C3.withA(c, a, () => {
      c.save(); c.translate(0, dy || 0);
      C3.gauze(c, 110, 326, 150, 452);
      res = C3.beaker(c, 110, 326, 150, 150, { level: 0.72, liq: 'rgba(175,222,240,0.33)', t, wob: 1.2 + 1.4 * heat, ticks: true });
      W5.glow(c, 110, 300, 90, '#ff9a50', 0.16 * heat);
      /* 水中小氣泡（溫度越高越多） */
      c.save(); W5.rr(c, 38, res.surfY, 144, 326 - res.surfY - 4, 4); c.clip();
      for (let i = 0; i < 10; i++) {
        if (hash(i + 40) > heat * 1.1) continue;
        const per = 1.1 + hash(i) * 0.8, q = ((t / per + hash(i + 7)) % 1 + 1) % 1;
        const bx = 46 + hash(i + 20) * 128 + Math.sin(t * 4 + i) * 2, by = lerp(320, res.surfY + 4, q);
        c.strokeStyle = 'rgba(235,250,255,0.8)'; c.lineWidth = 1.4; c.beginPath(); c.arc(bx, by, 2 + 2.5 * q, 0, TAU); c.stroke();
      }
      c.restore();
      c.restore();
    });
    if (heat > 0.05) C3.smoke(c, 110, 172 + (dy || 0), t, { a: a * heat * 0.9, n: 7, h: 70, spread: 40, r: 9, col: '#dfe8e4', speed: 0.35 });
    return res;
  }
  /* 整組裝置；heatK：0 冰水浴、1 熱水浴（第 3 步的換場由 sw 控制） */
  function apparatus(c, s, o) {
    const t = s.t, a = o.a;
    const lift = o.lift, top = lerp(222, 112, lift);
    const tTop = lerp(232, 120, lift), tH = lerp(210, 190, lift);
    C3.withA(c, a, () => bench(c));
    hotBath(c, a * o.hotA, t, 24 * (1 - o.hotA), o.temp / 80);
    if (o.hotA > 0.02) lamp(c, a * o.hotA, t, o.flame);
    C3.withA(c, a, () => {
      C3.thermo(c, 70, tTop, tH, { frac: 0.08 + 0.85 * o.temp / 100, col: C3.mixHex('#e04848', '#ff4d4d', o.temp / 80) });
      stand(c, top + 26);
    });
    let tb;
    C3.withA(c, a, () => { tb = tube(c, top, t, o.temp / 80); });
    coldBath(c, a * o.coldA, t, 26 * (1 - o.coldA));
    /* 冰水在試管前：再畫一次水面前景（半透明）讓試管看起來泡在水裡 */
    return tb || { lq: top + 110, bot: top + TLEN, zoomY: top + 158 };
  }
  /* 放大圈＋虛線 */
  function zoomLink(c, a, y, heat, t) {
    if (a <= 0.02) return;
    const rc = C3.mixHex(COLD, HOT, heat), r = 17;
    C3.withA(c, a, () => {
      c.save(); c.setLineDash([6, 6]); c.lineDashOffset = -t * 18; c.strokeStyle = W5.rgba(SITE, 0.6); c.lineWidth = 2;
      c.beginPath(); c.moveTo(TX + r * 0.7, y - r * 0.7); c.lineTo(BX0 + 2, BY0 + 14); c.moveTo(TX + r * 0.7, y + r * 0.7); c.lineTo(BX0 + 2, BY1 - 14); c.stroke(); c.restore();
      W5.glow(c, TX, y, r * 2, SITE, 0.25 + 0.1 * Math.sin(t * 3));
      c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.arc(TX, y, r, 0, TAU); c.stroke();
      c.strokeStyle = SITE; c.lineWidth = 3.2; c.beginPath(); c.arc(TX, y, r, 0, TAU); c.stroke();
    });
  }

  /* ══════════════ 右側讀數卡 ══════════════ */
  const KX = 642, KW = 298, KY0 = 92, KY1 = 470;
  const CXC = 856, CXH = 922;                                   /* 低溫欄、高溫欄（數字右緣） */
  const ROWS = { all: 276, en: 312, dir: 348, ok: 384, pct: 430 };
  function card(c, s, o) {
    const a = o.a, t = s.t;
    C3.panel(c, KX, KY0, KW, KY1 - KY0, { a, bg: 'rgba(11,26,21,0.9)', col: 'rgba(246,243,234,0.3)' });
    /* 溫度 */
    const tc = C3.mixHex(COLD, HOT, o.temp / 80);
    if (o.tFlash > 0.02) C3.withA(c, a, () => W5.glow(c, KX + KW - 60, KY0 + 30, 70, tc, 0.4 * o.tFlash));
    T(c, a, L('水浴溫度', 'Bath temp'), KX + 18, KY0 + 30, '#cfdad5', 22, 'left', false, 150);
    T(c, a, Math.round(o.temp) + '°C', KX + KW - 18, KY0 + 30, tc, 30, 'right', true);
    /* 跑得夠快的分子 */
    if (o.fFlash > 0.02) C3.withA(c, a, () => W5.glow(c, KX + KW / 2, KY0 + 84, 120, BOLT, 0.3 * o.fFlash));
    C3.withA(c, a, () => bolt(c, KX + 28, KY0 + 74, 13, BOLT));
    T(c, a, L('跑得夠快', 'Fast enough'), KX + 48, KY0 + 74, '#cfdad5', 22, 'left', false, 150);
    T(c, a, o.fast + '/' + SP.N, KX + KW - 18, KY0 + 74, BOLT, 26, 'right', true);
    C3.meterBar(c, KX + 18, KY0 + 98, KW - 36, 16, o.fast / SP.N, BOLT, { a });
    C3.withA(c, a, () => { c.strokeStyle = 'rgba(246,243,234,0.2)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(KX + 16, KY0 + 132); c.lineTo(KX + KW - 16, KY0 + 132); c.stroke(); });
    /* 第 1 步：速度圖例（之後換成計數表） */
    const la = a * (o.legendA || 0);
    if (la > 0.02) {
      T(c, la, L('怎麼看分子的速度', 'Reading the speed'), KX + KW / 2, KY0 + 154, COL.dim, 22, 'center', false, KW - 30);
      const lx = KX + 62;
      C3.withA(c, la, () => {
        const y1 = KY0 + 200 + 2 * Math.sin(t * 2), y2 = KY0 + 248 + 2 * Math.sin(t * 2.6 + 1);
        c.lineCap = 'round';
        c.strokeStyle = W5.rgba(BCOL, 0.4); c.lineWidth = 14; c.beginPath(); c.moveTo(lx - 2, y1); c.lineTo(lx - 12, y1); c.stroke();
        molB(c, lx, y1, 13, { halo: 0.6 });
        const g = c.createLinearGradient(lx - 48, 0, lx, 0); g.addColorStop(0, W5.rgba(ACOL, 0)); g.addColorStop(1, W5.rgba(ACOL, 0.5));
        c.strokeStyle = g; c.lineWidth = 15; c.beginPath(); c.moveTo(lx - 2, y2); c.lineTo(lx - 48, y2); c.stroke();
        W5.glow(c, lx, y2, 30, '#fff2b0', 0.3);
        molA(c, lx, y2, 13, 0.3 * Math.sin(t * 1.5), { halo: 0.6 });
        bolt(c, lx + 12, y2 - 13, 10, BOLT);
      });
      T(c, la, L('殘影短：跑得慢', 'Short trail: slow'), KX + 92, KY0 + 200, '#cfdad5', 22, 'left', false, KW - 104);
      T(c, la, L('殘影長：跑得快', 'Long trail: fast'), KX + 92, KY0 + 248, '#cfdad5', 22, 'left', false, KW - 104);
      C3.withA(c, la, () => bolt(c, KX + 30, KY0 + 296, 13, BOLT));
      T(c, la, L('＝能量夠的分子', '= enough energy'), KX + 48, KY0 + 296, BOLT, 22, 'left', false, KW - 60);
    }
    /* 計數表 */
    const ta = a * o.tableA;
    if (o.colHi && o.colHi.a > 0.02) C3.withA(c, ta * o.colHi.a, () => {
      c.fillStyle = W5.rgba(o.colHi.col, 0.12); W5.rr(c, o.colHi.x - 60, KY0 + 136, 66, ROWS.pct - KY0 - 136 + 22, 10); c.fill();
      c.strokeStyle = o.colHi.col; c.lineWidth = 2.5; c.stroke();
    });
    T(c, ta, L('碰撞結果', 'Collisions'), KX + 18, KY0 + 154, COL.dim, 22, 'left', false, 140);
    T(c, ta, L('低溫', 'Cold'), CXC - 4, KY0 + 154, COLD, 22, 'right', false, 64);
    T(c, ta, L('高溫', 'Hot'), CXH - 4, KY0 + 154, HOT, 22, 'right', false, 64);
    C3.withA(c, ta, () => { c.strokeStyle = 'rgba(246,243,234,0.12)'; c.lineWidth = 1; c.beginPath(); c.moveTo(KX + 16, KY0 + 172); c.lineTo(KX + KW - 16, KY0 + 172); c.stroke(); });
    const rowDef = [['all', null, L('互撞次數', 'Hits'), COL.white], ['en', C_EN, L('能量不夠', 'Low energy'), COL.white], ['dir', C_DIR, L('方向不對', 'Wrong way'), COL.white], ['ok', C_OK, L('有效碰撞', 'Effective'), C_OK]];
    rowDef.forEach(([key, ring, lab, vc]) => {
      const y = ROWS[key];
      const iconFl = Math.max(o.cold && o.cold.fl ? o.cold.fl(key) : 0, o.hot && o.hot.fl ? o.hot.fl(key) : 0);
      if (ring && iconFl > 0.02) C3.withA(c, ta, () => W5.glow(c, KX + 28, y, 30, ring, 0.5 * iconFl));
      if (ring) ringIcon(c, KX + 28, y, ring, 9, ta);
      T(c, ta, lab, KX + (ring ? 46 : 18), y, '#cfdad5', 22, 'left', false, ring ? 128 : 156);
      [['cold', CXC], ['hot', CXH]].forEach(([side, x]) => {
        const col = o[side]; if (!col) { T(c, ta * 0.5, '—', x - 6, y, COL.dim, 24, 'right', true); return; }
        const fl = col.fl ? col.fl(key) : 0;
        if (fl > 0.02) C3.withA(c, ta, () => W5.glow(c, x - 16, y, 34, ring || COL.yellow, 0.45 * fl));
        c.save(); c.globalAlpha *= ta; c.translate(x, y); const sc = 1 + 0.25 * fl; c.scale(sc, sc);
        W5.label(c, String(col.n[key]), 0, 0, vc, 26, 'right', true); c.restore();
      });
    });
    C3.withA(c, ta, () => { c.strokeStyle = 'rgba(246,243,234,0.2)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(KX + 16, ROWS.ok + 22); c.lineTo(KX + KW - 16, ROWS.ok + 22); c.stroke(); });
    /* 有效比例 */
    if (o.pctGlow > 0.02) C3.withA(c, ta, () => { c.fillStyle = W5.rgba(C_OK, 0.10 + 0.06 * Math.sin(t * 4)); W5.rr(c, KX + 10, ROWS.pct - 22, KW - 20, 44, 10); c.fill(); c.strokeStyle = W5.rgba(C_OK, 0.6 * o.pctGlow); c.lineWidth = 2; c.stroke(); });
    T(c, ta, L('有效比例', 'Effective %'), KX + 18, ROWS.pct, '#cfdad5', 22, 'left', false, 140);
    [['cold', CXC], ['hot', CXH]].forEach(([side, x]) => {
      const col = o[side];
      if (!col || !col.n.all) { T(c, ta * 0.5, '—', x - 6, ROWS.pct, COL.dim, 24, 'right', true); return; }
      T(c, ta, Math.round(col.n.ok / col.n.all * 100) + '%', x, ROWS.pct, C_OK, 26, 'right', true);
    });
  }
  /* 計數欄（含閃光） */
  function column(t0, t) {
    const r = tally(t0, t);
    return { n: r.n, fl: key => clamp01(1 - (t - r.last[key]) / 0.45) };
  }
  const fastCount = t => { let n = 0; for (const p of frameAt(t).values()) if (p[4] > VTH && t - p[5] > 0.2) n++; return n; };

  /* ══════════════ 第 1～3 步 ══════════════ */
  function scene(c, s, o) {
    C3.backdrop(c, {});
    const heat = o.temp / 80;
    const tb = apparatus(c, s, o);
    windowFrame(c, o.a, heat, s.t);
    zoomLink(c, o.a * o.zoomA, tb.zoomY, heat, s.t);
    C3.withA(c, o.a * o.molA, () => drawMolecules(c, s, o));
    return tb;
  }
  function bathLabel(c, a, hot) {
    P(c, a, hot ? L('熱水浴', 'Hot bath') : L('冰水浴', 'Ice bath'), 108, 488, hot ? HOT : COLD, 22, 'center', false, 196);
  }

  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    scene(c, s, { a: k, lift: 0, coldA: 1, hotA: 0, flame: 0, temp: 0, zoomA: ease(seg(u, 0.5, 1.2)), molA: ease(seg(u, 0.9, 1.6)), rings: false, bolts: ease(seg(u, 3.8, 4.4)), ringFrom: 99 });
    const fast = fastCount(t);
    card(c, s, { a: k, temp: 0, tFlash: bump(seg(u, 1.2, 2.2)), fast: u > 3.8 ? fast : 0, fFlash: bump(seg(u, 3.9, 5.2)) + 0.5 * bump(seg(u, 6.0, 7.0)), tableA: 0, legendA: ease(seg(u, 1.6, 2.2)), cold: null, hot: null });
    P(c, k * ease(seg(u, 1.3, 1.8)) * (1 - ease(seg(u, 3.6, 4.0))), L('放大看試管裡的分子', 'Zoom into the tube'), BX0 + 14, BY0 + 28, SITE, 22, 'left', false, 380);
    P(c, ease(seg(u, 2.2, 2.7)) * (1 - ease(seg(u, 7.6, 8.0))), L('大多數慢慢晃，殘影很短', 'Most drift slowly — short trails'), (BX0 + BX1) / 2, BY1 - 30, COLD, 22, 'center', false, 400);
    /* 指出「跑得夠快」那一列 */
    const pa = ease(seg(u, 4.6, 5.1));
    if (pa > 0.02) {
      const sc = 1 + 0.12 * bump(seg(u, 4.6, 5.3));
      c.save(); c.translate(KX + KW / 2, KY0 + 350); c.scale(sc, sc);
      P(c, pa, L('能量夠的只有一兩顆！', 'Only one or two!'), 0, 0, BOLT, 22, 'center', false, KW - 20);
      c.restore();
    }
    C3.stamp(c, L('大多數分子慢吞吞', 'Most molecules are slow'), (BX0 + BX1) / 2, 281, COL.coral, seg(u, 8.0, 8.5), 1, 28, 380);
    bathLabel(c, k * (1 - ease(seg(u, 8.5, 8.8))), false);
    C3.title(c, k, L('低溫：分子跑得很慢', 'Cold: molecules move slowly'));
    C3.caption(c, ease(seg(u, 8.7, 9.2)), L('低溫時分子大多慢吞吞，跑得夠快（能量夠）的只有一兩顆', 'When cold most molecules crawl — only one or two are fast enough'));
  }

  function step2(c, s) {
    const u = s.u, t = s.t, S = sim();
    const target = [KX + 28, ROWS.ok];
    scene(c, s, { a: 1, lift: 0, coldA: 1, hotA: 0, flame: 0, temp: 0, zoomA: 1, molA: 1, rings: true, bolts: 1, ringFrom: T_CNT_C, target });
    const col = column(T_CNT_C, t);
    /* AB 飛到卡片時那一格再閃一次 */
    const arrive = S.ev.filter(e => e.k === 'ok' && e.t >= T_CNT_C && e.t + FLY <= t).map(e => t - e.t - FLY);
    const flA = arrive.length ? clamp01(1 - Math.min(...arrive) / 0.5) : 0;
    const fl0 = col.fl; col.fl = key => key === 'ok' ? Math.max(fl0(key), flA) : fl0(key);
    card(c, s, { a: 1, temp: 0, tFlash: 0, fast: fastCount(t), fFlash: 0, legendA: 1 - ease(seg(u, 0, 0.35)), tableA: ease(seg(u, 0.25, 0.65)), cold: col, hot: null, pctGlow: bump(seg(u, 8.0, 9.8)), colHi: { x: CXC, col: COLD, a: bump(seg(u, 0.2, 2.0)) } });
    flyAB(c, s, T_CNT_C, target);
    /* 第一個藍圈 */
    const fe = S.ev.find(e => e.t >= T_CNT_C + 0.8 && e.k === 'en');
    if (fe) {
      const age = t - fe.t, la = ease(seg(age, 0, 0.25)) * (1 - ease(seg(age, 1.8, 2.2)));
      const y = fe.y < BY0 + 80 ? fe.y + 48 : fe.y - 46;
      P(c, la, L('能量不夠：彈開', 'Too little energy: bounces'), Math.max(BX0 + 165, Math.min(BX1 - 165, fe.x)), y, C_EN, 22, 'center', false, 330);
    }
    /* 有效小牌 */
    S.ev.filter(e => e.k === 'ok' && e.t >= T_CNT_C).forEach(e => {
      const age = t - e.t; if (age < 0 || age > 2.0) return;
      const la = ease(seg(age, 0.05, 0.3)) * (1 - ease(seg(age, 1.6, 2.0)));
      const y = e.y < BY0 + 110 ? e.y + 56 : e.y - 56;
      P(c, la, L('有效！→ AB', 'Effective! → AB'), Math.max(BX0 + 100, Math.min(BX1 - 100, e.x)), y, C_OK, 22, 'center', false, 220);
    });
    C3.stamp(c, L('能量夠的碰撞太少', 'Too few energetic hits'), (BX0 + BX1) / 2, 400, COL.coral, seg(u, 8.2, 8.7), 1, 28, 380);
    bathLabel(c, 1 - ease(seg(u, 8.6, 8.9)), false);
    C3.title(c, 1, L('低溫：只有少數碰撞能反應', 'Cold: only a few collisions react'));
    C3.caption(c, ease(seg(u, 8.8, 9.3)), L('大部分碰撞能量不夠（藍圈）就彈開，偶爾才有一次有效碰撞', 'Most hits lack energy (blue rings) and bounce; an effective one is rare'));
  }

  function step3(c, s) {
    const u = s.u, t = s.t, S = sim();
    const lift = ease(seg(u, 0, 0.8)), coldA = 1 - ease(seg(u, 0.4, 0.9)), hotA = ease(seg(u, 0.6, 1.2)), flame = ease(seg(u, 0.9, 1.3));
    const temp = 80 * ease(seg(u, 1.0, 3.0));
    const target = [KX + 28, ROWS.ok];
    scene(c, s, { a: 1, lift, coldA, hotA, flame, temp, zoomA: 1, molA: 1, rings: true, bolts: 1, ringFrom: T_CNT_H, target });
    const cold = column(T_CNT_C, 20), hot = u >= T_CNT_H - 20 ? column(T_CNT_H, t) : null;
    cold.fl = () => 0;
    if (hot) {
      const arrive = S.ev.filter(e => e.k === 'ok' && e.t >= T_CNT_H && e.t + FLY <= t).map(e => t - e.t - FLY);
      const flA = arrive.length ? clamp01(1 - Math.min(...arrive) / 0.5) : 0, fl0 = hot.fl;
      hot.fl = key => key === 'ok' ? Math.max(fl0(key), flA) : fl0(key);
    }
    card(c, s, { a: 1, temp, tFlash: bump(seg(u, 1.0, 3.4)), fast: fastCount(t), fFlash: bump(seg(u, 2.0, 4.0)), tableA: 1, cold, hot, pctGlow: ease(seg(u, 7.4, 7.9)), colHi: { x: CXH, col: HOT, a: bump(seg(u, 0.9, 2.8)) } });
    flyAB(c, s, T_CNT_H, target);
    P(c, ease(seg(u, 1.6, 2.1)) * (1 - ease(seg(u, 4.6, 5.0))), L('加熱：分子越跑越快', 'Heating: molecules speed up'), (BX0 + BX1) / 2, BY1 - 30, HOT, 22, 'center', false, 400);
    /* 有效比例：兩欄對照的箭頭 */
    const ca = ease(seg(u, 7.6, 8.1));
    if (ca > 0.02) C3.withA(c, ca, () => W5.arrow(c, CXC - 4, ROWS.pct + 30, CXH - 22, ROWS.pct + 30, C_OK, 3, 11));
    C3.stamp(c, L('能量夠的碰撞暴增！', 'Energetic hits soar!'), (BX0 + BX1) / 2, 281, COL.coral, seg(u, 8.0, 8.5), 1, 28, 380);
    bathLabel(c, hotA * (1 - ease(seg(u, 8.6, 8.9))), true);
    C3.title(c, 1, L('高溫：能量夠的碰撞暴增', 'Hot: energetic collisions soar'));
    C3.caption(c, ease(seg(u, 8.8, 9.3)), L('加熱後分子都跑得快，能量夠的碰撞變多，有效碰撞一直發生', 'Hot, fast molecules: more hits have enough energy, so many more react'));
  }

  /* ══════════════ 第 4 步：每 100 次碰撞方格圖 ══════════════ */
  const GRID = [
    { x0: 100, col: COLD, name: L.bind(null, '低溫 0°C', 'Cold 0°C'), ok: 5, dir: 7, pct: 5 },
    { x0: 610, col: HOT, name: L.bind(null, '高溫 80°C', 'Hot 80°C'), ok: 32, dir: 50, pct: 32 }
  ];
  const GS = 25, GY0 = 130, GR = 9;
  /* 每格的種類：用 hash 打散位置 */
  function gridKinds(gi) {
    const g = GRID[gi], idx = [...Array(100).keys()].sort((p, q) => hash(p * 3.7 + gi * 91 + 5) - hash(q * 3.7 + gi * 91 + 5));
    const kinds = Array(100).fill('en');
    idx.forEach((cell, r) => { if (r < g.ok) kinds[cell] = 'ok'; else if (r < g.ok + g.dir) kinds[cell] = 'dir'; });
    return kinds;
  }
  const KINDS = [gridKinds(0), gridKinds(1)];
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    const fillAt = i => 0.8 + i * 0.028;
    const dimBlue = ease(seg(u, 6.4, 7.0)), enHi = ease(seg(u, 6.6, 7.2));
    GRID.forEach((g, gi) => {
      const cx = g.x0 + GS * 5;
      /* 面板 */
      C3.panel(c, g.x0 - 16, GY0 - 14, GS * 10 + 32, GS * 10 + 28, { a: k, bg: 'rgba(11,26,21,0.82)', col: W5.rgba(g.col, 0.55), lw: 2.4, r: 14 });
      const hr = P(c, k, g.name(), cx, 108, g.col, 22, 'center', false, 240);
      if (hr) C3.withA(c, k, () => {
        const ix = hr.x - 24;
        if (gi) C3.flame(c, ix, 108 + 14, 30, t, { w: 11 }); else iceCube(c, ix, 108, 22, 0.25 + 0.12 * Math.sin(t * 1.5));
      });
      /* 格子 */
      let nOk = 0, nEn = 0;
      for (let i = 0; i < 100; i++) {
        const kd = KINDS[gi][i], q = seg(u, fillAt(i), fillAt(i) + 0.25); if (q <= 0) continue;
        if (kd === 'ok') nOk++; if (kd !== 'en') nEn++;
        const x = g.x0 + (i % 10) * GS + GS / 2, y = GY0 + Math.floor(i / 10) * GS + GS / 2;
        const sc = 1 + 0.5 * bump(q), a = k * clamp01(q * 2);
        const isEn = kd === 'en', al = a * (isEn ? lerp(1, 0.28, dimBlue) : 1);
        C3.withA(c, al, () => {
          if (kd === 'ok') {
            W5.glow(c, x, y, GR * 2.2, C_OK, 0.35 + 0.15 * Math.sin(t * 3 + i));
            c.fillStyle = C_OK; c.beginPath(); c.arc(x, y, GR * sc * 0.92, 0, TAU); c.fill();
            c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.5; c.stroke();
          } else {
            const col = kd === 'dir' ? C_DIR : C_EN;
            c.fillStyle = W5.rgba(col, 0.16); c.beginPath(); c.arc(x, y, GR * sc * 0.85, 0, TAU); c.fill();
            c.strokeStyle = col; c.lineWidth = 3; c.stroke();
          }
          if (!isEn && enHi > 0.02) { c.globalAlpha *= enHi * (0.75 + 0.25 * Math.sin(t * 4 + i * 0.3)); c.strokeStyle = BOLT; c.lineWidth = 2; c.beginPath(); c.arc(x, y, GR * 1.25, 0, TAU); c.stroke(); }
        });
      }
      /* 有效 % */
      const pk = ease(seg(u, 3.9, 4.7)), pv = Math.round(g.pct * pk);
      if (pk > 0.02) {
        const sc = 1 + 0.3 * bump(seg(u, 4.5, 5.0));
        c.save(); c.translate(cx, 416); c.scale(sc, sc);
        T(c, k, L('有效 ', 'Effective ') + pv + '%', 0, 0, C_OK, 30, 'center', false, 260);
        c.restore();
      } else T(c, k * ease(seg(u, 0.6, 1.0)), L('有效 ', 'Effective ') + nOk + L(' 次', ''), cx, 416, W5.rgba(C_OK, 0.75), 26, 'center', false, 260);
      /* 能量夠（填格時即時累計，6.6 s 起亮起） */
      const ea = k * ease(seg(u, 0.8, 1.2));
      if (ea > 0.02) {
        const hiA = lerp(0.55, 1, enHi), sc = 1 + 0.15 * bump(seg(u, 6.6, 7.3));
        c.save(); c.translate(cx + 12, 455); c.scale(sc, sc);
        const r = P(c, ea * hiA, L('能量夠：', 'Enough energy: ') + nEn + L(' 次', ''), 0, 0, enHi > 0.5 ? BOLT : '#cfdad5', 22, 'center', false, 270);
        if (r) bolt(c, r.x - 14, 0, 13, BOLT, ea * hiA);
        c.restore();
        if (enHi > 0.02) W5.glow(c, cx + 12, 455, 120, BOLT, 0.12 * enHi * (0.7 + 0.3 * Math.sin(t * 3)));
      }
    });
    /* 中間：說明＋圖例 */
    const mx = 480;
    T(c, k, L('每 100 次碰撞', 'Per 100 collisions'), mx, 150, COL.white, 22, 'center', false, 220);
    const leg = [[C_OK, L('有效', 'Effective'), true], [C_DIR, L('方向不對', 'Wrong way')], [C_EN, L('能量不夠', 'Low energy')]];
    leg.forEach(([col, lab, fill], i) => {
      const y = 196 + i * 38, la = k * ease(seg(u, 0.3 + i * 0.15, 0.7 + i * 0.15)) * (i === 2 ? lerp(1, 0.5, dimBlue) : 1);
      C3.withA(c, la, () => {
        if (fill) { W5.glow(c, mx - 74, y, 20, C_OK, 0.4); c.fillStyle = C_OK; c.beginPath(); c.arc(mx - 74, y, 9, 0, TAU); c.fill(); }
        else { c.fillStyle = W5.rgba(col, 0.16); c.beginPath(); c.arc(mx - 74, y, 8, 0, TAU); c.fill(); c.strokeStyle = col; c.lineWidth = 3; c.stroke(); }
      });
      T(c, la, lab, mx - 56, y, '#cfdad5', 22, 'left', false, 150);
    });
    /* 倍數 */
    const ar = ease(seg(u, 5.0, 5.6));
    if (ar > 0.02) C3.oneArrow(c, 372, 416, lerp(372, 588, ar), 416, COL.yellow, { lw: 6, glow: 0.6 });
    C3.stamp(c, L('約 6 倍', 'About 6×'), mx, 340, COL.yellow, seg(u, 5.4, 5.9), k, 32, 220);
    C3.title(c, k, L('升溫：有效碰撞的比例大增', 'Heating raises the effective fraction'));
    C3.caption(c, ease(seg(u, 9.0, 9.5)), L('升溫不只讓碰撞變頻繁，更讓「能量夠的碰撞」的比例變大', 'Heating mainly raises the share of hits with enough energy'));
  }

  W5.register('lowhigh', {
    canvas: 'cvs-lowhigh',
    steps: [10, 10, 10, 11],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
