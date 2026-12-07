/* redox_2_tour_1207_v1.js ｜ 氧化還原第二課「老師講解」劇本（引擎：assets/electrolyte_modes_1207_v1.js）
   只呼叫頁面原本的按鈕函式（cuoGo、mgGo、ionGo…），不改動畫；暫停由引擎凍住 kNow()。 */
(function () {
  const go = (fn, busy) => () => { if (!busy()) fn(); };
  const CUO_STEPS = [
    ['加熱實驗，先戴上護目鏡', 'Heating experiment — goggles on first'],
    ['把黑色的氧化銅和碳粉混合均勻，用紙槽送到試管底部', 'Mix black copper(II) oxide with carbon powder and slide it to the bottom of the tube'],
    ['試管口略向下傾斜夾在鐵架上，塞上附導管的橡皮塞，導管伸進澄清石灰水', 'Clamp the tube mouth slightly downward, fit the stopper and delivery tube, and dip it into clear limewater'],
    ['用火柴點燃酒精燈', 'Light the alcohol lamp with a match'],
    ['先來回預熱，再用外焰集中加熱：先冒出的是空氣，接著石灰水變混濁，黑粉中出現紅棕色的銅', 'Warm the tube evenly, then heat the powder: air bubbles first, then the limewater turns milky and red-brown copper appears'],
    ['停止加熱前，先把導管移出石灰水', 'Before stopping, lift the delivery tube out of the limewater first'],
    ['導管移出來了，再蓋上燈帽熄滅酒精燈', 'With the tube out, cap the lamp to put it out'],
    ['冷卻後把粉末倒在白紙上，用放大鏡看', 'When cool, tip the powder onto white paper and look with a magnifier']
  ];
  const MG_PH = ['start', 'goggles', 'lamp', 'tested', 'guessed', 'lit', 'burned', 'done'];
  const mgAt = p => MG_PH.indexOf(MGS.phase) >= MG_PH.indexOf(p);

  window.EL_TOUR = {
    tabFn: 'switchTab',
    current: () => { const t = document.querySelector('.tab-content.active'); return t ? t.id : 'exp-cuo'; },
    tabs: {
      'exp-cuo': {
        reset: () => { if (!CUO.busy) cuoReset(); },
        steps: [
          ...CUO_STEPS.map((s, i) => ({ zh: s[0], en: s[1], act: go(cuoGo, () => CUO.busy), wait: i === 4 ? 3 : 1.2, until: () => !CUO.busy, scroll: '#cuoCanvas' })),
          { zh: '黑色粉末裡夾著紅棕色的銅：碳搶走了氧化銅的氧，碳被氧化、氧化銅被還原。', en: 'Red-brown copper among the black powder: carbon took the oxygen from copper oxide — carbon is oxidized, copper oxide is reduced.', wait: 5, scroll: '#cuoCanvas' },
          { zh: '記住順序：先移出導管，再熄燈，石灰水才不會倒吸。', en: 'Remember: tube out first, then lamp off — so the limewater is not sucked back.', wait: 4, scroll: '#cuoCanvas' }
        ]
      },
      agents: {
        reset: () => { if (!MGS.busy) mgReset(); },
        steps: [
          { zh: '鎂燃燒的強光很刺眼：先戴護目鏡、點燃酒精燈', en: 'Burning magnesium is blinding: goggles on, light the lamp',
            act: () => { if (!MGS.busy && !mgAt('lamp')) mgGo(); }, wait: 1,
            again: { done: () => mgAt('lamp') && !MGS.busy, ready: () => !MGS.busy, gap: 0.5 }, scroll: '#mgCanvas' },
          { zh: '先檢驗瓶子裡的氣體：燃燒的木條一伸進去就熄滅，裡面是不助燃的二氧化碳', en: 'Test the gas: a burning splint goes out at once — the jar holds CO₂, which does not support burning',
            act: go(mgGo, () => MGS.busy), wait: 2, until: () => !MGS.busy && mgAt('tested'), scroll: '#mgCanvas' },
          { zh: '猜猜看：點燃的鎂帶伸進去，會不會也熄滅？', en: 'Predict: will a burning Mg ribbon go out too?', act: () => mgGuess('burn'), wait: 2.5, scroll: '#mgCanvas' },
          { zh: '用坩堝鉗夾住鎂帶，在酒精燈上點燃（不要直視強光）', en: 'Hold the Mg ribbon with tongs and light it (don’t stare at the glare)',
            act: go(mgGo, () => MGS.busy), wait: 2, until: () => !MGS.busy && mgAt('lit'), scroll: '#mgCanvas' },
          { zh: '伸進二氧化碳裡：鎂帶沒有熄滅，還在燒得亮晃晃', en: 'Into the CO₂: the ribbon keeps burning brightly',
            act: go(mgGo, () => MGS.busy), wait: 2, until: () => !MGS.busy && mgAt('burned'), scroll: '#mgCanvas' },
          { zh: '放大看瓶壁：白色的是氧化鎂，黑色的是碳', en: 'Zoom in on the wall: white is MgO, black is carbon',
            act: go(mgGo, () => MGS.busy), wait: 2, until: () => !MGS.busy && mgAt('done'), scroll: '#mgCanvas' },
          { zh: '鎂的活性比碳大，連二氧化碳裡的氧都搶得走：2 Mg + CO₂ → 2 MgO + C', en: 'Mg is more active than C, so it even takes the oxygen from CO₂: 2 Mg + CO₂ → 2 MgO + C', wait: 5, scroll: '#mgCanvas' }
        ]
      },
      electrons: {
        reset: () => { ionReset(); ionPick('Zn'); },
        steps: [
          { zh: '把鋅片放進藍色的硫酸銅溶液', en: 'Lower a zinc strip into blue copper(II) sulfate solution', act: () => { ionReset(); ionPick('Zn'); ionGo(); }, wait: 3, until: () => !ION.busy && ION.done, scroll: '#ionCanvas' },
          { zh: '鋅原子失去電子變成 Zn²⁺（被氧化）；Cu²⁺ 得到電子變成銅（被還原），所以藍色變淡、鋅片長出紅棕色的銅', en: 'Zn atoms lose electrons to become Zn²⁺ (oxidized); Cu²⁺ gains them to become Cu (reduced) — the blue fades and copper grows', wait: 5.5, scroll: '#ionCanvas' },
          { zh: '換成鐵釘再做一次', en: 'Now try an iron nail', act: () => { ionReset(); ionPick('Fe'); ionGo(); }, wait: 3, until: () => !ION.busy && ION.done, scroll: '#ionCanvas' },
          { zh: '鐵也失去電子變成 Fe²⁺，溶液變成淡綠色。沒有氧參與，一樣是氧化還原：關鍵是電子的轉移。', en: 'Iron also loses electrons (Fe²⁺) and the solution turns pale green. No oxygen involved, yet still redox — it is about electron transfer.', wait: 5.5, scroll: '#ionCanvas' }
        ]
      }
    },
    hold: /^(animate|v5Loop$)/,
    resetAll: () => { if (!CUO.busy) cuoReset(); if (!MGS.busy) mgReset(); ionReset(); ionPick('Zn'); }
  };
})();
