/* ==================================================================
   chem3_blood_1203_v1.js ｜ 血液緩衝：碳酸系統的可逆平衡（cvs-blood，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3；本檔只讀不改，需要的輔助函式寫在本檔內）。
   畫面：上＝一段橫向血管（血漿中紅血球、HCO₃⁻ 小點往右流），右端繞著一個肺泡（微血管包住肺泡，肺泡頂端接細支氣管、呼氣往上）；
         血管下方左側＝組織細胞；中＝放大鏡（血漿裡的 CO₂、H₂O、H₂CO₃、H⁺、HCO₃⁻）；放大鏡右＝圖例（H⁺、HCO₃⁻、CO₂ 個數即時更新）；
         右側＝直立 pH 量表（7.0～7.8，7.35～7.45 綠色安全帶，上偏鹼、下偏酸；實線指針＋「沒有緩衝」虛線指針）；
         下＝化學式條 H₂O + CO₂ ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻（左端方向膠囊，⇌ 依步驟高亮）；最下＝字幕條。
   四步（steps [11,11,11,12]）：
     1 血液 pH 7.35～7.45 — 血液在血管裡流動、肺泡隨呼吸微微脹縮；放大鏡裡兩個方向輪流發生：
       H⁺ + HCO₃⁻ → H₂CO₃ → CO₂ + H₂O（珊瑚閃光）與 CO₂ + H₂O → H₂CO₃ → H⁺ + HCO₃⁻（青閃光），各 3 次，個數不變；
       pH 指針在綠帶內微顫；字籤「血液微鹼性：pH 約 7.35～7.45」。
     2 酸性代謝物：H⁺ 變多 — 組織細胞發出橘紅光、放出一批 H⁺ 小點升入血管隨血流；放大鏡底部一個個進來 6 個 H⁺（2→8）；
       pH 實線指針降到約 7.30（略低於綠帶）；虛線「沒有緩衝」指針一路掉到約 7.06；字籤「酸性代謝物增加」。
     3 HCO₃⁻ 接住 H⁺：向左 — 放大鏡裡 6 次「H⁺ 撞上 HCO₃⁻ → 閃光 → H₂CO₃ → 閃光 → CO₂ + H₂O」連續兩段（第一次附 16px 標籤）；
       H⁺ 8→2、HCO₃⁻ 12→6、CO₂ 3→9；血管裡的 H⁺ 小點一個個被接走消失；pH 指針被拉回綠帶；
       化學式條逆反應箭頭拉長發光、珊瑚光點由右往左掃；字籤「平衡向左：H⁺ 被 HCO₃⁻ 接住」。
     4 肺呼出 CO₂：pH 回穩 — 大量 CO₂ 從微血管穿過肺泡壁進入肺泡、沿細支氣管往上呼出；放大鏡裡 CO₂ 一個個往右上離開（9→3），
       同時再進來 2 個 H⁺ 也立刻被 HCO₃⁻ 接住（平衡持續向左），pH 指針只輕微下沉又回到綠帶中央；字籤「肺把 CO₂ 呼出去，pH 穩定」。
   【示意／簡化（黃區）】
     ① 放大鏡內的分子／離子個數（H⁺ 2～8 個、HCO₃⁻ 4～12 個、CO₂ 3～11 個、背景 6 個 H₂O）、大小、速度皆為示意，
        不代表真實濃度比例（真實血漿中 HCO₃⁻ 約為 H⁺ 的數十萬倍）。
     ② pH 數值變化為示意：第 2 步實線指針降到約 7.30、虛線「沒有緩衝」指針降到約 7.06，第 4 步每進來一個 H⁺ 只下沉約 0.01；
        不是由真實緩衝容量計算的數字；「沒有緩衝」虛線指針整個是對照用的想像。
     ③ 「細胞放出 H⁺ 進入血液」的圖像、第 2 步先只看 H⁺ 變多（第 3 步才畫 HCO₃⁻ 接住）都是為了分段看清楚的補充示意；
        真實身體裡緩衝幾乎是同時發生的。
     ④ H₂CO₃ 分解成 CO₂ + H₂O 在體內主要靠紅血球中的碳酸酐酶加速，本動畫未畫酵素；紅血球只畫成流動的紅色圓盤。
     ⑤ 第 4 步只畫肺排出 CO₂；HCO₃⁻ 在這一段被消耗後的補回（腎臟調節等）未畫，回到第 1 步時 HCO₃⁻ 直接恢復成 12 個。
     ⑥ 肺泡、微血管、細支氣管、組織細胞的形狀與大小比例為示意；肺泡呼吸脹縮、血流速度、呼氣節奏皆為時間壓縮。
     ⑦ 微觀反應畫成兩次「兩粒子相撞 → 閃光 → 產物」的一步完成，只為看清計量關係。
   draw 為時間純函式（只看 s.n / s.u / s.t / s.k / s.since）；所有反應／進入／離開事件在載入時依固定時間表與 W5.hash 排定；不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const FWD = COL.fwd, REV = COL.rev, GREEN = '#33cc99';
  const PLASMA = '#b8323f', WALL = '#f08a96', RBC = '#e2453f', CELL = '#c98a6e', AIR = '#9fd6f2', CO2C = '#c8d3da', HP = COL.Hp;

  /* ── 版面 ── */
  const VY = 190, VX0 = 16, ACX = 620, ACY = 110, CR = 80, AEND = -0.1, TW = 48;   /* 血管：直段 y=190 → 繞肺泡右下的弧 */
  const ALR = 50;                                                                   /* 肺泡半徑（中心 ACX,ACY） */
  const BRY = 36;                                                                   /* 細支氣管上端 */
  const LX = 380, LY = 330, LR = 100;                                               /* 放大鏡 */
  const LG = { x: 500, y: 296, w: 272, h: 112 };                                    /* 圖例 */
  const FB = { x: 16, y: 462, w: 752, h: 44 };                                      /* 化學式條 */
  const PH = { x: 784, y: 40, w: 160, h: 446, bx: 846, bw: 22, top: 160, bot: 410 };/* pH 量表 */
  const CELLS = [[70, 280, 38, 1], [160, 304, 36, 2], [236, 268, 32, 3]];
  const LS = ACX - VX0, LA = CR * (Math.PI / 2 - AEND), LT = LS + LA;
  const bump = (k, a, b) => { const m = (a + b) / 2; return k < a || k > b ? 0 : k < m ? ease((k - a) / (m - a)) : 1 - ease((k - m) / (b - m)); };
  const mod = (v, m) => ((v % m) + m) % m;

  /* 血管中心線上弧長 s 處的點（off＝往外／往下的側向位移） */
  function pathPt(s, off) {
    if (s < LS) return { x: VX0 + s, y: VY + off, ang: 0 };
    const th = Math.PI / 2 - (s - LS) / CR, r = CR + off;
    return { x: ACX + Math.cos(th) * r, y: ACY + Math.sin(th) * r, ang: th - Math.PI / 2 };
  }

  /* 放大鏡內寫字：先移回畫布座標再寫（檢查框才是真實位置） */
  let OFF = [0, 0];
  function TL(c, a, str, x, y, col, size, align, mono, maxW) {
    c.save(); c.translate(-OFF[0], -OFF[1]); const w = T(c, a, str, x + OFF[0], y + OFF[1], col, size, align, mono, maxW); c.restore(); return w;
  }

  /* H₂CO₃：中心 C、三個 O（其中兩個接 H） */
  function h2co3(c, x, y, r, ang, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (o.glow) W5.glow(c, x, y, r * 3.4, o.glow, o.glowA == null ? 0.5 : o.glowA);
    const d = r * 1.55, orr = r * 0.9;
    const Os = [0, 1, 2].map(i => { const an = ang + i * TAU / 3; return [x + Math.cos(an) * d, y + Math.sin(an) * d, an]; });
    Os.forEach(p => C3.bond(c, x, y, p[0], p[1], { lw: Math.max(1.8, r * 0.26), order: p === Os[0] ? 2 : 1, gap: r * 0.3 }));
    [Os[1], Os[2]].forEach(p => {
      const hx = p[0] + Math.cos(p[2] + 0.5) * r * 1.2, hy = p[1] + Math.sin(p[2] + 0.5) * r * 1.2;
      C3.bond(c, p[0], p[1], hx, hy, { lw: Math.max(1.5, r * 0.2) });
      C3.atom(c, hx, hy, 'H', r * 0.55);
    });
    Os.forEach(p => C3.atom(c, p[0], p[1], 'O', orr));
    C3.atom(c, x, y, 'C', r);
    c.restore();
  }
  /* 紅血球：雙凹圓盤（側看成扁橢圓、正看是中間淡的圓） */
  function rbc(c, x, y, rx, ang, face, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.rotate(ang);
    const ry = rx * lerp(0.42, 0.9, face);
    c.fillStyle = RBC; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fill();
    c.lineWidth = 1.4; c.strokeStyle = '#7a1418'; c.stroke();
    c.fillStyle = 'rgba(122,20,24,0.45)'; c.beginPath(); c.ellipse(0, 0, rx * 0.5, ry * 0.45, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,200,190,0.35)'; c.beginPath(); c.ellipse(-rx * 0.35, -ry * 0.4, rx * 0.3, ry * 0.18, 0, 0, TAU); c.fill();
    c.restore();
  }

  /* ── 放大鏡場景引擎（原點＝鏡心）── */
  const D = 2.2, BOX = [-70, -70, 70, 70];
  const PSEED = { H: 100, B: 200, C: 300 }, PSPD = { H: 30, B: 17, C: 24 };
  function poolPos(pool, j, t) {
    const q = C3.bounce(PSEED[pool] + j * 1.37, t, BOX[0], BOX[1], BOX[2], BOX[3], PSPD[pool]);
    const g = C3.jig(PSEED[pool] + j, t, 3);
    return { x: q.x + g.x, y: q.y + g.y };
  }
  /* eps：[u, 'L'|'R'|'in'|'out', opts?] */
  function makeScene(seed, init, eps) {
    const E = eps.map((p, i) => {
      const an = hash(seed * 7.3 + i * 2.1) * TAU, rr = 18 + hash(seed * 3.9 + i * 5.7) * 34;
      const o = p[2] || {};
      return { u: p[0], ty: p[1], M: o.M || [Math.cos(an) * rr, Math.sin(an) * rr], dir: hash(seed * 1.9 + i * 4.4) * TAU,
        rot: hash(seed * 5.1 + i) * TAU, tag: !!o.tag, ox: o.ox == null ? (hash(seed + i * 9.1) - 0.5) * 80 : o.ox };
    });
    const pe = [];
    E.forEach(e => {
      if (e.ty === 'L') { pe.push({ t: e.u, p: 'H', d: -1, e, f: 'jH' }, { t: e.u, p: 'B', d: -1, e, f: 'jB' }, { t: e.u + D, p: 'C', d: 1, e, f: 'jC' }); }
      else if (e.ty === 'R') { pe.push({ t: e.u, p: 'C', d: -1, e, f: 'jC' }, { t: e.u + D, p: 'H', d: 1, e, f: 'jH' }, { t: e.u + D, p: 'B', d: 1, e, f: 'jB' }); }
      else if (e.ty === 'in') pe.push({ t: e.u + 0.9, p: 'H', d: 1, e, f: 'jH' });
      else if (e.ty === 'out') pe.push({ t: e.u, p: 'C', d: -1, e, f: 'jC' });
    });
    pe.sort((a, b) => a.t - b.t || a.d - b.d);
    const n = Object.assign({}, init);
    pe.forEach(q => { if (q.d < 0) { n[q.p]--; q.e[q.f] = n[q.p]; } else { q.e[q.f] = n[q.p]; n[q.p]++; } });
    return { E, pe, init, end: n };
  }
  const cnt = (S, pool, u) => { let v = S.init[pool]; for (const q of S.pe) if (q.p === pool && q.t <= u) v += q.d; return v; };

  const S1 = makeScene(1, { H: 2, B: 12, C: 3 }, [[0.8, 'L'], [2.2, 'R'], [4.0, 'L'], [5.4, 'R'], [7.0, 'L'], [8.4, 'R']]);
  const IN2 = [1.4, 2.15, 2.9, 3.65, 4.4, 5.15];
  const S2 = makeScene(2, S1.end, IN2.map((u, i) => [u, 'in', { ox: -60 + i * 24 }]));
  const L3 = [0.8, 1.9, 3.0, 4.1, 5.2, 6.3];
  const S3 = makeScene(3, S2.end, L3.map((u, i) => [u, 'L', i === 0 ? { tag: true, M: [0, -8] } : null]));
  const OUT4 = [0.8, 1.6, 2.4, 3.2, 4.0, 4.8, 5.6, 6.4], IN4 = [1.5, 4.5], L4 = [2.6, 5.6];
  const S4 = makeScene(4, S3.end, OUT4.map(u => [u, 'out']).concat(IN4.map((u, i) => [u, 'in', { ox: -20 + 40 * i }]), L4.map(u => [u, 'L'])));

  function paintScene(c, S, u, t, o) {
    o = o || {};
    /* 血漿底色＋背景經過的紅血球 */
    c.fillStyle = 'rgba(184,50,63,0.20)'; c.fillRect(-LR, -LR, LR * 2, LR * 2);
    for (let i = 0; i < 2; i++) {
      const x = mod(t * 26 + i * 170, 340) - 170, y = i ? 62 : -58;
      rbc(c, x, y + Math.sin(t * 0.8 + i) * 6, 46, 0.12 * Math.sin(t * 0.5 + i), 0.85, 0.16);
    }
    /* 背景水分子 */
    for (let i = 0; i < 6; i++) { const q = C3.bounce(400 + i, t, -86, -86, 86, 86, 15); C3.h2o(c, q.x, q.y, 5.5, t * 0.7 + i, { a: 0.5 }); }
    const flashes = [];
    /* 游離粒子 */
    const nB = cnt(S, 'B', u), nH = cnt(S, 'H', u), nC = cnt(S, 'C', u);
    for (let j = 0; j < nB; j++) { const q = poolPos('B', j, t); C3.hco3(c, q.x, q.y, 10, { a: j >= (o.bFadeFrom == null ? 99 : o.bFadeFrom) ? o.bFadeA : 1 }); }
    for (let j = 0; j < nC; j++) { const q = poolPos('C', j, t); C3.co2(c, q.x, q.y, 5.5, t * 0.6 + j * 1.3); }
    for (let j = 0; j < nH; j++) { const q = poolPos('H', j, t); C3.hp(c, q.x, q.y, 8); }
    const tags = [];
    S.E.forEach(e => {
      if (e.ty === 'L' || e.ty === 'R') {
        const k = (u - e.u) / D; if (k < 0 || k >= 1) return;
        const M = e.M, ux = Math.cos(e.rot), uy = Math.sin(e.rot), fc = e.ty === 'L' ? REV : FWD;
        const m0 = ease(seg(k, 0, 0.3)), ra = 1 - seg(k, 0.28, 0.36), pa = seg(k, 0.62, 0.7);
        const sh = seg(k, 0.4, 0.5) * (1 - seg(k, 0.56, 0.62));
        const ca = seg(k, 0.3, 0.38) * (1 - seg(k, 0.6, 0.68)), sc = 1 + 0.25 * Math.sin(Math.PI * seg(k, 0.3, 0.5));
        const mx = M[0] + Math.sin(t * 61) * 2.2 * sh, my = M[1] + Math.cos(t * 53) * 1.8 * sh;
        const m1 = ease(seg(k, 0.66, 1)), dx = Math.cos(e.dir), dy = Math.sin(e.dir);
        if (e.ty === 'L') {
          const h0 = poolPos('H', e.jH, t), b0 = poolPos('B', e.jB, t);
          const hx = lerp(h0.x, M[0] - ux * 11, m0), hy = lerp(h0.y, M[1] - uy * 11, m0), bx = lerp(b0.x, M[0] + ux * 11, m0), by = lerp(b0.y, M[1] + uy * 11, m0);
          C3.hco3(c, bx, by, 10, { a: ra, glow: k < 0.3 ? REV : null });
          C3.hp(c, hx, hy, 8, { a: ra, glow: k < 0.3 ? REV : null });
          h2co3(c, mx, my, 6.5 * sc, e.rot + t * 0.8, { a: ca, glow: REV, glowA: 0.35 + 0.3 * sh });
          const cp = poolPos('C', e.jC, t), cx = lerp(M[0] - ux * 6, cp.x, m1), cy = lerp(M[1] - uy * 6, cp.y, m1);
          const wx = M[0] + ux * 6 + dx * 46 * m1, wy = M[1] + uy * 6 + dy * 46 * m1, wa = pa * (1 - seg(k, 0.82, 1));
          C3.co2(c, cx, cy, 5.5, e.rot + t, { a: pa, glow: k < 0.85 ? REV : null, glowA: 0.4 });
          C3.h2o(c, wx, wy, 6, e.dir, { a: wa, glow: REV, glowA: 0.3 });
          if (e.tag) {
            const ta = 1 - seg(k, 0.27, 0.33);
            tags.push([ta * seg(k, 0, 0.08), 'H⁺', hx, hy + 20, HP], [ta * seg(k, 0, 0.08), 'HCO₃⁻', bx, by + 22, COL.HCO3]);
            tags.push([ca, 'H₂CO₃', mx, my + 26, '#f6f3ea']);
            tags.push([pa * (1 - seg(k, 0.9, 1)), 'CO₂', cx, cy - 20, CO2C], [wa, 'H₂O', wx, wy + 18, COL.water]);
          }
        } else {
          const c0 = poolPos('C', e.jC, t);
          const cx = lerp(c0.x, M[0] - ux * 10, m0), cy = lerp(c0.y, M[1] - uy * 10, m0);
          const wx = lerp(M[0] + dx * 46, M[0] + ux * 10, m0), wy = lerp(M[1] + dy * 46, M[1] + uy * 10, m0);
          C3.co2(c, cx, cy, 5.5, e.rot, { a: ra, glow: k < 0.3 ? FWD : null, glowA: 0.4 });
          C3.h2o(c, wx, wy, 6, e.dir, { a: ra * seg(k, 0, 0.12), glow: k < 0.3 ? FWD : null, glowA: 0.3 });
          h2co3(c, mx, my, 6.5 * sc, e.rot + t * 0.8, { a: ca, glow: FWD, glowA: 0.35 + 0.3 * sh });
          const hp = poolPos('H', e.jH, t), bp = poolPos('B', e.jB, t);
          C3.hco3(c, lerp(M[0] + ux * 8, bp.x, m1), lerp(M[1] + uy * 8, bp.y, m1), 10, { a: pa, glow: k < 0.85 ? FWD : null });
          C3.hp(c, lerp(M[0] - ux * 8, hp.x, m1), lerp(M[1] - uy * 8, hp.y, m1), 8, { a: pa, glow: k < 0.85 ? FWD : null });
        }
        flashes.push([M[0], M[1], bump(k, 0.24, 0.44), fc], [M[0], M[1], bump(k, 0.56, 0.76), fc]);
      } else if (e.ty === 'in') {
        const k = (u - e.u) / 0.9; if (k < 0 || k >= 1) return;
        const en = poolPos('H', e.jH, t), m = ease(k);
        C3.hp(c, lerp(e.ox, en.x, m), lerp(LR + 12, en.y, m), 8, { a: seg(k, 0, 0.15), glow: HP });
      } else if (e.ty === 'out') {
        const k = (u - e.u) / 1.2; if (k < 0 || k >= 1) return;
        const st = poolPos('C', e.jC, t), m = ease(k), ex = 128 * 0.86, ey = -128 * 0.5;
        C3.co2(c, lerp(st.x, ex, m), lerp(st.y, ey, m), 5.5, t + e.rot, { a: 1 - seg(k, 0.85, 1), glow: CO2C, glowA: 0.45 });
      }
    });
    flashes.forEach(f => C3.flash(c, f[0], f[1], f[2], f[3], 24));
    tags.forEach(g => TL(c, g[0], g[1], g[2], g[3], g[4], 16, 'center', true));
    return { nH, nB, nC };
  }

  /* ── 巨觀：組織細胞、肺泡、血管、流動 ── */
  function cellShape(c, x, y, r, sd, t) {
    c.beginPath();
    for (let i = 0; i <= 36; i++) {
      const an = i / 36 * TAU, rr = r * (1 + 0.07 * Math.sin(an * 3 + sd * 2 + t * 0.9) + 0.05 * Math.sin(an * 5 + sd));
      const px = x + Math.cos(an) * rr, py = y + Math.sin(an) * rr * 0.86;
      if (i) c.lineTo(px, py); else c.moveTo(px, py);
    }
    c.closePath();
  }
  function cells(c, t, hot) {
    CELLS.forEach(([x, y, r, sd]) => {
      if (hot > 0.02) W5.glow(c, x, y, r * 1.9, HP, hot * (0.22 + 0.12 * Math.sin(t * 5 + sd)));
      cellShape(c, x, y, r, sd, t);
      c.fillStyle = C3.rgba(CELL, 0.42); c.fill(); c.lineWidth = 2.4; c.strokeStyle = '#f0b49a'; c.stroke();
      c.fillStyle = 'rgba(122,79,138,0.85)'; c.beginPath(); c.ellipse(x + r * 0.12, y + r * 0.05, r * 0.32, r * 0.26, 0.3, 0, TAU); c.fill();
      c.lineWidth = 1.4; c.strokeStyle = '#c9a7ff'; c.stroke();
    });
  }
  function alveolus(c, t) {
    const r = ALR + 2.5 * Math.sin(t * 1.6);
    /* 細支氣管（垂直往上） */
    c.save();
    c.fillStyle = C3.rgba(AIR, 0.16); c.fillRect(ACX - 13, BRY, 26, ACY - r - BRY + 6);
    c.strokeStyle = WALL; c.lineWidth = 3;
    c.beginPath(); c.moveTo(ACX - 13, BRY); c.lineTo(ACX - 13, ACY - r + 3); c.moveTo(ACX + 13, BRY); c.lineTo(ACX + 13, ACY - r + 3); c.stroke();
    /* 肺泡 */
    const g = c.createRadialGradient(ACX - r * 0.3, ACY - r * 0.3, r * 0.1, ACX, ACY, r);
    g.addColorStop(0, C3.rgba(AIR, 0.26)); g.addColorStop(1, C3.rgba(AIR, 0.1));
    c.fillStyle = g; c.beginPath(); c.arc(ACX, ACY, r, -Math.PI / 2 + 0.27, -Math.PI / 2 - 0.27 + TAU); c.fill();
    c.fillRect(ACX - 13, ACY - r - 2, 26, 12);
    c.strokeStyle = WALL; c.lineWidth = 3; c.beginPath(); c.arc(ACX, ACY, r, -Math.PI / 2 + 0.27, -Math.PI / 2 - 0.27 + TAU); c.stroke();
    c.restore();
  }
  function vesselPath(c) { c.beginPath(); c.moveTo(VX0 - 30, VY); c.lineTo(ACX, VY); c.arc(ACX, ACY, CR, Math.PI / 2, AEND, true); }
  function vessel(c, t) {
    c.save(); c.lineCap = 'butt'; c.lineJoin = 'round';
    vesselPath(c); c.strokeStyle = WALL; c.lineWidth = TW + 6; c.stroke();
    vesselPath(c); c.strokeStyle = '#4a141b'; c.lineWidth = TW - 2; c.stroke();
    vesselPath(c); c.strokeStyle = C3.rgba(PLASMA, 0.55); c.lineWidth = TW - 2; c.stroke();
    /* 管壁亮線 */
    vesselPath(c); c.strokeStyle = 'rgba(255,220,225,0.10)'; c.lineWidth = 6; c.setLineDash([22, 30]); c.lineDashOffset = -t * 45; c.stroke();
    c.restore();
    /* 血漿中的 HCO₃⁻ 小點 */
    for (let i = 0; i < 18; i++) {
      const s = mod(i / 18 * LT + t * 42 + hash(i * 3.1) * 30, LT), off = (hash(i * 7.7) - 0.5) * 34 + Math.sin(t * 2 + i) * 2;
      const p = pathPt(s, off), a = Math.min(1, s / 30, (LT - s) / 30);
      c.fillStyle = C3.rgba(COL.HCO3, 0.85 * a); c.beginPath(); c.arc(p.x, p.y, 3.2, 0, TAU); c.fill();
    }
    /* 紅血球 */
    for (let i = 0; i < 17; i++) {
      const s = mod(i / 17 * LT + t * 42, LT), off = (hash(i * 5.3) - 0.5) * 22;
      const p = pathPt(s, off), a = Math.min(1, s / 24, (LT - s) / 24);
      rbc(c, p.x, p.y, 11, p.ang + 0.4 * Math.sin(t * 1.3 + i), 0.5 + 0.5 * Math.sin(t * 1.1 + i * 2.3), a);
    }
  }
  /* CO₂ 從微血管穿過肺泡壁、沿細支氣管呼出；age 0..2.4 */
  function co2Out(c, i, age, big) {
    if (age < 0 || age > 2.4) return;
    const th = -0.2 + hash(i * 4.7 + 1) * 1.85, ux = Math.cos(th), uy = Math.sin(th);
    const p0 = [ACX + ux * CR, ACY + uy * CR], p1 = [ACX + ux * 24 + (hash(i) - 0.5) * 20, ACY + uy * 24], p2 = [ACX, ACY - ALR + 4], p3 = [ACX + (hash(i * 3) - 0.5) * 8, BRY + 6];
    let x, y;
    if (age < 0.8) { const m = ease(age / 0.8); x = lerp(p0[0], p1[0], m); y = lerp(p0[1], p1[1], m); }
    else if (age < 1.6) { const m = ease((age - 0.8) / 0.8); x = lerp(p1[0], p2[0], m); y = lerp(p1[1], p2[1], m); }
    else { const m = ease((age - 1.6) / 0.8); x = lerp(p2[0], p3[0], m); y = lerp(p2[1], p3[1], m); }
    x += Math.sin(age * 6 + i) * 2;
    const a = seg(age, 0, 0.2) * (1 - seg(age, 2.0, 2.4));
    C3.co2(c, x, y, big ? 4.6 : 4, age * 2 + i, { a, glow: big ? CO2C : null, glowA: 0.35 });
  }
  function exhale(c, t, u, strong) {
    /* 平時：每 1.1 秒一個 */
    const P0 = 1.1, i1 = Math.floor(t / P0);
    for (let i = i1 - 2; i <= i1; i++) co2Out(c, i, t - i * P0, false);
    if (strong) for (let i = 0; i < 34; i++) { const te = 0.6 + i * 0.28; if (te > u) break; co2Out(c, 1000 + i, u - te, true); }
  }
  /* 血管裡的 H⁺ 小點（第 2 步放出、第 3 步被接走）；tau＝第 2 步開始後秒數 */
  const HD = 16, HE = i => 0.9 + i * 0.32, HF = i => 0.9 + i * 0.42;
  function hDots(c, tau, u3, flashes) {
    for (let i = 0; i < HD; i++) {
      const e = HE(i); if (tau < e) continue;
      const cl = CELLS[i % 3], sx = cl[0] + (hash(i * 2.2) - 0.5) * cl[2], sy = cl[1] - cl[2] * 0.6;
      const lane = (hash(i * 6.1) - 0.5) * 30, age = tau - e;
      let x, y;
      if (age < 0.9) { const m = ease(age / 0.9); x = sx; y = lerp(sy, VY + lane, m); }
      else { x = VX0 + 20 + mod(sx - VX0 - 20 + 42 * (age - 0.9), 520); y = VY + lane + Math.sin(age * 3 + i) * 2; }
      let a = seg(age, 0, 0.2);
      if (u3 != null) {
        const f = HF(i); a *= 1 - seg(u3, f, f + 0.35);
        if (u3 >= f - 0.1 && u3 < f + 0.5) flashes.push([x, y, bump(u3, f - 0.1, f + 0.5), REV]);
      }
      if (a > 0.02) { c.save(); c.globalAlpha *= a; W5.glow(c, x, y, 12, HP, 0.6); c.fillStyle = HP; c.beginPath(); c.arc(x, y, 4.2, 0, TAU); c.fill(); c.restore(); }
    }
  }

  function scene(c, st) {
    const t = st.t;
    C3.backdrop(c, {});
    cells(c, t, st.hot || 0);
    T(c, 1, L('組織細胞', 'Tissue cells'), 140, 364, '#f0b49a', 22, 'center', false, 250);
    alveolus(c, t);
    vessel(c, t);
    const fl = [];
    if (st.tau != null) hDots(c, st.tau, st.u3, fl);
    fl.forEach(f => C3.flash(c, f[0], f[1], f[2], f[3], 14));
    exhale(c, t, st.u, st.strong);
    T(c, 1, L('血流 →', 'Blood flow →'), 24, VY, '#ffd6da', 22, 'left', false, 150);
    T(c, 1, L('肺泡', 'Alveolus'), ACX, ACY + 22, '#d8f0ff', 22, 'center', false, 92);
    /* 呼氣箭頭 */
    const pa = 0.55 + 0.45 * Math.sin(t * 1.6);
    C3.oneArrow(c, ACX + 34, 82, ACX + 34, 44, AIR, { lw: 5, a: st.strong ? 0.7 + 0.3 * pa : 0.45 + 0.25 * pa });
    T(c, 1, L('呼氣', 'Exhale'), ACX + 50, 58, AIR, 22, 'left', false, 100);
  }

  /* ── 放大鏡與圖例 ── */
  function loupe(c, a, S, u, t, o) {
    let res = null;
    C3.loupe(c, LX, LY, LR, a, cc => { cc.save(); cc.translate(LX, LY); OFF = [LX, LY]; res = paintScene(cc, S, u, t, o); OFF = [0, 0]; cc.restore(); },
      { from: [LX, VY + 6], rim: COL.yellow, handle: false });
    return res || { nH: cnt(S, 'H', u), nB: cnt(S, 'B', u), nC: cnt(S, 'C', u) };
  }
  function legend(c, a, t, n, fl) {
    if (a <= 0.02) return;
    C3.panel(c, LG.x, LG.y, LG.w, LG.h, { a, bg: 'rgba(11,26,21,0.86)' });
    const rows = [LG.y + 22, LG.y + 56, LG.y + 90], x1 = LG.x + 18, x2 = LG.x + 182;
    C3.withA(c, a, () => {
      if (fl[0] > 0.02) W5.glow(c, x1 + 60, rows[0], 50, HP, 0.35 * fl[0]);
      C3.hp(c, x1, rows[0], 9);
      C3.hco3(c, x1, rows[1], 10);
      C3.co2(c, x1, rows[2], 5, 0.4 * Math.sin(t * 1.2));
      C3.h2o(c, x2, rows[0] + 2, 7, -Math.PI / 2 + 0.3 * Math.sin(t * 1.3));
      h2co3(c, x2, rows[1], 5.5, t * 0.5);
      rbc(c, x2, rows[2], 11, 0.2 * Math.sin(t), 0.8, 1);
    });
    T(c, a, 'H⁺ ×' + n.nH, x1 + 18, rows[0], HP, 22, 'left', true, 140);
    T(c, a, 'HCO₃⁻ ×' + n.nB, x1 + 18, rows[1], COL.HCO3, 22, 'left', true, 140);
    T(c, a, 'CO₂ ×' + n.nC, x1 + 18, rows[2], CO2C, 22, 'left', true, 140);
    T(c, a, 'H₂O', x2 + 18, rows[0], COL.water, 22, 'left', true, 72);
    T(c, a, 'H₂CO₃', x2 + 16, rows[1], '#f6f3ea', 22, 'left', true, 74);
    T(c, a, L('紅血球', 'RBC'), x2 + 18, rows[2], '#ff9a94', 22, 'left', false, 72);
  }

  /* ── pH 量表 ── */
  const phY = v => PH.top + (7.8 - v) / 0.8 * (PH.bot - PH.top);
  const inBand = v => v >= 7.35 && v <= 7.45;
  function phMeter(c, a, ph, t, ghost, ghostA) {
    if (a <= 0.02) return;
    const cx = PH.x + PH.w / 2, bx = PH.bx, bw = PH.bw;
    C3.panel(c, PH.x, PH.y, PH.w, PH.h, { a, bg: 'rgba(11,26,21,0.86)' });
    T(c, a, L('血液 pH', 'Blood pH'), cx, PH.y + 24, COL.white, 22, 'center', false, PH.w - 16);
    const ok = inBand(ph), rc = ok ? GREEN : HP;
    T(c, a, ph.toFixed(2), cx, PH.y + 60, rc, 30, 'center', true);
    T(c, a, L('↑ 偏鹼', '↑ Basic'), cx, PH.y + 96, '#8fb4ff', 22, 'center', false, PH.w - 16);
    T(c, a, L('↓ 偏酸', '↓ Acidic'), cx, PH.bot + 26, '#ff9a7a', 22, 'center', false, PH.w - 16);
    C3.withA(c, a, () => {
      const g = c.createLinearGradient(0, PH.top, 0, PH.bot);
      g.addColorStop(0, '#5b8cff'); g.addColorStop(0.45, '#3a9a8a'); g.addColorStop(0.55, '#3a9a8a'); g.addColorStop(1, '#ff6a3d');
      c.save(); c.globalAlpha *= 0.6; c.fillStyle = g; W5.rr(c, bx, PH.top, bw, PH.bot - PH.top, 8); c.fill(); c.restore();
      c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.45)'; W5.rr(c, bx, PH.top, bw, PH.bot - PH.top, 8); c.stroke();
      /* 綠色安全帶 7.35～7.45 */
      const y0 = phY(7.45), y1 = phY(7.35), pl = 0.5 + 0.5 * Math.sin(t * 3);
      W5.glow(c, bx + bw / 2, (y0 + y1) / 2, 34, GREEN, 0.25 + 0.15 * pl);
      c.fillStyle = C3.rgba(GREEN, 0.9); c.fillRect(bx - 5, y0, bw + 10, y1 - y0);
      c.strokeStyle = '#d9ffee'; c.lineWidth = 1.5; c.strokeRect(bx - 5, y0, bw + 10, y1 - y0);
      /* 刻度 */
      c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 2;
      for (let v = 7.0; v <= 7.801; v += 0.1) { const y = phY(v), big = Math.round(v * 10) % 2 === 0; c.beginPath(); c.moveTo(bx - (big ? 10 : 6), y); c.lineTo(bx, y); c.stroke(); }
    });
    [7.8, 7.6, 7.4, 7.2, 7.0].forEach(v => T(c, a, v.toFixed(1), bx - 14, phY(v), v === 7.4 ? GREEN : COL.dim, 22, 'right', true));
    /* 虛線「沒有緩衝」指針 */
    const ga = a * (ghostA || 0);
    if (ga > 0.02) C3.withA(c, ga, () => {
      const y = phY(ghost), gc = '#ffb08a';
      c.save(); c.setLineDash([5, 4]); c.lineDashOffset = -t * 20; c.strokeStyle = gc; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(bx - 6, y); c.lineTo(bx + bw + 6, y); c.stroke();
      c.beginPath(); c.moveTo(bx + bw + 6, y); c.lineTo(bx + bw + 28, y - 10); c.lineTo(bx + bw + 28, y + 10); c.closePath(); c.stroke();
      c.restore();
    });
    if (ga > 0.02) {
      C3.withA(c, ga, () => { c.save(); c.setLineDash([5, 4]); c.strokeStyle = '#ffb08a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(PH.x + 12, PH.bot + 56); c.lineTo(PH.x + 40, PH.bot + 56); c.stroke(); c.restore(); });
      T(c, ga, L('沒有緩衝', 'No buffer'), PH.x + 48, PH.bot + 56, '#ffb08a', 22, 'left', false, PH.w - 56);
    }
    /* 實線指針 */
    C3.withA(c, a, () => {
      const y = phY(ph);
      W5.glow(c, bx + bw + 16, y, 22, rc, 0.4 + 0.2 * Math.sin(t * 4));
      c.strokeStyle = '#0b1a15'; c.lineWidth = 6; c.beginPath(); c.moveTo(bx - 6, y); c.lineTo(bx + bw + 6, y); c.stroke();
      c.strokeStyle = COL.white; c.lineWidth = 3; c.beginPath(); c.moveTo(bx - 6, y); c.lineTo(bx + bw + 6, y); c.stroke();
      c.fillStyle = rc; c.strokeStyle = '#0b1a15'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(bx + bw + 6, y); c.lineTo(bx + bw + 30, y - 11); c.lineTo(bx + bw + 30, y + 11); c.closePath(); c.fill(); c.stroke();
    });
  }

  /* ── 化學式條 ── mode：'E' 平衡、'H' H⁺ 增加、'L' 向左、'X' 向左＋CO₂ 呼出 */
  function formula(c, a, mode, t) {
    if (a <= 0.02) return;
    const bc = mode === 'E' ? COL.eq : mode === 'H' ? HP : REV;
    C3.panel(c, FB.x, FB.y - FB.h / 2, FB.w, FB.h, { a, bg: 'rgba(11,26,21,0.93)', col: bc, r: 12 });
    const chip = mode === 'E' ? L('⇌ 平衡', '⇌ Balanced') : mode === 'H' ? L('H⁺ 增加', 'More H⁺') : mode === 'L' ? L('← 向左', '← Left') : L('← 持續向左', '← Still left');
    P(c, a, chip, FB.x + 8, FB.y, bc, 22, 'left', false, 172);
    const parts = ['H₂O', ' + ', 'CO₂', null, 'H₂CO₃', null, 'H⁺', ' + ', 'HCO₃⁻'];
    const AW = 60, PAD = 14, X0 = FB.x + 196, XW = FB.w - 196 - 12;
    let sz = 24, ws, tot;
    const meas = () => { ws = parts.map(p => p == null ? AW + 2 * PAD : W5.tw(c, p, sz, false)); tot = ws.reduce((s, v) => s + v, 0); };
    meas(); while (tot > XW && sz > 16) { sz -= 0.5; meas(); }
    let x = X0 + (XW - tot) / 2;
    const xs = []; { let xx = x; ws.forEach(w => { xs.push(xx + w / 2); xx += w; }); }
    const pl = 0.5 + 0.5 * Math.sin(t * 5);
    /* 向左：珊瑚光點由右往左掃 */
    if (mode === 'L' || mode === 'X') {
      const f = mod(t * 0.55, 1), gx = lerp(xs[8] + 20, xs[0] - 20, ease(f));
      C3.withA(c, a * Math.sin(Math.PI * f), () => W5.glow(c, gx, FB.y, 46, REV, 0.45));
    }
    parts.forEach((p, i) => {
      if (p == null) {
        const L2 = mode === 'L' || mode === 'X';
        C3.eqArrows(c, xs[i], FB.y, AW, { a, fw: L2 ? 0.45 : 0.85, rv: L2 ? 1 : 0.85, lw: 4, gap: 7, pulse: L2 ? pl : 0.3 + 0.2 * Math.sin(t * 2),
          fwCol: L2 ? C3.mixHex(FWD, '#0d201a', 0.45) : FWD });
      } else {
        let col = COL.white, ga = 0;
        if (mode === 'H' && i === 6) { col = HP; ga = pl; }
        if (mode === 'L' && (i === 6 || i === 8)) { col = REV; ga = pl; }
        if (mode === 'X' && (i === 2)) { col = CO2C; ga = pl; }
        if (mode === 'X' && (i === 6 || i === 8)) { col = REV; ga = 0.4 * pl; }
        if (ga > 0.02) C3.withA(c, a, () => W5.glow(c, xs[i], FB.y, ws[i] * 0.8 + 10, col, 0.3 * ga));
        T(c, a, p.trim(), xs[i], FB.y, p === ' + ' ? COL.white : col, sz, 'center');
      }
    });
    if (mode === 'X') {   /* CO₂ 往上冒的小泡 */
      for (let q = 0; q < 3; q++) { const f = mod(t * 0.8 + q / 3, 1); C3.withA(c, a * Math.sin(Math.PI * f), () => { c.strokeStyle = CO2C; c.lineWidth = 2; c.beginPath(); c.arc(xs[2] - 8 + q * 8, FB.y - 14 - f * 22, 3 + f * 2, 0, TAU); c.stroke(); }); }
    }
  }

  const titleP = (c, a, str) => P(c, a, str, 280, 58, COL.white, 24, 'center', false, 460);
  const stampAt = (c, k, str, col, slam) => C3.stamp(c, str, 300, 118, col, slam, k, 26, 400);
  function caps(c, k, u, sw, a, b) {
    const so = ease(seg(u, sw - 0.3, sw)), si = ease(seg(u, sw, sw + 0.3));
    C3.caption(c, k * (1 - so) * ease(seg(u, 0.4, 0.9)), a, COL.yellow, 512);
    C3.caption(c, k * si, b, COL.yellow, 512);
  }
  const jit = t => 0.009 * Math.sin(t * 1.7) + 0.005 * Math.sin(t * 4.3);

  /* ───────── 第 1 步：血液 pH 7.35～7.45 ───────── */
  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    scene(c, { t, u, strong: false });
    const n = loupe(c, 1, S1, u, t, { bFadeFrom: S4.end.B, bFadeA: k });
    legend(c, 1, t, n, [0]);
    phMeter(c, 1, 7.40 + jit(t), t, 7.4, 0);
    formula(c, 1, 'E', t);
    titleP(c, k, L('血液 pH 7.35～7.45', 'Blood pH 7.35–7.45'));
    stampAt(c, k, L('血液微鹼性：pH 約 7.35～7.45', 'Slightly basic: pH 7.35–7.45'), GREEN, seg(u, 5.6, 6.2));
    caps(c, k, u, 5.2, L('血漿裡 CO₂、H₂O、H₂CO₃、H⁺、HCO₃⁻ 不斷互相轉換', 'In plasma, CO₂, H₂O, H₂CO₃, H⁺ and HCO₃⁻ keep converting'),
      L('正、逆反應同時進行，pH 穩穩停在 7.35～7.45', 'Both directions run at once; pH stays at 7.35–7.45'));
  }

  /* ───────── 第 2 步：酸性代謝物，H⁺ 變多 ───────── */
  function step2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    scene(c, { t, u, strong: false, hot: ease(seg(u, 0.3, 1.0)), tau: u });
    const n = loupe(c, 1, S2, u, t, {});
    const fl = 1 - clamp01(Math.min.apply(null, IN2.map(v => { const d = u - (v + 0.9); return d < 0 ? 9 : d; })) / 0.45);
    legend(c, 1, t, n, [fl]);
    const hN = C3.smoothSteps(IN2.map(v => [v + 0.9, 1]), u, 0.5);
    const ghost = 7.40 - 0.34 * ease(seg(u, 3.0, 8.5)) + 0.004 * Math.sin(t * 3);
    phMeter(c, 1, 7.40 - 0.016 * hN + jit(t) * 0.6, t, ghost, ease(seg(u, 3.4, 4.0)));
    formula(c, 1, 'H', t);
    P(c, k * ease(seg(u, 0.8, 1.3)), L('細胞放出 H⁺', 'Cells release H⁺'), 140, 404, HP, 22, 'center', false, 250);
    titleP(c, k, L('酸性代謝物：H⁺ 變多', 'Acidic wastes: more H⁺'));
    stampAt(c, k, L('酸性代謝物增加', 'Acidic wastes increase'), HP, seg(u, 1.8, 2.4));
    caps(c, k, u, 5.8, L('細胞代謝產生酸性物質，H⁺ 進入血液', 'Cell metabolism makes acids; H⁺ enters the blood'),
      L('H⁺ 變多，pH 往酸性那側下降；虛線＝若沒有緩衝', 'More H⁺: pH drops toward acidic; dashed = with no buffer'));
  }

  /* ───────── 第 3 步：HCO₃⁻ 接住 H⁺，向左 ───────── */
  function step3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    scene(c, { t, u, strong: false, hot: 1 - ease(seg(u, 0, 2.5)), tau: u + 11, u3: u });
    const n = loupe(c, 1, S3, u, t, {});
    legend(c, 1, t, n, [0]);
    const caught = C3.smoothSteps(L3.map(v => [v + 0.3 * D, 1]), u, 0.5);
    const ph = 7.40 - 0.016 * 6 + 0.016 * caught + jit(t) * 0.6;
    phMeter(c, 1, ph, t, 7.06 + 0.004 * Math.sin(t * 3), 1 - ease(seg(u, 9.6, 10.6)));
    formula(c, 1, 'L', t);
    titleP(c, k, L('HCO₃⁻ 接住 H⁺：向左', 'HCO₃⁻ catches H⁺: shift left'));
    stampAt(c, k, L('平衡向左：H⁺ 被 HCO₃⁻ 接住', 'Shift left: HCO₃⁻ catches H⁺'), REV, seg(u, 6.4, 7.0));
    caps(c, k, u, 6.0, L('HCO₃⁻ 撞上 H⁺ → H₂CO₃ → CO₂ + H₂O', 'HCO₃⁻ meets H⁺ → H₂CO₃ → CO₂ + H₂O'),
      L('多出來的 H⁺ 被接走，pH 回到安全範圍', 'The extra H⁺ is taken up; pH returns to the safe range'));
  }

  /* ───────── 第 4 步：肺呼出 CO₂，pH 回穩 ───────── */
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    scene(c, { t, u, strong: true });
    const n = loupe(c, 1, S4, u, t, {});
    const fl = 1 - clamp01(Math.min.apply(null, IN4.map(v => { const d = u - (v + 0.9); return d < 0 ? 9 : d; })) / 0.45);
    legend(c, 1, t, n, [fl]);
    /* 放大鏡 → 肺泡：CO₂ 被帶走 */
    C3.curveArrow(c, LX + 88, LY - 52, 520, 250, 560, 222, CO2C, { k: ease(seg(u, 0.4, 1.2)), lw: 4, dash: [8, 6], a: 0.6 + 0.3 * Math.sin(t * 3) });
    const dip = IN4.reduce((acc, v, i) => acc + 0.012 * bump(u, v + 0.7, L4[i] + D * 0.3 + 0.8), 0);
    phMeter(c, 1, 7.40 - dip + jit(t) * 0.5, t, 7.4, 0);
    formula(c, 1, 'X', t);
    P(c, k * ease(seg(u, 1.0, 1.5)), L('CO₂ 隨呼氣排出', 'CO₂ breathed out'), 672, 262, CO2C, 22, 'center', false, 220);
    titleP(c, k, L('肺呼出 CO₂：pH 回穩', 'Lungs exhale CO₂: pH steadies'));
    stampAt(c, k, L('肺把 CO₂ 呼出去，pH 穩定', 'Lungs exhale CO₂; pH holds'), GREEN, seg(u, 6.0, 6.6));
    caps(c, k, u, 5.4, L('血液流到肺泡，CO₂ 穿過肺泡壁，隨呼氣排出', 'At the alveolus, CO₂ crosses the wall and is breathed out'),
      L('CO₂ 變少，平衡持續向左消耗 H⁺，pH 維持穩定', 'Less CO₂ keeps the shift to the left, using up H⁺; pH holds steady'));
  }

  W5.register('blood', {
    canvas: 'cvs-blood',
    steps: [11, 11, 11, 12],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
