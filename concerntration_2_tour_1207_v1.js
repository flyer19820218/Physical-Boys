/* concerntration_2_tour_1207_v1.js ｜ 第二課「老師講解」劇本（引擎：assets/electrolyte_modes_1207_v1.js）
   只呼叫頁面原本的按鈕函式與輸入欄（setSugarState、toggleSolAutoStir、updateVolCalc、showPpmExplain、runUniversalCalc…），不改動畫。 */
(function () {
  const $ = id => document.getElementById(id);
  const ok = fn => () => { try { return fn(); } catch (e) { return true; } };
  const setVal = (id, v, fn) => () => { const el = $(id); if (el) { el.value = v; } if (typeof window[fn] === 'function') window[fn](); };
  const sugar = a => () => { setSugarState(a, $('btn-sol-' + a)); };
  const stir = () => { if (!solLab.autoStir && solLab.progress < 0.999) toggleSolAutoStir(); };
  const stirSteps = (a, zhEnd, enEnd) => [
    { zh: `加入 ${a}g 糖，先看杯底的糖晶體`, en: `Add ${a} g of sugar and look at the crystals at the bottom`, act: sugar(a), wait: 2.5, scroll: '#solMacroCanvas' },
    { zh: zhEnd, en: enEnd, act: stir, wait: 3, until: ok(() => solLab.progress >= 0.999), scroll: '#solMacroCanvas' }
  ];
  const ppm = i => () => { showPpmExplain(String(i), $('btn-ppm-' + i)); };
  window.EL_TOUR = {
    tabFn: 'switchTab',
    hold: /^/,
    current: () => { const t = document.querySelector('.tab-content.active'); return t ? t.id : 'tab1'; },
    tabs: {
      tab1: {
        reset: () => { resetSolExperiment(); setSugarState(5, $('btn-sol-5')); },
        steps: [
          { zh: '先分清楚：溶解度是水的極限比例，溶解量是實際溶進去的公克數', en: 'First: solubility is the limit ratio, dissolved amount is the grams actually dissolved', wait: 5, scroll: '.concept-box' },
          ...stirSteps(5, '自動攪拌：5g 全部溶解，未飽和', 'Auto-stir: all 5 g dissolves — unsaturated'),
          ...stirSteps(12, '攪拌：12g 剛好全部溶解，恰好飽和', 'Stir: all 12 g dissolves — just saturated'),
          ...stirSteps(15, '攪拌：只溶解 12g，杯底剩下 3g 糖晶體', 'Stir: only 12 g dissolves and 3 g of crystals remain')
        ]
      },
      tab2: {
        reset: () => {},
        steps: [
          { zh: '兩個名詞為什麼常被搞混：算飽和濃度時，分子會用到溶解度的數值', en: 'Why the two terms get mixed up: the saturated concentration uses the solubility value as its numerator', wait: 6, scroll: '.concept-box' },
          { zh: '但分母不同：溶解度只看水，飽和濃度要看整杯溶液', en: 'But the denominators differ: solubility counts only the water, concentration counts the whole solution', wait: 8, scroll: '.math-box' }
        ]
      },
      tab3: {
        reset: () => { $('rangeAlcohol').value = 30; $('rangeWaterVol').value = 120; updateVolCalc(); },
        steps: [
          { zh: '體積百分濃度的公式：溶質體積除以溶質加溶劑的總體積', en: 'The formula: solute volume divided by total volume of solute plus solvent', wait: 5, scroll: '.concept-box' },
          { zh: '酒精 30 mL、水 120 mL：總體積 150 mL，濃度 20%', en: '30 mL alcohol + 120 mL water: 150 mL total, 20%', act: () => { $('rangeAlcohol').value = 30; $('rangeWaterVol').value = 120; updateVolCalc(); }, wait: 6, scroll: '#rangeAlcohol' },
          { zh: '酒精 20 mL、水 180 mL：總體積 200 mL，濃度 10%', en: '20 mL alcohol + 180 mL water: 200 mL total, 10%', act: () => { $('rangeAlcohol').value = 20; $('rangeWaterVol').value = 180; updateVolCalc(); }, wait: 6, scroll: '#rangeAlcohol' },
          { zh: '酒精 60 mL、水 140 mL：總體積 200 mL，濃度 30%', en: '60 mL alcohol + 140 mL water: 200 mL total, 30%', act: () => { $('rangeAlcohol').value = 60; $('rangeWaterVol').value = 140; updateVolCalc(); }, wait: 6, scroll: '#rangeAlcohol' }
        ]
      },
      tab4: {
        reset: () => { const b = $('ppmTextBox'); },
        steps: [
          { zh: 'ppm 是一百萬份溶液中有幾份溶質；1 ppm 約等於 1 公升水中有 1 毫克', en: 'ppm means parts of solute per million parts of solution; 1 ppm is about 1 mg in 1 L of water', wait: 6, scroll: '.concept-box' },
          { zh: '牙膏 1450 ppm：1 公斤牙膏中有 1450 毫克的氟', en: 'Toothpaste at 1450 ppm: 1450 mg of fluoride in 1 kg', act: ppm(1), wait: 6, scroll: '#btn-ppm-1' },
          { zh: '換成 1 公克牙膏：氟是 1.45 毫克', en: 'For 1 g of toothpaste: 1.45 mg of fluoride', act: ppm(2), wait: 6, scroll: '#btn-ppm-1' },
          { zh: '換成重量百分濃度：1450 ppm 就是 0.145%', en: 'As a mass percentage: 1450 ppm is 0.145%', act: ppm(3), wait: 6, scroll: '#btn-ppm-1' }
        ]
      },
      tab5: {
        reset: () => { $('calcSolute').value = 20; $('calcSolvent').value = 80; $('calcMg').value = 15; $('calcL').value = 5; runUniversalCalc(); runPpmCalc(); },
        steps: [
          { zh: '重量百分比計算機：溶質 20g、水 80g，濃度 20%', en: 'Mass % calculator: 20 g solute, 80 g water, 20%', act: () => { $('calcSolute').value = 20; $('calcSolvent').value = 80; runUniversalCalc(); }, wait: 6, scroll: '#calcSolute' },
          { zh: '換成溶質 30g、水 70g，濃度 30%；分母是溶質加溶劑', en: '30 g solute, 70 g water: 30% — the denominator is solute plus solvent', act: () => { $('calcSolute').value = 30; $('calcSolvent').value = 70; runUniversalCalc(); }, wait: 6, scroll: '#calcSolute' },
          { zh: 'ppm 換算機：15 毫克溶質在 5 公升水溶液，3 ppm', en: 'ppm converter: 15 mg in 5 L of solution is 3 ppm', act: () => { $('calcMg').value = 15; $('calcL').value = 5; runPpmCalc(); }, wait: 6, scroll: '#calcMg' },
          { zh: '換成 40 毫克在 8 公升水溶液，5 ppm', en: '40 mg in 8 L of solution is 5 ppm', act: () => { $('calcMg').value = 40; $('calcL').value = 8; runPpmCalc(); }, wait: 6, scroll: '#calcMg' }
        ]
      }
    },
    resetAll: () => { ['tab1', 'tab3', 'tab5'].forEach(k => { try { window.EL_TOUR.tabs[k].reset(); } catch (e) {} }); }
  };
})();
