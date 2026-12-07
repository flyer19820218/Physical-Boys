/* electrolyte_3_tour_1207_v1.js ｜ 第三課「老師講解」劇本（引擎：assets/electrolyte_modes_1207_v1.js）
   只呼叫頁面原本的按鈕函式（triggerConcept、dlWater、phGo…），不改動畫。 */
(function () {
  const sub = id => () => { const b = document.querySelector(`.sub-tab-btn[onclick*="'${id}'"]`); if (b) b.click(); };
  const times = (n, f) => Array.from({ length: n }, (_, i) => f(i));

  window.EL_TOUR = {
    tabFn: 'switchTab',
    current: () => { const t = document.querySelector('.tab-content.active'); return t ? t.id : 'molarity'; },
    tabs: {
      molarity: {
        reset: () => { triggerConcept('reset'); if (PRS.wrong) prWrong(); prRefresh(); },
        steps: [
          { zh: '目標：配 1 L、1 M 的食鹽水。第一步：秤 58.5 g 食鹽（1 mol）放進燒杯', en: 'Goal: 1 L of 1 M salt water. Step 1: weigh 58.5 g of salt (1 mol) into a beaker', act: () => triggerConcept('solute'), wait: 5, scroll: '#prepCanvas' },
          { zh: '第二步：加少量水，用玻璃棒攪拌到完全溶解', en: 'Step 2: add a little water and stir with a glass rod until it all dissolves', act: () => triggerConcept('stir'), wait: 5.5, scroll: '#prepCanvas' },
          { zh: '第三步：沿玻璃棒倒進 1 L 容量瓶、洗燒杯，再加水，最後用滴管加到刻度線', en: 'Step 3: pour into a 1 L flask along a rod, rinse the beaker, add water, then use a dropper up to the mark', act: () => triggerConcept('water'), wait: 9.5, scroll: '#prepCanvas' },
          { zh: '錯誤示範：直接把 1 L 的水倒進食鹽裡，總體積會超過 1 L', en: 'Wrong way: pouring 1 L of water onto the salt gives more than 1 L in total', act: () => { if (!PRS.wrong) prWrong(); }, wait: 6, scroll: '#prepCanvas' },
          { zh: '所以關鍵是「最後的總體積剛好 1 L」', en: 'So the key is: the final total volume is exactly 1 L', act: () => { if (PRS.wrong) prWrong(); }, wait: 4, scroll: '#prepCanvas' }
        ]
      },
      'dilution-mix': {
        reset: () => { dlSet('m1', 2); dlSet('v1', 2); dlReset(); },
        steps: [
          { zh: '燒杯裡是 1 L 的 2 M 溶液，含 2 mol 溶質', en: 'The beaker holds 1 L of 2 M solution: 2 mol of solute', act: () => { dlSet('m1', 2); dlSet('v1', 1); }, wait: 3, scroll: '#dilCanvas' },
          ...times(4, i => ({ zh: `加 1 L 的水（第 ${i + 1} 次）：溶質一顆都沒變，體積變大、濃度變小`, en: `Add 1 L of water (${i + 1}): same solute, more volume, lower concentration`, act: () => dlWater(), wait: 3, until: () => !DLS.pour, scroll: '#dilCanvas' })),
          { zh: '整理：M₁ × V₁ ＝ M₂ × V₂（稀釋前後溶質莫耳數一樣）', en: 'Summary: M₁ × V₁ = M₂ × V₂ (the moles of solute do not change)', wait: 5, scroll: '#dilCanvas' }
        ]
      },
      'ph-value': {
        reset: () => { phPick('acid'); phReset(); },
        steps: [
          { zh: '酸性溶液：每稀釋 10 倍，pH 增加 1', en: 'Acid: every 10-fold dilution raises the pH by 1', act: () => phPick('acid'), wait: 2.5, scroll: '#phCanvas' },
          ...times(5, i => ({ zh: `稀釋 10 倍（第 ${i + 1} 次）`, en: `Dilute 10× (${i + 1})`, act: () => phGo(), wait: 2.2, until: () => PHS.anim >= 1, scroll: '#phCanvas' })),
          { zh: '鹼性溶液：每稀釋 10 倍，pH 減少 1，越來越接近 7', en: 'Base: every 10-fold dilution lowers the pH by 1, closer and closer to 7', act: () => phPick('base'), wait: 2.5, scroll: '#phCanvas' },
          ...times(5, i => ({ zh: `稀釋 10 倍（第 ${i + 1} 次）`, en: `Dilute 10× (${i + 1})`, act: () => phGo(), wait: 2.2, until: () => PHS.anim >= 1, scroll: '#phCanvas' }))
        ]
      },
      indicators: {
        reset: () => idReset(),
        steps: [
          { zh: '石蕊：酸性變紅、中性紫色、鹼性變藍', en: 'Litmus: red in acid, purple when neutral, blue in base', act: () => idPick('litmus'), wait: 5, scroll: '#indCanvas' },
          { zh: '酚酞：酸性、中性無色，鹼性變紅', en: 'Phenolphthalein: colorless in acid and neutral, red in base', act: () => idPick('phph'), wait: 5, scroll: '#indCanvas' },
          { zh: '廣用指示劑：酸性紅、中性綠、鹼性藍，顏色可以估出 pH', en: 'Universal indicator: red in acid, green when neutral, blue in base — the color estimates pH', act: () => idPick('univ'), wait: 5, scroll: '#indCanvas' },
          { zh: '紫甘藍汁：酸性紅、中性紫、鹼性藍綠，是自製的天然指示劑', en: 'Red-cabbage juice: red in acid, purple when neutral, blue-green in base — a homemade indicator', act: () => idPick('cabbage'), wait: 5, scroll: '#indCanvas' }
        ]
      },
      lab: {
        reset: () => { triggerMixLab('reset'); },
        steps: [
          { zh: '資優挑戰：100 mL 的 3 M 鹽酸＋300 mL 的 1 M 鹽酸，混合後濃度是多少？', en: 'Challenge: 100 mL of 3 M HCl + 300 mL of 1 M HCl — what is the mixed molarity?', act: sub('mix-q'), wait: 6, scroll: '.sub-tab-container' },
          { zh: '先想提示：把兩杯的溶質莫耳數加起來、體積加起來', en: 'Hint: add up the moles of solute and add up the volumes', act: sub('mix-h'), wait: 6, scroll: '.sub-tab-container' },
          { zh: '倒入 100 mL 的 3 M 鹽酸：0.3 mol', en: 'Pour in 100 mL of 3 M HCl: 0.3 mol', act: () => triggerMixLab('pour1'), wait: 6, scroll: '#mixLabCanvas' },
          { zh: '再倒入 300 mL 的 1 M 鹽酸：又多 0.3 mol', en: 'Then 300 mL of 1 M HCl: another 0.3 mol', act: () => triggerMixLab('pour2'), wait: 6.5, scroll: '#mixLabCanvas' },
          { zh: '總共 0.6 mol ÷ 0.4 L ＝ 1.5 M', en: 'In total 0.6 mol ÷ 0.4 L = 1.5 M', act: sub('mix-a'), wait: 6, scroll: '.sub-tab-container' }
        ]
      }
    },
    resetAll: () => { Object.keys(window.EL_TOUR.tabs).forEach(k => { try { window.EL_TOUR.tabs[k].reset(); } catch (e) {} }); }
  };
})();
