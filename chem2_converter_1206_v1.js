/* ==================================================================
   chem2_converter_1206_v1.js ｜ 汽機車觸媒轉化器（tab5 子頁 converter，cvs-converter，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3：backdrop、title、caption、stamp、panel、T、P、bond、loupe、flash）。
         本檔不改共用庫；引擎、排氣管、觸媒轉化器、消音器、蜂巢載體、球棍模型都寫在檔內。
   畫風與同課一致：球棍模型照 chem2_ea（原子 C 深灰 #5b666e、O 紅 #ff5d4d、N 藍 #5b8cff（同 C3.COL.N）、球心高光、深色描邊字母、
         反應物外暈藍、生成物外暈橘）；放大鏡照 chem2_enzyme（C3.loupe：黃框＋木柄＋虛線引線）。不畫手。
   版面（四步固定，不跳位）：標題 y＝58、字幕 y＝504、蓋章固定 (768, 446)。
     大圖（第 1、4 步）＝排氣系統側面剖面，排氣管中心 y＝230（管內半高 22）：
       引擎 x 20～140 → 排氣管 140～320 → 觸媒轉化器（入口錐 320～346、本體 346～506、出口錐 506～532，本體半高 62）
       → 排氣管 532～580 → 消音器 580～720 → 尾管 720～840 → 排出（840 以右）。名稱 y＝330：引擎 80、觸媒轉化器 426、消音器 650；
       「排氣管」「尾管」y＝284。膠囊標籤 y＝176（排氣管上方）、y＝150（尾端）、y＝130（轉化器上方）。
       左下卡 (40～560, 372～476)：第 1 步＝CO、NO 圖例（有毒）；第 4 步＝對照「沒有觸媒：CO、NO 直接排出」。
     小圖（第 2、3 步）＝大圖縮成 0.4 倍放在上方（轉化器中心 → (470, 126)），黃色虛線框住轉化器。
     第 2 步：左＝放大的轉化器剖面（本體 x 110～490、y 216～428；陶瓷蜂巢 12 條平行通道），名稱 y＝456；
       右＝(768, 290) 半徑 96：先畫「正面看」的蜂巢（方格小孔），再換成放大鏡看通道壁（陶瓷＋塗層＋Pt、Pd、Rh 顆粒）；說明 y＝404。
     第 3 步：放大鏡 (310, 326) 半徑 148 看一段通道壁表面；右卡 (600～936, 186～404)＝反應式＋原子數對照表。
   顏色：反應物藍 #4dd2ff（CO、NO）、生成物橘 #ff8040（CO₂、N₂）、觸媒銀灰 #b8c4c0（鉑、鈀、銠顆粒）、重點黃 #ffe066、
         「有毒」紅 #ff6b6b、「無害」綠 #33cc99；陶瓷米白 #e4d8bc；金屬外殼灰。
   四步（steps [11,12,12,11]）：
     1 引擎排出廢氣 — 引擎運轉（皮帶輪轉、機身微震），CO、NO 分子一顆顆從引擎出口沿排氣管往右流進觸媒轉化器（外殼關著）；
       下游排氣管、尾管只有灰色廢氣流動。膠囊「CO、NO：有毒」；左下卡圖例 CO 一氧化碳、NO 一氧化氮（有毒）。蓋章「廢氣有毒：CO、NO」。
     2 蜂巢狀觸媒 — 轉化器外殼掀開（剖面），整個排氣系統縮到上方；放大轉化器剖面：不鏽鋼外殼裡是陶瓷蜂巢載體，
       12 條平行小通道，廢氣（小點）從左邊流進通道、從右邊流出；通道壁上一顆顆銀灰亮點＝貴金屬塗層。右邊先看正面的蜂巢小孔，
       再換放大鏡看通道壁：陶瓷壁＋塗層＋金屬顆粒，標 Pt、Pd、Rh。蓋章「蜂巢通道＋貴金屬塗層」。
     3 CO、NO 在表面反應 — 放大鏡看通道壁表面（銀灰金屬顆粒）：2 個 CO、2 個 NO 飛來附著在金屬顆粒上 → NO 拆成 N 和 O（閃光）→
       兩個 O 各移到一個 CO 旁，CO 躺平變成 O＝C＝O；兩個 N 互相靠近結合成 N≡N → 2CO₂、1N₂ 離開表面、隨氣流往右上飄走；
       金屬顆粒留在原地（亮一下）。右卡：2CO ＋ 2NO → 2CO₂ ＋ N₂，原子數對照 C 2／2、O 4／4、N 2／2。蓋章「原子重新組合，數目不變」。
     4 排出 CO₂、N₂ — 回到大圖（轉化器保持剖開，通道裡小點由藍變橘）：前段 CO、NO（有毒）流進去，後段排氣管與尾管流出
       CO₂、N₂（CO₂：N₂＝2：1），從尾端排出；膠囊「CO₂、N₂：無害」、轉化器上方「觸媒沒有減少」（顆粒持續閃亮）；
       左下對照卡「沒有觸媒：CO、NO 直接排出」（小管子裡 CO、NO 原樣流出，標有毒）。蓋章「有毒 → 無害」。
   【示意／簡化（黃區）】
     ① 排氣系統為側面剖面示意：只畫引擎、排氣管、觸媒轉化器、消音器、尾管；各段長短、管徑、轉化器與消音器大小都不按真實比例。
        引擎畫成簡化的機體＋皮帶輪，不畫汽缸內部；不畫車身。機車的觸媒常裝在排氣管前段或消音器內，動畫以汽車的配置示意。
     ② 轉化器內部只畫「不鏽鋼外殼＋陶瓷蜂巢載體＋通道壁塗層」；真實外殼與陶瓷之間還有一層固定用的隔熱墊、前後可能有含氧感知器，
        都省略。通道數（大圖 7 條、放大圖 12 條、正面方格）只是示意，真實每平方英吋約數百個通道、通道寬約 1 mm。
     ③ 塗層：真實是在陶瓷壁上先塗一層多孔的氧化物塗層（washcoat），再分散極細的鉑、鈀、銠奈米顆粒；動畫把顆粒畫得很大、
        用銀灰亮點表示，Pt、Pd、Rh 三顆只是標示「有這三種金屬」，不代表排列方式或比例。
     ④ 廢氣只畫 CO、NO（第 1 步）與 CO₂、N₂（第 4 步）；真實廢氣大部分是 N₂、CO₂、H₂O，還有未燃燒的碳氫化合物，
        三元觸媒也會把碳氫化合物氧化成 CO₂、H₂O（頁面說明有提到 H₂O），本動畫只演示 2CO ＋ 2NO → 2CO₂ ＋ N₂。
        分子數、流速（約 55～60 px/s）、間距都是示意，第 1 步 CO：NO＝1：1、第 4 步 CO₂：N₂＝2：1 只為對應反應式係數。
     ⑤ 第 3 步的表面反應過程（NO 先在金屬表面拆成 N、O，O 再和 CO 結合成 CO₂，兩個 N 結合成 N₂ 後離開）是簡化的機制示意；
        原子移動路線、分子直立附著的姿勢、鍵長與原子大小都只為看清楚。NO 的鍵畫成雙鍵、CO 畫成三鍵、CO₂ 兩個雙鍵、N₂ 三鍵。
     ⑥ 時間壓縮：真實反應極快、每秒在表面發生非常多次；動畫把一次反應放慢成約 8 秒。轉化器要加熱到數百 °C 才有效，動畫不畫溫度。
     ⑦ 「無害」依課本說法：CO₂、N₂ 不會像 CO、NO 那樣毒害人體；CO₂ 仍是溫室氣體（動畫不展開）。
     ⑧ 「觸媒沒有減少」指觸媒不參與成為產物、反應前後不變；真實使用多年後會因高溫、雜質而慢慢失效，需要更換。
     ⑨ 第 4 步對照卡的「沒有觸媒」小管子只是示意：沒有觸媒時反應太慢，CO、NO 幾乎原樣排出。
     ⑩ draw 為時間純函式（只看 s.n／s.u／s.t／s.k）；分子位置用 (時間×速度) 取餘數＋W5.hash、sin，無 Math.random。
   字級：畫布文字 22px 以上（字幕 22、標題 24、卡片 22、反應式 24、原子數 24、Pt／Pd／Rh 膠囊 22、蓋章 24）；
         例外：球棍模型上的原子字母 C／N／O 為 18px（深色描邊，不經 W5.label，所以 qa_text 不會列出）；縮小的上方小圖不畫字母。
         第 3 步 O 原子移向 CO、兩個 N 結合時，原子球會短暫靠在一起（不重疊字母）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const STEPS = [11, 12, 12, 11];
  const INK = '#0b1a15';
  const C_REACT = '#4dd2ff', C_PROD = '#ff8040', C_CAT = '#b8c4c0', C_EA = '#ffe066', C_DIM = '#a3b8b0';
  const C_TOX = '#ff6b6b', C_OK = '#33cc99', C_CER = '#e4d8bc', C_CH = '#13241f';

  /* ══════════════ 版面 ══════════════ */
  const PY = 230, PO = 27, PI = 22;                                  /* 排氣管中心、外半高、內半高 */
  const ENG = { x0: 20, x1: 140, y0: 150, y1: 310 };
  const P1 = [140, 320], P2 = [532, 580], P3 = [720, 840];
  const CV = { c0: 320, b0: 346, b1: 506, c1: 532, h: 62, cx: 426 };
  const MUF = { x0: 580, x1: 720, h: 46 };
  const MINI = { s: 0.4, x: 470, y: 126 };
  const EC = { p0: 30, c0: 60, b0: 110, b1: 490, c1: 540, p1: 570, cy: 322, h: 106, ph: 30 };
  const RT = { x: 768, y: 290, r: 96 };
  const LP = { x: 310, y: 326, r: 148 };
  const CARD = { x: 600, y: 186, w: 336, h: 218 };
  const LEG = { x: 40, y: 372, w: 520, h: 104 };
  const SX = 768, SY = 446;
  const swap = (u, a) => [1 - ease(seg(u, a - 0.3, a)), ease(seg(u, a, a + 0.3))];
  const bump = (u, a, b) => { const q = seg(u, a, b); return q <= 0 || q >= 1 ? 0 : Math.sin(Math.PI * q); };
  const fract = x => x - Math.floor(x);

  /* ══════════════ 原子與球棍模型（照 chem2_ea） ══════════════ */
  const EL = {
    C: { col: '#5b666e', rim: '#c3cdd2', txt: '#f6f3ea' },
    O: { col: '#ff5d4d', rim: '#5a1612', txt: '#ffffff' },
    N: { col: '#5b8cff', rim: '#14224f', txt: '#ffffff' }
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
      c.lineJoin = 'round'; c.lineWidth = 3.5; c.strokeStyle = 'rgba(11,26,21,0.85)'; c.strokeText(el, x, y + 1);
      c.fillStyle = E.txt; c.fillText(el, x, y + 1);
    }
    c.restore();
  }
  const bond = (c, x0, y0, x1, y1, o) => C3.bond(c, x0, y0, x1, y1, o);
  const PRODS = { CO2: 1, N2: 1 };
  /* 分子：kind＝CO／NO／CO2／N2；(x,y) 中心、ang 方向、R 原子半徑 */
  function mol(c, kind, x, y, ang, R, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    const d = R * 1.35, ux = Math.cos(ang), uy = Math.sin(ang), lw = R * 0.3, gap = R * 0.4;
    const hc = PRODS[kind] ? C_PROD : C_REACT;
    W5.glow(c, x, y, R * (kind === 'CO2' ? 4.4 : 3.4), hc, 0.2);
    if (kind === 'CO2') {
      const A = [x - ux * 2 * d, y - uy * 2 * d], B = [x + ux * 2 * d, y + uy * 2 * d];
      bond(c, A[0], A[1], x, y, { order: 2, lw, gap }); bond(c, x, y, B[0], B[1], { order: 2, lw, gap });
      atom(c, A[0], A[1], 'O', R, o); atom(c, B[0], B[1], 'O', R, o); atom(c, x, y, 'C', R, o);
    } else {
      const els = kind === 'CO' ? ['C', 'O'] : kind === 'NO' ? ['N', 'O'] : ['N', 'N'];
      const ord = kind === 'NO' ? 2 : 3;
      const A = [x - ux * d, y - uy * d], B = [x + ux * d, y + uy * d];
      bond(c, A[0], A[1], B[0], B[1], { order: ord, lw: lw * 0.85, gap: gap * 0.9 });
      atom(c, A[0], A[1], els[0], R, o); atom(c, B[0], B[1], els[1], R, o);
    }
    c.restore();
  }

  /* ══════════════ 器材：排氣管、引擎、轉化器、消音器 ══════════════ */
  function metalBand(c, x, y, w, h) {
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#7f8b8f'); g.addColorStop(0.5, '#c9d1d4'); g.addColorStop(1, '#58646a');
    c.fillStyle = g; c.fillRect(x, y, w, h);
  }
  function pipeIn(c, x0, x1) {
    const g = c.createLinearGradient(0, PY - PI, 0, PY + PI); g.addColorStop(0, '#0e211b'); g.addColorStop(0.5, '#183530'); g.addColorStop(1, '#0e211b');
    c.fillStyle = g; c.fillRect(x0, PY - PI, x1 - x0, PI * 2);
  }
  function pipeWall(c, x0, x1) { metalBand(c, x0, PY - PO, x1 - x0, PO - PI); metalBand(c, x0, PY + PI, x1 - x0, PO - PI); }

  function engine(c, t) {
    const vib = Math.sin(t * 40) * 0.9;
    c.save(); c.translate(0, vib);
    /* 機體 */
    let g = c.createLinearGradient(ENG.x0, 0, ENG.x1, 0); g.addColorStop(0, '#36434a'); g.addColorStop(0.5, '#5d6b72'); g.addColorStop(1, '#3a464c');
    c.fillStyle = g; W5.rr(c, 26, 182, 108, ENG.y1 - 182, 8); c.fill();
    c.strokeStyle = 'rgba(11,26,21,0.7)'; c.lineWidth = 2; c.stroke();
    /* 散熱鰭片 */
    c.strokeStyle = 'rgba(246,243,234,0.16)'; c.lineWidth = 2;
    for (let y = 196; y < 300; y += 12) { c.beginPath(); c.moveTo(34, y); c.lineTo(110, y); c.stroke(); }
    /* 汽缸頭與頂蓋 */
    g = c.createLinearGradient(0, ENG.y0, 0, 184); g.addColorStop(0, '#8a969b'); g.addColorStop(1, '#4e5a60');
    c.fillStyle = g; W5.rr(c, 32, ENG.y0, 96, 34, 7); c.fill();
    c.fillStyle = '#2f3a3f'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(46 + i * 22, ENG.y0 + 17, 4, 0, TAU); c.fill(); }
    /* 排氣歧管法蘭（接排氣管） */
    metalBand(c, 130, PY - 36, 12, 72);
    /* 皮帶輪（轉動） */
    const px = 54, py = 278, ang = t * 7;
    c.fillStyle = '#2a3236'; c.beginPath(); c.arc(px, py, 19, 0, TAU); c.fill();
    c.strokeStyle = '#a9b4b8'; c.lineWidth = 3; c.beginPath(); c.arc(px, py, 16, 0, TAU); c.stroke();
    c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const a2 = ang + i * TAU / 3; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a2) * 14, py + Math.sin(a2) * 14); c.stroke(); }
    c.fillStyle = '#d9e2dd'; c.beginPath(); c.arc(px, py, 4, 0, TAU); c.fill();
    c.restore();
  }

  /* 陶瓷蜂巢載體（側面剖開）：n 條平行通道；o.flow 小點氣流（0..1）、o.convert 小點由藍變橘、o.dot 小點半徑 */
  function monolith(c, x0, y0, x1, y1, n, t, o) {
    o = o || {};
    const wall = o.wall || 3, pitch = (y1 - y0 - wall) / n, W = x1 - x0;
    c.fillStyle = C_CER; c.fillRect(x0, y0, W, y1 - y0);
    for (let i = 0; i < n; i++) {
      const cy0 = y0 + wall + i * pitch, ch = pitch - wall;
      c.fillStyle = C_CH; c.fillRect(x0, cy0, W, ch);
      /* 氣流小點 */
      if (o.flow > 0.02) {
        const k = 3, sp = W / k, v = o.speed || 60;
        for (let j = 0; j < k; j++) {
          const x = x0 + fract((t * v + j * sp + hash(i * 3.7 + 1) * sp) / W) * W, q = (x - x0) / W;
          const col = o.convert ? (q < 0.45 ? C_REACT : q > 0.62 ? C_PROD : W5.mix(C_REACT, C_PROD, (q - 0.45) / 0.17)) : C_REACT;
          const ea = Math.min(1, q / 0.06, (1 - q) / 0.06) * o.flow;
          c.save(); c.globalAlpha *= ea; c.fillStyle = col;
          c.beginPath(); c.arc(x, cy0 + ch / 2 + Math.sin(t * 3 + i + j) * ch * 0.12, o.dot || 2.6, 0, TAU); c.fill(); c.restore();
        }
      }
      /* 通道壁塗層（銀灰細線＋亮點） */
      c.fillStyle = 'rgba(184,196,192,0.85)';
      c.fillRect(x0, cy0, W, o.coatW || 1.2); c.fillRect(x0, cy0 + ch - (o.coatW || 1.2), W, o.coatW || 1.2);
      const nd = Math.round(W / (o.dotGap || 14));
      for (let j = 0; j < nd; j++) {
        const xx = x0 + (j + hash(i * 17 + j * 1.3)) * W / nd, top = hash(i * 7 + j * 2.9) < 0.5;
        const gl = 0.45 + 0.55 * Math.max(0, Math.sin(t * 2.6 + hash(i * 5 + j) * TAU));
        c.fillStyle = W5.rgba('#e8eef0', gl);
        c.beginPath(); c.arc(xx, top ? cy0 + 1 : cy0 + ch - 1, o.gr || 1.6, 0, TAU); c.fill();
      }
    }
  }
  /* 轉化器（大圖）：open 0 關著（外殼）→ 1 剖開（看到蜂巢） */
  function cvPath(c, sx0, sx1, bx0, bx1, cy, ph, h) {
    c.beginPath(); c.moveTo(sx0, cy - ph); c.lineTo(bx0, cy - h); c.lineTo(bx1, cy - h); c.lineTo(sx1, cy - ph);
    c.lineTo(sx1, cy + ph); c.lineTo(bx1, cy + h); c.lineTo(bx0, cy + h); c.lineTo(sx0, cy + ph); c.closePath();
  }
  function converterSection(c, t, G, n, o) {
    /* G＝{c0,b0,b1,c1,cy,ph,h} */
    o = o || {};
    cvPath(c, G.c0, G.c1, G.b0, G.b1, G.cy, G.ph - 5, G.h - 5);
    c.fillStyle = '#0e211b'; c.fill();
    monolith(c, G.b0 + 4, G.cy - G.h + G.wall, G.b1 - 4, G.cy + G.h - G.wall, n, t, o);
    /* 外殼壁（剖面：上下兩道金屬） */
    c.save(); c.lineJoin = 'round';
    [-1, 1].forEach(sg => {
      c.beginPath(); c.moveTo(G.c0, G.cy + sg * (G.ph - G.wall / 2)); c.lineTo(G.b0, G.cy + sg * (G.h - G.wall / 2));
      c.lineTo(G.b1, G.cy + sg * (G.h - G.wall / 2)); c.lineTo(G.c1, G.cy + sg * (G.ph - G.wall / 2));
      c.strokeStyle = '#4c575c'; c.lineWidth = G.wall + 2; c.stroke();
      c.strokeStyle = '#b6c0c4'; c.lineWidth = G.wall - 1.5; c.stroke();
    });
    c.restore();
  }
  const BIG_G = { c0: CV.c0, b0: CV.b0, b1: CV.b1, c1: CV.c1, cy: PY, ph: PO, h: CV.h, wall: 6 };
  function converterBig(c, t, open, o) {
    converterSection(c, t, BIG_G, 7, Object.assign({ dot: 2.4, dotGap: 12 }, o));
    const cl = 1 - open; if (cl <= 0.02) return;
    C3.withA(c, cl, () => {
      c.save(); c.translate(0, -open * 46);
      cvPath(c, CV.c0, CV.c1, CV.b0, CV.b1, PY, PO, CV.h);
      const g = c.createLinearGradient(0, PY - CV.h, 0, PY + CV.h);
      g.addColorStop(0, '#5d696e'); g.addColorStop(0.3, '#d3dade'); g.addColorStop(0.55, '#9aa5aa'); g.addColorStop(1, '#4d585d');
      c.fillStyle = g; c.fill(); c.strokeStyle = '#3a4448'; c.lineWidth = 2.5; c.stroke();
      c.strokeStyle = 'rgba(11,26,21,0.35)'; c.lineWidth = 2;
      [CV.b0 + 40, CV.b0 + 80, CV.b0 + 120].forEach(x => { c.beginPath(); c.moveTo(x, PY - CV.h + 4); c.lineTo(x, PY + CV.h - 4); c.stroke(); });
      c.restore();
    });
  }
  function muffler(c) {
    const g = c.createLinearGradient(0, PY - MUF.h, 0, PY + MUF.h);
    g.addColorStop(0, '#56626a'); g.addColorStop(0.3, '#c3cbcf'); g.addColorStop(0.6, '#8f9a9f'); g.addColorStop(1, '#46525a');
    c.fillStyle = g; W5.rr(c, MUF.x0, PY - MUF.h, MUF.x1 - MUF.x0, MUF.h * 2, 30); c.fill();
    c.strokeStyle = '#3a4448'; c.lineWidth = 2.5; c.stroke();
    c.strokeStyle = 'rgba(11,26,21,0.4)'; c.lineWidth = 2;
    [MUF.x0 + 18, MUF.x1 - 18].forEach(x => { c.beginPath(); c.moveTo(x, PY - MUF.h + 6); c.lineTo(x, PY + MUF.h - 6); c.stroke(); });
  }
  function tailTip(c) { metalBand(c, P3[1] - 10, PY - PO - 3, 14, 6); metalBand(c, P3[1] - 10, PY + PO - 3, 14, 6); }

  /* 氣流：反應物（CO、NO）在前段；生成物（CO₂、N₂）在後段＋排出；灰色廢氣（第 1 步下游） */
  function reactStream(c, t, a, R, noTxt) {
    if (a <= 0.02) return;
    const x0 = 112, len = 248, sp = 62, v = 58;
    for (let i = 0; i < 4; i++) {
      const x = x0 + fract((t * v + i * sp) / len) * len;
      const y = PY + 4 * Math.sin(t * 2 + i * 1.7), ang = 0.28 * Math.sin(t * 1.3 + i * 2.1) + (hash(i + 3) < 0.5 ? 0 : Math.PI);
      mol(c, i % 2 ? 'NO' : 'CO', x, y, ang, R, { a, noTxt });
    }
  }
  function prodStream(c, t, a, R, noTxt) {
    if (a <= 0.02) return;
    const x0 = 500, len = 552, sp = 92, v = 55, kinds = ['CO2', 'N2', 'CO2'];
    for (let i = 0; i < 6; i++) {
      const x = x0 + fract((t * v + i * sp) / len) * len, out = Math.max(0, x - P3[1]);
      const y = PY + 3 * Math.sin(t * 2 + i * 1.3) - out * 0.42;
      const ang = 0.12 * Math.sin(t * 1.1 + i) - out * 0.006, fa = a * clamp01((975 - x) / 60);
      mol(c, kinds[i % 3], x, y, ang, R, { a: fa, noTxt });
    }
  }
  function greyGas(c, t, a) {
    if (a <= 0.02) return;
    c.save(); c.fillStyle = C_DIM;
    for (let i = 0; i < 16; i++) {
      const x = 500 + fract((t * 60 + i * 30) / 480) * 480, out = Math.max(0, x - P3[1]);
      const y = PY + (hash(i * 2.3) - 0.5) * 26 - out * 0.45 + Math.sin(t * 2 + i) * 3, r = 3 + out * 0.1;
      c.globalAlpha = a * 0.45 * clamp01((960 - x) / 80); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    }
    c.restore();
  }

  /* 整套排氣系統（大圖座標）；o.open 轉化器剖開、o.react／o.prod／o.grey 氣流透明度、o.convert 通道小點變色、o.mini 不畫字母 */
  function system(c, t, o) {
    o = o || {};
    pipeIn(c, P1[0], P1[1] + 8); pipeIn(c, P2[0] - 8, P2[1] + 8); pipeIn(c, P3[0] - 8, P3[1]);
    reactStream(c, t, o.react || 0, 11, o.mini);
    prodStream(c, t, o.prod || 0, 11, o.mini);
    greyGas(c, t, o.grey || 0);
    pipeWall(c, P1[0], P1[1] + 2); pipeWall(c, P2[0] - 2, P2[1] + 2); pipeWall(c, P3[0] - 2, P3[1]);
    engine(c, t);
    converterBig(c, t, o.open || 0, { flow: o.flow || 0, convert: o.convert });
    muffler(c);
    tailTip(c);
  }
  function sysLabels(c, a, hl) {
    if (a <= 0.02) return;
    hl = hl || {};
    T(c, a, L('引擎', 'Engine'), 80, 330, COL.white, 22, 'center', false, 130);
    T(c, a, L('觸媒轉化器', 'Catalytic converter'), CV.cx, 330, hl.cv ? C_EA : COL.white, 22, 'center', false, 220);
    T(c, a, L('消音器', 'Muffler'), 650, 330, COL.white, 22, 'center', false, 130);
    T(c, a, L('排氣管', 'Exhaust pipe'), 230, 284, C_DIM, 22, 'center', false, 170);
    T(c, a, L('尾管', 'Tailpipe'), 780, 284, C_DIM, 22, 'center', false, 110);
  }
  /* 大圖 ↔ 小圖：m 0 大圖、1 小圖 */
  function withSys(c, m, fn) {
    const sc = lerp(1, MINI.s, m), ax = lerp(CV.cx, MINI.x, m), ay = lerp(PY, MINI.y, m);
    c.save(); c.translate(ax, ay); c.scale(sc, sc); c.translate(-CV.cx, -PY); fn(); c.restore();
  }
  /* 小圖上的轉化器框 */
  const MBOX = { x0: MINI.x - (CV.cx - CV.c0) * MINI.s - 4, x1: MINI.x + (CV.c1 - CV.cx) * MINI.s + 4, y0: MINI.y - CV.h * MINI.s - 5, y1: MINI.y + CV.h * MINI.s + 5 };
  function miniBox(c, a, t) {
    if (a <= 0.02) return;
    C3.withA(c, a, () => {
      c.save(); c.setLineDash([6, 5]); c.lineDashOffset = -t * 12; c.strokeStyle = C_EA; c.lineWidth = 2.4;
      W5.rr(c, MBOX.x0, MBOX.y0, MBOX.x1 - MBOX.x0, MBOX.y1 - MBOX.y0, 6); c.stroke(); c.restore();
    });
  }

  /* ══════════════ 第 2 步：放大剖面、正面蜂巢、塗層放大鏡 ══════════════ */
  const EC_G = { c0: EC.c0, b0: EC.b0, b1: EC.b1, c1: EC.c1, cy: EC.cy, ph: EC.ph, h: EC.h, wall: 9 };
  function bigSection(c, t, a, sc) {
    if (a <= 0.02) return;
    C3.withA(c, a, () => {
      c.save(); c.translate(300, EC.cy); c.scale(sc, sc); c.translate(-300, -EC.cy);
      /* 前後接管 */
      const g = c.createLinearGradient(0, EC.cy - EC.ph, 0, EC.cy + EC.ph); g.addColorStop(0, '#0e211b'); g.addColorStop(0.5, '#183530'); g.addColorStop(1, '#0e211b');
      c.fillStyle = g; c.fillRect(EC.p0, EC.cy - EC.ph + 6, EC.c0 - EC.p0 + 4, (EC.ph - 6) * 2); c.fillRect(EC.c1 - 4, EC.cy - EC.ph + 6, EC.p1 - EC.c1 + 4, (EC.ph - 6) * 2);
      metalBand(c, EC.p0, EC.cy - EC.ph, EC.c0 - EC.p0 + 2, 6); metalBand(c, EC.p0, EC.cy + EC.ph - 6, EC.c0 - EC.p0 + 2, 6);
      metalBand(c, EC.c1 - 2, EC.cy - EC.ph, EC.p1 - EC.c1 + 2, 6); metalBand(c, EC.c1 - 2, EC.cy + EC.ph - 6, EC.p1 - EC.c1 + 2, 6);
      /* 錐段裡的氣流 */
      c.save();
      for (let i = 0; i < 10; i++) {
        const q = fract(t * 0.55 + i / 10), x = lerp(EC.p0, EC.b0, q), y = EC.cy + (hash(i * 3.3) - 0.5) * lerp(EC.ph, EC.h, q) * 1.4;
        c.globalAlpha = 0.85 * Math.min(1, q / 0.1, (1 - q) / 0.1); c.fillStyle = C_REACT; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill();
        const x2 = lerp(EC.b1, EC.p1, q), y2 = EC.cy + (hash(i * 5.1) - 0.5) * lerp(EC.h, EC.ph, q) * 1.4;
        c.fillStyle = C_PROD; c.beginPath(); c.arc(x2, y2, 3, 0, TAU); c.fill();
      }
      c.restore();
      converterSection(c, t, EC_G, 12, { flow: 1, convert: true, dot: 3, wall: 3, coatW: 1.6, gr: 2, dotGap: 18, speed: 70 });
      c.restore();
    });
  }
  function sectionLabels(c, a) {
    if (a <= 0.02) return;
    C3.withA(c, a, () => {
      c.save(); c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(220, 416); c.lineTo(220, 440); c.stroke();
      c.beginPath(); c.moveTo(430, 432); c.lineTo(430, 440); c.stroke();
      c.restore();
    });
    T(c, a, L('陶瓷蜂巢載體', 'Ceramic honeycomb'), 220, 456, C_CER, 22, 'center', false, 240);
    T(c, a, L('不鏽鋼外殼', 'Steel shell'), 430, 456, COL.white, 22, 'center', false, 150);
  }
  function endFace(c, a, t) {
    if (a <= 0.02) return;
    C3.withA(c, a, () => {
      c.save();
      c.fillStyle = '#4c575c'; c.beginPath(); c.arc(RT.x, RT.y, RT.r, 0, TAU); c.fill();
      c.fillStyle = '#b6c0c4'; c.beginPath(); c.arc(RT.x, RT.y, RT.r - 3, 0, TAU); c.fill();
      c.fillStyle = C_CER; c.beginPath(); c.arc(RT.x, RT.y, RT.r - 9, 0, TAU); c.fill();
      c.beginPath(); c.arc(RT.x, RT.y, RT.r - 11, 0, TAU); c.clip();
      const p = 12, hs = 8.6;
      for (let gx = -8; gx <= 8; gx++) for (let gy = -8; gy <= 8; gy++) {
        const x = RT.x + gx * p, y = RT.y + gy * p;
        const gl = Math.max(0, Math.sin(t * 2.2 - (gx * 0.5 + gy * 0.3) + hash(gx * 13 + gy) * 2));
        c.fillStyle = C_CH; c.fillRect(x - hs / 2, y - hs / 2, hs, hs);
        if (gl > 0.6) { c.fillStyle = W5.rgba(C_REACT, (gl - 0.6) * 1.2); c.fillRect(x - hs / 2 + 1.5, y - hs / 2 + 1.5, hs - 3, hs - 3); }
      }
      c.restore();
    });
  }
  const GRAIN = { Pt: '#e4e9eb', Pd: '#b8c4c0', Rh: '#cdd6da' };
  function grain(c, x, y, r, col, up, t, ph) {
    const g = c.createRadialGradient(x - r * 0.3, y + (up ? -r * 0.4 : r * 0.1), r * 0.1, x, y, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, col); g.addColorStop(1, '#5f6d68');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, up ? Math.PI : 0, up ? TAU : Math.PI); c.closePath(); c.fill();
    const gl = Math.max(0, Math.sin(t * 2.4 + ph));
    if (gl > 0.05) W5.glow(c, x - r * 0.25, y + (up ? -r * 0.45 : r * 0.45), r * 1.1, '#ffffff', 0.5 * gl);
  }
  function coatLoupe(c, a, t, u) {
    if (a <= 0.02) return;
    C3.loupe(c, RT.x, RT.y, RT.r, a, cc => {
      /* 上下是通道（氣流），中間一道陶瓷壁，兩面塗層＋金屬顆粒 */
      cc.fillStyle = C_CH; cc.fillRect(RT.x - RT.r, RT.y - RT.r, RT.r * 2, RT.r * 2);
      cc.save(); cc.strokeStyle = 'rgba(77,210,255,0.35)'; cc.lineWidth = 2; cc.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const y = i < 4 ? RT.y - 80 + i * 10 : RT.y + 58 + (i - 4) * 9, x = RT.x - RT.r + fract(t * 0.5 + hash(i * 4.1)) * (RT.r * 2 + 40) - 20;
        cc.beginPath(); cc.moveTo(x, y); cc.lineTo(x + 22, y); cc.stroke();
      }
      cc.restore();
      const WY = RT.y + 22;
      cc.fillStyle = C_CER; cc.fillRect(RT.x - RT.r, WY - 14, RT.r * 2, 28);
      cc.fillStyle = 'rgba(120,110,90,0.35)';
      for (let i = 0; i < 26; i++) { cc.beginPath(); cc.arc(RT.x - RT.r + hash(i * 2.7) * RT.r * 2, WY - 10 + hash(i * 5.9) * 20, 1.6, 0, TAU); cc.fill(); }
      cc.fillStyle = '#8e9a96'; cc.fillRect(RT.x - RT.r, WY - 21, RT.r * 2, 7); cc.fillRect(RT.x - RT.r, WY + 14, RT.r * 2, 7);
      const KEY = [['Pt', -58], ['Pd', 0], ['Rh', 58]];
      KEY.forEach(([k, dx], i) => grain(cc, RT.x + dx, WY - 21, 10, GRAIN[k], true, t, i * 2.1));
      [-84, -29, 29, 84].forEach((dx, i) => grain(cc, RT.x + dx, WY - 21, 7, GRAIN[['Pd', 'Rh', 'Pt', 'Pd'][i]], true, t, i * 1.3 + 0.7));
      [-70, -14, 42, 90].forEach((dx, i) => grain(cc, RT.x + dx, WY + 21, 8, GRAIN[['Rh', 'Pt', 'Pd', 'Rh'][i]], false, t, i * 1.7 + 0.3));
      KEY.forEach(([k, dx], i) => {
        const la = ease(seg(u, 6.6 + i * 0.4, 7.0 + i * 0.4));
        if (la <= 0.02) return;
        C3.withA(cc, la, () => { cc.save(); cc.strokeStyle = GRAIN[k]; cc.lineWidth = 2; cc.beginPath(); cc.moveTo(RT.x + dx, WY - 33); cc.lineTo(RT.x + dx, WY - 42); cc.stroke(); cc.restore(); });
        P(cc, la, k, RT.x + dx, WY - 60, GRAIN[k], 22, 'center', true);
      });
    }, { from: [452, 300], handleAng: -0.75 });
  }

  /* ══════════════ 第 3 步：表面反應（放大鏡內） ══════════════ */
  const SITE = [220, 280, 340, 400], YB = 359, YT = 325, R3 = 13, SURF = 372;
  /* 原子：0 C1、1 Oa（CO 的 O）、2 N1、3 Ob（NO 的 O）、4 N2、5 Oc、6 C2、7 Od */
  const ATOMS = ['C', 'O', 'N', 'O', 'N', 'O', 'C', 'O'];
  const ARR = [1.0, 1.3, 1.6, 1.9], ARR_D = 1.2;
  const B3 = { brk0: 3.6, brk1: 4.4, mv0: 4.8, mv1: 6.2, off0: 7.0, off1: 9.0 };
  const START = [[-170, -150, 2.4], [-150, -170, -1.9], [-150, -150, 2.9], [-140, -125, -2.6]];
  function surfAtoms(u) {
    const pos = [];
    for (let m = 0; m < 4; m++) {
      const q = ease(seg(u, ARR[m], ARR[m] + ARR_D)), S = START[m];
      const cx = SITE[m] + S[0] * (1 - q), cy = (YB + YT) / 2 + S[1] * (1 - q) + 6 * Math.sin(u * 3 + m) * (1 - q);
      const ang = Math.PI / 2 + S[2] * (1 - q);                    /* π/2：下面的原子貼表面 */
      const ux = Math.cos(ang) * 17, uy = Math.sin(ang) * 17;
      pos.push([cx + ux, cy + uy], [cx - ux, cy - uy]);            /* [下（C 或 N）, 上（O）] */
    }
    /* 依原子順序：0 C1、1 Oa、2 N1、3 Ob、4 N2、5 Oc、6 C2、7 Od */
    const P0 = pos;
    const b = ease(seg(u, B3.brk0 + 0.2, B3.brk1)), m = ease(seg(u, B3.mv0, B3.mv1));
    /* NO 的 O 掉到旁邊表面 */
    P0[3] = [lerp(P0[3][0], 250, b), lerp(P0[3][1], 362, b)];
    P0[5] = [lerp(P0[5][0], 370, b), lerp(P0[5][1], 362, b)];
    /* 重新組合 */
    const phA = lerp(-Math.PI / 2, -Math.PI, m), phD = lerp(-Math.PI / 2, 0, m);
    if (m > 0) {
      P0[1] = [SITE[0] + Math.cos(phA) * 34, YB + Math.sin(phA) * 34];
      P0[7] = [SITE[3] + Math.cos(phD) * 34, YB + Math.sin(phD) * 34];
      P0[3] = [lerp(250, 254, m), lerp(362, YB, m)];
      P0[5] = [lerp(370, 366, m), lerp(362, YB, m)];
      P0[2] = [lerp(280, 293, m), YB]; P0[4] = [lerp(340, 327, m), YB];
    }
    /* 離開表面：往右上飄走 */
    const off = ease(seg(u, B3.off0, B3.off1));
    if (off > 0) {
      const add = (i, dx, dy) => { P0[i] = [P0[i][0] + dx, P0[i][1] + dy]; };
      const wob = Math.sin(u * 2.2) * 4 * off;
      [[0, 1, 3], [2, 4], [5, 6, 7]].forEach((grp, gi) => {
        const D = [[150, -125], [105, -150], [70, -112]][gi];
        grp.forEach(i => add(i, D[0] * off, D[1] * off + wob));
      });
    }
    return { P: P0, b, m, off };
  }
  function surface(c, t, u) {
    /* 陶瓷壁＋塗層＋金屬顆粒 */
    c.fillStyle = C_CER; c.fillRect(LP.x - LP.r, SURF + 18, LP.r * 2, LP.r);
    c.fillStyle = 'rgba(120,110,90,0.3)';
    for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(LP.x - LP.r + hash(i * 2.9) * LP.r * 2, SURF + 24 + hash(i * 6.1) * 70, 2, 0, TAU); c.fill(); }
    c.fillStyle = '#8e9a96'; c.fillRect(LP.x - LP.r, SURF, LP.r * 2, 18);
    c.fillStyle = 'rgba(11,26,21,0.25)';
    for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(LP.x - LP.r + hash(i * 3.3 + 1) * LP.r * 2, SURF + 4 + hash(i * 4.7) * 11, 1.8, 0, TAU); c.fill(); }
    const keys = ['Pt', 'Pd', 'Rh', 'Pt'];
    SITE.forEach((x, i) => grain(c, x, SURF, 11, GRAIN[keys[i]], true, t, i * 1.6));
    [178, 250, 310, 370, 440].forEach((x, i) => grain(c, x, SURF, 7, GRAIN[['Rh', 'Pd', 'Pt', 'Rh', 'Pd'][i]], true, t, i * 2.3 + 1));
    /* 反應後顆粒亮一下（觸媒還在） */
    const fl = bump(u, 9.0, 10.4);
    if (fl > 0.02) SITE.forEach(x => W5.glow(c, x, SURF - 2, 30, C_CAT, 0.6 * fl));
  }
  function loupe3(c, u, t, k) {
    C3.loupe(c, LP.x, LP.y, LP.r, k, cc => {
      cc.fillStyle = C_CH; cc.fillRect(LP.x - LP.r, LP.y - LP.r, LP.r * 2, LP.r * 2);
      /* 通道裡的氣流線 */
      cc.save(); cc.strokeStyle = 'rgba(77,210,255,0.22)'; cc.lineWidth = 2; cc.lineCap = 'round';
      for (let i = 0; i < 9; i++) {
        const y = LP.y - 130 + i * 18, x = LP.x - LP.r - 30 + fract(t * 0.35 + hash(i * 4.3)) * (LP.r * 2 + 60);
        cc.beginPath(); cc.moveTo(x, y); cc.lineTo(x + 34, y); cc.stroke();
      }
      cc.restore();
      surface(cc, t, u);
      const S = surfAtoms(u), Pp = S.P;
      const fo = 1 - ease(seg(u, 8.1, 8.9));
      cc.save(); cc.globalAlpha *= Math.max(0.001, fo);
      /* 外暈：反應物藍 → 生成物橘 */
      const hz = clamp01(S.m);
      [[0, 1], [2, 3], [4, 5], [6, 7]].forEach(([i, j]) => {
        const x = (Pp[i][0] + Pp[j][0]) / 2, y = (Pp[i][1] + Pp[j][1]) / 2;
        if (hz < 1) W5.glow(cc, x, y, 44, C_REACT, 0.2 * (1 - hz));
      });
      if (hz > 0) { W5.glow(cc, Pp[0][0], Pp[0][1], 62, C_PROD, 0.2 * hz); W5.glow(cc, (Pp[2][0] + Pp[4][0]) / 2, Pp[2][1], 46, C_PROD, 0.2 * hz); W5.glow(cc, Pp[6][0], Pp[6][1], 62, C_PROD, 0.2 * hz); }
      /* 鍵 */
      const bo = { lw: 4, gap: 5.6 };
      const nob = 1 - ease(seg(u, B3.brk0, B3.brk0 + 0.35));
      bond(cc, Pp[0][0], Pp[0][1], Pp[1][0], Pp[1][1], Object.assign({}, bo, { order: S.m > 0.5 ? 2 : 3 }));
      bond(cc, Pp[6][0], Pp[6][1], Pp[7][0], Pp[7][1], Object.assign({}, bo, { order: S.m > 0.5 ? 2 : 3 }));
      bond(cc, Pp[2][0], Pp[2][1], Pp[3][0], Pp[3][1], Object.assign({}, bo, { order: 2, a: nob }));
      bond(cc, Pp[4][0], Pp[4][1], Pp[5][0], Pp[5][1], Object.assign({}, bo, { order: 2, a: nob }));
      const nb = ease(seg(u, B3.mv1 - 0.4, B3.mv1));
      bond(cc, Pp[0][0], Pp[0][1], Pp[3][0], Pp[3][1], Object.assign({}, bo, { order: 2, a: nb }));
      bond(cc, Pp[6][0], Pp[6][1], Pp[5][0], Pp[5][1], Object.assign({}, bo, { order: 2, a: nb }));
      bond(cc, Pp[2][0], Pp[2][1], Pp[4][0], Pp[4][1], Object.assign({}, bo, { order: 3, a: nb }));
      const ng = bump(u, B3.mv1 - 0.4, B3.mv1 + 0.8);
      if (ng > 0.02) [[0, 3], [6, 5], [2, 4]].forEach(([i, j]) => W5.glow(cc, (Pp[i][0] + Pp[j][0]) / 2, (Pp[i][1] + Pp[j][1]) / 2, 26, '#ffffff', 0.55 * ng));
      /* 原子 */
      const brkGlow = bump(u, B3.brk0 - 0.1, B3.brk1);
      Pp.forEach((p, i) => atom(cc, p[0], p[1], ATOMS[i], R3, { glow: (i === 3 || i === 5) && brkGlow > 0 ? C_EA : null, glowA: 0.5 * brkGlow }));
      cc.restore();
      /* NO 拆開的閃光 */
      C3.flash(cc, 265, 345, bump(u, B3.brk0, B3.brk0 + 0.7), C_EA, 22);
      C3.flash(cc, 355, 345, bump(u, B3.brk0, B3.brk0 + 0.7), C_EA, 22);
      /* 分子名稱 */
      const ra = ease(seg(u, 2.3, 2.7)) * (1 - ease(seg(u, B3.brk0, B3.brk0 + 0.3)));
      ['CO', 'NO', 'NO', 'CO'].forEach((nm, i) => T(cc, ra, nm, SITE[i], 284, C_REACT, 22, 'center', true));
      const pa = ease(seg(u, B3.mv1, B3.mv1 + 0.4)) * (1 - ease(seg(u, 7.3, 7.8)));
      T(cc, pa, 'CO₂', Pp[0][0], Pp[0][1] - 34, C_PROD, 22, 'center', true);
      T(cc, pa, 'N₂', (Pp[2][0] + Pp[4][0]) / 2, Pp[2][1] - 34, C_PROD, 22, 'center', true);
      T(cc, pa, 'CO₂', Pp[6][0], Pp[6][1] - 34, C_PROD, 22, 'center', true);
      /* 階段字籤（放大鏡上方） */
      const PH = [
        [2.8, B3.brk0, L('① 附著在金屬表面', '① Stick to metal'), C_REACT],
        [B3.brk0, B3.mv0 - 0.05, L('② NO 拆成 N 和 O', '② NO splits'), C_EA],
        [B3.mv0, B3.off0 - 0.05, L('③ 原子重新組合', '③ Atoms regroup'), COL.white],
        [B3.off0, 8.9, L('④ 離開表面', '④ Leave surface'), C_PROD],
        [9.0, 99, L('觸媒還在、沒有變', 'Catalyst stays'), C_CAT]
      ];
      PH.forEach(([a0, a1, str, col]) => {
        const pa2 = ease(seg(u, a0, a0 + 0.3)) * (1 - ease(seg(u, a1 - 0.25, a1)));
        P(cc, pa2, str, LP.x, 222, col, 22, 'center', false, 236);
      });
      P(cc, 1, L('觸媒：鉑、鈀、銠', 'Pt, Pd, Rh'), LP.x, 424, C_CAT, 22, 'center', false, 236);
    }, { from: [MINI.x, MBOX.y1], handleAng: 2.3, bg: C_CH });
  }
  /* 右卡：反應式＋原子數 */
  function eqCard(c, a, u, t) {
    if (a <= 0.02) return;
    C3.panel(c, CARD.x, CARD.y, CARD.w, CARD.h, { a, bg: 'rgba(11,26,21,0.82)' });
    T(c, a, L('反應式', 'Equation'), CARD.x + 16, CARD.y + 24, COL.white, 22, 'left', false, 150);
    /* 2CO ＋ 2NO → 2CO₂ ＋ N₂（分段上色） */
    const ea = a * ease(seg(u, 0.8, 1.3)), parts = [['2CO + 2NO', C_REACT], [' → ', COL.white], ['2CO₂ + N₂', C_PROD]];
    const ws = parts.map(p => W5.tw(c, p[0], 24, true)), tot = ws.reduce((s, w) => s + w, 0);
    let x = CARD.x + CARD.w / 2 - tot / 2;
    parts.forEach((p, i) => { T(c, ea, p[0], x, CARD.y + 60, p[1], 24, 'left', true); x += ws[i]; });
    /* 原子數表 */
    const ha = a * ease(seg(u, 1.2, 1.6)), cx1 = CARD.x + 190, cx2 = CARD.x + 280;
    T(c, ha, L('原子', 'Atom'), CARD.x + 40, CARD.y + 100, C_DIM, 22, 'center', false, 70);
    T(c, ha, L('反應前', 'Before'), cx1, CARD.y + 100, C_REACT, 22, 'center', false, 86);
    T(c, ha, L('反應後', 'After'), cx2, CARD.y + 100, C_PROD, 22, 'center', false, 86);
    const after = ease(seg(u, B3.mv1, B3.mv1 + 0.5)), fl = bump(u, B3.mv1, B3.mv1 + 1.0);
    [['C', 2], ['O', 4], ['N', 2]].forEach(([el, n], i) => {
      const y = CARD.y + 136 + i * 30, ra = a * ease(seg(u, 1.5 + i * 0.2, 1.9 + i * 0.2));
      if (ra <= 0.02) return;
      C3.withA(c, ra, () => atom(c, CARD.x + 40, y, el, 12));
      T(c, ra, String(n), cx1, y, COL.white, 24, 'center', true);
      if (fl > 0.02) C3.withA(c, ra, () => W5.glow(c, cx2, y, 22, C_EA, 0.5 * fl));
      T(c, ra * after, String(n), cx2, y, after > 0.98 ? C_EA : COL.white, 24, 'center', true);
    });
  }

  /* ══════════════ 卡片（第 1、4 步左下） ══════════════ */
  function legendCard(c, a, u) {
    if (a <= 0.02) return;
    C3.panel(c, LEG.x, LEG.y, LEG.w, LEG.h, { a, bg: 'rgba(11,26,21,0.82)' });
    [['CO', '一氧化碳 CO', 'Carbon monoxide, CO', 1.2], ['NO', '一氧化氮 NO', 'Nitric oxide, NO', 2.0]].forEach(([k, zh, en, t0], i) => {
      const y = LEG.y + 28 + i * 50, ra = a * ease(seg(u, t0, t0 + 0.5));
      if (ra <= 0.02) return;
      mol(c, k, LEG.x + 50, y, 0, 11, { a: ra });
      T(c, ra, L(zh, en), LEG.x + 100, y, C_REACT, 22, 'left', false, 260);
      P(c, ra * ease(seg(u, t0 + 0.5, t0 + 0.9)), L('有毒', 'Toxic'), LEG.x + LEG.w - 20, y, C_TOX, 22, 'right', false, 120);
    });
  }
  function noCatCard(c, a, t) {
    if (a <= 0.02) return;
    C3.panel(c, LEG.x, LEG.y, LEG.w, LEG.h, { a, bg: 'rgba(11,26,21,0.82)', col: W5.rgba(C_TOX, 0.6) });
    T(c, a, L('沒有觸媒：CO、NO 直接排出', 'No catalyst: CO, NO go straight out'), LEG.x + 20, LEG.y + 26, C_TOX, 22, 'left', false, LEG.w - 40);
    C3.withA(c, a, () => {
      const y = LEG.y + 74, x0 = LEG.x + 20, x1 = LEG.x + 330;
      c.save();
      c.fillStyle = '#0e211b'; c.fillRect(x0, y - 17, x1 - x0, 34);
      c.beginPath(); c.rect(x0, y - 30, x1 - x0 + 40, 60); c.clip();
      for (let i = 0; i < 6; i++) {
        const x = x0 - 20 + fract((t * 50 + i * 66) / 396) * 396, fa = clamp01((x1 + 36 - x) / 40);
        mol(c, i % 2 ? 'NO' : 'CO', x, y + 2 * Math.sin(t * 2 + i), 0.2 * Math.sin(t + i), 8, { a: fa, noTxt: true });
      }
      c.restore();
      metalBand(c, x0, y - 21, x1 - x0, 5); metalBand(c, x0, y + 16, x1 - x0, 5);
    });
    P(c, a, L('還是有毒', 'Still toxic'), LEG.x + LEG.w - 20, LEG.y + 74, C_TOX, 22, 'right', false, 140);
  }

  /* ───────── 第 1 步：引擎排出廢氣 ───────── */
  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    const ga = ease(seg(u, 0.2, 1.0));
    system(c, t, { open: 0, react: ga, grey: ga });
    const hl = bump(u, 6.4, 8.0) > 0.3;
    sysLabels(c, 1, { cv: hl });
    if (hl) W5.glow(c, CV.cx, PY, 120, C_EA, 0.12 * bump(u, 6.4, 8.0));
    P(c, ease(seg(u, 2.6, 3.1)), L('CO、NO：有毒', 'CO, NO: toxic'), 230, 176, C_TOX, 22, 'center', false, 200);
    /* 流向箭頭 */
    C3.withA(c, ease(seg(u, 5.8, 6.3)), () => W5.arrow(c, 170 + 10 * fract(t), 120, 290 + 10 * fract(t), 120, C_REACT, 4, 14));
    T(c, ease(seg(u, 5.8, 6.3)), L('廢氣往後流', 'Exhaust flows'), 165, 120, C_REACT, 22, 'right', false, 160);
    legendCard(c, ease(seg(u, 0.8, 1.3)), u);
    C3.stamp(c, L('廢氣有毒：CO、NO', 'Toxic exhaust: CO, NO'), SX, SY, C_TOX, seg(u, 8.6, 9.2), k, 24, 330);
    C3.title(c, k, L('引擎排出廢氣', 'Engine exhaust'));
    const [f1, f2] = swap(u, 5.8);
    C3.caption(c, k * f1 * ease(seg(u, 0.5, 1.0)), L('引擎燃燒汽油，排出的廢氣含有一氧化碳 CO、一氧化氮 NO 等有毒氣體', 'The engine burns fuel; its exhaust holds toxic CO and NO'), COL.yellow);
    C3.caption(c, k * f2, L('廢氣沿排氣管往後流：先經過觸媒轉化器，再經過消音器，從尾管排出', 'Exhaust passes the converter, then the muffler, then out the tailpipe'), COL.yellow);
  }

  /* ───────── 第 2 步：蜂巢狀觸媒 ───────── */
  function step2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    const open = ease(seg(u, 0.2, 1.2)), m = ease(seg(u, 1.2, 2.4));
    withSys(c, m, () => system(c, t, { open, react: 1, grey: 1 - open, prod: open, flow: open, convert: true, mini: m > 0.5 }));
    sysLabels(c, 1 - ease(seg(u, 1.0, 1.4)), { cv: true });
    P(c, ease(seg(u, 0.4, 0.8)) * (1 - ease(seg(u, 1.1, 1.4))), L('剖開', 'Cut open'), CV.cx, 130, C_EA, 22, 'center', false, 160);
    miniBox(c, ease(seg(u, 2.2, 2.6)), t);
    /* 放大剖面：從小圖的轉化器拉下來 */
    const ea = ease(seg(u, 2.0, 2.8));
    C3.withA(c, ea, () => {
      c.save(); c.setLineDash([6, 6]); c.strokeStyle = 'rgba(255,224,102,0.55)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(MBOX.x0, MBOX.y1); c.lineTo(EC.c0, EC.cy - EC.h - 4); c.moveTo(MBOX.x1, MBOX.y1); c.lineTo(EC.c1, EC.cy - EC.h - 4); c.stroke(); c.restore();
    });
    bigSection(c, t, ea, lerp(0.5, 1, ea));
    sectionLabels(c, ease(seg(u, 3.0, 3.5)));
    /* 右：正面蜂巢 → 塗層放大鏡 */
    const fa = ease(seg(u, 2.8, 3.4)) * (1 - ease(seg(u, 5.6, 6.0))), la = ease(seg(u, 5.8, 6.4));
    endFace(c, fa, t);
    T(c, fa, L('正面：很多平行小通道', 'Front: many tiny channels'), RT.x, 404, C_CER, 22, 'center', false, 320);
    coatLoupe(c, la, t, u);
    T(c, la, L('通道壁：鉑、鈀、銠塗層', 'Channel wall: Pt, Pd, Rh coat'), RT.x, 404, C_CAT, 22, 'center', false, 320);
    C3.stamp(c, L('蜂巢通道＋貴金屬塗層', 'Honeycomb + metal coat'), SX, SY, C_CAT, seg(u, 9.4, 10.0), k, 24, 330);
    C3.title(c, k, L('蜂巢狀觸媒', 'Honeycomb catalyst'));
    const [f1, f2] = swap(u, 5.6);
    C3.caption(c, k * f1 * ease(seg(u, 0.4, 0.9)), L('剖開觸媒轉化器：不鏽鋼外殼裡是陶瓷做的蜂巢，有很多平行的小通道', 'Inside the steel shell: a ceramic honeycomb of many tiny parallel channels'), COL.yellow);
    C3.caption(c, k * f2, L('通道壁塗了一層含鉑 Pt、鈀 Pd、銠 Rh 的薄層，這就是觸媒；廢氣流過時碰到它', 'The channel walls carry a thin coat of Pt, Pd and Rh: this is the catalyst'), COL.yellow);
  }

  /* ───────── 第 3 步：CO、NO 在表面反應 ───────── */
  function step3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    withSys(c, 1, () => system(c, t, { open: 1, react: 1, prod: 1, flow: 1, convert: true, mini: true }));
    miniBox(c, 1, t);
    /* 第 2 步的畫面收起 */
    const out = 1 - ease(seg(u, 0, 0.7));
    bigSection(c, t, out, 1); sectionLabels(c, out); coatLoupe(c, out, t, 12);
    loupe3(c, u, t, ease(seg(u, 0.4, 1.3)));
    eqCard(c, ease(seg(u, 0.6, 1.1)), u, t);
    C3.stamp(c, L('原子重新組合，數目不變', 'Atoms regroup, none lost'), SX, SY, C_EA, seg(u, 9.6, 10.2), k, 24, 330);
    C3.title(c, k, L('CO、NO 在觸媒表面反應', 'CO and NO react on the surface'));
    const [f1, f2] = swap(u, 4.7), f3 = ease(seg(u, 8.8, 9.1));
    C3.caption(c, k * f1 * ease(seg(u, 0.4, 0.9)), L('CO 和 NO 附著在鉑、鈀、銠的表面，NO 被拆成 N 和 O', 'CO and NO stick to the Pt, Pd, Rh surface, and NO is split into N and O'), COL.yellow);
    C3.caption(c, k * f2 * (1 - ease(seg(u, 8.5, 8.8))), L('原子重新組合：CO 接上 O 變成 CO₂，兩個 N 結合成 N₂，再離開表面', 'Atoms regroup: each CO takes an O (CO₂), two N join (N₂), then they leave'), COL.yellow);
    C3.caption(c, k * f3, L('反應前後原子的種類和數目都不變；觸媒表面空出來，可以接下一批', 'Same atoms, same numbers before and after; the surface is free for the next batch'), COL.yellow);
  }

  /* ───────── 第 4 步：排出 CO₂、N₂ ───────── */
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    const m = 1 - ease(seg(u, 0.2, 1.4)), out = 1 - ease(seg(u, 0, 0.6));
    loupe3(c, 12, t, out); eqCard(c, out, 12, t);
    withSys(c, m, () => system(c, t, { open: 1, react: 1, prod: 1, flow: 1, convert: true, mini: m > 0.5 }));
    miniBox(c, out, t);
    const la = ease(seg(u, 1.2, 1.6));
    sysLabels(c, la);
    P(c, la, L('CO、NO：有毒', 'CO, NO: toxic'), 230, 176, C_TOX, 22, 'center', false, 200);
    P(c, ease(seg(u, 2.0, 2.5)), L('CO₂、N₂：無害', 'CO₂, N₂: harmless'), 836, 150, C_OK, 22, 'center', false, 240);
    const ca = ease(seg(u, 3.0, 3.5));
    P(c, ca, L('觸媒沒有減少', 'Catalyst not used up'), CV.cx, 130, C_CAT, 22, 'center', false, 270);
    if (ca > 0.02) W5.glow(c, CV.cx, PY, 90, C_CAT, 0.12 * ca * (0.6 + 0.4 * Math.sin(t * 3)));
    noCatCard(c, ease(seg(u, 4.6, 5.1)), t);
    C3.stamp(c, L('有毒 → 無害', 'Toxic → harmless'), SX, SY, C_OK, seg(u, 8.2, 8.8), k, 24, 330);
    C3.title(c, k, L('排出 CO₂、N₂', 'Out come CO₂ and N₂'));
    const [f1, f2] = swap(u, 4.6);
    C3.caption(c, k * f1 * ease(seg(u, 0.4, 0.9)), L('經過觸媒轉化器後，尾管排出的是 CO₂ 和 N₂，不像 CO、NO 那樣有毒', 'After the converter, the tailpipe gives out CO₂ and N₂, not toxic like CO and NO'), COL.yellow);
    C3.caption(c, k * f2, L('沒有觸媒時 CO、NO 直接排出；觸媒只幫忙反應，本身沒有減少，可以用好幾年', 'Without it, CO and NO escape; the catalyst is not used up and lasts for years'), COL.yellow);
  }

  W5.register('converter', {
    canvas: 'cvs-converter',
    steps: STEPS,
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
