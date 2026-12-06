/* ==================================================================
   chem1_cross_1205_v1.js ｜ 實驗 4-1 十字消失：硫代硫酸鈉＋鹽酸（cvs-cross，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。本檔不改共用庫，器材畫法都寫在檔內。
   畫風與同課 chem1_measure／temp／conc… 一致：深色黑板底、說明卡、讀數牌、蓋章結論。
   錐形瓶、白紙十字、硫的顏色與動手做「實驗 4-1」（chem1_lab_th）一致：
     白紙 #f2f1ea、十字深墨色、溶液無色透明、混濁＝乳白帶黃、硫顆粒 #f2d64b、瓶底沉澱 #e9c93a。
   版面（四步都固定，不跳位）：
     左（x 20～330）＝側面：實驗桌上一張畫了黑十字的白紙，錐形瓶放在十字上（0.5 M Na₂S₂O₃ 10 mL＋水 40 mL）；
       瓶口正上方一隻眼睛（從瓶口往下看），虛線視線穿過瓶身到十字，箭頭指向中間的俯視圖。
     中（x 346～614）＝「從瓶口往下看」俯視圖：白紙＋黑十字，上面是錐形瓶的瓶底圓環與瓶口圓環；
       混濁與黃色硫顆粒疊在十字上；下方量條「看得到十字」100%→0%。
     右（x 636～940）＝說明卡：上半是秒錶（指針、已經過的扇形、按鈕會按下）＋讀數「t = … s」＋狀態；
       下半每步換內容（溶液配方／反應式與 SO₂ 小註／放大鏡看硫顆粒／記錄 t 與 1/t）。
   四步（steps [10,10,10,10]）：
     1 瓶底放十字 — 白紙滑進來，麥克筆自己畫出黑十字（側面與俯視同步）；裝好溶液的錐形瓶降落在十字正上方，
       溫度計插入、液柱升到 30°C 後拿出；眼睛出現在瓶口上方，俯視圖十字清清楚楚；蓋章「十字＝終點記號」。
     2 倒入鹽酸，開始計時 — 玻璃棒斜插入瓶口；10 mL 量筒（3 M 鹽酸 5 mL）由桌上移到瓶口左上方，
       依 AGENTS §3.2 倒液規範：順時針傾倒、封閉底部在左上高處、尖嘴貼住玻璃棒、量筒內液面永遠水平（面積守恆求傾角）、
       液體沿玻璃棒流進瓶中（不懸空）；液體一碰到溶液就按下秒錶（閃光）；倒完量筒放回、玻璃棒抽出；
       說明卡寫出 Na₂S₂O₃ + 2HCl → 2NaCl + H₂O + SO₂ + S↓ 與小註「真實實驗會產生 SO₂，要在通風處做」；
       蓋章「加酸＝按下秒錶」。秒錶 0 → 7.4 s，溶液開始微微混濁。
     3 黃色硫慢慢出現 — 秒錶 7.4 → 13.6 s：溶液本身不變色，而是越來越混濁（乳白帶黃的霧＋飄動的雲團），
       黃色固體小顆粒一顆顆出現、慢慢往下沉，瓶底積出一層黃色沉澱；俯視圖十字越來越淡，量條一路下降；
       說明卡放大鏡：透明的水裡有黃色固體小顆粒在下沉；蓋章「硫越多，十字越淡」。
     4 十字消失：記時間 t — 秒錶 13.6 → 15.0 s，十字完全看不見的那一刻停錶（按鈕按下、閃光），讀數定格 15.0 s；
       俯視圖「看不到十字了！」；之後硫繼續沉到瓶底（上層稍微變清，瓶底沉澱變厚，從上往下看仍被遮住）；
       說明卡記錄 30°C：t ＝ 15 s、速率 ∝ 1/t、1/15 ≈ 0.067；蓋章「記下 t ＝ 15 s」。
   【示意／簡化（黃區）】
     ① 30°C 約 15 s 遮住十字沿用原動手做的設定。畫面時間：第 2 步與第 4 步秒錶與畫面同速（1 秒＝1 秒）；
       第 3 步把 7.4→13.6 s 放慢在 10 秒內播完（約 0.62 倍），好看清楚變混濁的過程。
     ② 混濁程度（不透明度）取 (t/15)^2.6 的示意曲線：前幾秒幾乎清澈、後段快速變濁，15 s 時剛好完全遮住；
       量條「看得到十字」的百分比只是這條示意曲線，不是儀器量測值。
     ③ 黃色硫顆粒的數量、大小、下沉速度、雲團與瓶底沉澱厚度都是示意（位置由 W5.hash 決定，不用亂數）；
       真實的硫顆粒非常小，肉眼看到的主要是混濁，畫面把顆粒畫大一點好讓學生看見「是固體小顆粒、會下沉」。
     ④ 放大鏡中的顆粒形狀與大小只是示意，不是真實尺度。
     ⑤ 反應放出的 SO₂ 是無色氣體，畫面不畫，只在說明卡加小註「真實實驗會產生 SO₂，要在通風處做」。
     ⑥ 溫度計只在第 1 步插入量溫後拿出（避免擋住從瓶口往下看的視線）；之後以「30°C」標籤表示水溫；
       溫度計刻度、量筒刻度只畫線不寫數字。倒液時沒有「搖動錐形瓶」的動作（不畫手），以液面漣漪表示混合。
     ⑦ 不畫手：麥克筆、錐形瓶、溫度計、量筒、玻璃棒、秒錶按鈕都由器材自己移動。
   draw 為時間純函式（只看 s.n / s.u / s.t / s.k；隨機性一律 W5.hash）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const bump = k => (k <= 0 || k >= 1) ? 0 : Math.sin(Math.PI * k);

  /* ══════════════ 版面常數 ══════════════ */
  const BENCH = 446;
  const FX = 196, FB = 440, BWH = 100, NWH = 21, SHY = FB - 150, MOUTH = FB - 232, GT = 3;   /* 錐形瓶 */
  const LV0 = FB - 58, LV1 = FB - 64;                                                       /* 50 mL → 55 mL 液面 */
  const EYEX = FX, EYEY = 156;
  const VP0 = 84, VP1 = 468, MX0 = 346, MX1 = 614, VX = 480, VY = 266, VH = 112, VR = 100, ARM = 64;   /* 俯視圖 */
  const KX0 = 636, KX1 = 940, KC = (KX0 + KX1) / 2;                                         /* 說明卡 */
  const SWX = 706, SWY = 170, SWR = 50, RX = 852;                                           /* 秒錶、讀數欄 */
  const TLX = 180, TLY = 104;                                                               /* 左上旁白／印章位置 */
  const NEED = 15;
  const PAPER = '#f2f1ea', INK = '#1d2422', DEEP = '#0b1a15', C_OK = '#4ade80', DIM = '#cfdad5';
  const S_GRAIN = '#f2d64b', S_SED = '#e9c93a', HCL = 'rgba(205,234,255,0.62)', HCL_TOP = 'rgba(232,247,255,0.85)';
  const TEMP_TAG = { x: 300, y: 320 };

  /* 玻璃棒（第 2 步）：上端在瓶口左上方，穿過瓶頸斜靠在瓶內 */
  const RT = { x: FX - 32, y: 128 }, RB = { x: FX + 34, y: 404 }, ULIP = 0.1;
  const PLIP = { x: lerp(RT.x, RB.x, ULIP), y: lerp(RT.y, RB.y, ULIP) };
  /* 10 mL 量筒：局部座標原點＝筒口中心、+y 往筒底；右緣是倒液尖嘴 */
  const CR = 11, CH = 138, CRI = 9;
  const CYL_SHAPE = [[-CRI, 2], [CRI + 3, 0], [CRI, 7], [CRI, CH - 2], [-CRI, CH - 2]];
  const CYL_ML = 2 * CRI * (CH - 18) / 10;                                                  /* 每 mL 面積 */
  const CYL_LIP = [CR + 6, -2];
  const CYL_HOME = { x: 54, y: BENCH - 9 - CH };

  /* ══════════════ 時間模型 ══════════════ */
  /* tp：實驗經過的真實時間（秒，加入鹽酸那一刻＝0）；秒錶讀數 ts＝min(tp, 15) */
  const T_START = 2.6, TS2_END = 10 - T_START, TS3_END = 13.6, T_STOP4 = NEED - TS3_END;
  function expTime(s) {
    if (s.n === 1) return -1;
    if (s.n === 2) return s.u >= T_START ? s.u - T_START : -1;
    if (s.n === 3) return lerp(TS2_END, TS3_END, clamp01(s.u / 10));
    return TS3_END + s.u;
  }
  const opac = tp => tp <= 0 ? 0 : Math.pow(clamp01(tp / NEED), 2.6);
  const settleOf = tp => ease(clamp01((tp - NEED) / 8.6));

  function clipTop(c) { c.beginPath(); c.rect(0, 32, 960, 508); c.clip(); }
  function ell(c, cx, cy, rx, ry, a0, a1, ccw) { c.ellipse(cx, cy, rx, ry, 0, a0 == null ? 0 : a0, a1 == null ? TAU : a1, !!ccw); }

  /* ══════════════ 錐形瓶（側面） ══════════════ */
  const hwOut = y => y <= SHY ? NWH : lerp(NWH, BWH, clamp01((y - SHY) / (FB - SHY)));
  const hwIn = y => hwOut(y) - GT;
  function outerPath(c) {
    c.beginPath();
    c.moveTo(FX - NWH, MOUTH + 4); c.lineTo(FX - NWH, SHY - 6);
    c.quadraticCurveTo(FX - NWH, SHY + 4, FX - NWH - 5, SHY + 12);
    c.lineTo(FX - BWH + 5, FB - 12); c.quadraticCurveTo(FX - BWH - 1, FB, FX - BWH + 12, FB);
    c.lineTo(FX + BWH - 12, FB); c.quadraticCurveTo(FX + BWH + 1, FB, FX + BWH - 5, FB - 12);
    c.lineTo(FX + NWH + 5, SHY + 12); c.quadraticCurveTo(FX + NWH, SHY + 4, FX + NWH, SHY - 6);
    c.lineTo(FX + NWH, MOUTH + 4);
  }
  function innerPath(c) {
    const n = NWH - GT, b = BWH - GT, fb = FB - GT;
    c.beginPath();
    c.moveTo(FX - n, MOUTH + 2); c.lineTo(FX - n, SHY - 6);
    c.quadraticCurveTo(FX - n, SHY + 4, FX - n - 5, SHY + 12);
    c.lineTo(FX - b + 5, fb - 10); c.quadraticCurveTo(FX - b - 1, fb, FX - b + 12, fb);
    c.lineTo(FX + b - 12, fb); c.quadraticCurveTo(FX + b + 1, fb, FX + b - 5, fb - 10);
    c.lineTo(FX + n + 5, SHY + 12); c.quadraticCurveTo(FX + n, SHY + 4, FX + n, SHY - 6);
    c.lineTo(FX + n, MOUTH + 2); c.closePath();
  }
  const sedOf = (tp, o, st) => tp <= 0 ? 0 : 9 * o + 7 * st;
  const sedY = (x, sed) => FB - GT - sed * (1 - 0.3 * Math.pow((x - FX) / BWH, 2)) + 0.8 * Math.sin(x * 0.37) * Math.min(1, sed / 4);

  /* 瓶內：溶液、混濁、硫顆粒、沉澱（已 clip 在內腔） */
  function contents(c, lv, tp, t) {
    const o = opac(tp), st = settleOf(tp), sed = sedOf(tp, o, st);
    c.fillStyle = 'rgba(176,220,245,0.20)'; c.fillRect(FX - BWH, lv, 2 * BWH, FB - lv + 2);
    if (o > 0.002) {
      const g = c.createLinearGradient(0, lv, 0, FB);
      g.addColorStop(0, 'rgba(242,234,200,' + (0.85 * o * (1 - 0.75 * st)).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(242,234,200,' + (0.95 * o * (1 - 0.3 * st)).toFixed(3) + ')');
      c.fillStyle = g; c.fillRect(FX - BWH, lv, 2 * BWH, FB - lv + 2);
      /* 雲團（慢慢飄） */
      for (let i = 0; i < 7; i++) {
        const bx = FX + (hash(i * 3.1 + 0.2) - 0.5) * 110 + 10 * Math.sin(t * 0.35 + i * 1.9);
        const by = lerp(lv + 14, FB - 18, hash(i * 4.7 + 0.9)) + 5 * Math.sin(t * 0.5 + i), r = 28 + 26 * hash(i * 2.2 + 0.4);
        const al = 0.34 * o * (1 - 0.6 * st);
        const rg = c.createRadialGradient(bx, by, 0, bx, by, r);
        rg.addColorStop(0, 'rgba(252,246,216,' + al.toFixed(3) + ')'); rg.addColorStop(1, 'rgba(252,246,216,0)');
        c.fillStyle = rg; c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fill();
      }
    }
    /* 黃色硫顆粒：生成時刻 born 的分布讓「已生成比例」＝ o，生成後慢慢下沉，碰到沉澱就併入 */
    if (tp > 0) {
      const sedTop = FB - GT - sed;
      c.fillStyle = S_GRAIN;
      for (let i = 0; i < 220; i++) {
        const born = NEED * Math.pow(hash(i * 7.31 + 1.1), 1 / 2.6);
        if (born > tp) continue;
        const age = tp - born, v = 2.4 + 4.6 * hash(i * 3.77 + 2.3);
        const y = lerp(lv + 10, FB - 24, hash(i * 5.13 + 3.7)) + v * age;
        if (y > sedTop - 1.5) continue;
        const x = FX + (hash(i * 2.91 + 4.4) * 2 - 1) * (hwIn(y) - 7) + 1.6 * Math.sin(t * 0.8 + i * 1.7);
        c.globalAlpha = 0.88 * clamp01(age / 0.8);
        c.beginPath(); c.arc(x, y, 1.0 + 1.5 * hash(i * 6.7 + 5.5), 0, TAU); c.fill();
      }
      c.globalAlpha = 1;
    }
    /* 瓶底的黃色沉澱 */
    if (sed > 0.3) {
      const g = c.createLinearGradient(0, FB - GT - sed - 2, 0, FB);
      g.addColorStop(0, '#f3d84e'); g.addColorStop(1, '#d4ae2a');
      c.fillStyle = g; c.beginPath(); c.moveTo(FX - BWH, FB + 2);
      for (let x = FX - BWH + 2; x <= FX + BWH - 2; x += 4) c.lineTo(x, sedY(x, sed));
      c.lineTo(FX + BWH, FB + 2); c.closePath(); c.fill();
      const n = Math.round(46 * Math.min(1, sed / 6));
      for (let j = 0; j < n; j++) {
        const x = FX + (hash(j * 1.7 + 0.3) - 0.5) * 1.8 * (BWH - 16), y = FB - GT - 1 - hash(j * 2.3 + 0.8) * sed * 0.8;
        c.fillStyle = j % 3 ? 'rgba(255,246,170,0.85)' : 'rgba(170,130,20,0.55)';
        c.beginPath(); c.arc(x, y, 1.2, 0, TAU); c.fill();
      }
    }
  }
  /* st: {a, dy, lv, tp, t, rip:{x, k}} */
  function flask(c, st) {
    const a = st.a == null ? 1 : st.a; if (a <= 0.02) return;
    const lv = st.lv, t = st.t, tp = st.tp, o = opac(tp);
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(0, st.dy || 0);
    /* 紙上的影子、玻璃背面 */
    c.fillStyle = 'rgba(20,30,25,0.16)'; c.beginPath(); ell(c, FX + 4, FB + 1, BWH + 6, 5); c.fill();
    innerPath(c); c.fillStyle = 'rgba(190,230,245,0.07)'; c.fill();
    c.save(); innerPath(c); c.clip(); contents(c, lv, tp, t); c.restore();
    /* 液面（立體橢圓）＋漣漪 */
    const hw = hwIn(lv);
    c.fillStyle = 'rgba(215,240,255,' + (0.18 + 0.25 * o).toFixed(3) + ')'; c.beginPath(); ell(c, FX, lv, hw, 4.5); c.fill();
    c.strokeStyle = 'rgba(230,248,255,0.35)'; c.lineWidth = 1.2; c.beginPath(); ell(c, FX, lv, hw, 4.5, Math.PI, TAU); c.stroke();
    c.strokeStyle = 'rgba(235,250,255,0.8)'; c.lineWidth = 1.6; c.beginPath();
    for (let q = 0; q <= 40; q++) {
      const an = Math.PI * q / 40, x = FX + hw * Math.cos(an), y = lv + 4.5 * Math.sin(an) + 0.7 * Math.sin(an * 7 + t * 2.6);
      if (q) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.stroke();
    if (st.rip && st.rip.k > 0.01) {
      for (let q = 0; q < 3; q++) {
        const ph = ((t * 1.3 + q / 3) % 1), rr = 4 + ph * 34;
        c.strokeStyle = 'rgba(235,250,255,' + (0.6 * (1 - ph) * st.rip.k).toFixed(3) + ')'; c.lineWidth = 1.4;
        c.beginPath(); ell(c, st.rip.x, lv, Math.min(rr, hw - Math.abs(st.rip.x - FX)), rr * 0.16); c.stroke();
      }
    }
    /* 玻璃外框、內緣、瓶口唇 */
    outerPath(c); c.strokeStyle = 'rgba(220,240,255,0.88)'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.stroke();
    innerPath(c); c.strokeStyle = 'rgba(220,240,255,0.22)'; c.lineWidth = 1; c.stroke();
    c.fillStyle = 'rgba(220,240,255,0.22)'; W5.rr(c, FX - NWH - 4, MOUTH - 3, 2 * (NWH + 4), 8, 4); c.fill();
    c.strokeStyle = 'rgba(225,245,255,0.92)'; c.lineWidth = 2; c.stroke();
    /* 高光 */
    c.fillStyle = 'rgba(255,255,255,0.16)';
    c.beginPath(); c.moveTo(FX - NWH - 1, SHY + 22); c.lineTo(FX - BWH + 14, FB - 22); c.lineTo(FX - BWH + 22, FB - 22); c.lineTo(FX - NWH + 6, SHY + 22); c.closePath(); c.fill();
    W5.rr(c, FX - NWH + 4, MOUTH + 12, 3.5, SHY - MOUTH - 20, 1.7); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.07)';
    c.beginPath(); c.moveTo(FX + NWH + 2, SHY + 30); c.lineTo(FX + BWH - 20, FB - 30); c.lineTo(FX + BWH - 26, FB - 30); c.lineTo(FX + NWH - 2, SHY + 30); c.closePath(); c.fill();
    /* 刻度（只畫線） */
    c.strokeStyle = 'rgba(240,248,255,0.55)'; c.lineWidth = 1.6;
    [FB - 40, FB - 58, FB - 80, FB - 104].forEach((y, q) => {
      const xr = FX + hwOut(y) - 10; c.beginPath(); c.moveTo(xr - (q % 2 ? 10 : 16), y); c.lineTo(xr, y); c.stroke();
    });
    c.restore();
  }

  /* ══════════════ 白紙與十字（側面：紙平躺在桌上） ══════════════ */
  function paperSide(c, a, dx, k1, k2) {
    C3.withA(c, a, () => {
      c.save(); c.translate(dx, 0);
      const yb = FB - 10, yf = FB + 6;
      c.fillStyle = 'rgba(5,15,12,0.35)'; c.beginPath(); c.moveTo(FX - 128, yf + 3); c.lineTo(FX + 134, yf + 3); c.lineTo(FX + 130, yf); c.lineTo(FX - 130, yf); c.closePath(); c.fill();
      const g = c.createLinearGradient(0, yb, 0, yf); g.addColorStop(0, '#dedcd2'); g.addColorStop(1, PAPER);
      c.fillStyle = g; c.beginPath(); c.moveTo(FX - 112, yb); c.lineTo(FX + 112, yb); c.lineTo(FX + 130, yf); c.lineTo(FX - 130, yf); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(FX - 130, yf); c.lineTo(FX + 130, yf); c.stroke();
      c.fillStyle = INK;
      if (k1 > 0.01) { const x0 = FX - 62, x1 = x0 + 124 * k1; c.beginPath(); c.moveTo(x0, FB - 4.5); c.lineTo(x1, FB - 4.5); c.lineTo(x1 + 1, FB); c.lineTo(x0 - 1, FB); c.closePath(); c.fill(); }
      if (k2 > 0.01) { const y1 = lerp(yb + 1, yf - 1, k2); c.beginPath(); c.moveTo(FX - 6, yb + 1); c.lineTo(FX + 6, yb + 1); c.lineTo(FX + 6 + 1.5 * k2, y1); c.lineTo(FX - 6 - 1.5 * k2, y1); c.closePath(); c.fill(); }
      c.restore();
    });
  }

  /* ══════════════ 溫度計（直插入瓶中） ══════════════ */
  function thermo(c, a, dy, tc) {
    C3.withA(c, a, () => {
      const x = FX + 4, top = 132 + dy, bot = FB - 24 + dy, len = bot - top;
      c.fillStyle = 'rgba(230,245,255,0.16)'; W5.rr(c, x - 5, top, 10, len, 5); c.fill();
      c.strokeStyle = 'rgba(230,245,255,0.8)'; c.lineWidth = 1.6; c.stroke();
      const y0 = bot - 12, y100 = top + 14, colTop = lerp(y0, y100, tc / 100);
      c.fillStyle = '#ff5a4f'; c.fillRect(x - 1.8, colTop, 3.6, bot - colTop);
      W5.ball(c, x, bot, 7, '#ff5a4f'); c.strokeStyle = 'rgba(230,245,255,0.8)'; c.lineWidth = 1.4; c.beginPath(); c.arc(x, bot, 7, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(230,245,255,0.5)'; c.lineWidth = 1;
      for (let q = 1; q < 20; q++) { const y = lerp(y0, y100, q / 20); c.beginPath(); c.moveTo(x + 5, y); c.lineTo(x + (q % 5 ? 2 : 0), y); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(x - 3.5, top + 8, 1.4, len - 30);
    });
  }

  /* ══════════════ 玻璃棒 ══════════════ */
  function glassRod(c, x0, y0, x1, y1, a) {
    C3.withA(c, a, () => {
      c.lineCap = 'round';
      c.strokeStyle = 'rgba(200,230,245,0.35)'; c.lineWidth = 7; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
      c.strokeStyle = 'rgba(230,248,255,0.85)'; c.lineWidth = 1.4;
      const nx = -(y1 - y0), ny = x1 - x0, nl = Math.hypot(nx, ny), ox = nx / nl * 3.2, oy = ny / nl * 3.2;
      c.beginPath(); c.moveTo(x0 + ox, y0 + oy); c.lineTo(x1 + ox, y1 + oy); c.moveTo(x0 - ox, y0 - oy); c.lineTo(x1 - ox, y1 - oy); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x0 + ox * 0.3, y0 + oy * 0.3); c.lineTo(x1 + ox * 0.3, y1 + oy * 0.3); c.stroke();
    });
  }

  /* ══════════════ 量筒：液面永遠水平（面積守恆） ══════════════ */
  function rot2(x, y, a) { const cs = Math.cos(a), sn = Math.sin(a); return { x: x * cs - y * sn, y: x * sn + y * cs }; }
  function polyAreaBelow(pts, Y) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length], ip = p.y >= Y, iq = q.y >= Y;
      if (ip) out.push(p);
      if (ip !== iq) { const k = (Y - p.y) / (q.y - p.y); out.push({ x: p.x + (q.x - p.x) * k, y: Y }); }
    }
    let s = 0;
    for (let i = 0; i < out.length; i++) { const p = out[i], q = out[(i + 1) % out.length]; s += p.x * q.y - q.x * p.y; }
    return Math.abs(s) / 2;
  }
  function vesselLevel(shape, a, area) {
    const pts = shape.map(p => rot2(p[0], p[1], a));
    let lo = Infinity, hi = -Infinity;
    pts.forEach(p => { lo = Math.min(lo, p.y); hi = Math.max(hi, p.y); });
    if (area <= 0.5) return hi;
    for (let it = 0; it < 26; it++) { const mid = (lo + hi) / 2; if (polyAreaBelow(pts, mid) > area) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  function chordAtY(pts, Y) {
    const xs = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      if ((p.y <= Y && q.y > Y) || (q.y <= Y && p.y > Y)) xs.push(p.x + (q.x - p.x) * ((Y - p.y) / (q.y - p.y)));
    }
    if (xs.length < 2) return null;
    xs.sort((m, n) => m - n); return [xs[0], xs[xs.length - 1]];
  }
  function cylinder(c, ox, oy, ang, mL, a) {
    C3.withA(c, a, () => {
      /* 液體（世界座標的水平液面） */
      const area = mL * CYL_ML;
      if (area > 2) {
        const wp = CYL_SHAPE.map(p => { const q = rot2(p[0], p[1], ang); return { x: ox + q.x, y: oy + q.y }; });
        const sy = oy + vesselLevel(CYL_SHAPE, ang, area);
        c.save(); c.beginPath(); wp.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.clip();
        c.fillStyle = HCL; c.fillRect(ox - CH - 40, sy, 2 * CH + 80, 2 * CH);
        const ch = chordAtY(wp, sy + 0.6);
        if (ch) { c.strokeStyle = HCL_TOP; c.lineWidth = 2; c.beginPath(); c.moveTo(ch[0], sy + 0.6); c.lineTo(ch[1], sy + 0.6); c.stroke(); }
        c.restore();
      }
      /* 玻璃筒身、尖嘴、刻度、底座 */
      c.save(); c.translate(ox, oy); c.rotate(ang);
      c.fillStyle = 'rgba(190,230,245,0.10)'; c.fillRect(-CR, 0, 2 * CR, CH);
      c.strokeStyle = 'rgba(225,246,255,0.92)'; c.lineWidth = 2.2; c.lineJoin = 'round'; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-CR, 0); c.lineTo(-CR, CH); c.lineTo(CR, CH); c.lineTo(CR, 6); c.quadraticCurveTo(CR + 1, 1, CR + 6, -2); c.stroke();
      c.lineWidth = 1.6; c.beginPath(); ell(c, 0, 0, CR + 1, 3); c.stroke();
      c.strokeStyle = 'rgba(240,250,255,0.62)'; c.lineWidth = 1.2;
      for (let m = 1; m <= 10; m++) { const y = CH - 2 - (CH - 18) * m / 10; c.beginPath(); c.moveTo(-CR + 1, y); c.lineTo(-CR + (m % 5 ? 5 : 10), y); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,0.25)'; W5.rr(c, CR - 5, 10, 2.5, CH - 24, 1.2); c.fill();
      c.fillStyle = '#4f7f99'; c.beginPath(); c.moveTo(-CR - 2, CH); c.lineTo(CR + 2, CH); c.lineTo(CR + 14, CH + 9); c.lineTo(-CR - 14, CH + 9); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(200,230,245,0.7)'; c.lineWidth = 1.2; c.stroke();
      c.restore();
    });
  }
  /* 倒液姿勢：approach 0..1（由桌上移到玻璃棒）、pour 0..1（倒出）、back 0..1（放回桌上） */
  function pourPose(app, pour, back) {
    const tilt = pour > 0 && back <= 0 ? lerp(1.71, 1.92, ease(pour)) : 1.71 + (back > 0 ? 0.21 : 0);
    let ang, e;
    if (back > 0) { ang = lerp(tilt, 0, ease(back)); e = 1 - ease(back); }
    else if (pour > 0) { ang = tilt; e = 1; }
    else { ang = lerp(0, 1.71, ease(app)); e = ease(app); }
    const lr = rot2(CYL_LIP[0], CYL_LIP[1], ang), ax = PLIP.x - lr.x, ay = PLIP.y - lr.y;
    const arc = Math.sin(Math.PI * e) * 26;
    return { ox: lerp(CYL_HOME.x, ax, e), oy: lerp(CYL_HOME.y, ay, e) - arc, ang };
  }

  /* ══════════════ 眼睛（從瓶口往下看） ══════════════ */
  function eye(c, a, t) {
    if (a <= 0.02) return;
    const x = EYEX, y = EYEY, ph = (t / 3.4) % 1, lid = ph > 0.93 ? bump((ph - 0.93) / 0.07) : 0, open = 1 - 0.9 * lid;
    C3.withA(c, a, () => {
      /* 視線（虛線）往下穿過瓶口到十字 */
      c.save(); c.setLineDash([7, 6]); c.lineDashOffset = -t * 22; c.strokeStyle = 'rgba(77,210,255,0.55)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x - 7, y + 14); c.lineTo(FX - 22, FB - 6); c.moveTo(x + 7, y + 14); c.lineTo(FX + 22, FB - 6); c.stroke(); c.restore();
      /* 眼形 */
      const w = 26, h = 13 * open;
      c.fillStyle = '#f6f3ea'; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - h * 1.6, x + w, y); c.quadraticCurveTo(x, y + h * 1.6, x - w, y); c.closePath(); c.fill();
      c.save(); c.clip();
      const ig = c.createRadialGradient(x - 2, y - 2, 1, x, y, 10); ig.addColorStop(0, '#9fe7ff'); ig.addColorStop(1, '#1f7fa6');
      c.fillStyle = ig; c.beginPath(); c.arc(x, y + 3, 10, 0, TAU); c.fill();
      c.fillStyle = DEEP; c.beginPath(); c.arc(x, y + 3, 4.5, 0, TAU); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x - 3, y, 2.2, 0, TAU); c.fill();
      c.restore();
      c.strokeStyle = DEEP; c.lineWidth = 4; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - h * 1.6, x + w, y); c.quadraticCurveTo(x, y + h * 1.6, x - w, y); c.stroke();
      c.strokeStyle = '#f6f3ea'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - h * 1.6, x + w, y); c.stroke();
      c.lineCap = 'round'; c.lineWidth = 2;
      for (let q = -2; q <= 2; q++) { const lx = x + q * 9, ly = y - h * 0.8 - 1; c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + q * 2, ly - 6); c.stroke(); }
    });
    C3.curveArrow(c, x + 34, y - 4, 290, y - 22, MX0 - 6, y + 2, COL.teal, { a: a * 0.9, lw: 3, dash: [7, 5] });
  }

  /* ══════════════ 俯視圖 ══════════════ */
  function marker(c, x, y, a) {
    C3.withA(c, a, () => {
      c.save(); c.translate(x, y); c.rotate(0.64);
      c.fillStyle = 'rgba(0,0,0,0.18)'; W5.rr(c, -2, -70, 18, 58, 7); c.fill();
      c.fillStyle = '#20282a'; c.beginPath(); c.moveTo(-3, -12); c.lineTo(3, -12); c.lineTo(1, 0); c.lineTo(-1, 0); c.closePath(); c.fill();
      c.fillStyle = '#9aa6ab'; c.fillRect(-6, -18, 12, 7);
      const g = c.createLinearGradient(-8, 0, 8, 0); g.addColorStop(0, '#3c4a4c'); g.addColorStop(0.4, '#5d6d70'); g.addColorStop(1, '#232c2e');
      c.fillStyle = g; W5.rr(c, -8, -66, 16, 50, 4); c.fill();
      c.fillStyle = '#f6f3ea'; c.fillRect(-8, -50, 16, 9);
      c.fillStyle = '#20282a'; W5.rr(c, -9, -76, 18, 13, 4); c.fill();
      c.restore();
    });
  }
  /* st: {paperK, k1, k2, flaskK, tp, t, pen} */
  function topView(c, a, st) {
    const t = st.t, tp = st.tp, o = opac(tp), sett = settleOf(tp);
    C3.panel(c, MX0, VP0, MX1 - MX0, VP1 - VP0, { a, bg: 'rgba(11,26,21,0.88)', col: 'rgba(246,243,234,0.28)', lw: 2.2 });
    T(c, a, L('從瓶口往下看', 'View from the top'), VX, 110, COL.white, 22, 'center', false, 240);
    /* 白紙＋十字 */
    const pk = st.paperK;
    C3.withA(c, a * pk, () => {
      c.save(); c.translate(VX, VY); c.rotate(-0.035); c.scale(lerp(0.9, 1, pk), lerp(0.9, 1, pk));
      c.fillStyle = 'rgba(0,0,0,0.28)'; W5.rr(c, -VH + 5, -VH + 7, 2 * VH, 2 * VH, 3); c.fill();
      const g = c.createLinearGradient(-VH, -VH, VH, VH); g.addColorStop(0, '#f8f6ef'); g.addColorStop(1, '#e6e3d7');
      c.fillStyle = g; W5.rr(c, -VH, -VH, 2 * VH, 2 * VH, 3); c.fill();
      c.lineCap = 'round';
      const bar = (x0, y0, x1, y1) => {
        c.strokeStyle = 'rgba(29,36,34,0.22)'; c.lineWidth = 21; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
        c.strokeStyle = INK; c.lineWidth = 16; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
        c.strokeStyle = 'rgba(70,80,78,0.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y0 - 3); c.lineTo(x1, y1 - 3); c.stroke();
      };
      if (st.k1 > 0.01) bar(-ARM, 0, -ARM + 2 * ARM * st.k1, 0);
      if (st.k2 > 0.01) bar(0, -ARM, 0, -ARM + 2 * ARM * st.k2);
      c.restore();
    });
    /* 麥克筆（自己畫十字） */
    if (st.pen > 0.02) {
      const onV = st.k1 >= 1, kk = onV ? st.k2 : st.k1;
      const lx = onV ? 0 : -ARM + 2 * ARM * kk, ly = onV ? -ARM + 2 * ARM * kk : 0, r = rot2(lx, ly, -0.035);
      marker(c, VX + r.x, VY + r.y, a * st.pen);
    }
    /* 錐形瓶（從上面看：瓶底大圓環、瓶口小圓環） */
    const fk = st.flaskK;
    if (fk > 0.02) C3.withA(c, a * fk, () => {
      const sc = lerp(1.15, 1, ease(fk));
      c.save(); c.translate(VX, VY); c.scale(sc, sc);
      c.save(); c.beginPath(); c.arc(0, 0, VR - 3, 0, TAU); c.clip();
      c.fillStyle = 'rgba(170,215,240,0.12)'; c.fillRect(-VR, -VR, 2 * VR, 2 * VR);
      if (o > 0.002) {
        if (o >= 0.999) {
          const base = C3.mixHex('#f2eac8', '#e8cf5a', 0.65 * sett);
          const rg = c.createRadialGradient(0, 0, 0, 0, 0, VR);
          rg.addColorStop(0, base); rg.addColorStop(1, C3.mixHex(base, '#d9c06a', 0.35));
          c.fillStyle = rg; c.fillRect(-VR, -VR, 2 * VR, 2 * VR);
        } else {
          const rg = c.createRadialGradient(0, 0, 0, 0, 0, VR);
          rg.addColorStop(0, 'rgba(244,236,200,' + o.toFixed(3) + ')'); rg.addColorStop(1, 'rgba(234,222,170,' + o.toFixed(3) + ')');
          c.fillStyle = rg; c.fillRect(-VR, -VR, 2 * VR, 2 * VR);
        }
        /* 黃色顆粒（越來越多，微微閃動） */
        const n = Math.round(280 * Math.min(1, o + 0.3 * sett));
        for (let i = 0; i < n; i++) {
          const an = hash(i * 2.9 + 1.3) * TAU, r = Math.sqrt(hash(i * 4.7 + 2.1)) * (VR - 6);
          c.globalAlpha = (0.45 + 0.4 * hash(i * 8.1)) * (0.8 + 0.2 * Math.sin(t * 2 + i));
          c.fillStyle = i % 4 ? '#ecca36' : '#d9b326';
          c.beginPath(); c.arc(r * Math.cos(an), r * Math.sin(an), 1.2 + 2.2 * hash(i * 6.1 + 3.3), 0, TAU); c.fill();
        }
        c.globalAlpha = 1;
      }
      /* 液面反光（慢慢轉） */
      c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2.5; c.lineCap = 'round';
      for (let q = 0; q < 3; q++) { const r = 44 + q * 17, a0 = t * 0.25 + q * 2.1; c.beginPath(); c.arc(0, 0, r, a0, a0 + 0.35); c.stroke(); }
      c.restore();
      /* 瓶壁（圓錐）與圓環 */
      const wg = c.createRadialGradient(0, 0, 26, 0, 0, VR);
      wg.addColorStop(0, 'rgba(120,160,170,0)'); wg.addColorStop(1, 'rgba(120,160,170,0.18)');
      c.fillStyle = wg; c.beginPath(); c.arc(0, 0, VR, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(95,128,138,0.9)'; c.lineWidth = 3.2; c.beginPath(); c.arc(0, 0, VR, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(95,128,138,0.45)'; c.lineWidth = 1.3; c.beginPath(); c.arc(0, 0, VR - 6, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(95,128,138,0.85)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(95,128,138,0.5)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 29, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, VR - 12, 3.6, 4.4); c.stroke();
      c.restore();
    });
    /* 量條：看得到十字 */
    const vis = st.flaskK > 0.5 ? 1 - Math.min(1, o) : 1;
    T(c, a, L('看得到十字', 'Cross visible'), MX0 + 18, 408, DIM, 22, 'left', false, 170);
    T(c, a, Math.round(vis * 100) + '%', MX1 - 18, 408, vis > 0.5 ? C_OK : vis > 0.02 ? COL.yellow : COL.coral, 22, 'right', true);
    C3.meterBar(c, MX0 + 18, 428, MX1 - MX0 - 36, 18, vis, C3.mixHex('#ff8040', '#4ade80', vis), { a });
  }

  /* ══════════════ 說明卡（上半：秒錶＋讀數） ══════════════ */
  function stopwatch(c, ts, press, flash) {
    const x = SWX, y = SWY, r = SWR;
    c.save();
    c.fillStyle = '#9aa6ab'; c.fillRect(x - 5, y - r - 13 + press * 4, 10, 14);
    c.fillStyle = '#cfd6da'; W5.rr(c, x - 12, y - r - 22 + press * 5, 24, 10, 3); c.fill();
    c.save(); c.translate(x, y); c.rotate(-0.85); c.fillStyle = '#9aa6ab'; c.fillRect(-4, -r - 9, 8, 11); c.restore();
    const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, '#eef3f5'); g.addColorStop(1, '#6f7c81');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.fillStyle = '#f1ede2'; c.beginPath(); c.arc(x, y, r - 7, 0, TAU); c.fill();
    const ang = -Math.PI / 2 + (ts / 60) * TAU;
    if (ts > 0.05) { c.fillStyle = 'rgba(255,200,60,0.32)'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r - 9, -Math.PI / 2, ang); c.closePath(); c.fill(); }
    for (let i = 0; i < 60; i++) {
      const an = -Math.PI / 2 + i / 60 * TAU, big = i % 5 === 0, r0 = r - 9, r1 = r0 - (big ? 9 : 4);
      c.strokeStyle = '#26332f'; c.lineWidth = big ? 2.4 : 1.1;
      c.beginPath(); c.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); c.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); c.stroke();
    }
    c.strokeStyle = '#d8402a'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - Math.cos(ang) * 10, y - Math.sin(ang) * 10); c.lineTo(x + Math.cos(ang) * (r - 13), y + Math.sin(ang) * (r - 13)); c.stroke();
    c.fillStyle = '#26332f'; c.beginPath(); c.arc(x, y, 4.5, 0, TAU); c.fill();
    c.restore();
    if (flash > 0.02) { c.save(); c.globalAlpha = flash; c.strokeStyle = COL.yellow; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r + 6 + 14 * (1 - flash), 0, TAU); c.stroke(); c.restore(); }
  }
  /* mode: 'idle' | 'run' | 'stop' */
  function cardTop(c, s, a, ts, mode, press, flash) {
    C3.panel(c, KX0, VP0, KX1 - KX0, VP1 - VP0, { a, bg: 'rgba(11,26,21,0.9)', col: 'rgba(246,243,234,0.28)', lw: 2.2 });
    C3.withA(c, a, () => stopwatch(c, ts, press, flash));
    const col = mode === 'stop' ? COL.coral : mode === 'run' ? C_OK : DIM;
    T(c, a, L('秒錶', 'Stopwatch'), RX, 120, DIM, 22, 'center', false, 150);
    if (mode === 'stop') C3.withA(c, a, () => W5.glow(c, RX, 164, 70, COL.coral, 0.22 + 0.08 * Math.sin(s.t * 3)));
    T(c, a, ts.toFixed(1) + ' s', RX, 164, col, 38, 'center', true, 160);
    const blink = 0.55 + 0.45 * Math.sin(s.t * 5);
    if (mode === 'run') {
      C3.withA(c, a * blink, () => W5.ball(c, RX - 52, 212, 6, C_OK));
      T(c, a, L('計時中', 'Timing'), RX - 38, 212, C_OK, 22, 'left', false, 120);
    } else if (mode === 'stop') P(c, a, L('■ 停！', '■ Stop!'), RX, 212, COL.coral, 22, 'center', false, 150);
    else T(c, a, L('還沒開始', 'Not started'), RX, 212, DIM, 22, 'center', false, 150);
    C3.withA(c, a, () => { c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(KX0 + 16, 250); c.lineTo(KX1 - 16, 250); c.stroke(); });
  }
  const row = (c, a, l, r, y, col, rcol) => {
    T(c, a, l, KX0 + 18, y, col || COL.white, 22, 'left', false, r ? 190 : 268);
    if (r) T(c, a, r, KX1 - 18, y, rcol || COL.yellow, 22, 'right', true, 130);
  };
  const KT = (c, a, str, y, col, size, mono) => T(c, a, str, KC, y, col || COL.white, size || 22, 'center', mono, KX1 - KX0 - 28);
  function tempTag(c, a, tc, fl) {
    if (a <= 0.02) return;
    if (fl > 0.02) C3.withA(c, a, () => W5.glow(c, TEMP_TAG.x, TEMP_TAG.y, 50, COL.coral, 0.45 * fl));
    P(c, a, Math.round(tc) + '°C', TEMP_TAG.x, TEMP_TAG.y, '#ff9a8a', 22, 'center', true);
  }

  /* ══════════════ 第 1 步：瓶底放十字 ══════════════ */
  function step1(c, s) {
    const k = s.k, u = s.u, t = s.t;
    C3.backdrop(c, { bench: BENCH });
    const paperK = ease(seg(u, 0, 0.9)), k1 = ease(seg(u, 0.8, 1.6)), k2 = ease(seg(u, 1.6, 2.4));
    const fk = ease(seg(u, 2.5, 3.4)), land = bump(seg(u, 3.35, 3.9));
    const thIn = ease(seg(u, 3.8, 4.5)), thOut = ease(seg(u, 5.9, 6.6)), tc = lerp(22, 30, ease(seg(u, 4.5, 5.4)));
    paperSide(c, k * paperK, -60 * (1 - paperK), k1, k2);
    flask(c, { a: k * fk, dy: -70 * (1 - fk), lv: LV0, tp: -1, t, rip: { x: FX, k: land + 0.0 } });
    thermo(c, k * thIn * (1 - thOut), -110 * (1 - thIn) - 120 * thOut, tc);
    tempTag(c, k * ease(seg(u, 4.5, 4.9)), tc, bump(seg(u, 5.3, 6.0)));
    const eyeA = k * ease(seg(u, 6.6, 7.1));
    eye(c, eyeA, t);
    T(c, k * paperK, L('側面', 'Side view'), TLX, TLY, DIM, 22, 'center', false, 200);
    topView(c, k, { paperK, k1, k2, flaskK: fk, tp: -1, t, pen: seg(u, 0.7, 0.9) * (1 - seg(u, 2.4, 2.7)) });
    const gl = bump(seg(u, 7.0, 8.0));
    if (gl > 0.02) C3.withA(c, k, () => { c.strokeStyle = W5.rgba(COL.teal, 0.8 * gl); c.lineWidth = 5; c.beginPath(); c.arc(VX, VY, VR + 8, 0, TAU); c.stroke(); });
    P(c, k * ease(seg(u, 7.1, 7.5)), L('十字清清楚楚', 'Cross clearly seen'), VX, VY + 94, C_OK, 22, 'center', false, 250);
    /* 說明卡 */
    cardTop(c, s, k, 0, 'idle', 0, 0);
    row(c, k * ease(seg(u, 1.0, 1.4)), L('① 白紙畫上黑十字', '① Cross on white paper'), null, 274, COL.white);
    row(c, k * ease(seg(u, 2.6, 3.0)), L('② 錐形瓶裡裝：', '② In the flask:'), null, 306, COL.white);
    row(c, k * ease(seg(u, 2.9, 3.3)), '　0.5 M Na₂S₂O₃', '10 mL', 336, DIM);
    row(c, k * ease(seg(u, 3.2, 3.6)), L('　水', '　water'), '40 mL', 364, DIM);
    row(c, k * ease(seg(u, 5.4, 5.8)), L('③ 水溫', '③ Temperature'), '30°C', 394, COL.white, '#ff9a8a');
    C3.stamp(c, L('十字＝終點記號', 'Cross = finish line'), KC, 436, COL.coral, seg(u, 7.3, 7.9), k, 24, 280);
    C3.title(c, k, L('瓶底放十字', 'A cross under the flask'));
    C3.caption(c, C3.fin(s, 1, 7.8), L('每次都遮住同一個十字＝生成同樣多的硫，才能公平比較快慢', 'Same cross each time = same amount of sulfur: a fair comparison'), COL.yellow, 504);
  }

  /* ══════════════ 第 2 步：倒入鹽酸，開始計時 ══════════════ */
  function step2(c, s) {
    const k = s.k, u = s.u, t = s.t, tp = expTime(s), ts = Math.max(0, tp);
    C3.backdrop(c, { bench: BENCH });
    const app = seg(u, 1.0, 2.2), pour = seg(u, 2.3, 4.9), back = seg(u, 5.0, 6.0);
    const cylA = ease(seg(u, 0, 0.4)) * (1 - ease(seg(u, 6.1, 6.7)));
    const rodIn = ease(seg(u, 0.2, 0.9)), rodOut = ease(seg(u, 5.4, 6.2)), rodA = rodIn * (1 - rodOut);
    const lv = lerp(LV0, LV1, ease(pour));
    const flowing = pour > 0.01 && pour < 0.985 && back <= 0;
    /* 液體碰到玻棒與液面的位置 */
    const uEnd = clamp01((lv - RT.y) / (RB.y - RT.y)), ex = lerp(RT.x, RB.x, uEnd);
    paperSide(c, k, 0, 1, 1);
    flask(c, { a: k, lv, tp, t, rip: { x: ex, k: (flowing ? 1 : 0) + (pour >= 0.985 ? 1 - seg(u, 4.9, 6.4) : 0) } });
    tempTag(c, k, 30, 0);
    /* 玻璃棒（沿軸滑進、抽出） */
    const dl = -(1 - rodIn) * 90 - rodOut * 120, dx = (RB.x - RT.x), dy = (RB.y - RT.y), ln = Math.hypot(dx, dy);
    const ox = dx / ln * dl, oy = dy / ln * dl;
    glassRod(c, RT.x + ox, RT.y + oy, RB.x + ox, RB.y + oy, k * rodA);
    /* 液流：從尖嘴貼著玻璃棒流到瓶中液面 */
    if (flowing) C3.withA(c, k, () => {
      const nx = -0.973 * 2.6, ny = 0.233 * 2.6;
      c.strokeStyle = 'rgba(205,234,255,0.85)'; c.lineWidth = 4.2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(PLIP.x + nx, PLIP.y + ny + 1); c.lineTo(ex + nx, lv + ny); c.stroke();
      c.fillStyle = 'rgba(245,252,255,0.95)';
      for (let i = 0; i < 5; i++) { const q = (t * 1.6 + i / 5) % 1; c.beginPath(); c.arc(lerp(PLIP.x + nx, ex + nx, q), lerp(PLIP.y + ny + 1, lv + ny, q), 2, 0, TAU); c.fill(); }
    });
    /* 量筒 */
    const pose = pourPose(app, pour, back);
    cylinder(c, pose.ox, pose.oy, pose.ang, back > 0 ? 0 : lerp(5, 0, pour), k * cylA);
    const la = k * ease(seg(u, 0.3, 0.7)) * (1 - ease(seg(u, 0.95, 1.2)));
    T(c, la, L('3 M 鹽酸', '3 M HCl'), CYL_HOME.x + 4, 250, COL.white, 22, 'center', false, 100);
    T(c, la, '5 mL', CYL_HOME.x + 4, 280, COL.yellow, 22, 'center', true, 100);
    /* 開始計時 */
    const press = bump(seg(u, T_START - 0.15, T_START + 0.2)), sfl = u > T_START ? 1 - seg(u, T_START, T_START + 0.8) : 0;
    eye(c, k * ease(seg(u, 6.6, 7.1)), t);
    topView(c, k, { paperK: 1, k1: 1, k2: 1, flaskK: 1, tp, t, pen: 0 });
    cardTop(c, s, k, ts, u >= T_START ? 'run' : 'idle', press, sfl);
    if (sfl > 0.02) C3.flash(c, SWX, SWY, sfl * k, COL.yellow, 60);
    P(c, k * ease(seg(u, T_START, T_START + 0.3)) * (1 - ease(seg(u, 4.6, 5.0))), L('▶ 開始計時！', '▶ Start timing!'), 250, 104, C_OK, 22, 'center', false, 260);
    /* 說明卡下半 */
    KT(c, k * ease(seg(u, 1.0, 1.4)), L('倒入 3 M 鹽酸 5 mL', 'Pour in 3 M HCl, 5 mL'), 276, COL.white);
    KT(c, k * ease(seg(u, 3.2, 3.6)), 'Na₂S₂O₃ + 2HCl →', 314, COL.white);
    KT(c, k * ease(seg(u, 3.6, 4.0)), '2NaCl + H₂O + SO₂ + S↓', 344, COL.white);
    KT(c, k * ease(seg(u, 4.2, 4.6)), L('S↓：黃色固體（硫）', 'S↓ = yellow solid sulfur'), 378, COL.yellow);
    const na = k * ease(seg(u, 5.0, 5.4));
    C3.withA(c, na, () => { c.save(); c.setLineDash([6, 5]); c.strokeStyle = W5.rgba(COL.coral, 0.7); c.lineWidth = 2; W5.rr(c, KX0 + 14, 400, KX1 - KX0 - 28, 58, 10); c.stroke(); c.restore(); });
    KT(c, na, L('⚠ 真實實驗會產生 SO₂，', '⚠ Real runs give off SO₂:'), 416, '#ffb08a');
    KT(c, na, L('要在通風處做', 'use good ventilation'), 442, '#ffb08a');
    C3.stamp(c, L('加酸＝按下秒錶', 'Acid in = clock on'), TLX, TLY, COL.coral, seg(u, 7.4, 8.0), k, 24, 300);
    C3.title(c, k, L('倒入鹽酸，開始計時', 'Add the acid, start the clock'));
    C3.caption(c, C3.fin(s, 2, 7.9), L('鹽酸沿玻璃棒流進瓶中，一碰到溶液就按下秒錶', 'Acid runs down the rod: start the clock as it meets the solution'), COL.yellow, 504);
  }

  /* ══════════════ 第 3 步：黃色硫慢慢出現 ══════════════ */
  function loupeGrains(c, cx, cy, r, o, t) {
    c.fillStyle = 'rgba(150,205,235,0.20)'; c.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    c.fillStyle = 'rgba(242,234,200,' + (0.25 * o).toFixed(3) + ')'; c.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    const n = Math.round(10 + 26 * o);
    for (let j = 0; j < n; j++) {
      const sp = 7 + 9 * hash(j * 3.3 + 1), x = cx + (hash(j * 1.9 + 0.5) - 0.5) * 1.7 * r + 3 * Math.sin(t * 0.7 + j);
      const y = cy - r - 10 + ((hash(j * 2.7 + 0.2) * (2 * r + 20) + t * sp) % (2 * r + 20));
      const sz = 3 + 4 * hash(j * 4.1 + 2), rot = j + t * 0.3 * (hash(j) - 0.5);
      c.save(); c.translate(x, y); c.rotate(rot);
      c.fillStyle = S_GRAIN; c.strokeStyle = '#a8861a'; c.lineWidth = 1.2; c.beginPath();
      for (let q = 0; q < 6; q++) { const an = q / 6 * TAU, rr = sz * (0.7 + 0.5 * hash(j * 9 + q)); if (q) c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); else c.moveTo(Math.cos(an) * rr, Math.sin(an) * rr); }
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,250,210,0.85)'; c.beginPath(); c.arc(-sz * 0.25, -sz * 0.25, sz * 0.22, 0, TAU); c.fill();
      c.restore();
    }
  }
  function step3(c, s) {
    const k = s.k, u = s.u, t = s.t, tp = expTime(s), ts = tp, o = opac(tp);
    C3.backdrop(c, { bench: BENCH });
    paperSide(c, k, 0, 1, 1);
    flask(c, { a: k, lv: LV1, tp, t });
    tempTag(c, k, 30, 0);
    eye(c, k, t);
    topView(c, k, { paperK: 1, k1: 1, k2: 1, flaskK: 1, tp, t, pen: 0 });
    cardTop(c, s, k, ts, 'run', 0, 0);
    const la = k * ease(seg(u, 0.3, 0.9));
    C3.loupe(c, 704, 350, 62, la, cc => loupeGrains(cc, 704, 350, 62, o, t), { handle: false, rim: COL.yellow });
    T(c, k * ease(seg(u, 1.0, 1.4)), L('放大看', 'Close-up'), 784, 302, DIM, 22, 'left', false, 146);
    T(c, k * ease(seg(u, 1.6, 2.0)), L('黃色固體', 'Tiny yellow'), 784, 336, COL.yellow, 22, 'left', false, 146);
    T(c, k * ease(seg(u, 1.8, 2.2)), L('小顆粒', 'solid grains'), 784, 366, COL.yellow, 22, 'left', false, 146);
    T(c, k * ease(seg(u, 2.6, 3.0)), L('慢慢下沉 ↓', 'sinking ↓'), 784, 400, COL.white, 22, 'left', false, 146);
    KT(c, k * ease(seg(u, 4.4, 4.8)), L('溶液沒變色，是變混濁', 'Not dyed, just cloudy'), 446, COL.white);
    P(c, k * ease(seg(u, 0.6, 1.0)) * (1 - ease(seg(u, 7.2, 7.5))), L('溶液越來越混濁', 'Getting cloudier'), TLX, TLY, COL.white, 22, 'center', false, 300);
    C3.stamp(c, L('硫越多，十字越淡', 'More S, fainter cross'), TLX, TLY, COL.coral, seg(u, 7.6, 8.2), k, 24, 300);
    C3.title(c, k, L('黃色硫慢慢出現', 'Yellow sulfur slowly appears'));
    C3.caption(c, C3.fin(s, 3, 8.2), L('硫是黃色的固體小顆粒：越生越多，溶液越混濁，十字越來越淡', 'Tiny yellow sulfur grains build up: the liquid clouds and the cross fades'), COL.yellow, 504);
  }

  /* ══════════════ 第 4 步：十字消失：記時間 t ══════════════ */
  function step4(c, s) {
    const k = s.k, u = s.u, t = s.t, tp = expTime(s), ts = Math.min(NEED, tp), stopped = u >= T_STOP4;
    C3.backdrop(c, { bench: BENCH });
    paperSide(c, k, 0, 1, 1);
    flask(c, { a: k, lv: LV1, tp, t });
    tempTag(c, k, 30, 0);
    eye(c, k, t);
    topView(c, k, { paperK: 1, k1: 1, k2: 1, flaskK: 1, tp, t, pen: 0 });
    const press = bump(seg(u, T_STOP4 - 0.15, T_STOP4 + 0.2)), sfl = stopped ? 1 - seg(u, T_STOP4, T_STOP4 + 0.9) : 0;
    cardTop(c, s, k, ts, stopped ? 'stop' : 'run', press, sfl);
    if (sfl > 0.02) { C3.flash(c, SWX, SWY, sfl * k, COL.coral, 60); C3.flash(c, VX, VY, sfl * k, COL.yellow, 90); }
    P(c, k * ease(seg(u, 1.6, 2.0)), L('看不到十字了！', 'The cross is gone!'), VX, VY, COL.coral, 24, 'center', false, 250);
    row(c, k * ease(seg(u, 1.8, 2.2)), L('十字看不見 → 停錶', 'Cross gone → stop'), null, 276, COL.coral);
    row(c, k * ease(seg(u, 2.6, 3.0)), L('30°C 時', 'At 30°C'), 't = 15 s', 314, COL.white, COL.white);
    row(c, k * ease(seg(u, 3.4, 3.8)), L('反應速率', 'Rate'), '∝ 1/t', 350, COL.white, C_OK);
    row(c, k * ease(seg(u, 4.2, 4.6)), '1/t ＝ 1/15', '≈ 0.067', 386, DIM, C_OK);
    C3.stamp(c, L('記下 t ＝ 15 s', 'Record t = 15 s'), KC, 438, COL.coral, seg(u, 5.2, 5.8), k, 26, 280);
    P(c, k * ease(seg(u, 3.2, 3.6)), L('硫慢慢沉到瓶底', 'Sulfur slowly settles'), TLX, TLY, COL.yellow, 22, 'center', false, 300);
    C3.title(c, k, L('十字消失：記時間 t', 'Cross gone: record the time t'));
    C3.caption(c, C3.fin(s, 4, 6.6), L('十字剛好完全看不見就停錶：t 越短，反應越快（速率 ∝ 1/t）', 'Stop the moment the cross vanishes: shorter t = faster reaction (rate ∝ 1/t)'), COL.yellow, 504);
  }

  /* 動手做（chem1_lab_th）直接借用這組器材與倒液畫法（AGENTS 3.2 化學倒液規範），確保動畫與實驗台一致 */
  window.C1Cross = { paperSide, flask, glassRod, cylinder, pourPose, tempTag, BENCH, FX, FB, LV0, LV1, RT, RB, PLIP, CYL_HOME, NEED };

  W5.register('cross', {
    canvas: 'cvs-cross',
    steps: [10, 10, 10, 10],
    draw(c, s) {
      c.save(); clipTop(c);
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
      c.restore();
    }
  });
})();
