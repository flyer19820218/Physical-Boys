/* conc4_gas_glass_1207_v1.js ｜ concerntration_4.html 器材畫面精緻化（1208 refine）
 * 原則：換筆不換畫。步驟流程、按鈕函式名稱與參數、gasCollectionProgress 的速率、整體布局與教學內容都沿用頁面 inline 版；
 * 本檔只重新定義「怎麼畫器材」的全域函式，頁面 inline 版本保留不刪。本檔不開 requestAnimationFrame，
 * 由頁面原本唯一的 mainLoop 每格呼叫（mainLoop 只加了「步驟 1～5 短動畫、石灰水檢驗播放中也重繪」兩行，標 1208 refine）。
 *
 * 覆寫的全域函式：
 *   drawGasAssemblySequence(canvasId, gasType, step, textId)  tab2 #o2ApparatusCanvas、tab3 #co2Canvas 的六步製備
 *     側管錐形瓶（2.5D 玻璃、瓶口橢圓、厚底、刻度、高光）＋單孔橡皮塞＋薊頭漏斗（杯狀頭、細長頸伸入液面下＝液封）
 *     ＋橡皮管（有厚度、反光）＋玻璃導管（彎管圓角）＋玻璃水槽＋直筒集氣瓶（倒立、瓶口在水面下）＋玻璃片
 *     步驟 2、5 沿玻璃棒倒液（ChemPour，AGENTS 3.2）；步驟 3 漏斗連塞子往下裝進瓶口；步驟 4 導管、水槽淡入
 *   drawLimewaterTest(ctx, textEl)  石灰水檢驗：ChemGlass 燒杯、玻璃導管、澄清石灰水逐漸變白色混濁
 *   drawPetriDish / drawDryIceBlock  tab4 培養皿（玻璃厚度、皿壁、反光）、乾冰（霜面、斑點、稜線），座標與拖曳判定不變
 *   showO2Step / showCo2Step  外包一層：只記下「這一步從何時開始」給短動畫用，參數與行為照舊（老師講解劇本照常呼叫）
 *
 * 化學修正（畫面）：
 *   1. 排水集氣：原本導管水平段穿過集氣瓶瓶頸玻璃；改成導管從瓶口下方彎上來、管口在瓶口下。
 *   2. 原本「前半瓶不要收集」時導管已經在瓶內、氣泡直接冒進瓶裡；改成剛開始的氣泡（裝置內空氣）直接冒出水面，
 *      氣泡連續均勻後才把集氣瓶移到導管口上方收集。
 *   3. 原本收滿時瓶內水面只降到水槽水面；改成水全部被排到瓶口（收滿＝瓶口冒氣泡），再在水中蓋玻璃片，提示取出正放。
 *   4. 集氣瓶改成直筒（原本下端收窄像瓶頸）；預先裝滿水（原本瓶頂留一段空隙）。
 *   5. 步驟 5 原本倒完後薊頭漏斗杯內仍積著液體、整根管子滿滿的；改成倒的時候液體流進杯內順管流下，倒完杯內流空，
 *      管內液面與瓶內液面同高（側管通大氣）。
 */
(function () {
  'use strict';
  if (typeof drawGasAssemblySequence !== 'function' || !window.ChemGlass) return;
  const G = window.ChemGlass;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = p => { p = clamp(p, 0, 1); return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; };
  const easeOut = p => { p = clamp(p, 0, 1); return 1 - (1 - p) * (1 - p); };
  const FONT = '"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif';
  const EDGE = 'rgba(214,240,250,0.92)';
  const LIQ = '150,210,240';               /* 無色水溶液（淡藍只為了看得見） */
  const POUR_COL = 'rgba(150,210,240,0.72)';
  const clock = () => (typeof gasSceneClock === 'number' ? gasSceneClock : 0);

  /* ───────── 步驟開始時間（短動畫用；不影響原本的進度與速率） ───────── */
  const T0 = { O2: -99, CO2: -99, test: -99 };
  const fullAt = { O2: null, CO2: null };
  const DUR = { 1: 0, 2: 3.3, 3: 1.8, 4: 1.0, 5: 3.3 };
  const baseO2 = window.showO2Step, baseCo2 = window.showCo2Step;
  if (typeof baseO2 === 'function') window.showO2Step = function (step, btnEl) { T0.O2 = clock(); return baseO2(step, btnEl); };
  if (typeof baseCo2 === 'function') window.showCo2Step = function (step, btnEl) {
    if (step === 'test') T0.test = clock(); else T0.CO2 = clock();
    return baseCo2(step, btnEl);
  };
  window.Conc4Gas = {
    /* mainLoop 問：這一格要不要重繪（步驟 6 原本就每格重繪，這裡只管步驟 1～5 與石灰水檢驗） */
    busy(gas) {
      if (gas === 'CO2' && currentCo2Step === 'test') return clock() - T0.test < 5.5;
      const s = gas === 'O2' ? currentO2Step : currentCo2Step;
      return clock() - T0[gas] < (DUR[s] || 0) + 0.1;
    }
  };
  function setText(el, html) { if (el && el.__c4 !== html) { el.innerHTML = html; el.__c4 = html; } }

  /* ───────── 小工具 ───────── */
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function ell(c, x, y, rx, ry, a0, a1) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, a0 == null ? 0 : a0, a1 == null ? TAU : a1); }
  function pill(c, text, cx, cy, col, minW) {
    c.save(); c.font = 'bold 22px ' + FONT;
    const w = Math.max(minW || 0, c.measureText(text).width + 36), h = 40;
    rr(c, cx - w / 2, cy - h / 2, w, h, 20);
    c.fillStyle = 'rgba(11,26,21,0.9)'; c.fill(); c.strokeStyle = col; c.lineWidth = 2; c.stroke();
    c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, cx, cy + 1);
    c.restore();
    return w;
  }
  function badge(c, step) { pill(c, tr(`步驟 ${step} / 6`, `STEP ${step} / 6`), 671, 32, '#55e9ff', 128); }
  function focus(c, x, y, w, h) {
    c.save(); c.setLineDash([7, 6]); c.strokeStyle = 'rgba(253,224,71,0.95)'; c.lineWidth = 2;
    c.shadowColor = 'rgba(253,224,71,0.55)'; c.shadowBlur = 12; rr(c, x, y, w, h, 12); c.stroke(); c.restore();
  }
  /* 玻璃管：外壁亮、中空、偏左上一條反光 */
  function glassPipe(c, path, w, inside) {
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    path(); c.strokeStyle = 'rgba(205,236,248,0.9)'; c.lineWidth = w; c.stroke();
    path(); c.strokeStyle = inside || 'rgba(32,70,78,0.9)'; c.lineWidth = w - 3.4; c.stroke();
    path(); c.strokeStyle = 'rgba(170,222,240,0.28)'; c.lineWidth = w - 3.4; c.stroke();
    c.translate(-w * 0.2, -w * 0.2); path(); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1.4; c.stroke();
    c.restore();
  }
  /* 橡皮管：有厚度的橘褐色軟管＋反光 */
  function rubberPipe(c, path, w) {
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    path(); c.strokeStyle = '#6e2f10'; c.lineWidth = w; c.stroke();
    path(); c.strokeStyle = '#b45309'; c.lineWidth = w - 3; c.stroke();
    path(); c.strokeStyle = '#d9772f'; c.lineWidth = w - 7; c.stroke();
    c.translate(-0.8, -2.2); path(); c.strokeStyle = 'rgba(255,214,170,0.6)'; c.lineWidth = 1.8; c.stroke();
    c.restore();
  }
  function bubble(c, x, y, r, a) {
    c.save(); c.globalAlpha *= a == null ? 1 : a;
    c.fillStyle = 'rgba(240,250,255,0.18)'; c.strokeStyle = 'rgba(242,250,255,0.88)'; c.lineWidth = 1.3;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, Math.max(0.7, r * 0.28), 0, TAU); c.fill();
    c.restore();
  }

  /* ───────── 背景與實驗桌（同原本的灰綠桌面，加細節） ───────── */
  function scene(c) {
    const bg = c.createRadialGradient(370, 180, 30, 370, 180, 480);
    bg.addColorStop(0, '#173b31'); bg.addColorStop(1, '#0b1a15');
    c.fillStyle = bg; c.fillRect(0, 0, 750, 360);
    const top = () => { c.beginPath(); c.moveTo(30, 290); c.lineTo(720, 290); c.lineTo(750, 360); c.lineTo(0, 360); c.closePath(); };
    const bench = c.createLinearGradient(0, 288, 0, 360);
    bench.addColorStop(0, '#92a6a1'); bench.addColorStop(0.14, '#748a85'); bench.addColorStop(1, '#536963');
    c.fillStyle = bench; top(); c.fill();
    c.save(); top(); c.clip();
    const sheen = c.createRadialGradient(330, 300, 10, 330, 300, 360);
    sheen.addColorStop(0, 'rgba(255,255,240,0.13)'); sheen.addColorStop(1, 'rgba(255,255,240,0)');
    c.fillStyle = sheen; c.fillRect(0, 288, 750, 72);
    c.strokeStyle = 'rgba(40,60,56,0.16)'; c.lineWidth = 1;
    for (let i = 0; i < 4; i++) { const y = 300 + i * 15; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= 750; x += 50) c.lineTo(x, y + Math.sin(x * 0.017 + i * 1.9) * 1.6); c.stroke(); }
    c.restore();
    c.strokeStyle = 'rgba(242,236,217,0.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(30, 290); c.lineTo(720, 290); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(30, 293); c.lineTo(720, 293); c.stroke();
  }

  /* ───────── 側管錐形瓶（座標同原本 gasFlaskPath：瓶頸 157～203、瓶口 y126、瓶身到 102～258、瓶底 y324） ───────── */
  const FX = 180, NT = 126, NB = 190, NR = 23, BY = 302, BR = 78, BASE = 315, BRX = 72, BRY = 9, RIMRY = 4.5;
  const halfW = y => y <= NB ? NR : NR + (Math.min(y, BY) - NB) * (BR - NR) / (BY - NB);
  function flaskPath(c, k) {         /* k＝往內縮（內壁用） */
    const nr = NR - k;
    c.beginPath();
    c.moveTo(FX - nr, NT + k * 0.5);
    c.lineTo(FX - nr, NB - 4);
    c.quadraticCurveTo(FX - nr, NB + 2, FX - nr - 3, NB + 7);
    c.lineTo(FX - BR + k * 1.1, BY);
    c.quadraticCurveTo(FX - BR - 6 + k * 1.2, BASE - 2 - k * 0.3, FX - BRX + k, BASE - k * 0.2);
    c.ellipse(FX, BASE - k * 0.2, BRX - k, BRY - k * 0.45, 0, Math.PI, 0, true);
    c.quadraticCurveTo(FX + BR + 6 - k * 1.2, BASE - 2 - k * 0.3, FX + BR - k * 1.1, BY);
    c.lineTo(FX + nr + 3, NB + 7);
    c.quadraticCurveTo(FX + nr, NB + 2, FX + nr, NB - 4);
    c.lineTo(FX + nr, NT + k * 0.5);
    c.ellipse(FX, NT + k * 0.5, nr, RIMRY, 0, 0, Math.PI, true);
    c.closePath();
  }
  function flaskBack(c) {
    G.shadow(c, FX, 326, 210, 0.95);
    c.fillStyle = G.cylGrad(c, FX - BR - 4, FX + BR + 4, '170,215,235', 0.15); flaskPath(c, 0); c.fill();
    /* 厚玻璃底（內側看得到的一圈） */
    c.fillStyle = 'rgba(190,230,245,0.16)'; ell(c, FX, BASE - 3, BRX - 6, BRY - 2.5); c.fill();
    c.strokeStyle = 'rgba(200,235,248,0.5)'; c.lineWidth = 1.5; ell(c, FX, NT, NR, RIMRY, Math.PI, TAU); c.stroke();
  }
  function flaskLiquid(c, surf) {
    if (surf == null || surf >= BASE + 4) return;
    c.save(); flaskPath(c, 3); c.clip();
    const lg = c.createLinearGradient(FX - BR, 0, FX + BR, 0);
    lg.addColorStop(0, `rgba(${LIQ},0.5)`); lg.addColorStop(0.3, `rgba(${LIQ},0.3)`); lg.addColorStop(0.6, `rgba(${LIQ},0.34)`); lg.addColorStop(1, `rgba(${LIQ},0.55)`);
    c.fillStyle = lg; c.fillRect(FX - BR - 10, surf, 2 * BR + 20, 60);
    const dg = c.createLinearGradient(0, surf, 0, BASE + 8);
    dg.addColorStop(0, 'rgba(14,90,120,0)'); dg.addColorStop(1, 'rgba(14,90,120,0.22)');
    c.fillStyle = dg; c.fillRect(FX - BR - 10, surf, 2 * BR + 20, 60);
    const rx = halfW(surf) - 3.5, ry = Math.max(2, rx * 0.14);
    c.fillStyle = `rgba(${LIQ},0.42)`; ell(c, FX, surf, rx, ry); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.16)'; ell(c, FX - rx * 0.2, surf - ry * 0.15, rx * 0.6, ry * 0.5); c.fill();
    c.strokeStyle = 'rgba(235,250,255,0.75)'; c.lineWidth = 1.4; ell(c, FX, surf, rx, ry, 0, Math.PI); c.stroke();
    c.strokeStyle = 'rgba(235,250,255,0.35)'; c.lineWidth = 1; ell(c, FX, surf, rx, ry, Math.PI, TAU); c.stroke();
    c.restore();
  }
  function flaskFront(c, withArm) {
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    /* 外輪廓（不畫瓶口那條） */
    const outline = (k) => {
      const nr = NR - k;
      c.beginPath();
      c.moveTo(FX - nr, NT + 1); c.lineTo(FX - nr, NB - 4); c.quadraticCurveTo(FX - nr, NB + 2, FX - nr - 3, NB + 7);
      c.lineTo(FX - BR + k * 1.1, BY); c.quadraticCurveTo(FX - BR - 6 + k * 1.2, BASE - 2 - k * 0.3, FX - BRX + k, BASE - k * 0.2);
      c.ellipse(FX, BASE - k * 0.2, BRX - k, BRY - k * 0.45, 0, Math.PI, 0, true);
      c.quadraticCurveTo(FX + BR + 6 - k * 1.2, BASE - 2 - k * 0.3, FX + BR - k * 1.1, BY);
      c.lineTo(FX + nr + 3, NB + 7); c.quadraticCurveTo(FX + nr, NB + 2, FX + nr, NB - 4); c.lineTo(FX + nr, NT + 1);
    };
    outline(0); c.strokeStyle = EDGE; c.lineWidth = 3; c.stroke();
    outline(3.2); c.strokeStyle = 'rgba(214,240,250,0.32)'; c.lineWidth = 1.2; c.stroke();
    /* 瓶身高光（左斜一條亮、右側一條淡） */
    const hl = c.createLinearGradient(0, NB, 0, BY);
    hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(0.2, 'rgba(255,255,255,0.5)'); hl.addColorStop(0.9, 'rgba(255,255,255,0.3)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
    c.strokeStyle = hl; c.lineWidth = 5; c.beginPath(); c.moveTo(FX - NR + 4, NB + 14); c.lineTo(FX - BR + 22, BY - 6); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(FX + NR - 2, NB + 18); c.lineTo(FX + BR - 22, BY - 8); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.34)'; c.fillRect(FX - NR + 4, NT + 10, 3, NB - NT - 16);
    /* 瓶底弧的反光 */
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 2; ell(c, FX, BASE - 1, BRX - 8, BRY - 2, Math.PI * 0.62, Math.PI * 0.86); c.stroke();
    /* 白色刻度（印在瓶身上，無數字） */
    c.strokeStyle = 'rgba(245,250,252,0.55)'; c.lineWidth = 1.4;
    [250, 270, 290].forEach((y, i) => { const w = halfW(y); c.beginPath(); c.moveTo(FX + w * 0.28, y); c.lineTo(FX + w * (i === 1 ? 0.62 : 0.5), y); c.stroke(); });
    /* 瓶口：前半圈厚唇 */
    c.strokeStyle = EDGE; c.lineWidth = 3.2; ell(c, FX, NT, NR + 2.4, RIMRY + 1, 0, Math.PI); c.stroke();
    c.strokeStyle = 'rgba(214,240,250,0.6)'; c.lineWidth = 1.4; ell(c, FX, NT, NR + 2.4, RIMRY + 1, Math.PI, TAU); c.stroke();
    if (withArm) {
      /* 側管：從瓶頸右側斜斜伸出 */
      glassPipe(c, () => { c.beginPath(); c.moveTo(FX + NR - 2, 175); c.lineTo(229, 179.5); }, 12, 'rgba(60,100,110,0.55)');
      c.strokeStyle = EDGE; c.lineWidth = 1.6; ell(c, 229.5, 179.5, 2.4, 6); c.stroke();
    }
    c.restore();
  }

  /* 固體（位置同原本，畫法加明暗） */
  function solids(c, gas) {
    const pts = gas === 'O2'
      ? [[132, 306, 5], [145, 299, 4], [156, 310, 5], [170, 302, 4], [184, 311, 5], [198, 300, 4], [211, 309, 5], [225, 302, 4], [238, 311, 4]]
      : [[132, 304, 8], [151, 297, 9], [171, 307, 8], [191, 297, 10], [212, 307, 9], [232, 299, 8]];
    const sides = gas === 'O2' ? 7 : 6;
    /* 二氧化錳是黑色粉末：顆粒之間再撒一層細粉 */
    if (gas === 'O2') {
      c.save(); c.fillStyle = 'rgba(30,36,46,0.55)';
      for (let i = 0; i < 46; i++) { const x = 128 + ((i * 37) % 112), y = 304 + ((i * 13) % 11); c.beginPath(); c.arc(x, y, 1.2 + (i % 3) * 0.5, 0, TAU); c.fill(); }
      c.restore();
    }
    pts.forEach(([x, y, r], index) => {
      c.beginPath();
      for (let j = 0; j < sides; j++) {
        const a = TAU * j / sides + index * 0.31, jit = 0.78 + ((index + j) % 3) * 0.11;
        const px = x + Math.cos(a) * r * jit, py = y + Math.sin(a) * r * jit;
        if (j) c.lineTo(px, py); else c.moveTo(px, py);
      }
      c.closePath();
      const g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, 0.5, x, y, r * 1.05);
      if (gas === 'O2') { g.addColorStop(0, '#7b8794'); g.addColorStop(0.5, '#334155'); g.addColorStop(1, '#141b26'); }
      else { g.addColorStop(0, '#fffbea'); g.addColorStop(0.55, '#e6dcc0'); g.addColorStop(1, '#a8976b'); }
      c.fillStyle = g; c.fill();
      c.strokeStyle = gas === 'O2' ? 'rgba(15,23,42,0.9)' : 'rgba(124,111,81,0.9)'; c.lineWidth = 1.1; c.stroke();
      if (gas !== 'O2') {   /* 大理石的紋路 */
        c.strokeStyle = 'rgba(150,140,120,0.55)'; c.lineWidth = 0.9;
        c.beginPath(); c.moveTo(x - r * 0.5, y + r * 0.1); c.quadraticCurveTo(x, y - r * 0.3, x + r * 0.45, y + r * 0.25); c.stroke();
      }
    });
  }

  /* ───────── 薊頭漏斗（座標同原本：杯口 (180,48) rx30、頸 174～186、管口 y≈290） ───────── */
  function funnelPath(c, dy) {
    c.beginPath();
    c.moveTo(150, 48 + dy);
    c.quadraticCurveTo(151, 69 + dy, 166, 82 + dy); c.quadraticCurveTo(173, 88 + dy, 174, 99 + dy);
    c.lineTo(174, 285 + dy); c.quadraticCurveTo(180, 292 + dy, 186, 285 + dy);
    c.lineTo(186, 99 + dy); c.quadraticCurveTo(187, 88 + dy, 194, 82 + dy); c.quadraticCurveTo(209, 69 + dy, 210, 48 + dy);
    c.ellipse(180, 48 + dy, 30, 7, 0, 0, Math.PI, true);
    c.closePath();
  }
  function cupInner(c, dy) {
    c.beginPath(); c.moveTo(153, 49 + dy);
    c.quadraticCurveTo(154, 68 + dy, 168, 80 + dy); c.quadraticCurveTo(175.5, 87 + dy, 176.5, 99 + dy);
    c.lineTo(176.5, 287 + dy); c.lineTo(183.5, 287 + dy); c.lineTo(183.5, 99 + dy);
    c.quadraticCurveTo(184.5, 87 + dy, 192, 80 + dy); c.quadraticCurveTo(206, 68 + dy, 207, 49 + dy); c.closePath();
  }
  /* o.dy 往上偏移、o.flaskSurf 瓶內液面（管內同高）、o.cup 0～1 杯內液體、o.full 整根管子流滿 */
  function funnel(c, o) {
    const dy = o.dy || 0;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = G.cylGrad(c, 150, 210, '170,215,235', 0.16); funnelPath(c, dy); c.fill();
    c.strokeStyle = 'rgba(200,235,248,0.5)'; c.lineWidth = 1.4; ell(c, 180, 48 + dy, 30, 7, Math.PI, TAU); c.stroke();
    /* 管內液體 */
    c.save(); cupInner(c, dy); c.clip();
    const lq = c.createLinearGradient(176, 0, 184, 0); lq.addColorStop(0, `rgba(${LIQ},0.75)`); lq.addColorStop(0.4, `rgba(${LIQ},0.45)`); lq.addColorStop(1, `rgba(${LIQ},0.8)`);
    c.fillStyle = lq;
    if (o.flaskSurf != null && o.flaskSurf < 287 + dy) c.fillRect(170, o.flaskSurf, 20, 300);
    if (o.full) c.fillRect(170, 92 + dy, 20, 260);
    if ((o.cup || 0) > 0.02) {
      const ly = lerp(92, 66, o.cup) + dy;
      c.fillStyle = `rgba(${LIQ},0.55)`; c.fillRect(140, ly, 80, 120);
      const rx = ly < 82 + dy ? 4 + (82 + dy - ly) * 0.9 : 3;
      c.fillStyle = `rgba(${LIQ},0.5)`; ell(c, 180, ly, rx, Math.max(1.4, rx * 0.22)); c.fill();
      c.strokeStyle = 'rgba(240,252,255,0.8)'; c.lineWidth = 1.2; ell(c, 180, ly, rx, Math.max(1.4, rx * 0.22), 0, Math.PI); c.stroke();
    }
    c.restore();
    /* 前壁 */
    c.strokeStyle = EDGE; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(150, 48 + dy);
    c.quadraticCurveTo(151, 69 + dy, 166, 82 + dy); c.quadraticCurveTo(173, 88 + dy, 174, 99 + dy);
    c.lineTo(174, 285 + dy); c.quadraticCurveTo(180, 292 + dy, 186, 285 + dy);
    c.lineTo(186, 99 + dy); c.quadraticCurveTo(187, 88 + dy, 194, 82 + dy); c.quadraticCurveTo(209, 69 + dy, 210, 48 + dy); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(157, 53 + dy); c.quadraticCurveTo(160, 67 + dy, 171, 77 + dy); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(176.6, 104 + dy); c.lineTo(176.6, 280 + dy); c.stroke();
    c.strokeStyle = EDGE; c.lineWidth = 3; ell(c, 180, 48 + dy, 31.5, 7.8, 0, Math.PI); c.stroke();
    c.strokeStyle = 'rgba(214,240,250,0.7)'; c.lineWidth = 1.6; ell(c, 180, 48 + dy, 31.5, 7.8, Math.PI, TAU); c.stroke();
    c.restore();
  }
  /* 單孔橡皮塞（位置同原本：頂 151～209 @y119、底 156～204 @y143） */
  function stopper(c, dy) {
    const yt = 119 + dy, yb = 143 + dy;
    c.save();
    const sg = c.createLinearGradient(151, 0, 209, 0);
    sg.addColorStop(0, '#2f383e'); sg.addColorStop(0.32, '#6d7b85'); sg.addColorStop(0.55, '#53636f'); sg.addColorStop(1, '#262e33');
    c.fillStyle = sg;
    c.beginPath(); c.moveTo(151, yt); c.lineTo(156, yb); c.ellipse(180, yb, 24, 4, 0, Math.PI, 0, true); c.lineTo(209, yt); c.closePath(); c.fill();
    c.fillStyle = '#7d8b95'; ell(c, 180, yt, 29, 5.2); c.fill();
    c.strokeStyle = 'rgba(190,205,215,0.55)'; c.lineWidth = 1.2; ell(c, 180, yt, 29, 5.2); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(160, yt + 4, 4, yb - yt - 6);
    /* 塞孔 */
    c.fillStyle = '#1d2428'; ell(c, 180, yt, 7.5, 2.2); c.fill();
    c.restore();
  }

  /* ───────── 水槽、集氣瓶、導管（水槽同原本 397～712 × 191～326） ───────── */
  const TR = { x0: 397, x1: 712, top: 191, bot: 326, surf: 210 };
  function troughBack(c, a) {
    c.save(); c.globalAlpha *= a;
    G.shadow(c, 555, 330, 360, 0.7);
    /* 後壁＋上緣（透視：後緣 y185、前緣 y197） */
    c.fillStyle = 'rgba(170,215,235,0.08)'; c.fillRect(TR.x0 + 6, 185, TR.x1 - TR.x0 - 12, TR.bot - 190);
    c.strokeStyle = 'rgba(200,235,248,0.5)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(TR.x0 + 6, 185); c.lineTo(TR.x1 - 6, 185); c.stroke();
    /* 水（後面的部分） */
    const wg = c.createLinearGradient(0, TR.surf, 0, TR.bot);
    wg.addColorStop(0, 'rgba(85,233,255,0.3)'); wg.addColorStop(1, 'rgba(14,116,144,0.52)');
    c.fillStyle = wg; c.fillRect(TR.x0 + 3, TR.surf - 5, TR.x1 - TR.x0 - 6, TR.bot - TR.surf + 2);
    /* 水面（一片有透視的水面） */
    c.fillStyle = 'rgba(160,240,255,0.22)';
    c.beginPath(); c.moveTo(TR.x0 + 7, TR.surf - 6); c.lineTo(TR.x1 - 7, TR.surf - 6); c.lineTo(TR.x1 - 3, TR.surf + 6); c.lineTo(TR.x0 + 3, TR.surf + 6); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(85,233,255,0.75)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(TR.x0 + 3, TR.surf + 6); c.lineTo(TR.x1 - 3, TR.surf + 6); c.stroke();
    c.strokeStyle = 'rgba(200,250,255,0.35)'; c.lineWidth = 1;
    for (let i = 0; i < 3; i++) { const x = 430 + i * 95; c.beginPath(); c.moveTo(x, TR.surf - 1 + i); c.lineTo(x + 40, TR.surf - 1 + i); c.stroke(); }
    c.restore();
  }
  function troughFront(c, a) {
    c.save(); c.globalAlpha *= a; c.lineJoin = 'round';
    /* 水面以下的前方水色（蓋在瓶子與導管前面） */
    c.fillStyle = 'rgba(40,170,210,0.10)'; c.fillRect(TR.x0 + 3, TR.surf + 6, TR.x1 - TR.x0 - 6, TR.bot - TR.surf - 8);
    /* 前壁玻璃 */
    c.strokeStyle = EDGE; c.lineWidth = 3;
    rr(c, TR.x0, 197, TR.x1 - TR.x0, TR.bot - 197, 7); c.stroke();
    c.strokeStyle = 'rgba(214,240,250,0.35)'; c.lineWidth = 1.2; rr(c, TR.x0 + 4, 201, TR.x1 - TR.x0 - 8, TR.bot - 205, 5); c.stroke();
    /* 上緣厚度：前緣到後緣的斜邊 */
    c.strokeStyle = 'rgba(214,240,250,0.7)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(TR.x0 + 1, 198); c.lineTo(TR.x0 + 6, 185); c.moveTo(TR.x1 - 1, 198); c.lineTo(TR.x1 - 6, 185); c.stroke();
    /* 反光 */
    const hl = c.createLinearGradient(0, 205, 0, TR.bot);
    hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(0.25, 'rgba(255,255,255,0.32)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = hl; c.fillRect(TR.x0 + 14, 206, 5, TR.bot - 216);
    c.fillStyle = 'rgba(255,255,255,0.1)'; c.fillRect(TR.x1 - 22, 212, 3, TR.bot - 230);
    c.restore();
  }
  /* 倒立的直筒集氣瓶：瓶底在上（y66）、瓶口在下（y286，在水面下） */
  const JW = 82, JTOP = 66, JMOUTH = 286, JRY = 9;
  function invJar(c, jx, surf, gas, a) {
    const x0 = jx - JW / 2, x1 = jx + JW / 2, tc = JTOP + JRY, mc = JMOUTH - JRY;
    c.save(); c.globalAlpha *= a; c.lineJoin = 'round';
    const body = () => { c.beginPath(); c.moveTo(x0, tc); c.lineTo(x0, mc); c.ellipse(jx, mc, JW / 2, JRY, 0, Math.PI, 0, true); c.lineTo(x1, tc); c.ellipse(jx, tc, JW / 2, JRY, 0, 0, Math.PI, true); c.closePath(); };
    c.fillStyle = G.cylGrad(c, x0, x1, '160,210,225', 0.18); body(); c.fill();
    c.strokeStyle = 'rgba(200,235,248,0.45)'; c.lineWidth = 1.4; ell(c, jx, mc, JW / 2, JRY, Math.PI, TAU); c.stroke();
    c.save(); body(); c.clip();
    /* 瓶內氣體（極淡的顏色只為了看出「這段是氣體」） */
    if (surf > tc + 2) {
      /* 瓶內是氣體：把後面水槽的水面淡淡遮掉，免得看成瓶內還有水 */
      c.fillStyle = 'rgba(16,44,38,0.55)'; c.fillRect(x0, JTOP, JW, surf - JTOP);
      const gg = c.createLinearGradient(0, JTOP, 0, surf);
      gg.addColorStop(0, gas === 'O2' ? 'rgba(74,222,128,0.2)' : 'rgba(244,114,182,0.17)'); gg.addColorStop(1, 'rgba(255,255,255,0.04)');
      c.fillStyle = gg; c.fillRect(x0, JTOP, JW, surf - JTOP);
    }
    /* 瓶內的水 */
    if (surf < JMOUTH) {
      const wg = c.createLinearGradient(x0, 0, x1, 0);
      wg.addColorStop(0, 'rgba(60,200,240,0.62)'); wg.addColorStop(0.3, 'rgba(85,233,255,0.4)'); wg.addColorStop(0.65, 'rgba(60,200,240,0.46)'); wg.addColorStop(1, 'rgba(10,130,190,0.66)');
      c.fillStyle = wg; c.fillRect(x0, Math.max(JTOP, surf), JW, JMOUTH + JRY - Math.max(JTOP, surf));
    }
    c.restore();
    if (surf > tc + 1 && surf < mc + 2) {
      c.fillStyle = 'rgba(140,235,255,0.32)'; ell(c, jx, surf, JW / 2 - 4, 6.5); c.fill();
      c.strokeStyle = 'rgba(200,250,255,0.85)'; c.lineWidth = 1.5; ell(c, jx, surf, JW / 2 - 4, 6.5, 0, Math.PI); c.stroke();
      c.strokeStyle = 'rgba(200,250,255,0.4)'; c.lineWidth = 1; ell(c, jx, surf, JW / 2 - 4, 6.5, Math.PI, TAU); c.stroke();
    }
    /* 前壁：直筒、厚壁 */
    c.strokeStyle = EDGE; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x0, tc); c.lineTo(x0, mc); c.moveTo(x1, tc); c.lineTo(x1, mc); c.stroke();
    c.strokeStyle = 'rgba(214,240,250,0.35)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(x0 + 5, tc + 8); c.lineTo(x0 + 5, mc - 2); c.moveTo(x1 - 5, tc + 8); c.lineTo(x1 - 5, mc - 2); c.stroke();
    const hl = c.createLinearGradient(0, tc, 0, mc);
    hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(0.12, 'rgba(255,255,255,0.45)'); hl.addColorStop(0.9, 'rgba(255,255,255,0.25)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = hl; c.fillRect(x0 + 10, tc + 6, 4, mc - tc - 12);
    c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(x1 - 14, tc + 14, 2.5, mc - tc - 30);
    /* 瓶底（在上方，看得到外底面：厚玻璃） */
    /* 封閉的厚玻璃瓶底（實心、霧面），和下方開口的瓶口區分 */
    const cap = c.createLinearGradient(x0, 0, x1, 0);
    cap.addColorStop(0, 'rgba(170,215,230,0.55)'); cap.addColorStop(0.35, 'rgba(235,248,252,0.6)'); cap.addColorStop(1, 'rgba(140,195,215,0.55)');
    c.fillStyle = cap; c.beginPath(); c.moveTo(x0, tc); c.lineTo(x0, tc + 7); c.ellipse(jx, tc + 7, JW / 2, JRY, 0, Math.PI, 0, true); c.lineTo(x1, tc); c.ellipse(jx, tc, JW / 2, JRY, 0, 0, Math.PI, false); c.closePath(); c.fill();
    c.fillStyle = 'rgba(215,240,250,0.55)'; ell(c, jx, tc, JW / 2, JRY); c.fill();
    c.strokeStyle = EDGE; c.lineWidth = 2.4; ell(c, jx, tc, JW / 2, JRY); c.stroke();
    c.beginPath(); c.ellipse(jx, tc + 7, JW / 2, JRY, 0, 0, Math.PI); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.4; ell(c, jx, tc, JW / 2 - 9, JRY - 3.5); c.stroke();
    /* 磨砂瓶口（在下方，前半圈厚） */
    c.strokeStyle = EDGE; c.lineWidth = 4; ell(c, jx, mc, JW / 2, JRY, 0, Math.PI); c.stroke();
    c.strokeStyle = 'rgba(225,240,245,0.45)'; c.lineWidth = 6; ell(c, jx, mc - 1, JW / 2 - 1, JRY, 0, Math.PI); c.stroke();
    c.restore();
  }
  /* 水槽裡的玻璃導管：越過水槽邊 → 往下 → 沿槽底 → 在瓶口下方彎上來，管口在瓶口下 */
  const TIP = { x: 548, y: 292 };
  const glassTubePath = c => () => {
    c.beginPath(); c.moveTo(394, 174);
    c.arcTo(434, 188, 434, 240, 14); c.arcTo(434, 307, 490, 307, 13); c.arcTo(TIP.x, 307, TIP.x, 260, 12); c.lineTo(TIP.x, TIP.y);
  };
  const rubberPath = c => () => { c.beginPath(); c.moveTo(217, 179); c.bezierCurveTo(300, 197, 338, 140, 408, 179); };
  /* 水中的玻璃片（收滿後從右邊推到瓶口下方） */
  function glassPlate(c, cx, a) {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= a;
    const w = 112, back = 279, front = 293, sk = 6;
    c.fillStyle = 'rgba(205,238,250,0.32)'; c.strokeStyle = 'rgba(225,245,252,0.95)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(cx - w / 2 + sk, back); c.lineTo(cx + w / 2 + sk, back); c.lineTo(cx + w / 2 - sk, front); c.lineTo(cx - w / 2 - sk, front); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(205,238,250,0.55)'; c.fillRect(cx - w / 2 - sk, front, w, 4);
    c.strokeStyle = 'rgba(225,245,252,0.8)'; c.lineWidth = 1; c.strokeRect(cx - w / 2 - sk, front, w, 4);
    c.restore();
  }

  /* ───────── 主繪圖：六步製備 ───────── */
  function drawGas(canvasId, gasType, step, textContainerId) {
    const canvas = document.getElementById(canvasId); if (!canvas) return;
    const c = canvas.getContext('2d');
    const textEl = document.getElementById(textContainerId);
    const stepNo = Math.max(1, Math.min(6, Number(step) || 1));
    const t = clock(), tau = Math.max(0, t - T0[gasType]);
    const raw = gasCollectionProgress[gasType];
    const prog = Math.max(0, Math.min(1, (raw - 0.12) / 0.88));
    if (stepNo === 6 && raw >= 1) { if (fullAt[gasType] == null) fullAt[gasType] = t; } else fullAt[gasType] = null;
    const tf = fullAt[gasType] == null ? -1 : t - fullAt[gasType];

    c.save();
    c.clearRect(0, 0, canvas.width, canvas.height);
    scene(c);

    /* 各步的動畫參數 */
    const pourApp = k => k < 0.6 ? ease(k / 0.6) : k < 2.55 ? 1 : 1 - ease((k - 2.55) / 0.6);
    const pourK = k => clamp((k - 0.65) / 1.85, 0, 1);
    let surf = null;
    if (stepNo === 2) surf = lerp(BASE + 6, 270, pourK(tau));
    else if (stepNo === 3 || stepNo === 4) surf = 270;
    else if (stepNo === 5) surf = lerp(270, 254, pourK(tau));
    else if (stepNo === 6) surf = 254;
    const dyF = stepNo === 3 ? -(1 - easeOut(tau / 1.2)) * 72 : 0;
    const a4 = stepNo > 4 ? 1 : stepNo === 4 ? easeOut(tau / 0.9) : 0;

    /* 集氣瓶的位置：步驟 4、5 放在導管口旁邊等著；步驟 6 氣泡連續均勻後才移到導管口上方 */
    const JX = 555, JOFF = 80;
    const slide = stepNo === 6 ? ease((raw - 0.095) / 0.025) : 0;   /* 原本「先排掉」的時段 raw<0.12 不變 */
    const jx = JX + JOFF * (1 - slide);
    const jarSurf = stepNo === 6 ? lerp(JTOP + 4, JMOUTH - JRY + 2, prog) : JTOP + 4;
    const tipInJar = TIP.x > jx - JW / 2 + 8 && TIP.x < jx + JW / 2 - 8;

    /* 1. 水槽、導管、集氣瓶（在錐形瓶後面） */
    if (a4 > 0.01) {
      troughBack(c, a4);
      c.save(); c.globalAlpha *= a4; glassPipe(c, glassTubePath(c), 9, 'rgba(40,120,150,0.75)'); c.restore();
      if (tf >= 0) glassPlate(c, jx + (1 - ease(tf / 1.2)) * 150, clamp(tf * 3, 0, 1));
      /* 導管口冒出的氣泡 */
      if (stepNo === 6) {
        const topY = tipInJar ? jarSurf + 3 : TR.surf + 2;
        const n = tf >= 0 && tf > 1.2 ? 0 : 6;
        for (let i = 0; i < n; i++) {
          const cyc = (t * 0.75 + i / n) % 1, y = TIP.y - 4 - cyc * (TIP.y - 4 - topY);
          if (y > topY + 1) bubble(c, TIP.x + Math.sin(i * 2.4 + t * 3) * 3 * cyc, y, 2.6 + (i % 3), 1);
        }
        if (!tipInJar) {   /* 冒出水面的小漣漪 */
          const k = (t * 1.5) % 1; c.save(); c.globalAlpha = 0.8 * (1 - k); c.strokeStyle = 'rgba(220,250,255,0.9)'; c.lineWidth = 1.3;
          ell(c, TIP.x, TR.surf, 4 + k * 16, 1.5 + k * 3.5); c.stroke(); c.restore();
        }
        /* 收滿：瓶口邊緣有氣泡冒出來 */
        if (prog >= 0.985 && (tf < 0 || tf < 0.9)) {
          for (let i = 0; i < 4; i++) {
            const side = i % 2 ? 1 : -1, cyc = (t * 0.9 + i * 0.27) % 1;
            const y = JMOUTH - 2 - cyc * (JMOUTH - 2 - TR.surf - 2);
            bubble(c, jx + side * (JW / 2 + 5 + cyc * 4), y, 2.6 + (i % 2), 1);
          }
        }
      }
      invJar(c, jx, jarSurf, gasType, a4);
      if (stepNo === 6 && tipInJar && jarSurf > JTOP + 8) {
        /* 氣泡到瓶內水面的小漣漪 */
        const k = (t * 1.5) % 1; c.save(); c.globalAlpha = 0.75 * (1 - k); c.strokeStyle = 'rgba(220,250,255,0.9)'; c.lineWidth = 1.2;
        ell(c, TIP.x + 4, jarSurf, 4 + k * 14, 1.4 + k * 3); c.stroke(); c.restore();
      }
      /* 瓶身穿過水面的那一圈 */
      c.save(); c.globalAlpha *= a4 * 0.85; c.strokeStyle = 'rgba(160,240,255,0.7)'; c.lineWidth = 1.5;
      ell(c, jx, TR.surf, JW / 2 + 3, 5, 0, Math.PI); c.stroke(); c.restore();
      troughFront(c, a4);
    }

    /* 2. 錐形瓶本體、固體、液體、漏斗、塞子 */
    flaskBack(c);
    solids(c, gasType);
    flaskLiquid(c, surf);
    /* 反應中：固體表面冒出的氣泡（O₂ 細小密集、CO₂ 較大） */
    if (stepNo === 6) {
      c.save(); flaskPath(c, 3); c.clip();
      const n = gasType === 'O2' ? 14 : 11;
      for (let i = 0; i < n; i++) {
        const cyc = (t * (0.45 + (i % 4) * 0.06) + i * 0.083) % 1;
        const x = 135 + ((i * 29) % 88) + Math.sin(t + i) * 3, y = 303 - cyc * (303 - surf - 3);
        bubble(c, x, y, (gasType === 'O2' ? 1.8 : 2.6) + (i % 3) * 0.9, 1 - cyc * 0.3);
      }
      c.restore();
    }
    const hasFunnel = stepNo >= 3;
    let cupFill = 0, stemFull = false;
    if (stepNo === 5) {
      const pk = pourK(tau), flowing = pk > 0.01 && pk < 0.995 && pourApp(tau) > 0.98;
      cupFill = flowing ? clamp(pk * 4, 0, 1) : pk >= 0.995 ? clamp(1 - (tau - 2.5) / 0.5, 0, 1) : 0;
      stemFull = cupFill > 0.02;
    }
    if (hasFunnel) funnel(c, { dy: dyF, flaskSurf: surf, cup: cupFill, full: stemFull });
    if (stepNo === 2 && pourApp(tau) > 0.01) {
      /* 沿玻璃棒把水倒進錐形瓶（棒子從瓶口伸到瓶底，杯嘴貼著棒子） */
      ChemPour.pourAlongRod(c, { rod: { tx: 168, ty: 96, bx: 192, by: 300 }, u: 0.07, R: 22, H: 54, f0: 0.6, f1: 0.05,
        pour: pourK(tau), app: pourApp(tau), from: { x: 92, y: 78 }, surfY: surf, col: POUR_COL, t, rodA: pourApp(tau) });
    }
    if (hasFunnel) stopper(c, dyF);
    flaskFront(c, true);
    if (hasFunnel) {   /* 塞子上方那段漏斗與杯頭要在塞子前面 */
      c.save(); c.beginPath(); c.rect(0, 0, 750, 119 + dyF); c.clip(); funnel(c, { dy: dyF, flaskSurf: surf, cup: cupFill, full: stemFull }); c.restore();
    }

    /* 3. 橡皮管（接側管 → 越過水槽邊接玻璃導管） */
    if (a4 > 0.01) { c.save(); c.globalAlpha *= a4; rubberPipe(c, rubberPath(c), 11); c.restore(); }

    /* 4. 步驟框、倒液（在最上層） */
    if (stepNo === 1) focus(c, 112, 286, 138, 38);
    if (stepNo === 2) focus(c, 118, 258, 125, 65);
    if (stepNo === 3) focus(c, 141, 34, 78, 261);
    if (stepNo === 4) focus(c, 216, 56, 500, 274);
    if (stepNo === 5) focus(c, 143, 35, 74, 252);
    if (stepNo === 6) focus(c, 503, 57, 104, 238);
    if (stepNo === 5 && pourApp(tau) > 0.01) {
      /* 沿玻璃棒把反應液倒進薊頭漏斗的杯頭 */
      ChemPour.pourAlongRod(c, { rod: { tx: 146, ty: 37, bx: 180, by: 86 }, u: 0.07, R: 15, H: 36, f0: 0.55, f1: 0.04,
        pour: pourK(tau), app: pourApp(tau), from: { x: 70, y: 96 }, surfY: 70, col: POUR_COL, t, rodA: pourApp(tau) });
    }
    badge(c, stepNo);

    c.font = 'bold 22px ' + FONT; c.fillStyle = '#fde047';
    if (stepNo === 3 && tau > 1.15) {
      c.save(); c.globalAlpha = clamp((tau - 1.15) / 0.4, 0, 1);
      c.fillText(tr('管口低於液面＝液封', 'Stem below liquid = seal'), 252, 262);
      c.strokeStyle = '#fde047'; c.lineWidth = 2; c.beginPath(); c.moveTo(248, 258); c.lineTo(189, 283); c.stroke();
      c.restore();
    }
    if (stepNo === 6) {
      let label, col = '#4ade80';
      if (raw < 0.12) { label = tr('先冒出的是裝置內的空氣，不收集', 'First bubbles = air, let them go'); col = '#fdba74'; }
      else if (tf < 0) label = tr('氣體上升，瓶內水面下降', 'Gas rises, water level falls');
      else if (tf < 1.6) label = tr('收滿了：在水中蓋上玻璃片', 'Full: cover it under water');
      else label = tr('取出後正放（密度比空氣大）', 'Lift out, keep it upright');
      pill(c, label, 400, 32, col);
    }
    c.restore();

    /* 文字說明（內容同原本；第 4、6 步依正確操作改寫，收滿後補一句） */
    const solidNameZh = gasType === 'O2' ? '二氧化錳' : '大理石（碳酸鈣）';
    const solidNameEn = gasType === 'O2' ? 'manganese dioxide' : 'marble (calcium carbonate)';
    const reagentZh = gasType === 'O2' ? '雙氧水' : '稀鹽酸';
    const reagentEn = gasType === 'O2' ? 'hydrogen peroxide' : 'dilute hydrochloric acid';
    const gasZh = gasType === 'O2' ? '氧氣' : '二氧化碳';
    const gasEn = gasType === 'O2' ? 'oxygen' : 'carbon dioxide';
    const textZh = [
      '',
      `1️⃣ <strong class="hl-yellow">先放固體：</strong>將${solidNameZh}放入側管錐形瓶底部；此時瓶內尚未加入液體。`,
      `2️⃣ <strong class="hl-blue">少量加水：</strong>沿玻璃棒加入少量水，讓水面剛好蓋過${solidNameZh}。`,
      `3️⃣ <strong class="hl-green">裝上薊頭漏斗：</strong>杯狀頭朝上，細長管口必須深入瓶內液面以下，形成液封，避免氣體由漏斗逸出。`,
      `4️⃣ <strong class="hl-orange">完成連接：</strong>將橡皮管緊接側管，另一端接玻璃導管伸入水槽；集氣瓶預先裝滿水、倒立在水槽中，瓶口保持在水面下。`,
      `5️⃣ <strong class="hl-pink">加入反應液：</strong>由薊頭漏斗加入${reagentZh}；再次確認橡皮塞、側管與導管接合緊密。`,
      `6️⃣ <strong class="hl-green">開始排水集氣：</strong>反應產生${gasZh}。<strong class="hl-orange">剛開始冒出的氣泡是裝置內原有的空氣，不要收集</strong>；待氣泡連續且均勻冒出後，再把集氣瓶移到導管口上方，收集較純的${gasZh}。`
    ];
    const textEn = [
      '',
      `1️⃣ <strong class="hl-yellow">Add the solid first:</strong> Place ${solidNameEn} at the bottom of the side-arm flask. No liquid has been added yet.`,
      `2️⃣ <strong class="hl-blue">Add a little water:</strong> Pour, along a glass rod, just enough water to cover the ${solidNameEn}.`,
      `3️⃣ <strong class="hl-green">Fit the thistle funnel:</strong> Keep the cup upright and the long stem below the liquid surface to form a liquid seal, preventing gas from escaping.`,
      `4️⃣ <strong class="hl-orange">Complete the connections:</strong> Seal the rubber tube to the side arm and join it to a glass delivery tube that dips into the trough. Fill the gas jar with water and stand it upside down in the trough, with its mouth under the water.`,
      `5️⃣ <strong class="hl-pink">Add the reagent:</strong> Add ${reagentEn} through the thistle funnel, then recheck the stopper and every connection.`,
      `6️⃣ <strong class="hl-green">Begin water displacement:</strong> The reaction produces ${gasEn}. <strong class="hl-orange">The first bubbles are the air already inside the apparatus, so do not collect them.</strong> When the bubbles come out steadily and evenly, move the jar over the end of the tube to collect purer ${gasEn}.`
    ];
    let zh = textZh[stepNo], en = textEn[stepNo];
    if (stepNo === 6 && tf >= 0) {
      zh += `<br>✅ <strong class="hl-yellow">收滿了</strong>（瓶內的水全被排出、瓶口冒出氣泡）：在水中用玻璃片蓋住瓶口，取出後<strong class="hl-yellow">正放</strong>在桌上，因為${gasZh}的密度比空氣大。` +
        (gasType === 'O2' ? '把<strong class="hl-pink">帶火星的線香</strong>伸入瓶中，線香<strong class="hl-pink">復燃</strong>，證明是氧氣。' : '再用澄清石灰水檢驗（按「收集後：石灰水檢驗」）。');
      en += `<br>✅ <strong class="hl-yellow">Full</strong> (all the water is pushed out and bubbles escape at the mouth): cover the mouth with a glass plate under water, lift the jar out and stand it <strong class="hl-yellow">upright</strong>, because ${gasEn} is denser than air. ` +
        (gasType === 'O2' ? 'A <strong class="hl-pink">glowing splint</strong> put into the jar <strong class="hl-pink">bursts back into flame</strong>, proving it is oxygen.' : 'Then test it with limewater (press “After collection: Limewater test”).');
    }
    setText(textEl, tr(zh, en));
  }
  window.drawGasAssemblySequence = drawGas;

  /* ───────── 石灰水檢驗：澄清石灰水通入 CO₂ 後逐漸變白色混濁 ───────── */
  function drawLimewater(ctx, textEl) {
    const c = ctx, t = clock(), tau = Math.max(0, t - T0.test);
    const m = ease((tau - 0.6) / 3.2);            /* 混濁程度 0～1 */
    c.save(); c.clearRect(0, 0, 750, 360);
    const bg = c.createRadialGradient(375, 180, 30, 375, 180, 480);
    bg.addColorStop(0, '#173b31'); bg.addColorStop(1, '#0b1a15');
    c.fillStyle = bg; c.fillRect(0, 0, 750, 360);
    /* 桌面（同製備畫面的灰綠桌，桌面在 y310） */
    const bench = c.createLinearGradient(0, 308, 0, 360);
    bench.addColorStop(0, '#92a6a1'); bench.addColorStop(0.2, '#748a85'); bench.addColorStop(1, '#536963');
    c.fillStyle = bench; c.beginPath(); c.moveTo(60, 310); c.lineTo(690, 310); c.lineTo(750, 360); c.lineTo(0, 360); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(242,236,217,0.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(60, 310); c.lineTo(690, 310); c.stroke();

    /* 燒杯（位置同原本 310～440、杯口 y≈140）；液面同原本 y≈190 */
    const col = `${Math.round(lerp(190, 244, m))},${Math.round(lerp(232, 246, m))},${Math.round(lerp(246, 246, m))}`;
    const tubeX = 350;
    const g = G.beaker(c, {
      x: 375, y: 318, w: 130, h: 160, level: 0.7, col, colA: lerp(0.32, 0.86, m), ticks: true,
      inner: (cc, gg) => {
        /* 白色碳酸鈣微粒：從氣泡經過的地方散開 */
        if (m > 0.02) {
          cc.save();
          for (let i = 0; i < 70; i++) {
            const sx = 315 + ((i * 47) % 120), sy = gg.surfY + 6 + ((i * 29) % Math.max(10, gg.bot - gg.surfY - 4));
            const near = Math.abs(sx - tubeX) < 30 ? 1 : 0.55;
            const a = clamp(m * 1.6 * near - (i % 5) * 0.05, 0, 0.7);
            cc.fillStyle = `rgba(255,255,255,${a})`;
            cc.beginPath(); cc.arc(sx + Math.sin(t * 0.8 + i) * 2, sy, 1.4 + (i % 3) * 0.7, 0, TAU); cc.fill();
          }
          cc.restore();
        }
        /* 杯內那段玻璃導管（畫在液體裡，再蓋一層石灰水的白濁） */
        glassPipe(cc, () => { cc.beginPath(); cc.moveTo(tubeX, gg.top - 30); cc.lineTo(tubeX, 284); }, 9, `rgba(${col},0.7)`);
        if (m > 0.02) { cc.fillStyle = `rgba(244,246,246,${0.5 * m})`; cc.fillRect(tubeX - 8, gg.surfY + 3, 16, 300); }
        /* 冒出的氣泡 */
        for (let i = 0; i < 6; i++) {
          const cyc = (t * 0.85 + i / 6) % 1, y = 282 - cyc * (282 - gg.surfY - 4);
          bubble(cc, tubeX + 8 + Math.sin(i * 2.1 + t * 3) * 4 * cyc, y, 3 + (i % 3) * 1.3, 1);
        }
      }
    });
    /* 導管：橡皮管接玻璃導管，彎管有圓角，伸到杯底附近 */
    rubberPipe(c, () => { c.beginPath(); c.moveTo(-10, 78); c.bezierCurveTo(90, 56, 190, 58, 262, 66); }, 11);
    c.save(); c.beginPath(); c.rect(0, 0, 750, g.top + 12); c.clip();
    glassPipe(c, () => { c.beginPath(); c.moveTo(250, 63); c.arcTo(tubeX, 82, tubeX, 160, 46); c.lineTo(tubeX, 284); }, 9, 'rgba(60,110,120,0.55)');
    c.restore();
    /* 杯口前緣再描一次，讓導管看起來插在杯子裡 */
    c.strokeStyle = EDGE; c.lineWidth = 2.6; ell(c, 375, g.top, 65, g.ry, 0, Math.PI); c.stroke();

    c.font = 'bold 22px ' + FONT; c.textBaseline = 'alphabetic';
    c.fillStyle = '#fde047';
    c.fillText(tr('📍 通入二氧化碳 ➔ 澄清石灰水呈現白色混濁', '📍 Bubble CO₂ ➔ Limewater turns milky white'), 150, 40);
    const showPpt = m > 0.45;
    c.fillStyle = showPpt ? '#4ade80' : '#7dd3fc';
    const lab = showPpt ? tr('碳酸鈣 (CaCO₃) 沉澱', 'CaCO₃ Precipitate') : tr('澄清石灰水', 'Clear limewater');
    c.fillText(lab, 462, 250);
    c.strokeStyle = c.fillStyle; c.lineWidth = 2; c.beginPath(); c.moveTo(457, 243); c.lineTo(428, 236); c.stroke();
    c.restore();

    setText(textEl, tr(`
                🥛 <strong class="hl-pink">重點概念：石灰水檢驗</strong><br>
                將收集的氣體通入澄清石灰水溶液中。<br>
                👉 <strong class="hl-yellow">檢驗方式：</strong> 二氧化碳與氫氧化鈣反應，生成白色的碳酸鈣 (<span class="math-font">CaCO<sub>3</sub></span>) 沉澱，使液體轉為混濁，為檢驗 <span class="math-font">CO<sub>2</sub></span> 的標準方式。
            `, `
                🥛 <strong class="hl-pink">Key Concept: Limewater Test</strong><br>
                Pass the collected gas into clear limewater solution.<br>
                👉 <strong class="hl-yellow">Testing Method:</strong> CO₂ reacts with calcium hydroxide to form a white precipitate of Calcium Carbonate (<span class="math-font">CaCO<sub>3</sub></span>), making the liquid cloudy. This is the standard test for <span class="math-font">CO<sub>2</sub></span>.
            `));
  }
  window.drawLimewaterTest = drawLimewater;

  /* ───────── tab4：培養皿與乾冰（座標同原本，拖曳判定不變） ───────── */
  if (typeof drawPetriDish === 'function') {
    window.drawPetriDish = function (ctx) {
      const c = ctx;
      c.save();
      c.fillStyle = 'rgba(5,15,12,0.28)'; ell(c, 380, 288, 178, 38); c.fill();
      /* 皿底（厚玻璃）＋皿壁 */
      const dish = c.createLinearGradient(205, 0, 545, 0);
      dish.addColorStop(0, 'rgba(160,220,232,0.2)'); dish.addColorStop(0.3, 'rgba(235,250,255,0.18)'); dish.addColorStop(0.36, 'rgba(255,255,255,0.3)');
      dish.addColorStop(0.45, 'rgba(160,220,232,0.12)'); dish.addColorStop(1, 'rgba(120,200,220,0.24)');
      c.fillStyle = dish;
      c.beginPath(); c.ellipse(375, 255, 170, 42, 0, Math.PI, 0, false); c.lineTo(545, 255); c.ellipse(375, 268, 165, 42, 0, 0, Math.PI, false); c.closePath(); c.fill();
      const base = c.createLinearGradient(0, 226, 0, 310);
      base.addColorStop(0, 'rgba(196,242,246,0.08)'); base.addColorStop(1, 'rgba(85,233,255,0.2)');
      c.fillStyle = base; ell(c, 375, 268, 165, 42); c.fill();
      c.strokeStyle = 'rgba(200,240,248,0.35)'; c.lineWidth = 1.4; ell(c, 375, 266, 158, 38); c.stroke();
      /* 後半圈皿緣（厚度兩條線） */
      c.strokeStyle = 'rgba(235,249,250,0.86)'; c.lineWidth = 4; ell(c, 375, 255, 170, 42, Math.PI, TAU); c.stroke();
      c.strokeStyle = 'rgba(235,249,250,0.4)'; c.lineWidth = 1.4; ell(c, 375, 256, 164, 39, Math.PI, TAU); c.stroke();
      /* 皿壁前方（同原本的藍色前緣＋兩側壁） */
      c.strokeStyle = 'rgba(85,233,255,0.48)'; c.lineWidth = 3; ell(c, 375, 269, 165, 39, 0, Math.PI); c.stroke();
      c.beginPath(); c.moveTo(205, 255); c.quadraticCurveTo(210, 280, 223, 286); c.moveTo(545, 255); c.quadraticCurveTo(540, 280, 527, 286); c.stroke();
      /* 反光 */
      c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2.5; ell(c, 375, 262, 150, 34, Math.PI * 0.68, Math.PI * 0.86); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = 2; ell(c, 375, 258, 160, 38, Math.PI * 1.15, Math.PI * 1.3); c.stroke();
      c.restore();
    };
  }
  if (typeof drawDryIceBlock === 'function') {
    window.drawDryIceBlock = function (ctx) {
      const c = ctx, x = dryIceX, y = dryIceY;
      c.save();
      c.fillStyle = 'rgba(5,15,12,0.38)'; ell(c, x + 7, y + 38, 57, 13); c.fill();
      const frontP = () => { c.beginPath(); c.moveTo(x - 42, y - 10); c.lineTo(x + 42, y - 10); c.lineTo(x + 42, y + 36); c.lineTo(x - 42, y + 36); c.closePath(); };
      const topP = () => { c.beginPath(); c.moveTo(x - 42, y - 10); c.lineTo(x - 24, y - 27); c.lineTo(x + 58, y - 27); c.lineTo(x + 42, y - 10); c.closePath(); };
      const sideP = () => { c.beginPath(); c.moveTo(x + 42, y - 10); c.lineTo(x + 58, y - 27); c.lineTo(x + 58, y + 18); c.lineTo(x + 42, y + 36); c.closePath(); };
      const front = c.createLinearGradient(x - 42, y - 12, x + 42, y + 38);
      front.addColorStop(0, '#eefaff'); front.addColorStop(0.48, '#b9d7e4'); front.addColorStop(1, '#668a9b');
      c.fillStyle = front; frontP(); c.fill();
      const top = c.createLinearGradient(x - 20, y - 28, x + 35, y - 8);
      top.addColorStop(0, '#ffffff'); top.addColorStop(1, '#a9cbd8');
      c.fillStyle = top; topP(); c.fill();
      const side = c.createLinearGradient(x + 42, y - 20, x + 59, y + 30);
      side.addColorStop(0, '#9cbfce'); side.addColorStop(1, '#426878');
      c.fillStyle = side; sideP(); c.fill();
      /* 霜面：細小的白點與淡藍斑（固定位置，不閃動） */
      c.save(); frontP(); c.clip();
      for (let i = 0; i < 26; i++) { const px = x - 40 + ((i * 31) % 80), py = y - 8 + ((i * 17) % 42); c.fillStyle = i % 3 ? 'rgba(255,255,255,0.55)' : 'rgba(120,170,190,0.35)'; c.beginPath(); c.arc(px, py, 0.8 + (i % 3) * 0.6, 0, TAU); c.fill(); }
      c.restore();
      c.save(); topP(); c.clip();
      for (let i = 0; i < 16; i++) { const px = x - 30 + ((i * 29) % 84), py = y - 25 + ((i * 7) % 14); c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(px, py, 0.9 + (i % 2) * 0.6, 0, TAU); c.fill(); }
      c.restore();
      /* 稜線的亮邊（立體感） */
      c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(x - 42, y - 10); c.lineTo(x + 42, y - 10); c.lineTo(x + 58, y - 27); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.moveTo(x + 42, y - 10); c.lineTo(x + 42, y + 36); c.stroke();
      /* 外框（拖曳中發光，同原本） */
      c.strokeStyle = 'rgba(85,233,255,0.9)';
      c.lineWidth = dryIceDragging ? 4 : 2;
      c.shadowColor = dryIceDragging ? '#55e9ff' : 'transparent';
      c.shadowBlur = dryIceDragging ? 16 : 0;
      c.beginPath(); c.moveTo(x - 42, y - 10); c.lineTo(x - 24, y - 27); c.lineTo(x + 58, y - 27); c.lineTo(x + 58, y + 18); c.lineTo(x + 42, y + 36); c.lineTo(x - 42, y + 36); c.closePath(); c.stroke();
      c.shadowBlur = 0;
      c.fillStyle = '#173b4a'; c.font = 'bold 22px "JetBrains Mono", monospace'; c.textAlign = 'center';
      c.fillText('CO₂', x, y + 21); c.textAlign = 'left';
      /* 冰面裂紋 */
      c.strokeStyle = 'rgba(255,255,255,0.62)'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(x - 15, y - 24); c.lineTo(x - 3, y - 16); c.lineTo(x + 8, y - 23); c.moveTo(x + 24, y - 23); c.lineTo(x + 34, y - 15); c.stroke();
      c.restore();
    };
  }
})();
