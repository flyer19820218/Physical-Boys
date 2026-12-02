/* ==================================================================
   organics_4_lab_micelle_1202_v1.js ｜ Tab 4（洗碗精對油做了什麼？）動手做：肥皂微胞攻擊戰——派出小蝌蚪
   骨架：organics_4_labkit_1202_v1.js（O4Lab.make，AGENTS 3.5 版面）＋ organics_4_common_1202_v1.js（O4）
   教學重點（只取自 #sv-micelle 的 note）：清潔劑分子像小蝌蚪——親水端（圓頭，帶電荷，−COO⁻）、親油端（長尾巴，長碳鏈）；
     去污四部曲：①溶解 ②吸附（親油端鑽入油污）③搓揉（油污被連根拔起，形成微胞）④沖洗（親水端朝外，被水分子帶走）。
   畫面：左＝水槽裡的衣服（布料纖維＋3 塊頑固油污 A、B、C，宏觀）；右＝放大鏡（微觀，點衣服上的油污可換看哪一塊）＋小蝌蚪圖例。
   流程（不畫手；拿東西一律由瓶子、衣服自己移動；搓揉用箭頭與衣服晃動表示）：
     先選派出幾隻（4／8／12／16）、可先猜「幾隻才能清乾淨」→ 1 滴入清潔劑（洗碗精瓶自己飛來傾斜、擠出幾滴落在衣服上）
     → 2 放進水裡溶解（衣服沉入水槽，小蝌蚪散開在水裡）→ 3 吸附（小蝌蚪游向油污，尾巴鑽進去、頭朝外）
     → 4 搓揉（吸附夠多的油污被連根拔起成微胞；不夠的拔不起來）→ 5 沖洗（水分子抓住圓頭，把微胞帶走）→ 看結果，可重新開始換隻數再試。
   【示意／簡化（黃區，需老師確認）】
     ① 「每塊油污要被 4 隻以上小蝌蚪吸附才拔得起來」是遊戲規則（示意），非真實分子數；舊版只有「搓揉拔起」一個動作，沒有隻數門檻。
     ② 各隻數下三塊油污吸附到的小蝌蚪數是固定的示意分配（大塊吸得多）：4 隻→2/1/1、8 隻→4/3/1、12 隻→5/4/3、16 隻→6/5/5；
        因此 4、8、12、16 隻分別拔起 0、1、2、3 塊；猜測題的答案是「16 隻才全部清乾淨」。
     ③ 放大鏡內蝌蚪的大小、尾巴長度（不標碳數）、油污形狀、微胞只含吸附到的那幾隻，皆為示意；放大鏡只看選到的那一塊油污。
        蝌蚪頭的粉紅色沿用本課「清潔劑＝粉紅頭」；頭上畫「−」代表帶負電荷（−COO⁻）。
     ④ 水分子畫在微胞外層，H 朝向圓頭（示意親水端與水分子互相吸引），不標氫鍵；水分子數量與位置為示意。
     ⑤ 衣服、水槽、洗碗精瓶、水龍頭與排水管（溢流排水）、廢水桶為示意器材；搓揉的時間壓縮為約 4 秒，沖洗約 5 秒。
     ⑥ 「衣服乾淨程度」依三塊油污大小加權（A 45%、B 33%、C 22%）估算，只是遊戲分數，非真實去污率。
   ================================================================== */
(function () {
  'use strict';
  if (typeof O4Lab === 'undefined' || typeof O4 === 'undefined' || typeof W5 === 'undefined') return;
  const T = O4Lab.T, COL = O4Lab.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;

  /* ── 版面常數（畫布 960×540） ── */
  const B = 470;                                   /* 桌面 */
  const TK = { x0: 104, x1: 414, rim: 290, wl: 318 };   /* 水槽、水面 */
  const SC = 0.92;                                 /* 衣服縮放 */
  const SH0 = { x: 259, yH: 205, yW: 395 };        /* 衣服中心：懸在上方／泡在水裡 */
  const LX = 716, LY = 240, LR = 106;              /* 放大鏡 */
  const NEED = 4;
  const OPTS = [4, 8, 12, 16];
  const ALLOC = { 4: [2, 1, 1], 8: [4, 3, 1], 12: [5, 4, 3], 16: [6, 5, 5] };
  const ANSWER = 16;
  const GEL = { x: 11, y: -14 };
  const HEAD = { c: '#f472b6', rim: '#6b1d44' };
  const ST = [
    { id: 'A', lx: -34, ly: 28, rx: 26, ry: 20, R: 11, w: 0.45, mrx: 54, mry: 36, mrs: 34, up: [-4, -44], lab: [-34, 72], la: 'center', seed: 3, ph: 0.5 },
    { id: 'B', lx: 30, ly: -22, rx: 20, ry: 15, R: 9, w: 0.33, mrx: 46, mry: 30, mrs: 30, up: [12, -38], lab: [62, -40], la: 'left', seed: 7, ph: 1.9 },
    { id: 'C', lx: 34, ly: 40, rx: 16, ry: 12, R: 8, w: 0.22, mrx: 40, mry: 27, mrs: 26, up: [30, -34], lab: [70, 42], la: 'left', seed: 11, ph: 3.3 }
  ];
  const angLerp = (a0, a1, e) => { const d = ((a1 - a0 + Math.PI) % TAU + TAU) % TAU - Math.PI; return a0 + d * e; };

  /* 放大鏡內的位置表（相對鏡心；示意） */
  const CL = [[-66, -4, 0.3], [-46, -10, 2.0], [-26, -2, 3.5], [-60, 14, 5.0], [-40, 17, 1.2], [-22, 12, 4.4]];      /* 擠成一團的蝌蚪 */
  const FR = [[-66, -36, 0.6], [-24, -68, 2.4], [34, -62, 4.0], [68, -22, 1.1], [-34, -8, 5.0], [28, -10, 3.2]];     /* 散開游動的蝌蚪 */
  const WPOS = [];
  (function () {
    let tries = 0;
    while (WPOS.length < 12 && tries++ < 900) {
      const a = hash(tries * 1.7) * TAU, rr = Math.sqrt(hash(tries * 2.9 + 3)) * 92;
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr - 12;
      if (y > 52) continue;
      if (WPOS.some(p => Math.hypot(p[0] - x, p[1] - y) < 34)) continue;
      WPOS.push([x, y]);
    }
  })();
  /* 水槽裡游動的蝌蚪起點（宏觀；示意） */
  const FM = [];
  (function () {
    let tries = 0, md = 40;
    while (FM.length < 16 && tries++ < 4000) {
      if (tries % 800 === 0) md -= 5;
      const x = 128 + hash(tries * 3.1 + 1) * 264, y = 344 + hash(tries * 5.3 + 2) * 104;
      if (FM.some(p => Math.hypot(p[0] - x, p[1] - y) < md)) continue;
      FM.push([x, y, hash(tries * 7.7 + 5) * TAU]);
    }
  })();
  const BUB = [];
  for (let i = 0; i < 22; i++) BUB.push([128 + hash(i * 4.1 + 2) * 268, 2 + hash(i * 6.3 + 1) * 6, 4 + hash(i * 2.7 + 9) * 5]);

  /* ── 狀態 ── */
  function init() {
    return {
      tt: 0, seq: O4Lab.Seq(), phase: 0, n: 0, guess: 0, view: 0, manual: false, run: 0,
      bot: { k: 0, sq: 0 }, dp: { on: false, x: 0, y: 0 }, drip: 0, dip: 0, dis: 0, ads: 0,
      rubEnv: 0, rubPh: 0, rubP: 0, lift: 0, rin: 0, fau: 0, foamR: 0,
      sh: { x: SH0.x, y: SH0.yH, rot: 0 }, hist: []
    };
  }
  const isOk = (S, i) => S.n > 0 && ALLOC[S.n][i] >= NEED;
  const nOk = S => [0, 1, 2].filter(i => isOk(S, i)).length;
  const cleanPct = S => Math.round(100 * [0, 1, 2].reduce((a, i) => a + (isOk(S, i) ? ST[i].w : 0), 0));
  function sp(S, lx, ly) {
    const s = S.sh, cs = Math.cos(s.rot), sn = Math.sin(s.rot), px = lx * SC, py = ly * SC;
    return [s.x + px * cs - py * sn, s.y + px * sn + py * cs];
  }
  function pathPos(p0, u) {
    const pts = [p0, [392, TK.wl + 6], [446, TK.wl + 6], [446, 404]];
    const ls = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); ls.push(l); tot += l; }
    let d = u * tot;
    for (let i = 0; i < ls.length; i++) {
      if (d <= ls[i] || i === ls.length - 1) { const q = clamp01(d / ls[i]); return [lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)]; }
      d -= ls[i];
    }
    return pts[3];
  }
  function stainWorld(S, i) {
    const s = ST[i], b = sp(S, s.lx, s.ly);
    if (!isOk(S, i)) return { x: b[0], y: b[1], a: 1, lifted: false, e: 0 };
    const e = ease(S.lift);
    let x = b[0] + s.up[0] * e, y = b[1] + s.up[1] * e + Math.sin(S.tt * 1.3 + s.ph) * 3 * e, a = 1;
    if (S.rin > 0) {
      const u = ease(seg(S.rin, 0.10 + 0.10 * i, 0.78 + 0.10 * i));
      const p = pathPos([x, y], u); x = p[0]; y = p[1]; a = 1 - seg(u, 0.93, 1);
    }
    return { x, y, a, lifted: e > 0.02, e };
  }
  function tadList(S) {
    const out = [];
    if (S.n) ALLOC[S.n].forEach((nn, i) => { for (let j = 0; j < nn; j++) out.push({ i, j, nn }); });
    return out;
  }

  /* ── 小蝌蚪（與動畫版／detergent 實驗台同一畫法：圓頭帶 − 號＋長碳鏈尾巴＋擺尾） ── */
  function tadpole(cc, x, y, ang, a, t, k, L, hr) {
    if (a <= 0.02) return;
    const s = hr / 6.5;
    cc.save(); cc.globalAlpha *= Math.min(1, a); cc.lineJoin = 'round'; cc.lineCap = 'round';
    const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx, pts = [];
    for (let q = 0; q <= 5; q++) {
      const along = 3 * s + q * (L - 3 * s) / 5, w = (((q % 2) ? -2.2 : 2.2) + Math.sin(t * 3.6 + q * 0.9 + k) * 1.5) * s;
      pts.push([x + dx * along + nx * w, y + dy * along + ny * w]);
    }
    const path = () => { cc.beginPath(); pts.forEach((p, i) => i ? cc.lineTo(p[0], p[1]) : cc.moveTo(p[0], p[1])); };
    cc.strokeStyle = 'rgba(11,26,21,0.88)'; cc.lineWidth = 4.8 * s; path(); cc.stroke();
    cc.strokeStyle = '#fff1b8'; cc.lineWidth = 2.4 * s; path(); cc.stroke();
    W5.ball(cc, x, y, hr, HEAD.c);
    cc.lineWidth = 1.6 * s; cc.strokeStyle = HEAD.rim; cc.beginPath(); cc.arc(x, y, hr, 0, TAU); cc.stroke();
    cc.strokeStyle = '#0b3550'; cc.lineWidth = 2 * s; cc.beginPath(); cc.moveTo(x - hr * 0.45, y); cc.lineTo(x + hr * 0.45, y); cc.stroke();
    cc.restore();
  }
  function oilFill(cc, cx, cy, r) {
    const g = cc.createRadialGradient(cx - r * 0.3, cy - r * 0.4, 2, cx, cy, r);
    g.addColorStop(0, '#f3a83a'); g.addColorStop(1, '#bf6e14');
    return g;
  }

  /* ══════════ 放大鏡：微觀 ══════════ */
  function fabric(cc) {
    cc.save();
    cc.fillStyle = '#2a261b'; cc.fillRect(-140, 66, 280, 70);
    cc.lineCap = 'round'; cc.lineJoin = 'round';
    for (let i = -7; i <= 7; i++) { cc.strokeStyle = '#a89e82'; cc.lineWidth = 9; cc.beginPath(); cc.moveTo(i * 22, 62); cc.lineTo(i * 22, 120); cc.stroke(); }
    [72, 87, 102].forEach(row => {
      const path = () => { cc.beginPath(); for (let x = -140; x <= 140; x += 10) { const y = row + Math.sin(x * 0.09 + row) * 2.2; x === -140 ? cc.moveTo(x, y) : cc.lineTo(x, y); } };
      cc.strokeStyle = '#5d563f'; cc.lineWidth = 14; path(); cc.stroke();
      cc.strokeStyle = '#d3c9ac'; cc.lineWidth = 10; path(); cc.stroke();
      cc.save(); cc.translate(0, -3); cc.strokeStyle = 'rgba(255,250,230,0.5)'; cc.lineWidth = 2; path(); cc.stroke(); cc.restore();
    });
    cc.restore();
  }
  function loupeInfo(S) {
    const v = S.view, nv = S.n ? ALLOC[S.n][v] : 0, ok = nv >= NEED, id = ST[v].id;
    let msg, col = COL.teal;
    if (S.rin > 0) {
      if (ok) { msg = S.rin < 0.95 ? T('水分子抓住圓頭，把微胞帶走', 'Water carries the micelle away') : T('油污已被沖走，布料乾淨', 'Stain rinsed away: clean'); col = COL.green; }
      else { msg = T('油污還黏在衣服上', 'Stain still stuck on cloth'); col = COL.coral; }
    } else if (S.lift > 0.02) {
      if (ok) { msg = S.lift < 0.95 ? T('連根拔起中…', 'Pulling it up by the roots…') : T('微胞：尾朝內、頭朝外', 'Micelle: tails in, heads out'); col = COL.green; }
      else { msg = T('蝌蚪不夠，拔不起來', 'Too few tadpoles: stuck'); col = COL.coral; }
    } else if (S.ads > 0.02) {
      msg = S.ads < 0.98 ? T('小蝌蚪游向油污…', 'Tadpoles swim to the stain…') : T('尾巴鑽進油污，頭朝外', 'Tails in the stain, heads out'); col = COL.teal;
    } else if (S.dis > 0.02) {
      msg = S.dis < 0.98 ? T('清潔劑溶解、散開…', 'Detergent dissolving…') : T('小蝌蚪散開在水裡', 'Tadpoles spread in water'); col = COL.teal;
    } else if (S.drip > 0.02) { msg = T('清潔劑還擠成一團', 'Detergent still in a clump'); col = COL.yellow; }
    else { msg = T('乾布料：纖維＋油污', 'Dry cloth: fibers + grease'); col = COL.yellow; }
    return { title: T('放大鏡：油污 ' + id, 'Magnifier: stain ' + id), msg, col, nv, ok };
  }

  function paintLoupe(cc, S, t) {
    const v = S.view, st = ST[v];
    const nv = S.n ? ALLOC[S.n][v] : 0, ok = nv >= NEED;
    const sh = S.rubEnv;
    cc.save(); cc.translate(LX, LY);
    cc.translate(Math.sin(S.rubPh * 1.7) * 4 * sh, Math.cos(S.rubPh * 2.3) * 3 * sh);
    const wa = ease(S.dis);
    /* 水的底色 */
    if (wa > 0.02) { cc.fillStyle = 'rgba(120,190,235,' + (0.16 * wa).toFixed(3) + ')'; cc.fillRect(-140, -140, 280, 206); }
    /* 油污狀態（橢圓：土丘 → 圓球） */
    const m = ok ? ease(S.lift) : 0;
    const env = S.rubEnv;
    const tug = ok ? 0 : env * (0.5 + 0.5 * Math.sin(S.tt * 14));
    const carry = ok ? ease(seg(S.rin, 0.10, 0.90)) : 0;
    const pull = ok ? 0 : Math.sin(Math.PI * seg(S.rin, 0.15, 0.85));
    let rx = lerp(st.mrx, st.mrs, m) * (1 - 0.07 * tug), ry = lerp(st.mry, st.mrs, m) + 8 * tug;
    let cx = (ok ? 190 * carry : 7 * pull), cy = lerp(56, 6, m) - 10 * tug - (ok ? 10 * carry : 0);
    cx += Math.sin(t * 1.4 + st.ph) * 1.2;
    const flow = 230 * ease(S.rin);
    /* 水分子 */
    if (wa > 0.02) WPOS.forEach((p, k) => {
      let x = (((p[0] + flow + 130) % 260) + 260) % 260 - 130, y = p[1];
      x += Math.sin(t * 0.8 + k * 1.9) * 4; y += Math.cos(t * 0.7 + k * 1.3) * 4;
      const d = Math.hypot(x - cx, y - cy), R0 = Math.max(rx, ry) + 36;
      const fade = clamp01((d - R0 + 18) / 22);
      O4.water(cc, x, y, 7.5, t * 0.5 + k * 1.7, { a: 0.9 * wa * fade });
    });
    /* 洗碗精（清潔劑）液滴：擠成一團 */
    const cb = S.drip * (1 - wa);
    if (cb > 0.02 && S.n) {
      cc.save(); cc.globalAlpha = cb;
      cc.fillStyle = 'rgba(130,232,165,0.28)'; cc.strokeStyle = 'rgba(160,240,190,0.9)'; cc.lineWidth = 2;
      cc.beginPath(); cc.ellipse(-46, 6, 42, 26, 0, 0, TAU); cc.fill(); cc.stroke();
      cc.restore();
      O4.T(cc, cb, T('清潔劑', 'Detergent'), -46, -32, '#a8f0c4', 16, 'center', false, 90);
    }
    /* 油污 */
    cc.save();
    cc.beginPath(); cc.rect(-140, -140, 280, 214); cc.clip();
    const mm = ok ? clamp01(m / 0.9) : tug * 0.45, w = rx * 0.5 * (1 - mm);
    cc.fillStyle = oilFill(cc, cx, cy, Math.max(rx, ry)); cc.strokeStyle = '#6a3a0a'; cc.lineWidth = 2;
    if (w > 1) {
      cc.beginPath(); cc.moveTo(cx - w, cy); cc.quadraticCurveTo(cx - w * 0.4, (cy + 76) / 2, cx - w * 1.3, 76);
      cc.lineTo(cx + w * 1.3, 76); cc.quadraticCurveTo(cx + w * 0.4, (cy + 76) / 2, cx + w, cy); cc.closePath(); cc.fill();
    }
    cc.beginPath(); cc.ellipse(cx, cy, rx, ry, 0, 0, TAU); cc.fill(); cc.stroke();
    cc.fillStyle = 'rgba(255,240,200,0.45)'; cc.beginPath(); cc.ellipse(cx - rx * 0.38, cy - ry * 0.42, rx * 0.16, ry * 0.12, -0.5, 0, TAU); cc.fill();
    cc.restore();
    fabric(cc);
    /* 小蝌蚪與水分子「侍從」 */
    for (let j = 0; j < nv; j++) {
      const th = 1.5 * Math.PI + (j - (nv - 1) / 2) * lerp(Math.PI / nv, TAU / nv, m);
      let nx = Math.cos(th) / rx, ny = Math.sin(th) / ry; const nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
      const px = cx + rx * Math.cos(th), py = cy + ry * Math.sin(th);
      const hx = px + nx * 8.5 + Math.sin(t * 2 + j * 2.1) * 1.2, hy = py + ny * 8.5 + Math.cos(t * 1.8 + j) * 1.2;
      const dang = Math.atan2(-ny, -nx);
      const dockE = ease(seg(S.ads, 0.07 * j, 0.07 * j + 0.55));
      const e1 = ease(S.dis), dir = j % 2 ? 1 : -1;
      const bx = lerp(CL[j][0], FR[j][0], e1) + Math.sin(t * 0.9 + j * 1.7) * 7 * e1, by = lerp(CL[j][1], FR[j][1], e1) + Math.cos(t * 0.8 + j * 1.3) * 7 * e1;
      const ba = lerp(CL[j][2] + Math.sin(t * 1.5 + j) * 0.3, FR[j][2] + t * 0.5 * dir, e1);
      const x = lerp(bx, hx, dockE), y = lerp(by, hy, dockE), a = angLerp(ba, dang, dockE);
      const al = clamp01(S.drip * (nv + 1) - j);
      /* 水分子與圓頭互相吸引 */
      const att = ok ? ease(seg(S.lift, 0.55, 1)) : (S.phase >= 4 || S.rin > 0 ? ease(seg(S.rin, 0, 0.25)) : 0);
      if (att > 0.02 && dockE > 0.9) {
        const wx = hx + nx * 23 + Math.sin(t * 1.6 + j) * 2, wy = hy + ny * 23 + Math.cos(t * 1.4 + j * 2) * 2;
        cc.save(); cc.globalAlpha = att * 0.9; cc.setLineDash([3, 3]); cc.strokeStyle = '#bfeaff'; cc.lineWidth = 2;
        cc.beginPath(); cc.moveTo(hx + nx * 7, hy + ny * 7); cc.lineTo(wx - nx * 9, wy - ny * 9); cc.stroke(); cc.restore();
        O4.water(cc, wx, wy, 7.5, dang, { a: att });
      }
      tadpole(cc, x, y, a, al, t, j, 26, 7.5);
    }
    cc.restore();
  }

  /* ══════════ 宏觀：水槽、衣服、器材 ══════════ */
  function shirtPath(c) {
    c.beginPath(); c.moveTo(-26, -70); c.quadraticCurveTo(0, -48, 26, -70);
    c.lineTo(70, -56); c.lineTo(108, -14); c.lineTo(86, 10); c.lineTo(62, -12); c.lineTo(62, 72); c.lineTo(-62, 72); c.lineTo(-62, -12); c.lineTo(-86, 10); c.lineTo(-108, -14); c.lineTo(-70, -56); c.closePath();
  }
  function blobPath(c, cx, cy, rx, ry, seed, k) {
    c.beginPath();
    for (let i = 0; i <= 28; i++) {
      const a = i / 28 * TAU, r = (1 + 0.13 * Math.sin(3 * a + seed) + 0.09 * Math.sin(5 * a + seed * 1.7)) * k;
      const x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath();
  }
  function drawShirt(c, S) {
    const sh = S.sh;
    c.save(); c.translate(sh.x, sh.y); c.rotate(sh.rot); c.scale(SC, SC); c.lineJoin = 'round';
    c.fillStyle = '#e8e2d0'; shirtPath(c); c.fill();
    c.save(); shirtPath(c); c.clip();
    c.strokeStyle = 'rgba(120,112,88,0.30)'; c.lineWidth = 1.2;
    for (let x = -120; x <= 120; x += 7) { c.beginPath(); c.moveTo(x, -80); c.lineTo(x, 80); c.stroke(); }
    for (let y = -80; y <= 80; y += 7) { c.beginPath(); c.moveTo(-120, y); c.lineTo(120, y); c.stroke(); }
    c.restore();
    c.lineWidth = 3; c.strokeStyle = '#8c8468'; shirtPath(c); c.stroke();
    c.setLineDash([5, 4]); c.lineWidth = 1.6; c.strokeStyle = 'rgba(110,100,76,0.8)';
    c.beginPath(); c.moveTo(-60, 62); c.lineTo(60, 62); c.stroke(); c.setLineDash([]);
    /* 油污 */
    ST.forEach((s, i) => {
      const ok = isOk(S, i);
      const a = ok ? 1 - ease(seg(S.lift, 0.15, 0.85)) : 1;
      if (a <= 0.02) return;
      const tg = ok ? 0 : S.rubEnv * (0.5 + 0.5 * Math.sin(S.tt * 14 + i));
      c.save(); c.globalAlpha = a;
      blobPath(c, s.lx, s.ly, s.rx * (1 + 0.1 * tg), s.ry * (1 + 0.12 * tg), s.seed, 1);
      c.fillStyle = oilFill(c, s.lx, s.ly, s.rx); c.fill();
      c.lineWidth = 2; c.strokeStyle = '#6a3a0a'; c.stroke();
      c.fillStyle = 'rgba(255,240,200,0.4)'; c.beginPath(); c.ellipse(s.lx - s.rx * 0.35, s.ly - s.ry * 0.4, s.rx * 0.2, s.ry * 0.14, -0.5, 0, TAU); c.fill();
      c.restore();
    });
    /* 洗碗精凝膠 */
    const ga = S.drip * (1 - ease(S.dis));
    if (ga > 0.02) {
      const rx = 7 + S.n * 0.8, ry = rx * 0.68;
      c.save(); c.globalAlpha = ga;
      c.fillStyle = 'rgba(110,226,160,0.72)'; c.strokeStyle = 'rgba(190,255,215,0.95)'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(GEL.x, GEL.y, rx * S.drip, ry * S.drip, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(GEL.x - rx * 0.3 * S.drip, GEL.y - ry * 0.3 * S.drip, rx * 0.2, ry * 0.15, -0.5, 0, TAU); c.fill();
      c.restore();
    }
    c.restore();
  }
  function tankPath(c) {
    c.beginPath(); c.moveTo(TK.x0, TK.rim); c.lineTo(TK.x0, B - 12); c.arcTo(TK.x0, B - 2, TK.x0 + 10, B - 2, 10);
    c.lineTo(TK.x1 - 10, B - 2); c.arcTo(TK.x1, B - 2, TK.x1, B - 12, 10); c.lineTo(TK.x1, TK.rim);
  }
  function drawWater(c, S, t) {
    const a = 1;
    c.save();
    c.beginPath(); c.moveTo(TK.x0 + 2, TK.wl);
    for (let x = TK.x0 + 2; x <= TK.x1 - 2; x += 6) c.lineTo(x, TK.wl + Math.sin(x * 0.07 + t * 2) * (1.2 + 2.4 * S.rubEnv + 1.6 * S.fau));
    c.lineTo(TK.x1 - 2, B - 4); c.lineTo(TK.x0 + 2, B - 4); c.closePath();
    const g = c.createLinearGradient(0, TK.wl, 0, B);
    g.addColorStop(0, 'rgba(120,200,240,0.30)'); g.addColorStop(1, 'rgba(70,150,210,0.44)');
    c.globalAlpha = a; c.fillStyle = g; c.fill();
    c.lineWidth = 2.2; c.strokeStyle = 'rgba(236,250,255,0.85)';
    c.beginPath(); for (let x = TK.x0 + 2; x <= TK.x1 - 2; x += 6) { const y = TK.wl + Math.sin(x * 0.07 + t * 2) * (1.2 + 2.4 * S.rubEnv + 1.6 * S.fau); x === TK.x0 + 2 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
    c.restore();
    /* 衣服入水的漣漪 */
    const rp = seg(S.dip, 0.3, 0.85);
    if (rp > 0.01 && rp < 0.99) {
      c.save(); c.strokeStyle = 'rgba(236,250,255,' + (0.7 * (1 - rp)).toFixed(3) + ')'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(SH0.x, TK.wl, 40 + rp * 90, 4 + rp * 7, 0, 0, TAU); c.stroke(); c.restore();
    }
  }
  function drawFoam(c, S, t) {
    const f = (0.2 * S.dis + 0.8 * S.foamR) * (1 - 0.75 * S.rin);
    if (f < 0.03) return;
    c.save();
    BUB.forEach((b, i) => {
      if (b[2] / 9 > f + 0.35) return;
      const x = b[0] + Math.sin(t * 0.6 + i) * 2, y = TK.wl - 1 - b[1] * f * 0.8 + Math.sin(t * 1.4 + i) * 1.2, r = b[2] * (0.5 + 0.5 * f);
      c.fillStyle = 'rgba(246,243,234,0.55)'; c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 1.4;
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
    });
    if (S.rubEnv > 0.05) for (let i = 0; i < 10; i++) {
      const q = (S.tt * 0.7 + i * 0.37) % 1, x = 140 + hash(i * 3.3 + 1) * 240, y = lerp(B - 30, TK.wl + 4, q);
      c.fillStyle = 'rgba(246,243,234,' + (0.45 * S.rubEnv * (1 - q)).toFixed(3) + ')'; c.beginPath(); c.arc(x, y, 2.5 + hash(i * 5.1) * 2.5, 0, TAU); c.fill();
    }
    c.restore();
  }
  function drawTankFront(c) {
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = 'rgba(225,246,255,0.9)'; c.lineWidth = 3.4; tankPath(c); c.stroke();
    c.lineWidth = 3; c.beginPath(); c.moveTo(TK.x0 - 7, TK.rim); c.lineTo(TK.x0 + 5, TK.rim); c.moveTo(TK.x1 - 5, TK.rim); c.lineTo(TK.x1 + 7, TK.rim); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.22)'; W5.rr(c, TK.x0 + 8, TK.rim + 12, 3.6, 120, 1.8); c.fill();
    c.restore();
  }
  function drawBottle(c, x, y, rot, sq) {
    c.save(); c.translate(x, y); c.rotate(rot);
    const w = 22 * (1 - 0.14 * sq);
    const body = () => {
      c.beginPath(); c.moveTo(-w, -8); c.arcTo(-w, 0, -w + 8, 0, 8); c.lineTo(w - 8, 0); c.arcTo(w, 0, w, -8, 8);
      c.lineTo(w, -64); c.lineTo(9, -82); c.lineTo(-9, -82); c.lineTo(-w, -64); c.closePath();
    };
    c.fillStyle = 'rgba(110,226,160,0.62)'; body(); c.fill();
    c.lineWidth = 2.6; c.lineJoin = 'round'; c.strokeStyle = 'rgba(225,246,255,0.95)'; body(); c.stroke();
    c.fillStyle = '#f6f3ea'; W5.rr(c, -w + 4, -52, 2 * w - 8, 26, 5); c.fill();
    c.fillStyle = '#33cc99'; c.beginPath(); c.moveTo(0, -48); c.quadraticCurveTo(7, -38, 0, -31); c.quadraticCurveTo(-7, -38, 0, -48); c.fill();
    c.fillStyle = '#4dd2ff'; W5.rr(c, -10, -94, 20, 13, 3); c.fill(); c.strokeStyle = '#1d6f8a'; c.lineWidth = 2; W5.rr(c, -10, -94, 20, 13, 3); c.stroke();
    c.fillStyle = '#4dd2ff'; W5.rr(c, -4, -106, 8, 13, 2); c.fill(); c.strokeStyle = '#1d6f8a'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.3)'; W5.rr(c, -w + 4, -76, 3.4, 44, 1.7); c.fill();
    c.restore();
  }
  function bottlePose(S) {
    const k = ease(S.bot.k);
    return { x: lerp(54, 362, k), y: lerp(B, 97, k) - Math.sin(k * Math.PI) * 46, rot: -2.094 * k };
  }
  function drawFaucet(c, S, t) {
    c.save(); c.lineCap = 'round';
    c.strokeStyle = '#1a252c'; c.lineWidth = 20; c.beginPath(); c.moveTo(472, 226); c.lineTo(388, 226); c.lineTo(388, 244); c.stroke();
    c.strokeStyle = '#b9c7cf'; c.lineWidth = 15; c.beginPath(); c.moveTo(472, 226); c.lineTo(388, 226); c.lineTo(388, 244); c.stroke();
    c.fillStyle = '#4dd2ff'; c.strokeStyle = '#1d6f8a'; c.lineWidth = 2; W5.rr(c, 428, 204, 24, 12, 4); c.fill(); c.stroke();
    if (S.fau > 0.02) {
      c.globalAlpha = S.fau; c.strokeStyle = 'rgba(160,220,250,0.9)'; c.lineWidth = 7;
      c.setLineDash([12, 5]); c.lineDashOffset = -t * 60;
      c.beginPath(); c.moveTo(388, 250); c.lineTo(388, TK.wl + 2); c.stroke();
      c.setLineDash([]); c.strokeStyle = 'rgba(236,250,255,0.8)'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(388, TK.wl, 12 + 8 * ((t * 2) % 1), 3, 0, 0, TAU); c.stroke();
    }
    c.restore();
  }
  function drawPipe(c, S, t) {
    const f = S.rin > 0.06 && S.rin < 0.97 ? 1 : 0;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = '#1a252c'; c.lineWidth = 17; c.beginPath(); c.moveTo(TK.x1 - 3, TK.wl + 6); c.lineTo(446, TK.wl + 6); c.lineTo(446, 372); c.stroke();
    c.strokeStyle = '#8fa1ab'; c.lineWidth = 12; c.stroke();
    if (f) {
      c.strokeStyle = 'rgba(160,220,250,0.85)'; c.lineWidth = 6; c.setLineDash([10, 6]); c.lineDashOffset = -t * 70;
      c.beginPath(); c.moveTo(TK.x1 - 3, TK.wl + 6); c.lineTo(446, TK.wl + 6); c.lineTo(446, 408); c.stroke(); c.setLineDash([]);
    }
    /* 廢水桶 */
    const fill = 4 + 20 * ease(S.rin);
    c.fillStyle = 'rgba(70,150,210,0.5)'; c.fillRect(428, B - 2 - fill, 40, fill);
    c.strokeStyle = 'rgba(225,246,255,0.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(426, 408); c.lineTo(430, B - 2); c.lineTo(466, B - 2); c.lineTo(470, 408); c.stroke();
    c.restore();
  }
  function drawFlow(c, S, t) {
    if (S.rin < 0.03 || S.rin > 0.97) return;
    c.save(); c.beginPath(); c.rect(TK.x0 + 3, TK.wl + 6, TK.x1 - TK.x0 - 6, B - TK.wl - 12); c.clip();
    c.strokeStyle = 'rgba(236,250,255,0.5)'; c.lineWidth = 2.6; c.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const y = TK.wl + 22 + i * 21 + Math.sin(t * 2 + i) * 3, x = ((t * 150 + i * 57) % 340) + TK.x0 - 30;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30, y); c.stroke();
    }
    c.restore();
  }

  function drawMacroTadpoles(c, S, t) {
    if (S.dis < 0.02 || !S.n) return;
    const list = tadList(S), N = list.length, gel = sp(S, GEL.x, GEL.y);
    list.forEach((tk, k) => {
      const s = ST[tk.i], ok = isOk(S, tk.i), sw = stainWorld(S, tk.i);
      const e1 = ease(seg(S.dis, 0.5 * k / N, 0.5 * k / N + 0.5));
      const fr = FM[k % FM.length];
      const fx = lerp(gel[0], fr[0], e1) + Math.sin(t * 0.9 + k * 1.7) * 7 * e1, fy = lerp(gel[1], fr[1], e1) + Math.cos(t * 0.8 + k * 1.3) * 6 * e1;
      const fa = fr[2] + t * 0.6 * (k % 2 ? 1 : -1);
      const rr = lerp((s.rx + s.ry) / 2 * SC + 8, s.R + 7, ok ? ease(S.lift) : 0);
      const phi = s.ph + tk.j / tk.nn * TAU;
      const dx = sw.x + Math.cos(phi) * rr, dy = sw.y + Math.sin(phi) * rr;
      const da = Math.atan2(sw.y - dy, sw.x - dx);
      const d = ease(seg(S.ads, 0.5 * k / N, 0.5 * k / N + 0.5));
      tadpole(c, lerp(fx, dx, d), lerp(fy, dy, d), angLerp(fa, da, d), clamp01(S.dis * 5) * (ok ? sw.a : 1), t, k, 17, 5);
    });
  }
  function drawMicelles(c, S) {
    ST.forEach((s, i) => {
      if (!isOk(S, i)) return;
      const sw = stainWorld(S, i);
      if (!sw.lifted || sw.a <= 0.02) return;
      const r = s.R * lerp(0.55, 1, sw.e);
      c.save(); c.globalAlpha = sw.a;
      c.fillStyle = oilFill(c, sw.x, sw.y, r); c.beginPath(); c.arc(sw.x, sw.y, r, 0, TAU); c.fill();
      c.lineWidth = 2; c.strokeStyle = '#6a3a0a'; c.stroke();
      c.restore();
    });
  }
  function drawLabels(c, S) {
    ST.forEach((s, i) => {
      const ok = isOk(S, i), nv = S.n ? ALLOC[S.n][i] : 0;
      let txt = s.id, col = COL.white;
      if (S.n && S.ads > 0.5) { txt += ' ' + nv; col = ok ? COL.green : COL.coral; }
      if (S.n && S.lift > 0.9) txt += ok ? ' ✔' : ' ✘';
      const p = sp(S, s.lab[0], s.lab[1]);
      O4.T(c, 1, txt, p[0], p[1], col, 22, s.la, false, 110);
    });
  }

  /* ── 主畫面 ── */
  function drawChips(c, S) {
    const labs = [['①', '溶解', 'Dissolve'], ['②', '吸附', 'Adsorb'], ['③', '搓揉', 'Rub'], ['④', '沖洗', 'Rinse']];
    labs.forEach((l, i) => {
      const done = S.phase >= i + 2, run = S.run === i + 1;
      const col = run ? COL.yellow : done ? COL.green : COL.dim;
      O4.P(c, 1, (done ? '✔ ' : l[0] + ' ') + T(l[1], l[2]), 130 + i * 185, 50, col, 22, 'center', false, 168);
      if (i < 3) O4.T(c, 1, '→', 222 + i * 185, 50, COL.dim, 22, 'center', false);
    });
    O4.P(c, 1, S.n ? T('派出 ' + S.n + ' 隻', 'Sent: ' + S.n) : T('先選隻數', 'Pick count'), 876, 50, COL.teal, 22, 'center', false, 160);
  }
  function drawLegend(c) {
    O4.panel(c, 500, 396, 448, 118, { col: 'rgba(246,243,234,0.3)', bg: 'rgba(11,26,21,0.72)' });
    W5.ball(c, 528, 421, 11, HEAD.c);
    c.save(); c.lineWidth = 2.4; c.strokeStyle = HEAD.rim; c.beginPath(); c.arc(528, 421, 11, 0, TAU); c.stroke();
    c.strokeStyle = '#0b3550'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(523, 421); c.lineTo(533, 421); c.stroke(); c.restore();
    O4.T(c, 1, T('圓頭＝親水端，帶電荷 −COO⁻', 'Head: water-loving, −COO⁻'), 552, 421, HEAD.c, 22, 'left', false, 380);
    tadpole(c, 516, 456, 0, 1, 0, 3, 36, 0.01);
    O4.T(c, 1, T('長尾巴＝親油端（長碳鏈）', 'Tail: oil-loving carbon chain'), 566, 455, '#fff1b8', 22, 'left', false, 366);
    O4.water(c, 528, 489, 7.5, 0.4, { a: 1 });
    O4.T(c, 1, T('水分子', 'Water'), 552, 489, '#9cd8ff', 22, 'left', false, 110);
    c.save(); c.fillStyle = oilFill(c, 706, 489, 11); c.beginPath(); c.arc(706, 489, 11, 0, TAU); c.fill(); c.lineWidth = 2; c.strokeStyle = '#6a3a0a'; c.stroke(); c.restore();
    O4.T(c, 1, T('油污', 'Grease'), 728, 489, '#ffd9a0', 22, 'left', false, 130);
  }

  function draw(c, S) {
    O4.backdrop(c, { bench: B });
    const t = S.tt, info = loupeInfo(S), v = S.view, vb = sp(S, ST[v].lx, ST[v].ly);
    /* 放大鏡（先畫，引線在其他東西後面） */
    O4.loupe(c, LX, LY, LR, 1, cc => paintLoupe(cc, S, t), { from: [vb[0], vb[1]], rim: info.col, handle: false });
    O4.P(c, 1, info.title, LX, 100, COL.yellow, 22, 'center', false, 380);
    O4.P(c, 1, info.msg, LX, 372, info.col, 22, 'center', false, 430);
    drawLegend(c);
    drawChips(c, S);

    /* 水槽、衣服、水 */
    c.save(); c.fillStyle = 'rgba(190,228,244,0.07)'; W5.rr(c, TK.x0, TK.rim, TK.x1 - TK.x0, B - TK.rim, 10); c.fill(); c.restore();
    drawShirt(c, S);
    drawWater(c, S, t);
    drawFoam(c, S, t);
    drawFlow(c, S, t);
    drawMacroTadpoles(c, S, t);
    drawMicelles(c, S);
    drawLabels(c, S);
    /* 目前放大鏡看的那一塊 */
    {
      const sw = stainWorld(S, v), use = sw.a > 0.3 && sw.lifted ? sw : { x: vb[0], y: vb[1] };
      c.save(); c.setLineDash([6, 5]); c.strokeStyle = 'rgba(255,224,102,' + (0.6 + 0.3 * Math.sin(t * 4)).toFixed(3) + ')'; c.lineWidth = 2.4;
      c.beginPath(); c.arc(use.x, use.y, 32, 0, TAU); c.stroke(); c.restore();
    }
    drawTankFront(c);
    drawFaucet(c, S, t);
    drawPipe(c, S, t);

    /* 搓揉的箭頭與提示 */
    if (S.rubEnv > 0.15) {
      const q = Math.sin(S.rubPh), sx = S.sh.x;
      W5.arrow(c, sx - 112, TK.wl - 12, sx - 112 - 26 * (0.5 + 0.5 * q), TK.wl - 12, COL.yellow, 5, 14);
      W5.arrow(c, sx + 112, TK.wl - 12, sx + 112 + 26 * (0.5 - 0.5 * q), TK.wl - 12, COL.yellow, 5, 14);
      O4.P(c, S.rubEnv, T('搓揉！', 'Rub!'), sx, TK.wl - 38, COL.yellow, 22, 'center', false, 150);
    }
    /* 瓶子與液滴 */
    const bp = bottlePose(S);
    drawBottle(c, bp.x, bp.y, bp.rot, S.bot.sq);
    if (S.dp.on) {
      c.save(); c.fillStyle = 'rgba(110,226,160,0.96)'; c.beginPath(); c.arc(S.dp.x, S.dp.y, 4.6, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(S.dp.x - 3.4, S.dp.y - 1.5); c.lineTo(S.dp.x, S.dp.y - 12); c.lineTo(S.dp.x + 3.4, S.dp.y - 1.5); c.closePath(); c.fill(); c.restore();
    }
    /* 桌面標籤 */
    O4.T(c, 1, T('洗碗精', 'Dish soap'), 66, 498, COL.white, 22, 'center', false, 120);
    O4.T(c, 1, T('水槽（清水）', 'Tank (water)'), 259, 498, COL.white, 22, 'center', false, 200);
    O4.T(c, 1, T('廢水', 'Waste'), 448, 498, COL.white, 22, 'center', false, 70);
    /* 衣服乾淨程度 */
    if (S.phase >= 5) {
      const p = cleanPct(S);
      O4.P(c, 1, T('衣服乾淨程度 ' + p + '%', 'Cloth cleanliness ' + p + '%'), 259, 104, p === 100 ? COL.green : COL.yellow, 22, 'center', false, 330);
    }
  }

  /* ── 動作序列 ── */
  function setAuto(S, v) { if (!S.manual) S.view = v; }
  function doStep(S, act) {
    if (S.seq.busy) return;
    if (act === 'drip' && S.phase === 0 && S.n > 0) {
      const nd = S.n <= 4 ? 1 : S.n <= 8 ? 2 : S.n <= 12 ? 3 : 4;
      const list = [{ s: () => { S.view = 0; S.manual = false; }, d: 1.1, u: p => { S.bot.k = p; } }];
      for (let i = 0; i < nd; i++) {
        list.push({
          d: 0.85,
          u: p => {
            const pp = bottlePose(S), tx = pp.x + 106 * Math.sin(pp.rot), ty = pp.y - 106 * Math.cos(pp.rot);
            const landY = sp(S, GEL.x, GEL.y)[1];
            S.bot.sq = p < 0.3 ? Math.sin(p / 0.3 * Math.PI) : 0;
            if (p >= 0.25 && p < 0.72) { const q = (p - 0.25) / 0.47; S.dp.on = true; S.dp.x = tx; S.dp.y = lerp(ty + 4, landY, q * q); } else S.dp.on = false;
            S.drip = lerp(i / nd, (i + 1) / nd, ease(seg(p, 0.72, 1)));
          },
          e: () => { S.dp.on = false; S.bot.sq = 0; S.drip = (i + 1) / nd; }
        });
      }
      list.push({ d: 1.0, u: p => { S.bot.k = 1 - p; }, e: () => { S.bot.k = 0; S.phase = 1; } });
      S.seq.run(list);
    } else if (act === 'dissolve' && S.phase === 1) {
      S.seq.run([
        { s: () => { S.run = 1; }, d: 1.6, u: p => { S.dip = ease(p); }, e: () => { S.dip = 1; } },
        { d: 1.9, u: p => { S.dis = p; }, e: () => { S.dis = 1; S.run = 0; S.phase = 2; } }
      ]);
    } else if (act === 'adsorb' && S.phase === 2) {
      S.seq.run([{ s: () => { S.run = 2; setAuto(S, 0); }, d: 3.6, u: p => { S.ads = p; }, e: () => { S.ads = 1; S.run = 0; S.phase = 3; } }]);
    } else if (act === 'rub' && S.phase === 3) {
      S.seq.run([{
        s: () => { S.run = 3; const f = [0, 1, 2].find(i => isOk(S, i)); setAuto(S, f === undefined ? 0 : f); },
        d: 4.4,
        u: p => { S.rubP = p; S.rubEnv = Math.min(1, p * 6) * Math.min(1, (1 - p) * 6); S.lift = seg(p, 0.30, 0.92); S.foamR = ease(p); },
        e: () => { S.rubEnv = 0; S.lift = 1; S.foamR = 1; S.run = 0; S.phase = 4; }
      }]);
    } else if (act === 'rinse' && S.phase === 4) {
      S.seq.run([{
        s: () => { S.run = 4; },
        d: 5.8,
        u: p => { S.rin = p; S.fau = Math.min(1, p * 10) * Math.min(1, (1 - p) * 8); },
        e: () => {
          S.rin = 1; S.fau = 0; S.run = 0; S.phase = 5;
          const f = [0, 1, 2].find(i => !isOk(S, i)); setAuto(S, f === undefined ? 0 : f);
          S.hist.push({ n: S.n, ok: nOk(S), pct: cleanPct(S) });
        }
      }]);
    }
  }

  /* ── 結果框 ── */
  function guessLine(S) {
    if (!S.guess) return '';
    if (S.phase < 5) return `<div><span class="lw-c">${T('你的預測：', 'Your prediction: ')}</span>${T('派 ' + S.guess + ' 隻就能把 3 塊油污都清乾淨。', S.guess + ' tadpoles will clean all 3 stains.')}</div>`;
    const k = nOk(S);
    if (S.n === S.guess) return k === 3
      ? `<div><span class="lw-ok">${T('✔ 你猜對了！', '✔ You guessed right! ')}</span>${T('派 ' + S.guess + ' 隻，3 塊油污都被拔起。', S.guess + ' tadpoles pulled up all 3 stains.')}</div>`
      : `<div><span class="lw-bad">${T('✘ 跟預測不同：', '✘ Not as predicted: ')}</span>${T('你猜 ' + S.guess + ' 隻就夠，結果只拔起 ' + k + '/3 塊。', 'You predicted ' + S.guess + ' would do it, but only ' + k + '/3 came off.')}</div>`;
    return `<div><span class="lw-c">${T('你先猜的是 ', 'You predicted ')}</span>${T(S.guess + ' 隻；這次試的是 ' + S.n + ' 隻。想驗證猜測，按「🔄 重新開始」改派 ' + S.guess + ' 隻。', S.guess + '; this run used ' + S.n + '. To test it, tap "🔄 Start over" and send ' + S.guess + '.')}</div>`;
  }
  function histLine(S) {
    if (!S.hist.length) return '';
    const s = S.hist.map(h => T(h.n + ' 隻 → ' + h.ok + '/3', h.n + ' → ' + h.ok + '/3')).join(T('；', '; '));
    return `<div><span class="lw-y">${T('你試過的紀錄：', 'Your tries: ')}</span>${s}</div>`;
  }
  function countLine(S) {
    return [0, 1, 2].map(i => `${ST[i].id}${T('：', ': ')}${T(ALLOC[S.n][i] + ' 隻', '' + ALLOC[S.n][i])}`).join(T('、', ', '));
  }
  function result(S) {
    const p = S.phase;
    let h = '';
    if (p === 0) {
      if (!S.n) h = `<div class="lw-big lw-y">${T('👇 先決定：要派出幾隻小蝌蚪（清潔劑分子）？', '👇 First decide: how many tadpoles (detergent molecules) to send?')}</div><div>${T('衣服沾了 <b>3 塊頑固油污</b>（A、B、C）。小蝌蚪的<b>圓頭＝親水端</b>（帶電荷）、<b>長尾巴＝親油端</b>（長碳鏈）。遊戲規則：每塊油污要被 <b>4 隻以上</b>吸附，搓揉時才拔得起來。也可以先猜，再派。', 'The cloth has <b>3 stubborn stains</b> (A, B, C). A tadpole\'s <b>round head is water-loving</b> (charged) and its <b>long tail is oil-loving</b> (carbon chain). Game rule: a stain needs <b>4 or more</b> tadpoles to be pulled up when rubbed. You may predict first, then send.')}</div>`;
      else h = `<div><span class="lw-c">${T('準備派出 ' + S.n + ' 隻小蝌蚪。', 'Ready to send ' + S.n + ' tadpoles. ')}</span>${T('按「1」：洗碗精瓶傾斜，擠幾滴在衣服上。', 'Tap "1": the dish-soap bottle tilts and squeezes a few drops onto the cloth.')}</div>`;
      h += guessLine(S);
    } else if (p === 1) {
      h = `<div><span class="lw-y">${T('洗碗精滴在衣服上了。', 'The dish soap is on the cloth. ')}</span>${T('放大鏡：小蝌蚪還<b>擠成一團</b>。按「2」把衣服放進水裡，讓清潔劑<b>溶解</b>。', 'Magnifier: the tadpoles are still <b>clumped together</b>. Tap "2" to put the cloth in water and let the detergent <b>dissolve</b>.')}</div>`;
    } else if (p === 2) {
      h = `<div><span class="lw-ok">${T('① 溶解：', '① Dissolve: ')}</span>${T('清潔劑溶於水，小蝌蚪<b>散開</b>在水裡游動。按「3」讓小蝌蚪游向油污。', 'The detergent dissolves and the tadpoles <b>spread out</b> in the water. Tap "3" to send them to the stains.')}</div>`;
    } else if (p === 3) {
      h = `<div><span class="lw-ok">${T('② 吸附：', '② Adsorb: ')}</span>${T('<b>親油端（尾巴）鑽進油污</b>，親水端（圓頭）朝外。各塊油污吸附到的小蝌蚪數＝', 'The <b>oil-loving tails dig into the stains</b>, heads facing out. Tadpoles on each stain: ')}${countLine(S)}${T('（4 隻以上才拔得起來）。按「4」搓揉。', ' (4 or more can be pulled up). Tap "4" to rub.')}</div>`;
    } else if (p === 4) {
      const k = nOk(S);
      h = `<div><span class="lw-ok">${T('③ 搓揉：', '③ Rub: ')}</span>${T('成功拔起 <b>' + k + '/3</b> 塊。', '<b>' + k + '/3</b> stains pulled up. ')}${k ? T('被連根拔起的油污形成<b>微胞</b>：尾巴朝內包著油、<b>圓頭朝外</b>。', 'Uprooted stains form <b>micelles</b>: tails inside holding the grease, <b>heads facing out</b>. ') : ''}${k < 3 ? T('蝌蚪不夠的油污<b>拔不起來</b>，還黏在衣服上。', 'Stains with too few tadpoles <b>will not come off</b> and stay stuck to the cloth.') : ''}</div><div>${T('按「5」沖洗。', 'Tap "5" to rinse.')}</div>`;
    } else {
      const k = nOk(S), pc = cleanPct(S);
      const head = k === 3 ? `<span class="lw-ok">${T('全部拔起！', 'All pulled up! ')}</span>` : `<span class="lw-bad">${T('蝌蚪不夠，油污還在！', 'Not enough tadpoles, the stains are still there! ')}</span>`;
      h = `<div class="lw-big">${head}${T('成功拔起 ' + k + '/3 塊，衣服乾淨程度 ' + pc + '%。', k + '/3 stains pulled up, cloth cleanliness ' + pc + '%.')}</div>` +
        `<div><span class="lw-ok">${T('④ 沖洗：', '④ Rinse: ')}</span>${T('微胞外層朝外的是<b>親水端</b>，被<b>水分子帶走</b>；', 'The <b>water-loving heads</b> face outward, so <b>water molecules carry</b> the micelle away; ')}${k < 3 ? T('蝌蚪不夠的油污沒有被拔起，沖不掉。想再試，按「🔄 重新開始」多派一些。', 'stains with too few tadpoles were never lifted and stay. To try again, tap "🔄 Start over" and send more.') : T('3 塊油污都被沖走了。', 'all 3 stains were rinsed away.')}</div>` + guessLine(S);
    }
    if (p >= 1 && p < 5) h += guessLine(S) && p === 1 ? guessLine(S) : '';
    if (p >= 2) h += `<div>${T('👆 點衣服上的油污（A、B、C），放大鏡就會換成那一塊。', '👆 Tap a stain on the cloth (A, B, C) to switch the magnifier to it.')}</div>`;
    h += histLine(S);
    return h;
  }

  /* ── 控制 ── */
  const lab = O4Lab.make({
    key: 'micelle',
    tab: 'tab4',
    titleZh: '🥼 動手做：肥皂微胞攻擊戰——派出小蝌蚪',
    titleEn: '🥼 Hands-On Lab: Soap Micelle Attack — Send Out the Tadpoles',
    subZh: '衣服沾了 3 塊頑固油污！決定派出幾隻小蝌蚪，走完溶解、吸附、搓揉、沖洗，看看能拔起幾塊。',
    subEn: 'Three stubborn stains on the cloth! Choose how many tadpoles to send, then dissolve, adsorb, rub and rinse. How many stains come off?',
    tipZh: '💡 蝌蚪的尾巴喜歡油、圓頭喜歡水：尾巴鑽進油污，圓頭朝外，油污就被包成微胞沖走。',
    tipEn: '💡 A tadpole\'s tail loves oil and its head loves water: the tails dig into the grease, the heads face out, and the grease is wrapped into a micelle and rinsed away.',
    init,
    pointer(S, type, x, y) {
      if (type !== 'down') return false;
      let best = -1, bd = 46;
      for (let i = 0; i < 3; i++) {
        const w = stainWorld(S, i), b = sp(S, ST[i].lx, ST[i].ly);
        const d = Math.min(Math.hypot(x - b[0], y - b[1]), w.lifted && w.a > 0.3 ? Math.hypot(x - w.x, y - w.y) : 999);
        if (d < bd) { bd = d; best = i; }
      }
      if (best < 0) return false;
      S.view = best; S.manual = true; return true;
    },
    controls(S) {
      const lock = () => S.seq.busy || S.phase > 0;
      const st = (id, zh, en, ph, act) => ({ id, zh, en, active: () => S.phase === ph && (ph > 0 || S.n > 0), disabled: () => S.seq.busy || S.phase !== ph || (ph === 0 && !S.n), on: () => doStep(S, act) });
      return [
        { kind: 'buttons', items: OPTS.map(n => ({ id: 'n' + n, zh: '🐸 派出 ' + n + ' 隻', en: '🐸 Send ' + n, active: () => S.n === n, disabled: lock, on: () => { S.n = n; } })) },
        { kind: 'buttons', items: OPTS.map(n => ({ id: 'g' + n, cls: 'teal', zh: '🤔 先猜 ' + n + ' 隻', en: '🤔 Predict ' + n, active: () => S.guess === n, disabled: lock, on: () => { S.guess = n; } })) },
        {
          kind: 'buttons',
          items: [
            st('drip', '1 💧 滴入清潔劑', '1 💧 Add detergent', 0, 'drip'),
            st('dissolve', '2 🛁 放進水裡溶解', '2 🛁 Dissolve in water', 1, 'dissolve'),
            st('adsorb', '3 🐸 吸附', '3 🐸 Adsorb', 2, 'adsorb'),
            st('rub', '4 🌀 搓揉', '4 🌀 Rub', 3, 'rub'),
            st('rinse', '5 🚿 沖洗', '5 🚿 Rinse', 4, 'rinse'),
            { id: 'reset', zh: '🔄 重新開始', en: '🔄 Start over', on: () => S.reset() }
          ]
        }
      ];
    },
    step(S, dt) {
      S.tt += dt;
      S.seq.step(dt);
      S.rubPh += dt * 9 * S.rubEnv;
      const e = S.rubEnv, ph = S.rubPh;
      S.sh.x = SH0.x + Math.sin(ph) * 16 * e;
      S.sh.rot = Math.sin(ph * 0.9 + 1) * 0.07 * e;
      S.sh.y = lerp(SH0.yH, SH0.yW, S.dip) + Math.sin(S.tt * 1.6) * 2 * S.dip + Math.sin(ph * 2) * 4 * e;
      return true;
    },
    result,
    draw,
    snapshot(S) {
      return {
        phase: S.phase, n: S.n, guess: S.guess, view: S.view, busy: S.seq.busy, run: S.run,
        drip: +S.drip.toFixed(2), dip: +S.dip.toFixed(2), dis: +S.dis.toFixed(2), ads: +S.ads.toFixed(2), lift: +S.lift.toFixed(2), rin: +S.rin.toFixed(2),
        ok: S.n ? [0, 1, 2].map(i => isOk(S, i)) : [], okCount: S.n ? nOk(S) : 0, clean: S.n ? cleanPct(S) : 0, hist: S.hist
      };
    }
  });
  const S0 = lab.S;
  S0.reset = () => {
    const n = init(), hist = S0.hist;
    Object.keys(n).forEach(k => { S0[k] = n[k]; });
    S0.hist = hist;
    lab.request();
  };
})();
