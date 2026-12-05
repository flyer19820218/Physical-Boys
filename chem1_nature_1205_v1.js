/* ==================================================================
   chem1_nature_1205_v1.js ｜ 物質本性：活性越大，活化能越低（cvs-nature，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。本檔不改共用庫，器材畫法寫在檔內。
   畫風與同課 chem1_measure／chem1_speed／chem1_effective／chem1_lowhigh 一致：深色黑板底、說明卡、讀數牌、蓋章結論。
   版面（第 1～3 步固定，不跳位）：
     左（x 60～520）＝實驗桌上一個長方形玻璃水槽（有玻璃厚度、杯口、水面帶、反光），水裡滴了酚酞；
       不鏽鋼鑷子由上方夾著金屬塊降下、張開放手，金屬落水濺起水花與漣漪。
     右（x 588～940）＝讀數卡：元素方塊＋名稱＋活性、反應時間（碼錶圖示）、三項觀察（冒氣泡／火焰／酚酞變粉紅，
       逐項打勾或打叉）、反應速率量條、活化能量條、反應式。
     下方小註「真實實驗由老師用米粒大小示範」（結尾字幕出現前淡出）。
   四步（steps [10,10,10,10]）：
     1 鉀入水：最劇烈 — 鑷子夾鉀塊（切面銀亮、外層灰暗）降下放手；一碰水立刻熔成小球在水面飛快亂竄，
       周圍嘶嘶冒泡、濺出火星，放出的氫氣燒出淡紫色火焰，冒白煙；走過的地方酚酞變粉紅（生成 KOH）；
       約 4 秒後小球「啪」一聲用完。讀數卡：反應時間停在 4.0 s、觀察三項打勾、速率滿格、活化能最低；蓋章「最劇烈！」。
     2 鈉入水：嘶嘶冒氣 — 鑷子夾鈉塊降下放手；鈉塊落水後熔成銀色小球（「熔成銀色小球」小牌），在水面慢慢跑、
       嘶嘶冒泡（較少）、沒有火焰；跑過的地方先出現粉紅尾跡，整槽水慢慢變成粉紅色液體（生成 NaOH，酚酞遇鹼變色）；
       約 6 秒後用完。讀數卡：反應時間 6.0 s、火焰打叉、速率約一半、活化能中等；蓋章「比鉀溫和」。
     3 金入水：沒反應 — 鑷子夾金塊降下放手；金塊落水後直接沉到槽底（揚起一點水花），沒有氣泡、水不變色；
       接著時間快轉：水槽上方的時鐘指針狂轉、畫面明暗交替（日夜），「放了 1 小時 → 1 天 → 1 個月 → 1 年 → 100 年」，
       金塊依然閃亮、毫無變化；讀數卡的反應時間跟著跳、三項觀察全打叉、速率 0、活化能很高；蓋章「完全沒反應」。
     4 活化能的高低 — 能量對反應進行圖：鉀、鈉、金三座能量山丘依序畫出（Ea 低／中／高，右側標籤），
       一條黃色虛線標出「常溫下碰撞的能量」；三顆小球帶著同樣的能量依序出發：鉀球輕鬆快速翻過、鈉球在山頂變慢但翻過、
       金球爬到虛線高度就停住滾回（✗）；右下結果表逐列出現（✓ 最快／✓ 較慢／✗ 不反應）；蓋章「Ea 越低 → 反應越快」。
   【示意／簡化（黃區）】
     ① 鉀、鈉為危險實驗，畫面只是示意；真實實驗只能由老師用米粒大小示範（畫面下方有小註）。
     ② 反應時間 4.0 s／6.0 s 是示意值（真實時間依金屬塊大小而定）；金屬在水面亂竄的路線是確定性示意路線。
     ③ 速率條 100%／約 50%／0%、活化能條 25%／55%／95% 都是相對示意，不是實測數值。
     ④ 「100 年」為誇飾，表達常溫下金幾乎不與水反應；時間快轉以時鐘狂轉與明暗交替表示。
     ⑤ 鉀燃燒時的火星、白煙，鈉的「嘶嘶」波紋、水面漣漪與濺起的水花都是示意畫法；酚酞粉紅的擴散方式為示意。
     ⑥ 第 4 步三座山丘高度（Ea）、「常溫下碰撞的能量」虛線與小球翻山的動作是比喻：真實情況是只有一部分碰撞的能量
       超過 Ea；這裡用「同樣能量的小球翻不同高度的山」讓學生看見 Ea 高低的差別。金與水的「生成物」端只為畫面對稱，
       實際上常溫不反應。
     ⑦ 不畫手：鑷子自己移動。
   draw 為時間純函式（只看 s.n / s.u / s.t / s.k；第 4 步小球的滾動在第一次畫時算好存起來；隨機性一律 W5.hash）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const INK = '#0b1a15';
  const KCOL = '#c3a6ff', NACOL = '#ffbf69', AUCOL = '#ffd84d', PINK = '#ff4fa8', C_OK = '#4ade80', C_NO = '#ff6b6b';
  const GLASS = 'rgba(205,235,245,0.78)', GLASS_F = 'rgba(205,235,245,0.06)';
  const bump = k => (k <= 0 || k >= 1) ? 0 : Math.sin(Math.PI * k);
  const easeOut = k => 1 - Math.pow(1 - clamp01(k), 3);

  /* ══════════════ 幾何 ══════════════ */
  const BENCH = 452;
  const TX0 = 64, TX1 = 516, TTOP = 160, TBOT = BENCH, RIM = 14;   /* 水槽：正面外框、杯口帶深度 */
  const SY = 232, SB = 13;                                          /* 水面前緣 y、水面帶深度 */
  const DX = 300;                                                   /* 鑷子放手的位置 */
  const HOLD = 178;                                                 /* 夾著時金屬塊中心 y */
  const TREL = 1.65;                                                /* 放手時刻 */
  const TL = TREL + Math.sqrt(2 * (SY - 7 - HOLD) / 2000);          /* 落到水面時刻（自由落體） */
  const KX = 588, KY = 84, KW = 352, KH = 388;                      /* 讀數卡 */
  const MX = (TX0 + TX1) / 2;

  /* ══════════════ 共用小畫法 ══════════════ */
  function clipTop(c) { c.beginPath(); c.rect(0, 32, 960, 508); c.clip(); }
  const tri = (p, lo, hi) => { const Ln = hi - lo, m = ((p % (2 * Ln)) + 2 * Ln) % (2 * Ln); return lo + (m < Ln ? m : 2 * Ln - m); };

  /* 水面 y（含漣漪）：o.bx 金屬位置、o.amp 局部擾動 */
  function surfAt(x, t, o, back) {
    let y = (back ? SY - SB : SY) + 1.3 * Math.sin(x * 0.045 + t * 1.8) + 0.8 * Math.sin(x * 0.11 - t * 2.6);
    if (o && o.amp > 0.01) { const d = x - o.bx; y += o.amp * Math.exp(-(d * d) / 2600) * Math.sin(t * 17 - Math.abs(d) * 0.16); }
    if (o && o.splash > 0.01) { const d = Math.abs(x - o.sx), r = o.sr; y += o.splash * 5 * Math.exp(-Math.pow((d - r) / 14, 2)) * Math.sin(d * 0.25 - o.st * 12); }
    return y;
  }
  /* 水槽背面（杯口後緣、內壁） */
  function tankBack(c) {
    c.fillStyle = GLASS_F; c.fillRect(TX0, TTOP - RIM, TX1 - TX0, TBOT - TTOP + RIM);
    c.strokeStyle = 'rgba(205,235,245,0.32)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(TX0 + 6, TTOP - RIM); c.lineTo(TX1 - 6, TTOP - RIM); c.stroke();
    c.beginPath(); c.moveTo(TX0 + 6, TBOT - 12 - RIM * 0.6); c.lineTo(TX1 - 6, TBOT - 12 - RIM * 0.6); c.stroke();
  }
  /* 水：o.pink 整槽粉紅 0..1、o.trail [{x, age}] 粉紅尾跡、o.dark 時間快轉的明暗 */
  function water(c, t, o) {
    const wo = o.wave;
    c.save();
    /* 水體多邊形（水面前緣到槽底） */
    const body = () => {
      c.beginPath(); c.moveTo(TX0 + 5, surfAt(TX0 + 5, t, wo));
      for (let x = TX0 + 5; x <= TX1 - 5; x += 6) c.lineTo(x, surfAt(x, t, wo));
      c.lineTo(TX1 - 5, TBOT - 11); c.lineTo(TX0 + 5, TBOT - 11); c.closePath();
    };
    const band = () => {
      c.beginPath(); c.moveTo(TX0 + 5, surfAt(TX0 + 5, t, wo, true));
      for (let x = TX0 + 5; x <= TX1 - 5; x += 6) c.lineTo(x, surfAt(x, t, wo, true));
      for (let x = TX1 - 5; x >= TX0 + 5; x -= 6) c.lineTo(x, surfAt(x, t, wo));
      c.closePath();
    };
    const g = c.createLinearGradient(0, SY, 0, TBOT);
    g.addColorStop(0, 'rgba(150,210,240,0.26)'); g.addColorStop(1, 'rgba(90,160,210,0.34)');
    c.fillStyle = g; body(); c.fill();
    c.fillStyle = 'rgba(200,236,252,0.30)'; band(); c.fill();
    /* 酚酞粉紅 */
    const pk = o.pink || 0;
    if (pk > 0.01 || (o.trail && o.trail.length)) {
      c.save(); body(); c.fill(); c.clip();
      if (pk > 0.01) {
        const pg = c.createLinearGradient(0, SY, 0, TBOT);
        pg.addColorStop(0, W5.rgba(PINK, 0.50 * pk)); pg.addColorStop(1, W5.rgba(PINK, 0.34 * pk));
        c.fillStyle = pg; c.fillRect(TX0, SY - 20, TX1 - TX0, TBOT - SY + 20);
      }
      if (o.trail) for (const p of o.trail) {
        const a = (o.trailA || 0.2) * (1 - clamp01(p.age / 9)), y = SY + 10 + Math.min(70, p.age * 16) + p.dy;
        if (a > 0.01) W5.glow(c, p.x + p.age * p.dx, y, 16 + p.age * 15, PINK, a);
      }
      c.restore();
      if (pk > 0.01) { c.fillStyle = W5.rgba(PINK, 0.30 * pk); band(); c.fill(); }
    }
    /* 水面亮線（前緣、後緣） */
    c.strokeStyle = 'rgba(230,248,255,0.8)'; c.lineWidth = 2;
    c.beginPath(); for (let x = TX0 + 5; x <= TX1 - 5; x += 6) { const y = surfAt(x, t, wo); x === TX0 + 5 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
    c.strokeStyle = 'rgba(230,248,255,0.35)'; c.lineWidth = 1.4;
    c.beginPath(); for (let x = TX0 + 5; x <= TX1 - 5; x += 6) { const y = surfAt(x, t, wo, true); x === TX0 + 5 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
    c.restore();
  }
  /* 水槽正面玻璃（厚度、槽底、反光、杯口） */
  function tankFront(c) {
    c.save();
    /* 槽底玻璃 */
    c.fillStyle = 'rgba(205,235,245,0.16)'; c.fillRect(TX0 + 2, TBOT - 11, TX1 - TX0 - 4, 9);
    c.strokeStyle = 'rgba(205,235,245,0.45)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(TX0 + 5, TBOT - 11); c.lineTo(TX1 - 5, TBOT - 11); c.stroke();
    /* 反光條 */
    c.save(); c.beginPath(); c.rect(TX0, TTOP, TX1 - TX0, TBOT - TTOP); c.clip();
    c.fillStyle = 'rgba(255,255,255,0.055)';
    c.beginPath(); c.moveTo(TX0 + 60, TTOP); c.lineTo(TX0 + 110, TTOP); c.lineTo(TX0 + 30, TBOT); c.lineTo(TX0 - 20, TBOT); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(TX0 + 128, TTOP); c.lineTo(TX0 + 142, TTOP); c.lineTo(TX0 + 62, TBOT); c.lineTo(TX0 + 48, TBOT); c.closePath(); c.fill();
    c.restore();
    c.fillStyle = 'rgba(255,255,255,0.16)'; W5.rr(c, TX1 - 16, TTOP + 14, 5, TBOT - TTOP - 34, 2.5); c.fill();
    /* 外框與內壁（玻璃厚度） */
    c.strokeStyle = GLASS; c.lineWidth = 2.8;
    c.beginPath(); c.moveTo(TX0, TTOP - RIM); c.lineTo(TX0, TBOT - 6); c.arcTo(TX0, TBOT, TX0 + 6, TBOT, 6);
    c.lineTo(TX1 - 6, TBOT); c.arcTo(TX1, TBOT, TX1, TBOT - 6, 6); c.lineTo(TX1, TTOP - RIM); c.stroke();
    c.strokeStyle = 'rgba(205,235,245,0.35)'; c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(TX0 + 5, TTOP - RIM + 3); c.lineTo(TX0 + 5, TBOT - 11); c.moveTo(TX1 - 5, TTOP - RIM + 3); c.lineTo(TX1 - 5, TBOT - 11); c.stroke();
    /* 杯口前緣（加厚、圓邊） */
    c.strokeStyle = GLASS; c.lineWidth = 3.2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(TX0, TTOP); c.lineTo(TX1, TTOP); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(TX0 + 8, TTOP + 3); c.lineTo(TX1 - 8, TTOP + 3); c.stroke();
    /* 刻度 */
    c.strokeStyle = 'rgba(225,245,255,0.42)'; c.lineWidth = 1.6;
    for (let i = 1; i <= 5; i++) { const y = TBOT - 12 - i * 44; c.beginPath(); c.moveTo(TX1 - 34, y); c.lineTo(TX1 - 20, y); c.stroke(); }
    c.restore();
  }
  /* 桌面陰影 */
  function shadow(c) {
    const g = c.createRadialGradient(MX, BENCH + 3, 10, MX, BENCH + 3, 260);
    g.addColorStop(0, 'rgba(5,14,11,0.5)'); g.addColorStop(1, 'rgba(5,14,11,0)');
    c.save(); c.translate(0, BENCH + 3); c.scale(1, 0.06); c.translate(0, -(BENCH + 3)); c.fillStyle = g; c.beginPath(); c.arc(MX, BENCH + 3, 260, 0, TAU); c.fill(); c.restore();
  }

  /* 金屬塊：kind 'K' 'Na' 'Au'；round 0 方塊 → 1 熔成小球；s 邊長 */
  function chunk(c, x, y, s, kind, round, a) {
    if (a != null && a <= 0.02) return;
    c.save(); if (a != null) c.globalAlpha *= Math.min(1, a);
    const rd = clamp01(round || 0);
    if (kind === 'Au') {
      /* 金塊：梯形金錠 */
      const w = s * 1.6, h = s * 0.8, tw = w * 0.72, d = s * 0.32;
      const g = c.createLinearGradient(x, y - h / 2, x, y + h / 2); g.addColorStop(0, '#ffe98a'); g.addColorStop(0.5, '#f1c232'); g.addColorStop(1, '#b8861a');
      c.fillStyle = g; c.beginPath(); c.moveTo(x - w / 2, y + h / 2); c.lineTo(x - tw / 2, y - h / 2); c.lineTo(x + tw / 2, y - h / 2); c.lineTo(x + w / 2, y + h / 2); c.closePath(); c.fill();
      c.strokeStyle = '#7a5a10'; c.lineWidth = 1.4; c.stroke();
      c.fillStyle = '#fff1b0'; c.beginPath(); c.moveTo(x - tw / 2, y - h / 2); c.lineTo(x - tw / 2 + d, y - h / 2 - d * 0.6); c.lineTo(x + tw / 2 + d * 0.4, y - h / 2 - d * 0.6); c.lineTo(x + tw / 2, y - h / 2); c.closePath(); c.fill();
      c.strokeStyle = '#a67c14'; c.lineWidth = 1; c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(x - tw / 2 + 4, y - h / 2 + 3, tw * 0.45, 2.5);
      c.restore(); return;
    }
    const body = kind === 'K' ? '#cfcbe0' : '#e4e8ee', dull = kind === 'K' ? '#8d879f' : '#a9afb6';
    if (rd < 0.99) C3.withA(c, 1 - rd, () => {
      const h = s * 0.82, d = s * 0.34, x0 = x - s / 2 - d * 0.3, y0 = y - h / 2 + d * 0.3;
      /* 頂面（暗灰氧化層） */
      c.fillStyle = dull; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + d, y0 - d * 0.7); c.lineTo(x0 + s + d, y0 - d * 0.7); c.lineTo(x0 + s, y0); c.closePath(); c.fill();
      /* 側面 */
      c.fillStyle = W5.mix(dull, INK, 0.3); c.beginPath(); c.moveTo(x0 + s, y0); c.lineTo(x0 + s + d, y0 - d * 0.7); c.lineTo(x0 + s + d, y0 + h - d * 0.7); c.lineTo(x0 + s, y0 + h); c.closePath(); c.fill();
      /* 正面：剛切開的亮面 */
      const g = c.createLinearGradient(x0, y0, x0 + s, y0 + h); g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, body); g.addColorStop(1, W5.mix(body, INK, 0.35));
      c.fillStyle = g; c.fillRect(x0, y0, s, h);
      c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = 1.2; c.strokeRect(x0, y0, s, h);
    });
    if (rd > 0.01) C3.withA(c, rd, () => {
      const r = s * 0.5;
      W5.ball(c, x, y, r, body);
      c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.38, r * 0.24, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(11,26,21,0.45)'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    });
    c.restore();
  }
  /* 不鏽鋼鑷子：管尖在 (x, tipY)，gap 尖端間距 */
  function tweezers(c, x, tipY, gap, a) {
    if (a <= 0.02) return;
    const len = 150, py = tipY - len;
    c.save(); c.globalAlpha *= Math.min(1, a); clipTop(c);
    for (const sd of [-1, 1]) {
      const tx = x + sd * gap / 2, mx = x + sd * (gap / 2 + 9), my = tipY - 46;
      const g = c.createLinearGradient(x - 14, 0, x + 14, 0); g.addColorStop(0, '#6c787e'); g.addColorStop(0.5, '#e3eaee'); g.addColorStop(1, '#5d686e');
      c.fillStyle = g; c.strokeStyle = 'rgba(11,26,21,0.7)'; c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(x + sd * 1, py); c.lineTo(x + sd * 8, py + 6); c.lineTo(mx + sd * 4, my); c.lineTo(tx + sd * 1.8, tipY);
      c.lineTo(tx - sd * 1.2, tipY - 2); c.lineTo(mx - sd * 1.5, my); c.lineTo(x + sd * 1, py + 10); c.closePath(); c.fill(); c.stroke();
      /* 防滑紋 */
      c.strokeStyle = 'rgba(40,52,56,0.6)'; c.lineWidth = 1;
      for (let i = 0; i < 5; i++) { const q = 0.35 + i * 0.06, yy = lerp(py + 6, my, q), xx = lerp(x + sd * 8, mx + sd * 4, q); c.beginPath(); c.moveTo(xx - sd * 4, yy + 2); c.lineTo(xx + sd * 0.5, yy - 1); c.stroke(); }
    }
    c.fillStyle = '#9aa6ac'; W5.rr(c, x - 6, py - 4, 12, 12, 4); c.fill();
    c.restore();
  }
  /* 鑷子＋金屬塊的入場；回傳金屬在放手前的位置 */
  function delivery(c, s, kind, size) {
    const u = s.u;
    const tipY = lerp(40, HOLD + size * 0.15, easeOut(seg(u, 0.25, 1.35))) - 150 * ease(seg(u, 1.95, 2.8));
    const gap = size + 3 + 14 * ease(seg(u, TREL - 0.12, TREL + 0.08));
    tweezers(c, DX, tipY, gap, 1 - ease(seg(u, 2.4, 2.8)));
    return { x: DX, y: tipY - size * 0.15, held: u < TREL };
  }
  /* 自由落體到水面 */
  function fallY(u) { const d = u - TREL; return HOLD + 1000 * d * d; }

  /* 濺起的水滴 */
  function splashDrops(c, x, age, n, seed, big) {
    if (age < 0 || age > 0.7) return;
    c.save(); c.fillStyle = 'rgba(220,244,255,0.85)';
    for (let i = 0; i < n; i++) {
      const an = -Math.PI / 2 + (hash(seed + i) - 0.5) * 2.2, v = (big || 1) * (160 + 140 * hash(seed + i * 2.3));
      const px = x + Math.cos(an) * v * age, py = SY - 6 + Math.sin(an) * v * age + 900 * age * age;
      if (py > SY) continue;
      c.globalAlpha = 1 - age / 0.7; c.beginPath(); c.arc(px, py, 2 + 1.5 * hash(seed + i * 5), 0, TAU); c.fill();
    }
    c.restore();
  }
  /* 水面泡沫（金屬周圍）：rate 每秒個數 */
  function froth(c, xs, tt, life, rate, seed, rmax) {
    const n = Math.floor(Math.min(tt, life) * rate);
    c.save(); c.strokeStyle = 'rgba(240,252,255,0.85)'; c.lineWidth = 1.4;
    for (let i = Math.max(0, n - Math.ceil(rate * 0.8)); i < n; i++) {
      const te = (i + hash(seed + i)) / rate, age = tt - te; if (age < 0 || age > 0.7) continue;
      const x0 = xs(te), an = hash(seed + i * 3.7) * TAU, dist = 8 + age * (30 + 30 * hash(seed + i * 1.3));
      const x = x0 + Math.cos(an) * dist, y = SY - 7 + Math.sin(an) * 5 - age * 6, r = (rmax || 4) * (0.5 + 0.6 * hash(seed + i * 9.1)) * (0.6 + age);
      c.globalAlpha = 1 - age / 0.7; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    }
    c.restore();
  }

  /* ══════════════ 讀數卡 ══════════════ */
  const ROWY = { head: KY + 42, sub: KY + 78, time: KY + 120, ob0: KY + 156, ob1: KY + 190, ob2: KY + 224, rate: KY + 268, ea: KY + 320, eq: KY + 374 };
  function bubIcon(c, x, y, a) { C3.withA(c, a, () => { c.strokeStyle = '#e8f8ff'; c.lineWidth = 2; [[-6, 4, 4], [3, -2, 5], [7, 8, 3]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx, y + dy, r, 0, TAU); c.stroke(); }); }); }
  function flameIcon(c, x, y, t, a, col) { C3.flame(c, x, y + 11, 24, t, { a, w: 8, outer: col ? W5.rgba(col, 0.9) : 'rgba(190,160,255,0.9)', mid: 'rgba(240,230,255,0.95)', glowCol: col || '#b48cff', blue: false, seed: 3 }); }
  function dropIcon(c, x, y, a) { C3.withA(c, a, () => C3.drop(c, x, y + 2, 8, PINK, 1)); }
  function watch(c, x, y, r, ang, a, col) {
    C3.withA(c, a, () => {
      c.fillStyle = '#c9d2d6'; c.fillRect(x - 3, y - r - 6, 6, 5);
      c.fillStyle = '#f6f3ea'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      c.strokeStyle = '#7d8a90'; c.lineWidth = 2.2; c.stroke();
      c.strokeStyle = col || '#e04848'; c.lineWidth = 2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(ang) * r * 0.78, y - Math.cos(ang) * r * 0.78); c.stroke();
      c.fillStyle = INK; c.beginPath(); c.arc(x, y, 1.8, 0, TAU); c.fill();
    });
  }
  /* o: {a, sym, name, react, col, time, timeCol, timeFl, running, obs:[{a, ok, txt, fl}], rate, rateTxt, ea, eaTxt, eq, eqA} */
  function card(c, s, o) {
    const a = o.a, t = s.t, x0 = KX + 18, x1 = KX + KW - 18;
    C3.panel(c, KX, KY, KW, KH, { a, bg: 'rgba(11,26,21,0.9)', col: W5.rgba(o.col, 0.65), lw: 2.4 });
    /* 元素方塊 */
    C3.withA(c, a, () => {
      const bx = x0, by = KY + 18, bs = 60;
      W5.glow(c, bx + bs / 2, by + bs / 2, 54, o.col, 0.18 + 0.06 * Math.sin(t * 2.4));
      c.fillStyle = W5.rgba(o.col, 0.16); W5.rr(c, bx, by, bs, bs, 10); c.fill();
      c.strokeStyle = o.col; c.lineWidth = 2.6; c.stroke();
      W5.label(c, o.sym, bx + bs / 2, by + bs / 2 + 1, o.col, o.sym.length > 1 ? 28 : 32, 'center', false);
    });
    T(c, a, o.name, x0 + 76, ROWY.head - 6, o.col, 28, 'left', false, x1 - x0 - 76);
    T(c, a, o.react, x0 + 76, ROWY.head + 26, '#cfdad5', 22, 'left', false, x1 - x0 - 76);
    C3.withA(c, a, () => { c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(KX + 14, KY + 94); c.lineTo(KX + KW - 14, KY + 94); c.stroke(); });
    /* 反應時間 */
    if (o.timeFl > 0.02) C3.withA(c, a, () => W5.glow(c, x1 - 50, ROWY.time, 70, o.timeCol || COL.yellow, 0.35 * o.timeFl));
    watch(c, x0 + 12, ROWY.time + 2, 12, o.running ? t * 7 : (o.wAng || 0), a, o.running ? '#e04848' : '#7d8a90');
    T(c, a, L('反應時間', 'Time'), x0 + 34, ROWY.time, '#cfdad5', 22, 'left', false, 120);
    c.save(); c.translate(x1, ROWY.time); const tsc = 1 + 0.18 * (o.timeFl || 0); c.scale(tsc, tsc);
    T(c, a, o.time, 0, 0, o.timeCol || COL.white, 26, 'right', true, 170); c.restore();
    /* 三項觀察 */
    const icons = [bubIcon, (cc, x, y, aa) => flameIcon(cc, x, y, t, aa, o.flameCol), dropIcon];
    const labs = [L('冒氣泡', 'Bubbles'), L('火焰', 'Flame'), L('酚酞變粉紅', 'Turns pink')];
    const ys = [ROWY.ob0, ROWY.ob1, ROWY.ob2];
    o.obs.forEach((ob, i) => {
      const y = ys[i], la = a * (0.45 + 0.55 * ob.a);
      icons[i](c, x0 + 12, y, la);
      T(c, la, labs[i], x0 + 34, y, '#cfdad5', 22, 'left', false, 150);
      if (ob.a > 0.02) {
        const col = ob.ok ? C_OK : C_NO, sc = 1 + 0.35 * bump(ob.a < 1 ? ob.a : 0) + 0.2 * (ob.fl || 0);
        if (ob.fl > 0.02) C3.withA(c, a, () => W5.glow(c, x1 - 50, y, 60, col, 0.35 * ob.fl));
        c.save(); c.translate(x1, y); c.scale(sc, sc);
        const w = T(c, a * ob.a, ob.txt, 0, 0, ob.ok ? COL.white : '#cfdad5', 22, 'right', false, 120);
        C3.withA(c, a * ob.a, () => {
          const mx = -w - 18; c.strokeStyle = col; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath();
          if (ob.ok) { c.moveTo(mx - 7, 0); c.lineTo(mx - 2, 6); c.lineTo(mx + 8, -7); } else { c.moveTo(mx - 6, -6); c.lineTo(mx + 6, 6); c.moveTo(mx + 6, -6); c.lineTo(mx - 6, 6); }
          c.stroke();
        });
        c.restore();
      } else T(c, a * 0.5, '…', x1, y, COL.dim, 22, 'right');
    });
    C3.withA(c, a, () => { c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(KX + 14, ROWY.ob2 + 20); c.lineTo(KX + KW - 14, ROWY.ob2 + 20); c.stroke(); });
    /* 量條 */
    const bar = (y, lab, frac, col, txt, txtA, fl) => {
      T(c, a, lab, x0, y, col, 22, 'left', false, 180);
      T(c, a * txtA, txt, x1, y, col, 22, 'right', false, 120);
      if (fl > 0.02) C3.withA(c, a, () => W5.glow(c, x0 + (x1 - x0) * frac * 0.5, y + 28, 110, col, 0.22 * fl));
      C3.meterBar(c, x0, y + 18, x1 - x0, 20, frac, col, { a });
    };
    bar(ROWY.rate, L('反應速率', 'Reaction rate'), o.rate, C_OK, o.rateTxt, o.rateTA, o.rateFl || 0);
    bar(ROWY.ea, L('活化能 Ea', 'Activation energy'), o.ea, COL.coral, o.eaTxt, o.eaTA, o.eaFl || 0);
    /* 反應式 */
    T(c, a * o.eqA, o.eq, KX + KW / 2, ROWY.eq, COL.white, 22, 'center', true, KW - 24);
  }

  /* 共用：場景 */
  function sceneBase(c) {
    C3.backdrop(c, { bench: BENCH });
    shadow(c);
    tankBack(c);
  }
  function safety(c, a) {
    P(c, a, L('⚠ 真實實驗由老師用米粒大小示範', '⚠ Real demo: teacher only, rice-grain size'), MX, 480, COL.yellow, 22, 'center', false, 470);
  }
  function waterLabel(c, a) {
    P(c, a, L('水＋幾滴酚酞', 'Water + phenolphthalein'), MX, 372, '#cfe8ff', 22, 'center', false, 300);
  }

  /* ══════════════ 鉀、鈉在水面上的運動 ══════════════ */
  const MET = {
    K: { life: 4.0, size: 20, spd: 300, wig: 22, seed: 11 },
    Na: { life: 6.0, size: 20, spd: 85, wig: 7, seed: 23 }
  };
  function mx(kind, tt) {
    const m = MET[kind];
    const p = (DX - (TX0 + 34)) + m.spd * tt + (kind === 'K' ? 60 * Math.sin(1.7 * tt) : 20 * Math.sin(0.8 * tt));
    return tri(p, TX0 + 34, TX1 - 34) + m.wig * Math.sin(9.3 * tt) * clamp01(tt * 3) + (kind === 'K' ? 10 * Math.sin(17 * tt + 1) : 0);
  }
  function trailOf(kind, tt) {
    const m = MET[kind], out = [], end = Math.min(tt, m.life);
    for (let te = 0.05; te <= end; te += 0.09) out.push({ x: mx(kind, te), age: tt - te, dy: 10 * hash(te * 31 + m.seed), dx: (hash(te * 17 + m.seed) - 0.5) * 8 });
    return out;
  }

  /* ══════════════ 第 1 步：鉀 ══════════════ */
  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k, m = MET.K, tt = u - TL, landed = tt >= 0;
    const life = landed ? clamp01(1 - tt / m.life) : 1, alive = landed && tt < m.life;
    const bx = landed ? mx('K', Math.min(tt, m.life)) : DX;
    sceneBase(c);
    const wave = { bx, amp: alive ? 3.2 : 0, splash: landed && tt < 1.2 ? 1 - tt / 1.2 : 0, sx: DX, sr: Math.max(0, tt) * 150, st: Math.max(0, tt) };
    water(c, t, { wave, pink: 0.16 * ease(seg(tt, 1.2, 6)), trailA: 0.13, trail: landed ? trailOf('K', tt) : null });
    waterLabel(c, k * ease(seg(u, 0.3, 0.8)) * (1 - ease(seg(u, 1.9, 2.3))));
    /* 鑷子＋鉀塊 */
    const dl = delivery(c, s, 'K', m.size);
    if (!landed) {
      const y = dl.held ? dl.y : fallY(u);
      chunk(c, DX, y, m.size, 'K', 0, k);
      if (dl.held) P(c, k * ease(seg(u, 0.9, 1.3)), L('鉀塊', 'Potassium'), DX + 74, HOLD - 30, KCOL, 22, 'left', false, 200);
    } else if (alive) {
      const by = SY - 8 + 2.5 * Math.sin(tt * 13), r = (6 + 14 * Math.sqrt(life));
      froth(c, te => mx('K', te), tt, m.life, 38, 5, 5);
      W5.glow(c, bx, by, 40, '#e9dcff', 0.35);
      chunk(c, bx, by, r, 'K', ease(seg(tt, 0, 0.25)), 1);
      /* 淡紫色火焰＋白煙＋火星 */
      const fa = ease(seg(tt, 0.15, 0.5)) * (life > 0.08 ? 1 : life / 0.08);
      C3.smoke(c, bx, by - 50, t, { a: fa * 0.8, n: 7, h: 90, spread: 30, r: 9, col: '#e8eef0', speed: 0.6 });
      C3.flame(c, bx, by - 6, (44 + 10 * Math.sin(t * 9)) * (0.5 + 0.5 * life) , t, { a: fa, w: 15, outer: 'rgba(176,132,255,0.88)', mid: 'rgba(226,210,255,0.95)', glowCol: '#b48cff', blue: false, seed: 1.7 });
      for (let i = 0; i < 14; i++) {
        const per = 0.42, te = i * per / 14 + Math.floor((tt - i * per / 14) / per) * per, age = tt - te;
        if (te < 0.2 || te > m.life || age > 0.4) continue;
        const sx = mx('K', te), an = -Math.PI / 2 + (hash(i * 7 + Math.floor(te * 10)) - 0.5) * 2.4, v = 140 + 90 * hash(i * 3 + 1);
        const px = sx + Math.cos(an) * v * age, py = SY - 12 + Math.sin(an) * v * age + 600 * age * age;
        C3.withA(c, 1 - age / 0.4, () => { W5.glow(c, px, py, 7, '#ffd9a0', 0.9); c.fillStyle = '#fff3d6'; c.beginPath(); c.arc(px, py, 1.8, 0, TAU); c.fill(); });
      }
    }
    splashDrops(c, DX, tt, 12, 3, 1);
    /* 用完時的「啪」 */
    const pop = seg(tt, m.life - 0.05, m.life + 0.45);
    if (pop > 0 && pop < 1) { const px = mx('K', m.life); C3.flash(c, px, SY - 14, bump(pop), '#d9c6ff', 56); splashDrops(c, px, pop * 0.5, 10, 9, 0.8); }
    if (landed && tt > m.life) C3.smoke(c, mx('K', m.life), SY - 30, t, { a: 0.6 * (1 - ease(seg(tt, m.life, m.life + 3))), n: 6, h: 100, spread: 30, r: 9, col: '#e8eef0', speed: 0.4 });
    tankFront(c);
    /* 標籤：淡紫色火焰（固定位置＋引線） */
    const la = ease(seg(tt, 0.9, 1.3)) * (1 - ease(seg(tt, 3.4, 3.8)));
    if (la > 0.02 && alive) {
      const ly = 108, lx = bx < MX ? Math.min(bx + 150, TX1 - 110) : Math.max(bx - 150, TX0 + 110);
      C3.withA(c, la, () => { c.save(); c.setLineDash([5, 5]); c.strokeStyle = W5.rgba(KCOL, 0.8); c.lineWidth = 2; c.beginPath(); c.moveTo(lx, ly + 18); c.lineTo(bx, SY - 50); c.stroke(); c.restore(); });
      P(c, la, L('氫氣燒出淡紫色火焰', 'H₂ burns with a lilac flame'), lx, ly, KCOL, 22, 'center', false, 330);
    }
    const pa = ease(seg(tt, m.life + 0.05, m.life + 0.4)) * (1 - ease(seg(tt, m.life + 2.0, m.life + 2.4)));
    P(c, pa, L('啪！鉀塊用完了', 'Pop! The K is used up'), MX, 110, COL.coral, 22, 'center', false, 330);
    /* 讀數卡 */
    const tm = landed ? Math.min(tt, m.life) : 0, done = landed && tt >= m.life;
    const ob = (t0, ok, txt) => ({ a: ease(seg(u, t0, t0 + 0.35)), ok, txt, fl: bump(seg(u, t0, t0 + 0.8)) });
    card(c, s, {
      a: k, sym: 'K', name: L('鉀', 'Potassium'), react: L('活性：最大', 'Reactivity: highest'), col: KCOL,
      time: tm.toFixed(1) + ' s', timeCol: done ? COL.yellow : COL.white, timeFl: bump(seg(tt, m.life, m.life + 0.8)), running: landed && !done,
      obs: [ob(TL + 0.4, true, L('大量', 'Lots')), ob(TL + 1.0, true, L('淡紫色', 'Lilac')), ob(TL + 2.0, true, L('有', 'Yes'))],
      rate: ease(seg(u, TL + 0.3, TL + 1.4)), rateTxt: L('最快', 'Fastest'), rateTA: ease(seg(u, TL + 1.2, TL + 1.6)), rateFl: bump(seg(u, TL + 0.3, TL + 1.8)),
      ea: 0.25 * ease(seg(u, 6.4, 7.0)), eaTxt: L('最低', 'Lowest'), eaTA: ease(seg(u, 6.8, 7.2)), eaFl: bump(seg(u, 6.4, 7.6)),
      eq: '2K + 2H₂O → 2KOH + H₂↑', eqA: ease(seg(u, 0.6, 1.1))
    });
    C3.stamp(c, L('最劇烈！', 'Most violent!'), MX, 112, COL.coral, seg(u, 7.6, 8.1), k, 32, 320);
    safety(c, k * (1 - ease(seg(u, 8.7, 9.0))));
    C3.title(c, k, L('鉀入水：最劇烈', 'Potassium in water: violent'));
    C3.caption(c, ease(seg(u, 8.9, 9.3)), L('鉀的活化能最低：一碰到水就劇烈反應，速率最快', 'K has the lowest Ea: it reacts violently the moment it touches water'));
  }

  /* ══════════════ 第 2 步：鈉 ══════════════ */
  function step2(c, s) {
    const u = s.u, t = s.t, k = s.k, m = MET.Na, tt = u - TL, landed = tt >= 0;
    const life = landed ? clamp01(1 - tt / m.life) : 1, alive = landed && tt < m.life;
    const bx = landed ? mx('Na', Math.min(tt, m.life)) : DX;
    sceneBase(c);
    const wave = { bx, amp: alive ? 1.6 : 0, splash: landed && tt < 1.2 ? 1 - tt / 1.2 : 0, sx: DX, sr: Math.max(0, tt) * 150, st: Math.max(0, tt) };
    const pink = ease(seg(tt, 1.0, 7.2));
    water(c, t, { wave, pink: 0.95 * pink, trail: landed ? trailOf('Na', tt) : null });
    waterLabel(c, k * ease(seg(u, 0.3, 0.8)) * (1 - ease(seg(u, 1.9, 2.3))));
    const dl = delivery(c, s, 'Na', m.size);
    if (!landed) {
      const y = dl.held ? dl.y : fallY(u);
      chunk(c, DX, y, m.size, 'Na', 0, k);
      if (dl.held) P(c, k * ease(seg(u, 0.9, 1.3)), L('鈉塊', 'Sodium'), DX + 74, HOLD - 30, NACOL, 22, 'left', false, 200);
    } else if (alive) {
      const by = SY - 8 + 1.5 * Math.sin(tt * 6), r = (6 + 14 * Math.sqrt(life));
      froth(c, te => mx('Na', te), tt, m.life, 16, 9, 3.5);
      /* 嘶嘶波紋 */
      C3.withA(c, ease(seg(tt, 0.4, 0.9)) * (life > 0.1 ? 1 : life / 0.1), () => {
        c.strokeStyle = 'rgba(230,248,255,0.55)'; c.lineWidth = 1.8;
        for (let i = 0; i < 3; i++) { const q = ((t * 1.6 + i / 3) % 1); c.globalAlpha = (1 - q) * 0.8; c.beginPath(); c.arc(bx, by - 4, 12 + q * 22, -Math.PI * 0.85, -Math.PI * 0.15); c.stroke(); }
      });
      /* 少量氫氣往上飄 */
      for (let i = 0; i < 5; i++) {
        const q = ((t * 0.8 + i / 5) % 1);
        C3.withA(c, (1 - q) * 0.5 * (life > 0.1 ? 1 : life / 0.1), () => { c.strokeStyle = '#e8f8ff'; c.lineWidth = 1.3; c.beginPath(); c.arc(bx + Math.sin(i * 2.3 + q * 5) * 10, by - 12 - q * 50, 2.2, 0, TAU); c.stroke(); });
      }
      W5.glow(c, bx, by, 26, '#ffffff', 0.25);
      chunk(c, bx, by, r, 'Na', ease(seg(tt, 0.1, 0.9)), 1);
    }
    splashDrops(c, DX, tt, 10, 4, 0.9);
    tankFront(c);
    /* 小牌 */
    const ma = ease(seg(tt, 0.6, 1.0)) * (1 - ease(seg(tt, 2.8, 3.2)));
    if (ma > 0.02 && alive) {
      const lx = bx < MX ? Math.min(bx + 130, TX1 - 100) : Math.max(bx - 130, TX0 + 100);
      C3.withA(c, ma, () => { c.save(); c.setLineDash([5, 5]); c.strokeStyle = 'rgba(230,240,246,0.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(lx, 126); c.lineTo(bx, SY - 22); c.stroke(); c.restore(); });
      P(c, ma, L('熔成銀色小球', 'Melts into a silver ball'), lx, 108, '#e6edf2', 22, 'center', false, 300);
    }
    const pa = ease(seg(tt, 3.3, 3.7)) * (1 - ease(seg(tt, 5.6, 6.0)));
    if (pa > 0.02) P(c, pa, L('生成 NaOH：酚酞變粉紅', 'NaOH forms: phenolphthalein turns pink'), MX, 110, PINK, 22, 'center', false, 430);
    /* 讀數卡 */
    const tm = landed ? Math.min(tt, m.life) : 0, done = landed && tt >= m.life;
    const ob = (t0, ok, txt) => ({ a: ease(seg(u, t0, t0 + 0.35)), ok, txt, fl: bump(seg(u, t0, t0 + 0.8)) });
    card(c, s, {
      a: k, sym: 'Na', name: L('鈉', 'Sodium'), react: L('活性：中', 'Reactivity: medium'), col: NACOL,
      time: tm.toFixed(1) + ' s', timeCol: done ? COL.yellow : COL.white, timeFl: bump(seg(tt, m.life, m.life + 0.8)), running: landed && !done,
      obs: [ob(TL + 0.8, true, L('較少', 'Some')), ob(TL + 1.6, false, L('沒有', 'None')), ob(TL + 3.4, true, L('有', 'Yes'))],
      rate: 0.5 * ease(seg(u, TL + 0.4, TL + 1.8)), rateTxt: L('中等', 'Medium'), rateTA: ease(seg(u, TL + 1.6, TL + 2.0)), rateFl: bump(seg(u, TL + 0.4, TL + 2.2)),
      ea: 0.55 * ease(seg(u, 7.2, 7.8)), eaTxt: L('中', 'Medium'), eaTA: ease(seg(u, 7.6, 8.0)), eaFl: bump(seg(u, 7.2, 8.4)),
      eq: '2Na + 2H₂O → 2NaOH + H₂↑', eqA: ease(seg(u, 0.6, 1.1)), flameCol: '#8a9a94'
    });
    C3.stamp(c, L('比鉀溫和', 'Gentler than K'), MX, 112, COL.yellow, seg(u, 8.0, 8.5), k, 32, 320);
    safety(c, k * (1 - ease(seg(u, 8.7, 9.0))));
    C3.title(c, k, L('鈉入水：嘶嘶冒氣', 'Sodium in water: fizzing'));
    C3.caption(c, ease(seg(u, 8.9, 9.3)), L('鈉的活化能比鉀高：反應較溫和，生成的 NaOH 讓酚酞變粉紅', 'Na has a higher Ea than K: a gentler reaction; the NaOH turns the water pink'));
  }

  /* ══════════════ 第 3 步：金 ══════════════ */
  const SKIP = [['1 小時', '1 hour'], ['1 天', '1 day'], ['1 個月', '1 month'], ['1 年', '1 year'], ['100 年', '100 years']];
  const SK0 = 4.6, SKD = 0.8;                                       /* 快轉：4.6 s 起每 0.8 s 跳一格 */
  function step3(c, s) {
    const u = s.u, t = s.t, k = s.k, tt = u - TL, landed = tt >= 0;
    const AUS = 27, rest = TBOT - 11 - AUS * 0.4 - 2;
    sceneBase(c);
    /* 時間快轉：明暗交替 */
    const ff = seg(u, SK0, SK0 + SKD * 5), ffOn = ff > 0 && ff < 1 ? 1 : 0;
    const wave = { bx: DX, amp: 0, splash: landed && tt < 1.2 ? 1 - tt / 1.2 : 0, sx: DX, sr: Math.max(0, tt) * 150, st: Math.max(0, tt) };
    water(c, t, { wave, pink: 0 });
    waterLabel(c, k * ease(seg(u, 0.3, 0.8)) * (1 - ease(seg(u, 1.9, 2.3))));
    const dl = delivery(c, s, 'Au', AUS);
    let gy;
    if (!landed) gy = dl.held ? dl.y : fallY(u);
    else { const q = clamp01(tt / 1.3); gy = lerp(SY - 4, rest, 1 - Math.pow(1 - q, 1.6)); }
    const gx = DX + (landed ? 8 * Math.sin(Math.min(tt, 1.3) * 5) * (1 - clamp01(tt / 1.3)) : 0);
    /* 水中的金塊（略帶水色） */
    chunk(c, gx, gy, AUS, 'Au', 0, k);
    if (landed && tt < 1.3) C3.withA(c, 0.25, () => { c.fillStyle = 'rgba(150,210,240,1)'; c.fillRect(gx - 20, gy - 12, 40, 22); });
    /* 沉底：揚起的細砂／水花 */
    const th = seg(tt, 1.3, 2.2);
    if (th > 0 && th < 1) C3.withA(c, 1 - th, () => { for (let i = 0; i < 8; i++) { const an = Math.PI + (i / 7) * Math.PI, d = 10 + th * 34; c.fillStyle = 'rgba(220,240,250,0.7)'; c.beginPath(); c.arc(DX + Math.cos(an) * d, rest + 4 + Math.sin(an) * d * 0.35, 2, 0, TAU); c.fill(); } });
    /* 金光閃爍 */
    if (tt > 1.3) for (let i = 0; i < 2; i++) {
      const q = ((t * 0.55 + i * 0.5) % 1), x = DX - 12 + 24 * hash(i + Math.floor(t * 0.55 + i * 0.5) * 3), y = rest - 6 + 8 * hash(i * 5 + Math.floor(t * 0.55 + i * 0.5));
      C3.withA(c, bump(q), () => { c.strokeStyle = '#fff6c8'; c.lineWidth = 2; c.lineCap = 'round'; const r = 7 * bump(q); c.beginPath(); c.moveTo(x - r, y); c.lineTo(x + r, y); c.moveTo(x, y - r); c.lineTo(x, y + r); c.stroke(); W5.glow(c, x, y, 12, '#fff3b0', 0.6); });
    }
    splashDrops(c, DX, tt, 8, 7, 0.75);
    tankFront(c);
    /* 日夜交替（只在快轉時） */
    if (ffOn) {
      const ph = Math.sin(ff * TAU * 6 * (1 + ff));
      C3.withA(c, 1, () => { c.fillStyle = ph < 0 ? 'rgba(4,10,24,' + (0.28 * -ph) + ')' : 'rgba(255,236,170,' + (0.06 * ph) + ')'; c.fillRect(0, 32, KX - 8, BENCH - 32); });
    }
    /* 「沉到底」小牌 */
    const sa = ease(seg(tt, 1.4, 1.8)) * (1 - ease(seg(u, SK0 - 0.4, SK0)));
    if (sa > 0.02) P(c, sa, L('直接沉到底，沒有氣泡', 'Sinks straight down, no bubbles'), MX, 330, AUCOL, 22, 'center', false, 420);
    /* 時鐘＋快轉讀數 */
    const ca = ease(seg(u, SK0 - 0.5, SK0));
    const si = Math.max(0, Math.min(SKIP.length - 1, Math.floor((u - SK0) / SKD)));
    const jump = u >= SK0 ? bump(clamp01(((u - SK0) % SKD) / 0.35)) * (u < SK0 + SKD * 5 ? 1 : 0) : 0;
    if (ca > 0.02) {
      const cx = 150, cy = 108, R = 28;
      C3.withA(c, ca, () => {
        W5.glow(c, cx, cy, 56, '#ffe9a8', 0.18 + 0.2 * jump);
        c.fillStyle = '#f6f3ea'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
        c.strokeStyle = '#7d8a90'; c.lineWidth = 3.5; c.stroke();
        c.strokeStyle = '#4a5559'; c.lineWidth = 2;
        for (let i = 0; i < 12; i++) { const an = i * TAU / 12; c.beginPath(); c.moveTo(cx + Math.cos(an) * R * 0.8, cy + Math.sin(an) * R * 0.8); c.lineTo(cx + Math.cos(an) * R * 0.92, cy + Math.sin(an) * R * 0.92); c.stroke(); }
        const sp = ffOn ? 1 : 0, base = u * 0.4 + (u > SK0 ? Math.pow(Math.min(u, SK0 + SKD * 5) - SK0, 2) * 9 : 0);
        const ha = base * (0.08 + sp), ma = base * (1 + 12 * sp);
        c.lineCap = 'round';
        c.strokeStyle = INK; c.lineWidth = 3.4; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(ha) * R * 0.5, cy - Math.cos(ha) * R * 0.5); c.stroke();
        c.strokeStyle = '#e04848'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(ma) * R * 0.78, cy - Math.cos(ma) * R * 0.78); c.stroke();
        c.fillStyle = INK; c.beginPath(); c.arc(cx, cy, 2.6, 0, TAU); c.fill();
      });
      const lbl = L('放了 ', 'After ') + L(SKIP[si][0], SKIP[si][1]);
      c.save(); c.translate(cx + 48, cy); const sc = 1 + 0.22 * jump; c.scale(sc, sc);
      P(c, ca, lbl, 0, 0, si === 4 ? COL.coral : COL.white, 26, 'left', false, 270);
      c.restore();
      if (ffOn) T(c, ca * (0.6 + 0.4 * Math.sin(t * 12)), '▶▶', cx - R - 26, cy, COL.yellow, 22, 'center', true);
    }
    const still = ease(seg(u, SK0 + SKD * 5, SK0 + SKD * 5 + 0.4));
    if (still > 0.02) P(c, still * (1 - ease(seg(u, 8.7, 9.0))), L('還是一模一樣！', 'Still exactly the same!'), MX, 290, AUCOL, 22, 'center', false, 420);
    /* 讀數卡 */
    const ob = (t0, txt) => ({ a: ease(seg(u, t0, t0 + 0.35)), ok: false, txt, fl: bump(seg(u, t0, t0 + 0.8)) });
    const tStr = u < SK0 ? (landed ? Math.max(0, tt).toFixed(1) + ' s' : '0.0 s') : L(SKIP[si][0], SKIP[si][1]);
    card(c, s, {
      a: k, sym: 'Au', name: L('金', 'Gold'), react: L('活性：極小', 'Reactivity: very low'), col: AUCOL,
      time: tStr, timeCol: u >= SK0 ? (si === 4 ? COL.coral : COL.yellow) : COL.white, timeFl: jump, running: landed,
      obs: [ob(TL + 1.6, L('沒有', 'None')), ob(TL + 2.0, L('沒有', 'None')), ob(TL + 2.4, L('沒有', 'No'))],
      rate: 0, rateTxt: '0', rateTA: ease(seg(u, TL + 2.4, TL + 2.8)), rateFl: 0,
      ea: 0.95 * ease(seg(u, 8.0, 8.8)), eaTxt: L('很高', 'Very high'), eaTA: ease(seg(u, 8.5, 8.9)), eaFl: bump(seg(u, 8.0, 9.2)),
      eq: L('Au + H₂O → 不反應', 'Au + H₂O → no reaction'), eqA: ease(seg(u, 0.6, 1.1)), flameCol: '#8a9a94'
    });
    C3.stamp(c, L('完全沒反應', 'No reaction at all'), MX, 360, COL.coral, seg(u, 8.2, 8.7), k, 32, 360);
    P(c, k * (1 - ease(seg(u, 8.7, 9.0))), L('金很穩定：放在水裡也不會生鏽', 'Gold is stable: it never tarnishes in water'), MX, 480, AUCOL, 22, 'center', false, 470);
    C3.title(c, k, L('金入水：沒反應', 'Gold in water: nothing happens'));
    C3.caption(c, ease(seg(u, 8.9, 9.3)), L('金的活化能太高：常溫的碰撞能量不夠，放 100 年也不反應', 'Au\'s Ea is too high: room-temperature collisions never have enough energy'));
  }

  /* ══════════════ 第 4 步：活化能山丘 ══════════════ */
  const GX0 = 96, GX1 = 576, GY0 = 428, GH = 318;
  const GX = tau => GX0 + tau * (GX1 - GX0), GY = e => GY0 - e * GH;
  const PEAK = { K: 0.48, Na: 0.645, Au: 0.90 }, EB = 0.75, R0 = 0.30, R1 = 0.15;
  const HC = { K: KCOL, Na: NACOL, Au: AUCOL };
  const hill = pk => tau => { const sm = tau * tau * (3 - 2 * tau); return lerp(R0, R1, sm) + (pk - lerp(R0, R1, 0.5)) * Math.exp(-Math.pow((tau - 0.5) / 0.16, 2)); };
  /* 小球沿曲線滾動（螢幕弧長座標的 s'' = -g·dh/ds，初速由「常溫能量」EB 決定） */
  let ROLL = null;
  function rollAll() {
    const out = {};
    for (const key of ['K', 'Na', 'Au']) {
      const f = hill(PEAK[key]), N = 600, xs = [], ys = [], ss = [0];
      for (let i = 0; i <= N; i++) { const tau = i / N; xs.push(GX(tau)); ys.push(GY(f(tau))); if (i) ss.push(ss[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1])); }
      const S = ss[N], hAt = sv => { let lo = 0, hi = N; while (hi - lo > 1) { const md = (lo + hi) >> 1; if (ss[md] < sv) lo = md; else hi = md; } const q = (sv - ss[lo]) / Math.max(1e-6, ss[hi] - ss[lo]); return { tau: (lo + q) / N, h: GY0 - lerp(ys[lo], ys[hi], q) }; };
      const g = 700, hB = EB * GH, dt = 1 / 240;
      let sPos = 0, v = Math.sqrt(2 * g * (hB - R0 * GH)); const frames = [], SE = key === 'Na' ? S - 36 : S;
      for (let i = 0; i < 240 * 4; i++) {
        if (i % 4 === 0) frames.push(hAt(sPos).tau);
        const d = 1.5, slope = (hAt(Math.min(S, sPos + d)).h - hAt(Math.max(0, sPos - d)).h) / (2 * d);
        v -= g * slope * dt; sPos += v * dt;
        if (sPos >= SE) { sPos = SE; v = 0; }
        if (sPos <= 0) { sPos = 0; v = 0; }
      }
      out[key] = frames;
    }
    return out;
  }
  const rollTau = (key, tt) => { const R = ROLL || (ROLL = rollAll()), fr = R[key]; if (tt <= 0) return 0; return fr[Math.min(fr.length - 1, Math.floor(tt * 60))]; };
  const BALL = { K: 3.9, Na: 5.3, Au: 7.0 };   /* 出發時刻 */
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    /* 座標軸 */
    C3.withA(c, k, () => {
      W5.arrow(c, GX0 - 14, GY0 + 8, GX0 - 14, 92, '#cfdad5', 3, 14);
      W5.arrow(c, GX0 - 14, GY0 + 8, GX1 + 24, GY0 + 8, '#cfdad5', 3, 14);
    });
    T(c, k, L('能量', 'Energy'), GX0 - 2, 96, '#cfdad5', 22, 'left', false, 120);
    T(c, k, L('反應進行 →', 'Reaction progress →'), GX1 + 20, GY0 + 36, '#cfdad5', 22, 'right', false, 260);
    /* 反應物／生成物平台 */
    const pa = k * ease(seg(u, 0.3, 0.8));
    C3.withA(c, pa, () => { c.save(); c.setLineDash([6, 5]); c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(GX(0), GY(R0)); c.lineTo(GX(0.3), GY(R0)); c.moveTo(GX(0.72), GY(R1)); c.lineTo(GX(1), GY(R1)); c.stroke(); c.restore(); });
    T(c, pa, L('金屬＋水', 'Metal + water'), GX(0.0) + 4, GY(R0) + 26, COL.dim, 22, 'left', false, 170);
    T(c, pa, L('生成物', 'Products'), GX(1), GY(R1) + 26, COL.dim, 22, 'right', false, 140);
    /* 三座山丘 */
    const defs = [['K', 0.5, L('鉀 K：Ea 低', 'K: low Ea')], ['Na', 1.3, L('鈉 Na：Ea 中', 'Na: medium Ea')], ['Au', 2.1, L('金 Au：Ea 高', 'Au: high Ea')]];
    defs.forEach(([key, t0, lab]) => {
      const f = hill(PEAK[key]), p = ease(seg(u, t0, t0 + 0.9)), col = HC[key];
      if (p > 0.01) {
        C3.withA(c, k, () => {
          c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
          c.shadowColor = col; c.shadowBlur = 8; c.strokeStyle = col; c.lineWidth = 5;
          c.beginPath(); for (let i = 0; i <= 120 * p; i++) { const tau = i / 120; i ? c.lineTo(GX(tau), GY(f(tau))) : c.moveTo(GX(tau), GY(f(tau))); } c.stroke(); c.restore();
        });
      }
      const la = k * ease(seg(u, t0 + 0.7, t0 + 1.1)), y = GY(PEAK[key]);
      C3.withA(c, la, () => { c.save(); c.setLineDash([5, 5]); c.strokeStyle = W5.rgba(col, 0.75); c.lineWidth = 2; c.beginPath(); c.moveTo(GX(0.5) + 10, y); c.lineTo(636, y); c.stroke(); c.restore(); c.fillStyle = col; c.beginPath(); c.arc(GX(0.5), y, 4.5, 0, TAU); c.fill(); });
      P(c, la, lab, 640, y, col, 22, 'left', false, 296);
    });
    /* 常溫能量線 */
    const ea = k * ease(seg(u, 3.0, 3.6));
    C3.withA(c, ea, () => {
      c.save(); c.setLineDash([10, 7]); c.lineDashOffset = -t * 20; c.strokeStyle = W5.rgba(COL.yellow, 0.85); c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(GX(0), GY(EB)); c.lineTo(lerp(GX(0), GX(1), ease(seg(u, 3.0, 3.8))), GY(EB)); c.stroke(); c.restore();
    });
    T(c, ea, L('常溫下碰撞的能量', 'Room-temp energy'), GX(0) + 4, GY(EB) - 22, COL.yellow, 22, 'left', false, 200);
    /* 三顆小球 */
    let resK = 0, resNa = 0, resAu = 0;
    ['K', 'Na', 'Au'].forEach(key => {
      const t0 = BALL[key], tt = u - t0, a = k * ease(seg(u, t0 - 0.5, t0));
      if (a <= 0.02) return;
      const f = hill(PEAK[key]), tau = rollTau(key, tt), col = HC[key];
      const x = GX(tau), y = GY(f(tau));
      /* 法線方向往上偏移，讓球坐在線上 */
      const d = 0.002, sl = (GY(f(Math.min(1, tau + d))) - GY(f(Math.max(0, tau - d)))) / (GX(Math.min(1, tau + d)) - GX(Math.max(0, tau - d)));
      const nl = Math.hypot(1, sl), r = 12, px = x + (sl / nl) * (r + 2), py = y - (1 / nl) * (r + 2);
      C3.withA(c, a, () => { W5.glow(c, px, py, 30, col, 0.5); W5.ball(c, px, py, r, col); });
      if (key === 'K') resK = tau > 0.97 ? 1 : 0;
      if (key === 'Na') resNa = tau > 0.97 ? 1 : 0;
      if (key === 'Au') resAu = tt > 1.0 && tau < 0.05 ? 1 : 0;
    });
    /* 金：爬不上去 */
    const auTop = BALL.Au + 0.95;
    const xa = ease(seg(u, auTop, auTop + 0.3)) * (1 - ease(seg(u, auTop + 1.4, auTop + 1.7)));
    if (xa > 0.02) P(c, k * xa, L('爬不上去，滾回來', 'Can\'t get over!'), 215, 262, AUCOL, 22, 'center', false, 250);
    /* 結果表 */
    const RX = 620, RY = 326, RW = 320;
    const ra = k * ease(seg(u, 3.6, 4.1));
    C3.panel(c, RX, RY, RW, 136, { a: ra, bg: 'rgba(11,26,21,0.9)', col: 'rgba(246,243,234,0.3)' });
    const rows = [['K', L('鉀', 'K'), L('✓ 最快', '✓ fastest'), C_OK, resK, BALL.K], ['Na', L('鈉', 'Na'), L('✓ 較慢', '✓ slower'), C_OK, resNa, BALL.Na], ['Au', L('金', 'Au'), L('✗ 不反應', '✗ no reaction'), C_NO, resAu, BALL.Au]];
    const fin = { K: 0, Na: 0, Au: 0 };
    ['K', 'Na'].forEach(key => { const fr = (ROLL || (ROLL = rollAll()))[key]; const mxT = Math.max(...fr), i = fr.findIndex(v => v >= mxT - 1e-4); fin[key] = BALL[key] + (i < 0 ? 4 : i / 60); });
    fin.Au = BALL.Au + (() => { const fr = ROLL.Au; let i = fr.length - 1; for (let j = 30; j < fr.length; j++) if (fr[j] < 0.05) { i = j; break; } return i / 60; })();
    rows.forEach(([key, nm, txt, col, done, t0], i) => {
      const y = RY + 26 + i * 42, rowA = ra * ease(seg(u, t0 - 0.4, t0));
      C3.withA(c, rowA, () => { W5.ball(c, RX + 26, y, 10, HC[key]); });
      T(c, rowA, nm, RX + 46, y, HC[key], 22, 'left', false, 80);
      const da = ease(seg(u, fin[key], fin[key] + 0.35)), fl = bump(seg(u, fin[key], fin[key] + 0.9));
      if (fl > 0.02) C3.withA(c, ra, () => W5.glow(c, RX + RW - 70, y, 70, col, 0.35 * fl));
      c.save(); c.translate(RX + RW - 16, y); const sc = 1 + 0.25 * fl; c.scale(sc, sc);
      T(c, ra * da, txt, 0, 0, col, 22, 'right', false, 190); c.restore();
      if (da <= 0.02 && rowA > 0.02) T(c, rowA * (0.5 + 0.3 * Math.sin(t * 5)), '…', RX + RW - 16, y, COL.dim, 22, 'right');
    });
    /* 金字塔頂 ✗、鉀鈉 ✓ */
    C3.cross(c, GX(0.5), GY(PEAK.Au) - 30, 16, seg(u, auTop, auTop + 0.4));
    C3.stamp(c, L('Ea 越低 → 反應越快', 'Lower Ea → faster reaction'), 268, 412, COL.yellow, seg(u, 8.6, 9.1), k, 28, 370);
    C3.title(c, k, L('活化能的高低', 'How high is the Ea hill?'));
    C3.caption(c, ease(seg(u, 9.1, 9.5)), L('同樣的碰撞能量：Ea 低的鉀輕鬆翻過、鈉較費力、金翻不過去', 'Same collision energy: K gets over easily, Na with effort, Au never'));
  }

  W5.register('nature', {
    canvas: 'cvs-nature',
    steps: [10, 10, 10, 10],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
