/* ==================================================================
   organics_4_lab_detergent_1202_v1.js ｜ Tab 4（洗碗精對油做了什麼？）動手做：清潔劑試管實驗台——肥皂與清潔劑誰厲害？
   骨架：organics_4_labkit_1202_v1.js（O4Lab.make，AGENTS 3.5 版面）＋ organics_4_common_1202_v1.js（O4）
   嚴格遵守 AGENTS 3.2 化學實驗操作畫法（硬水沿玻棒倒入試管、滴管垂直懸在管口正上方、液滴垂直落下）；不畫手：
   拿東西一律由滴管、塞子、試管夾、燒杯本身移動。
   流程（取自舊版，畫面重新設計）：
     1 戴護目鏡 → 2 試管 1（清水）滴沙拉油、塞塞子用力搖、靜置（油水很快又分兩層，油在上）
     → 3 滴清潔劑再搖（乳白色、不再分層，微胞）→ 4 先猜：硬水中肥皂和合成清潔劑結果一樣嗎？
     → 5 試管 2、3 沿玻棒各倒入一樣多的硬水 → 6 試管 2 滴 4 滴肥皂水、搖（混濁、皂垢沉澱、泡沫很少）
     → 7 試管 3 滴 4 滴合成清潔劑、搖（澄清、泡沫很多、沒有沉澱）→ 8 並排比較＋結論
   右側常駐放大鏡 O4.loupe：隨選到的試管切換（點試管或按「看試管 1／2／3」）。
   【示意／簡化（黃區，需老師確認）】
     ① 放大鏡內分子的數量、大小與位置皆為示意：小蝌蚪（頭＝親水端、尾＝親油端）不標碳數、尾巴長度一致；
        一個微胞只畫 8～12 條蝌蚪；Ca²⁺、Mg²⁺ 畫得比蝌蚪的頭大，只為了看得清楚。
     ② 蝌蚪頭的顏色是本檔自訂的區分：肥皂＝青色頭、合成清潔劑＝粉紅頭（兩者親水端都帶負電，畫「－」號）。
        試管 1 的「清潔劑」與試管 3 的「合成清潔劑」是同一瓶（洗碗精），所以都畫粉紅頭。
     ③ 試管 3 裡其實沒有油，放大鏡畫出「一顆油滴被清潔劑包住」是示意（若有油污，清潔劑照常包起來）；
        試管 2 的放大鏡只畫 Ca²⁺、Mg²⁺ 抓住肥皂分子的頭（脂肪酸鈣、鎂沉澱），不另外畫油滴。
     ④ 滴數：舊版試管 1 只寫「幾滴」，本檔油與清潔劑各滴 3 滴；試管 2、3 依舊版各滴 4 滴。
     ⑤ 時間是壓縮的：搖晃約 2 秒、靜置約 2～3 秒；沉澱、泡沫、乳白色的變化速度都比真實快。
     ⑥ 硬水以清澈的液體表示（舊版同）；硬水燒杯與試管的容量比例為示意，只保證試管 2、3 倒入一樣多。
     ⑦ 試管 2 的泡沫只畫幾顆小氣泡、試管 3 畫滿一層泡沫，是「很少」與「很多」的示意，並非實際氣泡數。
     ⑧ 塞子、試管夾為示意器材；塞子平時放在桌面左側，用時自己移到管口（不畫手）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof O4Lab === 'undefined' || typeof O4 === 'undefined' || typeof W5 === 'undefined') return;
  const T = O4Lab.T, COL = O4Lab.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;

  /* ── 幾何常數（畫布 960×540） ── */
  const BENCH = 452;
  const TOP0 = 280, TR = 16, LIQ = 78, OILH = 10;        /* 試管口 y、外半徑、水柱高、浮油層厚 */
  const BOT_IN = TOP0 + 80 + 77.8;                       /* 管內底部（世界 y） */
  const TUBE_X = [145, 265, 385];
  const VIAL_X = [490, 590, 690];                        /* 沙拉油、清潔劑、肥皂水 */
  const VIALS = [
    { id: 'oil', zh: '沙拉油', en: 'Salad oil', liq: 'rgba(255,205,70,0.60)', rim: '#ffd166', row: 484 },
    { id: 'det', zh: '清潔劑', en: 'Detergent', liq: 'rgba(130,230,165,0.55)', rim: '#33cc99', row: 510 },
    { id: 'soap', zh: '肥皂水', en: 'Soap water', liq: 'rgba(225,222,255,0.52)', rim: '#c4b5fd', row: 484 }
  ];
  const DROP_COL = { oil: 'rgba(255,205,70,0.96)', det: 'rgba(130,232,165,0.94)', soap: 'rgba(226,224,255,0.94)' };
  const REST = { x: 62, y: BENCH - 1 };                  /* 塞子平時放的位置（底邊中心） */
  const LX = 836, LY = 262, LR = 100;                    /* 放大鏡 */
  const FROM0 = { x: 108, y: 196, ang: 0.2 };
  const WATER_C = [150, 208, 238, 0.40], MILK_C = [250, 250, 243, 0.95], SCUM_C = [247, 247, 240, 0.93];
  const scratch = document.createElement('canvas').getContext('2d');

  const HEAD = { soap: { c: '#4dd2ff', rim: '#13506a' }, det: { c: '#f472b6', rim: '#6b1d44' } };
  const ION = { Ca: { c: '#8fd8ff', rim: '#2a6a8a' }, Mg: { c: '#c4b5fd', rim: '#4b3b8c' } };

  /* ── 放大鏡內的位置表（相對放大鏡中心；示意） ── */
  const WPOS = [];                                     /* 水分子 */
  (function () {
    let tries = 0;
    while (WPOS.length < 14 && tries++ < 800) {
      const a = hash(tries * 1.7) * TAU, rr = Math.sqrt(hash(tries * 2.9 + 3)) * 84;
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      if (WPOS.some(p => Math.hypot(p[0] - x, p[1] - y) < 34)) continue;
      WPOS.push([x, y]);
    }
  })();
  const FREE = [];                                     /* 自由漂浮的蝌蚪 [x, y, 角度] */
  (function () {
    let tries = 0;
    while (FREE.length < 24 && tries++ < 3000) {
      const a = hash(tries * 3.1 + 1) * TAU, rr = Math.sqrt(hash(tries * 5.3 + 2)) * 76;
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      if (tries < 2400 && FREE.some(p => Math.hypot(p[0] - x, p[1] - y) < 24)) continue;
      FREE.push([x, y, hash(tries * 7.7 + 5) * TAU]);
    }
  })();
  const MIC1 = [[-41, -26, 22], [41, -26, 22], [0, 46, 22]];   /* 試管 1 三個微胞：x, y, 油滴半徑 */
  const DROPS = [];                                    /* 分散的小油滴 [x, y, r] */
  (function () {
    let tries = 0;
    while (DROPS.length < 12 && tries++ < 800) {
      const a = hash(tries * 4.3 + 9) * TAU, rr = Math.sqrt(hash(tries * 6.1 + 4)) * 78;
      const r = 5 + hash(tries * 8.9 + 1) * 8, x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      if (DROPS.some(p => Math.hypot(p[0] - x, p[1] - y) < p[2] + r + 6)) continue;
      DROPS.push([x, y, r]);
    }
  })();
  const IONS2 = [{ el: 'Ca', hx: -44, hy: -36 }, { el: 'Mg', hx: 42, hy: -40 }, { el: 'Mg', hx: -44, hy: 24 }, { el: 'Ca', hx: 46, hy: 20 }];
  const SED2 = [[-38, -6], [38, -6], [-20, 44], [24, 48]];   /* 沉澱時四個複合物的中心 */

  /* ── 初始狀態 ── */
  function init() {
    const S = {
      phase: 0,        /* 0 初始 1 戴好護目鏡 2 油水分兩層 3 乳白色（待猜） 4 已猜 5 已倒硬水 6 試管 2 完成 7 試管 3 完成 8 已並排比較 */
      guess: '', view: 0, gog: 0, gogPulse: 0,
      lvl: [1, 0, 0], extra: [0, 0, 0],
      oilAmt: 0, disp: 0, milk: 0, det: 0, mic: 0,
      soap2: 0, cloud2: 0, sed2: 0, bind2: 0, foam2: 0,
      det3: 0, mic3: 0, foam3: 0,
      tb: [0, 1, 2].map(() => ({ clamp: 0, lift: 0, shake: 0 })),
      stp: { idx: 0, a: 0, d: 0 },
      dr: { a: 0, x: VIAL_X[0], y: 330, sq: 0, fill: 0, kind: 'oil', hang: 0, idx: 0 },
      fall: { on: false, x: 0, y: 0 }, splash: { k: 0, x: 0, y: 0 },
      rodK: [0, 0], rodOut: 0, bkA: 0, pr: { idx: 1, app: 0, pour: 0, from: FROM0 },
      note: { idx: 0, a: 0, k: 0 },
      cmpK: 0, tt: 0, seq: O4Lab.Seq()
    };
    S.reset = () => {
      const n = init();
      Object.keys(n).forEach(k => { if (k !== 'reset') S[k] = n[k]; });
    };
    return S;
  }

  /* ── 幾何輔助 ── */
  const mixc = (a, b, k) => 'rgba(' + [0, 1, 2, 3].map(i => lerp(a[i], b[i], k).toFixed(i < 3 ? 0 : 3)).join(',') + ')';
  const angLerp = (a0, a1, e) => { const d = ((a1 - a0 + Math.PI) % TAU + TAU) % TAU - Math.PI; return a0 + d * e; };
  const rodOf = i => { const x = TUBE_X[i]; return { tx: x - 9.7, ty: 212, bx: x + 8, by: 424 }; };
  const tubeH = (S, i) => S.lvl[i] * LIQ + S.extra[i] + (i === 0 ? OILH * S.oilAmt : 0);
  const surfWorld = (S, i) => BOT_IN - tubeH(S, i);
  const surfWater = (S, i) => BOT_IN - (S.lvl[i] * LIQ + S.extra[i]);

  function tubePos(S, i) {
    const tb = S.tb[i];
    let x = TUBE_X[i], top = TOP0 - tb.lift * 26;
    const sh = tb.shake;
    x += Math.sin(S.tt * 27 + i) * 9 * sh;
    top -= Math.abs(Math.sin(S.tt * 27 + i * 2)) * 7 * sh;
    return { x, top, ang: Math.sin(S.tt * 27 + i + 1.2) * 0.17 * sh };
  }
  function pourOpts(S, i, a, t) {
    const f0 = 0.5 - 0.25 * (i - 1);
    return {
      rod: rodOf(i), uLip: 0.16, kind: 'beaker', R: 28, H: 80,
      fill0: f0, fill1: f0 - 0.25, approachP: S.pr.app, pourP: S.pr.pour, a,
      from: S.pr.from,
      colTop: 'rgba(196,230,248,0.86)', col: 'rgba(160,210,240,0.78)', meniscusCol: 'rgba(236,250,255,0.72)',
      surfY: surfWater(S, i), t
    };
  }
  function poseAfter(S, i) {
    const o = pourOpts(S, i, 1, 0);
    o.approachP = 1; o.pourP = 1; o.from = null;
    const r = O4.pourAlongRod(scratch, o);
    return { x: r.ox, y: r.oy, ang: r.ang };
  }
  function stopPose(S) {
    const s = S.stp, p = tubePos(S, s.idx);
    const mx = p.x + 80 * Math.sin(p.ang), my = p.top + 80 - 80 * Math.cos(p.ang);
    const hv = { x: p.x, y: p.top - 52 };
    if (s.d > 0.001) {
      const e = ease(s.d);
      return { x: lerp(hv.x, mx, e), y: lerp(hv.y, my, e), ang: p.ang * e };
    }
    const e = ease(s.a);
    return { x: lerp(REST.x, hv.x, e), y: lerp(REST.y - 9, hv.y, e) - Math.sin(e * Math.PI) * 46, ang: 0 };
  }

  /* ── 器材：滴管、試管、試管夾、塞子、試管架、試劑瓶 ── */
  function dropper(c, x, y, o) {
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const sq = clamp01(o.sq || 0), fl = clamp01(o.fill || 0), liq = o.liq || 'rgba(215,238,130,0.85)';
    const tubeTop = y - 112, neckY = y - 30;
    const glass = () => {
      c.beginPath();
      c.moveTo(x - 2.4, y); c.lineTo(x - 8, neckY); c.lineTo(x - 8, tubeTop);
      c.lineTo(x + 8, tubeTop); c.lineTo(x + 8, neckY); c.lineTo(x + 2.4, y); c.closePath();
    };
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(200,235,248,0.16)'; glass(); c.fill();
    if (fl > 0.01) {
      c.save(); glass(); c.clip();
      const ly = lerp(y, tubeTop, fl);
      c.fillStyle = liq; c.fillRect(x - 10, ly, 20, y - ly + 1);
      c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(x - 8, ly, 16, 1.6);
      c.restore();
    }
    c.lineWidth = 2.4; c.strokeStyle = 'rgba(225,246,255,0.9)'; c.lineJoin = 'round'; glass(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.42)'; c.fillRect(x - 5.5, tubeTop + 6, 2.2, neckY - tubeTop - 10);
    const bw = 14 * (1 + 0.28 * sq), bh = 28 * (1 - 0.32 * sq), by = tubeTop - 6 - bh;
    c.fillStyle = '#7a2a24'; W5.rr(c, x - 11, tubeTop - 8, 22, 10, 3); c.fill();
    const g = c.createLinearGradient(x - bw, 0, x + bw, 0);
    g.addColorStop(0, '#a8352c'); g.addColorStop(0.4, '#e25c4e'); g.addColorStop(1, '#8a2a22');
    c.fillStyle = g; c.strokeStyle = '#4a1410'; c.lineWidth = 1.8;
    c.beginPath(); c.ellipse(x, by + bh * 0.55, bw, bh * 0.62, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.beginPath(); c.ellipse(x - bw * 0.4, by + bh * 0.4, bw * 0.22, bh * 0.25, -0.3, 0, TAU); c.fill();
    const h = clamp01(o.hang || 0);
    if (h > 0.02) {
      const r = 4.8 * h;
      c.fillStyle = liq;
      c.beginPath(); c.arc(x, y + r * 0.9 + 1, r, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.7)';
      c.beginPath(); c.arc(x - r * 0.3, y + r * 0.6, r * 0.28, 0, TAU); c.fill();
    }
    c.restore();
  }

  function tubePath(c, R) {                            /* 本地座標：中心為樞紐，管口 y=-80、管底 y=+80 */
    c.beginPath();
    c.moveTo(-R, -80); c.lineTo(-R, 80 - R);
    c.arc(0, 80 - R, R, Math.PI, 0, true);
    c.lineTo(R, -80);
  }

  function tubeClamp(c, a) {                           /* 木製試管夾（掛在試管上，把手朝右上；不畫手） */
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a); c.lineCap = 'round'; c.lineJoin = 'round';
    const wood = '#b58355', ink = '#3a2514';
    c.strokeStyle = ink; c.lineWidth = 11;
    c.beginPath(); c.moveTo(14, -30); c.lineTo(86, -68); c.stroke();
    c.beginPath(); c.moveTo(14, -22); c.lineTo(80, -48); c.stroke();
    c.strokeStyle = wood; c.lineWidth = 7;
    c.beginPath(); c.moveTo(14, -30); c.lineTo(86, -68); c.stroke();
    c.beginPath(); c.moveTo(14, -22); c.lineTo(80, -48); c.stroke();
    c.fillStyle = wood; c.strokeStyle = ink; c.lineWidth = 2.4;
    W5.rr(c, -21, -36, 42, 17, 5); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(58,37,20,0.55)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(-14, -27.5); c.lineTo(14, -27.5); c.stroke();
    c.restore();
  }

  function drawStopper(c, x, y, ang) {                 /* 橡皮塞：原點在管口中心，下緣伸進管內 */
    c.save(); c.translate(x, y); c.rotate(ang);
    const g = c.createLinearGradient(-15, 0, 15, 0);
    g.addColorStop(0, '#a85a46'); g.addColorStop(0.45, '#d98468'); g.addColorStop(1, '#8a4636');
    c.fillStyle = g; c.strokeStyle = '#3a2514'; c.lineWidth = 2.2; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-15, -16); c.lineTo(15, -16); c.lineTo(11, 8); c.lineTo(-11, 8); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.32)'; c.fillRect(-11, -13, 3, 17);
    c.restore();
  }

  function bubbles(c, ys, n, rows, seed) {              /* 泡沫：一層層疊在液面上 */
    c.save();
    for (let r = 0; r < rows; r++) for (let q = 0; q < 5; q++) {
      const idx = r * 5 + q;
      if (idx >= n) continue;
      const hx = hash(seed + idx * 3), hy = hash(seed + idx * 3 + 1), hr = hash(seed + idx * 3 + 2);
      const x = -9 + q * 4.6 + (r % 2) * 2.2 + (hx - 0.5) * 1.6, y = ys - 3.2 - r * 6.2 + (hy - 0.5) * 1.4, rad = 3.3 + hr * 1.7;
      c.fillStyle = 'rgba(255,255,255,0.20)'; c.strokeStyle = 'rgba(240,252,255,0.9)'; c.lineWidth = 1.3;
      c.beginPath(); c.arc(x, y, rad, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.65)'; c.beginPath(); c.arc(x - rad * 0.35, y - rad * 0.35, rad * 0.25, 0, TAU); c.fill();
    }
    c.restore();
  }

  function drawTube(c, S, i, t) {
    const p = tubePos(S, i), h = tubeH(S, i), sh = S.tb[i].shake;
    c.save(); c.translate(p.x, p.top + 80); c.rotate(p.ang);
    if (S.view === i && S.phase >= 1) {                 /* 目前放大鏡看的那支：青色光暈 */
      c.save(); c.lineJoin = 'round';
      c.strokeStyle = 'rgba(77,210,255,0.28)'; c.lineWidth = 9; tubePath(c, TR + 2); c.stroke();
      c.strokeStyle = 'rgba(77,210,255,0.85)'; c.lineWidth = 2.4; c.setLineDash([7, 5]); tubePath(c, TR + 5); c.stroke();
      c.restore();
    }
    c.fillStyle = 'rgba(190,228,244,0.10)'; tubePath(c, TR); c.closePath(); c.fill();

    if (h > 0.6) {
      const ys = 77.8 - h;
      c.save(); tubePath(c, TR - 2.2); c.clip(); c.rotate(-p.ang);
      let surfCol = 'rgba(225,246,255,0.8)';
      if (i === 0) {
        const milk = S.milk, oilTot = OILH * S.oilAmt, band = oilTot * (1 - S.disp);
        c.fillStyle = mixc(WATER_C, MILK_C, milk); c.fillRect(-30, ys, 60, 120);
        if (band > 0.4) {
          c.fillStyle = 'rgba(255,203,66,0.93)'; c.fillRect(-30, ys, 60, band);
          c.fillStyle = 'rgba(255,238,175,0.85)'; c.fillRect(-30, ys, 60, 1.6);
          surfCol = 'rgba(255,240,190,0.9)';
        }
        const da = S.oilAmt * clamp01(S.disp * 1.3) * (1 - 0.88 * milk);
        if (da > 0.02) {
          c.fillStyle = 'rgba(255,205,70,' + (0.95 * da).toFixed(3) + ')';
          for (let k = 0; k < 22; k++) {
            const x0 = (hash(k * 3 + 1) - 0.5) * 22, y0 = ys + 5 + hash(k * 3 + 2) * Math.max(8, h - 14);
            const x = x0 + Math.sin(t * 9 + k * 1.7) * 4 * sh, y = lerp(ys + 1.5, y0, ease(S.disp)) + Math.cos(t * 8 + k) * 3 * sh;
            c.beginPath(); c.arc(x, y, 1.5 + hash(k * 3 + 3) * 1.7, 0, TAU); c.fill();
          }
        }
        if (milk > 0.5) {
          c.fillStyle = 'rgba(255,255,255,0.42)';
          for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(Math.sin(t * 0.7 + k * 2.3) * 7, ys + 10 + ((t * 6 + k * 21) % Math.max(10, h - 14)), 1.5, 0, TAU); c.fill(); }
        }
      } else {
        const cl = i === 1 ? S.cloud2 : 0;
        c.fillStyle = mixc(WATER_C, SCUM_C, cl); c.fillRect(-30, ys, 60, 120);
        if (i === 1 && S.sed2 > 0.01) {
          const th = 11 * S.sed2;
          if (S.sed2 < 0.99 && cl > 0.3) {                /* 慢慢沉下去的小顆粒 */
            c.fillStyle = 'rgba(255,255,250,0.95)';
            for (let k = 0; k < 14; k++) {
              const x = (hash(k * 3 + 11) - 0.5) * 21, yA = ys + 4 + hash(k * 3 + 12) * Math.max(8, h - 14), yB = 77.8 - th - 2 - hash(k * 3 + 13) * 3;
              c.beginPath(); c.arc(x, lerp(yA, yB, ease(S.sed2 * 1.25 - hash(k * 3 + 14) * 0.25)), 1.9, 0, TAU); c.fill();
            }
          }
          c.fillStyle = 'rgba(253,253,247,0.99)'; c.strokeStyle = 'rgba(190,197,186,0.9)'; c.lineWidth = 1.2;
          c.beginPath(); c.moveTo(-30, 80);
          for (let x = -16; x <= 16; x += 2) c.lineTo(x, 77.8 - th + Math.sin(x * 0.9) * 1.3 * S.sed2);
          c.lineTo(30, 80); c.closePath(); c.fill(); c.stroke();
          c.fillStyle = 'rgba(205,210,198,0.45)';
          [[-8, 5], [4, 7.5], [-2, 3.2], [9, 4.5]].forEach(q => { c.beginPath(); c.arc(q[0], 77.8 - q[1] * S.sed2, 1.7, 0, TAU); c.fill(); });
        }
        if (i === 1 && S.foam2 > 0.02) bubbles(c, ys, Math.round(3 * S.foam2), 1, 31);
        if (i === 2 && S.foam3 > 0.02) bubbles(c, ys, Math.round(30 * S.foam3), 6, 47);
      }
      /* 水平液面 */
      c.fillStyle = surfCol; c.globalAlpha *= 0.6;
      c.beginPath(); c.ellipse(0, ys, 12, 2.6, 0, 0, TAU); c.fill();
      c.globalAlpha = 1; c.strokeStyle = surfCol; c.lineWidth = 1.5;
      c.beginPath(); c.ellipse(0, ys, 12, 2.6, 0, 0, TAU); c.stroke();
      c.restore();
    }
    /* 玻璃外框 */
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = 'rgba(225,246,255,0.9)'; c.lineWidth = 2.5; tubePath(c, TR); c.stroke();
    c.beginPath(); c.ellipse(0, -80, TR + 1.5, 3.6, 0, 0, TAU); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.26)'; W5.rr(c, -TR + 4, -70, 2.8, 118, 1.4); c.fill();
    c.restore();
  }

  function drawTubeTop(c, S, i) {                      /* 貼紙 1／2／3 與試管夾（塞子畫完才畫，字不會被擋住） */
    const p = tubePos(S, i);
    c.save(); c.translate(p.x, p.top + 80); c.rotate(p.ang);
    c.fillStyle = '#f6f3ea'; W5.rr(c, -14, -62, 28, 28, 6); c.fill();
    c.strokeStyle = '#6d7a74'; c.lineWidth = 1.4; W5.rr(c, -14, -62, 28, 28, 6); c.stroke();
    c.font = W5.font(22, true); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#0d201a'; c.fillText(String(i + 1), 0, -47.5);
    tubeClamp(c, S.tb[i].clamp);
    c.restore();
  }

  function drawRack(c) {
    const x0 = 100, x1 = 430;
    c.save();
    const wood = '#5f8a79', dark = '#2c4a3e';
    c.fillStyle = wood; c.strokeStyle = dark; c.lineWidth = 2.2;
    W5.rr(c, x0, 440, x1 - x0, 12, 4); c.fill(); c.stroke();
    W5.rr(c, x0, 372, 12, 70, 3); c.fill(); c.stroke();
    W5.rr(c, x1 - 12, 372, 12, 70, 3); c.fill(); c.stroke();
    W5.rr(c, x0, 370, x1 - x0, 16, 4); c.fill(); c.stroke();
    c.fillStyle = 'rgba(11,26,21,0.72)';
    TUBE_X.forEach(x => { c.beginPath(); c.ellipse(x, 378, 19, 4.6, 0, 0, TAU); c.fill(); });
    c.restore();
  }

  function drawVial(c, x, v) {
    const w = 78, h = 74, top = BENCH - h;
    c.save();
    const body = () => {
      c.beginPath();
      c.moveTo(x - 18, top); c.lineTo(x - 18, top + 14); c.lineTo(x - w / 2, top + 24);
      c.lineTo(x - w / 2, BENCH - 8); c.arcTo(x - w / 2, BENCH, x - w / 2 + 8, BENCH, 8);
      c.lineTo(x + w / 2 - 8, BENCH); c.arcTo(x + w / 2, BENCH, x + w / 2, BENCH - 8, 8);
      c.lineTo(x + w / 2, top + 24); c.lineTo(x + 18, top + 14); c.lineTo(x + 18, top);
    };
    c.fillStyle = 'rgba(190,228,244,0.10)'; body(); c.closePath(); c.fill();
    c.save(); body(); c.closePath(); c.clip();
    c.fillStyle = v.liq; c.fillRect(x - w / 2, top + 30, w, h);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x - w / 2, top + 30, w, 1.8);
    c.restore();
    c.strokeStyle = 'rgba(225,246,255,0.9)'; c.lineWidth = 2.5; c.lineJoin = 'round'; body(); c.stroke();
    c.fillStyle = '#f6f3ea'; W5.rr(c, x - 35, top + 40, 70, 22, 6); c.fill();
    c.fillStyle = v.rim; W5.rr(c, x - 29, top + 47, 58, 8, 4); c.fill();
    c.restore();
  }

  /* ── 放大鏡內的零件：小蝌蚪、離子 ── */
  function tadpole(cc, x, y, ang, kind, a, t, k, L, hr) {   /* 頭在 (x,y)，尾巴朝 ang 方向延伸 */
    if (a <= 0.02) return;
    L = L || 26; hr = hr || 7;
    cc.save(); cc.globalAlpha *= Math.min(1, a); cc.lineJoin = 'round'; cc.lineCap = 'round';
    const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx, pts = [];
    for (let q = 0; q <= 5; q++) {
      const along = 3 + q * (L - 3) / 5, w = ((q % 2) ? -2.2 : 2.2) + Math.sin(t * 2.4 + q * 0.9 + k) * 1.2;
      pts.push([x + dx * along + nx * w, y + dy * along + ny * w]);
    }
    const path = () => { cc.beginPath(); pts.forEach((p, i) => i ? cc.lineTo(p[0], p[1]) : cc.moveTo(p[0], p[1])); };
    cc.strokeStyle = 'rgba(11,26,21,0.88)'; cc.lineWidth = 4.8; path(); cc.stroke();
    cc.strokeStyle = '#fff1b8'; cc.lineWidth = 2.4; path(); cc.stroke();
    const H = HEAD[kind];
    W5.ball(cc, x, y, hr, H.c);
    cc.lineWidth = 1.6; cc.strokeStyle = H.rim; cc.beginPath(); cc.arc(x, y, hr, 0, TAU); cc.stroke();
    cc.strokeStyle = '#0b3550'; cc.lineWidth = 2; cc.beginPath(); cc.moveTo(x - hr * 0.45, y); cc.lineTo(x + hr * 0.45, y); cc.stroke();
    cc.restore();
  }
  function ion(cc, x, y, el, a) {
    if (a <= 0.02) return;
    const I = ION[el];
    cc.save(); cc.globalAlpha *= Math.min(1, a);
    W5.glow(cc, x, y, 24, I.c, 0.35);
    W5.ball(cc, x, y, 15, I.c);
    cc.lineWidth = 1.8; cc.strokeStyle = I.rim; cc.beginPath(); cc.arc(x, y, 15, 0, TAU); cc.stroke();
    O4.T(cc, 1, el, x - 1, y + 0.5, O4.INK, 16, 'center', true);
    O4.T(cc, 1, '2+', x + (x >= 0 ? -17 : 17), y - 14, I.c, 16, 'center', true);
    cc.restore();
  }
  function oilDrop(cc, x, y, r, a) {
    if (a <= 0.02 || r < 1) return;
    cc.save(); cc.globalAlpha *= Math.min(1, a);
    const g = cc.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, '#f3a83a'); g.addColorStop(1, '#bf6e14');
    cc.fillStyle = g; cc.beginPath(); cc.arc(x, y, r, 0, TAU); cc.fill();
    cc.lineWidth = 2; cc.strokeStyle = '#6a3a0a'; cc.stroke();
    cc.fillStyle = 'rgba(255,240,200,0.5)'; cc.beginPath(); cc.arc(x - r * 0.38, y - r * 0.42, r * 0.2, 0, TAU); cc.fill();
    cc.restore();
  }
  function water(cc, k, t, a) {
    const p = WPOS[k];
    O4.water(cc, p[0] + Math.sin(t * 0.8 + k * 1.9) * 4, p[1] + Math.cos(t * 0.7 + k * 1.3) * 4, 7.5, t * 0.5 + k * 1.7, { a });
  }

  /* ── 放大鏡畫面（依選到的試管） ── */
  function paintLoupe(cc, S, idx, t) {
    cc.save(); cc.translate(LX, LY);
    if (idx === 0) loupe1(cc, S, t); else if (idx === 1) loupe2(cc, S, t); else loupe3(cc, S, t);
    cc.restore();
  }

  function loupe1(cc, S, t) {
    const oil = S.oilAmt, disp = S.disp, mic = ease(S.mic), det = S.det, sw = S.tb[0].shake;
    const lay = oil > 0.02 ? (1 - disp) : 0;
    /* 水分子（在油層裡、微胞旁會淡出） */
    for (let k = 0; k < WPOS.length; k++) {
      const p = WPOS[k];
      let a = 0.92;
      if (p[1] < -40) a *= 1 - lay;
      if (mic > 0.01) MIC1.forEach(m => { a *= 1 - mic * clamp01((60 - Math.hypot(p[0] - m[0], p[1] - m[1])) / 22); });
      water(cc, k, t, a);
    }
    /* 浮在上面的油層 */
    if (lay > 0.02) {
      const a = lay * clamp01(oil * 1.5);
      cc.save(); cc.globalAlpha = a;
      cc.fillStyle = 'rgba(255,196,60,0.30)'; cc.beginPath(); cc.moveTo(-LR, -LR);
      for (let x = -LR; x <= LR; x += 8) cc.lineTo(x, -40 + Math.sin(x * 0.06 + t * 1.6) * 2.6);
      cc.lineTo(LR, -LR); cc.closePath(); cc.fill();
      cc.setLineDash([6, 5]); cc.strokeStyle = 'rgba(255,228,160,0.95)'; cc.lineWidth = 2.2; cc.beginPath();
      for (let x = -LR; x <= LR; x += 8) { const y = -40 + Math.sin(x * 0.06 + t * 1.6) * 2.6; x === -LR ? cc.moveTo(x, y) : cc.lineTo(x, y); }
      cc.stroke(); cc.setLineDash([]);
      [[-30, -78], [24, -80], [-62, -58], [4, -60], [56, -56]].forEach((q, k) => {
        const pts = [];
        for (let s = 0; s <= 6; s++) pts.push([q[0] - 17 + s * 5.7, q[1] + ((s % 2) ? -3.4 : 3.4) + Math.sin(t * 2 + s + k) * 1.2]);
        const path = () => { cc.beginPath(); pts.forEach((p, i) => i ? cc.lineTo(p[0], p[1]) : cc.moveTo(p[0], p[1])); };
        cc.lineCap = 'round'; cc.lineJoin = 'round';
        cc.strokeStyle = 'rgba(11,26,21,0.85)'; cc.lineWidth = 5.6; path(); cc.stroke();
        cc.strokeStyle = '#ffd166'; cc.lineWidth = 3; path(); cc.stroke();
      });
      cc.restore();
      O4.T(cc, a, T('油', 'Oil'), -52, -92, '#ffd166', 16, 'center', false, 60);
      O4.T(cc, a, T('水', 'Water'), 0, 86, '#9cd8ff', 16, 'center', false, 80);
    }
    /* 搖出來的小油滴 */
    const dA = oil * clamp01(disp * 1.3) * (1 - mic);
    if (dA > 0.02) DROPS.forEach((d, k) => {
      const x = d[0] + Math.sin(t * 8 + k * 1.7) * 9 * sw, y = lerp(-72 + (k % 3) * 8, d[1], ease(disp)) + Math.cos(t * 7 + k) * 7 * sw;
      oilDrop(cc, x, y, d[2], dA);
    });
    /* 微胞中的油滴 */
    const mA = oil * mic;
    if (mA > 0.02) MIC1.forEach((m, k) => oilDrop(cc, m[0] + Math.sin(t * 0.9 + k * 2) * 2, m[1] + Math.cos(t * 0.8 + k * 2) * 2, m[2], mA));
    /* 清潔劑小蝌蚪：先自由漂浮，搖一搖後鑽進油滴、頭朝外 */
    for (let k = 0; k < 24; k++) {
      const a = clamp01(det * 24 - k);
      if (a <= 0.02) continue;
      const m = MIC1[Math.floor(k / 8)], th = (k % 8) / 8 * TAU + Math.floor(k / 8) * 0.4 + Math.sin(t * 0.9 + k) * 0.05 * mic;
      const hx = m[0] + Math.cos(th) * (m[2] + 11), hy = m[1] + Math.sin(th) * (m[2] + 11);
      const fx = FREE[k][0] + Math.sin(t * 0.9 + k * 1.7) * 8, fy = FREE[k][1] + Math.cos(t * 0.8 + k * 1.3) * 8 - (1 - a) * 40;
      const fa = FREE[k][2] + t * 0.5 * (k % 2 ? 1 : -1);
      tadpole(cc, lerp(fx, hx, mic), lerp(fy, hy, mic), angLerp(fa, th + Math.PI, mic), 'det', a, t, k, 22, 6.5);
    }
  }

  function loupe2(cc, S, t) {
    const lv = S.lvl[1];
    const bind = ease(S.bind2), sed = ease(S.sed2), sw = S.tb[1].shake;
    for (let k = 0; k < WPOS.length; k++) water(cc, k, t, 0.6 * clamp01(lv * 1.6));
    const centers = IONS2.map((n, j) => {
      const hx = n.hx + Math.sin(t * 0.9 + j * 2) * 5 * (1 - bind), hy = n.hy + Math.cos(t * 0.8 + j * 1.5) * 5 * (1 - bind);
      return [lerp(hx, SED2[j][0], sed), lerp(hy, SED2[j][1], sed)];
    });
    /* 肥皂小蝌蚪：先自由漂浮，再被 Ca²⁺／Mg²⁺ 抓住兩條的頭 */
    for (let k = 0; k < 8; k++) {
      const a = clamp01(S.soap2 * 8 - k);
      if (a <= 0.02) continue;
      const j = k >> 1, side = k % 2 ? 1 : -1, c0 = centers[j];
      const hx = c0[0] + side * 12, hy = c0[1] + 13, ta = side < 0 ? Math.atan2(0.89, -0.45) : Math.atan2(0.89, 0.45);
      const f = FREE[k], fx = f[0] + Math.sin(t * 0.9 + k * 1.7) * 8 + Math.sin(t * 9 + k) * 6 * sw, fy = f[1] + Math.cos(t * 0.8 + k * 1.3) * 8 - (1 - a) * 40;
      const fa = f[2] + t * 0.5 * (k % 2 ? 1 : -1);
      const x = lerp(fx, hx, bind), y = lerp(fy, hy, bind);
      if (bind > 0.5) {                                  /* 離子抓住頭的虛線 */
        cc.save(); cc.globalAlpha = clamp01((bind - 0.5) * 2); cc.setLineDash([3, 3]); cc.strokeStyle = '#f6f3ea'; cc.lineWidth = 2;
        cc.beginPath(); cc.moveTo(c0[0], c0[1]); cc.lineTo(x, y); cc.stroke(); cc.restore();
      }
      tadpole(cc, x, y, angLerp(fa, ta, bind), 'soap', a, t, k, 22, 6.5);
    }
    IONS2.forEach((n, j) => ion(cc, centers[j][0] + Math.sin(t * 9 + j) * 5 * sw, centers[j][1] + Math.cos(t * 8 + j) * 4 * sw, n.el, lv));
    if (sed > 0.5 && S.soap2 > 0.5) {                    /* 沉澱圈起來 */
      cc.save(); cc.globalAlpha = clamp01((sed - 0.5) * 2); cc.setLineDash([6, 5]); cc.strokeStyle = 'rgba(246,243,234,0.8)'; cc.lineWidth = 2.2;
      cc.beginPath(); cc.ellipse(0, 22, 72, 64, 0, 0, TAU); cc.stroke(); cc.restore();
      O4.T(cc, clamp01((sed - 0.5) * 2), T('皂垢', 'Scum'), 0, -56, '#f6f3ea', 16, 'center', false, 80);
    }
  }

  function loupe3(cc, S, t) {
    const lv = S.lvl[2], mic = ease(S.mic3), det = S.det3, sw = S.tb[2].shake;
    for (let k = 0; k < WPOS.length; k++) {
      const p = WPOS[k];
      water(cc, k, t, 0.6 * clamp01(lv * 1.6) * (1 - mic * clamp01((62 - Math.hypot(p[0], p[1])) / 20)));
    }
    if (mic > 0.02) oilDrop(cc, Math.sin(t * 0.9) * 2, Math.cos(t * 0.8) * 2, 28, mic);
    for (let k = 0; k < 12; k++) {
      const a = clamp01(det * 12 - k);
      if (a <= 0.02) continue;
      const th = k / 12 * TAU + Math.sin(t * 0.9) * 0.05 * mic;
      const hx = Math.cos(th) * 39, hy = Math.sin(th) * 39;
      const f = FREE[k], fx = f[0] + Math.sin(t * 0.9 + k * 1.7) * 8 + Math.sin(t * 9 + k) * 6 * sw, fy = f[1] + Math.cos(t * 0.8 + k * 1.3) * 8 - (1 - a) * 40;
      const fa = f[2] + t * 0.5 * (k % 2 ? 1 : -1);
      tadpole(cc, lerp(fx, hx, mic), lerp(fy, hy, mic), angLerp(fa, th + Math.PI, mic), 'det', a, t, k, 24, 7);
    }
    /* Ca²⁺、Mg²⁺：靠近，卻不結合（中間畫 ✕） */
    ['Ca', 'Mg', 'Ca', 'Mg'].forEach((el, j) => {
      const an = Math.PI / 4 + j * Math.PI / 2 + Math.sin(t * 0.4 + j) * 0.12, rr = 76 + Math.sin(t * 1.1 + j * 1.7) * 4;
      ion(cc, Math.cos(an) * rr + Math.sin(t * 9 + j) * 5 * sw, Math.sin(an) * rr + Math.cos(t * 8 + j) * 4 * sw, el, lv);
      if (S.det3 > 0.5 && mic > 0.6) O4.T(cc, mic * (0.6 + 0.4 * Math.sin(t * 2.4 + j)), '✕', Math.cos(an) * 56, Math.sin(an) * 56, COL.coral, 16, 'center', false);
    });
  }

  /* ── 放大鏡文字 ── */
  function loupeTexts(S) {
    const i = S.view;
    if (i === 0) {
      if (S.mic > 0.88) return [T('微胞：尾朝內、頭朝外', 'Micelles: tails in'), T('粉紅頭＝清潔劑', 'Pink = detergent'), COL.green, '#f472b6'];
      if (S.det > 0.02) return [T('清潔劑包住油滴中…', 'Wrapping the oil…'), T('粉紅頭＝清潔劑', 'Pink = detergent'), COL.teal, '#f472b6'];
      if (S.oilAmt > 0.02 && S.disp > 0.5) return [T('搖一搖：油散成小油滴', 'Shaken: tiny oil drops'), T('黃色圓球＝油滴', 'Yellow = oil drop'), COL.yellow, '#ffd166'];
      if (S.oilAmt > 0.5) return [T('油在上、水在下', 'Oil on top, water below'), T('水分子＋油分子', 'Water + oil'), COL.yellow, COL.white];
      return [T('只有水分子', 'Only water molecules'), T('水分子 H₂O', 'Water: H₂O'), COL.teal, COL.white];
    }
    if (S.lvl[i] < 0.5) return [T('先倒入硬水', 'Pour hard water first'), T('試管 ' + (i + 1) + ' 還是空的', 'Tube ' + (i + 1) + ' is empty'), COL.dim, COL.dim];
    if (i === 1) {
      if (S.sed2 > 0.55) return [T('結成沉澱：皂垢', 'Scum settles down'), T('青色頭＝肥皂分子', 'Cyan = soap'), COL.coral, '#4dd2ff'];
      if (S.soap2 > 0.02) return [T('離子抓住兩個頭', 'Ions grab two heads'), T('青色頭＝肥皂分子', 'Cyan = soap'), COL.coral, '#4dd2ff'];
      return [T('硬水：有 Ca²⁺、Mg²⁺', 'Hard water: Ca²⁺ Mg²⁺'), T('Ca²⁺、Mg²⁺ 在水裡', 'Ions among water'), COL.teal, COL.white];
    }
    if (S.mic3 > 0.88) return [T('靠近，但不結合', 'Close, but no bond'), T('粉紅頭＝清潔劑', 'Pink = detergent'), COL.green, '#f472b6'];
    if (S.det3 > 0.02) return [T('清潔劑包住油滴中…', 'Wrapping the oil…'), T('粉紅頭＝清潔劑', 'Pink = detergent'), COL.teal, '#f472b6'];
    return [T('硬水：有 Ca²⁺、Mg²⁺', 'Hard water: Ca²⁺ Mg²⁺'), T('Ca²⁺、Mg²⁺ 在水裡', 'Ions among water'), COL.teal, COL.white];
  }

  /* ── 動作序列 ── */
  function dropItems(S, kind, vi, ti, n, onFrac) {
    const vx = VIAL_X[vi], hx = TUBE_X[ti], dr = S.dr;
    const travel = 0.85 + Math.abs(vx - hx) / 650;
    const list = [
      { s: () => { dr.kind = kind; dr.idx = ti; dr.x = vx; dr.y = 330; dr.fill = 0; dr.sq = 0; dr.hang = 0; dr.a = 0; S.fall.on = false; S.splash.k = 0; }, d: 0.45, u: p => { dr.a = ease(p); } },
      { d: 0.55, u: p => { dr.y = lerp(330, 426, ease(p)); } },
      { d: 0.35, u: p => { dr.sq = 0.9 * ease(p); } },
      { d: 0.6, u: p => { dr.sq = 0.9 * (1 - ease(p)); dr.fill = 0.85 * ease(p); } },
      {
        d: travel,
        u: p => {
          dr.y = p < 0.3 ? lerp(426, 215, ease(p / 0.3)) : p < 0.75 ? 215 : lerp(215, 244, ease((p - 0.75) / 0.25));
          dr.x = lerp(vx, hx, ease(seg(p, 0.2, 0.85)));
        },
        e: () => { dr.x = hx; dr.y = 244; }
      }
    ];
    for (let k = 0; k < n; k++) {
      list.push({
        d: 0.72,
        u: p => {
          dr.sq = p < 0.28 ? 0.5 * ease(p / 0.28) : 0.5 * (1 - ease((p - 0.28) / 0.32));
          dr.hang = p < 0.3 ? ease(p / 0.3) : 0;
          dr.fill = 0.85 - ((k + p) / n) * 0.5;
          const sy = surfWorld(S, ti);
          if (p >= 0.3 && p < 0.52) { const q = (p - 0.3) / 0.22; S.fall.on = true; S.fall.x = hx; S.fall.y = lerp(dr.y + 6, sy - 3, q * q); } else S.fall.on = false;
          if (p >= 0.52) { S.splash.k = (p - 0.52) / 0.48; S.splash.x = hx; S.splash.y = sy; } else S.splash.k = 0;
          onFrac((k + ease(seg(p, 0.5, 1))) / n);
        },
        e: () => { S.fall.on = false; S.splash.k = 0; if (ti > 0) S.extra[ti] += 0.7; dr.hang = 0; onFrac((k + 1) / n); }
      });
    }
    list.push({ d: 0.7, u: p => { dr.y = lerp(244, 205, ease(p)); dr.a = 1 - ease(p); dr.sq = 0; }, e: () => { dr.a = 0; } });
    return list;
  }
  function sealItems(S, ti, shakeSec, uShake) {          /* 塞子自己走到管口 → 試管夾夾住、抬起、用力搖 → 放回 */
    return [
      { s: () => { S.stp.idx = ti; S.stp.a = 0; S.stp.d = 0; S.view = ti; }, d: 0.8, u: p => { S.stp.a = ease(p); }, e: () => { S.stp.a = 1; } },
      { d: 0.4, u: p => { S.stp.d = ease(p); }, e: () => { S.stp.d = 1; } },
      { d: 0.35, u: p => { S.tb[ti].clamp = ease(p); S.tb[ti].lift = ease(p); } },
      { d: shakeSec, u: p => { const env = Math.min(1, p * 6) * Math.min(1, (1 - p) * 6); S.tb[ti].shake = env; uShake(p, env); }, e: () => { S.tb[ti].shake = 0; uShake(1, 0); } },
      { d: 0.35, u: p => { S.tb[ti].lift = 1 - ease(p); }, e: () => { S.tb[ti].lift = 0; } },
      { d: 0.25, u: p => { S.tb[ti].clamp = 1 - ease(p); }, e: () => { S.tb[ti].clamp = 0; } }
    ];
  }
  function unsealItems(S) {
    return [
      { d: 0.4, u: p => { S.stp.d = 1 - ease(p); }, e: () => { S.stp.d = 0; } },
      { d: 0.8, u: p => { S.stp.a = 1 - ease(p); }, e: () => { S.stp.a = 0; } }
    ];
  }
  /* 靜置：試管放回架上，管上顯示「靜置中」；uRest 在這段時間內推進沉降等變化 */
  const restItem = (S, ti, sec, uRest, eRest) => ({
    s: () => { S.note.idx = ti; S.note.k = 0; S.note.a = 1; }, d: sec,
    u: p => { S.note.k = p; if (uRest) uRest(p); }, e: () => { S.note.a = 0; if (eRest) eRest(); }
  });

  function doStep(S, act) {
    if (S.seq.busy) return;
    if (act === 'gog' && S.phase === 0) {
      S.seq.run([{ d: 1.2, u: p => { S.gog = ease(seg(p, 0, 0.7)); S.gogPulse = p; }, e: () => { S.gog = 1; S.gogPulse = 0; S.phase = 1; } }]);
    } else if (act === 'oil' && S.phase === 1) {
      S.view = 0;
      S.seq.run(
        dropItems(S, 'oil', 0, 0, 3, f => { S.oilAmt = f; })
          .concat(sealItems(S, 0, 2.0, (p, env) => { S.disp = clamp01(p * 7); }))
          .concat([restItem(S, 0, 2.8, p => { S.disp = 1 - ease(seg(p, 0.08, 0.95)); }, () => { S.disp = 0; })])
          .concat(unsealItems(S))
          .concat([{ d: 0.4, e: () => { S.phase = 2; } }])
      );
    } else if (act === 'det' && S.phase === 2) {
      S.view = 0;
      S.seq.run(
        dropItems(S, 'det', 1, 0, 3, f => { S.det = f; })
          .concat(sealItems(S, 0, 2.4, p => { S.disp = clamp01(p * 7); S.milk = ease(seg(p, 0.12, 0.9)); S.mic = ease(seg(p, 0.25, 1)); }))
          .concat([restItem(S, 0, 2.4, null, null)])
          .concat(unsealItems(S))
          .concat([{ d: 0.4, e: () => { S.disp = 1; S.milk = 1; S.mic = 1; S.phase = 3; } }])
      );
    } else if (act.startsWith('guess:') && S.phase === 3) {
      S.guess = act.slice(6); S.phase = 4;
    } else if (act === 'hard' && S.phase === 4) {
      const idxs = [1, 2];
      const list = [{
        d: 0.9,
        u: p => { idxs.forEach((ti, j) => { S.rodK[j] = ease(clamp01((p - j * 0.25) / 0.6)); }); S.bkA = ease(p); S.pr.idx = 1; S.pr.app = 0; S.pr.pour = 0; S.pr.from = FROM0; },
        e: () => { S.rodK = [1, 1]; S.bkA = 1; }
      }];
      idxs.forEach((ti, j) => {
        list.push({
          d: 0.85,
          s: () => { S.pr.idx = ti; S.pr.pour = 0; S.pr.app = 0; S.view = ti; if (j > 0) S.pr.from = poseAfter(S, ti - 1); },
          u: p => { S.pr.app = ease(p); }, e: () => { S.pr.app = 1; }
        });
        list.push({ d: 1.5, u: p => { S.pr.pour = ease(p); S.lvl[ti] = ease(p); }, e: () => { S.pr.pour = 1; S.lvl[ti] = 1; } });
      });
      list.push({ d: 0.6, u: p => { S.rodOut = ease(p); S.bkA = 1 - ease(p); }, e: () => { S.rodOut = 1; S.bkA = 0; S.view = 1; S.phase = 5; } });
      S.seq.run(list);
    } else if (act === 'soap' && S.phase === 5) {
      S.view = 1;
      S.seq.run(
        dropItems(S, 'soap', 2, 1, 4, f => { S.soap2 = f; })
          .concat(sealItems(S, 1, 2.2, p => { S.cloud2 = ease(seg(p, 0.1, 0.85)); S.bind2 = ease(seg(p, 0.2, 1)); S.foam2 = ease(seg(p, 0.2, 0.9)); }))
          .concat([restItem(S, 1, 3.2, p => { S.sed2 = ease(seg(p, 0.05, 1)); S.cloud2 = lerp(1, 0.8, ease(p)); }, () => { S.sed2 = 1; S.cloud2 = 0.8; })])
          .concat(unsealItems(S))
          .concat([{ d: 0.4, e: () => { S.phase = 6; } }])
      );
    } else if (act === 'det3' && S.phase === 6) {
      S.view = 2;
      S.seq.run(
        dropItems(S, 'det', 1, 2, 4, f => { S.det3 = f; })
          .concat(sealItems(S, 2, 2.2, p => { S.foam3 = ease(seg(p, 0.1, 0.9)); S.mic3 = ease(seg(p, 0.2, 1)); }))
          .concat([restItem(S, 2, 2.0, null, null)])
          .concat(unsealItems(S))
          .concat([{ d: 0.4, e: () => { S.foam3 = 1; S.mic3 = 1; S.phase = 7; } }])
      );
    } else if (act === 'cmp' && S.phase === 7) {
      S.view = 1;
      S.seq.run([
        { d: 0.4, u: p => { S.tb[1].clamp = ease(p); S.tb[2].clamp = ease(p); } },
        { d: 0.5, u: p => { S.tb[1].lift = ease(p); S.tb[2].lift = ease(p); S.cmpK = ease(p); } },
        { d: 1.4, u: p => { S.view = p < 0.5 ? 1 : 2; } },
        { d: 0.5, u: p => { S.tb[1].lift = 1 - ease(p); S.tb[2].lift = 1 - ease(p); } },
        { d: 0.3, u: p => { S.tb[1].clamp = 1 - ease(p); S.tb[2].clamp = 1 - ease(p); }, e: () => { S.tb[1].clamp = 0; S.tb[2].clamp = 0; S.tb[1].lift = 0; S.tb[2].lift = 0; S.cmpK = 1; S.phase = 8; } }
      ]);
    }
  }

  /* ── 結果框文字 ── */
  const GUESS_TXT = {
    same: ['都一樣會起泡沫', 'both foam the same'],
    diff: ['肥皂會變混濁、泡沫少，清潔劑泡沫多', 'soap turns cloudy with little foam, detergent foams a lot'],
    none: ['兩個都不起泡', 'neither foams']
  };
  function judge(S) {
    if (S.guess === 'diff') return `<span class="lw-ok">${T('✔ 你猜對了！', '✔ Spot on! ')}</span>${T('硬水中，肥皂變混濁、泡沫少，合成清潔劑卻泡沫多、澄清。', 'In hard water the soap turned cloudy with little foam, while the detergent stayed clear and foamy.')}`;
    if (S.guess === 'same') return `<span class="lw-bad">${T('✘ 跟預測不同：', '✘ Not quite: ')}</span>${T('兩者結果<b>不一樣</b>，肥皂在硬水中變混濁、泡沫少，清潔劑則泡沫多。', 'the two results are <b>different</b>: the soap turned cloudy with little foam, the detergent foamed a lot.')}`;
    return `<span class="lw-bad">${T('✘ 跟預測不同：', '✘ Not quite: ')}</span>${T('兩支都有起泡，只是肥皂的泡沫<b>很少</b>，清潔劑的泡沫<b>很多</b>。', 'both did foam, but the soap made <b>very little</b> and the detergent made <b>a lot</b>.')}`;
  }
  function result(S) {
    const p = S.phase, g = GUESS_TXT[S.guess];
    if (p === 0) return `<div><span class="lw-c">${T('步驟 1：', 'Step 1: ')}</span>${T('做實驗先保護眼睛。請按下方「1 戴護目鏡」。試管 1 已裝了清水，放大鏡裡只有水分子。', 'Protect your eyes first: tap "1 Goggles on" below. Tube 1 already holds clear water, and the magnifier shows only water molecules.')}</div>`;
    if (p === 1) return `<div><span class="lw-c">${T('步驟 2：', 'Step 2: ')}</span>${T('按「2」：滴管<b>垂直懸在管口正上方</b>，往試管 1 滴幾滴沙拉油，再塞上塞子<b>用力搖一搖</b>，放回架上靜置。', 'Tap "2": the dropper hangs <b>straight above the tube mouth</b> and drips salad oil into tube 1; then the stopper goes on, the tube is <b>shaken hard</b> and left to stand.')}</div>`;
    if (p === 2) return `<div><span class="lw-y">${T('觀察：', 'Observation: ')}</span>${T('搖的時候油散成小油滴，可是一靜置，油滴又<b>浮上去</b>，油水很快又<b>分成兩層</b>（油在上）。放大鏡裡也是油在上、水在下。', 'Shaking breaks the oil into tiny drops, but once the tube stands still they <b>float back up</b> and the oil and water <b>separate into two layers</b> again (oil on top). The magnifier shows the same.')}</div><div>${T('如果滴入<b>清潔劑</b>再搖呢？按「3」試試看。', 'What if we add <b>detergent</b> and shake again? Tap "3".')}</div>`;
    if (p === 3) return `<div><span class="lw-ok">${T('變成乳白色，放著也不再分層！', 'Milky white, and it no longer separates! ')}</span>${T('清潔劑分子像<b>小蝌蚪</b>：親油的尾巴鑽進油滴、親水的頭朝外，把油包成一顆顆<b>微胞</b>，散在水裡。', 'Detergent molecules are like <b>tadpoles</b>: oil-loving tails dive into the oil drop and water-loving heads face outward, wrapping the oil into <b>micelles</b> that spread through the water.')}</div><div class="lw-big lw-y">${T('👇 步驟 4：先猜猜看！硬水（含較多 Ca²⁺、Mg²⁺）中，肥皂和合成清潔劑的結果一樣嗎？', '👇 Step 4: predict! In hard water (lots of Ca²⁺ and Mg²⁺), do soap and synthetic detergent behave the same?')}</div>`;
    if (p === 4) return `<div><span class="lw-c">${T('已記錄你的預測：', 'Prediction saved: ')}</span>${T(g[0], g[1])}${T('。', '. ')}${T('按「5」：試管 2、3 各<b>沿玻棒</b>倒入<b>一樣多</b>的硬水。', 'Tap "5": pour the <b>same amount</b> of hard water <b>down a rod</b> into tubes 2 and 3.')}</div>`;
    if (p === 5) return `<div><span class="lw-y">${T('觀察：', 'Observation: ')}</span>${T('兩支試管的硬水<b>一樣多</b>，都是澄清的。放大鏡裡可以看到硬水含有 <b>Ca²⁺、Mg²⁺</b>。', 'Both tubes hold the <b>same amount</b> of clear hard water. The magnifier shows that hard water contains <b>Ca²⁺ and Mg²⁺</b>.')}</div><div>${T('按「6」：試管 2 滴 4 滴肥皂水，搖一搖。', 'Tap "6": 4 drops of soap water into tube 2, then shake.')}</div>`;
    if (p === 6) return `<div><span class="lw-y">${T('觀察試管 2（肥皂）：', 'Tube 2 (soap): ')}</span>${T('變<b>白色混濁</b>，白色小顆粒慢慢沉下去，是白色沉澱<b>（皂垢）</b>，<b>泡沫很少</b>。放大鏡：Ca²⁺、Mg²⁺ <b>抓住兩條肥皂分子的頭</b>，結成沉澱。', 'It turns <b>cloudy white</b>, white grains slowly sink as a <b>scum precipitate</b>, and there is <b>very little foam</b>. Magnifier: Ca²⁺ and Mg²⁺ <b>grab the heads of two soap molecules</b> and form a solid.')}</div><div>${T('按「7」：試管 3 滴一樣多（4 滴）的合成清潔劑。', 'Tap "7": the same amount (4 drops) of synthetic detergent into tube 3.')}</div>`;
    if (p === 7) return `<div><span class="lw-y">${T('觀察試管 3（清潔劑）：', 'Tube 3 (detergent): ')}</span>${T('<b>澄清</b>、<b>泡沫很多</b>、<b>沒有沉澱</b>。放大鏡：Ca²⁺、Mg²⁺ 靠近，卻<b>不會和清潔劑結合</b>，清潔劑照常把油包起來。', 'It stays <b>clear</b>, with <b>lots of foam</b> and <b>no precipitate</b>. Magnifier: Ca²⁺ and Mg²⁺ come close but <b>do not bond</b> with the detergent, which still wraps the oil.')}</div><div>${T('按「8」把試管 2、3 並排比較。', 'Tap "8" to compare tubes 2 and 3 side by side.')}</div>`;
    return `<div>${judge(S)}</div><div><span class="lw-y">${T('並排比較：', 'Side by side: ')}</span>${T('試管 2（肥皂）<b>混濁、有沉澱、泡沫少</b>；試管 3（合成清潔劑）<b>澄清、無沉澱、泡沫多</b>。', 'tube 2 (soap) is <b>cloudy, with scum and little foam</b>; tube 3 (synthetic detergent) is <b>clear, with no scum and lots of foam</b>.')}</div><div><span class="lw-ok">${T('結論：', 'Conclusion: ')}</span>${T('肥皂在硬水中和 Ca²⁺、Mg²⁺ 結成<b>皂垢沉澱</b>，去污力下降；<b>合成清潔劑</b>在硬水中不沉澱，去污力不減。', 'In hard water soap forms <b>scum</b> with Ca²⁺ and Mg²⁺ and cleans worse; <b>synthetic detergent</b> does not precipitate and cleans just as well.')}</div>`;
  }

  /* ── 主畫面 ── */
  function draw(c, S) {
    O4.backdrop(c, { bench: BENCH });
    const t = S.tt;

    /* 1. 放大鏡（先畫，虛線引線在試管後面） */
    const vi = S.view, vp = tubePos(S, vi), live = vi === 0 || S.lvl[vi] > 0.05;
    const lt = loupeTexts(S);
    O4.loupe(c, LX, LY, LR, live ? 1 : 0.35, cc => paintLoupe(cc, S, vi, t), { from: [vp.x + TR, vp.top + 76], rim: lt[2] });
    O4.P(c, 1, lt[0], 810, 126, lt[2], 22, 'center', false, 300);
    O4.P(c, 1, lt[1], 836, 392, lt[3], 22, 'center', false, 232);

    /* 2. 護目鏡狀態（右上） */
    const gp = S.gogPulse, gs = 1 + 0.4 * Math.sin(gp * Math.PI);
    O4.panel(c, 736, 36, 212, 54, { col: S.gog > 0.5 ? COL.green : 'rgba(246,243,234,0.3)', bg: 'rgba(11,26,21,0.72)' });
    if (gp > 0.02 && gp < 0.98) {
      c.save(); c.strokeStyle = 'rgba(51,204,153,' + (0.7 * (1 - gp)).toFixed(3) + ')'; c.lineWidth = 3;
      c.beginPath(); c.arc(774, 63, 22 + gp * 38, 0, TAU); c.stroke(); c.restore();
    }
    O4.goggles(c, 770, 63, { s: 0.62 * gs, on: S.gog > 0.5 });
    O4.T(c, 1, S.gog > 0.5 ? T('已戴護目鏡', 'Goggles on') : T('還沒戴護目鏡', 'No goggles'), 804, 63, S.gog > 0.5 ? COL.green : COL.coral, 22, 'left', false, 138);

    /* 3. 試管架、試管 */
    drawRack(c);
    for (let i = 0; i < 3; i++) drawTube(c, S, i, t);

    /* 4. 還插在試管裡的玻棒（正在倒的那支由 pourAlongRod 自己畫） */
    for (let j = 0; j < 2; j++) {
      const ti = j + 1;
      if (S.rodK[j] <= 0.02) continue;
      if (S.bkA > 0.02 && S.pr.idx === ti && S.phase === 4) continue;
      const r = rodOf(ti), dy = -(1 - S.rodK[j]) * 100;
      O4.glassRod(c, r.tx, r.ty + dy, r.bx, r.by + dy, { a: S.rodK[j] * (1 - S.rodOut) });
    }

    /* 5. 塞子、貼紙與試管夾 */
    const sp = stopPose(S);
    drawStopper(c, sp.x, sp.y, sp.ang);
    for (let i = 0; i < 3; i++) drawTubeTop(c, S, i);

    /* 6. 滴管、液滴、水花 */
    const dr = S.dr;
    if (dr.a > 0.02) dropper(c, dr.x, dr.y, { a: dr.a, sq: dr.sq, fill: dr.fill, hang: dr.hang, liq: DROP_COL[dr.kind] });
    if (S.fall.on) {
      c.save(); c.fillStyle = DROP_COL[dr.kind];
      c.beginPath(); c.arc(S.fall.x, S.fall.y, 4.4, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(S.fall.x - 3.4, S.fall.y - 1.5); c.lineTo(S.fall.x, S.fall.y - 11); c.lineTo(S.fall.x + 3.4, S.fall.y - 1.5); c.closePath(); c.fill();
      c.restore();
    }
    if (S.splash.k > 0.02) {
      const k = S.splash.k;
      c.save(); c.strokeStyle = 'rgba(255,255,245,' + (0.85 * (1 - k)).toFixed(3) + ')'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(S.splash.x, S.splash.y, 4 + k * 10, 1.4 + k * 2.4, 0, 0, TAU); c.stroke();
      c.restore();
    }

    /* 7. 試劑瓶（畫在滴管後面，滴管尖端伸進去時看起來在瓶內） */
    VIALS.forEach((v, k) => drawVial(c, VIAL_X[k], v));

    /* 8. 硬水燒杯＋沿玻棒流入（最上層） */
    if (S.bkA > 0.02) {
      const ret = O4.pourAlongRod(c, pourOpts(S, S.pr.idx, S.bkA, t));
      if (ret) O4.P(c, S.bkA, T('硬水', 'Hard water'), Math.max(96, ret.ox - 54), Math.max(112, ret.oy - 52), COL.teal, 22, 'center', false, 150);
    }

    /* 9. 靜置中提示 */
    if (S.note.a > 0.02) {
      const q = S.note.idx, tp = tubePos(S, q);
      const txt = T('⏳ 靜置中…', '⏳ Standing…');
      O4.P(c, 1, txt, TUBE_X[q], tp.top - 56, COL.yellow, 22, 'center', false, 190);
    }

    /* 10. 並排比較牌 */
    if (S.cmpK > 0.02) {
      const a = S.cmpK;
      O4.panel(c, 16, 84, 450, 116, { a, col: COL.yellow, bg: 'rgba(11,26,21,0.86)' });
      O4.T(c, a, T('並排比較（硬水）', 'Side by side (hard water)'), 241, 108, COL.yellow, 22, 'center', false, 420);
      O4.T(c, a, T('試管 2 肥皂：混濁、沉澱、泡沫少', '2 Soap: cloudy, scum, little foam'), 241, 142, COL.coral, 22, 'center', false, 426);
      O4.T(c, a, T('試管 3 清潔劑：澄清、無沉澱、泡沫多', '3 Detergent: clear, no scum, foam'), 241, 177, COL.green, 22, 'center', false, 426);
    }

    /* 11. 桌面下方的標籤 */
    const t1 = S.phase >= 3 ? T('加清潔劑', 'Detergent') : S.phase >= 2 ? T('水＋油', 'Water + oil') : T('清水', 'Water');
    const t2 = S.phase >= 6 ? T('加肥皂水', 'Soap water') : S.lvl[1] > 0.5 ? T('硬水', 'Hard water') : T('（空）', '(empty)');
    const t3 = S.phase >= 7 ? T('加清潔劑', 'Detergent') : S.lvl[2] > 0.5 ? T('硬水', 'Hard water') : T('（空）', '(empty)');
    [[t1, COL.teal], [t2, S.phase >= 6 ? COL.coral : COL.teal], [t3, S.phase >= 7 ? COL.green : COL.teal]].forEach((q, i) => {
      O4.T(c, 1, T('試管 ' + (i + 1), 'Tube ' + (i + 1)), TUBE_X[i], 484, COL.white, 22, 'center', false, 124);
      O4.T(c, 1, q[0], TUBE_X[i], 510, q[1], 22, 'center', false, 124);
    });
    VIALS.forEach((v, k) => O4.T(c, 1, T(v.zh, v.en), VIAL_X[k], v.row, COL.white, 22, 'center', false, 140));
  }

  const lab = O4Lab.make({
    key: 'detergent',
    tab: 'tab4',
    titleZh: '🧴 動手做：清潔劑試管實驗台——肥皂與清潔劑誰厲害？',
    titleEn: '🧴 Hands-On Lab: Detergent Test-Tube Bench — Soap vs Synthetic Detergent',
    subZh: '戴護目鏡、用滴管滴油搖一搖，再滴清潔劑看看；接著先猜，再在硬水裡比一比肥皂和合成清潔劑！',
    subEn: 'Goggles on, drip oil and shake, then add detergent. Predict first, then compare soap and synthetic detergent in hard water!',
    tipZh: '💡 看右邊放大鏡：硬水裡的 Ca²⁺、Mg²⁺ 會抓住肥皂，卻抓不住合成清潔劑。',
    tipEn: '💡 Watch the magnifier on the right: Ca²⁺ and Mg²⁺ in hard water grab soap, but cannot grab synthetic detergent.',
    init,
    pointer(S, type, x, y) {
      if (type !== 'down' || S.phase < 1) return false;
      for (let i = 0; i < 3; i++) {
        const p = tubePos(S, i);
        if (Math.abs(x - p.x) < 30 && y > p.top - 14 && y < p.top + 172) { S.view = i; return true; }
      }
      return false;
    },
    controls(S) {
      const rows = [];
      const st = (id, zh, en, ph, act) => ({ id, zh, en, active: () => S.phase === ph, disabled: () => S.seq.busy || S.phase !== ph, on: () => doStep(S, act) });
      if (S.phase === 3) {
        rows.push({
          kind: 'buttons',
          items: [
            { id: 'g_same', zh: '🤔 我猜：都一樣會起泡沫', en: '🤔 Predict: both foam the same', on: () => doStep(S, 'guess:same') },
            { id: 'g_diff', cls: 'teal', zh: '🤔 我猜：肥皂會變混濁、泡沫少，清潔劑泡沫多', en: '🤔 Predict: soap cloudy & little foam, detergent lots of foam', on: () => doStep(S, 'guess:diff') },
            { id: 'g_none', zh: '🤔 我猜：兩個都不起泡', en: '🤔 Predict: neither foams', on: () => doStep(S, 'guess:none') }
          ]
        });
      } else {
        rows.push({
          kind: 'buttons',
          items: [
            st('gog', '1 🥽 戴護目鏡', '1 🥽 Goggles on', 0, 'gog'),
            st('oil', '2 💧 滴沙拉油、搖一搖', '2 💧 Drip oil & shake', 1, 'oil'),
            st('det', '3 💧 滴清潔劑再搖', '3 💧 Add detergent & shake', 2, 'det'),
            st('hard', '5 🫗 沿玻棒倒入硬水', '5 🫗 Pour hard water', 4, 'hard'),
            st('soap', '6 💧 試管 2 滴肥皂水', '6 💧 Soap into tube 2', 5, 'soap'),
            st('det3', '7 💧 試管 3 滴清潔劑', '7 💧 Detergent into tube 3', 6, 'det3'),
            st('cmp', '8 ⚖️ 並排比較', '8 ⚖️ Compare', 7, 'cmp')
          ]
        });
      }
      rows.push({
        kind: 'buttons',
        items: [
          { id: 'v0', zh: '🔍 看試管 1', en: '🔍 View tube 1', active: () => S.view === 0 && S.phase >= 1, disabled: () => S.phase < 1, on: () => { S.view = 0; } },
          { id: 'v1', zh: '🔍 看試管 2', en: '🔍 View tube 2', active: () => S.view === 1 && S.phase >= 1, disabled: () => S.phase < 1, on: () => { S.view = 1; } },
          { id: 'v2', zh: '🔍 看試管 3', en: '🔍 View tube 3', active: () => S.view === 2 && S.phase >= 1, disabled: () => S.phase < 1, on: () => { S.view = 2; } },
          { id: 'reset', cls: 'coral', zh: '🔄 重新開始', en: '🔄 Restart', on: () => S.reset() }
        ]
      });
      return rows;
    },
    step(S, dt) {
      S.tt += dt;
      S.seq.step(dt);
      return true;
    },
    result,
    draw,
    snapshot(S) {
      const f = v => +v.toFixed(2);
      return {
        phase: S.phase, guess: S.guess, view: S.view, busy: S.seq.busy, gog: S.gog,
        lvl: S.lvl.map(f), oilAmt: f(S.oilAmt), disp: f(S.disp), milk: f(S.milk), det: f(S.det), mic: f(S.mic),
        soap2: f(S.soap2), cloud2: f(S.cloud2), sed2: f(S.sed2), bind2: f(S.bind2), foam2: f(S.foam2),
        det3: f(S.det3), mic3: f(S.mic3), foam3: f(S.foam3), cmpK: f(S.cmpK),
        lift: S.tb.map(b => f(b.lift)), shake: S.tb.map(b => f(b.shake)), stp: { a: f(S.stp.a), d: f(S.stp.d) }
      };
    }
  });
})();
