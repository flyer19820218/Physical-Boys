/* ==================================================================
   chem2_lab_h2o2_1206_v1.js ｜ Tab 4 動手做「🧪 實驗台：雙氧水與二氧化錳」（key=h2o2、tab=tab4）
   依賴：work_5_kit、chem3_common、chem3_labkit（C3Lab.make）、chem2_mno2_1206_v1.js（window.C2Mno2：試管、試管架、藥匙、粉末、滴管、氣泡、泡沫、線香與復燃）、
         chem2_reuse_1206_v1.js（window.C2Reuse：鐵架、漏斗、濾紙、沿玻璃棒倒液、烘箱、天平、稱量紙）。本檔排在兩者後面載入。
   器材與操作一律呼叫 C2Mno2／C2Reuse 的函式，本檔不另畫器材（只畫卡片、膠囊、標籤這類版面文字）。
     藥匙：從上方伸到試管口正上方傾斜輕敲，粉末直直落下，不碰液面；滴管：垂直懸在管口正上方、不碰管壁，液滴垂直落下；
     線香：點著吹熄成火星，伸進管口內上方、不碰液面與泡沫；過濾：試管順時針傾斜、管口外翻唇貼玻璃棒、液面永遠水平、液流緊貼玻璃棒（AGENTS 3.2）。
   操作（按鈕式，照 3.5 版面：畫布→結果框→說明→按鈕）：
     ① 自己決定 A、B、C 三支試管各加「不加／二氧化錳／甘油」（預設 A 不加、B 二氧化錳、C 甘油，可改），按「加入」，看哪支冒泡、哪支更平靜；
     ② 自己按「線香→A／B／C」把帶火星的線香插進想測的試管，看哪支復燃（可三支都測）；
     ③ 自己按「過濾」「烘乾」「秤重」（要先有一支加了二氧化錳；過濾的是第一支加二氧化錳的試管），秤出 0.50 g，反應前也是 0.50 g；
     ④ 按「再用一次」（可按很多次）：同一份二氧化錳加進新的雙氧水，又大量冒泡，使用次數累加、質量讀數永遠 0.50 g。「重來」從頭再做。
     結果框記錄每支試管的選擇、冒泡與線香結果、秤重與使用次數，並依學生做過的操作寫出結論。
   和舊版差異：舊版是固定 A／B／C＋一顆「下一步」；本版讓學生自己配每支試管、自己決定線香插哪支、自己按過濾／烘乾／秤重、可無限次再用；
     器材全部換成與上方兩支動畫同款的 C2Mno2／C2Reuse（舊版的簡化畫法不再使用）；舊版實驗記錄表改成結果框裡的逐支記錄。
   【示意／簡化（黃區）】沿用 chem2_mno2、chem2_reuse 的黃區①～⑨（器材比例、液量 1/3 管、加料數量、時間壓縮、
     過濾 7 秒＝真實幾分鐘、烘乾 105 °C 快轉、秤重 0.50 g 取自簡報、稱量紙 0.36 g 示意、沒畫沖洗試管）。本檔另加：
     ⑩ 加料過程快慢、先後（依 A→B→C）是示意；沒加東西的試管畫偶爾一顆極小氣泡（誇大），加甘油後完全不冒泡；甘油紋影這裡省略。
     ⑪ 過濾的是「第一支加二氧化錳的試管」；若有兩支以上加二氧化錳，只過濾其中一支（0.50 g 當作該份全部）。
     ⑫ 「再用一次」每次都假設已過濾、烘乾、秤重並收回完整的 0.50 g（真實會有少量損失，課本當作質量不變）；
        每次開頭用「過濾›烘乾›秤重」膠囊快速閃過一圈代替，不再重畫；讀數固定 0.50 g。
     ⑬ 帶火星線香一律每支新的、各自插入；B 復燃時間縮短；沒有二氧化錳的試管不會復燃（和動畫相同的假設）。
   字級：畫布文字 22px 以上；按鈕 18px／44px。無 Math.random（氣泡／粉末皆 W5.hash，時間由 S.clock 決定）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof C3Lab === 'undefined' || typeof C3 === 'undefined' || typeof W5 === 'undefined' || !window.C2Mno2 || !window.C2Reuse) return;
  const T = C3Lab.T, M = window.C2Mno2, R = window.C2Reuse;
  const ML = M.LAYOUT, MC = M.COLS, RL = R.LAYOUT;
  const ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const COL = C3.COL, ct = C3.T, cp = C3.P;
  const BENCH = ML.BENCH, TX = ML.TX, TB = ML.TB, SP = ML.SPOON_POUR, LEG = ML.LEG, NOTE_T = ML.NOTE;
  const FIL = RL.FIL, BEAK = RL.BEAK, STAND = RL.STAND, ROD = RL.ROD, OV = RL.OV, BAL = RL.BAL, WG0 = RL.WG0, STG = RL.STG, NOTE_R = RL.NOTE, ROWS = RL.ROWS, STAMP_R = RL.STAMP;
  const OVC = (OV.door.x0 + OV.door.x1) / 2;
  const G = TX.map(x => M.tubeGeo(x, TB));
  const LET = 'ABC';
  const PICKS = [
    { id: 'none', zh: '不加', en: 'nothing' },
    { id: 'mno2', zh: '二氧化錳', en: 'MnO₂' },
    { id: 'gly', zh: '甘油', en: 'glycerin' }
  ];
  const pickName = id => { const p = PICKS.find(q => q.id === id); return T(p.zh, p.en); };

  /* ══════════════ 各場景時間（scene 秒＝實際秒×spd） ══════════════ */
  const SC = { filter: { spd: 1.25, end: 11.9 }, dry: { spd: 1.25, end: 12.2 }, weigh: { spd: 1.15, end: 10.6 }, reuse: { spd: 1, end: 10.2 } };
  const real = k => SC[k].end / SC[k].spd;
  /* 加料工作時刻（相對該工作開始） */
  const SPOON = { dur: 3.9, step: 3.5, pour: 1.4, pdur: 1.1 };
  const DROPJ = { dur: 6.3, step: 5.8, drops: [1.8, 2.7, 3.6] };
  const tmnOff = i => SPOON.pour + Math.sqrt(2 * (G[i].surfY - (SP.y + 11)) / 900);   /* 第一粒粉末入水 */
  const SP_OFF = TX.map((x, i) => x - TX[1]);                                          /* 藥匙隨試管平移 */
  const SPLINT_DUR = 5.0, RELIT = 4.2;

  function init() {
    return {
      pick: ['none', 'mno2', 'gly'], added: false, jobs: [], addEnd: 0,
      sp: [null, null, null],
      view: 'tubes', vt0: 0, src: -1,
      fil: false, dry: false, wei: false, nWei: 0,
      uses: 1, ruCounted: true, log: [],
      clock: 0
    };
  }
  const jobOf = (S, i) => S.jobs.find(j => j.i === i);
  const addDone = S => S.added && S.clock >= S.addEnd;
  const sceneU = S => (S.clock - S.vt0) * (SC[S.view] ? SC[S.view].spd : 1);
  const sceneRun = S => S.view !== 'tubes' && S.clock - S.vt0 < real(S.view);
  const busy = S => (S.added && S.clock < S.addEnd) || sceneRun(S) || S.sp.some(t => t != null && S.clock - t < SPLINT_DUR && false);
  const firstMn = S => S.pick.indexOf('mno2');
  const hasMn = S => firstMn(S) >= 0;
  /* 再用一次：試管位置 */
  const TX4 = 200, G4 = M.tubeGeo(TX4, TB);
  const WP4 = { x: 450, y: 440 };
  const RU = { sc: [1.8, 2.4], mv: [2.5, 3.4], tp: [3.4, 3.7], pour0: 3.6, lv: [4.9, 5.8] };
  const POUR4 = { x: TX4 + (SP.x - TX[1]), y: SP.y, ang: SP.ang };
  const tip4 = M.spoonTip(POUR4.x, POUR4.y, POUR4.ang);
  const T_MN4 = RU.pour0 + Math.sqrt(2 * (G4.surfY - (tip4.y + 2)) / 900);

  /* 每支試管的現況（給狀態膠囊、結果框用） */
  function tubeObs(S, i) {
    const at = S.clock, job = jobOf(S, i), pk = S.pick[i];
    if (!S.added) return null;
    if (pk === 'mno2' && job) return at >= job.t0 + tmnOff(i) + 0.3 ? 'fizz' : (at >= job.t0 ? 'adding' : 'wait');
    if (pk === 'gly' && job) return at >= job.t0 + DROPJ.drops[0] + 0.45 ? 'calm' : (at >= job.t0 ? 'adding' : 'wait');
    return 'rare';
  }
  function splintRes(S, i) {
    const t0 = S.sp[i]; if (t0 == null) return null;
    const v = S.clock - t0, mn = S.pick[i] === 'mno2';
    if (mn) return v >= RELIT ? 'relit' : (v >= 3.2 ? 'bright' : 'in');
    return v >= 3.4 ? 'same' : 'in';
  }

  /* ══════════════ 共用：卡片、膠囊 ══════════════ */
  function noteCard(c, box, lines, u) {
    C3.panel(c, box.x, box.y, box.w, box.h, { bg: 'rgba(11,26,21,0.85)' });
    lines.forEach((ln, i) => {
      if (!ln) return;
      const la = ease(seg(u, ln[3], ln[3] + 0.5)), y = ln[4] || (box.y + 26 + i * 32);
      if (ln[0] === '#eq') { eqLine(c, la, box.x + 16, y); return; }
      ct(c, la, T(ln[0], ln[1]), box.x + 16, y, ln[2], 22, 'left', false, box.w - 32);
    });
  }
  function eqLine(c, a, x, y) {
    if (a <= 0.02) return;
    let xx = x;
    [['2H₂O₂', MC.react], [' → ', MC.white], ['2H₂O + O₂', MC.prod]].forEach(p => { xx += ct(c, a, p[0], xx, y, p[1], 24, 'left', true); });
  }
  const STAGES = [['過濾', 'Filter'], ['烘乾', 'Dry'], ['秤重', 'Weigh'], ['再用', 'Reuse']];
  function stageCard(c, n, sweep, t) {
    C3.panel(c, STG.x, STG.y, STG.w, STG.h, { bg: 'rgba(11,26,21,0.85)' });
    const strs = STAGES.map(p => T(p[0], p[1])), tws = strs.map(x => W5.tw(c, x, 22, false)), gap = 18;
    const pad = Math.max(8, Math.min(12, (STG.w - 24 - tws.reduce((m, w) => m + w, 0) - 3 * gap) / 8)), ws = tws.map(w => w + 2 * pad);
    const total = ws.reduce((m, w) => m + w, 0) + gap * 3, y = STG.y + STG.h / 2;
    let x = STG.x + (STG.w - total) / 2;
    strs.forEach((str, i) => {
      const cur = i + 1 === n, sw = sweep ? sweep[i] : 0, done = i + 1 < n;
      const hot = Math.max(cur ? 1 : 0, sw);
      const col = hot > 0.5 ? MC.fast : done ? MC.white : MC.dim;
      c.save();
      if (hot > 0.02) W5.glow(c, x + ws[i] / 2, y, 44, MC.fast, 0.22 * hot * (0.8 + 0.2 * Math.sin(t * 3)));
      c.fillStyle = hot > 0.02 ? W5.rgba(MC.fast, 0.22 * hot) : 'rgba(23,51,42,0.6)';
      W5.rr(c, x, y - 17, ws[i], 34, 17); c.fill();
      c.lineWidth = 2; c.strokeStyle = W5.rgba(hot > 0.5 ? MC.fast : '#a3b8b0', hot > 0.5 ? 1 : 0.5); c.stroke();
      c.restore();
      ct(c, 1, str, x + ws[i] / 2, y, col, 22, 'center', false);
      x += ws[i];
      if (i < 3) {
        c.save(); c.fillStyle = 'rgba(246,243,234,0.55)'; c.beginPath(); c.moveTo(x + 7, y - 6); c.lineTo(x + 15, y); c.lineTo(x + 7, y + 6); c.closePath(); c.fill(); c.restore();
        x += gap;
      }
    });
  }
  const swap = (u, a) => [1 - ease(seg(u, a - 0.3, a)), ease(seg(u, a, a + 0.3))];

  /* ══════════════ 場景 1：三支試管（加料、線香） ══════════════ */
  const PILL = { rare: ['偶爾小氣泡', 'Rare bubbles', 'dim'], fizz: ['大量冒泡', 'Fizzing hard', 'fast'], calm: ['更平靜', 'Even calmer', 'white'],
    adding: ['加入中…', 'Adding…', 'eq'], wait: ['等著加入', 'Waiting', 'dim'], relit: ['復燃！', 'Relights!', 'eq'], bright: ['火星變亮', 'Glows brighter', 'eq'],
    same: ['火星沒變', 'No change', 'white'], inn: ['線香伸入中', 'Splint going in', 'dim'], pre: ['待加入', 'Not added yet', 'dim'] };
  function tubePill(S, i) {
    const sr = splintRes(S, i);
    let key;
    if (sr) key = sr === 'in' ? 'inn' : sr;
    else { const ob = tubeObs(S, i); key = ob || 'pre'; }
    return PILL[key];
  }
  function legend(c, S) {
    C3.panel(c, LEG.x, LEG.y, LEG.w, LEG.h, { bg: 'rgba(11,26,21,0.85)' });
    for (let i = 0; i < 3; i++) {
      const y = LEG.y + 28 + i * 52, bx = LEG.x + 28, pk = S.pick[i];
      c.fillStyle = '#f1ede2'; c.beginPath(); c.arc(bx, y, 17, 0, TAU); c.fill();
      c.save(); c.font = W5.font(22, true); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = MC.ink; c.fillText(LET[i], bx, y + 1); c.restore();
      const txt = pk === 'none' ? T('只有雙氧水', 'H₂O₂ only') : pk === 'mno2' ? T('加二氧化錳（黑色粉末）', '+ MnO₂ (black powder)') : T('加幾滴甘油', '+ glycerin drops');
      ct(c, 1, txt, LEG.x + 56, y, pk === 'none' ? MC.white : MC.cat, 22, 'left', false, 262);
      if (i < 2) { c.save(); c.globalAlpha *= 0.5; c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1; c.beginPath(); c.moveTo(LEG.x + 14, y + 26); c.lineTo(LEG.x + LEG.w - 14, y + 26); c.stroke(); c.restore(); }
      const pl = tubePill(S, i);
      cp(c, 1, T(pl[0], pl[1]), LEG.x + LEG.w - 14, y, MC[pl[2]], 22, 'right', false, 200);
    }
  }
  function tubeHint(S) {
    if (!S.added) return [['先選好 A、B、C 各加什麼', 'First choose what goes into A, B, C', MC.eq], ['再按下面的「加入」', 'Then press "Add"', MC.white], ['氣泡就是氧氣 O₂', 'The bubbles are oxygen, O₂', MC.prod], ['帶火星的線香可以檢驗氧氣', 'A glowing splint tests for O₂', MC.white]];
    return [['#eq'], ['氣泡就是氧氣 O₂', 'The bubbles are oxygen, O₂', MC.prod], ['帶火星的線香：氧氣助燃，會復燃', 'Glowing splint: oxygen helps it burn', MC.eq], ['伸進管口內上方，不碰液面', 'Held just inside the mouth', MC.white]];
  }
  function tubesScene(c, S) {
    const at = S.clock;
    C3.backdrop(c, { bench: BENCH });
    M.rack(c, { part: 'back' });
    G.forEach((g, i) => {
      const job = jobOf(S, i), opt = { a: 1, t: at, glint: (at * 0.12 + i * 0.31) % 1 };
      const tmn = job && job.kind === 'mno2' ? job.t0 + tmnOff(i) : 1e9, tauB = at - tmn;
      if (job && job.kind === 'mno2' && tauB > 0) {
        const mx = ease(clamp01(tauB / 1.6));
        opt.murk = mx; opt.bed = ease(clamp01(tauB / 1.2));
        opt.inner = (cc, gg) => {
          M.bubbleField(cc, gg, tauB, { rate: ease(clamp01(tauB / 0.8)), seed: 7 + i * 3, n: 38, top: M.foamTop(gg, tauB) + 6 });
          M.foam(cc, gg, M.foamTop(gg, tauB), at, { seed: 3 + i, grey: 0.5 * mx });
        };
        W5.glow(c, g.x, g.surfY - 40, 90, MC.fast, 0.2 * ease(clamp01(tauB / 1)));
      } else {
        const calm = job && job.kind === 'gly' && at > job.t0 + DROPJ.drops[0] + 0.45;
        opt.inner = (cc, gg) => {
          if (!calm) M.rareBubbles(cc, gg, at, { seed: 11 + i * 17 });
          if (job && job.kind === 'gly') DROPJ.drops.forEach(d0 => M.ripple(cc, gg, (at - job.t0 - d0 - 0.45) / 0.7));
        };
      }
      M.tube(c, g, opt);
    });
    M.rack(c, { part: 'front' });
    G.forEach((g, i) => M.tag(c, 1, LET[i], g.x, ML.TAG_Y[0]));
    /* 藥匙（二氧化錳）、滴管（甘油） */
    S.jobs.forEach(job => {
      const v = at - job.t0, i = job.i, g = G[i];
      if (v < 0) return;
      if (job.kind === 'mno2') {
        const inK = ease(seg(v, 0, 1.0)), outK = ease(seg(v, 2.8, 3.8));
        const tilt = ease(seg(v, 1.0, 1.4)) * (1 - ease(seg(v, 2.6, 3.0)));
        const tap = v > 1.4 && v < 2.6 ? Math.sin(seg(v, 1.4, 2.6) * Math.PI * 8) * 0.06 : 0;
        const ang = lerp(-0.25, SP.ang, tilt) + tap, sx = SP.x + SP_OFF[i], sy = lerp(-40, SP.y, inK) - 230 * outK;
        const tip = M.spoonTip(sx, SP.y, SP.ang), tp = v - SPOON.pour;
        if (tp > 0) M.powder(c, tip.x + 2, tip.y + 2, g.surfY, g.innerBot - 8, tp, { dur: SPOON.pdur, seed: 5 + i });
        if (v < SPOON.dur) M.spatula(c, sx, sy, ang, { load: 1 - seg(v, 1.45, 1.45 + SPOON.pdur) });
      } else {
        const dIn = ease(seg(v, 0, 1.2)), dOut = ease(seg(v, 5.0, 6.2));
        const tipY = lerp(-60, ML.DROP_TIP_Y, dIn) - 260 * dOut, times = DROPJ.drops.map(d => job.t0 + d);
        const sq = times.reduce((m, d0) => Math.max(m, Math.sin(Math.PI * seg(at, d0 - 0.4, d0 + 0.15))), 0);
        if (v < DROPJ.dur) {
          M.drops(c, TX[i], tipY, g.surfY, times, at, {});
          M.dropper(c, TX[i], tipY, { squeeze: sq, fill: 0.55 - 0.08 * times.filter(d => at > d).length });
        }
      }
    });
    /* 線香 */
    G.forEach((g, i) => {
      const t0 = S.sp[i]; if (t0 == null) return;
      const v = at - t0, mn = S.pick[i] === 'mno2';
      const a = ease(seg(v, 0, 0.6)), burn = 1 - ease(seg(v, 0.8, 1.4)), k = ease(seg(v, 1.8, 3.0));
      let ember = seg(v, 0.9, 1.3), smoke = ember, flame = 0;
      if (mn) {
        ember += 0.9 * ease(seg(v, 3.2, 4.0));
        if (v > RELIT) { ember = 1.9 * (1 - seg(v, RELIT, RELIT + 0.5)) + 0.6; flame = ease(seg(v, RELIT, RELIT + 0.45)); smoke = 1 - flame; }
      }
      const p = M.splintPose(g.x, k);
      M.splint(c, p.x, p.y, p.ang, { a, ember, smoke, flame: Math.max(flame, burn), t: at, seed: i * 2.3 });
      if (burn > 0.02 && burn < 0.98) C3.smoke(c, p.x, p.y - 10, at, { a: Math.sin(Math.PI * burn) * 0.9, n: 5, h: 40, r: 6, spread: 12, col: '#cfd8d3', speed: 1.1 });
      if (mn) M.flameBurst(c, p.x, p.y, seg(v, RELIT - 0.05, RELIT + 0.85));
    });
    legend(c, S);
    noteCard(c, NOTE_T, tubeHint(S).map((l, i) => l[0] === '#eq' ? ['#eq', '', null, 0.0] : [l[0], l[1], l[2], 0.0]), 9);
    /* 蓋章與標題、字幕 */
    C3.title(c, 1, T('動手做：三支試管', 'Hands-on: three test tubes'));
    let cap;
    if (!S.added) cap = T('選好 A、B、C 各加什麼，再按「加入」', 'Choose what goes into A, B, C, then press "Add"');
    else if (!addDone(S)) {
      const j = S.jobs.filter(q => S.clock >= q.t0 && S.clock < q.t0 + q.dur).pop();
      cap = j ? (j.kind === 'mno2' ? T(`藥匙伸到 ${LET[j.i]} 管口上方，倒入少量黑色二氧化錳`, `The spatula tips a little black MnO₂ into ${LET[j.i]}`)
        : T(`滴管垂直懸在 ${LET[j.i]} 管口正上方、不碰管壁，滴入幾滴甘油`, `A dropper held straight above ${LET[j.i]} adds glycerin`)) : T('加入中……', 'Adding…');
    } else if (S.sp.some(t => t != null)) cap = T('帶火星的線香伸進管口內上方：不碰液面，也不碰泡沫', 'A glowing splint just inside each mouth: clear of liquid and foam');
    else cap = T('看看哪一支冒泡最多、哪一支最平靜；再試試帶火星的線香', 'Which tube fizzes most? Which is calmest? Now try a glowing splint');
    C3.caption(c, 1, cap, COL.yellow);
    const relitAny = S.sp.some((t, i) => t != null && S.pick[i] === 'mno2' && S.clock - t >= RELIT + 0.4);
    if (relitAny) C3.stamp(c, T('復燃＝有大量氧氣', 'Relit = lots of O₂'), 670, 440, MC.prod, clamp01((S.clock - Math.min.apply(null, S.sp.filter(t => t != null)) - RELIT) / 0.6), 1, 24, 300);
  }

  /* ══════════════ 場景 2：過濾（同 reuse 第 1 步） ══════════════ */
  const S1 = { paper: [0.3, 1.3], rod: [1.1, 1.9], lbl: [0.8, 2.5], tin: [2.4, 2.9], app: [2.9, 4.3], pour: [4.4, 8.4], back: [8.6, 9.8], drain: [5.0, 11.6] };
  const TUBE_FROM = { x: 150, y: 196, ang: 0.15 };
  function s1state(u) {
    const pf = ease(seg(u, S1.pour[0], S1.pour[1])), dr = ease(seg(u, S1.drain[0], S1.drain[1]));
    const V = Math.max(0, pf - dr);
    return { pf, dr, V, ys: R.funnelLevel(Math.min(0.5, V)) };
  }
  function rig(c, o) {
    const a = o.a, t = o.t, st = o.st;
    R.stand(c, { a, part: 'back' });
    const bk = C3.beaker(c, BEAK.cx, BEAK.botY, BEAK.w, BEAK.h, { a, level: 0.05 + 0.2 * st.dr, liq: 'rgba(186,226,248,0.28)', t, wob: 0.8 });
    R.funnel(c, { a, part: 'back', stemLiq: o.stemLiq });
    const film = st.dr > 0.001 && st.dr < 0.995 ? Math.min(1, (1 - st.dr) * 4) * Math.min(1, st.dr * 20) : 0;
    C3.withA(c, a, () => R.filtrateFilm(c, BEAK.cx - BEAK.w / 2 + 3.5, FIL.tip - 2, bk.surfY, t, film));
    if (o.paperA > 0.02) {
      R.paperCone(c, FIL.x, FIL.paperTop + (o.paperDy || 0), { a: a * o.paperA, dep: st.pf, wet: o.wet == null ? 1 : o.wet, t });
      if (!o.paperDy) C3.withA(c, a, () => R.funnelLiquid(c, st.ys, {}));
    }
    R.funnel(c, { a, part: 'front' });
    R.stand(c, { a, part: 'front' });
    return bk;
  }
  function filterScene(c, S) {
    const u = sceneU(S), t = S.clock;
    C3.backdrop(c, { bench: BENCH });
    const st = s1state(u);
    const paperDy = -70 * (1 - ease(seg(u, S1.paper[0], S1.paper[1])));
    const paperA = ease(seg(u, S1.paper[0], S1.paper[0] + 0.4));
    rig(c, { a: 1, t, st, paperA, paperDy: paperDy < -0.5 ? paperDy : 0, stemLiq: st.dr > 0 && st.dr < 0.99 ? Math.min(1, st.V * 6 + 0.3) : 0 });
    const rodIn = ease(seg(u, S1.rod[0], S1.rod[1]));
    const pp = seg(u, S1.pour[0], S1.pour[1]);
    const dx = ROD.bx - ROD.tx, dy = ROD.by - ROD.ty, ln = Math.hypot(dx, dy), dl = -(1 - rodIn) * 80;
    const rod = { tx: ROD.tx + dx / ln * dl, ty: ROD.ty + dy / ln * dl, bx: ROD.bx + dx / ln * dl, by: ROD.by + dy / ln * dl };
    const flowingNow = u > S1.pour[0] + 0.04 && u < S1.pour[1] - 0.06;
    if (flowingNow && st.ys > ROD.by + 1) {
      c.save(); c.strokeStyle = R.COLS.liqBTop; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(ROD.bx + 1, ROD.by); c.lineTo(FIL.x - R.rPaper(st.ys) + 4, st.ys); c.stroke(); c.restore();
    }
    const tubeA = ease(seg(u, S1.tin[0], S1.tin[1])) * (1 - ease(seg(u, 9.4, 9.9)));
    const tin = { x: TUBE_FROM.x - 120 * (1 - ease(seg(u, S1.tin[0], S1.tin[1]))), y: TUBE_FROM.y, ang: TUBE_FROM.ang };
    R.glassRod(c, rod.tx, rod.ty, rod.bx, rod.by, rodIn);
    R.pourAlongRod(c, {
      a: tubeA, drawRod: false, t, from: u < S1.app[0] ? tin : TUBE_FROM, to: { x: 120, y: 150, ang: 0.2 },
      app: seg(u, S1.app[0], S1.app[1]), pour: ease(pp), back: seg(u, S1.back[0], S1.back[1]),
      endY: Math.min(st.ys, ROD.by)
    });
    const la = ease(seg(u, S1.lbl[0], S1.lbl[0] + 0.4)) * (1 - ease(seg(u, S1.lbl[1] - 0.4, S1.lbl[1])));
    if (la > 0.02) C3.withA(c, la, () => {
      c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 1.4;
      [[196, 236, FIL.x - 46, 232], [196, 296, FIL.x - 34, 248], [214, 404, BEAK.cx - BEAK.w / 2, 404], [440, 196, STAND.rodX - 30, FIL.ringY - 2], [440, 112, ROD.tx - 6, ROD.ty + 18]].forEach(q => {
        c.beginPath(); c.moveTo(q[0] + (q[0] < 300 ? 36 : -44), q[1]); c.lineTo(q[2], q[3]); c.stroke();
      });
    });
    cp(c, la, T('漏斗', 'Funnel'), 196, 236, MC.white, 22, 'center', false, 120);
    cp(c, la, T('濾紙', 'Paper'), 196, 296, MC.white, 22, 'center', false, 120);
    cp(c, la, T('燒杯', 'Beaker'), 214, 404, MC.white, 22, 'center', false, 120);
    cp(c, la, T('鐵環', 'Ring'), 440, 196, MC.white, 22, 'center', false, 120);
    cp(c, la, T('玻璃棒', 'Glass rod'), 440, 112, MC.white, 22, 'center', false, 150);
    cp(c, ease(seg(u, 2.5, 2.9)) * (1 - ease(seg(u, 3.0, 3.3))), T(`試管 ${LET[S.src]}`, `Tube ${LET[S.src]}`), 72, 300, MC.cat, 22, 'center', false, 130);
    stageCard(c, 1, null, t);
    noteCard(c, NOTE_R, [
      ['濾紙摺成圓錐，緊貼漏斗壁', 'Paper cone hugs the funnel', MC.white, 0.8], ['濾紙邊緣低於漏斗口', 'Paper edge below the rim', MC.white, 1.6],
      ['漏斗尖端靠著燒杯內壁', 'Stem tip on the beaker wall', MC.white, 2.4], ['液面低於濾紙邊緣', 'Liquid below the paper edge', MC.eq, 5.6],
      ['黑色 MnO₂ 留在濾紙上', 'Black MnO₂ stays on paper', MC.cat, 9.0]
    ].map((l, i) => [l[0], l[1], l[2], l[3], ROWS[i]]), u);
    C3.stamp(c, T('MnO₂ 留在濾紙上', 'MnO₂ caught on paper'), STAMP_R.x, STAMP_R.y, MC.cat, seg(u, 10.2, 10.8), 1, 24, 360);
    C3.title(c, 1, T('過濾取出二氧化錳', 'Filter out the MnO₂'));
    const [o1, o2] = swap(u, 4.2), [p1, p2] = swap(u, 8.8);
    C3.caption(c, o1 * ease(seg(u, 0.3, 0.8)), T('鐵環托住漏斗，濾紙摺成圓錐貼緊漏斗壁，漏斗尖端靠著燒杯內壁', 'Ring holds the funnel; paper cone on the wall; stem tip on the beaker wall'), COL.yellow);
    C3.caption(c, o2 * p1, T('試管順時針傾斜、管口貼著玻璃棒，液體沿玻璃棒流進漏斗', 'Tilt the tube, lip on the rod: the liquid runs down the rod'), COL.yellow);
    C3.caption(c, p2, T('黑色二氧化錳留在濾紙上，無色濾液沿燒杯內壁流下', 'Black MnO₂ stays on the paper; clear filtrate runs into the beaker'), COL.yellow);
  }

  /* ══════════════ 場景 3：烘乾（同 reuse 第 2 步） ══════════════ */
  function dryScene(c, S) {
    const u = sceneU(S), t = S.clock;
    C3.backdrop(c, { bench: BENCH });
    const rigA = 1 - ease(seg(u, 1.7, 2.4));
    const st = { pf: 1, dr: 1, V: 0, ys: FIL.apex };
    const lift = ease(seg(u, 0.4, 1.6)), mv = ease(seg(u, 1.9, 3.0)), unf = ease(seg(u, 3.0, 4.2));
    const tA = ease(seg(u, 4.8, 5.3)), tB = ease(seg(u, 5.3, 6.1)), tC = ease(seg(u, 6.1, 6.6));
    const wgx = lerp(WG0.x, OVC, tB), wgy = lerp(lerp(WG0.y, 330, tA), OV.shelfY, tC);
    const open = ease(seg(u, 3.6, 4.6)) * (1 - ease(seg(u, 6.8, 7.6)));
    const heat = ease(seg(u, 7.6, 8.2)), temp = lerp(25, 105, ease(seg(u, 7.6, 9.0)));
    const wet = 1 - ease(seg(u, 8.4, 11.0));
    const ovA = ease(seg(u, 0.1, 0.9)), wgA = ease(seg(u, 1.8, 2.4));
    const coneX = lerp(FIL.x, WG0.x, mv), coneTop = lerp(FIL.paperTop - 110 * lift, WG0.y - 12 - (FIL.apex - FIL.paperTop) * 0.35, mv);
    const inside = cc => {
      R.watchGlass(cc, wgx, wgy, { a: wgA });
      if (unf > 0.02) R.paperDisk(cc, wgx, wgy, { a: wgA * unf, dep: 1, wet, t });
      if (heat > 0.02 && wet > 0.02 && wgx < OV.x1) C3.smoke(cc, wgx, wgy - 22, t, { a: heat * wet * 0.9, n: 6, h: 90, r: 5, spread: 14, col: '#d8e4e0', speed: 0.5 });
    };
    R.oven(c, { a: ovA, open, heat, temp, t, inside });
    rig(c, { a: rigA, t, st, paperA: 0 });
    if (unf < 0.98) R.paperCone(c, coneX, coneTop, { a: 1 - unf, dep: 1, wet: 1, t, sq: unf });
    const ca = ease(seg(u, 7.8, 8.3));
    R.ovenClock(c, 420, 250, (u - 7.8) * TAU * 1.1, ca);
    cp(c, ca, T('烘乾（時間快轉）', 'Drying (sped up)'), 420, 312, MC.eq, 22, 'center', false, 230);
    cp(c, ease(seg(u, 0.3, 0.8)) * (1 - ease(seg(u, 2.6, 3.0))), T('烘箱', 'Oven'), 146, 140, MC.white, 22, 'center', false, 120);
    cp(c, ease(seg(u, 2.6, 3.0)) * (1 - ease(seg(u, 4.6, 5.0))), T('表玻璃', 'Watch glass'), WG0.x, 384, MC.white, 22, 'center', false, 170);
    stageCard(c, 2, null, t);
    noteCard(c, NOTE_R, [
      ['取下濾紙，攤在表玻璃上', 'Paper spread on watch glass', MC.white, 2.8], ['放進烘箱，關上門', 'Into the oven, door shut', MC.white, 6.4],
      ['約 105 °C 把水分烘乾', 'About 105 °C dries it', MC.prod, 8.0], ['剩下乾燥的黑色 MnO₂', 'Dry black MnO₂ is left', MC.cat, 10.4]
    ].map((l, i) => [l[0], l[1], l[2], l[3], ROWS[i]]), u);
    C3.stamp(c, T('烘乾完成', 'Dried'), STAMP_R.x, STAMP_R.y, MC.prod, seg(u, 10.8, 11.4), 1, 24, 300);
    C3.title(c, 1, T('烘乾', 'Dry it'));
    const [o1, o2] = swap(u, 5.0);
    C3.caption(c, o1 * ease(seg(u, 0.3, 0.8)), T('從漏斗取下濾紙，攤開在表玻璃上', 'Lift out the filter paper and open it on a watch glass'), COL.yellow);
    C3.caption(c, o2, T('放進烘箱烘乾，把水分趕走，只留下二氧化錳', 'Dry it in the oven: the water leaves, the MnO₂ stays'), COL.yellow);
  }

  /* ══════════════ 場景 4：秤重（同 reuse 第 3 步） ══════════════ */
  const S3 = { paper: [1.0, 2.0], tare: [2.8, 3.25], scoop: [3.6, 4.2], move: [4.3, 5.3], tip: [5.3, 5.6], pour0: 5.5, dur: 1.1, leave: [6.9, 7.8] };
  const WG3 = { x: 470, y: 446 }, POUR3 = { x: 262, y: 336, ang: -0.62 }, PILE3_Y = BAL.panY - 5;
  function landedFrac(tp, n, dur, seed, y0, surfY) {
    if (tp <= 0) return 0;
    let m = 0; const tHit = Math.sqrt(2 * Math.max(1, surfY - y0) / 900);
    for (let i = 0; i < n; i++) { const rel = dur * hash(seed + i * 4.37); if (tp - rel >= tHit + 0.01) m++; }
    return m / n;
  }
  function spoonPath(u, sc, mv, tp, lv, from, to) {
    const dip = Math.sin(Math.PI * seg(u, sc[0], sc[1])) * 8;
    const m = ease(seg(u, mv[0], mv[1])), tilt = ease(seg(u, tp[0], tp[1]));
    const tap = (u > tp[1] && u < tp[1] + 1.1) ? Math.sin((u - tp[1]) * Math.PI * 7.3) * 0.06 : 0;
    const out = ease(seg(u, lv[0], lv[1]));
    return { x: lerp(from.x, to.x, m) + 60 * out, y: lerp(from.y + dip, to.y, m) - Math.sin(Math.PI * m) * 40 - 190 * out, ang: lerp(lerp(from.ang, -0.25, m), to.ang, tilt) + tap };
  }
  function weighScene(c, S) {
    const u = sceneU(S), t = S.clock;
    C3.backdrop(c, { bench: BENCH });
    const tp = u - S3.pour0, tip = M.spoonTip(POUR3.x, POUR3.y, POUR3.ang);
    const lf = landedFrac(tp, 22, S3.dur, 13, tip.y + 2, PILE3_Y);
    const paperOn = seg(u, S3.paper[0], S3.paper[1]) >= 1, tared = u >= S3.tare[0] + 0.3;
    let reading = 0;
    if (!tared) reading = paperOn ? (u < S3.paper[1] + 0.5 ? 0.36 + (hash(Math.floor(u * 9)) - 0.5) * 0.04 : 0.36) : 0;
    else {
      reading = 0.5 * lf;
      if (lf > 0 && u < S3.pour0 + S3.dur + 0.9) reading += (hash(Math.floor(u * 9) + 7) - 0.5) * 0.02;
      reading = Math.max(0, Math.round(reading * 100) / 100);
      if (lf >= 1 && u >= S3.pour0 + S3.dur + 0.9) reading = 0.5;
    }
    const settle = S3.pour0 + S3.dur + 0.9;
    const flash = u > settle ? 1 - seg(u, settle, settle + 0.9) : (u > S3.tare[0] + 0.3 && u < S3.tare[0] + 1.0 ? 1 - seg(u, S3.tare[0] + 0.3, S3.tare[0] + 1.0) : 0);
    const press = Math.sin(Math.PI * seg(u, S3.tare[0], S3.tare[1]));
    R.balance(c, { a: ease(seg(u, 0, 0.6)), reading, press, flash, t });
    const pd = ease(seg(u, S3.paper[0], S3.paper[1]));
    R.weighPaper(c, BAL.cx, lerp(BAL.panY - 130, BAL.panY - 4, pd), { a: ease(seg(u, S3.paper[0], S3.paper[0] + 0.3)) });
    if (pd >= 1) R.pile(c, BAL.cx, PILE3_Y, lf, { w: 32, h: 13, t });
    const wgA = ease(seg(u, 0.2, 0.8)), scooped = ease(seg(u, S3.scoop[0] + 0.1, S3.scoop[1]));
    R.watchGlass(c, WG3.x, WG3.y, { a: wgA });
    R.paperDisk(c, WG3.x, WG3.y, { a: wgA, dep: 1 - scooped * 0.97, wet: 0, t });
    const sp = spoonPath(u, S3.scoop, S3.move, S3.tip, S3.leave, { x: WG3.x + 6, y: WG3.y - 18, ang: -2.74 }, POUR3);
    const spA = ease(seg(u, 3.2, 3.6)) * (1 - ease(seg(u, S3.leave[1] - 0.3, S3.leave[1])));
    if (tp > 0) M.powder(c, tip.x + 2, tip.y + 2, PILE3_Y, PILE3_Y + 0.5, tp, { dur: S3.dur, seed: 13, n: 22, spread: 4 });
    M.spatula(c, sp.x, sp.y, sp.ang, { a: spA, load: scooped * (1 - seg(u, S3.pour0, S3.pour0 + S3.dur)) });
    cp(c, ease(seg(u, 1.4, 1.8)) * (1 - ease(seg(u, 2.6, 3.0))), T('稱量紙', 'Weighing paper'), BAL.cx, 300, MC.white, 22, 'center', false, 200);
    cp(c, ease(seg(u, 0.4, 0.8)) * (1 - ease(seg(u, 2.6, 3.0))), T('電子天平', 'Balance'), BAL.cx, 252, MC.white, 22, 'center', false, 200);
    cp(c, ease(seg(u, S3.tare[0], S3.tare[0] + 0.3)) * (1 - ease(seg(u, 4.0, 4.4))), T('歸零 → 0.00 g', 'TARE → 0.00 g'), BAL.cx + 112, 300, MC.react, 22, 'center', true, 220);
    stageCard(c, 3, null, t);
    noteCard(c, NOTE_R, [['先放稱量紙，按「歸零」', 'Weighing paper, then TARE', MC.white, 1.2], ['再倒上烘乾的 MnO₂', 'Then add the dried MnO₂', MC.white, 3.8], null, null,
      ['化學性質呢？再用一次試試', 'Does it still work? Try again', MC.dim, 9.8]].map((l, i) => l && [l[0], l[1], l[2], l[3], ROWS[i]]), u);
    const r3 = ease(seg(u, 7.6, 8.1)), r4 = ease(seg(u, 8.1, 8.6));
    ct(c, r3, T('反應前', 'Before'), NOTE_R.x + 16, ROWS[2], MC.white, 22, 'left', false, 200);
    ct(c, r3, '0.50 g', NOTE_R.x + NOTE_R.w - 20, ROWS[2], MC.eq, 24, 'right', true);
    ct(c, r4, T('反應後', 'After'), NOTE_R.x + 16, ROWS[3], MC.white, 22, 'left', false, 200);
    ct(c, r4, '0.50 g', NOTE_R.x + NOTE_R.w - 20, ROWS[3], MC.fast, 24, 'right', true);
    if (r4 > 0.02) C3.withA(c, r4, () => {
      c.save(); c.setLineDash([5, 5]); c.lineDashOffset = -t * 18; c.strokeStyle = W5.rgba(MC.fast, 0.8); c.lineWidth = 2;
      c.beginPath(); c.moveTo(NOTE_R.x + 150, ROWS[2] + 20); c.lineTo(NOTE_R.x + NOTE_R.w - 140, ROWS[2] + 20); c.stroke(); c.restore();
      W5.label(c, '=', NOTE_R.x + NOTE_R.w - 120, ROWS[2] + 20, MC.fast, 24, 'center', true);
    });
    C3.stamp(c, T('質量不變', 'Mass unchanged'), STAMP_R.x, STAMP_R.y, MC.fast, seg(u, 9.0, 9.6), 1, 24, 320);
    C3.title(c, 1, T('秤重：0.50 g', 'Weigh: 0.50 g'));
    const [o1, o2] = swap(u, 3.6);
    C3.caption(c, o1 * ease(seg(u, 0.3, 0.8)), T('電子天平先放稱量紙，再按「歸零」，讀數回到 0.00 g', 'Put weighing paper on the balance, press TARE: 0.00 g'), COL.yellow);
    C3.caption(c, o2, T('倒上烘乾的二氧化錳：0.50 g，和反應前一樣', 'Add the dried MnO₂: 0.50 g — the same as before'), COL.yellow);
  }

  /* ══════════════ 場景 5：再用一次 ══════════════ */
  function reuseScene(c, S) {
    const u = S.clock - S.vt0, t = S.clock;
    C3.backdrop(c, { bench: BENCH });
    const rk = { x0: 110, x1: 290, holes: [TX4] };
    const yOff = -200 * (1 - ease(seg(u, 0.2, 1.4))), ta = ease(seg(u, 0.2, 0.6));
    const tauB = u - T_MN4;
    const g = Math.abs(yOff) > 0.3 ? M.tubeGeo(TX4, TB + yOff) : G4;
    M.rack(c, Object.assign({ part: 'back' }, rk));
    if (tauB > 0) W5.glow(c, TX4, G4.surfY - 40, 100, MC.fast, 0.22 * ease(clamp01(tauB / 1)));
    const opt = { a: ta, t, glint: (t * 0.12) % 1 };
    if (tauB > 0) {
      const mx = ease(clamp01(tauB / 1.6));
      opt.murk = mx; opt.bed = ease(clamp01(tauB / 1.2));
      opt.inner = (cc, gg) => {
        M.bubbleField(cc, gg, tauB, { rate: ease(clamp01(tauB / 0.8)), seed: 7 + S.uses, n: 38, top: M.foamTop(gg, tauB) + 6 });
        M.foam(cc, gg, M.foamTop(gg, tauB), t, { seed: 3 + (S.uses % 5), grey: 0.5 * mx });
      };
    } else opt.inner = (cc, gg) => M.rareBubbles(cc, gg, u, { seed: 23 });
    M.tube(c, g, opt);
    M.rack(c, Object.assign({ part: 'front' }, rk));
    M.tag(c, ta, String(S.uses + (S.ruCounted ? 0 : 1)), TX4, ML.TAG_Y[0]);
    /* 稱量紙上的 MnO₂（回收 0.3～1.1 → 舀走） */
    const wpA = ease(seg(u, 0.2, 0.8));
    R.weighPaper(c, WP4.x, WP4.y, { a: wpA });
    const left = u < RU.sc[0] + 0.1 ? ease(seg(u, 0.3, 1.1)) : 1 - ease(seg(u, RU.sc[0] + 0.1, RU.sc[1]));
    C3.withA(c, wpA, () => R.pile(c, WP4.x, WP4.y - 2, left, { w: 24, h: 10, t }));
    if (u > 0.3 && u < 1.3) C3.flash(c, WP4.x, WP4.y - 8, Math.sin(Math.PI * seg(u, 0.3, 1.3)), MC.fast, 40);
    const sp = spoonPath(u, RU.sc, RU.mv, RU.tp, RU.lv, { x: WP4.x + 6, y: WP4.y - 16, ang: -2.74 }, POUR4);
    const spA = ease(seg(u, RU.sc[0] - 0.4, RU.sc[0])) * (1 - ease(seg(u, RU.lv[1] - 0.3, RU.lv[1])));
    const tp = u - RU.pour0;
    if (tp > 0) M.powder(c, tip4.x + 2, tip4.y + 2, G4.surfY, G4.innerBot - 8, tp, { dur: 1.1, seed: 5 + (S.uses % 4) });
    const scooped = ease(seg(u, RU.sc[0] + 0.1, RU.sc[1]));
    M.spatula(c, sp.x, sp.y, sp.ang, { a: spA, load: scooped * (1 - seg(u, RU.pour0, RU.pour0 + 1.1)) });
    cp(c, ease(seg(u, 0.4, 0.8)) * (1 - ease(seg(u, 2.0, 2.4))), T('新的雙氧水', 'Fresh H₂O₂'), TX4, 140, MC.react, 22, 'center', false, 200);
    cp(c, ease(seg(u, 0.1, 0.4)) * (1 - ease(seg(u, 1.6, 2.0))), T('過濾、烘乾、秤重後收回', 'Recovered again'), WP4.x - 10, 360, MC.fast, 22, 'center', false, 250);
    const sweep = [0, 1, 2, 3].map(i => i === 3 ? 0 : Math.sin(Math.PI * seg(u, 0.1 + 0.4 * i, 0.6 + 0.4 * i)));
    stageCard(c, 4, sweep, t);
    noteCard(c, NOTE_R, [
      ['同一份 MnO₂，加入新的雙氧水', 'Same MnO₂ + fresh H₂O₂', MC.white, 0.8],
      ['又大量冒泡：化學性質不變', 'Fizzes again: still works', MC.fast, T_MN4 + 1.0],
      null,
      ['催化劑沒有被用掉', 'The catalyst is not used up', MC.eq, T_MN4 + 2.0, 330],
      ['每次秤都是 0.50 g，質量不變', 'Every weighing: 0.50 g, unchanged', MC.eq, T_MN4 + 2.6, 370]
    ].map((l, i) => l && [l[0], l[1], l[2], l[3], l[4] || ROWS[i]]), u);
    const fl = 1 - seg(u, T_MN4 + 0.6, T_MN4 + 1.4);
    const vstr = T(`第 ${S.uses} 次`, `${S.uses}${S.uses % 10 === 1 && S.uses !== 11 ? 'st' : S.uses % 10 === 2 && S.uses !== 12 ? 'nd' : S.uses % 10 === 3 && S.uses !== 13 ? 'rd' : 'th'}`);
    C3.counter(c, NOTE_R.x + 16, 284, NOTE_R.w - 32, T('使用次數', 'Times used'), vstr, MC.fast, { a: ease(seg(u, 1.0, 1.5)), flash: S.ruCounted ? Math.max(0, fl) : 0, size: 26 });
    C3.stamp(c, T('可以重複使用', 'Reusable'), STAMP_R.x, STAMP_R.y, MC.eq, seg(u, T_MN4 + 3.0, T_MN4 + 3.6), 1, 24, 300);
    C3.title(c, 1, T('再用一次', 'Use it again'));
    const [o1, o2] = swap(u, 1.9);
    C3.caption(c, o1 * ease(seg(u, 0.1, 0.4)), T('這份二氧化錳已經過濾、烘乾、秤重（0.50 g）收回來了', 'This MnO₂ was filtered, dried and weighed (0.50 g)'), COL.yellow);
    C3.caption(c, o2, T('用藥匙加進新的雙氧水：又大量冒泡，還是有效', 'Into fresh H₂O₂ with the spatula: it fizzes hard again'), COL.yellow);
  }

  /* ══════════════ 結果框 ══════════════ */
  function result(S) {
    const out = [];
    const nm = i => `<b class="lw-c">${LET[i]}</b>`;
    let head;
    if (!S.added) head = T('先決定 A、B、C 三支試管各加什麼（<b class="lw-y">不加／二氧化錳／甘油</b>），再按「加入」。', 'Decide what goes into tubes A, B, C (<b class="lw-y">nothing / MnO₂ / glycerin</b>), then press "Add".');
    else if (!addDone(S)) head = T('加入中……看看每支試管的變化。', 'Adding… watch each tube.');
    else if (S.view === 'tubes' && !S.fil) head = hasMn(S) ? T('看到什麼了？試試把<b class="lw-y">帶火星的線香</b>插進想測的試管；測完可以按「過濾」把二氧化錳取出來。', 'What do you see? Try a <b class="lw-y">glowing splint</b> in the tubes you like; then press "Filter" to take out the MnO₂.')
      : T('沒有一支加二氧化錳，沒有東西可以過濾。試試線香，或按「重來」選一支加二氧化錳。', 'No tube has MnO₂, so there is nothing to filter. Try the splints, or press "Start over" and put MnO₂ in one tube.');
    else if (S.view === 'filter' && !S.fil) head = T('過濾中：黑色粉末留在濾紙上。', 'Filtering: the black powder stays on the paper.');
    else if (S.view === 'filter') head = T('過濾好了！下一步按「烘乾」。', 'Filtered! Next press "Dry".');
    else if (S.view === 'dry' && !S.dry) head = T('烘乾中……', 'Drying…');
    else if (S.view === 'dry') head = T('烘乾好了！下一步按「秤重」。', 'Dried! Next press "Weigh".');
    else if (S.view === 'weigh' && !S.wei) head = T('秤重中……', 'Weighing…');
    else if (S.view === 'weigh') head = T('<b class="lw-ok">0.50 g</b>：和反應前一樣！想知道它還有沒有用，按「再用一次」。', '<b class="lw-ok">0.50 g</b>: same as before! Does it still work? Press "Use again".');
    else if (S.view === 'reuse' && !S.ruCounted) head = T('同一份二氧化錳加進新的雙氧水……', 'The same MnO₂ goes into fresh H₂O₂…');
    else head = T(`又大量冒泡！這份二氧化錳已經用了 <b class="lw-ok">${S.uses} 次</b>，質量還是 <b class="lw-ok">0.50 g</b>。還可以再按一次。`, `It fizzes again! This MnO₂ has been used <b class="lw-ok">${S.uses} times</b>, still <b class="lw-ok">0.50 g</b>. Press again!`);
    out.push(`<div class="lw-big">${head}</div>`);
    /* 逐支記錄 */
    if (S.added) {
      const ob = { rare: T('只偶爾冒一個極小氣泡', 'only a rare tiny bubble'), fizz: T('大量冒泡、泡沫上升', 'fizzes hard, foam rises'), calm: T('比沒加還平靜', 'calmer than plain H₂O₂'), adding: T('加入中', 'adding'), wait: T('等著加入', 'waiting') };
      const sp = { in: T('線香伸入中', 'splint going in'), bright: T('火星變亮', 'glows brighter'), relit: T('<b class="lw-ok">復燃！</b>', '<b class="lw-ok">relights!</b>'), same: T('火星沒變', 'no change') };
      const rows = [0, 1, 2].map(i => {
        const o = tubeObs(S, i), s = splintRes(S, i);
        return `${nm(i)}：${pickName(S.pick[i])}　→　${ob[o]}　→　${T('線香：', 'splint: ')}${s ? sp[s] : T('還沒測', 'not tested')}`;
      });
      out.push(`<div><span class="lw-c">${T('實驗記錄：', 'Record: ')}</span></div>` + rows.map(r => `<div>${r}</div>`).join(''));
    } else {
      out.push(`<div>${[0, 1, 2].map(i => `${nm(i)}：<b class="lw-y">${pickName(S.pick[i])}</b>`).join('　')}</div>`);
    }
    /* 結論（依學生做過的操作） */
    const tested = i => S.sp[i] != null && S.clock - S.sp[i] >= 3.4;
    if (addDone(S)) {
      const none = S.pick.filter(p => p === 'none').length, mn = S.pick.filter(p => p === 'mno2').length, gl = S.pick.filter(p => p === 'gly').length;
      if (none) out.push(`<div>${T('雙氧水自己會慢慢分解，只是非常慢：沒加東西的試管只偶爾冒出極小的氣泡。', 'H₂O₂ breaks down by itself, but very slowly: the plain tube only gives a rare tiny bubble.')}</div>`);
      if (mn) out.push(`<div>${T('加了二氧化錳的試管大量冒泡、泡沫上升：<b class="lw-ok">二氧化錳讓分解變得很快</b>（正催化劑）。', 'The MnO₂ tube fizzes hard with rising foam: <b class="lw-ok">MnO₂ makes it break down fast</b> (positive catalyst).')}</div>`);
      if (gl) out.push(`<div>${T('加了甘油的試管比沒加還平靜：<b class="lw-bad">甘油讓分解變慢</b>（負催化劑）。', 'The glycerin tube is calmer than the plain one: <b class="lw-bad">glycerin slows it down</b> (negative catalyst).')}</div>`);
      const relit = [0, 1, 2].filter(i => S.pick[i] === 'mno2' && tested(i)), notRel = [0, 1, 2].filter(i => S.pick[i] !== 'mno2' && tested(i));
      if (relit.length || notRel.length) {
        let s = '';
        if (relit.length) s += T(`<b class="lw-ok">只有加二氧化錳的試管讓線香復燃</b>：產生了大量氧氣（氧氣助燃）。`, `<b class="lw-ok">Only the MnO₂ tube relit the splint</b>: it made lots of oxygen (oxygen helps burning).`);
        if (notRel.length) s += (s ? ' ' : '') + T(`你測的 ${notRel.map(i => LET[i]).join('、')}（${notRel.map(i => pickName(S.pick[i])).join('、')}）火星沒有變。`, `The ones you tested (${notRel.map(i => LET[i]).join(', ')}) did not change.`);
        out.push(`<div>${s}</div>`);
      }
    }
    if (S.fil) out.push(`<div><span class="lw-c">${T('過濾：', 'Filter: ')}</span>${T(`試管 ${LET[S.src]} 的黑色二氧化錳留在濾紙上，濾液無色。`, `Black MnO₂ from tube ${LET[S.src]} stays on the paper; the filtrate is clear.`)}${S.dry ? T('　<span class="lw-c">烘乾：</span>剩乾燥的黑色粉末。', '　<span class="lw-c">Dry:</span> dry black powder is left.') : ''}</div>`);
    if (S.wei) out.push(`<div><span class="lw-c">${T('秤重：', 'Weighing: ')}</span>${T('反應前 <b class="lw-y">0.50 g</b> → 反應後 <b class="lw-ok">0.50 g</b>，<b class="lw-ok">二氧化錳反應前後質量不變</b>（秤了 ' + S.nWei + ' 次，讀數都是 0.50 g）。', 'Before <b class="lw-y">0.50 g</b> → after <b class="lw-ok">0.50 g</b>: <b class="lw-ok">the MnO₂ keeps its mass</b> (weighed ' + S.nWei + ' time(s), always 0.50 g).')}</div>`);
    if (S.uses >= 2 && S.ruCounted) out.push(`<div><span class="lw-c">${T('再用：', 'Reuse: ')}</span>${T(`同一份二氧化錳用了 <b class="lw-ok">${S.uses} 次</b>，每次都又大量冒泡，質量都是 0.50 g：<b class="lw-ok">可以一再重複使用</b>，催化劑沒有被用掉。`, `The same MnO₂ has been used <b class="lw-ok">${S.uses} times</b>, fizzing hard every time at 0.50 g: <b class="lw-ok">it can be reused again and again</b>, the catalyst is not used up.`)}</div>`);
    return out.join('');
  }

  /* ══════════════ 操作 ══════════════ */
  function startScene(S, v) { S.view = v; S.vt0 = S.clock; }
  function doAdd(S) {
    let t = S.clock + 0.2;
    S.pick.forEach((pk, i) => {
      if (pk === 'none') return;
      const kind = pk, d = kind === 'mno2' ? SPOON : DROPJ;
      S.jobs.push({ i, kind, t0: t, dur: d.dur });
      t += d.step;
    });
    S.addEnd = S.jobs.length ? S.jobs[S.jobs.length - 1].t0 + S.jobs[S.jobs.length - 1].dur : S.clock + 0.5;
    S.added = true;
  }
  function doReset(S) {
    const n = init(); const keep = S.clock;
    Object.keys(n).forEach(k => { S[k] = n[k]; }); S.clock = keep;
  }
  function pickBtn(S, i, p) {
    return { id: 'p' + LET[i] + p.id, zh: `${LET[i]} ${p.zh}`, en: `${LET[i]} ${p.en}`, cls: 'teal', on() { S.pick[i] = p.id; }, active: () => S.pick[i] === p.id, disabled: () => S.added };
  }
  const tubesLive = S => S.view === 'tubes';

  C3Lab.make({
    key: 'h2o2', tab: 'tab4',
    titleZh: '🧪 實驗台：雙氧水與二氧化錳', titleEn: '🧪 Lab Bench: Hydrogen Peroxide and MnO₂',
    subZh: '自己配三支試管：決定每支加什麼，用帶火星的線香找出誰產生氧氣；再自己過濾、烘乾、秤重，看看二氧化錳能不能一再使用。',
    subEn: 'Set up three tubes yourself: decide what each one gets, then use a glowing splint to find which makes oxygen. Then filter, dry and weigh the MnO₂ and see if it can be used again and again.',
    tipZh: '藍色＝雙氧水，黑色粉末＝二氧化錳，白色小圈＝氧氣氣泡。按鈕順序：選好每支加什麼 → 加入 → 線香插進想測的試管 → 過濾 → 烘乾 → 秤重 → 再用一次（可以一直按）。要換配方請按「重來」。',
    tipEn: 'Blue = H₂O₂, black powder = MnO₂, white rings = oxygen bubbles. Buttons in order: choose what each tube gets → Add → splint into the tubes you like → Filter → Dry → Weigh → Use again (as many times as you like). To change the recipe press "Start over".',
    init,
    controls(S) {
      return [
        { kind: 'buttons', items: PICKS.map(p => pickBtn(S, 0, p)) },
        { kind: 'buttons', items: PICKS.map(p => pickBtn(S, 1, p)) },
        { kind: 'buttons', items: PICKS.map(p => pickBtn(S, 2, p)) },
        { kind: 'buttons', items: [
          { id: 'add', zh: '▶ 加入', en: '▶ Add', cls: 'coral', on() { if (!S.added) doAdd(S); }, disabled: () => S.added },
          ...[0, 1, 2].map(i => ({ id: 'sp' + i, zh: `🔥 線香→${LET[i]}`, en: `🔥 Splint→${LET[i]}`, cls: 'coral',
            on() { if (S.sp[i] == null) S.sp[i] = S.clock; }, disabled: () => !addDone(S) || !tubesLive(S) || S.sp[i] != null }))
        ] },
        { kind: 'buttons', items: [
          { id: 'fil', zh: '③ 過濾', en: '③ Filter', cls: 'green', on() { S.src = firstMn(S); startScene(S, 'filter'); }, disabled: () => !addDone(S) || !hasMn(S) || S.fil || sceneRun(S) },
          { id: 'dry', zh: '烘乾', en: 'Dry', cls: 'green', on() { startScene(S, 'dry'); }, disabled: () => !S.fil || S.dry || sceneRun(S) },
          { id: 'wei', zh: '秤重', en: 'Weigh', cls: 'green', on() { S.nWei++; startScene(S, 'weigh'); }, disabled: () => !S.dry || S.view === 'reuse' && sceneRun(S) || sceneRun(S) },
          { id: 'again', zh: '④ 再用一次', en: '④ Use again', cls: 'coral', on() { S.ruCounted = false; startScene(S, 'reuse'); }, disabled: () => !S.wei || sceneRun(S) },
          { id: 'reset', zh: '🔄 重來', en: '🔄 Start over', on() { doReset(S); }, disabled: () => !S.added && S.view === 'tubes' }
        ] }
      ];
    },
    step(S, dt) {
      S.clock += dt;
      if (S.view === 'filter' && !S.fil && !sceneRun(S)) S.fil = true;
      if (S.view === 'dry' && !S.dry && !sceneRun(S)) S.dry = true;
      if (S.view === 'weigh' && !S.wei && !sceneRun(S)) S.wei = true;
      if (S.view === 'reuse' && !S.ruCounted && S.clock - S.vt0 >= T_MN4 + 0.6) { S.ruCounted = true; S.uses++; }
      return true;
    },
    result,
    snapshot(S) {
      return { pick: S.pick.join(','), added: S.added, addDone: addDone(S), view: S.view, sp: S.sp.map(t => t != null).join(','),
        obs: [0, 1, 2].map(i => tubeObs(S, i)).join(','), spr: [0, 1, 2].map(i => splintRes(S, i)).join(','),
        fil: S.fil, dry: S.dry, wei: S.wei, nWei: S.nWei, uses: S.uses, clock: +S.clock.toFixed(2) };
    },
    draw(c, S) {
      if (S.view === 'filter') filterScene(c, S);
      else if (S.view === 'dry') dryScene(c, S);
      else if (S.view === 'weigh') weighScene(c, S);
      else if (S.view === 'reuse') reuseScene(c, S);
      else tubesScene(c, S);
    }
  });
})();
