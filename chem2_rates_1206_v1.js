/* ==================================================================
   chem2_rates_1206_v1.js ｜ 催化劑同時加快正、逆反應（tab3 子頁 rates，cvs-rates，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）、
         chem2_profile_1206_v1.js（window.C2Profile：位能圖座標軸、曲線、小球、能階 EXO、配色）、
         chem2_path_1206_v1.js（window.C2Path：綠色低山路、Ea 括號、催化劑顆粒、分子衝山 stream）——這兩支須先載入，否則本檔不註冊；
         chem2_race_1206_v1.js（window.C2Race：K_R／K_L 速率常數、N／NEQ 平衡 60%、配色）——沒載入時用同值的備用常數。
   位能圖完全沿用 C2Profile／C2Path（同一組能階 EXO：反應物 y286、山頂 y146、生成物 y398；低山路山頂下移 C2Path.DROP＝80 px），
   只是把橫向縮窄放在左邊（自訂 g＝{ ox:50, oy:444, top:100, right:600, x0:70, xa:170, xp:300, xb:430, x1:540 }），右邊留給速率卡。
   版面（四步固定，不跳位）：
     左（x 50～600）＝可逆反應位能圖。括號固定 x：矮牆 Ea正（青）90、低山路 Ea正（綠）116；高牆 Ea逆（珊瑚）588、低山路 Ea逆（綠）564。
       括號字：左側字 x＝130 左對齊、右側字 x＝550 右對齊；原本（青／珊瑚）y＝172、低山路（綠）y＝204。
       方向膠囊 y＝112：「正反應 →」x＝225、「← 逆反應」x＝430。催化劑顆粒 (300, 330)，字「催化劑」y＝376。
       第 4 步左邊換成濃度－時間圖：C3.graph(100, 150, 556, 430, 30 s, 100%)，縱軸「生成物比例」、橫軸「時間（s）」。
     右上卡（616～936, 92～290）＝「反應速率（平衡時）」：兩根長條「正反應速率」（青）y＝172、「逆反應速率」（珊瑚）y＝240，
       長條起點 x＝636、基本長 82 px（最長 220）；倍率字 x＝916 右對齊。
     右下卡（616～936, 352～470）＝本步重點（三行依序出現）。蓋章 (776, 321)（兩卡之間）。標題 y＝58、字幕 y＝504。
   顏色：反應物藍 #4dd2ff、生成物橘 #ff8040、催化劑灰 #b8c4c0、門檻／平衡黃 #ffe066、低山路綠 #33cc99；
         正反應＝矮牆（放熱方向，向右）C3.COL.fwd 青、逆反應＝高牆（吸熱方向，向左）C3.COL.rev 珊瑚（同 profile 第 4 步／第三課）；
         第 4 步曲線：沒有催化劑灰 #a3b8b0、有催化劑綠 #33cc99、平衡 60% 黃色虛線（同 race 的長條與黃色虛線）。
   四步（steps [11,11,11,12]）：
     1 正反應與逆反應 — 軸與白色山路畫出；左側青色「矮牆 Ea正」、右側珊瑚「高牆 Ea逆」括號；藍球往右衝矮牆（青光）、
       橘球往左衝高牆（珊瑚光），兩邊都是大多滾回、偶爾翻過去；翻過去時右上卡對應的速率長條閃一下；蓋章「兩個方向都在翻」。
     2 兩道牆一起降低 — 灰色催化劑顆粒落下、發綠光，綠色低山路由左往右畫出（虛線→實線）；綠色 Ea正、Ea逆 括號從原本山頂高度
       一起縮到新山頂（兩個括號縮短一樣長）；兩根原本括號頂端出現黃帶（降低量）＋山頂黃色箭頭「降低一樣多」；之後分子改走低山路。
     3 兩邊速率同樣加快 — 同一批分子（同一組能量＝同樣溫度）改走低山路，兩個方向翻過去的都變多；
       右上卡兩根長條一起變長（原長度留虛線框），都標「× 2.3」，下方膠囊「同樣加快」、「正 ＝ 逆」；蓋章「兩邊同樣加快」。
     4 平衡不移動 — 位能圖淡出、換成濃度－時間圖（生成物比例）：灰線（沒有催化劑）慢慢上升、綠線（有催化劑）較快到平台，
       兩條最後停在同一高度 60%（黃色虛線）；字籤「兩條停在同一高度」、膠囊「動態平衡：第三課」、蓋章「平衡不移動、產量不變」；
       曲線畫完後光點沿兩線持續流動。
   【示意／簡化（黃區）】
     ① 位能圖沒有刻度、不寫 kJ；高度只是示意（同 path）：Ea正 140 → 60 px、Ea逆 252 → 172 px，兩者都降低 80 px。
        本頁把 profile／path 的位能圖橫向縮窄（山腳到山頂 130 px），只改橫向比例，能階高度不變。
     ② 分子能量是手排的固定數列：往右 [50,150,90,30,110,160,75,40]、往左 [130,262,190,100,210,270,180,150]（px，從起點往上量）；
        原本兩邊各翻過去 2 顆，改走低山路後兩邊各 5 顆——只是示意「同樣溫度、同一批分子，翻過去的變多」，不代表真實比例。
        用「一顆小球沿曲線滾」比喻一次碰撞的能量夠不夠；滾回＝碰撞後彈開不反應。出發間隔 1.15 秒、翻山 2 秒為時間壓縮。
     ③ 速率長條畫的是「平衡時」的正反應速率與逆反應速率（兩者相等，所以一樣長）；高牆那邊翻得過的比例較小，
        但平衡時生成物較多（60%），所以每秒翻過去的分子數仍與正反應相等——這一層本頁不畫，只在此註明。
     ④ 倍率「× 2.3」取自 race 子頁（右瓶約 11 s、左瓶約 25 s 到平衡，25 ÷ 11 ≈ 2.3），讓兩頁數字一致；
        真實催化劑常讓速率快好幾個數量級。長條長度 82 px → 約 186 px 為示意。
        「活化能降低一樣多 → 正、逆速率乘上同樣倍率」是簡化說法（假設碰撞頻率等其他因素不變）。
     ⑤ 第 4 步曲線＝60% ×（1 − e^(−k·t)），k 用 race 的 K_R（≈0.289/s，有催化劑）與 K_L（≈0.127/s，沒有）；
        平衡 60% 是 race 假設的數字。時間軸 0～30 s、縱軸 0～100% 不標其他刻度；曲線是平滑的理想化曲線（race 瓶內是一顆一顆跳）。
     ⑥ 催化劑顆粒只是示意（灰色小塊畫在山的內部，同 path 畫法），不代表位置或形狀；不畫器材、不畫手。
     ⑦ draw 為時間純函式（只看 s.n／s.u／s.t／s.k），無 Math.random。
   字級：畫布文字全部 22px 以上（字幕 22、標題 24、倍率 24、蓋章 24）；英文太長時以 maxWidth 縮字，下限 22px（QA 檢查）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined' || typeof window.C2Profile === 'undefined' || typeof window.C2Path === 'undefined') return;
  const PF = window.C2Profile, PA = window.C2Path, RC = window.C2Race || null;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const STEPS = [11, 11, 11, 12];

  /* ══════════════ 版面與顏色 ══════════════ */
  const COLS = PF.COLS;                     /* react, prod, cat, ea, catPath, low(青), high(珊瑚), dim … */
  const FWD = COLS.low, REV = COLS.high, GRN = COLS.catPath, GRAY = (RC && RC.COLS.dim) || '#a3b8b0', EQC = (RC && RC.COLS.eq) || '#ffe066';
  const G2 = { ox: 50, oy: 444, top: 100, right: 600, x0: 70, xa: 170, xp: 300, xb: 430, x1: 540 };
  const SE = PF.spec(PF.EXO, G2), SL = PA.lowSpec(PF.EXO, null, G2);
  const EA_X = 90, EA2_X = 116, EAR_X = 588, EAR2_X = 564, LBL_L = 130, LBL_R = 550, LY1 = 172, LY2 = 204;
  const GX = 300, GY = 330;
  const CARD1 = { x: 616, y: 92, w: 320, h: 198 }, CARD2 = { x: 616, y: 352, w: 320, h: 118 };
  const SX = 776, SY = 321;
  const BAR = { x: 636, w: 220, h: 26, base: 82, yF: 172, yR: 240 };
  /* race 的數值（沒載入時用同值備用） */
  const NEQ = RC ? RC.NEQ : 12, NN = RC ? RC.N : 20, FEQ = NEQ / NN;
  const K_R = RC ? RC.K_R : Math.log(24) / 11, K_L = RC ? RC.K_L : Math.log(24) / 25;
  const MULT = K_R / K_L, MULT_S = '× ' + MULT.toFixed(1);

  /* ══════════════ 分子（同一組能量＝同樣溫度） ══════════════ */
  const E_F = [50, 150, 90, 30, 110, 160, 75, 40], E_R = [130, 262, 190, 100, 210, 270, 180, 150];
  const mk = (list, dir, t0, gap) => list.map((e, i) => ({ t0: t0 + i * gap, e, dir, dxR: 0 }));
  const IDLE = (tIn, dir) => ({ t0: 99, e: 0, tIn, dir, dxR: 0 });
  const F1 = mk(E_F, 'f', 1.3, 1.15), R1 = mk(E_R, 'r', 1.9, 1.15);
  const F3 = mk(E_F, 'f', 0.4, 1.15), R3 = mk(E_R, 'r', 0.95, 1.15);
  const F2a = mk([50, 90], 'f', 0.4, 1.4), R2a = mk([130], 'r', 1.0, 1.4);
  const F2b = mk([110, 40, 160, 75], 'f', 4.6, 1.3), R2b = mk([190, 100, 270], 'r', 5.2, 1.4);

  /* ══════════════ 小工具 ══════════════ */
  const swap = (u, a) => [1 - ease(seg(u, a - 0.3, a)), ease(seg(u, a, a + 0.3))];
  const flashOf = (times, u) => { let f = 0; times.forEach(ta => { const d = u - ta; if (d >= 0 && d < 0.9) f = Math.max(f, 1 - d / 0.9); }); return f; };
  function endLabels(c, a, S) {
    T(c, a, L('反應物', 'Reactants'), PF.homeX(S, 'L'), S.yR + 32, COLS.react, 22, 'center', false, 110);
    T(c, a, L('生成物', 'Products'), PF.homeX(S, 'R'), S.yE + 32, COLS.prod, 22, 'center', false, 110);
  }
  function base(c, a, o) {
    o = o || {};
    PF.drawAxes(c, a, G2, { k: o.axK == null ? 1 : o.axK });
    PF.drawCurve(c, a * (o.cvA == null ? 1 : o.cvA), SE, { k: o.cvK == null ? 1 : o.cvK });
    endLabels(c, a * (o.lbA == null ? 1 : o.lbA), SE);
  }
  /* 原本的兩道牆：矮牆 Ea正（青，左）、高牆 Ea逆（珊瑚，右） */
  function wallFwd(c, a) {
    if (a <= 0.02) return;
    PA.eaBracket(c, a, EA_X, SE.yR, SE.yP, FWD, { peakX: G2.xp });
    T(c, a, L('矮牆 Ea正', 'Low Ea fwd'), LBL_L, LY1, FWD, 22, 'left', false, 130);
  }
  function wallRev(c, a) {
    if (a <= 0.02) return;
    PA.eaBracket(c, a, EAR_X, SE.yE, SE.yP, REV, { peakX: G2.xp });
    T(c, a, L('高牆 Ea逆', 'High Ea rev'), LBL_R, LY1, REV, 22, 'right', false, 130);
  }
  /* 低山路的兩個綠括號（kF／kR：從原本山頂高度縮下來的進度） */
  function lowBrackets(c, a, kF, kR, la) {
    if (a <= 0.02) return;
    PA.eaBracket(c, a, EA2_X, SL.yR, SL.yP, GRN, { peakX: G2.xp, yFrom: SE.yP, k: kF });
    PA.eaBracket(c, a, EAR2_X, SL.yE, SL.yP, GRN, { peakX: G2.xp, yFrom: SE.yP, k: kR });
    T(c, a * la, L('新 Ea正', 'New Ea fwd'), LBL_L, LY2, GRN, 22, 'left', false, 130);
    T(c, a * la, L('新 Ea逆', 'New Ea rev'), LBL_R, LY2, GRN, 22, 'right', false, 130);
  }
  /* 黃帶：兩個括號頂端的降低量（一樣長）＋山頂往下箭頭 */
  function dropBands(c, a, t) {
    if (a <= 0.02) return;
    const ya = a * (0.75 + 0.25 * Math.sin(t * 3.6));
    C3.withA(c, ya, () => {
      c.save(); c.fillStyle = W5.rgba(COLS.ea, 0.5);
      [EA_X, EAR_X].forEach(x => { W5.rr(c, x - 11, SE.yP, 22, SL.yP - SE.yP, 6); c.fill(); });
      c.restore();
    });
    PF.vArrow(c, ya, G2.xp, SE.yP + 4, SL.yP - 4, COLS.ea, { lw: 3.5, ticks: false });
  }
  function dirPills(c, a, aR) {
    P(c, a, L('正反應 →', 'Forward →'), 225, 112, FWD, 22, 'center', false, 170);
    P(c, aR == null ? a : aR, L('← 逆反應', '← Reverse'), 430, 112, REV, 22, 'center', false, 170);
  }

  /* ══════════════ 右上卡：反應速率 ══════════════ */
  function rateBar(c, a, y, frac0, frac, col, fl, ghost) {
    const x = BAR.x, w = BAR.w, h = BAR.h, len = Math.max(0, frac);
    C3.withA(c, a, () => {
      c.save();
      c.fillStyle = 'rgba(11,26,21,0.85)'; W5.rr(c, x, y, w, h, h / 2); c.fill();
      c.lineWidth = 1.8; c.strokeStyle = 'rgba(246,243,234,0.3)'; W5.rr(c, x, y, w, h, h / 2); c.stroke();
      if (fl > 0.02) W5.glow(c, x + len, y + h / 2, 40, col, 0.6 * fl);
      if (len > 2) {
        const g = c.createLinearGradient(x, 0, x + len, 0); g.addColorStop(0, W5.rgba(col, 0.75)); g.addColorStop(1, col);
        c.fillStyle = g; W5.rr(c, x + 3, y + 3, len - 3, h - 6, (h - 6) / 2); c.fill();
      }
      if (ghost > 0.02) {                          /* 原本長度：白色虛線框 */
        c.globalAlpha *= ghost; c.setLineDash([5, 4]); c.lineWidth = 2; c.strokeStyle = '#f6f3ea';
        W5.rr(c, x + 1, y - 3, frac0 + 2, h + 6, (h + 6) / 2); c.stroke();
      }
      c.restore();
    });
  }
  function rateCard(c, a, o) {
    if (a <= 0.02) return;
    o = o || {};
    const x = CARD1.x, y = CARD1.y, w = CARD1.w, gk = o.grow || 0, len = lerp(BAR.base, BAR.base * MULT, gk);
    C3.panel(c, x, y, w, CARD1.h, { a, bg: 'rgba(11,26,21,0.82)' });
    T(c, a, L('反應速率（平衡時）', 'Rates (at equilibrium)'), x + w / 2, y + 24, COL.white, 22, 'center', false, w - 28);
    T(c, a, L('正反應速率', 'Forward rate'), BAR.x, BAR.yF - 18, FWD, 22, 'left', false, 200);
    T(c, a, L('逆反應速率', 'Reverse rate'), BAR.x, BAR.yR - 18, REV, 22, 'left', false, 200);
    rateBar(c, a, BAR.yF, BAR.base, len, FWD, o.flF || 0, o.ghost || 0);
    rateBar(c, a, BAR.yR, BAR.base, len, REV, o.flR || 0, o.ghost || 0);
    const ma = a * (o.mult || 0);
    T(c, ma, MULT_S, x + w - 20, BAR.yF + BAR.h / 2, FWD, 24, 'right', true, 90);
    T(c, ma, MULT_S, x + w - 20, BAR.yR + BAR.h / 2, REV, 24, 'right', true, 90);
  }
  function noteCard(c, a, lines, u) {
    if (a <= 0.02) return;
    C3.panel(c, CARD2.x, CARD2.y, CARD2.w, CARD2.h, { a, bg: 'rgba(11,26,21,0.82)' });
    lines.forEach((ln, i) => {
      const la = a * ease(seg(u, ln[3], ln[3] + 0.5));
      T(c, la, L(ln[0], ln[1]), CARD2.x + 16, CARD2.y + 28 + i * 31, ln[2], 22, 'left', false, CARD2.w - 32);
    });
  }

  /* ───────── 第 1 步：正反應與逆反應 ───────── */
  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    base(c, k, { axK: ease(seg(u, 0, 0.9)), cvK: ease(seg(u, 0.4, 1.4)), lbA: ease(seg(u, 1.0, 1.5)) });
    const fa = ease(seg(u, 1.0, 1.6)), ra = ease(seg(u, 1.8, 2.4));
    wallFwd(c, fa); wallRev(c, ra);
    dirPills(c, fa, ra);
    const rf = PA.stream(c, ease(seg(u, 0.8, 1.2)), SE, F1.concat([IDLE(10.2, 'f')]), u, t, { pile: false, gcol: FWD });
    const rr = PA.stream(c, ease(seg(u, 0.8, 1.2)), SE, R1, u, t, { pile: false, gcol: REV });
    rateCard(c, ease(seg(u, 0.6, 1.2)), { flF: flashOf(rf.times, u), flR: flashOf(rr.times, u) });
    noteCard(c, ease(seg(u, 0.6, 1.2)), [
      ['往右翻矮牆：正反應', '→ low wall: forward', FWD, 1.4],
      ['往左翻高牆：逆反應', '← high wall: reverse', REV, 2.2],
      ['兩邊同時在進行', 'Both go on at once', COL.white, 6.0]
    ], u);
    C3.stamp(c, L('兩個方向都在翻', 'Both ways at once'), SX, SY, COL.white, seg(u, 9.0, 9.6), k, 24, 300);
    C3.title(c, k, L('正反應與逆反應', 'Forward and reverse reactions'));
    const [o1, o2] = swap(u, 5.6);
    C3.caption(c, k * o1 * ease(seg(u, 0.4, 0.9)), L('可逆反應：往右翻矮牆是正反應，往左翻高牆是逆反應', 'Rightward over the low wall = forward; leftward over the high wall = reverse'), COL.yellow);
    C3.caption(c, k * o2, L('兩個方向一直同時有分子在翻；平衡時，正反應速率＝逆反應速率', 'Molecules cross both ways all the time; at equilibrium, forward rate = reverse rate'), COL.yellow);
  }

  /* ───────── 第 2 步：兩道牆一起降低 ───────── */
  function step2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    base(c, 1, { cvA: 1 - 0.5 * ease(seg(u, 2.2, 3.0)) });
    const pk = ease(seg(u, 2.0, 3.4)), sol = ease(seg(u, 3.4, 4.0));
    PA.drawLowPath(c, 1, SL, { k: pk, solid: sol, glow: 0.6 * Math.sin(Math.PI * seg(u, 2.0, 3.8)) });
    PA.grains(c, 1, GX, GY, t, { drop: seg(u, 0.3, 2.0), glow: 0.25 + 0.45 * Math.sin(Math.PI * seg(u, 1.6, 3.6)) });
    wallFwd(c, 1); wallRev(c, 1);
    lowBrackets(c, ease(seg(u, 3.6, 3.9)), seg(u, 3.8, 4.9), seg(u, 3.8, 4.9), ease(seg(u, 4.8, 5.3)));
    const da = ease(seg(u, 5.6, 6.2));
    dropBands(c, da, t);
    const pa = 1 - ease(seg(u, 5.2, 5.6));
    dirPills(c, pa);
    T(c, ease(seg(u, 5.8, 6.3)), L('降低一樣多', 'Same drop'), G2.xp, 112, COLS.ea, 22, 'center', false, 200);
    /* 分子：先衝原本的山（滾回），低山路開好後改走低山路 */
    const fo = 1 - ease(seg(u, 3.6, 4.0));
    PA.stream(c, fo, SE, F2a.concat(R2a), u, t, { pile: false });
    const rf = PA.stream(c, 1, SL, F2b.concat([IDLE(10.0, 'f')]), u, t, { pile: false, gcol: GRN });
    const rr = PA.stream(c, 1, SL, R2b, u, t, { pile: false, gcol: GRN });
    rateCard(c, 1, { flF: flashOf(rf.times, u), flR: flashOf(rr.times, u) });
    noteCard(c, 1, [
      ['加入催化劑：低山路', 'Catalyst: lower path', GRN, 1.0],
      ['Ea正、Ea逆 一起變小', 'Both Ea get smaller', GRN, 4.8],
      ['降低一樣多', 'Lowered by the same', COLS.ea, 6.2]
    ], u);
    C3.stamp(c, L('兩道牆降低一樣多', 'Both walls drop equally'), SX, SY, COLS.ea, seg(u, 8.6, 9.2), k, 24, 300);
    C3.title(c, k, L('兩道牆一起降低', 'Both walls are lowered'));
    const [o1, o2] = swap(u, 5.4);
    C3.caption(c, k * o1 * ease(seg(u, 0.4, 0.9)), L('加入催化劑：開出一條綠色低山路，起點、終點都不變', 'Add a catalyst: a green lower path opens, with the same start and end'), COL.yellow);
    C3.caption(c, k * o2, L('山頂降低了，矮牆 Ea正 和高牆 Ea逆 都縮短一樣的高度', 'The peak drops: Ea fwd and Ea rev both shrink by the same height'), COL.yellow);
  }

  /* ───────── 第 3 步：兩邊速率同樣加快 ───────── */
  function step3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    base(c, 1, { cvA: 0.5 });
    PA.drawLowPath(c, 1, SL, {});
    PA.grains(c, 1, GX, GY, t, { glow: 0.25 });
    wallFwd(c, 0.6); wallRev(c, 0.6);
    lowBrackets(c, 1, 1, 1, 1);
    dirPills(c, 1);
    const rf = PA.stream(c, 1, SL, F3.concat([IDLE(9.6, 'f')]), u, t, { pile: false, gcol: GRN });
    const rr = PA.stream(c, 1, SL, R3.concat([IDLE(10.2, 'r')]), u, t, { pile: false, gcol: GRN });
    const gk = ease(seg(u, 1.6, 3.6)), ma = ease(seg(u, 3.6, 4.1));
    rateCard(c, 1, { grow: gk, ghost: ease(seg(u, 1.4, 1.8)), mult: ma, flF: flashOf(rf.times, u), flR: flashOf(rr.times, u) });
    /* 「同樣加快」：兩個倍率之間的黃色連線 */
    const sa = ease(seg(u, 4.4, 4.9));
    if (sa > 0.02) {
      const xx = CARD1.x + CARD1.w - 10;
      C3.withA(c, sa * (0.7 + 0.3 * Math.sin(t * 3.4)), () => {
        c.save(); c.strokeStyle = COLS.ea; c.lineWidth = 2.6; c.setLineDash([5, 4]);
        c.beginPath(); c.moveTo(xx, BAR.yF + 4); c.lineTo(xx, BAR.yR + BAR.h - 4); c.stroke(); c.restore();
      });
    }
    noteCard(c, 1, [
      ['同一批分子、同樣溫度', 'Same molecules, same T', COL.white, 0.6],
      ['正、逆反應都變快', 'Both directions faster', GRN, 3.0],
      ['倍率相同：仍然 正＝逆', 'Same factor: still equal', COLS.ea, 4.6]
    ], u);
    C3.stamp(c, L('兩邊同樣加快', 'Equal speed-up'), SX, SY, GRN, seg(u, 5.2, 5.8), k, 24, 300);
    C3.title(c, k, L('兩邊速率同樣加快', 'Both rates rise by the same factor'));
    const [o1, o2] = swap(u, 5.4);
    C3.caption(c, k * o1 * ease(seg(u, 0.4, 0.9)), L('同一批分子改走低山路：往右、往左翻過去的分子都變多', 'The same molecules take the lower path: more get over in both directions'), COL.yellow);
    C3.caption(c, k * o2, L('正反應速率、逆反應速率乘上同樣的倍率，所以平衡時兩者仍然相等', 'Forward and reverse rates are multiplied by the same factor, so they stay equal'), COL.yellow);
  }

  /* ───────── 第 4 步：平衡不移動 ───────── */
  const GC = C3.graph(100, 150, 556, 430, 30, 1.0);
  const fCat = tau => FEQ * (1 - Math.exp(-K_R * Math.max(0, tau)));
  const fNo = tau => FEQ * (1 - Math.exp(-K_L * Math.max(0, tau)));
  const T_EQ_R = Math.log(2 * NEQ) / K_R, T_EQ_L = Math.log(2 * NEQ) / K_L;   /* race：右瓶約 11 s、左瓶約 25 s 到平衡 */
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    /* 位能圖淡出 */
    const pa = 1 - ease(seg(u, 0.1, 0.8));
    if (pa > 0.02) {
      base(c, pa, { cvA: 0.5 });
      PA.drawLowPath(c, pa, SL, {});
      PA.grains(c, pa, GX, GY, t, {});
      lowBrackets(c, pa, 1, 1, 1);
    }
    /* 濃度－時間圖淡入 */
    const ga = ease(seg(u, 0.6, 1.3));
    C3.graphAxes(c, GC, { a: ga, yLabel: L('生成物比例', 'Product share'), xLabel: L('時間（s）', 'Time (s)'), yMaxW: 220 });
    const yEq = GC.Y(FEQ), ea = ease(seg(u, 1.4, 2.0));
    if (ea > 0.02) {
      PF.levelLine(c, ea, GC.x0, GC.x1 + 6, yEq, EQC, { lw: 2.4, dash: [8, 6] });
      T(c, ea, '60%', GC.x0 - 10, yEq, EQC, 22, 'right', true, 60);
    }
    T(c, ga, '0', GC.x0 - 10, GC.yAxis - 2, COLS.dim, 22, 'right', true, 30);
    const tc = lerp(0, GC.tMax, ease(seg(u, 1.6, 8.0)));
    C3.plotCurve(c, GC, fNo, 0, tc, GRAY, { lw: 4, glow: 6, a: ga });
    C3.plotCurve(c, GC, fCat, 0, tc, GRN, { lw: 4.4, glow: 8, a: ga });
    /* 曲線筆尖 */
    if (tc > 0.05 && tc < GC.tMax - 0.05) C3.withA(c, ga, () => {
      W5.glow(c, GC.X(tc), GC.Y(fNo(tc)), 16, GRAY, 0.8);
      W5.glow(c, GC.X(tc), GC.Y(fCat(tc)), 18, GRN, 0.9);
    });
    /* 到平衡的點（綠約 11 s、灰約 25 s，同 race） */
    [[T_EQ_R, fCat, GRN], [T_EQ_L, fNo, GRAY]].forEach(([te, f, col]) => {
      const da = ease(seg(tc, te, te + 1.2));
      if (da <= 0.02) return;
      const x = GC.X(te), y = GC.Y(f(te));
      C3.withA(c, da, () => {
        W5.glow(c, x, y, 22, col, 0.5 + 0.3 * Math.sin(t * 3.6));
        c.save(); c.fillStyle = col; c.strokeStyle = COL.ink; c.lineWidth = 2.5;
        c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); c.stroke(); c.restore();
      });
    });
    /* 標籤：有催化劑（綠）、沒有催化劑（灰） */
    const la1 = ease(seg(u, 3.2, 3.7)), la2 = ease(seg(u, 5.2, 5.7));
    if (la1 > 0.02) {
      const px = GC.X(7), py = GC.Y(fCat(7));
      C3.withA(c, la1, () => { c.save(); c.strokeStyle = W5.rgba(GRN, 0.8); c.lineWidth = 2; c.beginPath(); c.moveTo(170, 214); c.lineTo(px, py - 8); c.stroke(); c.restore(); });
      T(c, la1, L('有催化劑：較快到平台', 'Catalyst: levels off sooner'), 118, 198, GRN, 22, 'left', false, 300);
    }
    if (la2 > 0.02) {
      const px = GC.X(13), py = GC.Y(fNo(13));
      C3.withA(c, la2, () => { c.save(); c.strokeStyle = W5.rgba(GRAY, 0.8); c.lineWidth = 2; c.beginPath(); c.moveTo(330, 364); c.lineTo(px + 4, py + 10); c.stroke(); c.restore(); });
      T(c, la2, L('沒有催化劑：慢慢上升', 'No catalyst: slow rise'), 300, 380, GRAY, 22, 'left', false, 250);
    }
    /* 同一高度 */
    const sh = ease(seg(u, 8.0, 8.6));
    if (sh > 0.02) {
      C3.withA(c, sh * (0.55 + 0.45 * Math.sin(t * 3.2)), () => W5.glow(c, GC.X(GC.tMax), yEq, 46, EQC, 0.35));
      T(c, sh, L('兩條停在同一高度', 'Same final height'), 420, yEq - 32, EQC, 22, 'center', false, 270);
    }
    /* 畫完後光點沿兩線流動（畫面不靜止） */
    const fd = ease(seg(u, 8.0, 8.6));
    C3.flowDots(c, GC, fCat, 0, GC.tMax, t, GRN, { a: fd, r: 4 });
    C3.flowDots(c, GC, fNo, 0, GC.tMax, t + 1.7, GRAY, { a: fd, r: 4 });
    P(c, ease(seg(u, 9.0, 9.5)), L('動態平衡：第三課', 'Dynamic equilibrium: Lesson 3'), 420, 112, COLS.ea, 22, 'center', false, 370);
    /* 右邊：速率卡（同樣加快、仍然相等）＋ 重點 */
    rateCard(c, 1, { grow: 1, ghost: 1, mult: 1, flF: 0.35 + 0.35 * Math.sin(t * 3), flR: 0.35 + 0.35 * Math.sin(t * 3) });
    noteCard(c, 1, [
      ['有催化劑：較早到平衡', 'Sooner with catalyst', GRN, 3.4],
      ['最後都是 60%', 'Both end at 60%', COLS.prod, 8.2],
      ['平衡位置不變', 'Equilibrium unchanged', COLS.ea, 8.8]
    ], u);
    C3.stamp(c, L('平衡不移動、產量不變', 'No shift, same yield'), SX, SY, COLS.ea, seg(u, 9.8, 10.4), k, 24, 300);
    C3.title(c, k, L('平衡不移動', 'Equilibrium does not shift'));
    const [o1, o2] = swap(u, 6.4);
    C3.caption(c, k * o1 * ease(seg(u, 0.4, 0.9)), L('生成物比例：沒有催化劑（灰）慢慢上升，有催化劑（綠）較快到平台', 'Product share: no catalyst (grey) rises slowly; catalyst (green) levels off sooner'), COL.yellow);
    C3.caption(c, k * o2, L('兩條最後停在同一高度：催化劑只讓平衡較早到，平衡不移動、產量不變', 'Same final height: the catalyst only gets there sooner. No shift, same yield'), COL.yellow);
  }

  W5.register('rates', {
    canvas: 'cvs-rates',
    steps: STEPS,
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
