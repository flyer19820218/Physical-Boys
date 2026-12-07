/* ==================================================================
   chem2_modes_1206_v1.js ｜ 「學生操作／老師講解」雙模式控制（AGENTS 3.3）
   - 學生操作（預設）：W5.mode = 'step'（每個步驟播完停住，按步驟編號才看下一步）
   - 老師講解：W5.mode = 'tour'（從該分頁第 1 個子頁自動連續播放到底，子頁自動接力；
     可暫停／繼續、從頭重播、點步驟編號跳轉；離開老師模式時還原）
   - 同步管理每個主分頁底部的 W5Lab 動手做實驗台啟停與雙語重繪。
   ================================================================== */
(function () {
  'use strict';
  const HOLD_STATIC = 10, GAP = 1.6;
  let token = 0, tourOn = false, paused = false, hold = null;
  let raf = 0, lastTs = 0;

  const $ = id => document.getElementById(id);
  const subsOf = tab => Array.from(document.querySelectorAll('#' + tab + ' .sub-tab-btn')).map(b => b.dataset.sub);
  const lang = () => (typeof LANG !== 'undefined' ? LANG : 'zh');
  const T = (zh, en) => lang() === 'en' ? en : zh;

  function note(zh, en) {
    const n = $('teach-note');
    if (n) { n.setAttribute('data-zh', zh); n.setAttribute('data-en', en); n.textContent = T(zh, en); }
  }
  function fill(p) {
    const f = $('teach-fill');
    if (f) f.style.width = Math.max(0, Math.min(1, p)) * 100 + '%';
  }

  function tabProgress() {
    const subs = subsOf(currentTab);
    if (!subs.length) return 0;
    const i = Math.max(0, subs.indexOf(CUR_SUB[currentTab]));
    const a = SUB_ANIM[subs[i]];
    let within = 0;
    if (a && window.W5) within = W5.progress(a);
    else if (hold) within = 1 - hold.left / hold.total;
    return (i + within) / subs.length;
  }

  function loop(ts) {
    raf = 0; if (!tourOn) return;
    const dt = lastTs ? Math.min(0.1, (ts - lastTs) / 1000) : 0;
    lastTs = ts;
    if (hold && !paused) {
      hold.left -= dt;
      if (hold.left <= 0) { const cb = hold.cb; hold = null; cb(); }
    }
    fill(tabProgress());
    raf = requestAnimationFrame(loop);
  }
  function ensureLoop() { if (!raf && tourOn) { lastTs = 0; raf = requestAnimationFrame(loop); } }
  function after(sec, cb) { hold = { left: sec, total: sec, cb }; ensureLoop(); }

  function nextSub(myToken) {
    if (myToken !== token || !tourOn) return;
    const subs = subsOf(currentTab), i = subs.indexOf(CUR_SUB[currentTab]);
    if (i < 0 || i >= subs.length - 1) {
      note('這個分頁講完了 ✔', 'This tab is done ✔');
      fill(1);
      return;
    }
    setSub(currentTab, subs[i + 1]);
  }

  function schedule() {
    if (!tourOn) return;
    const my = ++token; hold = null;
    const a = SUB_ANIM[CUR_SUB[currentTab]];
    note('老師講解中：自動連續播放', 'Teacher mode: playing continuously');
    if (a) {
      W5.onEnd = name => { if (name === a && my === token) after(GAP, () => nextSub(my)); };
    } else {
      W5.onEnd = null;
      after(HOLD_STATIC, () => nextSub(my));
      note('這一頁停留 10 秒再接下一頁', 'Pausing 10 s before the next section');
    }
    ensureLoop();
  }

  const origStart = window.startCurrent;
  window.startCurrent = function () { origStart(); if (tourOn) schedule(); };

  function updatePauseBtn() {
    const b = $('teach-pause'); if (!b) return;
    const zh = paused ? '▶ 繼續' : '⏸ 暫停', en = paused ? '▶ Resume' : '⏸ Pause';
    b.setAttribute('data-zh', zh); b.setAttribute('data-en', en); b.textContent = T(zh, en);
  }

  function setMode(m) {
    const teacher = m === 'teacher';
    document.body.classList.toggle('mode-teacher', teacher);
    $('mode-student').classList.toggle('active', !teacher);
    $('mode-student').setAttribute('aria-pressed', String(!teacher));
    $('mode-teacher').classList.toggle('active', teacher);
    $('mode-teacher').setAttribute('aria-pressed', String(teacher));
    tourOn = teacher; paused = false; token++; hold = null;
    W5.mode = teacher ? 'tour' : 'step';
    if (!teacher) { W5.onEnd = null; fill(0); note('', ''); }
    updatePauseBtn();
    const subs = subsOf(currentTab);
    if (teacher) setSub(currentTab, subs[0]);
    else { setSub(currentTab, subs[0]); origStart(); }
  }

  function togglePause() {
    if (!tourOn) return;
    paused = !paused;
    const a = SUB_ANIM[CUR_SUB[currentTab]];
    if (a) { paused ? W5.pause(a) : W5.resume(a); }
    updatePauseBtn(); ensureLoop();
  }

  function replay() {
    if (!tourOn) return;
    paused = false; updatePauseBtn();
    const subs = subsOf(currentTab);
    if (CUR_SUB[currentTab] === subs[0]) origStart();
    else setSub(currentTab, subs[0]);
    schedule();
  }

  window.teachOnTab = function (tab) {
    if (!tourOn) return;
    paused = false; updatePauseBtn(); fill(0);
    const subs = subsOf(tab);
    if (CUR_SUB[tab] !== subs[0]) setSub(tab, subs[0]); else schedule();
    const st = $(tab); if (st) st.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.step-btn, [id^="btn-"]');
    if (!b || !tourOn) return;
    paused = false; updatePauseBtn(); schedule();
  }, true);

  function bindModeBtns() {
    if ($('mode-student')) $('mode-student').onclick = () => setMode('student');
    if ($('mode-teacher')) $('mode-teacher').onclick = () => setMode('teacher');
    if ($('teach-pause'))  $('teach-pause').onclick = togglePause;
    if ($('teach-replay')) $('teach-replay').onclick = replay;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindModeBtns);
  else bindModeBtns();

  /* ── 動手做實驗台：進入該主分頁才啟動，離開就停止 ── */
  const LAB_OF = {
    tab2: ['hill'],
    tab3: ['race'],
    tab4: ['h2o2']
  };
  /* 先教再玩（2026-12-07 老師指定）：翻山實驗台有「加催化劑」，所以放在催化劑原理分頁、只在「低山路」子頁（教完催化劑之後）顯示；
     雙氧水實驗台包含過濾、烘乾、秤重、再用，所以只在「過濾秤重再用」子頁（兩個子頁都教完）顯示。 */
  const LAB_SUB = { hill: ['tab2', 'path'], race: ['tab3', 'race'], h2o2: ['tab4', 'reuse'] };
  function applyLabVis() {
    Object.keys(LAB_SUB).forEach(k => {
      const d = document.getElementById('lab-' + k); if (!d) return;
      const want = CUR_SUB[LAB_SUB[k][0]] === LAB_SUB[k][1];
      const v = want ? '' : 'none'; if (d.style.display !== v) d.style.display = v;
    });
  }
  function syncLabs() {
    applyLabVis();
    const L = window.W5Lab || {};
    Object.keys(LAB_OF).forEach(t => {
      LAB_OF[t].forEach(k => {
        const lab = L[k]; if (!lab) return;
        try {
          if (t === currentTab) lab.activate && lab.activate();
          else lab.deactivate && lab.deactivate();
        } catch (err) {
          if (window.console) console.warn('[lab]', k, err);
        }
      });
    });
  }
  const prevSetSub = window.setSub;
  /* 隨堂練習放在最後（2026-12-07 老師指定）：動手做實驗台搬進目前子頁、插在隨堂練習（.quiz-block）前面；
     順序＝子頁內容 → 概念收束 → 動手做 → 隨堂練習。子頁沒有題目就放在子頁最後。 */
  function placeLabs() {
    Object.keys(LAB_OF).forEach(t => {
      const sv = document.querySelector('#' + t + ' .sub-view.active'); if (!sv) return;
      LAB_OF[t].forEach(k => {
        const d = document.getElementById('lab-' + k); if (!d) return;
        const q = sv.querySelector(':scope > .quiz-block');
        if (q) { if (d.nextElementSibling !== q) sv.insertBefore(d, q); }
        else if (d.parentElement !== sv || sv.lastElementChild !== d) sv.appendChild(d);
      });
    });
  }
  window.placeLabs = placeLabs;
  if (typeof prevSetSub === 'function') window.setSub = function () { const r = prevSetSub.apply(this, arguments); try { applyLabVis(); placeLabs(); } catch (_) {} return r; };
  const prevStart = window.startCurrent;
  window.startCurrent = function () { prevStart(); syncLabs(); };
  document.addEventListener('langchange', () => {
    updatePauseBtn();
    const L = window.W5Lab || {};
    Object.keys(L).forEach(k => { try { L[k].relang && L[k].relang(); } catch (_) {} });
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(applyLabVis, 0)); else applyLabVis();
  window.addEventListener('load', () => setTimeout(() => { placeLabs(); syncLabs(); }, 250));
  window.addEventListener('load', () => setTimeout(placeLabs, 1200));
  if (window.W5) W5.mode = 'step';
})();
