/* ==================================================================
   chem1_cross_1205_v1.js ｜ 硫代硫酸鈉遮蔽十字實驗（cvs-cross，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。
   左：錐形瓶側面（0.5 M Na₂S₂O₃ 10 mL＋水 40 mL，30°C）；中：從瓶口往下看的圓形視野，白紙上有黑十字；右：計時與紀錄面板。
   四步（steps [10,10,10,10]）：
     1 瓶底放十字 — 錐形瓶放在畫有十字的白紙上，溶液透明；從瓶口往下看十字清清楚楚
     2 倒入鹽酸，開始計時 — 滴管垂直在瓶口正上方滴入 3 M 鹽酸 5 mL（液滴垂直落下），停錶開始走
     3 黃色硫慢慢出現 — 瓶中出現黃色細小固體硫（溶液本身不變色，是越來越混濁），慢慢往下沉；往下看十字越來越淡；停錶 0→15.0 s
     4 十字消失：記時間 t — 十字完全看不見，停錶定格 15.0 s，記錄 30°C：t＝15 s，速率 ∝ 1/t≈0.067
   【示意／簡化（黃區）】① 15 s 沿用原動手做的設定（30°C 遮住十字 15 s）；畫面以 10 秒壓縮演示，停錶讀數依進度顯示 0→15.0 s；
     ② 黃色硫粒子的數量與位置、沉澱厚度是示意（確定性雜湊，不用亂數）；③ 反應也會放出 SO₂，畫面未畫，請在通風處做（頁面文字有提醒）；
     ④ 不畫手；draw 為時間純函式。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const FX = 170, FB = 440, FW = 200, FH = 220, LEVEL = 0.65;
  const VX = 480, VY = 300, VR = 120;
  const NEED = 15;

  function flask(c, s, a, p, settle) {
    const g = C3.flask(c, FX, FB, FW, FH, { a, level: LEVEL, liq: 'rgba(190,228,250,0.24)', t: s.t });
    /* 紙＋十字（側面看只是一條線） */
    C3.withA(c, a, () => {
      c.fillStyle = '#f2f1ea'; c.beginPath(); c.moveTo(FX - 130, FB + 22); c.lineTo(FX + 130, FB + 22); c.lineTo(FX + 112, FB + 2); c.lineTo(FX - 112, FB + 2); c.closePath(); c.fill();
      c.strokeStyle = '#2a2f2e'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(FX - 44, FB + 12); c.lineTo(FX + 44, FB + 12); c.stroke();
    });
    if (p > 0) {
      c.save(); c.globalAlpha *= a; C3.flaskPath(c, FX, FB, FW, FH); c.clip();
      /* 混濁 */
      const haze = 0.32 * p * (1 - 0.8 * settle);
      c.fillStyle = 'rgba(246,238,196,' + haze.toFixed(3) + ')'; c.fillRect(FX - 110, g.surfY, 220, FB - g.surfY);
      /* 懸浮的黃色硫粒 */
      const NP = 70;
      for (let j = 0; j < NP; j++) {
        const born = j / NP; if (p < born * 0.9) continue;
        const age = clamp01((p - born * 0.9) / 0.35), fall = ease(clamp01(age * 0.9 + settle * 0.6));
        const sedTop = FB - 4 - 14 * clamp01(p * 1.1);
        const x = FX + (hash(j * 3.1 + 1) * 2 - 1) * 78 + Math.sin(s.t * 1.6 + j) * 2, y = lerp(g.surfY + 8 + hash(j * 5.3 + 2) * 40, sedTop - 3, fall);
        c.globalAlpha = a * 0.8 * (1 - 0.0 * settle); c.fillStyle = '#f2d64b'; c.beginPath(); c.arc(x, y, 1.6 + 1.6 * hash(j * 7.7 + 3), 0, TAU); c.fill();
      }
      c.globalAlpha = a;
      /* 瓶底沉澱 */
      const sed = 14 * clamp01(p * 1.1);
      c.fillStyle = '#e9c93a'; c.beginPath(); c.moveTo(FX - 110, FB);
      for (let q = 0; q <= 30; q++) { const x = FX - 100 + q * 6.7; c.lineTo(x, FB - 4 - sed + Math.sin(q * 1.7) * 1.2 + (Math.abs(x - FX) / 100) * sed * 0.3); }
      c.lineTo(FX + 110, FB); c.closePath(); c.fill();
      c.restore();
    }
    return g;
  }
  function view(c, a, p, done) {
    C3.withA(c, a, () => {
      c.fillStyle = '#f5f4ee'; c.fillRect(VX - VR - 10, VY - VR - 10, 2 * VR + 20, 2 * VR + 20);
      c.strokeStyle = '#1b1f20'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(VX - 72, VY); c.lineTo(VX + 72, VY); c.moveTo(VX, VY - 72); c.lineTo(VX, VY + 72); c.stroke();
      if (p > 0) {
        const o = done ? 1 : Math.min(1, Math.pow(p, 1.4));
        const gr = c.createRadialGradient(VX, VY, 0, VX, VY, VR); gr.addColorStop(0, 'rgba(246,236,168,' + o.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(236,222,128,' + o.toFixed(3) + ')');
        c.fillStyle = gr; c.beginPath(); c.arc(VX, VY, VR, 0, TAU); c.fill();
        c.fillStyle = '#ffe066';
        for (let j = 0; j < 150; j++) {
          const born = j / 150 * 0.9; if (p < born) continue;
          const an = hash(j * 2.9 + 1) * TAU, r = Math.sqrt(hash(j * 4.7 + 2)) * (VR - 6), al = clamp01((p - born) / 0.12) * 0.85 * (1 - p * 0.4);
          c.globalAlpha = a * al; c.beginPath(); c.arc(VX + r * Math.cos(an), VY + r * Math.sin(an), 1.6 + 3 * hash(j * 6.1 + 3), 0, TAU); c.fill();
        }
        c.globalAlpha = a;
      }
      c.strokeStyle = 'rgba(160,170,170,0.7)'; c.lineWidth = 2.5; c.beginPath(); c.arc(VX, VY, VR, 0, TAU); c.stroke(); c.beginPath(); c.arc(VX, VY, 38, 0, TAU); c.stroke();
    });
    T(c, a, L('從瓶口往下看', 'Looking down into the flask'), VX, VY - VR - 28, COL.dim, 22, 'center', false, 320);
  }
  function panel(c, a, lines) {
    C3.panel(c, 650, 96, 280, 344, { bg: 'rgba(11,26,21,0.78)', a });
    lines.forEach(l => { if (l) T(c, a * (l.a == null ? 1 : l.a), l.t, 790, l.y, l.col || COL.white, l.size || 22, 'center', !!l.mono, 250); });
  }
  const sw = (s0, col, on) => ({ t: s0.toFixed(1) + ' s', y: 168, size: 50, mono: true, col: col || COL.dim, a: on == null ? 1 : on });

  /* ---------- 1 ---------- */
  function step1(c, s) {
    const k = s.k, u = s.u;
    C3.backdrop(c, {});
    flask(c, s, k, 0, 0); view(c, k, 0, false);
    C3.P(c, C3.fin(s, 1, 1.0), L('30°C', '30°C'), FX + 128, 250, COL.coral, 22, 'center', true, 100);
    panel(c, k, [
      sw(0, COL.dim),
      { t: L('瓶中的溶液', 'In the flask'), y: 232, col: COL.dim, size: 20, a: C3.fin(s, 1, 2.0) },
      { t: L('0.5 M Na₂S₂O₃ 10 mL', '0.5 M Na₂S₂O₃ 10 mL'), y: 272, col: COL.white, mono: true, a: C3.fin(s, 1, 2.4) },
      { t: L('＋ 水 40 mL', '+ water 40 mL'), y: 312, col: COL.white, a: C3.fin(s, 1, 2.8) },
      { t: L('溶液透明，十字看得清楚', 'Clear liquid: cross fully visible'), y: 372, col: COL.yellow, size: 20, a: C3.fin(s, 1, 4.4) }
    ]);
    C3.title(c, k, L('瓶底放十字', 'A cross under the flask'));
    C3.caption(c, C3.fin(s, 1, 6.0), L('每次都遮住同樣的十字，才能公平比較不同溫度的快慢', 'Hiding the same cross every time makes the comparison fair'), COL.yellow, 504);
  }
  /* ---------- 2 ---------- */
  function step2(c, s) {
    const k = s.k, u = s.u, DX = FX, TIPY = 176;
    C3.backdrop(c, {});
    flask(c, s, k, 0, 0); view(c, k, 0, false);
    const da = ease(seg(u, 0.4, 1.2)) * (1 - ease(seg(u, 5.2, 5.9)));
    const sq = ease(seg(u, 1.4, 1.9)) * (1 - ease(seg(u, 3.2, 3.6)));
    C3.dropper(c, DX, TIPY, { a: k * da, len: 70, fill: lerp(0.7, 0.35, seg(u, 1.6, 3.4)), liq: 'rgba(200,225,255,0.85)', squeeze: sq });
    for (let q = 0; q < 3; q++) {
      const t0 = 1.7 + q * 0.5, k2 = seg(u, t0, t0 + 0.55); if (k2 <= 0 || k2 >= 1) continue;
      C3.drop(c, DX, C3.dripY(k2, TIPY + 8, FB - FH * 0.65 * 0.9 + 40), 6, 'rgba(200,225,255,0.95)', k);
    }
    P(c, ease(seg(u, 0.8, 1.4)) * k, L('鹽酸 3 M', '3 M HCl'), DX + 34, 112, COL.white, 22, 'left', false, 150);
    const start = ease(seg(u, 3.4, 3.9));
    C3.flash(c, 790, 168, clamp01(1 - seg(u, 3.4, 4.2)) * k, COL.yellow, 50);
    panel(c, k, [
      sw(0, start > 0.5 ? COL.green : COL.dim),
      { t: L('加入 3 M 鹽酸 5 mL', 'Add 3 M HCl, 5 mL'), y: 232, col: COL.dim, size: 20, a: C3.fin(s, 2, 1.0) },
      { t: 'Na₂S₂O₃ + 2HCl', y: 276, col: COL.white, mono: true, size: 22, a: C3.fin(s, 2, 1.4) },
      { t: L('▶ 開始計時！', '▶ Start timing!'), y: 340, col: COL.green, size: 28, a: start },
      { t: L('並且從瓶口往下看十字', 'and watch the cross from above'), y: 390, col: COL.dim, size: 20, a: start }
    ]);
    C3.title(c, k, L('倒入鹽酸，開始計時', 'Add the acid and start timing'));
    C3.caption(c, C3.fin(s, 2, 5.6), L('滴管垂直在瓶口上方，加入鹽酸的一瞬間按下停錶', 'Add the acid from directly above the neck and press the stopwatch at that moment'), COL.yellow, 504);
  }
  /* ---------- 3 ---------- */
  function step3(c, s) {
    const k = s.k, u = s.u, p = seg(u, 0.8, 8.2), tt = NEED * p;
    C3.backdrop(c, {});
    flask(c, s, k, p, 0); view(c, k, p, false);
    panel(c, k, [
      sw(tt, COL.green),
      { t: L('生成黃色固體硫', 'Yellow solid sulfur forms'), y: 232, col: COL.yellow, size: 22, a: C3.fin(s, 3, 1.4) },
      { t: L('溶液越來越混濁', 'The liquid grows cloudy'), y: 276, col: COL.white, size: 22, a: C3.fin(s, 3, 2.4) },
      { t: L('十字越來越淡……', 'The cross fades…'), y: 320, col: COL.white, size: 22, a: C3.fin(s, 3, 3.6) },
      { t: 'S↓', y: 378, col: COL.yellow, size: 36, mono: true, a: C3.fin(s, 3, 1.4) }
    ]);
    C3.title(c, k, L('黃色硫慢慢出現', 'Yellow sulfur slowly appears'));
    C3.caption(c, C3.fin(s, 3, 7.0), L('硫是黃色的固體小顆粒，不是溶液變色；越多硫，十字越看不見', 'Sulfur is tiny yellow solid particles, not a dye; the more sulfur, the harder to see the cross'), COL.yellow, 504);
  }
  /* ---------- 4 ---------- */
  function step4(c, s) {
    const k = s.k, u = s.u, settle = ease(seg(u, 2.0, 7.0));
    C3.backdrop(c, {});
    flask(c, s, k, 1, settle); view(c, k, 1, true);
    const fl = clamp01(1 - seg(u, 0, 1.0));
    C3.flash(c, VX, VY, fl * k, COL.yellow, 80);
    panel(c, k, [
      sw(NEED, COL.coral),
      { t: L('十字完全看不見！', 'Cross completely hidden!'), y: 232, col: COL.coral, size: 22, a: C3.fin(s, 4, 0.6) },
      { t: L('30°C：t ＝ 15 s', '30°C: t = 15 s'), y: 290, col: COL.white, mono: true, size: 24, a: C3.fin(s, 4, 2.0) },
      { t: L('速率 ∝ 1/t ≈ 0.067', 'rate ∝ 1/t ≈ 0.067'), y: 340, col: COL.yellow, mono: true, size: 22, a: C3.fin(s, 4, 3.4) },
      { t: L('換一個溫度再做一次', 'Repeat at another temperature'), y: 396, col: COL.dim, size: 20, a: C3.fin(s, 4, 5.0) }
    ]);
    C3.stamp(c, L('t ＝ 15 s', 't = 15 s'), VX, 108, COL.coral, seg(u, 1.0, 1.7), k, 30, 240);
    C3.title(c, k, L('十字消失：記時間 t', 'Cross gone: record the time t'));
    C3.caption(c, C3.fin(s, 4, 6.4), L('十字剛好完全看不見的時候停錶，這個時間就是 t', 'Stop the watch the moment the cross is fully hidden — that time is t'), COL.yellow, 504);
  }

  W5.register('cross', {
    canvas: 'cvs-cross',
    steps: [10, 10, 10, 10],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
