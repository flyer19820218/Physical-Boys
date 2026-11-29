/* ==================================================================
   organics_2_common_1128_v1.js ｜ 常見有機物（烴、醇、酸、酯）：共用畫法庫（window.O2）
   依賴：work_5_kit_1103_v1.js（W5）。畫布一律 960×540 邏輯座標；頂端 0～31 px 留給進度條。
   完全遵守 AGENTS.md（V6）規範：
     - 禁止純黑 #000（深色一律 #0b1a15 / #0d201a / #1a252c）
     - 原子色與 organics_1 全站一致：C 深灰藍、H 米白、O 珊瑚紅、Cl 黃綠、Mg 銀灰、S 亮黃
     - 電學語意色（2.2.1 & 第六定律之二）：電子／負電 #4dd2ff、正電 #ff8040；電路一律畫由負極出發的電子流
     - 手部動作（3.2）：一律貼 assets/hands/hands_1128_v1/ 透明 PNG 並對齊 anchors.json
     - 固定寬度容器內文字一律先量寬度自動縮放（fitText），不壓線、不出界
   ================================================================== */
(function (root) {
  'use strict';
  if (typeof W5 === 'undefined') return;

  const COL = W5.COL, TAU = Math.PI * 2;
  const clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp, seg = W5.seg, hash = W5.hash;
  const L = (zh, en) => (typeof root.tr === 'function' ? root.tr(zh, en) : zh);

  const O2 = root.O2 = {
    KEY_Y: 58,
    BOT_Y: 502,
    INK: '#0b1a15',
    SOOT: '#23201d',
    ELEC: '#4dd2ff',
    POS: '#ff8040',
    CUR: '#ff4d4d',
    L,
    EL: {
      C:  { col: '#7d8f9c', rim: '#1a252c', r: 24, txt: '#ffffff' },
      H:  { col: '#f6f3ea', rim: '#6d7a74', r: 16, txt: '#0d201a' },
      O:  { col: '#ff5d4d', rim: '#5a1612', r: 22, txt: '#ffffff' },
      Cl: { col: '#c8e04a', rim: '#3a4a10', r: 25, txt: '#0d201a' },
      Mg: { col: '#b8c7d0', rim: '#2b3b44', r: 24, txt: '#0d201a' },
      S:  { col: '#ffe066', rim: '#5c4d10', r: 25, txt: '#0d201a' }
    }
  };

  /* ── 時間輔助 ── */
  O2.fin = (s, step, t0, dur) => s.n < step ? 0 : s.n > step ? 1 : ease(seg(s.u, t0, t0 + (dur || 0.45)));
  O2.fout = (s, step, t0, dur) => s.n < step ? 1 : s.n > step ? 0 : 1 - ease(seg(s.u, t0, t0 + (dur || 0.4)));
  O2.withA = function (c, a, fn) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore();
  };

  /* ── fitText：固定寬度內自動縮字（AGENTS 1.1） ── */
  O2.fitSize = function (c, str, maxW, size, floor, mono) {
    let sz = size || 22;
    const fl = floor || 15;
    if (!maxW) return sz;
    c.save();
    c.font = W5.font(sz, mono);
    while (sz > fl && c.measureText(str).width > maxW) {
      sz -= 0.5;
      c.font = W5.font(sz, mono);
    }
    c.restore();
    return sz;
  };

  O2.T = function (c, a, str, x, y, col, size, align, mono, maxW) {
    if (a <= 0.02 || !str) return 0;
    const sz = maxW ? O2.fitSize(c, str, maxW, size || 22, 15, mono) : (size || 22);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const w = W5.label(c, str, x, y, col || COL.white, sz, align || 'center', mono);
    c.restore();
    return w;
  };

  O2.P = function (c, a, str, x, y, col, size, align, mono, maxW) {
    if (a <= 0.02 || !str) return null;
    const sz = maxW ? O2.fitSize(c, str, maxW - 28, size || 22, 15, mono) : (size || 22);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const r = W5.pill(c, str, x, y, col || COL.white, sz, align || 'center', mono);
    c.restore();
    return r;
  };

  /* 頂端步驟標題膠囊 & 底部字幕膠囊 */
  O2.titlePill = function (c, a, str, col) {
    return O2.P(c, a, str, 480, O2.KEY_Y, col || COL.white, 24, 'center', false, 880);
  };

  O2.caption = function (c, a, str, col, y) {
    if (a <= 0.02 || !str) return;
    const yy = y || O2.BOT_Y;
    const sz = O2.fitSize(c, str, 884, 22, 16, false);
    const w = Math.min(932, W5.tw(c, str, sz, false) + 44), h = 44;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(11,26,21,0.92)';
    W5.rr(c, 480 - w / 2, yy - h / 2, w, h, 14); c.fill();
    c.lineWidth = 2; c.strokeStyle = col || COL.yellow; c.stroke();
    W5.label(c, str, 480, yy, col || COL.yellow, sz, 'center', false);
    c.restore();
  };

  /* ── 黑板背景與實驗桌面 ── */
  O2.backdrop = function (c, o) {
    o = o || {};
    const gy = o.gy || 540;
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
      tg.addColorStop(0, '#355449');
      tg.addColorStop(1, '#253c34');
      c.fillStyle = tg; c.fillRect(0, by, 960, 18);
      c.fillStyle = 'rgba(246,243,234,0.22)'; c.fillRect(0, by, 960, 2);
      const bg2 = c.createLinearGradient(0, by + 18, 0, 540);
      bg2.addColorStop(0, '#182c25');
      bg2.addColorStop(1, '#0f1e19');
      c.fillStyle = bg2; c.fillRect(0, by + 18, 960, 540 - by - 18);
    }
  };

  O2.panel = function (c, x, y, w, h, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    c.fillStyle = o.bg || 'rgba(23,51,42,0.84)';
    W5.rr(c, x, y, w, h, o.r || 16); c.fill();
    c.lineWidth = o.lw || 2;
    c.strokeStyle = o.col || 'rgba(246,243,234,0.22)';
    if (o.dash) c.setLineDash(o.dash);
    c.stroke();
    c.restore();
  };

  /* ── 化學式渲染（支援 _ 下標、^ 上標、_{...}、^{...}） ── */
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

  O2.fxW = function (c, str, size) {
    const subSz = Math.max(13, Math.round(size * 0.7));
    let w = 0;
    c.save();
    parseFx(str).forEach(p => {
      c.font = W5.font(p.k === 'n' ? size : subSz, true);
      w += c.measureText(p.t).width;
    });
    c.restore();
    return w;
  };

  O2.fx = function (c, str, x, y, col, size, align, a, maxW) {
    if (a != null && a <= 0.02) return 0;
    let sz = size || 24;
    if (maxW) {
      while (sz > 15 && O2.fxW(c, str, sz) > maxW) sz -= 0.5;
    }
    const subSz = Math.max(13, Math.round(sz * 0.7));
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
      const py = y + (p.k === 'sub' ? sz * 0.24 : p.k === 'sup' ? -sz * 0.34 : 0);
      c.lineWidth = 5; c.strokeStyle = 'rgba(11,26,21,0.92)';
      c.strokeText(p.t, cx, py);
      c.fillStyle = col || COL.white;
      c.fillText(p.t, cx, py);
      cx += p.w;
    });
    c.restore();
    if (W5.debug) W5.boxes.push({ str, x0: align === 'left' ? x : align === 'right' ? x - total : x - total / 2, y0: y - sz * 0.6, x1: (align === 'left' ? x : align === 'right' ? x - total : x - total / 2) + total, y1: y + sz * 0.6, size: sz });
    return total;
  };

  O2.fxPill = function (c, a, str, x, y, col, size, maxW) {
    if (a <= 0.02) return null;
    let sz = size || 24;
    if (maxW) {
      while (sz > 15 && O2.fxW(c, str, sz) > maxW - 32) sz -= 0.5;
    }
    const w = O2.fxW(c, str, sz) + 32, h = sz + 18;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(11,26,21,0.92)';
    W5.rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fill();
    c.lineWidth = 2; c.strokeStyle = col || COL.yellow; c.stroke();
    c.restore();
    O2.fx(c, str, x, y, col || COL.yellow, sz, 'center', a);
    return { x: x - w / 2, y: y - h / 2, w, h };
  };

  /* ── 傾斜印章 ── */
  O2.stamp = function (c, str, x, y, col, slam, a, size) {
    if ((a != null && a <= 0.02) || slam <= 0.01) return;
    const e = ease(clamp01(slam));
    const sc = lerp(1.55, 1.0, e);
    const sz = O2.fitSize(c, str, 520, size || 26, 17, false);
    const w = W5.tw(c, str, sz, false) + 38, h = sz + 22;
    c.save();
    c.globalAlpha *= Math.min(1, (a == null ? 1 : a) * clamp01(slam * 2));
    c.translate(x, y); c.rotate(-0.055); c.scale(sc, sc);
    c.fillStyle = 'rgba(11,26,21,0.94)';
    W5.rr(c, -w / 2, -h / 2, w, h, 10); c.fill();
    c.lineWidth = 3.5; c.strokeStyle = col || COL.green; c.stroke();
    c.lineWidth = 1.5; W5.rr(c, -w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 7); c.stroke();
    const prevDbg = W5.debug; W5.debug = false;
    W5.label(c, str, 0, 0, col || COL.green, sz, 'center', false);
    W5.debug = prevDbg;
    c.restore();
    if (W5.debug) W5.boxes.push({ str, x0: x - w / 2, y0: y - h / 2, x1: x + w / 2, y1: y + h / 2, size: sz });
  };

  /* ── 原子與化學鍵 ── */
  O2.atom = function (c, x, y, el, r, o) {
    o = o || {};
    const E = O2.EL[el] || O2.EL.C;
    const rad = r || E.r;
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (o.glow) W5.glow(c, x, y, rad * 2.2, o.glow, 0.52);
    const g = c.createRadialGradient(x - rad * 0.34, y - rad * 0.38, rad * 0.08, x, y, rad);
    g.addColorStop(0, 'rgba(255,255,255,0.92)');
    g.addColorStop(0.32, E.col);
    g.addColorStop(1, W5.mix(E.col, E.rim, 0.58));
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y, rad, 0, TAU); c.fill();
    c.lineWidth = 2; c.strokeStyle = o.ring || E.rim; c.stroke();

    if (o.label !== false && rad >= 11) {
      const fsz = Math.max(13, Math.round(rad * (el.length > 1 ? 0.78 : 0.92)));
      c.font = W5.font(fsz, true);
      c.textAlign = 'center'; c.textBaseline = 'middle';
      if (E.txt === '#ffffff') {
        c.lineJoin = 'round'; c.lineWidth = 3.5; c.strokeStyle = 'rgba(11,26,21,0.85)';
        c.strokeText(el, x, y + 0.5);
      }
      c.fillStyle = E.txt;
      c.fillText(el, x, y + 0.5);
    }

    /* 電荷小標章（2.2.1：正電 #ff8040、負電 #4dd2ff） */
    if (o.charge) {
      const q = o.charge;
      const br = Math.max(9, Math.round(rad * 0.48));
      const bx = x + rad * 0.74, by = y - rad * 0.74;
      c.fillStyle = q > 0 ? O2.POS : O2.ELEC;
      c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill();
      c.lineWidth = 1.8; c.strokeStyle = O2.INK; c.stroke();
      const s = (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '−');
      c.font = W5.font(Math.max(12, Math.round(br * (s.length > 1 ? 1.0 : 1.25))), true);
      c.fillStyle = O2.INK; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(s, bx, by + 0.5);
    }
    c.restore();
  };

  O2.bond = function (c, x0, y0, x1, y1, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return;
    const order = o.order || 1;
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len, gap = o.gap || 7;
    const lw = o.lw || 5.5;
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

  O2.badge = function (c, x, y, txt, col, k, r) {
    const kk = k == null ? 1 : clamp01(k);
    if (kk <= 0.02) return;
    const rad = (r || 14) * (0.65 + 0.35 * ease(kk));
    c.save(); c.globalAlpha *= Math.min(1, kk * 1.5);
    c.fillStyle = col || COL.yellow;
    c.beginPath(); c.arc(x, y, rad, 0, TAU); c.fill();
    c.lineWidth = 2; c.strokeStyle = O2.INK; c.stroke();
    c.font = W5.font(Math.max(14, Math.round(rad * 1.15)), true);
    c.fillStyle = O2.INK; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(String(txt), x, y + 0.5);
    c.restore();
  };

  /* ── 常用分子模型（科學正確鍵數：C=4、O=2、H=1，羧基含 C=O 雙鍵） ── */
  O2.MOL = {
    CH4: {
      atoms: [{ el: 'C', x: 0, y: 0 }, { el: 'H', x: 0, y: -1 }, { el: 'H', x: 1, y: 0 }, { el: 'H', x: 0, y: 1 }, { el: 'H', x: -1, y: 0 }],
      bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]]
    },
    C2H6: {
      atoms: [
        { el: 'C', x: -0.6, y: 0 }, { el: 'C', x: 0.6, y: 0 },
        { el: 'H', x: -0.6, y: -1 }, { el: 'H', x: -1.55, y: 0 }, { el: 'H', x: -0.6, y: 1 },
        { el: 'H', x: 0.6, y: -1 }, { el: 'H', x: 1.55, y: 0 }, { el: 'H', x: 0.6, y: 1 }
      ],
      bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [1, 5, 1], [1, 6, 1], [1, 7, 1]]
    },
    O2: { atoms: [{ el: 'O', x: -0.52, y: 0 }, { el: 'O', x: 0.52, y: 0 }], bonds: [[0, 1, 2]] },
    CO2: { atoms: [{ el: 'O', x: -1.05, y: 0 }, { el: 'C', x: 0, y: 0 }, { el: 'O', x: 1.05, y: 0 }], bonds: [[0, 1, 2], [1, 2, 2]] },
    CO: { atoms: [{ el: 'C', x: -0.5, y: 0 }, { el: 'O', x: 0.5, y: 0 }], bonds: [[0, 1, 3]] },
    H2O: { atoms: [{ el: 'O', x: 0, y: -0.2 }, { el: 'H', x: -0.78, y: 0.52 }, { el: 'H', x: 0.78, y: 0.52 }], bonds: [[0, 1, 1], [0, 2, 1]] },
    CH3OH: {
      atoms: [
        { el: 'C', x: -0.65, y: 0 }, { el: 'O', x: 0.65, y: 0 }, { el: 'H', x: 1.38, y: 0.55 },
        { el: 'H', x: -0.65, y: -1.0 }, { el: 'H', x: -1.6, y: 0 }, { el: 'H', x: -0.65, y: 1.0 }
      ],
      bonds: [[0, 1, 1], [1, 2, 1], [0, 3, 1], [0, 4, 1], [0, 5, 1]]
    },
    C2H5OH: {
      atoms: [
        { el: 'C', x: -1.3, y: 0 }, { el: 'C', x: -0.05, y: 0 }, { el: 'O', x: 1.15, y: 0 }, { el: 'H', x: 1.88, y: 0.56 },
        { el: 'H', x: -1.3, y: -1.0 }, { el: 'H', x: -2.22, y: 0 }, { el: 'H', x: -1.3, y: 1.0 },
        { el: 'H', x: -0.05, y: -1.0 }, { el: 'H', x: -0.05, y: 1.0 }
      ],
      bonds: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 4, 1], [0, 5, 1], [0, 6, 1], [1, 7, 1], [1, 8, 1]]
    },
    HCOOH: {
      atoms: [
        { el: 'H', x: -1.15, y: 0.1 }, { el: 'C', x: -0.15, y: 0.1 },
        { el: 'O', x: 0.2, y: -0.95 }, { el: 'O', x: 0.92, y: 0.58 }, { el: 'H', x: 1.78, y: 0.58 }
      ],
      bonds: [[0, 1, 1], [1, 2, 2], [1, 3, 1], [3, 4, 1]]
    },
    CH3COOH: {
      atoms: [
        { el: 'C', x: -1.15, y: 0.1 }, { el: 'C', x: 0.1, y: 0.1 },
        { el: 'O', x: 0.42, y: -0.96 }, { el: 'O', x: 1.16, y: 0.58 }, { el: 'H', x: 2.02, y: 0.58 },
        { el: 'H', x: -1.15, y: -0.9 }, { el: 'H', x: -2.08, y: 0.1 }, { el: 'H', x: -1.15, y: 1.1 }
      ],
      bonds: [[0, 1, 1], [1, 2, 2], [1, 3, 1], [3, 4, 1], [0, 5, 1], [0, 6, 1], [0, 7, 1]]
    }
  };

  O2.mol = function (c, spec, ox, oy, o) {
    o = o || {};
    const S = o.scale || 54, k = o.atomScale || (S / 54), a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return;
    const rot = o.rot || 0, cs = Math.cos(rot), sn = Math.sin(rot);
    const pt = A => ({ x: ox + (A.x * cs - A.y * sn) * S, y: oy + (A.x * sn + A.y * cs) * S });
    spec.bonds.forEach((b, bi) => {
      if (o.skipBond && o.skipBond(bi)) return;
      const p0 = pt(spec.atoms[b[0]]), p1 = pt(spec.atoms[b[1]]);
      const hi = o.hiBond && o.hiBond(bi);
      O2.bond(c, p0.x, p0.y, p1.x, p1.y, { order: b[2], a, lw: Math.max(2.6, 5.5 * k), gap: Math.max(4, 7 * k), col: hi || '#d9e2dd' });
    });
    const orderIdx = spec.atoms.map((_, i) => i).sort((i, j) => O2.EL[spec.atoms[j].el].r - O2.EL[spec.atoms[i].el].r);
    orderIdx.forEach(i => {
      if (o.skipAtom && o.skipAtom(i)) return;
      const A = spec.atoms[i], p = pt(A);
      const glow = o.glowAtom ? o.glowAtom(i) : null;
      const charge = o.chargeAtom ? o.chargeAtom(i) : 0;
      O2.atom(c, p.x, p.y, A.el, O2.EL[A.el].r * k, { a, label: o.label, glow, charge });
    });
  };

  /* 直鏈烷類球棒生成（n = 1..8） */
  O2.alkaneChain = function (c, n, cx, cy, stepX, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const dx = stepX || 44, k = o.atomScale || 0.72;
    const x0 = cx - (n - 1) * dx / 2;
    /* C-C 鍵與 C-H 鍵 */
    for (let i = 0; i < n; i++) {
      const x = x0 + i * dx, y = cy + (o.zigzag ? (i % 2 ? 9 : -9) : 0);
      if (i < n - 1) {
        const nx = x0 + (i + 1) * dx, ny = cy + (o.zigzag ? ((i + 1) % 2 ? 9 : -9) : 0);
        O2.bond(c, x, y, nx, ny, { a, lw: 4.5 * k });
      }
      if (o.showH !== false) {
        O2.bond(c, x, y, x, y - 34 * k, { a, lw: 3.8 * k });
        O2.bond(c, x, y, x, y + 34 * k, { a, lw: 3.8 * k });
        if (i === 0) O2.bond(c, x, y, x - 34 * k, y, { a, lw: 3.8 * k });
        if (i === n - 1) O2.bond(c, x, y, x + 34 * k, y, { a, lw: 3.8 * k });
      }
    }
    if (o.showH !== false) {
      for (let i = 0; i < n; i++) {
        const x = x0 + i * dx, y = cy + (o.zigzag ? (i % 2 ? 9 : -9) : 0);
        O2.atom(c, x, y - 34 * k, 'H', 14 * k, { a, label: o.hLabel !== false });
        O2.atom(c, x, y + 34 * k, 'H', 14 * k, { a, label: o.hLabel !== false });
        if (i === 0) O2.atom(c, x - 34 * k, y, 'H', 14 * k, { a, label: o.hLabel !== false });
        if (i === n - 1) O2.atom(c, x + 34 * k, y, 'H', 14 * k, { a, label: o.hLabel !== false });
      }
    }
    for (let i = 0; i < n; i++) {
      const x = x0 + i * dx, y = cy + (o.zigzag ? (i % 2 ? 9 : -9) : 0);
      O2.atom(c, x, y, 'C', 22 * k, { a, glow: o.glowC });
    }
  };

  /* ── 燒杯（支援雙層油水不互溶、刻度、高光排在液體之後畫） ── */
  O2.beaker = function (c, cx, botY, w, h, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a;
    const x0 = cx - w / 2, x1 = cx + w / 2, topY = botY - h;
    const lv = o.level == null ? 0.58 : o.level;
    const wH = Math.max(0, (h - 6) * lv);
    const wTop = botY - 3 - wH;
    /* 淡入淡出時（a≈0）不畫，但仍回傳幾何，呼叫端會讀 bk.wTop／bk.topY，回傳 undefined 會讓動畫整個當掉 */
    if (a <= 0.02) return { x0, x1, topY, botY, wTop };
    c.save(); c.globalAlpha *= Math.min(1, a);

    /* 玻璃背底 */
    c.fillStyle = 'rgba(185,225,240,0.08)';
    W5.rr(c, x0, topY, w, h, 8); c.fill();

    /* 下層水溶液 */
    if (wH > 1) {
      c.save();
      W5.rr(c, x0 + 3, topY + 2, w - 6, h - 5, 6); c.clip();
      const lg = c.createLinearGradient(0, wTop, 0, botY);
      lg.addColorStop(0, o.colTop || o.col || 'rgba(75,165,235,0.42)');
      lg.addColorStop(1, o.col || 'rgba(42,118,192,0.58)');
      c.fillStyle = lg;
      c.fillRect(x0 + 2, wTop, w - 4, wH + 4);

      /* 上層不互溶油／酯層（密度比水小 → 浮在水面上！） */
      if (o.oilH && o.oilH > 0.5) {
        const oh = o.oilH;
        const og = c.createLinearGradient(0, wTop - oh, 0, wTop);
        og.addColorStop(0, o.oilColTop || 'rgba(255,226,112,0.78)');
        og.addColorStop(1, o.oilCol || 'rgba(230,180,68,0.72)');
        c.fillStyle = og;
        c.fillRect(x0 + 2, wTop - oh, w - 4, oh);
        /* 油水分界線＋油面亮線 */
        c.fillStyle = 'rgba(255,248,210,0.75)';
        c.fillRect(x0 + 3, wTop - oh, w - 6, 2);
        c.fillStyle = 'rgba(255,255,255,0.45)';
        c.fillRect(x0 + 3, wTop - 1, w - 6, 1.8);
      } else {
        c.fillStyle = 'rgba(215,242,255,0.68)';
        c.fillRect(x0 + 3, wTop, w - 6, 2.2);
      }
      c.restore();
    }

    /* 內部自訂繪製（離子、分子、鎂帶、氣泡，排在玻璃前壁與刻度之前） */
    if (o.inner) {
      c.save();
      W5.rr(c, x0 + 3, topY + 2, w - 6, h - 5, 6); c.clip();
      o.inner(c, { x0: x0 + 4, x1: x1 - 4, topY, botY: botY - 3, wTop: wTop - (o.oilH || 0), waterTop: wTop });
      c.restore();
    }

    /* 燒杯外框、尖嘴與玻璃高光（排在液體之後畫，保證清楚可見！） */
    c.strokeStyle = 'rgba(225,244,252,0.88)';
    c.lineWidth = 2.8; c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x0 - 7, topY + 2);
    c.lineTo(x0, topY + 9);
    c.lineTo(x0, botY - 8);
    c.quadraticCurveTo(x0, botY, x0 + 8, botY);
    c.lineTo(x1 - 8, botY);
    c.quadraticCurveTo(x1, botY, x1, botY - 8);
    c.lineTo(x1, topY + 2);
    c.stroke();

    /* 刻度線 */
    if (o.ticks !== false && h >= 90) {
      c.strokeStyle = 'rgba(225,244,252,0.38)'; c.lineWidth = 1.6;
      for (let i = 1; i <= 3; i++) {
        const ty = botY - (h * 0.22 * i);
        c.beginPath(); c.moveTo(x1 - 14, ty); c.lineTo(x1 - 5, ty); c.stroke();
      }
    }
    /* 左側玻璃反光條 */
    c.fillStyle = 'rgba(255,255,255,0.20)';
    W5.rr(c, x0 + 6, topY + 14, 4, h - 28, 2); c.fill();
    c.restore();
    return { x0, x1, topY, botY, wTop };
  };

  /* ── 可傾斜試管（液面永遠保持物理水平！） ── */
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

  O2.testTube = function (c, mx, my, ang, len, r, o) {
    /* (mx, my) 為管口中心，ang=0 直立向下，ang>0 順時針傾斜（向右倒） */
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const R = r || 15, L0 = len || 148, ri = R - 2.2;
    const shape = [];
    shape.push([-ri, 2], [ri, 2], [ri, L0 - R]);
    for (let k = 1; k <= 7; k++) {
      const th = (k / 8) * Math.PI;
      shape.push([Math.cos(th) * ri, L0 - R + Math.sin(th) * ri]);
    }
    shape.push([-ri, L0 - R]);

    const cs = Math.cos(ang), sn = Math.sin(ang);
    const wPts = shape.map(p => ({ x: mx + p[0] * cs - p[1] * sn, y: my + p[0] * sn + p[1] * cs }));
    const fullArea = (2 * ri) * (L0 - 12);
    const targetArea = clamp01(o.fill || 0) * fullArea * 0.78;

    c.save(); c.globalAlpha *= Math.min(1, a);
    const tubePath = () => {
      c.beginPath();
      c.moveTo(-R, 0); c.lineTo(-R, L0 - R);
      c.arc(0, L0 - R, R, Math.PI, 0, true);
      c.lineTo(R, 0);
    };

    /* 玻璃底 */
    c.save(); c.translate(mx, my); c.rotate(ang);
    c.fillStyle = 'rgba(185,228,244,0.11)';
    tubePath(); c.closePath(); c.fill();
    c.restore();

    /* 水平液面填充 */
    let surfY = my + L0;
    if (targetArea > 2) {
      let lo = Math.min(...wPts.map(p => p.y)), hi = Math.max(...wPts.map(p => p.y));
      for (let it = 0; it < 24; it++) {
        const mid = (lo + hi) / 2;
        if (polyAreaBelow(wPts, mid) > targetArea) lo = mid; else hi = mid;
      }
      surfY = (lo + hi) / 2;
      c.save();
      c.beginPath();
      wPts.forEach((p, idx) => idx ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y));
      c.closePath(); c.clip();
      c.fillStyle = o.col || 'rgba(195,228,255,0.52)';
      c.fillRect(mx - L0 - 20, surfY, (L0 + 20) * 2, L0 * 2);
      c.fillStyle = 'rgba(255,255,255,0.55)';
      c.fillRect(mx - L0 - 20, surfY, (L0 + 20) * 2, 2);
      c.restore();
    }

    /* 氣泡與管壁 */
    c.save(); c.translate(mx, my); c.rotate(ang);
    if (o.bubbles && o.fill > 0.1) {
      const t = o.t || 0;
      c.strokeStyle = 'rgba(245,252,255,0.82)'; c.lineWidth = 1.4;
      for (let i = 0; i < 6; i++) {
        const q = (t * 0.85 + i * 0.17) % 1;
        const bx = (hash(i * 11 + 3) - 0.5) * (ri * 1.2);
        const by = L0 - 12 - q * (L0 * clamp01(o.fill) * 0.68);
        c.beginPath(); c.arc(bx, by, 2 + (i % 2), 0, TAU); c.stroke();
      }
    }
    c.strokeStyle = 'rgba(225,244,252,0.88)'; c.lineWidth = 2.6;
    tubePath(); c.stroke();
    /* 管口外翻唇 */
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(-R - 3, 0); c.lineTo(R + 3, 0); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.22)';
    W5.rr(c, -R + 3.5, 10, 3, L0 - 30, 1.5); c.fill();
    c.restore();
    c.restore();

    /* 回傳管口右唇與左唇世界座標（靠玻棒引流用） */
    return {
      lipR: { x: mx + R * cs, y: my + R * sn },
      lipL: { x: mx - R * cs, y: my - R * sn },
      bottom: { x: mx - L0 * sn, y: my + L0 * cs },
      surfY
    };
  };

  /* ── 本生燈（含瓦斯管、可調空氣孔環、黃焰黑煙 ↔ 雙層藍焰） ── */
  O2.bunsen = function (c, x, botY, airOpen, lit, t, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const air = clamp01(airOpen || 0), kLit = clamp01(lit == null ? 1 : lit);
    const barrelH = o.barrelH || 156;
    const topY = botY - 22 - barrelH;

    c.save(); c.globalAlpha *= Math.min(1, a);

    /* 橡皮瓦斯管（向左延伸） */
    if (o.hose !== false) {
      const hx0 = o.hoseX == null ? x - 190 : o.hoseX, hy0 = o.hoseY == null ? botY - 62 : o.hoseY;
      const gy = botY - 34;
      c.strokeStyle = '#1b2623'; c.lineWidth = 14; c.lineCap = 'round';
      c.beginPath(); c.moveTo(hx0, hy0);
      c.bezierCurveTo(hx0 + 55, hy0 + 4, hx0 + 65, botY - 6, (hx0 + x - 36) / 2, botY - 6);
      c.bezierCurveTo(x - 95, botY - 6, x - 75, gy, x - 28, gy); c.stroke();
      c.strokeStyle = '#d4843b'; c.lineWidth = 10; c.stroke();
      /* 瓦斯考克 */
      if (o.valve !== false) {
        c.fillStyle = '#7e8c8f'; W5.rr(c, hx0 - 12, hy0 - 6, 16, botY - hy0 + 6, 3); c.fill();
        c.fillStyle = '#cfa643'; W5.rr(c, hx0 - 16, hy0 - 12, 24, 22, 4); c.fill();
        c.save(); c.translate(hx0 - 4, hy0 - 12);
        c.rotate(kLit > 0.05 ? -Math.PI / 2 : 0);
        c.fillStyle = '#e05344'; W5.rr(c, -4, -26, 8, 26, 3); c.fill();
        c.restore();
      }
    }

    /* 底座 */
    const bg = c.createLinearGradient(x - 54, 0, x + 54, 0);
    bg.addColorStop(0, '#4c585a'); bg.addColorStop(0.45, '#7c898c'); bg.addColorStop(1, '#3e484a');
    c.fillStyle = bg; c.strokeStyle = O2.INK; c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(x - 54, botY); c.lineTo(x + 54, botY);
    c.lineTo(x + 32, botY - 22); c.lineTo(x - 32, botY - 22);
    c.closePath(); c.fill(); c.stroke();

    /* 燈管主體 */
    const tg = c.createLinearGradient(x - 14, 0, x + 14, 0);
    tg.addColorStop(0, '#6c797c'); tg.addColorStop(0.38, '#b6c2c5'); tg.addColorStop(1, '#556164');
    c.fillStyle = tg;
    W5.rr(c, x - 14, topY, 28, barrelH, 3); c.fill(); c.stroke();

    /* 空氣調節環（collar）＋ 空氣孔開度 */
    const colY = botY - 66;
    const cg = c.createLinearGradient(x - 19, 0, x + 19, 0);
    cg.addColorStop(0, '#967434'); cg.addColorStop(0.45, '#e2be68'); cg.addColorStop(1, '#7a5c24');
    c.fillStyle = cg;
    W5.rr(c, x - 19, colY, 38, 28, 4); c.fill(); c.stroke();
    /* 調節環刻痕隨開度平移 */
    c.strokeStyle = 'rgba(20,30,26,0.55)'; c.lineWidth = 1.6;
    for (let i = -2; i <= 2; i++) {
      const gx = x + i * 6 + (air - 0.5) * 8;
      if (gx > x - 16 && gx < x + 16) {
        c.beginPath(); c.moveTo(gx, colY + 4); c.lineTo(gx, colY + 24); c.stroke();
      }
    }
    /* 空氣孔視窗（全關＝極窄縫；全開＝清晰圓角孔＋吸入氧氣微光） */
    const holeW = 2 + 18 * air;
    c.fillStyle = '#14201c';
    W5.rr(c, x - holeW / 2, colY + 7, holeW, 14, 4); c.fill();
    if (air > 0.15 && kLit > 0.05) {
      c.strokeStyle = W5.rgba(COL.teal, 0.75 * air); c.lineWidth = 1.8; c.stroke();
    }

    /* 火焰與黑煙 */
    if (kLit > 0.02) {
      const kY = 1 - air, kB = air;
      const sway = Math.sin(t * 8.5) * 4 * (0.4 + 0.6 * kY) + Math.sin(t * 19) * 2;
      const flk = 1 + 0.05 * Math.sin(t * 16) + 0.03 * Math.cos(t * 27);

      /* 黃色不完全燃燒火焰（高、飄忽、熾熱碳粒發黃光＋冒黑煙） */
      if (kY > 0.02) {
        const fh = (146 - 42 * air) * kLit * flk, fw = 26 * (0.75 + 0.25 * kY);
        W5.glow(c, x, topY - fh * 0.45, fh * 0.95, '#ffa938', 0.28 * kY * kLit);
        const drawTongue = (sc, colStr) => {
          const H = fh * sc, W = fw * sc;
          c.fillStyle = colStr;
          c.beginPath();
          c.moveTo(x - W * 0.52, topY + 2);
          c.bezierCurveTo(x - W * 1.1, topY - H * 0.34, x - W * 0.38 + sway * 0.6, topY - H * 0.72, x + sway * sc, topY - H);
          c.bezierCurveTo(x + W * 0.38 + sway * 0.6, topY - H * 0.72, x + W * 1.1, topY - H * 0.34, x + W * 0.52, topY + 2);
          c.closePath(); c.fill();
        };
        drawTongue(1.0, `rgba(255,146,42,${0.86 * kY})`);
        drawTongue(0.74, `rgba(255,214,76,${0.92 * kY})`);
        drawTongue(0.42, `rgba(255,248,205,${0.92 * kY})`);

        /* 確定性黑煙碳粒（不用 Math.random，保證 W5.seek 純函式一致！） */
        if (kY > 0.18 && o.smoke !== false) {
          const nS = 14;
          for (let i = 0; i < nS; i++) {
            const ph = (t * 0.46 + i / nS) % 1;
            const sx = x + sway * 0.7 + Math.sin(ph * 7 + i * 2.1) * (8 + 20 * ph);
            const sy = topY - fh * 0.88 - ph * (o.smokeH || 92);
            if (sy < 34) continue;
            const sr = (5 + 13 * ph) * kY;
            const sa = kY * kLit * (1 - ph) * Math.min(1, ph * 5) * 0.72;
            const sg = c.createRadialGradient(sx, sy, 1, sx, sy, sr);
            sg.addColorStop(0, `rgba(34,31,28,${sa})`);
            sg.addColorStop(1, 'rgba(34,31,28,0)');
            c.fillStyle = sg;
            c.beginPath(); c.arc(sx, sy, sr, 0, TAU); c.fill();
          }
        }
      }

      /* 藍色完全燃燒火焰（短、挺直、外焰淡藍紫＋內焰亮青藍錐體） */
      if (kB > 0.02) {
        const fh = 104 * kLit * (1 + 0.025 * Math.sin(t * 28)), fw = 21;
        W5.glow(c, x, topY - fh * 0.42, fh * 0.85, '#4da6ff', 0.30 * kB * kLit);
        /* 外焰 */
        const og = c.createLinearGradient(0, topY, 0, topY - fh);
        og.addColorStop(0, `rgba(58,118,255,${0.82 * kB})`);
        og.addColorStop(0.7, `rgba(88,162,255,${0.72 * kB})`);
        og.addColorStop(1, 'rgba(88,162,255,0)');
        c.fillStyle = og;
        c.beginPath();
        c.moveTo(x - fw * 0.55, topY + 2);
        c.bezierCurveTo(x - fw * 0.95, topY - fh * 0.36, x - fw * 0.28, topY - fh * 0.76, x, topY - fh);
        c.bezierCurveTo(x + fw * 0.28, topY - fh * 0.76, x + fw * 0.95, topY - fh * 0.36, x + fw * 0.55, topY + 2);
        c.closePath(); c.fill();
        /* 內焰亮青錐（預混空氣的特徵！） */
        const ih = 52 * kLit;
        const ig = c.createLinearGradient(0, topY, 0, topY - ih);
        ig.addColorStop(0, `rgba(110,235,255,${0.95 * kB})`);
        ig.addColorStop(1, `rgba(195,250,255,${0.25 * kB})`);
        c.fillStyle = ig;
        c.beginPath();
        c.moveTo(x - 9.5, topY + 1);
        c.quadraticCurveTo(x, topY - ih * 1.15, x + 9.5, topY + 1);
        c.closePath(); c.fill();
      }
    }

    c.restore();
    return { topY, collarY: colY + 14, flameTipY: topY - (142 - 38 * air) };
  };

  /* ── 白色瓷蒸發皿＋坩堝鉗（底部可燻黑碳粒或結微霧水珠） ── */
  O2.evapDish = function (c, x, y, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const rx = o.rx || 44, ry = o.ry || 20;
    c.save(); c.globalAlpha *= Math.min(1, a);

    /* 坩堝鉗（若 tongs !== false） */
    if (o.tongs !== false) {
      const side = o.tongDir || 1;
      c.strokeStyle = '#9aa8ac'; c.lineWidth = 4.5; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x + side * (rx - 4), y - ry + 2);
      c.lineTo(x + side * (rx + 96), y - ry - 36);
      c.moveTo(x + side * (rx - 4), y - ry + 9);
      c.lineTo(x + side * (rx + 96), y - ry - 27);
      c.stroke();
    }

    /* 瓷皿本體 */
    const dg = c.createLinearGradient(x - rx, 0, x + rx, 0);
    dg.addColorStop(0, '#d6dbd8'); dg.addColorStop(0.45, '#fcfbf7'); dg.addColorStop(1, '#b8c0bd');
    c.fillStyle = dg; c.strokeStyle = '#5c6865'; c.lineWidth = 2.2;
    c.beginPath();
    c.ellipse(x, y - ry, rx, ry, 0, 0, Math.PI, false);
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ecefe9';
    c.beginPath(); c.ellipse(x, y - ry, rx, 6.5, 0, 0, TAU); c.fill(); c.stroke();

    /* 皿底黑煙碳粒（soot 0..1） */
    if (o.soot && o.soot > 0.02) {
      const ks = clamp01(o.soot);
      const sg = c.createRadialGradient(x, y - 2, 2, x, y - 3, rx * 0.78 * (0.45 + 0.55 * ks));
      sg.addColorStop(0, `rgba(28,25,22,${0.95 * ks})`);
      sg.addColorStop(0.68, `rgba(38,34,30,${0.82 * ks})`);
      sg.addColorStop(1, 'rgba(38,34,30,0)');
      c.fillStyle = sg;
      c.beginPath();
      c.ellipse(x, y - 4, rx * 0.82, 9, 0, 0, TAU);
      c.fill();
    }

    /* 完全燃燒時皿底乾淨（可帶極細冷凝水珠） */
    if (o.mist && o.mist > 0.05) {
      c.fillStyle = `rgba(180,232,255,${0.75 * clamp01(o.mist)})`;
      for (let i = -2; i <= 2; i++) {
        c.beginPath(); c.arc(x + i * 10, y - 3 - Math.abs(i), 2.4, 0, TAU); c.fill();
      }
    }
    c.restore();
  };

  /* ── 護目鏡圖示 ── */
  O2.goggles = function (c, x, y, sc, a) {
    if (a != null && a <= 0.02) return;
    const s = sc || 1;
    c.save(); if (a != null) c.globalAlpha *= Math.min(1, a);
    c.translate(x, y); c.scale(s, s);
    c.strokeStyle = '#5c7075'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-46, -2); c.quadraticCurveTo(-56, -18, -32, -22); c.stroke();
    c.beginPath(); c.moveTo(46, -2); c.quadraticCurveTo(56, -18, 32, -22); c.stroke();
    c.fillStyle = 'rgba(110,210,245,0.34)'; c.strokeStyle = '#e5ecee'; c.lineWidth = 3;
    W5.rr(c, -46, -14, 42, 28, 10); c.fill(); c.stroke();
    W5.rr(c, 4, -14, 42, 28, 10); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-4, -2); c.lineTo(4, -2); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.48)';
    c.beginPath(); c.ellipse(-30, -5, 7, 3, -0.35, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(20, -5, 7, 3, -0.35, 0, TAU); c.fill();
    c.restore();
  };

  /* ── 玻璃棒與滴管 ── */
  O2.glassRod = function (c, x0, y0, x1, y1, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a); c.lineCap = 'round';
    c.strokeStyle = 'rgba(11,26,21,0.75)'; c.lineWidth = 8.5;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = 'rgba(215,240,252,0.92)'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(x0 - 1.2, y0); c.lineTo(x1 - 1.2, y1); c.stroke();
    if (o.dropCol) {
      c.fillStyle = o.dropCol;
      c.beginPath(); c.arc(x1, y1 + 3, 4.5, 0, TAU); c.fill();
    }
    c.restore();
  };

  /* ── 沿玻璃棒倒液體入燒杯（面積守恆水平液面＋尖脣緊貼玻棒＋順玻棒引流，參照 concerntration_1） ──
     規則：
     1. 尖脣（杯嘴／管口右緣）固定靠在玻棒接觸點 P 上，容器繞尖脣順時針旋轉（a > 0，底部永遠在左上方！）
     2. 依剩餘液體面積二分法求臨界傾角與水平液面，液面永遠水平且剛好抵達尖脣（剩越少傾角越大，最後超過 90°）
     3. 液流緊貼玻璃棒流至燒杯液面 surfY，絕不懸空拋射或從高處管口逆重力流出 */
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

  O2.pourAlongRod = function (c, o) {
    /* o: { rod:{tx,ty,bx,by}, uLip, kind:'beaker'|'tube', R, H, fill0, fill1,
            approachP, pourP, a, col, colTop, surfY, t, from:{x,y,ang} } */
    const alpha = o.a == null ? 1 : o.a;
    if (alpha <= 0.02) return null;
    const rod = o.rod;
    const uLip = o.uLip == null ? 0.18 : o.uLip;
    const P = { x: lerp(rod.tx, rod.bx, uLip), y: lerp(rod.ty, rod.by, uLip) };
    const isBeaker = o.kind === 'beaker';
    const R = o.R || (isBeaker ? 34 : 15);
    const H = o.H || (isBeaker ? 94 : 142);
    const ri = R - 2.2;

    /* 建立容器內腔多邊形（原點在開口中心，+y 向下往底部，右緣為倒液尖脣）
       outerLip：玻璃外緣靠在玻棒接觸點 P 的位置
       innerLip：液體在內腔實際溢出的內側尖脣點（用來精算面積守恆傾角，確保液面每一刻都貼到管口！） */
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
    const f0 = o.fill0 == null ? 0.56 : o.fill0;
    const f1 = o.fill1 == null ? 0.0 : o.fill1;
    const pourP = clamp01(o.pourP == null ? 0 : o.pourP);
    const appP = clamp01(o.approachP == null ? 1 : o.approachP);
    const curFill = lerp(f0, f1, pourP);
    const area = Math.max(0, curFill * fullArea);

    /* 計算傾角：燒杯用自然溢流角；細長試管倒液時至少傾至 98°～110°（1.71～1.92 rad），讓封閉管底明顯高於管口、順重力向下傾倒！ */
    const rawStart = vesselTiltFor(shape, innerLip, f0 * fullArea) + 0.015;
    const startTilt = isBeaker ? rawStart : Math.max(1.71, rawStart);
    const pourTilt = isBeaker
      ? (area > 1 ? vesselTiltFor(shape, innerLip, area) + 0.022 : 1.72)
      : lerp(1.71, 1.92, ease(pourP));
    const targetAng = pourP > 0 ? Math.max(startTilt, pourTilt) : lerp(o.from ? (o.from.ang || 0.15) : 0.35, startTilt, ease(appP));

    const lipRot = rot2(outerLip[0], outerLip[1], targetAng);
    const anchorX = P.x - lipRot.x, anchorY = P.y - lipRot.y;
    const ox = o.from && appP < 1 ? lerp(o.from.x, anchorX, ease(appP)) : anchorX;
    const oy = o.from && appP < 1 ? lerp(o.from.y, anchorY, ease(appP)) - Math.sin(appP * Math.PI) * 24 : anchorY;

    c.save();
    c.globalAlpha *= Math.min(1, alpha);

    /* 1. 先畫玻璃棒（穿過燒杯口，斜靠在燒杯內） */
    O2.glassRod(c, rod.tx, rod.ty, rod.bx, rod.by, { a: 1 });

    /* 2. 再畫緊貼玻璃棒右側順流而下的液柱（清楚可見、不懸空！） */
    const flowing = appP >= 0.96 && pourP > 0.01 && pourP < 0.985;
    if (flowing && o.surfY != null) {
      const uEnd = clamp01((o.surfY - rod.ty) / (rod.by - rod.ty));
      const endPt = { x: lerp(rod.tx, rod.bx, uEnd), y: lerp(rod.ty, rod.by, uEnd) };
      const rdx = rod.bx - rod.tx, rdy = rod.by - rod.ty, rlen = Math.hypot(rdx, rdy) || 1;
      /* 沿玻棒法向量往外偏移 2.6px，讓液流緊貼玻棒表面清楚呈現 */
      const nx = (-rdy / rlen) * -2.6, ny = (rdx / rlen) * -2.6;
      c.save();
      c.strokeStyle = o.colTop || o.col || 'rgba(255,224,102,0.92)';
      c.lineWidth = 4.6; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(P.x + nx, P.y + ny + 1);
      c.lineTo(endPt.x + nx, endPt.y + ny);
      c.stroke();
      const tt = o.t || 0;
      c.fillStyle = 'rgba(255,250,215,0.92)';
      for (let i = 0; i < 5; i++) {
        const u = (tt * 1.65 + i / 5) % 1;
        c.beginPath();
        c.arc(lerp(P.x + nx, endPt.x + nx, u), lerp(P.y + ny + 1, endPt.y + ny, u), 2.1, 0, TAU);
        c.fill();
      }
      c.restore();
    }

    /* 3. 畫傾斜容器背底 */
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
    c.fillStyle = 'rgba(185,228,244,0.11)';
    outerPath(); c.closePath(); c.fill();
    c.restore();

    /* 4. 畫容器內「完全水平」的液體與立體橢圓液面（面積守恆） */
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
      lg.addColorStop(0, o.colTop || o.col || 'rgba(255,228,112,0.84)');
      lg.addColorStop(1, o.col || 'rgba(228,176,58,0.78)');
      c.fillStyle = lg;
      c.fillRect(ox - H - 40, surfWorldY, (H + 40) * 2, H * 2);

      /* 立體水平液面橢圓與亮邊（如同 concerntration_1 立體燒杯液面） */
      const ch = chordAtY(wPts, surfWorldY + 0.8);
      if (ch) {
        const midX = (ch[0] + ch[1]) / 2, rx = Math.max(2, (ch[1] - ch[0]) / 2);
        const ry = Math.min(6.5, rx * 0.16);
        c.fillStyle = o.meniscusCol || 'rgba(255,244,185,0.55)';
        c.beginPath(); c.ellipse(midX, surfWorldY + 0.8, rx, ry, 0, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(255,252,230,0.85)'; c.lineWidth = 1.6;
        c.beginPath(); c.ellipse(midX, surfWorldY + 0.8, rx, ry, 0, 0, TAU); c.stroke();
      } else {
        c.fillStyle = 'rgba(255,252,230,0.80)';
        c.fillRect(ox - H - 40, surfWorldY, (H + 40) * 2, 2);
      }
      c.restore();
    }

    /* 5. 畫容器玻璃外框、立體橢圓瓶口與玻璃反光 */
    c.save();
    c.translate(ox, oy); c.rotate(targetAng);
    c.strokeStyle = 'rgba(225,246,255,0.90)';
    c.lineWidth = 2.6; c.lineJoin = 'round'; c.lineCap = 'round';
    outerPath(); c.stroke();

    /* 立體杯口／管口橢圓環（參照 concerntration_1 3D 實驗桌視覺） */
    c.strokeStyle = 'rgba(225,248,255,0.82)';
    c.lineWidth = 2.1;
    c.beginPath();
    c.ellipse(isBeaker ? 2 : 0, 0, isBeaker ? R + 2 : R, isBeaker ? R * 0.21 : R * 0.24, 0, 0, TAU);
    c.stroke();

    c.fillStyle = 'rgba(255,255,255,0.24)';
    W5.rr(c, -R + 4, 12, 3.2, H - (isBeaker ? 24 : R + 16), 1.6); c.fill();
    c.restore();

    c.restore();
    const botWorld = rot2(0, H * 0.55, targetAng);
    return { P, ox, oy, ang: targetAng, midX: ox + botWorld.x, midY: oy + botWorld.y };
  };

  O2.dropper = function (c, x, y, sq, lv, col, a) {
    /* (x, y) 為滴管尖端 */
    if (a != null && a <= 0.02) return;
    const kSq = clamp01(sq || 0), kLv = clamp01(lv == null ? 0.7 : lv);
    c.save(); if (a != null) c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(200,235,250,0.18)';
    c.beginPath();
    c.moveTo(x - 2, y); c.lineTo(x - 5.5, y - 24); c.lineTo(x - 5.5, y - 76);
    c.lineTo(x + 5.5, y - 76); c.lineTo(x + 5.5, y - 24); c.lineTo(x + 2, y);
    c.closePath(); c.fill();
    if (kLv > 0.02) {
      const top = y - 10 - 52 * kLv;
      c.fillStyle = col || 'rgba(180,225,255,0.65)';
      c.beginPath();
      c.moveTo(x - 1.6, y); c.lineTo(x - 4.6, y - 24); c.lineTo(x - 4.6, Math.min(y - 24, top));
      c.lineTo(x + 4.6, Math.min(y - 24, top)); c.lineTo(x + 4.6, y - 24); c.lineTo(x + 1.6, y);
      c.closePath(); c.fill();
    }
    c.strokeStyle = 'rgba(225,244,252,0.9)'; c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x - 2, y); c.lineTo(x - 5.5, y - 24); c.lineTo(x - 5.5, y - 76);
    c.moveTo(x + 2, y); c.lineTo(x + 5.5, y - 24); c.lineTo(x + 5.5, y - 76);
    c.stroke();
    /* 紅色橡皮頭 */
    const bw = 9.5 * (1 - 0.28 * kSq);
    c.fillStyle = '#d6453a'; c.strokeStyle = O2.INK; c.lineWidth = 2;
    c.beginPath(); c.ellipse(x, y - 93, bw, 18, 0, 0, TAU); c.fill(); c.stroke();
    W5.rr(c, x - 7, y - 80, 14, 7, 2); c.fill(); c.stroke();
    c.restore();
  };

  /* ── 藍色石蕊試紙（白瓷點滴板） ── */
  O2.litmusTile = function (c, x, y, redAmt, wet, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = '#ecefe9'; c.strokeStyle = '#7b8884'; c.lineWidth = 2;
    W5.rr(c, x - 34, y - 14, 68, 26, 6); c.fill(); c.stroke();
    /* 藍色試紙 */
    c.fillStyle = '#3b7be0';
    W5.rr(c, x - 24, y - 8, 48, 13, 3); c.fill();
    if (redAmt > 0.02) {
      c.fillStyle = W5.mix('#3b7be0', '#ef4444', clamp01(redAmt));
      c.beginPath(); c.ellipse(x, y - 1.5, 13 * (0.5 + 0.5 * clamp01(redAmt)), 6, 0, 0, TAU); c.fill();
    } else if (wet) {
      c.fillStyle = 'rgba(210,235,255,0.45)';
      c.beginPath(); c.ellipse(x, y - 1.5, 10, 5, 0, 0, TAU); c.fill();
    }
    c.restore();
  };

  /* ── 導電測試器（嚴格遵守 AGENTS 2.2.1 & 第六定律之二：藍球電子由負極出發！） ── */
  function polyPtAt(pts, dist) {
    for (let i = 1; i < pts.length; i++) {
      const segL = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      if (dist <= segL) {
        const f = segL > 0 ? dist / segL : 0;
        return { x: lerp(pts[i - 1].x, pts[i].x, f), y: lerp(pts[i - 1].y, pts[i].y, f) };
      }
      dist -= segL;
    }
    return pts[pts.length - 1];
  }
  function polyTotal(pts) {
    let s = 0;
    for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    return s;
  }

  O2.condTester = function (c, cx, topY, elecBotY, glowAmt, t, o) {
    /* cx: 電極組中線；topY: 測試板高度；elecBotY: 碳棒底端 y；glowAmt: 0(不亮) / 0.32(微亮) / 1(很亮) */
    o = o || {};
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const k = clamp01(glowAmt || 0);
    const batX = cx - 44, bulbX = cx + 42;
    const eLx = cx - 22, eRx = cx + 22;

    /* 兩條外部導線路徑（照電子流方向排列頂點！）
       路徑 1：電池負極(左) → 左碳棒頂端
       路徑 2：右碳棒頂端 → 燈泡左腳 →（經燈泡消耗能量）→ 燈泡右腳 → 電池正極(中左) */
    const wireNegToCathode = [
      { x: batX - 24, y: topY - 26 },
      { x: batX - 38, y: topY - 26 },
      { x: batX - 38, y: topY + 8 },
      { x: eLx, y: topY + 8 },
      { x: eLx, y: topY + 20 }
    ];
    const wireAnodeToBulb = [
      { x: eRx, y: topY + 20 },
      { x: eRx, y: topY + 8 },
      { x: bulbX + 16, y: topY + 8 },
      { x: bulbX + 16, y: topY - 12 }
    ];
    const wireBulbToPos = [
      { x: bulbX - 16, y: topY - 12 },
      { x: bulbX - 16, y: topY - 26 },
      { x: batX + 24, y: topY - 26 }
    ];

    c.save(); c.globalAlpha *= Math.min(1, a);

    /* 1. 先畫碳棒（浸入液體） */
    [eLx, eRx].forEach(ex => {
      c.fillStyle = '#2d3638'; c.strokeStyle = O2.INK; c.lineWidth = 2;
      W5.rr(c, ex - 4.5, topY + 16, 9, Math.max(24, elecBotY - (topY + 16)), 3);
      c.fill(); c.stroke();
    });

    /* 2. 先畫導線 → 再畫流動電子 → 最後畫電池與燈泡元件（AGENTS 第六定律之二：元件畫在電子之後！） */
    const drawWire = pts => {
      c.strokeStyle = O2.INK; c.lineWidth = 7; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke();
      c.strokeStyle = '#62757a'; c.lineWidth = 4; c.stroke();
    };
    drawWire(wireNegToCathode);
    drawWire(wireAnodeToBulb);
    drawWire(wireBulbToPos);

    /* 電子流（k > 0 時沿導線由負極往左碳棒、由右碳棒經燈泡回正極；經過燈泡後能量降低＝同色壓暗、外圈消失！） */
    if (k > 0.02) {
      const speed = 26 + 86 * k, gap = 26;
      const drawFlow = (pts, fullEnergy) => {
        const Ltot = polyTotal(pts);
        const off = (t * speed) % gap;
        for (let d = off; d < Ltot; d += gap) {
          const p = polyPtAt(pts, d);
          if (fullEnergy) W5.glow(c, p.x, p.y, 10, O2.ELEC, 0.55);
          c.fillStyle = fullEnergy ? O2.ELEC : W5.mix(O2.ELEC, '#0b1a15', 0.48);
          c.beginPath(); c.arc(p.x, p.y, 4.2, 0, TAU); c.fill();
        }
      };
      drawFlow(wireNegToCathode, true);
      drawFlow(wireAnodeToBulb, true);
      drawFlow(wireBulbToPos, false);
    }

    /* 3. 絕緣橫板 */
    c.fillStyle = '#4e3b29'; c.strokeStyle = O2.INK; c.lineWidth = 2;
    W5.rr(c, cx - 84, topY + 12, 168, 12, 4); c.fill(); c.stroke();

    /* 4. 電池盒（左 − 藍 #4dd2ff，右 + 橘 #ff8040） */
    c.fillStyle = '#263832'; c.strokeStyle = 'rgba(246,243,234,0.5)'; c.lineWidth = 2;
    W5.rr(c, batX - 24, topY - 40, 48, 26, 5); c.fill(); c.stroke();
    c.fillStyle = O2.POS; c.fillRect(batX + 12, topY - 38, 10, 22);
    c.fillStyle = '#c8d4d0'; c.fillRect(batX + 24, topY - 31, 4, 8);
    W5.label(c, '−', batX - 31, topY - 37, O2.ELEC, 20, 'center', true);
    W5.label(c, '+', batX + 33, topY - 37, O2.POS, 20, 'center', true);

    /* 5. 燈泡與燈座 */
    const bcy = topY - 42;
    if (k > 0.02) {
      W5.glow(c, bulbX, bcy, 34 + 62 * k, '#ffe875', 0.35 + 0.55 * k);
    }
    c.fillStyle = '#8b999c'; c.strokeStyle = O2.INK; c.lineWidth = 2;
    W5.rr(c, bulbX - 18, topY - 18, 36, 12, 3); c.fill(); c.stroke();
    c.fillStyle = '#b4c0c2'; W5.rr(c, bulbX - 10, topY - 28, 20, 11, 2); c.fill(); c.stroke();
    c.fillStyle = k > 0.02 ? `rgba(255,238,130,${0.32 + 0.62 * k})` : 'rgba(205,232,242,0.18)';
    c.strokeStyle = 'rgba(235,248,255,0.88)'; c.lineWidth = 2.2;
    c.beginPath(); c.arc(bulbX, bcy, 19, 0, TAU); c.fill(); c.stroke();
    /* 燈絲 */
    c.strokeStyle = k > 0.02 ? '#fffbe0' : '#7f8c8a'; c.lineWidth = k > 0.4 ? 2.6 : 1.8;
    c.beginPath();
    c.moveTo(bulbX - 6, topY - 28); c.lineTo(bulbX - 6, bcy + 2);
    c.lineTo(bulbX - 2, bcy - 5); c.lineTo(bulbX + 2, bcy + 2);
    c.lineTo(bulbX + 6, bcy - 5); c.lineTo(bulbX + 6, topY - 28);
    c.stroke();

    /* 圖例（若 o.legend !== false） */
    if (o.legend) {
      const lx = o.legend.x, ly = o.legend.y;
      const str = L('藍球＝電子 e⁻（由負極出發）', 'Blue = e⁻ (from − terminal)');
      const sz = O2.fitSize(c, str, 310, 18, 15, false);
      const pw = W5.tw(c, str, sz, false) + 42, ph = 32;
      c.fillStyle = 'rgba(11,26,21,0.9)';
      W5.rr(c, lx - pw / 2, ly - ph / 2, pw, ph, 16); c.fill();
      c.strokeStyle = 'rgba(77,210,255,0.55)'; c.lineWidth = 1.6; c.stroke();
      W5.glow(c, lx - pw / 2 + 18, ly, 9, O2.ELEC, 0.55);
      c.fillStyle = O2.ELEC; c.beginPath(); c.arc(lx - pw / 2 + 18, ly, 4.8, 0, TAU); c.fill();
      W5.label(c, str, lx + 10, ly, COL.white, sz, 'center', false);
    }

    c.restore();
  };

  /* ── 官方 3D 手部姿勢庫（assets/hands/hands_1128_v1/ + anchors.json） ── */
  const HAND_ANCHORS = {
    open_three:  [409.7, 441.7],
    open_palm:   [410.7, 400.0],
    open_side:   [410.7, 460.0],
    pinch_three: [565.3, 303.7],
    grip_side:   [464.0, 400.0],
    grip_three:  [513.3, 329.6]
  };
  const HAND_IMGS = {};
  Object.keys(HAND_ANCHORS).forEach(key => {
    const im = new Image();
    im.src = 'assets/hands/hands_1128_v1/' + key + '.png';
    im.onload = () => {
      if (root.W5Lab) Object.keys(root.W5Lab).forEach(k => { try { root.W5Lab[k].request && root.W5Lab[k].request(); } catch (_) {} });
    };
    HAND_IMGS[key] = im;
  });

  O2.hand = function (c, key, tx, ty, scale, o) {
    /* 讓錨點精準落在畫布座標 (tx, ty)；不得改造型或膚色（AGENTS 3.2） */
    o = o || {};
    const a = o.a == null ? 1 : o.a;
    const im = HAND_IMGS[key];
    const anc = HAND_ANCHORS[key];
    if (a <= 0.02 || !im || !im.complete || !im.naturalWidth || !anc) return false;
    const sc = scale || 0.22;
    c.save();
    c.globalAlpha *= Math.min(1, a);
    c.translate(tx, ty);
    if (o.flipX) c.scale(-1, 1);
    if (o.rot) c.rotate(o.rot);
    c.drawImage(im, -anc[0] * sc, -anc[1] * sc, im.naturalWidth * sc, im.naturalHeight * sc);
    c.restore();
    return true;
  };

})(window);
