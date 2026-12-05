/* ==================================================================
   chem1_lab_th_1205_v1.js ｜ Tab 5「實驗 4-1 溫度與反應速率」動手做：硫代硫酸鈉＋鹽酸，遮住十字
   依賴：chem3_common_1203_v1.js（C3）、chem3_labkit_1203_v1.js（C3Lab.make）。key=th、tab=tab5。
   左：側面看——錐形瓶（0.5 M 硫代硫酸鈉 10 mL＋水 40 mL，溫度計），倒入 3 M 鹽酸 5 mL 開始計時。
   中：從瓶口往下看——白紙上的十字被黃色的硫慢慢遮住，完全看不見的那一刻停錶。
   右：紀錄表＋「時間倒數 1/t 對溫度」圖（課本步驟 5）。
   遮住十字所需時間（與動畫「速率與時間成反比」同一組數據）：30°C 15 s、40°C 8 s、50°C 4 s、60°C 2.2 s。
   硫是黃色固體小顆粒：溶液本身不變色，而是越來越混濁，顆粒慢慢沉到瓶底。
   版面：h2 → 小標 → 畫布 → 結果框 → 說明小字 → 操作鈕（AGENTS 3.5）。
   【示意／簡化（黃區）】① 四個 t 值為示意的整齊數據（溫度每升 10°C 約減半）；② 瓶內硫顆粒數量與沉降速度只是外觀，
     位置由雜湊決定、不用 Math.random；③ 通風提醒：真實實驗會產生 SO₂。
   ================================================================== */
(function () {
  'use strict';
  if (typeof C3Lab === 'undefined' || typeof C3 === 'undefined' || typeof W5 === 'undefined') return;
  const T = C3Lab.T, COL = C3.COL, lerp = W5.lerp, clamp01 = W5.clamp01, hash = W5.hash, TAU = Math.PI * 2;
  const TS = [30, 40, 50, 60], TT = { 30: 15, 40: 8, 50: 4, 60: 2.2 };
  const SETTLE = 5, NS = 760;

  function init() { return { T: 30, st: 'idle', t: 0, post: 0, rec: {}, tt: 0 }; }
  const clear = S => { S.st = 'idle'; S.t = 0; S.post = 0; };

  C3Lab.make({
    key: 'th', tab: 'tab5',
    titleZh: '動手做：溫度與反應速率', titleEn: 'Hands-on: Temperature and Reaction Rate',
    subZh: '硫代硫酸鈉加鹽酸會生成黃色的硫。選一個溫度，倒入鹽酸，量到十字被遮住要幾秒。',
    subEn: 'Sodium thiosulfate plus acid makes yellow sulfur. Pick a temperature, add the acid and time how long until the cross disappears.',
    tipZh: '每次都遮住同樣的十字＝生成同樣多的硫，所以時間越短、速率越快：速率 ∝ 1/t。（真實實驗會產生 SO₂，要在通風處做。）',
    tipEn: 'Each run hides the same cross = the same amount of sulfur, so a shorter time means a faster rate: rate ∝ 1/t. (The real experiment releases SO₂: ventilate.)',
    init,
    controls(S) {
      return [
        { kind: 'buttons', items: TS.map(v => ({ id: 't' + v, cls: S.rec[v] ? 'green' : 'teal', zh: v + '°C', en: v + '°C', active: () => S.T === v, disabled: () => S.st === 'run', on: () => { S.T = v; clear(S); } })) },
        { kind: 'buttons', items: [
          { id: 'go', cls: 'coral', zh: `▶ ${S.T}°C：倒入鹽酸，開始計時`, en: `▶ ${S.T}°C: add the acid, start timing`, disabled: () => S.st === 'run', on: () => { S.st = 'run'; S.t = -0.8; S.post = 0; } },
          { id: 'cl', cls: 'teal', zh: '🗑 清除紀錄', en: '🗑 Clear the table', disabled: () => S.st === 'run', on: () => { S.rec = {}; clear(S); } }
        ] }
      ];
    },
    step(S, dt) {
      S.tt += dt;
      const need = TT[S.T];
      if (S.st === 'run') { S.t += dt; if (S.t >= need) { S.t = need; S.st = 'done'; S.post = 0; S.rec[S.T] = need; } }
      else if (S.st === 'done' && S.post < SETTLE) S.post = Math.min(SETTLE, S.post + dt);
      return true;
    },
    result(S) {
      const n = Object.keys(S.rec).length;
      return `<div>${n >= 4 ? T('四個溫度都做完了！溫度每升高 10°C，遮住十字的時間大約<b>減半</b>，也就是反應速率約<b>加倍</b>；1/t 對溫度的圖是一條越來越陡的曲線。', 'All four done! Every 10°C rise roughly <b>halves</b> the time to hide the cross — the rate about <b>doubles</b> — so 1/t against temperature curves ever more steeply.')
        : S.st === 'done' ? T(`${S.T}°C：${TT[S.T]} 秒遮住十字，反應速率可以用 <b>1/t ＝ ${(1 / TT[S.T]).toFixed(3)}</b> 表示。換一個溫度再做一次。`, `${S.T}°C: the cross vanished in ${TT[S.T]} s, so the rate can be written as <b>1/t = ${(1 / TT[S.T]).toFixed(3)}</b>. Try another temperature.`)
        : S.st === 'run' ? T('生成的硫是<b>黃色的固體小顆粒</b>（不是溶液變色）：溶液越來越<b>混濁</b>，顆粒慢慢沉到瓶底，十字一點一點被遮住……', 'The sulfur forms as <b>tiny yellow solid particles</b> (the solution itself is not changing color): it turns <b>cloudy</b>, the particles settle to the bottom, and the cross slowly disappears…')
        : T('每次都要遮住同樣的十字，也就是生成<b>同樣多的硫</b>，所以<b>時間越短 → 速率越快</b>，速率 ∝ 1/t。', 'Each run must hide the same cross — make the <b>same amount of sulfur</b> — so a <b>shorter time means a faster rate</b>: rate ∝ 1/t.')}</div>`;
    },
    snapshot(S) { return { T: S.T, st: S.st, t: +S.t.toFixed(2), rec: Object.keys(S.rec).join(',') }; },
    draw(c, S) {
      const need = TT[S.T], settle = S.st === 'done' ? S.post / SETTLE : 0, p = S.st === 'idle' ? 0 : clamp01(S.t / need), now = S.tt;
      C3.backdrop(c, {});
      /* ── 左：側面 ── */
      const fx = 150, fb = 480, ft = fb - 200;
      c.fillStyle = '#f2f1ea'; c.beginPath(); c.moveTo(fx - 130, fb + 6); c.lineTo(fx + 130, fb + 6); c.lineTo(fx + 110, fb - 10); c.lineTo(fx - 110, fb - 10); c.closePath(); c.fill();
      c.strokeStyle = '#2a2f2e'; c.lineWidth = 4; c.beginPath(); c.moveTo(fx - 40, fb - 2); c.lineTo(fx + 40, fb - 2); c.stroke();
      const flask = () => { c.beginPath(); c.moveTo(fx - 18, ft); c.lineTo(fx - 18, ft + 60); c.lineTo(fx - 90, fb - 10); c.lineTo(fx + 90, fb - 10); c.lineTo(fx + 18, ft + 60); c.lineTo(fx + 18, ft); };
      c.fillStyle = 'rgba(190,230,245,0.08)'; flask(); c.fill();
      c.save(); flask(); c.clip();
      const lv = fb - 90, lb = fb - 10, hw = y => 18 + 72 * clamp01((y - (ft + 60)) / (lb - (ft + 60)));
      c.fillStyle = 'rgba(190,228,250,0.22)'; c.fillRect(fx - 100, lv, 200, fb - lv);
      const haze = S.st === 'idle' ? 0 : S.st === 'run' ? 0.3 * p : 0.3 - 0.24 * settle;
      if (haze > 0) { c.fillStyle = `rgba(246,238,196,${haze.toFixed(3)})`; c.fillRect(fx - 100, lv, 200, fb - lv); }
      const sed = S.st === 'idle' ? 0 : S.st === 'run' ? 2 + 10 * p : 12 + 12 * settle, sedTop = lb - sed;
      if (S.st !== 'idle' && S.t > 0) {
        const want = Math.round(NS * Math.pow(p, 0.9)); c.fillStyle = '#f2d64b'; c.globalAlpha = 0.75;
        for (let i = 0; i < want; i++) {
          const born = need * Math.pow(i / NS, 1 / 0.9), age = Math.max(0, S.t - born) + (S.st === 'done' ? 10 * S.post : 0);
          const vy = 3 + hash(i * 3 + 1) * 6, y0 = lerp(lv + 4, sedTop - 2, hash(i * 3 + 2)), y = y0 + vy * age;
          if (y >= sedTop - 1) continue;
          const w = hw(y) - 5, x = fx + (hash(i * 3 + 3) * 2 - 1) * w + Math.sin(now * 2 + i) * 0.15 * 8;
          c.beginPath(); c.arc(x, y, 1.1 + hash(i * 3 + 4) * 1.3, 0, TAU); c.fill();
        }
        c.globalAlpha = 1;
      }
      if (sed > 0) {
        c.fillStyle = '#e9c93a'; c.beginPath(); c.moveTo(fx - 100, lb);
        for (let k = 0; k <= 40; k++) { const x = fx - 90 + k * 4.5; c.lineTo(x, sedTop + Math.sin(k * 1.7) * 1.2 + (Math.abs(x - fx) / 90) * sed * 0.25); }
        c.lineTo(fx + 100, lb); c.closePath(); c.fill();
      }
      c.fillStyle = 'rgba(230,245,255,0.5)'; c.fillRect(fx - 100, lv, 200, 2);
      c.restore();
      c.strokeStyle = 'rgba(220,240,255,0.85)'; c.lineWidth = 2.5; flask(); c.stroke();
      /* 溫度計 */
      c.fillStyle = 'rgba(230,245,255,0.15)'; W5.rr(c, fx + 4, ft - 70, 10, 200, 5); c.fill();
      c.fillStyle = '#ff5a4d'; c.fillRect(fx + 7, ft + 120 - (S.T - 20) * 3.4, 4, (S.T - 20) * 3.4); c.beginPath(); c.arc(fx + 9, ft + 124, 7, 0, TAU); c.fill();
      C3.P(c, 1, S.T + '°C', fx + 36, ft - 36, '#ff9a8a', 22, 'left', false, 90);
      if (S.st === 'run' && S.t < 0) {
        const q = 1 + S.t / 0.8; c.save(); c.translate(fx + 70, ft - 70); c.rotate(-0.9 * q); c.fillStyle = 'rgba(200,230,255,0.25)'; c.fillRect(-10, -80, 20, 90); c.strokeStyle = 'rgba(220,240,255,0.8)'; c.lineWidth = 2; c.strokeRect(-10, -80, 20, 90); c.restore();
        if (q > 0.5) { c.strokeStyle = 'rgba(200,230,255,0.7)'; c.lineWidth = 4; c.beginPath(); c.moveTo(fx + 20, ft - 50); c.lineTo(fx + 2, lv); c.stroke(); }
      }
      C3.T(c, 1, T('側面', 'Side view'), fx, 62, COL.dim, 22, 'center');
      /* ── 中：從上往下看 ── */
      const cx = 430, cy = 240, R = 130;
      c.fillStyle = '#f5f4ee'; c.fillRect(cx - R - 10, cy - R - 10, 2 * R + 20, 2 * R + 20);
      c.strokeStyle = '#1b1f20'; c.lineWidth = 18; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - 70, cy); c.lineTo(cx + 70, cy); c.moveTo(cx, cy - 70); c.lineTo(cx, cy + 70); c.stroke(); c.lineCap = 'butt';
      if (p > 0) {
        const o = S.st === 'done' ? 1 : Math.min(1, Math.pow(p, 1.4));
        const gr = c.createRadialGradient(cx, cy, 0, cx, cy, R); gr.addColorStop(0, `rgba(246,236,168,${o.toFixed(3)})`); gr.addColorStop(1, `rgba(236,222,128,${o.toFixed(3)})`);
        c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
        const nn = Math.round(p * (S.T >= 50 ? 700 : 300)); c.fillStyle = '#ffe066';
        for (let i = 0; i < nn; i++) {
          const a = hash(i * 5 + 11) * TAU, r = Math.sqrt(hash(i * 5 + 12)) * (R - 6), born = need * (i / (S.T >= 50 ? 700 : 300));
          c.globalAlpha = Math.min(0.9, 0.1 + Math.max(0, S.t - born) * 1.5) * (1 - p * 0.5); c.beginPath(); c.arc(cx + r * Math.cos(a), cy + r * Math.sin(a), 1.5 + hash(i * 5 + 13) * 3, 0, TAU); c.fill();
        }
        c.globalAlpha = 1;
      }
      c.strokeStyle = 'rgba(160,170,170,0.7)'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke(); c.beginPath(); c.arc(cx, cy, 40, 0, TAU); c.stroke();
      C3.T(c, 1, T('從瓶口往下看', 'Looking down into the flask'), cx, 62, COL.dim, 22, 'center', false, 300);
      const shown = S.st === 'idle' ? 0 : Math.max(0, S.t);
      C3.T(c, 1, shown.toFixed(1) + ' s', cx, cy + R + 52, S.st === 'done' ? '#ffb070' : '#4ade80', 34, 'center', true, 200);
      if (S.st === 'done') C3.T(c, 1, T('十字完全被遮住！', 'Cross completely hidden!'), cx, cy + R + 94, '#ffb070', 22, 'center', false, 300);
      /* ── 右：紀錄表＋圖 ── */
      const tx = 620, tw = 320;
      C3.panel(c, tx, 44, tw, 480, { bg: 'rgba(13,32,26,0.9)' });
      C3.T(c, 1, T('溫度', 'Temp'), tx + 52, 82, COL.dim, 22, 'center'); C3.T(c, 1, T('時間 t', 'Time t'), tx + 165, 82, COL.dim, 22, 'center'); C3.T(c, 1, '1/t', tx + 268, 82, COL.dim, 22, 'center', true);
      TS.forEach((v, i) => {
        const y = 122 + i * 38, r = S.rec[v];
        if (v === S.T) { c.fillStyle = 'rgba(255,224,102,0.12)'; c.fillRect(tx + 10, y - 20, tw - 20, 36); }
        C3.T(c, 1, v + '°C', tx + 52, y, COL.white, 22, 'center', true); C3.T(c, 1, r ? r.toFixed(1) + ' s' : '—', tx + 165, y, COL.yellow, 22, 'center', true); C3.T(c, 1, r ? (1 / r).toFixed(3) : '—', tx + 268, y, '#4ade80', 22, 'center', true, 80);
      });
      const X0 = tx + 76, X1 = tx + tw - 26, Y0 = 470, Y1 = 316, dx = v => lerp(X0, X1, (v - 25) / 40), dy = v => lerp(Y0, Y1, v / 0.5);
      c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X0, Y0); c.lineTo(X1, Y0); c.moveTo(X0, Y0); c.lineTo(X0, Y1 - 8); c.stroke();
      for (const v of TS) C3.T(c, 1, String(v), dx(v), Y0 + 22, COL.dim, 20, 'center', true);
      C3.T(c, 1, '1/t', X0 - 8, Y1 - 24, COL.dim, 22, 'center', true); C3.T(c, 1, '°C', X1 + 4, Y0 + 22, COL.dim, 20, 'left');
      const pts = TS.filter(v => S.rec[v]).map(v => [dx(v), dy(1 / S.rec[v])]);
      if (pts.length > 1) { c.strokeStyle = 'rgba(74,222,128,0.6)'; c.lineWidth = 3; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }
      pts.forEach(([x, y]) => W5.ball(c, x, y, 7, '#4ade80'));
    }
  });
})();
