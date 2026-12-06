/* ==================================================================
   chem2_steps_1206_v1.js ｜ 🎓 資優｜中間產物：一座高山拆成兩座矮山（tab2 子頁 steps，cvs-steps，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）、
         chem2_profile_1206_v1.js（window.C2Profile：座標軸、曲線、箭頭、小球）、
         chem2_path_1206_v1.js（window.C2Path：綠色低山路 drawLowPath、Ea 括號 eaBracket、催化劑顆粒 grains）、
         chem2_lock_1206_v1.js（window.C2Lock：催化劑塊 drawBlock、活性位置 siteGlow／siteScan、積木 A／B drawMol、生成物 drawAB）。
         三檔須先載入；本檔不改它們，只呼叫匯出的函式。
   畫風與同課 profile／path／lock 一致：深色黑板底、白色粉筆曲線、描邊文字、字幕條、蓋章。
   版面（四步固定，不跳位）：
     左大半＝位能圖（縱軸 x＝60、橫軸 y＝444、軸尾 x＝596；軸字沿用 C2Profile.drawAxes）。
       原本的高山（S0）：反應物 y310 → 山頂 y130 → 生成物 y410（起點平台 80～112、山頂 x320）。第 1 步白色實線，之後變灰虛線留著比較。
       有催化劑的兩座矮山（綠，C2Path.drawLowPath 各畫一段）：第一座 H1 反應物 y310 → 山頂 y255（x215）→ 山谷 y330（x275～315＝中間產物 AC）；
       第二座 H2 山谷 y330 → 山頂 y265（x385）→ 生成物 y410。起點、終點與 S0 完全相同。
       Ea 括號（C2Path.eaBracket）：原本 Ea（黃）x＝96；第一座 Ea₁（綠）x＝134；第二座 Ea₂（綠）x＝306（從山谷量起）。
       字籤固定：「A＋B」(112,338)、「AB」(514,380)、「中間產物 AC」(295,364)、蓋章 (486,150)。
       小球（C2Profile.drawBall）＝這一組反應物；有催化劑時一顆灰色顆粒（C2Path.grains，n＝1）跟著小球＝催化劑 C。
     右側面板（612～942, 84～476）＝微觀分子卡：標題「分子卡」y108、反應式膠囊 y148、狀態字 y186；
       催化劑塊與積木全部沿用 C2Lock，整組縮小 0.7 倍（活性位置凹槽中心在畫面 (777,388)），字母另外用 22px 寫在積木上（不跟著縮小）。
       中間產物 AC＝三角形 A 卡在催化劑尖凹槽裡的樣子（A 與 C 結合），與 lock 頁同一套圖像。字幕 y＝504、標題 y＝58。
   顏色：反應物 A、B 藍 #4dd2ff、生成物 AB 橘 #ff8040、催化劑灰 #b8c4c0、原本 Ea 黃 #ffe066、有催化劑的低山路與 Ea₁／Ea₂ 綠 #33cc99、
         原本的高山第 2 步起為灰虛線 #a3b8b0（沒有催化劑的路，留著比較）。
   四步（steps [11,11,11.5,12]）：
     1 原本一座高山 — 軸與白色高山畫出、黃色「活化能 Ea」括號；小球第一次往上衝到一半滾回（分子卡：A、B 碰一下彈開「能量不夠」），
       第二次發黃光翻過山頂（分子卡：A、B 撞上、結合成橘色 AB「能量夠大」）；最後高山淡成灰虛線，留著比較。
     2 A＋C → AC — 分子卡裡催化劑塊浮上來；位能圖上一顆催化劑顆粒落到小球旁；第一座綠色矮山由左往右畫出，綠色 Ea₁ 括號從原本高度縮小；
       小球帶著 C 翻過第一座矮山、停在山谷（「中間產物 AC」字籤亮起）；同時分子卡的 A 飛來卡進尖凹槽（＝AC），B 在右上方等著。
     3 AC＋B → AB＋C — 第二座綠色矮山畫出、綠色 Ea₂ 括號（從山谷量起）縮小；B 飛來卡進圓凹槽、A、B 結合變橘色 AB；
       位能圖小球翻過第二座矮山到生成物（變橘），灰色顆粒 C 脫離、飛回起點；分子卡 AB 離開、凹槽空出來發光「C 回到原樣」。
     4 兩座矮山、C 再生 — 黃色原本 Ea 與兩個綠色 Ea 括號並列閃動（兩座都比原本矮）；起點、終點兩條虛線拉滿（標「起點不變／終點不變」）；
       整個循環連跑兩輪（每輪 5.6 秒）：小球＋C 翻第一座 → 山谷 AC → 翻第二座 → AB，C 飛回起點再接下一組；分子卡同步 A 進、B 進、AB 走、凹槽復原。
   【示意／簡化（黃區）】
     ① 位能圖沒有刻度、不寫 kJ；高度只是示意：原本 Ea 180 px、Ea₁ 55 px、Ea₂ 65 px（從山谷量起）、山谷（中間產物）比反應物低 20 px、
        反應熱 100 px。真實反應中間產物的能量可能高於或低於反應物，這裡只畫一種情形。
     ② 只示範「兩步」的催化途徑（A＋C → AC、AC＋B → AB＋C）；真實催化反應可能更多步、也不一定是 A 先與 C 結合。
     ③ 小球沿曲線滾只是比喻「這一組分子的能量變化」，橫軸是反應進行的過程，不是空間位置；第 1 步「滾回」＝能量不夠、碰撞後彈開。
        第 1 步只示範兩次嘗試（第一次衝到一半、第二次翻過去），次數與時間皆為示意。
     ④ 位能圖上用「一顆灰色顆粒跟著小球」表示催化劑 C 參與這一組反應，最後飛回起點＝C 再生、可接下一組；顆粒飛回的弧線只是示意，
        不代表 C 的真實移動路徑。分子卡的催化劑塊、凹槽、積木形狀沿用 lock 頁的「鎖與鑰匙」比喻，不是真實分子結構。
     ⑤ 中間產物 AC 畫成「A 卡在催化劑凹槽裡」；B 在第 2 步先在右上方等著只是為了讓畫面看得清楚先後。
     ⑥ 時間全部壓縮：翻一座矮山約 1.6～2.2 秒、山谷停留 0.6 秒以上；第 4 步每 5.6 秒一輪只是示意，不代表真實反應速率。
     ⑦ 分子卡整組縮小 0.7 倍畫（積木字母另外以 22px 寫上去）；不畫器材、不畫手；draw 為時間純函式（只看 s.n／s.u／s.t／s.k），無 Math.random。
   字級：畫布文字全部 22px 以上（字幕 22、標題 24、蓋章 24、積木上的單一字母 A／B 22px 白字深描邊；「Ea₁／Ea₂」下標為字型內建下標字元）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  if (!window.C2Profile || !window.C2Path || !window.C2Lock) return;
  const PF = window.C2Profile, PA = window.C2Path, LK = window.C2Lock;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg;
  const L = C3.L, T = C3.T, P = C3.P;
  const STEPS = [11, 11, 11.5, 12];

  /* ══════════════ 顏色與版面 ══════════════ */
  const CO = PF.COLS, BR = PF.BALL_R || 13;
  const GRAY = '#a3b8b0';
  const G2 = { ox: 60, oy: 444, top: 96, right: 596 };
  const S0 = PF.spec({ yR: 310, yP: 130, yE: 410 }, { x0: 80, xa: 112, xp: 320, xb: 528, x1: 590, oy: 444 });
  const H1 = PF.spec({ yR: 310, yP: 255, yE: 330 }, { x0: 80, xa: 150, xp: 215, xb: 275, x1: 295, oy: 444 });
  const H2 = PF.spec({ yR: 330, yP: 265, yE: 410 }, { x0: 295, xa: 315, xp: 385, xb: 470, x1: 590, oy: 444 });
  const EA_X = 96, EA1_X = 134, EA2_X = 306;
  const X_START = 156, X_VALLEY = 284, X_END = 572;
  const LBL_R = [112, 338], LBL_P = [514, 380], LBL_V = [295, 364];
  const STAMP = [486, 150];
  /* 右側分子卡 */
  const PANEL = { x: 612, y: 84, w: 330, h: 392 };
  const PCX = PANEL.x + PANEL.w / 2;                  /* 777 */
  const MS = 0.7, SITE = LK.LAYOUT.SITE;             /* 凹槽原點 (370,330) → 畫面 (777,388) */
  const MOX = PCX - SITE.x * MS, MOY = 388 - SITE.y * MS;
  const scr = (nx, ny) => [MOX + nx * MS, MOY + ny * MS];
  const BLK = { x: 170, y: 330, w: 400, h: 110 };
  const A_FROM = [282, 196], B_FROM = [470, 190], HOVER = [370, 250], B_WAIT = [478, 214];
  const MEET = [370, 300];                            /* 第 1 步（沒有催化劑）A、B 相撞的位置 */

  /* ══════════════ 位能圖 ══════════════ */
  const catY = x => (x <= H1.x1 ? PF.curveY(H1, x) : PF.curveY(H2, x));
  const catPos = x => PF.onCurve(x <= H1.x1 ? H1 : H2, x, BR);
  function axesAndLabels(c, a, o) {
    o = o || {};
    PF.drawAxes(c, a, G2, { k: o.axK == null ? 1 : o.axK });
    const la = a * (o.lbA == null ? 1 : o.lbA);
    T(c, la, L('A＋B', 'A + B'), LBL_R[0], LBL_R[1], CO.react, 22, 'center', false, 84);
    T(c, la, 'AB', LBL_P[0], LBL_P[1], CO.prod, 22, 'center', false, 84);
  }
  /* 原本的高山：k＝畫出進度；gray 0..1（白實線 → 灰虛線） */
  function hill0(c, a, k, gray) {
    if (gray < 0.99) PF.drawCurve(c, a * (1 - gray), S0, { k });
    if (gray > 0.01) PF.drawCurve(c, a * gray, S0, { k, col: GRAY, dash: [10, 8], lw: 3, shade: false, halo: false });
  }
  /* 兩座綠色矮山：k1、k2＝各自畫出進度；sol＝虛線→實線 */
  function lowHills(c, a, k1, k2, o) {
    o = o || {};
    if (k1 > 0.01) PA.drawLowPath(c, a, H1, { k: k1, solid: o.sol1 == null ? 1 : o.sol1, glow: o.g1 || 0, shade: true });
    if (k2 > 0.01) PA.drawLowPath(c, a, H2, { k: k2, solid: o.sol2 == null ? 1 : o.sol2, glow: o.g2 || 0, shade: true });
  }
  function eaOld(c, a, zh, en) {
    if (a <= 0.02) return;
    PA.eaBracket(c, a, EA_X, S0.yR, S0.yP, CO.ea, { peakX: S0.xp });
    T(c, a, L(zh, en), EA_X + 12, 196, CO.ea, 22, 'left', false, 112);
  }
  function ea1(c, a, k) {
    if (a <= 0.02) return;
    PA.eaBracket(c, a, EA1_X, H1.yR, H1.yP, CO.catPath, { peakX: H1.xp, yFrom: S0.yP, k: k == null ? 1 : k });
    T(c, a * ease(seg(k == null ? 1 : k, 0.7, 1)), 'Ea₁', EA1_X + 14, 236, CO.catPath, 22, 'left', false, 60);
  }
  function ea2(c, a, k) {
    if (a <= 0.02) return;
    PA.eaBracket(c, a, EA2_X, H2.yR, H2.yP, CO.catPath, { peakX: H2.xp, yFrom: S0.yP, k: k == null ? 1 : k });
    T(c, a * ease(seg(k == null ? 1 : k, 0.7, 1)), 'Ea₂', EA2_X + 12, 244, CO.catPath, 22, 'left', false, 60);
  }
  function valleyLabel(c, a, t) {
    if (a <= 0.02) return;
    C3.withA(c, a * (0.6 + 0.4 * Math.sin(t * 3)), () => W5.glow(c, (H1.xb + H2.xa) / 2, H1.yE, 46, CO.catPath, 0.3));
    T(c, a, L('中間產物 AC', 'Intermediate AC'), LBL_V[0], LBL_V[1], CO.catPath, 22, 'center', false, 156);
  }
  /* 這一組分子：小球＋（可選）催化劑顆粒 C */
  function rider(c, a, x, t, o) {
    o = o || {};
    const p = o.S ? PF.onCurve(o.S, x, BR) : catPos(x);
    const col = o.col || CO.react;
    PF.drawBall(c, p.x, p.y, BR, col, { a, glow: o.glowCol || CO.catPath, glowA: o.glow || 0, spin: x / BR });
    if (o.grain) PA.grains(c, a * o.grain, p.x + 14, p.y - 12, t, { n: 1, label: false, drop: o.drop == null ? 1 : o.drop });
    return p;
  }
  /* 顆粒 C 從生成物飛回起點（k 0..1） */
  function grainHome(c, a, k, t) {
    if (a <= 0.02) return;
    const p0 = catPos(X_END), p1 = catPos(X_START);
    const q = LK.bz([p0.x + 14, p0.y - 12], [340, 60], [p1.x + 14, p1.y - 12], ease(k));
    if (k > 0.02 && k < 0.98) C3.withA(c, a, () => W5.glow(c, q[0], q[1], 26, CO.cat, 0.5));
    PA.grains(c, a, q[0], q[1], t, { n: 1, label: false });
  }

  /* ══════════════ 分子卡（右側） ══════════════ */
  function panel(c, a) {
    C3.panel(c, PANEL.x, PANEL.y, PANEL.w, PANEL.h, { a, bg: 'rgba(11,26,21,0.6)' });
    T(c, a, L('分子卡', 'Molecules'), PCX, 110, CO.dim, 22, 'center', false, 280);
  }
  const eqPill = (c, a, str, col) => P(c, a, str, PCX, 148, col, 22, 'center', false, 300);
  const stateTxt = (c, a, str, col) => T(c, a, str, PCX, 188, col, 22, 'center', false, 300);
  const inMicro = (c, fn) => { c.save(); c.translate(MOX, MOY); c.scale(MS, MS); fn(); c.restore(); };
  function block(c, a, t, o) {
    o = o || {};
    inMicro(c, () => {
      LK.drawBlock(c, a, t, Object.assign({}, BLK, { dy: o.dy || 0 }));
      if (o.glow > 0.02) LK.siteGlow(c, a * o.glow, t, { part: o.part || 'all', pulse: 0.35 });
      if (o.scan > 0.02) LK.siteScan(c, a * o.scan, t);
    });
    const [lx, ly] = scr(SITE.x, BLK.y + 86 + (o.dy || 0));
    T(c, a, L('催化劑 C', 'Catalyst C'), lx, ly, CO.cat, 22, 'center', false, 180);
  }
  /* 積木：natural 座標 (ox,oy)；字母用 22px 另外寫 */
  function mol(c, a, kind, ox, oy, o) {
    o = o || {};
    if (a <= 0.02) return;
    inMicro(c, () => LK.drawMol(c, a, kind, ox, oy, { rot: o.rot || 0, glow: o.glow || 0, glowCol: o.glowCol, col: o.col, letter: false }));
    const cen = LK.CENTER[kind], r = o.rot || 0;
    const dx = 0, dy = -6, lx = ox + cen[0] + dx * Math.cos(r) - dy * Math.sin(r), ly = oy + cen[1] + dx * Math.sin(r) + dy * Math.cos(r);
    const [sx, sy] = scr(lx, ly);
    T(c, a, kind, sx, sy, COL.white, 22, 'center', true);
  }
  function molAB(c, a, ox, oy, o) {
    o = o || {};
    if (a <= 0.02) return;
    inMicro(c, () => LK.drawAB(c, a, ox, oy, { k: o.k == null ? 1 : o.k, rot: o.rot || 0, flash: o.flash || 0, letter: false }));
    const r = o.rot || 0, ca = Math.cos(r), sa = Math.sin(r);
    [[-35, 'A'], [35, 'B']].forEach(([dx, s]) => {
      const yy = -6;
      const [sx, sy] = scr(ox + dx * ca - yy * sa, oy - 14 + dx * sa + yy * ca);
      T(c, a, s, sx, sy, COL.white, 22, 'center', true);
    });
  }
  /* 一顆積木飛到凹槽上方、往下插進去（同 lock 的 keyMol） */
  function keyMol(u, t, o) {
    const fl = seg(u, o.t0, o.t1), sk = ease(seg(u, o.t2, o.t3));
    let p;
    if (u < o.t1) p = LK.bz(o.from, o.q, HOVER, ease(fl));
    else p = [HOVER[0], lerp(HOVER[1], SITE.y, sk)];
    const bob = (1 - sk) * Math.sin(t * 3 + o.seed) * 4 * seg(u, o.t1 - 0.3, o.t1);
    const jig = u > o.t3 ? 0.8 * Math.sin(t * 5 + o.seed) : 0;
    return { x: p[0], y: p[1] + bob + jig, rot: o.rot0 * (1 - ease(seg(u, o.t0 + 0.3, o.t1 + 0.2))), done: u >= o.t3 };
  }
  const flashAt = (c, nx, ny, k, col, r) => { const [x, y] = scr(nx, ny); C3.withA(c, 1, () => C3.flash(c, x, y, k, col, r)); };
  const bump = k => (k <= 0 || k >= 1) ? 0 : Math.sin(Math.PI * k);
  const swap = (u, a) => [1 - ease(seg(u, a - 0.3, a)), ease(seg(u, a, a + 0.3))];
  const waitB = (t, a) => [B_WAIT[0] + 3 * Math.sin(t * 1.7), B_WAIT[1] + 5 * Math.sin(t * 2.3)];

  /* ───────── 第 1 步：原本一座高山 ───────── */
  const TRY1 = [2.2, 4.4], TRY2 = [4.8, 8.0];
  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    const gray = ease(seg(u, 8.6, 9.6));
    axesAndLabels(c, k, { axK: ease(seg(u, 0, 0.9)), lbA: ease(seg(u, 1.0, 1.5)) });
    hill0(c, k, ease(seg(u, 0.3, 1.4)), gray);
    const ea = ease(seg(u, 1.4, 2.0));
    eaOld(c, ea, '活化能 Ea', 'Ea');
    C3.withA(c, ea * (0.5 + 0.5 * Math.sin(t * 3)), () => W5.glow(c, EA_X, (S0.yR + S0.yP) / 2, 50, CO.ea, 0.16));
    /* 小球：第一次衝到一半滾回，第二次翻過去 */
    const ba = ease(seg(u, 1.2, 1.7));
    let x = X_START, glow = 0, col = CO.react;
    const xTurn = PF.xAtH(S0, 'f', 0.5);
    if (u >= TRY1[0] && u < TRY1[1]) x = lerp(X_START, xTurn, bump(seg(u, TRY1[0], TRY1[1])) ** 0.8);
    else if (u >= TRY2[0]) {
      const q = seg(u, TRY2[0], TRY2[1]);
      x = lerp(X_START, X_END, ease(q));
      glow = 0.4 + 0.6 * bump(seg(q, 0.15, 0.85));
      if (x > S0.xp + 40) col = CO.prod;
    }
    if (u < TRY1[0] || (u >= TRY1[1] && u < TRY2[0])) x += 2 * Math.sin(t * 5);
    if (u > TRY2[1]) x += 2 * Math.sin(t * 4);
    const bp = PF.onCurve(S0, x, BR);
    PF.drawBall(c, bp.x, bp.y, BR, col, { a: ba, glow: CO.ea, glowA: glow, spin: x / BR });
    const pk = seg(u, TRY2[0] + 1.3, TRY2[0] + 1.9);
    C3.withA(c, 1, () => C3.flash(c, S0.xp, S0.yP - 20, bump(pk), CO.ea, 24));
    /* 分子卡：沒有催化劑，A、B 直接相撞 */
    panel(c, k * ease(seg(u, 0.4, 1.0)));
    eqPill(c, ease(seg(u, 0.8, 1.3)), L('A＋B → AB', 'A + B → AB'), CO.react);
    const t1 = seg(u, TRY1[0], TRY1[1]), t2 = seg(u, TRY2[0], TRY2[0] + 1.6);
    let d = 95;
    if (u >= TRY1[0] && u < TRY1[1]) d = lerp(95, 30, bump(t1));
    if (u >= TRY2[0]) d = lerp(95, 0, ease(t2));
    const ma = ease(seg(u, 0.9, 1.5));
    const yb = MEET[1] + 4 * Math.sin(t * 2.2);
    const joined = seg(u, TRY2[0] + 1.6, TRY2[0] + 2.4);
    if (joined <= 0) {
      const gl = u >= TRY2[0] ? 0.4 + 0.6 * ease(t2) : 0;
      const shake = u >= TRY1[0] && u < TRY1[1] ? Math.sin(t * 30) * 2 * bump(seg(t1, 0.35, 0.65)) : 0;
      mol(c, ma, 'A', MEET[0] - d + shake, yb + 6 * Math.sin(t * 1.9), { glow: gl, glowCol: CO.ea });
      mol(c, ma, 'B', MEET[0] + d - shake, yb + 6 * Math.sin(t * 2.4 + 1), { glow: gl, glowCol: CO.ea });
    } else {
      molAB(c, 1, MEET[0], yb, { k: ease(joined), flash: bump(joined), rot: 0.05 * Math.sin(t * 1.6) });
    }
    flashAt(c, MEET[0], MEET[1] - 10, bump(seg(t1, 0.4, 0.62)), '#ff6a5a', 22);
    flashAt(c, MEET[0], MEET[1] - 10, bump(seg(u, TRY2[0] + 1.4, TRY2[0] + 1.9)), CO.ea, 34);
    const sa1 = ease(seg(u, TRY1[0] + 0.9, TRY1[0] + 1.2)) * (1 - ease(seg(u, TRY2[0] - 0.3, TRY2[0])));
    stateTxt(c, sa1, L('能量不夠 → 彈開', 'Too little energy → bounce'), GRAY);
    stateTxt(c, ease(seg(u, TRY2[0] + 1.4, TRY2[0] + 1.8)), L('能量夠大 → 結合', 'Enough energy → join'), CO.ea);
    stateTxt(c, ease(seg(u, 1.0, 1.5)) * (1 - ease(seg(u, TRY1[0] + 0.6, TRY1[0] + 0.9))), L('沒有催化劑', 'No catalyst'), CO.dim);
    C3.stamp(c, L('活化能很大', 'Big Ea'), STAMP[0], STAMP[1], CO.ea, seg(u, 9.4, 10.0), k, 24, 240);
    C3.title(c, k, L('原本一座高山', 'One tall peak'));
    const [o1, o2] = swap(u, 5.2);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('沒有催化劑：A＋B → AB 要一次翻過一座高山，活化能 Ea 很大', 'No catalyst: A + B → AB must cross one tall peak — a big Ea'), COL.yellow);
    C3.caption(c, k * o2, L('能量夠大的那次才翻得過去；這座高山之後用灰虛線留著比較', 'Only the try with enough energy gets over; the peak stays as a grey dashed line'), COL.yellow);
  }

  /* ───────── 第 2 步：A＋C → AC ───────── */
  const R2 = [4.0, 6.0];                                   /* 小球翻第一座矮山 */
  const KA2 = { t0: 3.6, t1: 5.0, t2: 5.3, t3: 6.0, from: A_FROM, q: [300, 140], rot0: -0.6, seed: 0.5 };
  function step2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    axesAndLabels(c, 1);
    hill0(c, 1, 1, 1);
    const p1 = ease(seg(u, 1.4, 3.0));
    lowHills(c, 1, p1, 0, { sol1: ease(seg(u, 2.8, 3.4)), g1: 0.6 * bump(seg(u, 2.4, 4.0)) });
    eaOld(c, 1, '原本 Ea', 'Old Ea');
    ea1(c, ease(seg(u, 2.8, 3.1)), seg(u, 3.0, 3.9));
    /* 小球＋C */
    const q = seg(u, R2[0], R2[1]);
    let x = q > 0 ? lerp(X_START, X_VALLEY, ease(q)) : X_START + 2 * Math.sin(t * 5);
    if (u > R2[1]) x = X_VALLEY + 2 * Math.sin(t * 4);
    rider(c, 1, x, t, { grain: 1, drop: seg(u, 0.8, 2.0), glow: 0.3 + 0.7 * bump(seg(q, 0.2, 0.8)) });
    C3.withA(c, 1, () => C3.flash(c, H1.xp, H1.yP - 20, bump(seg(u, R2[0] + 0.8, R2[0] + 1.3)), CO.catPath, 22));
    valleyLabel(c, ease(seg(u, 6.0, 6.5)), t);
    /* 分子卡：催化劑塊浮上 → A 卡進尖凹槽（AC）→ B 在右上等 */
    panel(c, 1);
    const bi = ease(seg(u, 0.4, 1.6));
    const A = keyMol(u, t, KA2), aIn = ease(seg(u, KA2.t3, KA2.t3 + 0.3));
    block(c, bi, t, { dy: (1 - bi) * 60, glow: bi * (1 - 0.6 * aIn), scan: bi * (1 - aIn) });
    mol(c, ease(seg(u, KA2.t0, KA2.t0 + 0.4)), 'A', A.x, A.y, { rot: A.rot, glow: A.done ? 0.5 + 0.3 * Math.sin(t * 3) : 0, glowCol: CO.catPath });
    if (aIn > 0.02) inMicro(c, () => LK.siteGlow(c, aIn, t, { part: 'A', pulse: 0.3 }));
    flashAt(c, SITE.x - 35, SITE.y + 30, bump(seg(u, KA2.t3 - 0.1, KA2.t3 + 0.5)), CO.catPath, 30);
    const bw = waitB(t);
    mol(c, ease(seg(u, 7.2, 7.8)), 'B', bw[0], bw[1], { rot: 0.25 });
    eqPill(c, 1, L('A＋C → AC', 'A + C → AC'), CO.react);
    stateTxt(c, ease(seg(u, 0.6, 1.1)) * (1 - ease(seg(u, 5.6, 5.9))), L('加入催化劑 C', 'Add catalyst C'), CO.cat);
    stateTxt(c, ease(seg(u, 6.0, 6.4)), L('中間產物 AC', 'Intermediate AC'), CO.catPath);
    C3.stamp(c, L('中間產物 AC', 'Intermediate AC'), STAMP[0], STAMP[1], CO.catPath, seg(u, 8.2, 8.8), k, 24, 240);
    C3.title(c, k, L('A＋C → AC：第一座矮山', 'A + C → AC: the first low peak'));
    const [o1, o2] = swap(u, 5.8);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('加入催化劑 C：先走第一座矮山（綠），A 和 C 結合', 'Add catalyst C: first a low green peak, where A joins C'), COL.yellow);
    C3.caption(c, k * o2, L('山谷裡是中間產物 AC：它只是暫時存在，下一步還會再反應', 'The valley is the intermediate AC: it lasts only until the next step'), COL.yellow);
  }

  /* ───────── 第 3 步：AC＋B → AB＋C ───────── */
  const R3 = [3.0, 5.2];                                   /* 小球翻第二座矮山 */
  const KB3 = { t0: 1.8, t1: 3.2, t2: 3.4, t3: 4.0, from: B_WAIT, q: [470, 170], rot0: 0.25, seed: 2.2 };
  const BOND3 = [4.3, 5.0], LEAVE3 = [5.4, 6.9], HOME3 = [5.5, 7.0];
  function leaveAB(c, u, t, bond, leave) {
    const bk = seg(u, bond[0], bond[1]), lv = seg(u, leave[0], leave[1]);
    let x = SITE.x, y = SITE.y, rot = 0;
    if (lv > 0) {
      const lift = ease(seg(lv, 0, 0.3)), go = ease(seg(lv, 0.25, 1));
      y = SITE.y - 70 * lift;
      if (go > 0) { const p = LK.bz([SITE.x, SITE.y - 70], [330, 170], [250, 150], go); x = p[0]; y = p[1]; }
      rot = -0.3 * go;
    } else x += 0.8 * Math.sin(t * 9);
    molAB(c, 1 - ease(seg(lv, 0.7, 1)), x, y, { k: ease(bk), rot, flash: bump(bk) });
    if (bk > 0 && bk < 1) flashAt(c, SITE.x, SITE.y - 30, bump(bk), CO.prod, 34);
  }
  function step3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    axesAndLabels(c, 1);
    hill0(c, 1, 1, 1);
    const p2 = ease(seg(u, 0.4, 2.0));
    lowHills(c, 1, 1, p2, { sol2: ease(seg(u, 1.8, 2.4)), g2: 0.6 * bump(seg(u, 1.4, 3.0)) });
    eaOld(c, 1, '原本 Ea', 'Old Ea');
    ea1(c, 1);
    ea2(c, ease(seg(u, 1.8, 2.1)), seg(u, 2.0, 2.9));
    valleyLabel(c, 1 - 0.5 * ease(seg(u, R3[0], R3[0] + 0.6)), t);
    /* 小球＋C：翻第二座 → 生成物（變橘），C 脫離飛回起點 */
    const q = seg(u, R3[0], R3[1]);
    let x = q > 0 ? lerp(X_VALLEY, X_END, ease(q)) : X_VALLEY + 2 * Math.sin(t * 4);
    if (u > R3[1]) x = X_END + 2 * Math.sin(t * 4);
    const toP = ease(seg(u, R3[1] - 0.3, R3[1] + 0.2));
    rider(c, 1, x, t, { grain: u < HOME3[0] ? 1 : 0, col: C3.mixHex(CO.react, CO.prod, toP), glow: 0.3 + 0.7 * bump(seg(q, 0.2, 0.8)) });
    C3.withA(c, 1, () => C3.flash(c, H2.xp, H2.yP - 20, bump(seg(u, R3[0] + 0.9, R3[0] + 1.4)), CO.catPath, 22));
    if (u >= HOME3[0]) grainHome(c, 1, seg(u, HOME3[0], HOME3[1]), t);
    /* 分子卡：B 卡進圓凹槽 → AB → 離開 → 凹槽復原 */
    panel(c, 1);
    const empty = ease(seg(u, LEAVE3[0] + 0.3, LEAVE3[0] + 0.8));
    block(c, 1, t, { glow: empty, scan: empty });
    if (u < BOND3[0]) {
      const Bm = keyMol(u, t, KB3);
      mol(c, 1, 'A', SITE.x + 0.8 * Math.sin(t * 5), SITE.y, { glow: 0.5 + 0.3 * Math.sin(t * 3), glowCol: CO.catPath });
      mol(c, 1, 'B', Bm.x + (u < KB3.t0 ? 3 * Math.sin(t * 1.7) : 0), Bm.y + (u < KB3.t0 ? 5 * Math.sin(t * 2.3) : 0), { rot: Bm.rot, glow: Bm.done ? 0.5 : 0, glowCol: CO.catPath });
      flashAt(c, SITE.x + 35, SITE.y + 20, bump(seg(u, KB3.t3 - 0.1, KB3.t3 + 0.5)), CO.catPath, 30);
    } else leaveAB(c, u, t, BOND3, LEAVE3);
    eqPill(c, 1, L('AC＋B → AB＋C', 'AC + B → AB + C'), CO.prod);
    stateTxt(c, 1 - ease(seg(u, 3.6, 3.9)), L('中間產物 AC', 'Intermediate AC'), CO.catPath);
    stateTxt(c, ease(seg(u, 4.0, 4.3)) * (1 - ease(seg(u, LEAVE3[0] + 0.5, LEAVE3[0] + 0.8))), L('生成 AB', 'AB forms'), CO.prod);
    stateTxt(c, ease(seg(u, LEAVE3[0] + 0.8, LEAVE3[0] + 1.1)), L('C 回到原樣', 'C is back as it was'), CO.catPath);
    C3.stamp(c, L('生成 AB、放出 C', 'AB made, C out'), STAMP[0], STAMP[1], CO.prod, seg(u, 7.8, 8.4), k, 24, 240);
    C3.title(c, k, L('AC＋B → AB＋C：第二座矮山', 'AC + B → AB + C: the second low peak'));
    const [o1, o2] = swap(u, 5.4);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('第二座矮山（綠）：中間產物 AC 再和 B 反應', 'The second low green peak: the intermediate AC reacts with B'), COL.yellow);
    C3.caption(c, k * o2, L('生成 AB，同時把 C 放回來：C 回到原來的樣子', 'AB forms and C is released, exactly as it was before'), COL.yellow);
  }

  /* ───────── 第 4 步：兩座矮山、C 再生 ───────── */
  const PER = 5.6, CYC = [0.4, 6.0];
  /* 一輪（τ 0..PER）：0.4～2.0 翻第一座、2.0～2.8 山谷、2.8～4.4 翻第二座、4.5～5.5 C 飛回 */
  function cycleEnergy(c, tau, t, last) {
    if (tau < 0) return;
    if (tau > PER) { if (last) rider(c, 1, X_START + 2 * Math.sin(t * 5), t, { grain: 1 }); return; }
    let x, grain = 1, col = CO.react, glow = 0;
    if (tau < 0.4) x = X_START + 2 * Math.sin(t * 5);
    else if (tau < 2.0) { const q = seg(tau, 0.4, 2.0); x = lerp(X_START, X_VALLEY, ease(q)); glow = bump(seg(q, 0.2, 0.8)); }
    else if (tau < 2.8) x = X_VALLEY + 2 * Math.sin(t * 4);
    else { const q = seg(tau, 2.8, 4.4); x = lerp(X_VALLEY, X_END, ease(q)); glow = bump(seg(q, 0.2, 0.8)); }
    col = C3.mixHex(CO.react, CO.prod, ease(seg(tau, 4.1, 4.5)));
    if (tau >= 4.5) grain = 0;
    const a = 1 - ease(seg(tau, 4.6, 5.2));
    rider(c, a, x, t, { grain: grain, col, glow: 0.3 + 0.7 * glow });
    if (tau >= 4.5 && tau < 5.5) grainHome(c, 1, seg(tau, 4.5, 5.5), t);
    /* 下一組反應物在起點出現，C 飛回來接上 */
    if (tau >= 4.8) rider(c, ease(seg(tau, 4.8, 5.3)), X_START + 2 * Math.sin(t * 5), t, { grain: tau >= 5.5 ? 1 : 0 });
  }
  function cycleMicro(c, tau, t, i) {
    if (tau < 0 || tau > PER) return;
    if (tau < 3.4) {
      const A = keyMol(tau, t, { t0: 0.3, t1: 1.3, t2: 1.4, t3: 1.9, from: A_FROM, q: [300, 140], rot0: -0.6, seed: i });
      const Bm = keyMol(tau, t, { t0: 1.9, t1: 2.8, t2: 2.9, t3: 3.3, from: B_FROM, q: [470, 160], rot0: 0.5, seed: i + 2 });
      mol(c, ease(seg(tau, 0.3, 0.6)), 'A', A.x, A.y, { rot: A.rot, glow: A.done ? 0.5 : 0, glowCol: CO.catPath });
      mol(c, ease(seg(tau, 1.9, 2.2)), 'B', Bm.x, Bm.y, { rot: Bm.rot });
      flashAt(c, SITE.x - 35, SITE.y + 30, bump(seg(tau, 1.8, 2.3)), CO.catPath, 26);
      flashAt(c, SITE.x + 35, SITE.y + 20, bump(seg(tau, 3.2, 3.7)), CO.catPath, 26);
    } else leaveAB(c, tau, t, [3.5, 4.1], [4.3, 5.5]);
  }
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    axesAndLabels(c, 1);
    hill0(c, 1, 1, 1);
    lowHills(c, 1, 1, 1, {});
    /* 括號比較：原本 Ea（黃）vs 兩座矮山 Ea₁、Ea₂（綠）一起閃 */
    const cmp = ease(seg(u, 0.6, 1.2)), pul = 0.5 + 0.5 * Math.sin(t * 3.4);
    eaOld(c, 1, '原本 Ea', 'Old Ea');
    ea1(c, 1); ea2(c, 1);
    if (cmp > 0.02) {
      C3.withA(c, cmp * pul, () => {
        W5.glow(c, EA1_X, (H1.yR + H1.yP) / 2, 34, CO.catPath, 0.35);
        W5.glow(c, EA2_X, (H2.yR + H2.yP) / 2, 34, CO.catPath, 0.35);
      });
    }
    /* 起點、終點不變 */
    const lk = ease(seg(u, 1.6, 2.6)), lp = 0.75 + 0.25 * Math.sin(t * 3.2);
    if (lk > 0.02) {
      PF.levelLine(c, lp, S0.x0, lerp(S0.x0, S0.x1, lk), S0.yR, CO.curve, { lw: 2.4, dash: [9, 6] });
      PF.levelLine(c, lp, S0.x0, lerp(S0.x0, S0.x1, lk), S0.yE, CO.curve, { lw: 2.4, dash: [9, 6] });
    }
    const la = ease(seg(u, 2.4, 2.9));
    T(c, la, L('起點不變', 'Same start'), 590, S0.yR - 14, CO.curve, 22, 'right', false, 130);
    T(c, la, L('終點不變', 'Same finish'), 84, S0.yE - 14, CO.curve, 22, 'left', false, 130);
    valleyLabel(c, 0.8, t);
    /* 兩輪循環 */
    const taus = CYC.map(c0 => u - c0);
    taus.forEach((tau, i) => cycleEnergy(c, tau, t, i === taus.length - 1));
    /* 下一輪的顆粒在起點等（第一輪開始前） */
    if (u < CYC[0]) rider(c, 1, X_START + 2 * Math.sin(t * 5), t, { grain: 1 });
    panel(c, 1);
    let empty = 0;
    taus.forEach(tau => {
      if (tau >= 4.4 && tau <= PER) empty = Math.max(empty, ease(seg(tau, 4.4, 4.9)));
      if (tau < 1.9) empty = Math.max(empty, 1 - ease(seg(tau, 1.6, 1.9)));
    });
    if (u < CYC[0]) empty = 1;
    block(c, 1, t, { glow: 0.3 + 0.7 * empty, scan: empty });
    taus.forEach((tau, i) => cycleMicro(c, tau, t, i));
    /* 反應式膠囊與狀態字跟著循環換 */
    const ph = taus.reduce((m, tau) => (tau >= 0 && tau <= PER ? tau : m), -1);
    const win = (a, b) => (ph < 0 ? 0 : ease(seg(ph, a, a + 0.3)) * (1 - ease(seg(ph, b - 0.3, b))));
    eqPill(c, Math.max(win(0, 2.9), ph < 0 ? 1 : 0), L('A＋C → AC', 'A + C → AC'), CO.react);
    eqPill(c, win(2.9, 4.6), L('AC＋B → AB＋C', 'AC + B → AB + C'), CO.prod);
    eqPill(c, win(4.6, PER + 0.31), L('C 再生', 'C restored'), CO.catPath);
    stateTxt(c, win(1.9, 3.4), L('中間產物 AC', 'Intermediate AC'), CO.catPath);
    stateTxt(c, win(4.6, PER + 0.31), L('再進下一輪', 'Ready for the next round'), COL.white);
    stateTxt(c, Math.max(win(0, 1.9), win(3.4, 4.6)), L('兩座都比原本矮', 'Both peaks are lower'), CO.catPath);
    C3.stamp(c, L('C 再生', 'C restored'), STAMP[0], STAMP[1], CO.catPath, seg(u, 10.4, 11.0), k, 24, 240);
    C3.title(c, k, L('兩座矮山、C 再生', 'Two low peaks, C restored'));
    const [o1, o2] = swap(u, 5.6);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('兩座矮山（綠）都比原本的高山矮 → 反應變快', 'Both low green peaks are lower than the old tall peak → a faster reaction'), COL.yellow);
    C3.caption(c, k * o2, L('C 回到原樣、再進下一輪；起點和終點都不變', 'C ends up unchanged and starts the next round; start and finish stay the same'), COL.yellow);
  }

  W5.register('steps', {
    canvas: 'cvs-steps',
    steps: STEPS,
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
