/* ==================================================================
   organics_3_common_1129_v1.js ｜ 聚合物與衣料纖維：共用畫法庫（window.O3）
   依賴：work_5_kit_1103_v1.js（W5）。畫布一律 960×540 邏輯座標；頂端 0～31 px 留給進度條。
   嚴格遵守 AGENTS.md（V6）規範：
     - 禁止純黑（深色一律 #0b1a15 / #0d201a / #1a252c）
     - 原子色與 organics_1 / organics_2 全站一致：C 深灰藍、H 米白、O 珊瑚紅、N 藍、Ag 亮銀
     - 不使用手部動畫：一律改用金屬鑷子、實驗夾具、力箭頭與氣味擴散波紋
     - 固定寬度容器內文字一律先量寬度自動縮放（fitSize），不壓線、不出界
   ================================================================== */
(function (root) {
  'use strict';
  if (typeof W5 === 'undefined') return;

  const COL = W5.COL, TAU = Math.PI * 2;
  const clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp, seg = W5.seg, hash = W5.hash;
  const L = (zh, en) => (typeof root.tr === 'function' ? root.tr(zh, en) : zh);

  const O3 = root.O3 = {
    KEY_Y: 58,
    BOT_Y: 504,
    INK: '#0b1a15',
    CHAR: '#241e1a',
    ASH_GRAY: '#959b98',
    ASH_DARK: '#302822',
    BEAD_DARK: '#22282c',
    L,
    EL: {
      C:  { col: '#7d8f9c', rim: '#1a252c', r: 22, txt: '#ffffff' },
      H:  { col: '#f6f3ea', rim: '#6d7a74', r: 15, txt: '#0d201a' },
      O:  { col: '#ff5d4d', rim: '#5a1612', r: 20, txt: '#ffffff' },
      N:  { col: '#5b8cff', rim: '#14224f', r: 21, txt: '#ffffff' },
      B:  { col: '#ff8040', rim: '#5a2510', r: 20, txt: '#0d201a' },
      Ag: { col: '#dbe6ec', rim: '#485b66', r: 19, txt: '#0d201a' }
    }
  };

  /* ── 時間與透明度輔助 ── */
  O3.fin = (s, step, t0, dur) => s.n < step ? 0 : s.n > step ? 1 : ease(seg(s.u, t0, t0 + (dur || 0.45)));
  O3.fout = (s, step, t0, dur) => s.n < step ? 1 : s.n > step ? 0 : 1 - ease(seg(s.u, t0, t0 + (dur || 0.4)));
  O3.withA = function (c, a, fn) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore();
  };

  /* 混合兩個 #rrggbb 並回傳 #rrggbb（供 W5.ball / W5.glow 等只吃 hex 的函式使用） */
  O3.mixHex = function (a, b, k) {
    const t = clamp01(k);
    const p = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const A = p(a), B = p(b);
    const hex2 = v => Math.round(clamp01(v / 255) * 255).toString(16).padStart(2, '0');
    return '#' + hex2(lerp(A[0], B[0], t)) + hex2(lerp(A[1], B[1], t)) + hex2(lerp(A[2], B[2], t));
  };

  /* ── fitSize：固定寬度容器內自動縮字（AGENTS 1.1） ── */
  O3.fitSize = function (c, str, maxW, size, floor, mono) {
    let sz = size || 22;
    const fl = floor || 16;
    if (!maxW || !str) return sz;
    c.save();
    c.font = W5.font(sz, mono);
    while (sz > fl && c.measureText(str).width > maxW) {
      sz -= 0.5;
      c.font = W5.font(sz, mono);
    }
    c.restore();
    return sz;
  };

  O3.T = function (c, a, str, x, y, col, size, align, mono, maxW) {
    if (a <= 0.02 || !str) return 0;
    const sz = maxW ? O3.fitSize(c, str, maxW, size || 22, 16, mono) : (size || 22);
    c.save(); c.globalAlpha *= Math.min(1, a);
    let w;
    if (col === O3.INK) {
      c.font = W5.font(sz, mono); c.textAlign = align || 'center'; c.textBaseline = 'middle';
      c.fillStyle = col; c.fillText(str, x, y);
      w = c.measureText(str).width;
    } else {
      w = W5.label(c, str, x, y, col || COL.white, sz, align || 'center', mono);
    }
    c.restore();
    return w;
  };

  O3.P = function (c, a, str, x, y, col, size, align, mono, maxW) {
    if (a <= 0.02 || !str) return null;
    const sz = maxW ? O3.fitSize(c, str, maxW - 28, size || 22, 16, mono) : (size || 22);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const r = W5.pill(c, str, x, y, col || COL.white, sz, align || 'center', mono);
    c.restore();
    return r;
  };

  /* 頂端步驟標題膠囊 & 底部收束字幕膠囊 */
  O3.titlePill = function (c, a, str, col) {
    return O3.P(c, a, str, 480, O3.KEY_Y, col || COL.white, 24, 'center', false, 880);
  };

  O3.caption = function (c, a, str, col, y) {
    if (a <= 0.02 || !str) return;
    const yy = y || O3.BOT_Y;
    const sz = O3.fitSize(c, str, 884, 22, 16, false);
    const w = Math.min(930, W5.tw(c, str, sz, false) + 42), h = 44;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(11,26,21,0.93)';
    W5.rr(c, 480 - w / 2, yy - h / 2, w, h, 14); c.fill();
    c.lineWidth = 2; c.strokeStyle = col || COL.yellow; c.stroke();
    W5.label(c, str, 480, yy, col || COL.yellow, sz, 'center', false);
    c.restore();
  };

  /* ── 黑板背景與實驗桌面 ── */
  O3.backdrop = function (c, o) {
    o = o || {};
    const gy = o.bench || 540;
    const g = c.createLinearGradient(0, 0, 0, gy);
    g.addColorStop(0, '#10261f');
    g.addColorStop(1, '#0d201a');
    c.fillStyle = g; c.fillRect(0, 0, 960, 540);

    const cell = o.cell || 40;
    c.save();
    c.strokeStyle = 'rgba(246,243,234,0.032)';
    c.lineWidth = 1;
    for (let x = cell; x < 960; x += cell) {
      c.beginPath(); c.moveTo(x + 0.5, 32); c.lineTo(x + 0.5, gy); c.stroke();
    }
    for (let y = 32 + cell; y < gy; y += cell) {
      c.beginPath(); c.moveTo(0, y + 0.5); c.lineTo(960, y + 0.5); c.stroke();
    }
    c.restore();

    if (o.bench) {
      const by = o.bench;
      const tg = c.createLinearGradient(0, by, 0, by + 18);
      tg.addColorStop(0, '#36564b');
      tg.addColorStop(1, '#243c34');
      c.fillStyle = tg; c.fillRect(0, by, 960, 18);
      c.fillStyle = 'rgba(246,243,234,0.22)'; c.fillRect(0, by, 960, 2);
      const bg2 = c.createLinearGradient(0, by + 18, 0, 540);
      bg2.addColorStop(0, '#182c25');
      bg2.addColorStop(1, '#0f1e19');
      c.fillStyle = bg2; c.fillRect(0, by + 18, 960, 540 - by - 18);
    }
  };

  O3.panel = function (c, x, y, w, h, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = o.bg || 'rgba(23,51,42,0.84)';
    W5.rr(c, x, y, w, h, o.r || 16); c.fill();
    c.lineWidth = o.lw || 2.2;
    c.strokeStyle = o.col || 'rgba(246,243,234,0.25)';
    if (o.dash) c.setLineDash(o.dash);
    c.stroke();
    c.restore();
  };

  /* ── 化學式渲染（支援 _ 下標、^ 上標） ── */
  function parseFx(str) {
    const out = [];
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if ((ch === '_' || ch === '^') && i + 1 < str.length) {
        let body = '';
        if (str[i + 1] === '{') {
          const j = str.indexOf('}', i + 2);
          body = j > 0 ? str.slice(i + 2, j) : str.slice(i + 2);
          i = j > 0 ? j : str.length;
        } else {
          body = str[i + 1]; i++;
        }
        out.push({ t: body, k: ch === '_' ? 'sub' : 'sup' });
      } else if (/[0-9]/.test(ch) && out.length && (/[A-Za-z)\]]$/.test(out[out.length - 1].t) || out[out.length - 1].k === 'sub')) {
        out.push({ t: ch, k: 'sub' });
      } else {
        if (out.length && out[out.length - 1].k === 'n') out[out.length - 1].t += ch;
        else out.push({ t: ch, k: 'n' });
      }
    }
    return out;
  }

  O3.fxW = function (c, str, size) {
    const subSz = Math.max(15, Math.round(size * 0.72));
    let w = 0;
    c.save();
    parseFx(str).forEach(p => {
      c.font = W5.font(p.k === 'n' ? size : subSz, true);
      w += c.measureText(p.t).width;
    });
    c.restore();
    return w;
  };

  O3.fx = function (c, str, x, y, col, size, align, a, maxW) {
    if (a != null && a <= 0.02) return 0;
    let sz = size || 24;
    if (maxW) {
      while (sz > 16 && O3.fxW(c, str, sz) > maxW) sz -= 0.5;
    }
    const subSz = Math.max(15, Math.round(sz * 0.72));
    const parts = parseFx(str);
    c.save();
    if (a != null) c.globalAlpha *= Math.min(1, a);
    c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round';
    let total = 0;
    parts.forEach(p => {
      c.font = W5.font(p.k === 'n' ? sz : subSz, true);
      p.w = c.measureText(p.t).width;
      total += p.w;
    });
    let cx = align === 'left' ? x : align === 'right' ? x - total : x - total / 2;
    parts.forEach(p => {
      c.font = W5.font(p.k === 'n' ? sz : subSz, true);
      const py = y + (p.k === 'sub' ? sz * 0.22 : p.k === 'sup' ? -sz * 0.32 : 0);
      c.lineWidth = 5; c.strokeStyle = 'rgba(11,26,21,0.92)';
      c.strokeText(p.t, cx, py);
      c.fillStyle = col || COL.white;
      c.fillText(p.t, cx, py);
      cx += p.w;
    });
    c.restore();
    return total;
  };

  O3.fxPill = function (c, a, str, x, y, col, size, maxW) {
    if (a <= 0.02) return null;
    let sz = size || 24;
    if (maxW) {
      while (sz > 16 && O3.fxW(c, str, sz) > maxW - 32) sz -= 0.5;
    }
    const w = O3.fxW(c, str, sz) + 32, h = sz + 18;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(11,26,21,0.92)';
    W5.rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fill();
    c.lineWidth = 2; c.strokeStyle = col || COL.yellow; c.stroke();
    c.restore();
    O3.fx(c, str, x, y, col || COL.yellow, sz, 'center', a);
    return { x: x - w / 2, y: y - h / 2, w, h };
  };

  /* ── 傾斜印章與對錯標章 ── */
  O3.stamp = function (c, str, x, y, col, slam, a, size, maxW) {
    if ((a != null && a <= 0.02) || slam <= 0.01) return;
    const e = ease(clamp01(slam));
    const sc = lerp(1.5, 1.0, e);
    const sz = O3.fitSize(c, str, (maxW || 420) - 38, size || 24, 16, false);
    const w = W5.tw(c, str, sz, false) + 36, h = sz + 20;
    c.save();
    c.globalAlpha *= Math.min(1, (a == null ? 1 : a) * clamp01(slam * 2.2));
    c.translate(x, y); c.rotate(-0.05); c.scale(sc, sc);
    c.fillStyle = 'rgba(11,26,21,0.95)';
    W5.rr(c, -w / 2, -h / 2, w, h, 10); c.fill();
    c.lineWidth = 3.2; c.strokeStyle = col || COL.green; c.stroke();
    c.lineWidth = 1.4; W5.rr(c, -w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 7); c.stroke();
    const prev = W5.debug; W5.debug = false;
    W5.label(c, str, 0, 0, col || COL.green, sz, 'center', false);
    W5.debug = prev;
    c.restore();
  };

  O3.okBadge = function (c, x, y, r, ok, k) {
    const kk = k == null ? 1 : clamp01(k);
    if (kk <= 0.02) return;
    const rad = (r || 18) * (0.6 + 0.4 * ease(kk));
    c.save(); c.globalAlpha *= Math.min(1, kk * 1.6);
    c.fillStyle = ok ? COL.green : COL.coral;
    c.beginPath(); c.arc(x, y, rad, 0, TAU); c.fill();
    c.lineWidth = 2.5; c.strokeStyle = O3.INK; c.stroke();
    c.strokeStyle = O3.INK; c.lineWidth = Math.max(3, rad * 0.22);
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath();
    if (ok) {
      c.moveTo(x - rad * 0.42, y + rad * 0.04);
      c.lineTo(x - rad * 0.10, y + rad * 0.36);
      c.lineTo(x + rad * 0.46, y - rad * 0.32);
    } else {
      const d = rad * 0.36;
      c.moveTo(x - d, y - d); c.lineTo(x + d, y + d);
      c.moveTo(x + d, y - d); c.lineTo(x - d, y + d);
    }
    c.stroke();
    c.restore();
  };

  /* ── 原子、葡萄糖六角單體、胺基酸單體、聚合物鏈、交聯橋 ── */
  O3.atom = function (c, x, y, el, r, o) {
    o = o || {};
    const E = O3.EL[el] || O3.EL.C;
    const rad = r || E.r;
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (o.glow) W5.glow(c, x, y, rad * 2.1, o.glow, 0.5);
    const g = c.createRadialGradient(x - rad * 0.34, y - rad * 0.38, rad * 0.08, x, y, rad);
    g.addColorStop(0, 'rgba(255,255,255,0.92)');
    g.addColorStop(0.32, E.col);
    g.addColorStop(1, W5.mix(E.col, E.rim, 0.58));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, rad, 0, TAU); c.fill();
    c.lineWidth = 2; c.strokeStyle = E.rim; c.stroke();
    if (o.label !== false && rad >= 14) {
      const fsz = Math.max(16, Math.round(rad * (el.length > 1 ? 0.78 : 0.9)));
      c.font = W5.font(fsz, true); c.textAlign = 'center'; c.textBaseline = 'middle';
      if (E.txt === '#ffffff') {
        c.lineJoin = 'round'; c.lineWidth = 3.5; c.strokeStyle = 'rgba(11,26,21,0.85)';
        c.strokeText(el, x, y + 0.5);
      }
      c.fillStyle = E.txt; c.fillText(el, x, y + 0.5);
    }
    c.restore();
  };

  O3.bond = function (c, x0, y0, x1, y1, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const order = o.order || 1, lw = o.lw || 5;
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len, gap = o.gap || 6.5;
    c.save(); c.globalAlpha *= Math.min(1, a); c.lineCap = 'round';
    if (o.dash) c.setLineDash(o.dash);
    for (let i = 0; i < order; i++) {
      const off = (i - (order - 1) / 2) * gap;
      c.strokeStyle = 'rgba(11,26,21,0.9)'; c.lineWidth = lw + 3;
      c.beginPath(); c.moveTo(x0 + nx * off, y0 + ny * off); c.lineTo(x1 + nx * off, y1 + ny * off); c.stroke();
      c.strokeStyle = o.col || '#d9e2dd'; c.lineWidth = lw;
      c.beginPath(); c.moveTo(x0 + nx * off, y0 + ny * off); c.lineTo(x1 + nx * off, y1 + ny * off); c.stroke();
    }
    c.restore();
  };

  /* 葡萄糖六角環單體 */
  O3.hexGlucose = function (c, x, y, r, col, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const fill = col || COL.yellow;
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (o.glow) W5.glow(c, x, y, r * 2.1, fill, 0.42);
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = i * Math.PI / 3;
      const px = x + Math.cos(ang) * r, py = y + Math.sin(ang) * r * 0.88;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath();
    const g = c.createLinearGradient(x - r, y - r, x + r, y + r);
    g.addColorStop(0, W5.mix(fill, '#ffffff', 0.35));
    g.addColorStop(0.55, fill);
    g.addColorStop(1, W5.mix(fill, '#0b1a15', 0.42));
    c.fillStyle = g; c.fill();
    c.lineWidth = o.lw || 2.4; c.strokeStyle = o.rim || O3.INK; c.stroke();
    /* 環上氧原子小紅點示意 */
    if (r >= 13 && o.ringO !== false) {
      c.fillStyle = '#ff5d4d';
      c.beginPath(); c.arc(x + Math.cos(-Math.PI / 3) * r, y + Math.sin(-Math.PI / 3) * r * 0.88, Math.max(3, r * 0.2), 0, TAU);
      c.fill();
    }
    c.restore();
  };

  /* 胺基酸彩色圓珠單體 */
  O3.aminoBead = function (c, x, y, r, col, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (o.glow) W5.glow(c, x, y, r * 2.0, col, 0.42);
    W5.ball(c, x, y, r, col);
    c.lineWidth = 2; c.strokeStyle = O3.INK;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    c.restore();
  };

  /* 迴紋針單體（比喻用） */
  O3.paperclip = function (c, x, y, w, h, col, rot, a) {
    if (a != null && a <= 0.02) return;
    c.save();
    if (a != null) c.globalAlpha *= Math.min(1, a);
    c.translate(x, y); if (rot) c.rotate(rot);
    c.lineCap = 'round'; c.lineJoin = 'round';
    const path = () => {
      c.beginPath();
      c.moveTo(-w * 0.3, -h * 0.18);
      c.lineTo(w * 0.36, -h * 0.18);
      c.arc(w * 0.36, 0, h * 0.38, -Math.PI / 2, Math.PI / 2);
      c.lineTo(-w * 0.38, h * 0.38);
      c.arc(-w * 0.38, 0, h * 0.46, Math.PI / 2, -Math.PI / 2);
      c.lineTo(w * 0.24, -h * 0.46);
    };
    c.strokeStyle = O3.INK; c.lineWidth = 6.5; path(); c.stroke();
    c.strokeStyle = col || COL.teal; c.lineWidth = 3.6; path(); c.stroke();
    c.restore();
  };

  /* 柔順高分子長鏈 */
  O3.polymerChain = function (c, pts, col, lw, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.02 || pts.length < 2) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.lineCap = 'round'; c.lineJoin = 'round';
    const drawPts = () => {
      c.beginPath();
      pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y));
    };
    c.strokeStyle = 'rgba(11,26,21,0.88)'; c.lineWidth = (lw || 6) + 3.5; drawPts(); c.stroke();
    c.strokeStyle = col || COL.teal; c.lineWidth = lw || 6; drawPts(); c.stroke();
    if (o.beads) {
      const step = o.beadStep || 4, br = o.beadR || 5.5;
      for (let i = 0; i < pts.length; i += step) {
        W5.ball(c, pts[i].x, pts[i].y, br, col || COL.teal);
      }
    }
    c.restore();
  };

  /* 交聯橋（硼砂搭橋／熱固性立體交聯鍵） */
  O3.crossBridge = function (c, x0, y0, x1, y1, col, k) {
    const kk = k == null ? 1 : clamp01(k);
    if (kk <= 0.02) return;
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    const ex0 = lerp(mx, x0, ease(kk)), ey0 = lerp(my, y0, ease(kk));
    const ex1 = lerp(mx, x1, ease(kk)), ey1 = lerp(my, y1, ease(kk));
    c.save(); c.globalAlpha *= Math.min(1, kk * 1.3);
    c.lineCap = 'round';
    c.strokeStyle = O3.INK; c.lineWidth = 7;
    c.beginPath(); c.moveTo(ex0, ey0); c.lineTo(ex1, ey1); c.stroke();
    c.strokeStyle = '#ffffff'; c.lineWidth = 3.5;
    c.beginPath(); c.moveTo(ex0, ey0); c.lineTo(ex1, ey1); c.stroke();
    W5.glow(c, mx, my, 15, col || COL.coral, 0.55);
    W5.ball(c, mx, my, 6.5, col || COL.coral);
    c.restore();
  };

  /* ── 放大鏡（含虛線引線與外框手把） ── */
  O3.loupe = function (c, cx, cy, r, k, paint, o) {
    o = o || {};
    const kk = k == null ? 1 : clamp01(k);
    if (kk <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, kk);
    if (o.from) {
      c.save();
      c.setLineDash([6, 6]);
      c.strokeStyle = o.leadCol || 'rgba(255,224,102,0.65)';
      c.lineWidth = 2.2;
      const ang = Math.atan2(o.from[1] - cy, o.from[0] - cx);
      c.beginPath();
      c.moveTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
      c.lineTo(o.from[0], o.from[1]);
      c.stroke();
      c.fillStyle = o.leadCol || COL.yellow;
      c.beginPath(); c.arc(o.from[0], o.from[1], 4.5, 0, TAU); c.fill();
      c.restore();
    }
    /* 鏡面底色與裁切繪製 */
    c.fillStyle = o.bg || '#0a1914';
    c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
    c.save();
    c.beginPath(); c.arc(cx, cy, r - 2, 0, TAU); c.clip();
    if (paint) paint(c);
    /* 玻璃微反光 */
    const gl = c.createLinearGradient(cx - r, cy - r, cx + r * 0.4, cy + r * 0.4);
    gl.addColorStop(0, 'rgba(255,255,255,0.10)');
    gl.addColorStop(0.45, 'rgba(255,255,255,0)');
    c.fillStyle = gl; c.fillRect(cx - r, cy - r, r * 2, r * 2);
    c.restore();

    /* 鏡框與木柄 */
    const ha = o.handleAng == null ? 0.78 : o.handleAng;
    if (o.handle !== false) {
      c.save();
      c.lineCap = 'round';
      c.strokeStyle = O3.INK; c.lineWidth = 15;
      c.beginPath(); c.moveTo(cx + Math.cos(ha) * (r + 2), cy + Math.sin(ha) * (r + 2));
      c.lineTo(cx + Math.cos(ha) * (r + 34), cy + Math.sin(ha) * (r + 34)); c.stroke();
      c.strokeStyle = '#c89d66'; c.lineWidth = 10;
      c.beginPath(); c.moveTo(cx + Math.cos(ha) * (r + 2), cy + Math.sin(ha) * (r + 2));
      c.lineTo(cx + Math.cos(ha) * (r + 34), cy + Math.sin(ha) * (r + 34)); c.stroke();
      c.restore();
    }
    c.lineWidth = 6.5; c.strokeStyle = O3.INK;
    c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke();
    c.lineWidth = 3.8; c.strokeStyle = o.rim || COL.yellow;
    c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke();
    c.restore();
  };

  /* ── 實驗室器材：火焰、酒精燈、燈帽、火柴、護目鏡、燒杯、滴管、鑷子、玻棒、布料樣本 ── */
  O3.flame = function (c, x, y, h, t, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.02 || h <= 2) return;
    const w = o.w || h * 0.36;
    const fl = 1 + 0.06 * Math.sin(t * 16 + (o.seed || 0)) + 0.04 * Math.sin(t * 27 + 1.3);
    c.save(); c.globalAlpha *= Math.min(1, a);
    W5.glow(c, x, y - h * 0.42, h * 0.95, o.glowCol || '#ffa640', 0.32);
    const layer = (sc, col) => {
      const hh = h * sc * fl, ww = w * sc;
      const sway = Math.sin(t * 8.5 + sc * 2 + (o.seed || 0)) * ww * 0.15;
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x - ww * 0.65, y);
      c.bezierCurveTo(x - ww * 1.15, y - hh * 0.38, x - ww * 0.36 + sway, y - hh * 0.72, x + sway, y - hh);
      c.bezierCurveTo(x + ww * 0.36 + sway, y - hh * 0.72, x + ww * 1.15, y - hh * 0.38, x + ww * 0.65, y);
      c.quadraticCurveTo(x, y + ww * 0.25, x - ww * 0.65, y);
      c.fill();
    };
    layer(1.0, o.outer || 'rgba(255,128,56,0.92)');
    layer(0.68, o.mid || 'rgba(255,216,88,0.95)');
    layer(0.36, 'rgba(130,210,255,0.88)');
    c.restore();
  };

  O3.lamp = function (c, x, botY, o) {
    o = o || {};
    const s = o.s || 1, a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.translate(x, botY); c.scale(s, s);
    /* 玻璃燈壺 */
    const g = c.createLinearGradient(-42, 0, 42, 0);
    g.addColorStop(0, 'rgba(165,220,238,0.34)');
    g.addColorStop(0.5, 'rgba(225,248,255,0.16)');
    g.addColorStop(1, 'rgba(120,188,212,0.34)');
    c.fillStyle = g; c.strokeStyle = 'rgba(215,242,250,0.85)'; c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(-38, 0);
    c.bezierCurveTo(-52, -10, -48, -44, -18, -56);
    c.lineTo(-14, -68); c.lineTo(14, -68); c.lineTo(18, -56);
    c.bezierCurveTo(48, -44, 52, -10, 38, 0);
    c.closePath(); c.fill(); c.stroke();
    /* 內部酒精液面 */
    c.fillStyle = 'rgba(155,212,255,0.38)';
    c.beginPath();
    c.moveTo(-35, -2);
    c.bezierCurveTo(-44, -10, -42, -26, -30, -34);
    c.lineTo(30, -34);
    c.bezierCurveTo(42, -26, 44, -10, 35, -2);
    c.closePath(); c.fill();
    /* 瓷燈芯座＋棉芯 */
    c.fillStyle = '#9aa7ad'; c.strokeStyle = O3.INK; c.lineWidth = 2;
    W5.rr(c, -13, -78, 26, 12, 3); c.fill(); c.stroke();
    c.fillStyle = o.on ? '#3c3128' : '#efe7d2';
    c.fillRect(-3.5, -90, 7, 13);
    c.restore();
    if (o.on && (o.fk == null || o.fk > 0.02)) {
      const fk = o.fk == null ? 1 : o.fk;
      O3.flame(c, x, botY - 88 * s, (o.fh || 74) * s * fk, o.t || 0, { a, seed: o.seed || 1 });
    }
  };

  O3.lampCap = function (c, x, botY, o) {
    o = o || {};
    const s = o.s || 1, a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.translate(x, botY); c.scale(s, s);
    c.fillStyle = 'rgba(190,228,242,0.24)';
    c.strokeStyle = 'rgba(225,245,252,0.82)'; c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(-19, 0); c.lineTo(-19, -22);
    c.quadraticCurveTo(-19, -40, 0, -40);
    c.quadraticCurveTo(19, -40, 19, -22);
    c.lineTo(19, 0); c.closePath();
    c.fill(); c.stroke();
    c.restore();
  };

  O3.smoke = function (c, x0, y0, t, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const n = o.n || 9, h = o.h || 110, col = o.col || '#b9c4be', sp = o.spread || 22, r0 = o.r || 8;
    c.save();
    for (let i = 0; i < n; i++) {
      const u = ((t * (o.speed || 0.42) + i / n) % 1 + 1) % 1;
      const al = a * Math.sin(u * Math.PI) * 0.55;
      if (al <= 0.01) continue;
      const px = x0 + Math.sin(u * 5.2 + i * 1.9) * sp * u;
      const py = y0 - u * h;
      const pr = r0 * (0.65 + 1.35 * u);
      W5.glow(c, px, py, pr * 1.6, col, al);
    }
    c.restore();
  };

  O3.goggles = function (c, x, y, o) {
    o = o || {};
    const s = o.s || 1, a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return;
    const on = !!o.on;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.translate(x, y); c.scale(s, s);
    c.strokeStyle = on ? COL.yellow : '#9fb0a8'; c.lineWidth = 3.5;
    c.fillStyle = on ? 'rgba(77,210,255,0.34)' : 'rgba(190,225,240,0.18)';
    W5.rr(c, -46, -15, 40, 28, 10); c.fill(); c.stroke();
    W5.rr(c, 6, -15, 40, 28, 10); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-6, -3); c.quadraticCurveTo(0, -10, 6, -3); c.stroke();
    c.restore();
  };

  O3.beaker = function (c, cx, botY, w, h, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const x0 = cx - w / 2, x1 = cx + w / 2, topY = botY - h;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(185,228,242,0.09)';
    W5.rr(c, x0, topY, w, h, 8); c.fill();
    if (o.level && o.level > 0.01) {
      const lh = (h - 6) * clamp01(o.level), ly = botY - 3 - lh;
      c.save();
      W5.rr(c, x0 + 3, topY + 2, w - 6, h - 5, 6); c.clip();
      c.fillStyle = o.liq || 'rgba(85,180,245,0.45)';
      c.beginPath();
      const wob = o.wob || 0, ph = o.phase || 0;
      c.moveTo(x0, ly);
      for (let x = x0; x <= x1; x += 8) {
        c.lineTo(x, ly + Math.sin((x - x0) * 0.08 + ph) * wob);
      }
      c.lineTo(x1, botY); c.lineTo(x0, botY); c.closePath(); c.fill();
      c.strokeStyle = o.meniscus || 'rgba(225,246,255,0.72)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x0 + 3, ly); c.lineTo(x1 - 3, ly); c.stroke();
      c.restore();
    }
    /* 杯壁與刻度（後畫，不壓液體） */
    c.strokeStyle = 'rgba(225,245,255,0.86)'; c.lineWidth = 2.8;
    c.beginPath();
    c.moveTo(x0 - 5, topY); c.lineTo(x0, topY + 5);
    c.lineTo(x0, botY - 7); c.arcTo(x0, botY, x0 + 8, botY, 7);
    c.lineTo(x1 - 8, botY); c.arcTo(x1, botY, x1, botY - 7, 7);
    c.lineTo(x1, topY);
    c.stroke();
    c.strokeStyle = 'rgba(225,245,255,0.42)'; c.lineWidth = 1.6;
    for (let i = 1; i <= 3; i++) {
      const gy = botY - (h * 0.22 * i);
      c.beginPath(); c.moveTo(x1 - 14, gy); c.lineTo(x1 - 4, gy); c.stroke();
    }
    c.fillStyle = 'rgba(255,255,255,0.18)';
    W5.rr(c, x0 + 6, topY + 12, 5, h - 24, 2.5); c.fill();
    c.restore();
  };

  /* 織紋布料樣本 */
  O3.swatch = function (c, cx, cy, w, h, col, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.translate(cx, cy); if (o.rot) c.rotate(o.rot);
    c.fillStyle = col || '#f0ece1';
    W5.rr(c, -w / 2, -h / 2, w, h, o.r || 6); c.fill();
    c.save();
    W5.rr(c, -w / 2, -h / 2, w, h, o.r || 6); c.clip();
    c.strokeStyle = 'rgba(11,26,21,0.14)'; c.lineWidth = 1.2;
    for (let x = -w / 2 + 7; x < w / 2; x += 8) {
      c.beginPath(); c.moveTo(x, -h / 2); c.lineTo(x, h / 2); c.stroke();
    }
    for (let y = -h / 2 + 7; y < h / 2; y += 8) {
      c.beginPath(); c.moveTo(-w / 2, y); c.lineTo(w / 2, y); c.stroke();
    }
    c.restore();
    c.lineWidth = 2; c.strokeStyle = o.rim || 'rgba(11,26,21,0.55)';
    W5.rr(c, -w / 2, -h / 2, w, h, o.r || 6); c.stroke();
    c.restore();
  };

  /* 金屬鑷子（尖端在 tx, ty；往柄端延伸角度 ang） */
  O3.tweezers = function (c, tx, ty, ang, len, gap, a) {
    if (a != null && a <= 0.02) return;
    const L2 = len || 125, gp = gap == null ? 6 : gap;
    c.save();
    if (a != null) c.globalAlpha *= Math.min(1, a);
    c.translate(tx, ty); c.rotate(ang || 0);
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = O3.INK; c.lineWidth = 8.5;
    c.beginPath();
    c.moveTo(0, -gp); c.lineTo(L2, -3);
    c.moveTo(0, gp);  c.lineTo(L2, 3);
    c.stroke();
    c.strokeStyle = '#c4d0d4'; c.lineWidth = 4.6;
    c.beginPath();
    c.moveTo(0, -gp); c.lineTo(L2, -3);
    c.moveTo(0, gp);  c.lineTo(L2, 3);
    c.stroke();
    c.restore();
  };

  /* ── 實驗拉力夾具＋力箭頭（不畫手：夾住材料左右端施力拉開，dir = -1 向左拉 / +1 向右拉） ── */
  O3.pullClamp = function (c, x, y, dir, col, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return;
    const d = dir < 0 ? -1 : 1;
    const h = o.h || 38, len = o.arrowLen || 52;
    c.save();
    c.globalAlpha *= Math.min(1, a);
    /* 夾頭本體夾住端點 x */
    c.fillStyle = '#c8d5d8'; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
    W5.rr(c, d < 0 ? x - 18 : x - 4, y - h / 2, 22, h, 5); c.fill(); c.stroke();
    c.fillStyle = '#526468';
    W5.rr(c, d < 0 ? x - 28 : x + 16, y - 9, 12, 18, 3); c.fill(); c.stroke();
    /* 夾齒防滑紋 */
    c.strokeStyle = 'rgba(11,26,21,0.45)'; c.lineWidth = 1.6;
    [-9, 0, 9].forEach(dy => {
      c.beginPath();
      c.moveTo(x + (d < 0 ? -13 : 1), y + dy);
      c.lineTo(x + (d < 0 ? -3 : 11), y + dy);
      c.stroke();
    });
    /* 深邊力箭頭（比照 organics_1 畫法） */
    const ax0 = x + d * 30, ax1 = ax0 + d * len;
    W5.arrow(c, ax0, y, ax1, y, 'rgba(11,26,21,0.88)', 9, 18);
    W5.arrow(c, ax0, y, ax1, y, col || COL.yellow, 5, 14);
    c.restore();
  };

  /* ── 氣味分子擴散波紋（不畫手：表現燃燒氣味往上飄散至嗅覺檢測區） ── */
  O3.odorWaves = function (c, x0, y0, x1, y1, t, col, a) {
    if (a != null && a <= 0.02) return;
    c.save();
    if (a != null) c.globalAlpha *= Math.min(1, a);
    c.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const p = ((t * 0.65 + i / 3) % 1);
      const al = Math.sin(p * Math.PI) * 0.85;
      const cx = lerp(x0, x1, p) + Math.sin(p * 5 + i) * 8;
      const cy = lerp(y0, y1, p);
      const r = 10 + p * 14;
      c.save();
      c.globalAlpha *= al;
      c.strokeStyle = col || COL.yellow;
      c.lineWidth = 2.6;
      c.beginPath();
      c.arc(cx, cy, r, -Math.PI * 0.78, -Math.PI * 0.18);
      c.stroke();
      c.fillStyle = col || COL.yellow;
      c.beginPath();
      c.arc(cx - 5 + i * 4, cy - r - 3, 2.6, 0, TAU);
      c.fill();
      c.restore();
    }
    c.restore();
  };

  /* ── 俯視矽膠星星模具（由上往下看：清楚呈現凹陷星形模穴、熔融塑膠由中心注入填滿五角、冷卻硬化定型） ── */
  function starPolyPath(c, cx, cy, R, innerRatio) {
    const ir = innerRatio || 0.44;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? R * ir : R;
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath();
  }

  O3.starMouldTop = function (c, cx, cy, size, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return;
    const W2 = size || 172, H2 = W2 * 0.94;
    const pourK = clamp01(o.pourK || 0);
    const coolK = clamp01(o.coolK || 0);
    const popK = clamp01(o.popK || 0);
    const t = o.t || 0;
    const lipR = W2 * 0.355, cavR = W2 * 0.305;

    c.save();
    c.globalAlpha *= Math.min(1, a);

    /* 1. 托盤桌面投影 */
    c.fillStyle = 'rgba(7,16,13,0.48)';
    W5.rr(c, cx - W2 / 2 - 12 + 4, cy - H2 * 0.24 + 6, W2 + 24, H2 * 0.48, 12); c.fill();
    W5.rr(c, cx - W2 / 2 + 4, cy - H2 / 2 + 6, W2, H2, 20); c.fill();

    /* 2. 俯視矽膠烤模左右握耳＋主盤面 */
    const trayGrad = c.createLinearGradient(cx - W2 / 2, cy - H2 / 2, cx + W2 / 2, cy + H2 / 2);
    trayGrad.addColorStop(0, '#f284a6');
    trayGrad.addColorStop(0.55, '#e06389');
    trayGrad.addColorStop(1, '#c2486d');
    c.fillStyle = trayGrad;
    c.strokeStyle = O3.INK;
    c.lineWidth = 2.6;
    W5.rr(c, cx - W2 / 2 - 13, cy - H2 * 0.23, 18, H2 * 0.46, 8); c.fill(); c.stroke();
    W5.rr(c, cx + W2 / 2 - 5,  cy - H2 * 0.23, 18, H2 * 0.46, 8); c.fill(); c.stroke();
    W5.rr(c, cx - W2 / 2, cy - H2 / 2, W2, H2, 20); c.fill(); c.stroke();

    /* 矽膠盤面內緣高光框＋四角定位圓點（強化俯視立體感） */
    c.strokeStyle = 'rgba(255,235,242,0.38)';
    c.lineWidth = 1.8;
    W5.rr(c, cx - W2 / 2 + 6, cy - H2 / 2 + 6, W2 - 12, H2 - 12, 15); c.stroke();
    c.fillStyle = 'rgba(110,28,54,0.32)';
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
      c.beginPath();
      c.arc(cx + sx * (W2 / 2 - 15), cy + sy * (H2 / 2 - 15), 3.2, 0, TAU);
      c.fill();
    });

    /* 3. 凹陷星形模穴（粉紫斜角內壁 lipR ＋ 深色模穴底 cavR） */
    c.fillStyle = '#9e2f52';
    c.strokeStyle = 'rgba(255,225,235,0.5)';
    c.lineWidth = 1.8;
    starPolyPath(c, cx, cy, lipR, 0.46);
    c.fill(); c.stroke();

    c.fillStyle = '#56172c';
    starPolyPath(c, cx, cy, cavR, 0.44);
    c.fill();

    /* 模穴內壁深度陰影與熔融塑膠填充（裁切於星形模穴內） */
    c.save();
    starPolyPath(c, cx, cy, cavR, 0.44);
    c.clip();
    c.strokeStyle = 'rgba(18,6,11,0.68)';
    c.lineWidth = 6;
    starPolyPath(c, cx, cy + 3.5, cavR + 1, 0.44);
    c.stroke();

    /* 4. 熔融塑膠由中心向五個星角擴散填滿並冷卻轉黃定型 */
    if (pourK > 0.02) {
      const fillCol = W5.mix('#bfe9fa', '#ffe066', coolK);
      const fillR = cavR * (0.16 + 0.92 * pourK);
      c.fillStyle = fillCol;
      if (pourK < 0.96) {
        c.beginPath();
        for (let k = 0; k < 24; k++) {
          const th = (k / 24) * TAU;
          const wob = 1 + 0.05 * Math.sin(th * 5 + t * 7) * (1 - pourK);
          const rx = cx + Math.cos(th) * fillR * wob;
          const ry = cy + Math.sin(th) * fillR * wob;
          k ? c.lineTo(rx, ry) : c.moveTo(rx, ry);
        }
        c.closePath(); c.fill();
      } else {
        starPolyPath(c, cx, cy, cavR + 1.5, 0.44);
        c.fill();
      }
      /* 液態同心波紋（注入中） */
      if (pourK < 0.98 && coolK < 0.25) {
        c.strokeStyle = 'rgba(255,255,255,0.65)';
        c.lineWidth = 1.8;
        for (let r = 0; r < 2; r++) {
          const rp = ((t * 1.6 + r * 0.5) % 1) * Math.min(fillR * 0.85, cavR * 0.65);
          c.beginPath(); c.arc(cx, cy, rp, 0, TAU); c.stroke();
        }
      }
      /* 冷卻硬化立體稜線與高光（固態成型感） */
      if (coolK > 0.2) {
        const hk = clamp01((coolK - 0.2) / 0.8);
        c.strokeStyle = `rgba(255,250,210,${0.48 * hk})`;
        c.lineWidth = 1.6;
        for (let i = 0; i < 5; i++) {
          const ang = -Math.PI / 2 + i * (TAU / 5);
          c.beginPath();
          c.moveTo(cx, cy);
          c.lineTo(cx + Math.cos(ang) * cavR * 0.9, cy + Math.sin(ang) * cavR * 0.9);
          c.stroke();
        }
        c.fillStyle = `rgba(255,255,255,${0.42 * hk})`;
        c.beginPath();
        c.ellipse(cx - cavR * 0.16, cy - cavR * 0.18, cavR * 0.28, cavR * 0.1, -0.55, 0, TAU);
        c.fill();
      }
    }
    c.restore(); /* 結束星形模穴 clip */

    /* 星形模穴外緣清晰描線 */
    c.strokeStyle = O3.INK;
    c.lineWidth = 2.3;
    starPolyPath(c, cx, cy, cavR, 0.44);
    c.stroke();

    /* 5. 冷卻降溫藍色虛線冰環提示 */
    if (coolK > 0.05 && coolK < 0.92) {
      const ca = Math.sin(clamp01((coolK - 0.05) / 0.87) * Math.PI) * 0.8;
      c.save();
      c.globalAlpha *= ca;
      c.strokeStyle = '#7ce4ff';
      c.lineWidth = 2.4;
      c.setLineDash([6, 6]);
      c.beginPath(); c.arc(cx, cy, lipR + 7, 0, TAU); c.stroke();
      c.restore();
    }

    /* 6. 定型完成閃亮星芒提示（星星穩穩成型於俯視模穴內，不偏移壓框） */
    if (popK > 0.05) {
      c.save();
      c.globalAlpha *= popK;
      c.strokeStyle = '#fff6b3';
      c.lineWidth = 2.2;
      [[cx + lipR * 0.78, cy - lipR * 0.72, 7], [cx - lipR * 0.80, cy + lipR * 0.58, 5.5]].forEach(([sx, sy, sr]) => {
        c.beginPath();
        c.moveTo(sx - sr, sy); c.lineTo(sx + sr, sy);
        c.moveTo(sx, sy - sr); c.lineTo(sx, sy + sr);
        c.stroke();
      });
      c.restore();
    }

    /* 7. 由左上方俯視傾注的導流嘴與熔融塑膠液柱（注入階段顯示） */
    if (o.pouring) {
      c.save();
      const sx0 = cx - W2 * 0.48, sy0 = cy - H2 * 0.46;
      const sx1 = cx - 10, sy1 = cy - 10;
      c.strokeStyle = 'rgba(195,238,255,0.92)';
      c.lineWidth = 10; c.lineCap = 'round';
      c.beginPath(); c.moveTo(sx1, sy1); c.lineTo(cx, cy); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.85)';
      c.lineWidth = 3.5;
      c.beginPath(); c.moveTo(sx1 + 1, sy1 + 1); c.lineTo(cx, cy); c.stroke();

      const ang = Math.atan2(sy1 - sy0, sx1 - sx0);
      c.translate(sx1, sy1); c.rotate(ang);
      c.fillStyle = '#cfd8dc'; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(-56, -17); c.lineTo(-14, -12); c.lineTo(4, -5);
      c.lineTo(4, 5); c.lineTo(-14, 12); c.lineTo(-56, 17);
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(190,236,252,0.85)';
      c.beginPath();
      c.moveTo(-50, -10); c.lineTo(-12, -7); c.lineTo(2, -3);
      c.lineTo(2, 3); c.lineTo(-12, 7); c.lineTo(-50, 10);
      c.closePath(); c.fill();
      c.restore();
    }

    c.restore();
  };

  /* ── 玻璃棒與沿玻棒倒液體（AGENTS 3.2 化學實驗操作畫法：順時針傾倒、尖脣貼玻棒 P、水平液面面積守恆、順玻棒引流） ── */
  O3.glassRod = function (c, x0, y0, x1, y1, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a); c.lineCap = 'round';
    c.strokeStyle = 'rgba(11,26,21,0.75)'; c.lineWidth = 8.5;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = 'rgba(215,240,252,0.92)'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(x0 - 1.2, y0); c.lineTo(x1 - 1.2, y1); c.stroke();
    c.restore();
  };

  function polyAreaBelow(pts, Y) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], ia = a.y >= Y, ib = b.y >= Y;
      if (ia) out.push(a);
      if (ia !== ib) {
        const k = (Y - a.y) / (b.y - a.y);
        out.push({ x: a.x + (b.x - a.x) * k, y: Y });
      }
    }
    let s = 0;
    for (let i = 0; i < out.length; i++) {
      const a = out[i], b = out[(i + 1) % out.length];
      s += a.x * b.y - b.x * a.y;
    }
    return Math.abs(s) / 2;
  }
  function rot2(x, y, a) {
    const cs = Math.cos(a), sn = Math.sin(a);
    return { x: x * cs - y * sn, y: x * sn + y * cs };
  }
  function vesselLevel(shape, a, area) {
    const pts = shape.map(p => rot2(p[0], p[1], a));
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i].y < lo) lo = pts[i].y;
      if (pts[i].y > hi) hi = pts[i].y;
    }
    if (area <= 0.5) return hi;
    for (let it = 0; it < 26; it++) {
      const mid = (lo + hi) / 2;
      if (polyAreaBelow(pts, mid) > area) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }
  function vesselTiltFor(shape, lip, area) {
    const reachesLip = th => {
      const q = rot2(lip[0], lip[1], th);
      return vesselLevel(shape, th, area) <= q.y + 0.5;
    };
    if (reachesLip(0.18)) return 0.18;
    let lo = 0.18, hi = 1.76;
    if (!reachesLip(hi)) return hi;
    for (let it = 0; it < 22; it++) {
      const mid = (lo + hi) / 2;
      if (reachesLip(mid)) hi = mid; else lo = mid;
    }
    return hi;
  }
  function chordAtY(pts, Y) {
    const xs = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a.y <= Y && b.y > Y) || (b.y <= Y && a.y > Y)) {
        xs.push(a.x + (b.x - a.x) * ((Y - a.y) / (b.y - a.y)));
      }
    }
    if (xs.length < 2) return null;
    xs.sort((p, q) => p - q);
    return [xs[0], xs[xs.length - 1]];
  }

  O3.pourAlongRod = function (c, o) {
    const alpha = o.a == null ? 1 : o.a;
    if (alpha <= 0.02) return null;
    const rod = o.rod;
    const uLip = o.uLip == null ? 0.18 : o.uLip;
    const P = { x: lerp(rod.tx, rod.bx, uLip), y: lerp(rod.ty, rod.by, uLip) };
    const isBeaker = o.kind !== 'tube';
    const R = o.R || (isBeaker ? 30 : 15);
    const H = o.H || (isBeaker ? 86 : 140);
    const ri = R - 2.2;

    const shape = [];
    let outerLip, innerLip;
    if (isBeaker) {
      const rb = ri * 0.92;
      shape.push([-ri, 2], [ri + 4, 0], [ri, 10], [rb, H - 5], [rb - 4, H - 2], [-(rb - 4), H - 2], [-rb, H - 5]);
      outerLip = [R + 5, -1];
      innerLip = [ri + 3, 0.5];
    } else {
      shape.push([-ri, 2], [ri, 2], [ri, H - R]);
      for (let k = 1; k <= 7; k++) {
        const th = (k / 8) * Math.PI;
        shape.push([Math.cos(th) * ri, H - R + Math.sin(th) * ri]);
      }
      shape.push([-ri, H - R]);
      outerLip = [R + 1, 0];
      innerLip = [ri, 2];
    }

    const fullPts = shape.map(p => ({ x: p[0], y: p[1] }));
    const fullArea = polyAreaBelow(fullPts, -1e9);
    const f0 = o.fill0 == null ? 0.52 : o.fill0;
    const f1 = o.fill1 == null ? 0.0 : o.fill1;
    const pourP = clamp01(o.pourP == null ? 0 : o.pourP);
    const appP = clamp01(o.approachP == null ? 1 : o.approachP);
    const curFill = lerp(f0, f1, pourP);
    const area = Math.max(0, curFill * fullArea);

    const rawStart = vesselTiltFor(shape, innerLip, f0 * fullArea) + 0.015;
    const startTilt = isBeaker ? rawStart : Math.max(1.71, rawStart);
    const pourTilt = isBeaker
      ? (area > 1 ? vesselTiltFor(shape, innerLip, area) + 0.022 : 1.72)
      : lerp(1.71, 1.92, ease(pourP));
    const targetAng = pourP > 0 ? Math.max(startTilt, pourTilt) : lerp(o.from ? (o.from.ang || 0.15) : 0.35, startTilt, ease(appP));

    const lipRot = rot2(outerLip[0], outerLip[1], targetAng);
    const anchorX = P.x - lipRot.x, anchorY = P.y - lipRot.y;
    const ox = o.from && appP < 1 ? lerp(o.from.x, anchorX, ease(appP)) : anchorX;
    const oy = o.from && appP < 1 ? lerp(o.from.y, anchorY, ease(appP)) - Math.sin(appP * Math.PI) * 20 : anchorY;

    c.save();
    c.globalAlpha *= Math.min(1, alpha);

    /* 1. 玻璃棒斜靠於接收燒杯內 */
    O3.glassRod(c, rod.tx, rod.ty, rod.bx, rod.by, { a: 1 });

    /* 2. 液流緊貼玻璃棒表面順流而下（不懸空拋射） */
    const flowing = appP >= 0.96 && pourP > 0.01 && pourP < 0.985;
    if (flowing && o.surfY != null) {
      const uEnd = clamp01((o.surfY - rod.ty) / (rod.by - rod.ty));
      const endPt = { x: lerp(rod.tx, rod.bx, uEnd), y: lerp(rod.ty, rod.by, uEnd) };
      const rdx = rod.bx - rod.tx, rdy = rod.by - rod.ty, rlen = Math.hypot(rdx, rdy) || 1;
      const nx = (-rdy / rlen) * -2.6, ny = (rdx / rlen) * -2.6;
      c.save();
      c.strokeStyle = o.colTop || o.col || 'rgba(130,225,255,0.92)';
      c.lineWidth = 4.6; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(P.x + nx, P.y + ny + 1);
      c.lineTo(endPt.x + nx, endPt.y + ny);
      c.stroke();
      const tt = o.t || 0;
      c.fillStyle = 'rgba(235,252,255,0.92)';
      for (let i = 0; i < 5; i++) {
        const u = (tt * 1.65 + i / 5) % 1;
        c.beginPath();
        c.arc(lerp(P.x + nx, endPt.x + nx, u), lerp(P.y + ny + 1, endPt.y + ny, u), 2.1, 0, TAU);
        c.fill();
      }
      c.restore();
    }

    /* 3. 傾斜容器背底 */
    const outerPath = () => {
      c.beginPath();
      if (isBeaker) {
        const rb = R * 0.92;
        c.moveTo(-R, 0);
        c.lineTo(-rb, H - 6);
        c.quadraticCurveTo(-rb, H, -(rb - 6), H);
        c.lineTo(rb - 6, H);
        c.quadraticCurveTo(rb, H, rb, H - 6);
        c.lineTo(R, 10);
        c.lineTo(R + 6, -1);
      } else {
        c.moveTo(-R, 0);
        c.lineTo(-R, H - R);
        c.arc(0, H - R, R, Math.PI, 0, true);
        c.lineTo(R, 0);
      }
    };

    c.save();
    c.translate(ox, oy); c.rotate(targetAng);
    c.fillStyle = 'rgba(185,228,244,0.12)';
    outerPath(); c.closePath(); c.fill();
    c.restore();

    /* 4. 永遠水平的液面＋面積守恆立體橢圓液面 */
    const wPts = shape.map(p => {
      const q = rot2(p[0], p[1], targetAng);
      return { x: ox + q.x, y: oy + q.y };
    });
    if (area > 2) {
      const lvRel = vesselLevel(shape, targetAng, area);
      const surfWorldY = oy + lvRel;
      c.save();
      c.beginPath();
      wPts.forEach((p, idx) => idx ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y));
      c.closePath(); c.clip();

      const lg = c.createLinearGradient(0, surfWorldY, 0, surfWorldY + R * 2.2);
      lg.addColorStop(0, o.colTop || o.col || 'rgba(130,225,255,0.86)');
      lg.addColorStop(1, o.col || 'rgba(77,195,245,0.80)');
      c.fillStyle = lg;
      c.fillRect(ox - H - 40, surfWorldY, (H + 40) * 2, H * 2);

      const ch = chordAtY(wPts, surfWorldY + 0.8);
      if (ch) {
        const midX = (ch[0] + ch[1]) / 2, rx = Math.max(2, (ch[1] - ch[0]) / 2);
        const ry = Math.min(6.5, rx * 0.16);
        c.fillStyle = o.meniscusCol || 'rgba(220,248,255,0.62)';
        c.beginPath(); c.ellipse(midX, surfWorldY + 0.8, rx, ry, 0, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(240,253,255,0.88)'; c.lineWidth = 1.6;
        c.beginPath(); c.ellipse(midX, surfWorldY + 0.8, rx, ry, 0, 0, TAU); c.stroke();
      } else {
        c.fillStyle = 'rgba(240,253,255,0.82)';
        c.fillRect(ox - H - 40, surfWorldY, (H + 40) * 2, 2);
      }
      c.restore();
    }

    /* 5. 容器玻璃外框與立體杯口環 */
    c.save();
    c.translate(ox, oy); c.rotate(targetAng);
    c.strokeStyle = 'rgba(225,246,255,0.90)';
    c.lineWidth = 2.6; c.lineJoin = 'round'; c.lineCap = 'round';
    outerPath(); c.stroke();
    c.strokeStyle = 'rgba(225,248,255,0.82)';
    c.lineWidth = 2.1;
    c.beginPath();
    c.ellipse(isBeaker ? 2 : 0, 0, isBeaker ? R + 2 : R, isBeaker ? R * 0.21 : R * 0.24, 0, 0, TAU);
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.24)';
    W5.rr(c, -R + 4, 12, 3.2, H - (isBeaker ? 24 : R + 16), 1.6); c.fill();
    c.restore();

    c.restore();
    return { P, ox, oy, ang: targetAng };
  };

  /* ── [slime] 半透明史萊姆凝膠（organics_3_slime 用；pts 為封閉多邊形頂點，以中點二次曲線圓滑化）
     o: { a, lw, bubbles:n, seed, shine(相位), hls:[{x,y,rx,ry,rot,a}] 自訂高光（給了就不畫預設高光） } ── */
  O3.slimeGoo = function (c, pts, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.02 || !pts || pts.length < 3) return;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    pts.forEach(p => { if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x; if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y; });
    const w = Math.max(2, x1 - x0), h = Math.max(2, y1 - y0);
    const n = pts.length;
    const path = () => {
      c.beginPath();
      const pl = pts[n - 1], p0 = pts[0];
      c.moveTo((pl.x + p0.x) / 2, (pl.y + p0.y) / 2);
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        c.quadraticCurveTo(p.x, p.y, (p.x + q.x) / 2, (p.y + q.y) / 2);
      }
      c.closePath();
    };
    c.save(); c.globalAlpha *= Math.min(1, a);
    const g = c.createRadialGradient(x0 + w * 0.38, y0 + h * 0.3, 2, x0 + w * 0.5, y0 + h * 0.5, Math.max(w, h) * 0.72);
    g.addColorStop(0, 'rgba(206,255,236,0.74)');
    g.addColorStop(0.5, 'rgba(118,232,200,0.60)');
    g.addColorStop(1, 'rgba(46,176,168,0.80)');
    c.fillStyle = g; path(); c.fill();
    c.save(); path(); c.clip();
    c.lineWidth = Math.min(14, Math.max(4, Math.min(w, h) * 0.32));
    c.strokeStyle = 'rgba(22,120,112,0.30)'; path(); c.stroke();
    const nb = o.bubbles || 0, sd = o.seed || 0;
    c.strokeStyle = 'rgba(255,255,255,0.42)'; c.lineWidth = 1.2;
    for (let i = 0; i < nb; i++) {
      const bx = x0 + w * (0.15 + 0.7 * hash(sd + i * 3.1)), by = y0 + h * (0.2 + 0.65 * hash(sd + i * 5.7));
      const br = 1.6 + 2.6 * hash(sd + i * 9.3);
      c.beginPath(); c.arc(bx, by, br, 0, TAU); c.stroke();
    }
    const hls = o.hls || [
      { x: x0 + w * (0.32 + 0.06 * Math.sin(o.shine || 0)), y: y0 + h * 0.24, rx: Math.max(3, w * 0.17), ry: Math.max(2, h * 0.07), rot: -0.35, a: 0.6 },
      { x: x0 + w * 0.62, y: y0 + h * 0.2, rx: Math.max(1.6, w * 0.035), ry: Math.max(1.6, w * 0.035), rot: 0, a: 0.75 }
    ];
    hls.forEach(hl => {
      c.fillStyle = 'rgba(255,255,255,' + (hl.a == null ? 0.6 : hl.a) + ')';
      c.beginPath(); c.ellipse(hl.x, hl.y, Math.max(0.5, hl.rx), Math.max(0.5, hl.ry), hl.rot || 0, 0, TAU); c.fill();
    });
    c.restore();
    c.lineWidth = o.lw || 2.4; c.strokeStyle = 'rgba(18,96,90,0.95)'; c.lineJoin = 'round';
    path(); c.stroke();
    c.restore();
  };

  /* ── [slime] 速度錶（半圓錶面：綠→黃→紅；k=0 最慢、1 最快；label 在錶下方 ≥22px） ── */
  O3.slimeSpeedDial = function (c, x, y, r, k, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a); c.lineCap = 'butt';
    c.fillStyle = 'rgba(11,26,21,0.88)';
    c.beginPath(); c.arc(x, y, r + 8, Math.PI, TAU); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 2; c.stroke();
    [[0, 0.45, COL.green], [0.45, 0.72, COL.yellow], [0.72, 1, COL.red]].forEach(([s0, s1, col]) => {
      c.strokeStyle = col; c.lineWidth = 7;
      c.beginPath(); c.arc(x, y, r - 4, Math.PI + s0 * Math.PI, Math.PI + s1 * Math.PI); c.stroke();
    });
    c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 1.6;
    for (let i = 0; i <= 8; i++) {
      const an = Math.PI + (i / 8) * Math.PI;
      c.beginPath();
      c.moveTo(x + Math.cos(an) * (r - 14), y + Math.sin(an) * (r - 14));
      c.lineTo(x + Math.cos(an) * (r - 9), y + Math.sin(an) * (r - 9)); c.stroke();
    }
    const an = Math.PI + clamp01(k) * Math.PI;
    c.lineCap = 'round';
    c.strokeStyle = O3.INK; c.lineWidth = 6;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an) * (r - 6), y + Math.sin(an) * (r - 6)); c.stroke();
    c.strokeStyle = o.col || COL.white; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an) * (r - 6), y + Math.sin(an) * (r - 6)); c.stroke();
    W5.ball(c, x, y, 6, o.col || COL.white);
    c.restore();
    if (o.label) O3.T(c, a, o.label, x, y + 24, o.col || COL.white, 22, 'center', false);
  };


  /* ── [thermo] 熔融／固化塑膠團（organics_3_thermo 用；路徑畫法同 slimeGoo：封閉多邊形以中點二次曲線圓滑化）
     o: { a, solid(0 透明熔融 → 1 不透明固體), meltCol, solidCol（#hex）, wrinkle(0..1 皺褶線), ripple(相位), rippleK,
          shine(0..1 高光位置), seed, lw } ── */
  O3.thermoMelt = function (c, pts, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.02 || !pts || pts.length < 3) return;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    pts.forEach(p => { if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x; if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y; });
    const w = Math.max(2, x1 - x0), h = Math.max(2, y1 - y0);
    const n = pts.length, sk = clamp01(o.solid || 0);
    const path = () => {
      c.beginPath();
      const pl = pts[n - 1], p0 = pts[0];
      c.moveTo((pl.x + p0.x) / 2, (pl.y + p0.y) / 2);
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        c.quadraticCurveTo(p.x, p.y, (p.x + q.x) / 2, (p.y + q.y) / 2);
      }
      c.closePath();
    };
    const base = O3.mixHex(o.meltCol || '#cdeefa', o.solidCol || '#eef3f2', sk);
    const lite = O3.mixHex(base, '#ffffff', 0.55);
    const deep = O3.mixHex(base, '#3d6f80', 0.35);
    const al = lerp(0.40, 0.97, sk);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const g = c.createLinearGradient(x0, y0, x0 + w * 0.3, y1);
    g.addColorStop(0, W5.rgba(lite, Math.min(1, al + 0.15)));
    g.addColorStop(0.55, W5.rgba(base, al));
    g.addColorStop(1, W5.rgba(deep, Math.min(1, al + 0.12)));
    c.fillStyle = g; path(); c.fill();
    c.save(); path(); c.clip();
    /* 內緣厚度暗邊 */
    c.lineWidth = Math.min(10, Math.max(3, Math.min(w, h) * 0.3));
    c.strokeStyle = W5.rgba(deep, 0.28 + 0.2 * sk); path(); c.stroke();
    /* 皺褶線（固態保鮮膜） */
    const wr = clamp01(o.wrinkle || 0), sd = o.seed || 0;
    if (wr > 0.02) {
      c.strokeStyle = 'rgba(255,255,255,' + (0.6 * wr).toFixed(3) + ')'; c.lineWidth = 1.4;
      for (let i = 0; i < 6; i++) {
        const bx = x0 + w * (0.12 + 0.76 * hash(sd + i * 4.3)), by = y0 + h * (0.25 + 0.6 * hash(sd + i * 7.9));
        const len = 10 + 16 * hash(sd + i * 2.2), an = -0.9 + 1.8 * hash(sd + i * 5.1);
        c.beginPath(); c.moveTo(bx, by);
        c.quadraticCurveTo(bx + Math.cos(an) * len * 0.5 + 4, by + Math.sin(an) * len * 0.5 - 5, bx + Math.cos(an) * len, by + Math.sin(an) * len);
        c.stroke();
      }
    }
    /* 漣漪（熔融液面） */
    const rk = clamp01(o.rippleK || 0);
    if (rk > 0.02) {
      const cxp = x0 + w * 0.5, cyp = y0 + h * 0.55, ph = o.ripple || 0;
      c.lineWidth = 1.5;
      for (let k = 0; k < 3; k++) {
        const f = ((ph * 0.45 + k / 3) % 1 + 1) % 1;
        c.strokeStyle = 'rgba(255,255,255,' + (0.55 * rk * Math.sin(f * Math.PI)).toFixed(3) + ')';
        c.beginPath(); c.ellipse(cxp, cyp, Math.max(1, w * 0.48 * f), Math.max(1, h * 0.42 * f), 0, 0, TAU); c.stroke();
      }
    }
    /* 流動高光 */
    const sh = o.shine == null ? 0.3 : o.shine;
    c.fillStyle = 'rgba(255,255,255,' + (0.62 - 0.2 * sk).toFixed(3) + ')';
    c.beginPath(); c.ellipse(x0 + w * (0.15 + 0.6 * sh), y0 + Math.min(h * 0.28, 7), Math.max(3, w * 0.13), Math.max(1.4, Math.min(h * 0.12, 4)), -0.12, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.8)';
    c.beginPath(); c.arc(x0 + w * (0.22 + 0.6 * sh) + w * 0.14, y0 + Math.min(h * 0.3, 7), Math.max(1.4, Math.min(3, h * 0.1)), 0, TAU); c.fill();
    c.restore();
    c.lineWidth = o.lw || 2.2; c.lineJoin = 'round';
    c.strokeStyle = W5.rgba(O3.mixHex('#f2fcff', '#6b5a1c', sk * 0.7), 0.9);
    path(); c.stroke();
    c.restore();
  };

  /* ── [thermo] 熱浪上升波紋（x0～x1 區間、從 yBot 往上升 h；k 為強度 0..1，t 為時間） ── */
  O3.thermoHeatWaves = function (c, x0, x1, yBot, h, t, k, o) {
    o = o || {};
    if (k <= 0.02) return;
    const n = o.n || 7, col = o.col || '#ffaa78';
    c.save(); c.lineCap = 'round'; c.lineWidth = o.lw || 2.4;
    for (let j = 0; j < n; j++) {
      const x = x0 + (x1 - x0) * (j + 0.5) / n + (hash(j * 3.7) - 0.5) * 18;
      const p = ((t * 0.55 + hash(j * 7.3)) % 1 + 1) % 1;
      const yc = yBot - p * h, len = 26 + 14 * hash(j * 1.9);
      c.strokeStyle = W5.rgba(col, (0.6 * k * Math.sin(p * Math.PI)).toFixed(3));
      c.beginPath();
      for (let q = 0; q <= 8; q++) {
        const yy = yc + len / 2 - q * len / 8;
        const xx = x + (3 + 3 * k) * Math.sin(yy * 0.14 + t * 4 + j);
        q ? c.lineTo(xx, yy) : c.moveTo(xx, yy);
      }
      c.stroke();
    }
    c.restore();
  };

  /* ── [thermo] 直立玻璃溫度計（k=0..1 液柱高度；hot=0..1 液柱由橘紅轉亮紅；o.marks=[k...] 畫刻度強調線） ── */
  O3.thermoThermometer = function (c, x, yTop, yBot, k, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const tw = o.w || 18, br = tw * 0.95;
    const yb = yBot - br, top = yTop + tw / 2, kk = clamp01(k);
    const liq = O3.mixHex('#ff8f5a', '#ff3d3d', clamp01(o.hot == null ? kk : o.hot));
    c.save(); c.globalAlpha *= Math.min(1, a);
    W5.glow(c, x, yb, br * 2.2, liq, 0.18 + 0.25 * kk);
    /* 玻璃管 */
    c.fillStyle = 'rgba(220,240,248,0.16)'; c.strokeStyle = 'rgba(225,246,255,0.85)'; c.lineWidth = 2.4;
    W5.rr(c, x - tw / 2, yTop, tw, yb - yTop, tw / 2); c.fill(); c.stroke();
    c.beginPath(); c.arc(x, yb, br, 0, TAU); c.fill(); c.stroke();
    /* 刻度 */
    c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 1.5;
    for (let i = 0; i <= 10; i++) {
      const yy = lerp(yb - br - 6, top + 4, i / 10);
      c.beginPath(); c.moveTo(x + tw / 2 + 3, yy); c.lineTo(x + tw / 2 + (i % 5 ? 9 : 15), yy); c.stroke();
    }
    (o.marks || []).forEach(m => {
      const yy = lerp(yb - br - 6, top + 4, m);
      c.strokeStyle = COL.yellow; c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(x - tw / 2 - 6, yy); c.lineTo(x + tw / 2 + 18, yy); c.stroke();
    });
    /* 液柱與液泡 */
    const yl = lerp(yb - br - 6, top + 4, kk);
    c.fillStyle = liq;
    W5.rr(c, x - tw * 0.22, yl, tw * 0.44, yb - yl, tw * 0.2); c.fill();
    c.beginPath(); c.arc(x, yb, br - 4, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.55)';
    c.beginPath(); c.ellipse(x - br * 0.35, yb - br * 0.35, br * 0.25, br * 0.15, -0.6, 0, TAU); c.fill();
    c.fillRect(x - tw * 0.36, yTop + 8, 2.4, yb - yTop - br - 8);
    c.restore();
  };


  /* ── [burnfib] 白瓷承接小盤（側視；rimY 為盤口橢圓中心 y，盤底剛好落在 rimY + w*0.1 + 4） ── */
  O3.burnfibDish = function (c, cx, rimY, w, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const rx = w / 2, ry = Math.max(4, w * 0.075), depth = w * 0.1;
    c.save(); c.globalAlpha *= Math.min(1, a);
    /* 桌面陰影 */
    c.fillStyle = 'rgba(11,26,21,0.45)';
    c.beginPath(); c.ellipse(cx, rimY + depth + 4, rx * 0.8, 4.5, 0, 0, TAU); c.fill();
    /* 圈足 */
    c.fillStyle = '#c9d1cd'; c.strokeStyle = 'rgba(11,26,21,0.7)'; c.lineWidth = 1.6;
    W5.rr(c, cx - rx * 0.42, rimY + depth - 1, rx * 0.84, 5, 2); c.fill(); c.stroke();
    /* 盤身外側 */
    const g = c.createLinearGradient(cx - rx, 0, cx + rx, 0);
    g.addColorStop(0, '#b9c3bf'); g.addColorStop(0.35, '#f4f6f3'); g.addColorStop(1, '#a9b4af');
    c.fillStyle = g;
    c.beginPath(); c.ellipse(cx, rimY, rx, depth, 0, 0, Math.PI); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = 1.8; c.stroke();
    /* 盤內面 */
    const gi = c.createRadialGradient(cx, rimY + ry * 0.3, 2, cx, rimY, rx);
    gi.addColorStop(0, '#e9eeeb'); gi.addColorStop(0.75, '#d3dbd7'); gi.addColorStop(1, '#aeb9b4');
    c.fillStyle = gi;
    c.beginPath(); c.ellipse(cx, rimY, rx, ry, 0, 0, TAU); c.fill();
    c.strokeStyle = '#f7f9f7'; c.lineWidth = 2.2; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.55)';
    c.beginPath(); c.ellipse(cx - rx * 0.45, rimY + depth * 0.45, rx * 0.16, 2.2, -0.08, 0, TAU); c.fill();
    c.restore();
  };

  /* ── [burnfib] 火柴（頭端在 hx,hy；木柄沿 ang 方向延伸 len；fk 0..1 火焰大小；burnt 0..1 頭端燒黑） ── */
  O3.burnfibMatch = function (c, hx, hy, ang, len, t, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const fk = clamp01(o.fk || 0), burnt = clamp01(o.burnt || 0);
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.lineCap = 'round';
    const ex = hx + Math.cos(ang) * len, ey = hy + Math.sin(ang) * len;
    c.strokeStyle = O3.INK; c.lineWidth = 7.5;
    c.beginPath(); c.moveTo(hx, hy); c.lineTo(ex, ey); c.stroke();
    c.strokeStyle = '#e2c08a'; c.lineWidth = 4.2;
    c.beginPath(); c.moveTo(hx, hy); c.lineTo(ex, ey); c.stroke();
    c.fillStyle = O3.mixHex('#d8483a', '#2a211c', burnt); c.strokeStyle = O3.INK; c.lineWidth = 1.8;
    c.beginPath(); c.ellipse(hx, hy, 6.5, 5, ang, 0, TAU); c.fill(); c.stroke();
    c.restore();
    if (fk > 0.02) O3.flame(c, hx, hy + 2, 26 * fk, t, { a, seed: 7, w: 9 * fk + 2 });
  };



  /* ── [natural] 水分子 H₂O（V 形：O 珊瑚紅＋兩個 H 米白；ang＝兩個 H 所朝的方向；r＝O 半徑） ── */
  O3.naturalWater = function (c, x, y, r, ang, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const hr = r * 0.62, d = r * 1.02;
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (o.glow) W5.glow(c, x, y, r * 2.6, o.glow, 0.5);
    [-0.91, 0.91].forEach(da => {
      const hx = x + Math.cos(ang + da) * d, hy = y + Math.sin(ang + da) * d;
      W5.ball(c, hx, hy, hr, '#f6f3ea');
      c.lineWidth = 1.3; c.strokeStyle = '#6d7a74';
      c.beginPath(); c.arc(hx, hy, hr, 0, TAU); c.stroke();
    });
    W5.ball(c, x, y, r, '#ff5d4d');
    c.lineWidth = 1.5; c.strokeStyle = '#5a1612';
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    c.restore();
  };

  /* ── [natural] 氫氧根離子 OH⁻（O 珊瑚紅＋一個 H；旁邊帶「−」電荷小圓章；淡紫光暈代表鹼） ── */
  O3.naturalHydroxide = function (c, x, y, r, ang, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    W5.glow(c, x, y, r * 2.8, o.glow || '#b69cff', o.glowA == null ? 0.45 : o.glowA);
    const hx = x + Math.cos(ang) * r * 1.05, hy = y + Math.sin(ang) * r * 1.05, hr = r * 0.62;
    W5.ball(c, hx, hy, hr, '#f6f3ea');
    c.lineWidth = 1.3; c.strokeStyle = '#6d7a74';
    c.beginPath(); c.arc(hx, hy, hr, 0, TAU); c.stroke();
    W5.ball(c, x, y, r, '#ff5d4d');
    c.lineWidth = 1.5; c.strokeStyle = '#5a1612';
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    /* 負電荷章 */
    const ba = ang + Math.PI * 0.72, bx = x + Math.cos(ba) * r * 1.2, by = y + Math.sin(ba) * r * 1.2, br = Math.max(4, r * 0.52);
    c.fillStyle = '#0b1a15'; c.strokeStyle = o.glow || '#b69cff'; c.lineWidth = 1.6;
    c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = '#f6f3ea'; c.lineWidth = Math.max(1.6, br * 0.38); c.lineCap = 'round';
    c.beginPath(); c.moveTo(bx - br * 0.5, by); c.lineTo(bx + br * 0.5, by); c.stroke();
    c.restore();
  };

  /* ── [natural] 吸引力虛線（分子間吸引示意；由 x0,y0 往 x1,y1 長出，k 0..1；虛線隨 t 流動） ── */
  O3.naturalAttract = function (c, x0, y0, x1, y1, k, t, o) {
    o = o || {};
    const kk = clamp01(k);
    if (kk <= 0.02) return;
    const ex = lerp(x0, x1, ease(kk)), ey = lerp(y0, y1, ease(kk));
    c.save(); c.globalAlpha *= Math.min(1, kk * 1.5) * (o.a == null ? 1 : o.a);
    c.lineCap = 'round';
    c.setLineDash([4, 4]); c.lineDashOffset = -((t || 0) * 16 % 8);
    c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = (o.lw || 2.4) + 2.4;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(ex, ey); c.stroke();
    c.strokeStyle = o.col || COL.yellow; c.lineWidth = o.lw || 2.4;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(ex, ey); c.stroke();
    c.restore();
  };

  /* ── [natural] 玻璃滴管（尖端在 x,y 朝下；o.sq 0..1 橡皮頭擠壓；o.fill 0..1 管內液量；o.liq 液色） ── */
  O3.naturalDropper = function (c, x, y, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const sq = clamp01(o.sq || 0), fl = clamp01(o.fill == null ? 0.5 : o.fill);
    const tubeTop = y - 112, neckY = y - 30;
    const glass = () => {
      c.beginPath();
      c.moveTo(x - 2.2, y); c.lineTo(x - 7.5, neckY); c.lineTo(x - 7.5, tubeTop);
      c.lineTo(x + 7.5, tubeTop); c.lineTo(x + 7.5, neckY); c.lineTo(x + 2.2, y); c.closePath();
    };
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(200,235,248,0.16)'; glass(); c.fill();
    if (fl > 0.01) {
      c.save(); glass(); c.clip();
      const ly = lerp(y, tubeTop, fl);
      c.fillStyle = o.liq || 'rgba(90,190,245,0.75)';
      c.fillRect(x - 9, ly, 18, y - ly + 1);
      c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(x - 7.5, ly, 15, 1.6);
      c.restore();
    }
    c.lineWidth = 2.2; c.strokeStyle = 'rgba(225,246,255,0.88)'; c.lineJoin = 'round'; glass(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.42)'; c.fillRect(x - 5, tubeTop + 6, 2.2, neckY - tubeTop - 10);
    /* 橡皮頭（擠壓時變扁變寬） */
    const bw = 13 * (1 + 0.28 * sq), bh = 26 * (1 - 0.3 * sq), by = tubeTop - 6 - bh;
    c.fillStyle = '#7a2a24'; W5.rr(c, x - 10, tubeTop - 8, 20, 10, 3); c.fill();
    const g = c.createLinearGradient(x - bw, 0, x + bw, 0);
    g.addColorStop(0, '#a8352c'); g.addColorStop(0.4, '#e25c4e'); g.addColorStop(1, '#8a2a22');
    c.fillStyle = g; c.strokeStyle = '#4a1410'; c.lineWidth = 1.8;
    c.beginPath(); c.ellipse(x, by + bh * 0.55, bw, bh * 0.62, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.beginPath(); c.ellipse(x - bw * 0.4, by + bh * 0.4, bw * 0.22, bh * 0.25, -0.3, 0, TAU); c.fill();
    c.restore();
  };

  /* ── [manmade] 迷你燃燒小劇場（organics_3_manmade 第 4 步用；畫法逐項比照 organics_3_burnfib 第 4 步 miniScene：
     小燈芯火焰＋白瓷小盤＋鑷子夾布 → 棉／嫘縈燒得快、灰片飄落；羊毛捲縮成黑褐脆球；合成纖維熔化滴落成硬黑球）
     kind：'cotton' | 'rayon' | 'wool' | 'poly'；lt＝本輪經過秒數（0..4 一輪）；盒內原始座標 268×116，以 sc 縮放
     o: { a, idle(true＝只畫燈與盤、布料靜置不點火) } ── */
  (function () {
    const MB_CLOTH = { cotton: '#f2efe6', rayon: '#d6e9f7', wool: '#e3cfa9', poly: '#6faee0' };
    const MB_PAL = {
      cotton: { outer: 'rgba(255,168,40,0.9)', mid: 'rgba(255,226,110,0.95)', core: 'rgba(255,250,214,0.95)', glow: '#ffc04a' },
      wool:   { outer: 'rgba(238,108,40,0.9)', mid: 'rgba(255,186,80,0.92)', core: 'rgba(255,232,168,0.9)', glow: '#ff8a3a' },
      poly:   { outer: 'rgba(230,92,34,0.9)', mid: 'rgba(255,162,58,0.92)', core: 'rgba(255,214,140,0.88)', glow: '#ff7a30' }
    };
    function tongue(c, x, y, h, w, t, seed, pal, a) {
      if (a <= 0.02 || h < 2) return;
      const fl = 1 + 0.09 * Math.sin(t * 17 + seed) + 0.05 * Math.sin(t * 29 + seed * 2);
      c.save(); c.globalAlpha *= Math.min(1, a);
      W5.glow(c, x, y - h * 0.4, h * 0.95, pal.glow, 0.34);
      [[1, pal.outer], [0.64, pal.mid], [0.3, pal.core]].forEach(([sc, col]) => {
        const hh = h * sc * fl, ww = w * sc;
        const sway = Math.sin(t * 9 + seed + sc * 3) * ww * 0.4;
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(x - ww * 0.65, y);
        c.bezierCurveTo(x - ww * 1.15, y - hh * 0.38, x - ww * 0.36 + sway, y - hh * 0.72, x + sway * 1.4, y - hh);
        c.bezierCurveTo(x + ww * 0.36 + sway, y - hh * 0.72, x + ww * 1.15, y - hh * 0.38, x + ww * 0.65, y);
        c.quadraticCurveTo(x, y + ww * 0.3, x - ww * 0.65, y);
        c.fill();
      });
      c.restore();
    }
    function charBall(c, x, y, r, seed) {
      c.save(); c.translate(x, y);
      c.beginPath();
      for (let i = 0; i <= 14; i++) {
        const an = i / 14 * TAU, rr = r * (0.86 + 0.16 * hash(seed + i % 14 * 1.7));
        i ? c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : c.moveTo(Math.cos(an) * rr, Math.sin(an) * rr);
      }
      c.closePath();
      const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#6b4a34'); g.addColorStop(0.55, '#3a2a20'); g.addColorStop(1, '#1f1611');
      c.fillStyle = g; c.fill();
      c.lineWidth = 1.4; c.strokeStyle = '#140f0c'; c.stroke();
      c.restore();
    }
    function meltBlob(c, x, y, rx, ry, solid, t) {
      const pts = [];
      for (let i = 0; i < 12; i++) {
        const an = i / 12 * TAU;
        const sag = Math.sin(an) > 0 ? 1 + 0.18 * Math.sin(an) : 1;
        pts.push({ x: x + Math.cos(an) * rx * (1 + 0.04 * Math.sin(t * 5 + i)), y: y + Math.sin(an) * ry * sag });
      }
      O3.thermoMelt(c, pts, { solid, meltCol: '#f2b45a', solidCol: '#22282c', shine: 0.25 + 0.1 * Math.sin(t * 2), lw: 1.6 });
    }
    function hardBead(c, x, y, rx, ry, glint, hot) {
      c.save();
      if (hot > 0.02) W5.glow(c, x, y, rx * 2.4, '#ff8a3a', 0.5 * hot);
      const g = c.createRadialGradient(x - rx * 0.35, y - ry * 0.45, 0.5, x, y, Math.max(rx, ry));
      g.addColorStop(0, O3.mixHex('#5a646a', '#ffcf7a', hot)); g.addColorStop(0.45, O3.mixHex('#22282c', '#f08a3a', hot)); g.addColorStop(1, O3.mixHex('#12171a', '#b4521e', hot));
      c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill();
      c.lineWidth = 1.4; c.strokeStyle = 'rgba(11,26,21,0.9)'; c.stroke();
      c.fillStyle = 'rgba(255,255,255,' + (0.55 + 0.35 * (glint || 0)).toFixed(3) + ')';
      c.beginPath(); c.ellipse(x - rx * 0.32, y - ry * 0.42, rx * 0.3, ry * 0.18, -0.4, 0, TAU); c.fill();
      c.restore();
    }
    function sootSmoke(c, x0, y0, t, a, o) {
      if (a <= 0.02) return;
      const n = o.n || 9, h = o.h || 130, sp = o.spread || 26, r0 = o.r || 10;
      c.save();
      for (let i = 0; i < n; i++) {
        const p = ((t * 0.42 + i / n) % 1 + 1) % 1;
        const al = a * Math.sin(p * Math.PI);
        if (al <= 0.02) continue;
        const px = x0 + Math.sin(p * 4.6 + i * 1.9) * sp * p + 10 * p, py = y0 - p * h;
        const pr = r0 * (0.6 + 1.5 * p);
        const g = c.createRadialGradient(px - pr * 0.3, py - pr * 0.3, pr * 0.1, px, py, pr);
        g.addColorStop(0, 'rgba(78,78,80,' + (0.85 * al).toFixed(3) + ')');
        g.addColorStop(0.7, 'rgba(38,38,40,' + (0.8 * al).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(38,38,40,0)');
        c.fillStyle = g; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill();
      }
      c.restore();
    }
    /* 布條（局部座標：原點＝鑷子夾持點；往左延伸 len；燃燒前緣在 fx） */
    function fabric(c, hx, hy, st) {
      const kind = st.kind === 'rayon' ? 'cotton' : st.kind, len = st.len, H = st.h, t = st.t;
      const fx = -len + st.b;
      const half = x => {
        let hh = H / 2;
        const d = Math.max(0, x - fx);
        if (kind === 'wool') hh *= 1 - 0.55 * st.curl * Math.exp(-d / (H * 0.55));
        if (kind === 'poly') hh *= 1 - 0.32 * st.shrink * Math.exp(-d / (H * 0.65));
        return hh;
      };
      const jag = (y, i) => {
        if (kind === 'cotton') return (hash(i * 7.13 + 3) - 0.5) * 7 + 1.2 * Math.sin(t * 13 + i);
        if (kind === 'wool') return 2.5 * Math.sin(i * 1.7);
        return -3 * Math.cos(y / (H * 0.5) * 1.4);
      };
      const path = () => {
        c.beginPath();
        c.moveTo(8, -half(8));
        for (let x = 2; x > fx; x -= 6) c.lineTo(x, -half(x));
        const hf = half(fx), n = Math.max(3, Math.round(hf * 2 / 4));
        for (let i = 0; i <= n; i++) { const y = -hf + i * (2 * hf / n); c.lineTo(fx + jag(y, i), y); }
        for (let x = fx + 4; x < 8; x += 6) c.lineTo(x, half(x));
        c.lineTo(8, half(8));
        c.closePath();
      };
      c.save(); c.translate(hx, hy);
      c.save(); c.translate(3, 5); c.fillStyle = 'rgba(11,26,21,0.35)'; path(); c.fill(); c.restore();
      const base = MB_CLOTH[st.kind];
      const g = c.createLinearGradient(0, -H / 2, 0, H / 2);
      g.addColorStop(0, O3.mixHex(base, '#ffffff', 0.25)); g.addColorStop(0.6, base); g.addColorStop(1, O3.mixHex(base, '#0b1a15', 0.22));
      c.fillStyle = g; path(); c.fill();
      c.save(); path(); c.clip();
      c.strokeStyle = 'rgba(11,26,21,0.14)'; c.lineWidth = 1.1;
      for (let x = 4; x > fx - 4; x -= 7) { c.beginPath(); c.moveTo(x, -H / 2); c.lineTo(x, H / 2); c.stroke(); }
      for (let y = -H / 2 + 5; y < H / 2; y += 7) { c.beginPath(); c.moveTo(fx - 4, y); c.lineTo(8, y); c.stroke(); }
      if (st.b > 0.5 || st.flame > 0.02) {
        const cw = kind === 'cotton' ? 16 : kind === 'wool' ? 22 : 14;
        const cg = c.createLinearGradient(fx - 4, 0, fx + cw + 20, 0);
        if (kind === 'poly') {
          cg.addColorStop(0, 'rgba(40,58,74,0.85)'); cg.addColorStop(0.45, 'rgba(70,96,120,0.45)'); cg.addColorStop(1, 'rgba(70,96,120,0)');
        } else {
          cg.addColorStop(0, 'rgba(26,20,16,0.98)'); cg.addColorStop(0.4, 'rgba(70,46,26,0.75)'); cg.addColorStop(1, 'rgba(120,80,40,0)');
        }
        c.fillStyle = cg; c.fillRect(fx - 6, -H, cw + 30, H * 2);
      }
      if (kind === 'poly' && st.shrink > 0.05) {
        c.strokeStyle = 'rgba(20,50,80,' + (0.5 * st.shrink).toFixed(3) + ')'; c.lineWidth = 1.6;
        for (let i = 0; i < 5; i++) {
          const xx = fx + 6 + i * 6;
          c.beginPath(); c.moveTo(xx, -H / 2); c.quadraticCurveTo(xx + 3, 0, xx, H / 2); c.stroke();
        }
      }
      c.restore();
      c.lineWidth = 1.8; c.strokeStyle = 'rgba(11,26,21,0.55)'; path(); c.stroke();
      const glowK = kind === 'cotton' ? Math.max(st.flame, st.ember) : kind === 'wool' ? st.flame * 0.6 : 0;
      if (glowK > 0.02) {
        const hf = half(fx), n = Math.max(3, Math.round(hf * 2 / 4));
        for (let i = 0; i <= n; i++) {
          const y = -hf + i * (2 * hf / n);
          const tw = 0.55 + 0.45 * Math.sin(t * 7 + i * 2.3);
          W5.glow(c, fx + jag(y, i) + 1, y, 6, '#ff6a2a', 0.55 * glowK * tw);
          c.fillStyle = 'rgba(255,' + Math.round(120 + 90 * tw) + ',60,' + (0.85 * glowK * tw).toFixed(3) + ')';
          c.beginPath(); c.arc(fx + jag(y, i) + 1, y, 1.8, 0, TAU); c.fill();
        }
      }
      if (kind === 'wool' && st.curl > 0.02) {
        const cr = 4 + 13 * st.curl * (st.h / 40), hf = half(fx);
        c.strokeStyle = '#3a2a20'; c.lineWidth = 3; c.lineCap = 'round';
        [-1, 1].forEach(sg => {
          c.beginPath();
          c.arc(fx + 10, sg * (hf - 1), 4 + 3 * st.curl, sg < 0 ? Math.PI * 0.15 : -Math.PI * 1.15, sg < 0 ? Math.PI * 1.15 : -Math.PI * 0.15, sg > 0);
          c.stroke();
        });
        charBall(c, fx - cr * 0.25, 1, cr, 3);
      }
      if (kind === 'poly' && st.bead && st.bead.r > 0.5) {
        const bd = st.bead, r = bd.r, bx = fx - r * 0.3, by = 4 + r * 0.25;
        if (bd.solid < 0.95) W5.glow(c, bx, by, r * 2.6, '#ff8a3a', 0.45 * (1 - bd.solid));
        meltBlob(c, bx, by, r, r * 1.05, bd.solid, t);
      }
      c.restore();
    }

    O3.manmadeMiniBurn = function (c, kind, lt, t, bx, by, sc, o) {
      o = o || {};
      const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
      const fam = kind === 'rayon' ? 'cotton' : kind;
      const idle = !!o.idle;
      if (idle) lt = 0;
      c.save(); c.globalAlpha *= Math.min(1, a);
      c.translate(bx, by); c.scale(sc || 1, sc || 1);
      const fade = idle ? 1 : ease(seg(lt, 0, 0.25)) * (1 - ease(seg(lt, 3.6, 3.95)));
      c.fillStyle = '#9aa7ad'; W5.rr(c, 30, 100, 26, 12, 3); c.fill();
      c.fillStyle = '#3c3128'; c.fillRect(40, 92, 6, 9);
      O3.flame(c, 43, 94, 46, t, { seed: 2 });
      O3.burnfibDish(c, 160, 96, 110);
      O3.withA(c, fade, () => {
        const len = 110, H = 26, hy = 62;
        let hx, b = 0, st;
        if (idle) {
          hx = 46 + len - 6 + 40;
          st = { kind, len, h: H, b: 0, curl: 0, shrink: 0, t, bead: null, flame: 0, ember: 0 };
        } else if (fam === 'cotton') {
          hx = 46 + len - 6; b = 92 * seg(lt, 0.3, 2.5);
          st = { kind, len, h: H, b, curl: 0, shrink: 0, t, bead: null,
            flame: seg(lt, 0.25, 0.4) * (1 - seg(lt, 2.3, 2.6)), ember: seg(lt, 2.2, 2.5) * (1 - seg(lt, 3.0, 3.6)) };
          for (let i = 0; i < 10; i++) {
            const ts = 0.6 + i * 0.19; if (lt < ts) continue;
            const dt = lt - ts, x0 = hx - len + 92 * seg(ts, 0.3, 2.5);
            const y = Math.min(96, hy + 8 + 30 * dt + 90 * dt * dt);
            c.fillStyle = y >= 96 ? '#8f9490' : '#c3c8c4';
            c.fillRect(Math.max(112, Math.min(204, x0 + 6 * Math.sin(dt * 6 + i))), y - 2, 4, 3);
          }
        } else if (fam === 'wool') {
          hx = 46 + len - 6 + 40 * ease(seg(lt, 1.7, 2.2)); b = 16 * ease(seg(lt, 0.3, 1.9));
          st = { kind, len, h: H, b, curl: ease(seg(lt, 0.3, 2.0)), shrink: 0, t, bead: null,
            flame: seg(lt, 0.3, 0.5) * (1 - seg(lt, 2.0, 2.4)), ember: 0 };
        } else {
          hx = 46 + len - 6 - 10 + 56 * ease(seg(lt, 1.2, 1.6)); b = 10 * ease(seg(lt, 0, 0.5)) + 14 * seg(lt, 0.6, 2.8);
          const dropT = 2.2;
          const r = lt < dropT ? lerp(0, 8, ease(seg(lt, 0.6, 1.9))) : lerp(3, 6, ease(seg(lt, dropT, 2.6)));
          st = { kind, len, h: H, b, curl: 0, shrink: clamp01(lt / 0.5), t,
            bead: { r, solid: seg(lt, 2.7, 3.3) }, flame: seg(lt, 0.6, 0.8) * (1 - seg(lt, 2.6, 2.9)), ember: 0 };
          const fx = hx - len + b;
          if (lt > 1.9 && lt < dropT) {
            const k = seg(lt, 1.9, dropT);
            c.strokeStyle = 'rgba(242,180,90,0.85)'; c.lineWidth = 2;
            c.beginPath(); c.moveTo(fx - 2, hy + 6); c.lineTo(fx - 2, hy + 8 + 16 * k); c.stroke();
            meltBlob(c, fx - 2, hy + 10 + 16 * k, 5, 6.5, 0, t);
          } else if (lt >= dropT) {
            const xd = (46 + len - 6 - 10 + 56) - len + 10 + 14 * seg(dropT, 0.6, 2.8) - 2;
            const dt = lt - dropT, y = Math.min(95, hy + 26 + 0.5 * 1500 * dt * dt);
            if (y >= 95) hardBead(c, xd, 93, 6, 3.8, 0.4, 1 - seg(lt, dropT + 0.3, dropT + 1.1));
            else meltBlob(c, xd, y, 5, 6.5, 0, t);
          }
        }
        if (!idle) {
          const smA = fam === 'poly' ? st.flame : fam === 'wool' ? seg(lt, 0.4, 0.6) * (1 - seg(lt, 3.2, 3.6)) : st.flame * 0.8;
          const fx = hx - len + st.b;
          if (smA > 0.02 && fam === 'poly') sootSmoke(c, fx, hy - 10, t, smA, { n: 7, h: 64, spread: 10, r: 6 });
          else if (smA > 0.02) O3.smoke(c, fx, hy - 10, t, { a: smA * 0.55, col: fam === 'wool' ? '#a39a8e' : '#cfd6d2', h: 60, spread: 10, r: 4, n: 7 });
        }
        fabric(c, hx, hy, st);
        O3.tweezers(c, hx - 10, hy, -0.42, 90, 3, 1);
        const fx = hx - len + st.b;
        if (st.flame > 0.02) {
          if (fam === 'cotton') {
            tongue(c, fx, hy + 4, 34, 11, t, 1, MB_PAL.cotton, st.flame);
            tongue(c, fx + 9, hy - 6, 28, 9, t, 3, MB_PAL.cotton, st.flame);
          } else tongue(c, fx - 2, hy - 4, 16, 6, t, 4, MB_PAL[fam], st.flame);
        }
      });
      c.restore();
    };
  })();


  /* ── [codes] 警示毒氣小粒子（圓形粒子＋深色三角警示＋驚嘆號；col 需為 #rrggbb） ── */
  O3.codesToxicPuff = function (c, x, y, r, col, a) {
    if (a != null && a <= 0.02) return;
    const cc = col || '#c6e84a';
    c.save(); if (a != null) c.globalAlpha *= Math.min(1, a);
    W5.glow(c, x, y, r * 2.3, cc, 0.32);
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.85)');
    g.addColorStop(0.35, cc);
    g.addColorStop(1, W5.mix(cc, '#0b1a15', 0.45));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    const s = r * 0.66;
    c.fillStyle = 'rgba(11,26,21,0.88)';
    c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.98, y + s * 0.7); c.lineTo(x - s * 0.98, y + s * 0.7); c.closePath(); c.fill();
    c.fillStyle = cc;
    c.fillRect(x - r * 0.08, y - s * 0.42, r * 0.16, s * 0.66);
    c.beginPath(); c.arc(x, y + s * 0.43, r * 0.09, 0, TAU); c.fill();
    c.restore();
  };

  /* ── [codes] 發泡塑膠（保麗龍）蜂窩氣泡結構：k=0..1 塌縮程度（各泡錯開塌陷、下垂、壁面起皺）；
     畫在 (cx,cy) 半徑 r 的範圍內（通常放在 O3.loupe 的 paint 裡）；o.toxic=true 時塌縮的泡冒出警示毒粒子 ── */
  O3.codesFoamCells = function (c, cx, cy, r, k, t, o) {
    o = o || {};
    const R = o.cell || 17, kk = clamp01(k);
    c.save();
    c.fillStyle = O3.mixHex('#efede4', '#d4c9b0', kk);
    c.fillRect(cx - r, cy - r, r * 2, r * 2);
    const dx = R * 1.78, dy = R * 1.55;
    const nr = Math.ceil(r / dy) + 1, nc = Math.ceil(r / dx) + 1;
    const puffs = [];
    let idx = 0;
    for (let row = -nr; row <= nr; row++) {
      for (let col = -nc; col <= nc; col++, idx++) {
        const px = cx + col * dx + (row & 1 ? dx / 2 : 0) + (hash(idx * 1.37 + 3) - 0.5) * 5;
        const py = cy + row * dy + (hash(idx * 2.11 + 9) - 0.5) * 4;
        if (Math.hypot(px - cx, py - cy) > r + R) continue;
        const d = 0.5 * hash(idx * 2.7 + 5);
        const ki = ease(clamp01((kk - d) / 0.5));
        const br = 1 + 0.04 * Math.sin(t * 2.4 + idx * 1.3) * (1 - ki);
        const sc = (0.88 - 0.56 * ki) * br, sq = 1 - 0.5 * ki;
        c.beginPath();
        for (let i = 0; i < 6; i++) {
          const an = i * Math.PI / 3 + Math.PI / 6;
          const rad = R * sc * (1 + 0.14 * (hash(idx * 7 + i) - 0.5)) + ki * 2.4 * Math.sin(t * 3 + i * 2 + idx);
          const vx = px + Math.cos(an) * rad, vy = py + Math.sin(an) * rad * sq + ki * 5;
          i ? c.lineTo(vx, vy) : c.moveTo(vx, vy);
        }
        c.closePath();
        const g = c.createRadialGradient(px - R * 0.3, py - R * 0.3, 1, px, py, R);
        g.addColorStop(0, 'rgba(255,255,255,' + (0.75 - 0.4 * ki).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(150,178,196,' + (0.55 - 0.2 * ki).toFixed(3) + ')');
        c.fillStyle = g; c.fill();
        c.lineWidth = 1.6 + 1.8 * ki; c.strokeStyle = 'rgba(120,112,96,' + (0.55 + 0.3 * ki).toFixed(3) + ')'; c.stroke();
        if (o.toxic && ki > 0.15) puffs.push({ x: px, y: py, i: idx, k: ki });
      }
    }
    puffs.forEach(p => {
      const f = ((t * 0.5 + hash(p.i * 3.3)) % 1 + 1) % 1;
      O3.codesToxicPuff(c, p.x + Math.sin(f * 6 + p.i) * 5, p.y - f * 46, 7, o.toxicCol || '#f472b6', p.k * Math.sin(f * Math.PI));
    });
    c.restore();
  };

  /* ── [codes] 紗線捲軸（側視：左右兩片圓盤緣＋中間纏紗；wound=0..1 纏紗厚度；ph＝轉動相位，斜紋會隨之流動） ── */
  O3.codesSpool = function (c, x, y, R, wound, ph, col, a) {
    if (a != null && a <= 0.02) return;
    const hw = R * 0.95, core = R * 0.28, rw = lerp(core + 2, R * 0.86, clamp01(wound));
    c.save(); if (a != null) c.globalAlpha *= Math.min(1, a);
    /* 軸心 */
    c.fillStyle = '#c9b48a'; c.strokeStyle = O3.INK; c.lineWidth = 2;
    W5.rr(c, x - hw, y - core, hw * 2, core * 2, 3); c.fill(); c.stroke();
    /* 纏紗 */
    const g = c.createLinearGradient(0, y - rw, 0, y + rw);
    g.addColorStop(0, O3.mixHex(col, '#ffffff', 0.45)); g.addColorStop(0.45, col); g.addColorStop(1, O3.mixHex(col, '#0b1a15', 0.4));
    c.fillStyle = g;
    W5.rr(c, x - hw + 4, y - rw, hw * 2 - 8, rw * 2, Math.min(8, rw)); c.fill();
    c.save();
    W5.rr(c, x - hw + 4, y - rw, hw * 2 - 8, rw * 2, Math.min(8, rw)); c.clip();
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.4;
    const off = ((ph * 9) % 10 + 10) % 10;
    for (let k = -rw * 2 - 10; k < hw * 2 + rw * 2; k += 10) {
      c.beginPath(); c.moveTo(x - hw + k + off, y - rw); c.lineTo(x - hw + k + off - rw * 0.9, y + rw); c.stroke();
    }
    c.restore();
    /* 兩片圓盤緣 */
    [-1, 1].forEach(sd => {
      const fx = x + sd * hw;
      const fg = c.createLinearGradient(fx - 6, 0, fx + 6, 0);
      fg.addColorStop(0, '#6f8086'); fg.addColorStop(0.5, '#c9d5d8'); fg.addColorStop(1, '#5d6c71');
      c.fillStyle = fg; c.strokeStyle = O3.INK; c.lineWidth = 2;
      W5.rr(c, fx - 5, y - R, 10, R * 2, 4); c.fill(); c.stroke();
    });
    c.restore();
  };

  /* ── [codes] 電熱板（側視；heat=0..1 加熱強度：線圈由暗紅轉亮橘並發光閃爍；旋鈕指示隨 heat 轉動） ── */
  O3.codesHotplate = function (c, cx, y, w, heat, t, a) {
    if (a != null && a <= 0.02) return;
    const hk = clamp01(heat), x0 = cx - w / 2;
    c.save(); if (a != null) c.globalAlpha *= Math.min(1, a);
    const g = c.createLinearGradient(0, y, 0, y + 18);
    g.addColorStop(0, '#5d6f74'); g.addColorStop(1, '#2c393c');
    c.fillStyle = g; c.strokeStyle = O3.INK; c.lineWidth = 2;
    W5.rr(c, x0, y, w, 18, 5); c.fill(); c.stroke();
    c.fillStyle = 'rgba(246,243,234,0.25)'; c.fillRect(x0 + 6, y + 2, w - 12, 1.6);
    const fl = 0.85 + 0.15 * Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1);
    const coil = O3.mixHex('#5a3a30', '#ff6a2a', hk * fl);
    if (hk > 0.05) for (let i = 0; i < 5; i++) W5.glow(c, x0 + w * (0.14 + 0.18 * i), y + 3, 34, '#ff6a2a', 0.22 * hk * fl);
    c.strokeStyle = coil; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath();
    for (let xx = x0 + 14; xx <= x0 + w - 14; xx += 4) {
      const yy = y + 5 + 2.2 * Math.sin((xx - x0) * 0.55);
      xx === x0 + 14 ? c.moveTo(xx, yy) : c.lineTo(xx, yy);
    }
    c.stroke();
    /* 旋鈕 */
    const kx = x0 + w - 22, ky = y + 11;
    c.fillStyle = '#1d2729'; c.beginPath(); c.arc(kx, ky, 6.5, 0, TAU); c.fill();
    const an = -Math.PI * 0.75 + Math.PI * 1.5 * hk;
    c.strokeStyle = hk > 0.05 ? '#ff8a50' : '#c9d5d8'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(kx, ky); c.lineTo(kx + Math.cos(an) * 5.5, ky + Math.sin(an) * 5.5); c.stroke();
    c.restore();
  };

  /* ── [codes] 透明 PET 寶特瓶（中心 x,y；len 長度；rot 旋轉角，瓶蓋朝 +x 方向；o.capCol 瓶蓋色） ── */
  O3.codesPetBottle = function (c, x, y, len, rot, a, o) {
    o = o || {};
    if (a != null && a <= 0.02) return;
    const d = len * 0.36, hl = len / 2;
    c.save(); if (a != null) c.globalAlpha *= Math.min(1, a);
    c.translate(x, y); c.rotate(rot || 0);
    const body = () => {
      c.beginPath();
      c.moveTo(-hl + 6, -d / 2);
      c.lineTo(hl * 0.2, -d / 2);
      c.bezierCurveTo(hl * 0.48, -d / 2, hl * 0.52, -d * 0.2, hl * 0.72, -d * 0.2);
      c.lineTo(hl * 0.86, -d * 0.2); c.lineTo(hl * 0.86, d * 0.2); c.lineTo(hl * 0.72, d * 0.2);
      c.bezierCurveTo(hl * 0.52, d * 0.2, hl * 0.48, d / 2, hl * 0.2, d / 2);
      c.lineTo(-hl + 6, d / 2);
      c.quadraticCurveTo(-hl - 2, d / 2, -hl, 0);
      c.quadraticCurveTo(-hl - 2, -d / 2, -hl + 6, -d / 2);
      c.closePath();
    };
    const g = c.createLinearGradient(0, -d / 2, 0, d / 2);
    g.addColorStop(0, 'rgba(225,246,255,0.62)'); g.addColorStop(0.35, 'rgba(140,210,240,0.30)'); g.addColorStop(1, 'rgba(90,170,215,0.48)');
    c.fillStyle = g; body(); c.fill();
    c.strokeStyle = 'rgba(225,246,255,0.9)'; c.lineWidth = 2; c.stroke();
    /* 瓶身環紋＋高光 */
    c.strokeStyle = 'rgba(225,246,255,0.45)'; c.lineWidth = 1.4;
    [-0.45, -0.15].forEach(f => { c.beginPath(); c.moveTo(hl * f, -d / 2 + 2); c.lineTo(hl * f, d / 2 - 2); c.stroke(); });
    c.fillStyle = 'rgba(255,255,255,0.55)'; W5.rr(c, -hl + 10, -d * 0.36, hl * 1.0, 3, 1.5); c.fill();
    /* 瓶蓋 */
    c.fillStyle = o.capCol || '#33cc99'; c.strokeStyle = O3.INK; c.lineWidth = 1.8;
    W5.rr(c, hl * 0.86, -d * 0.26, hl * 0.16, d * 0.52, 2); c.fill(); c.stroke();
    c.restore();
  };



  /* 會「變形」的布塊：格子數固定（依 ref=[原寬,原高] 決定），拉長時格子被拉成長方形、縮水時被壓扁，不會多出新格子 */
  O3.swatchRef = function (c, cx, cy, w, h, col, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const ref = o.ref || [w, h];
    const nx = Math.max(2, Math.round(ref[0] / 8)), ny = Math.max(2, Math.round(ref[1] / 8));
    const sx = w / nx, sy = h / ny;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.translate(cx, cy); if (o.rot) c.rotate(o.rot);
    c.fillStyle = col || '#f0ece1';
    W5.rr(c, -w / 2, -h / 2, w, h, o.r || 6); c.fill();
    c.save();
    W5.rr(c, -w / 2, -h / 2, w, h, o.r || 6); c.clip();
    c.strokeStyle = 'rgba(11,26,21,0.14)'; c.lineWidth = 1.2;
    for (let i = 0; i < nx; i++) {
      c.beginPath(); c.moveTo(-w / 2 + sx * (i + 1), -h / 2); c.lineTo(-w / 2 + sx * (i + 1), h / 2); c.stroke();
    }
    for (let j = 0; j < ny; j++) {
      c.beginPath(); c.moveTo(-w / 2, -h / 2 + sy * (j + 1)); c.lineTo(w / 2, -h / 2 + sy * (j + 1)); c.stroke();
    }
    c.restore();
    c.lineWidth = 2; c.strokeStyle = o.rim || 'rgba(11,26,21,0.55)';
    W5.rr(c, -w / 2, -h / 2, w, h, o.r || 6); c.stroke();
    c.restore();
  };

})(window);
