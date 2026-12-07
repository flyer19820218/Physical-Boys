/* ==================================================================
   assets/quiz_last_1207_v1.js ｜ 隨堂練習放在子頁最後（2026-12-07 老師指定，AGENTS 3.5）
   各課的動手做實驗台（.lab-desk）原本由實驗台框架插在主分頁最底，會排在子頁的隨堂練習（.quiz-block）後面。
   本檔只搬動 DOM 位置：把主分頁裡的實驗台搬進「目前子頁」、插在隨堂練習前面；
   順序變成 子頁內容 → 概念收束 → 動手做 → 隨堂練習。子頁沒有題目就放在子頁最後。
   不改實驗台本身、不改各課 modes 檔；實驗台顯示／隱藏（LAB_SUB 等）仍由各課自己的程式決定。
   ================================================================== */
(function () {
  'use strict';
  function place() {
    document.querySelectorAll('.tab-view').forEach(panel => {
      const sv = panel.querySelector('.sub-view.active');
      if (!sv) return;
      const labs = Array.from(panel.querySelectorAll('.lab-desk')).filter(d => !d.closest('.sub-view') || d.closest('.sub-view').parentElement === panel);
      if (!labs.length) return;
      const q = sv.querySelector(':scope > .quiz-block');
      labs.forEach(d => {
        if (q) { if (d.compareDocumentPosition(q) & Node.DOCUMENT_POSITION_FOLLOWING && d.parentElement === sv) return; sv.insertBefore(d, q); }
        else if (d.parentElement !== sv) sv.appendChild(d);
      });
    });
  }
  function wrap(name) {
    const f = window[name];
    if (typeof f !== 'function' || f.__quizLast) return;
    const g = function () { const r = f.apply(this, arguments); try { place(); } catch (_) {} return r; };
    g.__quizLast = true; window[name] = g;
  }
  /* 原本用「#sv-song.active ~ .lab-desk」藏實驗台的頁（chem_reaction_balance_1／3 的延伸閱讀子頁）：實驗台搬進子頁後兄弟選擇器失效，這裡補同效果的規則 */
  (function () { const st = document.createElement('style'); st.textContent = '#sv-song .lab-desk{display:none !important}'; document.head.appendChild(st); })();
  function init() { wrap('setSub'); wrap('switchTab'); try { place(); } catch (_) {} }
  window.addEventListener('load', () => { init(); setTimeout(init, 400); setTimeout(place, 1500); setTimeout(place, 3000); });
  window.quizLastPlace = place;
})();
