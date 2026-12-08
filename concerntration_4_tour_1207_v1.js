/* concerntration_4_tour_1207_v1.js ｜ 第四課「老師講解」劇本（引擎：assets/electrolyte_modes_1207_v1.js）
   只呼叫頁面原本的按鈕函式（showAir、showO2Step、showCo2Step、moveDryIceTo），不改動畫。 */
(function () {
  const $ = id => document.getElementById(id);
  const ok = fn => () => { try { return fn(); } catch (e) { return true; } };
  const air = k => () => showAir(k, $('btn-air-' + k));
  const o2 = n => () => showO2Step(n);
  const co2 = n => () => showCo2Step(n);
  const O2S = ['放入二氧化錳（催化劑）', '加水蓋過固體', '裝上薊頭漏斗', '接好側管與裝置', '漏斗加入雙氧水', '開始排水集氣'];
  const O2E = ['Add MnO₂ (the catalyst)', 'Cover the solid with water', 'Fit the thistle funnel', 'Connect the delivery tube and setup', 'Add hydrogen peroxide through the funnel', 'Begin collecting gas over water'];
  const C2S = ['放入大理石', '加水蓋過固體', '裝上薊頭漏斗', '接好側管與裝置', '漏斗加入稀鹽酸', '開始排水集氣'];
  const C2E = ['Add marble', 'Cover the solid with water', 'Fit the thistle funnel', 'Connect the delivery tube and setup', 'Add dilute hydrochloric acid through the funnel', 'Begin collecting gas over water'];
  const dry = (x, y) => () => moveDryIceTo(x, y);
  window.EL_TOUR = {
    tabFn: 'switchTab',
    hold: /^/,
    current: () => { const t = document.querySelector('.tab-content.active'); return t ? t.id : 'tab1'; },
    tabs: {
      tab1: {
        reset: air('n2'),
        steps: [
          { zh: '空氣是混合物：氮氣最多，其次是氧氣', en: 'Air is a mixture: nitrogen is the most abundant, then oxygen', wait: 5, scroll: '.concept-box' },
          { zh: '氮氣約 78.1%：性質安定，不可燃也不助燃', en: 'Nitrogen, about 78.1%: stable, neither burns nor supports burning', act: air('n2'), wait: 6, scroll: '#airBox' },
          { zh: '氧氣約 20.9%：具有助燃性', en: 'Oxygen, about 20.9%: supports burning', act: air('o2'), wait: 6, scroll: '#airBox' },
          { zh: '惰性氣體約 0.9%：化學性質很穩定', en: 'Noble gases, about 0.9%: chemically very stable', act: air('ar'), wait: 6, scroll: '#airBox' },
          { zh: '二氧化碳與水氣約 0.1%：含量會隨環境改變', en: 'CO₂ and water vapor, about 0.1%: the amount varies with the environment', act: air('co2'), wait: 6, scroll: '#airBox' }
        ]
      },
      tab2: {
        reset: o2(1),
        steps: [
          { zh: '原理：雙氧水加二氧化錳（催化劑）會很快分解出氧氣', en: 'Principle: hydrogen peroxide with MnO₂ (a catalyst) quickly releases oxygen', wait: 5, scroll: '.concept-box' },
          ...O2S.map((s, i) => ({ zh: `步驟 ${i + 1}：${s}`, en: `Step ${i + 1}: ${O2E[i]}`, act: o2(i + 1), wait: 3.5, until: i === 5 ? ok(() => gasCollectionProgress.O2 >= 1) : undefined, scroll: '#o2ApparatusCanvas' })),
          { zh: '氧氣不易溶於水，所以用排水集氣法收集；收滿後在水中蓋上玻璃片，取出正放', en: 'Oxygen is not very soluble, so it is collected over water; when the jar is full, cover it under water and keep it upright', wait: 4, scroll: '#o2ApparatusCanvas' }
        ]
      },
      tab3: {
        reset: co2(1),
        steps: [
          { zh: '原理：大理石的碳酸鈣加稀鹽酸，產生二氧化碳', en: 'Principle: calcium carbonate in marble plus dilute HCl gives carbon dioxide', wait: 5, scroll: '.concept-box' },
          ...C2S.map((s, i) => ({ zh: `步驟 ${i + 1}：${s}`, en: `Step ${i + 1}: ${C2E[i]}`, act: co2(i + 1), wait: 3.5, until: i === 5 ? ok(() => gasCollectionProgress.CO2 >= 1) : undefined, scroll: '#co2Canvas' })),
          { zh: '收集後用石灰水檢驗：二氧化碳會使石灰水變混濁', en: 'Test with limewater: carbon dioxide turns it cloudy', act: () => showCo2Step('test', $('btn-co2-test')), wait: 7, scroll: '#co2Canvas' }
        ]
      },
      tab4: {
        reset: dry(375, 230),
        steps: [
          { zh: '乾冰是固態二氧化碳，常溫下直接昇華成氣體並吸收大量熱', en: 'Dry ice is solid CO₂; at room temperature it sublimes straight to gas and absorbs a lot of heat', wait: 5, scroll: '.concept-box' },
          { zh: '乾冰放在培養皿中，周圍的水氣被冷卻成小水滴，形成白霧', en: 'Dry ice sits in a petri dish; the cold turns nearby water vapor into droplets, forming mist', act: dry(375, 230), wait: 7, scroll: '#dryIceCanvas' },
          { zh: '把乾冰往左移，白霧跟著它移動', en: 'Move the dry ice left — the mist follows it', act: dry(300, 232), wait: 6, scroll: '#dryIceCanvas' },
          { zh: '再移到右邊，白霧是液態小水滴，不是二氧化碳氣體', en: 'Now to the right — the mist is liquid droplets, not carbon dioxide gas', act: dry(450, 232), wait: 6, scroll: '#dryIceCanvas' }
        ]
      }
    },
    resetAll: () => { ['tab1', 'tab2', 'tab3', 'tab4'].forEach(k => { try { window.EL_TOUR.tabs[k].reset(); } catch (e) {} }); }
  };
})();
