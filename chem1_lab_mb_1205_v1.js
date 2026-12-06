/* ==================================================================
   chem1_lab_mb_1205_v1.js ｜ Tab 4「動能分布曲線」（資優加強）動手做：溫度拉桿
   依賴：chem3_common_1203_v1.js（C3）、chem3_labkit_1203_v1.js（C3Lab.make）。key=mb、tab=tab4。
   模型與動畫 chem1_dist 相同：f(E,T)＝2/√π·(kT)^(−3/2)·√E·e^(−E/kT)，Ea＝3.0 kcal/mol，R＝1.987×10⁻³ kcal/(mol·K)；
     E ≥ Ea 的面積比例＝erfc(√x)＋2√(x/π)·e^(−x)，x＝Ea/kT。0°C 的曲線留成虛線比較。
   版面：h2 → 小標 → 畫布 → 結果框 → 說明小字 → 操作鈕與滑桿（AGENTS 3.5）。
   【示意／簡化（黃區）】① 縱軸（峰高）為示意，不標數值；② 氣體分子動能分布模型，Ea＝3.0 kcal/mol 為課本簡報例子；
     ③ 曲線隨滑桿平滑追趕（顯示值 S.shown 以固定速率向目標靠近）；④ 無任何隨機。
   ================================================================== */
(function () {
  'use strict';
  if (typeof C3Lab === 'undefined' || typeof C3 === 'undefined' || typeof W5 === 'undefined') return;
  const T = C3Lab.T, COL = C3.COL, lerp = W5.lerp;
  const EA = 3.0, RG = 1.987e-3, EMAX = 8;
  function erfc(x) { const t = 1 / (1 + 0.3275911 * x), y = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))); return y * Math.exp(-x * x); }
  const kT = Tc => RG * (Tc + 273.15);
  const fE = (E, Tc) => { const k = kT(Tc); return 2 / Math.sqrt(Math.PI) * Math.pow(k, -1.5) * Math.sqrt(E) * Math.exp(-E / k); };
  const frac = Tc => { const x = EA / kT(Tc); return erfc(Math.sqrt(x)) + 2 * Math.sqrt(x / Math.PI) * Math.exp(-x); };
  const X0 = 90, X1 = 610, Y0 = 408, Y1 = 120, PEAK = fE(kT(0) / 2, 0) * 1.08;
  const dx = E => lerp(X0, X1, E / EMAX), dy = f => lerp(Y0, Y1, f / PEAK), ex = dx(EA);

  /* 滑桿直接畫在圖正下方（畫布內），學生拖曳即可；0～200°C，每 5°C 一格 */
  const SL = { x0: 170, x1: 580, y: 488, r: 16, tmax: 200 };
  const slX = Tc => lerp(SL.x0, SL.x1, Tc / SL.tmax);
  const slT = x => Math.max(0, Math.min(SL.tmax, Math.round((x - SL.x0) / (SL.x1 - SL.x0) * SL.tmax / 5) * 5));
  function init() { return { T: 25, shown: 25, tt: 0, drag: false }; }

  C3Lab.make({
    key: 'mb', tab: 'tab4',
    titleZh: '動手做：動能分布曲線', titleEn: 'Hands-on: Kinetic-Energy Distribution',
    subZh: '拖曳圖下方的溫度滑桿，看曲線怎麼變，以及活化能右邊的橘色面積（能反應的分子）怎麼長大。',
    subEn: 'Drag the temperature slider under the graph. Watch the curve change and the orange area beyond Ea (molecules that can react) grow.',
    tipZh: '拖曳圖下方的滑桿改溫度。藍色虛線是 0°C 的曲線，粉紅實線是目前溫度。活化能 Ea ＝ 3.0 kcal/mol（課本簡報的例子）。',
    tipEn: 'Drag the slider under the graph. The blue dashed curve is 0°C, the pink solid one is the current temperature. Ea = 3.0 kcal/mol (the textbook slides\' example).',
    init,
    touchNone: true,
    controls() { return []; },
    pointer(S, type, x, y) {
      if (type === 'down') { if (Math.abs(y - SL.y) <= 30 && x >= SL.x0 - 30 && x <= SL.x1 + 30) { S.drag = true; S.T = slT(x); } return; }
      if (type === 'move') { if (S.drag) S.T = slT(x); return; }
      S.drag = false;
    },
    step(S, dt) {
      S.tt += dt;
      const d = S.T - S.shown, m = Math.max(Math.abs(d) * Math.min(1, dt * 6), 0);
      if (Math.abs(d) < 0.05) { S.shown = S.T; return false; }
      S.shown += Math.sign(d) * Math.min(Math.abs(d), Math.max(m, 40 * dt)); return true;
    },
    result(S) {
      const f = frac(S.T) * 100, r = frac(S.T) / frac(0), f0 = frac(0) * 100;
      return `<div>${T(`升溫時曲線<b>變矮、變寬、往右移</b>，曲線下的總面積（分子總數）不變；但活化能右邊的橘色面積從 0°C 的 ${f0.toFixed(1)}% 變成 <b>${f.toFixed(1)}%</b>，約 <b>${r.toFixed(1)} 倍</b>——能發生有效碰撞的分子暴增，所以反應變快。`,
        `Heating makes the curve <b>lower, wider and shifted right</b>; the total area (number of molecules) stays the same, but the orange area beyond Ea grows from ${f0.toFixed(1)}% at 0°C to <b>${f.toFixed(1)}%</b> — about <b>${r.toFixed(1)}×</b>. Far more molecules can collide effectively, so the reaction speeds up.`)}</div>`;
    },
    snapshot(S) { return { T: S.T, shown: +S.shown.toFixed(1), pct: +(frac(S.T) * 100).toFixed(2) }; },
    draw(c, S) {
      const Tc = S.shown;
      C3.backdrop(c, {});
      const curve = TT => { c.beginPath(); for (let i = 0; i <= 240; i++) { const E = EMAX * i / 240, x = dx(E), y = dy(fE(E, TT)); i ? c.lineTo(x, y) : c.moveTo(x, y); } };
      c.save(); c.beginPath(); c.moveTo(ex, Y0); for (let i = 0; i <= 160; i++) { const E = EA + (EMAX - EA) * i / 160; c.lineTo(dx(E), dy(fE(E, Tc))); } c.lineTo(X1, Y0); c.closePath();
      c.fillStyle = 'rgba(255,128,64,0.45)'; c.fill(); c.restore();
      c.save(); c.setLineDash([7, 6]); c.strokeStyle = 'rgba(143,233,255,0.75)'; c.lineWidth = 3; curve(0); c.stroke(); c.restore();
      c.strokeStyle = '#ff9ed2'; c.lineWidth = 5; curve(Tc); c.stroke();
      c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(X0, Y0); c.lineTo(X1 + 10, Y0); c.moveTo(X0, Y0); c.lineTo(X0, Y1 - 20); c.stroke();
      c.save(); c.setLineDash([6, 5]); c.strokeStyle = COL.yellow; c.lineWidth = 3; c.beginPath(); c.moveTo(ex, Y1 - 20); c.lineTo(ex, Y0); c.stroke(); c.restore();
      C3.P(c, 1, T('活化能 Ea', 'Ea threshold'), ex + 12, Y1 - 4, COL.yellow, 22, 'left', false, 200);
      C3.T(c, 1, T('分子數', 'Molecules'), X0 + 6, Y1 - 44, COL.dim, 22, 'left', false, 150);
      C3.T(c, 1, T('動能 →', 'Kinetic energy →'), (X0 + X1) / 2, Y0 + 40, COL.dim, 22, 'center', false, 300);
      C3.T(c, 1, T('┄ 虛線：0°C', '┄ dashed: 0°C'), X1 - 10, 76, '#8fe9ff', 22, 'right', false, 260);
      C3.T(c, 1, T(`── 實線：${Math.round(Tc)}°C`, `── solid: ${Math.round(Tc)}°C`), X1 - 10, 106, '#ff9ed2', 22, 'right', false, 260);
      /* 畫布內的溫度滑桿 */
      c.save();
      c.strokeStyle = 'rgba(246,243,234,0.28)'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(SL.x0, SL.y); c.lineTo(SL.x1, SL.y); c.stroke();
      c.strokeStyle = '#ff9ed2'; c.lineWidth = 10; c.beginPath(); c.moveTo(SL.x0, SL.y); c.lineTo(slX(Tc), SL.y); c.stroke();
      c.fillStyle = 'rgba(246,243,234,0.6)'; for (const v of [0, 100, 200]) c.fillRect(slX(v) - 1, SL.y + 14, 2, 8);
      c.restore();
      C3.T(c, 1, T('溫度', 'Temp.'), SL.x0 - 52, SL.y + 8, COL.dim, 22, 'center', false, 90);
      for (const v of [0, 100, 200]) C3.T(c, 1, v + '°C', slX(v), SL.y + 40, COL.dim, 22, 'center', true, 90);
      W5.glow(c, slX(S.T), SL.y, 26, '#4dd2ff', S.drag ? 0.7 : 0.35);
      c.fillStyle = '#4dd2ff'; c.strokeStyle = '#0b1a15'; c.lineWidth = 4; c.beginPath(); c.arc(slX(S.T), SL.y, SL.r, 0, Math.PI * 2); c.fill(); c.stroke();
      const px = 650, pw = 290, f = frac(Tc), f0 = frac(0);
      C3.panel(c, px, 60, pw, 440, { bg: 'rgba(13,32,26,0.9)' });
      C3.T(c, 1, Math.round(Tc) + '°C', px + pw / 2, 112, '#ff9ed2', 44, 'center', true, pw - 20);
      C3.T(c, 1, T('能跨越活化能的分子', 'Molecules above Ea'), px + pw / 2, 176, '#cfdad5', 22, 'center', false, pw - 20);
      C3.T(c, 1, (f * 100).toFixed(1) + '%', px + pw / 2, 234, '#ffb070', 44, 'center', true, pw - 20);
      C3.meterBar(c, px + 24, 262, pw - 48, 20, Math.min(1, f / 0.12), '#ff8040', {});
      C3.T(c, 1, T('是 0°C 時的', 'Compared with 0°C'), px + pw / 2, 350, '#cfdad5', 22, 'center', false, pw - 20);
      C3.T(c, 1, (f / f0).toFixed(1) + T(' 倍', ' ×'), px + pw / 2, 416, '#4ade80', 42, 'center', true, pw - 20);
    }
  });
})();
