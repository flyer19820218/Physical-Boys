/* ==================================================================
   chem1_speed_1205_v1.js ｜ 化學反應的快與慢（cvs-speed，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。
   四步（steps [9,9,9,10]）：
     1 鞭炮：數秒 — 引信燃燒、碼錶走到約 3 秒、爆炸（閃光、火花、煙、碎片）
     2 銅綠：數十年 — 銅像表面一塊一塊長出綠色銅綠，右側年數 0 → 30 年快轉
     3 鐘乳石：數百年 — 洞頂的鐘乳石一滴一滴長長、洞底石筍同步長高，年數 0 → 300 年快轉
     4 同一把尺比較 — 對數時間尺（秒→小時→天→年→百年），三件事依序落在尺上，
        鞭炮到鐘乳石差了數十億倍
   【示意／簡化（黃區）】
     ① 鞭炮「約 3 秒」、銅綠「約 30 年」、鐘乳石「約 300 年」是頁面 note 所說「數秒／數十年／數百年」的代表值，不是實測。
     ② 銅像長銅綠、鐘乳石變長的年數是快轉示意（約 1 秒＝4～40 年），銅綠的分布與鐘乳石長度（長 100 px）不按真實比例。
     ③ 對數尺：log10(3 s)=0.5、log10(30 年≈9.5×10⁸ s)=9.0、log10(300 年≈9.5×10⁹ s)=10.0；「數十億倍」＝ 300 年 ÷ 3 s ≈ 3×10⁹。
   draw 為時間純函式；不畫手；不用 Math.random／Date.now。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const BRONZE = '#c98446', PATINA = '#4fc3a1', ROCK = '#6b7a74';

  /* 計時／年數面板 */
  function counterPanel(c, a, x, y, w, head, valStr, unit, col) {
    C3.withA(c, a, () => {
      C3.panel(c, x, y, w, 150, { bg: 'rgba(11,26,21,0.9)', col: col, lw: 3 });
      W5.label(c, head, x + w / 2, y + 30, COL.dim, 22, 'center');
      c.save(); c.font = W5.font(60, true); c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = col; c.fillText(valStr, x + w / 2 - 20, y + 88); c.restore();
      W5.label(c, unit, x + w - 44, y + 100, col, 26, 'center');
    });
  }

  /* ───────── 第 1 步：鞭炮 ───────── */
  const FX = 330, FBOT = 410;
  function firecracker(c, x, bot, a, scale) {
    C3.withA(c, a, () => {
      const w = 62 * scale, h = 118 * scale, top = bot - h;
      const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      g.addColorStop(0, '#9c1d1d'); g.addColorStop(0.5, '#e24848'); g.addColorStop(1, '#8a1818');
      c.fillStyle = g; W5.rr(c, x - w / 2, top, w, h, 8 * scale); c.fill();
      c.fillStyle = '#ffd34d'; c.fillRect(x - w / 2, top + h * 0.16, w, h * 0.09); c.fillRect(x - w / 2, top + h * 0.74, w, h * 0.09);
      c.lineWidth = 2; c.strokeStyle = 'rgba(11,26,21,0.7)'; W5.rr(c, x - w / 2, top, w, h, 8 * scale); c.stroke();
      c.fillStyle = '#ffe8a0'; c.beginPath(); c.arc(x, top + h * 0.5, 9 * scale, 0, TAU); c.fill();
    });
  }
  function fuse(c, x, top, len) {          /* 引信：從管頂往右上彎，len 0..1 為剩餘長度 */
    const pts = []; for (let i = 0; i <= 20; i++) { const q = i / 20; pts.push([x + 6 + q * 46 + Math.sin(q * 3) * 4, top - q * 70 + Math.sin(q * 6) * 5]); }
    const n = Math.max(1, Math.round(len * 20));
    c.save(); c.strokeStyle = '#c9b48a'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i <= n; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); c.restore();
    return pts[n];
  }
  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, { bench: 430 });
    const lit = seg(u, 0.8, 3.6), boom = seg(u, 3.6, 4.4), after = u >= 3.6;
    const top = FBOT - 118;
    const clock = 3.0 * lit;
    if (!after) {
      firecracker(c, FX, FBOT, k, 1);
      const tip = fuse(c, FX, top, 1 - lit);
      if (lit > 0.001 && lit < 1) {            /* 引信火花 */
        W5.glow(c, tip[0], tip[1], 26, '#ffd34d', 0.9);
        for (let i = 0; i < 7; i++) {
          const q = (t * 3 + i * 0.37) % 1, an = i * 2.4 + Math.floor(t * 3 + i * 0.37) * 1.7;
          c.fillStyle = W5.rgba('#ffe27a', 1 - q); c.beginPath(); c.arc(tip[0] + Math.cos(an) * q * 22, tip[1] + Math.sin(an) * q * 22 - q * 8, 2.5, 0, TAU); c.fill();
        }
      }
    } else {
      /* 爆炸：碎片、火花、閃光、煙 */
      const e = ease(boom);
      C3.flash(c, FX, FBOT - 70, clamp01(1.4 - boom * 1.6), '#ffe27a', 130);
      for (let i = 0; i < 28; i++) {
        const an = (i / 28) * TAU + hash(i) * 0.4, sp = 90 + hash(i + 40) * 150;
        const dx = Math.cos(an) * sp * e, dy = Math.sin(an) * sp * e + 90 * e * e;
        const al = clamp01(1 - (u - 3.6) / 2.2);
        if (al <= 0) continue;
        c.fillStyle = W5.rgba(i % 3 ? '#ffd34d' : '#ff8040', al); c.beginPath(); c.arc(FX + dx, FBOT - 70 + dy, 3 + (i % 3), 0, TAU); c.fill();
      }
      for (let i = 0; i < 6; i++) {          /* 紅紙碎片 */
        const an = -0.3 + i * 0.9 + hash(i + 5), sp = 60 + hash(i + 9) * 100;
        const al = clamp01(1 - (u - 3.6) / 3.2);
        c.save(); c.translate(FX + Math.cos(an) * sp * e, FBOT - 70 + Math.sin(an) * sp * e * 0.8 + 70 * e * e); c.rotate(i + u * 3);
        c.fillStyle = W5.rgba('#e24848', al); c.fillRect(-9, -5, 18, 10); c.restore();
      }
      C3.smoke(c, FX, FBOT - 30, t, { a: ease(seg(u, 4.0, 5.0)), h: 150, spread: 40, r: 16, n: 9 });
      C3.stamp(c, L('砰！', 'BANG!'), FX, 190, COL.coral, seg(u, 3.7, 4.2), 1, 34, 220);
    }
    counterPanel(c, k, 600, 150, 300, L('碼錶', 'Stopwatch'), clock.toFixed(1), L('秒', 's'), after ? COL.coral : COL.yellow);
    C3.P(c, ease(seg(u, 4.6, 5.4)), L('極快：數秒', 'Very fast: seconds'), 750, 340, COL.coral, 28, 'center', false, 330);
    C3.title(c, k, L('鞭炮：點燃到爆炸只要數秒', 'Firecracker: seconds from lit to blast'));
    C3.caption(c, ease(seg(u, 5.6, 6.4)), L('燃放鞭炮、炸藥爆炸，反應在數秒內就結束', 'Firecrackers and explosives finish reacting in seconds'));
  }

  /* ───────── 第 2 步：銅綠 ───────── */
  const SX = 330;
  function statuePath(c, x, a) {
    c.beginPath(); c.arc(x, 214, 38, 0, TAU);                       /* 頭 */
    c.moveTo(x - 20, 246); c.lineTo(x - 20, 270); c.lineTo(x + 20, 270); c.lineTo(x + 20, 246);   /* 頸 */
    c.moveTo(x - 92, 372); c.quadraticCurveTo(x - 96, 282, x - 36, 270); c.lineTo(x + 36, 270);
    c.quadraticCurveTo(x + 96, 282, x + 92, 372); c.closePath();
  }
  function step2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, { bench: 430 });
    const p = ease(seg(u, 1.0, 7.6)), yr = Math.round(30 * p);
    /* 底座 */
    c.fillStyle = '#7e8b86'; W5.rr(c, SX - 120, 372, 240, 58, 6); c.fill();
    c.fillStyle = 'rgba(246,243,234,0.2)'; c.fillRect(SX - 120, 372, 240, 4);
    /* 銅像：銅色底 ＋ 綠色斑塊（隨 p 長大） */
    c.save(); statuePath(c, SX); c.fillStyle = BRONZE; c.fill();
    c.clip(); statuePath(c, SX);
    const hl = c.createLinearGradient(SX - 90, 0, SX + 90, 0); hl.addColorStop(0, 'rgba(0,0,0,0.25)'); hl.addColorStop(0.35, 'rgba(255,230,190,0.18)'); hl.addColorStop(1, 'rgba(0,0,0,0.3)');
    c.fillStyle = hl; c.fillRect(SX - 100, 160, 200, 230);
    for (let i = 0; i < 30; i++) {
      const bx = SX - 92 + hash(i * 3 + 1) * 184, by = 178 + hash(i * 3 + 2) * 196;
      const delay = hash(i * 3 + 3) * 0.55, g = clamp01((p - delay) / 0.45);
      if (g <= 0) continue;
      const r = (14 + hash(i + 77) * 22) * ease(g);
      W5.glow(c, bx, by, r, PATINA, 0.95 * Math.min(1, g * 1.6));
    }
    c.restore();
    c.save(); statuePath(c, SX); c.lineWidth = 2.5; c.strokeStyle = 'rgba(11,26,21,0.7)'; c.stroke(); c.restore();
    C3.T(c, k, L('銅像', 'Bronze statue'), SX, 456, COL.dim, 22);
    /* 年數 */
    counterPanel(c, k, 600, 150, 300, L('經過', 'Elapsed'), String(yr), L('年', 'yr'), yr >= 30 ? COL.green : COL.yellow);
    /* 年曆小刻度：每年一格亮起 */
    C3.withA(c, k, () => {
      for (let i = 0; i < 30; i++) {
        const on = i < yr;
        c.fillStyle = on ? W5.rgba(COL.green, 0.9) : 'rgba(246,243,234,0.18)';
        W5.rr(c, 604 + (i % 10) * 29, 322 + Math.floor(i / 10) * 24, 24, 18, 4); c.fill();
      }
    });
    C3.P(c, ease(seg(u, 7.6, 8.4)), L('中等：數十年', 'Medium: decades'), 750, 418, COL.green, 28, 'center', false, 330);
    C3.title(c, k, L('銅像長銅綠：要幾十年', 'Verdigris on bronze: decades'));
    C3.caption(c, ease(seg(u, 5.8, 6.6)), L('銅像和空氣、水氣慢慢反應，表面一塊一塊長出銅綠', 'The bronze slowly reacts with air and moisture, patch by patch'));
  }

  /* ───────── 第 3 步：鐘乳石 ───────── */
  const CX = 330, CEIL = 134, FLOOR = 440;
  function step3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    const p = ease(seg(u, 1.0, 7.8)), yr = Math.round(300 * p);
    /* 洞頂與洞底 */
    c.fillStyle = '#2b3a35'; c.fillRect(100, CEIL - 34, 460, 34 + 4);
    c.fillStyle = '#34463f'; c.fillRect(100, FLOOR, 460, 40);
    c.fillStyle = 'rgba(246,243,234,0.16)'; c.fillRect(100, FLOOR, 460, 3);
    /* 鐘乳石（向下）與石筍（向上） */
    const sl = 24 + 124 * p, gl = 12 + 78 * p;
    const stal = (x, base, len, up, w0) => {
      c.beginPath(); c.moveTo(x - w0, base); c.lineTo(x + w0, base); c.lineTo(x + 3, base + (up ? -len : len)); c.lineTo(x - 3, base + (up ? -len : len)); c.closePath();
      const g = c.createLinearGradient(x - w0, 0, x + w0, 0); g.addColorStop(0, '#9aa8a1'); g.addColorStop(0.5, '#e7eee9'); g.addColorStop(1, '#8a9892');
      c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(11,26,21,0.65)'; c.stroke();
    };
    stal(CX, CEIL, sl, false, 28 + 8 * p);
    stal(CX, FLOOR, gl, true, 22 + 8 * p);
    stal(190, CEIL, 40 + 18 * p, false, 14); stal(470, CEIL, 34 + 14 * p, false, 13);
    /* 水滴：每 1.2 秒一滴，從鐘乳石尖端落到石筍尖端 */
    const tipY = CEIL + sl, gTop = FLOOR - gl;
    for (let i = 0; i < 2; i++) {
      const q = ((t / 1.2) + i * 0.5) % 1;
      if (q < 0.18) {
        const r = 5 * (q / 0.18);
        c.fillStyle = W5.rgba(COL.teal, 0.9); c.beginPath(); c.arc(CX, tipY + 4, r, 0, TAU); c.fill();
      } else {
        const f = (q - 0.18) / 0.82, y = lerp(tipY + 6, gTop - 4, f * f);
        if (y < gTop - 2) C3.drop(c, CX, y, 5, COL.teal, 1);
      }
    }
    C3.T(c, k, L('鐘乳石', 'Stalactite'), CX + 130, 200, COL.dim, 22, 'left');
    C3.T(c, k, L('石筍', 'Stalagmite'), CX + 90, 420, COL.dim, 22, 'left');
    counterPanel(c, k, 600, 150, 300, L('經過', 'Elapsed'), String(yr), L('年', 'yr'), yr >= 300 ? COL.coral : COL.yellow);
    C3.withA(c, k, () => {
      for (let i = 0; i < 30; i++) {
        const on = i < Math.round(30 * p);
        c.fillStyle = on ? W5.rgba(COL.coral, 0.9) : 'rgba(246,243,234,0.18)';
        W5.rr(c, 604 + (i % 10) * 29, 322 + Math.floor(i / 10) * 24, 24, 18, 4); c.fill();
      }
    });
    C3.T(c, k, L('每格＝ 10 年', 'Each box = 10 yr'), 750, 412, COL.dim, 22);
    C3.P(c, ease(seg(u, 7.8, 8.5)), L('極慢：數百年', 'Very slow: centuries'), 750, 458, COL.coral, 28, 'center', false, 330);
    C3.title(c, k, L('鐘乳石：要數百年以上', 'Stalactites: centuries'));
    C3.caption(c, ease(seg(u, 5.8, 6.6)), L('水滴帶著碳酸鈣，一滴一滴慢慢沉積，長一小段就要很多年', 'Each drop leaves a little calcium carbonate, so growth takes many years'));
  }

  /* ───────── 第 4 步：同一把尺 ───────── */
  const AX0 = 70, AX1 = 890, AY = 290, DEC = 10.4;
  const lx = v => AX0 + (v / DEC) * (AX1 - AX0);
  const TICKS = [[0, '1 秒', '1 s'], [3.56, '1 小時', '1 hr'], [4.94, '1 天', '1 day'], [7.5, '1 年', '1 yr'], [9.5, '100 年', '100 yr']];
  function miniIcon(c, kind, x, y, a) {
    C3.withA(c, a, () => {
      if (kind === 0) { c.fillStyle = '#e24848'; W5.rr(c, x - 12, y - 38, 24, 46, 4); c.fill(); c.fillStyle = '#ffd34d'; c.fillRect(x - 12, y - 28, 24, 5); c.strokeStyle = '#c9b48a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 2, y - 38); c.quadraticCurveTo(x + 14, y - 52, x + 22, y - 48); c.stroke(); W5.glow(c, x + 22, y - 48, 12, '#ffd34d', 0.9); }
      else if (kind === 1) { c.fillStyle = PATINA; c.beginPath(); c.arc(x, y - 36, 12, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x - 24, y + 6); c.quadraticCurveTo(x - 24, y - 20, x - 8, y - 22); c.lineTo(x + 8, y - 22); c.quadraticCurveTo(x + 24, y - 20, x + 24, y + 6); c.closePath(); c.fill(); }
      else { c.fillStyle = '#34463f'; c.fillRect(x - 24, y - 52, 48, 8); c.beginPath(); c.moveTo(x - 14, y - 44); c.lineTo(x + 14, y - 44); c.lineTo(x, y + 2); c.closePath(); c.fillStyle = '#e7eee9'; c.fill(); c.strokeStyle = 'rgba(11,26,21,0.6)'; c.lineWidth = 2; c.stroke(); }
    });
  }
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    /* 尺 */
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(AX0, AY); c.lineTo(AX1, AY); c.stroke(); c.restore();
    TICKS.forEach(([v, zh, en], i) => {
      const x = lx(v), a = k * ease(seg(u, 0.2 + i * 0.12, 0.8 + i * 0.12));
      C3.withA(c, a, () => { c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, AY - 10); c.lineTo(x, AY + 10); c.stroke(); });
      C3.T(c, a, L(zh, en), x, AY + 34, COL.dim, 22, 'center');
    });
    C3.T(c, k, L('時間（對數尺，越往右越久）', 'Time (log scale: further right = longer)'), 480, AY + 80, COL.dim, 22, 'center', false, 700);
    /* 三個落點 */
    const items = [[0.48, L('3 秒', '3 s'), COL.coral, 1.2], [8.98, L('約 30 年', '~30 yr'), COL.green, 3.0], [9.98, L('約 300 年', '~300 yr'), COL.yellow, 4.8]];
    const lab = [L('鞭炮', 'Firecracker'), L('銅綠', 'Verdigris'), L('鐘乳石', 'Stalactite')];
    items.forEach(([v, txt, col, t0], i) => {
      const a = ease(seg(u, t0, t0 + 0.7)), x = lx(v), drop = (1 - ease(seg(u, t0, t0 + 0.7))) * 40;
      miniIcon(c, i, x, AY - 42 - drop, a);
      C3.withA(c, a, () => { c.strokeStyle = col; c.lineWidth = 3; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(x, AY - 36); c.lineTo(x, AY); c.stroke(); c.setLineDash([]); W5.glow(c, x, AY, 16, col, 0.8); W5.ball(c, x, AY, 7, col); });
      const al = i === 0 ? 'left' : 'right', dx = i === 0 ? -20 : i === 1 ? -6 : 66;
      C3.P(c, a, txt, x + dx, AY - 128, col, 24, al, false, 190);
      C3.T(c, a, lab[i], x + dx + (i === 0 ? 8 : -8), AY - 164, COL.white, 22, al);
    });
    /* 差距 */
    const ga = ease(seg(u, 6.0, 6.8));
    C3.withA(c, ga, () => {
      c.strokeStyle = COL.yellow; c.lineWidth = 3; c.beginPath(); c.moveTo(lx(0.48), AY + 108); c.lineTo(lx(9.98), AY + 108); c.stroke();
      W5.arrow(c, lx(9.98) - 6, AY + 108, lx(9.98), AY + 108, COL.yellow, 3, 12); W5.arrow(c, lx(0.48) + 6, AY + 108, lx(0.48), AY + 108, COL.yellow, 3, 12);
    });
    C3.stamp(c, L('差了數十億倍！', 'Billions of times apart!'), 480, AY + 160, COL.yellow, seg(u, 6.8, 7.5), k, 30, 520);
    C3.title(c, k, L('用同一把尺：差距有多大？', 'One ruler: how big is the gap?'));
    C3.caption(c, ease(seg(u, 8.2, 9.0)), L('快慢差這麼多，只說「很快、很慢」不夠，要用數字比較——反應速率', 'The gap is huge, so words are not enough: we need a number — the reaction rate'));
  }

  W5.register('speed', {
    canvas: 'cvs-speed',
    steps: [9, 9, 9, 10],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
