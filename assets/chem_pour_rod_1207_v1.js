/* ==================================================================
   chem_pour_rod_1207_v1.js ｜ 沿玻璃棒倒液（共用畫法，window.ChemPour）
   依 AGENTS.md 3.2「化學實驗操作畫法」1～4 點；寫法參照 organics_4_common_1202_v1.js 的 pourAlongRod：
     1. 倒液容器在左上方、順時針傾斜（ang > 0），封閉底部在左上高處、開口尖脣在右下低處
     2. 尖脣固定貼在玻璃棒的接觸點 P 上，容器繞著 P 轉動
     3. 容器內液面永遠水平；用內腔多邊形「面積守恆二分法」依剩餘液量求傾角，剩越少、傾角越大
     4. 液流從 P 緊貼玻璃棒表面流到下方液面，不畫拋物線或懸空水柱
   用法：ChemPour.pourAlongRod(ctx, o)
     o.rod   { tx, ty, bx, by }  玻璃棒上端、下端（上端在接收容器口外）
     o.u     接觸點在玻璃棒上的位置（0＝上端）
     o.kind  'beaker'（燒杯，預設）或 'cylinder'（量筒）
     o.R, o.H  容器半寬、高（邏輯座標）
     o.f0, o.f1  倒之前、倒完的液量（佔內腔面積比例）
     o.pour  0～1 已倒出進度；o.app 0～1 從 o.from 移過來的進度（拿走時由 1 退回 0）
     o.from  { x, y }  直立時杯口中心的位置
     o.surfY 接收容器的液面 y（液流畫到這裡）
     o.col   液體顏色；o.t 時間（秒，液流小亮點用）
     o.rodA  玻璃棒透明度（預設 1）；o.minAng 最小傾角（太滿的量筒避免直立壓到杯口）
   回傳 { tipX }：液流到達液面時的 x
   ================================================================== */
(function (root) {
  'use strict';
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = p => p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const rot = (x, y, a) => { const cs = Math.cos(a), sn = Math.sin(a); return { x: x * cs - y * sn, y: x * sn + y * cs }; };
  function areaBelow(pts, Y) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], ia = a.y >= Y, ib = b.y >= Y;
      if (ia) out.push(a);
      if (ia !== ib) { const k = (Y - a.y) / (b.y - a.y); out.push({ x: a.x + (b.x - a.x) * k, y: Y }); }
    }
    let s = 0; for (let i = 0; i < out.length; i++) { const a = out[i], b = out[(i + 1) % out.length]; s += a.x * b.y - b.x * a.y; }
    return Math.abs(s) / 2;
  }
  function level(shape, a, area) {
    const pts = shape.map(p => rot(p[0], p[1], a));
    let lo = Infinity, hi = -Infinity; pts.forEach(q => { lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); });
    if (area <= 0.5) return hi;
    for (let it = 0; it < 26; it++) { const mid = (lo + hi) / 2; if (areaBelow(pts, mid) > area) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  function tiltFor(shape, lip, area) {
    const ok = th => level(shape, th, area) <= rot(lip[0], lip[1], th).y + 0.5;
    let lo = 0.12, hi = 2.6;
    if (ok(lo)) return lo; if (!ok(hi)) return hi;
    for (let it = 0; it < 22; it++) { const mid = (lo + hi) / 2; if (ok(mid)) hi = mid; else lo = mid; }
    return hi;
  }
  function vessel(o) {
    const R = o.R || 30, H = o.H || 70;
    if (o.kind === 'cylinder') {
      const ri = R - 2;
      return { R, H, shape: [[-ri, 2], [ri + 3, 0], [ri, 8], [ri, H - 6], [-ri, H - 6]], lipIn: [ri + 2, 0.5], lipOut: [R + 4, -1] };
    }
    const ri = R - 2.5, rb = ri * 0.92;
    return { R, H, shape: [[-ri, 2], [ri + 4, 0], [ri, 10], [rb, H - 5], [rb - 4, H - 2], [-(rb - 4), H - 2], [-rb, H - 5]], lipIn: [ri + 3, 0.5], lipOut: [R + 5, -1] };
  }
  function glassRod(c, r, a) {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= a; c.lineCap = 'round';
    c.strokeStyle = 'rgba(215,240,250,0.6)'; c.lineWidth = 7; c.beginPath(); c.moveTo(r.tx, r.ty); c.lineTo(r.bx, r.by); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2; c.beginPath(); c.moveTo(r.tx - 1.5, r.ty); c.lineTo(r.bx - 1.5, r.by); c.stroke();
    c.restore();
  }
  function pourAlongRod(c, o) {
    const r = o.rod, V = vessel(o), R = V.R, H = V.H;
    const P = { x: lerp(r.tx, r.bx, o.u), y: lerp(r.ty, r.by, o.u) };
    const full = areaBelow(V.shape.map(q => ({ x: q[0], y: q[1] })), -1e9);
    const pour = clamp(o.pour || 0, 0, 1), app = clamp(o.app == null ? 1 : o.app, 0, 1);
    const area = lerp(o.f0, o.f1, pour) * full, minA = o.minAng || 0;
    const start = Math.max(minA, tiltFor(V.shape, V.lipIn, o.f0 * full) + 0.015);
    const tgt = pour > 0 ? Math.max(start, tiltFor(V.shape, V.lipIn, area) + 0.02) : start;
    const e = ease(app), ang = tgt * e;
    const lip = rot(V.lipOut[0], V.lipOut[1], tgt);
    const ax = lerp(o.from.x, P.x - lip.x, e), ay = lerp(o.from.y, P.y - lip.y, e) - Math.sin(e * Math.PI) * 16;
    const sY = o.surfY == null ? r.by : o.surfY;
    const uE = clamp((sY - r.ty) / (r.by - r.ty), 0, 1), E = { x: lerp(r.tx, r.bx, uE), y: lerp(r.ty, r.by, uE) };
    /* 1. 玻璃棒 */
    glassRod(c, r, o.rodA == null ? 1 : o.rodA);
    /* 2. 液流緊貼玻璃棒表面 */
    if (app > 0.98 && pour > 0.005 && pour < 0.995) {
      c.save(); c.lineCap = 'round';
      c.strokeStyle = o.col; c.lineWidth = 4.5; c.beginPath(); c.moveTo(P.x + 2.5, P.y); c.lineTo(E.x + 2.5, E.y); c.stroke();
      c.fillStyle = 'rgba(245,250,255,0.85)';
      for (let i = 0; i < 5; i++) { const k = ((o.t || 0) * 1.6 + i / 5) % 1; c.beginPath(); c.arc(lerp(P.x, E.x, k) + 2.5, lerp(P.y, E.y, k), 2, 0, Math.PI * 2); c.fill(); }
      c.restore();
    }
    /* 3. 傾斜的容器：內部液面水平；拿來、拿走時淡入淡出 */
    c.save(); c.globalAlpha *= clamp(app * 2.5, 0, 1); c.translate(ax, ay);
    const lv = level(V.shape, ang, area);
    c.save(); c.beginPath();
    V.shape.forEach((q, i) => { const w = rot(q[0], q[1], ang); if (i) c.lineTo(w.x, w.y); else c.moveTo(w.x, w.y); });
    c.closePath(); c.clip(); c.fillStyle = o.col; c.fillRect(-400, lv, 800, 800);
    c.fillStyle = 'rgba(235,248,255,0.55)'; c.fillRect(-400, lv, 800, 1.5); c.restore();
    c.rotate(ang);
    c.strokeStyle = 'rgba(225,245,255,0.85)'; c.lineWidth = 2.2; c.lineJoin = 'round';
    c.fillStyle = 'rgba(200,235,250,0.10)';
    if (o.kind === 'cylinder') {
      c.fillRect(-R, 0, 2 * R, H - 4);
      c.beginPath(); c.moveTo(-R, 0); c.lineTo(-R, H - 4); c.lineTo(R, H - 4); c.lineTo(R, 6); c.lineTo(R + 4, -1); c.stroke();
      c.fillStyle = 'rgba(220,240,255,0.5)'; c.fillRect(-R - 12, H - 4, 2 * R + 24, 6);
      c.strokeStyle = 'rgba(230,245,255,0.5)'; c.lineWidth = 1.2;
      for (let i = 1; i <= 5; i++) { const y = H - 4 - (H - 30) * i / 5; c.beginPath(); c.moveTo(R - 16, y); c.lineTo(R - 2, y); c.stroke(); }
    } else {
      c.fillRect(-R, 0, 2 * R, H);
      c.beginPath(); c.moveTo(-R, 0); c.lineTo(-R * 0.92, H - 6); c.quadraticCurveTo(-R * 0.92, H, -R * 0.92 + 6, H);
      c.lineTo(R * 0.92 - 6, H); c.quadraticCurveTo(R * 0.92, H, R * 0.92, H - 6); c.lineTo(R, 6); c.lineTo(R + 5, -1); c.stroke();
    }
    c.restore();
    return { tipX: E.x };
  }
  root.ChemPour = { pourAlongRod, glassRod };
})(window);
