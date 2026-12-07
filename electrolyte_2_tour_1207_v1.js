/* electrolyte_2_tour_1207_v1.js ｜ 第二課「老師講解」劇本（引擎：assets/electrolyte_modes_1207_v1.js）
   只呼叫頁面原本的按鈕函式（acGo、acPick、shGo…），不改動畫。 */
(function () {
  const stop = S => { if (S) { S.q = []; S.cur = null; S.done = null; } };
  const idle = S => () => !S.cur;
  const sub = id => () => { const b = document.querySelector(`.sub-tab-btn[onclick*="'${id}'"]`); if (b) b.click(); };

  /* 固體遇稀鹽酸：選固體後，一直按「下一步」直到沖洗完 */
  const AC_NAME = {
    mg: ['鎂帶', 'magnesium ribbon', '冒出氫氣，點燃的火柴靠近會有「啵」一聲', 'hydrogen bubbles out — a lit match gives a “pop”'],
    zn: ['鋅粒', 'zinc granules', '也冒出氫氣，但比鎂慢', 'hydrogen again, but slower than magnesium'],
    cu: ['銅片', 'copper', '沒有反應，銅不和稀鹽酸反應', 'no reaction — copper does not react with dilute HCl'],
    marble: ['大理石', 'marble', '冒出二氧化碳，讓澄清石灰水變混濁', 'carbon dioxide bubbles out and turns limewater milky']
  };
  function acSolid(k) {
    const n = AC_NAME[k];
    return [
      { zh: `選${n[0]}`, en: `Pick ${n[1]}`, act: () => acPick(k), wait: 1.2, scroll: '#acidCanvas' },
      { zh: `${n[0]}放進試管、用滴管加稀鹽酸：${n[2]}`, en: `${n[1]} into the tube, add dilute HCl with a dropper: ${n[3]}`, act: () => acGo(), wait: 1,
        again: { done: () => !ACS.s && !ACS.cur, ready: () => !ACS.cur, gap: 1.2 }, scroll: '#acidCanvas' }
    ];
  }
  const SH = [['hcl', '濃鹽酸有揮發性：一打開就冒出白色酸霧', 'Conc. HCl is volatile: white acid mist as soon as it is opened'],
              ['hno3', '硝酸照光會分解，所以裝在深棕色瓶裡', 'Nitric acid decomposes in light, so it is kept in a dark brown bottle'],
              ['h2so4', '濃硫酸密度大：同樣 100 mL，比水重將近兩倍', 'Conc. sulfuric acid is dense: 100 mL weighs nearly twice as much as water'],
              ['ch3cooh', '純醋酸 16.6°C 以下會凝固，所以叫冰醋酸', 'Pure acetic acid freezes below 16.6°C — glacial acetic acid']];
  const BA = [['naoh', '氫氧化鈉會吸收空氣中的水分（潮解），溶於水放出大量的熱', 'NaOH absorbs moisture (deliquescence) and gives off much heat as it dissolves'],
              ['caoh2', '石灰水遇到二氧化碳會變混濁，可以用來檢驗 CO₂', 'Limewater turns milky with CO₂ — the test for CO₂'],
              ['nh3', '氨氣遇到氯化氫，生成白煙（氯化銨）', 'Ammonia meets hydrogen chloride and forms white smoke (ammonium chloride)']];

  window.EL_TOUR = {
    tabFn: 'openTab',
    current: () => { const t = document.querySelector('.tab-content.active'); return t ? t.id : 'acid-props'; },
    tabs: {
      'acid-props': {
        reset: () => { stop(ACS); acReset(); ACS.goggles = false; ACS.gog = 0; acRefresh(); },
        steps: [
          { zh: '做實驗前，先戴上護目鏡', en: 'Goggles on before the experiment', act: () => acGo(), wait: 1.2, until: idle(ACS), scroll: '#acidCanvas' },
          ...acSolid('mg'), ...acSolid('cu'), ...acSolid('marble'),
          { zh: '整理：活性大的金屬遇酸產生氫氣；碳酸鹽遇酸產生二氧化碳', en: 'Summary: active metals give hydrogen in acid; carbonates give carbon dioxide', wait: 5, scroll: '#acidCanvas' }
        ]
      },
      'acid-types': {
        reset: () => { stop(SHS); Object.assign(SHS, { m: 'hcl', p: 0, mist: [], gas: [] }); shRefresh(); },
        steps: SH.flatMap(m => [
          { zh: m[1], en: m[2], act: () => { shPick(m[0]); shGo(); }, wait: 3.5, until: () => !SHS.cur && SHS.p >= 1, scroll: '#shelfCanvas' },
          { zh: m[1], en: m[2], wait: 2.5, scroll: '#shelfCanvas' }
        ])
      },
      'base-types': {
        reset: () => { stop(BAS); Object.assign(BAS, { m: 'naoh', p: 0, bub: [], smoke: [] }); baRefresh(); },
        steps: BA.flatMap(m => [
          { zh: m[1], en: m[2], act: () => { baPick(m[0]); baGo(); }, wait: 4.5, until: () => !BAS.cur && BAS.p >= 1, scroll: '#baseCanvas' },
          { zh: m[1], en: m[2], wait: 2.5, scroll: '#baseCanvas' }
        ])
      },
      lab: {
        reset: () => { triggerSafetyLab('idle'); sub('sub-q')(); },
        steps: [
          { zh: '先看危機觀察的問題', en: 'First, the observation questions', act: sub('sub-q'), wait: 4, scroll: '.sub-tab-container' },
          { zh: '濃硫酸滴在白糖上：糖被脫水變成黑色的碳', en: 'Conc. H₂SO₄ on sugar: the sugar is dehydrated into black carbon', act: () => triggerSafetyLab('sugar'), wait: 10, scroll: '#dangerCanvas' },
          { zh: '水倒進濃硫酸（危險！）：大量放熱，酸液噴濺', en: 'Water into conc. acid (danger!): huge heat, acid spatters', act: () => triggerSafetyLab('danger'), wait: 9, scroll: '#dangerCanvas' },
          { zh: '正確做法：濃硫酸沿玻璃棒慢慢倒進水裡，邊倒邊攪拌', en: 'The right way: pour conc. acid slowly into water along a glass rod, stirring', act: () => triggerSafetyLab('safe'), wait: 10, scroll: '#dangerCanvas' },
          { zh: '原理解密', en: 'The clues', act: sub('sub-h'), wait: 8, scroll: '.sub-tab-container' },
          { zh: '安全鐵律：稀釋濃硫酸，一定是「酸入水」', en: 'Safety rule: when diluting, always add acid to water', act: sub('sub-a'), wait: 8, scroll: '.sub-tab-container' }
        ]
      }
    },
    resetAll: () => { Object.keys(window.EL_TOUR.tabs).forEach(k => { try { window.EL_TOUR.tabs[k].reset(); } catch (e) {} }); }
  };
})();
