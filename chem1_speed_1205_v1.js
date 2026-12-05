/* ==================================================================
   chem1_speed_1205_v1.js ｜ 化學反應的快與慢（cvs-speed，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。本檔不改共用庫，器材畫法都寫在檔內。
   畫風與同課 chem1_measure_1205_v1.js 一致：深色黑板底、實驗桌、器材造型、讀數牌、說明卡、蓋章結論。
   版面（第 1～3 步固定，不跳位）：
     左＝情境（x 20～580）：鞭炮／銅像／鐘乳石洞；
     右上＝計時器材：第 1 步碼錶（與 measure 同款）、第 2～3 步撕頁日曆（頁面翻飛＝時間快轉），旁邊讀數牌；
     右下＝說明卡：「反應物（減少）」珊瑚色量條、「生成物（增加）」綠色量條，最後一行寫出花了多久。
   四步（steps [9,9,9,10]）：
     1 鞭炮：數秒 — 線香移過來點著引信，碼錶同時按下開始；引信邊燒邊噴火花（即時，不快轉）；
       3.0 秒時爆炸：畫面震一下、閃光、衝擊圈、火花、紅紙碎片飛起再飄落到地上、煙團擴散，只剩焦黑的殘段；
       碼錶停在 3.0 s；說明卡「火藥」量條瞬間歸零、「氣體、煙」量條滿格；蓋章「極快：數秒」。
     2 銅綠：數十年 — 新銅像（胸像＋石座）閃亮；空氣中的 O₂、H₂O、CO₂ 分子飄向銅像；日曆快轉 0 → 30 年：
       銅色先變暗，頭頂、肩膀先長綠斑，雨水沿臉頰、胸口流下形成綠色條紋，石座也被染出綠色水痕；
       說明卡「銅」減少、「銅綠」增加；蓋章「中等：數十年」。
     3 鐘乳石：數百年 — 石灰岩洞剖面：水滴在鐘乳石尖端長大、落下、濺在石筍頂端；日曆以 10 年一頁快轉 0 → 300 年，
       鐘乳石往下長、石筍往上長；說明卡「碳酸氫鈣」減少、「碳酸鈣」增加；蓋章「極慢：數百年」。
     4 同一把尺比較 → 反應速率 — 對數時間尺（1 秒、1 分鐘、1 小時、1 天、1 年、100 年）由左畫到右，
       三件事的小圖示依序落到 3 秒、約 30 年、約 300 年，雙箭頭標出「相差數十億倍」；
       下方公式卡逐項寫出：反應速率 ＝（反應物減少量 或 生成物增加量）÷ 經歷的時間
       （分子顏色沿用前三步量條：反應物珊瑚、生成物綠；分母沿用讀數牌黃色）；蓋章「快慢用反應速率來比」。
   【示意／簡化（黃區）】
     ① 鞭炮「約 3 秒」、銅綠「約 30 年」、鐘乳石「約 300 年」是頁面所說「數秒／數十年／數百年」的代表值，不是實測。
     ② 第 1 步為即時（畫面 1 秒＝真實 1 秒）；第 2、3 步是快轉（約 1 秒畫面＝5 年／45 年，前後稍緩），日曆翻頁速度只表示「時間飛逝」。
     ③ 說明卡的量條只表示「反應物變少、生成物變多」的方向，沒有刻度、不代表真實的量；第 1 步引信燃燒時火藥只扣一點、爆炸瞬間歸零；
       第 2 步「銅」只扣到約 35%（表面的銅），第 3 步「碳酸氫鈣」指歷年滴下的水中所含、已經分解的累計量。
     ④ 銅綠的分布（頭頂、肩膀先綠，沿雨水流下成條紋，石座染綠）是常見樣貌的示意，不按真實速度與比例；
       飄向銅像的 O₂、H₂O、CO₂ 分子大小、數量為示意。
     ⑤ 鐘乳石、石筍的長度（約 120 px／90 px）與水滴大小、滴落頻率不按真實比例（真實每百年約只長幾公分）。
     ⑥ 鞭炮的爆炸碎片、火花、煙的數量與軌跡為示意；鞭炮外觀（紅紙、金色紙帶、陶土塞、綠色引信）取常見樣式。
     ⑦ 對數尺：x 與 log₁₀(秒) 成正比；3 s → 0.48、30 年 ≈ 9.5×10⁸ s → 8.98、300 年 ≈ 9.5×10⁹ s → 9.98；
       「數十億倍」＝ 300 年 ÷ 3 秒 ≈ 3×10⁹。
     ⑧ 不畫手：線香、碼錶按鈕、日曆頁都由器材自己移動。
   draw 為時間純函式（只看 s.n / s.u / s.t / s.k；隨機性一律 W5.hash）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const INK = '#0b1a15', MG = '#cfd6da';
  const RED = '#d8352f', RED_D = '#7e1714', GOLD = '#f2c14e', CLAY = '#b89a72', FUSE = '#5f8f4e';
  const BRONZE = '#b8743c', BRONZE_L = '#e6a868', BRONZE_D = '#5c3418', PATINA = '#4fc3a1', PATINA_D = '#2f8a72';
  const STONE = '#8a948f', ROCK = '#3a4a44', CALC = '#ddd5c0';
  const BENCH = 442;

  /* ══════════════ 共用：右側計時器材、讀數牌、說明卡 ══════════════ */
  const CLX = 690, CLY = 180;                     /* 碼錶／日曆中心 */
  const RDX = 866;                                /* 讀數牌中心 x */
  const KX0 = 604, KY0 = 272, KW = 336, KH = 196, KC = KX0 + KW / 2;

  /* 碼錶（與 measure 同款，60 s 錶面） */
  function stopwatch(c, ts, press, flash) {
    const x = CLX, y = CLY, r = 60;
    c.save();
    c.fillStyle = '#9aa6ab'; c.fillRect(x - 5, y - r - 13 + press * 4, 10, 14);
    c.fillStyle = MG; W5.rr(c, x - 12, y - r - 22 + press * 5, 24, 10, 3); c.fill();
    c.save(); c.translate(x, y); c.rotate(-0.85); c.fillStyle = '#9aa6ab'; c.fillRect(-4, -r - 9, 8, 11); c.restore();
    const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, '#eef3f5'); g.addColorStop(1, '#6f7c81');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.fillStyle = '#f1ede2'; c.beginPath(); c.arc(x, y, r - 7, 0, TAU); c.fill();
    const ang = -Math.PI / 2 + (ts / 60) * TAU;
    if (ts > 0.05) { c.fillStyle = 'rgba(255,200,60,0.35)'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r - 9, -Math.PI / 2, ang); c.closePath(); c.fill(); }
    for (let i = 0; i < 60; i++) {
      const a = -Math.PI / 2 + i / 60 * TAU, big = i % 5 === 0, r0 = r - 9, r1 = r0 - (big ? 9 : 4);
      c.strokeStyle = '#26332f'; c.lineWidth = big ? 2.4 : 1.1;
      c.beginPath(); c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); c.stroke();
    }
    c.strokeStyle = '#d8402a'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - Math.cos(ang) * 10, y - Math.sin(ang) * 10); c.lineTo(x + Math.cos(ang) * (r - 13), y + Math.sin(ang) * (r - 13)); c.stroke();
    c.fillStyle = '#26332f'; c.beginPath(); c.arc(x, y, 4.5, 0, TAU); c.fill();
    c.restore();
    if (flash > 0.02) { c.save(); c.globalAlpha = flash; c.strokeStyle = COL.yellow; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r + 6 + 14 * (1 - flash), 0, TAU); c.stroke(); c.restore(); }
  }

  /* 撕頁日曆：val＝目前年數，per＝每頁幾年；最上頁翻起來（沿上緣往上折）表示時間快轉 */
  function calendar(c, val, per, col, running) {
    const x = CLX, y = CLY, w = 124, h = 140, x0 = x - w / 2, y0 = y - h / 2 + 6;
    const pages = val / per, cur = Math.floor(pages + 1e-6), fr = pages - cur;
    c.save();
    /* 掛釘與底板 */
    c.fillStyle = '#4a5a54'; W5.rr(c, x0 - 8, y0 - 18, w + 16, h + 26, 8); c.fill();
    c.strokeStyle = 'rgba(246,243,234,0.25)'; c.lineWidth = 1.5; c.stroke();
    /* 頁緣（一疊紙） */
    for (let i = 3; i >= 1; i--) { c.fillStyle = i % 2 ? '#d9d3c4' : '#ece6d8'; c.fillRect(x0 + i, y0 + 14 + i * 2, w - 2 * i, h - 14); }
    /* 目前頁 */
    const page = (num, yy, sc, shade) => {
      c.save(); c.translate(0, yy); c.scale(1, sc);
      c.fillStyle = C3.mixHex('#f4f0e6', '#7d7a70', shade); c.fillRect(x0, 0, w, h - 14);
      c.fillStyle = col; c.fillRect(x0, 0, w, 24);
      c.fillStyle = 'rgba(11,26,21,0.25)'; c.fillRect(x0, 24, w, 2);
      if (sc > 0.25) {
        c.font = W5.font(46, true); c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = C3.mixHex('#26332f', '#7d7a70', shade); c.fillText(String(num), x, 70);
      }
      c.restore();
    };
    page(cur * per, y0 + 14, 1, 0);
    c.font = W5.font(22, false); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#26332f'; c.fillText(L('年', 'yr'), x, y0 + 14 + 104);
    /* 翻起的上一頁 */
    if (running && fr > 0.02 && fr < 0.98) {
      const f = ease(fr), sc = Math.cos(f * Math.PI);
      if (sc > 0.03) page(Math.max(0, cur - 1) * per, y0 + 14, sc, 0.35 * f);
    }
    /* 兩個金屬環 */
    for (const dx of [-30, 30]) {
      c.strokeStyle = '#26332f'; c.lineWidth = 6; c.beginPath(); c.ellipse(x + dx, y0 + 12, 6, 11, 0, Math.PI * 0.9, Math.PI * 2.1); c.stroke();
      c.strokeStyle = MG; c.lineWidth = 3; c.beginPath(); c.ellipse(x + dx, y0 + 12, 6, 11, 0, Math.PI * 0.9, Math.PI * 2.1); c.stroke();
    }
    c.restore();
  }

  /* 讀數牌：上面標名稱、中間數值、下面小註 */
  function readout(c, head, val, col, glowK, note, noteCol) {
    T(c, 1, head, RDX, 128, COL.dim, 22, 'center');
    if (glowK > 0.02) W5.glow(c, RDX, 178, 90, col, 0.4 * glowK);
    P(c, 1, val, RDX, 178, col, 26, 'center', true);
    if (note) T(c, 1, note, RDX, 230, noteCol || COL.dim, 22, 'center');
  }

  /* 說明卡：反應物（減少）＋生成物（增加）兩條量條，最後一行結論 */
  function card(c, a, rName, pName, rv, pv, t, active, last, lastA, lastCol) {
    if (a <= 0.02) return;
    C3.panel(c, KX0, KY0, KW, KH, { a, bg: 'rgba(11,26,21,0.9)', col: COL.yellow, lw: 2.4, r: 14 });
    const lx = KX0 + 16, bx = KX0 + 16, bw = KW - 32;
    T(c, a, L('反應物：', 'Reactant: ') + rName, lx, KY0 + 26, COL.coral, 22, 'left');
    C3.meterBar(c, bx, KY0 + 44, bw, 20, rv, COL.coral, { a });
    T(c, a, L('生成物：', 'Product: ') + pName, lx, KY0 + 94, COL.green, 22, 'left');
    C3.meterBar(c, bx, KY0 + 112, bw, 20, pv, COL.green, { a });
    /* 量條正在變的時候，右邊有上下跳的箭頭 */
    if (active > 0.02) {
      const bob = 4 * Math.sin(t * 7);
      C3.withA(c, a * active, () => {
        W5.arrow(c, KX0 + KW - 26, KY0 + 14 + bob, KX0 + KW - 26, KY0 + 36 + bob, COL.coral, 3.5, 10);
        W5.arrow(c, KX0 + KW - 26, KY0 + 106 - bob, KX0 + KW - 26, KY0 + 84 - bob, COL.green, 3.5, 10);
      });
    }
    if (last) {
      C3.withA(c, a * lastA, () => { c.save(); c.strokeStyle = 'rgba(246,243,234,0.25)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(KX0 + 16, KY0 + 146); c.lineTo(KX0 + KW - 16, KY0 + 146); c.stroke(); c.restore(); });
      T(c, a * lastA, last, KC, KY0 + 170, lastCol || COL.yellow, 22, 'center', false, KW - 24);
    }
  }

  /* ══════════════ 第 1 步：鞭炮（即時）══════════════ */
  const FX = 250, FB = 441, FW = 70, FH = 150, FT = FB - FH;
  const T_IGN = 0.9, T_BANG = 3.9;
  const EX = FX, EY = FT + 62;
  const fusePt = q => [FX + 4 + 50 * q + 6 * Math.sin(3 * q), FT - 6 - 80 * q + 5 * Math.sin(5 * q)];

  function cylinder(c, x, top, w, h, clipTopFn, plain) {
    /* 紙筒本體 */
    c.save();
    c.beginPath();
    if (clipTopFn) { clipTopFn(c); } else { c.moveTo(x - w / 2, top); c.lineTo(x + w / 2, top); }
    c.lineTo(x + w / 2, top + h); c.ellipse(x, top + h, w / 2, 7, 0, 0, Math.PI); c.lineTo(x - w / 2, top); c.closePath();
    c.save(); c.clip();
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, RED_D); g.addColorStop(0.28, '#f0554a'); g.addColorStop(0.42, RED); g.addColorStop(1, '#5c100e');
    c.fillStyle = g; c.fillRect(x - w / 2 - 2, top - 20, w + 4, h + 40);
    /* 斜向捲紙接縫 */
    c.strokeStyle = 'rgba(70,8,6,0.35)'; c.lineWidth = 1.4;
    for (let k = -6; k < 14; k++) { c.beginPath(); c.moveTo(x - w / 2, top + k * 16); c.lineTo(x + w / 2, top + k * 16 + 22); c.stroke(); }
    /* 上下金色紙帶（有小鋸齒花紋） */
    const band = (yy, hh) => {
      const bg = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); bg.addColorStop(0, '#8a6a1c'); bg.addColorStop(0.3, '#ffe08a'); bg.addColorStop(1, '#6e5414');
      c.fillStyle = bg; c.fillRect(x - w / 2, yy, w, hh);
      c.strokeStyle = 'rgba(126,23,20,0.7)'; c.lineWidth = 1.5; c.beginPath();
      for (let i = 0; i <= 10; i++) { const xx = x - w / 2 + i * w / 10; c.lineTo(xx, yy + (i % 2 ? hh - 3 : 3)); }
      c.stroke();
    };
    if (!plain) {
    band(top + 14, 13); band(top + h - 30, 13);
    /* 中間金色菱形貼紙 */
    const cy = top + h * 0.5;
    c.fillStyle = GOLD; c.beginPath(); c.moveTo(x - 4, cy - 26); c.lineTo(x + 18, cy); c.lineTo(x - 4, cy + 26); c.lineTo(x - 26, cy); c.closePath(); c.fill();
    c.fillStyle = RED; c.beginPath(); c.moveTo(x - 4, cy - 17); c.lineTo(x + 9, cy); c.lineTo(x - 4, cy + 17); c.lineTo(x - 17, cy); c.closePath(); c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 2; c.beginPath(); c.arc(x - 4, cy, 6, 0.4, 5.6); c.stroke();
    }
    /* 高光 */
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x - w / 2 + 12, top - 10, 6, h + 20);
    c.restore();
    c.strokeStyle = 'rgba(40,6,5,0.8)'; c.lineWidth = 2; c.stroke();
    c.restore();
  }
  function firecracker(c, s, glint) {
    /* 地面影子 */
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(FX + 10, FB + 1, FW * 0.75, 7, 0, 0, TAU); c.fill();
    cylinder(c, FX, FT, FW, FH);
    /* 頂面：紅紙邊＋陶土塞 */
    c.fillStyle = '#a3241f'; c.beginPath(); c.ellipse(FX, FT, FW / 2, 8, 0, 0, TAU); c.fill();
    c.fillStyle = CLAY; c.beginPath(); c.ellipse(FX, FT, FW / 2 - 6, 5.5, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.2)'; c.beginPath(); c.ellipse(FX - 6, FT - 1, 12, 2.2, 0, 0, TAU); c.fill();
    /* 一道光從左掃到右（新鞭炮的亮面） */
    if (glint > 0.02 && glint < 0.98) {
      c.save(); c.beginPath(); c.rect(FX - FW / 2, FT, FW, FH); c.clip();
      const gx = lerp(FX - FW, FX + FW, glint);
      const gg = c.createLinearGradient(gx - 20, 0, gx + 20, 0); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,240,220,0.35)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = gg; c.fillRect(gx - 20, FT, 40, FH); c.restore();
    }
  }
  /* 引信：left 0..1＝剩下的長度比例（從鞭炮頂端算起） */
  function fuse(c, left) {
    const n = 30, m = Math.max(1, Math.round(left * n));
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    const path = () => { c.beginPath(); const p0 = fusePt(0); c.moveTo(p0[0], p0[1]); for (let i = 1; i <= m; i++) { const p = fusePt(i / n); c.lineTo(p[0], p[1]); } };
    c.strokeStyle = '#2c4426'; c.lineWidth = 7; path(); c.stroke();
    c.strokeStyle = FUSE; c.lineWidth = 4.5; path(); c.stroke();
    /* 紙撚的螺旋紋 */
    c.strokeStyle = 'rgba(220,240,200,0.55)'; c.lineWidth = 1.6;
    for (let i = 1; i < m; i += 2) { const p = fusePt(i / n); c.beginPath(); c.moveTo(p[0] - 2.5, p[1] + 1.5); c.lineTo(p[0] + 2.5, p[1] - 1.5); c.stroke(); }
    c.restore();
    return fusePt(m / n);
  }
  /* 線香：尖端（燃點）在 (x,y)，往右上延伸 */
  function incense(c, x, y, t, a) {
    C3.withA(c, a, () => {
      const ang = -0.62, len = 150, ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
      c.save(); c.lineCap = 'round';
      c.strokeStyle = '#7a2f24'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + Math.cos(ang) * 50, y + Math.sin(ang) * 50); c.lineTo(ex, ey); c.stroke();     /* 竹芯紅柄 */
      c.strokeStyle = '#8a7356'; c.lineWidth = 7; c.beginPath(); c.moveTo(x + Math.cos(ang) * 6, y + Math.sin(ang) * 6); c.lineTo(x + Math.cos(ang) * 52, y + Math.sin(ang) * 52); c.stroke();  /* 香粉段 */
      c.strokeStyle = '#9a9a92'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ang) * 7, y + Math.sin(ang) * 7); c.stroke();   /* 灰 */
      c.restore();
      const fl = 0.75 + 0.25 * Math.sin(t * 9);
      W5.glow(c, x, y, 16, '#ff7a30', 0.8 * fl); c.fillStyle = '#ffb060'; c.beginPath(); c.arc(x, y, 3.2, 0, TAU); c.fill();
      C3.smoke(c, x + 2, y - 4, t, { a: 0.6, h: 70, spread: 10, r: 4, n: 6, speed: 0.5 });
    });
  }
  function fuseSparks(c, p, t, a) {
    W5.glow(c, p[0], p[1], 30, '#ffd34d', 0.85 * a);
    c.save();
    for (let i = 0; i < 12; i++) {
      const per = 0.35 + 0.2 * hash(i + 3), cyc = t / per + hash(i + 17), q = cyc - Math.floor(cyc), m = Math.floor(cyc);
      const an = -Math.PI / 2 + (hash(i * 7.3 + m * 3.1) - 0.5) * 3.2, sp = 26 + 22 * hash(i + m * 5.7);
      const x = p[0] + Math.cos(an) * sp * q, y = p[1] + Math.sin(an) * sp * q + 30 * q * q;
      c.strokeStyle = W5.rgba(i % 3 ? '#ffe27a' : '#ffffff', a * (1 - q));
      c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(an) * 5, y - Math.sin(an) * 5 - 2 * q); c.stroke();
    }
    c.restore();
    C3.smoke(c, p[0], p[1] - 6, t, { a: 0.5 * a, h: 80, spread: 14, r: 5, n: 6, speed: 0.6 });
  }
  /* 爆炸後殘段：底部一小截，上緣破爛焦黑 */
  function stub(c, t) {
    const h = 30, top = FB - h;
    c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(FX + 6, FB + 1, FW * 0.8, 7, 0, 0, TAU); c.fill();
    const jag = c2 => { c2.moveTo(FX - FW / 2, top + 6); for (let i = 1; i <= 10; i++) c2.lineTo(FX - FW / 2 + i * FW / 10, top + (i % 2 ? -4 : 8) + 5 * hash(i + 2)); };
    cylinder(c, FX, top, FW, h, jag, true);
    c.save(); c.globalAlpha = 0.85; c.fillStyle = '#1d1a17'; c.beginPath(); jag(c); c.lineTo(FX + FW / 2, top + 16); c.lineTo(FX - FW / 2, top + 16); c.closePath(); c.fill(); c.restore();
    /* 悶燒的小火星 */
    for (let i = 0; i < 4; i++) {
      const x = FX - FW / 2 + 10 + i * 16, y = top + 4 + 4 * hash(i), f = 0.5 + 0.5 * Math.sin(t * (4 + i) + i * 2);
      W5.glow(c, x, y, 8, '#ff7a30', 0.7 * f);
    }
    C3.smoke(c, FX, top, t, { a: 0.55, h: 120, spread: 18, r: 7, n: 7, speed: 0.35 });
  }
  /* 紅紙碎片：τ＝爆炸後秒數；飛出去、到最高點後像紙片一樣左右擺著飄落，落地後靜止 */
  function shreds(c, tau, t) {
    for (let i = 0; i < 24; i++) {
      const an = -Math.PI / 2 + (hash(i + 1) - 0.5) * 2.9, sp = 160 + 260 * hash(i + 31);
      const vx = Math.cos(an) * sp, vy = Math.sin(an) * sp;
      const gx = 1 - Math.exp(-tau * 2.6), burstX = vx * gx / 2.6, burstY = vy * gx / 2.6;
      const fallT = Math.max(0, tau - 0.45), fallV = 55 + 45 * hash(i + 77);
      const ground = FB - 3 - 6 * hash(i + 9);
      let y = EY + burstY + fallV * fallT, landed = false;
      if (y >= ground) { y = ground; landed = true; }
      const sw = landed ? 0 : 14 * Math.sin(t * (4 + 2 * hash(i)) + i) * clamp01(fallT);
      const x = EX + burstX + sw;
      const rot = landed ? (hash(i + 5) - 0.5) * 0.6 : tau * (6 + 6 * hash(i + 3)) + i;
      const w = 8 + 10 * hash(i + 41), h = 5 + 6 * hash(i + 43);
      c.save(); c.translate(x, y); c.rotate(rot); if (!landed) c.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(t * 6 + i)));
      c.fillStyle = i % 5 === 0 ? GOLD : (i % 2 ? RED : '#b52822');
      c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(w / 2, -h / 2 + 2); c.lineTo(w / 2 - 2, h / 2); c.lineTo(-w / 2 + 1, h / 2 - 1); c.closePath(); c.fill();
      c.fillStyle = 'rgba(30,20,15,0.5)'; c.fillRect(-w / 2, -h / 2, 3, h);
      c.restore();
    }
  }
  function blast(c, tau, t) {
    /* 火花（拋物線，1.4 s 內熄滅） */
    if (tau < 1.6) {
      for (let i = 0; i < 40; i++) {
        const an = (i / 40) * TAU + hash(i) * 0.3, sp = 200 + 240 * hash(i + 40);
        const life = 0.7 + 0.7 * hash(i + 60), q = tau / life; if (q >= 1) continue;
        const d = sp * (1 - Math.exp(-tau * 3)) / 3;
        const x = EX + Math.cos(an) * d, y = EY + Math.sin(an) * d + 120 * tau * tau;
        if (y > FB - 2) continue;
        const x2 = EX + Math.cos(an) * d * 0.86, y2 = EY + Math.sin(an) * d * 0.86 + 120 * tau * tau * 0.9;
        c.strokeStyle = W5.rgba(i % 4 ? '#ffd34d' : '#ffffff', 1 - q); c.lineWidth = 2.6; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x2, y2); c.lineTo(x, y); c.stroke();
      }
    }
    /* 煙團：擴大、上飄、慢慢變淡（不會完全消失，保持飄動） */
    for (let i = 0; i < 9; i++) {
      const an = -Math.PI / 2 + (hash(i + 90) - 0.5) * 2.6, sp = 40 + 60 * hash(i + 91);
      const e = 1 - Math.exp(-tau * 1.6);
      const x = EX + Math.cos(an) * sp * e + 18 * tau + 6 * Math.sin(t * 0.8 + i);
      const y = EY + Math.sin(an) * sp * e - 14 * tau;
      const r = (26 + 22 * hash(i + 92)) * (0.5 + 0.9 * e), al = (0.55 - 0.32 * clamp01(tau / 4)) * clamp01(tau * 6);
      W5.glow(c, x, y, r * 1.5, '#b9c4be', al);
    }
    /* 衝擊圈與閃光 */
    if (tau < 0.6) {
      c.save(); c.globalAlpha = 1 - tau / 0.6; c.strokeStyle = '#fff2c0'; c.lineWidth = 5;
      c.beginPath(); c.arc(EX, EY, 30 + 360 * tau, 0, TAU); c.stroke(); c.restore();
    }
    C3.flash(c, EX, EY, clamp01(1 - tau / 0.55), '#ffe27a', 140);
  }

  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    const tau = u - T_BANG, after = tau >= 0;
    const shake = after && tau < 0.35 ? (1 - tau / 0.35) * 7 : 0;
    c.save(); if (shake) c.translate(Math.sin(t * 90) * shake, Math.cos(t * 77) * shake * 0.6);
    C3.backdrop(c, { bench: BENCH });
    const burn = seg(u, T_IGN, T_BANG), ts = 3.0 * burn;
    if (!after) {
      firecracker(c, s, seg(u, 0.1, 0.9));
      const tip = fuse(c, 1 - burn);
      if (u >= T_IGN) fuseSparks(c, tip, t, 1);
      /* 線香移過來、點著、退開 */
      const inA = ease(seg(u, 0, 0.8)), outA = ease(seg(u, 1.1, 1.9));
      const f0 = fusePt(1), off = (1 - inA) * 140 + outA * 160;
      incense(c, f0[0] + 4 + Math.cos(-0.62) * off, f0[1] + 2 + Math.sin(-0.62) * off, t, 1 - outA);
      if (u > T_IGN - 0.05 && u < T_IGN + 0.4) C3.flash(c, f0[0], f0[1], 1 - seg(u, T_IGN, T_IGN + 0.4), '#ffe27a', 30);
    } else {
      stub(c, t);
      shreds(c, tau, t);
      blast(c, tau, t);
    }
    T(c, 1, L('鞭炮', 'Firecracker'), FX, 470, COL.dim, 22, 'center');
    c.restore();
    if (after && tau < 0.25) { c.save(); c.fillStyle = 'rgba(255,246,210,' + (0.35 * (1 - tau / 0.25)) + ')'; c.fillRect(0, 32, 960, 508); c.restore(); }

    /* 碼錶＋讀數牌 */
    const press = (u > T_IGN - 0.1 && u < T_IGN + 0.2) || (u > T_BANG - 0.1 && u < T_BANG + 0.2) ? 1 : 0;
    stopwatch(c, ts, press, u > T_IGN ? (u < T_BANG ? 1 - seg(u, T_IGN, T_IGN + 0.8) : 1 - seg(u, T_BANG, T_BANG + 0.8)) : 0);
    const stopCol = after ? COL.coral : COL.yellow;
    readout(c, L('碼錶', 'Stopwatch'), 't = ' + ts.toFixed(1) + ' s', stopCol, after ? (1 - seg(tau, 0, 1.2)) + 0.25 * (0.5 + 0.5 * Math.sin(t * 3)) : 0,
      L('即時，不快轉', 'Real time'), COL.dim);
    /* 說明卡 */
    const rv = u < T_IGN ? 1 : !after ? 1 - 0.06 * burn : 0.94 * (1 - ease(seg(tau, 0, 0.3)));
    card(c, ease(seg(u, 0.2, 0.7)), L('火藥', 'gunpowder'), L('氣體、煙', 'gas, smoke'), rv, 1 - rv, t,
      u > T_IGN && tau < 0.6 ? 1 : 0, L('約 3 秒就反應完', 'All done in about 3 s'), ease(seg(u, 4.8, 5.3)), COL.coral);
    /* 蓋章與字幕 */
    C3.stamp(c, L('砰！', 'BANG!'), 120, 200, COL.coral, seg(u, T_BANG + 0.05, T_BANG + 0.5), 1, 36, 200);
    C3.stamp(c, L('極快：數秒', 'Very fast: seconds'), 450, 124, COL.coral, seg(u, 5.8, 6.3), 1, 30, 280);
    C3.title(c, k, L('鞭炮：點燃到爆炸只要數秒', 'Firecracker: seconds from lit to blast'));
    C3.caption(c, ease(seg(u, 6.6, 7.3)), L('點燃引信約 3 秒就爆炸：火藥一下子就變成氣體和煙', 'About 3 s after lighting, the powder has turned into gas and smoke'));
  }

  /* ══════════════ 第 2 步：銅像長銅綠（快轉數十年）══════════════ */
  const SX = 280, HY = 196;
  function bustPath(c) {
    c.beginPath();
    c.moveTo(SX - 86, 352);
    c.bezierCurveTo(SX - 88, 318, SX - 80, 292, SX - 50, 282);
    c.quadraticCurveTo(SX - 26, 274, SX - 20, 256);
    c.lineTo(SX - 18, 228); c.lineTo(SX + 18, 228); c.lineTo(SX + 20, 256);
    c.quadraticCurveTo(SX + 26, 274, SX + 50, 282);
    c.bezierCurveTo(SX + 80, 292, SX + 88, 318, SX + 86, 352);
    c.closePath();
    c.moveTo(SX + 38, HY); c.ellipse(SX, HY, 38, 47, 0, 0, TAU);
    c.moveTo(SX - 33, HY + 4); c.ellipse(SX - 38, HY + 4, 7, 13, 0, 0, TAU);
    c.moveTo(SX + 45, HY + 4); c.ellipse(SX + 38, HY + 4, 7, 13, 0, 0, TAU);
  }
  function pedestal(c, p) {
    /* 底座：上蓋板、石塊、底階；銅綠水痕往下染 */
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(SX + 8, BENCH + 1, 120, 7, 0, 0, TAU); c.fill();
    const sg = c.createLinearGradient(SX - 90, 0, SX + 90, 0); sg.addColorStop(0, '#6c7671'); sg.addColorStop(0.4, '#a3ada8'); sg.addColorStop(1, '#5d6762');
    c.fillStyle = sg; c.fillRect(SX - 88, 364, 176, 66);
    c.fillStyle = '#7d8782'; c.fillRect(SX - 104, 429, 208, 13);
    c.fillStyle = '#b4bdb8'; c.fillRect(SX - 100, 352, 200, 13);
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(SX - 100, 352, 200, 2); c.fillRect(SX - 104, 429, 208, 2);
    /* 石頭紋理 */
    c.strokeStyle = 'rgba(40,50,46,0.25)'; c.lineWidth = 1.2;
    for (let i = 0; i < 6; i++) { const y = 372 + i * 10; c.beginPath(); c.moveTo(SX - 88, y + 3 * hash(i)); c.lineTo(SX - 40 + 30 * hash(i + 2), y + 6 * hash(i + 1)); c.stroke(); }
    /* 銅牌（無字） */
    c.fillStyle = BRONZE_D; W5.rr(c, SX - 44, 382, 88, 32, 3); c.fill();
    c.fillStyle = C3.mixHex(BRONZE, PATINA_D, 0.8 * p); W5.rr(c, SX - 40, 386, 80, 24, 2); c.fill();
    c.strokeStyle = C3.mixHex(BRONZE_L, PATINA, p); c.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(SX - 30, 392 + i * 6); c.lineTo(SX + 30 - i * 12, 392 + i * 6); c.stroke(); }
    /* 綠色水痕 */
    for (let i = 0; i < 9; i++) {
      const d = 0.25 + 0.5 * hash(i + 200), g = clamp01((p - d) / (1 - d)); if (g <= 0) continue;
      const x = SX - 80 + 160 * hash(i + 210), len = 18 + 46 * hash(i + 220);
      const lg = c.createLinearGradient(0, 365, 0, 365 + len * g);
      lg.addColorStop(0, W5.rgba(PATINA, 0.55)); lg.addColorStop(1, W5.rgba(PATINA, 0));
      c.fillStyle = lg; c.fillRect(x, 365, 3 + 4 * hash(i + 230), len * g);
    }
  }
  function bust(c, s, p, glint) {
    const t = s.t;
    c.save(); bustPath(c); c.lineWidth = 4.6; c.strokeStyle = 'rgba(30,16,6,0.9)'; c.stroke(); c.restore();
    c.save(); bustPath(c);
    /* 銅：左暗、偏左亮、右暗；上方頭部有額頭高光 */
    const g = c.createLinearGradient(SX - 90, 0, SX + 90, 0);
    g.addColorStop(0, BRONZE_D); g.addColorStop(0.35, BRONZE_L); g.addColorStop(0.55, BRONZE); g.addColorStop(1, '#4a2a12');
    c.fillStyle = g; c.fill('nonzero');
    c.clip('nonzero');
    W5.glow(c, SX - 12, HY - 22, 36, '#ffd9a8', 0.35);
    const sh = c.createLinearGradient(0, 290, 0, 352); sh.addColorStop(0, 'rgba(40,20,8,0)'); sh.addColorStop(1, 'rgba(40,20,8,0.45)');
    c.fillStyle = sh; c.fillRect(SX - 90, 290, 180, 64);
    /* 頭髮（頭頂一層暗色＋髮絲） */
    c.fillStyle = 'rgba(60,32,12,0.55)';
    c.beginPath(); c.ellipse(SX, HY - 8, 40, 42, 0, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(SX + 20, HY - 26, SX, HY - 22); c.quadraticCurveTo(SX - 22, HY - 28, SX - 40, HY - 6); c.fill();
    c.strokeStyle = 'rgba(255,210,160,0.25)'; c.lineWidth = 1.4;
    for (let i = 0; i < 7; i++) { const x = SX - 30 + i * 10; c.beginPath(); c.moveTo(x, HY - 44 + Math.abs(i - 3) * 3); c.quadraticCurveTo(x + 6, HY - 36, x + 4, HY - 26 + Math.abs(i - 3) * 2); c.stroke(); }
    /* 五官（壓低對比的浮雕線） */
    c.strokeStyle = 'rgba(50,26,10,0.7)'; c.lineWidth = 2.2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(SX - 24, HY - 6); c.quadraticCurveTo(SX - 14, HY - 11, SX - 5, HY - 6); c.stroke();
    c.beginPath(); c.moveTo(SX + 5, HY - 6); c.quadraticCurveTo(SX + 14, HY - 11, SX + 24, HY - 6); c.stroke();
    c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(SX - 22, HY + 2); c.quadraticCurveTo(SX - 14, HY + 6, SX - 6, HY + 2); c.stroke();
    c.beginPath(); c.moveTo(SX + 6, HY + 2); c.quadraticCurveTo(SX + 14, HY + 6, SX + 22, HY + 2); c.stroke();
    c.beginPath(); c.moveTo(SX + 1, HY - 2); c.lineTo(SX + 4, HY + 18); c.quadraticCurveTo(SX, HY + 22, SX - 6, HY + 19); c.stroke();
    c.fillStyle = 'rgba(50,26,10,0.3)'; c.beginPath(); c.moveTo(SX + 2, HY - 2); c.lineTo(SX + 6, HY + 18); c.lineTo(SX + 12, HY + 14); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(SX - 11, HY + 30); c.quadraticCurveTo(SX, HY + 34, SX + 11, HY + 30); c.stroke();
    c.strokeStyle = 'rgba(50,26,10,0.45)'; c.beginPath(); c.moveTo(SX - 26, HY + 28); c.quadraticCurveTo(SX - 18, HY + 46, SX, HY + 47); c.quadraticCurveTo(SX + 18, HY + 46, SX + 26, HY + 28); c.stroke();
    /* 衣領與皺褶 */
    c.strokeStyle = 'rgba(50,26,10,0.6)'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(SX - 22, 254); c.quadraticCurveTo(SX - 10, 284, SX, 304); c.quadraticCurveTo(SX + 10, 284, SX + 22, 254); c.stroke();
    c.lineWidth = 1.8;
    for (const sx of [-1, 1]) {
      c.beginPath(); c.moveTo(SX + sx * 34, 284); c.quadraticCurveTo(SX + sx * 44, 316, SX + sx * 38, 350); c.stroke();
      c.beginPath(); c.moveTo(SX + sx * 60, 290); c.quadraticCurveTo(SX + sx * 66, 320, SX + sx * 62, 350); c.stroke();
    }
    /* ── 銅綠 ── */
    if (p > 0.001) {
      c.fillStyle = 'rgba(60,34,14,' + (0.35 * seg(p, 0, 0.3)) + ')'; c.fillRect(SX - 100, 140, 200, 220);   /* 先氧化變暗 */
      const wash = seg(p, 0.2, 1);
      const wg = c.createLinearGradient(0, 145, 0, 352); wg.addColorStop(0, W5.rgba(PATINA, 0.75 * wash)); wg.addColorStop(0.5, W5.rgba(PATINA_D, 0.4 * wash)); wg.addColorStop(1, W5.rgba(PATINA, 0.55 * wash));
      c.fillStyle = wg; c.fillRect(SX - 100, 140, 200, 220);
      /* 斑塊：頭頂、肩膀、衣褶凹處先長 */
      const spots = [[SX, 160, 0.05], [SX - 22, 168, 0.1], [SX + 22, 166, 0.12], [SX - 62, 292, 0.08], [SX + 62, 292, 0.1], [SX - 40, 286, 0.18], [SX + 40, 286, 0.2],
        [SX, 300, 0.25], [SX - 38, 224, 0.3], [SX + 38, 224, 0.32], [SX - 75, 330, 0.35], [SX + 75, 330, 0.38], [SX, 250, 0.4], [SX - 14, HY + 40, 0.45], [SX + 16, HY - 30, 0.22]];
      spots.forEach(([x, y, d], i) => {
        const gg = clamp01((p - d) / 0.5); if (gg <= 0) return;
        W5.glow(c, x, y, (18 + 14 * hash(i + 70)) * ease(gg), i % 2 ? PATINA : '#6fe0bd', 0.9 * Math.min(1, gg * 1.5));
      });
      /* 雨水流下的條紋 */
      for (let i = 0; i < 20; i++) {
        const d = 0.1 + 0.55 * hash(i + 120), gg = clamp01((p - d) / 0.45); if (gg <= 0) continue;
        const onHead = i < 9;
        const x0 = onHead ? SX - 30 + 60 * hash(i + 130) : SX + (hash(i + 140) < 0.5 ? -1 : 1) * (30 + 45 * hash(i + 150));
        const y0 = onHead ? HY - 30 + 20 * hash(i + 160) : 286 + 10 * hash(i + 170);
        const len = (onHead ? 50 + 40 * hash(i + 180) : 40 + 30 * hash(i + 190)) * ease(gg), w = 3 + 4 * hash(i + 195);
        c.fillStyle = W5.rgba(i % 3 ? PATINA : '#78e6c4', 0.75);
        c.beginPath(); c.moveTo(x0 - w / 2, y0);
        for (let j = 0; j <= 6; j++) { const q = j / 6; c.lineTo(x0 - w / 2 * (1 - q * 0.7) + 1.5 * Math.sin(q * 6 + i), y0 + len * q); }
        for (let j = 6; j >= 0; j--) { const q = j / 6; c.lineTo(x0 + w / 2 * (1 - q * 0.7) + 1.5 * Math.sin(q * 6 + i), y0 + len * q); }
        c.closePath(); c.fill();
      }
      /* 細小斑點 */
      for (let i = 0; i < 46; i++) {
        const d = hash(i + 300) * 0.8; if (p < d) continue;
        c.fillStyle = W5.rgba(i % 2 ? '#8af0cf' : PATINA_D, 0.8);
        c.beginPath(); c.arc(SX - 85 + 170 * hash(i + 310), 150 + 200 * hash(i + 320), 1.5 + 2 * hash(i + 330), 0, TAU); c.fill();
      }
      /* 常被摸、被雨沖的凸點（鼻尖、額頭）仍露一點銅色 */
      W5.glow(c, SX + 3, HY + 14, 7, BRONZE_L, 0.6 * p);
      W5.glow(c, SX - 8, HY - 20, 10, BRONZE_L, 0.35 * p);
    }
    /* 新銅像的反光掃過 */
    if (glint > 0.02 && glint < 0.98) {
      const gx = lerp(SX - 140, SX + 140, glint);
      const gg = c.createLinearGradient(gx - 30, 140, gx + 30, 200); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,240,210,0.45)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = gg; c.fillRect(SX - 100, 140, 200, 220);
    }
    c.restore();
    /* 緩慢的微光（任何時刻都有輕微變化） */
    W5.glow(c, SX - 16 + 6 * Math.sin(t * 0.9), HY - 24, 14, '#ffffff', 0.12 + 0.06 * Math.sin(t * 2.1));
  }
  /* 空氣中的分子飄向銅像（O₂、H₂O、CO₂） */
  const MOLS = [
    { kind: 'O2', x0: 90, y0: 120, x1: SX - 40, y1: 170, ph: 0.0, lab: true },
    { kind: 'H2O', x0: 520, y0: 220, x1: SX + 46, y1: 230, ph: 0.35, lab: true },
    { kind: 'CO2', x0: 80, y0: 280, x1: SX - 70, y1: 300, ph: 0.65, lab: true },
    { kind: 'H2O', x0: 70, y0: 200, x1: SX - 44, y1: 210, ph: 0.82, lab: false },
    { kind: 'O2', x0: 540, y0: 320, x1: SX + 78, y1: 320, ph: 0.15, lab: false },
    { kind: 'CO2', x0: 500, y0: 140, x1: SX + 30, y1: 162, ph: 0.55, lab: false }
  ];
  function molecules(c, t, a) {
    if (a <= 0.02) return;
    MOLS.forEach((m, i) => {
      const per = 4.2, cyc = t / per + m.ph, q = cyc - Math.floor(cyc);
      const qq = ease(q), x = lerp(m.x0, m.x1, qq) + 8 * Math.sin(t * 1.7 + i), y = lerp(m.y0, m.y1, qq) + 6 * Math.cos(t * 1.3 + i);
      const al = a * Math.min(1, q / 0.15) * (q > 0.85 ? (1 - q) / 0.15 : 1), ang = t * 0.8 + i;
      if (al <= 0.02) return;
      if (m.kind === 'O2') {
        C3.withA(c, al, () => { const dx = Math.cos(ang) * 8, dy = Math.sin(ang) * 8; C3.bond(c, x - dx, y - dy, x + dx, y + dy, { order: 2, lw: 2, gap: 4 }); C3.atom(c, x - dx, y - dy, 'O', 8.5); C3.atom(c, x + dx, y + dy, 'O', 8.5); });
      } else if (m.kind === 'H2O') C3.h2o(c, x, y, 9, ang, { a: al });
      else C3.co2(c, x, y, 7.5, ang, { a: al });
      if (m.lab) {
        const str = m.kind === 'O2' ? 'O₂' : m.kind === 'H2O' ? 'H₂O' : 'CO₂';
        T(c, al, str, x, y - 26, COL.white, 22, 'center');
      }
    });
  }

  function step2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, { bench: BENCH });
    const run = seg(u, 1.0, 7.2), yrs = 30 * (0.12 * ease(run) + 0.88 * run), p = yrs / 30;
    pedestal(c, p);
    molecules(c, t, ease(seg(u, 0.5, 1.2)) * (1 - 0.6 * seg(u, 7.6, 8.4)));
    bust(c, s, p, seg(u, 0.1, 1.0));
    T(c, 1, L('銅像', 'Bronze statue'), SX, 470, COL.dim, 22, 'center');
    /* 日曆＋讀數牌 */
    calendar(c, yrs, 1, COL.green, run > 0 && run < 1);
    const done = u > 7.2;
    readout(c, L('經過', 'Elapsed'), Math.floor(yrs + 1e-6) + L(' 年', ' yr'), done ? COL.green : COL.yellow,
      done ? (1 - seg(u, 7.2, 8.2)) + 0.25 * (0.5 + 0.5 * Math.sin(t * 3)) : 0,
      run > 0 && run < 1 ? L('▶▶ 快轉', '▶▶ Fast') : '', COL.coral);
    card(c, ease(seg(u, 0.2, 0.7)), L('銅', 'copper'), L('銅綠', 'verdigris'), 1 - 0.65 * p, 0.85 * p, t,
      run > 0 && run < 1 ? 1 : 0, L('約 30 年才長滿', 'About 30 years to cover it'), ease(seg(u, 7.3, 7.8)), COL.green);
    C3.stamp(c, L('中等：數十年', 'Medium: decades'), 468, 122, COL.green, seg(u, 7.6, 8.1), 1, 30, 240);
    C3.title(c, k, L('銅像長銅綠：要幾十年', 'Verdigris on bronze: decades'));
    C3.caption(c, ease(seg(u, 5.6, 6.3)), L('銅和空氣中的氧、水氣、二氧化碳慢慢反應，幾十年才長滿銅綠', 'Copper slowly reacts with oxygen, moisture and CO₂ — decades to turn green'));
  }

  /* ══════════════ 第 3 步：鐘乳石（快轉數百年）══════════════ */
  const CV = { x0: 20, y0: 84, x1: 580, y1: 478 };
  const MX = 300;
  const ceilY = x => 128 + 7 * Math.sin(x * 0.031 + 1) + 4 * Math.sin(x * 0.083);
  const floorY = x => 436 + 5 * Math.sin(x * 0.027 + 2) + 3 * Math.sin(x * 0.091);
  /* 鐘乳石：x 位置、長度、基部半寬 → 外形（往下尖） */
  function stalactite(c, x, len, bw, t, main) {
    const y0 = ceilY(x) - 6, tip = y0 + len;
    const edge = q => bw * Math.pow(1 - q, 0.85) * (1 + 0.08 * Math.sin(q * 9 + x)) + 2.2 * q;
    c.save();
    c.beginPath(); c.moveTo(x - bw, y0);
    for (let i = 0; i <= 14; i++) { const q = i / 14; c.lineTo(x - edge(q), y0 + len * q); }
    for (let i = 14; i >= 0; i--) { const q = i / 14; c.lineTo(x + edge(q), y0 + len * q); }
    c.closePath();
    const g = c.createLinearGradient(x - bw, 0, x + bw, 0);
    g.addColorStop(0, '#8d8572'); g.addColorStop(0.35, '#f3eee0'); g.addColorStop(0.6, CALC); g.addColorStop(1, '#6f6857');
    c.fillStyle = g; c.fill();
    c.save(); c.clip();
    /* 生長環紋 */
    c.strokeStyle = 'rgba(110,98,76,0.16)'; c.lineWidth = 1.2;
    for (let yy = y0 + 10; yy < tip; yy += 9) { c.beginPath(); c.moveTo(x - bw, yy); c.quadraticCurveTo(x, yy + 4, x + bw, yy); c.stroke(); }
    /* 濕亮條紋 */
    c.fillStyle = 'rgba(255,255,255,' + (0.25 + 0.08 * Math.sin(t * 2 + x)) + ')'; c.fillRect(x - bw * 0.42, y0, 3, len);
    /* 尖端半透明 */
    const tg = c.createLinearGradient(0, tip - 16, 0, tip); tg.addColorStop(0, 'rgba(200,235,245,0)'); tg.addColorStop(1, 'rgba(200,235,245,0.6)');
    c.fillStyle = tg; c.fillRect(x - bw, tip - 16, 2 * bw, 16);
    c.restore();
    c.strokeStyle = 'rgba(40,36,28,0.7)'; c.lineWidth = 1.6; c.stroke();
    c.restore();
    return tip;
  }
  function stalagmite(c, x, h, bw, t) {
    const y0 = floorY(x) + 4, top = y0 - h;
    c.save();
    c.beginPath(); c.moveTo(x - bw, y0);
    c.bezierCurveTo(x - bw * 0.55, y0 - h * 0.25, x - bw * 0.32, top + 6, x - 7, top + 1);
    c.quadraticCurveTo(x, top - 3, x + 7, top + 1);
    c.bezierCurveTo(x + bw * 0.32, top + 6, x + bw * 0.55, y0 - h * 0.25, x + bw, y0);
    c.closePath();
    const g = c.createLinearGradient(x - bw, 0, x + bw, 0);
    g.addColorStop(0, '#7f7764'); g.addColorStop(0.38, '#ece6d6'); g.addColorStop(0.62, '#cfc7b1'); g.addColorStop(1, '#5f5948');
    c.fillStyle = g; c.fill();
    c.save(); c.clip();
    c.strokeStyle = 'rgba(110,98,76,0.15)'; c.lineWidth = 1.2;
    for (let yy = y0 - 8; yy > top; yy -= 8) { c.beginPath(); c.moveTo(x - bw, yy); c.quadraticCurveTo(x, yy - 4, x + bw, yy); c.stroke(); }
    c.fillStyle = 'rgba(200,235,245,' + (0.3 + 0.1 * Math.sin(t * 3)) + ')'; c.beginPath(); c.ellipse(x, top + 3, 8, 3, 0, 0, TAU); c.fill();
    c.restore();
    c.strokeStyle = 'rgba(40,36,28,0.7)'; c.lineWidth = 1.6; c.stroke();
    c.restore();
    return top;
  }
  /* 一滴水：在尖端長大 → 落下 → 濺開；回傳是否正在濺（給閃光用） */
  function drip(c, x, tipY, landY, t, per, ph, big) {
    const cyc = t / per + ph, q = cyc - Math.floor(cyc), r = big ? 6 : 4;
    if (q < 0.6) {
      const g = q / 0.6, rr = r * (0.3 + 0.7 * g);
      c.fillStyle = 'rgba(170,220,245,0.85)'; c.beginPath(); c.ellipse(x, tipY + rr * 0.9, rr * 0.85, rr * (1 + 0.25 * g), 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(x - rr * 0.3, tipY + rr * 0.6, rr * 0.25, 0, TAU); c.fill();
    } else if (q < 0.82) {
      const f = (q - 0.6) / 0.22, y = lerp(tipY + r, landY - r, f * f);
      C3.drop(c, x, y, r, '#9fd6f2', 0.95);
    } else {
      const f = (q - 0.82) / 0.18;
      c.save(); c.globalAlpha = 1 - f; c.strokeStyle = 'rgba(190,230,250,0.9)'; c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(x, landY + 1, 4 + 16 * f, 2 + 3 * f, 0, 0, TAU); c.stroke();
      c.fillStyle = 'rgba(190,230,250,0.9)';
      for (let j = 0; j < 4; j++) { const an = -Math.PI * (0.15 + 0.7 * j / 3); c.beginPath(); c.arc(x + Math.cos(an) * 14 * f, landY + Math.sin(an) * 16 * f + 20 * f * f, 1.8, 0, TAU); c.fill(); }
      c.restore();
      if (big) W5.glow(c, x, landY, 18, '#ffffff', 0.5 * (1 - f));
    }
  }
  function cave(c, s, p) {
    const t = s.t;
    c.save(); W5.rr(c, CV.x0, CV.y0, CV.x1 - CV.x0, CV.y1 - CV.y0, 16); c.clip();
    /* 洞內空間：暗、帶一點燈光 */
    const bg = c.createLinearGradient(0, CV.y0, 0, CV.y1); bg.addColorStop(0, '#1c2723'); bg.addColorStop(1, '#141d1a');
    c.fillStyle = bg; c.fillRect(CV.x0, CV.y0, CV.x1 - CV.x0, CV.y1 - CV.y0);
    W5.glow(c, 330, 280, 260, '#ffcf8a', 0.10 + 0.015 * Math.sin(t * 1.3));
    /* 洞頂岩層 */
    c.beginPath(); c.moveTo(CV.x0, CV.y0);
    for (let x = CV.x0; x <= CV.x1; x += 8) c.lineTo(x, ceilY(x));
    c.lineTo(CV.x1, CV.y0); c.closePath();
    const rg = c.createLinearGradient(0, CV.y0, 0, 140); rg.addColorStop(0, '#2a3632'); rg.addColorStop(1, '#55625c');
    c.fillStyle = rg; c.fill();
    c.strokeStyle = 'rgba(246,243,234,0.10)'; c.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) { c.beginPath(); for (let x = CV.x0; x <= CV.x1; x += 10) c.lineTo(x, 96 + i * 10 + 3 * Math.sin(x * 0.05 + i)); c.stroke(); }
    /* 洞底 */
    c.beginPath(); c.moveTo(CV.x0, CV.y1);
    for (let x = CV.x0; x <= CV.x1; x += 8) c.lineTo(x, floorY(x));
    c.lineTo(CV.x1, CV.y1); c.closePath();
    const fg = c.createLinearGradient(0, 430, 0, CV.y1); fg.addColorStop(0, '#5a6660'); fg.addColorStop(1, '#2c3733');
    c.fillStyle = fg; c.fill();
    c.fillStyle = 'rgba(160,210,235,' + (0.18 + 0.05 * Math.sin(t * 1.6)) + ')'; c.beginPath(); c.ellipse(MX + 4, floorY(MX) + 10, 70, 5, 0, 0, TAU); c.fill();
    /* 小鐘乳石／石筍 */
    const small = [[92, 30 + 40 * p, 10, 2.6, 0.2], [165, 50 + 52 * p, 12, 2.1, 0.6], [528, 36 + 40 * p, 11, 2.9, 0.4], [560, 18 + 18 * p, 7, 3.4, 0.9]];
    small.forEach(([x, len, bw, per, ph], i) => {
      const tip = stalactite(c, x, len, bw, t, false);
      let land = floorY(x) + 2;
      if (i === 1) land = stalagmite(c, x, 8 + 30 * p, 16, t) + 2;
      if (i === 2) land = stalagmite(c, x, 6 + 24 * p, 14, t) + 2;
      drip(c, x, tip, land, t, per, ph, false);
    });
    /* 主角：大鐘乳石＋石筍 */
    const len = 40 + 120 * p, bw = 26 + 12 * p;
    const tip = stalactite(c, MX, len, bw, t, true);
    const top = stalagmite(c, MX, 14 + 86 * p, 34 + 18 * p, t);
    drip(c, MX, tip, top + 2, t, 1.15, 0.3, true);
    /* 沉積的閃光（每滴在尖端留下一點碳酸鈣） */
    const q = (t / 1.15 + 0.3) % 1;
    if (q > 0.58 && q < 0.75) { W5.glow(c, MX, tip, 14, '#fff6d8', 0.6 * Math.sin((q - 0.58) / 0.17 * Math.PI)); }
    c.restore();
    C3.panel(c, CV.x0, CV.y0, CV.x1 - CV.x0, CV.y1 - CV.y0, { bg: 'rgba(0,0,0,0)', col: 'rgba(246,243,234,0.28)' });
    return { tip, top, bw };
  }

  function step3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    const run = seg(u, 1.0, 7.4), yrs = 300 * (0.1 * ease(run) + 0.9 * run), p = yrs / 300;
    const g = cave(c, s, p);
    /* 標籤（引線） */
    const la = ease(seg(u, 0.4, 0.9)), yL = 196, xEdge = MX + Math.max(5, (26 + 12 * p) * Math.pow(1 - clamp01((yL - ceilY(MX) + 6) / (40 + 120 * p)), 0.85));
    if (yL < g.tip - 4) {
      C3.withA(c, la, () => { c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(388, yL); c.lineTo(xEdge + 4, yL); c.stroke(); });
      T(c, la, L('鐘乳石', 'Stalactite'), 394, yL, COL.white, 22, 'left');
    } else {
      C3.withA(c, la, () => { c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(388, yL); c.lineTo(MX + 10, g.tip - 30); c.stroke(); });
      T(c, la, L('鐘乳石', 'Stalactite'), 394, yL, COL.white, 22, 'left');
    }
    const yM = 404, mEdge = MX + (34 + 18 * p) * 0.6;
    C3.withA(c, la, () => { c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(388, yM); c.lineTo(Math.min(380, mEdge + 6), Math.max(yM, g.top + 14)); c.stroke(); });
    T(c, la, L('石筍', 'Stalagmite'), 394, yM, COL.white, 22, 'left');
    const da = ease(seg(u, 1.4, 1.9));
    C3.withA(c, da, () => { c.strokeStyle = 'rgba(159,214,242,0.7)'; c.lineWidth = 1.6; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(272, 304); c.lineTo(MX - 8, g.tip + 6); c.stroke(); c.setLineDash([]); });
    T(c, da, L('含碳酸氫鈣的水滴', 'Water with Ca(HCO₃)₂'), 34, 312, '#9fd6f2', 22, 'left');
    /* 日曆＋讀數牌 */
    calendar(c, yrs, 10, COL.coral, run > 0 && run < 1);
    const done = u > 7.4;
    readout(c, L('經過', 'Elapsed'), Math.round(yrs - (yrs % 10)) + L(' 年', ' yr'), done ? COL.coral : COL.yellow,
      done ? (1 - seg(u, 7.4, 8.4)) + 0.25 * (0.5 + 0.5 * Math.sin(t * 3)) : 0,
      run > 0 && run < 1 ? L('▶▶ 快轉', '▶▶ Fast') : '', COL.coral);
    card(c, ease(seg(u, 0.2, 0.7)), L('碳酸氫鈣', 'Ca(HCO₃)₂'), L('碳酸鈣', 'CaCO₃ (rock)'), 1 - 0.75 * p, 0.85 * p, t,
      run > 0 && run < 1 ? 1 : 0, L('約 300 年才長這麼長', 'About 300 years to grow'), ease(seg(u, 7.4, 7.9)), COL.coral);
    C3.stamp(c, L('極慢：數百年', 'Very slow: centuries'), 455, 300, COL.coral, seg(u, 7.7, 8.2), 1, 30, 262);
    C3.title(c, k, L('鐘乳石：要數百年以上', 'Stalactites: centuries'));
    C3.caption(c, ease(seg(u, 5.6, 6.3)), L('每滴水分解出一點點碳酸鈣，要數百年才長成鐘乳石和石筍', 'Each drop leaves a little CaCO₃ behind — centuries to grow a stalactite'));
  }

  /* ══════════════ 第 4 步：同一把尺 → 反應速率 ══════════════ */
  const AX0 = 70, AX1 = 900, AY = 186, V0 = -0.3, V1 = 10.4;
  const lx = v => AX0 + (v - V0) / (V1 - V0) * (AX1 - AX0);
  const TICKS = [[0, '1 秒', '1 s'], [1.778, '1 分鐘', '1 min'], [3.556, '1 小時', '1 hr'], [4.937, '1 天', '1 day'], [7.499, '1 年', '1 yr'], [9.499, '100 年', '100 yr']];
  function miniIcon(c, kind, x, y, a, t) {
    C3.withA(c, a, () => {
      if (kind === 0) {           /* 鞭炮 */
        const g = c.createLinearGradient(x - 11, 0, x + 11, 0); g.addColorStop(0, RED_D); g.addColorStop(0.35, '#f0554a'); g.addColorStop(1, '#5c100e');
        c.fillStyle = g; c.fillRect(x - 11, y - 44, 22, 44);
        c.fillStyle = GOLD; c.fillRect(x - 11, y - 39, 22, 5); c.fillRect(x - 11, y - 10, 22, 5);
        c.fillStyle = CLAY; c.beginPath(); c.ellipse(x, y - 44, 11, 3, 0, 0, TAU); c.fill();
        c.strokeStyle = FUSE; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 1, y - 44); c.quadraticCurveTo(x + 6, y - 58, x + 14, y - 60); c.stroke();
        const f = 0.7 + 0.3 * Math.sin(t * 14);
        W5.glow(c, x + 14, y - 60, 14 * f, '#ffd34d', 0.9);
        for (let i = 0; i < 4; i++) { const q = (t * 2.5 + i / 4) % 1, an = -1.2 + i * 0.7; c.fillStyle = W5.rgba('#ffe27a', 1 - q); c.beginPath(); c.arc(x + 14 + Math.cos(an) * 12 * q, y - 60 + Math.sin(an) * 12 * q, 1.8, 0, TAU); c.fill(); }
      } else if (kind === 1) {    /* 長了銅綠的胸像 */
        c.fillStyle = '#8a948f'; c.fillRect(x - 20, y - 8, 40, 8);
        const g = c.createLinearGradient(x - 20, 0, x + 20, 0); g.addColorStop(0, PATINA_D); g.addColorStop(0.4, '#7fe3c2'); g.addColorStop(1, '#22675a');
        c.fillStyle = g;
        c.beginPath(); c.moveTo(x - 20, y - 8); c.quadraticCurveTo(x - 20, y - 26, x - 6, y - 28); c.lineTo(x + 6, y - 28); c.quadraticCurveTo(x + 20, y - 26, x + 20, y - 8); c.closePath(); c.fill();
        c.beginPath(); c.ellipse(x, y - 40, 10, 13, 0, 0, TAU); c.fill();
        W5.glow(c, x - 3, y - 45, 6, '#ffffff', 0.25 + 0.15 * Math.sin(t * 2));
      } else {                    /* 鐘乳石 */
        c.fillStyle = '#55625c'; c.fillRect(x - 22, y - 60, 44, 8);
        const g = c.createLinearGradient(x - 10, 0, x + 10, 0); g.addColorStop(0, '#8d8572'); g.addColorStop(0.4, '#f3eee0'); g.addColorStop(1, '#6f6857');
        c.fillStyle = g; c.beginPath(); c.moveTo(x - 10, y - 52); c.lineTo(x + 10, y - 52); c.lineTo(x + 1.5, y - 22); c.lineTo(x - 1.5, y - 22); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(x - 13, y); c.quadraticCurveTo(x, y - 18, x + 13, y); c.closePath(); c.fill();
        const q = (t / 1.3) % 1;
        if (q < 0.5) { c.fillStyle = 'rgba(170,220,245,0.9)'; c.beginPath(); c.arc(x, y - 21 + 2 * q, 1.5 + 2.5 * q * 2, 0, TAU); c.fill(); }
        else C3.drop(c, x, lerp(y - 19, y - 9, ((q - 0.5) / 0.5) ** 2), 3, '#9fd6f2', 1);
      }
    });
  }
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    /* 尺：由左畫到右 */
    const ax = ease(seg(u, 0.1, 0.9));
    C3.withA(c, 1, () => {
      c.save(); c.lineCap = 'round';
      c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(AX0, AY); c.lineTo(lerp(AX0, AX1, ax), AY); c.stroke();
      if (ax > 0.98) W5.arrow(c, AX1 - 4, AY, AX1 + 16, AY, 'rgba(246,243,234,0.7)', 4, 14);
      /* 每一個 10 倍一條小刻度 */
      for (let v = 0; v <= 10; v++) { const x = lx(v); if (x > lerp(AX0, AX1, ax)) continue; c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, AY - 5); c.lineTo(x, AY + 5); c.stroke(); }
      c.restore();
    });
    TICKS.forEach(([v, zh, en], i) => {
      const x = lx(v), a = ease(seg(u, 0.3 + i * 0.16, 0.7 + i * 0.16));
      C3.withA(c, a, () => { c.strokeStyle = 'rgba(246,243,234,0.85)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, AY - 11); c.lineTo(x, AY + 11); c.stroke(); });
      T(c, a, L(zh, en), x, AY + 32, COL.dim, 22, 'center');
    });
    T(c, ease(seg(u, 1.2, 1.7)), L('時間（越往右越久，每一格多 10 倍）', 'Time (each step to the right is 10× longer)'), 480, AY + 58, COL.dim, 22, 'center', false, 760);
    /* 三件事落在尺上 */
    const items = [[0.477, 1.6, COL.coral, L('鞭炮：3 秒', 'Firecracker: 3 s'), 'L', 120], [8.977, 2.4, COL.green, L('銅綠：約 30 年', 'Verdigris: ~30 yr'), 'R', 122], [9.977, 3.2, COL.yellow, L('鐘乳石：約 300 年', 'Stalactite: ~300 yr'), 'R', 88]];
    items.forEach(([v, t0, col, txt, side, py], i) => {
      const a = ease(seg(u, t0, t0 + 0.5)), land = seg(u, t0, t0 + 0.5), x = lx(v);
      const iy = AY - 16 - (1 - ease(land)) * 60;
      miniIcon(c, i, x, iy, a, t);
      if (land >= 1) {
        const bump = seg(u, t0 + 0.5, t0 + 1.1);
        if (bump < 1) { c.save(); c.globalAlpha = 1 - bump; c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(x, AY, 8 + 26 * bump, 0, TAU); c.stroke(); c.restore(); }
      }
      C3.withA(c, a, () => { W5.glow(c, x, AY, 16 + 3 * Math.sin(t * 4 + i), col, 0.7); W5.ball(c, x, AY, 7, col); });
      const pa = ease(seg(u, t0 + 0.3, t0 + 0.8));
      const r = side === 'L' ? P(c, pa, txt, x + 26, py, col, 22, 'left') : P(c, pa, txt, i === 2 ? 940 : x - 30, py, col, 22, 'right');
      if (r && i > 0) C3.withA(c, pa, () => {
        c.save(); c.strokeStyle = W5.rgba(col, 0.7); c.lineWidth = 1.8; c.setLineDash([4, 4]);
        if (i === 2) { c.beginPath(); c.moveTo(x, py + r.h / 2); c.lineTo(x, iy - 62); c.stroke(); } else { c.beginPath(); c.moveTo(r.x + r.w, py); c.lineTo(x - 6, iy - 50); c.stroke(); } c.restore();
      });
    });
    /* 雙箭頭：差距 */
    const ga = ease(seg(u, 4.0, 4.7)), gy = AY + 97;
    C3.withA(c, ga, () => {
      const xa = lx(0.477), xb = lerp(xa, lx(9.977), ga);
      c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 3; c.beginPath(); c.moveTo(xa + 8, gy); c.lineTo(xb - 8, gy); c.stroke(); c.restore();
      W5.arrow(c, xa + 14, gy, xa, gy, COL.yellow, 3, 12); W5.arrow(c, xb - 14, gy, xb, gy, COL.yellow, 3, 12);
    });
    const gp = ease(seg(u, 4.5, 5.0));
    if (gp > 0.02) W5.glow(c, 480, gy, 110, COL.yellow, 0.18 * gp * (0.8 + 0.2 * Math.sin(t * 4)));
    P(c, gp, L('相差數十億倍！', 'Billions of times longer!'), 480, gy, COL.yellow, 24, 'center');
    /* 公式卡 */
    const fa = ease(seg(u, 5.1, 5.6)), FY0 = 306, FY1 = 472;
    C3.panel(c, 110, FY0, 740, FY1 - FY0, { a: fa, bg: 'rgba(11,26,21,0.92)', col: COL.teal, lw: 2.6, r: 14 });
    const ya = ease(seg(u, 5.4, 5.9)), yn1 = ease(seg(u, 5.9, 6.4)), yn2 = ease(seg(u, 6.3, 6.8)), yd = ease(seg(u, 6.8, 7.3));
    const NY = 338, BY = 362, DY = 388, FCX = 590;
    T(c, ya, L('反應速率 ＝', 'Reaction rate ='), 336, BY, COL.teal, 28, 'right');
    /* 分子：反應物減少量（珊瑚）或 生成物增加量（綠），三段分開淡入 */
    const sR = L('反應物減少量', 'Reactant used up'), sO = L('　或　', '  or  '), sP = L('生成物增加量', 'Product formed');
    c.save(); c.font = W5.font(24, false);
    const wR = c.measureText(sR).width, wO = c.measureText(sO).width, wP = c.measureText(sP).width; c.restore();
    const nx0 = FCX - (wR + wO + wP) / 2;
    T(c, yn1, sR, nx0, NY, COL.coral, 24, 'left');
    T(c, yn2, sO, nx0 + wR, NY, COL.white, 24, 'left');
    T(c, yn2, sP, nx0 + wR + wO, NY, COL.green, 24, 'left');
    C3.withA(c, yd, () => { c.save(); c.strokeStyle = COL.white; c.lineWidth = 2.5; const hw = (wR + wO + wP) / 2 + 10; c.beginPath(); c.moveTo(FCX - hw * yd, BY); c.lineTo(FCX + hw * yd, BY); c.stroke(); c.restore(); });
    T(c, yd, L('經歷的時間', 'Time taken'), FCX, DY, COL.yellow, 24, 'center');
    if (yd > 0.5) W5.glow(c, FCX, BY, 220, COL.teal, 0.07 + 0.04 * Math.sin(t * 3));
    C3.stamp(c, L('快慢用「反應速率」來比', 'Compare speeds by the rate'), 480, 434, COL.yellow, seg(u, 7.6, 8.1), 1, 26, 460);
    C3.title(c, k, L('用同一把尺比較 → 反應速率', 'One ruler → the reaction rate'));
    C3.caption(c, ease(seg(u, 8.5, 9.2)), L('同樣的變化量，花的時間越短，反應速率越大', 'For the same change, the shorter the time, the greater the rate'));
  }

  W5.register('speed', {
    canvas: 'cvs-speed',
    steps: [9, 9, 9, 10],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
