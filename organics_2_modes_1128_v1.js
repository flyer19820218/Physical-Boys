/* ==================================================================
   organics_2_modes_1128_v1.js ｜ 「學生操作／老師講解」雙模式與實驗台生命週期管理
   完全對齊 mechanics_1_modes_1125_v1.js / work_5_modes_1118_v1.js：
     - 學生操作：W5.mode='step'（每步播完停住，按步驟編號才看下一步）
     - 老師講解：W5.mode='tour'（連續播到底、不循環；同分頁子頁自動接力；可暫停／重播／點步驟跳轉）
     - 動手做實驗台：進入該分頁才 activate，離開即 deactivate（省電、不搶 RAF）
   ================================================================== */
(function () {
  'use strict';
  const HOLD_STATIC = 10, GAP = 1.8;
  let token = 0, tourOn = false, paused = false, hold = null;
  let raf = 0, lastTs = 0;

  const $ = id => document.getElementById(id);
  const subsOf = tab => Array.from(document.querySelectorAll('#' + tab + ' .sub-tab-btn')).map(b => b.dataset.sub);
  const lang = () => (typeof LANG !== 'undefined' ? LANG : 'zh');
  const T = (zh, en) => lang() === 'en' ? en : zh;

  function note(zh, en) { const n = $('teach-note'); if (n) { n.setAttribute('data-zh', zh); n.setAttribute('data-en', en); n.textContent = T(zh, en); } }
  function fill(p) { const f = $('teach-fill'); if (f) f.style.width = Math.max(0, Math.min(1, p)) * 100 + '%'; }

  function tabProgress() {
    const subs = subsOf(currentTab), i = Math.max(0, subs.indexOf(CUR_SUB[currentTab]));
    const sub = subs[i], a = SUB_ANIM[sub];
    let within = 0;
    if (a && window.W5) within = W5.progress(a);
    else if (sub === 'tower' && window.LABS && window.LABS.tw) within = Math.min(1, (window.LABS.tw.i + (window.LABS.tw.cur ? 0.5 : 0)) / 5);
    else if (hold) within = 1 - hold.left / hold.total;
    return (i + within) / subs.length;
  }

  function loop(ts) {
    raf = 0; if (!tourOn) return;
    const dt = lastTs ? Math.min(0.1, (ts - lastTs) / 1000) : 0; lastTs = ts;
    if (hold && !paused) { hold.left -= dt; if (hold.left <= 0) { const cb = hold.cb; hold = null; cb(); } }
    fill(tabProgress());
    raf = requestAnimationFrame(loop);
  }
  function ensureLoop() { if (!raf && tourOn) { lastTs = 0; raf = requestAnimationFrame(loop); } }
  function after(sec, cb) { hold = { left: sec, total: sec, cb }; ensureLoop(); }

  function nextSub(myToken) {
    if (myToken !== token || !tourOn) return;
    const subs = subsOf(currentTab), i = subs.indexOf(CUR_SUB[currentTab]);
    if (i < 0 || i >= subs.length - 1) { note('這個分頁講完了 ✔', 'This tab is done ✔'); fill(1); return; }
    setSub(currentTab, subs[i + 1]);
  }

  /* 原版石油分餾塔（tw）老師講解自動導覽序列 */
  const TW_SEQ = [
    [1, 5.2, '老師講解中：加熱原油進分餾塔', 'Teacher mode: heating crude oil'],
    [2, 2.0, '老師講解中：塔頂沸點最低（石油氣）', 'Teacher mode: lowest BP exits top'],
    [3, 7.2, '老師講解中：蒸氣上升、逐層冷凝', 'Teacher mode: vapour rises & condenses'],
    [4, 5.8, '老師講解中：放大鏡看柴油層塔板與泡罩', 'Teacher mode: tray magnifier'],
    [5, 6.8, '老師講解中：開啟各層出口收集四種產物', 'Teacher mode: collecting fractions']
  ];
  function runTowerTour(my) {
    if (window.labReset) window.labReset('tw', true);
    let idx = 0;
    function stepNext() {
      if (my !== token || !tourOn) return;
      if (idx >= TW_SEQ.length) { nextSub(my); return; }
      const [st, dur, zh, en] = TW_SEQ[idx++];
      note(zh, en);
      if (window.twDriveStep) window.twDriveStep(st, false);
      after(dur, stepNext);
    }
    stepNext();
  }

  function schedule() {
    if (!tourOn) return;
    const my = ++token; hold = null;
    const sub = CUR_SUB[currentTab], a = SUB_ANIM[sub];
    note('老師講解中：連續播放', 'Teacher mode: playing on');
    if (a) {
      W5.onEnd = name => { if (name === a && my === token) after(GAP, () => nextSub(my)); };
    } else if (sub === 'tower') {
      W5.onEnd = null;
      runTowerTour(my);
    } else {
      W5.onEnd = null; after(HOLD_STATIC, () => nextSub(my));
      note('這一頁是整理圖表，停 10 秒再接下一頁', 'Summary page — a 10 s pause, then the next');
    }
    ensureLoop();
  }

  const origStart = window.startCurrent;
  window.startCurrent = function () { origStart(); if (tourOn) schedule(); };

  function setMode(m) {
    const teacher = m === 'teacher';
    document.body.classList.toggle('mode-teacher', teacher);
    $('mode-student').classList.toggle('active', !teacher); $('mode-student').setAttribute('aria-pressed', String(!teacher));
    $('mode-teacher').classList.toggle('active', teacher); $('mode-teacher').setAttribute('aria-pressed', String(teacher));
    tourOn = teacher; paused = false; token++; hold = null;
    if (window.twSetPaused) window.twSetPaused(false);
    W5.mode = teacher ? 'tour' : 'step';
    if (!teacher) { W5.onEnd = null; fill(0); if (window.labReset) window.labReset('tw', true); }
    updatePauseBtn();
    if (teacher) { const subs = subsOf(currentTab); setSub(currentTab, subs[0]); }
    else origStart();
  }

  function updatePauseBtn() {
    const b = $('teach-pause'); if (!b) return;
    const zh = paused ? '▶ 繼續' : '⏸ 暫停', en = paused ? '▶ Resume' : '⏸ Pause';
    b.setAttribute('data-zh', zh); b.setAttribute('data-en', en); b.textContent = T(zh, en);
  }

  function togglePause() {
    if (!tourOn) return; paused = !paused;
    const sub = CUR_SUB[currentTab], a = SUB_ANIM[sub];
    if (a) { paused ? W5.pause(a) : W5.resume(a); }
    if (sub === 'tower' && window.twSetPaused) window.twSetPaused(paused);
    updatePauseBtn(); ensureLoop();
  }

  function replay() {
    if (!tourOn) return; paused = false; updatePauseBtn();
    const subs = subsOf(currentTab);
    if (CUR_SUB[currentTab] === subs[0]) origStart(); else setSub(currentTab, subs[0]);
    schedule();
  }

  window.teachOnTab = function (tab) {
    if (!tourOn) return; paused = false; updatePauseBtn(); fill(0);
    const subs = subsOf(tab);
    if (CUR_SUB[tab] !== subs[0]) setSub(tab, subs[0]); else schedule();
    const st = $(tab); if (st) st.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.step-btn, [id^="btn-"]'); if (!b || !tourOn) return;
    paused = false; updatePauseBtn(); schedule();
  }, true);

  function bindModeButtons() {
    if ($('mode-student')) $('mode-student').onclick = () => setMode('student');
    if ($('mode-teacher')) $('mode-teacher').onclick = () => setMode('teacher');
    if ($('teach-pause')) $('teach-pause').onclick = togglePause;
    if ($('teach-replay')) $('teach-replay').onclick = replay;
  }
  document.addEventListener('DOMContentLoaded', bindModeButtons);
  if (document.readyState !== 'loading') bindModeButtons();

  /* ── 動手做實驗台對照表（tab1 使用原版 #tw-stage，其餘 4 分頁各一座實驗台） ── */
  const LAB_OF = {
    tab2: 'burner',
    tab3: 'acid',
    tab4: 'ester',
    tab5: 'identify'
  };

  function syncLabs() {
    const L = window.W5Lab || {};
    Object.keys(LAB_OF).forEach(t => {
      const lab = L[LAB_OF[t]]; if (!lab) return;
      try {
        if (t === currentTab) lab.activate && lab.activate();
        else lab.deactivate && lab.deactivate();
      } catch (e) { if (window.console) console.warn('[lab]', LAB_OF[t], e); }
    });
  }

  const prevStart = window.startCurrent;
  window.startCurrent = function () { prevStart(); syncLabs(); };
  document.querySelectorAll('.lang-btn').forEach(b => b.addEventListener('click', () => setTimeout(() => {
    const L = window.W5Lab || {};
    Object.keys(L).forEach(k => { try { L[k].relang && L[k].relang(); } catch (_) {} });
  }, 0)));
  window.addEventListener('load', () => setTimeout(syncLabs, 250));
  W5.mode = 'step';
  document.addEventListener('langchange', () => updatePauseBtn());
})();
