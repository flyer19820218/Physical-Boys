/* ==================================================================
   organics_2_tw_orig_1122_v1.js ｜ 分頁一【互動】石油分餾塔（原版完整保留）
   100% 沿用原本 organics_2.html（2026-11-22 Opus 版）的座標、繪圖、步驟、放大鏡與全螢幕操作（Zero Touch）
   ================================================================== */
(function () {
  'use strict';

  function getLang() {
    if (typeof window.LANG === 'string') return window.LANG === 'en' ? 'en' : 'zh';
    return document.documentElement.lang === 'en' ? 'en' : 'zh';
  }
  function tr(zh, en) { return getLang() === 'en' ? en : zh; }

  /* ── 原版 V5 手繪與實驗室工具層 ── */
  function e_rr(c, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
    c.beginPath();
    c.moveTo(x + rr, y);
    c.lineTo(x + w - rr, y); c.quadraticCurveTo(x + w, y, x + w, y + rr);
    c.lineTo(x + w, y + h - rr); c.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    c.lineTo(x + rr, y + h); c.quadraticCurveTo(x, y + h, x, y + h - rr);
    c.lineTo(x, y + rr); c.quadraticCurveTo(x, y, x + rr, y);
    c.closePath();
  }
  function e_noglow(c) { c.shadowBlur = 0; c.shadowColor = 'rgba(0,0,0,0)'; }
  function e_ln(c, x1, y1, x2, y2, color, w) {
    c.strokeStyle = color; c.lineWidth = w || 3;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }
  function e_arrow(c, x1, y1, x2, y2, color, w, head) {
    const s = head || 14, a = Math.atan2(y2 - y1, x2 - x1);
    e_ln(c, x1, y1, x2 - s * 0.6 * Math.cos(a), y2 - s * 0.6 * Math.sin(a), color, w || 4);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x2, y2);
    c.lineTo(x2 - s * Math.cos(a - 0.42), y2 - s * Math.sin(a - 0.42));
    c.lineTo(x2 - s * Math.cos(a + 0.42), y2 - s * Math.sin(a + 0.42));
    c.closePath(); c.fill();
  }
  function e_fit(c, s, maxW, floor) {
    const m = /([\d.]+)px/.exec(c.font); if (!m) return;
    let size = parseFloat(m[1]); const fl = floor || 12;
    while (size > fl && c.measureText(s).width > maxW) {
      size = Math.max(fl, size - 0.5);
      c.font = c.font.replace(/[\d.]+px/, size + 'px');
    }
  }
  function e_w(c, s, size) {
    const old = c.font;
    if (size) c.font = `bold ${size}px "Noto Sans TC", "JetBrains Mono"`;
    const r = c.measureText(s).width;
    c.font = old;
    return r;
  }
  function e_txt(c, s, x, y, color, size, align, maxW) {
    c.fillStyle = color;
    c.font = `bold ${size || 20}px "Noto Sans TC", "JetBrains Mono"`;
    if (maxW) e_fit(c, s, maxW, 13);
    c.textAlign = align || 'left'; c.textBaseline = 'alphabetic';
    c.fillText(s, x, y);
    c.textAlign = 'left';
  }
  function e_plate(c, s, x, y, size, align, pad) {
    const p = pad === undefined ? 6 : pad;
    const wd = e_w(c, s, size), h = size * 1.15;
    let lx = x;
    if (align === 'center') lx = x - wd / 2; else if (align === 'right') lx = x - wd;
    c.fillStyle = 'rgba(13, 32, 26, 0.86)';
    e_rr(c, lx - p, y - size * 0.86 - p * 0.5, wd + p * 2, h + p, 6); c.fill();
  }
  function e_label(c, s, x, y, color, size, align, plate, maxW) {
    let sz = size || 20;
    if (maxW) {
      c.font = `bold ${sz}px "Noto Sans TC", "JetBrains Mono"`;
      e_fit(c, s, maxW, 13);
      sz = parseFloat(/([\d.]+)px/.exec(c.font)[1]);
    }
    if (plate !== false) e_plate(c, s, x, y, sz, align);
    e_txt(c, s, x, y, color, sz, align);
  }

  const kEase = p => p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const kLerp = (a, b, p) => a + (b - a) * p;
  const kClamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function kRGB(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function kMix(h1, h2, p) {
    const a = kRGB(h1), b = kRGB(h2);
    return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * p)).join(',')})`;
  }

  /* 支援老師講解／有聲講解暫停凍結的虛擬時鐘 */
  let twPaused = false, twClock = 0, twLastReal = 0;
  function kNow() {
    const now = performance.now() / 1000;
    if (!twLastReal) twLastReal = now;
    const d = Math.min(0.1, Math.max(0, now - twLastReal));
    twLastReal = now;
    if (!twPaused) twClock += d;
    return twClock;
  }

  const K_SPR = {};
  function kSprite(col) {
    if (K_SPR[col]) return K_SPR[col];
    const s = document.createElement('canvas'); s.width = s.height = 64;
    const g = s.getContext('2d'), [r, gg, b] = kRGB(col);
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, `rgba(${r},${gg},${b},1)`);
    gr.addColorStop(0.45, `rgba(${r},${gg},${b},0.55)`);
    gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return (K_SPR[col] = s);
  }
  function kBlob(c, col, x, y, r, a) {
    if (r <= 0 || a <= 0) return;
    const old = c.globalAlpha;
    c.globalAlpha = kClamp(a, 0, 1) * old;
    c.drawImage(kSprite(col), x - r, y - r, r * 2, r * 2);
    c.globalAlpha = old;
  }

  const K_BG = {};
  function kBackground(W, H, B) {
    const key = W + 'x' + H + 'x' + B;
    if (K_BG[key]) return K_BG[key];
    const s = document.createElement('canvas'); s.width = W; s.height = H;
    const c = s.getContext('2d');
    let g = c.createLinearGradient(0, 0, 0, B);
    g.addColorStop(0, '#0f2620'); g.addColorStop(1, '#16372d');
    c.fillStyle = g; c.fillRect(0, 0, W, B);
    c.strokeStyle = 'rgba(246,243,234,0.035)'; c.lineWidth = 1;
    for (let y = 48; y < B - 10; y += 48) { c.beginPath(); c.moveTo(0, y + 0.5); c.lineTo(W, y + 0.5); c.stroke(); }
    for (let row = 0; row * 48 < B; row++)
      for (let x = (row % 2) * 48; x < W; x += 96) { c.beginPath(); c.moveTo(x + 0.5, row * 48); c.lineTo(x + 0.5, Math.min(B - 14, row * 48 + 48)); c.stroke(); }
    g = c.createLinearGradient(0, B - 14, 0, B + 14);
    g.addColorStop(0, '#3d5a51'); g.addColorStop(1, '#2a433c');
    c.fillStyle = g; c.fillRect(0, B - 14, W, 28);
    c.fillStyle = 'rgba(246,243,234,0.18)'; c.fillRect(0, B - 14, W, 2);
    g = c.createLinearGradient(0, B + 14, 0, H);
    g.addColorStop(0, '#1d302b'); g.addColorStop(1, '#122520');
    c.fillStyle = g; c.fillRect(0, B + 14, W, H - B - 14);
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, B + 14, W, 4);
    g = c.createRadialGradient(W / 2, H * 0.46, 200, W / 2, H * 0.46, 640);
    g.addColorStop(0, 'rgba(8,20,16,0)'); g.addColorStop(1, 'rgba(8,20,16,0.55)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    return (K_BG[key] = s);
  }

  function kFlame(c, x, y, h, w, o, i, k, t, seed) {
    if (k <= 0.01) return;
    const hh = h * k * (1 + 0.07 * Math.sin(t * 13 + seed) + 0.05 * Math.sin(t * 29 + seed * 2));
    const sway = (Math.sin(t * 7 + seed) * 0.28 + Math.sin(t * 17 + seed) * 0.12) * w;
    const ww = w * (0.75 + 0.25 * k);
    c.save(); c.globalCompositeOperation = 'lighter';
    kBlob(c, `#${o.map(v => v.toString(16).padStart(2, '0')).join('')}`, x, y - hh * 0.45, hh * 1.05, 0.22 * k);
    const shape = (sc, col, a) => {
      const H = hh * sc, W = ww * sc;
      const g = c.createLinearGradient(0, y, 0, y - H);
      g.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${a})`);
      g.addColorStop(0.7, `rgba(${col[0]},${col[1]},${col[2]},${a * 0.75})`);
      g.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`);
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x - W * 0.55, y);
      c.bezierCurveTo(x - W * 1.05, y - H * 0.35, x - W * 0.35 + sway * 0.5, y - H * 0.7, x + sway * sc, y - H);
      c.bezierCurveTo(x + W * 0.35 + sway * 0.5, y - H * 0.7, x + W * 1.05, y - H * 0.35, x + W * 0.55, y);
      c.quadraticCurveTo(x, y + W * 0.35, x - W * 0.55, y);
      c.fill();
    };
    shape(1, o, 0.62 * k);
    shape(0.62, i, 0.9 * k);
    c.restore();
  }

  function kTarget(c, t, z) {
    const a = 0.55 + 0.45 * Math.sin(t * 4.2);
    c.save();
    c.setLineDash([9, 7]); c.lineDashOffset = -t * 30;
    c.strokeStyle = `rgba(255,224,102,${a})`; c.lineWidth = 3;
    e_rr(c, z.x, z.y, z.w, z.h, 14); c.stroke();
    c.restore();
  }

  function kRichParts(s) {
    const out = [];
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if ((ch === '_' || ch === '^') && i + 1 < s.length) {
        let body;
        if (s[i + 1] === '{') { const j = s.indexOf('}', i + 2); body = s.slice(i + 2, j); i = j; }
        else { body = s[i + 1]; i++; }
        out.push({ t: body, k: ch === '_' ? 'sub' : 'sup' });
      } else {
        if (out.length && out[out.length - 1].k === 'n') out[out.length - 1].t += ch;
        else out.push({ t: ch, k: 'n' });
      }
    }
    return out;
  }
  function kRichW(c, s, size) {
    let w = 0;
    kRichParts(s).forEach(p => { c.font = `bold ${p.k === 'n' ? size : Math.round(size * 0.66)}px "JetBrains Mono", "Noto Sans TC"`; w += c.measureText(p.t).width; });
    return w;
  }
  function kRich(c, s, x, y, size, color, align) {
    const w = kRichW(c, s, size);
    let cx = align === 'center' ? x - w / 2 : (align === 'right' ? x - w : x);
    c.fillStyle = color; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    kRichParts(s).forEach(p => {
      const small = p.k !== 'n';
      c.font = `bold ${small ? Math.round(size * 0.66) : size}px "JetBrains Mono", "Noto Sans TC"`;
      c.fillText(p.t, cx, p.k === 'sub' ? y + size * 0.22 : (p.k === 'sup' ? y - size * 0.42 : y));
      cx += c.measureText(p.t).width;
    });
    return w;
  }

  function kQueue(S, list, done, ui) {
    S.q = list.slice(); S.done = done || null; S.cur = null;
    kAdvance(S, kNow(), ui);
  }
  function kAdvance(S, t, ui) {
    S.cur = S.q.shift() || null;
    if (!S.cur) { const d = S.done; S.done = null; if (d) d(); if (ui) ui(); return; }
    S.cur.t0 = t;
    if (S.cur.s) S.cur.s(S.cur);
    if (ui) ui();
  }
  function kTick(S, t, ui) {
    let guard = 0;
    while (S.cur && guard++ < 10) {
      const q = S.cur, p = kClamp((t - q.t0) / q.d, 0, 1);
      if (q.u) q.u(p, q);
      if (p < 1) break;
      if (q.e) q.e(q);
      kAdvance(S, q.t0 + q.d, ui);
    }
  }
  function kCanvasPt(cv, e, W, H) {
    const r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
  }
  const kIn = (z, x, y) => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;

  /* ── 原版 labMake 引擎（供石油分餾塔 tw 使用） ── */
  const LABS = window.LABS || (window.LABS = {});
  function labMake(cfg) {
    const L = { cfg, id: cfg.id, i: 0, q: [], cur: null, last: 0, seen: {}, fresh: null, guess: null, key: '' };
    cfg.init(L);
    LABS[cfg.id] = L;
    return L;
  }
  function labSee(L, k) { if (!L.seen[k]) { L.seen[k] = true; L.fresh = k; labNote(L); } }
  function labNow(L) { return L.cfg.flow[L.i] || null; }
  const labWait = (d, n) => ({ n: n || 'wait', d });
  const labSet = (fn, n) => ({ n: n || 'set', d: 0.01, e: fn });
  const labTween = (fn, d, n, end) => ({ n: n || 'tween', d, u: fn, e: end });

  function labDraw(L) {
    const cv = document.getElementById(L.id + 'Canvas'); if (!cv) return;
    if (!L.ptr) labPointer(L, cv);
    const c = cv.getContext('2d'), t = kNow(), dt = L.last ? Math.min(0.05, Math.max(0, t - L.last)) : 0.016; L.last = t;
    kTick(L, t, () => labUI(L));
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; e_noglow(c);
    c.clearRect(0, 0, L.cfg.W, L.cfg.H);
    c.drawImage(kBackground(L.cfg.W, L.cfg.H, L.cfg.B), 0, 0);
    L.cfg.draw(c, t, dt, L);
    const s = labNow(L);
    if (s && s.zone && !L.cur && !s.guess) kTarget(c, t, typeof s.zone === 'function' ? s.zone(L) : s.zone);
  }
  function labZone(L) { const s = labNow(L); if (!s || !s.zone || L.cur || s.guess) return null; return typeof s.zone === 'function' ? s.zone(L) : s.zone; }
  function labPointer(L, cv) {
    L.ptr = true;
    cv.addEventListener('pointerdown', e => { const z = labZone(L); if (!z) return; const p = kCanvasPt(cv, e, L.cfg.W, L.cfg.H); if (kIn(z, p.x, p.y)) labGo(L.id); });
    cv.addEventListener('pointermove', e => { const z = labZone(L), p = kCanvasPt(cv, e, L.cfg.W, L.cfg.H); cv.style.cursor = z && kIn(z, p.x, p.y) ? 'pointer' : 'default'; });
  }
  function labGo(id) {
    const L = LABS[id]; if (!L || L.cur) return;
    const s = labNow(L);
    if (!s) { labReset(id); return; }
    if (s.guess) return;
    const list = s.run ? s.run(L) : [];
    const fin = () => { L.i++; if (s.after) s.after(L); L.key = ''; labUI(L); };
    if (!list.length) { fin(); return; }
    kQueue(L, list, fin, () => labUI(L));
  }
  function labGuess(id, k) {
    const L = LABS[id]; if (!L || L.cur) return;
    const s = labNow(L); if (!s || !s.guess) return;
    L.guess = k; L.i++; L.key = ''; labUI(L);
  }
  function labReset(id, force) {
    const L = LABS[id]; if (!L || (L.cur && !force)) return;
    const keep = L.cfg.keep ? L.cfg.keep(L) : 0;
    L.i = Math.min(L.i, keep); L.q = []; L.cur = null; L.done = null; L.seen = {}; L.fresh = null; L.guess = null;
    L.cfg.init(L, true);
    labNote(L); L.key = ''; labUI(L);
  }
  function labNote(L) {
    const tb = document.getElementById(L.id + '-note'); if (!tb) return;
    const X = getLang() === 'en' ? 1 : 0;
    let h = `<tr><th>${tr('觀察項目', 'What to watch')}</th><th>${tr('我看到的', 'What I saw')}</th></tr>`;
    L.cfg.notes.forEach(([k, a, b]) => { h += `<tr><td style="font-weight: 700; color: var(--chalk-yellow);">${a[X]}</td>${L.seen[k] ? `<td class="${L.fresh === k ? 'fresh' : ''}">${b[X]}</td>` : '<td class="q">？</td>'}</tr>`; });
    tb.innerHTML = h; L.fresh = null;
  }
  function labUI(L) {
    const go = document.getElementById(L.id + '-go'); if (!go) return;
    const s = labNow(L), busy = !!L.cur, F = L.cfg.flow;
    const label = busy ? tr('👀 觀察中…', '👀 Watching…') : s ? (s.guess ? tr('👇 先在下面猜猜看', '👇 Make a prediction below') : tr(...s.btn)) : tr('🔄 再做一次', '🔄 Try again');
    const tip = busy && s && s.busy ? s.busy : s ? s.tip : L.cfg.end(L);
    const status = L.cfg.status ? L.cfg.status(L) : '';
    const steps = F.map((f, i) => `<li class="${i < L.i ? 'done' : (i === L.i ? 'now' : '')}"><span class="n">${i < L.i ? '✓' : i + 1}</span><span>${tr(...f.step)}</span></li>`).join('');
    const gq = s && s.guess && !busy ? s : null;
    const key = [steps, label, busy, getLang(), tip[1], status, gq ? L.i : -1, L.guess].join('|');
    if (key === L.key) return;
    L.key = key;
    document.getElementById(L.id + '-steps').innerHTML = steps;
    go.textContent = label; go.disabled = busy || !!(s && s.guess);
    const gr = document.getElementById(L.id + '-guess');
    if (gq) {
      gr.style.display = '';
      gr.innerHTML = `<span class="ctrl-name">${tr(...gq.ask)}</span>` + gq.guess.map(([k, t]) => `<button class="action-btn mode-btn" type="button" onclick="labGuess('${L.id}', '${k}')">${tr(...t)}</button>`).join('');
    } else { gr.style.display = 'none'; gr.innerHTML = ''; }
    const rs = document.getElementById(L.id + '-reset'); rs.disabled = busy; rs.style.display = s ? '' : 'none';
    document.getElementById(L.id + '-status').innerHTML = status;
    const img = document.getElementById(L.id + '-tip-img'), src = `assets/characters/xiaozhen/${tip[0]}.png`;
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    document.getElementById(L.id + '-tip-text').innerHTML = tr(tip[1], tip[2]);
  }
  function labRefresh(id) { const L = LABS[id]; if (!L) return; L.key = ''; labNote(L); labUI(L); }
  function labJudge(L, right, whyZh, whyEn) {
    if (!L.guess) return '';
    return (L.guess === right ? `<span class="good">${tr('✔ 你猜對了！', '✔ You got it!')}</span> ` : `<span class="bad">${tr('✘ 跟你猜的不一樣。', '✘ Not what you predicted.')}</span> `) + tr(whyZh, whyEn);
  }

  /* ==================================================================
     分頁一：【互動】石油分餾塔（960 × 640）——實驗台引擎 labMake，版型照 redox_3 高爐
     ================================================================== */
  const TW = { W: 960, H: 640, B: 604, CX: 380, HW: 82, TOP: 112, DOME: 40, BOT: 592,
    TRAYS: [160, 236, 316, 396, 470], FEED: 514, VX: 524, TX: 588, TKW: 74, LX: 684,
    MAG: { x: 120, y: 208, r: 96 }, TH: { x: 236, y1: 118, y2: 448 }, FUR: { x: 64, y: 456, w: 142, h: 148 } };
  const TW_FR = [
    { k: 'gas', py: 88, col: '#4dd2ff', liq: '#2f86a8', n: 2, r: 4.6, sp: 2.4, name: ['石油氣', 'Petroleum gas'], bp: '< 20 °C', cn: ['C_1～C_4', 'C_1–C_4'], rich: true, use: ['瓦斯、液化石油氣', 'Cooking gas, LPG'] },
    { k: 'gasoline', py: 226, tray: 236, col: '#ffe066', liq: '#c9a82e', n: 4, r: 5, sp: 2.0, name: ['汽油', 'Gasoline'], bp: '70～120 °C', cn: ['約 C_5～C_{12}', '≈ C_5–C_{12}'], rich: true, use: ['機車、汽車', 'Motorbikes, cars'] },
    { k: 'diesel', py: 386, tray: 396, col: '#4ade80', liq: '#2f9e62', n: 6, r: 5.4, sp: 1.6, name: ['柴油', 'Diesel'], bp: '200～300 °C', cn: ['約 C_{13}～C_{20}', '≈ C_{13}–C_{20}'], rich: true, use: ['卡車、巴士', 'Trucks, buses'] },
    { k: 'bitumen', py: 576, col: '#ff8fb8', liq: '#6e4252', n: 9, r: 5.8, sp: 1.2, name: ['瀝青', 'Bitumen'], bp: '> 350 °C', cn: ['碳數最多', 'Most carbons'], rich: false, use: ['鋪馬路', 'Paving roads'] }
  ];
  const TW_BY = {}; TW_FR.forEach(f => { TW_BY[f.k] = f; });
  const TW_Z = { fur: { x: 52, y: 448, w: 166, h: 160 }, tower: { x: 292, y: 126, w: 176, h: 334 },
                 tray: { x: 292, y: 356, w: 176, h: 58 }, valve: { x: TW.VX - 26, y: 60, w: 52, h: 540 } };
  function twInit(L) {
    L.heat = 0; L.rise = 0; L.mag = 0; L.P = []; L.spawn = 0; L.flow = 0;
    L.pool = { gas: 0, gasoline: 0, diesel: 0, bitumen: 0, mid: 0 };
    L.valve = { gas: 0, gasoline: 0, diesel: 0, bitumen: 0 };
    L.tank = { gas: 0, gasoline: 0, diesel: 0, bitumen: 0 };
  }
  const TW_TIP = {
    heat: ['experimenting', '原油是很多種烴混在一起的<b>混合物</b>。先點<b>加熱爐</b>，把原油加熱到約 <b>350～400 °C</b>。', 'Crude oil is a <b>mixture</b> of many hydrocarbons. Tap the <b>furnace</b> to heat it to about <b>350–400 °C</b>.'],
    heatB: ['surprised', '原油大部分變成<b>蒸氣</b>，從塔底進入分餾塔——大大小小的分子全部混在一起。', 'Most of the crude oil turns into <b>vapour</b> and enters the bottom of the tower — big and small molecules all mixed up.'],
    guess: ['thinking', '塔裡<b>越往上溫度越低</b>。沸點：石油氣 &lt; 20 °C、汽油 70～120 °C、柴油 200～300 °C、瀝青 &gt; 350 °C。<b>哪一種會從最上面的出口出來？</b>', 'The tower gets <b>cooler towards the top</b>. Boiling points: petroleum gas &lt; 20 °C, gasoline 70–120 °C, diesel 200–300 °C, bitumen &gt; 350 °C. <b>Which one comes out of the top outlet?</b>'],
    rise: ['experimenting', '點<b>塔身</b>，讓蒸氣往上跑，看看每一種分子停在哪一層。', 'Tap the <b>tower</b> to let the vapour rise, and watch where each kind of molecule stops.'],
    riseB: ['surprised', '蒸氣越往上越冷：<b>沸點高</b>的大分子在<b>下面</b>就冷凝成液體，<b>沸點低</b>的小分子一路往<b>上</b>跑！', 'The vapour cools as it rises: big molecules with <b>high boiling points</b> condense <b>low down</b>; small ones with <b>low boiling points</b> keep rising to the <b>top</b>!'],
    mag: ['experimenting', '點<b>柴油那一層塔板</b>（發亮的框），用放大鏡看看塔板上的分子。', 'Tap the <b>diesel tray</b> (the glowing box) to see the molecules on it through the magnifier.'],
    magB: ['thinking', '這層約 200～300 °C：柴油的大分子在這裡<b>冷凝成液體</b>留在塔板上；汽油、石油氣的小分子穿過<b>泡罩</b>繼續往上。', 'This tray is about 200–300 °C: the big diesel molecules <b>condense into liquid</b> here, while the small gasoline and gas molecules bubble through the <b>caps</b> and keep rising.'],
    col: ['experimenting', '點右邊的<b>閥門</b>，打開每一層的出口，把產物收集到桶子裡。', 'Tap the <b>valves</b> on the right to open each outlet and collect the products.'],
    colB: ['surprised', '由上到下流出：<b>石油氣、汽油、柴油、瀝青</b>。', 'From top to bottom out come <b>petroleum gas, gasoline, diesel and bitumen</b>.']
  };
  const twLab = labMake({
    id: 'tw', W: TW.W, H: TW.H, B: TW.B, init: twInit, keep: L => 0,
    flow: [
      { step: ['加熱原油', 'Heat the crude oil'], btn: ['🔥 加熱原油（約 350～400 °C）', '🔥 Heat the crude oil (about 350–400 °C)'], zone: TW_Z.fur, tip: TW_TIP.heat, busy: TW_TIP.heatB,
        run: L => [labTween(p => { L.heat = p; }, 2.2, 'heat'), labWait(2.4, 'feed'), labSet(() => labSee(L, 'heat'))] },
      { step: ['先猜猜看', 'Predict'], guess: [['bitumen', ['瀝青', 'Bitumen']], ['gas', ['石油氣', 'Petroleum gas']], ['diesel', ['柴油', 'Diesel']]], ask: ['最上面的出口會跑出', 'Out of the top comes'], tip: TW_TIP.guess },
      { step: ['蒸氣上升冷凝', 'Vapour rises and condenses'], btn: ['♨️ 讓蒸氣上升、逐層冷凝', '♨️ Let the vapour rise and condense'], zone: TW_Z.tower, tip: TW_TIP.rise, busy: TW_TIP.riseB,
        run: L => [labSet(() => { L.rise = 1; }), labWait(6.5, 'rise'), labSet(() => labSee(L, 'rise'))] },
      { step: ['放大看塔板', 'Zoom in on a tray'], btn: ['🔍 用放大鏡看柴油那層塔板', '🔍 Zoom in on the diesel tray'], zone: TW_Z.tray, tip: TW_TIP.mag, busy: TW_TIP.magB,
        run: L => [labTween(p => { L.mag = kEase(p); }, 0.8, 'mag'), labWait(4.5, 'look'), labSet(() => labSee(L, 'mag'))] },
      { step: ['開啟出口收集', 'Open outlets and collect'], btn: ['🚰 打開各層出口，收集產物', '🚰 Open the outlets and collect'], zone: TW_Z.valve, tip: TW_TIP.col, busy: TW_TIP.colB,
        run: L => TW_FR.map(f => labTween(p => { L.valve[f.k] = kEase(p); }, 0.6, 'v-' + f.k)).concat([labWait(3.8, 'fill'), labSet(() => labSee(L, 'collect'))]) }
    ],
    notes: [
      ['heat', ['加熱原油', 'Heating crude oil'], ['加熱到約 350～400 °C，原油大部分變成<b>蒸氣</b>，從<b>塔底</b>進入分餾塔', 'Heated to about 350–400 °C, most of the crude oil becomes <b>vapour</b> and enters the <b>bottom</b> of the tower']],
      ['rise', ['蒸氣在塔裡上升', 'Vapour rising'], ['越往上溫度越<b>低</b>：沸點高的大分子在<b>下層</b>冷凝，沸點低的小分子跑到<b>上層</b>', 'Cooler towards the top: high-boiling big molecules condense <b>low</b>, low-boiling small ones reach the <b>top</b>']],
      ['mag', ['放大一層塔板', 'Close-up of a tray'], ['柴油的大分子<b>冷凝成液體</b>留在塔板上，小分子穿過泡罩繼續往上', 'Big diesel molecules <b>condense</b> on the tray; small ones bubble through and keep rising']],
      ['collect', ['打開出口收集', 'Collecting'], ['由上到下：<b>石油氣、汽油、柴油、瀝青</b>；碳數越多，沸點越高，越在下面。每一種都還是<b>混合物</b>', 'Top to bottom: <b>petroleum gas, gasoline, diesel, bitumen</b>; more carbons → higher boiling point → lower down. Each one is still a <b>mixture</b>']]
    ],
    end: L => ['celebrating', '分餾是利用成分的<b>沸點不同</b>來分離，屬於<b>物理變化</b>，沒有產生新物質。分出來的每一種產物<b>仍然是混合物</b>。碳數越多、分子越大，沸點越高，就留在塔的越下面。', 'Fractional distillation separates the parts of crude oil by their <b>different boiling points</b>. It is a <b>physical change</b> — no new substances are made, and every product is <b>still a mixture</b>. The more carbons (the bigger the molecule), the higher the boiling point and the lower it stays in the tower.'],
    status: L => {
      if (!L.seen.rise) return L.heat > 0 ? tr('塔底現在是<b>大大小小的分子混在一起</b>的蒸氣。', 'The bottom of the tower now holds a vapour of <b>big and small molecules all mixed up</b>.') : '';
      let s = labJudge(L, 'gas', '石油氣沸點最低（低於 20 °C），到了塔頂還是氣體，從最上面的出口出去。', 'Petroleum gas has the lowest boiling point (below 20 °C), so it is still a gas at the top and leaves through the top outlet.');
      if (L.seen.collect) s += tr('<br><b>碳數越多 → 分子越大 → 沸點越高 → 留在越下面。</b>', '<br><b>More carbons → bigger molecule → higher boiling point → lower in the tower.</b>');
      return s;
    },
    draw: twDraw
  });

  function twMol(c, x, y, n, r, col, a, al) {
    if (al <= 0.01) return;
    c.save(); c.globalAlpha *= kClamp(al, 0, 1); c.translate(x, y); c.rotate(a);
    const s = r * 1.55, x0 = -(n - 1) * s / 2, pts = [];
    for (let i = 0; i < n; i++) pts.push([x0 + i * s, (i % 2 ? 1 : -1) * r * 0.45]);
    c.strokeStyle = col; c.lineWidth = r * 0.7; c.lineCap = 'round'; c.beginPath();
    pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
    pts.forEach(p => {
      c.fillStyle = col; c.beginPath(); c.arc(p[0], p[1], r, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.arc(p[0] - r * 0.3, p[1] - r * 0.32, r * 0.35, 0, Math.PI * 2); c.fill();
    });
    c.restore();
  }
  function twShell(c) {
    c.beginPath(); c.moveTo(TW.CX - TW.HW, TW.BOT); c.lineTo(TW.CX - TW.HW, TW.TOP);
    c.ellipse(TW.CX, TW.TOP, TW.HW, TW.DOME, 0, Math.PI, Math.PI * 2); c.lineTo(TW.CX + TW.HW, TW.BOT); c.closePath();
  }
  function twPoolTop(L) { return TW.BOT - 6 - 34 * L.pool.bitumen; }

  function twStep(L, dt) {
    if (dt <= 0) return;
    const k = Math.min(3, dt * 60), xl = TW.CX - TW.HW + 18, xr = TW.CX + TW.HW - 18;
    if (L.heat > 0.85) {
      L.spawn -= dt;
      if (L.spawn <= 0 && L.P.length < (L.rise ? 70 : 26)) {
        L.spawn = L.rise ? 0.08 : 0.15;
        const f = TW_FR[Math.floor(Math.random() * 4)];
        L.P.push({ f, x: TW.CX - TW.HW + 8, y: TW.FEED + (Math.random() - 0.5) * 10, vx: 1.6 + Math.random(), vy: (Math.random() - 0.5) * 0.6,
                   a: Math.random() * 6, va: (Math.random() - 0.5) * 0.05, st: 'in', al: 1, life: 0 });
      }
    }
    const mid = TW.TOP - TW.DOME * 0.55;
    L.P.forEach(p => {
      p.a += p.va * k; p.life += dt;
      if (p.st === 'in') { p.x += p.vx * k; p.y += p.vy * k; if (p.x > TW.CX - 50 + Math.random() * 100) p.st = 'mix'; return; }
      if (p.st === 'mix') {
        p.vx = kClamp(p.vx + (Math.random() - 0.5) * 0.3 * k, -1.4, 1.4); p.vy = kClamp(p.vy + (Math.random() - 0.5) * 0.3 * k, -1, 1);
        p.x += p.vx * k; p.y += p.vy * k;
        if (p.x < xl || p.x > xr) { p.vx *= -1; p.x = kClamp(p.x, xl, xr); }
        if (p.y < 486 || p.y > 536) { p.vy *= -1; p.y = kClamp(p.y, 486, 536); }
        if (L.rise && Math.random() < 0.05 * k) { p.st = p.f.k === 'bitumen' ? 'drop' : 'up'; p.vy = 0; }
        return;
      }
      if (p.st === 'up') {
        p.vy = kLerp(p.vy, -p.f.sp, 0.08 * k); p.y += p.vy * k;
        p.vx = kClamp(p.vx + (Math.random() - 0.5) * 0.25 * k, -1.2, 1.2); p.x += p.vx * k;
        if (p.x < xl || p.x > xr) { p.vx *= -1; p.x = kClamp(p.x, xl, xr); }
        if (p.f.k === 'gas') { if (p.y <= TW.TOP + 10) { p.st = 'top'; p.life = 0; L.pool.gas = Math.min(1, L.pool.gas + 0.06); } }
        else if (p.y <= p.f.tray - 9) { p.st = 'cond'; p.y = p.f.tray - 9; L.pool[p.f.k] = Math.min(1, L.pool[p.f.k] + 0.07); L.pool.mid = Math.min(1, L.pool.mid + 0.02); }
        return;
      }
      if (p.st === 'drop') {
        p.vy = kLerp(p.vy, 1.5, 0.06 * k); p.y += p.vy * k;
        if (p.y >= twPoolTop(L) - 4) { p.st = 'cond'; L.pool.bitumen = Math.min(1, L.pool.bitumen + 0.05); }
        return;
      }
      if (p.st === 'top') {
        if (L.valve.gas > 0.5) { p.vx = kLerp(p.vx, 2.4, 0.1 * k); p.vy = (TW_BY.gas.py - p.y) * 0.06; if (p.x > TW.CX + TW.HW - 8) p.al = 0; }
        else {
          p.vx = kClamp(p.vx + (Math.random() - 0.5) * 0.3 * k, -1.2, 1.2); p.vy = kClamp(p.vy + (Math.random() - 0.5) * 0.3 * k, -0.8, 0.8);
          if (p.y < mid || p.y > TW.TOP + 26) { p.vy *= -1; p.y = kClamp(p.y, mid, TW.TOP + 26); }
          if (p.x < xl + 10 || p.x > xr - 10) { p.vx *= -1; p.x = kClamp(p.x, xl + 10, xr - 10); }
          if (p.life > 5) p.al -= dt;
        }
        p.x += p.vx * k; p.y += p.vy * k;
        return;
      }
      if (p.st === 'cond') p.al -= dt * 1.8;
    });
    L.P = L.P.filter(p => p.al > 0);
    TW_FR.forEach(f => {
      if (L.valve[f.k] > 0.5 && L.pool[f.k] > 0.15) {
        L.tank[f.k] = Math.min(1, L.tank[f.k] + dt * 0.2);
        if (L.pool[f.k] > 0.55) L.pool[f.k] -= dt * 0.05;
      }
    });
  }

  function twDraw(c, t, dt, L) {
    twStep(L, dt);
    const heat = L.heat;
    if (heat > 0) { c.save(); c.globalCompositeOperation = 'lighter'; kBlob(c, '#ff7a2a', TW.FUR.x + TW.FUR.w / 2, 560, 150, 0.22 * heat); c.restore(); }
    twPipes(c, t, L);
    twFeed(c, t, L);
    twTower(c, t, L);
    twFurnace(c, t, L);
    twValvesTanks(c, t, L);
    twThermo(c, L);
    twLabels(c, L);
    twMagnifier(c, t, L);
  }

  function twPipes(c, t, L) {
    TW_FR.forEach(f => {
      const x0 = f.k === 'gas' ? TW.CX + 50 : TW.CX + TW.HW - 4, y = f.py;
      c.strokeStyle = '#5d6b67'; c.lineWidth = 14; c.lineCap = 'butt';
      c.beginPath(); c.moveTo(x0, y); c.lineTo(TW.TX + 4, y); c.stroke();
      c.strokeStyle = 'rgba(246,243,234,0.22)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x0, y - 5); c.lineTo(TW.TX + 4, y - 5); c.stroke();
      if (L.valve[f.k] > 0.5 && L.pool[f.k] > 0.15) {
        c.fillStyle = f.col;
        for (let x = (t * 70) % 20; x < TW.TX - TW.CX - TW.HW; x += 20) { c.beginPath(); c.arc(TW.CX + TW.HW + x, y, 3.4, 0, Math.PI * 2); c.fill(); }
      }
    });
  }
  function twFeed(c, t, L) {
    const heat = L.heat, F = TW.FUR, y = TW.FEED;
    const hot = kMix('#5d6b67', '#c8743a', heat);
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = '#4a3b2a'; c.lineWidth = 12; c.beginPath(); c.moveTo(0, 474); c.lineTo(F.x + 8, 474); c.stroke();
    c.strokeStyle = hot; c.lineWidth = 14; c.beginPath(); c.moveTo(F.x + F.w - 8, y); c.lineTo(TW.CX - TW.HW + 4, y); c.stroke();
    c.strokeStyle = 'rgba(246,243,234,0.22)'; c.lineWidth = 2; c.beginPath(); c.moveTo(F.x + F.w - 4, y - 5); c.lineTo(TW.CX - TW.HW, y - 5); c.stroke();
    c.lineCap = 'butt';
    if (heat > 0.05) {
      c.fillStyle = '#2a1d12'; for (let x = (t * 30) % 16; x < F.x; x += 16) { c.beginPath(); c.arc(x, 474, 3, 0, Math.PI * 2); c.fill(); }
    }
    if (heat > 0.85) {
      for (let i = 0; i < 6; i++) {
        const u = ((t * 0.9 + i / 6) % 1), f = TW_FR[i % 4];
        c.fillStyle = f.col; c.beginPath(); c.arc(kLerp(F.x + F.w, TW.CX - TW.HW, u), y + Math.sin(t * 6 + i) * 2, 3.4, 0, Math.PI * 2); c.fill();
      }
      e_arrow(c, TW.CX - TW.HW - 34, y + 22, TW.CX - TW.HW - 6, y + 22, 'rgba(255,176,112,0.9)', 3, 10);
    }
  }
  function twTower(c, t, L) {
    const heat = L.heat, x0 = TW.CX - TW.HW;
    c.fillStyle = '#3f4c49'; e_rr(c, x0 - 14, TW.BOT - 2, TW.HW * 2 + 28, TW.B - TW.BOT + 4, 4); c.fill();
    c.save(); twShell(c);
    const g = c.createLinearGradient(0, TW.TOP - TW.DOME, 0, TW.BOT);
    g.addColorStop(0, kMix('#1a332c', '#1d4f6a', heat)); g.addColorStop(0.55, kMix('#1a332c', '#3d3a2a', heat)); g.addColorStop(1, kMix('#1a332c', '#5e2a16', heat));
    c.fillStyle = g; c.fill(); c.clip();
    if (L.pool.bitumen > 0.01) {
      const top = twPoolTop(L);
      c.fillStyle = TW_BY.bitumen.liq; c.fillRect(x0, top, TW.HW * 2, TW.BOT - top);
      c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x0, top, TW.HW * 2, 2);
    }
    TW.TRAYS.forEach((y, i) => {
      let col = null, lv = 0;
      if (y === 236) { col = TW_BY.gasoline.liq; lv = L.pool.gasoline; }
      else if (y === 396) { col = TW_BY.diesel.liq; lv = L.pool.diesel; }
      else { col = y === 160 ? '#a89a4a' : (y === 316 ? '#7fa848' : '#4f7a5a'); lv = L.pool.mid * 0.45; }
      twTray(c, y, i, col, lv);
    });
    L.P.forEach(p => {
      if (p.st === 'cond') {
        c.globalAlpha = kClamp(p.al, 0, 1); c.fillStyle = p.f.col;
        c.beginPath(); c.ellipse(p.x, p.y + (1 - p.al) * 6, 4 + p.f.n * 0.6, 3, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
      } else twMol(c, p.x, p.y, p.f.n, p.f.r, p.f.col, p.a, p.al);
    });
    c.restore();
    c.save(); twShell(c); c.strokeStyle = '#a9bab4'; c.lineWidth = 6; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + 8, TW.BOT - 4); c.lineTo(x0 + 8, TW.TOP); c.stroke(); c.restore();
  }
  function twTray(c, y, i, liq, lv) {
    const x0 = TW.CX - TW.HW + 3, x1 = TW.CX + TW.HW - 3, gapR = i % 2 === 0, gw = 24;
    const a = gapR ? x0 : x0 + gw, b = gapR ? x1 - gw : x1;
    if (lv > 0.01) { const h = 2 + 9 * lv; c.fillStyle = liq; c.fillRect(a, y - h, b - a, h); c.fillStyle = 'rgba(255,255,255,0.28)'; c.fillRect(a, y - h, b - a, 1.5); }
    c.fillStyle = '#9fb2ab'; c.fillRect(a, y, b - a, 5);
    const wx = gapR ? b : a;
    c.fillStyle = '#9fb2ab'; c.fillRect(wx - 2, y - 12, 4, 12); c.fillRect(wx - 2, y + 5, 4, 34);
    [0.2, 0.5, 0.8].forEach(u => {
      const cx = kLerp(a + 14, b - 14, u);
      c.fillStyle = '#7f918b'; c.fillRect(cx - 4, y - 9, 8, 9);
      c.fillStyle = '#c9d6d1'; e_rr(c, cx - 13, y - 16, 26, 8, 4); c.fill();
      c.fillRect(cx - 13, y - 12, 3, 6); c.fillRect(cx + 10, y - 12, 3, 6);
    });
  }
  function twFurnace(c, t, L) {
    const F = TW.FUR, heat = L.heat;
    c.fillStyle = '#4a3a33'; e_rr(c, F.x, F.y, F.w, F.h, 6); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1.5;
    for (let y = F.y + 16; y < F.y + F.h; y += 16) { c.beginPath(); c.moveTo(F.x, y); c.lineTo(F.x + F.w, y); c.stroke(); }
    c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 2; e_rr(c, F.x, F.y, F.w, F.h, 6); c.stroke();
    const wx = F.x + 14, wy = F.y + 76, ww = F.w - 28, wh = F.h - 86;
    c.fillStyle = '#1a1210'; e_rr(c, wx, wy, ww, wh, 6); c.fill();
    c.save(); e_rr(c, wx, wy, ww, wh, 6); c.clip();
    [0.2, 0.5, 0.8].forEach((u, i) => kFlame(c, wx + ww * u, wy + wh - 2, 52, 13, [255, 140, 50], [255, 236, 170], heat, t, 3 + i * 2));
    c.restore();
    const hot = kMix('#4a3b2a', '#ff8a3a', heat);
    c.strokeStyle = hot; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(F.x, 474); c.lineTo(F.x + F.w - 22, 474); c.arc(F.x + F.w - 22, 484, 10, -Math.PI / 2, Math.PI / 2);
    c.lineTo(F.x + 20, 494); c.arc(F.x + 20, 504, 10, -Math.PI / 2, Math.PI / 2, true); c.lineTo(F.x + F.w, TW.FEED); c.stroke();
    c.lineCap = 'butt';
    if (heat > 0.05) { c.save(); c.globalCompositeOperation = 'lighter'; kBlob(c, '#ff7a2a', F.x + F.w / 2, 494, 80, 0.3 * heat); c.restore(); }
  }
  function twValvesTanks(c, t, L) {
    TW_FR.forEach(f => {
      const v = L.valve[f.k], y = f.py, x = TW.VX;
      c.fillStyle = '#7d8a8c'; c.fillRect(x - 9, y - 10, 18, 20);
      c.fillRect(x - 2, y - 26, 4, 16);
      const col = kMix('#e0553f', '#4ade80', v);
      c.save(); c.translate(x, y - 30); c.rotate(v * Math.PI);
      c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 13, 0, Math.PI * 2); c.stroke();
      c.lineWidth = 3; c.beginPath(); c.moveTo(-13, 0); c.lineTo(13, 0); c.moveTo(0, -13); c.lineTo(0, 13); c.stroke();
      c.restore();
      const top = f.k === 'bitumen' ? 540 : y - 30, h = f.k === 'bitumen' ? TW.B - 540 : 66, X = TW.TX, R = f.k === 'gas' ? 16 : 6;
      c.fillStyle = '#22332e'; e_rr(c, X, top, TW.TKW, h, R); c.fill();
      const lv = L.tank[f.k];
      if (lv > 0.01) {
        c.save(); e_rr(c, X, top, TW.TKW, h, R); c.clip();
        const ly = top + h - (h - 6) * lv;
        c.fillStyle = f.liq; c.fillRect(X, ly, TW.TKW, top + h - ly);
        c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(X, ly, TW.TKW, 1.5);
        if (lv > 0.35) [[-1, 0.28], [0, 0.55], [1, 0.8]].forEach(([dn, u], j) => {
          twMol(c, X + TW.TKW * u - (j === 1 ? 6 : 0), top + h - 12 - j % 2 * 14, Math.max(1, f.n + dn), 3.2, kMix(f.col, '#ffffff', 0.15), 0.3 * j, kClamp((lv - 0.35) * 3, 0, 1));
        });
        c.restore();
      }
      c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 2.5; e_rr(c, X, top, TW.TKW, h, R); c.stroke();
    });
  }
  function twThermo(c, L) {
    const T = TW.TH, x = T.x - 8, heat = L.heat;
    const g = c.createLinearGradient(0, T.y1, 0, T.y2);
    g.addColorStop(0, kMix('#39505a', '#4dd2ff', heat)); g.addColorStop(0.5, kMix('#4a4a44', '#ffe066', heat)); g.addColorStop(1, kMix('#5a4a44', '#ff5a1f', heat));
    c.fillStyle = g; e_rr(c, x, T.y1, 16, T.y2 - T.y1, 8); c.fill();
    c.fillStyle = kMix('#5a4a44', '#ff5a1f', heat); c.beginPath(); c.arc(T.x, T.y2 + 8, 13, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(246,243,234,0.45)'; c.lineWidth = 1.5; e_rr(c, x, T.y1, 16, T.y2 - T.y1, 8); c.stroke();
    for (let y = T.y1 + 30; y < T.y2 - 10; y += 30) { c.beginPath(); c.moveTo(x + 16, y); c.lineTo(x + 24, y); c.stroke(); }
    e_label(c, tr('低溫', 'Cool'), T.x, T.y1 - 12, '#8fdcff', 18, 'center');
    e_label(c, tr('高溫', 'Hot'), T.x, T.y2 + 42, '#ffb070', 18, 'center');
  }
  function twLabels(c, L) {
    const col = '#cfdad5', X = getLang() === 'en' ? 1 : 0;
    e_label(c, tr('※ 產物皆為混合物', '※ All products are mixtures'), 16, 42, '#ff8fb8', 21, 'left');
    e_label(c, tr('分餾塔', 'Fractionating tower'), TW.CX, 46, '#f6f3ea', 22, 'center');
    e_label(c, tr('加熱爐', 'Furnace'), TW.FUR.x + TW.FUR.w / 2, 418, col, 20, 'center');
    e_label(c, tr('約 350～400 °C', 'about 350–400 °C'), TW.FUR.x + TW.FUR.w / 2, 444, L.heat > 0.5 ? '#ffb070' : col, 18, 'center');
    e_txt(c, tr('原油', 'Crude'), 4, 462, '#d9b98a', 17, 'left');
    if (L.heat > 0.85) e_label(c, tr('蒸氣', 'Vapour'), 252, 562, '#ffb070', 17, 'center');
    TW_FR.forEach((f, i) => {
      const ty = f.k === 'bitumen' ? 530 : f.py - 22, x = TW.LX;
      const show = L.seen.rise || L.pool[f.k] > 0.45;
      if (!show) {
        e_txt(c, tr('出口 ' + (i + 1), 'Outlet ' + (i + 1)), x, ty + 14, '#8fa39c', 22, 'left');
        e_txt(c, '？', x + (X ? 120 : 92), ty + 14, '#ffe066', 26, 'left');
        return;
      }
      e_txt(c, f.name[X], x, ty, f.col, 25, 'left');
      const w = e_w(c, f.name[X], 25);
      e_txt(c, X ? f.bp.replace('～', '–') : f.bp, x + w + 12, ty, '#f6f3ea', 19, 'left');
      if (f.rich) kRich(c, f.cn[X], x, ty + 27, 19, col, 'left'); else e_txt(c, f.cn[X], x, ty + 27, col, 19, 'left');
      if (L.tank[f.k] > 0.08) e_txt(c, '→ ' + f.use[X], x, ty + 54, '#ffe066', 19, 'left', 262);
    });
  }
  function twMagnifier(c, t, L) {
    const M = TW.MAG, a = L.mag;
    c.save();
    c.fillStyle = 'rgba(11,26,21,0.72)'; c.beginPath(); c.arc(M.x, M.y, M.r + 6, 0, Math.PI * 2); c.fill();
    if (a > 0.01) {
      c.globalAlpha = a;
      c.setLineDash([6, 6]); c.strokeStyle = 'rgba(246,243,234,0.45)'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(M.x + M.r * 0.78, M.y + M.r * 0.62); c.lineTo(TW.CX - TW.HW + 4, 410); c.stroke();
      c.beginPath(); c.moveTo(M.x + M.r * 0.95, M.y - M.r * 0.3); c.lineTo(TW.CX - TW.HW + 4, 360); c.stroke();
      c.setLineDash([]);
      c.beginPath(); c.arc(M.x, M.y, M.r, 0, Math.PI * 2);
      const gr = c.createRadialGradient(M.x, M.y + 40, 20, M.x, M.y, M.r);
      gr.addColorStop(0, '#2e3a22'); gr.addColorStop(1, '#14201a');
      c.fillStyle = gr; c.fill();
      c.save(); c.clip();
      const ty = M.y + 26, D = TW_BY.diesel;
      c.fillStyle = D.liq; c.fillRect(M.x - M.r, ty - 24, M.r * 2, 24);
      c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(M.x - M.r, ty - 24, M.r * 2, 2);
      c.fillStyle = '#9fb2ab'; c.fillRect(M.x - M.r, ty, M.r - 14, 10); c.fillRect(M.x + 14, ty, M.r - 14, 10);
      c.fillStyle = '#7f918b'; c.fillRect(M.x - 14, ty - 22, 4, 32); c.fillRect(M.x + 10, ty - 22, 4, 32);
      c.fillStyle = '#c9d6d1'; e_rr(c, M.x - 30, ty - 34, 60, 12, 5); c.fill(); c.fillRect(M.x - 30, ty - 26, 5, 16); c.fillRect(M.x + 25, ty - 26, 5, 16);
      [[TW_BY.gas, 0], [TW_BY.gasoline, 0.33], [TW_BY.gas, 0.66]].forEach(([f, o]) => {
        const p = (t * 0.32 + o) % 1, y = kLerp(M.y + M.r + 16, M.y - M.r - 20, p);
        let x = M.x; if (y < ty - 30) x = M.x + (o < 0.5 ? 1 : -1) * Math.min(48, (ty - 30 - y) * 0.6);
        twMol(c, x, y, f.n, f.r * 1.5, f.col, 0.4 + p * 2 + o * 3, 1);
      });
      [0.15, 0.65].forEach((o, j) => {
        const p = (t * 0.25 + o) % 1;
        let x = M.x, y, al = 1;
        if (p < 0.45) y = kLerp(M.y + M.r + 20, ty - 34, p / 0.45);
        else { const q = (p - 0.45) / 0.55; y = ty - 34 + 22 * Math.min(1, q * 2); x = M.x + (j ? -1 : 1) * 54 * Math.min(1, q * 1.6); al = 1 - Math.max(0, q - 0.5) * 2; }
        twMol(c, x, y, D.n, D.r * 1.4, D.col, 0.2 + j, al);
      });
      e_label(c, tr('約 200～300 °C', 'about 200–300 °C'), M.x, M.y - M.r + 46, '#ffe066', 17, 'center');
      c.restore();
      c.strokeStyle = '#f6f3ea'; c.lineWidth = 4; c.beginPath(); c.arc(M.x, M.y, M.r, 0, Math.PI * 2); c.stroke();
      e_txt(c, tr('大分子（柴油）', 'Big ones (diesel)'), M.x, M.y + M.r + 28, D.col, 18, 'center', 212);
      e_txt(c, tr('冷凝成液體留下', 'condense and stay'), M.x, M.y + M.r + 52, D.col, 18, 'center', 212);
      e_txt(c, tr('小分子繼續往上', 'small ones rise on'), M.x, M.y + M.r + 76, '#8fdcff', 18, 'center', 212);
    } else {
      c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 2; c.setLineDash([8, 8]);
      c.beginPath(); c.arc(M.x, M.y, M.r, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
      e_txt(c, '🔍', M.x, M.y - 8, '#f6f3ea', 40, 'center');
      const ok = L.seen.rise;
      e_txt(c, ok ? tr('點發亮的塔板', 'Tap the glowing') : tr('蒸氣上升後', 'After the vapour'), M.x, M.y + 30, '#cfdad5', 18, 'center', 176);
      e_txt(c, ok ? tr('放大看分子', 'tray to zoom in') : tr('可以放大看', 'rises, zoom in'), M.x, M.y + 56, '#cfdad5', 18, 'center', 176);
    }
    c.restore();
  }
  function twRefresh() { labRefresh('tw'); }

  /* ── 全螢幕操作（原版 twFull） ── */
  function twIsFull() { const el = document.getElementById('tw-stage'); return !!el && el.classList.contains('tw-full'); }
  function twFull() {
    const el = document.getElementById('tw-stage'); if (!el) return;
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (twIsFull()) {
      if (fsEl) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      twFullSet(false);
      return;
    }
    twFullSet(true);
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req) { try { const r = req.call(el); if (r && r.catch) r.catch(() => {}); } catch (e) {} }
  }
  function twFullSet(on) {
    const el = document.getElementById('tw-stage'); if (!el) return;
    el.classList.toggle('tw-full', on);
    document.body.classList.toggle('tw-lock', on);
    const b = document.getElementById('tw-fs');
    if (b) {
      b.setAttribute('data-zh', on ? '✕ 離開全螢幕' : '⛶ 全螢幕操作');
      b.setAttribute('data-en', on ? '✕ Exit full screen' : '⛶ Full screen');
      b.innerHTML = b.getAttribute('data-' + getLang());
    }
  }
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, () => {
    if (!(document.fullscreenElement || document.webkitFullscreenElement) && twIsFull()) twFullSet(false);
  }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && twIsFull()) twFullSet(false); });

  /* ── 供老師講解模式與有聲講解同步步驟的外部介面（不改原版任何繪圖座標） ── */
  function twSeedMix(L, count) {
    const xl = TW.CX - TW.HW + 22, xr = TW.CX + TW.HW - 22;
    while (L.P.length < count) {
      const f = TW_FR[L.P.length % 4];
      L.P.push({
        f, x: xl + Math.random() * (xr - xl),
        y: L.rise ? (f.k === 'gas' ? TW.TOP + 12 : (f.tray ? f.tray - 28 - Math.random() * 60 : 520)) : (490 + Math.random() * 42),
        vx: (Math.random() - 0.5) * 1.2, vy: L.rise ? (f.k === 'bitumen' ? 1.0 : -f.sp * 0.7) : (Math.random() - 0.5) * 0.8,
        a: Math.random() * 6, va: 0.02, st: L.rise ? (f.k === 'gas' ? 'top' : (f.k === 'bitumen' ? 'drop' : 'up')) : 'mix',
        al: 1, life: 0
      });
    }
  }
  function twApplyInstant(step) {
    const L = twLab;
    labReset('tw', true);
    if (step <= 0) return;
    /* step 1: 加熱原油完成，等待猜測（或剛加熱） */
    L.heat = 1; L.seen.heat = true; L.i = 1; twSeedMix(L, 20);
    if (step >= 2) { L.guess = 'gas'; L.i = 2; }
    if (step >= 3) {
      L.rise = 1; L.seen.rise = true; L.i = 3;
      L.pool = { gas: 0.88, gasoline: 0.88, diesel: 0.88, bitumen: 0.85, mid: 0.78 };
      L.P = []; twSeedMix(L, 42);
    }
    if (step >= 4) { L.mag = 1; L.seen.mag = true; L.i = 4; }
    if (step >= 5) {
      L.valve = { gas: 1, gasoline: 1, diesel: 1, bitumen: 1 };
      L.tank = { gas: 0.85, gasoline: 0.85, diesel: 0.85, bitumen: 0.85 };
      L.seen.collect = true; L.i = 5;
    }
    labNote(L); L.key = ''; labUI(L);
  }
  function twDriveStep(step, instant) {
    /* step: 0 初始 | 1 加熱原油 | 2 猜答案（石油氣） | 3 蒸氣上升冷凝 | 4 放大看柴油塔板 | 5 開啟閥門收集 */
    const L = twLab;
    if (instant) { twApplyInstant(step); labDraw(L); return; }
    if (step <= 0) { labReset('tw', true); return; }
    if (step === 1) {
      if (L.i > 1) labReset('tw', true);
      if (L.i === 0 && !L.cur) labGo('tw');
      return;
    }
    if (step === 2) {
      if (L.i < 1 || L.cur) twApplyInstant(1);
      if (L.i === 1) labGuess('tw', 'gas');
      return;
    }
    if (step === 3) {
      if (L.i < 2 || L.i > 3 || L.cur) twApplyInstant(2);
      if (L.i === 2 && !L.cur) labGo('tw');
      return;
    }
    if (step === 4) {
      if (L.i < 3 || L.i > 4 || L.cur) twApplyInstant(3);
      if (L.i === 3 && !L.cur) labGo('tw');
      return;
    }
    if (step >= 5) {
      if (L.i < 4 || L.cur) twApplyInstant(4);
      if (L.i === 4 && !L.cur) labGo('tw');
    }
  }

  /* ── 分頁可見時才跑 RAF，省電且不搶其他分頁效能 ── */
  let twRaf = 0;
  function twVisible() {
    const t1 = document.getElementById('tab1'), sv = document.getElementById('sv-tower');
    return !!(t1 && t1.classList.contains('active') && sv && sv.classList.contains('active'));
  }
  function twLoop() {
    twRaf = 0;
    if (!twVisible()) return;
    labDraw(twLab);
    twRaf = requestAnimationFrame(twLoop);
  }
  function twEnsureLoop() {
    if (!twRaf && twVisible()) {
      twLastReal = performance.now() / 1000;
      twLab.last = twClock;
      twRaf = requestAnimationFrame(twLoop);
    }
  }
  function twStopLoop() {
    if (twRaf) { cancelAnimationFrame(twRaf); twRaf = 0; }
  }

  window.labGo = labGo;
  window.labGuess = labGuess;
  window.labReset = labReset;
  window.labRefresh = labRefresh;
  window.twFull = twFull;
  window.twRefresh = twRefresh;
  window.twDriveStep = twDriveStep;
  window.twEnsureLoop = twEnsureLoop;
  window.twStopLoop = twStopLoop;
  window.twSetPaused = function (p) { twPaused = !!p; twLastReal = performance.now() / 1000; };

  document.addEventListener('langchange', () => { twRefresh(); if (twVisible()) labDraw(twLab); });
  window.addEventListener('load', () => {
    twRefresh();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { for (const k in K_BG) delete K_BG[k]; twRefresh(); if (twVisible()) labDraw(twLab); });
    }
    twEnsureLoop();
  });
})();
