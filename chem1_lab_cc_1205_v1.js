/* ==================================================================
   chem1_lab_cc_1205_v1.js ｜ Tab 2 動手做：碰撞模擬器（低溫／高溫＋三種慢動作）
   依賴：chem3_common_1203_v1.js（C3）、chem3_labkit_1203_v1.js（C3Lab.make）。key=cc、tab=tab2。
   物理沿用原動手做：28 顆分子（A、B 各半）在盒內彈跳；A 身上有一塊黃色「反應位置」（約 1/3 的方向算方向正確）；
     相對速度 ÷ 60 > Ea（2.6）才算能量足夠；兩者皆成立＝有效碰撞，A、B 結合成 AB。
     速度標準差：低溫 1.05、高溫 2.1（×60 px/s）。碰撞閃圈：綠＝有效、灰＝方向不對、藍＝能量不夠。
   改動：原本的 Math.random 改成「種子亂數」（每次按低溫／高溫換一個新種子），行為與統計相同、同一種子可重現。
   版面：h2 → 小標 → 畫布 → 結果框 → 說明小字 → 操作鈕（AGENTS 3.5）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof C3Lab === 'undefined' || typeof C3 === 'undefined' || typeof W5 === 'undefined') return;
  const T = C3Lab.T, COL = C3.COL, lerp = W5.lerp, clamp01 = W5.clamp01, TAU = Math.PI * 2;
  const BX = 20, BY = 20, BW = 560, BH = 500, R = 13, EA = 2.6;
  let SEEDCOUNT = 1;

  function rnd(S) { S.seed = (S.seed + 0x6D2B79F5) | 0; let t = Math.imul(S.seed ^ (S.seed >>> 15), 1 | S.seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function gauss(S) { const u = 1 - rnd(S), v = rnd(S); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); }
  function setLevel(S, lvl) {
    S.lvl = lvl; S.demo = null; S.ps = []; S.prod = []; S.fl = []; S.n = { all: 0, dir: 0, en: 0, ok: 0 }; S.seed = (SEEDCOUNT++) * 7919 + 13;
    const sd = lvl === 'high' ? 2.1 : 1.05;
    for (let i = 0; i < 28; i++) S.ps.push({ t: i % 2 ? 'B' : 'A', x: BX + 30 + rnd(S) * (BW - 60), y: BY + 30 + rnd(S) * (BH - 60), vx: gauss(S) * sd * 60, vy: gauss(S) * sd * 60, a: rnd(S) * TAU, va: (rnd(S) - 0.5) * 2 });
  }
  function init() { const S = { lvl: 'low', demo: null, d0: 0, tt: 0, seed: 1, ps: [], prod: [], fl: [], n: { all: 0, dir: 0, en: 0, ok: 0 }, acc: 0 }; setLevel(S, 'low'); return S; }

  function simStep(S, dt) {
    const ps = S.ps;
    for (const p of ps.concat(S.prod)) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.a += (p.va || 0) * dt;
      const m = p.t === 'AB' ? R * 1.6 : R;
      if (p.x < BX + m) { p.x = BX + m; p.vx = Math.abs(p.vx); } if (p.x > BX + BW - m) { p.x = BX + BW - m; p.vx = -Math.abs(p.vx); }
      if (p.y < BY + m) { p.y = BY + m; p.vy = Math.abs(p.vy); } if (p.y > BY + BH - m) { p.y = BY + BH - m; p.vy = -Math.abs(p.vy); }
    }
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i], b = ps[j]; if (a.dead || b.dead) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d >= 2 * R || d === 0) continue;
      const nx = dx / d, ny = dy / d, rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (rv <= 0) continue;
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      if (a.t !== b.t) {
        S.n.all++;
        const A = a.t === 'A' ? a : b, hit = Math.atan2(a.t === 'A' ? ny : -ny, a.t === 'A' ? nx : -nx);
        const diff = Math.abs(((hit - A.a) % TAU + 3 * Math.PI) % TAU - Math.PI);
        const dirOK = diff < Math.PI / 3, enOK = rv / 60 > EA;
        if (dirOK && enOK) {
          S.n.ok++; a.dead = b.dead = true;
          S.prod.push({ t: 'AB', x: mx, y: my, vx: (a.vx + b.vx) / 2, vy: (a.vy + b.vy) / 2, a: Math.atan2(ny, nx), va: (rnd(S) - 0.5) * 1.5 });
          S.fl.push({ x: mx, y: my, c: '#4ade80', t0: S.tt });
          continue;
        }
        if (!enOK) S.n.en++; else S.n.dir++;
        S.fl.push({ x: mx, y: my, c: enOK ? '#a3b8b0' : '#4dd2ff', t0: S.tt });
      }
      a.vx -= rv * nx; a.vy -= rv * ny; b.vx += rv * nx; b.vy += rv * ny;
      const ov = 2 * R - d; a.x -= nx * ov / 2; a.y -= ny * ov / 2; b.x += nx * ov / 2; b.y += ny * ov / 2;
    }
    S.ps = ps.filter(p => !p.dead);
  }
  function mol(c, p, r) {
    if (p.t === 'A') {
      W5.ball(c, p.x, p.y, r, '#4dd2ff');
      c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = '#ffe066'; c.globalAlpha = 0.9; c.beginPath(); c.arc(0, 0, r - 1, -Math.PI / 3, Math.PI / 3); c.lineTo(0, 0); c.closePath(); c.fill(); c.restore();
    } else W5.ball(c, p.x, p.y, r, '#ff8040');
  }
  function drawDemo(c, S) {
    const e = S.tt - S.d0, k = S.demo, cx = BX + BW / 2, cy = BY + BH / 2 + 10, RR = 46;
    const p = clamp01(e / 3.2), sp = k === 'energy' ? 0.55 : 1, loop = p;
    const A = { t: 'A', x: cx - 40, y: cy, a: k === 'angle' ? Math.PI : 0 };
    const hitX = cx - 40 + RR * 2, startX = BX + BW - 60;
    let bx = lerp(startX, hitX, Math.min(1, loop / 0.6)); const after = clamp01((loop - 0.6) / 0.4);
    if (k === 'ok' && after > 0) {
      A.x = cx - 40 + after * 20; mol(c, A, RR); W5.ball(c, A.x + RR * 1.7, cy, RR, '#ff8040');
      c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 6; c.beginPath(); c.moveTo(A.x + RR * 0.6, cy); c.lineTo(A.x + RR * 1.1, cy); c.stroke();
      W5.glow(c, A.x + RR * 0.85, cy, 120, '#4ade80', 0.3 * (1 - after));
    } else {
      if (after > 0) bx = hitX + after * (k === 'energy' ? 60 : 180);
      mol(c, A, RR); W5.ball(c, bx, cy, RR, '#ff8040');
      if (loop < 0.6) for (let i = 1; i <= 3; i++) { c.strokeStyle = 'rgba(255,128,64,' + (0.35 / i).toFixed(2) + ')'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx + RR + i * 14 * sp, cy - 20); c.lineTo(bx + RR + i * 14 * sp + 30 * sp, cy - 20); c.moveTo(bx + RR + i * 14 * sp, cy + 20); c.lineTo(bx + RR + i * 14 * sp + 30 * sp, cy + 20); c.stroke(); }
    }
    const lab = { angle: T('✗ 方向不對：撞到的不是黃色位置，彈開', '✗ Wrong orientation: misses the yellow site'), energy: T('✗ 能量不夠：方向對了，但撞得太慢', '✗ Too little energy: right way, too slow'), ok: T('✔ 方向對、能量夠：結合成 AB', '✔ Right way and fast enough: AB forms') }[k];
    if (loop > 0.62) C3.T(c, 1, lab, cx, BY + 60, k === 'ok' ? '#4ade80' : '#ffb070', 22, 'center', false, BW - 40);
    C3.T(c, 1, T('慢動作', 'Slow motion'), BX + 70, BY + BH - 24, COL.dim, 22, 'center', false, 120);
  }

  C3Lab.make({
    key: 'cc', tab: 'tab2',
    titleZh: '動手做：碰撞模擬器', titleEn: 'Hands-on: Collision Simulator',
    subZh: '盒子裡的 A、B 分子不停碰撞。只有「方向對」又「能量夠」的碰撞，才會結合成 AB。',
    subEn: 'Molecules A and B keep colliding. Only a collision with the right orientation and enough energy forms AB.',
    tipZh: '藍色 A 身上有一塊黃色反應位置。碰撞閃圈：綠＝有效、灰＝方向不對、藍＝能量不夠。',
    tipEn: 'The blue A has a yellow reactive site. Flash rings: green = effective, grey = wrong orientation, blue = too little energy.',
    init,
    controls(S) {
      return [
        { kind: 'buttons', items: [
          { id: 'low', cls: 'teal', zh: '❄️ 低溫', en: '❄️ Low temp', active: () => S.lvl === 'low' && !S.demo, on: () => setLevel(S, 'low') },
          { id: 'high', cls: 'coral', zh: '🔥 高溫', en: '🔥 High temp', active: () => S.lvl === 'high' && !S.demo, on: () => setLevel(S, 'high') }
        ] },
        { kind: 'buttons', items: [
          { id: 'dA', cls: 'teal', zh: '🐢 慢動作：方向不對', en: '🐢 Slow-mo: wrong way', active: () => S.demo === 'angle', on: () => { S.demo = 'angle'; S.d0 = S.tt; } },
          { id: 'dE', cls: 'teal', zh: '🐢 慢動作：能量不夠', en: '🐢 Slow-mo: too slow', active: () => S.demo === 'energy', on: () => { S.demo = 'energy'; S.d0 = S.tt; } },
          { id: 'dO', cls: 'green', zh: '🐢 慢動作：有效碰撞', en: '🐢 Slow-mo: effective', active: () => S.demo === 'ok', on: () => { S.demo = 'ok'; S.d0 = S.tt; } }
        ] }
      ];
    },
    step(S, dt) {
      S.tt += dt;
      if (!S.demo) { S.acc += dt; let g = 0; while (S.acc >= 1 / 120 && g++ < 6) { simStep(S, 1 / 120); S.acc -= 1 / 120; } if (g >= 6) S.acc = 0; S.fl = S.fl.filter(f => S.tt - f.t0 < 0.6); }
      return true;
    },
    result(S) {
      if (S.demo) return `<div>${T('慢動作示範。按上面的「低溫」或「高溫」回到整盒分子的模擬。', 'Slow-motion demo. Tap "Low temp" or "High temp" to return to the full simulation.')}</div>`;
      const pct = S.n.all ? Math.round(S.n.ok / S.n.all * 100) : 0;
      const head = S.lvl === 'high'
        ? T('高溫時分子跑得快，<b>能量夠的碰撞變多</b>，有效碰撞跟著暴增，產物 AB 很快就出現一大堆。', 'When hot, molecules are fast, so <b>far more collisions have enough energy</b> and AB piles up quickly.')
        : T('低溫時大部分碰撞都<b>能量不夠</b>（藍圈），就算方向對也會彈開；只有少數跑得特別快的分子能反應。', 'When cold most collisions have <b>too little energy</b> (blue rings) and bounce off; only a few fast molecules react.');
      return `<div>${head}</div><div><span class="lw-y">${T('有效碰撞比例：', 'Effective share: ')}</span><span class="lw-ok">${S.n.ok} / ${S.n.all}（${pct}%）</span></div>`;
    },
    snapshot(S) { return { lvl: S.lvl, demo: S.demo, all: S.n.all, ok: S.n.ok, dir: S.n.dir, en: S.n.en, left: S.ps.length, ab: S.prod.length }; },
    draw(c, S) {
      const t = S.tt;
      C3.backdrop(c, {});
      c.fillStyle = '#0b1813'; W5.rr(c, BX, BY, BW, BH, 12); c.fill(); c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 2; c.stroke();
      if (S.demo) drawDemo(c, S);
      else {
        for (const f of S.fl) { const e = (t - f.t0) / 0.6; c.save(); c.strokeStyle = f.c; c.globalAlpha = Math.max(0, 1 - e); c.lineWidth = 3; c.beginPath(); c.arc(f.x, f.y, 14 + e * 26, 0, TAU); c.stroke(); c.restore(); }
        for (const p of S.ps) mol(c, p, R);
        for (const p of S.prod) {
          c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-R * 0.8, 0); c.lineTo(R * 0.8, 0); c.stroke(); c.restore();
          const ux = Math.cos(p.a) * R * 0.8, uy = Math.sin(p.a) * R * 0.8; W5.ball(c, p.x - ux, p.y - uy, R, '#4dd2ff'); W5.ball(c, p.x + ux, p.y + uy, R, '#ff8040');
        }
      }
      const px = 600, pw = 340;
      C3.panel(c, px, 20, pw, 500, { bg: 'rgba(11,26,21,0.78)' });
      C3.T(c, 1, S.lvl === 'high' ? T('🔥 高溫：分子跑得快', '🔥 Hot: fast molecules') : T('❄️ 低溫：分子跑得慢', '❄️ Cold: slow molecules'), px + pw / 2, 56, S.lvl === 'high' ? '#ff9ed2' : '#8fe9ff', 22, 'center', false, pw - 20);
      const n = S.n, rows = [[T('A、B 互撞次數', 'A–B collisions'), n.all, COL.white], [T('方向不對', 'Wrong orientation'), n.dir, COL.dim], [T('能量不夠', 'Too little energy'), n.en, '#4dd2ff'], [T('有效碰撞', 'Effective'), n.ok, '#4ade80']];
      rows.forEach(([lab, v, col], i) => {
        const y = 118 + i * 54;
        if (i) { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(px + 30, y, 10, 0, TAU); c.stroke(); }
        C3.T(c, 1, lab, px + (i ? 52 : 22), y, '#cfdad5', 22, 'left', false, 190);
        C3.T(c, 1, String(v), px + pw - 22, y, i === 3 ? '#4ade80' : COL.white, 26, 'right', true);
      });
      const pct = n.all ? n.ok / n.all * 100 : 0;
      c.strokeStyle = 'rgba(246,243,234,0.25)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px + 20, 336); c.lineTo(px + pw - 20, 336); c.stroke();
      C3.T(c, 1, T('有效碰撞比例', 'Effective share'), px + 22, 368, '#cfdad5', 22, 'left', false, 210);
      C3.T(c, 1, pct.toFixed(0) + '%', px + pw - 22, 368, '#4ade80', 28, 'right', true);
      C3.meterBar(c, px + 22, 386, pw - 44, 18, Math.min(1, pct / 40), '#4ade80', {});
      C3.T(c, 1, T('剩下的 A＋B', 'A + B left'), px + 22, 444, '#cfdad5', 22, 'left', false, 210);
      C3.T(c, 1, String(S.ps.length), px + pw - 22, 444, '#8fe9ff', 26, 'right', true);
      C3.T(c, 1, T('生成的 AB', 'AB formed'), px + 22, 488, '#cfdad5', 22, 'left', false, 210);
      C3.T(c, 1, String(S.prod.length), px + pw - 22, 488, '#ffb070', 26, 'right', true);
    }
  });
})();
