/* ==================================================================
   organics_3_mono_1129_v1.js ｜ Tab 1-1：單體串成巨鏈——什麼是聚合物？（cvs-mono，960×540）
   四步：1 小分子 vs 巨分子 → 2 澱粉與纖維素（單體：葡萄糖） → 3 蛋白質（單體：胺基酸） → 4 必考陷阱快篩
   1129 加強版：
     1 左：H₂O、CO₂、葡萄糖逐一出現並「數原子」（3、3、24）；右：迴紋針一個接一個飛來扣上（回彈＋火花），
       接著鏡頭拉遠：鏈越來越長、延伸出畫面，計數器 8 → 數千 → 數十萬；下方原子數比例尺條同步對比
     2 葡萄糖從左側供應區一顆顆飛入接上鏈尾，接合處釋出 H₂O（脫水聚合）；澱粉鏈彎曲並長出分支；
       纖維素三條筆直平行鏈同步長出，鏈間氫鍵橫梯由左往右掃過、整束收緊
     3 胺基酸珠一顆顆接上（放出 H₂O）→ 整條鏈依解析式平順摺疊成「螺旋＋片狀」，片狀鏈間出現吸引虛線；
       蠶絲、羊毛、肌肉・酵素三張小卡各帶小圖
     4 分類小遊戲：水分子、葡萄糖、澱粉長鏈、蛋白質團依序從上方滑入 → 停頓 → ✔／✕ 判定；
       小分子被「縮小」、聚合物被「放大」，再落入左右兩個分類箱，最後口訣
   draw 為時間純函式（只看 s.t / s.u / s.n），粒子一律用 W5.hash＋解析式。
   胺基酸珠色、骨架線與 burnfib 第 2 步、natural 第 3 步一致；水分子用 O3.naturalWater。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O3 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = O3.L, T = O3.T, P = O3.P, fin = O3.fin, withA = O3.withA, mixHex = O3.mixHex;

  const AA = ['#ff8040', '#f472b6', '#ffe066', '#33cc99'];   /* 胺基酸珠色（與 burnfib／natural 蛋白質鏈一致） */
  const WOOL = '#e3cfa9';                                     /* 蛋白質骨架線色（同 natural） */
  const WATER_LBL = '#8fd8ff';

  /* ── 小工具 ── */
  const back = k => { k = clamp01(k); const s = 1.70158; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
  const bump = (u, a, b, c2, d) => seg(u, a, b) * (1 - seg(u, c2, d));
  const qb = (p0, p1, p2, k) => { const m = 1 - k; return { x: m * m * p0.x + 2 * m * k * p1.x + k * k * p2.x, y: m * m * p0.y + 2 * m * k * p1.y + k * k * p2.y }; };
  const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  /* 扣合火花：k 0..1 */
  function spark(c, x, y, k, col) {
    if (k <= 0.01 || k >= 0.99) return;
    const a = 1 - k;
    c.save();
    W5.glow(c, x, y, 12 + 22 * k, col || COL.yellow, 0.75 * a);
    c.lineCap = 'round'; c.lineWidth = 2.4;
    c.strokeStyle = 'rgba(255,246,200,' + (0.95 * a).toFixed(3) + ')';
    for (let i = 0; i < 8; i++) {
      const an = i / 8 * TAU + 0.3;
      const r0 = 5 + 12 * k, r1 = 10 + 22 * ease(k);
      c.beginPath(); c.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); c.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); c.stroke();
    }
    c.restore();
  }

  /* 脫水聚合釋出的水分子：在 (x,y) 接合處冒出、往上飄、淡出 */
  function waterPuff(c, x, y, u, ta, r, lbl, rise) {
    const k = seg(u, ta, ta + 1.15);
    if (k <= 0 || k >= 1) return;
    const a = Math.min(1, k * 7) * (1 - ease(seg(k, 0.55, 1)));
    const wx = x + 16 * k + 3 * Math.sin(k * 9), wy = y - 6 - (rise == null ? 44 : rise) * ease(k);
    O3.naturalWater(c, wx, wy, r, -Math.PI / 2 + 0.7 * Math.sin(k * 7), { a, glow: k < 0.3 ? '#4dd2ff' : null });
    if (lbl) T(c, a, 'H₂O', wx + r + 12, wy - 4, WATER_LBL, 22, 'left');
  }

  /* 深色視窗底 */
  function viewport(c, x, y, w, h, a) {
    withA(c, a, () => {
      c.fillStyle = 'rgba(9,22,18,0.72)';
      W5.rr(c, x, y, w, h, 12); c.fill();
      c.strokeStyle = 'rgba(246,243,234,0.10)'; c.lineWidth = 1.5; c.stroke();
    });
  }

  /* ================================================================
     第 1 步：小分子 vs 聚合物（迴紋針扣鏈＋鏡頭拉遠）
     ================================================================ */
  const S1 = { x0: 392, y0: 208, pitch: 44 };
  const CLIP_COLS = [COL.teal, COL.yellow, COL.pink, COL.green, COL.coral];
  const PILE = Array.from({ length: 8 }, (_, i) => ({
    x: 780 + 96 * hash(i * 3.7 + 1), y: 170 + 58 * hash(i * 5.3 + 2), r: (hash(i * 7.1 + 3) - 0.5) * 2.6
  }));
  const clipTa = i => 1.9 + i * 0.4;          /* 第 i 個迴紋針扣上的時間（飛行 0.5 s） */

  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 1, 0, 0.4), L('小分子只有幾顆原子；聚合物由數千個單體串成巨鏈', 'Small molecules: few atoms. Polymers: thousands of monomers'), COL.yellow);

    /* ── 左框：小分子 ── */
    const aL = fin(s, 1, 0.25, 0.45);
    O3.panel(c, 28, 90, 292, 380, { a: aL, col: COL.coral });
    P(c, aL, L('小分子（不是聚合物）', 'Small molecules'), 174, 118, COL.coral, 22, 'center', false, 280);

    const mols = [
      { y: 184, ta: 0.6, n: 3, name: L('水 H₂O', 'Water H₂O') },
      { y: 266, ta: 1.0, n: 3, name: 'CO₂' },
      { y: 352, ta: 1.4, n: 24, name: L('葡萄糖', 'Glucose') }
    ];
    const cntOf = m => Math.round(m.n * seg(u, m.ta + 0.25, m.ta + (m.n > 3 ? 1.05 : 0.6)));
    withA(c, aL, () => {
      mols.forEach((m, mi) => {
        const pk = back(seg(u, m.ta, m.ta + 0.45));
        if (pk <= 0.01) return;
        const x = 98, y = m.y + Math.sin(t * 2.1 + mi * 2) * 3;
        const cnt = cntOf(m), tick = cnt > 0 && cnt < m.n;
        c.save(); c.translate(x, y); c.scale(pk, pk);
        if (mi === 0) {
          O3.naturalWater(c, 0, -4, 17, Math.PI / 2 + 0.12 * Math.sin(t * 1.7), { glow: tick ? '#4dd2ff' : null });
        } else if (mi === 1) {
          const wob = 0.08 * Math.sin(t * 1.9);
          c.rotate(wob);
          if (tick) W5.glow(c, 0, 0, 46, '#4dd2ff', 0.35);
          O3.bond(c, -30, 0, 0, 0, { order: 2, lw: 3.5, gap: 6 });
          O3.bond(c, 0, 0, 30, 0, { order: 2, lw: 3.5, gap: 6 });
          O3.atom(c, -32, 0, 'O', 14, { label: false });
          O3.atom(c, 0, 0, 'C', 15, { label: false });
          O3.atom(c, 32, 0, 'O', 14, { label: false });
        } else {
          c.rotate(0.1 * Math.sin(t * 1.3));
          O3.hexGlucose(c, 0, 0, 30, COL.yellow, { glow: true });
          /* 數原子時沿環點亮 */
          if (cnt > 0 && cnt < 24) {
            for (let q = 0; q < cnt; q++) {
              const an = q / 24 * TAU;
              c.fillStyle = 'rgba(255,250,210,0.9)';
              c.beginPath(); c.arc(Math.cos(an) * 40, Math.sin(an) * 36, 2.6, 0, TAU); c.fill();
            }
          }
        }
        c.restore();
        const ta = seg(u, m.ta + 0.1, m.ta + 0.45);
        T(c, ta, m.name, 166, m.y - 15, mi === 2 ? COL.yellow : COL.white, 22, 'left');
        T(c, ta, L(cnt + ' 顆原子', cnt + (cnt === 1 ? ' atom' : ' atoms')), 166, m.y + 15, tick ? COL.yellow : COL.dim, 22, 'left');
      });
      const gA = seg(u, 1.9, 2.3);
      T(c, gA, 'C₆H₁₂O₆', 98, 404, COL.white, 22, 'center');
      T(c, gA, L('只是單體！', '1 monomer!'), 166, 396, COL.yellow, 22, 'left');
    });
    O3.stamp(c, L('✕ 原子少・非聚合物', '✕ NOT polymer'), 174, 442, COL.coral, seg(u, 2.6, 3.1), 1, 22, 300);

    /* ── 右框：聚合物 ── */
    const aR = fin(s, 1, 0.9, 0.5);
    O3.panel(c, 338, 90, 594, 380, { a: aR, col: COL.green });
    P(c, aR, L('聚合物（巨大分子）', 'Polymer (macromolecule)'), 352, 118, COL.green, 22, 'left', false, 360);

    const VX = 352, VY = 140, VW = 566, VH = 144;
    viewport(c, VX, VY, VW, VH, aR);

    const zk = ease(seg(u, 5.6, 8.4));
    const S = Math.exp(Math.log(0.035) * zk);
    let linked = 0;
    for (let i = 0; i < 8; i++) if (u >= clipTa(i)) linked++;
    const N = zk > 0.001 ? Math.max(8, Math.round(8 * Math.exp(Math.log(25000) * Math.pow(zk, 1.3)))) : linked;

    /* 計數器 */
    const cntA = aR * seg(u, 1.6, 2.0);
    if (cntA > 0.02) {
      const pulse = (N > 0 && zk < 0.01) ? Math.max(0, 1 - (u - clipTa(Math.max(0, linked - 1))) / 0.4) : 0.5 + 0.5 * Math.sin(t * 6);
      withA(c, cntA, () => W5.glow(c, 846, 118, 70, COL.yellow, 0.12 + 0.2 * clamp01(pulse) * (zk > 0.01 || linked ? 1 : 0)));
      P(c, cntA, fmt(N) + L(' 個單體', ' monomers'), 918, 118, COL.yellow, 22, 'right');
    }

    withA(c, aR, () => {
      c.save();
      W5.rr(c, VX + 2, VY + 2, VW - 4, VH - 4, 11); c.clip();
      const yAt = (X, i) => S1.y0 + 3 * Math.sin(t * 2.6 + i * 0.7) * (1 - zk) + 34 * zk * Math.sin(X * 0.035 - t * 1.6);
      const slope = X => 34 * zk * 0.035 * Math.cos(X * 0.035 - t * 1.6);

      /* 尚未出發的迴紋針堆 */
      for (let i = 7; i >= 0; i--) {
        const tf = clipTa(i) - 0.5;
        if (u >= tf) continue;
        const p = PILE[i];
        O3.paperclip(c, p.x + Math.sin(t * 1.8 + i) * 1.5, p.y + Math.cos(t * 1.5 + i) * 1.5, 58, 22, CLIP_COLS[i % 5], p.r, 1);
      }

      /* 鏈：扣上的迴紋針（含鏡頭拉遠後的延伸部分） */
      const cA = seg(S, 0.1, 0.26);
      const imax = zk > 0.001 ? Math.min(N - 1, Math.ceil((VX + VW - S1.x0) / (S1.pitch * S)) + 1) : 7;
      if (cA > 0.01) {
        for (let i = 0; i <= imax; i++) {
          const ta = i < 8 ? clipTa(i) : 0;
          if (i < 8 && u < ta - 0.5) continue;
          const X = S1.x0 + i * S1.pitch * S;
          let x = X, y = yAt(X, i), rot = (i % 2 ? 0.1 : -0.1) * (1 - zk) + Math.atan(slope(X));
          if (i < 8 && u < ta) {
            /* 飛行中：從迴紋針堆沿弧線飛到鏈尾 */
            const k = ease(seg(u, ta - 0.5, ta));
            const p0 = PILE[i], p2 = { x: X, y };
            const pt = qb(p0, { x: (p0.x + X) / 2, y: Math.min(p0.y, y) - 70 }, p2, k);
            x = pt.x; y = pt.y; rot = lerp(p0.r, rot + 0.5, k) - 0.5 * k;
          } else if (i < 8 && i > 0) {
            /* 扣合回彈 */
            const rk = seg(u, ta, ta + 0.45);
            x += -7 * Math.sin(rk * Math.PI * 2.2) * (1 - rk);
            rot += 0.25 * Math.sin(rk * Math.PI * 3) * (1 - rk);
          }
          c.save(); c.translate(x, y); c.scale(S, S);
          O3.paperclip(c, 0, 0, 58, 22, CLIP_COLS[i % 5], rot, cA);
          c.restore();
        }
      }
      /* 縮到很小時改畫成珠串長鏈 */
      if (cA < 0.99 && zk > 0.001) {
        const pts = [];
        for (let i = 0; i <= imax; i++) { const X = S1.x0 + i * S1.pitch * S; pts.push({ x: X, y: yAt(X, i) }); }
        const step = Math.max(1, Math.ceil(10 / (S1.pitch * S)));
        O3.polymerChain(c, pts, COL.green, 4, { a: 1 - cA, beads: true, beadStep: step, beadR: 4.2 });
      }
      /* 扣合火花 */
      for (let i = 1; i < 8; i++) {
        const ta = clipTa(i);
        const X = S1.x0 + (i - 0.5) * S1.pitch;
        spark(c, X, yAt(X, i), seg(u, ta - 0.02, ta + 0.4), CLIP_COLS[i % 5]);
      }
      /* 鏈頭端與「延伸出畫面」箭頭 */
      if (zk > 0.3) {
        const ea = seg(zk, 0.3, 0.6) * (0.65 + 0.35 * Math.sin(t * 5));
        withA(c, ea, () => W5.arrow(c, 872, 160, 910, 160, COL.green, 4, 14));
      }
      c.restore();

      T(c, bump(u, 1.9, 2.3, 5.2, 5.5), L('單體像迴紋針，用化學鍵一節節串成長鏈', 'Monomers link like paper clips via bonds'), 635, 262, COL.white, 22, 'center');
      T(c, bump(u, 5.6, 5.9, 8.0, 8.3), L('鏡頭拉遠…鏈還在延伸', 'Zooming out… still growing'), 366, 262, COL.dim, 22, 'left');
    });
    O3.stamp(c, L('✔ 數千～數十萬個單體串成巨鏈', '✔ 1,000s–100,000s of monomers'), 635, 258, COL.green, seg(u, 8.5, 9.0), aR, 22, 520);

    /* ── 原子數比例尺 ── */
    withA(c, aR * seg(u, 0.9, 1.3), () => {
      T(c, 1, L('原子數比較', 'Atom count'), 366, 306, COL.dim, 22, 'left');
      const rows = [
        { y: 342, lbl: 'H₂O', len: 5 * cntOf(mols[0]), val: String(cntOf(mols[0])), col: '#ff8c7a', a: seg(u, 0.6, 0.9) },
        { y: 378, lbl: 'CO₂', len: 5 * cntOf(mols[1]), val: String(cntOf(mols[1])), col: '#9fb3c2', a: seg(u, 1.0, 1.3) },
        { y: 414, lbl: L('葡萄糖', 'Glucose'), len: 5 * cntOf(mols[2]), val: String(cntOf(mols[2])), col: COL.yellow, a: seg(u, 1.4, 1.7) },
        { y: 450, lbl: L('聚合物', 'Polymer'), len: 270 * ease(seg(u, 5.6, 6.8)), val: '', col: COL.green, a: seg(u, 5.2, 5.6) }
      ];
      rows.forEach((r, ri) => {
        if (r.a <= 0.02) return;
        withA(c, r.a, () => {
          T(c, 1, r.lbl, 470, r.y, ri === 3 ? COL.green : COL.white, 22, 'right');
          c.fillStyle = 'rgba(246,243,234,0.08)';
          W5.rr(c, 482, r.y - 9, 270, 18, 6); c.fill();
          if (r.len > 0.5) {
            const g = c.createLinearGradient(0, r.y - 9, 0, r.y + 9);
            g.addColorStop(0, mixHex(r.col, '#ffffff', 0.35)); g.addColorStop(1, mixHex(r.col, '#0b1a15', 0.3));
            c.fillStyle = g; W5.rr(c, 482, r.y - 9, Math.max(6, r.len), 18, 6); c.fill();
            if (ri === 3) {
              /* 流動光點：鏈還在長 */
              const fx = 482 + ((t * 160) % 290);
              if (fx < 482 + r.len) W5.glow(c, fx, r.y, 14, '#ffffff', 0.35);
            }
          }
          if (ri < 3 && r.val !== '0') T(c, 1, r.val, 482 + Math.max(6, r.len) + 10, r.y, r.col, 22, 'left');
        });
      });
      /* 聚合物：超出比例尺（斷尺記號＋箭頭＋數千以上） */
      const bk = seg(u, 6.8, 7.2);
      if (bk > 0.02) withA(c, bk, () => {
        const y = 450;
        c.strokeStyle = COL.white; c.lineWidth = 2.4; c.lineCap = 'round';
        [758, 768].forEach(x => { c.beginPath(); c.moveTo(x - 4, y + 12); c.lineTo(x + 4, y - 12); c.stroke(); });
        const flow = 0.6 + 0.4 * Math.sin(t * 5);
        withA(c, flow, () => W5.arrow(c, 776, y, 804, y, COL.green, 4, 13));
        T(c, 1, L('數千以上', '1000s+'), 812, y, COL.green, 22, 'left');
      });
    });

    O3.caption(c, fin(s, 1, 9.0, 0.5), L('記住：水、CO₂、葡萄糖、胺基酸都是小分子，絕對不是聚合物！', 'Water, CO₂, glucose and amino acids are small molecules — NOT polymers!'), COL.yellow);
  }

  /* ================================================================
     第 2 步：葡萄糖 → 澱粉（彎曲分支）與纖維素（筆直平行＋氫鍵）
     ================================================================ */
  const SLOT2 = [];
  for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) SLOT2.push({ x: 84 + q * 86, y: 214 + r * 64 });
  const U2 = [];
  for (let i = 0; i < 13; i++) U2.push({ lane: 's', kind: 'm', i, ta: 1.3 + i * 0.24 });
  for (let b = 0; b < 3; b++) U2.push({ lane: 's', kind: 'b', i: b, ta: 3.15 + b * 0.3 });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 13; i++) U2.push({ lane: 'c', kind: 'r' + r, row: r, i, ta: 5.0 + i * 0.16 + r * 0.06 });
  U2.sort((a, b) => a.ta - b.ta);
  U2.forEach((d, k) => { d.slot = k % 6; d.tf = d.ta - 0.5; });

  const stMain = (i, t) => ({ x: 300 + i * 46, y: 174 + 13 * Math.sin(i * 0.8 + 0.5) + 2.5 * Math.sin(t * 1.7 + i * 0.6) });
  const BR_OFF = [[22, 40], [64, 54], [108, 58]];
  const stBranch = (b, t) => { const m = stMain(5, t); return { x: m.x + BR_OFF[b][0], y: m.y + BR_OFF[b][1] + 2 * Math.sin(t * 1.9 + b) }; };
  const ceGap = u => lerp(34, 30, ease(seg(u, 8.2, 8.8)));
  const cePos = (r, i, u, t) => ({ x: 300 + i * 46, y: 386 + (r - 1) * ceGap(u) + 0.8 * Math.sin(t * 1.4 + r * 1.3) });
  const u2Pos = (d, u, t) => d.lane === 's' ? (d.kind === 'm' ? stMain(d.i, t) : stBranch(d.i, t)) : cePos(d.row, d.i, u, t);
  const u2Parent = (d, u, t) => {
    if (d.lane === 's') {
      if (d.kind === 'm') return d.i > 0 ? stMain(d.i - 1, t) : null;
      return d.i > 0 ? stBranch(d.i - 1, t) : stMain(5, t);
    }
    return d.i > 0 ? cePos(d.row, d.i - 1, u, t) : null;
  };

  function drawStep2(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 2, 0, 0.4), L('同一個單體「葡萄糖」，串出澱粉與纖維素兩種天然聚合物', 'One monomer, glucose, builds both starch and cellulose'), COL.yellow);

    /* 左：單體供應區 */
    const aS = fin(s, 2, 0.2, 0.4);
    O3.panel(c, 24, 90, 210, 380, { a: aS, col: COL.yellow });
    P(c, aS, L('單體', 'Monomer'), 129, 118, COL.yellow, 22, 'center', false, 196);
    T(c, aS, L('葡萄糖', 'Glucose'), 129, 154, COL.yellow, 22, 'center');
    withA(c, aS, () => {
      SLOT2.forEach((sl, j) => {
        /* 該格最近一次被取走 → 0.3 s 後補上新的一顆 */
        let al = 1;
        U2.forEach(d => { if (d.slot === j) al = Math.min(al, 1 - bump(u, d.tf - 0.02, d.tf, d.tf + 0.3, d.tf + 0.55)); });
        if (al <= 0.02) return;
        const bob = Math.sin(t * 2.3 + j * 1.3) * 3;
        O3.hexGlucose(c, sl.x, sl.y + bob, 22 * (0.7 + 0.3 * al), COL.yellow, { a: al, glow: j === 0 });
      });
      T(c, 1, 'C₆H₁₂O₆', 129, 402, COL.white, 22, 'center');
      T(c, 1, L('小分子單醣', 'Simple sugar'), 129, 438, COL.dim, 22, 'center');
    });

    /* 上軌：澱粉 */
    const aTop = fin(s, 2, 0.6, 0.5);
    O3.panel(c, 248, 90, 684, 192, { a: aTop, col: COL.teal });
    T(c, aTop, L('澱粉（米飯・馬鈴薯・麵包）', 'Starch (rice, potato, bread)'), 266, 116, COL.teal, 22, 'left');
    P(c, aTop, L('天然聚合物', 'Natural polymer'), 918, 116, COL.teal, 22, 'right');

    /* 下軌：纖維素 */
    const aBot = fin(s, 2, 4.4, 0.5);
    O3.panel(c, 248, 292, 684, 178, { a: aBot, col: COL.green });
    T(c, aBot, L('纖維素（棉花・麻・植物細胞壁）', 'Cellulose (cotton, linen, cell walls)'), 266, 316, COL.green, 22, 'left');
    P(c, aBot, L('天然聚合物', 'Natural polymer'), 918, 316, COL.green, 22, 'right');

    /* 纖維束收緊後的光帶掃過 */
    const bandA = seg(u, 8.6, 9.0);
    if (bandA > 0.02) {
      const bx = 280 + ((t * 150) % 640);
      c.save();
      W5.rr(c, 262, 334, 656, 104, 10); c.clip();
      const g = c.createLinearGradient(bx - 50, 0, bx + 50, 0);
      g.addColorStop(0, 'rgba(155,232,157,0)'); g.addColorStop(0.5, 'rgba(155,232,157,' + (0.16 * bandA).toFixed(3) + ')'); g.addColorStop(1, 'rgba(155,232,157,0)');
      c.fillStyle = g; c.fillRect(bx - 50, 334, 100, 104);
      c.restore();
    }

    /* 鍵（已到位的單體之間） */
    U2.forEach(d => {
      if (u < d.ta) return;
      const p = u2Parent(d, u, t); if (!p) return;
      const q = u2Pos(d, u, t);
      const k = ease(seg(u, d.ta - 0.04, d.ta + 0.14));
      const col = d.lane === 's' ? COL.teal : COL.green;
      O3.bond(c, p.x, p.y, lerp(p.x, q.x, k), lerp(p.y, q.y, k), { col, lw: d.lane === 's' ? 4.5 : 4 });
    });
    /* 纖維素鏈間氫鍵橫梯 */
    for (let r = 0; r < 2; r++) {
      for (let i = 0; i < 12; i++) {
        const A = cePos(r, i, u, t), B = cePos(r + 1, i, u, t);
        const k0 = 7.3 + i * 0.07 + r * 0.12;
        O3.naturalAttract(c, A.x + 23, A.y + 4, B.x + 23, B.y - 4, seg(u, k0, k0 + 0.35), t, { col: COL.yellow, lw: 2.2 });
      }
    }
    /* 已到位單體 */
    U2.forEach(d => {
      if (u < d.ta) return;
      const q = u2Pos(d, u, t);
      const land = seg(u, d.ta, d.ta + 0.3);
      const sq = 1 + 0.18 * Math.sin(land * Math.PI) * (1 - land);
      const fade = d.lane === 's' && d.kind === 'm' && d.i >= 11 ? 1 - 0.25 * (d.i - 10) : 1;
      O3.hexGlucose(c, q.x, q.y, (d.lane === 's' ? 15 : 13) * sq, COL.yellow, { a: fade, glow: land < 1 && land > 0 });
    });
    /* 澱粉尾端「…」 */
    const dotA = seg(u, 4.4, 4.7);
    if (dotA > 0.02) withA(c, dotA, () => {
      for (let k = 0; k < 3; k++) {
        const p = stMain(12.6 + k * 0.35, t);
        W5.ball(c, p.x, p.y, 4, COL.teal);
      }
    });
    /* 釋出的水分子（脫水聚合） */
    let firstS = true, firstC = true;
    U2.forEach(d => {
      const p = u2Parent(d, u, t); if (!p) return;
      const q = u2Pos(d, u, t);
      const lbl = d.lane === 's' && firstS;
      if (d.lane === 's') firstS = false; else if (d.row === 0) firstC = false;
      waterPuff(c, (p.x + q.x) / 2, (p.y + q.y) / 2, u, d.ta, d.lane === 's' ? 7.5 : 6, lbl, d.lane === 's' ? 22 : 10);
    });
    /* 飛行中的葡萄糖 */
    U2.forEach(d => {
      if (u < d.tf || u >= d.ta) return;
      const k = ease(seg(u, d.tf, d.ta));
      const sl = SLOT2[d.slot], q = u2Pos(d, u, t);
      const pt = qb(sl, { x: (sl.x + q.x) / 2, y: Math.min(sl.y, q.y) - 60 }, q, k);
      c.save(); c.translate(pt.x, pt.y); c.rotate((1 - k) * Math.PI * 0.67);
      O3.hexGlucose(c, 0, 0, lerp(22, d.lane === 's' ? 15 : 13, k), COL.yellow, { glow: true });
      c.restore();
    });

    /* 說明文字 */
    P(c, bump(u, 1.5, 1.9, 4.2, 4.5), L('脫水聚合：接合處放出 H₂O，形成化學鍵', 'Dehydration: each new bond releases H₂O'), 590, 260, WATER_LBL, 22, 'center');
    T(c, seg(u, 4.6, 5.0), L('彎曲分支長鏈：植物儲存能量（動物對應：肝糖）', 'Coiled, branched chain: plant energy store'), 590, 262, COL.white, 22, 'center');
    T(c, seg(u, 8.4, 8.8), L('筆直平行＋鏈間氫鍵 ➔ 緊密成束、強韌', 'Straight chains + H-bonds ➔ tough bundles'), 590, 450, COL.white, 22, 'center');

    O3.caption(c, fin(s, 2, 9.2, 0.5), L('必背：澱粉、纖維素、肝糖的單體全部都是「葡萄糖」！', 'Key fact: starch, cellulose and glycogen ALL have glucose as their monomer!'), COL.yellow);
  }

  /* ================================================================
     第 3 步：胺基酸串聯 → 摺疊成螺旋＋片狀
     ================================================================ */
  const AAN = 20, HXN = 9;   /* q 0..9 螺旋；q 10..19 片狀（兩股反向＋轉角） */
  const SLOT3 = [];
  for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) SLOT3.push({ x: 92 + q * 94, y: 206 + r * 50 });
  const aaTa = i => 1.2 + i * 0.19;
  const foldK = (q, u) => ease(seg(u, 5.4 + q * 0.05, 6.7 + q * 0.05));
  const lineP = (q, t) => ({ x: 316 + q * 28.5, y: 206 + 6 * Math.sin(q * 0.9 + t * 1.6), d: 0 });
  function helixP(q, t) {
    const ph = q * 1.745 + t * 0.9;
    return { x: 330 + q * 19.5 + 9 * Math.cos(ph), y: 204 + 40 * Math.sin(ph), d: Math.cos(ph) };
  }
  function sheetP(q) {
    if (q <= 14) return { x: 572 + (q - 10) * 50, y: 172 + 5 * Math.cos(q * Math.PI), d: 0 };
    if (q <= 15) { const a = (q - 14) * Math.PI; return { x: 772 + 30 * Math.sin(a), y: 204 - 32 * Math.cos(a), d: 0 }; }
    return { x: 772 - (q - 15) * 50, y: 236 + 5 * Math.cos(q * Math.PI), d: 0 };
  }
  function foldP(q, t) {
    if (q <= HXN) return helixP(q, t);
    if (q < HXN + 1) {
      const A = helixP(HXN, t), B = sheetP(HXN + 1), k = ease(q - HXN);
      return { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), d: A.d * (1 - k) };
    }
    return sheetP(q);
  }
  function protP(q, u, t) {
    const A = lineP(q, t), B = foldP(q, t), k = foldK(q, u);
    return { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), d: B.d * k };
  }

  /* 小圖示：蠶繭＋絲、羊毛捲曲纖維、肌肉纖維束 */
  function iconSilk(c, x, y, t) {
    c.save();
    /* 絲線 */
    c.lineCap = 'round';
    const path = () => { c.beginPath(); for (let q = 0; q <= 20; q++) { const xx = x + 14 + q * 3.2, yy = y + 4 * Math.sin(q * 0.6 + t * 1.5); q ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } };
    c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = 5; path(); c.stroke();
    c.strokeStyle = '#f7e9f2'; c.lineWidth = 2.6; path(); c.stroke();
    const sx = x + 14 + ((t * 40) % 64);
    W5.glow(c, sx, y + 4 * Math.sin((sx - x - 14) / 3.2 * 0.6 + t * 1.5), 10, '#ffffff', 0.7);
    /* 繭 */
    const g = c.createLinearGradient(x - 34, y - 14, x + 8, y + 14);
    g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#d9ccb0');
    c.fillStyle = g; c.strokeStyle = 'rgba(11,26,21,0.7)'; c.lineWidth = 1.8;
    c.beginPath(); c.ellipse(x - 14, y, 24, 15, -0.15, 0, TAU); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.ellipse(x - 14, y, 24, 15, -0.15, 0, TAU); c.clip();
    c.strokeStyle = 'rgba(160,140,110,0.55)'; c.lineWidth = 1;
    for (let k = -4; k <= 4; k++) { c.beginPath(); c.moveTo(x - 40 + k * 8, y - 16); c.lineTo(x - 20 + k * 8, y + 16); c.stroke(); }
    c.restore();
    c.restore();
  }
  function iconWool(c, x, y, t) {
    c.save(); c.lineCap = 'round';
    for (let r = 0; r < 3; r++) {
      const yy0 = y - 12 + r * 12;
      const path = () => { c.beginPath(); for (let q = 0; q <= 24; q++) { const xx = x - 50 + q * 4.2, yy = yy0 + 5 * Math.sin(q * 0.9 + r * 1.4 + t * 1.2); q ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } };
      c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = 6; path(); c.stroke();
      c.strokeStyle = WOOL; c.lineWidth = 3.4; path(); c.stroke();
    }
    c.restore();
  }
  function iconMuscle(c, x, y, t) {
    const sq = 1 - 0.07 * (0.5 + 0.5 * Math.sin(t * 2.4));
    c.save(); c.translate(x, y); c.scale(sq, 1 + (1 - sq) * 0.8);
    for (let r = 0; r < 3; r++) {
      const yy = -12 + r * 12;
      const g = c.createLinearGradient(0, yy - 6, 0, yy + 6);
      g.addColorStop(0, '#ff9a8c'); g.addColorStop(1, '#b8443a');
      c.fillStyle = g; W5.rr(c, -50, yy - 6, 100, 12, 6); c.fill();
      c.strokeStyle = 'rgba(11,26,21,0.7)'; c.lineWidth = 1.4; c.stroke();
      c.strokeStyle = 'rgba(255,230,220,0.55)'; c.lineWidth = 1.2;
      for (let k = -42; k <= 42; k += 8) { c.beginPath(); c.moveTo(k, yy - 4); c.lineTo(k, yy + 4); c.stroke(); }
    }
    c.restore();
  }

  function drawStep3(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 3, 0, 0.4), L('多種「胺基酸」單體串聯摺疊，構成生命體的蛋白質', 'Amino acid monomers link and fold into proteins'), COL.teal);

    /* 左：胺基酸單體池 */
    const a1 = fin(s, 3, 0.2, 0.45);
    O3.panel(c, 24, 90, 232, 380, { a: a1, col: COL.pink });
    P(c, a1, L('單體', 'Monomer'), 140, 118, COL.pink, 22, 'center', false, 220);
    T(c, a1, L('胺基酸', 'Amino acid'), 140, 154, COL.pink, 22, 'center');
    withA(c, a1, () => {
      SLOT3.forEach((sl, j) => {
        let al = 1;
        for (let i = 0; i < AAN; i++) if (i % 8 === j) { const tf = aaTa(i) - 0.5; al = Math.min(al, 1 - bump(u, tf - 0.02, tf, tf + 0.3, tf + 0.55)); }
        if (al <= 0.02) return;
        const ax = sl.x + Math.sin(t * 2.3 + j * 1.7) * 4, ay = sl.y + Math.cos(t * 2.1 + j) * 3;
        O3.aminoBead(c, ax, ay, 14 * (0.7 + 0.3 * al), AA[j % 4], { a: al, glow: true });
      });
      T(c, 1, L('C、H、O、N 等元素', 'Has C, H, O, N…'), 140, 406, COL.white, 22, 'center');
      T(c, 1, L('小分子（非聚合物）', 'Small, NOT polymer'), 140, 440, COL.dim, 22, 'center');
    });

    /* 右：蛋白質 */
    const a2 = fin(s, 3, 0.8, 0.5);
    O3.panel(c, 270, 90, 662, 272, { a: a2, col: COL.teal });
    P(c, a2, L('天然聚合物：蛋白質', 'Natural polymer: Protein'), 601, 118, COL.teal, 22, 'center', false, 400);

    let nA = 0;
    for (let i = 0; i < AAN; i++) if (u >= aaTa(i)) nA++;
    withA(c, a2, () => {
      /* 片狀鏈間吸引虛線 */
      [[10, 19], [11, 18], [12, 17], [13, 16]].forEach(([qa, qb2], j) => {
        if (nA <= qb2) return;
        const A = protP(qa, u, t), B = protP(qb2, u, t);
        const k0 = 6.9 + j * 0.13;
        O3.naturalAttract(c, A.x, A.y + 11, B.x, B.y - 11, seg(u, k0, k0 + 0.4), t, { col: COL.yellow, lw: 2.2 });
      });
      /* 骨架線（解析式取樣，平順不打結） */
      let backRuns = [], frontRuns = [];
      /* 螺旋外圍的半透明圓柱（摺好後浮現，幫助看出「繞圈」） */
      const cyl = foldK(HXN, u);
      if (cyl > 0.02) withA(c, cyl * (0.75 + 0.25 * Math.sin(t * 2)), () => {
        const g = c.createLinearGradient(0, 158, 0, 252);
        g.addColorStop(0, 'rgba(77,210,255,0.05)'); g.addColorStop(0.5, 'rgba(77,210,255,0.16)'); g.addColorStop(1, 'rgba(77,210,255,0.05)');
        c.fillStyle = g; W5.rr(c, 312, 156, 212, 96, 40); c.fill();
        c.strokeStyle = 'rgba(77,210,255,0.35)'; c.lineWidth = 1.5; c.setLineDash([5, 6]); c.lineDashOffset = -t * 10; c.stroke();
      });
      if (nA >= 2) {
        const pts = [], qMax = nA - 1;
        for (let q = 0; q <= qMax + 1e-6; q += 0.1) pts.push(protP(Math.min(q, qMax), u, t));
        /* 依前後分段：後面的骨架先畫、較暗 */
        const runs = []; let cur = null;
        for (let k = 1; k < pts.length; k++) {
          const fr = (pts[k - 1].d + pts[k].d) / 2 >= 0;
          if (!cur || cur.fr !== fr) { cur = { fr, pts: [pts[k - 1]] }; runs.push(cur); }
          cur.pts.push(pts[k]);
        }
        backRuns = runs.filter(r => !r.fr); frontRuns = runs.filter(r => r.fr);
        backRuns.forEach(r => O3.polymerChain(c, r.pts, mixHex(WOOL, '#0b1a15', 0.35), 3.5));
      }
      /* 胺基酸珠（依深度由後往前畫） */
      const beads = [];
      for (let i = 0; i < nA; i++) beads.push({ i, p: protP(i, u, t) });
      beads.sort((a, b) => a.p.d - b.p.d);
      const drawBead = ({ i, p }) => {
        const land = seg(u, aaTa(i), aaTa(i) + 0.3);
        const r = 11 * (1 + 0.16 * p.d) * (1 + 0.2 * Math.sin(land * Math.PI) * (1 - land));
        const col = mixHex(AA[i % 4], '#0b1a15', 0.34 * (1 - p.d) / 2 * foldK(i, u));
        O3.aminoBead(c, p.x, p.y, r, col, { glow: land > 0 && land < 1 ? AA[i % 4] : null });
      };
      beads.filter(b => b.p.d < 0).forEach(drawBead);
      frontRuns.forEach(r => O3.polymerChain(c, r.pts, WOOL, 3.5));
      beads.filter(b => b.p.d >= 0).forEach(drawBead);
      /* 釋出水分子 */
      for (let i = 1; i < AAN; i++) {
        const A = protP(i - 1, u, t), B = protP(i, u, t);
        waterPuff(c, (A.x + B.x) / 2, (A.y + B.y) / 2, u, aaTa(i), 7.5, i === 1);
      }
      /* 飛行中的胺基酸 */
      for (let i = 0; i < AAN; i++) {
        const ta = aaTa(i), tf = ta - 0.5;
        if (u < tf || u >= ta) continue;
        const k = ease(seg(u, tf, ta));
        const sl = SLOT3[i % 8], q = lineP(i, t);
        const pt = qb(sl, { x: (sl.x + q.x) / 2, y: Math.min(sl.y, q.y) - 70 }, q, k);
        O3.aminoBead(c, pt.x, pt.y, lerp(14, 11, k), AA[i % 4], { glow: AA[i % 4] });
      }
      /* 結構標籤 */
      const lk = seg(u, 7.0, 7.4);
      P(c, lk, L('螺旋', 'Helix'), 418, 276, COL.teal, 22, 'center');
      P(c, lk, L('片狀', 'Sheet'), 672, 276, COL.yellow, 22, 'center');
      T(c, bump(u, 1.5, 1.9, 5.1, 5.4), L('胺基酸一顆顆接上，接合處放出 H₂O', 'Amino acids link up, releasing H₂O'), 601, 312, COL.white, 22, 'center');
      T(c, seg(u, 7.4, 7.8), L('長鏈摺疊成立體結構 ➔ 蛋白質', 'The chain folds into a 3-D protein'), 601, 312, COL.white, 22, 'center');
      T(c, seg(u, 8.4, 8.8), L('補充：天然橡膠（橡膠樹採集）也是天然聚合物', 'Also natural: rubber from rubber trees'), 601, 342, COL.dim, 22, 'center');
    });

    /* 三張實例小卡 */
    const cards = [
      { x: 270, lbl: L('蠶絲', 'Silk'), col: COL.pink, icon: iconSilk },
      { x: 496, lbl: L('羊毛', 'Wool'), col: COL.yellow, icon: iconWool },
      { x: 722, lbl: L('肌肉・酵素', 'Muscle·Enzyme'), col: COL.green, icon: iconMuscle }
    ];
    cards.forEach((cd, k) => {
      const t0 = 7.6 + k * 0.35;
      const ca = seg(u, t0, t0 + 0.35);
      if (ca <= 0.02) return;
      const pop = back(ca), cx = cd.x + 105;
      c.save(); c.translate(cx, 421); c.scale(pop, pop); c.translate(-cx, -421);
      const flash = bump(u, t0, t0 + 0.2, t0 + 0.4, t0 + 0.9);
      O3.panel(c, cd.x, 374, 210, 96, { a: ca, col: cd.col, lw: 2.2 + 2 * flash });
      withA(c, ca, () => cd.icon(c, cx, 404, t));
      T(c, ca, cd.lbl, cx, 448, cd.col, 22, 'center');
      c.restore();
    });

    O3.caption(c, fin(s, 3, 9.0, 0.5), L('蛋白質的單體是「胺基酸」；蠶絲、羊毛的主要成分都是蛋白質！', 'Proteins are chains of amino acids — silk and wool are protein fibers!'), COL.teal);
  }

  /* ================================================================
     第 4 步：分類小遊戲
     ================================================================ */
  function itemWater(c, x, y, sc, t) {
    O3.naturalWater(c, x, y + 6 * sc, 30 * sc, Math.PI / 2 + 0.15 * Math.sin(t * 1.8), {});
  }
  function itemGlucose(c, x, y, sc, t) {
    c.save(); c.translate(x, y); c.rotate(0.08 * Math.sin(t * 1.5));
    O3.hexGlucose(c, 0, 0, 42 * sc, COL.yellow, { glow: true, lw: Math.max(1.4, 2.4 * sc) });
    c.restore();
  }
  function itemStarch(c, x, y, sc, t) {
    const pos = i => ({ x: x + (i - 4) * 30 * sc, y: y - 8 * sc + 14 * sc * Math.sin(i * 0.8 + t * 1.6) });
    const br = k => { const p = pos(4); return { x: p.x + (14 + 28 * k) * sc, y: p.y + (30 + 8 * k) * sc }; };
    for (let i = 1; i < 9; i++) { const A = pos(i - 1), B = pos(i); O3.bond(c, A.x, A.y, B.x, B.y, { col: COL.teal, lw: Math.max(1.5, 4 * sc) }); }
    O3.bond(c, pos(4).x, pos(4).y, br(0).x, br(0).y, { col: COL.teal, lw: Math.max(1.5, 4 * sc) });
    O3.bond(c, br(0).x, br(0).y, br(1).x, br(1).y, { col: COL.teal, lw: Math.max(1.5, 4 * sc) });
    for (let i = 0; i < 9; i++) { const p = pos(i); O3.hexGlucose(c, p.x, p.y, 12 * sc, COL.yellow, { lw: Math.max(1, 2 * sc), ringO: sc > 0.6 }); }
    [0, 1].forEach(k => { const p = br(k); O3.hexGlucose(c, p.x, p.y, 12 * sc, COL.yellow, { lw: Math.max(1, 2 * sc), ringO: sc > 0.6 }); });
    /* 兩端「…」表示更長 */
    [-1, 1].forEach(sg => { for (let k = 1; k <= 2; k++) W5.ball(c, x + sg * (130 + k * 10) * sc, pos(sg < 0 ? 0 : 8).y, 3 * sc + 0.8, COL.teal); });
  }
  function itemProtein(c, x, y, sc, t) {
    const N = 22, pts = [];
    for (let k = 0; k < N; k++) {
      const an = k * 2.399 + t * 0.5, rad = 48 * Math.sqrt((k + 0.5) / N);
      pts.push({ x: x + Math.cos(an) * rad * sc, y: y + Math.sin(an) * rad * 0.86 * sc, d: Math.sin(an) });
    }
    O3.polymerChain(c, pts, WOOL, Math.max(1.4, 3.5 * sc));
    pts.map((p, k) => ({ p, k })).sort((a, b) => a.p.d - b.p.d).forEach(({ p, k }) => {
      O3.aminoBead(c, p.x, p.y, 11 * sc * (0.9 + 0.12 * p.d), mixHex(AA[k % 4], '#0b1a15', 0.18 * (1 - p.d)));
    });
  }

  const BIN = { L: { x: 30, xF: 18, col: COL.coral }, R: { x: 495, xF: 492, col: COL.green } };
  /* 收束：4 個都分類完後，分類箱升到畫面中央並放大（lk 0..1） */
  const liftK = u => ease(seg(u, 8.4, 9.1));
  const binGeo = (B, lk) => {
    const x = lerp(B.x, B.xF, lk), y = lerp(322, 118, lk), w = lerp(435, 450, lk), h = lerp(148, 336, lk);
    return { x, y, w, h, hy: y + lerp(24, 36, lk), ly: y + lerp(44, 66, lk),
      row: r => y + lerp(70, 140, lk) + r * lerp(46, 118, lk), ix: x + lerp(46, 70, lk), tx: x + lerp(100, 134, lk) };
  };
  const ITEMS = [
    { draw: itemWater, poly: false, half: 44, binSc: 0.5, finSc: 1.0, row: 0,
      sub: () => L('只有 3 顆原子', 'Only 3 atoms'), list: () => L('水 H₂O・二氧化碳 CO₂', 'Water H₂O · CO₂') },
    { draw: itemGlucose, poly: false, half: 46, binSc: 0.42, finSc: 0.85, row: 1,
      sub: () => L('構成聚合物的「小分子單體」', 'A small monomer building block'), list: () => L('葡萄糖・胺基酸（單體）', 'Glucose · amino acid') },
    { draw: itemStarch, poly: true, half: 150, binSc: 0.24, finSc: 0.32, row: 0,
      sub: () => L('數千個葡萄糖串成的巨分子', 'Thousands of linked glucose units'), list: () => L('澱粉・纖維素・肝糖', 'Starch, cellulose, glycogen') },
    { draw: itemProtein, poly: true, half: 56, binSc: 0.4, finSc: 0.85, row: 1,
      sub: () => L('上千至數十萬個單體連接而成', 'Thousands+ of linked monomers'), list: () => L('蛋白質・塑膠・合成纖維', 'Proteins, plastics, synthetics') }
  ];
  const itT0 = k => 0.6 + k * 1.75;

  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 4, 0, 0.4), L('考場一秒判別：是小分子單體，還是聚合物？', 'Exam quick-check: small molecule or polymer?'), COL.yellow);

    /* 題目膠囊 */
    const qa = fin(s, 4, 0.3, 0.4);
    let judging = 0;
    ITEMS.forEach((it, k) => { const t0 = itT0(k); judging = Math.max(judging, bump(u, t0 + 0.5, t0 + 0.6, t0 + 1.2, t0 + 1.3)); });
    if (qa > 0.02) withA(c, qa, () => W5.glow(c, 480, 106, 90, COL.yellow, 0.08 + 0.18 * judging * (0.5 + 0.5 * Math.sin(t * 14))));
    const lk = liftK(u);
    P(c, qa * (1 - lk), L('這是聚合物嗎？', 'Is it a polymer?'), 480, 106, COL.yellow, 22, 'center');

    /* 兩個分類箱 */
    const ba = fin(s, 4, 0.4, 0.45);
    ['L', 'R'].forEach(side => {
      const B = BIN[side];
      let flash = 0;
      ITEMS.forEach((it, k) => { if ((it.poly ? 'R' : 'L') === side) { const tl = itT0(k) + 2.45; flash = Math.max(flash, bump(u, tl - 0.05, tl + 0.05, tl + 0.2, tl + 0.8)); } });
      const done = side === 'L' ? seg(u, itT0(1) + 2.45, itT0(1) + 2.8) : seg(u, itT0(3) + 2.45, itT0(3) + 2.8);
      const G = binGeo(B, lk);
      if (ba > 0.02) withA(c, ba, () => W5.glow(c, G.x + G.w / 2, G.y + G.h / 2, lerp(240, 300, lk), B.col, 0.05 + 0.12 * flash + 0.06 * done * (0.5 + 0.5 * Math.sin(t * 2.5 + (side === 'L' ? 0 : 1.6)))));
      O3.panel(c, G.x, G.y, G.w, G.h, { a: ba, col: B.col, lw: 2.2 + 2.5 * flash + 1.2 * lk, bg: 'rgba(16,40,33,0.9)' });
      T(c, ba, side === 'L' ? L('✕ 小分子（非聚合物）', '✕ Small molecule (NOT polymer)') : L('✔ 聚合物（巨大分子）', '✔ Polymer (macromolecule)'), G.x + 18, G.hy, B.col, lerp(22, 24, lk), 'left');
      withA(c, ba * 0.5, () => { c.strokeStyle = B.col; c.lineWidth = 1.2; c.beginPath(); c.moveTo(G.x + 16, G.ly); c.lineTo(G.x + G.w - 16, G.ly); c.stroke(); });
    });

    /* 題目：滑入 → 停頓 → 判定 → 縮小／放大 → 落入分類箱 */
    ITEMS.forEach((it, k) => {
      const t0 = itT0(k);
      if (u < t0) return;
      const B = BIN[it.poly ? 'R' : 'L'];
      const G = binGeo(B, lk);
      const slot = { x: G.ix, y: G.row(it.row) };
      const ks = seg(u, t0, t0 + 0.5);
      const jk = seg(u, t0 + 1.3, t0 + 1.75);           /* 判定 */
      const fk = ease(seg(u, t0 + 1.4, t0 + 1.9));       /* 縮小／放大 */
      const mk = ease(seg(u, t0 + 1.95, t0 + 2.45));     /* 飛入分類箱 */
      const fbSc = it.poly ? lerp(1, 1.3, fk) : lerp(1, 0.6, fk);
      let x = 480, y = lerp(20, 196, back(ks));
      y += mk > 0 ? 0 : Math.sin(t * 2.4) * 3 * seg(u, t0 + 0.5, t0 + 0.7);
      let sc = fbSc;
      if (mk > 0) {
        const arc = qb({ x: 480, y: 196 }, { x: (480 + slot.x) / 2, y: 150 }, slot, mk);
        x = arc.x; y = arc.y; sc = lerp(fbSc, it.binSc, mk);
      }
      if (mk >= 1) { sc = lerp(it.binSc, it.finSc, lk); y += Math.sin(t * 2 + k * 1.7) * (1.5 + 3 * lk); }
      c.save();
      c.globalAlpha *= seg(u, t0, t0 + 0.25);
      /* 回饋特效：小分子向內收、聚合物向外放射 */
      const fx = bump(u, t0 + 1.4, t0 + 1.5, t0 + 1.8, t0 + 2.0);
      if (fx > 0.02 && mk <= 0) {
        c.save(); c.strokeStyle = it.poly ? COL.green : COL.coral; c.lineWidth = 3; c.lineCap = 'round';
        c.globalAlpha *= fx;
        for (let q = 0; q < 8; q++) {
          const an = q / 8 * TAU + 0.2, R0 = it.half * fbSc + 14;
          const ph = seg(u, t0 + 1.4, t0 + 1.9);
          if (it.poly) {
            const r0 = R0 + 4 + 16 * ph, r1 = r0 + 14;
            c.beginPath(); c.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0 * 0.6); c.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1 * 0.6); c.stroke();
          } else {
            const r0 = R0 + 30 - 18 * ph, r1 = r0 - 12;
            W5.arrow(c, x + Math.cos(an) * r0, y + Math.sin(an) * r0, x + Math.cos(an) * r1, y + Math.sin(an) * r1, COL.coral, 3, 9);
          }
        }
        c.restore();
      }
      it.draw(c, x, y, sc, t);
      c.restore();

      /* 「？」停頓 */
      const qk = bump(u, t0 + 0.5, t0 + 0.65, t0 + 1.2, t0 + 1.3);
      T(c, qk, '？', 480 + it.half + 30, 176 + Math.sin(t * 6) * 4, COL.yellow, 30, 'center');
      /* 判定章 */
      const out = 1 - seg(u, t0 + 1.95, t0 + 2.2);
      O3.okBadge(c, 480 + it.half * fbSc + 32, 168, 22, it.poly, jk * out);
      T(c, jk * out, it.sub(), 480, 266, COL.white, 22, 'center');
      O3.stamp(c, it.poly ? L('✔ 聚合物', '✔ Polymer') : L('✕ 小分子', '✕ Small molecule'), 480, 302, it.poly ? COL.green : COL.coral, jk, out, 22, 320);
      /* 分類箱清單 */
      T(c, seg(u, t0 + 2.35, t0 + 2.7), it.list(), G.tx, slot.y, COL.white, 22, 'left');
    });

    O3.caption(c, fin(s, 4, 9.2, 0.5), L('口訣：單體是磚塊＝小分子；蓋好的長城（澱粉、蛋白質）才是聚合物！', 'Monomers are bricks; polymers (starch, protein) are the giant wall!'), COL.green);
  }

  W5.register('mono', {
    canvas: 'cvs-mono',
    steps: [11, 11, 11, 11],
    draw(c, s) {
      O3.backdrop(c);
      if (s.n === 1) drawStep1(c, s);
      else if (s.n === 2) drawStep2(c, s);
      else if (s.n === 3) drawStep3(c, s);
      else drawStep4(c, s);
    }
  });
})();
