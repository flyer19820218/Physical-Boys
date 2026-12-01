/* ==================================================================
   organics_3_lab_wash_1129_v1.js ｜ Tab 4 動手做：四大衣料吸水與鹼性肥皂洗滌台
   嚴格遵守 AGENTS 3.5 版面：比較植物（棉）、動物（羊毛）、再生（嫘縈）、合成（聚酯）
   ================================================================== */
(function () {
  'use strict';
  if (typeof O3Lab === 'undefined' || typeof O3 === 'undefined') return;
  const T = O3Lab.T, COL = O3Lab.COL, ease = W5.ease, lerp = W5.lerp, TAU = Math.PI * 2;

  const FABS = {
    cotton: {
      col: '#f2efe6', rim: COL.green,
      nameZh: '棉布（植物纖維）', nameEn: 'Cotton (Plant Fiber)',
      compZh: '纖維素（單體：葡萄糖）', compEn: 'Cellulose (monomer: glucose)',
      absorb: true, alkaliSafe: true, tough: false,
      waterZh: '迅速吸水擴散！親水性佳、穿著透氣涼爽。',
      waterEn: 'Absorbs water rapidly! Breathable and comfortable.',
      alkaliZh: '纖維素較耐弱鹼，用一般肥皂清洗完好無損。',
      alkaliEn: 'Cellulose tolerates mild alkali — safe with regular soap.',
      pullZh: '柔軟舒適，但較易起皺、用力拉扯不如合成纖維強韌。',
      pullEn: 'Soft and comfy, though it wrinkles more easily than synthetics.'
    },
    wool: {
      col: '#e5d2b2', rim: COL.coral,
      nameZh: '羊毛（動物纖維）', nameEn: 'Wool (Animal Fiber)',
      compZh: '蛋白質（單體：胺基酸）', compEn: 'Protein (monomer: amino acid)',
      absorb: true, alkaliSafe: false, tough: false,
      waterZh: '可吸收水氣且捲曲纖維留住空氣，保暖性極佳！',
      waterEn: 'Absorbs moisture while crimped fibers trap warm air!',
      alkaliZh: '⚠ 蛋白質「不耐鹼」！泡鹼性肥皂水會破壞結構、縮水變硬受損！',
      alkaliEn: '⚠ Protein is damaged by alkali! Alkaline soap shrinks and ruins wool!',
      pullZh: '蓬鬆有彈性、易染色，洗滌請務必改用中性洗劑。',
      pullEn: 'Fluffy and elastic — always wash gently with neutral detergent.'
    },
    rayon: {
      col: '#bfe8ff', rim: COL.yellow,
      nameZh: '嫘縈（人造・再生纖維）', nameEn: 'Rayon (Regenerated Fiber)',
      compZh: '植物纖維素經化學處理再製', compEn: 'Chemically regenerated cellulose',
      absorb: true, alkaliSafe: true, tough: false,
      waterZh: '本質仍是纖維素，吸水性佳、觸感柔順且容易染色！',
      waterEn: 'Still cellulose at heart — absorbs water well and dyes easily!',
      alkaliZh: '對一般日常弱鹼洗劑具耐受性（但強酸強鹼仍會受損）。',
      alkaliEn: 'Handles mild washing well (avoid harsh strong acids/alkalis).',
      pullZh: '垂墜柔順似蠶絲，屬於人造纖維中的「再生纖維」。',
      pullEn: 'Silky drape — the classic man-made regenerated fiber.'
    },
    poly: {
      col: '#6aa8de', rim: COL.teal,
      nameZh: '聚酯纖維（人造・合成纖維）', nameEn: 'Polyester (Synthetic Fiber)',
      compZh: '石油化學製品人工合成', compEn: 'Petrochemical synthetic polymer',
      absorb: false, alkaliSafe: true, tough: true,
      waterZh: '✕ 吸水性差！水珠停在表面不易滲透，純聚酯衣較悶汗。',
      waterEn: '✕ Poor water absorption! Water beads up on the surface.',
      alkaliZh: '✔ 耐酸鹼、不怕蟲蛀與發黴，清洗保養非常容易。',
      alkaliEn: '✔ Resists acids, alkalis, moths, and mildew.',
      pullZh: '✔ 超強韌！不易破損、不易起皺、不變形也不縮水！',
      pullEn: '✔ Super tough, crease-free, keeps shape, and never shrinks!'
    }
  };

  function init() {
    return { fab: 'cotton', test: 'water', animK: 1, tt: 0, seq: O3Lab.Seq() };
  }

  function runTest(S, mode) {
    S.test = mode; S.animK = 0;
    S.seq.run([{ d: 1.4, u: p => { S.animK = ease(p); }, e: () => { S.animK = 1; } }]);
  }

  O3Lab.make({
    key: 'wash',
    tab: 'tab4',
    titleZh: '👕 動手做：四大衣料吸水滴管與鹼性肥皂洗滌台',
    titleEn: '👕 Hands-On Lab: Fabric Absorbency & Alkaline Soap Test Bench',
    subZh: '切換「棉、羊毛、嫘縈、聚酯纖維」，動手做滴水吸水性、泡鹼性肥皂水與拉力測試！',
    subEn: 'Select cotton, wool, rayon, or polyester and test water absorption, alkaline soap, and strength!',
    tipZh: '💡 必考比較：觀察誰吸水性最差？誰泡進鹼性肥皂水會受損變形？',
    tipEn: '💡 Watch which fabric repels water drops and which one is damaged by alkaline soap!',
    init,
    controls(S) {
      return [
        {
          kind: 'buttons',
          items: Object.keys(FABS).map(k => ({
            id: 'f_' + k,
            zh: FABS[k].nameZh,
            en: FABS[k].nameEn.split(' ')[0],
            active: () => S.fab === k,
            on: () => { S.fab = k; runTest(S, S.test); }
          }))
        },
        {
          kind: 'buttons',
          items: [
            { id: 't_water',  cls: 'teal',  zh: '💧 滴水測吸水性', en: '💧 Water drop test', active: () => S.test === 'water', on: () => runTest(S, 'water') },
            { id: 't_alkali', cls: 'coral', zh: '🧼 泡鹼性肥皂水', en: '🧼 Alkaline soap bath', active: () => S.test === 'alkali', on: () => runTest(S, 'alkali') },
            { id: 't_pull',   cls: 'green', zh: '💪 拉力與抗皺測試', en: '💪 Stretch & crease test', active: () => S.test === 'pull', on: () => runTest(S, 'pull') }
          ]
        }
      ];
    },
    step(S, dt) {
      S.tt += dt;
      S.seq.step(dt);
      return true;
    },
    result(S) {
      const f = FABS[S.fab];
      let msg = '';
      if (S.test === 'water') msg = f.absorb ? `<span class="lw-ok">✔ </span>${T(f.waterZh, f.waterEn)}` : `<span class="lw-bad">✕ </span>${T(f.waterZh, f.waterEn)}`;
      else if (S.test === 'alkali') msg = f.alkaliSafe ? `<span class="lw-ok">✔ </span>${T(f.alkaliZh, f.alkaliEn)}` : `<span class="lw-bad"></span>${T(f.alkaliZh, f.alkaliEn)}`;
      else msg = `<span class="lw-c">★ </span>${T(f.pullZh, f.pullEn)}`;
      return `<div><b>${T(f.nameZh, f.nameEn)}</b>｜${T('主要成分：', 'Main component: ')}<span class="lw-y">${T(f.compZh, f.compEn)}</span></div><div>${msg}</div>`;
    },
    draw(c, S) {
      O3.backdrop(c, { bench: 452 });
      const t = S.tt, f = FABS[S.fab], k = S.animK;

      O3.titlePill(c, 1, T(f.nameZh + ' — ' + f.compZh, f.nameEn + ' — ' + f.compEn), f.rim);

      const cx = 290, cy = 304;
      if (S.test === 'water') {
        O3.swatch(c, cx, 356, 260, 68, f.col, { rim: f.rim });
        /* 滴管懸空滴水 */
        c.fillStyle = '#c0392b'; c.beginPath(); c.ellipse(cx, 134, 12, 22, 0, 0, TAU); c.fill();
        c.fillStyle = 'rgba(220,245,255,0.45)'; c.strokeStyle = '#dff6ff'; c.lineWidth = 2;
        W5.rr(c, cx - 6, 152, 12, 62, 4); c.fill(); c.stroke();

        if (k < 0.45) {
          const dy = lerp(220, 326, (k / 0.45) * (k / 0.45));
          W5.ball(c, cx, dy, 10, '#4dd2ff');
        } else {
          const sp = (k - 0.45) / 0.55;
          if (f.absorb) {
            c.fillStyle = 'rgba(56,189,248,0.52)';
            c.beginPath(); c.ellipse(cx, 356, 24 + 82 * sp, 14 + 10 * sp, 0, 0, TAU); c.fill();
            O3.P(c, 1, T('迅速滲透吸水 ✔', 'Absorbs water fast ✔'), cx, 266, COL.green, 21, 'center', false, 260);
          } else {
            W5.ball(c, cx - 28, 312 + Math.sin(t * 4) * 2, 13, '#67e8f9');
            W5.ball(c, cx + 26, 314 + Math.cos(t * 4) * 2, 11, '#67e8f9');
            O3.P(c, 1, T('水珠不滲入・吸水性差 ✕', 'Beads up · Poor absorbency ✕'), cx, 260, COL.coral, 21, 'center', false, 290);
          }
        }
      } else if (S.test === 'alkali') {
        O3.beaker(c, cx, 444, 248, 186, { level: 0.74, liq: 'rgba(182,156,255,0.38)', wob: 3, phase: t * 3.5 });
        const dmg = !f.alkaliSafe ? k : 0;
        O3.swatchRef(c, cx, 366 + Math.sin(t * 3) * 4, lerp(156, 94, dmg), lerp(74, 46, dmg), W5.mix(f.col, '#8c765a', dmg), { rot: dmg * 0.16, rim: f.rim, ref: [156, 74] });
        O3.P(c, 1, !f.alkaliSafe ? T('⚠ 蛋白質遭鹼破壞・縮水變硬！', '⚠ Damaged & shrunk by alkali!') : T('✔ 布料結構完好', '✔ Fabric intact in soap'), cx, 216, !f.alkaliSafe ? COL.coral : COL.green, 21, 'center', false, 340);
      } else {
        const stretch = f.tough ? 30 * Math.sin(t * 3.5) : 10 * Math.sin(t * 3.5);
        const w = 192 + stretch;
        O3.swatchRef(c, cx, cy, w, 68, f.col, { rim: f.rim, ref: [192, 68] });
        O3.pullClamp(c, cx - w / 2, cy, -1, COL.yellow, { h: 48, arrowLen: 44 });
        O3.pullClamp(c, cx + w / 2, cy, +1, COL.yellow, { h: 48, arrowLen: 44 });
        O3.P(c, 1, f.tough ? T('強韌抗皺・不變形不縮水 ✔', 'Super tough · Keeps shape ✔') : T('柔軟親膚（拉力不及合成纖維）', 'Soft feel (moderate strength)'), cx, 206, f.tough ? COL.green : COL.yellow, 20, 'center', false, 340);
      }

      /* 右側微觀分子放大鏡 */
      const lx = 716, ly = 264, lr = 126;
      O3.loupe(c, lx, ly, lr, 1, cc => {
        if (S.fab === 'cotton' || S.fab === 'rayon') {
          for (let r = -1; r <= 1; r++) {
            const yy = ly + r * 40;
            for (let i = -3; i <= 3; i++) {
              const xx = lx + i * 42;
              if (i > -3) O3.bond(cc, xx - 42, yy, xx, yy, { col: COL.green, lw: 4.5 });
              O3.hexGlucose(cc, xx, yy, 14, S.fab === 'cotton' ? '#9ce89e' : '#9be0ff');
            }
          }
        } else if (S.fab === 'wool') {
          const broken = S.test === 'alkali' && S.animK > 0.5;
          const aa = [COL.pink, COL.yellow, COL.coral, COL.teal];
          for (let r = -1; r <= 1; r++) {
            for (let i = 0; i < 8; i++) {
              const xx = lx - 105 + i * 30 + (broken ? (i % 2) * 8 : 0);
              const yy = ly + r * 42 + Math.sin(t * 2.5 + i + r) * (broken ? 14 : 7);
              if (i > 0 && !(broken && i % 3 === 0)) {
                O3.bond(cc, xx - 30, yy, xx, yy, { col: '#e8f0ec', lw: 4 });
              }
              O3.aminoBead(cc, xx, yy, 10.5, aa[(i + r + 4) % 4]);
            }
          }
        } else {
          for (let r = -1; r <= 1; r++) {
            const pts = [];
            for (let x = lx - lr - 8; x <= lx + lr + 8; x += 12) {
              pts.push({ x, y: ly + r * 40 + Math.sin(x * 0.05 + t * 2 + r) * 4 });
            }
            O3.polymerChain(cc, pts, COL.teal, 5.5, { beads: true, beadStep: 3, beadR: 4.5 });
          }
        }
      }, { rim: f.rim });

      O3.P(c, 1, T('微觀結構：', 'Micro: ') + T(f.compZh, f.compEn), lx, 428, f.rim, 19, 'center', false, 420);
    }
  });
})();
