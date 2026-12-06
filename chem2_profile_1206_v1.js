/* ==================================================================
   chem2_profile_1206_v1.js ｜ 反應位能圖：放熱與吸熱（tab1 子頁 profile，cvs-profile，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。本檔不改共用庫，位能圖畫法寫在檔內並匯出（見檔尾）。
   畫風與 chem1_dist_1205_v1.js、chem3_temp_1203_v1.js 一致：深色黑板底、白色粉筆曲線＋淡陰影、描邊文字、字幕條、蓋章。
   版面（四步固定，不跳位）：
     左大半＝反應位能圖：縱軸「位能」x＝60、橫軸「反應進行的方向」y＝444；曲線＝左平台（反應物）→ 半餘弦上坡 → 山頂 → 半餘弦下坡 → 右平台（生成物）。
       活化能箭頭固定在 x＝100（左平台上方，山頂虛線往左拉過來）；反應熱箭頭固定在 x＝640；第 4 步的 Ea逆 箭頭固定在 x＝700。
     右上卡（716～936, 96～206）＝「小球的能量」量條（黃色虛線＝Ea）；第 3 步後段換成兩張小位能圖（放熱 vs 吸熱）。
     右下卡（716～936, 330～470）＝本步重點（四行字依序出現）。字幕條 y＝504，標題 y＝58。
   顏色：反應物小球藍 #4dd2ff、生成物小球橘 #ff8040、活化能黃 #ffe066、曲線白；放熱（反應熱放出）C3.COL.exo、吸熱文字 #8fb0ff；
         第 4 步沿用第三課 chem3_temp：矮牆（放熱方向，向右）C3.COL.fwd 青、高牆（吸熱方向，向左）C3.COL.rev 珊瑚。
   四步（steps [11,11,11,12]）：
     1 山頂＝活化能 — 座標軸與一座山畫出；反應物小球兩次往上衝、衝不上去滾回來（量條低於 Ea），第三次能量 ≥ Ea（發黃光）翻過山頂變成生成物；
       中途山頂虛線＋黃色雙箭頭標出「活化能 Ea」＝從反應物到山頂的高度。
     2 放熱：終點較低 — 小球翻過去滑到較低的生成物平台，一路放出熱量波紋（exo 色往外散）；x＝640 畫出向下箭頭「反應熱（放出）」；再來一顆重複一次。
     3 吸熱：終點較高 — 曲線變形成吸熱圖（反應物低、生成物高、山更高）；小球爬坡時外界熱量波紋往小球集中（吸收），停在較高的生成物平台；
       x＝640 畫出向上箭頭「反應熱（吸收）」；右上卡換成兩張小圖比較「放熱：終點低／吸熱：終點高」。
     4 倒過來走：矮牆與高牆 — 曲線變回放熱那座山；藍球往右翻矮牆（青光）變生成物、橘球往左爬高牆先失敗再成功（珊瑚光）變回反應物；
       左側標「矮牆 Ea正」、x＝700 標「高牆 Ea逆」、x＝640 標「反應熱」；Ea正 箭頭複製一份平移到 x＝640 疊在反應熱上面，高度剛好等於 Ea逆
       →「Ea逆 ＝ Ea正 ＋ 反應熱」；最後字幕銜接第三課：升溫時，高牆（吸熱方向）翻過去的分子增加得更多。
   【示意／簡化（黃區）】
     ① 位能圖沒有刻度、不寫 kJ 數值；山高、平台高低只是示意比例（放熱圖 Ea正：反應熱：Ea逆 ≈ 140：112：252 px；吸熱圖 Ea ≈ 222 px、反應熱 ≈ 110 px）。
     ② 第 1～3 步用「一顆小球沿曲線滾」比喻一次碰撞的能量夠不夠；真實是兩個分子碰撞，橫軸是反應進行的過程，不是空間位置。
        小球「爬到一半滾回來」＝能量不足、碰撞後彈開（不反應）。量條長度（Ea 在量條 71% 處）與每次衝的高度都是示意。
     ③ 第 1 步的山就是放熱形狀（生成物較低），第 2 步才講「終點較低」；第 3 步的吸熱圖是另一個反應（另一組高低），不是第 2 步倒過來。
     ④ 熱量波紋（放出往外散、吸收往內集中）只是示意能量進出，不代表方向或大小；第 2、3 步右下卡的「周圍變熱／變冷」為一般情況的描述。
     ⑤ 第 4 步的翻越次數、先後與時間皆為時間壓縮的示意（往右翻過去的藍球到右邊後淡出，只留一顆橘球示範往左走）；箭頭平移拼合是幾何示意（長度完全相等：Ea逆 ＝ Ea正 ＋ 反應熱）。
     ⑥ 小球、曲線變形（放熱 ↔ 吸熱）的動作為示意；不畫手、不畫器材；draw 為時間純函式（只看 s.n／s.u／s.t／s.k），無隨機。
   字級：畫布文字全部 22px 以上（字幕 22、標題 24、蓋章 26）。

   ─────────────── 匯出：window.C2Profile（給同課 path／rates／steps 動畫沿用同款位能圖；只匯出，不影響本檔行為）───────────────
     C2Profile.G                     主版面常數 { ox:60, oy:444, top:96, right:700, x0:80, xa:170, xp:340, xb:510, x1:600 }
                                     （ox/oy＝縱軸/橫軸位置、top＝縱軸頂、right＝橫軸尾；x0 左平台起點、xa 上坡起點、xp 山頂、xb 下坡終點、x1 右平台終點）
     C2Profile.EXO / ENDO            能階（畫布 y）放熱 { yR:286, yP:146, yE:398 }、吸熱 { yR:382, yP:160, yE:272 }（yR 反應物、yP 山頂、yE 生成物）
     C2Profile.COLS                  顏色 { react, prod, cat, ea, catPath, low, high, exo, endo, curve, dim }
     C2Profile.EA_X / DH_X / EAR_X   箭頭固定 x：活化能 100、反應熱 640、逆反應活化能 700
     C2Profile.spec(lv, g?)          合成曲線規格 S＝{…g, …lv}（g 預設 G）；lerpSpec(A, B, k) 兩組能階內插（曲線變形用）
     C2Profile.curveY(S, x)          曲線 y（平台＋半餘弦上坡＋半餘弦下坡，接點斜率為 0）；slope(S, x) 斜率
     C2Profile.onCurve(S, x, r)      半徑 r 的球放在曲線上方時的球心 {x, y}（沿法線外移）
     C2Profile.xAtH(S, dir, h)       從左（dir 'f'）或右（'r'）平台往山頂爬到牆高比例 h（0..1）時的 x
     C2Profile.drawAxes(c, a, g?, o?)        座標軸＋「位能」「反應進行的方向」字樣（o.k 0..1 畫出進度、o.labels=false 不寫字）
     C2Profile.drawCurve(c, a, S, o?)        曲線（o.k 由左往右畫出、o.col、o.lw、o.dash、o.shade=false 不畫陰影、o.halo=false 不畫外光）
     C2Profile.levelLine(c, a, x0, x1, y, col, o?)  水平虛線（o.lw、o.dash）
     C2Profile.vArrow(c, a, x, y0, y1, col, o?)     垂直箭頭：預設雙頭（活化能）；o.single=true 只在 y1 端有頭（反應熱）；o.lw
     C2Profile.drawBall(c, x, y, r, col, o?)        小球（o.a、o.glow 光暈色、o.glowA、o.spin 滾動角）
     C2Profile.heatWaves(c, a, x, y, t, o?)         熱量波紋：o.mode 'out' 放出（往外散）/'in' 吸收（往內集中）、o.col、o.angs 角度陣列、o.r0、o.len
     C2Profile.mini(c, a, box, lv, o?)              小位能圖：box {x, y, w, h}；lv 能階（用 G 的座標）；o.dh 顯示反應熱箭頭、o.col 曲線色、o.balls
     C2Profile.ballPos(S, A, u, t)                  「小球角色」在 u 秒的狀態（見下方 actor 說明）→ {x, y, kind, a, moving, cross, glow, spin}
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const STEPS = [11, 11, 11, 12];

  /* ══════════════ 顏色與版面 ══════════════ */
  const COLS = {
    react: '#4dd2ff', prod: '#ff8040', cat: '#b8c4c0', ea: '#ffe066', catPath: '#33cc99',
    low: COL.fwd, high: COL.rev, exo: COL.exo, endo: '#8fb0ff', curve: '#f6f3ea', dim: '#a3b8b0'
  };
  const G = { ox: 60, oy: 444, top: 96, right: 700, x0: 80, xa: 170, xp: 340, xb: 510, x1: 600 };
  const EXO = { yR: 286, yP: 146, yE: 398 }, ENDO = { yR: 382, yP: 160, yE: 272 };
  const EA_X = 100, DH_X = 640, EAR_X = 700, BR = 13;
  const CARD1 = { x: 716, y: 96, w: 220, h: 110 }, CARD2 = { x: 716, y: 330, w: 220, h: 140 };
  const SX = 826, SY = 266;                      /* 蓋章位置（右側中段） */

  /* ══════════════ 曲線 ══════════════ */
  const spec = (lv, g) => Object.assign({}, g || G, lv);
  const lerpSpec = (A, B, k) => ({ yR: lerp(A.yR, B.yR, k), yP: lerp(A.yP, B.yP, k), yE: lerp(A.yE, B.yE, k) });
  const hc = q => (1 - Math.cos(Math.PI * q)) / 2;
  function curveY(S, x) {
    if (x <= S.xa) return S.yR;
    if (x < S.xp) return S.yR + (S.yP - S.yR) * hc((x - S.xa) / (S.xp - S.xa));
    if (x < S.xb) return S.yP + (S.yE - S.yP) * hc((x - S.xp) / (S.xb - S.xp));
    return S.yE;
  }
  const slope = (S, x) => (curveY(S, x + 0.5) - curveY(S, x - 0.5));
  function onCurve(S, x, r) { const d = slope(S, x), n = Math.hypot(1, d); return { x: x + r * d / n, y: curveY(S, x) - r / n }; }
  function xAtH(S, dir, h) {
    const q = Math.acos(1 - 2 * clamp01(h)) / Math.PI;
    return dir === 'f' ? S.xa + q * (S.xp - S.xa) : S.xb - q * (S.xb - S.xp);
  }

  /* ══════════════ 畫法（匯出） ══════════════ */
  function drawAxes(c, a, g, o) {
    g = g || G; o = o || {};
    const k = o.k == null ? 1 : clamp01(o.k);
    if (a <= 0.02 || k <= 0.01) return;
    C3.withA(c, a, () => {
      c.save(); c.strokeStyle = 'rgba(246,243,234,0.8)'; c.fillStyle = 'rgba(246,243,234,0.8)'; c.lineWidth = o.lw || 3; c.lineCap = 'round';
      const yT = lerp(g.oy, g.top + 12, k), xR = lerp(g.ox, g.right - 12, k);
      c.beginPath(); c.moveTo(g.ox, g.oy); c.lineTo(g.ox, yT); c.stroke();
      c.beginPath(); c.moveTo(g.ox, g.oy); c.lineTo(xR, g.oy); c.stroke();
      const hd = o.head || 8;
      c.beginPath(); c.moveTo(g.ox, yT - 12); c.lineTo(g.ox - hd, yT + 4); c.lineTo(g.ox + hd, yT + 4); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(xR + 12, g.oy); c.lineTo(xR - 4, g.oy - hd); c.lineTo(xR - 4, g.oy + hd); c.closePath(); c.fill();
      c.restore();
    });
    if (o.labels !== false) {
      T(c, a * k, L('位能', 'Energy'), g.ox + 14, g.top + 4, COL.white, 22, 'left', false, 120);
      T(c, a * k, L('反應進行的方向', 'Reaction progress'), g.right, g.oy + 24, COLS.dim, 22, 'right', false, 260);
    }
  }
  function drawCurve(c, a, S, o) {
    o = o || {};
    const k = o.k == null ? 1 : clamp01(o.k);
    if (a <= 0.02 || k <= 0.01) return;
    const xe = lerp(S.x0, S.x1, k), oy = S.oy == null ? G.oy : S.oy;
    C3.withA(c, a, () => {
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      if (o.shade !== false) {
        c.beginPath(); c.moveTo(S.x0, curveY(S, S.x0));
        for (let x = S.x0; x <= xe; x += 3) c.lineTo(x, curveY(S, x));
        c.lineTo(xe, curveY(S, xe)); c.lineTo(xe, oy - 2); c.lineTo(S.x0, oy - 2); c.closePath();
        const gr = c.createLinearGradient(0, Math.min(S.yP, S.yR, S.yE), 0, oy);
        gr.addColorStop(0, W5.rgba(o.shadeCol || COLS.react, 0.10)); gr.addColorStop(1, W5.rgba(o.shadeCol || COLS.react, 0.015));
        c.fillStyle = gr; c.fill();
      }
      c.beginPath(); c.moveTo(S.x0, curveY(S, S.x0));
      for (let x = S.x0; x <= xe; x += 3) c.lineTo(x, curveY(S, x));
      c.lineTo(xe, curveY(S, xe));
      if (o.dash) c.setLineDash(o.dash);
      const lw = o.lw || 3.6, col = o.col || COLS.curve;
      if (o.halo !== false) { c.strokeStyle = W5.rgba(col, 0.18); c.lineWidth = lw * 2.8; c.stroke(); }
      c.strokeStyle = col; c.lineWidth = lw; c.stroke();
      c.restore();
    });
  }
  function levelLine(c, a, x0, x1, y, col, o) {
    o = o || {}; if (a <= 0.02) return;
    C3.withA(c, a, () => {
      c.save(); c.setLineDash(o.dash || [7, 6]); c.lineWidth = o.lw || 2; c.strokeStyle = W5.rgba(col, 0.75);
      c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.restore();
    });
  }
  function vArrow(c, a, x, y0, y1, col, o) {
    o = o || {}; if (a <= 0.02 || Math.abs(y1 - y0) < 4) return;
    const lw = o.lw || 3.5, hd = lw * 3.6, s = Math.sign(y1 - y0);
    C3.withA(c, a, () => {
      c.save(); c.lineCap = 'round';
      const ya = o.single ? y0 : y0 + s * hd * 0.6, yb = y1 - s * hd * 0.6;
      [[COL.ink, lw + 3.5], [col, lw]].forEach(([cl, w]) => { c.strokeStyle = cl; c.lineWidth = w; c.beginPath(); c.moveTo(x, ya); c.lineTo(x, yb); c.stroke(); });
      const head = (y, d) => {
        c.fillStyle = COL.ink; c.beginPath(); c.moveTo(x, y + d * 2); c.lineTo(x - hd * 0.62 - 2, y - d * (hd + 1)); c.lineTo(x + hd * 0.62 + 2, y - d * (hd + 1)); c.closePath(); c.fill();
        c.fillStyle = col; c.beginPath(); c.moveTo(x, y); c.lineTo(x - hd * 0.55, y - d * hd); c.lineTo(x + hd * 0.55, y - d * hd); c.closePath(); c.fill();
      };
      head(y1, s);
      if (!o.single) head(y0, -s);
      if (o.ticks !== false) {          /* 兩端短橫線（括號端點） */
        c.strokeStyle = col; c.lineWidth = 2.4;
        [y0, y1].forEach(y => { c.beginPath(); c.moveTo(x - 10, y); c.lineTo(x + 10, y); c.stroke(); });
      }
      c.restore();
    });
  }
  function drawBall(c, x, y, r, col, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    C3.withA(c, a, () => {
      if (o.glow && (o.glowA || 0) > 0.02) W5.glow(c, x, y, r * 3.2, o.glow, o.glowA);
      c.save(); c.fillStyle = 'rgba(11,26,21,0.85)'; c.beginPath(); c.arc(x, y, r + 1.8, 0, TAU); c.fill(); c.restore();
      W5.ball(c, x, y, r, col);
      if (o.spin != null) {           /* 滾動記號 */
        c.save(); c.fillStyle = 'rgba(246,243,234,0.75)';
        c.beginPath(); c.arc(x + Math.cos(o.spin) * r * 0.58, y + Math.sin(o.spin) * r * 0.58, r * 0.2, 0, TAU); c.fill(); c.restore();
      }
    });
  }
  /* 熱量波紋：沿每個角度畫一條小波浪箭頭；out 往外移動、in 往內移動 */
  function heatWaves(c, a, x, y, t, o) {
    o = o || {}; if (a <= 0.02) return;
    const angs = o.angs || [-2.4, -1.57, -0.74], col = o.col || COLS.exo, r0 = o.r0 || 22, len = o.len || 46, out = o.mode !== 'in';
    C3.withA(c, a, () => {
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      angs.forEach((an, i) => {
        for (let w = 0; w < 2; w++) {
          const ph = ((t * 0.9 + i * 0.31 + w * 0.5) % 1 + 1) % 1, f = out ? ph : 1 - ph;
          const d0 = r0 + f * len, al = Math.sin(Math.PI * ph);
          if (al < 0.05) continue;
          const ux = Math.cos(an), uy = Math.sin(an), px = -uy, py = ux, sl = 26;
          c.globalAlpha = al * (a > 1 ? 1 : 1);
          c.strokeStyle = col; c.lineWidth = 3;
          c.beginPath();
          for (let q = 0; q <= 12; q++) {
            const s = q / 12, dd = d0 + s * sl, wv = Math.sin(s * TAU * 1.2 + t * 6) * 3.4;
            const xx = x + ux * dd + px * wv, yy = y + uy * dd + py * wv;
            if (q) c.lineTo(xx, yy); else c.moveTo(xx, yy);
          }
          c.stroke();
          /* 箭頭頭：out 在外端、in 在內端 */
          const dh = out ? d0 + sl : d0, sg = out ? 1 : -1, hx = x + ux * dh, hy = y + uy * dh;
          c.fillStyle = col; c.beginPath();
          c.moveTo(hx + ux * sg * 7, hy + uy * sg * 7);
          c.lineTo(hx + px * 6 - ux * sg * 3, hy + py * 6 - uy * sg * 3);
          c.lineTo(hx - px * 6 - ux * sg * 3, hy - py * 6 - uy * sg * 3);
          c.closePath(); c.fill();
        }
      });
      c.restore();
    });
  }
  /* 小位能圖：把 G 座標系的能階縮放到 box 裡 */
  function mini(c, a, box, lv, o) {
    o = o || {}; if (a <= 0.02) return;
    const Y0 = 130, Y1 = 410, my = y => box.y + (y - Y0) / (Y1 - Y0) * box.h;
    const sx = (box.w - 26) / (G.x1 - G.x0), mx = x => box.x + 18 + (x - G.x0) * sx;
    const S = { x0: mx(G.x0), xa: mx(G.xa), xp: mx(G.xp), xb: mx(G.xb), x1: mx(G.x1), yR: my(lv.yR), yP: my(lv.yP), yE: my(lv.yE), oy: box.y + box.h };
    C3.withA(c, a, () => {
      c.save(); c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(box.x + 8, box.y); c.lineTo(box.x + 8, box.y + box.h); c.lineTo(box.x + box.w, box.y + box.h); c.stroke(); c.restore();
    });
    drawCurve(c, a, S, { lw: 2.6, col: o.col || COLS.curve, halo: false, shadeCol: o.shadeCol });
    if (o.dh) {
      const col = lv.yE > lv.yR ? COLS.exo : COLS.endo, xx = box.x + box.w - 6;
      levelLine(c, a, S.xa, xx + 4, S.yR, COLS.dim, { lw: 1.6, dash: [4, 4] });
      vArrow(c, a, xx, S.yR, S.yE, col, { single: true, lw: 2.6, ticks: false });
    }
    if (o.balls !== false) {
      drawBall(c, lerp(S.x0, S.xa, 0.45), S.yR - 6, 5.5, COLS.react, { a });
      drawBall(c, lerp(S.xb, S.x1, 0.45), S.yE - 6, 5.5, COLS.prod, { a });
    }
  }

  /* ══════════════ 小球角色（actor） ══════════════
     A = { side:'L'|'R' 起點, kind:'R' 反應物 |'P' 生成物, tIn 出現秒, tOut 消失秒, dxL, dxR 平台上的停靠偏移,
           trips:[{ t0, d, h, gcol? }]（h<1：衝到牆高 h 比例後滾回；h≥1：翻過山頂到另一邊，顏色換成另一種）} */
  const homeX = (S, side, dx) => (side === 'L' ? lerp(S.x0, S.xa, 0.42) : lerp(S.xb, S.x1, 0.5)) + (dx || 0);
  function ballPos(S, A, u, t) {
    let side = A.side, kind = A.kind, x = homeX(S, side, side === 'L' ? A.dxL : A.dxR), moving = false, cross = null, glow = 0, gcol = null;
    for (const tr of A.trips) {
      if (u < tr.t0) break;
      const k = (u - tr.t0) / tr.d, dir = side === 'L' ? 'f' : 'r';
      const xs = homeX(S, side, side === 'L' ? A.dxL : A.dxR);
      if (k >= 1) {
        if (tr.h >= 1) { side = side === 'L' ? 'R' : 'L'; kind = kind === 'R' ? 'P' : 'R'; }
        x = homeX(S, side, side === 'L' ? A.dxL : A.dxR); continue;
      }
      moving = true; gcol = tr.gcol || COLS.ea;
      if (tr.h < 1) {
        x = lerp(xs, xAtH(S, dir, tr.h), (1 - Math.cos(TAU * k)) / 2);
      } else {
        const oside = side === 'L' ? 'R' : 'L', xe = homeX(S, oside, oside === 'L' ? A.dxL : A.dxR);
        x = k < 0.5 ? lerp(xs, S.xp, ease(k / 0.5)) : lerp(S.xp, xe, ease((k - 0.5) / 0.5));
        glow = k < 0.5 ? ease(seg(k, 0, 0.12)) : 1 - ease(seg(k, 0.6, 0.9));
        cross = { k, dir, from: kind };
        if (k >= 0.5) kind = kind === 'R' ? 'P' : 'R';
      }
      break;
    }
    if (!moving) x += 1.6 * Math.sin(t * 2.6 + (A.seed || 0));
    const p = onCurve(S, x, BR);
    const a = clamp01((u - (A.tIn || -9)) / 0.5) * (A.tOut != null ? 1 - clamp01((u - A.tOut) / 0.5) : 1);
    return { x: p.x, y: p.y, kind, a, moving, cross, glow, gcol, side, spin: x / BR };
  }
  function drawActor(c, a, S, A, u, t) {
    const b = ballPos(S, A, u, t);
    if (a * b.a <= 0.02) return b;
    drawBall(c, b.x, b.y, BR, b.kind === 'R' ? COLS.react : COLS.prod, { a: a * b.a, glow: b.gcol, glowA: 0.6 * b.glow, spin: b.spin });
    if (b.cross) C3.withA(c, a, () => C3.flash(c, S.xp, S.yP - 20, Math.sin(Math.PI * seg(b.cross.k, 0.4, 0.62)), b.gcol, 26));
    return b;
  }

  /* ══════════════ 卡片 ══════════════ */
  /* 右上：小球的能量量條（最近一次出發的 trip） */
  const EMAX = 1.4;
  function meterCard(c, a, trips, u) {
    if (a <= 0.02) return;
    C3.panel(c, CARD1.x, CARD1.y, CARD1.w, CARD1.h, { a, bg: 'rgba(11,26,21,0.82)' });
    T(c, a, L('小球的能量', 'Energy'), CARD1.x + 16, CARD1.y + 24, COL.white, 22, 'left', false, CARD1.w - 32);
    let tr = null; for (const q of trips) if (q.t0 <= u) tr = q;
    const v = tr ? tr.h * ease(seg(u, tr.t0, tr.t0 + 0.5)) * (1 - ease(seg(u, tr.t0 + tr.d, tr.t0 + tr.d + 0.4)) * 0.0) : 0;
    const ok = tr && tr.h >= 1;
    const bx = CARD1.x + 16, bw = CARD1.w - 32, by = CARD1.y + 46;
    C3.meterBar(c, bx, by, bw, 20, v / EMAX, ok ? COLS.ea : COLS.react, { a, ghost: 1 / EMAX });
    T(c, a, 'Ea', bx + 3 + (bw - 6) / EMAX, CARD1.y + 24, COLS.ea, 22, 'center', true);
    if (tr) {
      const sa = a * ease(seg(u, tr.t0 + 0.4, tr.t0 + 0.8));
      T(c, sa, ok ? L('夠 → 翻過去', 'Enough → over') : L('不夠 → 滾回', 'Too low → back'), bx, by + 40, ok ? COLS.ea : COLS.dim, 22, 'left', false, bw);
    }
  }
  /* 右下：本步重點（每行 [中, 英, 色, 出現秒]） */
  function noteCard(c, a, lines, u) {
    if (a <= 0.02) return;
    C3.panel(c, CARD2.x, CARD2.y, CARD2.w, CARD2.h, { a, bg: 'rgba(11,26,21,0.82)' });
    lines.forEach((ln, i) => {
      const la = a * ease(seg(u, ln[3], ln[3] + 0.5));
      T(c, la, L(ln[0], ln[1]), CARD2.x + 14, CARD2.y + 26 + i * 30, ln[2], 22, 'left', !!ln[4], CARD2.w - 28);
    });
  }
  function endLabels(c, a, S) {
    T(c, a, L('反應物', 'Reactants'), homeX(S, 'L'), S.yR + 32, COLS.react, 22, 'center', false, 110);
    T(c, a, L('生成物', 'Products'), homeX(S, 'R'), S.yE + 32, COLS.prod, 22, 'center', false, 110);
  }
  /* 活化能（左側 x＝EA_X）：山頂虛線往左拉，黃色雙箭頭 */
  function eaMark(c, a, S, col, zh, en) {
    if (a <= 0.02) return;
    levelLine(c, a, EA_X - 12, S.xp - 8, S.yP, col || COLS.ea);
    vArrow(c, a, EA_X, S.yR, S.yP, col || COLS.ea);
    const zs = [].concat(zh || '活化能 Ea'), es = [].concat(en || 'Ea'), my = (S.yR + S.yP) / 2;
    zs.forEach((z, i) => T(c, a, L(z, es[i]), EA_X + 14, my + (i - (zs.length - 1) / 2) * 28, col || COLS.ea, 22, 'left', false, 130));
  }
  /* 反應熱（x＝DH_X）：反應物高度虛線＋單頭箭頭 */
  function dhMark(c, a, S, zh, en, ly) {
    if (a <= 0.02) return;
    const exo = S.yE > S.yR, col = exo ? COLS.exo : COLS.endo;
    levelLine(c, a, S.xa, DH_X + 14, S.yR, COLS.dim);
    levelLine(c, a, S.x1, DH_X + 14, S.yE, COLS.dim);
    W5.glow && C3.withA(c, a, () => W5.glow(c, DH_X, (S.yR + S.yE) / 2, 40, col, 0.16));
    vArrow(c, a, DH_X, S.yR, S.yE, col, { single: true });
    const zs = [].concat(zh), es = [].concat(en), my = ly == null ? (S.yR + S.yE) / 2 : ly;
    zs.forEach((z, i) => T(c, a, L(z, es[i]), DH_X - 14, my + (i - (zs.length - 1) / 2) * 28, col, 22, 'right', false, 150));
  }

  /* ══════════════ 舞台 ══════════════ */
  function base(c, S, k, o) {
    o = o || {};
    C3.backdrop(c, {});
    drawAxes(c, k, G, { k: o.axK == null ? 1 : o.axK });
    drawCurve(c, k, S, { k: o.cvK == null ? 1 : o.cvK });
    endLabels(c, k * (o.lbA == null ? 1 : o.lbA), S);
  }
  const swap = (u, a) => [1 - ease(seg(u, a - 0.3, a)), ease(seg(u, a, a + 0.3))];
  const SE = spec(EXO);

  /* ───────── 第 1 步：山頂＝活化能 ───────── */
  const A1 = { side: 'L', kind: 'R', tIn: -1, trips: [{ t0: 2.2, d: 1.6, h: 0.42 }, { t0: 3.9, d: 1.9, h: 0.78 }, { t0: 6.7, d: 2.4, h: 1.3 }] };
  const B1 = { side: 'L', kind: 'R', tIn: 9.3, seed: 2, trips: [{ t0: 9.8, d: 1.1, h: 0.3 }] };
  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    base(c, SE, k, { axK: ease(seg(u, 0, 1.0)), cvK: ease(seg(u, 0.6, 1.9)), lbA: ease(seg(u, 1.6, 2.1)) });
    eaMark(c, ease(seg(u, 5.6, 6.3)), SE);
    C3.withA(c, ease(seg(u, 5.6, 6.3)) * (0.5 + 0.5 * Math.sin(t * 3)), () => W5.glow(c, EA_X, (SE.yR + SE.yP) / 2, 50, COLS.ea, 0.18));
    T(c, ease(seg(u, 1.8, 2.3)), L('山頂', 'Peak'), SE.xp, SE.yP - 40, COL.white, 22, 'center', false, 100);
    const ba = ease(seg(u, 1.4, 1.9));
    drawActor(c, ba, SE, A1, u, t); drawActor(c, ba, SE, B1, u, t);
    meterCard(c, ease(seg(u, 1.2, 1.8)), A1.trips.concat(B1.trips), u);
    noteCard(c, ease(seg(u, 1.2, 1.8)), [
      ['藍球＝反應物', 'Blue = reactant', COLS.react, 1.4],
      ['橘球＝生成物', 'Orange = product', COLS.prod, 1.8],
      ['能量不夠：滾回來', 'Too low: back', COLS.dim, 3.0],
      ['能量 ≥ Ea：翻過去', '≥ Ea: goes over', COLS.ea, 7.4]
    ], u);
    C3.stamp(c, L('能量 ≥ Ea 才翻得過', 'Need energy ≥ Ea'), SX, SY, COLS.ea, seg(u, 8.9, 9.5), k, 24, 260);
    C3.title(c, k, L('山頂＝活化能', 'Peak = activation energy'));
    const [o1, o2] = swap(u, 5.6);
    C3.caption(c, k * o1 * ease(seg(u, 0.5, 1.0)), L('反應物要先爬過一座山，才能變成生成物；能量不夠的會滾回來', 'Reactants climb a hill to become products; without enough energy they roll back'), COL.yellow);
    C3.caption(c, k * o2, L('從反應物到山頂的高度＝活化能 Ea：能量 ≥ Ea 才翻得過去', 'Height from reactants to the peak = Ea: only energy ≥ Ea gets over'), COL.yellow);
  }

  /* ───────── 第 2 步：放熱：終點較低 ───────── */
  const A2 = { side: 'L', kind: 'R', tIn: -1, tOut: 6.8, trips: [{ t0: 0.9, d: 2.4, h: 1.3 }] };
  const B2 = { side: 'L', kind: 'R', tIn: 3.8, seed: 2, trips: [{ t0: 4.6, d: 1.6, h: 0.6 }, { t0: 6.6, d: 2.4, h: 1.3 }] };
  const C2 = { side: 'L', kind: 'R', tIn: 9.4, seed: 4, trips: [] };
  const heatOut = (c, a, S, A, u, t) => {      /* 抵達生成物平台時放出熱量 */
    A.trips.forEach(tr => {
      if (tr.h < 1) return;
      const k0 = tr.t0 + tr.d * 0.8, ha = ease(seg(u, k0, k0 + 0.4)) * (1 - ease(seg(u, tr.t0 + tr.d + 1.2, tr.t0 + tr.d + 2.0)));
      if (ha <= 0.02) return;
      const b = ballPos(S, A, u, t);
      heatWaves(c, a * ha, b.x, b.y, t, { mode: 'out', col: COLS.exo, angs: [0.12, 0.55, 2.6, 3.02], len: 36 });
    });
  };
  function step2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    base(c, SE, 1);
    eaMark(c, 1, SE);
    const dA = ease(seg(u, 3.5, 4.2));
    dhMark(c, dA, SE, ['反應熱', '（放出）'], ['Heat', 'released']);
    [A2, B2, C2].forEach(A => drawActor(c, 1, SE, A, u, t));
    heatOut(c, 1, SE, A2, u, t); heatOut(c, 1, SE, B2, u, t);
    meterCard(c, 1, A2.trips.concat(B2.trips), u);
    noteCard(c, 1, [
      ['放熱反應', 'Exothermic', COLS.exo, 0.3],
      ['生成物位能較低', 'Products lower', COL.white, 3.6],
      ['多出的能量放出', 'Extra energy out', COL.white, 4.6],
      ['周圍變熱', 'Gets warmer', COLS.exo, 5.4]
    ], u);
    C3.stamp(c, L('放熱：終點較低', 'Exo: ends lower'), SX, SY, COLS.exo, seg(u, 4.4, 5.0), k, 26, 260);
    C3.title(c, k, L('放熱：終點較低', 'Exothermic: ends lower'));
    const [o1, o2] = swap(u, 5.8);
    C3.caption(c, k * o1 * ease(seg(u, 0.4, 0.9)), L('放熱反應：生成物的位能比反應物低，終點比起點低', 'Exothermic: products have less energy than reactants — the path ends lower'), COL.yellow);
    C3.caption(c, k * o2, L('高低差＝反應熱：多出來的能量以熱的形式放出，周圍變熱', 'The drop = heat of reaction, given out as heat: the surroundings warm up'), COL.yellow);
  }

  /* ───────── 第 3 步：吸熱：終點較高 ───────── */
  const A3 = { side: 'L', kind: 'R', tIn: -1, trips: [{ t0: 1.8, d: 1.8, h: 0.7 }, { t0: 4.0, d: 2.8, h: 1.25 }] };
  const B3 = { side: 'L', kind: 'R', tIn: 7.4, seed: 2, trips: [{ t0: 8.6, d: 1.8, h: 0.5 }] };
  function step3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    const S = spec(lerpSpec(EXO, ENDO, ease(seg(u, 0, 1.4))));
    base(c, S, 1);
    eaMark(c, 1, S);
    dhMark(c, ease(seg(u, 6.6, 7.3)), S, ['反應熱', '（吸收）'], ['Heat', 'absorbed'], (S.yR + S.yE) / 2 + 18);
    /* 爬坡時外界熱量往小球集中 */
    const tr = A3.trips[1], ha = ease(seg(u, tr.t0, tr.t0 + 0.3)) * (1 - ease(seg(u, tr.t0 + tr.d * 0.5, tr.t0 + tr.d * 0.62)));
    const b = ballPos(S, A3, u, t);
    heatWaves(c, ha, b.x, b.y, t, { mode: 'in', col: COLS.endo, angs: [-2.6, -1.9, -1.2, -0.5, 0.3, 2.8], r0: 20, len: 40 });
    drawActor(c, 1, S, A3, u, t); drawActor(c, 1, S, B3, u, t);
    meterCard(c, 1 - ease(seg(u, 6.8, 7.2)), A3.trips, u);
    /* 右上：兩張小圖比較 */
    const ma = ease(seg(u, 7.3, 7.9));
    if (ma > 0.02) {
      C3.panel(c, CARD1.x, CARD1.y - 4, CARD1.w, 214, { a: ma, bg: 'rgba(11,26,21,0.82)' });
      T(c, ma, L('放熱：終點低', 'Exo: lower'), CARD1.x + 14, CARD1.y + 18, COLS.exo, 22, 'left', false, CARD1.w - 28);
      mini(c, ma, { x: CARD1.x + 12, y: CARD1.y + 36, w: CARD1.w - 26, h: 60 }, EXO, { dh: true });
      T(c, ma * ease(seg(u, 7.7, 8.3)), L('吸熱：終點高', 'Endo: higher'), CARD1.x + 14, CARD1.y + 120, COLS.endo, 22, 'left', false, CARD1.w - 28);
      mini(c, ma * ease(seg(u, 7.7, 8.3)), { x: CARD1.x + 12, y: CARD1.y + 138, w: CARD1.w - 26, h: 60 }, ENDO, { dh: true });
    }
    noteCard(c, 1, [
      ['吸熱反應', 'Endothermic', COLS.endo, 0.3],
      ['生成物位能較高', 'Products higher', COL.white, 6.8],
      ['要從外界吸收能量', 'Energy taken in', COL.white, 7.4],
      ['周圍變冷', 'Gets cooler', COLS.endo, 8.0]
    ], u);
    C3.title(c, k, L('吸熱：終點較高', 'Endothermic: ends higher'));
    const [o1, o2] = swap(u, 6.6);
    C3.caption(c, k * o1 * ease(seg(u, 0.4, 0.9)), L('吸熱反應：生成物的位能比反應物高，爬坡時要從外界吸收熱量', 'Endothermic: products have more energy, so heat is taken in on the climb'), COL.yellow);
    C3.caption(c, k * o2, L('終點比起點高，高低差＝反應熱（吸收）：周圍變冷', 'The path ends higher; the rise = heat absorbed, so the surroundings cool'), COL.yellow);
  }

  /* ───────── 第 4 步：倒過來走：矮牆與高牆 ───────── */
  const A4 = { side: 'L', kind: 'R', tIn: -1, tOut: 4.1, dxR: -20, trips: [{ t0: 1.6, d: 2.2, h: 1.3, gcol: COLS.low }] };
  const P4 = { side: 'R', kind: 'P', tIn: 0.2, dxR: 22, seed: 3, trips: [{ t0: 4.6, d: 2.2, h: 0.62 }, { t0: 8.4, d: 2.8, h: 1.15, gcol: COLS.high }] };
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    const S = spec(lerpSpec(ENDO, EXO, ease(seg(u, 0, 1.2))));
    base(c, S, 1);
    const ea = ease(seg(u, 1.0, 1.6)), er = ease(seg(u, 4.4, 5.0)), dh = ease(seg(u, 5.4, 6.0));
    /* Ea正（矮牆，青） */
    eaMark(c, ea, S, COLS.low, ['矮牆', 'Ea正'], ['Low wall', 'Ea fwd']);
    /* Ea逆（高牆，珊瑚）：x＝700 */
    if (er > 0.02) {
      levelLine(c, er, S.xp + 8, EAR_X + 12, S.yP, COLS.high);
      levelLine(c, er, S.x1, EAR_X + 12, S.yE, COLS.high);
      vArrow(c, er, EAR_X, S.yE, S.yP, COLS.high);
      T(c, er, L('高牆', 'High wall'), EAR_X + 16, (S.yE + S.yP) / 2 - 14, COLS.high, 22, 'left', false, 200);
      T(c, er, L('Ea逆', 'Ea rev'), EAR_X + 16, (S.yE + S.yP) / 2 + 14, COLS.high, 22, 'left', false, 200);
    }
    /* 反應熱：x＝640 */
    dhMark(c, dh, S, '反應熱', 'Heat');
    /* Ea正 複製一份平移到 x＝640 疊在反應熱上 */
    const mv = ease(seg(u, 6.2, 7.6)), ca = ease(seg(u, 6.0, 6.3));
    if (ca > 0.02) {
      const xx = lerp(EA_X, DH_X, mv);
      vArrow(c, ca, xx, S.yR, S.yP, COLS.low);
      T(c, ca * ease(seg(u, 7.4, 7.8)), L('Ea正', 'Ea fwd'), DH_X - 14, (S.yR + S.yP) / 2 + 40, COLS.low, 22, 'right', false, 80);
    }
    const eq = ease(seg(u, 7.6, 8.1));
    if (eq > 0.02) C3.withA(c, eq * (0.55 + 0.45 * Math.sin(t * 3.4)), () => {
      W5.glow(c, DH_X, (S.yE + S.yP) / 2, 70, COLS.ea, 0.18); W5.glow(c, EAR_X, (S.yE + S.yP) / 2, 70, COLS.ea, 0.18);
    });
    /* 方向膠囊 */
    P(c, ea, L('放熱方向（向右）→', 'Exothermic →'), 262, 112, COLS.low, 22, 'center', false, 250);
    P(c, ease(seg(u, 4.2, 4.8)), L('← 吸熱方向（向左）', '← Endothermic'), 530, 112, COLS.high, 22, 'center', false, 250);
    /* 熱量：往右放出、往左吸收 */
    const fa = A4.trips[0], fh = ease(seg(u, fa.t0 + fa.d * 0.8, fa.t0 + fa.d * 0.95)) * (1 - ease(seg(u, fa.t0 + fa.d, fa.t0 + fa.d + 0.6)));
    const bA = ballPos(S, A4, u, t);
    heatWaves(c, fh, bA.x, bA.y, t, { mode: 'out', col: COLS.exo, angs: [0.12, 0.55, 2.6, 3.02], len: 36 });
    const ra = P4.trips[1], rh = ease(seg(u, ra.t0, ra.t0 + 0.3)) * (1 - ease(seg(u, ra.t0 + ra.d * 0.5, ra.t0 + ra.d * 0.62)));
    const bP = ballPos(S, P4, u, t);
    heatWaves(c, rh, bP.x, bP.y, t, { mode: 'in', col: COLS.endo, angs: [-0.3, 0.4, 2.74, 3.44], r0: 20, len: 40 });
    drawActor(c, 1, S, A4, u, t); drawActor(c, 1, S, P4, u, t);
    noteCard(c, 1, [
      ['往右：矮牆', '→ Low wall', COLS.low, 1.6],
      ['往左：高牆', '← High wall', COLS.high, 4.6],
      ['Ea逆 ＝ Ea正', 'Ea rev = Ea fwd', COLS.ea, 7.8],
      ['　　 ＋ 反應熱', '   + heat', COLS.ea, 7.8]
    ], u);
    C3.stamp(c, L('高牆＝矮牆＋反應熱', 'High = low + heat'), SX, SY - 76, COLS.ea, seg(u, 8.0, 8.6), k, 24, 250);
    C3.title(c, k, L('倒過來走：矮牆與高牆', 'Walk back: low wall, high wall'));
    const [o1, o2] = swap(u, 5.4), o3 = ease(seg(u, 9.4, 9.7));
    C3.caption(c, k * o1 * ease(seg(u, 0.4, 0.9)), L('同一個可逆反應：往右（放熱）是矮牆，倒過來往左（吸熱）是高牆', 'One reversible reaction: rightward (exo) is a low wall, leftward (endo) a high wall'), COL.yellow);
    C3.caption(c, k * o2 * (1 - o3), L('高牆比矮牆多爬一段反應熱：Ea逆 ＝ Ea正 ＋ 反應熱', 'The high wall adds the heat of reaction: Ea rev = Ea fwd + heat'), COL.yellow);
    C3.caption(c, k * o3, L('下一課：升溫時，高牆（吸熱方向）翻過去的分子增加得更多', 'Next lesson: heating helps far more molecules over the high (endothermic) wall'), COL.yellow);
  }

  W5.register('profile', {
    canvas: 'cvs-profile',
    steps: STEPS,
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });

  /* ══════════════ 匯出（給 path／rates／steps 沿用同款位能圖） ══════════════ */
  window.C2Profile = {
    G, EXO, ENDO, COLS, EA_X, DH_X, EAR_X, BALL_R: BR,
    spec, lerpSpec, curveY, slope, onCurve, xAtH,
    drawAxes, drawCurve, levelLine, vArrow, drawBall, heatWaves, mini, ballPos, homeX
  };
})();
