/* ==================================================================
   chem1_lowhigh_1205_v1.js ｜ 低溫 vs 高溫的碰撞（cvs-lowhigh，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。
   畫面：一盒 14 顆分子（靠速度分「普通」與「高能」；高能分子有黃色外圈），溫度計＋右側計數；
   四步（steps [10,10,10,11]）：
     1 低溫：分子慢 — 冰水溫度計 0°C，14 顆分子慢慢晃，只有 1 顆高能（黃圈）
     2 低溫：少數能反應 — 唯一的高能分子偶爾撞出產物 AB（閃光＋小球飄走），AB 計數 0→3
     3 高溫：分子快 — 熱水溫度計 80°C，分子全都跑得快、6 顆高能；AB 快速累積到約 12
     4 有效碰撞比例 — 兩根長條並排：低溫約 5%、高溫約 32%，標「約 6 倍」
   【示意／簡化（黃區）】① 5%／32% 是舊版碰撞模擬器的示意設定值；② 分子數 14、AB 數量、事件時刻皆示意；
     ③ 「高能」＝速度夠快（能量超過 Ea）的示意，忽略方向條件（方向已在上一頁講）；④ 不畫手；draw 為時間純函式。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const BX0 = 130, BY0 = 110, BX1 = 700, BY1 = 430, N = 14, RD = 13;

  function particle(i, hot, t) {
    const hi = hot ? i < 6 : i === 0;
    const sp = hot ? (hi ? 190 : 130 + 50 * hash(i)) : (hi ? 150 : 38 + 26 * hash(i));
    const p = C3.bounce(i + (hot ? 101 : 1), t, BX0 + RD, BY0 + RD, BX1 - RD, BY1 - RD, sp);
    return { x: p.x, y: p.y, hi, sp };
  }
  function drawBox(c, s, hot, a, tVirt) {
    const tint = hot ? 'rgba(255,128,64,0.10)' : 'rgba(77,210,255,0.10)', rim = hot ? 'rgba(255,128,64,0.7)' : 'rgba(77,210,255,0.7)';
    C3.withA(c, a, () => {
      c.fillStyle = tint; W5.rr(c, BX0 - 10, BY0 - 10, BX1 - BX0 + 20, BY1 - BY0 + 20, 14); c.fill();
      c.lineWidth = 3; c.strokeStyle = rim; c.stroke();
    });
    for (let i = 0; i < N; i++) {
      const q = particle(i, hot, tVirt);
      C3.withA(c, a, () => {
        if (q.hi) { W5.glow(c, q.x, q.y, RD * 2.8, COL.yellow, 0.55); }
        W5.ball(c, q.x, q.y, RD, q.hi ? COL.coral : (hot ? '#ffb27a' : COL.teal));
        if (q.hi) { c.strokeStyle = COL.yellow; c.lineWidth = 3; c.beginPath(); c.arc(q.x, q.y, RD + 4, 0, TAU); c.stroke(); }
      });
    }
  }
  function reactions(c, s, hot, times, ids, a, tVirt) {
    /* 產物 AB：事件發生時在該分子位置閃光，小球飄走並淡出 */
    times.forEach((te, e) => {
      const age = s.u - te; if (age < 0 || age > 2.2) return;
      const id = ids[e % ids.length], tg = tVirt - age, pq = particle(id, hot, tg);
      C3.flash(c, pq.x, pq.y, clamp01(1 - age * 2.2), COL.yellow, 46);
      C3.withA(c, a * clamp01(1 - (age - 0.6) / 1.6), () => {
        const dx = 26 + 30 * age, dy = -26 - 22 * age, x = pq.x + dx * ease(clamp01(age / 0.9)), y = pq.y + dy * ease(clamp01(age / 0.9));
        W5.glow(c, x, y, 26, COL.green, 0.6);
        W5.ball(c, x - 6, y, 10, COL.teal); W5.ball(c, x + 6, y, 10, COL.coral);
        W5.label(c, 'AB', x, y - 26, COL.green, 22, 'center', true);
      });
    });
  }
  function side(c, a, hot, nHigh, nAB, abFlash) {
    C3.panel(c, 730, 92, 200, 340, { bg: 'rgba(11,26,21,0.78)', a });
    T(c, a, L('高能分子', 'High-energy'), 830, 126, COL.dim, 22, 'center', false, 180);
    c.save(); c.font = W5.font(44, true); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = COL.yellow; C3.withA(c, a, () => c.fillText(nHigh + ' / ' + N, 830, 176)); c.restore();
    T(c, a, L('產物 AB', 'Product AB'), 830, 246, COL.dim, 22, 'center', false, 180);
    c.save(); c.font = W5.font(60, true); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = hot ? COL.coral : COL.teal; C3.withA(c, a, () => c.fillText(String(nAB), 830, 310)); c.restore();
    C3.withA(c, a * abFlash, () => W5.glow(c, 830, 310, 70, COL.green, 0.5));
    T(c, a, L('個', ''), 830, 368, COL.dim, 22, 'center');
  }
  function thermo(c, hot, a) {
    C3.thermo(c, 70, 110, 330, { frac: hot ? 0.82 : 0.1, col: hot ? COL.coral : COL.teal, a, text: hot ? '80°C' : '0°C', textCol: hot ? COL.coral : COL.teal });
  }
  function ground(c, hot, a) {
    C3.withA(c, a, () => {
      c.fillStyle = hot ? 'rgba(255,128,64,0.2)' : 'rgba(77,210,255,0.2)'; W5.rr(c, 100, 444, 620, 22, 8); c.fill();
      W5.label(c, hot ? L('熱水', 'Hot water') : L('冰水', 'Ice water'), 410, 455, hot ? COL.coral : COL.teal, 22, 'center');
    });
  }

  const LOW_EV = [2.6, 5.6, 8.6];
  const HOT_EV = C3.events(9, 12, 1.4, 0.68, 0.18);

  function step1(c, s) {
    const k = s.k, t = s.t;
    C3.backdrop(c, {});
    drawBox(c, s, false, k, t); thermo(c, false, k); ground(c, false, k);
    side(c, k, false, 1, 0, 0);
    C3.P(c, C3.fin(s, 1, 2.0), L('慢慢晃動', 'Moving slowly'), BX0 + 14, BY0 + 24, COL.teal, 22, 'left', false, 240);
    C3.P(c, C3.fin(s, 1, 4.2), L('黃圈＝高能分子（能量夠）', 'Yellow ring = high energy'), BX0 + 14, BY1 - 24, COL.yellow, 22, 'left', false, 520);
    C3.title(c, k, L('低溫：分子跑得慢', 'Cold: slow molecules'));
    C3.caption(c, C3.fin(s, 1, 6.4), L('低溫時大部分分子能量不夠，只有極少數「高能分子」', 'When cold most molecules lack energy — only a rare few are high-energy'), COL.yellow, 504);
  }
  function step2(c, s) {
    const k = s.k, t = s.t;
    C3.backdrop(c, {});
    drawBox(c, s, false, k, t); thermo(c, false, k); ground(c, false, k);
    reactions(c, s, false, LOW_EV, [0], 1, t);
    const n = C3.countUntil(LOW_EV, s.u);
    side(c, k, false, 1, n, clamp01(1 - C3.sinceLast(LOW_EV, s.u) * 1.5));
    C3.title(c, k, L('低溫：只有少數高能分子能反應', 'Cold: only a few high-energy molecules react'));
    C3.caption(c, C3.fin(s, 2, 6.8), L('大部分碰撞彈開，偶爾才有一次有效碰撞，產物長得很慢', 'Most collisions bounce; an effective one is rare, so product forms slowly'), COL.yellow, 504);
  }
  function step3(c, s) {
    const k = s.k, t = s.t;
    C3.backdrop(c, {});
    drawBox(c, s, true, k, t); thermo(c, true, k); ground(c, true, k);
    reactions(c, s, true, HOT_EV, [0, 1, 2, 3, 4, 5], 1, t);
    const n = C3.countUntil(HOT_EV, s.u);
    side(c, k, true, 6, n, clamp01(1 - C3.sinceLast(HOT_EV, s.u) * 1.5));
    C3.P(c, C3.fin(s, 3, 1.0), L('跑得快！', 'Moving fast!'), BX0 + 14, BY1 - 24, COL.coral, 22, 'left', false, 240);
    C3.title(c, k, L('高溫：能量夠的碰撞暴增', 'Hot: energetic collisions soar'));
    C3.caption(c, C3.fin(s, 3, 7.0), L('分子都跑得快，高能分子變多，有效碰撞一直發生，產物很快一大堆', 'Molecules are fast, high-energy ones are many, and product piles up quickly'), COL.yellow, 504);
  }
  function step4(c, s) {
    const k = s.k, u = s.u, t = s.t;
    C3.backdrop(c, {});
    const bx = [260, 600], hs = [0.05, 0.32], cols = [COL.teal, COL.coral], names = [L('低溫', 'Cold'), L('高溫', 'Hot')];
    const BH = 270, BASE = 400;
    for (let i = 0; i < 2; i++) {
      const g = ease(seg(u, 0.6 + i * 1.6, 2.6 + i * 1.6)), hh = BH * (hs[i] / 0.4) * g;
      C3.withA(c, k, () => {
        c.fillStyle = 'rgba(246,243,234,0.1)'; W5.rr(c, bx[i], BASE - BH, 100, BH, 10); c.fill();
        c.fillStyle = cols[i]; W5.rr(c, bx[i], BASE - hh, 100, Math.max(hh, 2), 10); c.fill();
        c.strokeStyle = 'rgba(246,243,234,0.5)'; c.lineWidth = 2.5; W5.rr(c, bx[i], BASE - BH, 100, BH, 10); c.stroke();
      });
      T(c, k, names[i], bx[i] + 50, BASE + 30, cols[i], 24, 'center');
      T(c, k * g, Math.round(hs[i] * 100 * g) + '%', bx[i] + 50, BASE - hh - 24, cols[i], 30, 'center', true);
    }
    C3.withA(c, ease(seg(u, 4.6, 5.4)), () => { W5.arrow(c, 380, 300, 580, 220, COL.yellow, 5, 16); });
    C3.stamp(c, L('約 6 倍', 'About 6×'), 480, 190, COL.yellow, seg(u, 5.0, 5.8), k, 32, 260);
    C3.T(c, k, L('有效碰撞的比例', 'Fraction of effective collisions'), 480, 112, COL.white, 24, 'center', false, 600);
    C3.title(c, k, L('升溫：有效碰撞的比例大增', 'Heating raises the effective fraction'));
    C3.caption(c, C3.fin(s, 4, 7.4), L('升溫不只讓碰撞變頻繁，更讓「能量夠的碰撞」的比例變大', 'Heating does more than make collisions frequent — it enlarges the energetic fraction'), COL.yellow, 504);
  }

  W5.register('lowhigh', {
    canvas: 'cvs-lowhigh',
    steps: [10, 10, 10, 11],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
