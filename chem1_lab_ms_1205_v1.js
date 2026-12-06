/* ==================================================================
   chem1_lab_ms_1205_v1.js ｜ Tab 1 動手做：量反應速率（鎂帶＋稀鹽酸，注射筒量氫氣、碼錶量時間）
   依賴：chem3_common_1203_v1.js（C3）、chem3_labkit_1203_v1.js（C3Lab.make）。key=ms、tab=tab1。
   版面：h2 → 小標 → 畫布 → 結果框 → 說明小字 → 操作鈕（AGENTS 3.5）；不畫手、不用輸入框。
   模型沿用原動手做（舊版 msV）：V(t)＝60·(1−e^(−t/14)) mL，模擬 0～60 s，真實 1 秒＝模擬 4 秒；
     平均速率 ＝ ΔV ÷ Δt：0～10 s ＝ 3.06 mL/s；40～50 s ＝ 0.18 mL/s。
   流程：按「▶ 放入鎂帶，開始計時」→ 走到 10 s 以後可按「算前 10 秒」，走到 50 s 以後可按「算 40～50 秒」→ 比較兩段速率。
   【示意／簡化（黃區）】① 60 mL 與時間常數 14 s 為示意；② 氣泡與導管光點只是外觀；③ 隨機氣泡改用確定性雜湊，不用 Math.random。
   ================================================================== */
(function () {
  'use strict';
  if (typeof C3Lab === 'undefined' || typeof C3 === 'undefined' || typeof W5 === 'undefined') return;
  const T = C3Lab.T, COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, hash = W5.hash, TAU = Math.PI * 2;
  const VMAX = 60, TAUK = 14, TMAX = 60, SPD = 4;
  const V = t => VMAX * (1 - Math.exp(-t / TAUK));
  const RATE = t => (VMAX / TAUK) * Math.exp(-t / TAUK);
  const G = C3.graph(662, 160, 910, 410, TMAX, 70);
    const H2COL = '#ffe066';

  function init() { return { run: false, t: 0, seg: null, tt: 0 }; }
  const reset = S => { S.run = false; S.t = 0; S.seg = null; };
  const toggle = S => { if (S.t >= TMAX) reset(S); S.run = !S.run; };

  C3Lab.make({
    key: 'ms', tab: 'tab1',
    titleZh: '動手做：量反應速率', titleEn: 'Hands-on: Measure a Reaction Rate',
    subZh: '鎂帶放進稀鹽酸，氫氣進入注射筒。用碼錶量時間、用注射筒量體積，再算平均速率。',
    subEn: 'Mg ribbon in dilute HCl; the hydrogen goes into a gas syringe. Time it, read the volume, then work out the average rate.',
    tipZh: '平均速率 ＝ 生成物增加的量 ÷ 時間。模擬時間：真實 1 秒 ＝ 4 秒，共 60 秒。',
    tipEn: 'Average rate = amount of product ÷ time. Simulated time: 1 real second = 4 s, 60 s in all.',
    init,
    controls(S) {
      const goZh = S.run ? '⏸ 暫停' : S.t >= TMAX ? '▶ 再做一次' : S.t > 0 ? '▶ 繼續' : '▶ 放入鎂帶，開始計時';
      const goEn = S.run ? '⏸ Pause' : S.t >= TMAX ? '▶ Run again' : S.t > 0 ? '▶ Continue' : '▶ Drop in the Mg, start timing';
      return [{
        kind: 'buttons', items: [
          { id: 'go', cls: 'green', zh: goZh, en: goEn, active: () => S.run, on: () => toggle(S) },
          { id: 'a', cls: 'teal', zh: '算前 10 秒', en: 'Rate, first 10 s', active: () => S.seg === 'a', disabled: () => S.t < 10, on: () => { S.seg = 'a'; } },
          { id: 'b', cls: 'teal', zh: '算 40～50 秒', en: 'Rate, 40–50 s', active: () => S.seg === 'b', disabled: () => S.t < 50, on: () => { S.seg = 'b'; } },
          { id: 'reset', cls: 'coral', zh: '⟲ 重來', en: '⟲ Restart', on: () => reset(S) }
        ]
      }];
    },
    step(S, dt) {
      S.tt += dt;
      if (S.run) { S.t = Math.min(TMAX, S.t + dt * SPD); if (S.t >= TMAX) S.run = false; }
      return S.run;
    },
    result(S) {
      const va = V(10) / 10, vb = (V(50) - V(40)) / 10;
      if (S.seg === 'b') return `<div>${T('剛開始 ', 'At first ')}<span class="lw-y">${va.toFixed(2)} mL/s</span>${T('，後來只剩 ', ', later only ')}<span class="lw-y">${vb.toFixed(2)} mL/s</span>${T('：<b>反應物越來越少，反應就越來越慢</b>，曲線也越來越平。', ': <b>the reactant is used up, so the reaction keeps slowing down</b> and the curve flattens.')}</div>`;
      if (S.seg === 'a') return `<div>${T('前 10 秒生成 ', 'In the first 10 s, ')}<span class="lw-y">${V(10).toFixed(1)} mL</span>${T(' 氫氣，平均速率 ＝ ', ' of H₂ forms; average rate = ')}<span class="lw-y">${V(10).toFixed(1)} mL ÷ 10 s ＝ ${va.toFixed(2)} mL/s</span>${T('。', '.')}</div>`;
      if (S.t >= TMAX) return `<div>${T('做完了！按「算前 10 秒」和「算 40～50 秒」，比較兩段的速率。', 'Done! Compare the rate over the first 10 s with 40–50 s.')}</div>`;
      return `<div>${T('<b>反應速率 ＝ 生成物增加的量 ÷ 時間</b>。這裡用注射筒量氫氣的體積，碼錶量時間。', '<b>Rate = amount of product formed ÷ time</b>. The syringe measures the H₂ volume and the stopwatch the time.')}</div>`;
    },
    snapshot(S) { return { run: S.run, t: +S.t.toFixed(2), seg: S.seg, V: +V(S.t).toFixed(2) }; },
    draw(c, S) {
      const ts = S.t, t = S.tt;
      const M = window.C1Measure;
      if (!M) return;
      C3.backdrop(c, { bench: M.BENCH });
      const started = S.t > 0 || S.run;
      /* 器材（錐形瓶、鎂帶、氣泡、導管、軟管、注射筒、碼錶、讀數牌）直接用上方動畫的畫法 */
      M.apparatus(c, { t }, ts, { off: 0, drop: 1, bub: started ? 1 : 0, flow: started ? 1 : 0, push: S.run ? 1 : 0 });
      M.stopwatch(c, { t }, ts, {});
      M.readouts(c, { t }, ts, {});
      /* 算速率小卡 */
      C3.panel(c, M.KX0, M.KY0, M.KW, M.KH, { bg: 'rgba(11,26,21,0.9)', col: COL.yellow, lw: 2.4, r: 14 });
      const KC = M.KX0 + M.KW / 2, KT = (str, y, col, size, mono) => C3.T(c, 1, str, KC, y, col || COL.white, size || 22, 'center', mono, M.KW - 18);
      if (S.seg) {
        const t0 = S.seg === 'a' ? 0 : 40, t1 = S.seg === 'a' ? 10 : 50, dv = V(t1) - V(t0);
        KT(T('平均速率', 'Average rate'), 274, COL.yellow);
        KT('ΔV = ' + dv.toFixed(1) + ' mL', 318, H2COL, 22, true);
        KT('Δt = ' + (t1 - t0) + ' s', 352, COL.white, 22, true);
        KT((dv / (t1 - t0)).toFixed(2) + ' mL/s', 396, COL.coral, 26, true);
      } else {
        KT(T('平均速率', 'Average rate'), 274, COL.yellow);
        KT(T('＝ ΔV ÷ Δt', '= ΔV ÷ Δt'), 322, COL.white, 24, true);
        KT(T('跑到 10 s 後', 'After 10 s,'), 372, COL.dim);
        KT(T('按下方按鈕來算', 'tap a button below'), 402, COL.dim);
      }
      /* 圖 */
      C3.panel(c, M.PX, M.PY, M.PW, M.PH, { bg: 'rgba(11,26,21,0.66)' });
      C3.graphAxes(c, G, { yLabel: T('氣體體積 V（mL）', 'Gas volume V (mL)'), yMaxW: 300 });
      C3.T(c, 1, T('時間 t（s）', 'Time t (s)'), G.x1 + 8, G.yAxis - 22, COL.white, 22, 'right', false, 190);
      for (const v of [0, 20, 40, 60]) C3.T(c, 1, String(v), G.X(v), G.yAxis + 22, COL.dim, 20, 'center', true);
      for (const v of [20, 40, 60]) C3.T(c, 1, String(v), G.x0 - 8, G.Y(v), COL.dim, 20, 'right', true);
      if (ts > 0.05) { C3.plotCurve(c, G, V, 0, ts, COL.yellow, { lw: 5, glow: 7 }); W5.glow(c, G.X(ts), G.Y(V(ts)), 20, COL.yellow, 0.7); W5.ball(c, G.X(ts), G.Y(V(ts)), 7, COL.yellow); }
      const tri = (t0, t1, col, lab, below) => {
        const x0 = G.X(t0), x1 = G.X(t1), y0 = G.Y(V(t0)), y1 = G.Y(V(t1));
        c.save(); c.strokeStyle = col; c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x1, y1); c.stroke(); c.setLineDash([]);
        c.fillStyle = W5.rgba(col, 0.12); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x1, y1); c.closePath(); c.fill(); c.restore();
        C3.P(c, 1, lab, below ? x1 - 4 : x1 + 6, below ? y1 + 40 : y1 + 30, col, 20, below ? 'right' : 'left', true, 250);
      };
      if (S.seg === 'a' && S.t >= 10) tri(0, 10, COL.yellow, T('0～10 s：', '0–10 s: ') + (V(10) / 10).toFixed(2) + ' mL/s', false);
      if (S.seg === 'b' && S.t >= 50) { tri(0, 10, COL.yellow, T('0～10 s：', '0–10 s: ') + (V(10) / 10).toFixed(2) + ' mL/s', false); tri(40, 50, '#ff9ed2', T('40～50 s：', '40–50 s: ') + ((V(50) - V(40)) / 10).toFixed(2) + ' mL/s', true); }
      const cap = S.run ? T('反應進行中：氣體越多，活塞被推得越外面', 'Running: the more gas, the further the piston moves')
        : S.t >= TMAX ? T('做完了：比較前 10 秒與 40～50 秒的平均速率', 'Done: compare the first 10 s with 40–50 s')
        : S.t > 0 ? T('已暫停：按「▶ 繼續」', 'Paused: tap "▶ Continue"') : T('按「▶ 放入鎂帶，開始計時」', 'Tap "▶ Drop in the Mg, start timing"');
      C3.caption(c, 1, cap, COL.yellow, 516);
    }
  });
})();
