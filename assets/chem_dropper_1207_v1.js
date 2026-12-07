/* ==================================================================
   chem_dropper_1207_v1.js ｜ 滴管／吸量管與液滴（共用畫法，window.ChemDropper）
   依 AGENTS.md 3.2「化學實驗操作畫法」第 4 點：滴管垂直懸在容器口正上方、不碰管壁，液滴垂直落下。
     ChemDropper.draw(c, o)   畫一支直立的滴管，尖口在 (o.x, o.y)
       o.len   玻璃管長（預設 60）；o.hw 管半寬（預設 5.5）；o.scale 整支放大倍率
       o.fill  管內液量 0～1（從尖口往上裝）；o.col 液體顏色
       o.squeeze 橡皮頭被捏的程度 0～1（捏住＝擠出／放開＝吸入）
       o.marks 刻度格數（吸量管用，0＝不畫）；o.alpha 透明度
       回傳 { tipY, topY }：尖口 y、橡皮頭頂 y
     ChemDropper.drip(c, o)   一滴的完整過程 o.q 0～1：尖口長出液滴 → 垂直落下 → 液面漣漪
       o.x, o.tipY, o.surfY, o.col, o.r（液滴半徑，預設 4.2）；回傳 true＝已經落到液面
     ChemDropper.squeezeAt(q) 配合 drip 的捏橡皮頭節奏（長液滴時捏緊、落下後放鬆）
     ChemDropper.drop / pendant / ripple  單獨畫落下中的液滴、掛在尖口的液滴、液面漣漪
   ================================================================== */
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = p => p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const SPLASH = 0.72;

  function draw(c, o) {
    const s = o.scale || 1, x = o.x, y = o.y, len = (o.len || 60) * s, hw = (o.hw || 5.5) * s, tipL = 22 * s, tw = 1.8 * s;
    const sq = clamp(o.squeeze || 0, 0, 1), fill = clamp(o.fill || 0, 0, 1);
    const yB = y - tipL, yT = yB - len, cap = tipL + len * 0.9;
    c.save(); if (o.alpha != null) c.globalAlpha *= clamp(o.alpha, 0, 1);
    const body = () => { c.beginPath(); c.moveTo(x - tw, y); c.lineTo(x - hw, yB); c.lineTo(x - hw, yT); c.lineTo(x + hw, yT); c.lineTo(x + hw, yB); c.lineTo(x + tw, y); c.closePath(); };
    /* 玻璃管（淡淡的透明） */
    body(); c.fillStyle = 'rgba(200,235,250,0.16)'; c.fill();
    /* 管內液體：從尖口往上裝，液面水平 */
    if (fill > 0.01) {
      const top = y - cap * fill;
      c.save(); body(); c.clip();
      c.fillStyle = o.col || 'rgba(160,215,255,0.6)'; c.fillRect(x - hw - 2, top, 2 * hw + 4, y - top + 2);
      c.fillStyle = 'rgba(240,250,255,0.7)'; c.fillRect(x - hw, top, 2 * hw, 1.3 * s);
      c.restore();
    }
    /* 刻度（吸量管） */
    if (o.marks) {
      c.strokeStyle = 'rgba(235,248,255,0.75)'; c.lineWidth = 1;
      for (let i = 1; i <= o.marks; i++) { const yy = y - tipL - (cap - tipL) * i / o.marks, l = i % 5 === 0 || i === o.marks ? hw * 1.3 : hw * 0.7; c.beginPath(); c.moveTo(x + hw, yy); c.lineTo(x + hw - l, yy); c.stroke(); }
    }
    /* 玻璃管外框與反光 */
    c.strokeStyle = 'rgba(230,245,255,0.9)'; c.lineWidth = 1.6 * s; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x - tw, y); c.lineTo(x - hw, yB); c.lineTo(x - hw, yT); c.moveTo(x + tw, y); c.lineTo(x + hw, yB); c.lineTo(x + hw, yT); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.2 * s; c.beginPath(); c.moveTo(x - hw + 2.3 * s, yB - 3 * s); c.lineTo(x - hw + 2.3 * s, yT + 4 * s); c.stroke();
    /* 橡皮頭：套在管頂，捏住時變窄、變矮，兩側出現凹痕 */
    const bw = (hw + 5 * s) * (1 - 0.3 * sq), bh = 28 * s * (1 - 0.14 * sq), cy = yT - 6 * s - bh / 2;
    c.fillStyle = '#8f2620'; c.fillRect(x - hw - 1.5 * s, yT - 8 * s, 2 * hw + 3 * s, 10 * s);
    const g = c.createLinearGradient(x - bw, 0, x + bw, 0);
    g.addColorStop(0, '#7e211b'); g.addColorStop(0.38, '#d0473b'); g.addColorStop(1, '#8a241d');
    c.fillStyle = g; c.beginPath(); c.ellipse(x, cy, bw, bh / 2, 0, 0, Math.PI * 2); c.fill();
    if (sq > 0.08) {
      c.strokeStyle = `rgba(70,15,12,${0.6 * sq})`; c.lineWidth = 1.5 * s;
      c.beginPath(); c.arc(x - bw - 2 * s, cy, bh * 0.28, -0.9, 0.9); c.stroke();
      c.beginPath(); c.arc(x + bw + 2 * s, cy, bh * 0.28, Math.PI - 0.9, Math.PI + 0.9); c.stroke();
    }
    c.fillStyle = 'rgba(255,225,215,0.35)'; c.beginPath(); c.ellipse(x - bw * 0.38, cy - bh * 0.14, bw * 0.22, bh * 0.24, 0, 0, Math.PI * 2); c.fill();
    c.restore();
    return { tipY: y, topY: cy - bh / 2 };
  }

  /* 落下中的液滴：下圓上尖 */
  function drop(c, x, y, r, col) {
    c.save(); c.fillStyle = col;
    c.beginPath(); c.moveTo(x, y - r * 1.9);
    c.bezierCurveTo(x + r * 0.35, y - r * 1.25, x + r, y - r * 0.5, x + r, y);
    c.arc(x, y, r, 0, Math.PI, false);
    c.bezierCurveTo(x - r, y - r * 0.5, x - r * 0.35, y - r * 1.25, x, y - r * 1.9);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.65)'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.15, r * 0.28, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  /* 掛在尖口、慢慢長大的液滴 k 0～1 */
  function pendant(c, x, tipY, k, r, col) {
    const rr = r * clamp(k, 0, 1); if (rr < 0.5) return;
    c.save(); c.fillStyle = col;
    c.beginPath(); c.moveTo(x - 1.6, tipY); c.lineTo(x + 1.6, tipY); c.lineTo(x + rr * 0.7, tipY + rr * 0.9); c.lineTo(x - rr * 0.7, tipY + rr * 0.9); c.closePath(); c.fill();
    c.beginPath(); c.arc(x, tipY + rr * 1.05, rr, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.arc(x - rr * 0.35, tipY + rr * 0.85, rr * 0.28, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  /* 液面漣漪 k 0～1 */
  function ripple(c, x, y, k, col) {
    c.save(); c.strokeStyle = col || 'rgba(230,245,255,0.85)'; c.lineWidth = 1.5;
    for (let i = 0; i < 2; i++) {
      const kk = k - i * 0.3; if (kk <= 0 || kk >= 1) continue;
      c.globalAlpha = 0.85 * (1 - kk); c.beginPath(); c.ellipse(x, y, 4 + kk * 20, 1.5 + kk * 5, 0, 0, Math.PI * 2); c.stroke();
    }
    c.restore();
  }
  /* 一滴的完整過程 */
  function drip(c, o) {
    const q = clamp(o.q, 0, 1), r = o.r || 4.2, col = o.col || 'rgba(160,215,255,0.9)';
    if (q < 0.4) pendant(c, o.x, o.tipY, ease(q / 0.4), r, col);
    else if (q < SPLASH) { const k = (q - 0.4) / (SPLASH - 0.4); drop(c, o.x, lerp(o.tipY + r * 2, o.surfY - r, k * k), r, col); }
    else ripple(c, o.x, o.surfY, (q - SPLASH) / (1 - SPLASH), o.ringCol);
    return q >= SPLASH;
  }
  const squeezeAt = q => q < 0.4 ? ease(clamp(q / 0.4, 0, 1)) : q < SPLASH ? 1 : 1 - ease(clamp((q - SPLASH) / (1 - SPLASH), 0, 1));
  root.ChemDropper = { draw, drip, drop, pendant, ripple, squeezeAt, SPLASH };
})(window);
