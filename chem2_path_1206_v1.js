/* ==================================================================
   chem2_path_1206_v1.js ｜ 催化劑：低山路（tab2 子頁 path，cvs-path，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）、chem2_profile_1206_v1.js（window.C2Profile，須先載入）。
   位能圖完全沿用 C2Profile（同一組 G 座標、同配色、同軸字「位能／反應進行的方向」、同款箭頭與小球）；本檔只加低山路、催化劑顆粒、計數牌。
   版面（四步固定，不跳位）：
     左大半＝放熱位能圖（C2Profile.EXO：反應物 y286、山頂 y146、生成物 y398）。低山路＝同起點同終點、山頂降到 y226（降低 80 px）。
       活化能括號：原本 Ea（黃）固定 x＝100、低山路 Ea（綠）固定 x＝128；第 4 步逆方向：高牆 Ea逆（珊瑚）x＝690、低山路 Ea逆（綠）x＝666；反應熱 x＝620。
       催化劑顆粒（灰）固定在山的內部 (340, 332)，字「催化劑」在 y＝378。
       分子小球從左平台前緣 x≈160 出發往山上衝；翻過去的落到右平台堆成一小堆（生成物，橘）。
     右上卡（716～936, 96～276）＝計數牌「翻過去的分子」：兩欄比較「沒有催化劑／有催化劑」（數字＋量條）。
     右下卡（716～936, 330～470）＝本步重點（四行依序出現）。蓋章 (826, 303)（兩卡之間）。標題 y＝58、字幕 y＝504。
   顏色：反應物藍 #4dd2ff、生成物橘 #ff8040、催化劑灰 #b8c4c0、活化能黃 #ffe066、低山路綠 #33cc99、反應熱 C3.COL.exo；
         第 4 步沿用 profile／第三課：矮牆（放熱方向，向右）C3.COL.fwd 青、高牆（吸熱方向，向左）C3.COL.rev 珊瑚。
   四步（steps [11,10,12.5,12]）：
     1 原本的高山 — 軸與白色山路畫出、黃色 Ea 括號；13 顆藍球依序往山上衝，能量不夠的滾回、只有 2 顆翻過去（計數牌「沒有催化劑」數到 2）。
     2 加入催化劑 — 灰色催化劑顆粒落進來（標「催化劑」），山路還沒變：分子照樣衝原本的高山、全部滾回；計數牌「有催化劑」欄顯示「?」。
     3 開出低山路 — 從催化劑發綠光，綠色低山路由左往右畫出（虛線→實線），綠色 Ea 括號從原本高度縮到新山頂（括號變小）；
       同一批分子（同樣 13 個能量，＝同樣的溫度）改走低山路：翻過去 7 顆，計數牌兩欄 2 vs 7。
     4 起點終點不變 — 起點、終點兩條水平虛線拉滿全寬（標「起點不變／終點不變」）；x＝620 反應熱括號（兩條路一樣）；
       右側標出逆方向的高牆 Ea逆（珊瑚）與低山路 Ea逆（綠），山頂的降低量（黃帶）左右兩邊一樣 →「正、逆一起變快」；藍球往右、橘球往左都在翻低山路。
   【示意／簡化（黃區）】
     ① 位能圖沒有刻度、不寫 kJ；高度只是示意：原本 Ea 140 px、低山路 Ea 60 px（降低 80 px）、反應熱 112 px、Ea逆 252 → 172 px。
     ② 13 顆分子的能量是手排的固定數列（44, 96, 30, 172, 82, 20, 108, 50, 74, 40, 186, 88, 34 px），不是實際的能量分布；
        「沒有催化劑 2 顆／有催化劑 7 顆」只是示意倍率（真實反應常是好幾個數量級），不代表真實比例。
        第 3 步刻意用同一組能量重跑，表示「同樣的溫度、同一批分子」，差別只在山的高度。
     ③ 用「一顆小球沿曲線滾」比喻一次碰撞的能量夠不夠；滾回＝碰撞後彈開不反應。小球在同一條路上排隊時可能彼此穿過（一維示意）。
        出發間隔 0.6～0.8 秒、翻山 2 秒都是時間壓縮。
     ④ 低山路畫成一座較矮的單峰山；真實的催化途徑常是多個小山（多個步驟）——本頁只強調「活化能較低」，多步驟留給後面的 steps 子頁。
     ⑤ 催化劑顆粒只是示意（灰色不規則小塊，畫在山的內部表示「它參與反應、提供另一條路」），不代表催化劑的位置或形狀；不畫器材、不畫手。
        第 2 步顆粒由上方落下只是「加入」的示意。
     ⑥ 第 4 步逆方向只示範幾顆橘球往左走（其中 1 顆翻過去變回藍球）；方向膠囊、黃帶（降低量）都是幾何示意。
     ⑦ draw 為時間純函式（只看 s.n／s.u／s.t／s.k），顆粒形狀用 W5.hash，無 Math.random。
   字級：畫布文字全部 22px 以上（字幕 22、標題 24、計數數字 26、蓋章 24）。

   ─────────────── 匯出：window.C2Path（給動手做 lab_hill 與 rates 動畫借用「低山路」畫法；只匯出，不影響本檔行為）───────────────
     C2Path.DROP                          低山路比原本山頂低多少（px，預設 80）
     C2Path.LOW                           放熱圖的低山路能階 { yR:286, yP:226, yE:398 }（＝C2Profile.EXO 山頂下移 DROP）
     C2Path.lowLevels(lv?, drop?)         任意能階 lv（預設 C2Profile.EXO）把山頂下移 drop → 新能階（起點、終點不變）
     C2Path.lowSpec(lv?, drop?, g?)       同上，直接回傳可畫的曲線規格（＝C2Profile.spec(lowLevels(...), g)）
     C2Path.drawLowPath(c, a, S, o?)      畫綠色低山路：o.k 由左往右畫出 0..1、o.solid 0..1（0＝虛線、1＝實線，中間交叉淡換）、
                                          o.lw（預設 3.6）、o.col（預設綠 #33cc99）、o.glow 0..1 整條綠光、o.shade 是否畫陰影（預設 false）
     C2Path.eaBracket(c, a, x, yBase, yTop, col, o?)   活化能括號（雙頭箭頭＋從山頂拉過來的虛線）：o.peakX 虛線另一端（預設山頂 x）、
                                          o.k 0..1 括號頂端從 o.yFrom（預設＝yTop）滑到 yTop（「括號變小」動畫）
     C2Path.grains(c, a, x, y, t, o?)     催化劑灰色顆粒一小堆：o.n 顆數（預設 7）、o.drop 0..1 落下進度、o.label 是否寫「催化劑」（預設 true）、o.glow 0..1 綠光
     C2Path.stream(c, a, S, tries, u, t, o?) → { n, times }
                                          分子小球依序往山上衝：tries＝[{ t0, e, dir? }]（e＝能量，px，從起點往上量；dir 'f' 往右（預設）/'r' 往左）；
                                          e ≥ 牆高就翻過去，否則衝到 e 的高度滾回。o.pile（預設 true）翻過去的往右平台堆一小堆；o.gcol 翻山光暈色；
                                          回傳 n＝u 秒時已翻過去的顆數、times＝每顆翻過去的抵達秒（給計數牌用）
     C2Path.pairMini(c, a, box, lv?, o?)  小位能圖：白色原本的山＋綠色低山路疊在同一張（用 C2Profile.mini；o.drop、o.dh）
     C2Path.TRIES                         本檔第 1／3 步用的 13 個分子能量（px），可借來做「同樣溫度」的比較
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined' || typeof window.C2Profile === 'undefined') return;
  const PF = window.C2Profile;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T;
  const STEPS = [11, 10, 12.5, 12];

  /* ══════════════ 版面 ══════════════ */
  const COLS = PF.COLS, G = PF.G, BR = PF.BALL_R;
  const DROP = 80;
  const lowLevels = (lv, drop) => { lv = lv || PF.EXO; return { yR: lv.yR, yP: lv.yP + (drop == null ? DROP : drop), yE: lv.yE }; };
  const lowSpec = (lv, drop, g) => PF.spec(lowLevels(lv, drop), g);
  const LOW = lowLevels(PF.EXO);
  const SE = PF.spec(PF.EXO), SL = PF.spec(LOW);
  const EA_X = PF.EA_X, EA2_X = 128, DH_X = 620, EAR_X = 690, EAR2_X = 666;
  const GX = 340, GY = 332;                          /* 催化劑顆粒 */
  const CARD1 = { x: 716, y: 96, w: 220, h: 180 }, CARD2 = { x: 716, y: 330, w: 220, h: 140 };
  const SX = 826, SY = 303;
  const DXL = 42;                                     /* 出發點在左平台前緣 x≈160（避開 x＝100／128 的括號） */
  const SLOTS = (() => {                              /* 右平台生成物堆：4＋3＋2＋1 */
    const out = [], rows = [[520, 543, 566, 589], [531.5, 554.5, 577.5], [543, 566], [554.5]];
    rows.forEach((r, j) => r.forEach(x => out.push({ x, dy: -j * 20 })));
    return out;
  })();

  /* ══════════════ 低山路畫法（匯出） ══════════════ */
  function drawLowPath(c, a, S, o) {
    o = o || {}; if (a <= 0.02) return;
    const k = o.k == null ? 1 : clamp01(o.k), sol = o.solid == null ? 1 : clamp01(o.solid), col = o.col || COLS.catPath, lw = o.lw || 3.6;
    if (o.glow > 0.02) PF.drawCurve(c, a * o.glow * 0.5, S, { k, col, lw: lw * 4, shade: false, halo: false });
    if (sol < 0.99) PF.drawCurve(c, a * (1 - sol), S, { k, col, lw, dash: [12, 9], shade: false });
    if (sol > 0.01) PF.drawCurve(c, a * sol, S, { k, col, lw, shade: o.shade === true, shadeCol: col });
    /* 畫出中的筆尖 */
    if (k > 0.01 && k < 0.99) {
      const x = lerp(S.x0, S.x1, k);
      C3.withA(c, a, () => W5.glow(c, x, PF.curveY(S, x), 22, col, 0.7));
    }
  }
  function eaBracket(c, a, x, yBase, yTop, col, o) {
    o = o || {}; if (a <= 0.02) return;
    const yT = lerp(o.yFrom == null ? yTop : o.yFrom, yTop, o.k == null ? 1 : ease(o.k));
    const px = o.peakX == null ? G.xp : o.peakX;
    PF.levelLine(c, a, Math.min(x, px) - 12 + (x < px ? 0 : 20), Math.max(x, px) + (x < px ? -8 : 12), yT, col);
    PF.vArrow(c, a, x, yBase, yT, col);
  }
  function grains(c, a, x, y, t, o) {
    o = o || {}; if (a <= 0.02) return;
    const n = o.n || 7, drop = o.drop == null ? 1 : o.drop;
    if (o.glow > 0.02) C3.withA(c, a * o.glow, () => W5.glow(c, x, y, 70, COLS.catPath, 0.35));
    for (let i = 0; i < n; i++) {
      const h1 = W5.hash(i * 3.7 + 11), h2 = W5.hash(i * 5.3 + 2), h3 = W5.hash(i * 9.1 + 7);
      const gx = x + (i - (n - 1) / 2) * 15 + (h1 - 0.5) * 8, gy = y + (i % 2 ? 6 : -7) + (h2 - 0.5) * 6;
      const di = clamp01((drop - i * 0.08) / 0.5), fy = lerp(gy - 110 - h3 * 30, gy, 1 - Math.pow(1 - di, 2));
      if (di <= 0.01) continue;
      const r = 9 + h3 * 3, rot = h1 * TAU + 0.12 * Math.sin(t * 1.6 + i);
      C3.withA(c, a * clamp01(di * 3), () => {
        c.save(); c.translate(gx, fy + 0.8 * Math.sin(t * 2.2 + i * 1.3)); c.rotate(rot);
        c.beginPath();
        for (let q = 0; q < 6; q++) {
          const an = q / 6 * TAU, rr = r * (0.72 + 0.3 * W5.hash(i * 17 + q * 3.3));
          if (q) c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); else c.moveTo(Math.cos(an) * rr, Math.sin(an) * rr);
        }
        c.closePath();
        c.fillStyle = COLS.cat; c.fill(); c.lineWidth = 2; c.strokeStyle = '#5f6d68'; c.stroke();
        c.fillStyle = 'rgba(246,243,234,0.55)'; c.beginPath(); c.arc(-r * 0.3, -r * 0.3, r * 0.22, 0, TAU); c.fill();
        c.restore();
      });
      /* 閃光（顆粒輪流亮一下） */
      const tw = Math.max(0, Math.sin(t * 1.3 + i * 2.1));
      if (di >= 1 && tw > 0.9) C3.withA(c, a * (tw - 0.9) * 8, () => W5.glow(c, gx, gy, 14, '#f6f3ea', 0.5));
    }
    if (o.label !== false) T(c, a * clamp01(drop * 1.5 - 0.5), L('催化劑', 'Catalyst'), x, y + 46, COLS.cat, 22, 'center', false, 140);
  }
  /* 依序衝山的分子 */
  function plan(S, tries) {
    let j = 0;
    return tries.map((tr, i) => {
      const dir = tr.dir || 'f', H = dir === 'f' ? S.yR - S.yP : S.yE - S.yP, cross = tr.e >= H;
      const h = cross ? 1.2 : tr.e / H, d = cross ? 2.0 : 0.8 + 1.0 * h;
      const A = { side: dir === 'f' ? 'L' : 'R', kind: dir === 'f' ? 'R' : 'P', tIn: tr.tIn == null ? tr.t0 - 0.4 : tr.tIn, seed: i * 1.7,
        dxL: tr.dxL == null ? DXL : tr.dxL, dxR: tr.dxR == null ? 0 : tr.dxR, trips: [{ t0: tr.t0, d, h }] };
      let slot = -1;
      if (cross && dir === 'f') { slot = j++; if (slot < 4 && tr.dxR == null) A.dxR = SLOTS[slot].x - PF.homeX(S, 'R'); }
      return { A, cross, ta: tr.t0 + d, end: tr.t0 + d, slot, dir };
    });
  }
  function stream(c, a, S, tries, u, t, o) {
    o = o || {};
    const P = plan(S, tries), pile = o.pile !== false, times = [];
    let n = 0;
    P.forEach(p => {
      if (p.cross) { times.push(p.ta); if (u >= p.ta) n++; }
      const keepPile = pile && p.cross && p.dir === 'f';
      if (u >= p.end + (keepPile ? 0 : 0.01)) {
        if (!keepPile) return;
        /* 生成物堆：落地後滑到自己的位置 */
        const sl = SLOTS[Math.min(p.slot, SLOTS.length - 1)], land = PF.ballPos(S, p.A, p.end + 0.001, t);
        const g = ease(seg(u, p.ta, p.ta + 0.4)), y0 = S.yE - BR;
        const x = lerp(land.x, sl.x, g), y = lerp(land.y, y0 + sl.dy, g) - Math.sin(Math.PI * g) * 10;
        PF.drawBall(c, x, y + 0.8 * Math.sin(t * 2.4 + p.slot), BR, COLS.prod, { a: a * (o.pileA == null ? 1 : o.pileA) });
        return;
      }
      const b = PF.ballPos(S, p.A, u, t);
      const fade = p.cross ? (pile && p.dir === 'f' ? 1 : 1 - seg(u, p.end - 0.35, p.end)) : 1 - seg(u, p.end - 0.35, p.end);
      const ba = a * b.a * fade;
      if (ba <= 0.02) return;
      const gcol = o.gcol || COLS.ea;
      PF.drawBall(c, b.x, b.y, BR, b.kind === 'R' ? COLS.react : COLS.prod, { a: ba, glow: gcol, glowA: 0.6 * b.glow, spin: b.spin });
      if (b.cross) C3.withA(c, a, () => C3.flash(c, S.xp, S.yP - 20, Math.sin(Math.PI * seg(b.cross.k, 0.4, 0.62)), gcol, 24));
    });
    return { n, times };
  }
  function pairMini(c, a, box, lv, o) {
    o = o || {}; lv = lv || PF.EXO;
    PF.mini(c, a, box, lv, { dh: o.dh, balls: o.balls });
    PF.mini(c, a, box, lowLevels(lv, o.drop), { col: COLS.catPath, balls: false });
  }

  /* ══════════════ 卡片 ══════════════ */
  function counterCard(c, a, nA, nB, fA, fB, bState, t) {
    if (a <= 0.02) return;
    const x = CARD1.x, y = CARD1.y, w = CARD1.w;
    C3.panel(c, x, y, w, CARD1.h, { a, bg: 'rgba(11,26,21,0.82)' });
    T(c, a, L('翻過去的分子', 'Made it over'), x + w / 2, y + 26, COL.white, 22, 'center', false, w - 28);
    const row = (yy, lab, n, col, fl, alpha, q) => {
      if (alpha <= 0.02) return;
      T(c, alpha, lab, x + 14, yy, col, 22, 'left', false, 150);
      if (fl > 0.02) C3.withA(c, alpha * fl, () => W5.glow(c, x + w - 28, yy, 30, col, 0.6));
      T(c, alpha, q ? '?' : String(n), x + w - 16, yy, col, 26, 'right', true);
      C3.meterBar(c, x + 14, yy + 18, w - 28, 16, q ? 0 : n / 10, col, { a: alpha });
    };
    row(y + 68, L('沒有催化劑', 'No catalyst'), nA, COLS.ea, fA, a, false);
    const qa = bState === 'q' ? 0.55 + 0.45 * Math.sin((t || 0) * 4) : 1;
    row(y + 132, L('有催化劑', 'Catalyst'), nB, COLS.catPath, fB, a * (bState == null ? 0.35 : 1) * (bState === 'q' ? qa : 1), bState !== 'n');
  }
  function noteCard(c, a, lines, u) {
    if (a <= 0.02) return;
    C3.panel(c, CARD2.x, CARD2.y, CARD2.w, CARD2.h, { a, bg: 'rgba(11,26,21,0.82)' });
    lines.forEach((ln, i) => {
      const la = a * ease(seg(u, ln[3], ln[3] + 0.5));
      T(c, la, L(ln[0], ln[1]), CARD2.x + 14, CARD2.y + 26 + i * 30, ln[2], 22, 'left', false, CARD2.w - 28);
    });
  }
  const flashOf = (times, u) => { let f = 0; times.forEach(ta => { const d = u - ta; if (d >= 0 && d < 0.8) f = Math.max(f, 1 - d / 0.8); }); return f; };
  const countTo = (times, u) => times.filter(ta => u >= ta).length;
  function endLabels(c, a) {
    T(c, a, L('反應物', 'Reactants'), PF.homeX(SE, 'L'), SE.yR + 32, COLS.react, 22, 'center', false, 110);
    T(c, a, L('生成物', 'Products'), PF.homeX(SE, 'R'), SE.yE + 32, COLS.prod, 22, 'center', false, 110);
  }
  function base(c, k, o) {
    o = o || {};
    C3.backdrop(c, {});
    PF.drawAxes(c, k, G, { k: o.axK == null ? 1 : o.axK });
    PF.drawCurve(c, k * (o.cvA == null ? 1 : o.cvA), SE, { k: o.cvK == null ? 1 : o.cvK });
    endLabels(c, k * (o.lbA == null ? 1 : o.lbA));
  }
  const swap = (u, a) => [1 - ease(seg(u, a - 0.3, a)), ease(seg(u, a, a + 0.3))];
  /* 黃色原本 Ea（x＝100）＋字 */
  function eaOld(c, a, zh, en, col) {
    if (a <= 0.02) return;
    eaBracket(c, a, EA_X, SE.yR, SE.yP, col || COLS.ea);
    T(c, a, L(zh, en), EA_X + 14, 176, col || COLS.ea, 22, 'left', false, 120);
  }

  /* ══════════════ 分子能量（第 1、3 步同一組＝同樣的溫度） ══════════════ */
  const TRIES = [44, 96, 30, 172, 82, 20, 108, 50, 74, 40, 186, 88, 34];
  const IDLE = tIn => ({ t0: 99, e: 0, tIn });       /* 下一顆在起點等著（小抖動），讓最後一秒也有動態 */
  const tries1 = TRIES.map((e, i) => ({ t0: 1.3 + i * 0.6, e }));
  const tries3 = TRIES.map((e, i) => ({ t0: 2.8 + i * 0.6, e }));
  const tries2 = [38, 90, 26, 64, 112, 48, 80, 30, 100, 56].map((e, i) => ({ t0: 0.6 + i * 0.8, e }));
  const N1 = plan(SE, tries1).filter(p => p.cross).length;       /* ＝2 */
  const N3 = plan(SL, tries3).filter(p => p.cross).length;      /* ＝7 */

  /* ───────── 第 1 步：原本的高山 ───────── */
  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    base(c, k, { axK: ease(seg(u, 0, 0.9)), cvK: ease(seg(u, 0.4, 1.4)), lbA: ease(seg(u, 1.0, 1.5)) });
    const ea = ease(seg(u, 1.4, 2.0));
    eaOld(c, ea, '活化能 Ea', 'Ea');
    C3.withA(c, ea * (0.5 + 0.5 * Math.sin(t * 3)), () => W5.glow(c, EA_X, (SE.yR + SE.yP) / 2, 50, COLS.ea, 0.16));
    const r = stream(c, ease(seg(u, 0.8, 1.2)), SE, tries1.concat([IDLE(9.4)]), u, t);
    counterCard(c, ease(seg(u, 0.6, 1.2)), r.n, 0, flashOf(r.times, u), 0, null);
    noteCard(c, ease(seg(u, 0.6, 1.2)), [
      ['原本的高山', 'The original hill', COL.white, 0.6],
      ['活化能 Ea 很高', 'Ea is high', COLS.ea, 1.8],
      ['大多滾回來', 'Most roll back', COLS.dim, 3.4],
      ['翻過去的很少', 'Few get over', COLS.ea, 9.0]
    ], u);
    C3.stamp(c, L('翻過去的很少', 'Only a few'), SX, SY, COLS.ea, seg(u, 9.4, 10.0), k, 24, 236);
    C3.title(c, k, L('原本的高山', 'The original peak'));
    const [o1, o2] = swap(u, 5.2);
    C3.caption(c, k * o1 * ease(seg(u, 0.4, 0.9)), L('原本的反應要翻過一座高山：從反應物到山頂的活化能 Ea 很高', 'The original reaction must cross a high hill: its activation energy Ea is large'), COL.yellow);
    C3.caption(c, k * o2, L('分子不斷往山上衝，大多能量不夠、滾回來，翻過去的很少', 'Molecules keep charging uphill; most roll back — only a few get over'), COL.yellow);
  }

  /* ───────── 第 2 步：加入催化劑 ───────── */
  function step2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    base(c, 1);
    eaOld(c, 1, '活化能 Ea', 'Ea');
    const dr = seg(u, 1.0, 3.2);
    grains(c, 1, GX, GY, t, { drop: dr, glow: 0.4 * Math.sin(Math.PI * seg(u, 2.8, 4.4)) });
    stream(c, 1, SE, tries1, 99, t);                 /* 第 1 步翻過去的 2 顆留在右邊 */
    stream(c, 1, SE, tries2.concat([IDLE(9.0)]), u, t, { pile: false });
    counterCard(c, 1, N1, 0, 0, 0, 'q', t);
    noteCard(c, 1, [
      ['催化劑（灰色）', 'Catalyst (grey)', COLS.cat, 1.2],
      ['只加一點點', 'Just a little', COL.white, 2.6],
      ['反應前後不變', 'Unchanged after', COL.white, 5.4],
      ['山路還沒變', 'Same hill so far', COLS.dim, 7.0]
    ], u);
    C3.stamp(c, L('加入催化劑', 'Catalyst added'), SX, SY, COLS.cat, seg(u, 3.2, 3.8), k, 24, 236);
    C3.title(c, k, L('加入催化劑', 'Add a catalyst'));
    const [o1, o2] = swap(u, 5.0);
    C3.caption(c, k * o1 * ease(seg(u, 0.4, 0.9)), L('加入少量催化劑（灰色顆粒），它會參與反應', 'Add a little catalyst (grey grains) — it takes part in the reaction'), COL.yellow);
    C3.caption(c, k * o2, L('催化劑本身在反應前後不會改變，可以重複使用', 'The catalyst itself is unchanged by the reaction and can be reused'), COL.yellow);
  }

  /* ───────── 第 3 步：開出低山路 ───────── */
  function step3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    base(c, 1, { cvA: 1 - 0.5 * ease(seg(u, 1.6, 2.4)) });
    const pk = ease(seg(u, 0.6, 2.0)), sol = ease(seg(u, 2.0, 2.6));
    drawLowPath(c, 1, SL, { k: pk, solid: sol, glow: 0.6 * Math.sin(Math.PI * seg(u, 1.8, 3.2)) });
    grains(c, 1, GX, GY, t, { glow: 0.3 + 0.5 * Math.sin(Math.PI * seg(u, 0.2, 2.4)) });
    /* 原本 Ea（黃）＋ 字換成「原本 Ea」 */
    eaBracket(c, 1, EA_X, SE.yR, SE.yP, COLS.ea);
    const lc = ease(seg(u, 2.2, 2.7));
    T(c, 1 - lc, L('活化能 Ea', 'Ea'), EA_X + 14, 176, COLS.ea, 22, 'left', false, 120);
    T(c, lc, L('原本 Ea', 'Old Ea'), EA_X + 14, 176, COLS.ea, 22, 'left', false, 120);
    /* 低山路 Ea（綠）：從原本高度縮到新山頂 */
    const ga = ease(seg(u, 2.2, 2.5));
    eaBracket(c, ga, EA2_X, SL.yR, SL.yP, COLS.catPath, { yFrom: SE.yP, k: seg(u, 2.4, 3.3) });
    T(c, ease(seg(u, 3.1, 3.6)), L('新 Ea', 'New Ea'), EA2_X + 18, 212, COLS.catPath, 22, 'left', false, 80);
    const fadeOld = 1 - ease(seg(u, 0, 0.5));
    stream(c, fadeOld, SE, tries1, 99, t);
    const r = stream(c, 1, SL, tries3.concat([IDLE(11.0)]), u, t, { gcol: COLS.catPath });
    counterCard(c, 1, N1, r.n, 0, flashOf(r.times, u), u < 2.8 ? 'q' : 'n', t);
    noteCard(c, 1, [
      ['低山路（綠）', 'Lower path', COLS.catPath, 1.0],
      ['新的 Ea 較小', 'Smaller Ea', COLS.catPath, 3.0],
      ['同樣的溫度', 'Same temp.', COL.white, 3.8],
      ['翻過去的變多', 'More get over', COLS.catPath, 10.4]
    ], u);
    C3.stamp(c, L('活化能低 → 變快', 'Lower Ea → faster'), SX, SY, COLS.catPath, seg(u, 11.0, 11.6), k, 24, 236);
    C3.title(c, k, L('開出低山路', 'A lower path opens'));
    const [o1, o2] = swap(u, 5.6);
    C3.caption(c, k * o1 * ease(seg(u, 0.4, 0.9)), L('催化劑提供另一條路：活化能較低的低山路（起點、終點都一樣）', 'The catalyst offers another route: a lower-Ea path with the same start and end'), COL.yellow);
    C3.caption(c, k * o2, L('同樣的溫度、同一批分子，翻得過低山路的明顯變多 → 反應變快', 'Same temperature, same molecules: far more get over the lower path → faster'), COL.yellow);
  }

  /* ───────── 第 4 步：起點終點不變 ───────── */
  const tries4 = [
    { t0: 1.0, e: 40 }, { t0: 1.8, e: 70, dir: 'r', dxR: -18 }, { t0: 2.6, e: 90 }, { t0: 3.8, e: 120, dir: 'r', dxR: -18 },
    { t0: 4.6, e: 30 }, { t0: 5.6, e: 196, dir: 'r', dxR: -18 }, { t0: 6.4, e: 80 }, { t0: 7.8, e: 90, dir: 'r', dxR: -18 },
    { t0: 8.4, e: 50 }, { t0: 9.0, e: 104 }, { t0: 9.8, e: 140, dir: 'r', dxR: -18 }
  ].map(o => Object.assign({ dxR: 0 }, o));
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    base(c, 1, { cvA: 0.5 });
    drawLowPath(c, 1, SL, {});
    grains(c, 1, GX, GY, t, { label: true });
    /* 起點、終點：水平虛線拉滿全寬（脈動） */
    const lk = ease(seg(u, 0.4, 1.6)), pul = 0.75 + 0.25 * Math.sin(t * 3.2);
    if (lk > 0.02) {
      PF.levelLine(c, pul, G.x0, lerp(G.x0, G.right, lk), SE.yR, COLS.curve, { lw: 2.6, dash: [9, 6] });
      PF.levelLine(c, pul, G.x0, lerp(G.x0, G.right, lk), SE.yE, COLS.curve, { lw: 2.6, dash: [9, 6] });
    }
    const la = ease(seg(u, 1.4, 1.9));
    T(c, la, L('起點不變', 'Same start'), 600, SE.yR - 14, COLS.curve, 22, 'right', false, 130);
    T(c, la, L('終點不變', 'Same finish'), G.x0 - 4, SE.yE - 14, COLS.curve, 22, 'left', false, 130);
    /* 反應熱（兩條路一樣） */
    const dh = ease(seg(u, 2.2, 2.8));
    if (dh > 0.02) {
      C3.withA(c, dh, () => W5.glow(c, DH_X, (SE.yR + SE.yE) / 2, 40, COLS.exo, 0.16));
      PF.vArrow(c, dh, DH_X, SE.yR, SE.yE, COLS.exo, { single: true });
      T(c, dh, L('反應熱', 'Heat'), DH_X - 14, 318, COLS.exo, 22, 'right', false, 120);
      T(c, ease(seg(u, 2.8, 3.3)), L('兩條路一樣', 'Same both'), DH_X - 14, 346, COLS.exo, 22, 'right', false, 120);
    }
    /* 正方向：矮牆（黃 → 青）＋ 低山路 Ea（綠） */
    const cw = ease(seg(u, 4.0, 4.6)), lowCol = C3.mixHex(COLS.ea, COLS.low, cw);
    eaBracket(c, 1, EA_X, SE.yR, SE.yP, lowCol);
    T(c, 1 - cw, L('原本 Ea', 'Old Ea'), EA_X + 14, 176, COLS.ea, 22, 'left', false, 120);
    T(c, cw, L('矮牆 Ea正', 'Low Ea fwd'), EA_X + 14, 176, COLS.low, 22, 'left', false, 136);
    eaBracket(c, 1, EA2_X, SL.yR, SL.yP, COLS.catPath);
    T(c, 1, L('新 Ea', 'New Ea'), EA2_X + 18, 212, COLS.catPath, 22, 'left', false, 80);
    /* 逆方向：高牆 Ea逆（珊瑚）→ 低山路 Ea逆（綠），降低同樣高度 */
    const ra = ease(seg(u, 4.4, 5.0)), rg = ease(seg(u, 5.4, 5.7));
    eaBracket(c, ra, EAR_X, SE.yE, SE.yP, COLS.high);
    T(c, ra, L('高牆 Ea逆', 'High Ea rev'), EAR2_X - 14, 176, COLS.high, 22, 'right', false, 130);
    eaBracket(c, rg, EAR2_X, SL.yE, SL.yP, COLS.catPath, { yFrom: SE.yP, k: seg(u, 5.6, 6.4) });
    /* 黃帶：山頂降低量（左、中、右三處一樣） */
    const ya = ease(seg(u, 6.6, 7.2)) * (0.75 + 0.25 * Math.sin(t * 3.6));
    if (ya > 0.02) {
      C3.withA(c, ya, () => {
        c.save(); c.fillStyle = W5.rgba(COLS.ea, 0.5);
        [EA_X, EAR_X].forEach(x => { W5.rr(c, x - 11, SE.yP, 22, SL.yP - SE.yP, 6); c.fill(); });
        c.restore();
      });
      PF.vArrow(c, ya, G.xp, SE.yP + 4, SL.yP - 4, COLS.ea, { lw: 3.5, ticks: false });
    }
    T(c, ease(seg(u, 6.8, 7.3)), L('降低一樣多', 'Same drop'), G.xp, 118, COLS.ea, 22, 'center', false, 170);
    /* 方向小球：藍球往右、橘球往左，都走低山路 */
    stream(c, 1, SL, tries4.concat([IDLE(10.6)]), u, t, { pile: false, gcol: COLS.catPath });
    counterCard(c, 1, N1, N3, 0, 0, 'n', t);
    noteCard(c, 1, [
      ['起點終點不變', 'Same start & end', COL.white, 1.4],
      ['反應熱不變', 'Same heat', COLS.exo, 2.8],
      ['正、逆 Ea 同降', 'Both Ea drop', COLS.ea, 6.8],
      ['正、逆都變快', 'Both get faster', COLS.catPath, 8.4]
    ], u);
    C3.stamp(c, L('正、逆一起變快', 'Both ways faster'), SX, SY, COLS.catPath, seg(u, 9.2, 9.8), k, 24, 236);
    C3.title(c, k, L('起點終點不變', 'Start and finish unchanged'));
    const [o1, o2] = swap(u, 4.4);
    C3.caption(c, k * o1 * ease(seg(u, 0.4, 0.9)), L('起點和終點的高度都沒變：兩條路的反應熱一樣，催化劑不改變反應熱', 'Start and finish stay put: both paths have the same heat of reaction'), COL.yellow);
    C3.caption(c, k * o2, L('逆方向的高牆也降低同樣的高度 → 正、逆反應一起變快', 'The reverse high wall drops by the same amount → both directions speed up'), COL.yellow);
  }

  W5.register('path', {
    canvas: 'cvs-path',
    steps: STEPS,
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });

  /* ══════════════ 匯出（給 lab_hill／rates 借用低山路） ══════════════ */
  window.C2Path = {
    DROP, LOW, COLS, TRIES,
    lowLevels, lowSpec, drawLowPath, eaBracket, grains, stream, pairMini
  };
})();
