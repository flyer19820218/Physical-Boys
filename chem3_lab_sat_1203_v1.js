/* ==================================================================
   chem3_lab_sat_1203_v1.js ｜ Tab 1 動手做：沉澱變平了（動態平衡的巨觀證據）
   依賴：chem3_common_1203_v1.js（window.C3）、chem3_labkit_1203_v1.js（C3Lab.make）。key=sat、tab=tab1。
   版面：h2 → 小標 → 畫布 → 結果框 → 說明小字 → 操作鈕（AGENTS 3.5）；不畫手、不用輸入框。
   畫面：左＝燒杯（飽和溶液＋杯底一小丘白色沉澱）放在電子秤上（讀數「沉澱的質量：5.0 g」），上方「第 N 天」；
         右＝放大鏡（沉澱表面的固體離子與水中的離子），下方兩個計數器「溶解 N 次」「析出 N 次」。
   流程：
     1 先猜（A 沉澱慢慢變少｜B 沉澱變平但質量不變｜C 完全沒變；放著前可改）
     2 按「▶ 放著過幾天」（或點杯子）：快轉到第 5 天，小丘慢慢變平、秤上始終 5.0 g、
       放大鏡裡「溶解」「析出」兩個計數一起增加；可「⏸ 暫停／▶ 繼續」
     3 揭曉：答對 ✔；答錯用橘色提示並再給一次猜的機會（猜完再選即可）；「▶ 再看一次」「⟲ 重來」
   實作重點：
     - 沉澱外形 h(u)=H·(1−|u|^p)，p 由 2（丘）→10（平台）、半寬 64→128，H 依「面積固定」反推，
       所以形狀改變、面積（＝質量）永遠不變，秤上讀數固定 5.0 g。
     - 放大鏡內的「溶解／析出」用解析式排程：表面離子成對（A、B 兩格）輪流「A 離開並同時 B 被補上」「B 離開並同時 A 被補上」，
       兩個計數器在同一瞬間各 +1，所以永遠一樣多（不用 Math.random、不累積狀態）。
   【示意／簡化（黃區）】
     ① 「小丘變平」的形狀變化與「放幾天快轉到第 5 天」皆為示意（約 10 秒）；真實飽和溶液中固體的形狀變化與再結晶
        （小晶粒溶解、大晶粒長大）有關，實際速率與外形依物質、溫度、攪動而不同。
     ② 沉澱質量固定 5.0 g、面積固定的小丘→平台是示意；沉澱外形是單純的丘形，不是真實結晶外觀。
     ③ 放大鏡裡固體以「正負離子交錯的方格晶格」示意（借用 Na⁺／Cl⁻ 的配色），未指定是哪一種物質；
        粒子大小、數量、速度皆不按真實比例，水分子與水合作用省略（水中只畫少數自由離子）。
     ④ 溶解與析出以「成對輪流」的固定節奏呈現，使兩個計數器同步增加；真實情況是兩邊速率相等的統計平均，
        每一瞬間的次數不會剛好一樣，次數的大小（約每秒 2～3 次）也只是示意。
     ⑤ 放大鏡畫的是固體表面的局部；杯中白色沉澱與放大鏡之間用虛線引線連起來，不代表實際放大倍率。
   ================================================================== */
(function () {
  'use strict';
  if (typeof C3Lab === 'undefined' || typeof C3 === 'undefined' || typeof W5 === 'undefined') return;
  const T = C3Lab.T, COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;

  /* ── 幾何（畫布 960×540） ── */
  const BX = 240, BW = 280, BH = 230, BOT = 392;           /* 燒杯中心 x、寬、高、杯底 y（放在秤盤上） */
  const BASE = BOT - 5;                                      /* 沉澱底線 */
  const AREA = 3872;                                         /* 沉澱面積（固定） */
  const LX = 690, LY = 240, LR = 150;                        /* 放大鏡 */
  const SP = 28, ROW0 = LY + 36, RAD = 12;                   /* 晶格間距、表面列 y、離子半徑 */
  const NPAIR = 5, FD = 0.9;                                 /* 5 對表面格；一次交換飛行 0.9 秒 */
  const DAYS = 5, DAYRATE = 0.5;                             /* 第 0～5 天，每秒 0.5 天（約 10 秒） */
  const CORAL = '#ff8040', TEAL = '#4dd2ff';
  const siteX = i => LX + (i - 4.5) * SP;
  const kindOf = (i, r) => (((i + r) & 1) ? 'Cl' : 'Na');

  const GUESS = {
    A: ['A 沉澱慢慢變少', 'A The solid slowly shrinks'],
    B: ['B 沉澱變平，質量不變', 'B It flattens, mass unchanged'],
    C: ['C 完全沒變', 'C Nothing changes at all']
  };

  function init() {
    const S = {
      guess: '', started: false, run: false, done: false, redo: 0,
      d: 0, lt: 0, tt: 0, nudge: 0
    };
    S.reset = () => {
      const n = init();
      Object.keys(n).forEach(k => { if (k !== 'reset') S[k] = n[k]; });
    };
    return S;
  }

  /* ── 放大鏡裡的成對交換（解析式，無累積狀態） ── */
  const pairP = k => 2.3 + 0.9 * hash(k * 4.1 + 2);
  const pairPh = k => hash(k * 2.3 + 7) * pairP(k);
  function counts(lt) {
    let n = 0, flash = 0;
    for (let k = 0; k < NPAIR; k++) {
      const P = pairP(k), ph = pairPh(k), x = lt - FD - ph;
      if (x < 0) continue;
      const m = Math.floor(x / P);
      n += m + 1;
      flash = Math.max(flash, 1 - clamp01((x - m * P) / 0.4));
    }
    return { n, flash };
  }
  /* 第 k 對在 lt 時刻：a、b 兩格是否有離子，以及正在進行的交換（u 0..1；ev 偶＝A 離開 B 補上，奇＝B 離開 A 補上） */
  function pairState(k, lt) {
    const P = pairP(k), ph = pairPh(k), x = lt - ph;
    if (x < 0) return { a: true, b: false, fly: null };
    const m = Math.floor(x / P), u = (x - m * P) / FD;
    const even = (m % 2) === 0;
    if (u < 1) return { a: false, b: false, fly: { even, u } };
    return even ? { a: false, b: true, fly: null } : { a: true, b: false, fly: null };
  }

  /* ── 沉澱外形（面積守恆） ── */
  function shape(S) {
    const k = ease(clamp01(S.d / DAYS));
    const p = lerp(2, 10, k), halfW = lerp(64, 128, k);
    const H = AREA / (halfW * 2 * p / (p + 1));
    return { k, p, halfW, H, h: u => H * (1 - Math.pow(Math.abs(u), p)) };
  }

  /* ── 左：電子秤 ── */
  function drawScale(c, S) {
    c.save();
    c.fillStyle = 'rgba(11,26,21,0.55)'; W5.rr(c, BX - 160, 478, 320, 8, 4); c.fill();
    /* 秤盤 */
    const g = c.createLinearGradient(0, BOT, 0, BOT + 12);
    g.addColorStop(0, '#c6d6cf'); g.addColorStop(1, '#8fa59b');
    c.fillStyle = g; c.strokeStyle = '#4d6a5f'; c.lineWidth = 2;
    W5.rr(c, BX - 150, BOT, 300, 12, 4); c.fill(); c.stroke();
    /* 秤身 */
    const b = c.createLinearGradient(0, 404, 0, 482);
    b.addColorStop(0, '#2f5246'); b.addColorStop(1, '#223d34');
    c.fillStyle = b; c.strokeStyle = '#5f8a79'; c.lineWidth = 2.4;
    W5.rr(c, BX - 165, 404, 330, 78, 10); c.fill(); c.stroke();
    /* 顯示窗 */
    c.fillStyle = '#0b1a15'; c.strokeStyle = 'rgba(51,204,153,0.7)'; c.lineWidth = 2;
    W5.rr(c, BX - 145, 414, 290, 56, 8); c.fill(); c.stroke();
    C3.T(c, 1, T('沉澱的質量', 'Solid mass'), BX - 132, 442, COL.dim, 22, 'left', false, 130);
    C3.T(c, 1, '5.0 g', BX + 132, 442, '#33cc99', 34, 'right', true);
    c.restore();
  }

  /* ── 左：燒杯＋沉澱 ── */
  function drawBeaker(c, S, t) {
    const sh = shape(S);
    const bk = C3.beaker(c, BX, BOT, BW, BH, { level: 0.8, liq: W5.rgba(COL.water, 0.26), t, ticks: false });
    C3.T(c, 1, T('飽和溶液', 'Saturated solution'), BX, bk.topY - 18, COL.dim, 22, 'center', false, 240);
    /* 溶液裡飄的少數離子（微動） */
    c.save();
    for (let i = 0; i < 14; i++) {
      const q = C3.bounce(40 + i, t, BX - BW / 2 + 14, bk.surfY + 14, BX + BW / 2 - 14, BASE - 62, 16);
      c.fillStyle = (i & 1) ? 'rgba(127,227,161,0.55)' : 'rgba(255,179,71,0.55)';
      c.beginPath(); c.arc(q.x, q.y, 3.2, 0, TAU); c.fill();
    }
    c.restore();
    /* 沉澱 */
    const N = 64;
    c.save();
    c.beginPath(); c.moveTo(BX - sh.halfW, BASE);
    for (let i = 0; i <= N; i++) { const u = -1 + 2 * i / N; c.lineTo(BX + u * sh.halfW, BASE - sh.h(u)); }
    c.lineTo(BX + sh.halfW, BASE); c.closePath();
    const g = c.createLinearGradient(0, BASE - sh.H, 0, BASE);
    g.addColorStop(0, '#f7f4ea'); g.addColorStop(1, '#d4d1c2');
    c.fillStyle = g; c.fill();
    c.save(); c.clip();
    c.fillStyle = 'rgba(110,122,116,0.38)';
    for (let j = 0; j < 46; j++) {
      const u = (hash(j * 3 + 1) - 0.5) * 1.84, v = 0.1 + hash(j * 3 + 2) * 0.8;
      c.beginPath(); c.arc(BX + u * sh.halfW, BASE - v * sh.h(u), 1.6 + hash(j * 3 + 3) * 1.2, 0, TAU); c.fill();
    }
    c.restore();
    c.strokeStyle = '#8d9993'; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke();
    c.restore();
    /* 沉澱旁標籤 */
    const lu = -0.45, lx = BX + lu * sh.halfW, ly = BASE - sh.h(lu);
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(BX - 70, BASE - 58); c.lineTo(lx, ly - 2); c.stroke();
    c.fillStyle = COL.white; c.beginPath(); c.arc(lx, ly - 2, 3.6, 0, TAU); c.fill(); c.restore();
    C3.T(c, 1, T('白色沉澱', 'White solid'), BX - 70, BASE - 76, COL.white, 22, 'center', false, 170);
    /* 放大鏡看的位置 */
    const u0 = 0.55, fx = BX + u0 * sh.halfW, fy = BASE - sh.h(u0);
    c.save(); c.strokeStyle = TEAL; c.lineWidth = 2.6; c.setLineDash([6, 5]);
    c.beginPath(); c.arc(fx, fy - 2, 24 + Math.sin(t * 3) * 1.5, 0, TAU); c.stroke(); c.restore();
    return [fx, fy - 2];
  }

  /* ── 右：放大鏡裡的離子 ── */
  function paintLoupe(c, S, t) {
    const lt = S.lt;
    c.fillStyle = 'rgba(70,140,240,0.14)'; c.fillRect(LX - LR, LY - LR, 2 * LR, 2 * LR);
    c.fillStyle = 'rgba(246,243,234,0.10)'; c.fillRect(LX - LR, ROW0 + 8, 2 * LR, LR * 2);
    c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(LX - LR, ROW0 + 8); c.lineTo(LX + LR, ROW0 + 8); c.stroke();

    /* 固體晶格（第 0 列為表面，成對換位；其餘列只微動） */
    const top = {};                       /* 表面格狀態 */
    for (let k = 0; k < NPAIR; k++) { const st = pairState(k, lt); top[2 * k] = st.a; top[2 * k + 1] = st.b; }
    for (let r = 0; r < 3; r++) for (let i = -1; i <= 10; i++) {
      const x = siteX(i), y = ROW0 + r * SP;
      if (r === 0 && i >= 0 && i <= 9 && !top[i]) {
        c.save(); c.strokeStyle = 'rgba(246,243,234,0.28)'; c.lineWidth = 1.6; c.setLineDash([4, 4]);
        c.beginPath(); c.arc(x, y, RAD, 0, TAU); c.stroke(); c.restore();
        continue;
      }
      const jg = C3.jig(i * 7 + r * 31 + 3, t, 1.4);
      C3.ion(c, x + jg.x, y + jg.y, RAD, kindOf(i, r));
    }

    /* 水中的自由離子（微動） */
    for (let i = 0; i < 6; i++) {
      const cx0 = LX - 100 + (i % 3) * 68, cy0 = LY - 98 + Math.floor(i / 3) * 44;   /* 各自一格，不互相疊在一起 */
      const q = C3.bounce(70 + i, t, cx0 + 12, cy0 + 12, cx0 + 56, cy0 + 32, 16);
      C3.ion(c, q.x, q.y, 11, (i & 1) ? 'Cl' : 'Na', { a: 0.85 });
    }

    /* 正在交換的離子（飛行） */
    for (let k = 0; k < NPAIR; k++) {
      const st = pairState(k, lt); if (!st.fly) continue;
      const { even, u } = st.fly, ia = 2 * k, ib = 2 * k + 1;
      const iL = even ? ia : ib, iT = even ? ib : ia, dir = even ? -1 : 1;
      const e = ease(u);
      /* 離開固體 → 進入水中（橘） */
      let x = lerp(siteX(iL), siteX(iL) + dir * 34, e), y = lerp(ROW0, ROW0 - 88, e) + Math.sin(u * 7) * 3;
      let a = 1 - ease(seg(u, 0.45, 1));
      C3.ion(c, x, y, RAD, kindOf(iL, 0), { a, glow: CORAL });
      /* 水中 → 回到固體（青） */
      x = lerp(siteX(iT) - dir * 34, siteX(iT), e); y = lerp(ROW0 - 88, ROW0, e) + Math.sin(u * 7 + 1) * 3;
      a = ease(seg(u, 0, 0.5));
      C3.ion(c, x, y, RAD, kindOf(iT, 0), { a, glow: TEAL });
    }

    C3.T(c, 1, T('水中的離子', 'Ions in water'), LX, LY - 118, COL.dim, 22, 'center', false, 170);
    C3.T(c, 1, T('固體', 'Solid'), LX, LY + 130, COL.white, 22, 'center', false, 120);
  }

  /* ── 結果框 ── */
  function guessName(g) { return GUESS[g] ? T(GUESS[g][0], GUESS[g][1]) : ''; }
  function reveal() {
    return `<div><span class="lw-y">${T('揭曉：', 'Reveal: ')}</span>${T('沉澱從小丘<b>變平了</b>，質量卻還是 <b>5.0 g</b>！表示固體<b>一直在溶解、也一直在析出</b>，只是兩邊速率相等——這就是<b>動態平衡</b>的巨觀證據。', 'The heap has <b>flattened</b>, yet the mass is still <b>5.0 g</b>! The solid is <b>constantly dissolving and re-depositing</b> at equal rates, which is macroscopic evidence of <b>dynamic equilibrium</b>.')}</div>`;
  }
  function judge(S) {
    if (S.guess === 'B') {
      return `<div><span class="lw-ok">${S.redo ? T('✔ 這次選對了！', '✔ Correct this time! ') : T('✔ 你猜對了！', '✔ Spot on! ')}</span>${T('形狀變了、質量沒變，就是動態平衡。', 'The shape changed but the mass did not: that is dynamic equilibrium.')}</div>`;
    }
    if (S.guess === 'A') {
      return `<div><span class="lw-bad">${T('✘ 不是慢慢變少：', '✘ It does not shrink: ')}</span>${T('電子秤從頭到尾都是 5.0 g，質量沒有減少。', 'the scale read 5.0 g the whole time, so no mass was lost.')}</div><div class="lw-big lw-y">${T('👇 再猜一次：回頭想想看，哪一個說法才對？', '👇 Try again: which statement matches what you saw?')}</div>`;
    }
    return `<div><span class="lw-bad">${T('✘ 不是完全沒變：', '✘ Not “nothing”: ')}</span>${T('杯底的小丘變平了，形狀有變；只是質量沒變。', 'the heap flattened, so the shape did change; only the mass stayed the same.')}</div><div class="lw-big lw-y">${T('👇 再猜一次：回頭想想看，哪一個說法才對？', '👇 Try again: which statement matches what you saw?')}</div>`;
  }

  const lab = C3Lab.make({
    key: 'sat',
    tab: 'tab1',
    titleZh: '🔬 實驗台：沉澱變平了',
    titleEn: '🔬 Lab Bench: The Heap Flattens',
    subZh: '課本上的「動態平衡－巨觀」：飽和溶液杯底的沉澱，放幾天會怎樣？右邊的放大鏡看微觀。',
    subEn: 'The textbook\'s “dynamic equilibrium, macroscopic view”: what happens to the solid at the bottom of a saturated solution after a few days? The magnifier shows the microscopic view.',
    tipZh: '💡 看杯底：小丘變平，電子秤卻一直是 5.0 g；再看放大鏡：「溶解」和「析出」的次數一直一樣多。',
    tipEn: '💡 The heap flattens but the scale stays at 5.0 g; in the magnifier the “dissolved” and “deposited” counts stay equal.',
    init,

    pointer(S, type, x, y) {
      if (type !== 'down') return false;
      if (x > 70 && x < 410 && y > 150 && y < 400) {
        if (S.done) return false;
        if (!S.guess) { S.nudge = 2.2; return true; }
        toggleRun(S);
        return true;
      }
      return false;
    },

    controls(S) {
      const pick = id => () => { S.guess = id; if (S.done) S.redo++; };
      const canPick = () => !(S.started && !S.done);
      const runZh = S.run ? '⏸ 暫停' : S.done ? '▶ 再看一次' : S.started ? '▶ 繼續' : '▶ 放著過幾天';
      const runEn = S.run ? '⏸ Pause' : S.done ? '▶ Watch again' : S.started ? '▶ Continue' : '▶ Leave it for a few days';
      return [
        {
          kind: 'buttons',
          items: ['A', 'B', 'C'].map(id => ({
            id: 'g' + id, cls: 'teal', zh: '🤔 ' + GUESS[id][0], en: '🤔 ' + GUESS[id][1],
            active: () => S.guess === id, disabled: () => !canPick() || (S.done && S.guess === 'B'), on: pick(id)
          }))
        },
        {
          kind: 'buttons',
          items: [
            { id: 'run', cls: 'green', zh: runZh, en: runEn, active: () => S.run, disabled: () => !S.guess && !S.started, on: () => toggleRun(S) },
            { id: 'reset', cls: 'coral', zh: '⟲ 重來', en: '⟲ Restart', on: () => S.reset() }
          ]
        }
      ];
    },

    step(S, dt) {
      S.tt += dt;
      if (S.nudge > 0) S.nudge = Math.max(0, S.nudge - dt);
      if (S.started && (S.run || S.done)) S.lt += dt;
      if (S.run) {
        S.d = Math.min(DAYS, S.d + dt * DAYRATE);
        if (S.d >= DAYS) { S.d = DAYS; S.run = false; S.done = true; }
      }
      return true;
    },

    result(S) {
      const cn = counts(S.lt).n, day = Math.floor(S.d + 1e-6);
      if (!S.started) {
        const obs = `<div><span class="lw-y">${T('觀察：', 'Observation: ')}</span>${T('飽和溶液的杯底有一小丘<b>白色沉澱</b>，電子秤讀數是 <b>5.0 g</b>。放著不動幾天，沉澱會怎樣？', 'A small heap of <b>white solid</b> sits at the bottom of a saturated solution; the scale reads <b>5.0 g</b>. What happens if we leave it for a few days?')}</div>`;
        if (!S.guess) return obs + `<div class="lw-big lw-y">${T('👇 步驟 1：先猜猜看，放幾天後沉澱會怎樣？', '👇 Step 1: predict first. What will the solid do after a few days?')}</div>`;
        return obs + `<div><span class="lw-c">${T('已記錄你的預測：', 'Prediction saved: ')}</span>${guessName(S.guess)}</div><div class="lw-big lw-y">${T('👇 步驟 2：按「▶ 放著過幾天」（也可以點杯子）。', '👇 Step 2: tap "▶ Leave it for a few days" (or tap the beaker).')}</div>`;
      }
      if (!S.done) {
        const pause = S.run ? '' : `<span class="lw-y">${T('⏸ 已暫停。', '⏸ Paused. ')}</span>`;
        return `<div>${pause}<span class="lw-y">${T('第 ' + day + ' 天：', 'Day ' + day + ': ')}</span>${T('杯底的小丘慢慢<b>變平</b>，但電子秤一直是 <b>5.0 g</b>。', 'the heap slowly <b>flattens</b>, but the scale stays at <b>5.0 g</b>.')}</div><div>${T('放大鏡裡：<b style="color:#ff8040">溶解 ' + cn + ' 次</b>、<b style="color:#4dd2ff">析出 ' + cn + ' 次</b>——兩邊一起增加，一樣多。', 'In the magnifier: <b style="color:#ff8040">dissolved ' + cn + '</b>, <b style="color:#4dd2ff">deposited ' + cn + '</b>. Both keep rising together, always equal.')}</div>`;
      }
      return judge(S) + reveal() + `<div>${T('放大鏡裡：<b style="color:#ff8040">溶解 ' + cn + ' 次</b>、<b style="color:#4dd2ff">析出 ' + cn + ' 次</b>，一樣多。', 'In the magnifier: <b style="color:#ff8040">dissolved ' + cn + '</b>, <b style="color:#4dd2ff">deposited ' + cn + '</b>, equal.')}</div>`;
    },

    snapshot(S) {
      const sh = shape(S), cn = counts(S.lt);
      return {
        guess: S.guess, started: S.started, run: S.run, done: S.done, redo: S.redo,
        d: +S.d.toFixed(2), lt: +S.lt.toFixed(2), halfW: +sh.halfW.toFixed(1), H: +sh.H.toFixed(1),
        area: Math.round(sh.halfW * sh.H * 2 * sh.p / (sh.p + 1)), nd: cn.n, np: cn.n
      };
    },

    draw(c, S) {
      const t = S.tt;
      C3.backdrop(c, { bench: 482 });

      /* 頂端：狀態與第 N 天 */
      const day = Math.floor(S.d + 1e-6);
      const stTxt = S.run ? T('⏩ 快轉中…', '⏩ Fast-forward…') : S.done ? T('✔ 第 5 天到了', '✔ Day 5 reached') : S.started ? T('⏸ 已暫停', '⏸ Paused') : T('🧪 剛配好的溶液', '🧪 Fresh solution');
      C3.P(c, 1, stTxt, 30, 60, S.run ? COL.green : S.done ? COL.green : COL.dim, 22, 'left', false, 290);
      C3.P(c, 1, T('第 ' + day + ' 天', 'Day ' + day), 470, 60, COL.yellow, 24, 'right', false, 160);
      const mx = 330, mw = 140, my = 88;
      C3.meterBar(c, mx, my, mw, 14, S.d / DAYS, COL.yellow);
      c.save(); c.strokeStyle = 'rgba(246,243,234,0.4)'; c.lineWidth = 1.6;
      for (let i = 1; i < DAYS; i++) { const x = mx + 3 + (mw - 6) * i / DAYS; c.beginPath(); c.moveTo(x, my + 2); c.lineTo(x, my + 12); c.stroke(); }
      c.restore();

      /* 右：放大鏡標題 */
      C3.P(c, 1, T('放大鏡：沉澱表面的離子', 'Magnifier: ions at the surface'), LX, 60, COL.white, 22, 'center', false, 420);

      /* 左：電子秤、燒杯與沉澱 */
      drawScale(c, S);
      const from = drawBeaker(c, S, t);

      /* 右：放大鏡（在燒杯之後畫，引線蓋在杯子上） */
      C3.loupe(c, LX, LY, LR, 1, cc => paintLoupe(cc, S, t), { from, rim: COL.yellow });

      /* 計數器（兩個一樣多） */
      const cn = counts(S.lt);
      C3.counter(c, 455, 440, 205, T('溶解', 'Dissolved'), cn.n, CORAL, { unit: T('次', ''), flash: cn.flash });
      C3.T(c, 1, '＝', 682, 440, COL.yellow, 32, 'center');
      C3.counter(c, 705, 440, 205, T('析出', 'Deposited'), cn.n, TEAL, { unit: T('次', ''), flash: cn.flash });

      /* 字幕條 */
      let cap, ccol = COL.yellow;
      if (S.nudge > 0 && !S.guess) { cap = T('請先在下方按 A、B、C 猜一猜', 'Pick A, B or C below first'); ccol = CORAL; }
      else if (!S.started) cap = S.guess ? T('步驟 2：按「▶ 放著過幾天」', 'Step 2: tap "▶ Leave it for a few days"') : T('步驟 1：先猜，放幾天後沉澱會怎樣？', 'Step 1: predict what the solid does in a few days');
      else if (S.run) cap = T('快轉中：小丘變平、質量不變、兩邊計數一起增加', 'Fast-forward: flatter heap, same mass, both counts rise');
      else if (S.done) { cap = T('揭曉：形狀變了、質量沒變——動態平衡', 'Reveal: shape changed, mass did not: dynamic equilibrium'); ccol = COL.green; }
      else cap = T('已暫停：按「▶ 繼續」', 'Paused: tap "▶ Continue"');
      C3.caption(c, 1, cap, ccol, 516);
    }
  });

  function toggleRun(S) {
    if (S.done) {                               /* 再看一次（保留猜測） */
      S.d = 0; S.lt = 0; S.done = false; S.started = true; S.run = true; S.redo = 0;
      return;
    }
    if (!S.guess && !S.started) return;
    S.started = true; S.run = !S.run;
  }
})();
