/* ==================================================================
   organics_4_lab_soap_1202_v1.js ｜ Tab 3 動手做：自己做肥皂——皂化與鹽析
   骨架：organics_4_labkit_1202_v1.js（O4Lab.make，AGENTS 3.5 版面）＋ organics_4_common_1202_v1.js（O4）
   流程（取自舊版，畫面重新設計；不畫手，拿東西一律由容器／玻棒／藥匙自己移動）：
     1 戴護目鏡和手套 → 2 沿玻棒倒入沙拉油、氫氧化鈉溶液（分兩層）→ 3 沿玻棒加酒精並攪拌（混成一層）
     → 4 點燃酒精燈 → 5 小燒杯放進熱水浴隔水加熱、一邊攪拌；用「搧聞」檢查（加熱時間決定結果，需多次）
     → 6 熄燈、小燒杯拿回桌上 → 7 先猜肥皂在哪裡 → 8 沿玻棒倒入飽和食鹽水、攪一攪（鹽析）→ 9 藥匙撈起肥皂放濾紙
   右側常駐放大鏡：油脂（三酸甘油酯）＋氫氧化鈉 → 脂肪酸鈉（肥皂小蝌蚪）＋甘油；鹽析後肥皂分子聚到上層。
   【示意／簡化（黃區）】
     ① 放大鏡內分子數目、比例與位置為示意：2 個三酸甘油酯＋6 個 Na⁺、6 個 OH⁻（符合 1：3 計量）；尾巴長度一致、不標碳數。
     ② 加熱時間為壓縮的動畫時間（約 14 秒≈15 分鐘）；「搧聞」結果由動畫中的加熱進度決定（三段：濃→淡→聞不到）。
     ③ 護具以抽象小人輪廓＋護目鏡＋手套圖示表示（不畫手、不上膚色）；手套為示意形狀。
     ④ 熱水浴以淺水盤＋三腳架示意，燒杯泡在水裡的深度為示意；小燒杯由「容器本身」移動（無夾具細節）。
     ⑤ 酒精分子（放大鏡內的小鏈）加熱後往上飄出，是「酒精揮發」的示意；氫氧化鈉與鹽水在放大鏡內以 Na⁺、OH⁻、Cl⁻ 簡化表示。
   ================================================================== */
(function () {
  'use strict';
  if (typeof O4Lab === 'undefined' || typeof O4 === 'undefined' || typeof W5 === 'undefined') return;
  const T = O4Lab.T, COL = O4Lab.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;

  /* ── 版面常數（畫布 960×540） ── */
  const B = 452;                       /* 桌面 */
  const G = 332;                       /* 陶瓷纖維網上緣（熱水盤放在上面） */
  const HOME = 372, BATH_X = 636;      /* 小燒杯在桌上／在熱水浴的中心 x */
  const PAPER_X = 456, SPOON_X = 506;
  const BW = 96, BH = 96;              /* 小燒杯外寬、外高 */
  const BATH_BY = 328, CARRY_BY = 264; /* 小燒杯泡在熱水裡時的杯底 y；搬運時杯底 y */
  const HOVER_Y = 250;                 /* 試劑瓶端起時瓶口高度 */
  const M = { x: 852, y: 252, r: 92 }; /* 放大鏡 */
  const AV = { x: 722, y: 104 };       /* 護具小人 */
  const BOARD = { x: 12, y: 88, w: 200, h: 122 };
  const H_NA = 20, H_OIL = 18, H_ALC = 10, H_SALT = 24, H_SHRINK = 6;
  const T1 = 0.30, T2 = 0.78, HEAT_SEC = 14;   /* 搧聞門檻（加熱進度）與加熱總秒數 */
  const OFF_ROD = { tx: -300, ty: -300, bx: -300, by: -200 };

  const BOT = [
    { id: 'oil',  x: 46,  R: 24, H: 84, v0: 0.66, v1: 0.24, row: 0, zh: '沙拉油', en: 'Salad oil', colTop: 'rgba(255,222,110,0.92)', col: 'rgba(247,196,64,0.88)', mer: 'rgba(255,240,170,0.62)' },
    { id: 'na',   x: 118, R: 24, H: 84, v0: 0.62, v1: 0.20, row: 1, zh: '⚠ 氫氧化鈉溶液', en: '⚠ NaOH solution', colTop: 'rgba(190,225,255,0.86)', col: 'rgba(150,200,250,0.80)', mer: 'rgba(230,246,255,0.6)', lab: COL.coral },
    { id: 'alc',  x: 190, R: 24, H: 84, v0: 0.56, v1: 0.30, row: 0, zh: '酒精', en: 'Alcohol', colTop: 'rgba(238,246,255,0.78)', col: 'rgba(205,225,250,0.70)', mer: 'rgba(240,250,255,0.6)' },
    { id: 'salt', x: 270, R: 32, H: 88, v0: 0.72, v1: 0.28, row: 1, zh: '飽和食鹽水', en: 'Salt water', colTop: 'rgba(200,232,255,0.84)', col: 'rgba(160,210,245,0.78)', mer: 'rgba(235,250,255,0.6)' }
  ];

  /* ── 放大鏡內的分子位置（相對放大鏡中心；示意） ── */
  const TL = 32;                                  /* 尾巴長度 */
  const TG = [{ sep: [-40, -46], mix: [-66, -30] }, { sep: [28, -8], mix: [-30, 30] }];
  const FIN = [[-20, -64], [10, -44], [-34, -26], [22, -4], [2, 20], [26, 46]];                 /* 反應後各蝌蚪頭的位置 */
  const SALTH = [[-40, -66], [14, -66], [-52, -50], [16, -50], [-56, -34], [18, -34]];           /* 鹽析後聚到上層 */
  const GSALT = [[-46, 48], [30, 50]];                                                           /* 鹽析後甘油在下層 */
  const NA_SEP = [[-70, 40], [-14, 40], [42, 40], [-55, 66], [-11, 66], [33, 66]];
  const OH_SEP = [[-42, 40], [14, 40], [70, 40], [-33, 66], [11, 66], [55, 66]];
  const NA_MIX = [[44, -62], [66, -26], [62, 20], [-70, 30], [-10, 74], [46, 60]];
  const OH_MIX = [[18, -34], [-22, -68], [74, -2], [-74, 6], [18, 64], [68, 40]];
  const ETH_SEP = [[36, -72], [58, -52], [-8, -82], [18, -84], [70, -30]];
  const ETH_MIX = [[26, -6], [-72, 52], [66, 8], [-4, 8], [50, 40]];
  /* 鹽水中的 Na⁺、Cl⁻（以確定性亂數撒在下層，避開甘油） */
  const SALT_NA = [], SALT_CL = [];
  (function () {
    const av = GSALT.map(p => [p[0], p[1]]);
    const all = [];
    const gen = (arr, n, seed) => {
      let tries = 0;
      while (arr.length < n && tries++ < 400) {
        const x = (hash(seed + tries * 1.37) * 2 - 1) * 74, y = 26 + hash(seed + tries * 2.91 + 7) * 42;
        if (x * x + y * y > 76 * 76) continue;
        if (av.some(p => Math.hypot(p[0] - x, p[1] - y) < 30)) continue;
        if (all.some(p => Math.hypot(p[0] - x, p[1] - y) < 19)) continue;
        arr.push([x, y]); all.push([x, y]);
      }
    };
    gen(SALT_NA, 5, 11); gen(SALT_CL, 5, 41);
  })();

  /* ── 狀態 ── */
  function init() {
    return {
      phase: 0,        /* 0 初始 1 已戴護具 2 兩層 3 混成一層 4 燈亮 5 加熱中 6 反應完成 7 待猜 8 已猜 9 鹽析完 10 完成 */
      tt: 0, seq: O4Lab.Seq(),
      gog: 0, rodIn: 0, cap: 0, fk: 0, lampOn: false, hot: 0, smoke: 0,
      bx: HOME, by: B, inBath: false,
      lay: { na: 0, oil: 0, alc: 0, salt: 0 }, mix: 0, paste: 0, curd: 0, sp: 0, scoop: 0,
      heat: 0, rx: 0, stirA: 0, stirB: 0, stirPh: 0,
      bot: BOT.map(b => ({ lvl: b.v0 })), act: null,
      fan: 0, smell: 0, smellA: 0, sniffN: 0, lastSniff: 0,
      guess: '',
      spoon: { x: SPOON_X, y: B - 9, a: 0.04, load: 0 }, cake: 0
    };
  }

  /* ── 輔助 ── */
  const rgba = a => `rgba(${Math.round(a[0])},${Math.round(a[1])},${Math.round(a[2])},${a[3].toFixed(3)})`;
  const mixc = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)];
  const MIX0 = [236, 214, 140, 0.80], MIX1 = [243, 232, 188, 0.92], CURDB = [196, 226, 246, 0.40];

  function totalH(S) {
    return S.lay.na + S.lay.oil + S.lay.alc - H_SHRINK * S.paste + S.lay.salt - 7 * S.scoop * S.curd;
  }
  const surfY = S => S.by - 3 - totalH(S);
  function rodStatic(S) {
    const bx = S.bx + 14, by = S.by - 12;
    return { bx, by, tx: bx - 56, ty: by - 181.5 };
  }
  function stirK(S) { return Math.max(S.stirA, S.stirB); }

  /* 沿玻棒倒液一整段：端起 → 靠近 → 倒 → 退回 → 放下（整段不用手，容器自己移動） */
  function pourItems(S, i, apply, tPour) {
    const b = BOT[i];
    return [
      { s: () => { S.act = { i, lift: 0, app: 0, pour: 0, f0: b.v0, f1: b.v1 }; }, d: 0.55, u: p => { S.act.lift = p; } },
      { d: 0.85, u: p => { S.act.app = p; } },
      { d: tPour || 1.7, u: p => { S.act.pour = p; apply(p); }, e: () => { S.act.pour = 1; apply(1); } },
      { s: () => { S.act.f0 = b.v1; S.act.pour = 0; }, d: 0.7, u: p => { S.act.app = 1 - p; } },
      { d: 0.5, u: p => { S.act.lift = 1 - p; }, e: () => { S.bot[i].lvl = b.v1; S.act = null; } }
    ];
  }

  function doStep(S, act) {
    if (S.seq.busy) return;
    if (act === 'gear' && S.phase === 0) {
      S.seq.run([{ d: 1.5, u: p => { S.gog = ease(p); }, e: () => { S.gog = 1; S.phase = 1; } }]);
    } else if (act === 'pour' && S.phase === 1) {
      S.seq.run([
        { d: 0.6, u: p => { S.rodIn = ease(p); }, e: () => { S.rodIn = 1; } }
      ].concat(
        pourItems(S, 0, p => { S.lay.oil = H_OIL * p; }),
        pourItems(S, 1, p => { S.lay.na = H_NA * p; }),
        [{ d: 0.6, e: () => { S.phase = 2; } }]
      ));
    } else if (act === 'alcohol' && S.phase === 2) {
      S.seq.run(pourItems(S, 2, p => { S.lay.alc = H_ALC * p; }, 1.3).concat([
        { d: 3.6, u: p => { S.stirA = Math.sin(p * Math.PI); S.mix = ease(seg(p, 0.12, 0.82)); }, e: () => { S.stirA = 0; S.mix = 1; S.phase = 3; } }
      ]));
    } else if (act === 'light' && S.phase === 3) {
      S.seq.run([
        { d: 1.0, u: p => { S.cap = ease(p); }, e: () => { S.cap = 1; S.lampOn = true; } },
        { d: 1.0, u: p => { S.fk = ease(p); }, e: () => { S.fk = 1; S.phase = 4; } }
      ]);
    } else if (act === 'bath' && S.phase === 4) {
      S.seq.run([
        { d: 0.8, u: p => { S.by = lerp(B, CARRY_BY, ease(p)); } },
        { d: 1.5, u: p => { S.bx = lerp(HOME, BATH_X, ease(p)); } },
        { d: 0.95, u: p => { S.by = lerp(CARRY_BY, BATH_BY, ease(p)); }, e: () => { S.by = BATH_BY; S.bx = BATH_X; S.inBath = true; S.phase = 5; } }
      ]);
    } else if (act === 'sniff' && S.phase === 5 && S.inBath) {
      let lvl = 1;
      S.seq.run([
        { s: () => { lvl = S.heat < T1 ? 1 : S.heat < T2 ? 2 : 3; S.smell = lvl; S.smellA = 0; S.sniffN++; S.lastSniff = lvl; S.fan = 0; },
          d: 2.6, u: p => { S.fan = p; S.smellA = ease(seg(p, 0.35, 0.6)); },
          e: () => { S.fan = 0; S.smellA = 1; if (lvl === 3) S.phase = 6; } }
      ]);
    } else if (act === 'off' && S.phase === 6) {
      S.seq.run([
        { d: 0.8, u: p => { S.fk = 1 - ease(p); }, e: () => { S.fk = 0; S.lampOn = false; S.smoke = 1; } },
        { d: 0.9, u: p => { S.cap = 1 - ease(p); }, e: () => { S.cap = 0; } },
        { s: () => { S.inBath = false; S.smellA = 0; }, d: 0.85, u: p => { S.by = lerp(BATH_BY, CARRY_BY, ease(p)); } },
        { d: 1.5, u: p => { S.bx = lerp(BATH_X, HOME, ease(p)); } },
        { d: 0.95, u: p => { S.by = lerp(CARRY_BY, B, ease(p)); }, e: () => { S.by = B; S.bx = HOME; S.phase = 7; } }
      ]);
    } else if (act.startsWith('guess:') && S.phase === 7) {
      S.guess = act.slice(6); S.phase = 8;
    } else if (act === 'salt' && S.phase === 8) {
      S.seq.run(pourItems(S, 3, p => { S.lay.salt = H_SALT * p; }, 1.9).concat([
        { d: 4.4, u: p => { S.curd = ease(seg(p, 0.08, 1)); S.sp = S.curd; S.stirA = p < 0.5 ? Math.sin((p / 0.5) * Math.PI) : 0; }, e: () => { S.stirA = 0; S.curd = 1; S.sp = 1; S.phase = 9; } }
      ]));
    } else if (act === 'scoop' && S.phase === 9) {
      const sp = S.spoon, rest = { x: SPOON_X, y: B - 9, a: 0.04 };
      let sy = surfY(S);
      const over = { x: HOME + 58, y: 322, a: -0.55 };
      const dip = { x: HOME + 24, y: Math.min(B - 22, sy + 9), a: -1.0 };
      const mv = (from, to) => p => { const e = ease(p); sp.x = lerp(from.x, to.x, e); sp.y = lerp(from.y, to.y, e); sp.a = lerp(from.a, to.a, e); };
      const pa = { x: PAPER_X + 4, y: B - 34, a: 0.12 };
      S.seq.run([
        { d: 0.8, u: mv(rest, over) },
        { d: 0.7, u: mv(over, dip) },
        { d: 0.9, u: p => { sp.load = ease(p); S.scoop = ease(p); sp.x = dip.x - 10 * Math.sin(p * Math.PI); sp.y = dip.y; sp.a = dip.a; }, e: () => { sp.load = 1; S.scoop = 1; } },
        { d: 0.7, u: mv(dip, over) },
        { d: 1.0, u: mv(over, pa) },
        { d: 0.8, u: p => { S.cake = ease(p); sp.load = 1 - ease(seg(p, 0.1, 0.7)); sp.a = pa.a + 0.35 * Math.sin(p * Math.PI); }, e: () => { S.cake = 1; sp.load = 0; } },
        { d: 0.9, u: mv(pa, rest), e: () => { S.phase = 10; } }
      ]);
    }
  }

  /* ── 繪圖：小零件 ── */
  function band(c, x0, w, yTop, yBot, col, amp, ph) {
    if (yBot - yTop < 0.4) return;
    c.fillStyle = col; c.beginPath(); c.moveTo(x0, yBot); c.lineTo(x0, yTop + Math.sin(ph) * amp);
    for (let x = x0; x <= x0 + w + 0.1; x += 6) c.lineTo(x, yTop + Math.sin((x - x0) * 0.1 + ph) * amp);
    c.lineTo(x0 + w, yBot); c.closePath(); c.fill();
  }

  function drawReact(c, S, t) {
    const cx = S.bx, by = S.by, x0 = cx - BW / 2 + 3, w = BW - 6, bot = by - 3;
    const k = stirK(S), amp = 0.7 + 2.0 * k, ph = t * 3 + S.stirPh * 0.4;
    const tot = totalH(S), topY = bot - tot;
    c.save();
    W5.rr(c, cx - BW / 2 + 3, by - BH + 2, BW - 6, BH - 5, 6); c.clip();
    /* 分層（混合前） */
    if (S.mix < 0.995) {
      c.save(); c.globalAlpha = 1 - S.mix;
      let y = bot;
      if (S.lay.na > 0.2) { band(c, x0, w, y - S.lay.na, bot, 'rgba(160,205,255,0.52)', 0.6, ph); y -= S.lay.na; }
      if (S.lay.oil > 0.2) { band(c, x0, w, y - S.lay.oil, y + 0.5, 'rgba(255,210,86,0.82)', 0.6, ph + 1); y -= S.lay.oil; }
      if (S.lay.alc > 0.2) { band(c, x0, w, y - S.lay.alc, y + 0.5, 'rgba(228,240,255,0.44)', amp, ph + 2); }
      c.restore();
    }
    /* 混成一層（越加熱越濃稠；鹽析後主體變成較清的鹽水） */
    const mixedH = S.lay.na + S.lay.oil + S.lay.alc - H_SHRINK * S.paste;
    if (S.mix > 0.005 && mixedH > 0.5) {
      c.save(); c.globalAlpha = S.mix;
      const bodyCol = rgba(mixc(mixc(MIX0, MIX1, S.paste), CURDB, ease(S.curd)));
      band(c, x0, w, bot - mixedH - (S.lay.salt > 0 ? 0 : 0), bot, bodyCol, S.lay.salt > 0.2 ? 0.5 : amp, ph + 0.5);
      c.restore();
    }
    if (S.lay.salt > 0.2) {
      band(c, x0, w, bot - mixedH - S.lay.salt + 7 * S.scoop * S.curd, bot - mixedH + 0.5, 'rgba(176,218,246,0.46)', amp, ph + 3);
    }
    /* 鹽析：白色固體一團團浮到上面 */
    if (S.curd > 0.02) {
      const a0 = clamp01(S.curd * 3) * (1 - S.scoop);
      for (let i = 0; i < 38; i++) {
        const hh = hash(i * 1.7), hv = hash(i * 3.3 + 1), hr = hash(i * 5.1 + 2);
        const x = cx + (hh * 2 - 1) * 35;
        const yS = bot - 6 - hv * Math.max(10, tot - 18);
        const yE = topY + 5 + (i % 3) * 3.5 + hr * 4;
        const rise = clamp01(S.curd * 1.55 - hr * 0.55);
        const y = lerp(yS, yE, ease(rise)) + Math.sin(t * 2 + i) * 1.4 * (1 - rise * 0.7);
        const r = (2.4 + hr * 3.6) * (0.4 + 0.6 * clamp01(S.curd * 2.2));
        c.fillStyle = `rgba(252,250,242,${(0.92 * a0).toFixed(3)})`;
        c.beginPath(); c.ellipse(x, y, r * 1.4, r * 0.95, 0, 0, TAU); c.fill();
      }
      const hb = 12 * ease(seg(S.curd, 0.55, 1)) * (1 - S.scoop);
      if (hb > 0.5) {
        c.fillStyle = 'rgba(250,248,238,0.96)'; c.beginPath(); c.moveTo(x0, topY); c.lineTo(x0 + w, topY);
        for (let x = x0 + w; x >= x0 - 0.1; x -= 5) c.lineTo(x, topY + hb + Math.sin(x * 0.35 + t) * 1.6);
        c.closePath(); c.fill();
        c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x0, topY + 0.8); c.lineTo(x0 + w, topY + 0.8); c.stroke();
      }
    }
    /* 加熱的小氣泡 */
    if (S.inBath && S.hot > 0.25 && tot > 6) {
      c.strokeStyle = 'rgba(240,250,255,0.62)'; c.lineWidth = 1.3;
      for (let i = 0; i < 7; i++) {
        const u = (t * 0.55 + i / 7) % 1, bxx = cx + (hash(i * 7.7) * 2 - 1) * 34;
        c.globalAlpha = Math.sin(u * Math.PI) * 0.8 * S.hot;
        c.beginPath(); c.arc(bxx, bot - u * (tot - 2), 1.6 + hash(i) * 1.8, 0, TAU); c.stroke();
      }
      c.globalAlpha = 1;
    }
    /* 攪拌的漩渦 */
    if (k > 0.05 && tot > 8) {
      c.strokeStyle = 'rgba(255,255,255,0.34)'; c.lineWidth = 1.8;
      for (let q = 0; q < 3; q++) {
        const a = S.stirPh * 0.9 + q * 2.1;
        c.beginPath(); c.ellipse(cx + 4, bot - tot * (0.28 + q * 0.2), 22 + q * 6, 3.2, 0, a, a + 1.5); c.stroke();
      }
    }
    c.restore();
    O4.beaker(c, cx, by, BW, BH, {});
  }

  function drawOwnRod(c, S) {
    if (S.rodIn < 0.02 || S.act) return;
    const k = stirK(S), ph = S.stirPh, st = rodStatic(S), off = (1 - S.rodIn) * -80;
    const dx = Math.cos(ph) * 21 * k, dy = Math.sin(ph) * 3 * k;
    O4.glassRod(c, st.tx + dx * 0.12, st.ty + off, st.bx + dx, st.by + dy + off, { a: S.rodIn });
  }

  function drawBottles(c, S, t) {
    const order = BOT.map((_, i) => i).sort((p, q) => (S.act && S.act.i === p ? 1 : 0) - (S.act && S.act.i === q ? 1 : 0));
    order.forEach(i => {
      const b = BOT[i], act = S.act && S.act.i === i ? S.act : null;
      O4.pourAlongRod(c, {
        rod: act ? rodStatic(S) : OFF_ROD, uLip: 0.15, kind: 'beaker', R: b.R, H: b.H,
        fill0: act ? act.f0 : S.bot[i].lvl, fill1: act ? act.f1 : S.bot[i].lvl,
        approachP: act ? act.app : 0, pourP: act ? act.pour : 0, a: 1,
        from: { x: b.x, y: lerp(B - b.H, HOVER_Y, act ? ease(act.lift) : 0), ang: 1e-6 },
        colTop: b.colTop, col: b.col, meniscusCol: b.mer, surfY: surfY(S), t
      });
    });
  }

  function labelsRow(c, S) {
    const put = (zh, en, x, row, col, maxW) => {
      const str = T(zh, en), y = row ? 520 : 490;
      const w = W5.tw(c, str, 22, false);
      const xx = Math.max(6 + w / 2, Math.min(954 - w / 2, x));
      W5.label(c, str, xx, y, col || COL.dim, 22, 'center', false);
    };
    BOT.forEach(b => put(b.zh, b.en, b.x, b.row, b.lab || COL.white));
    if (Math.abs(S.bx - HOME) < 1 && Math.abs(S.by - B) < 1) put('小燒杯', 'Small beaker', HOME, 0, COL.white);
    put('藥匙', 'Spatula', 516, 0, COL.white);
    put('濾紙', 'Filter paper', PAPER_X, 1, COL.white);
    put('熱水浴', 'Water bath', BATH_X, 0, COL.white);
    put('酒精燈', 'Alcohol lamp', BATH_X, 1, COL.white);
  }

  /* 「下一步」提示：在該做的東西底下脈動的光圈 */
  function hints(c, S, t) {
    const pts = [];
    const p = S.phase;
    if (S.seq.busy) return;
    if (p === 0) pts.push([BOARD.x + BOARD.w / 2, 150, 70]);
    if (p === 1) { pts.push([BOT[0].x, B - 40, 40]); pts.push([BOT[1].x, B - 40, 40]); }
    if (p === 2) pts.push([BOT[2].x, B - 40, 40]);
    if (p === 3) pts.push([BATH_X, B - 40, 54]);
    if (p === 4) pts.push([HOME, B - 50, 56]);
    if (p === 8) pts.push([BOT[3].x, B - 40, 50]);
    if (p === 9) pts.push([SPOON_X + 12, B - 14, 44]);
    pts.forEach(q => {
      const a = 0.16 + 0.12 * Math.sin(t * 4);
      W5.glow(c, q[0], q[1], q[2] + 6 * Math.sin(t * 4), COL.yellow, a);
      const rr = q[2] * 0.9 + 7 * (0.5 + 0.5 * Math.sin(t * 4));
      c.save(); c.strokeStyle = COL.yellow; c.globalAlpha = 0.55 - 0.35 * (0.5 + 0.5 * Math.sin(t * 4)); c.lineWidth = 3; c.setLineDash([8, 7]); c.lineDashOffset = -t * 30;
      c.beginPath(); c.arc(q[0], q[1], rr, 0, TAU); c.stroke(); c.restore();
    });
  }

  function drawBench(c, S, t) {
    /* 三腳架＋陶瓷纖維網＋熱水盤＋酒精燈 */
    const bx = BATH_X;
    c.save();
    c.strokeStyle = '#7d8688'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(bx - 88, G + 6); c.lineTo(bx - 98, B); c.moveTo(bx + 88, G + 6); c.lineTo(bx + 98, B); c.stroke();
    c.restore();
    c.save(); c.beginPath(); c.rect(0, G + 9, 960, 200); c.clip();
    O4.lamp(c, bx, B, { s: 0.88, on: S.lampOn, fk: S.fk, fh: 40, t, seed: 3 });
    c.restore();
    if (S.lampOn && S.fk > 0.05) W5.glow(c, bx, G + 14, 54 * S.fk, '#ffa640', 0.28 * S.fk);
    c.fillStyle = '#8a9294'; W5.rr(c, bx - 94, G, 188, 6, 2); c.fill();
    c.fillStyle = '#e8e2d4'; W5.rr(c, bx - 78, G - 5, 156, 6, 2); c.fill();
    c.fillStyle = W5.mix('#bfb6a4', '#f08a4b', clamp01(S.hot * 0.85)); W5.rr(c, bx - 34, G - 5, 68, 6, 2); c.fill();
    /* 燈帽 */
    const capBase = B - 66 * 0.88;
    let cxp = bx, cyp = capBase;
    if (S.cap < 0.5) { cyp = capBase - ease(S.cap / 0.5) * 48; }
    else { const e = ease((S.cap - 0.5) / 0.5); cxp = lerp(bx, bx + 64, e); cyp = lerp(capBase - 48, B, e); }
    O4.lampCap(c, cxp, cyp, { s: 0.88 });
    if (S.smoke > 0.01) O4.smoke(c, bx, G + 20, t, { a: S.smoke, h: 40, n: 5, r: 5 });

    /* 熱水盤（後半）→ 小燒杯在 drawAll 畫 → 水的前景與盤緣 */
    const px0 = bx - 82, pw = 164, ptop = G - 60, pb = G - 1;
    const wy = pb - 46;
    c.fillStyle = 'rgba(185,228,242,0.08)'; W5.rr(c, px0, ptop, pw, pb - ptop, 5); c.fill();
    c.fillStyle = 'rgba(120,190,235,0.30)';
    c.beginPath(); c.moveTo(px0 + 2, pb - 1);
    c.lineTo(px0 + 2, wy);
    for (let x = px0 + 2; x <= px0 + pw - 2; x += 6) c.lineTo(x, wy + Math.sin((x - px0) * 0.12 + t * 2) * (0.6 + 1.6 * S.hot));
    c.lineTo(px0 + pw - 2, pb - 1); c.closePath(); c.fill();
    if (S.hot > 0.3) {
      c.strokeStyle = 'rgba(240,250,255,0.7)'; c.lineWidth = 1.3;
      for (let i = 0; i < 9; i++) {
        const u = (t * 0.6 + i / 9) % 1, xx = px0 + 12 + hash(i * 3.3) * (pw - 24);
        c.globalAlpha = Math.sin(u * Math.PI) * 0.8 * S.hot;
        c.beginPath(); c.arc(xx, pb - 4 - u * 42, 1.5 + hash(i + 4) * 2, 0, TAU); c.stroke();
      }
      c.globalAlpha = 1;
    }
  }
  function drawBathFront(c, S, t) {
    const bx = BATH_X, px0 = bx - 82, pw = 164, ptop = G - 60, pb = G - 1, wy = pb - 46;
    c.fillStyle = 'rgba(120,190,235,0.16)'; c.fillRect(px0 + 2, wy + 1, pw - 4, pb - wy - 2);
    c.strokeStyle = 'rgba(225,245,255,0.86)'; c.lineWidth = 2.8; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(px0 - 4, ptop); c.lineTo(px0, ptop + 4); c.lineTo(px0, pb); c.lineTo(px0 + pw, pb); c.lineTo(px0 + pw, ptop + 4); c.lineTo(px0 + pw + 4, ptop); c.stroke();
    if (S.hot > 0.4) O4.smoke(c, bx, wy - 6, t, { a: 0.55 * S.hot, h: 52, n: 6, r: 6, col: '#dfeaee', spread: 26 });
  }

  function drawPaper(c, S, t) {
    const px = PAPER_X, py = B - 5;
    c.fillStyle = 'rgba(200,230,245,0.22)'; c.beginPath(); c.ellipse(px, py + 2, 38, 7, 0, 0, TAU); c.fill();
    c.fillStyle = '#f3f1ea'; c.strokeStyle = 'rgba(140,150,140,0.8)'; c.lineWidth = 1.5;
    c.beginPath(); c.ellipse(px, py, 32, 6, 0, 0, TAU); c.fill(); c.stroke();
    if (S.cake > 0.02) {
      const k = Math.sqrt(S.cake);
      c.fillStyle = '#fbfaf2'; c.strokeStyle = 'rgba(165,160,145,0.95)'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(px - 22 * k, py - 2);
      c.bezierCurveTo(px - 24 * k, py - 20 * k, px - 6 * k, py - 26 * k, px, py - 24 * k);
      c.bezierCurveTo(px + 8 * k, py - 28 * k, px + 26 * k, py - 18 * k, px + 22 * k, py - 2);
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(px - 6 * k, py - 15 * k, 7 * k, 3 * k, -0.3, 0, TAU); c.fill();
      if (S.cake > 0.85) O4.T(c, 1, T('肥皂', 'Soap'), px, py - 46, COL.yellow, 22, 'center', false, 120);
    }
  }
  function drawSpoon(c, S) {
    const sp = S.spoon;
    c.save(); c.translate(sp.x, sp.y); c.rotate(sp.a);
    c.lineCap = 'round';
    c.strokeStyle = 'rgba(11,26,21,0.75)'; c.lineWidth = 8; c.beginPath(); c.moveTo(12, 0); c.lineTo(66, 0); c.stroke();
    c.strokeStyle = '#d3dcde'; c.lineWidth = 5; c.beginPath(); c.moveTo(12, 0); c.lineTo(66, 0); c.stroke();
    c.fillStyle = '#d3dcde'; c.strokeStyle = O4.INK; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(-15, -1); c.quadraticCurveTo(-13, 9, 0, 9); c.quadraticCurveTo(13, 9, 15, -1); c.closePath(); c.fill(); c.stroke();
    if (sp.load > 0.02) {
      const k = sp.load;
      c.fillStyle = '#fbfaf2'; c.strokeStyle = 'rgba(165,160,145,0.95)'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(-14 * k, -1); c.quadraticCurveTo(0, -16 * k - 2, 14 * k, -1); c.closePath(); c.fill(); c.stroke();
    }
    c.restore();
  }

  /* ── 護具小人、護目鏡、手套 ── */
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
  function drawGear(c, S, t) {
    /* 掛板 */
    O4.panel(c, BOARD.x, BOARD.y, BOARD.w, BOARD.h, { col: 'rgba(246,243,234,0.28)', dash: [7, 6] });
    const g = S.gog, bob = Math.sin(t * 3) * (g < 0.02 ? 4 : 0);
    const g1 = ease(seg(g, 0, 0.7)), g2 = ease(seg(g, 0.3, 1));
    /* 護目鏡 */
    const gx0 = BOARD.x + 62, gy0 = 132 + bob;
    const gx = lerp(gx0, AV.x, g1), gy = lerp(gy0, AV.y - 1, g1) - Math.sin(g1 * Math.PI) * 36;
    O4.goggles(c, gx, gy, { s: lerp(0.9, 0.42, g1), on: g1 > 0.95 });
    /* 手套 */
    const l0 = [BOARD.x + 132, 134 + bob], l1 = [BOARD.x + 160, 134 + bob];
    const t0 = [AV.x - 38, AV.y + 56], t1 = [AV.x + 38, AV.y + 56];
    const ar = Math.sin(g2 * Math.PI) * 34;
    glove(c, lerp(l0[0], t0[0], g2), lerp(l0[1], t0[1], g2) - ar, lerp(1, 0.78, g2), false);
    glove(c, lerp(l1[0], t1[0], g2), lerp(l1[1], t1[1], g2) - ar, lerp(1, 0.78, g2), true);
    if (g >= 0.98) { O4.T(c, 1, T('✔ 已穿戴護具', '✔ Protected'), BOARD.x + BOARD.w / 2, BOARD.y + BOARD.h / 2, COL.green, 22, 'center', false, BOARD.w - 12); O4.T(c, 1, T('護目鏡＋手套', 'Goggles + gloves'), BOARD.x + BOARD.w / 2, BOARD.y + BOARD.h / 2 + 32, COL.dim, 22, 'center', false, BOARD.w - 12); }
    if (g < 0.98) O4.T(c, 1 - g, T('護目鏡＋手套', 'Goggles + gloves'), BOARD.x + BOARD.w / 2, 192, COL.white, 22, 'center', false, BOARD.w - 8);
    /* 小人輪廓 */
    c.save();
    c.globalAlpha = 0.45 + 0.55 * g;
    c.fillStyle = 'rgba(246,243,234,0.10)'; c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 2.4;
    if (g < 0.98) c.setLineDash([5, 5]);
    c.beginPath(); c.moveTo(AV.x - 34, AV.y + 58); c.quadraticCurveTo(AV.x - 34, AV.y + 24, AV.x, AV.y + 24); c.quadraticCurveTo(AV.x + 34, AV.y + 24, AV.x + 34, AV.y + 58); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(AV.x, AV.y, 19, 0, TAU); c.fill(); c.stroke();
    c.restore();
    if (g >= 0.98) { O4.goggles(c, AV.x, AV.y - 1, { s: 0.42, on: true }); }
  }

  /* ── 搧聞：氣味波紋與對話泡泡 ── */
  function drawSniff(c, S, t) {
    const mouth = [S.bx + 6, S.by - BH - 4], nose = [AV.x - 8, AV.y + 12];
    if (S.fan > 0.01 && S.fan < 0.999) {
      const env = Math.sin(clamp01(S.fan) * Math.PI);
      const col = S.smell === 1 ? COL.coral : S.smell === 2 ? COL.yellow : '#a3b8b0';
      const al = (S.smell === 1 ? 1 : S.smell === 2 ? 0.55 : 0.35) * env;
      O4.odorWaves(c, mouth[0], mouth[1], nose[0], nose[1], t * 1.4, col, al);
      O4.odorWaves(c, mouth[0] - 14, mouth[1] + 6, nose[0] - 14, nose[1] + 8, t * 1.4 + 0.4, col, al * 0.8);
      O4.odorWaves(c, mouth[0] + 16, mouth[1], nose[0] + 12, nose[1] + 6, t * 1.4 + 0.7, col, al * 0.8);
      /* 搧風的箭頭（沒有手：用氣流方向表示） */
      c.save(); c.globalAlpha = 0.8 * env;
      const sw = Math.sin(t * 14) * 5;
      [[-26, 0], [-14, 12]].forEach(o => W5.arrow(c, mouth[0] + o[0] - 12, mouth[1] + 26 + o[1] + sw, mouth[0] + o[0] + 22, mouth[1] + 8 + o[1] + sw, 'rgba(246,243,234,0.8)', 3, 10));
      c.restore();
    }
    if (S.smellA > 0.02 && S.smell) {
      const txt = S.smell === 1 ? T('搧聞：還有酒精味', 'Smell: still alcohol') : S.smell === 2 ? T('搧聞：味道變淡了', 'Smell: getting faint') : T('搧聞：聞不到酒精味', 'Smell: no alcohol!');
      const col = S.smell === 1 ? COL.coral : S.smell === 2 ? COL.yellow : COL.green;
      O4.P(c, S.smellA, txt, 520, 104, col, 22, 'center', false, 330);
    }
  }

  function drawClock(c, S) {
    if (!(S.inBath || (S.phase >= 5 && S.phase <= 6))) return;
    if (!S.inBath) return;
    const x = 468, y = 196, mins = Math.round(S.heat * 15);
    c.fillStyle = '#f6f3ea'; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.fill();
    c.fillStyle = '#243c34'; c.beginPath(); c.arc(x, y, 25, 0, TAU); c.fill();
    c.fillStyle = '#ffb347'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, 25, -Math.PI / 2, -Math.PI / 2 + TAU * clamp01(S.heat)); c.closePath(); c.fill();
    c.strokeStyle = '#f6f3ea'; c.lineWidth = 3; c.lineCap = 'round';
    const ha = -Math.PI / 2 + TAU * clamp01(S.heat);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ha) * 19, y + Math.sin(ha) * 19); c.stroke();
    O4.T(c, 1, T(`加熱 ${mins} 分鐘`, `Heating ${mins} min`), x, y + 52, COL.yellow, 22, 'center', false, 190);
  }

  /* ── 放大鏡 ── */
  function drawTail(cc, x, y, a, t, k, wob) {
    cc.save(); cc.globalAlpha *= a; cc.lineJoin = 'round'; cc.lineCap = 'round';
    const pts = [];
    for (let q = 0; q <= 5; q++) pts.push([x + q * (TL / 5), y + ((q % 2) ? -3.4 : 3.4) + Math.sin(t * 2.4 + q * 0.9 + k) * 1.6 * wob]);
    cc.strokeStyle = 'rgba(11,26,21,0.85)'; cc.lineWidth = 5.6; cc.beginPath(); pts.forEach((p, i) => i ? cc.lineTo(p[0], p[1]) : cc.moveTo(p[0], p[1])); cc.stroke();
    cc.strokeStyle = '#ffd166'; cc.lineWidth = 3; cc.beginPath(); pts.forEach((p, i) => i ? cc.lineTo(p[0], p[1]) : cc.moveTo(p[0], p[1])); cc.stroke();
    cc.restore();
  }
  function naIon(cc, x, y, a) {
    if (a <= 0.02) return;
    cc.save(); cc.globalAlpha *= a;
    W5.ball(cc, x, y, 6.2, '#ffb347');
    cc.lineWidth = 1.4; cc.strokeStyle = '#7a4a10'; cc.beginPath(); cc.arc(x, y, 6.2, 0, TAU); cc.stroke();
    cc.strokeStyle = '#3a2208'; cc.lineWidth = 1.8; cc.beginPath(); cc.moveTo(x - 3, y); cc.lineTo(x + 3, y); cc.moveTo(x, y - 3); cc.lineTo(x, y + 3); cc.stroke();
    cc.restore();
  }
  function clIon(cc, x, y, a) {
    if (a <= 0.02) return;
    cc.save(); cc.globalAlpha *= a;
    W5.ball(cc, x, y, 6.8, '#7be0a0');
    cc.lineWidth = 1.4; cc.strokeStyle = '#1d5a38'; cc.beginPath(); cc.arc(x, y, 6.8, 0, TAU); cc.stroke();
    cc.strokeStyle = '#0f3a22'; cc.lineWidth = 1.8; cc.beginPath(); cc.moveTo(x - 3, y); cc.lineTo(x + 3, y); cc.stroke();
    cc.restore();
  }
  function ohIon(cc, x, y, a) {
    if (a <= 0.02) return;
    cc.save(); cc.globalAlpha *= a;
    O4.atom(cc, x + 5, y - 3, 'H', 3.6, { label: false });
    O4.atom(cc, x, y, 'O', 5.6, { label: false });
    cc.restore();
  }
  function ethanol(cc, x, y, a) {
    if (a <= 0.02) return;
    cc.save(); cc.globalAlpha *= a;
    O4.bond(cc, x, y, x + 8, y - 4, { lw: 2.4 }); O4.bond(cc, x + 8, y - 4, x + 16, y + 1, { lw: 2.4 });
    O4.atom(cc, x, y, 'C', 4.4, { label: false }); O4.atom(cc, x + 8, y - 4, 'C', 4.4, { label: false }); O4.atom(cc, x + 16, y + 1, 'O', 4.6, { label: false });
    cc.restore();
  }

  function paintLoupe(cc, S, t) {
    const mixK = ease(S.mix), rx = ease(S.rx), sp = ease(S.sp), r = M.r;
    cc.save(); cc.translate(M.x, M.y);
    /* 底色：分層、混合、鹽析 */
    const sepA = (1 - mixK) * (S.lay.oil > 0.5 ? 1 : 0);
    if (S.lay.oil > 0.5 && S.lay.na > 0.5) {
      cc.fillStyle = `rgba(255,208,84,${(0.13 * sepA).toFixed(3)})`; cc.fillRect(-r, -r, 2 * r, r + 18);
      cc.fillStyle = `rgba(160,205,255,${(0.17 * sepA).toFixed(3)})`; cc.fillRect(-r, 18, 2 * r, r);
      if (sepA > 0.02) {
        cc.save(); cc.globalAlpha = sepA; cc.setLineDash([6, 5]); cc.strokeStyle = 'rgba(246,243,234,0.65)'; cc.lineWidth = 2;
        cc.beginPath(); cc.moveTo(-r, 18); cc.lineTo(r, 18); cc.stroke(); cc.restore();
      }
    }
    if (mixK > 0.02) { cc.fillStyle = `rgba(240,225,170,${(0.10 * mixK * (1 - sp)).toFixed(3)})`; cc.fillRect(-r, -r, 2 * r, 2 * r); }
    if (sp > 0.02) {
      cc.fillStyle = `rgba(250,248,238,${(0.10 * sp).toFixed(3)})`; cc.fillRect(-r, -r, 2 * r, r - 2);
      cc.fillStyle = `rgba(160,215,245,${(0.18 * sp).toFixed(3)})`; cc.fillRect(-r, -2, 2 * r, r + 2);
      cc.save(); cc.globalAlpha = sp; cc.setLineDash([6, 5]); cc.strokeStyle = 'rgba(246,243,234,0.7)'; cc.lineWidth = 2;
      cc.beginPath(); cc.moveTo(-r, -2); cc.lineTo(r, -2); cc.stroke(); cc.restore();
    }

    /* 酒精分子 */
    if (S.lay.alc > 0.3) {
      const ea = clamp01(S.lay.alc / H_ALC);
      for (let k = 0; k < 5; k++) {
        const ev = clamp01(clamp01((S.heat - 0.06) / 0.62) * 1.5 - k * 0.12);
        const bx0 = lerp(ETH_SEP[k][0], ETH_MIX[k][0], mixK), by0 = lerp(ETH_SEP[k][1], ETH_MIX[k][1], mixK);
        const x = bx0 + Math.sin(t * 1.9 + k * 2) * 3 + ev * (k % 2 ? 22 : -18), y = by0 + Math.cos(t * 1.7 + k) * 3 - ev * 130;
        ethanol(cc, x - 8, y, ea * (1 - ev));
      }
    }

    /* 甘油（骨架＋OH）與三酸甘油酯尾巴／蝌蚪 */
    const heads = [];
    if (S.lay.oil > 0.5) {
      const oa = clamp01(S.lay.oil / H_OIL);
      cc.save(); cc.globalAlpha = oa;
      const gpos = [];
      for (let i = 0; i < 2; i++) {
        const jx = Math.sin(t * 1.5 + i * 2.4) * 2.2 * (0.6 + mixK), jy = Math.cos(t * 1.3 + i * 1.7) * 2.2 * (0.6 + mixK);
        let x = lerp(TG[i].sep[0], TG[i].mix[0], mixK) + jx, y = lerp(TG[i].sep[1], TG[i].mix[1], mixK) + jy;
        x = lerp(x, GSALT[i][0], sp); y = lerp(y, GSALT[i][1], sp);
        gpos.push([x, y]);
      }
      for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) {
        const k = i * 3 + j, ny = gpos[i][1] + (j - 1) * 16;
        const h0 = [gpos[i][0] + 19, ny];
        let h = [lerp(h0[0], FIN[k][0], rx), lerp(h0[1], FIN[k][1], rx)];
        h = [lerp(h[0], SALTH[k][0], sp), lerp(h[1], SALTH[k][1], sp)];
        const wob = rx * (1 - sp * 0.6);
        h = [h[0] + Math.sin(t * 2.1 + k * 1.3) * 2.2 * rx, h[1] + Math.cos(t * 1.8 + k) * 2 * rx];
        heads[k] = h;
      }
      /* 甘油骨架 */
      for (let i = 0; i < 2; i++) {
        const [x, y] = gpos[i];
        W5.glow(cc, x + 6, y, 26, '#8be28f', 0.30);
        cc.strokeStyle = 'rgba(11,26,21,0.85)'; cc.lineWidth = 7.5; cc.lineCap = 'round'; cc.beginPath(); cc.moveTo(x, y - 16); cc.lineTo(x, y + 16); cc.stroke();
        cc.strokeStyle = '#8be28f'; cc.lineWidth = 4.2; cc.beginPath(); cc.moveTo(x, y - 16); cc.lineTo(x, y + 16); cc.stroke();
        for (let j = 0; j < 3; j++) {
          const ny = y + (j - 1) * 16, k = i * 3 + j, h = heads[k];
          /* 酯鍵（尚未被剪開時連著尾巴） */
          if (rx < 0.14) O4.bond(cc, x + 11, ny, h[0], h[1], { lw: 3, a: 1 - rx / 0.14 });
          O4.bond(cc, x, ny, x + 11, ny, { lw: 3 });
          O4.atom(cc, x, ny, 'C', 6.2, { label: false });
          O4.atom(cc, x + 11, ny, 'O', 5.2, { label: false });
          if (rx > 0.12) O4.atom(cc, x + 18, ny - 7, 'H', 3.6, { label: false, a: clamp01((rx - 0.12) * 3) });
          /* 被剪開的瞬間：小火花 */
          if (rx > 0.02 && rx < 0.98 && S.heat < 0.995) {
            const fl = 0.5 + 0.5 * Math.sin(t * 9 + k * 1.7);
            W5.glow(cc, x + 15, ny, 11, '#ffe066', 0.45 * fl * Math.sin(clamp01(rx) * Math.PI));
          }
        }
      }
      cc.restore();
      /* 尾巴＋頭（脂肪酸鈉＝肥皂小蝌蚪） */
      for (let k = 0; k < 6; k++) {
        const h = heads[k];
        cc.save(); cc.globalAlpha = oa;
        drawTail(cc, h[0] + 4, h[1], 1, t, k, 0.4 + rx);
        const hr = lerp(4.5, 7.6, clamp01(rx * 2.2));
        W5.ball(cc, h[0], h[1], hr, '#4dd2ff');
        cc.lineWidth = 1.5; cc.strokeStyle = '#13506a'; cc.beginPath(); cc.arc(h[0], h[1], hr, 0, TAU); cc.stroke();
        if (rx > 0.6) { cc.strokeStyle = '#0b3550'; cc.lineWidth = 1.8; cc.beginPath(); cc.moveTo(h[0] - 3, h[1]); cc.lineTo(h[0] + 3, h[1]); cc.stroke(); }
        cc.restore();
      }
    }

    /* Na⁺、OH⁻ */
    if (S.lay.na > 0.5) {
      const na = clamp01(S.lay.na / H_NA);
      for (let k = 0; k < 6; k++) {
        const jx = Math.sin(t * 1.7 + k * 2.1) * 2.6, jy = Math.cos(t * 1.5 + k * 1.3) * 2.6;
        /* Na⁺：反應後貼到蝌蚪頭旁，與頭組成脂肪酸鈉 */
        let nx = lerp(NA_SEP[k][0], NA_MIX[k][0], mixK) + jx, ny = lerp(NA_SEP[k][1], NA_MIX[k][1], mixK) + jy;
        if (heads[k]) { nx = lerp(nx, heads[k][0] + lerp(-6, -11, sp), rx); ny = lerp(ny, heads[k][1] + lerp(-13, 0, sp), rx); }
        naIon(cc, nx, ny, na);
        /* OH⁻：被消耗掉 */
        const oa = clamp01(1 - clamp01(rx * 1.5 - k * 0.07) * 1.15);
        if (oa > 0.02) {
          let ox = lerp(OH_SEP[k][0], OH_MIX[k][0], mixK) + Math.sin(t * 1.6 + k) * 2.6, oy = lerp(OH_SEP[k][1], OH_MIX[k][1], mixK) + Math.cos(t * 1.4 + k * 2) * 2.6;
          if (heads[k]) { const q = clamp01(rx * 1.5 - k * 0.07); ox = lerp(ox, heads[k][0] - 18, q * 0.7); oy = lerp(oy, heads[k][1] + 6, q * 0.7); }
          ohIon(cc, ox, oy, na * oa);
        }
      }
    }
    /* 鹽水：Na⁺、Cl⁻ 湧進下層 */
    if (sp > 0.02) {
      SALT_NA.forEach((p, k) => naIon(cc, p[0] + Math.sin(t * 1.6 + k) * 2.4, p[1] + Math.cos(t * 1.4 + k * 2) * 2.4, sp));
      SALT_CL.forEach((p, k) => clIon(cc, p[0] + Math.sin(t * 1.5 + k * 2) * 2.4, p[1] + Math.cos(t * 1.7 + k) * 2.4, sp));
    }

    /* 小標（≥16px） */
    if (S.lay.oil > 0.5 && rx < 0.2 && sp < 0.05 && mixK > 0.4) {
      const la = (mixK - 0.4) / 0.6 * (1 - rx * 5);
      O4.T(cc, la, T('油脂', 'Fat'), TG[0].mix[0] + 26, TG[0].mix[1] - 34, '#ffd166', 16, 'center', false, 70);
      if (S.lay.na > 0.5) {
        O4.fx(cc, 'Na^+', NA_MIX[2][0], NA_MIX[2][1] - 16, '#ffb347', 16, 'center', la, 60);
        O4.fx(cc, 'OH^-', OH_MIX[5][0], OH_MIX[5][1] + 16, '#ff8a78', 16, 'center', la, 60);
      }
    }
    if (rx > 0.85 && sp < 0.5) {
      const h = heads[3] || [0, 0];
      O4.T(cc, (rx - 0.85) / 0.15 * (1 - sp * 2), T('肥皂', 'Soap'), h[0] + 26, h[1] + 17, '#4dd2ff', 16, 'center', false, 70);
      O4.T(cc, (rx - 0.85) / 0.15 * (1 - sp * 2), T('甘油', 'Glycerol'), -46, 4, '#8be28f', 16, 'center', false, 80);
    }
    if (sp > 0.6) {
      O4.T(cc, (sp - 0.6) / 0.4, T('↑ 肥皂在上層', '↑ Soap on top'), 0, -17, '#4dd2ff', 16, 'center', false, 150);
      O4.T(cc, (sp - 0.6) / 0.4, T('↓ 甘油在下層', '↓ Glycerol below'), 0, 12, '#8be28f', 16, 'center', false, 150);
    }
    if (sepA > 0.2) {
      O4.T(cc, sepA, T('↑ 油層', '↑ Oil layer'), -52, 7, '#ffd166', 16, 'center', false, 90);
      O4.T(cc, sepA, T('↓ 鹼水層', '↓ NaOH layer'), -44, 29, '#9cc8ff', 16, 'center', false, 100);
    }
    cc.restore();
  }

  function loupeCaption(S) {
    if (S.phase >= 9 || S.sp > 0.3) return T('肥皂聚到上層', 'Soap rises on top');
    if (S.rx > 0.9) return T('肥皂＋甘油生成', 'Soap + glycerol');
    if (S.rx > 0.02) return T('油脂被鹼「剪開」', 'Fat cut by NaOH');
    if (S.mix > 0.5) return T('酒精讓兩層互溶', 'Mixed by alcohol');
    if (S.lay.na > 0.5 && S.lay.oil > 0.5) return T('油與鹼水分兩層', 'Two layers');
    return T('放大鏡：等原料', 'Magnifier: waiting');
  }

  function drawRight(c, S, t) {
    const k = S.lay.oil > 0.5 ? 1 : 0.4;
    const rim = S.rx > 0.5 ? COL.coral : COL.teal;
    O4.loupe(c, M.x, M.y, M.r, k, cc => paintLoupe(cc, S, t), { from: [S.bx + 44, S.by - 38], rim, handleAng: -0.8 });
    O4.P(c, 1, loupeCaption(S), 840, 358, rim, 22, 'center', false, 236);
    /* 反應式 */
    const px = 742, py = 384, pw = 210, ph = 112;
    O4.panel(c, px, py, pw, ph, { col: 'rgba(246,243,234,0.30)' });
    const lit2 = S.phase >= 4 ? 1 : 0.35, lit3 = S.rx > 0.5 || S.phase >= 6 ? 1 : 0.35;
    O4.T(c, 1, T('油脂＋氫氧化鈉', 'Fat + NaOH'), px + pw / 2, py + 19, '#ffd166', 22, 'center', false, pw - 8);
    O4.T(c, lit2, T('→（酒精、加熱）', '→ (alcohol, heat)'), px + pw / 2, py + 47, COL.dim, 22, 'center', false, pw - 8);
    O4.T(c, lit3, T('脂肪酸鈉（肥皂）', 'Soap (Na salt)'), px + pw / 2, py + 76, '#4dd2ff', 22, 'center', false, pw - 8);
    O4.T(c, lit3, T('＋甘油（丙三醇）', '+ Glycerol'), px + pw / 2, py + 101, '#8be28f', 22, 'center', false, pw - 8);
  }

  /* ── 主畫面 ── */
  function draw(c, S) {
    O4.backdrop(c, { bench: B });
    const t = S.tt;
    drawRight(c, S, t);
    hints(c, S, t);
    drawBench(c, S, t);
    drawReact(c, S, t);
    drawBathFront(c, S, t);
    drawOwnRod(c, S);
    drawPaper(c, S, t);
    drawBottles(c, S, t);
    drawSpoon(c, S);
    drawGear(c, S, t);
    drawSniff(c, S, t);
    drawClock(c, S);
    labelsRow(c, S);
  }

  /* ── 結果框 ── */
  const EQ = () => `<div><span class="lw-y">${T('反應式：', 'Equation: ')}</span>${T('油脂＋氫氧化鈉 →（酒精、加熱）脂肪酸鈉（肥皂）＋丙三醇（甘油）', 'Fat + NaOH → (alcohol, heat) sodium fatty-acid salt (soap) + glycerol')}</div>`;
  function result(S) {
    const p = S.phase;
    if (p === 0) return `<div><span class="lw-c">${T('步驟 1：', 'Step 1: ')}</span>${T('氫氧化鈉溶液有<b>腐蝕性</b>！先按「1」戴上護目鏡和手套；萬一沾到皮膚，要用<b>大量清水</b>沖洗。', 'NaOH solution is <b>corrosive</b>! Tap "1" to put on goggles and gloves; if it touches your skin, rinse with <b>plenty of water</b>.')}</div>`;
    if (p === 1) return `<div><span class="lw-ok">${T('護具戴好了。', 'Protected! ')}</span>${T('步驟 2：玻棒斜放在小燒杯裡，瓶口<b>靠在玻棒上</b>，讓沙拉油、氫氧化鈉溶液<b>沿著玻棒</b>流進去。', 'Step 2: rest each bottle\'s mouth <b>on the glass rod</b> so the oil and NaOH solution run <b>down the rod</b> into the small beaker.')}</div>`;
    if (p === 2) return `<div><span class="lw-y">${T('觀察：', 'Observe: ')}</span>${T('油<b>浮在上面</b>、氫氧化鈉溶液在下面，<b>分成兩層</b>不混合（放大鏡裡也是各在各的層）。按「3」沿玻棒加酒精並攪拌。', 'The oil <b>floats on top</b> and the NaOH solution stays below: <b>two layers</b> that will not mix. Tap "3" to add alcohol down the rod and stir.')}</div>`;
    if (p === 3) return `<div><span class="lw-ok">${T('兩層混成一層了！', 'One layer now! ')}</span>${T('酒精是<b>助溶劑</b>，幫油和鹼水互溶，不是催化劑。酒精<b>易燃</b>，不能直接用火燒，所以先按「4」點燃酒精燈。', 'Alcohol is a <b>co-solvent</b> that helps oil and alkali mix, not a catalyst. It is <b>flammable</b>, so we never heat it directly: tap "4" to light the lamp.')}</div>`;
    if (p === 4) return `<div><span class="lw-c">${T('酒精燈點燃了。', 'The lamp is lit. ')}</span>${T('按「5」把小燒杯放進熱水浴，<b>隔水加熱</b>並一邊攪拌。', 'Tap "5" to stand the beaker in the hot water bath: <b>heat it in a water bath</b> and keep stirring.')}</div>`;
    if (p === 5) {
      const thick = S.paste > 0.45 ? T('越攪越<b>濃稠</b>了。', 'It is getting <b>thick</b>. ') : '';
      const last = S.sniffN === 0 ? '' : S.lastSniff === 1 ? `<div><span class="lw-bad">${T('上次搧聞：', 'Last smell: ')}</span>${T('還有酒精味，反應還沒完成，再攪一會兒。', 'Still smells of alcohol: not finished, keep stirring.')}</div>`
        : `<div><span class="lw-y">${T('上次搧聞：', 'Last smell: ')}</span>${T('酒精味變淡了，快好了，再攪一會兒再聞。', 'The smell is fading: nearly done, stir a bit more and smell again.')}</div>`;
      return `<div><span class="lw-y">${T('加熱中：', 'Heating: ')}</span>${thick}${T('每隔一會兒按「👃 搧聞」聞一下；<b>聞不到酒精味</b>就代表反應完成。', 'Every so often tap "👃 Waft & smell"; when you <b>cannot smell alcohol</b>, the reaction is complete.')}</div>${last}`;
    }
    if (p === 6) return `<div><span class="lw-ok">${T('聞不到酒精味了！', 'No alcohol smell! ')}</span>${T('酒精揮發完，<b>皂化反應完成</b>。按「6」熄燈，把小燒杯拿回桌上。', 'The alcohol has evaporated, so the <b>saponification is complete</b>. Tap "6": lamp out, beaker back on the bench.')}</div>${EQ()}`;
    if (p === 7) return `<div class="lw-big lw-y">${T('👇 猜猜看：等一下倒入飽和食鹽水，做出來的肥皂會在哪裡？', '👇 Predict: after we pour in saturated salt water, where will the soap be?')}</div>${EQ()}`;
    if (p === 8) return `<div><span class="lw-c">${T('已記錄你的預測！', 'Prediction locked in! ')}</span>${T('按「7」：飽和食鹽水燒杯的<b>尖嘴靠在玻棒上</b>倒進去，再攪一攪。', 'Tap "7": the salt-water beaker\'s <b>spout rests on the rod</b> as it is poured in; then stir.')}</div>`;
    const judge = S.guess === 'float' ? `<span class="lw-ok">${T('✔ 你猜對了！', '✔ You guessed right! ')}</span>` : `<span class="lw-bad">${T('✘ 跟預測不同喔！', '✘ Not what you predicted! ')}</span>`;
    const why = T('肥皂<b>不易溶於食鹽水</b>、<b>密度比鹽水小</b>，所以<b>浮在上面</b>（鹽析）；甘油留在底層溶液裡。', 'Soap <b>barely dissolves in salt water</b> and is <b>less dense</b> than brine, so it <b>floats on top</b> (salting out); glycerol stays in the solution below.');
    if (p === 9) return `<div>${judge}${T('一團團白色固體冒出來，全部浮到上面——這就是肥皂！', 'White lumps appear and all float to the top: that is the soap! ')}${why}</div>${EQ()}<div>${T('按「8」用藥匙把肥皂撈起來。', 'Tap "8" to scoop the soap out with the spatula.')}</div>`;
    return `<div>${judge}${T('這塊白白的固體就是我們做出來的<b>肥皂</b>！', 'This white solid is the <b>soap</b> we made! ')}${why}</div>${EQ()}`;
  }

  /* ── 控制 ── */
  const lab = O4Lab.make({
    key: 'soap',
    tab: 'tab3',
    titleZh: '🧼 動手做：自己做肥皂——皂化與鹽析',
    titleEn: '🧼 Hands-On Lab: Make Your Own Soap — Saponification & Salting Out',
    subZh: '戴護具、沿玻棒倒液、隔水加熱到聞不到酒精味，再用飽和食鹽水把肥皂分離出來！',
    subEn: 'Wear protection, pour down the rod, heat in a water bath until the alcohol smell is gone, then salt out the soap!',
    tipZh: '💡 酒精是助溶劑；聞不到酒精味代表反應完成；肥皂在上層，甘油留在底層溶液裡。',
    tipEn: '💡 Alcohol is a co-solvent; no alcohol smell means the reaction is complete; soap floats on top and glycerol stays in the solution below.',
    init,
    controls(S) {
      const reset = { id: 'reset', zh: '🔄 重新開始', en: '🔄 Start over', on: () => S.reset() };
      if (S.phase === 7) {
        return [{
          kind: 'buttons',
          items: [
            { id: 'g_float', cls: 'teal', zh: '🤔 我猜：浮在上面', en: '🤔 Predict: floats on top', on: () => doStep(S, 'guess:float') },
            { id: 'g_sink', zh: '🤔 我猜：沉到底部', en: '🤔 Predict: sinks to the bottom', on: () => doStep(S, 'guess:sink') },
            { id: 'g_gone', zh: '🤔 我猜：溶掉看不見', en: '🤔 Predict: dissolves away', on: () => doStep(S, 'guess:gone') },
            reset
          ]
        }];
      }
      const st = (id, zh, en, ph, act) => ({ id, zh, en, active: () => S.phase === ph, disabled: () => S.seq.busy || S.phase !== ph, on: () => doStep(S, act) });
      return [{
        kind: 'buttons',
        items: [
          st('gear', '1 🥽 戴護目鏡和手套', '1 🥽 Goggles & gloves', 0, 'gear'),
          st('pour', '2 🫗 沿玻棒倒油和鹼水', '2 🫗 Pour oil & NaOH', 1, 'pour'),
          st('alcohol', '3 🍶 加酒精並攪拌', '3 🍶 Add alcohol & stir', 2, 'alcohol'),
          st('light', '4 🔥 點燃酒精燈', '4 🔥 Light the lamp', 3, 'light'),
          st('bath', '5 ♨️ 熱水浴加熱攪拌', '5 ♨️ Water bath & stir', 4, 'bath'),
          { id: 'sniff', cls: 'teal', zh: '👃 搧聞', en: '👃 Waft & smell', disabled: () => S.seq.busy || S.phase !== 5 || !S.inBath, on: () => doStep(S, 'sniff') },
          st('off', '6 熄燈、拿回桌上', '6 Lamp out, beaker back', 6, 'off'),
          st('salt', '7 🧂 倒入飽和食鹽水', '7 🧂 Pour in salt water', 8, 'salt'),
          st('scoop', '8 🥄 撈起上層肥皂', '8 🥄 Scoop out the soap', 9, 'scoop'),
          reset
        ]
      }];
    },
    step(S, dt) {
      S.tt += dt;
      S.seq.step(dt);
      S.hot += ((S.lampOn ? 1 : 0) - S.hot) * Math.min(1, dt * (S.lampOn ? 0.9 : 0.3));
      if (S.smoke > 0) S.smoke = Math.max(0, S.smoke - dt * 0.45);
      if (S.phase === 5 && S.inBath && S.lampOn) S.heat = Math.min(1, S.heat + dt / HEAT_SEC);
      S.paste = clamp01(S.heat / 0.85);
      S.rx = clamp01((S.heat - 0.04) / 0.72);
      S.stirB += ((S.phase === 5 && S.inBath ? 1 : 0) - S.stirB) * Math.min(1, dt * 3);
      const k = Math.max(S.stirA, S.stirB);
      if (k > 0.03) S.stirPh += dt * 7.5 * (1 - 0.55 * ease(S.paste));
      return true;
    },
    result,
    draw,
    snapshot(S) {
      return {
        phase: S.phase, heat: +S.heat.toFixed(3), rx: +S.rx.toFixed(3), mix: +S.mix.toFixed(3), curd: +S.curd.toFixed(3), sp: +S.sp.toFixed(3),
        smell: S.smell, sniffN: S.sniffN, guess: S.guess, busy: S.seq.busy, inBath: S.inBath, lampOn: S.lampOn, bx: +S.bx.toFixed(1), by: +S.by.toFixed(1),
        lay: S.lay, cake: +S.cake.toFixed(2), scoop: +S.scoop.toFixed(2), act: S.act ? S.act.i : -1
      };
    }
  });
  /* 重新開始：保留同一個狀態物件 */
  const S0 = lab.S;
  S0.reset = () => {
    const n = init();
    Object.keys(n).forEach(k => { S0[k] = n[k]; });
    lab.request();
  };
})();
