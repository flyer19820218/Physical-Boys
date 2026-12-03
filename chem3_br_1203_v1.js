/* ==================================================================
   chem3_br_1203_v1.js ｜ 延伸：溴水加酸加鹼（cvs-br，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。本檔不改共用庫，新增的畫法都是檔內區域函式。
   畫面（與 cr 同版面）：左＝實驗桌上的燒杯（溶液顏色深淺＝Br₂ 的量：暗紅 ↔ 澄清無色）、兩瓶試劑「NaOH」「HCl」，
         各有一支滴管懸在瓶口正上方（不畫手，滴管自己移動到杯口正上方、垂直滴下）；
         中＝放大鏡（7 個「反應位置」：暗紅 Br₂ 分子，或「淡色 HBrO＋Br⁻」一組；游離 H⁺、OH⁻、旁觀的 Na⁺／Cl⁻、背景水分子）；
         右＝圖例；底部＝「Br₂ 的量」「H⁺ 的量」兩條量條＋天平式 ⇌（往哪邊傾＝平衡往哪邊移）。
   四步（steps [11,11,11,12]）：
     1 溴水裡的平衡 — 放大鏡裡 Br₂ 被水分子撞上（青閃光）變成 HBrO＋Br⁻ 並放出一個 H⁺；另一處 H⁺ 回頭撞上 HBrO＋Br⁻（珊瑚閃光）
       變回 Br₂＋H₂O；兩者輪流發生，Br₂ 個數不變、杯子維持暗紅；字幕先是反應式，再「正逆反應速率相等，顏色不變」；字籤「只有 Br₂ 是暗紅色」。
     2 滴入 NaOH：中和 H⁺ — NaOH 滴管移到杯口正上方滴 3 滴；每滴有 3 個 OH⁻（青）和 1 個旁觀的 Na⁺ 落入放大鏡；
       OH⁻ 撞上 H⁺ → 白閃光＋生成 H₂O，H⁺ 量條掉到 0；多出來的 OH⁻ 留在溶液裡；後段一個 Br₂ 開始反應；⇌ 往右傾；字籤「H⁺ 被中和，變少了」。
     3 平衡向右：褪色 — NaOH 滴管回到瓶口上方；H⁺ 幾乎沒有，逆反應停擺，Br₂ 一個接一個被水分子變成 HBrO＋Br⁻，
       放出的 H⁺ 一出來就被剩下的 OH⁻ 中和；杯子由暗紅褪成澄清無色、「Br₂ 的量」量條降到 0；字籤「平衡向右，Br₂ 變少」。
     4 滴入 HCl：向左變深 — 接續同一杯，HCl 滴管滴 3 滴（每滴 3 個 H⁺＋1 個旁觀的 Cl⁻）；前兩個 H⁺ 先中和剩下的 OH⁻，
       之後 H⁺ 累積、H⁺ 量條上升；H⁺ 撞上 HBrO＋Br⁻ 變回 Br₂（珊瑚閃光），Br₂ 個數 0→5、杯子轉成比一開始更深的暗紅；⇌ 往左傾；
       字籤「平衡向左，Br₂ 變多」。
   【示意／簡化（黃區）】
     ① 放大鏡只畫 7 個「反應位置」、少量 H⁺／OH⁻／水分子；個數、大小、速度皆為示意，不代表真實濃度比例
        （起始 4 個 Br₂、3 組 HBrO＋Br⁻、3 個 H⁺；最後 5 個 Br₂）。
     ② HBrO 畫成「淡色 H–O–Br 三原子＋淡藍白外暈」表示無色；Br⁻ 用淡粉色小球（共用庫 Br⁻ 色）只為辨識，真實是無色。
     ③ 滴數（各 3 滴）、每滴帶進 3 個 OH⁻／3 個 H⁺、褪色約 6 秒、變深約 7 秒，皆為示意壓縮的時間與數量。
     ④ Na⁺、Cl⁻ 只當旁觀者畫出，而且每滴只畫 1 個（真實是與 OH⁻／H⁺ 等量）。
     ⑤ 溶液顏色＝Br₂ 個數的線性內插（0 個＝澄清、5 個＝最深），不是真實吸光度；溴水真實顏色偏紅棕，依頁面寫「暗紅」。
     ⑥ 第 3 步末 Br₂ 畫成 0 個、H⁺ 為 0 是示意（真實溶液裡只是極少，不會真的變成 0）。
     ⑦ 天平式 ⇌ 的傾斜角是示意：第 2 步依 H⁺ 減少的比例、第 3 步依剩下的 Br₂、第 4 步依 H⁺ 與 HBrO＋Br⁻ 的多寡，不是速率定律算出的數值。
     ⑧ 正反應畫成「1 個 Br₂ 與 1 個 H₂O 相撞」、逆反應畫成「H⁺、Br⁻、HBrO 三者同時相遇」的一步完成，只為看清計量關係。
     ⑨ NaOH、HCl 瓶與滴管內液體加了淡淡的青／橘色只為辨識；真實的稀鹼、稀酸是無色的。
     ⑩ 第 4 步「先中和剩下的 OH⁻」是延續第 3 步留下的 2 個 OH⁻（示意個數）。
   draw 為時間純函式（只看 s.n / s.u / s.t / s.k）；所有反應、中和事件在載入時依固定時間表與 W5.hash 排定；不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;

  /* ── 版面 ── */
  const BENCH = 372;
  const BKX = 310, BKW = 170, BKH = 160;                     /* 燒杯 */
  const BTA = 62, BTB = 168, BTW = 62, BTH = 120;            /* NaOH 瓶、HCl 瓶 */
  const TIPB = BENCH - BTH - 14, TIPH = BENCH - BKH - 16;    /* 滴管尖：瓶口上方／杯口上方 */
  const LX = 640, LY = 236, LR = 140;                        /* 放大鏡 */
  const GX = 800;                                            /* 圖例 */
  const RP = { x: 440, y: 390, w: 504, h: 88 };              /* 量條面板 */
  const BASE = '#9ae6ff', ACID = '#ffe9d6';                  /* 試劑辨識色（示意） */
  const BRTXT = '#ff7a82';                                   /* Br₂ 文字色（暗紅在深底太暗，字用亮一點的紅） */
  const BRMAX = 5, HMAX = 8;
  const DROPS = [1.7, 2.6, 3.5];

  const bump = (k, a, b) => { const m = (a + b) / 2; return k < a || k > b ? 0 : k < m ? ease((k - a) / (m - a)) : 1 - ease((k - m) / (b - m)); };

  /* ── 區域畫法：HBrO（無色：淡色三原子＋淡藍白外暈）── */
  function hbro(c, x, y, r, ang, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (o.glow) W5.glow(c, x, y, r * 3.2, o.glow, o.glowA == null ? 0.5 : o.glowA);
    W5.glow(c, x, y, r * 2.6, COL.N2O4, 0.2);
    const ux = Math.cos(ang), uy = Math.sin(ang), ox = x - ux * r * 0.5, oy = y - uy * r * 0.5;
    C3.atom(c, ox + Math.cos(ang + 2.1) * r * 0.95, oy + Math.sin(ang + 2.1) * r * 0.95, 'H', r * 0.5, { a: 0.85 });
    C3.atom(c, x + ux * r * 0.95, y + uy * r * 0.95, 'Br', r, { col: '#e7c3c6', rim: '#fff4f4', a: 0.78 });
    C3.atom(c, ox, oy, 'O', r * 0.76, { col: '#f6d3ce', rim: '#fff4f4', a: 0.82 });
    c.restore();
  }

  /* ── 放大鏡場景引擎（單位：以放大鏡中心為原點、半徑 140）── */
  const D = 1.1, NS = 7;
  const SITE = [[0, 0]].concat([0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * TAU / 6 + 0.5) * 84, Math.sin(i * TAU / 6 + 0.5) * 84]));
  const sitePos = (s, t) => { const j = C3.jig(40 + s, t, 6); return { x: SITE[s][0] + j.x, y: SITE[s][1] + j.y }; };
  const siteAng = (s, t) => hash(s * 4.1 + 2) * TAU + (hash(s * 2.3 + 9) - 0.5) * 0.9 * t;
  const hPos = (j, t) => C3.bounce(500 + j, t, -96, -96, 96, 96, 26);
  const ohPos = (j, t) => C3.bounce(600 + j, t, -96, -96, 96, 96, 30);
  const spPos = (j, t) => C3.bounce(720 + j, t, -100, -100, 100, 100, 16);

  /* cfg: seed, init[7]（true＝Br₂）, h0, oh0, sp0（旁觀離子種類陣列）, ev[[u,'F'|'R']], drops{times,ion:'OH'|'H',n}, neutR */
  function makeScene(cfg) {
    const st = cfg.init.slice(), busy = new Array(NS).fill(-99), siteEv = [];
    for (let i = 0; i < NS; i++) siteEv.push([]);
    let H = cfg.h0, OH = cfg.oh0; const sp = cfg.sp0.slice();
    const Q = [], evs = [], ins = [], specs = [], chg = [];
    cfg.ev.forEach((p, i) => Q.push({ t: p[0], k: 'site', ty: p[1], n: i }));
    if (cfg.drops) cfg.drops.times.forEach(td => {
      for (let i = 0; i < cfg.drops.n; i++) Q.push({ t: td + 0.55 + i * 0.22, k: 'in', ion: cfg.drops.ion, ox: -44 + 44 * i });
      Q.push({ t: td + 0.6, k: 'spec', kind: cfg.drops.ion === 'OH' ? 'Na' : 'Cl', ox: 70 });
    });
    while (Q.length) {
      Q.sort((a, b) => a.t - b.t || (a.k === 'site') - (b.k === 'site'));
      const q = Q.shift();
      if (q.k === 'site') {
        const want = q.ty === 'F', cand = [];
        for (let s = 0; s < NS; s++) if (busy[s] < q.t && st[s] === want) cand.push(s);
        if (!cand.length || (q.ty === 'R' && H <= 0)) continue;
        const s = cand[Math.floor(hash(cfg.seed * 7.1 + q.n * 3.3) * cand.length)];
        const e = { u: q.t, ty: q.ty, site: s, dir: hash(cfg.seed * 1.7 + q.n * 5.9) * TAU };
        st[s] = !st[s]; busy[s] = q.t + D + 0.3; siteEv[s].push(e); evs.push(e);
        if (q.ty === 'R') { e.j = H - 1; H--; chg.push([q.t, -1, 0]); }
        else Q.push({ t: q.t + 0.45 * D, k: 'give', e });
      } else if (q.k === 'give') {
        const e = q.e;
        if (cfg.neutR && OH > 0) { e.neut = true; e.jo = OH - 1; OH--; chg.push([q.t, 0, -1]); }
        else Q.push({ t: e.u + D, k: 'pushH', e });
      } else if (q.k === 'pushH') { q.e.j = H; H++; chg.push([q.t, 1, 0]); }
      else if (q.k === 'in') {
        const g = { t: q.t, ion: q.ion, ox: q.ox }; ins.push(g);
        const opp = q.ion === 'OH' ? H : OH;
        if (opp > 0) { g.neut = true; g.j = opp - 1; if (q.ion === 'OH') { H--; chg.push([q.t, -1, 0]); } else { OH--; chg.push([q.t, 0, -1]); } }
        else Q.push({ t: q.t + 0.7, k: 'pushIn', g });
      } else if (q.k === 'pushIn') {
        const g = q.g; if (g.ion === 'OH') { g.j = OH; OH++; chg.push([q.t, 0, 1]); } else { g.j = H; H++; chg.push([q.t, 1, 0]); }
      } else if (q.k === 'spec') { specs.push({ t: q.t, kind: q.kind, j: sp.length, ox: q.ox }); sp.push(q.kind); }
    }
    const br0 = cfg.init.filter(Boolean).length;
    return {
      cfg, evs, siteEv, ins, specs, chg, br0, endState: st, hEnd: H, ohEnd: OH, spEnd: sp,
      bev: evs.map(e => [e.u + 0.55 * D, e.ty === 'F' ? -1 : 1]),
      hev: chg.filter(x => x[1]).map(x => [x[0], x[1]])
    };
  }
  const cntH = (S, u) => { let n = S.cfg.h0; for (const x of S.chg) if (x[0] <= u) n += x[1]; return n; };
  const cntOH = (S, u) => { let n = S.cfg.oh0; for (const x of S.chg) if (x[0] <= u) n += x[2]; return n; };
  const brSm = (S, u) => S.br0 + C3.smoothSteps(S.bev, u, 0.5);
  const hSm = (S, u) => S.cfg.h0 + C3.smoothSteps(S.hev, u, 0.3);
  const stateAt = (S, s, u) => { let b = S.cfg.init[s]; for (const e of S.siteEv[s]) if (e.u + 0.55 * D <= u) b = !b; return b; };

  /* 第 1 步：平衡（正、逆輪流） */
  const SC1 = makeScene({ seed: 1, init: [true, false, true, true, false, true, false], h0: 3, oh0: 0, sp0: [],
    ev: [[1.0, 'F'], [1.9, 'R'], [3.0, 'F'], [3.9, 'R'], [5.0, 'F'], [5.9, 'R'], [7.0, 'F'], [7.9, 'R'], [8.9, 'F'], [9.6, 'R']] });
  /* 第 2 步：NaOH 3 滴，每滴 3 個 OH⁻＋1 個 Na⁺ */
  const SC2 = makeScene({ seed: 2, init: SC1.endState, h0: SC1.hEnd, oh0: SC1.ohEnd, sp0: SC1.spEnd, neutR: true,
    drops: { times: DROPS, ion: 'OH', n: 3 }, ev: [[7.6, 'F']] });
  /* 第 3 步：H⁺ 幾乎沒有，正反應把 Br₂ 用完 */
  const SC3 = makeScene({ seed: 3, init: SC2.endState, h0: SC2.hEnd, oh0: SC2.ohEnd, sp0: SC2.spEnd, neutR: true,
    ev: [[1.0, 'F'], [2.6, 'F'], [4.2, 'F'], [5.6, 'F']] });
  /* 第 4 步：HCl 3 滴，每滴 3 個 H⁺＋1 個 Cl⁻；逆反應把 Br₂ 變回來 */
  const SC4 = makeScene({ seed: 4, init: SC3.endState, h0: SC3.hEnd, oh0: SC3.ohEnd, sp0: SC3.spEnd,
    drops: { times: DROPS, ion: 'H', n: 3 }, ev: [[3.7, 'R'], [4.4, 'R'], [5.2, 'R'], [6.1, 'R'], [7.0, 'R'], [8.1, 'F'], [8.9, 'R']] });

  /* ── 畫一個場景（原點＝放大鏡中心）── */
  function paintScene(c, S, u, t) {
    const fr = clamp01(brSm(S, u) / BRMAX);
    c.fillStyle = C3.rgba(COL.Br2, 0.04 + 0.16 * fr); c.fillRect(-150, -150, 300, 300);
    for (let i = 0; i < 8; i++) { const q = C3.bounce(760 + i, t, -122, -122, 122, 122, 15); C3.h2o(c, q.x, q.y, 5.5, t * 0.7 + i, { a: 0.38 }); }
    /* 旁觀離子 Na⁺／Cl⁻ */
    const nsp0 = S.cfg.sp0.length;
    for (let j = 0; j < nsp0; j++) { const q = spPos(j, t); C3.ion(c, q.x, q.y, 8, S.cfg.sp0[j], { a: 0.8 }); }
    S.specs.forEach(g => {
      const k = (u - g.t) / 0.8; if (k < 0) return;
      const en = spPos(g.j, t), m = ease(clamp01(k));
      C3.ion(c, lerp(g.ox, en.x, m), lerp(-150, en.y, m), 8, g.kind, { a: 0.8 * seg(k, 0, 0.2) });
    });
    const flashes = [];
    /* 反應位置 */
    for (let s = 0; s < NS; s++) {
      const p = sitePos(s, t), an = siteAng(s, t), px = Math.cos(an + Math.PI / 2), py = Math.sin(an + Math.PI / 2);
      const prod = (d, a, glow) => {
        hbro(c, p.x - px * d, p.y - py * d, 11, an, { a, glow, glowA: 0.45 });
        C3.ion(c, p.x + px * d, p.y + py * d, 10, 'Br', { a, glow });
      };
      const e = S.siteEv[s].find(v => u >= v.u && u < v.u + D);
      if (!e) { if (stateAt(S, s, u)) C3.br2(c, p.x, p.y, 14, an, { label: true }); else prod(19, 1); continue; }
      const k = (u - e.u) / D;
      if (e.ty === 'F') {
        const sh = seg(k, 0.25, 0.42) * (1 - seg(k, 0.42, 0.5));
        const ra = 1 - ease(seg(k, 0.5, 0.66)), rp = ease(seg(k, 0.5, 0.75));
        C3.br2(c, p.x + Math.sin(t * 70) * 2.4 * sh, p.y + Math.cos(t * 61) * 2 * sh, 14, an, { label: true, a: ra, glow: COL.fwd, glowA: 0.45 * seg(k, 0, 0.4) });
        prod(lerp(7, 19, ease(seg(k, 0.5, 1))), rp);
        flashes.push([p.x, p.y, bump(k, 0.4, 0.82), COL.fwd]);
      } else {
        const ra = 1 - ease(seg(k, 0.5, 0.66)), rp = ease(seg(k, 0.5, 0.75));
        prod(lerp(19, 7, ease(seg(k, 0, 0.5))), ra, COL.rev);
        const sc = 1 + 0.22 * Math.sin(Math.PI * seg(k, 0.5, 0.95));
        C3.br2(c, p.x, p.y, 14 * sc, an, { label: true, a: rp });
        flashes.push([p.x, p.y, bump(k, 0.4, 0.82), COL.rev]);
      }
    }
    /* 正反應吃掉的 H₂O、逆反應放出的 H₂O */
    S.evs.forEach(e => {
      const p = sitePos(e.site, t), dx = Math.cos(e.dir), dy = Math.sin(e.dir);
      if (e.ty === 'F') {
        if (u < e.u - 0.35 || u > e.u + 0.6 * D) return;
        const m = ease(seg(u, e.u - 0.35, e.u + 0.45 * D)), a = seg(u, e.u - 0.35, e.u - 0.1) * (1 - seg(u, e.u + 0.48 * D, e.u + 0.6 * D));
        C3.h2o(c, p.x + dx * lerp(54, 12, m), p.y + dy * lerp(54, 12, m), 8, e.dir, { a, glow: COL.fwd, glowA: 0.35 });
      } else {
        const t0 = e.u + 0.55 * D; if (u < t0 || u > e.u + D + 1.0) return;
        const m = ease(seg(u, t0, e.u + D + 0.3)), a = seg(u, t0, t0 + 0.12) * (1 - seg(u, e.u + D + 0.3, e.u + D + 1.0));
        C3.h2o(c, p.x + dx * lerp(10, 50, m), p.y + dy * lerp(10, 50, m), 8, e.dir, { a, glow: COL.rev, glowA: 0.3 });
      }
    });
    /* 游離 H⁺、OH⁻ */
    const nh = cntH(S, u), no = cntOH(S, u);
    for (let j = 0; j < no; j++) { const q = ohPos(j, t); C3.oh(c, q.x, q.y, 8); }
    for (let j = 0; j < nh; j++) { const q = hPos(j, t); C3.hp(c, q.x, q.y, 8); }
    const neutAt = (x, y, age) => {
      if (age < 0 || age >= 1.1) return;
      C3.h2o(c, x, y - age * 12, 8, t, { a: 1 - seg(age, 0.5, 1.1), glow: '#ffffff', glowA: 0.35 * (1 - seg(age, 0, 0.6)) });
      flashes.push([x, y, bump(age, -0.15, 0.45), '#f6f3ea']);
    };
    /* 逆反應：H⁺ 飛去撞 HBrO＋Br⁻；正反應：放出 H⁺（或被 OH⁻ 中和） */
    S.evs.forEach(e => {
      const p = sitePos(e.site, t);
      if (e.ty === 'R') {
        const k = (u - e.u) / (0.5 * D); if (k < 0 || k >= 1) return;
        const st = hPos(e.j, t), m = ease(k);
        C3.hp(c, lerp(st.x, p.x, m), lerp(st.y, p.y, m), 8, { a: 1 - seg(k, 0.85, 1), glow: COL.rev });
        return;
      }
      const t0 = e.u + 0.45 * D, t1 = e.u + D, k = (u - t0) / (t1 - t0);
      if (e.neut) {
        const ex = p.x - Math.cos(e.dir) * 46, ey = p.y - Math.sin(e.dir) * 46;
        if (k >= 0 && k < 1) {
          const m = ease(k), so = ohPos(e.jo, t);
          C3.hp(c, lerp(p.x, ex, m), lerp(p.y, ey, m), 8, { a: seg(k, 0, 0.15), glow: COL.fwd });
          C3.oh(c, lerp(so.x, ex, m), lerp(so.y, ey, m), 8);
        }
        neutAt(ex, ey, u - t1);
      } else if (k >= 0 && k < 1) {
        const en = hPos(e.j, t), m = ease(k);
        C3.hp(c, lerp(p.x, en.x, m), lerp(p.y, en.y, m), 8, { a: seg(k, 0, 0.15), glow: COL.fwd });
      }
    });
    /* 滴入的 OH⁻／H⁺ */
    S.ins.forEach(g => {
      const k = (u - g.t) / 0.7, isOH = g.ion === 'OH';
      const drawIon = (x, y, o) => isOH ? C3.oh(c, x, y, 8, o) : C3.hp(c, x, y, 8, o);
      const drawOpp = (x, y) => isOH ? C3.hp(c, x, y, 8) : C3.oh(c, x, y, 8);
      if (g.neut) {
        const tm = t - (u - (g.t + 0.7));
        if (k >= 0 && k < 1) {
          const en = isOH ? hPos(g.j, t) : ohPos(g.j, t), m = ease(k);
          drawOpp(en.x, en.y);
          drawIon(lerp(g.ox, en.x, m), lerp(-150, en.y, m), { a: seg(k, 0, 0.2), glow: isOH ? COL.OH : COL.Hp });
        }
        const mp = isOH ? hPos(g.j, tm) : ohPos(g.j, tm);
        neutAt(mp.x, mp.y, u - g.t - 0.7);
      } else if (k >= 0 && k < 1) {
        const en = isOH ? ohPos(g.j, t) : hPos(g.j, t), m = ease(k);
        drawIon(lerp(g.ox, en.x, m), lerp(-150, en.y, m), { a: seg(k, 0, 0.2), glow: isOH ? COL.OH : COL.Hp });
      }
    });
    flashes.forEach(f => C3.flash(c, f[0], f[1], f[2], f[3], 24));
  }

  /* ── 左：桌上器材 ── */
  function bottles(c, t, act) {
    [[BTA, BASE, 'NaOH', COL.OH, 'b'], [BTB, ACID, 'HCl', COL.Hp, 'a']].forEach(B => {
      if (act === B[4]) W5.glow(c, B[0], BENCH - 50, 66, B[3], 0.18 + 0.1 * Math.sin(t * 6));
      C3.bottle(c, B[0], BENCH, BTW, BTH, { level: 0.6, liq: C3.rgba(B[1], 0.18), liq2: C3.rgba(B[1], 0.3), t: t + B[0] });
      T(c, 1, B[2], B[0], BENCH + 34, B[3], 22, 'center', true, 100);
    });
  }
  function beaker(c, S, u, t, drops, dcol) {
    const fr = clamp01(brSm(S, u) / BRMAX), col = C3.mixHex('#d6eef7', '#a3121c', Math.sqrt(fr));
    W5.glow(c, BKX, BENCH - 50, 120, fr > 0.1 ? COL.Br2 : COL.water, 0.06 + 0.12 * fr + 0.04 * Math.sin(t * 2));
    const bk = C3.beaker(c, BKX, BENCH, BKW, BKH, { level: 0.68, liq: C3.rgba(col, lerp(0.24, 0.92, Math.sqrt(fr))), t });
    (drops || []).forEach(td => {
      const ra = (u - td - 0.35) / 0.9;
      if (ra >= 0 && ra < 1) {
        c.save(); c.strokeStyle = C3.rgba(dcol || '#f6f3ea', 0.8 * (1 - ra)); c.lineWidth = 2.4;
        c.beginPath(); c.ellipse(BKX, bk.surfY + 1, 8 + 46 * ease(ra), 3 + 8 * ease(ra), 0, 0, TAU); c.stroke(); c.restore();
      }
    });
    return bk;
  }
  /* 滴管位置：out＝從瓶口上方升起→移到杯口上方；back＝移回瓶口上方→降下 */
  function dropperPos(home, u, mode) {
    if (mode === 'park') return { x: home, tip: TIPB };
    if (mode === 'out') {
      const up = ease(seg(u, 0.2, 0.7)), mv = ease(seg(u, 0.75, 1.45));
      return { x: lerp(home, BKX, mv), tip: lerp(TIPB, TIPH, up) };
    }
    if (mode === 'back') {
      const mv = ease(seg(u, 0.4, 1.4)), dn = ease(seg(u, 1.4, 1.9));
      return { x: lerp(BKX, home, mv), tip: lerp(TIPH, TIPB, dn) };
    }
    return { x: BKX, tip: TIPH };
  }
  function dropper(c, u, home, liq, mode, drops, fill0, bk) {
    const p = dropperPos(home, u, mode);
    let sq = 0, used = 0;
    (drops || []).forEach(td => { sq = Math.max(sq, bump(u, td - 0.4, td + 0.12)); if (u > td) used++; });
    C3.dropper(c, p.x, p.tip, { len: 96, squeeze: sq, liq: C3.rgba(liq, 0.8), fill: fill0 - 0.12 * used });
    (drops || []).forEach(td => {
      const k = (u - td) / 0.35;
      if (k >= 0 && k < 1) C3.drop(c, p.x, C3.dripY(k, p.tip + 4, bk.surfY - 2), 5, C3.rgba(liq, 0.95), 1);
    });
  }

  /* ── 右：圖例 ── */
  function legend(c, a, t, n) {
    const items = [
      ['Br₂', BRTXT, (x, y) => C3.br2(c, x, y, 8, 0.4 * Math.sin(t * 0.8))],
      ['H₂O', COL.water, (x, y) => C3.h2o(c, x, y, 7, -Math.PI / 2 + 0.3 * Math.sin(t * 1.3))],
      ['H⁺', COL.Hp, (x, y) => C3.hp(c, x, y, 9)],
      ['Br⁻', COL.Brm, (x, y) => C3.ion(c, x, y, 9, 'Br')],
      ['HBrO', '#e8eef2', (x, y) => hbro(c, x - 2, y, 7, 0.3 * Math.sin(t))],
      ['OH⁻', COL.OH, (x, y) => C3.oh(c, x - 3, y + 2, 8)],
      ['Na⁺', COL.Na, (x, y) => C3.na(c, x, y, 8)],
      ['Cl⁻', COL.Cl, (x, y) => C3.cl(c, x, y, 8)]
    ].slice(0, n);
    C3.withA(c, a, () => items.forEach((it, i) => it[2](GX + 22, 92 + i * 36)));
    items.forEach((it, i) => T(c, a, it[0], GX + 46, 92 + i * 36, it[1], 22, 'left', true, 98));
  }

  /* ── 底部：量條面板 ── */
  function meterPanel(c, a, br, h, tilt, t) {
    if (a <= 0.02) return;
    C3.panel(c, RP.x, RP.y, RP.w, RP.h, { a, bg: 'rgba(11,26,21,0.78)' });
    const y1 = RP.y + 24, y2 = RP.y + 64, bx = RP.x + 148, bw = 218;
    T(c, a, L('Br₂ 的量', 'Br₂ amount'), RP.x + 14, y1, BRTXT, 22, 'left', false, 124);
    T(c, a, L('H⁺ 的量', 'H⁺ amount'), RP.x + 14, y2, COL.Hp, 22, 'left', false, 124);
    C3.meterBar(c, bx, y1 - 11, bw, 22, br / BRMAX, '#c8333c', { a });
    C3.meterBar(c, bx, y2 - 11, bw, 22, h / HMAX, COL.Hp, { a });
    const tl = Math.max(-0.3, Math.min(0.3, tilt));
    C3.tiltEq(c, RP.x + RP.w - 72, RP.y + 34, 88, tl, { a, fw: tl < 0 ? 1 + tl * 2 : 1, rv: tl > 0 ? 1 - tl * 2 : 1, lw: 5, gap: 9, ph: 22, pulse: 0.5 + 0.5 * Math.sin(t * 4) });
  }

  function stage(c, s, S, o) {
    const u = s.u, t = s.t;
    C3.backdrop(c, { bench: BENCH });
    bottles(c, t, o.act);
    const bk = beaker(c, S, u, t, o.drops, o.dcol);
    C3.loupe(c, LX, LY, LR, 1, cc => { cc.save(); cc.translate(LX, LY); paintScene(cc, S, u, t); cc.restore(); },
      { from: [BKX + 50, BENCH - 70], rim: COL.yellow, handle: false });
    const nb = o.nb || {}, ha = o.ha || {};
    dropper(c, u, BTA, BASE, nb.mode || 'park', nb.drops, nb.fill == null ? 0.55 : nb.fill, bk);
    dropper(c, u, BTB, ACID, ha.mode || 'park', ha.drops, 0.55, bk);
    legend(c, 1, t, o.legendN || 6);
    meterPanel(c, 1, brSm(S, u), hSm(S, u), o.tilt, t);
  }
  const titleP = (c, a, str) => P(c, a, str, 640, 58, COL.white, 24, 'center', false, 600);
  const wob = t => 0.025 * Math.sin(t * 2.3);

  /* ───────── 第 1 步 ───────── */
  function step1(c, s) {
    const u = s.u, k = s.k;
    stage(c, s, SC1, { tilt: wob(s.t), legendN: 6 });
    titleP(c, k, L('溴水裡的平衡', 'Equilibrium in bromine water'));
    const hl = seg(u, 5.6, 6.2);
    if (hl > 0) W5.glow(c, GX + 40, 92, 52, COL.Br2, 0.35 * hl * (0.7 + 0.3 * Math.sin(s.t * 5)));
    C3.stamp(c, L('只有 Br₂ 是暗紅色', 'Only Br₂ is dark red'), 215, 452, BRTXT, hl, k, 26, 390);
    const sw = ease(seg(u, 5.7, 6.0)), so = ease(seg(u, 5.4, 5.7));
    C3.caption(c, k * (1 - so), L('Br₂(暗紅) + H₂O ⇌ H⁺ + Br⁻(無色) + HBrO(無色)', 'Br₂(dark red) + H₂O ⇌ H⁺ + Br⁻(colorless) + HBrO(colorless)'), COL.yellow, 508);
    C3.caption(c, k * sw, L('正、逆反應同時進行而且速率相等，Br₂ 的量不變，顏色維持暗紅', 'Forward and reverse run at equal rates: the Br₂ amount and the dark red stay the same'), COL.yellow, 508);
  }

  /* ───────── 第 2 步 ───────── */
  function step2(c, s) {
    const u = s.u, k = s.k, h = hSm(SC2, u);
    stage(c, s, SC2, { tilt: 0.28 * clamp01(1 - h / SC2.cfg.h0) + wob(s.t), legendN: 7, act: u < 4.2 ? 'b' : null,
      drops: DROPS, dcol: BASE, nb: { mode: 'out', drops: DROPS } });
    titleP(c, k, L('滴入 NaOH：中和 H⁺', 'Add NaOH: H⁺ removed'));
    C3.stamp(c, L('H⁺ 被中和，變少了', 'H⁺ is neutralized'), 215, 452, COL.Hp, seg(u, 5.4, 6.0), k, 26, 390);
    const sw = ease(seg(u, 6.9, 7.2)), so = ease(seg(u, 6.6, 6.9));
    C3.caption(c, k * (1 - so) * ease(seg(u, 0.9, 1.4)), L('OH⁻ + H⁺ → H₂O：產物端的 H⁺ 被中和成水', 'OH⁻ + H⁺ → H₂O: the product-side H⁺ becomes water'), COL.yellow, 508);
    C3.caption(c, k * sw, L('Na⁺ 只是旁觀者；H⁺ 變少 → 逆反應變慢', 'Na⁺ is only a spectator; less H⁺ → the reverse reaction slows'), COL.yellow, 508);
  }

  /* ───────── 第 3 步 ───────── */
  function step3(c, s) {
    const u = s.u, k = s.k, br = brSm(SC3, u);
    stage(c, s, SC3, { tilt: 0.1 + 0.18 * clamp01(br / SC3.br0) + wob(s.t), legendN: 7,
      nb: { mode: 'back', fill: 0.55 - 0.36 } });
    titleP(c, k, L('平衡向右：褪色', 'Shift right: fades'));
    C3.stamp(c, L('平衡向右，Br₂ 變少', 'Shifts right: less Br₂'), 215, 452, COL.fwd, seg(u, 6.6, 7.2), k, 26, 390);
    const sw = ease(seg(u, 6.9, 7.2)), so = ease(seg(u, 6.6, 6.9));
    C3.caption(c, k * (1 - so) * ease(seg(u, 0.6, 1.1)), L('H⁺ 太少，逆反應幾乎停下；正反應繼續把 Br₂ 用掉', 'With almost no H⁺ the reverse nearly stops; the forward keeps using up Br₂'), COL.yellow, 508);
    C3.caption(c, k * sw, L('Br₂ 越來越少，暗紅色褪成澄清無色', 'Less and less Br₂: the dark red fades to clear'), COL.yellow, 508);
  }

  /* ───────── 第 4 步 ───────── */
  function step4(c, s) {
    const u = s.u, k = s.k, h = hSm(SC4, u), pr = NS - brSm(SC4, u);
    stage(c, s, SC4, { tilt: -0.3 * clamp01(h / 3) * clamp01(pr / 4) + wob(s.t), legendN: 8, act: u < 4.2 ? 'a' : null,
      drops: DROPS, dcol: ACID, nb: { mode: 'park', fill: 0.55 - 0.36 }, ha: { mode: 'out', drops: DROPS } });
    titleP(c, k, L('滴入 HCl：向左變深', 'Add HCl: shift left, darker'));
    C3.stamp(c, L('平衡向左，Br₂ 變多', 'Shifts left: more Br₂'), 215, 452, COL.rev, seg(u, 7.0, 7.6), k, 26, 390);
    const sw = ease(seg(u, 7.3, 7.6)), so = ease(seg(u, 7.0, 7.3));
    C3.caption(c, k * (1 - so) * ease(seg(u, 0.9, 1.4)), L('滴入 HCl：H⁺ 變多（先中和剩下的 OH⁻），Cl⁻ 只是旁觀者', 'Add HCl: more H⁺ (first it neutralizes leftover OH⁻); Cl⁻ is a spectator'), COL.yellow, 508);
    C3.caption(c, k * sw, L('H⁺ + Br⁻ + HBrO → Br₂ + H₂O：逆反應加快，顏色變深', 'H⁺ + Br⁻ + HBrO → Br₂ + H₂O: the reverse speeds up, the color deepens'), COL.yellow, 508);
  }

  W5.register('br', {
    canvas: 'cvs-br',
    steps: [11, 11, 11, 12],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
