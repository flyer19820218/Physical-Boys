/* electronics_2 有聲講解（外層加法）
 * 只做三件事：載入 manifest.json / stage.json、依序播放 manifest 裡的每一句音檔、依每句內容呼叫頁面原本的函式切換畫面。
 * 不碰 Canvas/SVG、動畫、題庫；不改任何既有 js。載入失敗時整個功能隱藏，原頁面完全不受影響。
 * 音檔與網頁同一個網域（audio/electronics_2/mp3/）。
 */
(function () {
  'use strict';
  var MANIFEST_URL = 'audio/electronics_2/manifest.json';
  var STAGE_URL = 'audio/electronics_2/stage.json';
  // 音檔與網頁同一個網域（audio/electronics_2/mp3/）：iPad Safari 對 GitHub Release 的下載網址（octet-stream＋attachment）常常無法播放。
  var AUDIO_BASE = 'audio/electronics_2/mp3/';
  var AUDIO_FALLBACK = AUDIO_BASE; // 本課沒有 GitHub Release 備援：載入失敗就直接改用字數估時，講解不中斷
  var player = null; // 全程只用同一個 Audio 元素：iOS 只在「使用者點擊」那一刻解鎖，新建的 Audio 之後自動播放會被擋
  var SEC_PER_CHAR = 0.3; // 音檔載入失敗時，依字數估一個等待秒數，讓講解不中斷

  var items = [], stage = { cuts: {}, at: {}, subs: {} }, total = 0;
  var idx = 0, state = 'idle', token = 0;
  var audio = null, timer = null, waitLeft = 0, waitStart = 0, waitDone = null, cache = {};
  var ui = {};

  var AV = { '彥君': 'assets/characters/yanjun/pointer_board.png', '曉臻': 'assets/characters/xiaozhen/normal.png' };
  var WHO = { '彥君': '彥君老師', '曉臻': '曉臻助教', '合聲': '兩人' };
  var COLOR = { '彥君': '#6db3ff', '曉臻': '#ff8fbf', '合聲': '#c9a8ff' };
  var PACE = 1.15; // 逐字變色的節奏（與試聽播放器相同）
  var raf = 0;

  function css() {
    var s = document.createElement('style');
    s.textContent = [
      '.vx-open{min-height:52px;padding:8px 26px;border-radius:999px;cursor:pointer;font-size:21px;font-weight:700;font-family:inherit;line-height:1.3;background:transparent;color:#55e9ff;border:2px solid #55e9ff;touch-action:manipulation;transition:all .2s}',
      '.vx-open:hover,.vx-open.on{background:#55e9ff;color:#11261f}',
      '.vx-panel{position:fixed;left:50%;bottom:0;transform:translateX(-50%);z-index:9000;width:min(900px,100vw);box-sizing:border-box;padding:0 8px;pointer-events:none;display:none}',
      '.vx-panel.show{display:block}',
      '.vx-cap{position:relative;display:flex;align-items:flex-end;justify-content:space-between;gap:6px}',
      '.vx-av{flex:0 0 auto;height:130px;width:auto;transition:opacity .25s,filter .25s;opacity:.35;filter:grayscale(.6);pointer-events:none}',
      '.vx-av.on{opacity:1;filter:none}',
      '.vx-bub{pointer-events:auto;flex:1 1 auto;min-width:0;margin-bottom:14px;padding:10px 14px 20px;border-radius:14px;background:rgba(17,38,31,.94);border:2px solid #55e9ff;color:#f2ecd9;box-shadow:0 6px 18px rgba(0,0,0,.55);font-family:inherit;position:relative}',
      '.vx-who{display:inline-block;margin-bottom:4px;padding:0 10px;border-radius:999px;font-size:14px;font-weight:700;color:#11261f;background:#6db3ff}',
      '.vx-txt{font-size:21px;line-height:1.55;min-height:2.4em;padding-top:2px}',
      '.vx-txt span{color:rgba(242,236,217,.55);transition:color .12s}',
      '.vx-txt span.on{color:#fff}',
      '.vx-ctl{position:absolute;top:2px;right:4px;display:flex;gap:0}',
      '.vx-ic{width:32px;height:32px;display:flex;align-items:center;justify-content:center;padding:0;border-radius:50%;border:0;background:transparent;color:#9af06f;font-size:18px;line-height:1;cursor:pointer;touch-action:manipulation;font-family:inherit}',
      '.vx-ic:hover:not(:disabled){background:rgba(154,240,111,.2)}.vx-ic:disabled{opacity:.3;cursor:default}',
      '.vx-line{position:absolute;left:10px;right:10px;bottom:0;height:18px;cursor:pointer;touch-action:none;user-select:none}',
      '.vx-track{position:absolute;left:0;right:0;bottom:7px;height:4px;border-radius:2px;background:rgba(255,255,255,.14);overflow:hidden}',
      '.vx-fill{height:100%;width:0;background:#fde047}',
      '.vx-pin{pointer-events:none;position:relative;margin:0 auto 10px;max-width:min(560px,100%);box-sizing:border-box;padding:8px 14px;border-radius:12px;background:#fde047;color:#11261f;font-size:19px;font-weight:700;line-height:1.4;text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.5);display:none}',
      '.vx-pin.show{display:block}',
      'body.vx-show{padding-bottom:280px}',
      '@media (max-width:620px){.vx-av{height:78px}.vx-txt{font-size:17px}.vx-bub{padding:8px 10px 12px}body.vx-show{padding-bottom:240px}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function el(tag, cls, text, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }

  function buildUI() {
    css();
    var host = document.querySelector('#modeBar .mode-row') || document.querySelector('#modeBar');
    ui.open = el('button', 'vx-open', '🔊 有聲講解');
    ui.open.type = 'button';
    ui.open.setAttribute('aria-pressed', 'false');
    if (host) host.appendChild(ui.open); else document.body.appendChild(ui.open);

    ui.panel = el('div', 'vx-panel', null, document.body);
    ui.pin = el('div', 'vx-pin', '', ui.panel);
    ui.panel.setAttribute('role', 'region');
    ui.panel.setAttribute('aria-label', '有聲講解');
    var cap = el('div', 'vx-cap', null, ui.panel);
    ui.avL = el('img', 'vx-av', null, cap); ui.avL.src = AV['彥君']; ui.avL.alt = '彥君老師';
    var bub = el('div', 'vx-bub', null, cap);
    ui.who = el('span', 'vx-who', '', bub);
    ui.sub = el('div', 'vx-txt', '按 ▶ 聽彥君老師與曉臻助教講解。', bub);
    ui.sub.setAttribute('aria-live', 'polite');
    var ctl = el('div', 'vx-ctl', null, bub);
    var IC = {
      back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/><text x="12" y="16.5" font-size="7.5" font-weight="700" text-anchor="middle" font-family="sans-serif">5</text></svg>',
      fwd: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 5V2l5 4-5 4V7a5 5 0 1 0 5 5h2a7 7 0 1 1-7-7z"/><text x="12" y="16.5" font-size="7.5" font-weight="700" text-anchor="middle" font-family="sans-serif">5</text></svg>',
      play: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M7 4v16l13-8z"/></svg>',
      pause: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
      stop: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>'
    };
    function mk(ic, title) { var b = el('button', 'vx-ic', null, ctl); b.innerHTML = IC[ic]; b.title = title; b.setAttribute('aria-label', title); b.type = 'button'; return b; }
    ui.back = mk('back', '倒退 5 秒');
    ui.start = mk('play', '開始／繼續');
    ui.pause = mk('pause', '暫停');
    ui.fwd = mk('fwd', '快轉 5 秒');
    ui.stop = mk('stop', '停止');
    var tr = el('div', 'vx-line', null, bub);
    tr.setAttribute('role', 'slider'); tr.setAttribute('aria-label', '拖曳或點選，跳到某一句');
    var track = el('div', 'vx-track', null, tr);
    ui.fill = el('div', 'vx-fill', null, track);
    bindBar(tr);
    ui.count = { textContent: '' };
    ui.avR = el('img', 'vx-av', null, cap); ui.avR.src = AV['曉臻']; ui.avR.alt = '曉臻助教';
    ui.who.style.display = 'none';

    ui.open.addEventListener('click', function () {
      var show = !ui.panel.classList.contains('show');
      if (!show) stop();
      ui.panel.classList.toggle('show', show);
      document.body.classList.toggle('vx-show', show); // 面板打開時頁尾留白，讓底部的按鈕（例如接線練習）捲得上來
      ui.open.classList.toggle('on', show);
      ui.open.setAttribute('aria-pressed', String(show));
      if (show && state === 'idle') start();   // 打開面板就自動開始播（這一下點擊就是瀏覽器要的「使用者操作」，不必再按 ▶）
    });
    // 老師講解模式的自動導覽會自己換分頁，和語音同時跑就會對不上：語音播放中一律留在學生操作。
    // 播放中若有人按了「老師講解」，就切回學生操作，並把目前這一句的畫面重新套上。
    new MutationObserver(function () {
      if (state === 'idle' || !document.body.classList.contains('mode-teacher')) return;
      var sb = document.getElementById('mode-student'); if (sb) sb.click();
      if (cur.tab) goto(cur.tab, cur.sub, cur.step, false);
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    ui.start.addEventListener('click', start);
    ui.pause.addEventListener('click', pause);
    ui.stop.addEventListener('click', stop);
    ui.back.addEventListener('click', function () { seek(-5); });
    ui.fwd.addEventListener('click', function () { seek(5); });
    refresh();
  }

  // 進度條：點一下或拖曳，就從該句開始播（畫面會依前面的切頁、動畫、釘選還原）
  function bindBar(bar) {
    var dragging = false;
    function valueAt(ev) {
      var r = bar.getBoundingClientRect();
      var f = Math.max(0, Math.min(1, (ev.clientX - r.left) / (r.width || 1)));
      return { n: Math.min(total - 1, Math.floor(f * total)), f: f };
    }
    bar.addEventListener('pointerdown', function (ev) {
      if (!total) return;
      dragging = true;
      try { bar.setPointerCapture(ev.pointerId); } catch (e) {}
      var v = valueAt(ev); ui.fill.style.width = (v.f * 100) + '%';
      ev.preventDefault();
    });
    bar.addEventListener('pointermove', function (ev) {
      if (!dragging) return;
      var v = valueAt(ev); ui.fill.style.width = (v.f * 100) + '%';
    });
    bar.addEventListener('pointerup', function (ev) {
      if (!dragging) return;
      dragging = false;
      jumpToLine(valueAt(ev).n);
    });
    bar.addEventListener('pointercancel', function () { dragging = false; progress(lineNo()); });
  }

  // 從第 n 句（0 起算）開始播：先停掉目前的音檔，再把前面的設定還原，然後接著播
  function jumpToLine(n) {
    var k = -1, cnt = 0;
    for (var i = 0; i < items.length; i++) {
      if (items[i].kind === 'line') { if (cnt === n) { k = i; break; } cnt++; }
    }
    if (k < 0) return;
    halt();
    state = 'playing'; idx = k; progress(n); refresh();
    syncTo(k);
    step();
  }

  function refresh() {
    ui.start.disabled = state === 'playing';
    ui.pause.disabled = state !== 'playing';
    ui.stop.disabled = state === 'idle';
    ui.back.disabled = ui.fwd.disabled = state === 'idle';
  }

  function lineNo() { // 目前播到第幾句說話行
    var n = 0;
    for (var i = 0; i < idx && i < items.length; i++) if (items[i].kind === 'line') n++;
    return n;
  }

  function progress(doneLines) {
    ui.fill.style.width = (total ? (doneLines / total) * 100 : 0) + '%';
  }

  // ─── 切頁與畫面場景（本課專用）───
  // 本課頁面用 switchTab、setT1Sub、setT2Sub、setT3State、setT4Sub、setT5Mode、setT6View 等函式控制畫面，
  // 每個 (分頁, 子頁) 對應「直接呼叫頁面原本的函式」，不改任何既有程式。
  var cur = { tab: null, sub: null, step: 0 };
  var SCENE_CVS = { sym: 'cvs-tab1', sp: 'cvs-tab1', water: 'cvs-tab2', par: 'cvs-tab2', def: 'cvs-tab2', pot: 'cvs-tab2',
    closed: 'cvs-tab3', open: 'cvs-tab3', short: 'cvs-tab3', battery: 'cvs-tab4', bulb: 'cvs-tab4', quiz: 'cvs-tab4',
    normal: 'cvs-tab5', ammeter_error: 'cvs-tab5', voltmeter: 'cvs-tab5', meter_a: 'cvs-mh-a', meter_v: 'cvs-mh-v',
    wire: 'cvs-wire', ladder: 'cvs-t6', ref: 'cvs-t6' };
  function $(id) { return document.getElementById(id); }
  // 「按」頁面上的按鈕（觸發它原本的 onclick），學生看到的就是那顆按鈕亮起來；找不到按鈕才直接呼叫函式
  function press(id, fn) { var b = $(id); if (b && b.click) b.click(); else if (fn) fn(); }
  var ramp = 0, mhTimer = 0;
  function clearTimers() { if (ramp) { clearInterval(ramp); ramp = 0; } if (mhTimer) { clearTimeout(mhTimer); mhTimer = 0; } }
  // 分頁六外電阻滑桿：慢慢拉到目標值（同頁面老師講解的 t6ramp）；跳句時（anim=false）直接設定
  function rampR(to, ms, anim) {
    var from = typeof t6_R === 'number' ? t6_R : 20;
    if (!anim || from === to) { setT6R(to); return; }
    var t0 = Date.now();
    ramp = setInterval(function () {
      var p = Math.min(1, (Date.now() - t0) / ms), v = Math.round(from + (to - from) * p);
      if (t6_R !== v) setT6R(v);
      if (p >= 1) { clearInterval(ramp); ramp = 0; }
    }, 40);
  }
  // 分頁五「電表怎麼用」：按第 i 個步驟鈕（1 歸零／2 串聯或並聯／3 三個量程／4 由大到小）。
  // 剛切進分頁五時，頁面會在稍後把兩個動畫重設回第 1 步，所以 80 毫秒後再按一次
  function chip(list, i) {
    var c = document.querySelectorAll('#' + list + ' .mh-chip')[i - 1];
    if (!c) return;
    c.click();
    mhTimer = setTimeout(function () { mhTimer = 0; if (!c.classList.contains('on')) c.click(); }, 80);
  }
  function t5task(i, mode, id) { // 同頁面老師講解 t5s(i, mode)：題目卡換到第 i 題，再按該題的接法鈕
    try { if (t5_idx !== i) { t5_idx = i; t5_renderTask(); } } catch (e) {}
    press(id, function () { setT5Mode(mode); });
  }

  // ─── 接線練習：用頁面原本給老師模式用的 window.WIRING（setWires／demo.act／target）一條一條接給學生看 ───
  // 步驟：1 基本題（空）　2～7 基本題三條線（選起點→接上）　8 檢查接線（燈亮）
  //       9 會考題（空）　10～21 會考題六條線（選起點→接上）　22 通電　23 檢查接線
  function wireLevel(i) {
    var b = document.querySelectorAll('#wl-lv .wl-btn')[i];
    if (b) b.click();
  }
  function wireKey(w) { return w.a + '|' + w.b; }
  // lv：題目等級（0 基本題、2 會考題）；m：第幾個小步（0 起算）；n：總共幾條線；nx：線接完後的額外動作數（基本題 1：檢查；會考題 2：通電、檢查）
  function wireDemo(lv, m, n, nx) {
    var W = window.WIRING, st = W.state;
    if (st.lv !== lv || st.qi !== 0) W.load(lv, 0);
    var tgt = W.target(), placed, sel = null, ex = 0;
    if (m < 2 * n) { var k = m >> 1; placed = k + (m & 1); sel = (m & 1) ? null : tgt[k].a; }
    else { placed = n; ex = m - 2 * n + 1; }
    var wantPassed = ex >= nx, wantOn = nx === 2 ? ex >= 1 : wantPassed;
    var want = tgt.slice(0, placed), wk = want.map(wireKey), ck = st.wires.map(wireKey);
    var prefix = ck.length <= wk.length && ck.every(function (x, i) { return x === wk[i]; });
    var reload = !prefix || (st.on && !wantOn) || (st.passed && !wantPassed);
    if (reload) { W.load(lv, 0); ck = []; }
    if (reload || ck.length !== wk.length) W.setWires(want);
    st.sel = sel; st.sig = '';
    if (wantOn && !st.on && !wantPassed) W.demo.act('on');
    if (wantPassed && !st.passed) W.demo.act('check');
  }
  // 接線畫布：縮到「字幕框上方」放得下，電路圖和器材才能同時看到（不縮的話下半部的器材會被字幕框蓋住）
  function fitWire() {
    var cv = $('cvs-wire'), b = ui.panel && ui.panel.querySelector('.vx-bub');
    if (!cv) return;
    var top = b ? b.getBoundingClientRect().top : window.innerHeight;
    cv.style.width = 'auto'; cv.style.maxWidth = '100%'; cv.style.display = 'block'; cv.style.margin = '0 auto';
    cv.style.maxHeight = Math.max(280, top - 56 - 24) / (window.__tvZoom || 1) + 'px';   // 電視模式放大時 top 是螢幕像素，要除以倍率
  }
  function unfitWire() {
    var cv = $('cvs-wire');
    if (cv) { cv.style.width = cv.style.maxWidth = cv.style.maxHeight = cv.style.display = cv.style.margin = ''; }
  }
  // 每個場景的「步驟」＝頁面老師講解 STAGE 表的狀態（electronics_2.html 約 4355 行）：
  //   water：1 一顆·電流　2 一顆·電子　3 兩顆串聯·電流　4 兩顆串聯·電子（STAGE.t2 第 1～4 步）
  //   par：1 電池並聯·電流　2 電池並聯·電子（STAGE.t2 第 5、6 步）；def、pot＝第 7、8 步
  //   battery：1 單一　2 串聯　3 並聯；bulb：1 純串聯　2 純並聯　3 串並聯組合　4 串聯剪線　5 並聯剪線；quiz：1 題目　2 揭曉解答
  //   meter_a／meter_v：1 歸零　2 串聯／並聯　3 三個量程　4 由大到小；wire：1～23（見 wireDemo 上方說明）
  //   ladder：1 外電阻 2.0 Ω　2 外電阻慢慢變小　3 外電阻慢慢變大
  var BULB = [null, 'series', 'parallel', 'complex', 'series', 'parallel'];
  var BULB_ID = { series: 'btn-t4-bulb-s', parallel: 'btn-t4-bulb-p', complex: 'btn-t4-bulb-c' };
  function t2(sub, cells, view) {
    press('tab2-sub-' + sub, function () { setT2Sub(sub); });
    if (sub === 'water') press('btn-t2-c' + cells, function () { setT2Cells(cells); }); else setT2Cells(cells);
    if (sub === 'water' || sub === 'par') press('btn-t2-view-' + view, function () { setT2View(view); }); else setT2View(view);
  }
  function t4(sub) { press({ battery: 'tab4-sub-bat', bulb: 'tab4-sub-bulb', quiz: 'tab4-sub-quiz' }[sub], function () { setT4Sub(sub); }); }
  function rng(step, max) { return step >= 1 && step <= max ? step : 1; }
  var SCENES = {
    sym: function () { press('tab1-sub-sym', function () { setT1Sub('sym'); }); },
    sp: function () { press('tab1-sub-sp', function () { setT1Sub('sp'); }); },
    water: function (step) { step = rng(step, 4); t2('water', step <= 2 ? 1 : 2, step % 2 ? 'macro' : 'micro'); },
    par: function (step) { t2('par', 1, rng(step, 2) === 1 ? 'macro' : 'micro'); },
    def: function () { t2('def', 1, 'macro'); },
    pot: function () { t2('pot', 1, 'macro'); },
    closed: function () { press('btn-t3-close', function () { setT3State('closed'); }); },
    open: function () { press('btn-t3-open', function () { setT3State('open'); }); },
    short: function () { press('btn-t3-short', function () { setT3State('short'); }); },
    battery: function (step) {
      step = rng(step, 3); t4('battery'); setT4Bulb('series');
      press(['btn-t4-bat-1', 'btn-t4-bat-s', 'btn-t4-bat-p'][step - 1], function () { setT4Battery(step); });
    },
    bulb: function (step) {
      step = rng(step, 5); t4('bulb'); setT4Battery(1);
      press(BULB_ID[BULB[step]], function () { setT4Bulb(BULB[step]); }); // 換接法時頁面會把剪線還原
      if (step >= 4) press('btn-t4-cut', toggleT4Cut);                      // 再按「模擬剪斷導線」
    },
    quiz: function (step) {
      t4('quiz'); setT4Battery(1); setT4Bulb('series');                     // 換到這個子頁時頁面會先蓋住解答
      if (step === 2) { var b = document.querySelector('#t4-ctrl-quiz .action-btn'); if (b) b.click(); else t4_showQuizAns(); }
    },
    normal: function () { t5task(0, 'normal', 'btn-t5-normal'); },
    ammeter_error: function () { t5task(1, 'ammeter_error', 'btn-t5-ammeter'); },
    voltmeter: function () { t5task(2, 'voltmeter', 'btn-t5-voltmeter'); },
    meter_a: function (step) { chip('mh-steps-a', rng(step, 4)); },
    meter_v: function (step) { chip('mh-steps-v', rng(step, 4)); },
    wire: function (step) { // 接線練習（步驟對照見上面註解與 wireDemo）
      fitWire();
      var W = window.WIRING;
      if (step <= 1) { wireLevel(0); return; }                // 基本題：全新、什麼線都還沒接
      if (step === 9) { wireLevel(2); return; }               // 會考題：全新
      if (!W || !W.demo) return;
      if (step <= 8) wireDemo(0, step - 2, 3, 1);             // 基本題：接三條線→檢查接線
      else wireDemo(2, step - 10, 6, 2);                      // 會考題：接六條線→通電→檢查接線
    },
    ladder: function (step, anim) {
      press('btn-t6-ladder', function () { setT6View('ladder'); });
      step = rng(step, 3);
      if (step === 1) rampR(20, 0, false);
      else rampR(step === 2 ? 1 : 100, step === 2 ? 2500 : 3000, anim);
    },
    ref: function () { press('btn-t6-ref', function () { setT6View('ref'); }); }
  };

  function sceneOf(tab, sub, stepNo, anim) {
    stepNo = stepNo || 1;
    if (anim === undefined) anim = true;
    clearTimers();
    if (sub !== 'wire') unfitWire();
    var btn = document.querySelector('.tab-btn[data-tab="' + tab + '"]');
    var changedTab = false;
    if (btn && !btn.classList.contains('active')) { btn.click(); changedTab = true; }
    try {
      if (sub && SCENES[sub]) SCENES[sub](stepNo, anim);
    } catch (e) { if (window.console) console.warn('[有聲講解] 場景失敗', sub, e); }
    var prev = cur; // 先記下「原本的畫面」，再比較：換了分頁或子頁，就捲到該子頁的畫布（電路圖、動畫）
    cur = { tab: tab, sub: sub, step: stepNo };
    if (changedTab || prev.tab !== tab || prev.sub !== sub) bringIntoView($(SCENE_CVS[sub]));
  }
  var goto = sceneOf;

  function bringIntoView(target) {
    if (!target || !target.getBoundingClientRect) return;
    var r = target.getBoundingClientRect();
    var panelTop = ui.panel.querySelector('.vx-bub').getBoundingClientRect().top;
    if (r.top >= 56 && r.bottom <= panelTop - 8) return; // 已完整在畫面內，不動
    var room = panelTop - 56 - r.height; // 動畫上下剩餘空間，讓動畫置中於字幕框上方
    var y = window.pageYOffset + r.top - 56 - Math.max(0, room / 2);
    try { window.scrollTo({ top: y, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, y); }
  }

  // 句中換畫面：依音檔播放比例（0～1）觸發，例如「電量越大…距離越遠…」說到哪就換到哪
  var actTimer = 0;
  function stopActs() { if (actTimer) { clearInterval(actTimer); actTimer = 0; } }
  function runActs(it, a, my) {
    stopActs();
    var acts = stage.acts && stage.acts[it.id];
    if (!acts || !acts.length) return;
    var fired = [];
    actTimer = setInterval(function () {
      if (my !== token) { stopActs(); return; }
      var d = a.duration, ct = a.currentTime || 0;
      var f = (d && isFinite(d) && d > 0) ? ct / d : ct / Math.max(1.5, it.text.length * SEC_PER_CHAR);
      var left = 0;
      for (var i = 0; i < acts.length; i++) {
        if (fired[i]) continue;
        if (f >= acts[i][0]) { fired[i] = 1; goto(acts[i][1], acts[i][2], acts[i][3], true); }
        else left++;
      }
      if (!left) stopActs();
    }, 50);
  }

  // 字幕：逐字包 span，播放時依音檔進度逐字變色
  var chars = [];
  function showSub(item) {
    var text = displayText(stage.subs[item.id] || item.text);
    ui.sub.textContent = '';
    chars = [];
    for (var i = 0; i < text.length; i++) chars.push(el('span', '', text[i], ui.sub));
    var who = item.speaker;
    ui.who.style.display = '';
    ui.who.textContent = WHO[who] || who;
    ui.who.style.background = COLOR[who] || '#6db3ff';
    var avs = stage.avatars && stage.avatars[item.id];  // 頭像圖庫：每句各顯示哪一張（AGENTS_VOICE 2-1）
    if (avs) { if (avs['彥君']) ui.avL.src = avs['彥君']; if (avs['曉臻']) ui.avR.src = avs['曉臻']; }
    ui.avL.classList.toggle('on', who === '彥君' || who === '合聲');
    ui.avR.classList.toggle('on', who === '曉臻' || who === '合聲');
  }

  function trackChars(a) {
    cancelAnimationFrame(raf);
    (function tick() { // 只依音檔的實際播放位置變色；長度未知或還沒開始播時不動，避免先跑快再回彈
      var d = a.duration, p = 0;
      if (d && isFinite(d) && a.currentTime > 0) p = Math.min(1, a.currentTime * PACE / d);
      var n = p > 0 ? Math.min(chars.length, Math.floor(p * chars.length) + 1) : 0;
      for (var i = 0; i < chars.length; i++) chars[i].className = i < n ? 'on' : '';
      raf = requestAnimationFrame(tick);
    })();
  }

  // 讀音稿的「恩極／艾斯極」螢幕上顯示成 N極／S極（念的字不變）
  function displayText(t) {
    return String(t || '').replace(/恩極/g, 'N極').replace(/艾斯極/g, 'S極');
  }

  function setPin(text) {
    text = (stage.pins && stage.pins[text]) || displayText(text);   // 釘選黃條的數字也轉阿拉伯數字（stage.pins）
    ui.pin.textContent = text || '';
    ui.pin.classList.toggle('show', !!text);
  }

  // ─── 計時（＊停）可暫停 ───
  function wait(sec, done) {
    waitLeft = sec * 1000; waitDone = done; waitStart = Date.now();
    timer = setTimeout(function () { timer = null; waitDone = null; done(); }, waitLeft);
  }
  function clearWait() { if (timer) { clearTimeout(timer); timer = null; } }

  // ─── 主迴圈 ───
  function step() {
    if (state !== 'playing') return;
    if (idx >= items.length) { finish(); return; }
    var it = items[idx], my = token;
    if (it.kind === 'marker') {
      var m = /^[＊*]\s*(切頁|停|釘選)\s*[：:]\s*(.+)$/.exec(it.text || '');
      idx++;
      if (m && m[1] === '切頁') {
        var c = stage.cuts[m[2].trim()];
        setPin('');
        if (c) goto(c.tab, c.sub, c.step);
      } else if (m && m[1] === '釘選') {
        setPin(m[2].trim());
      } else if (m && m[1] === '停') {
        var sec = parseFloat(m[2]);
        if (sec > 0) { wait(sec, function () { if (my === token) step(); }); return; }
      }
      step();
      return;
    }
    playLine(it, my);
  }

  function getAudio(it) {
    if (!player) { player = new Audio(); player.preload = 'auto'; }
    var a = player;
    a.onended = a.onerror = null;
    a.dataset.tried = '';
    a.src = AUDIO_BASE + encodeURIComponent(it.file);
    return a;
  }

  function preloadNext() { // 先把下一句抓進瀏覽器快取
    for (var i = idx + 1; i < items.length; i++) {
      if (items[i].kind === 'line') {
        try { fetch(AUDIO_BASE + encodeURIComponent(items[i].file), { cache: 'force-cache' }).catch(function () {}); } catch (e) {}
        return;
      }
    }
  }

  function playLine(it, my) {
    var at = stage.at[it.id];
    stopActs();
    if (at) goto(at.tab, at.sub, at.step, true);
    showSub(it);
    var n = lineNo() + 1;
    progress(n - 1);
    var a = audio = getAudio(it);
    var advanced = false;
    function next() {
      if (advanced || my !== token) return;
      advanced = true;
      a.onended = a.onerror = null;
      for (var k = 0; k < chars.length; k++) chars[k].className = 'on';
      if (audio === a) audio = null;
      idx++;
      progress(n);
      step();
    }
    function fallback() { // 音檔讀不到：先改試 Release 備援，還是不行就照字數等一下再繼續
      if (advanced || my !== token) return;
      if (!a.dataset.tried) {
        a.dataset.tried = '1';
        a.src = AUDIO_FALLBACK + encodeURIComponent(it.file);
        var q = a.play(); if (q && q.catch) q.catch(function () {});
        return;
      }
      ui.sub.appendChild(document.createTextNode('（音檔載入失敗）'));
      audio = null;
      wait(Math.max(1.5, it.text.length * SEC_PER_CHAR), next);
    }
    a.onended = next;
    a.onerror = fallback;
    runActs(it, a, my);
    try { a.currentTime = 0; } catch (e) { /* 尚未載入，忽略 */ }
    var p = a.play();
    trackChars(a);
    if (p && p.catch) p.catch(function (err) {
      if (my !== token) return;
      if (err && err.name === 'NotAllowedError') { pause(); ui.sub.textContent = '瀏覽器擋住自動播放，請再按 ▶。'; }
      else fallback();
    });
    preloadNext();
  }

  // ─── 控制 ───
  function start() {
    if (state === 'playing') return;
    if (state === 'paused') {
      state = 'playing'; refresh();
      if (audio && audio.paused) {
        var p = audio.play(); if (p && p.catch) p.catch(function () {});
      } else if (waitDone) {
        var d = waitDone; wait(waitLeft / 1000, d);
      } else { step(); }
      return;
    }
    // 老師講解模式若開著，先切回學生操作，避免兩邊同時自動換頁
    if (document.body.classList.contains('mode-teacher')) {
      var sb = document.getElementById('mode-student'); if (sb) sb.click();
    }
    idx = 0; token++; state = 'playing'; setPin(''); progress(0); refresh();
    cur = { tab: null, sub: null, step: 0 }; // 從頭播：第一個畫面一定要捲到電路圖，不管上次停在哪
    step();
  }

  // 跳句子（快轉／倒退）後，把畫面還原成「這一句之前最後一次的設定」：切頁、動畫步驟、釘選
  function syncTo(upto) {
    var want = null, pin = '';
    for (var i = 0; i < upto && i < items.length; i++) {
      var it = items[i];
      if (it.kind === 'marker') {
        var m = /^[＊*]\s*(切頁|停|釘選)\s*[：:]\s*(.+)$/.exec(it.text || '');
        if (m && m[1] === '切頁') { var c = stage.cuts[m[2].trim()]; if (c) want = { tab: c.tab, sub: c.sub, step: 1 }; pin = ''; }
        else if (m && m[1] === '釘選') pin = m[2].trim();
      } else if (it.kind === 'line') {
        var a = stage.at[it.id];
        if (a) want = { tab: a.tab, sub: a.sub, step: a.step };
        var ac = stage.acts && stage.acts[it.id]; // 前面的句子已經播完，句中換的畫面也都換過了
        if (ac && ac.length) { var z = ac[ac.length - 1]; want = { tab: z[1], sub: z[2], step: z[3] }; }
      }
    }
    setPin(pin);
    stopActs();
    if (want) goto(want.tab, want.sub, want.step, false);
  }

  // 快轉／倒退：同一句內移動；超出範圍就跳到下一句／上一句開頭
  function seek(sec) {
    if (state === 'idle') return;
    var a = audio;
    if (!a) { return; } // ＊停 計時中不處理
    var ct = a.currentTime || 0, d = a.duration;
    if (sec > 0) {
      if (d && isFinite(d) && ct + sec < d - 0.2) { a.currentTime = ct + sec; return; }
      var was = state; halt(); idx++; progress(lineNo()); state = 'playing'; refresh(); syncTo(idx); step();
    } else {
      if (ct + sec > 0) { a.currentTime = ct + sec; return; }
      var j = idx - 1;
      while (j >= 0 && items[j].kind !== 'line') j--;
      if (ct > 1.5 || j < 0) { a.currentTime = 0; return; }
      halt(); idx = j; progress(lineNo()); state = 'playing'; refresh(); syncTo(idx); step();
    }
  }

  function pause() {
    if (state !== 'playing') return;
    state = 'paused';
    if (audio && !audio.paused) audio.pause();
    if (timer) { waitLeft = Math.max(0, waitLeft - (Date.now() - waitStart)); clearWait(); }
    refresh();
  }

  function halt() {
    cancelAnimationFrame(raf);
    token++; clearWait(); waitDone = null; stopActs(); clearTimers();
    if (audio) { audio.onended = audio.onerror = null; try { audio.pause(); } catch (e) {} }
    audio = null;
  }

  function stop() {
    halt(); state = 'idle'; idx = 0; unfitWire();
    setPin(''); progress(0);
    if (ui.sub) ui.sub.textContent = '按 ▶ 聽彥君老師與曉臻助教講解。';
    refresh();
  }

  function finish() {
    halt(); state = 'idle'; idx = 0; setPin(''); unfitWire();
    progress(total);
    ui.sub.textContent = '講解結束，可以按 ▶ 重聽。';
    refresh();
  }

  // ─── 載入：任何一步失敗就不顯示按鈕 ───
  function getJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(url + ' ' + r.status);
      return r.json();
    });
  }

  function init() {
    Promise.all([getJSON(MANIFEST_URL), getJSON(STAGE_URL)]).then(function (r) {
      items = (r[0].items || []).filter(function (i) {
        return i.kind === 'marker' || (i.kind === 'line' && i.file);
      });
      stage = r[1] || stage;
      stage.cuts = stage.cuts || {}; stage.at = stage.at || {}; stage.subs = stage.subs || {};
      total = items.filter(function (i) { return i.kind === 'line'; }).length;
      if (!total) return;
      buildUI();
    }).catch(function (e) {
      if (window.console) console.info('[有聲講解] 未啟用：', e && e.message);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
