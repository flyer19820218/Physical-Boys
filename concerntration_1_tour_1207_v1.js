/* concerntration_1_tour_1207_v1.js ｜ 第一課「老師講解」劇本（引擎：assets/electrolyte_modes_1207_v1.js）
   只呼叫頁面原本的按鈕函式（switchState、switchMatter、runSep、sepPrimaryAction、toggleChroma），不改任何畫布與動畫。
   老師講解不顯示字幕：zh／en 只當講稿。 */
(function () {
  const ok = fn => () => { try { return fn(); } catch (e) { return true; } };   // 條件出錯就當成已完成，不卡住劇本
  const call = (name, ...a) => () => { if (typeof window[name] === 'function') window[name](...a); };
  const btn = sel => () => { const b = document.querySelector(sel); return b || null; };
  window.EL_TOUR = {
    tabFn: 'switchTab',
    hold: /^/,
    current: () => { const t = document.querySelector('.tab-content.active'); return t ? t.id : 'tab1'; },
    tabs: {
      tab1: {
        reset: call('switchState', 'solid'),
        steps: [
          { zh: '先看定義：物質有質量也佔空間，能量不佔空間；物理變化沒有新物質，化學變化有', en: 'Definitions first: matter has mass and takes space; a physical change makes no new substance, a chemical change does', wait: 5, scroll: '.concept-box' },
          { zh: '固態：水分子排成規則的晶格，只在原位微微震動', en: 'Solid: water molecules sit in a regular lattice and only vibrate in place', act: call('switchState', 'solid'), wait: 6, scroll: '#stateCanvas' },
          { zh: '液態：分子排列變鬆散，可以流動', en: 'Liquid: the molecules loosen up and can flow', act: call('switchState', 'liquid'), wait: 6, scroll: '#stateCanvas' },
          { zh: '氣態：分子彼此距離很遠，快速自由運動；三態變化都是物理變化', en: 'Gas: molecules are far apart and move freely and fast; all three states are physical changes', act: call('switchState', 'gas'), wait: 6, scroll: '#stateCanvas' }
        ]
      },
      tab2: {
        reset: () => {},
        steps: [
          { zh: '判斷關鍵：這個性質需要發生化學變化才看得到嗎？', en: 'Key test: does this property need a chemical change to show?', wait: 6, scroll: '.concept-box' },
          { zh: '對照表：顏色、熔點、密度是物理性質；可燃性、酸鹼性是化學性質', en: 'Table: color, melting point and density are physical; flammability and acidity are chemical', wait: 8, scroll: '.table-container' }
        ]
      },
      tab3: {
        reset: call('switchMatter', 'pure'),
        steps: [
          { zh: '純物質：蒸餾水只有一種分子，沸騰時溫度固定', en: 'Pure substance: distilled water has one kind of molecule and boils at a fixed temperature', act: call('switchMatter', 'pure'), wait: 8, scroll: '#matterCanvas' },
          { zh: '混合物：食鹽水含水和食鹽，沸騰時溫度不固定', en: 'Mixture: salt water contains water and salt, and its boiling temperature is not fixed', act: call('switchMatter', 'mix'), wait: 8, scroll: '#matterCanvas' },
          { zh: '常見分類清單：哪些是純物質，哪些是混合物', en: 'Common examples: which are pure substances and which are mixtures', wait: 6, scroll: '.table-container' }
        ]
      },
      tab4: {
        reset: () => { if (typeof resetSepStep === 'function') resetSepStep('1'); call('runSep', '1')(); },
        steps: [
          { zh: '先看原理：過濾靠顆粒大小，結晶靠沸點差異', en: 'Principles first: filtration uses particle size, crystallization uses boiling points', wait: 5, scroll: '.concept-box' },
          { zh: '步驟一：加水，食鹽溶解、細砂留在杯底', en: 'Step 1: add water — salt dissolves, sand stays at the bottom', act: () => { if (typeof resetSepStep === 'function') resetSepStep('1'); call('runSep', '1')(); }, wait: 2, scroll: '#sepMacroCanvas' },
          { zh: '攪拌，看食鹽變得看不見、細砂仍在', en: 'Stir: the salt disappears from sight, the sand remains', act: call('sepPrimaryAction'), wait: 3, until: ok(() => sepLab.stirPhase >= 1), scroll: '#sepMacroCanvas' },
          { zh: '步驟二：過濾，先確認漏斗頸貼緊杯壁', en: 'Step 2: filtration — first check the funnel stem touches the wall', act: () => { call('runSep', '2')(); call('sepPrimaryAction')(); }, wait: 4, scroll: '#sepMacroCanvas' },
          { zh: '沿玻璃棒倒入，細砂留在濾紙上、食鹽水流下', en: 'Pour along the rod: sand stays on the paper, salt water runs through', act: call('sepPrimaryAction'), wait: 4, until: ok(() => sepFilterComplete()), scroll: '#sepMacroCanvas' },
          { zh: '步驟三：加熱蒸發，水先汽化，食鹽留下', en: 'Step 3: heat and evaporate — the water leaves first, the salt remains', act: () => { call('runSep', '3')(); call('sepPrimaryAction')(); }, wait: 4, until: ok(() => sepLab.heatProgress >= 0.9), scroll: '#sepMacroCanvas' },
          { zh: '步驟四：取得細砂與食鹽晶體', en: 'Step 4: collect the sand and the salt crystals', act: () => { call('runSep', '4')(); call('sepPrimaryAction')(); }, wait: 5, scroll: '#sepMacroCanvas' }
        ]
      },
      tab5: {
        reset: call('toggleChroma', 'reset'),
        steps: [
          { zh: '先看原理：色素溶在水裡隨水往上移動，濾紙會吸住色素；吸得越緊，跑得越慢', en: 'Principle: pigments dissolve and travel up with the water, while the paper holds them; the tighter the hold, the slower they move', wait: 5, scroll: '#tab5 .concept-box' },
          { zh: '按下開始分析：水（移動相）靠毛細作用沿濾紙（固定相）往上滲', en: 'Start: water (mobile phase) creeps up the filter paper (stationary phase) by capillary action', act: () => { toggleChroma('reset'); toggleChroma('start'); }, wait: 4, until: ok(() => chromaProgress >= 20), scroll: '#chromaCanvas' },
          { zh: '水經過墨水點，黑墨水分成黃、紅、藍三種色素，跑的快慢不同', en: 'As the water passes the ink dot, the black ink splits into yellow, red and blue pigments moving at different speeds', wait: 4, until: ok(() => chromaProgress >= 50), scroll: '#chromaCanvas' },
          { zh: '放大看兩種力：水流把色素往上帶，濾紙纖維把色素吸住；黃色素很少被抓住，藍色素常被抓住', en: 'Zoom in on two forces: the flowing water carries pigments up and the fibers hold them; yellow is rarely caught, blue is caught often', wait: 4, until: ok(() => chromaProgress >= 85), scroll: '#chromaCanvas' },
          { zh: '結果：被濾紙吸得越緊，跑得越慢；黃色素最遠、藍色素最近，黑墨水是混合物', en: 'Result: the tighter the paper holds a pigment, the slower it moves; yellow goes farthest, blue stays lowest — black ink is a mixture', wait: 3, until: ok(() => chromaProgress >= 100), scroll: '#chromaCanvas' },
          { zh: '看結果說明：溶劑前緣與三種色素的位置', en: 'Read the results: the solvent front and the three pigments', wait: 6, scroll: '#tab5 .result-box' }
        ]
      }
    },
    resetAll: () => { ['tab1', 'tab3', 'tab4', 'tab5'].forEach(k => { try { window.EL_TOUR.tabs[k].reset(); } catch (e) {} }); }
  };
})();
