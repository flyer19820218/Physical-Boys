/* ==================================================================
   chem2_race_1206_v1.js ｜ 催化劑：兩瓶比賽（tab3 子頁 race，cvs-race，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）；
         chem2_profile_1206_v1.js（window.C2Profile：顏色、小球畫法）、chem2_path_1206_v1.js（window.C2Path.grains：催化劑灰色顆粒）。
         兩者沒載入時本檔自備同款備用畫法（不會報錯）。
   錐形瓶用 C3.flask／C3.flaskPath（與第三課同一支）；碼錶照 chem1_cross 說明卡上的秒錶畫法（改成可指定位置與大小）。
   版面（四步固定，不跳位）：
     實驗桌面 y＝404；兩個一樣大的錐形瓶（寬 240、高 280，加橡皮塞＝密閉）並排：左瓶中心 x＝220（沒有催化劑）、右瓶 x＝740（有催化劑）。
       瓶上方膠囊 y＝84 寫「沒有催化劑／有催化劑」；瓶頸外側狀態膠囊：左 (94,170)、右 (866,170)（較慢／較快／已到平衡…），右瓶下一行 y＝206。
       瓶內 20 顆分子排 4 列（4/5/5/6 顆，y≈292～364），在原位熱運動抖動；右瓶瓶底 (740,391) 6 顆灰色催化劑顆粒。
     中欄（兩瓶之間）：碼錶 (480,150) r＝46，讀數 y＝226；說明卡 (352～608, 256～392) 四行依序出現。
     每瓶正下方：「生成物比例」字 y＝428、長條 y＝444（寬 220，高 20）；第 3 步起黃色虛線標平衡值 60%。
     蓋章 (480,448)（兩根長條之間）；標題 y＝58、字幕 y＝504。
   顏色：反應物藍 #4dd2ff、生成物橘 #ff8040、催化劑灰 #b8c4c0、平衡／門檻黃 #ffe066、有催化劑（快）綠 #33cc99。
   四步（steps [10,12,11,12]）：
     1 兩瓶一樣的反應物 — 兩瓶各 20 顆藍色反應物一顆顆出現、在瓶內抖動；右瓶瓶底的灰色催化劑顆粒發光，說明卡拉箭頭指過去；
       碼錶停在 0；蓋章「一樣的反應物」。
     2 右瓶反應較快 — 碼錶按下開始計時（閃光）；兩瓶藍球陸續變橘（變色時閃一下），偶爾也有橘變回藍；
       右瓶變得快、長條長得快（瓶頸旁「較快」綠／「較慢」灰）；蓋章「右瓶反應較快」。
     3 右瓶先到平衡 — 右瓶長條停在 60%（黃色虛線），標「已到平衡／仍在變來變去」：瓶內藍變橘、橘變藍成對發生、比例不變；
       左瓶「還在追」，長條繼續變長；蓋章「右瓶先到平衡」。
     4 最後一樣多 — 左瓶也停在 60%（標「已到平衡」），兩根長條一樣長、60% 字一起發光；右瓶催化劑顆粒發光「6 顆，沒有少」；
       蓋章「生成物一樣多」。
   【示意／簡化（黃區）】
     ① 平衡時生成物比例 60%（20 顆裡 12 顆橘）是假設的數字，只為了好看；真實反應的平衡比例由反應本身與溫度決定。
     ② 碼錶讀數（右瓶約 11 s、左瓶約 25 s 到平衡，快約 2.3 倍）是時間壓縮的示意，不是真實反應時間與倍率；
        第 2～4 步碼錶連續走（1 秒畫面＝1 秒碼錶），第 2 步開頭 1.5 秒才按下碼錶。
     ③ 轉換時刻用指數趨近 12·(1−e^(−kt)) 排定（右 k≈0.289/s、左 k≈0.127/s），哪一顆變色由 W5.hash 決定；
        「橘變回藍」以「一顆橘變藍＋同時一顆藍變橘」成對畫出（右瓶約每 1.3 s、左瓶約每 3 s 一對），所以比例不會跳動；
        真實的逆反應在平衡前也一直在發生，畫面只挑少數幾對示意，頻率不代表真實速率。
     ④ 每顆分子畫成一顆小球（藍＝反應物、橘＝生成物），不畫分子結構、不畫碰撞過程；分子在原位抖動，不畫真實的擴散。
        瓶內液體只是示意（無色透明溶液），沒有指定是哪一個反應。
     ⑤ 催化劑顆粒只畫 6 顆灰色小塊沉在瓶底（同 chem2_path 畫法、縮小 0.75 倍），數量、大小只是示意；
        「沒有少」以顆數不變表示（真實催化劑反應前後質量不變）。
     ⑥ 錐形瓶加橡皮塞表示密閉（可逆反應要在密閉系統才會達到平衡）；不畫溫度計、不畫加入催化劑的動作、不畫手。
     ⑦ draw 為時間純函式（只看 s.n／s.u／s.t／s.k），分子位置與變色時刻都由 W5.hash 與排程算出，無 Math.random。
   字級：畫布文字全部 22px 以上（字幕 22、標題 24、讀數 28、百分比 24、蓋章 24）；分子小球上不寫字。

   ─────────────── 匯出：window.C2Race（給動手做「兩瓶比賽」借用；只匯出，不影響本檔行為）───────────────
     C2Race.LAYOUT                  本檔版面常數 { BENCH:404, FB:404, FW:240, FH:280, LEVEL:0.66, LX:220, RX:740,
                                      SW:{x,y,r}, READ_Y:226, NOTE:{x,y,w,h}, BAR:{w:220,h:20,labY:428,y:444}, STAMP:{x,y}, SLOT_L, SLOT_R, PILL_Y:84 }
     C2Race.COLS                    顏色 { react, prod, cat, eq, fast, dim }
     C2Race.N / C2Race.NEQ          每瓶分子數 20／平衡時生成物顆數 12（60%）
     C2Race.K_R / C2Race.K_L        本檔用的轉換速率常數（右＝有催化劑、左＝沒有）
     C2Race.molSlots(cx, botY, w?, h?, level?) → [{x, y, r}]   瓶內 20 顆分子的位置（4/5/5/6 四列；r 隨瓶寬縮放）
     C2Race.buildPlan(k, o?) → plan       排定一瓶的變色時刻：k＝速率常數（1/s）；o.n（預設 20）、o.neq（預設 12）、
                                      o.swapT0／o.swapPer（成對「橘變藍＋藍變橘」從何時開始、每幾秒一對）、o.seed、o.tMax（預設 60）
                                      plan＝{ fwd:[t…] 淨轉換時刻、flips:[[{t, to:'P'|'R'}…]…] 每顆分子的變色紀錄、tEq 最後一顆淨轉換時刻 }
     C2Race.molState(plan, i, tau) → { prod 0..1（顏色混合）, flash 0..1, to }    第 i 顆在 tau 秒的狀態（tau<0＝全藍）
     C2Race.prodCount(plan, tau) → 整數    C2Race.prodSmooth(plan, tau) → 平滑顆數（給長條）
     C2Race.drawFlask(c, a, cx, botY, o?)   錐形瓶（C3.flask＋塞子＋液體）＋瓶內分子：o.plan、o.tau、o.t（抖動用）、o.molA 0..1、
                                      o.pop 0..1（分子依序出現）、o.grains 是否畫瓶底催化劑、o.grainGlow 0..1、o.w／o.h／o.level（預設本檔尺寸）、o.seed
     C2Race.grainsIn(c, a, x, y, t, o?)    瓶底催化劑顆粒（呼叫 C2Path.grains 再縮 o.scale 倍，預設 0.75、6 顆、不寫字）
     C2Race.stopwatch(c, x, y, r, ts, o?)  碼錶（60 s 一圈；o.press 0..1 按鈕按下、o.flash 0..1 外圈閃光、o.a）
     C2Race.ratioBar(c, a, x, y, w, frac, o?)   生成物比例長條：o.h（預設 20）、o.label（左上字）、o.pct 右上百分比字串、
                                      o.col（預設橘）、o.ghost 0..1 黃色虛線位置、o.glow 0..1 發光、o.labY 字的 y（預設 y−16）
     C2Race.pill(c, a, str, x, y, col)      瓶頸旁狀態膠囊（22px、maxW 160）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const PF = window.C2Profile, PA = window.C2Path;
  const STEPS = [10, 12, 11, 12];

  /* ══════════════ 顏色與版面 ══════════════ */
  const COLS = { react: '#4dd2ff', prod: '#ff8040', cat: '#b8c4c0', eq: '#ffe066', fast: '#33cc99', dim: '#a3b8b0' };
  const BENCH = 404, FB = 404, FW = 240, FH = 280, LEVEL = 0.66;
  const LX = 220, RX = 740;
  const SW = { x: 480, y: 150, r: 46 }, READ_Y = 226;
  const NOTE = { x: 352, y: 256, w: 256, h: 136 };
  const BAR = { w: 220, h: 20, labY: 428, y: 444 };
  const STAMP = { x: 480, y: 448 };
  const SLOT_L = { x: 94, y: 170 }, SLOT_R = { x: 866, y: 170 }, PILL_Y = 84;
  const GRAIN_Y = FB - 13, NGRAIN = 6;
  const N = 20, NEQ = 12;

  /* ══════════════ 瓶內分子位置 ══════════════ */
  function flaskHW(y, botY, w, h) {          /* 與 C3.flaskPath 同一組幾何：瓶頸寬 0.3w、瓶頸高 0.28h、側壁斜到 (x0+6, botY−12) */
    const nw = w * 0.3, sh = botY - h + h * 0.28;
    if (y <= sh) return nw / 2;
    return lerp(nw / 2, w / 2 - 6, clamp01((y - sh) / (botY - 12 - sh)));
  }
  function molSlots(cx, botY, w, h, level) {
    w = w || FW; h = h || FH; level = level == null ? LEVEL : level;
    const sc = w / FW, r = 10 * sc, sh = botY - h + h * 0.28, surf = botY - (botY - sh) * level;
    const rows = [4, 5, 5, 6], y0 = surf + 21 * sc, y1 = botY - 40 * sc, out = [];
    rows.forEach((m, j) => {
      const y = lerp(y0, y1, j / (rows.length - 1)), hw = flaskHW(y, botY, w, h) - 16 * sc;
      for (let q = 0; q < m; q++) {
        const i = out.length, x = cx + (m === 1 ? 0 : lerp(-hw, hw, q / (m - 1))) + (hash(i * 4.1 + 0.7) - 0.5) * 8 * sc;
        out.push({ x, y: y + (hash(i * 2.9 + 1.3) - 0.5) * 6 * sc, r });
      }
    });
    return out;
  }

  /* ══════════════ 變色排程（純函式：載入時算一次，之後只查表） ══════════════ */
  function buildPlan(k, o) {
    o = o || {};
    const n = o.n || N, neq = o.neq || NEQ, seed = o.seed || 0, tMax = o.tMax || 60;
    const fwd = []; for (let i = 1; i <= neq; i++) fwd.push(-Math.log(1 - (i - 0.5) / neq) / k);
    const ev = fwd.map(t => ({ t, kind: 'f' }));
    if (o.swapPer) for (let t = o.swapT0 || 0, j = 0; t < tMax; j++, t += o.swapPer) ev.push({ t: t + (hash(seed + j * 3.3) - 0.5) * 0.5 * o.swapPer, kind: 's' });
    ev.sort((a, b) => a.t - b.t);
    const prod = new Array(n).fill(false), last = new Array(n).fill(-99), flips = prod.map(() => []);
    const pick = (want, t, h) => {
      let c = []; for (let i = 0; i < n; i++) if (prod[i] === want && t - last[i] > 1.2) c.push(i);
      if (!c.length) for (let i = 0; i < n; i++) if (prod[i] === want) c.push(i);
      return c.length ? c[Math.floor(h * c.length) % c.length] : -1;
    };
    const flip = (i, t) => { prod[i] = !prod[i]; last[i] = t; flips[i].push({ t, to: prod[i] ? 'P' : 'R' }); };
    ev.forEach((e, j) => {
      if (e.kind === 'f') { const i = pick(false, e.t, hash(seed + j * 7.31 + 0.5)); if (i >= 0) flip(i, e.t); return; }
      const np = prod.filter(Boolean).length;
      if (np < 2 || np >= n) return;
      const a = pick(true, e.t, hash(seed + j * 5.17 + 1.9)), b = pick(false, e.t, hash(seed + j * 9.43 + 2.7));
      if (a >= 0 && b >= 0) { flip(a, e.t); flip(b, e.t); }
    });
    return { n, neq, fwd, flips, tEq: fwd[fwd.length - 1] };
  }
  function molState(plan, i, tau) {
    const fl = plan.flips[i]; let st = null;
    for (const f of fl) if (f.t <= tau) st = f;
    if (!st) return { prod: 0, flash: 0, to: 'R' };
    const m = ease(seg(tau, st.t, st.t + 0.35)), p = st.to === 'P' ? m : 1 - m;
    return { prod: p, flash: clamp01(1 - (tau - st.t) / 0.7), to: st.to };
  }
  const prodCount = (plan, tau) => plan.fwd.filter(t => t <= tau).length;
  const prodSmooth = (plan, tau) => plan.fwd.reduce((v, t) => v + ease(seg(tau, t, t + 0.45)), 0);

  /* 右＝有催化劑（快）、左＝沒有（慢）：最後一顆淨轉換在 11 s／25 s */
  const K_R = Math.log(2 * NEQ) / 11, K_L = Math.log(2 * NEQ) / 25;
  const PLAN_R = buildPlan(K_R, { swapT0: 2.5, swapPer: 1.3, seed: 11 });
  const PLAN_L = buildPlan(K_L, { swapT0: 4.2, swapPer: 3.0, seed: 37 });

  /* ══════════════ 畫法（匯出） ══════════════ */
  function ball(c, x, y, r, col, a) {
    if (PF && PF.drawBall) PF.drawBall(c, x, y, r, col, { a });
    else C3.withA(c, a, () => W5.ball(c, x, y, r, col));
  }
  function grainsIn(c, a, x, y, t, o) {
    o = o || {}; if (a <= 0.02) return;
    const s = o.scale || 0.75, n = o.n || NGRAIN;
    c.save(); c.translate(x, y); c.scale(s, s); c.translate(-x, -y);
    if (PA && PA.grains) PA.grains(c, a, x, y, t, { n, label: false, glow: o.glow || 0 });
    else C3.withA(c, a, () => {
      if (o.glow > 0.02) W5.glow(c, x, y, 70, COLS.fast, 0.35 * o.glow);
      for (let i = 0; i < n; i++) { c.fillStyle = COLS.cat; c.beginPath(); c.arc(x + (i - (n - 1) / 2) * 15, y + (i % 2 ? 6 : -7), 10, 0, TAU); c.fill(); }
    });
    c.restore();
  }
  function drawFlask(c, a, cx, botY, o) {
    o = o || {}; if (a <= 0.02) return;
    const w = o.w || FW, h = o.h || FH, level = o.level == null ? LEVEL : o.level, t = o.t || 0;
    C3.withA(c, a, () => {
      c.save(); c.fillStyle = 'rgba(8,18,14,0.35)'; c.beginPath(); c.ellipse(cx + 4, botY + 2, w / 2 + 4, 5, 0, 0, TAU); c.fill(); c.restore();
      C3.flask(c, cx, botY, w, h, { level, t, liq: 'rgba(176,220,245,0.18)', stopper: 1 });
      c.save(); C3.flaskPath(c, cx, botY, w, h); c.clip();
      if (o.grains) grainsIn(c, 1, cx, botY - 13 * w / FW, t, { glow: o.grainGlow || 0, scale: 0.75 * w / FW });
      const slots = molSlots(cx, botY, w, h, level), pop = o.pop == null ? 1 : o.pop, seed = o.seed || 0;
      slots.forEach((p, i) => {
        const ap = clamp01((pop * (slots.length + 4) - i) / 4); if (ap <= 0.02) return;
        const j = C3.jig(seed + i * 1.37, t, 3.2 * w / FW);
        const ms = o.plan ? molState(o.plan, i, o.tau == null ? -1 : o.tau) : { prod: 0, flash: 0, to: 'R' };
        const x = p.x + j.x, y = p.y + j.y - (1 - ap) * 14;
        if (ms.flash > 0.02) C3.flash(c, x, y, ms.flash, ms.to === 'P' ? COLS.eq : '#f6f3ea', p.r * 1.5);
        ball(c, x, y, p.r, C3.mixHex(COLS.react, COLS.prod, ms.prod), (o.molA == null ? 1 : o.molA) * ap);
      });
      c.restore();
    });
  }
  function stopwatch(c, x, y, r, ts, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a, press = o.press || 0, flash = o.flash || 0;
    if (a <= 0.02) return;
    C3.withA(c, a, () => {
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
      if (flash > 0.02) { c.globalAlpha *= flash; c.strokeStyle = COL.yellow; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r + 6 + 14 * (1 - flash), 0, TAU); c.stroke(); }
    });
  }
  function ratioBar(c, a, x, y, w, frac, o) {
    o = o || {}; if (a <= 0.02) return;
    const h = o.h || BAR.h, col = o.col || COLS.prod, ly = o.labY == null ? y - 16 : o.labY;
    if (o.glow > 0.02) C3.withA(c, a * o.glow, () => W5.glow(c, x + 3 + clamp01(frac) * (w - 6), y + h / 2, 46, col, 0.5));
    C3.meterBar(c, x, y, w, h, frac, col, { a, ghost: o.ghost });
    if (o.label) T(c, a, o.label, x, ly, COLS.dim, 22, 'left', false, w - 56);
    if (o.pct) T(c, a, o.pct, x + w, ly, col, 24, 'right', true, 70);
  }
  const pill = (c, a, str, x, y, col) => P(c, a, str, x, y, col, 22, 'center', false, 160);

  /* ══════════════ 本檔場景 ══════════════ */
  const T_PRESS = 1.5;
  function tauOf(s) {
    if (s.n === 1) return -1;
    if (s.n === 2) return s.u >= T_PRESS ? s.u - T_PRESS : -1;
    if (s.n === 3) return STEPS[1] - T_PRESS + s.u;
    return STEPS[1] - T_PRESS + STEPS[2] + s.u;
  }
  const GHOST = NEQ / N;
  function scene(c, s, o) {
    const t = s.t, tau = tauOf(s);
    C3.backdrop(c, { bench: BENCH });
    /* 瓶子＋分子 */
    drawFlask(c, 1, LX, FB, { plan: PLAN_L, tau, t, pop: o.pop, seed: 3 });
    drawFlask(c, 1, RX, FB, { plan: PLAN_R, tau, t, pop: o.pop, seed: 9, grains: true, grainGlow: o.grainGlow || 0 });
    P(c, 1, L('沒有催化劑', 'No catalyst'), LX, PILL_Y, COL.white, 22, 'center', false, 220);
    P(c, 1, L('有催化劑', 'With catalyst'), RX, PILL_Y, COLS.fast, 22, 'center', false, 220);
    /* 碼錶＋讀數 */
    const ts = Math.max(0, tau);
    stopwatch(c, SW.x, SW.y, SW.r, ts, { press: o.press || 0, flash: o.swFlash || 0 });
    T(c, 1, ts.toFixed(1) + ' s', SW.x, READ_Y, tau >= 0 ? COL.white : COLS.dim, 28, 'center', true, 200);
    /* 長條 */
    const gh = o.ghost || 0;
    [[LX, PLAN_L, o.glowL || 0], [RX, PLAN_R, o.glowR || 0]].forEach(([cx, pl, gl]) => {
      const n = tau < 0 ? 0 : prodCount(pl, tau), sm = tau < 0 ? 0 : prodSmooth(pl, tau);
      ratioBar(c, 1, cx - BAR.w / 2, BAR.y, BAR.w, sm / N, { label: L('生成物比例', 'Product share'), pct: (n * 100 / N) + '%', ghost: gh > 0.02 ? GHOST : null, glow: gl, labY: BAR.labY });
    });
    return tau;
  }
  function noteCard(c, a, lines, u) {
    if (a <= 0.02) return;
    C3.panel(c, NOTE.x, NOTE.y, NOTE.w, NOTE.h, { a, bg: 'rgba(11,26,21,0.85)' });
    lines.forEach((ln, i) => {
      const la = a * ease(seg(u, ln[3], ln[3] + 0.5));
      T(c, la, L(ln[0], ln[1]), NOTE.x + 14, NOTE.y + 24 + i * 30, ln[2], 22, 'left', false, NOTE.w - 28);
    });
  }
  const swap = (u, a) => [1 - ease(seg(u, a - 0.3, a)), ease(seg(u, a, a + 0.3))];

  /* ───────── 第 1 步：兩瓶一樣的反應物 ───────── */
  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    const gg = seg(u, 3.6, 4.2) * (0.6 + 0.4 * Math.sin(t * 3.4)) * (1 - 0.5 * seg(u, 8, 9));
    scene(c, s, { pop: seg(u, 0.3, 3.0), grainGlow: gg });
    noteCard(c, 1, [
      ['一樣的反應物', 'Same reactants', COL.white, 0.6],
      ['各 20 顆（藍）', '20 each (blue)', COLS.react, 1.8],
      ['右瓶多了催化劑', 'Right: + catalyst', COLS.cat, 3.6],
      ['碼錶還沒按', 'Clock not started', COLS.dim, 6.0]
    ], u);
    C3.curveArrow(c, NOTE.x + NOTE.w + 4, NOTE.y + 98, 664, 352, RX - 30, GRAIN_Y - 8, COLS.cat, { k: ease(seg(u, 3.8, 4.6)), lw: 4 });
    C3.withA(c, ease(seg(u, 3.8, 4.4)), () => W5.glow(c, RX, GRAIN_Y, 50, COLS.cat, 0.25 + 0.15 * Math.sin(t * 4)));
    C3.stamp(c, L('一樣的反應物', 'Same reactants'), STAMP.x, STAMP.y, COLS.react, seg(u, 7.6, 8.2), k, 24, 250);
    C3.title(c, k, L('兩瓶一樣的反應物', 'Two identical flasks'));
    const [o1, o2] = swap(u, 4.8);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('左右兩瓶裝一樣的反應物，各 20 顆藍色分子，溫度也一樣', 'Both flasks hold the same reactants — 20 blue molecules each, same temperature'), COL.yellow);
    C3.caption(c, k * o2, L('唯一的差別：右瓶多放了一點灰色催化劑顆粒，沉在瓶底', 'The only difference: a few grey catalyst grains sit at the bottom of the right flask'), COL.yellow);
  }

  /* ───────── 第 2 步：右瓶反應較快 ───────── */
  function step2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    const press = Math.sin(Math.PI * seg(u, T_PRESS - 0.3, T_PRESS + 0.2));
    const fa = ease(seg(u, 6.0, 6.5));
    scene(c, s, { press, swFlash: u > T_PRESS ? 1 - seg(u, T_PRESS, T_PRESS + 0.8) : 0, glowR: fa * (0.5 + 0.5 * Math.sin(t * 3.2)) });
    pill(c, fa, L('較快', 'Faster'), SLOT_R.x, SLOT_R.y, COLS.fast);
    pill(c, ease(seg(u, 7.4, 7.9)), L('較慢', 'Slower'), SLOT_L.x, SLOT_L.y, COLS.dim);
    noteCard(c, 1, [
      ['按下碼錶', 'Clock starts', COL.yellow, 1.5],
      ['藍 → 橘 開始反應', 'Blue → orange', COLS.prod, 2.8],
      ['右瓶變得比較快', 'Right is faster', COLS.fast, 6.0],
      ['左瓶比較慢', 'Left is slower', COLS.dim, 7.4]
    ], u);
    C3.stamp(c, L('右瓶反應較快', 'Right is faster'), STAMP.x, STAMP.y, COLS.fast, seg(u, 9.6, 10.2), k, 24, 250);
    C3.title(c, k, L('右瓶反應較快', 'Right flask is faster'));
    const [o1, o2] = swap(u, 5.6);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('按下碼錶：兩瓶的藍色反應物都開始變成橘色生成物（偶爾也有橘變回藍）', 'Clock on: blue reactants turn into orange products (now and then one turns back)'), COL.yellow);
    C3.caption(c, k * o2, L('有催化劑的右瓶變得比較快，生成物比例長條長得比較快', 'With the catalyst, the right flask converts faster — its product bar grows faster'), COL.yellow);
  }

  /* ───────── 第 3 步：右瓶先到平衡 ───────── */
  function step3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    const eqA = ease(seg(u, 1.0, 1.5)), gh = ease(seg(u, 1.0, 1.6));
    scene(c, s, { ghost: gh, glowR: eqA * (0.5 + 0.5 * Math.sin(t * 3)) });
    pill(c, 1 - eqA, L('較快', 'Faster'), SLOT_R.x, SLOT_R.y, COLS.fast);
    pill(c, eqA, L('已到平衡', 'Equilibrium'), SLOT_R.x, SLOT_R.y, COLS.eq);
    T(c, ease(seg(u, 2.4, 2.9)) * (0.8 + 0.2 * Math.sin(t * 4)), L('仍在變來變去', 'still swapping'), SLOT_R.x, SLOT_R.y + 36, COL.white, 22, 'center', false, 160);
    const ca = ease(seg(u, 5.8, 6.3));
    pill(c, 1 - ca, L('較慢', 'Slower'), SLOT_L.x, SLOT_L.y, COLS.dim);
    pill(c, ca, L('還在追', 'Catching up'), SLOT_L.x, SLOT_L.y, COLS.dim);
    noteCard(c, 1, [
      ['右瓶先到平衡', 'Right: balanced', COLS.eq, 1.0],
      ['藍 ⇌ 橘 一直在換', 'Blue ⇌ orange swap', COL.white, 2.4],
      ['比例停在 60%', 'Stays at 60%', COLS.eq, 4.0],
      ['左瓶還在追', 'Left catching up', COLS.dim, 5.8]
    ], u);
    C3.stamp(c, L('右瓶先到平衡', 'Right first'), STAMP.x, STAMP.y, COLS.eq, seg(u, 8.4, 9.0), k, 24, 250);
    C3.title(c, k, L('右瓶先到平衡', 'Right flask settles first'));
    const [o1, o2] = swap(u, 5.4);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('右瓶先到平衡：生成物比例停在 60%，不再增加', 'The right flask reaches equilibrium first: its product share stops at 60%'), COL.yellow);
    C3.caption(c, k * o2, L('平衡時藍變橘、橘變藍仍一直發生，只是兩邊一樣快（動態平衡）', 'Blue → orange and back keep happening, equally fast (dynamic equilibrium)'), COL.yellow);
  }

  /* ───────── 第 4 步：最後一樣多 ───────── */
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    const la = ease(seg(u, 3.8, 4.3)), same = ease(seg(u, 5.0, 5.5)) * (0.55 + 0.45 * Math.sin(t * 3.4));
    const gg = ease(seg(u, 6.4, 7.0)) * (0.6 + 0.4 * Math.sin(t * 3.0));
    scene(c, s, { ghost: 1, glowL: same, glowR: same, grainGlow: gg });
    pill(c, 1, L('已到平衡', 'Equilibrium'), SLOT_R.x, SLOT_R.y, COLS.eq);
    T(c, 0.8 + 0.2 * Math.sin(t * 4), L('仍在變來變去', 'still swapping'), SLOT_R.x, SLOT_R.y + 36, COL.white, 22, 'center', false, 160);
    pill(c, 1 - la, L('還在追', 'Catching up'), SLOT_L.x, SLOT_L.y, COLS.dim);
    pill(c, la, L('已到平衡', 'Equilibrium'), SLOT_L.x, SLOT_L.y, COLS.eq);
    T(c, ease(seg(u, 4.6, 5.1)) * (0.8 + 0.2 * Math.sin(t * 4 + 1)), L('仍在變來變去', 'still swapping'), SLOT_L.x, SLOT_L.y + 36, COL.white, 22, 'center', false, 160);
    noteCard(c, 1, [
      ['左瓶也到平衡', 'Left: balanced too', COLS.eq, 3.8],
      ['兩瓶都是 60%', 'Both at 60%', COLS.prod, 5.0],
      ['催化劑 6 顆，沒有少', 'Catalyst: still 6', COLS.cat, 6.4],
      ['只是比較快到', 'Just gets there first', COLS.fast, 8.0]
    ], u);
    C3.stamp(c, L('生成物一樣多', 'Same product'), STAMP.x, STAMP.y, COLS.prod, seg(u, 9.0, 9.6), k, 24, 250);
    C3.title(c, k, L('最後一樣多', 'Same amount in the end'));
    const [o1, o2] = swap(u, 5.6);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('沒有催化劑的左瓶慢慢也到平衡，生成物比例同樣停在 60%', 'The left flask gets there too, more slowly — its product share also stops at 60%'), COL.yellow);
    C3.caption(c, k * o2, L('兩瓶最後的生成物一樣多；催化劑沒有用掉，只是讓右瓶比較早到平衡', 'Same product in both; the catalyst is not used up — it only gets there sooner'), COL.yellow);
  }

  W5.register('race', {
    canvas: 'cvs-race',
    steps: STEPS,
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });

  /* ══════════════ 匯出（給動手做「兩瓶比賽」借用） ══════════════ */
  window.C2Race = {
    LAYOUT: { BENCH, FB, FW, FH, LEVEL, LX, RX, SW, READ_Y, NOTE, BAR, STAMP, SLOT_L, SLOT_R, PILL_Y },
    COLS, N, NEQ, K_R, K_L,
    molSlots, buildPlan, molState, prodCount, prodSmooth,
    drawFlask, grainsIn, stopwatch, ratioBar, pill
  };
})();
