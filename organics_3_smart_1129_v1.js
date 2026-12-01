/* ==================================================================
   organics_3_smart_1129_v1.js ｜ Tab 5-2：補充——機能性布料（cvs-smart，960×540）
   四步：1 汗水與細菌異味 → 2 除臭襪：奈米銀抑菌 → 3 排汗透濕孔隙尺度 → 4 異形斷面毛細導汗
   V2（1201 加強）：
     1 汗液滲入纖維間 → 細菌吃汗液有機物、變長、一分為二（2→16）→ 臭味分子上飄；宏觀襪子濕痕與臭味同步變強
     2 上下對照：一般纖維細菌持續分裂（3→12）；奈米銀纖維的細菌碰到銀粒就停下、變灰、縮小、淡出（4→0）
     3 雨水大水珠落下撞上微孔布料 → 壓扁、彈開、濺小水花；水蒸氣分子折線上升穿過孔隙；右側比例標尺
     4 左：溝槽纖維中水柱帶彎月面連續上升 → 外層橫向鋪開 → 蒸發，皮膚變乾；右：普通棉布汗水停留變濕
   draw 為時間純函式：所有粒子以 W5.hash＋解析式計算。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O3 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = O3.L, T = O3.T, P = O3.P, fin = O3.fin, withA = O3.withA;

  const ODOR = '#d4e157', FOOD = '#f2a65a', SWEAT = '#7fd3ff';
  const easeOut = v => { v = clamp01(v); return 1 - (1 - v) * (1 - v); };

  /* ── 細菌（桿菌）：len 半長、w 半寬、pinch 0..1 中段內縮（分裂）、dead 0..1 變灰停擺、sc 縮放 ── */
  function germ(c, x, y, ang, o) {
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const dead = clamp01(o.dead || 0), sc = o.sc == null ? 1 : o.sc;
    const Lh = (o.len || 17) * sc, Wh = (o.w || 8.5) * sc, pin = clamp01(o.pinch || 0), t = o.t || 0, sd = o.seed || 0;
    const act = 1 - dead;
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.rotate(ang);
    const outline = () => {
      const N = 22, top = [], bot = [];
      for (let j = 0; j <= N; j++) {
        const q = -1 + 2 * j / N, xx = q * Lh;
        let hw = Wh * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(q), 3)), 1 / 3);
        hw *= 1 - pin * 0.9 * Math.exp(-Math.pow(q / 0.17, 2));
        top.push([xx, -hw]); bot.push([xx, hw]);
      }
      c.beginPath();
      top.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
      for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]);
      c.closePath();
    };
    /* 陰影 */
    c.save(); c.translate(2, 3.5); c.fillStyle = 'rgba(11,26,21,0.32)'; outline(); c.fill(); c.restore();
    /* 鞭毛（死亡後停擺下垂） */
    c.strokeStyle = O3.mixHex('#6fbf45', '#7a817e', dead); c.lineWidth = 1.8; c.lineCap = 'round';
    for (let k = -1; k <= 1; k += 2) {
      c.beginPath();
      for (let j = 0; j <= 10; j++) {
        const s = j / 10, px = -Lh - s * Wh * 2.3;
        const py = k * Wh * 0.3 + k * s * 4 * act + s * 5 * dead + Math.sin(s * 7 - t * 9 * act + sd + k) * 3 * s * (0.3 + 0.7 * act);
        j ? c.lineTo(px, py) : c.moveTo(px, py);
      }
      c.stroke();
    }
    const body = O3.mixHex('#8fdc5a', '#8d9491', dead), rim = O3.mixHex('#2f6b1e', '#4a514e', dead);
    const g = c.createLinearGradient(0, -Wh, 0, Wh);
    g.addColorStop(0, O3.mixHex(body, '#ffffff', 0.35)); g.addColorStop(0.45, body); g.addColorStop(1, O3.mixHex(body, '#0b1a15', 0.35));
    c.fillStyle = g; outline(); c.fill();
    c.lineWidth = 1.8; c.strokeStyle = rim; c.stroke();
    /* 胞內顆粒 */
    c.fillStyle = O3.mixHex('#4e9a2c', '#6a716e', dead);
    [-0.5, 0.05, 0.52].forEach((q, i) => {
      c.beginPath(); c.arc(q * Lh, (hash(sd * 3.1 + i) - 0.5) * Wh * 0.7, Wh * 0.2, 0, TAU); c.fill();
    });
    /* 高光 */
    c.strokeStyle = 'rgba(255,255,255,' + (0.55 * act + 0.2).toFixed(3) + ')'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(-Lh * 0.55, -Wh * 0.5); c.lineTo(Lh * 0.55, -Wh * 0.5); c.stroke();
    c.restore();
  }

  /* 臭味分子（黃綠色小分子團） */
  function odorMol(c, x, y, r, a, rot) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    W5.glow(c, x, y, r * 3, ODOR, 0.45);
    const dx = Math.cos(rot) * r * 1.25, dy = Math.sin(rot) * r * 1.25;
    W5.ball(c, x + dx, y + dy, r * 0.72, '#b5c43a');
    W5.ball(c, x, y, r, ODOR);
    c.restore();
  }

  /* ── 細菌族譜（確定性）：n0 隻起始，每代倍增；D[g-1] 為第 g 代分裂的時間 ── */
  function lineage(n0, G, D, jit, sb) {
    const N = n0 * Math.pow(2, G), born = [], par = [], gen = [], divs = [];
    const divT = (j, g) => D[g - 1] + (hash(j * 7.31 + g * 1.77 + sb) - 0.5) * jit;
    for (let i = 0; i < N; i++) divs.push([]);
    for (let i = 0; i < N; i++) {
      if (i < n0) { born.push(-99); par.push(-1); gen.push(0); continue; }
      let g = 1; while (i >= n0 * Math.pow(2, g)) g++;
      const p = i - n0 * Math.pow(2, g - 1);
      par.push(p); gen.push(g); born.push(divT(p, g)); divs[p].push({ t: born[i], d: i });
    }
    return { N, born, par, gen, divs };
  }
  /* 第 i 隻在 u 時的狀態（位置、角度、長度、分裂內縮） */
  function germAt(LG, home, i, u, t, grow0) {
    if (u < LG.born[i]) return null;
    let prev = Math.max(LG.born[i], grow0), next = Infinity, lastDiv = -99;
    LG.divs[i].forEach(d => { if (d.t <= u) { prev = Math.max(prev, d.t); lastDiv = d.t; } else next = Math.min(next, d.t); });
    const H = home[i];
    let elong;
    if (next < Infinity) elong = 1 + 0.6 * ease(seg(u, prev + 0.15, next - 0.25));
    else elong = 1 + 0.28 * ease(seg(u, prev + 0.4, prev + 2.4));
    const pinch = next < Infinity ? ease(seg(u, next - 0.5, next)) : 0;
    let ang = H.ang + 0.14 * Math.sin(t * 0.8 + i * 1.7);
    let x = H.x + 3.5 * Math.sin(t * 0.9 + i * 2.3), y = H.y + 2.2 * Math.cos(t * 1.1 + i * 1.3);
    /* 母細胞：分裂後從偏移位置滑回原位 */
    if (lastDiv > -50) {
      const k = 1 - ease(seg(u, lastDiv, lastDiv + 0.7));
      x -= Math.cos(H.ang) * 13 * k; y -= Math.sin(H.ang) * 13 * k;
    }
    /* 子細胞：從母細胞軸向前端滑到自己的位置 */
    if (LG.par[i] >= 0) {
      const Pp = home[LG.par[i]], k = ease(seg(u, LG.born[i], LG.born[i] + 1.0));
      if (k < 1) {
        const sx = Pp.x + Math.cos(Pp.ang) * 13, sy = Pp.y + Math.sin(Pp.ang) * 13;
        x = lerp(sx, x, k); y = lerp(sy, y, k); ang = lerp(Pp.ang, ang, k);
      }
    }
    return { x, y, ang, elong, pinch };
  }

  /* ── 襪子剪影（局部座標約 0..225 × 0..240；o.wet 0..1 濕痕；o.stain 0..1 黃斑） ── */
  function sockPath(c) {
    c.beginPath();
    c.moveTo(4, 0); c.lineTo(74, 0); c.lineTo(76, 140);
    c.quadraticCurveTo(80, 166, 120, 170); c.lineTo(186, 176);
    c.quadraticCurveTo(226, 182, 224, 212); c.quadraticCurveTo(222, 240, 184, 240);
    c.lineTo(58, 240); c.quadraticCurveTo(2, 240, 0, 186); c.closePath();
  }
  function sock(c, x, y, s, o) {
    o = o || {};
    c.save(); c.translate(x, y); c.scale(s, s);
    c.save(); c.translate(4, 6); c.fillStyle = 'rgba(11,26,21,0.4)'; sockPath(c); c.fill(); c.restore();
    const g = c.createLinearGradient(0, 0, 220, 240);
    g.addColorStop(0, '#f3eee2'); g.addColorStop(1, '#d6cdb9');
    c.fillStyle = g; sockPath(c); c.fill();
    c.save(); sockPath(c); c.clip();
    /* 針織紋 */
    c.strokeStyle = 'rgba(11,26,21,0.10)'; c.lineWidth = 1.3;
    for (let yy = 8; yy < 240; yy += 9) {
      c.beginPath();
      for (let xx = -4; xx < 230; xx += 8) { c.moveTo(xx, yy); c.lineTo(xx + 4, yy + 4); c.lineTo(xx + 8, yy); }
      c.stroke();
    }
    /* 襪口羅紋、腳跟腳尖補強色 */
    c.fillStyle = o.band || '#8fb6cf'; c.fillRect(0, 0, 80, 26);
    c.strokeStyle = 'rgba(11,26,21,0.18)'; c.lineWidth = 2;
    for (let xx = 8; xx < 80; xx += 8) { c.beginPath(); c.moveTo(xx, 0); c.lineTo(xx, 26); c.stroke(); }
    c.fillStyle = 'rgba(143,182,207,0.55)';
    c.beginPath(); c.arc(16, 226, 44, 0, TAU); c.fill();
    c.beginPath(); c.arc(222, 212, 40, 0, TAU); c.fill();
    /* 濕痕與黃斑 */
    const w = clamp01(o.wet || 0);
    if (w > 0.01) {
      const rg = c.createRadialGradient(130, 214, 4, 130, 214, 30 + 110 * w);
      rg.addColorStop(0, 'rgba(70,130,170,' + (0.55 * w).toFixed(3) + ')');
      rg.addColorStop(0.7, 'rgba(70,130,170,' + (0.32 * w).toFixed(3) + ')');
      rg.addColorStop(1, 'rgba(70,130,170,0)');
      c.fillStyle = rg; c.fillRect(0, 60, 230, 190);
    }
    const st = clamp01(o.stain || 0);
    if (st > 0.01) {
      const rg = c.createRadialGradient(150, 220, 2, 150, 220, 26 + 50 * st);
      rg.addColorStop(0, 'rgba(196,190,70,' + (0.5 * st).toFixed(3) + ')');
      rg.addColorStop(1, 'rgba(196,190,70,0)');
      c.fillStyle = rg; c.fillRect(60, 140, 180, 110);
    }
    c.restore();
    c.lineWidth = 2.4; c.strokeStyle = 'rgba(11,26,21,0.7)'; sockPath(c); c.stroke();
    c.restore();
  }

  /* 水平纖維（圓柱感） */
  function fiberBar(c, x0, x1, y, h, col, o) {
    o = o || {};
    const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2);
    g.addColorStop(0, O3.mixHex(col, '#ffffff', 0.45)); g.addColorStop(0.4, col); g.addColorStop(1, O3.mixHex(col, '#0b1a15', 0.45));
    c.fillStyle = g; c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = 2;
    W5.rr(c, x0, y - h / 2, x1 - x0, h, h / 2); c.fill(); c.stroke();
    c.save(); W5.rr(c, x0, y - h / 2, x1 - x0, h, h / 2); c.clip();
    c.strokeStyle = 'rgba(11,26,21,0.12)'; c.lineWidth = 2;
    for (let xx = x0 - h; xx < x1 + h; xx += o.twist || 14) { c.beginPath(); c.moveTo(xx, y + h / 2); c.lineTo(xx + h * 0.8, y - h / 2); c.stroke(); }
    c.restore();
  }

  function counterPill(c, a, str, x, y, col, flash) {
    if (a <= 0.02) return;
    if (flash > 0.02) withA(c, a, () => W5.glow(c, x, y, 90, col, 0.45 * flash));
    P(c, a, str, x, y, col, 24, 'center', false, 300);
  }

  /* ================================================================
     第 1 步：汗液滲入 → 細菌吃有機物、長大、分裂 → 臭味分子上飄
     ================================================================ */
  const LP1 = { x: 640, y: 258, r: 165 };
  const LG1 = lineage(2, 3, [2.9, 4.8, 6.6], 0.7, 11);
  const HOME1 = (function () {
    const xs = [-105, -35, 35, 105], ys = [-93, -31, 31, 93], out = [];
    for (let i = 0; i < 16; i++) {
      const b0 = i & 1, b1 = (i >> 1) & 1, b2 = (i >> 2) & 1, b3 = (i >> 3) & 1;
      const col = (b1 * 2 + b2 + b0 * 2) % 4, row = b0 * 2 + b3;
      out.push({ x: LP1.x + xs[col] + (hash(i * 2.7) - 0.5) * 18, y: LP1.y + ys[row] + (hash(i * 4.1) - 0.5) * 6, ang: (hash(i * 5.3) - 0.5) * 0.7 + (hash(i * 9.9) < 0.5 ? Math.PI : 0), gap: row });
    }
    return out;
  })();
  const gapFront = (g, u) => lerp(-185, 185, ease(seg(u, 0.9 + (3 - g) * 0.18, 2.1 + (3 - g) * 0.18)));
  const count1 = u => { let n = 0; for (let i = 0; i < LG1.N; i++) if (u >= LG1.born[i]) n++; return n; };

  function micro1(c, u, t) {
    const cx = LP1.x, cy = LP1.y;
    c.fillStyle = '#132a22'; c.fillRect(cx - 170, cy - 170, 340, 340);
    /* 汗液：從左向右滲入纖維之間 */
    for (let g = 0; g < 4; g++) {
      const fx = gapFront(g, u); if (fx <= -184) continue;
      const yc = cy - 93 + g * 62, y0 = yc - 21, y1 = yc + 21;
      c.fillStyle = 'rgba(110,200,255,0.30)';
      c.beginPath(); c.moveTo(cx - 190, y0);
      for (let k = 0; k <= 8; k++) {
        const yy = lerp(y0, y1, k / 8);
        c.lineTo(cx + fx + 7 * Math.sin(k * 1.3 + t * 3 + g) - (fx < 184 ? 6 * Math.sin(Math.PI * k / 8) : 0), yy);
      }
      c.lineTo(cx - 190, y1); c.closePath(); c.fill();
      c.fillStyle = 'rgba(200,236,255,0.35)'; c.fillRect(cx - 190, y0, fx + 190, 2.5);
    }
    /* 汗液中的小有機物：數量隨細菌增多而被吃掉 */
    const eaten = clamp01((count1(u) - 2) / 16);
    for (let k = 0; k < 44; k++) {
      const g = k % 4, yc = cy - 93 + g * 62;
      const px = cx - 175 + hash(k * 3.3) * 350 + 6 * Math.sin(t * 0.8 + k), py = yc + (hash(k * 5.7) - 0.5) * 30 + 3 * Math.cos(t * 1.1 + k);
      if (px - cx > gapFront(g, u) - 4) continue;
      const al = 1 - eaten * (hash(k * 8.1) < 0.75 ? 1 : 0.2);
      if (al <= 0.03) continue;
      c.save(); c.globalAlpha *= al; W5.ball(c, px, py, 3.4, FOOD); c.restore();
    }
    /* 纖維 */
    for (let f = 0; f < 5; f++) fiberBar(c, cx - 190, cx + 190, cy - 124 + f * 62, 24, '#e9e2d0');
    /* 細菌＋吃食物＋放出臭味 */
    const odors = [];
    for (let i = 0; i < LG1.N; i++) {
      const st = germAt(LG1, HOME1, i, u, t, 2.2);
      if (!st) continue;
      const H = HOME1[i], wetOK = gapFront(H.gap, u) > H.x - cx;
      /* 食物流 */
      if (wetOK && u > 2.0) {
        for (let m = 0; m < 2; m++) {
          const ph = ((u * 0.75 + hash(i * 3.7 + m * 1.9)) % 1);
          const cyc = Math.floor(u * 0.75 + hash(i * 3.7 + m * 1.9));
          const side = hash(cyc * 2.3 + i + m * 7) < 0.5 ? -1 : 1;
          const sx = st.x + side * (28 + 16 * hash(cyc * 1.3 + i)), sy = st.y + (hash(cyc * 4.9 + i) - 0.5) * 22;
          const e = ease(ph);
          c.save(); c.globalAlpha *= Math.min(1, ph * 5) * (1 - seg(ph, 0.85, 1));
          W5.ball(c, lerp(sx, st.x, e), lerp(sy, st.y, e), 3.4 * (1 - 0.5 * seg(ph, 0.6, 1)), FOOD);
          c.restore();
        }
      }
      germ(c, st.x, st.y, st.ang, { len: 17 * st.elong, pinch: st.pinch, t, seed: i });
      /* 臭味分子：每 1.2 秒放出一顆，2.6 秒升到鏡頂 */
      const Pd = 1.2, ph0 = hash(i * 6.1) * Pd;
      for (let m = 0; m < 3; m++) {
        const ts = Math.floor((u - ph0) / Pd) * Pd + ph0 - m * Pd;
        if (ts < Math.max(LG1.born[i] + 0.5, 2.5) || u < ts) continue;
        if (gapFront(H.gap, ts) <= H.x - cx) continue;
        const p = (u - ts) / 2.6; if (p >= 1) continue;
        odors.push({ x: H.x + Math.sin(p * 6 + i) * 10 + p * (hash(i * 2.2 + m) - 0.5) * 40, y: lerp(H.y - 8, cy - 175, p), a: Math.min(1, p * 6) * (1 - seg(p, 0.7, 1)), rot: t * 1.5 + i + m });
      }
    }
    odors.forEach(o => odorMol(c, o.x, o.y, 4.6, o.a, o.rot));
  }

  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 1, 0, 0.4), L('流汗為什麼會臭？細菌分解汗液中的有機物，產生臭味！', 'Why Do Sweaty Socks Smell? Bacteria Break Down Sweat!'), COL.coral);
    const n = count1(u);
    const aM = fin(s, 1, 0.3, 0.5);
    withA(c, aM, () => {
      W5.glow(c, 200, 300, 150, '#4dd2ff', 0.06);
      sock(c, 92, 168, 1, { wet: ease(seg(u, 0.8, 2.8)), stain: clamp01((n - 2) / 14) });
      const od = clamp01(0.15 * seg(u, 2.4, 3) + (n - 2) / 10);
      O3.odorWaves(c, 128, 160, 138, 100, t, ODOR, od);
      O3.odorWaves(c, 230, 330, 246, 262, t + 0.4, ODOR, od);
      O3.odorWaves(c, 290, 338, 318, 276, t + 0.8, ODOR, od * 0.9);
    });
    /* 計數 */
    const lastBorn = LG1.born.filter(b => b <= u).reduce((m, b) => Math.max(m, b), -99);
    const flash = 1 - seg(u, lastBorn, lastBorn + 0.5);
    counterPill(c, fin(s, 1, 1.2, 0.4), L('細菌數量：' + n + ' 隻', 'Bacteria: ' + n), 204, 448, n >= 8 ? COL.coral : COL.green, lastBorn > 0 ? flash : 0);

    O3.loupe(c, LP1.x, LP1.y, LP1.r, fin(s, 1, 0.6, 0.6), cc => micro1(cc, u, t), { from: [236, 386], rim: COL.coral });
    P(c, fin(s, 1, 3.1, 0.45), L('臭味分子', 'Odor'), 868, 118, ODOR, 22, 'center', false, 160);
    P(c, fin(s, 1, 1.6, 0.45), L('細菌', 'Bacteria'), 870, 262, '#8fdc5a', 22, 'center', false, 150);
    P(c, fin(s, 1, 2.2, 0.45), L('汗液有機物', 'Sweat food'), 876, 340, FOOD, 22, 'center', false, 160);
    P(c, fin(s, 1, 3.6, 0.45), L('吃汗液 → 長大 → 一分為二', 'Eat sweat → grow → split in two'), LP1.x, 452, COL.green, 22, 'center', false, 420);
    O3.caption(c, fin(s, 1, 8.4, 0.5), L('想讓機能襪除臭，關鍵就是抑制纖維表面的細菌滋生！', 'To stop sock odor, stop bacteria from growing on the fibers!'), COL.yellow);
  }

  /* ================================================================
     第 2 步：上下對照——一般纖維細菌持續增加；奈米銀纖維細菌碰到銀粒停下、變灰、縮小、淡出
     ================================================================ */
  const RA = { y0: 94, y1: 268 }, RB = { y0: 282, y1: 456 }, RX0 = 232, RX1 = 902;
  const FA = RA.y1 - 42, FB = RB.y1 - 42;             /* 纖維中心線 */
  const LG2 = lineage(3, 2, [2.6, 5.0], 0.6, 23);
  const HOME2 = (function () {
    const out = [], ks = [];
    for (let i = 0; i < 12; i++) {
      let k;
      if (i < 3) k = i * 4; else if (i < 6) k = (i - 3) * 4 + 2; else k = ks[i - 6] + 1;
      ks.push(k);
      out.push({ x: 296 + k * 50, y: FA - 30 - (k % 2) * 26, ang: (k % 2 ? 0.25 : -0.2) + (hash(i * 3.3) < 0.5 ? Math.PI : 0) });
    }
    return out;
  })();
  const count2A = u => { let n = 0; for (let i = 0; i < LG2.N; i++) if (u >= LG2.born[i]) n++; return n; };
  const AGX = [318, 448, 578, 708, 838];
  /* B 列細菌：起點、要撞的銀粒、接觸時間、出生時間 */
  const GB = [
    { xs: 380, ag: 1, tc: 2.3, born: -99 },
    { xs: 520, ag: 2, tc: 3.3, born: -99 },
    { xs: 770, ag: 4, tc: 4.4, born: -99 },
    { xs: 545, ag: 3, tc: 5.5, born: 2.5 }
  ];
  function germB(i, u, t) {
    const G = GB[i];
    if (u < G.born) return null;
    const tx = AGX[G.ag] + (G.xs < AGX[G.ag] ? -24 : 24);
    const t0 = Math.max(0.6, G.born + 0.6);
    const k = ease(seg(u, t0, G.tc));
    const moving = u < G.tc ? 1 : 0;
    let x = lerp(G.xs, tx, k) + moving * 2.5 * Math.sin(t * 2.2 + i);
    let y = FB - 26 + moving * 2 * Math.cos(t * 2.6 + i);
    let ang = G.xs < AGX[G.ag] ? 0 : Math.PI;
    let fa = 1;
    if (G.born > 0) { const kb = ease(seg(u, G.born, G.born + 0.8)); y = lerp(FB - 62, y, kb); fa = kb; }
    const dead = ease(seg(u, G.tc + 0.1, G.tc + 0.8));
    const sc = 1 - 0.45 * ease(seg(u, G.tc + 0.4, G.tc + 1.6));
    const al = 1 - ease(seg(u, G.tc + 1.3, G.tc + 2.1));
    return { x, y, ang, dead, sc, a: al * fa, tc: G.tc };
  }
  const count2B = u => { let n = 0; GB.forEach((G, i) => { if (u >= G.born && u < G.tc + 1.6) n++; }); return n; };

  function agParticle(c, x, y, t, i, hit) {
    const pul = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.3);
    W5.glow(c, x, y, 26 + 6 * pul + 20 * hit, '#bfe9ff', 0.35 + 0.2 * pul + 0.4 * hit);
    O3.atom(c, x, y, 'Ag', 11, { label: false });
    /* 銀粒緩緩釋出的微光粒子（向上半圓擴散） */
    for (let m = 0; m < 5; m++) {
      const p = ((t * 0.55 + hash(i * 4.4 + m * 1.7)) % 1);
      const an = -Math.PI * (0.12 + 0.76 * hash(i * 2.9 + m * 3.1 + Math.floor(t * 0.55 + hash(i * 4.4 + m * 1.7))));
      const rr = 12 + p * 46;
      c.save(); c.globalAlpha *= Math.sin(p * Math.PI) * 0.9;
      W5.glow(c, x + Math.cos(an) * rr, y + Math.sin(an) * rr, 6, '#e6f7ff', 0.8);
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + Math.cos(an) * rr, y + Math.sin(an) * rr, 1.8, 0, TAU); c.fill();
      c.restore();
    }
  }

  function drawStep2(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 2, 0, 0.4), L('機能除臭襪：纖維中加入「奈米銀（Ag）」，抑菌又除臭！', 'Deodorizing Socks: Nano-Silver (Ag) in Fibers Stops Bacteria!'), COL.green);
    const aR = fin(s, 2, 0.2, 0.5);
    const nA = count2A(u), nB = count2B(u);
    withA(c, aR, () => {
      O3.panel(c, 52, RA.y0, 850, RA.y1 - RA.y0, { col: 'rgba(255,128,64,0.55)' });
      O3.panel(c, 52, RB.y0, 850, RB.y1 - RB.y0, { col: 'rgba(51,204,153,0.7)' });
      /* 左側襪子圖示＋臭味 */
      sock(c, 78, RA.y0 + 30, 0.52, { wet: 0.8, stain: clamp01(nA / 12) });
      sock(c, 78, RB.y0 + 30, 0.52, { wet: 0.8, band: '#9fd8c0', stain: 0.25 * clamp01(nB / 4) });
      const odA = 0.35 + 0.65 * clamp01((nA - 3) / 9), odB = 0.6 * clamp01(nB / 4);
      O3.odorWaves(c, 150, RA.y0 + 112, 168, RA.y0 + 40, t, ODOR, odA);
      O3.odorWaves(c, 194, RA.y0 + 110, 212, RA.y0 + 44, t + 0.5, ODOR, odA);
      O3.odorWaves(c, 150, RB.y0 + 112, 168, RB.y0 + 40, t, ODOR, odB);
      O3.odorWaves(c, 194, RB.y0 + 110, 212, RB.y0 + 44, t + 0.5, ODOR, odB);
      /* 汗液薄層 */
      [FA, FB].forEach(fy => { c.fillStyle = 'rgba(110,200,255,0.18)'; W5.rr(c, RX0 + 6, fy - 58, RX1 - RX0 - 20, 58, 14); c.fill(); });
      fiberBar(c, RX0 + 10, RX1 - 16, FA, 30, '#e9e2d0');
      fiberBar(c, RX0 + 10, RX1 - 16, FB, 30, '#6f9fc4');
    });

    /* ── A 列：一般纖維 ── */
    withA(c, aR, () => {
      const odors = [];
      for (let i = 0; i < LG2.N; i++) {
        const st = germAt(LG2, HOME2, i, u, t, 0.8);
        if (!st) continue;
        germ(c, st.x, st.y, st.ang, { len: 15 * st.elong, w: 7.5, pinch: st.pinch, t, seed: i + 30 });
        const Pd = 1.3, ph0 = hash(i * 6.7) * Pd;
        for (let m = 0; m < 2; m++) {
          const ts = Math.floor((u - ph0) / Pd) * Pd + ph0 - m * Pd;
          if (ts < Math.max(LG2.born[i] + 0.4, 0.8) || u < ts) continue;
          const p = (u - ts) / 2.0; if (p >= 1) continue;
          const H = HOME2[i];
          odors.push({ x: H.x + Math.sin(p * 6 + i) * 8, y: lerp(H.y - 6, RA.y0 + 22, p), a: Math.min(1, p * 6) * (1 - seg(p, 0.7, 1)), rot: t * 1.5 + i });
        }
      }
      odors.forEach(o => odorMol(c, o.x, o.y, 4, o.a, o.rot));
    });

    /* ── B 列：奈米銀纖維 ── */
    withA(c, aR, () => {
      const hits = AGX.map(() => 0);
      const sts = GB.map((G, i) => germB(i, u, t));
      sts.forEach((st, i) => { if (st && u > st.tc) hits[GB[i].ag] = Math.max(hits[GB[i].ag], 1 - seg(u, st.tc, st.tc + 0.9)); });
      AGX.forEach((x, i) => agParticle(c, x, FB - 14, t, i, hits[i]));
      const odors = [];
      sts.forEach((st, i) => {
        if (!st || st.a <= 0.02) return;
        germ(c, st.x, st.y, st.ang, { len: 15, w: 7.5, dead: st.dead, sc: st.sc, a: st.a, t, seed: i + 60 });
        /* 接觸閃光 */
        const fl = seg(u, st.tc, st.tc + 0.5) * (1 - seg(u, st.tc + 0.5, st.tc + 1.0));
        if (fl > 0.02) {
          c.save(); c.globalAlpha *= fl; c.strokeStyle = '#e6f7ff'; c.lineWidth = 2.5;
          c.beginPath(); c.arc(st.x, st.y, 14 + 18 * seg(u, st.tc, st.tc + 1.0), 0, TAU); c.stroke(); c.restore();
        }
        /* 淡出時散成幾顆灰色小點（乾淨、不血腥） */
        const pk = seg(u, st.tc + 1.2, st.tc + 2.3);
        if (pk > 0.01 && pk < 1) {
          for (let m = 0; m < 6; m++) {
            const an = m / 6 * TAU + i;
            c.save(); c.globalAlpha *= (1 - pk) * 0.8;
            c.fillStyle = '#a3aaa7'; c.beginPath(); c.arc(st.x + Math.cos(an) * 16 * pk, st.y + Math.sin(an) * 10 * pk - 6 * pk, 2.4, 0, TAU); c.fill();
            c.restore();
          }
        }
      });
      GB.forEach((G, i) => {
        const Pd = 1.3, ph0 = hash(i * 9.7) * Pd;
        for (let m = 0; m < 2; m++) {
          const ts = Math.floor((u - ph0) / Pd) * Pd + ph0 - m * Pd;
          if (ts < Math.max(G.born + 0.4, 0.8) || ts > G.tc || u < ts) continue;
          const p = (u - ts) / 2.0; if (p >= 1) continue;
          const st = germB(i, ts, ts);
          odors.push({ x: st.x + Math.sin(p * 6 + i) * 8, y: lerp(st.y - 6, RB.y0 + 22, p), a: Math.min(1, p * 6) * (1 - seg(p, 0.7, 1)), rot: t * 1.5 + i });
        }
      });
      odors.forEach(o => odorMol(c, o.x, o.y, 4, o.a, o.rot));
    });

    /* 標籤與計數 */
    P(c, fin(s, 2, 0.5, 0.4), L('一般纖維', 'Ordinary fiber'), 316, RA.y0 + 26, COL.coral, 22, 'center', false, 190);
    P(c, fin(s, 2, 0.7, 0.4), L('加了奈米銀（Ag）的纖維', 'Fiber with nano-silver (Ag)'), 388, RB.y0 + 26, '#bfe9ff', 22, 'center', false, 330);
    const lbA = LG2.born.filter(b => b <= u).reduce((m, b) => Math.max(m, b), -99);
    counterPill(c, fin(s, 2, 0.9, 0.4), L('細菌：' + nA + ' 隻 ↑', 'Bacteria: ' + nA + ' ↑'), 812, RA.y0 + 26, COL.coral, lbA > 0 ? 1 - seg(u, lbA, lbA + 0.5) : 0);
    const lbB = GB.reduce((m, G) => (G.tc + 1.6 <= u ? Math.max(m, G.tc + 1.6) : m), -99);
    counterPill(c, fin(s, 2, 1.0, 0.4), L('細菌：' + nB + ' 隻 ↓', 'Bacteria: ' + nB + ' ↓'), 812, RB.y0 + 26, COL.green, lbB > 0 ? 1 - seg(u, lbB, lbB + 0.5) : 0);
    P(c, fin(s, 2, 2.6, 0.4) * O3.fout(s, 2, 6.8, 0.3), L('碰到銀粒 → 停下、變灰、消失', 'Touch silver → stop, gray, gone'), 610, RB.y0 + 70, '#e6f7ff', 22, 'center', false, 420);
    O3.stamp(c, L('✔ 除臭襪關鍵成分：奈米銀', '✔ Key ingredient: nano-silver'), 610, RB.y0 + 72, COL.green, seg(u, 7.15, 7.75), 1, 22, 420);
    O3.caption(c, fin(s, 2, 8.4, 0.5), L('必考應用：除臭襪利用「奈米銀」微粒抑制細菌繁殖，達到抗菌除臭效果！', 'Exam point: Nano-silver in socks inhibits bacteria, so odor is reduced!'), COL.green);
  }

  /* ================================================================
     第 3 步：防水透濕——大水珠撞上微孔彈開；水蒸氣分子折線上升穿過孔隙；比例標尺
     ================================================================ */
  const M3 = { x0: 170, x1: 598, top: 272, bot: 300 };
  const PORES = [214, 299, 384, 469, 554], PW = 20, DR = 24;
  const SKIN3 = { y0: 418, y1: 452 };
  const RAIN_P = [2, 0, 3, 1, 4, 2, 0, 4, 1, 3];

  function drop(c, x, y, r, sx, sy, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.translate(x, y); c.scale(sx, sy);
    W5.glow(c, 0, 0, r * 1.5, '#38bdf8', 0.25);
    const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.08, 0, 0, r);
    g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.3, 'rgba(96,196,250,0.92)'); g.addColorStop(1, 'rgba(20,110,170,0.92)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.lineWidth = 1.6 / Math.max(sx, sy); c.strokeStyle = 'rgba(200,240,255,0.85)'; c.stroke();
    c.restore();
  }

  /* 第 k 顆雨滴在 u 時的狀態 */
  function rainState(k, u) {
    const t0 = 0.9 + k * 0.62, tau = u - t0;
    if (tau < 0) return null;
    const p = RAIN_P[k % RAIN_P.length], x0 = PORES[p] + (hash(k * 1.7) - 0.5) * 6;
    const dir = p === 0 ? 1 : p === 4 ? -1 : (hash(k * 5.9) < 0.5 ? -1 : 1);
    const f = 0.55, sq = 0.16, yc = M3.top - DR, yStart = 150;
    if (tau < f) {
      const q = tau / f;
      return { ph: 'fall', x: x0, y: lerp(yStart, yc, q * q), sx: 0.92, sy: 1.1, a: Math.min(1, tau * 8), p, x0, dir };
    }
    if (tau < f + sq) {
      const q = (tau - f) / sq, s = Math.sin(q * Math.PI);
      return { ph: 'hit', x: x0, y: yc + DR * 0.36 * s, sx: 1 + 0.36 * s, sy: 1 - 0.38 * s, a: 1, p, x0, dir, q };
    }
    const tb = tau - f - sq, vx = 120, vy = 330, gr = 1500, land = 2 * vy / gr;
    if (tb < land) {
      const wob = 0.12 * Math.sin(tb * 32) * Math.exp(-tb * 6);
      return { ph: 'bounce', x: x0 + dir * vx * tb, y: yc - vy * tb + 0.5 * gr * tb * tb, sx: 1 + wob, sy: 1 - wob, a: 1, p, x0, dir };
    }
    const tr = tb - land;
    if (tr < 0.7) {
      const xr = x0 + dir * vx * land + dir * 70 * tr;
      return { ph: 'roll', x: xr, y: yc + DR * 0.25 * seg(tr, 0, 0.2), sx: 1.12, sy: 0.78, a: 1 - seg(tr, 0.3, 0.7), p, x0, dir };
    }
    return null;
  }

  function vaporPts(k) {
    const xs = M3.x0 + 10 + hash(k * 2.3) * (M3.x1 - M3.x0 - 20);
    let px = PORES[0];
    PORES.forEach(q => { if (Math.abs(q - xs) < Math.abs(px - xs)) px = q; });
    const j = m => hash(k * 3.7 + m * 1.31) - 0.5;
    return [
      [xs, SKIN3.y0 + 2], [lerp(xs, px, 0.3) + j(1) * 44, 384], [lerp(xs, px, 0.65) + j(2) * 26, 346],
      [px + j(3) * 6, 312], [px + j(4) * 4, 262], [px + j(5) * 40, 214], [px + j(6) * 80, 160], [px + j(7) * 110, 112]
    ];
  }
  function vaporAt(k, u) {
    const t0 = 0.3 + k * 0.16, life = 3.6, p = (u - t0) / life;
    if (p < 0 || p >= 1) return null;
    const pts = vaporPts(k), n = pts.length - 1, f = p * n, i = Math.min(n - 1, Math.floor(f)), r = f - i;
    return { x: lerp(pts[i][0], pts[i + 1][0], r), y: lerp(pts[i][1], pts[i + 1][1], r), a: Math.min(1, p * 12) * (1 - seg(p, 0.82, 1)), p };
  }

  function membrane(c, flash) {
    const edges = [M3.x0].concat(PORES.flatMap(px => [px - PW / 2, px + PW / 2])).concat([M3.x1]);
    PORES.forEach((px, i) => { if (flash[i] > 0.02) W5.glow(c, px, (M3.top + M3.bot) / 2, 30, COL.yellow, 0.5 * Math.min(1, flash[i])); });
    for (let i = 0; i < edges.length; i += 2) {
      const x0 = edges[i], x1 = edges[i + 1];
      const g = c.createLinearGradient(0, M3.top, 0, M3.bot);
      g.addColorStop(0, '#7fe6c0'); g.addColorStop(0.45, '#33cc99'); g.addColorStop(1, '#1d7f5f');
      c.fillStyle = g; c.strokeStyle = 'rgba(11,26,21,0.9)'; c.lineWidth = 2;
      W5.rr(c, x0, M3.top, x1 - x0, M3.bot - M3.top, 6); c.fill(); c.stroke();
      c.save(); W5.rr(c, x0, M3.top, x1 - x0, M3.bot - M3.top, 6); c.clip();
      c.strokeStyle = 'rgba(11,26,21,0.16)'; c.lineWidth = 1.6;
      for (let xx = x0 - 20; xx < x1; xx += 9) { c.beginPath(); c.moveTo(xx, M3.bot); c.lineTo(xx + 18, M3.top); c.stroke(); }
      c.restore();
    }
  }

  function chevronDown(c, x, y, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a; c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = 'rgba(11,26,21,0.9)'; c.lineWidth = 8;
    c.beginPath(); c.moveTo(x - 16, y - 8); c.lineTo(x, y + 8); c.lineTo(x + 16, y - 8); c.stroke();
    c.strokeStyle = COL.yellow; c.lineWidth = 4.5; c.stroke();
    c.restore();
  }

  function drawStep3(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 3, 0, 0.4), L('防水透濕排汗衣：布料孔隙「比水珠小、比水蒸氣大」！', 'Breathable Waterproof Fabric: Pores Smaller Than Drops, Larger Than Vapor!'), COL.teal);
    const aS = fin(s, 3, 0.2, 0.5);

    /* 背景分區：上＝外界（雨），下＝體表（汗氣） */
    withA(c, aS, () => {
      const g1 = c.createLinearGradient(0, 92, 0, M3.top);
      g1.addColorStop(0, 'rgba(77,210,255,0.10)'); g1.addColorStop(1, 'rgba(77,210,255,0.02)');
      c.fillStyle = g1; W5.rr(c, 48, 92, 562, M3.top - 92, 14); c.fill();
      const g2 = c.createLinearGradient(0, M3.bot, 0, SKIN3.y0);
      g2.addColorStop(0, 'rgba(255,224,102,0.03)'); g2.addColorStop(1, 'rgba(255,170,102,0.12)');
      c.fillStyle = g2; c.fillRect(48, M3.bot, 562, SKIN3.y0 - M3.bot);
      /* 皮膚 */
      const gs = c.createLinearGradient(0, SKIN3.y0, 0, SKIN3.y1);
      gs.addColorStop(0, '#f0b896'); gs.addColorStop(1, '#c4825f');
      c.fillStyle = gs; c.strokeStyle = 'rgba(11,26,21,0.8)'; c.lineWidth = 2;
      W5.rr(c, 48, SKIN3.y0, 562, SKIN3.y1 - SKIN3.y0, 10); c.fill(); c.stroke();
      /* 斜飄雨絲 */
      c.strokeStyle = 'rgba(160,220,255,0.35)'; c.lineWidth = 1.6; c.lineCap = 'round';
      for (let i = 0; i < 16; i++) {
        const p = ((t * 0.9 + hash(i * 3.3)) % 1), x = 70 + hash(i * 7.1) * 520, y = lerp(120, M3.top - 6, p);
        c.globalAlpha = Math.sin(p * Math.PI) * 0.9;
        c.beginPath(); c.moveTo(x - 3, y - 12); c.lineTo(x, y); c.stroke();
      }
      c.globalAlpha = 1;
    });

    /* 先算水蒸氣與雨滴，決定孔隙閃光 */
    const vapors = [], flash = PORES.map(() => 0), redFl = PORES.map(() => 0);
    let lastHit = -99, lastPass = -99;
    for (let k = 0; k < 70; k++) {
      const v = vaporAt(k, u); if (!v) continue;
      vapors.push(Object.assign(v, { k }));
      if (v.y > M3.top - 8 && v.y < M3.bot + 8) {
        PORES.forEach((px, i) => { if (Math.abs(v.x - px) < 12) flash[i] = Math.max(flash[i], 1); });
      }
    }
    for (let k = 0; k < 70; k++) {
      const tp = 0.3 + k * 0.16 + 3.6 * 3.5 / 7;   /* 穿越孔隙中點的時間 */
      if (tp <= u) lastPass = tp;
    }
    const rains = [];
    for (let k = 0; k < 18; k++) {
      const r = rainState(k, u); if (r) rains.push(Object.assign(r, { k }));
      const th = 0.9 + k * 0.62 + 0.55;
      if (th <= u) {
        lastHit = th;
        const p = RAIN_P[k % RAIN_P.length];
        redFl[p] = Math.max(redFl[p], 1 - seg(u, th, th + 0.5));
      }
    }

    withA(c, aS, () => {
      /* 水蒸氣分子（在布料下方者先畫） */
      vapors.forEach(v => O3.naturalWater(c, v.x, v.y, 4.6, t * 2 + v.k, { a: v.a, glow: '#bfe9ff' }));
      membrane(c, flash);
      /* 撞擊點紅圈：擋住 */
      PORES.forEach((px, i) => {
        if (redFl[i] <= 0.02) return;
        c.save(); c.globalAlpha *= redFl[i]; c.strokeStyle = COL.coral; c.lineWidth = 3;
        c.beginPath(); c.ellipse(px, M3.top - 2, 18 + 10 * (1 - redFl[i]), 6 + 3 * (1 - redFl[i]), 0, 0, TAU); c.stroke(); c.restore();
      });
      /* 雨滴 */
      rains.forEach(r => {
        if (r.ph === 'hit') {
          /* 液面被擠進孔口一點點，但進不去 */
          c.save(); c.fillStyle = 'rgba(96,196,250,0.9)';
          c.beginPath(); c.ellipse(PORES[r.p], M3.top + 1, PW / 2 - 1, 5 * Math.sin(r.q * Math.PI), 0, 0, Math.PI); c.fill(); c.restore();
        }
        drop(c, r.x, r.y, DR, r.sx, r.sy, r.a);
        /* 濺起小水花 */
        const tau = u - (0.9 + r.k * 0.62) - 0.55;
        if (tau > 0 && tau < 0.45) {
          for (let m = 0; m < 6; m++) {
            const an = -Math.PI * (0.12 + 0.76 * m / 5), sp = 150 + 60 * hash(r.k * 2.1 + m);
            const sx = r.x0 + Math.cos(an) * 26 + Math.cos(an) * sp * tau, sy = M3.top - 4 + Math.sin(an) * sp * tau + 0.5 * 1400 * tau * tau;
            if (sy > M3.top) continue;
            c.save(); c.globalAlpha *= 1 - tau / 0.45; W5.ball(c, sx, sy, 3.2, '#7fd3ff'); c.restore();
          }
        }
      });
    });

    /* 區域標籤 */
    T(c, aS, L('☔ 外界：雨水（液態水珠）', '☔ Outside: rain drops'), 60, 112, COL.teal, 22, 'left', false, 330);
    P(c, fin(s, 3, 2.0, 0.4), L('太大 → 彈開！', 'Too big → bounce!'), 490, 112, COL.coral, 22, 'center', false, 250);
    P(c, aS, L('微孔布料', 'Fabric'), 162, M3.top + 14, COL.green, 22, 'right', false, 140);
    T(c, aS, L('皮膚：汗水 → 水蒸氣', 'Skin: sweat → vapor'), 64, (SKIN3.y0 + SKIN3.y1) / 2, O3.INK, 22, 'left', false, 260);
    P(c, fin(s, 3, 3.2, 0.4), L('很小 → 穿過孔隙！', 'Tiny → passes!'), 470, (SKIN3.y0 + SKIN3.y1) / 2, COL.yellow, 22, 'center', false, 240);

    /* ── 右側比例標尺（×2 放大，與左圖同比例） ── */
    const aP = fin(s, 3, 2.2, 0.5);
    O3.panel(c, 624, 92, 282, 370, { a: aP, col: COL.yellow });
    T(c, aP, L('尺寸比一比', 'Size check'), 765, 120, COL.yellow, 24, 'center', false, 240);
    const hitPulse = lastHit > 0 ? 1 - seg(u, lastHit, lastHit + 0.5) : 0;
    const passPulse = lastPass > 0 ? 1 - seg(u, lastPass, lastPass + 0.4) : 0;
    const a1 = fin(s, 3, 2.6, 0.45), a2 = fin(s, 3, 3.6, 0.45), a3 = fin(s, 3, 4.6, 0.45);
    withA(c, a1, () => {
      if (hitPulse > 0.02) W5.glow(c, 684, 198, 70, '#38bdf8', 0.5 * hitPulse);
      drop(c, 684, 198, DR * 2, 1, 1, 1);
    });
    T(c, a1, L('水珠', 'Drop'), 748, 198, COL.teal, 24, 'left', false, 140);
    chevronDown(c, 684, 266, a2);
    withA(c, a2, () => {
      const y = 306, gw = PW * 2;
      [[640, 684 - gw / 2], [684 + gw / 2, 730]].forEach(([x0, x1]) => {
        const g = c.createLinearGradient(0, y - 14, 0, y + 14);
        g.addColorStop(0, '#7fe6c0'); g.addColorStop(0.45, '#33cc99'); g.addColorStop(1, '#1d7f5f');
        c.fillStyle = g; c.strokeStyle = 'rgba(11,26,21,0.9)'; c.lineWidth = 2;
        W5.rr(c, x0, y - 14, x1 - x0, 28, 6); c.fill(); c.stroke();
      });
      c.setLineDash([5, 4]); c.strokeStyle = COL.yellow; c.lineWidth = 2;
      c.beginPath(); c.arc(684, y, gw / 2, 0, TAU); c.stroke(); c.setLineDash([]);
    });
    T(c, a2, L('布料孔隙', 'Pore'), 748, 306, COL.green, 24, 'left', false, 150);
    chevronDown(c, 684, 352, a3);
    withA(c, a3, () => {
      if (passPulse > 0.02) W5.glow(c, 684, 398, 34, COL.yellow, 0.6 * passPulse);
      O3.naturalWater(c, 684, 398, 9.2, t * 1.2, { glow: '#bfe9ff' });
    });
    T(c, a3, L('水蒸氣分子', 'Vapor'), 748, 398, COL.yellow, 24, 'left', false, 150);
    T(c, fin(s, 3, 5.2, 0.45), L('（示意比例）', '(not to scale)'), 765, 440, COL.dim, 22, 'center', false, 240);

    O3.caption(c, fin(s, 3, 8.4, 0.5), L('必考尺度比較：水珠 ＞ 布料微孔孔隙 ＞ 水蒸氣分子（防風擋雨又能排出汗氣）！', 'Exam key: Water drop > Fabric pore > Water vapor molecule!'), COL.yellow);
  }

  /* ================================================================
     第 4 步：左＝溝槽纖維毛細導汗 → 外層鋪開 → 蒸發（皮膚乾爽）；右＝普通棉布汗水停留
     ================================================================ */
  const LX = [118, 204, 290, 376], FT = 248, FBOT = 394, SK = { y0: 404, y1: 446 };
  const OUT = { y0: 222, y1: 248, x0: 72, x1: 452 };
  const tRise = i => 1.5 + i * 0.3;
  const frontY = (i, u) => lerp(FBOT, FT + 2, easeOut(seg(u, tRise(i), tRise(i) + 2.4)));
  const tTop = i => tRise(i) + 2.4;

  function skinBand(c, x0, x1) {
    const gs = c.createLinearGradient(0, SK.y0, 0, SK.y1);
    gs.addColorStop(0, '#f0b896'); gs.addColorStop(1, '#c4825f');
    c.fillStyle = gs; c.strokeStyle = 'rgba(11,26,21,0.8)'; c.lineWidth = 2;
    W5.rr(c, x0, SK.y0, x1 - x0, SK.y1 - SK.y0, 10); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(140,80,50,0.35)'; c.lineWidth = 1.2;
    for (let x = x0 + 14; x < x1 - 10; x += 22) { c.beginPath(); c.arc(x, SK.y0 + 22, 3, 0, Math.PI); c.stroke(); }
  }
  function bead(c, x, y, r, shine) {
    if (r < 0.8) return;
    c.save();
    const g = c.createRadialGradient(x - r * 0.3, y - r * 0.5, 0.5, x, y - r * 0.2, r * 1.1);
    g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.35, 'rgba(127,211,255,0.85)'); g.addColorStop(1, 'rgba(40,140,200,0.85)');
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y - r * 0.55, r * 1.15, r * 0.75, 0, Math.PI, 0); c.lineTo(x + r * 1.15, y); c.lineTo(x - r * 1.15, y); c.fill();
    c.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.4 * shine).toFixed(3) + ')';
    c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.85, r * 0.28, r * 0.15, -0.3, 0, TAU); c.fill();
    c.restore();
  }
  function groovedFiber(c, x, u, t, i) {
    const half = 18, gw = 10;
    /* 水柱（在溝槽內，畫在纖維後方的槽底） */
    c.fillStyle = 'rgba(11,26,21,0.55)'; c.fillRect(x - gw / 2, FT, gw, FBOT - FT);
    const fy = frontY(i, u), started = u > tRise(i);
    if (started) {
      const men = 4.5;
      const g = c.createLinearGradient(x - gw / 2, 0, x + gw / 2, 0);
      g.addColorStop(0, 'rgba(60,170,235,0.95)'); g.addColorStop(0.5, 'rgba(140,220,255,0.95)'); g.addColorStop(1, 'rgba(60,170,235,0.95)');
      c.fillStyle = g;
      c.beginPath(); c.moveTo(x - gw / 2, FBOT + 6); c.lineTo(x - gw / 2, fy);
      c.quadraticCurveTo(x, fy + men * 2, x + gw / 2, fy); c.lineTo(x + gw / 2, FBOT + 6); c.closePath(); c.fill();
      /* 彎月面亮線 */
      c.strokeStyle = 'rgba(230,248,255,0.95)'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(x - gw / 2, fy); c.quadraticCurveTo(x, fy + men * 2, x + gw / 2, fy); c.stroke();
      /* 流動標記：小亮點連續往上 */
      for (let m = 0; m < 5; m++) {
        const p = ((t * 0.55 + m / 5 + i * 0.13) % 1), yy = lerp(FBOT, FT, p);
        if (yy < fy + 6) continue;
        c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(x + Math.sin(p * 9 + i) * 1.2, yy, 1.9, 0, TAU); c.fill();
      }
    }
    /* 纖維兩半（中間就是溝槽） */
    [-1, 1].forEach(sd => {
      const x0 = sd < 0 ? x - half : x + gw / 2, w = half - gw / 2;
      const g = c.createLinearGradient(x0, 0, x0 + w, 0);
      g.addColorStop(0, sd < 0 ? '#7fb2d8' : '#3f78a3'); g.addColorStop(1, sd < 0 ? '#3f78a3' : '#2b5c82');
      c.fillStyle = g; c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = 2;
      W5.rr(c, x0, FT, w, FBOT - FT, 5); c.fill(); c.stroke();
    });
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x - half + 4, FT + 8); c.lineTo(x - half + 4, FBOT - 8); c.stroke();
  }

  function drawLeft4(c, u, t) {
    skinBand(c, 64, 460);
    /* 外層布 */
    const go = c.createLinearGradient(0, OUT.y0, 0, OUT.y1);
    go.addColorStop(0, '#a9d3ef'); go.addColorStop(1, '#5d93bb');
    c.fillStyle = go; c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = 2;
    W5.rr(c, OUT.x0, OUT.y0, OUT.x1 - OUT.x0, OUT.y1 - OUT.y0, 8); c.fill(); c.stroke();
    /* 外層濕痕：從每根纖維頂端橫向鋪開 */
    c.save(); W5.rr(c, OUT.x0, OUT.y0, OUT.x1 - OUT.x0, OUT.y1 - OUT.y0, 8); c.clip();
    LX.forEach((x, i) => {
      const k = easeOut(seg(u, tTop(i) - 0.2, tTop(i) + 1.8));
      if (k <= 0.01) return;
      const hw = 8 + 50 * k;
      const rg = c.createRadialGradient(x, OUT.y1, 2, x, OUT.y1, hw);
      rg.addColorStop(0, 'rgba(30,110,190,0.75)'); rg.addColorStop(0.8, 'rgba(30,110,190,0.5)'); rg.addColorStop(1, 'rgba(30,110,190,0)');
      c.fillStyle = rg; c.fillRect(x - hw, OUT.y0, hw * 2, OUT.y1 - OUT.y0);
      /* 橫向流動亮點 */
      for (let m = 0; m < 3; m++) {
        const p = ((t * 0.5 + m / 3 + i * 0.2) % 1);
        [-1, 1].forEach(sd => {
          const xx = x + sd * p * hw * 0.9;
          c.fillStyle = 'rgba(230,248,255,' + (0.8 * (1 - p) * k).toFixed(3) + ')';
          c.beginPath(); c.arc(xx, OUT.y0 + 13 + Math.sin(p * 8 + m) * 3, 1.8, 0, TAU); c.fill();
        });
      }
    });
    c.restore();
    LX.forEach((x, i) => groovedFiber(c, x, u, t, i));
    /* 皮膚上的汗珠：被吸走而變小 */
    LX.forEach((x, i) => {
      [-1, 0, 1].forEach(m => {
        const bx = x + m * 22, grow = ease(seg(u, 0.6 + 0.1 * (m + 1), 1.4 + 0.1 * (m + 1)));
        const drain = ease(seg(u, tRise(i) + 0.3 + 0.4 * Math.abs(m), tRise(i) + 2.6 + 0.4 * Math.abs(m)));
        bead(c, bx, SK.y0 + 1, (m === 0 ? 9 : 6.5) * grow * (1 - 0.92 * drain), 0.5 + 0.5 * Math.sin(t * 3 + i + m));
      });
    });
    /* 蒸發：外層上方的水分子上升 */
    for (let k = 0; k < 40; k++) {
      const i = k % 4, t0 = tTop(i) + 0.6 + Math.floor(k / 4) * 0.55, life = 2.4;
      const ph = u - t0;
      if (ph < 0) continue;
      const p = (ph % (life * 2.5)) / life;      /* 每顆循環重生，維持停留段動態 */
      if (p >= 1) continue;
      const x = LX[i] + (hash(k * 3.7) - 0.5) * 90 + Math.sin(p * 5 + k) * 8, y = lerp(OUT.y0 - 4, 150, p);
      O3.naturalWater(c, x, y, 4.2, t * 1.5 + k, { a: Math.min(1, p * 8) * (1 - seg(p, 0.6, 1)) * 0.95, glow: '#bfe9ff' });
    }
    /* 乾爽閃光 */
    const dry = seg(u, 6.4, 7.0);
    if (dry > 0.02) {
      for (let m = 0; m < 4; m++) {
        const p = ((t * 0.6 + m / 4) % 1), x = 110 + m * 90 + 20 * hash(m * 3.1), y = SK.y0 + 18;
        const sz = 6 * Math.sin(p * Math.PI) * dry;
        c.save(); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 2; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x - sz, y); c.lineTo(x + sz, y); c.moveTo(x, y - sz); c.lineTo(x, y + sz); c.stroke(); c.restore();
      }
    }
  }

  const CR = { x0: 506, x1: 892, y0: 224, y1: 394, r: 14 };
  function drawRight4(c, u, t) {
    skinBand(c, 500, 896);
    const rows = 6, cols = 13, dx = (CR.x1 - CR.x0) / cols, dy = (CR.y1 - CR.y0) / rows;
    const wetH = 80 * easeOut(seg(u, 1.6, 5.4));       /* 汗水往上滲的高度（停在布裡） */
    for (let r = 0; r < rows; r++) {
      for (let k = 0; k < cols; k++) {
        const x = CR.x0 + dx * (k + 0.5) + (r % 2 ? dx * 0.25 : -dx * 0.25), y = CR.y0 + dy * (r + 0.5);
        const fromBot = CR.y1 - y;
        const wk = clamp01((wetH - fromBot + 26 + 8 * Math.sin(k * 1.7 + t * 1.2)) / 30);
        const base = O3.mixHex('#efe8d8', '#7a9fb8', 0.85 * wk);
        const rr = CR.r * (1 + 0.08 * wk);
        const g = c.createRadialGradient(x - rr * 0.35, y - rr * 0.4, 1, x, y, rr);
        g.addColorStop(0, O3.mixHex(base, '#ffffff', 0.5)); g.addColorStop(0.5, base); g.addColorStop(1, O3.mixHex(base, '#0b1a15', 0.35));
        c.fillStyle = g; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(11,26,21,0.45)'; c.lineWidth = 1.4; c.stroke();
        c.strokeStyle = 'rgba(11,26,21,0.15)'; c.lineWidth = 1.2;
        c.beginPath(); c.arc(x, y, rr * 0.55, 0.5, 2.6); c.stroke();
        if (wk > 0.5) {
          c.fillStyle = 'rgba(220,245,255,' + (0.5 * (wk - 0.5) * (0.6 + 0.4 * Math.sin(t * 2.5 + k + r))).toFixed(3) + ')';
          c.beginPath(); c.arc(x - rr * 0.3, y - rr * 0.35, 2.4, 0, TAU); c.fill();
        }
      }
    }
    /* 皮膚：汗液薄膜停留、汗珠持續冒出 */
    const film = ease(seg(u, 1.2, 3.0));
    if (film > 0.02) {
      c.fillStyle = 'rgba(127,211,255,' + (0.45 * film).toFixed(3) + ')';
      W5.rr(c, 504, SK.y0 - 2, 388, 9, 4); c.fill();
      c.fillStyle = 'rgba(255,255,255,' + (0.35 * film * (0.6 + 0.4 * Math.sin(t * 3))).toFixed(3) + ')';
      c.fillRect(510 + ((t * 60) % 360), SK.y0 - 1, 26, 2);
    }
    for (let m = 0; m < 7; m++) {
      const bx = 530 + m * 56 + 8 * hash(m * 2.2), grow = ease(seg(u, 0.6 + 0.08 * m, 1.4 + 0.08 * m));
      const pul = 0.85 + 0.15 * Math.sin(t * 1.4 + m * 1.9);
      bead(c, bx, SK.y0 + 2, 7.5 * grow * pul, 0.5 + 0.5 * Math.sin(t * 3 + m));
    }
  }

  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 4, 0, 0.4), L('吸濕排汗衣：纖維溝槽的「毛細現象」把汗水導向外層快乾！', 'Wicking Sportswear: Fiber Grooves Pull Sweat Outward to Dry Fast!'), COL.green);
    const aS = fin(s, 4, 0.2, 0.5);
    O3.panel(c, 52, 92, 420, 368, { a: aS, col: COL.green });
    O3.panel(c, 488, 92, 420, 368, { a: aS, col: 'rgba(255,128,64,0.7)' });
    withA(c, aS, () => { drawLeft4(c, u, t); drawRight4(c, u, t); });

    P(c, aS, L('吸濕排汗衣：溝槽纖維', 'Wicking: grooved fibers'), 262, 114, COL.green, 22, 'center', false, 380);
    P(c, aS, L('普通棉布', 'Plain cotton'), 698, 114, COL.coral, 22, 'center', false, 380);
    const swap = 5.4;
    P(c, fin(s, 4, 2.4, 0.4) * O3.fout(s, 4, swap - 0.3, 0.3), L('↑ 毛細現象：汗沿溝槽往上爬', '↑ Capillary: sweat climbs grooves'), 262, 156, COL.teal, 22, 'center', false, 400);
    P(c, fin(s, 4, swap, 0.4), L('外層橫向鋪開 → 快速蒸發', 'Spreads outside → dries fast'), 262, 156, COL.yellow, 22, 'center', false, 400);
    P(c, fin(s, 4, 2.8, 0.4) * O3.fout(s, 4, swap - 0.3, 0.3), L('汗水被棉布吸住…', 'Cotton soaks up sweat…'), 698, 156, '#bfe9ff', 22, 'center', false, 400);
    P(c, fin(s, 4, swap + 0.2, 0.4), L('汗水停留在布裡・貼身濕黏', 'Sweat stays · damp & clingy'), 698, 156, COL.coral, 22, 'center', false, 400);
    P(c, fin(s, 4, 6.6, 0.4), L('✔ 皮膚乾爽', '✔ Skin stays dry'), 262, 425, COL.green, 22, 'center', false, 220);
    P(c, fin(s, 4, 6.8, 0.4), L('✘ 皮膚濕濕的', '✘ Skin stays wet'), 698, 425, COL.coral, 22, 'center', false, 220);

    O3.caption(c, fin(s, 4, 8.4, 0.5), L('機能性合成纖維改良了傳統合成纖維悶汗的缺點，成為現代運動服的主力！', 'Grooved synthetic fibers fix the sweaty feel, now a staple of sportswear!'), COL.green);
  }

  W5.register('smart', {
    canvas: 'cvs-smart',
    steps: [11, 11, 11, 11],
    draw(c, s) {
      O3.backdrop(c);
      if (s.n === 1) drawStep1(c, s);
      else if (s.n === 2) drawStep2(c, s);
      else if (s.n === 3) drawStep3(c, s);
      else drawStep4(c, s);
    }
  });
})();
