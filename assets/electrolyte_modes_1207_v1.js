/* electrolyte_modes_1207_v1.js ｜ 電解質單元（electrolyte_1～4）的「學生操作／老師講解」雙模式（AGENTS 3.3；只做頁面層，不改動畫檔）
   這四課的動畫是「按鈕操作的實驗台」，不是 W5 步驟動畫，所以老師講解＝照每個分頁的劇本，自動一步一步按實驗台的按鈕：
     學生操作（預設）：什麼都不自動，學生自己按。
     老師講解：從目前分頁的第一步開始，自動操作、一步接一步；同分頁的子分頁也會自動切換；
              可暫停（動畫凍住）／繼續、從頭重播；換分頁就從新分頁的第一步開始。
              老師講解途中，學生自己按了分頁裡的按鈕，講解就先暫停。
     切回學生操作：停止講解、所有實驗台還原成剛進來的樣子。
   每一課在頁面最後設定 window.EL_TOUR，再載入本檔：
     EL_TOUR = {
       tabFn: 'openTab',                      // 頁面切換分頁的全域函式名稱
       current: () => '分頁 id',              // 目前分頁
       tabs: { 分頁id: { reset: fn, steps: [ { zh, en, act, wait, until, again, scroll } ] } },
       resetAll: fn,                          // 切回學生操作時，全部還原
       hold: /^(animate|v5Loop)/              // （選填）暫停時整個停住的 rAF 迴圈名稱，預設 /^animate/
     }
     step.act()   進到這一步時執行（按實驗台的按鈕）
     step.wait    這一步至少停幾秒（預設 2）
     step.until() 回傳 true 才進下一步（例：動畫播完）；最多再等 25 秒
     step.again   { done: () => bool, ready: () => bool }：同一顆按鈕要按很多次時用（ready 時再按一次 act，直到 done）
     step.scroll  進到這一步時捲到哪個元素（CSS 選擇器） */
(function () {
  'use strict';
  const CFG = window.EL_TOUR; if (!CFG) return;
  const $ = id => document.getElementById(id);
  const L = () => (typeof currentLang !== 'undefined' ? currentLang : 'zh');
  const T = (zh, en) => L() === 'en' ? en : zh;

  /* ── 暫停：凍住頁面的時間（kNow）與舊引擎的逐格動畫（animate* 開頭的 rAF） ── */
  const rawNow = performance.now.bind(performance);
  const rawRAF = window.requestAnimationFrame.bind(window);
  let paused = false, pauseAt = 0, pausedTotal = 0;
  const vNow = () => (paused ? pauseAt : rawNow()) - pausedTotal;
  try { if (typeof kNow === 'function') kNow = function () { return vNow() / 1000; }; } catch (e) { /* 沒有 kNow 就只凍舊引擎 */ }
  const held = new Set();
  const HOLD = CFG.hold || /^animate/;   /* 暫停時要整個停住的逐格迴圈（函式名稱）；實驗台式新畫布的 v5Loop 可用 CFG.hold 加進來 */
  window.requestAnimationFrame = function (cb) {
    if (paused && cb && HOLD.test(cb.name || '')) { held.add(cb); return 0; }
    return rawRAF(cb);
  };
  function setPaused(p) {
    if (p === paused) return;
    if (p) { pauseAt = rawNow(); paused = true; }
    else { pausedTotal += rawNow() - pauseAt; paused = false; const list = [...held]; held.clear(); list.forEach(cb => rawRAF(cb)); }
    updatePauseBtn();
  }

  /* ── 模式列（放在頁首和分頁鈕中間，和 organics 同一套） ── */
  function buildBar() {
    if ($('modeBar')) return;
    const nav = document.querySelector('.nav-tabs, .tab-container'); if (!nav) return;
    const bar = document.createElement('div');
    bar.className = 'mode-bar'; bar.id = 'modeBar'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', '使用模式');
    const hintZh = '老師講解：按下去就從這個分頁的第一步開始，自動把實驗一步一步做給大家看，可暫停、從頭重播。學生操作：自己按按鈕做實驗。';
    const hintEn = 'Teacher: starts from the first step of this tab and runs the experiments step by step on its own. You can pause or replay. Student: press the buttons and do the experiments yourself.';
    bar.innerHTML =
      '<div class="mode-row">' +
        '<button class="mode-pill active" id="mode-student" type="button" aria-pressed="true" data-zh="✋ 學生操作" data-en="✋ Student: hands-on">✋ 學生操作</button>' +
        '<button class="mode-pill" id="mode-teacher" type="button" aria-pressed="false" data-zh="👩‍🏫 老師講解" data-en="👩‍🏫 Teacher: guided tour">👩‍🏫 老師講解</button>' +
      '</div>' +
      '<div class="teach-bar" id="teachBar">' +
        '<button class="teach-btn" id="teach-pause" type="button" data-zh="⏸ 暫停" data-en="⏸ Pause">⏸ 暫停</button>' +
        '<button class="teach-btn" id="teach-replay" type="button" data-zh="↺ 從頭重播" data-en="↺ Replay">↺ 從頭重播</button>' +
        '<div class="teach-track"><div class="teach-fill" id="teach-fill"></div></div>' +
        '<div class="teach-note" id="teach-note" data-zh="" data-en=""></div>' +
      '</div>' +
      '<div class="mode-hint" data-zh="' + hintZh + '" data-en="' + hintEn + '">' + T(hintZh, hintEn) + '</div>';
    nav.parentNode.insertBefore(bar, nav);
    bar.querySelectorAll('[data-zh]').forEach(el => { if (el.id !== 'teach-note') el.innerHTML = T(el.getAttribute('data-zh'), el.getAttribute('data-en')); });
    $('mode-student').addEventListener('click', () => setMode('student'));
    $('mode-teacher').addEventListener('click', () => setMode('teacher'));
    $('teach-pause').addEventListener('click', () => { if (tourOn) { setPaused(!paused); if (!paused && run) note(run.steps[run.i] || {}); } });
    $('teach-replay').addEventListener('click', () => { if (tourOn) { setPaused(false); startTour(CFG.current()); } });
  }
  function noteText(zh, en) { const n = $('teach-note'); if (!n) return; n.setAttribute('data-zh', zh); n.setAttribute('data-en', en); n.innerHTML = T(zh, en); }
  function note(s) {
    if (!run) return;
    const k = run.i + 1, n = run.steps.length;
    noteText(`第 ${k} / ${n} 步：${s.zh || ''}`, `Step ${k} / ${n}: ${s.en || ''}`);
  }
  function fill(p) { const f = $('teach-fill'); if (f) f.style.width = Math.max(0, Math.min(1, p)) * 100 + '%'; }
  function updatePauseBtn() {
    const b = $('teach-pause'); if (!b) return;
    const zh = paused ? '▶ 繼續' : '⏸ 暫停', en = paused ? '▶ Resume' : '⏸ Pause';
    b.setAttribute('data-zh', zh); b.setAttribute('data-en', en); b.textContent = T(zh, en);
  }

  /* ── 劇本執行 ── */
  let tourOn = false, run = null, lastTs = 0, looping = false;
  const scrollTo = sel => { const el = sel && document.querySelector(sel); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  function safe(fn) { try { return fn && fn(); } catch (e) { if (window.console) console.warn('[tour]', e); } }
  function startTour(tab) {
    const cfg = CFG.tabs[tab];
    run = null; fill(0);
    if (!cfg) { noteText('這個分頁沒有實驗，請看說明文字。', 'No experiment on this tab — read the notes.'); return; }
    safe(cfg.reset);
    run = { tab, steps: cfg.steps, i: -1, t: 0 };
    const sec = document.getElementById(tab); if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    nextStep();
    ensureLoop();
  }
  function nextStep() {
    if (!run) return;
    run.i++; run.t = 0; run.gap = 0;
    if (run.i >= run.steps.length) { noteText('這個分頁講完了 ✔ 可以按「從頭重播」，或換下一個分頁。', 'This tab is done ✔ Replay, or move on to the next tab.'); fill(1); run.i = run.steps.length; run.end = true; return; }
    const s = run.steps[run.i];
    note(s); if (s.scroll) scrollTo(s.scroll);
    safe(s.act);
  }
  function tick(ts) {
    looping = false;
    if (!tourOn) return;
    const dt = lastTs ? Math.min(0.1, (ts - lastTs) / 1000) : 0; lastTs = ts;
    if (run && !run.end && !paused) {
      const s = run.steps[run.i]; run.t += dt;
      const wait = s.wait === undefined ? 2 : s.wait;
      if (s.again && !safe(s.again.done)) {
        run.gap += dt;
        if (run.t >= wait && run.gap >= (s.again.gap || 0.6) && safe(s.again.ready)) { run.gap = 0; safe(s.act); }
        if (run.t > wait + 60) nextStep();
      } else {
        const ok = !s.until || safe(s.until);
        if ((run.t >= wait && ok) || run.t > wait + 25) nextStep();
      }
      if (run) fill(run.end ? 1 : (run.i + Math.min(1, run.t / Math.max(0.5, (s.wait || 2) + 1))) / run.steps.length);
    }
    ensureLoop();
  }
  function ensureLoop() { if (!looping && tourOn) { looping = true; rawRAF(tick); } }

  function setMode(m) {
    const teacher = m === 'teacher';
    document.body.classList.toggle('mode-teacher', teacher);
    $('mode-student').classList.toggle('active', !teacher); $('mode-student').setAttribute('aria-pressed', String(!teacher));
    $('mode-teacher').classList.toggle('active', teacher); $('mode-teacher').setAttribute('aria-pressed', String(teacher));
    setPaused(false);
    tourOn = teacher; lastTs = 0;
    if (teacher) startTour(CFG.current());
    else { run = null; fill(0); noteText('', ''); safe(CFG.resetAll); }
  }

  /* 換分頁：老師講解就從新分頁的第一步開始 */
  const origTab = window[CFG.tabFn];
  if (typeof origTab === 'function') {
    window[CFG.tabFn] = function () {
      const r = origTab.apply(this, arguments);
      if (tourOn) { setPaused(false); startTour(CFG.current()); }
      return r;
    };
  }
  /* 老師講解途中，學生自己按了分頁裡的按鈕或畫布 → 先暫停 */
  document.addEventListener('pointerdown', e => {
    if (!tourOn || !e.isTrusted || paused) return;
    const el = e.target.closest && e.target.closest('.tab-content button, .tab-content canvas, .sub-tab-btn');
    if (!el || el.closest('#modeBar') || el.classList.contains('fs-btn')) return;
    setPaused(true);
    noteText('你自己按了按鈕，老師講解先暫停；按「▶ 繼續」接著播，或按「↺ 從頭重播」。', 'You pressed a button, so the tour is paused. Press “▶ Resume” to continue, or “↺ Replay”.');
  }, true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildBar); else buildBar();
})();
