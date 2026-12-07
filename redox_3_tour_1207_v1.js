/* redox_3_tour_1207_v1.js ｜ 氧化還原第三課「老師講解」劇本（引擎：assets/electrolyte_modes_1207_v1.js）
   只呼叫頁面原本的按鈕函式（matOmit、triggerStep、stBlow、oxNext、apNext…），不改動畫（高爐保持原樣）；暫停由引擎凍住 kNow()。 */
(function () {
  const subBtn = id => document.querySelector(`.sub-tab-btn[onclick*="'${id}'"]`);
  const sub = id => () => { const b = subBtn(id); if (b && !b.classList.contains('active')) switchSubTab(id, b); };

  /* 缺料實驗：一種情形＝選不放哪一樣 → 猜 → 開爐 → 等跑完 */
  const MAT = {
    none: [null, 'A', '四樣都放', 'all four', '四樣到齊：鐵水和熔渣分成上下兩層，熔渣浮在鐵水上面。', 'All four: molten iron and slag form two layers, slag floating on top.'],
    ore: ['ore', 'D', '不放鐵礦', 'no iron ore', '沒有鐵礦就沒有鐵的來源：爐子很熱，卻沒有半滴鐵水。', 'No ore, no iron: the furnace is hot but makes no iron.'],
    coke: ['coke', 'C', '不放煤焦', 'no coke', '沒有煤焦，熱空氣吹進去也沒東西可燒：爐子熱不起來，也沒有一氧化碳去搶氧。', 'No coke: nothing to burn, no heat and no CO to take the oxygen.'],
    air: ['air', 'C', '不放熱空氣', 'no hot air', '沒有熱空氣，煤焦燒不起來：沒有高溫，也產生不了一氧化碳。', 'No hot air: the coke cannot burn — no heat, no CO.'],
    lime: ['lime', 'B', '不放灰石', 'no limestone', '有鐵水，但泥沙沒有灰石幫忙變成熔渣，雜質混在鐵水裡。', 'Iron forms, but without limestone the sand cannot become slag and stays in the iron.']
  };
  function matSteps(k) {
    const m = MAT[k];
    return [
      { zh: `這次：${m[2]}，先猜結果再開爐`, en: `This time: ${m[3]} — predict, then fire up`, act: () => { matOmit(m[0]); matGuess(m[1]); }, wait: 2, scroll: '#matCanvas' },
      { zh: '開爐！', en: 'Fire up!', act: () => matGo(), wait: 2, until: () => MATS.phase === 'done', scroll: '#matCanvas' },
      { zh: m[4], en: m[5], wait: 4.5, scroll: '#matCanvas' }
    ];
  }
  /* 煉鋼廠：選訂單 → 吹氧 n 次 → 出爐試打 */
  const stIdle = () => !STS.cur;
  function stSteps(order, blows, zh, en, seeZh, seeEn) {
    const out = [{ zh, en, act: () => { if (stIdle()) stOrder(order); }, wait: 2, scroll: '#steelCanvas' }];
    for (let i = 0; i < blows; i++) out.push({ zh: `吹入氧氣（第 ${i + 1} 次）：碳和氧結合成氣體跑掉，含碳量降低`, en: `Blow in oxygen (${i + 1}): carbon leaves as gas, carbon content drops`, act: () => { if (stIdle()) stBlow(); }, wait: 1.5, until: stIdle, scroll: '#steelCanvas' });
    out.push({ zh: '出爐試打', en: 'Pour a sample and strike it', act: () => { if (stIdle()) stTest(); }, wait: 1.5, until: () => stIdle() && STS.tested, scroll: '#steelCanvas' });
    out.push({ zh: seeZh, en: seeEn, wait: 4, scroll: '#steelCanvas' });
    return out;
  }

  window.EL_TOUR = {
    tabFn: 'switchTab',
    current: () => { const t = document.querySelector('.tab-content.active'); return t ? t.id : 'materials'; },
    tabs: {
      materials: {
        reset: () => { if (MATS.phase !== 'run') matAgain(); },
        steps: [...matSteps('none'), ...matSteps('ore'), ...matSteps('coke'), ...matSteps('air'), ...matSteps('lime'),
          { zh: '四樣原料缺一不可：鐵礦供鐵、煤焦供熱與一氧化碳、熱空氣幫煤焦燃燒、灰石把泥沙變成熔渣。', en: 'All four are needed: ore gives iron, coke gives heat and CO, hot air burns the coke, limestone turns sand into slag.', wait: 5, scroll: '#matCanvas' }]
      },
      furnace: {
        reset: () => { sub('sub-anim')(); triggerStep(0); bfResetState(); BFS.mag = false; if (!STS.cur) stReset(false); },
        steps: [
          { zh: '按「1. 產生還原劑」：熱空氣吹進爐底，煤焦燃燒成二氧化碳，再被高溫的碳還原成一氧化碳', en: 'Step 1: hot air burns the coke to CO₂, which hot carbon turns into CO', act: () => { sub('sub-anim')(); triggerStep(1); }, wait: 5, scroll: '#bfCanvas' },
          { zh: '放大看爐身中段：一氧化碳來搶鐵礦裡的氧', en: 'Zoom into the shaft: CO comes to take the oxygen from the ore', act: () => { if (!BFS.mag) bfMag(); }, wait: 5, scroll: '#bfCanvas' },
          { zh: '先猜：鐵水和熔渣流到爐底，哪一層在上面？選「熔渣在上面」', en: 'Predict: which layer ends up on top? Choose “slag on top”', act: () => { if (BFS.mag) bfMag(); bfGuess('slag'); }, wait: 2.5, scroll: '#bfCanvas' },
          { zh: '按「2. 鐵礦還原與熔渣」：鐵礦被搶走氧，熔成鐵水往下滴，爐底慢慢積滿', en: 'Step 2: the ore loses its oxygen, melts into iron and drips down, filling the hearth', act: () => triggerStep(2), wait: 4, until: () => bfLayers(), scroll: '#bfCanvas' },
          { zh: '熔渣比較輕，浮在鐵水上面，所以出渣口開得比出鐵口高。先打開出渣口', en: 'Slag is lighter and floats on the iron, so the slag outlet is higher. Open the slag outlet first', act: () => { if (!BFS.tapSlag) bfTap('slag'); }, wait: 4.5, scroll: '#bfCanvas' },
          { zh: '再打開出鐵口，鐵水流進台車，送去煉鋼', en: 'Then open the iron outlet — molten iron flows to the cart, off to the steelworks', act: () => { if (!BFS.tapIron) bfTap('iron'); }, wait: 5, scroll: '#bfCanvas' },
          { zh: '到煉鋼廠：生鐵含碳約 4%，吹氧氣把碳去掉，就能調成不同的鐵', en: 'At the steelworks: pig iron has about 4% carbon; blowing oxygen removes carbon', act: sub('sub-alloys'), wait: 3, scroll: '#steelCanvas' },
          ...stSteps('cover', 0, '訂單一：水溝蓋（生鐵），不用吹氧', 'Order 1: drain cover (cast iron) — no blowing needed',
            '生鐵含碳最高，硬但很脆，一敲就裂；適合熔化後灌模具鑄造。', 'Cast iron has the most carbon: hard but brittle, it cracks — good for casting.'),
          ...stSteps('rebar', 2, '訂單二：建築鋼筋（鋼）', 'Order 2: rebar (steel)',
            '鋼含碳居中，兼具硬度與韌性，敲不裂、可以鍛打。', 'Steel has medium carbon: hard and tough, it does not crack and can be forged.'),
          ...stSteps('wire', 4, '訂單三：鐵絲、鐵釘（熟鐵）', 'Order 3: wire and nails (wrought iron)',
            '熟鐵含碳最低，質地軟、延展性最好，可以拉成細絲。', 'Wrought iron has the least carbon: soft and ductile, it can be drawn into wire.')
        ]
      },
      oxidizers: {
        reset: () => { if (!OXS.busy) oxReset(); },
        steps: [
          { zh: '兩袋餅乾都密封，B 袋多放一小包脫氧劑（鐵粉）。猜猜 B 袋會怎樣？選「扁下去」', en: 'Both bags are sealed; bag B also holds an oxygen absorber (iron powder). Predict: “goes flat”', act: () => oxGuess('flat'), wait: 3, scroll: '#oxyCanvas' },
          { zh: '快轉到第 1 天：鐵粉生鏽、微微發熱，把 B 袋的氧氣用光；氧氣約占空氣五分之一，B 袋扁下去一點', en: 'Day 1: the iron rusts, warms slightly and uses up bag B’s oxygen (about 1/5 of the air) — bag B shrinks a little', act: () => { if (!OXS.busy) oxNext(); }, wait: 4, until: () => !OXS.busy, scroll: '#oxyCanvas' },
          { zh: '快轉到第 7 天', en: 'Day 7', act: () => { if (!OXS.busy) oxNext(); }, wait: 2.5, until: () => !OXS.busy, scroll: '#oxyCanvas' },
          { zh: '快轉到第 30 天：A 袋餅乾被氧氣氧化，顏色變深、有油耗味；B 袋還新鮮', en: 'Day 30: bag A’s cookies are oxidized — darker and rancid; bag B stays fresh', act: () => { if (!OXS.busy) oxNext(); }, wait: 4, until: () => !OXS.busy, scroll: '#oxyCanvas' },
          { zh: '剪開脫氧劑：灰黑色的鐵粉變成紅褐色，它自己先生鏽，把氧氣吃光了', en: 'Cut the absorber open: the grey-black iron has turned red-brown — it rusted first and used up the oxygen', act: () => { if (!OXS.busy) oxCut(); }, wait: 4, until: () => !OXS.busy, scroll: '#oxyCanvas' }
        ]
      },
      reducers: {
        reset: () => apReset(),
        steps: [
          { zh: '三片蘋果同時切開：A 不塗、B 塗維他命 C、C 塗清水。猜哪一片最不會變色？選 B', en: 'Three slices: A nothing, B vitamin C, C water. Which browns least? Choose B', act: () => apGuess('B'), wait: 3, scroll: '#appleCanvas' },
          ...[1, 2, 3].map(i => ({ zh: i < 3 ? '快轉時間，看蘋果慢慢變色' : '2 小時後：B 片幾乎沒變色，C 片跟 A 片差不多，所以不是因為「弄濕了」', en: i < 3 ? 'Fast-forward and watch the slices brown' : 'After 2 hours: B barely changed; C browned like A — so it is not just “being wet”', act: () => { if (APS.p >= 1) apNext(); }, wait: i < 3 ? 2.5 : 4.5, until: () => APS.p >= 1, scroll: '#appleCanvas' })),
          { zh: '放大 A 片：氧氣把蘋果裡的物質氧化成褐色', en: 'Zoom into A: oxygen oxidizes substances in the apple to brown', act: () => { if (APS.zoom !== 'A') apZoom('A'); }, wait: 5, scroll: '#appleCanvas' },
          { zh: '放大 B 片：維他命 C 擋在前面，自己先被氧化，蘋果就保住了', en: 'Zoom into B: vitamin C gets oxidized first, protecting the apple', act: () => { if (APS.zoom !== 'B') apZoom('B'); }, wait: 5.5, scroll: '#appleCanvas' }
        ]
      }
    },
    hold: /^(animate|v5Loop$)/,
    resetAll: () => {
      if (MATS.phase !== 'run') matAgain();
      triggerStep(0); bfResetState(); BFS.mag = false; if (!STS.cur) stReset(false);
      if (!OXS.busy) oxReset(); apReset();
    }
  };
})();
