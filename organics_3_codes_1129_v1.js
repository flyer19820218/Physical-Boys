/* ==================================================================
   organics_3_codes_1129_v1.js ｜ Tab 3-1：五大常見塑膠特性與溫度地雷（cvs-codes，960×540）
   四步：1 PE 與耐熱王 PP（167°C）：同時加熱，PE 袋／牛奶桶在熱水中軟化塌皺；PP 微波盒／豆漿瓶在蒸氣中穩穩不變形，
          中央溫度計升到 100°C，離 PP 熔點線 167°C 還很遠
        → 2 PVC 與 PS 保麗龍高溫地雷：電熱板加熱，過 60°C PVC 水管冒出警示毒氣粒子；70～90°C 保麗龍杯塌縮，
          放大鏡內發泡蜂窩氣泡逐一塌陷並釋出毒物粒子
        → 3 PET 寶特瓶變聚酯衣：輸送帶→粉碎機（碎片飛出）→斜坡輸送→加熱熔融槽→噴絲板擠出細絲→捲軸收紗→逐行織出 T 恤
        → 4 溫度安全尺：橫式溫度計由 25°C 慢慢升到 167°C，經過門檻時卡片彈出並演出小動作，最後掃光
   draw 為時間的純函式（只看 s.t / s.u / s.n）；粒子一律用雜湊＋週期解析式；不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O3 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = O3.L, T = O3.T, P = O3.P, fin = O3.fin, withA = O3.withA;
  const backOut = x => { x = clamp01(x); const k = 1.70158; return 1 + (k + 1) * Math.pow(x - 1, 3) + k * Math.pow(x - 1, 2); };
  const frac = v => ((v % 1) + 1) % 1;
  const TOX_PVC = '#c6e84a', TOX_PS = '#f472b6';

  /* 關鍵影格內插：keys = [[u, v, 'lin'?], ...] */
  function kf(u, keys) {
    if (u <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (u <= keys[i][0]) {
        const k = (u - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]);
        return lerp(keys[i - 1][1], keys[i][1], keys[i][2] === 'lin' ? k : ease(k));
      }
    }
    return keys[keys.length - 1][1];
  }

  /* 以中點二次曲線畫平滑封閉路徑 */
  function smoothPath(c, pts) {
    const n = pts.length;
    c.beginPath();
    c.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
    }
    c.closePath();
  }

  function sparkle(c, x, y, r, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = '#fff6c2';
    c.beginPath();
    for (let k = 0; k < 8; k++) {
      const rr = k % 2 ? r * 0.28 : r, an = k * Math.PI / 4;
      c.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr);
    }
    c.closePath(); c.fill();
    c.restore();
  }

  /* ── 中央直立溫度計（第 1、2 步共用）：回傳 yOf(T) ── */
  const TH = { x: 466, top: 168, bot: 448, w: 18 };
  function thermoY(T, Tmax) {
    const br = TH.w * 0.95, yb = TH.bot - br;
    return lerp(yb - br - 6, TH.top + TH.w / 2 + 4, T / Tmax);
  }
  function centerThermo(c, a, T, Tmax, hot) {
    O3.thermoThermometer(c, TH.x, TH.top, TH.bot, T / Tmax, { a, w: TH.w, hot });
  }

  /* ── 玻璃水槽：back 先畫、front 後畫（中間放物品），水是半透明覆蓋層 ── */
  function tankBack(c, x0, x1, top, bot) {
    c.fillStyle = 'rgba(185,228,242,0.07)';
    W5.rr(c, x0, top, x1 - x0, bot - top, 8); c.fill();
  }
  function waterLayer(c, x0, x1, surf, bot, t, wob, col) {
    c.save();
    W5.rr(c, x0 + 3, surf - 12, x1 - x0 - 6, bot - surf + 9, 6); c.clip();
    const g = c.createLinearGradient(0, surf, 0, bot);
    g.addColorStop(0, col || 'rgba(110,196,245,0.34)');
    g.addColorStop(1, 'rgba(60,140,210,0.48)');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x0, surf);
    for (let x = x0; x <= x1 + 6; x += 6) c.lineTo(x, surf + Math.sin(x * 0.07 + t * 5) * wob + Math.sin(x * 0.19 - t * 7) * wob * 0.5);
    c.lineTo(x1, bot); c.lineTo(x0, bot); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(225,246,255,0.75)'; c.lineWidth = 2;
    c.beginPath();
    for (let x = x0 + 3; x <= x1 - 3; x += 6) {
      const yy = surf + Math.sin(x * 0.07 + t * 5) * wob + Math.sin(x * 0.19 - t * 7) * wob * 0.5;
      x === x0 + 3 ? c.moveTo(x, yy) : c.lineTo(x, yy);
    }
    c.stroke();
    c.restore();
  }
  function tankFront(c, x0, x1, top, bot) {
    c.save();
    c.strokeStyle = 'rgba(225,245,255,0.86)'; c.lineWidth = 2.8; c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(x0 - 5, top); c.lineTo(x0, top + 5);
    c.lineTo(x0, bot - 7); c.arcTo(x0, bot, x0 + 8, bot, 7);
    c.lineTo(x1 - 8, bot); c.arcTo(x1, bot, x1, bot - 7, 7);
    c.lineTo(x1, top + 5); c.lineTo(x1 + 5, top);
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.16)';
    W5.rr(c, x0 + 7, top + 12, 5, bot - top - 24, 2.5); c.fill();
    W5.rr(c, x1 - 13, top + 30, 3, bot - top - 60, 1.5); c.fill();
    c.restore();
  }
  function bubbles(c, x0, x1, yTop, yBot, t, n, k, seed) {
    if (k <= 0.02) return;
    c.save();
    for (let i = 0; i < n; i++) {
      const per = 0.9 + 0.8 * hash(seed + i * 3.1);
      const f = frac(t / per + hash(seed + i * 5.7));
      const x = x0 + (x1 - x0) * hash(seed + i * 7.3) + Math.sin(f * 9 + i) * 3;
      const y = lerp(yBot, yTop, f), r = 1.8 + 3.6 * f * hash(seed + i * 1.9 + 2);
      const al = k * Math.min(1, (1 - f) * 4) * (hash(seed + i * 2.3) < k + 0.2 ? 1 : 0);
      if (al <= 0.02) continue;
      c.strokeStyle = 'rgba(235,250,255,' + (0.8 * al).toFixed(3) + ')'; c.lineWidth = 1.4;
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
      c.fillStyle = 'rgba(255,255,255,' + (0.6 * al).toFixed(3) + ')';
      c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, r * 0.3, 0, TAU); c.fill();
    }
    c.restore();
  }
  /* 蒸氣粒子場：deflect(x0, y) 回傳繞開物品後的 x */
  function steamField(c, x0, x1, ySrc, h, t, n, k, seed, deflect) {
    if (k <= 0.02) return;
    c.save();
    for (let i = 0; i < n; i++) {
      const per = 1.9 + 0.9 * hash(seed + i * 4.1);
      const f = frac(t / per + hash(seed + i * 6.3));
      const bx = x0 + (x1 - x0) * hash(seed + i * 8.9);
      const y = ySrc - f * h;
      let x = deflect ? deflect(bx, y) : bx;
      x += Math.sin(f * 6 + i * 1.7 + t * 1.3) * 6 * f;
      const al = k * Math.sin(f * Math.PI) * (hash(seed + i * 1.3) < k + 0.15 ? 1 : 0.25);
      if (al <= 0.02) continue;
      W5.glow(c, x, y, 10 + 16 * f, '#eef8ff', 0.6 * al);
    }
    c.restore();
  }

  /* ================================================================
     第 1 步：PE 袋／牛奶桶在熱水中軟化塌皺 vs PP 盒／瓶在蒸氣中穩穩不變形
     ================================================================ */
  function peBag(c, bx, by, m, t, a) {
    if (a <= 0.02) return;
    const H = 108;
    const base = [[-40, 0], [-43, -22], [-43, -48], [-43, -74], [-42, -100], [-22, -102], [0, -97], [22, -102], [42, -100],
      [43, -74], [43, -48], [43, -22], [40, 0], [20, 3], [0, 4], [-20, 3]];
    const def = (p, i) => {
      const yy = clamp01(-p[1] / H);
      const wob = m * 5.5 * Math.sin(p[1] * 0.21 + i * 1.7 + t * 0.9) * yy;
      return [bx + p[0] * (1 - 0.34 * m * yy) + m * 20 * yy * yy + wob,
        by + p[1] * (1 - 0.32 * m) + m * 4 * Math.sin(i * 2.1) * yy];
    };
    const pts = base.map(def);
    c.save(); c.globalAlpha *= Math.min(1, a);
    /* 提把：受熱下垂、往外翻 */
    c.lineCap = 'round';
    [-1, 1].forEach(sd => {
      const e0 = def([sd * 33, -100], 1), e1 = def([sd * 12, -100], 2);
      const pk = def([sd * 22, -128], 3);
      const px = pk[0] + sd * m * 16, py = pk[1] + m * 34;
      c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = 8;
      c.beginPath(); c.moveTo(e0[0], e0[1]); c.quadraticCurveTo(px, py - 12, e1[0], e1[1]); c.stroke();
      c.strokeStyle = 'rgba(225,244,252,0.92)'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(e0[0], e0[1]); c.quadraticCurveTo(px, py - 12, e1[0], e1[1]); c.stroke();
    });
    const g = c.createLinearGradient(bx - 44, 0, bx + 44, 0);
    g.addColorStop(0, 'rgba(210,238,250,' + (0.42 + 0.12 * m).toFixed(3) + ')');
    g.addColorStop(0.5, 'rgba(245,252,255,0.28)');
    g.addColorStop(1, 'rgba(170,220,240,' + (0.46 + 0.12 * m).toFixed(3) + ')');
    c.fillStyle = g; smoothPath(c, pts); c.fill();
    c.strokeStyle = 'rgba(232,248,255,0.92)'; c.lineWidth = 2.2; c.stroke();
    /* 皺褶：越熱越多 */
    c.save(); smoothPath(c, pts); c.clip();
    for (let i = 0; i < 9; i++) {
      const wk = clamp01(m * 1.6 - i * 0.07);
      if (wk <= 0.02) continue;
      const p0 = def([-34 + 68 * hash(i * 3.7), -10 - 85 * hash(i * 5.3)], i);
      const len = 16 + 18 * hash(i * 2.9), an = -0.6 + 1.2 * hash(i * 6.1) + 0.15 * Math.sin(t + i);
      c.strokeStyle = 'rgba(255,255,255,' + (0.7 * wk).toFixed(3) + ')'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(p0[0], p0[1]);
      c.quadraticCurveTo(p0[0] + Math.cos(an) * len * 0.5 + 5, p0[1] + Math.sin(an) * len * 0.5 - 6, p0[0] + Math.cos(an) * len, p0[1] + Math.sin(an) * len);
      c.stroke();
      c.strokeStyle = 'rgba(60,120,150,' + (0.4 * wk).toFixed(3) + ')';
      c.beginPath(); c.moveTo(p0[0] + 2, p0[1] + 3);
      c.quadraticCurveTo(p0[0] + Math.cos(an) * len * 0.5 + 7, p0[1] + Math.sin(an) * len * 0.5 - 3, p0[0] + Math.cos(an) * len + 2, p0[1] + Math.sin(an) * len + 3);
      c.stroke();
    }
    c.restore();
    /* 高光 */
    const hp = def([-26, -80], 0);
    c.fillStyle = 'rgba(255,255,255,' + (0.5 - 0.3 * m).toFixed(3) + ')';
    c.beginPath(); c.ellipse(hp[0], hp[1], 4, 20 * (1 - 0.4 * m), 0.1 + m * 0.4, 0, TAU); c.fill();
    c.restore();
  }

  function milkJug(c, bx, by, m, t, a) {
    if (a <= 0.02) return;
    const H = 114;
    const base = [[-34, 0], [-37, -30], [-37, -60], [-33, -78], [-16, -98], [-13, -108], [13, -108], [16, -98], [33, -78],
      [37, -60], [37, -30], [34, 0], [0, 2]];
    const def = (p, i) => {
      const yy = clamp01(-p[1] / H);
      const bow = 1 - 0.26 * m * Math.sin(Math.PI * Math.min(1, yy * 1.25)) - 0.04 * m * Math.sin(t * 1.3 + i);
      return [bx + p[0] * bow + m * 22 * yy * yy, by + p[1] * (1 - 0.18 * m)];
    };
    const pts = base.map(def);
    c.save(); c.globalAlpha *= Math.min(1, a);
    /* 把手 */
    const h0 = def([28, -84], 0), h1 = def([36, -44], 0), hc = def([54, -72], 0);
    c.lineCap = 'round';
    c.strokeStyle = '#7f8b87'; c.lineWidth = 11;
    c.beginPath(); c.moveTo(h0[0], h0[1]); c.quadraticCurveTo(hc[0] + m * 6, hc[1] + m * 10, h1[0], h1[1]); c.stroke();
    c.strokeStyle = '#efede4'; c.lineWidth = 7;
    c.beginPath(); c.moveTo(h0[0], h0[1]); c.quadraticCurveTo(hc[0] + m * 6, hc[1] + m * 10, h1[0], h1[1]); c.stroke();
    const g = c.createLinearGradient(bx - 40, 0, bx + 40, 0);
    g.addColorStop(0, '#c9c8bd'); g.addColorStop(0.35, '#f6f4ec'); g.addColorStop(1, '#b9b8ae');
    c.fillStyle = g; smoothPath(c, pts); c.fill();
    c.strokeStyle = '#7f8b87'; c.lineWidth = 2.2; c.stroke();
    /* 凹陷 */
    c.save(); smoothPath(c, pts); c.clip();
    [[-14, -44, 0], [12, -66, 1], [-4, -24, 2]].forEach(d => {
      const dk = clamp01(m * 1.5 - d[2] * 0.25);
      if (dk <= 0.02) return;
      const p = def([d[0], d[1]], d[2]);
      const dg = c.createRadialGradient(p[0] - 4, p[1] - 4, 1, p[0], p[1], 20);
      dg.addColorStop(0, 'rgba(120,124,116,' + (0.55 * dk).toFixed(3) + ')');
      dg.addColorStop(1, 'rgba(120,124,116,0)');
      c.fillStyle = dg; c.beginPath(); c.ellipse(p[0], p[1], 18, 12, 0.5, 0, TAU); c.fill();
    });
    c.fillStyle = 'rgba(255,255,255,0.5)';
    const hp = def([-24, -56], 0);
    c.beginPath(); c.ellipse(hp[0], hp[1], 4, 18 * (1 - 0.3 * m), 0.1 + m * 0.3, 0, TAU); c.fill();
    c.restore();
    /* 瓶蓋（隨瓶口傾斜） */
    const cp = def([0, -110], 0), tilt = m * 0.35;
    c.save(); c.translate(cp[0], cp[1]); c.rotate(tilt);
    c.fillStyle = '#4dd2ff'; c.strokeStyle = O3.INK; c.lineWidth = 1.8;
    W5.rr(c, -14, -11, 28, 12, 3); c.fill(); c.stroke();
    c.restore();
    c.restore();
  }

  function ppBox(c, cx, by, t, shine) {
    const w = 120, h = 58, x0 = cx - w / 2, y0 = by - h;
    c.save();
    const g = c.createLinearGradient(0, y0, 0, by);
    g.addColorStop(0, 'rgba(246,244,232,0.62)'); g.addColorStop(1, 'rgba(214,212,196,0.72)');
    c.fillStyle = g; c.strokeStyle = '#c9c6b2'; c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(x0, y0); c.lineTo(x0 + 6, by - 6); c.quadraticCurveTo(x0 + 7, by, x0 + 14, by);
    c.lineTo(x0 + w - 14, by); c.quadraticCurveTo(x0 + w - 7, by, x0 + w - 6, by - 6); c.lineTo(x0 + w, y0);
    c.closePath(); c.fill(); c.stroke();
    /* 盒內吸管 */
    c.save(); c.beginPath(); c.rect(x0 + 6, y0, w - 12, h - 4); c.clip();
    [['#ff8040', -0.32], ['#4dd2ff', -0.2], ['#ffe066', -0.08]].forEach((s, i) => {
      c.strokeStyle = s[0]; c.lineWidth = 6; c.lineCap = 'round'; c.globalAlpha *= 0.85;
      const yy = by - 14 - i * 11;
      c.beginPath(); c.moveTo(x0 + 14, yy); c.lineTo(x0 + w - 14, yy + Math.tan(s[1]) * (w - 28)); c.stroke();
      c.globalAlpha /= 0.85;
    });
    c.restore();
    /* 蓋子 */
    c.fillStyle = '#9fd8ec'; c.strokeStyle = '#4f8796'; c.lineWidth = 2;
    W5.rr(c, x0 - 5, y0 - 12, w + 10, 13, 5); c.fill(); c.stroke();
    W5.rr(c, x0 + w - 2, y0 - 9, 10, 6, 2); c.fill(); c.stroke();
    /* 掃光 */
    if (shine > 0.02) {
      const sx = x0 - 30 + (w + 60) * frac(t * 0.45);
      c.save(); c.beginPath(); c.rect(x0 - 5, y0 - 12, w + 10, h + 12); c.clip();
      const sg = c.createLinearGradient(sx - 18, 0, sx + 18, 0);
      sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,' + (0.5 * shine).toFixed(3) + ')'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = sg; c.fillRect(sx - 18, y0 - 12, 36, h + 12);
      c.restore();
    }
    c.restore();
  }

  function ppBottle(c, cx, by, t, shine) {
    const w = 48, h = 104, x0 = cx - w / 2, y0 = by - h;
    c.save();
    const g = c.createLinearGradient(x0, 0, x0 + w, 0);
    g.addColorStop(0, '#d9d4c0'); g.addColorStop(0.35, '#f8f5ea'); g.addColorStop(1, '#cbc6b1');
    c.fillStyle = g; c.strokeStyle = '#8f8a74'; c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(x0 + 6, by); c.quadraticCurveTo(x0, by, x0, by - 8);
    c.lineTo(x0, y0 + 34); c.quadraticCurveTo(x0, y0 + 16, cx - 11, y0 + 12); c.lineTo(cx - 11, y0 + 4);
    c.lineTo(cx + 11, y0 + 4); c.lineTo(cx + 11, y0 + 12);
    c.quadraticCurveTo(x0 + w, y0 + 16, x0 + w, y0 + 34); c.lineTo(x0 + w, by - 8); c.quadraticCurveTo(x0 + w, by, x0 + w - 6, by);
    c.closePath(); c.fill(); c.stroke();
    /* 標籤色帶（無文字） */
    c.fillStyle = 'rgba(255,224,102,0.75)'; c.fillRect(x0 + 2, by - 62, w - 4, 26);
    c.strokeStyle = 'rgba(143,138,116,0.6)'; c.lineWidth = 1.2; c.strokeRect(x0 + 2, by - 62, w - 4, 26);
    c.fillStyle = '#ffe066'; c.strokeStyle = O3.INK; c.lineWidth = 1.8;
    W5.rr(c, cx - 13, y0 - 8, 26, 13, 3); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.55)'; W5.rr(c, x0 + 6, y0 + 30, 4, h - 44, 2); c.fill();
    if (shine > 0.02) {
      const sy = y0 - 10 + (h + 20) * frac(t * 0.45 + 0.4);
      c.save(); c.beginPath(); c.rect(x0, y0 - 8, w, h + 8); c.clip();
      const sg = c.createLinearGradient(0, sy - 14, 0, sy + 14);
      sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,' + (0.45 * shine).toFixed(3) + ')'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = sg; c.fillRect(x0, sy - 14, w, 28);
      c.restore();
    }
    c.restore();
  }

  function rack(c, x0, x1, y) {
    c.save();
    c.fillStyle = '#9fb0b5'; c.strokeStyle = O3.INK; c.lineWidth = 1.6;
    W5.rr(c, x0, y, x1 - x0, 6, 2); c.fill(); c.stroke();
    c.fillStyle = 'rgba(11,26,21,0.7)';
    for (let x = x0 + 10; x < x1 - 6; x += 14) { c.beginPath(); c.arc(x, y + 3, 1.6, 0, TAU); c.fill(); }
    c.restore();
  }

  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 1, 0, 0.4), L('PE 與 PP 都是常見鏈狀塑膠，但耐熱本領大不同！', 'PE vs PP: Both Common Plastics, Very Different Heat Tolerance'), COL.yellow);
    const aP = fin(s, 1, 0.2, 0.5);
    const tc = kf(u, [[1.3, 25], [5.4, 100]]);
    const heat = ease(seg(u, 0.9, 1.6));
    const boil = seg(tc, 78, 100);
    const m = 0.62 * ease(seg(tc, 55, 100)) + 0.38 * ease(seg(u, 5.4, 7.6));
    const dk = ease(seg(u, 0.45, 1.15));

    /* ── 左：PE（熱水） ── */
    O3.panel(c, 16, 90, 370, 384, { a: aP, col: COL.teal });
    P(c, aP, L('PE 聚乙烯', 'PE Polyethylene'), 201, 116, COL.teal, 24, 'center', false, 350);
    T(c, aP, L('塑膠袋・牛奶桶', 'Bags · milk jugs'), 201, 152, COL.white, 22, 'center', false, 350);
    const LX0 = 51, LX1 = 351, LTOP = 226, LBOT = 398, LSURF = 318;
    withA(c, aP, () => {
      O3.codesHotplate(c, 201, LBOT + 1, 320, heat, t);
      O3.thermoHeatWaves(c, LX0 + 20, LX1 - 20, LBOT - 4, 30, t, heat * 0.5, { n: 6 });
      tankBack(c, LX0, LX1, LTOP, LBOT);
      const off = (1 - dk) * -66;
      peBag(c, 136, 393 + off, m, t, clamp01(dk * 2.5));
      milkJug(c, 262, 393 + off, m, t, clamp01(dk * 2.5));
      bubbles(c, LX0 + 10, LX1 - 10, LSURF + 4, LBOT - 6, t, 22, 0.15 * heat + 0.85 * boil, 11);
      waterLayer(c, LX0, LX1, LSURF, LBOT - 3, t, 0.6 + 2.6 * boil);
      /* 落水漣漪 */
      const sp = seg(u, 1.15, 2.2);
      if (sp > 0 && sp < 1) {
        [136, 262].forEach(x => {
          for (let k = 0; k < 2; k++) {
            const f = clamp01(sp * 1.4 - k * 0.3);
            if (f <= 0) continue;
            c.strokeStyle = 'rgba(235,250,255,' + (0.7 * (1 - f)).toFixed(3) + ')'; c.lineWidth = 2;
            c.beginPath(); c.ellipse(x, LSURF, 20 + 46 * f, 4 + 4 * f, 0, 0, TAU); c.stroke();
          }
        });
      }
      tankFront(c, LX0, LX1, LTOP, LBOT);
      steamField(c, LX0 + 14, LX1 - 14, LSURF - 4, 104, t, 14, 0.2 * heat + 0.8 * boil, 31);
    });

    /* ── 右：PP（蒸氣消毒） ── */
    O3.panel(c, 574, 90, 370, 384, { a: aP, col: COL.green });
    P(c, aP, L('PP 聚丙烯', 'PP Polypropylene'), 759, 116, COL.green, 24, 'center', false, 350);
    T(c, aP, L('豆漿瓶・吸管・微波盒', 'Soy-milk bottles · straws · boxes'), 759, 152, COL.white, 22, 'center', false, 350);
    const RX0 = 609, RX1 = 909, RSURF = 374, RACK = 352;
    const shine = ease(seg(u, 7.0, 7.8));
    withA(c, aP, () => {
      O3.codesHotplate(c, 759, LBOT + 1, 320, heat, t);
      tankBack(c, RX0, RX1, LTOP, LBOT);
      bubbles(c, RX0 + 10, RX1 - 10, RSURF + 3, LBOT - 6, t, 16, 0.15 * heat + 0.85 * boil, 47);
      waterLayer(c, RX0, RX1, RSURF, LBOT - 3, t, 0.5 + 2 * boil);
      rack(c, RX0 + 4, RX1 - 4, RACK);
      const off = (1 - dk) * -66;
      withA(c, clamp01(dk * 2.5), () => {
        ppBox(c, 694, RACK + off, t, shine);
        ppBottle(c, 836, RACK + off, t, shine);
      });
      tankFront(c, RX0, RX1, LTOP, LBOT);
      /* 蒸氣上升、繞過盒與瓶 */
      const items = [[694, 66, RACK - 72, RACK], [836, 28, RACK - 112, RACK]];
      const deflect = (bx, y) => {
        let x = bx;
        items.forEach(it => {
          const dx = bx - it[0];
          if (Math.abs(dx) < it[1] + 10) {
            const sd = dx === 0 ? 1 : Math.sign(dx);
            const tgt = it[0] + sd * (it[1] + 12 + Math.abs(dx) * 0.25);
            const w = y > it[2] ? 1 : clamp01(1 - (it[2] - y) / 70);
            x = lerp(x, tgt, ease(w));
          }
        });
        return x;
      };
      steamField(c, RX0 + 14, RX1 - 14, RSURF - 4, 170, t, 30, 0.2 * heat + 0.8 * boil, 57, deflect);
      /* 不變形的勾勾 */
      O3.okBadge(c, 760, 262, 16, true, ease(seg(u, 6.6, 7.1)) * (0.92 + 0.08 * Math.sin(t * 4)));
    });

    /* ── 中央溫度計（0～180°C） ── */
    const aT = fin(s, 1, 0.5, 0.5);
    const y100 = thermoY(100, 180), y167 = thermoY(167, 180);
    centerThermo(c, aT, tc, 180, seg(tc, 25, 100));
    withA(c, aT, () => {
      c.strokeStyle = COL.coral; c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(TH.x - 16, y100); c.lineTo(TH.x + 16, y100); c.stroke();
      T(c, 1, '100°C', 452, y100, COL.coral, 22, 'right');
      const pulse = 0.75 + 0.25 * Math.sin(t * 4);
      c.strokeStyle = W5.rgba(COL.green, pulse); c.lineWidth = 3;
      c.beginPath(); c.moveTo(TH.x - 16, y167); c.lineTo(TH.x + 16, y167); c.stroke();
      T(c, 1, '167°C', 496, y167, COL.green, 22, 'left');
    });
    /* 167°C 熔點虛線延伸到 PP 區 */
    const aLine = fin(s, 1, 1.0, 0.6);
    withA(c, aLine, () => {
      c.save(); c.setLineDash([9, 7]); c.lineDashOffset = -t * 14;
      c.strokeStyle = W5.rgba(COL.green, 0.85); c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(556, y167); c.lineTo(930, y167); c.stroke();
      c.restore();
      T(c, 1, L('PP 熔點', 'PP melting point'), 926, y167 - 19, COL.green, 22, 'right');
    });
    /* 溫度讀數 */
    const rcol = tc >= 99.5 ? COL.coral : COL.yellow;
    P(c, aT, Math.round(tc) + '°C', TH.x, 128, rcol, 24, 'center', true);
    /* 100°C 到 167°C：還差很遠（綠色雙向箭頭） */
    const gap = ease(seg(u, 5.6, 6.3));
    if (gap > 0.02) {
      withA(c, gap, () => {
        const gx = 530, pulse = 3 * Math.sin(t * 5);
        W5.arrow(c, gx, y100 - 4, gx, y167 + 16 - pulse, COL.green, 4, 13);
        W5.arrow(c, gx, y167 + 16, gx, y100 - 4 + pulse, COL.green, 4, 13);
        W5.glow(c, gx, (y100 + y167) / 2, 34, COL.green, 0.25 + 0.1 * Math.sin(t * 5));
      });
    }

    O3.stamp(c, L('受熱變軟、塌皺變形 ✕', 'Softens & warps ✕'), 201, 444, COL.coral, seg(u, 6.2, 6.8), aP, 22, 360);
    O3.stamp(c, L('熔點約 167°C・可蒸氣消毒 ✔', 'Melts ~167 °C · steam OK ✔'), 759, 444, COL.green, seg(u, 6.8, 7.4), aP, 22, 360);
    O3.caption(c, fin(s, 1, 8.0, 0.5), L('裝熱飲、蒸氣消毒認明「PP 聚丙烯」（熔點約 167°C）最安心！', 'For hot drinks and steam sterilizing, choose PP (melts ~167 °C)!'), COL.green);
  }

  /* ================================================================
     第 2 步：PVC 過 60°C 冒致癌毒氣；PS 保麗龍 70～90°C 蜂窩塌縮釋毒
     ================================================================ */
  function pvcPipe(c, warm, t) {
    /* 水平管 */
    const y = 300, r = 21, xA = 66, xB = 236;
    const tint = (base) => O3.mixHex(base, '#d98a5a', warm * 0.35);
    let g = c.createLinearGradient(0, y - r, 0, y + r);
    g.addColorStop(0, tint('#c3cdd0')); g.addColorStop(0.35, tint('#9aa8ad')); g.addColorStop(1, tint('#5f6d72'));
    c.fillStyle = g; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
    W5.rr(c, xA, y - r, xB - xA, r * 2, 4); c.fill(); c.stroke();
    /* 管口 */
    c.fillStyle = tint('#aeb9bd'); c.beginPath(); c.ellipse(xA, y, 8, r, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#1a252c'; c.beginPath(); c.ellipse(xA, y, 5, r - 5, 0, 0, TAU); c.fill();
    /* 直立管 */
    const vx = 256, vTop = 196;
    g = c.createLinearGradient(vx - r, 0, vx + r, 0);
    g.addColorStop(0, tint('#6c7a7f')); g.addColorStop(0.4, tint('#c3cdd0')); g.addColorStop(1, tint('#5f6d72'));
    c.fillStyle = g;
    W5.rr(c, vx - r, vTop, r * 2, y - vTop, 4); c.fill(); c.stroke();
    c.fillStyle = tint('#aeb9bd'); c.beginPath(); c.ellipse(vx, vTop, r, 7, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#1a252c'; c.beginPath(); c.ellipse(vx, vTop, r - 5, 4, 0, 0, TAU); c.fill();
    /* 彎頭接頭 */
    g = c.createLinearGradient(0, y - r - 6, 0, y + r + 6);
    g.addColorStop(0, tint('#b5c0c4')); g.addColorStop(1, tint('#56646a'));
    c.fillStyle = g;
    W5.rr(c, vx - r - 6, y - r - 6, r * 2 + 12, r * 2 + 12, 10); c.fill(); c.stroke();
    W5.rr(c, 200, y - r - 4, 14, r * 2 + 8, 3); c.fill(); c.stroke();
    /* 高光 */
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.fillRect(xA + 10, y - r + 5, 120, 3); c.fillRect(vx - r + 6, vTop + 10, 3, 70);
    /* 支架 */
    c.strokeStyle = '#7d8f9c'; c.lineWidth = 4; c.lineCap = 'round';
    [110, 180].forEach(x => {
      c.beginPath(); c.moveTo(x - 14, 396); c.lineTo(x, y + r + 2); c.lineTo(x + 14, 396); c.stroke();
    });
  }

  function wireCoil(c, warm) {
    c.save(); c.lineCap = 'round';
    c.strokeStyle = O3.INK; c.lineWidth = 15;
    const path = () => { c.beginPath(); c.moveTo(296, 386); c.bezierCurveTo(300, 330, 352, 330, 350, 372); c.bezierCurveTo(348, 392, 318, 390, 322, 360); };
    path(); c.stroke();
    c.strokeStyle = O3.mixHex('#ff5d4d', '#ffb08a', warm * 0.3); c.lineWidth = 10; path(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(300, 360); c.bezierCurveTo(306, 340, 336, 336, 344, 352); c.stroke();
    c.strokeStyle = '#e59a54'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(296, 386); c.lineTo(290, 394); c.stroke();
    c.restore();
  }

  /* 保麗龍杯：k＝塌縮 0..1；回傳右側杯壁中段點（放大鏡引線用） */
  function foamCup(c, cx, by, k, t, a, liqHot) {
    const H0 = 124, top0 = 60, bot0 = 42;
    const H = H0 * (1 - 0.16 * k);
    const lean = 8 * k;
    const edge = (sd, f) => {
      /* f: 0 杯底 → 1 杯口 */
      const w = lerp(bot0, top0, f);
      const dent = k * (10 * Math.sin(Math.PI * f) + 4 * Math.sin(f * 11 + sd * 2 + t * 0.8) * f);
      return [cx + sd * (w - dent) + lean * f * f, by - H * f];
    };
    const left = [], right = [];
    for (let i = 0; i <= 8; i++) { left.push(edge(-1, i / 8)); right.push(edge(1, i / 8)); }
    const rimL = left[8], rimR = right[8];
    const rimSag = (x) => k * 7 * Math.sin((x - rimL[0]) / (rimR[0] - rimL[0]) * Math.PI * 2 + t * 0.6);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const out = () => {
      c.beginPath();
      c.moveTo(left[0][0], left[0][1]);
      for (let i = 1; i <= 8; i++) c.lineTo(left[i][0], left[i][1]);
      for (let x = rimL[0]; x <= rimR[0]; x += 6) c.lineTo(x, lerp(rimL[1], rimR[1], (x - rimL[0]) / (rimR[0] - rimL[0])) + rimSag(x));
      for (let i = 8; i >= 0; i--) c.lineTo(right[i][0], right[i][1]);
      c.closePath();
    };
    const g = c.createLinearGradient(cx - top0, 0, cx + top0, 0);
    const base = O3.mixHex('#f7f6ef', '#e2d9c2', k);
    g.addColorStop(0, O3.mixHex(base, '#9c9a8e', 0.35)); g.addColorStop(0.4, base); g.addColorStop(1, O3.mixHex(base, '#8f8c80', 0.4));
    c.fillStyle = g; out(); c.fill();
    /* 珠粒紋理 */
    c.save(); out(); c.clip();
    for (let i = 0; i < 70; i++) {
      const f = hash(i * 3.3), sd = hash(i * 5.9) * 2 - 1;
      const e = edge(sd < 0 ? -1 : 1, f);
      const x = lerp(cx + lean * f * f, e[0], Math.abs(sd)), y = e[1];
      c.strokeStyle = 'rgba(150,146,130,' + (0.35 + 0.25 * k).toFixed(3) + ')'; c.lineWidth = 1;
      c.beginPath(); c.arc(x, y, 3.2 * (1 - 0.45 * k), 0, TAU); c.stroke();
    }
    c.restore();
    c.strokeStyle = '#8a8676'; c.lineWidth = 2.2; out(); c.stroke();
    /* 杯口內面＋熱湯 */
    const rcx = (rimL[0] + rimR[0]) / 2, rcy = (rimL[1] + rimR[1]) / 2, rrx = (rimR[0] - rimL[0]) / 2;
    c.fillStyle = 'rgba(200,190,170,0.9)';
    c.beginPath(); c.ellipse(rcx, rcy, rrx, 9, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = O3.mixHex('#c98a4a', '#b5652e', liqHot);
    c.beginPath(); c.ellipse(rcx, rcy + 2, rrx - 6, 6, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,230,190,0.5)';
    c.beginPath(); c.ellipse(rcx - rrx * 0.3 + Math.sin(t * 2) * 4, rcy + 1, rrx * 0.25, 1.8, 0, 0, TAU); c.fill();
    c.restore();
    return { wall: edge(1, 0.5), rim: [rcx, rcy], rrx };
  }

  function drawStep2(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 2, 0, 0.4), L('兩大高溫地雷：PVC 超過 60°C、PS 保麗龍 70～90°C 釋毒！', 'Two Heat Traps: PVC (>60 °C) and PS Styrofoam (70–90 °C)!'), COL.coral);
    const aP = fin(s, 2, 0.2, 0.5);
    const tc = kf(u, [[1.0, 25], [3.4, 60], [3.8, 60], [4.6, 70], [6.4, 90, 'lin'], [7.0, 95]]);
    const heat = ease(seg(u, 0.7, 1.3));
    const warm = seg(tc, 25, 95);
    const pvcOn = seg(tc, 59, 61), psK = seg(tc, 70, 90);

    /* ── 左：PVC ── */
    O3.panel(c, 16, 90, 370, 384, { a: aP, col: COL.coral });
    P(c, aP, L('PVC 聚氯乙烯', 'PVC Polyvinyl Chloride'), 201, 116, COL.coral, 24, 'center', false, 350);
    T(c, aP, L('水管・電線外皮・玩具', 'Pipes · wire coating · toys'), 201, 152, COL.white, 22, 'center', false, 350);
    withA(c, aP, () => {
      O3.codesHotplate(c, 201, 399, 320, heat, t);
      O3.thermoHeatWaves(c, 60, 340, 396, 70, t, heat * (0.4 + 0.6 * warm), { n: 8 });
      pvcPipe(c, warm, t);
      wireCoil(c, warm);
      /* 管面警示光暈 */
      if (pvcOn > 0.02) {
        const pl = 0.5 + 0.5 * Math.sin(t * 6);
        W5.glow(c, 160, 290, 110, TOX_PVC, 0.12 * pvcOn * (0.6 + 0.4 * pl));
      }
      /* 黃綠色警示毒氣粒子：自 60°C 起陸續從管面、電線冒出冉冉上升 */
      const start = 3.5;
      for (let i = 0; i < 26; i++) {
        const per = 2.6 + 0.8 * hash(i * 2.7);
        const o = hash(i * 4.9) * per;
        const age = u - start - o * 0.8;
        if (age < 0) continue;
        const f = frac(age / per);
        const src = i % 4;
        const sx = src === 0 ? 256 + (hash(i) - 0.5) * 30 : src === 3 ? 300 + 50 * hash(i * 1.3) : 80 + 150 * hash(i * 6.1);
        const sy = src === 0 ? 196 : src === 3 ? 340 : 280;
        const x = sx + Math.sin(f * 7 + i) * 10 * f + (f * 14) * (hash(i * 9.1) - 0.5);
        const y = sy - f * (src === 0 ? 40 : 105);
        const al = pvcOn * Math.min(1, f * 5) * (1 - f);
        O3.codesToxicPuff(c, x, y, 7.5 + 3 * f, TOX_PVC, al);
      }
    });

    /* ── 右：PS 保麗龍 ── */
    O3.panel(c, 574, 90, 370, 384, { a: aP, col: COL.pink });
    P(c, aP, L('PS 聚苯乙烯', 'PS Polystyrene'), 759, 116, COL.pink, 24, 'center', false, 350);
    T(c, aP, L('發泡後就是「保麗龍」', 'Foamed PS = Styrofoam'), 759, 152, COL.white, 22, 'center', false, 350);
    const cupX = 662;
    let cupInfo = null;
    withA(c, aP, () => {
      O3.codesHotplate(c, 690, 399, 220, heat, t);
      O3.thermoHeatWaves(c, 600, 720, 396, 40, t, heat * 0.6, { n: 4 });
      cupInfo = foamCup(c, cupX, 398, psK, t, 1, warm);
      /* 熱湯蒸氣 */
      steamField(c, cupInfo.rim[0] - cupInfo.rrx * 0.6, cupInfo.rim[0] + cupInfo.rrx * 0.6, cupInfo.rim[1] - 4, 70, t, 8, 0.25 + 0.6 * warm, 71);
      /* 粉紅毒物粒子：70°C 起從杯壁冒出、往上飄 */
      const start = 4.7;
      for (let i = 0; i < 18; i++) {
        const per = 2.3 + 0.7 * hash(i * 3.9);
        const age = u - start - hash(i * 6.7) * per * 0.9;
        if (age < 0) continue;
        const f = frac(age / per);
        const sd = i % 2 ? 1 : -1;
        const bx = cupInfo.rim[0] + sd * (cupInfo.rrx - 6 + 10 * hash(i)) ;
        const x = bx + sd * f * 18 + Math.sin(f * 6 + i) * 6;
        const y = cupInfo.rim[1] + 30 * hash(i * 2.2) - f * 110;
        O3.codesToxicPuff(c, x, y, 7 + 2.5 * f, TOX_PS, seg(tc, 69, 72) * Math.min(1, f * 5) * (1 - f));
      }
    });
    /* 放大鏡：發泡蜂窩氣泡塌縮 */
    const aL = fin(s, 2, 1.4, 0.6);
    if (cupInfo) {
      O3.loupe(c, 856, 258, 74, aL, cc => {
        O3.codesFoamCells(cc, 856, 258, 74, psK, t, { cell: 16, toxic: true, toxicCol: TOX_PS });
      }, { from: cupInfo.wall, leadCol: 'rgba(244,114,182,0.75)', rim: COL.pink, handle: false });
      T(c, aL, L('放大：發泡氣泡', 'Zoom: foam cells'), 856, 356, COL.dim, 22, 'center');
    }

    /* ── 中央溫度計（0～100°C） ── */
    const aT = fin(s, 2, 0.5, 0.5);
    const y60 = thermoY(60, 100), y70 = thermoY(70, 100), y90 = thermoY(90, 100);
    withA(c, aT, () => {
      const p70 = tc >= 70 ? 0.5 + 0.5 * Math.sin(t * 7) : 0;
      c.fillStyle = W5.rgba(COL.pink, 0.18 + 0.3 * p70);
      W5.rr(c, TH.x - 22, y90, 44, y70 - y90, 8); c.fill();
      c.strokeStyle = W5.rgba(COL.pink, 0.8); c.lineWidth = 2; c.stroke();
    });
    centerThermo(c, aT, tc, 100, warm);
    withA(c, aT, () => {
      const p60 = tc >= 60 ? 0.5 + 0.5 * Math.sin(t * 7) : 0;
      if (p60 > 0) W5.glow(c, TH.x, y60, 30, COL.coral, 0.35 * p60);
      c.strokeStyle = COL.coral; c.lineWidth = 3;
      c.beginPath(); c.moveTo(TH.x - 18, y60); c.lineTo(TH.x + 18, y60); c.stroke();
      T(c, 1, '60°C', 450, y60, COL.coral, 22, 'right');
      T(c, 1, '70–90°C', 486, (y70 + y90) / 2, COL.pink, 22, 'left');
    });
    const rcol = tc >= 70 ? COL.pink : tc >= 60 ? COL.coral : COL.yellow;
    P(c, aT, Math.round(tc) + '°C', TH.x, 128, rcol, 24, 'center', true);
    /* 跨過門檻時的閃警示三角 */
    [[3.4, y60, TOX_PVC, 430], [4.6, y70, TOX_PS, 520]].forEach(w => {
      const k = seg(u, w[0], w[0] + 0.9);
      if (k > 0 && k < 1) O3.codesToxicPuff(c, w[3], w[1] - 26, 11 + 4 * Math.sin(k * Math.PI), w[2], Math.sin(k * Math.PI));
    });

    O3.stamp(c, L('⚠ 超過 60°C 易釋出致癌物質', '⚠ >60 °C: carcinogens'), 201, 444, COL.coral, seg(u, 3.8, 4.4), aP, 22, 360);
    O3.stamp(c, L('⚠ 70～90°C 釋出有毒物質', '⚠ 70–90 °C: toxins'), 759, 444, COL.pink, seg(u, 6.5, 7.1), aP, 22, 360);
    O3.caption(c, fin(s, 2, 7.6, 0.5), L('必考：PS 發泡＝保麗龍（70～90°C 釋毒）；PVC 超過 60°C 釋致癌物！', 'PS foam = Styrofoam (70–90 °C toxins); PVC >60 °C: carcinogens!'), COL.yellow);
  }

  /* ================================================================
     第 3 步：PET 寶特瓶 → 粉碎 → 熔融 → 噴絲抽絲 → 捲軸 → 織成 T 恤
     ================================================================ */
  const BELT_A = { x0: 18, x1: 178, y: 232 };
  const BELT_B = { x0: 262, y0: 430, x1: 404, y1: 196 };
  const SHRED = { x0: 186, x1: 282, y0: 284, y1: 386 };
  const MELT = { x0: 410, x1: 540, y0: 196, y1: 298 };
  const SPOOL = { x: 600, y: 412, R: 34 };
  const SHIRT = { cx: 822, top: 178, bot: 420 };

  function belt(c, x0, y0, x1, y1, t, speed) {
    const ang = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0);
    c.save(); c.translate(x0, y0); c.rotate(ang);
    c.fillStyle = '#2c393c'; c.strokeStyle = O3.INK; c.lineWidth = 2;
    W5.rr(c, -10, 0, len + 20, 14, 7); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(246,243,234,0.28)'; c.lineWidth = 2;
    const off = frac(t * speed / 18) * 18;
    for (let x = -6 + off; x < len + 8; x += 18) { c.beginPath(); c.moveTo(x, 2); c.lineTo(x - 5, 12); c.stroke(); }
    [0, len].forEach(x => {
      c.fillStyle = '#9fb0b5'; c.beginPath(); c.arc(x, 7, 6, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = O3.INK; c.beginPath(); c.moveTo(x, 7); c.lineTo(x + Math.cos(t * speed / 6) * 5, 7 + Math.sin(t * speed / 6) * 5); c.stroke();
    });
    c.restore();
  }

  function flakeShape(c, x, y, r, rot, seed, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.translate(x, y); c.rotate(rot);
    c.beginPath();
    for (let i = 0; i < 4; i++) {
      const an = i * TAU / 4 + hash(seed + i) * 0.9, rr = r * (0.6 + 0.6 * hash(seed * 1.7 + i));
      i ? c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : c.moveTo(Math.cos(an) * rr, Math.sin(an) * rr);
    }
    c.closePath();
    c.fillStyle = hash(seed * 3.1) < 0.2 ? 'rgba(160,230,200,0.6)' : 'rgba(190,232,252,0.58)';
    c.fill();
    c.strokeStyle = 'rgba(240,252,255,0.9)'; c.lineWidth = 1.2; c.stroke();
    c.restore();
  }

  function shirtPath(c) {
    const { cx, top, bot } = SHIRT;
    c.beginPath();
    c.moveTo(cx - 34, top);
    c.lineTo(cx - 74, top + 12); c.lineTo(cx - 116, top + 54); c.lineTo(cx - 94, top + 84);
    c.lineTo(cx - 72, top + 68); c.lineTo(cx - 72, bot);
    c.lineTo(cx + 72, bot); c.lineTo(cx + 72, top + 68);
    c.lineTo(cx + 94, top + 84); c.lineTo(cx + 116, top + 54); c.lineTo(cx + 74, top + 12);
    c.lineTo(cx + 34, top);
    c.quadraticCurveTo(cx, top + 26, cx - 34, top);
    c.closePath();
  }

  function stagePill(c, a, on, str, x, col, t) {
    if (a <= 0.02) return;
    const glow = on > 0.02 ? 0.25 + 0.12 * Math.sin(t * 4) : 0;
    if (glow > 0) W5.glow(c, x, 112, 60, col, glow * on);
    return P(c, a * (0.45 + 0.55 * on), str, x, 112, on > 0.5 ? col : COL.dim, 22, 'center', false, 200);
  }

  function drawStep3(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 3, 0, 0.4), L('PET 的華麗變身：回收寶特瓶也能抽絲紡成「聚酯纖維」衣！', 'PET Makeover: Recycled Bottles Spun into Polyester Clothing!'), COL.teal);
    const aM = fin(s, 3, 0.15, 0.6);
    const t1 = 1.4, t2 = 3.2, t3 = 4.2, t4 = 5.6;

    /* 階段膠囊 */
    const sp = [
      [L('PET 寶特瓶', 'PET bottles'), 84, COL.teal, 0.3],
      [L('① 粉碎', '1 Shred'), 234, COL.yellow, t1],
      [L('② 熔融', '2 Melt'), 475, COL.orange, t2],
      [L('③ 抽絲', '3 Spin'), 640, COL.yellow, t3],
      [L('④ 織成衣', '4 Knit'), 822, COL.green, t4]
    ];
    const rects = sp.map(p => stagePill(c, aM, ease(seg(u, p[3], p[3] + 0.4)), p[0], p[1], p[2], t));
    sp.forEach((p, i) => {
      if (i === 0 || !rects[i] || !rects[i - 1]) return;
      const ax = (rects[i - 1].x + rects[i - 1].w + rects[i].x) / 2, k = ease(seg(u, p[3] - 0.2, p[3] + 0.3));
      const pul = k > 0.98 ? 2 * Math.sin(t * 5 - i) : 0;
      if (k > 0.02) W5.arrow(c, ax - 8 + pul, 112, ax + 8 + pul, 112, W5.rgba(COL.white, 0.35 + 0.5 * k), 3, 10);
    });

    withA(c, aM, () => {
      /* ── 輸送帶 A＋寶特瓶 ── */
      [40, 156].forEach(x => { c.fillStyle = '#3d4c50'; c.fillRect(x - 3, BELT_A.y + 14, 6, 440 - BELT_A.y - 14); });
      belt(c, BELT_A.x0, BELT_A.y, BELT_A.x1, BELT_A.y, t, 120);
      for (let j = 0; j < 6; j++) {
        const sj = -0.6 + 2.0 * j;
        const x = -50 + 120 * (u - sj);
        if (x < -60) continue;
        let bx = x, by = BELT_A.y - 17, rot = 0;
        if (x > BELT_A.x1 + 10) {
          const ft = (x - BELT_A.x1 - 10) / 120;
          bx = BELT_A.x1 + 10 + 60 * ft; by = BELT_A.y - 17 + 900 * ft * ft; rot = Math.min(1.4, ft * 5);
          if (by > SHRED.y0 + 10) continue;
        }
        O3.codesPetBottle(c, bx, by, 86, rot, 1);
      }

      /* ── 粉碎機 ── */
      const shredOn = seg(u, t1 - 0.1, t1 + 0.3);
      c.fillStyle = '#7d8f9c'; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(170, 244); c.lineTo(300, 244); c.lineTo(272, SHRED.y0); c.lineTo(196, SHRED.y0); c.closePath();
      c.fill(); c.stroke();
      c.fillStyle = 'rgba(11,26,21,0.5)'; c.fillRect(176, 244, 118, 6);
      const sg = c.createLinearGradient(SHRED.x0, 0, SHRED.x1, 0);
      sg.addColorStop(0, '#5d6f74'); sg.addColorStop(0.45, '#a9b8bc'); sg.addColorStop(1, '#4f5f63');
      c.fillStyle = sg;
      W5.rr(c, SHRED.x0, SHRED.y0, SHRED.x1 - SHRED.x0, SHRED.y1 - SHRED.y0, 10); c.fill(); c.stroke();
      /* 視窗＋對轉齒輥 */
      const wx = 234, wy = 326;
      c.fillStyle = '#0d201a'; c.beginPath(); c.arc(wx, wy, 32, 0, TAU); c.fill();
      c.save(); c.beginPath(); c.arc(wx, wy, 30, 0, TAU); c.clip();
      [-1, 1].forEach(sd => {
        const rx = wx + sd * 14, an = sd * t * 5 * (0.15 + 0.85 * shredOn);
        c.fillStyle = '#c4d0d4'; c.strokeStyle = O3.INK; c.lineWidth = 1.5;
        c.beginPath();
        for (let i = 0; i < 16; i++) {
          const rr = i % 2 ? 9 : 14, aa = an + i * TAU / 16;
          i ? c.lineTo(rx + Math.cos(aa) * rr, wy + Math.sin(aa) * rr) : c.moveTo(rx + Math.cos(aa) * rr, wy + Math.sin(aa) * rr);
        }
        c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#56646a'; c.beginPath(); c.arc(rx, wy, 3.5, 0, TAU); c.fill();
      });
      for (let i = 0; i < 8; i++) {
        const f = frac(t * 1.6 + hash(i * 3.3));
        flakeShape(c, wx + (hash(i * 5.1) - 0.5) * 30, wy - 26 + f * 52, 5, t * 6 + i, i + 7, shredOn * Math.sin(f * Math.PI));
      }
      c.restore();
      c.strokeStyle = '#c4d0d4'; c.lineWidth = 3; c.beginPath(); c.arc(wx, wy, 32, 0, TAU); c.stroke();
      if (shredOn > 0.02) {
        c.save(); c.globalAlpha *= shredOn;
        const jit = Math.sin(t * 40) * 1.2;
        c.strokeStyle = 'rgba(255,224,102,0.6)'; c.lineWidth = 2;
        [[-1, 300], [1, 300], [-1, 352], [1, 352]].forEach(p => {
          const x = p[0] < 0 ? SHRED.x0 - 6 : SHRED.x1 + 6;
          c.beginPath(); c.moveTo(x + jit, p[1] - 6); c.lineTo(x - p[0] * 3 + jit, p[1]); c.lineTo(x + jit, p[1] + 6); c.stroke();
        });
        c.restore();
      }
      /* 出料口 */
      c.fillStyle = '#56646a'; c.strokeStyle = O3.INK; c.lineWidth = 2;
      c.beginPath(); c.moveTo(220, SHRED.y1); c.lineTo(250, SHRED.y1); c.lineTo(258, SHRED.y1 + 14); c.lineTo(228, SHRED.y1 + 14); c.closePath(); c.fill(); c.stroke();

      /* ── 斜坡輸送帶 B ── */
      c.fillStyle = '#3d4c50';
      c.fillRect(BELT_B.x1 - 18, BELT_B.y1 + 14, 6, 440 - BELT_B.y1 - 14);
      c.fillRect((BELT_B.x0 + BELT_B.x1) / 2 - 3, (BELT_B.y0 + BELT_B.y1) / 2 + 14, 6, 440 - (BELT_B.y0 + BELT_B.y1) / 2 - 14);
      belt(c, BELT_B.x0, BELT_B.y0, BELT_B.x1, BELT_B.y1, t, 190);
      /* 碎片堆（出料口下方） */
      const pile = ease(seg(u, t1 + 0.2, t1 + 1.4));
      for (let i = 0; i < 22; i++) {
        const k = clamp01(pile * 22 - i);
        if (k <= 0.02) continue;
        const px = 244 + (hash(i * 2.3) - 0.5) * 44 * (1 - i / 34), py = 432 - 4 - 14 * (i / 22) * hash(i * 1.1 + 4);
        flakeShape(c, px, py, 6, hash(i) * 6 + 0.15 * Math.sin(t * 2 + i), i + 40, k);
      }
      /* 碎片流：落下 → 爬坡 → 掉進熔融槽 */
      const bLen = Math.hypot(BELT_B.x1 - BELT_B.x0, BELT_B.y1 - BELT_B.y0);
      const bx = (BELT_B.x1 - BELT_B.x0) / bLen, by = (BELT_B.y1 - BELT_B.y0) / bLen;
      for (let i = 0; i < 140; i++) {
        const e = t1 + 0.15 + i * 0.075;
        const age = u - e;
        if (age < 0 || age > 2.4) continue;
        const sd = hash(i * 7.7);
        let x, y, rot = t * 3 + i, a = 1;
        if (age < 0.3) {
          const f = age / 0.3;
          x = 240 + (sd - 0.5) * 30 + (sd - 0.5) * 30 * f; y = SHRED.y1 + 14 + f * f * 30;
        } else if (age < 0.3 + bLen / 190) {
          const d = (age - 0.3) * 190;
          x = BELT_B.x0 + bx * d + by * 6 * (sd - 0.5) + 4; y = BELT_B.y0 + by * d - 6 - 4 * sd; rot = i;
        } else {
          const f = (age - 0.3 - bLen / 190) / 0.5;
          if (f > 1) continue;
          x = BELT_B.x1 + 14 + 26 * f + 10 * sd; y = BELT_B.y1 - 6 + 30 * f * f + 20 * f;
          a = 1 - f;
        }
        flakeShape(c, x, y, 6, rot, i + 90, a);
      }
      /* 粉碎機兩側飛出的碎片 */
      for (let i = 0; i < 10; i++) {
        const per = 0.9 + 0.4 * hash(i * 3.7);
        const f = frac((u - t1) / per + hash(i * 1.9));
        if (u < t1 + 0.2) continue;
        const sd = i % 2 ? 1 : -1;
        const x = 240 + sd * (10 + 60 * f), y = SHRED.y1 + 12 - 40 * f + 70 * f * f;
        flakeShape(c, x, y, 5, t * 8 + i, i + 300, shredOn * (1 - f));
      }

      /* ── 熔融槽 ── */
      const meltLv = ease(seg(u, t2, t2 + 1.6));
      c.fillStyle = '#7d8f9c'; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(MELT.x0 + 4, MELT.y0 - 18); c.lineTo(MELT.x0 + 76, MELT.y0 - 18); c.lineTo(MELT.x0 + 62, MELT.y0); c.lineTo(MELT.x0 + 18, MELT.y0); c.closePath(); c.fill(); c.stroke();
      const mg = c.createLinearGradient(MELT.x0, 0, MELT.x1, 0);
      mg.addColorStop(0, '#5d6f74'); mg.addColorStop(0.45, '#a9b8bc'); mg.addColorStop(1, '#4f5f63');
      c.fillStyle = mg;
      W5.rr(c, MELT.x0, MELT.y0, MELT.x1 - MELT.x0, MELT.y1 - MELT.y0, 10); c.fill(); c.stroke();
      /* 加熱環 */
      const hk = ease(seg(u, t2 - 0.6, t2)), fl = 0.8 + 0.2 * Math.sin(t * 6);
      [MELT.y0 + 24, MELT.y1 - 22].forEach(yy => {
        c.fillStyle = O3.mixHex('#6a4a3a', '#ff6a2a', hk * fl); c.strokeStyle = O3.INK; c.lineWidth = 1.6;
        W5.rr(c, MELT.x0 - 6, yy - 6, MELT.x1 - MELT.x0 + 12, 12, 5); c.fill(); c.stroke();
        if (hk > 0.02) W5.glow(c, MELT.x0 - 6, yy, 22, '#ff6a2a', 0.4 * hk * fl);
        if (hk > 0.02) W5.glow(c, MELT.x1 + 6, yy, 22, '#ff6a2a', 0.4 * hk * fl);
      });
      /* 視窗：熔融 PET */
      const vx0 = MELT.x0 + 16, vx1 = MELT.x1 - 16, vy0 = MELT.y0 + 34, vy1 = MELT.y1 - 34;
      c.fillStyle = '#0d201a'; W5.rr(c, vx0, vy0, vx1 - vx0, vy1 - vy0, 8); c.fill();
      c.save(); W5.rr(c, vx0, vy0, vx1 - vx0, vy1 - vy0, 8); c.clip();
      const surf = lerp(vy1 + 2, vy0 + 6, meltLv);
      if (meltLv > 0.01) {
        const lg = c.createLinearGradient(0, surf, 0, vy1);
        lg.addColorStop(0, 'rgba(255,226,150,0.95)'); lg.addColorStop(1, 'rgba(240,160,70,0.95)');
        c.fillStyle = lg;
        c.beginPath(); c.moveTo(vx0, surf);
        for (let x = vx0; x <= vx1 + 4; x += 4) c.lineTo(x, surf + Math.sin(x * 0.2 + t * 4) * 1.6);
        c.lineTo(vx1, vy1); c.lineTo(vx0, vy1); c.closePath(); c.fill();
        for (let i = 0; i < 5; i++) {
          const f = frac(t * 0.7 + hash(i * 4.4));
          c.fillStyle = 'rgba(255,250,220,' + (0.6 * Math.sin(f * Math.PI)).toFixed(3) + ')';
          c.beginPath(); c.arc(vx0 + 10 + (vx1 - vx0 - 20) * hash(i * 2.2), lerp(vy1, surf, f), 2, 0, TAU); c.fill();
        }
      }
      /* 掉進來的碎片在液面上軟化消失 */
      for (let i = 0; i < 6; i++) {
        const f = frac(t * 0.9 + i / 6);
        if (u < t2) continue;
        const x = vx0 + 14 + (vx1 - vx0 - 28) * hash(i * 9.3);
        const y = lerp(vy0 - 4, surf, Math.min(1, f * 2));
        const melt = clamp01((f - 0.45) / 0.55);
        flakeShape(c, x, y, 6 * (1 - 0.6 * melt), i + f, i + 500, 1 - melt);
      }
      c.restore();
      c.strokeStyle = '#c4d0d4'; c.lineWidth = 2.4; W5.rr(c, vx0, vy0, vx1 - vx0, vy1 - vy0, 8); c.stroke();
      O3.thermoHeatWaves(c, MELT.x0 + 10, MELT.x0 + 70, MELT.y0 - 20, 36, t, hk * 0.7, { n: 3, col: '#ffaa78' });

      /* ── 噴絲板＋細絲 ── */
      const spx = 475, spy = MELT.y1 + 2;
      c.fillStyle = '#c4d0d4'; c.strokeStyle = O3.INK; c.lineWidth = 2;
      W5.rr(c, spx - 38, spy, 76, 14, 4); c.fill(); c.stroke();
      c.fillStyle = '#1a252c';
      for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(spx - 27 + i * 9, spy + 7, 2, 0, TAU); c.fill(); }
      const ext = ease(seg(u, t3, t3 + 0.7));
      const guide = [spx, 408];
      if (ext > 0.01) {
        for (let i = 0; i < 7; i++) {
          const x0 = spx - 27 + i * 9, y0 = spy + 14;
          const yEnd = lerp(y0, guide[1], ext);
          const fx = k => lerp(x0, guide[0], Math.pow(k, 1.6));
          const g = c.createLinearGradient(0, y0, 0, guide[1]);
          g.addColorStop(0, '#ffb060'); g.addColorStop(0.35, '#ffe6b0'); g.addColorStop(1, '#eef6f8');
          c.strokeStyle = g; c.lineWidth = 2;
          c.beginPath(); c.moveTo(x0, y0);
          for (let q = 1; q <= 12; q++) {
            const kk = q / 12, yy = lerp(y0, guide[1], kk);
            if (yy > yEnd) break;
            c.lineTo(fx(kk) + Math.sin(t * 6 + i + kk * 5) * 0.8, yy);
          }
          c.stroke();
          /* 流動亮點 */
          for (let d = 0; d < 2; d++) {
            const kk = frac(t * 1.4 + d * 0.5 + i * 0.13);
            const yy = lerp(y0, guide[1], kk);
            if (yy > yEnd) continue;
            c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(fx(kk), yy, 1.8, 0, TAU); c.fill();
          }
        }
        /* 導紗環 */
        c.strokeStyle = '#c4d0d4'; c.lineWidth = 3; c.beginPath(); c.arc(guide[0], guide[1] + 4, 6, 0, TAU); c.stroke();
      }
      /* ── 捲軸 ── */
      const wind = seg(u, t3 + 0.8, 11);
      const toSpool = ease(seg(u, t3 + 0.6, t3 + 1.0));
      const rw = lerp(SPOOL.R * 0.28 + 2, SPOOL.R * 0.86, wind);
      if (toSpool > 0.01) {
        c.strokeStyle = '#eef6f8'; c.lineWidth = 2.4;
        const ty = SPOOL.y - rw, tx = SPOOL.x + Math.sin(t * 3.2) * SPOOL.R * 0.7;
        c.beginPath(); c.moveTo(guide[0], guide[1] + 10);
        c.lineTo(lerp(guide[0], tx, toSpool), lerp(guide[1] + 10, ty, toSpool)); c.stroke();
      }
      O3.codesSpool(c, SPOOL.x, SPOOL.y, SPOOL.R, wind, u > t3 + 0.8 ? (u - t3) * 2.4 : 0, '#e9f2f4', 1);
      c.fillStyle = '#3d4c50'; c.fillRect(SPOOL.x - 3, SPOOL.y + SPOOL.R, 6, 440 - SPOOL.y - SPOOL.R);
      c.fillRect(SPOOL.x - 30, 436, 60, 6);

      /* ── 針織：T 恤逐行織出 ── */
      const ROWS = 20, rowH = (SHIRT.bot - SHIRT.top) / ROWS;
      const rf = ROWS * clamp01(seg(u, t4, 9.4));
      const done = Math.floor(rf), part = rf - done;
      const sx0 = SHIRT.cx - 118, sx1 = SHIRT.cx + 118;
      c.save(); c.setLineDash([7, 6]); c.strokeStyle = 'rgba(51,204,153,0.55)'; c.lineWidth = 2; shirtPath(c); c.stroke(); c.restore();
      c.save(); shirtPath(c); c.clip();
      for (let r = 0; r <= Math.min(done, ROWS - 1); r++) {
        const yb = SHIRT.bot - r * rowH, yt = yb - rowH;
        const dir = r % 2 ? -1 : 1;
        let xa = sx0, xb = sx1;
        if (r === done) {
          const xc = dir > 0 ? lerp(sx0, sx1, part) : lerp(sx1, sx0, part);
          if (dir > 0) xb = xc; else xa = xc;
        }
        c.fillStyle = r % 2 ? '#2fbf8f' : '#33cc99';
        c.fillRect(xa, yt, xb - xa, rowH + 0.5);
        c.strokeStyle = 'rgba(11,26,21,0.35)'; c.lineWidth = 1.3;
        for (let x = xa - ((xa - sx0) % 9); x < xb; x += 9) {
          c.beginPath(); c.moveTo(x, yt + 1); c.lineTo(x + 4.5, yb - 1); c.lineTo(x + 9, yt + 1); c.stroke();
        }
      }
      c.restore();
      const complete = rf >= ROWS;
      if (complete) {
        c.strokeStyle = O3.INK; c.lineWidth = 2.6; shirtPath(c); c.stroke();
        /* 完成掃光 */
        c.save(); shirtPath(c); c.clip();
        const sxp = sx0 - 40 + (sx1 - sx0 + 80) * frac((u - 9.4) * 0.45);
        const gg = c.createLinearGradient(sxp - 26, 0, sxp + 26, 0);
        gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,255,255,0.4)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = gg; c.fillRect(sxp - 26, SHIRT.top, 52, SHIRT.bot - SHIRT.top);
        c.restore();
        sparkle(c, SHIRT.cx + 56, SHIRT.top + 40, 9 + 3 * Math.sin(t * 5), 0.9);
        sparkle(c, SHIRT.cx - 50, SHIRT.bot - 40, 7 + 3 * Math.sin(t * 5 + 2), 0.8);
      } else if (u >= t4) {
        /* 針床＋紗嘴 */
        const ry = SHIRT.bot - done * rowH - rowH / 2;
        const dir = done % 2 ? -1 : 1;
        const cxr = dir > 0 ? lerp(sx0, sx1, part) : lerp(sx1, sx0, part);
        c.fillStyle = '#9fb0b5'; c.strokeStyle = O3.INK; c.lineWidth = 1.6;
        W5.rr(c, sx0 - 6, ry - rowH / 2 - 7, sx1 - sx0 + 12, 6, 3); c.fill(); c.stroke();
        c.strokeStyle = 'rgba(196,208,212,0.9)'; c.lineWidth = 1.4;
        for (let x = sx0; x <= sx1; x += 9) { c.beginPath(); c.moveTo(x, ry - rowH / 2 - 1); c.lineTo(x, ry - rowH / 2 + 3); c.stroke(); }
        c.fillStyle = '#ffe066'; c.strokeStyle = O3.INK;
        W5.rr(c, cxr - 8, ry - rowH / 2 - 12, 16, 12, 3); c.fill(); c.stroke();
        c.strokeStyle = '#e9f2f4'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(SPOOL.x + 20, SPOOL.y - rw + 2);
        c.quadraticCurveTo((SPOOL.x + cxr) / 2, Math.min(SPOOL.y - rw, ry) - 30, cxr, ry - rowH / 2 - 8); c.stroke();
      }
      T(c, ease(seg(u, 9.3, 9.8)), L('聚酯纖維衣', 'Polyester shirt'), SHIRT.cx, 448, COL.green, 22, 'center');
    });

    /* ── 放大鏡：熔融時鏈纏繞 → 抽絲後鏈被拉直並排 ── */
    const aL = fin(s, 3, t3 + 0.2, 0.6);
    O3.loupe(c, 652, 236, 60, aL, cc => {
      cc.fillStyle = '#0d201a'; cc.fillRect(592, 176, 120, 120);
      const cols = ['#ffe066', '#4dd2ff', '#f6f3ea', '#ff8040', '#33cc99'];
      for (let ln = 0; ln < 5; ln++) {
        const y0 = 236 + (ln - 2) * 20;
        cc.strokeStyle = cols[ln]; cc.lineWidth = 3.2; cc.lineCap = 'round'; cc.lineJoin = 'round';
        cc.beginPath();
        for (let q = 0; q <= 40; q++) {
          const x = 588 + q * 3.3;
          const fx = clamp01((x - 600) / 90);
          const amp = 12 * (1 - ease(fx));
          const yy = y0 + amp * Math.sin(q * 0.55 + ln * 1.9 - t * 3) + amp * 0.6 * Math.cos(q * 0.27 + ln - t * 2);
          q ? cc.lineTo(x, yy) : cc.moveTo(x, yy);
        }
        cc.stroke();
        for (let q = 0; q < 3; q++) {
          const f = frac(t * 0.35 + q / 3 + ln * 0.2);
          const x = 588 + f * 132;
          const fx = clamp01((x - 600) / 90), amp = 12 * (1 - ease(fx));
          const qq = (x - 588) / 3.3;
          const yy = y0 + amp * Math.sin(qq * 0.55 + ln * 1.9 - t * 3) + amp * 0.6 * Math.cos(qq * 0.27 + ln - t * 2);
          W5.ball(cc, x, yy, 4, cols[ln]);
        }
      }
    }, { from: [480, 360], leadCol: 'rgba(255,224,102,0.7)', handle: false });

    O3.caption(c, fin(s, 3, 9.2, 0.5), L('寶特瓶（PET）和運動衣的「聚酯纖維」，其實是同一家族的聚酯聚合物！', 'PET bottles and polyester sportswear belong to the same polyester family!'), COL.green);
  }

  /* ================================================================
     第 4 步：溫度安全尺（25 → 167°C）
     ================================================================ */
  const BAR = { x0: 70, x1: 890, y: 286, Tmax: 180 };
  const xOfT = T0 => lerp(BAR.x0, BAR.x1, T0 / BAR.Tmax);

  function iconBottle(c, x, y, t, k) {
    O3.codesPetBottle(c, x, y + Math.sin(t * 2.2) * 2, 52, -Math.PI / 2, 1);
    sparkle(c, x + 16, y - 18, 6 + 2 * Math.sin(t * 5), k);
  }
  function iconPipe(c, x, y, t, k, lt) {
    const g = c.createLinearGradient(0, y - 9, 0, y + 9);
    g.addColorStop(0, '#c3cdd0'); g.addColorStop(1, '#5f6d72');
    c.fillStyle = g; c.strokeStyle = O3.INK; c.lineWidth = 2;
    W5.rr(c, x - 26, y + 4, 52, 18, 4); c.fill(); c.stroke();
    for (let i = 0; i < 3; i++) {
      const f = frac(lt * 0.6 + i / 3);
      O3.codesToxicPuff(c, x - 14 + i * 14 + Math.sin(f * 6 + i) * 4, y + 2 - f * 30, 6 + 2 * f, TOX_PVC, k * Math.sin(f * Math.PI));
    }
  }
  function iconCup(c, x, y, t, k, ck) {
    const H = 40 * (1 - 0.25 * ck), dent = 6 * ck;
    c.fillStyle = O3.mixHex('#f7f6ef', '#ddd3bb', ck); c.strokeStyle = '#8a8676'; c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x - 14, y + 22); c.lineTo(x - 22 + dent, y + 22 - H * 0.5); c.lineTo(x - 22 + dent * 0.3, y + 22 - H);
    for (let q = 0; q <= 8; q++) c.lineTo(x - 22 + q * 5.5, y + 22 - H + ck * 4 * Math.sin(q * 1.6 + t * 2));
    c.lineTo(x + 22 - dent, y + 22 - H * 0.5); c.lineTo(x + 14, y + 22); c.closePath(); c.fill(); c.stroke();
    for (let i = 0; i < 2; i++) {
      const f = frac(t * 0.55 + i / 2);
      O3.codesToxicPuff(c, x - 8 + i * 16 + Math.sin(f * 6) * 3, y + 20 - H - f * 24, 6, TOX_PS, ck * k * Math.sin(f * Math.PI));
    }
  }
  function iconPot(c, x, y, t, k) {
    c.fillStyle = '#9fb0b5'; c.strokeStyle = O3.INK; c.lineWidth = 2;
    W5.rr(c, x - 26, y - 2, 52, 26, 6); c.fill(); c.stroke();
    c.fillRect(x - 32, y + 2, 6, 4); c.fillRect(x + 26, y + 2, 6, 4);
    c.fillStyle = 'rgba(110,196,245,0.75)'; c.fillRect(x - 23, y + 1, 46, 5);
    for (let i = 0; i < 4; i++) {
      const f = frac(t * 1.4 + i / 4);
      c.strokeStyle = 'rgba(235,250,255,' + (0.9 * Math.sin(f * Math.PI) * k).toFixed(3) + ')'; c.lineWidth = 1.4;
      c.beginPath(); c.arc(x - 15 + i * 10, y + 4 - 3 * f, 2 + 2 * f, 0, TAU); c.stroke();
    }
    for (let i = 0; i < 4; i++) {
      const f = frac(t * 0.6 + i / 4);
      W5.glow(c, x - 12 + i * 8 + Math.sin(f * 5 + i) * 4, y - 6 - f * 26, 7 + 6 * f, '#e8f6ff', 0.45 * k * Math.sin(f * Math.PI));
    }
  }
  function iconBox(c, x, y, t, k) {
    c.fillStyle = 'rgba(240,238,226,0.85)'; c.strokeStyle = '#a9a690'; c.lineWidth = 2;
    W5.rr(c, x - 24, y - 4, 48, 26, 4); c.fill(); c.stroke();
    c.fillStyle = '#9fd8ec'; c.strokeStyle = '#4f8796';
    W5.rr(c, x - 27, y - 10, 54, 8, 3); c.fill(); c.stroke();
    O3.okBadge(c, x + 22, y - 16, 11, true, k * (0.9 + 0.1 * Math.sin(t * 4)));
  }

  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 4, 0, 0.4), L('一張溫度安全尺，記牢常見塑膠的耐熱界線！', 'One Temperature Scale for Every Plastic Limit!'), COL.yellow);
    const aB = fin(s, 4, 0.2, 0.5);
    const tc = kf(u, [[0.7, 25], [2.2, 60], [2.6, 60], [3.4, 70], [4.4, 90, 'lin'], [4.8, 90], [5.5, 100], [5.9, 100], [7.8, 167]]);
    const hx = xOfT(tc);

    /* 刻度軌道 */
    withA(c, aB, () => {
      c.fillStyle = 'rgba(11,26,21,0.92)'; c.strokeStyle = 'rgba(246,243,234,0.4)'; c.lineWidth = 2.5;
      W5.rr(c, BAR.x0 - 6, BAR.y - 15, BAR.x1 - BAR.x0 + 22, 30, 15); c.fill(); c.stroke();
      /* 球部 */
      const bulbCol = O3.mixHex('#4dd2ff', '#ff5d4d', seg(tc, 25, 167));
      W5.glow(c, BAR.x0 - 18, BAR.y, 44, bulbCol, 0.25);
      c.fillStyle = 'rgba(11,26,21,0.92)'; c.beginPath(); c.arc(BAR.x0 - 18, BAR.y, 24, 0, TAU); c.fill(); c.stroke();
      W5.ball(c, BAR.x0 - 18, BAR.y, 18, bulbCol);
      /* 小刻度 */
      c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 1.4;
      for (let T0 = 0; T0 <= 180; T0 += 10) {
        const x = xOfT(T0);
        c.beginPath(); c.moveTo(x, BAR.y + 15); c.lineTo(x, BAR.y + (T0 % 50 ? 21 : 26)); c.stroke();
      }
      /* 液柱 */
      const g = c.createLinearGradient(BAR.x0, 0, BAR.x1, 0);
      g.addColorStop(0, '#4dd2ff'); g.addColorStop(0.33, '#ffe066'); g.addColorStop(0.5, '#f472b6');
      g.addColorStop(0.56, '#ff8040'); g.addColorStop(0.93, '#33cc99'); g.addColorStop(1, '#33cc99');
      c.fillStyle = g;
      W5.rr(c, BAR.x0 - 10, BAR.y - 10, Math.max(20, hx - BAR.x0 + 10), 20, 10); c.fill();
      /* 流動波紋 */
      c.save(); W5.rr(c, BAR.x0 - 10, BAR.y - 10, Math.max(20, hx - BAR.x0 + 10), 20, 10); c.clip();
      c.fillStyle = 'rgba(255,255,255,0.22)';
      for (let x = BAR.x0 - 40 + frac(t * 0.8) * 40; x < hx; x += 40) { c.fillRect(x, BAR.y - 8, 12, 4); }
      /* 結果停留：掃光 */
      const sw = seg(u, 8.2, 8.8);
      if (sw > 0) {
        const sx = BAR.x0 - 60 + (BAR.x1 - BAR.x0 + 120) * frac((u - 8.2) * 0.5);
        const sg = c.createLinearGradient(sx - 40, 0, sx + 40, 0);
        sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,' + (0.7 * sw).toFixed(3) + ')'); sg.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = sg; c.fillRect(sx - 40, BAR.y - 12, 80, 24);
      }
      c.restore();
      /* 液柱前端亮點 */
      W5.glow(c, hx, BAR.y, 26, '#ffffff', 0.35 + 0.15 * Math.sin(t * 6));
    });

    /* 溫度讀數（跟著液柱前端） */
    const zone = tc >= 166 ? COL.green : tc >= 99.5 ? COL.yellow : tc >= 70 ? COL.pink : tc >= 59.5 ? COL.coral : COL.teal;
    P(c, aB, Math.round(tc) + '°C', Math.min(898, hx + 56), BAR.y, zone, 24, 'center', true);

    /* 門檻卡片 */
    const CW = 220, CH = 140;
    const stops = [
      { T: 25, t0: 0.7, top: true, cx: 184, deg: '25°C', title: L('常溫冷飲', 'Room temp'), sub: L('PET・PE 安全 ✔', 'PET & PE safe ✔'), col: COL.teal, icon: 'bottle' },
      { T: 60, t0: 2.2, top: false, cx: 322, deg: '60°C', title: L('PVC 警戒', 'PVC limit'), sub: L('超過釋致癌物 ✕', 'Carcinogens ✕'), col: COL.coral, icon: 'pipe' },
      { T: 80, t0: 3.4, top: true, cx: 435, deg: '70–90°C', title: L('PS 保麗龍', 'PS foam'), sub: L('變形釋毒物 ✕', 'Warps, toxins ✕'), col: COL.pink, icon: 'cup' },
      { T: 100, t0: 5.5, top: false, cx: 548, deg: '100°C', title: L('沸水蒸氣', 'Boiling'), sub: L('一般塑膠易軟化', 'Plastics soften'), col: COL.yellow, icon: 'pot' },
      { T: 167, t0: 7.8, top: true, cx: 826, deg: '167°C', title: L('PP 熔點', 'PP melts'), sub: L('耐熱・可蒸氣消毒', 'Steam-safe ✔'), col: COL.green, icon: 'box' }
    ];
    stops.forEach((st, i) => {
      const pk = seg(u, st.t0, st.t0 + 0.55);
      const a = aB * clamp01(pk * 2.2);
      const tx = st.T === 80 ? xOfT(70) : xOfT(st.T);
      /* 門檻刻度（一開始就在，彈出時亮起） */
      withA(c, aB, () => {
        c.strokeStyle = W5.rgba(st.col, 0.35 + 0.65 * clamp01(pk * 2)); c.lineWidth = 3;
        if (st.T === 80) {
          c.fillStyle = W5.rgba(st.col, 0.18 + 0.3 * clamp01(pk * 2) * (tc < 90 && tc > 70 ? 0.6 + 0.4 * Math.sin(t * 8) : 0.6));
          W5.rr(c, xOfT(70), BAR.y - 16, xOfT(90) - xOfT(70), 32, 6); c.fill(); c.stroke();
        } else {
          c.beginPath(); c.moveTo(tx, BAR.y - 18); c.lineTo(tx, BAR.y + 18); c.stroke();
        }
      });
      /* 跨過門檻時的光環 */
      const burst = seg(u, st.t0, st.t0 + 0.8);
      if (burst > 0 && burst < 1) {
        c.save(); c.strokeStyle = W5.rgba(st.col, 1 - burst); c.lineWidth = 3;
        c.beginPath(); c.arc(st.T === 80 ? xOfT(80) : tx, BAR.y, 14 + 40 * burst, 0, TAU); c.stroke(); c.restore();
      }
      if (a <= 0.02) return;
      const sc = lerp(0.6, 1, backOut(pk));
      const cy0 = st.top ? 98 : 334;
      const cx = st.cx;
      /* 連接線 */
      withA(c, a, () => {
        c.strokeStyle = st.col; c.lineWidth = 2.4;
        const ax = st.T === 80 ? xOfT(80) : tx;
        c.beginPath();
        if (st.top) { c.moveTo(ax, BAR.y - 18); c.lineTo(ax, BAR.y - 34); c.lineTo(cx, cy0 + CH + 6); }
        else { c.moveTo(ax, BAR.y + 18); c.lineTo(ax, BAR.y + 30); c.lineTo(cx, cy0 - 6); }
        c.stroke();
      });
      c.save(); c.globalAlpha *= a;
      c.translate(cx, cy0 + CH / 2); c.scale(sc, sc); c.translate(-cx, -(cy0 + CH / 2));
      const x0 = cx - CW / 2;
      const breathe = u > 8.2 ? 0.5 + 0.5 * Math.sin(t * 2.5 + i * 1.2) : 0;
      if (breathe > 0) W5.glow(c, cx, cy0 + CH / 2, 130, st.col, 0.08 * breathe);
      O3.panel(c, x0, cy0, CW, CH, { col: st.col, bg: 'rgba(17,38,31,0.95)', r: 14, lw: 2.4 });
      T(c, 1, st.deg, x0 + 14, cy0 + 24, st.col, 24, 'left');
      T(c, 1, st.title, x0 + 14, cy0 + 68, COL.white, 22, 'left');
      T(c, 1, st.sub, cx, cy0 + 114, st.col, 22, 'center');
      const ix = x0 + CW - 46, iy = cy0 + 48, lt = u - st.t0;
      c.save(); c.translate(ix, iy); c.scale(1.35, 1.35); c.translate(-ix, -iy);
      if (st.icon === 'bottle') iconBottle(c, ix, iy, t, 1);
      else if (st.icon === 'pipe') iconPipe(c, ix, iy, t, 1, lt);
      else if (st.icon === 'cup') iconCup(c, ix, iy, t, 1, clamp01(seg(tc, 70, 90)));
      else if (st.icon === 'pot') iconPot(c, ix, iy, t, 1);
      else iconBox(c, ix, iy, t, 1);
      c.restore();
      c.restore();
    });

    O3.caption(c, fin(s, 4, 8.4, 0.5), L('考前必背：PVC >60°C 危險、PS 保麗龍 70–90°C 危險、PP 熔點 167°C 耐蒸氣！', 'Remember: PVC >60 °C, PS foam 70–90 °C hazard; PP melts at 167 °C!'), COL.yellow);
  }

  W5.register('codes', {
    canvas: 'cvs-codes',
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
