/* ==================================================================
   chem3_lab_notes_1203_v1.js ｜ Tab 4 動手做：隨堂筆記——誰會影響速率？誰會影響平衡？
   依賴：chem3_common_1203_v1.js（window.C3）、chem3_labkit_1203_v1.js（C3Lab.make）。key=notes、tab=tab4。
   版面：h2 → 小標 → 畫布 → 結果框 → 說明小字 → 操作鈕（AGENTS 3.5）；不畫手、不用輸入框。
   畫面：畫布上一張 4 列 × 2 欄的表格（列＝催化劑、濃度、溫度、壓力（氣體）；欄＝反應速率、平衡狀態），
         每格一開始是會輕輕晃動的「？」；左上角是「答對 x/8」計數器；表格下方是提示條。
   流程：
     1 點一個「？」格子（或按「👉 選下一個空格」）選格：該格亮黃框，格內裂成左半「✓ 會」、右半「✗ 不會」。
     2 點格內的 ✓／✗（或按下方「✓ 會」「✗ 不會」鈕）作答：
         答對 → 格子轉綠、閃光彈跳，格內顯示「✓ 會改變／會移動／✗ 不影響」並用 ⇌ 小箭頭示意（速率：正逆同時變快；
                平衡：不移動＝兩箭頭等長；會移動＝兩箭頭長短來回變）；
         答錯 → 格子轉珊瑚色、左右抖動一下，顯示「你選…／答案…」（不能重答，要看提示）。
         提示條寫出該格的一行理由（例：催化劑・平衡 ✗ ＝「催化劑讓正逆反應同樣變快，平衡位置不動…」）。
     3 八格都答完 → 結果框顯示整段總結：催化劑只改變速率、不改變平衡；濃度、溫度、壓力（有氣體、而且兩邊氣體係數和不同時）
         既改變速率，也會讓平衡移動。
     4 「⟲ 重來」清空全部。
   標準答案：催化劑＝速率 ✓、平衡 ✗；濃度、溫度、壓力＝速率 ✓、平衡 ✓。
   實作重點：狀態 S.ans[0..7]（index＝列×2＋欄），S.sel＝目前選的格；動畫時間 S.tt 每幀累加（step 永遠回傳 true，
             「？」晃動、選格光暈、列圖示、⇌ 箭頭都持續微動，不會有靜止畫面）。
   【示意／簡化（黃區）】
     ① 「壓力 → 反應速率 ✓」是「氣體反應」的一般結論（壓縮使濃度增加）；若反應物完全沒有氣體，壓力幾乎不影響速率。
     ② 「壓力 → 平衡 ✓」只在「有氣體、而且兩邊氣體係數和不同」時成立；係數和相同（如 H₂＋I₂⇌2HI）或沒有氣體時不移動。
        表格給「✓ 會」，格內與提示條都標示「有條件」。
     ③ 「濃度、溫度 → 平衡 ✓」只說「會移動」，不細分往哪個方向（往哪移由反應式與吸、放熱決定，其他實驗台已示範）；
        格內 ⇌ 箭頭來回變長只是示意「可能往任一邊移」，並非特定反應。
     ④ 「催化劑 → 平衡 ✗」指「平衡位置（各物質比例）」不變；催化劑只讓平衡更快到達。
     ⑤ 「溫度 → 平衡 ✓」的 K 值也會改變，國中不展開，只談「平衡會移動」。
     ⑥ 列圖示（齒輪、粒子、溫度計、活塞）、⇌ 箭頭長度與格子動畫都是示意，不代表真實比例。
     ⑦ 實驗台被框架插在 #tab4 最後面，所以「溫度的真相」與「壓力的影響」兩個子分頁底下都看得到。
   ================================================================== */
(function () {
  'use strict';
  if (typeof C3Lab === 'undefined' || typeof C3 === 'undefined' || typeof W5 === 'undefined') return;
  const T = C3Lab.T, COL = C3.COL, hash = W5.hash, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const GREEN = '#33cc99', CORAL = '#ff8040', TEAL = '#4dd2ff';

  /* ── 表格幾何（畫布 960×540） ── */
  const LX = 20, LW = 244;                         /* 列標籤欄 */
  const CX0 = [276, 614], CW = 326;                /* 兩個答題欄 x、寬 */
  const HY = 64;                                   /* 表頭中心 y */
  const RY0 = 94, RH = 72, RG = 78;                /* 第一列頂 y、列高、列距 */
  const HP = { x: 20, y: 408, w: 920, h: 80 };     /* 提示條 */
  const cellRect = i => ({ x: CX0[i & 1], y: RY0 + (i >> 1) * RG, w: CW, h: RH });

  /* ── 題目資料（rate／eq 為標準答案，true＝會） ── */
  const ROWS = [
    { zh: '催化劑', en: 'Catalyst', ans: [true, false] },
    { zh: '濃度', en: 'Concentration', ans: [true, true] },
    { zh: '溫度', en: 'Temperature', ans: [true, true] },
    { zh: '壓力（氣體）', en: 'Pressure (gas)', ans: [true, true], cond: true }
  ];
  const HINT = [
    ['催化劑・速率：催化劑降低活化能，正、逆反應同時變快，所以速率會變。',
      'Catalyst · rate: it lowers the activation energy, so the forward and reverse reactions both speed up.'],
    ['催化劑・平衡：催化劑讓正逆反應同樣變快，平衡位置不動，只是更快到達平衡。',
      'Catalyst · equilibrium: it speeds up both directions equally, so the position stays put; equilibrium is just reached sooner.'],
    ['濃度・速率：濃度變大，粒子碰撞更頻繁，反應速率變快。',
      'Concentration · rate: a higher concentration means more frequent collisions, so the reaction speeds up.'],
    ['濃度・平衡：改變濃度，平衡會往減弱這個改變的方向移動（加反應物往右、加生成物往左）。',
      'Concentration · equilibrium: it shifts to oppose the change (add reactant → right, add product → left).'],
    ['溫度・速率：溫度升高，粒子動能變大，正、逆反應都變快。',
      'Temperature · rate: a higher temperature gives particles more energy, so both reactions speed up.'],
    ['溫度・平衡：升溫往吸熱方向移動，降溫往放熱方向移動，所以平衡會移動。',
      'Temperature · equilibrium: heating shifts it toward the endothermic side, cooling toward the exothermic side.'],
    ['壓力・速率：壓縮氣體使濃度增加、碰撞變多，速率變快（氣體反應的一般結論）。',
      'Pressure · rate: compressing a gas raises its concentration and collisions, so it speeds up (general rule for gas reactions).'],
    ['壓力・平衡：只有「有氣體、而且兩邊氣體係數和不同」才會移動；沒有氣體或係數和相同則不動。',
      'Pressure · equilibrium: it shifts only if gases are involved AND the gas coefficients differ on the two sides; otherwise it does not.']
  ];
  const SUMMARY = [
    '催化劑只改變速率、不改變平衡；濃度、溫度、壓力（有氣體、而且兩邊氣體係數和不同時）既改變速率，也會讓平衡移動。',
    'A catalyst changes only the rate, not the equilibrium. Concentration, temperature and pressure (when gases are involved and the gas coefficients differ on the two sides) change the rate and also shift the equilibrium.'
  ];

  function init() {
    const S = { tt: 0, sel: -1, ans: [null, null, null, null, null, null, null, null], last: -1, nudge: 0, hintLines: 0 };
    S.reset = () => {
      const n = init();
      Object.keys(n).forEach(k => { if (k !== 'reset') S[k] = n[k]; });
    };
    return S;
  }
  const score = S => S.ans.filter(a => a && a.ok).length;
  const done = S => S.ans.filter(Boolean).length;

  function answer(S, pick) {
    const i = S.sel;
    if (i < 0 || S.ans[i]) return;
    const r = i >> 1, col = i & 1, right = ROWS[r].ans[col];
    S.ans[i] = { pick, ok: pick === right, t0: S.tt };
    S.last = i; S.sel = -1;
  }
  function selectNext(S) {
    for (let k = 1; k <= 8; k++) {
      const i = ((S.sel < 0 ? S.last : S.sel) + k + 8) % 8;
      if (!S.ans[i]) { S.sel = i; return; }
    }
  }

  /* ── 文字換行（中文逐字、英文逐詞；標點不放行首） ── */
  function wrap(c, str, maxW, size) {
    const toks = str.match(/[　-〿一-鿿＀-￯]|[^\s　-〿一-鿿＀-￯]+\s*/g) || [];
    const lines = []; let cur = '';
    const noHead = /^[，。、；：！？）」』】,.;:!?)]/;
    for (const tk of toks) {
      if (cur && W5.tw(c, cur + tk, size, false) > maxW && !noHead.test(tk)) { lines.push(cur.replace(/\s+$/, '')); cur = tk.replace(/^\s+/, ''); }
      else cur += tk;
    }
    if (cur) lines.push(cur.replace(/\s+$/, ''));
    return lines;
  }

  /* ── 列圖示（持續微動） ── */
  function iconCatalyst(c, x, y, t) {
    c.save(); c.translate(x, y); c.rotate(t * 0.9);
    c.beginPath();
    for (let k = 0; k < 16; k++) { const a = k * TAU / 16, r = k % 2 ? 11 : 16; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    c.closePath(); c.fillStyle = COL.yellow; c.fill(); c.lineWidth = 2; c.strokeStyle = '#0b1a15'; c.stroke();
    c.beginPath(); c.arc(0, 0, 5.5, 0, TAU); c.fillStyle = '#17332a'; c.fill();
    c.restore();
  }
  function iconConc(c, x, y, t) {
    for (let k = 0; k < 7; k++) {
      const a = hash(k * 3.1 + 1) * TAU, d = 6 + hash(k * 1.7 + 2) * 12;
      const px = x + Math.cos(a) * d + Math.sin(t * 2 + k) * 2.5, py = y + Math.sin(a) * d * 0.8 + Math.cos(t * 2.3 + k) * 2.5;
      c.fillStyle = k % 2 ? TEAL : COL.coral || CORAL; c.beginPath(); c.arc(px, py, 5, 0, TAU); c.fill();
      c.lineWidth = 1.5; c.strokeStyle = '#0b1a15'; c.stroke();
    }
  }
  function iconTemp(c, x, y, t) {
    C3.thermo(c, x, y - 26, 54, { frac: 0.55 + 0.3 * Math.sin(t * 1.4), col: COL.red });
  }
  function iconPress(c, x, y, t) {
    const py = y - 8 + 5 * Math.sin(t * 2.2);
    c.strokeStyle = COL.white; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 15, y - 22); c.lineTo(x - 15, y + 20); c.lineTo(x + 15, y + 20); c.lineTo(x + 15, y - 22); c.stroke();
    c.lineWidth = 3; c.beginPath(); c.moveTo(x - 14, py); c.lineTo(x + 14, py); c.stroke();
    c.beginPath(); c.moveTo(x, py); c.lineTo(x, y - 30); c.stroke();
    for (let k = 0; k < 4; k++) {
      const j = C3.jig(k + 9, t, 4);
      c.fillStyle = TEAL; c.beginPath(); c.arc(x - 8 + (k % 2) * 16 + j.x * 0.6, py + 10 + Math.floor(k / 2) * 7 + j.y * 0.3, 3.2, 0, TAU); c.fill();
    }
  }
  const ICON = [iconCatalyst, iconConc, iconTemp, iconPress];

  /* ── 畫一格 ── */
  function drawCell(c, S, i, t) {
    const R = cellRect(i), A = S.ans[i], sel = S.sel === i, r = i >> 1, col = i & 1;
    const cx = R.x + R.w / 2, cy = R.y + R.h / 2;
    const right = ROWS[r].ans[col], cond = !!ROWS[r].cond && right;
    let dx = 0, sc = 1;
    if (A) {
      const dt = t - A.t0;
      if (A.ok) sc = 1 + 0.1 * Math.max(0, 1 - dt / 0.4) * Math.cos(dt * 14);
      else dx = Math.sin(dt * 42) * 7 * Math.max(0, 1 - dt / 0.45);
    }
    c.save(); c.translate(cx + dx, cy); c.scale(sc, sc); c.translate(-cx, -cy);

    if (!A) {
      if (sel) {
        const pu = 0.5 + 0.5 * Math.sin(t * 5);
        W5.glow(c, cx, cy, R.w * 0.55, COL.yellow, 0.16 + 0.1 * pu);
        C3.panel(c, R.x, R.y, R.w, R.h, { bg: 'rgba(11,26,21,0.92)', col: COL.yellow, lw: 3.4, r: 14 });
        /* 左半 ✓、右半 ✗ */
        const hw = R.w / 2;
        c.save(); W5.rr(c, R.x + 3, R.y + 3, R.w - 6, R.h - 6, 12); c.clip();
        c.fillStyle = C3.rgba(GREEN, 0.18 + 0.08 * pu); c.fillRect(R.x, R.y, hw, R.h);
        c.fillStyle = C3.rgba(CORAL, 0.18 + 0.08 * pu); c.fillRect(R.x + hw, R.y, hw, R.h);
        c.restore();
        c.strokeStyle = 'rgba(246,243,234,0.5)'; c.lineWidth = 2; c.setLineDash([5, 5]);
        c.beginPath(); c.moveTo(R.x + hw, R.y + 8); c.lineTo(R.x + hw, R.y + R.h - 8); c.stroke(); c.setLineDash([]);
        C3.T(c, 1, T('✓ 會', '✓ Yes'), R.x + hw / 2, cy, GREEN, 26, 'center', false, hw - 14);
        C3.T(c, 1, T('✗ 不會', '✗ No'), R.x + hw * 1.5, cy, CORAL, 26, 'center', false, hw - 14);
      } else {
        C3.panel(c, R.x, R.y, R.w, R.h, { bg: 'rgba(11,26,21,0.78)', col: 'rgba(246,243,234,0.5)', lw: 2.4, r: 14, dash: [8, 6] });
        const bob = Math.sin(t * 2.4 + i * 0.9) * 4, wob = Math.sin(t * 1.7 + i) * 0.08;
        c.save(); c.translate(cx, cy + bob); c.rotate(wob);
        W5.label(c, '？', 0, 0, COL.dim, 38, 'center', false);
        c.restore();
      }
    } else {
      const ok = A.ok, edge = ok ? GREEN : CORAL;
      C3.panel(c, R.x, R.y, R.w, R.h, { bg: C3.mixHex('#0b1a15', edge, 0.2), col: edge, lw: 3.2, r: 14 });
      if (ok) {
        /* 文字（左）＋ ⇌ 示意（右） */
        const key = col ? (right ? T('✓ 會移動', '✓ Shifts') : T('✗ 不影響', '✗ No effect')) : T('✓ 會改變', '✓ Changes');
        const sub = cond ? (col ? T('（有條件）', '(conditional)') : T('（氣體反應）', '(gas reactions)')) : '';
        const tx = R.x + 16, mw = R.w - 16 - 94;
        if (sub) {
          C3.T(c, 1, key, tx, cy - 14, GREEN, 26, 'left', false, mw);
          C3.T(c, 1, sub, tx, cy + 18, COL.yellow, 22, 'left', false, mw);
        } else C3.T(c, 1, key, tx, cy, GREEN, 26, 'left', false, mw);
        const ax = R.x + R.w - 52;
        let fw, rv, pulse = 0;
        if (!col) { fw = 1; rv = 1; pulse = 0.5 + 0.5 * Math.sin(t * 4); }
        else if (!right) { fw = 0.72; rv = 0.72; }
        else { const k = Math.sin(t * 1.3 + r); fw = 0.72 + 0.28 * k; rv = 0.72 - 0.28 * k; pulse = Math.abs(k) * 0.6; }
        C3.eqArrows(c, ax, cy, 64, { fw: clamp(fw, 0.3, 1), rv: clamp(rv, 0.3, 1), pulse, lw: 4, gap: 9 });
      } else {
        const pk = A.pick ? T('✓ 會', '✓ Yes') : T('✗ 不會', '✗ No');
        const rk = col ? (right ? T('✓ 會移動', '✓ shifts') : T('✗ 不影響', '✗ no effect')) : T('✓ 會改變', '✓ changes');
        C3.T(c, 1, T('你選：', 'You: ') + pk, R.x + 16, cy - 15, CORAL, 22, 'left', false, R.w - 32);
        C3.T(c, 1, T('答案：', 'Answer: ') + rk + (cond ? T('（有條件）', ' (conditional)') : ''), R.x + 16, cy + 16, COL.white, 22, 'left', false, R.w - 32);
      }
      /* 剛作答的閃光 */
      const dt = t - A.t0;
      if (dt < 0.55) C3.flash(c, cx, cy, 1 - dt / 0.55, ok ? GREEN : CORAL, 44);
    }
    c.restore();
  }

  /* ── 結果框 ── */
  function result(S) {
    const sc = score(S), dn = done(S);
    let h = `<div><span class="lw-y">${T('答對：', 'Correct: ')}</span><b class="lw-big">${sc} / 8</b>　<span class="lw-c">${T('已作答 ', 'Answered ')}${dn}${T(' 格', ' of 8 cells')}</span></div>`;
    if (S.last >= 0) {
      const A = S.ans[S.last], hint = HINT[S.last];
      h += A.ok
        ? `<div><span class="lw-ok">${T('✔ 答對了！', '✔ Correct! ')}</span>${T(hint[0], hint[1])}</div>`
        : `<div><span class="lw-bad">${T('✘ 這格不是這樣。', '✘ Not quite. ')}</span>${T(hint[0], hint[1])}</div>`;
    }
    if (dn >= 8) {
      h += `<div class="lw-big lw-ok">${T('📝 總結：', '📝 Summary: ')}${T(SUMMARY[0], SUMMARY[1])}</div>`;
      h += `<div class="lw-y">${sc === 8
        ? T('全部答對！想再練一次就按「⟲ 重來」。', 'Perfect score! Tap "⟲ Restart" to practice again.')
        : T('有 ' + (8 - sc) + ' 格答錯，看看上面的提示，再按「⟲ 重來」挑戰全對。', (8 - sc) + ' cell(s) were wrong. Review the hints above, then tap "⟲ Restart" for a perfect score.')}</div>`;
      return h;
    }
    const p = S.sel >= 0
      ? T('👇 步驟 2：點格子裡的 ✓ 或 ✗，或按下方「✓ 會」「✗ 不會」。', '👇 Step 2: tap ✓ or ✗ inside the cell, or use the "✓ Yes" / "✗ No" buttons below.')
      : T('👇 步驟 1：點一個「？」格子（或按「👉 選下一個空格」），想想只改變這一項會不會有影響。', '👇 Step 1: tap a "？" cell (or "👉 Pick next cell") and think: would changing only this factor matter?');
    return h + `<div class="lw-big lw-y">${p}</div>`;
  }

  /* ── 組裝實驗台 ── */
  C3Lab.make({
    key: 'notes',
    tab: 'tab4',
    titleZh: '📝 實驗台：隨堂筆記',
    titleEn: '📝 Lab Bench: Class Notes',
    subZh: '誰會影響速率？誰會影響平衡？先自己想，再點格子揭曉。',
    subEn: 'Who affects the rate? Who affects the equilibrium? Think first, then tap a cell to reveal.',
    tipZh: '💡 只改變左邊那一項：右邊「反應速率」和「平衡狀態」會跟著變嗎？每格都要想想理由。',
    tipEn: '💡 Change only the factor on the left: do the “rate” and the “equilibrium” on the right change? Think of a reason for each cell.',
    init,

    pointer(S, type, x, y) {
      if (type !== 'down') return false;
      for (let i = 0; i < 8; i++) {
        const R = cellRect(i);
        if (x < R.x || x > R.x + R.w || y < R.y || y > R.y + R.h) continue;
        if (S.ans[i]) { S.nudge = 2.2; return true; }
        if (S.sel === i) answer(S, x < R.x + R.w / 2);
        else S.sel = i;
        return true;
      }
      return false;
    },

    controls(S) {
      return [{
        kind: 'buttons',
        items: [
          { id: 'next', cls: 'teal', zh: '👉 選下一個空格', en: '👉 Pick next cell', disabled: () => done(S) >= 8, on: () => selectNext(S) },
          { id: 'yes', cls: 'green', zh: '✓ 會', en: '✓ Yes', disabled: () => S.sel < 0, on: () => answer(S, true) },
          { id: 'no', cls: 'coral', zh: '✗ 不會', en: '✗ No', disabled: () => S.sel < 0, on: () => answer(S, false) },
          { id: 'reset', zh: '⟲ 重來', en: '⟲ Restart', on: () => S.reset() }
        ]
      }];
    },

    step(S, dt) {
      S.tt += dt;
      if (S.nudge > 0) S.nudge = Math.max(0, S.nudge - dt);
      return true;
    },

    result,

    snapshot(S) {
      return {
        sel: S.sel, last: S.last, score: score(S), done: done(S), hintLines: S.hintLines, nudge: +S.nudge.toFixed(2),
        ans: S.ans.map(a => a ? (a.ok ? 'ok' : 'bad') : '-').join('')
      };
    },

    draw(c, S) {
      const t = S.tt;
      C3.backdrop(c, {});

      /* 表頭 */
      C3.counter(c, LX, HY, LW, T('答對', 'Correct'), score(S) + '/8', score(S) === 8 ? GREEN : COL.yellow, { h: 40, size: 24, flash: S.last >= 0 && S.ans[S.last] && S.ans[S.last].ok ? Math.max(0, 1 - (t - S.ans[S.last].t0) / 0.6) : 0 });
      const hdr = [[T('反應速率', 'Reaction rate'), COL.yellow], [T('平衡狀態', 'Equilibrium')  , TEAL]];
      hdr.forEach((h, k) => C3.P(c, 1, h[0], CX0[k] + CW / 2, HY, h[1], 24, 'center', false, CW - 6));

      /* 列標籤 + 格子 */
      ROWS.forEach((row, r) => {
        const y = RY0 + r * RG, cy = y + RH / 2;
        const rowDone = S.ans[r * 2] && S.ans[r * 2 + 1], rowOk = rowDone && S.ans[r * 2].ok && S.ans[r * 2 + 1].ok;
        C3.panel(c, LX, y, LW, RH, { bg: 'rgba(23,51,42,0.9)', col: rowDone ? (rowOk ? GREEN : CORAL) : 'rgba(246,243,234,0.4)', lw: rowDone ? 3 : 2.2, r: 14 });
        ICON[r](c, LX + 36, cy, t);
        C3.T(c, 1, T(row.zh, row.en), LX + 68, cy, COL.white, 22, 'left', false, LW - 78);
      });
      for (let i = 0; i < 8; i++) drawCell(c, S, i, t);

      /* 提示條 */
      let msg, col = 'rgba(246,243,234,0.4)', tcol = COL.white;
      if (S.sel >= 0) {
        const r = S.sel >> 1, cl = S.sel & 1;
        msg = T(`${ROWS[r].zh} → ${cl ? '平衡狀態' : '反應速率'}：只改變它，會有影響嗎？點格子裡的 ✓ 或 ✗ 作答。`,
          `${ROWS[r].en} → ${cl ? 'equilibrium' : 'reaction rate'}: would changing only this matter? Tap ✓ or ✗ in the cell.`);
        col = COL.yellow;
      } else if (S.last >= 0) {
        const A = S.ans[S.last];
        msg = (A.ok ? '✔ ' : '✘ ') + T(HINT[S.last][0], HINT[S.last][1]);
        col = A.ok ? GREEN : CORAL; tcol = A.ok ? '#d9fff0' : '#ffe2d2';
      } else {
        msg = T('4 列 × 2 欄：只改變左邊那一項，右邊兩種性質會變嗎？先想，再點格子。', '4 rows × 2 columns: change only the factor on the left; do the two properties on the right change? Think first, then tap a cell.');
      }
      C3.panel(c, HP.x, HP.y, HP.w, HP.h, { bg: 'rgba(11,26,21,0.9)', col, lw: 2.6, r: 14 });
      const lines = wrap(c, msg, HP.w - 36, 22);
      S.hintLines = lines.length;
      const gap = 27, y0 = HP.y + HP.h / 2 - (lines.length - 1) * gap / 2;
      lines.forEach((ln, k) => C3.T(c, 1, ln, HP.x + 18, y0 + k * gap, tcol, 22, 'left', false));

      /* 字幕條 */
      let cap, ccol = COL.yellow;
      if (S.nudge > 0) { cap = T('這格已經揭曉了，點別的「？」格子，或按「⟲ 重來」', 'That cell is already revealed. Tap another "？" cell or "⟲ Restart"'); ccol = CORAL; }
      else if (done(S) >= 8) { cap = T(score(S) === 8 ? '全部答對！看下方的總結' : '全部答完了，看下方的總結與提示', score(S) === 8 ? 'Perfect! See the summary below' : 'All done. See the summary and hints below'); ccol = GREEN; }
      else if (S.sel >= 0) cap = T('步驟 2：選 ✓ 會，或 ✗ 不會', 'Step 2: choose ✓ Yes or ✗ No');
      else if (S.last >= 0) { const ok = S.ans[S.last].ok; cap = ok ? T('答對了！再點下一個「？」', 'Correct! Tap the next "？"') : T('看看提示，再點下一個「？」', 'Read the hint, then tap the next "？"'); ccol = ok ? GREEN : CORAL; }
      else cap = T('步驟 1：點一個「？」格子', 'Step 1: tap a "？" cell');
      C3.caption(c, 1, cap, ccol, 516);
    }
  });
})();
