/* redox_1_tour_1207_v1.js ｜ 氧化還原第一課「老師講解」劇本（引擎：assets/electrolyte_modes_1207_v1.js）
   只呼叫頁面原本的按鈕函式（balPick、labGo、tubeMode、timePick…），不改動畫。
   暫停：引擎會凍住全域 kNow()；本課動畫的時間都來自 labNow()，所以這裡把 labNow 接到 kNow 上。 */
(function () {
  window.kNow = function () { return performance.now() / 1000; };
  try { labNow = function () { return kNow(); }; } catch (e) { /* 沒有 labNow 就算了 */ }

  const sub = () => {};
  /* 實驗台：先把跑到一半的動作停掉，才能重置 */
  function labHardReset() {
    if (typeof LAB === 'undefined') return;
    LAB.q = []; LAB.cur = null; LAB.done = null; LAB.busy = false;
    labReset();
  }
  function labAllReset() {
    labHardReset();
    LAB.lamp = false; LAB.goggles = false; LAB.gog = 0; LAB.cap = 0; LAB.el = 'Mg';
    LAB_ORDER.forEach(e => { LAB.notes[e] = { b: false, t: false }; });
    LAB.fresh = null;
    document.querySelectorAll('.v5-lab .element-btn').forEach(b => b.classList.toggle('active', b.id === 'lab-el-Mg'));
    labReset(); labRefresh();
  }

  /* 天平 */
  function balSteps(s, g, nameZh, nameEn, seeZh, seeEn) {
    return [
      { zh: `天平兩邊各放一份一樣的${nameZh}，先保持平衡`, en: `Put identical ${nameEn} on both pans — the balance is level`, act: () => { balReset(); balPick(s); }, wait: 2.2, scroll: '#balCanvas' },
      { zh: '先猜猜看：只燒左盤，左盤會怎樣？', en: 'Predict first: burn only the left pan — what happens?', act: () => balGuess(g), wait: 2.2, scroll: '#balCanvas' },
      { zh: '點燃左盤，盯著天平的指針', en: 'Light the left pan and watch the pointer', act: () => balGo(), wait: 3, until: () => !BAL.busy && BAL.done, scroll: '#balCanvas' },
      { zh: seeZh, en: seeEn, wait: 5, scroll: '#balCanvas' }
    ];
  }

  /* 燃燒實驗室：一個元素＝選元素 → 一直按 labGo 直到比色卡出結果 */
  const EL = {
    Mg: ['鎂', 'magnesium', '鎂發出刺眼白光，生成白色氧化鎂；溶在水裡呈藍紫色，鹼性。', 'Magnesium burns with a blinding white light into white MgO; its solution turns blue-violet — basic.'],
    Zn: ['鋅', 'zinc', '鋅發出微弱的藍綠色火焰，生成白色氧化鋅；難溶於水，維持綠色，中性。', 'Zinc gives a faint blue-green flame and white ZnO; it hardly dissolves, so it stays green — neutral.'],
    Cu: ['銅', 'copper', '銅不起火，只是表面變黑成氧化銅；難溶於水，維持綠色，中性。', 'Copper does not catch fire; it just turns black (CuO); insoluble, stays green — neutral.'],
    S: ['硫', 'sulfur', '硫燃燒出藍紫色火焰，生成刺鼻的二氧化硫；溶在水裡變紅色，酸性。', 'Sulfur burns with a blue-violet flame into pungent SO₂; the water turns red — acidic.'],
    P: ['紅磷', 'red phosphorus', '紅磷燃燒冒出大量白煙（五氧化二磷）；溶在水裡呈紅橙色，酸性。', 'Red phosphorus burns with thick white smoke (P₂O₅); the water turns red-orange — acidic.'],
    C: ['碳', 'carbon', '碳燒得紅熱、發出紅光，生成二氧化碳；溶在水裡呈橙黃色，弱酸性。', 'Carbon glows red-hot and forms CO₂; the water turns orange-yellow — weakly acidic.']
  };
  function labSteps(el) {
    const n = EL[el];
    return [
      { zh: `下一個元素：${n[0]}`, en: `Next element: ${n[1]}`, act: () => { labHardReset(); labPick(el); }, wait: 1.5, scroll: '#labCanvas' },
      { zh: `照步驟做：準備廣口瓶、外焰加熱${n[0]}、伸進廣口瓶、搖一搖`, en: `Follow the steps: prepare the jar, heat the ${n[1]} in the outer flame, lower it into the jar, shake`,
        act: () => { if (!LAB.busy && LAB.phase !== 'result') labGo(); }, wait: 1.5,
        again: { done: () => LAB.phase === 'result', ready: () => !LAB.busy, gap: 0.8 }, scroll: '#labCanvas' },
      { zh: n[2], en: n[3], wait: 4.5, scroll: '#labCanvas' }
    ];
  }

  window.EL_TOUR = {
    tabFn: 'switchTab',
    current: () => { const t = document.querySelector('.tab-content.active'); return t ? t.id : 'theory'; },
    tabs: {
      theory: {
        reset: () => balReset(),
        steps: [
          ...balSteps('paper', 'up', '紙', 'paper',
            '紙燒完，左盤上升、變輕了：紙和氧結合，產生的二氧化碳和水蒸氣都跑進空氣裡。',
            'After burning, the left pan rises — lighter: the paper combined with oxygen, but the CO₂ and water vapour escaped into the air.'),
          ...balSteps('wool', 'down', '鋼絲絨', 'steel wool',
            '鋼絲絨燒完，左盤下沉、變重了：鐵和空氣中的氧結合成氧化鐵，多出來的是氧的質量。',
            'The left pan sinks — heavier: iron combined with oxygen from the air into iron oxide; the extra mass is the oxygen.'),
          { zh: '燃燒就是物質和氧結合，叫做氧化。', en: 'Burning is a substance combining with oxygen — oxidation.', wait: 3.5, scroll: '#balCanvas' }
        ]
      },
      lab: {
        reset: () => labAllReset(),
        steps: [
          ...labSteps('Mg'), ...labSteps('Zn'), ...labSteps('Cu'), ...labSteps('S'), ...labSteps('P'), ...labSteps('C'),
          { zh: '六種元素都做完了，蓋上燈帽熄滅酒精燈（不可以用嘴吹熄）', en: 'All six done — cap the lamp to put it out (never blow it out)', act: () => labLampOff(), wait: 2, until: () => !LAB.busy, scroll: '#labCanvas' },
          { zh: '看紀錄表：金屬的氧化物偏鹼性或中性，非金屬的氧化物偏酸性。', en: 'Look at the record table: metal oxides are basic or neutral, non-metal oxides acidic.', wait: 4, scroll: '.lab-note-table' }
        ]
      },
      rules: {
        reset: () => { if (TUBE.mode !== 'mix') tubeMode('mix'); },
        steps: [
          { zh: '六支試管亂排的時候，顏色看起來沒有規律', en: 'Mixed up, the colours seem to follow no pattern', act: () => { if (TUBE.mode !== 'mix') tubeMode('mix'); }, wait: 3, until: () => !TUBE.busy, scroll: '#tubeCanvas' },
          { zh: '依酸鹼把試管一支一支排好', en: 'Sort the tubes one by one from acidic to basic', act: () => tubeMode('sort'), wait: 2, until: () => !TUBE.busy, scroll: '#tubeCanvas' },
          { zh: '酸性那一邊全是非金屬（硫、磷、碳），另一邊全是金屬（鋅、銅、鎂）。', en: 'The acidic side is all non-metals (S, P, C); the other side is all metals (Zn, Cu, Mg).', wait: 4.5, scroll: '#tubeCanvas' },
          { zh: '溶於水的金屬氧化物呈鹼性；氧化鋅、氧化銅難溶於水，所以維持中性。', en: 'Soluble metal oxides are basic; ZnO and CuO barely dissolve, so they stay neutral.', wait: 4.5, scroll: '#tubeCanvas' }
        ]
      },
      activity: {
        reset: () => timePick(0),
        steps: [
          { zh: '四塊剛切開的金屬：鈉、鐵、銅、金，都亮亮的', en: 'Four freshly cut metals — Na, Fe, Cu, Au — all shiny', act: () => timePick(0), wait: 2.5, scroll: '#timeCanvas' },
          { zh: '快轉 1 分鐘：鈉已經失去光澤了', en: '1 minute: the sodium has already lost its shine', act: () => timePick(1), wait: 3.5, scroll: '#timeCanvas' },
          { zh: '快轉 1 天：鈉整塊變白，鐵開始生鏽', en: '1 day: the sodium is all white, the iron starts to rust', act: () => timePick(2), wait: 3.5, scroll: '#timeCanvas' },
          { zh: '快轉 1 年：鐵表面鏽成紅褐色，銅也變暗了', en: '1 year: the iron has rusted red-brown, the copper has darkened', act: () => timePick(3), wait: 3.5, scroll: '#timeCanvas' },
          { zh: '快轉 1000 年：鐵快鏽光了，銅長出銅綠，金還是金光閃閃', en: '1000 years: iron has nearly rusted away, copper has a green patina, gold still gleams', act: () => timePick(4), wait: 3.5, scroll: '#timeCanvas' },
          { zh: '變化快慢：鈉 ＞ 鐵 ＞ 銅 ＞ 金，正好就是金屬活性順序。', en: 'Speed of change: Na ＞ Fe ＞ Cu ＞ Au — exactly the activity series.', wait: 4, scroll: '#timeCanvas' }
        ]
      }
    },
    hold: /^(animate|v5Loop$)/,
    resetAll: () => { balReset(); labAllReset(); if (TUBE.mode !== 'mix') tubeMode('mix'); timePick(0); }
  };
})();
