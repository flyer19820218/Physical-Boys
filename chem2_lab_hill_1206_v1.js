/* ==================================================================
   chem2_lab_hill_1206_v1.js ｜ Tab 1 動手做「⛰️ 實驗台：20 顆分子翻山」（key=hill、tab=tab1）
   依賴：work_5_kit、chem3_common、chem2_profile_1206_v1.js（window.C2Profile：位能圖畫法）、chem3_labkit（C3Lab.make）。
   操作（選項式）：選「低溫／高溫」、決定「加入／拿走催化劑」，按「▶ 出發！」，20 顆分子依序往山上衝：
     能量 ≥ 山高（活化能）就翻過去變成生成物（藍→橘），不夠的爬到一半滾回來。每按一次出發就重新抽 20 顆分子的能量（種子亂數，無 Math.random）。
     結果框寫出這一次翻過去 n／20、滾回來 n，並累積學生試過的組合（低溫／高溫 × 有／無催化劑），可直接比較。
   畫法：位能圖沿用 C2Profile（drawAxes、drawCurve、vArrow、levelLine、onCurve、xAtH、drawBall、COLS）；
     白色山＝原本的路、綠色低山路＝催化劑（COLS.catPath），起點與終點高度（反應熱）不變。
   和舊版差異：不再放「放熱／吸熱」切換（同子頁動畫已教）；山改用 C2Profile 的半餘弦曲線；20 顆分子等待在左平台、翻過去落在右平台；
     分子能量改用種子亂數；結果框新增「你試過的組合」。
   【示意／簡化（黃區）】① 山高、催化劑低山路高度（Ea 約為原本的 55%）只是示意比例，不標數值；
     ② 分子動能 ＝ Maxwell–Boltzmann 型分布（Gamma(3/2)×kT，低溫 kT＝0.85、高溫 kT＝1.6，山高 Ea＝2.0、低山路 1.1，相對單位）；
     ③ 能量不足的分子爬到的高度 ∝ 自己的能量（至少畫 10% 才看得見）；④ 用一顆球沿曲線滾來比喻一次碰撞，橫軸是反應進行的過程；⑤ 無 Math.random。
   字級：畫布文字 22px 以上（寬度不夠時 C3.T 以 fitSize 縮小，最小 16px，見回報）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof C3Lab === 'undefined' || typeof C3 === 'undefined' || typeof W5 === 'undefined' || !window.C2Profile) return;
  const T = C3Lab.T, COL = C3.COL, P = window.C2Profile, COLS = P.COLS, lerp = W5.lerp, clamp01 = W5.clamp01;
  const N = 20, R = 8, EA = 2.0, EAC = 1.1, KT = { low: 0.85, high: 1.6 };
  const G = { ox: 60, oy: 444, top: 96, right: 700, x0: 76, xa: 240, xp: 396, xb: 540, x1: 650 };
  const LV0 = { yR: 286, yP: 146, yE: 398 };
  const LVC = { yR: 286, yP: 286 - 140 * (EAC / EA), yE: 398 };
  const S0 = P.spec(LV0, G), SC = P.spec(LVC, G);
  const GAP = 0.2, T0 = 0.4, D_OVER = 2.4, D_BACK = 2.0;
  const ease = W5.ease;

  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function draw20(seed, kT) {
    const r = rng(seed), z = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
    return Array.from({ length: N }, () => { const x = (z() ** 2 + z() ** 2 + z() ** 2) / 2; return Math.min(8, x * kT); });
  }
  /* 左平台等待的位置（5 欄 × 4 列）與右平台落點 */
  const slotL = i => ({ x: 148 + (i % 5) * 18, h: Math.floor(i / 5) * 17 });
  const slotR = i => ({ x: 560 + (i % 5) * 18, h: Math.floor(i / 5) * 17 });

  function init() { return { Tm: 'low', cat: false, run: false, runs: 0, u: 0, e: [], rec: {}, saved: false, dirty: false }; }
  const need = S => (S.cat ? EAC : EA);
  const key = S => S.Tm + (S.cat ? '1' : '0');
  const plan = S => {                 /* 每顆分子的出發時間、結果、落點（只看 S.e、S.cat） */
    const nd = need(S); let rank = 0;
    return S.e.map((e, i) => { const ok = e >= nd, p = { i, e, ok, t0: T0 + i * GAP, d: ok ? D_OVER : D_BACK, h: Math.max(0.1, Math.min(0.97, e / nd)), rank: ok ? rank : -1 }; if (ok) rank++; return p; });
  };
  const tally = S => {
    let over = 0, back = 0;
    if (S.run) plan(S).forEach(p => { if (S.u >= p.t0 + p.d) { if (p.ok) over++; else back++; } });
    return { over, back, left: N - over - back, done: S.run && over + back === N };
  };
  function reset(S) { S.run = false; S.u = 0; S.e = []; S.saved = false; }
  function go(S) { S.runs++; S.e = draw20(1206 + S.runs * 7919, KT[S.Tm]); S.run = true; S.u = 0; S.saved = false; }

  function ballAt(S, p) {             /* → {x,y,kind,glow} */
    const Sc = S.cat ? SC : S0, a = slotL(p.i), k = clamp01((S.u - p.t0) / p.d);
    const yL = P.onCurve(Sc, a.x, R).y - a.h;
    if (!S.run || S.u < p.t0) return { x: a.x, y: yL, kind: 'R', glow: 0 };
    let x, kind = 'R', glow = 0, lift = a.h * (1 - ease(clamp01(k / 0.12)));
    if (p.ok) {
      const b = slotR(p.rank);
      if (k < 0.5) x = lerp(a.x, Sc.xp, ease(k / 0.5)); else { x = lerp(Sc.xp, b.x, ease((k - 0.5) / 0.5)); kind = 'P'; }
      glow = k < 0.5 ? ease(clamp01(k / 0.12)) : 1 - ease(clamp01((k - 0.6) / 0.3));
      if (k >= 0.5) lift = b.h * ease(clamp01((k - 0.5) / 0.5)) ;
      if (k >= 1) { x = b.x; lift = b.h; glow = 0; }
    } else {
      const xt = P.xAtH(Sc, 'f', p.h);
      x = lerp(a.x, xt, (1 - Math.cos(2 * Math.PI * k)) / 2);
      lift = a.h * (1 - ease(clamp01(k / 0.12))) + a.h * ease(clamp01((k - 0.88) / 0.12));
      if (k >= 1) { x = a.x; lift = a.h; }
    }
    return { x, y: P.onCurve(Sc, x, R).y - lift, kind, glow };
  }

  function msg(S, tl) {
    if (!S.run) return T('每顆分子帶著不同的動能往山上衝。<b>能量 ≥ 活化能</b>才翻得過去；不夠的會滾回來。選好溫度、要不要催化劑，再按「出發」。',
      'Each molecule charges up the hill with a different kinetic energy. Only those with <b>energy ≥ activation energy</b> get over; the rest roll back. Choose the temperature and whether to use a catalyst, then press Go.');
    if (S.cat) return T('催化劑提供<b>活化能較低的新路徑</b>，同樣的溫度，翻過去的分子變多了；但<b>起點和終點的高度都沒變</b>——反應熱不會因為催化劑改變。',
      'The catalyst offers a <b>new path with a lower activation energy</b>: at the same temperature, more molecules get over. But the <b>start and end heights do not change</b> — a catalyst does not change the heat of reaction.');
    return S.Tm === 'high' ? T('升高溫度，分子平均動能變大，<b>能翻過同一座山的分子變多</b>。', 'At a higher temperature the molecules carry more energy, so <b>more of them clear the same hill</b>.')
      : T('低溫時大部分分子能量不夠，只有少數翻過山。', 'At low temperature most molecules lack the energy; only a few get over.');
  }
  const NAME = { low0: ['低溫・沒催化劑', 'Low T, no catalyst'], low1: ['低溫・有催化劑', 'Low T, catalyst'], high0: ['高溫・沒催化劑', 'High T, no catalyst'], high1: ['高溫・有催化劑', 'High T, catalyst'] };

  C3Lab.make({
    key: 'hill', tab: 'tab2',
    titleZh: '⛰️ 實驗台：20 顆分子翻山', titleEn: '⛰️ Lab Bench: 20 Molecules Over the Hill',
    subZh: '山頂的高度就是活化能。選溫度、決定要不要加催化劑，按「出發」，看 20 顆分子有幾顆翻得過去。四種組合都試試看！',
    subEn: 'The height of the hill is the activation energy. Choose the temperature and whether to add a catalyst, press Go, and count how many of the 20 molecules make it over. Try all four combinations!',
    tipZh: '藍色＝反應物，翻過山頂後變成橘色的生成物。白色是原本的山，綠色是催化劑開的低山路。每按一次「出發」，20 顆分子的能量都重新抽。',
    tipEn: 'Blue = reactants; once over the top they turn orange (products). White is the original hill, green is the catalyst\'s lower path. Each press of Go draws new energies for the 20 molecules.',
    init,
    controls(S) {
      return [{ kind: 'buttons', items: [
        { id: 'low', zh: '❄️ 低溫', en: '❄️ Low temp', on() { S.Tm = 'low'; reset(S); }, active: () => S.Tm === 'low' },
        { id: 'high', zh: '🔥 高溫', en: '🔥 High temp', on() { S.Tm = 'high'; reset(S); }, active: () => S.Tm === 'high' },
        { id: 'cat', zh: S.cat ? '🧪 拿走催化劑' : '🧪 加入催化劑', en: S.cat ? '🧪 Remove the catalyst' : '🧪 Add a catalyst', cls: 'green', on() { S.cat = !S.cat; reset(S); }, active: () => S.cat },
        { id: 'go', zh: '▶ 出發！', en: '▶ Go!', cls: 'coral', on() { go(S); } }
      ] }];
    },
    step(S, dt) {
      if (!S.run) return false;
      const tl = tally(S);
      if (tl.done) { if (!S.saved) { S.saved = true; S.rec[key(S)] = tl.over; } return false; }
      S.u += dt;
      const t2 = tally(S);
      if (t2.done) { S.saved = true; S.rec[key(S)] = t2.over; return false; }
      return true;
    },
    result(S) {
      const tl = tally(S), lines = [];
      const head = !S.run ? T('按「出發」開始：20 顆分子都在左邊的平地上等著。', 'Press Go: the 20 molecules are waiting on the left flat.')
        : tl.done ? T(`這一次：翻過山的分子 <b class="lw-ok">${tl.over}</b>／${N}，滾回來的 <b class="lw-bad">${tl.back}</b>。`, `This run: <b class="lw-ok">${tl.over}</b>/${N} made it over, <b class="lw-bad">${tl.back}</b> rolled back.`)
        : T(`衝刺中……翻過山 <b class="lw-ok">${tl.over}</b>／${N}，滾回來 <b class="lw-bad">${tl.back}</b>，還在路上或等待 ${tl.left}。`, `Charging… over: <b class="lw-ok">${tl.over}</b>/${N}, rolled back: <b class="lw-bad">${tl.back}</b>, still waiting or on the way: ${tl.left}.`);
      lines.push(`<div class="lw-big">${head}</div>`);
      lines.push(`<div>${msg(S, tl)}</div>`);
      const ks = ['low0', 'high0', 'low1', 'high1'].filter(k => S.rec[k] != null);
      if (ks.length) lines.push(`<div><span class="lw-c">${T('你試過的組合：', 'Combinations you tried: ')}</span>` + ks.map(k => T(NAME[k][0], NAME[k][1]) + ' <b class="lw-y">' + S.rec[k] + '／' + N + '</b>').join('　') + '</div>');
      return lines.join('');
    },
    snapshot(S) { const tl = tally(S); return { Tm: S.Tm, cat: S.cat, run: S.run, u: +S.u.toFixed(2), over: tl.over, back: tl.back, done: tl.done, rec: Object.assign({}, S.rec) }; },
    draw(c, S) {
      const tl = tally(S), Sc = S.cat ? SC : S0;
      C3.backdrop(c, {});
      P.drawAxes(c, 1, G);
      P.drawCurve(c, S.cat ? 0.55 : 1, S0, { col: COLS.curve });
      if (S.cat) P.drawCurve(c, 1, SC, { col: COLS.catPath, lw: 4.6, shade: false, shadeCol: COLS.catPath });
      /* 起點／終點高度線（反應熱不變）與活化能箭頭 */
      P.levelLine(c, 1, G.ox, 678, S0.yR, COLS.curve, { lw: 1.6 });
      P.levelLine(c, 1, S0.xb, 678, S0.yE, COLS.curve, { lw: 1.6 });
      P.levelLine(c, 1, 96, S0.xp + 50, S0.yP, COLS.ea, { lw: 1.8 });
      P.vArrow(c, 1, 96, S0.yR, S0.yP, COLS.ea, { lw: 3 });
      C3.T(c, 1, T('活化能 Ea', 'Ea'), 108, S0.yP - 18, COLS.ea, 22, 'left', false, 170);
      if (S.cat) {
        P.levelLine(c, 1, 124, SC.xp + 50, SC.yP, COLS.catPath, { lw: 1.8 });
        P.vArrow(c, 1, 124, SC.yR, SC.yP, COLS.catPath, { lw: 3 });
        C3.T(c, 1, T('催化劑開的低山路', 'Catalyst\'s lower path'), SC.xp, SC.yP + 44, COLS.catPath, 22, 'center', false, 200);
      }
      P.vArrow(c, 1, 672, S0.yR, S0.yE, '#ff9ed2', { lw: 3, single: true });
      C3.T(c, 1, T('反應熱', 'ΔH'), 662, (S0.yR + S0.yE) / 2 - 36, '#ff9ed2', 22, 'right', false, 110);
      C3.T(c, 1, T('反應物', 'Reactants'), 136, S0.yR + 34, '#8fe9ff', 22, 'center', false, 120);
      C3.T(c, 1, T('生成物', 'Products'), 596, S0.yE + 34, '#ffb070', 22, 'center', false, 110);
      /* 分子：先畫在地上的，再畫在路上的 */
      const pl = plan({ e: S.e.length ? S.e : Array(N).fill(0), cat: S.cat });
      const items = pl.map(p => Object.assign({ p }, ballAt(S, p)));
      items.sort((a, b) => (a.glow - b.glow) || (a.y - b.y));
      items.forEach(b => P.drawBall(c, b.x, b.y, R, b.kind === 'R' ? COLS.react : COLS.prod, { glow: COLS.ea, glowA: 0.6 * b.glow }));
      /* 右側數據卡 */
      const px = 716, pw = 220, row = (lab, val, y, col) => { C3.T(c, 1, lab, px + 16, y, COLS.dim, 22, 'left', false, 110); C3.T(c, 1, val, px + pw - 16, y, col, 22, 'right', false, 100); };
      C3.panel(c, px, 60, pw, 440, { bg: 'rgba(13,32,26,0.9)' });
      row(T('溫度', 'Temp'), S.Tm === 'high' ? T('高', 'High') : T('低', 'Low'), 98, S.Tm === 'high' ? '#ff9ed2' : '#8fe9ff');
      row(T('催化劑', 'Catalyst'), S.cat ? T('有', 'Yes') : T('沒有', 'No'), 136, S.cat ? '#4ade80' : COLS.dim);
      c.save(); c.strokeStyle = 'rgba(246,243,234,0.25)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px + 20, 162); c.lineTo(px + pw - 20, 162); c.stroke(); c.restore();
      C3.T(c, 1, T('翻過山的分子', 'Made it over'), px + pw / 2, 206, '#cfdad5', 22, 'center', false, pw - 24);
      C3.T(c, 1, `${tl.over} / ${N}`, px + pw / 2, 270, '#ffb070', 48, 'center', true, pw - 24);
      row(T('滾回來的', 'Rolled back'), String(tl.back), 330, '#8fe9ff');
      row(T('還在路上', 'On the way'), String(tl.left), 368, '#cfdad5');
      P.drawBall(c, px + 34, 432, R + 2, COLS.react); C3.T(c, 1, T('反應物', 'Reactant'), px + 56, 434, '#cfdad5', 22, 'left', false, 140);
      P.drawBall(c, px + 34, 470, R + 2, COLS.prod); C3.T(c, 1, T('生成物', 'Product'), px + 56, 472, '#cfdad5', 22, 'left', false, 140);
    }
  });
})();
