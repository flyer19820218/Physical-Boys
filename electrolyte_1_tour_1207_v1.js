/* electrolyte_1_tour_1207_v1.js ｜ 第一課「老師講解」劇本（引擎：assets/electrolyte_modes_1207_v1.js）
   只呼叫頁面原本的按鈕函式（cdGo、cdPick、soPick…），不改動畫。 */
(function () {
  const stop = S => { if (S) { S.q = []; S.cur = null; S.done = null; } };
  const idle = S => () => !S.cur;
  const sub = id => () => { const b = document.querySelector(`.sub-tab-btn[onclick*="'${id}'"]`); if (b) b.click(); };

  /* 導電實驗：一瓶溶液＝選瓶 → 倒入 → 放電極 → 開關 → 沖洗 */
  const CD_NAME = { water: ['蒸餾水', 'distilled water'], glucose: ['葡萄糖水', 'glucose solution'], nacl: ['食鹽水', 'salt water'], hcl: ['稀鹽酸', 'dilute HCl'] };
  const CD_SEE = {
    water: ['蒸餾水是對照組：燈泡不亮。', 'Distilled water is the control: the bulb stays dark.'],
    glucose: ['葡萄糖水：燈泡不亮，葡萄糖是非電解質。', 'Glucose solution: no light — glucose is a non-electrolyte.'],
    nacl: ['食鹽水：燈泡亮了，兩根電極都冒泡，食鹽是電解質。', 'Salt water: the bulb lights and both electrodes bubble — salt is an electrolyte.'],
    hcl: ['稀鹽酸：燈泡也亮，氯化氫也是電解質。', 'Dilute HCl: the bulb lights too — HCl is an electrolyte.']
  };
  function cdBottle(k) {
    const n = CD_NAME[k], cd = { act: () => cdGo(), wait: 1, until: idle(CDS), scroll: '#condCanvas' };
    return [
      { zh: `選一瓶：${n[0]}`, en: `Pick a bottle: ${n[1]}`, act: () => cdPick(k), wait: 1.4, scroll: '#condCanvas' },
      Object.assign({ zh: `沿玻璃棒把${n[0]}倒進燒杯`, en: `Pour the ${n[1]} into the beaker along the glass rod` }, cd),
      Object.assign({ zh: '放下兩根碳棒電極', en: 'Lower the two carbon electrodes' }, cd),
      Object.assign({ zh: '按下開關，看燈泡和電極', en: 'Close the switch — watch the bulb and electrodes' }, cd, { wait: 2.5 }),
      { zh: CD_SEE[k][0], en: CD_SEE[k][1], wait: 3.5, scroll: '#condCanvas' },
      Object.assign({ zh: '關開關、取出電極沖洗乾淨', en: 'Switch off, lift out and rinse the electrodes' }, cd)
    ];
  }

  /* 分類挑戰：一張一張分 */
  const SO_ORDER = ['nacl', 'sucrose', 'hcl', 'ethanol', 'cuso4', 'glucose', 'acetic', 'urea', 'caoh2', 'kno3'];
  function soStep(k) {
    const c = SO_CARDS.find(x => x.k === k);
    const bin = c.ele ? ['電解質', 'electrolyte'] : ['非電解質', 'non-electrolyte'];
    return { zh: `${c.n[0]} → ${bin[0]}`, en: `${c.n[1]} → ${bin[1]}`, act: () => { soPick(k); soDrop(c.ele ? 'ele' : 'non'); }, wait: 3, scroll: '.so-bins' };
  }

  /* 電中性：四種化合物各丟一塊晶體 */
  const NU_ANS = { nacl: '1:1', cacl2: '1:2', na2so4: '2:1', alcl3: '1:3' };
  const NU_NAME = { nacl: ['氯化鈉', 'NaCl'], cacl2: ['氯化鈣', 'CaCl₂'], na2so4: ['硫酸鈉', 'Na₂SO₄'], alcl3: ['氯化鋁', 'AlCl₃'] };
  function nuSteps(k) {
    return [
      { zh: `選${NU_NAME[k][0]}，猜陽離子：陰離子＝${NU_ANS[k].replace(':', '：')}`, en: `Pick ${NU_NAME[k][1]} and guess cations : anions = ${NU_ANS[k]}`, act: () => { nuPick(k); nuGuess(NU_ANS[k]); }, wait: 2, scroll: '#neuCanvas' },
      { zh: `把一小塊${NU_NAME[k][0]}晶體丟進水裡，看它散成離子，再數電荷`, en: `Drop a small ${NU_NAME[k][1]} crystal into water, watch it break into ions, then count the charges`, act: () => nuGo(), wait: 6, until: () => NUS.fin, scroll: '#neuCanvas' }
    ];
  }

  /* 解離微觀實驗室 */
  const MI = [['glucose', '葡萄糖：溶在水裡還是一個個分子，不導電', 'Glucose: stays as molecules in water — no current'],
              ['nacl', '食鹽是離子晶體：從外圍一顆顆拆開成 Na⁺ 和 Cl⁻，燈泡亮', 'Salt is an ionic crystal: it comes apart into Na⁺ and Cl⁻ — the bulb lights'],
              ['hcl', '氯化氫是分子：一進水就解離成 H⁺ 和 Cl⁻', 'HCl is a molecule: in water it splits into H⁺ and Cl⁻'],
              ['naoh', '氫氧化鈉也是離子晶體：拆開成 Na⁺ 和 OH⁻', 'NaOH is an ionic crystal too: it comes apart into Na⁺ and OH⁻']];

  window.EL_TOUR = {
    tabFn: 'openTab',
    current: () => { const t = document.querySelector('.tab-content.active'); return t ? t.id : 'conductivity'; },
    tabs: {
      conductivity: {
        reset: () => { stop(CDS); cdReset(); CDS.goggles = false; CDS.gog = 0; cdRefresh(); },
        steps: [
          { zh: '做實驗前，先戴上護目鏡', en: 'Goggles on before the experiment', act: () => cdGo(), wait: 1.2, until: idle(CDS), scroll: '#condCanvas' },
          ...cdBottle('water'), ...cdBottle('glucose'), ...cdBottle('nacl'),
          { zh: '整理：水溶液能導電的化合物叫電解質；不能導電的叫非電解質', en: 'Summary: compounds whose solutions conduct are electrolytes; those that do not are non-electrolytes', wait: 5, scroll: '#condCanvas' }
        ]
      },
      classification: {
        reset: () => soReset(),
        steps: [
          { zh: '先看分類小訣竅：酸、鹼、鹽是電解質；糖、酒精、尿素不是', en: 'First the tip: acids, bases and salts are electrolytes; sugars, alcohol and urea are not', wait: 4, scroll: '.so-cards' },
          ...SO_ORDER.map(soStep),
          { zh: '十張都分好了', en: 'All ten sorted', wait: 3, scroll: '.so-bins' }
        ]
      },
      arrhenius: {
        reset: () => { stop(ATS); ATS.p = 0; ATS.fin = false; if (typeof atRefresh === 'function') atRefresh(); else if (typeof atUI === 'function') atUI(); },
        steps: [
          { zh: '看鈉原子把最外層的 1 個電子交給氯原子', en: 'Watch sodium hand its outer electron to chlorine', act: () => atGo(), wait: 3, until: () => ATS.fin, scroll: '#atomCanvas' },
          { zh: '鈉變成 Na⁺（帶正電）、氯變成 Cl⁻（帶負電）', en: 'Sodium becomes Na⁺ and chlorine becomes Cl⁻', wait: 5, scroll: '#atomCanvas' }
        ]
      },
      neutrality: {
        reset: () => { stop(NUS); Object.assign(NUS, { k: 'cacl2', guess: null, p: 0, fin: false, ions: [] }); if (typeof nuRefresh === 'function') nuRefresh(); else nuUI(); },
        steps: [...nuSteps('nacl'), ...nuSteps('cacl2'), ...nuSteps('na2so4'), ...nuSteps('alcl3'),
          { zh: '個數不一樣，但正電總量＝負電總量：水溶液電中性', en: 'The counts differ, but total + charge = total − charge: the solution is neutral', wait: 5, scroll: '#neuCanvas' }]
      },
      lab: {
        reset: () => { triggerMicro('reset'); sub('sub-q')(); },
        steps: [
          { zh: '先看觀察任務', en: 'First, the observation task', act: sub('sub-q'), wait: 4, scroll: '#dissCanvas' },
          ...MI.map(m => ({ zh: m[1], en: m[2], act: () => triggerMicro(m[0]), wait: 7, scroll: '#dissCanvas' })),
          { zh: '原理解密', en: 'The clues', act: sub('sub-h'), wait: 8, scroll: '.sub-tab-container' },
          { zh: '真相揭曉', en: 'The answer', act: sub('sub-a'), wait: 8, scroll: '.sub-tab-container' }
        ]
      }
    },
    resetAll: () => { ['conductivity', 'classification', 'arrhenius', 'neutrality', 'lab'].forEach(k => { try { window.EL_TOUR.tabs[k].reset(); } catch (e) {} }); }
  };
})();
