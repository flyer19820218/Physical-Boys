/* ==================================================================
   organics_3_labkit_1129_v1.js ｜ 「動手做」實驗台共用骨架（window.O3Lab / window.W5Lab）
   嚴格遵守 AGENTS.md 3.5「動手做面板版面」規範：
     順序（由上到下，用 CSS order 控制）：
       0 h2 → 1 小標 .lab-sub → 2 畫布 .canvas-wrap → 3 結果框 .result-box（緊貼畫布正下方）
       → 4 說明小字 .lab-tip → 5 操作鈕與滑桿 .lab-controls（縮小、放最下面；按鈕與滑桿高度 ≥ 44px）
     寬度嚴格限制在 1080px 主框架內；離開分頁即停 RAF；支援中英雙語切換。
   ================================================================== */
(function (root) {
  'use strict';
  root.W5Lab = root.W5Lab || {};
  const W = 960, H = 540, DPR = 2;
  const T = (zh, en) => (typeof root.tr === 'function' ? root.tr(zh, en) : zh);
  const esc = s => String(s).replace(/"/g, '&quot;');

  const COL = {
    bg: '#0d201a', deep: '#0b1a15', white: '#f6f3ea', dim: '#a3b8b0',
    yellow: '#ffe066', teal: '#4dd2ff', coral: '#ff8040', green: '#33cc99', pink: '#f472b6'
  };

  const CSS = key => `
#lab-${key}.lab-desk{max-width:1080px;margin:28px auto 10px;background:#1c3d34;border:3px solid #ffe066;border-radius:14px;padding:18px 20px 20px;color:#f6f3ea;font-size:22px;box-sizing:border-box;display:flex;flex-direction:column;width:100%}
#lab-${key} h2{order:0;font-size:32px;font-weight:700;color:#4dd2ff;margin:0 0 4px;line-height:1.35}
#lab-${key} .lab-sub{order:1;font-size:22px;line-height:1.55;margin:0 0 12px;color:#f6f3ea}
#lab-${key} .canvas-wrap{order:2;background:#0d201a;border:2px solid #ffe066;border-radius:10px;overflow:hidden;position:relative}
#lab-${key} canvas{display:block;width:100%;height:auto;aspect-ratio:960/540;outline:none}
#lab-${key} .result-box{order:3;border:2px dashed #ffe066;border-radius:10px;padding:12px 18px;margin-top:10px;background:rgba(255,224,102,.06);font-size:22px;line-height:1.6;text-align:left}
#lab-${key} .result-box>div+div{margin-top:4px}
#lab-${key} .lw-big{font-size:25px;font-weight:700}
#lab-${key} .lw-ok{color:#33cc99;font-weight:700}#lab-${key} .lw-bad{color:#ff8040;font-weight:700}#lab-${key} .lw-y{color:#ffe066;font-weight:700}#lab-${key} .lw-c{color:#4dd2ff;font-weight:700}
#lab-${key} .lab-tip{order:4;font-size:22px;line-height:1.5;margin:8px 0 0;color:#a3b8b0}
#lab-${key} .lab-controls{order:5;display:flex;flex-direction:column;gap:8px;margin:12px 0 0}
#lab-${key} .lab-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px}
#lab-${key} .lab-srow{min-height:44px;flex-wrap:nowrap}
#lab-${key} .lab-brow{min-height:44px;margin-top:2px}
#lab-${key} .lab-name{font-size:22px;font-weight:700;min-width:7.2em;color:#4dd2ff}
#lab-${key} .lab-val{font-family:"JetBrains Mono",monospace;font-size:22px;font-weight:700;min-width:5.4em;text-align:right;color:#ffe066}
#lab-${key} input[type=range]{flex:1 1 auto;min-width:0;height:44px;margin:0;background:transparent;cursor:pointer;touch-action:none;-webkit-appearance:none;appearance:none}
#lab-${key} input[type=range]:disabled{opacity:.4;cursor:not-allowed}
#lab-${key} input[type=range]::-webkit-slider-runnable-track{height:10px;border-radius:5px;background:rgba(246,243,234,.28)}
#lab-${key} input[type=range]::-moz-range-track{height:10px;border-radius:5px;background:rgba(246,243,234,.28)}
#lab-${key} input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:32px;height:32px;margin-top:-11px;border-radius:50%;background:#4dd2ff;border:3px solid #0b1a15;box-shadow:0 0 0 2px #f6f3ea}
#lab-${key} input[type=range]::-moz-range-thumb{width:28px;height:28px;border-radius:50%;background:#4dd2ff;border:3px solid #0b1a15;box-shadow:0 0 0 2px #f6f3ea}
#lab-${key} .lab-btn{font:inherit;font-size:18px;font-weight:700;min-height:44px;padding:6px 16px;border-radius:10px;background:#11261f;color:#f6f3ea;border:2px solid rgba(246,243,234,.45);cursor:pointer;touch-action:manipulation;transition:all .16s}
#lab-${key} .lab-btn:not(.on):hover:not(:disabled){border-color:#ffe066;background:#1a382e}
#lab-${key} .lab-btn.on{background:#ffe066;color:#11261f;border-color:#ffe066;box-shadow:0 0 12px rgba(255,224,102,.35)}
#lab-${key} .lab-btn.teal{border-color:#4dd2ff;color:#4dd2ff}
#lab-${key} .lab-btn.green{border-color:#33cc99;color:#33cc99}
#lab-${key} .lab-btn.coral{border-color:#ff8040;color:#ff8040}
#lab-${key} .lab-btn:disabled{opacity:.38;cursor:not-allowed}
@media (max-width:640px){#lab-${key}.lab-desk{padding:14px 12px 16px}#lab-${key} h2{font-size:26px}#lab-${key} .lw-big{font-size:22px}#lab-${key} .lab-srow{flex-wrap:wrap}#lab-${key} .lab-name{min-width:0;width:100%}#lab-${key} input[type=range]{flex:1 1 150px}}
`;

  function Seq() {
    const q = {
      list: [], cur: null, t: 0, busy: false, done: null,
      run(list, done) {
        q.list = list ? list.slice() : [];
        q.cur = null; q.t = 0; q.done = done || null;
        q.busy = q.list.length > 0;
        if (!q.busy && q.done) { const fn = q.done; q.done = null; fn(); }
      },
      step(dt) {
        if (!q.busy) return false;
        let guard = 0;
        while (guard++ < 12) {
          if (!q.cur) {
            q.cur = q.list.shift(); q.t = 0;
            if (!q.cur) { q.busy = false; const fn = q.done; q.done = null; if (fn) fn(); return false; }
            if (q.cur.s) q.cur.s();
          }
          const d = q.cur.d || 0;
          q.t += dt;
          const p = d > 0 ? Math.min(1, q.t / d) : 1;
          if (q.cur.u) q.cur.u(p);
          if (p < 1) return true;
          if (q.cur.e) q.cur.e();
          q.cur = null;
          dt = 0;
          if (!q.list.length) {
            q.busy = false;
            const fn = q.done; q.done = null; if (fn) fn();
            return false;
          }
        }
        return true;
      }
    };
    return q;
  }

  function make(cfg) {
    const KEY = cfg.key, TAB = cfg.tab;
    const S = cfg.init();
    const R = { on: false, raf: 0, last: 0, visible: true, cv: null, ctx: null, ctrl: null, res: null, io: null, rows: [], ctrlSig: '' };

    function sigOf(defs) {
      return defs.map(d => d.kind === 'slider' ? 'S:' + d.zh : 'B:' + d.items.map(it => it.id + ':' + it.zh).join(',')).join('|');
    }

    function bind() {
      R.cv = document.getElementById(KEY + 'LabCanvas');
      R.ctrl = document.getElementById(KEY + 'LabControls');
      R.res = document.getElementById(KEY + 'LabResult');
      R.ctx = R.cv ? R.cv.getContext('2d') : null;
      if (cfg.pointer && R.cv && !R.cv._ptrBound) {
        R.cv._ptrBound = true;
        if (cfg.touchNone) R.cv.style.touchAction = 'none';
        const pt = e => { const r = R.cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
        const fire = (type, e) => { const p = pt(e); if (cfg.pointer(S, type, p[0], p[1], e) !== false) { syncControls(); updateUI(); render(); request(); } };
        R.cv.addEventListener('pointerdown', e => { try { R.cv.setPointerCapture(e.pointerId); } catch (_) {} fire('down', e); });
        R.cv.addEventListener('pointermove', e => fire('move', e));
        R.cv.addEventListener('pointerup', e => fire('up', e));
        R.cv.addEventListener('pointercancel', e => fire('up', e));
      }
    }

    function render() {
      if (!R.ctx) return;
      const c = R.ctx;
      c.save(); c.setTransform(DPR, 0, 0, DPR, 0, 0);
      c.clearRect(0, 0, W, H);
      c.fillStyle = COL.bg; c.fillRect(0, 0, W, H);
      try { cfg.draw(c, S); } finally { c.restore(); }
    }

    function syncControls() {
      const defs = cfg.controls(S);
      const ns = sigOf(defs);
      if (ns !== R.ctrlSig) buildControls(defs, ns);
    }

    function updateUI() {
      if (R.res) R.res.innerHTML = cfg.result(S);
      R.rows.forEach(r => {
        if (r.kind === 'slider') {
          const v = r.def.get();
          r.input.value = v;
          r.val.textContent = r.def.fmt ? r.def.fmt(v) : v;
          r.input.disabled = !!(r.def.disabled && r.def.disabled());
        } else {
          r.btns.forEach(b => {
            b.el.classList.toggle('on', !!(b.def.active && b.def.active()));
            b.el.disabled = !!(b.def.disabled && b.def.disabled());
          });
        }
      });
    }

    function buildControls(defs, ns) {
      if (!R.ctrl) return;
      defs = defs || cfg.controls(S);
      R.ctrlSig = ns || sigOf(defs);
      R.ctrl.innerHTML = ''; R.rows = [];
      defs.forEach(def => {
        const row = document.createElement('div');
        if (def.kind === 'slider') {
          row.className = 'lab-row lab-srow';
          const nm = document.createElement('span'); nm.className = 'lab-name';
          nm.setAttribute('data-zh', def.zh); nm.setAttribute('data-en', def.en); nm.textContent = T(def.zh, def.en);
          const inp = document.createElement('input'); inp.type = 'range';
          if (def.id) inp.id = def.id;
          inp.min = def.min; inp.max = def.max; inp.step = def.step; inp.value = def.get();
          inp.setAttribute('aria-label', T(def.zh, def.en));
          const val = document.createElement('span'); val.className = 'lab-val';
          inp.addEventListener('input', () => { def.set(parseFloat(inp.value)); syncControls(); updateUI(); render(); request(); });
          row.append(nm, inp, val);
          R.rows.push({ kind: 'slider', def, input: inp, val });
        } else {
          row.className = 'lab-row lab-brow';
          const btns = [];
          def.items.forEach(it => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'lab-btn' + (it.cls ? ' ' + it.cls : '');
            b.id = KEY + 'Btn_' + it.id;
            b.setAttribute('data-zh', it.zh); b.setAttribute('data-en', it.en); b.textContent = T(it.zh, it.en);
            b.addEventListener('click', () => { it.on(); syncControls(); updateUI(); render(); request(); });
            row.appendChild(b);
            btns.push({ el: b, def: it });
          });
          R.rows.push({ kind: 'buttons', btns });
        }
        R.ctrl.appendChild(row);
      });
    }

    function loop(ts) {
      R.raf = 0;
      if (!R.on || !R.visible || document.hidden) return;
      const dt = R.last ? Math.min(0.05, (ts - R.last) / 1000) : 0.016;
      R.last = ts;
      const moving = cfg.step(S, dt);
      syncControls(); updateUI(); render();
      if (moving) R.raf = requestAnimationFrame(loop); else R.last = 0;
    }

    function request() { if (R.on && !R.raf) { R.last = 0; R.raf = requestAnimationFrame(loop); } }
    const onVis = () => { if (!document.hidden) request(); };

    function activate() {
      if (R.on) deactivate();
      bind(); if (!R.cv) return;
      R.on = true; R.visible = true;
      buildControls(); updateUI(); render();
      document.addEventListener('visibilitychange', onVis);
      if ('IntersectionObserver' in window) {
        R.io = new IntersectionObserver(en => { R.visible = en[en.length - 1].isIntersecting; if (R.visible) request(); });
        R.io.observe(R.cv);
      }
      request();
    }

    function deactivate() {
      R.on = false;
      if (R.raf) { cancelAnimationFrame(R.raf); R.raf = 0; }
      document.removeEventListener('visibilitychange', onVis);
      if (R.io) { R.io.disconnect(); R.io = null; }
    }

    function relang() {
      const desk = document.getElementById('lab-' + KEY);
      if (desk) desk.querySelectorAll('[data-zh][data-en]').forEach(el => { el.innerHTML = T(el.getAttribute('data-zh'), el.getAttribute('data-en')); });
      bind(); R.ctrlSig = ''; buildControls(); updateUI(); render();
    }

    function inject() {
      if (document.getElementById('lab-' + KEY)) { bind(); return; }
      const host = document.getElementById(TAB); if (!host) return;
      if (!document.getElementById('lab-' + KEY + '-css')) {
        const st = document.createElement('style'); st.id = 'lab-' + KEY + '-css'; st.textContent = CSS(KEY); document.head.appendChild(st);
      }
      const d = document.createElement('div'); d.className = 'lab-desk'; d.id = 'lab-' + KEY;
      d.innerHTML =
        `<h2 data-zh="${esc(cfg.titleZh)}" data-en="${esc(cfg.titleEn)}">${T(cfg.titleZh, cfg.titleEn)}</h2>` +
        `<div class="lab-sub" data-zh="${esc(cfg.subZh)}" data-en="${esc(cfg.subEn)}">${T(cfg.subZh, cfg.subEn)}</div>` +
        `<div class="canvas-wrap"><canvas id="${KEY}LabCanvas" width="${W * DPR}" height="${H * DPR}" style="touch-action:pan-y;width:100%"></canvas></div>` +
        `<div class="result-box" id="${KEY}LabResult"></div>` +
        `<div class="lab-tip" data-zh="${esc(cfg.tipZh)}" data-en="${esc(cfg.tipEn)}">${T(cfg.tipZh, cfg.tipEn)}</div>` +
        `<div class="lab-controls" id="${KEY}LabControls"></div>`;
      host.appendChild(d);
      bind(); buildControls(); updateUI(); render();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => render());
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject); else inject();

    const api = {
      activate, deactivate, relang, S,
      request: () => { syncControls(); updateUI(); render(); request(); },
      _state() { return Object.assign({ on: R.on, running: !!R.raf }, cfg.snapshot ? cfg.snapshot(S) : {}); }
    };
    root.W5Lab[KEY] = api;
    return api;
  }

  root.O3Lab = { make, T, COL, W, H, DPR, Seq };
})(window);
