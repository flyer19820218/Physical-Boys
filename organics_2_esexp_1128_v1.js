/* ==================================================================
   organics_2_esexp_1128_v1.js ｜ 酯化實驗關鍵：熱水浴、冷水油水分層與搧聞（cvs-esexp，960×540）
   四步：1 加藥與滴濃硫酸 → 2 熱水浴安全加熱 → 3 沿玻棒倒入冷水 → 4 用手搧聞果香
   手部動畫暫不畫（老師要求），之後再補。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O2 === 'undefined') return;

  const COL = W5.COL, TAU = Math.PI * 2;
  const clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp, seg = W5.seg, hash = W5.hash;
  const L = O2.L, T = O2.T, P = O2.P;
  const DUR = [10, 10, 10, 10];

  /* ── 細長接收試管（下層水＋上層酯層），回傳 {topY,botY,wTop}，a≈0 也回傳幾何 ── */
  function slimTube(c, cx, topY, len, r, o) {
    const bot = topY + len;
    const lv = o.level == null ? 0.46 : o.level;
    const wTop = bot - 3 - (o.waterH != null ? o.waterH : (len - 6) * lv);
    const geo = { x0: cx - r, x1: cx + r, topY, botY: bot, wTop };
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return geo;
    const path = () => {
      c.beginPath();
      c.moveTo(cx - r, topY); c.lineTo(cx - r, bot - r);
      c.arc(cx, bot - r, r, Math.PI, 0, true);
      c.lineTo(cx + r, topY);
    };
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(185,225,240,0.08)';
    path(); c.closePath(); c.fill();
    c.save(); path(); c.closePath(); c.clip();
    const lg = c.createLinearGradient(0, wTop, 0, bot);
    lg.addColorStop(0, 'rgba(75,165,235,0.42)'); lg.addColorStop(1, 'rgba(42,118,192,0.58)');
    c.fillStyle = lg; c.fillRect(cx - r, wTop, r * 2, bot - wTop + 2);
    const oh = o.oilH || 0;
    if (oh > 0.5) {
      const og = c.createLinearGradient(0, wTop - oh, 0, wTop);
      og.addColorStop(0, 'rgba(255,226,112,0.88)'); og.addColorStop(1, 'rgba(230,180,68,0.80)');
      c.fillStyle = og; c.fillRect(cx - r, wTop - oh, r * 2, oh);
      c.fillStyle = 'rgba(255,248,210,0.75)'; c.fillRect(cx - r, wTop - oh, r * 2, 2);
      c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(cx - r, wTop - 1, r * 2, 1.8);
    } else {
      c.fillStyle = 'rgba(215,242,255,0.68)'; c.fillRect(cx - r, wTop, r * 2, 2.2);
    }
    if (o.inner) o.inner(c, { wTop: wTop - oh, waterTop: wTop, botY: bot - 3, cx });
    c.restore();
    c.strokeStyle = 'rgba(225,244,252,0.88)'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.lineCap = 'round';
    path(); c.stroke();
    c.strokeStyle = 'rgba(225,248,255,0.82)'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(cx, topY, r, r * 0.24, 0, 0, TAU); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.22)';
    W5.rr(c, cx - r + 4, topY + 10, 3, len - r - 20, 1.5); c.fill();
    c.restore();
    return geo;
  }

  /* ── 步驟 1：護目鏡＋加乙酸與戊醇＋滴入濃硫酸 ── */
  function drawStep1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.backdrop(c, { bench: 442 });
    O2.titlePill(c, k, L('1 戴好護目鏡：試管加入乙酸與戊醇，再滴入數滴濃硫酸', '1 Wear Goggles: Mix Acetic Acid & Pentanol, Add Drops of Conc. H₂SO₄'));

    /* 左上護目鏡安全標章 */
    O2.panel(c, 36, 98, 228, 92, { a: k, col: 'rgba(51,204,153,0.55)' });
    O2.goggles(c, 98, 146, 0.72, k);
    T(c, k, L('佩戴護目鏡', 'Goggles On'), 194, 146, COL.green, 20, 'center', false, 126);

    /* 試管架與直立試管 */
    const tx = 368, ty = 248;
    c.save(); c.globalAlpha *= k;
    c.fillStyle = '#5c432c'; c.strokeStyle = O2.INK; c.lineWidth = 2;
    W5.rr(c, tx - 72, 424, 144, 18, 5); c.fill(); c.stroke();
    W5.rr(c, tx - 62, 314, 12, 110, 3); c.fill(); c.stroke();
    W5.rr(c, tx + 50, 314, 12, 110, 3); c.fill(); c.stroke();
    W5.rr(c, tx - 70, 310, 140, 12, 4); c.fill(); c.stroke();
    c.restore();

    const fillLv = lerp(0.42, 0.56, ease(seg(u, 1.0, 3.2)));
    O2.testTube(c, tx, ty, 0, 174, 18, {
      a: k, fill: fillLv, col: 'rgba(245,228,162,0.58)'
    });

    /* 滴管滴入濃硫酸（老師要求不畫手） */
    const dropAct = seg(u, 0.6, 3.6);
    const sq = Math.sin(dropAct * Math.PI * 3) > 0 ? Math.sin(dropAct * Math.PI * 3) * 0.7 : 0;
    O2.dropper(c, tx, ty - 18, sq, 0.72 - 0.25 * dropAct, 'rgba(255,232,120,0.82)', k);

    /* 落下的濃硫酸液滴 */
    if (u > 0.8 && u < 3.5) {
      const dy = lerp(ty - 14, ty + 88, ((u - 0.8) * 1.4) % 1);
      c.fillStyle = COL.yellow;
      c.beginPath(); c.arc(tx, dy, 4.2, 0, TAU); c.fill();
    }

    /* 右側說明卡 */
    const aR = ease(seg(u, 1.4, 2.3));
    O2.panel(c, 524, 118, 400, 296, { a: aR, col: 'rgba(255,224,102,0.55)' });
    if (aR > 0.02) {
      T(c, aR, L('試管內的三種藥品', 'Three Reagents in the Tube'), 724, 154, COL.yellow, 23, 'center', false, 368);
      T(c, aR, L('① 乙酸（冰醋酸）2 mL', '① Glacial acetic acid (2 mL)'), 548, 204, COL.coral, 20, 'left', false, 356);
      T(c, aR, L('② 戊醇 2 mL（提供醇基）', '② Pentanol (2 mL)'), 548, 246, COL.teal, 20, 'left', false, 356);
      T(c, aR, L('③ 濃硫酸數滴（強腐蝕・放熱！）', '③ Drops of conc. H₂SO₄ (corrosive!)'), 548, 288, COL.yellow, 20, 'left', false, 356);
      P(c, ease(seg(u, 2.6, 3.4)), L('輕搖混合均勻，準備隔水加熱', 'Swirl Gently Before Water Bath'), 724, 362, COL.green, 20, 'center', false, 368);
    }

    O2.caption(c, ease(seg(u, 3.8, 4.6)), L('濃硫酸具強烈脫水性與腐蝕性，操作時必須佩戴護目鏡並小心逐滴加入', 'Concentrated H₂SO₄ is strongly corrosive — wear safety goggles and add it drop by drop'));
  }

  /* ── 步驟 2：熱水浴（65～75°C）安全均勻加熱 ── */
  function drawStep2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.backdrop(c, { bench: 442 });
    O2.titlePill(c, k, L('2 為什麼一定要用「熱水浴（隔水加熱）」？', '2 Why Must We Heat in a Hot-Water Bath?'));

    const bkX = 286, bkBot = 442;
    /* 熱水燒杯＋試管浸在熱水中反應 */
    O2.beaker(c, bkX, bkBot, 150, 216, {
      a: k, level: 0.72, colTop: 'rgba(255,158,92,0.38)', col: 'rgba(225,108,62,0.48)',
      inner: (cc, g) => {
        /* 熱水上升小氣泡 */
        cc.strokeStyle = 'rgba(255,238,210,0.68)'; cc.lineWidth = 1.6;
        for (let i = 0; i < 8; i++) {
          const ph = (t * 0.7 + i / 8) % 1;
          const bx = bkX - 52 + hash(i * 11) * 104;
          const by = g.botY - 8 - ph * 130;
          cc.beginPath(); cc.arc(bx, by, 2.5 + (i % 2), 0, TAU); cc.stroke();
        }
      }
    });

    /* 斜靠在燒杯內的反應試管 */
    O2.testTube(c, bkX + 22, 174, 0.16, 224, 12, {
      a: k, fill: 0.48, col: 'rgba(255,226,118,0.72)', bubbles: true, t
    });

    /* 水面輕柔水蒸氣 */
    c.save(); c.globalAlpha *= k * 0.55; c.strokeStyle = '#dceef5'; c.lineWidth = 2.5; c.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const sy = 216 - ((t * 24 + i * 15) % 36);
      c.beginPath(); c.moveTo(bkX - 36 + i * 32, sy + 18); c.quadraticCurveTo(bkX - 28 + i * 32, sy + 9, bkX - 36 + i * 32, sy); c.stroke();
    }
    c.restore();
    P(c, k, L('✔ 熱水浴（約 65～75°C）', '✔ Hot-Water Bath (65–75°C)'), bkX, 132, COL.green, 21, 'center', false, 290);

    /* 右側對比警告卡：禁止直接用酒精燈／本生燈明火燒試管！ */
    const aR = ease(seg(u, 1.2, 2.1));
    O2.panel(c, 492, 108, 432, 316, { a: aR, col: 'rgba(255,128,64,0.6)' });
    if (aR > 0.02) {
      T(c, aR, L('✘ 嚴禁直接用火焰燒試管！', '✘ NEVER Heat Over an Open Flame!'), 708, 146, COL.red, 23, 'center', false, 398);

      /* 被畫禁止斜線的火焰圖示 */
      O2.withA(c, aR, () => {
        const fx = 574, fy = 236;
        c.fillStyle = '#ff9838';
        c.beginPath(); c.moveTo(fx - 14, fy + 22); c.quadraticCurveTo(fx, fy - 28, fx + 14, fy + 22); c.fill();
        c.strokeStyle = COL.red; c.lineWidth = 4.5;
        c.beginPath(); c.arc(fx, fy, 34, 0, TAU); c.stroke();
        c.beginPath(); c.moveTo(fx - 24, fy - 24); c.lineTo(fx + 24, fy + 24); c.stroke();

        T(c, 1, L('原因 ①：醇與酯皆「易揮發、易燃」', '① Alcohols & esters are flammable'), 626, 214, COL.yellow, 19, 'left', false, 284);
        T(c, 1, L('　　　　遇明火極易起火燃燒！', '   Vapours can catch fire!'), 626, 246, COL.coral, 19, 'left', false, 284);
        T(c, 1, L('原因 ②：隔水加熱受熱均勻、溫和', '② Water bath heats gently & evenly'), 626, 294, COL.green, 19, 'left', false, 284);
        P(c, ease(seg(u, 2.4, 3.2)), L('加快反應速率又兼顧安全', 'Speeds Reaction Safely'), 708, 376, COL.green, 20, 'center', false, 360);
      });
    }

    O2.caption(c, ease(seg(u, 3.6, 4.4)), L('有機溶劑（醇類、酯類）沸點低且易燃，採用「熱水浴」可避免起火並均勻加熱', 'Alcohols and esters are volatile and flammable — a hot-water bath heats evenly without fire risk'));
  }

  /* ── 步驟 3：在反應後的試管中，沿玻璃棒倒入冷水 → 水沉在下層、乙酸戊酯浮在上層 ── */
  function drawStep3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.backdrop(c, { bench: 442 });
    O2.titlePill(c, k, L('3 沿玻璃棒倒入冷水：酯類難溶於水、密度比水小 → 浮在上層', '3 Pour Cold Water Down a Glass Rod: Ester Floats on Top!'));

    const bkX = 336, bkBot = 442, tubeR = 22, tubeLen = 252;
    const appP = seg(u, 0.20, 0.80);
    const pourP = seg(u, 0.80, 3.40);
    const settle = ease(seg(u, 3.0, 4.0));
    const waterH = 130 * ease(pourP);              /* 下層水越倒越高 */
    const oilH = lerp(70, 34, settle);             /* 反應液：酸溶入水後只剩上層酯 */

    const bk = slimTube(c, bkX, bkBot - tubeLen, tubeLen, tubeR, {
      a: k, waterH, oilH,
      inner: (cc, g) => {
        if (pourP > 0.02 && pourP < 0.98) {
          for (let i = 0; i < 6; i++) {
            const ph = (t * 1.35 + i / 6) % 1;
            const dx = bkX + 4 + (hash(i * 9) - 0.5) * 14;
            const dy = g.wTop + (1 - ph) * 46;
            cc.fillStyle = 'rgba(150,215,255,0.9)';
            cc.beginPath(); cc.arc(dx, dy, 3.2 - ph * 0.8, 0, TAU); cc.fill();
          }
        }
      }
    });
    const liqTop = bk.wTop - oilH;                 /* 試管內液體最上緣 */

    /* 玻璃棒斜靠在試管內；左上方的冷水杯順時針傾倒，杯嘴緊貼玻棒 */
    const rod = { tx: bkX - 18, ty: 150, bx: bkX + 12, by: bkBot - 20 };
    const vesA = 1 - ease(seg(u, 3.65, 4.30));
    if (vesA > 0.02) {
      O2.pourAlongRod(c, {
        rod, uLip: 0.14, kind: 'beaker', R: 26, H: 84,
        fill0: 0.78, fill1: 0.0,
        approachP: appP, pourP, a: vesA,
        from: { x: 150, y: 196, ang: 0.2 },
        colTop: 'rgba(150,215,255,0.9)', col: 'rgba(70,148,214,0.85)',
        meniscusCol: 'rgba(205,240,255,0.6)',
        surfY: liqTop + 2, t
      });
      P(c, vesA, L('冷水', 'Cold Water'), 110, 300, COL.teal, 20, 'center', false, 150);
    } else {
      O2.glassRod(c, rod.tx, rod.ty, rod.bx, rod.by, { a: k });
    }
    P(c, k * (1 - ease(seg(u, 2.2, 2.8))), L('試管：反應後混合液', 'Tube: Reaction Mixture'), 214, 420, COL.yellow, 18, 'center', false, 190);

    /* 右側雙層解析標示 */
    const aLab = ease(seg(u, 2.2, 3.1));
    if (aLab > 0.02) {
      const oilY = bk.wTop - oilH / 2;
      const watY = (bk.wTop + bkBot) / 2;
      c.save(); c.globalAlpha *= aLab;
      W5.arrow(c, 504, oilY, bkX + tubeR + 8, oilY, COL.yellow, 3.5, 11);
      W5.arrow(c, 504, watY, bkX + tubeR + 8, watY, COL.teal, 3.5, 11);
      c.restore();

      P(c, aLab, L('上層：乙酸戊酯（油狀・香蕉果香）', 'Top: Pentyl Acetate (Oily · Fruity)'), 720, oilY, COL.yellow, 20, 'center', false, 404);
      P(c, aLab, L('下層：水（溶掉未反應的酸與硫酸）', 'Bottom: Water (Dissolves Leftover Acid)'), 720, watY, COL.teal, 20, 'center', false, 404);
      P(c, ease(seg(u, 3.2, 4.0)), L('加水目的：分離出上層酯，果香不被酸味蓋住！', 'Water Separates Ester So Aroma Stands Out!'), 720, 156, COL.green, 19, 'center', false, 408);
    }

    O2.caption(c, ease(seg(u, 4.0, 4.8)), L('在反應後的試管中倒入冷水：酸與硫酸溶入下層水中，難溶且比水輕的「酯類」浮在上層形成油狀層', 'Cold water added to the tube: leftover acid dissolves below while the insoluble, lighter ester floats on top'));
  }

  /* ── 步驟 4：在杯口輕輕搧聞果香 ── */
  function drawStep4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    O2.backdrop(c, { bench: 442 });
    O2.titlePill(c, k, L('4 聞化學藥品氣味的標準動作：用手在管口輕輕「搧聞」！', '4 Safe Lab Technique: Gently Waft the Scent Toward You!'));

    const bkX = 316, bkBot = 442;
    const bk = slimTube(c, bkX, bkBot - 252, 252, 22, { a: k, level: 0.46, oilH: 34 });

    /* 金黃色果香分子波紋由酯層往右上方飄送 */
    c.save(); c.globalAlpha *= k;
    for (let i = 0; i < 6; i++) {
      const ph = (t * 0.55 + i / 6) % 1;
      const wx = lerp(bkX - 6, bkX + 158, ph);
      const wy = lerp(bk.topY - 2, 118, ph) + Math.sin(ph * 8 + i) * 10;
      c.strokeStyle = `rgba(255,224,102,${(1 - ph) * 0.78})`;
      c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(wx - 14, wy + 4); c.quadraticCurveTo(wx, wy - 7, wx + 14, wy + 4);
      c.stroke();
    }
    c.restore();

    /* 杯口上方大字「搧聞」＋左右來回的搧動箭頭（手部動畫之後再補） */
    const sweep = Math.sin(t * 4.2);
    const my = bk.topY - 30;
    P(c, k, L('搧聞', 'Waft'), bkX, bk.topY - 72, COL.yellow, 40, 'center', false, 200);
    c.save(); c.globalAlpha *= k * clamp01(0.25 + 0.75 * Math.max(0, sweep));
    W5.arrow(c, bkX - 70, my, bkX + 70, my, COL.green, 5, 14);
    c.restore();
    c.save(); c.globalAlpha *= k * clamp01(0.25 + 0.75 * Math.max(0, -sweep));
    W5.arrow(c, bkX + 70, my + 22, bkX - 70, my + 22, COL.green, 5, 14);
    c.restore();

    /* 右側正確聞味規範卡 */
    const aR = ease(seg(u, 0.8, 1.7));
    O2.panel(c, 524, 116, 400, 304, { a: aR, col: 'rgba(51,204,153,0.6)' });
    if (aR > 0.02) {
      T(c, aR, L('實驗室聞氣味安全守則', 'Lab Smelling Safety Rule'), 724, 152, COL.green, 23, 'center', false, 368);
      T(c, aR, L('✔ 手掌在容器口上方輕輕往鼻子搧', '✔ Wave hand gently above rim'), 548, 206, COL.green, 20, 'left', false, 358);
      T(c, aR, L('✔ 吸入極少量稀釋蒸氣即可辨識香蕉香', '✔ Inhale only a trace of banana scent'), 548, 248, COL.yellow, 20, 'left', false, 358);
      T(c, aR, L('✘ 嚴禁把鼻子直接湊到杯口猛吸！', '✘ NEVER sniff directly at the mouth!'), 548, 296, COL.red, 20, 'left', false, 358);
      P(c, ease(seg(u, 2.0, 2.8)), L('避免高濃度有機蒸氣或酸霧嗆傷呼吸道', 'Prevents Inhaling Concentrated Fumes'), 724, 368, COL.teal, 19, 'center', false, 372);
    }

    O2.caption(c, ease(seg(u, 3.2, 4.0)), L('用手在管口輕輕搧聞，立刻能聞到上層乙酸戊酯散發出的濃郁香蕉果香！', 'Gently wafting brings the unmistakable banana aroma of pentyl acetate floating on top!'));
  }

  function draw(c, s) {
    if (s.n === 1) drawStep1(c, s);
    else if (s.n === 2) drawStep2(c, s);
    else if (s.n === 3) drawStep3(c, s);
    else drawStep4(c, s);
  }

  W5.register('esexp', { canvas: 'cvs-esexp', steps: DUR, draw });
})();
