/* ==================================================================
   chem2_haber_1206_v1.js ｜ 工業製氨：哈柏法（tab5 子頁 haber，cvs-haber，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3：backdrop、title、caption、stamp、panel、T、P、bond、loupe、flash、
         thermo、counter、eqArrows）、chem2_profile_1206_v1.js（window.C2Profile：小位能圖 mini、drawCurve、levelLine、vArrow、drawBall、
         onCurve、xAtH、EXO 能階、COLS）、chem2_path_1206_v1.js（window.C2Path：lowLevels 低山路能階＝山頂下移 80 px）。
         本檔不改共用庫；反應槽、壓力計、鐵表面、肥料袋、球棍模型、碰撞模擬都寫在檔內。沒有 C2Profile／C2Path 時本檔不畫。
   畫風與同課一致：球棍模型照 chem2_ea／chem2_converter（原子 N 藍 #5b8cff＝C3.COL.N、H 白 #f6f3ea、球心高光、深色描邊字母、
         反應物外暈藍、生成物外暈橘）；放大鏡照 chem2_enzyme／chem2_converter（C3.loupe：黃框＋木柄＋虛線引線）；
         表面吸附→拆鍵（黃色閃光）→重新組合→離開表面 的演出照 chem2_converter 第 3 步。不畫手。
   版面（四步固定，不跳位）：標題 y＝58、字幕 y＝504、蓋章固定 (703, 452)。
     左＝反應槽（鋼製圓筒剖面示意）：外殼 x 110～310、y 104～452，中間的剖開視窗 x 128～292、y 150～406（分子在裡面跑）；
       左側進料管 y＝200（x 14～112，上方字「N₂、H₂」）；槽上方字「反應槽」y＝88；
       右側溫度計 x＝336（頂 150、球 264，字「溫度」(360,196)）、壓力計 (346,330) 半徑 26（字「壓力」(380,330)）——只畫示意、不寫數字。
       第 3、4 步槽內有三層鐵催化劑網板（y 214／278／342），左側字「鐵 Fe」(62,278)。
     右上卡 A (470～936, 92～262)：第 1 步反應式＋原子數表；第 2 步小位能圖（高山）；第 3 步小位能圖＋綠色低山路；第 4 步 NH₃ 生成量－時間圖。
     右下卡 B (640～936, 280～420)：第 1 步 N₂、H₂ 圖例＋1：3；第 2 步計數牌（碰撞次數／生成 NH₃：很少）；第 3、4 步本步重點。
     中間 (470～630, 280～420)：第 1 步「生成物：氨 NH₃」模型；第 2 步「N≡N 很牢」模型；第 4 步出料管接到肥料袋（522～634, 296～404；管子在 x 500 往上）。
     第 3 步：反應槽縮成 0.42 倍放在左上（中心 (74,210)），放大鏡 (300,300) 半徑 150 看鐵表面。
   顏色：反應物藍 #4dd2ff（N₂、H₂ 外暈）、生成物橘 #ff8040（NH₃ 外暈）、催化劑灰 #b8c4c0（鐵）、活化能黃 #ffe066、
         有催化劑的低山路綠 #33cc99；溫度計液柱紅、壓力計紅區；位能圖沿用 C2Profile 的白色曲線與 C2Path 的綠色低山路。
   四步（steps [11,11,12,11]）：
     1 氮氣＋氫氣 — 進料管流入，反應槽裡出現 2 個 N₂（N≡N，兩顆藍原子）、6 個 H₂（兩顆白原子），2D 彈性碰撞亂跑；
       卡 B 圖例 N₂、H₂ 與「N₂ : H₂ ＝ 1 : 3」；卡 A「N₂ ＋ 3H₂ ⇌ 2NH₃」與原子數 N 2／2、H 6／6；中間 NH₃ 模型（一個 N 接三個 H）。
       蓋章「N₂ : H₂ ＝ 1 : 3」。
     2 沒有催化劑：很慢 — 溫度計液柱升高、壓力計指針轉到紅區（字籤「高溫」「高壓」），分子越跑越快、碰撞越來越頻繁，
       每次 N₂ 撞 H₂ 都閃灰圈彈開；卡 A 小位能圖（高山、黃色 Ea），小球一再往上衝、都滾回來；卡 B 計數牌「碰撞次數」一直加、
       「生成 NH₃：很少」；中間 N≡N 模型「三鍵很牢」。蓋章（字籤）「就算高溫高壓也很慢」。
     3 鐵催化劑降低活化能 — 槽內出現三層鐵催化劑網板，反應槽縮到左上；放大鏡看鐵表面（灰色金屬原子排成格子，標「鐵 Fe」）：
       N₂、H₂ 飛來吸附在表面 → N≡N、H–H 拆開（黃色閃光）→ H 一個一個接到 N 上 → 2 個 NH₃ 離開表面 → 鐵原子亮一下（沒有變）；
       卡 A 小位能圖畫出綠色低山路、綠色 Ea 括號從原本高度縮到新山頂，小球改走低山路一顆顆翻過去（變橘）。蓋章「鐵降低活化能 → 變快」。
     4 大量製造氨 — 回到大圖：進料管持續送入 N₂、H₂，槽內 NH₃ 很快變多（N₂、H₂、NH₃ 一起在槽內），出料管把 NH₃ 送到肥料袋；
       卡 A 圖：NH₃ 的量隨時間變化，「有鐵」綠線很快到達平衡，「沒有鐵」白虛線很慢、最後到同一條黃色平衡線；
       蓋章（字籤）「可逆反應：催化劑只讓它更快到達平衡」。
   【示意／簡化（黃區）】
     ① 反應槽是簡化的鋼製圓筒剖面：只畫外殼、剖開視窗、三層催化劑網板、進料管、出料管、支腳；真實的合成塔還有熱交換器、
        多層催化劑床之間的冷卻、壓縮機等，都省略。槽的大小、管徑、網板層數（3 層）都不按真實比例。
     ② 溫度計、壓力計只是示意，不寫數字（課本補充：工業上約 400～500°C、約 200 大氣壓，本動畫不標）；
        液柱高度、指針轉到紅區只表示「高溫」「高壓」。真實反應槽用熱電偶等感測器，不是玻璃溫度計。
     ③ 分子數（第 1、2 步 2 個 N₂、6 個 H₂；第 4 步槽內 2 個 N₂、5 個 H₂、最多 3 個 NH₃）只為表現 1：3 的比例與「三種分子同時存在」，
        不是真實數量或平衡組成。第 1、2 步是 2D 彈性碰撞的確定性模擬（固定初始位置、W5.hash 方向；N₂ 當半徑 24 px 圓盤、
        H₂ 半徑 16 px、質量 28：2；速度 N₂ 36、H₂ 68 px/s，第 2 步 12～14 秒間加速到 1.9 倍表示升溫），分子自轉是固定角速度。
        第 4 步槽內分子改用 C3.bounce 在視窗內來回，會穿過網板與彼此（示意）。
     ④ 第 2 步「撞了都彈開」：模擬裡的碰撞一律彈開（不反應），只表達「反應極慢」；真實沒有催化劑時仍會有極少量反應。
        計數牌「生成 NH₃：很少」不給數字。小位能圖用放熱山（同 C2Profile.EXO；哈柏法是放熱反應），山高與小球衝的高度
        （0.35～0.8 倍牆高）都是示意。
     ⑤ 第 3 步表面反應是簡化的機制示意：真實是 N₂、H₂ 在鐵表面解離吸附成 N、H 原子，再一步步形成 NH、NH₂、NH₃ 後脫附；
        原子位置、移動路線、H 跳到 N 上的順序與時間（約 4 秒）都為看清楚而安排。鐵表面畫成一排排灰色球（格子），不代表真實晶格；
        工業催化劑是以鐵為主、加了少量其他物質（促進劑）的多孔顆粒，動畫只標「鐵 Fe」。網板畫成灰色有孔的板子只是示意。
     ⑥ NH₃ 畫成平面示意：一個 N 接三個 H（三個 H 朝同一側張開，表示三角錐形）；鍵長、原子大小只為看清楚。
        N₂ 畫三鍵、H₂ 單鍵、N–H 單鍵；原子字母 N／H 為 18px（深色描邊；H 用深色字不描邊）。
     ⑦ 位能圖沒有刻度、不寫 kJ；低山路比原本山頂低 80 px（同 C2Path.DROP），只是示意。
     ⑧ 第 4 步的「NH₃ 的量－時間」圖是示意曲線（指數趨近，有鐵時間常數 30 px、沒有鐵 110 px），沒有刻度；
        「沒有鐵」在真實工業條件下要非常久才到平衡，圖上只畫成較慢；兩條線到同一條平衡線表示「催化劑不改變平衡」。
     ⑨ 肥料：真實要先把 NH₃ 冷卻液化分離出來，未反應的 N₂、H₂ 送回反應槽再用，NH₃ 再加工成尿素、硫酸銨等肥料；
        動畫把出料管直接接到肥料袋上方，只表示「氨拿去做肥料」。氮氣來自空氣、氫氣多由天然氣製得（動畫只寫氮氣來自空氣）。
     ⑩ 時間壓縮：每一步約 11～12 秒；真實分子碰撞與反應極快、數量極多。draw 為時間純函式（只看 s.n／s.u／s.t／s.k），
        碰撞模擬在第一次畫時算好存起來（同一時間永遠畫出同一格），隨機一律 W5.hash，無 Math.random。
   字級：畫布文字 22px 以上（字幕 22、標題 24、卡片 22、反應式 26、原子數 24、蓋章 24）；
         例外：球棍模型上的原子字母 N／H 為 18px（不經 W5.label，所以 qa_text 不會列出）；縮小的左上反應槽與出料管裡的 NH₃ 不畫字母。
         第 1、2 步分子碰撞瞬間、第 3 步 H 跳到 N 上的瞬間，原子球會短暫靠在一起。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined' || !window.C2Profile || !window.C2Path) return;
  const PF = window.C2Profile, PA = window.C2Path;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const STEPS = [11, 11, 12, 11];
  const INK = '#0b1a15';
  const C_REACT = '#4dd2ff', C_PROD = '#ff8040', C_CAT = '#b8c4c0', C_EA = '#ffe066', C_LOW = '#33cc99', C_DIM = '#a3b8b0';
  const C_HOT = '#ff6a3d', C_CH = '#0e211b';

  /* ══════════════ 版面 ══════════════ */
  const V = { cx: 210, x0: 110, x1: 310, y0: 104, y1: 452, r: 70 };          /* 反應槽外殼 */
  const WIN = { x0: 128, x1: 292, y0: 150, y1: 406 };                         /* 剖開視窗 */
  const VB = { x0: 132, x1: 288, y0: 154, y1: 402 };                          /* 分子活動範圍 */
  const TRAYS = [214, 278, 342];
  const INY = 200, THX = 336, GX = 346, GY = 330, GR = 26;
  const MINI_V = { s: 0.42, x: 74, y: 210 };
  const LP = { x: 300, y: 300, r: 150 };
  const CA = { x: 470, y: 92, w: 466, h: 170 }, CB = { x: 640, y: 280, w: 296, h: 140 };
  const MBOX = { x: 492, y: 112, w: 270, h: 136 };
  const SX = 703, SY = 452;
  const swap = (u, a) => [1 - ease(seg(u, a - 0.3, a)), ease(seg(u, a, a + 0.3))];
  const bump = (u, a, b) => { const q = seg(u, a, b); return q <= 0 || q >= 1 ? 0 : Math.sin(Math.PI * q); };
  const fract = x => x - Math.floor(x);

  /* ══════════════ 原子與球棍模型（照 chem2_ea／converter） ══════════════ */
  const EL = {
    N: { col: COL.N, rim: '#14224f', txt: '#ffffff' },
    H: { col: '#f6f3ea', rim: '#6d7a74', txt: '#0d201a' }
  };
  function atom(c, x, y, el, r, o) {
    o = o || {}; const E = EL[el], a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (o.glow) W5.glow(c, x, y, r * 2.2, o.glow, o.glowA == null ? 0.45 : o.glowA);
    const g = c.createRadialGradient(x - r * 0.34, y - r * 0.38, r * 0.08, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.32, E.col); g.addColorStop(1, W5.mix(E.col, INK, 0.5));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.lineWidth = 1.6; c.strokeStyle = E.rim; c.stroke();
    if (!o.noTxt) {
      c.font = W5.font(18, true); c.textAlign = 'center'; c.textBaseline = 'middle';
      if (el !== 'H') { c.lineJoin = 'round'; c.lineWidth = 3.5; c.strokeStyle = 'rgba(11,26,21,0.85)'; c.strokeText(el, x, y + 1); }
      c.fillStyle = E.txt; c.fillText(el, x, y + 1);
    }
    c.restore();
  }
  const bond = (c, x0, y0, x1, y1, o) => C3.bond(c, x0, y0, x1, y1, o);
  /* N₂：N≡N；R＝N 半徑 */
  function n2(c, x, y, ang, R, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    const d = R * 1.35, ux = Math.cos(ang) * d, uy = Math.sin(ang) * d;
    if (o.halo !== false) W5.glow(c, x, y, R * 3.4, C_REACT, 0.2);
    bond(c, x - ux, y - uy, x + ux, y + uy, { order: 3, lw: R * 0.26, gap: R * 0.36 });
    atom(c, x - ux, y - uy, 'N', R, o); atom(c, x + ux, y + uy, 'N', R, o);
    c.restore();
  }
  /* H₂：H–H；R＝H 半徑 */
  function h2(c, x, y, ang, R, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    const d = R * 0.95, ux = Math.cos(ang) * d, uy = Math.sin(ang) * d;
    if (o.halo !== false) W5.glow(c, x, y, R * 3.2, C_REACT, 0.2);
    bond(c, x - ux, y - uy, x + ux, y + uy, { order: 1, lw: R * 0.34 });
    atom(c, x - ux, y - uy, 'H', R, o); atom(c, x + ux, y + uy, 'H', R, o);
    c.restore();
  }
  /* NH₃：N 在中、三個 H 朝 ang 方向張開（三角錐的側面示意）；R＝N 半徑 */
  const NH3_SPREAD = [-1.05, 0, 1.05];
  function nh3Pts(x, y, ang, R) {
    const rH = R * 0.78, d = (R + rH) * 1.12;
    return NH3_SPREAD.map(da => [x + Math.cos(ang + da) * d, y + Math.sin(ang + da) * d]);
  }
  function nh3(c, x, y, ang, R, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    const rH = R * 0.78, H = nh3Pts(x, y, ang, R);
    if (o.halo !== false) W5.glow(c, x + Math.cos(ang) * R * 0.8, y + Math.sin(ang) * R * 0.8, R * 3.8, C_PROD, 0.22);
    H.forEach(p => bond(c, x, y, p[0], p[1], { order: 1, lw: R * 0.3 }));
    /* 中間那個 H 在後面：先畫 */
    atom(c, H[1][0], H[1][1], 'H', rH, o);
    atom(c, x, y, 'N', R, o);
    atom(c, H[0][0], H[0][1], 'H', rH, o); atom(c, H[2][0], H[2][1], 'H', rH, o);
    c.restore();
  }

  /* ══════════════ 第 1、2 步：2D 彈性碰撞（確定性，第一次畫時算好） ══════════════ */
  const SIM_FPS = 60, SIM_SUB = 4, SIM_DUR = 22.4;
  const vScale = t => 1 + 0.9 * ease(seg(t, 12, 14));
  let SIM = null;
  function sim() {
    if (SIM) return SIM;
    const slots = [[170, 186], [250, 186], [170, 248], [250, 248], [170, 310], [250, 310], [170, 372], [250, 372]];
    const B = slots.map((p, i) => {
      const isN = i === 2 || i === 5, an = hash(i * 7.3 + 2) * TAU, sp = isN ? 36 : 68;
      return { isN, r: isN ? 24 : 16, m: isN ? 28 : 2, x: p[0], y: p[1], vx: Math.cos(an) * sp, vy: Math.sin(an) * sp };
    });
    const nF = Math.ceil(SIM_DUR * SIM_FPS) + 2, n = B.length, fr = new Float32Array(nF * n * 2), hits = [], last = {};
    const dt = 1 / (SIM_FPS * SIM_SUB);
    let t = 0;
    for (let f = 0; f < nF; f++) {
      for (let i = 0; i < n; i++) { fr[(f * n + i) * 2] = B[i].x; fr[(f * n + i) * 2 + 1] = B[i].y; }
      for (let sub = 0; sub < SIM_SUB; sub++) {
        const k = vScale(t + dt) / vScale(t);
        B.forEach(b => {
          b.vx *= k; b.vy *= k; b.x += b.vx * dt; b.y += b.vy * dt;
          if (b.x < VB.x0 + b.r) { b.x = VB.x0 + b.r; b.vx = Math.abs(b.vx); }
          if (b.x > VB.x1 - b.r) { b.x = VB.x1 - b.r; b.vx = -Math.abs(b.vx); }
          if (b.y < VB.y0 + b.r) { b.y = VB.y0 + b.r; b.vy = Math.abs(b.vy); }
          if (b.y > VB.y1 - b.r) { b.y = VB.y1 - b.r; b.vy = -Math.abs(b.vy); }
        });
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
          const A = B[i], C = B[j], dx = C.x - A.x, dy = C.y - A.y, d = Math.hypot(dx, dy), rr = A.r + C.r;
          if (d >= rr || d < 1e-6) continue;
          const nx = dx / d, ny = dy / d, vn = (A.vx - C.vx) * nx + (A.vy - C.vy) * ny;
          const ov = (rr - d) / 2; A.x -= nx * ov; A.y -= ny * ov; C.x += nx * ov; C.y += ny * ov;
          if (vn <= 0) continue;
          const p = 2 * vn / (A.m + C.m);
          A.vx -= p * C.m * nx; A.vy -= p * C.m * ny; C.vx += p * A.m * nx; C.vy += p * A.m * ny;
          const key = i + '-' + j;
          if (A.isN !== C.isN && (last[key] == null || t - last[key] > 0.3)) {
            last[key] = t; hits.push({ t, x: A.x + nx * A.r, y: A.y + ny * A.r });
          }
        }
        t += dt;
      }
    }
    SIM = { B: B.map(b => ({ isN: b.isN })), fr, n, nF, hits, times: hits.map(h => h.t) };
    return SIM;
  }
  function simPos(S, i, t) {
    const q = Math.min(S.nF - 2, Math.max(0, t * SIM_FPS)), f0 = Math.floor(q), k = q - f0;
    const a = (f0 * S.n + i) * 2, b = ((f0 + 1) * S.n + i) * 2;
    return [lerp(S.fr[a], S.fr[b], k), lerp(S.fr[a + 1], S.fr[b + 1], k)];
  }
  /* 槽內分子（模擬時間 ts）；o.alphaOf(i) 個別透明度、o.rings 是否畫碰撞灰圈 */
  function simMolecules(c, ts, a, o) {
    o = o || {}; if (a <= 0.02) return;
    const S = sim();
    for (let i = 0; i < S.n; i++) {
      const ai = a * (o.alphaOf ? o.alphaOf(i) : 1); if (ai <= 0.02) continue;
      const p = simPos(S, i, ts), ang = hash(i * 3.1) * TAU + ts * (hash(i * 5.7) - 0.5) * 2.4;
      if (S.B[i].isN) n2(c, p[0], p[1], ang, 11, { a: ai }); else h2(c, p[0], p[1], ang, 9.5, { a: ai });
    }
    if (o.rings) {
      S.hits.forEach(h => {
        const d = ts - h.t; if (d < 0 || d > 0.55) return;
        const q = d / 0.55;
        C3.withA(c, a * (1 - q) * o.rings, () => {
          c.save(); c.strokeStyle = '#d9e2dd'; c.lineWidth = 3; c.beginPath(); c.arc(h.x, h.y, 8 + 22 * q, 0, TAU); c.stroke(); c.restore();
        });
      });
    }
  }

  /* ══════════════ 器材：反應槽、溫度計、壓力計 ══════════════ */
  function metalBand(c, x, y, w, h) {
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#7f8b8f'); g.addColorStop(0.5, '#c9d1d4'); g.addColorStop(1, '#58646a');
    c.fillStyle = g; c.fillRect(x, y, w, h);
  }
  function hPipe(c, x0, x1, y, hh) {
    metalBand(c, x0, y - hh, x1 - x0, 4); metalBand(c, x0, y + hh - 4, x1 - x0, 4);
    c.fillStyle = C_CH; c.fillRect(x0, y - hh + 4, x1 - x0, hh * 2 - 8);
  }
  /* 鐵催化劑網板（灰色有孔板＋顆粒） */
  function tray(c, y, a, t, i) {
    if (a <= 0.02) return;
    C3.withA(c, a, () => {
      const x0 = WIN.x0 + 4, x1 = WIN.x1 - 4;
      const g = c.createLinearGradient(0, y - 6, 0, y + 6); g.addColorStop(0, '#d6dde0'); g.addColorStop(0.5, C_CAT); g.addColorStop(1, '#5f6d68');
      c.fillStyle = g; c.fillRect(x0, y - 6, x1 - x0, 12);
      c.fillStyle = 'rgba(11,26,21,0.6)';
      for (let x = x0 + 8; x < x1 - 4; x += 12) c.fillRect(x, y - 2, 5, 4);
      for (let j = 0; j < 9; j++) {
        const gx = x0 + 10 + j * 17 + hash(i * 9 + j) * 6, gl = Math.max(0, Math.sin(t * 2.2 + i * 1.7 + j * 1.3));
        c.fillStyle = '#e4e9eb'; c.beginPath(); c.arc(gx, y - 7, 3.2, Math.PI, TAU); c.fill();
        if (gl > 0.85) W5.glow(c, gx, y - 7, 9, '#ffffff', (gl - 0.85) * 4);
      }
    });
  }
  /* 反應槽：o.heat 0..1 變熱、o.cat 0..1 網板、o.inner(c) 視窗內容（已 clip） */
  function vessel(c, t, o) {
    o = o || {};
    /* 支腳 */
    c.fillStyle = '#4c575c'; c.fillRect(V.x0 + 22, V.y1 - 20, 12, 36); c.fillRect(V.x1 - 34, V.y1 - 20, 12, 36);
    c.fillStyle = '#6f7c82'; c.fillRect(V.x0 + 12, V.y1 + 12, 32, 6); c.fillRect(V.x1 - 44, V.y1 + 12, 32, 6);
    /* 外殼 */
    const g = c.createLinearGradient(V.x0, 0, V.x1, 0);
    g.addColorStop(0, '#4d585d'); g.addColorStop(0.28, '#c9d1d4'); g.addColorStop(0.55, '#8f9a9f'); g.addColorStop(1, '#3f4a4f');
    c.fillStyle = g; W5.rr(c, V.x0, V.y0, V.x1 - V.x0, V.y1 - V.y0, V.r); c.fill();
    c.strokeStyle = '#2f3a3f'; c.lineWidth = 2.5; c.stroke();
    if ((o.heat || 0) > 0.02) {
      c.save(); W5.rr(c, V.x0, V.y0, V.x1 - V.x0, V.y1 - V.y0, V.r); c.clip();
      c.fillStyle = W5.rgba(C_HOT, 0.16 * o.heat * (0.85 + 0.15 * Math.sin(t * 3))); c.fillRect(V.x0, V.y0, V.x1 - V.x0, V.y1 - V.y0);
      c.restore();
    }
    /* 法蘭環 */
    c.strokeStyle = 'rgba(11,26,21,0.45)'; c.lineWidth = 3;
    [V.y0 + 34, V.y1 - 34].forEach(y => { c.beginPath(); c.moveTo(V.x0 + 26, y); c.lineTo(V.x1 - 26, y); c.stroke(); });
    /* 剖開視窗 */
    c.fillStyle = C_CH; W5.rr(c, WIN.x0, WIN.y0, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0, 16); c.fill();
    if ((o.heat || 0) > 0.02) { c.save(); W5.rr(c, WIN.x0, WIN.y0, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0, 16); c.clip(); W5.glow(c, V.cx, 278, 160, C_HOT, 0.16 * o.heat); c.restore(); }
    c.save(); W5.rr(c, WIN.x0, WIN.y0, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0, 16); c.clip();
    TRAYS.forEach((y, i) => tray(c, y, o.cat || 0, t, i));
    if (o.inner) o.inner(c);
    c.restore();
    c.strokeStyle = '#2f3a3f'; c.lineWidth = 3; W5.rr(c, WIN.x0, WIN.y0, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0, 16); c.stroke();
    c.strokeStyle = 'rgba(246,243,234,0.25)'; c.lineWidth = 1.5; W5.rr(c, WIN.x0 + 3, WIN.y0 + 3, WIN.x1 - WIN.x0 - 6, WIN.y1 - WIN.y0 - 6, 14); c.stroke();
    /* 進料管 */
    hPipe(c, 14, V.x0 + 2, INY, 10);
    metalBand(c, V.x0 - 6, INY - 16, 8, 32);
  }
  /* 進料管裡的氣流（藍點） */
  function inflow(c, t, a) {
    if (a <= 0.02) return;
    C3.withA(c, a, () => {
      for (let i = 0; i < 6; i++) {
        const x = 14 + fract(t * 0.7 + i / 6) * 100, y = INY + Math.sin(t * 3 + i) * 2;
        c.fillStyle = i % 4 === 0 ? COL.N : '#f6f3ea';
        c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.fill();
      }
    });
  }
  function gauge(c, x, y, r, p, t, a) {
    if (a <= 0.02) return;
    C3.withA(c, a, () => {
      metalBand(c, V.x1 - 2, y - 5, x - r - V.x1 + 4, 10);
      c.fillStyle = '#4c575c'; c.beginPath(); c.arc(x, y, r + 4, 0, TAU); c.fill();
      c.fillStyle = '#e8eef0'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
      c.strokeStyle = '#ff4d4d'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r - 5, lerp(a0, a1, 0.72), a1); c.stroke();
      c.strokeStyle = '#33403a'; c.lineWidth = 2;
      for (let i = 0; i <= 8; i++) {
        const an = lerp(a0, a1, i / 8);
        c.beginPath(); c.moveTo(x + Math.cos(an) * (r - 3), y + Math.sin(an) * (r - 3)); c.lineTo(x + Math.cos(an) * (r - 9), y + Math.sin(an) * (r - 9)); c.stroke();
      }
      const an = lerp(a0, a1, clamp01(p)) + Math.sin(t * 11) * 0.025 * p;
      c.strokeStyle = '#1d2a25'; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an) * (r - 6), y + Math.sin(an) * (r - 6)); c.stroke();
      c.fillStyle = '#1d2a25'; c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill();
    });
  }
  function instruments(c, t, a, temp, pres) {
    if (a <= 0.02) return;
    C3.withA(c, a, () => metalBand(c, V.x1 - 2, 250, THX - V.x1 - 6, 8));
    C3.thermo(c, THX, 150, 130, { a, frac: temp, col: '#ff4d4d' });
    gauge(c, GX, GY, GR, pres, t, a);
    T(c, a, L('溫度', 'Temp.'), 360, 196, COL.white, 22, 'left', false, 100);
    T(c, a, L('壓力', 'Pressure'), 380, 330, COL.white, 22, 'left', false, 110);
  }
  function vesselLabels(c, a, catA) {
    T(c, a, L('反應槽', 'Reactor'), V.cx, 86, COL.white, 22, 'center', false, 150);
    T(c, a, 'N₂、H₂', 62, 172, C_REACT, 22, 'center', true, 96);
    const ca = a * (catA || 0);
    if (ca > 0.02) {
      C3.withA(c, ca, () => { c.save(); c.strokeStyle = W5.rgba(C_CAT, 0.8); c.lineWidth = 2; c.beginPath(); c.moveTo(100, 278); c.lineTo(WIN.x0 + 6, 278); c.stroke(); c.restore(); });
      T(c, ca, L('鐵 Fe', 'Iron Fe'), 58, 278, C_CAT, 22, 'center', false, 96);
    }
  }
  /* 整個反應槽（含儀器、字）以 m（0 大圖 → 1 左上小圖）縮放 */
  function withVessel(c, m, fn) {
    const sc = lerp(1, MINI_V.s, m), ax = lerp(V.cx, MINI_V.x, m), ay = lerp(278, MINI_V.y, m);
    c.save(); c.translate(ax, ay); c.scale(sc, sc); c.translate(-V.cx, -278); fn(); c.restore();
  }

  /* ══════════════ 小位能圖（用 C2Profile.mini 的座標換算） ══════════════ */
  const LV = PF.EXO, LV_LOW = PA.lowLevels(PF.EXO);
  function miniS(box, lv) {
    const G = PF.G, Y0 = 130, Y1 = 410, my = y => box.y + (y - Y0) / (Y1 - Y0) * box.h;
    const sx = (box.w - 26) / (G.x1 - G.x0), mx = x => box.x + 18 + (x - G.x0) * sx;
    return { x0: mx(G.x0), xa: mx(G.xa), xp: mx(G.xp), xb: mx(G.xb), x1: mx(G.x1), yR: my(lv.yR), yP: my(lv.yP), yE: my(lv.yE), oy: box.y + box.h };
  }
  const SM = miniS(MBOX, LV), SML = miniS(MBOX, LV_LOW);
  const BRm = 7;
  const homeL = S => lerp(S.x0, S.xa, 0.5), homeR = S => lerp(S.xb, S.x1, 0.5);
  function miniEa(c, a, x, yTop, col, peakX) {
    if (a <= 0.02) return;
    PF.levelLine(c, a, x - 6, peakX, yTop, col, { lw: 1.6, dash: [5, 4] });
    PF.vArrow(c, a, x, SM.yR, yTop, col, { lw: 2.4, ticks: false });
  }
  /* 小球往上衝 h（牆高比例）再滾回；k 0..1 */
  function ballBack(S, h, k) {
    const x = lerp(homeL(S), PF.xAtH(S, 'f', h), (1 - Math.cos(TAU * k)) / 2);
    return PF.onCurve(S, x, BRm);
  }
  /* 小球翻過去：k 0..1 */
  function ballOver(S, k) {
    const x = k < 0.5 ? lerp(homeL(S), S.xp, ease(k / 0.5)) : lerp(S.xp, homeR(S), ease((k - 0.5) / 0.5));
    return PF.onCurve(S, x, BRm);
  }

  /* ══════════════ 卡片 ══════════════ */
  function card(c, box, a, col) { C3.panel(c, box.x, box.y, box.w, box.h, { a, bg: 'rgba(11,26,21,0.82)', col }); }
  /* 卡 A（第 1 步）：反應式＋原子數 */
  function eqCard(c, a, u) {
    if (a <= 0.02) return;
    card(c, CA, a);
    const ea = a * ease(seg(u, 4.6, 5.2)), y = CA.y + 36, sz = 26;
    const s1 = 'N₂ + 3H₂', s2 = '2NH₃', w1 = W5.tw(c, s1, sz, true), w2 = W5.tw(c, s2, sz, true), aw = 64;
    let x = CA.x + CA.w / 2 - (w1 + aw + 24 + w2) / 2;
    T(c, ea, s1, x, y, C_REACT, sz, 'left', true); x += w1 + 12;
    C3.eqArrows(c, x + aw / 2, y, aw, { a: ea, lw: 4, gap: 6, pulse: 0.3 + 0.3 * Math.sin(u * 3) });
    x += aw + 12;
    T(c, ea, s2, x, y, C_PROD, sz, 'left', true);
    const ha = a * ease(seg(u, 5.6, 6.0)), cx1 = CA.x + 250, cx2 = CA.x + 380;
    T(c, ha, L('原子', 'Atom'), CA.x + 60, CA.y + 82, C_DIM, 22, 'center', false, 90);
    T(c, ha, L('左邊', 'Left'), cx1, CA.y + 82, C_REACT, 22, 'center', false, 110);
    T(c, ha, L('右邊', 'Right'), cx2, CA.y + 82, C_PROD, 22, 'center', false, 110);
    [['N', 2, 6.0], ['H', 6, 6.6]].forEach(([el, n, t0], i) => {
      const yy = CA.y + 116 + i * 34, ra = a * ease(seg(u, t0, t0 + 0.4)), rb = a * ease(seg(u, t0 + 0.4, t0 + 0.8));
      if (ra <= 0.02) return;
      C3.withA(c, ra, () => atom(c, CA.x + 60, yy, el, el === 'N' ? 12 : 11));
      T(c, ra, String(n), cx1, yy, COL.white, 24, 'center', true);
      const fl = bump(u, t0 + 0.4, t0 + 1.4);
      if (fl > 0.02) C3.withA(c, rb, () => W5.glow(c, cx2, yy, 22, C_EA, 0.5 * fl));
      T(c, rb, String(n), cx2, yy, rb > 0.9 && u > 7.6 ? C_EA : COL.white, 24, 'center', true);
    });
  }
  /* 卡 B（第 1 步）：圖例＋1：3 */
  function legendCard(c, a, u, t) {
    if (a <= 0.02) return;
    card(c, CB, a);
    const r1 = a * ease(seg(u, 1.0, 1.5)), r2 = a * ease(seg(u, 1.8, 2.3)), r3 = a * ease(seg(u, 3.4, 3.9));
    n2(c, CB.x + 46, CB.y + 30, 0.15 * Math.sin(t * 1.4), 11, { a: r1 });
    T(c, r1, L('氮氣 N₂', 'Nitrogen N₂'), CB.x + 96, CB.y + 30, C_REACT, 22, 'left', false, 186);
    h2(c, CB.x + 46, CB.y + 72, 0.2 * Math.sin(t * 1.7 + 1), 9.5, { a: r2 });
    T(c, r2, L('氫氣 H₂', 'Hydrogen H₂'), CB.x + 96, CB.y + 72, C_REACT, 22, 'left', false, 186);
    const fl = bump(u, 3.6, 4.8);
    if (fl > 0.02) C3.withA(c, r3, () => W5.glow(c, CB.x + CB.w / 2, CB.y + 114, 70, C_EA, 0.3 * fl));
    T(c, r3, 'N₂ : H₂ ＝ 1 : 3', CB.x + CB.w / 2, CB.y + 114, C_EA, 24, 'center', true, CB.w - 24);
  }
  /* 中間：生成物 NH₃ 模型 */
  function nh3Preview(c, a, t) {
    if (a <= 0.02) return;
    T(c, a, L('生成物', 'Product'), 550, 290, C_PROD, 22, 'center', false, 150);
    nh3(c, 550, 326, Math.PI / 2 + 0.12 * Math.sin(t * 1.3), 12, { a });
    T(c, a, L('氨 NH₃', 'Ammonia NH₃'), 550, 398, C_PROD, 22, 'center', false, 156);
  }
  /* 中間（第 2 步）：N≡N 很牢 */
  function n2Strong(c, a, t) {
    if (a <= 0.02) return;
    const sh = 1.5 * Math.sin(t * 22);
    C3.withA(c, a, () => W5.glow(c, 550, 336, 52, C_EA, 0.12 + 0.06 * Math.sin(t * 4)));
    n2(c, 550 + sh, 336, 0, 14, { a });
    T(c, a, L('N≡N 三鍵', 'N≡N bond'), 550, 290, C_EA, 22, 'center', false, 156);
    T(c, a, L('很牢', 'Very strong'), 550, 386, C_EA, 22, 'center', false, 156);
  }
  /* 卡 B（第 3、4 步）：本步重點 */
  function noteCard(c, a, lines, u) {
    if (a <= 0.02) return;
    card(c, CB, a);
    lines.forEach((ln, i) => {
      const la = a * ease(seg(u, ln[3], ln[3] + 0.5));
      T(c, la, L(ln[0], ln[1]), CB.x + 16, CB.y + 26 + i * 30, ln[2], 22, 'left', false, CB.w - 30);
    });
  }

  /* ───────── 第 1 步：氮氣＋氫氣 ───────── */
  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    vessel(c, t, { inner: cc => simMolecules(cc, u, 1, { alphaOf: i => ease(seg(u, 0.6 + i * 0.3, 1.1 + i * 0.3)), rings: 0.5 }) });
    inflow(c, t, ease(seg(u, 0.2, 0.6)) * (1 - ease(seg(u, 3.6, 4.2))) + 0.35 * ease(seg(u, 4.2, 4.8)));
    instruments(c, t, ease(seg(u, 0.3, 0.9)), 0.22, 0.12 + 0.02 * Math.sin(t * 2));
    vesselLabels(c, ease(seg(u, 0.3, 0.8)), 0);
    legendCard(c, ease(seg(u, 0.8, 1.3)), u, t);
    eqCard(c, ease(seg(u, 4.4, 4.9)), u);
    nh3Preview(c, ease(seg(u, 7.0, 7.6)), t);
    C3.stamp(c, 'N₂ : H₂ ＝ 1 : 3', SX, SY, C_EA, seg(u, 8.6, 9.2), k, 24, 360);
    C3.title(c, k, L('氮氣＋氫氣', 'Nitrogen + hydrogen'));
    const [f1, f2] = swap(u, 4.8);
    C3.caption(c, k * f1 * ease(seg(u, 0.4, 0.9)), L('原料是氮氣 N₂（來自空氣）和氫氣 H₂，以 1：3 的比例送進反應槽', 'Raw materials: nitrogen N₂ (from air) and hydrogen H₂, fed into the reactor at 1 : 3'), COL.yellow);
    C3.caption(c, k * f2, L('N₂ ＋ 3H₂ ⇌ 2NH₃：兩邊的 N 原子都是 2 個、H 原子都是 6 個，生成物是氨', 'N₂ + 3H₂ ⇌ 2NH₃: 2 N atoms and 6 H atoms on each side; the product is ammonia'), COL.yellow);
  }

  /* ───────── 第 2 步：沒有催化劑：很慢 ───────── */
  const TRIES2 = [0.35, 0.6, 0.45, 0.78, 0.5, 0.82, 0.4];
  function step2(c, s) {
    const u = s.u, t = s.t, k = s.k, ts = 11 + u;
    C3.backdrop(c, {});
    const heat = ease(seg(u, 0.8, 3.0));
    vessel(c, t, { heat, inner: cc => simMolecules(cc, ts, 1, { rings: 1 }) });
    inflow(c, t, 0.35);
    instruments(c, t, 1, lerp(0.22, 0.92, heat), lerp(0.12, 0.88, heat));
    vesselLabels(c, 1, 0);
    const ha = ease(seg(u, 2.6, 3.1));
    P(c, ha, L('高溫', 'Hot'), 396, 234, C_HOT, 22, 'center', false, 110);
    P(c, ha, L('高壓', 'High P'), 412, 376, C_HOT, 22, 'center', false, 120);
    /* 卡 A：小位能圖（高山） */
    const aa = ease(seg(u, 0.6, 1.1));
    card(c, CA, aa);
    PF.mini(c, aa, MBOX, LV, { balls: false });
    const ea = ease(seg(u, 1.6, 2.1));
    miniEa(c, ea, SM.x0 + 4, SM.yP, C_EA, SM.xp);
    T(c, ea, L('活化能很高', 'Ea is high'), 852, 140, C_EA, 22, 'center', false, 156);
    T(c, ease(seg(u, 4.4, 4.9)), L('衝不上去', "Can't cross"), 852, 186, C_DIM, 22, 'center', false, 156);
    T(c, ease(seg(u, 5.4, 5.9)), L('滾回來', 'Rolls back'), 852, 226, C_DIM, 22, 'center', false, 156);
    /* 小球一再往上衝、滾回 */
    let bp = PF.onCurve(SM, homeL(SM), BRm), gl = 0;
    TRIES2.forEach((h, i) => {
      const t0 = 2.4 + i * 1.2, q = seg(u, t0, t0 + 1.0);
      if (q > 0 && q < 1) { bp = ballBack(SM, h, q); gl = Math.sin(Math.PI * q) * h; }
    });
    PF.drawBall(c, bp.x, bp.y + 0.6 * Math.sin(t * 5), BRm, C_REACT, { a: aa, glow: C_EA, glowA: 0.6 * gl });
    /* 卡 B：計數牌 */
    const S = sim(), nHit = C3.countUntil(S.times, ts) - C3.countUntil(S.times, 11), since = C3.sinceLast(S.times, ts);
    const ba = ease(seg(u, 0.8, 1.3));
    card(c, CB, ba);
    C3.counter(c, CB.x + 14, CB.y + 38, CB.w - 28, L('碰撞次數', 'Collisions'), nHit, C_DIM, { a: ba, h: 52, size: 26, flash: since < 0.4 ? 1 - since / 0.4 : 0 });
    const na = ease(seg(u, 5.8, 6.3));
    C3.counter(c, CB.x + 14, CB.y + 104, CB.w - 28, L('生成 NH₃', 'NH₃ made'), L('很少', 'Few'), C_PROD, { a: ba * Math.max(0.35, na), h: 52, size: 24, flash: bump(u, 6.0, 7.0) });
    n2Strong(c, ease(seg(u, 4.8, 5.4)), t);
    C3.stamp(c, L('就算高溫高壓也很慢', 'Slow even when hot and pressed'), SX, SY, C_HOT, seg(u, 8.4, 9.0), k, 24, 400);
    C3.title(c, k, L('沒有催化劑：很慢', 'No catalyst: very slow'));
    const [f1, f2] = swap(u, 5.0);
    C3.caption(c, k * f1 * ease(seg(u, 0.4, 0.9)), L('提高溫度和壓力：分子跑得更快、撞得更頻繁', 'Raise temperature and pressure: molecules move faster, collide more'), COL.yellow);
    C3.caption(c, k * f2, L('但 N≡N 三鍵很牢、活化能很高：撞了幾乎都彈開，生成的 NH₃ 很少', 'But the N≡N triple bond is strong and Ea is high: almost every hit bounces off'), COL.yellow);
  }

  /* ══════════════ 第 3 步：鐵表面（放大鏡內） ══════════════ */
  const SURF = 360;
  const NL = [232, 347], NR = [368, 347];
  const tgt = (N, i) => { const an = -Math.PI / 2 + NH3_SPREAD[i], d = (14 + 11) * 1.12; return [N[0] + Math.cos(an) * d, N[1] + Math.sin(an) * d]; };
  /* 原子：0 N1、1 N2、2 Ha1、3 Ha2、4 Hb1、5 Hb2、6 Hc1、7 Hc2 */
  const ATOMS = ['N', 'N', 'H', 'H', 'H', 'H', 'H', 'H'];
  const B3 = { brk0: 4.0, brk1: 4.8, cIn0: 4.8, cIn1: 5.8, cBrk: 6.0, off0: 8.6, off1: 10.0 };
  const HOPS = [[2, 0, 0, 6.4], [3, 0, 1, 6.9], [6, 0, 2, 7.4], [5, 1, 2, 6.4], [4, 1, 1, 6.9], [7, 1, 0, 7.4]];   /* [原子, 0 左 N／1 右 N, 位置, 開始秒] */
  function arrive(u, t0, from, to, ang0) {
    const q = ease(seg(u, t0, t0 + 1.2));
    return { x: lerp(from[0], to[0], q), y: lerp(from[1], to[1], q) + 6 * Math.sin(u * 3 + t0) * (1 - q), ang: ang0 * (1 - q), a: ease(seg(u, t0 - 0.3, t0 + 0.2)), q };
  }
  function surfAtoms(u) {
    const P0 = [], A = new Array(8).fill(1);
    const n2m = arrive(u, 1.8, [250, 250], [300, 347], 0.9), ha = arrive(u, 2.2, [200, 252], [186, 351], -0.8), hb = arrive(u, 2.6, [396, 256], [414, 351], 0.7);
    const hc = arrive(u, B3.cIn0, [300, 246], [300, 351], 1.0);
    const pair = (m, d) => [[m.x - Math.cos(m.ang) * d, m.y - Math.sin(m.ang) * d], [m.x + Math.cos(m.ang) * d, m.y + Math.sin(m.ang) * d]];
    const sp = ease(seg(u, B3.brk0 + 0.2, B3.brk1 + 0.2));
    const [n1, n2p] = pair(n2m, 16), [a1, a2] = pair(ha, 11), [b1, b2] = pair(hb, 11), [c1, c2] = pair(hc, 11);
    P0[0] = [lerp(n1[0], NL[0], sp), n1[1]]; P0[1] = [lerp(n2p[0], NR[0], sp), n2p[1]];
    P0[2] = [lerp(a1[0], 177, sp), a1[1]]; P0[3] = [lerp(a2[0], 202, sp), a2[1]];
    P0[4] = [lerp(b1[0], 396, sp), b1[1]]; P0[5] = [lerp(b2[0], 424, sp), b2[1]];
    const sc = ease(seg(u, B3.cBrk, B3.cBrk + 0.4));
    P0[6] = [lerp(c1[0], 282, sc), c1[1]]; P0[7] = [lerp(c2[0], 318, sc), c2[1]];
    A[0] = A[1] = n2m.a; A[2] = A[3] = ha.a; A[4] = A[5] = hb.a; A[6] = A[7] = hc.a;
    /* H 跳到 N 上 */
    HOPS.forEach(([i, side, slot, t0]) => {
      const q = ease(seg(u, t0, t0 + 0.6)); if (q <= 0) return;
      const to = tgt(side ? NR : NL, slot), fr = P0[i];
      P0[i] = [lerp(fr[0], to[0], q), lerp(fr[1], to[1], q) - Math.sin(Math.PI * q) * 26];
    });
    /* 離開表面 */
    const off = ease(seg(u, B3.off0, B3.off1)), fo = 1 - ease(seg(u, 9.4, 10.0));
    if (off > 0) {
      const grpL = [0, 2, 3, 6], grpR = [1, 4, 5, 7], wob = Math.sin(u * 2.4) * 4 * off;
      grpL.forEach(i => { P0[i] = [P0[i][0] - 34 * off, P0[i][1] - 104 * off + wob]; A[i] *= fo; });
      grpR.forEach(i => { P0[i] = [P0[i][0] + 34 * off, P0[i][1] - 104 * off - wob]; A[i] *= fo; });
    }
    return { P: P0, A, n2q: n2m.q, haq: ha.q, hbq: hb.q, hcq: hc.q };
  }
  function ironSurface(c, t, u) {
    const rows = [374, 400, 426, 452];
    c.save(); c.strokeStyle = 'rgba(184,196,192,0.35)'; c.lineWidth = 2;
    rows.forEach(y => { c.beginPath(); c.moveTo(LP.x - LP.r, y); c.lineTo(LP.x + LP.r, y); c.stroke(); });
    c.restore();
    rows.forEach((y, j) => {
      for (let x = LP.x - LP.r - 15 + (j % 2) * 15; x < LP.x + LP.r + 20; x += 30) {
        const g = c.createRadialGradient(x - 4, y - 5, 1, x, y, 14);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, C_CAT); g.addColorStop(1, '#4f5c58');
        c.fillStyle = g; c.beginPath(); c.arc(x, y, 14, 0, TAU); c.fill();
        c.strokeStyle = '#3d4945'; c.lineWidth = 1.2; c.stroke();
        if (j === 0) {
          const gl = Math.max(0, Math.sin(t * 2.3 + x * 0.07));
          if (gl > 0.8) W5.glow(c, x - 3, y - 5, 12, '#ffffff', (gl - 0.8) * 3);
        }
      }
    });
    const fl = bump(u, 10.0, 11.4);
    if (fl > 0.02) for (let x = 165; x < 440; x += 30) W5.glow(c, x, 372, 26, C_CAT, 0.55 * fl);
  }
  function loupe3(c, u, t, k) {
    C3.loupe(c, LP.x, LP.y, LP.r, k, cc => {
      cc.fillStyle = C_CH; cc.fillRect(LP.x - LP.r, LP.y - LP.r, LP.r * 2, LP.r * 2);
      cc.save(); cc.strokeStyle = 'rgba(77,210,255,0.2)'; cc.lineWidth = 2; cc.lineCap = 'round';
      for (let i = 0; i < 7; i++) {
        const y = LP.y - 120 + i * 16, x = LP.x - LP.r - 30 + fract(t * 0.3 + hash(i * 4.3)) * (LP.r * 2 + 60);
        cc.beginPath(); cc.moveTo(x, y); cc.lineTo(x + 30, y); cc.stroke();
      }
      cc.restore();
      ironSurface(cc, t, u);
      const S = surfAtoms(u), Pp = S.P, A = S.A;
      /* 外暈：反應物藍（拆開前）→ 生成物橘（NH₃ 形成後） */
      const prodA = ease(seg(u, 7.9, 8.3));
      if (u < B3.brk1) {
        const r0 = 1 - ease(seg(u, B3.brk0, B3.brk1));
        W5.glow(cc, (Pp[0][0] + Pp[1][0]) / 2, Pp[0][1], 44, C_REACT, 0.22 * r0 * A[0]);
        W5.glow(cc, (Pp[2][0] + Pp[3][0]) / 2, Pp[2][1], 34, C_REACT, 0.22 * r0 * A[2]);
        W5.glow(cc, (Pp[4][0] + Pp[5][0]) / 2, Pp[4][1], 34, C_REACT, 0.22 * r0 * A[4]);
      }
      if (u < B3.cBrk + 0.4) W5.glow(cc, (Pp[6][0] + Pp[7][0]) / 2, Pp[6][1], 34, C_REACT, 0.22 * A[6] * (1 - ease(seg(u, B3.cBrk, B3.cBrk + 0.4))));
      if (prodA > 0.02) [0, 1].forEach(i => W5.glow(cc, Pp[i][0], Pp[i][1] - 12, 50, C_PROD, 0.24 * prodA * A[i]));
      /* 鍵 */
      const bo = { lw: 4, gap: 5.4 };
      const nb = 1 - ease(seg(u, B3.brk0, B3.brk0 + 0.35));
      bond(cc, Pp[0][0], Pp[0][1], Pp[1][0], Pp[1][1], Object.assign({}, bo, { order: 3, a: nb * A[0] }));
      bond(cc, Pp[2][0], Pp[2][1], Pp[3][0], Pp[3][1], Object.assign({}, bo, { order: 1, a: nb * A[2] }));
      bond(cc, Pp[4][0], Pp[4][1], Pp[5][0], Pp[5][1], Object.assign({}, bo, { order: 1, a: nb * A[4] }));
      bond(cc, Pp[6][0], Pp[6][1], Pp[7][0], Pp[7][1], Object.assign({}, bo, { order: 1, a: (1 - ease(seg(u, B3.cBrk, B3.cBrk + 0.35))) * A[6] }));
      HOPS.forEach(([i, side, slot, t0]) => {
        const ba = ease(seg(u, t0 + 0.45, t0 + 0.65)); if (ba <= 0.02) return;
        const n = Pp[side];
        bond(cc, n[0], n[1], Pp[i][0], Pp[i][1], Object.assign({}, bo, { order: 1, a: ba * A[i] }));
        const g = bump(u, t0 + 0.45, t0 + 1.0);
        if (g > 0.02) W5.glow(cc, (n[0] + Pp[i][0]) / 2, (n[1] + Pp[i][1]) / 2, 20, '#ffffff', 0.6 * g);
      });
      /* 原子：H（後面那個先畫）→ N → 其他 H */
      const order = [3, 4, 0, 1, 2, 5, 6, 7];
      order.forEach(i => atom(cc, Pp[i][0], Pp[i][1], ATOMS[i], ATOMS[i] === 'N' ? 14 : 11, { a: A[i] }));
      /* 拆開的閃光 */
      const fb = bump(u, B3.brk0, B3.brk0 + 0.7);
      C3.flash(cc, 300, 347, fb, C_EA, 24); C3.flash(cc, 186, 351, fb, C_EA, 18); C3.flash(cc, 414, 351, fb, C_EA, 18);
      C3.flash(cc, 300, 351, bump(u, B3.cBrk, B3.cBrk + 0.7), C_EA, 18);
      /* 分子名稱 */
      const la = t0 => ease(seg(u, t0 + 0.9, t0 + 1.3)) * (1 - ease(seg(u, B3.brk0 - 0.1, B3.brk0 + 0.2)));
      T(cc, la(1.8), 'N₂', 300, 306, C_REACT, 22, 'center', true);
      T(cc, la(2.2), 'H₂', 186, 314, C_REACT, 22, 'center', true);
      T(cc, la(2.6), 'H₂', 414, 314, C_REACT, 22, 'center', true);
      T(cc, ease(seg(u, B3.cIn0 + 0.9, B3.cIn0 + 1.2)) * (1 - ease(seg(u, B3.cBrk - 0.1, B3.cBrk + 0.2))), 'H₂', 300, 314, C_REACT, 22, 'center', true);
      const pa = ease(seg(u, 8.0, 8.3)) * (1 - ease(seg(u, 8.55, 8.85)));
      T(cc, pa, 'NH₃', Pp[0][0], Pp[0][1] - 66, C_PROD, 22, 'center', true);
      T(cc, pa, 'NH₃', Pp[1][0], Pp[1][1] - 66, C_PROD, 22, 'center', true);
      /* 階段字籤 */
      const PH = [
        [2.4, B3.brk0, L('① 吸附在鐵表面', '① Stick to iron'), C_REACT],
        [B3.brk0, 6.35, L('② 鍵被拆開', '② Bonds break'), C_EA],
        [6.4, B3.off0, L('③ N 接上 H', '③ N picks up H'), COL.white],
        [B3.off0, 9.95, L('④ NH₃ 離開', '④ NH₃ leaves'), C_PROD],
        [10.0, 99, L('鐵還在、沒有變', 'Iron unchanged'), C_CAT]
      ];
      PH.forEach(([a0, a1, str, col]) => {
        const p2 = ease(seg(u, a0, a0 + 0.3)) * (1 - ease(seg(u, a1 - 0.25, a1)));
        P(cc, p2, str, LP.x, 194, col, 22, 'center', false, 214);
      });
      P(cc, 1, L('鐵 Fe', 'Iron Fe'), LP.x, 424, C_CAT, 22, 'center', false, 160);
    }, { from: [MINI_V.x + 20, MINI_V.y], handleAng: 0.9, bg: C_CH });
  }
  /* 卡 A（第 3 步）：小位能圖＋綠色低山路 */
  function lowCard(c, a, u, t, o) {
    if (a <= 0.02) return;
    o = o || {};
    card(c, CA, a);
    PF.mini(c, a, MBOX, LV, { balls: false, col: W5.rgba(PF.COLS.curve, 0.55) });
    const pk = o.full ? 1 : ease(seg(u, 2.0, 3.6));
    PF.drawCurve(c, a, SML, { k: pk, col: C_LOW, lw: 3, halo: false, shade: false });
    if (pk > 0.01 && pk < 0.99) { const x = lerp(SML.x0, SML.x1, pk); C3.withA(c, a, () => W5.glow(c, x, PF.curveY(SML, x), 18, C_LOW, 0.7)); }
    miniEa(c, a, SM.x0 + 4, SM.yP, C_EA, SM.xp);
    const gk = o.full ? 1 : ease(seg(u, 3.4, 4.4));
    miniEa(c, a * (o.full ? 1 : ease(seg(u, 3.2, 3.5))), SM.x0 + 22, lerp(SM.yP, SML.yP, gk), C_LOW, SML.xp);
    T(c, a, L('原本 Ea', 'Old Ea'), 852, 140, C_EA, 22, 'center', false, 156);
    T(c, a * (o.full ? 1 : ease(seg(u, 3.8, 4.3))), L('鐵：新 Ea', 'Iron: new Ea'), 852, 182, C_LOW, 22, 'center', false, 156);
    T(c, a * (o.full ? 1 : ease(seg(u, 5.4, 5.9))), L('翻得過去', 'Gets over'), 852, 224, C_LOW, 22, 'center', false, 156);
    /* 小球改走低山路，一顆顆翻過去 */
    const t0s = [4.6, 6.0, 7.4, 8.8, 10.2];
    let drew = false;
    t0s.forEach((t0, i) => {
      const tt = o.full ? (u % 1.4) + t0 : u, q = seg(tt, t0, t0 + 1.2);
      if (q <= 0 || q >= 1 || (o.full && i)) return;
      const p = ballOver(SML, q), col = q < 0.5 ? C_REACT : C_PROD;
      PF.drawBall(c, p.x, p.y, BRm, col, { a: a * Math.min(1, (1 - q) / 0.15), glow: C_LOW, glowA: 0.6 * bump(q, 0.3, 0.7) });
      drew = true;
    });
    if (!drew) { const p = PF.onCurve(SML, homeL(SML), BRm); PF.drawBall(c, p.x, p.y + 0.6 * Math.sin(t * 5), BRm, C_REACT, { a }); }
  }
  function miniInner(c, u, a) {
    if (a <= 0.02) return;
    C3.withA(c, a, () => {
      for (let i = 0; i < 6; i++) {
        const p = C3.bounce(i + 40, u, VB.x0 + 14, VB.y0 + 14, VB.x1 - 14, VB.y1 - 14, 50);
        if (i % 3 === 0) n2(c, p.x, p.y, u + i, 11, { noTxt: true }); else h2(c, p.x, p.y, u * 1.3 + i, 9.5, { noTxt: true });
      }
    });
  }
  function step3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    const cat = ease(seg(u, 0.2, 1.0)), m = ease(seg(u, 0.8, 1.8));
    withVessel(c, m, () => {
      vessel(c, t, { heat: 1, cat, inner: cc => { simMolecules(cc, 22 + u, 1 - ease(seg(u, 0, 0.6))); miniInner(cc, u, ease(seg(u, 0.6, 1.2))); } });
      inflow(c, t, 0.35);
      instruments(c, t, 1 - ease(seg(u, 0.6, 1.2)), 0.92, 0.88);
      vesselLabels(c, 1 - ease(seg(u, 0.8, 1.2)), cat);
    });
    T(c, ease(seg(u, 1.6, 2.0)), L('鐵 Fe', 'Iron Fe'), MINI_V.x, 306, C_CAT, 22, 'center', false, 120);
    loupe3(c, u, t, ease(seg(u, 1.2, 2.0)));
    lowCard(c, ease(seg(u, 0.6, 1.1)), u, t);
    noteCard(c, ease(seg(u, 0.8, 1.3)), [
      ['鐵 Fe：催化劑', 'Iron Fe: catalyst', C_CAT, 1.2],
      ['活化能降低', 'Lower Ea', C_LOW, 3.8],
      ['反應變快', 'Faster reaction', C_LOW, 8.2],
      ['鐵本身不變', 'Iron is unchanged', COL.white, 10.0]
    ], u);
    C3.stamp(c, L('鐵降低活化能 → 變快', 'Iron lowers Ea → faster'), SX, SY, C_LOW, seg(u, 10.4, 11.0), k, 24, 400);
    C3.title(c, k, L('鐵催化劑降低活化能', 'Iron catalyst lowers Ea'));
    const [f1, f2] = swap(u, 6.2);
    C3.caption(c, k * f1 * ease(seg(u, 0.4, 0.9)), L('反應槽裡放鐵當催化劑：N₂、H₂ 吸附在鐵的表面，鍵被拆開', 'Iron is the catalyst: N₂ and H₂ stick to the iron surface and their bonds break'), COL.yellow);
    C3.caption(c, k * f2, L('N 和 H 在表面重新組合成 NH₃ 再離開；活化能變低，反應變快，鐵本身不變', 'N and H regroup into NH₃ and leave; lower Ea, faster reaction, iron unchanged'), COL.yellow);
  }

  /* ══════════════ 第 4 步：大量製造氨 ══════════════ */
  const OUT = [[V.x1, 410], [500, 410], [500, 280], [578, 280], [578, 300]];
  const OUT_LEN = (() => { let s = 0; for (let i = 1; i < OUT.length; i++) s += Math.hypot(OUT[i][0] - OUT[i - 1][0], OUT[i][1] - OUT[i - 1][1]); return s; })();
  function outPt(q) {
    let d = clamp01(q) * OUT_LEN;
    for (let i = 1; i < OUT.length; i++) {
      const l = Math.hypot(OUT[i][0] - OUT[i - 1][0], OUT[i][1] - OUT[i - 1][1]);
      if (d <= l) return [lerp(OUT[i - 1][0], OUT[i][0], d / l), lerp(OUT[i - 1][1], OUT[i][1], d / l)];
      d -= l;
    }
    return OUT[OUT.length - 1];
  }
  function outPipe(c, a) {
    if (a <= 0.02) return;
    C3.withA(c, a, () => {
      c.save(); c.lineJoin = 'round'; c.lineCap = 'butt';
      const path = () => { c.beginPath(); c.moveTo(OUT[0][0] - 4, OUT[0][1]); for (let i = 1; i < OUT.length; i++) c.lineTo(OUT[i][0], OUT[i][1]); };
      path(); c.strokeStyle = '#4c575c'; c.lineWidth = 22; c.stroke();
      path(); c.strokeStyle = '#b6c0c4'; c.lineWidth = 17; c.stroke();
      path(); c.strokeStyle = C_CH; c.lineWidth = 12; c.stroke();
      c.restore();
      metalBand(c, V.x1 - 4, 394, 8, 32);
    });
  }
  function bag(c, a, t, pulse) {
    if (a <= 0.02) return;
    C3.withA(c, a, () => {
      const x0 = 522, x1 = 634, y0 = 300, y1 = 404, cx = (x0 + x1) / 2, bl = 1 + 0.02 * pulse;
      c.save(); c.translate(cx, y1); c.scale(bl, 1 / bl * 1.0); c.translate(-cx, -y1);
      c.beginPath();
      c.moveTo(cx - 34, y0 + 4);
      c.bezierCurveTo(x0 - 4, y0 + 30, x0 - 6, y1 - 20, x0 + 10, y1);
      c.lineTo(x1 - 10, y1);
      c.bezierCurveTo(x1 + 6, y1 - 20, x1 + 4, y0 + 30, cx + 34, y0 + 4);
      c.closePath();
      const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#b9a679'); g.addColorStop(0.4, '#e2d3ad'); g.addColorStop(1, '#a8956a');
      c.fillStyle = g; c.fill(); c.strokeStyle = '#6e5f3e'; c.lineWidth = 2.2; c.stroke();
      /* 袋口（打開）與葉子圖示 */
      c.fillStyle = '#8c7b52'; c.beginPath(); c.ellipse(cx, y0 + 4, 34, 7, 0, 0, TAU); c.fill();
      c.fillStyle = '#3e3424'; c.beginPath(); c.ellipse(cx, y0 + 4, 28, 4.5, 0, 0, TAU); c.fill();
      c.fillStyle = C_LOW; c.beginPath(); c.ellipse(cx - 30, y1 - 30, 13, 7, -0.6, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(cx + 30, y1 - 30, 13, 7, 0.6, 0, TAU); c.fill();
      c.strokeStyle = '#1f6b50'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - 30, y1 - 14); c.lineTo(cx - 30, y1 - 24); c.stroke();
      c.beginPath(); c.moveTo(cx + 30, y1 - 14); c.lineTo(cx + 30, y1 - 24); c.stroke();
      c.restore();
    });
    T(c, a, L('肥料', 'Fertilizer'), 578, 348, COL.white, 22, 'center', false, 136);
  }
  /* 出料管裡的 NH₃（不寫字） */
  function outflow(c, t, a) {
    if (a <= 0.02) return 0;
    let pulse = 0;
    for (let i = 0; i < 5; i++) {
      const q = fract(t * 0.16 + i / 5), p = outPt(q);
      const fa = a * Math.min(1, q / 0.05, (1 - q) / 0.06);
      nh3(c, p[0], p[1] - 1, Math.PI / 2 + Math.sin(t * 2 + i) * 0.4, 5.2, { a: fa, noTxt: true });
      if (q > 0.94) pulse = Math.max(pulse, (q - 0.94) / 0.06);
    }
    return pulse;
  }
  /* 槽內：N₂、H₂、NH₃ 一起（NH₃ 很快變多） */
  const NH3_T = [1.0, 1.7, 2.4];
  function mixInner(c, u, t) {
    for (let i = 0; i < 7; i++) {
      const p = C3.bounce(i + 70, t, VB.x0 + 18, VB.y0 + 18, VB.x1 - 18, VB.y1 - 18, i < 2 ? 40 : 66), ang = hash(i * 2.9) * TAU + t * (hash(i * 4.1) - 0.5) * 2.4;
      if (i < 2) n2(c, p.x, p.y, ang, 11); else h2(c, p.x, p.y, ang, 9.5);
    }
    NH3_T.forEach((t0, i) => {
      const a = ease(seg(u, t0, t0 + 0.4)); if (a <= 0.02) return;
      const p = C3.bounce(i + 90, t, VB.x0 + 24, VB.y0 + 24, VB.x1 - 24, VB.y1 - 24, 45);
      nh3(c, p.x, p.y, Math.PI / 2 + Math.sin(t * 1.5 + i) * 0.5, 11, { a });
      const fl = bump(u, t0 - 0.1, t0 + 0.5);
      if (fl > 0.02) C3.flash(c, p.x, p.y, fl, C_LOW, 22);
    });
    /* 網板上持續閃現反應（綠） */
    for (let j = 0; j < 3; j++) {
      const ph = fract(t * 0.55 + j / 3), fl = Math.sin(Math.PI * clamp01(ph / 0.35));
      if (ph < 0.35) C3.flash(c, 150 + hash(Math.floor(t * 0.55 + j / 3) * 7 + j) * 120, TRAYS[j] - 10, fl * 0.7, C_LOW, 14);
    }
  }
  function graphCard(c, a, u, t) {
    if (a <= 0.02) return;
    card(c, CA, a);
    const ox = 500, oy = 240, xr = 744, yt = 118, yEq = 150, amp = oy - yEq;
    C3.withA(c, a, () => {
      c.save(); c.strokeStyle = 'rgba(246,243,234,0.8)'; c.fillStyle = 'rgba(246,243,234,0.8)'; c.lineWidth = 2.6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox, yt); c.moveTo(ox, oy); c.lineTo(xr, oy); c.stroke();
      c.beginPath(); c.moveTo(ox, yt - 10); c.lineTo(ox - 6, yt + 3); c.lineTo(ox + 6, yt + 3); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(xr + 10, oy); c.lineTo(xr - 3, oy - 6); c.lineTo(xr - 3, oy + 6); c.closePath(); c.fill();
      c.restore();
    });
    T(c, a, L('NH₃ 的量', 'NH₃ amount'), ox + 12, yt - 6, COL.white, 22, 'left', false, 150);
    T(c, a, L('時間', 'Time'), xr - 4, oy - 20, C_DIM, 22, 'right', false, 80);
    const eqA = a * ease(seg(u, 1.2, 1.7));
    PF.levelLine(c, eqA, ox, xr, yEq, C_EA, { lw: 2, dash: [7, 5] });
    const xe = lerp(ox, xr - 6, ease(seg(u, 1.6, 6.4)));
    const curve = (tau, col, dash, lw) => C3.withA(c, a, () => {
      c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; if (dash) c.setLineDash(dash);
      c.beginPath();
      for (let x = ox; x <= xe; x += 2) { const y = oy - amp * (1 - Math.exp(-(x - ox) / tau)); if (x === ox) c.moveTo(x, y); else c.lineTo(x, y); }
      c.stroke(); c.restore();
      const y = oy - amp * (1 - Math.exp(-(xe - ox) / tau));
      if (xe > ox + 2) W5.glow(c, xe, y, 14, col, 0.6 + 0.3 * Math.sin(t * 6));
    });
    if (xe > ox + 1) { curve(110, COL.white, [8, 6], 2.6); curve(30, C_LOW, null, 3.4); }
    /* 圖例 */
    const lg = (y, col, dash, zh, en, t0) => {
      const la = a * ease(seg(u, t0, t0 + 0.4)); if (la <= 0.02) return;
      C3.withA(c, la, () => { c.save(); c.strokeStyle = col; c.lineWidth = 3; if (dash) c.setLineDash(dash); c.beginPath(); c.moveTo(772, y); c.lineTo(806, y); c.stroke(); c.restore(); });
      T(c, la, L(zh, en), 816, y, col, 22, 'left', false, 112);
    };
    lg(132, C_LOW, null, '有鐵', 'Iron', 1.8);
    lg(176, COL.white, [8, 6], '沒有鐵', 'No iron', 2.4);
    lg(220, C_EA, [7, 5], '平衡', 'Equil.', 1.4);
    const fl = bump(u, 3.0, 4.0);
    if (fl > 0.02) C3.withA(c, a, () => W5.glow(c, 590, yEq, 30, C_LOW, 0.6 * fl));
  }
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    const m = 1 - ease(seg(u, 0.2, 1.4)), out = 1 - ease(seg(u, 0, 0.6));
    loupe3(c, 12, t, out); lowCard(c, out, 12, t, { full: true });
    const pa = ease(seg(u, 1.2, 1.8));
    outPipe(c, pa);
    withVessel(c, m, () => {
      vessel(c, t, { heat: 1, cat: 1, inner: cc => { if (m > 0.5) miniInner(cc, u + 12, 1); else mixInner(cc, u, t); } });
      inflow(c, t, 1);
      instruments(c, t, ease(seg(u, 0.9, 1.4)), 0.92, 0.88);
      vesselLabels(c, ease(seg(u, 0.9, 1.4)), 1);
    });
    const pulse = outflow(c, t, ease(seg(u, 1.6, 2.2)));
    bag(c, ease(seg(u, 1.4, 2.0)), t, pulse);
    graphCard(c, ease(seg(u, 0.8, 1.3)), u, t);
    noteCard(c, ease(seg(u, 1.0, 1.5)), [
      ['N₂、H₂ 一直送入', 'N₂, H₂ fed in', C_REACT, 1.2],
      ['NH₃ 很快生成', 'NH₃ forms fast', C_PROD, 2.4],
      ['氨拿去做肥料', 'NH₃ → fertilizer', C_LOW, 3.6],
      ['平衡位置不變', 'Same equilibrium', C_EA, 6.6]
    ], u);
    C3.stamp(c, L('可逆反應：催化劑只讓它更快到達平衡', 'Catalyst: equilibrium sooner'), SX, SY, C_EA, seg(u, 8.0, 8.6), k, 24, 470);
    C3.title(c, k, L('大量製造氨', 'Ammonia on a large scale'));
    const [f1, f2] = swap(u, 5.4);
    C3.caption(c, k * f1 * ease(seg(u, 0.4, 0.9)), L('有了鐵催化劑，工廠可以連續、大量地製造氨，再把氨做成肥料', 'With iron, factories make ammonia nonstop and in bulk, then make fertilizer'), COL.yellow);
    C3.caption(c, k * f2, L('這是可逆反應：有沒有催化劑，平衡都一樣；催化劑只讓它更快到達平衡', 'Reversible: same equilibrium either way; the catalyst only gets there sooner'), COL.yellow);
  }

  W5.register('haber', {
    canvas: 'cvs-haber',
    steps: STEPS,
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
