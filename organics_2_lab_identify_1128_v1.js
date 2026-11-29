/* ==================================================================
   organics_2_lab_identify_1128_v1.js ｜ 動手做：四瓶未知無色有機液體破案台（tab5）
   樣品：甲＝乙醇、乙＝乙酸、丙＝正己烷、丁＝乙酸戊酯（涵蓋醇、酸、烴、酯四大類！）
   契約：window.W5Lab.identify = { activate, deactivate, relang, _state, S }
   S.run(act, instant)：'water' / 'litmus' / 'waft' / 'reveal' / 'reset'
   ================================================================== */
(function () {
  'use strict';
  if (typeof O2Lab === 'undefined' || typeof O2 === 'undefined') return;
  const T = O2Lab.T, COL = W5.COL, TAU = Math.PI * 2;
  const ease = W5.ease, lerp = W5.lerp;

  const BOTTLES = [
    {
      codeZh: '未知液 甲', codeEn: 'Sample A', cx: 146,
      ansZh: '乙醇（醇類）', ansEn: 'Ethanol (Alcohol)', fml: 'C2H5OH', grp: '−OH', col: '#4dd2ff',
      floats: false, red: false, scent: 'alc',
      scentZh: '淡淡酒香', scentEn: 'Mild alcohol note'
    },
    {
      codeZh: '未知液 乙', codeEn: 'Sample B', cx: 368,
      ansZh: '乙酸（有機酸）', ansEn: 'Acetic Acid (Acid)', fml: 'CH3COOH', grp: '−COOH', col: '#ff8040',
      floats: false, red: true, scent: 'sour',
      scentZh: '刺鼻酸醋味', scentEn: 'Sharp vinegar smell'
    },
    {
      codeZh: '未知液 丙', codeEn: 'Sample C', cx: 590,
      ansZh: '正己烷（烴類）', ansEn: 'Hexane (Hydrocarbon)', fml: 'C6H14', grp: '只含 C,H', col: '#ffe066',
      floats: true, red: false, scent: 'petrol',
      scentZh: '輕微汽油溶劑味', scentEn: 'Faint solvent smell'
    },
    {
      codeZh: '未知液 丁', codeEn: 'Sample D', cx: 812,
      ansZh: '乙酸戊酯（酯類）', ansEn: 'Pentyl Acetate (Ester)', fml: 'CH3COOC5H11', grp: '−COO−', col: '#33cc99',
      floats: true, red: false, scent: 'fruity',
      scentZh: '濃郁香蕉果香！', scentEn: 'Rich banana aroma!'
    }
  ];

  let api = null;

  function init() {
    const S = {
      waterDone: false, waterP: 0,
      litmusDone: false,
      waftDone: false, waftIdx: 3,
      revealed: false,
      tt: 0, seq: O2Lab.Seq()
    };
    S.run = function (act, instant) {
      if (act === 'reset') { S.reset(); if (api) api.request(); return; }
      if (act === 'water') {
        S.waterDone = true; S.waterP = 0;
        S.seq.run([{ d: 1.1, u: p => { S.waterP = ease(p); } }]);
      } else if (act === 'litmus') {
        S.litmusDone = true;
      } else if (act === 'waft') {
        if (!S.waftDone) { S.waftDone = true; S.waftIdx = 3; }
        else { S.waftIdx = (S.waftIdx + 1) % 4; }
      } else if (act === 'reveal') {
        S.waterDone = true; S.waterP = 1; S.litmusDone = true; S.waftDone = true; S.revealed = true;
      }
      if (instant) { let g = 0; while (S.seq.busy && g++ < 200) S.seq.step(0.08); }
      if (api) api.request();
    };
    S.reset = function () {
      S.waterDone = false; S.waterP = 0; S.litmusDone = false;
      S.waftDone = false; S.waftIdx = 3; S.revealed = false; S.seq.run([]);
    };
    return S;
  }

  function step(S, dt) {
    S.tt += dt;
    const mv = S.seq.step(dt);
    return mv || S.waftDone;
  }

  function pointer(S, type, x, y) {
    if (type !== 'down') return false;
    for (let i = 0; i < 4; i++) {
      if (Math.abs(x - BOTTLES[i].cx) < 98 && y >= 130 && y <= 460) {
        S.waftDone = true; S.waftIdx = i;
        return true;
      }
    }
    return false;
  }

  function draw(c, S) {
    const t = S.tt;
    O2.backdrop(c, { bench: 416 });

    O2.T(c, 1, T('四瓶無色有機液體（正己烷・乙醇・乙酸・乙酸戊酯），依序做三項檢測揪出真實身分！', 'Four colourless liquids (hexane, ethanol, acetic acid, pentyl acetate) — run 3 tests to identify all four!'), 480, 52, COL.white, 19, 'center', false, 910);

    BOTTLES.forEach((b, idx) => {
      /* 頂部標題或揭曉身分卡 */
      if (S.revealed) {
        O2.P(c, 1, T(b.ansZh, b.ansEn), b.cx, 108, b.col, 19, 'center', false, 206);
        O2.fx(c, b.fml, b.cx, 144, COL.white, 17);
      } else {
        O2.P(c, 1, T(b.codeZh + '（？）', b.codeEn + ' (?)'), b.cx, 118, COL.yellow, 20, 'center', false, 200);
      }

      /* 燒杯（未加水前全為無色透明液體；加水後丙、丁浮出上層油狀液面！） */
      const oilH = S.waterDone && b.floats ? 34 * S.waterP : 0;
      const bk = O2.beaker(c, b.cx, 416, 152, 186, {
        level: S.waterDone ? 0.56 : 0.36,
        colTop: S.waterDone ? 'rgba(75,165,235,0.44)' : 'rgba(215,238,248,0.22)',
        col: S.waterDone ? 'rgba(42,118,192,0.56)' : 'rgba(185,220,236,0.28)',
        oilH,
        oilColTop: idx === 3 ? 'rgba(255,226,102,0.86)' : 'rgba(245,236,168,0.78)',
        oilCol: idx === 3 ? 'rgba(232,178,56,0.80)' : 'rgba(218,205,132,0.72)'
      });

      /* 水溶性標籤（置於燒杯下半部水層區，讓出杯口給 3D 手搧聞！） */
      if (S.waterDone) {
        const wTag = b.floats ? T('難溶・上浮', 'Floats') : T('均勻溶於水', 'Dissolves');
        O2.P(c, S.waterP, wTag, b.cx, 374, b.floats ? COL.yellow : COL.teal, 16, 'center', false, 140);
      }

      /* 桌面石蕊試紙點滴板 */
      O2.litmusTile(c, b.cx, 456, S.litmusDone && b.red ? 1 : 0, S.litmusDone && !b.floats, {});
      if (S.litmusDone) {
        O2.T(c, 1, b.red ? T('變紅（酸性！）', 'Turns RED!') : T('不變色（中性）', 'Unchanged'), b.cx, 494, b.red ? COL.coral : COL.dim, 18, 'center', false, 200);
      } else {
        O2.T(c, 1, T('藍色石蕊試紙', 'Blue Litmus'), b.cx, 494, COL.dim, 16);
      }

      /* 官方 3D 手（open_three）搧聞目前選中的那一瓶 */
      if (S.waftDone && S.waftIdx === idx) {
        const sw = Math.sin(t * 4.2);
        for (let m = 0; m < 4; m++) {
          const ph = (t * 0.6 + m / 4) % 1;
          const wy = lerp(bk.topY - 4, 178, ph);
          c.strokeStyle = W5.rgba(b.col, (1 - ph) * 0.8); c.lineWidth = 2.6;
          c.beginPath(); c.arc(b.cx + sw * 10, wy, 14 + ph * 10, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
        }
        O2.hand(c, 'open_three', b.cx + 22 + sw * 24, bk.topY - 26, 0.18, { rot: sw * 0.14 });
        O2.P(c, 1, T(b.scentZh, b.scentEn), b.cx, 172, b.col, 17, 'center', false, 204);
      }
    });
  }

  function result(S) {
    if (S.revealed) {
      return `<div class="lw-big">${T('🎉 破案揭曉：', '🎉 Solved: ')}` +
        `<span class="lw-c">${T('甲＝乙醇（−OH，溶於水・中性）', 'A = Ethanol (−OH)')}</span>、` +
        `<span class="lw-bad">${T('乙＝乙酸（−COOH，溶於水・石蕊變紅）', 'B = Acetic acid (−COOH)')}</span>、` +
        `<span class="lw-y">${T('丙＝正己烷（只含 C,H・上浮無果香）', 'C = Hexane (C,H)')}</span>、` +
        `<span class="lw-ok">${T('丁＝乙酸戊酯（−COO−・上浮具香蕉香）', 'D = Pentyl acetate (−COO−)')}</span>！</div>`;
    }
    const clues = [];
    if (S.waterDone) clues.push(T('① 加水線索：<span class="lw-c">甲、乙均勻溶於水</span>（鎖定醇與酸）；<span class="lw-y">丙、丁不溶且浮在水上層</span>（鎖定烴與酯）！', '① Water clue: <span class="lw-c">A & B dissolve</span> (alcohol/acid); <span class="lw-y">C & D float</span> (hydrocarbon/ester)!'));
    if (S.litmusDone) clues.push(T('② 石蕊線索：唯獨<span class="lw-bad">乙使藍色石蕊變紅 → 乙必為「乙酸」</span>！同組不變色的<span class="lw-c">甲必為「乙醇」</span>！', '② Litmus clue: Only <span class="lw-bad">B turns litmus red → B is Acetic Acid</span>, so soluble neutral <span class="lw-c">A is Ethanol</span>!'));
    if (S.waftDone) {
      const b = BOTTLES[S.waftIdx];
      clues.push(T(`③ 搧聞（${b.codeZh}）：<span class="lw-ok">${b.scentZh}</span>（點擊其他燒杯可逐一搧聞比較；上浮且有香蕉果香的丁就是乙酸戊酯！）`, `③ Waft (${b.codeEn}): <span class="lw-ok">${b.scentEn}</span> (tap any beaker to waft it!)`));
    }
    if (!clues.length) {
      return `<div class="lw-big">${T('考卷最愛考的有機物鑑定題！請依序點擊「① 加水測試」→「② 石蕊試紙」→「③ 用手搧聞」一步步推理！', 'Classic exam mystery! Run “① Add Water” → “② Blue Litmus” → “③ Waft Scent” to deduce all four bottles!')}</div>`;
    }
    return clues.map((s, i) => `<div class="${i === 0 ? 'lw-big' : ''}">${s}</div>`).join('');
  }

  function controls(S) {
    return [
      {
        kind: 'buttons',
        items: [
          { id: 'water',  zh: '① 全部加水看浮沉', en: '① Add Water Test',  active: () => S.waterDone,  on: () => S.run('water') },
          { id: 'litmus', zh: '② 測藍色石蕊試紙', en: '② Blue Litmus Test', active: () => S.litmusDone, on: () => S.run('litmus') },
          { id: 'waft',   zh: '③ 換杯用手搧聞',   en: '③ Waft Next Cup',   active: () => S.waftDone,   on: () => S.run('waft') },
          { id: 'reveal', zh: '🔍 公布破案解答',  en: '🔍 Reveal Answers', active: () => S.revealed,   on: () => S.run('reveal') },
          { id: 'reset',  zh: '↺ 重新挑戰',       en: '↺ Reset',           on: () => S.run('reset') }
        ]
      }
    ];
  }

  api = O2Lab.make({
    key: 'identify', tab: 'tab5',
    titleZh: '動手做：四瓶未知無色有機液體破案台',
    titleEn: 'Hands-on: Identify Four Colourless Organic Liquids',
    subZh: '利用「水溶性浮沉 → 石蕊酸鹼性 → 搧聞花果香」三步驟，把烴、醇、酸、酯四瓶未知液全部對號入座！',
    subEn: 'Use water solubility, blue litmus paper, and gentle wafting to match all four organic families!',
    tipZh: '小提示：可直接點擊畫布上的任一燒杯來搧聞它的氣味！',
    tipEn: 'Tip: Tap any beaker directly on the canvas to waft its scent!',
    init, step, draw, result, controls, pointer,
    snapshot: S => ({ waterDone: S.waterDone, litmusDone: S.litmusDone, waftDone: S.waftDone, revealed: S.revealed })
  });
})();
