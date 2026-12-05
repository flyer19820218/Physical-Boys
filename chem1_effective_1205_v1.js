/* ==================================================================
   chem1_effective_1205_v1.js ｜ 有效碰撞的兩大要件（cvs-effective，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。
   角色：A（青）有一塊黃色「反應位置」，B（珊瑚）；有效碰撞＝A 的黃色位置對著 B ＋ 撞擊能量超過活化能 Ea。
   四步（steps [10,10,10,11]）：
     1 分子不停亂撞 — 一盒 A、B 在盒內彈來彈去；碰撞次數一直上升，有效碰撞只有零星幾次
     2 方向不對：彈開 — 慢動作：能量夠（能量條在 Ea 之上），但 A 用背面撞 B，彈開、方向 ✗
     3 能量不夠：彈開 — 慢動作：黃色位置對準 B，但撞得太慢（能量條在 Ea 之下），彈開、能量 ✗
     4 方向對＋能量夠 — 位置對準、能量條超過 Ea：閃光、A 與 B 結合成 AB、方向 ✓ 能量 ✓
   【示意／簡化（黃區）】① 分子畫成圓球、反應位置畫成黃色扇形，不是真實分子形狀；② 步驟 1 的碰撞與有效次數是示意計數（約 4 次/秒，有效約 1/20），
     與頁面「約 1/3 方向正確」的數字不同處：那是下一頁模擬器的設定；③ 能量條高度與 Ea 位置是示意；④ 不畫手；draw 為時間純函式。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const ACOL = '#4dd2ff', BCOL = '#ff8040', SITE = '#ffe066', R = 26;

  function mol(c, x, y, kind, ang, a, o) {
    o = o || {};
    C3.withA(c, a == null ? 1 : a, () => {
      if (o.glow) W5.glow(c, x, y, R * 2.4, o.glow, 0.6);
      const col = kind === 'A' ? ACOL : BCOL;
      W5.ball(c, x, y, R, col);
      if (kind === 'A') {                       /* 黃色反應位置：朝 ang 方向的扇形 */
        c.save(); c.fillStyle = SITE; c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(x + Math.cos(ang) * R * 0.28, y + Math.sin(ang) * R * 0.28);
        c.arc(x, y, R, ang - 0.62, ang + 0.62); c.closePath(); c.fill(); c.stroke(); c.restore();
      }
      c.save(); c.font = W5.font(22, true); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#0b1a15';
      c.fillText(kind, x - (kind === 'A' ? Math.cos(ang) * 6 : 0), y - (kind === 'A' ? Math.sin(ang) * 6 : 0)); c.restore();
    });
  }

  /* 右側檢查表＋能量條 */
  const EA = 0.5;
  function panel(c, s, st) {
    /* st: {dir: 0|1|2(?)|-1(✗)|1(✓), en: ..., e: 能量 0..1, a} */
    const a = st.a == null ? 1 : st.a;
    C3.panel(c, 690, 92, 240, 372, { bg: 'rgba(11,26,21,0.78)', a });
    C3.T(c, a, L('有效碰撞檢查', 'Effective-collision check'), 810, 120, COL.white, 22, 'center', false, 220);
    const mark = (v, y) => {
      C3.withA(c, a, () => {
        if (v > 0) { c.save(); c.strokeStyle = COL.green; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(880, y); c.lineTo(890, y + 11); c.lineTo(910, y - 12); c.stroke(); c.restore(); }
        else if (v < 0) { c.save(); c.strokeStyle = COL.coral; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(880, y - 11); c.lineTo(906, y + 11); c.moveTo(906, y - 11); c.lineTo(880, y + 11); c.stroke(); c.restore(); }
        else { c.fillStyle = 'rgba(246,243,234,0.4)'; c.beginPath(); c.arc(893, y, 6, 0, TAU); c.fill(); }
      });
    };
    C3.T(c, a, L('方向對嗎？', 'Right direction?'), 706, 162, COL.white, 22, 'left', false, 170); mark(st.dir, 162);
    C3.T(c, a, L('能量夠嗎？', 'Enough energy?'), 706, 212, COL.white, 22, 'left', false, 170); mark(st.en, 212);
    /* 能量條 */
    const bx = 740, by = 262, bw = 54, bh = 150;
    C3.withA(c, a, () => {
      c.fillStyle = 'rgba(246,243,234,0.12)'; W5.rr(c, bx, by, bw, bh, 8); c.fill();
      const lv = clamp01(st.e), hh = bh * lv, col = lv >= EA ? COL.green : COL.coral;
      c.fillStyle = col; W5.rr(c, bx, by + bh - hh, bw, hh, 8); c.fill();
      c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 2; W5.rr(c, bx, by, bw, bh, 8); c.stroke();
      const ey = by + bh * (1 - EA);
      c.strokeStyle = COL.yellow; c.lineWidth = 3; c.setLineDash([8, 5]); c.beginPath(); c.moveTo(bx - 10, ey); c.lineTo(bx + bw + 56, ey); c.stroke(); c.setLineDash([]);
    });
    C3.T(c, a, 'Ea', bx + bw + 62, by + bh * (1 - EA), COL.yellow, 22, 'left', true);
    C3.T(c, a, L('撞擊能量', 'Collision energy'), 760, by + bh + 22, COL.dim, 22, 'center', false, 200);
  }

  /* 慢動作單次碰撞：returns {ax, ay, bx, by, hit(0..1), away(0..1)} */
  function lane(u, t0, y, bx) {
    const ap = ease(seg(u, t0, t0 + 2.4)), aw = ease(seg(u, t0 + 2.9, t0 + 4.9));
    const ax = lerp(90, bx - 2 * R - 2, ap) - 120 * aw;
    const bxx = bx + 90 * aw;
    return { ax, ay: y, bx: bxx, by: y, ap, aw, contact: seg(u, t0 + 2.4, t0 + 2.9) };
  }

  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    const X0 = 50, Y0 = 110, X1 = 910, Y1 = 440;
    C3.panel(c, X0 - 10, Y0 - 12, X1 - X0 + 20, Y1 - Y0 + 24, { bg: 'rgba(11,26,21,0.55)', a: k });
    const P1 = [];
    for (let i = 0; i < 9; i++) {
      const sa = C3.bounce(i + 1, t, X0 + R, Y0 + R, X1 - R, Y1 - R, 120 + 20 * hash(i)), sb = C3.bounce(i + 21, t, X0 + R, Y0 + R, X1 - R, Y1 - R, 120 + 20 * hash(i + 9));
      P1.push([sa, sb]);
    }
    C3.withA(c, k, () => {
      /* 兩球靠近時的碰撞火花 */
      for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) {
        const d = Math.hypot(P1[i][0].x - P1[j][1].x, P1[i][0].y - P1[j][1].y);
        if (d < 2 * R + 6) { const mx = (P1[i][0].x + P1[j][1].x) / 2, my = (P1[i][0].y + P1[j][1].y) / 2; W5.glow(c, mx, my, 30, '#ffffff', 0.55); }
      }
      P1.forEach(([a, b], i) => { mol(c, a.x, a.y, 'A', t * (0.8 + 0.2 * hash(i)) + i, 1); mol(c, b.x, b.y, 'B', 0, 1); });
    });
    const coll = Math.floor(clamp01((u - 0.8) / 8.4) * 42), eff = (u > 5.6 ? 1 : 0) + (u > 8.6 ? 1 : 0);
    C3.withA(c, k, () => {
      C3.panel(c, 290, 452, 380, 50, { bg: 'rgba(11,26,21,0.92)', col: COL.yellow, lw: 2.5 });
    });
    T(c, k, L('碰撞 ', 'Collisions ') + coll + L(' 次　有效 ', '  Effective ') + eff + L(' 次', ''), 480, 477, COL.yellow, 24, 'center', true, 360);
    C3.title(c, k, L('分子不停亂撞，但大部分撞了也沒用', 'Molecules collide nonstop, but most hits do nothing'));
    C3.caption(c, ease(seg(u, 8.6, 9.4)), L('撞了好幾十次，只有零星幾次是有效碰撞', 'Dozens of collisions, only a few are effective'), COL.yellow, 504);
  }

  function slow(c, s, cfg) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    C3.panel(c, 30, 92, 640, 372, { bg: 'rgba(11,26,21,0.55)', a: k });
    const rows = cfg.rows;
    rows.forEach(r => {
      const ln = lane(u, r.t0, r.y, 410);
      const ang = r.ang(ln);
      /* 速度箭頭 */
      C3.withA(c, k * (1 - ln.contact) * (1 - ln.aw), () => { const L1 = r.fast ? 74 : 26; W5.arrow(c, ln.ax - R - 6, ln.ay, ln.ax - R - 6 - L1, ln.ay, r.fast ? COL.green : COL.coral, 4, 11); });
      const hot = ln.contact > 0.02 && ln.contact < 0.98;
      mol(c, ln.ax, ln.ay, 'A', ang, k * (r.merge ? 1 - ease(seg(u, r.t0 + 2.9, r.t0 + 3.5)) : 1));
      if (r.merge && ln.aw > 0) {
        mol(c, ln.bx, ln.by, 'B', 0, k * (1 - ease(seg(u, r.t0 + 2.9, r.t0 + 3.5))));
      } else mol(c, ln.bx, ln.by, 'B', 0, k);
      if (hot && !r.merge) W5.glow(c, ln.ax + R + 4, ln.ay, 36, '#ffffff', 0.6 * Math.sin(ln.contact * Math.PI));
      if (r.merge) {
        const f = seg(u, r.t0 + 2.4, r.t0 + 3.2);
        C3.flash(c, ln.ax + R + 2, ln.ay, Math.sin(clamp01(f) * Math.PI) * (f > 0 && f < 1 ? 1 : 0), SITE, 70);
        const pa = ease(seg(u, r.t0 + 3.0, r.t0 + 3.8));
        C3.withA(c, pa, () => {
          const cx = ln.ax + R + 12 + 120 * ease(seg(u, r.t0 + 3.6, r.t0 + 9));
          W5.glow(c, cx, ln.ay, R * 3, COL.green, 0.55);
          W5.ball(c, cx - R * 0.5, ln.ay, R, ACOL); W5.ball(c, cx + R * 0.6, ln.ay, R, BCOL);
          c.save(); c.font = W5.font(22, true); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#0b1a15'; c.fillText('AB', cx + 4, ln.ay); c.restore();
        });
        C3.stamp(c, L('有效碰撞！', 'Effective!'), 420, r.y - 90, COL.green, seg(u, r.t0 + 3.4, r.t0 + 4.0), k, 28, 260);
      } else {
        const sa = seg(u, r.t0 + 2.6, r.t0 + 3.2);
        C3.stamp(c, r.stamp, 300, r.y - 66, COL.coral, sa, k, 26, 360);
      }
    });
    const e = cfg.energy(u);
    panel(c, s, { dir: cfg.dir(u), en: cfg.en(u), e, a: k });
    C3.title(c, k, cfg.title);
    C3.caption(c, ease(seg(u, cfg.capAt, cfg.capAt + 0.8)), cfg.cap);
  }

  function step2(c, s) {
    slow(c, s, {
      rows: [{ y: 190, t0: 0.8, fast: true, ang: ln => Math.PI * (1 - 0.1) - 0.25 * Math.sin(s.t), stamp: L('用背面撞：彈開', 'Hit with the back: bounce'), merge: false },
             { y: 360, t0: 4.2, fast: true, ang: ln => -Math.PI * 0.5 - 0.1, stamp: L('用側面撞：彈開', 'Hit with the side: bounce'), merge: false }],
      energy: u => 0.82 * C3.fin(s, 2, 0.4, 0.8),
      dir: u => (u > 3.4 ? -1 : 0), en: u => (u > 1.4 ? 1 : 0),
      title: L('能量夠，但方向不對', 'Enough energy, wrong direction'),
      cap: L('黃色反應位置沒有對著 B，就算撞得很用力，也會彈開', 'If the yellow site does not face B, a hard hit still bounces off'), capAt: 8.2
    });
  }
  function step3(c, s) {
    slow(c, s, {
      rows: [{ y: 190, t0: 0.8, fast: false, ang: ln => 0, stamp: L('撞得太慢：彈開', 'Too slow: bounce'), merge: false },
             { y: 360, t0: 4.2, fast: false, ang: ln => 0.06, stamp: L('能量不夠：彈開', 'Too little energy: bounce'), merge: false }],
      energy: u => 0.26 * C3.fin(s, 3, 0.4, 0.8),
      dir: u => (u > 1.4 ? 1 : 0), en: u => (u > 3.4 ? -1 : 0),
      title: L('方向對，但能量不夠', 'Right direction, too little energy'),
      cap: L('位置對準了，但撞得太慢，能量沒超過活化能，還是彈開', 'The site is aligned, but the hit is too gentle — below the activation energy — so it bounces'), capAt: 8.2
    });
  }
  function step4(c, s) {
    slow(c, s, {
      rows: [{ y: 250, t0: 0.8, fast: true, ang: ln => 0, stamp: '', merge: true }],
      energy: u => 0.86 * C3.fin(s, 4, 0.4, 0.8),
      dir: u => (u > 1.4 ? 1 : 0), en: u => (u > 1.4 ? 1 : 0),
      title: L('方向對 ＋ 能量夠 ＝ 有效碰撞', 'Right direction + enough energy = effective collision'),
      cap: L('兩個條件同時達成，舊鍵斷開、新鍵形成：A 和 B 結合成產物 AB', 'Both conditions met: old bonds break, new ones form, and A + B becomes AB'), capAt: 7.0
    });
  }

  W5.register('effective', {
    canvas: 'cvs-effective',
    steps: [10, 10, 10, 11],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
