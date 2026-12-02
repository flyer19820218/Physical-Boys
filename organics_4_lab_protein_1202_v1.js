/* ==================================================================
   organics_4_lab_protein_1202_v1.js ｜ Tab 1 動手做：蛋白質變性——變得回來嗎？
   嚴格遵守 AGENTS 3.5 版面與 3.2 化學實驗操作畫法（沿玻棒倒液、滴管垂直懸在管口正上方、不畫手）
   流程：1 戴護目鏡 → 2 沿玻棒倒蛋白液（三支一樣多）→ 3 先猜 → 4 A 放進熱水 → 5 B 滴 5 滴鹽酸
         → 6 C 滴 5 滴清水（對照組）→ 7 A 放涼、A B 搖一搖（變不回來）
   畫布右側常駐放大鏡 O4.loupe：顯示「選到的那支試管」裡的蛋白質分子（可點試管或按「看 A／B／C」切換）。
   示意／簡化（黃區，需老師確認）：
     ① 蛋白質分子以 12 顆胺基酸珠串成的鏈示意：摺疊＝整齊蛇行折疊＋虛線（維持摺疊的作用力），變性＝虛線消失、鏈攤開纏繞；
        每個試管只畫 4 條分子鏈，並非真實比例與數量。
     ② 試管 B 的「白色凝塊沉到底」、試管 A 的「整支變白凝固」為示意；A 變白速度（約 3 秒）遠快於真實加熱。
     ③ 鹽酸的 H⁺ 以橘色小圓示意；C 的清水以 H₂O 分子示意（只是混入，不影響蛋白質）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof O4Lab === 'undefined' || typeof O4 === 'undefined') return;
  const T = O4Lab.T, COL = O4Lab.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;

  /* ── 幾何常數（畫布 960×540） ── */
  const BENCH = 452;
  const TUBE_X = [245, 335, 425];        /* 試管架上 A、B、C 的中心 x */
  const TOP0 = 280, LEN = 160, TR = 16;   /* 試管口 y、管長、外半徑 */
  const LIQ = 78;                          /* 三支各倒入後的液柱高度（px） */
  const HOT_X = 75, HOT_W = 120, HOT_H = 130, HOT_TOP_A = 268;
  const VIAL_HCL = 508, VIAL_H2O = 592;
  const LX = 770, LY = 268, LR = 128;      /* 放大鏡 */
  const NAMES = ['A', 'B', 'C'];
  const AA_COLS = ['#ffe066', '#4dd2ff', '#ff8040', '#33cc99', '#f472b6', '#c4b5fd'];
  const FROM0 = { x: 112, y: 196, ang: 0.2 };
  const scratch = document.createElement('canvas').getContext('2d');

  /* ── 初始狀態 ── */
  function init() {
    const S = {
      phase: 0,        /* 0 初始, 1 已戴護目鏡, 2 已倒蛋白液(待猜), 3 已猜, 4 A 加熱完, 5 B 滴鹽酸完, 6 C 滴清水完, 7 放涼搖完 */
      guess: '', view: 0,
      gog: 0, gogPulse: 0,
      rodK: [0, 0, 0], rodOut: 0, bkA: 0,
      pr: { idx: 0, app: 0, pour: 0, from: FROM0 },
      lvl: [0, 0, 0], extra: [0, 0, 0], k: [0, 0, 0], sedB: 0, swirl: 0,
      aMove: 0, heatA: 0, coolK: 0, tempShow: false,
      tb: [{ clamp: 0, lift: 0, shake: 0 }, { clamp: 0, lift: 0, shake: 0 }, { clamp: 0, lift: 0, shake: 0 }],
      dr: { a: 0, x: VIAL_HCL, y: 330, sq: 0, fill: 0, kind: 'hcl', hang: 0, idx: 1 },
      fall: { on: false, x: 0, y: 0 }, splash: { k: 0, x: 0, y: 0 },
      acidB: 0, waterC: 0, tt: 0, seq: O4Lab.Seq()
    };
    S.reset = () => {
      const n = init();
      Object.keys(n).forEach(k => { if (k !== 'reset') S[k] = n[k]; });
    };
    return S;
  }

  /* ── 幾何輔助 ── */
  const rodOf = i => { const x = TUBE_X[i]; return { tx: x - 9.7, ty: 212, bx: x + 8, by: 424 }; };
  const hLiq = (S, i) => S.lvl[i] * LIQ + S.extra[i];
  const surfWorld = (S, i) => (TOP0 + 80 + 77.8) - hLiq(S, i);

  function pourOpts(S, i, a, t) {
    const f0 = 0.75 - 0.25 * i;
    return {
      rod: rodOf(i), uLip: 0.16, kind: 'beaker', R: 28, H: 80,
      fill0: f0, fill1: f0 - 0.25, approachP: S.pr.app, pourP: S.pr.pour, a,
      from: S.pr.from,
      colTop: 'rgba(255,240,176,0.92)', col: 'rgba(244,218,120,0.86)', meniscusCol: 'rgba(255,249,214,0.7)',
      surfY: surfWorld(S, i), t
    };
  }
  /* 在離屏 canvas 算「第 i 支倒完時」燒杯的姿勢，供下一支接續（平順銜接） */
  function poseAfter(S, i) {
    const o = pourOpts(S, i, 1, 0);
    o.approachP = 1; o.pourP = 1; o.from = null;
    const r = O4.pourAlongRod(scratch, o);
    return { x: r.ox, y: r.oy, ang: r.ang };
  }

  function tubePos(S, i) {
    const tb = S.tb[i];
    let x = TUBE_X[i], top = TOP0;
    if (i === 0) {
      const m = S.aMove;
      if (m <= 0.3) top = TOP0 - 128 * ease(m / 0.3);
      else if (m <= 0.7) { top = TOP0 - 128; x = lerp(TUBE_X[0], HOT_X, ease((m - 0.3) / 0.4)); }
      else { x = HOT_X; top = lerp(TOP0 - 128, HOT_TOP_A, ease((m - 0.7) / 0.3)); }
    }
    top -= tb.lift * 26;
    const sh = tb.shake;
    x += Math.sin(S.tt * 27 + i) * 9 * sh;
    top -= Math.abs(Math.sin(S.tt * 27 + i * 2)) * 7 * sh;
    return { x, top, ang: Math.sin(S.tt * 27 + i + 1.2) * 0.17 * sh };
  }

  /* ── 玻璃滴管（垂直，尖端在 x,y）：橡皮頭擠壓、管內液量、尖端掛滴 ── */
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

  /* ── 試管路徑（本地座標：中心為樞紐，管口 y=-80、管底 y=+80） ── */
  function tubePath(c, R) {
    c.beginPath();
    c.moveTo(-R, -80); c.lineTo(-R, 80 - R);
    c.arc(0, 80 - R, R, Math.PI, 0, true);
    c.lineTo(R, -80);
  }

  /* 木製試管夾（掛在試管上，把手朝右上；不畫手） */
  function clamp(c, a) {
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

  /* ── 單支試管（含液體、白色凝固、凝塊沉降、貼紙、試管夾） ── */
  function drawTube(c, S, i, t) {
    const p = tubePos(S, i);
    const h = hLiq(S, i);
    const k0 = S.k[0], k1 = S.k[1];
    c.save(); c.translate(p.x, p.top + 80); c.rotate(p.ang);

    /* 目前放大鏡看的那支：青色光暈 */
    if (S.view === i && S.lvl[i] > 0.05) {
      c.save(); c.lineJoin = 'round';
      c.strokeStyle = 'rgba(77,210,255,0.28)'; c.lineWidth = 9; tubePath(c, TR + 2); c.stroke();
      c.strokeStyle = 'rgba(77,210,255,0.85)'; c.lineWidth = 2.4; c.setLineDash([7, 5]); tubePath(c, TR + 5); c.stroke();
      c.restore();
    }
    c.fillStyle = 'rgba(190,228,244,0.10)'; tubePath(c, TR); c.closePath(); c.fill();

    if (h > 0.6) {
      const ys = 77.8 - h;
      const solid = i === 0 && k0 > 0.6;
      let cloud = 0;
      if (i === 0) cloud = k0;
      else if (i === 1) cloud = 0.22 * k1 * (1 - 0.7 * S.sedB) + 0.34 * S.swirl * k1;
      const colHex = O4.mixHex('#fff0a8', '#fbfbf6', cloud);
      const al = lerp(0.6, 0.97, i === 0 ? cloud : Math.min(1, cloud * 1.8));
      c.save(); tubePath(c, TR - 2.2); c.clip();
      if (!solid) c.rotate(-p.ang);
      c.fillStyle = W5.rgba(colHex, al);
      c.fillRect(-30, ys, 60, 110);
      /* 水平液面 */
      c.fillStyle = 'rgba(255,252,228,0.55)';
      c.beginPath(); c.ellipse(0, ys, 12, 2.6, 0, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(255,252,235,0.85)'; c.lineWidth = 1.5;
      c.beginPath(); c.ellipse(0, ys, 12, 2.6, 0, 0, TAU); c.stroke();
      /* 液體裡的小亮點（流動感；凝固後不動） */
      if (!solid) {
        c.fillStyle = 'rgba(255,255,255,0.28)';
        for (let q = 0; q < 4; q++) {
          const qx = Math.sin(t * 0.9 + q * 2.1) * 7, qy = ys + 10 + ((t * 7 + q * 23) % Math.max(10, h - 14));
          c.beginPath(); c.arc(qx, qy, 1.5, 0, TAU); c.fill();
        }
      } else {
        c.fillStyle = 'rgba(205,210,198,0.30)';
        [[-6, 12], [5, 28], [-3, 46], [7, 60], [-8, 66]].forEach(q => { c.beginPath(); c.arc(q[0], ys + q[1], 2.6, 0, TAU); c.fill(); });
      }
      /* B：白色凝塊（先飄在上段，再沉到底；搖晃時被攪起） */
      if (i === 1 && k1 > 0.03) {
        const va = clamp01(k1 * 1.5);
        for (let j = 0; j < 16; j++) {
          const hx = hash(j * 3 + 1), hy = hash(j * 3 + 2), hr = hash(j * 3 + 3);
          const x0 = (hx - 0.5) * 20, y0 = ys + 6 + hy * Math.max(8, h * 0.45);
          const layer = Math.floor(j / 4);
          const xs = -10.5 + (j % 4) * 7 + (hr - 0.5) * 2.5, yS = 77.8 - 4.5 - layer * 6.4;
          const se = ease(clamp01(S.sedB * 1.35 - hx * 0.35));
          let x = lerp(x0, xs, se), y = lerp(y0, yS, se);
          const sw = S.swirl;
          if (sw > 0.02) {
            const ym = ys + 8 + hy * Math.max(10, h - 26);
            y = lerp(y, ym, Math.min(1, sw * 1.2));
            x += Math.sin(t * 9 + j * 1.7) * 6 * sw; y += Math.cos(t * 8 + j) * 5 * sw;
          }
          const rr = 3.2 + hr * 2.6;
          c.save(); c.globalAlpha *= va;
          c.fillStyle = 'rgba(253,253,247,0.97)'; c.strokeStyle = 'rgba(196,203,192,0.75)'; c.lineWidth = 1.1;
          [[0, 0, rr], [rr * 0.85, rr * 0.25, rr * 0.8], [-rr * 0.7, rr * 0.4, rr * 0.7]].forEach(q => {
            c.beginPath(); c.arc(x + q[0], y + q[1], q[2], 0, TAU); c.fill(); c.stroke();
          });
          c.restore();
        }
      }
      c.restore();
    }

    /* 玻璃外框 */
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = 'rgba(225,246,255,0.9)'; c.lineWidth = 2.5; tubePath(c, TR); c.stroke();
    c.beginPath(); c.ellipse(0, -80, TR + 1.5, 3.6, 0, 0, TAU); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.26)'; W5.rr(c, -TR + 4, -70, 2.8, 118, 1.4); c.fill();
    c.restore();
  }

  /* 貼紙 A／B／C 與試管夾（玻棒畫完才畫，字不會被玻棒擋住） */
  function drawTubeTop(c, S, i) {
    const p = tubePos(S, i);
    c.save(); c.translate(p.x, p.top + 80); c.rotate(p.ang);
    c.fillStyle = '#f6f3ea'; W5.rr(c, -14, -64, 28, 28, 6); c.fill();
    c.strokeStyle = '#6d7a74'; c.lineWidth = 1.4; W5.rr(c, -14, -64, 28, 28, 6); c.stroke();
    c.font = W5.font(22, true); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#0d201a'; c.fillText(NAMES[i], 0, -49.5);
    clamp(c, S.tb[i].clamp);
    c.restore();
  }

  /* ── 試管架 ── */
  function drawRack(c) {
    const x0 = 205, x1 = 465;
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

  /* ── 小試劑瓶（鹽酸、清水） ── */
  function drawVial(c, x, liqCol, txt, rim) {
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
    c.fillStyle = liqCol; c.fillRect(x - w / 2, top + 30, w, h);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x - w / 2, top + 30, w, 1.8);
    c.restore();
    c.strokeStyle = 'rgba(225,246,255,0.9)'; c.lineWidth = 2.5; c.lineJoin = 'round'; body(); c.stroke();
    c.fillStyle = '#f6f3ea'; W5.rr(c, x - 35, top + 38, 70, 28, 6); c.fill();
    c.strokeStyle = rim; c.lineWidth = 2.4; W5.rr(c, x - 35, top + 38, 70, 28, 6); c.stroke();
    c.restore();
    O4.T(c, 1, txt, x, top + 52.5, O4.INK, 22, 'center', false, 66);
  }

  /* ── 熱水浴（燒杯＋氣泡＋水蒸氣） ── */
  function drawHotBath(c, S, t) {
    const hotUp = 1;
    O4.beaker(c, HOT_X, BENCH, HOT_W, HOT_H, { level: 0.85, liq: 'rgba(165,212,240,0.34)', meniscus: 'rgba(255,225,200,0.8)', wob: 1.6, phase: t * 4 });
    const x0 = HOT_X - HOT_W / 2 + 8, x1 = HOT_X + HOT_W / 2 - 8;
    const wTop = BENCH - 3 - 0.85 * (HOT_H - 6);
    c.save();
    c.fillStyle = 'rgba(255,240,225,0.55)';
    for (let b = 0; b < 9; b++) {
      const u = (t * (0.35 + hash(b + 40) * 0.35) + hash(b + 5)) % 1;
      const bx = lerp(x0, x1, hash(b + 20)) + Math.sin(t * 3 + b) * 2.5;
      const by = lerp(BENCH - 8, wTop + 4, u);
      c.beginPath(); c.arc(bx, by, 1.8 + hash(b + 60) * 2.2, 0, TAU); c.fill();
    }
    /* 水蒸氣（一直飄：熱水一直是 80°C 左右） */
    for (let w = 0; w < 3; w++) {
      const bx = HOT_X - 30 + w * 30;
      const al = (0.26 + 0.2 * Math.sin(t * 1.7 + w * 2)) * hotUp;
      c.strokeStyle = 'rgba(235,245,250,' + al.toFixed(3) + ')'; c.lineWidth = 3.4; c.lineCap = 'round';
      c.beginPath();
      for (let q = 0; q <= 14; q++) {
        const yy = wTop - 8 - q * 3.2;
        const xx = bx + Math.sin(q * 0.7 + t * 2.4 + w * 1.6) * (3 + q * 0.45);
        q ? c.lineTo(xx, yy) : c.moveTo(xx, yy);
      }
      c.stroke();
    }
    c.restore();
  }

  /* ── 放大鏡內的蛋白質分子 ── */
  const HOMES = [[-58, -48], [58, -48], [-58, 50], [58, 50]];
  const PHI = [0.16, -0.12, 0.22, -0.2];
  const THETA = [0.45, 2.15, 3.95, 5.35];
  function paintLoupe(cc, S, idx, t) {
    const k = S.k[idx], e = ease(k);
    const heat = idx === 0 ? S.heatA : 0;
    const shk = S.tb[idx].shake;
    const amp = 0.7 + 2.3 * heat + 2.4 * shk + 1.4 * e;
    const live = S.lvl[idx] > 0.05;
    cc.fillStyle = 'rgba(255,236,150,0.10)'; cc.fillRect(LX - LR, LY - LR, LR * 2, LR * 2);
    if (!live) return;
    const haze = idx === 0 ? 0.26 * k : idx === 1 ? 0.2 * k : 0;
    if (haze > 0.01) { cc.fillStyle = 'rgba(250,250,245,' + haze.toFixed(3) + ')'; cc.fillRect(LX - LR, LY - LR, LR * 2, LR * 2); }
    if (heat > 0.02) {
      const g = cc.createRadialGradient(LX, LY, LR * 0.4, LX, LY, LR);
      g.addColorStop(0, 'rgba(255,128,64,0)'); g.addColorStop(1, 'rgba(255,128,64,' + (0.28 * heat).toFixed(3) + ')');
      cc.fillStyle = g; cc.fillRect(LX - LR, LY - LR, LR * 2, LR * 2);
    }
    cc.save(); cc.globalAlpha *= clamp01(S.lvl[idx] * 1.6);
    const clu = [0, idx === 1 ? 24 : 0];
    for (let j = 0; j < 4; j++) {
      const cx = LX + lerp(HOMES[j][0], clu[0], 0.55 * e), cy = LY + lerp(HOMES[j][1], clu[1], 0.55 * e);
      const pts = [];
      const fo = PHI[j] + 0.07 * Math.sin(t * 0.8 + j * 1.3);
      const cf = Math.cos(fo), sf = Math.sin(fo);
      const cth = Math.cos(THETA[j]), sth = Math.sin(THETA[j]);
      for (let i = 0; i < 12; i++) {
        const row = Math.floor(i / 4), cir = i % 4, col = row % 2 === 0 ? cir : 3 - cir;
        const fx0 = (col - 1.5) * 17, fy0 = (row - 1) * 17;
        const fx = fx0 * cf - fy0 * sf, fy = fx0 * sf + fy0 * cf;
        const u = (i - 5.5) / 5.5;
        const wig = 20 * Math.sin(u * 5.2 + j * 1.9 + t * 1.6);
        const ux = cth * u * 68 - sth * wig, uy = sth * u * 68 + cth * wig;
        const jx = Math.sin(t * (2.1 + i * 0.37) + j * 3.1 + i) * amp, jy = Math.cos(t * (1.9 + i * 0.41) + j * 1.7) * amp;
        pts.push({ x: cx + lerp(fx, ux, e) + jx, y: cy + lerp(fy, uy, e) + jy, c: AA_COLS[(i + j) % 6] });
      }
      /* 摺疊時的虛線（維持摺疊的作用力）：變性時消失 */
      if (1 - e > 0.04) {
        cc.save(); cc.globalAlpha *= (1 - e); cc.setLineDash([3, 4]);
        cc.strokeStyle = 'rgba(77,210,255,0.9)'; cc.lineWidth = 2.2;
        for (let r = 0; r < 2; r++) for (let q = 0; q < 4; q++) {
          const a = r * 4 + (r % 2 === 0 ? q : 3 - q), b = (r + 1) * 4 + ((r + 1) % 2 === 0 ? q : 3 - q);
          cc.beginPath(); cc.moveTo(pts[a].x, pts[a].y); cc.lineTo(pts[b].x, pts[b].y); cc.stroke();
        }
        cc.restore();
      }
      O4.polymerChain(cc, pts, '#d9e2dd', 4);
      pts.forEach(q => O4.aminoBead(cc, q.x, q.y, 7, q.c));
    }
    /* B：鹽酸的 H⁺ */
    if (idx === 1 && S.acidB > 0.02) {
      const n = Math.round(S.acidB * 8);
      for (let q = 0; q < n; q++) {
        const bx = LX + (hash(q + 70) - 0.5) * 190 + Math.sin(t * 1.3 + q) * 7;
        const by = LY + (hash(q + 80) - 0.5) * 190 + Math.cos(t * 1.1 + q * 2) * 7;
        if (Math.hypot(bx - LX, by - LY) > LR - 22) continue;
        W5.glow(cc, bx, by, 17, '#ff8040', 0.5);
        W5.ball(cc, bx, by, 11, '#ff8040');
        O4.T(cc, 1, 'H⁺', bx, by, '#ffffff', 16, 'center', true);
      }
    }
    /* C：清水（H₂O）混進去，但分子鏈沒變 */
    if (idx === 2 && S.waterC > 0.02) {
      const n = Math.round(S.waterC * 7);
      for (let q = 0; q < n; q++) {
        const bx = LX + (hash(q + 90) - 0.5) * 200 + Math.sin(t * 1.2 + q) * 6;
        const by = LY + (hash(q + 100) - 0.5) * 200 + Math.cos(t * 1.0 + q * 2) * 6;
        if (Math.hypot(bx - LX, by - LY) > LR - 20) continue;
        O4.water(cc, bx, by, 8, t * 0.6 + q, {});
      }
    }
    cc.restore();
  }

  /* ── 動作序列 ── */
  function doStep(S, act) {
    if (S.seq.busy) return;
    if (act === 'gog' && S.phase === 0) {
      S.seq.run([{ d: 1.2, u: p => { S.gog = ease(seg(p, 0, 0.7)); S.gogPulse = p; }, e: () => { S.gog = 1; S.gogPulse = 0; S.phase = 1; } }]);
    } else if (act === 'pour' && S.phase === 1) {
      S.view = 0;
      const list = [{
        d: 0.9,
        u: p => { for (let i = 0; i < 3; i++) S.rodK[i] = ease(clamp01((p - i * 0.2) / 0.6)); S.bkA = ease(p); S.pr.idx = 0; S.pr.app = 0; S.pr.pour = 0; S.pr.from = FROM0; },
        e: () => { S.rodK = [1, 1, 1]; S.bkA = 1; }
      }];
      for (let i = 0; i < 3; i++) {
        list.push({
          d: 0.85,
          s: () => { S.pr.idx = i; S.pr.pour = 0; S.pr.app = 0; S.view = i; if (i > 0) S.pr.from = poseAfter(S, i - 1); },
          u: p => { S.pr.app = ease(p); },
          e: () => { S.pr.app = 1; }
        });
        list.push({
          d: 1.5,
          u: p => { S.pr.pour = ease(p); S.lvl[i] = ease(p); },
          e: () => { S.pr.pour = 1; S.lvl[i] = 1; }
        });
      }
      list.push({
        d: 0.6, u: p => { S.rodOut = ease(p); S.bkA = 1 - ease(p); },
        e: () => { S.rodOut = 1; S.bkA = 0; S.view = 0; S.phase = 2; }
      });
      S.seq.run(list);
    } else if (act.startsWith('guess:') && S.phase === 2) {
      S.guess = act.slice(6); S.phase = 3;
    } else if (act === 'heat' && S.phase === 3) {
      S.view = 0;
      S.seq.run([
        { d: 0.45, u: p => { S.tb[0].clamp = ease(p); } },
        { d: 2.3, u: p => { S.aMove = p; }, e: () => { S.aMove = 1; } },
        { d: 3.4, u: p => { const q = ease(p); S.k[0] = q; S.heatA = ease(seg(p, 0, 0.35)); }, e: () => { S.k[0] = 1; S.heatA = 1; S.phase = 4; } }
      ]);
    } else if (act === 'hcl' && S.phase === 4) {
      S.view = 1; dropSeq(S, 'hcl', 1, 5);
    } else if (act === 'water' && S.phase === 5) {
      S.view = 2; dropSeq(S, 'water', 2, 6);
    } else if (act === 'cool' && S.phase === 6) {
      const shake = j => [
        { d: 0.35, s: () => { S.view = j; }, u: p => { S.tb[j].clamp = ease(p); S.tb[j].lift = ease(p); } },
        { d: 1.5, u: p => { S.tb[j].shake = Math.min(1, p * 6) * Math.min(1, (1 - p) * 6); if (j === 1) S.swirl = S.tb[1].shake; }, e: () => { S.tb[j].shake = 0; } },
        { d: 0.35, u: p => { S.tb[j].lift = 1 - ease(p); S.tb[j].clamp = 1 - ease(p); }, e: () => { S.tb[j].lift = 0; S.tb[j].clamp = 0; } }
      ];
      S.seq.run([
        { d: 2.3, s: () => { S.view = 0; S.tempShow = true; }, u: p => { S.aMove = 1 - p; S.heatA = 1 - ease(seg(p, 0, 0.8)); S.coolK = 0.5 * p; }, e: () => { S.aMove = 0; S.heatA = 0; } },
        { d: 0.35, u: p => { S.tb[0].clamp = 1 - ease(p); }, e: () => { S.tb[0].clamp = 0; } },
        { d: 1.3, u: p => { S.coolK = 0.5 + 0.5 * p; }, e: () => { S.coolK = 1; S.tempShow = false; } }
      ].concat(shake(0), shake(1), [
        { d: 0.9, u: p => { S.swirl = 1 - ease(p); }, e: () => { S.swirl = 0; S.phase = 7; } }
      ]));
    }
  }

  /* 滴管滴 5 滴（hcl → B；water → C）：吸液 → 移到管口正上方 → 垂直滴 5 滴 → 退場 */
  function dropSeq(S, kind, idx, endPhase) {
    const vx = kind === 'hcl' ? VIAL_HCL : VIAL_H2O, hx = TUBE_X[idx], dr = S.dr;
    dr.kind = kind; dr.idx = idx; dr.x = vx; dr.y = 330; dr.fill = 0; dr.sq = 0; dr.hang = 0; dr.a = 0;
    S.fall.on = false; S.splash.k = 0;
    const list = [
      { d: 0.45, u: p => { dr.a = ease(p); dr.x = vx; dr.y = 330; } },
      { d: 0.55, u: p => { dr.y = lerp(330, 426, ease(p)); } },
      { d: 0.35, u: p => { dr.sq = 0.9 * ease(p); } },
      { d: 0.6, u: p => { dr.sq = 0.9 * (1 - ease(p)); dr.fill = 0.85 * ease(p); } },
      {
        d: 1.05,
        u: p => {
          dr.y = p < 0.35 ? lerp(426, 215, ease(p / 0.35)) : p < 0.7 ? 215 : lerp(215, 244, ease((p - 0.7) / 0.3));
          dr.x = lerp(vx, hx, ease(seg(p, 0.25, 0.8)));
        },
        e: () => { dr.x = hx; dr.y = 244; }
      }
    ];
    for (let n = 0; n < 5; n++) {
      list.push({
        d: 0.72,
        u: p => {
          dr.sq = p < 0.28 ? 0.5 * ease(p / 0.28) : 0.5 * (1 - ease((p - 0.28) / 0.32));
          dr.hang = p < 0.3 ? ease(p / 0.3) : 0;
          dr.fill = 0.85 - ((n + p) / 5) * 0.5;
          const sy = surfWorld(S, idx);
          if (p >= 0.3 && p < 0.52) {
            const q = (p - 0.3) / 0.22;
            S.fall.on = true; S.fall.x = hx; S.fall.y = lerp(dr.y + 6, sy - 3, q * q);
          } else S.fall.on = false;
          if (p >= 0.52) { S.splash.k = (p - 0.52) / 0.48; S.splash.x = hx; S.splash.y = sy; } else S.splash.k = 0;
          const frac = (n + ease(seg(p, 0.5, 1))) / 5;
          if (kind === 'hcl') { S.acidB = frac; S.k[1] = frac * 0.6; } else S.waterC = frac;
        },
        e: () => { S.fall.on = false; S.splash.k = 0; S.extra[idx] += 0.7; dr.hang = 0; }
      });
    }
    list.push({ d: 0.7, u: p => { dr.y = lerp(244, 205, ease(p)); dr.a = 1 - ease(p); dr.sq = 0; }, e: () => { dr.a = 0; } });
    if (kind === 'hcl') {
      list.push({ d: 2.6, u: p => { S.k[1] = lerp(0.6, 1, ease(seg(p, 0, 0.4))); S.sedB = ease(p); }, e: () => { S.k[1] = 1; S.sedB = 1; S.phase = endPhase; } });
    } else {
      list.push({ d: 0.9, u: () => {}, e: () => { S.phase = endPhase; } });
    }
    S.seq.run(list);
  }

  /* ── 文字（結果框） ── */
  const GUESS_TXT = {
    ab: ['A 和 B 都會', 'A and B both'],
    a: ['只有 A（加熱）會', 'only A (heated)'],
    all: ['三支都會', 'all three']
  };
  function judge(S) {
    if (S.guess === 'ab') return `<span class="lw-ok">${T('✔ 你猜對了！', '✔ Spot on! ')}</span>${T('高溫（A）和強酸（B）都讓蛋白質變白凝固，只加清水的 C 不會。', 'Heat (A) and strong acid (B) both turned the protein white and solid; C, with just water, did not.')}`;
    if (S.guess === 'a') return `<span class="lw-bad">${T('✘ 跟預測不同：', '✘ Not quite: ')}</span>${T('除了 A（高溫），B（強酸）也會變白凝固。', 'besides A (heat), B (strong acid) also turned white and solid.')}`;
    return `<span class="lw-bad">${T('✘ 跟預測不同：', '✘ Not quite: ')}</span>${T('C 只加了清水，沒有變化，所以三支不會全變。', 'C got only water and stayed clear, so not all three change.')}`;
  }

  const lab = O4Lab.make({
    key: 'protein',
    tab: 'tab1',
    titleZh: '🥚 動手做：蛋白質變性——變得回來嗎？',
    titleEn: '🥚 Hands-On Lab: Protein Denaturation — Can It Change Back?',
    subZh: '戴上護目鏡、沿玻棒倒蛋白液，先猜再做：A 放進熱水、B 滴鹽酸、C 滴清水（對照組），最後看看變不變得回來！',
    subEn: 'Goggles on, pour egg white down a glass rod, predict, then test: A in hot water, B with HCl, C with water (control). Can it change back?',
    tipZh: '💡 看右邊放大鏡：分子原本摺疊整齊，遇熱或酸後被拆開、纏在一起。',
    tipEn: '💡 Watch the magnifier on the right: the molecules start neatly folded; heat or acid unfolds them and they tangle.',
    init,
    pointer(S, type, x, y) {
      if (type !== 'down' || S.phase < 2) return false;
      for (let i = 0; i < 3; i++) {
        const p = tubePos(S, i);
        if (Math.abs(x - p.x) < 30 && y > p.top - 14 && y < p.top + LEN + 12) { S.view = i; return true; }
      }
      return false;
    },
    controls(S) {
      const rows = [];
      if (S.phase === 2) {
        rows.push({
          kind: 'buttons',
          items: [
            { id: 'g_ab', cls: 'teal', zh: '🤔 我猜：A 和 B 都會', en: '🤔 Predict: A and B both', on: () => doStep(S, 'guess:ab') },
            { id: 'g_a', zh: '🤔 我猜：只有 A（加熱）會', en: '🤔 Predict: only A (heated)', on: () => doStep(S, 'guess:a') },
            { id: 'g_all', zh: '🤔 我猜：三支都會', en: '🤔 Predict: all three', on: () => doStep(S, 'guess:all') }
          ]
        });
      } else {
        rows.push({
          kind: 'buttons',
          items: [
            { id: 'gog', zh: '1 戴護目鏡', en: '1 Goggles on', active: () => S.phase === 0, disabled: () => S.seq.busy || S.phase !== 0, on: () => doStep(S, 'gog') },
            { id: 'pour', zh: '2 沿玻棒倒蛋白液', en: '2 Pour egg white', active: () => S.phase === 1, disabled: () => S.seq.busy || S.phase !== 1, on: () => doStep(S, 'pour') },
            { id: 'heat', zh: '4 A 放進熱水', en: '4 A into hot water', active: () => S.phase === 3, disabled: () => S.seq.busy || S.phase !== 3, on: () => doStep(S, 'heat') },
            { id: 'hcl', zh: '5 B 滴 5 滴鹽酸', en: '5 B: 5 drops HCl', active: () => S.phase === 4, disabled: () => S.seq.busy || S.phase !== 4, on: () => doStep(S, 'hcl') },
            { id: 'water', zh: '6 C 滴 5 滴清水', en: '6 C: 5 drops water', active: () => S.phase === 5, disabled: () => S.seq.busy || S.phase !== 5, on: () => doStep(S, 'water') },
            { id: 'cool', zh: '7 放涼、搖一搖', en: '7 Cool & shake', active: () => S.phase === 6, disabled: () => S.seq.busy || S.phase !== 6, on: () => doStep(S, 'cool') }
          ]
        });
      }
      rows.push({
        kind: 'buttons',
        items: [
          { id: 'v0', zh: '🔍 看 A', en: '🔍 View A', active: () => S.view === 0 && S.phase >= 2, disabled: () => S.phase < 2, on: () => { S.view = 0; } },
          { id: 'v1', zh: '🔍 看 B', en: '🔍 View B', active: () => S.view === 1 && S.phase >= 2, disabled: () => S.phase < 2, on: () => { S.view = 1; } },
          { id: 'v2', zh: '🔍 看 C', en: '🔍 View C', active: () => S.view === 2 && S.phase >= 2, disabled: () => S.phase < 2, on: () => { S.view = 2; } },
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
    result(S) {
      const g = GUESS_TXT[S.guess];
      if (S.phase === 0) {
        return `<div><span class="lw-c">${T('步驟 1：', 'Step 1: ')}</span>${T('等一下要用到<b>鹽酸</b>，它有腐蝕性。請先按下方「1 戴護目鏡」。', 'We will use <b>hydrochloric acid</b>, which is corrosive. Tap "1 Goggles on" below first.')}</div>`;
      }
      if (S.phase === 1) {
        return `<div><span class="lw-c">${T('步驟 2：', 'Step 2: ')}</span>${T('護目鏡戴好了。按「2 沿玻棒倒蛋白液」：把玻棒插進試管，燒杯尖嘴靠在玻棒上，讓蛋白液沿著玻棒流進 A、B、C，三支一樣多。', 'Goggles are on. Tap "2 Pour egg white": rest the beaker lip on the rod so the egg white runs down into A, B and C, the same amount in each.')}</div>`;
      }
      if (S.phase === 2) {
        return `<div><span class="lw-y">${T('觀察：', 'Observation: ')}</span>${T('三支試管一模一樣：<b>透明、微黃</b>，還會流動。放大鏡裡的蛋白質分子整齊摺疊。', 'The three tubes are identical: <b>clear, slightly yellow</b> and runny. In the magnifier the protein molecules are neatly folded.')}</div><div class="lw-big lw-y">${T('👇 步驟 3：先猜猜看，哪幾支會變白、凝固？', '👇 Step 3: predict first. Which tubes will turn white and solid?')}</div>`;
      }
      if (S.phase === 3) {
        return `<div><span class="lw-c">${T('已記錄你的預測：', 'Prediction saved: ')}</span>${T(g[0], g[1])}。${T('接著按「4 A 放進熱水」開始做。', ' Now tap "4 A into hot water" to start.')}</div>`;
      }
      if (S.phase === 4) {
        return `<div><span class="lw-y">${T('觀察 A：', 'Tube A: ')}</span>${T('放進約 80°C 的熱水，透明的蛋白液變<b>白</b>、<b>凝固</b>了！放大鏡裡，分子的摺疊被熱拆開、纏在一起。', 'In about 80°C hot water the clear egg white turned <b>white</b> and <b>solid</b>! In the magnifier, heat unfolded the molecules and they tangled.')}</div><div>${T('B、C 還沒做，接著按「5」。', 'B and C are still waiting. Tap "5" next.')}</div>`;
      }
      if (S.phase === 5) {
        return `<div><span class="lw-y">${T('觀察 B：', 'Tube B: ')}</span>${T('用滴管在管口正上方滴 5 滴鹽酸，冒出一團團<b>白色凝塊</b>，慢慢沉到底——強酸也讓蛋白質變性了。', '5 drops of HCl fell from right above the tube and <b>white clumps</b> sank to the bottom: strong acid denatured the protein too.')}</div><div>${T('接著做對照組：按「6」。', 'Now the control: tap "6".')}</div>`;
      }
      if (S.phase === 6) {
        return `<div>${judge(S)}</div><div><span class="lw-y">${T('觀察 C：', 'Tube C: ')}</span>${T('滴 5 滴清水（和 B 加的量一樣），<b>一點都沒變</b>。C 是<b>對照組</b>，所以 A、B 的變化不是因為「加了液體」。', '5 drops of water (same amount as B) changed <b>nothing</b>. C is the <b>control</b>, so A and B did not change just because liquid was added.')}</div><div>${T('最後按「7」，看看變不變得回來。', 'Finally tap "7" to see whether it can change back.')}</div>`;
      }
      return `<div>${judge(S)}</div><div><span class="lw-bad">${T('放涼、搖一搖：', 'Cooled and shaken: ')}</span>${T('A、B 都<b>變不回透明</b>——變性是<b>不可逆</b>的，屬於<b>化學變化</b>。', 'A and B <b>never turn clear again</b>: denaturation is <b>irreversible</b>, a <b>chemical change</b>.')}</div><div><span class="lw-ok">${T('結論：', 'Conclusion: ')}</span>${T('<b>高溫、強酸</b>（強鹼也會）會讓蛋白質變性；C 是對照組，證明變化不是因為「加了液體」。', '<b>Heat and strong acid</b> (strong base too) denature protein; control C shows the change is not just from adding liquid.')}</div>`;
    },
    snapshot(S) {
      return {
        phase: S.phase, guess: S.guess, view: S.view, busy: S.seq.busy,
        lvl: S.lvl.map(v => +v.toFixed(2)), k: S.k.map(v => +v.toFixed(2)), aMove: +S.aMove.toFixed(2),
        sedB: +S.sedB.toFixed(2), acidB: +S.acidB.toFixed(2), waterC: +S.waterC.toFixed(2), gog: S.gog
      };
    },
    draw(c, S) {
      O4.backdrop(c, { bench: BENCH });
      const t = S.tt;
      O4.titlePill(c, 1, T('蛋白質變性實驗台：A 加熱・B 加鹽酸・C 清水對照', 'Denaturation Bench: A heat · B HCl · C water (control)'), COL.yellow);

      /* 1. 放大鏡（先畫，虛線引線在試管後面） */
      const vi = S.view, vp = tubePos(S, vi), vLive = S.lvl[vi] > 0.05;
      const dn = S.k[vi] > 0.5;
      O4.loupe(c, LX, LY, LR, vLive ? 1 : 0.35, cc => paintLoupe(cc, S, vi, t), {
        from: [vp.x + TR, vp.top + 76], rim: dn ? COL.coral : COL.teal
      });
      const kv = S.k[vi];
      if (vLive) {
        const st = kv < 0.12 ? T('整齊摺疊', 'Neatly folded') : kv < 0.88 ? T('摺疊被拆開中…', 'Unfolding…') : T('被拆開、纏在一起', 'Unfolded & tangled');
        O4.P(c, 1, st, LX, 104, kv > 0.5 ? COL.coral : COL.teal, 22, 'center', false, 330);
        O4.P(c, 1, T('試管 ' + NAMES[vi] + ' 的蛋白質分子', 'Protein in tube ' + NAMES[vi]), LX, 424, COL.white, 22, 'center', false, 330);
      } else {
        O4.P(c, 1, T('先倒入蛋白液', 'Pour egg white first'), LX, 424, COL.dim, 22, 'center', false, 330);
      }

      /* 2. 試管架、試管、熱水浴 */
      drawRack(c);
      for (let i = 0; i < 3; i++) drawTube(c, S, i, t);
      drawHotBath(c, S, t);

      /* 3. 還插在試管裡的玻棒（正在倒的那支由 pourAlongRod 自己畫） */
      for (let i = 0; i < 3; i++) {
        if (S.rodK[i] <= 0.02) continue;
        if (S.bkA > 0.02 && S.pr.idx === i && S.phase === 1) continue;
        const r = rodOf(i), dy = -(1 - S.rodK[i]) * 100;
        O4.glassRod(c, r.tx, r.ty + dy, r.bx, r.by + dy, { a: S.rodK[i] * (1 - S.rodOut) });
      }

      for (let i = 0; i < 3; i++) drawTubeTop(c, S, i);

      /* 4. 滴管、液滴、水花 */
      const dr = S.dr;
      if (dr.a > 0.02) {
        dropper(c, dr.x, dr.y, { a: dr.a, sq: dr.sq, fill: dr.fill, hang: dr.hang, liq: dr.kind === 'hcl' ? 'rgba(215,238,130,0.88)' : 'rgba(120,210,255,0.85)' });
      }
      if (S.fall.on) {
        const col = dr.kind === 'hcl' ? 'rgba(215,238,130,0.95)' : 'rgba(120,210,255,0.95)';
        c.save(); c.fillStyle = col;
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

      /* 5. 試劑瓶（畫在滴管後面，滴管尖端伸進去時看起來在瓶內） */
      drawVial(c, VIAL_HCL, 'rgba(215,238,130,0.52)', T('鹽酸', 'HCl'), COL.coral);
      drawVial(c, VIAL_H2O, 'rgba(120,205,255,0.46)', T('清水', 'Water'), COL.teal);

      /* 6. 蛋白液燒杯＋沿玻棒流入（最上層） */
      if (S.bkA > 0.02) {
        const ret = O4.pourAlongRod(c, pourOpts(S, S.pr.idx, S.bkA, t));
        if (ret) {
          O4.P(c, S.bkA, T('蛋白液', 'Egg white'), Math.max(96, ret.ox - 54), Math.max(112, ret.oy - 52), COL.yellow, 22, 'center', false, 150);
        }
      }

      /* 7. 底部標籤與狀態 */
      const caps = [
        [S.phase >= 4 && S.aMove < 0.02, T('加熱', 'Heat'), COL.coral],
        [S.phase >= 5, T('鹽酸', 'HCl'), COL.yellow],
        [S.phase >= 6, T('清水', 'Water'), COL.teal]
      ];
      caps.forEach((cp, i) => { if (cp[0]) O4.T(c, 1, cp[1], TUBE_X[i], 484, cp[2], 22, 'center', false, 84); });
      if (S.phase >= 6) O4.T(c, 1, T('（對照組）', '(control)'), TUBE_X[2], 510, COL.teal, 22, 'center', false, 130);
      O4.T(c, 1, T('熱水', 'Hot water'), HOT_X, 484, COL.coral, 22, 'center', false, 130);
      O4.T(c, 1, T('約 80°C', '≈ 80°C'), HOT_X, 510, COL.coral, 22, 'center', true, 130);
      if (S.tempShow) {
        const tmp = Math.round(lerp(80, 25, ease(S.coolK)));
        O4.P(c, 1, T('A 放涼中：', 'A cooling: ') + tmp + '°C', TUBE_X[0] + 40, 236, tmp > 40 ? COL.coral : COL.teal, 22, 'center', true, 250);
      }

      /* 8. 護目鏡狀態（右下） */
      const gp = S.gogPulse, gs = 1 + 0.4 * Math.sin(gp * Math.PI);
      O4.panel(c, 614, 466, 316, 58, { col: S.gog > 0.5 ? COL.green : 'rgba(246,243,234,0.3)', bg: 'rgba(11,26,21,0.72)' });
      if (gp > 0.02 && gp < 0.98) {
        c.save(); c.strokeStyle = 'rgba(51,204,153,' + (0.7 * (1 - gp)).toFixed(3) + ')'; c.lineWidth = 3;
        c.beginPath(); c.arc(664, 495, 24 + gp * 40, 0, TAU); c.stroke(); c.restore();
      }
      O4.goggles(c, 664, 495, { s: 0.9 * gs, on: S.gog > 0.5 });
      O4.T(c, 1, S.gog > 0.5 ? T('護目鏡：已戴 ✔', 'Goggles: on ✔') : T('護目鏡：還沒戴', 'Goggles: not on'), 722, 495, S.gog > 0.5 ? COL.green : COL.coral, 22, 'left', false, 200);
    }
  });
})();
