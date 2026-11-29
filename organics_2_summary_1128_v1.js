/* ==================================================================
   organics_2_summary_1128_v1.js ｜ 烴、醇、有機酸、酯 四大有機物總比較（cvs-summary，960×540）
   四步：1 官能基結構 → 2 水溶性與浮沉 → 3 酸鹼性與導電 → 4 反應關係地圖
   純函式 draw(c, s)，確定性時間軸，無 Math.random。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O2 === 'undefined') return;

  const COL = W5.COL, TAU = Math.PI * 2;
  const clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp, seg = W5.seg;
  const L = O2.L, T = O2.T, P = O2.P;
  const DUR = [10, 10, 10, 10];

  const FAMS = [
    { key: 'hydro', x: 30,  cx: 140, w: 220, col: COL.yellow, zh: '烴類',   en: 'Hydrocarbon', ex: 'CH4 / C6H14', grpZh: '只含 C、H', grpEn: 'Only C & H' },
    { key: 'alc',   x: 260, cx: 370, w: 220, col: COL.teal,   zh: '醇類',   en: 'Alcohol',     ex: 'C2H5OH',      grpZh: '醇基 −OH',  grpEn: 'Group −OH' },
    { key: 'acid',  x: 490, cx: 600, w: 220, col: COL.coral,  zh: '有機酸', en: 'Organic Acid',ex: 'CH3COOH',     grpZh: '羧基 −COOH',grpEn: 'Group −COOH' },
    { key: 'ester', x: 720, cx: 830, w: 210, col: COL.green,  zh: '酯類',   en: 'Ester / Fat', ex: 'R−COO−R′',    grpZh: '酯基 −COO−',grpEn: 'Group −COO−' }
  ];

  /* ── 步驟 1：四大家族的組成元素與官能基 ── */
  function drawStep1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('1 第一把鑰匙：認出四大家族的「元素與官能基」！', '1 Key #1: Recognize Elements & Functional Groups!'));

    FAMS.forEach((f, idx) => {
      const a = ease(seg(u, 0.2 + idx * 0.45, 0.9 + idx * 0.45));
      if (a <= 0.02) return;
      O2.panel(c, f.x, 96, f.w, 364, { a, col: W5.rgba(f.col, 0.65) });
      T(c, a, L(f.zh, f.en), f.cx, 130, f.col, 24, 'center', false, f.w - 20);

      const bob = Math.sin(t * 2.4 + idx) * 3;
      O2.withA(c, a, () => {
        if (idx === 0) {
          O2.mol(c, O2.MOL.CH4, f.cx, 244 + bob, { scale: 36, atomScale: 0.72 });
        } else if (idx === 1) {
          O2.mol(c, O2.MOL.CH3OH, f.cx - 8, 244 + bob, { scale: 34, atomScale: 0.70, glowAtom: i => i === 1 || i === 2 ? COL.teal : null });
        } else if (idx === 2) {
          O2.mol(c, O2.MOL.HCOOH, f.cx - 8, 244 + bob, { scale: 34, atomScale: 0.70, glowAtom: i => i >= 1 ? COL.coral : null });
        } else {
          /* R-COO-R' 精簡球棒 */
          O2.bond(c, f.cx - 52, 250 + bob, f.cx - 12, 250 + bob, { lw: 4.5 });
          O2.bond(c, f.cx - 12, 250 + bob, f.cx - 12, 206 + bob, { order: 2, lw: 4, gap: 6, col: COL.yellow });
          O2.bond(c, f.cx - 12, 250 + bob, f.cx + 28, 250 + bob, { lw: 5, col: COL.green });
          O2.bond(c, f.cx + 28, 250 + bob, f.cx + 62, 250 + bob, { lw: 4.5 });
          O2.atom(c, f.cx - 52, 250 + bob, 'C', 14, {});
          O2.atom(c, f.cx - 12, 250 + bob, 'C', 17, { glow: COL.green });
          O2.atom(c, f.cx - 12, 206 + bob, 'O', 15, {});
          O2.atom(c, f.cx + 28, 250 + bob, 'O', 16, { glow: COL.green });
          O2.atom(c, f.cx + 62, 250 + bob, 'C', 14, {});
        }
        O2.fx(c, f.ex, f.cx, 344, COL.white, 20, 'center', 1, f.w - 24);
        P(c, 1, L(f.grpZh, f.grpEn), f.cx, 408, f.col, 20, 'center', false, f.w - 18);
      });
    });

    O2.caption(c, ease(seg(u, 2.8, 3.6)), L('烴只含 C、H；醇、有機酸、酯皆含 C、H、O，分別以 −OH、−COOH、−COO− 區分', 'Hydrocarbons have only C & H; alcohols (−OH), acids (−COOH) and esters (−COO−) contain C, H & O'));
  }

  /* ── 步驟 2：加水測試（誰互溶？誰浮在水面上？） ── */
  function drawStep2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.backdrop(c, { bench: 444 });
    O2.titlePill(c, k, L('2 第二把鑰匙：倒入水中 —— 烴與酯「難溶且上浮」，小分子醇與酸「易溶」！', '2 Key #2: Add Water — Hydrocarbons & Esters Float; Small Alcohols & Acids Dissolve!'));

    FAMS.forEach((f, idx) => {
      const a = ease(seg(u, 0.2 + idx * 0.4, 0.9 + idx * 0.4));
      if (a <= 0.02) return;
      const floats = (idx === 0 || idx === 3);
      T(c, a, L(f.zh, f.en), f.cx, 118, f.col, 24, 'center', false, f.w - 16);

      O2.beaker(c, f.cx, 356, 152, 186, {
        a, level: 0.58,
        oilH: floats ? 32 * ease(seg(u, 0.6 + idx * 0.3, 1.8 + idx * 0.3)) : 0,
        oilColTop: idx === 0 ? 'rgba(255,228,118,0.82)' : 'rgba(255,214,92,0.86)',
        oilCol: idx === 0 ? 'rgba(225,180,62,0.76)' : 'rgba(232,168,48,0.80)',
        inner: (cc, g) => {
          if (!floats) {
            /* 均勻互溶粒子在整杯水裡漫遊 */
            for (let m = 0; m < 6; m++) {
              const px = f.cx - 46 + (m % 3) * 46 + Math.sin(t * 2.2 + m + idx) * 6;
              const py = g.waterTop + 28 + Math.floor(m / 3) * 46;
              cc.fillStyle = W5.rgba(f.col, 0.85);
              cc.beginPath(); cc.arc(px, py, 5, 0, TAU); cc.fill();
            }
          }
        }
      });

      /* 酯類上方飄出果香波紋 */
      if (idx === 3) {
        c.save(); c.globalAlpha *= a;
        for (let m = 0; m < 3; m++) {
          const ph = (t * 0.6 + m / 3) % 1;
          c.strokeStyle = `rgba(51,204,153,${(1 - ph) * 0.75})`; c.lineWidth = 2.5;
          c.beginPath(); c.arc(f.cx, 166 - ph * 26, 14 + ph * 12, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
        }
        c.restore();
      }

      const tag = floats
        ? (idx === 3 ? L('難溶・上浮＋果香', 'Floats + Fruity') : L('難溶・浮在水上', 'Insoluble · Floats'))
        : L('小分子易溶於水', 'Soluble in Water');
      P(c, a, tag, f.cx, 404, floats ? COL.yellow : COL.teal, 19, 'center', false, f.w - 8);
    });

    O2.caption(c, ease(seg(u, 2.8, 3.6)), L('加水先分兩組：浮在水上分層的是「烴類」與「酯類」；均勻互溶的是小分子「醇類」與「有機酸」', 'Water splits them into two pairs: hydrocarbons & esters float; small alcohols & acids dissolve'));
  }

  /* ── 步驟 3：酸鹼性與導電性（唯獨有機酸變紅且微亮！） ── */
  function drawStep3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('3 第三把鑰匙：石蕊試紙與導電性 —— 只有「有機酸」呈酸性！', '3 Key #3: Litmus & Conductivity — ONLY Organic Acids Turn Red & Conduct!'));

    FAMS.forEach((f, idx) => {
      const a = ease(seg(u, 0.2 + idx * 0.4, 0.9 + idx * 0.4));
      if (a <= 0.02) return;
      const isAcid = idx === 2;
      O2.panel(c, f.x, 96, f.w, 364, { a, col: W5.rgba(isAcid ? COL.coral : 'rgba(246,243,234,0.28)', isAcid ? 0.85 : 0.35) });
      T(c, a, L(f.zh, f.en), f.cx, 130, f.col, 24, 'center', false, f.w - 20);

      /* 藍色石蕊試紙 */
      const redAmt = isAcid ? ease(seg(u, 1.4, 2.4)) : 0;
      O2.litmusTile(c, f.cx, 198, redAmt, idx === 1 || idx === 2, { a });
      T(c, a, isAcid ? L('藍石蕊 → 變紅！', 'Turns RED!') : L('石蕊不變色', 'No Colour Change'), f.cx, 240, isAcid ? COL.coral : COL.dim, 19, 'center', false, f.w - 20);

      /* 燈泡微亮 vs 不亮小圖示 */
      O2.withA(c, a, () => {
        const by = 314;
        if (isAcid) W5.glow(c, f.cx, by, 42 + Math.sin(t * 6) * 4, COL.yellow, 0.52);
        c.fillStyle = isAcid ? 'rgba(255,234,120,0.75)' : 'rgba(200,228,238,0.14)';
        c.strokeStyle = 'rgba(235,248,255,0.8)'; c.lineWidth = 2.2;
        c.beginPath(); c.arc(f.cx, by, 20, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = '#8b999c'; W5.rr(c, f.cx - 10, by + 18, 20, 10, 3); c.fill();
        T(c, 1, isAcid ? L('燈泡微亮（弱電解質）', 'Dim Glow (Weak)') : L('不亮（不導電）', 'Off (No Ions)'), f.cx, 366, isAcid ? COL.yellow : COL.dim, 18, 'center', false, f.w - 16);
      });

      P(c, a, isAcid ? L('弱酸性', 'Weak Acid') : L('中性', 'Neutral'), f.cx, 418, isAcid ? COL.coral : COL.teal, 21, 'center', false, f.w - 24);
    });

    O2.caption(c, ease(seg(u, 2.8, 3.6)), L('必考重點：醇類雖有 −OH 卻是「中性、不導電」；只有含 −COOH 的有機酸呈弱酸性！', 'Exam key: alcohols (−OH) are NEUTRAL and non-conducting; only organic acids (−COOH) are acidic!'));
  }

  /* ── 步驟 4：整課有機反應關係地圖 ── */
  function drawStep4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.titlePill(c, k, L('4 一張圖串起全課：常見有機物的來源與反應關係', '4 Full Lesson Map: Origins & Reactions of Organic Families'));

    /* 上排：石油／天然氣 →（物理分餾）→ 烴類 →（燃燒）→ CO2+H2O 或 CO+C */
    O2.panel(c, 36, 98, 888, 158, { a: k, col: 'rgba(255,224,102,0.5)' });
    O2.withA(c, k, () => {
      P(c, 1, L('石油・天然氣', 'Crude Oil & Gas'), 146, 176, COL.dim, 22, 'center', false, 190);
      W5.arrow(c, 246, 176, 366, 176, COL.teal, 4, 12);
      T(c, 1, L('分餾（沸點物理分離）', 'Distillation (Physical)'), 306, 144, COL.teal, 17);
      T(c, 1, L('產物皆混合物', 'All Mixtures'), 306, 206, COL.dim, 17);

      P(c, 1, L('烴類（只含 C, H）', 'Hydrocarbons (C, H)'), 482, 176, COL.yellow, 22, 'center', false, 226);

      W5.arrow(c, 602, 156, 704, 140, COL.teal, 3.5, 11);
      W5.arrow(c, 602, 196, 704, 212, COL.coral, 3.5, 11);
      P(c, 1, L('O₂ 足 → CO₂＋H₂O（藍焰）', 'Enough O₂ → CO₂+H₂O'), 810, 140, COL.teal, 18, 'center', false, 206);
      P(c, 1, L('O₂ 缺 → C＋劇毒 CO（黃焰）', 'Low O₂ → Soot + CO'), 810, 212, COL.coral, 18, 'center', false, 206);
    });

    /* 下排：醇類 ＋ 有機酸 ⇌（濃硫酸・熱水浴）酯類 ＋ 水（含油脂＝三酸甘油酯） */
    const aBot = ease(seg(u, 1.2, 2.1));
    O2.panel(c, 36, 274, 888, 186, { a: aBot, col: 'rgba(51,204,153,0.55)' });
    if (aBot > 0.02) {
      O2.withA(c, aBot, () => {
        P(c, 1, L('醇類 R′−OH（中性・75% 殺菌）', 'Alcohols R′−OH (Neutral)'), 214, 326, COL.teal, 20, 'center', false, 316);
        T(c, 1, '＋', 214, 366, COL.white, 24);
        P(c, 1, L('有機酸 R−COOH（弱酸・數總碳）', 'Acids R−COOH (Weak Acid)'), 214, 408, COL.coral, 20, 'center', false, 316);

        const pulse = 418 + Math.sin(t * 3.8) * 8;
        W5.arrow(c, 386, 360, 548, 360, COL.yellow, 5, 14);
        W5.arrow(c, 548, 382, 386, 382, COL.dim, 3, 10);
        T(c, 1, L('濃硫酸（催化＋脫水）', 'Conc. H₂SO₄'), 467, 330, COL.yellow, 18);
        T(c, 1, L('熱水浴加熱', 'Hot-Water Bath'), 467, 412, COL.green, 18);
        c.fillStyle = COL.yellow; c.beginPath(); c.arc(pulse + 50, 360, 5, 0, TAU); c.fill();

        P(c, 1, L('酯類 R−COO−R′ ＋ 水', 'Esters R−COO−R′ + H₂O'), 736, 332, COL.green, 22, 'center', false, 332);
        P(c, 1, L('含天然果香酯 & 油脂（三酸甘油酯）', 'Fruity Esters & Triglyceride Fats'), 736, 402, COL.yellow, 19, 'center', false, 344);
      });
    }

    O2.caption(c, ease(seg(u, 2.8, 3.6)), L('掌握「結構官能基 → 水溶性與酸鹼性 → 燃燒與酯化反應」，常見有機物一次融會貫通！', 'Master functional groups, solubility/acidity, combustion and esterification — all in one map!'));
  }

  function draw(c, s) {
    if (s.n !== 2) O2.backdrop(c);
    if (s.n === 1) drawStep1(c, s);
    else if (s.n === 2) drawStep2(c, s);
    else if (s.n === 3) drawStep3(c, s);
    else drawStep4(c, s);
  }

  W5.register('summary', { canvas: 'cvs-summary', steps: DUR, draw });
})();
