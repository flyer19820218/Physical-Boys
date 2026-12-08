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
          { zh: '固態：冰裡的水分子排成六角形的規則晶格，空隙很大，只在原位微微振動', en: 'Solid: in ice, water molecules form a regular hexagonal lattice with large gaps and only vibrate in place', act: call('c1StatesPlay', 1), wait: 3, until: ok(() => C1States.isDone(1)), scroll: '#stateCanvas' },
          { zh: '熔化：加熱後晶格從外圍一顆顆鬆開，分子靠近填補空隙，體積變小一點', en: 'Melting: with heat the lattice loosens from the outside in; molecules move closer and the volume shrinks a little', act: call('c1StatesPlay', 2), wait: 3, until: ok(() => C1States.isDone(2)), scroll: '#stateCanvas' },
          { zh: '液態：分子緊密但不規則，可以互相滑動；形狀隨容器，體積固定', en: 'Liquid: molecules are close but irregular and slide past each other; shape follows the container, volume stays fixed', act: call('c1StatesPlay', 3), wait: 3, until: ok(() => C1States.isDone(3)), scroll: '#stateCanvas' },
          { zh: '氣化：液面的分子脫離是蒸發，液體內部冒出氣泡是沸騰；氣泡裡也是水分子', en: 'Vaporizing: molecules leaving the surface is evaporation; bubbles forming inside the liquid is boiling — the bubbles hold water molecules too', act: call('c1StatesPlay', 4), wait: 3, until: ok(() => C1States.isDone(4)), scroll: '#stateCanvas' },
          { zh: '氣態：分子距離很遠、快速亂動、充滿容器，可以被壓縮；從頭到尾都還是水分子，是物理變化', en: 'Gas: molecules are far apart, move fast at random, fill the container and can be compressed; they are still water molecules throughout — a physical change', act: call('c1StatesPlay', 5), wait: 3, until: ok(() => C1States.isDone(5)), scroll: '#stateCanvas' }
        ]
      },
      tab2: {
        reset: call('c1PropsPlay', 1),
        steps: [
          { zh: '判斷關鍵：這個性質需要發生化學變化才看得到嗎？', en: 'Key test: does this property need a chemical change to show?', wait: 5, scroll: '#tab2 .concept-box' },
          { zh: '物理性質：鐵釘銀灰色、有光澤、可以用尺量出長度、能被磁鐵吸引、會導電，不必讓鐵變成別的物質就能觀察', en: 'Physical properties: the nail is silver-gray, shiny, its length can be measured with a ruler, it is magnetic and conducts — observed without turning iron into anything else', act: call('c1PropsPlay', 1), wait: 3, until: ok(() => C1Props.isDone(1)), scroll: '#propCanvas' },
          { zh: '物理變化：彎折、敲扁、磨成鐵粉，形狀大小改變，放大看仍全是鐵', en: 'Physical change: bending, flattening, grinding change shape and size; zoomed in it is still all iron', act: call('c1PropsPlay', 2), wait: 3, until: ok(() => C1Props.isDone(2)), scroll: '#propCanvas' },
          { zh: '化學性質：鐵釘半浸在水中、接觸空氣，幾天後長出紅褐色、鬆脆的鐵鏽；鐵容易與氧氣、水反應', en: 'Chemical property: a nail half in water and touching air grows reddish-brown, brittle rust in days; iron reacts easily with oxygen and water', act: call('c1PropsPlay', 3), wait: 3, until: ok(() => C1Props.isDone(3)), scroll: '#propCanvas' },
          { zh: '微觀對照：彎折只改排列形狀，全是鐵原子；生鏽時鐵和氧結合成鐵鏽，鐵原子變少，產生新物質', en: 'Zoom in: bending only reshapes the iron atoms; rusting joins iron with oxygen into rust, so iron is used up and a new substance forms', act: call('c1PropsPlay', 4), wait: 3, until: ok(() => C1Props.isDone(4)), scroll: '#propCanvas' },
          { zh: '歸類：組成不變是物理，組成改變、產生新物質是化學；性質是特性，變化是過程', en: 'Sort: same composition is physical; changed composition and a new substance is chemical; a property is a trait, a change is a process', act: call('c1PropsPlay', 5), wait: 3, until: ok(() => C1Props.isDone(5)), scroll: '#propCanvas' },
          { zh: '對照表：顏色、熔點、密度是物理性質；可燃性、酸鹼性是化學性質', en: 'Table: color, melting point and density are physical; flammability and acidity are chemical', wait: 8, scroll: '#tab2 .table-container' }
        ]
      },
      tab3: {
        reset: call('switchMatter', 'pure'),
        steps: [
          { zh: '同樣的火、同時加熱蒸餾水和食鹽水，兩支溫度計一起上升', en: 'The same flame heats distilled water and salt water together; both thermometers rise', act: call('c1BoilPlay', 1), wait: 3, until: ok(() => C1Boil.isDone(1)), scroll: '#matterCanvas' },
          { zh: '蒸餾水沸騰：冒出氣泡，溫度停在 100°C 不再上升，這就是固定沸點', en: 'Distilled water boils: bubbles form and the temperature stays at 100°C — a fixed boiling point', act: call('c1BoilPlay', 2), wait: 3, until: ok(() => C1Boil.isDone(2)), scroll: '#matterCanvas' },
          { zh: '食鹽水沸騰：也冒出氣泡，但溫度還在慢慢上升，沸點不固定', en: 'Salt water boils too, but its temperature keeps creeping up — no fixed boiling point', act: call('c1BoilPlay', 3), wait: 3, until: ok(() => C1Boil.isDone(3)), scroll: '#matterCanvas' },
          { zh: '放大看：沸騰時只有水分子跑到空氣中，鈉離子和氯離子留在杯裡，食鹽水愈來愈濃', en: 'Zoom in: only water molecules escape when boiling; sodium and chloride ions stay behind, so the salt water gets more concentrated', act: call('c1BoilPlay', 4), wait: 3, until: ok(() => C1Boil.isDone(4)), scroll: '#matterCanvas' },
          { zh: '結論：純物質沸騰時溫度不變，混合物沸騰時溫度繼續升', en: 'Conclusion: a pure substance stays at one temperature while boiling; a mixture keeps rising', act: call('c1BoilPlay', 5), wait: 3, until: ok(() => C1Boil.isDone(5)), scroll: '#matterCanvas' },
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
          { zh: '步驟三：加熱蒸發，水先汽化，食鹽留下', en: 'Step 3: heat and evaporate — the water leaves first, the salt remains', act: () => { call('runSep', '3')(); call('sepPrimaryAction')(); }, wait: 4, until: ok(() => sepLab.heatProgress >= (window.C1Evap ? window.C1Evap.SAFE + 0.04 : 0.9)), scroll: '#sepMacroCanvas' },
          { zh: '水只剩一點點就停火，用餘熱把剩下的水蒸乾，白色食鹽晶體留在皿中', en: 'Stop heating when only a little water is left; residual heat dries the rest and white salt crystals remain', act: () => { if (sepLab.heating && (!window.C1Evap || sepLab.heatProgress >= window.C1Evap.SAFE)) call('sepPrimaryAction')(); }, wait: 4, until: ok(() => sepLab.heatProgress >= 1), scroll: '#sepMacroCanvas' },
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
    resetAll: () => { ['tab1', 'tab2', 'tab3', 'tab4', 'tab5'].forEach(k => { try { window.EL_TOUR.tabs[k].reset(); } catch (e) {} }); }
  };
})();
