/* ==================================================================
   organics_3_manmade_1129_v1.js ｜ Tab 4-2：人造纖維（再生 vs 合成）（cvs-manmade，960×540）
   四步：1 再生纖維（植物纖維再製嫘縈） → 2 合成纖維（石化聚合耐綸、聚酯、壓克力） → 3 吸水性 vs 強韌不縮水實測 → 4 四大纖維特性收束
   1129 加強版：
     1 料盤傾倒木漿短纖維入燒杯 → 玻棒攪拌、短纖維溶解成黏稠液（顏色變深、液面變稠）→ 幫浦送到噴絲板
       → 連續細絲擠入凝固浴、繞過導輪被捲軸收走 → 織成嫘縈布；放大鏡同步：纖維素短鏈糾纏 → 被拆散 → 重新排列整齊
     2 石油滴入燒瓶加熱裂解 → 小分子單體一顆顆冒出、在接合點串上長鏈（火花）並沿輸送線前進
       → 長鏈進入加熱擠出機熔融 → 噴嘴擠出細絲捲收 → 三張產品卡依序亮起（絲襪拉伸回彈、運動衣快乾蒸氣、毛線球蓬鬆）
     3 左：兩支滴管同時滴水，棉布濕痕向外擴散變深；微傾的合成纖維布上水珠呈球狀滾落
       右：合成布條被夾具拉開放手即回彈；洗後尺寸對照（虛線原尺寸框）；棉＋聚酯混紡交織剖面
     4 四張卡依序掃過點亮，卡內迷你燃燒動畫（O3.manmadeMiniBurn，畫法同 burnfib 第 4 步）
   draw 為時間純函式（只看 s.t / s.u / s.n）；不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O3 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = O3.L, T = O3.T, P = O3.P, fin = O3.fin, withA = O3.withA, mixHex = O3.mixHex;

  const back = k => { k = clamp01(k); const s = 1.9; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
  const RAYON = '#d6e9f7', POLY = '#6faee0', COTTON = '#f2efe6';

  /* ── 折線工具（細絲沿路徑擠出） ── */
  function cumLen(pts) {
    const out = [0];
    for (let i = 1; i < pts.length; i++) out.push(out[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    return out;
  }
  function pAt(pts, cum, d) {
    if (d <= 0) return { x: pts[0].x, y: pts[0].y };
    for (let i = 1; i < pts.length; i++) {
      if (d <= cum[i]) {
        const k = (d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
        return { x: lerp(pts[i - 1].x, pts[i].x, k), y: lerp(pts[i - 1].y, pts[i].y, k) };
      }
    }
    const e = pts[pts.length - 1]; return { x: e.x, y: e.y };
  }
  function partialPath(c, pts, cum, d0, d1) {
    c.beginPath();
    const a = pAt(pts, cum, d0); c.moveTo(a.x, a.y);
    for (let i = 1; i < pts.length; i++) if (cum[i] > d0 && cum[i] < d1) c.lineTo(pts[i].x, pts[i].y);
    const b = pAt(pts, cum, d1); c.lineTo(b.x, b.y);
  }
  function thread(c, pts, cum, d0, d1, col, lw) {
    if (d1 - d0 < 0.5) return;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = 'rgba(11,26,21,0.7)'; c.lineWidth = lw + 2.2; partialPath(c, pts, cum, d0, d1); c.stroke();
    c.strokeStyle = col; c.lineWidth = lw; partialPath(c, pts, cum, d0, d1); c.stroke();
    c.restore();
  }

  /* ── 捲軸（正面：法蘭盤＋纏繞的絲＋旋轉輻條） ── */
  function spool(c, x, y, r, ang, yarnR, yarnCol, a) {
    withA(c, a == null ? 1 : a, () => {
      c.fillStyle = 'rgba(11,26,21,0.45)'; c.beginPath(); c.ellipse(x + 3, y + r + 6, r * 0.9, 4, 0, 0, TAU); c.fill();
      const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r);
      g.addColorStop(0, '#e4ecee'); g.addColorStop(1, '#7d8f96');
      c.fillStyle = g; c.strokeStyle = O3.INK; c.lineWidth = 2;
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
      if (yarnR > 7) {
        const yg = c.createRadialGradient(x - yarnR * 0.3, y - yarnR * 0.3, 1, x, y, yarnR);
        yg.addColorStop(0, '#ffffff'); yg.addColorStop(1, yarnCol);
        c.fillStyle = yg; c.beginPath(); c.arc(x, y, yarnR, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(11,26,21,0.25)'; c.lineWidth = 1;
        for (let k = 8; k < yarnR; k += 3.2) { c.beginPath(); c.arc(x, y, k, ang + k * 0.3, ang + k * 0.3 + 4.2); c.stroke(); }
      }
      c.strokeStyle = '#4c5b60'; c.lineWidth = 2.4; c.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const an = ang + k * TAU / 3;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an) * 7, y + Math.sin(an) * 7); c.stroke();
      }
      c.fillStyle = '#c8d5d8'; c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill(); c.stroke();
    });
  }

  /* ── 織布（逐列織出；k 0..1；梭子亮點在目前那一列） ── */
  function wovenCloth(c, x, y, w, h, col, k, t, colB) {
    if (k <= 0.01) return;
    const rows = Math.floor(h / 8), cols = Math.floor(w / 8);
    const done = k * rows;
    c.save();
    c.fillStyle = 'rgba(11,26,21,0.5)'; W5.rr(c, x + 4, y + 6, w, Math.min(h, (Math.ceil(done)) * 8), 6); c.fill();
    for (let j = 0; j < rows; j++) {
      const rk = clamp01(done - j); if (rk <= 0) break;
      const yy = y + j * 8;
      for (let i = 0; i < cols * rk; i++) {
        const xx = x + i * 8;
        const over = (i + j) % 2 === 0;
        const base = colB ? (i % 2 === 0 ? col : colB) : col;
        c.fillStyle = over ? mixHex(base, '#ffffff', 0.25) : mixHex(base, '#0b1a15', 0.18);
        c.fillRect(xx, yy, 8, 8);
        c.fillStyle = 'rgba(11,26,21,0.18)'; c.fillRect(xx, yy + (over ? 6.6 : 0), 8, 1.4);
      }
      if (rk < 1) {
        const sx = x + cols * 8 * rk;
        W5.glow(c, sx, yy + 4, 12, COL.yellow, 0.7);
        c.fillStyle = '#c89d66'; W5.rr(c, sx - 2, yy, 14, 8, 3); c.fill();
      }
    }
    c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = 1.8;
    W5.rr(c, x, y, w, Math.min(h, Math.ceil(done) * 8), 4); c.stroke();
    /* 光澤掃過 */
    if (k >= 1) {
      const sx = x + ((t * 40) % (w + 80)) - 40;
      c.save(); W5.rr(c, x, y, w, h, 4); c.clip();
      const gl = c.createLinearGradient(sx - 30, 0, sx + 30, 0);
      gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(0.5, 'rgba(255,255,255,0.3)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = gl; c.fillRect(x, y, w, h);
      c.restore();
    }
    c.restore();
  }

  /* ================================================================
     第 1 步：再生纖維——溶解 → 噴絲 → 凝固 → 捲取 → 織布
     ================================================================ */
  const PIV = { x: 188, y: 206 };                /* 料盤右端轉軸 */
  const BK = { x: 300, bot: 404, w: 150, h: 150 };
  const NF = 12;
  const SP = { x: 530, y: 236 };                 /* 噴絲板孔面 */
  const BATH = { x0: 466, x1: 622, top: 282, surf: 300, bot: 404 };
  const GR = { x: 592, y: 366 };                 /* 凝固浴導輪 */
  const SPOOL1 = { x: 714, y: 312, r: 28 };
  const CLOTH1 = { x: 782, y: 336, w: 120, h: 64 };
  const LP1 = { x: 832, y: 172, r: 80 };
  const HOLES = [-16, -8, 0, 8, 16];

  function trayTilt(u) { return 0.44 * ease(seg(u, 0.7, 1.15)) * (1 - ease(seg(u, 2.5, 2.95))); }
  function liqLevel(u) { return 0.52 + 0.08 * ease(seg(u, 1.2, 2.4)) - 0.2 * seg(u, 5.2, 11); }
  function liqSurf(u) { return BK.bot - 3 - (BK.h - 6) * liqLevel(u); }
  function viscK(u) { return ease(seg(u, 2.9, 4.9)); }
  function fiberRelease(i) { return 1.2 + i * 0.09; }

  /* 短纖維（木漿／棉絨）：一小段彎曲的米白纖維 */
  function shortFiber(c, x, y, ang, len, a, seed, t) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.rotate(ang);
    c.lineCap = 'round';
    const path = () => {
      c.beginPath();
      for (let k = 0; k <= 6; k++) {
        const xx = -len / 2 + len * k / 6, yy = 2.6 * Math.sin(k * 1.3 + seed * 5 + t * 1.5);
        k ? c.lineTo(xx, yy) : c.moveTo(xx, yy);
      }
    };
    c.strokeStyle = 'rgba(11,26,21,0.7)'; c.lineWidth = 5.4; path(); c.stroke();
    c.strokeStyle = '#efe4c8'; c.lineWidth = 3.2; path(); c.stroke();
    c.restore();
  }

  function fiberState(i, u, t) {
    const x0 = -14 - i * 7.6, yl = -6 - (i % 3) * 3.4;
    const tr = fiberRelease(i), vs = 115, ts = tr - (-x0) / vs;
    const th = trayTilt(u);
    const len = 15 + 6 * hash(i * 3.1), seed = hash(i * 1.7);
    if (u < tr) {
      const lx = Math.min(0, x0 + vs * Math.max(0, u - ts));
      const cs = Math.cos(th), sn = Math.sin(th);
      return { x: PIV.x + lx * cs - yl * sn, y: PIV.y + lx * sn + yl * cs, ang: th + (hash(i * 9.1) - 0.5) * 0.5, len, a: 1, seed };
    }
    /* 飛出：拋物線落入燒杯 */
    const cs = Math.cos(th), sn = Math.sin(th);
    const sx = PIV.x - yl * sn, sy = PIV.y + yl * cs;
    const vx = 190 + 60 * hash(i * 4.3), g = 900;
    const surf = liqSurf(u);
    const tLand = (() => { /* y(t)=sy+40dt+0.5g dt² = surf+4 */
      const A = 0.5 * g, B = 40, C = sy - (surf + 4);
      return (-B + Math.sqrt(B * B - 4 * A * C)) / (2 * A);
    })();
    const dt = u - tr;
    if (dt < tLand) {
      return { x: sx + vx * dt, y: sy + 40 * dt + 0.5 * g * dt * dt, ang: th + dt * 6 * (hash(i) - 0.5), len, a: 1, seed };
    }
    /* 落入液體：與攪拌渦流位置融合，逐漸溶解 */
    const lx = sx + vx * tLand, ly = surf + 4;
    const bk = ease(seg(u, tr + tLand, tr + tLand + 0.9));
    const R = 14 + 38 * hash(i * 2.2), ph = hash(i * 6.6) * TAU;
    const stir = 2.2 * Math.max(0, u - 2.4) - 0.6 * Math.max(0, u - 4.2);
    const sxp = BK.x + R * Math.cos(ph + stir);
    /* 纖維只待在液體內：上限＝液面下 14px，下限＝杯底上 24px（纖維長約 20px，轉動也不會穿出杯底） */
    const yTop = surf + 14, yBot = Math.max(yTop, BK.bot - 24);
    const syp = lerp(yTop, yBot, 0.15 + 0.7 * hash(i * 8.8)) + 5 * Math.sin(ph + stir);
    const dis = seg(u, 3.0 + 0.1 * i, 4.6 + 0.08 * i);
    return { x: lerp(lx, sxp, bk), y: lerp(ly, syp, bk), ang: ph + stir * 0.8 + bk, len: len * (1 - 0.6 * dis), a: 1 - dis, seed };
  }

  function drawTray(c, u, t, a) {
    withA(c, a, () => {
      const th = trayTilt(u);
      /* 支架 */
      c.strokeStyle = '#7d8f96'; c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(PIV.x, PIV.y + 4); c.lineTo(PIV.x, 404); c.moveTo(PIV.x - 26, 404); c.lineTo(PIV.x + 18, 404); c.stroke();
      W5.ball(c, PIV.x, PIV.y, 5, '#c8d5d8');
      c.save(); c.translate(PIV.x, PIV.y); c.rotate(th);
      const g = c.createLinearGradient(0, -4, 0, 8);
      g.addColorStop(0, '#d8e2e4'); g.addColorStop(1, '#7d8f96');
      c.fillStyle = g; c.strokeStyle = O3.INK; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-118, -14); c.lineTo(-114, 6); c.lineTo(2, 6); c.lineTo(4, -2); c.lineTo(-4, -2); c.lineTo(-6, 0); c.lineTo(-108, 0); c.lineTo(-110, -14); c.closePath();
      c.fill(); c.stroke();
      c.restore();
    });
  }

  function micro1(cc, u, t) {
    const { x: cx, y: cy } = LP1;
    const k1 = ease(seg(u, 2.9, 4.6)), k2 = ease(seg(u, 5.6, 7.4)), link = seg(u, 7.3, 7.9);
    /* 溶劑小分子（溶解期間鑽進鏈間） */
    const sa = seg(u, 2.6, 3.2) * (1 - seg(u, 6.0, 7.0));
    if (sa > 0.02) {
      for (let i = 0; i < 16; i++) {
        const bx = cx + (hash(i * 3.7) - 0.5) * 150 + 10 * Math.sin(t * 2.3 + i), by = cy + (hash(i * 5.3) - 0.5) * 150 + 10 * Math.cos(t * 1.9 + i * 2);
        W5.ball(cc, bx, by, 4.5, '#ffd27a');
      }
      withA(cc, sa, () => {});
    }
    const rowsY = [-42, 0, 42];
    for (let j = 0; j < 6; j++) {
      const P0 = { x: cx + (hash(j * 2.3) - 0.5) * 46, y: cy + (hash(j * 4.1) - 0.5) * 46, a: (hash(j * 7.7) - 0.5) * 3 };
      const th1 = j / 6 * TAU + 0.4;
      const P1 = { x: cx + Math.cos(th1) * 44 + 6 * Math.sin(t * 1.3 + j), y: cy + Math.sin(th1) * 44 + 6 * Math.cos(t * 1.1 + j), a: P0.a + 1.2 * Math.sin(t * 0.9 + j) };
      const P2 = { x: cx + (j % 2 ? 37 : -37) + 1.5 * Math.sin(t * 1.2 + j), y: cy + rowsY[Math.floor(j / 2)] + 1.5 * Math.sin(t * 1.6 + j), a: 0 };
      const x = lerp(lerp(P0.x, P1.x, k1), P2.x, k2), y = lerp(lerp(P0.y, P1.y, k1), P2.y, k2);
      const an = lerp(lerp(P0.a, P1.a, k1), P2.a, k2);
      const ux = Math.cos(an), uy = Math.sin(an);
      const pts = [-24, 0, 24].map(d => ({ x: x + ux * d, y: y + uy * d }));
      for (let q = 1; q < 3; q++) O3.bond(cc, pts[q - 1].x, pts[q - 1].y, pts[q].x, pts[q].y, { col: COL.green, lw: 3.6 });
      pts.forEach(p => O3.hexGlucose(cc, p.x, p.y, 10, '#9ce89e'));
      /* 重新排列後相鄰兩段接成長鏈 */
      if (j % 2 === 0 && link > 0.02) {
        const ex = x + 24 + 10, nx = cx + 37 - 24 - 10;
        O3.bond(cc, ex, y, lerp(ex, nx, ease(link)), y, { col: COL.green, lw: 3.6 });
        if (link < 1) W5.glow(cc, lerp(ex, nx, ease(link)), y, 12, COL.yellow, 0.8);
      }
    }
    /* 排列整齊後：流動亮帶沿鏈方向掃過 */
    if (k2 > 0.95) {
      const sx = cx - 90 + ((t * 60) % 200);
      const g = cc.createLinearGradient(sx - 20, 0, sx + 20, 0);
      g.addColorStop(0, 'rgba(255,224,102,0)'); g.addColorStop(0.5, 'rgba(255,224,102,0.18)'); g.addColorStop(1, 'rgba(255,224,102,0)');
      cc.fillStyle = g; cc.fillRect(cx - 90, cy - 90, 180, 180);
    }
  }

  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 1, 0, 0.4), L('再生纖維（嫘縈、醋酸纖維）：把天然植物纖維溶解後再抽成絲！', 'Regenerated Fibers: Plant Cellulose Dissolved & Respun!'), COL.yellow);

    const aS = fin(s, 1, 0.3, 0.5);
    /* 料盤＋短纖維 */
    drawTray(c, u, t, aS);
    /* 燒杯（液體顏色：清澈淡黃 → 琥珀黏稠） */
    const vk = viscK(u);
    const liq = 'rgba(' + Math.round(lerp(255, 232, vk)) + ',' + Math.round(lerp(238, 172, vk)) + ',' + Math.round(lerp(170, 74, vk)) + ',' + lerp(0.3, 0.74, vk).toFixed(3) + ')';
    const stirOn = seg(u, 2.4, 2.7) * (1 - seg(u, 4.9, 5.3));
    withA(c, aS, () => {
      O3.beaker(c, BK.x, BK.bot, BK.w, BK.h, { level: liqLevel(u), liq, wob: lerp(2.6, 1.0, vk) + 2 * stirOn * (1 - vk), phase: t * lerp(4, 1.2, vk) });
      /* 黏稠液內的緩慢旋渦紋 */
      if (vk > 0.05) {
        const sy = liqSurf(u);
        c.save(); W5.rr(c, BK.x - BK.w / 2 + 3, sy + 4, BK.w - 6, BK.bot - sy - 8, 6); c.clip();
        c.strokeStyle = 'rgba(255,228,150,' + (0.45 * vk).toFixed(3) + ')'; c.lineWidth = 2;
        for (let k = 0; k < 4; k++) {
          const rr = 16 + k * 14, ph = t * (0.9 - k * 0.12) + k;
          c.beginPath(); c.ellipse(BK.x, sy + 50 + k * 4, rr * 1.4, rr * 0.35, 0, ph, ph + 2.2); c.stroke();
        }
        c.restore();
      }
    });
    /* 纖維 */
    for (let i = 0; i < NF; i++) {
      const f = fiberState(i, u, t);
      if (f.a > 0.02) shortFiber(c, f.x, f.y, f.ang, f.len, f.a * aS, f.seed, t);
      /* 落水漣漪 */
    }
    /* 攪拌玻棒 */
    if (stirOn > 0.02) {
      const sy = liqSurf(u), ph = 2.2 * (u - 2.4) - 0.6 * Math.max(0, u - 4.2);
      const bx = BK.x + 34 * Math.sin(ph), lift = 60 * (1 - stirOn);
      O3.glassRod(c, bx + 18 * Math.cos(ph) * 0.4, 200 - lift, bx, BK.bot - 16 - lift, { a: stirOn });
      void sy;
    }

    /* 幫浦管線：燒杯 → 幫浦 → 噴絲板 */
    const aP = fin(s, 1, 4.5, 0.5);
    const pipe = [{ x: 352, y: 388 }, { x: 352, y: 228 }, { x: 372, y: 210 }, { x: 430, y: 210 }, { x: 470, y: 196 }, { x: 510, y: 196 }];
    const pc = cumLen(pipe), pL = pc[pc.length - 1];
    const fillK = ease(seg(u, 4.8, 5.6));
    withA(c, aP, () => {
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      c.strokeStyle = 'rgba(11,26,21,0.8)'; c.lineWidth = 12; partialPath(c, pipe, pc, 0, pL); c.stroke();
      c.strokeStyle = 'rgba(205,238,250,0.55)'; c.lineWidth = 9; partialPath(c, pipe, pc, 0, pL); c.stroke();
      if (fillK > 0.01) { c.strokeStyle = '#e8ac4c'; c.lineWidth = 5.5; partialPath(c, pipe, pc, 0, pL * fillK); c.stroke(); }
      /* 管內流動亮點 */
      if (fillK > 0.99) {
        for (let k = 0; k < 6; k++) {
          const d = ((t * 50 + k * pL / 6) % pL);
          const p = pAt(pipe, pc, d);
          W5.glow(c, p.x, p.y, 6, '#fff2c4', 0.8);
        }
      }
      c.restore();
      /* 幫浦（葉輪旋轉） */
      const pa = 7 * Math.max(0, u - 4.8);
      c.fillStyle = '#526468'; c.strokeStyle = O3.INK; c.lineWidth = 2;
      c.beginPath(); c.arc(430, 210, 15, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = '#c8d5d8'; c.lineWidth = 2.6;
      for (let k = 0; k < 4; k++) { const an = pa + k * Math.PI / 2; c.beginPath(); c.moveTo(430, 210); c.lineTo(430 + Math.cos(an) * 11, 210 + Math.sin(an) * 11); c.stroke(); }
      /* 噴絲板頭 */
      const g = c.createLinearGradient(SP.x - 32, 0, SP.x + 32, 0);
      g.addColorStop(0, '#7d8f96'); g.addColorStop(0.4, '#e4ecee'); g.addColorStop(1, '#6c7d84');
      c.fillStyle = g; c.strokeStyle = O3.INK; c.lineWidth = 2;
      W5.rr(c, SP.x - 30, 184, 60, 44, 6); c.fill(); c.stroke();
      c.fillStyle = '#3c4a50'; W5.rr(c, SP.x - 26, 226, 52, 9, 3); c.fill(); c.stroke();
      HOLES.forEach(dx => { c.fillStyle = '#11181b'; c.beginPath(); c.arc(SP.x + dx, 233, 2.2, 0, TAU); c.fill(); });
      /* 凝固浴 */
      c.fillStyle = 'rgba(185,228,242,0.08)'; W5.rr(c, BATH.x0, BATH.top, BATH.x1 - BATH.x0, BATH.bot - BATH.top, 8); c.fill();
      c.save(); W5.rr(c, BATH.x0 + 3, BATH.top, BATH.x1 - BATH.x0 - 6, BATH.bot - BATH.top - 3, 6); c.clip();
      c.fillStyle = 'rgba(120,200,240,0.30)';
      c.beginPath(); c.moveTo(BATH.x0, BATH.surf);
      for (let x = BATH.x0; x <= BATH.x1; x += 8) c.lineTo(x, BATH.surf + 1.4 * Math.sin(x * 0.09 + t * 2.4));
      c.lineTo(BATH.x1, BATH.bot); c.lineTo(BATH.x0, BATH.bot); c.closePath(); c.fill();
      c.restore();
    });

    /* 細絲：孔 → 凝固浴 → 導輪 → 捲軸 */
    const leadK = ease(seg(u, 5.5, 7.2));
    const spoolAng = 5.5 * Math.max(0, u - 6.9);
    const yarnR = 10 + 13 * seg(u, 6.9, 11);
    if (leadK > 0.003) {
      HOLES.forEach((dx, k) => {
        const hx = SP.x + dx;
        const pts = [{ x: hx, y: 236 }, { x: hx, y: BATH.surf }, { x: hx + (GR.x - hx) * 0.55, y: 346 }, { x: GR.x - 6, y: GR.y + 9 },
          { x: GR.x + 9, y: GR.y + 2 }, { x: 614, y: 278 }, { x: SPOOL1.x - 10, y: SPOOL1.y - yarnR }];
        const cum = cumLen(pts), Lp = cum[cum.length - 1], d1 = Lp * leadK;
        const dS = cum[1];
        /* 黏液段（琥珀）→ 凝固後（白） */
        thread(c, pts, cum, 0, Math.min(d1, dS), '#efb65e', 2.2);
        if (d1 > dS) thread(c, pts, cum, dS, d1, '#f6f3ea', 2.2);
        /* 流動亮點 */
        if (d1 > 20) {
          for (let q = 0; q < 3; q++) {
            const d = ((t * 70 + q * Lp / 3 + k * 13) % Lp);
            if (d < d1) { const p = pAt(pts, cum, d); W5.glow(c, p.x, p.y, 5, '#ffffff', 0.9); }
          }
        }
        if (d1 < Lp) { const p = pAt(pts, cum, d1); W5.glow(c, p.x, p.y, 9, COL.yellow, 0.8); }
      });
      /* 進入凝固浴處的白色凝結霧 */
      const ck = seg(u, 5.8, 6.2);
      if (ck > 0.02) for (let k = 0; k < 5; k++) {
        const p = ((t * 0.8 + k / 5) % 1);
        W5.glow(c, SP.x - 18 + k * 9, BATH.surf + 4 + p * 26, 7, '#ffffff', 0.35 * ck * Math.sin(p * Math.PI));
      }
    }
    withA(c, aP, () => {
      W5.ball(c, GR.x, GR.y, 9, '#c8d5d8');
      c.strokeStyle = 'rgba(225,245,255,0.86)'; c.lineWidth = 2.8;
      c.beginPath(); c.moveTo(BATH.x0, BATH.top); c.lineTo(BATH.x0, BATH.bot - 7); c.arcTo(BATH.x0, BATH.bot, BATH.x0 + 8, BATH.bot, 7);
      c.lineTo(BATH.x1 - 8, BATH.bot); c.arcTo(BATH.x1, BATH.bot, BATH.x1, BATH.bot - 7, 7); c.lineTo(BATH.x1, BATH.top); c.stroke();
      T(c, 1, L('凝固液', 'Bath'), 516, 384, COL.teal, 22, 'center', false);
      spool(c, SPOOL1.x, SPOOL1.y, SPOOL1.r, spoolAng, leadK > 0.98 ? yarnR : 0, '#f6f3ea', 1);
    });

    /* 織成嫘縈布 */
    const ck = seg(u, 7.6, 9.2);
    if (ck > 0.01) {
      /* 捲軸 → 織布的送絲 */
      c.save(); c.strokeStyle = 'rgba(246,243,234,0.8)'; c.lineWidth = 1.6; c.setLineDash([5, 4]); c.lineDashOffset = -t * 30;
      c.beginPath(); c.moveTo(SPOOL1.x + 12, SPOOL1.y + 10); c.lineTo(CLOTH1.x, CLOTH1.y + Math.min(CLOTH1.h, ck * CLOTH1.h)); c.stroke(); c.restore();
      wovenCloth(c, CLOTH1.x, CLOTH1.y, CLOTH1.w, CLOTH1.h, RAYON, ck, t);
    }

    /* 放大鏡：瞄準 → 料盤 / 燒杯 / 凝固浴裡的細絲 */
    const fA = { x: 150, y: 200 }, fB = { x: BK.x, y: liqSurf(u) + 40 }, fC = { x: 560, y: 330 };
    const m1 = ease(seg(u, 1.6, 2.4)), m2 = ease(seg(u, 5.4, 6.4));
    const from = [lerp(lerp(fA.x, fB.x, m1), fC.x, m2), lerp(lerp(fA.y, fB.y, m1), fC.y, m2)];
    O3.loupe(c, LP1.x, LP1.y, LP1.r, fin(s, 1, 0.6, 0.6), cc => micro1(cc, u, t), { from, rim: COL.yellow, handleAng: 0.3 });
    /* 放大鏡下方的階段說明（交叉淡換） */
    const ph = [
      [1 - seg(u, 2.7, 3.0), L('纖維素短纖維', 'Short cellulose')],
      [seg(u, 2.9, 3.2) * (1 - seg(u, 5.5, 5.8)), L('溶解：鏈被拆散', 'Chains pulled apart')],
      [seg(u, 5.7, 6.0), L('重排：整齊長鏈', 'Realigned chains')]
    ];
    ph.forEach(([a, str]) => P(c, fin(s, 1, 0.9, 0.5) * a, str, LP1.x, 278, COL.yellow, 22, 'center', false, 260));

    /* 四階段標籤 */
    P(c, fin(s, 1, 0.5, 0.45), L('① 木漿・棉絨', '1 Pulp'), 105, 446, COL.green, 22, 'center', false, 186);
    P(c, fin(s, 1, 2.6, 0.45), L('② 溶解成黏稠液', '2 Dissolve'), 300, 446, COL.yellow, 22, 'center', false, 210);
    P(c, fin(s, 1, 5.6, 0.45), L('③ 噴絲・凝固成絲', '3 Spin & set'), 545, 446, COL.teal, 22, 'center', false, 236);
    P(c, fin(s, 1, 8.2, 0.45), L('④ 嫘縈布', '4 Rayon cloth'), 842, 446, COL.green, 22, 'center', false, 200);
    T(c, fin(s, 1, 8.8, 0.45), L('✔ 成分仍是纖維素', '✔ Still cellulose'), 842, 412, COL.yellow, 22, 'center', false, 220);

    O3.caption(c, fin(s, 1, 9.2, 0.5), L('必考：嫘縈是人造的再生纖維，但原料來自植物，燒起來一樣有燒紙味！', 'Exam key: rayon is man-made, but from plant cellulose — it burns like paper!'), COL.yellow);
  }

  /* ================================================================
     第 2 步：合成纖維——石油裂解 → 單體聚合 → 熔融擠出 → 三種產品
     ================================================================ */
  const BAR = { x: 78, y: 120, w: 56, h: 92 };
  const FL = { x: 178, bot: 244 };
  const MON = { x0: 250, y: 200, J: 304, dt: 0.3, e0: 1.4, travel: 0.32 };
  const VCH = 36 / MON.dt;                     /* 長鏈輸送速度 px/s */
  const EXT = { x0: 642, x1: 772, y: 196 };
  const NOZ = { x: 790, y: 224 };
  const SPOOL2 = { x: 880, y: 250, r: 27 };

  function monomer(c, x, y, joined, a, t, i) {
    withA(c, a, () => {
      const dx = 9;
      if (joined < 1) {
        /* 雙鍵（未聚合） */
        c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = 7;
        c.beginPath(); c.moveTo(x - dx, y); c.lineTo(x + dx, y); c.stroke();
        c.strokeStyle = '#d9e2dd'; c.lineWidth = 2.2;
        const sp = 3 * (1 - joined);
        c.beginPath(); c.moveTo(x - dx, y - sp); c.lineTo(x + dx, y - sp); c.moveTo(x - dx, y + sp); c.lineTo(x + dx, y + sp); c.stroke();
      } else {
        O3.bond(c, x - dx, y, x + dx, y, { col: '#d9e2dd', lw: 3 });
      }
      const accent = ['#4dd2ff', '#33cc99', '#f472b6'][i % 3];
      W5.ball(c, x - dx, y, 9, '#7d8f9c');
      W5.ball(c, x + dx, y, 9, '#7d8f9c');
      c.fillStyle = accent; c.beginPath(); c.arc(x + dx, y - 9, 3.6, 0, TAU); c.fill();
      c.fillStyle = '#f6f3ea'; c.beginPath(); c.arc(x - dx, y + 9, 3, 0, TAU); c.fill();
    });
  }

  function chainY(x, t, u) { return MON.y + 5 * Math.sin(x * 0.045 - t * 3) * seg(u, 1.8, 2.6); }

  function drawPolymerLine(c, u, t, a) {
    if (a <= 0.02) return;
    const nMax = Math.floor((u - MON.e0) / MON.dt) + 1;
    const pos = [];
    for (let i = 0; i < nMax; i++) {
      const e = MON.e0 + i * MON.dt, j = e + MON.travel;
      if (u < e) break;
      if (u < j) {
        const k = ease(seg(u, e, j));
        pos.push({ i, x: lerp(MON.x0, MON.J, k), y: MON.y - 26 * Math.sin(k * Math.PI) + 2 * Math.sin(t * 5 + i), joined: 0, j });
      } else {
        const x = MON.J + VCH * (u - j);
        if (x > EXT.x0 + 6) continue;
        pos.push({ i, x, y: chainY(x, t, u), joined: seg(u, j, j + 0.15), j });
      }
    }
    c.save();
    c.beginPath(); c.rect(0, 0, EXT.x0 + 4, 540); c.clip();
    /* 單體之間的聚合鍵 */
    const joined = pos.filter(p => p.joined > 0).sort((p, q) => p.x - q.x);
    withA(c, a, () => {
      for (let q = 1; q < joined.length; q++) {
        const A = joined[q - 1], B = joined[q];
        if (B.x - A.x < 40) O3.bond(c, A.x + 9, A.y, B.x - 9, B.y, { col: COL.teal, lw: 4 });
      }
    });
    pos.forEach(p => monomer(c, p.x, p.y, p.joined, a, t, p.i));
    /* 接合火花 */
    pos.forEach(p => {
      const sk = seg(u, p.j - 0.02, p.j + 0.35);
      if (p.joined > 0 && sk < 1) {
        const sx = MON.J + VCH * (u - p.j) - 18;
        withA(c, a * Math.sin(sk * Math.PI), () => {
          W5.glow(c, sx, MON.y, 26, COL.yellow, 0.9);
          c.strokeStyle = '#fff6c8'; c.lineWidth = 2; c.lineCap = 'round';
          for (let r = 0; r < 6; r++) {
            const an = r / 6 * TAU + p.i, r0 = 6 + 6 * sk, r1 = 12 + 12 * sk;
            c.beginPath(); c.moveTo(sx + Math.cos(an) * r0, MON.y + Math.sin(an) * r0); c.lineTo(sx + Math.cos(an) * r1, MON.y + Math.sin(an) * r1); c.stroke();
          }
        });
      }
    });
    c.restore();
  }

  function drawBarrelFlask(c, u, t, a) {
    withA(c, a, () => {
      /* 油桶 */
      const { x, y, w, h } = BAR;
      const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      g.addColorStop(0, '#2c4658'); g.addColorStop(0.4, '#5d8aa6'); g.addColorStop(1, '#25394a');
      c.fillStyle = g; c.strokeStyle = O3.INK; c.lineWidth = 2;
      W5.rr(c, x - w / 2, y, w, h, 7); c.fill(); c.stroke();
      c.fillStyle = '#7fa9c2'; c.beginPath(); c.ellipse(x, y + 2, w / 2, 6, 0, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = 2.4;
      [30, 62].forEach(dy => { c.beginPath(); c.moveTo(x - w / 2, y + dy); c.lineTo(x + w / 2, y + dy); c.stroke(); });
      T(c, 1, L('石油', 'Oil'), x, y + 46, COL.white, 22, 'center', false);
      /* 出油管 → 燒瓶上方 */
      c.strokeStyle = O3.INK; c.lineWidth = 9; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x + w / 2, y + 16); c.lineTo(FL.x, y + 16); c.lineTo(FL.x, y + 30); c.stroke();
      c.strokeStyle = '#7d8f96'; c.lineWidth = 5.5;
      c.beginPath(); c.moveTo(x + w / 2, y + 16); c.lineTo(FL.x, y + 16); c.lineTo(FL.x, y + 30); c.stroke();
    });
    /* 酒精燈加熱 */
    O3.lamp(c, FL.x, 296, { s: 0.55, on: u > 0.9, fk: ease(seg(u, 0.9, 1.3)), fh: 40, t, a });
    withA(c, a, () => {
      /* 燒瓶（裂解） */
      const fx = FL.x, fy = FL.bot;
      const flask = () => {
        c.beginPath();
        c.moveTo(fx - 7, fy - 92); c.lineTo(fx - 7, fy - 58);
        c.bezierCurveTo(fx - 40, fy - 50, fx - 40, fy, fx, fy);
        c.bezierCurveTo(fx + 40, fy, fx + 40, fy - 50, fx + 7, fy - 58);
        c.lineTo(fx + 7, fy - 92);
      };
      c.fillStyle = 'rgba(200,235,248,0.14)'; flask(); c.fill();
      c.save(); flask(); c.clip();
      const lv = fy - 26 + 1.5 * Math.sin(t * 4);
      const lg = c.createLinearGradient(0, lv, 0, fy);
      lg.addColorStop(0, 'rgba(70,64,58,0.92)'); lg.addColorStop(1, 'rgba(28,26,24,0.95)');
      c.fillStyle = lg; c.fillRect(fx - 44, lv, 88, 40);
      /* 沸騰氣泡 */
      const bk = seg(u, 1.2, 1.6);
      for (let k = 0; k < 6; k++) {
        const p = ((t * 0.9 + k / 6) % 1);
        c.strokeStyle = 'rgba(255,224,170,' + (0.8 * bk * Math.sin(p * Math.PI)).toFixed(3) + ')'; c.lineWidth = 1.4;
        c.beginPath(); c.arc(fx - 18 + k * 7, fy - 4 - p * 22, 2 + p * 1.5, 0, TAU); c.stroke();
      }
      c.restore();
      c.strokeStyle = 'rgba(225,246,255,0.88)'; c.lineWidth = 2.4; c.lineJoin = 'round'; flask(); c.stroke();
      /* 側管（單體由此冒出） */
      c.strokeStyle = 'rgba(225,246,255,0.88)'; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(fx + 7, fy - 82); c.lineTo(MON.x0 - 14, MON.y - 6); c.moveTo(fx + 7, fy - 72); c.lineTo(MON.x0 - 14, MON.y + 6); c.stroke();
      c.fillStyle = 'rgba(200,235,248,0.14)';
      c.beginPath(); c.moveTo(fx + 7, fy - 82); c.lineTo(MON.x0 - 14, MON.y - 6); c.lineTo(MON.x0 - 14, MON.y + 6); c.lineTo(fx + 7, fy - 72); c.closePath(); c.fill();
      /* 油滴落入燒瓶 */
      if (u > 0.6) {
        for (let k = 0; k < 2; k++) {
          const p = ((t * 1.3 + k * 0.5) % 1);
          const yy = BAR.y + 32 + p * 70;
          c.fillStyle = 'rgba(40,36,32,0.95)'; c.strokeStyle = 'rgba(160,200,220,0.6)'; c.lineWidth = 1;
          c.beginPath(); c.ellipse(FL.x, yy, 3.6, 5, 0, 0, TAU); c.fill(); c.stroke();
        }
      }
    });
  }

  function drawExtruder(c, u, t, a) {
    withA(c, a, () => {
      const heat = ease(seg(u, 3.6, 4.6));
      /* 筒身 */
      const g = c.createLinearGradient(0, EXT.y - 24, 0, EXT.y + 24);
      g.addColorStop(0, '#c8d5d8'); g.addColorStop(0.5, '#7d8f96'); g.addColorStop(1, '#4c5b60');
      c.fillStyle = g; c.strokeStyle = O3.INK; c.lineWidth = 2;
      W5.rr(c, EXT.x0, EXT.y - 24, EXT.x1 - EXT.x0, 48, 8); c.fill(); c.stroke();
      /* 觀察窗：螺桿旋轉＋熔融聚合物 */
      c.save(); W5.rr(c, EXT.x0 + 10, EXT.y - 13, EXT.x1 - EXT.x0 - 20, 26, 6); c.clip();
      c.fillStyle = '#1a252c'; c.fillRect(EXT.x0, EXT.y - 14, EXT.x1 - EXT.x0, 28);
      const mg = c.createLinearGradient(EXT.x0, 0, EXT.x1, 0);
      mg.addColorStop(0, 'rgba(77,210,255,0.35)'); mg.addColorStop(1, 'rgba(240,176,90,' + (0.4 + 0.5 * heat).toFixed(3) + ')');
      c.fillStyle = mg; c.fillRect(EXT.x0, EXT.y - 14, EXT.x1 - EXT.x0, 28);
      c.strokeStyle = 'rgba(220,230,232,0.8)'; c.lineWidth = 3;
      const ph = (t * 40) % 18;
      for (let x = EXT.x0 + ph - 18; x < EXT.x1; x += 18) { c.beginPath(); c.moveTo(x, EXT.y - 13); c.lineTo(x + 10, EXT.y + 13); c.stroke(); }
      c.restore();
      /* 加熱環 */
      for (let k = 0; k < 3; k++) {
        const hx = EXT.x0 + 30 + k * 36;
        const hc = mixHex('#8a3a24', '#ff6a2a', heat * (0.7 + 0.3 * Math.sin(t * 5 + k)));
        if (heat > 0.05) W5.glow(c, hx, EXT.y, 30, '#ff6a2a', 0.3 * heat);
        c.fillStyle = hc; c.strokeStyle = O3.INK; c.lineWidth = 1.6;
        W5.rr(c, hx - 5, EXT.y - 28, 10, 56, 3); c.fill(); c.stroke();
      }
      O3.thermoHeatWaves(c, EXT.x0 + 10, EXT.x1 - 10, EXT.y - 30, 34, t, heat * 0.8, { n: 5 });
      /* 噴嘴頭 */
      c.fillStyle = '#9aa7ad'; c.strokeStyle = O3.INK; c.lineWidth = 2;
      c.beginPath(); c.moveTo(EXT.x1, EXT.y - 20); c.lineTo(NOZ.x + 12, EXT.y - 12); c.lineTo(NOZ.x + 12, EXT.y + 10);
      c.lineTo(NOZ.x + 6, NOZ.y); c.lineTo(NOZ.x - 6, NOZ.y); c.lineTo(EXT.x1, EXT.y + 20); c.closePath(); c.fill(); c.stroke();
    });
  }

  /* 產品小動畫：絲襪（掛鉤＋向下力箭頭拉伸回彈） */
  function stockingIcon(c, x, y, t, u) {
    const ph = ((u * 0.55) % 1), st = Math.sin(ph * Math.PI) * Math.sin(ph * Math.PI);
    const sy = 0.8 * (1 + 0.3 * st);
    c.save();
    c.strokeStyle = '#c8d5d8'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 6, y - 50); c.lineTo(x - 6, y - 44); c.arc(x, y - 44, 6, Math.PI, 0, true); c.stroke();
    c.translate(x, y - 40); c.scale(0.85 * (1 - 0.12 * st), sy);
    const path = () => {
      c.beginPath();
      c.moveTo(-14, 0); c.lineTo(-11, 50); c.quadraticCurveTo(-12, 64, 2, 66); c.lineTo(20, 66);
      c.quadraticCurveTo(28, 64, 24, 56); c.lineTo(10, 52); c.lineTo(13, 0); c.closePath();
    };
    c.fillStyle = 'rgba(236,196,170,0.5)'; path(); c.fill();
    c.save(); path(); c.clip();
    c.strokeStyle = 'rgba(120,80,60,0.35)'; c.lineWidth = 1;
    for (let k = -30; k < 40; k += 5) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + 30, 70); c.moveTo(k + 30, 0); c.lineTo(k, 70); c.stroke(); }
    c.restore();
    c.strokeStyle = '#7a5038'; c.lineWidth = 1.8 / sy; path(); c.stroke();
    c.fillStyle = '#7a5038'; c.fillRect(-14, 0, 27, 4);
    c.restore();
    const toeY = y - 40 + 66 * sy;
    W5.arrow(c, x + 6, toeY + 2, x + 6, toeY + 8 + 14 * st, 'rgba(11,26,21,0.85)', 7, 12);
    W5.arrow(c, x + 6, toeY + 2, x + 6, toeY + 8 + 14 * st, COL.yellow, 4, 10);
  }
  /* 運動衣：濕痕縮小＋蒸氣上升（快乾） */
  function shirtIcon(c, x, y, t, u) {
    const path = () => {
      c.beginPath();
      c.moveTo(x - 14, y - 34); c.quadraticCurveTo(x, y - 26, x + 14, y - 34);
      c.lineTo(x + 38, y - 22); c.lineTo(x + 30, y - 6); c.lineTo(x + 22, y - 10); c.lineTo(x + 22, y + 34);
      c.lineTo(x - 22, y + 34); c.lineTo(x - 22, y - 10); c.lineTo(x - 30, y - 6); c.lineTo(x - 38, y - 22); c.closePath();
    };
    c.save();
    const g = c.createLinearGradient(0, y - 34, 0, y + 34);
    g.addColorStop(0, '#8cc4ee'); g.addColorStop(1, '#3f86c4');
    c.fillStyle = g; path(); c.fill();
    c.save(); path(); c.clip();
    const ph = ((u * 0.4) % 1), wet = 1 - ease(clamp01(ph / 0.8));
    c.fillStyle = 'rgba(20,60,110,' + (0.55 * wet).toFixed(3) + ')';
    c.beginPath(); c.ellipse(x - 4, y + 6, 18 * (0.3 + 0.7 * wet), 12 * (0.3 + 0.7 * wet), 0.3, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x - 22, y - 2, 44, 3);
    c.restore();
    c.strokeStyle = '#1f4f7a'; c.lineWidth = 1.8; path(); c.stroke();
    c.restore();
    /* 蒸氣 */
    c.save(); c.lineCap = 'round'; c.lineWidth = 2.4;
    for (let k = 0; k < 3; k++) {
      const p = ((t * 0.7 + k / 3) % 1);
      c.strokeStyle = 'rgba(230,245,255,' + (0.75 * Math.sin(p * Math.PI)).toFixed(3) + ')';
      const bx = x - 12 + k * 12, by = y - 30 - p * 30;
      c.beginPath();
      for (let q = 0; q <= 6; q++) { const yy = by + 10 - q * 3.4, xx = bx + 3 * Math.sin(yy * 0.3 + t * 4 + k); q ? c.lineTo(xx, yy) : c.moveTo(xx, yy); }
      c.stroke();
    }
    c.restore();
  }
  /* 毛線球：絨毛呼吸蓬鬆＋線頭擺動 */
  function yarnIcon(c, x, y, t) {
    const fl = 0.5 + 0.5 * Math.sin(t * 2.2);
    c.save();
    c.strokeStyle = 'rgba(255,190,220,0.75)'; c.lineWidth = 1.4; c.lineCap = 'round';
    for (let k = 0; k < 28; k++) {
      const an = k / 28 * TAU + 0.2 * Math.sin(t + k);
      const r0 = 28, r1 = 31 + (4 + 6 * hash(k * 2.7)) * (0.6 + 0.6 * fl);
      c.beginPath(); c.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); c.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); c.stroke();
    }
    const g = c.createRadialGradient(x - 9, y - 10, 2, x, y, 30);
    g.addColorStop(0, '#ffd2e6'); g.addColorStop(1, '#d9558f');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, 29, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(120,20,70,0.45)'; c.lineWidth = 2;
    const rot = t * 0.4;
    for (let k = 0; k < 5; k++) {
      c.beginPath(); c.ellipse(x, y, 27, 9 + k * 3, rot + k * 0.6, 0, TAU); c.stroke();
    }
    c.strokeStyle = '#e46aa2'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(x + 22, y + 18);
    c.bezierCurveTo(x + 36, y + 34, x + 44, y + 24 + 8 * Math.sin(t * 2), x + 50, y + 38 + 4 * Math.sin(t * 2.6)); c.stroke();
    c.restore();
  }

  function drawStep2(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 2, 0, 0.4), L('合成纖維（耐綸、聚酯、壓克力）：完全由石油化學小分子合成！', 'Synthetic Fibers: Built from Petrochemical Small Molecules!'), COL.teal);

    const aS = fin(s, 2, 0.3, 0.5);
    drawBarrelFlask(c, u, t, aS);
    /* 輸送導軌 */
    withA(c, fin(s, 2, 1.2, 0.5), () => {
      c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 2; c.setLineDash([8, 8]); c.lineDashOffset = -VCH * u % 16;
      c.beginPath(); c.moveTo(MON.J, MON.y + 22); c.lineTo(EXT.x0, MON.y + 22); c.stroke(); c.setLineDash([]);
    });
    drawPolymerLine(c, u, t, fin(s, 2, 1.3, 0.3));
    drawExtruder(c, u, t, fin(s, 2, 1.0, 0.5));

    /* 擠出細絲 → 捲軸 */
    const lead = 150 * ease(seg(u, 4.9, 5.8));
    const sAng = 5 * Math.max(0, u - 5.7), yR = 10 + 13 * seg(u, 5.7, 11);
    const fils = [-4, 0, 4].map(dx => [{ x: NOZ.x + dx, y: NOZ.y }, { x: NOZ.x + dx, y: 262 }, { x: NOZ.x + 14 + dx, y: 274 }, { x: SPOOL2.x, y: SPOOL2.y + yR }]);
    fils.forEach((pts, k) => {
      const cum = cumLen(pts), Lp = cum[cum.length - 1], d1 = Math.min(lead, Lp);
      if (d1 < 1) return;
      thread(c, pts, cum, 0, Math.min(d1, 22), '#f2b45a', 2);
      if (d1 > 22) thread(c, pts, cum, 22, d1, '#bfe6ff', 2);
      for (let q = 0; q < 2; q++) { const d = ((t * 60 + q * Lp / 2 + k * 9) % Lp); if (d < d1) { const p = pAt(pts, cum, d); W5.glow(c, p.x, p.y, 5, '#ffffff', 0.9); } }
    });
    spool(c, SPOOL2.x, SPOOL2.y, SPOOL2.r, sAng, lead > 140 ? yR : 0, '#bfe6ff', fin(s, 2, 1.0, 0.5));

    /* 三段標籤 */
    P(c, fin(s, 2, 0.6, 0.45), L('① 石油裂解', '1 Crack oil'), 128, 104, COL.coral, 22, 'center', false, 200);
    P(c, fin(s, 2, 1.8, 0.45), L('② 小分子單體聚合成長鏈', '2 Monomers → long chain'), 470, 104, COL.yellow, 22, 'center', false, 340);
    P(c, fin(s, 2, 4.0, 0.45), L('③ 熔融擠出成絲', '3 Melt-spin'), 790, 104, COL.teal, 22, 'center', false, 220);
    T(c, fin(s, 2, 2.0, 0.45), L('單體', 'Monomer'), MON.x0 + 10, 248, COL.white, 22, 'center', false);
    T(c, fin(s, 2, 3.4, 0.45), L('聚合物長鏈 →', 'Polymer chain →'), 500, 248, COL.teal, 22, 'center', false);

    /* 三張產品卡 */
    const cards = [
      { col: COL.yellow, h: L('耐綸（尼龍）', 'Nylon'), l1: L('強韌耐磨', 'Tough'), l2: L('絲襪・釣魚線', 'Stockings'), icon: (x, y) => stockingIcon(c, x, y, t, u) },
      { col: COL.teal, h: L('聚酯（達克綸）', 'Polyester'), l1: L('快乾不縮水', 'Quick-dry'), l2: L('運動衣・襯衫', 'Sportswear'), icon: (x, y) => shirtIcon(c, x, y, t, u) },
      { col: COL.pink, h: L('壓克力（奧綸）', 'Acrylic'), l1: L('蓬鬆似羊毛', 'Wool-like'), l2: L('人造羊毛', 'Fake wool'), icon: (x, y) => yarnIcon(c, x, y, t) }
    ];
    cards.forEach((cd, i) => {
      const x0 = 30 + i * 310, y0 = 304;
      const k = fin(s, 2, 5.8 + i * 0.8, 0.55);
      if (k <= 0.02) return;
      const sc = lerp(0.85, 1, back(k));
      c.save(); c.translate(x0 + 140, y0 + 80); c.scale(sc, sc); c.translate(-(x0 + 140), -(y0 + 80));
      withA(c, clamp01(k * 1.5), () => {
        const fl = seg(u, 5.8 + i * 0.8, 6.0 + i * 0.8) * (1 - seg(u, 6.1 + i * 0.8, 7.0 + i * 0.8));
        if (fl > 0.02) W5.glow(c, x0 + 140, y0 + 80, 170, cd.col, 0.3 * fl);
        O3.panel(c, x0, y0, 280, 160, { col: cd.col });
        P(c, 1, cd.h, x0 + 140, y0 + 26, cd.col, 22, 'center', false, 260);
        cd.icon(x0 + 66, y0 + 104);
        T(c, 1, cd.l1, x0 + 128, y0 + 86, COL.white, 22, 'left', false);
        T(c, 1, cd.l2, x0 + 128, y0 + 126, COL.dim, 22, 'left', false);
      });
      c.restore();
    });

    O3.caption(c, fin(s, 2, 8.6, 0.5), L('合成纖維便宜、強韌不易破、不變形、不縮水，但最大弱點是「吸水性差」！', 'Synthetics: cheap, tough, no shrinking — but poor water absorbency!'), COL.yellow);
  }

  /* ================================================================
     第 3 步：實測對決——滴水（棉吸水擴散 vs 合成纖維水珠滾落）＋ 拉伸回彈、洗後尺寸、混紡
     ================================================================ */
  const CT = { x: 48, y: 300, w: 164, h: 64 };          /* 棉布 */
  const SY = { cx: 376, cy: 332, w: 168, h: 64, rot: 0.12 };  /* 合成纖維布（微傾） */
  const DRP = [1.1, 4.9, 8.5];                          /* 擠壓開始時刻 */
  const DX = { cot: 130, syn: 358 };

  function dropFall(g0) { return { f0: g0 + 0.55, f1: g0 + 0.95 }; }

  function dropShape(c, x, y, r, stretch) {
    c.save(); c.translate(x, y); c.scale(1 / Math.sqrt(stretch), stretch);
    c.beginPath(); c.moveTo(0, -r * 1.5); c.bezierCurveTo(r * 0.5, -r * 0.8, r, -r * 0.2, r, r * 0.15);
    c.arc(0, r * 0.15, r, 0, Math.PI); c.bezierCurveTo(-r, -r * 0.2, -r * 0.5, -r * 0.8, 0, -r * 1.5);
    const g = c.createRadialGradient(-r * 0.3, -r * 0.1, 1, 0, 0, r * 1.4);
    g.addColorStop(0, '#d8f6ff'); g.addColorStop(0.5, '#6fd0f5'); g.addColorStop(1, '#2a8fc0');
    c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(20,70,100,0.9)'; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(-r * 0.35, -r * 0.1, r * 0.2, r * 0.32, -0.3, 0, TAU); c.fill();
    c.restore();
  }
  /* 球狀水珠（接觸角大：圓滾滾） */
  function bead(c, x, y, r, sq) {
    c.save();
    c.fillStyle = 'rgba(11,26,21,0.35)'; c.beginPath(); c.ellipse(x + 2, y + 1, r * 1.05, r * 0.25, 0, 0, TAU); c.fill();
    c.translate(x, y - r * (1 - sq * 0.2)); c.scale(1 + sq * 0.2, 1 - sq * 0.2);
    const g = c.createRadialGradient(-r * 0.35, -r * 0.4, 1, 0, 0, r * 1.1);
    g.addColorStop(0, '#e6fbff'); g.addColorStop(0.55, '#74d4f7'); g.addColorStop(1, '#2a8fc0');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(20,70,100,0.9)'; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.ellipse(-r * 0.38, -r * 0.42, r * 0.24, r * 0.15, -0.6, 0, TAU); c.fill();
    c.restore();
  }

  function wetR3(u) {
    let R = 0;
    DRP.forEach((g0, n) => { const f1 = dropFall(g0).f1; R += (n === 0 ? 48 : 18) * Math.sqrt(seg(u, f1 + 0.3, f1 + 3.8)); });
    return R;
  }

  function cottonCloth3(c, u, t) {
    const { x, y, w, h } = CT;
    c.save();
    c.fillStyle = 'rgba(11,26,21,0.55)'; W5.rr(c, x + 5, y + 7, w, h, 8); c.fill();
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#fbf9f2'); g.addColorStop(1, '#dcd6c6');
    c.fillStyle = g; W5.rr(c, x, y, w, h, 8); c.fill();
    c.save(); W5.rr(c, x, y, w, h, 8); c.clip();
    c.strokeStyle = 'rgba(120,110,90,0.25)'; c.lineWidth = 1.1;
    for (let xx = x + 5; xx < x + w; xx += 7) { c.beginPath(); c.moveTo(xx, y); c.lineTo(xx, y + h); c.stroke(); }
    for (let yy = y + 5; yy < y + h; yy += 7) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); }
    const R = wetR3(u);
    if (R > 1) {
      const wp = () => {
        c.beginPath();
        for (let i = 0; i <= 48; i++) {
          const an = i / 48 * TAU, rr = R * (1 + 0.08 * Math.sin(5 * an + 1.3) + 0.05 * Math.sin(9 * an + t * 0.5));
          const px = DX.cot + Math.cos(an) * rr * 1.5, py = y + h / 2 + Math.sin(an) * rr * 0.55;
          i ? c.lineTo(px, py) : c.moveTo(px, py);
        }
        c.closePath();
      };
      c.fillStyle = 'rgba(58,112,150,' + (0.42 + 0.04 * Math.sin(t * 2.2)).toFixed(3) + ')'; wp(); c.fill();
      c.strokeStyle = 'rgba(40,86,120,0.75)'; c.lineWidth = 2.4; wp(); c.stroke();
      /* 毛細擴散箭頭 */
      const ak = seg(u, 2.4, 2.8) * (1 - seg(u, 10.2, 10.9));
      if (ak > 0.02) for (let k = 0; k < 8; k++) {
        const an = k / 8 * TAU + 0.2, p = ((t * 0.9 + k * 0.37) % 1);
        const r0 = R * (0.8 + 0.2 * p);
        const x0 = DX.cot + Math.cos(an) * r0 * 1.5, y0 = y + h / 2 + Math.sin(an) * r0 * 0.55;
        withA(c, ak * Math.sin(p * Math.PI), () => W5.arrow(c, x0, y0, x0 + Math.cos(an) * 14, y0 + Math.sin(an) * 6, '#4dd2ff', 2.4, 7));
      }
    }
    c.restore();
    c.lineWidth = 2; c.strokeStyle = 'rgba(11,26,21,0.55)'; W5.rr(c, x, y, w, h, 8); c.stroke();
    c.restore();
  }

  function synCloth3(c) {
    c.save(); c.translate(SY.cx, SY.cy); c.rotate(SY.rot);
    c.fillStyle = 'rgba(11,26,21,0.55)'; W5.rr(c, -SY.w / 2 + 5, -SY.h / 2 + 7, SY.w, SY.h, 8); c.fill();
    const g = c.createLinearGradient(0, -SY.h / 2, 0, SY.h / 2);
    g.addColorStop(0, '#a9d4f2'); g.addColorStop(1, '#4f8fc4');
    c.fillStyle = g; W5.rr(c, -SY.w / 2, -SY.h / 2, SY.w, SY.h, 8); c.fill();
    c.save(); W5.rr(c, -SY.w / 2, -SY.h / 2, SY.w, SY.h, 8); c.clip();
    c.strokeStyle = 'rgba(11,26,21,0.18)'; c.lineWidth = 1.1;
    for (let xx = -SY.w / 2 + 5; xx < SY.w / 2; xx += 7) { c.beginPath(); c.moveTo(xx, -SY.h / 2); c.lineTo(xx, SY.h / 2); c.stroke(); }
    for (let yy = -SY.h / 2 + 5; yy < SY.h / 2; yy += 7) { c.beginPath(); c.moveTo(-SY.w / 2, yy); c.lineTo(SY.w / 2, yy); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(-SY.w / 2, -SY.h / 2 + 4, SY.w, 4);
    c.restore();
    c.lineWidth = 2; c.strokeStyle = 'rgba(11,26,21,0.55)'; W5.rr(c, -SY.w / 2, -SY.h / 2, SY.w, SY.h, 8); c.stroke();
    c.restore();
    /* 墊塊（顯示布面微傾） */
    c.fillStyle = '#7d8f96'; c.strokeStyle = O3.INK; c.lineWidth = 1.6;
    W5.rr(c, SY.cx - SY.w / 2 + 4, SY.cy + 18, 22, 22, 3); c.fill(); c.stroke();
  }

  /* 合成纖維布面上的點（局部 s 沿布面方向、上表面） */
  function synSurf(sPos) {
    const cs = Math.cos(SY.rot), sn = Math.sin(SY.rot), ly = -SY.h / 2;
    return { x: SY.cx + sPos * cs - ly * sn, y: SY.cy + sPos * sn + ly * cs };
  }

  function drawDroppers3(c, u, t) {
    const da = seg(u, 0.4, 0.8);
    const dy = lerp(-80, 0, ease(seg(u, 0.4, 0.95)));
    const tipY = 256 + dy;
    let sq = 0, fill = 0.66;
    DRP.forEach(g0 => { const f = dropFall(g0); sq = Math.max(sq, seg(u, g0, g0 + 0.4) * (1 - seg(u, f.f0, f.f0 + 0.3))); fill -= 0.12 * seg(u, g0, f.f0); });
    [DX.cot, DX.syn].forEach(x => O3.naturalDropper(c, x, tipY, { a: da, sq, fill, liq: 'rgba(90,190,245,0.75)' }));
    return tipY;
  }

  function drawWater3(c, u, t, tipY) {
    DRP.forEach((g0, n) => {
      const { f0, f1 } = dropFall(g0);
      /* 生成中＆下落 */
      [DX.cot, DX.syn].forEach((x, side) => {
        const r = 8 * ease(seg(u, g0, f0));
        const land = side === 0 ? CT.y + CT.h / 2 - 6 : synSurf(x - SY.cx).y - 2;
        if (u < f0 && r > 0.5) dropShape(c, x, tipY + r * 1.3, r, 1 + 0.15 * seg(u, f0 - 0.2, f0));
        else if (u >= f0 && u < f1) { const p = seg(u, f0, f1); dropShape(c, x, lerp(tipY + 12, land - 8, p * p), 8, 1.25); }
      });
      if (u < f1) return;
      /* 棉：水珠瞬間塌平滲入 */
      const sk = seg(u, f1, f1 + 0.7);
      if (sk < 1) {
        const rx = 10 + 16 * ease(sk), ry = 8 * (1 - ease(sk)) + 0.5;
        const cy = CT.y + CT.h / 2;
        withA(c, 1 - 0.85 * sk, () => {
          c.beginPath(); c.ellipse(DX.cot, cy, rx, ry, 0, Math.PI, TAU); c.closePath();
          c.fillStyle = '#6fd0f5'; c.fill(); c.strokeStyle = 'rgba(20,70,100,0.85)'; c.lineWidth = 1.3; c.stroke();
        });
        const rp = seg(u, f1, f1 + 0.6);
        c.save(); c.strokeStyle = 'rgba(160,225,255,' + (0.8 * (1 - rp)).toFixed(3) + ')'; c.lineWidth = 2;
        c.beginPath(); c.ellipse(DX.cot, cy, 12 + 34 * rp, (12 + 34 * rp) * 0.4, 0, 0, TAU); c.stroke(); c.restore();
      }
      /* 合成纖維：球狀水珠停留 → 沿斜面滾落 → 掉下布緣 */
      const s0 = DX.syn - SY.cx, sit = 0.9, edge = SY.w / 2 - 4;
      const rT = u - f1 - sit;
      let sPos = s0;
      const acc = 70;
      if (rT > 0) sPos = s0 + 0.5 * acc * rT * rT;
      const r = 11;
      if (sPos < edge) {
        const p = synSurf(sPos);
        const squash = Math.max(0, 0.6 * Math.exp(-(u - f1) * 5) * Math.cos((u - f1) * 26));
        bead(c, p.x, p.y, r, squash);
      } else {
        const tE = Math.sqrt(2 * (edge - s0) / acc), vE = acc * tE;
        const dt = rT - tE;
        const p = synSurf(edge);
        const fx = p.x + vE * Math.cos(SY.rot) * dt, fy = p.y - r + vE * Math.sin(SY.rot) * dt + 0.5 * 900 * dt * dt;
        const fa = 1 - seg(fy, p.y + 10, p.y + 60);
        if (fa > 0.02) withA(c, fa, () => dropShape(c, fx, fy, 7, 1.1));
      }
    });
  }

  /* 右側：拉伸回彈 */
  function stretchK(u) {
    if (u < 1.2) return 0;
    const tau = (u - 1.2) % 3.0;
    if (tau < 0.9) return ease(tau / 0.9);
    if (tau < 1.3) return 1;
    const d = tau - 1.3;
    return Math.exp(-4.5 * d) * Math.cos(9 * d);
  }

  function blendWeave(c, x, y, w, h, u, t, k) {
    if (k <= 0.02) return;
    const n = 9, cw = w / n, rows = 4, rh = h / rows;
    c.save();
    c.fillStyle = 'rgba(11,26,21,0.55)'; W5.rr(c, x - 4, y - 4, w + 8, h + 8, 8); c.fill();
    /* 經紗（直）：棉、聚酯交替 */
    for (let i = 0; i < n; i++) {
      const col = i % 2 ? POLY : COTTON;
      c.fillStyle = mixHex(col, '#0b1a15', 0.12); c.fillRect(x + i * cw + 2, y, cw - 4, h);
    }
    /* 緯紗（橫）：逐條穿入，一上一下 */
    for (let j = 0; j < rows; j++) {
      const rk = clamp01(k * rows - j); if (rk <= 0) continue;
      const col = j % 2 ? COTTON : POLY, yy = y + j * rh + 3;
      const xe = x + w * ease(rk);
      for (let i = 0; i < n; i++) {
        const over = (i + j) % 2 === 0;
        const x0 = x + i * cw, x1 = Math.min(xe, x0 + cw);
        if (x1 <= x0) break;
        if (over) {
          const g = c.createLinearGradient(0, yy, 0, yy + rh - 6);
          g.addColorStop(0, mixHex(col, '#ffffff', 0.35)); g.addColorStop(1, mixHex(col, '#0b1a15', 0.2));
          c.fillStyle = g; W5.rr(c, x0, yy, x1 - x0, rh - 6, 4); c.fill();
        } else {
          c.fillStyle = W5.rgba(col, 0.45); c.fillRect(x0, yy + 3, x1 - x0, rh - 12);
          const vcol = i % 2 ? POLY : COTTON;
          const g = c.createLinearGradient(x0, 0, x0 + cw, 0);
          g.addColorStop(0, mixHex(vcol, '#0b1a15', 0.2)); g.addColorStop(0.5, mixHex(vcol, '#ffffff', 0.35)); g.addColorStop(1, mixHex(vcol, '#0b1a15', 0.2));
          c.fillStyle = g; W5.rr(c, x0 + 2, yy - 3, cw - 4, rh, 3); c.fill();
        }
      }
      if (rk < 1) { W5.glow(c, xe, yy + rh / 2 - 3, 12, COL.yellow, 0.8); c.fillStyle = '#c89d66'; W5.rr(c, xe - 2, yy, 16, rh - 6, 3); c.fill(); }
    }
    if (k >= 1) {
      const sx = x + ((t * 50) % (w + 60)) - 30;
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
      const gl = c.createLinearGradient(sx - 24, 0, sx + 24, 0);
      gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(0.5, 'rgba(255,255,255,0.28)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = gl; c.fillRect(x, y, w, h); c.restore();
    }
    c.restore();
  }

  function drawStep3(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 3, 0, 0.4), L('實測對決：合成纖維「不易吸水、悶汗」，卻「強韌抗皺不縮水」！', 'Lab Test: Synthetics Repel Water, Yet Stay Strong & Shrink-Free!'), COL.yellow);

    /* ── 左：吸水性 ── */
    const aL = fin(s, 3, 0.2, 0.5);
    O3.panel(c, 30, 96, 446, 376, { a: aL, col: COL.teal });
    P(c, aL, L('💧 同時滴一滴水', '💧 Drop test'), 244, 124, COL.teal, 22, 'center', false, 200);
    withA(c, aL, () => { cottonCloth3(c, u, t); synCloth3(c); });
    const tipY = drawDroppers3(c, u, t);
    drawWater3(c, u, t, tipY);
    P(c, fin(s, 3, 2.4, 0.45), L('棉：吸水擴散 ✔', 'Cotton: soaks ✔'), 138, 410, COL.green, 22, 'center', false, 214);
    P(c, fin(s, 3, 3.2, 0.45), L('合成：水珠滾落 ✕', 'Poly: rolls off ✕'), 360, 410, COL.coral, 22, 'center', false, 220);
    T(c, fin(s, 3, 4.2, 0.45), L('合成纖維吸水性差，易悶汗', 'Synthetics absorb poorly — sweaty'), 253, 452, COL.yellow, 22, 'center', false, 420);

    /* ── 右：強韌・不縮水・混紡 ── */
    const aR = fin(s, 3, 0.6, 0.5);
    O3.panel(c, 490, 96, 440, 376, { a: aR, col: COL.green });
    P(c, aR, L('💪 強韌・不縮水', '💪 Tough & no shrink'), 710, 124, COL.green, 22, 'center', false, 380);
    withA(c, aR, () => {
      /* A 拉伸回彈 */
      const sk = stretchK(u), w = 150 + 36 * sk, cx = 640, cy = 182;
      const pullA = clamp01(sk * 3) * (u > 1.2 ? 1 : 0);
      c.save(); c.translate(cx, cy);
      const g = c.createLinearGradient(0, -20, 0, 20);
      g.addColorStop(0, '#a9d4f2'); g.addColorStop(1, '#4f8fc4');
      const hh = 20 * (1 - 0.08 * Math.max(0, sk));
      c.fillStyle = g; W5.rr(c, -w / 2, -hh, w, hh * 2, 5); c.fill();
      c.strokeStyle = 'rgba(11,26,21,0.2)'; c.lineWidth = 1.1;
      for (let k = 0; k <= 20; k++) { const xx = -w / 2 + 4 + k * (w - 8) / 20; c.beginPath(); c.moveTo(xx, -hh); c.lineTo(xx, hh); c.stroke(); }
      for (let k = 1; k < 6; k++) { const yy = -hh + k * (hh * 2) / 6; c.beginPath(); c.moveTo(-w / 2, yy); c.lineTo(w / 2, yy); c.stroke(); }
      c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = 1.8; W5.rr(c, -w / 2, -hh, w, hh * 2, 5); c.stroke();
      c.restore();
      O3.pullClamp(c, cx - w / 2, cy, -1, COL.yellow, { h: 44, arrowLen: lerp(4, 22, pullA), a: 1 });
      O3.pullClamp(c, cx + w / 2, cy, +1, COL.yellow, { h: 44, arrowLen: lerp(4, 22, pullA), a: 1 });
      /* 原長度參考虛線 */
      c.save(); c.setLineDash([4, 4]); c.strokeStyle = 'rgba(255,224,102,0.6)'; c.lineWidth = 1.6;
      [cx - 75, cx + 75].forEach(xx => { c.beginPath(); c.moveTo(xx, cy - 30); c.lineTo(xx, cy + 30); c.stroke(); });
      c.restore();
    });
    T(c, fin(s, 3, 1.4, 0.45), L('拉開再放手', 'Pull, let go'), 852, 166, COL.white, 22, 'center', false, 150);
    T(c, fin(s, 3, 2.4, 0.45), L('✔ 回原狀', '✔ Snaps back'), 852, 200, COL.green, 22, 'center', false, 150);

    /* B 洗後尺寸對照 */
    const aB = fin(s, 3, 4.0, 0.5);
    const wash = seg(u, 4.4, 4.7) * (1 - seg(u, 6.0, 6.4));
    const shr = ease(seg(u, 6.0, 7.0));
    T(c, aB, L('洗後尺寸對照', 'After washing'), 710, 240, COL.yellow, 22, 'center', false, 300);
    withA(c, aB, () => {
      [[600, COTTON, true], [810, POLY, false]].forEach(([fx, col, shrink]) => {
        const fw = 120, fh = 54, fy = 290;
        const sc = shrink ? 1 - 0.16 * shr : 1;
        O3.swatchRef(c, fx, fy, fw * sc, fh * sc, col, { rot: shrink ? 0.03 * shr : 0, ref: [fw, fh] });
        if (shrink && shr > 0.05) {
          c.save(); c.strokeStyle = 'rgba(120,100,70,' + (0.5 * shr).toFixed(3) + ')'; c.lineWidth = 1.4;
          for (let k = 0; k < 4; k++) { const xx = fx - 36 + k * 24; c.beginPath(); c.moveTo(xx, fy - 18); c.quadraticCurveTo(xx + 6, fy, xx - 2, fy + 18); c.stroke(); }
          c.restore();
        }
        c.save(); c.setLineDash([6, 5]); c.lineDashOffset = -t * 12; c.strokeStyle = 'rgba(255,224,102,0.85)'; c.lineWidth = 2;
        W5.rr(c, fx - fw / 2 - 4, fy - fh / 2 - 4, fw + 8, fh + 8, 7); c.stroke(); c.restore();
        /* 洗滌泡泡 */
        if (wash > 0.02) for (let k = 0; k < 7; k++) {
          const p = ((t * 0.8 + k / 7) % 1);
          c.strokeStyle = 'rgba(190,235,255,' + (0.85 * wash * Math.sin(p * Math.PI)).toFixed(3) + ')'; c.lineWidth = 1.6;
          c.beginPath(); c.arc(fx - 50 + k * 16 + 4 * Math.sin(t * 3 + k), fy + 22 - p * 50, 3 + 2 * hash(k), 0, TAU); c.stroke();
        }
        if (!shrink) O3.okBadge(c, fx + 56, fy - 26, 13, true, seg(u, 7.0, 7.4));
      });
      /* 縮水的空隙箭頭 */
      if (shr > 0.3) {
        const ak = 0.6 + 0.4 * Math.sin(t * 4);
        withA(c, seg(u, 6.6, 7.0) * ak, () => {
          W5.arrow(c, 540, 290, 552, 290, COL.coral, 2.6, 8);
          W5.arrow(c, 660, 290, 648, 290, COL.coral, 2.6, 8);
        });
      }
    });
    P(c, fin(s, 3, 6.8, 0.45), L('棉：縮水', 'Cotton: shrinks'), 600, 344, COL.coral, 22, 'center', false, 200);
    P(c, fin(s, 3, 7.2, 0.45), L('合成：不縮水', 'Synthetic: same'), 810, 344, COL.green, 22, 'center', false, 220);

    /* C 混紡剖面 */
    const kW = seg(u, 7.6, 9.2);
    blendWeave(c, 516, 384, 162, 64, u, t, kW);
    P(c, fin(s, 3, 7.8, 0.45), L('棉＋聚酯 混紡', 'Cotton+poly blend'), 816, 396, COL.yellow, 22, 'center', false, 230);
    T(c, fin(s, 3, 8.4, 0.45), L('吸汗又挺拔', 'Comfy & crisp'), 816, 436, COL.white, 22, 'center', false, 220);

    O3.caption(c, fin(s, 3, 9.2, 0.5), L('衣服標籤常見「65% 聚酯纖維＋35% 棉」：兼顧棉的吸汗與合成纖維的耐穿！', 'Labels like "65% polyester + 35% cotton" combine comfort and durability!'), COL.green);
  }

  /* ================================================================
     第 4 步：四大衣料纖維——依序掃過點亮，卡內迷你燃燒
     ================================================================ */
  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 4, 0, 0.4), L('四大衣料纖維關鍵性質一張圖收束！', 'Four Textile Fiber Families at a Glance!'), COL.yellow);
    const cards = [
      { kind: 'cotton', col: COL.green,  h: L('植物纖維', 'Plant'),       r1: L('棉、麻', 'Cotton, linen'),       r2: L('成分：纖維素', 'Cellulose'),       r3: L('易吸水・透氣', 'Absorbent'),      r4: L('燃燒：燒紙味', 'Paper smell') },
      { kind: 'wool',   col: COL.coral,  h: L('動物纖維', 'Animal'),      r1: L('蠶絲、羊毛', 'Silk, wool'),       r2: L('成分：蛋白質', 'Protein'),         r3: L('保暖・不耐鹼！', 'Warm, no alkali'), r4: L('燃燒：燒羽毛味', 'Feather smell') },
      { kind: 'rayon',  col: COL.yellow, h: L('再生纖維', 'Regenerated'), r1: L('嫘縈、醋酸纖維', 'Rayon, acetate'), r2: L('植物纖維再製', 'Remade cellulose'), r3: L('易吸水・易染色', 'Absorbs, dyes'),  r4: L('燃燒：燒紙味', 'Paper smell') },
      { kind: 'poly',   col: COL.teal,   h: L('合成纖維', 'Synthetic'),   r1: L('耐綸、聚酯', 'Nylon, polyester'), r2: L('石化原料合成', 'Petrochemical'),    r3: L('強韌・吸水性差', 'Tough, dry'),     r4: L('熔化捲縮硬黑球', 'Melts to bead') }
    ];
    const CW = 220, Y0 = 92, CH = 346, F = i => 0.8 + 2.2 * i;
    cards.forEach((cd, i) => {
      const x0 = 22 + i * (CW + 14);
      const a = fin(s, 4, 0.2 + i * 0.12, 0.45);
      const lit = ease(seg(u, F(i), F(i) + 0.5));
      const focus = seg(u, F(i), F(i) + 0.3) * (1 - seg(u, F(i) + 2.0, F(i) + 2.4));
      if (a <= 0.02) return;
      withA(c, a, () => {
        const dim = lerp(0.45, 1, lit);
        c.save(); c.globalAlpha *= dim;
        if (focus > 0.02) W5.glow(c, x0 + CW / 2, Y0 + CH / 2, 230, cd.col, 0.22 * focus);
        O3.panel(c, x0, Y0, CW, CH, { col: cd.col, lw: 2.2 + 1.6 * focus });
        /* 點亮時的掃光 */
        const sw = seg(u, F(i), F(i) + 0.8);
        if (sw > 0 && sw < 1) {
          c.save(); W5.rr(c, x0, Y0, CW, CH, 16); c.clip();
          const sy = Y0 - 60 + (CH + 120) * sw;
          const g = c.createLinearGradient(0, sy - 50, 0, sy + 50);
          g.addColorStop(0, W5.rgba(cd.col, 0)); g.addColorStop(0.5, W5.rgba(cd.col, 0.35)); g.addColorStop(1, W5.rgba(cd.col, 0));
          c.fillStyle = g; c.fillRect(x0, sy - 50, CW, 100); c.restore();
        }
        P(c, 1, cd.h, x0 + CW / 2, Y0 + 28, cd.col, 22, 'center', false, CW - 12);
        T(c, 1, cd.r1, x0 + CW / 2, Y0 + 68, COL.white, 22, 'center', false, CW - 16);
        /* 迷你燃燒盒 */
        const bx = x0 + 10, by = Y0 + 88, bw = CW - 20, bh = 90;
        c.save();
        c.fillStyle = 'rgba(8,20,16,0.85)'; W5.rr(c, bx, by, bw, bh, 12); c.fill();
        c.strokeStyle = W5.rgba(cd.col, 0.45); c.lineWidth = 1.6; c.stroke();
        W5.rr(c, bx, by, bw, bh, 12); c.clip();
        const lt = u < F(i) ? 0 : (u - F(i)) % 4.4;
        O3.manmadeMiniBurn(c, cd.kind, lt, t, bx - 2, by + 1, bw / 262, { idle: u < F(i) });
        c.restore();
        const rows = [[cd.r2, COL.yellow], [cd.r3, COL.white], [cd.r4, cd.col]];
        rows.forEach(([str, col], r) => {
          const ra = seg(u, F(i) + 0.3 + r * 0.35, F(i) + 0.7 + r * 0.35);
          const ry = Y0 + 214 + r * 44;
          if (r === 2) {
            const br = 0.08 + 0.1 * (0.5 + 0.5 * Math.sin(t * 2.4 + i)) * seg(u, F(i) + 1.2, F(i) + 1.8);
            c.fillStyle = W5.rgba(cd.col, (br * ra).toFixed(3));
            W5.rr(c, x0 + 10, ry - 19, CW - 20, 38, 10); c.fill();
          }
          T(c, Math.max(0.3, ra), str, x0 + CW / 2, ry, ra > 0.5 ? col : COL.dim, 22, 'center', false, CW - 16);
        });
        c.restore();
      });
    });
    O3.caption(c, fin(s, 4, 9.4, 0.5), L('下一頁我們就進鑑識實驗室，親眼看看這幾類布料燒起來有什麼差別！', 'Next: the forensics lab — see how each fiber burns!'), COL.teal);
  }

  W5.register('manmade', {
    canvas: 'cvs-manmade',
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
