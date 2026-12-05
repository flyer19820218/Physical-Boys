/* ==================================================================
   chem1_conc_1205_v1.js ｜ 濃度與壓力：越擁擠，碰撞越多（cvs-conc，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。
   四步（steps [10,10,10,10]）：
     1 分子少：碰撞少 — 氣缸裡只有 4 顆分子亂跑，彼此碰到的次數很少（碰到瞬間畫黃色閃光）
     2 加分子：濃度變大 — 從上方進氣口再加 4 顆（共 8 顆），分子變多，碰撞明顯變多
     3 推活塞：壓力變大 — 8 顆分子不變，活塞把體積壓成一半，濃度 ×2（總共相當 ×4），碰撞更頻繁；壓力條升高
     4 空氣 21% vs 純氧 — 兩個集氣瓶：空氣中 O₂（紅）約佔 21%，純氧全是 O₂；放入帶餘燼的線香：空氣中微弱發紅，純氧中劇烈燃燒
   「碰撞」＝畫面中兩顆分子靠到接觸的瞬間，右側的次數是由當下畫面往前 2 秒實際數出來的（純函式，不用亂數）。
   【示意／簡化（黃區）】① 分子畫成圓球、二維剖面；② 分子數 4／8、體積比 1：½、氧氣占 21%（畫 24 顆中 5 顆≈21%）皆示意；
     ③ 濃度（相對）與壓力條依 N／V 計算（×1、×2、×4）；④ 純氧中線香劇烈燃燒為定性示意（白熱閃光與火花），非實測；
     ⑤ 不畫手（活塞桿末端只畫把手）；draw 為時間純函式。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const X0 = 70, Y0 = 140, WID = 440, HGT = 230, RD = 14;
  const GAS = '#ff8040', NEW = '#ffe066';

  /* 活塞位置（相對寬度 w）與時間扭曲 τ：讓分子在縮小的空間裡實際速度不變 */
  const wOf = (n, u) => n === 3 ? lerp(1, 0.5, ease(seg(u, 1.2, 3.2))) : 1;
  const TBL = (function () { const a = [0]; let x = 0; for (let i = 1; i <= 520; i++) { const u = i * 0.02; x += 0.02 / wOf(3, u - 0.01); a.push(x); } return a; })();
  const tauOf = (n, u) => { if (n !== 3) return u; const f = Math.min(519.99, u / 0.02), i = Math.floor(f); return lerp(TBL[i], TBL[i + 1], f - i); };
  const fold = v => { const m = ((v % 2) + 2) % 2; return m < 1 ? m : 2 - m; };
  function pos(i, n, u) {
    const an = hash(i * 2.3 + 7) * TAU, sp = 150 + 70 * hash(i * 1.7 + 3), tx = tauOf(n, u), w = wOf(n, u);
    const ux = fold(hash(i + 11) * 2 + Math.cos(an) * sp * tx / WID), uy = fold(hash(i + 23) * 2 + Math.sin(an) * sp * u / HGT);
    const wid = WID * w;
    return { x: X0 + RD + ux * (wid - 2 * RD), y: Y0 + RD + uy * (HGT - 2 * RD) };
  }
  /* 第 i 顆分子的出現進度（步驟 2 的後 4 顆從進氣口加入） */
  function appear(i, n, u) { return (n === 2 && i >= 4) ? ease(seg(u, 1.6 + (i - 4) * 0.35, 2.2 + (i - 4) * 0.35)) : 1; }
  function count(nN, n, u) {
    const N = nN, win = 2, dt = 0.05; let c = 0;
    for (let q = Math.max(0.05, u - win); q <= u + 1e-6; q += dt) {
      for (let i = 0; i < N; i++) {
        if (appear(i, n, q) < 0.99) continue;
        const a0 = pos(i, n, q), a1 = pos(i, n, q - dt);
        for (let j = i + 1; j < N; j++) {
          if (appear(j, n, q) < 0.99) continue;
          const b0 = pos(j, n, q), b1 = pos(j, n, q - dt);
          if (Math.hypot(a0.x - b0.x, a0.y - b0.y) < 2 * RD + 1 && Math.hypot(a1.x - b1.x, a1.y - b1.y) >= 2 * RD + 1) c++;
        }
      }
    }
    return c;
  }

  function barrel(c, a, w, u, push) {
    C3.withA(c, a, () => {
      c.fillStyle = 'rgba(225,245,255,0.07)'; W5.rr(c, X0 - 8, Y0 - 8, WID + 16, HGT + 16, 12); c.fill();
      c.fillStyle = 'rgba(255,128,64,0.10)'; c.fillRect(X0, Y0, WID * w, HGT);
      c.lineWidth = 3.5; c.strokeStyle = 'rgba(225,245,255,0.7)'; W5.rr(c, X0 - 8, Y0 - 8, WID + 16, HGT + 16, 12); c.stroke();
      const px = X0 + WID * w;
      c.fillStyle = '#9fb0b3'; W5.rr(c, px, Y0 - 6, 16, HGT + 12, 4); c.fill(); c.strokeStyle = '#1b2a26'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#7d8a8f'; c.fillRect(px + 16, Y0 + HGT / 2 - 6, X0 + WID + 100 - (px + 16) - 28 + 0, 12);
      c.fillStyle = '#c9d4d6'; W5.rr(c, X0 + WID + 72, Y0 + HGT / 2 - 34, 22, 68, 8); c.fill(); c.strokeStyle = '#1b2a26'; c.stroke();
    });
    if (push > 0.02) C3.withA(c, a * push, () => { W5.arrow(c, X0 + WID + 190, Y0 + HGT / 2, X0 + WID + 112, Y0 + HGT / 2, COL.yellow, 8, 20); });
  }
  function molecules(c, a, N, n, u) {
    for (let i = 0; i < N; i++) {
      const ap = appear(i, n, u); if (ap <= 0.02) continue;
      let p = pos(i, n, u);
      if (n === 2 && i >= 4 && ap < 1) { const yy = lerp(Y0 - 70, p.y, ap); p = { x: p.x, y: yy }; }
      C3.withA(c, a * ap, () => {
        if (n === 2 && i >= 4 && ap < 1) W5.glow(c, p.x, p.y, RD * 3, NEW, 0.6);
        W5.ball(c, p.x, p.y, RD, GAS);
      });
    }
    /* 碰撞閃光 */
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      if (appear(i, n, u) < 0.99 || appear(j, n, u) < 0.99) continue;
      const a0 = pos(i, n, u), b0 = pos(j, n, u), d = Math.hypot(a0.x - b0.x, a0.y - b0.y);
      if (d < 2 * RD + 6) C3.flash(c, (a0.x + b0.x) / 2, (a0.y + b0.y) / 2, a * clamp01(1 - (d - 2 * RD) / 8), COL.yellow, 26);
    }
  }
  function inlet(c, a, u) {
    const on = ease(seg(u, 1.2, 1.8)) * (1 - ease(seg(u, 3.6, 4.2)));
    if (on <= 0.02) return;
    C3.withA(c, a * on, () => {
      c.fillStyle = '#7d8a8f'; W5.rr(c, X0 + 150, Y0 - 62, 30, 56, 6); c.fill(); c.strokeStyle = '#1b2a26'; c.lineWidth = 2; c.stroke();
      c.fillStyle = 'rgba(255,224,102,0.9)'; W5.rr(c, X0 + 128, Y0 - 100, 74, 36, 8); c.fill();
    });
    T(c, a * on, L('加分子', 'Add molecules'), X0 + 165, Y0 - 82, COL.ink || '#0b1a15', 20, 'center', false, 74);
  }
  function side(c, a, N, V, rel, hits, showP) {
    C3.counter(c, 650, 130, 280, L('分子數 N', 'Molecules N'), String(N), COL.white, { a, h: 46, size: 28 });
    C3.counter(c, 650, 190, 280, L('體積 V', 'Volume V'), V, COL.white, { a, h: 46, size: 28 });
    C3.counter(c, 650, 250, 280, L('濃度 N／V', 'Conc. N/V'), '×' + rel, COL.yellow, { a, h: 52, size: 32 });
    C3.counter(c, 650, 312, 280, L('碰撞（近 2 秒）', 'Collisions (2 s)'), String(hits), COL.coral, { a, h: 46, size: 28 });
    if (showP > 0) C3.meterBar(c, 650, 382, 280, 28, rel / 4, COL.red, { a: a * showP, label: L('壓力', 'Pressure') });
  }

  function step1(c, s) {
    const k = s.k, u = s.u, N = 4;
    C3.backdrop(c, {});
    barrel(c, k, 1, u, 0); molecules(c, k, N, 1, u);
    side(c, k, N, '1', 1, count(N, 1, u), 0);
    C3.P(c, C3.fin(s, 1, 1.0), L('分子少：很少撞在一起', 'Few molecules: rarely meet'), X0 + WID / 2, Y0 + HGT + 40, COL.white, 22, 'center', false, 420);
    C3.title(c, k, L('分子少：碰撞少', 'Few molecules: few collisions'));
    C3.caption(c, C3.fin(s, 1, 6.4), L('空間大、分子少，粒子之間很少相遇，反應就慢', 'Big space, few particles — they seldom meet, so the reaction is slow'), COL.yellow, 504);
  }
  function step2(c, s) {
    const k = s.k, u = s.u, N = 8, nNow = u < 1.6 ? 4 : (u < 3.4 ? 4 + Math.floor((u - 1.6) / 0.35 + 1e-6) : 8), shown = Math.min(8, Math.max(4, nNow));
    C3.backdrop(c, {});
    barrel(c, k, 1, u, 0); inlet(c, k, u); molecules(c, k, N, 2, u);
    const rel = shown >= 8 ? 2 : 1;
    side(c, k, shown, '1', rel, count(N, 2, u), 0);
    C3.P(c, C3.fin(s, 2, 4.0), L('分子變多：濃度變大', 'More molecules: higher concentration'), X0 + WID / 2, Y0 + HGT + 40, COL.white, 22, 'center', false, 420);
    C3.stamp(c, L('濃度 ×2', 'Concentration ×2'), 790, 440, COL.yellow, seg(u, 4.2, 4.9), k, 28, 260);
    C3.title(c, k, L('加分子：濃度變大', 'Add molecules: concentration rises'));
    C3.caption(c, C3.fin(s, 2, 6.6), L('同一個空間裡粒子變多，互相碰到的機會跟著變多', 'More particles in the same space: they meet more often'), COL.yellow, 504);
  }
  function step3(c, s) {
    const k = s.k, u = s.u, N = 8, w = wOf(3, u), relNow = 2 / w;
    C3.backdrop(c, {});
    const push = ease(seg(u, 0.4, 1.0)) * (1 - ease(seg(u, 3.2, 3.8)));
    barrel(c, k, w, u, push); molecules(c, k, N, 3, u);
    side(c, k, N, w > 0.99 ? '1' : (w < 0.51 ? '½' : (w).toFixed(2)), (relNow).toFixed(relNow === 2 || relNow >= 3.99 ? 0 : 1).replace('.0', ''), count(N, 3, u), 1);
    C3.P(c, C3.fin(s, 3, 3.6), L('體積減半 → 濃度加倍', 'Half the volume → double the concentration'), X0 + WID / 2, Y0 + HGT + 40, COL.white, 22, 'center', false, 440);
    C3.stamp(c, L('壓力變大', 'Pressure up'), 790, 456, COL.coral, seg(u, 4.4, 5.1), k, 28, 260);
    C3.title(c, k, L('推活塞：壓力變大', 'Push the piston: pressure rises'));
    C3.caption(c, C3.fin(s, 3, 6.6), L('壓縮氣體等於把分子擠在一起，濃度變大、碰撞更頻繁', 'Compressing a gas crowds the molecules: higher concentration, more collisions'), COL.yellow, 504);
  }

  /* ---------- 4 空氣 21% vs 純氧 ---------- */
  const OCOL = '#ff5d4d', NCOL = '#5b8cff';
  function bottleMols(c, g, a, t, pure, seed) {
    const x0 = g.x0 + 16, x1 = g.x1 - 16, y0 = g.shoulderY + 14, y1 = 428 - 14;
    for (let i = 0; i < 24; i++) {
      const o = pure || i < 5, p = C3.bounce(seed + i, t, x0, y0, x1, y1, 55 + 25 * hash(i));
      C3.withA(c, a, () => W5.ball(c, p.x, p.y, 8, o ? OCOL : NCOL));
    }
  }
  function incense(c, x, topY, tipY, a, glowK, burst, t) {
    C3.withA(c, a, () => {
      c.strokeStyle = '#b08a5a'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, topY); c.lineTo(x, tipY); c.stroke();
      c.strokeStyle = '#7a5a36'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 2, topY); c.lineTo(x - 2, tipY); c.stroke();
    });
    if (glowK > 0.02) {
      C3.withA(c, a, () => {
        W5.glow(c, x, tipY, 14 + 70 * glowK, burst ? '#fff3c0' : '#ff6a3d', 0.35 + 0.6 * glowK);
        W5.ball(c, x, tipY, 5 + 3 * glowK, burst ? '#fffbe6' : '#ff7a4d');
      });
    }
    if (burst > 0.02) {
      C3.withA(c, a * burst, () => {
        for (let q = 0; q < 10; q++) {
          const an = q * TAU / 10 + 0.3, ph = ((t * 1.8 + hash(q) ) % 1 + 1) % 1, r = 12 + 60 * ph;
          c.strokeStyle = 'rgba(255,240,170,' + (0.9 * (1 - ph)).toFixed(2) + ')'; c.lineWidth = 3; c.lineCap = 'round';
          c.beginPath(); c.moveTo(x + Math.cos(an) * (r * 0.5), tipY + Math.sin(an) * (r * 0.5)); c.lineTo(x + Math.cos(an) * r, tipY + Math.sin(an) * r); c.stroke();
        }
      });
    }
  }
  function step4(c, s) {
    const k = s.k, u = s.u, t = s.t, BOTY = 428, BWD = 190, BHT = 300;
    C3.backdrop(c, {});
    const xs = [200, 520];
    const gs = xs.map(x => C3.bottle(c, x, BOTY, BWD, BHT, { a: k, gas: 'rgba(160,215,255,0.10)', t }));
    bottleMols(c, gs[0], k, t, false, 700); bottleMols(c, gs[1], k, t, true, 900);
    const dd = ease(seg(u, 2.0, 3.6)), tipY0 = gs[0].shoulderY + 70;
    const tipY = lerp(gs[0].mouthY - 40, tipY0, dd);
    const gl = ease(seg(u, 3.6, 4.2));
    incense(c, xs[0], tipY - 150, tipY, k * ease(seg(u, 1.6, 2.2)), 0.18 + 0.12 * gl * 0 + 0.1 * gl, 0, t);
    incense(c, xs[1], tipY - 150, tipY, k * ease(seg(u, 1.6, 2.2)), 0.2 + 0.8 * gl, ease(seg(u, 4.0, 4.8)), t);
    P(c, ease(seg(u, 0.4, 1.0)) * k, L('空氣：O₂ 約 21%', 'Air: O₂ ≈ 21%'), xs[0], 142, COL.white, 22, 'center', false, 250);
    P(c, ease(seg(u, 0.4, 1.0)) * k, L('純氧：O₂ 100%', 'Pure O₂: 100%'), xs[1], 142, COL.yellow, 22, 'center', false, 250);
    C3.withA(c, k * ease(seg(u, 0.6, 1.2)), () => { W5.ball(c, 700, 150, 9, OCOL); W5.ball(c, 700, 190, 9, NCOL); });
    T(c, k * ease(seg(u, 0.6, 1.2)), L('氧分子 O₂', 'O₂'), 718, 150, COL.white, 22, 'left', false, 200);
    T(c, k * ease(seg(u, 0.6, 1.2)), L('氮等其他氣體', 'N₂ and others'), 718, 190, COL.white, 22, 'left', false, 200);
    const ba = C3.fin(s, 4, 5.4);
    C3.meterBar(c, 700, 262, 220, 26, 0.21, OCOL, { a: ba, label: L('空氣', 'Air') });
    C3.meterBar(c, 700, 332, 220, 26, 1, OCOL, { a: ba, label: L('純氧', 'Pure O₂') });
    T(c, ba, '21%', 910, 238, COL.white, 22, 'right', true);
    T(c, ba, '100%', 910, 308, COL.yellow, 22, 'right', true);
    P(c, ease(seg(u, 4.4, 5.0)) * k, L('微弱發紅', 'Faint glow'), xs[0], 458, COL.coral, 22, 'center', false, 200);
    P(c, ease(seg(u, 5.0, 5.6)) * k, L('劇烈燃燒！', 'Burns fiercely!'), xs[1], 458, COL.yellow, 22, 'center', false, 220);
    C3.title(c, k, L('空氣 21% vs 純氧', 'Air 21% vs pure oxygen'));
    C3.caption(c, C3.fin(s, 4, 6.4), L('氧氣濃度越高，碰撞越多，線香在純氧中一放進去就劇烈燃燒', 'Higher O₂ concentration means more collisions: incense flares up in pure oxygen'), COL.yellow, 506);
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
