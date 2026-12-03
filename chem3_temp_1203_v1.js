/* ==================================================================
   chem3_temp_1203_v1.js ｜ 溫度的真相：矮牆與高牆（cvs-temp，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。本檔不改共用庫，額外的輔助函式都寫在檔內。
   畫面：左大半＝反應位能圖（左井 2NO₂ 較高、右井 N₂O₄ 較低；中間一座山：從左往右是矮牆（活化能小、放熱向右），
         從右往左是高牆（活化能大、吸熱向左））。井裡的小分子一直上下彈跳（彈跳高度＝動能，隨溫度變化）；
         「翻牆」事件：兩個 NO₂ 沿曲線爬上矮牆、在山頂結合成 N₂O₄（青閃光）滑進右井；
                       N₂O₄ 沿曲線爬上高牆、在山頂分解成 2 個 NO₂（珊瑚閃光）滑進左井。
         右側面板＝溫度計（°C）、小燒瓶（瓶內紅棕色深淺＝NO₂ 多寡）、天平式 ⇌（依兩速率差傾斜）、
                   兩根速率長條「R放（矮牆）」（青）「R吸（高牆）」（珊瑚），數字以 30 °C 平衡時為 ×1。
   四步（steps [11,11,11,12]）：
     1 兩道牆：放熱矮、吸熱高 — 位能圖浮現，標「矮牆：活化能小／放熱（向右）」「高牆：活化能大／吸熱（向左）」；
       30 °C；左井 3 對 NO₂、右井 7 個 N₂O₄，兩方向輪流翻牆各 4 次；兩根速率條等長 ×1.00、⇌ 水平；字籤「R放 ＝ R吸」。
     2 升溫：高牆翻過的分子暴增 — 溫度計 30→60 °C，分子彈得更高更快；速率條改用大刻度：R放 ×2.4、R吸 ×17；
       向左翻（高牆）的次數明顯多於向右；字籤「吸熱（高牆）指數級暴增」。
     3 R吸 > R放：向左變深 — N₂O₄ 一個個翻回左井分解成 NO₂（左井 5→7 對），燒瓶紅棕色變深，⇌ 向左傾；
       字籤「平衡向左，紅棕色變深」；之後 R放 回升、R吸 下降，兩條重新相等，字籤「新平衡：R吸 ＝ R放」。
     4 降溫：向右變淡 — 溫度計 60→0 °C，分子彈得很低，高牆幾乎沒有分子翻得過；R放 > R吸、⇌ 向右傾；
       NO₂ 成對翻過矮牆變 N₂O₄（左井 7→1 對），燒瓶變淡；字籤「R放 > R吸」→「平衡向右，紅棕色變淡 →」。
   【示意／簡化（黃區）】
     ① 活化能取示意值：矮牆（放熱方向）25 kJ/mol、高牆（吸熱方向）80 kJ/mol；位能圖的牆高比例（約 1：2.3）也只是示意，未按數值比例。
     ② 速率倍率用 Arrhenius 式 exp(−Ea/R·(1/T − 1/T₀))（T₀＝30 °C）算：60 °C 時矮牆 ×2.4、高牆 ×17；0 °C 時矮牆 ×0.34、高牆 ×0.03。
        頁面只講「活化能高低」與「指數級變化」，具體 Ea 與倍率數字皆超出頁面 note。
     ③ 速率條＝k 倍率 ×（分子數 ÷ 30 °C 時的分子數）的簡化模型（R放 ∝ NO₂ 對數、R吸 ∝ N₂O₄ 個數），不是真實速率定律
        （真實 R放 ∝ [NO₂]²）；新平衡的分子數（60 °C 約 7.5 對、0 °C 約 0.4 對）由此模型算出，畫面分子數取整數。
     ④ 分子數（共 10 個「單位」：NO₂ 對＋N₂O₄）、翻牆次數、翻牆所需時間（1.6 秒）、平衡移動所需秒數皆為時間壓縮的示意；
        0 °C 時模型平衡約 0.4 對，畫面左井留 1 對（取整），表示仍有少量 NO₂。
     ⑤ 分子彈跳高度、速度隨溫度的變化刻意放大（真實 30→60 °C 平均動能只增加約 10%），只為「看得出彈得更高、更快」；
        真正讓翻牆數暴增的是「能量分布尾端」的指數效應，畫面以速率條的倍率數字表現。
     ⑥ 位能圖把「2 個 NO₂ 一起爬矮牆、在山頂結合」畫成一步完成；燒瓶顏色＝NO₂ 比例的線性示意。
   draw 為時間純函式（只看 s.n / s.u / s.t / s.k）；翻牆事件在載入時依固定時間表與「示意平衡曲線過半整數的時刻」排定；不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const STEPS = [11, 11, 11, 12];

  /* ── 位能曲線 ── */
  const XA = 56, XL = 178, XP = 352, XR = 522, XB = 632;
  const YL = 300, YP = 196, YR = 440, YA = 140, YB = 236;
  function curveY(x) {
    if (x < XL) { const q = (XL - x) / (XL - XA); return YL - (YL - YA) * q * q; }
    if (x < XP) return YL + (YP - YL) * (1 - Math.cos(Math.PI * (x - XL) / (XP - XL))) / 2;
    if (x < XR) return YP + (YR - YP) * (1 - Math.cos(Math.PI * (x - XP) / (XR - XP))) / 2;
    const q = (x - XR) / (XB - XR); return YR - (YR - YB) * q * q;
  }
  const NO2C = '#e8925e';                         /* NO₂ 文字色（紅棕提亮，深底看得見） */

  /* ── 溫度、速率模型（示意）── */
  const EA_F = 25000, EA_R = 80000, RG = 8.314, T0 = 303.15, P0 = 3, N0 = 7, UNITS = 10;
  const mult = (Ea, Tc) => Math.exp(-Ea / RG * (1 / (Tc + 273.15) - 1 / T0));
  const eqP = Tc => { const x = (P0 / N0) * mult(EA_R, Tc) / mult(EA_F, Tc); return UNITS * x / (1 + x); };
  const P60 = eqP(60), P0C = eqP(0);
  function tempAt(n, u) {
    if (n === 1) return 30;
    if (n === 2) return 30 + 30 * ease(seg(u, 0.8, 4.0));
    if (n === 3) return 60;
    return 60 - 60 * ease(seg(u, 0.6, 3.0));
  }
  const TAU2 = 13.6, TAU3 = 2.8, TAU4 = 1.9;
  const p2 = u => u < 3 ? P0 : P60 - (P60 - P0) * Math.exp(-(u - 3) / TAU2);
  const P2E = p2(STEPS[1]);
  const p3 = u => P60 - (P60 - P2E) * Math.exp(-Math.max(0, u - 0.3) / TAU3);
  const P3E = p3(STEPS[2]);
  const p4 = u => u < 2 ? P3E : P0C + (P3E - P0C) * Math.exp(-(u - 2) / TAU4);
  function pAt(n, u) { return n === 1 ? P0 : n === 2 ? p2(u) : n === 3 ? p3(u) : p4(u); }
  function rates(n, u, t) {
    const Tc = tempAt(n, u), p = pAt(n, u), w = 1 + 0.012 * Math.sin(t * 2.3) + 0.008 * Math.sin(t * 5.3);
    return { f: mult(EA_F, Tc) * p / P0 * w, r: mult(EA_R, Tc) * (UNITS - p) / N0 * (2 - w), T: Tc, p };
  }
  /* 速率條的滿格刻度（示意，配合畫面切換） */
  function barMax(n, u) {
    if (n === 1) return 2;
    if (n === 2) return lerp(2, 20, ease(seg(u, 0.8, 4.2)));
    if (n === 3) return lerp(20, 8, ease(seg(u, 4, 7)));
    return u < 4 ? lerp(8, 1, ease(seg(u, 0.6, 3.2))) : lerp(1, 0.12, ease(seg(u, 6.0, 8.6)));
  }
  const fmt = v => '×' + (v >= 10 ? v.toFixed(1) : v.toFixed(2));

  /* ── 翻牆事件（每步各自一張時間表）── */
  const DUR = 1.6;
  function scanNet(n, d) {     /* 示意平衡曲線 p(u) 每過一個半整數 → 一次淨翻牆 */
    const out = []; let prev = Math.round(pAt(n, 0));
    for (let u = 0; u <= d; u += 0.01) {
      const r = Math.round(pAt(n, u));
      if (r !== prev) { out.push({ ts: Math.max(0.2, Math.min(d - DUR - 0.1, u - DUR * 0.5)), dir: r > prev ? 'r' : 'f' }); prev = r; }
    }
    return out;
  }
  function buildStep(n, p0, n0, ex) {
    const d = STEPS[n - 1];
    const evs = ex.map(e => ({ ts: e[0], dir: e[1] })).concat(n > 1 ? scanNet(n, d) : []).sort((a, b) => a.ts - b.ts);
    const ch = [];
    evs.forEach((e, i) => { e.id = i; ch.push({ t: e.ts, e, k: 'dep' }); ch.push({ t: e.ts + DUR * 0.62, e, k: 'arr' }); });
    ch.sort((a, b) => a.t - b.t || (a.k === 'dep' ? -1 : 1));
    let Lp = p0, Rn = n0;
    ch.forEach(cg => {
      const e = cg.e;
      if (cg.k === 'dep') { if (e.dir === 'f') { e.dep = --Lp; } else { e.dep = --Rn; } }
      else { if (e.dir === 'f') { e.arr = Rn++; } else { e.arr = Lp++; } }
      cg.L = Lp; cg.R = Rn;
    });
    return { n, d, evs, ch, p0, n0, pEnd: Lp, nEnd: Rn };
  }
  const S1 = buildStep(1, P0, N0, [[1.0, 'f'], [2.2, 'r'], [3.8, 'f'], [5.0, 'r'], [6.6, 'f'], [7.8, 'r'], [8.9, 'f'], [9.2, 'r']]);
  const S2 = buildStep(2, S1.pEnd, S1.nEnd, [[0.9, 'f'], [1.9, 'r'], [3.0, 'r'], [5.0, 'f'], [5.8, 'r'], [6.6, 'f'], [8.6, 'r'], [9.2, 'f']]);
  const S3 = buildStep(3, S2.pEnd, S2.nEnd, [[4.5, 'r'], [6.0, 'f'], [7.0, 'f'], [8.0, 'r'], [8.6, 'r'], [9.2, 'f']]);
  const S4 = buildStep(4, S3.pEnd, S3.nEnd, [[0.6, 'r']]);
  const SC = [null, S1, S2, S3, S4];
  function counts(S, u) {
    let Lp = S.p0, Rn = S.n0;
    for (const cg of S.ch) { if (cg.t > u) break; Lp = cg.L; Rn = cg.R; }
    return { L: Lp, R: Rn };
  }

  /* ── 熱運動：有效時間（溫度高 → 跑得快）；每步從固定起點起算，步內以固定步長積分 ── */
  const spF = Tc => 0.5 + Tc / 60;
  const effT = (n, u) => {
    let acc = 0; const N = Math.max(1, Math.ceil(u / 0.05)), h = u / N;
    for (let i = 0; i < N; i++) acc += spF(tempAt(n, (i + 0.5) * h)) * h;
    return n * 40 + acc;
  };
  const hopMean = Tc => Math.max(4, 20 * (1 + (Tc - 30) / 40));
  /* 井內分子位置：side 'L'（NO₂，第 i 個）或 'R'（N₂O₄，第 i 個） */
  function slotPos(side, i, te, Tc) {
    const sd = side === 'L' ? 100 + i : 300 + i;
    const x0 = side === 'L' ? XL - 72 : XR - 84, x1 = side === 'L' ? XL + 60 : XR + 84;
    const home = lerp(x0 + 14, x1 - 14, ((i * 0.618 + 0.13) % 1)), jx = C3.jig(sd, te * 0.5, 16).x;
    const x = Math.max(x0, Math.min(x1, home + jx));
    const wall = side === 'L' ? YL - YP : YR - YP, cap = wall * 0.66;
    const E = -Math.log(1 - 0.9 * hash(sd * 3.7 + 5));
    const amp = Math.min(cap, hopMean(Tc) * (0.3 + 0.85 * E));
    const per = 0.55 + 0.35 * hash(sd * 1.9 + 2), ph = ((te / per + hash(sd * 5.1)) % 1 + 1) % 1;
    const hop = amp * 4 * ph * (1 - ph);
    const lift = side === 'L' ? 9 : 8;
    return { x, y: curveY(x) - lift - hop, hop, wall, ang: hash(sd * 2.2) * TAU + te * (0.6 + hash(sd) * 0.8) * (hash(sd + 9) > 0.5 ? 1 : -1) };
  }
  const RN = 7.5, RM = 7;                          /* NO₂、N₂O₄ 主原子半徑 */
  function drawNO2(c, p, o) { C3.no2(c, p.x, p.y, RN, p.ang, o); }
  function drawN2O4(c, p, o) { C3.n2o4(c, p.x, p.y, RM, p.ang, o); }
  const hot = p => clamp01((p.hop / p.wall - 0.28) / 0.25);   /* 彈得高的分子加暖色光暈 */

  /* ── 畫位能圖 ── */
  function diagram(c, a, t, Tc) {
    C3.withA(c, a, () => {
      /* 山下陰影 */
      c.save();
      c.beginPath(); c.moveTo(XA, curveY(XA));
      for (let x = XA; x <= XB; x += 4) c.lineTo(x, curveY(x));
      c.lineTo(XB, 478); c.lineTo(XA, 478); c.closePath();
      const g = c.createLinearGradient(0, 190, 0, 478); g.addColorStop(0, 'rgba(77,210,255,0.10)'); g.addColorStop(1, 'rgba(77,210,255,0.015)');
      c.fillStyle = g; c.fill();
      /* 曲線 */
      c.beginPath(); for (let x = XA; x <= XB; x += 3) { const y = curveY(x); if (x === XA) c.moveTo(x, y); else c.lineTo(x, y); }
      c.lineCap = 'round'; c.lineJoin = 'round';
      c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 10; c.stroke();
      c.strokeStyle = '#f6f3ea'; c.lineWidth = 3.6; c.stroke();
      /* 縱軸 */
      c.strokeStyle = 'rgba(246,243,234,0.8)'; c.fillStyle = 'rgba(246,243,234,0.8)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(34, 476); c.lineTo(34, 108); c.stroke();
      c.beginPath(); c.moveTo(34, 96); c.lineTo(27, 112); c.lineTo(41, 112); c.closePath(); c.fill();
      c.restore();
      /* 山頂溫度光暈（升溫偏暖、降溫偏冷） */
      const warm = clamp01((Tc - 30) / 30), cold = clamp01((30 - Tc) / 30);
      if (warm > 0.02) W5.glow(c, XP, YP + 10, 90, COL.exo, (0.1 + 0.05 * Math.sin(t * 3)) * warm);
      if (cold > 0.02) W5.glow(c, XP, YP + 10, 90, COL.endo, (0.1 + 0.05 * Math.sin(t * 3)) * cold);
    });
    T(c, a, L('位能', 'Energy'), 48, 100, COL.white, 22, 'left', false, 200);
    T(c, a, L('2NO₂（紅棕）', '2NO₂ (red-brown)'), XL, 336, NO2C, 22, 'center', false, 230);
    T(c, a, L('N₂O₄（無色）', 'N₂O₄ (colorless)'), XR + 6, 466, COL.N2O4, 22, 'center', false, 230);
  }
  /* 兩道牆的活化能標示 */
  function walls(c, a, t) {
    if (a <= 0.02) return;
    const pl = 0.5 + 0.5 * Math.sin(t * 3.2);
    C3.withA(c, a, () => {
      c.save(); c.setLineDash([7, 6]); c.lineWidth = 2;
      c.strokeStyle = W5.rgba(COL.fwd, 0.7); c.beginPath(); c.moveTo(XL + 36, YL); c.lineTo(XP - 14, YL); c.stroke();
      c.strokeStyle = W5.rgba(COL.rev, 0.7); c.beginPath(); c.moveTo(XP + 14, YR); c.lineTo(XR - 40, YR); c.stroke();
      c.strokeStyle = W5.rgba(COL.eq, 0.6); c.beginPath(); c.moveTo(XP - 46, YP); c.lineTo(XP + 46, YP); c.stroke();
      c.restore();
      W5.glow(c, XP - 22, (YL + YP) / 2, 40, COL.fwd, 0.18 * pl);
      W5.glow(c, XP + 22, (YR + YP) / 2, 60, COL.rev, 0.18 * pl);
      dbl(c, XP - 22, YL - 2, YP + 4, COL.fwd);
      dbl(c, XP + 22, YR - 2, YP + 4, COL.rev);
    });
    T(c, a, L('矮牆：活化能小', 'Low wall: small Ea'), 206, 128, COL.fwd, 22, 'center', false, 270);
    P(c, a, L('放熱（向右）', 'Exothermic (→)'), 206, 166, COL.exo, 22, 'center', false, 250);
    T(c, a, L('高牆：活化能大', 'High wall: large Ea'), 522, 128, COL.rev, 22, 'center', false, 250);
    P(c, a, L('吸熱（向左）', 'Endothermic (←)'), 522, 166, '#8fb0ff', 22, 'center', false, 250);
  }
  function dbl(c, x, y0, y1, col) {   /* 上下雙箭頭 */
    c.save(); c.lineCap = 'round';
    [[COL.ink, 7], [col, 3.5]].forEach(([cl, w]) => { c.strokeStyle = cl; c.lineWidth = w; c.beginPath(); c.moveTo(x, y0 - 6); c.lineTo(x, y1 + 6); c.stroke(); });
    c.fillStyle = col;
    [[y1, 1], [y0, -1]].forEach(([y, s]) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x - 7, y + s * 13); c.lineTo(x + 7, y + s * 13); c.closePath(); c.fill(); });
    c.restore();
  }

  /* ── 井內分子＋翻牆中的分子 ── */
  function molecules(c, a, S, u, t, Tc, n) {
    if (a <= 0.02) return;
    const te = effT(n, u), cnt = counts(S, u);
    C3.withA(c, a, () => {
      for (let j = 0; j < cnt.R; j++) {
        const p = slotPos('R', j, te, Tc), h = hot(p);
        drawN2O4(c, p, h > 0.02 ? { glow: COL.yellow, glowA: 0.45 * h } : {});
      }
      for (let i = 0; i < cnt.L * 2; i++) {
        const p = slotPos('L', i, te, Tc), h = hot(p);
        drawNO2(c, p, h > 0.02 ? { glow: COL.yellow, glowA: 0.45 * h } : {});
      }
      const fl = [];
      S.evs.forEach(e => {
        const k = (u - e.ts) / DUR; if (k < 0 || k >= 1) return;
        crossing(c, e, k, te, Tc, t, fl);
      });
      fl.forEach(f => C3.flash(c, f[0], f[1], f[2], f[3], 26));
    });
  }
  const bump = (k, a, b) => { const m = (a + b) / 2; return k < a || k > b ? 0 : k < m ? ease((k - a) / (m - a)) : 1 - ease((k - m) / (b - m)); };
  /* 沿曲線移動：k 0..0.2 聚集、0.2..0.55 爬坡、0.55..0.68 山頂轉換、0.68..1 下坡回到井內位置 */
  function crossing(c, e, k, te, Tc, t, fl) {
    const exo = e.dir === 'f', gcol = exo ? COL.fwd : COL.rev;
    const xs = exo ? XL + 44 : XR - 50, xe = exo ? XR - 40 : XL + 40;
    const along = x => ({ x, y: curveY(x) - 11 });
    const climb = ease(seg(k, 0.2, 0.56)), down = ease(seg(k, 0.66, 0.92));
    let cx, cy;
    if (k < 0.62) { const q = along(lerp(xs, XP, climb)); cx = q.x; cy = q.y; }
    else { const q = along(lerp(XP, xe, down)); cx = q.x; cy = q.y; }
    const shake = bump(k, 0.48, 0.64) * 2.4, sx = Math.sin(t * 60) * shake, sy = Math.cos(t * 53) * shake;
    const ra = 1 - ease(seg(k, 0.56, 0.64)), rp = ease(seg(k, 0.58, 0.68));
    const g = k < 0.62 ? 0.55 : 0.55 * (1 - seg(k, 0.8, 1));
    /* 出發端：反應物從井內位置聚集 */
    if (exo) {
      const mem = [0, 1].map(m => {
        const st = slotPos('L', e.dep * 2 + m, te, Tc), off = (m ? 1 : -1) * 9;
        const gx = cx + off, gy = cy - (m ? 4 : -2);
        const g0 = ease(seg(k, 0, 0.2));
        return { x: lerp(st.x, gx, g0) + sx, y: lerp(st.y, gy, g0) + sy, ang: st.ang * (1 - g0) + (m ? 0.6 : 3.7) * g0 };
      });
      mem.forEach(p => drawNO2(c, p, { a: ra, glow: gcol, glowA: g }));
      const end = slotPos('R', e.arr, te, Tc), b = ease(seg(k, 0.84, 1));
      drawN2O4(c, { x: lerp(cx, end.x, b), y: lerp(cy - 2, end.y, b), ang: lerp(0.2, end.ang, b) }, { a: rp, glow: gcol, glowA: g });
    } else {
      const st = slotPos('R', e.dep, te, Tc), g0 = ease(seg(k, 0, 0.2));
      drawN2O4(c, { x: lerp(st.x, cx, g0) + sx, y: lerp(st.y, cy - 2, g0) + sy, ang: lerp(st.ang, 0.2, g0) }, { a: ra, glow: gcol, glowA: g });
      [0, 1].forEach(m => {
        const end = slotPos('L', e.arr * 2 + m, te, Tc), b = ease(seg(k, 0.84, 1)), sp = ease(seg(k, 0.6, 0.72)) * 10 * (m ? 1 : -1);
        drawNO2(c, { x: lerp(cx + sp, end.x, b), y: lerp(cy - (m ? 4 : -2), end.y, b), ang: lerp(m ? 0.6 : 3.7, end.ang, b) }, { a: rp, glow: gcol, glowA: g });
      });
    }
    fl.push([XP, YP - 12, bump(k, 0.5, 0.74), gcol]);
  }

  /* ── 右側面板 ── */
  const PX = 652, PY = 80, PW = 292, PH = 400;
  function sidePanel(c, a, R, t, mx, n) {
    if (a <= 0.02) return;
    C3.panel(c, PX, PY, PW, PH, { a, bg: 'rgba(11,26,21,0.78)' });
    /* 溫度計 */
    const Tc = R.T, frac = (Tc + 10) / 80, tcol = C3.mixHex(COL.endo, COL.red, clamp01(Tc / 25));
    C3.withA(c, a, () => W5.glow(c, 690, 296, 46, tcol, 0.22 + 0.08 * Math.sin(t * 3)));
    C3.thermo(c, 690, 96, 220, { a, frac, col: tcol, text: Math.round(Tc) + ' °C', textCol: COL.white });
    /* 燒瓶（NO₂ 多寡） */
    const conc = clamp01(R.p / 9);
    C3.withA(c, a, () => W5.glow(c, 862, 214, 70, COL.NO2gas, (0.08 + 0.04 * Math.sin(t * 2)) * conc * 2));
    C3.flask(c, 862, 252, 116, 136, { a, gas: C3.no2Tint(conc, 0.8), stopper: 1, t });
    T(c, a, L('紅棕＝NO₂', 'Brown = NO₂'), 862, 274, NO2C, 22, 'center', false, 150);
    /* 天平式 ⇌（向右＝R放 大） */
    const m = Math.max(R.f, R.r), ang = Math.max(-0.32, Math.min(0.32, (R.f - R.r) / m * 0.3)), ang2 = Math.max(-0.24, Math.min(0.24, ang));
    C3.tiltEq(c, 862, 310, 88, ang2, { a, fw: R.f / m, rv: R.r / m, lw: 5, gap: 8, ph: 20, pulse: 0.5 + 0.5 * Math.sin(t * 4) });
    /* 速率條 */
    T(c, a, L('速率（30 °C 時＝×1）', 'Rate (×1 at 30 °C)'), PX + 16, 360, COL.white, 22, 'left', false, PW - 32);
    const bw = PW - 32, bx = PX + 16, one = 1 / mx;
    [[R.f, COL.fwd, L('R放（矮牆）', 'R exo (low)'), 394], [R.r, COL.rev, L('R吸（高牆）', 'R endo (high)'), 444]].forEach(([v, col, lab, y]) => {
      T(c, a, lab, bx, y, col, 22, 'left', false, 170);
      T(c, a, fmt(v), PX + PW - 16, y, COL.white, 22, 'right', true, 100);
      C3.meterBar(c, bx, y + 12, bw, 18, v / mx, col, { a, ghost: one <= 1 ? one : null });
    });
  }

  /* ── 共同舞台 ── */
  function stage(c, s, o) {
    const n = s.n, u = s.u, t = s.t, S = SC[n], R = rates(n, u, t);
    C3.backdrop(c, {});
    const a = o.da == null ? 1 : o.da;
    diagram(c, a, t, R.T);
    walls(c, o.wa == null ? 1 : o.wa, t);
    molecules(c, o.ma == null ? 1 : o.ma, S, u, t, R.T, n);
    sidePanel(c, o.pa == null ? 1 : o.pa, R, t, barMax(n, u), n);
    return R;
  }
  const SX = 192, SY = 420;     /* 字籤位置（左下空白處） */
  const swap = (u, a, b) => [1 - ease(seg(u, a - 0.3, a)), ease(seg(u, b, b + 0.3))];

  /* ───────── 第 1 步 ───────── */
  function step1(c, s) {
    const u = s.u, k = s.k;
    stage(c, s, { da: k, wa: ease(seg(u, 0.9, 1.6)), ma: ease(seg(u, 0.3, 1.1)), pa: ease(seg(u, 0.5, 1.3)) });
    C3.title(c, k, L('兩道牆：放熱矮、吸熱高', 'Two walls: exo low, endo high'));
    C3.stamp(c, L('R放 ＝ R吸', 'R exo = R endo'), SX, SY, COL.eq, seg(u, 6.0, 6.6), k, 26, 330);
    const [o1, o2] = swap(u, 5.6, 5.6);
    C3.caption(c, k * o1 * ease(seg(u, 0.6, 1.1)), L('2NO₂（紅棕）⇌ N₂O₄（無色）＋ 熱量', '2NO₂ (red-brown) ⇌ N₂O₄ (colorless) + heat'), COL.yellow);
    C3.caption(c, k * o2, L('矮牆好翻但左邊分子少，高牆難翻但右邊分子多 → 每秒翻牆次數相等', 'Low wall: easy, few molecules; high wall: hard, many → equal crossings/s'), COL.yellow);
  }

  /* ───────── 第 2 步 ───────── */
  const MF60 = mult(EA_F, 60), MR60 = mult(EA_R, 60);
  function step2(c, s) {
    const u = s.u, k = s.k;
    stage(c, s, {});
    C3.title(c, k, L('升溫：高牆翻過的分子暴增', 'Heat: climbers over the high wall surge'));
    C3.stamp(c, L('吸熱（高牆）指數級暴增', 'Exponential surge!'), SX, SY, COL.rev, seg(u, 4.6, 5.2), k, 26, 330);
    const [o1, o2] = swap(u, 5.8, 5.8);
    C3.caption(c, k * o1 * ease(seg(u, 0.8, 1.3)), L('升溫到 60 °C：所有分子都彈得更高、更快（動能增加）', 'Heat to 60 °C: every molecule bounces higher and faster (more kinetic energy)'), COL.yellow);
    C3.caption(c, k * o2, L('兩道牆都變好翻，但高牆的速率倍率大得多（×' + MR60.toFixed(0) + ' 對 ×' + MF60.toFixed(1) + '）', 'Both walls get easier, but the high wall gains far more (×' + MR60.toFixed(0) + ' vs ×' + MF60.toFixed(1) + ')'), COL.yellow);
  }

  /* ───────── 第 3 步 ───────── */
  function step3(c, s) {
    const u = s.u, k = s.k;
    stage(c, s, {});
    C3.title(c, k, L('R吸 > R放：向左變深', 'R endo > R exo: left, darker'));
    const out1 = 1 - ease(seg(u, 6.8, 7.2));
    C3.stamp(c, L('← 平衡向左，紅棕色變深', '← Shifts left: darker'), SX, SY, COL.rev, seg(u, 2.0, 2.6), k * out1, 26, 330);
    C3.stamp(c, L('新平衡：R吸 ＝ R放', 'New equilibrium'), SX, SY, COL.eq, seg(u, 7.4, 8.0), k, 26, 330);
    const [o1, o2] = swap(u, 7.0, 7.0);
    C3.caption(c, k * o1 * ease(seg(u, 0.6, 1.1)), L('R吸 > R放：N₂O₄ 翻過高牆分解成 NO₂，紅棕色變深', 'R endo > R exo: N₂O₄ climbs the high wall and splits into NO₂ — darker'), COL.yellow);
    C3.caption(c, k * o2, L('NO₂ 變多 → R放 回升；N₂O₄ 變少 → R吸 下降，兩者重新相等', 'More NO₂ → R exo rises; less N₂O₄ → R endo falls, until they match again'), COL.yellow);
  }

  /* ───────── 第 4 步 ───────── */
  function step4(c, s) {
    const u = s.u, k = s.k;
    stage(c, s, {});
    C3.title(c, k, L('降溫：向右變淡', 'Cool: right, fainter'));
    const out1 = 1 - ease(seg(u, 5.6, 6.0));
    C3.stamp(c, L('R放 > R吸', 'R exo > R endo'), SX, SY, COL.fwd, seg(u, 2.6, 3.2), k * out1, 26, 330);
    C3.stamp(c, L('平衡向右，紅棕色變淡 →', 'Shifts right: fainter →'), SX, SY, COL.fwd, seg(u, 6.2, 6.8), k, 26, 330);
    const [o1, o2] = swap(u, 6.0, 6.0);
    C3.caption(c, k * o1 * ease(seg(u, 0.6, 1.1)), L('降溫到 0 °C：分子彈得低，幾乎翻不過高牆', 'Cool to 0 °C: molecules bounce low and hardly clear the high wall'), COL.yellow);
    C3.caption(c, k * o2, L('R放 > R吸：NO₂ 結合成 N₂O₄，紅棕色變淡，直到兩速率再相等', 'R exo > R endo: NO₂ pairs into N₂O₄ and fades until the rates match again'), COL.yellow);
  }

  W5.register('temp', {
    canvas: 'cvs-temp',
    steps: STEPS,
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
