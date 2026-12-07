/* concerntration_3_tour_1207_v1.js ｜ 第三課「老師講解」劇本（引擎：assets/electrolyte_modes_1207_v1.js）
   只呼叫頁面原本的按鈕函式與滑桿（testSolubility、updateTempCurve、updateCrystalCalc），不改動畫。 */
(function () {
  const $ = id => document.getElementById(id);
  const sol = a => () => testSolubility(a, $('btn-sol-' + a));
  const temp = t => () => { $('rangeTemp').value = t; updateTempCurve(); };
  const water = w => () => { $('rangeWaterMass').value = w; updateCrystalCalc(); };
  window.EL_TOUR = {
    tabFn: 'switchTab',
    hold: /^/,
    current: () => { const t = document.querySelector('.tab-content.active'); return t ? t.id : 'tab1'; },
    tabs: {
      tab1: {
        reset: sol(15),
        steps: [
          { zh: '先分清楚：溶解度是 100g 水的極限，溶解量是實際溶進去的公克數', en: 'First: solubility is the limit for 100 g of water, dissolved amount is what actually dissolved', wait: 5, scroll: '.concept-box' },
          { zh: '加入 15g 糖：全部溶解，未飽和', en: 'Add 15 g of sugar: all dissolves — unsaturated', act: sol(15), wait: 7, scroll: '#solubilityVisual' },
          { zh: '加入 36g 糖：剛好飽和，達到溶解度上限', en: 'Add 36 g of sugar: just saturated, at the solubility limit', act: sol(36), wait: 7, scroll: '#solubilityVisual' },
          { zh: '加入 50g 糖：只溶解 36g，杯底剩下 14g 沒溶', en: 'Add 50 g of sugar: only 36 g dissolves, 14 g stays at the bottom', act: sol(50), wait: 7, scroll: '#solubilityVisual' }
        ]
      },
      tab2: {
        reset: () => {},
        steps: [
          { zh: '溶解度的分母只有水 100g：每 100g 水最多溶 36g 糖', en: 'The solubility denominator is just 100 g of water: at most 36 g of sugar per 100 g of water', wait: 7, scroll: '.concept-box' },
          { zh: '飽和濃度的分母是整杯溶液 136g：36 除以 136，約 26.5%', en: 'The saturated concentration uses the whole 136 g of solution: 36 / 136, about 26.5%', wait: 8, scroll: '.math-box' }
        ]
      },
      tab3: {
        reset: temp(20),
        steps: [
          { zh: '先看三種溶解度與溫度的關係：多數固體隨溫度上升，食鹽變化很小，氫氧化鈣反而下降', en: 'Three trends: most solids rise with temperature, salt barely changes, calcium hydroxide falls', wait: 5, scroll: '.concept-box' },
          { zh: '水溫 20°C：看三種物質各自的溶解度上限', en: 'At 20 °C: read each substance\'s solubility limit', act: temp(20), wait: 5, scroll: '#curveCanvas' },
          { zh: '拉到 60°C：硝酸鉀大幅上升，食鹽幾乎不變，氫氧化鈣下降', en: 'Slide to 60 °C: potassium nitrate jumps up, salt barely moves, calcium hydroxide drops', act: temp(60), wait: 6, scroll: '#curveCanvas' },
          { zh: '拉到 80°C：趨勢更明顯', en: 'Slide to 80 °C: the trends are clearer', act: temp(80), wait: 5, scroll: '#curveCanvas' },
          { zh: '回到 0°C：硝酸鉀的溶解度降到最低', en: 'Back to 0 °C: potassium nitrate is at its lowest', act: temp(0), wait: 5, scroll: '#curveCanvas' }
        ]
      },
      tab4: {
        reset: water(100),
        steps: [
          { zh: '降溫析出的原因：低溫時水的胃口變小，多出來的溶質變成晶體', en: 'Why crystals appear: cold water holds less, so the extra solute becomes crystals', wait: 5, scroll: '.concept-box' },
          { zh: '100g 水、60°C 降到 20°C：(110 − 30) 除以 100 再乘 100，析出 80g', en: '100 g water, 60 °C to 20 °C: (110 − 30) / 100 × 100 = 80 g of crystals', act: water(100), wait: 7, scroll: '#rangeWaterMass' },
          { zh: '水量加倍成 200g：析出也加倍，160g', en: 'Double the water to 200 g: the crystals double, 160 g', act: water(200), wait: 6, scroll: '#rangeWaterMass' },
          { zh: '水量 300g：析出 240g，看比例最快', en: '300 g of water: 240 g of crystals — just use the ratio', act: water(300), wait: 6, scroll: '#rangeWaterMass' }
        ]
      },
      tab5: {
        reset: () => {},
        steps: [
          { zh: '氣體和固體相反：溫度越高，溶解度越低；壓力越大，溶解度越高', en: 'Gases are the opposite of solids: hotter means less soluble, higher pressure means more soluble', wait: 7, scroll: '.concept-box' },
          { zh: '汽水開瓶：壓力變小，二氧化碳溶解度驟降，氣泡湧出', en: 'Opening soda: pressure drops, CO₂ solubility falls sharply and bubbles rush out', wait: 7, scroll: '.grid-2' }
        ]
      }
    },
    resetAll: () => { ['tab1', 'tab3', 'tab4'].forEach(k => { try { window.EL_TOUR.tabs[k].reset(); } catch (e) {} }); }
  };
})();
