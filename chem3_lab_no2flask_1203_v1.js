/* ==================================================================
   chem3_lab_no2flask_1203_v1.js ｜ Tab 4 動手做：NO₂ 燒瓶泡熱水與冰水（溫度對平衡的影響）
   依賴：chem3_common_1203_v1.js（window.C3）、chem3_labkit_1203_v1.js（C3Lab.make）。key=no2flask、tab=tab4。
   版面：h2 → 小標 → 畫布 → 結果框 → 說明小字 → 操作鈕（AGENTS 3.5）；不畫手、不用輸入框。
   畫面：左＝桌上三個水浴槽（熱水 60°C、室溫水 25°C、冰水 0°C，各有溫度計）與一個密封錐形瓶
         （瓶內氣體顏色＝NO₂ 多寡；瓶中 NO₂ 紅棕單顆、N₂O₄ 無色成對，一直在熱運動與互相轉換）。
         燒瓶由頂上的橫軌＋鐵夾自己升起、橫移、放下（不畫手）。
         右＝即時速率圖（橫軸時間、縱軸反應速率）：R正（2NO₂ → N₂O₄，青，放熱）、R逆（N₂O₄ → 2NO₂，珊瑚，吸熱）＋游標；
         下方狀態條（⚖️ 平衡中／⬅️ 向左移／➡️ 向右移）與「紅棕色深淺」長條（黃虛線＝放入前的深淺）。
   流程：
     1 一開始燒瓶在室溫水，兩條速率線重合（R正＝R逆）、瓶內分子仍不停互相轉換（動態平衡）
     2 按「放進熱水」或「放進冰水」（或直接點水浴槽）：鐵夾把燒瓶升起、橫移、放進水浴；
       燒瓶一碰到水面，兩條線各跳到新值（熱：兩條都升、R逆跳得更高；冰：兩條都降、R逆降得更多）
     3 兩條線慢慢重新交會（新平衡）：瓶內顏色漸漸變深（熱）或變淡（冰），狀態條跟著換
     4 「＋催化劑」：兩條線同時上跳同樣倍數、更快重合，但顏色深淺（平衡位置）不變；只能加一次，「⟲ 重來」可移除
     5 「⟲ 重來」：燒瓶回到室溫水、圖與催化劑清空
     （搬運中按鈕暫時停用；點到燒瓶現在所在的水浴會用橘色提示）
   實作重點：
     - 反應模型：n＝NO₂、m＝N₂O₄ 的量（n＋2m＝1，氮原子守恆）；R正＝kf·n²、R逆＝kr·m；
       kf、kr 依 Arrhenius 式 k ∝ exp(−Ea/R·(1/T−1/T0))，Ea 放熱（正）：吸熱（逆）＝25：80 kJ/mol 的比例；
       室溫平衡定為 R正＝R逆＝1.00；平衡位置由 m/n² ＝ kf/kr 推出（所以升溫 NO₂ 變多、降溫變少）。
     - 瓶內分子：6 對 NO₂ 的位置，每一對在「兩顆 NO₂」與「一顆 N₂O₄」之間切換（氮原子數固定 12）；
       N₂O₄ 的數量跟著 n 四捨五入；合成／拆開有 0.7 秒的靠近／閃光動畫；
       達到平衡後仍每隔 1～2 秒有一對拆開、另一對合成（動態平衡：數量不變、反應沒停）。
     - 速率圖的縱軸會自動縮放；放進水浴的時間點在圖上立一支旗標。
   【示意／簡化（黃區）】
     ① 各溫度的速率倍率皆示意：用 Arrhenius 式、放熱／吸熱活化能 25／80 的比例，再乘 0.65 讓圖形大小看得清楚
        （等效 Ea 約 16／52 kJ/mol；若用完整數值，升到 60°C 時 R逆 會是室溫的 30 倍，圖上看不到室溫的線）。
        熱水約 R正 ×1.9、R逆 ×7.7（相對室溫平衡）；冰水約 R正 ×0.55、R逆 ×0.15。
     ② 重新平衡的時間是示意：實際熱水中很快、冰水中很慢；這裡把「回到新平衡」的時間都壓縮成約 2～5 秒；
        畫面 1 秒不代表真實的 1 秒，縱軸只標示相對大小、不標數字。
     ③ 室溫平衡時 NO₂ 約佔四成多（顏色中等）、60°C 約七成（很深）、0°C 約兩成（很淡）都是示意，
        並非真實的氣體組成；實際 N₂O₄ 在 0°C 幾乎全部、60°C 仍有相當部分。
     ④ 瓶內只畫 12 個氮原子單位（最多 6 個 N₂O₄ 或 12 個 NO₂）；分子互相穿過、不做碰撞，位置與轉換時間皆示意；
        分子運動速度隨溫度略有快慢，不按真實比例。
     ⑤ 放進水浴的「瞬間」瓶內溫度就等於水浴溫度（兩條速率線瞬間跳變）；真實燒瓶需要幾十秒才熱透。
     ⑥ 催化劑固定使 R正、R逆 同時 ×3、到達平衡速度 ×2.5；真實倍數依催化劑而定。
     ⑦ 密封燒瓶以錐形瓶＋塞子示意（課本常用圓底燒瓶或密閉玻璃球）；瓶內體積、壓力視為不變。
   ================================================================== */
(function () {
  'use strict';
  if (typeof C3Lab === 'undefined' || typeof C3 === 'undefined' || typeof W5 === 'undefined') return;
  const T = C3Lab.T, COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;

  /* ── 反應模型 ── */
  const R_GAS = 8.314, T0 = 298, K0 = 1.5, SC = 0.65;
  const EFK = 25000 * SC / R_GAS, ERK = 80000 * SC / R_GAS;          /* Ea／R（K），放熱（正）25、吸熱（逆）80 的比例 */
  const eqN = K => (-1 + Math.sqrt(1 + 8 * K)) / (4 * K);
  const N0 = eqN(K0), M0 = (1 - N0) / 2;                              /* 室溫平衡：n＝N0、m＝M0，R正＝R逆＝1 */
  const fF = Tk => Math.exp(-EFK * (1 / Tk - 1 / T0)), fR = Tk => Math.exp(-ERK * (1 / Tk - 1 / T0));
  const SIG = 0.7, CAT = 3, CATSPEED = 2.5;
  const ks = S => ({ kf: fF(S.T) * S.cat / (N0 * N0), kr: fR(S.T) * S.cat / M0 });
  function rates(S) { const k = ks(S); return { rf: k.kf * S.n * S.n, rr: k.kr * S.m, kf: k.kf, kr: k.kr }; }

  /* ── 幾何（畫布 960×540） ── */
  const BK = ['hot', 'room', 'ice'];
  const BATH = {
    hot: { T: 333, c: 60, zh: '熱水', en: 'Hot', col: '#ff9a7a', wt: 'rgba(255,150,100,0.40)', wb: 'rgba(255,80,50,0.22)', th: '#ff5d4d', frac: 0.88 },
    room: { T: 298, c: 25, zh: '室溫水', en: 'Room', col: '#f6f3ea', wt: 'rgba(140,205,250,0.32)', wb: 'rgba(90,160,235,0.18)', th: '#ffe066', frac: 0.48 },
    ice: { T: 273, c: 0, zh: '冰水', en: 'Ice', col: '#8fe9ff', wt: 'rgba(170,230,255,0.42)', wb: 'rgba(110,190,245,0.24)', th: '#7fe6ff', frac: 0.10 }
  };
  const BW = 156, BG = 8, BX0 = 16, RIM = 280, BOTT = 446, WATER = 330;
  const bx0 = i => BX0 + i * (BW + BG), bcx = i => bx0(i) + BW / 2;
  const FW = 116, FH = 140, FOFF = -10, DOWN = 434, UP = 254;
  const fxOf = i => bcx(i) + FOFF;
  const RAIL_Y = 84;
  const NP = 6, MR = 5.8, TRD = 0.7;                                   /* 6 對、分子半徑、合成／拆開動畫秒數 */
  /* 右欄 */
  const GX = 508, GW = 436, PX0 = 548, PX1 = 930, PY0 = 124, PY1 = 262, WIN = 20;
  const TEAL = COL.fwd, CORAL = COL.rev;

  function init() {
    const S = {
      bath: 'room', dest: 'room', lastBath: '', moving: false, acts: 0, cat: 1, catOn: false,
      fx: fxOf(1), fy: DOWN, T: 298, n: N0, m: M0,
      t: 0, t0: 0, snap: false, tt: 0, ph: 0, hist: [[0, 1, 1]], marks: [], ymax: 1.5, lastSamp: 0,
      refN: N0, settled: true, gapRel: 0, flashT: -9,
      isD: [true, true, true, false, false, false], pT: [-9, -9, -9, -9, -9, -9], lastEv: -9, nextBg: 1.6, evN: 0,
      nudge: 0, nudgeKey: '', seq: C3Lab.Seq()
    };
    S.reset = () => { const n = init(); Object.keys(n).forEach(k => { if (k !== 'reset') S[k] = n[k]; }); };
    return S;
  }

  /* ── 動作 ── */
  function go(S, id) {
    if (S.moving) { S.nudge = 2.4; S.nudgeKey = 'busy'; return; }
    if (id === S.bath) { S.nudge = 2.4; S.nudgeKey = 'same:' + id; return; }
    const i = BK.indexOf(id), from = S.fx, toX = fxOf(i);
    S.moving = true; S.dest = id; S.nudge = 0;
    S.seq.run([
      { d: 0.55, u: p => { S.fy = lerp(DOWN, UP, ease(p)); } },
      { d: 0.9, u: p => { S.fx = lerp(from, toX, ease(p)); } },
      { d: 0.28, u: p => { S.fy = lerp(UP, WATER + 2, ease(p)); } },
      { s: () => arrive(S, id), d: 0.42, u: p => { S.fy = lerp(WATER + 2, DOWN, ease(p)); } }
    ], () => { S.moving = false; });
  }
  function addMark(S, zh, en, col) { S.marks.push({ t: S.t, zh, en, col }); S.t0 = Math.max(0, S.t - 5); S.snap = true; }   /* 圖從「換之前 5 秒」重新開始，縱軸重新縮放 */
  function arrive(S, id) {                               /* 燒瓶碰到水面：兩條線瞬間跳到新值 */
    const o = rates(S); S.hist.push([S.t, o.rf, o.rr]);
    S.refN = S.n; S.T = BATH[id].T; S.bath = id; S.lastBath = id; S.acts++; S.settled = false; S.flashT = S.tt;
    const w = rates(S); S.hist.push([S.t + 0.002, w.rf, w.rr]);
    addMark(S, BATH[id].zh, BATH[id].en, BATH[id].col);
  }
  function addCat(S) {
    if (S.cat > 1) return;
    const o = rates(S); S.hist.push([S.t, o.rf, o.rr]);
    S.cat = CAT; S.catOn = true; S.refN = S.n;
    const w = rates(S); S.hist.push([S.t + 0.002, w.rf, w.rr]);
    addMark(S, '＋催化劑', '+ Catalyst', COL.green); S.flashT = S.tt;
  }

  /* ── 瓶內分子（6 對：兩顆 NO₂ ⇄ 一顆 N₂O₄） ── */
  function flaskGeo(S) {
    const mouth = S.fy - FH, shoulder = mouth + FH * 0.28;
    return { mouth, shoulder, yA: shoulder + 16, yB: S.fy - 15, hwN: FW * 0.15, hwB: FW / 2, bot: S.fy - 12 };
  }
  function molPos(S, g, seed, mg) {
    const sp = 0.2 + 0.16 * hash(seed * 1.7 + 3);
    const b = C3.bounce(seed, S.ph, 0, 0, 1, 1, sp);
    const y = lerp(g.yA, g.yB, b.y);
    const hw = lerp(g.hwN, g.hwB, clamp01((y - g.shoulder) / (g.bot - g.shoulder))) - mg;
    return [S.fx + (2 * b.x - 1) * Math.max(4, hw), y];
  }
  function countD(S) { return S.isD.reduce((a, v) => a + (v ? 1 : 0), 0); }
  function stepPairs(S) {
    const want = Math.max(0, Math.min(NP, Math.round(NP * (1 - S.n)))), have = countD(S);
    const pick = (flag) => {
      const idx = []; for (let k = 0; k < NP; k++) if (S.isD[k] === flag) idx.push(k);
      return idx.length ? idx[Math.floor(hash(S.evN++ * 3.7 + 1.3) * idx.length) % idx.length] : -1;
    };
    if (have !== want) {
      if (S.tt - S.lastEv > 0.4) {
        const k = pick(have > want);                    /* have>want：拆一個 N₂O₄（找 isD＝true 的）；否則合成（找 isD＝false 的） */
        if (k >= 0) { S.isD[k] = !S.isD[k]; S.pT[k] = S.tt; S.lastEv = S.tt; }
      }
    } else if (S.tt >= S.nextBg && have > 0 && have < NP && S.tt - S.lastEv > 0.5) {
      const a = pick(true), b = pick(false);             /* 動態平衡：一對拆開、另一對合成 */
      if (a >= 0 && b >= 0) { S.isD[a] = false; S.pT[a] = S.tt; S.isD[b] = true; S.pT[b] = S.tt; S.lastEv = S.tt; }
      const r = rates(S);
      S.nextBg = S.tt + (1.0 + 1.2 * hash(S.evN * 1.9 + 5)) / Math.max(0.6, Math.min(2.2, Math.sqrt(r.rr)));
    }
  }

  /* ── 左：水浴 ── */
  function bathBack(c, i) {
    const x0 = bx0(i), x1 = x0 + BW;
    c.save(); c.fillStyle = 'rgba(11,26,21,0.55)'; W5.rr(c, x0 + 4, BOTT - 2, BW - 8, 8, 4); c.fill();
    c.fillStyle = 'rgba(190,230,245,0.06)'; c.fillRect(x0, RIM, BW, BOTT - RIM);
    c.restore();
  }
  function bathFront(c, S, i, t) {
    const id = BK[i], B = BATH[id], x0 = bx0(i), x1 = x0 + BW;
    /* 水（半透明蓋在燒瓶上） */
    const wg = c.createLinearGradient(0, WATER, 0, BOTT); wg.addColorStop(0, B.wt); wg.addColorStop(1, B.wb);
    c.save(); c.fillStyle = wg; c.beginPath();
    c.moveTo(x0 + 2, BOTT - 2);
    for (let x = x0 + 2; x <= x1 - 2 + 0.1; x += 6) c.lineTo(x, WATER + Math.sin((x - x0) * 0.09 + t * 2.4 + i) * 1.8 + Math.sin((x - x0) * 0.17 - t * 1.7) * 1);
    c.lineTo(x1 - 2, BOTT - 2); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.6; c.beginPath();
    for (let x = x0 + 2; x <= x1 - 2 + 0.1; x += 6) { const y = WATER + Math.sin((x - x0) * 0.09 + t * 2.4 + i) * 1.8 + Math.sin((x - x0) * 0.17 - t * 1.7) * 1; x === x0 + 2 ? c.moveTo(x, y) : c.lineTo(x, y); }
    c.stroke(); c.restore();
    /* 冰塊 */
    if (id === 'ice') {
      c.save(); c.fillStyle = 'rgba(235,248,255,0.72)'; c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 1.6;
      [[x0 + 14, 0], [x0 + 42, 1], [x1 - 46, 2], [x1 - 22, 3]].forEach(p => {
        const by = WATER + 6 + Math.sin(t * 1.6 + p[1] * 1.9) * 2.4 + (p[1] % 2) * 10;
        W5.rr(c, p[0] - 10, by, 20, 18, 4); c.fill(); c.stroke();
      });
      c.restore();
    }
    /* 熱水的蒸氣 */
    if (id === 'hot') {
      c.save(); c.lineWidth = 3; c.lineCap = 'round';
      for (let k = 0; k < 5; k++) {
        const u = (((t * 0.32 + k / 5) % 1) + 1) % 1, x = x0 + 26 + k * 26 + Math.sin(u * 6 + k) * 5, y = WATER - 6 - u * 46;
        c.strokeStyle = 'rgba(235,242,245,' + (0.5 * Math.sin(u * Math.PI)).toFixed(3) + ')';
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 8, y - 9, x, y - 18); c.stroke();
      }
      c.restore();
    }
    /* 槽壁 */
    const here = S.bath === id;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = here ? 'rgba(255,224,102,0.9)' : 'rgba(220,240,255,0.75)'; c.lineWidth = here ? 4 : 3;
    c.beginPath(); c.moveTo(x0, RIM); c.lineTo(x0, BOTT); c.lineTo(x1, BOTT); c.lineTo(x1, RIM); c.stroke();
    c.restore();
    /* 標籤 */
    const txt = T(B.zh + ' ' + B.c + '°C', B.en + ' ' + B.c + '°C');
    C3.P(c, 1, txt, bcx(i), 472, B.col, 22, 'center', false, BW - 6);
  }

  /* ── 左：橫軌與鐵夾（不畫手） ── */
  function drawRig(c, S) {
    const fx = S.fx, mouth = S.fy - FH, rodX = fx + 34, clampY = mouth + 20, nh = FW * 0.15;
    c.save();
    /* 橫軌 */
    const g = c.createLinearGradient(0, RAIL_Y - 5, 0, RAIL_Y + 5);
    g.addColorStop(0, '#9fb3ab'); g.addColorStop(1, '#5d746b');
    c.fillStyle = g; c.strokeStyle = '#2f453d'; c.lineWidth = 1.6; W5.rr(c, 14, RAIL_Y - 5, 490, 10, 4); c.fill(); c.stroke();
    c.fillStyle = '#6f877d'; W5.rr(c, 10, RAIL_Y - 10, 12, 20, 3); c.fill(); W5.rr(c, 496, RAIL_Y - 10, 12, 20, 3); c.fill();
    /* 滑塊 */
    c.fillStyle = '#c9d6d0'; c.strokeStyle = '#2f453d'; W5.rr(c, rodX - 16, RAIL_Y - 12, 32, 24, 5); c.fill(); c.stroke();
    /* 垂直桿 */
    c.fillStyle = '#9fb3ab'; c.fillRect(rodX - 4, RAIL_Y + 8, 8, clampY + 6 - (RAIL_Y + 8)); c.strokeStyle = '#2f453d'; c.lineWidth = 1.4; c.strokeRect(rodX - 4, RAIL_Y + 8, 8, clampY + 6 - (RAIL_Y + 8));
    /* 橫臂＋夾環（夾住瓶頸） */
    c.fillStyle = '#8fa39b'; c.fillRect(fx + nh, clampY - 4, rodX - fx - nh, 8); c.strokeRect(fx + nh, clampY - 4, rodX - fx - nh, 8);
    c.fillStyle = '#c9d6d0'; W5.rr(c, fx - nh - 5, clampY - 8, 2 * nh + 10, 16, 4); c.fill(); c.stroke();
    c.fillStyle = '#5d746b'; c.beginPath(); c.arc(fx + nh + 1, clampY, 3.2, 0, TAU); c.fill();
    c.restore();
  }

  /* ── 左：燒瓶與瓶內分子 ── */
  function drawFlask(c, S, t) {
    const frac = clamp01((S.n - 0.08) / 0.8), g = flaskGeo(S);
    /* 水浴色暈（只有在水裡時） */
    if (!S.moving && (S.bath === 'hot' || S.bath === 'ice')) {
      W5.glow(c, S.fx, S.fy - 56, 92, S.bath === 'hot' ? '#ff7a3d' : '#7fe6ff', 0.16);
    }
    C3.flask(c, S.fx, S.fy, FW, FH, { gas: C3.no2Tint(frac, 0.82), stopper: 1, t });
    /* 分子 */
    for (let k = 0; k < NP; k++) {
      const A = molPos(S, g, 100 + 2 * k, 11), B = molPos(S, g, 101 + 2 * k, 11), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
      const angA = hash(k * 2.1 + 1) * TAU + S.ph * (0.9 + hash(k + 4)), angB = hash(k * 2.1 + 2) * TAU - S.ph * (0.8 + hash(k + 9));
      const angD = hash(k * 2.1 + 3) * TAU + S.ph * 0.6;
      const tr = S.tt - S.pT[k], d = S.isD[k];
      const drawN = (p, ang, a) => C3.no2(c, p[0], p[1], MR, ang, { a });
      const drawD = (a) => C3.n2o4(c, M[0], M[1], MR, angD, { a });
      if (tr < TRD) {
        const kk = ease(tr / TRD);
        if (d) {                                       /* 合成：兩顆靠攏成一對 */
          drawN([lerp(A[0], M[0], kk), lerp(A[1], M[1], kk)], angA, 1 - seg(kk, 0.5, 1));
          drawN([lerp(B[0], M[0], kk), lerp(B[1], M[1], kk)], angB, 1 - seg(kk, 0.5, 1));
          drawD(seg(kk, 0.45, 1));
        } else {                                       /* 拆開：一對分成兩顆 */
          drawD(1 - seg(kk, 0, 0.45));
          drawN([lerp(M[0], A[0], kk), lerp(M[1], A[1], kk)], angA, seg(kk, 0.4, 1));
          drawN([lerp(M[0], B[0], kk), lerp(M[1], B[1], kk)], angB, seg(kk, 0.4, 1));
        }
        const fl = Math.sin(Math.PI * seg(kk, 0.25, 0.9));
        if (fl > 0.02) C3.flash(c, M[0], M[1], fl * 0.8, COL.yellow, 20);
      } else if (d) drawD(1);
      else { drawN(A, angA, 1); drawN(B, angB, 1); }
    }
  }

  /* ── 右：速率圖 ── */
  function drawGraph(c, S) {
    C3.panel(c, GX, 44, GW, 256, { bg: 'rgba(13,32,26,0.88)', col: 'rgba(246,243,234,0.3)' });
    /* 圖例 */
    c.save(); c.lineCap = 'round';
    c.strokeStyle = TEAL; c.lineWidth = 6; c.beginPath(); c.moveTo(GX + 16, 68); c.lineTo(GX + 46, 68); c.stroke();
    c.strokeStyle = CORAL; c.lineWidth = 6; c.beginPath(); c.moveTo(GX + 16, 96); c.lineTo(GX + 46, 96); c.stroke();
    c.restore();
    C3.T(c, 1, T('R正（放熱）：2NO₂ → N₂O₄', 'R fwd (exo): 2NO₂ → N₂O₄'), GX + 56, 68, TEAL, 22, 'left', false, GW - 70);
    C3.T(c, 1, T('R逆（吸熱）：N₂O₄ → 2NO₂', 'R rev (endo): N₂O₄ → 2NO₂'), GX + 56, 96, CORAL, 22, 'left', false, GW - 70);

    const tMin = Math.max(S.t0, S.t - WIN * 0.9), PW = PX1 - PX0, PH = PY1 - PY0;
    const xt = tt => PX0 + (tt - tMin) / WIN * PW, yv = r => PY1 - Math.min(1.1, r / S.ymax) * PH;
    /* 座標軸 */
    c.save();
    c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1.2;
    for (let k = 1; k <= 3; k++) { const y = PY1 - PH * k / 4; c.beginPath(); c.moveTo(PX0, y); c.lineTo(PX1, y); c.stroke(); }
    c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(PX0, PY0 - 6); c.lineTo(PX0, PY1); c.lineTo(PX1 + 4, PY1); c.stroke();
    c.restore();
    c.save(); c.translate(GX + 22, (PY0 + PY1) / 2 + 4); c.rotate(-Math.PI / 2);
    C3.T(c, 1, T('反應速率', 'Rate'), 0, 0, COL.dim, 22, 'center'); c.restore();
    C3.T(c, 1, T('時間 →', 'Time →'), PX1, 284, COL.dim, 22, 'right');

    /* 曲線 */
    c.save(); c.beginPath(); c.rect(PX0 + 1, PY0 - 10, PW + 8, PH + 14); c.clip();
    /* 旗標（換水浴、加催化劑） */
    S.marks.forEach(mk => {
      const x = xt(mk.t); if (x < PX0 - 2 || x > PX1 + 2) return;
      c.save(); c.setLineDash([5, 5]); c.strokeStyle = 'rgba(255,224,102,0.7)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x, PY0 + 24); c.lineTo(x, PY1); c.stroke(); c.restore();
    });
    const draw = (k, col, lw) => {
      c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath();
      let first = true;
      for (let i = 0; i < S.hist.length; i++) {
        const p = S.hist[i]; if (p[0] < tMin - 1) continue;
        const x = xt(p[0]), y = yv(p[k]);
        if (first) { c.moveTo(x, y); first = false; } else c.lineTo(x, y);
      }
      const cur = rates(S); c.lineTo(xt(S.t), yv(k === 1 ? cur.rf : cur.rr)); c.stroke(); c.restore();
    };
    draw(1, TEAL, 7);
    draw(2, CORAL, 3.4);
    c.restore();
    /* 旗標文字（在剪裁外，避免被切） */
    let lastRight = -1e9;
    S.marks.forEach(mk => {
      const x = xt(mk.t); if (x < PX0 + 2 || x > PX1) return;
      const lab = T(mk.zh, mk.en), w = W5.tw(c, lab, 16, false);
      let lx = x + 6, al = 'left';
      if (lx + w > PX1) { lx = x - 6; al = 'right'; }
      const x0 = al === 'left' ? lx : lx - w;
      if (x0 < lastRight + 4) return;
      C3.T(c, 1, lab, lx, PY0 + 12, mk.col, 16, al); lastRight = x0 + w;
    });
    /* 游標 */
    const cx = xt(S.t), cur = rates(S);
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.65)'; c.lineWidth = 1.8; c.setLineDash([3, 4]);
    c.beginPath(); c.moveTo(cx, PY0 - 6); c.lineTo(cx, PY1); c.stroke(); c.restore();
    [[cur.rf, TEAL], [cur.rr, CORAL]].forEach(p => { W5.glow(c, cx, yv(p[0]), 14, p[1], 0.5); c.fillStyle = p[1]; c.strokeStyle = COL.ink; c.lineWidth = 2; c.beginPath(); c.arc(cx, yv(p[0]), 5.5, 0, TAU); c.fill(); c.stroke(); });
  }

  /* ── 右：狀態條、紅棕色深淺 ── */
  function statusText(S) {
    if (S.gapRel < 0.06) return [T('⚖️ 平衡中：R正 ＝ R逆', '⚖️ Equilibrium: R fwd = R rev'), COL.green];
    const r = rates(S);
    return r.rr > r.rf ? [T('⬅️ R逆 > R正：平衡向左移，NO₂ 變多', '⬅️ R rev > R fwd: shifts left, more NO₂'), COL.yellow]
      : [T('➡️ R正 > R逆：平衡向右移，NO₂ 變少', '➡️ R fwd > R rev: shifts right, less NO₂'), COL.yellow];
  }
  function drawRight(c, S) {
    drawGraph(c, S);
    const st = statusText(S), balanced = S.gapRel < 0.06;
    C3.panel(c, GX, 308, GW, 46, { bg: 'rgba(13,32,26,0.88)', col: balanced ? 'rgba(51,204,153,0.8)' : 'rgba(255,224,102,0.7)', lw: 2.4 });
    C3.T(c, 1, st[0], GX + GW / 2, 331, st[1], 22, 'center', false, GW - 24);
    /* 紅棕色深淺 */
    C3.panel(c, GX, 362, GW, 80, { bg: 'rgba(13,32,26,0.88)' });
    C3.T(c, 1, T('紅棕色深淺', 'Brown shade'), GX + 14, 390, '#ff9a6a', 22, 'left', false, 130);
    const frac = clamp01((S.n - 0.08) / 0.8), ref = clamp01((S.refN - 0.08) / 0.8);
    C3.meterBar(c, GX + 156, 380, GW - 172, 20, frac, COL.NO2gas, { ghost: S.acts > 0 || S.catOn ? ref : null });
    /* 分子圖例 */
    C3.no2(c, GX + 26, 421, 5.6, 0.6, {});
    C3.T(c, 1, T('NO₂ 紅棕', 'NO₂ brown'), GX + 50, 421, COL.white, 22, 'left', false, 112);
    C3.n2o4(c, GX + 190, 421, 5.6, 0.2, {});
    C3.T(c, 1, T('N₂O₄ 無色', 'N₂O₄ clear'), GX + 224, 421, COL.white, 22, 'left', false, 112);
    if (S.acts > 0 || S.catOn) C3.T(c, 1, T('┆放入前', '┆Before'), GX + GW - 12, 421, COL.yellow, 22, 'right', false, 96);
  }

  /* ── 結果框 ── */
  function bathLine(S) {
    if (S.lastBath === 'hot') return `<div><span class="lw-bad">${T('升溫：', 'Heating: ')}</span>${T('R正、R逆都變快，但吸熱的逆反應活化能較高，快得比較多 → 平衡<b>向左移</b>，<b>紅棕色變深</b>。兩條線最後又重合，就是新的平衡。', 'Both R fwd and R rev speed up, but the endothermic reverse reaction has the higher activation energy and speeds up more → the equilibrium <b>shifts left</b> and the <b>brown deepens</b>. When the two lines meet again, that is the new equilibrium.')}</div>`;
    if (S.lastBath === 'ice') return `<div><span class="lw-c">${T('降溫：', 'Cooling: ')}</span>${T('R正、R逆都變慢，但吸熱的逆反應慢得比較多 → 平衡<b>向右移</b>（放熱方向），<b>紅棕色變淡</b>。', 'Both R fwd and R rev slow down, but the endothermic reverse reaction slows more → the equilibrium <b>shifts right</b> (the exothermic direction) and the <b>brown fades</b>.')}</div>`;
    return `<div><span class="lw-y">${T('放回室溫水：', 'Back in room-temperature water: ')}</span>${T('溫度回到 25°C，吸熱的逆反應變化比較多，平衡<b>移回原來的位置</b>，紅棕色回到一開始的深淺。', 'At 25°C the endothermic reverse reaction changes more, so the equilibrium <b>moves back to where it started</b> and the brown returns to its original shade.')}</div>`;
  }
  function nudgeLine(S) {
    if (S.nudge <= 0) return '';
    if (S.nudgeKey === 'busy') return `<div><span class="lw-bad">${T('⏳ 夾子還在搬燒瓶，等放好再選。', '⏳ The clamp is still carrying the flask. Wait until it is down.')}</span></div>`;
    const id = S.nudgeKey.slice(5), B = BATH[id];
    return `<div><span class="lw-bad">${T('✘ 燒瓶已經在' + B.zh + '裡了：', '✘ The flask is already in the ' + B.en.toLowerCase() + ' bath: ')}</span>${T('換一個水浴試試看。', 'try a different bath.')}</div>`;
  }
  function result(S) {
    const nd = nudgeLine(S);
    if (S.moving) {
      return nd + `<div><span class="lw-y">${T('⏳ 夾子正把燒瓶搬到「' + BATH[S.dest].zh + '」…', '⏳ The clamp is moving the flask to the ' + BATH[S.dest].en.toLowerCase() + ' bath…')}</span></div><div>${T('燒瓶一碰到水面，兩條速率線就會跳到新的高度。', 'The moment the flask touches the water, both rate lines jump to new heights.')}</div>`;
    }
    if (!S.acts && !S.catOn) {
      return nd + `<div><span class="lw-y">${T('觀察：', 'Observation: ')}</span>${T('密封燒瓶裡的 NO₂（紅棕）和 N₂O₄（無色）已經達到<b>平衡</b>：兩條速率線重合，R正 ＝ R逆；瓶裡的分子還是不停地合成、拆開。', 'The NO₂ (brown) and N₂O₄ (colorless) in the sealed flask are at <b>equilibrium</b>: the two rate lines overlap, R fwd = R rev, yet molecules keep combining and splitting.')}</div><div class="lw-big lw-y">${T('👇 步驟 1：按「放進熱水」或「放進冰水」，看顏色和右邊的速率圖怎麼變。', '👇 Step 1: tap “Hot water” or “Ice water” and watch the color and the rate graph.')}</div>`;
    }
    let html = nd;
    if (S.acts) html += bathLine(S);
    if (S.catOn) html += `<div><span class="lw-ok">${T('加了催化劑：', 'Catalyst added: ')}</span>${T('R正、R逆同時變快，到達平衡比較快，但顏色深淺（平衡位置）不變。', 'R fwd and R rev speed up together; equilibrium is reached sooner, but the shade of brown (the equilibrium position) does not change.')}</div>`;
    html += S.settled
      ? `<div><span class="lw-ok">${T('✔ 兩條線重合了：', '✔ The lines meet: ')}</span>${T('新平衡建立，R正 ＝ R逆。可以再換一個水浴，或按「＋催化劑」。', 'a new equilibrium has formed, R fwd = R rev. Try another bath or tap “+ Catalyst”.')}</div>`
      : `<div><span class="lw-y">${T('⏳ 兩條線還沒重合：', '⏳ The lines have not met yet: ')}</span>${T('平衡正在移動，看瓶子顏色慢慢改變。', 'the equilibrium is still shifting; watch the flask color change slowly.')}</div>`;
    return html;
  }

  const lab = C3Lab.make({
    key: 'no2flask',
    tab: 'tab4',
    titleZh: '🌡️ 實驗台：NO₂ 燒瓶泡熱水與冰水',
    titleEn: '🌡️ Lab Bench: NO₂ Flask in Hot & Ice Water',
    subZh: '密封燒瓶裡的 NO₂ 和 N₂O₄ 已經達到平衡。把燒瓶放進熱水或冰水，看顏色和右邊的速率圖怎麼變。',
    subEn: 'The NO₂ and N₂O₄ in the sealed flask are already at equilibrium. Move the flask into hot or ice water and watch the color and the rate graph on the right.',
    tipZh: '💡 看兩件事：燒瓶放進水浴的瞬間，兩條線各跳到哪裡？接著它們怎麼重新靠攏？「＋催化劑」只會讓線一起變高，不會讓顏色改變。',
    tipEn: '💡 Watch two things: where do the two lines jump the moment the flask goes in, and how do they meet again? A catalyst lifts both lines together but never changes the color.',
    init,

    pointer(S, type, x, y) {
      if (type !== 'down') return false;
      if (y < 270 || y > 452) return false;
      for (let i = 0; i < 3; i++) if (x >= bx0(i) && x <= bx0(i) + BW) { go(S, BK[i]); return true; }
      return false;
    },

    controls(S) {
      const cur = S.moving ? S.dest : S.bath;
      const bt = (id, zhs, ens, cls) => ({
        id, cls, zh: zhs, en: ens, active: () => (S.moving ? S.dest : S.bath) === id,
        disabled: () => S.moving || id === S.bath, on: () => go(S, id)
      });
      return [
        {
          kind: 'buttons', items: [
            bt('hot', '🔥 放進熱水', '🔥 Hot water', 'coral'),
            bt('room', '🌡️ 放進室溫水', '🌡️ Room-temp water', 'teal'),
            bt('ice', '🧊 放進冰水', '🧊 Ice water', 'teal')
          ]
        },
        {
          kind: 'buttons', items: [
            S.catOn
              ? { id: 'cat', cls: 'green', zh: '✔ 已加催化劑', en: '✔ Catalyst added', active: () => true, disabled: () => true, on: () => {} }
              : { id: 'cat', cls: 'green', zh: '⚗️ ＋催化劑', en: '⚗️ + Catalyst', disabled: () => false, on: () => addCat(S) },
            { id: 'reset', cls: 'coral', zh: '⟲ 重來', en: '⟲ Restart', on: () => S.reset() }
          ]
        }
      ];
    },

    step(S, dt) {
      S.tt += dt; S.t += dt;
      if (S.nudge > 0) S.nudge = Math.max(0, S.nudge - dt);
      S.seq.step(dt);
      /* 瓶內分子運動：溫度越高越快 */
      S.ph += dt * (0.62 + 0.38 * (S.T - 200) / 98);
      /* 反應：把「回到新平衡」的時間壓縮成數秒（SIG），平衡位置仍由 kf／kr 決定 */
      const sub = 4, h = dt / sub, sp = SIG * (S.cat > 1 ? CATSPEED : 1);
      for (let s = 0; s < sub; s++) {
        const r = rates(S), lam = 4 * r.kf * S.n + r.kr;
        S.m = Math.max(0, Math.min(0.5, S.m + sp * h * (r.rf - r.rr) / lam)); S.n = 1 - 2 * S.m;
      }
      const r = rates(S); S.gapRel = Math.abs(r.rr - r.rf) / Math.max(r.rf, r.rr, 1e-6);
      if (!S.settled && S.gapRel < 0.05 && !S.moving) S.settled = true;
      /* 圖的取樣 */
      if (S.t - S.lastSamp >= 0.05) { S.hist.push([S.t, r.rf, r.rr]); S.lastSamp = S.t; }
      const tMin = Math.max(S.t0, S.t - WIN * 0.9);
      while (S.hist.length > 2 && S.hist[1][0] < tMin - 1) S.hist.shift();
      while (S.marks.length && S.marks[0].t < tMin - 1) S.marks.shift();
      const lm = S.marks.length ? S.marks[S.marks.length - 1].t : 0, from = (S.marks.length && S.t - lm > 3) ? lm + 0.003 : tMin - 0.2;   /* 換完 3 秒後，縱軸只看換之後的數據（舊的高線會衝出圖外） */
      let mx = 1; S.hist.forEach(p => { if (p[0] >= from) mx = Math.max(mx, p[1], p[2]); });
      mx = Math.max(mx, r.rf, r.rr);
      const target = Math.max(1.5, mx * 1.3);
      if (target > S.ymax || S.snap) { S.ymax = target; S.snap = false; } else S.ymax += (target - S.ymax) * Math.min(1, dt * 1.5);
      stepPairs(S);
      return true;
    },

    result,

    snapshot(S) {
      const r = rates(S);
      return {
        bath: S.bath, dest: S.dest, moving: S.moving, acts: S.acts, cat: S.cat, T: S.T,
        n: +S.n.toFixed(4), m: +S.m.toFixed(4), rf: +r.rf.toFixed(4), rr: +r.rr.toFixed(4),
        gapRel: +S.gapRel.toFixed(4), settled: S.settled, nD: countD(S), nN: 12 - 2 * countD(S),
        fx: +S.fx.toFixed(1), fy: +S.fy.toFixed(1), marks: S.marks.length, hist: S.hist.length, ymax: +S.ymax.toFixed(2)
      };
    },

    draw(c, S) {
      const t = S.tt;
      C3.backdrop(c, { bench: BOTT });
      /* 左上：反應式與催化劑標籤 */
      C3.P(c, 1, T('2NO₂ ⇌ N₂O₄ ＋ 熱量', '2NO₂ ⇌ N₂O₄ + heat'), 20, 60, COL.white, 22, 'left', false, 300);
      if (S.catOn) C3.P(c, 1, T('＋催化劑', '+ Catalyst'), 340, 60, COL.green, 22, 'left', false, 160);
      /* 水浴 */
      for (let i = 0; i < 3; i++) {
        bathBack(c, i);
        const B = BATH[BK[i]];
        C3.thermo(c, bcx(i) + 60, 266, 172, { frac: B.frac, col: B.th });
      }
      /* 燒瓶 */
      drawFlask(c, S, t);
      for (let i = 0; i < 3; i++) bathFront(c, S, i, t);
      drawRig(c, S);
      /* 放進水浴的一圈漣漪 */
      const rp = (S.tt - S.flashT) / 0.8;
      if (rp >= 0 && rp < 1) {
        const k = ease(clamp01(rp));
        c.save(); c.globalAlpha = 1 - k; c.strokeStyle = COL.yellow; c.lineWidth = 3;
        c.beginPath(); c.ellipse(S.fx, WATER + 2, lerp(30, 78, k), lerp(5, 11, k), 0, 0, TAU); c.stroke(); c.restore();
      }
      drawRight(c, S);

      /* 字幕條 */
      let cap, ccol = COL.yellow;
      if (S.nudge > 0 && S.nudgeKey === 'busy') { cap = T('夾子還在搬燒瓶，等放好再選', 'The clamp is still moving the flask'); ccol = COL.coral; }
      else if (S.nudge > 0) { cap = T('燒瓶已經在這個水浴裡，換一個試試', 'The flask is already in this bath. Try another'); ccol = COL.coral; }
      else if (S.moving) cap = T('夾子把燒瓶搬到「' + BATH[S.dest].zh + '」…', 'The clamp is carrying the flask to the ' + BATH[S.dest].en.toLowerCase() + ' bath…');
      else if (!S.acts && !S.catOn) cap = T('步驟 1：把燒瓶放進熱水或冰水', 'Step 1: put the flask in hot or ice water');
      else if (!S.settled) cap = T('平衡被打破：兩條線分開，正慢慢重新靠攏', 'Equilibrium disturbed: the lines are drifting back together');
      else { cap = S.catOn && !S.acts ? T('催化劑：兩條線一起變高，顏色深淺不變', 'Catalyst: both lines rise together, the shade is unchanged') : T('新平衡：兩條線重合，顏色停在新的深淺', 'New equilibrium: the lines meet and the shade settles'); ccol = COL.green; }
      C3.caption(c, 1, cap, ccol, 516);
    }
  });
})();
