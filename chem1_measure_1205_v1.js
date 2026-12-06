/* ==================================================================
   chem1_measure_1205_v1.js ｜ 怎麼量反應速率：鎂帶＋稀鹽酸（cvs-measure，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。本檔不改共用庫，器材畫法都寫在檔內。
   版面（全程固定，不跳位）：
     左＝錐形瓶（稀鹽酸＋鎂帶，放在實驗桌上），紅色橡皮塞穿一支玻璃導管，導管直角彎折後接軟橡皮管；
     左上→中＝水平氣體注射筒（0～100 mL 刻度；前端細管嘴接軟管；活塞頭在筒內，連桿長＝筒長，握把在筒外，
             隨 H₂ 進入被推出去；60 mL 時握把仍在右側圖框左邊，不被遮住），筒下方讀數牌「注射筒 V = … mL」；
     中下＝碼錶（指針轉動、已經過的扇形）＋讀數牌「t = … s」；中右＝說明卡（反應式／紀錄表／算式）；
     右＝第 1 步「鎂帶表面放大圖」→ 第 2 步起換成「氫氣體積－時間（V–t）圖」。
   模型（與舊版實驗台一致）：V(t) = 60·(1 − e^(−t/14)) mL，t 0～60 s；
     前 10 s：ΔV = 30.6 mL，平均速率 3.06 mL/s；40～50 s：ΔV = 1.8 mL，只剩 0.18 mL/s。
   四步（steps [9,9,10,10]）：
     1 鎂帶冒出氫氣 — 鎂帶從瓶口掉進稀鹽酸（濺起漣漪），橡皮塞連導管、軟管一起壓上瓶口；碼錶按下開始計時，
       鎂帶表面冒泡，氣體沿導管→軟管→注射筒（流動光點），活塞被推出；右邊放大圖：氫氣泡在鎂表面長大、脫離、上升；
       說明卡依序出現「開始計時」「Mg ＋ 2HCl → MgCl₂ ＋ H₂↑」「氣泡就是氫氣」「氫氣推動活塞」。
     2 注射筒計體積、碼錶計時 — 右邊換成 V–t 圖；實驗從 11 s 接著跑到 60 s，曲線邊跑邊畫、目前點有投影虛線；
       每 10 s 記一筆：圖上落一個紀錄點（光圈），說明卡的紀錄表多一列（只留最近 3 列，往上捲）；
       曲線旁邊畫邊標「剛開始很陡」「後來變平」。
     3 速率＝體積÷時間 — 倒帶（碼錶指針倒轉、活塞退回）重看前 10 s；畫出 Δt、ΔV 三角與割線，
       讀數牌同步亮起；說明卡逐行寫出 速率 ＝ ΔV ÷ Δt ＝ 30.6 mL ÷ 10 s ＝ 3.06 mL/s。
     4 越來越慢 — 快轉到 40 s，再跑 40→50 s：鎂帶只剩一小段、氣泡稀疏、活塞幾乎不動；
       圖上 40～50 s 的小三角（ΔV 只有 1.8 mL），說明卡算出 0.18 mL/s 並與前 10 s 的 3.06 mL/s 對照；蓋章「越來越慢」。
   【示意／簡化（黃區）】
     ① 時間壓縮：第 1 步 1 秒畫面＝1.6 秒實驗；第 2 步約 7 秒；第 3 步約 2.8 秒；第 4 步約 2.6 秒；倒帶、快轉為示意。
     ② V(t) 為示意的指數曲線（60 mL 上限、時間常數 14 s），不代表真實的鎂帶用量、鹽酸濃度或溫度。
     ③ 鎂帶長度＝1 − 0.85 × V／60 的線性示意（反應完全結束的時間、鎂帶剩多少不按真實比例）；氣泡數量與上升速度只取「與速率成正比」。
     ④ 氫氣本身無色：注射筒內極淡的黃色、導管裡的黃色流動光點只是「示意氣體在這裡」。
     ⑤ 放大圖中的氣泡大小、鎂表面紋理為示意，不是真實尺度。
     ⑥ 不考慮塞上塞子前逸散的少量氣體、注射筒摩擦與氣溫；碼錶錶面只畫刻度不寫數字（讀數另以讀數牌顯示）。
     ⑦ 不畫手：塞子、碼錶按鈕、活塞都由器材自己移動。
   draw 為時間純函式（只看 s.n / s.u / s.t / s.k；隨機性一律 W5.hash）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;

  /* ── 數據模型 ── */
  const VMAX = 60, TK = 14, TMAX = 60;
  const V = t => VMAX * (1 - Math.exp(-t / TK));
  const RF = t => Math.exp(-t / TK);                       /* 目前速率 ÷ 起始速率 */
  const VA = V(10), RA = VA / 10, VB = V(50) - V(40), RB = VB / 10;
  const fV = v => v.toFixed(1), fR = r => r.toFixed(2);

  /* ── 版面常數 ── */
  const BENCH = 442;
  const FX = 112, FB = 441, FT = FB - 190, NECK = 22, BODY = 92, LIQ = 362;   /* 錐形瓶 */
  const TY = 104, TR = 14, TX = FX + 50;                   /* 導管：上緣 y、彎角半徑、水平段右端 */
  const SX = 236, CY = 150, SW = 212, SH = 52;             /* 注射筒：0 刻度 x、中心 y、筒長（100 mL）、筒徑 */
  const ROD = SW;                                          /* 連桿長度固定＝筒長 */
  const SWX = 300, SWY = 320, SWR = 54;                    /* 碼錶 */
  const KX0 = 388, KY0 = 244, KW = 212, KH = 188, KC = KX0 + KW / 2;   /* 說明卡 */
  const PX = 612, PY = 86, PW = 336, PH = 390;             /* 右側面板 */
  const G = C3.graph(662, 160, 910, 410, TMAX, 70);
  const GAS = '#ffe066', MG = '#cfd6da', GLASS = 'rgba(220,240,255,0.85)', GLASS_FILL = 'rgba(190,230,245,0.08)';
  const RUBBER = '#a83a2c', RUB_D = '#5e1d15', HOSE = '#6f817c', HOSE_D = '#27332f', INK = '#0b1a15';

  /* ── 每步的實驗時間 ts（秒）── */
  const TS1 = u => Math.max(0, (u - 2.1) * 1.6);
  const TS1END = TS1(9);
  function tsOf(n, u) {
    if (n === 1) return TS1(u);
    if (n === 2) return lerp(TS1END, TMAX, ease(seg(u, 0.5, 7.4)) * 0.15 + seg(u, 0.5, 7.4) * 0.85);
    if (n === 3) return u < 0.9 ? lerp(TMAX, 0, ease(seg(u, 0, 0.8))) : 10 * seg(u, 1.0, 4.6);
    return u < 1.1 ? lerp(10, 40, ease(seg(u, 0, 1.0))) : 40 + 10 * seg(u, 1.2, 5.0);
  }

  /* ── 錐形瓶 ── */
  const halfW = y => y <= FT + 50 ? NECK : NECK + (BODY - NECK) * clamp01((y - FT - 50) / (FB - 6 - FT - 50));
  function flaskPath(c) {
    c.beginPath();
    c.moveTo(FX - NECK, FT); c.lineTo(FX - NECK, FT + 50); c.lineTo(FX - BODY, FB - 6);
    c.quadraticCurveTo(FX - BODY, FB, FX - BODY + 6, FB); c.lineTo(FX + BODY - 6, FB);
    c.quadraticCurveTo(FX + BODY, FB, FX + BODY, FB - 6); c.lineTo(FX + NECK, FT + 50); c.lineTo(FX + NECK, FT); c.closePath();
  }

  /* 鎂帶：躺在瓶底（中心、角度、長度）；drop 0..1 掉落中 */
  function ribbonGeo(ts, drop) {
    const len = 84 * (1 - 0.85 * V(ts) / VMAX);
    if (drop < 1) {
      const y = lerp(FT - 4, FB - 12, drop * drop), ang = lerp(Math.PI / 2, -0.12, ease(seg(drop, 0.62, 1)));
      return { x: FX + lerp(12, -6, ease(seg(drop, 0.6, 1))), y, ang, len: 84 };
    }
    return { x: FX - 6, y: FB - 12, ang: -0.12, len };
  }
  function drawRibbon(c, R) {
    c.save(); c.translate(R.x, R.y); c.rotate(R.ang);
    const g = c.createLinearGradient(0, -4, 0, 4); g.addColorStop(0, '#eef3f5'); g.addColorStop(0.5, MG); g.addColorStop(1, '#8b979d');
    c.fillStyle = g; W5.rr(c, -R.len / 2, -4, R.len, 8, 2.5); c.fill();
    c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = 1.2; c.stroke();
    /* 被腐蝕的兩端：小缺口 */
    c.fillStyle = 'rgba(120,135,140,0.9)';
    for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * R.len / 2, -1.5, 2.2, 0, TAU); c.fill(); }
    c.restore();
  }

  /* 瓶內氣泡：每顆泡泡有自己的週期，每一輪依 hash 決定這一輪出不出現（出現機率＝速率比例） */
  function bubbles(c, t, ts, R, on) {
    if (on <= 0.02) return;
    const inten = 0.05 + 0.95 * RF(ts), N = 18, ca = Math.cos(R.ang), sa = Math.sin(R.ang);
    c.save(); c.globalAlpha *= on; c.lineWidth = 1.5;
    for (let i = 0; i < N; i++) {
      const per = 0.9 + 0.7 * hash(i + 3), ph = hash(i + 41), cyc = t / per + ph, m = Math.floor(cyc), q = cyc - m;
      if (hash(i * 37.3 + m * 11.7) > inten) continue;
      const off = (hash(i * 5.1 + m * 2.3) - 0.5) * R.len * 0.9;
      const x0 = R.x + ca * off, y0 = R.y + sa * off - 5;
      const y = lerp(y0, LIQ + 4, q), x = x0 + Math.sin(q * 7 + i) * 3 * q;
      const r = 1.8 + 2.6 * q + hash(i + 7) * 1.2, a = q > 0.9 ? (1 - q) / 0.1 : 1;
      c.globalAlpha = on * a;
      c.fillStyle = 'rgba(240,250,255,0.14)'; c.strokeStyle = 'rgba(240,250,255,0.88)';
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
      /* 到液面破掉：小漣漪 */
      if (q > 0.9) { c.globalAlpha = on * (q - 0.9) / 0.1 * 0.7; c.beginPath(); c.ellipse(x, LIQ, 4 + 30 * (q - 0.9), 1.6, 0, 0, TAU); c.stroke(); }
    }
    /* 貼在鎂帶上的小氣泡 */
    c.globalAlpha = on;
    const nc = Math.round(2 + 8 * RF(ts));
    for (let j = 0; j < nc; j++) {
      const off = (hash(j + 90) - 0.5) * R.len * 0.85, w = 0.5 + 0.5 * Math.sin(t * (3 + hash(j)) + j);
      const x = R.x + ca * off, y = R.y + sa * off - 5.5;
      c.strokeStyle = 'rgba(240,250,255,0.75)'; c.beginPath(); c.arc(x, y, 1.4 + 1.2 * w, 0, TAU); c.stroke();
    }
    c.restore();
  }

  /* 導管＋軟管的路徑點（off＝塞子還沒壓下時往上提的量） */
  function hoseBez(off) {
    const y0 = TY + off;
    return [[TX - 8, y0], [TX + 34, y0], [SX - 62, CY], [SX - 15, CY]];
  }
  function bez(p, q) {
    const a = 1 - q;
    return [a * a * a * p[0][0] + 3 * a * a * q * p[1][0] + 3 * a * q * q * p[2][0] + q * q * q * p[3][0],
            a * a * a * p[0][1] + 3 * a * a * q * p[1][1] + 3 * a * q * q * p[2][1] + q * q * q * p[3][1]];
  }
  function gasPath(off) {
    const pts = [[FX, FT + 40 + off], [FX, TY + off + TR]];
    for (let i = 1; i <= 4; i++) { const a = Math.PI - i * Math.PI / 8; pts.push([FX + TR + TR * Math.cos(a), TY + off + TR - TR * Math.sin(a)]); }
    pts.push([TX - 8, TY + off]);
    const B = hoseBez(off); for (let i = 1; i <= 16; i++) pts.push(bez(B, i / 16));
    pts.push([SX - 4, CY]); pts.push([SX + 10, CY]);
    return pts;
  }
  function along(pts, f) {
    let tot = 0; const L2 = [];
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L2.push(d); tot += d; }
    let d = f * tot, i = 0; while (i < L2.length - 1 && d > L2[i]) { d -= L2[i]; i++; }
    const q = L2[i] ? d / L2[i] : 0;
    return [lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)];
  }

  function glassTube(c, off) {
    const y0 = TY + off;
    const path = () => { c.beginPath(); c.moveTo(FX, FT + 40 + off); c.lineTo(FX, y0 + TR); c.arcTo(FX, y0, FX + TR, y0, TR); c.lineTo(TX, y0); };
    c.save(); c.lineCap = 'butt'; c.lineJoin = 'round';
    c.strokeStyle = 'rgba(120,150,165,0.95)'; c.lineWidth = 9; path(); c.stroke();
    c.strokeStyle = 'rgba(205,232,245,0.75)'; c.lineWidth = 5.5; path(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(FX - 2, FT + 36 + off); c.lineTo(FX - 2, y0 + TR); c.stroke();
    c.restore();
  }
  function rubberHose(c, off) {
    const B = hoseBez(off);
    const path = () => { c.beginPath(); c.moveTo(B[0][0], B[0][1]); c.bezierCurveTo(B[1][0], B[1][1], B[2][0], B[2][1], B[3][0], B[3][1]); };
    c.save(); c.lineCap = 'butt';
    c.strokeStyle = HOSE_D; c.lineWidth = 14; path(); c.stroke();
    c.strokeStyle = HOSE; c.lineWidth = 10; path(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.2)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(B[0][0], B[0][1] - 2.5); c.bezierCurveTo(B[1][0], B[1][1] - 2.5, B[2][0], B[2][1] - 2.5, B[3][0], B[3][1] - 2.5); c.stroke();
    /* 兩端套住的箍口 */
    c.fillStyle = HOSE_D; c.fillRect(B[0][0] - 1, B[0][1] - 8, 6, 16); c.fillRect(B[3][0] - 5, B[3][1] - 8, 6, 16);
    c.restore();
  }
  function stopper(c, off) {
    const yT = FT - 14 + off, yB = FT + 12 + off;
    c.save();
    const g = c.createLinearGradient(FX - 28, 0, FX + 28, 0); g.addColorStop(0, '#7a2a20'); g.addColorStop(0.35, RUBBER); g.addColorStop(1, '#6e241b');
    c.fillStyle = g; c.strokeStyle = RUB_D; c.lineWidth = 2;
    c.beginPath(); c.moveTo(FX - 28, yT); c.lineTo(FX + 28, yT); c.lineTo(FX + NECK - 1, yB); c.lineTo(FX - NECK + 1, yB); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.14)'; c.fillRect(FX - 24, yT + 3, 48, 3);
    c.restore();
  }

  /* 整組裝置：錐形瓶＋鎂帶＋氣泡＋塞子＋導管＋軟管＋注射筒 */
  function apparatus(c, s, ts, o) {
    const t = s.t, off = o.off || 0, R = ribbonGeo(ts, o.drop == null ? 1 : o.drop);
    /* 瓶身與液體 */
    flaskPath(c); c.fillStyle = GLASS_FILL; c.fill();
    c.save(); flaskPath(c); c.clip();
    const lg = c.createLinearGradient(0, LIQ, 0, FB); lg.addColorStop(0, 'rgba(170,215,250,0.30)'); lg.addColorStop(1, 'rgba(120,180,225,0.38)');
    c.fillStyle = lg; c.beginPath(); c.moveTo(FX - 120, LIQ);
    for (let x = FX - 120; x <= FX + 120; x += 6) c.lineTo(x, LIQ + 1.2 * Math.sin(x * 0.09 + t * 2.4) + (o.splash ? o.splash(x) : 0));
    c.lineTo(FX + 120, FB + 2); c.lineTo(FX - 120, FB + 2); c.closePath(); c.fill();
    c.fillStyle = 'rgba(230,245,255,0.55)'; c.fillRect(FX - 120, LIQ - 1, 240, 2);
    drawRibbon(c, R);
    bubbles(c, t, ts, R, o.bub == null ? 1 : o.bub);
    c.restore();
    /* 塞上前從瓶口逸出的氣體 */
    if (o.escape > 0.02) {
      for (let k = 0; k < 5; k++) {
        const q = ((t * 0.9 + k / 5) % 1), x = FX + Math.sin(q * 5 + k) * 8, y = lerp(FT + 30, FT - 60, q);
        W5.glow(c, x, y, 8, GAS, 0.5 * o.escape * (1 - q));
      }
    }
    glassTube(c, off);
    flaskPath(c); c.strokeStyle = GLASS; c.lineWidth = 2.6; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.13)'; c.beginPath(); c.moveTo(FX - NECK + 5, FT + 58); c.lineTo(FX - BODY + 16, FB - 16); c.lineTo(FX - BODY + 24, FB - 16); c.lineTo(FX - NECK + 10, FT + 58); c.closePath(); c.fill();
    c.strokeStyle = GLASS; c.lineWidth = 2.6; c.beginPath(); c.moveTo(FX - NECK - 4, FT); c.lineTo(FX + NECK + 4, FT); c.stroke();
    if (R.y < FT + 50 && o.drop < 1) drawRibbon(c, R);          /* 還在瓶頸裡的鎂帶畫在玻璃前 */
    stopper(c, off);
    rubberHose(c, off);
    /* 管內氣體流動光點（速率越大越快、越密） */
    if (o.flow > 0.02) {
      const pts = gasPath(off), rf = RF(ts), sp = 0.12 + 0.5 * rf, n = 7;
      for (let k = 0; k < n; k++) {
        if (hash(k + 61) > 0.25 + 0.75 * rf) continue;
        const f = ((t * sp + k / n) % 1), p = along(pts, f);
        W5.glow(c, p[0], p[1], 8, GAS, 0.7 * o.flow); c.fillStyle = W5.rgba('#fff6c8', 0.9 * o.flow); c.beginPath(); c.arc(p[0], p[1], 2.2, 0, TAU); c.fill();
      }
    }
    syringe(c, s, ts, o);
    return R;
  }

  /* ── 氣體注射筒（水平）── */
  const pistonX = ts => SX + (V(ts) / 100) * SW;
  function syringe(c, s, ts, o) {
    const t = s.t, px = pistonX(ts), y0 = CY - SH / 2, y1 = CY + SH / 2, xe = SX + SW;
    c.save();
    /* 前端細管嘴：錐形＋細管 */
    c.fillStyle = 'rgba(205,232,245,0.55)'; c.strokeStyle = GLASS; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(SX - 2, CY - 10); c.lineTo(SX - 11, CY - 4); c.lineTo(SX - 22, CY - 4); c.lineTo(SX - 22, CY + 4); c.lineTo(SX - 11, CY + 4); c.lineTo(SX - 2, CY + 10); c.closePath(); c.fill(); c.stroke();
    /* 筒身底色 */
    c.fillStyle = 'rgba(190,230,245,0.10)'; W5.rr(c, SX - 4, y0, SW + 4, SH, 5); c.fill();
    /* 筒內氫氣（示意極淡色）＋漂動小點 */
    if (px > SX + 1) {
      const gg = c.createLinearGradient(SX, 0, px, 0); gg.addColorStop(0, W5.rgba(GAS, 0.2)); gg.addColorStop(1, W5.rgba(GAS, 0.09));
      c.fillStyle = gg; c.fillRect(SX, y0 + 3, px - SX, SH - 6);
      const nd = Math.floor((px - SX) / 14);
      for (let i = 0; i < nd; i++) {
        const j = C3.jig(i + 300, t, 5), x = SX + 7 + (i + 0.5) * (px - SX - 14) / Math.max(1, nd) + j.x, y = CY + (hash(i + 7) - 0.5) * (SH - 18) + j.y;
        c.fillStyle = W5.rgba(GAS, 0.5); c.beginPath(); c.arc(x, Math.max(y0 + 6, Math.min(y1 - 6, y)), 1.8, 0, TAU); c.fill();
      }
    }
    /* 指壓凸緣（筒尾） */
    c.fillStyle = 'rgba(205,232,245,0.42)'; c.strokeStyle = GLASS; c.lineWidth = 2;
    W5.rr(c, xe, y0 - 14, 7, SH + 28, 3); c.fill(); c.stroke();
    /* 連桿（長度固定＝筒長）：從活塞頭後面一路穿過凸緣到握把 */
    const rg = c.createLinearGradient(0, CY - 5, 0, CY + 5); rg.addColorStop(0, '#eef3f5'); rg.addColorStop(1, '#9aa6ab');
    c.fillStyle = rg; c.fillRect(px + 12, CY - 5, ROD - 4, 10);
    c.strokeStyle = 'rgba(11,26,21,0.45)'; c.lineWidth = 1; c.strokeRect(px + 12, CY - 5, ROD - 4, 10);
    /* 握把（拇指壓板） */
    const hx = px + ROD + 8;
    c.fillStyle = MG; W5.rr(c, hx, CY - 25, 11, 50, 4); c.fill(); c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(hx + 2, CY - 21, 2.5, 42);
    /* 活塞頭（在筒內，橡膠兩道密封圈） */
    c.fillStyle = '#2f3a37'; W5.rr(c, px, y0 + 3, 13, SH - 6, 3); c.fill();
    c.fillStyle = '#56635f'; c.fillRect(px + 2, y0 + 3, 3, SH - 6); c.fillRect(px + 8, y0 + 3, 3, SH - 6);
    /* 玻璃外殼：高光、外框、左端封口壁 */
    c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(SX, y0 + 4, SW - 4, 4);
    c.strokeStyle = GLASS; c.lineWidth = 2.6; W5.rr(c, SX - 4, y0, SW + 4, SH, 5); c.stroke();
    c.lineWidth = 4; c.beginPath(); c.moveTo(SX - 2, y0 + 2); c.lineTo(SX - 2, y1 - 2); c.stroke();
    /* 刻度：每 5 mL 短線、每 10 mL 中線、每 50 mL 長線；每 20 mL 寫數字 */
    c.strokeStyle = 'rgba(246,243,234,0.8)';
    for (let v = 0; v <= 100; v += 5) {
      const x = SX + v / 100 * SW, len = v % 50 === 0 ? 16 : v % 10 === 0 ? 10 : 5;
      c.lineWidth = v % 10 === 0 ? 1.6 : 1; c.beginPath(); c.moveTo(x, y0 + 1); c.lineTo(x, y0 + 1 + len); c.stroke();
    }
    c.restore();
    for (let v = 0; v <= 100; v += 20) T(c, 1, String(v), SX + v / 100 * SW, y0 - 15, COL.dim, 22, 'center');
    T(c, 1, 'mL', xe + 46, y0 - 15, COL.dim, 22, 'center');
    /* 活塞位置指標（黃色小三角，指在刻度上） */
    c.save(); c.fillStyle = COL.yellow;
    c.beginPath(); c.moveTo(px, y0 + 2); c.lineTo(px - 6, y0 - 6); c.lineTo(px + 6, y0 - 6); c.closePath(); c.fill(); c.restore();
    /* 「氣體把活塞往外推」的箭頭（隨速率伸縮） */
    if (o.push > 0.02) {
      const len = 14 + 30 * RF(ts), pu = 0.6 + 0.4 * Math.sin(t * 6);
      C3.withA(c, o.push * pu, () => W5.arrow(c, hx + 16, CY, hx + 16 + len, CY, COL.coral, 4, 12));
    }
    return { px, hx };
  }

  /* ── 碼錶 ── */
  function stopwatch(c, s, ts, o) {
    const x = SWX, y = SWY, r = SWR, press = o.press || 0, flash = o.flash || 0;
    c.save();
    /* 上方按鈕（按下時往下沉）與側鈕 */
    c.fillStyle = '#9aa6ab'; c.fillRect(x - 5, y - r - 13 + press * 4, 10, 14);
    c.fillStyle = MG; W5.rr(c, x - 12, y - r - 22 + press * 5, 24, 10, 3); c.fill();
    c.save(); c.translate(x, y); c.rotate(-0.85);
    c.fillStyle = '#9aa6ab'; c.fillRect(-4, -r - 9, 8, 11); c.restore();
    /* 外框（金屬）＋錶面 */
    const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, '#eef3f5'); g.addColorStop(1, '#6f7c81');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.fillStyle = '#f1ede2'; c.beginPath(); c.arc(x, y, r - 7, 0, TAU); c.fill();
    /* 已經過的扇形 */
    const ang = -Math.PI / 2 + (ts / 60) * TAU;
    if (ts > 0.05) { c.fillStyle = 'rgba(255,200,60,0.30)'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r - 9, -Math.PI / 2, ang); c.closePath(); c.fill(); }
    /* 60 格刻度 */
    for (let i = 0; i < 60; i++) {
      const a = -Math.PI / 2 + i / 60 * TAU, big = i % 5 === 0, r0 = r - 9, r1 = r0 - (big ? 9 : 4);
      c.strokeStyle = '#26332f'; c.lineWidth = big ? 2.4 : 1.1;
      c.beginPath(); c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); c.stroke();
    }
    /* 指針（帶尾巴）＋中心軸 */
    c.strokeStyle = '#d8402a'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - Math.cos(ang) * 10, y - Math.sin(ang) * 10); c.lineTo(x + Math.cos(ang) * (r - 13), y + Math.sin(ang) * (r - 13)); c.stroke();
    c.fillStyle = '#26332f'; c.beginPath(); c.arc(x, y, 4.5, 0, TAU); c.fill();
    c.restore();
    if (flash > 0.02) { c.save(); c.globalAlpha = flash; c.strokeStyle = COL.yellow; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r + 6 + 14 * (1 - flash), 0, TAU); c.stroke(); c.restore(); }
  }

  /* ── 讀數牌（注射筒 V、碼錶 t）── */
  function readouts(c, s, ts, o) {
    const gv = o.gv || 0, gt = o.gt || 0;
    if (gv > 0.02) W5.glow(c, 346, 210, 95, o.gvCol || COL.teal, 0.35 * gv);
    if (gt > 0.02) W5.glow(c, SWX, 404, 80, o.gtCol || COL.teal, 0.35 * gt);
    P(c, 1, L('注射筒 V = ', 'Syringe V = ') + fV(V(ts)).padStart(4, ' ') + ' mL', 346, 210, gv > 0.3 ? (o.gvCol || COL.teal) : GAS, 22, 'center', true);
    P(c, 1, 't = ' + ts.toFixed(1).padStart(4, ' ') + ' s', SWX, 404, gt > 0.3 ? (o.gtCol || COL.teal) : COL.yellow, 22, 'center', true);
    T(c, 1, L('碼錶', 'Stopwatch'), SWX, 437, COL.dim, 22, 'center');
    T(c, 1, L('鎂帶 ＋ 稀鹽酸', 'Mg + dilute HCl'), FX, 464, COL.dim, 22, 'center', false, 210);
  }

  /* ── 說明卡 ── */
  function card(c, a, col) { C3.panel(c, KX0, KY0, KW, KH, { a, bg: 'rgba(11,26,21,0.9)', col, lw: 2.4, r: 14 }); }
  const KT = (c, a, str, y, col, size, mono) => T(c, a, str, KC, y, col || COL.white, size || 22, 'center', mono, KW - 18);

  /* ── 右側：鎂帶表面放大圖（第 1 步）── */
  function loupe(c, s, a) {
    if (a <= 0.02) return;
    const t = s.t, cx = 780, cy = 278, r = 148;
    C3.withA(c, a, () => {
      C3.panel(c, PX, PY, PW, PH, { bg: 'rgba(11,26,21,0.66)' });
      c.save(); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.clip();
      const ag = c.createLinearGradient(0, cy - r, 0, cy + r); ag.addColorStop(0, 'rgba(120,190,230,0.16)'); ag.addColorStop(1, 'rgba(120,190,230,0.30)');
      c.fillStyle = ag; c.fillRect(cx - r, cy - r, 2 * r, 2 * r);
      const S = x => 352 + 4 * Math.sin(x * 0.07) + 2.5 * Math.sin(x * 0.19 + 1);
      const mg = c.createLinearGradient(0, 345, 0, 430); mg.addColorStop(0, '#dfe6e9'); mg.addColorStop(0.25, '#a9b4b9'); mg.addColorStop(1, '#5f6b71');
      c.fillStyle = mg; c.beginPath(); c.moveTo(cx - r, 440);
      for (let x = cx - r; x <= cx + r; x += 4) c.lineTo(x, S(x));
      c.lineTo(cx + r, 440); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 1.2;
      for (let i = 0; i < 6; i++) { const yy = 372 + i * 9; c.beginPath(); c.moveTo(cx - r, yy); c.lineTo(cx + r, yy + 3 * Math.sin(i)); c.stroke(); }
      /* 氣泡：在表面長大 → 脫離 → 上升 */
      for (let j = 0; j < 7; j++) {
        const x0 = 660 + j * 40 + 10 * hash(j + 5), per = 1.7 + 0.7 * hash(j + 9), q = ((t / per + hash(j + 13)) % 1);
        let x = x0, y, rb, al = 1;
        if (q < 0.42) { rb = 4 + 16 * (q / 0.42); y = S(x0) - rb + 1; }
        else { const p = (q - 0.42) / 0.58; rb = 20 + 3 * p; y = S(x0) - 20 - p * (S(x0) - 20 - 120); x = x0 + Math.sin(p * 6 + j) * 7; al = p > 0.8 ? (1 - p) / 0.2 : 1; }
        c.globalAlpha = al;
        c.fillStyle = 'rgba(240,250,255,0.13)'; c.strokeStyle = 'rgba(240,250,255,0.9)'; c.lineWidth = 2;
        c.beginPath(); c.arc(x, y, rb, 0, TAU); c.fill(); c.stroke();
        c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2; c.beginPath(); c.arc(x - rb * 0.3, y - rb * 0.3, rb * 0.45, Math.PI * 1.05, Math.PI * 1.45); c.stroke();
        if ((j === 1 || j === 4) && rb >= 15) W5.label(c, 'H₂', x, y + 1, COL.white, 22, 'center');
        c.globalAlpha = 1;
      }
      c.restore();
      W5.label(c, 'Mg', cx, 398, INK, 26, 'center');
      c.save(); c.strokeStyle = MG; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(11,26,21,0.6)'; c.lineWidth = 1.5; c.beginPath(); c.arc(cx, cy, r - 3.5, 0, TAU); c.stroke(); c.restore();
    });
    T(c, a, L('放大：鎂帶表面', 'Close-up: Mg surface'), cx, 108, COL.white, 22, 'center', false, PW - 30);
    T(c, a, L('表面不斷冒出氫氣泡', 'H₂ bubbles form on the Mg'), cx, 452, COL.dim, 22, 'center', false, PW - 30);
  }

  /* ── 右側：V–t 圖 ── */
  function graphBase(c, a) {
    if (a <= 0.02) return;
    C3.panel(c, PX, PY, PW, PH, { bg: 'rgba(11,26,21,0.66)', a });
    C3.withA(c, a, () => {
      c.save(); c.strokeStyle = 'rgba(246,243,234,0.16)'; c.lineWidth = 1;
      for (const v of [20, 40, 60]) { c.beginPath(); c.moveTo(G.x0, G.Y(v)); c.lineTo(G.x1, G.Y(v)); c.stroke(); }
      for (const tt of [10, 20, 30, 40, 50, 60]) { c.beginPath(); c.moveTo(G.X(tt), G.yAxis); c.lineTo(G.X(tt), G.yAxis + 6); c.stroke(); }
      c.restore();
    });
    C3.graphAxes(c, G, { a });
    T(c, a, L('氫氣體積－時間圖', 'H₂ volume–time graph'), 780, 108, COL.white, 22, 'center', false, PW - 30);
    T(c, a, L('體積 V (mL)', 'Volume V (mL)'), G.x0 + 14, 142, COL.dim, 22, 'left', false, 200);
    T(c, a, L('時間 t (s)', 'Time t (s)'), (G.x0 + G.x1) / 2, 457, COL.dim, 22, 'center', false, 200);
    for (const v of [0, 10, 20, 30, 40, 50, 60]) T(c, a, String(v), G.X(v), G.yAxis + 21, COL.dim, 22, 'center');
    for (const v of [20, 40, 60]) T(c, a, String(v), G.x0 - 9, G.Y(v), COL.dim, 22, 'right');
  }
  function curve(c, s, tTo, a, o) {
    o = o || {};
    if (o.ghost) C3.plotCurve(c, G, V, 0, TMAX, W5.rgba(COL.yellow, 0.3), { lw: 3, a, dash: [6, 6] });
    if (tTo > 0.05) C3.plotCurve(c, G, V, 0, tTo, COL.yellow, { lw: 5, glow: 7, a });
    const x = G.X(tTo), y = G.Y(V(tTo));
    C3.withA(c, a, () => {
      if (o.proj) {
        c.save(); c.strokeStyle = 'rgba(246,243,234,0.45)'; c.lineWidth = 1.6; c.setLineDash([5, 5]);
        c.beginPath(); c.moveTo(x, y); c.lineTo(x, G.yAxis); c.moveTo(x, y); c.lineTo(G.x0, y); c.stroke(); c.restore();
      }
      W5.glow(c, x, y, 18 + 4 * Math.sin(s.t * 5), COL.yellow, 0.7); W5.ball(c, x, y, 7, COL.yellow);
    });
  }
  /* 斜率三角：t0→t1，水平腳（Δt）＋垂直腳（ΔV）＋割線 */
  function slopeTri(c, t0, t1, col, k) {
    const x0 = G.X(t0), x1 = G.X(t1), y0 = G.Y(V(t0)), y1 = G.Y(V(t1));
    if (k <= 0.02) return { x0, x1, y0, y1 };
    C3.withA(c, k, () => {
      c.save();
      c.fillStyle = W5.rgba(col, 0.14); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x1, y1); c.closePath(); c.fill();
      c.strokeStyle = col; c.lineWidth = 3; c.setLineDash([7, 5]);
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x1, y1); c.stroke(); c.setLineDash([]);
      c.lineWidth = 3.5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
      W5.ball(c, x0, y0, 5.5, col); W5.ball(c, x1, y1, 5.5, col);
      c.restore();
    });
    return { x0, x1, y0, y1 };
  }

  /* ══════════════ 第 1 步：鎂帶冒出氫氣 ══════════════ */
  function step1(c, s) {
    const u = s.u, k = s.k, ts = TS1(u);
    C3.backdrop(c, { bench: BENCH });
    const drop = ease(seg(u, 0.15, 1.05)), seat = ease(seg(u, 1.2, 1.9)), off = -52 * (1 - seat);
    const hit = seg(u, 0.72, 1.4);
    const splash = hit > 0 && hit < 1 ? (x => -3.5 * (1 - hit) * Math.sin((x - FX - 8) * 0.25 - hit * 14) * Math.exp(-Math.abs(x - FX - 8) / 30)) : null;
    loupe(c, s, ease(seg(u, 2.9, 3.6)));
    const press = u > 2.0 && u < 2.35 ? 1 : 0;
    apparatus(c, s, ts, { off, drop, splash, bub: seg(u, 0.85, 1.3), escape: seg(u, 0.9, 1.1) * (1 - seat), flow: seg(u, 2.1, 2.6), push: ease(seg(u, 5.2, 5.8)) });
    if (seat > 0 && seat < 1 || (u > 1.9 && u < 2.3)) W5.glow(c, FX, FT, 40, COL.yellow, 0.5 * (1 - seg(u, 1.9, 2.3)));
    stopwatch(c, s, ts, { press, flash: u > 2.1 ? 1 - seg(u, 2.1, 2.9) : 0 });
    readouts(c, s, ts, {});
    card(c, ease(seg(u, 2.0, 2.4)), COL.yellow);
    KT(c, ease(seg(u, 2.1, 2.5)), L('▶ 碼錶開始計時', '▶ Start timing'), 270, COL.coral);
    KT(c, ease(seg(u, 3.0, 3.4)), 'Mg + 2HCl', 308, COL.yellow, 22, true);
    KT(c, ease(seg(u, 3.3, 3.7)), '→ MgCl₂ + H₂↑', 340, COL.yellow, 22, true);
    KT(c, ease(seg(u, 4.2, 4.6)), L('氣泡就是氫氣 H₂', 'Bubbles = H₂ gas'), 378, COL.white);
    KT(c, ease(seg(u, 5.2, 5.6)), L('氫氣推動活塞 →', 'Pushes piston →'), 412, COL.coral);
    C3.title(c, k, L('鎂帶放進稀鹽酸，冒出氫氣', 'Mg in dilute HCl gives off hydrogen'));
    C3.caption(c, ease(seg(u, 6.8, 7.5)), L('氣體經導管進入注射筒，氣體越多，活塞被推得越外面', 'The gas flows into the syringe: the more gas, the further the piston moves out'));
  }

  /* ══════════════ 第 2 步：注射筒計體積、碼錶計時 ══════════════ */
  const REC = [0, 10, 20, 30, 40, 50, 60];
  function step2(c, s) {
    const u = s.u, k = s.k, ts = tsOf(2, u), ga = ease(seg(u, 0, 0.7));
    C3.backdrop(c, { bench: BENCH });
    loupe(c, s, 1 - ga);
    graphBase(c, ga);
    /* 紀錄點彈出係數：0、10 s 兩筆在開頭補記 */
    const pop = REC.map((tt, j) => tt <= TS1END ? ease(seg(u, 0.5 + 0.35 * j, 0.85 + 0.35 * j)) : tt >= TMAX ? ease(seg(u, 7.4, 7.8)) : clamp01((ts - tt) / 3));
    curve(c, s, ts, ga, { proj: true });
    C3.withA(c, ga, () => {
      REC.forEach((tt, j) => {
        const p = pop[j]; if (p <= 0.02) return;
        const x = G.X(tt), y = G.Y(V(tt));
        if (p < 1) { c.save(); c.globalAlpha *= 1 - p; c.strokeStyle = COL.teal; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 6 + 22 * p, 0, TAU); c.stroke(); c.restore(); }
        W5.glow(c, x, y, 12, COL.teal, 0.6 * p); c.fillStyle = COL.teal; c.beginPath(); c.arc(x, y, 5 * Math.min(1, p * 1.4), 0, TAU); c.fill();
      });
    });
    /* 邊畫邊標 */
    const aS = ease(seg(u, 1.8, 2.4)) * ga, aF = ease(clamp01((ts - 44) / 4));
    C3.withA(c, aS, () => W5.arrow(c, 718, 340, 694, 326, COL.coral, 3, 10));
    T(c, aS, L('剛開始很陡', 'Steep at first'), 722, 342, COL.coral, 22, 'left', false, 180);
    T(c, aF, L('後來變平', 'Flatter later'), 850, 174, COL.coral, 22, 'center', false, 150);
    apparatus(c, s, ts, { flow: 1, push: 0 });
    stopwatch(c, s, ts, {});
    readouts(c, s, ts, {});
    /* 紀錄表 */
    const ca = ease(seg(u, 0.2, 0.6));
    card(c, ca, COL.teal);
    KT(c, ca, L('紀錄表', 'Data table'), 268, COL.teal);
    T(c, ca, 't (s)', KX0 + 56, 300, COL.dim, 22, 'center', true);
    T(c, ca, 'V (mL)', KX0 + 150, 300, COL.dim, 22, 'center', true);
    C3.withA(c, ca, () => { c.save(); c.strokeStyle = 'rgba(246,243,234,0.3)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(KX0 + 14, 317); c.lineTo(KX0 + KW - 14, 317); c.moveTo(KX0 + 103, 288); c.lineTo(KX0 + 103, 424); c.stroke(); c.restore(); });
    const mEff = pop.reduce((a, b) => a + b, 0), scroll = Math.max(0, mEff - 3);
    c.save(); c.beginPath(); c.rect(KX0 + 4, 319, KW - 8, KH - 77); c.clip();
    REC.forEach((tt, j) => {
      const p = pop[j]; if (p <= 0.02) return;
      const y = 342 + 30 * (j - scroll), a = ca * p * clamp01((y - 318) / 20);
      const fresh = p < 1 ? 1 : 0;
      T(c, a, String(tt), KX0 + 56, y, fresh ? COL.white : COL.white, 22, 'center', true);
      T(c, a, fV(V(tt)), KX0 + 150, y, fresh ? COL.yellow : GAS, 22, 'center', true);
    });
    c.restore();
    C3.title(c, k, L('注射筒量體積、碼錶量時間', 'Syringe for volume, stopwatch for time'));
    C3.caption(c, ease(seg(u, 7.6, 8.3)), L('每隔一段時間記下體積，就能畫出「體積－時間」圖', 'Record the volume every so often to plot a volume–time graph'));
  }

  /* ══════════════ 第 3 步：速率＝體積÷時間（前 10 s）══════════════ */
  function step3(c, s) {
    const u = s.u, k = s.k, ts = tsOf(3, u);
    C3.backdrop(c, { bench: BENCH });
    graphBase(c, 1);
    curve(c, s, ts, 1, { ghost: true, proj: u > 0.9 && u < 4.8 });
    const kT = ease(seg(u, 4.8, 5.4)), kDt = ease(seg(u, 5.0, 5.5)), kDv = ease(seg(u, 5.6, 6.1));
    const tri = slopeTri(c, 0, 10, COL.teal, kT);
    C3.withA(c, kDt, () => W5.arrow(c, tri.x0 + 2, G.yAxis - 12, tri.x1, G.yAxis - 12, COL.teal, 3, 10));
    T(c, kDt, 'Δt = 10 s', tri.x1 + 12, 392, COL.teal, 22, 'left', true);
    T(c, kDv, 'ΔV = ' + fV(VA) + ' mL', tri.x1 + 12, 352, COL.teal, 22, 'left', true);
    apparatus(c, s, ts, { flow: 1 });
    stopwatch(c, s, ts, {});
    readouts(c, s, ts, { gt: kDt * (1 - 0.3 * Math.sin(s.t * 4) ** 2), gv: kDv * (1 - 0.3 * Math.sin(s.t * 4) ** 2) });
    card(c, 1, COL.teal);
    KT(c, 1, L('◀◀ 重看前 10 秒', '◀◀ Replay 0–10 s'), 270, COL.teal);
    const lv3 = ease(seg(u, 1.0, 1.4)) * (1 - ease(seg(u, 5.0, 5.35)));
    KT(c, lv3, 'Δt = ' + ts.toFixed(1) + ' s', 314, COL.white, 22, true);
    KT(c, lv3, 'ΔV = ' + fV(V(ts)) + ' mL', 352, GAS, 22, true);
    KT(c, ease(seg(u, 5.4, 5.8)), L('速率 = ΔV ÷ Δt', 'rate = ΔV ÷ Δt'), 308, COL.white);
    KT(c, ease(seg(u, 6.2, 6.6)), '= ' + fV(VA) + ' mL ÷ 10 s', 346, COL.teal);
    const kr = ease(seg(u, 7.0, 7.5));
    if (kr > 0.02) W5.glow(c, KC, 392, 90, COL.yellow, 0.35 * kr * (0.8 + 0.2 * Math.sin(s.t * 4)));
    KT(c, kr, '= ' + fR(RA) + ' mL/s', 392, COL.yellow, 26);
    C3.title(c, k, L('速率 ＝ 體積 ÷ 時間', 'Rate = volume ÷ time'));
    C3.caption(c, ease(seg(u, 8.0, 8.7)), L('前 10 秒生成約 30.6 mL 氫氣，平均速率約 3.06 mL/s', 'About 30.6 mL of H₂ in the first 10 s: an average rate of about 3.06 mL/s'));
  }

  /* ══════════════ 第 4 步：越來越慢（40～50 s）══════════════ */
  function step4(c, s) {
    const u = s.u, k = s.k, ts = tsOf(4, u);
    C3.backdrop(c, { bench: BENCH });
    graphBase(c, 1);
    curve(c, s, ts, 1, { ghost: true, proj: u < 5.4 });
    const triA = slopeTri(c, 0, 10, COL.teal, 0.5);
    T(c, 0.85, fR(RA) + ' mL/s', triA.x1 + 12, 378, COL.teal, 22, 'left', true);
    const kT = ease(seg(u, 5.4, 6.0)), kL = ease(seg(u, 5.8, 6.3));
    const tri = slopeTri(c, 40, 50, COL.coral, kT);
    const mx = (tri.x0 + tri.x1) / 2;
    T(c, kL, 'Δt = 10 s', mx, tri.y0 + 26, COL.coral, 22, 'center', true);
    T(c, kL, 'ΔV = ' + fV(VB) + ' mL', mx, tri.y0 + 54, COL.coral, 22, 'center', true);
    if (kT > 0.02) W5.glow(c, mx, (tri.y0 + tri.y1) / 2, 34, COL.coral, 0.4 * kT * (0.7 + 0.3 * Math.sin(s.t * 5)));
    apparatus(c, s, ts, { flow: 1 });
    stopwatch(c, s, ts, {});
    readouts(c, s, ts, { gt: kL * 0.8, gv: kL * 0.8, gtCol: COL.coral, gvCol: COL.coral });
    card(c, 1, COL.coral);
    const h1 = 1 - ease(seg(u, 1.0, 1.3)), h2 = ease(seg(u, 1.2, 1.5));
    KT(c, h1, L('▶▶ 快轉到 40 秒', '▶▶ Skip to 40 s'), 270, COL.coral);
    KT(c, h2, L('40～50 秒', '40–50 s'), 270, COL.coral);
    const lv4 = ease(seg(u, 1.3, 1.7)) * (1 - ease(seg(u, 5.5, 5.9))), d4 = Math.max(0, ts - 40);
    KT(c, lv4, 'Δt = ' + d4.toFixed(1) + ' s', 314, COL.white, 22, true);
    KT(c, lv4, 'ΔV = ' + fV(V(40 + d4) - V(40)) + ' mL', 352, GAS, 22, true);
    KT(c, lv4 * ease(seg(u, 3.0, 3.5)), L('活塞幾乎不動', 'Piston barely moves'), 398, COL.coral);
    KT(c, ease(seg(u, 6.0, 6.4)), '= ' + fV(VB) + ' mL ÷ 10 s', 308, COL.white);
    const kr = ease(seg(u, 6.6, 7.1));
    if (kr > 0.02) W5.glow(c, KC, 346, 80, COL.coral, 0.3 * kr * (0.8 + 0.2 * Math.sin(s.t * 4)));
    KT(c, kr, '= ' + fR(RB) + ' mL/s', 346, COL.coral, 26);
    C3.withA(c, ease(seg(u, 7.2, 7.6)), () => { c.save(); c.strokeStyle = 'rgba(246,243,234,0.3)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(KX0 + 16, 374); c.lineTo(KX0 + KW - 16, 374); c.stroke(); c.restore(); });
    KT(c, ease(seg(u, 7.2, 7.6)), L('前 10 秒：', 'First 10 s:'), 394, COL.dim);
    KT(c, ease(seg(u, 7.2, 7.6)), fR(RA) + ' mL/s', 418, COL.teal, 22, true);
    C3.stamp(c, L('越來越慢', 'Slowing down'), 836, 318, COL.coral, seg(u, 7.8, 8.4), 1, 28, 190);
    C3.title(c, k, L('反應物越來越少，速率越來越慢', 'Less reactant left, so it gets slower'));
    C3.caption(c, ease(seg(u, 8.6, 9.2)), L('同樣 10 秒，剛開始 3.06 mL/s，後來只剩 0.18 mL/s，曲線也越來越平', 'The same 10 s: 3.06 mL/s at first, only 0.18 mL/s later, and the curve flattens'));
  }

  /* 動手做（chem1_lab_ms）直接借用這組器材的畫法，確保動畫與實驗台長得一樣 */
  window.C1Measure = { apparatus, stopwatch, readouts, V, RF, BENCH, KX0, KY0, KW, KH, PX, PY, PW, PH, G };

  W5.register('measure', {
    canvas: 'cvs-measure',
    steps: [9, 9, 10, 10],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
