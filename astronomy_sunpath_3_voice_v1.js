/* astronomy_sunpath_3 有聲講解（外層加法）
 * 只做三件事：載入 manifest.json / stage.json、依序播放 manifest 裡的每一句音檔、依每句內容呼叫頁面原本的函式切換畫面。
 * 各分頁動畫在播放中是「受控」的：該站需要運轉的才運轉、需要定格的才定格；暫停時一起凍住；停止／結束時還原成開始前的播放狀態。
 * 不碰 Canvas/SVG、動畫、題庫；不改任何既有 js。載入失敗時整個功能隱藏，原頁面完全不受影響。
 * 音檔與網頁同一個網域（audio/astronomy_sunpath_3/mp3/）。
 */
(function () {
  'use strict';
  var MANIFEST_URL = 'audio/astronomy_sunpath_3/manifest.json';
  var STAGE_URL = 'audio/astronomy_sunpath_3/stage.json';
  // 音檔與網頁同一個網域（audio/astronomy_sunpath_3/mp3/）：iPad Safari 對 GitHub Release 的下載網址（octet-stream＋attachment）常常無法播放。
  var AUDIO_BASE = 'audio/astronomy_sunpath_3/mp3/';
  var AUDIO_VER = '?v=20261118-e'; // 重錄音檔時改這個版本號，避免瀏覽器播到舊的快取音檔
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
      if (state === 'paused') freezeRun();      // 頁面切模式時會把動畫全部重設成播放；暫停中就再凍住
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
  // 本課（astronomy_sunpath_3）頁面的分頁用 switchTab(idx)（按鈕 .tab-btn[data-tab=tab1…tab5]），各畫面的狀態直接照頁面「老師講解模式」
  // 每一站的做法設定（呼叫頁面原本的全域狀態與函式：dl/dlUI、cs/switchT3、sy/syUI、co/coSeason、zd/zdUI、pc/pcUI），不改任何畫法與節奏。
  // 步驟對照（與 lessons/astronomy_sunpath_3.json 的 _note 相同）：
  //   tab1：1＝夏至、2＝春秋分、3＝冬至（觀察者隨自轉一直運轉）
  //   sub1（天球分頁・真實宇宙）：1＝側視（地軸指北極星，phi −π/6）、2＝從北極上空往下看（phi −1.35）；換步時鏡頭 0.9 秒轉過去
  //   sub2（天球模型）：1
  //   tab3：每步＝[緯度, 季節, 時間, 框哪一張] 見 T3（2026-11-18 老師要求重排：先介紹三張圖的意義，再換緯度、換季節）
  //         時間：'run'＝頁面自己運轉（start 有值就從那個時刻開始）；'noon'＝正午定格；'slow'＝播放器自己把時間從 start 慢慢推到 end（每秒 rate 小時）後停住
  //         框：'h'＝左上太空視角、't'＝右上剖面視角、'o'＝下方地表視角、null＝不框（外加的黃框層，不碰畫布）
  //   tab4：1～3＝夏至／春秋分／冬至，4＝捲到下方「一張表」
  //   helio：1＝先想一想（今天、定格）2＝公轉（頁面動畫運轉）3＝夜晚那一半（今天、定格）4＝點水瓶座 5＝點天蠍座
  //          6＝總結（今天、定格，平滑捲到下方「重點筆記」#zd-notes；同頁面老師模式最後一站）
  //   tw：1＝無太陽 2＝加上太陽 3～5＝依序畫出雙子／處女／射手的圓（播放器自己推時間，一圈 12 秒、不換日）
  //   disc：1＝今天對準午夜 2＝日期轉到半年後 3＝再往後約一個月（六加一個月）；時間都對準午夜
  //   pc：1＝歲差（從西元 2000 年起運轉）
  var cur = { tab: null, sub: null, step: 0 };
  function $(id) { return document.getElementById(id); }
  var SEAS = [null, 'summer', 'equinox', 'winter'];
  //        [緯度,  季節,      時間,   框,  start, end, rate]
  var T3 = [null,
    [23.5, 'summer',  'run',  null],                 // 1 三張圖（不框）
    [23.5, 'summer',  'slow', 'h', 7, 12.5, 0.5],    // 2 太空視角：粉紅小人在早上到中午都面向鏡頭
    [23.5, 'summer',  'slow', 't', 6, 17.5, 0.8],    // 3 剖面視角：太陽由東往西，慢慢走到傍晚，接下一步的日落
    [23.5, 'summer',  'slow', 't', 17.5, 20.5, 0.6], // 4 太陽慢慢落到地平面下面
    [23.5, 'summer',  'run',  'o', 9],               // 5 地表視角
    [23.5, 'summer',  'run',  null],                 // 6 三張一起看
    [23.5, 'summer',  'run',  'o'],                  // 7 台灣：天北極白點
    [0,    'summer',  'run',  't'],                  // 8 赤道：地平面立起來
    [0,    'summer',  'run',  'o'],                  // 9 赤道：太陽路徑和地平線垂直
    [90,   'summer',  'run',  't'],                  // 10 北極點：地平面躺平
    [90,   'summer',  'run',  'o'],                  // 11 北極點：太陽繞地平線轉圈（永晝）
    [90,   'winter',  'run',  'o'],                  // 12 北極點冬至（永夜）
    [90,   'winter',  'run',  't'],                  // 13 緯度不同，地平面方向不同
    [-34,  'summer',  'noon', 'o'],                  // 14 雪梨（六月）正午：太陽在北方天空
    [23.5, 'summer',  'slow', 'o', 4.5, 19, 2.0],    // 15 台灣夏至：東偏北升、西偏北落（一句內走完日出到日落）
    [23.5, 'summer',  'noon', 'o'],                  // 16 台灣夏至正午
    [23.5, 'equinox', 'slow', 'o', 5.5, 18.5, 2.3],  // 17 台灣春秋分：正東升、正西落（一句內走完）
    [23.5, 'winter',  'slow', 'o', 6, 12, 1.4],      // 18 台灣冬至：東偏南升起，慢慢爬到正午停住（不會過頭再跳回）
    [23.5, 'winter',  'noon', 'o'],                  // 19 台灣冬至正午
    [23.5, 'winter',  'slow', 'o', 15.5, 19, 0.5]    // 20 傍晚：太陽落下，夜晚的星星接力
  ];
  var drive = null;                       // 播放器自己推動的動畫（天球台灣視角的時間）；暫停時不推
  var camTw = 0;                          // 天球分頁鏡頭轉動的 rAF
  function panelEl(i) { return document.querySelectorAll('.panel')[i] || null; }
  // 每個畫面要讓學生看到哪一段：{ k: 比對用的名稱, a/b: 範圍的頭尾元素, anchor: 放不下時對齊上緣（top）或下緣（bottom） }
  function viewOf(key, step) {
    if (!key) return null;
    var id = { tab1: 'dayLenCanvas', sub1: 'skyCanvas', sub2: 'skyCanvas', tab3: 'syncCanvas', helio: 'zodiacCanvas', tw: 'zodiacCanvas', disc: 'zodiacCanvas', pc: 'precCanvas' }[key];
    if (key === 'helio' && step === 6) { var n = $('zd-notes'); if (n) return { k: 'zd-notes', a: n, b: n, anchor: 'top' }; }
    if (key === 'tab4') {
      if (step >= 4) { var p = panelEl(3), t = p && p.querySelector('.table-wrap'); return t ? { k: 'co-table', a: t, b: t } : null; }
      id = 'consoleCanvas';
    }
    var e = id && $(id);
    if (key === 'tab3') return e ? { k: id, a: e, b: e, anchor: 'top', fit: fitSy } : null;
    if (key === 'helio' || key === 'tw' || key === 'disc') return e ? { k: id, a: e, b: e, anchor: 'top', fit: fitZd } : null;
    return e ? { k: id, a: e, b: e, anchor: key === 'helio' || key === 'tw' || key === 'disc' ? 'bottom' : 'top' } : null;
  }
  function clearTimers() { drive = null; cancelAnimationFrame(camTw); camTw = 0; }
  // ─── 第三分頁（三視角）：外加的黃框，框住正在講的那一張圖（不碰畫布） ───
  // 畫布 960×800：左上太空視角 (0,0,480,400)、右上剖面視角 (480,0,480,400)、下方地表視角 (0,400,960,400)
  var HL_BOX = { h: [0, 0, 480, 400], t: [480, 0, 480, 400], o: [0, 400, 960, 400] };
  var hl = { key: null, el: null };
  function hlBox(key) {
    hl.key = key;
    if (!hl.el) {
      hl.el = document.createElement('div');
      hl.el.className = 'vx-frame';
      hl.el.style.cssText = 'position:fixed;pointer-events:none;z-index:8000;box-sizing:border-box;border:4px solid #fde047;border-radius:14px;' +
        'box-shadow:0 0 18px rgba(253,224,71,0.55),inset 0 0 14px rgba(253,224,71,0.25);opacity:0;transition:opacity .35s;';
      document.body.appendChild(hl.el);
    }
    if (!key) { hl.el.style.opacity = '0'; return; }
    hlPlace(); hl.el.style.opacity = '1';
  }
  function hlPlace() {
    var cv = $('syncCanvas'), b = HL_BOX[hl.key];
    if (!cv || !b || !hl.el) return;
    var r = cv.getBoundingClientRect(), k = r.width / 960, pad = 3;
    hl.el.style.left = (r.left + b[0] * k + pad) + 'px'; hl.el.style.top = (r.top + b[1] * k + pad) + 'px';
    hl.el.style.width = (b[2] * k - pad * 2) + 'px'; hl.el.style.height = (b[3] * k - pad * 2) + 'px';
  }
  // 播放第三分頁時：畫布頂端對齊畫面上緣；螢幕不夠高就等比縮小，至少露出到地表視角的地平面與東西南北（畫布 y＝720／800）
  var SY_SHOW = 0.9, PIN_ROOM = 54;
  function fitSy() { fitCv('syncCanvas', SY_SHOW); }
  function fitZd() { fitCv('zodiacCanvas', 1); }   // 十二星座三張動畫：整張畫布完整露出（底下的日期晶片被字幕擋住沒關係）
  function fitCv(cid, show) {
    var cv = $(cid), bub = ui.panel && ui.panel.querySelector('.vx-bub');
    if (!cv) return;
    cv.style.width = ''; cv.style.margin = '';
    // 字幕框的上緣：一律以「兩行字幕＋釘選黃條」計算，換句、出現釘選時畫布才不會一下大一下小
    var bubTop = window.innerHeight;
    if (bub) {
      var rb = bub.getBoundingClientRect(), tx = bub.querySelector('.vx-txt'), rt = tx ? tx.getBoundingClientRect() : null;
      var lh = tx ? parseFloat(getComputedStyle(tx).lineHeight) || 32 : 32;
      bubTop = rt ? rb.bottom - (rb.height - rt.height + 2 * lh) : rb.top;
    }
    var bottom = bubTop - PIN_ROOM - 8;
    var maxH = (bottom - 56) / show, w = cv.getBoundingClientRect().width;
    if (w * 800 / 960 > maxH) { cv.style.width = Math.max(320, Math.floor(maxH * 960 / 800 / (window.__tvZoom || 1))) + 'px'; cv.style.margin = '0 auto'; }
  }
  function unfitWire() {     // 停止／結束／離開第三分頁：還原畫布大小、拿掉黃框
    ['syncCanvas', 'zodiacCanvas'].forEach(function (i) { var c = $(i); if (c) { c.style.width = ''; c.style.margin = ''; } });
    hlBox(null);
  }
  // 天球分頁（真實宇宙）：鏡頭轉到 phi（＝拖曳轉一轉）；anim 為 false 時直接到位
  function camTo(ph, anim) {
    cancelAnimationFrame(camTw); camTw = 0;
    cs.dragging = false;
    var th0 = cs.theta, ph0 = cs.phi;
    if (!anim || (Math.abs(ph0 - ph) < 1e-3 && Math.abs(th0) < 1e-3)) { cs.theta = 0; cs.phi = ph; return; }
    var t0 = performance.now(), dur = 900;
    (function f() {
      var u = Math.min(1, (performance.now() - t0) / dur), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      cs.theta = th0 * (1 - e); cs.phi = ph0 + (ph - ph0) * e;
      camTw = u < 1 ? requestAnimationFrame(f) : 0;
    })();
  }
  // 資優頁：照頁面點宮名的做法，讓地球沿軌道走到目標日（anim 為 false 時直接到位）
  function zdMove(to, anim) {
    if (anim) zd.anim = { from: zd.d, span: zdWrap(to - zd.d, 365), t0: performance.now(), dur: 1200 };   // 頁面點宮名是 1.6 秒；語音版縮短一點，句子講完前一定走到
    else { zd.anim = null; zd.d = to; }
  }
  function zdBase(view) { // 切到某個視角時的共同設定：先停住頁面自己的動畫，由各步驟決定要不要運轉
    if (zd.view !== view) { zd.yaw = 0; zd.pitch = 0; }
    zd.view = view; zd.playing = false; zd.last = 0; zd.pathAll = false;
    if (pc.playing) { pc.playing = false; pc.last = 0; pcUI(); }
  }
  var SCENES = {
    tab1: function (step, anim, changedTab) {
      var k = SEAS[step] || 'summer';
      if (changedTab) dl.time = 12;
      if (dl.season !== k) { dl.season = k; DL_LAST = ''; }
      dl.playing = true; dl.last = 0; dlUI();
    },
    sub1: function (step, anim) {
      if (cs.sub !== 'sub1') switchT3('sub1');
      camTo(step === 2 ? -1.35 : -Math.PI / 6, anim);
    },
    sub2: function () {
      if (cs.sub !== 'sub2') switchT3('sub2');
      cs.theta = 0; cs.phi = -Math.PI / 6; cs.dragging = false;
    },
    tab3: function (step, anim, changedTab, same) {
      var s = T3[step] || T3[1];
      sy.lat = s[0]; sy.season = s[1]; sy.dragging = false; sy.yaw = 0; sy.pitch = 0;
      if (s[2] === 'noon') { sy.time = 12; sy.playing = false; }                 // 正午定格
      else if (s[2] === 'slow') {                                                 // 播放器自己慢慢推時間，到 end 停住
        if (!same) sy.time = s[4];
        sy.playing = false;
        var end = s[5], rate = s[6];
        drive = function (dt) { if (sy.playing || sy.time >= end) return; sy.time = Math.min(end, sy.time + dt * rate); syTimeUI(); };
      } else {
        if (s[4] != null && !same) sy.time = s[4]; else if (changedTab) sy.time = 12;
        sy.playing = true;
      }
      sy.last = 0; syUI();
      hlBox(s[3] || null);
    },
    tab4: function (step) { if (step <= 3) coSeason(SEAS[step]); },
    helio: function (step, anim, changedTab, same) {
      zdBase('helio'); zd.sun = false; zd.pathOn = false; zd.pks = []; zd.t = 0;
      if (step === 4 || step === 5) zdMove(zdSignDay(step === 4 ? 10 : 7), anim);   // 10＝水瓶座、7＝天蠍座（頁面 ZD_SIGNS 的順序）
      else if (step === 2) { if (!same) { zd.anim = null; zd.d = ZD_TODAY; } zd.playing = true; }   // 公轉：頁面自己的動畫（每秒 12 天）
      else { zd.anim = null; zd.d = ZD_TODAY; }
      zdUI();
    },
    tw: function (step, anim, changedTab, same) {
      zdBase('tw'); zd.anim = null; zd.d = ZD_TODAY;
      zd.sun = step >= 2; zd.pathOn = step >= 3; zd.pks = [2, 5, 8].slice(0, Math.max(0, step - 2));   // 2＝雙子、5＝處女、8＝射手
      if (!same && step <= 2) zd.t = step === 1 ? 0 : 12;                 // 無太陽從午夜、加上太陽從正午開始轉
      zdUI();
      drive = function (dt) { var p5 = panelEl(4); if (!p5 || !p5.classList.contains('active') || zd.view !== 'tw' || zd.playing) return; zd.t = zdWrap(zd.t + dt * 2, 24); zdUI(); };   // 一圈＝12 秒（與頁面「標準」速度相同），不換日
    },
    disc: function (step, anim) {
      zdBase('disc'); zd.sun = true; zd.pathOn = false; zd.pks = []; zd.t = 0;
      if (step >= 2) zdMove(zdWrap(ZD_TODAY + 182.6 + (step === 3 ? 30 : 0), 365), anim); else { zd.anim = null; zd.d = ZD_TODAY; }
      zdUI();
    },
    pc: function (step, anim, changedTab, same) {
      zd.playing = false; zd.last = 0;
      if (!same) pc.y = 2000;
      pc.playing = true; pc.last = 0; pcUI();
    }
  };

  function sceneOf(tab, sub, stepNo, anim) {
    stepNo = stepNo || 1;
    if (anim === undefined) anim = true;
    var key = sub || tab;
    var btn = document.querySelector('.tab-btn[data-tab="' + tab + '"]');
    var changedTab = false;
    if (btn && !btn.classList.contains('active')) { btn.click(); changedTab = true; }
    var prev = cur;                                            // 先記下「原本的畫面」，再比較：換了分頁、子頁或要露出的範圍，就捲過去
    var prevKey = prev.sub || prev.tab;
    var same = prev.tab === tab && prev.sub === sub && prev.step === stepNo;
    drive = null;
    try {
      if (SCENES[key]) SCENES[key](stepNo, anim, changedTab, same);
    } catch (e) { if (window.console) console.warn('[有聲講解] 場景失敗', key, e); }
    if (key !== 'tab3' && key !== 'helio' && key !== 'tw' && key !== 'disc') unfitWire();
    cur = { tab: tab, sub: sub, step: stepNo };
    var nv = viewOf(key, stepNo), pv = viewOf(prevKey, prev.step);
    if (nv && (changedTab || !pv || pv.k !== nv.k)) bringIntoView(nv);
  }
  var goto = sceneOf;

  // 播放器自己推的動畫：只在播放中、而且本課第 5 分頁打開時推
  var lastMs = 0;
  function loop(ms) {
    var dt = lastMs ? Math.min(0.05, (ms - lastMs) / 1000) : 0; lastMs = ms;
    if (state === 'playing' && drive) { try { drive(dt); } catch (e) {} }
    if (hl.key) hlPlace();
    requestAnimationFrame(loop);
  }

  // 語音開始時記下頁面原本各動畫的播放狀態；停止／結束時還原（學生操作不受影響）
  var runSaved = null, pauseSaved = null, pauseAt = 0;
  function snapRun() { try { return { dl: dl.playing, sy: sy.playing, zd: zd.playing, pc: pc.playing }; } catch (e) { return null; } }
  function putRun(s) {
    if (!s) return;
    try {
      dl.playing = s.dl; sy.playing = s.sy; zd.playing = s.zd; pc.playing = s.pc;
      dl.last = sy.last = zd.last = pc.last = 0; dlUI(); syUI(); zdUI(); pcUI();
    } catch (e) {}
  }
  function freezeRun() { // 暫停：連畫面上的動畫一起凍住（同頁面老師模式的 FREEZE）
    pauseSaved = snapRun(); pauseAt = performance.now();
    putRun({ dl: false, sy: false, zd: false, pc: false });
  }
  function thawRun() {
    if (!pauseSaved) return;
    try { if (zd.anim) zd.anim.t0 += performance.now() - pauseAt; } catch (e) {}
    putRun(pauseSaved); pauseSaved = null;
  }
  function restoreRun() { pauseSaved = null; drive = null; if (runSaved) { putRun(runSaved); runSaved = null; } }

  // 把一段範圍（頭 top～尾 bot）捲到字幕框上方：放得下就置中；放不下就依 anchor 對齊上緣或下緣
  function bringIntoView(v) {
    var a = v && v.a, b = v && (v.b || a);
    if (!a || !b || !a.getBoundingClientRect) return;
    if (v.fit) v.fit();
    var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    var top = ra.top, bot = Math.max(ra.bottom, rb.bottom);
    var panelTop = ui.panel.querySelector('.vx-bub').getBoundingClientRect().top;
    if (ui.pin.classList.contains('show')) panelTop = Math.min(panelTop, ui.pin.getBoundingClientRect().top);   // 黃色釘選條也算字幕框（十二宮晶片在畫布最下面，不能被它蓋住）
    if (top >= 56 && bot <= panelTop - 8) return; // 已完整在畫面內，不動
    var room = panelTop - 8 - 56 - (bot - top);
    var y;
    if (room >= 0) y = window.pageYOffset + top - 56 - room / 2;          // 放得下：置中於字幕框上方
    else if (v.anchor === 'bottom') y = window.pageYOffset + bot - (panelTop - 8); // 放不下：尾端貼齊字幕框
    else y = window.pageYOffset + top - 56;                                 // 放不下：頭端貼齊上緣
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
    if (text && cur.tab) bringIntoView(viewOf(cur.sub || cur.tab, cur.step));   // 釘選條出現後，畫面若被它擋到就再往上捲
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
    a.src = AUDIO_BASE + encodeURIComponent(it.file) + AUDIO_VER;
    return a;
  }

  function preloadNext() { // 先把下一句抓進瀏覽器快取
    for (var i = idx + 1; i < items.length; i++) {
      if (items[i].kind === 'line') {
        try { fetch(AUDIO_BASE + encodeURIComponent(items[i].file) + AUDIO_VER, { cache: 'force-cache' }).catch(function () {}); } catch (e) {}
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
        a.src = AUDIO_FALLBACK + encodeURIComponent(it.file) + AUDIO_VER;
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
      state = 'playing'; refresh(); thawRun();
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
    if ($('introScreen') && typeof dismissIntro === 'function') { try { dismissIntro(); } catch (e) {} }   // 開場封面還在就先收起
    if (!runSaved) runSaved = snapRun();
    pauseSaved = null;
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
    freezeRun();
    if (audio && !audio.paused) audio.pause();
    if (timer) { waitLeft = Math.max(0, waitLeft - (Date.now() - waitStart)); clearWait(); }
    refresh();
  }

  function halt() {
    cancelAnimationFrame(raf);
    token++; clearWait(); waitDone = null; stopActs(); clearTimers(); pauseSaved = null;
    if (audio) { audio.onended = audio.onerror = null; try { audio.pause(); } catch (e) {} }
    audio = null;
  }

  function stop() {
    halt(); state = 'idle'; idx = 0; unfitWire(); restoreRun();
    setPin(''); progress(0);
    if (ui.sub) ui.sub.textContent = '按 ▶ 聽彥君老師與曉臻助教講解。';
    refresh();
  }

  function finish() {
    halt(); state = 'idle'; idx = 0; setPin(''); unfitWire(); restoreRun();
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
      requestAnimationFrame(loop);
    }).catch(function (e) {
      if (window.console) console.info('[有聲講解] 未啟用：', e && e.message);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
