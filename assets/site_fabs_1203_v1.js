/* 全站功能鍵：🔍 搜尋課程、🗓️ 上課進度與段考章節（2026-12-03）
 * 掛法：</body> 前一行 <script defer src="assets/site_fabs_1203_v1.js?v=20261203-a"></script>
 * 樣式與首頁星球右上角的兩顆圓鍵一致（深色圓形＋米黃框）；放在左上角「回首頁、回單元總覽、光筆」的右邊。
 * 資料：assets/museum/data/lessons.json（搜尋與進度共用）；進度彈窗直接重用 assets/museum/schedule.js。
 * 不改頁面本體、不動動畫；所有 id／class 都用 sf- 前綴，彈窗內沿用首頁的 #scheduleModal 樣式（已限定在彈窗範圍）。
 */
(function () {
  'use strict';
  if (window.__siteFabs) return;
  window.__siteFabs = true;

  /* 暫時隱藏的功能鍵（2026-12-07，老師暫時用不到）：要恢復，就把名字從 HIDE_FABS 拿掉；清空成 [] ＝ 全部顯示。
   * 'back'＝左上角左箭頭「回單元總覽」；'pen'＝鋼筆「畫筆工具」（連同它的工具列、選單一起藏）。
   * 搜尋、進度、電視鍵的位置是自動量前面按鈕排的，所以藏了會自動靠攏，不會留空位。改完要換 html 裡的 ?v=。 */
  var HIDE_FABS = ['back', 'pen'];
  var HIDE_SEL = { back: 'a.back-fab', pen: '#pt-fab,#pt-bar,#pt-menu' };
  (function () {
    var sel = HIDE_FABS.map(function (k) { return HIDE_SEL[k]; }).filter(Boolean).join(',');
    if (!sel) return;
    var st = document.createElement('style');
    st.id = 'sf-hide-fabs';
    st.textContent = sel + '{display:none!important}';
    (document.head || document.documentElement).appendChild(st);
  })();

  var SCRIPT_SRC = (document.currentScript && document.currentScript.src) || location.href;
  var DATA_URL = new URL('museum/data/lessons.json?v=20261203', SCRIPT_SRC).href;
  var SCHEDULE_URL = new URL('museum/schedule.js?v=20261117e', SCRIPT_SRC).href;
  var HOME_URL = new URL('../index.html', SCRIPT_SRC).href;

  var COPY = {
    zh: { search: '搜尋課程', schedule: '上課進度與段考章節', ph: '輸入課名或關鍵字', none: '找不到符合的課程', close: '關閉', hint: '輸入關鍵字，例如：平衡、電流、細胞', here: '（目前這一課）', loading: '載入中…' },
    en: { search: 'Search lessons', schedule: 'Pacing Guide & Exam Chapters', ph: 'Type a title or keyword', none: 'No matching lesson', close: 'Close', hint: 'Try: equilibrium, current, cell', here: '(this lesson)', loading: 'Loading…' }
  };

  function getLang() {
    var en = document.getElementById('btn-lang-en');
    if (en) {
      if (en.classList.contains('active') || en.getAttribute('aria-pressed') === 'true') return 'en';
      return 'zh';
    }
    var h = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    if (h.indexOf('en') === 0) return 'en';
    try { if (localStorage.getItem('galileo.lang') === 'en') return 'en'; } catch (e) { /* ignore */ }
    return 'zh';
  }
  function T() { return COPY[getLang()]; }

  /* ---------- 樣式 ---------- */
  var CSS = [
    /* 兩顆圓鍵：與 home-fab／back-fab 同尺寸同樣式 */
    'a.sf-fab,button.sf-fab{position:fixed;top:16px;left:198px;z-index:9999;width:48px;height:48px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;padding:0;margin:0;border-radius:50%;cursor:pointer;text-decoration:none;',
    'background:rgba(17,38,31,.92);border:2px solid #ffe066;color:#f6f3ea;box-shadow:0 8px 24px rgba(0,0,0,.6),0 0 14px rgba(255,224,102,.25);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);',
    'transition:transform .15s ease,box-shadow .15s ease,background .15s ease,color .15s ease;font:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation}',
    'a.sf-fab svg,button.sf-fab svg{width:24px;height:24px;display:block;margin:0;padding:0;border:0;border-radius:0;background:transparent;flex:none;pointer-events:none}',
    'a.sf-fab:hover,button.sf-fab:hover,a.sf-fab:focus-visible,button.sf-fab:focus-visible,button.sf-fab[aria-expanded="true"]{background:#ffe066;color:#11261f;box-shadow:0 8px 24px rgba(0,0,0,.6),0 0 20px rgba(255,224,102,.55);transform:translateY(-2px)}',
    'a.sf-fab:active,button.sf-fab:active{transform:translateY(0)}',
    '@media (max-width:520px){a.sf-fab,button.sf-fab{top:8px;width:44px;height:44px}a.sf-fab svg,button.sf-fab svg{width:20px;height:20px}}',
    '@media (hover:none) and (pointer:coarse){a.sf-fab,button.sf-fab{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}}',
    /* 搜尋面板 */
    '#sf-search{position:fixed;z-index:19500;top:74px;left:20px;width:min(520px,calc(100vw - 40px));padding:10px;border-radius:18px;border:2px solid #ffe066;background:rgba(17,38,31,.98);box-shadow:0 12px 34px rgba(0,0,0,.65);color:#f6f3ea;font-family:"Noto Sans TC",system-ui,sans-serif;line-height:1.4}',
    '#sf-search[hidden]{display:none}',
    '#sf-input{display:block;width:100%;height:48px;padding:0 14px;margin:0;border-radius:12px;border:2px solid rgba(246,243,234,.2);background:#11261f;color:#f6f3ea;font:inherit;font-size:20px;box-sizing:border-box}',
    '#sf-input:focus{outline:none;border-color:#ffe066}',
    '#sf-results{list-style:none;margin:8px 0 0;padding:0;max-height:min(52vh,460px);overflow-y:auto;-webkit-overflow-scrolling:touch}',
    '#sf-results li{margin:0;padding:0}',
    '#sf-results a{display:flex;flex-direction:column;gap:2px;min-height:48px;padding:8px 10px;border-radius:10px;text-decoration:none;color:#f6f3ea}',
    '#sf-results a:hover,#sf-results a:focus-visible{background:#24382f;outline:none}',
    '#sf-results .sf-t{font-size:20px;font-weight:700}',
    '#sf-results .sf-u{font-size:16px;color:var(--sf-hall,#ffe066)}',
    '#sf-results .sf-msg{padding:12px 10px;font-size:18px;color:#a3b8b0}',
    '@media (max-width:520px){#sf-search{top:62px;left:8px;width:calc(100vw - 16px)}}',
    /* 進度彈窗：沿用首頁樣式，變數只定義在彈窗內 */
    '#scheduleModal{--bg-base:#16241f;--bg-panel:#1e2f27;--bg-panel-hover:#24382f;--chalk-white:#f6f3ea;--chalk-muted:#9fb0a8;--chalk-yellow:#f2d675;--chalk-teal:#7fc8c4;--rule:rgba(246,243,234,.14);--ink:#0b1a15;--hall-color:#f2d675;--safe-top:env(safe-area-inset-top,0px);--safe-bottom:env(safe-area-inset-bottom,0px);--safe-left:env(safe-area-inset-left,0px);--safe-right:env(safe-area-inset-right,0px);font-family:"Noto Sans TC",system-ui,sans-serif;line-height:1.4;text-align:left}',
    '#scheduleModal *{box-sizing:border-box}',
    '#scheduleModal{display:flex;align-items:center;justify-content:center;padding:calc(12px + env(safe-area-inset-top,0px)) calc(14px + env(safe-area-inset-right,0px)) calc(12px + env(safe-area-inset-bottom,0px)) calc(14px + env(safe-area-inset-left,0px));background:rgba(11,26,21,.72);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}',
    '#scheduleModal[hidden]{display:none}',
    '#scheduleModal button{font-family:inherit;cursor:pointer;touch-action:manipulation}',
    '#scheduleModal .sf-close{position:absolute;top:12px;right:12px;width:44px;height:44px;display:flex;align-items:center;justify-content:center;padding:0;border-radius:50%;border:2px solid #ffe066;background:rgba(17,38,31,.92);color:#f6f3ea}',
    '#scheduleModal .sf-close:hover{background:#ffe066;color:#11261f}',
    '#scheduleModal .sf-close svg{width:22px;height:22px}',
    '#scheduleModal .schedule-box{position: relative; width: min(820px, 100%); max-height: 90dvh; display: flex; flex-direction: column; padding: 18px 20px 16px; border-radius: 22px; border: 2.5px solid var(--chalk-yellow); background: var(--bg-panel); box-shadow: 0 20px 60px rgba(11, 26, 21, 0.75); color: var(--chalk-white);}',
    '#scheduleModal .schedule-title{margin: 0 54px 4px 0; font-size: 22px; line-height: 1.25; color: var(--chalk-yellow);}',
    '#scheduleModal .schedule-sub{margin: 0 0 10px; font-size: 14px; line-height: 1.45; color: var(--chalk-muted);}',
    '#scheduleModal .schedule-tabs{display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; flex: none;}',
    '#scheduleModal .sch-tab{min-height: 40px; padding: 4px 16px; border-radius: 999px; border: 1.5px solid var(--rule); background: var(--bg-base); color: var(--chalk-muted); font-size: 15px; font-weight: 700; white-space: nowrap; transition: all 0.18s ease;}',
    '#scheduleModal .sch-tab:hover{color: var(--chalk-white); border-color: rgba(246, 243, 234, 0.36);}',
    '#scheduleModal .sch-tab.active{background: var(--chalk-yellow); color: var(--ink); border-color: var(--chalk-yellow);}',
    '#scheduleModal .schedule-body{overflow-y: auto; -webkit-overflow-scrolling: touch; padding-right: 4px; display: flex; flex-direction: column; gap: 12px;}',
    '#scheduleModal .sch-grade{background: rgba(22, 36, 31, 0.78); border: 1px solid var(--rule); border-radius: 14px; padding: 12px 14px;}',
    '#scheduleModal .sch-grade-head{display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; padding-bottom: 6px; border-bottom: 1px dashed var(--rule);}',
    '#scheduleModal .sch-grade-head h3{margin: 0; font-size: 18px; color: var(--chalk-white);}',
    '#scheduleModal .sch-grade-meta{font-size: 13px; color: var(--chalk-teal); font-weight: 700;}',
    '#scheduleModal .sch-sem-grid{display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px;}',
    '#scheduleModal .sch-sem-card{background: rgba(30, 47, 39, 0.72); border: 1px solid var(--rule); border-radius: 12px; padding: 10px 12px;}',
    '#scheduleModal .sch-sem-head{display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; font-size: 15px; font-weight: 700; color: var(--chalk-teal);}',
    '#scheduleModal .sch-sem-count{font-size: 12px; color: var(--chalk-muted); white-space: nowrap;}',
    '#scheduleModal .sch-unit-list{list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px;}',
    '#scheduleModal .sch-unit{border: 1px solid rgba(246, 243, 234, 0.14); border-radius: 10px; background: rgba(22, 36, 31, 0.86); overflow: hidden;}',
    '#scheduleModal .sch-unit-btn{width: 100%; min-height: 40px; padding: 6px 10px; border: 0; background: transparent; color: var(--chalk-white); display: flex; align-items: center; justify-content: space-between; gap: 8px; text-align: left; font-size: 15px; font-weight: 700;}',
    '#scheduleModal .sch-unit-btn:hover{background: rgba(255, 255, 255, 0.04);}',
    '#scheduleModal .sch-unit-main{display: flex; align-items: center; gap: 6px; flex-wrap: wrap; min-width: 0;}',
    '#scheduleModal .sch-hall-tag{font-size: 11px; font-weight: 700; padding: 2px 7px; border-radius: 999px; color: var(--hall-color); border: 1px solid color-mix(in srgb, var(--hall-color) 55%, transparent); background: color-mix(in srgb, var(--hall-color) 14%, transparent); white-space: nowrap;}',
    '#scheduleModal .sch-unit-name{line-height: 1.3; overflow-wrap: anywhere;}',
    '#scheduleModal .sch-unit-note{font-size: 12px; color: var(--chalk-muted); font-weight: 500;}',
    '#scheduleModal .sch-unit-right{display: inline-flex; align-items: center; gap: 5px; font-size: 12px; color: var(--chalk-muted); white-space: nowrap; flex: none;}',
    '#scheduleModal .sch-caret{display: inline-block; transition: transform 0.2s ease;}',
    '#scheduleModal .sch-unit.open .sch-caret{transform: rotate(180deg);}',
    '#scheduleModal .sch-unit-detail{display: none; padding: 6px 10px 10px; border-top: 1px dashed var(--rule); background: rgba(11, 26, 21, 0.45);}',
    '#scheduleModal .sch-unit.open .sch-unit-detail{display: block;}',
    '#scheduleModal .sch-lessons{display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px;}',
    '#scheduleModal .sch-lesson-link{min-height: 38px; padding: 4px 10px; display: inline-flex; align-items: center; border-radius: 8px; border: 1px solid var(--rule); background: var(--bg-panel); color: var(--chalk-white); text-decoration: none; font-size: 13px; line-height: 1.3;}',
    '#scheduleModal .sch-lesson-link:hover{background: var(--bg-panel-hover); border-color: var(--hall-color); color: var(--hall-color);}',
    '#scheduleModal .sch-fly-btn{min-height: 38px; padding: 4px 12px; border-radius: 999px; border: 1px solid color-mix(in srgb, var(--hall-color) 60%, transparent); background: color-mix(in srgb, var(--hall-color) 15%, transparent); color: var(--hall-color); font-size: 13px; font-weight: 700;}',
    '#scheduleModal .sch-fly-btn:hover{background: var(--hall-color); color: var(--ink);}',
    '@media (max-width: 720px){}',
    '#scheduleModal .schedule-box{padding: 16px 14px 14px;}',
    '#scheduleModal .schedule-title{font-size: 20px;}',
    ''
  ].join('\n');

  var style = document.createElement('style');
  style.id = 'sf-style';
  style.textContent = CSS;
  document.head.appendChild(style);

  /* ---------- 圖示（與首頁同款） ---------- */
  var SVG_ATTR = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var ICON_SEARCH = '<svg ' + SVG_ATTR + '><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.500 4.500"/></svg>';
  var ICON_CAL = '<svg ' + SVG_ATTR + '><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18M8 14h2M14 14h2M8 18h2M14 18h2"/></svg>';
  var ICON_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  /* ---------- 建立元素 ---------- */
  var btnSearch = document.createElement('button');
  btnSearch.type = 'button';
  btnSearch.id = 'sf-btn-search';
  btnSearch.className = 'sf-fab';
  btnSearch.setAttribute('aria-expanded', 'false');
  btnSearch.setAttribute('aria-controls', 'sf-search');
  btnSearch.innerHTML = ICON_SEARCH;

  var btnSched = document.createElement('button');
  btnSched.type = 'button';
  btnSched.id = 'sf-btn-schedule';
  btnSched.className = 'sf-fab';
  btnSched.innerHTML = ICON_CAL;

  var panel = document.createElement('section');
  panel.id = 'sf-search';
  panel.hidden = true;
  var input = document.createElement('input');
  input.id = 'sf-input';
  input.type = 'search';
  input.autocomplete = 'off';
  input.setAttribute('autocapitalize', 'off');
  input.spellcheck = false;
  input.setAttribute('enterkeyhint', 'search');
  var results = document.createElement('ul');
  results.id = 'sf-results';
  panel.appendChild(input);
  panel.appendChild(results);

  var modal = document.createElement('section');
  modal.id = 'scheduleModal';
  modal.hidden = true;
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'scheduleTitle');
  modal.style.cssText = 'position:fixed;inset:0;z-index:19600';
  modal.innerHTML =
    '<div class="schedule-box">' +
    '<button id="scheduleClose" class="sf-close" type="button" aria-label="關閉">' + ICON_X + '</button>' +
    '<h2 id="scheduleTitle" class="schedule-title"></h2>' +
    '<p id="scheduleSub" class="schedule-sub"></p>' +
    '<div id="scheduleTabs" class="schedule-tabs" role="tablist"></div>' +
    '<div id="scheduleBody" class="schedule-body"></div>' +
    '</div>';

  function mount() {
    document.body.appendChild(btnSearch);
    document.body.appendChild(btnSched);
    document.body.appendChild(panel);
    document.body.appendChild(modal);
    layout();
    applyLang();
  }

  /* 位置：接在左上角已有的圓鍵（回首頁、回單元總覽、光筆）右邊；光筆晚一點才出現，所以載入後再量幾次 */
  function layout() {
    var mobile = window.matchMedia('(max-width:520px)').matches;
    var gap = mobile ? 8 : 10;
    var right = mobile ? 4 : 10;
    var sels = ['a.home-fab', 'a.back-fab', '#pt-fab'];
    var Z = window.__tvZoom || 1;   // 電視模式放大時，getBoundingClientRect 是螢幕像素，要除以倍率換回 CSS 像素
    for (var i = 0; i < sels.length; i++) {
      var el = document.querySelector(sels[i]);
      if (!el) continue;
      var r = el.getBoundingClientRect();
      if (r.width && r.top / Z < 90) right = Math.max(right, r.right / Z);
    }
    var w = mobile ? 44 : 48;
    var x1 = right + gap;
    btnSearch.style.left = x1 + 'px';
    btnSched.style.left = (x1 + w + gap) + 'px';
    panel.style.left = mobile ? '8px' : Math.max(20, x1) + 'px';
  }

  /* ---------- 語言 ---------- */
  function applyLang() {
    var t = T();
    btnSearch.title = t.search + ' Search';
    btnSearch.setAttribute('aria-label', t.search);
    btnSched.title = t.schedule;
    btnSched.setAttribute('aria-label', t.schedule);
    input.placeholder = t.ph;
    input.setAttribute('aria-label', t.search);
    var c = document.getElementById('scheduleClose');
    if (c) c.setAttribute('aria-label', t.close);
    if (!panel.hidden) runSearch();
    if (scheduleApi && scheduleApi.setLang) scheduleApi.setLang(getLang());
  }

  /* ---------- 資料 ---------- */
  var dataPromise = null;
  function loadData() {
    if (!dataPromise) {
      dataPromise = fetch(DATA_URL).then(function (r) {
        if (!r.ok) throw new Error('lessons.json ' + r.status);
        return r.json();
      });
      dataPromise.catch(function () { dataPromise = null; });
    }
    return dataPromise;
  }

  /* ---------- 搜尋 ---------- */
  var composing = false;
  var here = location.pathname.split('/').pop() || 'index.html';
  function norm(s) { return String(s).toLowerCase(); }

  function runSearch() {
    var t = T();
    var lang = getLang();
    var q = norm(input.value).trim();
    results.textContent = '';
    function msg(text) {
      var li = document.createElement('li');
      var d = document.createElement('div');
      d.className = 'sf-msg';
      d.textContent = text;
      li.appendChild(d);
      results.appendChild(li);
    }
    if (!q) { msg(t.hint); return; }
    if (!dataPromise) loadData();
    dataPromise.then(function (data) {
      if (norm(input.value).trim() !== q) return;
      results.textContent = '';
      var terms = q.split(/\s+/);
      var n = 0;
      data.halls.forEach(function (h) {
        h.units.forEach(function (u) {
          u.lessons.forEach(function (l) {
            if (n >= 40) return;
            var hay = norm([l.zh.title, l.zh.blurb, l.en.title, l.en.blurb, u.zh, u.en, h.zh, h.en].join(' '));
            for (var i = 0; i < terms.length; i++) if (hay.indexOf(terms[i]) < 0) return;
            n++;
            var li = document.createElement('li');
            var a = document.createElement('a');
            a.href = new URL('../' + l.file, SCRIPT_SRC).href;
            a.style.setProperty('--sf-hall', h.color);
            var tt = document.createElement('span');
            tt.className = 'sf-t';
            tt.textContent = (l[lang] || l.zh).title + (l.file === here ? ' ' + t.here : '');
            var uu = document.createElement('span');
            uu.className = 'sf-u';
            uu.textContent = (h[lang] || h.zh) + ' · ' + u.emoji + ' ' + (u[lang] || u.zh);
            a.appendChild(tt);
            a.appendChild(uu);
            li.appendChild(a);
            results.appendChild(li);
          });
        });
      });
      if (!n) msg(t.none);
    }, function () { msg('lessons.json 載入失敗'); });
  }

  function openSearch() {
    closeSchedule();
    layout();
    panel.hidden = false;
    btnSearch.setAttribute('aria-expanded', 'true');
    input.focus();
    runSearch();
  }
  function closeSearch() {
    if (panel.hidden) return;
    panel.hidden = true;
    btnSearch.setAttribute('aria-expanded', 'false');
    input.blur();
  }
  btnSearch.addEventListener('click', function () { if (panel.hidden) openSearch(); else closeSearch(); });
  input.addEventListener('compositionstart', function () { composing = true; });
  input.addEventListener('compositionend', function () { composing = false; runSearch(); });
  input.addEventListener('input', function () { if (!composing) runSearch(); });
  input.addEventListener('keydown', function (e) {
    e.stopPropagation();
    if (e.key === 'Escape') closeSearch();
  });
  input.addEventListener('keyup', function (e) { e.stopPropagation(); });
  document.addEventListener('pointerdown', function (e) {
    if (panel.hidden) return;
    if (panel.contains(e.target) || btnSearch.contains(e.target)) return;
    closeSearch();
  });

  /* ---------- 上課進度（重用首頁的 schedule.js） ---------- */
  var scheduleApi = null;
  var scheduleLoading = null;
  function ensureSchedule() {
    if (scheduleApi) return Promise.resolve(scheduleApi);
    if (!scheduleLoading) {
      scheduleLoading = Promise.all([loadData(), import(SCHEDULE_URL)]).then(function (arr) {
        var mod = arr[1];
        scheduleApi = mod.createSchedule({
          data: arr[0],
          lang: getLang(),
          onFlyToUnit: function (hallId, unitId) { location.href = HOME_URL + '#' + hallId + '/' + unitId; }
        });
        return scheduleApi;
      });
      scheduleLoading.catch(function () { scheduleLoading = null; });
    }
    return scheduleLoading;
  }
  function openSchedule() {
    closeSearch();
    ensureSchedule().then(function (api) { api.setLang(getLang()); api.open(); });
  }
  function closeSchedule() { if (scheduleApi && scheduleApi.isOpen()) scheduleApi.close(); }
  btnSched.addEventListener('click', openSchedule);

  /* ---------- 與頁面其他功能共存 ---------- */
  // 語言切換：頁面自己切語言時，同步兩顆鍵與彈窗的文字
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('.lang-btn,[data-lang]') : null;
    if (b) setTimeout(applyLang, 60);
  }, true);
  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', layout);

  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount);
  window.addEventListener('load', function () { layout(); setTimeout(layout, 600); setTimeout(layout, 1800); });
})();
