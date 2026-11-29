/* ==================================================================
   organics_2_lab_ester_1128_v1.js ｜ 動手做：水果香酯化合成與冷水分層實驗台（tab4）
   嚴格遵守 AGENTS 3.2：滴管按壓用 O2.hand('pinch_three')，搧聞香氣用 O2.hand('open_three')！
   契約：window.W5Lab.ester = { activate, deactivate, relang, _state, S }
   S.run(act, instant)：'banana' / 'apple' / 'pine' / 'h2so4' / 'bath' / 'pour' / 'waft' / 'reset'
   ================================================================== */
(function () {
  'use strict';
  if (typeof O2Lab === 'undefined' || typeof O2 === 'undefined') return;
  const T = O2Lab.T, COL = W5.COL, TAU = Math.PI * 2;
  const clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp, hash = W5.hash;

  const RECIPES = {
    banana: {
      id: 'banana', col: '#ffe066',
      acidZh: '乙酸 CH₃COOH', acidEn: 'Acetic Acid',
      alcZh: '戊醇 C₅H₁₁OH',  alcEn: 'Pentanol',
      esterZh: '乙酸戊酯',     esterEn: 'Pentyl Acetate',
      fml: 'CH3COOC5H11',
      scentZh: '濃郁香蕉果香（香蕉油）', scentEn: 'Sweet Banana Aroma'
    },
    apple: {
      id: 'apple', col: '#ff8040',
      acidZh: '乙酸 CH₃COOH', acidEn: 'Acetic Acid',
      alcZh: '乙醇 C₂H₅OH',   alcEn: 'Ethanol',
      esterZh: '乙酸乙酯',     esterEn: 'Ethyl Acetate',
      fml: 'CH3COOC2H5',
      scentZh: '清新蘋果・甜梨果香', scentEn: 'Crisp Apple / Pear Aroma'
    },
    pine: {
      id: 'pine', col: '#33cc99',
      acidZh: '丁酸 C₃H₇COOH', acidEn: 'Butyric Acid',
      alcZh: '乙醇 C₂H₅OH',    alcEn: 'Ethanol',
      esterZh: '丁酸乙酯',      esterEn: 'Ethyl Butyrate',
      fml: 'C3H7COOC2H5',
      scentZh: '香甜鳳梨熱帶果香', scentEn: 'Tropical Pineapple Aroma'
    }
  };

  let api = null;

  function init() {
    /* stage: 0 已加酸與醇 → 1 已滴濃硫酸 → 2 已熱水浴反應 → 3 已倒入冷水分層 → 4 已搧聞果香 */
    const S = {
      rec: 'banana', stage: 0, animP: 0, animKind: '',
      tt: 0, seq: O2Lab.Seq()
    };
    S.run = function (act, instant) {
      if (act === 'reset') { S.reset(); if (api) api.request(); return; }
      if (RECIPES[act]) {
        S.rec = act; S.stage = 0; S.animKind = ''; S.animP = 0; S.seq.run([]);
        if (api) api.request();
        return;
      }
      if (act === 'h2so4') {
        if (S.stage >= 1 && !instant) return;
        S.animKind = 'h2so4'; S.animP = 0;
        S.seq.run([{ d: 1.5, u: p => { S.animP = p; }, e: () => { S.stage = Math.max(S.stage, 1); S.animKind = ''; } }]);
      } else if (act === 'bath') {
        if (S.stage < 1) S.stage = 1;
        S.animKind = 'bath'; S.animP = 0;
        S.seq.run([{ d: 2.0, u: p => { S.animP = p; }, e: () => { S.stage = Math.max(S.stage, 2); S.animKind = ''; } }]);
      } else if (act === 'pour') {
        if (S.stage < 2) S.stage = 2;
        S.animKind = 'pour'; S.animP = 0;
        S.seq.run([{ d: 2.0, u: p => { S.animP = p; }, e: () => { S.stage = Math.max(S.stage, 3); S.animKind = ''; } }]);
      } else if (act === 'waft') {
        if (S.stage < 3) S.stage = 3;
        S.stage = 4; S.animKind = 'waft';
      }
      if (instant) { let g = 0; while (S.seq.busy && g++ < 250) S.seq.step(0.08); }
      if (api) api.request();
    };
    S.reset = function () {
      S.stage = 0; S.animP = 0; S.animKind = ''; S.seq.run([]);
    };
    return S;
  }

  function step(S, dt) {
    S.tt += dt;
    const mv = S.seq.step(dt);
    return mv || S.stage >= 2;
  }

  function draw(c, S) {
    const t = S.tt, R = RECIPES[S.rec];
    O2.backdrop(c, { bench: 448 });

    /* 左上護目鏡與目前配方卡 */
    O2.goggles(c, 68, 56, 0.58, 1);
    O2.P(c, 1, T(`配方：${R.acidZh} ＋ ${R.alcZh}`, `Mix: ${R.acidEn} + ${R.alcEn}`), 344, 56, R.col, 20, 'center', false, 430);

    /* ── 左區（x 210）：熱水浴燒杯 ＋ 反應試管 ── */
    const bathX = 216, botY = 448;
    const inBath = S.stage === 2 || S.animKind === 'bath';
    const pouring = S.animKind === 'pour';
    const poured = S.stage >= 3 && !pouring;

    /* 熱水浴大燒杯 */
    O2.beaker(c, bathX, botY, 186, 194, {
      level: 0.70,
      colTop: inBath ? 'rgba(255,158,92,0.40)' : 'rgba(120,195,235,0.25)',
      col: inBath ? 'rgba(225,108,62,0.50)' : 'rgba(72,145,195,0.34)',
      inner: (cc, g) => {
        if (inBath) {
          cc.strokeStyle = 'rgba(255,236,205,0.7)'; cc.lineWidth = 1.5;
          for (let i = 0; i < 7; i++) {
            const ph = (t * 0.75 + i / 7) % 1;
            cc.beginPath(); cc.arc(bathX - 64 + hash(i * 11) * 128, g.botY - 8 - ph * 118, 2.5, 0, TAU); cc.stroke();
          }
        }
      }
    });
    O2.T(c, 1, T('70°C 熱水浴（禁明火！）', '70°C Water Bath (No Flame!)'), bathX, 478, inBath ? COL.coral : COL.dim, 18, 'center', false, 260);

    /* ── 中區（x 534）：冷水燒杯 ＋ 玻棒引流 ＋ 上層酯油層 ＋ 官方 3D 手搧聞 ── */
    const coldX = 534;
    const pourSubP = pouring ? clamp01((S.animP - 0.24) / 0.72) : 0;
    const oilAmt = pouring ? ease(pourSubP) : (S.stage >= 3 ? 1 : 0);
    const bkCold = O2.beaker(c, coldX, botY, 196, 204, {
      level: 0.56,
      oilH: 36 * oilAmt,
      oilColTop: W5.rgba(R.col, 0.88),
      oilCol: 'rgba(232,178,56,0.80)',
      inner: (cc, g) => {
        if (pouring && pourSubP > 0.02 && pourSubP < 0.98) {
          for (let i = 0; i < 6; i++) {
            const ph = (t * 1.4 + i / 6) % 1;
            const dx = coldX + 6 + (hash(i * 11) - 0.5) * 38;
            const dy = g.waterTop + (1 - ph) * 52;
            cc.fillStyle = W5.rgba(R.col, 0.86);
            cc.beginPath(); cc.arc(dx, dy, 4.8 - ph * 1.1, 0, TAU); cc.fill();
          }
        }
      }
    });
    O2.T(c, 1, T('冷水燒杯（分離酯層）', 'Cold Water (Separates Ester)'), coldX, 478, COL.teal, 18, 'center', false, 250);

    /* 反應試管：加熱階段在左側水浴杯；倒冷水階段移至冷水杯左上方順時針沿玻棒傾倒 */
    if (pouring) {
      const rod = { tx: coldX - 58, ty: 170, bx: coldX + 24, by: botY - 18 };
      O2.pourAlongRod(c, {
        rod, uLip: 0.15, kind: 'tube', R: 15, H: 136,
        fill0: 0.38, fill1: 0.0,
        approachP: clamp01(S.animP / 0.24),
        pourP: pourSubP, a: 1,
        from: { x: bathX + 18, y: 186, ang: 0.12 },
        colTop: W5.rgba(R.col, 0.88), col: 'rgba(232,182,62,0.82)',
        meniscusCol: 'rgba(255,246,195,0.62)',
        surfY: bkCold.wTop - 36 * oilAmt + 2, t
      });
    } else if (!poured) {
      let tx = bathX + 18, ty = 186, ang = 0.12, fillLv = S.stage >= 1 ? 0.54 : 0.46;
      if (S.stage < 2 && S.animKind !== 'bath') { tx = bathX + 18; ty = 152; ang = 0; }
      O2.testTube(c, tx, ty, ang, 204, 16, {
        fill: fillLv,
        col: S.stage >= 2 || S.animKind === 'bath' ? 'rgba(255,226,106,0.76)' : 'rgba(235,235,210,0.52)',
        bubbles: inBath, t
      });

      /* 步驟 1 動畫：滴管＋官方 3D 手（pinch_three）滴入濃硫酸 */
      if (S.animKind === 'h2so4') {
        const sq = Math.sin(S.animP * Math.PI * 2) > 0 ? 0.65 : 0;
        O2.dropper(c, tx, ty - 14, sq, 0.65, 'rgba(255,232,120,0.85)', 1);
        O2.hand(c, 'pinch_three', tx + 9, ty - 106, 0.20, { flipX: true });
        const dy = lerp(ty - 10, ty + 88, (S.animP * 2) % 1);
        c.fillStyle = COL.yellow; c.beginPath(); c.arc(tx, dy, 4.2, 0, TAU); c.fill();
      }
    } else {
      /* 已倒入冷水後，玻璃棒仍斜置於燒杯內（除非正在搧聞果香則移開免擋視線） */
      if (S.stage < 4) O2.glassRod(c, coldX - 58, 170, coldX + 24, botY - 18, { a: 0.85 });
    }

    if (oilAmt > 0.4) {
      c.save(); c.globalAlpha *= oilAmt;
      W5.arrow(c, coldX, 368, coldX, 332, R.col, 3, 9);
      c.restore();
      O2.P(c, oilAmt, T(`上層：${R.esterZh}（浮）`, `Top: ${R.esterEn}`), coldX, 392, R.col, 17, 'center', false, 184);
    }

    /* 步驟 4：官方 3D 手（open_three）在冷水杯口柔和搧聞果香！ */
    if (S.stage === 4) {
      for (let i = 0; i < 6; i++) {
        const ph = (t * 0.55 + i / 6) % 1;
        const wx = lerp(coldX - 18, coldX + 116, ph);
        const wy = lerp(bkCold.topY + 4, 136, ph) + Math.sin(ph * 8 + i) * 8;
        c.strokeStyle = W5.rgba(R.col, (1 - ph) * 0.82); c.lineWidth = 3; c.lineCap = 'round';
        c.beginPath(); c.moveTo(wx - 12, wy + 3); c.quadraticCurveTo(wx, wy - 6, wx + 12, wy + 3); c.stroke();
      }
      const sw = Math.sin(t * 4.2);
      O2.hand(c, 'open_three', coldX + 26 + sw * 30, bkCold.topY - 34 + Math.abs(sw) * 5, 0.21, { rot: sw * 0.14 });
      O2.P(c, 1, T('✨ ' + R.scentZh, '✨ ' + R.scentEn), coldX, 112, R.col, 20, 'center', false, 290);
    }

    /* ── 右區（x 686..936）：步驟進度與微觀脫水公式卡 ── */
    O2.panel(c, 678, 92, 256, 356, { col: W5.rgba(R.col, 0.55) });
    O2.T(c, 1, T('實驗關鍵筆記', 'Lab Key Notes'), 806, 124, R.col, 21, 'center', false, 232);

    const checks = [
      { st: 1, zh: '① 滴濃硫酸（催化＋脫水）', en: '① Conc. H₂SO₄ (2 roles)' },
      { st: 2, zh: '② 熱水浴（防揮發起火）',   en: '② Water bath (no flame)' },
      { st: 3, zh: '③ 倒入冷水（酯浮上層）',   en: '③ Cold water (floats)' },
      { st: 4, zh: '④ 用手搧聞（辨識果香）',   en: '④ Waft gently to smell' }
    ];
    checks.forEach((ck, i) => {
      const done = S.stage >= ck.st;
      const yy = 172 + i * 44;
      O2.T(c, 1, (done ? '✔ ' : '○ ') + T(ck.zh, ck.en), 696, yy, done ? COL.green : COL.dim, 17, 'left', false, 224);
    });

    O2.panel(c, 694, 344, 224, 86, { bg: 'rgba(11,26,21,0.78)', col: 'rgba(246,243,234,0.2)', r: 10 });
    O2.T(c, 1, T('生成酯類：' + R.esterZh, R.esterEn), 806, 368, R.col, 18, 'center', false, 208);
    O2.fx(c, R.fml + ' + H2O', 806, 404, COL.white, 17, 'center', 1, 208);
  }

  function result(S) {
    const R = RECIPES[S.rec];
    const msgs = [
      [
        `試管已裝入<b>${R.acidZh}</b>與<b>${R.alcZh}</b>。常溫下反應極慢，請先按「<b>① 滴入濃硫酸</b>」！`,
        `Tube holds <b>${R.acidEn}</b> + <b>${R.alcEn}</b>. Reaction is slow at 25°C — tap “<b>① Add Conc. H₂SO₄</b>” first!`
      ],
      [
        `已加入<b>濃硫酸</b>（同時擔任<span class="lw-y">催化劑</span>與吸水的<span class="lw-c">脫水劑</span>）！接著按「<b>② 熱水浴加熱</b>」。`,
        `Added <b>conc. H₂SO₄</b> (<span class="lw-y">catalyst</span> + <span class="lw-c">dehydrating agent</span>)! Next tap “<b>② Hot-Water Bath</b>”.`
      ],
      [
        `正在 <b>70°C 熱水浴</b>安全加熱（醇與酯易燃，不可用明火直燒！），酸脫 −OH、醇脫 −H 生成<b>${R.esterZh}</b>。請按「<b>③ 倒入冷水</b>」分離！`,
        `Warming safely in a <b>70°C water bath</b> to form <b>${R.esterEn}</b>. Now tap “<b>③ Pour Into Cold Water</b>” to separate!`
      ],
      [
        `沿玻棒倒入冷水後：未反應完的酸與硫酸溶入下層水中，而<b>${R.esterZh}</b><span class="lw-ok">難溶於水且密度比水小，浮在水面上層</span>！快按「<b>④ 用手搧聞</b>」！`,
        `Leftover acid dissolves in water below while <b>${R.esterEn}</b> <span class="lw-ok">floats on top as an oily layer</span>! Tap “<b>④ Waft Scent</b>”!`
      ],
      [
        `用手在杯口輕輕搧聞：<span class="lw-y">聞到${R.scentZh}！</span>成功合成 <b>${R.esterZh}（${R.fml}）</b>！可切換下方其他水果配方再試一次。`,
        `Gently wafting at the rim reveals <span class="lw-y">${R.scentEn}!</span> You synthesized <b>${R.esterEn} (${R.fml})</b>! Try another fruit recipe below.`
      ]
    ];
    const pair = msgs[S.stage];
    return `<div class="lw-big">${T(pair[0], pair[1])}</div>`;
  }

  function controls(S) {
    return [
      {
        kind: 'buttons',
        items: [
          { id: 'banana', zh: '🍌 香蕉配方（乙酸＋戊醇）', en: '🍌 Banana (Acetic+Pentanol)', active: () => S.rec === 'banana', on: () => S.run('banana') },
          { id: 'apple',  zh: '🍎 蘋果配方（乙酸＋乙醇）', en: '🍎 Apple (Acetic+Ethanol)',   active: () => S.rec === 'apple',  on: () => S.run('apple') },
          { id: 'pine',   zh: '🍍 鳳梨配方（丁酸＋乙醇）', en: '🍍 Pineapple (Butyric+Ethanol)', active: () => S.rec === 'pine', on: () => S.run('pine') }
        ]
      },
      {
        kind: 'buttons',
        items: [
          { id: 'h2so4', zh: '① 滴入濃硫酸',   en: '① Add Conc. H₂SO₄', active: () => S.stage >= 1, on: () => S.run('h2so4') },
          { id: 'bath',  zh: '② 熱水浴加熱',   en: '② Hot-Water Bath',  active: () => S.stage >= 2, on: () => S.run('bath') },
          { id: 'pour',  zh: '③ 沿玻棒倒冷水', en: '③ Pour Cold Water', active: () => S.stage >= 3, on: () => S.run('pour') },
          { id: 'waft',  zh: '④ 用手搧聞果香', en: '④ Waft Scent',      active: () => S.stage >= 4, on: () => S.run('waft') },
          { id: 'reset', zh: '↺ 重做本配方',   en: '↺ Reset',           on: () => S.run('reset') }
        ]
      }
    ];
  }

  api = O2Lab.make({
    key: 'ester', tab: 'tab4',
    titleZh: '動手做：水果香酯化合成與冷水分層實驗台',
    titleEn: 'Hands-on: Fruity Ester Synthesis & Cold-Water Separation Lab',
    subZh: '挑選香蕉、蘋果或鳳梨配方，依序加入濃硫酸、泡熱水浴、沿玻璃棒倒入冷水分層，最後用手搧聞香氣！',
    subEn: 'Pick banana, apple or pineapple, add conc. H₂SO₄, warm in a water bath, separate in cold water, and waft the aroma!',
    tipZh: '安全重點：醇與酯易揮發易燃，必須隔水加熱；聞氣味一律用手掌在杯口輕輕搧聞。',
    tipEn: 'Safety: Warm in a water bath away from open flames, and always waft gently with your hand to smell.',
    init, step, draw, result, controls,
    snapshot: S => ({ rec: S.rec, stage: S.stage })
  });
})();
