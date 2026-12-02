/* ==================================================================
   organics_4_denat_1202_v1.js ｜ 蛋白質變性（cvs-denat，960×540）
   四步：
     1 生蛋白：玻碗裡的生蛋（蛋白透明、玻棒挑起會牽絲流回）→ 放大鏡推近：許多蛋白質分散在水中，
       鏡頭推到一顆：長鏈摺成「螺旋＋片狀」的緊緻球，黃色虛線＝維持摺疊的微弱吸引力
     2 高溫：平底鍋加熱、溫度計 25 → 80°C、熱浪；蛋白由邊緣往內變白；放大鏡：分子越震越快，
       摺疊虛線一條條斷開（火花）→ 鏈攤開 → 三條鏈彼此纏成一團
     3 強酸、強鹼、酒精三個小場景依序：滴管垂直懸在燒杯口正上方、液滴垂直落下 → 白色凝塊沉下；
       每格小放大鏡裡摺疊被破壞、纏結；最後蓋章「光、酒精也會」
     4 放涼（80 → 25°C）、加冷水用玻棒攪拌：微觀仍纏結；左右對照「摺疊（有功能）／打結（失去功能）」，
       形狀對的「小積木」能嵌進摺疊的凹槽、遇到打結的分子被彈開；蓋章「✕ 不可逆」「化學變化」
   示意說明：蛋白質為平面珠串示意（20 顆胺基酸珠、螺旋／片狀比例與大小不按比例；真實蛋白質有數百個胺基酸）；
            珠色只代表「不同種胺基酸」；黃色虛線代表維持摺疊的微弱吸引力（示意）；
            滴管中鹽酸、氫氧化鈉、酒精實際為無色，此處淡色只為辨識；溫度約 80°C 為示意；
            第 4 步「小積木嵌入凹槽」是「形狀決定功能」的比喻示意。
   胺基酸珠色、骨架線色與 organics_4_nutri 第 3 步／organics_3 mono 第 3 步一致；水分子用 O4.water。
   draw 為時間純函式（只看 s.n / s.u / s.t），粒子一律用 W5.hash＋解析式；不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O4 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = O4.L, T = O4.T, P = O4.P, fin = O4.fin, withA = O4.withA, mixHex = O4.mixHex;

  const AA = ['#ff8040', '#f472b6', '#ffe066', '#33cc99'];   /* 胺基酸珠色（同 nutri 第 3 步） */
  const WOOL = '#e3cfa9';                                     /* 蛋白質骨架線色 */
  const BOND_Y = '#ffe066';                                   /* 摺疊吸引力虛線 */
  const EGG_RAW = 'rgba(232,238,206,0.30)';
  const EGG_WHITE = '#f2efe6';

  /* ── 小工具 ── */
  const back = k => { k = clamp01(k); const s = 1.70158; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
  const bump = (u, a, b, c2, d) => seg(u, a, b) * (1 - seg(u, c2, d));
  const frac = v => v - Math.floor(v);

  function spark(c, x, y, k, col, sc) {
    if (k <= 0.01 || k >= 0.99) return;
    const a = 1 - k, s = sc || 1;
    c.save();
    W5.glow(c, x, y, (12 + 22 * k) * s, col || COL.yellow, 0.75 * a);
    c.lineCap = 'round'; c.lineWidth = 2.4 * Math.max(0.6, s);
    c.strokeStyle = 'rgba(255,246,200,' + (0.95 * a).toFixed(3) + ')';
    for (let i = 0; i < 8; i++) {
      const an = i / 8 * TAU + 0.3, r0 = (5 + 12 * k) * s, r1 = (10 + 22 * ease(k)) * s;
      c.beginPath(); c.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); c.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); c.stroke();
    }
    c.restore();
  }

  /* ================================================================
     蛋白質鏈模型（解析式）：摺疊 F → 攤開 U → 纏結 G，加上熱震動
     ================================================================ */
  const NB = 20;
  const PAIRS = [[10, 19], [11, 18], [12, 17], [13, 16], [1, 5], [3, 7], [4, 12]];
  const BREAK_ORDER = [3, 5, 1, 6, 0, 4, 2];   /* 斷開順序（示意） */

  function foldF(q, t, ph0) {
    const H = qq => { const ph = qq * 1.745 + t * 0.9 + ph0; return { x: -28 + 15 * Math.sin(ph), y: -40 + qq * 9.6, d: Math.cos(ph) }; };
    const S = qq => {
      if (qq <= 14) return { x: 2 * Math.cos(qq * Math.PI), y: 44 - (qq - 10) * 21, d: 0 };
      if (qq < 15) { const a = (qq - 14) * Math.PI; return { x: 12 - 12 * Math.cos(a), y: -40 - 14 * Math.sin(a), d: 0 }; }
      return { x: 24 + 2 * Math.cos(qq * Math.PI), y: -40 + (qq - 15) * 21, d: 0 };
    };
    let p;
    if (q <= 9) p = H(q);
    else if (q < 10) { const A = H(9), B = S(10), k = ease(q - 9); p = { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k) + 12 * Math.sin(k * Math.PI), d: A.d * (1 - k) }; }
    else p = S(q);
    return { x: p.x + 2, y: p.y + 2, d: p.d };
  }
  const unfoldU = (q, sd) => ({ x: (q - 9.5) * 12, y: 15 * Math.sin(q * 1.3 + sd), d: 0.5 * Math.sin(q * 1.3 + sd + 1.2) });
  const tangleG = (q, m) => {
    const ph = m * 2.1 + 0.4, ps = m * 1.3 + 1.1;
    const an = q * (0.86 + 0.07 * m) + ph + 1.1 * Math.sin(q * 0.37 + m * 1.7), rho = 0.55 + 0.45 * Math.sin(q * 0.57 + ps) * Math.cos(q * 0.23 + m);
    return { x: rho * Math.cos(an), y: 0.82 * rho * Math.sin(an), d: Math.sin(q * 0.9 + ph * 1.3) };
  };

  /* S：{cx,cy,sc,rot,t,seed,k1,k2,tx,ty,tr,th,m,shake} */
  function chainPos(S, q) {
    const k1 = ease(clamp01((S.k1 || 0) * 1.5 - 0.5 * q / 19));
    const F = foldF(q, S.t, S.seed), U = unfoldU(q, S.seed);
    const lx = lerp(F.x, U.x, k1), ly = lerp(F.y, U.y, k1);
    let d = lerp(F.d, U.d, k1);
    const a = (S.rot || 0) + (S.th || 0) * k1, cr = Math.cos(a), sr = Math.sin(a);
    let x = S.cx + (lx * cr - ly * sr) * S.sc, y = S.cy + (lx * sr + ly * cr) * S.sc;
    if (S.k2 > 0) {
      const k2 = ease(clamp01(S.k2 * 1.4 - 0.4 * q / 19));
      const G = tangleG(q, S.m || 0);
      x = lerp(x, S.tx + G.x * S.tr, k2); y = lerp(y, S.ty + G.y * S.tr, k2); d = lerp(d, G.d, k2);
    }
    const sh = (S.shake || 0) * Math.max(0.5, S.sc);
    x += sh * Math.sin(S.t * 13.7 + q * 2.3 + S.seed * 5);
    y += sh * Math.cos(S.t * 12.1 + q * 1.9 + S.seed * 3);
    return { x, y, d };
  }

  function drawChains(c, specs) {
    const runsB = [], runsF = [], beads = [];
    specs.forEach(S => {
      const pts = [];
      for (let q = 0; q <= 19 + 1e-6; q += 0.2) pts.push(chainPos(S, Math.min(q, 19)));
      let cur = null;
      for (let k = 1; k < pts.length; k++) {
        const fr = (pts[k - 1].d + pts[k].d) / 2 >= 0;
        if (!cur || cur.fr !== fr) { cur = { fr, pts: [pts[k - 1]], sc: S.sc }; (fr ? runsF : runsB).push(cur); }
        cur.pts.push(pts[k]);
      }
      for (let i = 0; i < NB; i++) beads.push({ i, p: chainPos(S, i), S });
    });
    beads.sort((a, b) => a.p.d - b.p.d);
    const drawBead = ({ i, p, S }) => {
      const r = 8 * S.sc * (1 + 0.16 * p.d);
      const col = mixHex(AA[i % 4], '#0b1a15', 0.34 * (1 - p.d) / 2);
      O4.aminoBead(c, p.x, p.y, Math.max(3, r), col, { glow: S.glow ? AA[i % 4] : null });
    };
    runsB.forEach(r => O4.polymerChain(c, r.pts, mixHex(WOOL, '#0b1a15', 0.35), Math.max(1.6, 3.5 * r.sc)));
    beads.filter(b => b.p.d < 0).forEach(drawBead);
    runsF.forEach(r => O4.polymerChain(c, r.pts, WOOL, Math.max(1.6, 3.5 * r.sc)));
    beads.filter(b => b.p.d >= 0).forEach(drawBead);
  }

  /* 摺疊吸引力虛線；brk[j] 0..1 為第 j 條的斷開進度 */
  function foldBonds(c, S, brk, hi) {
    const fade = 1 - ease(clamp01((S.k1 || 0) * 2.5));
    if (fade <= 0.02) return;
    const lw = Math.max(1.5, 2.4 * S.sc);
    PAIRS.forEach(([a, b], j) => {
      const A = chainPos(S, a), B = chainPos(S, b), bk = brk ? brk[j] : 0;
      const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
      c.save();
      c.globalAlpha *= fade;
      c.lineCap = 'round';
      if (bk < 0.3) {
        const fl = bk > 0.02 ? 0.55 + 0.45 * Math.sin(S.t * 40 + j) : 0.75 + 0.25 * Math.sin(S.t * 3 + j);
        if (hi) W5.glow(c, mx, my, 16 * S.sc + 6, BOND_Y, 0.25 * hi);
        c.globalAlpha *= fl;
        c.strokeStyle = BOND_Y; c.lineWidth = lw * (1 + 0.6 * (hi || 0));
        c.setLineDash([4 * Math.max(0.7, S.sc), 4 * Math.max(0.7, S.sc)]); c.lineDashOffset = -S.t * 10;
        c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke();
      } else {
        const s2 = ease(seg(bk, 0.3, 1));
        c.globalAlpha *= 1 - s2;
        c.strokeStyle = BOND_Y; c.lineWidth = lw; c.setLineDash([4, 4]);
        const f = 0.42 * (1 - s2);
        c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(lerp(A.x, mx, f * 2), lerp(A.y, my, f * 2)); c.stroke();
        c.beginPath(); c.moveTo(B.x, B.y); c.lineTo(lerp(B.x, mx, f * 2), lerp(B.y, my, f * 2)); c.stroke();
      }
      c.restore();
      if (bk > 0.25) spark(c, mx, my, seg(bk, 0.25, 0.8), COL.yellow, Math.max(0.45, S.sc));
    });
  }
  const breaksFor = (u, t0, span, m, nM) => PAIRS.map((_, j) => {
    const tb = t0 + (BREAK_ORDER[j] * nM + m) / (PAIRS.length * nM) * span;
    return seg(u, tb, tb + 0.6);
  });

  /* ================================================================
     宏觀器材：玻碗生蛋、平底鍋煎蛋、溫度計、滴管、凝塊
     ================================================================ */
  function yolk(c, x, y, rx, ry, t) {
    c.save();
    W5.glow(c, x, y, rx * 1.4, '#ffb52e', 0.25);
    const g = c.createRadialGradient(x - rx * 0.35, y - ry * 0.5, 2, x, y, rx);
    g.addColorStop(0, '#fff3b0'); g.addColorStop(0.3, '#ffc93c'); g.addColorStop(1, '#d9821a');
    c.fillStyle = g; c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = 1.6;
    c.beginPath(); c.ellipse(x, y, rx, ry * (1 + 0.03 * Math.sin(t * 3)), 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)';
    c.beginPath(); c.ellipse(x - rx * 0.35, y - ry * 0.4, rx * 0.22, ry * 0.18, -0.3, 0, TAU); c.fill();
    c.restore();
  }

  /* 玻碗＋生蛋；rod：{tipX,tipY}，strand：牽絲 0..1，drop：落下中的液滴 */
  function drawBowl(c, cx, rimY, t, a, rod, strand, drop) {
    withA(c, a, () => {
      const RX = 150, RY = 30, D = 104;
      const body = () => { c.beginPath(); c.moveTo(cx - RX, rimY); c.bezierCurveTo(cx - RX + 6, rimY + D * 0.9, cx - 40, rimY + D, cx, rimY + D); c.bezierCurveTo(cx + 40, rimY + D, cx + RX - 6, rimY + D * 0.9, cx + RX, rimY); c.ellipse(cx, rimY, RX, RY, 0, 0, Math.PI, true); c.closePath(); };
      /* 碗後緣 */
      c.strokeStyle = 'rgba(215,240,252,0.45)'; c.lineWidth = 2.4;
      c.beginPath(); c.ellipse(cx, rimY, RX, RY, 0, Math.PI, TAU); c.stroke();
      c.fillStyle = 'rgba(185,228,242,0.08)'; body(); c.fill();
      /* 玻棒（先畫，被蛋白液染色） */
      if (rod) O4.glassRod(c, rod.tipX + 50, rod.tipY - 118, rod.tipX, rod.tipY, {});
      /* 蛋白液 */
      const sy = rimY + 26;
      c.save(); body(); c.clip();
      c.fillStyle = EGG_RAW;
      c.beginPath(); c.moveTo(cx - RX, sy);
      for (let x = cx - RX; x <= cx + RX; x += 6) c.lineTo(x, sy + 2.2 * Math.sin((x - cx) * 0.05 + t * 2.4));
      c.lineTo(cx + RX, rimY + D + 4); c.lineTo(cx - RX, rimY + D + 4); c.closePath(); c.fill();
      c.restore();
      c.fillStyle = 'rgba(240,246,220,0.22)'; c.strokeStyle = 'rgba(250,255,235,0.6)'; c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(cx, sy, RX - 14, 20, 0, 0, TAU); c.fill(); c.stroke();
      /* 液面流動反光 */
      c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 2;
      for (let k = 0; k < 3; k++) {
        const ph = frac(t * 0.25 + k / 3), xx = cx - 100 + 200 * ph;
        c.globalAlpha = Math.sin(ph * Math.PI) * 0.8 * a;
        c.beginPath(); c.ellipse(xx, sy - 2 + 6 * k - 6, 18, 3, 0, 0, TAU); c.stroke();
      }
      c.globalAlpha = a;
      yolk(c, cx + 30, sy - 4, 32, 15, t);
      /* 牽絲 */
      if (rod && strand > 0.02) {
        const x0 = rod.tipX, y0 = rod.tipY, y1 = sy - 2;
        const w = lerp(9, 1.6, strand);
        c.save(); c.lineCap = 'round';
        c.strokeStyle = 'rgba(236,242,214,0.55)'; c.lineWidth = w;
        c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 - 6 * Math.sin(t * 3), (y0 + y1) / 2, x0, y1); c.stroke();
        c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = Math.max(1, w * 0.3);
        c.beginPath(); c.moveTo(x0 - w * 0.2, y0); c.lineTo(x0 - w * 0.2, y1); c.stroke();
        c.restore();
      }
      if (drop) {
        c.fillStyle = 'rgba(236,242,214,0.7)';
        c.beginPath(); c.ellipse(drop.x, drop.y, 5, 7, 0, 0, TAU); c.fill();
      }
      /* 碗前緣與高光 */
      c.strokeStyle = 'rgba(215,240,252,0.85)'; c.lineWidth = 2.6;
      body(); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 3;
      c.beginPath(); c.ellipse(cx, rimY + 8, RX - 18, D - 18, 0, 2.3, 2.9); c.stroke();
    });
  }

  const blobR = (th, R, sd) => R * (1 + 0.1 * Math.sin(3 * th + 0.7 + sd) + 0.06 * Math.sin(5 * th + 2.1 + sd));
  function eggBlobPath(c, R, sd, wob) {
    c.beginPath();
    for (let k = 0; k <= 48; k++) {
      const th = k / 48 * TAU, r = blobR(th, R, sd) + wob * Math.sin(2 * th);
      const x = Math.cos(th) * r, y = Math.sin(th) * r;
      k ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath();
  }

  /* 平底鍋（側上視）＋煎蛋；wk 變白程度；flameK 火焰；a 透明度 */
  function drawPan(c, cx, cy, t, wk, flameK, a) {
    withA(c, a, () => {
      /* 爐頭 */
      c.fillStyle = '#2a3a35'; c.strokeStyle = 'rgba(11,26,21,0.9)'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(cx, cy + 96, 76, 13, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#41534d';
      c.beginPath(); c.ellipse(cx, cy + 92, 52, 8, 0, 0, TAU); c.fill();
      if (flameK > 0.02) for (let i = 0; i < 7; i++) {
        const fx = cx - 48 + i * 16;
        O4.flame(c, fx, cy + 92, 40 * flameK * (0.85 + 0.15 * Math.sin(t * 7 + i)), t, { seed: i * 1.7, a: flameK, w: 12 });
      }
      /* 爐架 */
      c.strokeStyle = '#1a252c'; c.lineWidth = 5; c.lineCap = 'round';
      [[-80, -60], [80, 60]].forEach(([a0, a1]) => { c.beginPath(); c.moveTo(cx + a0, cy + 98); c.lineTo(cx + a1, cy + 64); c.stroke(); });
      /* 鍋柄 */
      c.lineCap = 'round';
      c.strokeStyle = O4.INK; c.lineWidth = 17;
      c.beginPath(); c.moveTo(cx - 140, cy + 4); c.lineTo(cx - 218, cy - 26); c.stroke();
      c.strokeStyle = '#4a3a2e'; c.lineWidth = 12;
      c.beginPath(); c.moveTo(cx - 150, cy + 1); c.lineTo(cx - 218, cy - 26); c.stroke();
      /* 鍋身側面 */
      const g = c.createLinearGradient(0, cy, 0, cy + 66);
      g.addColorStop(0, '#5e6b70'); g.addColorStop(1, '#2b3438');
      c.fillStyle = g; c.strokeStyle = O4.INK; c.lineWidth = 2.4;
      c.beginPath(); c.ellipse(cx, cy, 150, 46, 0, 0, Math.PI); c.lineTo(cx - 132, cy + 62);
      c.ellipse(cx, cy + 62, 132, 14, 0, Math.PI, 0, true); c.closePath(); c.fill(); c.stroke();
      /* 鍋內面 */
      const g2 = c.createRadialGradient(cx - 30, cy - 10, 10, cx, cy, 150);
      g2.addColorStop(0, '#4b565b'); g2.addColorStop(1, '#2a3236');
      c.fillStyle = g2; c.beginPath(); c.ellipse(cx, cy, 142, 41, 0, 0, TAU); c.fill();
      c.strokeStyle = '#8e9ca1'; c.lineWidth = 3;
      c.beginPath(); c.ellipse(cx, cy, 150, 46, 0, 0, TAU); c.stroke();
      /* 煎蛋 */
      c.save(); c.translate(cx + 4, cy + 2); c.scale(1, 0.33);
      const R = 98, wob = 2.5 * (1 - wk) * Math.sin(t * 2.6);
      eggBlobPath(c, R, 0, wob);
      c.fillStyle = EGG_RAW; c.fill();
      c.strokeStyle = 'rgba(250,255,235,0.55)'; c.lineWidth = 2.4; c.stroke();
      if (wk > 0.01) {
        const fr = Math.max(0.001, 1 - wk);
        const g3 = c.createRadialGradient(0, 0, 0, 0, 0, R * 1.18);
        const a0 = 0.96 * seg(wk, 0.82, 1);
        g3.addColorStop(0, 'rgba(242,239,230,' + a0.toFixed(3) + ')');
        g3.addColorStop(Math.max(0, fr - 0.16), 'rgba(242,239,230,' + a0.toFixed(3) + ')');
        g3.addColorStop(fr, 'rgba(242,239,230,0.96)');
        g3.addColorStop(1, 'rgba(242,239,230,0.96)');
        eggBlobPath(c, R, 0, wob);
        c.fillStyle = g3; c.fill();
        c.strokeStyle = 'rgba(214,206,186,' + (0.8 * wk).toFixed(3) + ')'; c.lineWidth = 3; c.stroke();
      }
      c.restore();
      /* 邊緣小氣泡（加熱中） */
      if (wk > 0.02 && wk < 0.999 && flameK > 0.1) {
        for (let i = 0; i < 10; i++) {
          const ph = frac(t * 0.9 + hash(i * 3.3)), th = hash(i * 7.7) * TAU;
          const r = blobR(th, 98, 0) * (0.75 + 0.2 * hash(i + 2));
          const bx = cx + 4 + Math.cos(th) * r, by = cy + 2 + Math.sin(th) * r * 0.33;
          c.globalAlpha = a * Math.sin(ph * Math.PI) * 0.8;
          c.strokeStyle = '#ffffff'; c.lineWidth = 1.4;
          c.beginPath(); c.arc(bx, by - 2, 2 + 3 * ph, 0, TAU); c.stroke();
        }
        c.globalAlpha = a;
      }
      yolk(c, cx - 8, cy - 4, 30, 14, t);
    });
  }

  function thermometer(c, x, yTop, yBot, temp, a) {
    withA(c, a, () => {
      const hot = clamp01((temp - 25) / 55);
      const col = mixHex('#4dd2ff', '#ff5d4d', hot);
      c.fillStyle = 'rgba(200,235,250,0.14)'; c.strokeStyle = 'rgba(225,245,255,0.85)'; c.lineWidth = 2.4;
      W5.rr(c, x - 10, yTop, 20, yBot - yTop, 10); c.fill(); c.stroke();
      c.beginPath(); c.arc(x, yBot + 10, 17, 0, TAU); c.fill(); c.stroke();
      const lev = yBot - (yBot - yTop - 12) * clamp01(temp / 100);
      W5.glow(c, x, yBot + 10, 30, col, 0.25 + 0.35 * hot);
      W5.ball(c, x, yBot + 10, 13, col);
      c.fillStyle = col; W5.rr(c, x - 4.5, lev, 9, yBot + 6 - lev, 4.5); c.fill();
      c.strokeStyle = 'rgba(225,245,255,0.6)'; c.lineWidth = 1.6;
      for (let k = 0; k <= 10; k++) {
        const yy = yBot - (yBot - yTop - 12) * k / 10;
        c.beginPath(); c.moveTo(x + 10, yy); c.lineTo(x + (k % 5 ? 16 : 22), yy); c.stroke();
      }
    });
    T(c, a, Math.round(temp) + '°C', x, yTop - 24, mixHex('#8fd8ff', '#ff8040', clamp01((temp - 25) / 55)), 26, 'center', true);
  }

  /* 滴管：尖端在 (x, tipY)，垂直；sq 擠壓 0..1 */
  function dropper(c, x, tipY, liq, sq, a) {
    withA(c, a, () => {
      const top = tipY - 92;
      c.fillStyle = liq;
      c.beginPath(); c.moveTo(x - 5, tipY - 58); c.lineTo(x + 5, tipY - 58); c.lineTo(x + 5, tipY - 16); c.lineTo(x + 1.6, tipY - 1); c.lineTo(x - 1.6, tipY - 1); c.lineTo(x - 5, tipY - 16); c.closePath(); c.fill();
      c.fillStyle = 'rgba(200,235,250,0.14)'; c.strokeStyle = 'rgba(225,245,255,0.88)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x - 7, top); c.lineTo(x + 7, top); c.lineTo(x + 7, tipY - 18); c.lineTo(x + 2.4, tipY); c.lineTo(x - 2.4, tipY); c.lineTo(x - 7, tipY - 18); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#2f3b37'; W5.rr(c, x - 10, top - 6, 20, 8, 3); c.fill();
      const rx = 13 * (1 + 0.28 * sq), ry = 21 * (1 - 0.18 * sq);
      const g = c.createRadialGradient(x - 4, top - 26, 2, x, top - 20, 22);
      g.addColorStop(0, '#f08a7a'); g.addColorStop(0.5, '#c84a3f'); g.addColorStop(1, '#7c2a24');
      c.fillStyle = g; c.strokeStyle = O4.INK; c.lineWidth = 2;
      c.beginPath(); c.ellipse(x, top - 6 - ry, rx, ry, 0, 0, TAU); c.fill(); c.stroke();
    });
  }

  function curd(c, x, y, r, sd, a) {
    if (a <= 0.02 || r < 0.5) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.beginPath();
    for (let k = 0; k <= 12; k++) {
      const th = k / 12 * TAU, rr = r * (1 + 0.22 * Math.sin(3 * th + sd * 7) + 0.12 * Math.sin(5 * th + sd * 3));
      k ? c.lineTo(x + Math.cos(th) * rr, y + Math.sin(th) * rr * 0.8) : c.moveTo(x + Math.cos(th) * rr, y + Math.sin(th) * rr * 0.8);
    }
    c.closePath();
    const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r * 1.2);
    g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#cfc8b6');
    c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(11,26,21,0.4)'; c.lineWidth = 1.2; c.stroke();
    c.restore();
  }

  /* 形狀小積木（「形狀決定功能」比喻） */
  function keyPiece(c, x, y, rot, a, glow) {
    withA(c, a, () => {
      if (glow) W5.glow(c, x, y, 40, COL.green, 0.5 * glow);
      c.save(); c.translate(x, y); c.rotate(rot);
      const g = c.createLinearGradient(-14, -14, 14, 14);
      g.addColorStop(0, '#c9f3ff'); g.addColorStop(1, '#2fa6d0');
      c.fillStyle = g; c.strokeStyle = O4.INK; c.lineWidth = 2.4; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(-16, -12); c.lineTo(16, -12); c.lineTo(5, 13); c.lineTo(-5, 13); c.closePath(); c.fill(); c.stroke();
      c.restore();
    });
  }

  /* ================================================================
     第 1 步：生蛋白 → 放大鏡推近：摺疊的蛋白質
     ================================================================ */
  const L1 = { x: 690, y: 266, r: 160 };
  const W1 = [
    { x: 0, y: 0, seed: 0.0 }, { x: -235, y: -150, seed: 1.3 }, { x: 232, y: -140, seed: 2.6 },
    { x: -248, y: 146, seed: 3.9 }, { x: 244, y: 152, seed: 5.2 }, { x: 14, y: -262, seed: 6.5 }, { x: -12, y: 266, seed: 7.8 }
  ];
  const WAT = Array.from({ length: 22 }, (_, i) => ({ x: (hash(i * 3.1 + 1) - 0.5) * 680, y: (hash(i * 5.7 + 2) - 0.5) * 640, a: hash(i * 9.3) * TAU }));

  function rodCycle(u) {
    const top = { tipX: 206, tipY: 252 };
    if (u < 0.9) return { rod: top, strand: 0, drop: null };
    const ph = frac((u - 0.9) / 3.4);
    const deep = 352;
    let tipY, strand = 0, drop = null;
    if (ph < 0.25) tipY = lerp(252, deep, ease(ph / 0.25));
    else if (ph < 0.35) tipY = deep + 3 * Math.sin((ph - 0.25) * 60);
    else if (ph < 0.75) { const k = ease((ph - 0.35) / 0.4); tipY = lerp(deep, 252, k); strand = ph < 0.68 ? k : 0; }
    else tipY = 252;
    if (ph >= 0.68 && ph < 0.85) { const k = (ph - 0.68) / 0.17; drop = { x: 206, y: lerp(266, 324, k * k) }; }
    return { rod: { tipX: 206, tipY }, strand, drop };
  }

  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 1, 0, 0.4), L('生蛋白：一條條蛋白質摺疊成緊緻的小球', 'Raw egg white: each protein chain is folded into a compact ball'), COL.teal);

    const aL = fin(s, 1, 0.2, 0.45);
    O4.panel(c, 24, 92, 396, 378, { a: aL, col: COL.teal });
    P(c, aL, L('生蛋白', 'Raw egg white'), 222, 120, COL.teal, 22, 'center', false, 360);
    const rc = rodCycle(u);
    drawBowl(c, 222, 300, t, aL, rc.rod, rc.strand, rc.drop);
    const stretch = rc.strand > 0.2 ? 1 : 0;
    P(c, seg(u, 1.8, 2.2), L('透明', 'Clear'), 150, 440, COL.white, 22, 'center');
    P(c, seg(u, 2.4, 2.8), L('會流動', 'Runny'), 296, 440, stretch ? COL.yellow : COL.white, 22, 'center');

    /* 放大鏡 */
    const lk = fin(s, 1, 0.9, 0.6);
    const Z = lerp(0.42, 1, ease(seg(u, 3.0, 5.6)));
    const hiB = seg(u, 6.4, 6.8) * (0.6 + 0.4 * Math.sin(t * 4));
    O4.loupe(c, L1.x, L1.y, L1.r, lk, () => {
      WAT.forEach((w, i) => {
        const x = L1.x + (w.x + 18 * Math.sin(t * 0.7 + i)) * Z, y = L1.y + (w.y + 14 * Math.cos(t * 0.6 + i * 1.3)) * Z;
        O4.water(c, x, y, 7.5 * Z + 1.5, w.a + t * 0.8 * (i % 2 ? 1 : -1), { a: 0.75 });
      });
      W1.forEach((w, k) => {
        const S = { cx: L1.x + w.x * Z, cy: L1.y + w.y * Z, sc: 1.4 * Z, rot: 0.2 * Math.sin(t * 0.5 + w.seed), t, seed: w.seed, shake: 1.1 };
        if (Math.abs(S.cx - L1.x) > L1.r + 80 || Math.abs(S.cy - L1.y) > L1.r + 80) return;
        foldBonds(c, S, null, k === 0 ? hiB : 0);
        drawChains(c, [S]);
      });
    }, { from: [150, 340], rim: COL.teal });

    const tk = lk * seg(u, 5.6, 6.0);
    P(c, tk, L('螺旋', 'Helix'), L1.x - 112, L1.y + 6, COL.teal, 22, 'center');
    P(c, lk * seg(u, 6.0, 6.4), L('片狀', 'Sheet'), L1.x + 104, L1.y + 6, COL.yellow, 22, 'center');

    const SY = 456, SX = 680;
    P(c, bump(u, 1.7, 2.1, 5.0, 5.3), L('許多蛋白質分子，一顆顆分散在水中', 'Many protein molecules float apart in water'), SX, SY, COL.white, 22, 'center');
    P(c, bump(u, 6.5, 6.9, 8.2, 8.5), L('黃虛線：微弱吸引力把摺疊固定住', 'Yellow dashes: weak pulls hold the fold'), SX, SY, BOND_Y, 22, 'center');
    P(c, seg(u, 8.5, 8.9), L('長鏈摺成特定立體形狀 ➔ 才有功能', 'A specific 3D shape ➔ it can do its job'), SX, SY, COL.green, 22, 'center');

    O4.caption(c, fin(s, 1, 9.3, 0.5), L('生蛋白：蛋白質摺疊成特定的立體形狀，一顆顆分散在水中', 'Raw egg white: folded proteins, each one floating free in water'), COL.teal);
  }

  /* ================================================================
     第 2 步：高溫 → 震動加劇、摺疊斷開、鏈攤開纏結；蛋白變白變硬
     ================================================================ */
  const L2 = { x: 714, y: 262, r: 156 };
  const W2 = [
    { x: -70, y: -58, seed: 0.7, th: 0.3, m: 0 },
    { x: 74, y: -50, seed: 2.2, th: -0.35, m: 1 },
    { x: -2, y: 70, seed: 4.1, th: 0.08, m: 2 }
  ];
  const temp2 = u => lerp(25, 80, ease(seg(u, 0.8, 7.0)));

  function drawStep2(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 2, 0, 0.4), L('高溫：分子越震越快，摺疊被拆開', 'Heat: molecules shake harder and the folds come apart'), COL.coral);

    const aM = fin(s, 2, 0.15, 0.45);
    const tp = temp2(u), h = clamp01((tp - 25) / 55);
    const fk = seg(u, 0.3, 0.8);
    const wk = ease(seg(tp, 56, 80));
    P(c, aM, L('平底鍋加熱', 'Heating in a pan'), 250, 120, COL.coral, 22, 'center', false, 380);
    /* 熱浪 */
    withA(c, aM * h, () => {
      c.lineCap = 'round'; c.lineWidth = 2.6;
      for (let i = 0; i < 4; i++) {
        const ph = frac(t * 0.6 + i / 4), x0 = 178 + i * 46;
        c.strokeStyle = 'rgba(255,170,110,' + (0.7 * Math.sin(ph * Math.PI)).toFixed(3) + ')';
        c.beginPath();
        for (let k = 0; k <= 12; k++) { const yy = 270 - ph * 70 - k * 6; const xx = x0 + 6 * Math.sin(k * 0.9 + t * 5 + i); k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); }
        c.stroke();
      }
    });
    drawPan(c, 250, 300, t, wk, fk * aM, aM);
    O4.smoke(c, 258, 286, t, { a: aM * seg(u, 5.0, 7.0) * 0.8, h: 90, spread: 26, col: '#e7eee9' });
    thermometer(c, 478, 168, 382, tp, aM);
    O4.stamp(c, L('蛋白變白、變硬', 'Turns white & firm'), 250, 440, COL.coral, seg(u, 7.6, 8.1), 1, 22, 380);

    /* 放大鏡 */
    const lk = fin(s, 2, 0.6, 0.5);
    const shake = 1.1 + 6.2 * Math.pow(h, 1.3);
    O4.loupe(c, L2.x, L2.y, L2.r, lk, () => {
      /* 背景熱暈 */
      W5.glow(c, L2.x, L2.y, L2.r, '#ff8040', 0.18 * h * (0.7 + 0.3 * Math.sin(t * 5)));
      WAT.slice(0, 14).forEach((w, i) => {
        const sp = 1 + 2.5 * h;
        const x = L2.x + w.x * 0.45 + 16 * Math.sin(t * 0.8 * sp + i), y = L2.y + w.y * 0.45 + 14 * Math.cos(t * 0.7 * sp + i * 1.3);
        O4.water(c, x, y, 6.5, w.a + t * sp * (i % 2 ? 1 : -1), { a: 0.6 });
      });
      const specs = W2.map(w => ({
        cx: L2.x + w.x, cy: L2.y + w.y, sc: 0.78, rot: 0.15 * Math.sin(t * 0.6 + w.seed), t, seed: w.seed, th: w.th, m: w.m,
        k1: seg(u, 3.9 + 0.25 * w.m, 6.0 + 0.25 * w.m), k2: seg(u, 5.9, 8.3), tx: L2.x, ty: L2.y + 4, tr: 64, shake
      }));
      specs.forEach((S, m) => foldBonds(c, S, breaksFor(u, 3.0, 2.2, m, 3)));
      drawChains(c, specs);
      /* 震動速度線 */
      if (h > 0.1 && u < 6.2) specs.forEach(S => {
        withA(c, h * (1 - seg(u, 5.6, 6.2)), () => {
          c.strokeStyle = 'rgba(255,200,150,0.7)'; c.lineWidth = 2; c.lineCap = 'round';
          [-1, 1].forEach(sg => {
            const x = S.cx + sg * 52, j = 3 * Math.sin(t * 20 + sg);
            c.beginPath(); c.moveTo(x, S.cy - 12 + j); c.lineTo(x + sg * 8, S.cy - 6 + j); c.moveTo(x, S.cy + 6 - j); c.lineTo(x + sg * 8, S.cy + 12 - j); c.stroke();
          });
        });
      });
    }, { from: [330, 312], rim: COL.coral });

    const SX = 704, SY = 450;
    P(c, bump(u, 1.4, 1.8, 3.4, 3.7), L('溫度升高，分子越震越快', 'Hotter → the molecules shake faster'), SX, SY, COL.white, 22, 'center');
    P(c, bump(u, 3.7, 4.0, 5.8, 6.1), L('維持摺疊的吸引力一條條斷開', 'The pulls holding each fold snap'), SX, SY, BOND_Y, 22, 'center');
    P(c, seg(u, 6.2, 6.6), L('長鏈攤開，彼此纏成一團', 'Chains unfold and tangle together'), SX, SY, COL.coral, 22, 'center');

    O4.caption(c, fin(s, 2, 9.3, 0.5), L('高溫拆開摺疊、鏈纏在一起：蛋白就變白、變硬了', 'Heat unfolds and tangles the chains: the egg white turns white and firm'), COL.coral);
  }

  /* ================================================================
     第 3 步：強酸、強鹼、酒精 三格依序
     ================================================================ */
  const COLS3 = [
    { x0: 18, col: COL.coral, liq: 'rgba(255,170,140,0.55)', name: () => L('強酸（鹽酸）', 'Strong acid (HCl)'), res: () => L('白色凝塊沉下', 'White curds sink') },
    { x0: 335, col: COL.teal, liq: 'rgba(140,210,255,0.55)', name: () => L('強鹼（氫氧化鈉）', 'Strong base (NaOH)'), res: () => L('白色凝塊沉下', 'White curds sink') },
    { x0: 652, col: COL.green, liq: 'rgba(180,255,210,0.55)', name: () => L('酒精', 'Alcohol'), res: () => L('也凝固了', 'It curdles too') }
  ];
  const t03 = k => 0.5 + k * 2.8;
  const BEAK = { botY: 458, w: 108, h: 120, level: 0.6 };
  const SURF3 = BEAK.botY - 3 - (BEAK.h - 6) * BEAK.level;

  function drawStep3(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 3, 0, 0.4), L('強酸、強鹼也會讓蛋白質變性；酒精也會', 'Strong acid and strong base denature protein — so does alcohol'), COL.yellow);

    COLS3.forEach((C, k) => {
      const x0 = C.x0, ccx = x0 + 145, bx = x0 + 76, t0 = t03(k);
      const aP = fin(s, 3, 0.15 + 0.12 * k, 0.45);
      const act = bump(u, t0 - 0.2, t0, t0 + 2.5, t0 + 2.9);
      if (aP > 0.02) withA(c, aP * act, () => W5.glow(c, ccx, 280, 200, C.col, 0.08));
      O4.panel(c, x0, 92, 290, 380, { a: aP, col: C.col, lw: 2.2 + 2 * act });
      P(c, aP, C.name(), ccx, 118, C.col, 22, 'center', false, 280);

      /* 燒杯＋蛋白液＋凝塊 */
      const ck = seg(u, t0 + 0.8, t0 + 2.4);
      O4.beaker(c, bx, BEAK.botY, BEAK.w, BEAK.h, { a: aP, level: BEAK.level, liq: EGG_RAW, wob: 1.5, phase: t * 2.5 + k });
      withA(c, aP, () => {
        c.save();
        W5.rr(c, bx - BEAK.w / 2 + 3, SURF3, BEAK.w - 6, BEAK.botY - SURF3 - 3, 6); c.clip();
        c.fillStyle = 'rgba(242,239,230,' + (0.22 * ck).toFixed(3) + ')';
        c.fillRect(bx - BEAK.w / 2, SURF3, BEAK.w, BEAK.botY - SURF3);
        for (let j = 0; j < 8; j++) {
          const ta = t0 + 0.85 + j * 0.14;
          const kk = seg(u, ta, ta + 1.1);
          if (kk <= 0) continue;
          const xx = bx + (hash(j * 4.1 + k) - 0.5) * 76 + 3 * Math.sin(t * 2 + j) * (1 - kk);
          const yb = BEAK.botY - 10 - 7 * (j % 3);
          const yy = lerp(SURF3 + 8, yb, kk * kk);
          curd(c, xx, yy, lerp(2.5, 6 + 3 * hash(j + k * 9), seg(kk, 0, 0.5)), j + k, 1);
        }
        c.restore();
      });

      /* 滴管：垂直懸在燒杯口正上方，液滴垂直落下 */
      const tipBase = 318;
      const din = seg(u, t0 - 0.15, t0 + 0.35), dout = seg(u, t0 + 1.7, t0 + 2.1);
      const dA = aP * (0.55 + 0.45 * ease(din) * (1 - ease(dout))) * (k === 2 ? 1 - seg(u, 8.4, 8.7) : 1);
      const tipY = tipBase - 12 * (1 - ease(din)) - 12 * ease(dout);
      let sq = 0;
      for (let i = 0; i < 3; i++) {
        const td = t0 + 0.5 + 0.36 * i;
        sq = Math.max(sq, bump(u, td - 0.12, td - 0.04, td, td + 0.12));
        const fk = seg(u, td, td + 0.26);
        if (fk > 0 && fk < 1 && dA > 0.02) {
          const yy = lerp(tipY + 6, SURF3 - 4, fk * fk);
          withA(c, dA, () => { c.fillStyle = C.liq; c.strokeStyle = 'rgba(225,245,255,0.8)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(bx, yy, 4, 6, 0, 0, TAU); c.fill(); c.stroke(); });
        }
        const sk = seg(u, td + 0.26, td + 0.7);
        if (sk > 0 && sk < 1) withA(c, aP * (1 - sk), () => { c.strokeStyle = 'rgba(240,246,220,0.85)'; c.lineWidth = 1.8; c.beginPath(); c.ellipse(bx, SURF3, 6 + 26 * sk, 2 + 5 * sk, 0, 0, TAU); c.stroke(); });
      }
      dropper(c, bx, tipY, C.liq, sq, dA);

      /* 第二行文字 */
      T(c, aP * bump(u, t0 + 0.1, t0 + 0.4, t0 + 2.0, t0 + 2.2), L('滴入蛋白液…', 'Into egg white…'), ccx, 156, COL.white, 22, 'center', false, 270);
      T(c, aP * seg(u, t0 + 2.2, t0 + 2.5) * (k === 2 ? 1 - seg(u, 8.4, 8.6) : 1), C.res(), ccx, 156, C.col, 22, 'center', false, 270);

      /* 小放大鏡 */
      const lx = x0 + 204, ly = 276, lr = 80;
      const k1 = seg(u, t0 + 1.2, t0 + 2.1), k2 = seg(u, t0 + 1.9, t0 + 2.8);
      const shake = 0.9 + 3.2 * bump(u, t0 + 0.8, t0 + 1.1, t0 + 2.4, t0 + 3.0);
      O4.loupe(c, lx, ly, lr, aP, () => {
        if (act > 0.02) W5.glow(c, lx, ly, lr, C.col, 0.18 * act);
        const specs = [
          { cx: lx - 26, cy: ly - 14, sc: 0.58, rot: 0.2 * Math.sin(t * 0.7 + k), t, seed: k + 0.5, th: 0.4, m: 0, k1, k2, tx: lx, ty: ly + 2, tr: 44, shake },
          { cx: lx + 26, cy: ly + 16, sc: 0.58, rot: 0.2 * Math.sin(t * 0.6 + k + 2), t, seed: k + 2.9, th: -0.3, m: 1, k1, k2, tx: lx, ty: ly + 2, tr: 44, shake }
        ];
        specs.forEach((S, m) => foldBonds(c, S, breaksFor(u, t0 + 0.9, 0.8, m, 2)));
        drawChains(c, specs);
      }, { from: [bx + 30, 428], rim: C.col, handle: false });
      O4.okBadge(c, lx + 58, ly - 62, 16, false, seg(u, t0 + 2.4, t0 + 2.7) * aP);
    });

    O4.stamp(c, L('光、酒精也會', 'Light & alcohol too'), 797, 160, COL.green, seg(u, 8.6, 9.0), 1, 22, 270);
    O4.caption(c, fin(s, 3, 9.4, 0.5), L('強酸、強鹼都會使蛋白質變性；光、酒精也會——酒精能殺菌就是這個原因', 'Acid, base, light and alcohol all denature protein — so alcohol kills germs'), COL.yellow);
  }

  /* ================================================================
     第 4 步：放涼、加冷水 → 仍纏結；左右對照；不可逆、化學變化
     ================================================================ */
  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 4, 0, 0.4), L('放涼、加冷水，也變不回來：變性無法復原', 'Cooling or cold water can\'t undo it: denaturation is permanent'), COL.green);

    /* ── 前段：放涼＋冷水攪拌 ── */
    const a1 = 1 - ease(seg(u, 4.6, 5.1));
    if (a1 > 0.02) withA(c, a1, () => {
      const tp = lerp(80, 25, ease(seg(u, 0.4, 2.4)));
      const panA = 1 - seg(u, 2.4, 2.8), bkA = seg(u, 2.6, 3.0);
      P(c, fin(s, 4, 0.1, 0.4) * (1 - seg(u, 2.4, 2.6)), L('放涼', 'Cool down'), 250, 120, COL.teal, 22, 'center');
      P(c, seg(u, 2.7, 3.0), L('加冷水攪拌', 'Add cold water & stir'), 250, 120, COL.teal, 22, 'center', false, 380);
      drawPan(c, 250, 300, t, 1, 0, panA);
      O4.smoke(c, 258, 286, t, { a: panA * (1 - seg(u, 0.3, 2.0)) * 0.8, h: 90, spread: 26, col: '#e7eee9' });
      /* 冷水燒杯 */
      if (bkA > 0.02) {
        const bx = 250, by = 452, bw = 210, bh = 170;
        const surf = by - 3 - (bh - 6) * 0.68;
        O4.beaker(c, bx, by, bw, bh, { a: bkA, level: 0.68, liq: 'rgba(90,180,245,0.32)', wob: 2, phase: t * 3 });
        const tip = { x: bx + 52 * Math.sin(t * 3.2), y: by - 26 + 8 * Math.cos(t * 3.2) };
        withA(c, bkA, () => {
          for (let j = 0; j < 7; j++) {
            const ang = t * 3.2 * (0.7 + 0.08 * j) + j * 0.9;
            const xx = bx + (30 + 8 * j) * Math.sin(ang) * 0.95, yy = lerp(surf + 22, by - 14, hash(j * 2.7)) + 8 * Math.cos(ang);
            curd(c, xx, yy, 8 + 3 * hash(j + 5), j, 1);
          }
          O4.glassRod(c, tip.x + 70, surf - 120, tip.x, tip.y, {});
          /* 漩渦 */
          c.strokeStyle = 'rgba(225,246,255,0.5)'; c.lineWidth = 2;
          c.beginPath(); c.ellipse(bx, surf + 4, 60, 7, 0, t * 3, t * 3 + 2.4); c.stroke();
        });
      }
      thermometer(c, 478, 168, 382, tp, 1);

      const lk = fin(s, 4, 0.3, 0.5);
      const tr = 64 + 5 * Math.sin(t * 2.2);
      O4.loupe(c, L2.x, L2.y, L2.r, lk, () => {
        WAT.slice(0, 14).forEach((w, i) => {
          const x = L2.x + w.x * 0.45 + 16 * Math.sin(t * 0.8 + i), y = L2.y + w.y * 0.45 + 14 * Math.cos(t * 0.7 + i * 1.3);
          O4.water(c, x, y, 6.5, w.a + t * (i % 2 ? 1 : -1), { a: 0.6 });
        });
        const specs = W2.map(w => ({ cx: L2.x + w.x, cy: L2.y + w.y, sc: 0.78, rot: 0, t, seed: w.seed, th: w.th, m: w.m, k1: 1, k2: 1, tx: L2.x, ty: L2.y + 4, tr, shake: 1.6 }));
        drawChains(c, specs);
      }, { from: panA > 0.5 ? [330, 312] : [300, 410], rim: COL.teal });
      O4.okBadge(c, L2.x + 112, L2.y - 112, 20, false, seg(u, 3.3, 3.6));
      P(c, seg(u, 1.0, 1.4), L('分子仍然纏在一起，摺不回去', 'Still tangled — the chains can\'t refold'), 704, 450, COL.white, 22, 'center');
    });

    /* ── 後段：左右對照 ── */
    const a2 = ease(seg(u, 4.9, 5.5));
    if (a2 > 0.02) {
      O4.panel(c, 24, 92, 412, 378, { a: a2, col: COL.green });
      O4.panel(c, 524, 92, 412, 378, { a: a2, col: COL.coral });
      P(c, a2, L('摺疊（有功能）', 'Folded (it works)'), 230, 122, COL.green, 22, 'center', false, 390);
      P(c, a2, L('打結（失去功能）', 'Tangled (no function)'), 730, 122, COL.coral, 22, 'center', false, 390);

      /* 左：摺疊蛋白質＋小積木嵌入 */
      const SL = { cx: 230, cy: 270, sc: 1.25, rot: 0, t, seed: 0.3, shake: 1.0 };
      const dock = ease(seg(u, 5.8, 6.6));
      const dockGlow = seg(u, 6.6, 6.9) * (0.6 + 0.4 * Math.sin(t * 5));
      withA(c, a2, () => {
        W5.glow(c, 230, 270, 120, COL.green, 0.1 + 0.1 * dockGlow);
        foldBonds(c, SL, null, 0);
        drawChains(c, [SL]);
        keyPiece(c, 223, lerp(110, 200, dock) + (dock >= 1 ? 1.5 * Math.sin(t * 4) : 0), 0, seg(u, 5.6, 5.9), dockGlow);
      });
      O4.okBadge(c, 320, 172, 20, true, seg(u, 6.7, 7.0) * a2);

      /* 右：纏結蛋白質＋小積木被彈開 */
      withA(c, a2, () => {
        W5.glow(c, 730, 270, 120, COL.coral, 0.1);
        const specs = W2.map(w => ({ cx: 730 + w.x, cy: 270 + w.y, sc: 0.72, rot: 0, t, seed: w.seed, th: w.th, m: w.m, k1: 1, k2: 1, tx: 730, ty: 272, tr: 66 + 3 * Math.sin(t * 2), shake: 1.4 }));
        drawChains(c, specs);
        const dn = ease(seg(u, 6.0, 6.7)), bo = seg(u, 6.7, 7.5);
        const kx = 730 + 70 * ease(bo), ky = lerp(110, 196, dn) - 66 * Math.sin(bo * Math.PI * 0.85) + 0 * bo;
        keyPiece(c, kx, ky, 2.2 * ease(bo), seg(u, 5.8, 6.1), 0);
        if (bo > 0 && bo < 0.6) spark(c, 730, 200, bo / 0.6, COL.coral, 0.7);
      });
      O4.okBadge(c, 640, 172, 20, false, seg(u, 7.0, 7.3) * a2);

      T(c, a2 * seg(u, 6.9, 7.3), L('形狀吻合 ➔ 能工作', 'Shape fits ➔ it works'), 230, 396, COL.green, 22, 'center', false, 390);
      T(c, a2 * seg(u, 7.3, 7.7), L('形狀走樣 ➔ 失去功能', 'Shape lost ➔ no function'), 730, 396, COL.coral, 22, 'center', false, 390);

      /* 中間：單向箭頭；反向被打叉 */
      const ar = seg(u, 5.4, 5.9);
      withA(c, a2 * ar, () => {
        const fl = 0.75 + 0.25 * Math.sin(t * 5);
        withA(c, fl, () => {
          W5.arrow(c, 446, 250, 514, 250, 'rgba(11,26,21,0.9)', 10, 20);
          W5.arrow(c, 446, 250, 514, 250, COL.yellow, 6, 16);
        });
        const rv = seg(u, 7.6, 8.0);
        withA(c, rv, () => {
          c.setLineDash([6, 6]); c.lineDashOffset = t * 12;
          c.strokeStyle = COL.dim; c.lineWidth = 3.5;
          c.beginPath(); c.moveTo(512, 316); c.lineTo(456, 316); c.stroke();
          c.setLineDash([]);
          W5.arrow(c, 470, 316, 448, 316, COL.dim, 3.5, 13);
        });
        O4.okBadge(c, 480, 316, 15, false, rv);
      });

      O4.stamp(c, L('✕ 不可逆', '✕ Irreversible'), 330, 440, COL.coral, seg(u, 8.0, 8.5), a2, 24, 300);
      O4.stamp(c, L('化學變化', 'Chemical change'), 630, 440, COL.yellow, seg(u, 8.5, 9.0), a2, 24, 300);
    }

    O4.caption(c, fin(s, 4, 9.4, 0.5), L('變性：立體結構被破壞、失去功能且無法復原，屬於化學變化', 'Denaturation: shape destroyed for good, function lost — a chemical change'), COL.green);
  }

  W5.register('denat', {
    canvas: 'cvs-denat',
    steps: [11, 11, 11, 11],
    draw(c, s) {
      O4.backdrop(c);
      if (s.n === 1) drawStep1(c, s);
      else if (s.n === 2) drawStep2(c, s);
      else if (s.n === 3) drawStep3(c, s);
      else drawStep4(c, s);
    }
  });
})();
