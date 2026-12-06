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

  function init() { return { T: 30, st: 'idle', t: 0, uu: 0, post: 0, rec: {}, tt: 0 }; }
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
          { id: 'go', cls: 'coral', zh: `▶ ${S.T}°C：倒入鹽酸，開始計時`, en: `▶ ${S.T}°C: add the acid, start timing`, disabled: () => S.st === 'run', on: () => { S.st = 'run'; S.t = -2.6; S.uu = 0; S.post = 0; } },
          { id: 'cl', cls: 'teal', zh: '🗑 清除紀錄', en: '🗑 Clear the table', disabled: () => S.st === 'run', on: () => { S.rec = {}; clear(S); } }
        ] }
      ];
    },
    step(S, dt) {
      S.tt += dt;
      const need = TT[S.T];
      if (S.st !== 'idle') S.uu += dt;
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
      const X = window.C1Cross;
      if (!X) return;
      const ease = W5.ease, seg = W5.seg;
      C3.backdrop(c, { bench: X.BENCH });
      /* ── 左：側面（器材與倒液畫法＝上方動畫第 2 步；量筒順時針傾倒、尖嘴貼玻璃棒、液面水平、液體沿玻璃棒流下）── */
      const uu = S.st === 'idle' ? 0 : S.uu;
      const app = seg(uu, 1.0, 2.2), pour = seg(uu, 2.3, 4.9), back = seg(uu, 5.0, 6.0);
      const rodA = S.st === 'idle' ? 0 : ease(seg(uu, 0.2, 0.9)) * (1 - ease(seg(uu, 5.4, 6.2)));
      const rodIn = ease(seg(uu, 0.2, 0.9)), rodOut = ease(seg(uu, 5.4, 6.2));
      const tp = S.st === 'idle' ? 0 : S.st === 'run' ? Math.max(0, S.t) * X.NEED / need : X.NEED + settle * 8.6;
      const lv = lerp(X.LV0, X.LV1, ease(pour)), flowing = S.st !== 'idle' && pour > 0.01 && pour < 0.985 && back <= 0;
      const ex = lerp(X.RT.x, X.RB.x, clamp01((lv - X.RT.y) / (X.RB.y - X.RT.y)));
      X.paperSide(c, 1, 0, 1, 1);
      X.flask(c, { a: 1, lv, tp, t: now, rip: { x: ex, k: (flowing ? 1 : 0) + (S.st !== 'idle' && pour >= 0.985 ? 1 - seg(uu, 4.9, 6.4) : 0) } });
      X.tempTag(c, 1, S.T, 0);
      const rdx = X.RB.x - X.RT.x, rdy = X.RB.y - X.RT.y, rln = Math.hypot(rdx, rdy), dl = -(1 - rodIn) * 90 - rodOut * 120;
      X.glassRod(c, X.RT.x + rdx / rln * dl, X.RT.y + rdy / rln * dl, X.RB.x + rdx / rln * dl, X.RB.y + rdy / rln * dl, rodA);
      if (flowing) {
        const nx = -0.973 * 2.6, ny = 0.233 * 2.6;
        c.save(); c.strokeStyle = 'rgba(205,234,255,0.85)'; c.lineWidth = 4.2; c.lineCap = 'round';
        c.beginPath(); c.moveTo(X.PLIP.x + nx, X.PLIP.y + ny + 1); c.lineTo(ex + nx, lv + ny); c.stroke();
        c.fillStyle = 'rgba(245,252,255,0.95)';
        for (let i = 0; i < 5; i++) { const q = (now * 1.6 + i / 5) % 1; c.beginPath(); c.arc(lerp(X.PLIP.x + nx, ex + nx, q), lerp(X.PLIP.y + ny + 1, lv + ny, q), 2, 0, TAU); c.fill(); }
        c.restore();
      }
      const pose = X.pourPose(app, pour, back);
      X.cylinder(c, pose.ox, pose.oy, pose.ang, back > 0 ? 0 : lerp(5, 0, pour), 1);
      if (S.st === 'idle' || app < 0.2) { C3.T(c, 1, T('3 M 鹽酸', '3 M HCl'), X.CYL_HOME.x + 4, 250, COL.white, 22, 'center', false, 100); C3.T(c, 1, '5 mL', X.CYL_HOME.x + 4, 280, COL.yellow, 22, 'center', true, 100); }
      C3.T(c, 1, T('側面', 'Side view'), X.FX, 62, COL.dim, 22, 'center');
      /* ── 中：從上往下看 ── */
      const cx = 482, cy = 240, R = 118;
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
      C3.T(c, 1, T('從瓶口往下看', 'Top view'), cx, 62, COL.dim, 22, 'center', false, 300);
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
