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
  const ppm = i => () => { showPpmExplain(String(i), $('btn-ppmx-' + i)); };
  /* 新的 W5 步驟動畫：按第 n 步、等這一步播完（W5 學生模式播完會停住） */
  const w5 = (name, n, zh, en) => ({ zh, en, act: () => { if (window.W5) W5.go(name, n); }, wait: 3, until: ok(() => !window.W5 || W5.isPaused(name)), scroll: '#cvs-' + name });
  window.EL_TOUR = {
    tabFn: 'switchTab',
    hold: /^/,
    current: () => { const t = document.querySelector('.tab-content.active'); return t ? t.id : 'tab1'; },
    tabs: {
      tab1: {
        reset: () => { resetSolExperiment(); setSugarState(5, $('btn-sol-5')); },
        steps: [
          w5('sat', 1, '糖放進水：水分子圍上糖晶體，把糖分子一顆顆拉走', 'Sugar into water: water molecules pull sugar molecules off the crystal one by one'),
          w5('sat', 2, '攪拌後糖分子均勻散開：糖是溶質、水是溶劑、糖水是溶液', 'After stirring the sugar spreads out: sugar is the solute, water the solvent, sugar water the solution'),
          w5('sat', 3, '加 5g 糖：全部溶解，還沒到上限，未飽和', 'Add 5 g: it all dissolves and is below the limit — unsaturated'),
          w5('sat', 4, '加 12g 糖：剛好溶解到上限，恰好飽和', 'Add 12 g: it just reaches the limit — saturated'),
          w5('sat', 5, '加 15g 糖：只溶 12g，沉底的 3g 不算溶解量，溶解度不變', 'Add 15 g: only 12 g dissolves; the 3 g at the bottom does not count, and solubility stays the same'),
          ...stirSteps(5, '自己動手：自動攪拌，5g 全部溶解，未飽和', 'Hands-on: auto-stir, all 5 g dissolves — unsaturated'),
          ...stirSteps(12, '攪拌：12g 剛好全部溶解，恰好飽和', 'Stir: all 12 g dissolves — just saturated'),
          ...stirSteps(15, '攪拌：只溶解 12g，杯底剩下 3g 糖晶體', 'Stir: only 12 g dissolves and 3 g of crystals remain')
        ]
      },
      tab2: {
        reset: () => {},
        steps: [
          w5('wt', 1, '先放 100g 水：溶解度的分母只看水', 'Start with 100 g of water: the denominator of solubility counts only the water'),
          w5('wt', 2, '加糖到飽和，溶了 12g：溶解度是 12g／100g 水', 'Add sugar until saturated, 12 g dissolves: solubility is 12 g per 100 g of water'),
          w5('wt', 3, '整杯糖水是 112g：水 100g 加糖 12g', 'The whole solution is 112 g: 100 g of water plus 12 g of sugar'),
          w5('wt', 4, '兩個分母不同：溶解度除以 100g 水，飽和濃度除以 112g 溶液', 'Different denominators: solubility divides by 100 g of water, concentration by 112 g of solution'),
          w5('wt', 5, '100g 飽和糖水裡，糖約 10.7g、水約 89.3g', 'In 100 g of saturated sugar water there are about 10.7 g of sugar and 89.3 g of water')
        ]
      },
      tab3: {
        reset: () => { $('rangeAlcohol').value = 30; $('rangeWaterVol').value = 120; updateVolCalc(); },
        steps: [
          w5('vol', 1, '酒標 5 度：每 100 mL 酒裡有 5 mL 純酒精', 'A label of 5 degrees: 5 mL of pure alcohol in every 100 mL'),
          w5('vol', 2, '量取 30 mL 純酒精', 'Measure 30 mL of pure alcohol'),
          w5('vol', 3, '量取 120 mL 水', 'Measure 120 mL of water'),
          w5('vol', 4, '倒在一起：總體積 150 mL，濃度 30 除以 150，等於 20%', 'Pour them together: 150 mL in total, 30 divided by 150 is 20%'),
          w5('vol', 5, '小彩蛋：真實的混合體積會略小；國中題目沒特別說明就直接相加', 'Bonus: the real mixed volume is slightly smaller; unless told otherwise, just add the volumes'),
          { zh: '自己拉桿：酒精 20 mL、水 180 mL，總體積 200 mL，濃度 10%', en: '20 mL alcohol + 180 mL water: 200 mL total, 10%', act: () => { $('rangeAlcohol').value = 20; $('rangeWaterVol').value = 180; updateVolCalc(); }, wait: 6, scroll: '#rangeAlcohol' },
          { zh: '酒精 60 mL、水 140 mL：總體積 200 mL，濃度 30%', en: '60 mL alcohol + 140 mL water: 200 mL total, 30%', act: () => { $('rangeAlcohol').value = 60; $('rangeWaterVol').value = 140; updateVolCalc(); }, wait: 6, scroll: '#rangeAlcohol' }
        ]
      },
      tab4: {
        reset: () => {},
        steps: [
          w5('ppm', 1, '一百萬份裡只有 1 份，就是 1 ppm', 'One part in a million parts is 1 ppm'),
          w5('ppm', 2, '1 ppm 等於 1 公斤溶液裡有 1 毫克溶質', '1 ppm means 1 mg of solute in 1 kg of solution'),
          w5('ppm', 3, '牙膏 1450 ppm：1 公斤牙膏中有 1450 毫克的氟', 'Toothpaste at 1450 ppm: 1450 mg of fluoride in 1 kg'),
          w5('ppm', 4, '只取 1 公克牙膏：氟是 1.45 毫克', 'Take just 1 g of toothpaste: 1.45 mg of fluoride'),
          w5('ppm', 5, '換成重量百分濃度：1450 ppm 就是 0.145%', 'As a mass percentage: 1450 ppm is 0.145%')
        ]
      },
      tab5: {
        reset: () => { $('calcSolute').value = 20; $('calcSolvent').value = 80; $('calcMg').value = 15; $('calcL').value = 5; runUniversalCalc(); runPpmCalc(); },
        steps: [
          w5('pick', 1, '三種題目：糖水、酒、牙膏，分母該寫誰？', 'Three problems: sugar water, liquor, toothpaste — which denominator?'),
          w5('pick', 2, '看質量：20g 糖加 80g 水，分母是溶液質量 100g，濃度 20%', 'By mass: 20 g sugar + 80 g water, the denominator is the 100 g solution, 20%'),
          w5('pick', 3, '看體積：30 mL 酒精加 120 mL 水，分母 150 mL，濃度 20%', 'By volume: 30 mL alcohol + 120 mL water, denominator 150 mL, 20%'),
          w5('pick', 4, '微量用 ppm：15 毫克在 5 公升水溶液，3 ppm', 'Trace amounts use ppm: 15 mg in 5 L of solution is 3 ppm'),
          w5('pick', 5, '同一杯 10% 的糖水就是 100,000 ppm：分子是溶質，分母是整份溶液，單位要一致', 'A 10% sugar solution is 100,000 ppm: solute on top, whole solution below, same units'),
          { zh: '自己算：溶質 30g、水 70g，濃度 30%；分母是溶質加溶劑', en: '30 g solute, 70 g water: 30% — the denominator is solute plus solvent', act: () => { $('calcSolute').value = 30; $('calcSolvent').value = 70; runUniversalCalc(); }, wait: 6, scroll: '#calcSolute' },
          { zh: 'ppm 換算機：40 毫克在 8 公升水溶液，5 ppm', en: 'ppm converter: 40 mg in 8 L of solution is 5 ppm', act: () => { $('calcMg').value = 40; $('calcL').value = 8; runPpmCalc(); }, wait: 6, scroll: '#calcMg' }
        ]
      }
    },
    resetAll: () => { ['tab1', 'tab3', 'tab5'].forEach(k => { try { window.EL_TOUR.tabs[k].reset(); } catch (e) {} }); }
  };
})();
