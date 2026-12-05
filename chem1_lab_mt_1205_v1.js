/* ==================================================================
   chem1_lab_mt_1205_v1.js ｜ Tab 3「物質本性」動手做：三種金屬丟進水裡（鉀／鈉／金）
   依賴：chem3_common_1203_v1.js（C3）、chem3_labkit_1203_v1.js（C3Lab.make）。key=mt、tab=tab3。
   水槽裡滴了酚酞。鉀：在水面亂竄、燒出淡紫色火焰（約 4.5 s 用完）；鈉：熔成小銀球在水面跑、冒氫氣（約 7 s 用完）；
     金：沉到水底，什麼事都沒有。跑過的地方酚酞變粉紅（生成的氫氧化物是鹼）。
   版面：h2 → 小標 → 畫布 → 結果框 → 說明小字 → 操作鈕（AGENTS 3.5）。
   【示意／簡化（黃區）】① 活性條 1.0／0.62／0 是示意的相對值，不是實測；② 金屬在水面的亂竄路線為示意；
     ③ 隨機改成「種子亂數」放在狀態裡（每次丟入換一個新種子），不用 Math.random；④ 鉀、鈉真實實驗只能由老師用米粒大小示範。
   ================================================================== */
(function () {
  'use strict';
  if (typeof C3Lab === 'undefined' || typeof C3 === 'undefined' || typeof W5 === 'undefined') return;
  const T = C3Lab.T, COL = C3.COL, lerp = W5.lerp, clamp01 = W5.clamp01, TAU = Math.PI * 2;
  const B = 440, TW = 250, TH = 200, WL = B - TH + 40;
  const MET = {
    k: { zh: '鉀 K', en: 'Potassium K', x: 170, act: 1.0, col: '#d7c6ff', life: 4.5 },
    na: { zh: '鈉 Na', en: 'Sodium Na', x: 480, act: 0.62, col: '#e6edf0', life: 7 },
    au: { zh: '金 Au', en: 'Gold Au', x: 790, act: 0, col: '#ffcf3a', life: 0 }
  };
  const KEYS = ['k', 'na', 'au'];
  let SEEDN = 1;
  function rnd(s) { s.seed = (s.seed + 0x6D2B79F5) | 0; let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

  function init() { return { st: {}, order: [], tt: 0, acc: 0 }; }
  function drop(S, k) { S.st[k] = { e: 0, x: MET[k].x, vx: 0, trail: [], bub: [], life: 1, seed: (SEEDN++) * 104729 + 7, tt: 0 }; S.order = S.order.filter(q => q !== k); S.order.push(k); }
  function reset(S) { S.st = {}; S.order = []; }
  function adv(S, k, dt) {
    const m = MET[k], s = S.st[k], L = m.x - TW / 2; s.e += dt; s.tt += dt;
    if (k === 'au' || s.e < 0.5) return;
    const spd = 220 * m.act;
    if (s.life > 0.02) {
      s.life = Math.max(0, 1 - (s.e - 0.5) / m.life);
      s.vx += (rnd(s) - 0.5) * 3200 * m.act * dt; s.vx *= Math.pow(0.96, dt * 60); s.x += s.vx * dt;
      if (s.x < L + 22) { s.x = L + 22; s.vx = Math.abs(s.vx) + spd * 0.3; }
      if (s.x > L + TW - 22) { s.x = L + TW - 22; s.vx = -Math.abs(s.vx) - spd * 0.3; }
      if (rnd(s) < 0.5 * dt * 60) s.trail.push({ x: s.x, t: s.e, d: rnd(s) * 30 });
      if (rnd(s) < 0.9 * m.act * dt * 60) s.bub.push({ x: s.x + (rnd(s) - 0.5) * 16, t: s.e, vy: -30 - rnd(s) * 40 });
    }
    s.bub = s.bub.filter(b => s.e - b.t < 0.8);
    s.trail = s.trail.filter(p => s.e - p.t < 9);
  }

  C3Lab.make({
    key: 'mt', tab: 'tab3',
    titleZh: '動手做：金屬丟進水裡', titleEn: 'Hands-on: Metals in Water',
    subZh: '水裡滴了酚酞。依序丟入鉀、鈉、金，比較誰反應最快。',
    subEn: 'The water contains phenolphthalein. Drop in K, Na and Au in turn and compare how fast each reacts.',
    tipZh: '鉀、鈉真實實驗只能用米粒大小，由老師示範。跑過的地方酚酞變粉紅，是因為生成的氫氧化物是鹼。',
    tipEn: 'Real K and Na experiments use rice-grain pieces, teacher demo only. The path turns pink because the hydroxide formed is a base.',
    init,
    controls(S) {
      return [{ kind: 'buttons', items: [
        ...KEYS.map(k => ({ id: k, cls: k === 'au' ? 'teal' : 'coral', zh: '丟入' + MET[k].zh, en: 'Drop in ' + MET[k].en, active: () => !!S.st[k], on: () => drop(S, k) })),
        { id: 'rs', cls: 'teal', zh: '🔄 換水', en: '🔄 Fresh water', on: () => reset(S) }
      ] }];
    },
    step(S, dt) {
      S.tt += dt; S.acc += dt; let g = 0;
      while (S.acc >= 1 / 60 && g++ < 6) { for (const k of KEYS) if (S.st[k]) adv(S, k, 1 / 60); S.acc -= 1 / 60; }
      if (g >= 6) S.acc = 0;
      return true;
    },
    result(S) {
      const last = S.order[S.order.length - 1];
      const m = {
        k: T('<b>鉀</b>一碰到水就在水面亂竄，放出的氫氣還燒出<b>淡紫色火焰</b>——活性最大，反應最快。', '<b>Potassium</b> darts across the water at once, and the hydrogen it releases burns with a <b>lilac flame</b> — the most reactive, the fastest.'),
        na: T('<b>鈉</b>熔成一顆銀色小球在水面跑，嘶嘶冒出氫氣。生成的氫氧化鈉是鹼，跑過的地方<b>酚酞變粉紅</b>。', '<b>Sodium</b> melts into a silver ball that races over the water, fizzing out hydrogen. The NaOH it makes is basic, so its path <b>turns the phenolphthalein pink</b>.'),
        au: T('<b>金</b>直接沉到水底，泡多久都不會反應——活性太小，<b>活化能太高</b>，常溫的碰撞能量根本不夠。', '<b>Gold</b> just sinks and never reacts — its reactivity is so low (its <b>activation energy so high</b>) that room-temperature collisions never have enough energy.')
      }[last];
      return `<div>${m || T('同樣是金屬、同樣丟進水裡，反應速率差很多：這就是<b>物質本性（活性）</b>的影響。', 'Same water, three metals, very different rates: that is the effect of the <b>nature of the reactants (reactivity)</b>.')}</div>`;
    },
    snapshot(S) { return { dropped: S.order.join(','), lifeK: S.st.k ? +S.st.k.life.toFixed(2) : null, lifeNa: S.st.na ? +S.st.na.life.toFixed(2) : null }; },
    draw(c, S) {
      C3.backdrop(c, {});
      for (const k of KEYS) {
        const m = MET[k], s = S.st[k], L = m.x - TW / 2, e = s ? s.e : 0;
        c.fillStyle = 'rgba(190,230,245,0.07)'; c.fillRect(L, B - TH, TW, TH);
        c.fillStyle = 'rgba(160,210,250,0.22)'; c.fillRect(L + 2, WL, TW - 4, B - WL - 2);
        if (s) for (const p of s.trail) { const a = Math.max(0, 0.3 - (e - p.t) * 0.03); if (a > 0) W5.glow(c, p.x, WL + 18 + p.d, 20 + (e - p.t) * 4, '#ff5aa8', a); }
        c.fillStyle = 'rgba(230,245,255,0.55)'; c.fillRect(L + 2, WL, TW - 4, 2);
        if (s) {
          const dr = clamp01(e / 0.5);
          if (k === 'au') {
            const y = dr < 1 ? lerp(WL - 90, WL, dr) : lerp(WL, B - 12, clamp01((e - 0.5) / 0.9));
            c.fillStyle = m.col; W5.rr(c, m.x - 16, y - 8, 32, 14, 3); c.fill(); c.strokeStyle = '#b8912a'; c.lineWidth = 1.5; c.stroke();
          } else if (s.life > 0.02) {
            if (dr < 1) { const y = lerp(WL - 90, WL - 6, dr); c.fillStyle = m.col; W5.rr(c, m.x - 12, y - 8, 24, 14, 3); c.fill(); }
            else {
              W5.ball(c, s.x, WL - 4, 10 * Math.sqrt(s.life) + 2, m.col);
              if (k === 'k') C3.flame(c, s.x, WL - 8, 46 * s.life + 10, e, { w: 14, outer: 'rgba(200,150,255,0.9)', mid: 'rgba(240,220,255,0.95)', glowCol: '#c896ff', blue: false, seed: 2.1 });
            }
          }
          c.strokeStyle = 'rgba(240,250,255,0.8)'; c.lineWidth = 1.3;
          for (const b of s.bub) { const a = e - b.t; c.beginPath(); c.arc(b.x + Math.sin(a * 9) * 3, WL - 2 + b.vy * a, 2.5, 0, TAU); c.stroke(); }
        }
        c.strokeStyle = 'rgba(220,240,255,0.85)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(L, B - TH); c.lineTo(L, B); c.lineTo(L + TW, B); c.lineTo(L + TW, B - TH); c.stroke();
        C3.T(c, 1, T(m.zh, m.en), m.x, B + 40, COL.white, 26, 'center', false, 220);
        /* 活性條 */
        C3.T(c, 1, T('活性', 'Reactivity'), m.x, 62, COL.dim, 22, 'center');
        C3.meterBar(c, m.x - 80, 76, 160, 16, Math.max(0.05, m.act), k === 'au' ? '#a3b8b0' : '#ff9ed2', {});
      }
      C3.T(c, 1, T('水裡滴了酚酞', 'Water with phenolphthalein'), 480, 150, COL.dim, 22, 'center', false, 360);
    }
  });
})();
