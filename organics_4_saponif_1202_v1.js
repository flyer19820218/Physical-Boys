/* ==================================================================
   organics_4_saponif_1202_v1.js ｜ 皂化反應：油脂＋氫氧化鈉 → 肥皂＋甘油（cvs-saponif，960×540）
   四步：
     1 油和鹼水分兩層：左上護具卡（護目鏡、手套、⚠ 氫氧化鈉有腐蝕性）→ 沙拉油、氫氧化鈉溶液依序「端起 → 尖脣貼玻棒
       → 沿玻棒倒入 → 退回」（O4.pourAlongRod）→ 油在上、鹼水在下；放大鏡：油脂分子（三酸甘油酯）在上層，
       Na⁺、OH⁻、H₂O 在下層，交界虛線，分子在各自層內抖動 →「互不相溶」印章
     2 酒精助溶劑：沿玻棒加入酒精（浮在最上層）→ 玻棒攪拌、三層混成一層；放大鏡：酒精分子落入、交界線消失、
       分子互相穿插，酒精分子與油脂、水分子之間出現吸引虛線 → 左卡「✔ 助溶劑／✕ 催化劑」
     3 加熱攪拌到沒酒精味：小燒杯升起 → 三腳架、陶瓷纖維網、熱水浴、酒精燈出現 → 小燒杯放進熱水浴（水面上升）
       → 點燈、隔水加熱、持續攪拌；混合液變稠、液面因酒精揮發略降；酒精蒸氣上升；三次搧聞（氣流箭頭＋氣味波紋）
       濃 → 淡 → 聞不到 → ✔ 反應完成；放大鏡：酒精分子一顆顆離開液體
     4 微觀：1 個三酸甘油酯（與 nutri 第 4 步同色同形）＋3 個 NaOH → OH⁻ 靠近酯基、酯鍵斷開（火花）、
       H 轉到甘油的 O 上成為 −OH、三條脂肪酸帶著 −COO⁻（藍色負電光環）滑開、Na⁺ 一顆顆貼上
       → 3 個肥皂小蝌蚪（O4.saponifSoap）＋1 個甘油；下方文字式各項依序亮起
   【示意／簡化（黃區）】
     ① 所有分子為平面球棒示意：原子大小、鍵長、角度不按比例；脂肪酸碳數（14）與尾巴擺動為示意。
     ② 放大鏡內分子個數只是示意（2 個油脂、4 組 Na⁺／OH⁻、6 個水、4 個酒精），不代表真實比例。
     ③ 第 4 步的反應過程（OH⁻ 先接到羧基 C、H 轉給甘油的 O）只畫「淨結果」：OH⁻ 的 O 留在羧酸根、H 變成甘油的 −OH；
        不畫中間體與質子轉移細節。三個酯鍵依序斷開也只是動畫安排。
     ④ 加熱時間被壓縮在幾秒內；氣味波紋與「濃→淡→聞不到」三段為示意。酒精揮發使液面略降為示意。
     ⑤ 酒精助溶：以「酒精分子穿插在油脂與水之間＋吸引虛線」示意，不談極性。
   draw 為時間純函式（只看 s.n / s.u / s.t），粒子一律用 W5.hash＋解析式；不畫手（容器、玻棒自己移動，搧聞用氣流箭頭）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O4 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = O4.L, T = O4.T, P = O4.P, fin = O4.fin, withA = O4.withA, mixHex = O4.mixHex;

  const GLY = '#ffd27a', NA = '#ffb347', NEG = '#4dd2ff', WATER_LBL = '#8fd8ff', ALC_COL = '#cfe6ff';

  /* ── 小工具 ── */
  const back = k => { k = clamp01(k); const s = 1.70158; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
  const bump = (u, a, b, c2, d) => seg(u, a, b) * (1 - seg(u, c2, d));
  const qb = (p0, p1, p2, k) => { const m = 1 - k; return { x: m * m * p0.x + 2 * m * k * p1.x + k * k * p2.x, y: m * m * p0.y + 2 * m * k * p1.y + k * k * p2.y }; };

  function spark(c, x, y, k, col) {
    if (k <= 0.01 || k >= 0.99) return;
    const a = 1 - k;
    c.save();
    W5.glow(c, x, y, 12 + 22 * k, col || COL.yellow, 0.75 * a);
    c.lineCap = 'round'; c.lineWidth = 2.4;
    c.strokeStyle = 'rgba(255,246,200,' + (0.95 * a).toFixed(3) + ')';
    for (let i = 0; i < 8; i++) {
      const an = i / 8 * TAU + 0.3, r0 = 5 + 12 * k, r1 = 10 + 22 * ease(k);
      c.beginPath(); c.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); c.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); c.stroke();
    }
    c.restore();
  }
  function glyph(c, x, y, r, plus, col) {
    c.strokeStyle = col; c.lineWidth = Math.max(1.6, r * 0.22); c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - r * 0.45, y); c.lineTo(x + r * 0.45, y);
    if (plus) { c.moveTo(x, y - r * 0.45); c.lineTo(x, y + r * 0.45); }
    c.stroke();
  }
  function naIon(c, x, y, r, a, glowCol) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (glowCol) W5.glow(c, x, y, r * 2.4, glowCol, 0.45);
    W5.ball(c, x, y, r, NA);
    c.lineWidth = 1.5; c.strokeStyle = '#7a4a10'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    glyph(c, x, y, r, true, '#3a2208');
    c.restore();
  }
  /* OH⁻：O 珊瑚紅＋H 米白（H 在 ang 方向）＋負電小記號 */
  function ohIon(c, x, y, r, ang, a, o) {
    if (a <= 0.02) return;
    o = o || {};
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (o.glow) W5.glow(c, x, y, r * 2.6, o.glow, 0.45);
    const hx = x + Math.cos(ang) * r * 1.15, hy = y + Math.sin(ang) * r * 1.15;
    if (!o.noH) {
      O4.bond(c, x, y, hx, hy, { lw: Math.max(2, r * 0.25) });
      O4.atom(c, hx, hy, 'H', r * 0.66, { label: false });
    }
    O4.atom(c, x, y, 'O', r, { label: false });
    if (!o.noMinus) {
      const mx = x - Math.cos(ang) * r * 1.05 + 2, my = y - Math.sin(ang) * r * 1.05 - r * 0.5;
      c.fillStyle = 'rgba(11,26,21,0.85)'; c.beginPath(); c.arc(mx, my, r * 0.5, 0, TAU); c.fill();
      glyph(c, mx, my, r * 0.75, false, NEG);
    }
    c.restore();
  }
  /* 酒精 C₂H₅OH（示意：C–C–O–H 一串；s＝縮放） */
  function ethanol(c, x, y, s, ang, a, glowCol) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.translate(x, y); c.rotate(ang); c.scale(s, s);
    if (glowCol) W5.glow(c, 0, 0, 30, glowCol, 0.4);
    O4.bond(c, -18, 0, -6, -6, { lw: 3 }); O4.bond(c, -6, -6, 7, 0, { lw: 3 }); O4.bond(c, 7, 0, 17, -7, { lw: 2.6 });
    O4.atom(c, -18, 0, 'C', 7.5, { label: false });
    O4.atom(c, -6, -6, 'C', 7.5, { label: false });
    O4.atom(c, 17, -7, 'H', 4.8, { label: false });
    O4.atom(c, 7, 0, 'O', 7.5, { label: false });
    c.restore();
  }

  /* ── 三酸甘油酯（與 nutri 第 4 步同色同形：甘油骨架 C、酯基 O、脂肪酸鏈 14 C）──
     (x, y)＝甘油中間的 C；全尺寸時三列在 y−75、y、y+75。
     o.s 縮放、o.t、o.ph；o.ester[j] 酯鍵（0..1）、o.head[j] {dx,dy} 第 j 條脂肪酸的頭（羧基 C）相對位移、
     o.o2[j] / o.halo[j] / o.na[j]、o.gH[j] 甘油 O 上的 H（0..1）、o.dxG 甘油骨架位移 */
  const ROW = [-75, 0, 75];
  function drawFat(c, x, y, o) {
    o = o || {};
    const s = o.s || 1, t = o.t || 0, ph = o.ph || 0, a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.translate(x, y); c.scale(s, s);
    const dxG = o.dxG || 0;
    const gp = o.gap || 75, RW = [-gp, 0, gp];
    /* 甘油骨架 */
    c.save(); c.translate(dxG, 0);
    W5.glow(c, 0, 0, 110, GLY, 0.12 + 0.05 * Math.sin(t * 2 + ph));
    c.fillStyle = 'rgba(255,210,122,0.22)'; W5.rr(c, -26, -gp - 27, 52, 2 * gp + 46, 18); c.fill();
    c.strokeStyle = GLY; c.lineWidth = 2.2; c.stroke();
    for (let j = 0; j < 2; j++) O4.bond(c, 0, RW[j], 0, RW[j + 1], { lw: 4 });
    RW.forEach((ry, j) => {
      O4.bond(c, 0, ry, 50, ry, { lw: 4 });
      const gh = o.gH ? clamp01(o.gH[j]) : 0;
      if (gh > 0.02) {
        O4.bond(c, 50, ry, 68, ry - 13, { lw: 3, a: gh });
        O4.atom(c, 68, ry - 13, 'H', 9, { label: false, a: gh });
      }
      O4.atom(c, 50, ry, 'O', 14, { glow: o.oGlow && o.oGlow[j] ? COL.yellow : null });
      O4.atom(c, 0, ry, 'C', 17);
    });
    c.restore();
    /* 三條脂肪酸（羧基 C 為頭） */
    for (let j = 0; j < 3; j++) {
      const hd = o.head && o.head[j] ? o.head[j] : { dx: 0, dy: 0 };
      const hx = 90 + hd.dx, hy = RW[j] + hd.dy;
      const es = o.ester ? clamp01(o.ester[j]) : 1;
      if (es > 0.02) O4.bond(c, 50 + dxG, RW[j], hx, hy, { lw: 3.5, a: es });
      O4.saponifSoap(c, hx, hy, {
        t, ph: ph + j * 1.1, o2: o.o2 ? o.o2[j] : 0, halo: o.halo ? o.halo[j] : 0, na: o.na ? o.na[j] : 0
      });
    }
    c.restore();
  }

  /* ================================================================
     實驗台共用（第 1～3 步）
     ================================================================ */
  const BENCH = 470;
  const BX = 360, BW = 120, BH = 150;                 /* 小燒杯中心 x、外寬、外高 */
  const H_NA = 40, H_OIL = 34, H_ALC = 24, H_EVAP = 15;
  const VR = 26, VH = 80;
  const OFF_ROD = { tx: -300, ty: -300, bx: -300, by: -200 };
  const VES = [
    { x: 70, zh: '沙拉油', en: 'Oil', f0: 0.62, f1: 0.16, colTop: 'rgba(255,222,110,0.92)', col: 'rgba(247,196,64,0.88)', mer: 'rgba(255,240,170,0.62)', lab: COL.yellow, step: 1, t0: 0.9 },
    { x: 160, zh: '氫氧化鈉', en: 'NaOH', f0: 0.62, f1: 0.16, colTop: 'rgba(190,225,255,0.86)', col: 'rgba(150,200,250,0.80)', mer: 'rgba(230,246,255,0.6)', lab: COL.coral, step: 1, t0: 3.6 },
    { x: 250, zh: '酒精', en: 'Alcohol', f0: 0.58, f1: 0.2, colTop: 'rgba(238,246,255,0.78)', col: 'rgba(205,225,250,0.70)', mer: 'rgba(240,250,255,0.6)', lab: ALC_COL, step: 2, t0: 0.4 }
  ];
  /* 一次倒液：端起 → 靠近（尖脣貼玻棒）→ 倒 → 退回 → 放下 */
  function pourPh(s, v) {
    const before = s.n < v.step, after = s.n > v.step;
    const u = before ? -1 : after ? 99 : s.u, t0 = v.t0;
    return {
      lift: seg(u, t0, t0 + 0.3), app: seg(u, t0 + 0.25, t0 + 0.8), pour: seg(u, t0 + 0.8, t0 + 2.0),
      back: seg(u, t0 + 2.05, t0 + 2.45), down: seg(u, t0 + 2.4, t0 + 2.7)
    };
  }
  const pourActive = q => q.lift > 0 && q.down < 1;

  function rodAt(by, stir, t) {
    const ph = t * 5.2;
    const dx = Math.sin(ph) * 24 * stir, dy = Math.cos(ph) * 3 * stir;
    const bx = BX + 14, bby = by - 12;
    return { bx: bx + dx, by: bby + dy, tx: bx - 56 + dx * 0.16, ty: bby - 200 };
  }

  function drawVessel(c, v, q, rod, surfY, t, a) {
    const act = pourActive(q);
    const restY = BENCH - VH, liftY = 300;
    let fy = lerp(restY, liftY, ease(q.lift));
    if (q.back >= 1) fy = lerp(liftY, restY, ease(q.down));
    let f0, f1, pourP, appP;
    if (!act) {
      const lv = q.down >= 1 ? v.f1 : v.f0;
      f0 = f1 = lv; pourP = 0; appP = 0;
    } else if (q.back > 0) {
      f0 = f1 = v.f1; pourP = 0; appP = 1 - q.back;
    } else {
      f0 = v.f0; f1 = v.f1; pourP = q.pour; appP = q.app;
    }
    O4.pourAlongRod(c, {
      rod: act ? rod : OFF_ROD, uLip: 0.15, kind: 'beaker', R: VR, H: VH,
      fill0: f0, fill1: f1, approachP: appP, pourP, a,
      from: { x: v.x, y: fy, ang: 1e-6 },
      colTop: v.colTop, col: v.col, meniscusCol: v.mer, surfY, t
    });
    /* 試劑名稱（容器在桌上時顯示） */
    const la = a * (1 - ease(q.lift)) + a * ease(q.down) * (q.back >= 1 ? 1 : 0);
    T(c, Math.min(a, la), L(v.zh, v.en), v.x, restY - 20, v.lab, 22, 'center', false, 92);
  }

  function band(c, x0, w, yTop, yBot, col, amp, ph) {
    if (yBot - yTop < 0.4) return;
    c.fillStyle = col; c.beginPath(); c.moveTo(x0, yBot); c.lineTo(x0, yTop + Math.sin(ph) * amp);
    for (let x = x0; x <= x0 + w + 0.1; x += 6) c.lineTo(x, yTop + Math.sin((x - x0) * 0.1 + ph) * amp);
    c.lineTo(x0 + w, yBot); c.closePath(); c.fill();
  }

  /* 小燒杯：st = { na, oil, alc（各層高 px）, mix 0..1, paste 0..1, evap px, stir 0..1, heat 0..1 } */
  function liquidH(st) { return st.na + st.oil + st.alc - (st.evap || 0); }
  function drawBeaker(c, by, st, t) {
    const x0 = BX - BW / 2 + 3, w = BW - 6, bot = by - 3;
    const k = st.stir || 0, amp = 0.8 + 2.2 * k * (1 - 0.6 * (st.paste || 0)), ph = t * 3;
    const mix = clamp01(st.mix || 0);
    c.save();
    W5.rr(c, BX - BW / 2 + 3, by - BH + 2, BW - 6, BH - 5, 6); c.clip();
    if (mix < 0.995) {
      c.save(); c.globalAlpha *= 1 - mix;
      let y = bot;
      if (st.na > 0.2) { band(c, x0, w, y - st.na, bot, 'rgba(150,200,255,0.55)', 0.7, ph); y -= st.na; }
      if (st.oil > 0.2) { band(c, x0, w, y - st.oil, y + 0.6, 'rgba(255,208,80,0.84)', 0.7, ph + 1); y -= st.oil; }
      if (st.alc > 0.2) band(c, x0, w, y - st.alc, y + 0.6, 'rgba(228,240,255,0.46)', amp, ph + 2);
      /* 油水交界的亮線 */
      if (st.na > 2 && st.oil > 2) {
        c.strokeStyle = 'rgba(255,250,220,0.55)'; c.lineWidth = 1.6;
        c.beginPath();
        for (let x = x0; x <= x0 + w; x += 6) { const yy = bot - st.na + Math.sin((x - x0) * 0.1 + ph) * 0.7; x === x0 ? c.moveTo(x, yy) : c.lineTo(x, yy); }
        c.stroke();
      }
      c.restore();
    }
    const H = liquidH(st);
    if (mix > 0.005 && H > 0.5) {
      c.save(); c.globalAlpha *= mix;
      const pk = clamp01(st.paste || 0);
      const col = 'rgba(' + Math.round(lerp(236, 246, pk)) + ',' + Math.round(lerp(216, 238, pk)) + ',' + Math.round(lerp(150, 200, pk)) + ',' + lerp(0.8, 0.95, pk).toFixed(3) + ')';
      band(c, x0, w, bot - H, bot, col, amp, ph + 0.5);
      /* 混合中的黃色油絲與藍色鹼水絲（攪拌時還沒完全混勻） */
      const swirl = Math.sin(mix * Math.PI);
      if (swirl > 0.02) {
        c.lineWidth = 3; c.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
          const yy = bot - H * (0.15 + 0.13 * i), a0 = t * 4 + i * 1.7;
          c.strokeStyle = i % 2 ? 'rgba(255,200,70,' + (0.7 * swirl).toFixed(3) + ')' : 'rgba(140,195,255,' + (0.6 * swirl).toFixed(3) + ')';
          c.beginPath(); c.ellipse(BX + 2, yy, 34 + 8 * (i % 3), 4, 0, a0, a0 + 1.9); c.stroke();
        }
      }
      c.restore();
    }
    /* 攪拌漩渦 */
    if (k > 0.05 && H > 8) {
      c.strokeStyle = 'rgba(255,255,255,' + (0.36 * k).toFixed(3) + ')'; c.lineWidth = 1.8;
      for (let q = 0; q < 3; q++) {
        const an = t * 4.6 + q * 2.1;
        c.beginPath(); c.ellipse(BX + 4, bot - H * (0.28 + q * 0.22), 26 + q * 7, 3.4, 0, an, an + 1.5); c.stroke();
      }
    }
    /* 加熱時的小氣泡 */
    const hb = st.heat || 0;
    if (hb > 0.05 && H > 6) {
      c.strokeStyle = 'rgba(240,250,255,0.7)'; c.lineWidth = 1.3;
      for (let i = 0; i < 8; i++) {
        const uu = (t * 0.5 + i / 8) % 1, bxx = BX + (hash(i * 7.7) * 2 - 1) * 42;
        c.globalAlpha = Math.sin(uu * Math.PI) * 0.8 * Math.min(1, hb * 2);
        c.beginPath(); c.arc(bxx, bot - uu * (H - 2), 1.6 + hash(i) * 1.8, 0, TAU); c.stroke();
      }
      c.globalAlpha = 1;
    }
    c.restore();
    O4.beaker(c, BX, by, BW, BH, {});
  }

  /* ── 放大鏡內容（基準半徑 150，座標以鏡心為原點）── */
  const FAT_L = [{ s: [-108, -78], m: [-128, -40] }, { s: [12, -38], m: [-46, 54] }];
  const WAT_L = [{ s: [-75, 46], m: [12, -96] }, { s: [-45, 128], m: [72, -58] }, { s: [20, 44], m: [104, 2] },
                 { s: [55, 86], m: [96, 74] }, { s: [-80, 90], m: [-96, 98] }, { s: [10, 90], m: [32, -18] }];
  const NA_L = [{ s: [-115, 42], m: [-62, -102] }, { s: [-35, 86], m: [58, -112] }, { s: [65, 42], m: [124, 42] }, { s: [100, 86], m: [-10, 116] }];
  const OH_L = [{ s: [-120, 86], m: [-132, 30] }, { s: [-30, 42], m: [132, -38] }, { s: [110, 46], m: [52, 112] }, { s: [0, 130], m: [-100, 62] }];
  const ETH_L = [{ s: [-48, -128], m: [30, -64] }, { s: [2, -136], m: [-80, 10] }, { s: [52, -118], m: [82, 26] }, { s: [92, -96], m: [-60, 126] }];
  const FAT_S = 0.24;

  /* 脂肪酸鏈末端附近的錨點（給酒精吸引虛線用） */
  function fatAnchors(p) {
    const out = [];
    ROW.forEach(r => { out.push([p[0] + (90 + 300) * FAT_S, p[1] + r * FAT_S]); out.push([p[0] + (90 + 150) * FAT_S, p[1] + r * FAT_S]); });
    return out;
  }

  /* st: { mix, eth(0..1 酒精落入), evap(0..1 酒精逸出), heat, labels(0..1), t } */
  function paintLoupe(c, cx, cy, r, st) {
    const t = st.t, mx = ease(clamp01(st.mix)), sc = r / 150;
    const jit = 2.2 + 3.2 * (st.heat || 0), sp = 1 + 1.6 * (st.heat || 0);
    c.save(); c.translate(cx, cy); c.scale(sc, sc);
    /* 底色 */
    const sepA = 1 - mx;
    if (sepA > 0.02) {
      c.fillStyle = 'rgba(255,208,84,' + (0.14 * sepA).toFixed(3) + ')'; c.fillRect(-150, -150, 300, 160);
      c.fillStyle = 'rgba(150,200,255,' + (0.17 * sepA).toFixed(3) + ')'; c.fillRect(-150, 10, 300, 140);
      if (st.eth > 0.02) { c.fillStyle = 'rgba(228,240,255,' + (0.10 * sepA * st.eth).toFixed(3) + ')'; c.fillRect(-150, -150, 300, 44); }
      c.save(); c.globalAlpha *= sepA;
      c.setLineDash([7, 6]); c.lineDashOffset = -t * 14;
      c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 2.2;
      c.beginPath(); for (let x = -150; x <= 150; x += 10) { const yy = 10 + Math.sin(x * 0.05 + t * 1.6) * 2; x === -150 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke();
      c.restore();
    }
    if (mx > 0.02) { c.fillStyle = 'rgba(240,225,170,' + (0.10 * mx + 0.05 * (st.heat || 0)).toFixed(3) + ')'; c.fillRect(-150, -150, 300, 300); }

    const J = (i, k) => [Math.sin(t * 1.7 * sp + i * 2.1 + k) * jit, Math.cos(t * 1.5 * sp + i * 1.3 + k * 0.7) * jit];
    const pos = (d, i, k) => { const j = J(i, k); return [lerp(d.s[0], d.m[0], mx) + j[0], lerp(d.s[1], d.m[1], mx) + j[1]]; };

    /* 水分子 */
    const wpos = WAT_L.map((d, i) => pos(d, i, 0.3));
    wpos.forEach((p, i) => O4.water(c, p[0], p[1], 7.5, Math.PI / 2 + 0.5 * Math.sin(t * 1.4 + i), {}));
    /* 油脂分子 */
    const fpos = FAT_L.map((d, i) => { const j = J(i, 5); return [lerp(d.s[0], d.m[0], mx) + j[0] * 0.6, lerp(d.s[1], d.m[1], mx) + j[1] * 0.6]; });
    fpos.forEach((p, i) => drawFat(c, p[0], p[1], { s: FAT_S, t: t * sp, ph: i * 1.9 }));
    /* Na⁺、OH⁻ */
    NA_L.forEach((d, i) => { const p = pos(d, i, 2.2); naIon(c, p[0], p[1], 8.5, 1); });
    OH_L.forEach((d, i) => { const p = pos(d, i, 3.7); ohIon(c, p[0], p[1], 8.5, -0.6 + 0.4 * Math.sin(t + i), 1); });

    /* 酒精分子：落入 → 穿插 → 加熱逸出 */
    if (st.eth > 0.01) {
      ETH_L.forEach((d, i) => {
        const dk = ease(clamp01(st.eth * 1.6 - i * 0.2));
        if (dk <= 0.01) return;
        const ev = ease(clamp01((st.evap || 0) * 1.7 - i * 0.22));
        let p = pos(d, i, 6.1);
        p = [p[0], lerp(-185, p[1], dk)];
        p = [p[0] + ev * (i % 2 ? 26 : -22), p[1] - ev * 240];
        const ea = dk * (1 - ev);
        /* 吸引虛線：酒精 ↔ 最近的水分子、最近的油脂鏈 */
        const br = mx * (1 - ev) * ea;
        if (br > 0.05) {
          let bw = null, bd = 1e9;
          wpos.forEach(w => { const dd = Math.hypot(w[0] - p[0], w[1] - p[1]); if (dd < bd) { bd = dd; bw = w; } });
          let bf = null, bfd = 1e9;
          fpos.forEach(f => fatAnchors(f).forEach(q => { const dd = Math.hypot(q[0] - p[0], q[1] - p[1]); if (dd < bfd) { bfd = dd; bf = q; } }));
          c.save(); c.globalAlpha *= br; c.setLineDash([4, 4]); c.lineDashOffset = -t * 10; c.lineWidth = 2.2;
          if (bw && bd < 90) { c.strokeStyle = WATER_LBL; c.beginPath(); c.moveTo(p[0] + 8, p[1] - 2); c.lineTo(bw[0], bw[1]); c.stroke(); }
          if (bf && bfd < 110) { c.strokeStyle = COL.yellow; c.beginPath(); c.moveTo(p[0] - 16, p[1]); c.lineTo(bf[0], bf[1]); c.stroke(); }
          c.restore();
        }
        ethanol(c, p[0], p[1], 1.1, 0.25 * Math.sin(t * 1.3 + i) - 0.15, ea, ev > 0.05 ? '#bfe8ff' : (dk < 1 ? '#bfe8ff' : null));
      });
    }

    c.restore();
    /* 鏡內小標（粒子小標 18px，用世界座標畫） */
    const la = (st.labels || 0) * sepA;
    if (la > 0.02) {
      T(c, la, L('油層', 'Oil'), cx - 118 * sc, cy - 4 * sc, COL.yellow, 18, 'center', false, 60);
      T(c, la, L('鹼水層', 'NaOH(aq)'), cx - 10 * sc, cy + 20 * sc, '#9cc8ff', 18, 'center', false, 96);
    }
  }

  /* 左上資訊卡底 */
  const CARD = { x: 20, y: 86, w: 262, h: 128 };
  function glove(c, x, y, s, flip) {
    c.save(); c.translate(x, y); c.scale(s * (flip ? -1 : 1), s);
    c.fillStyle = '#4ba9de'; c.strokeStyle = O4.INK; c.lineWidth = 2.2; c.lineJoin = 'round';
    W5.rr(c, -9, 7, 18, 8, 2); c.fill(); c.stroke();
    W5.rr(c, -10, -13, 20, 22, 7); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(-11, -2, 4, 8, 0.3, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(11,26,21,0.4)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(-3, -12); c.lineTo(-3, -5); c.moveTo(3, -12); c.lineTo(3, -5); c.stroke();
    c.restore();
  }
  function safetyCard(c, a, t, pop) {
    if (a <= 0.02) return;
    const pk = back(clamp01(pop));
    c.save();
    c.translate(CARD.x + CARD.w / 2, CARD.y + CARD.h / 2); c.scale(pk, pk); c.translate(-(CARD.x + CARD.w / 2), -(CARD.y + CARD.h / 2));
    O4.panel(c, CARD.x, CARD.y, CARD.w, CARD.h, { a, col: COL.coral });
    withA(c, a, () => {
      const bob = Math.sin(t * 2.6) * 2.5;
      O4.goggles(c, 92, 122 + bob, { s: 0.95, on: true });
      glove(c, 192, 124 - bob, 1.15, false);
      glove(c, 228, 124 + bob, 1.15, true);
      W5.glow(c, 151, 162, 70, COL.coral, 0.08 + 0.06 * Math.sin(t * 4));
    });
    T(c, a, L('⚠ 氫氧化鈉有腐蝕性', '⚠ NaOH is corrosive'), 151, 162, COL.coral, 22, 'center', false, 244);
    T(c, a, L('戴護目鏡和手套', 'Wear goggles + gloves'), 151, 194, COL.white, 22, 'center', false, 244);
    c.restore();
  }

  /* 第 1～2 步的燒杯狀態 */
  function layersAt(s) {
    const qo = pourPh(s, VES[0]), qn = pourPh(s, VES[1]), qa = pourPh(s, VES[2]);
    return { oil: H_OIL * qo.pour, na: H_NA * qn.pour, alc: H_ALC * qa.pour, qo, qn, qa };
  }

  /* ================================================================
     第 1 步：油和鹼水分兩層
     ================================================================ */
  const LP1 = { x: 760, y: 262, r: 150 };
  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 1, 0, 0.4), L('油和氫氧化鈉溶液互不相溶：倒在一起分成兩層', 'Oil and NaOH solution don\'t mix: they split into two layers'), COL.yellow);
    safetyCard(c, fin(s, 1, 0.25, 0.4), t, seg(u, 0.25, 0.7));

    const ly = layersAt(s);
    const st = { na: ly.na, oil: ly.oil, alc: 0, mix: 0, stir: 0 };
    const surfY = BENCH - 3 - liquidH(st);
    const rod = rodAt(BENCH, 0, t);
    const anyAct = pourActive(ly.qo) || pourActive(ly.qn);
    /* 桌上待命的容器（先畫，倒液中的最後畫） */
    const vA = 1;
    if (!pourActive(ly.qo)) drawVessel(c, VES[0], ly.qo, rod, surfY, t, vA);
    if (!pourActive(ly.qn)) drawVessel(c, VES[1], ly.qn, rod, surfY, t, vA);
    drawVessel(c, VES[2], pourPh(s, VES[2]), rod, surfY, t, vA);
    drawBeaker(c, BENCH, st, t);
    if (!anyAct) O4.glassRod(c, rod.tx, rod.ty, rod.bx, rod.by);
    /* 鹼水從玻棒底端流進杯底、往下沉到油層下方的小液滴 */
    if (ly.qn.pour > 0.02 && ly.qn.pour < 0.98 && ly.oil > 4) {
      for (let i = 0; i < 5; i++) {
        const k = (t * 1.4 + i / 5) % 1;
        const x = BX + 18 + (hash(i * 3.1) - 0.5) * 30, y = lerp(BENCH - 3 - ly.na - ly.oil + 4, BENCH - 3 - ly.na * 0.5, k);
        c.fillStyle = 'rgba(170,215,255,' + (0.85 * Math.sin(k * Math.PI)).toFixed(3) + ')';
        c.beginPath(); c.ellipse(x, y, 3.2, 4.2, 0, 0, TAU); c.fill();
      }
    }
    if (pourActive(ly.qo)) drawVessel(c, VES[0], ly.qo, rod, surfY, t, vA);
    if (pourActive(ly.qn)) drawVessel(c, VES[1], ly.qn, rod, surfY, t, vA);

    /* 層標籤 */
    const oilY = BENCH - 3 - ly.na - ly.oil / 2, naY = BENCH - 3 - ly.na / 2;
    const lOil = seg(u, 2.6, 3.0), lNa = seg(u, 5.6, 6.0);
    withA(c, Math.max(lOil, lNa), () => {
      c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 2;
      if (lOil > 0.02) { c.globalAlpha = lOil; c.beginPath(); c.moveTo(BX + BW / 2 + 2, oilY); c.lineTo(BX + BW / 2 + 12, oilY); c.stroke(); }
      if (lNa > 0.02) { c.globalAlpha = lNa; c.beginPath(); c.moveTo(BX + BW / 2 + 2, naY); c.lineTo(BX + BW / 2 + 12, naY); c.stroke(); }
    });
    T(c, lOil, L('油（上層）', 'Oil (top)'), BX + BW / 2 + 18, oilY, COL.yellow, 22, 'left', false, 168);
    T(c, lNa, L('鹼水（下層）', 'NaOH (bottom)'), BX + BW / 2 + 18, naY, '#9cc8ff', 22, 'left', false, 168);

    /* 放大鏡 */
    const lk = fin(s, 1, 6.0, 0.6);
    const lr = LP1.r * (0.6 + 0.4 * ease(lk));
    O4.loupe(c, LP1.x, LP1.y, lr, lk, cc => paintLoupe(cc, LP1.x, LP1.y, lr, { mix: 0, eth: 0, t, labels: seg(u, 6.6, 7.0) }), { from: [BX - 22, BENCH - 3 - ly.na - Math.max(ly.oil, 8) + 8] });
    T(c, seg(u, 6.8, 7.2), L('分子各待在自己那一層', 'Each stays in its own layer'), LP1.x, 440, COL.white, 22, 'center', false, 330);
    O4.stamp(c, L('互不相溶 ➔ 分兩層', 'Immiscible ➔ 2 layers'), 450, 168, COL.coral, seg(u, 7.6, 8.1), 1, 24, 300);

    O4.caption(c, fin(s, 1, 9.2, 0.5), L('油在上層、鹼水在下層：兩者互不相溶，只在交界面碰得到', 'Oil on top, NaOH solution below: they don\'t mix and only meet at the boundary'), COL.yellow);
  }

  /* ================================================================
     第 2 步：酒精是助溶劑
     ================================================================ */
  function drawStep2(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 2, 0, 0.4), L('加入酒精當「助溶劑」：攪拌後兩層混成一層', 'Add alcohol as a co-solvent: stir and the layers become one'), COL.teal);

    /* 左卡：先留著護具卡，後換成「助溶劑／催化劑」 */
    const sw = seg(u, 6.3, 6.7);
    safetyCard(c, 1 - sw, t, 1);
    const ca = seg(u, 6.6, 7.0);
    if (ca > 0.02) {
      O4.panel(c, CARD.x, CARD.y, CARD.w, CARD.h, { a: ca, col: COL.teal, lw: 2.2 + 2 * bump(u, 6.6, 6.8, 7.0, 7.5) });
      const r1 = seg(u, 6.9, 7.3), r2 = seg(u, 7.6, 8.0);
      O4.okBadge(c, 52, 126, 17, true, r1);
      T(c, r1, L('助溶劑', 'Co-solvent'), 80, 126, COL.green, 24, 'left', false, 190);
      O4.okBadge(c, 52, 178, 17, false, r2);
      const w2 = T(c, r2, L('催化劑', 'Catalyst'), 80, 178, COL.coral, 24, 'left', false, 190);
      const sk = ease(seg(u, 8.0, 8.4));
      if (sk > 0.02) withA(c, r2, () => {
        c.strokeStyle = COL.coral; c.lineWidth = 3.4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(76, 179); c.lineTo(76 + (w2 + 8) * sk, 177); c.stroke();
      });
    }

    const ly = layersAt(s);
    const stir = seg(u, 3.0, 3.4) * (1 - seg(u, 7.6, 8.2) * 0.75);
    const mix = ease(seg(u, 3.3, 6.3));
    const st = { na: ly.na, oil: ly.oil, alc: ly.alc, mix, stir };
    const surfY = BENCH - 3 - liquidH(st);
    const act = pourActive(ly.qa);
    const rod = rodAt(BENCH, act ? 0 : stir, t);
    VES.slice(0, 2).forEach((v, i) => drawVessel(c, v, i ? ly.qn : ly.qo, rod, surfY, t, 1));
    if (!act) drawVessel(c, VES[2], ly.qa, rod, surfY, t, 1);
    drawBeaker(c, BENCH, st, t);
    if (!act) O4.glassRod(c, rod.tx, rod.ty, rod.bx, rod.by);
    else drawVessel(c, VES[2], ly.qa, rod, surfY, t, 1);

    /* 攪拌提示：玻棒左右的往復箭頭 */
    const sa = bump(u, 3.2, 3.5, 6.0, 6.4);
    if (sa > 0.02) withA(c, sa * (0.7 + 0.3 * Math.sin(t * 6)), () => {
      const y = BENCH - BH - 24;
      W5.arrow(c, BX + 2, y, BX + 50, y, COL.white, 3, 10);
      W5.arrow(c, BX + 26, y + 12, BX - 22, y + 12, COL.white, 3, 10);
    });
    T(c, sa, L('攪拌', 'Stir'), BX + 86, BENCH - BH - 18, COL.white, 22, 'left');

    /* 層標籤 → 混成一層 */
    const sepL = 1 - seg(u, 3.4, 3.8);
    const oilY = BENCH - 3 - ly.na - ly.oil / 2, naY = BENCH - 3 - ly.na / 2, alcY = BENCH - 3 - ly.na - ly.oil - ly.alc / 2;
    T(c, sepL, L('油（上層）', 'Oil (top)'), BX + BW / 2 + 18, oilY, COL.yellow, 22, 'left', false, 168);
    T(c, sepL, L('鹼水（下層）', 'NaOH (bottom)'), BX + BW / 2 + 18, naY, '#9cc8ff', 22, 'left', false, 168);
    T(c, sepL * seg(u, 2.4, 2.8), L('酒精', 'Alcohol'), BX + BW / 2 + 18, alcY - 4, ALC_COL, 22, 'left', false, 168);
    const oneA = seg(u, 6.2, 6.6);
    if (oneA > 0.02) {
      const yy = BENCH - 3 - liquidH(st) / 2;
      withA(c, oneA, () => {
        c.strokeStyle = COL.green; c.lineWidth = 2.4; c.lineCap = 'round';
        const x = BX + BW / 2 + 10, h = liquidH(st) / 2;
        c.beginPath(); c.moveTo(x, yy - h + 3); c.lineTo(x + 8, yy - h + 3); c.lineTo(x + 8, yy + h - 3); c.lineTo(x, yy + h - 3); c.stroke();
      });
      T(c, oneA, L('混成一層', 'One layer'), BX + BW / 2 + 26, yy, COL.green, 22, 'left', false, 160);
    }

    /* 放大鏡 */
    O4.loupe(c, LP1.x, LP1.y, LP1.r, 1, cc => paintLoupe(cc, LP1.x, LP1.y, LP1.r, {
      mix, eth: seg(u, 1.3, 2.9), t, labels: 1 - seg(u, 1.0, 1.4)
    }), { from: [BX - 22, surfY + 12] });
    T(c, bump(u, 1.4, 1.8, 3.3, 3.6), L('酒精分子落進來', 'Alcohol molecules drop in'), LP1.x, 440, ALC_COL, 22, 'center', false, 330);
    T(c, seg(u, 5.6, 6.0), L('酒精夾在中間，把油和水拉在一起', 'Alcohol links oil and water'), LP1.x, 440, COL.white, 22, 'center', false, 350);

    O4.caption(c, fin(s, 2, 9.2, 0.5), L('酒精是助溶劑（不是催化劑）：幫不互溶的油和鹼水均勻混合', 'Alcohol is a co-solvent, not a catalyst: it helps oil and NaOH solution mix evenly'), COL.teal);
  }

  /* ================================================================
     第 3 步：隔水加熱、攪拌，直到聞不到酒精味
     ================================================================ */
  const G = 356;                                      /* 陶瓷纖維網上緣 */
  const PAN = { x0: BX - 100, w: 200, top: G - 74, bot: G - 1 };
  const AV = { x: 614, y: 122 };                      /* 搧聞的小人（只有輪廓＋護目鏡） */
  const WAFT = [3.0, 5.4, 7.6];
  const heatK = u => seg(u, 2.0, 8.8);

  function drawSetupBack(c, a, lampOn, fk, waterRise, hot, t) {
    if (a <= 0.02) return;
    withA(c, a, () => {
      c.save();
      c.strokeStyle = '#7d8688'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(BX - 92, G + 6); c.lineTo(BX - 104, BENCH); c.moveTo(BX + 92, G + 6); c.lineTo(BX + 104, BENCH); c.stroke();
      c.restore();
      c.save(); c.beginPath(); c.rect(0, G + 9, 960, 200); c.clip();
      O4.lamp(c, BX, BENCH, { s: 0.9, on: lampOn, fk, fh: 44, t, seed: 3 });
      c.restore();
      if (lampOn && fk > 0.05) W5.glow(c, BX, G + 14, 60 * fk, '#ffa640', 0.3 * fk);
      c.fillStyle = '#8a9294'; W5.rr(c, BX - 106, G, 212, 6, 2); c.fill();
      c.fillStyle = '#e8e2d4'; W5.rr(c, BX - 88, G - 5, 176, 6, 2); c.fill();
      c.fillStyle = W5.mix('#bfb6a4', '#f08a4b', clamp01(hot * 0.85)); W5.rr(c, BX - 36, G - 5, 72, 6, 2); c.fill();
      /* 熱水盤（後面）＋水 */
      const wy = G - 44 - waterRise;
      c.fillStyle = 'rgba(185,228,242,0.08)'; W5.rr(c, PAN.x0, PAN.top, PAN.w, PAN.bot - PAN.top, 5); c.fill();
      c.fillStyle = 'rgba(120,190,235,0.30)';
      c.beginPath(); c.moveTo(PAN.x0 + 2, PAN.bot - 1); c.lineTo(PAN.x0 + 2, wy);
      for (let x = PAN.x0 + 2; x <= PAN.x0 + PAN.w - 2; x += 6) c.lineTo(x, wy + Math.sin((x - PAN.x0) * 0.12 + t * 2) * (0.7 + 1.6 * hot));
      c.lineTo(PAN.x0 + PAN.w - 2, PAN.bot - 1); c.closePath(); c.fill();
      if (hot > 0.2) {
        c.strokeStyle = 'rgba(240,250,255,0.7)'; c.lineWidth = 1.3;
        for (let i = 0; i < 10; i++) {
          const uu = (t * 0.6 + i / 10) % 1, xx = PAN.x0 + 10 + hash(i * 3.3) * (PAN.w - 20);
          if (Math.abs(xx - BX) < BW / 2 + 4) continue;
          c.globalAlpha = a * Math.sin(uu * Math.PI) * 0.8 * hot;
          c.beginPath(); c.arc(xx, PAN.bot - 4 - uu * (PAN.bot - 6 - wy), 1.5 + hash(i + 4) * 2, 0, TAU); c.stroke();
        }
        c.globalAlpha = 1;
      }
    });
  }
  function drawSetupFront(c, a, waterRise, hot, t) {
    if (a <= 0.02) return;
    withA(c, a, () => {
      const wy = G - 44 - waterRise;
      c.fillStyle = 'rgba(120,190,235,0.16)'; c.fillRect(PAN.x0 + 2, wy + 1, PAN.w - 4, PAN.bot - wy - 2);
      c.strokeStyle = 'rgba(225,245,255,0.86)'; c.lineWidth = 2.8; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(PAN.x0 - 4, PAN.top); c.lineTo(PAN.x0, PAN.top + 4); c.lineTo(PAN.x0, PAN.bot); c.lineTo(PAN.x0 + PAN.w, PAN.bot); c.lineTo(PAN.x0 + PAN.w, PAN.top + 4); c.lineTo(PAN.x0 + PAN.w + 4, PAN.top); c.stroke();
      if (hot > 0.3) {
        O4.smoke(c, PAN.x0 + 22, wy - 6, t, { a: 0.5 * hot, h: 46, n: 5, r: 6, col: '#dfeaee', spread: 14 });
        O4.smoke(c, PAN.x0 + PAN.w - 22, wy - 6, t + 0.5, { a: 0.5 * hot, h: 46, n: 5, r: 6, col: '#dfeaee', spread: 14 });
      }
    });
  }
  function avatar(c, a, t) {
    if (a <= 0.02) return;
    withA(c, a, () => {
      c.fillStyle = 'rgba(246,243,234,0.10)'; c.strokeStyle = 'rgba(246,243,234,0.65)'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(AV.x - 34, AV.y + 60); c.quadraticCurveTo(AV.x - 34, AV.y + 26, AV.x, AV.y + 26); c.quadraticCurveTo(AV.x + 34, AV.y + 26, AV.x + 34, AV.y + 60); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.arc(AV.x, AV.y, 20, 0, TAU); c.fill(); c.stroke();
      O4.goggles(c, AV.x, AV.y - 2, { s: 0.44, on: true });
      /* 鼻子方向的小三角 */
      c.fillStyle = 'rgba(246,243,234,0.65)';
      c.beginPath(); c.moveTo(AV.x - 20, AV.y + 6); c.lineTo(AV.x - 27, AV.y + 11); c.lineTo(AV.x - 19, AV.y + 13); c.closePath(); c.fill();
    });
  }

  function drawStep3(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 3, 0, 0.4), L('隔水加熱、一邊攪拌，直到聞不到酒精味', 'Heat in a water bath and stir until the alcohol smell is gone'), COL.coral);

    const H = heatK(u);
    /* 小燒杯：升起 → 放進熱水浴 */
    const up = ease(seg(u, 0.1, 0.7)), down = ease(seg(u, 1.0, 1.5));
    const by = u < 0.85 ? lerp(BENCH, 302, up) : lerp(302, G - 4, down);
    const setA = seg(u, 0.4, 0.9);
    const waterRise = 9 * down;
    const capK = seg(u, 1.4, 2.0), fk = ease(seg(u, 1.8, 2.3));
    const hot = ease(seg(u, 2.0, 4.0));

    /* 桌上的試劑容器淡出 */
    const vfade = 1 - seg(u, 0, 0.5);
    if (vfade > 0.02) VES.forEach(v => drawVessel(c, v, { lift: 1, app: 0, pour: 1, back: 1, down: 1 }, OFF_ROD, 0, t, vfade));

    drawSetupBack(c, setA, fk > 0.02, fk, waterRise, hot, t);
    /* 燈帽：拿起 → 放到旁邊（不畫手） */
    const capBase = BENCH - 66 * 0.9;
    let cxp = BX, cyp = capBase;
    if (capK < 0.5) cyp = capBase - ease(capK / 0.5) * 50;
    else { const e = ease((capK - 0.5) / 0.5); cxp = lerp(BX, BX + 150, e); cyp = lerp(capBase - 50, BENCH, e); }
    withA(c, setA, () => O4.lampCap(c, cxp, cyp, { s: 0.9 }));

    const stir = seg(u, 1.7, 2.1);
    const st = { na: H_NA, oil: H_OIL, alc: H_ALC, mix: 1, stir, paste: H, evap: H_EVAP * H, heat: hot * (u > 1.5 ? 1 : 0) };
    drawBeaker(c, by, st, t);
    const rod = rodAt(by, stir, t);
    O4.glassRod(c, rod.tx, rod.ty, rod.bx, rod.by);
    drawSetupFront(c, setA, waterRise, hot, t);

    /* 酒精蒸氣（越來越少） */
    const vap = hot * (1 - H);
    if (vap > 0.02) O4.smoke(c, BX + 6, by - BH + 6, t, { a: 0.75 * vap, h: 70, n: 7, r: 6, col: '#bfe8ff', spread: 20 });
    T(c, seg(u, 2.6, 3.0) * (1 - seg(u, 7.0, 7.6)), L('酒精蒸氣', 'Alcohol vapor'), BX + BW / 2 + 12, by - BH + 36, '#bfe8ff', 22, 'left', false, 150);

    /* 左卡：加熱計時＋酒精味強度；下卡：酒精易燃 → 隔水加熱 */
    const cA = fin(s, 3, 0.3, 0.4);
    O4.panel(c, CARD.x, CARD.y, CARD.w, CARD.h, { a: cA, col: COL.coral });
    withA(c, cA, () => {
      const x = 58, y = 128;
      c.fillStyle = '#f6f3ea'; c.beginPath(); c.arc(x, y, 25, 0, TAU); c.fill();
      c.fillStyle = '#243c34'; c.beginPath(); c.arc(x, y, 21, 0, TAU); c.fill();
      if (H > 0.001) { c.fillStyle = '#ffb347'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, 21, -Math.PI / 2, -Math.PI / 2 + TAU * H); c.closePath(); c.fill(); }
      c.strokeStyle = '#f6f3ea'; c.lineWidth = 3; c.lineCap = 'round';
      const ha = -Math.PI / 2 + TAU * H;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ha) * 16, y + Math.sin(ha) * 16); c.stroke();
    });
    T(c, cA, L('加熱攪拌中', 'Heating, stirring'), 96, 120, COL.yellow, 22, 'left', false, 176);
    T(c, cA * seg(u, 4.6, 5.0), L('越來越濃稠', 'Getting thicker'), 96, 150, COL.white, 22, 'left', false, 176);
    withA(c, cA, () => {
      T(c, 1, L('酒精味', 'Smell'), 34, 192, COL.dim, 22, 'left', false, 80);
      const bx0 = 116, bw = 150, lv = 1 - ease(H);
      c.fillStyle = 'rgba(246,243,234,0.10)'; W5.rr(c, bx0, 183, bw, 18, 6); c.fill();
      if (lv > 0.02) {
        c.fillStyle = mixHex(COL.green, COL.coral, lv);
        W5.rr(c, bx0, 183, Math.max(8, bw * lv), 18, 6); c.fill();
      }
    });
    const fA = seg(u, 1.0, 1.4);
    O4.panel(c, CARD.x, 228, 230, 84, { a: fA, col: COL.yellow, lw: 2.2 + 2 * bump(u, 1.0, 1.2, 1.5, 2.0) });
    T(c, fA, L('⚠ 酒精易燃', '⚠ Flammable!'), 135, 252, COL.coral, 22, 'center', false, 214);
    T(c, fA, L('➔ 改用隔水加熱', '➔ Use a water bath'), 135, 286, COL.yellow, 22, 'center', false, 214);
    /* 「隔水加熱」箭頭指向熱水浴 */
    const bA = bump(u, 1.6, 2.0, 4.0, 4.4);
    if (bA > 0.02) withA(c, bA * (0.7 + 0.3 * Math.sin(t * 6)), () => W5.arrow(c, 200, 318, PAN.x0 - 6, PAN.top + 40, COL.yellow, 3.5, 12));

    /* 搧聞：氣流箭頭（不畫手）＋氣味波紋飄向小人 */
    const avA = fin(s, 3, 2.2, 0.4);
    avatar(c, avA, t);
    const mouth = [BX + 4, by - BH - 4], nose = [AV.x - 26, AV.y + 10];
    let smell = 0;
    WAFT.forEach((w0, i) => {
      const env = bump(u, w0, w0 + 0.25, w0 + 1.05, w0 + 1.3);
      if (u >= w0 + 0.8) smell = i + 1;
      if (env <= 0.02) return;
      const strength = [1, 0.5, 0.06][i];
      const col = [COL.coral, COL.yellow, COL.dim][i];
      O4.odorWaves(c, mouth[0], mouth[1], nose[0], nose[1], t * 1.4, col, env * strength);
      O4.odorWaves(c, mouth[0] + 16, mouth[1] - 6, nose[0] + 6, nose[1] - 10, t * 1.4 + 0.4, col, env * strength * 0.8);
      O4.odorWaves(c, mouth[0] - 12, mouth[1] - 4, nose[0] - 8, nose[1] + 8, t * 1.4 + 0.75, col, env * strength * 0.8);
      withA(c, env * 0.9, () => {
        const sw = Math.sin(t * 14) * 5;
        [[0, 0], [16, -14]].forEach(o => W5.arrow(c, mouth[0] + 70 + o[0], mouth[1] - 4 + o[1] + sw, mouth[0] + 118 + o[0], mouth[1] - 30 + o[1] + sw, 'rgba(246,243,234,0.85)', 3, 10));
      });
    });
    if (smell > 0) {
      const txt = [L('搧聞：還有酒精味', 'Waft: alcohol smell'), L('搧聞：酒精味變淡', 'Waft: smell is fainter'), L('搧聞：聞不到酒精味', 'Waft: no alcohol smell')][smell - 1];
      const col = [COL.coral, COL.yellow, COL.green][smell - 1];
      const w0 = WAFT[smell - 1] + 0.8;
      const pa = seg(u, w0, w0 + 0.3) * (smell < 3 ? 1 - seg(u, WAFT[smell] - 0.1, WAFT[smell] + 0.15) : 1);
      P(c, pa * avA, txt, 800, 116, col, 22, 'center', false, 300);
    }
    O4.okBadge(c, AV.x + 30, AV.y - 22, 16, true, seg(u, 8.5, 8.9));
    O4.stamp(c, L('✔ 反應完成', '✔ Reaction complete'), 800, 172, COL.green, seg(u, 8.6, 9.1), 1, 24, 280);

    /* 放大鏡：酒精分子離開液體 */
    const mk = ease(seg(u, 0.1, 0.9));
    const lx = lerp(LP1.x, 812, mk), lyy = lerp(LP1.y, 324, mk), lr = lerp(LP1.r, 102, mk);
    O4.loupe(c, lx, lyy, lr, 1, cc => paintLoupe(cc, lx, lyy, lr, { mix: 1, eth: 1, evap: clamp01((H - 0.05) / 0.85), heat: hot, t }),
      { from: [BX + 30, by - 50] });
    T(c, seg(u, 3.2, 3.6), L('酒精分子離開液體', 'Alcohol molecules escape'), 812, 448, '#bfe8ff', 22, 'center', false, 290);

    O4.caption(c, fin(s, 3, 9.2, 0.5), L('聞不到酒精味＝酒精揮發完、反應完全；酒精易燃，所以要隔水加熱', 'No alcohol smell = alcohol gone, reaction done. Flammable: use a water bath'), COL.coral);
  }

  /* ================================================================
     第 4 步：微觀——三酸甘油酯＋3 NaOH → 3 肥皂＋甘油
     ================================================================ */
  const GX = 120, GY = 248, GAP4 = 86, ROW4 = [-86, 0, 86];
  const HEAD_X = 480;                                  /* 肥皂頭最後的 x（世界座標）；中間那條再往右錯開 */
  const HEADS = [{ x: 480, dy: 0 }, { x: 540, dy: 0 }, { x: 480, dy: 0 }];
  const NAOH_X = [300, 400, 500], NAOH_Y = 394;
  const ohT = j => 1.8 + 0.25 * j;                     /* OH⁻ 出發（0.8 s 抵達） */
  const brT = j => 2.9 + 0.22 * j;                     /* 酯鍵斷開 */
  const naT = j => 4.7 + 0.35 * j;                     /* Na⁺ 出發（0.7 s 貼上） */

  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 4, 0, 0.4), L('微觀：1 個油脂分子＋3 個氫氧化鈉 → 3 個肥皂＋1 個甘油', 'Micro: 1 fat + 3 NaOH → 3 soap + 1 glycerol'), COL.green);

    const aF = fin(s, 4, 0.2, 0.5);
    const dxG = -24 * ease(seg(u, 3.6, 4.6));
    const head = [], ester = [], o2 = [], halo = [], na = [], gH = [], oGlow = [];
    for (let j = 0; j < 3; j++) {
      const mv = ease(seg(u, brT(j) + 0.15, brT(j) + 1.6));
      head.push({ dx: (HEADS[j].x - GX - 90) * mv, dy: HEADS[j].dy * mv - 10 * Math.sin(mv * Math.PI) });
      ester.push(1 - seg(u, brT(j), brT(j) + 0.25));
      o2.push(u >= ohT(j) + 0.8 ? 1 : 0);
      halo.push(seg(u, brT(j) + 0.8, brT(j) + 1.4));
      na.push(u >= naT(j) + 0.7 ? 1 : 0);
      gH.push(ease(seg(u, brT(j) + 0.3, brT(j) + 0.75)));
      oGlow.push(bump(u, brT(j), brT(j) + 0.1, brT(j) + 0.4, brT(j) + 0.7) > 0.3);
    }
    drawFat(c, GX, GY, { t, a: aF, ester, head, o2, halo, na, gH, dxG, oGlow, gap: GAP4 });

    /* 斷鍵火花、H 轉移 */
    for (let j = 0; j < 3; j++) {
      const ry = GY + ROW4[j];
      spark(c, GX + 72, ry, seg(u, brT(j) - 0.05, brT(j) + 0.45), COL.yellow);
      const hk = seg(u, brT(j) + 0.05, brT(j) + 0.35);
      if (hk > 0 && hk < 1) {
        const from = { x: GX + 90 - 10 + Math.cos(-0.6) * 15, y: ry - 30 + Math.sin(-0.6) * 15 };
        const to = { x: GX + 68 + dxG, y: ry - 13 };
        const p = qb(from, { x: (from.x + to.x) / 2, y: ry - 52 }, to, ease(hk));
        W5.glow(c, p.x, p.y, 16, '#ffffff', 0.5);
        O4.atom(c, p.x, p.y, 'H', 9, { label: false });
      }
    }
    P(c, bump(u, 2.9, 3.2, 4.3, 4.6), L('酯鍵斷開！', 'Ester bonds break!'), 410, 112, COL.yellow, 22, 'center', false, 260);

    /* NaOH：Na⁺＋OH⁻ 三組 */
    for (let j = 0; j < 3; j++) {
      const pa = seg(u, 0.9 + j * 0.15, 1.3 + j * 0.15);
      const pop = back(pa);
      const bx = NAOH_X[j] + Math.sin(t * 1.8 + j * 2) * 3, byy = NAOH_Y + Math.cos(t * 1.6 + j) * 3;
      /* OH⁻ 飛向酯基 */
      const ok = ease(seg(u, ohT(j), ohT(j) + 0.8));
      if (u < ohT(j) + 0.8 && pa > 0.02) {
        const ry = GY + ROW4[j];
        const st0 = { x: bx + 30, y: byy }, en = { x: GX + 90 - 10, y: ry - 30 };
        const p = qb(st0, { x: (st0.x + en.x) / 2 + 60, y: Math.min(st0.y, en.y) - 20 }, en, ok);
        c.save(); c.translate(p.x, p.y); c.scale(pop, pop);
        ohIon(c, 0, 0, 13, -0.6, 1, { glow: ok > 0 ? NEG : null });
        c.restore();
      } else if (u < brT(j) + 0.1 && pa > 0.02) {
        /* 已接到羧基 C 上、還沒斷鍵：H 暫時留在那顆 O 上 */
        const ry = GY + ROW4[j];
        const ox = GX + 90 - 10, oy = ry - 30;
        O4.atom(c, ox + Math.cos(-0.6) * 15, oy + Math.sin(-0.6) * 15, 'H', 9, { label: false });
      }
      /* Na⁺ 等待 → 飛去貼在 −COO⁻ 旁 */
      const nk = ease(seg(u, naT(j), naT(j) + 0.7));
      if (u < naT(j) + 0.7 && pa > 0.02) {
        const ry = GY + ROW4[j];
        const st0 = { x: bx, y: byy }, en = { x: HEADS[j].x - 44, y: ry + HEADS[j].dy + 4 };
        const p = nk > 0 ? qb(st0, { x: (st0.x + en.x) / 2 - 40, y: Math.min(st0.y, en.y) - 30 }, en, nk) : st0;
        c.save(); c.translate(p.x, p.y); c.scale(pop, pop);
        naIon(c, 0, 0, 14, 1, nk > 0 ? NA : null);
        c.restore();
      }
      spark(c, HEADS[j].x - 30, GY + ROW4[j] + HEADS[j].dy, seg(u, naT(j) + 0.65, naT(j) + 1.05), NA);
    }

    /* 標籤 */
    T(c, fin(s, 4, 0.4, 0.4) * (1 - seg(u, 3.4, 3.8)), L('油脂（三酸甘油酯）×1', 'Fat (triglyceride) ×1'), 30, 112, COL.coral, 22, 'left', false, 260);
    const nl = seg(u, 1.2, 1.6) * (1 - seg(u, 4.4, 4.8));
    T(c, nl, L('氫氧化鈉 ×3', 'NaOH ×3'), 560, NAOH_Y, COL.white, 22, 'left', false, 200);
    O4.fx(c, 'Na^+', NAOH_X[0] - 2, NAOH_Y - 30, NA, 22, 'center', nl);
    O4.fx(c, 'OH^-', NAOH_X[0] + 34, NAOH_Y - 30, '#ff8a78', 22, 'center', nl);
    T(c, seg(u, 5.0, 5.4), L('丙三醇（甘油）×1', 'Glycerol ×1'), GX + dxG + 18, 388, GLY, 22, 'center', false, 220);
    const sA = seg(u, 6.3, 6.7);
    P(c, sA, L('脂肪酸鈉（肥皂）×3：像小蝌蚪', 'Sodium fatty acid salt (soap) ×3'), 680, 104, NEG, 22, 'center', false, 460);
    const hA = seg(u, 6.9, 7.3);
    if (hA > 0.02) withA(c, hA, () => {
      W5.arrow(c, HEAD_X - 40, 374, HEAD_X - 40, 356, COL.white, 2.6, 9);
      W5.arrow(c, 700, 374, 700, 360, COL.white, 2.6, 9);
    });
    T(c, hA, L('頭：−COO⁻ Na⁺', 'Head: −COO⁻ Na⁺'), HEAD_X - 14, 388, NEG, 22, 'center', false, 200);
    T(c, hA, L('尾：長碳鏈', 'Tail: long C chain'), 700, 388, '#e9dcc2', 22, 'center', false, 200);

    /* 文字式（逐項亮起） */
    const eA = fin(s, 4, 0.3, 0.4);
    O4.panel(c, 28, 414, 904, 54, { a: eA, col: 'rgba(246,243,234,0.32)' });
    const terms = [
      { s: L('油脂', 'Fat'), col: COL.coral, t0: 0.6 },
      { s: '＋', col: COL.white, t0: 1.3 },
      { s: L('氫氧化鈉', 'NaOH'), col: NA, t0: 1.3 },
      { s: '➔', col: COL.yellow, t0: 3.0 },
      { s: L('脂肪酸鈉（肥皂）', 'sodium fatty acid salt (soap)'), col: NEG, t0: 6.3 },
      { s: '＋', col: COL.white, t0: 5.0 },
      { s: L('丙三醇（甘油）', 'glycerol'), col: GLY, t0: 5.0 }
    ];
    let sz = 24;
    const gap = 16;
    const widthAt = z => terms.reduce((acc, q) => acc + W5.tw(c, q.s, z, false), 0) + gap * (terms.length - 1);
    while (sz > 22 && widthAt(sz) > 870) sz -= 0.5;
    let x = 480 - widthAt(sz) / 2;
    terms.forEach(q => {
      const w = W5.tw(c, q.s, sz, false);
      const on = seg(u, q.t0, q.t0 + 0.35);
      const fl = bump(u, q.t0, q.t0 + 0.15, q.t0 + 0.35, q.t0 + 1.0);
      if (fl > 0.02) withA(c, eA, () => W5.glow(c, x + w / 2, 441, w * 0.6 + 20, q.col, 0.3 * fl));
      T(c, eA, q.s, x, 441, on > 0.5 ? q.col : 'rgba(163,184,176,0.55)', sz, 'left');
      x += w + gap;
    });
    /* 完成後的光帶掃過文字式 */
    const sweep = seg(u, 6.8, 7.0);
    if (sweep > 0.02) {
      const bx = 40 + ((t * 220) % 900);
      c.save(); W5.rr(c, 30, 416, 900, 50, 14); c.clip();
      const g = c.createLinearGradient(bx - 50, 0, bx + 50, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,' + (0.12 * sweep).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(bx - 50, 416, 100, 50);
      c.restore();
    }

    O4.caption(c, fin(s, 4, 9.3, 0.5), L('皂化反應：油脂（三酸甘油酯）被拆開，變成肥皂（脂肪酸鈉）和甘油（丙三醇）', 'Saponification: fat (triglyceride) splits into soap (sodium fatty acid salt) + glycerol'), COL.green);
  }

  W5.register('saponif', {
    canvas: 'cvs-saponif',
    steps: [11, 11, 11, 11],
    draw(c, s) {
      O4.backdrop(c, { bench: s.n === 4 ? 0 : BENCH });
      if (s.n === 1) drawStep1(c, s);
      else if (s.n === 2) drawStep2(c, s);
      else if (s.n === 3) drawStep3(c, s);
      else drawStep4(c, s);
    }
  });
})();
