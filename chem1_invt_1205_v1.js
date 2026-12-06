/* ==================================================================
   chem1_invt_1205_v1.js ｜ 反應速率與時間成反比：R ∝ 1/t（cvs-invt，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。本檔不改共用庫，器材畫法都寫在檔內。
   接續上一支 chem1_cross（十字消失）：俯視圖（白紙＋黑十字＋錐形瓶瓶底／瓶口圓環＋乳白帶黃的混濁與黃色硫顆粒）、
     秒錶（金屬錶殼、龍頭按鈕、60 格刻度、紅色指針、已經過的黃色扇形）都沿用同一套畫法與配色。
   表格與 1/t－溫度圖的配色與動手做「實驗 4-1」（chem1_lab_th）一致：溫度白、時間 t 黃 #ffe066、1/t 綠 #4ade80。
   數據沿用原「硫代硫酸鈉」動手做：遮住十字所需時間 30°C 15 s、40°C 8 s、50°C 4 s、60°C 2.2 s。
   四步（steps [10,10,10,10]）：
     1 四個溫度各做一次 — 四條跑道（30／40／50／60°C）：每條上半是「從瓶口往下看」的俯視圖，下半是秒錶＋讀數。
       同時加入鹽酸（俯視圖液面漣漪）、同時按下秒錶；縮時播放，溶液越來越混濁、黃色硫顆粒越來越多，
       十字完全看不見的那一刻停錶（閃光、讀數變珊瑚色）：60°C 2.2 s 最先、接著 4 s、8 s，30°C 15 s 最後；
       蓋章「越熱，十字越快消失」。
     2 溫度越高，t 越短 — 左邊紀錄表：每列一個停住的小秒錶（指針停在 t）＋溫度＋時間 t，逐列記下；
       右邊 t－溫度長條圖：長條逐根長出（數字跟著跳），相鄰長條之間畫「約 ÷2」箭頭；蓋章「每升 10°C，t 約減半」。
     3 速率 R ∝ 1/t — 左卡：四個俯視圖都被遮住到同樣程度＝生成同樣多的硫 → 時間越短，反應越快 →
       速率＝同樣多的硫 ÷ t，蓋章「R ∝ 1/t」；右邊長條圖「倒過來」：黃色的 t 長條逐根縮下、綠色的 1/t 長條長出
       （1/15＝0.067、1/8＝0.125、1/4＝0.25、1/2.2＝0.45），最高的變最矮；相鄰之間標「×2」，膠囊「每升 10°C，1/t 約 ×2」。
     4 畫出 1/t－溫度圖 — 左邊紀錄表（溫度／t／1/t）逐列亮起，綠點從表格的 1/t 飛到圖上落點；
       指數擬合曲線由左往右畫出；兩個斜率三角：30→40°C +0.058、50→60°C +0.205（同樣 +10°C）；
       左下列出兩段增加量，蓋章「越來越陡」。
   【示意／簡化（黃區）】
     ① 四個 t 值沿用原動手做常數（15／8／4／2.2 s），1/t 取 0.067／0.125／0.25／0.45（1/2.2≈0.4545）。
     ② 第 1 步四條跑道「同時加酸、同時計時」並以縮時播放（畫面 1 秒≈實驗 2.3 秒，四個秒錶同一倍率），
       秒錶指針與讀數是真實的實驗時間；實際上課本是四個溫度各做一次，不必同時進行。
     ③ 混濁程度取 (經過時間/t)^2.6 的示意曲線（與 chem1_cross 相同），t 時刻剛好完全遮住十字；
       黃色硫顆粒數量、大小、位置都是示意（W5.hash 決定，不用亂數）。
     ④ 溫度用小溫度計圖示＋色籤表示，各溫度的水浴加熱過程不畫；鹽酸加入只以俯視圖液面漣漪表示。
     ⑤ 第 4 步的平滑曲線是 1/t＝0.0667·e^(0.064(T−30)) 的指數擬合，示意趨勢；四個點是實際數據；
       斜率三角的增加量用實際數據相減（0.125−0.067＝0.058、0.4545−0.25≈0.205）。
     ⑥ 不畫手；秒錶按鈕自己按下。draw 為時間純函式（只看 s.n / s.u / s.t / s.k）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const bump = k => (k <= 0 || k >= 1) ? 0 : Math.sin(Math.PI * k);

  /* ══════════════ 數據與配色 ══════════════ */
  const TS = [30, 40, 50, 60], TT = [15, 8, 4, 2.2];
  const INV = TT.map(t => 1 / t), INVS = ['0.067', '0.125', '0.25', '0.45'], FRAC = ['1/15', '1/8', '1/4', '1/2.2'];
  const TC = ['#4dd2ff', '#a9a4ff', '#ffa94d', '#ff6a5a'];          /* 溫度色籤：冷→熱 */
  const C_T = '#ffe066', C_R = '#4ade80', DIM = '#cfdad5', INK = '#1d2422', DEEP = '#0b1a15';
  const opac = (tp, need) => tp <= 0 ? 0 : Math.pow(clamp01(tp / need), 2.6);

  function clipTop(c) { c.beginPath(); c.rect(0, 32, 960, 508); c.clip(); }
  function ell(c, cx, cy, rx, ry) { c.ellipse(cx, cy, rx, ry, 0, 0, TAU); }

  /* ══════════════ 俯視圖（與 chem1_cross 同畫法；基準尺寸 × S） ══════════════ */
  const VH = 112, VR = 100, ARM = 64;
  function topView(c, cx, cy, S, o, t, seed, rip, a) {
    if (a <= 0.02) return;
    C3.withA(c, a, () => {
      c.save(); c.translate(cx, cy); c.scale(S, S);
      /* 白紙＋十字 */
      c.save(); c.rotate(-0.035);
      c.fillStyle = 'rgba(0,0,0,0.28)'; W5.rr(c, -VH + 5, -VH + 7, 2 * VH, 2 * VH, 3); c.fill();
      const g = c.createLinearGradient(-VH, -VH, VH, VH); g.addColorStop(0, '#f8f6ef'); g.addColorStop(1, '#e6e3d7');
      c.fillStyle = g; W5.rr(c, -VH, -VH, 2 * VH, 2 * VH, 3); c.fill();
      c.lineCap = 'round';
      const bar = (x0, y0, x1, y1) => {
        c.strokeStyle = 'rgba(29,36,34,0.22)'; c.lineWidth = 21; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
        c.strokeStyle = INK; c.lineWidth = 16; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
        c.strokeStyle = 'rgba(70,80,78,0.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y0 - 3); c.lineTo(x1, y1 - 3); c.stroke();
      };
      bar(-ARM, 0, ARM, 0); bar(0, -ARM, 0, ARM);
      c.restore();
      /* 瓶內（從上看） */
      c.save(); c.beginPath(); c.arc(0, 0, VR - 3, 0, TAU); c.clip();
      c.fillStyle = 'rgba(170,215,240,0.12)'; c.fillRect(-VR, -VR, 2 * VR, 2 * VR);
      if (o > 0.002) {
        const rg = c.createRadialGradient(0, 0, 0, 0, 0, VR);
        rg.addColorStop(0, 'rgba(244,236,200,' + o.toFixed(3) + ')'); rg.addColorStop(1, 'rgba(234,222,170,' + o.toFixed(3) + ')');
        c.fillStyle = rg; c.fillRect(-VR, -VR, 2 * VR, 2 * VR);
        const n = Math.round(260 * Math.min(1, o + 0.08));
        for (let i = 0; i < n; i++) {
          const an = hash(i * 2.9 + 1.3 + seed) * TAU, r = Math.sqrt(hash(i * 4.7 + 2.1 + seed)) * (VR - 6);
          c.globalAlpha = (0.45 + 0.4 * hash(i * 8.1 + seed)) * (0.8 + 0.2 * Math.sin(t * 2 + i));
          c.fillStyle = i % 4 ? '#ecca36' : '#d9b326';
          c.beginPath(); c.arc(r * Math.cos(an), r * Math.sin(an), 1.2 + 2.2 * hash(i * 6.1 + 3.3 + seed), 0, TAU); c.fill();
        }
        c.globalAlpha = 1;
      }
      /* 加酸的漣漪 */
      if (rip > 0 && rip < 1) {
        for (let q = 0; q < 3; q++) {
          const ph = clamp01(rip * 1.4 - q * 0.2); if (ph <= 0 || ph >= 1) continue;
          c.strokeStyle = 'rgba(235,250,255,' + (0.85 * (1 - ph)).toFixed(3) + ')'; c.lineWidth = 3;
          c.beginPath(); c.arc(0, 0, 10 + ph * (VR - 14), 0, TAU); c.stroke();
        }
      }
      c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2.5; c.lineCap = 'round';
      for (let q = 0; q < 3; q++) { const r = 44 + q * 17, a0 = t * 0.25 + q * 2.1 + seed; c.beginPath(); c.arc(0, 0, r, a0, a0 + 0.35); c.stroke(); }
      c.restore();
      /* 瓶壁與圓環 */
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
  }

  /* ══════════════ 秒錶（與 chem1_cross 同畫法；r 可縮放） ══════════════ */
  function stopwatch(c, x, y, r, ts, press, flash, a) {
    if (a <= 0.02) return;
    const k = r / 50;
    C3.withA(c, a, () => {
      c.save();
      c.fillStyle = '#9aa6ab'; c.fillRect(x - 5 * k, y - r - 13 * k + press * 4 * k, 10 * k, 14 * k);
      c.fillStyle = '#cfd6da'; W5.rr(c, x - 12 * k, y - r - 22 * k + press * 5 * k, 24 * k, 10 * k, 3 * k); c.fill();
      c.save(); c.translate(x, y); c.rotate(-0.85); c.fillStyle = '#9aa6ab'; c.fillRect(-4 * k, -r - 9 * k, 8 * k, 11 * k); c.restore();
      const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, '#eef3f5'); g.addColorStop(1, '#6f7c81');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      c.fillStyle = '#f1ede2'; c.beginPath(); c.arc(x, y, r - 7 * k, 0, TAU); c.fill();
      const ang = -Math.PI / 2 + (ts / 60) * TAU;
      if (ts > 0.05) { c.fillStyle = 'rgba(255,200,60,0.38)'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r - 9 * k, -Math.PI / 2, ang); c.closePath(); c.fill(); }
      for (let i = 0; i < 60; i++) {
        const big = i % 5 === 0; if (!big && r < 30) continue;
        const an = -Math.PI / 2 + i / 60 * TAU, r0 = r - 9 * k, r1 = r0 - (big ? 9 : 4) * k;
        c.strokeStyle = '#26332f'; c.lineWidth = big ? Math.max(1.2, 2.4 * k) : 1.1;
        c.beginPath(); c.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); c.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); c.stroke();
      }
      c.strokeStyle = '#d8402a'; c.lineWidth = Math.max(1.8, 3 * k); c.lineCap = 'round';
      c.beginPath(); c.moveTo(x - Math.cos(ang) * 10 * k, y - Math.sin(ang) * 10 * k); c.lineTo(x + Math.cos(ang) * (r - 13 * k), y + Math.sin(ang) * (r - 13 * k)); c.stroke();
      c.fillStyle = '#26332f'; c.beginPath(); c.arc(x, y, 4.5 * k + 1, 0, TAU); c.fill();
      c.restore();
      if (flash > 0.02) { c.save(); c.globalAlpha *= flash; c.strokeStyle = COL.yellow; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r + 6 + 14 * (1 - flash), 0, TAU); c.stroke(); c.restore(); }
    });
  }

  /* 小溫度計圖示 */
  function therm(c, x, y, h, frac, a) {
    C3.withA(c, a, () => {
      const top = y - h / 2, bot = y + h / 2 - 6;
      c.fillStyle = 'rgba(230,245,255,0.18)'; W5.rr(c, x - 4, top, 8, h - 6, 4); c.fill();
      c.strokeStyle = 'rgba(230,245,255,0.85)'; c.lineWidth = 1.4; c.stroke();
      const ct = lerp(bot - 2, top + 4, frac);
      c.fillStyle = '#ff5a4f'; c.fillRect(x - 1.6, ct, 3.2, bot - ct);
      W5.ball(c, x, bot + 1, 6, '#ff5a4f');
      c.strokeStyle = 'rgba(230,245,255,0.85)'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, bot + 1, 6, 0, TAU); c.stroke();
    });
  }
  /* 溫度色籤（小溫度計＋°C） */
  function tempTag(c, a, i, x, y) {
    if (a <= 0.02) return;
    therm(c, x - 40, y, 34, 0.3 + 0.17 * i, a);
    P(c, a, TS[i] + '°C', x + 10, y, TC[i], 24, 'center', true, 110);
  }

  /* 長條（有光澤） */
  function bar(c, x, base, w, h, col, a, t, seed) {
    if (h < 0.5 || a <= 0.02) return;
    C3.withA(c, a, () => {
      const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      g.addColorStop(0, C3.mixHex(col, '#0b1a15', 0.25)); g.addColorStop(0.45, col); g.addColorStop(1, C3.mixHex(col, '#0b1a15', 0.35));
      c.fillStyle = g; W5.rr(c, x - w / 2, base - h, w, h, Math.min(8, h / 2)); c.fill();
      c.save(); W5.rr(c, x - w / 2, base - h, w, h, Math.min(8, h / 2)); c.clip();
      const ph = ((t * 0.35 + seed * 0.27) % 1.6) - 0.3, yy = base - h * ph * 1.0;
      const sg = c.createLinearGradient(0, yy - 26, 0, yy + 26);
      sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.22)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = sg; c.fillRect(x - w / 2, yy - 26, w, 52);
      c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x - w / 2 + 6, base - h + 4, 4, Math.max(0, h - 8));
      c.restore();
    });
  }
  function axisLine(c, a, x0, y0, x1, y1) {
    C3.withA(c, a, () => {
      c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 2.4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x0, y1); c.lineTo(x0, y0); c.lineTo(x1, y0); c.stroke();
      c.fillStyle = 'rgba(246,243,234,0.7)';
      c.beginPath(); c.moveTo(x0, y1 - 10); c.lineTo(x0 - 6, y1 + 2); c.lineTo(x0 + 6, y1 + 2); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(x1 + 10, y0); c.lineTo(x1 - 2, y0 - 6); c.lineTo(x1 - 2, y0 + 6); c.closePath(); c.fill();
    });
  }
  function grid(c, a, x0, x1, ys) {
    C3.withA(c, a, () => {
      c.strokeStyle = 'rgba(246,243,234,0.10)'; c.lineWidth = 1.2; c.setLineDash([4, 6]);
      ys.forEach(y => { c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); });
      c.setLineDash([]);
    });
  }

  /* ══════════════ 第 1 步：四個溫度各做一次 ══════════════ */
  const LX = i => 132 + 232 * i, LW = 224, LTOP = 84, LBOT = 412;
  const U0 = 1.1, SPD = 15 / 6.4;                       /* 縮時倍率：畫面 1 秒 ≈ 實驗 2.34 秒 */
  const uStop = i => U0 + TT[i] / SPD;
  function step1(c, s) {
    const k = s.k, u = s.u, t = s.t;
    C3.backdrop(c, {});
    for (let i = 0; i < 4; i++) {
      const cx = LX(i), a = k * ease(seg(u, 0.1 + i * 0.12, 0.6 + i * 0.12));
      const tp = Math.max(0, (u - U0) * SPD), ts = Math.min(TT[i], tp), done = u >= uStop(i), o = u >= U0 ? opac(Math.min(tp, TT[i]), TT[i]) : 0;
      /* 跑道面板 */
      C3.panel(c, cx - LW / 2, LTOP, LW, LBOT - LTOP, { a, bg: 'rgba(11,26,21,0.86)', col: W5.rgba(TC[i], done ? 0.9 : 0.45), lw: done ? 3 : 2 });
      if (done) C3.withA(c, a, () => W5.glow(c, cx, 206, 110, TC[i], 0.10 + 0.05 * Math.sin(t * 2.4 + i)));
      tempTag(c, a, i, cx, 112);
      topView(c, cx, 214, 0.66, o, t, i * 17.3, seg(u, U0 - 0.05, U0 + 1.0), a);
      const sfl = done ? 1 - seg(u, uStop(i), uStop(i) + 0.9) : 0;
      if (sfl > 0.02) C3.flash(c, cx, 214, sfl * a, COL.yellow, 80);
      P(c, a * ease(seg(u, uStop(i) + 0.15, uStop(i) + 0.45)), L('看不到十字！', 'Cross gone!'), cx, 214, COL.coral, 22, 'center', false, 200);
      /* 秒錶＋讀數 */
      const press = bump(seg(u, U0 - 0.18, U0 + 0.18)) + bump(seg(u, uStop(i) - 0.15, uStop(i) + 0.2));
      const swf = (u >= U0 ? 1 - seg(u, U0, U0 + 0.7) : 0) * (done ? 0 : 1) + sfl;
      stopwatch(c, cx - 56, 352, 40, ts, press, swf, a);
      const col = done ? COL.coral : u >= U0 ? C_R : DIM;
      if (done) C3.withA(c, a, () => W5.glow(c, cx + 50, 338, 52, COL.coral, 0.2 + 0.08 * Math.sin(t * 3 + i)));
      T(c, a, ts.toFixed(1) + ' s', cx + 50, 338, col, 30, 'center', true, 108);
      if (done) P(c, a, L('■ 停！', '■ Stop!'), cx + 50, 378, COL.coral, 22, 'center', false, 108);
      else if (u >= U0) {
        C3.withA(c, a * (0.55 + 0.45 * Math.sin(t * 5)), () => W5.ball(c, cx + 8, 378, 5, C_R));
        T(c, a, L('計時中', 'Timing'), cx + 18, 378, C_R, 22, 'left', false, 90);
      } else T(c, a, L('準備', 'Ready'), cx + 50, 378, DIM, 22, 'center', false, 108);
    }
    /* 加酸提示（開始時）、縮時標籤 */
    P(c, k * ease(seg(u, U0 - 0.3, U0)) * (1 - ease(seg(u, U0 + 1.4, U0 + 1.8))), L('▶ 同時加酸，按下秒錶', '▶ Acid in, clocks on'), 480, 446, C_R, 22, 'center', false, 360);
    const ff = k * ease(seg(u, U0, U0 + 0.4)) * (1 - ease(seg(u, uStop(0) + 0.2, uStop(0) + 0.6)));
    P(c, ff * (0.75 + 0.25 * Math.sin(t * 6)), L('⏩ 縮時播放', '⏩ Time-lapse'), 860, 58, COL.teal, 22, 'center', false, 170);
    C3.stamp(c, L('越熱，十字越快消失', 'Hotter → cross gone sooner'), 480, 446, COL.coral, seg(u, 7.9, 8.5), k, 26, 420);
    C3.title(c, k, L('四個溫度各做一次', 'One run at each temperature'));
    C3.caption(c, C3.fin(s, 1, 8.4), L('每次都遮住同一個十字：60°C 只要 2.2 s，30°C 要 15 s', 'Same cross every time: 2.2 s at 60°C, but 15 s at 30°C'), COL.yellow, 504);
  }

  /* ══════════════ 第 2 步：溫度越高，t 越短（t－T 長條圖） ══════════════ */
  const TB = { x0: 24, x1: 334, cSw: 70, cT: 160, cV: 270, head: 112, row: i => 168 + 62 * i };
  const G2 = { x0: 436, x1: 916, base: 408, sc: 15.2 };   /* 每秒 15.2 px */
  const bx2 = i => G2.x0 + 60 + 120 * i;
  function step2(c, s) {
    const k = s.k, u = s.u, t = s.t;
    C3.backdrop(c, {});
    /* 左：紀錄表 */
    C3.panel(c, TB.x0, 84, TB.x1 - TB.x0, 384, { a: k, bg: 'rgba(11,26,21,0.88)', col: 'rgba(246,243,234,0.28)', lw: 2.2 });
    T(c, k, L('秒錶', 'Clock'), TB.cSw, TB.head, DIM, 22, 'center', false, 90);
    T(c, k, L('溫度', 'Temp'), TB.cT, TB.head, DIM, 22, 'center', false, 90);
    T(c, k, L('時間 t', 'Time t'), TB.cV, TB.head, DIM, 22, 'center', false, 110);
    C3.withA(c, k, () => { c.strokeStyle = 'rgba(246,243,234,0.22)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(TB.x0 + 14, 134); c.lineTo(TB.x1 - 14, 134); c.stroke(); });
    const t0s = [0.5, 1.6, 2.7, 3.8];
    for (let i = 0; i < 4; i++) {
      const y = TB.row(i), ra = k * ease(seg(u, t0s[i], t0s[i] + 0.4)), g = ease(seg(u, t0s[i] + 0.2, t0s[i] + 1.1));
      const hl = bump(seg(u, t0s[i], t0s[i] + 1.4));
      if (hl > 0.02) C3.withA(c, k * hl, () => { c.fillStyle = 'rgba(255,224,102,0.13)'; W5.rr(c, TB.x0 + 8, y - 28, TB.x1 - TB.x0 - 16, 56, 8); c.fill(); });
      stopwatch(c, TB.cSw, y + 3, 22, TT[i] * g, 0, hl * 0.8, ra);
      C3.withA(c, ra, () => W5.ball(c, TB.cT - 46, y, 6, TC[i]));
      T(c, ra, TS[i] + '°C', TB.cT + 4, y, COL.white, 24, 'center', true, 90);
      T(c, ra * ease(seg(u, t0s[i] + 0.2, t0s[i] + 0.5)), (g >= 1 ? String(TT[i]) : (TT[i] * g).toFixed(1)) + ' s', TB.cV, y, C_T, 24, 'center', true, 110);
    }
    T(c, k * ease(seg(u, 4.6, 5.0)), L('t：遮住十字所需時間', 't: time to hide the cross'), (TB.x0 + TB.x1) / 2, 430, DIM, 22, 'center', false, 290);
    /* 右：長條圖 */
    C3.panel(c, 352, 84, 592, 384, { a: k, bg: 'rgba(11,26,21,0.72)', col: 'rgba(246,243,234,0.2)', lw: 2 });
    const ga = k * ease(seg(u, 0.2, 0.7));
    grid(c, ga, G2.x0, G2.x1, [5, 10, 15].map(v => G2.base - v * G2.sc));
    axisLine(c, ga, G2.x0, G2.base, G2.x1, 152);
    [0, 5, 10, 15].forEach(v => T(c, ga, String(v), G2.x0 - 12, G2.base - v * G2.sc, DIM, 22, 'right', true));
    T(c, ga, L('時間 t（s）', 'Time t (s)'), G2.x0, 118, COL.white, 22, 'center', false, 170);
    for (let i = 0; i < 4; i++) {
      const x = bx2(i), g = ease(seg(u, t0s[i] + 0.2, t0s[i] + 1.1)), h = TT[i] * G2.sc * g;
      T(c, ga, TS[i] + '°C', x, G2.base + 26, TC[i], 22, 'center', true, 100);
      bar(c, x, G2.base, 68, h, C_T, k, t, i);
      T(c, k * ease(seg(u, t0s[i] + 0.2, t0s[i] + 0.5)), (g >= 1 ? String(TT[i]) : (TT[i] * g).toFixed(1)) + ' s', x, G2.base - h - 20, C_T, 22, 'center', true, 100);
    }
    /* 約 ÷2 箭頭 */
    for (let i = 0; i < 3; i++) {
      const a = k * ease(seg(u, 5.1 + 0.6 * i, 5.6 + 0.6 * i)); if (a <= 0.02) continue;
      const ly = j => G2.base - TT[j] * G2.sc - 20;
      const xa = bx2(i) + 34, ya = ly(i), lx = bx2(i + 1), lyy = ly(i + 1) - 36, xb = lx - 36;
      C3.curveArrow(c, xa, ya, xb - 6, ya, xb, lyy, COL.coral, { a, lw: 3, dash: [7, 5], k: ease(seg(u, 5.1 + 0.6 * i, 5.7 + 0.6 * i)) });
      P(c, a, L('約÷2', '≈÷2'), lx, lyy, COL.coral, 22, 'center', false, 80);
    }
    C3.stamp(c, L('每升 10°C，t 約減半', '+10°C → t about halves'), 774, 168, COL.coral, seg(u, 7.2, 7.8), k, 24, 290);
    C3.title(c, k, L('溫度越高，t 越短', 'Hotter, shorter t'));
    C3.caption(c, C3.fin(s, 2, 7.8), L('把四個秒錶記下來：每升高 10°C，遮住十字的時間大約變成一半', 'Record the four clocks: each 10°C rise cuts the time to about half'), COL.yellow, 504);
  }

  /* ══════════════ 第 3 步：速率 R ∝ 1/t ══════════════ */
  const G3 = { x0: 486, x1: 916, base: 392, tsc: 15.2, rsc: 520 };
  const bx3 = i => G3.x0 + 58 + 112 * i;
  function step3(c, s) {
    const k = s.k, u = s.u, t = s.t;
    C3.backdrop(c, {});
    /* 左卡：同樣被遮住＝同樣多的硫 */
    C3.panel(c, 24, 84, 392, 384, { a: k, bg: 'rgba(11,26,21,0.88)', col: 'rgba(246,243,234,0.28)', lw: 2.2 });
    T(c, k * ease(seg(u, 0.2, 0.6)), L('四次都遮住同一個十字', 'All four hide the same cross'), 220, 110, COL.white, 22, 'center', false, 360);
    for (let i = 0; i < 4; i++) {
      const x = 82 + 92 * i, a = k * ease(seg(u, 0.4 + 0.3 * i, 0.9 + 0.3 * i));
      topView(c, x, 170, 0.32, 1, t, i * 17.3, 0, a);
      T(c, a, TS[i] + '°C', x, 228, TC[i], 22, 'center', true, 84);
      if (i < 3) T(c, k * ease(seg(u, 1.6, 2.0)), '＝', x + 46, 170, COL.white, 22, 'center', false, 30);
    }
    const sa = k * ease(seg(u, 2.0, 2.4));
    /* 同樣多的硫：四小堆一樣高 */
    C3.withA(c, sa, () => {
      for (let i = 0; i < 4; i++) {
        const x = 52 + 26 * i, y = 268;
        c.fillStyle = '#e9c93a'; c.beginPath(); c.moveTo(x - 12, y + 9); c.quadraticCurveTo(x, y - 16 - 1.5 * Math.sin(t * 2 + i), x + 12, y + 9); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,246,170,0.9)'; c.beginPath(); c.arc(x - 2, y - 1, 1.6, 0, TAU); c.fill();
      }
    });
    T(c, sa, L('＝ 生成同樣多的硫', '= same sulfur formed'), 160, 266, C_T, 22, 'left', false, 240);
    T(c, k * ease(seg(u, 3.0, 3.4)), L('時間 t 越短 → 反應越快', 'Shorter t → faster reaction'), 220, 314, COL.white, 22, 'center', false, 360);
    T(c, k * ease(seg(u, 4.0, 4.4)), L('速率 ＝ 同樣多的硫 ÷ t', 'Rate = same sulfur ÷ t'), 220, 358, DIM, 22, 'center', false, 360);
    C3.stamp(c, 'R ∝ 1/t', 220, 418, COL.coral, seg(u, 6.9, 7.5), k, 32, 260);
    /* 右：t 長條「倒過來」變成 1/t 長條 */
    C3.panel(c, 432, 84, 512, 384, { a: k, bg: 'rgba(11,26,21,0.72)', col: 'rgba(246,243,234,0.2)', lw: 2 });
    const flip = i => ease(seg(u, 3.6 + 0.75 * i, 4.4 + 0.75 * i));
    const allF = ease(seg(u, 3.4, 3.9));
    axisLine(c, k, G3.x0, G3.base, G3.x1, 128);
    T(c, k * (1 - allF), L('時間 t（s）', 'Time t (s)'), G3.x0 + 16, 112, C_T, 22, 'left', false, 170);
    T(c, k * allF, L('速率 1/t（1/s）', 'Rate 1/t (1/s)'), G3.x0 + 16, 112, C_R, 22, 'left', false, 220);
    for (let i = 0; i < 4; i++) {
      const x = bx3(i), f = flip(i);
      T(c, k, TS[i] + '°C', x, G3.base + 24, TC[i], 22, 'center', true, 96);
      const ht = TT[i] * G3.tsc * (1 - f), hr = INV[i] * G3.rsc * f;
      bar(c, x, G3.base, 64, ht, C_T, k * (0.35 + 0.65 * (1 - f)), t, i);
      bar(c, x, G3.base, 64, hr, C_R, k, t, i + 4);
      if (f > 0.02 && f < 0.98) C3.withA(c, k * bump(f), () => W5.glow(c, x, G3.base - Math.max(ht, hr), 36, C_R, 0.5));
      T(c, k * (1 - ease(seg(f, 0, 0.4))), TT[i] + ' s', x, G3.base - ht - 20, C_T, 22, 'center', true, 96);
      T(c, k * ease(seg(f, 0.5, 1)), INVS[i], x, G3.base - hr - 20, C_R, 22, 'center', true, 96);
      T(c, k * ease(seg(f, 0, 0.5)), FRAC[i], x, G3.base + 54, DIM, 22, 'center', true, 96);
    }
    for (let i = 0; i < 3; i++) {
      const a = k * ease(seg(u, 6.8 + 0.25 * i, 7.2 + 0.25 * i)); if (a <= 0.02) continue;
      const xa = bx3(i) + 6, ya = G3.base - INV[i] * G3.rsc - 40, xb = bx3(i + 1) - 52, yb = G3.base - INV[i + 1] * G3.rsc - 24;
      C3.curveArrow(c, xa, ya, xa + 20, Math.min(ya, yb) - 24, xb, yb, C_R, { a: a * 0.9, lw: 3, dash: [7, 5] });
      T(c, a, '×2', (xa + xb) / 2 + 4, Math.min(ya, yb) - 26, C_R, 22, 'center', true, 50);
    }
    P(c, k * ease(seg(u, 7.6, 8.0)), L('每升 10°C，1/t 約 ×2', '+10°C → 1/t about ×2'), 640, 168, C_R, 22, 'center', false, 270);
    C3.title(c, k, L('速率 R ∝ 1/t', 'Rate R ∝ 1/t'));
    C3.caption(c, C3.fin(s, 3, 7.9), L('反應量相同：時間減半，速率就加倍——最長的 t，變成最小的 1/t', 'Same amount reacts: half the time, double the rate — longest t, smallest 1/t'), COL.yellow, 504);
  }

  /* ══════════════ 第 4 步：畫出 1/t－溫度圖 ══════════════ */
  const G4 = { x0: 476, x1: 880, base: 410, top: 132, ysc: 556 };
  const X4 = T0 => G4.x0 + (T0 - 25) * 10.1, Y4 = v => G4.base - v * G4.ysc;
  const fit = T0 => 0.0667 * Math.exp(0.064 * (T0 - 30));
  const TB4 = { x0: 24, x1: 392, cT: 84, cV: 196, cR: 318, head: 112, row: i => 160 + 48 * i };
  function step4(c, s) {
    const k = s.k, u = s.u, t = s.t;
    C3.backdrop(c, {});
    /* 左：紀錄表（與動手做同配色） */
    C3.panel(c, TB4.x0, 84, TB4.x1 - TB4.x0, 384, { a: k, bg: 'rgba(11,26,21,0.88)', col: 'rgba(246,243,234,0.28)', lw: 2.2 });
    T(c, k, L('溫度', 'Temp'), TB4.cT, TB4.head, DIM, 22, 'center', false, 90);
    T(c, k, L('時間 t', 'Time t'), TB4.cV, TB4.head, DIM, 22, 'center', false, 110);
    T(c, k, '1/t', TB4.cR, TB4.head, DIM, 22, 'center', true, 90);
    C3.withA(c, k, () => { c.strokeStyle = 'rgba(246,243,234,0.22)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(TB4.x0 + 14, 134); c.lineTo(TB4.x1 - 14, 134); c.stroke(); });
    const tp = i => 0.7 + 0.75 * i;
    for (let i = 0; i < 4; i++) {
      const y = TB4.row(i), hl = bump(seg(u, tp(i) - 0.1, tp(i) + 1.0));
      if (hl > 0.02) C3.withA(c, k * hl, () => { c.fillStyle = 'rgba(255,224,102,0.13)'; W5.rr(c, TB4.x0 + 8, y - 22, TB4.x1 - TB4.x0 - 16, 44, 8); c.fill(); });
      C3.withA(c, k, () => W5.ball(c, TB4.cT - 46, y, 6, TC[i]));
      T(c, k, TS[i] + '°C', TB4.cT + 4, y, COL.white, 22, 'center', true, 90);
      T(c, k, TT[i] + ' s', TB4.cV, y, C_T, 22, 'center', true, 100);
      T(c, k, INVS[i], TB4.cR, y, C_R, 22, 'center', true, 90);
    }
    C3.withA(c, k, () => { c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(TB4.x0 + 14, 354); c.lineTo(TB4.x1 - 14, 354); c.stroke(); });
    const s1 = ease(seg(u, 5.8, 6.6)), s2 = ease(seg(u, 6.8, 7.6));
    T(c, k * ease(seg(u, 5.6, 6.0)), L('同樣 +10°C，1/t 增加：', 'Same +10°C, 1/t rises by:'), (TB4.x0 + TB4.x1) / 2, 380, DIM, 22, 'center', false, 340);
    T(c, k * s1, '30→40°C', TB4.x0 + 26, 416, COL.white, 22, 'left', true, 140);
    T(c, k * s1, '+0.058', TB4.x1 - 26, 416, COL.white, 22, 'right', true, 120);
    T(c, k * s2, '50→60°C', TB4.x0 + 26, 448, COL.white, 22, 'left', true, 140);
    T(c, k * s2, '+0.205', TB4.x1 - 26, 448, COL.coral, 24, 'right', true, 120);
    /* 右：1/t－溫度圖 */
    C3.panel(c, 408, 84, 536, 384, { a: k, bg: 'rgba(11,26,21,0.72)', col: 'rgba(246,243,234,0.2)', lw: 2 });
    const ga = k * ease(seg(u, 0.1, 0.6));
    grid(c, ga, G4.x0, G4.x1, [0.1, 0.2, 0.3, 0.4, 0.5].map(Y4));
    axisLine(c, ga, G4.x0, G4.base, G4.x1 + 10, G4.top - 8);
    [0, 0.1, 0.2, 0.3, 0.4, 0.5].forEach(v => T(c, ga, v ? v.toFixed(1) : '0', G4.x0 - 12, Y4(v), DIM, 22, 'right', true));
    TS.forEach((v, i) => {
      T(c, ga, v + '°C', X4(v), G4.base + 26, TC[i], 22, 'center', true, 80);
      C3.withA(c, ga, () => { c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X4(v), G4.base); c.lineTo(X4(v), G4.base + 6); c.stroke(); });
    });
    T(c, ga, L('速率 1/t（1/s）', 'Rate 1/t (1/s)'), G4.x0 + 16, 108, C_R, 22, 'left', false, 220);
    /* 擬合曲線（虛線慢慢流動，畫筆頭發光） */
    const cp = ease(seg(u, 3.8, 5.5)), Tend = lerp(30, 60, cp);
    if (cp > 0.005) C3.withA(c, k, () => {
      c.save(); c.setLineDash([10, 7]); c.lineDashOffset = -t * 18;
      c.strokeStyle = 'rgba(74,222,128,0.75)'; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath();
      for (let q = 0; q <= 60; q++) { const T0 = lerp(30, Tend, q / 60); q ? c.lineTo(X4(T0), Y4(fit(T0))) : c.moveTo(X4(T0), Y4(fit(T0))); }
      c.stroke(); c.restore();
      if (cp < 1) W5.glow(c, X4(Tend), Y4(fit(Tend)), 22, C_R, 0.8);
    });
    /* 斜率三角 */
    function tri(i0, i1, kk, lab, col) {
      if (kk <= 0.01) return;
      const x0 = X4(TS[i0]), y0 = Y4(INV[i0]), x1 = X4(TS[i1]), y1 = Y4(INV[i1]);
      const kh = clamp01(kk * 2), kv = clamp01(kk * 2 - 1);
      C3.withA(c, k, () => {
        c.fillStyle = W5.rgba(col, 0.12 * kv); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x1, y1); c.closePath(); c.fill();
        c.strokeStyle = col; c.lineWidth = 2.6; c.setLineDash([6, 4]);
        c.beginPath(); c.moveTo(x0, y0); c.lineTo(lerp(x0, x1, kh), y0);
        if (kv > 0) c.lineTo(x1, lerp(y0, y1, kv));
        c.stroke(); c.setLineDash([]);
      });
      T(c, k * ease(seg(kk, 0.3, 0.6)), '+10°C', (x0 + x1) / 2, y0 + 20, DIM, 22, 'center', true, 90);
      T(c, k * ease(seg(kk, 0.8, 1)), lab, x1 + 10, (y0 + y1) / 2, col, 22, 'left', true, 92);
    }
    tri(0, 1, seg(u, 5.8, 6.6), '+0.058', COL.white);
    tri(2, 3, seg(u, 6.8, 7.6), '+0.205', COL.coral);
    /* 資料點：從表格的 1/t 飛到圖上 */
    for (let i = 0; i < 4; i++) {
      const f = seg(u, tp(i), tp(i) + 0.8); if (f <= 0) continue;
      const e = ease(f), sx = TB4.cR + 40, sy = TB4.row(i), ex = X4(TS[i]), ey = Y4(INV[i]);
      const x = lerp(sx, ex, e), y = lerp(sy, ey, e) - Math.sin(Math.PI * e) * 60;
      if (f < 1) {
        C3.withA(c, k * 0.5, () => { c.strokeStyle = W5.rgba(C_R, 0.5); c.lineWidth = 2; c.setLineDash([4, 5]); c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo((sx + ex) / 2, Math.min(sy, ey) - 80, x, y); c.stroke(); c.setLineDash([]); });
        C3.withA(c, k, () => { W5.glow(c, x, y, 22, C_R, 0.7); W5.ball(c, x, y, 8, C_R); });
      } else {
        const land = 1 - seg(u, tp(i) + 0.8, tp(i) + 1.5), pul = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.3);
        C3.withA(c, k, () => {
          W5.glow(c, ex, ey, 18 + 4 * pul, C_R, 0.35 + 0.4 * land);
          if (land > 0.02) { c.strokeStyle = W5.rgba(C_R, land); c.lineWidth = 3; c.beginPath(); c.arc(ex, ey, 10 + 22 * (1 - land), 0, TAU); c.stroke(); }
          W5.ball(c, ex, ey, 8, C_R);
        });
      }
    }
    C3.stamp(c, L('越來越陡', 'Steeper and steeper'), 628, 192, COL.coral, seg(u, 7.9, 8.5), k, 30, 260);
    C3.title(c, k, L('畫出 1/t－溫度圖', 'Plot 1/t against temperature'));
    C3.caption(c, C3.fin(s, 4, 8.4), L('同樣升高 10°C，越熱時速率增加得越多：曲線越來越陡', 'The same 10°C rise adds more rate when hotter: the curve gets steeper'), COL.yellow, 504);
  }

  W5.register('invt', {
    canvas: 'cvs-invt',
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
