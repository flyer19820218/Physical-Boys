/* ==================================================================
   organics_2_lab_burner_1128_v1.js ｜ 動手做：本生燈空氣調節環與燃燒實驗台（tab2）
   契約：window.W5Lab.burner = { activate, deactivate, relang, _state, S }
   S.run(act, instant)：'light' / 'air0' / 'air50' / 'air100' / 'dish' / 'micro' / 'reset'
   ================================================================== */
(function () {
  'use strict';
  if (typeof O2Lab === 'undefined' || typeof O2 === 'undefined') return;
  const T = O2Lab.T, COL = W5.COL, TAU = Math.PI * 2;
  const clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp, hash = W5.hash;

  let api = null;

  function init() {
    const S = {
      lit: true, air: 15, dishOn: false, soot: 0, mist: 0,
      microOn: true, draggingCollar: false, handShow: 0, tt: 0, seq: O2Lab.Seq()
    };
    S.setAir = function (v) {
      S.air = Math.max(0, Math.min(100, Math.round(v)));
      S.handShow = 0.9;
      if (api) api.request();
    };
    S.run = function (act, instant) {
      if (act === 'reset') { S.reset(); if (api) api.request(); return; }
      if (act === 'light') { S.lit = !S.lit; }
      else if (act === 'air0') {
        const a0 = S.air; S.handShow = 1;
        S.seq.run([{ d: 0.9, u: p => { S.air = Math.round(lerp(a0, 0, ease(p))); } }]);
      } else if (act === 'air50') {
        const a0 = S.air; S.handShow = 1;
        S.seq.run([{ d: 0.8, u: p => { S.air = Math.round(lerp(a0, 50, ease(p))); } }]);
      } else if (act === 'air100') {
        const a0 = S.air; S.handShow = 1;
        S.seq.run([{ d: 1.0, u: p => { S.air = Math.round(lerp(a0, 100, ease(p))); S.soot *= (1 - 0.5 * p); } }]);
      } else if (act === 'dish') {
        S.dishOn = !S.dishOn;
        if (!S.dishOn) { S.soot = 0; S.mist = 0; }
      } else if (act === 'cleanDish') {
        S.soot = 0; S.mist = 0; S.dishOn = true;
      } else if (act === 'micro') {
        S.microOn = !S.microOn;
      }
      if (instant) { let g = 0; while (S.seq.busy && g++ < 200) S.seq.step(0.08); }
      if (api) api.request();
    };
    S.reset = function () {
      S.lit = true; S.air = 15; S.dishOn = false; S.soot = 0; S.mist = 0;
      S.microOn = true; S.handShow = 0; S.seq.run([]);
    };
    return S;
  }

  function step(S, dt) {
    S.tt += dt;
    S.seq.step(dt);
    if (S.handShow > 0 && !S.draggingCollar) S.handShow = Math.max(0, S.handShow - dt * 0.8);
    if (S.lit && S.dishOn) {
      const kAir = S.air / 100;
      if (kAir < 0.55) {
        S.soot = clamp01(S.soot + dt * 0.34 * (1 - kAir / 0.55));
        S.mist = Math.max(0, S.mist - dt * 0.4);
      } else {
        S.mist = clamp01(S.mist + dt * 0.45);
      }
    }
    return S.lit || S.seq.busy || S.handShow > 0.01;
  }

  function pointer(S, type, x, y) {
    const bx = 286, colY = 446 - 52;
    if (type === 'down') {
      if (Math.abs(x - bx) < 58 && Math.abs(y - colY) < 42) {
        S.draggingCollar = true; S.handShow = 1;
        return true;
      }
      return false;
    }
    if (type === 'move' && S.draggingCollar) {
      S.air = Math.max(0, Math.min(100, Math.round((x - (bx - 46)) / 92 * 100)));
      S.handShow = 1;
      return true;
    }
    if (type === 'up' && S.draggingCollar) {
      S.draggingCollar = false;
      return true;
    }
    return false;
  }

  function draw(c, S) {
    const t = S.tt, kAir = S.air / 100;
    O2.backdrop(c, { bench: 446 });

    const bx = 286, botY = 446;
    const bn = O2.bunsen(c, bx, botY, kAir, S.lit ? 1 : 0, t, { smokeH: S.dishOn ? 46 : 86 });

    /* 空氣吸入箭頭（開度大且點燃時顯示） */
    if (S.lit && kAir > 0.25) {
      c.save(); c.globalAlpha *= clamp01((kAir - 0.2) / 0.6);
      for (let side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const ph = (t * 1.15 + i / 3) % 1;
          const ox = bx + side * lerp(78, 18, ph);
          c.fillStyle = COL.teal;
          c.beginPath(); c.arc(ox, bn.collarY, 4, 0, TAU); c.fill();
        }
      }
      c.restore();
    }

    /* 轉調節環時顯示官方 3D 手（pinch_three） */
    if (S.handShow > 0.02) {
      O2.hand(c, 'pinch_three', bx + 18 + (kAir - 0.5) * 10, bn.collarY + 2, 0.21, { a: S.handShow, flipX: true });
    }

    /* 白色蒸發皿檢驗黑煙碳粒 */
    if (S.dishOn) {
      O2.evapDish(c, bx, 138, { soot: S.soot, mist: S.mist, rx: 48, ry: 20, tongDir: -1 });
      const dishMsg = S.soot > 0.22
        ? T('蒸發皿變黑：附著碳粒（C）！', 'Dish Blackened by Carbon Soot (C)!')
        : T('蒸發皿潔白（無黑煙碳粒）', 'Dish Stays Clean (No Soot)');
      O2.P(c, 1, dishMsg, bx, 84, S.soot > 0.22 ? COL.coral : COL.green, 19, 'center', false, 330);
    } else {
      O2.T(c, 1, T('可按「夾蒸發皿測試」觀察火焰是否燻黑器皿', 'Tap “Hold Dish Above” to test for black soot'), bx, 84, COL.dim, 18, 'center', false, 410);
    }

    /* 火焰溫度計與狀態徽章 */
    const tempEst = S.lit ? Math.round(lerp(520, 1180, ease(kAir))) : 25;
    O2.P(c, 1, T(`空氣孔開度 ${S.air}%｜火焰約 ${tempEst}°C`, `Air Collar ${S.air}% · Flame ~${tempEst}°C`), bx, 492, kAir >= 0.7 ? COL.teal : kAir <= 0.3 ? COL.coral : COL.yellow, 20, 'center', false, 390);

    /* 右側：即時微觀產物儀表板 */
    if (S.microOn) {
      O2.panel(c, 504, 82, 424, 362, { col: kAir >= 0.7 ? 'rgba(77,210,255,0.6)' : 'rgba(255,128,64,0.6)' });
      O2.T(c, 1, T('即時微觀燃燒產物視窗', 'Live Combustion Products'), 716, 114, kAir >= 0.7 ? COL.teal : COL.coral, 22, 'center', false, 392);

      if (!S.lit) {
        O2.T(c, 1, T('尚未點火（僅甲烷 CH₄ 流過）', 'Burner unlit'), 716, 256, COL.dim, 21);
      } else {
        /* 依空氣開度動態混排 CO2/H2O 與 C/CO */
        const nComplete = Math.round(lerp(1, 5, kAir));
        const nSoot = Math.round(lerp(4, 0, clamp01(kAir / 0.78)));

        for (let i = 0; i < nComplete; i++) {
          const px = 564 + (i % 3) * 142 + Math.sin(t * 2.2 + i) * 6;
          const py = 186 + Math.floor(i / 3) * 76 + Math.cos(t * 2 + i) * 5;
          O2.mol(c, i % 2 === 0 ? O2.MOL.CO2 : O2.MOL.H2O, px, py, { scale: 26, atomScale: 0.58 });
        }
        for (let i = 0; i < nSoot; i++) {
          const px = 576 + i * 92 + Math.sin(t * 3 + i * 2) * 7;
          const py = 278 + (i % 2) * 32;
          if (i % 2 === 0) {
            W5.glow(c, px, py, 28, COL.red, 0.38);
            O2.mol(c, O2.MOL.CO, px, py, { scale: 26, atomScale: 0.58 });
          } else {
            O2.atom(c, px, py, 'C', 15, {});
          }
        }

        /* 產物比例條 */
        const barX = 534, barW = 364;
        const drawBar = (yy, lbl, val, col) => {
          O2.T(c, 1, lbl, barX, yy, col, 18, 'left', false, 180);
          c.fillStyle = 'rgba(255,255,255,0.12)'; W5.rr(c, barX + 186, yy - 8, barW - 186, 16, 8); c.fill();
          c.fillStyle = col; W5.rr(c, barX + 186, yy - 8, (barW - 186) * clamp01(val), 16, 8); c.fill();
        };
        drawBar(352, T('CO₂ ＋ H₂O（安全）', 'CO₂ + H₂O'), 0.2 + 0.8 * kAir, COL.green);
        drawBar(384, T('黑煙碳粒 C', 'Black Soot (C)'), clamp01(1 - kAir / 0.72), COL.yellow);
        drawBar(416, T('一氧化碳 CO（劇毒）', 'Toxic CO Gas'), clamp01(1 - kAir / 0.78), COL.red);
      }
    }
  }

  function result(S) {
    if (!S.lit) {
      return `<div class="lw-big">${T('本生燈已熄火。請按「🔥 點火／熄火」開始實驗！', 'Burner is off. Tap “🔥 Light / Off” to begin!')}</div>`;
    }
    const kAir = S.air / 100;
    if (kAir < 0.35) {
      return `<div class="lw-big">${T('狀態：', 'Status: ')}<span class="lw-bad">${T('空氣嚴重不足 → 不完全燃燒（黃色搖晃火焰＋黑煙）', 'Air Starved → Incomplete Combustion (Yellow Flame & Soot)')}</span></div>` +
        `<div>${T('產物除了水之外，還有未燒完的<span class="lw-y">熾熱碳粒（C，會燻黑鍋底與蒸發皿）</span>與無色無味劇毒的<span class="lw-bad">一氧化碳（CO）</span>！試著把空氣孔拉到 80% 以上看看。', 'Produces glowing <span class="lw-y">carbon soot (C)</span> and deadly <span class="lw-bad">carbon monoxide (CO)</span>! Slide the air collar above 80% to compare.')}</div>`;
    }
    if (kAir < 0.75) {
      return `<div class="lw-big">${T('狀態：', 'Status: ')}<span class="lw-y">${T('過渡狀態（藍黃混合火焰）', 'Transition Flame (Mixed Blue-Yellow)')}</span></div>` +
        `<div>${T('空氣逐漸增加，黑煙明顯減少，但仍未達最佳預混比例。繼續把空氣孔全開！', 'More air is mixing in and soot is dropping — open the collar further for full blue heat!')}</div>`;
    }
    return `<div class="lw-big">${T('狀態：', 'Status: ')}<span class="lw-ok">${T('氧氣充足 → 完全燃燒（高溫雙層藍色火焰！）', 'Plenty of O₂ → Complete Combustion (Hot Double-Cone Blue Flame!)')}</span></div>` +
      `<div>${T('產物只有<span class="lw-c">二氧化碳（CO₂）與水（H₂O）</span>，放熱效率最高且不產生黑煙碳粒！', 'Cleanly forms only <span class="lw-c">CO₂ and H₂O</span> with maximum heat and zero black soot!')}</div>`;
  }

  function controls(S) {
    return [
      {
        kind: 'slider', id: 'burnerAirSlider',
        zh: '空氣孔開度', en: 'Air Collar',
        min: 0, max: 100, step: 1,
        get: () => S.air,
        set: v => S.setAir(v),
        fmt: v => v + '%'
      },
      {
        kind: 'buttons',
        items: [
          { id: 'air0',      zh: '空氣孔全關 (0%)',   en: 'Close Air (0%)',   active: () => S.air <= 5,  on: () => S.run('air0') },
          { id: 'air100',    zh: '空氣孔全開 (100%)', en: 'Open Air (100%)',  active: () => S.air >= 95, on: () => S.run('air100') },
          { id: 'dish',      zh: '🥣 夾蒸發皿測試',   en: '🥣 Hold Dish Above', active: () => S.dishOn,  on: () => S.run('dish') },
          { id: 'cleanDish', zh: '✨ 換乾淨蒸發皿',   en: '✨ Fresh Dish',    disabled: () => !S.dishOn || S.soot < 0.05, on: () => S.run('cleanDish') },
          { id: 'light',     zh: '🔥 點火／熄火',     en: '🔥 Light / Off',   active: () => S.lit,       on: () => S.run('light') },
          { id: 'reset',     zh: '↺ 重設',            en: '↺ Reset',          on: () => S.run('reset') }
        ]
      }
    ];
  }

  api = O2Lab.make({
    key: 'burner', tab: 'tab2', touchNone: true,
    titleZh: '動手做：本生燈空氣調節環與完全燃燒實驗台',
    titleEn: 'Hands-on: Bunsen Air Collar & Complete Combustion Lab',
    subZh: '拉動滑桿（或直接拖曳燈管上的黃銅空氣調節環），比較黃焰與藍焰的溫度、蒸發皿黑煙與微觀產物！',
    subEn: 'Slide or drag the brass air collar to compare yellow vs blue flames, dish soot, and molecular products!',
    tipZh: '實驗技巧：空氣孔先關點火，點燃後再慢慢轉開空氣調節環調成藍色火焰。',
    tipEn: 'Lab tip: Light the burner with the air hole nearly closed, then open the collar for a clean blue flame.',
    init, step, draw, result, controls, pointer,
    snapshot: S => ({ lit: S.lit, air: S.air, dishOn: S.dishOn, soot: +S.soot.toFixed(2) })
  });
})();
