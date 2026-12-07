/* ==================================================================
   chem_glass25d_1207_v1.js ｜ 2.5D 玻璃器材（共用畫法，window.ChemGlass）
   朝 organics_1～4 的器材畫風：圓柱形明暗（兩側深、偏左一條亮光）、管口／杯口畫成橢圓（後半圈先畫、前半圈最後畫）、
   液面是橢圓（直立時）、液體也有圓柱明暗，玻璃前壁最後畫，所以看得出「立體的透明玻璃」。
   座標一律是畫布自己的座標（960×540 之類），不量 DOM。

   ChemGlass.tube(c, o)      試管。管口中心 (o.x, o.y)；o.len 管長(150)、o.r 外半徑(16)、o.ang 傾角（0＝直立管底朝下，>0 順時針）
                             o.fill 液量 0～1（佔管內體積比例）、o.col 液體顏色（'r,g,b' 字串或 css 色）、o.a 透明度、o.t 秒
                             o.bubbles 氣泡 0～1、o.inner(c, g) 管內自訂繪製（在液體之後、前壁之前；g 見回傳）
                             o.stopper 'plug'｜'hole'（橡皮塞，hole＝單孔，導管自己畫）、o.lip 是否畫外翻管口（預設 true）
                             回傳 g = { P(d, off) 管軸距管口 d、垂直偏移 off 的畫布點, ri 內半徑, bottom, mouth, surfY }
   ChemGlass.beaker(c, o)    燒杯。o.x 中心、o.y 杯底最前緣 y（放在桌面上就給桌面 y）、o.w 寬(120)、o.h 高(130)、o.level 0～1、o.col、o.ticks、o.spout(預設 true)
                             o.inner(c, g) 杯內自訂（液體後、前壁前）；回傳 { x0, x1, top, bot, surfY, ry }
   ChemGlass.jar(c, o)       廣口瓶／集氣瓶（厚壁、磨砂瓶口）。o.x 中心、o.y 瓶底最前緣（桌面 y）、o.w(130)、o.h(170)、o.level 0～1（瓶底的水）、o.col
                             o.gas 瓶內氣體色（'r,g,b'）、o.gasA 濃度 0～1、o.lid 玻璃片 0＝蓋好、1＝完全推開（往右滑）
                             o.inner(c, g) 瓶內自訂；回傳 { x0, x1, top, bot, surfY, ry }
   ChemGlass.lamp(c, o)      酒精燈。o.x 中心、o.y 桌面 y、o.s 縮放、o.lit 0～1 火焰、o.cap 0～1 燈帽（1＝蓋著）、o.t 秒
                             回傳 { flameX, flameY（外焰頂附近的加熱點）, wickY }
   ChemGlass.flame(c, x, y, h, t, o)  酒精燈火焰（焰心藍、內焰、外焰），(x,y)＝燈芯頂；o.a、o.w 寬倍率
   ChemGlass.stand(c, o)     鐵架＋夾子。o.x 立桿 x、o.y 桌面 y、o.h 立桿高、o.clampY、o.clampX（夾子伸到哪）
   ChemGlass.shadow(c, x, y, w, a)    桌面上的柔和橢圓陰影
   ChemGlass.bench(c, y, W, H)        實驗桌面（木紋＋前緣），y＝桌面
   ================================================================== */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rgb = (col, al) => {
    if (!col) col = '170,215,245';
    if (/^\d/.test(col)) return 'rgba(' + col + ',' + al + ')';
    return col;
  };
  const GLASS_EDGE = 'rgba(214,240,250,0.92)';

  /* 圓柱明暗：左右兩側較深、偏左一條亮 */
  function cylGrad(c, x0, x1, base, al) {
    const g = c.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, rgb(base, al * 1.25));
    g.addColorStop(0.22, rgb(base, al * 0.55));
    g.addColorStop(0.32, 'rgba(255,255,255,' + (al * 0.9) + ')');
    g.addColorStop(0.42, rgb(base, al * 0.5));
    g.addColorStop(0.8, rgb(base, al * 0.8));
    g.addColorStop(1, rgb(base, al * 1.35));
    return g;
  }
  function liqGrad(c, x0, x1, col, al) {
    const g = c.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, rgb(col, Math.min(1, al * 1.15)));
    g.addColorStop(0.3, rgb(col, al * 0.78));
    g.addColorStop(0.55, rgb(col, al * 0.85));
    g.addColorStop(1, rgb(col, Math.min(1, al * 1.25)));
    return g;
  }
  function ell(c, x, y, rx, ry, a0, a1) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, a0 == null ? 0 : a0, a1 == null ? TAU : a1); }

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

  /* ─────────────── 桌面與陰影 ─────────────── */
  function shadow(c, x, y, w, a) {
    c.save();
    const g = c.createRadialGradient(x, y, 0, x, y, w / 2);
    g.addColorStop(0, 'rgba(6,16,12,' + (0.42 * (a == null ? 1 : a)) + ')');
    g.addColorStop(1, 'rgba(6,16,12,0)');
    c.fillStyle = g; c.translate(x, y); c.scale(1, 0.22); c.translate(-x, -y);
    ell(c, x, y, w / 2, w / 2); c.fill();
    c.restore();
  }
  function bench(c, y, W, H) {
    W = W || 960; H = H || 540;
    c.save();
    const g = c.createLinearGradient(0, y, 0, H);
    g.addColorStop(0, '#6b4a2e'); g.addColorStop(0.08, '#5a3d25'); g.addColorStop(1, '#2f2014');
    c.fillStyle = g; c.fillRect(0, y, W, H - y);
    c.fillStyle = 'rgba(255,226,180,0.22)'; c.fillRect(0, y, W, 2);
    c.strokeStyle = 'rgba(30,18,10,0.35)'; c.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const yy = y + 10 + i * ((H - y - 14) / 5);
      c.beginPath(); c.moveTo(0, yy);
      for (let x = 0; x <= W; x += 60) c.lineTo(x, yy + Math.sin(x * 0.013 + i * 1.7) * 2.2);
      c.stroke();
    }
    c.restore();
  }

  /* ─────────────── 試管 ─────────────── */
  function tube(c, o) {
    o = o || {};
    const X = o.x, Y = o.y, L0 = o.len || 150, R = o.r || 16, ri = R - 2.4, ang = o.ang || 0;
    const cs = Math.cos(ang), sn = Math.sin(ang);
    /* 區域座標：u＝垂直管軸（右正）、d＝沿管軸往管底 */
    const P = (d, off) => ({ x: X + (off || 0) * cs - d * sn, y: Y + (off || 0) * sn + d * cs });
    const g = { P, ri, R, len: L0, mouth: { x: X, y: Y }, bottom: P(L0, 0), surfY: P(L0, 0).y };
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return g;
    const ry = R * 0.32 * Math.abs(cs);       // 管口橢圓（越傾斜越扁）
    c.save(); c.globalAlpha *= a; c.lineJoin = 'round'; c.lineCap = 'round';

    /* 內腔多邊形（世界座標）：給水平液面用 */
    const shape = [[-ri, 3], [ri, 3], [ri, L0 - R]];
    for (let k = 1; k <= 9; k++) { const th = (k / 10) * Math.PI; shape.push([Math.cos(th) * ri, L0 - R + Math.sin(th) * ri]); }
    shape.push([-ri, L0 - R]);
    const wPts = shape.map(p => P(p[1], p[0]));
    const full = 2 * ri * (L0 - R) + Math.PI * ri * ri / 2;
    const fill = clamp(o.fill || 0, 0, 1);

    const body = () => { c.beginPath(); c.moveTo(-R, 0); c.lineTo(-R, L0 - R); c.arc(0, L0 - R, R, Math.PI, 0, true); c.lineTo(R, 0); c.closePath(); };
    const inner = () => { c.beginPath(); c.moveTo(-ri, 2); c.lineTo(-ri, L0 - R); c.arc(0, L0 - R, ri, Math.PI, 0, true); c.lineTo(ri, 2); c.closePath(); };

    /* 1. 後壁玻璃（圓柱明暗）＋管口後半圈 */
    c.save(); c.translate(X, Y); c.rotate(ang);
    c.fillStyle = cylGrad(c, -R, R, '170,215,235', 0.16); body(); c.fill();
    c.strokeStyle = 'rgba(200,235,248,0.55)'; c.lineWidth = 1.6; ell(c, 0, 0, R, ry, Math.PI, TAU); c.stroke();
    c.restore();

    /* 2. 液體（水平液面，面積守恆） */
    if (fill > 0.005) {
      const target = fill * full;
      let lo = Math.min(...wPts.map(p => p.y)), hi = Math.max(...wPts.map(p => p.y));
      for (let it = 0; it < 26; it++) { const mid = (lo + hi) / 2; if (areaBelow(wPts, mid) > target) lo = mid; else hi = mid; }
      const sY = (lo + hi) / 2; g.surfY = sY;
      c.save();
      c.beginPath(); wPts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.clip();
      const minX = Math.min(...wPts.map(p => p.x)), maxX = Math.max(...wPts.map(p => p.x));
      c.fillStyle = Math.abs(ang) < 0.03 ? liqGrad(c, X - ri, X + ri, o.col, o.colA || 0.78) : rgb(o.col, o.colA || 0.78);
      c.fillRect(minX - 4, sY, maxX - minX + 8, L0 * 2 + 40);
      /* 管底深一點 */
      const bt = P(L0 - R * 0.6, 0);
      const bg = c.createRadialGradient(bt.x, bt.y, 1, bt.x, bt.y, R * 1.4);
      bg.addColorStop(0, 'rgba(10,30,30,0)'); bg.addColorStop(1, 'rgba(10,30,30,0.18)');
      c.fillStyle = bg; c.fillRect(minX - 4, sY, maxX - minX + 8, L0 * 2 + 40);
      c.restore();
      /* 液面：直立時畫橢圓（立體感），傾斜時畫一條亮線 */
      if (Math.abs(ang) < 0.03) {
        const sry = Math.max(1.5, ri * 0.3);
        c.fillStyle = rgb(o.col, 0.55); ell(c, X, sY, ri, sry); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.28)'; ell(c, X - ri * 0.15, sY - sry * 0.15, ri * 0.7, sry * 0.6); c.fill();
        c.strokeStyle = 'rgba(240,252,255,0.75)'; c.lineWidth = 1.3; ell(c, X, sY, ri, sry, 0, Math.PI); c.stroke();
      } else {
        c.save(); c.beginPath(); wPts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.clip();
        c.fillStyle = 'rgba(240,252,255,0.7)'; c.fillRect(X - L0 - 30, sY - 0.8, (L0 + 30) * 2, 2);
        c.restore();
      }
    }
    /* 3. 氣泡 */
    if (o.bubbles && fill > 0.05) {
      const t = o.t || 0, n = Math.round(4 + 6 * o.bubbles);
      c.save(); c.beginPath(); wPts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.clip();
      c.strokeStyle = 'rgba(245,252,255,0.85)'; c.lineWidth = 1.2;
      for (let i = 0; i < n; i++) {
        const q = (t * (0.6 + (i % 3) * 0.2) + i * 0.37) % 1;
        const off = (((i * 73) % 17) / 17 - 0.5) * ri * 1.3;
        const p0 = P(L0 - R * 0.8, off), py = p0.y - q * (p0.y - g.surfY);
        if (py > g.surfY + 2) { c.beginPath(); c.arc(p0.x, py, 1.6 + (i % 3) * 0.7, 0, TAU); c.stroke(); }
      }
      c.restore();
    }
    /* 4. 自訂內容 */
    if (o.inner) {
      c.save(); c.translate(X, Y); c.rotate(ang); inner(); c.rotate(-ang); c.translate(-X, -Y); c.clip();
      o.inner(c, g); c.restore();
    }
    /* 5. 前壁：輪廓、亮光條、管口前半圈與外翻唇 */
    c.save(); c.translate(X, Y); c.rotate(ang);
    c.strokeStyle = GLASS_EDGE; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(-R, 0); c.lineTo(-R, L0 - R); c.arc(0, L0 - R, R, Math.PI, 0, true); c.lineTo(R, 0); c.stroke();
    const hl = c.createLinearGradient(0, 8, 0, L0 - R);
    hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(0.2, 'rgba(255,255,255,0.55)'); hl.addColorStop(0.85, 'rgba(255,255,255,0.35)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = hl; c.fillRect(-R * 0.58, 8, R * 0.2, L0 - R - 4);
    c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(R * 0.45, 14, R * 0.12, L0 - R - 20);
    /* 管底的反光 */
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 1.6;
    c.beginPath(); c.arc(0, L0 - R, R - 4, Math.PI * 0.62, Math.PI * 0.86); c.stroke();
    if (o.lip !== false) {
      c.strokeStyle = GLASS_EDGE; c.lineWidth = 3;
      ell(c, 0, 0, R + 2.2, ry + 1.2, 0, Math.PI); c.stroke();
      c.strokeStyle = 'rgba(214,240,250,0.6)'; c.lineWidth = 1.4;
      ell(c, 0, 0, R + 2.2, ry + 1.2, Math.PI, TAU); c.stroke();
    }
    if (o.stopper) {
      const sh = 20, tw = R + 1, bw = R - 3;
      const sg = c.createLinearGradient(-tw, 0, tw, 0);
      sg.addColorStop(0, '#5a2f22'); sg.addColorStop(0.35, '#9a5a40'); sg.addColorStop(1, '#4a261b');
      c.fillStyle = sg;
      c.beginPath(); c.moveTo(-tw, -sh * 0.55); c.lineTo(tw, -sh * 0.55); c.lineTo(bw, sh * 0.45); c.lineTo(-bw, sh * 0.45); c.closePath(); c.fill();
      c.fillStyle = '#b06a4c'; ell(c, 0, -sh * 0.55, tw, ry * 0.9 + 1); c.fill();
      if (o.stopper === 'hole') { c.fillStyle = '#2a1712'; ell(c, 0, -sh * 0.55, 3.2, 1.6); c.fill(); }
    }
    c.restore();
    c.restore();
    return g;
  }

  /* ─────────────── 直立的圓柱容器（燒杯、廣口瓶共用） ─────────────── */
  function vessel(c, o, kind) {
    const w = o.w || (kind === 'jar' ? 130 : 120), h = o.h || (kind === 'jar' ? 170 : 130), ry = w * 0.13;
    const x = o.x, bot = o.y - ry;            /* o.y＝杯底最前緣（貼桌面），底面橢圓中心在它上方 ry */
    const x0 = x - w / 2, x1 = x + w / 2, top = bot - h, wall = kind === 'jar' ? 5 : 2.6;
    const lv = clamp(o.level == null ? 0 : o.level, 0, 1);
    const surfY = bot - 4 - (h - 14) * lv;
    const g = { x0, x1, top, bot, surfY, ry, w, h };
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return g;
    c.save(); c.globalAlpha *= a; c.lineJoin = 'round'; c.lineCap = 'round';
    shadow(c, x, o.y - ry * 0.4, w * 1.3, 0.9);
    const side = () => { c.beginPath(); c.moveTo(x0, top); c.lineTo(x0, bot); c.ellipse(x, bot, w / 2, ry, 0, Math.PI, 0, true); c.lineTo(x1, top); c.ellipse(x, top, w / 2, ry, 0, 0, Math.PI, true); c.closePath(); };
    /* 1. 後壁 */
    c.fillStyle = cylGrad(c, x0, x1, kind === 'jar' ? '160,210,225' : '170,215,235', kind === 'jar' ? 0.2 : 0.15); side(); c.fill();
    c.strokeStyle = 'rgba(200,235,248,0.5)'; c.lineWidth = 1.6; ell(c, x, top, w / 2, ry, Math.PI, TAU); c.stroke();
    /* 瓶底（厚玻璃） */
    c.fillStyle = 'rgba(190,230,245,0.18)'; ell(c, x, bot - 3, w / 2 - wall, ry * 0.9); c.fill();
    /* 2. 瓶內氣體 */
    if (o.gas && (o.gasA || 0) > 0.01) {
      c.save(); side(); c.clip();
      const gg = c.createLinearGradient(0, top, 0, bot);
      gg.addColorStop(0, rgb(o.gas, 0.1 * o.gasA)); gg.addColorStop(1, rgb(o.gas, 0.55 * o.gasA));
      c.fillStyle = gg; c.fillRect(x0, top - ry, w, h + ry * 2);
      c.restore();
    }
    /* 3. 液體 */
    if (lv > 0.003) {
      c.save(); side(); c.clip();
      c.fillStyle = liqGrad(c, x0, x1, o.col, o.colA || 0.62);
      c.beginPath(); c.moveTo(x0, surfY); c.lineTo(x0, bot); c.ellipse(x, bot, w / 2, ry, 0, Math.PI, 0, true); c.lineTo(x1, surfY); c.closePath(); c.fill();
      c.restore();
      const rx = w / 2 - wall * 0.6;
      c.fillStyle = rgb(o.col, 0.45); ell(c, x, surfY, rx, ry * 0.92); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.16)'; ell(c, x - rx * 0.18, surfY - ry * 0.1, rx * 0.62, ry * 0.5); c.fill();
      c.strokeStyle = 'rgba(235,250,255,0.7)'; c.lineWidth = 1.3; ell(c, x, surfY, rx, ry * 0.92, 0, Math.PI); c.stroke();
    }
    /* 4. 自訂 */
    if (o.inner) { c.save(); side(); c.clip(); o.inner(c, g); c.restore(); }
    /* 5. 前壁 */
    c.strokeStyle = GLASS_EDGE; c.lineWidth = kind === 'jar' ? 3 : 2.3;
    c.beginPath(); c.moveTo(x0, top); c.lineTo(x0, bot); c.ellipse(x, bot, w / 2, ry, 0, Math.PI, 0, true); c.lineTo(x1, top); c.stroke();
    if (kind === 'jar') {
      /* 厚壁內線 */
      c.strokeStyle = 'rgba(214,240,250,0.35)'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(x0 + wall, top + ry + 6); c.lineTo(x0 + wall, bot - 4); c.moveTo(x1 - wall, top + ry + 6); c.lineTo(x1 - wall, bot - 4); c.stroke();
    }
    const hl = c.createLinearGradient(0, top, 0, bot);
    hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(0.15, 'rgba(255,255,255,0.42)'); hl.addColorStop(0.9, 'rgba(255,255,255,0.28)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = hl; c.fillRect(x0 + w * 0.12, top + ry + 4, Math.max(3, w * 0.045), h - ry - 10);
    c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(x1 - w * 0.16, top + ry + 10, Math.max(2, w * 0.025), h - ry - 24);
    /* 刻度（燒杯） */
    if (kind === 'beaker' && o.ticks !== false && h >= 80) {
      c.strokeStyle = 'rgba(235,248,255,0.55)'; c.lineWidth = 1.4;
      for (let i = 1; i <= 4; i++) { const ty = bot - h * 0.18 * i; c.beginPath(); c.ellipse(x, ty, w / 2, ry, 0, Math.PI * 0.6, Math.PI * 0.75); c.stroke(); }
    }
    /* 杯口前半圈＋厚唇（燒杯有尖嘴） */
    c.strokeStyle = GLASS_EDGE; c.lineWidth = kind === 'jar' ? 4 : 2.8;
    ell(c, x, top, w / 2, ry, 0, Math.PI); c.stroke();
    if (kind === 'jar') { c.strokeStyle = 'rgba(225,240,245,0.45)'; c.lineWidth = 6; ell(c, x, top, w / 2 - 1, ry, 0, Math.PI); c.stroke(); }
    if (kind === 'beaker' && o.spout !== false) {
      c.strokeStyle = GLASS_EDGE; c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(x0 + 2, top + 2); c.quadraticCurveTo(x0 - 6, top - 2, x0 - 9, top - 6); c.stroke();
    }
    /* 玻璃片蓋子（集氣瓶） */
    if (o.lid != null) {
      const off = clamp(o.lid, 0, 1) * (w * 0.9), pw = w + 18;
      c.save(); c.translate(off, 0);
      c.fillStyle = 'rgba(205,238,250,0.32)'; c.strokeStyle = 'rgba(225,245,252,0.9)'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(x - pw / 2, top - 3); c.lineTo(x + pw / 2, top - 3); c.lineTo(x + pw / 2 - 8, top + ry * 0.9 - 3); c.lineTo(x - pw / 2 - 8, top + ry * 0.9 - 3); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(x - pw / 2 + 10, top - 2, pw * 0.35, 1.5);
      c.fillStyle = 'rgba(205,238,250,0.5)'; c.fillRect(x - pw / 2 - 8, top + ry * 0.9 - 3, pw, 3);
      c.restore();
    }
    c.restore();
    return g;
  }
  const beaker = (c, o) => vessel(c, o, 'beaker');
  const jar = (c, o) => vessel(c, o, 'jar');

  /* ─────────────── 火焰與酒精燈 ─────────────── */
  function flame(c, x, y, h, t, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02 || h <= 1) return;
    const wk = o.w || 1, fl = 1 + 0.06 * Math.sin(t * 17) + 0.04 * Math.sin(t * 29 + 1);
    const H = h * fl, W = h * 0.3 * wk, sway = Math.sin(t * 7) * h * 0.04;
    c.save(); c.globalAlpha *= a;
    const glow = c.createRadialGradient(x, y - H * 0.45, 2, x, y - H * 0.45, H * 1.1);
    glow.addColorStop(0, 'rgba(255,190,90,0.35)'); glow.addColorStop(1, 'rgba(255,150,60,0)');
    c.fillStyle = glow; c.beginPath(); c.arc(x, y - H * 0.45, H * 1.1, 0, TAU); c.fill();
    const tongue = (hh, ww, col0, col1) => {
      const gg = c.createLinearGradient(0, y, 0, y - hh);
      gg.addColorStop(0, col0); gg.addColorStop(1, col1);
      c.fillStyle = gg; c.beginPath(); c.moveTo(x - ww, y);
      c.bezierCurveTo(x - ww * 1.1, y - hh * 0.45, x - ww * 0.3 + sway, y - hh * 0.8, x + sway, y - hh);
      c.bezierCurveTo(x + ww * 0.3 + sway, y - hh * 0.8, x + ww * 1.1, y - hh * 0.45, x + ww, y);
      c.closePath(); c.fill();
    };
    tongue(H, W, 'rgba(255,150,60,0.75)', 'rgba(255,200,90,0)');
    tongue(H * 0.72, W * 0.68, 'rgba(255,215,120,0.9)', 'rgba(255,240,180,0.15)');
    tongue(H * 0.34, W * 0.42, 'rgba(90,150,255,0.85)', 'rgba(140,190,255,0.25)');
    c.restore();
  }
  function lamp(c, o) {
    o = o || {}; const s = o.s || 1, x = o.x, y = o.y, t = o.t || 0;
    const a = o.a == null ? 1 : o.a;
    const wickY = y - 92 * s;
    const res = { flameX: x, flameY: wickY - 46 * s, wickY };
    if (a <= 0.02) return res;
    c.save(); c.globalAlpha *= a; c.lineJoin = 'round';
    shadow(c, x, y + 2, 120 * s, 0.9);
    c.translate(x, y); c.scale(s, s);
    /* 燈身（扁圓玻璃瓶） */
    const body = () => { c.beginPath(); c.moveTo(-18, -66); c.bezierCurveTo(-56, -58, -60, -10, -46, 0); c.lineTo(46, 0); c.bezierCurveTo(60, -10, 56, -58, 18, -66); c.closePath(); };
    c.fillStyle = cylGrad(c, -58, 58, '170,215,235', 0.2); body(); c.fill();
    /* 酒精 */
    c.save(); body(); c.clip();
    const lg = c.createLinearGradient(-58, 0, 58, 0);
    lg.addColorStop(0, 'rgba(120,180,230,0.55)'); lg.addColorStop(0.35, 'rgba(170,215,250,0.35)'); lg.addColorStop(1, 'rgba(100,160,215,0.6)');
    c.fillStyle = lg; c.fillRect(-60, -30, 120, 32);
    c.fillStyle = 'rgba(225,245,255,0.55)'; ell(c, 0, -30, 50, 5); c.fill();
    c.restore();
    c.strokeStyle = GLASS_EDGE; c.lineWidth = 2.2; body(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(-30, -38, 5, 16, 0.35, 0, TAU); c.fill();
    /* 燈頸＋燈芯座 */
    const ng = c.createLinearGradient(-14, 0, 14, 0); ng.addColorStop(0, '#8d9aa3'); ng.addColorStop(0.4, '#e4ecef'); ng.addColorStop(1, '#6f7c85');
    c.fillStyle = ng; c.fillRect(-14, -80, 28, 15);
    c.fillStyle = '#c9d3d8'; ell(c, 0, -80, 14, 3.5); c.fill();
    c.fillStyle = '#efe6cf'; c.fillRect(-4, -92, 8, 12);
    c.fillStyle = o.lit > 0.05 ? '#3a2e22' : '#d8cdb2'; c.fillRect(-4, -94, 8, 3);
    c.restore();
    if ((o.lit || 0) > 0.02) flame(c, x, wickY - 2 * s, 64 * s * clamp(o.lit, 0, 1), t, { a: clamp(o.lit * 1.4, 0, 1) });
    /* 燈帽 */
    if ((o.cap || 0) > 0.01) {
      const k = clamp(o.cap, 0, 1);
      c.save(); c.globalAlpha *= a * k; c.translate(x + (1 - k) * 60 * s, y - (1 - k) * 30 * s); c.scale(s, s);
      const cg = c.createLinearGradient(-17, 0, 17, 0); cg.addColorStop(0, 'rgba(160,215,230,0.55)'); cg.addColorStop(0.4, 'rgba(235,250,255,0.3)'); cg.addColorStop(1, 'rgba(120,190,210,0.55)');
      c.fillStyle = cg; c.strokeStyle = GLASS_EDGE; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-17, -66); c.lineTo(-16, -96); c.quadraticCurveTo(-15, -112, 0, -113); c.quadraticCurveTo(15, -112, 16, -96); c.lineTo(17, -66); c.closePath(); c.fill(); c.stroke();
      c.restore();
    }
    return res;
  }

  /* ─────────────── 鐵架 ─────────────── */
  function stand(c, o) {
    const x = o.x, y = o.y, h = o.h || 260, cy = o.clampY == null ? y - h * 0.6 : o.clampY, cx = o.clampX == null ? x - 70 : o.clampX;
    c.save(); c.lineCap = 'round';
    shadow(c, x + 10, y + 2, 150, 0.8);
    /* 底座（有厚度） */
    const bg = c.createLinearGradient(0, y - 12, 0, y);
    bg.addColorStop(0, '#5f6b72'); bg.addColorStop(1, '#353e44');
    c.fillStyle = bg; c.beginPath(); c.moveTo(x - 60, y); c.lineTo(x - 52, y - 12); c.lineTo(x + 78, y - 12); c.lineTo(x + 86, y); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x - 52, y - 12, 130, 2);
    /* 立桿（金屬圓柱） */
    const rg = c.createLinearGradient(x - 4, 0, x + 4, 0);
    rg.addColorStop(0, '#5d686f'); rg.addColorStop(0.4, '#dfe7ea'); rg.addColorStop(1, '#4e585e');
    c.fillStyle = rg; c.fillRect(x - 4, y - h, 8, h - 10);
    /* 十字夾＋夾臂 */
    c.fillStyle = '#8a5a34'; c.fillRect(x - 9, cy - 9, 18, 18);
    c.fillStyle = 'rgba(255,220,180,0.3)'; c.fillRect(x - 9, cy - 9, 18, 3);
    const ag = c.createLinearGradient(0, cy - 3, 0, cy + 3);
    ag.addColorStop(0, '#dfe7ea'); ag.addColorStop(1, '#5d686f');
    c.fillStyle = ag; c.fillRect(Math.min(cx, x), cy - 3, Math.abs(x - cx), 6);
    c.restore();
    return { clampX: cx, clampY: cy };
  }

  root.ChemGlass = { tube, beaker, jar, lamp, flame, stand, shadow, bench, cylGrad };
})(typeof window !== 'undefined' ? window : globalThis);
