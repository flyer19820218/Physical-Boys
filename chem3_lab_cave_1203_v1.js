/* ==================================================================
   chem3_lab_cave_1203_v1.js ｜ Tab 5 動手做：快轉三千年的石灰岩洞（同一個可逆反應，兩個地方往兩個方向）
   依賴：chem3_common_1203_v1.js（window.C3）、chem3_labkit_1203_v1.js（C3Lab.make）。key=cave、tab=tab5。
   版面：h2 → 小標 → 畫布 → 結果框 → 說明小字 → 操作鈕（AGENTS 3.5）；不畫手、不用輸入框。
   平衡式：CaCO₃(固) ＋ H₂O ＋ CO₂ ⇌ Ca(HCO₃)₂(aq)
   畫面（960×540）：
     左上＝放大鏡（可切換視角：看地表＝向右、看洞頂＝向左），下方兩行字寫目前是「溶蝕」或「沉積」；
     右＝石灰岩洞剖面（雲＋雨、草地與土壤、石灰岩層＋三條岩縫、洞穴、洞頂三根鐘乳石、洞底三根石筍）；
     右上＝「經過 N 年」計數（畫面 1 秒 ＝ 100 年，最多 3000 年）；
     最下＝化學式條，⇌ 的長箭頭標示目前看的位置是往右或往左。
   流程：
     1 先按「看地表（向右）」「看洞頂（向左）」比一比放大鏡裡的反應（也可以直接點剖面圖的上半或下半）
     2 按「▶ 快轉三千年」：雨水一直落下、岩縫滲水、洞頂水滴持續滴落（CO₂ 氣泡逸出、水蒸發），
       鐘乳石與石筍隨年數慢慢變長，並顯示長度（鐘乳石約 3 cm）；洞穴也一點點變大
     3 可「⏸ 暫停／▶ 繼續」；三千年到了顯示結論；「▶ 從頭再看」「⟲ 重來」
   實作重點：
     - 放大鏡內的反應事件用「放大鏡時間 S.vt」的解析式排程（約每 3 秒一組，不用 Math.random、不累積狀態）；
       地表：CO₂＋H₂O 靠近一塊 CaCO₃ → 閃光 → 變成 Ca²⁺＋2 HCO₃⁻ 向右飄走（岩面一排排後退）；
       洞頂：Ca²⁺＋2 HCO₃⁻ 合成 CaCO₃ 貼到鐘乳石尖端（一排排向下長）、CO₂ 與 H₂O 離開水滴。
     - 剖面圖水珠顏色：淡粉＝溶了 CO₂ 的弱酸性水；到洞頂失去 CO₂、水分蒸發後變回淡藍。
   【示意／簡化（黃區）】
     ① 「畫面 1 秒 ＝ 100 年、最多 3000 年」、鐘乳石 3 cm／3000 年（＝每千年 1 cm）、石筍 2 cm／3000 年的長度與
        洞頂升高 12 px 都是示意；真實生長速率依滴水量、CO₂ 濃度、溫度與地區而不同（常見約每年 0.1 mm 至 1 mm 等級）。
     ② 洞穴大小、岩層厚度、岩縫位置與彎曲、三根鐘乳石與石筍的位置都是示意，不按真實比例；
        石筍與鐘乳石未畫出「石柱相連成石柱」的後期樣貌。
     ③ 雨水吸收 CO₂ 成弱酸性水（H₂CO₃）只用「水珠變淡粉」表示；土壤中的 CO₂ 來源（根呼吸、微生物分解）省略。
     ④ 放大鏡把碳酸鈣畫成「CaCO₃ 小方塊」（不畫晶格與 CO₃²⁻ 離子）；反應整合成一步
        CaCO₃ ＋ H₂O ＋ CO₂ ⇌ Ca²⁺ ＋ 2 HCO₃⁻，省略 H₂CO₃ 等中間步驟與水合作用；
        粒子個數、大小、速度皆不按真實比例，約每 3 秒一組只是示意。
     ⑤ 放大鏡只看單一視角（地表向右、洞頂向左），兩處的反應實際上同時進行；放大鏡的位置用虛線圈與引線標示，
        不代表實際放大倍率。
     ⑥ 實驗台被框架插在 #tab5 最後面，所以「鐘乳石」與「血液緩衝」兩個子分頁底下都看得到。
   ================================================================== */
(function () {
  'use strict';
  if (typeof C3Lab === 'undefined' || typeof C3 === 'undefined' || typeof W5 === 'undefined') return;
  const T = C3Lab.T, COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;

  /* ── 幾何（畫布 960×540） ── */
  const SX0 = 322, SX1 = 940, ST = 92, SB = 446;                 /* 剖面圖框 */
  const SKY = 146, GRASS = 156, SOIL = 180, ROOF0 = 294, FLOOR = 430;
  const XS = [440, 640, 840], KL = [1, 0.72, 0.88], KS = [1, 0.8, 0.9];   /* 三根石柱的 x、長度係數 */
  const YMAX = 3000;                                              /* 最多 3000 年；畫面 1 秒 ＝ 100 年 */
  const RATE = 100;
  const LX = 165, LY = 262, LR = 125;                             /* 放大鏡 */
  const TH = 36, SURF = LY + 30, YB = LY - 35;                    /* 小方塊行距、地表線、鐘乳石前緣 */
  const P = 3.0, D = 2.7;                                         /* 放大鏡反應事件週期／長度 */
  const TEAL = '#4dd2ff', CORAL = '#ff8040', PINK = '#f5a3c7', BLUE = '#9fd6f2';

  function init() {
    const S = { view: 'surf', seen: { surf: true, roof: false }, Y: 0, run: false, started: false, done: false, tt: 0, vt: 0, nudge: 0 };
    S.reset = () => {
      const n = init();
      Object.keys(n).forEach(k => { if (k !== 'reset') S[k] = n[k]; });
    };
    return S;
  }
  function setView(S, v) {
    if (S.view !== v) { S.view = v; S.vt = 0; }
    S.seen[v] = true;
  }
  function toggleRun(S) {
    if (S.done) { S.Y = 0; S.done = false; S.started = true; S.run = true; return; }
    S.started = true; S.run = !S.run;
  }

  /* ── 剖面幾何 ── */
  const roofAt = (x, g) => ROOF0 - 12 * g + 46 * Math.pow(Math.min(1, Math.abs(x - 632) / 296), 2);
  function spots(S) {
    const g = S.Y / YMAX;
    return XS.map((x, i) => {
      const roof = roofAt(x, g), len = 8 + 46 * g * KL[i], hs = 4 + 32 * g * KS[i];
      return { x, roof, len, hs, tip: roof + len, stag: FLOOR - hs, i };
    });
  }
  function crackPt(i, t, g) {
    const x0 = XS[i], roof = roofAt(x0, g);
    return [x0 + 12 * Math.sin(t * 6 + i * 2.1) * (1 - t), SOIL + t * (roof - SOIL)];
  }
  const cmTite = S => S.Y / 1000, cmMite = S => S.Y / 1500;

  /* ── 剖面圖 ── */
  function drawSection(c, S, t) {
    const g = S.Y / YMAX, sp = spots(S);
    c.save();
    W5.rr(c, SX0, ST, SX1 - SX0, SB - ST, 12); c.clip();
    /* 天空與地表 */
    const sk = c.createLinearGradient(0, ST, 0, SKY); sk.addColorStop(0, '#1c3a4a'); sk.addColorStop(1, '#2b4d52');
    c.fillStyle = sk; c.fillRect(SX0, ST, SX1 - SX0, SKY - ST);
    c.fillStyle = '#3f6d3a'; c.fillRect(SX0, SKY, SX1 - SX0, GRASS - SKY);
    c.fillStyle = '#5a4632'; c.fillRect(SX0, GRASS, SX1 - SX0, SOIL - GRASS);
    /* 石灰岩層 */
    c.fillStyle = '#8b7d66'; c.fillRect(SX0, SOIL, SX1 - SX0, SB - SOIL);
    c.strokeStyle = 'rgba(60,50,40,0.30)'; c.lineWidth = 2;
    for (let y = SOIL + 34; y < SB; y += 38) { c.beginPath(); c.moveTo(SX0, y); c.lineTo(SX1, y + 6); c.stroke(); }
    /* 洞穴（頂部隨年數稍微升高＝被溶出來） */
    const cg = c.createLinearGradient(0, ROOF0 - 20, 0, FLOOR); cg.addColorStop(0, '#2a2219'); cg.addColorStop(1, '#15110d');
    c.fillStyle = cg; c.beginPath(); c.moveTo(336, FLOOR);
    for (let x = 336; x <= 926; x += 10) c.lineTo(x, roofAt(x, g));
    c.lineTo(926, roofAt(926, g)); c.lineTo(926, FLOOR); c.closePath(); c.fill();
    /* 岩縫（隨年數變寬）與溶蝕空洞（隨年數變大） */
    for (let i = 0; i < 3; i++) {
      c.strokeStyle = '#4a3f30'; c.lineWidth = 2.6 + 3.2 * g; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath();
      for (let j = 0; j <= 24; j++) { const p = crackPt(i, j / 24, g); j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }
      c.stroke();
      [0.32, 0.62].forEach((tt, q) => {
        const p = crackPt(i, tt, g), sgn = q ? 1 : -1;
        c.fillStyle = '#3a3128'; c.beginPath(); c.ellipse(p[0] + sgn * (7 + 6 * g), p[1], 3 + 11 * g, 3 + 6 * g, 0, 0, TAU); c.fill();
      });
    }
    /* 雲＋雨（下落後變粉紅＝溶了 CO₂ 的弱酸性水） */
    XS.forEach((x, i) => {
      c.fillStyle = 'rgba(214,228,232,0.9)';
      [[-22, 4, 13], [-6, -4, 17], [14, 0, 15], [28, 6, 11]].forEach(q => { c.beginPath(); c.arc(x + q[0], 108 + q[1], q[2], 0, TAU); c.fill(); });
      for (let k = 0; k < 5; k++) {
        const ph = (t * 0.95 + hash(i * 17 + k * 3 + 1)) % 1, rx = x - 40 + hash(i * 13 + k * 5 + 2) * 80;
        c.strokeStyle = 'rgba(159,214,242,0.9)'; c.lineWidth = 2.4; c.beginPath();
        c.moveTo(rx, 124 + ph * 22); c.lineTo(rx - 2, 132 + ph * 22); c.stroke();
        const ph2 = (t * 0.55 + hash(i * 19 + k * 7 + 3)) % 1;
        c.fillStyle = PINK; c.beginPath(); c.arc(rx, GRASS + 3 + ph2 * (SOIL - GRASS - 6), 3, 0, TAU); c.fill();
      }
    });
    /* 岩縫裡的滲水（粉紅 → 到洞頂變淡藍） */
    for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) {
      const u = (t * 0.2 + j / 5 + i * 0.17) % 1, p = crackPt(i, u, g);
      c.fillStyle = C3.mixHex(PINK, BLUE, ease(seg(u, 0.7, 1))); c.beginPath(); c.arc(p[0], p[1], 3, 0, TAU); c.fill();
    }
    /* 石筍、鐘乳石 */
    sp.forEach(s => {
      const wb = 14 + 8 * g;
      const gs = c.createLinearGradient(0, s.stag, 0, FLOOR); gs.addColorStop(0, '#f6efe0'); gs.addColorStop(1, '#d8cbb0');
      c.fillStyle = gs; c.strokeStyle = 'rgba(120,105,85,0.8)'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(s.x - wb, FLOOR + 1); c.quadraticCurveTo(s.x - wb * 0.4, FLOOR - s.hs * 0.6, s.x, s.stag);
      c.quadraticCurveTo(s.x + wb * 0.4, FLOOR - s.hs * 0.6, s.x + wb, FLOOR + 1); c.closePath(); c.fill(); c.stroke();
      const wt = 11 + 6 * g, gt = c.createLinearGradient(0, s.roof, 0, s.tip); gt.addColorStop(0, '#d8cbb0'); gt.addColorStop(1, '#f6efe0');
      c.fillStyle = gt;
      c.beginPath(); c.moveTo(s.x - wt, s.roof - 2); c.quadraticCurveTo(s.x - wt * 0.45, s.roof + s.len * 0.65, s.x, s.tip);
      c.quadraticCurveTo(s.x + wt * 0.45, s.roof + s.len * 0.65, s.x + wt, s.roof - 2); c.closePath(); c.fill(); c.stroke();
    });
    /* 水滴：掛在尖端變大（粉→藍），落下滴在石筍上；CO₂ 氣泡逸出、水蒸氣上升 */
    const Pd = 2.0;
    sp.forEach(s => {
      const ph = (t + s.i * 0.63) % Pd, f = ph / Pd, hang = 0.7;
      if (f < hang) {
        const hk = ease(f / hang), r = 1.8 + 3.2 * hk;
        C3.drop(c, s.x, s.tip + 1.9 * r, r, C3.mixHex(PINK, BLUE, ease(clamp01(f / 0.5))));
        const p = clamp01((f - 0.16) / 0.52);                  /* CO₂ 小分子往左上飄出去 */
        if (p > 0 && p < 1) C3.co2(c, s.x - 12 - p * 36, s.tip + 12 - p * 20 + Math.sin(p * 9) * 3, 5.5, -0.5 + p * 0.8, { a: 1 - ease(seg(p, 0.6, 1)) });
        for (let q = 0; q < 2; q++) {                           /* 水蒸氣 */
          const v = (t * 0.55 + s.i * 0.3 + q * 0.5) % 1;
          c.fillStyle = 'rgba(205,232,245,' + (0.5 * (1 - v)).toFixed(3) + ')';
          c.beginPath(); c.arc(s.x + 14 + q * 5 + Math.sin(v * 8 + q) * 3, s.tip + 14 - v * 26, 2.6, 0, TAU); c.fill();
        }
      } else {
        const k = (f - hang) / (1 - hang), r = 5, y0 = s.tip + 1.9 * r, y1 = s.stag - 1.1 * r;
        C3.drop(c, s.x, C3.dripY(k, y0, Math.max(y0, y1)), r, BLUE);
        if (k > 0.9) { c.strokeStyle = 'rgba(246,243,234,' + (0.8 * (1 - (k - 0.9) / 0.1)).toFixed(3) + ')'; c.lineWidth = 2; c.beginPath(); c.ellipse(s.x, s.stag, 8 + (k - 0.9) * 60, 3, 0, 0, TAU); c.stroke(); }
      }
    });
    c.restore();
    c.strokeStyle = 'rgba(246,243,234,0.32)'; c.lineWidth = 2; W5.rr(c, SX0, ST, SX1 - SX0, SB - ST, 12); c.stroke();

    /* 文字標籤（22px；固定位置避開石柱與水滴） */
    C3.P(c, 1, T('溶蝕 →', 'Dissolve →'), 540, 224, TEAL, 22, 'center', false, 150);
    C3.P(c, 1, T('弱酸性水', 'Weak acid'), 740, 224, PINK, 22, 'center', false, 150);
    C3.T(c, 1, T('CO₂ 逸出', 'CO₂ escapes'), 735, 336, '#e8f4ff', 22, 'center', false, 150);
    C3.T(c, 1, T('水蒸發', 'Evaporation'), 735, 364, '#cde8f5', 22, 'center', false, 150);
    C3.P(c, 1, T('沉積 ←', 'Deposit ←'), 735, 410, CORAL, 22, 'center', false, 150);
    const s0 = sp[0];
    C3.T(c, 1, T('鐘乳石', 'Stalactite'), 464, 326, COL.white, 22, 'left', false, 140);
    C3.T(c, 1, '≈ ' + cmTite(S).toFixed(1) + ' cm', 464, 352, COL.yellow, 22, 'left', true, 140);
    C3.T(c, 1, T('石筍', 'Stalagmite'), 468, 394, COL.white, 22, 'left', false, 140);
    C3.T(c, 1, '≈ ' + cmMite(S).toFixed(1) + ' cm', 468, 420, COL.yellow, 22, 'left', true, 140);
    return { surf: [XS[0], SOIL + 22], roof: [s0.x, s0.tip + 8] };
  }

  /* ── 放大鏡裡共用的畫法：CaCO₃ 小方塊 ── */
  function tile(c, x, y, a, sc, seed, t) {
    if (a <= 0.02) return;
    const jg = C3.jig(seed * 5 + 3, t, 1.1), w = 64 * (sc || 1), h = 32 * (sc || 1);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, '#8e8872'); g.addColorStop(1, '#6f6a5c');
    c.fillStyle = g; W5.rr(c, x + jg.x - w / 2, y + jg.y - h / 2, w, h, 7); c.fill();
    c.lineWidth = 2; c.strokeStyle = '#d6cfb8'; c.stroke();
    const inside = Math.hypot(Math.abs(x - LX) + 30, Math.abs(y - LY) + 10) <= LR - 3;   /* 字整個在放大鏡圈內才寫 */
    if ((sc || 1) > 0.7 && inside) C3.T(c, 1, 'CaCO₃', x + jg.x, y + jg.y, COL.white, 18, 'center', true, 58);
    c.restore();
  }
  const rowShift = m => { const q = m / 3, fl = Math.floor(q + 1e-9); return { fl, shift: TH * (fl + ease(seg(q - fl, 0.85, 1))) }; };
  function evt(lt) {
    const x = lt - 0.4; if (x < 0) return { k: -1, u: 0 };
    const k = Math.floor(x / P); return { k, u: Math.min(1, (x - k * P) / D) };
  }
  const bump = (u, c0, w) => Math.max(0, 1 - Math.abs(u - c0) / w);

  /* ── 放大鏡：地表（向右：溶蝕） ── */
  function paintSurf(c, S, t) {
    const e = evt(S.vt), k = Math.max(0, e.k), u = e.u, has = e.k >= 0;
    const rp = has ? ease(seg(u, 0.4, 0.55)) : 0, m = k + rp, rs = rowShift(m);
    c.fillStyle = 'rgba(70,140,240,0.15)'; c.fillRect(LX - LR, LY - LR, 2 * LR, SURF - (LY - LR) + 6);
    c.fillStyle = 'rgba(11,26,21,0.35)'; c.fillRect(LX - LR, SURF + 4, 2 * LR, LR * 2);
    const tilePos = (row, col) => [LX + (col - 1) * 68, SURF + row * TH - rs.shift + 16];
    /* 岩面：小方塊一排一排被溶掉，岩面往下退 */
    for (let row = rs.fl; row < rs.fl + 5; row++) for (let col = 0; col < 3; col++) {
      const idx = row * 3 + col; if (idx < k) continue;
      const p = tilePos(row, col), a = (idx === k && has) ? 1 - rp : 1;
      tile(c, p[0], p[1], a, 1, idx, t);
    }
    /* 已溶在水裡的離子（微動） */
    for (let i = 0; i < 5; i++) {
      const q = C3.bounce(90 + i, t, LX - 96, LY - 62, LX + 96, LY + 2, 14);
      C3.ion(c, q.x, q.y, 11, i < 2 ? 'Ca' : 'HCO3', { a: 0.8 });
    }
    /* 這一組反應：CO₂＋H₂O 靠近 → 閃光 → Ca²⁺＋2 HCO₃⁻ 往右飄走 */
    if (has) {
      const col = k % 3, row = Math.floor(k / 3), tp = tilePos(row, col), X = tp[0], ty = tp[1];
      const ain = ease(seg(u, 0, 0.08)) * (1 - ease(seg(u, 0.38, 0.46))), mv = ease(seg(u, 0.06, 0.4));
      const s1 = [LX - 45 + (col - 1) * 28, LY - 82], s2 = [LX + 45 + (col - 1) * 28, LY - 70];
      C3.co2(c, lerp(s1[0], X - 18, mv), lerp(s1[1], ty - 40, mv), 14, 0.5, { a: ain, label: true });
      C3.h2o(c, lerp(s2[0], X + 20, mv), lerp(s2[1], ty - 40, mv), 14, Math.PI / 2, { a: ain, label: true });
      C3.flash(c, X, ty, bump(u, 0.5, 0.12), TEAL, 34);
      const pin = ease(seg(u, 0.5, 0.58)) * (1 - ease(seg(u, 0.86, 1))), pm = ease(seg(u, 0.5, 1));
      C3.ion(c, lerp(X, X + 70, pm), lerp(ty, LY - 70, pm), 13, 'Ca', { a: pin });
      C3.ion(c, lerp(X - 12, X + 100, pm), lerp(ty, LY - 30, pm), 13, 'HCO3', { a: pin });
      C3.ion(c, lerp(X + 12, X + 56, pm), lerp(ty + 4, LY - 8, pm), 13, 'HCO3', { a: pin });
    }
    C3.T(c, 1, T('弱酸性雨水', 'Acidic rain'), LX, LY - 100, PINK, 22, 'center', false, 140);
  }

  /* ── 放大鏡：洞頂（向左：沉積） ── */
  function paintRoof(c, S, t) {
    const e = evt(S.vt), k = Math.max(0, e.k), u = e.u, has = e.k >= 0;
    const rp = has ? ease(seg(u, 0.5, 0.62)) : 0, m = k + rp, rs = rowShift(m);
    /* 水滴（掛在鐘乳石尖端） */
    c.beginPath(); c.moveTo(LX - 100, YB);
    c.bezierCurveTo(LX - 100, YB + 95, LX - 50, LY + 112, LX, LY + 112);
    c.bezierCurveTo(LX + 50, LY + 112, LX + 100, YB + 95, LX + 100, YB); c.closePath();
    c.fillStyle = 'rgba(159,214,242,0.20)'; c.fill();
    c.lineWidth = 3; c.strokeStyle = 'rgba(159,214,242,0.85)'; c.stroke();
    const tilePos = (row, col) => [LX + (col - 1) * 68, YB - 3 * TH + row * TH - rs.shift + 16];
    /* 鐘乳石：原有 3 排＋新長出的小方塊（一排一排往下長） */
    for (let row = 0; row < 3 + rs.fl + 2; row++) for (let col = 0; col < 3; col++) {
      const p = tilePos(row, col);
      if (row < 3) { tile(c, p[0], p[1], 1, 1, row * 3 + col + 40, t); continue; }
      const idx = (row - 3) * 3 + col;
      if (idx < k) tile(c, p[0], p[1], 1, 1, idx + 80, t);
    }
    /* 水滴裡的離子（微動） */
    for (let i = 0; i < 6; i++) {
      const q = C3.bounce(120 + i, t, LX - 52, YB + 52, LX + 52, YB + 86, 13);
      C3.ion(c, q.x, q.y, 11, i < 2 ? 'Ca' : 'HCO3', { a: 0.85 });
    }
    if (has) {
      const col = k % 3, row = 3 + Math.floor(k / 3), X = LX + (col - 1) * 68, M = [X, YB + 62];
      /* Ca²⁺＋2 HCO₃⁻ 聚到一起 → 閃光 */
      const iin = ease(seg(u, 0, 0.1)) * (1 - ease(seg(u, 0.46, 0.52))), mv = ease(seg(u, 0.1, 0.46));
      C3.ion(c, lerp(LX - 45, M[0], mv), lerp(YB + 80, M[1], mv), 13, 'Ca', { a: iin });
      C3.ion(c, lerp(LX, M[0] - 16, mv), lerp(YB + 88, M[1] + 8, mv), 13, 'HCO3', { a: iin });
      C3.ion(c, lerp(LX + 45, M[0] + 16, mv), lerp(YB + 76, M[1] + 8, mv), 13, 'HCO3', { a: iin });
      C3.flash(c, M[0], M[1], bump(u, 0.5, 0.12), CORAL, 34);
      /* 新的 CaCO₃ 貼到鐘乳石尖端 */
      if (rp > 0.01) {
        const tp = tilePos(row, col), fk = ease(seg(u, 0.52, 0.72));
        tile(c, lerp(M[0], tp[0], fk), lerp(M[1], tp[1], fk), rp, lerp(0.6, 1, ease(seg(u, 0.5, 0.7))), k + 80, t);
      }
      /* CO₂ 離開水滴往下飄、H₂O 蒸發往右上 */
      const oa = ease(seg(u, 0.5, 0.56)) * (1 - ease(seg(u, 0.88, 1))), om = ease(seg(u, 0.5, 1));
      C3.co2(c, lerp(M[0], LX + 30 + (col - 1) * 14, om), lerp(M[1], LY + 120, om), 14, 0.5 + om, { a: oa, label: true });
      C3.h2o(c, lerp(M[0], LX + 112, om), lerp(M[1], YB + 70, om), 14, -0.6, { a: oa, label: true });
    }
    C3.T(c, 1, T('水滴', 'Water drop'), LX, LY + 84, BLUE, 22, 'center', false, 130);
  }

  /* ── 結果框 ── */
  function viewLine(S) {
    return S.view === 'surf'
      ? `<div><span class="lw-c">${T('放大鏡（地表，向右 →）：', 'Magnifier (surface, →): ')}</span>${T('弱酸性雨水（H₂O ＋ CO₂）碰到 CaCO₃，把它溶成 Ca²⁺ 和 HCO₃⁻ 帶走——<b>溶蝕</b>。', 'Weakly acidic rain (H₂O + CO₂) meets CaCO₃ and turns it into Ca²⁺ and HCO₃⁻ that are carried away: <b>dissolving</b>.')}</div>`
      : `<div><span class="lw-bad">${T('放大鏡（洞頂，向左 ←）：', 'Magnifier (cave roof, ←): ')}</span>${T('水滴裡 CO₂ 逸出、水蒸發，Ca²⁺ 和 HCO₃⁻ 重新合成 CaCO₃ 貼在鐘乳石上——<b>沉積</b>。', 'CO₂ escapes and water evaporates from the drop, so Ca²⁺ and HCO₃⁻ recombine into CaCO₃ on the stalactite: <b>depositing</b>.')}</div>`;
  }
  function lengths(S) {
    return T('鐘乳石約長 <b>' + cmTite(S).toFixed(1) + ' cm</b>、石筍約長 <b>' + cmMite(S).toFixed(1) + ' cm</b>。', 'The stalactite is about <b>' + cmTite(S).toFixed(1) + ' cm</b> long and the stalagmite about <b>' + cmMite(S).toFixed(1) + ' cm</b>.');
  }

  const lab = C3Lab.make({
    key: 'cave',
    tab: 'tab5',
    titleZh: '⛰️ 實驗台：快轉三千年的石灰岩洞',
    titleEn: '⛰️ Lab Bench: A Limestone Cave in Fast-Forward',
    subZh: '同一個可逆反應，在地表往右、在洞頂往左。按下快轉，看鐘乳石和石筍慢慢長出來。',
    subEn: 'One reversible reaction runs forward at the surface and backward at the cave roof. Fast-forward and watch stalactites and stalagmites grow.',
    tipZh: '💡 畫面 1 秒 ＝ 100 年。先用放大鏡比較地表和洞頂，再快轉；也可以直接點剖面圖的上半（地表）或下半（洞頂）。',
    tipEn: '💡 1 second on screen = 100 years. Compare the surface and the cave roof in the magnifier, then fast-forward. You can also tap the upper (surface) or lower (cave) half of the cross-section.',
    init,

    pointer(S, type, x, y) {
      if (type !== 'down') return false;
      if (x > SX0 && x < SX1 && y > ST && y < SB) { setView(S, y < 290 ? 'surf' : 'roof'); return true; }
      return false;
    },

    controls(S) {
      const runZh = S.run ? '⏸ 暫停' : S.done ? '▶ 從頭再看' : S.started ? '▶ 繼續' : '▶ 快轉三千年';
      const runEn = S.run ? '⏸ Pause' : S.done ? '▶ Watch again' : S.started ? '▶ Continue' : '▶ Fast-forward 3,000 years';
      return [
        {
          kind: 'buttons',
          items: [
            { id: 'vSurf', cls: 'teal', zh: '🔍 看地表（向右）', en: '🔍 Surface (→)', active: () => S.view === 'surf', on: () => setView(S, 'surf') },
            { id: 'vRoof', cls: 'coral', zh: '🔍 看洞頂（向左）', en: '🔍 Cave roof (←)', active: () => S.view === 'roof', on: () => setView(S, 'roof') }
          ]
        },
        {
          kind: 'buttons',
          items: [
            { id: 'run', cls: 'green', zh: runZh, en: runEn, active: () => S.run, on: () => toggleRun(S) },
            { id: 'reset', cls: 'coral', zh: '⟲ 重來', en: '⟲ Restart', on: () => S.reset() }
          ]
        }
      ];
    },

    step(S, dt) {
      S.tt += dt; S.vt += dt;
      if (S.nudge > 0) S.nudge = Math.max(0, S.nudge - dt);
      if (S.run) {
        S.Y = Math.min(YMAX, S.Y + dt * RATE);
        if (S.Y >= YMAX) { S.Y = YMAX; S.run = false; S.done = true; }
      }
      return true;
    },

    result(S) {
      const both = S.seen.surf && S.seen.roof;
      if (!S.started) {
        const obs = `<div><span class="lw-y">${T('觀察：', 'Observation: ')}</span>${T('一座石灰岩洞，洞頂只有一點點鐘乳石的雛形。雨水從地表滲下來，沿著岩縫流進洞裡。', 'A limestone cave with only the beginnings of a stalactite. Rain soaks down from the surface and runs along cracks into the cave.')}</div>`;
        const hint = both
          ? `<div class="lw-big lw-y">${T('👇 步驟 2：按「▶ 快轉三千年」，看石柱慢慢長出來。', '👇 Step 2: tap "▶ Fast-forward 3,000 years" and watch the columns grow.')}</div>`
          : `<div class="lw-big lw-y">${T('👇 步驟 1：按「🔍 看洞頂（向左）」，比一比兩個地方的反應。', '👇 Step 1: tap "🔍 Cave roof (←)" to compare the two places.')}</div>`;
        return obs + viewLine(S) + hint;
      }
      if (!S.done) {
        const yr = Math.round(S.Y), pause = S.run ? '' : `<span class="lw-y">${T('⏸ 已暫停。', '⏸ Paused. ')}</span>`;
        return `<div>${pause}<span class="lw-y">${T('第 ' + yr + ' 年：', 'Year ' + yr + ': ')}</span>${lengths(S)}</div>` + viewLine(S);
      }
      return `<div><span class="lw-ok">${T('✔ 三千年到了：', '✔ 3,000 years done: ')}</span>${T('三千年只長出這一點點——<b>向右</b>的溶蝕挖出洞穴，<b>向左</b>的沉積長出鐘乳石和石筍，同一個可逆反應，在不同地方往不同方向進行。', 'Three thousand years for this much: the <b>forward</b> reaction carves the cave, the <b>reverse</b> builds stalactites and stalagmites. One reversible reaction runs in different directions in different places.')}</div>` +
        `<div>${lengths(S)}</div>`;
    },

    snapshot(S) {
      const e = evt(S.vt);
      return { view: S.view, seen: Object.assign({}, S.seen), Y: +S.Y.toFixed(1), run: S.run, started: S.started, done: S.done, cmTite: +cmTite(S).toFixed(2), cmMite: +cmMite(S).toFixed(2), evt: e.k };
    },

    draw(c, S) {
      const t = S.tt;
      C3.backdrop(c);

      /* 頂端：狀態、比例尺、年數計數 */
      const stTxt = S.run ? T('⏩ 快轉中…', '⏩ Fast-forward…') : S.done ? T('✔ 三千年到了', '✔ 3,000 yr done') : S.started ? T('⏸ 已暫停', '⏸ Paused') : T('⛰️ 洞穴剛開始', '⛰️ Cave day one');
      C3.P(c, 1, stTxt, 20, 60, S.run || S.done ? COL.green : COL.dim, 22, 'left', false, 280);
      C3.P(c, 1, T('畫面 1 秒 ＝ 100 年', '1 s = 100 years'), 505, 60, COL.white, 22, 'center', false, 250);
      C3.counter(c, 700, 60, 240, T('經過', 'Elapsed'), Math.round(S.Y), COL.yellow, { h: 48, size: 28, unit: T('年', 'yr') });

      /* 右：剖面圖 */
      const foc = drawSection(c, S, t);
      const rcol = S.view === 'surf' ? TEAL : CORAL, fp = S.view === 'surf' ? foc.surf : foc.roof;
      c.save(); c.strokeStyle = rcol; c.lineWidth = 2.8; c.setLineDash([6, 5]);
      c.beginPath(); c.arc(fp[0], fp[1], 22 + Math.sin(t * 3) * 1.5, 0, TAU); c.stroke(); c.restore();

      /* 左：放大鏡 */
      C3.P(c, 1, S.view === 'surf' ? T('放大鏡：地表', 'Magnifier: surface') : T('放大鏡：洞頂', 'Magnifier: cave roof'), LX, 110, rcol, 22, 'center', false, 290);
      C3.loupe(c, LX, LY, LR, 1, cc => (S.view === 'surf' ? paintSurf(cc, S, t) : paintRoof(cc, S, t)), { from: fp, rim: rcol, leadCol: rcol });
      const l1 = S.view === 'surf' ? T('溶蝕（向右 →）', 'Dissolving (→)') : T('沉積（向左 ←）', 'Depositing (←)');
      const l2 = S.view === 'surf' ? T('CaCO₃ 被帶走', 'CaCO₃ carried away') : T('CaCO₃ 析出', 'CaCO₃ comes out');
      C3.T(c, 1, l1, LX, 410, rcol, 22, 'center', false, 290);
      C3.T(c, 1, l2, LX, 436, COL.white, 22, 'center', false, 290);

      /* 最下：化學式條與箭頭 */
      C3.panel(c, 20, 452, 920, 78, { bg: 'rgba(11,26,21,0.92)', col: 'rgba(246,243,234,0.3)', r: 14 });
      const right = S.view === 'surf';
      C3.T(c, 1, T('CaCO₃(固) + H₂O + CO₂', 'CaCO₃(s) + H₂O + CO₂'), 228, 476, COL.white, 26, 'center', true, 400);
      C3.eqArrows(c, 480, 474, 96, { fw: right ? 1 : 0.32, rv: right ? 0.32 : 1, pulse: 0, gap: 10, lw: 5 });
      C3.T(c, 1, T('Ca(HCO₃)₂(水溶液)', 'Ca(HCO₃)₂(aq)'), 735, 476, COL.white, 26, 'center', true, 400);
      let cap, ccol = right ? TEAL : CORAL;
      if (!S.started) {
        cap = S.seen.surf && S.seen.roof ? T('步驟 2：按「▶ 快轉三千年」', 'Step 2: tap "▶ Fast-forward 3,000 years"')
          : T('步驟 1：按「看洞頂（向左）」比一比', 'Step 1: tap "Cave roof (←)" to compare');
        ccol = COL.yellow;
      } else if (S.run) cap = right ? T('目前看地表：反應向右，CaCO₃ 被溶解帶走', 'Surface: reaction goes right, CaCO₃ dissolves') : T('目前看洞頂：反應向左，CaCO₃ 析出長成石柱', 'Cave roof: reaction goes left, CaCO₃ builds columns');
      else if (S.done) { cap = T('✔ 地表向右溶蝕、洞頂向左沉積——同一個可逆反應', '✔ Right at the surface, left at the roof: one reversible reaction'); ccol = COL.green; }
      else { cap = T('已暫停：按「▶ 繼續」', 'Paused: tap "▶ Continue"'); ccol = COL.yellow; }
      C3.T(c, 1, cap, 480, 514, ccol, 22, 'center', false, 890);
    }
  });
})();
