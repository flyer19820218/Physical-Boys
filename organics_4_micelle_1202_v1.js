/* ==================================================================
   organics_4_micelle_1202_v1.js ｜ 去污原理：小蝌蚪把油污包成「微胞」（cvs-micelle，960×540）
   四步（標題＝頁面步驟鈕）：
     1 清潔劑像小蝌蚪：布料上的油污（宏觀），水龍頭的清水滴到油污上變成水珠滾開、油污還在（油與水不互溶）；
       滴管垂直懸在布料正上方滴下一滴清潔劑 → 放大鏡：一個清潔劑分子＝圓頭（親水端、帶電荷，肥皂為 −COO⁻）
       ＋長尾巴（親油端、長碳鏈），擺尾游動
     2 溶解與吸附（微觀剖面：上方水、下方布料纖維、纖維上一團油污）：擠成一團的清潔劑散開成許多小蝌蚪（溶解）；
       小蝌蚪逐隻游向油污，尾巴鑽進油污、圓頭留在水中，沿油污表面排成一圈（吸附）
     3 搓揉：纖維左右晃動＋往復箭頭；油污被連根拔起（底部細頸拉斷），變成球形小油滴，
       其餘小蝌蚪補上底部，包成尾朝內、頭朝外的「微胞 Micelle」
     4 沖洗：水流由左往右，水分子靠近微胞外層的圓頭（互相吸引虛線），把微胞帶出畫面，纖維變乾淨；
       回到宏觀：衣服的油污消失，去污四部曲（溶解→吸附→搓揉→沖洗）依序亮起收束
   【示意／簡化（黃區）】
     ① 小蝌蚪沿用 O4.saponifSoap（detail:false）：藍色圓頭帶「−」、米色鋸齒尾，與皂化／鹽析同一個分子畫法（以肥皂為例）；
        尾巴碳數、大小不按比例。實驗台 lab_micelle 用粉紅頭代表「洗碗精（合成清潔劑）」，兩者顏色不同。
     ② 小蝌蚪隻數（吸附 12 隻、微胞共 18 隻）、水分子數量與位置、油污大小皆為示意；微胞為平面剖面示意。
     ③ 水分子在微胞外層以 H 朝向帶負電的圓頭（示意親水端與水互相吸引），不標氫鍵。
     ④ 搓揉時間壓縮、「細頸拉斷」的拔起畫法為示意；布料、水龍頭、滴管為示意器材，不畫手。
   draw 為時間純函式（只看 s.n / s.u / s.t），粒子一律用 W5.hash＋解析式。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O4 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = O4.L, T = O4.T, P = O4.P, fin = O4.fin, withA = O4.withA;

  const HEADC = '#4dd2ff', TAILC = '#fff1b8', OILT = '#ffd27a', WATERC = '#8fd8ff';

  /* ── 小工具 ── */
  const back = k => { k = clamp01(k); const s = 1.70158; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
  const bump = (u, a, b, c2, d) => seg(u, a, b) * (1 - seg(u, c2, d));
  const angLerp = (a0, a1, e) => { const d = ((a1 - a0 + Math.PI) % TAU + TAU) % TAU - Math.PI; return a0 + d * e; };

  /* 小蝌蚪（沿用 O4.saponifSoap 簡化模式）：(x,y)＝圓頭中心，ang＝尾巴方向 */
  const SO = { s: 0.7, r: 16, n: 6, pitch: 15 };
  const HR = SO.r * SO.s;                       /* 圓頭半徑 11.2 */
  function tad(c, x, y, ang, t, ph, wig, a, halo) {
    O4.saponifSoap(c, x, y, { detail: false, s: SO.s, r: SO.r, n: SO.n, pitch: SO.pitch, ang, t, ph, wig: wig == null ? 10 : wig, a, halo });
  }
  /* 只畫圓頭（蓋在油污半透明層之上，讓頭看起來在水裡） */
  function tadHead(c, x, y, a) {
    O4.saponifSoap(c, x, y, { detail: false, s: SO.s, r: SO.r, n: 1, pitch: 0.001, wig: 0, a });
  }

  function oilFill(c, cx, cy, r) {
    const g = c.createRadialGradient(cx - r * 0.3, cy - r * 0.4, 2, cx, cy, r);
    g.addColorStop(0, '#f3a83a'); g.addColorStop(1, '#bf6e14');
    return g;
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
  function spark(c, x, y, k, col) {
    if (k <= 0.01 || k >= 0.99) return;
    const a = 1 - k;
    c.save();
    W5.glow(c, x, y, 14 + 26 * k, col || COL.yellow, 0.75 * a);
    c.lineCap = 'round'; c.lineWidth = 2.6;
    c.strokeStyle = 'rgba(255,246,200,' + (0.95 * a).toFixed(3) + ')';
    for (let i = 0; i < 8; i++) {
      const an = i / 8 * TAU + 0.3, r0 = 6 + 12 * k, r1 = 12 + 26 * ease(k);
      c.beginPath(); c.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); c.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); c.stroke();
    }
    c.restore();
  }
  function twinkle(c, x, y, r, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    W5.glow(c, x, y, r * 2.2, '#ffffff', 0.5);
    c.fillStyle = '#fffbe6';
    c.beginPath();
    for (let i = 0; i < 8; i++) { const an = i / 8 * TAU, rr = i % 2 ? r * 0.28 : r; i ? c.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr) : c.moveTo(x + rr, y); }
    c.closePath(); c.fill();
    c.restore();
  }
  /* 滴管（不畫手）：尖端在 (x, tipY)，sq 橡皮頭擠壓 0..1 */
  function dropper(c, x, tipY, a, liq, sq) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    const top = tipY - 96;
    c.fillStyle = 'rgba(200,235,245,0.16)';
    c.beginPath();
    c.moveTo(x - 6, top); c.lineTo(x + 6, top); c.lineTo(x + 6, tipY - 22); c.lineTo(x + 2, tipY); c.lineTo(x - 2, tipY); c.lineTo(x - 6, tipY - 22); c.closePath(); c.fill();
    c.fillStyle = liq;
    c.beginPath(); c.moveTo(x - 5, tipY - 56); c.lineTo(x + 5, tipY - 56); c.lineTo(x + 5, tipY - 22); c.lineTo(x + 1.6, tipY - 1); c.lineTo(x - 1.6, tipY - 1); c.lineTo(x - 5, tipY - 22); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(225,245,255,0.85)'; c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(x - 6, top); c.lineTo(x - 6, tipY - 22); c.lineTo(x - 2, tipY); c.lineTo(x + 2, tipY); c.lineTo(x + 6, tipY - 22); c.lineTo(x + 6, top); c.stroke();
    const bw = 12 * (1 + 0.22 * sq), bh = 40 * (1 - 0.16 * sq);
    const g = c.createLinearGradient(x - bw, 0, x + bw, 0);
    g.addColorStop(0, '#e2786c'); g.addColorStop(0.5, '#c0504a'); g.addColorStop(1, '#7c2c28');
    c.fillStyle = g; W5.rr(c, x - bw, top - bh, bw * 2, bh + 4, bw); c.fill();
    c.strokeStyle = '#4a1a17'; c.lineWidth = 1.6; c.stroke();
    c.restore();
  }
  function waterDrop(c, x, y, a, r) {
    if (a <= 0.02) return;
    r = r || 7;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(150,215,250,0.9)'; c.strokeStyle = 'rgba(236,250,255,0.95)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(x, y - r * 1.9); c.quadraticCurveTo(x + r, y - r * 0.2, x, y + r); c.quadraticCurveTo(x - r, y - r * 0.2, x, y - r * 1.9); c.fill(); c.stroke();
    c.restore();
  }
  function bead(c, x, y, r, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, 1, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.4, 'rgba(160,220,250,0.85)'); g.addColorStop(1, 'rgba(70,150,210,0.85)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.lineWidth = 1.4; c.strokeStyle = 'rgba(236,250,255,0.95)'; c.stroke();
    c.restore();
  }

  /* ================================================================
     宏觀：布料＋油污（第 1 步、第 4 步收束共用）
     ================================================================ */
  const CL0 = { x: 230, y: 300, w: 330, h: 230 };
  const STN = { x: 205, y: 300, rx: 62, ry: 44, seed: 3 };
  const PUD = { x: 318, y: 330 };
  function drawCloth(c, t, stainA, pudA, wet) {
    O4.swatch(c, CL0.x, CL0.y, CL0.w, CL0.h, '#e8e2d0', { r: 10, rim: '#8c8468' });
    /* 下擺縫線 */
    c.save(); c.setLineDash([6, 5]); c.lineWidth = 1.8; c.strokeStyle = 'rgba(110,100,76,0.8)';
    c.beginPath(); c.moveTo(CL0.x - CL0.w / 2 + 14, CL0.y + CL0.h / 2 - 14); c.lineTo(CL0.x + CL0.w / 2 - 14, CL0.y + CL0.h / 2 - 14); c.stroke(); c.restore();
    /* 濕痕 */
    if (wet > 0.02) withA(c, wet, () => {
      c.fillStyle = 'rgba(120,175,205,0.16)';
      c.beginPath(); c.ellipse(STN.x - 10, STN.y + 6, 120, 82, 0, 0, TAU); c.fill();
    });
    /* 油污 */
    if (stainA > 0.02) withA(c, stainA, () => {
      const sh = 1 + 0.02 * Math.sin(t * 2.2);
      blobPath(c, STN.x, STN.y, STN.rx * sh, STN.ry, STN.seed, 1);
      c.fillStyle = oilFill(c, STN.x, STN.y, STN.rx); c.fill();
      c.lineWidth = 2; c.strokeStyle = '#6a3a0a'; c.stroke();
      const hx = STN.x - 22 + 6 * Math.sin(t * 1.3);
      c.fillStyle = 'rgba(255,240,200,0.5)'; c.beginPath(); c.ellipse(hx, STN.y - 18, 13, 6, -0.5, 0, TAU); c.fill();
    });
    /* 清潔劑小灘 */
    if (pudA > 0.02) withA(c, pudA, () => {
      const rr = 1 + 0.05 * Math.sin(t * 3);
      c.fillStyle = 'rgba(110,226,160,0.55)'; c.strokeStyle = 'rgba(190,255,215,0.95)'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(PUD.x, PUD.y, 22 * rr * pudA, 14 * rr * pudA, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(PUD.x - 7, PUD.y - 4, 5, 3, -0.5, 0, TAU); c.fill();
    });
  }
  function drawFaucet(c, flowA, t) {
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = '#1a252c'; c.lineWidth = 20; c.beginPath(); c.moveTo(34, 120); c.lineTo(205, 120); c.lineTo(205, 136); c.stroke();
    c.strokeStyle = '#b9c7cf'; c.lineWidth = 15; c.beginPath(); c.moveTo(34, 120); c.lineTo(205, 120); c.lineTo(205, 136); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(40, 114, 150, 3);
    c.fillStyle = '#4dd2ff'; c.strokeStyle = '#1d6f8a'; c.lineWidth = 2; W5.rr(c, 98, 98, 26, 12, 4); c.fill(); c.stroke();
    if (flowA > 0.02) {
      c.globalAlpha *= flowA;
      W5.glow(c, 205, 140, 16, '#8fd8ff', 0.5);
    }
    c.restore();
  }

  /* ================================================================
     第 1 步：清潔劑像小蝌蚪
     ================================================================ */
  const DROPS = [
    { t0: 0.7, dx: -18, dir: -1 }, { t0: 1.25, dx: 14, dir: 1 }, { t0: 1.8, dx: -4, dir: -1 },
    { t0: 2.35, dx: 22, dir: 1 }, { t0: 2.9, dx: -24, dir: -1 }, { t0: 3.45, dx: 6, dir: 1 }, { t0: 4.0, dx: -10, dir: -1 }
  ];
  const LP = { x: 690, y: 282, r: 172 };
  /* 放大鏡內水分子：放在標籤與分子之外的空位（示意） */
  const LW = [[566, 236], [558, 338], [582, 392], [632, 146], [758, 146], [840, 246]].map((p, i) => ({ x: p[0], y: p[1], a: hash(i * 7.7) * TAU }));

  function drawStep1(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 1, 0, 0.4), L('清潔劑分子像小蝌蚪：一頭喜歡水，一頭喜歡油', 'A detergent molecule is a tadpole: one end loves water, one loves oil'), COL.yellow);

    /* ── 左：宏觀布料 ── */
    const aL = fin(s, 1, 0.2, 0.45);
    O4.panel(c, 30, 88, 400, 388, { a: aL, col: 'rgba(246,243,234,0.28)', bg: 'rgba(11,26,21,0.55)' });
    const wet = seg(u, 1.0, 3.0) * (1 - 0.5 * seg(u, 6, 9));
    const pud = ease(seg(u, 5.45, 5.75));
    withA(c, aL, () => {
      drawCloth(c, t, 1, pud, wet * 0.8);
      const flowing = bump(u, 0.5, 0.7, 4.3, 4.6);
      drawFaucet(c, flowing, t);
      T(c, 1, L('清水', 'Water'), 120, 154, WATERC, 22, 'center', false, 150);
      /* 水滴：落下 → 在油污上變成水珠 → 滾開 */
      DROPS.forEach((d, i) => {
        const fk = seg(u, d.t0, d.t0 + 0.45);
        const lx = STN.x + d.dx, ly = STN.y - 20 + Math.abs(d.dx) * 0.25;
        if (fk > 0 && fk < 1) waterDrop(c, 205 + (lx - 205) * fk, 142 + (ly - 142) * fk * fk, 1, 6.5);
        const rk = seg(u, d.t0 + 0.45, d.t0 + 1.45);
        if (u >= d.t0 + 0.45 && rk < 1) {
          /* 濺起的小圈 */
          const sp = seg(u, d.t0 + 0.45, d.t0 + 0.8);
          if (sp < 1) {
            c.save(); c.strokeStyle = 'rgba(236,250,255,' + (0.85 * (1 - sp)).toFixed(3) + ')'; c.lineWidth = 2;
            c.beginPath(); c.ellipse(lx, ly + 4, 8 + 16 * sp, 3 + 6 * sp, 0, 0, TAU); c.stroke(); c.restore();
          }
          const e = ease(rk);
          const bx = lx + d.dir * (STN.rx + 28 - Math.abs(d.dx) * 0.4) * e;
          const by = ly + 26 * e * e + Math.sin(rk * 18) * 1.5 * (1 - rk);
          bead(c, bx, by, 7.5 * (1 - 0.3 * seg(rk, 0.7, 1)), 1 - seg(rk, 0.75, 1));
        }
      });
      T(c, seg(u, 1.6, 2.0), L('油污', 'Grease'), STN.x, STN.y + STN.ry + 24, OILT, 22, 'center', false, 120);
      /* 滴管：垂直懸在布料正上方，滴下一滴清潔劑 */
      const dIn = ease(seg(u, 4.4, 4.95)), dOut = ease(seg(u, 6.0, 6.5));
      const tipY = lerp(166, 218, dIn) - 50 * dOut;
      const sq = bump(u, 5.0, 5.12, 5.25, 5.45);
      dropper(c, PUD.x, tipY, dIn * (1 - dOut), 'rgba(110,226,160,0.75)', sq);
      const fk = seg(u, 5.1, 5.45);
      if (fk > 0 && fk < 1) {
        const y = lerp(222, PUD.y - 4, fk * fk);
        c.save(); c.fillStyle = 'rgba(110,226,160,0.96)';
        c.beginPath(); c.moveTo(PUD.x, y - 10); c.quadraticCurveTo(PUD.x + 5, y, PUD.x, y + 4); c.quadraticCurveTo(PUD.x - 5, y, PUD.x, y - 10); c.fill(); c.restore();
      }
      T(c, bump(u, 4.6, 5.0, 6.0, 6.4), L('清潔劑', 'Detergent'), PUD.x - 22, 172, '#a8f0c4', 22, 'right', false, 150);
    });
    O4.stamp(c, L('✕ 清水沖不掉', '✕ Water alone fails'), 230, 446, COL.coral, seg(u, 2.6, 3.1), aL, 22, 360);

    /* ── 右：放大鏡出現前的說明 ── */
    T(c, bump(u, 2.9, 3.3, 5.0, 5.4), L('油和水不互溶', 'Oil and water don’t mix'), LP.x, 220, OILT, 22, 'center', false, 380);
    T(c, bump(u, 3.4, 3.8, 5.0, 5.4), L('水珠直接從油污上滾開', 'Water beads roll right off'), LP.x, 262, COL.white, 22, 'center', false, 380);
    T(c, bump(u, 4.5, 4.9, 5.4, 5.7), L('加一滴清潔劑，放大看看…', 'Add detergent and zoom in…'), LP.x, 330, '#a8f0c4', 22, 'center', false, 380);

    /* ── 放大鏡：一個清潔劑分子 ── */
    const lk = ease(seg(u, 5.6, 6.3));
    O4.loupe(c, LP.x, LP.y, LP.r, lk, cc => {
      cc.fillStyle = 'rgba(120,190,235,0.12)'; cc.fillRect(LP.x - LP.r, LP.y - LP.r, LP.r * 2, LP.r * 2);
      LW.forEach((w, k) => {
        const x = w.x + 5 * Math.sin(t * 0.7 + k * 1.9), y = w.y + 4 * Math.cos(t * 0.6 + k * 1.3);
        O4.water(cc, x, y, 6.5, w.a + t * 0.5, { a: 0.55 });
      });
      const sw = ease(seg(u, 5.8, 7.0));
      const hx = lerp(470, 600, sw) + 5 * Math.sin(t * 1.6), hy = 282 + 7 * Math.sin(t * 1.25);
      const ang = 0.05 * Math.sin(t * 1.1 + 0.6);
      const halo = bump(u, 6.6, 7.0, 9.6, 10.4) * (0.65 + 0.35 * Math.sin(t * 5));
      O4.saponifSoap(cc, hx, hy, { detail: false, s: 1.25, r: 16, n: 9, pitch: 20, ang, t, wig: 12, halo });
      /* 尾巴親油：淡黃光帶 */
      const tg = bump(u, 7.4, 7.8, 9.6, 10.4);
      if (tg > 0.02) withA(cc, tg * (0.6 + 0.4 * Math.sin(t * 4)), () => {
        cc.strokeStyle = 'rgba(255,210,122,0.35)'; cc.lineWidth = 34; cc.lineCap = 'round';
        cc.beginPath(); cc.moveTo(hx + 30, hy); cc.lineTo(hx + 222, hy); cc.stroke();
      });
    }, { from: [PUD.x, PUD.y], rim: COL.teal, handle: false, leadCol: 'rgba(168,240,196,0.75)' });

    /* 放大鏡內標籤 */
    const ha = seg(u, 6.6, 7.0), ta = seg(u, 7.4, 7.8);
    const hx0 = 600 + 5 * Math.sin(t * 1.6), hy0 = 282 + 7 * Math.sin(t * 1.25);
    withA(c, ha * lk, () => {
      c.save(); c.strokeStyle = HEADC; c.lineWidth = 2; c.setLineDash([4, 4]);
      c.beginPath(); c.moveTo(hx0 + 2, hy0 - 24); c.lineTo(640, 230); c.stroke(); c.restore();
    });
    T(c, ha * lk, L('親水端（圓頭）', 'Water-loving head'), 666, 176, HEADC, 22, 'center', false, 250);
    T(c, ha * lk, L('帶電荷（肥皂為 −COO⁻）', 'Charged (soap: −COO⁻)'), 690, 212, COL.white, 22, 'center', false, 290);
    withA(c, ta * lk, () => {
      c.save(); c.strokeStyle = OILT; c.lineWidth = 2.4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(632, 318); c.lineTo(632, 326); c.lineTo(824, 326); c.lineTo(824, 318); c.stroke(); c.restore();
    });
    T(c, ta * lk, L('親油端（尾巴）', 'Oil-loving tail'), 724, 350, OILT, 22, 'center', false, 220);
    T(c, ta * lk, L('長碳鏈', 'Long carbon chain'), 724, 384, COL.white, 22, 'center', false, 220);
    T(c, seg(u, 8.3, 8.7) * lk, L('像一隻小蝌蚪！', 'Like a tadpole!'), 690, 420, COL.yellow, 22, 'center', false, 200);

    O4.caption(c, fin(s, 1, 9.3, 0.5), L('清潔劑分子＝親水的圓頭（帶電荷）＋親油的長尾巴（長碳鏈）', 'Detergent = water-loving charged head + oil-loving carbon-chain tail'), COL.yellow);
  }

  /* ================================================================
     微觀剖面（第 2～4 步共用）：水、布料纖維、油污、小蝌蚪
     ================================================================ */
  const PX = 30, PY = 88, PW = 900, PH = 388, FIB = 396;
  const OIL0 = { x: 480, y: 396, rx: 150, ry: 84 }, MIC = { x: 480, y: 232, r: 80 };
  const NDOCK = 12, NALL = 18;

  /* 自由游動位置（決定性亂數，避開油污與上方標籤列） */
  const FREE = [];
  (function () {
    let tries = 0, md = 74;
    while (FREE.length < NALL && tries++ < 6000) {
      if (tries % 1000 === 0) md -= 6;
      const x = 84 + hash(tries * 3.17 + 1) * 790, y = 186 + hash(tries * 5.31 + 2) * 170;
      if (((x - 480) / 205) ** 2 + ((y - 396) / 142) ** 2 < 1) continue;
      if (FREE.some(p => Math.hypot(p.x - x, p.y - y) < md)) continue;
      FREE.push({ x, y, ang: hash(tries * 7.7 + 5) * TAU, ph: hash(tries * 2.3) * TAU });
    }
    FREE.sort((a, b) => a.x - b.x);
  })();
  /* 哪 12 隻吸附在油污上（其餘 6 隻搓揉時才補位） */
  const LATE = [2, 5, 8, 10, 13, 16];
  const DOCKERS = [], LATERS = [];
  FREE.forEach((p, i) => (LATE.indexOf(i) >= 0 ? LATERS : DOCKERS).push(i));
  /* 吸附先後：左右交替 */
  const DORD = [0, 11, 1, 10, 2, 9, 3, 8, 4, 7, 5, 6];
  const dockTa = j => 4.5 + DORD.indexOf(j) * 0.33;
  const lateTa = i => 5.7 + i * 0.22;
  /* 擠成一團的清潔劑（起點） */
  const CLUMP = { x: 190, y: 236 };
  const CLP = FREE.map((p, i) => {
    const a = i / NALL * TAU * 2.0 + hash(i * 9.1) * 0.5, r = 10 + 30 * hash(i * 4.4 + 1);
    return { x: CLUMP.x + Math.cos(a) * r, y: CLUMP.y + Math.sin(a) * r * 0.7, ang: hash(i * 6.6 + 2) * TAU };
  });
  /* 水分子 */
  const WP = [];
  (function () {
    let tries = 0;
    while (WP.length < 16 && tries++ < 3000) {
      const x = 50 + hash(tries * 1.9 + 7) * 860, y = 172 + hash(tries * 2.7 + 9) * 206;
      if (WP.some(p => Math.hypot(p.x - x, p.y - y) < 70)) continue;
      WP.push({ x, y, a: hash(tries * 3.9) * TAU });
    }
  })();

  function freePos(i, t) {
    const p = FREE[i];
    return { x: p.x + 14 * Math.sin(t * 0.55 + p.ph), y: p.y + 10 * Math.cos(t * 0.47 + p.ph * 1.3), ang: p.ang + 0.5 * Math.sin(t * 0.4 + p.ph) };
  }
  function oilGeom(lift, dx, t) {
    const e = ease(lift);
    return {
      x: OIL0.x + dx * (1 - e) + 3 * Math.sin(t * 1.2) * e,
      y: lerp(OIL0.y, MIC.y, e) + 4 * Math.sin(t * 1.5) * e,
      rx: lerp(OIL0.rx, MIC.r, e) * (1 + 0.03 * Math.sin(t * 7) * (dx !== 0 ? 1 : 0) * (1 - e)),
      ry: lerp(OIL0.ry, MIC.r, e)
    };
  }
  function onOil(G, th) {
    let nx = Math.cos(th) / G.rx, ny = Math.sin(th) / G.ry; const nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
    const px = G.x + G.rx * Math.cos(th), py = G.y + G.ry * Math.sin(th);
    return { x: px + nx * HR * 0.85, y: py + ny * HR * 0.85, nx, ny, ang: Math.atan2(-ny, -nx) };
  }
  const thDome = j => Math.PI + (j + 0.5) / NDOCK * Math.PI;
  const thFinD = j => 1.5 * Math.PI + (j - 5.5) * TAU / NALL;
  const thFinL = i => 0.5 * Math.PI + (i - 2.5) * TAU / NALL;

  function drawFibers(c, dx, t, clean) {
    c.save();
    c.fillStyle = '#2a261b'; c.fillRect(PX, FIB, PW, PY + PH - FIB);
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (let x = PX - 30; x <= PX + PW + 30; x += 30) {
      c.strokeStyle = '#a89e82'; c.lineWidth = 11;
      c.beginPath(); c.moveTo(x + dx, FIB - 2); c.lineTo(x + dx, PY + PH); c.stroke();
    }
    [FIB + 14, FIB + 38, FIB + 62].forEach((row, ri) => {
      const path = () => { c.beginPath(); for (let x = PX - 40; x <= PX + PW + 40; x += 12) { const y = row + Math.sin(x * 0.06 + ri * 2) * 3; x === PX - 40 ? c.moveTo(x + dx, y) : c.lineTo(x + dx, y); } };
      c.strokeStyle = '#5d563f'; c.lineWidth = 18; path(); c.stroke();
      c.strokeStyle = '#d3c9ac'; c.lineWidth = 13; path(); c.stroke();
      c.save(); c.translate(0, -4); c.strokeStyle = 'rgba(255,250,230,0.5)'; c.lineWidth = 2.4; path(); c.stroke(); c.restore();
    });
    if (clean > 0.02) {
      for (let i = 0; i < 7; i++) {
        const ph = (t * 0.9 + i * 0.37) % 1;
        twinkle(c, 120 + i * 120 + 20 * hash(i * 3.1), FIB + 14 + 46 * hash(i * 5.7 + 1), 9 + 5 * Math.sin(ph * Math.PI), clean * Math.sin(ph * Math.PI));
      }
    }
    c.restore();
  }
  function oilShape(c, G, neck) {
    c.beginPath(); c.ellipse(G.x, G.y, G.rx, G.ry, 0, 0, TAU);
    if (neck > 0.5 && G.y + G.ry < FIB + 2) {
      const yb = G.y + G.ry - 6, w = neck;
      c.moveTo(G.x - w * 0.55, yb);
      c.quadraticCurveTo(G.x - w * 0.22, (yb + FIB) / 2, G.x - w * 1.1, FIB + 6);
      c.lineTo(G.x + w * 1.1, FIB + 6);
      c.quadraticCurveTo(G.x + w * 0.22, (yb + FIB) / 2, G.x + w * 0.55, yb);
      c.closePath();
    }
  }
  function drawOil(c, G, neck, a) {
    withA(c, a, () => {
      c.save();
      c.fillStyle = oilFill(c, G.x, G.y, Math.max(G.rx, G.ry));
      c.beginPath(); c.ellipse(G.x, G.y, G.rx, G.ry, 0, 0, TAU); c.fill();
      if (neck > 0.5 && G.y + G.ry < FIB + 2) {
        oilShape(c, { x: G.x, y: G.y, rx: 0.01, ry: G.ry }, neck);
        c.fill();
      }
      c.lineWidth = 2.2; c.strokeStyle = '#6a3a0a';
      c.beginPath(); c.ellipse(G.x, G.y, G.rx, G.ry, 0, 0, TAU); c.stroke();
      c.fillStyle = 'rgba(255,240,200,0.45)'; c.beginPath(); c.ellipse(G.x - G.rx * 0.38, G.y - G.ry * 0.5, G.rx * 0.16, G.ry * 0.11, -0.5, 0, TAU); c.fill();
      c.restore();
    });
  }
  /* 油污半透明覆蓋層：讓鑽進去的尾巴看起來在油裡面 */
  function oilVeil(c, G, a) {
    withA(c, a, () => {
      c.save();
      c.beginPath(); c.rect(PX, PY, PW, FIB - PY); c.clip();
      c.beginPath(); c.ellipse(G.x, G.y, G.rx - 1, G.ry - 1, 0, 0, TAU); c.clip();
      c.fillStyle = 'rgba(214,132,40,0.42)'; c.fillRect(G.x - G.rx, G.y - G.ry, G.rx * 2, G.ry * 2);
      c.restore();
    });
  }
  function drawWaters(c, t, G, flow, a, avoid) {
    WP.forEach((w, k) => {
      let x = w.x + 8 * Math.sin(t * 0.8 + k * 1.9), y = w.y + 7 * Math.cos(t * 0.7 + k * 1.3);
      if (flow) x = PX + ((((x - PX) + flow) % (PW + 60)) + (PW + 60)) % (PW + 60) - 30;
      const dd = Math.hypot((x - G.x) / (G.rx + 40), (y - G.y) / (G.ry + 40));
      const fade = clamp01((dd - 1.04) * 9);
      if (y > FIB - 12) return;
      let hide = 0;
      if (avoid) avoid.forEach(b => { if (x > b[0] - 14 && x < b[2] + 14 && y > b[1] - 14 && y < b[3] + 14) hide = Math.max(hide, b[4]); });
      O4.water(c, x, y, 7.5, w.a + t * 0.6, { a: 0.85 * a * fade * (1 - hide) });
    });
  }
  /* 上方四部曲小膠囊列 + 右上圖例 */
  function chipRow(c, a, cur, doneUpTo, t) {
    if (a <= 0.02) return;
    const labs = [['①', L('溶解', 'Dissolve')], ['②', L('吸附', 'Adsorb')], ['③', L('搓揉', 'Rub')], ['④', L('沖洗', 'Rinse')]];
    let x = 48;
    labs.forEach((lb, i) => {
      const done = i < doneUpTo, on = i === cur;
      const col = on ? COL.yellow : done ? COL.green : COL.dim;
      const str = (done ? '✔ ' : lb[0] + ' ') + lb[1];
      const w = W5.tw(c, str, 22, false) + 28;
      if (on) withA(c, a, () => W5.glow(c, x + w / 2, 114, 70, COL.yellow, 0.16 + 0.1 * Math.sin(t * 4)));
      withA(c, a * (on || done ? 1 : 0.7), () => W5.pill(c, str, x, 114, col, 22, 'left', false));
      x += w;
      if (i < 3) { T(c, a * 0.8, '→', x + 13, 114, COL.dim, 22, 'center'); x += 26; }
    });
  }
  function legend(c, a, t) {
    if (a <= 0.02) return;
    withA(c, a, () => {
      c.fillStyle = 'rgba(11,26,21,0.78)'; W5.rr(c, 676, 98, 244, 72, 12); c.fill();
      c.strokeStyle = 'rgba(246,243,234,0.25)'; c.lineWidth = 1.5; c.stroke();
      tadHead(c, 696, 116, 1);
      T(c, 1, L('圓頭＝親水端', 'Head: loves water'), 714, 116, HEADC, 22, 'left', false, 196);
      O4.saponifSoap(c, 686, 150, { detail: false, s: 0.5, r: 16, n: 3, pitch: 12, t, wig: 4 });
      T(c, 1, L('尾巴＝親油端', 'Tail: loves oil'), 714, 150, TAILC, 22, 'left', false, 196);
    });
  }
  function microFrame(c, a) {
    O4.panel(c, PX, PY, PW, PH, { a, col: 'rgba(143,216,255,0.45)', bg: 'rgba(11,26,21,0.6)' });
    withA(c, a, () => {
      c.save(); W5.rr(c, PX + 2, PY + 2, PW - 4, FIB - PY - 2, 14); c.clip();
      const g = c.createLinearGradient(0, PY, 0, FIB);
      g.addColorStop(0, 'rgba(120,200,240,0.10)'); g.addColorStop(1, 'rgba(70,150,210,0.24)');
      c.fillStyle = g; c.fillRect(PX, PY, PW, FIB - PY);
      c.restore();
    });
  }
  function clipPanel(c) { W5.rr(c, PX + 2, PY + 2, PW - 4, PH - 4, 14); c.clip(); }

  /* ================================================================
     第 2 步：溶解與吸附
     ================================================================ */
  function drawStep2(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 2, 0, 0.4), L('溶解與吸附：小蝌蚪散開，尾巴鑽進油污', 'Dissolve & adsorb: tadpoles spread out, tails dig into grease'), COL.teal);
    const aM = fin(s, 2, 0.1, 0.45);
    microFrame(c, aM);
    const G = oilGeom(0, 0, t);
    withA(c, aM, () => {
      c.save(); clipPanel(c);
      drawWaters(c, t, G, 0, 1);
      drawOil(c, G, 0, 1);
      drawFibers(c, 0, t, 0);
      /* 擠成一團的清潔劑 */
      const ga = 1 - ease(seg(u, 0.9, 2.6));
      if (ga > 0.02) withA(c, ga, () => {
        c.fillStyle = 'rgba(110,226,160,0.30)'; c.strokeStyle = 'rgba(190,255,215,0.9)'; c.lineWidth = 2;
        c.beginPath(); c.ellipse(CLUMP.x, CLUMP.y, 78 + 30 * (1 - ga), 54 + 20 * (1 - ga), 0, 0, TAU); c.fill(); c.stroke();
      });
      /* 小蝌蚪 */
      const docked = [], heads = [];
      FREE.forEach((p, i) => {
        const e1 = ease(seg(u, 0.7 + i * 0.09, 2.3 + i * 0.09));
        const fp = freePos(i, t);
        let x = lerp(CLP[i].x, fp.x, e1), y = lerp(CLP[i].y, fp.y, e1);
        let ang = angLerp(CLP[i].ang + 0.4 * Math.sin(t * 1.5 + i), fp.ang, e1);
        const j = DOCKERS.indexOf(i);
        let d = 0;
        if (j >= 0) {
          const ta = dockTa(j);
          d = ease(seg(u, ta, ta + 0.85));
          if (d > 0) {
            const D = onOil(G, thDome(j));
            const mx = (x + D.x) / 2, my = Math.min(y, D.y) - 30;
            const m = 1 - d;
            x = m * m * x + 2 * m * d * mx + d * d * D.x; y = m * m * y + 2 * m * d * my + d * d * D.y;
            ang = angLerp(ang, D.ang, ease(seg(u, ta + 0.2, ta + 0.85)));
            if (d >= 1) docked.push({ x, y, j, ta });
          }
        }
        tad(c, x, y, ang, t, i * 1.3, lerp(10, 3, d), 1);
        heads.push([x, y]);
      });
      /* 鑽進去的尾巴蓋上半透明油層，圓頭重畫在上面（頭留在水中） */
      oilVeil(c, G, 1);
      heads.forEach(h => tadHead(c, h[0], h[1], 1));
      docked.forEach(dk => {
        const gk = seg(u, dk.ta + 0.85, dk.ta + 1.4);
        if (gk < 1) {
          const D = onOil(G, thDome(dk.j));
          spark(c, D.x - D.nx * HR * 1.6, D.y - D.ny * HR * 1.6, gk, OILT);
        }
      });
      c.restore();
    });
    /* 標籤 */
    chipRow(c, aM, u < 4.4 ? 0 : 1, u < 4.4 ? 0 : 1, t);
    legend(c, aM * seg(u, 0.4, 0.8), t);
    T(c, bump(u, 0.5, 0.9, 1.6, 2.0) * aM, L('清潔劑', 'Detergent'), CLUMP.x, CLUMP.y - 80, '#a8f0c4', 22, 'center', false, 160);
    T(c, bump(u, 0.5, 0.9, 4.3, 4.7) * aM, L('油污', 'Grease'), OIL0.x, OIL0.y - 34, OILT, 22, 'center', false, 120);
    T(c, seg(u, 0.5, 0.9) * aM, L('布料纖維', 'Cloth fibers'), 120, FIB + 40, TAILC, 22, 'center', false, 160);
    P(c, bump(u, 1.4, 1.8, 4.1, 4.5) * aM, L('清潔劑溶於水，小蝌蚪散開', 'Detergent dissolves; tadpoles spread out'), 520, 448, COL.teal, 22, 'center', false, 600);
    P(c, seg(u, 4.7, 5.1) * aM, L('尾巴（親油端）鑽進油污，圓頭留在水中', 'Tails (oil-loving) dig in; heads stay in water'), 520, 448, OILT, 22, 'center', false, 620);
    O4.caption(c, fin(s, 2, 9.3, 0.5), L('吸附：親油的尾巴鑽進油污，親水的圓頭朝外留在水中', 'Adsorb: oil-loving tails dig into the grease; water-loving heads stay out in the water'), COL.teal);
  }

  /* 第 3、4 步的小蝌蚪位置（在油滴／微胞上） */
  function micTads(G, k, u) {
    const out = [];
    for (let j = 0; j < NDOCK; j++) {
      const th = lerp(thDome(j), thFinD(j), ease(k));
      const D = onOil(G, th);
      out.push({ x: D.x, y: D.y, ang: D.ang, nx: D.nx, ny: D.ny, i: DOCKERS[j], th });
    }
    return out;
  }

  /* ================================================================
     第 3 步：搓揉 → 微胞
     ================================================================ */
  function drawStep3(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 3, 0, 0.4), L('搓揉：油污被連根拔起，包成「微胞」', 'Rub: the grease is lifted out and wrapped into a micelle'), COL.coral);
    const aM = fin(s, 3, 0, 0.3);
    microFrame(c, aM);
    const env = bump(u, 0.3, 0.9, 5.3, 5.9);
    const dx = 16 * env * Math.sin(t * 9);
    const lift = seg(u, 2.0, 5.6);
    const G = oilGeom(lift, dx, t);
    const neckW = G.rx * 0.6 * (1 - seg(lift, 0.5, 0.8));
    withA(c, aM, () => {
      c.save(); clipPanel(c);
      /* 說明文字出現時，該處的水分子淡出（不壓字） */
      const la3 = seg(u, 7.0, 7.6);
      drawWaters(c, t, G, 0, 1, [[150, 214, 340, 250, la3], [596, 170, 900, 206, la3], [596, 300, 900, 370, la3]]);
      drawOil(c, G, neckW, 1);
      drawFibers(c, dx, t, 0);
      /* 吸附中的 12 隻 */
      const L12 = micTads(G, lift, u);
      L12.forEach((m, j) => tad(c, m.x, m.y, m.ang, t, j * 1.3, 3, 1));
      /* 補位的 6 隻 */
      const late = [];
      LATERS.forEach((fi, q) => {
        const fp = freePos(fi, t);
        /* 油滴上升時，附近還在游的小蝌蚪被推開（不穿過油滴） */
        {
          const vx = fp.x - G.x, vy = fp.y - G.y, ER = G.rx + 95, ERy = G.ry + 95;
          if (Math.abs(vy) < ERy) {
            const xe = ER * Math.sqrt(1 - (vy / ERy) * (vy / ERy));
            if (Math.abs(vx) < xe) fp.x = G.x + (vx < 0 ? -xe : xe);
          }
        }
        const ta = lateTa(q), d = ease(seg(u, ta, ta + 0.9));
        const D = onOil(G, thFinL(q));
        let x = fp.x, y = fp.y, ang = fp.ang;
        if (d > 0) {
          const mx = (x + D.x) / 2, my = Math.max(y, D.y) + 30;
          const m = 1 - d;
          x = m * m * x + 2 * m * d * mx + d * d * D.x; y = m * m * y + 2 * m * d * my + d * d * D.y;
          ang = angLerp(ang, D.ang, ease(seg(u, ta + 0.2, ta + 0.9)));
        }
        tad(c, x, y, ang, t, fi * 1.3, lerp(10, 3, d), 1);
        late.push({ x, y, ta, D, d });
      });
      oilVeil(c, G, 1);
      L12.forEach(m => tadHead(c, m.x, m.y, 1));
      late.forEach(m => {
        tadHead(c, m.x, m.y, 1);
        if (m.d >= 1) spark(c, m.D.x - m.D.nx * HR * 1.6, m.D.y - m.D.ny * HR * 1.6, seg(u, m.ta + 0.9, m.ta + 1.4), OILT);
      });
      /* 拉斷瞬間 */
      const snapU = 2.0 + 3.6 * 0.8;
      spark(c, OIL0.x, FIB, seg(u, snapU - 0.15, snapU + 0.5), COL.yellow);
      /* 往上拔的箭頭 */
      const ua = bump(u, 2.2, 2.6, 4.9, 5.3);
      if (ua > 0.02) withA(c, ua * (0.65 + 0.35 * Math.sin(t * 6)), () => {
        W5.arrow(c, 690, 330, 690, 250 - 10 * Math.sin(t * 4), COL.yellow, 5, 16);
        W5.arrow(c, 270, 330, 270, 250 - 10 * Math.sin(t * 4 + 1), COL.yellow, 5, 16);
      });
      c.restore();
    });
    /* 搓揉往復箭頭 */
    if (env > 0.02) withA(c, aM * env, () => {
      const q = Math.sin(t * 9);
      W5.arrow(c, 330, 448, 330 - 40 - 22 * q, 448, COL.yellow, 6, 18);
      W5.arrow(c, 630, 448, 630 + 40 - 22 * q, 448, COL.yellow, 6, 18);
    });
    P(c, aM * env, L('搓揉！', 'Rub!'), 480, 448, COL.yellow, 22, 'center', false, 220);
    chipRow(c, aM, 2, 2, t);
    legend(c, aM, t);
    T(c, bump(u, 2.6, 3.0, 5.0, 5.4) * aM, L('連根拔起', 'Pulled up'), 770, 290, COL.yellow, 22, 'left', false, 150);

    /* 微胞說明 */
    const ma = seg(u, 7.0, 7.4) * aM;
    const my = G.y;
    if (ma > 0.02) withA(c, ma, () => {
      c.save(); c.setLineDash([5, 5]); c.lineWidth = 2;
      c.strokeStyle = COL.coral; c.beginPath(); c.moveTo(338, my); c.lineTo(G.x - G.rx - 26, my); c.stroke();
      c.restore();
      W5.glow(c, G.x, my, 150, COL.coral, 0.08 + 0.05 * Math.sin(t * 3));
    });
    P(c, ma, L('微胞 Micelle', 'Micelle'), 250, my, COL.coral, 22, 'center', false, 200);
    const ra = seg(u, 7.6, 8.0) * aM, ta = seg(u, 8.2, 8.6) * aM;
    if (ra > 0.02) withA(c, ra, () => {
      c.save(); c.setLineDash([4, 4]); c.lineWidth = 2; c.strokeStyle = HEADC;
      const hx = G.x + (MIC.r + HR) * Math.cos(-0.95), hy = G.y + (MIC.r + HR) * Math.sin(-0.95);
      c.beginPath(); c.moveTo(hx + 12, hy - 6); c.lineTo(596, 188); c.stroke(); c.restore();
    });
    T(c, ra, L('圓頭朝外（親水端）', 'Heads out (love water)'), 602, 188, HEADC, 22, 'left', false, 310);
    if (ta > 0.02) withA(c, ta, () => {
      c.save(); c.setLineDash([4, 4]); c.lineWidth = 2; c.strokeStyle = OILT;
      c.beginPath(); c.moveTo(G.x + 34, G.y + 22); c.lineTo(596, 318); c.stroke(); c.restore();
    });
    T(c, ta, L('尾巴朝內（親油端）', 'Tails in (love oil)'), 602, 318, OILT, 22, 'left', false, 310);
    T(c, ta, L('包住油污', 'holding the grease'), 602, 352, COL.white, 22, 'left', false, 310);
    P(c, seg(u, 6.1, 6.5) * aM, L('其他小蝌蚪補上底部，整顆油滴被包住', 'More tadpoles fill the gap and wrap the droplet'), 480, 448, COL.teal, 22, 'center', false, 620);

    O4.caption(c, fin(s, 3, 9.3, 0.5), L('微胞：尾巴朝內包住油污，圓頭朝外面對水', 'Micelle: tails point in around the grease, heads face out toward the water'), COL.coral);
  }

  /* ================================================================
     第 4 步：沖洗 → 衣服變乾淨 → 四部曲收束
     ================================================================ */
  const WATT = [0, 2, 4, 6, 8, 10, 12, 14, 16];   /* 18 個圓頭中被水分子吸引的（示意） */
  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O4.titlePill(c, fin(s, 4, 0, 0.4), L('沖洗：圓頭朝外的微胞被水帶走', 'Rinse: water carries the head-out micelle away'), COL.green);
    const aM = fin(s, 4, 0, 0.3) * (1 - ease(seg(u, 6.6, 7.1)));
    const fl = seg(u, 0.4, 1.4);
    const carry = ease(seg(u, 2.4, 6.3));
    const G0 = oilGeom(1, 0, t);
    const G = { x: G0.x + 640 * carry, y: G0.y + 34 * ease(seg(u, 2.0, 3.6)) + 6 * Math.sin(carry * 7), rx: MIC.r, ry: MIC.r };
    const flowOff = 150 * Math.max(0, u - 0.4) * fl;
    if (aM > 0.02) {
      microFrame(c, aM);
      withA(c, aM, () => {
        c.save(); clipPanel(c);
        /* 水流條紋 */
        withA(c, fl, () => {
          c.strokeStyle = 'rgba(236,250,255,0.45)'; c.lineWidth = 3; c.lineCap = 'round';
          for (let i = 0; i < 9; i++) {
            const y = 150 + i * 27 + 4 * Math.sin(t * 2 + i);
            const x = PX + ((t * 190 + i * 137) % (PW + 80)) - 40;
            c.beginPath(); c.moveTo(x, y); c.lineTo(x + 44, y); c.stroke();
          }
        });
        drawWaters(c, t, G, flowOff, 1);
        drawOil(c, G, 0, 1);
        const clean = seg(u, 5.4, 6.0);
        drawFibers(c, 0, t, clean);
        /* 18 隻：12＋6 */
        const all = [];
        for (let j = 0; j < NDOCK; j++) { const th = thFinD(j); all.push({ D: onOil(G, th), ph: j * 1.3, th: ((th % TAU) + TAU) % TAU }); }
        for (let q = 0; q < 6; q++) { const th = thFinL(q); all.push({ D: onOil(G, th), ph: (q + 12) * 1.3, th: ((th % TAU) + TAU) % TAU }); }
        all.forEach(m => tad(c, m.D.x, m.D.y, m.D.ang, t, m.ph, 3, 1));
        oilVeil(c, G, 1);
        all.forEach(m => tadHead(c, m.D.x, m.D.y, 1, null));
        /* 被吸引的水分子：H 朝向帶負電的圓頭 */
        const ordered = all.slice().sort((a, b) => a.th - b.th);
        WATT.forEach((wi, k) => {
          const m = ordered[wi]; if (!m) return;
          const ak = ease(seg(u, 0.8 + k * 0.16, 1.4 + k * 0.16));
          if (ak <= 0.02) return;
          const dist = HR + 15 + 26 * (1 - ak);
          const wx = m.D.x + m.D.nx * dist + 1.5 * Math.sin(t * 2 + k), wy = m.D.y + m.D.ny * dist + 1.5 * Math.cos(t * 1.7 + k);
          c.save(); c.globalAlpha *= ak * 0.9; c.setLineDash([3, 3]); c.strokeStyle = '#bfeaff'; c.lineWidth = 2;
          c.beginPath(); c.moveTo(m.D.x + m.D.nx * (HR + 1), m.D.y + m.D.ny * (HR + 1)); c.lineTo(wx - m.D.nx * 8, wy - m.D.ny * 8); c.stroke(); c.restore();
          O4.water(c, wx, wy, 7.5, Math.atan2(-m.D.ny, -m.D.nx), { a: ak, glow: ak < 0.95 ? '#4dd2ff' : null });
        });
        c.restore();
      });
      /* 水流箭頭 */
      withA(c, aM * fl * (0.7 + 0.3 * Math.sin(t * 5)), () => {
        const ox = 10 * ((t * 1.2) % 1);
        W5.arrow(c, 70 + ox, 330, 150 + ox, 330, WATERC, 6, 18);
      });
      T(c, aM * fl, L('水流', 'Flow'), 110, 296, WATERC, 22, 'center', false, 120);
      chipRow(c, aM, 3, 3, t);
      legend(c, aM, t);
      const la = seg(u, 1.0, 1.4) * (1 - seg(u, 5.0, 5.4));
      P(c, aM * la, L('微胞 Micelle', 'Micelle'), Math.min(G.x, 820), Math.min(G.y + MIC.r + 58, 404), COL.coral, 22, 'center', false, 200);
      P(c, aM * bump(u, 1.0, 1.4, 5.2, 5.6), L('水分子吸引朝外的圓頭（親水端），把微胞帶走', 'Water attracts the outward heads and carries the micelle off'), 480, 448, WATERC, 22, 'center', false, 760);
      P(c, aM * seg(u, 5.6, 6.0), L('✔ 油污被沖走，纖維乾淨了', '✔ Grease rinsed away: clean fibers'), 480, 448, COL.green, 22, 'center', false, 620);
    }

    /* ── 收束：宏觀衣服＋四部曲 ── */
    const aS = ease(seg(u, 6.9, 7.4));
    if (aS > 0.02) {
      O4.panel(c, 30, 88, 400, 388, { a: aS, col: 'rgba(246,243,234,0.28)', bg: 'rgba(11,26,21,0.55)' });
      withA(c, aS, () => {
        drawCloth(c, t, 1 - ease(seg(u, 7.0, 7.9)), 0, 0);
        for (let i = 0; i < 6; i++) {
          const ph = (t * 0.8 + i * 0.29) % 1;
          twinkle(c, STN.x - 60 + 130 * hash(i * 2.7 + 4), STN.y - 50 + 100 * hash(i * 3.9 + 2), 8 + 6 * Math.sin(ph * Math.PI), seg(u, 7.6, 8.0) * Math.sin(ph * Math.PI));
        }
        T(c, 1, L('衣服', 'Cloth'), CL0.x, 156, COL.white, 22, 'center', false, 160);
      });
      O4.stamp(c, L('✔ 衣服變乾淨了', '✔ Clean cloth!'), 230, 446, COL.green, seg(u, 7.9, 8.4), aS, 22, 360);

      P(c, aS, L('去污四部曲', 'Four cleaning steps'), 690, 112, COL.yellow, 22, 'center', false, 360);
      const rows = [
        { n: '1', txt: L('溶解：清潔劑溶於水', 'Dissolve: detergent dissolves in water'), col: COL.teal },
        { n: '2', txt: L('吸附：親油端鑽入油污', 'Adsorb: tails dig into the grease'), col: OILT },
        { n: '3', txt: L('搓揉：油污被連根拔起，形成微胞', 'Rub: grease lifts off, a micelle forms'), col: COL.coral },
        { n: '4', txt: L('沖洗：親水端被水分子帶走', 'Rinse: water carries the heads away'), col: COL.green }
      ];
      rows.forEach((r, i) => {
        const y = 172 + i * 70, t0 = 7.5 + i * 0.45;
        const lit = seg(u, t0, t0 + 0.3), pop = back(seg(u, t0, t0 + 0.4));
        const flash = bump(u, t0, t0 + 0.15, t0 + 0.4, t0 + 0.9);
        const ra = aS * (0.35 + 0.65 * lit);
        if (lit > 0.02) withA(c, aS, () => W5.glow(c, 690, y, 200, r.col, 0.05 + 0.12 * flash + 0.04 * Math.sin(t * 2.5 + i)));
        O4.panel(c, 450, y - 29, 480, 58, { a: ra, col: lit > 0.5 ? r.col : 'rgba(246,243,234,0.3)', lw: 2 + 2 * flash, r: 14, bg: 'rgba(16,40,33,0.92)' });
        withA(c, ra, () => {
          c.save(); c.translate(482, y); const sc = lit > 0.02 ? Math.max(0.6, pop) : 0.8; c.scale(sc, sc);
          W5.ball(c, 0, 0, 17, lit > 0.5 ? r.col : '#5d6e68');
          c.restore();
        });
        T(c, ra, r.n, 482, y + 1, O4.INK, 22, 'center', true);
        T(c, ra, r.txt, 512, y, lit > 0.5 ? COL.white : COL.dim, 22, 'left', false, 404);
      });
    }

    O4.caption(c, fin(s, 4, 9.4, 0.5), L('微胞外層朝外的是親水端，所以油污能被水沖走！', 'The heads face outward, so water can rinse the grease away!'), COL.green);
  }

  W5.register('micelle', {
    canvas: 'cvs-micelle',
    steps: [11, 11, 11, 11],
    draw(c, s) {
      O4.backdrop(c);
      if (s.n === 1) drawStep1(c, s);
      else if (s.n === 2) drawStep2(c, s);
      else if (s.n === 3) drawStep3(c, s);
      else drawStep4(c, s);
    }
  });
})();
