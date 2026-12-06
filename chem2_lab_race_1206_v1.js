/* ==================================================================
   chem2_lab_race_1206_v1.js ｜ Tab 3 動手做「🏁 實驗台：有催化劑 vs. 沒有催化劑」（key=race、tab=tab3）
   依賴：work_5_kit、chem3_common、chem3_labkit（C3Lab.make）、chem2_race_1206_v1.js（window.C2Race：瓶子、分子排程、碼錶、長條）。
   操作（動畫做不到的部分）：
     ① 先預測：「最後哪一瓶的生成物比較多？」（左多／右多／一樣多）——沒猜就不能開始；
     ② 自己決定兩瓶各加不加催化劑（左瓶、右瓶各一顆按鈕，預設右瓶有、左瓶沒有）；
     ③ 自己按「兩瓶同時開始反應」，可暫停／繼續／重來；做完會顯示「你猜的 vs 實際結果」，並累積試過的組合。
     畫布中間多一張「生成物比例－時間」小圖，兩條線即時畫出來，最後停在同一高度（60%）。
   和舊版差異：舊版是兩瓶固定、只有開始／重來；本版新增預測、左右瓶都能加／拿催化劑、比例－時間圖、碼錶；
     畫法改用 C2Race（與上方動畫同款）；舊版的粒子隨機改成 W5.hash 排程（無 Math.random）。
   【示意／簡化（黃區）】沿用 chem2_race 的 ①～⑦：平衡時生成物 60%（12／20 顆）為假設值；碼錶秒數是時間壓縮示意
     （有催化劑約 11 s、沒有約 25 s 到平衡，倍率不代表真實）；每顆分子畫成一個小球；催化劑顆粒、橡皮塞只是示意。
     本檔另加：⑧ 兩瓶都有或都沒有催化劑時，兩瓶用同一個速率常數、不同種子，所以兩瓶一樣快、細節略有差異；
     ⑨ 結果一律「最後一樣多」，因為催化劑不改變平衡（符合課文）；⑩ 比例－時間圖曲線＝瓶內顆數的平滑值 ÷ 20。
   字級：畫布文字 22px 以上；按鈕 18px／44px。
   ================================================================== */
(function () {
  'use strict';
  if (typeof C3Lab === 'undefined' || typeof C3 === 'undefined' || typeof W5 === 'undefined' || !window.C2Race) return;
  const T = C3Lab.T, CR = window.C2Race, COLS = CR.COLS, LY = CR.LAYOUT, N = CR.N, NEQ = CR.NEQ, clamp01 = W5.clamp01;
  const TMAX = 30, GHOST = NEQ / N;
  const cache = {};
  function planFor(side, cat) {
    const k = side + (cat ? 1 : 0);
    if (!cache[k]) cache[k] = cat ? CR.buildPlan(CR.K_R, { swapT0: 2.5, swapPer: 1.3, seed: side === 'R' ? 11 : 12 })
                                 : CR.buildPlan(CR.K_L, { swapT0: 4.2, swapPer: 3.0, seed: side === 'L' ? 37 : 38 });
    return cache[k];
  }
  const plans = S => ({ L: planFor('L', S.catL), R: planFor('R', S.catR) });
  const GN = { L: ['左瓶多', 'The left has more'], R: ['右瓶多', 'The right has more'], S: ['一樣多', 'Both the same'] };
  const guessTxt = g => T(GN[g][0], GN[g][1]);
  const cfgName = S => T(`左瓶${S.catL ? '有' : '沒有'}催化劑、右瓶${S.catR ? '有' : '沒有'}催化劑`, `left ${S.catL ? 'with' : 'no'} catalyst, right ${S.catR ? 'with' : 'no'} catalyst`);

  function init() { return { guess: null, catL: false, catR: true, t: 0, clock: 0, run: false, fin: false, log: [] }; }
  function resetRun(S) { S.t = 0; S.run = false; S.fin = false; }
  const tau = S => (S.t > 0 ? S.t : -1);
  const cnt = (S, side) => (S.t > 0 ? CR.prodCount(plans(S)[side], S.t) : 0);

  function finish(S) {
    S.t = TMAX; S.run = false; S.fin = true;
    S.log.push({ g: S.guess, catL: S.catL, catR: S.catR });
  }

  function result(S) {
    const out = [], P = plans(S);
    const l = cnt(S, 'L'), r = cnt(S, 'R');
    let head;
    if (S.fin) {
      head = T(`你猜：<b class="lw-y">${GN[S.guess][0]}</b>　實際：左瓶 <b class="lw-ok">${l}／${N}</b>、右瓶 <b class="lw-ok">${r}／${N}</b>，<b class="lw-ok">一樣多</b>！${S.guess === 'S' ? '你猜對了。' : '和你猜的不一樣。'}`,
        `You guessed: <b class="lw-y">${GN[S.guess][1]}</b>. Result: left <b class="lw-ok">${l}/${N}</b>, right <b class="lw-ok">${r}/${N}</b> — <b class="lw-ok">the same</b>! ${S.guess === 'S' ? 'You got it.' : 'Not what you guessed.'}`);
    } else if (S.t > 0) {
      head = T(`${S.run ? '反應中' : '已暫停'}……生成物：左瓶 <b class="lw-y">${l}</b>／${N}，右瓶 <b class="lw-y">${r}</b>／${N}（你猜：${GN[S.guess][0]}）`,
        `${S.run ? 'Reacting' : 'Paused'}… products: left <b class="lw-y">${l}</b>/${N}, right <b class="lw-y">${r}</b>/${N} (you guessed: ${GN[S.guess][1]})`);
    } else if (S.guess) {
      head = T(`你猜「${GN[S.guess][0]}」。想好要不要加催化劑了嗎？按「兩瓶同時開始反應」。`, `You guessed "${GN[S.guess][1]}". Happy with the catalysts? Press "Start both flasks".`);
    } else {
      head = T('兩瓶一樣的反應物（藍），<b>先猜猜看</b>：最後哪一瓶的生成物（橘）比較多？選好再開始。', 'Both flasks hold the same reactants (blue). <b>Guess first</b>: which flask ends with more products (orange)? Choose, then start.');
    }
    out.push(`<div class="lw-big">${head}</div>`);
    if (S.fin) {
      out.push(`<div>${T('兩瓶最後的生成物<b>一樣多</b>！催化劑讓正、逆反應<b>同時</b>變快，只是<b>比較早到達平衡</b>，不會讓平衡移動，也<b>不會增加產量</b>。催化劑本身也沒有少。',
        'Both flasks end with the <b>same</b> amount of product! A catalyst speeds up the forward and reverse reactions <b>together</b>: it only reaches equilibrium <b>sooner</b>, without shifting it or raising the yield. The catalyst itself is not used up.')}</div>`);
      if (S.catL !== S.catR) {
        const fast = S.catL ? 'L' : 'R', slow = S.catL ? 'R' : 'L', nm = s => T(s === 'L' ? '左瓶' : '右瓶', s === 'L' ? 'left' : 'right');
        out.push(`<div>${T(`有催化劑的${nm(fast)}約 <b class="lw-ok">${P[fast].tEq.toFixed(0)} s</b> 到平衡，沒有的${nm(slow)}要約 <b class="lw-bad">${P[slow].tEq.toFixed(0)} s</b>（碼錶是示意時間）。`,
          `The ${nm(fast)} flask (catalyst) reached equilibrium in about <b class="lw-ok">${P[fast].tEq.toFixed(0)} s</b>; the ${nm(slow)} one took about <b class="lw-bad">${P[slow].tEq.toFixed(0)} s</b> (stopwatch time is illustrative).`)}</div>`);
      } else {
        out.push(`<div>${T('這次兩瓶的條件一樣，所以<b>一樣快</b>到達平衡。想看催化劑的差別，換成一瓶有、一瓶沒有再比一次。', 'Both flasks had the same setup, so they got to equilibrium <b>equally fast</b>. For the catalyst effect, try one with and one without.')}</div>`);
      }
    } else if (S.t > 0) {
      const eqL = S.t >= P.L.tEq, eqR = S.t >= P.R.tEq;
      if (eqL !== eqR) {
        const done = eqL ? 'L' : 'R';
        out.push(`<div>${S[done === 'L' ? 'catL' : 'catR'] ? T('有催化劑的那瓶已經差不多平衡了（還是有分子在變來變去），沒有催化劑的還在慢慢追……', 'The catalyst flask is almost at equilibrium (molecules still keep switching), while the other is still catching up…')
          : T(`${done === 'L' ? '左' : '右'}瓶已經差不多平衡了，另一瓶還在追……`, 'One flask is almost at equilibrium; the other is still catching up…')}</div>`);
      } else out.push(`<div>${T('看看中間的圖：兩條線各自往上爬，最後會停在哪裡？', 'Watch the graph in the middle: both lines climb. Where do they stop?')}</div>`);
    }
    if (S.log.length) out.push(`<div><span class="lw-c">${T('你試過：', 'You tried: ')}</span>` + S.log.map(e => `${cfgName(e)}（${T('猜：', 'guess: ')}${T(GN[e.g][0], GN[e.g][1])}）→<b class="lw-ok">${T('一樣多', 'same')}</b>`).join('　') + '</div>');
    return out.join('');
  }

  function drawChart(c, S) {
    const bx = 352, by = 246, bw = 256, bh = 150, gx = 372, gy = 262, gw = 218, gh = 100;
    C3.panel(c, bx, by, bw, bh, { bg: 'rgba(13,32,26,0.9)' });
    c.save();
    c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(gx, gy - 4); c.lineTo(gx, gy + gh); c.lineTo(gx + gw, gy + gh); c.stroke();
    const yEq = gy + gh - GHOST * gh;
    const showEq = S.t >= Math.min(plans(S).L.tEq, plans(S).R.tEq);
    if (showEq) { c.strokeStyle = COLS.eq; c.lineWidth = 2; c.setLineDash([7, 6]); c.beginPath(); c.moveTo(gx, yEq); c.lineTo(gx + gw, yEq); c.stroke(); c.setLineDash([]); }
    const P = plans(S), cols = { L: S.catL ? COLS.fast : '#f6f3ea', R: S.catR ? COLS.fast : '#f6f3ea' };
    ['L', 'R'].forEach(side => {
      if (S.t <= 0) return;
      c.strokeStyle = cols[side]; c.lineWidth = 4; c.lineJoin = 'round'; c.lineCap = 'round';
      c.setLineDash(side === 'L' ? [10, 7] : []);
      c.beginPath();
      const steps = Math.max(2, Math.ceil(S.t / 0.25));
      for (let i = 0; i <= steps; i++) {
        const tt = S.t * i / steps, x = gx + tt / TMAX * gw, y = gy + gh - CR.prodSmooth(P[side], tt) / N * gh;
        if (i) c.lineTo(x, y); else c.moveTo(x, y);
      }
      c.stroke(); c.setLineDash([]);
      const ex = gx + S.t / TMAX * gw, ey = gy + gh - CR.prodSmooth(P[side], S.t) / N * gh;
      c.fillStyle = cols[side]; c.beginPath(); c.arc(ex, ey, 5, 0, Math.PI * 2); c.fill();
    });
    c.restore();
    if (S.t > 0) ['L', 'R'].forEach(side => {
      const ex = gx + S.t / TMAX * gw, ey = gy + gh - CR.prodSmooth(P[side], S.t) / N * gh;
      C3.T(c, 1, T(side === 'L' ? '左' : '右', side === 'L' ? 'L' : 'R'), Math.min(ex + 14, gx + gw - 6), ey + (side === 'L' ? 20 : -14), cols[side], 22, 'center', true, 30);
    });
    if (showEq) C3.T(c, 1, '60%', gx + 6, yEq - 14, COLS.eq, 22, 'left', true, 60);
    C3.T(c, 1, T('生成物比例 vs. 時間 →', 'Products vs. time →'), bx + bw / 2, by + bh - 14, COLS.dim, 22, 'center', false, bw - 16);
  }

  function statusPills(c, S) {
    if (S.t <= 0) return;
    const P = plans(S), pos = { L: LY.SLOT_L, R: LY.SLOT_R };
    ['L', 'R'].forEach(side => {
      const other = side === 'L' ? 'R' : 'L', eq = S.t >= P[side].tEq;
      const fast = (side === 'L' ? S.catL : S.catR), ofast = (side === 'L' ? S.catR : S.catL);
      if (eq) CR.pill(c, 1, T('已到平衡', 'At equilibrium'), pos[side].x, pos[side].y, COLS.eq);
      else if (fast !== ofast) CR.pill(c, 1, fast ? T('較快', 'Faster') : T('較慢', 'Slower'), pos[side].x, pos[side].y, fast ? COLS.fast : COLS.dim);
      else CR.pill(c, 1, T('一樣快', 'Same speed'), pos[side].x, pos[side].y, COLS.dim);
    });
  }

  C3Lab.make({
    key: 'race', tab: 'tab3',
    titleZh: '🏁 實驗台：有催化劑 vs. 沒有催化劑', titleEn: '🏁 Lab Bench: With vs. Without a Catalyst',
    subZh: '兩瓶一樣的可逆反應。先猜「最後哪一瓶的生成物比較多」，自己決定兩瓶加不加催化劑，再按開始，看碼錶和中間的圖。',
    subEn: 'Two flasks with the same reversible reaction. First guess which one ends with more product, decide which flasks get a catalyst, then start and watch the stopwatch and the graph.',
    tipZh: '藍色＝反應物，橘色＝生成物，灰色小塊＝催化劑。中間的圖：實線＝右瓶、虛線＝左瓶；有催化劑的線畫成綠色。每換一次催化劑，要重新猜一次。',
    tipEn: 'Blue = reactants, orange = products, grey blocks = catalyst. In the graph, solid = right flask, dashed = left flask; a catalyst flask is drawn in green. Each time you change a catalyst, guess again.',
    init,
    controls(S) {
      const started = S.t > 0 && !S.fin;
      const gb = (id, zh, en) => ({ id: 'g' + id, zh: '猜：' + zh, en: 'Guess: ' + en, cls: 'teal', on() { S.guess = id; }, active: () => S.guess === id, disabled: () => started || S.fin });
      return [
        { kind: 'buttons', items: [gb('L', '左瓶多', 'left has more'), gb('R', '右瓶多', 'right has more'), gb('S', '一樣多', 'the same')] },
        { kind: 'buttons', items: [
          { id: 'cl', zh: S.catL ? '🧪 左瓶：拿走催化劑' : '🧪 左瓶：加入催化劑', en: S.catL ? '🧪 Left: remove catalyst' : '🧪 Left: add catalyst', cls: 'green', on() { S.catL = !S.catL; resetRun(S); S.guess = null; }, active: () => S.catL, disabled: () => started },
          { id: 'cr', zh: S.catR ? '🧪 右瓶：拿走催化劑' : '🧪 右瓶：加入催化劑', en: S.catR ? '🧪 Right: remove catalyst' : '🧪 Right: add catalyst', cls: 'green', on() { S.catR = !S.catR; resetRun(S); S.guess = null; }, active: () => S.catR, disabled: () => started },
          { id: 'go', zh: S.fin ? '✔ 做完了' : S.run ? '⏸ 暫停' : S.t > 0 ? '▶ 繼續' : '▶ 兩瓶同時開始反應', en: S.fin ? '✔ Done' : S.run ? '⏸ Pause' : S.t > 0 ? '▶ Resume' : '▶ Start both flasks', cls: 'coral',
            on() { if (S.run) S.run = false; else if (S.t > 0) S.run = true; else if (S.guess) { S.run = true; S.t = 0.001; } },
            disabled: () => S.fin || (!S.guess && S.t <= 0) },
          { id: 'reset', zh: '🔄 重來', en: '🔄 Start over', on() { const f = S.fin; resetRun(S); if (f) S.guess = null; }, disabled: () => S.t <= 0 }
        ] }
      ];
    },
    step(S, dt) {
      if (S.run || S.t <= 0 || S.fin) S.clock += dt;
      if (S.run) { S.t += dt; if (S.t >= TMAX) finish(S); }
      return true;
    },
    result,
    snapshot(S) { return { guess: S.guess, catL: S.catL, catR: S.catR, t: +S.t.toFixed(2), run: S.run, fin: S.fin, nL: cnt(S, 'L'), nR: cnt(S, 'R'), log: S.log.length }; },
    draw(c, S) {
      const P = plans(S), ta = tau(S), tj = S.clock;
      C3.backdrop(c, { bench: LY.BENCH });
      CR.drawFlask(c, 1, LY.LX, LY.FB, { plan: P.L, tau: ta, t: tj, seed: 3, grains: S.catL });
      CR.drawFlask(c, 1, LY.RX, LY.FB, { plan: P.R, tau: ta, t: tj, seed: 9, grains: S.catR });
      C3.P(c, 1, T(S.catL ? '左瓶：有催化劑' : '左瓶：沒有催化劑', S.catL ? 'Left: catalyst' : 'Left: no catalyst'), LY.LX, LY.PILL_Y, S.catL ? COLS.fast : '#f6f3ea', 22, 'center', false, 230);
      C3.P(c, 1, T(S.catR ? '右瓶：有催化劑' : '右瓶：沒有催化劑', S.catR ? 'Right: catalyst' : 'Right: no catalyst'), LY.RX, LY.PILL_Y, S.catR ? COLS.fast : '#f6f3ea', 22, 'center', false, 230);
      const ts = Math.max(0, ta);
      CR.stopwatch(c, LY.SW.x, LY.SW.y, LY.SW.r, ts, { press: S.t > 0 && S.t < 0.4 ? 1 : 0 });
      C3.T(c, 1, ts.toFixed(1) + ' s', LY.SW.x, LY.READ_Y, ta >= 0 ? '#f6f3ea' : COLS.dim, 28, 'center', true, 200);
      drawChart(c, S);
      statusPills(c, S);
      const showEq = S.t >= Math.min(P.L.tEq, P.R.tEq);
      [['L', LY.LX], ['R', LY.RX]].forEach(([side, cx]) => {
        const n = S.t > 0 ? CR.prodCount(P[side], S.t) : 0, sm = S.t > 0 ? CR.prodSmooth(P[side], S.t) : 0;
        CR.ratioBar(c, 1, cx - LY.BAR.w / 2, LY.BAR.y, LY.BAR.w, sm / N, { label: T('生成物比例', 'Product share'), pct: (n * 100 / N) + '%', ghost: showEq ? GHOST : null, glow: S.fin ? 1 : 0, labY: LY.BAR.labY });
      });
      if (S.guess) C3.T(c, 1, T('你猜：' + GN[S.guess][0], 'Guess: ' + GN[S.guess][1]), 480, LY.STAMP.y, COLS.eq, 22, 'center', true, 250);
      else C3.T(c, 1, T('先猜再開始', 'Guess first'), 480, LY.STAMP.y, COLS.dim, 22, 'center', false, 250);
    }
  });
})();
