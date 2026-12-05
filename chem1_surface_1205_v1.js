/* ==================================================================
   chem1_surface_1205_v1.js ｜ 表面積：切得越細，接觸越多（cvs-surface，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。
   畫面：步驟 1～3 是「同質量石灰石放進稀鹽酸」的剖面放大圖（橘色小點＝酸 H⁺ 在四周亂竄；
         灰色方塊＝固體；黃色外框＝暴露的表面）；右側「暴露的表面 ×n」計數與「反應速率」長條。
   四步（steps [10,10,10,10]）：
     1 一大塊：只有外面反應 — 一塊 1 個方塊，酸只能撞到黃色外框；裡面碰不到；撞擊閃光＋CO₂ 氣泡很少
     2 小碎塊：接觸變多 — 方塊裂成 4×4＝16 小塊並散開，外框總長 ×4，閃光與氣泡變多
     3 粉末：接觸最多 — 再各裂成 4 小粒，共 8×8＝64 粒，外框總長 ×8，閃光與氣泡非常密
     4 邊長切 n 等分 — 立體方塊 n＝1、2、3：小方塊 n³ 塊（1、8、27），總表面積 ×1、×2、×3（6a²、12a²、18a²）
   【示意／簡化（黃區）】① 步驟 1～3 是「剖面（二維）」的示意，外框總長 ×1／×4／×8 對應立體的表面積倍數 n（n＝1、4、8）；
     ② 撞擊頻率 0.9 秒／0.225 秒／0.113 秒一次（與表面成正比）與反應速率長條 12%／50%／100% 皆為相對示意；
     ③ 步驟 4 數值依頁面計算（原邊長 a 的表面積 6a²；切 n 等分得 n³ 塊、每塊 6(a/n)²，總和 6a²·n）；
     ④ 不畫手；draw 為時間純函式。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const BX0 = 80, BY0 = 100, BX1 = 620, BY1 = 450, CX = 350, CY = 280, S = 190;
  const ACID = '#ff6a3d', ROCK = '#aeb9bd', ROCK_D = '#7d8a8f';

  function rectAt(n, i, j, gap) {
    const e = S / n, x0 = CX - S / 2 - (n - 1) * gap / 2 + i * (e + gap), y0 = CY - S / 2 - (n - 1) * gap / 2 + j * (e + gap);
    return { x: x0, y: y0, e };
  }
  /* 回傳此刻要畫的小方塊（陣列）；stage：1 一塊、2 小碎塊、3 粉末；m：變形進度 0..1 */
  function pieces(stage, m) {
    const out = [];
    if (stage === 1) { out.push(rectAt(1, 0, 0, 0)); return out; }
    if (stage === 2) {
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) out.push(rectAt(4, i, j, 14 * m));
      return out;
    }
    for (let J = 0; J < 8; J++) for (let I = 0; I < 8; I++) {
      const par = rectAt(4, I >> 1, J >> 1, 14), a = { x: par.x + (I & 1) * S / 8, y: par.y + (J & 1) * S / 8, e: S / 8 }, b = rectAt(8, I, J, 5);
      out.push({ x: lerp(a.x, b.x, m), y: lerp(a.y, b.y, m), e: lerp(a.e, b.e, m) });
    }
    return out;
  }
  function drawPieces(c, list, a, edgeCol) {
    C3.withA(c, a, () => {
      list.forEach(r => {
        c.fillStyle = ROCK; W5.rr(c, r.x, r.y, r.e, r.e, Math.min(6, r.e * 0.16)); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(r.x + 2, r.y + 2, Math.max(0, r.e - 4), Math.max(0, r.e * 0.28));
        c.lineWidth = r.e < 40 ? 2 : 3.2; c.strokeStyle = edgeCol || COL.yellow; W5.rr(c, r.x, r.y, r.e, r.e, Math.min(6, r.e * 0.16)); c.stroke();
      });
    });
  }
  function acid(c, t, a, n) {
    C3.withA(c, a, () => {
      c.fillStyle = 'rgba(255,106,61,0.07)'; W5.rr(c, BX0 - 10, BY0 - 10, BX1 - BX0 + 20, BY1 - BY0 + 20, 14); c.fill();
      c.lineWidth = 3; c.strokeStyle = 'rgba(255,106,61,0.55)'; c.stroke();
      for (let i = 0; i < n; i++) {
        const q = C3.bounce(i + 300, t, BX0 + 8, BY0 + 8, BX1 - 8, BY1 - 8, 70);
        W5.ball(c, q.x, q.y, 6, ACID);
      }
    });
  }
  /* 撞擊事件：第 e 次落在第幾塊的哪一邊、哪個位置 */
  function evPoint(list, e) {
    const r = list[Math.floor(hash(e * 3.1 + 1) * list.length) % list.length], sd = Math.floor(hash(e * 7.3 + 2) * 4), f = hash(e * 9.1 + 3);
    if (sd === 0) return { x: r.x + f * r.e, y: r.y, nx: 0, ny: -1 };
    if (sd === 1) return { x: r.x + r.e, y: r.y + f * r.e, nx: 1, ny: 0 };
    if (sd === 2) return { x: r.x + f * r.e, y: r.y + r.e, nx: 0, ny: 1 };
    return { x: r.x, y: r.y + f * r.e, nx: -1, ny: 0 };
  }
  function hits(c, list, evs, u, a) {
    evs.forEach((te, e) => {
      const age = u - te; if (age < 0 || age > 1.6) return;
      const p = evPoint(list, e);
      /* 酸分子從外側撞上來 */
      if (age < 0.3) { const q = 1 - age / 0.3; C3.withA(c, a, () => W5.ball(c, p.x + p.nx * 34 * q, p.y + p.ny * 34 * q, 6, ACID)); }
      else {
        C3.flash(c, p.x, p.y, clamp01(1 - (age - 0.3) * 3.2) * a, COL.yellow, 22);
        const ba = a * clamp01(1 - (age - 0.3) / 1.3), by = p.y - 8 - 40 * ease(clamp01((age - 0.3) / 1.3));
        C3.withA(c, ba, () => { c.strokeStyle = 'rgba(225,246,255,0.85)'; c.lineWidth = 2; c.beginPath(); c.arc(p.x + p.nx * 6 + Math.sin(age * 6 + e) * 4, by, 4.5, 0, TAU); c.stroke(); });
      }
    });
  }
  function side(c, a, mult, rate, nTxt) {
    C3.counter(c, 650, 150, 280, L('暴露的表面', 'Exposed surface'), '×' + mult, COL.yellow, { a, h: 58, size: 32 });
    C3.meterBar(c, 650, 262, 280, 30, rate, COL.green, { a, label: L('反應速率', 'Reaction rate') });
    if (nTxt) P(c, a, nTxt, 790, 352, COL.white, 22, 'center', false, 280);
  }
  function legend(c, a) {
    C3.withA(c, a, () => { W5.ball(c, BX0 + 22, BY1 - 24, 6, ACID); });
    T(c, a, L('稀鹽酸中的 H⁺', 'H⁺ in dilute HCl'), BX0 + 38, BY1 - 24, COL.dim, 20, 'left', false, 220);
  }
  function stage(c, s, n, st, mult, rate, per, nTxt, mtime) {
    const k = s.k, u = s.u, t = s.t;
    C3.backdrop(c, {});
    acid(c, t, k, 44);
    const m = mtime == null ? 1 : ease(seg(u, mtime[0], mtime[1]));
    const list = pieces(st, m);
    drawPieces(c, list, k, COL.yellow);
    const t0 = mtime ? mtime[1] + 0.2 : 1.0;
    const evs = C3.events(st * 11, Math.ceil((10 - t0) / per) + 2, t0, per, 0.3);
    hits(c, list, evs, u, k);
    legend(c, k);
    side(c, k, mult, rate, nTxt);
  }
  function step1(c, s) {
    const k = s.k, u = s.u;
    stage(c, s, 1, 1, 1, 0.12 * ease(seg(u, 1.5, 3.0)), 0.9, null, null);
    const a = C3.fin(s, 1, 3.4);
    if (a > 0) {
      C3.P(c, a, L('裡面的碰不到酸', 'The inside never meets the acid'), CX, CY, COL.coral, 22, 'center', false, 220);
    }
    C3.P(c, C3.fin(s, 1, 1.0), L('石灰石 CaCO₃ 一大塊', 'One big lump of CaCO₃'), CX, 128, COL.white, 22, 'center', false, 320);
    C3.title(c, k, L('一大塊：只有外面反應', 'One lump: only the outside reacts'));
    C3.caption(c, C3.fin(s, 1, 6.6), L('酸只能撞到黃色外框，固體裡面碰不到，所以反應慢', 'The acid only meets the yellow outline; the inside is out of reach, so it is slow'), COL.yellow, 504);
  }
  function step2(c, s) {
    const k = s.k, u = s.u;
    stage(c, s, 4, 2, 4, lerp(0.12, 0.5, ease(seg(u, 2.2, 4.0))), 0.225, null, [0.8, 2.4]);
    C3.P(c, C3.fin(s, 2, 2.6), L('裂成小碎塊', 'Broken into pieces'), CX, 128, COL.white, 22, 'center', false, 320);
    C3.stamp(c, L('外框變長 ×4', 'Outline ×4'), 790, 352, COL.yellow, seg(u, 3.6, 4.3), k, 26, 280);
    C3.title(c, k, L('小碎塊：接觸變多', 'Small pieces: more contact'));
    C3.caption(c, C3.fin(s, 2, 6.6), L('質量沒變，但黃色外框變長，酸同時能撞到的地方變多了', 'Same mass, but the yellow outline is longer: more places for the acid to hit'), COL.yellow, 504);
  }
  function step3(c, s) {
    const k = s.k, u = s.u;
    stage(c, s, 8, 3, 8, lerp(0.5, 1, ease(seg(u, 2.2, 4.0))), 0.1125, null, [0.8, 2.4]);
    C3.P(c, C3.fin(s, 3, 2.6), L('磨成粉末', 'Ground to powder'), CX, 128, COL.white, 22, 'center', false, 320);
    C3.stamp(c, L('外框變長 ×8', 'Outline ×8'), 790, 352, COL.yellow, seg(u, 3.6, 4.3), k, 26, 280);
    C3.title(c, k, L('粉末：接觸最多', 'Powder: the most contact'));
    C3.caption(c, C3.fin(s, 3, 6.6), L('每一粒都被酸包圍，碰撞頻率最高，反應最快', 'Every grain is surrounded by acid: the highest collision rate, the fastest reaction'), COL.yellow, 504);
  }

  /* ---------- 4 立方體切 n 等分 ---------- */
  const C30 = Math.cos(Math.PI / 6), S30 = 0.5;
  function isoCube(c, ox, oy, e, a) {
    /* 以 (ox,oy) 為立方體最下方頂點，邊長 e：畫三個面 */
    const w = e * C30, h = e * S30;
    C3.withA(c, a, () => {
      c.lineJoin = 'round';
      const face = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); c.strokeStyle = 'rgba(11,26,21,0.7)'; c.lineWidth = Math.max(1.2, e * 0.04); c.stroke(); };
      face([[ox, oy], [ox - w, oy - h], [ox - w, oy - h - e], [ox, oy - e]], '#9aa7ab');
      face([[ox, oy], [ox + w, oy - h], [ox + w, oy - h - e], [ox, oy - e]], '#7d8a8f');
      face([[ox, oy - e], [ox - w, oy - h - e], [ox, oy - 2 * h - e], [ox + w, oy - h - e]], '#d3dcdf');
    });
  }
  function cubeN(c, cx, baseY, total, n, spread, a) {
    /* n×n×n 小方塊，spread＝0 緊貼、1 散開；回傳 */
    const e = total / n, gap = e * 0.34 * spread, pitch = e + gap, items = [];
    for (let k2 = 0; k2 < n; k2++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) items.push([i, j, k2]);
    items.sort((p, q) => (p[0] + p[1]) - (q[0] + q[1]) || p[2] - q[2]);
    const mid = (n - 1) / 2;
    items.forEach(([i, j, k2]) => {
      const di = i - mid, dj = j - mid;
      const x = cx + (di - dj) * pitch * C30, y = baseY + (di + dj) * pitch * S30 - k2 * pitch + (n - 1) * 0 + (n * pitch * 0.5) * 0;
      isoCube(c, x, y, e, a);
    });
  }
  function step4(c, s) {
    const k = s.k, u = s.u;
    C3.backdrop(c, {});
    const cols = [200, 480, 760], ns = [1, 2, 3], t0s = [0.5, 2.6, 5.4], total = 84;
    const info = [[L('1 塊', '1 cube'), '6a²', '×1'], [L('8 塊', '8 cubes'), '12a²', '×2'], [L('27 塊', '27 cubes'), '18a²', '×3']];
    for (let q = 0; q < 3; q++) {
      const a = k * ease(seg(u, t0s[q], t0s[q] + 0.7));
      if (a <= 0.02) continue;
      const spread = q === 0 ? 0 : ease(seg(u, t0s[q] + 0.9, t0s[q] + 1.9));
      /* 底部基準：讓三組的中心大致在同一水平 */
      const baseY = q === 0 ? 330 : 302;
      C3.withA(c, a, () => { cubeN(c, cols[q], baseY + 6 * (ns[q] - 1) * 0, total, ns[q], spread, 1); });
      P(c, a, L('n ＝ ' + ns[q], 'n = ' + ns[q]), cols[q], 104, COL.yellow, 24, 'center', false, 200);
      const ia = k * ease(seg(u, t0s[q] + 1.6, t0s[q] + 2.2));
      T(c, ia, info[q][0] + L('・總表面積 ', ' · area ') + info[q][1], cols[q], 396, COL.white, 22, 'center', false, 270);
      C3.stamp(c, info[q][2], cols[q], 438, COL.coral, seg(u, t0s[q] + 2.0, t0s[q] + 2.6), k, 28, 160);
    }
    C3.withA(c, k * ease(seg(u, 8.0, 8.6)), () => {
      W5.arrow(c, 292, 285, 384, 285, COL.yellow, 4, 12); W5.arrow(c, 578, 285, 668, 285, COL.yellow, 4, 12);
    });
    C3.title(c, k, L('邊長切 n 等分：表面積變 n 倍', 'Cut each edge into n: area × n'));
    C3.caption(c, C3.fin(s, 4, 8.4), L('小方塊數 n³，每塊面積 6(a/n)²，合起來是 6a²×n：總表面積變成 n 倍', 'n³ cubes of 6(a/n)² each add up to 6a²·n — the area is n times larger'), COL.yellow, 504);
  }

  W5.register('surface', {
    canvas: 'cvs-surface',
    steps: [10, 10, 10, 10],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
