/* density_1_anim_t1_1110_v1.js — density_1「實驗室安全」分頁動畫：打翻的酒精燈（畫布邏輯 1000×600）
 *
 * 契約：window.DenAnim.t1 = { start(canvas, lang), stop(), setLang(lang), goStep(i, stopAfter), setStopAfter(b),
 *                             pause(b), info(), onStep, onEnd, _frameAt(t), _texts(), _state() }
 * 畫面是「時間 t 的純函式」；每步播完停在最後一幀（stopAfter＝true），false 則連播到底。進度條用 window.AnimBar。
 * 步驟（各 10 s，共 50 s）：
 *   1 打翻起火  酒精燈倒下 → 酒精流到桌面 → 起火
 *   2 潑水錯誤  燒杯倒水 → 水層上浮著酒精、火跟著液面往外擴
 *   3 濕布蓋住  濕抹布落下蓋住 → 空氣進不去 → 火熄、冒煙
 *   4 試管加熱  試管夾夾住、傾斜約 45°、管口指向無人處
 *   5 小結      燃燒三條件；濕抹布隔絕空氣，少一個火就熄
 * 不畫手；畫布文字 ≥ 22px；文字全部 [zh, en] 配對。
 */
(function () {
  'use strict';
  window.DenAnim = window.DenAnim || {};

  // ───────── 共用小工具（每支檔各帶一份，檔案可獨立載入） ─────────
  const W = 1000, H = 600;
  const FONT = '"Noto Sans TC", "PingFang TC", sans-serif';
  const C = {
    bg: '#1c3d34', deep: '#11261f', white: '#f2ecd9', yel: '#fde047', cyan: '#55e9ff',
    green: '#4ade80', orange: '#fb923c', pink: '#f472b6', dim: 'rgba(242,236,217,0.45)'
  };
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = (x) => x * x * (3 - 2 * x);
  const lin = (t, a, b) => clamp((t - a) / (b - a), 0, 1);   // 線性 0→1
  const seg = (t, a, b) => ease(lin(t, a, b));               // 緩動 0→1

  let ctx = null, LANG = 'zh', TEXTS = [];
  const tr = (p) => (typeof p === 'string' ? p : (LANG === 'en' ? p[1] : p[0]));
  const fnt = (size, weight) => `${weight || 700} ${size}px ${FONT}`;

  // 畫一行字並記錄包圍盒（自測用）。o：{ align, a(透明度), w(字重) }。座標一律是畫布邏輯座標，不在旋轉座標系內呼叫。
  function txt(p, x, y, size, color, o) {
    o = o || {};
    const a = o.a === undefined ? 1 : o.a;
    if (a <= 0.02) return 0;
    const s = tr(p), align = o.align || 'center';
    ctx.save();
    ctx.globalAlpha = a; ctx.font = fnt(size, o.w); ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.fillStyle = color; ctx.fillText(s, x, y);
    const w = ctx.measureText(s).width;
    ctx.restore();
    const left = align === 'center' ? x - w / 2 : (align === 'right' ? x - w : x);
    TEXTS.push({ s, size, x: left, y: y - size * 0.55, w, h: size * 1.1, a });
    return w;
  }
  function wrap(s, size, maxW, weight) {
    ctx.save(); ctx.font = fnt(size, weight);
    const out = [];
    s.split('\n').forEach((part) => {
      const toks = LANG === 'en' ? part.split(/(?<= )/) : (part.match(/[\x21-\x7e]+ ?|[^\x21-\x7e]/g) || []);
      let line = '';
      toks.forEach((tk) => {
        const noHead = /^[，。；：！？、）」]/.test(tk);
        if (line && !noHead && ctx.measureText((line + tk).trimEnd()).width > maxW) { out.push(line.trimEnd()); line = tk; }
        else line += tk;
      });
      if (line.trim()) out.push(line.trimEnd());
    });
    ctx.restore();
    return out;
  }
  // 多行字：o.align 預設置中；y 為第一行中心；回傳行數
  function para(p, x, y, size, color, maxW, o) {
    const lines = wrap(tr(p), size, maxW, o && o.w);
    lines.forEach((ln, i) => txt(ln, x, y + i * size * 1.4, size, color, o));
    return lines.length;
  }
  function title(p) { txt(p, W / 2, 64, 30, C.yel, { w: 900 }); }
  function caption(p) {
    ctx.save(); ctx.fillStyle = C.deep; ctx.globalAlpha = 0.85; rrect(20, 478, W - 40, 114, 14); ctx.fill(); ctx.restore();
    let lines = wrap(tr(p), 24, 910);
    if (lines.length > 1) {                          // 多行時把各行長度拉平，避免最後一行只剩幾個字
      for (let mw = 880; mw >= 460; mw -= 30) { const l2 = wrap(tr(p), 24, mw); if (l2.length !== lines.length) break; lines = l2; }
    }
    const y0 = 535 - (lines.length - 1) * 17;
    lines.forEach((ln, i) => txt(ln, W / 2, y0 + i * 34, 24, C.white));
  }
  function rrect(x, y, w, h, r) {
    ctx.beginPath();
    r = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function line(x1, y1, x2, y2, color, lw, dash) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw || 3; ctx.lineCap = 'round';
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
  }
  function arrow(x1, y1, x2, y2, color, lw, dash) {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 6 + (lw || 3) * 2.2;
    line(x1, y1, x2 - Math.cos(a) * h * 0.6, y2 - Math.sin(a) * h * 0.6, color, lw, dash);
    ctx.save(); ctx.fillStyle = color; ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - Math.cos(a - 0.45) * h, y2 - Math.sin(a - 0.45) * h);
    ctx.lineTo(x2 - Math.cos(a + 0.45) * h, y2 - Math.sin(a + 0.45) * h);
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  // 打叉／打勾（k：0→1 逐筆畫出）
  function cross(x, y, r, k, color, lw) {
    if (k <= 0) return;
    const k1 = clamp(k * 2, 0, 1), k2 = clamp(k * 2 - 1, 0, 1);
    line(x - r, y - r, x - r + 2 * r * k1, y - r + 2 * r * k1, color || C.pink, lw || 7);
    if (k2 > 0) line(x + r, y - r, x + r - 2 * r * k2, y - r + 2 * r * k2, color || C.pink, lw || 7);
  }
  function check(x, y, r, k, color, lw) {
    if (k <= 0) return;
    const k1 = clamp(k * 2.5, 0, 1), k2 = clamp((k * 2.5 - 1) / 1.5, 0, 1);
    line(x - r, y, x - r + r * 0.7 * k1, y + r * 0.7 * k1, color || C.green, lw || 7);
    if (k2 > 0) line(x - r * 0.3, y + r * 0.7, x - r * 0.3 + r * 1.3 * k2, y + r * 0.7 - r * 1.5 * k2, color || C.green, lw || 7);
  }

  // ───────── t1 打翻的酒精燈 ─────────
  const KEY = 't1';
  const TY = 436;                                   // 桌面 y
  const ALC = 'rgba(160,236,255,0.75)', WATER = '#38bdf8', CLOTH = '#8fb4c4', WOOD = '#b0793f';

  function table() {
    ctx.fillStyle = '#16302a'; ctx.fillRect(0, TY, W, 42);
    line(0, TY, W, TY, 'rgba(242,236,217,0.55)', 3);
  }
  function flame(x, y, h, t, seed) {
    if (h < 3) return;
    const hh = h * (1 + 0.12 * Math.sin(t * 13 + seed) + 0.08 * Math.sin(t * 23 + seed * 2));
    const sw = Math.sin(t * 7 + seed) * h * 0.08;
    const shape = (w, hh2, col) => {
      ctx.beginPath(); ctx.moveTo(x - w, y);
      ctx.bezierCurveTo(x - w, y - hh2 * 0.5, x + sw - w * 0.2, y - hh2 * 0.7, x + sw, y - hh2);
      ctx.bezierCurveTo(x + sw + w * 0.2, y - hh2 * 0.7, x + w, y - hh2 * 0.5, x + w, y);
      ctx.quadraticCurveTo(x, y + w * 0.6, x - w, y); ctx.fillStyle = col; ctx.fill();
    };
    ctx.save(); ctx.globalAlpha = 0.92;
    shape(h * 0.28, hh, C.orange); shape(h * 0.15, hh * 0.6, C.yel);
    ctx.restore();
  }
  function fireRow(x1, x2, y, h, t) {
    if (h < 3 || x2 - x1 < 10) return;
    const n = Math.max(1, Math.round((x2 - x1) / 36));
    for (let i = 0; i <= n; i++) flame(x1 + (x2 - x1) * i / n, y, h * (0.72 + 0.28 * Math.sin(i * 2.1 + 1)), t, i * 1.7);
  }
  // ───────── 酒精燈（2026-12-07 重做：看得到的燈芯、液面永遠水平、倒下時酒精只流到液面和燈頸口齊平） ─────────
  // 局部座標（與 assets/chem_glass25d_1207_v1.js 的 ChemGlass.lamp 同一個外形）：燈底中心 (0,0)，燈身高 66、燈頸 -66～-80、燈芯頭 -97。
  const LS = 1.45;                                   // 放大倍率
  const LAMP_X = 350;                                // 倒下時的支點（燈底右緣）x
  function bz(p0, p1, p2, p3, n, out) {
    for (let i = 1; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push({ x: v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0],
                 y: v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1] });
    }
  }
  const BODY = (() => {                              // 燈身外形多邊形（局部座標）
    const o = [{ x: -18, y: -66 }];
    bz([-18, -66], [-56, -58], [-60, -10], [-46, 0], 18, o);
    o.push({ x: 46, y: 0 });
    bz([46, 0], [60, -10], [56, -58], [18, -66], 18, o);
    return o;
  })();
  function bodyPath() {
    ctx.beginPath(); ctx.moveTo(-18, -66); ctx.bezierCurveTo(-56, -58, -60, -10, -46, 0); ctx.lineTo(46, 0);
    ctx.bezierCurveTo(60, -10, 56, -58, 18, -66); ctx.closePath();
  }
  function areaBelow(pts, Y) {                       // 多邊形在水平線 Y 以下的面積（畫布 y 向下）
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], ia = a.y >= Y, ib = b.y >= Y;
      if (ia) out.push(a);
      if (ia !== ib) { const k = (Y - a.y) / (b.y - a.y); out.push({ x: a.x + (b.x - a.x) * k, y: Y }); }
    }
    let s = 0; for (let i = 0; i < out.length; i++) { const a = out[i], b = out[(i + 1) % out.length]; s += a.x * b.y - b.x * a.y; }
    return Math.abs(s) / 2;
  }
  // 燈倒下 ang（順時針，0＝直立、π/2＝側躺）時的擺放：燈身繞右下緣翻倒，最低點永遠貼著桌面
  function lampPose(ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const R = (p) => ({ x: LS * (p.x * c - p.y * s), y: LS * (p.x * s + p.y * c) });
    let maxY = -1e9; BODY.forEach((p) => { maxY = Math.max(maxY, R(p).y); });
    const dx = LAMP_X - R({ x: 46, y: 0 }).x, dy = TY - maxY;
    const T = (p) => { const r = R(p); return { x: r.x + dx, y: r.y + dy }; };
    return { ang, c, s, dx, dy, T, poly: BODY.map(T) };
  }
  // 酒精從燈頸流出的門檻：燈頸內側下緣（倒下後朝下的那一側）兩端中較高的一點。液面高過它才會流出來。
  function outletY(P) { return Math.min(P.T({ x: 12, y: -66 }).y, P.T({ x: 12, y: -80 }).y); }
  function surfaceFor(P, vol) {                      // 面積守恆：二分法找水平液面
    let lo = -2000, hi = 2000;
    for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (areaBelow(P.poly, m) > vol) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  const P_UP = lampPose(0), P_DOWN = lampPose(Math.PI / 2);
  const V_FULL = areaBelow(P_UP.poly, -1e4);
  const V0 = V_FULL * 0.5;                           // 燈內酒精約半滿（1/3～2/3 之間）
  const V_END = Math.min(V0, areaBelow(P_DOWN.poly, outletY(P_DOWN)));   // 側躺後最多只剩到「液面與燈頸口齊平」
  const SPILL = V0 - V_END;                          // 最多流出的量（畫布 px²）
  const PUD_H = 5;                                   // 桌上薄薄一層的厚度
  const OUT_X = P_DOWN.T({ x: 14, y: -80 }).x;       // 側躺時燈頸口的位置（酒精從這裡滴到桌上）
  const PUD_L = OUT_X - 30, PUD_R = OUT_X - 30 + SPILL / PUD_H;   // 流完後的酒精範圍（長度＝流出面積÷厚度）

  // 畫酒精燈：ang 倒下角度、vol 燈內酒精（px²）、lit 火焰 0～1、t 秒。回傳 { tip 燈芯頭、lip 燈頸口下緣 }
  function lamp(ang, vol, lit, t) {
    const P = lampPose(ang), k = clamp(ang / (Math.PI / 2), 0, 1);
    const base = ctx.getTransform();
    const local = () => { ctx.setTransform(base); ctx.translate(P.dx, P.dy); ctx.rotate(ang); ctx.scale(LS, LS); };
    ctx.save(); local(); ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(170,215,235,0.10)'; bodyPath(); ctx.fill();
    // 燈身裡的燈芯：從燈芯座垂進酒精；燈倒下時棉繩因重力貼向朝下的那面燈壁
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#e6dcc0'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, -66);
    ctx.bezierCurveTo(lerp(0, 14, k), lerp(-46, -60, k), lerp(-2, 30, k), lerp(-26, -50, k), lerp(2, 40, k), lerp(-14, -36, k));
    ctx.quadraticCurveTo(lerp(6, 46, k), lerp(-6, -24, k), lerp(16, 44, k), lerp(-7, -12, k)); ctx.stroke(); ctx.restore();
    // 酒精：水平液面（畫布座標），只畫在燈身裡
    const ys = surfaceFor(P, vol);
    ctx.save(); bodyPath(); ctx.clip(); ctx.setTransform(base);
    ctx.fillStyle = 'rgba(140,200,240,0.45)'; ctx.fillRect(0, ys, W, H);
    ctx.strokeStyle = 'rgba(225,245,255,0.85)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, ys); ctx.lineTo(W, ys); ctx.stroke();
    ctx.restore();
    // 玻璃燈身
    ctx.strokeStyle = 'rgba(214,240,250,0.95)'; ctx.lineWidth = 3; bodyPath(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(-30, -38, 5, 16, 0.35, 0, TAU); ctx.fill();
    // 燈頸＋燈芯座（金屬）
    const ng = ctx.createLinearGradient(-14, 0, 14, 0); ng.addColorStop(0, '#8d9aa3'); ng.addColorStop(0.4, '#e4ecef'); ng.addColorStop(1, '#6f7c85');
    ctx.fillStyle = ng; ctx.fillRect(-14, -80, 28, 15);
    // 燈芯露出的頭：棉繩、點過的頭部焦黑
    const wg = ctx.createLinearGradient(-4.5, 0, 4.5, 0); wg.addColorStop(0, '#d9cca8'); wg.addColorStop(0.45, '#f6efd9'); wg.addColorStop(1, '#c8b98f');
    ctx.fillStyle = wg; ctx.beginPath(); ctx.moveTo(-4.5, -80); ctx.lineTo(-4.5, -94); ctx.quadraticCurveTo(0, -99, 4.5, -94); ctx.lineTo(4.5, -80); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(150,130,90,0.55)'; ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-4.5, -83 - i * 4); ctx.lineTo(4.5, -85 - i * 4); ctx.stroke(); }
    const bg = ctx.createLinearGradient(0, -98, 0, -89); bg.addColorStop(0, '#2b211a'); bg.addColorStop(1, 'rgba(70,55,40,0)');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(-4.5, -89); ctx.lineTo(-4.5, -94); ctx.quadraticCurveTo(0, -99, 4.5, -94); ctx.lineTo(4.5, -89); ctx.closePath(); ctx.fill();
    ctx.restore();
    const tip = P.T({ x: 0, y: -95 }), lip = P.T({ x: 14, y: -80 });
    // 火焰永遠往上（熱空氣上升），圓弧底包住燈芯頭
    if (lit > 0.02) lampFlame(tip.x, tip.y + 4, 58 * lit, t);
    return { tip, lip, ys, out: outletY(P) };
  }
  function lampFlame(x, y, h, t) {
    if (h < 2) return;
    const fl = 1 + 0.06 * Math.sin(t * 17) + 0.04 * Math.sin(t * 29 + 1), HH = h * fl, WW = h * 0.3, sway = Math.sin(t * 7) * h * 0.04;
    ctx.save();
    const tongue = (hh, ww, by, cols) => {
      const gg = ctx.createLinearGradient(0, by + ww * 0.45, 0, by - hh);
      cols.forEach((cc, i) => gg.addColorStop(i / (cols.length - 1), cc));
      ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(x - ww * 0.7, by);
      ctx.bezierCurveTo(x - ww * 1.12, by - hh * 0.32, x - ww * 0.32 + sway, by - hh * 0.74, x + sway, by - hh);
      ctx.bezierCurveTo(x + ww * 0.32 + sway, by - hh * 0.74, x + ww * 1.12, by - hh * 0.32, x + ww * 0.7, by);
      ctx.bezierCurveTo(x + ww * 0.55, by + ww * 0.5, x - ww * 0.55, by + ww * 0.5, x - ww * 0.7, by);
      ctx.closePath(); ctx.fill();
    };
    tongue(HH, WW, y, ['rgba(120,160,255,0.5)', 'rgba(255,150,60,0.85)', 'rgba(255,170,70,0.65)', 'rgba(255,200,90,0)']);
    tongue(HH * 0.7, WW * 0.66, y - WW * 0.05, ['rgba(140,180,255,0.4)', 'rgba(255,215,120,0.95)', 'rgba(255,240,180,0.15)']);
    tongue(HH * 0.32, WW * 0.4, y - WW * 0.08, ['rgba(80,130,255,0.6)', 'rgba(110,160,255,0.55)', 'rgba(160,200,255,0.12)']);
    ctx.restore();
  }
  function layer(x1, x2, yTop, h, col, a) {
    if (h <= 0.5 || x2 <= x1) return;
    ctx.save(); ctx.globalAlpha = a === undefined ? 1 : a; ctx.fillStyle = col;
    rrect(x1, yTop, x2 - x1, h, Math.min(6, h / 2)); ctx.fill(); ctx.restore();
  }
  function mark(ok, x, y, k) { if (ok) check(x, y, 12, k, C.green, 6); else cross(x, y, 11, k, C.pink, 6); }

  function beaker(x, y, tilt, level, a) {         // 原點＝左上杯口（倒水點），逆時針傾斜 tilt
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(-tilt);
    const body = () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(4, 104); ctx.quadraticCurveTo(4, 112, 14, 112); ctx.lineTo(80, 112); ctx.quadraticCurveTo(90, 112, 90, 104); ctx.lineTo(92, 0); };
    ctx.save(); body(); ctx.closePath(); ctx.clip();
    ctx.translate(46, 56); ctx.rotate(tilt);
    ctx.fillStyle = WATER; ctx.globalAlpha = a * 0.7; ctx.fillRect(-200, lerp(70, -30, level), 400, 400);
    ctx.restore();
    body(); ctx.strokeStyle = C.white; ctx.lineWidth = 3.5; ctx.lineJoin = 'round'; ctx.stroke();
    for (let i = 1; i <= 3; i++) line(60, 112 - i * 24, 78, 112 - i * 24, 'rgba(242,236,217,0.6)', 2);
    ctx.restore();
  }
  function smoke(x, y, age, a) {
    if (age <= 0 || a <= 0) return;
    const rise = (age % 3) * 34, fa = a * (1 - (age % 3) / 3) * 0.5;
    ctx.save(); ctx.strokeStyle = C.white; ctx.globalAlpha = fa; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let k = 0; k <= 10; k++) { const yy = y - rise - k * 5, xx = x + Math.sin(k * 0.8 + age * 2) * 7; if (k) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); }
    ctx.stroke(); ctx.restore();
  }
  function clothShape(cx, cy, w, t) {              // 空中的濕抹布（底邊微微飄動）
    ctx.beginPath(); ctx.moveTo(cx - w / 2, cy - 13);
    ctx.lineTo(cx + w / 2, cy - 13); ctx.lineTo(cx + w / 2, cy + 11);
    for (let k = 10; k >= 0; k--) ctx.lineTo(cx - w / 2 + w * k / 10, cy + 11 + Math.sin(k * 1.3 + t * 5) * 4);
    ctx.closePath(); ctx.fillStyle = CLOTH; ctx.fill(); ctx.strokeStyle = C.white; ctx.lineWidth = 2.5; ctx.stroke();
  }

  const STEPS = [
    { b: ['打翻起火', 'Spill'], dur: 10,
      title: ['酒精燈打翻了！', 'The alcohol lamp tips over!'],
      cap: (tl) => tl < 6.4
        ? ['酒精燈被碰倒，酒精從燈頸口流到桌面上，一碰到燈芯的火焰就燒了起來。', 'The lamp is knocked over. Alcohol runs out of the neck onto the bench and is lit by the wick flame.']
        : ['燈裡的液面降到和燈頸口一樣高，酒精就不再流出來；桌上只有薄薄一灘，卻已經整片著火。', 'Once the level inside drops to the edge of the neck, no more alcohol runs out. Only a thin puddle is on the bench, yet all of it is burning.'],
      draw(tl) {
        table();
        const fall = seg(tl, 1.6, 2.5);
        const ang = fall * Math.PI / 2 + (tl < 1.6 ? Math.sin(tl * 9) * 0.05 * lin(tl, 0.5, 1.6) : 0);
        const u = lin(tl, 2.5, 6.2), flow = 1 - (1 - u) * (1 - u);      // 液面愈接近燈頸口流得愈慢
        const vol = V0 - SPILL * flow, spilled = SPILL * flow;
        const pudR = PUD_L + spilled / PUD_H;
        const fire = seg(tl, 3.4, 5.0);
        if (spilled > 1) layer(PUD_L, Math.max(PUD_L + 8, pudR), TY - PUD_H, PUD_H + 1, ALC);
        fireRow(PUD_L + 8, pudR - 6, TY - PUD_H, 64 * fire, tl);
        const wk = lamp(ang, vol, 1, tl);
        const rate = u > 0 && u < 1 ? 2 * (1 - u) : 0;                   // 流速（由快變慢，流完就停）
        if (rate > 0.05) {                                               // 酒精從燈頸口下緣沿燈頸滴到桌上
          ctx.save(); ctx.strokeStyle = ALC; ctx.lineCap = 'round'; ctx.lineWidth = 2 + 4 * rate;
          ctx.beginPath(); ctx.moveTo(wk.lip.x, wk.lip.y); ctx.quadraticCurveTo(wk.lip.x + 3, (wk.lip.y + TY) / 2, wk.lip.x + 1, TY - 3); ctx.stroke(); ctx.restore();
        }
        txt(['酒精燈', 'Alcohol lamp'], 270, 250, 24, C.white, { a: 1 - seg(tl, 1.1, 1.6) });
        const a1 = seg(tl, 2.8, 3.4) * (1 - seg(tl, 4.4, 4.9));
        txt(['酒精流出來', 'Alcohol runs out'], 610, 250, 26, C.cyan, { a: a1 });
        if (a1 > 0.02) { ctx.save(); ctx.globalAlpha = a1; arrow(600, 272, OUT_X + 30, TY - 40, C.cyan, 4); ctx.restore(); }
        txt(['起火燃燒！', 'It catches fire!'], 640, 250, 30, C.orange, { a: seg(tl, 5.0, 5.6) * (1 - seg(tl, 6.4, 6.9)), w: 900 });
        const a3 = seg(tl, 6.6, 7.3);                                     // 液面與燈頸口齊平
        if (a3 > 0.02) {
          ctx.save(); ctx.globalAlpha = a3;
          line(150, wk.ys, OUT_X + 60, wk.ys, C.yel, 3, [8, 7]);
          ctx.restore();
          para(['液面＝燈頸口\n不再流出', 'Level = neck edge\nno more flows out'], 40, 150, 24, C.yel, 330, { align: 'left', a: a3, w: 900 });
          ctx.save(); ctx.globalAlpha = a3; arrow(150, 205, 190, wk.ys - 8, C.yel, 3); ctx.restore();
        }
      } },
    { b: ['潑水錯誤', 'Water ✗'], dur: 10,
      title: ['錯誤：用水潑', 'Wrong: pouring water'],
      cap: ['酒精會溶在水裡，少量的水沖不熄，混合液照樣燒；水一潑，燃燒的液體被沖開、濺開，火反而燒得更大。', 'Alcohol mixes with water, so a splash of water does not put it out — the mixture keeps burning. The water washes the burning liquid around and the fire grows.'],
      draw(tl) {
        table();
        const spread = seg(tl, 3.0, 8.2), wh = PUD_H + 7 * seg(tl, 3.0, 6.0);
        const xL = lerp(PUD_L, PUD_L - 30, spread), xR = lerp(PUD_R, Math.min(965, PUD_R + 300), spread);
        const mix = seg(tl, 3.0, 5.0);
        layer(xL, xR, TY - wh, wh + 1, mix > 0 ? 'rgba(110,200,245,0.8)' : ALC);   // 酒精和水混成一種液體（沒有分層）
        fireRow(xL + 10, xR - 10, TY - wh, 64 + 30 * spread, tl);
        for (let i = 0; i < 6; i++) {                                    // 濺出去的燃燒液滴
          const age = tl - 3.0 - i * 0.18; if (age <= 0 || age > 1.1) continue;
          const vx = (i % 2 ? 1 : -0.6) * (120 + i * 30), vy = -(210 + (i * 37) % 70);
          const x = lerp(xL, xR, 0.45) + vx * age, y = TY - wh + vy * age + 0.5 * 560 * age * age;
          if (y > TY - 2) continue;
          ctx.fillStyle = 'rgba(110,200,245,0.9)'; ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); ctx.fill();
          flame(x, y - 2, 20, tl, i);
        }
        lamp(Math.PI / 2, V_END, 1, tl);
        const inn = seg(tl, 0.4, 1.6), out = seg(tl, 5.9, 7.2);
        const tilt = (seg(tl, 1.6, 2.6) - seg(tl, 5.3, 5.9)) * 1.3;
        const bx = lerp(900, 700, inn) + out * 240, by = lerp(110, 222, inn) - out * 150;
        if (tl > 2.4 && tl < 5.6) { ctx.save(); ctx.strokeStyle = WATER; ctx.lineCap = 'round'; ctx.lineWidth = 9 * seg(tl, 2.4, 2.8) * (1 - seg(tl, 5.2, 5.6)); ctx.beginPath(); ctx.moveTo(bx, by + 2); ctx.quadraticCurveTo(bx - 8, by + 60, bx - 6, TY - wh - 4); ctx.stroke(); ctx.restore(); }
        beaker(bx, by, tilt, lerp(0.75, 0.1, seg(tl, 2.4, 5.4)), 1 - out);
        const a0 = seg(tl, 0.5, 1.2);
        mark(false, 56, 120, a0); txt(['不可以潑水！', 'Do NOT pour water!'], 84, 120, 28, C.pink, { align: 'left', a: a0, w: 900 });
        para(['酒精溶在水裡，混合液照樣燒', 'Alcohol mixes in — the mixture still burns'], 40, 172, 24, C.white, 520, { align: 'left', a: seg(tl, 4.4, 5.2) });
        txt(['火被沖開、愈燒愈大！', 'The fire is washed around and grows!'], 40, 220, 26, C.orange, { align: 'left', a: seg(tl, 7.0, 7.8), w: 900 });
      } },
    { b: ['濕布蓋住', 'Wet cloth'], dur: 10,
      title: ['正確：濕抹布蓋住', 'Right: cover with a wet cloth'],
      cap: ['用濕抹布把燈頸口和著火的酒精整個蓋住，空氣進不去，火缺少氧氣就熄了。', 'Cover the lamp neck and the burning alcohol completely with a wet cloth. No air gets in, so the fire runs out of oxygen and goes out.'],
      draw(tl) {
        table();
        const drop = seg(tl, 1.0, 3.3), out = 1 - seg(tl, 3.0, 3.9);
        layer(PUD_L, PUD_R, TY - PUD_H, PUD_H + 1, ALC);
        fireRow(PUD_L + 8, PUD_R - 6, TY - PUD_H, 64 * out, tl);
        const wk = lamp(Math.PI / 2, V_END, out, tl);
        const cxL = lampPose(Math.PI / 2).T({ x: 0, y: -60 }).x - 20, cxR = Math.max(PUD_R, wk.tip.x + 30) + 30, cMid = (cxL + cxR) / 2;
        for (let i = 0; i < 4; i++) smoke(cxL + 60 + i * (cxR - cxL - 120) / 3, TY - 40 - (i === 0 ? 40 : 0), tl - 4.0 - i * 0.4, 1 - seg(tl, 7.6, 9.6));
        if (drop < 1) {
          const cy = lerp(150, TY - 40, drop);
          clothShape(cMid, cy, cxR - cxL, tl);
          for (let i = 0; i < 3; i++) { ctx.fillStyle = WATER; ctx.beginPath(); ctx.arc(cxL + 60 + i * 110, cy + 22 + ((tl * 60 + i * 20) % 40), 3.5, 0, TAU); ctx.fill(); }
          txt(['濕抹布', 'Wet cloth'], cMid, cy - 36, 24, C.white, { a: seg(tl, 0.4, 0.9) * (1 - seg(tl, 2.2, 2.8)) });
        } else {                                                          // 蓋好：抹布披在燈頸上、兩端貼著桌面
          const P2 = lampPose(Math.PI / 2), Sh = P2.T({ x: -34, y: -58 }), Nk = P2.T({ x: -16, y: -70 }), tx = wk.tip.x;
          ctx.beginPath(); ctx.moveTo(Sh.x - 6, Sh.y - 2);                          // 披在燈肩上
          ctx.quadraticCurveTo(Sh.x + 4, Nk.y - 8, Nk.x + 6, Nk.y - 8);             // 蓋過燈頸
          ctx.lineTo(tx + 10, Nk.y - 8); ctx.bezierCurveTo(tx + 50, Nk.y - 8, tx + 50, TY - 12, tx + 90, TY - 12);   // 包住燈芯頭再垂到桌面
          ctx.lineTo(cxR - 18, TY - 12); ctx.quadraticCurveTo(cxR - 2, TY - 12, cxR, TY);
          ctx.lineTo(wk.lip.x - 14, TY);                                              // 貼著桌面
          ctx.bezierCurveTo(wk.lip.x - 4, TY - 40, Sh.x + 10, Sh.y + 30, Sh.x - 6, Sh.y - 2); ctx.closePath();
          ctx.fillStyle = CLOTH; ctx.fill(); ctx.strokeStyle = C.white; ctx.lineWidth = 2.5; ctx.stroke();
          for (let i = 0; i < 4; i++) line(tx + 60 + i * 40, TY - 8, tx + 72 + i * 40, TY - 2, 'rgba(17,38,31,0.35)', 3);
        }
        const aa = seg(tl, 5.0, 5.8);
        if (aa > 0.02) {
          ctx.save(); ctx.globalAlpha = aa;
          for (let i = 0; i < 3; i++) { const xx = cxL + 80 + i * (cxR - cxL - 160) / 2, yy = TY - 20 - 16 * Math.abs(Math.sin(tl * 3 + i)); arrow(xx, yy - 70, xx, yy, C.cyan, 4); }
          ctx.restore();
          txt(['空氣進不去', 'Air cannot get in'], cMid, 270, 24, C.cyan, { a: aa });
        }
        const a0 = seg(tl, 0.5, 1.2);
        mark(true, 56, 120, a0); txt(['用濕抹布蓋住', 'Use a wet cloth'], 84, 120, 28, C.green, { align: 'left', a: a0, w: 900 });
        para(['隔絕空氣 → 火熄滅', 'No air → the fire goes out'], 40, 172, 24, C.white, 330, { align: 'left', a: seg(tl, 4.6, 5.4) });
      } },
    { b: ['試管加熱', 'Test tube'], dur: 10,
      title: ['試管加熱的姿勢', 'How to heat a test tube'],
      cap: ['用試管夾夾住，試管傾斜約 45°，管口朝向沒有人的方向，避免液體噴出傷人。', 'Hold the tube with a holder, tilt it about 45°, and point the mouth away from everyone in case hot liquid spurts out.'],
      draw(tl) {
        table();
        const wk = lamp(0, V0, 1, tl);
        const ang = seg(tl, 1.2, 3.6) * Math.PI / 4, L = 160;
        const dx = Math.sin(ang), dy = -Math.cos(ang);
        const sw = tl > 6 ? Math.sin((tl - 6) * 2.4) * 9 * seg(tl, 6, 6.8) : 0;
        const PX = wk.tip.x, PY = wk.tip.y - 50, bx = PX + dx * sw, by = PY + dy * sw;
        const ah = seg(tl, 3.5, 4.1);
        if (ah > 0.02) {
          ctx.save(); ctx.globalAlpha = ah; line(PX, PY, PX + 200, PY, C.yel, 3, [8, 8]);
          ctx.strokeStyle = C.yel; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(PX, PY, 74, -(Math.PI / 2 - ang), 0); ctx.stroke(); ctx.restore();
          txt(['傾斜約 45°', 'Tilt about 45°'], 520, 246, 26, C.yel, { align: 'left', a: ah, w: 900 });
        }
        ctx.save(); ctx.translate(bx, by); ctx.rotate(ang);
        const tube = () => { ctx.beginPath(); ctx.moveTo(-15, -L); ctx.lineTo(-15, -15); ctx.arc(0, -15, 15, Math.PI, 0, true); ctx.lineTo(15, -L); };
        ctx.save(); tube(); ctx.closePath(); ctx.clip(); ctx.rotate(-ang);
        ctx.fillStyle = WATER; ctx.globalAlpha = 0.7; ctx.fillRect(-200, -38 * Math.cos(ang) - 10 * (1 - Math.cos(ang)), 400, 200); ctx.restore();
        if (tl > 4) for (let i = 0; i < 4; i++) { ctx.fillStyle = C.white; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.arc(Math.sin(i * 2.3) * 7, -8 - ((tl * 26 + i * 11) % 30), 2.6, 0, TAU); ctx.fill(); }
        ctx.globalAlpha = 1;
        tube(); ctx.strokeStyle = C.white; ctx.lineWidth = 3.5; ctx.stroke();
        line(-19, -L, 19, -L, C.white, 4);
        ctx.fillStyle = WOOD; rrect(-118, -121, 100, 12, 5); ctx.fill(); rrect(-22, -124, 44, 18, 5); ctx.fill();
        ctx.restore();
        const am = seg(tl, 4.4, 5.2);
        if (am > 0.02) {
          ctx.save(); ctx.globalAlpha = am;
          arrow(bx + dx * (L + 14), by + dy * (L + 14), bx + dx * (L + 14 + 74 * am), by + dy * (L + 14 + 74 * am), C.cyan, 4, [9, 7]); ctx.restore();
          txt(['管口指向無人處', 'Mouth points away from people'], 500, 108, 24, C.cyan, { align: 'left', a: am });
        }
        const a2 = seg(tl, 6.2, 7.0);
        para(['來回移動，受熱才均勻', 'Move it gently so it heats evenly'], 560, 340, 24, C.white, 400, { align: 'left', a: a2 });
      } },
    { b: ['小結', 'Summary'], dur: 10,
      title: ['小結：切斷燃燒條件', 'Summary: break the fire triangle'],
      cap: ['燃燒要可燃物、助燃物、溫度達燃點三者同時具備；濕抹布隔絕空氣，少了一個，火就熄。', 'Burning needs fuel, oxygen and enough heat together. A wet cloth shuts out the air — take one away and the fire goes out.'],
      draw(tl) {
        const P = [[500, 150], [300, 388], [700, 388]];
        const cut = seg(tl, 4.0, 5.0), out = 1 - seg(tl, 5.0, 6.4);
        const edge = (a, b, k, broken) => {
          if (k <= 0) return;
          const x2 = lerp(P[a][0], P[b][0], k), y2 = lerp(P[a][1], P[b][1], k);
          if (broken > 0.5) line(P[a][0], P[a][1], x2, y2, 'rgba(244,114,182,0.6)', 4, [6, 12]); else line(P[a][0], P[a][1], x2, y2, C.white, 5);
        };
        edge(0, 1, seg(tl, 0.6, 1.4), cut); edge(1, 2, seg(tl, 1.2, 2.0), cut); edge(2, 0, seg(tl, 1.8, 2.6), 0);
        const cols = [C.orange, C.cyan, C.pink], t0 = [0.5, 1.2, 1.8];
        const lab = [['可燃物（酒精）', 'Fuel (alcohol)'], ['助燃物（空氣中的氧）', 'Oxygen (in the air)'], ['溫度達燃點', 'Heat (ignition point)']];
        P.forEach((p, i) => {
          const k = seg(tl, t0[i], t0[i] + 0.5); if (k <= 0) return;
          ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc(p[0], p[1], 15 * k, 0, TAU); ctx.fill(); ctx.restore();
          if (i === 0) txt(lab[0], 528, 150, 24, cols[0], { align: 'left', a: k }); else txt(lab[i], p[0], 436, 24, cols[i], { a: k });
        });
        flame(500, 345, 96 * seg(tl, 2.4, 3.2) * out, tl, 0.5);
        if (out < 0.2) for (let i = 0; i < 2; i++) smoke(486 + i * 28, 330, tl - 6.2 - i * 0.5, 1 - seg(tl, 8.5, 9.8));
        const cv = seg(tl, 3.2, 4.2);
        if (cv > 0) {
          const cx = lerp(120, 300, cv), cy = lerp(200, 384, cv);
          ctx.beginPath(); ctx.moveTo(cx - 52, cy + 18); ctx.quadraticCurveTo(cx - 46, cy - 24, cx, cy - 26); ctx.quadraticCurveTo(cx + 46, cy - 24, cx + 52, cy + 18); ctx.closePath();
          ctx.fillStyle = CLOTH; ctx.fill(); ctx.strokeStyle = C.white; ctx.lineWidth = 2.5; ctx.stroke();
          para(['濕抹布\n隔絕空氣', 'Wet cloth\nblocks the air'], 40, 300, 24, C.white, 200, { align: 'left', a: seg(tl, 4.2, 4.9) });
        }
        txt(['火熄滅', 'Fire out'], 500, 300, 28, C.green, { a: seg(tl, 6.6, 7.3), w: 900 });
      } }
  ];

  // ───────── 播放引擎（畫面＝時間 t 的純函式；RAF 只有一條） ─────────
  const STARTS = []; let TOTAL = 0;
  STEPS.forEach((s) => { STARTS.push(TOTAL); TOTAL += s.dur; });
  const S = { canvas: null, ctx: null, t: 0, step: -1, raf: 0, last: 0, paused: false, stopAfter: true, ended: false, active: false };
  function stepAt(t) { let i = 0; while (i + 1 < STARTS.length && t >= STARTS[i + 1]) i++; return i; }

  function render() {
    if (!S.ctx) return;
    ctx = S.ctx;
    const cv = S.canvas;
    ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
    ctx.globalAlpha = 1; ctx.setLineDash([]);
    TEXTS = [];
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    const t = clamp(S.t, 0, TOTAL);
    const i = stepAt(t), st = STEPS[i], tl = t - STARTS[i];
    ctx.save(); st.draw(tl, st.dur); ctx.restore();
    const fade = clamp(1 - tl / 0.35, 0, 1);              // 每步開頭淡入
    if (fade > 0) {
      ctx.save(); ctx.globalAlpha = fade; ctx.fillStyle = C.bg; ctx.fillRect(0, 30, W, H - 30); ctx.restore();
      TEXTS = TEXTS.filter(() => fade < 0.5);
    }
    title(st.title);
    caption(typeof st.cap === 'function' ? st.cap(tl) : st.cap);
    if (window.AnimBar) window.AnimBar.draw(ctx, W, STARTS, TOTAL, t);
    if (i !== S.step) { S.step = i; if (typeof api.onStep === 'function') api.onStep(i); }
  }
  function frame(ts) {
    S.raf = 0;
    if (!S.active || S.paused || document.hidden) return;
    const k = stepAt(S.t);
    if (S.last) S.t += Math.min(0.1, (ts - S.last) / 1000);
    S.last = ts;
    const end = S.stopAfter && k + 1 < STARTS.length ? STARTS[k + 1] : TOTAL;
    if (S.t >= end) {                                     // 播完這一步（或整段）：停在最後一幀
      S.t = end - 1e-3; render();
      if (end >= TOTAL && !S.ended) { S.ended = true; if (typeof api.onEnd === 'function') api.onEnd(); }
      return;
    }
    render();
    S.raf = requestAnimationFrame(frame);
  }
  function run() {
    if (!S.active || S.raf || S.paused || document.hidden) return;
    S.last = 0; S.raf = requestAnimationFrame(frame);
  }
  function halt() { if (S.raf) cancelAnimationFrame(S.raf); S.raf = 0; }
  document.addEventListener('visibilitychange', () => { if (document.hidden) halt(); else run(); });

  const api = {
    onStep: null, onEnd: null,
    start(canvas, lang) {
      halt();
      S.canvas = canvas; S.ctx = canvas.getContext('2d');
      LANG = lang === 'en' ? 'en' : 'zh';
      S.t = 0; S.step = -1; S.ended = false; S.paused = false; S.active = true;
      render(); run();
    },
    stop() { halt(); S.active = false; },
    setLang(lang) { LANG = lang === 'en' ? 'en' : 'zh'; render(); run(); },
    goStep(i, stopAfter) {
      i = clamp(i | 0, 0, STEPS.length - 1);
      if (stopAfter !== undefined) S.stopAfter = !!stopAfter;
      halt();
      S.t = STARTS[i] + 1e-4; S.step = -1; S.ended = false; S.active = !!S.ctx;
      render(); run();
    },
    setStopAfter(b) { S.stopAfter = !!b; run(); },
    pause(b) { S.paused = !!b; if (S.paused) halt(); else run(); },
    info() { return { steps: STEPS.map((s) => ({ zh: s.b[0], en: s.b[1] })), starts: STARTS.slice(), total: TOTAL }; },
    _frameAt(t) { S.t = clamp(t, 0, TOTAL); render(); return TOTAL; },
    _texts() { return TEXTS.map((o) => Object.assign({}, o)); },
    _state() { return { t: S.t, step: S.step, running: !!S.raf, paused: S.paused, stopAfter: S.stopAfter, ended: S.ended, lang: LANG }; }
  };
  window.DenAnim[KEY] = api;
})();
