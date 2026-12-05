/* ==================================================================
   chem1_lab_pr_1205_v1.js ｜ Tab 4「濃度與壓力」動手做：活塞裡的氣體分子
   依賴：chem3_common_1203_v1.js（C3）、chem3_labkit_1203_v1.js（C3Lab.make）。key=pr、tab=tab4。
   加分子（每次 6 顆，6～36 顆）→ 濃度變大；推活塞把體積壓成一半 → 壓力變大，等於濃度變成兩倍。
   右邊即時顯示「每秒碰撞次數」（最近 3 秒內分子互撞的次數 ÷ 3）：粒子越密集，撞得越頻繁。
   濃度（相對）＝ 分子數 ÷ 體積比例 ÷ 12（12 顆、原體積＝1.0×）。
   版面：h2 → 小標 → 畫布 → 結果框 → 說明小字 → 操作鈕（AGENTS 3.5）。
   【示意／簡化（黃區）】① 二維圓盤分子、固定速率約 150～210 px/s，只為看出「越擠撞越多」，不代表真實氣體；
     ② 「每秒碰撞次數」是畫面中的統計值，用來比較，不是實測數字；③ 隨機改成「種子亂數」放在狀態裡，不用 Math.random。
   ================================================================== */
(function () {
  'use strict';
  if (typeof C3Lab === 'undefined' || typeof C3 === 'undefined' || typeof W5 === 'undefined') return;
  const T = C3Lab.T, COL = C3.COL, TAU = Math.PI * 2;
  const X0 = 40, Y0 = 90, H0 = 340, W0 = 500, R = 12, SUB = 2;

  function rnd(S) { S.seed = (S.seed + 0x6D2B79F5) | 0; let t = Math.imul(S.seed ^ (S.seed >>> 15), 1 | S.seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function spawn(S, k) { for (let i = 0; i < k; i++) { const a = rnd(S) * TAU, s = 150 + rnd(S) * 60; S.ps.push({ x: X0 + 30 + rnd(S) * (W0 * S.wall - 60), y: Y0 + 30 + rnd(S) * (H0 - 60), vx: Math.cos(a) * s, vy: Math.sin(a) * s }); } }
  function init() { const S = { n: 12, half: false, ps: [], wall: 1, hits: [], rate: 0, tt: 0, seed: 20261205 }; spawn(S, 12); return S; }
  function set(S, k) {
    if (k === 'more' && S.n < 36) { S.n += 6; spawn(S, 6); }
    if (k === 'less' && S.n > 6) { S.n -= 6; S.ps.splice(0, 6); }
    if (k === 'squeeze') S.half = !S.half;
    if (k === 'reset') { S.n = 12; S.half = false; S.ps = []; S.wall = 1; spawn(S, 12); }
    S.hits = [];
  }

  C3Lab.make({
    key: 'pr', tab: 'tab4',
    titleZh: '動手做：濃度與壓力', titleEn: 'Hands-on: Concentration and Pressure',
    subZh: '活塞裡的氣體分子不停亂撞。加分子、推活塞，看每秒碰撞次數怎麼變。',
    subEn: 'Gas molecules in a piston keep colliding. Add molecules or push the piston and see how the collisions per second change.',
    tipZh: '黃圈代表一次碰撞。濃度 ＝ 單位體積裡的粒子數；壓成一半體積，濃度就變成兩倍。',
    tipEn: 'A yellow ring marks one collision. Concentration = particles per unit volume; half the volume doubles it.',
    init,
    controls(S) {
      return [{ kind: 'buttons', items: [
        { id: 'more', cls: 'green', zh: '➕ 加 6 顆分子', en: '➕ Add 6 molecules', disabled: () => S.n >= 36, on: () => set(S, 'more') },
        { id: 'less', cls: 'teal', zh: '➖ 少 6 顆', en: '➖ Remove 6', disabled: () => S.n <= 6, on: () => set(S, 'less') },
        { id: 'sq', cls: 'coral', zh: S.half ? '⏫ 拉回活塞' : '⏬ 推活塞：壓力變大', en: S.half ? '⏫ Pull the piston back' : '⏬ Push the piston: more pressure', active: () => S.half, on: () => set(S, 'squeeze') },
        { id: 'rs', cls: 'teal', zh: '🔄 重來', en: '🔄 Reset', on: () => set(S, 'reset') }
      ] }];
    },
    step(S, dt) {
      S.tt += dt; dt = Math.min(dt, 0.033);
      if (S.ps.length < S.n) spawn(S, S.n - S.ps.length);
      S.wall += ((S.half ? 0.5 : 1) - S.wall) * Math.min(1, dt * 3);
      const right = X0 + W0 * S.wall;
      for (let s = 0; s < SUB; s++) {
        const h = dt / SUB;
        for (const p of S.ps) {
          p.x += p.vx * h; p.y += p.vy * h;
          if (p.x < X0 + R) { p.x = X0 + R; p.vx = Math.abs(p.vx); } if (p.x > right - R) { p.x = right - R; p.vx = -Math.abs(p.vx); }
          if (p.y < Y0 + R) { p.y = Y0 + R; p.vy = Math.abs(p.vy); } if (p.y > Y0 + H0 - R) { p.y = Y0 + H0 - R; p.vy = -Math.abs(p.vy); }
        }
        for (let i = 0; i < S.ps.length; i++) for (let j = i + 1; j < S.ps.length; j++) {
          const a = S.ps[i], b = S.ps[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
          if (d >= 2 * R || d === 0) continue;
          const nx = dx / d, ny = dy / d, rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (rv <= 0) continue;
          a.vx -= rv * nx; a.vy -= rv * ny; b.vx += rv * nx; b.vy += rv * ny; S.hits.push({ t: S.tt, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
        }
      }
      S.hits = S.hits.filter(q => S.tt - q.t < 3);
      S.rate += (S.hits.length / 3 - S.rate) * Math.min(1, dt * 1.5);
      return true;
    },
    result(S) {
      return `<div>${S.half ? T('體積壓成一半，同樣的分子擠在更小的空間：<b>壓力變大就等於氣體濃度變大</b>，碰撞次數跟著增加，反應變快。', 'Half the volume, same molecules squeezed together: <b>more pressure means a higher gas concentration</b>, so collisions — and the reaction — increase.')
        : T('濃度 ＝ 單位體積裡的粒子數。<b>粒子越多、越擠，互相碰撞的機會越多</b>，有效碰撞也跟著變多。試試加分子或推活塞。', 'Concentration = particles per unit volume. <b>More, more crowded particles collide more often</b>, so effective collisions increase too. Try adding molecules or pushing the piston.')}</div>`;
    },
    snapshot(S) { return { n: S.n, half: S.half, wall: +S.wall.toFixed(2), rate: +S.rate.toFixed(1) }; },
    draw(c, S) {
      const t = S.tt, right = X0 + W0 * S.wall;
      C3.backdrop(c, {});
      c.fillStyle = '#0b1813'; c.fillRect(X0, Y0, W0 + 40, H0);
      c.fillStyle = 'rgba(190,230,245,0.06)'; c.fillRect(X0, Y0, right - X0, H0);
      for (const h of S.hits) { const e = t - h.t; if (e < 0.35) { c.strokeStyle = `rgba(255,224,102,${(0.8 * (1 - e / 0.35)).toFixed(3)})`; c.lineWidth = 2.5; c.beginPath(); c.arc(h.x, h.y, 10 + e * 60, 0, TAU); c.stroke(); } }
      for (const p of S.ps) W5.ball(c, p.x, p.y, R, '#ff6b61');
      c.strokeStyle = 'rgba(220,240,255,0.85)'; c.lineWidth = 3; c.beginPath(); c.moveTo(X0 + W0 + 40, Y0); c.lineTo(X0, Y0); c.lineTo(X0, Y0 + H0); c.lineTo(X0 + W0 + 40, Y0 + H0); c.stroke();
      c.fillStyle = '#9aa6a8'; c.fillRect(right, Y0 + 3, 16, H0 - 6); c.fillRect(right + 16, Y0 + H0 / 2 - 8, W0 + 40 - (right - X0) + 20, 16);
      if (S.half) C3.oneArrow(c, right + 110, Y0 - 22, right + 40, Y0 - 22, COL.yellow, { lw: 5 });
      C3.T(c, 1, S.half ? T('壓縮：體積變一半', 'Compressed: half the volume') : T('原來的體積', 'Original volume'), X0 + 160, Y0 - 30, S.half ? COL.yellow : '#cfdad5', 24, 'center', false, 300);
      const px = 620, pw = 320, conc = S.n / S.wall;
      C3.panel(c, px, 70, pw, 400, { bg: 'rgba(13,32,26,0.9)' });
      const row = (lab, val, y, col) => { C3.T(c, 1, lab, px + 22, y, COL.dim, 22, 'left', false, 170); C3.T(c, 1, val, px + pw - 22, y, col, 26, 'right', true, 120); };
      row(T('分子數', 'Molecules'), String(S.n), 120, '#ff9a8a');
      row(T('體積', 'Volume'), S.half ? '½ V' : 'V', 170, '#8fe9ff');
      row(T('濃度（相對）', 'Concentration'), (conc / 12).toFixed(1) + '×', 220, COL.yellow);
      c.strokeStyle = 'rgba(246,243,234,0.25)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px + 22, 252); c.lineTo(px + pw - 22, 252); c.stroke();
      C3.T(c, 1, T('每秒碰撞次數', 'Collisions per second'), px + pw / 2, 296, '#cfdad5', 22, 'center', false, pw - 20);
      C3.T(c, 1, S.rate.toFixed(0), px + pw / 2, 366, '#4ade80', 52, 'center', true, pw - 20);
      C3.meterBar(c, px + 24, 410, pw - 48, 20, Math.min(1, S.rate / 60), '#4ade80', {});
    }
  });
})();
