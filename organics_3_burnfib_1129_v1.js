/* ==================================================================
   organics_3_burnfib_1129_v1.js ｜ Tab 5-1：衣料纖維燃燒鑑識法（cvs-burnfib，960×540）
   四步：1 纖維素組（棉麻嫘縈） → 2 蛋白質組（蠶絲羊毛） → 3 合成纖維組（耐綸聚酯） → 4 鑑識三關鍵收束
   不使用手部動畫：以氣味分子擴散波紋與金屬鑷子夾壓灰燼呈現
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O3 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, TAU = Math.PI * 2;
  const L = O3.L, T = O3.T, P = O3.P, fin = O3.fin, withA = O3.withA;

  function drawBurnBench(c, s, stepIdx, cfg) {
    O3.backdrop(c, { bench: 448 });
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, stepIdx, 0, 0.4), cfg.title, cfg.col);

    /* 安全護目鏡標章 */
    O3.goggles(c, 84, 114, { s: 0.78, on: true, a: fin(s, stepIdx, 0.2, 0.4) });
    T(c, fin(s, stepIdx, 0.2, 0.4), L('護目鏡已戴', 'Goggles on'), 84, 148, COL.yellow, 17, 'center', false, 130);

    /* 酒精燈 */
    const lampX = 230, botY = 448;
    O3.lamp(c, lampX, botY, { s: 1.05, on: true, t, fh: 72 });
    T(c, 1, L('外焰加熱', 'Outer flame'), lampX, 465, COL.dim, 19, 'center', false, 140);

    /* 鑷子固定夾住布料右端，左端靠近外焰向內燃燒（不懸空脫離！） */
    const burnK = ease(seg(u, 0.6, 3.8));
    const rightEdge = 348, swY = 278;
    const remW = 92 * (1 - burnK * cfg.shrinkRatio);
    const swCx = rightEdge - remW / 2;
    const leftEdge = rightEdge - remW;
    O3.tweezers(c, rightEdge - 8, swY - 2, -0.26, 132, 5.5, 1);

    /* 布料燃燒狀態 */
    c.save();
    O3.swatch(c, swCx, swY, remW, 38 - (cfg.curl ? burnK * 10 : 0), cfg.swatchCol);

    if (burnK > 0.05 && burnK < 0.92) {
      O3.flame(c, leftEdge + 4, swY + 8, cfg.flameH, t, { seed: stepIdx * 2 });
    }
    if (burnK > 0.12) {
      O3.smoke(c, leftEdge + 4, swY - 12, t, {
        a: 0.78, col: cfg.smokeCol, h: 115, spread: 22, r: cfg.darkSmoke ? 10 : 8
      });
      /* 燒後邊緣殘留 */
      if (cfg.bead) {
        c.fillStyle = '#1d2226';
        [-9, 0, 9].forEach(dy => {
          c.beginPath(); c.arc(leftEdge + 2, swY + dy * 0.8, 6.5, 0, TAU); c.fill();
        });
        c.fillStyle = 'rgba(255,255,255,0.55)';
        c.beginPath(); c.arc(leftEdge, swY - 2, 2.2, 0, TAU); c.fill();
      } else {
        c.fillStyle = cfg.ashCol;
        c.beginPath(); c.ellipse(leftEdge + 2, swY, 8, 16, 0, 0, TAU); c.fill();
      }
    }
    c.restore();

    /* 氣味分子飄散波紋＋氣味檢測膠囊（不使用手部動畫） */
    const waftA = fin(s, stepIdx, 1.4, 0.5);
    if (waftA > 0.02) {
      O3.odorWaves(c, leftEdge + 12, swY - 26, 336, 152, t, COL.yellow, waftA);
      P(c, waftA, cfg.odorPill, 344, 114, COL.yellow, 20, 'center', false, 320);
    }

    /* 右側放大鏡：以金屬鑷子夾壓檢測冷卻後的灰燼／小球（不使用手部動畫） */
    const pinchK = ease(seg(u, 3.2, 5.6));
    const lx = 708, ly = 258, lr = 128;
    O3.loupe(c, lx, ly, lr, fin(s, stepIdx, 2.4, 0.5), cc => {
      cc.fillStyle = '#cfd7d4'; cc.fillRect(lx - lr, ly + 44, lr * 2, 90);
      if (cfg.bead) {
        /* 堅硬黑色小球：鑷子夾壓也不碎 */
        cc.fillStyle = '#1b2024';
        cc.beginPath(); cc.arc(lx, ly + 20, 25, 0, TAU); cc.fill();
        cc.fillStyle = 'rgba(255,255,255,0.6)';
        cc.beginPath(); cc.ellipse(lx - 8, ly + 10, 8, 4.5, -0.5, 0, TAU); cc.fill();
        const sq = Math.sin(pinchK * Math.PI);
        O3.tweezers(cc, lx, ly + 18, -Math.PI / 2, 112, 26 - sq * 1.5, 1);
        if (pinchK > 0.25) {
          cc.strokeStyle = COL.yellow; cc.lineWidth = 2.4;
          [-34, 34].forEach(dx => {
            cc.beginPath(); cc.moveTo(lx + dx, ly + 12); cc.lineTo(lx + dx * 1.25, ly + 4); cc.stroke();
          });
        }
      } else {
        /* 粉末／脆灰：鑷子一夾壓就碎散開 */
        const cr = pinchK;
        cc.fillStyle = cfg.ashCol;
        cc.beginPath();
        cc.ellipse(lx, ly + 40, 34 + 34 * cr, 24 * (1 - 0.72 * cr) + 4, 0, Math.PI, TAU);
        cc.fill();
        for (let q = 0; q < Math.round(28 * cr); q++) {
          const px = lx - 74 + ((q * 37) % 148);
          const py = ly + 32 + ((q * 13) % 12);
          cc.fillRect(px, py, 4, 4);
        }
        O3.tweezers(cc, lx, ly + 28, -Math.PI / 2, 112, lerp(28, 5, cr), 1);
      }
    }, { rim: cfg.col });

    P(c, fin(s, stepIdx, 3.4, 0.5), cfg.ashPill, 708, 426, cfg.col, 20, 'center', false, 440);
    O3.caption(c, fin(s, stepIdx, 4.8, 0.5), cfg.caption, COL.yellow);
  }

  function drawStep4(c, s) {
    const t = s.t;
    O3.titlePill(c, fin(s, 4, 0, 0.4), L('鑑識破案總整理：氣味 ＋ 燃燒狀態 ＋ 灰燼觸感！', 'Forensic Burn-Test Summary: Flame + Odor + Residue!'), COL.yellow);

    const cards = [
      {
        x: 38, col: COL.green,
        h: L('棉・麻・嫘縈', 'Cotton, Linen, Rayon'),
        tag: L('成分：纖維素', 'Cellulose'),
        r1: L('🔥 燃燒迅速・不捲縮', '🔥 Burns quickly'),
        r2: L('👃 氣味：燒紙味', '👃 Odor: Burning paper'),
        r3: L('🤏 灰燼：灰色易碎粉末', '🤏 Ash: Brittle gray powder')
      },
      {
        x: 344, col: COL.coral,
        h: L('蠶絲・羊毛', 'Silk & Wool'),
        tag: L('成分：蛋白質', 'Protein'),
        r1: L('🔥 燒得較慢・離火易熄', '🔥 Burns slowly, curls'),
        r2: L('👃 氣味：燒焦羽毛／頭髮味', '👃 Odor: Burnt feathers/hair'),
        r3: L('🤏 灰燼：黑褐脆球一捏就碎', '🤏 Ash: Crushable dark ash')
      },
      {
        x: 650, col: COL.teal,
        h: L('耐綸・聚酯纖維', 'Nylon & Polyester'),
        tag: L('石化合成聚合物', 'Petrochemical synthetic'),
        r1: L('🔥 先熔化捲縮・冒黑煙', '🔥 Melts & curls, dark smoke'),
        r2: L('👃 氣味：刺鼻塑膠化學味', '👃 Odor: Acrid plastic smell'),
        r3: L('🤏 殘留：堅硬黑色小球捏不碎', '🤏 Residue: Hard dark beads')
      }
    ];

    cards.forEach((cd, i) => {
      const a = fin(s, 4, 0.25 + i * 0.4, 0.45);
      const dy = Math.sin(t * 2.2 + i) * 2.5;
      O3.panel(c, cd.x, 102 + dy, 272, 356, { a, col: cd.col });
      P(c, a, cd.h, cd.x + 136, 136 + dy, cd.col, 22, 'center', false, 250);
      T(c, a, cd.tag, cd.x + 136, 182 + dy, COL.yellow, 19, 'center', false, 248);
      T(c, a, cd.r1,  cd.x + 22,  244 + dy, COL.white, 19, 'left', false, 232);
      T(c, a, cd.r2,  cd.x + 22,  304 + dy, COL.yellow, 19, 'left', false, 232);
      T(c, a, cd.r3,  cd.x + 22,  364 + dy, cd.col, 19, 'left', false, 232);
    });

    O3.caption(c, fin(s, 4, 2.8, 0.5), L('記住：聞實驗氣味一律「用手輕輕搧聞」，絕對不可把鼻子湊到火上猛吸！', 'Always waft gently with your hand to smell — never sniff directly above a flame!'), COL.green);
  }

  W5.register('burnfib', {
    canvas: 'cvs-burnfib',
    steps: [11, 11, 11, 11],
    draw(c, s) {
      if (s.n === 1) {
        drawBurnBench(c, s, 1, {
          title: L('植物纖維（棉、麻）＆ 再生纖維（嫘縈）：燒紙味＋灰色粉末', 'Plant & Regenerated Fibers (Cellulose): Paper Odor + Gray Powder'),
          col: COL.green, swatchCol: '#f2efe6', shrinkRatio: 0.65, curl: false, bead: false,
          flameH: 62, smokeCol: '#cfd6d2', darkSmoke: false, ashCol: '#8f9490',
          odorPill: L('👃 搧聞：燒紙味！', '👃 Waft: Burning paper!'),
          ashPill: L('灰色鬆散粉末・一捏就碎', 'Brittle gray powder · crumbles easily'),
          caption: L('棉、麻、嫘縈的成分都是「纖維素」（與紙相同），燃燒有燒紙味、灰燼一捏就碎！', 'Cotton, linen & rayon are all cellulose (like paper) — paper smell and powdery ash!')
        });
      } else if (s.n === 2) {
        drawBurnBench(c, s, 2, {
          title: L('動物纖維（蠶絲、羊毛）：燒焦羽毛味＋一捏就碎的黑灰', 'Animal Fibers (Silk & Wool): Burnt-Feather Odor + Crushable Ash'),
          col: COL.coral, swatchCol: '#e5d2b2', shrinkRatio: 0.42, curl: true, bead: false,
          flameH: 40, smokeCol: '#9e978e', darkSmoke: false, ashCol: '#382e27',
          odorPill: L('👃 搧聞：燒焦羽毛／頭髮味！', '👃 Waft: Burnt feathers / hair!'),
          ashPill: L('黑褐色鬆脆灰燼・一捏就碎', 'Dark brittle ash · crushes easily'),
          caption: L('蠶絲與羊毛的成分是「蛋白質」，跟頭髮一樣燒起來有燒焦羽毛味，灰燼一捏即碎！', 'Silk & wool are proteins — they smell like burnt hair/feathers and leave crushable ash!')
        });
      } else if (s.n === 3) {
        drawBurnBench(c, s, 3, {
          title: L('合成纖維（耐綸、聚酯）：末端熔化捲縮＋堅硬黑色小球！', 'Synthetic Fibers (Nylon & Polyester): Melts & Curls into Hard Beads!'),
          col: COL.teal, swatchCol: '#6faee0', shrinkRatio: 0.36, curl: true, bead: true,
          flameH: 34, smokeCol: '#323638', darkSmoke: true, ashCol: '#1b2024',
          odorPill: L('👃 搧聞：刺鼻塑膠味！', '👃 Waft: Acrid plastic smell!'),
          ashPill: L('凝結成堅硬黑色小球・捏不碎！', 'Hard dark beads · cannot be crushed!'),
          caption: L('合成纖維是石化熱塑性高分子，遇火先熔化捲縮，冷卻後結成捏不碎的堅硬黑色小球！', 'Thermoplastic synthetic fibers melt and curl away from fire, setting into hard dark beads!')
        });
      } else {
        O3.backdrop(c);
        drawStep4(c, s);
      }
    }
  });
})();
