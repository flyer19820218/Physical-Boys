/* ==================================================================
   organics_3_lab_slime_1129_v1.js ｜ Tab 1 動手做：自己做史萊姆——小分子牽起手
   嚴格遵守 AGENTS 3.5 版面與 3.2 官方 3D 手部姿勢庫（grip_side）
   流程：1 擠入白膠 → 2 沿玻棒倒硼砂水 → 3 先猜猜看 → 4 用玻棒攪拌 → 5 雙手慢拉與快拉測試
   ================================================================== */
(function () {
  'use strict';
  if (typeof O3Lab === 'undefined' || typeof O3 === 'undefined') return;
  const T = O3Lab.T, COL = O3Lab.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, TAU = Math.PI * 2;
  const CH_COLS = ['#ffe066', '#4dd2ff', '#ff8040', '#33cc99', '#f472b6', '#c4b5fd'];

  function init() {
    const S = {
      phase: 0, /* 0:初始, 1:已倒白膠, 2:已倒硼砂待猜測, 3:已猜待攪拌, 4:已成史萊姆, 5:已拉完 */
      lv: 0, pourGlue: 0, boraxAdded: 0, appBorax: 0, pourBoraxP: 0, pourBoraxA: 0, rodIn: 0,
      guess: '', stirK: 0, linkK: 0, pullMode: '', pullK: 0, snapped: false,
      tt: 0, seq: O3Lab.Seq()
    };
    S.reset = () => {
      const n = init();
      Object.keys(n).forEach(k => { if (k !== 'reset') S[k] = n[k]; });
    };
    return S;
  }

  function doStep(S, act) {
    if (S.seq.busy) return;
    if (act === 'glue' && S.phase === 0) {
      S.seq.run([
        { d: 1.8, u: p => { S.pourGlue = Math.sin(p * Math.PI); S.lv = ease(p); }, e: () => { S.pourGlue = 0; S.lv = 1; S.phase = 1; } }
      ]);
    } else if (act === 'borax' && S.phase === 1) {
      S.seq.run([
        { d: 0.45, u: p => { S.rodIn = ease(p); S.pourBoraxA = ease(p); S.appBorax = ease(p); } },
        { d: 1.75, u: p => { S.pourBoraxP = ease(p); S.boraxAdded = ease(p); } },
        { d: 0.35, u: p => { S.pourBoraxA = 1 - ease(p); }, e: () => { S.pourBoraxA = 0; S.pourBoraxP = 1; S.boraxAdded = 1; S.phase = 2; } }
      ]);
    } else if (act.startsWith('guess:') && S.phase === 2) {
      S.guess = act.slice(6);
      S.phase = 3;
    } else if (act === 'stir' && S.phase === 3) {
      S.seq.run([
        { d: 2.6, u: p => { S.stirK = Math.sin(p * Math.PI); S.linkK = ease(p); }, e: () => { S.stirK = 0; S.linkK = 1; S.rodIn = 0; S.phase = 4; } }
      ]);
    } else if (act === 'slow' && S.phase >= 4) {
      S.pullMode = 'slow'; S.snapped = false;
      S.seq.run([
        { d: 2.2, u: p => { S.pullK = ease(p) * 0.92; }, e: () => { S.phase = 5; } }
      ]);
    } else if (act === 'fast' && S.phase >= 4) {
      S.pullMode = 'fast'; S.snapped = false;
      S.seq.run([
        { d: 0.45, u: p => { S.pullK = p * 0.85; if (p > 0.68) S.snapped = true; }, e: () => { S.snapped = true; S.phase = 5; } }
      ]);
    }
  }

  const lab = O3Lab.make({
    key: 'slime',
    tab: 'tab1',
    titleZh: '🧪 動手做：自己做史萊姆——把長鏈分子「搭橋」連起來',
    titleEn: '🧪 Hands-On Lab: Make Slime — Cross-Linking Polymer Chains',
    subZh: '依序擠入白膠、沿玻棒倒入硼砂水、預測並攪拌，再測試「慢拉」與「猛拉」的差異！',
    subEn: 'Squeeze in white glue, pour borax down the glass rod, predict, stir, then test slow vs fast pulling!',
    tipZh: '💡 觀察右側放大鏡：注意加硼砂攪拌前後，聚乙烯醇（PVA）長鏈分子的運動變化。玩完史萊姆務必洗手！',
    tipEn: '💡 Watch the magnifier on the right: see how borax bridges lock the sliding PVA chains into an elastic network.',
    init,
    controls(S) {
      if (S.phase === 2) {
        return [{
          kind: 'buttons',
          items: [
            { id: 'g_slime', cls: 'teal', zh: '🤔 我猜：變成有彈性可拉長的一團', en: '🤔 Predict: Stretchy elastic lump', on: () => doStep(S, 'guess:slime') },
            { id: 'g_water', zh: '🤔 我猜：變得更稀像水一樣', en: '🤔 Predict: Runnier like water', on: () => doStep(S, 'guess:water') },
            { id: 'g_rock',  zh: '🤔 我猜：變成硬邦邦的石頭', en: '🤔 Predict: Hard solid rock', on: () => doStep(S, 'guess:rock') }
          ]
        }];
      }
      return [{
        kind: 'buttons',
        items: [
          { id: 'glue',  zh: '1 擠入白膠', en: '1 Squeeze glue', active: () => S.phase === 0, disabled: () => S.seq.busy || S.phase > 0, on: () => doStep(S, 'glue') },
          { id: 'borax', zh: '2 沿玻棒倒硼砂水', en: '2 Add borax', active: () => S.phase === 1, disabled: () => S.seq.busy || S.phase !== 1, on: () => doStep(S, 'borax') },
          { id: 'stir',  zh: '3 玻棒攪拌', en: '3 Stir hard', active: () => S.phase === 3, disabled: () => S.seq.busy || S.phase !== 3, on: () => doStep(S, 'stir') },
          { id: 'slow',  zh: '4 慢慢拉開測試', en: '4 Pull slowly', active: () => S.pullMode === 'slow' && S.phase >= 4, disabled: () => S.seq.busy || S.phase < 4, on: () => doStep(S, 'slow') },
          { id: 'fast',  zh: '5 用力快拉測試', en: '5 Yank fast', active: () => S.pullMode === 'fast' && S.phase >= 4, disabled: () => S.seq.busy || S.phase < 4, on: () => doStep(S, 'fast') },
          { id: 'reset', zh: '↺ 重來', en: '↺ Reset', disabled: () => S.seq.busy, on: () => S.reset() }
        ]
      }];
    },
    step(S, dt) {
      S.tt += dt;
      const mv = S.seq.step(dt);
      return mv || S.lv > 0;
    },
    result(S) {
      if (S.phase === 0) {
        return `<div><span class="lw-c">${T('步驟 1：', 'Step 1: ')}</span>${T('請按下方「1 擠入白膠」，觀察白膠裡長鏈聚合物分子的排列。', 'Tap "1 Squeeze glue" below to pour white glue (PVA) into the beaker.')}</div>`;
      }
      if (S.phase === 1) {
        return `<div><span class="lw-y">${T('觀察：', 'Observation: ')}</span>${T('白膠稠稠的仍會流動——放大鏡裡長長的分子鏈彼此自由滑動。接著按「2 沿玻棒倒硼砂水」！', 'White glue flows slowly because its long PVA chains slide freely. Now tap "2 Add borax"!')}</div>`;
      }
      if (S.phase === 2) {
        return `<div class="lw-big lw-y">${T('👇 攪拌前先在下方按鈕猜猜看：白膠加硼砂水攪拌後會變成怎樣？', '👇 Predict below before stirring: what will white glue + borax turn into?')}</div>`;
      }
      if (S.phase === 3) {
        return `<div><span class="lw-c">${T('已記錄你的預測！', 'Prediction locked in! ')}</span>${T('現在請按「3 玻棒攪拌」揭曉結果。', 'Now tap "3 Stir hard" to see what happens!')}</div>`;
      }
      const judge = S.guess === 'slime'
        ? `<span class="lw-ok">${T('✔ 你猜對了！', '✔ Spot on!')}</span> `
        : `<span class="lw-bad">${T('✘ 跟預測不同喔！', '✘ Surprise!')}</span> `;
      if (S.phase === 4 && !S.pullMode) {
        return `<div>${judge}${T('硼砂在長鏈分子之間<b>搭橋連成網狀</b>，變成有彈性的<b>史萊姆</b>！請試試「4 慢慢拉開測試」與「5 用力快拉測試」。', 'Borax <b>bridges the chains into a 3D net</b>, creating stretchy <b>slime</b>! Try pulling slowly vs yanking fast.')}</div>`;
      }
      if (S.pullMode === 'slow') {
        return `<div><span class="lw-ok">${T('慢慢拉：', 'Pulled slowly: ')}</span>${T('分子網有時間順著拉力伸展滑移，史萊姆<b>越拉越長</b>不斷裂！再試試「5 用力快拉測試」。', 'The cross-linked net has time to uncoil — the slime <b>stretches long</b>! Try "5 Yank fast" too.')}</div>`;
      }
      return `<div><span class="lw-bad">${T('用力快拉：', 'Yanked fast: ')}</span>${T('拉力瞬間超過交聯橋負荷，來不及滑移就<b>啪一聲斷成兩截</b>！', 'Sudden force overwhelms the cross-link bridges before chains can slide — it <b>snaps cleanly</b>!')}</div>`;
    },
    draw(c, S) {
      O3.backdrop(c, { bench: 454 });
      const t = S.tt, cx = 256, botY = 454;

      O3.titlePill(c, 1, T('史萊姆交聯實驗台：白膠（PVA 長鏈）＋ 硼砂水（搭橋劑）', 'Slime Cross-Linking Bench: PVA Chains + Borax Bridges'), COL.yellow);

      /* 若正在拉史萊姆（phase >= 4 且選了 pullMode）在上方以拉力夾具展示拉伸／斷裂（不使用手部動畫） */
      if (S.phase >= 4 && S.pullMode) {
        const py = 204, span = 132 + S.pullK * 190;
        const xl = cx - span / 2 + 12, xr = cx + span / 2 + 12, mid = (xl + xr) / 2;
        const pCol = S.pullMode === 'slow' ? COL.green : COL.coral;
        c.save();
        c.fillStyle = '#62db9c'; c.strokeStyle = '#194d35'; c.lineWidth = 2.6;
        if (!S.snapped) {
          const th = Math.max(8, 32 - S.pullK * 20), sag = S.pullK * 16;
          c.beginPath();
          c.moveTo(xl, py - 16); c.quadraticCurveTo(mid, py - th / 2 + sag, xr, py - 16);
          c.lineTo(xr, py + 16); c.quadraticCurveTo(mid, py + th / 2 + sag, xl, py + 16);
          c.closePath(); c.fill(); c.stroke();
        } else {
          [[xl, 1], [xr, -1]].forEach(([x, dir]) => {
            c.beginPath();
            c.moveTo(x, py - 16);
            c.quadraticCurveTo(x + dir * 40, py - 4, x + dir * 26, py + 36);
            c.lineTo(x, py + 16); c.closePath(); c.fill(); c.stroke();
          });
          O3.T(c, 1, T('啪！斷掉', 'SNAP!'), mid, py + 4, COL.coral, 23, 'center', false, 140);
        }
        c.restore();
        O3.pullClamp(c, xl, py, -1, pCol, { h: 36, arrowLen: 38 });
        O3.pullClamp(c, xr, py, +1, pCol, { h: 36, arrowLen: 38 });
      }

      /* 實驗燒杯 */
      const inJar = !(S.phase >= 4 && S.pullMode);
      O3.beaker(c, cx, botY, 160, 152, {
        level: inJar && S.linkK < 0.7 ? 0.56 * S.lv : 0,
        liq: 'rgba(244,243,236,0.92)',
        wob: 2.5, phase: t * 4
      });
      if (inJar && S.linkK >= 0.4) {
        c.save(); c.globalAlpha = clamp01((S.linkK - 0.4) / 0.6);
        c.fillStyle = '#62db9c'; c.strokeStyle = '#194d35'; c.lineWidth = 2.5;
        c.beginPath(); c.ellipse(cx + Math.sin(t * 7) * 5 * S.stirK, botY - 36, 56, 32 + Math.sin(t * 3) * 3, 0, 0, TAU);
        c.fill(); c.stroke(); c.restore();
      }
      O3.T(c, 1, T('反應燒杯', 'Reaction beaker'), cx, 488, COL.white, 19, 'center', false, 180);

      /* 擠白膠動畫 */
      if (S.pourGlue > 0.02) {
        c.strokeStyle = '#f6f5ee'; c.lineWidth = 8; c.lineCap = 'round';
        c.beginPath(); c.moveTo(cx, 208); c.lineTo(cx, botY - 82 * S.lv); c.stroke();
        c.fillStyle = '#f2f0e6'; c.strokeStyle = O3.INK; c.lineWidth = 2;
        W5.rr(c, cx - 24, 128, 48, 72, 10); c.fill(); c.stroke();
      }

      /* 玻棒與沿玻棒順時針傾倒硼砂水（AGENTS 3.2 面積守恆水平液面＋尖脣緊貼玻棒 P＋順玻棒引流） */
      if (S.rodIn > 0.02) {
        const rod = { tx: cx - 58, ty: 170, bx: cx + 26, by: botY - 18 };
        if (S.pourBoraxA > 0.02) {
          O3.pourAlongRod(c, {
            rod, uLip: 0.16, kind: 'beaker', R: 28, H: 80,
            fill0: 0.50, fill1: 0.0,
            approachP: S.appBorax, pourP: S.pourBoraxP, a: S.pourBoraxA,
            from: { x: 146, y: 186, ang: 0.2 },
            colTop: 'rgba(130,225,255,0.88)', col: 'rgba(77,195,245,0.82)',
            meniscusCol: 'rgba(225,250,255,0.65)',
            surfY: botY - 82, t
          });
          O3.P(c, S.pourBoraxA, T('硼砂水溶液', 'Borax solution'), 118, 272, COL.teal, 19, 'center', false, 184);
        } else {
          const stirOff = Math.sin(t * 14) * 24 * S.stirK;
          O3.glassRod(c, cx - 54 + stirOff, 174, cx + 24 + stirOff * 0.85, botY - 18, { a: S.rodIn });
        }
      }

      /* 右側常駐微觀放大鏡 */
      const lx = 684, ly = 266, lr = 132;
      O3.loupe(c, lx, ly, lr, S.lv > 0.05 ? 1 : 0.35, cc => {
        const slide = 1 - S.linkK * 0.88;
        const rowY = (i, x) => ly - 84 + i * 34 + Math.sin((x - lx) * 0.055 + i + t * 1.8 * slide) * 7;
        for (let i = 0; i < 6; i++) {
          const pts = [];
          const shift = Math.sin(t * (1.2 + i * 0.2) + i) * 26 * slide;
          for (let x = lx - lr - 10; x <= lx + lr + 10; x += 10) {
            pts.push({ x: x + shift * 0.3, y: rowY(i, x) });
          }
          O3.polymerChain(cc, pts, CH_COLS[i], 5);
        }
        if (S.linkK > 0.03) {
          [[0, 0.25], [0, 0.7], [1, 0.45], [2, 0.22], [2, 0.65], [3, 0.4], [4, 0.3], [4, 0.72]].forEach(([ri, u], bi) => {
            const bx = lx - lr * 0.7 + u * lr * 1.4;
            O3.crossBridge(cc, bx, rowY(ri, bx), bx, rowY(ri + 1, bx), COL.coral, clamp01(S.linkK * 1.3 - bi * 0.04));
          });
        }
      }, { from: [332, 396], rim: S.linkK > 0.5 ? COL.coral : COL.teal });

      O3.P(
        c, 1,
        S.linkK > 0.5 ? T('微觀：硼砂搭橋連成彈性網狀', 'Microscopic: Borax cross-linked net')
          : (S.lv > 0 ? T('微觀：PVA 長鏈彼此自由滑動', 'Microscopic: Sliding PVA chains')
            : T('按下方按鈕開始實驗', 'Tap buttons below to start')),
        lx, 434, S.linkK > 0.5 ? COL.coral : COL.teal, 20, 'center', false, 460
      );
    }
  });
})();
