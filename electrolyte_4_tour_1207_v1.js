/* electrolyte_4_tour_1207_v1.js ｜ 第四課「老師講解」劇本（引擎：assets/electrolyte_modes_1207_v1.js）
   只呼叫頁面原本的按鈕函式（nuAdd、startAutoTitration、slPick、moAdd…），不改動畫。 */
(function () {
  const times = (n, f) => Array.from({ length: n }, (_, i) => f(i));

  window.EL_TOUR = {
    tabFn: 'switchTab',
    current: () => { const t = document.querySelector('.tab-content.active'); return t ? t.id : 'neutralization'; },
    tabs: {
      neutralization: {
        reset: () => nuReset(),
        steps: [
          { zh: '燒杯裡是加了廣用指示劑的稀鹽酸：6 個 H⁺、6 個 Cl⁻（紅色＝酸性）', en: 'The beaker holds dilute HCl with universal indicator: 6 H⁺ and 6 Cl⁻ (red = acidic)', wait: 4, scroll: '#neuCanvas' },
          ...times(6, i => ({ zh: i < 5 ? `滴入第 ${i + 1} 份氫氧化鈉：OH⁻ 找一個 H⁺ 結合成水，溫度上升` : '第 6 份：H⁺ 剛好用完，剛好中和，變成中性（綠色）',
                              en: i < 5 ? `NaOH portion ${i + 1}: an OH⁻ pairs with an H⁺ to make water; the temperature rises` : 'Portion 6: the H⁺ are used up — exactly neutralized, neutral (green)',
                              act: () => nuAdd(), wait: i < 5 ? 2.6 : 4, scroll: '#neuCanvas' })),
          { zh: '再多加一份：多出來的 OH⁻ 找不到 H⁺，變成鹼性（藍色），溫度不再上升', en: 'One more portion: the extra OH⁻ has no H⁺ left, so it turns basic (blue) and stops warming', act: () => nuAdd(), wait: 4, scroll: '#neuCanvas' },
          { zh: '把水蒸乾：Na⁺ 和 Cl⁻ 結合成氯化鈉晶體，這就是中和產生的「鹽」', en: 'Evaporate: Na⁺ and Cl⁻ form sodium chloride crystals — the “salt” from neutralization', act: () => nuEvap(), wait: 5, scroll: '#neuCanvas' }
        ]
      },
      titration: {
        reset: () => resetTitration(),
        steps: [
          { zh: '錐形瓶裡是鹽酸加酚酞（無色），滴定管裡是已知濃度的氫氧化鈉', en: 'The flask holds HCl with phenolphthalein (colorless); the burette holds NaOH of known strength', wait: 4, scroll: '#tiCanvas' },
          { zh: '一滴一滴滴入氫氧化鈉，邊滴邊搖，盯著右邊的 pH 曲線', en: 'Add NaOH drop by drop while swirling, and watch the pH curve on the right', act: () => startAutoTitration(), wait: 6, until: () => titState === 'done', scroll: '#tiCanvas' },
          { zh: '最後一滴讓整瓶變淡粉紅色、搖勻也不褪色：到達滴定終點', en: 'The last drop turns the whole flask light pink that stays after swirling: the end point', wait: 5, scroll: '#tiCanvas' },
          { zh: '計算：酸給出的 H⁺ 莫耳數 ＝ 鹼給出的 OH⁻ 莫耳數', en: 'Calculation: mol of H⁺ from the acid = mol of OH⁻ from the base', wait: 6, scroll: '#titration .highlight-box' }
        ]
      },
      salts: {
        reset: () => slReset(),
        steps: [
          { zh: '六種鹽各放一點在試管裡，先用滴管加水搖一搖：誰溶得掉？', en: 'A little of each salt in a tube. First add water with a dropper and shake: which dissolve?', act: () => slPick('water'), wait: 5.5, scroll: '#saltCanvas' },
          { zh: '滴廣用指示劑：鹽的水溶液不一定是中性', en: 'Add universal indicator: salt solutions are not always neutral', act: () => slPick('ind'), wait: 6, scroll: '#saltCanvas' },
          { zh: '加稀鹽酸：碳酸鈉、碳酸氫鈉、碳酸鈣都冒出二氧化碳', en: 'Add dilute HCl: Na₂CO₃, NaHCO₃ and CaCO₃ all give off carbon dioxide', act: () => slPick('acid'), wait: 6, scroll: '#saltCanvas' }
        ]
      },
      'daily-life': {
        reset: () => moReset(),
        steps: [
          { zh: '吃完甜點：細菌分解糖產生酸，pH 幾分鐘內掉到 5.5 以下', en: 'After a dessert: bacteria turn sugar into acid and the pH drops below 5.5 within minutes', act: () => { moReset(); moAdd('sweet'); }, wait: 8, scroll: '#mouthCanvas' },
          { zh: '刷牙：弱鹼性的牙膏中和酸，pH 很快回到安全範圍', en: 'Brushing: weakly basic toothpaste neutralizes the acid and the pH quickly recovers', act: () => moAdd('brush'), wait: 6, scroll: '#mouthCanvas' },
          { zh: '小口慢慢喝含糖飲料：每一口都讓 pH 再掉一次，牙齒泡在酸裡很久', en: 'Sipping a sugary drink slowly: every sip drops the pH again, so teeth sit in acid for a long time', act: () => moAdd('drink'), wait: 14, scroll: '#mouthCanvas' },
          { zh: '最後刷牙，把 pH 救回來', en: 'Brush at the end to bring the pH back', act: () => moAdd('brush'), wait: 6, scroll: '#mouthCanvas' }
        ]
      }
    },
    resetAll: () => { Object.keys(window.EL_TOUR.tabs).forEach(k => { try { window.EL_TOUR.tabs[k].reset(); } catch (e) {} }); }
  };
})();
