/* ==================================================================
   organics_4_cleaner_1202_v1.js ｜ 補充：清潔劑的種類、軟硬性與無磷（cvs-cleaner，960×540）
   四步（標題＝頁面步驟鈕）：
     1 肥皂與合成清潔劑：左「肥皂」——豬油、椰子油（油脂）與氫氧化鈉的粒子流進攪拌鍋，鍋裡翻攪後跳出一塊肥皂，
       放大鏡看到青頭小蝌蚪（O4.saponifSoap）；右「合成清潔劑」——抽油機抽出石油、送進煉製塔成為石化原料、
       再做成一瓶清潔劑，放大鏡看到粉紅頭小蝌蚪；最後兩邊「圓頭＋長尾巴」一起發亮
     2 軟性與硬性：上下兩條小河（側剖面），排水管把清潔劑分子送進河裡；硬性（尾巴有分支）——微生物撞上去被彈開（✕），
       分子越積越多、河面泡沫越堆越高、殘留計數 0 → 8；軟性（直鏈尾巴）——微生物把尾巴咬斷，碎片淡去、泡沫消失、
       殘留計數回到 0；左卡印章「不易被微生物分解」／「容易被微生物分解」
     3 含磷：優養化：房子的洗衣污水經排水管流入湖泊，磷（橘色小球）散進湖水 → 藻類在水面越長越多、湖水變綠
       → 右側「水中氧氣」計量管下降、氧氣泡變少 → 魚游慢、變灰、翻肚浮起 → 印章「水域優養化」
     4 無磷清潔劑：同一座湖改用無磷清潔劑：污水沒有橘色磷球、藻類沒有暴增、湖水清澈、氧氣滿格、魚照常游；
       接著鏡頭拉遠，左「含磷」（第 3 步結果）與右「無磷」並排比較 ✕／✔ → 印章「無磷的環保清潔劑可以防止水域優養化」
   【示意／簡化（黃區）】
     ① 小蝌蚪畫法沿用 organics_4_hard：肥皂＝青色圓頭（O4.saponifSoap detail:false），合成清潔劑＝粉紅圓頭
        （同 hard／lab_detergent），頭上畫「−」；尾巴碳數、大小不按比例。
     ② 硬性＝尾巴有分支、軟性＝直鏈尾巴（課本常見說法：分支使微生物不易分解）；分支數量與位置為示意。
        頁面 note 只寫「硬性不易被微生物分解、軟性容易被分解」，分支結構與泡沫堆積來自分鏡，需老師確認。
     ③ 微生物畫成綠色膠囊狀小生物，「咬斷尾巴、碎片淡去」只是分解的示意，不代表真實的分解步驟與產物；
        河面泡沫多寡、殘留計數皆為示意，時間被大幅壓縮。
     ④ 第 1 步「做肥皂／做合成清潔劑」只畫原料 → 產品的流向，不是實驗步驟（沒有倒液、不畫手、不畫加熱條件）；
        抽油機、煉製塔、攪拌鍋都是示意圖示。
     ⑤ 優養化因果鏈簡化為「磷 → 藻類過度繁殖 → 水中氧氣減少 → 魚死亡」；氧氣減少的細部原因（藻類死亡後
        被分解耗氧、遮光等）不畫、不寫。磷球被藻類「吸收」、氧氣計量管、氧氣泡數目、魚的數量皆為示意。
     ⑥ 第 4 步無磷湖泊仍有少量正常的水草與藻類（不是零），只表示「沒有過度繁殖」。
   draw 為時間純函式（只看 s.n / s.u / s.t），粒子一律用 W5.hash＋解析式；不畫手、沒有倒液。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O4 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = O4.L, T = O4.T, P = O4.P, fin = O4.fin, withA = O4.withA, mixHex = O4.mixHex;

  const SOAPH = '#4dd2ff', DETH = '#f472b6', PHOS = '#fb923c', MICROBE = '#7ee0a8';
  const HARDC = COL.coral, SOFTC = COL.green;

  /* ── 小工具 ── */
  const back = k => { k = clamp01(k); const s = 1.70158; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
  const bump = (u, a, b, c2, d) => seg(u, a, b) * (1 - seg(u, c2, d));
  const qb = (p0, p1, p2, k) => { const m = 1 - k; return { x: m * m * p0.x + 2 * m * k * p1.x + k * k * p2.x, y: m * m * p0.y + 2 * m * k * p1.y + k * k * p2.y }; };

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
    c.fillStyle = 'rgba(236,250,255,0.20)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.lineWidth = 1.5; c.strokeStyle = 'rgba(240,252,255,0.9)'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.38, Math.max(0.8, r * 0.22), 0, TAU); c.fill();
    c.restore();
  }
  function flowArrow(c, x0, y0, x1, y1, col, a, t) {
    if (a <= 0.02) return;
    withA(c, a, () => {
      c.save();
      c.setLineDash([7, 7]); c.lineDashOffset = -t * 26;
      c.strokeStyle = col; c.lineWidth = 3; c.lineCap = 'round';
      const ang = Math.atan2(y1 - y0, x1 - x0);
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - Math.cos(ang) * 8, y1 - Math.sin(ang) * 8); c.stroke();
      c.setLineDash([]);
      W5.arrow(c, x1 - Math.cos(ang) * 10, y1 - Math.sin(ang) * 10, x1, y1, col, 3, 13);
      c.restore();
    });
  }

  /* ── 清潔劑小蝌蚪（粉紅頭；與 saponifSoap 簡化模式同形）──
     (x,y)＝圓頭中心，ang＝尾巴方向。o.branched 尾巴分支、o.hi 分支發亮、o.cut 0..1 被咬斷散開淡去 */
  function detMol(c, x, y, ang, sc, t, ph, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const n = o.n || 8, pitch = o.pitch || 13, r = o.r || 15, wig = o.wig == null ? 8 : o.wig;
    const cut = clamp01(o.cut || 0);
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.translate(x, y); c.rotate(ang); c.scale(sc, sc);
    const pts = [];
    for (let q = 0; q <= n; q++) {
      const amp = wig * Math.pow(q / n, 1.3);
      pts.push({ x: q * pitch, y: (q % 2 ? -8 : 8) * (q ? 1 : 0) + amp * Math.sin(q * 0.55 - t * 2.6 + ph) });
    }
    /* 分支：在偶數碳上往外長一小段（示意） */
    const brs = [];
    if (o.branched) for (let q = 2; q < n; q += 2) brs.push({ q, x0: pts[q].x, y0: pts[q].y, x1: pts[q].x + pitch * 0.35, y1: pts[q].y + pitch * 1.15 });
    /* 咬斷：分成幾段往外散開 */
    const pieceOf = q => Math.min(3, Math.floor((q - 1) / 2));
    const off = p => ({ x: (p - 1) * 9 * ease(cut), y: (hash(p * 3.7 + (o.seed || 0)) - 0.5) * 34 * ease(cut) });
    const fadeP = 1 - ease(seg(cut, 0.35, 1));
    if (o.hi && o.hi > 0.02) {
      c.save(); c.globalAlpha *= o.hi;
      brs.forEach(b => W5.glow(c, b.x1, b.y1, 20, '#ff8040', 0.6));
      c.restore();
    }
    const strokeSeg = (x0, y0, x1, y1, col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
    c.lineJoin = 'round'; c.lineCap = 'round';
    [['rgba(11,26,21,0.88)', 8], ['#e9dcc2', 4.5]].forEach(([col, lw]) => {
      for (let q = 1; q <= n; q++) {
        const p = pieceOf(q), d = cut > 0 ? off(p) : { x: 0, y: 0 };
        c.save(); if (cut > 0) c.globalAlpha *= fadeP;
        const x0 = q === 1 ? pts[0].x + r * 0.6 : pts[q - 1].x;
        strokeSeg(x0 + d.x, pts[q - 1].y + d.y, pts[q].x + d.x, pts[q].y + d.y, col, lw);
        c.restore();
      }
      brs.forEach(b => {
        const d = cut > 0 ? off(pieceOf(b.q + 0.5)) : { x: 0, y: 0 };
        c.save(); if (cut > 0) c.globalAlpha *= fadeP;
        strokeSeg(b.x0 + d.x, b.y0 + d.y, b.x1 + d.x, b.y1 + d.y, o.hi && col !== 'rgba(11,26,21,0.88)' ? mixHex('#e9dcc2', '#ff8040', 0.6 * o.hi) : col, lw);
        c.restore();
      });
    });
    /* 圓頭 */
    c.save(); if (cut > 0) c.globalAlpha *= fadeP;
    const hx = cut > 0 ? -10 * ease(cut) : 0;
    W5.ball(c, hx, 0, r, DETH);
    c.lineWidth = 1.6; c.strokeStyle = '#7a1f4f'; c.beginPath(); c.arc(hx, 0, r, 0, TAU); c.stroke();
    c.strokeStyle = '#4a0f2c'; c.lineWidth = Math.max(2, r * 0.18); c.lineCap = 'round';
    c.beginPath(); c.moveTo(hx - r * 0.42, 0); c.lineTo(hx + r * 0.42, 0); c.stroke();
    c.restore();
    c.restore();
  }

  /* 微生物（綠色膠囊＋鞭毛；示意） */
  function microbe(c, x, y, ang, t, ph, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const s = o.s || 1;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.translate(x, y); c.rotate(ang); c.scale(s, s);
    if (o.glow) W5.glow(c, 0, 0, 34, o.glow, 0.45 * o.glowA);
    /* 鞭毛 */
    c.strokeStyle = 'rgba(126,224,168,0.8)'; c.lineWidth = 1.8; c.lineCap = 'round';
    for (let k = -1; k <= 1; k += 2) {
      c.beginPath();
      for (let q = 0; q <= 10; q++) {
        const xx = -15 - q * 1.8, yy = k * 3 + Math.sin(q * 0.9 - t * 12 + ph + k) * 3;
        q ? c.lineTo(xx, yy) : c.moveTo(xx, yy);
      }
      c.stroke();
    }
    const g = c.createLinearGradient(0, -9, 0, 9);
    g.addColorStop(0, '#b9f3d2'); g.addColorStop(0.45, MICROBE); g.addColorStop(1, '#2a9d6a');
    c.fillStyle = g; W5.rr(c, -16, -9, 32, 18, 9); c.fill();
    c.lineWidth = 1.8; c.strokeStyle = '#14553a'; c.stroke();
    c.fillStyle = 'rgba(20,85,58,0.55)'; c.beginPath(); c.ellipse(-3, 1, 5, 3.5, 0.3, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-6, -4.5, 6, 2, 0, 0, TAU); c.fill();
    /* 嘴（咬合開闔） */
    const m = o.mouth || 0;
    c.fillStyle = '#0d201a';
    c.beginPath(); c.moveTo(16, 0); c.lineTo(9, -1 - 4 * m); c.lineTo(9, 1 + 4 * m); c.closePath(); c.fill();
    c.restore();
  }

  /* ================================================================
     第 1 步：肥皂與合成清潔劑
     ================================================================ */
  function lardJar(c, x, y, a) {
    withA(c, a, () => {
      c.fillStyle = 'rgba(200,235,245,0.16)'; W5.rr(c, x - 26, y - 26, 52, 56, 9); c.fill();
      const g = c.createLinearGradient(0, y - 14, 0, y + 28);
      g.addColorStop(0, '#fbf5e4'); g.addColorStop(1, '#dccfae');
      c.fillStyle = g; W5.rr(c, x - 23, y - 14, 46, 41, 7); c.fill();
      c.strokeStyle = 'rgba(225,245,255,0.85)'; c.lineWidth = 2.2; W5.rr(c, x - 26, y - 26, 52, 56, 9); c.stroke();
      const lg = c.createLinearGradient(x - 28, 0, x + 28, 0);
      lg.addColorStop(0, '#8a96a0'); lg.addColorStop(0.5, '#dfe6ea'); lg.addColorStop(1, '#6e7a84');
      c.fillStyle = lg; W5.rr(c, x - 29, y - 36, 58, 12, 4); c.fill();
      c.strokeStyle = '#3d4a52'; c.lineWidth = 1.4; c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.3)'; W5.rr(c, x - 20, y - 20, 5, 42, 2.5); c.fill();
    });
  }
  function coconut(c, x, y, a, t) {
    withA(c, a, () => {
      c.save(); c.translate(x, y); c.rotate(0.06 * Math.sin(t * 1.6));
      const g = c.createRadialGradient(-10, -12, 3, 0, 0, 30);
      g.addColorStop(0, '#b27a4a'); g.addColorStop(1, '#5a3418');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, 28, 0, TAU); c.fill();
      c.strokeStyle = '#2e1a0b'; c.lineWidth = 2; c.stroke();
      c.strokeStyle = 'rgba(214,170,120,0.45)'; c.lineWidth = 1.2;
      for (let k = -3; k <= 3; k++) { c.beginPath(); c.arc(0, 0, 28, -1.3 + k * 0.32, -1.1 + k * 0.32); c.stroke(); }
      c.fillStyle = '#2e1a0b';
      [[-7, -9], [6, -9], [0, 1]].forEach(([ex, ey]) => { c.beginPath(); c.arc(ex, ey, 3.2, 0, TAU); c.fill(); });
      /* 剖半露出白色果肉 */
      c.fillStyle = '#fdf8ec'; c.beginPath(); c.ellipse(14, 16, 14, 8, -0.5, 0, TAU); c.fill();
      c.strokeStyle = '#5a3418'; c.lineWidth = 2.4; c.stroke();
      c.restore();
    });
  }
  function naohBottle(c, x, y, a) {
    withA(c, a, () => {
      const g = c.createLinearGradient(x - 24, 0, x + 24, 0);
      g.addColorStop(0, '#d9e2e6'); g.addColorStop(0.45, '#f6f8f8'); g.addColorStop(1, '#a8b6bc');
      c.fillStyle = g; W5.rr(c, x - 22, y - 18, 44, 50, 8); c.fill();
      c.strokeStyle = '#4b5a61'; c.lineWidth = 1.8; c.stroke();
      c.fillStyle = '#d0d8dc'; W5.rr(c, x - 9, y - 30, 18, 14, 3); c.fill(); c.stroke();
      c.fillStyle = '#5b8cff'; W5.rr(c, x - 12, y - 36, 24, 9, 3); c.fill();
      /* 標籤：白色顆粒示意 */
      c.fillStyle = 'rgba(11,26,21,0.12)'; W5.rr(c, x - 17, y - 4, 34, 22, 4); c.fill();
      for (let k = 0; k < 6; k++) W5.ball(c, x - 11 + (k % 3) * 11, y + 2 + Math.floor(k / 3) * 9, 3, '#ffffff');
    });
  }
  function pot(c, x, y, a, t, fill, act) {
    withA(c, a, () => {
      /* 鍋內容物 */
      const top = y - 26;
      c.save();
      c.beginPath(); c.moveTo(x - 58, top); c.lineTo(x - 50, y + 22); c.quadraticCurveTo(x, y + 34, x + 50, y + 22); c.lineTo(x + 58, top); c.closePath(); c.clip();
      const lv = top + 34 - 26 * fill;
      const g = c.createLinearGradient(0, lv, 0, y + 30);
      g.addColorStop(0, '#f3e6bf'); g.addColorStop(1, '#c9b27a');
      c.fillStyle = g; c.beginPath(); c.moveTo(x - 70, lv);
      for (let xx = x - 70; xx <= x + 70; xx += 6) c.lineTo(xx, lv + Math.sin(xx * 0.12 + t * 4) * 2.5 * act);
      c.lineTo(x + 70, y + 40); c.lineTo(x - 70, y + 40); c.closePath(); c.fill();
      /* 漩渦 */
      if (act > 0.02 && fill > 0.1) {
        c.strokeStyle = 'rgba(255,250,230,' + (0.55 * act).toFixed(3) + ')'; c.lineWidth = 2;
        for (let k = 0; k < 3; k++) {
          c.beginPath(); c.ellipse(x, lv + 10 + k * 6, 30 - k * 8, 5 - k, 0, t * 3 + k, t * 3 + k + 2.2); c.stroke();
        }
      }
      c.restore();
      /* 鍋身 */
      const mg = c.createLinearGradient(x - 60, 0, x + 60, 0);
      mg.addColorStop(0, '#6d7a84'); mg.addColorStop(0.35, '#d5dde2'); mg.addColorStop(1, '#55626b');
      c.strokeStyle = mg; c.lineWidth = 6; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(x - 58, top); c.lineTo(x - 50, y + 22); c.quadraticCurveTo(x, y + 34, x + 50, y + 22); c.lineTo(x + 58, top); c.stroke();
      c.strokeStyle = '#dfe6ea'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 64, top); c.lineTo(x + 64, top); c.stroke();
      /* 攪拌槳（斜插、轉動） */
      const sw = Math.sin(t * 3) * 14 * act;
      c.strokeStyle = 'rgba(11,26,21,0.8)'; c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x + 30 + sw * 0.3, top - 38); c.lineTo(x + sw, y + 6); c.stroke();
      c.strokeStyle = '#c89d66'; c.lineWidth = 4.5;
      c.beginPath(); c.moveTo(x + 30 + sw * 0.3, top - 38); c.lineTo(x + sw, y + 6); c.stroke();
    });
  }
  function soapBar(c, x, y, a, t) {
    withA(c, a, () => {
      c.save(); c.translate(x, y); c.rotate(-0.12 + 0.04 * Math.sin(t * 2));
      W5.glow(c, 0, 0, 52, SOAPH, 0.18 + 0.08 * Math.sin(t * 3));
      const g = c.createLinearGradient(0, -20, 0, 22);
      g.addColorStop(0, '#e9fbff'); g.addColorStop(1, '#8fd8ff');
      c.fillStyle = '#5fa9c8'; W5.rr(c, -36, -12, 72, 34, 12); c.fill();
      c.fillStyle = g; W5.rr(c, -36, -20, 72, 32, 12); c.fill();
      c.strokeStyle = '#13506a'; c.lineWidth = 1.8; c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.55)'; W5.rr(c, -26, -15, 30, 6, 3); c.fill();
      c.restore();
      for (let k = 0; k < 4; k++) {
        const ph = ((t * 0.5 + k * 0.25) % 1);
        bubble(c, x - 24 + k * 16 + 4 * Math.sin(t * 2 + k), y - 26 - 30 * ph, 3.5 + 2 * hash(k + 3), Math.sin(ph * Math.PI));
      }
    });
  }
  function pumpjack(c, x, y, a, t, on) {
    withA(c, a, () => {
      const rock = 0.28 * Math.sin(t * 2.2) * on;
      c.fillStyle = '#36564b'; W5.rr(c, x - 44, y + 26, 92, 8, 3); c.fill();
      /* A 字架 */
      c.strokeStyle = '#9fb3c2'; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x - 16, y + 26); c.lineTo(x, y - 18); c.lineTo(x + 16, y + 26); c.stroke();
      /* 搖臂與驢頭 */
      c.save(); c.translate(x, y - 18); c.rotate(rock);
      c.fillStyle = '#ffb347'; W5.rr(c, -42, -5, 74, 10, 4); c.fill();
      c.strokeStyle = '#7a4a10'; c.lineWidth = 1.5; c.stroke();
      c.beginPath(); c.moveTo(-42, -10); c.quadraticCurveTo(-58, 2, -42, 16); c.lineTo(-38, 5); c.closePath();
      c.fillStyle = '#ffb347'; c.fill(); c.stroke();
      c.restore();
      /* 抽油桿 */
      const hy = y - 18 + Math.sin(-rock) * 46;
      c.strokeStyle = '#dfe6ea'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x - 48, hy + 14); c.lineTo(x - 48, y + 26); c.stroke();
      /* 平衡錘 */
      c.save(); c.translate(x + 30 * Math.cos(rock), y - 18 + 30 * Math.sin(rock));
      c.fillStyle = '#6d7a84'; c.beginPath(); c.arc(0, 8, 9, 0, TAU); c.fill();
      c.restore();
      /* 地下油滴 */
      c.fillStyle = '#2a1a10'; W5.rr(c, x - 56, y + 34, 22, 10, 4); c.fill();
    });
  }
  function refinery(c, x, y, a, t, on) {
    withA(c, a, () => {
      /* 煉製塔：高塔＋分層盤＋側管 */
      const g = c.createLinearGradient(x - 16, 0, x + 16, 0);
      g.addColorStop(0, '#6d7a84'); g.addColorStop(0.45, '#dfe6ea'); g.addColorStop(1, '#55626b');
      c.fillStyle = g; W5.rr(c, x - 15, y - 33, 30, 73, 12); c.fill();
      c.strokeStyle = '#3d4a52'; c.lineWidth = 1.6; c.stroke();
      for (let k = 0; k < 4; k++) {
        const yy = y - 28 + k * 18;
        const lit = on * (0.5 + 0.5 * Math.sin(t * 4 - k * 1.2));
        c.strokeStyle = mixHex('#3d4a52', '#ffe066', lit * 0.8); c.lineWidth = 2;
        c.beginPath(); c.moveTo(x - 14, yy); c.lineTo(x + 14, yy); c.stroke();
        c.strokeStyle = '#9fb3c2'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(x + 15, yy + 4); c.lineTo(x + 28, yy + 4); c.stroke();
      }
      /* 小儲槽 */
      const tg = c.createLinearGradient(0, y + 4, 0, y + 40);
      tg.addColorStop(0, '#dfe6ea'); tg.addColorStop(1, '#7d8f9c');
      c.fillStyle = tg; W5.rr(c, x + 24, y + 8, 30, 32, 6); c.fill();
      c.strokeStyle = '#3d4a52'; c.stroke();
      /* 頂端警示燈 */
      W5.glow(c, x, y - 26, 10, '#ff4d4d', on * (0.4 + 0.4 * Math.sin(t * 6)));
    });
  }
  function detBottle(c, x, y, a, t) {
    withA(c, a, () => {
      c.save(); c.translate(x, y); c.rotate(0.05 * Math.sin(t * 2));
      W5.glow(c, 0, 0, 56, DETH, 0.16 + 0.07 * Math.sin(t * 3));
      const g = c.createLinearGradient(-24, 0, 24, 0);
      g.addColorStop(0, '#c2407f'); g.addColorStop(0.45, '#f7a8cf'); g.addColorStop(1, '#a8336b');
      c.fillStyle = g;
      c.beginPath(); c.moveTo(-14, -26); c.lineTo(14, -26); c.quadraticCurveTo(24, -18, 24, -2); c.lineTo(24, 30); c.quadraticCurveTo(24, 38, 16, 38);
      c.lineTo(-16, 38); c.quadraticCurveTo(-24, 38, -24, 30); c.lineTo(-24, -2); c.quadraticCurveTo(-24, -18, -14, -26); c.closePath(); c.fill();
      c.strokeStyle = '#5a1438'; c.lineWidth = 1.8; c.stroke();
      c.fillStyle = '#f6f3ea'; W5.rr(c, -9, -40, 18, 15, 3); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.8)'; W5.rr(c, -15, -2, 30, 24, 5); c.fill();
      for (let k = 0; k < 3; k++) bubble(c, -7 + k * 7, 10 + (k % 2) * 4, 3, 0.9);
      c.restore();
    });
  }

  /* 原料粒子沿弧線流入（不是倒液，只是流向示意） */
  function streamDots(c, p0, p1, p2, u, t0, t1, col, r, seed, a) {
    for (let k = 0; k < 9; k++) {
      const st = t0 + k * (t1 - t0 - 0.7) / 8;
      const kk = seg(u, st, st + 0.7);
      if (kk <= 0 || kk >= 1) continue;
      const p = qb(p0, p1, p2, ease(kk));
      withA(c, a * Math.min(1, kk * 6) * (1 - seg(kk, 0.85, 1)), () => W5.ball(c, p.x + 2 * Math.sin(k + seed), p.y, r * (0.8 + 0.4 * hash(k + seed)), col));
    }
  }

  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 1, 0, 0.4), L('清潔劑有兩大類：肥皂與合成清潔劑', 'Two kinds of cleaners: soap and synthetic detergent'), COL.yellow);

    /* ── 左：肥皂 ── */
    const aL = fin(s, 1, 0.2, 0.45);
    O4.panel(c, 24, 84, 444, 386, { a: aL, col: 'rgba(77,210,255,0.55)', bg: 'rgba(11,26,21,0.55)' });
    P(c, aL, L('肥皂', 'Soap'), 246, 112, SOAPH, 22, 'center', false, 300);
    const a1 = back(seg(u, 0.6, 1.0)), a2 = back(seg(u, 0.9, 1.3)), a3 = back(seg(u, 1.3, 1.7));
    c.save(); c.translate(90, 166); c.scale(Math.max(0.01, a1), Math.max(0.01, a1)); lardJar(c, 0, 0, aL * clamp01(a1 * 3)); c.restore();
    c.save(); c.translate(196, 166); c.scale(Math.max(0.01, a2), Math.max(0.01, a2)); coconut(c, 0, 0, aL * clamp01(a2 * 3), t); c.restore();
    T(c, aL * seg(u, 1.2, 1.5), '+', 266, 166, COL.white, 30, 'center');
    c.save(); c.translate(338, 168); c.scale(Math.max(0.01, a3), Math.max(0.01, a3)); naohBottle(c, 0, 0, aL * clamp01(a3 * 3)); c.restore();
    T(c, aL * seg(u, 1.0, 1.4), L('油脂（豬油、椰子油）', 'Fats (lard, coconut)'), 143, 220, COL.yellow, 22, 'center', false, 232);
    T(c, aL * seg(u, 1.5, 1.9), L('氫氧化鈉', 'NaOH'), 338, 220, COL.white, 22, 'center');

    /* 流向鍋子 */
    const potX = 200, potY = 302;
    const potA = aL * seg(u, 1.7, 2.1);
    flowArrow(c, 120, 240, 172, 268, 'rgba(255,224,102,0.7)', potA * (1 - seg(u, 4.6, 5.0)), t);
    flowArrow(c, 318, 240, 238, 268, 'rgba(246,243,234,0.6)', potA * (1 - seg(u, 4.6, 5.0)), t);
    const fillK = ease(seg(u, 2.0, 3.6));
    pot(c, potX, potY, potA, t, fillK, seg(u, 2.0, 2.4));
    streamDots(c, { x: 90, y: 238 }, { x: 120, y: 246 }, { x: potX - 20, y: 284 }, u, 2.0, 3.6, '#f3e6bf', 5, 1, aL);
    streamDots(c, { x: 196, y: 238 }, { x: 200, y: 250 }, { x: potX - 4, y: 286 }, u, 2.1, 3.7, '#fdf8ec', 4.5, 4, aL);
    streamDots(c, { x: 338, y: 238 }, { x: 300, y: 244 }, { x: potX + 20, y: 284 }, u, 2.2, 3.8, '#ffffff', 3.5, 7, aL);
    /* 跳出一塊肥皂 */
    const sb = seg(u, 3.8, 4.4);
    const sbP = qb({ x: potX, y: potY - 30 }, { x: 300, y: 220 }, { x: 376, y: 300 }, ease(sb));
    spark(c, potX, potY - 30, seg(u, 3.75, 4.2), SOAPH);
    if (sb > 0.01) soapBar(c, sbP.x, sbP.y, aL * clamp01(sb * 3), t);
    /* 放大鏡：肥皂分子 */
    const lk = ease(seg(u, 4.4, 5.0));
    const LX = 384, LY = 400, LR = 62;
    O4.loupe(c, LX, LY, LR, lk * aL, cc => {
      cc.fillStyle = 'rgba(120,190,235,0.10)'; cc.fillRect(LX - LR, LY - LR, LR * 2, LR * 2);
      O4.saponifSoap(cc, LX - 38, LY + 2 * Math.sin(t * 1.7), { detail: false, s: 1, r: 15, n: 6, pitch: 13, t, ph: 0, wig: 8 });
    }, { from: [376, 322], rim: SOAPH, handle: false, leadCol: 'rgba(77,210,255,0.7)' });

    /* ── 右：合成清潔劑 ── */
    const aR = fin(s, 1, 0.5, 0.45);
    O4.panel(c, 492, 84, 444, 386, { a: aR, col: 'rgba(244,114,182,0.55)', bg: 'rgba(11,26,21,0.55)' });
    P(c, aR, L('合成清潔劑', 'Synthetic detergent'), 714, 112, DETH, 22, 'center', false, 380);
    const b1 = back(seg(u, 2.4, 2.9)), b2 = back(seg(u, 3.4, 3.9)), b3 = back(seg(u, 4.8, 5.3));
    const pjOn = seg(u, 2.6, 3.0);
    c.save(); c.translate(566, 164); c.scale(Math.max(0.01, b1), Math.max(0.01, b1)); pumpjack(c, 0, 0, aR * clamp01(b1 * 3), t, pjOn); c.restore();
    T(c, aR * seg(u, 2.8, 3.2), L('石油', 'Crude oil'), 556, 220, COL.white, 22, 'center');
    flowArrow(c, 618, 168, 680, 168, 'rgba(255,179,71,0.75)', aR * seg(u, 3.1, 3.5), t);
    streamDots(c, { x: 610, y: 190 }, { x: 650, y: 186 }, { x: 690, y: 176 }, u, 3.2, 4.6, '#3a2414', 5, 2, aR);
    c.save(); c.translate(714, 166); c.scale(Math.max(0.01, b2), Math.max(0.01, b2)); refinery(c, 0, 0, aR * clamp01(b2 * 3), t, seg(u, 3.8, 4.2)); c.restore();
    T(c, aR * seg(u, 3.9, 4.3), L('石化原料', 'Petrochemicals'), 726, 220, COL.yellow, 22, 'center');
    flowArrow(c, 776, 168, 830, 168, 'rgba(244,114,182,0.75)', aR * seg(u, 4.3, 4.7), t);
    streamDots(c, { x: 770, y: 186 }, { x: 800, y: 176 }, { x: 836, y: 172 }, u, 4.4, 5.8, '#f7a8cf', 4.5, 5, aR);
    c.save(); c.translate(874, 172); c.scale(Math.max(0.01, b3), Math.max(0.01, b3)); detBottle(c, 0, 0, aR * clamp01(b3 * 3), t); c.restore();
    spark(c, 874, 172, seg(u, 4.8, 5.25), DETH);
    /* 放大鏡：清潔劑分子 */
    const rk = ease(seg(u, 5.6, 6.2));
    const RX = 860, RY = 400;
    O4.loupe(c, RX, RY, LR, rk * aR, cc => {
      cc.fillStyle = 'rgba(244,114,182,0.08)'; cc.fillRect(RX - LR, RY - LR, LR * 2, LR * 2);
      detMol(cc, RX - 38, RY + 2 * Math.sin(t * 1.7 + 1), 0, 1, t, 1.3, { n: 6, pitch: 13, r: 15, wig: 8 });
    }, { from: [874, 214], rim: DETH, handle: false, leadCol: 'rgba(244,114,182,0.7)' });

    /* 分子說明（兩邊對照） */
    const glowK = seg(u, 7.4, 7.8);
    const pulse = glowK * (0.5 + 0.5 * Math.sin(t * 5));
    [[LX, LY, SOAPH, 48, lk * aL, L('肥皂分子', 'Soap molecule')], [RX, RY, DETH, 516, rk * aR, L('清潔劑分子', 'Detergent molecule')]].forEach(([cx, cy, col, tx, a, name]) => {
      if (a <= 0.02) return;
      T(c, seg(a, 0.6, 1), name, tx, 384, col, 22, 'left', false, 250);
      if (pulse > 0.02) withA(c, pulse, () => W5.glow(c, tx + 90, 422, 100, '#ffe066', 0.16));
      T(c, seg(a, 0.6, 1), L('圓頭＋長尾巴', 'Head + long tail'), tx, 422, glowK > 0.5 ? COL.yellow : COL.white, 22, 'left', false, 250);
      if (glowK > 0.02) withA(c, glowK, () => { W5.glow(c, cx - 38, cy, 30, col, 0.35 + 0.3 * Math.sin(t * 5)); });
    });

    O4.caption(c, fin(s, 1, 9.2, 0.5), L('肥皂用油脂做；合成清潔劑用石化原料做——兩種分子都是「圓頭＋長尾巴」', 'Soap from fats, detergent from petrochemicals — both: head + long tail'), COL.yellow);
  }

  /* ================================================================
     第 2 步：軟性與硬性（兩條小河）
     ================================================================ */
  const RIV = [{ top: 82, hard: true, col: HARDC }, { top: 280, hard: false, col: SOFTC }];
  const RX0 = 306, RX1 = 926;
  const NM = 8;
  const molTs = i => 1.4 + i * 0.55;
  const XM = [430, 580, 730];                         /* 三隻微生物各自守候的位置（分子頭到這裡時相遇） */
  const SPD = 112;
  const tcOf = i => molTs(i) + (XM[i % 3] - 330) / SPD;
  const molY = (rv, i) => rv.top + 86 + 50 * hash(i * 4.1 + (rv.hard ? 1 : 7));
  const slotOf = (rv, i) => { const row = Math.floor(i / 4) ? 0 : 1, col = i % 4; return { x: 440 + col * 112 + row * 40, y: rv.top + 88 + row * 46 }; };

  function molPos(rv, i, u, t) {
    const ts = molTs(i), y0 = molY(rv, i);
    const jig = { x: 3 * Math.sin(t * 1.3 + i * 2), y: 4 * Math.sin(t * 1.7 + i) };
    const ye = ease(seg(u, ts, ts + 0.8));
    if (rv.hard) {
      const S = slotOf(rv, i), k = ease(seg(u, ts, ts + 2.8));
      return { x: lerp(330, S.x, k) + jig.x, y: lerp(rv.top + 80, lerp(y0, S.y, k), ye) + jig.y };
    }
    const dt = Math.max(0, u - ts);
    return { x: 330 + SPD * dt, y: lerp(rv.top + 80, y0, ye) + jig.y };
  }
  /* 微生物路徑（純函式）：微生物 m 守在 XM[m] 附近，依序迎向分子 i≡m (mod 3) */
  function microbeAt(rv, m, u, t) {
    const list = [];
    for (let i = m; i < NM; i += 3) list.push(i);
    const target = (i, uu) => { const p = molPos(rv, i, uu, t); return { x: p.x + 46, y: p.y + 18 }; };
    const home = { x: XM[m] + 60 + 16 * Math.sin(t * 0.7 + m * 2), y: rv.top + 110 + 14 * Math.sin(t * 1.1 + m * 1.7) };
    let k = -1;
    list.forEach((i, j) => { if (u >= tcOf(i)) k = j; });
    const hold = 0.5;
    if (k < 0) {
      const i0 = list[0], tc0 = tcOf(i0);
      const e = ease(seg(u, tc0 - 1.1, tc0));
      const B = target(i0, u);
      return { x: lerp(home.x, B.x, e), y: lerp(home.y, B.y, e), phase: e > 0 ? 'go' : 'idle', i: i0, h: 0 };
    }
    const iK = list[k], tcK = tcOf(iK);
    const A = target(iK, Math.min(u, tcK + (rv.hard ? hold : 0)));
    if (u < tcK + hold) {
      const h = seg(u, tcK, tcK + hold);
      return { x: A.x + (rv.hard ? 16 * Math.sin(h * Math.PI) : 0), y: A.y + (rv.hard ? 10 * Math.sin(h * Math.PI) : 0), phase: 'hit', i: iK, h };
    }
    if (k + 1 < list.length) {
      const iN = list[k + 1], tcN = tcOf(iN);
      const e = ease(seg(u, Math.max(tcK + hold, tcN - 1.1), tcN));
      const B = target(iN, u);
      return { x: lerp(A.x, B.x, e), y: lerp(A.y, B.y, e), phase: 'go', i: iN, h: 0 };
    }
    const e = ease(seg(u, tcK + hold, tcK + hold + 1.6));
    return { x: lerp(A.x, home.x, e), y: lerp(A.y, home.y, e), phase: 'wander', i: -1, h: 0 };
  }

  function river(c, rv, a, u, t) {
    const top = rv.top, sy = top + 58, bot = top + 180;
    withA(c, a, () => {
      c.save();
      W5.rr(c, RX0, top + 10, RX1 - RX0, 172, 12); c.clip();
      /* 天空 */
      c.fillStyle = 'rgba(16,40,33,0.6)'; c.fillRect(RX0, top + 10, RX1 - RX0, 50);
      /* 河水（側剖面） */
      const g = c.createLinearGradient(0, sy, 0, bot);
      g.addColorStop(0, '#2f7fb0'); g.addColorStop(1, '#173f5c');
      c.fillStyle = g;
      c.beginPath(); c.moveTo(RX0, sy);
      for (let x = RX0; x <= RX1; x += 8) c.lineTo(x, sy + 2.5 * Math.sin(x * 0.05 - t * 3));
      c.lineTo(RX1, bot + 4); c.lineTo(RX0, bot + 4); c.closePath(); c.fill();
      /* 河床 */
      c.fillStyle = '#2a3a2e';
      c.beginPath(); c.moveTo(RX0, bot + 4);
      for (let x = RX0; x <= RX1; x += 20) c.lineTo(x, bot - 6 + 4 * Math.sin(x * 0.07));
      c.lineTo(RX1, bot + 8); c.lineTo(RX0, bot + 8); c.closePath(); c.fill();
      /* 水流線（往右流） */
      c.strokeStyle = 'rgba(200,236,255,0.22)'; c.lineWidth = 2; c.lineCap = 'round';
      for (let k = 0; k < 9; k++) {
        const yy = sy + 20 + (k % 4) * 24 + 6 * hash(k + top);
        const xx = RX0 + ((t * 70 + k * 97) % (RX1 - RX0 + 80)) - 40;
        c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + 36, yy); c.stroke();
      }
      c.strokeStyle = 'rgba(236,250,255,0.75)'; c.lineWidth = 2;
      c.beginPath();
      for (let x = RX0; x <= RX1; x += 8) { const y = sy + 2.5 * Math.sin(x * 0.05 - t * 3); x === RX0 ? c.moveTo(x, y) : c.lineTo(x, y); }
      c.stroke();
      c.restore();
      /* 排水管 */
      c.fillStyle = '#7d8f9c'; W5.rr(c, RX0 + 4, top + 22, 26, 30, 4); c.fill();
      c.fillStyle = '#9fb3c2'; W5.rr(c, RX0 + 4, top + 44, 36, 12, 4); c.fill();
      c.strokeStyle = '#3d4a52'; c.lineWidth = 1.4; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 2; W5.rr(c, RX0, top + 10, RX1 - RX0, 172, 12); c.stroke();
    });
  }

  function drawRiver(c, s, rv, aP) {
    const t = s.t, u = s.u, top = rv.top, sy = top + 58;
    river(c, rv, aP, u, t);
    /* 數狀態 */
    let inWater = 0;
    const cutOf = i => rv.hard ? 0 : ease(seg(u, tcOf(i) + 0.1, tcOf(i) + 1.0));
    for (let i = 0; i < NM; i++) if (u >= molTs(i) && cutOf(i) < 0.5) inWater++;
    withA(c, aP, () => {
      c.save();
      W5.rr(c, RX0, top + 10, RX1 - RX0, 172, 12); c.clip();
      /* 泡沫 */
      if (rv.hard) {
        const F = inWater / NM;
        for (let k = 0; k < 70; k++) {
          const th = k / 70;
          const ak = seg(F, th, th + 0.08);
          if (ak <= 0.01) continue;
          const x = 420 + 290 * hash(k * 1.37 + 2), r = 5 + 6 * hash(k * 2.9);
          const layer = hash(k * 5.3);
          const y = sy - r * 0.5 - layer * (4 + 26 * F) + 1.5 * Math.sin(t * 2 + k);
          bubble(c, x, y, r * ak, ak);
        }
      } else {
        for (let i = 0; i < NM; i++) {
          if (u < molTs(i)) continue;
          const p = molPos(rv, i, u, t), live = 1 - seg(cutOf(i), 0.2, 0.8);
          for (let q = 0; q < 5; q++) {
            const x = p.x - 10 + q * 12 + 3 * Math.sin(t * 2 + q), r = (4 + 3 * hash(i * 7 + q)) * live * seg(u, molTs(i), molTs(i) + 0.6);
            const pop = cutOf(i);
            bubble(c, x, sy - r * 0.5 - (q % 2) * 6, r, 1 - seg(pop, 0.3, 0.9));
          }
        }
      }
      /* 分子 */
      for (let i = 0; i < NM; i++) {
        if (u < molTs(i)) continue;
        const p = molPos(rv, i, u, t);
        const cut = cutOf(i);
        if (cut >= 0.999) continue;
        const ent = seg(u, molTs(i), molTs(i) + 0.3);
        detMol(c, p.x, p.y, -0.12 + 0.12 * Math.sin(t * 0.9 + i), 0.62, t, i * 1.3, { branched: rv.hard, a: ent, n: 8, pitch: 13, r: 15, cut, seed: i, hi: rv.hard ? 0.3 * seg(u, 2.4, 2.8) : 0 });
        if (!rv.hard) spark(c, p.x + 40, p.y, seg(u, tcOf(i), tcOf(i) + 0.5), SOFTC);
      }
      /* 微生物 */
      for (let m = 0; m < 3; m++) {
        const M = microbeAt(rv, m, u, t);
        const M2 = microbeAt(rv, m, u - 0.05, t - 0.05);
        let ang = Math.atan2(M.y - M2.y, M.x - M2.x);
        if (Math.hypot(M.x - M2.x, M.y - M2.y) < 0.6) ang = Math.PI + 0.3 * Math.sin(t * 1.3 + m);
        if (M.phase === 'hit') ang = Math.atan2(-20, -46);
        const mouth = M.phase === 'hit' && !rv.hard ? 0.5 + 0.5 * Math.sin(M.h * Math.PI * 6) : (M.phase === 'go' ? 0.3 : 0);
        microbe(c, M.x, M.y + 2 * Math.sin(t * 3 + m), ang, t, m * 2, { a: seg(u, 0.6 + m * 0.2, 1.0 + m * 0.2), s: 0.95, mouth,
          glow: M.phase === 'hit' ? (rv.hard ? HARDC : SOFTC) : null, glowA: Math.sin(M.h * Math.PI) });
        if (rv.hard && M.phase === 'hit') O4.okBadge(c, M.x - 14, M.y - 28, 12, false, Math.sin(M.h * Math.PI) * 1.4);
      }
      c.restore();
    });
    /* 微生物標籤（第一次出現） */
    const M0 = microbeAt(rv, 0, u, t);
    const la = aP * bump(u, 1.0, 1.4, 3.2, 3.5);
    T(c, la, L('微生物', 'Microbe'), M0.x, M0.y + 36, MICROBE, 22, 'center');
    /* 殘留計數 */
    const ca = aP * seg(u, 1.3, 1.7);
    let pulse = 0;
    for (let i = 0; i < NM; i++) pulse = Math.max(pulse, rv.hard ? bump(u, molTs(i), molTs(i) + 0.05, molTs(i) + 0.2, molTs(i) + 0.6) : bump(u, tcOf(i) + 0.5, tcOf(i) + 0.55, tcOf(i) + 0.7, tcOf(i) + 1.1));
    if (ca > 0.02) withA(c, ca, () => W5.glow(c, 840, top + 34, 80, rv.col, 0.06 + 0.22 * pulse));
    P(c, ca, L('水中殘留 ' + inWater + ' 個', 'Left in water: ' + inWater), 912, top + 34, rv.col, 22, 'right', false, 260);
  }

  function drawCard(c, s, rv, a) {
    const t = s.t, u = s.u, top = rv.top;
    O4.panel(c, 24, top, 912, 190, { a, col: rv.hard ? 'rgba(255,128,64,0.55)' : 'rgba(51,204,153,0.55)', bg: 'rgba(11,26,21,0.55)' });
    O4.panel(c, 34, top + 10, 262, 172, { a, col: 'rgba(246,243,234,0.12)', bg: 'rgba(9,22,18,0.6)', r: 12 });
    P(c, a, rv.hard ? L('硬性', 'Hard type') : L('軟性', 'Soft type'), 165, top + 32, rv.col, 22, 'center', false, 240);
    const mk = back(seg(u, rv.hard ? 0.6 : 0.9, rv.hard ? 1.1 : 1.4));
    const hi = rv.hard ? seg(u, 1.4, 1.8) * (0.6 + 0.4 * Math.sin(t * 5)) : 0;
    if (mk > 0.01) {
      c.save(); c.translate(70, top + 76); c.scale(mk, mk);
      withA(c, a, () => detMol(c, 0, 0, 0, 1.3, t, rv.hard ? 0 : 1, { branched: rv.hard, n: 9, pitch: 13, r: 15, wig: 6, hi }));
      if (!rv.hard) withA(c, a * seg(u, 1.7, 2.1) * (0.5 + 0.5 * Math.sin(t * 4)), () => {
        c.strokeStyle = 'rgba(51,204,153,0.7)'; c.lineWidth = 2; c.setLineDash([5, 5]); c.lineDashOffset = -t * 14;
        c.beginPath(); c.moveTo(14, 24); c.lineTo(160, 24); c.stroke();
      });
      c.restore();
    }
    T(c, a * seg(u, rv.hard ? 1.5 : 1.8, rv.hard ? 1.9 : 2.2), rv.hard ? L('尾巴有分支', 'Branched tail') : L('直鏈尾巴', 'Straight tail'), 165, top + 126, rv.hard ? COL.coral : COL.green, 22, 'center');
    O4.stamp(c, rv.hard ? L('不易被微生物分解', 'Hard to break down') : L('容易被微生物分解', 'Breaks down easily'), 165, top + 159, rv.col, seg(u, rv.hard ? 7.8 : 8.3, rv.hard ? 8.3 : 8.8), a, 22, 254);
  }

  function drawStep2(c, s) {
    O4.titlePill(c, fin(s, 2, 0, 0.4), L('合成清潔劑分兩種：硬性與軟性', 'Synthetic detergents: hard type and soft type'), COL.yellow);
    RIV.forEach((rv, j) => {
      const a = fin(s, 2, 0.2 + j * 0.3, 0.45);
      drawCard(c, s, rv, a);
      drawRiver(c, s, rv, a);
    });
    O4.caption(c, fin(s, 2, 9.4, 0.5), L('合成清潔劑：硬性不易被微生物分解，軟性容易被分解', 'Hard-type detergent resists microbes; soft-type is easily broken down'), COL.yellow);
  }

  /* ================================================================
     第 3、4 步共用：湖泊場景（本地座標 912×384，呼叫端負責平移縮放；場景內不畫字）
     ================================================================ */
  const SW = 912, SH = 384, SY = 150;
  function lakePath(c) {
    c.beginPath();
    c.moveTo(222, SY);
    c.bezierCurveTo(250, 300, 300, 352, 420, 356);
    c.lineTo(600, 358);
    c.bezierCurveTo(720, 356, 770, 300, 798, SY);
    c.closePath();
  }
  const FISH = [
    { cx: 420, cy: 232, A: 110, w: 0.55, ph: 0, col: '#ffd166' },
    { cx: 560, cy: 286, A: 130, w: 0.42, ph: 2.1, col: '#ffb3c7' },
    { cx: 640, cy: 206, A: 80, w: 0.62, ph: 4.0, col: '#ffd166' },
    { cx: 380, cy: 300, A: 60, w: 0.7, ph: 1.2, col: '#9fe3ff' }
  ];
  const NP = 18;
  const pTarget = i => ({ x: 280 + 460 * hash(i * 2.3 + 5), y: 182 + 130 * hash(i * 3.1 + 9) });
  function fish(c, x, y, dir, col, d, t, k) {
    const body = mixHex(col, '#7d8a86', d);
    c.save(); c.translate(x, y); c.scale(dir, 1); c.rotate(0.25 * d * Math.sin(t * 1.2 + k)); c.scale(1, Math.cos(Math.PI * d) || 0.01);
    const tail = (1 - d) * 0.4 * Math.sin(t * 9 + k * 2);
    c.fillStyle = mixHex(body, '#0b1a15', 0.15);
    c.beginPath(); c.moveTo(-18, 0); c.lineTo(-32, -10 + tail * 10); c.lineTo(-30, 10 + tail * 10); c.closePath(); c.fill();
    const g = c.createLinearGradient(0, -11, 0, 11);
    g.addColorStop(0, mixHex(body, '#ffffff', 0.35)); g.addColorStop(1, mixHex(body, '#0b1a15', 0.25));
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 22, 11, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(11,26,21,0.6)'; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = mixHex(body, '#0b1a15', 0.2); c.beginPath(); c.moveTo(-2, -9); c.lineTo(6, -17); c.lineTo(10, -8); c.closePath(); c.fill();
    if (d < 0.5) {
      c.fillStyle = '#f6f3ea'; c.beginPath(); c.arc(12, -3, 3.6, 0, TAU); c.fill();
      c.fillStyle = '#0d201a'; c.beginPath(); c.arc(13, -3, 1.9, 0, TAU); c.fill();
    } else {
      c.strokeStyle = '#0d201a'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(9.5, -5.5); c.lineTo(14.5, -0.5); c.moveTo(14.5, -5.5); c.lineTo(9.5, -0.5); c.stroke();
    }
    c.restore();
  }
  /* st：flow 污水流量、phos 是否含磷、pu 磷粒子時間、pAbs 磷被藻類吸收、algae 0..1、o2 0..1、dead 0..1、ft 魚的時間 */
  function lakeScene(c, st, t) {
    c.save();
    W5.rr(c, 0, 0, SW, SH, 16); c.clip();
    /* 天空 */
    const sk = c.createLinearGradient(0, 0, 0, SY);
    sk.addColorStop(0, '#132d3a'); sk.addColorStop(1, '#1f4a52');
    c.fillStyle = sk; c.fillRect(0, 0, SW, SY + 4);
    W5.glow(c, 720, 46, 60, '#ffe066', 0.25);
    W5.ball(c, 720, 46, 16, '#ffe066');
    for (let k = 0; k < 3; k++) {
      const cx = ((t * 12 + k * 330) % 1100) - 100, cy = 34 + k * 24;
      c.fillStyle = 'rgba(220,235,240,0.16)';
      [[0, 0, 22], [20, -6, 18], [40, 0, 20]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(cx + dx, cy + dy, r * 0.8, 0, TAU); c.fill(); });
    }
    /* 地面 */
    const gg = c.createLinearGradient(0, SY, 0, SH);
    gg.addColorStop(0, '#3b4a2f'); gg.addColorStop(1, '#22281a');
    c.fillStyle = gg; c.fillRect(0, SY - 2, SW, SH - SY + 2);
    c.fillStyle = '#4f7a3f'; c.fillRect(0, SY - 4, SW, 6);
    /* 湖水 */
    c.save(); lakePath(c); c.clip();
    const murk = st.algae;
    const wg = c.createLinearGradient(0, SY, 0, 360);
    wg.addColorStop(0, mixHex('#3a8fc0', '#5f8f2a', murk * 0.85)); wg.addColorStop(1, mixHex('#174466', '#2a3d16', murk * 0.85));
    c.fillStyle = wg; c.fillRect(200, SY - 6, 620, 230);
    /* 光束 */
    const light = 1 - 0.85 * st.algae;
    for (let k = 0; k < 5; k++) {
      const x0 = 300 + k * 100 + 20 * Math.sin(t * 0.5 + k);
      c.fillStyle = 'rgba(220,245,255,' + (0.05 * light).toFixed(3) + ')';
      c.beginPath(); c.moveTo(x0, SY); c.lineTo(x0 + 30, SY); c.lineTo(x0 + 70, 360); c.lineTo(x0 + 20, 360); c.closePath(); c.fill();
    }
    /* 水草 */
    for (let k = 0; k < 9; k++) {
      const bx = 300 + k * 52 + 10 * hash(k), by = 352 - (k === 0 || k === 8 ? 16 : 0);
      const h = 38 + 22 * hash(k * 3.3);
      c.strokeStyle = mixHex('#3fbf6f', '#556b2f', st.algae * 0.7); c.lineWidth = 3.5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(bx, by);
      c.quadraticCurveTo(bx + 8 * Math.sin(t * 1.4 + k), by - h * 0.5, bx + 10 * Math.sin(t * 1.1 + k * 2), by - h); c.stroke();
    }
    /* 氧氣泡 */
    const nO = Math.round(10 * st.o2);
    for (let k = 0; k < 10; k++) {
      const ph = ((t * 0.22 + k * 0.137) % 1);
      const bx = 300 + k * 46 + 6 * Math.sin(t * 2 + k), by = 345 - ph * 190;
      const a = (k < nO ? 1 : clamp01(10 * st.o2 - k)) * Math.sin(ph * Math.PI);
      bubble(c, bx, by, 3 + 1.5 * hash(k), a * 0.9);
    }
    /* 污水雲 */
    if (st.flow > 0.02) {
      for (let k = 0; k < 7; k++) {
        const ph = ((t * 0.5 + k / 7) % 1);
        const x = 236 + 70 * ph + 10 * Math.sin(k), y = 168 + 30 * ph * (hash(k) - 0.3);
        c.fillStyle = 'rgba(235,240,245,' + (0.22 * st.flow * (1 - ph)).toFixed(3) + ')';
        c.beginPath(); c.arc(x, y, 8 + 14 * ph, 0, TAU); c.fill();
      }
    }
    /* 磷粒子 */
    if (st.phos) {
      for (let i = 0; i < NP; i++) {
        const sp = 1.0 + i * 0.15;
        const k = seg(st.pu, sp, sp + 1.6);
        if (k <= 0) continue;
        const T0 = pTarget(i);
        let p = qb({ x: 238, y: 168 }, { x: (238 + T0.x) / 2, y: 160 }, T0, ease(k));
        p = { x: p.x + 6 * Math.sin(t * 1.1 + i) * k, y: p.y + 5 * Math.cos(t * 0.9 + i * 2) * k };
        const ab = seg(st.pAbs, hash(i * 1.9) * 0.6, hash(i * 1.9) * 0.6 + 0.4);
        p.y = lerp(p.y, SY + 8, ease(ab));
        const a = Math.min(1, k * 5) * (1 - ab);
        if (a <= 0.02) continue;
        withA(c, a, () => {
          W5.glow(c, p.x, p.y, 16, PHOS, 0.45);
          W5.ball(c, p.x, p.y, 6.5 * (1 - 0.5 * ab), PHOS);
          c.strokeStyle = 'rgba(255,240,220,0.9)'; c.lineWidth = 1.2; c.beginPath(); c.arc(p.x, p.y, 6.5 * (1 - 0.5 * ab), 0, TAU); c.stroke();
        });
      }
    }
    /* 活魚 */
    const fishXY = (f, k, ft) => ({ x: f.cx + f.A * Math.sin(f.w * ft + f.ph), y: f.cy + 10 * Math.sin(1.3 * f.w * ft + f.ph), dir: Math.cos(f.w * ft + f.ph) >= 0 ? 1 : -1 });
    FISH.forEach((f, k) => {
      const d = ease(seg(st.dead, k * 0.15, k * 0.15 + 0.55));
      if (d > 0.001) return;
      const p = fishXY(f, k, st.ft);
      fish(c, p.x, p.y, p.dir, f.col, 0, t, k);
    });
    /* 藻類（上層綠色懸浮＋水面覆蓋） */
    if (st.algae > 0.01) {
      const tg = c.createLinearGradient(0, SY, 0, SY + 120);
      tg.addColorStop(0, 'rgba(90,170,60,' + (0.55 * st.algae).toFixed(3) + ')'); tg.addColorStop(1, 'rgba(90,170,60,0)');
      c.fillStyle = tg; c.fillRect(200, SY, 620, 120);
      for (let k = 0; k < 16; k++) {
        const th = hash(k * 4.4) * 0.7, gk = seg(st.algae, th, th + 0.3);
        if (gk <= 0.02) continue;
        const x = 250 + k * 34, len = 46 * gk;
        c.strokeStyle = 'rgba(110,190,70,0.75)'; c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(x, SY + 4);
        c.quadraticCurveTo(x + 6 * Math.sin(t * 1.6 + k), SY + len * 0.5, x + 9 * Math.sin(t * 1.2 + k * 2), SY + len); c.stroke();
      }
    }
    c.restore();
    /* 死魚（翻肚漂浮；畫在藻類之上才看得到） */
    FISH.forEach((f, k) => {
      const d = ease(seg(st.dead, k * 0.15, k * 0.15 + 0.55));
      if (d <= 0.001) return;
      const p = fishXY(f, k, st.ft);
      const fy = lerp(p.y, SY + 6 + 3 * Math.sin(t * 1.5 + k), d), fx = p.x + 6 * Math.sin(t * 0.6 + k) * d;
      fish(c, fx, fy, p.dir, f.col, d, t, k);
    });
    /* 水面藻類覆蓋 */
    if (st.algae > 0.01) {
      for (let k = 0; k < 46; k++) {
        const th = hash(k * 2.7 + 1) * 0.75, gk = ease(seg(st.algae, th, th + 0.25));
        if (gk <= 0.02) continue;
        const x = 232 + k * 12.4 + 4 * hash(k), r = (8 + 6 * hash(k * 6.1)) * gk;
        const y = SY + 2 + 2 * Math.sin(t * 1.5 + k * 0.7);
        const gc = c.createRadialGradient(x - r * 0.3, y - r * 0.4, 1, x, y, r);
        gc.addColorStop(0, '#b6e57a'); gc.addColorStop(0.5, '#5fae3a'); gc.addColorStop(1, '#2f6a22');
        c.fillStyle = gc; c.beginPath(); c.ellipse(x, y, r * 1.2, r * 0.6, 0, 0, TAU); c.fill();
      }
    }
    /* 湖面波紋線 */
    c.strokeStyle = 'rgba(236,250,255,' + (0.6 * (1 - 0.8 * st.algae)).toFixed(3) + ')'; c.lineWidth = 2;
    c.beginPath();
    for (let x = 226; x <= 794; x += 8) { const y = SY + 1.5 * Math.sin(x * 0.06 - t * 2.5); x === 226 ? c.moveTo(x, y) : c.lineTo(x, y); }
    c.stroke();
    /* 房子（洗衣機在窗內轉） */
    c.fillStyle = '#e8dcc4'; c.fillRect(50, 70, 120, 80);
    c.strokeStyle = '#5a4a3a'; c.lineWidth = 2; c.strokeRect(50, 70, 120, 80);
    c.fillStyle = '#b5523c'; c.beginPath(); c.moveTo(38, 72); c.lineTo(110, 22); c.lineTo(182, 72); c.closePath(); c.fill();
    c.strokeStyle = '#5a2010'; c.stroke();
    c.fillStyle = '#7a5a3a'; c.fillRect(64, 104, 26, 46);
    c.fillStyle = '#1f4a52'; W5.rr(c, 104, 86, 52, 44, 4); c.fill();
    c.strokeStyle = '#5a4a3a'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#dfe6ea'; W5.rr(c, 112, 92, 36, 36, 4); c.fill();
    c.fillStyle = '#4dd2ff'; c.beginPath(); c.arc(130, 111, 11, 0, TAU); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 2;
    for (let k = 0; k < 3; k++) { const an = t * 6 + k * TAU / 3; c.beginPath(); c.moveTo(130, 111); c.lineTo(130 + Math.cos(an) * 9, 111 + Math.sin(an) * 9); c.stroke(); }
    /* 排水管 */
    c.strokeStyle = '#3d4a52'; c.lineWidth = 12; c.lineCap = 'butt'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(160, 140); c.lineTo(160, 166); c.lineTo(234, 166); c.stroke();
    c.strokeStyle = '#9fb3c2'; c.lineWidth = 8;
    c.beginPath(); c.moveTo(160, 140); c.lineTo(160, 166); c.lineTo(234, 166); c.stroke();
    if (st.flow > 0.02) {
      const dx = (t * 60) % 22;
      c.fillStyle = 'rgba(236,250,255,' + (0.7 * st.flow).toFixed(3) + ')';
      for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(170 + dx + k * 22, 166, 2.2, 0, TAU); c.fill(); }
      if (st.phos) for (let k = 0; k < 2; k++) { const xx = 180 + ((t * 60 + k * 30) % 52); withA(c, st.flow * seg(st.pu, 0.9, 1.1) * (1 - seg(st.pu, 3.6, 3.9)), () => W5.ball(c, xx, 166, 3.2, PHOS)); }
    }
    /* 氧氣計量管 */
    const gx = 840, gy0 = 40, gy1 = 330;
    c.fillStyle = 'rgba(11,26,21,0.75)'; W5.rr(c, gx, gy0, 40, gy1 - gy0, 20); c.fill();
    c.strokeStyle = 'rgba(225,245,255,0.8)'; c.lineWidth = 2.4; c.stroke();
    const fh = (gy1 - gy0 - 12) * clamp01(st.o2);
    const oc = mixHex('#ff8040', '#4dd2ff', clamp01(st.o2 * 1.2));
    const og = c.createLinearGradient(gx, 0, gx + 40, 0);
    og.addColorStop(0, mixHex(oc, '#ffffff', 0.3)); og.addColorStop(1, mixHex(oc, '#0b1a15', 0.25));
    c.fillStyle = og; W5.rr(c, gx + 6, gy1 - 6 - fh, 28, Math.max(8, fh), 14); c.fill();
    for (let k = 0; k < 4; k++) {
      const ph = (t * 0.5 + k / 4) % 1, by = gy1 - 12 - ph * Math.max(10, fh - 12);
      bubble(c, gx + 20 + 5 * Math.sin(t * 3 + k), by, 3, Math.sin(ph * Math.PI) * clamp01(st.o2 * 2));
    }
    c.strokeStyle = 'rgba(225,245,255,0.45)'; c.lineWidth = 1.5;
    for (let k = 1; k < 5; k++) { const yy = gy0 + (gy1 - gy0) * k / 5; c.beginPath(); c.moveTo(gx + 30, yy); c.lineTo(gx + 40, yy); c.stroke(); }
    c.restore();
    c.strokeStyle = 'rgba(246,243,234,0.28)'; c.lineWidth = 2.2; W5.rr(c, 0, 0, SW, SH, 16); c.stroke();
  }
  function withScene(c, ox, oy, sc, a, fn) {
    withA(c, a, () => { c.save(); c.translate(ox, oy); c.scale(sc, sc); fn(); c.restore(); });
  }
  /* 魚慢慢停下：有效時間 */
  const fishTime = (s, u0) => (s.t - s.u) + (s.u < u0 ? s.u : u0 + 1.2 * (1 - Math.exp(-(s.u - u0) / 1.2)));
  const OX = 24, OY = 86;

  /* 依序出現的狀態膠囊（彼此不重疊時段） */
  function statusPill(c, s, items, x, y) {
    items.forEach(([t0, t1, str, col]) => {
      const a = bump(s.u, t0, t0 + 0.3, t1 - 0.3, t1);
      if (a <= 0.02) return;
      const pop = back(seg(s.u, t0, t0 + 0.35));
      c.save(); c.translate(x, y); c.scale(0.8 + 0.2 * pop, 0.8 + 0.2 * pop); c.translate(-x, -y);
      P(c, a, str, x, y, col, 22, 'center', false, 560);
      c.restore();
    });
  }

  function drawStep3(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 3, 0, 0.4), L('含磷的洗衣污水流進湖裡，會發生什麼事？', 'What happens when phosphate wastewater reaches a lake?'), COL.coral);
    const a = fin(s, 3, 0.2, 0.5);
    const st = {
      flow: seg(u, 0.9, 1.3), phos: true, pu: u, pAbs: seg(u, 4.0, 6.2),
      algae: ease(seg(u, 3.8, 6.4)), o2: 1 - 0.85 * ease(seg(u, 5.4, 8.0)), dead: seg(u, 7.0, 8.8), ft: fishTime(s, 7.0)
    };
    withScene(c, OX, OY, 1, a, () => lakeScene(c, st, t));
    /* 文字標籤 */
    T(c, a * seg(u, 0.9, 1.3), L('洗衣污水', 'Laundry water'), OX + 112, OY + 214, COL.white, 22, 'center', false, 210);
    const lg = a * seg(u, 1.6, 2.0);
    if (lg > 0.02) {
      const str = L('磷（P）', 'Phosphorus (P)');
      const w = W5.tw(c, str, 22, false);
      const x0 = OX + 112 - (w + 30) / 2;
      withA(c, lg, () => { c.fillStyle = 'rgba(11,26,21,0.85)'; W5.rr(c, x0 - 14, OY + 238, w + 58, 40, 20); c.fill(); c.strokeStyle = PHOS; c.lineWidth = 2; c.stroke(); W5.glow(c, x0 + 6, OY + 258, 14, PHOS, 0.5); W5.ball(c, x0 + 6, OY + 258, 7, PHOS); });
      T(c, lg, str, x0 + 24, OY + 258, PHOS, 22, 'left');
    }
    statusPill(c, s, [
      [1.2, 3.9, L('含磷污水流進湖裡，磷散布在湖水中', 'Phosphate spreads through the lake'), PHOS],
      [3.9, 5.9, L('磷讓藻類過度繁殖，蓋住水面', 'Phosphate makes algae overgrow'), '#9be36a'],
      [5.9, 7.6, L('水中氧氣減少', 'Oxygen in the water drops'), COL.coral],
      [7.6, 11.5, L('魚缺氧死亡', 'Fish die from lack of oxygen'), COL.dim]
    ], OX + 510, OY + 40);
    /* 氧氣計量標籤與下降箭頭 */
    T(c, a * seg(u, 0.6, 1.0), L('水中氧氣', 'Oxygen'), OX + 860, OY + 356, '#8fd8ff', 22, 'center', false, 116);
    const da = bump(u, 5.6, 6.0, 8.4, 8.8);
    if (da > 0.02) withA(c, da * (0.6 + 0.4 * Math.sin(t * 5)), () => W5.arrow(c, OX + 818, OY + 150 + 4 * Math.sin(t * 4), OX + 818, OY + 200 + 4 * Math.sin(t * 4), COL.coral, 4, 13));
    O4.stamp(c, L('水域優養化', 'Eutrophication'), OX + 510, OY + 300, COL.coral, seg(u, 8.8, 9.3), a, 28, 360);
    O4.caption(c, fin(s, 3, 9.6, 0.5), L('含磷污水 → 藻類過度繁殖 → 水中氧氣減少、魚死亡：水域優養化', 'Phosphate → algae overgrow → oxygen drops, fish die: eutrophication'), COL.coral);
  }

  /* ================================================================
     第 4 步：無磷清潔劑（同一座湖）＋前後並排比較
     ================================================================ */
  const SPL = 444 / SW;
  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 4, 0, 0.4), L('改用無磷清潔劑：同一座湖會怎樣？', 'Switch to phosphate-free: what happens to the same lake?'), COL.green);
    const a = fin(s, 4, 0.2, 0.5);
    const zk = ease(seg(u, 4.6, 5.8));
    /* 左：含磷（第 3 步結果）淡入 */
    const aL = seg(u, 5.6, 6.2);
    const stBad = { flow: 1, phos: true, pu: 99, pAbs: 1, algae: 1, o2: 0.15, dead: 1, ft: (s.t - s.u) + 7.0 + 1.2 };
    withScene(c, OX, 150, SPL, aL, () => lakeScene(c, stBad, t));
    /* 右：無磷（全畫面 → 縮到右半） */
    const stGood = { flow: seg(u, 0.9, 1.3), phos: false, pu: u, pAbs: 0, algae: 0, o2: 1, dead: 0, ft: t };
    const sc = lerp(1, SPL, zk), ox = lerp(OX, 492, zk), oy = lerp(OY, 150, zk);
    withScene(c, ox, oy, sc, a, () => {
      lakeScene(c, stGood, t);
      /* 清澈閃光 */
      const sh = bump(u, 2.8, 3.2, 3.8, 4.4);
      if (sh > 0.02) withA(c, sh, () => {
        const xx = 260 + ((u - 2.8) / 1.6) * 520;
        c.save(); lakePath(c); c.clip();
        const g = c.createLinearGradient(xx - 60, 0, xx + 60, 0);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(220,250,255,0.28)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g; c.fillRect(xx - 60, SY, 120, 220);
        c.restore();
      });
    });
    /* 全畫面時的標籤 */
    const fa = a * (1 - seg(u, 4.3, 4.7));
    T(c, fa * seg(u, 0.9, 1.3), L('無磷清潔劑', 'Phosphate-free'), OX + 112, OY + 214, COL.green, 22, 'center', false, 210);
    T(c, fa * seg(u, 0.6, 1.0), L('水中氧氣', 'Oxygen'), OX + 860, OY + 356, '#8fd8ff', 22, 'center', false, 116);
    statusPill(c, { u }, [
      [1.2, 2.8, L('污水裡沒有磷', 'No phosphate in the wastewater'), COL.green],
      [2.8, 4.6, L('藻類沒有暴增，湖水清澈、魚兒照常游', 'No algae boom: clear water, fish swim'), '#8fd8ff']
    ], OX + 510, OY + 40);
    /* 並排比較 */
    const hA = seg(u, 6.0, 6.4);
    P(c, hA, L('含磷清潔劑', 'With phosphate'), OX + 222, 122, COL.coral, 22, 'center', false, 300);
    P(c, hA, L('無磷清潔劑', 'Phosphate-free'), 492 + 222, 122, COL.green, 22, 'center', false, 300);
    O4.okBadge(c, OX + 222 + 118, 122, 18, false, seg(u, 6.5, 6.9));
    O4.okBadge(c, 492 + 222 + 118, 122, 18, true, seg(u, 6.8, 7.2));
    if (seg(u, 6.8, 7.2) > 0.02) withA(c, seg(u, 6.8, 7.2), () => W5.glow(c, 714, 245, 220, COL.green, 0.06 + 0.04 * Math.sin(t * 3)));
    const yb = 150 + SH * SPL + 26;
    T(c, seg(u, 7.0, 7.4), L('藻類過度繁殖・缺氧・魚死亡', 'Algae boom · low O₂ · dead fish'), OX + 222, yb, COL.coral, 22, 'center', false, 430);
    T(c, seg(u, 7.3, 7.7), L('湖水清澈・氧氣充足・魚兒游動', 'Clear water · enough O₂ · fish swim'), 492 + 222, yb, COL.green, 22, 'center', false, 430);
    O4.stamp(c, L('無磷的環保清潔劑可以防止水域優養化', 'Phosphate-free cleaners prevent eutrophication'), 480, yb + 52, COL.green, seg(u, 8.0, 8.5), 1, 24, 760);
    O4.caption(c, fin(s, 4, 9.6, 0.5), L('含磷 → 藻類過度繁殖、優養化；改用無磷 → 湖水保持清澈', 'Phosphate → algae boom, eutrophication; phosphate-free → the lake stays clear'), COL.green);
  }

  W5.register('cleaner', {
    canvas: 'cvs-cleaner',
    steps: [11, 11.5, 11.5, 11.5],
    draw(c, s) {
      O4.backdrop(c);
      if (s.n === 1) drawStep1(c, s);
      else if (s.n === 2) drawStep2(c, s);
      else if (s.n === 3) drawStep3(c, s);
      else drawStep4(c, s);
    }
  });
})();
