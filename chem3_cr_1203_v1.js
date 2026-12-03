/* ==================================================================
   chem3_cr_1203_v1.js ｜ 濃度如何破壞平衡：鉻酸根與二鉻酸根（cvs-cr，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。
   畫面（第 1～3 步）：左＝實驗桌上的燒杯（溶液顏色隨 Cr₂O₇²⁻ 比例在黃 ↔ 橘紅之間連續變化）、滴管（垂直、不畫手）、
         兩瓶試劑「酸 H⁺」「鹼 OH⁻」；中＝放大鏡（7 個「反應位置」：兩個黃色 CrO₄²⁻ 或一個橘紅雙核 Cr₂O₇²⁻；
         游離 H⁺ 小球、背景水分子）；右＝圖例與 H⁺ 個數計數器；底部＝R正（青）／R逆（珊瑚）速率橫條＋天平式 ⇌（依速率差傾斜）。
   四步（steps [11,11,11,12]）：
     1 黃橘混合的平衡 — 杯中是黃橘之間的顏色；放大鏡裡 2 個 CrO₄²⁻＋2 個 H⁺ 結合成 Cr₂O₇²⁻ 並放出 H₂O（青閃光），
       另一處 Cr₂O₇²⁻＋H₂O 分解回 2 個 CrO₄²⁻、放出 2 個 H⁺（珊瑚閃光），兩者輪流發生、橘紅個數不變；
       R正、R逆橫條等長、⇌ 水平；字幕先是反應式，再「R正＝R逆，顏色維持不變」；字籤「R正 ＝ R逆」。
     2 滴入酸：H⁺ 增加 — 滴管從酸瓶移到杯口正上方，滴 3 滴；放大鏡上方每滴落下 4 個 H⁺，H⁺ 計數 4→16；
       R正 橫條隨每滴立刻拉長，黃色大量結合成橘紅（橘紅位置 3→6），杯子漸變橘紅；R逆 隨橘紅變多慢慢變長；⇌ 向右傾；字籤「平衡向右 →」。
     3 滴入鹼：H⁺ 被中和 — 滴管改吸鹼液、滴 3 滴；OH⁻ 從上方進入撞上 H⁺（白閃光＋H₂O 出現），H⁺ 計數驟降到 2 再到 0；
       R正 橫條每滴縮短、R逆 相對較長；橘紅分解成黃色（橘紅 6→1），分解放出的 H⁺ 也立刻被多餘的 OH⁻ 中和；杯子漸變黃；⇌ 向左傾；字籤「← 平衡向左」。
     4 兩個速率的競爭 — 左右兩面板並排：左「加酸」（放大鏡持續有結合／分解，結合較多；R正 > R逆、⇌ 往右傾、「平衡向右（橘紅）」），
       右「加鹼」（分解較多；R逆 > R正、⇌ 往左傾、「平衡向左（黃）」）；下方字籤「勒沙特列原理＝正、逆反應速率的即時競爭」。
   【示意／簡化（黃區）】
     ① 放大鏡只畫 7 個「反應位置」、16 個以內的 H⁺ 與少量水分子；離子個數、大小、速度皆為示意，不代表真實濃度比例。
     ② Cr₂O₇²⁻ 畫成「兩個 Cr 核以一個 O 相連」的平面示意；CrO₄²⁻ 畫成中心 Cr＋四個 O 的平面示意。
     ③ 滴數（各 3 滴）、每滴帶進 4 個 H⁺／3、3、2 個 OH⁻、顏色由黃變橘紅（約 8 秒）的時間，皆為示意壓縮；
        溶液顏色＝橘紅位置個數的線性內插（1 個＝純黃、6 個＝純橘紅），不是真實吸光度。
     ④ 速率橫條 R正／R逆 的長度為示意曲線（加酸後 R正 先跳升、再隨 CrO₄²⁻ 消耗回落；R逆 隨 Cr₂O₇²⁻ 增加慢慢上升；加鹼相反），
        不是由速率定律算出的數值；第 4 步兩面板的速率條為固定示意值（加酸 R正 0.82／R逆 0.50；加鹼 R正 0.24／R逆 0.56）。
     ⑤ 酸瓶、鹼瓶、滴管內液體加了淡淡的橘紅／青色只為辨識；真實的稀酸、稀鹼是無色的。
     ⑥ 加鹼後「分解放出的 H⁺ 立刻被多餘 OH⁻ 中和」、第 3 步後段 H⁺ 為 0 是示意（真實水溶液中 H⁺ 不會真的變成 0，只是極少）。
     ⑦ 正反應畫成「2 個 CrO₄²⁻ 與 2 個 H⁺ 同時相撞」的一步完成，只為看清計量關係；真實反應有中間步驟（HCrO₄⁻ 等）未畫。
     ⑧ 天平式 ⇌ 的傾斜角＝(R正 − R逆) 的示意比例。
   draw 為時間純函式（只看 s.n / s.u / s.t / s.k）；所有結合／分解／中和事件在載入時依固定時間表與 W5.hash 排定；不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;

  /* ── 版面 ── */
  const BENCH = 372;
  const BKX = 310, BKW = 170, BKH = 160;                     /* 燒杯 */
  const BTA = 62, BTB = 168, BTW = 62, BTH = 120;            /* 酸瓶、鹼瓶 */
  const TIPB = BENCH - BTH - 14, TIPH = BENCH - BKH - 16;    /* 滴管尖：瓶口上方／杯口上方 */
  const LX = 640, LY = 236, LR = 140;                        /* 放大鏡 */
  const GX = 800;                                            /* 圖例 */
  const RP = { x: 440, y: 390, w: 504, h: 88 };              /* 速率面板 */
  const ACID = '#ffb59c', BASE = '#9ae6ff';                  /* 試劑辨識色（示意） */

  /* ── 放大鏡場景引擎（單位：以放大鏡中心為原點、半徑 140）── */
  const D = 1.1, NS = 7;
  const SITE = [[0, 0]].concat([0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * TAU / 6 + 0.5) * 84, Math.sin(i * TAU / 6 + 0.5) * 84]));
  const sitePos = (s, t) => { const j = C3.jig(40 + s, t, 6); return { x: SITE[s][0] + j.x, y: SITE[s][1] + j.y }; };
  const siteAng = (s, t) => hash(s * 4.1 + 2) * TAU + (hash(s * 2.3 + 9) - 0.5) * 0.9 * t;
  const poolPos = (j, t) => C3.bounce(500 + j, t, -104, -104, 104, 104, 24);

  function makeScene(cfg) {
    const orange = cfg.init.slice(), busy = new Array(NS).fill(-99), siteEv = [];
    for (let i = 0; i < NS; i++) siteEv.push([]);
    const evs = cfg.ev.map(p => ({ u: p[0], ty: p[1] })).sort((a, b) => a.u - b.u);
    evs.forEach((e, n) => {
      const cand = [];
      for (let s = 0; s < NS; s++) if (busy[s] < e.u && orange[s] === (e.ty === 'R')) cand.push(s);
      if (!cand.length) { e.skip = true; return; }
      const s = cand[Math.floor(hash(cfg.seed * 7.1 + n * 3.3) * cand.length)];
      e.site = s; e.dir = hash(cfg.seed * 1.7 + n * 5.9) * TAU; orange[s] = !orange[s]; busy[s] = e.u + D + 0.25; siteEv[s].push(e);
      if (e.ty === 'R' && cfg.neutR) e.neutR = true;
    });
    const pe = [];
    (cfg.acid || []).forEach(td => { for (let i = 0; i < 4; i++) pe.push({ t: td + 0.55 + i * 0.16, d: 1, k: 'spawn', ox: -36 + 24 * i }); });
    (cfg.base || []).forEach((td, a) => { for (let i = 0; i < cfg.baseN[a]; i++) pe.push({ t: td + 0.95 + i * 0.3, d: -1, k: 'neut', ox: -30 + 30 * i }); });
    evs.forEach(e => {
      if (e.skip) return;
      if (e.ty === 'F') pe.push({ t: e.u, d: -2, k: 'take', e });
      else if (!e.neutR) pe.push({ t: e.u + D, d: 2, k: 'give', e });
    });
    pe.sort((a, b) => a.t - b.t);
    let n = cfg.pool0;
    pe.forEach(p => { p.j = p.d < 0 ? [n - 1, n - 2].slice(0, -p.d) : [n, n + 1].slice(0, p.d); n += p.d; p.e && (p.e.j = p.j); });
    const cnt0 = cfg.init.filter(Boolean).length;
    const cev = evs.filter(e => !e.skip).map(e => [e.u + 0.6 * D, e.ty === 'F' ? 1 : -1]);
    return { cfg, evs, siteEv, pe, pool0: cfg.pool0, poolEnd: n, endState: orange, cnt0, cev };
  }
  const poolN = (S, u) => { let n = S.pool0; for (const p of S.pe) if (p.t <= u) n += p.d; return n; };
  const orangeSm = (S, u) => S.cnt0 + C3.smoothSteps(S.cev, u, 0.55);
  const orangeAt = (S, s, u) => { let o = S.cfg.init[s]; for (const e of S.siteEv[s]) if (e.u + 0.6 * D <= u) o = !o; return o; };
  const bump = (k, a, b) => { const m = (a + b) / 2; return k < a || k > b ? 0 : k < m ? ease((k - a) / (m - a)) : 1 - ease((k - m) / (b - m)); };

  /* 第 1 步：平衡，結合與分解輪流 */
  const SC1 = makeScene({ seed: 1, init: [false, true, false, true, false, true, false], pool0: 4,
    ev: [[1.0, 'F'], [1.7, 'R'], [3.0, 'F'], [3.6, 'R'], [5.0, 'F'], [5.7, 'R'], [7.0, 'F'], [7.6, 'R'], [9.0, 'F'], [9.6, 'R']] });
  /* 第 2 步：加酸（3 滴，每滴 4 個 H⁺） */
  const DROPS = [1.7, 2.6, 3.5];
  const SC2 = makeScene({ seed: 2, init: SC1.endState, pool0: SC1.poolEnd, acid: DROPS,
    ev: [[2.7, 'F'], [3.5, 'F'], [4.4, 'F'], [5.6, 'R'], [6.3, 'F'], [7.6, 'R'], [8.1, 'F'], [9.2, 'R'], [9.7, 'F']] });
  /* 第 3 步：加鹼（3 滴，OH⁻ 3、3、2 個；分解放出的 H⁺ 被多餘 OH⁻ 中和） */
  const SC3 = makeScene({ seed: 3, init: SC2.endState, pool0: SC2.poolEnd, base: DROPS, baseN: [3, 3, 2], neutR: true,
    ev: [[2.5, 'R'], [3.3, 'R'], [4.1, 'R'], [5.0, 'R'], [6.3, 'F'], [7.3, 'R'], [8.7, 'R'], [9.9, 'R']] });
  /* 第 4 步：兩面板 */
  const SC4A = makeScene({ seed: 4, init: [false, true, false, true, false, true, false], pool0: 12,
    ev: [[1.0, 'F'], [2.3, 'F'], [3.4, 'R'], [4.4, 'F'], [5.8, 'F'], [7.0, 'R'], [8.0, 'F'], [9.4, 'R'], [10.3, 'F']] });
  const SC4B = makeScene({ seed: 5, init: [true, true, false, true, true, true, true], pool0: 4, neutR: true,
    ev: [[1.0, 'R'], [2.3, 'R'], [3.6, 'F'], [4.8, 'R'], [6.0, 'R'], [7.0, 'F'], [8.2, 'R'], [9.6, 'R']] });

  /* ── 畫一個場景（在目前座標系：原點＝放大鏡中心）── */
  function paintScene(c, S, u, t, o) {
    o = o || {};
    const kmix = clamp01((orangeSm(S, u) - 1) / 5);
    c.fillStyle = C3.rgba(C3.mixHex(COL.CrO4, COL.Cr2O7, kmix), 0.13); c.fillRect(-150, -150, 300, 300);
    /* 背景水分子 */
    for (let i = 0; i < 9; i++) { const q = C3.bounce(700 + i, t, -122, -122, 122, 122, 16); C3.h2o(c, q.x, q.y, 5.5, t * 0.7 + i, { a: 0.4 }); }
    /* 多餘的 OH⁻（加鹼後） */
    if (o.ohFree) for (let i = 0; i < o.ohFree[1]; i++) {
      const a = ease(seg(u, o.ohFree[0] + i * 0.4, o.ohFree[0] + i * 0.4 + 0.5)); if (a <= 0.02) continue;
      const q = C3.bounce(820 + i, t, -110, -110, 110, 110, 30); C3.oh(c, q.x, q.y, 8, { a });
    }
    const flashes = [];
    /* 反應位置 */
    for (let s = 0; s < NS; s++) {
      const p = sitePos(s, t), an = siteAng(s, t), ux = Math.cos(an), uy = Math.sin(an);
      const e = S.siteEv[s].find(v => u >= v.u && u < v.u + D);
      const pair = (d, a, glow) => {
        C3.cro4(c, p.x - ux * d, p.y - uy * d, 10, { a, rot: an, glow, glowA: 0.45 });
        C3.cro4(c, p.x + ux * d, p.y + uy * d, 10, { a, rot: -an, glow, glowA: 0.45 });
      };
      if (!e) { if (orangeAt(S, s, u)) C3.cr2o7(c, p.x, p.y, 12, an); else pair(18, 1); continue; }
      const k = (u - e.u) / D;
      if (e.ty === 'F') {
        const d = lerp(18, 7, ease(seg(k, 0, 0.5))), ra = 1 - ease(seg(k, 0.5, 0.68)), rp = ease(seg(k, 0.5, 0.75));
        pair(d, ra, k < 0.55 ? COL.fwd : null);
        const sc = 1 + 0.25 * Math.sin(Math.PI * seg(k, 0.5, 0.95));
        C3.cr2o7(c, p.x, p.y, 12 * sc, an, { a: rp });
        flashes.push([p.x, p.y, bump(k, 0.42, 0.85), COL.fwd]);
      } else {
        const sh = seg(k, 0, 0.42) * (1 - seg(k, 0.42, 0.5));
        const rp = 1 - ease(seg(k, 0.4, 0.55)), ra = ease(seg(k, 0.4, 0.55));
        C3.cr2o7(c, p.x + Math.sin(t * 70) * 2.6 * sh, p.y + Math.cos(t * 61) * 2 * sh, 12, an, { a: rp, glow: COL.rev, glowA: 0.5 * sh, glowR: 3.5 });
        pair(lerp(7, 18, ease(seg(k, 0.45, 1))), ra);
        flashes.push([p.x, p.y, bump(k, 0.3, 0.68), COL.rev]);
      }
    }
    /* H₂O 產物／反應物（正反應放出、逆反應吸入） */
    S.evs.forEach(e => {
      if (e.skip) return;
      const p = sitePos(e.site, t), dx = Math.cos(e.dir), dy = Math.sin(e.dir);
      if (e.ty === 'F') {
        const t0 = e.u + 0.6 * D; if (u < t0 || u > e.u + D + 1.1) return;
        const m = ease(seg(u, t0, e.u + D + 0.3)), a = seg(u, t0, t0 + 0.12) * (1 - seg(u, e.u + D + 0.3, e.u + D + 1.1));
        C3.h2o(c, p.x + dx * lerp(8, 44, m), p.y + dy * lerp(8, 44, m), 7, e.dir, { a, glow: COL.fwd, glowA: 0.3 });
      } else {
        if (u < e.u - 0.3 || u > e.u + 0.5 * D) return;
        const m = ease(seg(u, e.u - 0.3, e.u + 0.4 * D)), a = seg(u, e.u - 0.3, e.u - 0.1) * (1 - seg(u, e.u + 0.4 * D, e.u + 0.5 * D));
        C3.h2o(c, p.x + dx * lerp(46, 6, m), p.y + dy * lerp(46, 6, m), 7, e.dir, { a });
      }
    });
    /* 游離 H⁺ */
    const n = poolN(S, u);
    for (let j = 0; j < n; j++) { const q = poolPos(j, t); C3.hp(c, q.x, q.y, 8); }
    /* 飛行中的粒子 */
    S.pe.forEach(pv => {
      if (pv.k === 'take') {
        const e = pv.e, k = (u - e.u) / (0.55 * D); if (k < 0 || k >= 1) return;
        const p = sitePos(e.site, t), an = siteAng(e.site, t);
        pv.j.forEach((j, q) => {
          const st = poolPos(j, t), sg = q ? 1 : -1, tx = p.x - Math.sin(an) * 10 * sg, ty = p.y + Math.cos(an) * 10 * sg, m = ease(k);
          C3.hp(c, lerp(st.x, tx, m), lerp(st.y, ty, m), 8, { a: 1 - seg(k, 0.85, 1), glow: COL.fwd });
        });
      } else if (pv.k === 'give') {
        const e = pv.e, k = (u - (e.u + 0.45 * D)) / (0.55 * D); if (k < 0 || k >= 1) return;
        const p = sitePos(e.site, t);
        pv.j.forEach(j => { const en = poolPos(j, t), m = ease(k); C3.hp(c, lerp(p.x, en.x, m), lerp(p.y, en.y, m), 8, { a: seg(k, 0, 0.15), glow: COL.rev }); });
      } else if (pv.k === 'spawn') {
        const k = (u - (pv.t - 0.6)) / 0.6; if (k < 0 || k >= 1) return;
        const en = poolPos(pv.j[0], t), m = ease(k);
        C3.hp(c, lerp(pv.ox, en.x, m), lerp(-150, en.y, m), 8, { a: seg(k, 0, 0.2), glow: COL.Hp });
      } else if (pv.k === 'neut') {
        const k = (u - (pv.t - 0.7)) / 0.7, en = poolPos(pv.j[0], t);
        if (k >= 0 && k < 1) { const m = ease(k); C3.oh(c, lerp(pv.ox, en.x, m), lerp(-150, en.y, m), 8, { a: seg(k, 0, 0.2) }); }
        const age = u - pv.t;
        if (age >= 0 && age < 1.1) {
          C3.h2o(c, en.x, en.y - age * 12, 7, t, { a: 1 - seg(age, 0.5, 1.1), glow: '#ffffff', glowA: 0.3 * (1 - seg(age, 0, 0.6)) });
          flashes.push([en.x, en.y, bump(age, -0.15, 0.45), '#f6f3ea']);
        }
      }
    });
    /* 加鹼時：分解放出的 H⁺ 被 OH⁻ 中和 */
    S.evs.forEach(e => {
      if (!e.neutR) return;
      const age = u - (e.u + D), p = sitePos(e.site, t), an = siteAng(e.site, t);
      [1, -1].forEach(sg => {
        const dx = -Math.sin(an) * sg, dy = Math.cos(an) * sg;
        const ex = p.x + dx * 44, ey = p.y + dy * 44;
        const k = (u - (e.u + 0.45 * D)) / (0.55 * D);
        if (k >= 0 && k < 1) C3.hp(c, lerp(p.x, ex, ease(k)), lerp(p.y, ey, ease(k)), 8, { a: seg(k, 0, 0.15), glow: COL.rev });
        const k2 = (u - (e.u + 0.3 * D)) / (0.7 * D), dl = Math.hypot(ex, ey) || 1, sx = ex / dl * 150, sy = ey / dl * 150;
        if (k2 >= 0 && k2 < 1) C3.oh(c, lerp(sx, ex, ease(k2)), lerp(sy, ey, ease(k2)), 8, { a: seg(k2, 0, 0.2) });
        if (age >= 0 && age < 1.1) {
          C3.h2o(c, ex, ey - age * 12, 7, t, { a: 1 - seg(age, 0.5, 1.1) });
          flashes.push([ex, ey, bump(age, -0.15, 0.45), '#f6f3ea']);
        }
      });
    });
    flashes.forEach(f => C3.flash(c, f[0], f[1], f[2], f[3], 24));
  }

  /* ── 速率（示意曲線）── */
  const wob = t => 0.018 * Math.sin(t * 2.3) + 0.01 * Math.sin(t * 5.1);
  function rates(n, u, t) {
    const w = wob(t);
    if (n === 1) return { f: 0.45 + w, r: 0.45 + w };
    if (n === 2) {
      const h = C3.smoothSteps(DROPS.map(d => [d + 0.6, 1]), u, 0.3);
      return { f: 0.45 + 0.16 * h * Math.exp(-Math.max(0, u - 4.1) / 7) + w, r: 0.45 + 0.15 * (1 - Math.exp(-Math.max(0, u - 2.7) / 3.5)) + w * 0.8 };
    }
    const h = C3.smoothSteps(DROPS.map(d => [d + 1.0, 1]), u, 0.3);
    return { f: 0.62 - 0.15 * h * Math.exp(-Math.max(0, u - 4.4) / 12) + w * 0.8, r: 0.59 - 0.22 * (1 - Math.exp(-Math.max(0, u - 2.4) / 3.5)) + w };
  }
  const tilt = R => Math.max(-0.32, Math.min(0.32, (R.f - R.r) * 0.9));

  /* ── 左：桌上器材 ── */
  function bottles(c, t, act) {
    [[BTA, ACID, L('酸 H⁺', 'Acid H⁺'), COL.Hp, 'a'], [BTB, BASE, L('鹼 OH⁻', 'Base OH⁻'), COL.OH, 'b']].forEach(B => {
      if (act === B[4]) W5.glow(c, B[0], BENCH - 50, 66, B[3], 0.18 + 0.1 * Math.sin(t * 6));
      C3.bottle(c, B[0], BENCH, BTW, BTH, { level: 0.6, liq: C3.rgba(B[1], 0.18), liq2: C3.rgba(B[1], 0.3), t: t + B[0] });
      T(c, 1, B[2], B[0], BENCH + 34, B[3], 22, 'center', false, 108);
    });
  }
  function beaker(c, S, u, t, drops) {
    const km = clamp01((orangeSm(S, u) - 1) / 5), col = C3.mixHex(COL.CrO4, COL.Cr2O7, km);
    W5.glow(c, BKX, BENCH - 50, 120, col, 0.14 + 0.04 * Math.sin(t * 2));
    const bk = C3.beaker(c, BKX, BENCH, BKW, BKH, { level: 0.68, liq: C3.rgba(col, 0.84), t });
    (drops || []).forEach(td => {
      const ra = (u - td - 0.35) / 0.9;
      if (ra >= 0 && ra < 1) {
        c.save(); c.strokeStyle = 'rgba(246,243,234,' + (0.75 * (1 - ra)).toFixed(3) + ')'; c.lineWidth = 2.4;
        c.beginPath(); c.ellipse(BKX, bk.surfY + 1, 8 + 46 * ease(ra), 3 + 8 * ease(ra), 0, 0, TAU); c.stroke(); c.restore();
      }
    });
    return bk;
  }
  /* 滴管：fromX 瓶子上方 → 杯口正上方；drops 為滴下時刻 */
  function dropper(c, u, fromX, liq, drops, bk, o) {
    o = o || {};
    const mv = o.park ? 0 : ease(seg(u, 0.75, 1.45));
    const x = lerp(fromX, BKX, mv);
    const tip = o.park ? TIPB : (u < 0.75 ? lerp(TIPB, TIPH, ease(seg(u, 0.2, 0.7))) : TIPH);
    let sq = 0, used = 0;
    (drops || []).forEach(td => { sq = Math.max(sq, bump(u, td - 0.4, td + 0.12)); if (u > td) used++; });
    C3.dropper(c, x, tip, { len: 96, squeeze: sq, liq: C3.rgba(liq, 0.8), fill: 0.55 - 0.12 * used });
    (drops || []).forEach(td => {
      const k = (u - td) / 0.35;
      if (k >= 0 && k < 1) C3.drop(c, x, C3.dripY(k, tip + 4, bk.surfY - 2), 5, C3.rgba(liq, 0.95), 1);
    });
  }

  /* ── 右：圖例、H⁺ 計數器 ── */
  function legend(c, a, t, n, nFlash) {
    const items = [
      ['CrO₄²⁻', COL.CrO4, (x, y) => C3.cro4(c, x, y, 9, { rot: t * 0.6 })],
      ['Cr₂O₇²⁻', '#ff8a5c', (x, y) => C3.cr2o7(c, x, y, 8, 0.3 * Math.sin(t))],
      ['H⁺', COL.Hp, (x, y) => C3.hp(c, x, y, 9)],
      ['OH⁻', COL.OH, (x, y) => C3.oh(c, x - 3, y + 2, 8)],
      ['H₂O', COL.water, (x, y) => C3.h2o(c, x, y, 7, -Math.PI / 2 + 0.3 * Math.sin(t * 1.3))]
    ];
    C3.withA(c, a, () => {
      items.forEach((it, i) => { const y = 112 + i * 44; it[2](GX + 22, y); });
    });
    items.forEach((it, i) => T(c, a, it[0], GX + 46, 112 + i * 44, it[1], 22, 'left', true, 98));
    C3.counter(c, GX, 352, 144, 'H⁺', n, COL.Hp, { a, h: 46, size: 26, flash: nFlash });
  }
  function hFlash(S, u) {
    let best = Infinity; for (const p of S.pe) if (p.t <= u && u - p.t < best) best = u - p.t;
    return 1 - clamp01(best / 0.45);
  }

  /* ── 底部：速率面板 ── */
  function ratePanel(c, a, R, t) {
    if (a <= 0.02) return;
    C3.panel(c, RP.x, RP.y, RP.w, RP.h, { a, bg: 'rgba(11,26,21,0.78)' });
    const y1 = RP.y + 24, y2 = RP.y + 64, bx = RP.x + 92, bw = 278;
    T(c, a, L('R正', 'R fwd'), RP.x + 16, y1, COL.fwd, 22, 'left', false, 72);
    T(c, a, L('R逆', 'R rev'), RP.x + 16, y2, COL.rev, 22, 'left', false, 72);
    C3.meterBar(c, bx, y1 - 11, bw, 22, R.f, COL.fwd, { a });
    C3.meterBar(c, bx, y2 - 11, bw, 22, R.r, COL.rev, { a });
    const mx = Math.max(R.f, R.r);
    C3.tiltEq(c, RP.x + RP.w - 64, RP.y + 34, 96, tilt(R), { a, fw: R.f / mx, rv: R.r / mx, lw: 5, gap: 9, ph: 22, pulse: 0.5 + 0.5 * Math.sin(t * 4) });
  }

  /* ── 放大鏡（第 1～3 步）── */
  function mainLoupe(c, S, u, t, o) {
    C3.loupe(c, LX, LY, LR, 1, cc => {
      cc.save(); cc.translate(LX, LY); paintScene(cc, S, u, t, o); cc.restore();
    }, { from: [BKX + 50, BENCH - 70], rim: COL.yellow, handle: false });
  }

  function stage(c, s, S, R, o) {
    const u = s.u, t = s.t;
    C3.backdrop(c, { bench: BENCH });
    bottles(c, t, o.act);
    const bk = beaker(c, S, u, t, o.drops);
    mainLoupe(c, S, u, t, o.loupe);
    dropper(c, u, o.fromX, o.liq, o.drops, bk, { park: o.park });
    legend(c, 1, t, poolN(S, u), hFlash(S, u));
    ratePanel(c, 1, R, t);
  }
  const titleP = (c, a, str) => P(c, a, str, 640, 58, COL.white, 24, 'center', false, 600);

  /* ───────── 第 1 步 ───────── */
  function step1(c, s) {
    const u = s.u, k = s.k, R = rates(1, u, s.t);
    stage(c, s, SC1, R, { fromX: BTA, liq: ACID, park: true });
    titleP(c, k, L('黃橘混合的平衡', 'Yellow–orange equilibrium'));
    C3.stamp(c, L('R正 ＝ R逆', 'R fwd = R rev'), 215, 452, COL.eq, seg(u, 5.6, 6.2), k, 26, 390);
    const sw = ease(seg(u, 5.7, 6.0)), so = ease(seg(u, 5.4, 5.7));
    C3.caption(c, k * (1 - so), L('2CrO₄²⁻(黃) + 2H⁺ ⇌ Cr₂O₇²⁻(橘紅) + H₂O', '2CrO₄²⁻(yellow) + 2H⁺ ⇌ Cr₂O₇²⁻(orange-red) + H₂O'), COL.yellow, 508);
    C3.caption(c, k * sw, L('黃色、橘紅不斷互相轉換，但 R正＝R逆，顏色維持不變', 'Yellow and orange-red keep converting, but R fwd = R rev, so the color holds'), COL.yellow, 508);
  }

  /* ───────── 第 2 步 ───────── */
  function step2(c, s) {
    const u = s.u, k = s.k, R = rates(2, u, s.t);
    stage(c, s, SC2, R, { fromX: BTA, liq: ACID, drops: DROPS, act: u < 4 ? 'a' : null });
    titleP(c, k, L('滴入酸：H⁺ 增加', 'Add acid: more H⁺'));
    C3.stamp(c, L('平衡向右 →', 'Shifts right →'), 215, 452, COL.fwd, seg(u, 6.4, 7.0), k, 28, 390);
    const sw = ease(seg(u, 6.9, 7.2)), so = ease(seg(u, 6.6, 6.9));
    C3.caption(c, k * (1 - so) * ease(seg(u, 0.9, 1.4)), L('滴入酸：H⁺ 變多 → 正反應加快 → 黃色結合成橘紅', 'Add acid: more H⁺ → faster forward reaction → yellow joins into orange-red'), COL.yellow, 508);
    C3.caption(c, k * sw, L('R正 > R逆：平衡向右，溶液轉為橘紅色', 'R fwd > R rev: the equilibrium shifts right and turns orange-red'), COL.yellow, 508);
  }

  /* ───────── 第 3 步 ───────── */
  function step3(c, s) {
    const u = s.u, k = s.k, R = rates(3, u, s.t);
    stage(c, s, SC3, R, { fromX: BTB, liq: BASE, drops: DROPS, act: u < 4 ? 'b' : null, loupe: { ohFree: [4.8, 2] } });
    titleP(c, k, L('滴入鹼：H⁺ 被中和', 'Add base: H⁺ neutralized'));
    C3.stamp(c, L('← 平衡向左', '← Shifts left'), 215, 452, COL.rev, seg(u, 6.4, 7.0), k, 28, 390);
    const sw = ease(seg(u, 6.9, 7.2)), so = ease(seg(u, 6.6, 6.9));
    C3.caption(c, k * (1 - so) * ease(seg(u, 0.9, 1.4)), L('滴入鹼：OH⁻ 和 H⁺ 結合成水，H⁺ 驟減 → 正反應變慢', 'Add base: OH⁻ and H⁺ form water, H⁺ drops → the forward reaction slows'), COL.yellow, 508);
    C3.caption(c, k * sw, L('R逆 > R正：橘紅分解回黃色，平衡向左', 'R rev > R fwd: orange-red breaks back into yellow; the equilibrium shifts left'), COL.yellow, 508);
  }

  /* ───────── 第 4 步 ───────── */
  function sidePanel(c, a, x0, S, u, t, o) {
    const W2 = 454, y0 = 84, H2 = 290, cx = x0 + W2 / 2;
    C3.panel(c, x0, y0, W2, H2, { a, bg: 'rgba(11,26,21,0.72)', col: C3.rgba(o.col, 0.7) });
    P(c, a, o.head, cx, y0 + 26, o.col, 22, 'center', false, W2 - 40);
    const lx = x0 + 106, ly = y0 + 160, lr = 94;
    C3.withA(c, a, () => C3.loupe(c, lx, ly, lr, 1, cc => {
      cc.save(); cc.translate(lx, ly); cc.scale(lr / LR, lr / LR); paintScene(cc, S, u, t, {}); cc.restore();
    }, { rim: o.liq, handle: false }));
    const R = o.R, bx = x0 + 300, bw = W2 - 300 - 16, y1 = y0 + 72, y2 = y0 + 110;
    T(c, a, L('R正', 'R fwd'), x0 + 214, y1, COL.fwd, 22, 'left', false, 78);
    T(c, a, L('R逆', 'R rev'), x0 + 214, y2, COL.rev, 22, 'left', false, 78);
    C3.meterBar(c, bx, y1 - 11, bw, 22, R.f, COL.fwd, { a });
    C3.meterBar(c, bx, y2 - 11, bw, 22, R.r, COL.rev, { a });
    const mx = Math.max(R.f, R.r);
    C3.tiltEq(c, x0 + 330, y0 + 160, 150, tilt(R) * 1.1, { a, fw: R.f / mx, rv: R.r / mx, lw: 6, gap: 11, ph: 24, pulse: 0.5 + 0.5 * Math.sin(t * 4) });
    T(c, a * o.ka, o.cmp, x0 + 330, y0 + 222, o.resCol, 22, 'center', false, 236);
    T(c, a * o.ka, o.res, x0 + 330, y0 + 256, o.resCol, 22, 'center', false, 236);
  }
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k, w = wob(t);
    C3.backdrop(c, {});
    const ka = ease(seg(u, 2.0, 2.6)), kb = ease(seg(u, 0.4, 1.2));
    sidePanel(c, k, 16, SC4A, u, t, { head: L('加酸：H⁺ 增加', 'Acid: more H⁺'), col: COL.Hp, liq: COL.Cr2O7,
      R: { f: 0.82 + w, r: 0.50 + w * 0.7 }, cmp: L('R正 > R逆', 'R fwd > R rev'), res: L('平衡向右（橘紅）', '→ Right (orange-red)'), resCol: COL.fwd, ka });
    sidePanel(c, k * kb, 490, SC4B, u, t, { head: L('加鹼：H⁺ 減少', 'Base: less H⁺'), col: COL.OH, liq: COL.CrO4,
      R: { f: 0.24 + w * 0.6, r: 0.56 + w }, cmp: L('R逆 > R正', 'R rev > R fwd'), res: L('平衡向左（黃）', '← Left (yellow)'), resCol: COL.rev, ka: ease(seg(u, 2.8, 3.4)) });
    P(c, k, L('兩個速率的競爭', 'The rates compete'), 480, 58, COL.white, 24, 'center', false, 600);
    C3.stamp(c, L('勒沙特列原理＝正、逆反應速率的即時競爭', "Le Chatelier's principle = a live race of forward vs. reverse rates"), 480, 426, COL.eq, seg(u, 4.6, 5.3), k, 26, 900);
    C3.caption(c, k * ease(seg(u, 6.2, 6.8)), L('哪一邊的速率暫時較大，平衡就往哪一邊移動，直到 R正 再次等於 R逆', 'Whichever rate is ahead, the equilibrium moves that way until R fwd = R rev again'), COL.yellow, 508);
  }

  W5.register('cr', {
    canvas: 'cvs-cr',
    steps: [11, 11, 11, 12],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
