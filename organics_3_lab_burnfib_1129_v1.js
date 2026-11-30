/* ==================================================================
   organics_3_lab_burnfib_1129_v1.js ｜ Tab 5 動手做：鑑識科——燒燒看是什麼布
   嚴格遵守 AGENTS 3.5 版面；不使用手部動畫（以金屬鑷子與氣味擴散波紋呈現）
   流程：戴護目鏡 → 點燃酒精燈 → 燒布料 A / B / C（觀察氣味） → 鑷子夾壓灰燼 → 破案鑑定！
   ================================================================== */
(function () {
  'use strict';
  if (typeof O3Lab === 'undefined' || typeof O3 === 'undefined') return;
  const T = O3Lab.T, COL = O3Lab.COL, ease = W5.ease, lerp = W5.lerp, TAU = Math.PI * 2;

  const SAMPLES = [
    {
      id: 'A', homeX: 590, col: '#f2efe6', ashCol: '#8f9490', bead: false,
      smellZh: '燒紙味', smellEn: 'burning paper',
      obsZh: '一點就著、燒得快，有<b>燒紙味</b>，留灰色粉末',
      obsEn: 'Burns fast, smells of <b>burning paper</b>, gray powder'
    },
    {
      id: 'B', homeX: 730, col: '#e5d2b2', ashCol: '#352b24', bead: false,
      smellZh: '燒焦羽毛（頭髮）味', smellEn: 'burnt feathers/hair',
      obsZh: '燒得較慢且微捲縮，有<b>燒焦羽毛味</b>，黑褐灰燼',
      obsEn: 'Burns slowly & curls, smells of <b>burnt feathers</b>, dark ash'
    },
    {
      id: 'C', homeX: 870, col: '#6faee0', ashCol: '#1b2024', bead: true,
      smellZh: '刺鼻塑膠味', smellEn: 'acrid plastic',
      obsZh: '遇火<b>熔化捲縮</b>冒黑煙，結成<b>黑色小球</b>',
      obsEn: '<b>Melts & shrinks</b> with black smoke into <b>dark beads</b>'
    }
  ];

  function init() {
    const S = {
      gogOn: false, lampOn: false,
      activeIdx: -1, burnP: 0,
      done: [false, false, false],
      pinched: false, pinchIdx: -1, pinchP: 0,
      verdict: '',
      tt: 0, seq: O3Lab.Seq()
    };
    S.reset = () => {
      const g = S.gogOn, l = S.lampOn;
      const n = init();
      Object.keys(n).forEach(k => { if (k !== 'reset') S[k] = n[k]; });
      S.gogOn = g; S.lampOn = l;
    };
    return S;
  }

  function burnOne(S, idx) {
    if (S.seq.busy || !S.gogOn || !S.lampOn) return;
    S.activeIdx = idx; S.burnP = 0;
    S.seq.run([
      { d: 2.8, u: p => { S.burnP = ease(p); }, e: () => { S.done[idx] = true; S.activeIdx = -1; S.burnP = 0; } }
    ]);
  }

  function pinchAll(S) {
    if (S.seq.busy || !(S.done[0] && S.done[1] && S.done[2])) return;
    S.seq.run([
      { s: () => { S.pinchIdx = 0; }, d: 1.1, u: p => { S.pinchP = ease(p); } },
      { s: () => { S.pinchIdx = 1; }, d: 1.1, u: p => { S.pinchP = ease(p); } },
      { s: () => { S.pinchIdx = 2; }, d: 1.1, u: p => { S.pinchP = Math.sin(p * Math.PI) * 0.25; }, e: () => { S.pinched = true; } }
    ]);
  }

  O3Lab.make({
    key: 'burnfib',
    tab: 'tab5',
    titleZh: '🔍 動手做：鑑識科實驗台——燒燒看、聞聞看、捏捏看是什麼布',
    titleEn: '🔍 Hands-On Lab: Textile Forensics — Burn, Waft & Pinch Test',
    subZh: '將三塊剪掉標籤的不知名布料 A、B、C 依序放到酒精燈外焰燃燒、用手搧聞氣味並捏捏灰燼，推理出它們的真實身分！',
    subEn: 'Burn mystery fabrics A, B, and C in the outer flame, waft the odor, pinch the residues, and give your verdict!',
    tipZh: '💡 提示：棉是植物纖維素、羊毛是動物蛋白質、聚酯是石化熱塑性合成纖維。',
    tipEn: '💡 Clue: Cotton is plant cellulose, wool is animal protein, and polyester is thermoplastic synthetic.',
    init,
    controls(S) {
      const allBurned = S.done[0] && S.done[1] && S.done[2];
      const rows = [{
        kind: 'buttons',
        items: [
          { id: 'gog',   zh: '1 戴護目鏡', en: '1 Goggles on', active: () => !S.gogOn, disabled: () => S.seq.busy || S.gogOn, on: () => { S.gogOn = true; } },
          { id: 'lamp',  zh: '2 點燃酒精燈', en: '2 Light lamp', active: () => S.gogOn && !S.lampOn, disabled: () => S.seq.busy || !S.gogOn || S.lampOn, on: () => { S.lampOn = true; } },
          { id: 'bA',    zh: '🔥 燒布料 A', en: '🔥 Burn A', active: () => S.activeIdx === 0, disabled: () => S.seq.busy || !S.lampOn || S.done[0], on: () => burnOne(S, 0) },
          { id: 'bB',    zh: '🔥 燒布料 B', en: '🔥 Burn B', active: () => S.activeIdx === 1, disabled: () => S.seq.busy || !S.lampOn || S.done[1], on: () => burnOne(S, 1) },
          { id: 'bC',    zh: '🔥 燒布料 C', en: '🔥 Burn C', active: () => S.activeIdx === 2, disabled: () => S.seq.busy || !S.lampOn || S.done[2], on: () => burnOne(S, 2) },
          { id: 'pinch', zh: '🔬 夾壓測灰燼', en: '🔬 Crush test', active: () => allBurned && !S.pinched, disabled: () => S.seq.busy || !allBurned, on: () => pinchAll(S) },
          { id: 'reset', zh: '↺ 重來', en: '↺ Reset', disabled: () => S.seq.busy, on: () => S.reset() }
        ]
      }];
      if (S.pinched) {
        rows.push({
          kind: 'buttons',
          items: [
            { id: 'v_abc', cls: 'green', zh: '🕵️ 鑑定：A 棉、B 羊毛、C 聚酯', en: '🕵️ Verdict: A Cotton, B Wool, C Polyester', active: () => S.verdict === 'abc', on: () => { S.verdict = 'abc'; } },
            { id: 'v_bac', zh: '🕵️ 鑑定：A 羊毛、B 棉、C 聚酯', en: '🕵️ Verdict: A Wool, B Cotton, C Polyester', active: () => S.verdict === 'bac', on: () => { S.verdict = 'bac'; } },
            { id: 'v_cba', zh: '🕵️ 鑑定：A 聚酯、B 羊毛、C 棉', en: '🕵️ Verdict: A Polyester, B Wool, C Cotton', active: () => S.verdict === 'cba', on: () => { S.verdict = 'cba'; } }
          ]
        });
      }
      return rows;
    },
    step(S, dt) {
      S.tt += dt;
      const mv = S.seq.step(dt);
      return mv || S.lampOn;
    },
    result(S) {
      if (!S.gogOn) return `<div><span class="lw-y">${T('準備：', 'Prep: ')}</span>${T('燃燒布料會有煙霧與火星，請先按「1 戴護目鏡」。', 'Tap "1 Goggles on" before lighting the alcohol lamp.')}</div>`;
      if (!S.lampOn) return `<div><span class="lw-c">${T('下一步：', 'Next: ')}</span>${T('請按「2 點燃酒精燈」，準備測試三塊神秘布料 A、B、C。', 'Tap "2 Light lamp" to start testing mystery fabrics A, B, and C.')}</div>`;

      const logs = SAMPLES.map((sp, i) => S.done[i] ? `<b>${sp.id}</b>：${T(sp.obsZh, sp.obsEn)}` : `<b>${sp.id}</b>：${T('尚未燃燒', 'Not tested')}`).join(' ｜ ');
      if (S.verdict) {
        const ok = S.verdict === 'abc';
        return `<div>${ok ? `<span class="lw-ok">${T('🎉 破案成功！', '🎉 Case Solved!')}</span>` : `<span class="lw-bad">${T('✘ 再核對線索喔！', '✘ Check the clues again!')}</span>`} ${T('正確身分：<b>A 是棉</b>（燒紙味、灰粉一捏就碎）、<b>B 是羊毛</b>（燒焦羽毛味、脆黑灰）、<b>C 是聚酯合成纖維</b>（熔化成捏不碎的堅硬黑色小球）！', 'Answer: <b>A = Cotton</b> (paper odor, powdery ash), <b>B = Wool</b> (burnt-feather odor, crushable ash), <b>C = Polyester</b> (melts into hard black beads)!')}</div>`;
      }
      if (S.pinched) {
        return `<div>${logs}</div><div class="lw-y lw-big">${T('🤏 捏灰燼結果：A、B 一捏就碎；C 的黑色小球堅硬捏不碎！👇 請在下方點選你的破案鑑定！', '🤏 Pinch result: A & B crumble; C is a hard uncrushable bead! 👇 Choose your verdict below!')}</div>`;
      }
      return `<div>${logs}</div>`;
    },
    draw(c, S) {
      O3.backdrop(c, { bench: 448 });
      const t = S.tt, botY = 448, lampX = 236;

      /* 左上護目鏡 */
      O3.goggles(c, 82, 62, { s: 0.78, on: S.gogOn });
      O3.T(c, 1, S.gogOn ? T('護目鏡 ✔', 'Goggles ✔') : T('護目鏡', 'Goggles'), 82, 96, S.gogOn ? COL.yellow : COL.dim, 17, 'center', false, 120);

      /* 酒精燈 */
      O3.lamp(c, lampX, botY, { s: 1.05, on: S.lampOn, t, fh: 72 });
      if (!S.lampOn) O3.lampCap(c, lampX, botY - 68, { s: 1.05 });
      O3.T(c, 1, T('酒精燈', 'Alcohol lamp'), lampX, 482, COL.white, 19, 'center', false, 140);

      /* 三塊瓷磚樣品座（A、B、C） */
      SAMPLES.forEach((sp, i) => {
        c.fillStyle = '#e6ece9'; c.strokeStyle = O3.INK; c.lineWidth = 2;
        W5.rr(c, sp.homeX - 54, botY - 12, 108, 12, 3); c.fill(); c.stroke();
        O3.P(c, 1, sp.id, sp.homeX, 484, COL.yellow, 20, 'center', true, 64);

        if (S.activeIdx !== i) {
          const b = S.done[i] ? 1 : 0;
          const w = 78 * (1 - b * 0.42);
          O3.swatch(c, sp.homeX + (78 - w) * 0.3, botY - 34, w, 34, sp.col);
          if (b > 0) {
            const ex = sp.homeX + (78 - w) * 0.3 - w / 2;
            c.fillStyle = sp.ashCol;
            if (sp.bead) {
              c.beginPath(); c.arc(ex, botY - 34, 7, 0, TAU); c.fill();
            } else {
              c.beginPath(); c.ellipse(ex - 2, botY - 22, 12, 6, 0, 0, TAU); c.fill();
            }
          }
        }
      });

      /* 燃燒中的布料＋鑷子固定夾右端＋官方 3D 手搧聞 */
      if (S.activeIdx >= 0) {
        const sp = SAMPLES[S.activeIdx], p = S.burnP;
        const rightEdge = 348, sy = 276;
        const remW = 86 * (1 - p * 0.48);
        const swCx = rightEdge - remW / 2;
        const edgeX = rightEdge - remW;
        O3.tweezers(c, rightEdge - 8, sy - 2, -0.26, 130, 5.5, 1);
        O3.swatch(c, swCx, sy, remW, 36, sp.col);
        O3.flame(c, edgeX + 4, sy + 6, sp.bead ? 34 : 56, t, { seed: S.activeIdx });
        O3.smoke(c, edgeX + 4, sy - 12, t, { a: 0.82, col: sp.bead ? '#323638' : '#c8d0cc', h: 110, spread: 20, r: 9 });

        /* 氣味分子擴散波紋（不使用手部動畫） */
        if (p > 0.2) {
          O3.odorWaves(c, edgeX + 12, sy - 26, 338, 144, t, COL.yellow, 1);
          O3.P(c, 1, T('👃 氣味：' + sp.smellZh, '👃 Odor: ' + sp.smellEn), 348, 106, COL.yellow, 21, 'center', false, 330);
        }
      }

      /* 灰燼微觀放大鏡＋金屬鑷子夾壓檢測（不使用手部動畫） */
      if (S.pinchIdx >= 0) {
        const sp = SAMPLES[S.pinchIdx], cr = S.pinchP;
        const lx = 720, ly = 212, lr = 108;
        O3.loupe(c, lx, ly, lr, 1, cc => {
          cc.fillStyle = '#cfd7d4'; cc.fillRect(lx - lr, ly + 36, lr * 2, 80);
          if (sp.bead) {
            cc.fillStyle = '#1b2024';
            cc.beginPath(); cc.arc(lx, ly + 16, 23, 0, TAU); cc.fill();
            cc.fillStyle = 'rgba(255,255,255,0.6)';
            cc.beginPath(); cc.ellipse(lx - 8, ly + 7, 7, 4, -0.5, 0, TAU); cc.fill();
            O3.tweezers(cc, lx, ly + 14, -Math.PI / 2, 96, 24 - cr * 4, 1);
          } else {
            cc.fillStyle = sp.ashCol;
            cc.beginPath(); cc.ellipse(lx, ly + 34, 30 + 30 * cr, 20 * (1 - 0.7 * cr) + 4, 0, Math.PI, TAU); cc.fill();
            for (let q = 0; q < Math.round(22 * cr); q++) {
              cc.fillRect(lx - 64 + ((q * 31) % 128), ly + 28 + ((q * 11) % 10), 4, 4);
            }
            O3.tweezers(cc, lx, ly + 24, -Math.PI / 2, 96, lerp(26, 5, cr), 1);
          }
        }, { from: [sp.homeX, botY - 34], rim: sp.bead ? COL.coral : COL.teal });

        O3.P(
          c, 1,
          sp.id + '：' + (sp.bead ? T('堅硬黑色小球・捏不碎！', 'Hard black bead · Uncrushable!') : T('一捏就碎成粉！', 'Crumbles into powder!')),
          720, 62, sp.bead ? COL.coral : COL.green, 20, 'center', false, 380
        );
      } else if (S.activeIdx < 0) {
        O3.P(c, 1, T('神秘布料樣本 A、B、C', 'Mystery Fabric Samples A, B, C'), 730, 62, COL.teal, 21, 'center', false, 360);
      }
    }
  });
})();
