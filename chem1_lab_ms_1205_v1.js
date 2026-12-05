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
  const G = C3.graph(600, 150, 900, 400, TMAX, 62);
  const FX = 170, FBOT = 440, FW = 180, FH = 170, SYX = 128, SYY = 148, SYL = 320, SYD = 58;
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
      if (S.seg === 'a') return `<div>${T('前 10 秒生成 ', 'In the first 10 s, ')}<span class="lw-y">${V(10).toFixed(1)} mL</span>${T(' 氫氣，平均速率 ＝ ', ' of H₂ forms; average rate = ')}<span class="lw-y">${V(10).toFixed(1)} mL ÷ 10 s ＝ ${va.toFixed(2)} mL/s</span>。</div>`;
      if (S.t >= TMAX) return `<div>${T('做完了！按「算前 10 秒」和「算 40～50 秒」，比較兩段的速率。', 'Done! Compare the rate over the first 10 s with 40–50 s.')}</div>`;
      return `<div>${T('<b>反應速率 ＝ 生成物增加的量 ÷ 時間</b>。這裡用注射筒量氫氣的體積，碼錶量時間。', '<b>Rate = amount of product formed ÷ time</b>. The syringe measures the H₂ volume and the stopwatch the time.')}</div>`;
    },
    snapshot(S) { return { run: S.run, t: +S.t.toFixed(2), seg: S.seg, V: +V(S.t).toFixed(2) }; },
    draw(c, S) {
      const ts = S.t, t = S.tt;
      C3.backdrop(c, {});
      /* 錐形瓶與鎂帶 */
      const flask = C3.flask(c, FX, FBOT, FW, FH, { level: 0.5, t, stopper: 1, liq: W5.rgba(COL.teal, 0.2) });
      const len = lerp(96, 12, clamp01(V(ts) / VMAX / 0.9));
      c.save(); c.fillStyle = '#cfd8dc'; W5.rr(c, FX - 60, FBOT - 24, len, 11, 4); c.fill(); c.strokeStyle = 'rgba(11,26,21,0.7)'; c.lineWidth = 1.5; c.stroke(); c.restore();
      if (S.t > 0 || S.run) {
        const act = Math.round(1 + 14 * Math.exp(-ts / TAUK));
        for (let i = 0; i < Math.min(15, act); i++) {
          const per = 1.1 + hash(i + 3) * 0.9, q = (((t / per) + hash(i + 11)) % 1 + 1) % 1;
          const bx = FX - 56 + hash(i + 21) * 96 + Math.sin(t * 2 + i) * 4, by = lerp(FBOT - 26, flask.surfY + 6, q);
          c.strokeStyle = 'rgba(255,230,120,0.85)'; c.fillStyle = 'rgba(255,230,120,0.18)'; c.lineWidth = 1.6; c.beginPath(); c.arc(bx, by, 4 + hash(i + 31) * 3, 0, TAU); c.fill(); c.stroke();
        }
      }
      /* 導管與氣體光點 */
      const pts = [[FX, flask.mouthY - 8], [FX, 212], [60, 212], [60, SYY], [SYX - 20, SYY]];
      c.save(); c.strokeStyle = 'rgba(190,225,235,0.9)'; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = 1.5; c.stroke(); c.restore();
      if (ts > 0.05) {
        let Lt = 0; const sl = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); sl.push(d); Lt += d; }
        const sp = 0.25 + 0.75 * RATE(ts) / RATE(0);
        for (let k = 0; k < 6; k++) {
          let d = ((((t * 0.28 * sp + k / 6) % 1) + 1) % 1) * Lt, i = 0; while (i < sl.length - 1 && d > sl[i]) { d -= sl[i]; i++; }
          const q = d / sl[i], x = lerp(pts[i][0], pts[i + 1][0], q), y = lerp(pts[i][1], pts[i + 1][1], q);
          W5.glow(c, x, y, 9, H2COL, 0.75); c.fillStyle = H2COL; c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill();
        }
      }
      C3.syringe(c, SYX, SYY, SYL, SYD, { pos: 0.02 + 0.92 * (V(ts) / VMAX), gas: W5.rgba(H2COL, 0.22), rod: 60 });
      C3.T(c, 1, T('注射筒', 'Syringe'), SYX + 70, SYY - 50, COL.dim, 22, 'center');
      C3.T(c, 1, T('鎂帶', 'Mg strip'), FX - 36, FBOT + 30, COL.dim, 22, 'center');
      C3.T(c, 1, T('稀鹽酸', 'Dilute HCl'), FX + 78, FBOT - 78, COL.teal, 22, 'left');
      /* 碼錶 */
      C3.panel(c, 330, 250, 220, 180, { bg: 'rgba(11,26,21,0.9)', col: COL.yellow, lw: 3 });
      W5.label(c, T('碼錶', 'Stopwatch'), 440, 276, COL.dim, 22, 'center');
      W5.label(c, ts.toFixed(1) + ' s', 440, 322, COL.yellow, 40, 'center', true);
      W5.label(c, T('體積', 'Volume'), 440, 368, COL.dim, 22, 'center');
      W5.label(c, V(ts).toFixed(1) + ' mL', 440, 408, H2COL, 34, 'center', true);
      /* 圖 */
      C3.panel(c, 570, 90, 370, 360, { bg: 'rgba(11,26,21,0.66)' });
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
