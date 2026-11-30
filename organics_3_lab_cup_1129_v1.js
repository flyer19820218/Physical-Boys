/* ==================================================================
   organics_3_lab_cup_1129_v1.js ｜ Tab 3 動手做：熱飲安全與塑膠回收檢驗站
   嚴格遵守 AGENTS 3.5 版面：測試 PVC、PS 保麗龍、PET、PP、PLA 在不同溫度下的安全性與回收歸類
   ================================================================== */
(function () {
  'use strict';
  if (typeof O3Lab === 'undefined' || typeof O3 === 'undefined') return;
  const T = O3Lab.T, COL = O3Lab.COL, lerp = W5.lerp, TAU = Math.PI * 2;

  const ITEMS = {
    pp: {
      code: 'PP', col: COL.green,
      nameZh: 'PP 聚丙烯（豆漿杯・吸管）', nameEn: 'PP Polypropylene (Soy-milk cup)',
      maxSafe: 135, meltPt: '167°C',
      ecoZh: '鏈狀熱塑性・可回收再製 ♻️', ecoEn: 'Chain thermoplastic · Recyclable ♻️',
      safeZh: '熔點約 167°C，耐高溫、可用蒸氣消毒，裝熱豆漿最安全！',
      safeEn: 'Melts at ~167 °C — heat-resistant, steam-sterilizable, and safe for hot drinks!'
    },
    ps: {
      code: 'PS', col: COL.pink,
      nameZh: 'PS 聚苯乙烯（發泡＝保麗龍碗）', nameEn: 'PS Polystyrene (Styrofoam bowl)',
      maxSafe: 65, meltPt: '70–90°C 變形釋毒',
      ecoZh: '鏈狀熱塑性（保麗龍體積大難處理）', ecoEn: 'Chain thermoplastic (bulky foam)',
      warnZh: '⚠ 危險！PS 在 70～90°C 就會變形並釋出有毒物質，不可裝滾燙熱食！',
      warnEn: '⚠ Danger! PS deforms and releases toxic substances at 70–90 °C!'
    },
    pvc: {
      code: 'PVC', col: COL.coral,
      nameZh: 'PVC 聚氯乙烯（塑膠膜・水管）', nameEn: 'PVC Polyvinyl Chloride (Wrap/pipe)',
      maxSafe: 55, meltPt: '>60°C 釋致癌物',
      ecoZh: '鏈狀熱塑性（含氯不可亂燒）', ecoEn: 'Chain thermoplastic (contains Cl)',
      warnZh: '⚠ 危險！PVC 超過 60°C 就會釋出致癌物質，嚴禁接觸高溫熱食！',
      warnEn: '⚠ Danger! Above 60 °C PVC can release carcinogens — keep away from heat!'
    },
    pet: {
      code: 'PET', col: COL.teal,
      nameZh: 'PET 聚酯類（寶特瓶）', nameEn: 'PET Polyester (Drink bottle)',
      maxSafe: 58, meltPt: '約 60°C 起易變形',
      ecoZh: '鏈狀熱塑性・回收可紡成聚酯纖維衣 ♻️', ecoEn: 'Recyclable into polyester cloth ♻️',
      warnZh: '⚠ PET 寶特瓶適合裝常溫冷飲，倒入高溫熱水容易軟化變形！',
      warnEn: '⚠ PET bottles are meant for cold drinks and warp easily in hot water!'
    },
    pla: {
      code: 'PLA', col: COL.yellow,
      nameZh: '聚乳酸 PLA（玉米環保冷飲杯）', nameEn: 'Polylactic Acid PLA (Bio-cup)',
      maxSafe: 50, meltPt: '耐溫約 50°C（冷飲專用）',
      ecoZh: '🌱 可被生物分解的環保生質塑膠', ecoEn: '🌱 Biodegradable eco-plastic',
      warnZh: '⚠ 聚乳酸 PLA 雖是環保可分解塑膠，但耐熱度低（約 50°C），只適合裝冷飲！',
      warnEn: '⚠ PLA is biodegradable eco-plastic, but softens above ~50 °C (cold drinks only)!'
    }
  };

  const TEMPS = [
    { v: 25,  zh: '🧊 25°C 冷飲', en: '🧊 25 °C Cold' },
    { v: 65,  zh: '☕ 65°C 溫熱水', en: '☕ 65 °C Warm' },
    { v: 95,  zh: '🍲 95°C 熱豆漿', en: '🍲 95 °C Hot soy milk' },
    { v: 115, zh: '♨️ 115°C 蒸氣消毒', en: '♨️ 115 °C Steam' }
  ];

  function init() {
    return { item: 'pp', temp: 95, tt: 0 };
  }

  O3Lab.make({
    key: 'cup',
    tab: 'tab3',
    titleZh: '♻️ 動手做：熱飲安全與塑膠回收檢驗站',
    titleEn: '♻️ Hands-On Lab: Hot-Drink Safety & Plastic Recycling Station',
    subZh: '切換不同塑膠容器與水溫，立即檢測是否會釋出有毒物質、變形，以及能否回收再製！',
    subEn: 'Pick a plastic container and water temperature to test heat safety and recyclability!',
    tipZh: '💡 試試把溫度切到 65°C 與 95°C，比較 PVC、PS 保麗龍與 PP 豆漿杯的安全表現。',
    tipEn: '💡 Compare PVC, PS Styrofoam, and PP soy-milk cups at 65 °C and 95 °C.',
    init,
    controls(S) {
      return [
        {
          kind: 'buttons',
          items: Object.keys(ITEMS).map(k => ({
            id: 'it_' + k,
            zh: ITEMS[k].code + ' ' + ITEMS[k].nameZh.split('（')[0].replace(ITEMS[k].code + ' ', ''),
            en: ITEMS[k].code,
            active: () => S.item === k,
            on: () => { S.item = k; }
          }))
        },
        {
          kind: 'buttons',
          items: TEMPS.map(tp => ({
            id: 'tp_' + tp.v,
            zh: tp.zh,
            en: tp.en,
            active: () => S.temp === tp.v,
            on: () => { S.temp = tp.v; }
          }))
        }
      ];
    },
    step(S, dt) {
      S.tt += dt;
      return true;
    },
    result(S) {
      const it = ITEMS[S.item];
      const safe = S.temp <= it.maxSafe;
      const head = safe
        ? `<span class="lw-ok">${T('✔ 安全通過！', '✔ Safe at ' + S.temp + ' °C!')}</span>`
        : `<span class="lw-bad">${T('⚠ 高溫警報！', '⚠ Heat Hazard at ' + S.temp + ' °C!')}</span>`;
      const detail = safe
        ? (S.item === 'pp' ? T(it.safeZh, it.safeEn) : T('在常溫冷飲範圍內使用安全穩定。', 'Safe and stable for cool/room-temperature use.'))
        : T(it.warnZh, it.warnEn);
      return `<div>${head} <b>${T(it.nameZh, it.nameEn)}</b>｜${T('環保屬性：', 'Eco trait: ')}<span class="lw-y">${T(it.ecoZh, it.ecoEn)}</span></div><div>${detail}</div>`;
    },
    draw(c, S) {
      O3.backdrop(c, { bench: 448 });
      const t = S.tt, it = ITEMS[S.item], safe = S.temp <= it.maxSafe;

      O3.titlePill(c, 1, T(it.nameZh, it.nameEn), it.col);

      /* 左側：容器盛裝測試 */
      const cx = 278, botY = 448;
      const warp = safe ? 0 : Math.sin(t * 6) * 5 + 10;

      if (S.temp >= 65) {
        O3.smoke(c, cx, 236, t, {
          a: safe ? 0.55 : 0.88,
          col: safe ? '#d9f2ff' : COL.coral,
          h: 96, spread: 24, r: 9, n: 8
        });
      }

      /* 容器外型 */
      c.save();
      c.fillStyle = safe ? 'rgba(215,242,250,0.25)' : 'rgba(255,128,64,0.26)';
      c.strokeStyle = safe ? it.col : COL.coral;
      c.lineWidth = 3.2;
      c.beginPath();
      c.moveTo(cx - 72 + warp, 252 + warp * 0.4);
      c.lineTo(cx - 56 - warp * 0.4, botY - 4);
      c.lineTo(cx + 56 + warp * 0.4, botY - 4);
      c.lineTo(cx + 72 - warp, 252 + warp * 0.4);
      c.closePath(); c.fill(); c.stroke();

      /* 內部液體 */
      const liqCol = S.temp >= 90 ? 'rgba(248,236,198,0.82)' : (S.temp >= 60 ? 'rgba(255,196,120,0.65)' : 'rgba(110,205,255,0.6)');
      c.fillStyle = liqCol;
      c.beginPath();
      c.moveTo(cx - 60 + warp * 0.5, 314);
      c.lineTo(cx - 52, botY - 7); c.lineTo(cx + 52, botY - 7);
      c.lineTo(cx + 60 - warp * 0.5, 314);
      c.closePath(); c.fill();
      c.restore();

      /* 容器底部塑膠三角標誌 */
      O3.P(c, 1, it.code, cx, 382, it.col, 24, 'center', true, 110);
      O3.P(c, 1, S.temp + ' °C', cx, 134, safe ? COL.teal : COL.coral, 26, 'center', true, 150);

      /* 右側資訊與判定儀表板 */
      O3.panel(c, 476, 110, 442, 336, { col: safe ? COL.green : COL.coral });
      O3.okBadge(c, 526, 162, 22, safe, 1);
      O3.T(c, 1, safe ? T('溫度安全：可使用', 'Heat Check: SAFE') : T('高溫危險：請勿盛裝！', 'Heat Check: UNSAFE!'), 564, 162, safe ? COL.green : COL.coral, 25, 'left', false, 336);

      O3.T(c, 1, T('耐熱指標：', 'Heat limit: ') + it.meltPt, 504, 228, COL.white, 21, 'left', false, 390);
      O3.T(c, 1, T(it.ecoZh, it.ecoEn), 504, 278, COL.yellow, 20, 'left', false, 390);

      /* 溫度計進度條 */
      const bx = 504, bw = 386, by = 344;
      c.fillStyle = 'rgba(11,26,21,0.9)'; c.strokeStyle = 'rgba(246,243,234,0.3)'; c.lineWidth = 2;
      W5.rr(c, bx, by, bw, 24, 12); c.fill(); c.stroke();
      const frac = Math.min(1, S.temp / 130);
      c.fillStyle = safe ? COL.green : COL.coral;
      W5.rr(c, bx + 3, by + 3, (bw - 6) * frac, 18, 9); c.fill();

      const limFrac = Math.min(1, it.maxSafe / 130);
      const lx = bx + bw * limFrac;
      c.strokeStyle = COL.yellow; c.lineWidth = 3;
      c.beginPath(); c.moveTo(lx, by - 8); c.lineTo(lx, by + 32); c.stroke();
      O3.T(c, 1, T('安全上限', 'Safe limit'), lx, by + 54, COL.yellow, 18, 'center', false, 140);
    }
  });
})();
