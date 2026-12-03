/* 電視模式（2026-12-03）：左上角一顆圓鍵，點一下＝全螢幕＋整頁放大（給教室 16:9 大電視），再點一下＝回到 iPad Pro 原樣。
 * 掛法：</body> 前一行（接在 site_fabs 後面）<script defer src="assets/tv_mode_1203_v1.js?v=20261203-a"></script>
 * 做法：只對 <html> 加 CSS zoom（等同瀏覽器的「放大」），不改頁面本體、不動動畫與畫布座標；
 *       預設不放大（iPad Pro 版面完全不變），按下去才放大，倍率由視窗大小自動算：min(寬/1180, 高/660)，限制在 1～2.2。
 * 約定：window.__tvZoom ＝ 目前倍率（沒開電視模式＝1）。字幕播放器、site_fabs 等「把 getBoundingClientRect 的數字寫回 CSS px」的程式，
 *       要除以 window.__tvZoom（zoom 之下量到的是螢幕像素，寫回去的是放大前的 CSS 像素）。
 * 例外：「⛶ 全螢幕操作」（handson_fs）開著時，暫時不放大（它自己已經撐滿全螢幕，用的是 vw／vh）；關掉後再放大回來。
 * 所有 id／class 都用 tv- 前綴。
 */
(function () {
  'use strict';
  if (window.__tvMode) return;
  window.__tvMode = true;
  window.__tvZoom = 1;

  var root = document.documentElement;
  var on = false;          // 使用者是否開著電視模式
  var Z = 1;               // 目前實際套用的倍率
  var hfPaused = false;    // 動手做全螢幕期間暫停放大
  var lastHfOff = 0;

  var COPY = {
    zh: { on: '電視模式：放大並全螢幕（再點一下回到 iPad 版面）', off: '回到 iPad 版面' },
    en: { on: 'TV mode: zoom in + full screen (click again to go back)', off: 'Back to iPad layout' }
  };
  function getLang() {
    var en = document.getElementById('btn-lang-en');
    if (en) return (en.classList.contains('active') || en.getAttribute('aria-pressed') === 'true') ? 'en' : 'zh';
    var h = (root.getAttribute('lang') || '').toLowerCase();
    if (h.indexOf('en') === 0) return 'en';
    try { if (localStorage.getItem('galileo.lang') === 'en') return 'en'; } catch (e) { /* ignore */ }
    return 'zh';
  }

  /* ---------- 樣式（與 site_fabs 的圓鍵同款） ---------- */
  var CSS = [
    'button.tv-fab{position:fixed;top:16px;left:300px;z-index:9999;width:48px;height:48px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;padding:0;margin:0;border-radius:50%;cursor:pointer;',
    'background:rgba(17,38,31,.92);border:2px solid #ffe066;color:#f6f3ea;box-shadow:0 8px 24px rgba(0,0,0,.6),0 0 14px rgba(255,224,102,.25);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);',
    'transition:transform .15s ease,box-shadow .15s ease,background .15s ease,color .15s ease;font:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation}',
    'button.tv-fab svg{width:24px;height:24px;display:block;margin:0;padding:0;border:0;background:transparent;flex:none;pointer-events:none}',
    'button.tv-fab:hover,button.tv-fab:focus-visible,button.tv-fab[aria-pressed="true"]{background:#ffe066;color:#11261f;box-shadow:0 8px 24px rgba(0,0,0,.6),0 0 20px rgba(255,224,102,.55)}',
    'button.tv-fab:hover,button.tv-fab:focus-visible{transform:translateY(-2px)}',
    'button.tv-fab:active{transform:translateY(0)}',
    '@media (max-width:520px){button.tv-fab{display:none}}',   /* 手機寬度：會壓到語言切換，電視模式也不是手機的用途，直接隱藏 */
    '@media (hover:none) and (pointer:coarse){button.tv-fab{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}}',
    /* 放大時：封面與 100vw／100vh 的版面用「放大前的 CSS 像素」算，補回倍率，免得被撐出畫面 */
    'html.tv-on #introScreen{width:calc(100vw / var(--tvz,1))!important;height:calc(100vh / var(--tvz,1))!important}',
    /* 螢光筆層、光筆層用「螢幕像素」定位（getBoundingClientRect 的數字），在放大的頁面裡要反向縮回 1 倍才對得準 */
    'html.tv-on #vx-hl-layer,html.tv-on #pt-layer,html.tv-on #pt-menu{zoom:calc(1 / var(--tvz,1))}'
  ].join('\n');
  var style = document.createElement('style');
  style.id = 'tv-style';
  style.textContent = CSS;
  document.head.appendChild(style);

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M8 20.5h8M12 16.5v4"/></svg>';
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'tv-btn';
  btn.className = 'tv-fab';
  btn.setAttribute('aria-pressed', 'false');
  btn.innerHTML = ICON;

  function applyLang() {
    var t = COPY[getLang()];
    var s = on ? t.off : t.on;
    btn.title = s;
    btn.setAttribute('aria-label', s);
  }

  /* ---------- 位置：接在左上角已有的圓鍵右邊（回首頁、回單元總覽、光筆、搜尋、進度） ---------- */
  function layout() {
    var mobile = window.matchMedia('(max-width:520px)').matches;
    var gap = mobile ? 8 : 10;
    var right = mobile ? 4 : 10;
    var sels = ['a.home-fab', 'a.back-fab', '#pt-fab', '#sf-btn-search', '#sf-btn-schedule'];
    for (var i = 0; i < sels.length; i++) {
      var el = document.querySelector(sels[i]);
      if (!el || !el.offsetWidth) continue;
      var r = el.getBoundingClientRect();
      if (r.top / Z >= 90) continue;
      right = Math.max(right, r.right / Z);   // r 是螢幕像素，除以倍率換回 CSS 像素
    }
    btn.style.left = (right + gap) + 'px';
  }

  /* ---------- 倍率 ---------- */
  function calc() {
    var z = Math.min(window.innerWidth / 1180, window.innerHeight / 660);
    z = Math.max(1, Math.min(2.2, z));
    return Math.round(z * 100) / 100;
  }
  function setZoom(z) {
    if (z === Z) return;
    var old = Z, y = window.pageYOffset;
    Z = z;
    window.__tvZoom = z;
    if (z === 1) {
      root.style.zoom = '';
      root.style.removeProperty('--tvz');
      root.classList.remove('tv-on');
    } else {
      root.style.zoom = String(z);
      root.style.setProperty('--tvz', String(z));
      root.classList.add('tv-on');
    }
    try { window.scrollTo(0, y * z / old); } catch (e) { /* ignore */ }
    layout();
    // 讓字幕播放器、動畫畫布、功能鍵重算位置
    setTimeout(function () { try { window.dispatchEvent(new Event('resize')); } catch (e) { /* ignore */ } }, 30);
  }
  function refresh() {
    if (on && !hfPaused) setZoom(calc());
  }

  /* ---------- 全螢幕 ---------- */
  function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function enterFS() {
    try {
      var rf = root.requestFullscreen || root.webkitRequestFullscreen;
      if (rf) { var p = rf.call(root); if (p && p.catch) p.catch(function () { /* 不支援或被擋就只放大 */ }); }
    } catch (e) { /* ignore */ }
  }
  function exitFS() {
    if (!fsEl()) return;
    try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) { /* ignore */ }
  }

  function turnOn() {
    on = true;
    btn.setAttribute('aria-pressed', 'true');
    applyLang();
    enterFS();
    setZoom(calc());
    // 全螢幕生效後視窗大小才會變：晚一點再算一次
    setTimeout(refresh, 300);
    setTimeout(refresh, 900);
  }
  function turnOff() {
    on = false;
    btn.setAttribute('aria-pressed', 'false');
    applyLang();
    exitFS();
    setZoom(1);
    setTimeout(function () { if (!on) setZoom(1); }, 300);
  }
  btn.addEventListener('click', function () { if (on) turnOff(); else turnOn(); });

  window.addEventListener('resize', function () { refresh(); layout(); });
  window.addEventListener('orientationchange', function () { setTimeout(refresh, 200); });
  function onFsChange() {
    if (!on) return;
    if (fsEl()) { setTimeout(refresh, 100); return; }
    // 離開全螢幕：按 Esc 或在別處離開。動手做全螢幕剛關掉造成的離開，嘗試回到全螢幕，不關電視模式
    if (hfPaused || root.classList.contains('hf-lock') || Date.now() - lastHfOff < 1200) return;
    turnOff();
  }
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('webkitfullscreenchange', onFsChange);

  /* ---------- 動手做「全螢幕操作」開著時，暫停放大 ---------- */
  new MutationObserver(function () {
    var hf = root.classList.contains('hf-lock');
    if (hf && on && !hfPaused) { hfPaused = true; setZoom(1); }
    else if (!hf && hfPaused) {
      hfPaused = false; lastHfOff = Date.now();
      if (on) { setZoom(calc()); if (!fsEl()) enterFS(); }
    }
  }).observe(root, { attributes: true, attributeFilter: ['class'] });

  /* ---------- 掛上畫面 ---------- */
  function mount() {
    if (!document.body || btn.parentNode) return;
    document.body.appendChild(btn);
    applyLang();
    layout();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  // site_fabs、光筆晚一點才出現：載入後再量幾次
  window.addEventListener('load', function () { mount(); layout(); setTimeout(layout, 700); setTimeout(layout, 1900); });
  // 語言切換後更新提示文字
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('#btn-lang-en,#btn-lang-zh,.language-switch')) setTimeout(applyLang, 50);
  }, true);
})();
