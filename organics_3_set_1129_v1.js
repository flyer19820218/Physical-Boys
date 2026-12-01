/* ==================================================================
   organics_3_set_1129_v1.js ｜ Tab 2-2：網狀聚合物（熱固性）（cvs-set，960×540）
   四步：1 立體網狀交聯結構（交聯鍵逐條釘上、像麵糊烤成餅乾）
         2 150°C 同台加熱（與 thermo 第 2 步同一套加熱板／溫度計／PE 熔化塌陷；美耐皿碗紋風不動、網被交聯鍵拉住）
         3 300°C 高溫碳化燒焦（碗由邊緣向中心焦黑起泡冒煙；鍵一條條斷開碎成碳顆粒）
         4 鏈狀 vs 網狀同步加熱對決（左熔流、右不動；條列文字依序點亮）
   draw 是時間的純函式：所有動態都由 s.u / s.t ＋ hash 解析式算出。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O3 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = O3.L, T = O3.T, P = O3.P, fin = O3.fin, fout = O3.fout, withA = O3.withA;

  const PINK = '#f472b6', PINK_HOT = '#ffd6ef', CHAIN = '#ffe066', NODE = '#4dd2ff', CHARC = '#3a2f28';

  /* 小星形閃光 */
  function sparkle(c, x, y, r, a, col) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    W5.glow(c, x, y, r * 1.8, col || '#fff2b0', 0.55);
    c.fillStyle = '#fff8d6';
    c.beginPath();
    for (let k = 0; k < 8; k++) {
      const rr = k % 2 ? r * 0.28 : r, an = k * Math.PI / 4 + 0.2;
      c.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr);
    }
    c.closePath(); c.fill();
    c.restore();
  }

  /* 斜向高光掃過（clip 由呼叫端設定） */
  function sheen(c, x0, y0, w, h, p, a) {
    const sx = lerp(x0 - w * 0.6, x0 + w * 1.3, p);
    const g = c.createLinearGradient(sx - 26, y0, sx + 26, y0 + h * 0.3);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, 'rgba(255,255,255,' + (a == null ? 0.38 : a) + ')');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(x0 - 10, y0 - 10, w + 20, h + 20);
  }

  /* ================================================================
     美耐皿碗（側視、略俯角）：o.soup 湯、o.char 由邊緣向中心燒焦、o.warm 微熱
     ================================================================ */
  function bowl(c, cx, botY, s, o) {
    o = o || {};
    const t = o.t || 0, ch = clamp01(o.char || 0);
    const RW = 64 * s, RH = 46 * s, rimY = botY - RH, ry = 11 * s, FW = 24 * s;
    c.save();
    c.fillStyle = 'rgba(7,16,13,0.42)';
    c.beginPath(); c.ellipse(cx, botY + 1, RW * 0.72, 4 * s + 1, 0, 0, TAU); c.fill();
    /* 圈足 */
    c.fillStyle = W5.mix('#d3dad6', '#2a221d', ch); c.strokeStyle = O3.INK; c.lineWidth = 1.8;
    W5.rr(c, cx - FW, botY - 7 * s, FW * 2, 7 * s, 2); c.fill(); c.stroke();
    /* 外壁 */
    const body = () => {
      c.beginPath();
      c.moveTo(cx - RW, rimY);
      c.bezierCurveTo(cx - RW, rimY + RH * 0.72, cx - FW - 12 * s, botY - 6 * s, cx - FW, botY - 6 * s);
      c.lineTo(cx + FW, botY - 6 * s);
      c.bezierCurveTo(cx + FW + 12 * s, botY - 6 * s, cx + RW, rimY + RH * 0.72, cx + RW, rimY);
      c.ellipse(cx, rimY, RW, ry, 0, 0, Math.PI);
      c.closePath();
    };
    const g = c.createLinearGradient(cx - RW, 0, cx + RW, 0);
    g.addColorStop(0, '#cfd7d3'); g.addColorStop(0.32, '#fbfaf3'); g.addColorStop(0.62, '#f1efe6'); g.addColorStop(1, '#b8c3be');
    c.fillStyle = g; body(); c.fill();
    c.save(); body(); c.clip();
    /* 藍色花紋帶 */
    const by = rimY + RH * 0.36;
    c.strokeStyle = '#3f74d6'; c.lineWidth = 2.6 * s + 0.6;
    c.beginPath(); c.moveTo(cx - RW, by - 4 * s); c.quadraticCurveTo(cx, by + 12 * s, cx + RW, by - 4 * s); c.stroke();
    c.lineWidth = 1.4 * s + 0.4;
    c.beginPath(); c.moveTo(cx - RW, by + 6 * s); c.quadraticCurveTo(cx, by + 22 * s, cx + RW, by + 6 * s); c.stroke();
    c.fillStyle = '#3f74d6';
    for (let k = -3; k <= 3; k++) {
      const fx = cx + k * RW * 0.26, fy = by + 5 * s + 8 * s * (1 - Math.pow(k / 3.6, 2));
      for (let q = 0; q < 4; q++) {
        c.beginPath(); c.ellipse(fx + Math.cos(q * Math.PI / 2) * 2.6 * s, fy + Math.sin(q * Math.PI / 2) * 2.6 * s, 1.8 * s + 0.4, 1.8 * s + 0.4, 0, 0, TAU); c.fill();
      }
    }
    /* 光澤：直條高光＋掃光 */
    c.fillStyle = 'rgba(255,255,255,0.55)';
    c.beginPath(); c.ellipse(cx - RW * 0.5, rimY + RH * 0.42, 4.5 * s, RH * 0.3, 0.32, 0, TAU); c.fill();
    if (o.sheen != null) sheen(c, cx - RW, rimY, RW * 2, RH, o.sheen, 0.4);
    /* 燒焦：由外緣向中心 */
    if (ch > 0.01) charOverlay(c, cx, rimY + RH * 0.45, RW * 1.12, ch);
    c.restore();
    c.strokeStyle = O3.INK; c.lineWidth = 2.2; body(); c.stroke();
    /* 碗口與內壁 */
    const gi = c.createLinearGradient(0, rimY - ry, 0, rimY + ry);
    gi.addColorStop(0, '#c6cfcb'); gi.addColorStop(1, '#eef1ec');
    c.fillStyle = gi;
    c.beginPath(); c.ellipse(cx, rimY, RW, ry, 0, 0, TAU); c.fill();
    if (o.soup) {
      c.save();
      c.beginPath(); c.ellipse(cx, rimY + 1.5 * s, RW * 0.88, ry * 0.72, 0, 0, TAU); c.clip();
      const gs = c.createLinearGradient(cx - RW, 0, cx + RW, 0);
      gs.addColorStop(0, '#c77a34'); gs.addColorStop(0.45, '#e9a45a'); gs.addColorStop(1, '#b86a2a');
      c.fillStyle = gs; c.fillRect(cx - RW, rimY - ry, RW * 2, ry * 2);
      /* 湯面微波 */
      const wk = 0.35 + 0.65 * (o.warm || 0);
      c.lineWidth = 1.3;
      for (let k = 0; k < 3; k++) {
        const f = ((t * 0.5 + k / 3) % 1 + 1) % 1;
        c.strokeStyle = 'rgba(255,236,200,' + (0.55 * wk * Math.sin(f * Math.PI)).toFixed(3) + ')';
        c.beginPath(); c.ellipse(cx + 6 * s * Math.sin(t * 0.7), rimY + 1.5 * s, RW * 0.85 * f + 1, ry * 0.65 * f + 0.5, 0, 0, TAU); c.stroke();
      }
      c.fillStyle = 'rgba(255,248,230,0.6)';
      c.beginPath(); c.ellipse(cx - RW * 0.35 + 4 * Math.sin(t * 1.1), rimY, RW * 0.18, ry * 0.18, 0, 0, TAU); c.fill();
      c.restore();
    } else {
      c.fillStyle = 'rgba(255,255,255,0.5)';
      c.beginPath(); c.ellipse(cx + RW * 0.3, rimY + ry * 0.2, RW * 0.22, ry * 0.25, 0, 0, TAU); c.fill();
    }
    if (ch > 0.01) {
      c.save(); c.beginPath(); c.ellipse(cx, rimY, RW, ry, 0, 0, TAU); c.clip();
      charOverlay(c, cx, rimY + ry * 0.4, RW * 1.05, ch);
      c.restore();
    }
    c.strokeStyle = O3.INK; c.lineWidth = 2;
    c.beginPath(); c.ellipse(cx, rimY, RW, ry, 0, 0, TAU); c.stroke();
    c.strokeStyle = W5.rgba('#ffffff', (0.7 * (1 - ch)).toFixed(3)); c.lineWidth = 1.2;
    c.beginPath(); c.ellipse(cx, rimY, RW - 2, ry - 1.5, 0, Math.PI * 1.05, Math.PI * 1.7); c.stroke();
    /* 起泡（燒焦前緣掃過後鼓起） */
    if (ch > 0.05) {
      for (let i = 0; i < 9; i++) {
        const th = 0.12 + 0.62 * hash(i * 3.7 + 1);
        const p = clamp01((ch - th) / 0.14);
        if (p <= 0) continue;
        const pop = clamp01((ch - th - 0.3) / 0.12);
        const bx = cx + (hash(i * 5.3) - 0.5) * RW * 1.5, byy = rimY + ry + (RH - ry - 8 * s) * (0.15 + 0.7 * hash(i * 9.1));
        const r = (2.2 + 2.6 * hash(i * 2.9)) * s * ease(p) * (1 + 0.08 * Math.sin(t * 4 + i)) * (1 - 0.45 * pop);
        c.fillStyle = pop > 0.5 ? 'rgba(20,14,10,0.85)' : '#4a3426';
        c.beginPath(); c.arc(bx, byy, r + 0.6, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(255,200,150,' + (0.45 * (1 - pop)).toFixed(3) + ')'; c.lineWidth = 1;
        c.beginPath(); c.arc(bx - r * 0.2, byy - r * 0.25, r * 0.6, Math.PI * 1.1, Math.PI * 1.7); c.stroke();
      }
    }
    c.restore();
  }

  function charOverlay(c, cx, cy, R, ch) {
    const inner = 1 - ch * 1.18;
    const a = clamp01(inner - 0.14), b = clamp01(inner), d = clamp01(inner + 0.16), e = clamp01(inner + 0.4);
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, R);
    g.addColorStop(0, 'rgba(176,128,74,' + (0.4 * ch).toFixed(3) + ')');
    g.addColorStop(a, 'rgba(150,96,48,' + (0.45 * ch).toFixed(3) + ')');
    g.addColorStop(b, 'rgba(140,84,38,0.72)');
    g.addColorStop(d, 'rgba(72,46,30,0.93)');
    g.addColorStop(e, 'rgba(38,31,27,0.97)');
    g.addColorStop(1, 'rgba(30,25,22,0.99)');
    c.fillStyle = g; c.fillRect(cx - R * 1.2, cy - R * 1.2, R * 2.4, R * 2.4);
  }

  /* ================================================================
     加熱板（與 thermo 第 2 步同一畫法，便於兩頁對照）
     ================================================================ */
  function hotPlate(c, cx, botY, tempC, hotK, knobK, t) {
    const hk = clamp01(hotK);
    if (hotK > 0.05) W5.glow(c, cx, botY - 86, 190, '#ff6b3d', Math.min(0.42, 0.28 * hotK));
    c.save();
    c.fillStyle = 'rgba(7,16,13,0.45)';
    c.beginPath(); c.ellipse(cx, botY + 1, 176, 8, 0, 0, TAU); c.fill();
    const bg = c.createLinearGradient(0, botY - 66, 0, botY - 2);
    bg.addColorStop(0, '#eef3f1'); bg.addColorStop(1, '#b9c6c2');
    c.fillStyle = bg; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
    W5.rr(c, cx - 170, botY - 66, 340, 62, 12); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; W5.rr(c, cx - 162, botY - 62, 324, 5, 3); c.fill();
    const hp = c.createLinearGradient(cx - 154, 0, cx + 154, 0);
    const hc = O3.mixHex('#4a5658', '#e0482b', hk), hc2 = O3.mixHex('#5d6b6e', '#ff7a3d', hk);
    hp.addColorStop(0, hc); hp.addColorStop(0.5, hc2); hp.addColorStop(1, hc);
    c.fillStyle = hp; c.strokeStyle = O3.INK;
    W5.rr(c, cx - 154, botY - 76, 308, 12, 4); c.fill(); c.stroke();
    c.fillStyle = '#152520'; W5.rr(c, cx - 150, botY - 54, 124, 38, 7); c.fill();
    W5.label(c, Math.round(tempC) + ' °C', cx - 88, botY - 35, hk > 0.2 ? COL.coral : COL.teal, 24, 'center', true);
    W5.glow(c, cx + 40, botY - 35, 14, '#ff4d4d', 0.6 * hk * (0.75 + 0.25 * Math.sin(t * 5)));
    W5.ball(c, cx + 40, botY - 35, 5, hk > 0.05 ? '#ff4d4d' : '#6a7a76');
    const kx = cx + 110, ky = botY - 35, ka = lerp(-2.4, 0.9, knobK);
    W5.ball(c, kx, ky, 17, '#3c4a4c');
    c.strokeStyle = O3.INK; c.lineWidth = 2; c.beginPath(); c.arc(kx, ky, 17, 0, TAU); c.stroke();
    c.strokeStyle = '#ffe066'; c.lineWidth = 3.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(kx, ky); c.lineTo(kx + Math.cos(ka) * 13, ky + Math.sin(ka) * 13); c.stroke();
    const pg = c.createLinearGradient(0, botY - 88, 0, botY - 76);
    pg.addColorStop(0, '#dfe7e9'); pg.addColorStop(1, '#8f9c9f');
    c.fillStyle = pg; c.strokeStyle = '#435053'; c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(cx - 134, botY - 88); c.lineTo(cx - 124, botY - 76);
    c.lineTo(cx + 124, botY - 76); c.lineTo(cx + 134, botY - 88);
    c.closePath(); c.fill(); c.stroke();
    c.restore();
  }

  /* PE 膜團輪廓（同 thermo：皺皺固態團 → 塌陷攤平；hwMax 控制攤開寬度） */
  function peBlobPts(px, py, meltK, t, hw0, hwMax, h0) {
    const hw = lerp(hw0 || 44, hwMax || 84, meltK) + 3 * meltK * Math.sin(t * 0.9);
    const H = lerp(h0 || 40, (h0 || 40) * 0.27, meltK);
    const cr = 1 - ease(seg(meltK, 0, 0.75));
    const ex = lerp(2, 6, meltK), ey = lerp(0.62, 0.32, meltK);
    const pts = [], N = 22;
    for (let j = 0; j <= N; j++) {
      const xf = -1 + 2 * j / N;
      const prof = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(xf), ex)), ey);
      const bump = cr * (0.28 * Math.sin(xf * 7 + 1.3) + 0.18 * Math.sin(xf * 13 + 0.4) + 0.1 * Math.sin(xf * 21));
      const rip = meltK * 1.4 * Math.sin(xf * 9 - t * 3.2);
      pts.push({ x: px + xf * hw, y: py - H * prof * (1 + bump) - rip * prof });
    }
    pts.push({ x: px + hw + 2, y: py + 1 });
    pts.push({ x: px - hw - 2, y: py + 1 });
    return pts;
  }

  /* 焦黑煙（同 burnfib 第 3 步的黑煙畫法；w(i) 讓煙量隨進度逐顆加入，不改變相位） */
  function sootSmoke(c, x0, y0, t, a, o) {
    o = o || {};
    if (a <= 0.02) return;
    const n = o.n || 12, h = o.h || 150, sp = o.spread || 26, r0 = o.r || 10, dens = o.dens == null ? 1 : o.dens;
    c.save();
    for (let i = 0; i < n; i++) {
      const wi = clamp01(dens * n - i);
      if (wi <= 0.02) continue;
      const p = ((t * (o.speed || 0.38) + hash(i * 2.3 + 0.7) + i / n) % 1 + 1) % 1;
      const al = a * wi * Math.sin(p * Math.PI);
      if (al <= 0.02) continue;
      const px = x0 + (hash(i * 4.1) - 0.5) * 30 + Math.sin(p * 4.6 + i * 1.9) * sp * p + 14 * p, py = y0 - p * h;
      const pr = r0 * (0.6 + 1.6 * p);
      const g = c.createRadialGradient(px - pr * 0.3, py - pr * 0.3, pr * 0.1, px, py, pr);
      g.addColorStop(0, 'rgba(92,88,84,' + (0.8 * al).toFixed(3) + ')');
      g.addColorStop(0.7, 'rgba(44,42,42,' + (0.75 * al).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(44,42,42,0)');
      c.fillStyle = g; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(160,156,150,' + (0.22 * al).toFixed(3) + ')'; c.lineWidth = 1.2;
      c.beginPath(); c.arc(px, py, pr * 0.72, Math.PI * 1.05, Math.PI * 1.75); c.stroke();
    }
    c.restore();
  }

  /* 碳顆粒（不規則黑褐小塊） */
  function carbonBit(c, x, y, r, seed, ember) {
    c.save(); c.translate(x, y);
    if (ember > 0.02) W5.glow(c, 0, 0, r * 3, '#ff7a3d', 0.55 * ember);
    c.beginPath();
    for (let i = 0; i < 7; i++) {
      const an = i / 7 * TAU, rr = r * (0.75 + 0.35 * hash(seed + i * 1.7));
      i ? c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : c.moveTo(Math.cos(an) * rr, Math.sin(an) * rr);
    }
    c.closePath();
    c.fillStyle = ember > 0.3 ? '#6a3a22' : '#3a2f28'; c.fill();
    c.strokeStyle = '#1a1411'; c.lineWidth = 1; c.stroke();
    c.fillStyle = 'rgba(200,190,180,0.35)';
    c.beginPath(); c.arc(-r * 0.3, -r * 0.3, r * 0.3, 0, TAU); c.fill();
    c.restore();
  }

  /* ================================================================
     立體網狀聚合物（放大鏡內）：前層 5 條長鏈＋後層 4 條長鏈（錯半格、較暗）
     交聯鍵：前層相鄰鏈之間（直）＋後層到前層（斜，表示立體）
     ================================================================ */
  const NCOL = [-110, -66, -22, 22, 66, 110];
  const FROWS = [-88, -44, 0, 44, 88];
  const BROWS = [-66, -22, 22, 66];
  const LINKS = [];
  (function () {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) if ((i + j) % 2 === 0) LINKS.push({ a: ['f', j, i], b: ['f', j + 1, i], depth: false });
    for (let k = 0; k < 4; k++) for (let i = 0; i < 5; i++) if ((i + k) % 3 === 1) LINKS.push({ a: ['b', k, i], b: ['f', k + 1, i + 1], depth: true });
    /* 釘上順序：前層直鍵先（打散），再斜向立體鍵 */
    const fr = LINKS.filter(l => !l.depth), dp = LINKS.filter(l => l.depth);
    const sh = arr => arr.map((l, i) => ({ l, h: hash(i * 3.17 + 0.4) })).sort((p, q) => p.h - q.h).map(p => p.l);
    const order = sh(fr).concat(sh(dp));
    order.forEach((l, r) => { l.rank = r; });
    LINKS.forEach((l, i) => { l.brk = 0.08 + 0.84 * hash(i * 5.71 + 2.2); });
  })();
  const NL = LINKS.length;

  /* 幾何：P = { cx, cy, t, amp(layer,j), vib, enter(layer,j) } */
  function rowY(P, layer, j, x) {
    const base = layer === 'f' ? FROWS[j] : BROWS[j];
    const ph = (layer === 'f' ? 0 : 2.4) + j * 1.9, t = P.t;
    const amp = P.amp ? P.amp(layer, j) : 2;
    const v = P.vib || 0;
    return P.cy + base
      + amp * (Math.sin(x * 0.05 + ph + t * 1.6) + 0.4 * Math.sin(x * 0.11 - t * 2.3 + j))
      + v * (6.5 * Math.sin(t * 9.5 + (j % 2) * Math.PI + (layer === 'f' ? 0 : 1.6) + 0.3 * j) + 3 * Math.sin(t * (8.3 + j * 0.7) + x * 0.07 + j * 2.1 + ph) + 1.5 * Math.sin(t * 13.7 + x * 0.13 + j + ph));
  }
  function rowX(P, layer, j, x) {
    const v = P.vib || 0;
    return P.cx + x + (P.enter ? P.enter(layer, j) : 0) + v * 2.6 * Math.sin(P.t * 11 + j * 1.3 + x * 0.05 + (layer === 'f' ? 0 : 1));
  }
  function nodeXY(P, ref) {
    const layer = ref[0], j = ref[1], i = ref[2];
    const x = layer === 'f' ? NCOL[i] : NCOL[i] + 22;
    return { x: rowX(P, layer, j, x), y: rowY(P, layer, j, x) };
  }
  function chainPts(P, layer, j, xa, xb) {
    const pts = [];
    for (let x = xa; x <= xb + 0.1; x += 7) pts.push({ x: rowX(P, layer, j, x), y: rowY(P, layer, j, x) });
    if (pts.length && pts[pts.length - 1].x < rowX(P, layer, j, xb) - 0.5) pts.push({ x: rowX(P, layer, j, xb), y: rowY(P, layer, j, xb) });
    return pts;
  }
  function chainStyle(layer, charK) {
    const front = layer === 'f';
    return {
      col: O3.mixHex(front ? CHAIN : '#c9b45e', front ? '#5a4a3c' : '#4a3d34', charK),
      lw: front ? 5 : 3.6,
      a: front ? 1 : 0.55,
      node: O3.mixHex(front ? NODE : '#6aa7c0', '#2c2520', charK),
      nr: front ? 5.6 : 4.2
    };
  }
  /* 交聯鍵：k 生長（中點向兩端）、flash 閃光、heat 0..1 受熱繃緊發亮、brk 斷開後收縮 */
  function drawLink(c, p, q, o) {
    const k = o.k == null ? 1 : clamp01(o.k);
    if (k <= 0.02) return;
    const depth = !!o.depth, a = (o.a == null ? 1 : o.a) * (depth ? 0.8 : 1);
    const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
    const rest = depth ? 31 : 44, len = Math.hypot(q.x - p.x, q.y - p.y);
    const str = clamp01((len - rest) / 14);
    const hot = clamp01(o.heat || 0);
    const charK = clamp01(o.charK || 0);
    let col = O3.mixHex(PINK, PINK_HOT, clamp01(hot * (0.45 + 0.55 * str)));
    col = O3.mixHex(col, '#4a3d34', charK);
    const lw = (depth ? 3.4 : 4.4) * (1 - 0.3 * str * hot);
    c.save(); c.globalAlpha *= a; c.lineCap = 'round';
    const brk = clamp01(o.brk || 0);
    if (brk > 0) {
      /* 斷開：兩截殘段往各自節點縮回並淡出 */
      const rem = 0.5 * (1 - ease(brk)) * 0.8;
      c.globalAlpha *= 1 - brk;
      [[p, q], [q, p]].forEach(([s0, s1]) => {
        const ex = lerp(s0.x, s1.x, rem), ey = lerp(s0.y, s1.y, rem);
        c.strokeStyle = 'rgba(11,26,21,0.9)'; c.lineWidth = lw + 3;
        c.beginPath(); c.moveTo(s0.x, s0.y); c.lineTo(ex, ey); c.stroke();
        c.strokeStyle = col; c.lineWidth = lw;
        c.beginPath(); c.moveTo(s0.x, s0.y); c.lineTo(ex, ey); c.stroke();
      });
      c.restore();
      return;
    }
    const e = ease(k);
    const x0 = lerp(mx, p.x, e), y0 = lerp(my, p.y, e), x1 = lerp(mx, q.x, e), y1 = lerp(my, q.y, e);
    if (hot > 0.05) W5.glow(c, mx, my, 16 + 8 * str, '#ff8fcf', 0.35 * hot * (0.4 + 0.6 * str));
    c.strokeStyle = 'rgba(11,26,21,0.9)'; c.lineWidth = lw + 3;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = col; c.lineWidth = lw;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,' + (0.35 + 0.4 * hot * str).toFixed(3) + ')'; c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(lerp(x0, x1, 0.5), lerp(y0, y1, 0.5)); c.stroke();
    c.restore();
    if (o.flash > 0.02) { sparkle(c, p.x, p.y, 9, o.flash); sparkle(c, q.x, q.y, 9, o.flash); }
  }

  /* 完整網（第 1、2 步，第 4 步縮小版）：linkK(l) 每條鍵的生長量、flash(l) */
  function drawNet(c, P, o) {
    o = o || {};
    const rows = [];
    BROWS.forEach((_, k) => rows.push(['b', k]));
    const ch = o.charK || 0;
    /* 後層鏈 */
    BROWS.forEach((_, k) => {
      const st = chainStyle('b', ch), ea = P.enterA ? P.enterA('b', k) : 1;
      if (ea <= 0.02) return;
      O3.polymerChain(c, chainPts(P, 'b', k, -184, 184), st.col, st.lw, { a: st.a * ea });
    });
    /* 斜向立體鍵（在後層與前層之間） */
    LINKS.forEach(l => {
      if (!l.depth) return;
      drawLink(c, nodeXY(P, l.a), nodeXY(P, l.b), { depth: true, k: o.linkK ? o.linkK(l) : 1, flash: o.flash ? o.flash(l) : 0, heat: o.heat, charK: ch });
    });
    BROWS.forEach((_, k) => {
      const st = chainStyle('b', ch), ea = P.enterA ? P.enterA('b', k) : 1;
      if (ea <= 0.02) return;
      withA(c, st.a * ea, () => { for (let i = 0; i < 5; i++) { const n = nodeXY(P, ['b', k, i]); W5.ball(c, n.x, n.y, st.nr, st.node); } });
    });
    /* 前層直鍵 */
    LINKS.forEach(l => {
      if (l.depth) return;
      drawLink(c, nodeXY(P, l.a), nodeXY(P, l.b), { k: o.linkK ? o.linkK(l) : 1, flash: o.flash ? o.flash(l) : 0, heat: o.heat, charK: ch });
    });
    /* 前層鏈 */
    FROWS.forEach((_, j) => {
      const st = chainStyle('f', ch), ea = P.enterA ? P.enterA('f', j) : 1;
      if (ea <= 0.02) return;
      O3.polymerChain(c, chainPts(P, 'f', j, -184, 184), st.col, st.lw, { a: ea });
      withA(c, ea, () => { for (let i = 0; i < 6; i++) { const n = nodeXY(P, ['f', j, i]); W5.ball(c, n.x, n.y, st.nr, st.node); } });
    });
  }

  /* ================================================================
     第 1 步：交聯鍵逐條釘上；左上麵糊 → 烤成餅乾（同步）；美耐皿碗／輪胎／環氧樹脂
     ================================================================ */
  const PIN0 = 3.4, PIN1 = 7.2;
  const pinT = l => PIN0 + (PIN1 - PIN0) * l.rank / NL;

  function cookie(c, x, y, R, bake, t) {
    const wob = 1 - ease(seg(bake, 0, 0.75));
    const Rr = R * (0.92 + 0.1 * ease(bake));
    const pts = [];
    for (let i = 0; i < 28; i++) {
      const an = i / 28 * TAU;
      const r = Rr * (1 + wob * (0.07 * Math.sin(an * 3 + t * 2.2) + 0.05 * Math.sin(an * 5 - t * 3.1)) + 0.025 * Math.sin(an * 7 + 1.1));
      pts.push({ x: x + Math.cos(an) * r, y: y + Math.sin(an) * r * (0.62 + 0.06 * wob * Math.sin(t * 1.7)) });
    }
    const path = () => {
      c.beginPath();
      const n = pts.length, pl = pts[n - 1], p0 = pts[0];
      c.moveTo((pl.x + p0.x) / 2, (pl.y + p0.y) / 2);
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; c.quadraticCurveTo(p.x, p.y, (p.x + q.x) / 2, (p.y + q.y) / 2); }
      c.closePath();
    };
    c.save();
    c.fillStyle = 'rgba(7,16,13,0.4)';
    c.beginPath(); c.ellipse(x, y + Rr * 0.62 + 6, Rr * 0.9, 6, 0, 0, TAU); c.fill();
    /* 側面厚度 */
    c.save(); c.translate(0, 8);
    c.fillStyle = O3.mixHex('#d8c08a', '#9a5f28', bake); path(); c.fill();
    c.restore();
    const g = c.createRadialGradient(x - Rr * 0.25, y - Rr * 0.2, Rr * 0.1, x, y, Rr);
    g.addColorStop(0, O3.mixHex('#fbeec8', '#e7b066', bake));
    g.addColorStop(0.7, O3.mixHex('#f1dca6', '#c98a45', bake));
    g.addColorStop(1, O3.mixHex('#e3c98e', '#8f5523', bake));
    c.fillStyle = g; path(); c.fill();
    c.strokeStyle = O3.mixHex('#b89a5e', '#5e3517', bake); c.lineWidth = 2; path(); c.stroke();
    c.save(); path(); c.clip();
    /* 巧克力豆 */
    for (let i = 0; i < 7; i++) {
      const an = hash(i * 2.7) * TAU, rr = Rr * 0.7 * Math.sqrt(hash(i * 4.9));
      const bx = x + Math.cos(an) * rr, by = y + Math.sin(an) * rr * 0.62;
      c.fillStyle = O3.mixHex('#7a5236', '#4a2c1a', bake);
      c.beginPath(); c.ellipse(bx, by, 5.5, 4, an, 0, TAU); c.fill();
    }
    /* 生麵糊的濕亮反光 */
    c.fillStyle = 'rgba(255,255,255,' + (0.45 * wob).toFixed(3) + ')';
    c.beginPath(); c.ellipse(x - Rr * 0.35 + 3 * Math.sin(t * 2), y - Rr * 0.28, Rr * 0.22, Rr * 0.07, -0.2, 0, TAU); c.fill();
    /* 烤熟的裂紋 */
    const cr = ease(seg(bake, 0.55, 1));
    if (cr > 0.02) {
      c.strokeStyle = 'rgba(94,53,23,0.8)'; c.lineWidth = 1.6; c.lineCap = 'round';
      for (let i = 0; i < 5; i++) {
        const an = hash(i * 6.1 + 3) * TAU, r0 = Rr * 0.2, r1 = r0 + Rr * 0.45 * cr;
        c.beginPath();
        c.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0 * 0.62);
        c.quadraticCurveTo(x + Math.cos(an + 0.25) * (r0 + r1) / 2, y + Math.sin(an + 0.25) * (r0 + r1) / 2 * 0.62, x + Math.cos(an) * r1, y + Math.sin(an) * r1 * 0.62);
        c.stroke();
      }
    }
    if (bake > 0.95) sheen(c, x - Rr, y - Rr, Rr * 2, Rr * 2, ((t * 0.35) % 1.6) / 1.6, 0.3);
    c.restore();
    c.restore();
  }

  function ovenCoil(c, x, y, w, k, t) {
    c.save(); c.lineCap = 'round';
    if (k > 0.02) W5.glow(c, x, y - 4, w * 0.75, '#ff6b3d', 0.35 * k);
    c.strokeStyle = O3.mixHex('#55636a', '#ff5a2e', k); c.lineWidth = 4;
    c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const xx = x - w / 2 + w * i / 40;
      const yy = y + 4 * Math.sin(i * Math.PI / 2.5);
      i ? c.lineTo(xx, yy) : c.moveTo(xx, yy);
    }
    c.stroke();
    c.restore();
  }

  function tire(c, x, y, R, t) {
    c.save();
    c.fillStyle = 'rgba(7,16,13,0.45)';
    c.beginPath(); c.ellipse(x, y + R + 1, R * 0.85, 5, 0, 0, TAU); c.fill();
    /* 胎面花紋塊 */
    for (let i = 0; i < 26; i++) {
      const an = i / 26 * TAU;
      c.save(); c.translate(x + Math.cos(an) * (R - 2), y + Math.sin(an) * (R - 2)); c.rotate(an);
      c.fillStyle = '#2a3337'; W5.rr(c, -3, -5.5, 8, 11, 2); c.fill();
      c.restore();
    }
    const g = c.createRadialGradient(x - R * 0.3, y - R * 0.35, R * 0.2, x, y, R);
    g.addColorStop(0, '#46525a'); g.addColorStop(0.6, '#2a3236'); g.addColorStop(1, '#1a2226');
    c.fillStyle = g; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
    c.beginPath(); c.arc(x, y, R - 4, 0, TAU); c.fill(); c.stroke();
    /* 胎側字紋 */
    c.strokeStyle = 'rgba(160,176,184,0.35)'; c.lineWidth = 1.4;
    c.beginPath(); c.arc(x, y, R * 0.72, 0, TAU); c.stroke();
    /* 輪框 */
    const rg = c.createRadialGradient(x - 6, y - 6, 2, x, y, R * 0.5);
    rg.addColorStop(0, '#f2f6f7'); rg.addColorStop(0.7, '#a9b6bb'); rg.addColorStop(1, '#6e7c82');
    c.fillStyle = rg; c.beginPath(); c.arc(x, y, R * 0.5, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#4c595e';
    for (let i = 0; i < 5; i++) {
      const an = i / 5 * TAU - Math.PI / 2;
      c.beginPath(); c.arc(x + Math.cos(an) * R * 0.27, y + Math.sin(an) * R * 0.27, 2.8, 0, TAU); c.fill();
    }
    W5.ball(c, x, y, 5, '#cfd8db');
    /* 移動的弧形反光 */
    const sp = ((t * 0.32) % 1) * TAU;
    c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.arc(x, y, R * 0.86, Math.PI * 1.1, Math.PI * 1.45); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,' + (0.3 * Math.max(0, Math.sin(sp))).toFixed(3) + ')';
    c.beginPath(); c.arc(x, y, R * 0.6, sp, sp + 0.5); c.stroke();
    c.restore();
  }

  function epoxy(c, x, botY, t) {
    /* 雙管 AB 膠針筒（平放）：琥珀樹脂＋透明硬化劑 */
    c.save();
    c.fillStyle = 'rgba(7,16,13,0.45)';
    c.beginPath(); c.ellipse(x, botY + 1, 52, 4, 0, 0, TAU); c.fill();
    const y1 = botY - 30, y2 = botY - 15;
    [[y1, '#e0a040'], [y2, '#dfe9e6']].forEach(([yy, liq]) => {
      c.fillStyle = 'rgba(220,240,248,0.22)'; c.strokeStyle = 'rgba(225,246,255,0.85)'; c.lineWidth = 2;
      W5.rr(c, x - 44, yy - 7, 74, 14, 5); c.fill(); c.stroke();
      c.fillStyle = W5.rgba(liq, 0.85); W5.rr(c, x - 40, yy - 4.5, 60, 9, 3.5); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(x - 38, yy - 4, 52, 1.6);
    });
    /* 推桿 */
    c.fillStyle = '#9aa8ad'; c.strokeStyle = O3.INK; c.lineWidth = 1.6;
    W5.rr(c, x - 60, y1 - 9, 8, y2 - y1 + 18, 2); c.fill(); c.stroke();
    c.fillRect(x - 52, y1 - 1.5, 10, 3); c.fillRect(x - 52, y2 - 1.5, 10, 3);
    /* 混合嘴 */
    c.fillStyle = '#e8eef0';
    c.beginPath(); c.moveTo(x + 30, y1 - 7); c.lineTo(x + 30, y2 + 7); c.lineTo(x + 56, (y1 + y2) / 2 + 2); c.lineTo(x + 56, (y1 + y2) / 2 - 2); c.closePath(); c.fill(); c.stroke();
    const dp = (t * 0.4) % 1;
    c.fillStyle = 'rgba(224,160,64,' + (0.9 * Math.sin(dp * Math.PI)).toFixed(3) + ')';
    c.beginPath(); c.arc(x + 58 + 2 * dp, (y1 + y2) / 2 + 6 * dp, 2.6, 0, TAU); c.fill();
    c.restore();
  }

  function drawStep1(c, s) {
    O3.backdrop(c, { bench: 448 });
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 1, 0, 0.4), L('網狀聚合物（熱固性）：分子間有立體交聯鍵，像烤熟的餅乾', 'Network Polymers (Thermosets): 3D cross-links, like a baked cookie'), COL.pink);

    /* 釘鍵進度（0..1）：同時驅動麵糊烘烤 */
    const pinK = clamp01((u - PIN0) / (PIN1 - PIN0 + 0.3));
    const bake = ease(seg(u, PIN0 - 0.2, PIN1 + 0.3));

    /* 左上：餅乾比喻 */
    const aCk = fin(s, 1, 0.5, 0.6);
    withA(c, aCk, () => {
      const cx = 200, cy = 222;
      /* 烤盤 */
      c.fillStyle = '#8e9a9e'; c.strokeStyle = O3.INK; c.lineWidth = 2;
      W5.rr(c, cx - 118, cy + 44, 236, 10, 4); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(cx - 112, cy + 45.5, 224, 2);
      const coilK = seg(u, PIN0 - 0.4, PIN0 + 0.4) * (1 - 0.35 * seg(u, PIN1 + 0.3, PIN1 + 1.2));
      ovenCoil(c, cx, cy + 66, 220, coilK * (0.85 + 0.15 * Math.sin(t * 6)), t);
      O3.thermoHeatWaves(c, cx - 100, cx + 100, cy + 40, 90, t, coilK * 0.8, { n: 5 });
      cookie(c, cx, cy + 6, 70, bake, t);
    });
    const dA = aCk * (1 - seg(bake, 0.45, 0.6)), bA = seg(bake, 0.6, 0.75);
    P(c, dA, L('生麵糊：軟軟的、會變形', 'Raw dough: soft, shapeless'), 200, 128, COL.white, 22, 'center', false, 330);
    P(c, bA, L('烤熟的餅乾：硬、定型了', 'Baked cookie: hard & set'), 200, 128, COL.yellow, 22, 'center', false, 330);

    /* 下方：美耐皿碗、輪胎、環氧樹脂 */
    const aObj = fin(s, 1, 0.3, 0.6);
    const shp = ((u * 0.3) % 1.4) / 1.4;
    withA(c, aObj, () => {
      bowl(c, 98, 446, 0.92, { t, sheen: shp });
      tire(c, 262, 402, 44, t);
      epoxy(c, 400, 446, t);
    });
    T(c, aObj, L('美耐皿碗', 'Melamine'), 98, 468, COL.white, 22, 'center', false, 150);
    T(c, aObj, L('輪胎', 'Tire'), 262, 468, COL.white, 22, 'center', false, 120);
    T(c, aObj, L('環氧樹脂', 'Epoxy'), 404, 468, COL.white, 22, 'center', false, 130);

    /* 右：放大鏡——先有平行長鏈，再一條條釘上交聯鍵 */
    const LX = 676, LY = 250;
    const enterK = (layer, j) => ease(seg(u, 1.1 + (layer === 'f' ? j * 0.32 : 0.16 + j * 0.32), 1.9 + (layer === 'f' ? j * 0.32 : 0.16 + j * 0.32)));
    const rowPin = (layer, j) => {
      let n = 0, d = 0;
      LINKS.forEach(l => {
        if ((l.a[0] === layer && l.a[1] === j) || (l.b[0] === layer && l.b[1] === j)) { n++; d += clamp01((u - pinT(l)) / 0.3); }
      });
      return n ? d / n : 0;
    };
    const Pn = {
      cx: LX, cy: LY, t,
      amp: (layer, j) => lerp(11, 1.2, ease(rowPin(layer, j))),
      enter: (layer, j) => -(1 - enterK(layer, j)) * 320,
      enterA: (layer, j) => enterK(layer, j),
      /* 全部釘好後：整張網一起輕輕呼吸（剛體），不再各自扭動 */
      vib: 0
    };
    const rigid = ease(seg(u, PIN1 + 0.2, PIN1 + 1.0));
    O3.loupe(c, LX, LY, 140, fin(s, 1, 0.8, 0.6), cc => {
      cc.save();
      const br = rigid * (1 + 0.012 * Math.sin(t * 2.2));
      cc.translate(LX, LY); cc.scale(1.12 * (rigid ? br : 1), 1.12 * (rigid ? br : 1)); cc.rotate(rigid * 0.012 * Math.sin(t * 1.3)); cc.translate(-LX, -LY);
      drawNet(cc, Pn, {
        linkK: l => clamp01((u - pinT(l)) / 0.25),
        flash: l => { const d = u - pinT(l) - 0.22; return d > 0 && d < 0.45 ? 1 - d / 0.45 : 0; },
        heat: 0
      });
      /* 全部釘好後：亮光沿交聯鍵依序巡行（表示整張網連成一體） */
      if (rigid > 0.02) {
        const ph = (t * 0.9) % 1;
        LINKS.forEach(l => {
          const p = nodeXY(Pn, l.a), q = nodeXY(Pn, l.b);
          const d = ((l.rank / NL - ph) % 1 + 1) % 1;
          const a = rigid * Math.max(0, 1 - d * 6);
          if (a > 0.02) W5.glow(cc, (p.x + q.x) / 2, (p.y + q.y) / 2, 16, '#ff9fd8', 0.7 * a);
        });
      }
      cc.restore();
    }, { from: [126, 404], rim: COL.pink });

    const ph1 = fin(s, 1, 1.4, 0.4) * fout(s, 1, 3.2, 0.3);
    const ph2 = fin(s, 1, 3.5, 0.4) * fout(s, 1, PIN1 + 0.3, 0.3);
    P(c, ph1, L('先有一條條長鏈（還會扭動）', 'First: long chains (still wriggling)'), LX, 424, COL.yellow, 22, 'center', false, 480);
    P(c, ph2, L('交聯鍵一條條釘上去！', 'Cross-links lock on one by one!'), LX, 424, COL.pink, 22, 'center', false, 480);
    P(c, fin(s, 1, PIN1 + 0.6, 0.5), L('交聯鍵把分子綁成立體網，牢牢鎖死！', 'Cross-links lock a rigid 3D net!'), LX, 424, COL.pink, 22, 'center', false, 500);
    O3.caption(c, fin(s, 1, 8.6, 0.5), L('常見熱固性聚合物：美耐皿（尿素／三聚氰胺樹脂）、環氧樹脂、輪胎！', 'Common thermosets: melamine/urea resins, epoxy, and tires!'), COL.yellow);
  }

  /* ================================================================
     第 2 步：150°C 同台加熱（節奏與 thermo 第 2 步一致）
     ================================================================ */
  const SX = x => 240 + (x - 256) * 1.25, SY = y => 448 + (y - 448) * 1.25;

  function tempLabels(c, a, x, yTop, yBot, tw, ks, labs) {
    const br = tw * 0.95, yb = yBot - br, y0 = yb - br - 6, y1 = yTop + tw / 2 + 4;
    ks.forEach((k, i) => T(c, a, labs[i], x + tw / 2 + 22, lerp(y0, y1, k), COL.yellow, 22, 'left', true));
  }

  function drawStep2(c, s) {
    O3.backdrop(c, { bench: 448 });
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 2, 0, 0.4), L('150°C 同台加熱：PE 保鮮膜熔成一灘，美耐皿碗完全不熔化！', 'At 150 °C: PE film melts flat, the melamine bowl does not!'), COL.yellow);

    const knobK = ease(seg(u, 0.6, 1.2));
    const heatK = clamp01((u - 1.0) / 5.4);
    const hk = heatK < 1 ? heatK * (2 - heatK) * 0.5 + heatK * 0.5 : 1;
    const temp = 25 + 125 * hk + (hk >= 1 ? 0.4 * Math.sin(t * 2) : 0);
    const meltK = ease(seg(u, 3.8, 7.8));

    c.save(); c.translate(240, 448); c.scale(1.25, 1.25); c.translate(-256, -448);
    hotPlate(c, 256, 448, temp, hk, knobK, t);
    O3.thermoHeatWaves(c, 120, 400, 352, 130, t, hk, { n: 8 });
    const px = 194 - 4 * meltK, py = 361;
    O3.thermoMelt(c, peBlobPts(px, py, meltK, t, 42, 74, 38), {
      solid: lerp(0.55, 0, meltK), meltCol: '#d4f1fb', solidCol: '#eef5f6',
      wrinkle: 1 - ease(seg(meltK, 0, 0.7)), seed: 3,
      rippleK: ease(seg(meltK, 0.55, 1)), ripple: t, shine: 0.5 + 0.4 * Math.sin(t * 0.9)
    });
    /* 美耐皿碗：微熱（淡橘光）但外形完全不變 */
    W5.glow(c, 338, 340, 60, '#ff9a5a', 0.18 * hk * (0.8 + 0.2 * Math.sin(t * 3)));
    bowl(c, 338, 361, 0.78, { soup: true, t, warm: hk, sheen: ((u * 0.3) % 1.4) / 1.4 });
    c.restore();
    /* 熱湯冒蒸氣 */
    O3.smoke(c, SX(338), SY(323), t, { a: 0.25 + 0.5 * hk, col: '#e6efeb', h: 70, spread: 14, r: 6, n: 7, speed: 0.5 });

    const solidA = fin(s, 2, 0.5, 0.5) * (1 - seg(meltK, 0.42, 0.52));
    const liqA = seg(meltK, 0.52, 0.62);
    P(c, solidA, L('PE 保鮮膜', 'PE film'), SX(194), 258, COL.white, 22, 'center', false, 190);
    P(c, liqA, L('熔成一灘', 'Melts flat'), SX(194), 258, COL.coral, 22, 'center', false, 190);
    const bwA = fin(s, 2, 0.5, 0.5) * (1 - seg(meltK, 0.42, 0.52));
    const bw2 = seg(meltK, 0.52, 0.62);
    P(c, bwA, L('美耐皿碗（裝熱湯）', 'Melamine bowl'), SX(338), 200, COL.white, 22, 'center', false, 240);
    const rB = P(c, bw2, L('美耐皿：不變形！', 'Melamine: no change!'), SX(338) - 10, 200, COL.yellow, 22, 'center', false, 290);
    if (rB) O3.okBadge(c, rB.x + rB.w + 20, 200, 15, true, seg(meltK, 0.6, 0.75));

    /* 放大鏡：節點劇烈熱振動，交聯鍵被拉長、轉亮，但沒斷 */
    const LX = 652, LY = 250;
    const Pn = { cx: LX, cy: LY, t, amp: () => 1.2, vib: 0.15 + 1.05 * hk };
    O3.loupe(c, LX, LY, 136, fin(s, 2, 0.2, 0.5), cc => {
      drawNet(cc, Pn, { heat: hk });
    }, { from: [SX(360), SY(330)], rim: COL.yellow });

    const tk = temp / 170;
    O3.thermoThermometer(c, 868, 136, 382, tk, { hot: hk, marks: [150 / 170], a: fin(s, 2, 0.3, 0.5) });
    T(c, fin(s, 2, 0.3, 0.5), Math.round(temp) + '°C', 868, 106, hk > 0.2 ? COL.coral : COL.teal, 24, 'center', true);
    tempLabels(c, fin(s, 2, 0.3, 0.5), 868, 136, 382, 18, [150 / 170], ['150']);

    P(c, fin(s, 2, 3.0, 0.4) * fout(s, 2, 5.6, 0.3), L('受熱：節點越抖越厲害…', 'Heat: the nodes shake harder…'), LX, 424, COL.coral, 22, 'center', false, 480);
    P(c, fin(s, 2, 5.9, 0.5), L('交聯鍵被拉長卻沒斷 ➔ 網被拉住', 'Links stretch but hold ➔ the net stays'), LX, 424, PINK, 22, 'center', false, 500);
    O3.caption(c, fin(s, 2, 8.2, 0.5), L('這就是美耐皿碗裝熱湯不會熔化變軟的原因（但仍不建議高溫微波）！', 'That is why a melamine bowl stays firm in hot soup!'), COL.teal);
  }

  /* ================================================================
     第 3 步：升到 300°C——碗由外緣焦黑；鍵一條條斷、碎成碳顆粒飄散
     ================================================================ */
  const BRK0 = 3.8, BRK1 = 8.2;
  /* 鏈段：每條鏈在節點之間的切點會斷 */
  function cutT(layer, j, b) { return BRK0 + (BRK1 - BRK0 - 0.4) * hash((layer === 'f' ? 11 : 37) + j * 7.3 + b * 3.9); }
  function rowSegs(layer) {
    /* 回傳 [x0,x1,cutLeftIdx,cutRightIdx,nodeX] */
    if (layer === 'f') {
      const b = [-184, -88, -44, 0, 44, 88, 184];
      return NCOL.map((nx, i) => [b[i], b[i + 1], i === 0 ? -1 : i - 1, i === 5 ? -1 : i, nx]);
    }
    const b = [-184, -66, -22, 22, 66, 184];
    return [0, 1, 2, 3, 4].map(i => [b[i], b[i + 1], i === 0 ? -1 : i - 1, i === 4 ? -1 : i, NCOL[i] + 22]);
  }

  function drawCharNet(cc, P, u, t, charK) {
    const sparks = [];
    const drawRow = (layer, j) => {
      const st = chainStyle(layer, charK);
      rowSegs(layer).forEach((sg, si) => {
        const [xa, xb, cl, cr, nx] = sg;
        const tl = cl < 0 ? -1 : cutT(layer, j, cl), tr = cr < 0 ? -1 : cutT(layer, j, cr);
        const crumble = Math.max(tl < 0 ? BRK0 + 1.2 : tl, tr < 0 ? BRK0 + 1.2 : tr) + 0.5;
        [[cl, tl, xa], [cr, tr, xb]].forEach(([ci, tc, xx]) => {
          if (ci >= 0 && xx === xa && u > tc && u < tc + 0.4) sparks.push({ x: rowX(P, layer, j, xx), y: rowY(P, layer, j, xx), a: 1 - (u - tc) / 0.4 });
        });
        if (u < crumble) {
          const ga = cl >= 0 && u > tl ? 5 * clamp01((u - tl) / 0.3) : 0;
          const gb = cr >= 0 && u > tr ? 5 * clamp01((u - tr) / 0.3) : 0;
          const pts = chainPts(P, layer, j, xa + ga, xb - gb);
          const fade = 1 - clamp01((u - crumble + 0.3) / 0.3);
          O3.polymerChain(cc, pts, st.col, st.lw, { a: st.a * fade });
          const n = { x: rowX(P, layer, j, nx), y: rowY(P, layer, j, nx) };
          withA(cc, st.a * fade, () => W5.ball(cc, n.x, n.y, st.nr, st.node));
        }
        /* 碎成碳顆粒並飄散 */
        const dt = u - crumble + 0.3;
        if (dt > 0) {
          for (let q = 0; q < 3; q++) {
            const sd = (layer === 'f' ? 1 : 51) + j * 9.7 + si * 3.3 + q * 1.13;
            const fx = lerp(xa, xb, 0.2 + 0.3 * q);
            const bx = rowX(P, layer, j, Math.max(-150, Math.min(150, fx))), by = rowY(P, layer, j, fx);
            const vx = (hash(sd) - 0.5) * 26, vy = 9 + 12 * hash(sd + 0.5);
            const x = bx + vx * dt + 5 * Math.sin(t * 1.7 + sd);
            const y = by - vy * dt - 3 * dt * dt * 0.2 + 3 * Math.cos(t * 1.3 + sd);
            const r = (3.2 + 2.6 * hash(sd + 0.9)) * (layer === 'f' ? 1 : 0.8);
            withA(cc, clamp01(dt / 0.3) * (layer === 'f' ? 1 : 0.6), () => carbonBit(cc, x, y, r, sd, clamp01(1 - dt / 1.2)));
          }
        }
      });
    };
    BROWS.forEach((_, k) => drawRow('b', k));
    LINKS.forEach(l => {
      const bt = BRK0 + (BRK1 - BRK0 - 0.6) * l.brk;
      const p = nodeXY(P, l.a), q = nodeXY(P, l.b);
      const brk = clamp01((u - bt) / 0.7);
      if (brk >= 1) return;
      drawLink(cc, p, q, { depth: l.depth, heat: 1 - charK * 0.6, charK, brk });
      if (u > bt && u < bt + 0.45) sparks.push({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, a: 1 - (u - bt) / 0.45, big: true });
    });
    FROWS.forEach((_, j) => drawRow('f', j));
    sparks.forEach(sp => {
      sparkle(cc, sp.x, sp.y, sp.big ? 13 : 9, sp.a, '#ffb347');
      for (let k = 0; k < 4; k++) {
        const an = k * TAU / 4 + sp.x * 0.1, d = (1 - sp.a) * 16;
        withA(cc, sp.a, () => W5.ball(cc, sp.x + Math.cos(an) * d, sp.y + Math.sin(an) * d, 2.2, '#ffd27a'));
      }
    });
  }

  function drawStep3(c, s) {
    O3.backdrop(c, { bench: 448 });
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 3, 0, 0.4), L('升溫到 300°C 極限高溫：不會熔化，直接斷鍵碳化燒焦！', 'At 300 °C: never melts — bonds break and it chars!'), COL.coral);

    const rise = ease(seg(u, 0.8, 5.2));
    const temp = 150 + 150 * rise + (rise >= 1 ? 0.5 * Math.sin(t * 2.3) : 0);
    const knobK = 1 + 0.6 * ease(seg(u, 0.3, 0.9));
    const hk = 1 + 0.5 * rise;
    const charK = ease(seg(u, 3.8, 9.2));
    const hot250 = clamp01((temp - 250) / 40);

    c.save(); c.translate(240, 448); c.scale(1.25, 1.25); c.translate(-256, -448);
    hotPlate(c, 256, 448, temp, hk, knobK, t);
    O3.thermoHeatWaves(c, 120, 400, 352, 130, t, 0.6 + 0.4 * rise, { n: 9, col: '#ff8a5a' });
    /* 碗緣火紅餘燼 */
    if (charK > 0.05 && charK < 0.98) W5.glow(c, 256, 340, 70, '#ff6a2e', 0.22 * Math.sin(charK * Math.PI) * (0.8 + 0.2 * Math.sin(t * 9)));
    bowl(c, 256, 361, 1.0, { t, char: charK, sheen: charK < 0.2 ? ((u * 0.3) % 1.4) / 1.4 : null });
    c.restore();

    /* 煙：先淡灰、越來越濃黑 */
    const bx = SX(256), by = SY(312);
    O3.smoke(c, bx, by, t, { a: 0.55 * seg(u, 3.4, 5.0), col: '#a39a8e', h: 130, spread: 26, r: 8, n: 9, speed: 0.4 });
    sootSmoke(c, bx - 6, by + 2, t, 0.95, { dens: seg(u, 4.4, 9.0), n: 14, h: 170, spread: 30, r: 11, speed: 0.36 });

    P(c, fin(s, 3, 1.0, 0.4) * fout(s, 3, 5.0, 0.3), L('溫度一直升高，碗還是沒熔化', 'Hotter and hotter — still no melting'), 260, 118, COL.white, 22, 'center', false, 420);
    P(c, fin(s, 3, 5.3, 0.5), L('表面碳化燒焦・冒刺鼻煙', 'Chars black, acrid smoke'), 240, 118, COL.coral, 22, 'center', false, 380);

    /* 放大鏡：鍵一條條斷開，碎成碳顆粒飄散 */
    const LX = 652, LY = 250;
    const Pn = { cx: LX, cy: LY, t, amp: () => 1.2, vib: 1.2 + 0.6 * rise };
    O3.loupe(c, LX, LY, 136, 1, cc => {
      W5.glow(cc, LX, LY + 80, 160, '#ff5a2e', 0.18 * charK);
      drawCharNet(cc, Pn, u, t, charK);
    }, { from: [SX(280), SY(330)], rim: COL.coral });

    /* 溫度計：0～340 刻度，過 250°C 紅光外溢 */
    const TX = 868, TT = 136, TB = 382;
    if (hot250 > 0.02) {
      W5.glow(c, TX, TB - 18, 90, '#ff3d2e', 0.45 * hot250 * (0.8 + 0.2 * Math.sin(t * 5)));
      W5.glow(c, TX, lerp(TB - 40, TT + 12, temp / 340), 46, '#ff5a3d', 0.4 * hot250 * (0.75 + 0.25 * Math.sin(t * 6 + 1)));
    }
    O3.thermoThermometer(c, TX, TT, TB, temp / 340, { hot: 1, marks: [150 / 340, 300 / 340] });
    T(c, 1, Math.round(temp) + '°C', TX, 106, COL.coral, 24, 'center', true);
    tempLabels(c, 1, TX, TT, TB, 18, [150 / 340, 300 / 340], ['150', '300']);

    P(c, fin(s, 3, 3.9, 0.4) * fout(s, 3, 8.1, 0.3), L('鍵一條條斷開 ➔ 碎成碳', 'Bonds snap ➔ crumble into carbon'), LX, 424, COL.coral, 22, 'center', false, 480);
    O3.stamp(c, L('✕ 不會熔化・不可回收再製', '✕ Never melts · Not recyclable'), LX, 428, COL.coral, seg(u, 8.3, 8.8), 1, 22, 440);
    O3.caption(c, fin(s, 3, 9.0, 0.5), L('受熱不熔化、過熱只會碳化分解的性質稱為「熱固性」，無法加熱重塑回收！', 'Thermosets never melt — overheating chars them; they cannot be remolded!'), COL.coral);
  }

  /* ================================================================
     第 4 步：雙雄對決——同一塊加熱板溫度，左（鏈）熔流、右（網）抓緊不動
     ================================================================ */
  function miniPlate(c, cx, topY, w, hk, t) {
    c.save();
    if (hk > 0.05) W5.glow(c, cx, topY, w * 0.6, '#ff6b3d', 0.25 * hk);
    const bg = c.createLinearGradient(0, topY, 0, topY + 26);
    bg.addColorStop(0, '#e6ecea'); bg.addColorStop(1, '#a9b7b3');
    c.fillStyle = bg; c.strokeStyle = O3.INK; c.lineWidth = 2;
    W5.rr(c, cx - w / 2, topY + 6, w, 24, 7); c.fill(); c.stroke();
    const hc = O3.mixHex('#4a5658', '#e0482b', hk);
    c.fillStyle = hc; W5.rr(c, cx - w / 2 + 8, topY, w - 16, 8, 3); c.fill(); c.stroke();
    W5.glow(c, cx + w / 2 - 20, topY + 18, 9, '#ff4d4d', 0.6 * hk * (0.75 + 0.25 * Math.sin(t * 5)));
    W5.ball(c, cx + w / 2 - 20, topY + 18, 3.5, hk > 0.05 ? '#ff4d4d' : '#6a7a76');
    c.restore();
  }

  /* 迷你鏈場（左卡放大鏡）：melt 0..1 長鏈滑開 */
  function miniChains(c, cx, cy, t, vib, melt) {
    const cols = ['#ffe066', '#4dd2ff', '#33cc99', '#ff8040'];
    for (let i = 0; i < 4; i++) {
      const dir = i % 2 ? -1 : 1;
      const yc = cy - 42 + i * 28 + melt * 6 * Math.sin(t * 0.6 + i * 2);
      const xc = cx + dir * melt * (18 + 14 * Math.sin(t * 0.7 + i * 1.3));
      const pts = [];
      for (let s = -88; s <= 88; s += 6) {
        const ly = (4 + 4 * melt) * Math.sin(s * 0.06 + i * 1.7 + 0.5 * Math.sin(t * 0.5 + i))
          + (0.8 + 3 * vib) * Math.sin(s * 0.09 + t * (7 + i));
        pts.push({ x: xc + s, y: yc + ly + melt * 0.12 * s * Math.sin(t * 0.4 + i) });
      }
      O3.polymerChain(c, pts, cols[i], 4, { beads: true, beadStep: 3, beadR: 3.4 });
    }
  }

  function bullet(c, x, y, str, col, lit, now, w) {
    const k = clamp01(lit);
    if (k > 0.02) {
      c.save();
      c.fillStyle = W5.rgba(col, (0.1 + 0.12 * now).toFixed(3));
      W5.rr(c, x - 8, y - 17, w, 34, 9); c.fill();
      c.fillStyle = W5.rgba(col, 0.9); W5.rr(c, x - 8, y - 17, 4, 34, 2); c.fill();
      /* 點亮瞬間的掃光 */
      const sw = clamp01(lit * 1.4);
      if (sw < 1) {
        c.save(); W5.rr(c, x - 8, y - 17, w, 34, 9); c.clip();
        sheen(c, x - 8, y - 17, w, 34, sw, 0.5);
        c.restore();
      }
      c.restore();
    }
    T(c, 0.45 + 0.55 * k, str, x, y, k > 0.5 ? col : COL.dim, 22, 'left', false, w - 16);
  }

  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 4, 0, 0.4), L('必考雙雄對決：鏈狀（熱塑性） vs 網狀（熱固性）', 'Head-to-Head: Chain (Thermoplastic) vs Network (Thermoset)'), COL.yellow);

    const heat = clamp01((u - 1.3) / 4.0);
    const hk = heat < 1 ? heat * (2 - heat) * 0.5 + heat * 0.5 : 1;
    const temp = 25 + 125 * hk + (hk >= 1 ? 0.4 * Math.sin(t * 2) : 0);
    const meltK = ease(seg(u, 2.8, 6.0));

    const CY0 = 96, CH = 366;
    const cards = [
      { x: 20, col: COL.teal, title: L('鏈狀聚合物（熱塑性）', 'Chain (Thermoplastic)'), a: fin(s, 4, 0.3, 0.5) },
      { x: 516, col: PINK, title: L('網狀聚合物（熱固性）', 'Network (Thermoset)'), a: fin(s, 4, 0.5, 0.5) }
    ];
    cards.forEach(cd => {
      O3.panel(c, cd.x, CY0, 424, CH, { a: cd.a, col: cd.col });
      P(c, cd.a, cd.title, cd.x + 212, 128, cd.col, 23, 'center', false, 380);
    });

    /* ── 左卡演示：PE 塊熔化攤平；鏡內長鏈滑開 ── */
    withA(c, cards[0].a, () => {
      const pcx = 140, ptop = 262;
      miniPlate(c, pcx, ptop, 196, hk, t);
      O3.thermoHeatWaves(c, pcx - 80, pcx + 80, ptop - 6, 70, t, hk * 0.8, { n: 5 });
      c.save(); c.translate(pcx, ptop); c.scale(0.8, 0.8); c.translate(-pcx, -ptop);
      O3.thermoMelt(c, peBlobPts(pcx, ptop, meltK, t, 46, 96, 52), {
        solid: lerp(0.55, 0, meltK), meltCol: '#d4f1fb', solidCol: '#eef5f6',
        wrinkle: 1 - ease(seg(meltK, 0, 0.7)), seed: 5,
        rippleK: ease(seg(meltK, 0.55, 1)), ripple: t, shine: 0.5 + 0.4 * Math.sin(t * 0.9)
      });
      c.restore();
      O3.loupe(c, 344, 210, 64, 1, cc => {
        miniChains(cc, 344, 210, t, hk, meltK);
      }, { from: [pcx + 20, ptop - 14], rim: COL.teal, handle: false });
      /* 回收：熔化後可重新塑形（綠色循環箭頭） */
      const rc = seg(u, 6.6, 7.2);
      if (rc > 0.02) {
        withA(c, rc, () => {
          c.save(); c.translate(pcx, 200); c.rotate(t * 1.4);
          c.strokeStyle = COL.green; c.lineWidth = 4; c.lineCap = 'round';
          for (let k = 0; k < 3; k++) {
            const a0 = k * TAU / 3;
            c.beginPath(); c.arc(0, 0, 30, a0, a0 + 1.5); c.stroke();
            const ax = Math.cos(a0 + 1.5) * 30, ay = Math.sin(a0 + 1.5) * 30, ta = a0 + 1.5 + Math.PI / 2;
            c.fillStyle = COL.green; c.beginPath();
            c.moveTo(ax + Math.cos(ta) * 8, ay + Math.sin(ta) * 8);
            c.lineTo(ax + Math.cos(ta + 2.4) * 8, ay + Math.sin(ta + 2.4) * 8);
            c.lineTo(ax + Math.cos(ta - 2.4) * 8, ay + Math.sin(ta - 2.4) * 8);
            c.closePath(); c.fill();
          }
          c.restore();
        });
        O3.okBadge(c, pcx + 46, 170, 14, true, rc);
      }
    });

    /* ── 右卡演示：美耐皿碗不動；鏡內網抓緊 ── */
    withA(c, cards[1].a, () => {
      const pcx = 632, ptop = 262;
      miniPlate(c, pcx, ptop, 196, hk, t);
      O3.thermoHeatWaves(c, pcx - 80, pcx + 80, ptop - 6, 70, t, hk * 0.8, { n: 5 });
      bowl(c, pcx, ptop, 0.8, { t, sheen: ((u * 0.3) % 1.4) / 1.4 });
      const Pn = { cx: 840, cy: 210, t, amp: () => 1.2, vib: 0.1 + 0.8 * hk };
      O3.loupe(c, 840, 210, 64, 1, cc => {
        cc.save(); cc.translate(840, 210); cc.scale(0.55, 0.55); cc.translate(-840, -210);
        drawNet(cc, Pn, { heat: hk });
        cc.restore();
      }, { from: [pcx + 30, ptop - 24], rim: PINK, handle: false });
      const rc = seg(u, 6.6, 7.2);
      if (rc > 0.02) O3.okBadge(c, pcx + 50, 186, 14, false, rc);
    });

    /* ── 中央共用溫度計 ── */
    const aT = fin(s, 4, 0.9, 0.5);
    O3.thermoThermometer(c, 480, 150, 300, temp / 170, { hot: hk, w: 14, marks: [150 / 170], a: aT });
    T(c, aT, Math.round(temp) + '°C', 480, 130, hk > 0.2 ? COL.coral : COL.teal, 22, 'center', true);

    /* ── 條列：隨演示依序點亮 ── */
    const lit = [seg(u, 1.0, 1.6), seg(u, 5.2, 5.8), seg(u, 6.8, 7.4), seg(u, 8.0, 8.6)];
    const curr = i => (lit[i] > 0.5 && (i === 3 || lit[i + 1] < 0.5)) ? 0.5 + 0.5 * Math.sin(t * 4) : 0;
    const rowsL = [
      [L('• 結構：長鏈無交聯（像麵條）', '• Linear chains (noodles)'), COL.white],
      [L('• 受熱：熔化變軟，冷卻變硬', '• Heat: melts; hardens on cooling'), COL.yellow],
      [L('• 回收：✔ 可重新塑形回收', '• ✔ Re-moldable, recyclable'), COL.green],
      [L('• 例子：PE、PP、PET、PVC、PS', '• PE, PP, PET, PVC, PS'), COL.teal]
    ];
    const rowsR = [
      [L('• 結構：立體網狀交聯（像餅乾）', '• 3D cross-links (cookie)'), COL.white],
      [L('• 受熱：不熔化，過熱碳化燒焦', '• Heat: no melting; chars'), COL.coral],
      [L('• 回收：✕ 不可熔化重塑回收', '• ✕ Cannot melt to recycle'), COL.coral],
      [L('• 例子：美耐皿、環氧樹脂、輪胎', '• Melamine, epoxy, tires'), PINK]
    ];
    for (let i = 0; i < 4; i++) {
      const y = 318 + i * 37;
      withA(c, cards[0].a, () => bullet(c, 44, y, rowsL[i][0], rowsL[i][1], lit[i], curr(i), 392));
      withA(c, cards[1].a, () => bullet(c, 540, y, rowsR[i][0], rowsR[i][1], lit[i], curr(i), 392));
    }

    O3.caption(c, fin(s, 4, 9.0, 0.5), L('一句話秒殺考題：能熔化重塑＝鏈狀（熱塑性）；不熔只燒焦＝網狀（熱固性）！', 'Melts & reshapes = chain (thermoplastic); only chars = network (thermoset)!'), COL.yellow);
  }

  W5.register('set', {
    canvas: 'cvs-set',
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
