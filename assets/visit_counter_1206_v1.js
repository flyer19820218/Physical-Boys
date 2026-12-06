/* 瀏覽計數器（2026-12-06）：用 GoatCounter（免費、不用 cookie、不收集個人資料）統計有多少人進來瀏覽。
 * 掛法：</body> 前一行（接在 tv_mode 後面）<script defer src="assets/visit_counter_1206_v1.js?v=20261206-a"></script>
 *       首頁 index.html 多加 data-visit-badge，會在畫面下方顯示「累計瀏覽 N 次」；課程頁不顯示任何東西。
 * 啟用：把下面 GC_CODE 改成 GoatCounter 的網站代號（網址 https://代號.goatcounter.com 的「代號」），空白＝完全不動作。
 * 後台：https://代號.goatcounter.com 可看總瀏覽、每一課各幾次、來源、裝置。
 * 前提：GoatCounter 後台 Settings →「Allow adding visitor counts on your website」要打勾，首頁才讀得到總數。
 * 老師自己的瀏覽器不想被算進去：在網址後面加 #toggle-goatcounter 開一次（每個瀏覽器各做一次）。
 * 本機（localhost／127.0.0.1／file）不計數，所以測試頁面不會灌水。
 * 計數失敗（沒網路、被擋）一律靜默，不影響頁面、不丟 JS 錯誤。所有 id／class 都用 visit- 前綴。
 */
(function () {
  'use strict';
  if (window.__visitCounter) return;
  window.__visitCounter = true;

  var GC_CODE = 'physicalboys';   // ← 這裡填 GoatCounter 網站代號（例如 'physicalboys'）

  if (!GC_CODE) return;
  var host = location.hostname;
  if (location.protocol === 'file:' || host === 'localhost' || host === '127.0.0.1' || host === '[::1]' ||
      host === '' || /\.localhost$/.test(host)) return;

  var wantBadge = !!(document.currentScript && document.currentScript.hasAttribute('data-visit-badge'));

  /* ---------- 1. 送出這次瀏覽 ---------- */
  try {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter', 'https://' + GC_CODE + '.goatcounter.com/count');
    (document.head || document.documentElement).appendChild(s);
  } catch (e) { /* 靜默 */ }

  /* ---------- 2. 首頁顯示總數（只有 data-visit-badge 的頁面） ---------- */
  if (!wantBadge) return;

  var CSS = [
    '#visit-total{position:absolute;left:0;right:0;bottom:calc(94px + env(safe-area-inset-bottom,0px));z-index:10;margin:0;padding:0 16px;',
    'text-align:center;font-size:18px;color:#a3b8b0;text-shadow:0 2px 8px #0b1a15;pointer-events:none;transition:opacity .3s ease;opacity:0}',
    '#visit-total.visit-ready{opacity:1}',
    '@media (min-width:700px){#visit-total{left:20px;right:auto;bottom:auto;top:calc(22px + env(safe-area-inset-top,0px));padding:8px 18px;text-align:left;',
    'background:rgba(17,38,31,.8);border:1.5px solid rgba(163,184,176,.45);border-radius:999px;text-shadow:none}}',
    '#visit-total b{color:#ffe066;font-family:"JetBrains Mono",monospace;font-weight:700;letter-spacing:.02em}',
    'body.at-hall #visit-total,body.booting #visit-total{opacity:0;visibility:hidden}'
  ].join('');

  function getLang() {
    var h = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    if (h.indexOf('en') === 0) return 'en';
    var en = document.querySelector('#langSwitch [data-lang="en"]');
    if (en && (en.classList.contains('active') || en.getAttribute('aria-pressed') === 'true')) return 'en';
    return 'zh';
  }

  function mount(count) {
    var box = document.getElementById('visit-total');
    if (!box) {
      var st = document.createElement('style');
      st.textContent = CSS;
      document.head.appendChild(st);
      box = document.createElement('p');
      box.id = 'visit-total';
      box.setAttribute('role', 'status');
      (document.getElementById('app') || document.body).appendChild(box);
    }
    function render() {
      var en = getLang() === 'en';
      box.innerHTML = (en ? 'Total visits ' : '累計瀏覽 ') + '<b></b>' + (en ? '' : ' 次');
      box.querySelector('b').textContent = count;
    }
    render();
    box.className = 'visit-ready';
    var sw = document.getElementById('langSwitch');
    if (sw) sw.addEventListener('click', function () { setTimeout(render, 0); });
  }

  try {
    var x = new XMLHttpRequest();
    // 網址加「每小時換一次」的參數：GoatCounter 前面的快取會把舊的錯誤（例如後台開關還沒開時的 403）記住，加參數才能避開，同一小時內仍共用快取
    x.open('GET', 'https://' + GC_CODE + '.goatcounter.com/counter/TOTAL.json?t=' + Math.floor(Date.now() / 3600000));
    x.onload = function () {
      try {
        if (x.status !== 200) return;               // 後台還沒開「Allow adding visitor counts」＝404，就什麼都不顯示
        var c = JSON.parse(x.responseText).count;
        if (c) mount(String(c));
      } catch (e) { /* 靜默 */ }
    };
    x.send();
  } catch (e) { /* 靜默 */ }
})();
