/* conc2_anim_boot_1208_v1.js ｜ concerntration_2 五支步驟動畫（W5）的頁面層接線
 * 分頁 tab1～5 ↔ 動畫 sat／wt／vol／ppm／pick。學生操作＝W5.mode 'step'（一步播完停住）。
 * 只做：切分頁時啟動該分頁動畫、停掉其他；進頁面時啟動目前分頁動畫。不改動畫、不開新 rAF。 */
(function () {
  'use strict';
  const MAP = { tab1: 'sat', tab2: 'wt', tab3: 'vol', tab4: 'ppm', tab5: 'pick' };
  function activeTab() { const t = document.querySelector('.tab-content.active'); return t ? t.id : 'tab1'; }
  function startFor(id) {
    const name = MAP[id];
    if (!window.W5) return;
    if (!name || !W5.info(name)) { W5.stopAll(); return; }
    W5.start(name);
  }
  function boot() {
    if (!window.W5) return;
    W5.mode = 'step';
    const orig = window.switchTab;
    if (typeof orig === 'function' && !orig.__c2wrapped) {
      const wrapped = function (id) { const r = orig.apply(this, arguments); startFor(id); return r; };
      wrapped.__c2wrapped = true;
      window.switchTab = wrapped;
    }
    startFor(activeTab());
  }
  window.c2AnimStart = startFor;
  /* 老師講解：停住 W5 的逐格迴圈（引擎暫停時用） */
  if (window.EL_TOUR && !window.EL_TOUR.hold) window.EL_TOUR.hold = /^(animate|frame)$/;
  if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);
})();
