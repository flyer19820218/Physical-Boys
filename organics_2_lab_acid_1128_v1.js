/* ==================================================================
   organics_2_lab_acid_1128_v1.js ｜ 動手做：乙醇 vs 乙酸 vs 稀鹽酸 酸鹼與導電PK（tab3）
   嚴格遵守 AGENTS 2.2.1 & 第六定律之二：導電測試器一律畫由負極出發的藍色電子流 #4dd2ff ＋ 圖例！
   契約：window.W5Lab.acid = { activate, deactivate, relang, _state, S }
   S.run(act, instant)：'gog' / 'litmus' / 'bulb' / 'mg' / 'reset'
   ================================================================== */
(function () {
  'use strict';
  if (typeof O2Lab === 'undefined' || typeof O2 === 'undefined') return;
  const T = O2Lab.T, COL = W5.COL, TAU = Math.PI * 2;
  const clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp, hash = W5.hash;

  const CUPS = [
    { id: 'alc',  cx: 186, zh: '甲：乙醇水溶液', en: 'A: Ethanol (aq)', fml: 'C2H5OH',  colTop: 'rgba(105,198,248,0.34)', col: 'rgba(54,136,204,0.48)', red: 0, glow: 0,    mgRate: 0 },
    { id: 'acid', cx: 480, zh: '乙：乙酸水溶液', en: 'B: Acetic Acid',  fml: 'CH3COOH', colTop: 'rgba(255,176,120,0.34)', col: 'rgba(214,118,72,0.46)', red: 1, glow: 0.34, mgRate: 0.35 },
    { id: 'hcl',  cx: 774, zh: '丙：稀鹽酸（對照）', en: 'C: Dilute HCl', fml: 'HCl',     colTop: 'rgba(255,138,138,0.32)', col: 'rgba(205,86,86,0.46)',  red: 1, glow: 1.0,  mgRate: 1.0 }
  ];

  let api = null;

  function init() {
    const S = {
      gog: true, litmusDone: false, litP: 0,
      bulbOn: false, bulbCup: 1,
      mgOn: false, mgP: 0,
      rodX: -100, rodY: -100, rodA: 0,
      tt: 0, seq: O2Lab.Seq()
    };
    S.run = function (act, instant) {
      if (act === 'reset') { S.reset(); if (api) api.request(); return; }
      if (act === 'gog') { S.gog = !S.gog; }
      else if (act === 'litmus') {
        S.gog = true; S.litP = 0;
        S.seq.run([
          { d: 1.3, s: () => { S.rodA = 1; }, u: p => {
            const idx = Math.min(2, Math.floor(p * 3));
            const sub = (p * 3) % 1;
            S.rodX = CUPS[idx].cx;
            S.rodY = sub < 0.5 ? lerp(220, 336, sub * 2) : lerp(336, 444, (sub - 0.5) * 2);
            S.litP = p;
          }, e: () => { S.rodA = 0; S.litmusDone = true; S.litP = 1; } }
        ]);
      } else if (act === 'bulb') {
        S.gog = true;
        if (!S.bulbOn) { S.bulbOn = true; S.bulbCup = 1; }
        else { S.bulbCup = (S.bulbCup + 1) % 3; }
      } else if (act === 'bulb0' || act === 'bulb1' || act === 'bulb2') {
        S.gog = true; S.bulbOn = true; S.bulbCup = parseInt(act.slice(-1), 10);
      } else if (act === 'mg') {
        S.gog = true; S.mgOn = true; S.mgP = 0;
        S.seq.run([{ d: 0.8, u: p => { S.mgP = ease(p); } }]);
      }
      if (instant) { let g = 0; while (S.seq.busy && g++ < 200) S.seq.step(0.08); }
      if (api) api.request();
    };
    S.reset = function () {
      S.gog = true; S.litmusDone = false; S.litP = 0;
      S.bulbOn = false; S.bulbCup = 1;
      S.mgOn = false; S.mgP = 0; S.rodA = 0; S.seq.run([]);
    };
    return S;
  }

  function step(S, dt) {
    S.tt += dt;
    S.seq.step(dt);
    return true;
  }

  function pointer(S, type, x, y) {
    if (type !== 'down') return false;
    /* 點擊任一燒杯可直接把導電測試器移到該杯！ */
    for (let i = 0; i < 3; i++) {
      if (Math.abs(x - CUPS[i].cx) < 112 && y >= 180 && y <= 435) {
        S.bulbOn = true; S.bulbCup = i;
        return true;
      }
    }
    return false;
  }

  function draw(c, S) {
    const t = S.tt;
    O2.backdrop(c, { bench: 422 });

    /* 頂部列：護目鏡＋狀態膠囊＋電子流圖例（三區左右分流不重疊！） */
    O2.goggles(c, 64, 52, 0.56, S.gog ? 1 : 0.3);
    O2.T(c, 1, S.gog ? T('護目鏡已戴', 'Goggles On') : T('請戴護目鏡', 'Wear Goggles'), 116, 52, S.gog ? COL.green : COL.coral, 17, 'left');

    if (!S.bulbOn) {
      O2.T(c, 1, T('比較同樣含 O、H 的乙醇與乙酸，再加上強酸稀鹽酸作對照！', 'Compare Ethanol (−OH), Acetic Acid (−COOH), and Strong Acid HCl!'), 556, 52, COL.white, 20, 'center', false, 720);
    }

    /* 三杯測試燒杯（標題上移至 y=106/132，讓出燒杯口給導電器！） */
    CUPS.forEach((cp, idx) => {
      O2.T(c, 1, T(cp.zh, cp.en), cp.cx, 106, idx === 0 ? COL.teal : idx === 1 ? COL.yellow : COL.coral, 21, 'center', false, 260);
      O2.fx(c, cp.fml, cp.cx, 132, COL.dim, 18);

      O2.beaker(c, cp.cx, 422, 188, 184, {
        level: 0.64, colTop: cp.colTop, col: cp.col,
        inner: (cc, g) => {
          /* 微觀離子／分子狀態示意 */
          if (idx === 0) {
            /* 乙醇：全部完整中性分子，0 個離子 */
            for (let m = 0; m < 4; m++) {
              const mx = cp.cx - 48 + (m % 2) * 96 + Math.sin(t * 2 + m) * 5;
              const my = g.waterTop + 34 + Math.floor(m / 2) * 48;
              O2.mol(cc, O2.MOL.C2H5OH, mx, my, { scale: 14, atomScale: 0.36, label: false, a: 0.85 });
            }
          } else if (idx === 1) {
            /* 乙酸：3 顆完整分子 ＋ 1 組 H+ 與 CH3COO-（微量解離！） */
            [[-48, 34], [46, 36], [-44, 82]].forEach((p, m) => {
              O2.mol(cc, O2.MOL.CH3COOH, cp.cx + p[0] + Math.sin(t * 2 + m) * 4, g.waterTop + p[1], { scale: 13, atomScale: 0.34, label: false, a: 0.8 });
            });
            O2.atom(cc, cp.cx + 34 + Math.sin(t * 4) * 5, g.waterTop + 82, 'H', 10, { charge: 1, glow: O2.POS });
            cc.fillStyle = O2.ELEC; cc.beginPath(); cc.arc(cp.cx + 6, g.waterTop + 84, 8, 0, TAU); cc.fill();
          } else {
            /* 稀鹽酸：100% 完全解離為大量 H+ 與 Cl-！ */
            for (let m = 0; m < 4; m++) {
              const hx = cp.cx - 52 + (m % 2) * 68 + Math.sin(t * 4.5 + m) * 6;
              const hy = g.waterTop + 30 + Math.floor(m / 2) * 48;
              O2.atom(cc, hx, hy, 'H', 10, { charge: 1 });
              O2.atom(cc, hx + 32, hy + 8, 'Cl', 12, { charge: -1, label: false });
            }
          }

          /* 若投入鎂帶：杯底銀白鎂帶＋依 H+ 濃度冒出 H2 氣泡 */
          if (S.mgOn) {
            cc.fillStyle = '#cfd8dc'; cc.strokeStyle = '#455a64'; cc.lineWidth = 1.8;
            W5.rr(cc, cp.cx - 26, g.botY - 12, 52 * (1 - 0.18 * cp.mgRate), 8, 3); cc.fill(); cc.stroke();
            if (cp.mgRate > 0) {
              const nB = cp.mgRate > 0.6 ? 14 : 4;
              const spd = cp.mgRate > 0.6 ? 1.45 : 0.55;
              cc.strokeStyle = 'rgba(255,255,255,0.88)'; cc.lineWidth = 1.6;
              for (let b = 0; b < nB; b++) {
                const ph = (t * spd + b / nB) % 1;
                const bx = cp.cx - 22 + hash(b * 13 + idx) * 44;
                const by = g.botY - 14 - ph * (g.botY - g.waterTop - 16);
                cc.beginPath(); cc.arc(bx, by, 2.4 + (b % 2), 0, TAU); cc.stroke();
              }
            }
          }
        }
      });

      /* 桌面正前方：每杯對應一片藍色石蕊試紙點滴板 */
      const doneThis = S.litmusDone || S.litP > (idx + 0.65) / 3;
      O2.litmusTile(c, cp.cx, 468, doneThis ? cp.red : 0, doneThis, {});
      if (doneThis) {
        const lTxt = cp.red ? T('藍石蕊變紅（酸）', 'Turns Red (Acid)') : T('不變色（中性！）', 'Unchanged (Neutral!)');
        O2.T(c, 1, lTxt, cp.cx, 504, cp.red ? COL.coral : COL.teal, 18, 'center', false, 240);
      } else {
        O2.T(c, 1, T('藍色石蕊試紙', 'Blue Litmus'), cp.cx, 504, COL.dim, 17);
      }
    });

    /* 玻棒沾液動畫（含清洗提示） */
    if (S.rodA > 0.02) {
      O2.glassRod(c, S.rodX + 18, S.rodY - 84, S.rodX, S.rodY, { a: S.rodA, dropCol: 'rgba(180,230,255,0.85)' });
    }

    /* 導電測試器（架在燒杯口 y=226，絕不壓過上方標題；頂部狀態與圖例左右分開！） */
    if (S.bulbOn) {
      const target = CUPS[S.bulbCup];
      O2.condTester(c, target.cx, 226, 386, target.glow, t, {
        legend: { x: 766, y: 52 }
      });
      const bLbl = target.glow === 0
        ? T('燈泡不亮（非電解質）', 'Bulb OFF (No Ions)')
        : target.glow < 0.6
          ? T('燈泡微亮（弱電解質！）', 'DIM Glow (Weak Electrolyte!)')
          : T('燈泡很亮（強電解質）', 'BRIGHT (Strong Electrolyte)');
      O2.P(c, 1, bLbl, 424, 52, target.glow === 0 ? COL.teal : target.glow < 0.6 ? COL.yellow : COL.green, 19, 'center', false, 310);
    }
  }

  function result(S) {
    const parts = [];
    if (S.litmusDone) {
      parts.push(T('石蕊試紙：<span class="lw-c">乙醇不變色（中性，−OH 不解離！）</span>；<span class="lw-bad">乙酸與稀鹽酸皆變紅（釋出 H⁺）</span>。', 'Litmus: <span class="lw-c">Ethanol stays blue (neutral, −OH does not ionize!)</span>; <span class="lw-bad">acetic acid & HCl turn red (H⁺)</span>.'));
    }
    if (S.bulbOn) {
      const i = S.bulbCup;
      const msg = i === 0
        ? T('導電測試（乙醇）：<span class="lw-c">燈泡不亮</span>（無自由離子，非電解質）。可點其他燒杯再測！', 'Conductivity (Ethanol): <span class="lw-c">Bulb OFF</span> (no ions). Tap another beaker to compare!')
        : i === 1
          ? T('導電測試（乙酸）：<span class="lw-y">燈泡僅微亮</span>（只有少部分解離出 H⁺，屬弱酸、弱電解質）！點丙杯看強酸對照。', 'Conductivity (Acetic acid): <span class="lw-y">Bulb glows DIMLY</span> (partial ionization — weak electrolyte)! Tap beaker C to compare.')
          : T('導電測試（稀鹽酸）：<span class="lw-ok">燈泡很亮</span>（完全解離，強電解質）。', 'Conductivity (Dilute HCl): <span class="lw-ok">Bulb shines BRIGHTLY</span> (fully ionized strong acid).');
      parts.push(msg);
    }
    if (S.mgOn) {
      parts.push(T('投入鎂帶：乙醇無反應；<span class="lw-y">乙酸緩慢冒出 H₂ 小氣泡</span>；<span class="lw-ok">稀鹽酸劇烈冒泡</span>（H⁺ 濃度高，反應快）！', 'Mg ribbon: Ethanol no reaction; <span class="lw-y">acetic acid bubbles slowly</span>; <span class="lw-ok">HCl fizzes rapidly</span>!'));
    }
    if (!parts.length) {
      return `<div class="lw-big">${T('請點選下方「石蕊試紙」、「導電燈泡」或「投入鎂帶」，一次看懂醇類與有機酸的差異！', 'Tap “Litmus Test”, “Conductivity Bulb”, or “Add Mg Ribbon” below to compare alcohols and acids!')}</div>`;
    }
    return parts.map((p, idx) => `<div class="${idx === 0 ? 'lw-big' : ''}">${p}</div>`).join('');
  }

  function controls(S) {
    return [
      {
        kind: 'buttons',
        items: [
          { id: 'litmus', zh: '🧪 玻棒沾點石蕊試紙', en: '🧪 Litmus Test',       active: () => S.litmusDone, on: () => S.run('litmus') },
          { id: 'bulb0',  zh: '💡 測乙醇導電',       en: '💡 Bulb: Ethanol',     active: () => S.bulbOn && S.bulbCup === 0, on: () => S.run('bulb0') },
          { id: 'bulb1',  zh: '💡 測乙酸導電',       en: '💡 Bulb: Acetic Acid', active: () => S.bulbOn && S.bulbCup === 1, on: () => S.run('bulb1') },
          { id: 'bulb2',  zh: '💡 測鹽酸導電',       en: '💡 Bulb: HCl',         active: () => S.bulbOn && S.bulbCup === 2, on: () => S.run('bulb2') },
          { id: 'mg',     zh: '🫧 投入鎂帶看冒泡',   en: '🫧 Add Mg Ribbon',     active: () => S.mgOn, on: () => S.run('mg') },
          { id: 'reset',  zh: '↺ 重設',              en: '↺ Reset',              on: () => S.run('reset') }
        ]
      }
    ];
  }

  api = O2Lab.make({
    key: 'acid', tab: 'tab3',
    titleZh: '動手做：乙醇 vs 乙酸 vs 稀鹽酸 酸鹼與導電實驗台',
    titleEn: 'Hands-on: Ethanol vs Acetic Acid vs Dilute HCl Lab',
    subZh: '同樣寫著 O 與 H，誰真的會解離出 H⁺？用藍色石蕊試紙、電子流導電器與鎂帶實測！',
    subEn: 'Who actually releases H⁺ ions in water? Test with blue litmus paper, the conductivity tester, and Mg ribbon!',
    tipZh: '實驗守則：玻棒每次換沾不同藥品前，都必須先用蒸餾水沖洗乾淨再擦乾；點擊任一燒杯可直接移動導電器。',
    tipEn: 'Lab rule: Always rinse the glass rod between samples; tap any beaker directly to move the conductivity probe.',
    init, step, draw, result, controls, pointer,
    snapshot: S => ({ litmusDone: S.litmusDone, bulbOn: S.bulbOn, bulbCup: S.bulbCup, mgOn: S.mgOn })
  });
})();
