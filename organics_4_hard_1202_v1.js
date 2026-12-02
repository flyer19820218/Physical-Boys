/* ==================================================================
   organics_4_hard_1202_v1.js ｜ 硬水：肥皂會沉澱，合成清潔劑不受影響（cvs-hard，960×540）
   四步（標題＝頁面步驟鈕）：
     1 什麼是硬水：兩杯水並排，放大鏡各看一杯——純水只有水分子；硬水裡 Ca²⁺、Mg²⁺ 一顆顆出現（計數器跳動），
       水分子圍在離子旁；最後浮出「海水也是一種硬水」（小海浪圖示）
     2 肥皂遇硬水：滴管垂直懸在燒杯口正上方滴入肥皂水；放大鏡：肥皂小蝌蚪（O4.saponifSoap，−COO⁻ 頭）散開，
       Ca²⁺／Mg²⁺ 各抓住「兩條」肥皂的頭（火花），結成白色沉澱（皂垢）沉到底；油滴沒有被包起來；
       燒杯變白色混濁、白色顆粒沉到杯底、泡沫很少；右側「肥皂」計量條 8 → 0、「泡沫」條很低
     3 清潔劑遇硬水：同樣滴入合成清潔劑（粉紅頭小蝌蚪）；Ca²⁺／Mg²⁺ 靠近頭又被彈開（✕，不結合、不沉澱）；
       小蝌蚪照常游向油滴、包成微胞（尾朝內、頭朝外）；燒杯保持澄清、泡沫越堆越高；計量條：清潔劑 10 不減、泡沫很多
     4 並排比一比：兩支試管（硬水＋肥皂：混濁、皂垢沉澱、泡沫少、✕；硬水＋合成清潔劑：澄清、泡沫多、✔），
       比較表逐列亮起並以虛線指向試管 → 印章「合成清潔劑在硬水中去污力不減」
   【示意／簡化（黃區）】
     ① 小蝌蚪沿用 O4.saponifSoap（detail:false）。肥皂＝青色頭（−COO⁻），合成清潔劑＝粉紅頭（與實驗台
        lab_detergent 一致；兩者親水端都帶負電，畫「−」）；尾巴碳數、大小不按比例。
     ② 離子、水分子、小蝌蚪的數量（4 個離子、8 條肥皂、10 條清潔劑）與相對大小皆為示意；Ca²⁺、Mg²⁺ 畫得比
        蝌蚪頭大，只為看得清楚；水分子在陽離子旁以 O 朝向離子（示意水合）。
     ③「一個 Ca²⁺／Mg²⁺ 抓住兩條肥皂的頭」表示 2 個脂肪酸根配 1 個二價離子（電荷平衡）；放大鏡內沉澱成團、
        沉到底的速度與畫面位置皆為示意。
     ④ 放大鏡裡的油滴是示意（說明「若有油污」時肥皂被消耗、清潔劑照常包起來）；燒杯中並未畫油。
     ⑤ 混濁程度、泡沫多寡、計量條數值只是「少／多」的示意，不是實測量；時間經過壓縮。
     ⑥ 不畫手：滴管自己移動，垂直懸在燒杯口正上方、不碰杯壁，液滴垂直落下；本支動畫沒有倒液。
   draw 為時間純函式（只看 s.n / s.u / s.t），粒子一律用 W5.hash＋解析式。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O4 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = O4.L, T = O4.T, P = O4.P, fin = O4.fin, withA = O4.withA;

  const CA = '#8fd8ff', MG = '#c4b5fd', SOAPH = '#4dd2ff', DETH = '#f472b6', OILT = '#ffd27a', WATERC = '#8fd8ff';
  const SOAPLIQ = 'rgba(236,233,255,0.85)', DETLIQ = 'rgba(130,230,165,0.8)';
  const HARDLIQ = 'rgba(85,180,245,0.40)';
  const ION = { Ca: { c: CA, rim: '#2a6a8a' }, Mg: { c: MG, rim: '#4b3b8c' } };

  /* ── 小工具 ── */
  const back = k => { k = clamp01(k); const s = 1.70158; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
  const bump = (u, a, b, c2, d) => seg(u, a, b) * (1 - seg(u, c2, d));
  const angLerp = (a0, a1, e) => { const d = ((a1 - a0 + Math.PI) % TAU + TAU) % TAU - Math.PI; return a0 + d * e; };
  const qb = (p0, p1, p2, k) => { const m = 1 - k; return { x: m * m * p0.x + 2 * m * k * p1.x + k * k * p2.x, y: m * m * p0.y + 2 * m * k * p1.y + k * k * p2.y }; };

  /* 小蝌蚪：(x,y)＝圓頭中心、ang＝尾巴方向；kind 'soap' 青頭／'det' 粉紅頭 */
  const SO = { s: 0.62, r: 15, n: 5, pitch: 13 };
  const HR = SO.r * SO.s;
  function headOnly(c, x, y, kind, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    const col = kind === 'det' ? DETH : SOAPH, rim = kind === 'det' ? '#7a1f4f' : '#13506a', gl = kind === 'det' ? '#4a0f2c' : '#0b3550';
    W5.ball(c, x, y, HR, col);
    c.lineWidth = 1.6; c.strokeStyle = rim; c.beginPath(); c.arc(x, y, HR, 0, TAU); c.stroke();
    c.strokeStyle = gl; c.lineWidth = 2.2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - HR * 0.42, y); c.lineTo(x + HR * 0.42, y); c.stroke();
    c.restore();
  }
  function tad(c, x, y, ang, t, ph, wig, a, kind) {
    if (a <= 0.02) return;
    O4.saponifSoap(c, x, y, { detail: false, s: SO.s, r: SO.r, n: SO.n, pitch: SO.pitch, ang, t, ph, wig: wig == null ? 8 : wig, a });
    if (kind === 'det') headOnly(c, x, y, 'det', a);
  }

  /* Ca²⁺／Mg²⁺ 離子（粒子小標 18／16 px） */
  const IR = 17;
  function ion(c, x, y, el, a, flash) {
    if (a <= 0.02) return;
    const I = ION[el];
    c.save(); c.globalAlpha *= Math.min(1, a);
    W5.glow(c, x, y, 30 + 14 * (flash || 0), I.c, 0.32 + 0.4 * (flash || 0));
    W5.ball(c, x, y, IR, I.c);
    c.lineWidth = 1.8; c.strokeStyle = I.rim; c.beginPath(); c.arc(x, y, IR, 0, TAU); c.stroke();
    T(c, 1, el, x, y + 0.5, O4.INK, 18, 'center', true);
    c.font = W5.font(16, true); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(11,26,21,0.9)';
    c.strokeText('2+', x + IR * 0.98, y - IR * 0.98);
    c.fillStyle = I.c; c.fillText('2+', x + IR * 0.98, y - IR * 0.98);
    c.restore();
  }
  function spark(c, x, y, k, col) {
    if (k <= 0.01 || k >= 0.99) return;
    const a = 1 - k;
    c.save();
    W5.glow(c, x, y, 12 + 22 * k, col || COL.yellow, 0.75 * a);
    c.lineCap = 'round'; c.lineWidth = 2.4;
    c.strokeStyle = 'rgba(255,246,200,' + (0.95 * a).toFixed(3) + ')';
    for (let i = 0; i < 8; i++) {
      const an = i / 8 * TAU + 0.3, r0 = 5 + 10 * k, r1 = 10 + 20 * ease(k);
      c.beginPath(); c.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); c.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); c.stroke();
    }
    c.restore();
  }
  function bubble(c, x, y, r, a) {
    if (a <= 0.02 || r < 0.8) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(236,250,255,0.18)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.lineWidth = 1.5; c.strokeStyle = 'rgba(240,252,255,0.9)'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.38, Math.max(0.8, r * 0.22), 0, TAU); c.fill();
    c.restore();
  }
  function oilDrop(c, x, y, r, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, '#f3a83a'); g.addColorStop(1, '#bf6e14');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.lineWidth = 2; c.strokeStyle = '#6a3a0a'; c.stroke();
    c.fillStyle = 'rgba(255,240,200,0.5)'; c.beginPath(); c.ellipse(x - r * 0.38, y - r * 0.42, r * 0.22, r * 0.13, -0.5, 0, TAU); c.fill();
    c.restore();
  }
  function oilVeil(c, x, y, r, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(214,132,40,0.78)'; c.beginPath(); c.arc(x, y, r - 1, 0, TAU); c.fill();
    c.restore();
  }

  /* 滴管（不畫手）：尖端在 (x, tipY)，sq 橡皮頭擠壓 0..1 */
  function dropper(c, x, tipY, a, liq, sq) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    const top = tipY - 96;
    c.fillStyle = 'rgba(200,235,245,0.16)';
    c.beginPath();
    c.moveTo(x - 6, top); c.lineTo(x + 6, top); c.lineTo(x + 6, tipY - 22); c.lineTo(x + 2, tipY); c.lineTo(x - 2, tipY); c.lineTo(x - 6, tipY - 22); c.closePath(); c.fill();
    c.fillStyle = liq;
    c.beginPath(); c.moveTo(x - 5, tipY - 56); c.lineTo(x + 5, tipY - 56); c.lineTo(x + 5, tipY - 22); c.lineTo(x + 1.6, tipY - 1); c.lineTo(x - 1.6, tipY - 1); c.lineTo(x - 5, tipY - 22); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(225,245,255,0.85)'; c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(x - 6, top); c.lineTo(x - 6, tipY - 22); c.lineTo(x - 2, tipY); c.lineTo(x + 2, tipY); c.lineTo(x + 6, tipY - 22); c.lineTo(x + 6, top); c.stroke();
    const bw = 12 * (1 + 0.22 * sq), bh = 40 * (1 - 0.16 * sq);
    const g = c.createLinearGradient(x - bw, 0, x + bw, 0);
    g.addColorStop(0, '#e2786c'); g.addColorStop(0.5, '#c0504a'); g.addColorStop(1, '#7c2c28');
    c.fillStyle = g; W5.rr(c, x - bw, top - bh, bw * 2, bh + 4, bw); c.fill();
    c.strokeStyle = '#4a1a17'; c.lineWidth = 1.6; c.stroke();
    c.restore();
  }
  function liqDrop(c, x, y, col) {
    c.save(); c.fillStyle = col;
    c.beginPath(); c.moveTo(x, y - 10); c.quadraticCurveTo(x + 5, y, x, y + 4); c.quadraticCurveTo(x - 5, y, x, y - 10); c.fill();
    c.restore();
  }

  /* 小海浪圖示（w×h 盒子，中心 x,y） */
  function waveIcon(c, x, y, w, h, t, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    W5.rr(c, x - w / 2, y - h / 2, w, h, 8); c.clip();
    const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2);
    g.addColorStop(0, '#173a4a'); g.addColorStop(1, '#0d2a38');
    c.fillStyle = g; c.fillRect(x - w / 2, y - h / 2, w, h);
    W5.ball(c, x + w * 0.28, y - h * 0.18, h * 0.16, '#ffe066');
    [0, 1, 2].forEach(r => {
      const yy = y - h * 0.05 + r * h * 0.2;
      c.beginPath();
      for (let k = 0; k <= 24; k++) {
        const xx = x - w / 2 + k * w / 24;
        const v = yy + Math.sin(k * 0.8 - t * 3 + r * 1.3) * h * 0.07;
        k ? c.lineTo(xx, v) : c.moveTo(xx, v);
      }
      c.lineTo(x + w / 2, y + h / 2); c.lineTo(x - w / 2, y + h / 2); c.closePath();
      c.fillStyle = ['rgba(77,210,255,0.55)', 'rgba(50,160,220,0.7)', 'rgba(30,110,180,0.85)'][r]; c.fill();
      c.strokeStyle = 'rgba(236,250,255,0.75)'; c.lineWidth = 1.5;
      c.beginPath();
      for (let k = 0; k <= 24; k++) {
        const xx = x - w / 2 + k * w / 24;
        const v = yy + Math.sin(k * 0.8 - t * 3 + r * 1.3) * h * 0.07;
        k ? c.lineTo(xx, v) : c.moveTo(xx, v);
      }
      c.stroke();
    });
    c.restore();
  }

  /* 放大鏡內：決定性散布點（避開指定圓） */
  function scatter(n, R, md, avoid, seed) {
    const out = []; let tries = 0, d = md;
    while (out.length < n && tries++ < 5000) {
      if (tries % 800 === 0) d -= 4;
      const a = hash(tries * 3.13 + seed) * TAU, r = R * Math.sqrt(hash(tries * 7.77 + seed * 2));
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (avoid.some(v => Math.hypot(v[0] - x, v[1] - y) < v[2])) continue;
      if (out.some(p => Math.hypot(p.x - x, p.y - y) < d)) continue;
      out.push({ x, y, ang: hash(tries * 5.1 + seed) * TAU, ph: hash(tries * 1.7 + seed) * TAU });
    }
    return out;
  }
  function drawWaters(c, list, t, a, hide) {
    list.forEach((w, k) => {
      const x = w.x + 5 * Math.sin(t * 0.8 + w.ph), y = w.y + 4 * Math.cos(t * 0.7 + w.ph * 1.3);
      let h = 0;
      if (hide) hide.forEach(v => { const d = Math.hypot(v[0] - x, v[1] - y); if (d < v[2]) h = Math.max(h, v[3] * clamp01((v[2] - d) / 14)); });
      O4.water(c, x, y, 6.5, w.ang + t * 0.5, { a: 0.6 * a * (1 - h) });
    });
  }

  /* ================================================================
     第 1 步：什麼是硬水
     ================================================================ */
  const P1 = [{ x: 30, col: WATERC }, { x: 495, col: COL.yellow }];
  const LR1 = 116, LY1 = 252, LX1 = 282;                 /* 放大鏡相對面板 x */
  const IONS1 = [
    { el: 'Ca', x: -58, y: -50, ta: 2.3 }, { el: 'Mg', x: 54, y: -40, ta: 3.0 },
    { el: 'Mg', x: -40, y: 50, ta: 3.7 }, { el: 'Ca', x: 50, y: 58, ta: 4.4 }
  ];
  const W1P = scatter(13, 100, 46, [], 11);
  const W1H = scatter(7, 104, 40, IONS1.map(d => [d.x, d.y, 62]), 23);
  const SHELL = [0, 1, 2].map(k => k / 3 * TAU + 0.4);

  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 1, 0, 0.4), L('什麼是硬水？放大看看兩杯水裡有什麼', 'What is hard water? Zoom into two cups of water'), COL.yellow);
    P1.forEach((pn, side) => {
      const a = fin(s, 1, 0.2 + side * 0.3, 0.45);
      O4.panel(c, pn.x, 88, 435, 388, { a, col: side ? 'rgba(255,224,102,0.55)' : 'rgba(143,216,255,0.5)', bg: 'rgba(11,26,21,0.55)' });
      P(c, a, side ? L('硬水', 'Hard water') : L('純水', 'Pure water'), pn.x + 20, 114, pn.col, 22, 'left', false, 200);
      const bx = pn.x + 82, by = 376;
      withA(c, a, () => {
        O4.beaker(c, bx, by, 104, 136, { level: 0.74, liq: HARDLIQ, wob: 1.5, phase: t * 2.2 + side });
        /* 液中微光：分子在動 */
        for (let i = 0; i < 5; i++) {
          const ph = (t * 0.35 + i * 0.21 + side * 0.1) % 1;
          W5.glow(c, bx - 36 + 72 * hash(i * 3.3 + side), 366 - 80 * ph, 6, '#ffffff', 0.35 * Math.sin(ph * Math.PI));
        }
      });
      const lk = ease(seg(u, 0.9 + side * 0.3, 1.6 + side * 0.3));
      const cx = pn.x + LX1, cy = LY1;
      O4.loupe(c, cx, cy, LR1, lk * a, cc => {
        cc.fillStyle = 'rgba(120,190,235,0.12)'; cc.fillRect(cx - LR1, cy - LR1, LR1 * 2, LR1 * 2);
        cc.save(); cc.translate(cx, cy);
        if (!side) {
          drawWaters(cc, W1P, t, 1.6);
        } else {
          drawWaters(cc, W1H, t, 1.6);
          IONS1.forEach((d, j) => {
            const k = back(seg(u, d.ta, d.ta + 0.55));
            if (k <= 0.01) return;
            const dir = Math.atan2(d.y, d.x);
            const ix = lerp(Math.cos(dir) * 170, d.x, k) + 4 * Math.sin(t * 0.9 + j * 2), iy = lerp(Math.sin(dir) * 170, d.y, k) + 4 * Math.cos(t * 0.8 + j);
            /* 水分子圍過來（O 朝向離子） */
            const sk = ease(seg(u, d.ta + 0.5, d.ta + 1.2));
            SHELL.forEach((an0, q) => {
              const an = an0 + t * 0.6 * (j % 2 ? 1 : -1) + j;
              const rr = lerp(60, 31, sk);
              const wx = ix + Math.cos(an) * rr, wy = iy + Math.sin(an) * rr;
              O4.water(cc, wx, wy, 6.5, an, { a: sk * 0.9 });
            });
            const fl = bump(u, d.ta + 0.3, d.ta + 0.45, d.ta + 0.6, d.ta + 1.2);
            ion(cc, ix, iy, d.el, clamp01(k * 3), fl + 0.25 * seg(u, 7.2, 7.6) * (0.5 + 0.5 * Math.sin(t * 4 + j)));
          });
        }
        cc.restore();
      }, { from: [bx, 330], rim: pn.col, handle: false, leadCol: side ? 'rgba(255,224,102,0.7)' : 'rgba(143,216,255,0.7)' });
    });
    /* 第一行說明 */
    const l1 = seg(u, 1.7, 2.1);
    T(c, l1, L('只有水分子 H₂O', 'Only H₂O molecules'), P1[0].x + 217, 408, WATERC, 22, 'center', false, 400);
    T(c, bump(u, 1.9, 2.3, 4.9, 5.2), L('水分子之外，還有別的粒子…', 'Besides water, something else…'), P1[1].x + 217, 408, COL.white, 22, 'center', false, 400);
    T(c, seg(u, 5.1, 5.5), L('含較多 Ca²⁺、Mg²⁺', 'Lots of Ca²⁺ and Mg²⁺'), P1[1].x + 217, 408, COL.yellow, 22, 'center', false, 400);
    /* 第二行：計數器 */
    let nCa = 0, nMg = 0;
    IONS1.forEach(d => { if (u >= d.ta + 0.3) { if (d.el === 'Ca') nCa++; else nMg++; } });
    T(c, l1 * 0.9, 'Ca²⁺ ×0　Mg²⁺ ×0', P1[0].x + 217, 446, COL.dim, 22, 'center');
    const cntA = seg(u, 2.1, 2.4) * (1 - seg(u, 6.2, 6.5));
    let pulse = 0;
    IONS1.forEach(d => { pulse = Math.max(pulse, bump(u, d.ta + 0.3, d.ta + 0.35, d.ta + 0.5, d.ta + 0.9)); });
    if (cntA > 0.02) withA(c, cntA, () => W5.glow(c, P1[1].x + 217, 446, 80, COL.yellow, 0.08 + 0.25 * pulse));
    T(c, cntA, 'Ca²⁺ ×' + nCa + '　Mg²⁺ ×' + nMg, P1[1].x + 217, 446, COL.yellow, 22, 'center');
    /* 海水也是一種硬水 */
    const sa = seg(u, 6.4, 6.9);
    if (sa > 0.02) {
      const pop = back(sa);
      const str = L('海水也是一種硬水', 'Seawater is hard water too');
      const tw = W5.tw(c, str, 22, false);
      const w = tw + 96, x0 = P1[1].x + 217 - w / 2;
      c.save(); c.translate(P1[1].x + 217, 446); c.scale(pop, pop); c.translate(-(P1[1].x + 217), -446);
      withA(c, sa, () => {
        W5.glow(c, P1[1].x + 217, 446, 150, '#4dd2ff', 0.1 + 0.05 * Math.sin(t * 3));
        c.fillStyle = 'rgba(11,26,21,0.92)'; W5.rr(c, x0, 424, w, 44, 14); c.fill();
        c.strokeStyle = COL.teal; c.lineWidth = 2; c.stroke();
        waveIcon(c, x0 + 36, 446, 52, 32, t, 1);
      });
      T(c, sa, str, x0 + 72, 446, COL.teal, 22, 'left');
      c.restore();
    }
    O4.caption(c, fin(s, 1, 9.2, 0.5), L('水中含較多 Ca²⁺、Mg²⁺ 就是硬水；海水也是一種硬水', 'Water with lots of Ca²⁺ and Mg²⁺ is hard water — seawater is hard water too'), COL.yellow);
  }

  /* ================================================================
     第 2、3 步共用：左燒杯（宏觀）＋右放大鏡（微觀）＋計量欄
     ================================================================ */
  const BK = { cx: 180, by: 420, w: 150, h: 160 };
  const BK_LY = BK.by - 3 - (BK.h - 6) * 0.6;            /* 液面 y ≈ 325 */
  const LP = { x: 590, y: 262, r: 158 };
  const OIL = { x: 70, y: -30, r: 28 };
  const IONS = [{ el: 'Ca', x: -95, y: -55 }, { el: 'Mg', x: -20, y: -105 }, { el: 'Mg', x: -80, y: 30 }, { el: 'Ca', x: -15, y: -10 }];
  const DROP_T = [1.0, 1.45, 1.9, 2.35];
  const ionHome = (j, t) => ({ x: IONS[j].x + 7 * Math.sin(t * 0.8 + j * 2.1), y: IONS[j].y + 6 * Math.cos(t * 0.7 + j * 1.4) });

  function microWaters(avoidOil) {
    return scatter(9, 140, 46, IONS.map(d => [d.x, d.y, 44]).concat([[OIL.x, OIL.y, avoidOil]]), 41);
  }
  const W2 = microWaters(60);
  const W3 = scatter(9, 140, 46, IONS.map(d => [d.x, d.y, 44]).concat([[76, 22, 96]]), 41);

  function beakerScene(c, s, o) {
    const t = s.t, u = s.u, a = o.a;
    O4.panel(c, 30, 88, 300, 388, { a, col: 'rgba(246,243,234,0.28)', bg: 'rgba(11,26,21,0.55)' });
    withA(c, a, () => {
      const x0 = BK.cx - BK.w / 2 + 3, x1 = BK.cx + BK.w / 2 - 3;
      O4.beaker(c, BK.cx, BK.by, BK.w, BK.h, { level: 0.6, liq: HARDLIQ, wob: 1.6, phase: t * 2.4 });
      c.save();
      W5.rr(c, x0, BK_LY, x1 - x0, BK.by - BK_LY - 3, 6); c.clip();
      /* 液滴落入的漣漪與擴散雲 */
      DROP_T.forEach((d, i) => {
        const k = seg(u, d + 0.3, d + 1.6);
        if (k > 0 && k < 1) {
          c.fillStyle = o.cloudCol.replace('A', (0.35 * (1 - k)).toFixed(3));
          c.beginPath(); c.ellipse(BK.cx + (i % 2 ? 8 : -8), BK_LY + 10 + 36 * k, 10 + 40 * k, 6 + 22 * k, 0, 0, TAU); c.fill();
        }
      });
      /* 混濁（肥皂）：整杯變白，之後上層稍清、下層沉澱 */
      if (o.turb > 0.02) {
        const g = c.createLinearGradient(0, BK_LY, 0, BK.by);
        g.addColorStop(0, 'rgba(240,238,228,' + (0.55 * o.turb * (1 - 0.35 * o.settle)).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(240,238,228,' + (0.62 * o.turb).toFixed(3) + ')');
        c.fillStyle = g; c.fillRect(x0, BK_LY, x1 - x0, BK.by - BK_LY);
        /* 白色小顆粒往下沉 */
        for (let i = 0; i < 22; i++) {
          const ph = (t * 0.16 + hash(i * 2.9)) % 1;
          const px = x0 + 8 + (x1 - x0 - 16) * hash(i * 5.3 + 1) + 3 * Math.sin(t * 1.3 + i);
          const py = BK_LY + 8 + (BK.by - BK_LY - 26) * ph;
          c.fillStyle = 'rgba(255,255,250,' + (0.85 * o.turb * Math.sin(ph * Math.PI)).toFixed(3) + ')';
          c.beginPath(); c.arc(px, py, 2 + 1.4 * hash(i * 7.1), 0, TAU); c.fill();
        }
      }
      /* 杯底皂垢 */
      if (o.sed > 0.02) {
        const hh = 16 * o.sed;
        c.fillStyle = 'rgba(246,244,236,0.95)';
        c.beginPath(); c.moveTo(x0, BK.by - 3);
        for (let k = 0; k <= 20; k++) { const xx = x0 + (x1 - x0) * k / 20; c.lineTo(xx, BK.by - 3 - hh * (0.75 + 0.25 * Math.sin(k * 1.7))); }
        c.lineTo(x1, BK.by - 3); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(180,176,160,0.8)'; c.lineWidth = 1.2; c.stroke();
      }
      /* 液中上升的小氣泡（清潔劑很多泡） */
      if (o.rise > 0.02) {
        for (let i = 0; i < 12; i++) {
          const ph = (t * 0.45 + hash(i * 4.1)) % 1;
          const px = x0 + 10 + (x1 - x0 - 20) * hash(i * 6.7 + 3) + 3 * Math.sin(t * 3 + i);
          bubble(c, px, BK.by - 10 - (BK.by - BK_LY - 14) * ph, 2.5 + 1.5 * hash(i), o.rise * Math.sin(ph * Math.PI));
        }
      }
      c.restore();
      /* 液面泡沫層 */
      const nb = Math.round(o.foam * 46);
      for (let i = 0; i < nb; i++) {
        const row = Math.floor(i / 12), col = (i * 7) % 12;
        const r = 7 + 4 * hash(i * 3.7) - row * 0.6;
        const px = x0 + 13 + ((col + (row % 2 ? 0.5 : 0)) / 12) * (x1 - x0 - 26) + 2 * Math.sin(t * 2 + i);
        const py = BK_LY - 2 - row * 11 - 2 * hash(i * 9.1) + 1.5 * Math.sin(t * 2.6 + i * 1.3);
        bubble(c, px, py, r, clamp01(o.foam * 46 - i));
      }
    });
    /* 滴管：垂直懸在杯口正上方 */
    const dIn = ease(seg(u, 0.4, 0.9)), dOut = ease(seg(u, 2.9, 3.4));
    const tipY = lerp(200, 238, dIn) - 46 * dOut;
    let sq = 0; DROP_T.forEach(d => { sq = Math.max(sq, bump(u, d - 0.12, d, d + 0.08, d + 0.2)); });
    dropper(c, BK.cx, tipY, a * dIn * (1 - dOut), o.liq, sq);
    DROP_T.forEach(d => {
      const k = seg(u, d, d + 0.3);
      if (k > 0 && k < 1) withA(c, a, () => liqDrop(c, BK.cx, lerp(242, BK_LY - 2, k * k), o.liq));
      const rk = seg(u, d + 0.3, d + 0.8);
      if (rk > 0 && rk < 1) withA(c, a * (1 - rk), () => {
        c.strokeStyle = 'rgba(236,250,255,0.9)'; c.lineWidth = 2;
        c.beginPath(); c.ellipse(BK.cx, BK_LY, 6 + 30 * rk, 2 + 5 * rk, 0, 0, TAU); c.stroke();
      });
    });
    T(c, a * bump(u, 0.5, 0.9, 2.9, 3.3), o.dropLbl, BK.cx + 22, 150, o.dropCol, 22, 'left', false, 120);
    P(c, a, o.name, BK.cx, 448, o.nameCol, 22, 'center', false, 286);
    /* 觀察清單（滴管離開後出現） */
    o.obs.forEach((ob, i) => {
      const k = seg(u, ob.t, ob.t + 0.4);
      if (k <= 0.02) return;
      const fl = bump(u, ob.t, ob.t + 0.15, ob.t + 0.4, ob.t + 1.0);
      withA(c, a * k, () => W5.glow(c, 60 + 20, 132 + i * 42, 30, ob.col, 0.25 * fl));
      T(c, a * k, ob.str, 48, 132 + i * 42, ob.col, 22, 'left', false, 270);
    });
  }

  function gauges(c, a, t, rows) {
    O4.panel(c, 770, 104, 160, 316, { a, col: 'rgba(246,243,234,0.25)', bg: 'rgba(11,26,21,0.6)' });
    rows.forEach((r, i) => {
      const y = 140 + i * 108;
      T(c, a, r.lbl, 784, y, r.col, 22, 'left', false, 104);
      T(c, a, r.val, 918, y, r.col, 22, 'right', true);
      withA(c, a, () => {
        c.fillStyle = 'rgba(246,243,234,0.10)'; W5.rr(c, 784, y + 22, 134, 22, 8); c.fill();
        const w = Math.max(0, 134 * clamp01(r.k));
        if (w > 1) {
          const g = c.createLinearGradient(0, y + 22, 0, y + 44);
          g.addColorStop(0, O4.mixHex(r.col, '#ffffff', 0.35)); g.addColorStop(1, O4.mixHex(r.col, '#0b1a15', 0.3));
          c.fillStyle = g; W5.rr(c, 784, y + 22, Math.max(8, w), 22, 8); c.fill();
          const fx = 784 + ((t * 90 + i * 40) % 150);
          if (fx < 784 + w) W5.glow(c, fx, y + 33, 12, '#ffffff', 0.35);
        }
      });
      if (r.flash) withA(c, a * r.flash, () => W5.glow(c, 851, y + 33, 80, r.col, 0.3));
    });
    /* 泡沫小圖：依泡沫量堆疊 */
    const fk = rows[1].k;
    withA(c, a, () => {
      const n = Math.round(4 + fk * 18);
      for (let i = 0; i < n; i++) {
        const row = Math.floor(i / 6), col = i % 6;
        bubble(c, 800 + col * 20 + (row % 2 ? 10 : 0) + 1.5 * Math.sin(t * 2.2 + i), 400 - row * 16 + 1.5 * Math.cos(t * 2.6 + i), 8 + 2 * hash(i * 5.5), 1);
      }
    });
  }

  function loupeFrame(c, a, lk, paint, col) {
    O4.loupe(c, LP.x, LP.y, LP.r, lk * a, cc => {
      cc.fillStyle = 'rgba(120,190,235,0.13)'; cc.fillRect(LP.x - LP.r, LP.y - LP.r, LP.r * 2, LP.r * 2);
      cc.save(); cc.translate(LP.x, LP.y); paint(cc); cc.restore();
    }, { from: [BK.cx + 30, 380], rim: col, handle: false, leadCol: 'rgba(255,224,102,0.6)' });
  }

  /* ================================================================
     第 2 步：肥皂遇硬水——皂垢
     ================================================================ */
  const SOAP_N = 8;
  const S2FREE = scatter(SOAP_N, 128, 52, IONS.map(d => [d.x, d.y, 46]).concat([[OIL.x, OIL.y, 62]]), 57);
  const tadIn = k => 1.15 + k * 0.17;                    /* 第 k 條肥皂進入放大鏡 */
  const bindT = j => 3.2 + j * 0.5;                      /* 第 j 個離子抓住兩條肥皂 */
  const SED = [{ x: -62, y: 108 }, { x: 26, y: 114 }, { x: -18, y: 74 }, { x: 74, y: 80 }];
  const sinkK = (u, j) => ease(seg(u, 5.6 + j * 0.15, 7.3 + j * 0.15));

  function soapFree(k, t) {
    const p = S2FREE[k];
    return { x: p.x + 12 * Math.sin(t * 0.6 + p.ph), y: p.y + 9 * Math.cos(t * 0.5 + p.ph * 1.3), ang: p.ang + 0.6 * Math.sin(t * 0.45 + p.ph) };
  }
  function complexCenter(j, u, t) {
    const h = ionHome(j, t), sk = sinkK(u, j);
    const S = SED[j];
    return { x: lerp(h.x, S.x + 2 * Math.sin(t * 1.3 + j), sk), y: lerp(h.y, S.y, sk) + 6 * Math.sin(sk * Math.PI) * 0.5, sk };
  }

  function drawStep2(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 2, 0, 0.4), L('肥皂遇硬水：Ca²⁺、Mg²⁺ 把肥皂變成皂垢', 'Soap in hard water: Ca²⁺ and Mg²⁺ turn soap into scum'), COL.coral);
    const a = fin(s, 2, 0.1, 0.45);
    const turb = ease(seg(u, 1.4, 5.0)), settle = ease(seg(u, 5.6, 8.4));
    beakerScene(c, s, {
      a, liq: SOAPLIQ, cloudCol: 'rgba(250,248,240,A)', turb, settle, sed: settle, rise: 0,
      foam: 0.06 * seg(u, 1.6, 2.6), dropLbl: L('肥皂水', 'Soap'), dropCol: '#ece9ff',
      name: L('硬水＋肥皂', 'Hard water + soap'), nameCol: COL.coral,
      obs: [
        { t: 3.6, str: L('① 白色混濁', '① Cloudy white'), col: COL.white },
        { t: 4.6, str: L('② 泡沫很少', '② Very little foam'), col: COL.white },
        { t: 7.0, str: L('③ 皂垢沉到杯底', '③ Scum sinks down'), col: COL.coral }
      ]
    });

    /* 放大鏡 */
    const lk = ease(seg(u, 0.6, 1.2));
    let bound = 0, flashS = 0;
    for (let j = 0; j < 4; j++) { if (u >= bindT(j) + 0.45) bound += 2; flashS = Math.max(flashS, bump(u, bindT(j) + 0.45, bindT(j) + 0.5, bindT(j) + 0.6, bindT(j) + 1.0)); }
    let added = 0; for (let k = 0; k < SOAP_N; k++) if (u >= tadIn(k) + 0.3) added++;
    loupeFrame(c, a, lk, cc => {
      const cent = [0, 1, 2, 3].map(j => complexCenter(j, u, t));
      const hideScum = cent.map(p => [p.x, p.y, 58, p.sk]);
      drawWaters(cc, W2, t, 1.5, hideScum);
      oilDrop(cc, OIL.x + 2 * Math.sin(t * 0.9), OIL.y + 2 * Math.cos(t * 0.8), OIL.r, 1);
      /* 皂垢白霧（沉澱時浮現） */
      cent.forEach((p, j) => {
        const wa = p.sk * 0.8 + 0.25 * seg(u, bindT(j) + 0.45, bindT(j) + 1.2) * (1 - p.sk);
        if (wa <= 0.02) return;
        const g = cc.createRadialGradient(p.x, p.y + 10, 4, p.x, p.y + 10, 62);
        g.addColorStop(0, 'rgba(250,248,240,' + (0.5 * wa).toFixed(3) + ')'); g.addColorStop(1, 'rgba(250,248,240,0)');
        cc.fillStyle = g; cc.beginPath(); cc.arc(p.x, p.y + 10, 62, 0, TAU); cc.fill();
      });
      /* 肥皂小蝌蚪 */
      for (let k = 0; k < SOAP_N; k++) {
        const ik = seg(u, tadIn(k), tadIn(k) + 0.5);
        if (ik <= 0) continue;
        const j = k >> 1, side = k % 2 ? 1 : -1;
        const f = soapFree(k, t);
        let x = f.x, y = lerp(-175, f.y, ease(ik)), ang = f.ang + (1 - ik) * 1.2;
        const bk = ease(seg(u, bindT(j), bindT(j) + 0.5));
        if (bk > 0) {
          const C = cent[j];
          const hx = C.x + side * (IR + HR - 1), hy = C.y + 3;
          const ta = side < 0 ? Math.PI - 1.05 : 1.05;
          const m = { x: (x + hx) / 2, y: Math.min(y, hy) - 24 };
          const q = qb({ x, y }, m, { x: hx, y: hy }, bk);
          x = q.x; y = q.y; ang = angLerp(ang, ta + 0.08 * Math.sin(t * 1.5 + k) * (1 - C.sk), bk);
        }
        tad(cc, x, y, ang, t, k * 1.3, lerp(8, 3, bk), clamp01(ik * 2), 'soap');
      }
      /* 離子 */
      cent.forEach((p, j) => {
        const fl = bump(u, bindT(j) + 0.35, bindT(j) + 0.5, bindT(j) + 0.6, bindT(j) + 1.1);
        ion(cc, p.x, p.y, IONS[j].el, 1, fl);
      });
      /* 抓住瞬間的火花 */
      cent.forEach((p, j) => {
        const k = seg(u, bindT(j) + 0.42, bindT(j) + 0.95);
        spark(cc, p.x - IR - 2, p.y + 3, k, ION[IONS[j].el].c);
        spark(cc, p.x + IR + 2, p.y + 3, k, ION[IONS[j].el].c);
      });
      /* 油滴沒被包起來 */
      const oa = seg(u, 7.8, 8.2);
      if (oa > 0.02) withA(cc, oa, () => {
        cc.save(); cc.setLineDash([5, 5]); cc.lineDashOffset = -t * 12; cc.strokeStyle = COL.coral; cc.lineWidth = 2.4;
        cc.beginPath(); cc.arc(OIL.x, OIL.y, OIL.r + 12 + 2 * Math.sin(t * 4), 0, TAU); cc.stroke(); cc.restore();
      });
      O4.okBadge(cc, OIL.x + 34, OIL.y - 30, 16, false, oa);
    }, COL.coral);
    T(c, a * lk * bump(u, 1.3, 1.7, 6.5, 6.9), L('油滴', 'Oil'), LP.x + OIL.x, LP.y + OIL.y + 52, OILT, 22, 'center', false, 90);
    P(c, a * lk * seg(u, 7.0, 7.4), L('皂垢（沉澱）', 'Scum (solid)'), LP.x - 20, LP.y + 34, COL.white, 22, 'center', false, 220);

    gauges(c, a * seg(u, 0.8, 1.2), t, [
      { lbl: L('肥皂', 'Soap'), val: String(Math.max(0, added - bound)), k: (added - bound) / SOAP_N, col: SOAPH, flash: flashS },
      { lbl: L('泡沫', 'Foam'), val: '', k: 0.08 * seg(u, 1.6, 2.6) + 0.02 * Math.sin(t * 3), col: '#e8f6ff' }
    ]);

    /* 下方說明膠囊 */
    P(c, a * bump(u, 1.3, 1.7, 3.0, 3.3), L('肥皂分子（−COO⁻ 頭）散進硬水', 'Soap molecules (−COO⁻ heads) spread out'), LP.x, 448, SOAPH, 22, 'center', false, 600);
    P(c, a * bump(u, 3.3, 3.6, 5.4, 5.7), L('一個 Ca²⁺／Mg²⁺ 抓住兩條肥皂的頭', 'Each Ca²⁺/Mg²⁺ grabs the heads of TWO soaps'), LP.x, 448, CA, 22, 'center', false, 600);
    P(c, a * bump(u, 5.7, 6.0, 7.5, 7.8), L('結成白色沉澱：脂肪酸鈣、鎂（皂垢）', 'A white solid forms: calcium/magnesium soap (scum)'), LP.x, 448, COL.white, 22, 'center', false, 600);
    P(c, a * seg(u, 7.8, 8.2), L('肥皂被消耗掉，沒有肥皂去包油污', 'Soap is used up — none left to wrap the oil'), LP.x, 448, COL.coral, 22, 'center', false, 600);

    O4.caption(c, fin(s, 2, 9.3, 0.5), L('肥皂遇硬水形成皂垢沉澱，肥皂被消耗：泡沫少、去污力下降', 'Soap + hard water → scum: the soap is used up, so less foam and weaker cleaning'), COL.coral);
  }

  /* ================================================================
     第 3 步：合成清潔劑遇硬水——不結合、照常包油
     ================================================================ */
  const DET_N = 10;
  const S3FREE = scatter(DET_N, 132, 46, IONS.map(d => [d.x, d.y, 44]).concat([[76, 22, 92]]), 77);
  const detIn = k => 1.15 + k * 0.14;
  const tryT = j => 2.9 + j * 0.5;                       /* 第 j 個離子靠近、被彈開 */
  const micT = k => 5.0 + k * 0.12;
  const OIL3 = { x: 76, y: 22, r: 34 };
  const MR = OIL3.r + HR * 0.85;

  function detFree(k, t) {
    const p = S3FREE[k];
    return { x: p.x + 12 * Math.sin(t * 0.6 + p.ph), y: p.y + 9 * Math.cos(t * 0.5 + p.ph * 1.3), ang: p.ang + 0.6 * Math.sin(t * 0.45 + p.ph) };
  }
  function nearestDet(j, t) {
    const h = ionHome(j, t); let best = 0, bd = 1e9;
    for (let k = 0; k < DET_N; k++) { const f = detFree(k, t); const d = Math.hypot(f.x - h.x, f.y - h.y); if (d < bd) { bd = d; best = k; } }
    return best;
  }
  const TRY_K = [0, 1, 2, 3].map(j => nearestDet(j, tryT(j) + 0.4));

  function drawStep3(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 3, 0, 0.4), L('合成清潔劑遇硬水：不結合、不沉澱', 'Detergent in hard water: no bonding, no scum'), COL.green);
    const a = fin(s, 3, 0.1, 0.45);
    const foam = ease(seg(u, 1.6, 7.0));
    beakerScene(c, s, {
      a, liq: DETLIQ, cloudCol: 'rgba(160,240,190,A)', turb: 0, settle: 0, sed: 0, rise: seg(u, 2.0, 3.0),
      foam, dropLbl: L('清潔劑', 'Detergent'), dropCol: '#a8f0c4',
      name: L('硬水＋合成清潔劑', 'Hard water + detergent'), nameCol: COL.green,
      obs: [
        { t: 3.6, str: L('① 保持澄清', '① Stays clear'), col: COL.white },
        { t: 5.2, str: L('② 泡沫很多', '② Lots of foam'), col: COL.white },
        { t: 7.0, str: L('③ 沒有沉澱', '③ No scum'), col: COL.green }
      ]
    });

    const lk = ease(seg(u, 0.6, 1.2));
    let added = 0; for (let k = 0; k < DET_N; k++) if (u >= detIn(k) + 0.3) added++;
    let flashX = 0;
    const XS = [];
    loupeFrame(c, a, lk, cc => {
      const mk = k => ease(seg(u, micT(k), micT(k) + 0.9));
      const allM = mk(DET_N - 1);
      drawWaters(cc, W3, t, 1.5);
      const ox = OIL3.x + 2 * Math.sin(t * 0.9), oy = OIL3.y + 2 * Math.cos(t * 0.8);
      oilDrop(cc, ox, oy, OIL3.r, 1);
      const rot = t * 0.25;
      const heads = [];
      for (let k = 0; k < DET_N; k++) {
        const ik = seg(u, detIn(k), detIn(k) + 0.5);
        if (ik <= 0) continue;
        const f = detFree(k, t);
        let x = f.x, y = lerp(-175, f.y, ease(ik)), ang = f.ang + (1 - ik) * 1.2;
        const m = mk(k);
        if (m > 0) {
          const th = k / DET_N * TAU + rot;
          const hx = ox + Math.cos(th) * MR, hy = oy + Math.sin(th) * MR;
          const mid = { x: (x + hx) / 2, y: (y + hy) / 2 - 30 };
          const q = qb({ x, y }, mid, { x: hx, y: hy }, m);
          x = q.x; y = q.y; ang = angLerp(ang, th + Math.PI, m);
        }
        tad(cc, x, y, ang, t, k * 1.3, lerp(8, 3, m), clamp01(ik * 2), 'det');
        heads.push({ x, y, m, a: clamp01(ik * 2) });
      }
      /* 包進去的尾巴蓋油層，頭重畫在上面 */
      oilVeil(cc, ox, oy, OIL3.r, allM > 0 ? Math.min(1, mk(0) * 1.5) : 0);
      heads.forEach(h => { if (h.m > 0.5) headOnly(cc, h.x, h.y, 'det', h.a); });
      /* 離子：靠近 → 被彈開（✕） */
      for (let j = 0; j < 4; j++) {
        const h = ionHome(j, t);
        let x = h.x, y = h.y;
        const tk = tryT(j);
        const go = ease(seg(u, tk, tk + 0.4)) * (1 - ease(seg(u, tk + 0.75, tk + 1.15)));
        const k = TRY_K[j];
        const f = detFree(k, t);
        if (go > 0 && u < micT(k)) {
          const dx = f.x - h.x, dy = f.y - h.y, d = Math.hypot(dx, dy) || 1;
          const stop = Math.max(0, d - (IR + HR + 12));
          x = h.x + dx / d * stop * go; y = h.y + dy / d * stop * go;
          const xa = bump(u, tk + 0.35, tk + 0.45, tk + 0.8, tk + 1.0);
          if (xa > 0.02) {
            const mx = (x + f.x) / 2, my = (y + f.y) / 2;
            cc.save(); cc.globalAlpha *= xa; cc.setLineDash([3, 3]); cc.strokeStyle = 'rgba(246,243,234,0.7)'; cc.lineWidth = 2;
            cc.beginPath(); cc.moveTo(x, y); cc.lineTo(f.x, f.y); cc.stroke(); cc.restore();
            withA(cc, xa, () => W5.glow(cc, mx, my, 16, COL.coral, 0.5));
            XS.push([mx, my, xa]);
            flashX = Math.max(flashX, xa);
          }
        }
        /* 微胞形成後，離子在旁邊游，仍不結合 */
        const late = seg(u, 7.4, 7.8);
        ion(cc, x + 3 * late * Math.sin(t * 1.7 + j), y, IONS[j].el, 1, bump(u, tk + 0.35, tk + 0.45, tk + 0.8, tk + 1.1) * 0.6);
        if (late > 0.02) XS.push([x + 3 * late * Math.sin(t * 1.7 + j) + 26, y + 20, late * (0.6 + 0.4 * Math.sin(t * 2.4 + j))]);
      }
      /* 微胞光暈 */
      const ga = seg(u, 6.4, 6.9);
      if (ga > 0.02) withA(cc, ga, () => {
        W5.glow(cc, ox, oy, 96, COL.green, 0.12 + 0.07 * Math.sin(t * 3));
      });
    }, COL.green);
    T(c, a * lk * bump(u, 1.3, 1.7, 4.8, 5.2), L('油滴', 'Oil'), LP.x + OIL3.x, LP.y + OIL3.y + 58, OILT, 22, 'center', false, 90);
    P(c, a * lk * seg(u, 6.6, 7.0), L('微胞', 'Micelle'), LP.x + OIL3.x, LP.y + OIL3.y + 84, COL.green, 22, 'center', false, 150);
    XS.forEach(x => T(c, a * lk * x[2], '✕', LP.x + x[0], LP.y + x[1], COL.coral, 22, 'center'));

    gauges(c, a * seg(u, 0.8, 1.2), t, [
      { lbl: L('清潔劑', 'Detergent'), val: String(added), k: added / DET_N, col: DETH, flash: 0.6 * flashX },
      { lbl: L('泡沫', 'Foam'), val: '', k: 0.08 + 0.88 * foam + 0.02 * Math.sin(t * 3), col: '#e8f6ff' }
    ]);

    P(c, a * bump(u, 1.3, 1.7, 2.7, 3.0), L('合成清潔劑分子散進硬水', 'Detergent molecules spread out'), LP.x, 448, DETH, 22, 'center', false, 600);
    P(c, a * bump(u, 3.0, 3.3, 4.8, 5.1), L('Ca²⁺、Mg²⁺ 靠近，但不結合', 'Ca²⁺ and Mg²⁺ come close but don’t bond'), LP.x, 448, CA, 22, 'center', false, 600);
    P(c, a * bump(u, 5.1, 5.4, 7.2, 7.5), L('清潔劑照常把油污包成微胞', 'Detergent still wraps the oil into a micelle'), LP.x, 448, COL.green, 22, 'center', false, 600);
    P(c, a * seg(u, 7.5, 7.9), L('✔ 不沉澱、泡沫很多', '✔ No scum, lots of foam'), LP.x, 448, COL.green, 22, 'center', false, 600);

    O4.caption(c, fin(s, 3, 9.3, 0.5), L('合成清潔劑在硬水中不產生沉澱，照常包住油污，泡沫很多', 'Synthetic detergent makes no scum in hard water: it still wraps oil and foams well'), COL.green);
  }

  /* ================================================================
     第 4 步：並排比一比
     ================================================================ */
  const TB = [{ x: 150, top: 150, bot: 420, R: 32 }, { x: 800, top: 150, bot: 420, R: 32 }];
  const TB_LY = 250;
  function tubePath(c, T0) {
    c.beginPath();
    c.moveTo(T0.x - T0.R, T0.top); c.lineTo(T0.x - T0.R, T0.bot - T0.R);
    c.arc(T0.x, T0.bot - T0.R, T0.R, Math.PI, 0, true);
    c.lineTo(T0.x + T0.R, T0.top);
  }
  function drawTube(c, T0, o, t) {
    const R = T0.R, x0 = T0.x - R, x1 = T0.x + R;
    /* 試管架 */
    c.save();
    const wood = (x, y, w, h) => {
      const g = c.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, '#c89d66'); g.addColorStop(1, '#8a6436');
      c.fillStyle = g; W5.rr(c, x, y, w, h, 4); c.fill(); c.strokeStyle = '#4a3218'; c.lineWidth = 1.5; c.stroke();
    };
    wood(T0.x - 70, 432, 140, 14);
    wood(T0.x - 62, 300, 10, 134); wood(T0.x + 52, 300, 10, 134);
    c.restore();
    /* 管內 */
    c.save();
    tubePath(c, T0); c.closePath(); c.fillStyle = 'rgba(185,228,242,0.08)'; c.fill();
    tubePath(c, { x: T0.x, top: T0.top, bot: T0.bot - 2, R: R - 3 }); c.closePath(); c.clip();
    c.fillStyle = o.liq; c.fillRect(x0, TB_LY, 2 * R, T0.bot - TB_LY);
    if (o.cloud > 0.02) {
      c.fillStyle = 'rgba(244,242,232,' + (0.62 * o.cloud).toFixed(3) + ')'; c.fillRect(x0, TB_LY, 2 * R, T0.bot - TB_LY);
      for (let i = 0; i < 16; i++) {
        const ph = (t * 0.18 + hash(i * 3.1 + T0.x)) % 1;
        const px = x0 + 6 + (2 * R - 12) * hash(i * 5.9 + 2) + 2 * Math.sin(t * 1.4 + i);
        const py = TB_LY + 6 + (T0.bot - TB_LY - 34) * ph;
        c.fillStyle = 'rgba(255,255,250,' + (0.9 * o.cloud * Math.sin(ph * Math.PI)).toFixed(3) + ')';
        c.beginPath(); c.arc(px, py, 2.2, 0, TAU); c.fill();
      }
    }
    if (o.sed > 0.02) {
      const hh = 30 * o.sed;
      c.fillStyle = 'rgba(248,246,238,0.96)';
      c.beginPath(); c.moveTo(x0, T0.bot);
      for (let k = 0; k <= 12; k++) { const xx = x0 + 2 * R * k / 12; c.lineTo(xx, T0.bot - 4 - hh * (0.8 + 0.2 * Math.sin(k * 2.1))); }
      c.lineTo(x1, T0.bot); c.closePath(); c.fill();
    }
    if (o.rise > 0.02) {
      for (let i = 0; i < 8; i++) {
        const ph = (t * 0.5 + hash(i * 2.3 + 9)) % 1;
        bubble(c, x0 + 8 + (2 * R - 16) * hash(i * 4.4), T0.bot - 14 - (T0.bot - TB_LY - 20) * ph, 2.6, o.rise * Math.sin(ph * Math.PI));
      }
    }
    if (o.sparkle > 0.02) {
      for (let i = 0; i < 3; i++) {
        const ph = (t * 0.7 + i * 0.33) % 1;
        W5.glow(c, x0 + 14 + 36 * hash(i * 7.7), TB_LY + 30 + 110 * hash(i * 3.3), 10, '#ffffff', 0.6 * o.sparkle * Math.sin(ph * Math.PI));
      }
    }
    c.restore();
    /* 液面 */
    c.strokeStyle = 'rgba(225,246,255,0.8)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x0 + 3, TB_LY); c.lineTo(x1 - 3, TB_LY); c.stroke();
    /* 泡沫 */
    const nb = Math.round(o.foam);
    for (let i = 0; i < nb; i++) {
      const row = Math.floor(i / 4), col = i % 4;
      const r = 7 + 2.5 * hash(i * 3.3 + T0.x);
      const px = x0 + 9 + col * ((2 * R - 18) / 3) + (row % 2 ? 6 : 0) * (col < 3 ? 1 : -1) + 1.5 * Math.sin(t * 2.2 + i);
      const py = TB_LY - 7 - row * 12 + 1.2 * Math.cos(t * 2.7 + i * 1.3);
      bubble(c, px, py, r, clamp01(o.foam - i));
    }
    /* 管壁 */
    c.save();
    tubePath(c, T0);
    c.strokeStyle = 'rgba(225,245,255,0.9)'; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.ellipse(T0.x, T0.top, R + 4, 5, 0, 0, TAU); c.strokeStyle = 'rgba(225,245,255,0.75)'; c.lineWidth = 2.2; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.2)'; W5.rr(c, x0 + 7, T0.top + 14, 5, T0.bot - T0.top - 50, 2.5); c.fill();
    c.restore();
  }

  const ROWS4 = [
    { y: 168, t: 1.4, lbl: () => L('外觀', 'Look'), L: () => L('白色混濁', 'Cloudy white'), R: () => L('澄清', 'Clear'), ly: 320, ry: 320 },
    { y: 232, t: 3.0, lbl: () => L('沉澱', 'Solid'), L: () => L('皂垢沉澱', 'Scum settles'), R: () => L('沒有沉澱', 'No scum'), ly: 402, ry: 402 },
    { y: 296, t: 4.6, lbl: () => L('泡沫', 'Foam'), L: () => L('泡沫很少', 'Little foam'), R: () => L('泡沫很多', 'Lots of foam'), ly: 238, ry: 200 }
  ];

  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 4, 0, 0.4), L('並排比一比：同樣的硬水，誰比較厲害？', 'Side by side: same hard water — which one wins?'), COL.yellow);
    const sL = ease(seg(u, 0.2, 0.9)), sR = ease(seg(u, 0.4, 1.1));
    const r1 = seg(u, ROWS4[0].t, ROWS4[0].t + 0.6), r2 = seg(u, ROWS4[1].t, ROWS4[1].t + 0.6), r3 = seg(u, ROWS4[2].t, ROWS4[2].t + 0.6);
    /* 左管：硬水＋肥皂 */
    withA(c, sL, () => {
      c.save(); c.translate(-180 * (1 - sL), 0);
      drawTube(c, TB[0], {
        liq: HARDLIQ, cloud: 0.55 + 0.45 * r1, sed: 0.45 + 0.55 * ease(seg(u, ROWS4[1].t, ROWS4[1].t + 1.4)),
        foam: 3, rise: 0, sparkle: 0
      }, t);
      c.restore();
    });
    withA(c, sR, () => {
      c.save(); c.translate(180 * (1 - sR), 0);
      drawTube(c, TB[1], {
        liq: HARDLIQ, cloud: 0, sed: 0, foam: 8 + 16 * ease(seg(u, ROWS4[2].t, ROWS4[2].t + 1.2)),
        rise: 0.8, sparkle: r1
      }, t);
      c.restore();
    });
    P(c, sL, L('硬水＋肥皂', 'Hard water + soap'), TB[0].x, 112, COL.coral, 22, 'center', false, 236);
    P(c, sR, L('硬水＋合成清潔劑', 'Hard water + detergent'), TB[1].x, 112, COL.green, 22, 'center', false, 290);

    /* 比較表 */
    ROWS4.forEach((r, i) => {
      const k = seg(u, r.t, r.t + 0.5);
      if (k <= 0.02) return;
      const pop = back(k), fl = bump(u, r.t, r.t + 0.15, r.t + 0.5, r.t + 1.2);
      O4.panel(c, 268, r.y - 28, 424, 56, { a: k, col: fl > 0.1 ? COL.yellow : 'rgba(246,243,234,0.25)', lw: 2 + 2 * fl, r: 14, bg: 'rgba(16,40,33,0.92)' });
      withA(c, k, () => {
        c.save(); c.translate(480, r.y); c.scale(pop, pop); c.translate(-480, -r.y);
        T(c, 1, r.lbl(), 480, r.y, COL.dim, 22, 'center', false, 64);
        T(c, 1, r.L(), 362, r.y, COL.coral, 22, 'center', false, 160);
        T(c, 1, r.R(), 598, r.y, COL.green, 22, 'center', false, 160);
        c.restore();
      });
      /* 指向試管的虛線 */
      const da = bump(u, r.t + 0.3, r.t + 0.6, r.t + 1.4, r.t + 1.9);
      if (da > 0.02) withA(c, da, () => {
        c.save(); c.setLineDash([5, 5]); c.lineDashOffset = -t * 14; c.lineWidth = 2.2;
        c.strokeStyle = COL.coral; c.beginPath(); c.moveTo(270, r.y); c.lineTo(TB[0].x + TB[0].R + 8, r.ly); c.stroke();
        c.strokeStyle = COL.green; c.beginPath(); c.moveTo(690, r.y); c.lineTo(TB[1].x - TB[1].R - 8, r.ry); c.stroke();
        c.restore();
        W5.glow(c, TB[0].x, r.ly, 40, COL.coral, 0.35);
        W5.glow(c, TB[1].x, r.ry, 40, COL.green, 0.35);
      });
    });
    /* 第 4 列：去污力計量條（肥皂下降、清潔劑不減） */
    const k4 = seg(u, 5.6, 6.1);
    if (k4 > 0.02) {
      const fl = bump(u, 5.6, 5.75, 6.1, 6.8);
      O4.panel(c, 268, 350, 424, 56, { a: k4, col: fl > 0.1 ? COL.yellow : 'rgba(246,243,234,0.25)', lw: 2 + 2 * fl, r: 14, bg: 'rgba(16,40,33,0.92)' });
      T(c, k4, L('去污力', 'Cleaning'), 480, 378, COL.dim, 22, 'center', false, 110);
      const fillL = ease(seg(u, 5.8, 6.3)) * (1 - 0.7 * ease(seg(u, 6.4, 7.1)));
      const fillR = ease(seg(u, 5.8, 6.3));
      withA(c, k4, () => {
        [[290, fillL, COL.coral], [540, fillR, COL.green]].forEach(([bx, f, col], q) => {
          c.fillStyle = 'rgba(246,243,234,0.10)'; W5.rr(c, bx, 367, 130, 22, 8); c.fill();
          if (f > 0.02) {
            const g = c.createLinearGradient(0, 367, 0, 389);
            g.addColorStop(0, O4.mixHex(col, '#ffffff', 0.35)); g.addColorStop(1, O4.mixHex(col, '#0b1a15', 0.3));
            c.fillStyle = g; W5.rr(c, bx, 367, Math.max(8, 130 * f), 22, 8); c.fill();
            const gx = bx + ((t * 80 + q * 50) % 140);
            if (gx < bx + 130 * f) W5.glow(c, gx, 378, 12, '#ffffff', 0.35);
          }
        });
        const da = seg(u, 6.4, 6.8);
        if (da > 0.02) withA(c, da * (0.6 + 0.4 * Math.sin(t * 5)), () => W5.arrow(c, 410, 360 + 3 * Math.sin(t * 4), 410, 396 + 3 * Math.sin(t * 4), COL.coral, 4, 12));
      });
    }
    /* 判定 */
    const bL = seg(u, 6.6, 7.0), bR = seg(u, 7.0, 7.4);
    O4.okBadge(c, TB[0].x + 68, 176, 22, false, bL);
    O4.okBadge(c, TB[1].x - 68, 176, 22, true, bR);
    if (bR > 0.02) withA(c, bR, () => W5.glow(c, TB[1].x, 300, 120, COL.green, 0.08 + 0.06 * Math.sin(t * 3)));
    O4.stamp(c, L('合成清潔劑在硬水中去污力不減', 'Detergent keeps cleaning in hard water'), 480, 440, COL.green, seg(u, 7.6, 8.1), 1, 22, 470);

    O4.caption(c, fin(s, 4, 9.3, 0.5), L('硬水中：肥皂形成皂垢、去污力下降；合成清潔劑不沉澱、去污力不減', 'In hard water soap forms scum and cleans worse; synthetic detergent does not'), COL.yellow);
  }

  W5.register('hard', {
    canvas: 'cvs-hard',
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
