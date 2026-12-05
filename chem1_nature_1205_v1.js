/* ==================================================================
   chem1_nature_1205_v1.js ｜ 物質本性：活性越大，活化能越低（cvs-nature，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。
   畫面：左側一只燒杯的水，右側面板顯示「反應速率」與「活化能」兩條長條與反應式；
   四步（steps [10,10,10,10]）：
     1 鉀入水：最劇烈 — 鉀塊落水、在水面飛快亂竄、冒大量氣泡，放出的氫氣燒出淡紫色火焰；速率條滿格
     2 鈉入水：嘶嘶冒氣 — 鈉熔成銀球在水面慢慢跑、氣泡較少；酚酞使水慢慢變粉紅（生成 NaOH）；速率條約一半
     3 金入水：沒反應 — 金塊沉到杯底、沒有氣泡；時間跳過 1 小時→100 年，仍毫無變化；速率條 0
     4 活化能的高低 — 三條能量山丘（K 最低、Na 中、Au 最高）依序出現，三顆小球各自嘗試：K 輕鬆翻過、Na 費力翻過、Au 爬不上去滾回
   【示意／簡化（黃區）】① 三條山丘高度與兩條長條的比例是示意，不是實測的活化能數值；
     ② 速率條 100%／55%／0% 為相對示意；③ 「100 年」為誇飾，用來表達「常溫下幾乎不反應」；
     ④ 鉀、鈉為危險實驗，這裡只是動畫示意，現場僅由老師用米粒大小示範；⑤ 不畫手；draw 為時間純函式。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const KCOL = '#b39bff', NACOL = '#ffb347', AUCOL = '#ffe066';
  const BCX = 330, BOT = 430, BW = 300, BH = 240, LEV = 0.62;

  function glass(c, s, a, pinkK) {
    const kk = clamp01(pinkK || 0);
    const liq = 'rgba(' + Math.round(lerp(159, 255, kk)) + ',' + Math.round(lerp(214, 125, kk)) + ',' + Math.round(lerp(242, 185, kk)) + ',' + lerp(0.42, 0.62, kk).toFixed(2) + ')';
    return C3.beaker(c, BCX, BOT, BW, BH, { a, level: LEV, t: s.t, liq, wob: 1.2 });
  }
  function bubbles(c, g, t, n, a, spd) {
    C3.withA(c, a, () => {
      c.strokeStyle = 'rgba(225,246,255,0.8)'; c.lineWidth = 2;
      for (let i = 0; i < n; i++) {
        const ph = ((t * (spd || 0.5) * (0.7 + 0.6 * hash(i * 3.3)) + hash(i)) % 1 + 1) % 1;
        const x = g.x0 + 18 + hash(i * 7.1 + 2) * (g.x1 - g.x0 - 36) + Math.sin(t * 3 + i) * 4;
        const y = BOT - 10 - ph * (BOT - 10 - g.surfY), r = 3 + 4 * hash(i * 5.3 + 1);
        c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
      }
    });
  }
  function piece(c, x, y, r, col, a) {
    C3.withA(c, a, () => {
      W5.ball(c, x, y, r, col);
      c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.3, r * 0.28, 0, TAU); c.fill();
    });
  }
  function panel(c, a, sym, name, col, rate, ea, eq, note, noteCol) {
    C3.panel(c, 560, 96, 370, 360, { bg: 'rgba(11,26,21,0.78)', a, col });
    T(c, a, name + ' ' + sym, 745, 140, col, 40, 'center', false, 330);
    C3.meterBar(c, 590, 214, 310, 30, rate, COL.green, { a, label: L('反應速率', 'Reaction rate') });
    C3.meterBar(c, 590, 292, 310, 30, ea, COL.coral, { a, label: L('活化能', 'Activation energy') });
    T(c, a, eq, 745, 360, COL.white, 24, 'center', true, 330);
    if (note) P(c, a, note, 745, 418, noteCol || COL.yellow, 20, 'center', false, 340);
  }
  /* 鉀／鈉塊：落水（u0 起 0.8 秒）後回傳位置 */
  function dropY(u, u0, fromY, surfY) {
    const q = clamp01((u - u0) / 0.8); return lerp(fromY, surfY - 6, q * q);
  }

  /* ---------- 1 鉀 ---------- */
  function step1(c, s) {
    const k = s.k, u = s.u, t = s.t, tt = Math.max(0, u - 2.1);
    C3.backdrop(c, {});
    const g = glass(c, s, k, 0);
    const landed = u >= 2.1;
    const x = landed ? BCX + 110 * Math.sin(3.4 * tt + 0.4) * Math.cos(0.9 * tt) : BCX - 20;
    const y = landed ? g.surfY - 8 + 3 * Math.sin(tt * 11) : dropY(u, 1.3, 150, g.surfY);
    const run = ease(seg(u, 2.1, 2.8)) * k;
    if (landed) bubbles(c, g, t, 30, run, 1.1);
    if (landed) { C3.flash(c, x, y, clamp01(1 - tt * 2.5), COL.yellow, 50); }
    piece(c, x, y, 12, '#cfd3e8', k);
    if (landed) C3.flame(c, x, y - 8, 46, t, { a: run, outer: 'rgba(160,130,255,0.92)', mid: 'rgba(215,200,255,0.95)', glowCol: KCOL, seed: 1 });
    if (landed) C3.P(c, run, 'H₂↑', BCX - 110, 230, COL.white, 22, 'center', false, 120);
    T(c, k, L('鉀 K', 'K'), BCX, 160, KCOL, 26, 'center', false, 200);
    const rate = ease(seg(u, 2.2, 3.4));
    panel(c, k, 'K', L('鉀', 'Potassium'), KCOL, rate, 0.37 * ease(seg(u, 3.4, 4.4)), '2K + 2H₂O → 2KOH + H₂↑',
      C3.fin(s, 1, 4.6) > 0 ? L('氫氣燒出淡紫色火焰', 'Hydrogen burns lilac') : null, KCOL);
    C3.stamp(c, L('最劇烈！', 'Most violent!'), 745, 66 + 6, COL.coral, seg(u, 6.2, 6.9), k, 28, 300);
    C3.title(c, k, L('鉀入水：最劇烈', 'Potassium in water: violent'));
    C3.caption(c, C3.fin(s, 1, 7.0), L('鉀的活化能最低，常溫碰撞一次就夠，反應最快、放熱最多', 'K has the lowest Ea: room-temperature collisions are enough — fastest and hottest'), COL.yellow, 504);
  }
  /* ---------- 2 鈉 ---------- */
  function step2(c, s) {
    const k = s.k, u = s.u, t = s.t, tt = Math.max(0, u - 2.1);
    C3.backdrop(c, {});
    const pink = ease(seg(u, 3.4, 8.0));
    const g = glass(c, s, k, pink);
    const landed = u >= 2.1;
    const x = landed ? BCX + 75 * Math.sin(0.9 * tt + 0.3) : BCX + 10;
    const y = landed ? g.surfY - 8 + 2 * Math.sin(tt * 6) : dropY(u, 1.3, 150, g.surfY);
    const run = ease(seg(u, 2.1, 2.8)) * k;
    if (landed) bubbles(c, g, t, 12, run, 0.6);
    if (landed) C3.flash(c, x, y, clamp01(1 - tt * 3), COL.yellow, 36);
    piece(c, x, y, lerp(12, 9, ease(seg(u, 2.2, 3.0))), '#e6e9ee', k);
    T(c, k, L('鈉 Na', 'Na'), BCX, 160, NACOL, 26, 'center', false, 200);
    if (landed) C3.P(c, run, L('嘶嘶…', 'fizz…'), BCX - 100, 232, COL.white, 22, 'center', false, 140);
    const rate = 0.55 * ease(seg(u, 2.2, 3.6));
    panel(c, k, 'Na', L('鈉', 'Sodium'), NACOL, rate, 0.63 * ease(seg(u, 3.6, 4.6)), '2Na + 2H₂O → 2NaOH + H₂↑',
      C3.fin(s, 2, 5.0) > 0 ? L('酚酞變粉紅：生成 NaOH', 'Phenolphthalein turns pink: NaOH') : null, '#ff7fb0');
    C3.stamp(c, L('比鉀溫和', 'Gentler than K'), 745, 72, COL.yellow, seg(u, 7.0, 7.7), k, 28, 320);
    C3.title(c, k, L('鈉入水：嘶嘶冒氣', 'Sodium in water: fizzing'));
    C3.caption(c, C3.fin(s, 2, 7.6), L('鈉的活化能比鉀高一點，反應較慢，鈉球在水面慢慢跑', 'Na has a slightly higher Ea: slower, the sodium ball glides along the surface'), COL.yellow, 504);
  }
  /* ---------- 3 金 ---------- */
  const TICKS = [['1 小時', '1 hour'], ['1 天', '1 day'], ['1 個月', '1 month'], ['1 年', '1 year'], ['100 年', '100 years']];
  function step3(c, s) {
    const k = s.k, u = s.u;
    C3.backdrop(c, {});
    const g = glass(c, s, k, 0);
    const q = clamp01((u - 1.3) / 2.2), sink = ease(q);
    const gx = BCX - 10 + 14 * Math.sin(q * 5) * (1 - q), gy = u < 1.3 ? 150 : lerp(150, BOT - 24, sink);
    piece(c, gx, u < 1.3 ? 150 : (q < 1 ? gy : BOT - 24), 15, AUCOL, k);
    T(c, k, L('金 Au', 'Au'), BCX, 160, AUCOL, 26, 'center', false, 200);
    const ti = Math.min(TICKS.length - 1, Math.max(0, Math.floor((u - 4.0) / 1.0)));
    const tOn = C3.fin(s, 3, 4.0);
    if (tOn > 0) {
      C3.P(c, tOn, L('放了 ' + TICKS[ti][0], 'After ' + TICKS[ti][1]), BCX, 250, COL.white, 24, 'center', false, 260);
      C3.cross(c, BCX + 112, 320, 26, seg(u, 4.4, 5.0));
    }
    const rate = 0;
    panel(c, k, 'Au', L('金', 'Gold'), AUCOL, rate, 0.97 * ease(seg(u, 2.8, 4.0)), 'Au + H₂O → ✗',
      C3.fin(s, 3, 5.0) > 0 ? L('沒有氣泡、沒有變化', 'No bubbles, no change') : null, COL.dim);
    C3.stamp(c, L('完全沒反應', 'No reaction'), 745, 72, COL.coral, seg(u, 7.0, 7.7), k, 28, 320);
    C3.title(c, k, L('金入水：沒反應', 'Gold in water: nothing'));
    C3.caption(c, C3.fin(s, 3, 7.6), L('金的活化能太高，常溫的碰撞能量根本不夠，再久也不會反應', 'Au\'s Ea is far too high: room-temperature collisions never have enough energy'), COL.yellow, 504);
  }
  /* ---------- 4 活化能山丘 ---------- */
  const G = C3.graph(120, 120, 840, 430, 1, 1);
  const HK = { K: 0.52, Na: 0.68, Au: 0.88 };
  function hill(peak) {
    return tau => lerp(0.30, 0.18, tau * tau * (3 - 2 * tau)) + (peak - 0.24) * Math.exp(-Math.pow((tau - 0.5) / 0.18, 2));
  }
  function onCurve(f, tau, r) { return { x: G.X(tau), y: G.Y(f(tau)) - r - 2 }; }
  function step4(c, s) {
    const k = s.k, u = s.u;
    C3.backdrop(c, {});
    C3.graphAxes(c, G, { a: k, yLabel: L('能量', 'Energy'), xLabel: L('反應進行', 'Progress'), size: 22 });
    const defs = [['K', KCOL, 0.6, L('鉀 K：Ea 最低', 'K: lowest Ea')], ['Na', NACOL, 1.6, L('鈉 Na：Ea 中', 'Na: medium Ea')], ['Au', AUCOL, 2.6, L('金 Au：Ea 最高', 'Au: highest Ea')]];
    defs.forEach(([key, col, t0, lab]) => {
      const f = hill(HK[key]), p = ease(seg(u, t0, t0 + 1.0));
      C3.plotCurve(c, G, f, 0, p, col, { a: k, lw: 5, glow: 6 });
      const pa = ease(seg(u, t0 + 0.8, t0 + 1.3));
      C3.withA(c, pa * k, () => { c.setLineDash([5, 5]); c.strokeStyle = W5.rgba(col, 0.7); c.lineWidth = 2; c.beginPath(); c.moveTo(G.X(0.5) + 14, G.Y(HK[key])); c.lineTo(652, G.Y(HK[key])); c.stroke(); c.setLineDash([]); });
      P(c, pa * k, lab, 660, G.Y(HK[key]), col, 20, 'left', false, 200);
    });
    /* 反應物虛線：常溫下多數分子的位置 */
    C3.withA(c, k * ease(seg(u, 3.4, 4.0)), () => {
      c.setLineDash([6, 5]); c.strokeStyle = 'rgba(246,243,234,0.45)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(G.X(0), G.Y(0.30)); c.lineTo(G.X(0.28), G.Y(0.30)); c.stroke(); c.setLineDash([]);
    });
    T(c, k * ease(seg(u, 3.4, 4.0)), L('反應物', 'Reactants'), G.X(0.06), G.Y(0.30) + 26, COL.dim, 20, 'left', false, 140);
    /* 三顆小球 */
    const fK = hill(HK.K), fN = hill(HK.Na), fA = hill(HK.Au);
    const tK = ease(seg(u, 4.2, 5.4)), tN = 0.88 * ease(seg(u, 5.2, 7.2));
    const pA = seg(u, 7.0, 9.2), tA = pA < 0.5 ? 0.36 * ease(pA * 2) : 0.36 * (1 - ease((pA - 0.5) * 2));
    const bs = [[fK, tK, KCOL, 4.2], [fN, tN, NACOL, 5.2], [fA, tA, AUCOL, 7.0]];
    bs.forEach(([f, tau, col, t0]) => {
      const a = k * ease(seg(u, t0 - 0.4, t0));
      if (a <= 0.02) return;
      const p = onCurve(f, tau, 11);
      C3.withA(c, a, () => { W5.glow(c, p.x, p.y, 28, col, 0.45); W5.ball(c, p.x, p.y, 11, col); });
    });
    C3.withA(c, k * ease(seg(u, 5.4, 5.9)), () => { W5.label(c, '✓', G.X(1), G.Y(fK(1)) - 40, COL.green, 30, 'center', true); });
    C3.withA(c, k * ease(seg(u, 7.2, 7.7)), () => { W5.label(c, '✓', G.X(0.88), G.Y(fN(0.88)) - 40, COL.green, 30, 'center', true); });
    C3.cross(c, G.X(0.12), G.Y(0.30) - 52, 20, seg(u, 8.8, 9.3));
    C3.stamp(c, L('Ea 越低 → 越快', 'Lower Ea → faster'), 280, 150, COL.yellow, seg(u, 8.0, 8.7), k, 24, 270);
    C3.title(c, k, L('活化能的高低', 'How high is the Ea hill?'));
    C3.caption(c, C3.fin(s, 4, 5.0), L('山丘越矮，越多碰撞翻得過去：K 輕鬆、Na 較費力、Au 幾乎爬不上去', 'The lower the hill, the more collisions get over: K easy, Na harder, Au almost never'), COL.yellow, 504);
  }

  W5.register('nature', {
    canvas: 'cvs-nature',
    steps: [10, 10, 10, 10],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
