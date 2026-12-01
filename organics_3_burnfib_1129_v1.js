/* ==================================================================
   organics_3_burnfib_1129_v1.js ｜ Tab 5-1：衣料纖維燃燒鑑識法（cvs-burnfib，960×540）
   四步：1 纖維素組（棉麻嫘縈） → 2 蛋白質組（蠶絲羊毛） → 3 合成纖維組（耐綸聚酯） → 4 鑑識三關鍵收束
   1～3 步同一條連續流程：鑷子夾布 → 沿路徑移入酒精燈外焰 → 依纖維演出各自的燃燒方式 → 移到白瓷小盤上方
        → 冷卻後放大鏡切到「鑷子夾壓殘留物」（粉末碎散／脆球裂半／黑球壓不碎彈開）
   放大鏡與宏觀同步：棉＝纖維素鏈隨燃燒前緣依序碎成小片；羊毛＝蛋白質鏈捲縮焦化成球；聚酯＝鏈滑動熔流、隨液珠滴落
   第 4 步：三張卡片內各有迷你循環動畫，欄位依序點亮。
   draw 為時間的純函式（只看 s.t / s.u / s.n）；不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O3 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = O3.L, T = O3.T, P = O3.P, fin = O3.fin, withA = O3.withA, mixHex = O3.mixHex;

  /* ── 版面常數 ── */
  const LAMP_X = 190, BENCH = 448, LAMP_S = 1.05;
  const DISH = { x: 404, y: 428, w: 156 };
  const LEN0 = 124, FH = 40;
  const S0 = { x: 508, y: 204 }, DH = { x: 460, y: 348 };
  const LX = 752, LY = 248, LR = 120;
  const TD = [4.75, 5.4, 6.05];              /* 聚酯熔珠脫落時刻 */
  const KIND = { 1: 'cotton', 2: 'wool', 3: 'poly' };

  const PAL = {
    cotton: { outer: 'rgba(255,168,40,0.9)', mid: 'rgba(255,226,110,0.95)', core: 'rgba(255,250,214,0.95)', glow: '#ffc04a' },
    wool:   { outer: 'rgba(238,108,40,0.9)', mid: 'rgba(255,186,80,0.92)', core: 'rgba(255,232,168,0.9)', glow: '#ff8a3a' },
    poly:   { outer: 'rgba(230,92,34,0.9)', mid: 'rgba(255,162,58,0.92)', core: 'rgba(255,214,140,0.88)', glow: '#ff7a30' }
  };
  const CLOTH = { cotton: '#f2efe6', wool: '#e3cfa9', poly: '#6faee0' };

  /* ================================================================
     各纖維的狀態（全部為時間 u 的解析式）
     ================================================================ */
  function bez(p0, p1, p2, k) {
    const m = 1 - k;
    return { x: m * m * p0.x + 2 * m * k * p1.x + k * k * p2.x, y: m * m * p0.y + 2 * m * k * p1.y + k * k * p2.y };
  }
  function preShrink(kind, u) { return kind === 'poly' ? 16 * ease(seg(u, 1.9, 2.55)) : 0; }
  function contactHold(kind) { return { x: LAMP_X + 6 + LEN0 - (kind === 'poly' ? 16 : 0), y: 318 }; }

  function holdAt(kind, u) {
    const C = contactHold(kind);
    const t0 = kind === 'cotton' ? 1.5 : 0.7;
    if (u < 2.55) {
      const k = ease(seg(u, t0, 2.55));
      const p = bez(S0, { x: (S0.x + C.x) / 2 + 30, y: Math.min(S0.y, C.y) - 34 }, C, k);
      p.y += 3 * Math.sin(u * 2.3) * (1 - k);
      return p;
    }
    if (u < 3.6) return { x: C.x + 0.8 * Math.sin(u * 9), y: C.y + 0.6 * Math.sin(u * 7.3) };
    const k = ease(seg(u, 3.6, 4.4));
    const p = bez(C, { x: C.x + 60, y: C.y - 40 }, DH, k);
    p.y += 1.2 * Math.sin(u * 1.7) * seg(u, 4.4, 5);
    return p;
  }

  function burned(kind, u) {
    if (kind === 'cotton') return 100 * seg(u, 2.62, 5.95);
    if (kind === 'wool') return 28 * ease(seg(u, 2.75, 4.7));
    return preShrink(kind, u) + 32 * seg(u, 2.7, 6.1);
  }

  function polyBead(u) {
    if (u < 2.8) return { r: 0, stretch: 0, solid: 0 };
    let prev = 2.8, r0 = 0;
    for (let i = 0; i < TD.length; i++) {
      if (u < TD[i]) {
        return { r: lerp(r0, 12, ease(seg(u, prev, TD[i] - 0.3))), stretch: seg(u, TD[i] - 0.35, TD[i]), solid: 0, idx: i };
      }
      prev = TD[i]; r0 = 3.5;
    }
    return { r: lerp(3.5, 10, ease(seg(u, 6.05, 6.45))), stretch: 0, solid: seg(u, 6.4, 7.4), idx: TD.length };
  }

  function stateOf(kind, u, t) {
    const st = { kind, len: LEN0, h: FH, b: burned(kind, u), curl: 0, shrink: 0, flame: 0, fh: 0, ember: 0, bead: null, t };
    if (kind === 'cotton') {
      st.flame = seg(u, 2.62, 2.8) * (1 - seg(u, 5.7, 6.2));
      st.fh = lerp(34, 62, seg(u, 2.62, 3.4)) * lerp(1, 0.55, seg(u, 5.0, 5.9));
      st.ember = seg(u, 5.4, 6.0) * (1 - 0.7 * seg(u, 6.4, 8.4));
    } else if (kind === 'wool') {
      st.curl = ease(seg(u, 2.8, 4.8));
      st.flame = seg(u, 2.75, 3.05) * (1 - seg(u, 4.35, 4.85));
      st.fh = 22 + 3 * Math.sin(u * 3);
      st.ember = seg(u, 4.4, 4.8) * (1 - seg(u, 4.9, 6.2));
    } else {
      st.shrink = clamp01(preShrink(kind, u) / 16 * 0.7 + 0.3 * seg(u, 2.7, 6.1));
      st.flame = seg(u, 2.7, 3.0) * (1 - seg(u, 5.95, 6.35));
      st.fh = 26;
      st.bead = polyBead(u);
    }
    return st;
  }

  /* ================================================================
     畫法：布料火舌、布料本體（燃燒前緣／捲縮焦球／熔珠）
     ================================================================ */
  function tongue(c, x, y, h, w, t, seed, pal, a) {
    if (a <= 0.02 || h < 2) return;
    const fl = 1 + 0.09 * Math.sin(t * 17 + seed) + 0.05 * Math.sin(t * 29 + seed * 2);
    c.save(); c.globalAlpha *= Math.min(1, a);
    W5.glow(c, x, y - h * 0.4, h * 0.95, pal.glow, 0.34);
    [[1, pal.outer], [0.64, pal.mid], [0.3, pal.core]].forEach(([sc, col]) => {
      const hh = h * sc * fl, ww = w * sc;
      const sway = Math.sin(t * 9 + seed + sc * 3) * ww * 0.4;
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x - ww * 0.65, y);
      c.bezierCurveTo(x - ww * 1.15, y - hh * 0.38, x - ww * 0.36 + sway, y - hh * 0.72, x + sway * 1.4, y - hh);
      c.bezierCurveTo(x + ww * 0.36 + sway, y - hh * 0.72, x + ww * 1.15, y - hh * 0.38, x + ww * 0.65, y);
      c.quadraticCurveTo(x, y + ww * 0.3, x - ww * 0.65, y);
      c.fill();
    });
    c.restore();
  }

  /* 布料（局部座標：原點＝鑷子夾持點；布料往左延伸 st.len，燃燒前緣在 fx） */
  function fabric(c, hx, hy, st, a) {
    if (a != null && a <= 0.02) return;
    const kind = st.kind, len = st.len, H = st.h, t = st.t;
    const fx = -len + st.b;
    const half = x => {
      let hh = H / 2;
      const d = Math.max(0, x - fx);
      if (kind === 'wool') hh *= 1 - 0.55 * st.curl * Math.exp(-d / (H * 0.55));
      if (kind === 'poly') hh *= 1 - 0.32 * st.shrink * Math.exp(-d / (H * 0.65));
      return hh;
    };
    const jag = (y, i) => {
      if (kind === 'cotton') return (hash(i * 7.13 + 3) - 0.5) * 7 + 1.2 * Math.sin(t * 13 + i);
      if (kind === 'wool') return 2.5 * Math.sin(i * 1.7);
      return -3 * Math.cos(y / (H * 0.5) * 1.4);
    };
    const path = () => {
      c.beginPath();
      c.moveTo(8, -half(8));
      for (let x = 2; x > fx; x -= 6) c.lineTo(x, -half(x) + (kind === 'poly' ? 1.2 * Math.sin(x * 0.35) * st.shrink : 0));
      const hf = half(fx), n = Math.max(3, Math.round(hf * 2 / 4));
      for (let i = 0; i <= n; i++) { const y = -hf + i * (2 * hf / n); c.lineTo(fx + jag(y, i), y); }
      for (let x = fx + 4; x < 8; x += 6) c.lineTo(x, half(x) - (kind === 'poly' ? 1.2 * Math.sin(x * 0.41) * st.shrink : 0));
      c.lineTo(8, half(8));
      c.closePath();
    };
    c.save();
    if (a != null) c.globalAlpha *= Math.min(1, a);
    c.translate(hx, hy);
    /* 陰影 */
    c.save(); c.translate(3, 5); c.fillStyle = 'rgba(11,26,21,0.35)'; path(); c.fill(); c.restore();
    /* 布面 */
    const base = CLOTH[kind];
    const g = c.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, mixHex(base, '#ffffff', 0.25)); g.addColorStop(0.6, base); g.addColorStop(1, mixHex(base, '#0b1a15', 0.22));
    c.fillStyle = g; path(); c.fill();
    c.save(); path(); c.clip();
    /* 織紋 */
    c.strokeStyle = 'rgba(11,26,21,0.14)'; c.lineWidth = 1.1;
    for (let x = 4; x > fx - 4; x -= 7) { c.beginPath(); c.moveTo(x, -H / 2); c.lineTo(x, H / 2); c.stroke(); }
    for (let y = -H / 2 + 5; y < H / 2; y += 7) { c.beginPath(); c.moveTo(fx - 4, y); c.lineTo(8, y); c.stroke(); }
    /* 焦痕：靠近前緣由黑褐 → 褐 → 透明 */
    const burning = st.b > 0.5 || st.flame > 0.02;
    if (burning) {
      const cw = kind === 'cotton' ? 16 : kind === 'wool' ? 22 : 14;
      const cg = c.createLinearGradient(fx - 4, 0, fx + cw + 20, 0);
      if (kind === 'poly') {
        cg.addColorStop(0, 'rgba(40,58,74,0.85)'); cg.addColorStop(0.45, 'rgba(70,96,120,0.45)'); cg.addColorStop(1, 'rgba(70,96,120,0)');
      } else {
        cg.addColorStop(0, 'rgba(26,20,16,0.98)'); cg.addColorStop(0.4, 'rgba(70,46,26,0.75)'); cg.addColorStop(1, 'rgba(120,80,40,0)');
      }
      c.fillStyle = cg; c.fillRect(fx - 6, -H, cw + 30, H * 2);
    }
    /* 聚酯：受熱皺縮紋 */
    if (kind === 'poly' && st.shrink > 0.05) {
      c.strokeStyle = 'rgba(20,50,80,' + (0.5 * st.shrink).toFixed(3) + ')'; c.lineWidth = 1.6;
      for (let i = 0; i < 5; i++) {
        const xx = fx + 6 + i * 6;
        c.beginPath(); c.moveTo(xx, -H / 2); c.quadraticCurveTo(xx + 3, 0, xx, H / 2); c.stroke();
      }
    }
    c.restore();
    c.lineWidth = 1.8; c.strokeStyle = 'rgba(11,26,21,0.55)'; path(); c.stroke();

    /* 棉：燃燒前緣的紅熱餘燼線 */
    const glowK = kind === 'cotton' ? Math.max(st.flame, st.ember) : kind === 'wool' ? Math.max(st.flame * 0.6, st.ember) : 0;
    if (glowK > 0.02) {
      const hf = half(fx), n = Math.max(3, Math.round(hf * 2 / 4));
      for (let i = 0; i <= n; i++) {
        const y = -hf + i * (2 * hf / n);
        const tw = 0.55 + 0.45 * Math.sin(t * 7 + i * 2.3);
        W5.glow(c, fx + jag(y, i) + 1, y, 6, '#ff6a2a', 0.55 * glowK * tw);
        c.fillStyle = 'rgba(255,' + Math.round(120 + 90 * tw) + ',60,' + (0.85 * glowK * tw).toFixed(3) + ')';
        c.beginPath(); c.arc(fx + jag(y, i) + 1, y, 1.8, 0, TAU); c.fill();
      }
    }

    /* 羊毛：捲曲邊＋燃燒端黑褐脆球 */
    if (kind === 'wool' && st.curl > 0.02) {
      const cr = 4 + 13 * st.curl * (st.h / FH), hf = half(fx);
      c.strokeStyle = '#3a2a20'; c.lineWidth = 3; c.lineCap = 'round';
      [-1, 1].forEach(sg => {
        c.beginPath();
        c.arc(fx + 10, sg * (hf - 1), 4 + 3 * st.curl, sg < 0 ? Math.PI * 0.15 : -Math.PI * 1.15, sg < 0 ? Math.PI * 1.15 : -Math.PI * 0.15, sg > 0);
        c.stroke();
      });
      charBall(c, fx - cr * 0.25, 1, cr, 3);
    }

    /* 聚酯：前緣熔珠（沿用 O3.thermoMelt；熔融半透明琥珀 → 冷卻亮黑） */
    if (kind === 'poly' && st.bead && st.bead.r > 0.5) {
      const bd = st.bead, r = bd.r;
      const bx = fx - r * 0.3, by = 4 + r * 0.25;
      if (bd.solid < 0.95) W5.glow(c, bx, by, r * 2.6, '#ff8a3a', 0.45 * (1 - bd.solid));
      meltBlob(c, bx, by, r, r * 1.05, bd.solid, t);
    }
    c.restore();
  }

  /* 濃黑煙（聚酯）：深灰煙團＋淡色邊，讓黑煙在黑板底色上看得見 */
  function sootSmoke(c, x0, y0, t, a, o) {
    o = o || {};
    if (a <= 0.02) return;
    const n = o.n || 9, h = o.h || 130, sp = o.spread || 26, r0 = o.r || 10;
    c.save();
    for (let i = 0; i < n; i++) {
      const p = ((t * (o.speed || 0.42) + i / n) % 1 + 1) % 1;
      const al = a * Math.sin(p * Math.PI);
      if (al <= 0.02) continue;
      const px = x0 + Math.sin(p * 4.6 + i * 1.9) * sp * p + 10 * p, py = y0 - p * h;
      const pr = r0 * (0.6 + 1.5 * p);
      const g = c.createRadialGradient(px - pr * 0.3, py - pr * 0.3, pr * 0.1, px, py, pr);
      g.addColorStop(0, 'rgba(78,78,80,' + (0.85 * al).toFixed(3) + ')');
      g.addColorStop(0.7, 'rgba(38,38,40,' + (0.8 * al).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(38,38,40,0)');
      c.fillStyle = g; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(150,150,150,' + (0.22 * al).toFixed(3) + ')'; c.lineWidth = 1.2;
      c.beginPath(); c.arc(px, py, pr * 0.72, Math.PI * 1.05, Math.PI * 1.75); c.stroke();
    }
    c.restore();
  }

  /* 黑褐脆球（羊毛燃燒端；seed 決定凹凸） */
  function charBall(c, x, y, r, seed, rot) {
    c.save(); c.translate(x, y); if (rot) c.rotate(rot);
    c.beginPath();
    for (let i = 0; i <= 14; i++) {
      const an = i / 14 * TAU, rr = r * (0.86 + 0.16 * hash(seed + i % 14 * 1.7));
      i ? c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : c.moveTo(Math.cos(an) * rr, Math.sin(an) * rr);
    }
    c.closePath();
    const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#6b4a34'); g.addColorStop(0.55, '#3a2a20'); g.addColorStop(1, '#1f1611');
    c.fillStyle = g; c.fill();
    c.lineWidth = 1.4; c.strokeStyle = '#140f0c'; c.stroke();
    /* 酥脆表面的孔洞 */
    c.fillStyle = 'rgba(20,14,10,0.7)';
    for (let i = 0; i < 5; i++) {
      const an = hash(seed + i * 3.3) * TAU, rr = r * 0.55 * hash(seed + i * 5.1);
      c.beginPath(); c.arc(Math.cos(an) * rr, Math.sin(an) * rr, Math.max(0.8, r * 0.09), 0, TAU); c.fill();
    }
    c.restore();
  }

  /* 熔珠：以 O3.thermoMelt 畫出略往下垂的圓珠 */
  function meltBlob(c, x, y, rx, ry, solid, t) {
    const pts = [];
    for (let i = 0; i < 12; i++) {
      const an = i / 12 * TAU;
      const sag = Math.sin(an) > 0 ? 1 + 0.18 * Math.sin(an) : 1;
      pts.push({ x: x + Math.cos(an) * rx * (1 + 0.04 * Math.sin(t * 5 + i)), y: y + Math.sin(an) * ry * sag });
    }
    O3.thermoMelt(c, pts, { solid, meltCol: '#f2b45a', solidCol: '#22282c', shine: 0.25 + 0.1 * Math.sin(t * 2), lw: 1.6 });
  }

  /* 硬黑球（聚酯冷卻後；亮面） */
  function hardBead(c, x, y, rx, ry, glint, hot) {
    c.save();
    if (hot > 0.02) W5.glow(c, x, y, rx * 2.4, '#ff8a3a', 0.5 * hot);
    const g = c.createRadialGradient(x - rx * 0.35, y - ry * 0.45, 0.5, x, y, Math.max(rx, ry));
    g.addColorStop(0, mixHex('#5a646a', '#ffcf7a', hot)); g.addColorStop(0.45, mixHex('#22282c', '#f08a3a', hot)); g.addColorStop(1, mixHex('#12171a', '#b4521e', hot));
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill();
    c.lineWidth = 1.4; c.strokeStyle = 'rgba(11,26,21,0.9)'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,' + (0.55 + 0.35 * (glint || 0)).toFixed(3) + ')';
    c.beginPath(); c.ellipse(x - rx * 0.32, y - ry * 0.42, rx * 0.3, ry * 0.18, -0.4, 0, TAU); c.fill();
    c.restore();
  }

  /* ================================================================
     世界座標的附屬事件：棉灰飄落、聚酯熔滴落下
     ================================================================ */
  const FLAKES = 24;
  function frontWorld(kind, u) { const h = holdAt(kind, u); return { x: h.x - LEN0 + burned(kind, u), y: h.y }; }

  function cottonFlakes(c, u, t) {
    let landed = 0, sumX = 0;
    const list = [];
    for (let i = 0; i < FLAKES; i++) {
      const ts = 4.45 + (i + 0.8 * hash(i * 3.3)) * (1.5 / FLAKES);
      if (u < ts) continue;
      const fw = frontWorld('cotton', ts);
      const x0 = fw.x + (hash(i * 5.7) - 0.5) * 26, y0 = fw.y + 4 + (hash(i * 2.9) - 0.3) * 22;
      const yl = DISH.y + 1 + 3 * hash(i * 8.1);
      const dt = u - ts;
      const tl = (-20 + Math.sqrt(400 + 4 * 130 * (yl - y0))) / 260;
      const tt = Math.min(dt, tl);
      const xl = Math.max(DISH.x - 56, Math.min(DISH.x + 56, x0 + 10 * Math.sin(tl * 6 + i) + 50 * tl * (hash(i) - 0.5)));
      let x = x0 + 10 * Math.sin(tt * 6 + i) + 50 * tt * (hash(i) - 0.5), y = y0 + 20 * tt + 130 * tt * tt;
      if (dt >= tl) { x = xl; y = yl; landed++; sumX += xl; }
      list.push({ x, y, i, rot: dt >= tl ? hash(i) * 3 : tt * 5 + i, fly: dt < tl });
    }
    /* 盤內灰堆（隨落下數量長大） */
    const k = landed / FLAKES;
    if (k > 0.02) {
      const mx = sumX / Math.max(1, landed);
      c.fillStyle = '#9fa5a1';
      c.beginPath(); c.ellipse(mx, DISH.y + 2, 12 + 36 * k, 3 + 11 * k, 0, Math.PI, TAU); c.closePath(); c.fill();
      c.fillStyle = 'rgba(210,214,210,0.6)';
      c.beginPath(); c.ellipse(mx - 6 * k, DISH.y - 3 * k, 6 + 18 * k, 1.5 + 4 * k, 0, Math.PI, TAU); c.fill();
    }
    list.forEach(f => {
      c.save(); c.translate(f.x, f.y); c.rotate(f.rot);
      c.fillStyle = f.fly ? '#c3c8c4' : '#8f9490';
      c.beginPath(); c.moveTo(-4, -1.5); c.lineTo(2, -3); c.lineTo(4.5, 1); c.lineTo(-2, 2.5); c.closePath(); c.fill();
      c.restore();
    });
    return landed ? { x: sumX / landed, y: DISH.y - 2 } : { x: DISH.x, y: DISH.y };
  }

  function polyDrops(c, u, t) {
    let last = null;
    TD.forEach((td, i) => {
      if (u < td) return;
      const fw = frontWorld('poly', td);
      const x0 = fw.x - 10 * 0.3, y0 = fw.y + 4 + 2.5 + 26;
      const yl = DISH.y + 1;
      const dt = u - td, tl = Math.sqrt(2 * (yl - y0) / 1700);
      /* 斷開後回縮的拉絲 */
      if (dt < 0.14) {
        const k = dt / 0.14;
        c.strokeStyle = 'rgba(242,180,90,' + (0.8 * (1 - k)).toFixed(3) + ')'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(fw.x - 3, fw.y + 8); c.lineTo(x0, lerp(y0 - 8, fw.y + 10, k)); c.stroke();
      }
      if (dt < tl) {
        const y = y0 + 0.5 * 1700 * dt * dt;
        W5.glow(c, x0, y, 18, '#ff8a3a', 0.45);
        meltBlob(c, x0, y, 6.5, 8.5, 0, t);
      } else {
        const ld = dt - tl;
        const sq = ease(seg(ld, 0, 0.18));
        const cool = seg(ld, 0.3, 1.8);
        hardBead(c, x0, yl - 3.5 + sq * 0.5, lerp(6.5, 8.5, sq), lerp(7, 4.5, sq), 0.3 + 0.3 * Math.sin(t * 2.2 + i), 1 - cool);
      }
      last = { x: x0, y: yl - 4 };
    });
    return last;
  }

  /* 布料上方的懸垂熔珠＋拉絲（脫落前 0.35 秒） */
  function polyHanging(c, u, t) {
    const bd = polyBead(u);
    if (bd.stretch <= 0.01 || bd.idx >= TD.length) return;
    const fw = frontWorld('poly', u);
    const x0 = fw.x - 3, ys = fw.y + 8;
    const yd = fw.y + 4 + bd.r * 0.25 + bd.stretch * 26;
    c.strokeStyle = 'rgba(242,180,90,0.85)'; c.lineWidth = 2.6 * (1 - 0.6 * bd.stretch);
    c.beginPath(); c.moveTo(x0, ys); c.lineTo(x0 - 0.5, yd - 6); c.stroke();
    W5.glow(c, x0, yd, 16, '#ff8a3a', 0.4);
    meltBlob(c, x0 - 0.5, yd, 6.5, 8.5 + 2 * bd.stretch, 0, t);
  }

  /* ================================================================
     放大鏡內容：微觀（燃燒中）
     ================================================================ */
  function microCotton(cc, u, t) {
    const Pb = (u - 2.62) / 3.33;
    /* 熱前緣：由左往右掃過，與宏觀燃燒前緣同步 */
    const fx = LX - LR + 2 * LR * clamp01(Pb * 1.02);
    if (u > 2.62) {
      const g = cc.createLinearGradient(fx - 140, 0, fx + 40, 0);
      g.addColorStop(0, 'rgba(60,64,62,0.0)'); g.addColorStop(0.7, 'rgba(255,150,60,0.20)'); g.addColorStop(0.86, 'rgba(255,190,80,0.32)'); g.addColorStop(1, 'rgba(255,190,80,0)');
      cc.fillStyle = g; cc.fillRect(LX - LR, LY - LR, 2 * LR, 2 * LR);
    }
    const rows = [LY - 60, LY - 2, LY + 56];
    const rings = rows.map((y, r) => {
      const arr = [];
      for (let j = 0; j < 7; j++) {
        const x = LX - LR + 22 + j * 36 + (r % 2) * 14;
        const q = (x - (LX - LR)) / (2 * LR);
        const tb = 2.62 + 3.33 * (0.06 + 0.82 * q + (hash(r * 7 + j) - 0.5) * 0.08);
        arr.push({ x, y: y + 4 * Math.sin(j * 1.1 + r), tb, heat: seg(u, tb - 0.55, tb) });
      }
      return arr;
    });
    /* 鍵 */
    rings.forEach(arr => {
      for (let j = 0; j < arr.length - 1; j++) {
        const A = arr[j], B = arr[j + 1];
        if (u >= Math.min(A.tb, B.tb)) continue;
        const h = Math.max(A.heat, B.heat);
        O3.bond(cc, A.x + 13, A.y, B.x - 13, B.y, { lw: 4, col: mixHex('#d9e2dd', '#ffb066', h) });
      }
    });
    /* 環與碎片 */
    rings.forEach((arr, r) => arr.forEach((R, j) => {
      const dt = u - R.tb;
      if (dt < 0) {
        const jit = R.heat * 2.4;
        O3.hexGlucose(cc, R.x + jit * Math.sin(t * 31 + j), R.y + jit * Math.cos(t * 27 + r), 13, mixHex('#ffe066', '#ff7a3a', R.heat), { glow: R.heat > 0.3 });
      } else {
        if (dt < 0.3) W5.glow(cc, R.x, R.y, 26, '#ffd27a', 0.7 * (1 - dt / 0.3));
        const fa = 1 - 0.75 * seg(dt, 0.5, 1.6);
        if (fa <= 0.02) return;
        for (let k = 0; k < 3; k++) {
          const an = -Math.PI / 2 + (k - 1) * 0.95 + (hash(r * 31 + j * 7 + k) - 0.5) * 0.6;
          const v = 60 + 50 * hash(j * 3 + k + r);
          const dd = 1.4 * (1 - Math.exp(-dt / 1.4)), px = R.x + Math.cos(an) * v * dd + 6 * Math.sin(t * 1.3 + k + j), py = R.y + Math.sin(an) * v * dd - 14 * dt;
          cc.save(); cc.globalAlpha *= fa; cc.translate(px, py); cc.rotate(dt * 4 + k);
          cc.fillStyle = mixHex('#c9a35a', '#8f9490', seg(dt, 0, 0.4)); cc.strokeStyle = O3.INK; cc.lineWidth = 1.2;
          cc.beginPath(); cc.moveTo(-6, -3); cc.lineTo(5, -4); cc.lineTo(2, 5); cc.closePath(); cc.fill(); cc.stroke();
          cc.restore();
        }
      }
    }));
  }

  function microWool(cc, u, t) {
    const ck = ease(seg(u, 2.75, 4.7));
    const heat = seg(u, 2.75, 3.0) * (1 - seg(u, 4.4, 4.9));
    if (heat > 0.02) {
      const g = cc.createRadialGradient(LX - 80, LY + 20, 10, LX - 80, LY + 20, 200);
      g.addColorStop(0, 'rgba(255,140,60,' + (0.3 * heat).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,140,60,0)');
      cc.fillStyle = g; cc.fillRect(LX - LR, LY - LR, 2 * LR, 2 * LR);
    }
    const cols = ['#ff8040', '#f472b6', '#ffe066', '#33cc99'];
    const cx = LX + 6, cy = LY + 8, N = 27;
    if (ck > 0.25) {
      cc.fillStyle = 'rgba(40,28,20,' + (0.7 * ck).toFixed(3) + ')';
      cc.beginPath(); cc.arc(cx, cy, 30 + 30 * ck, 0, TAU); cc.fill();
    }
    for (let r = 0; r < 3; r++) {
      const pts = [];
      for (let j = 0; j < 9; j++) {
        const bx = LX - 98 + j * 24.5, by = LY - 58 + r * 56 + 12 * Math.sin(j * 1.35 + r * 1.2) + 2 * Math.sin(t * 1.3 + j);
        const k = r * 9 + j, an = k * 2.399, rad = 50 * Math.sqrt((k + 0.5) / N);
        const tx = cx + Math.cos(an) * rad, ty = cy + Math.sin(an) * rad;
        const kk = clamp01(ck * (1.15 - 0.15 * Math.abs(j - 4) / 4));
        const jit = 3 * heat;
        pts.push({ x: lerp(bx, tx, kk) + jit * Math.sin(t * 29 + k), y: lerp(by, ty, kk) + jit * Math.cos(t * 23 + k) });
      }
      O3.polymerChain(cc, pts, mixHex('#e3cfa9', '#4a3426', ck), 3.5);
      pts.forEach((p, j) => O3.aminoBead(cc, p.x, p.y, 9.5, mixHex(cols[(j + r) % 4], '#3a2a20', ck * 0.92)));
    }
    /* 焦化時冒出的細煙 */
    const sa = seg(u, 3.0, 3.4) * (1 - 0.6 * seg(u, 5, 7));
    if (sa > 0.02) O3.smoke(cc, cx, cy - 40, t, { a: 0.7 * sa, col: '#a39a8e', h: 80, spread: 16, r: 6, n: 6 });
  }

  function microPoly(cc, u, t) {
    const melt = seg(u, 2.7, 3.3), cool = ease(seg(u, 6.1, 7.0)), act = melt * (1 - cool);
    if (act > 0.02) {
      const g = cc.createLinearGradient(0, LY - LR, 0, LY + LR);
      g.addColorStop(0, 'rgba(255,140,60,0)'); g.addColorStop(1, 'rgba(255,140,60,' + (0.28 * act).toFixed(3) + ')');
      cc.fillStyle = g; cc.fillRect(LX - LR, LY - LR, 2 * LR, 2 * LR);
      O3.thermoHeatWaves(cc, LX - 90, LX + 90, LY + 100, 190, t, act * 0.8);
    }
    const bd = polyBead(u);
    const drip = bd.idx < TD.length ? ease(seg(u, (bd.idx ? TD[bd.idx - 1] : 2.9), TD[bd.idx] || 9)) : 0;
    const cols = ['#4dd2ff', '#7cc4f0', '#4dd2ff', '#9ad7ff', '#4dd2ff'];
    for (let r = 0; r < 5; r++) {
      const dir = r % 2 ? 1 : -1;
      const slide = act * 26 * Math.sin(t * 0.95 + r * 1.7) * dir;
      const pts = [];
      for (let s = -150; s <= 150; s += 8) {
        const sag = act * (r + 1) / 5 * (18 + 22 * drip) * Math.exp(-Math.pow(s / 70, 2));
        const y = LY - 86 + r * 40 + (5 + 4 * act) * Math.sin(s * 0.05 + r + t * 1.6 * act) + 2.4 * act * Math.sin(t * 21 + s) + sag;
        pts.push({ x: LX + s + slide, y });
      }
      O3.polymerChain(cc, pts, mixHex(cols[r], '#ffb27a', act * 0.45), 5, { beads: true, beadStep: 4, beadR: 4.5 });
    }
    /* 底部被拉出的熔珠（與宏觀熔滴同步：脫落那一刻掉出鏡外） */
    if (act > 0.05 && bd.idx < TD.length) {
      const by = LY + LR - 26 + drip * 22 + 70 * bd.stretch * bd.stretch;
      W5.glow(cc, LX, by, 40, '#ff8a3a', 0.4 * act);
      meltBlob(cc, LX, by, 20 * drip + 4, 24 * drip + 4, 0, t);
      if (drip > 0.2) {
        const q = [];
        for (let k = 0; k <= 10; k++) q.push({ x: LX - 12 + k * 2.4 + 5 * Math.sin(k * 1.4 + t * 2), y: by - 14 + k * 2.6 });
        O3.polymerChain(cc, q, '#4dd2ff', 3);
      }
    }
  }

  /* ================================================================
     放大鏡內容：冷卻後鑷子夾壓殘留物
     ================================================================ */
  function floor(cc, y) {
    const g = cc.createLinearGradient(0, y, 0, LY + LR);
    g.addColorStop(0, '#e4e9e6'); g.addColorStop(1, '#a9b4af');
    cc.fillStyle = g;
    cc.beginPath(); cc.moveTo(LX - LR, y + 6); cc.quadraticCurveTo(LX, y - 6, LX + LR, y + 6); cc.lineTo(LX + LR, LY + LR); cc.lineTo(LX - LR, LY + LR); cc.closePath(); cc.fill();
  }
  function pinchPhase(u) {
    return { down: ease(seg(u, 7.0, 7.7)), sq: ease(seg(u, 7.7, 8.05)), after: u - 8.05 };
  }

  function pinchCotton(cc, u, t) {
    const fy = LY + 58;
    floor(cc, fy);
    const ph = pinchPhase(u);
    const burst = ph.after > 0;
    const flat = burst ? 1 : 0.45 * ph.sq;
    /* 灰堆：粉末片構成的小丘 */
    const N = 46;
    for (let i = 0; i < N; i++) {
      const q = hash(i * 1.37), w = hash(i * 4.71);
      const x0 = LX + (q - 0.5) * 120 * Math.sqrt(1 - w * 0.6);
      const hmax = 42 * (1 - Math.pow((x0 - LX) / 64, 2));
      const y0 = fy + 4 - Math.max(0, hmax * w * (1 - flat * 0.8));
      let x = x0, y = y0, rot = q * 6;
      if (burst) {
        const dt = ph.after;
        const vx = (x0 - LX) * 2.4 + (hash(i * 9.1) - 0.5) * 110, vy = -50 - 140 * hash(i * 2.2) * (y0 < fy - 10 ? 1 : 0.4);
        const yl = fy + 4 + 22 * hash(i * 6.6);
        const tl = (-vy + Math.sqrt(vy * vy + 2 * 700 * (yl - y0))) / 700;
        const tt = Math.min(dt, tl);
        x = x0 + vx * tt; y = y0 + vy * tt + 350 * tt * tt; rot += tt * 9;
        if (dt >= tl) { x += 0; y = yl; }
      }
      cc.save(); cc.translate(x, y); cc.rotate(rot);
      cc.fillStyle = i % 3 ? '#9da39f' : '#c3c8c4';
      cc.beginPath(); cc.moveTo(-6, -2); cc.lineTo(3, -4.5); cc.lineTo(6.5, 1.5); cc.lineTo(-3, 3.5); cc.closePath(); cc.fill();
      cc.restore();
    }
    if (burst && ph.after < 1) {
      const k = ph.after;
      W5.glow(cc, LX, fy - 8, 40 + 70 * k, '#c3c8c4', 0.5 * (1 - k));
    }
    /* 漂浮細塵（停留時的微動態） */
    for (let i = 0; i < 10; i++) {
      const p = ((t * 0.12 + hash(i * 3.9)) % 1 + 1) % 1;
      cc.fillStyle = 'rgba(200,205,200,' + (0.5 * Math.sin(p * Math.PI) * seg(u, 8.1, 8.6)).toFixed(3) + ')';
      cc.beginPath(); cc.arc(LX - 90 + 180 * hash(i * 7.7) + 10 * Math.sin(t + i), fy - p * 110, 2.2, 0, TAU); cc.fill();
    }
    const tipY = lerp(LY - LR - 30, fy - 30, ph.down) + 22 * ph.sq - 26 * ease(seg(u, 9.2, 10.2));
    const gap = lerp(26, 5, ph.sq);
    O3.tweezers(cc, LX, tipY, -Math.PI / 2, 150, gap, 1);
  }

  function pinchWool(cc, u, t) {
    floor(cc, LY + 78);
    const ph = pinchPhase(u);
    /* 布料殘段從右邊伸入，前端是焦球 */
    const st = { kind: 'wool', len: 150, h: 64, b: 0, curl: 1, shrink: 0, flame: 0, fh: 0, ember: 0, t };
    cc.save(); cc.translate(LX + 150, LY + 6);
    const g = cc.createLinearGradient(-150, 0, 0, 0);
    g.addColorStop(0, '#3a2a20'); g.addColorStop(0.25, '#9a7a56'); g.addColorStop(0.5, '#e3cfa9');
    cc.fillStyle = g; W5.rr(cc, -130, -26, 140, 52, 8); cc.fill();
    cc.strokeStyle = 'rgba(11,26,21,0.16)'; cc.lineWidth = 1.2;
    for (let x = -124; x < 10; x += 9) { cc.beginPath(); cc.moveTo(x, -26); cc.lineTo(x, 26); cc.stroke(); }
    cc.restore();
    void st;
    const bx = LX - 4, by = LY + 6, R = 36;
    const crack = ph.after > 0;
    if (!crack) {
      const sqz = 1 - 0.08 * ph.sq;
      cc.save(); cc.translate(bx, by); cc.scale(sqz, 1 / sqz); charBall(cc, 0, 0, R, 11); cc.restore();
      if (ph.sq > 0.6) {
        cc.strokeStyle = 'rgba(255,224,102,' + (ph.sq - 0.6).toFixed(3) + ')'; cc.lineWidth = 2;
        cc.beginPath(); cc.moveTo(bx + 2, by - R); cc.lineTo(bx - 4, by - 10); cc.lineTo(bx + 5, by + 6); cc.lineTo(bx - 1, by + R); cc.stroke();
      }
    } else {
      const k = ease(seg(ph.after, 0, 0.55));
      [-1, 1].forEach(sg => {
        cc.save();
        cc.translate(bx + sg * (6 + 30 * k), by + 34 * k * k);
        cc.rotate(sg * 0.55 * k);
        cc.beginPath();
        if (sg < 0) { cc.moveTo(2, -R); cc.lineTo(-4, -10); cc.lineTo(5, 6); cc.lineTo(-1, R); cc.lineTo(-60, R); cc.lineTo(-60, -R); }
        else { cc.moveTo(2, -R); cc.lineTo(-4, -10); cc.lineTo(5, 6); cc.lineTo(-1, R); cc.lineTo(60, R); cc.lineTo(60, -R); }
        cc.closePath(); cc.clip();
        charBall(cc, 0, 0, R, 11);
        /* 斷面：較亮的焦褐色 */
        cc.strokeStyle = '#8a6244'; cc.lineWidth = 3;
        cc.beginPath(); cc.moveTo(2, -R); cc.lineTo(-4, -10); cc.lineTo(5, 6); cc.lineTo(-1, R); cc.stroke();
        cc.restore();
      });
      /* 碎屑 */
      for (let i = 0; i < 12; i++) {
        const dt = ph.after, vx = (hash(i * 3.1) - 0.5) * 160, vy = -40 - 80 * hash(i * 5.3);
        const yl = LY + 84 + 14 * hash(i * 2.7), y0 = by;
        const tl = (-vy + Math.sqrt(vy * vy + 2 * 800 * (yl - y0))) / 800, tt = Math.min(dt, tl);
        cc.fillStyle = i % 2 ? '#3a2a20' : '#5a4030';
        cc.beginPath(); cc.arc(bx + vx * tt, dt >= tl ? yl : y0 + vy * tt + 400 * tt * tt, 2.5 + 1.5 * hash(i), 0, TAU); cc.fill();
      }
    }
    /* 微動態：焦球餘溫細煙 */
    O3.smoke(cc, bx, by - 30, t, { a: 0.45, col: '#a39a8e', h: 80, spread: 10, r: 4, n: 5, speed: 0.3 });
    const tipY = lerp(LY - LR - 40, by, ph.down) - 30 * ease(seg(u, 9.3, 10.3));
    const gap = crack ? lerp(R * 0.82, 8, ease(seg(ph.after, 0, 0.3))) : lerp(R + 8, R * 0.82, ph.sq);
    O3.tweezers(cc, bx, tipY, -Math.PI / 2, 160, gap, 1);
  }

  function pinchPoly(cc, u, t) {
    const fy = LY + 66;
    floor(cc, fy);
    const ph = pinchPhase(u);
    const bx = LX, by = fy - 22, R = 27;
    cc.fillStyle = 'rgba(11,26,21,0.3)';
    cc.beginPath(); cc.ellipse(bx + 4, fy + 2, R * 0.9, 5, 0, 0, TAU); cc.fill();
    const glint = 0.5 + 0.5 * Math.sin(t * 2.4);
    hardBead(cc, bx, by, R, R * 0.92, glint, 0);
    /* 光澤掃過 */
    const sw = ((t * 0.5) % 1 + 1) % 1;
    cc.save(); cc.beginPath(); cc.ellipse(bx, by, R, R * 0.92, 0, 0, TAU); cc.clip();
    cc.fillStyle = 'rgba(255,255,255,0.18)';
    cc.beginPath(); cc.ellipse(bx - R + 2 * R * sw, by, 5, R, 0.4, 0, TAU); cc.fill();
    cc.restore();
    /* 鑷子：夾不動 → 彈開 */
    const ad = ph.after;
    let tipY = lerp(LY - LR - 40, by, ph.down);
    let gap = lerp(R + 12, R + 1, ph.sq);
    if (ad > 0) {
      tipY = by - 62 * ease(seg(ad, 0, 0.3)) + 10 * Math.sin(seg(ad, 0.3, 1.2) * Math.PI * 3) * (1 - seg(ad, 0.3, 1.2));
      gap = R + 1 + 12 * ease(seg(ad, 0, 0.25)) + 3 * Math.sin(t * 40) * (1 - seg(ad, 0, 0.8));
      if (ad < 0.6) {
        const a = 1 - ad / 0.6;
        cc.strokeStyle = 'rgba(255,224,102,' + a.toFixed(3) + ')'; cc.lineWidth = 3; cc.lineCap = 'round';
        [-1, 1].forEach(sg => {
          for (let k = -1; k <= 1; k++) {
            const an = (sg < 0 ? Math.PI : 0) + k * 0.5;
            cc.beginPath();
            cc.moveTo(bx + sg * (R + 6) + Math.cos(an) * 6, by + Math.sin(an) * 6);
            cc.lineTo(bx + sg * (R + 6) + Math.cos(an) * (18 + 10 * (1 - a)), by + Math.sin(an) * (18 + 10 * (1 - a)));
            cc.stroke();
          }
        });
      }
    }
    O3.tweezers(cc, bx, tipY, -Math.PI / 2, 160, gap, 1);
  }

  /* ================================================================
     第 1～3 步：鑑識實驗台
     ================================================================ */
  const cfgOf = n => ({
    1: {
      col: COL.green,
      title: L('植物纖維（棉、麻）＆ 再生纖維（嫘縈）：燒紙味＋灰色粉末', 'Plant & Regenerated Fibers (Cellulose): Paper Odor + Gray Powder'),
      howPill: L('🔥 燃燒迅速・不捲縮', '🔥 Burns quickly, no curling'),
      odorPill: L('👃 搧聞：燒紙味！', '👃 Waft: burning paper!'),
      microLbl: L('放大：纖維素長鏈', 'Zoom: cellulose chains'),
      ashPill: L('灰色鬆散粉末・一捏就碎', 'Gray powder · crumbles easily'),
      caption: L('棉、麻、嫘縈的成分都是「纖維素」（與紙相同），燃燒有燒紙味、灰燼一捏就碎！', 'Cotton, linen & rayon are cellulose (like paper): paper smell, powdery ash!'),
      smoke: { col: '#cfd6d2', a: 0.5, r: 7, spread: 20, h: 120 }
    },
    2: {
      col: COL.coral,
      title: L('動物纖維（蠶絲、羊毛）：燒焦羽毛味＋一捏就碎的黑灰', 'Animal Fibers (Silk & Wool): Burnt-Feather Odor + Crushable Ash'),
      howPill: L('🔥 燒得較慢・離火易熄', '🔥 Burns slowly, goes out off flame'),
      odorPill: L('👃 搧聞：燒焦羽毛／頭髮味！', '👃 Waft: burnt feathers / hair!'),
      microLbl: L('放大：蛋白質長鏈', 'Zoom: protein chains'),
      ashPill: L('黑褐色鬆脆灰燼・一捏就碎', 'Dark brittle ash · crushes easily'),
      caption: L('蠶絲與羊毛的成分是「蛋白質」，跟頭髮一樣燒起來有燒焦羽毛味，灰燼一捏即碎！', 'Silk & wool are proteins: burnt-hair smell, crushable ash!'),
      smoke: { col: '#a39a8e', a: 0.6, r: 6, spread: 14, h: 120 }
    },
    3: {
      col: COL.teal,
      title: L('合成纖維（耐綸、聚酯）：末端熔化捲縮＋堅硬黑色小球！', 'Synthetic Fibers (Nylon & Polyester): Melts & Curls into Hard Beads!'),
      howPill: L('🔥 先熔化捲縮・冒黑煙', '🔥 Melts & curls, dark smoke'),
      odorPill: L('👃 搧聞：刺鼻塑膠味！', '👃 Waft: acrid plastic smell!'),
      microLbl: L('放大：聚酯長鏈', 'Zoom: polyester chains'),
      ashPill: L('凝結成堅硬黑色小球・捏不碎！', 'Hard dark beads · won\'t crush!'),
      caption: L('合成纖維是石化熱塑性高分子，遇火先熔化捲縮，冷卻後結成捏不碎的堅硬黑色小球！', 'Synthetic fibers are thermoplastic: they melt, curl and set into hard beads!'),
      smoke: { col: '#1c1d1f', a: 0.95, r: 11, spread: 26, h: 140 }
    }
  })[n];

  function drawBench(c, s, n) {
    const t = s.t, u = s.u, kind = KIND[n], cfg = cfgOf(n);
    O3.backdrop(c, { bench: BENCH });
    O3.titlePill(c, fin(s, n, 0, 0.4), cfg.title, cfg.col);

    /* 護目鏡（第 1 步開頭戴上） */
    const gA = n === 1 ? ease(seg(u, 0, 0.5)) : 1;
    O3.goggles(c, 64, lerp(70, 102, gA), { s: 0.62, on: gA > 0.95, a: gA });
    T(c, gA, L('護目鏡', 'Goggles'), 64, 136, COL.yellow, 22, 'center', false);

    /* 燈帽與酒精燈（第 1 步：拿掉燈帽 → 火柴點燈） */
    let lampK = 1, capP = { x: 78, y: BENCH };
    if (n === 1) {
      lampK = ease(seg(u, 1.0, 1.35));
      const k1 = ease(seg(u, 0.15, 0.45)), k2 = ease(seg(u, 0.45, 0.85));
      capP = { x: lerp(LAMP_X, 78, k2), y: lerp(lerp(BENCH - 66 * LAMP_S, BENCH - 66 * LAMP_S - 34, k1), BENCH, k2) };
    }
    O3.lampCap(c, capP.x, capP.y, { s: 0.95 });
    O3.lamp(c, LAMP_X, BENCH, { s: LAMP_S, on: lampK > 0.02, fk: lampK, t, fh: 72 });
    if (n === 1) {
      const mIn = ease(seg(u, 0.5, 1.0)), mOut = ease(seg(u, 1.25, 1.7));
      const wickY = BENCH - 90 * LAMP_S;
      const hx = lerp(lerp(300, LAMP_X + 8, mIn), 320, mOut), hy = lerp(lerp(250, wickY - 4, mIn), 220, mOut);
      O3.burnfibMatch(c, hx, hy, -0.5, 66, t, { a: 1 - seg(u, 1.6, 1.9), fk: seg(u, 0.5, 0.62) * (1 - seg(u, 1.45, 1.6)), burnt: seg(u, 0.5, 1.4) });
    }
    /* 外焰標示 */
    const ofA = (n === 1 ? fin(s, n, 1.4, 0.4) : fin(s, n, 0.3, 0.4)) * (1 - seg(u, 3.4, 3.9));
    if (ofA > 0.02) {
      P(c, ofA, L('外焰', 'Outer flame'), 14, 262, COL.yellow, 22, 'left', false);
      withA(c, ofA, () => {
        W5.arrow(c, 104, 284, 168, 312, 'rgba(11,26,21,0.85)', 6, 14);
        W5.arrow(c, 104, 284, 168, 312, COL.yellow, 3, 11);
      });
    }

    /* 白瓷承接小盤 */
    O3.burnfibDish(c, DISH.x, DISH.y, DISH.w);

    /* 布料狀態 */
    const st = stateOf(kind, u, t);
    const hold = holdAt(kind, u);
    const fw = { x: hold.x - LEN0 + st.b, y: hold.y };

    /* 盤內殘留物（在布料之前畫） */
    let resPt = null;
    if (kind === 'cotton') resPt = cottonFlakes(c, u, t);
    if (kind === 'poly') resPt = polyDrops(c, u, t);

    /* 煙（布料後方） */
    const sm = cfg.smoke;
    let smA = 0;
    if (kind === 'cotton') smA = seg(u, 2.7, 3.0) * (1 - 0.6 * seg(u, 6.2, 8));
    if (kind === 'wool') smA = seg(u, 2.8, 3.1) * (0.7 + 0.3 * seg(u, 4.6, 5.0)) * (1 - 0.4 * seg(u, 6.5, 9));
    if (kind === 'poly') smA = seg(u, 2.75, 3.0) * (1 - 0.7 * seg(u, 6.2, 7.5));
    if (smA > 0.02 && kind === 'poly') {
      sootSmoke(c, fw.x + 2, fw.y - 16, t, smA, { n: 11, h: 160, spread: 26, r: 11 });
    } else if (smA > 0.02) {
      const wisp = kind === 'wool' && u > 4.7;
      O3.smoke(c, fw.x + (kind === 'wool' ? -4 : 2), fw.y - 14, t, {
        a: sm.a * smA, col: sm.col, h: wisp ? 160 : sm.h, spread: wisp ? 8 : sm.spread, r: wisp ? 4 : sm.r, n: wisp ? 7 : 10, speed: wisp ? 0.32 : 0.45
      });
    }

    /* 布料本體＋鑷子 */
    fabric(c, hold.x, hold.y, st);
    O3.tweezers(c, hold.x - 14, hold.y, -0.42, 150, 4, 1);

    /* 布料自己的火焰 */
    if (st.flame > 0.02) {
      const pal = PAL[kind];
      if (kind === 'cotton') {
        const rem = LEN0 - st.b;
        tongue(c, fw.x - 2, fw.y + 10, st.fh * 0.8, 15, t, 1, pal, st.flame);
        tongue(c, fw.x + Math.min(12, rem * 0.3), fw.y - 2, st.fh, 18, t, 2.3, pal, st.flame);
        tongue(c, fw.x + Math.min(22, rem * 0.5), fw.y - 14, st.fh * 0.72, 13, t, 4.1, pal, st.flame);
      } else if (kind === 'wool') {
        tongue(c, fw.x - 4, fw.y - 6, st.fh, 9, t, 3, pal, st.flame);
      } else {
        tongue(c, fw.x - 2, fw.y - 4, st.fh, 10, t, 5, pal, st.flame);
      }
    }
    /* 羊毛離火熄滅瞬間的一縷白煙 */
    if (kind === 'wool') {
      const pf = seg(u, 4.6, 6.0);
      if (pf > 0 && pf < 1) W5.glow(c, fw.x - 4, fw.y - 14 - 50 * pf, 10 + 10 * pf, '#d8d2c8', 0.5 * Math.sin(pf * Math.PI));
    }
    if (kind === 'poly') polyHanging(c, u, t);

    /* 氣味波 */
    const odA = fin(s, n, 4.4, 0.5) * (kind === 'cotton' ? 0.55 : 0.9);
    if (odA > 0.02) O3.odorWaves(c, fw.x + 6, fw.y - 34, 300, 188, t, COL.yellow, odA);

    /* 放大鏡：燃燒中＝微觀分子；冷卻後＝鑷子夾壓殘留物 */
    const loA = fin(s, n, 2.7, 0.5);
    const swp = ease(seg(u, 6.6, 7.05));
    let woolBall = null;
    if (kind === 'wool') woolBall = { x: fw.x - (4 + 13 * st.curl) * 0.25, y: fw.y + 1 };
    const tgt2 = kind === 'wool' ? woolBall : (resPt || { x: DISH.x, y: DISH.y });
    const from = [lerp(fw.x, tgt2.x, swp), lerp(fw.y, tgt2.y, swp)];
    O3.loupe(c, LX, LY, LR, loA, cc => {
      if (swp < 0.99) withA(cc, 1 - swp, () => {
        if (kind === 'cotton') microCotton(cc, u, t);
        else if (kind === 'wool') microWool(cc, u, t);
        else microPoly(cc, u, t);
      });
      if (swp > 0.01) withA(cc, swp, () => {
        cc.fillStyle = '#0a1914'; cc.fillRect(LX - LR, LY - LR, 2 * LR, 2 * LR);
        if (kind === 'cotton') pinchCotton(cc, u, t);
        else if (kind === 'wool') pinchWool(cc, u, t);
        else pinchPoly(cc, u, t);
      });
    }, { rim: cfg.col, from });
    /* 放大鏡上方標籤（切換） */
    P(c, loA * (1 - swp), cfg.microLbl, LX, 104, cfg.col, 22, 'center', false);
    P(c, swp, L('冷卻後：鑷子夾壓', 'Cooled: pinch test'), LX, 104, cfg.col, 22, 'center', false);

    /* 文字膠囊 */
    const howT = kind === 'wool' ? 4.8 : 3.1;
    P(c, fin(s, n, howT, 0.45), cfg.howPill, 340, 116, COL.white, 22, 'center', false);
    P(c, fin(s, n, 4.6, 0.45), cfg.odorPill, 340, 166, COL.yellow, 22, 'center', false);
    P(c, fin(s, n, 8.3, 0.45), cfg.ashPill, LX, 408, cfg.col, 22, 'center', false);
    O3.caption(c, fin(s, n, 8.8, 0.5), cfg.caption, COL.yellow);
  }

  /* ================================================================
     第 4 步：三張比較卡＋迷你循環動畫
     ================================================================ */
  function miniScene(c, kind, lt, t, bx, by) {
    /* 盒內座標：268×112 */
    c.save(); c.translate(bx, by);
    const fade = ease(seg(lt, 0, 0.25)) * (1 - ease(seg(lt, 3.6, 3.95)));
    /* 小燈芯與火焰 */
    c.fillStyle = '#9aa7ad'; W5.rr(c, 30, 100, 26, 12, 3); c.fill();
    c.fillStyle = '#3c3128'; c.fillRect(40, 92, 6, 9);
    O3.flame(c, 43, 94, 46, t, { seed: 2 });
    O3.burnfibDish(c, 160, 96, 110);
    withA(c, fade, () => {
      const len = 110, H = 26;
      let hx, hy = 62, b = 0, st;
      if (kind === 'cotton') {
        hx = 46 + len - 6; b = 92 * seg(lt, 0.3, 2.5);
        st = { kind, len, h: H, b, curl: 0, shrink: 0, t, bead: null,
          flame: seg(lt, 0.25, 0.4) * (1 - seg(lt, 2.3, 2.6)), ember: seg(lt, 2.2, 2.5) * (1 - seg(lt, 3.0, 3.6)) };
        /* 灰片飄落 */
        for (let i = 0; i < 10; i++) {
          const ts = 0.6 + i * 0.19; if (lt < ts) continue;
          const dt = lt - ts, x0 = hx - len + 92 * seg(ts, 0.3, 2.5);
          const y = Math.min(96, hy + 8 + 30 * dt + 90 * dt * dt);
          c.fillStyle = y >= 96 ? '#8f9490' : '#c3c8c4';
          c.fillRect(Math.max(112, Math.min(204, x0 + 6 * Math.sin(dt * 6 + i))), y - 2, 4, 3);
        }
      } else if (kind === 'wool') {
        hx = 46 + len - 6 + 40 * ease(seg(lt, 1.7, 2.2)); b = 16 * ease(seg(lt, 0.3, 1.9));
        st = { kind, len, h: H, b, curl: ease(seg(lt, 0.3, 2.0)), shrink: 0, t, bead: null,
          flame: seg(lt, 0.3, 0.5) * (1 - seg(lt, 2.0, 2.4)), ember: 0 };
      } else {
        hx = 46 + len - 6 - 10 + 56 * ease(seg(lt, 1.2, 1.6)); b = 10 * ease(seg(lt, 0, 0.5)) + 14 * seg(lt, 0.6, 2.8);
        const dropT = 2.2;
        const r = lt < dropT ? lerp(0, 8, ease(seg(lt, 0.6, 1.9))) : lerp(3, 6, ease(seg(lt, dropT, 2.6)));
        st = { kind, len, h: H, b, curl: 0, shrink: clamp01(lt / 0.5), t,
          bead: { r, solid: seg(lt, 2.7, 3.3) }, flame: seg(lt, 0.6, 0.8) * (1 - seg(lt, 2.6, 2.9)), ember: 0 };
        /* 熔滴落盤 */
        const fx = hx - len + b;
        if (lt > 1.9 && lt < dropT) {
          const k = seg(lt, 1.9, dropT);
          c.strokeStyle = 'rgba(242,180,90,0.85)'; c.lineWidth = 2;
          c.beginPath(); c.moveTo(fx - 2, hy + 6); c.lineTo(fx - 2, hy + 8 + 16 * k); c.stroke();
          meltBlob(c, fx - 2, hy + 10 + 16 * k, 5, 6.5, 0, t);
        } else if (lt >= dropT) {
          const fx0 = hx - len + 10 + 14 * seg(dropT, 0.6, 2.8) + 56 - 56 * 0; void fx0;
          const xd = (46 + len - 6 - 10 + 56) - len + 10 + 14 * seg(dropT, 0.6, 2.8) - 2;
          const dt = lt - dropT, y = Math.min(95, hy + 26 + 0.5 * 1500 * dt * dt);
          const landed = y >= 95;
          if (landed) hardBead(c, xd, 93, 6, 3.8, 0.4, 1 - seg(lt, dropT + 0.3, dropT + 1.1));
          else meltBlob(c, xd, y, 5, 6.5, 0, t);
        }
      }
      if (kind !== 'poly' || true) {
        const smA = kind === 'poly' ? st.flame : kind === 'wool' ? seg(lt, 0.4, 0.6) * (1 - seg(lt, 3.2, 3.6)) : st.flame * 0.8;
        const fx = hx - len + st.b;
        if (smA > 0.02 && kind === 'poly') sootSmoke(c, fx, hy - 10, t, smA, { n: 7, h: 64, spread: 10, r: 6 });
        else if (smA > 0.02) O3.smoke(c, fx, hy - 10, t, { a: smA * (kind === 'poly' ? 0.95 : 0.55), col: kind === 'poly' ? '#1c1d1f' : kind === 'wool' ? '#a39a8e' : '#cfd6d2', h: 60, spread: 10, r: kind === 'poly' ? 7 : 4, n: 7 });
      }
      fabric(c, hx, hy, st);
      O3.tweezers(c, hx - 10, hy, -0.42, 90, 3, 1);
      const fx = hx - len + st.b;
      if (st.flame > 0.02) {
        if (kind === 'cotton') {
          tongue(c, fx, hy + 4, 34, 11, t, 1, PAL.cotton, st.flame);
          tongue(c, fx + 9, hy - 6, 28, 9, t, 3, PAL.cotton, st.flame);
        } else tongue(c, fx - 2, hy - 4, 16, 6, t, 4, PAL[kind], st.flame);
      }
    });
    c.restore();
  }

  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O3.backdrop(c);
    O3.titlePill(c, fin(s, 4, 0, 0.4), L('鑑識破案總整理：氣味 ＋ 燃燒狀態 ＋ 灰燼觸感！', 'Burn-Test Summary: Flame + Odor + Residue!'), COL.yellow);
    const cards = [
      { kind: 'cotton', col: COL.green,
        h: L('棉・麻・嫘縈', 'Cotton · Linen · Rayon'), tag: L('成分：纖維素', 'Cellulose'),
        rows: [L('🔥 燃燒迅速・不捲縮', '🔥 Burns fast'), L('👃 燒紙味', '👃 Burning paper'), L('🤏 灰色粉末・易碎', '🤏 Gray powder')] },
      { kind: 'wool', col: COL.coral,
        h: L('蠶絲・羊毛', 'Silk · Wool'), tag: L('成分：蛋白質', 'Protein'),
        rows: [L('🔥 燒得慢・離火易熄', '🔥 Slow, goes out'), L('👃 燒焦羽毛／頭髮味', '👃 Burnt hair'), L('🤏 黑褐脆灰・一捏就碎', '🤏 Dark ash, crushes')] },
      { kind: 'poly', col: COL.teal,
        h: L('耐綸・聚酯纖維', 'Nylon · Polyester'), tag: L('石化合成聚合物', 'Petrochemical synthetic'),
        rows: [L('🔥 先熔化捲縮・冒黑煙', '🔥 Melts, black smoke'), L('👃 刺鼻塑膠味', '👃 Acrid plastic'), L('🤏 堅硬黑球・捏不碎', '🤏 Hard black bead')] }
    ];
    const CW = 296, CH = 380, CY = 90;
    cards.forEach((cd, i) => {
      const x0 = 18 + i * (CW + 18);
      const a = fin(s, 4, 0.25 + i * 0.35, 0.45);
      const dy = (1 - a) * 24;
      withA(c, a, () => {
        c.save(); c.translate(0, dy);
        O3.panel(c, x0, CY, CW, CH, { col: cd.col });
        P(c, 1, cd.h, x0 + CW / 2, CY + 30, cd.col, 22, 'center', false);
        T(c, 1, cd.tag, x0 + CW / 2, CY + 70, COL.yellow, 22, 'center', false);
        /* 迷你動畫盒 */
        const bx = x0 + 14, by = CY + 92;
        c.save();
        c.fillStyle = 'rgba(8,20,16,0.85)'; W5.rr(c, bx, by, CW - 28, 116, 12); c.fill();
        c.strokeStyle = W5.rgba(cd.col, 0.45); c.lineWidth = 1.6; c.stroke();
        W5.rr(c, bx, by, CW - 28, 116, 12); c.clip();
        const lt = u < 0.8 ? 0 : ((u - 0.8 + i * 0.0) % 4);
        miniScene(c, cd.kind, lt, t, bx, by);
        c.restore();
        /* 欄位依序點亮（同一列三卡同時，便於橫向比較） */
        cd.rows.forEach((str, r) => {
          const t0 = 1.6 + r * 1.4;
          const ra = fin(s, 4, t0, 0.4);
          const ry = CY + 244 + r * 46;
          const flash = seg(u, t0, t0 + 0.2) * (1 - seg(u, t0 + 0.25, t0 + 1.3));
          const breathe = 0.06 * (0.5 + 0.5 * Math.sin(t * 2.2 + r + i)) * seg(u, 6, 7);
          const ha = Math.max(flash * 0.35, breathe);
          if (ha > 0.01) {
            c.fillStyle = W5.rgba(cd.col, ha.toFixed(3));
            W5.rr(c, x0 + 10, ry - 19, CW - 20, 38, 10); c.fill();
          }
          T(c, Math.max(0.28, ra), str, x0 + 18, ry, ra > 0.5 ? (r === 0 ? COL.white : r === 1 ? COL.yellow : cd.col) : COL.dim, 22, 'left', false);
        });
        c.restore();
      });
    });
    O3.caption(c, fin(s, 4, 6.2, 0.5), L('記住：聞實驗氣味一律「用手輕輕搧聞」，絕對不可把鼻子湊到火上猛吸！', 'Always waft gently with your hand; never sniff right above a flame!'), COL.green);
  }

  W5.register('burnfib', {
    canvas: 'cvs-burnfib',
    steps: [11, 11, 11, 11],
    draw(c, s) {
      if (s.n >= 1 && s.n <= 3) drawBench(c, s, s.n);
      else drawStep4(c, s);
    }
  });
})();
