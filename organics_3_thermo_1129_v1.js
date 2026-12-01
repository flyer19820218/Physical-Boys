/* ==================================================================
   organics_3_thermo_1129_v1.js ｜ Tab 2-1：鏈狀聚合物（熱塑性）（cvs-thermo，960×540）
   四步：1 鏈狀結構像麵條（保鮮膜 PE／寶特瓶 PET；放大鏡：鏈並列、只有微弱引力、撈起一條其餘不跟）
        → 2 加熱到 150°C：溫度連續上升、PE 塌陷攤成透明一灘（放大鏡：鏈晃動加劇、引力斷開、滑開）
        → 3 刮刀把熔融塑膠刮進星形模穴、刮平、冷卻變硬、脫模；右側回收循環有小物件繞行
        → 4 五大鏈狀塑膠卡片依序彈出、各自小動畫、掃光
   draw 為時間的純函式（只看 s.t / s.u / s.n）；不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof O3 === 'undefined') return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = O3.L, T = O3.T, P = O3.P, fin = O3.fin, withA = O3.withA;
  const COLS = ['#ffe066', '#4dd2ff', '#ff8040', '#33cc99', '#f472b6', '#c4b5fd'];
  const backOut = x => { x = clamp01(x); const k = 1.70158; return 1 + (k + 1) * Math.pow(x - 1, 3) + k * Math.pow(x - 1, 2); };

  function starPath(c, cx, cy, R, ir) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? R * (ir || 0.44) : R;
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath();
  }

  /* 立體實心星星（冷卻定型後的成品） */
  function solidStar(c, cx, cy, R, rot, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.translate(cx, cy); c.rotate(rot || 0);
    const g = c.createLinearGradient(-R, -R, R, R);
    g.addColorStop(0, '#fff3a8'); g.addColorStop(0.5, '#ffe066'); g.addColorStop(1, '#e0a92a');
    c.fillStyle = g; c.strokeStyle = O3.INK; c.lineWidth = 2.6;
    starPath(c, 0, 0, R, 0.44); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,250,215,0.6)'; c.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) {
      const an = -Math.PI / 2 + i * TAU / 5;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(an) * R * 0.86, Math.sin(an) * R * 0.86); c.stroke();
    }
    c.fillStyle = 'rgba(255,255,255,0.55)';
    c.beginPath(); c.ellipse(-R * 0.2, -R * 0.22, R * 0.26, R * 0.09, -0.55, 0, TAU); c.fill();
    c.restore();
  }

  function sparkle(c, x, y, r, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = '#fff6c2';
    c.beginPath();
    for (let k = 0; k < 8; k++) {
      const rr = k % 2 ? r * 0.28 : r, an = k * Math.PI / 4;
      c.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr);
    }
    c.closePath(); c.fill();
    c.restore();
  }

  /* ================================================================
     共用：放大鏡內的鏈狀聚合物（有頭有尾的長鏈；vib=熱運動、melt=滑開、lift=撈起一條）
     ================================================================ */
  const CH = [
    { x: -34, y: -94, len: 236, ang: 0.07, dir: 1, ph: 0.0 },
    { x: 36, y: -56, len: 262, ang: -0.05, dir: -1, ph: 1.7 },
    { x: -14, y: -18, len: 270, ang: 0.03, dir: 1, ph: 3.1 },
    { x: 28, y: 20, len: 252, ang: -0.08, dir: -1, ph: 0.9 },
    { x: -30, y: 58, len: 258, ang: 0.05, dir: 1, ph: 2.4 },
    { x: 18, y: 94, len: 228, ang: -0.04, dir: -1, ph: 4.0 }
  ];
  function chainPts(i, cx, cy, t, o) {
    const ch = CH[i], vib = o.vib || 0, melt = o.melt || 0;
    const xc = cx + ch.x + 9 * Math.sin(0.33 * t + i * 1.7) + melt * ch.dir * (30 + 26 * Math.sin(0.62 * t + i * 1.3));
    const yc = cy + ch.y * (1 + 0.06 * melt) + 3.5 * Math.sin(0.27 * t + i) + melt * 10 * Math.sin(0.5 * t + i * 2.1);
    const an = ch.ang + melt * 0.22 * Math.sin(0.41 * t + i * 1.3);
    const ca = Math.cos(an), sa = Math.sin(an);
    const jit = 1.0 + 5 * vib;
    const pts = [];
    for (let s = -ch.len / 2; s <= ch.len / 2 + 0.1; s += 8) {
      const ly = (7 + 5 * melt) * Math.sin(s * 0.045 + ch.ph + 0.5 * Math.sin(0.45 * t + i))
        + jit * Math.sin(s * 0.085 + t * (7 + i * 0.9)) * (0.6 + 0.4 * Math.sin(s * 0.03 + t * 3.1 + i))
        + jit * 0.55 * Math.sin(s * 0.055 - t * (10 + i));
      let x = xc + s * ca - ly * sa, y = yc + s * sa + ly * ca;
      if (o.lift && o.lift.i === i && o.lift.amt > 0.1) {
        const d = (x - o.lift.x) / 46;
        y -= o.lift.amt * Math.exp(-d * d);
      }
      pts.push({ x, y });
    }
    return pts;
  }
  function chainField(c, cx, cy, t, o) {
    const all = CH.map((_, i) => chainPts(i, cx, cy, t, o));
    /* 分子間微弱引力（淡虛線；距離拉開就斷） */
    const att = o.attract == null ? 1 : o.attract;
    if (att > 0.02) {
      c.save(); c.lineCap = 'round'; c.lineWidth = 2; c.setLineDash([3, 5]); c.lineDashOffset = -t * 12;
      for (let i = 0; i < all.length - 1; i++) {
        const A = all[i], B = all[i + 1];
        [0.2, 0.42, 0.64, 0.86].forEach((f, j) => {
          const p = A[Math.round(f * (A.length - 1))];
          let q = null, best = 9;
          B.forEach(b => { const d = Math.abs(b.x - p.x); if (d < best) { best = d; q = b; } });
          if (!q) return;
          const gap = q.y - p.y;
          const k = clamp01((58 - gap) / 18) * clamp01((gap - 12) / 6);
          const al = att * k * (0.5 + 0.3 * Math.sin(t * 2.3 + i * 1.7 + j * 2.1));
          if (al < 0.03) return;
          c.strokeStyle = 'rgba(255,240,170,' + al.toFixed(3) + ')';
          c.beginPath(); c.moveTo(p.x, p.y + 6); c.lineTo(q.x, q.y - 6); c.stroke();
        });
      }
      c.restore();
    }
    all.forEach((pts, i) => O3.polymerChain(c, pts, COLS[i], 5.2, { beads: true, beadStep: 3, beadR: 4.2 }));
    return all;
  }

  /* 金屬叉（放大鏡內「撈麵條」示意；叉尖在 (x,y)） */
  function fork(c, x, y, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.lineCap = 'round'; c.lineJoin = 'round';
    const draw = (lw, col) => {
      c.strokeStyle = col; c.lineWidth = lw;
      c.beginPath(); c.moveTo(x + 26, y - 170); c.lineTo(x + 6, y - 46); c.stroke();
      c.beginPath(); c.moveTo(x - 16, y - 40); c.quadraticCurveTo(x + 4, y - 52, x + 24, y - 40); c.stroke();
      [-14, -4, 6, 16].forEach(dx => { c.beginPath(); c.moveTo(x + dx + 2, y - 42); c.lineTo(x + dx, y); c.stroke(); });
    };
    draw(8, 'rgba(11,26,21,0.9)'); draw(4, '#cfd9dc');
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(x + 24, y - 160); c.lineTo(x + 7, y - 56); c.stroke();
    c.restore();
  }

  /* ================================================================
     第 1 步：保鮮膜與寶特瓶的質感＋放大鏡看鏈並列、只有微弱引力、撈起一條
     ================================================================ */
  function filmBox(c, t, a) {
    withA(c, a, () => {
      /* 陰影 */
      c.fillStyle = 'rgba(7,16,13,0.45)';
      c.beginPath(); c.ellipse(158, 448, 104, 8, 0, 0, TAU); c.fill();
      /* 上蓋與右側面 */
      c.strokeStyle = O3.INK; c.lineWidth = 2.2; c.lineJoin = 'round';
      c.fillStyle = '#f4cf3c';
      c.beginPath(); c.moveTo(70, 392); c.lineTo(86, 376); c.lineTo(246, 376); c.lineTo(230, 392); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#c99b1c';
      c.beginPath(); c.moveTo(230, 392); c.lineTo(246, 376); c.lineTo(246, 430); c.lineTo(230, 446); c.closePath(); c.fill(); c.stroke();
      /* 卷筒（從開口看見） */
      const rg = c.createLinearGradient(0, 372, 0, 392);
      rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.5, '#d8eef6'); rg.addColorStop(1, '#a8c8d4');
      c.fillStyle = rg; c.strokeStyle = 'rgba(120,150,160,0.9)'; c.lineWidth = 1.6;
      W5.rr(c, 92, 374, 144, 16, 8); c.fill(); c.stroke();
      /* 正面 */
      const fg = c.createLinearGradient(70, 392, 70, 446);
      fg.addColorStop(0, '#ffe066'); fg.addColorStop(1, '#e8b92c');
      c.fillStyle = fg; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
      W5.rr(c, 70, 392, 160, 54, 6); c.fill(); c.stroke();
      c.fillStyle = 'rgba(77,210,255,0.85)'; W5.rr(c, 84, 410, 54, 22, 5); c.fill();
      /* 鋸齒刀口 */
      c.strokeStyle = '#7b8a8e'; c.lineWidth = 1.6;
      c.beginPath();
      for (let x = 74; x <= 226; x += 6) c.lineTo(x, 394 + ((x / 6) % 2 ? 3 : 0));
      c.stroke();
      /* 拉出來的透明保鮮膜：垂在正面、下緣微微飄動 */
      const flut = k => 3 * Math.sin(t * 1.7 + k * 0.08) + 1.5 * Math.sin(t * 2.9 + k * 0.17);
      const sheet = () => {
        c.beginPath();
        c.moveTo(98, 384);
        c.lineTo(232, 384);
        c.quadraticCurveTo(250, 404, 248 + flut(240), 436);
        for (let x = 248; x >= 96; x -= 8) c.lineTo(x, 434 + flut(x) + 3 * Math.sin(x * 0.21));
        c.quadraticCurveTo(88, 412, 98, 384);
        c.closePath();
      };
      c.fillStyle = 'rgba(214,240,252,0.30)'; sheet(); c.fill();
      c.save(); sheet(); c.clip();
      /* 流動反光帶 */
      const sx = 40 + ((t * 52) % 300);
      const sg = c.createLinearGradient(sx - 40, 380, sx + 40, 440);
      sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.55)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = sg; c.fillRect(60, 370, 220, 80);
      /* 皺褶 */
      c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1.3;
      [[110, 0.9], [140, 1.6], [172, 2.4], [205, 0.4], [226, 3.1]].forEach(([x, ph]) => {
        c.beginPath(); c.moveTo(x, 388);
        c.bezierCurveTo(x + 6 + 3 * Math.sin(t + ph), 402, x - 6, 416, x + 2 + flut(x), 434);
        c.stroke();
      });
      c.restore();
      c.strokeStyle = 'rgba(235,250,255,0.8)'; c.lineWidth = 1.6; sheet(); c.stroke();
    });
  }

  function petBottle(c, cx, botY, t, a) {
    const hw = y => {                       /* 瓶身半寬（y 相對瓶底往上） */
      if (y > 140) return 13;
      if (y > 112) return lerp(31, 13, ease((y - 112) / 28));
      return 31;
    };
    const outline = () => {
      c.beginPath();
      c.moveTo(cx - 13, botY - 148);
      for (let y = 148; y >= 8; y -= 4) c.lineTo(cx - hw(y) - (y < 24 && y > 12 ? 1.5 : 0) + (y > 40 && y < 108 && ((y - 40) % 22) < 3 ? 1.6 : 0), botY - y);
      c.quadraticCurveTo(cx - 31, botY, cx - 18, botY);
      c.lineTo(cx - 8, botY - 4); c.lineTo(cx, botY); c.lineTo(cx + 8, botY - 4); c.lineTo(cx + 18, botY);
      c.quadraticCurveTo(cx + 31, botY, cx + 31, botY - 8);
      for (let y = 8; y <= 148; y += 4) c.lineTo(cx + hw(y) - (y > 40 && y < 108 && ((y - 40) % 22) < 3 ? 1.6 : 0), botY - y);
      c.closePath();
    };
    withA(c, a, () => {
      c.fillStyle = 'rgba(7,16,13,0.45)';
      c.beginPath(); c.ellipse(cx + 4, botY + 2, 40, 6, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(170,225,250,0.20)'; outline(); c.fill();
      c.save(); outline(); c.clip();
      /* 水（液面水平、輕微晃動） */
      const lv = botY - 92 + 2.2 * Math.sin(t * 1.8), tilt = 0.05 * Math.sin(t * 1.3);
      const wg = c.createLinearGradient(0, lv, 0, botY);
      wg.addColorStop(0, 'rgba(120,205,255,0.55)'); wg.addColorStop(1, 'rgba(40,140,220,0.62)');
      c.fillStyle = wg;
      c.beginPath(); c.moveTo(cx - 40, lv - tilt * 40); c.lineTo(cx + 40, lv + tilt * 40); c.lineTo(cx + 40, botY + 4); c.lineTo(cx - 40, botY + 4); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(230,248,255,0.9)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(cx - 40, lv - tilt * 40); c.lineTo(cx + 40, lv + tilt * 40); c.stroke();
      /* 小氣泡上升 */
      for (let i = 0; i < 4; i++) {
        const p = ((t * 0.35 + hash(i * 5.1)) % 1);
        const by = lerp(botY - 10, lv + 6, p), bx = cx - 18 + 36 * hash(i * 2.7) + 2 * Math.sin(t * 3 + i);
        c.strokeStyle = 'rgba(255,255,255,' + (0.7 * Math.sin(p * Math.PI)).toFixed(3) + ')'; c.lineWidth = 1.2;
        c.beginPath(); c.arc(bx, by, 2 + hash(i) * 1.5, 0, TAU); c.stroke();
      }
      /* 標籤環 */
      c.fillStyle = 'rgba(51,204,153,0.88)'; c.fillRect(cx - 34, botY - 82, 68, 30);
      c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(cx - 34, botY - 82, 68, 4);
      /* 縱向高光（隨時間微移） */
      const hx = cx - 19 + 3 * Math.sin(t * 0.8);
      const hg = c.createLinearGradient(hx - 5, 0, hx + 7, 0);
      hg.addColorStop(0, 'rgba(255,255,255,0)'); hg.addColorStop(0.5, 'rgba(255,255,255,0.7)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = hg; c.fillRect(hx - 5, botY - 136, 12, 124);
      c.fillStyle = 'rgba(255,255,255,0.28)'; c.fillRect(cx + 18, botY - 104, 4, 80);
      c.restore();
      c.strokeStyle = 'rgba(225,246,255,0.92)'; c.lineWidth = 2.2; c.lineJoin = 'round'; outline(); c.stroke();
      O3.T(c, 1, 'PET', cx, botY - 67, O3.INK, 22, 'center', true);
      /* 瓶蓋 */
      c.fillStyle = '#33cc99'; c.strokeStyle = O3.INK; c.lineWidth = 2.2;
      W5.rr(c, cx - 16, botY - 170, 32, 20, 4); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(11,26,21,0.4)'; c.lineWidth = 1.4;
      for (let x = cx - 11; x <= cx + 11; x += 4.4) { c.beginPath(); c.moveTo(x, botY - 167); c.lineTo(x, botY - 153); c.stroke(); }
      c.fillStyle = '#e8f6fb'; c.strokeStyle = 'rgba(225,246,255,0.9)';
      W5.rr(c, cx - 18, botY - 151, 36, 5, 2); c.fill(); c.stroke();
    });
  }

  function drawStep1(c, s) {
    O3.backdrop(c, { bench: 448 });
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 1, 0, 0.4), L('鏈狀聚合物（熱塑性）：一條條長鏈並列，彼此沒有橫橋', 'Chain polymers (thermoplastics): separate chains, NO cross-links'), COL.teal);

    const aObj = fin(s, 1, 0.3, 0.8);
    const aBot = fin(s, 1, 0.7, 0.8);
    c.save(); c.translate(360, 446 + 18 * (1 - aObj)); c.scale(1.3, 1.3); c.translate(-158, -446);
    filmBox(c, t, aObj);
    c.restore();
    c.save(); c.translate(132, 446 + 18 * (1 - aBot)); c.scale(1.3, 1.3); c.translate(-132, -446);
    petBottle(c, 132, 446, t, aBot);
    c.restore();
    P(c, fin(s, 1, 0.9, 0.5), L('保鮮膜 PE', 'Cling film (PE)'), 360, 318, COL.teal, 22, 'center', false, 220);
    P(c, fin(s, 1, 1.2, 0.5), L('寶特瓶 PET', 'Bottle (PET)'), 132, 196, COL.green, 22, 'center', false, 200);

    /* 撈麵條：叉子下降 → 撈起一條 → 放開滑回 */
    const down = ease(seg(u, 4.2, 5.0));
    const up = ease(seg(u, 5.0, 6.2));
    const rel = ease(seg(u, 6.9, 7.8));
    const wob = u > 7.8 ? 9 * Math.sin((u - 7.8) * 9) * Math.exp(-(u - 7.8) * 2.4) : 0;
    const liftAmt = 74 * up * (1 - rel) + wob;
    const LX = 666 + 26, LCX = 666, LCY = 250;
    const chainY = LCY + CH[2].y;
    const forkY = u < 5.0 ? lerp(LCY - 190, chainY + 10, down) : (u < 6.9 ? chainY + 10 - 74 * up : lerp(chainY + 10 - 74, LCY - 200, ease(seg(u, 6.9, 7.9))));
    const forkA = seg(u, 4.1, 4.4) * (1 - seg(u, 7.6, 7.95));

    O3.loupe(c, LCX, LCY, 136, fin(s, 1, 1.0, 0.6), cc => {
      chainField(cc, LCX, LCY, t, { vib: 0, melt: 0, attract: fin(s, 1, 2.0, 0.8), lift: { i: 2, x: LX, amt: liftAmt } });
      fork(cc, LX, forkY, forkA);
    }, { from: [392, 392], rim: COL.teal });

    P(c, fin(s, 1, 2.4, 0.5), L('像一碗麵條：鏈與鏈只靠微弱引力靠近', 'Like spaghetti: only weak pulls between chains'), 666, 424, COL.teal, 22, 'center', false, 560);
    O3.caption(c, fin(s, 1, 7.8, 0.5), L('分子鏈之間沒有共價鍵綁死，一受熱就能自由滑動！', 'No covalent cross-links tie the chains — heat lets them slide!'), COL.yellow);
  }

  /* ================================================================
     第 2 步：加熱板升溫到 150°C → PE 塌陷攤成透明一灘；放大鏡同步
     ================================================================ */
  function hotPlate(c, cx, botY, tempC, hotK, knobK, t) {
    if (hotK > 0.05) W5.glow(c, cx, botY - 86, 190, '#ff6b3d', 0.28 * hotK);
    c.save();
    c.fillStyle = 'rgba(7,16,13,0.45)';
    c.beginPath(); c.ellipse(cx, botY + 1, 176, 8, 0, 0, TAU); c.fill();
    const bg = c.createLinearGradient(0, botY - 66, 0, botY - 2);
    bg.addColorStop(0, '#eef3f1'); bg.addColorStop(1, '#b9c6c2');
    c.fillStyle = bg; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
    W5.rr(c, cx - 170, botY - 66, 340, 62, 12); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; W5.rr(c, cx - 162, botY - 62, 324, 5, 3); c.fill();
    /* 加熱面（發紅） */
    const hp = c.createLinearGradient(cx - 154, 0, cx + 154, 0);
    const hc = O3.mixHex('#4a5658', '#e0482b', hotK), hc2 = O3.mixHex('#5d6b6e', '#ff7a3d', hotK);
    hp.addColorStop(0, hc); hp.addColorStop(0.5, hc2); hp.addColorStop(1, hc);
    c.fillStyle = hp; c.strokeStyle = O3.INK;
    W5.rr(c, cx - 154, botY - 76, 308, 12, 4); c.fill(); c.stroke();
    /* 數位溫度窗 */
    c.fillStyle = '#152520'; W5.rr(c, cx - 150, botY - 54, 124, 38, 7); c.fill();
    W5.label(c, Math.round(tempC) + ' °C', cx - 88, botY - 35, hotK > 0.2 ? COL.coral : COL.teal, 24, 'center', true);
    /* 指示燈與旋鈕 */
    W5.glow(c, cx + 40, botY - 35, 14, '#ff4d4d', 0.6 * hotK * (0.75 + 0.25 * Math.sin(t * 5)));
    W5.ball(c, cx + 40, botY - 35, 5, hotK > 0.05 ? '#ff4d4d' : '#6a7a76');
    const kx = cx + 110, ky = botY - 35, ka = lerp(-2.4, 0.9, knobK);
    W5.ball(c, kx, ky, 17, '#3c4a4c');
    c.strokeStyle = O3.INK; c.lineWidth = 2; c.beginPath(); c.arc(kx, ky, 17, 0, TAU); c.stroke();
    c.strokeStyle = '#ffe066'; c.lineWidth = 3.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(kx, ky); c.lineTo(kx + Math.cos(ka) * 13, ky + Math.sin(ka) * 13); c.stroke();
    /* 鋁盤 */
    const pg = c.createLinearGradient(0, botY - 88, 0, botY - 76);
    pg.addColorStop(0, '#dfe7e9'); pg.addColorStop(1, '#8f9c9f');
    c.fillStyle = pg; c.strokeStyle = '#435053'; c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(cx - 134, botY - 88); c.lineTo(cx - 124, botY - 76);
    c.lineTo(cx + 124, botY - 76); c.lineTo(cx + 134, botY - 88);
    c.closePath(); c.fill(); c.stroke();
    c.restore();
  }

  function melamineBowl(c, x, y) {
    c.save();
    c.fillStyle = 'rgba(7,16,13,0.35)';
    c.beginPath(); c.ellipse(x, y, 30, 3, 0, 0, TAU); c.fill();
    const g = c.createLinearGradient(x - 30, 0, x + 30, 0);
    g.addColorStop(0, '#d9e0dc'); g.addColorStop(0.4, '#ffffff'); g.addColorStop(1, '#c6cfcb');
    c.fillStyle = g; c.strokeStyle = O3.INK; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x - 32, y - 26); c.quadraticCurveTo(x - 30, y, x - 12, y);
    c.lineTo(x + 12, y); c.quadraticCurveTo(x + 30, y, x + 32, y - 26); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#e9efec';
    c.beginPath(); c.ellipse(x, y - 26, 32, 6, 0, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = '#4d7ccf'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x - 27, y - 16); c.quadraticCurveTo(x, y - 10, x + 27, y - 16); c.stroke();
    c.restore();
  }

  function peBlobPts(px, py, meltK, t) {
    const hw = lerp(44, 84, meltK) + 3 * meltK * Math.sin(t * 0.9);
    const H = lerp(40, 11, meltK);
    const cr = 1 - ease(seg(meltK, 0, 0.75));
    const ex = lerp(2, 6, meltK), ey = lerp(0.62, 0.32, meltK);
    const pts = [];
    const N = 22;
    for (let j = 0; j <= N; j++) {
      const xf = -1 + 2 * j / N;
      const prof = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(xf), ex)), ey);
      const bump = cr * (0.28 * Math.sin(xf * 7 + 1.3) + 0.18 * Math.sin(xf * 13 + 0.4) + 0.1 * Math.sin(xf * 21));
      const rip = meltK * 1.4 * Math.sin(xf * 9 - t * 3.2);
      pts.push({ x: px + xf * hw, y: py - H * prof * (1 + bump) - rip * prof });
    }
    pts.push({ x: px + hw + 2, y: py + 1 });
    pts.push({ x: px - hw - 2, y: py + 1 });
    return pts;
  }

  function drawStep2(c, s) {
    O3.backdrop(c, { bench: 448 });
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 2, 0, 0.4), L('加熱到 150°C：長鏈劇烈晃動滑開 ➔ 塑膠變軟熔化！', 'Heat to 150 °C: chains jiggle & slide ➔ plastic melts!'), COL.coral);

    const knobK = ease(seg(u, 0.6, 1.2));
    const heatK = clamp01((u - 1.0) / 5.4);
    const hk = heatK < 1 ? heatK * (2 - heatK) * 0.5 + heatK * 0.5 : 1;   /* 先快後慢、連續上升 */
    const temp = 25 + 125 * hk + (hk >= 1 ? 0.4 * Math.sin(t * 2) : 0);
    const meltK = ease(seg(u, 3.8, 7.8));

    const SX = x => 240 + (x - 256) * 1.25, SY = y => 448 + (y - 448) * 1.25;
    c.save(); c.translate(240, 448); c.scale(1.25, 1.25); c.translate(-256, -448);
    hotPlate(c, 256, 448, temp, hk, knobK, t);
    O3.thermoHeatWaves(c, 120, 400, 352, 130, t, hk, { n: 8 });

    /* 盤上：PE 由皺皺的固態膜團塌陷攤開成透明一灘；美耐皿碗不變 */
    const px = 214 - 4 * meltK, py = 361;
    O3.thermoMelt(c, peBlobPts(px, py, meltK, t), {
      solid: lerp(0.55, 0, meltK), meltCol: '#d4f1fb', solidCol: '#eef5f6',
      wrinkle: 1 - ease(seg(meltK, 0, 0.7)), seed: 3,
      rippleK: ease(seg(meltK, 0.55, 1)), ripple: t, shine: 0.5 + 0.4 * Math.sin(t * 0.9)
    });
    melamineBowl(c, 330, 361);
    c.restore();
    T(c, fin(s, 2, 0.5, 0.5), L('美耐皿', 'Melamine'), SX(330) + 6, 284, COL.dim, 22, 'center', false, 120);

    const solidA = fin(s, 2, 0.5, 0.5) * (1 - seg(meltK, 0.42, 0.52));
    const liqA = seg(meltK, 0.52, 0.62);
    P(c, solidA, L('固態 PE 塑膠', 'Solid PE'), SX(200), 256, COL.white, 22, 'center', false, 190);
    P(c, liqA, L('變軟熔化成液態', 'Melts into liquid'), SX(200), 256, COL.coral, 22, 'center', false, 220);

    O3.loupe(c, 652, 250, 136, fin(s, 2, 0.2, 0.5), cc => {
      chainField(cc, 652, 250, t, { vib: hk, melt: meltK, attract: 1 - ease(seg(meltK, 0.05, 0.6)) });
    }, { from: [SX(px + 10), SY(py - 12)], rim: COL.coral });

    /* 溫度計（與放大鏡同步） */
    const tk = (temp - 0) / 170;
    O3.thermoThermometer(c, 868, 136, 382, tk, { hot: hk, marks: [150 / 170], a: fin(s, 2, 0.3, 0.5) });
    T(c, fin(s, 2, 0.3, 0.5), Math.round(temp) + '°C', 868, 106, hk > 0.2 ? COL.coral : COL.teal, 24, 'center', true);
    T(c, fin(s, 2, 0.3, 0.5), '150', 912, 136 + (382 - 136 - 18) * (1 - 150 / 170) - 2, COL.yellow, 22, 'left', true);

    P(c, fin(s, 2, 4.4, 0.5), L('鏈滑動分開 ➔ 固體熔化成可流動狀態', 'Chains slide apart ➔ the solid flows'), 652, 424, COL.coral, 22, 'center', false, 520);
    O3.caption(c, fin(s, 2, 7.9, 0.5), L('受熱會變軟熔化、可以重新塑形的性質，稱為「熱塑性」！', 'Softening on heating so it can be reshaped = thermoplasticity!'), COL.yellow);
  }

  /* ================================================================
     第 3 步：俯視——刮刀把熔融塑膠刮進星形模穴、刮平、冷卻、脫模；右側回收循環
     ================================================================ */
  const MX = 334, MY = 278, MS = 168, CAV = MS * 0.305;
  const PANX = 136, PANY = 278;

  function panTop(c, hot, t) {
    c.save();
    c.fillStyle = 'rgba(7,16,13,0.45)';
    W5.rr(c, PANX - 74, PANY - 70, 152, 152, 18); c.fill();
    const bg = c.createLinearGradient(PANX - 76, PANY - 76, PANX + 76, PANY + 76);
    bg.addColorStop(0, '#eef3f1'); bg.addColorStop(1, '#a9b7b3');
    c.fillStyle = bg; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
    W5.rr(c, PANX - 78, PANY - 76, 152, 152, 18); c.fill(); c.stroke();
    W5.glow(c, PANX - 2, PANY, 84, '#ff6b3d', 0.3 * hot);
    const rg = c.createRadialGradient(PANX - 2, PANY, 8, PANX - 2, PANY, 62);
    rg.addColorStop(0, O3.mixHex('#7d8a8c', '#ff7a3d', hot));
    rg.addColorStop(1, O3.mixHex('#4a5658', '#c93c22', hot));
    c.fillStyle = rg; c.beginPath(); c.arc(PANX - 2, PANY, 62, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,190,140,' + (0.35 * hot).toFixed(3) + ')'; c.lineWidth = 1.5;
    [44, 28].forEach(r => { c.beginPath(); c.arc(PANX - 2, PANY, r, 0, TAU); c.stroke(); });
    c.restore();
  }

  function spatula(c, bx, by, a, lift) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    const off = 6 + 10 * lift;
    c.fillStyle = 'rgba(7,16,13,0.35)';
    W5.rr(c, bx - 4 + off, by - 46 + off, 12, 92, 5); c.fill();
    c.translate(0, -4 * lift);
    /* 木柄（往左延伸） */
    c.save(); c.translate(bx - 2, by); c.rotate(-2.35);
    c.fillStyle = '#9fb0b4'; c.strokeStyle = O3.INK; c.lineWidth = 2.2;
    W5.rr(c, 0, -6, 30, 12, 3); c.fill(); c.stroke();
    c.fillStyle = '#c89d66';
    W5.rr(c, 28, -9, 64, 18, 8); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.3)'; W5.rr(c, 32, -6, 56, 4, 2); c.fill();
    c.restore();
    c.strokeStyle = O3.INK; c.lineWidth = 2.2;
    /* 金屬刀片（俯視：薄而寬） */
    const g = c.createLinearGradient(bx - 4, 0, bx + 8, 0);
    g.addColorStop(0, '#9aa8ab'); g.addColorStop(0.5, '#eef4f5'); g.addColorStop(1, '#aebbbe');
    c.fillStyle = g;
    W5.rr(c, bx - 4, by - 44, 12, 88, 5); c.fill(); c.stroke();
    c.restore();
  }

  function circlePts(cx, cy, rx, ry, t, wob, flatL) {
    const pts = [];
    for (let k = 0; k < 26; k++) {
      const th = k / 26 * TAU;
      const w = 1 + wob * (0.06 * Math.sin(th * 3 + t * 2.6) + 0.04 * Math.sin(th * 5 - t * 3.3));
      let x = cx + Math.cos(th) * rx * w;
      if (flatL != null && x < flatL) x = flatL + (x - flatL) * 0.15;
      pts.push({ x, y: cy + Math.sin(th) * ry * w });
    }
    return pts;
  }

  /* 回收循環的小物件：固態瓶 → 熔化團 → 星星 */
  function loopItem(c, x, y, kind, k, t, hot) {
    c.save();
    if (kind === 'blob') {
      const pts = circlePts(x, y + 4, 22 + 3 * Math.sin(t * 3), 13, t, 1.6, null);
      W5.glow(c, x, y, 34, '#ff6b3d', 0.35 * hot);
      O3.thermoMelt(c, pts, { solid: 0, meltCol: O3.mixHex('#d4f1fb', '#ffb08a', hot * 0.6), ripple: t, rippleK: 0.6, shine: 0.5 + 0.3 * Math.sin(t * 2) });
    } else if (kind === 'bottle') {
      c.translate(x, y); c.scale(k, k);
      c.fillStyle = 'rgba(170,225,250,0.55)'; c.strokeStyle = 'rgba(235,250,255,0.95)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-6, -24); c.lineTo(-6, -18); c.quadraticCurveTo(-13, -14, -13, -6); c.lineTo(-13, 20);
      c.quadraticCurveTo(-13, 24, -9, 24); c.lineTo(9, 24); c.quadraticCurveTo(13, 24, 13, 20); c.lineTo(13, -6);
      c.quadraticCurveTo(13, -14, 6, -18); c.lineTo(6, -24); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#33cc99'; W5.rr(c, -7, -30, 14, 7, 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(-8, -8, 3, 26);
    } else if (kind === 'star') {
      solidStar(c, x, y, 22 * k, 0.15 * Math.sin(t * 1.5), 1);
    } else if (kind === 'cup') {
      c.translate(x, y); c.scale(k, k);
      c.fillStyle = '#7cc8ff'; c.strokeStyle = O3.INK; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-16, -18); c.lineTo(16, -18); c.lineTo(11, 20); c.lineTo(-11, 20); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-11, -14, 4, 28);
    }
    c.restore();
  }

  function drawRecycleLoop(c, s, aR) {
    const t = s.t, u = s.u;
    const N0 = { x: 698, y: 208 }, N1 = { x: 588, y: 330 }, N2 = { x: 808, y: 330 };
    withA(c, aR, () => {
      /* 三段弧形箭頭（流動虛線） */
      const legs = [[N0, N1, COL.coral], [N1, N2, COL.teal], [N2, N0, COL.green]];
      legs.forEach(([A, B, col], li) => {
        const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
        const nx = mx - 698, ny = my - 283, nl = Math.hypot(nx, ny) || 1;
        const qx = mx + nx / nl * 26, qy = my + ny / nl * 26;
        const sh = 0.16, eh = 0.84;
        const P2 = f => ({ x: (1 - f) * (1 - f) * A.x + 2 * (1 - f) * f * qx + f * f * B.x, y: (1 - f) * (1 - f) * A.y + 2 * (1 - f) * f * qy + f * f * B.y });
        c.save(); c.lineCap = 'round';
        const strokeArc = (lw, sc, dash) => {
          c.strokeStyle = sc; c.lineWidth = lw; c.setLineDash(dash || []); c.lineDashOffset = -t * 30;
          c.beginPath(); for (let f = sh; f <= eh + 1e-6; f += 0.04) { const p = P2(f); f === sh ? c.moveTo(p.x, p.y) : c.lineTo(p.x, p.y); } c.stroke();
        };
        strokeArc(8, 'rgba(11,26,21,0.85)'); strokeArc(4.5, W5.rgba(col, 0.45)); strokeArc(4.5, col, [10, 12]);
        c.restore();
        const pe = P2(eh), pb = P2(eh - 0.05);
        W5.arrow(c, pb.x, pb.y, pe.x + (pe.x - pb.x) * 0.6, pe.y + (pe.y - pb.y) * 0.6, col, 4.5, 15);
      });
      /* 節點底座 */
      [[N0, '#46625a'], [N1, '#7a3b2a'], [N2, '#2a5b6e']].forEach(([n, col]) => {
        c.fillStyle = W5.rgba(O3.mixHex(col, '#0b1a15', 0.2), 0.9); c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 2;
        c.beginPath(); c.ellipse(n.x, n.y + 26, 40, 9, 0, 0, TAU); c.fill(); c.stroke();
      });
    });
    P(c, aR, L('固態塑膠製品', 'Solid item'), 698, 176, COL.white, 22, 'center', false, 220);
    P(c, aR, L('加熱熔化變軟', 'Heat → melts'), 588, 384, COL.coral, 22, 'center', false, 196);
    P(c, aR, L('冷卻重塑定型', 'Cool → reshape'), 808, 384, COL.green, 22, 'center', false, 196);

    /* 繞行的小物件（純函式：週期 4.2 秒） */
    if (aR > 0.3) {
      const per = 4.2, tt = Math.max(0, u - 2.0);
      const cyc = Math.floor(tt / per), p = (tt % per) / per;
      const shapes = ['bottle', 'star', 'cup'];
      const sA = shapes[cyc % 3], sB = shapes[(cyc + 1) % 3];
      const legPos = (A, B, f, bow) => {
        const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, nx = mx - 698, ny = my - 283, nl = Math.hypot(nx, ny) || 1;
        const qx = mx + nx / nl * bow, qy = my + ny / nl * bow;
        return { x: (1 - f) * (1 - f) * A.x + 2 * (1 - f) * f * qx + f * f * B.x, y: (1 - f) * (1 - f) * A.y + 2 * (1 - f) * f * qy + f * f * B.y };
      };
      let pos, kind, k = 1, hot = 0, sub = 0;
      const ph = [0.12, 0.33, 0.45, 0.66, 0.78, 1.0];   /* 停0 → 走1 → 停1 → 走2 → 停2 → 走3 */
      if (p < ph[0]) { pos = N0; kind = sA; }
      else if (p < ph[1]) { sub = ease((p - ph[0]) / (ph[1] - ph[0])); pos = legPos(N0, N1, sub, 26); hot = sub; kind = sub < 0.5 ? sA : 'blob'; k = sub < 0.5 ? 1 - sub * 0.8 : 1; }
      else if (p < ph[2]) { pos = N1; kind = 'blob'; hot = 1; }
      else if (p < ph[3]) { sub = ease((p - ph[2]) / (ph[3] - ph[2])); pos = legPos(N1, N2, sub, 26); hot = 1 - sub; kind = sub < 0.6 ? 'blob' : sB; k = sub < 0.6 ? 1 : 0.6 + (sub - 0.6); }
      else if (p < ph[4]) { pos = N2; kind = sB; }
      else { sub = ease((p - ph[4]) / (ph[5] - ph[4])); pos = legPos(N2, N0, sub, 26); kind = sB; }
      /* 形狀交替時的閃光 */
      const flashA = Math.max(0, 1 - Math.abs(sub - 0.5) * 8) * (p > ph[0] && p < ph[1] ? 1 : 0) + Math.max(0, 1 - Math.abs(sub - 0.6) * 8) * (p > ph[2] && p < ph[3] ? 1 : 0);
      W5.glow(c, pos.x, pos.y, 40, hot > 0.5 ? '#ff6b3d' : '#7ce4ff', 0.25 + 0.3 * flashA);
      const bob = (kind === 'blob') ? 0 : 1.5 * Math.sin(t * 3);
      loopItem(c, pos.x, pos.y + bob, kind, Math.max(0.3, Math.min(1, k)), t, hot);
      if (kind === 'blob' && p >= ph[0] && p < ph[2] + 0.05) O3.thermoHeatWaves(c, pos.x - 26, pos.x + 26, pos.y - 10, 50, t, 0.8, { n: 3, lw: 2 });
    }
    O3.stamp(c, L('♻️ 可回收再製', '♻️ Recyclable'), 698, 434, COL.green, seg(u, 9.0, 9.6), 1, 22, 280);
  }

  function drawStep3(c, s) {
    O3.backdrop(c);
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 3, 0, 0.4), L('倒入模具冷卻定型：變硬成新形狀 ➔ 可回收！', 'Into the mould & cool: a new hard shape ➔ recyclable!'), COL.green);

    const aL = fin(s, 3, 0.2, 0.5);
    O3.panel(c, 36, 96, 436, 370, { a: aL, col: COL.green });
    T(c, aL, L('① 刮入模具並冷卻（俯視）', '1. Scrape into mould & cool (top view)'), 254, 124, COL.green, 22, 'center', false, 410);

    /* 時間軸 */
    const appear = ease(seg(u, 1.0, 1.5));
    const pushK = ease(seg(u, 1.6, 3.6));
    const pourK = ease(seg(u, 3.3, 5.1));
    const strikeK = ease(seg(u, 5.0, 6.0));
    const leave = ease(seg(u, 6.0, 6.7));
    const coolK = ease(seg(u, 6.0, 8.4));
    const popK = ease(seg(u, 8.5, 9.3));
    const hotPan = 1 - 0.3 * coolK;

    withA(c, aL, () => {
      panTop(c, hotPan, t);
      O3.starMouldTop(c, MX, MY, MS, { pourK: 0, coolK: 0, popK: 0, pouring: false, t });

      const bladeX = u < 5.0 ? lerp(78, 262, pushK) + 8 * pourK : lerp(270, 424, strikeK) + 40 * leave;

      /* 盤面留下的拖痕 */
      const trailR = Math.min(bladeX, 194);
      if (pushK > 0.02 && trailR > 96) {
        c.save();
        c.fillStyle = 'rgba(214,241,251,' + (0.28 * (1 - coolK * 0.6)).toFixed(3) + ')';
        W5.rr(c, 94, PANY - 30, trailR - 94, 60, 26); c.fill();
        c.restore();
      }
      /* 被刮刀推著走的熔融塑膠團 */
      const blobA = 1 - pourK;
      if (blobA > 0.02) {
        const sq = ease(seg(pushK, 0, 0.15));
        const rx = lerp(44, 34, sq) * Math.sqrt(blobA), ry = lerp(44, 52, sq) * Math.sqrt(blobA);
        const bx = Math.max(PANX - 2 + 10 * pourK, bladeX + 6 + rx) + 22 * pourK;
        const pts = circlePts(bx, PANY + (MY - PANY) * pushK, rx, ry, t, 1.4, pushK > 0.05 ? bladeX + 6 : null);
        O3.thermoMelt(c, pts, { a: Math.min(1, blobA * 1.6), solid: 0, meltCol: '#d4f1fb', ripple: t, rippleK: 0.6, shine: 0.4 + 0.3 * Math.sin(t * 1.6) });
      }
      /* 模穴內：填充前緣沿星形擴張 → 刮平 → 冷卻變不透明 */
      const EX = MX - CAV * 0.86, EY = MY - CAV * 0.25;
      if (pourK > 0.02 && popK < 0.98) {
        c.save();
        starPath(c, MX, MY, CAV, 0.44); c.clip();
        const R = lerp(6, 120, pourK);
        const pts = circlePts(EX + 30 * pourK, EY + 10 * pourK, R, R, t, (1 - pourK) * 1.6 + 0.2, null);
        c.fillStyle = 'rgba(214,240,250,' + (0.45 * (1 - coolK)).toFixed(3) + ')';
        c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.fill();
        O3.thermoMelt(c, pts, {
          solid: lerp(0.3, 1, coolK), meltCol: '#e2f6fd', solidCol: '#ffe066', lw: 1.2,
          ripple: t, rippleK: (1 - coolK) * (pourK > 0.6 ? 0.8 : 0.3), shine: 0.35 + 0.2 * strikeK
        });
        /* 刮平前的凹凸（刀片右側仍有隆起） */
        if (strikeK < 1 && pourK > 0.4) {
          for (let i = 0; i < 6; i++) {
            const lx = MX - CAV * 0.7 + i * CAV * 0.3, ly = MY - CAV * 0.2 + 22 * Math.sin(i * 2.3);
            if (lx < bladeX + 8) continue;
            c.fillStyle = 'rgba(255,255,255,' + (0.5 * (1 - coolK)).toFixed(3) + ')';
            c.beginPath(); c.ellipse(lx, ly, 9, 4, -0.3, 0, TAU); c.fill();
          }
        }
        c.restore();
        c.strokeStyle = O3.INK; c.lineWidth = 2.3; starPath(c, MX, MY, CAV, 0.44); c.stroke();
      }
      /* 熱氣（熱時）→ 冷卻藍色水波 */
      const steamA = clamp01(pourK * 1.5) * (1 - coolK);
      if (steamA > 0.02) O3.thermoHeatWaves(c, MX - 50, MX + 50, MY - 6, 90, t, steamA, { n: 5, col: '#ffffff' });
      const waveA = Math.sin(coolK * Math.PI) * 0.9;
      if (waveA > 0.02) {
        c.save(); c.lineWidth = 2.4;
        for (let k = 0; k < 3; k++) {
          const f = ((t * 0.7 + k / 3) % 1);
          c.strokeStyle = 'rgba(124,228,255,' + (waveA * (1 - f)).toFixed(3) + ')';
          c.beginPath(); c.arc(MX, MY, CAV + 6 + f * 52, 0, TAU); c.stroke();
        }
        c.restore();
      }
      /* 溫度指示條：紅 → 藍 */
      const barA = seg(u, 3.4, 3.9);
      withA(c, barA, () => {
        const bx0 = 262, bx1 = 412, by = 390;
        const g = c.createLinearGradient(bx0, 0, bx1, 0);
        g.addColorStop(0, '#4dd2ff'); g.addColorStop(1, '#ff4d4d');
        c.fillStyle = 'rgba(11,26,21,0.8)'; W5.rr(c, bx0 - 6, by - 11, bx1 - bx0 + 12, 22, 11); c.fill();
        c.fillStyle = g; W5.rr(c, bx0, by - 5, bx1 - bx0, 10, 5); c.fill();
        const mk = lerp(bx1 - 4, bx0 + 4, coolK);
        const mc = O3.mixHex('#ff4d4d', '#4dd2ff', coolK);
        W5.glow(c, mk, by, 18, mc, 0.5);
        W5.ball(c, mk, by, 9, mc);
        /* 小溫度計圖示 */
        c.fillStyle = mc; c.strokeStyle = 'rgba(246,243,234,0.8)'; c.lineWidth = 1.6;
        W5.rr(c, 228, by - 16, 8, 24, 4); c.fill(); c.stroke();
        c.beginPath(); c.arc(232, by + 10, 6.5, 0, TAU); c.fill(); c.stroke();
      });
      /* 刮刀 */
      const spA = appear * (1 - leave);
      spatula(c, bladeX, u < 1.6 ? lerp(PANY - 10, PANY, appear) : lerp(PANY, MY, pushK), spA, (1 - appear) + leave);

      /* 脫模：星星從模穴升起＋閃光 */
      if (popK > 0.02) {
        const lift = 16 * popK + 2 * Math.sin(t * 2.2) * popK;
        c.save(); c.fillStyle = 'rgba(7,16,13,' + (0.4 * popK).toFixed(3) + ')';
        starPath(c, MX + 8 * popK, MY + 8 * popK, CAV * 1.02, 0.44); c.fill(); c.restore();
        solidStar(c, MX, MY - lift, CAV * (1 + 0.1 * popK), 0, 1);
        const fl = seg(u, 9.0, 9.7);
        if (fl > 0 && fl < 1) {
          W5.glow(c, MX, MY - lift, 110 * fl + 20, '#fff6b3', 0.7 * (1 - fl));
        }
        const tw = 0.5 + 0.5 * Math.sin(t * 5);
        sparkle(c, MX + CAV * 0.95, MY - CAV * 0.85 - lift, 11 * tw + 3, popK);
        sparkle(c, MX - CAV * 1.0, MY + CAV * 0.45 - lift, 8 * (1 - tw) + 3, popK);
        sparkle(c, MX + CAV * 0.2, MY - CAV * 1.25 - lift, 6 + 4 * Math.sin(t * 3.4 + 1), popK);
      }
    });
    P(c, fin(s, 3, 8.8, 0.5), L('冷卻變硬 ➔ 全新形狀！', 'Cools & hardens ➔ new shape!'), 254, 434, COL.yellow, 22, 'center', false, 380);

    const aR = fin(s, 3, 1.4, 0.5);
    O3.panel(c, 488, 96, 420, 370, { a: aR, col: COL.teal });
    T(c, aR, L('② 熱塑性回收循環', '2. Thermoplastic recycling loop'), 698, 124, COL.teal, 22, 'center', false, 390);
    drawRecycleLoop(c, s, aR);

    O3.caption(c, fin(s, 3, 9.4, 0.5), L('鏈狀聚合物就像蠟燭與巧克力：加熱熔化、冷卻變硬，能回收重新塑形！', 'Like candle wax: melts when hot, hardens when cool — recyclable!'), COL.green);
  }

  /* ================================================================
     第 4 步：五大鏈狀塑膠卡片依序彈出＋各自小動畫＋掃光
     ================================================================ */
  function iconBag(c, x, y, t) {
    c.save();
    c.translate(x + 6 * Math.sin(t * 1.3), y + 4 * Math.sin(t * 1.9));
    c.rotate(0.1 * Math.sin(t * 1.1));
    c.fillStyle = 'rgba(214,240,252,0.62)'; c.strokeStyle = 'rgba(245,252,255,0.95)'; c.lineWidth = 2; c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(-24, -14); c.lineTo(-14, -14); c.quadraticCurveTo(-14, -30, -6, -30); c.quadraticCurveTo(0, -30, -2, -14);
    c.lineTo(2, -14); c.quadraticCurveTo(0, -30, 6, -30); c.quadraticCurveTo(14, -30, 14, -14); c.lineTo(24, -14);
    c.quadraticCurveTo(28, 6, 22, 26); c.lineTo(-22, 26); c.quadraticCurveTo(-28, 6, -24, -14); c.closePath();
    c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(-14, -6); c.quadraticCurveTo(-8 + 3 * Math.sin(t * 2), 6, -12, 18); c.stroke();
    c.beginPath(); c.moveTo(8, -4); c.quadraticCurveTo(14, 8 + 2 * Math.sin(t * 2.4), 10, 20); c.stroke();
    c.restore();
    /* 微風線 */
    c.save(); c.strokeStyle = 'rgba(77,210,255,0.5)'; c.lineWidth = 2; c.lineCap = 'round';
    for (let i = 0; i < 2; i++) {
      const f = (t * 0.6 + i * 0.5) % 1, xx = x - 70 + f * 50;
      c.globalAlpha = Math.sin(f * Math.PI);
      c.beginPath(); c.moveTo(xx, y - 8 + i * 18); c.quadraticCurveTo(xx + 12, y - 14 + i * 18, xx + 24, y - 8 + i * 18); c.stroke();
    }
    c.restore();
  }
  function iconCup(c, x, y, t) {
    c.save(); c.lineJoin = 'round';
    /* 蒸氣 */
    c.lineCap = 'round'; c.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      const f = (t * 0.5 + i / 3) % 1;
      c.strokeStyle = 'rgba(246,243,234,' + (0.75 * Math.sin(f * Math.PI)).toFixed(3) + ')';
      c.beginPath();
      for (let q = 0; q <= 6; q++) {
        const yy = y - 26 - f * 26 - q * 3, xx = x - 10 + i * 10 + 3 * Math.sin(yy * 0.3 + t * 3);
        q ? c.lineTo(xx, yy) : c.moveTo(xx, yy);
      }
      c.stroke();
    }
    /* 吸管 */
    c.strokeStyle = O3.INK; c.lineWidth = 7; c.beginPath(); c.moveTo(x + 4, y - 4); c.lineTo(x + 16, y - 40); c.stroke();
    c.strokeStyle = '#33cc99'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 4, y - 4); c.lineTo(x + 16, y - 40); c.stroke();
    /* 杯身＋豆漿 */
    c.fillStyle = 'rgba(230,245,250,0.55)'; c.strokeStyle = 'rgba(240,250,255,0.95)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x - 20, y - 22); c.lineTo(x + 20, y - 22); c.lineTo(x + 15, y + 26); c.lineTo(x - 15, y + 26); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#f3e3c3';
    c.beginPath(); c.moveTo(x - 18.5, y - 10); c.lineTo(x + 18.5, y - 10 + Math.sin(t * 2) * 1.2); c.lineTo(x + 15, y + 25); c.lineTo(x - 15, y + 25); c.closePath(); c.fill();
    c.fillStyle = '#dfe9ec'; W5.rr(c, x - 23, y - 27, 46, 7, 3); c.fill(); c.stroke();
    c.restore();
  }
  function iconPet(c, x, y, t) {
    const ph = (t * 0.55) % 1;
    const sq = ph < 0.35 ? ease(ph / 0.35) : ph < 0.5 ? 1 : (ph < 0.62 ? 1 - ease((ph - 0.5) / 0.12) : 0);
    const bounce = ph >= 0.62 && ph < 0.85 ? 0.12 * Math.sin((ph - 0.62) / 0.23 * Math.PI * 2) * (1 - (ph - 0.62) / 0.23) : 0;
    const k = 1 - 0.32 * sq + bounce;
    c.save(); c.lineJoin = 'round';
    c.fillStyle = 'rgba(170,225,250,0.4)'; c.strokeStyle = 'rgba(235,250,255,0.95)'; c.lineWidth = 2;
    const hw = 15;
    c.beginPath();
    c.moveTo(x - 6, y - 30); c.lineTo(x - 6, y - 24); c.quadraticCurveTo(x - hw, y - 20, x - hw, y - 12);
    c.quadraticCurveTo(x - hw * k, y + 4, x - hw, y + 22); c.quadraticCurveTo(x - hw, y + 28, x - 10, y + 28); c.lineTo(x + 10, y + 28);
    c.quadraticCurveTo(x + hw, y + 28, x + hw, y + 22); c.quadraticCurveTo(x + hw * k, y + 4, x + hw, y - 12);
    c.quadraticCurveTo(x + hw, y - 20, x + 6, y - 24); c.lineTo(x + 6, y - 30); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#33cc99'; W5.rr(c, x - 8, y - 37, 16, 8, 2); c.fill();
    /* 擠壓夾片＋力箭頭（不畫手） */
    const gap = hw * (1 - 0.32 * sq) + 4 + 14 * (1 - sq);
    [-1, 1].forEach(d => {
      c.fillStyle = '#c8d5d8'; c.strokeStyle = O3.INK; c.lineWidth = 1.8;
      W5.rr(c, x + d * gap - (d < 0 ? 8 : 0), y - 10, 8, 26, 3); c.fill(); c.stroke();
      const ax = x + d * (gap + 30);
      W5.arrow(c, ax, y + 3, ax - d * 16, y + 3, COL.yellow, 3, 9);
    });
    c.restore();
  }
  function iconPipe(c, x, y, t) {
    c.save(); c.lineCap = 'butt';
    const pipe = (lw, col) => {
      c.strokeStyle = col; c.lineWidth = lw;
      c.beginPath(); c.moveTo(x - 64, y - 14); c.lineTo(x - 10, y - 14); c.quadraticCurveTo(x + 6, y - 14, x + 6, y + 2); c.lineTo(x + 6, y + 16); c.stroke();
    };
    pipe(20, O3.INK); pipe(15, '#b8c4c8');
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x - 62, y - 18); c.lineTo(x - 12, y - 18); c.stroke();
    c.fillStyle = '#8e9da2'; c.strokeStyle = O3.INK; c.lineWidth = 1.8;
    W5.rr(c, x - 36, y - 25, 10, 22, 2); c.fill(); c.stroke();
    /* 水滴從管口滴下 */
    const f = (t * 0.9) % 1;
    c.fillStyle = 'rgba(77,210,255,0.9)';
    const dy = y + 20 + f * 18;
    c.globalAlpha = 1 - f * 0.6;
    c.beginPath(); c.moveTo(x + 6, dy - 6); c.quadraticCurveTo(x + 11, dy + 2, x + 6, dy + 4); c.quadraticCurveTo(x + 1, dy + 2, x + 6, dy - 6); c.fill();
    c.globalAlpha = 1;
    /* 警示三角 */
    const pul = 0.75 + 0.25 * Math.sin(t * 4);
    const wx = x + 54, wy = y;
    W5.glow(c, wx, wy, 30, '#ffe066', 0.3 * pul);
    c.fillStyle = W5.rgba('#ffe066', pul); c.strokeStyle = O3.INK; c.lineWidth = 2.2; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(wx, wy - 20); c.lineTo(wx + 20, wy + 16); c.lineTo(wx - 20, wy + 16); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = O3.INK; W5.rr(c, wx - 2.2, wy - 8, 4.4, 14, 2); c.fill();
    c.beginPath(); c.arc(wx, wy + 10, 2.6, 0, TAU); c.fill();
    c.restore();
  }
  function iconFoam(c, x, y, t) {
    c.save();
    const by = y + 2 * Math.sin(t * 2.2);
    c.fillStyle = '#f7f8f4'; c.strokeStyle = O3.INK; c.lineWidth = 2; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x - 22, by - 24); c.lineTo(x + 22, by - 24); c.lineTo(x + 15, by + 26); c.lineTo(x - 15, by + 26); c.closePath(); c.fill(); c.stroke();
    c.save(); c.clip();
    for (let i = 0; i < 26; i++) {
      const bx = x - 20 + 40 * hash(i * 3.3), byy = by - 22 + 48 * hash(i * 7.7);
      const tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.9);
      c.strokeStyle = 'rgba(150,160,155,' + (0.35 + 0.3 * tw).toFixed(3) + ')'; c.lineWidth = 1;
      c.beginPath(); c.arc(bx, byy, 2.6, 0, TAU); c.stroke();
    }
    c.restore();
    c.fillStyle = '#e8ece6'; c.beginPath(); c.ellipse(x, by - 24, 22, 5, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#7a4a2a'; c.beginPath(); c.ellipse(x, by - 23, 17, 3, 0, 0, TAU); c.fill();
    c.restore();
  }
  const ICONS = { bag: iconBag, cup: iconCup, pet: iconPet, pipe: iconPipe, foam: iconFoam };

  function drawStep4(c, s) {
    const t = s.t, u = s.u;
    O3.titlePill(c, fin(s, 4, 0, 0.4), L('五大常見「鏈狀（熱塑性）塑膠」全都是回收常客！', 'Five everyday chain (thermoplastic) plastics'), COL.yellow);

    const items = [
      { code: 'PE', name: L('聚乙烯', 'Polyethylene'), ex: L('保鮮膜、塑膠袋、牛奶桶', 'Cling film, bags, jugs'), col: COL.teal, x: 36, y: 90, w: 284, icon: 'bag' },
      { code: 'PP', name: L('聚丙烯', 'Polypropylene'), ex: L('豆漿瓶、吸管、微波盒', 'Bottles, straws, boxes'), col: COL.green, x: 338, y: 90, w: 284, icon: 'cup' },
      { code: 'PET', name: L('聚酯類', 'Polyester'), ex: L('寶特瓶、聚酯纖維衣', 'Bottles, polyester'), col: COL.yellow, x: 640, y: 90, w: 284, icon: 'pet' },
      { code: 'PVC', name: L('聚氯乙烯', 'PVC'), ex: L('水管、電線外皮、雨衣', 'Pipes, cables, raincoats'), col: COL.coral, x: 166, y: 282, w: 300, icon: 'pipe' },
      { code: 'PS', name: L('聚苯乙烯', 'Polystyrene'), ex: L('透明硬盒、發泡成保麗龍', 'Clear cases, Styrofoam'), col: COL.pink, x: 494, y: 282, w: 300, icon: 'foam' }
    ];
    const H = 180;
    const sweep = seg(u, 4.4, 5.8);

    items.forEach((it, i) => {
      const t0 = 0.4 + i * 0.6;
      const k = seg(u, t0, t0 + 0.55);
      const a = s.n > 4 ? 1 : clamp01(k * 2.2);
      if (a <= 0.02) return;
      const sc = s.n > 4 ? 1 : Math.max(0.2, backOut(k));
      const cx = it.x + it.w / 2, cy = it.y + H / 2;
      c.save();
      c.translate(cx, cy); c.scale(sc, sc); c.translate(-cx, -cy);
      const breathe = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.3);
      O3.panel(c, it.x, it.y, it.w, H, { a, col: it.col, lw: 2.2 + 0.8 * breathe * seg(u, 6, 7) });
      withA(c, a, () => {
        /* 圖示區底光 */
        W5.glow(c, cx, it.y + 80, 52, it.col, 0.14);
        c.save(); c.translate(cx, it.y + 76); c.scale(1.28, 1.28); c.translate(-cx, -(it.y + 76));
        ICONS[it.icon](c, cx, it.y + 76, t + i);
        c.restore();
        /* 掃光 */
        if (sweep > 0 && sweep < 1) {
          const sx = lerp(-160, 1120, sweep);
          c.save(); W5.rr(c, it.x, it.y, it.w, H, 16); c.clip();
          const g = c.createLinearGradient(sx - 60, 0, sx + 60, 0);
          g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.28)'); g.addColorStop(1, 'rgba(255,255,255,0)');
          c.fillStyle = g;
          c.beginPath(); c.moveTo(sx - 60, it.y + H); c.lineTo(sx + 20, it.y); c.lineTo(sx + 100, it.y); c.lineTo(sx + 20, it.y + H); c.closePath(); c.fill();
          c.restore();
        }
        /* 標記下的小鏈線游動 */
        const pts = [];
        const x0 = it.x + 22, x1 = it.x + it.w - 22;
        for (let x = x0; x <= x1; x += 6) pts.push({ x, y: it.y + 168 + 3 * Math.sin((x - x0) * 0.09 - t * 4 + i) });
        O3.polymerChain(c, pts, it.col, 2.6, { a: 0.85 });
        const bp = ((t * 0.35 + i * 0.2) % 1);
        W5.ball(c, lerp(x0, x1, bp), it.y + 168 + 3 * Math.sin((lerp(x0, x1, bp) - x0) * 0.09 - t * 4 + i), 4, COL.white);
      });
      P(c, a, it.code, it.x + 44, it.y + 30, it.col, 24, 'center', true, 80);
      T(c, a, it.name, it.x + 90, it.y + 30, COL.white, 22, 'left', false, it.w - 102);
      T(c, a, it.ex, cx, it.y + 128, COL.white, 22, 'center', false, it.w - 20);
      T(c, a, L('✔ 鏈狀・熱塑性', '✔ Chain · thermoplastic'), cx, it.y + 151, it.col, 22, 'center', false, it.w - 20);
      c.restore();
    });

    O3.caption(c, fin(s, 4, 6.0, 0.5), L('必記口訣：PE、PP、PET、PVC、PS 全是鏈狀熱塑性塑膠！', 'Memory key: PE, PP, PET, PVC, PS are ALL chain thermoplastics!'), COL.yellow);
  }

  W5.register('thermo', {
    canvas: 'cvs-thermo',
    steps: [11, 11, 11, 11],
    draw(c, s) {
      O3.backdrop(c);
      if (s.n === 1) drawStep1(c, s);
      else if (s.n === 2) drawStep2(c, s);
      else if (s.n === 3) drawStep3(c, s);
      else drawStep4(c, s);
    }
  });
})();
