/* ==================================================================
   chem2_lock_1206_v1.js ｜ 催化劑：鎖與鑰匙（tab2 子頁 lock，cvs-lock，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）。
         顏色沿用 chem2_path／race（催化劑灰 #b8c4c0、描邊 #5f6d68＝C2Path.grains 的色調）；本檔不需要 C2Profile／C2Path 也能跑。
   版面（四步固定，不跳位）：
     左大半＝一大塊催化劑（灰色圓角塊 x 90～650、y 330～470，頂面 y＝330，表面一排小圓＝表面原子、內部有雜點質感）。
       活性位置＝頂面正中的凹槽，原點 SITE (370, 330)：左邊「尖凹槽」＝倒三角 (−70,0)(−35,56)(0,0)，
       右邊「圓凹槽」＝半圓（圓心 (35,0)、半徑 35）；兩個凹槽在 x＝370 交成一個尖脊。凹槽會發光（綠 #33cc99）。
       塊的正面固定兩個字籤：「催化劑」(170,436)、「活性位置」(370,436)（小箭頭指向凹槽）。
     分子活動區：塊的上方（x 90～660、y 90～330）。狀態字籤固定 (548, 196)（第 2～4 步：拒絕／結合／恢復）。
     右上卡（690～936, 96～232）＝本步重點（四行依序出現）；蓋章 (813, 292)；
       第 4 步卡下方兩個計數牌：「生成物 AB」(y 372)、「催化劑：沒變」(y 436)。標題 y＝58、字幕 y＝504。
   顏色：反應物 A、B 藍 #4dd2ff、生成物 AB 橘 #ff8040、催化劑灰 #b8c4c0、活性位置綠 #33cc99、
         形狀不合的其他分子 X、Y 淡紫 #c9a7ff（不是本反應的反應物）、拒絕／✕ 紅珊瑚（C3.cross）。
   四步（steps [10,11,11,12]）：
     1 活性位置準備好 — 催化劑塊由下浮上來；凹槽輪廓由暗變亮、一顆亮點沿凹槽邊緣來回掃；字籤「活性位置」出現；
       之後左右兩個凹槽輪流亮起（標「尖凹槽／圓凹槽」）；蓋章「活性位置準備好」。
     2 形狀不合：彈開 — 方形分子 X（方塊底座）從左上衝向凹槽，底座卡在兩凹槽中間的尖脊上、進不去，抖一下後彈開，打 ✕；
       圓形分子 Y 從上方落下也一樣被尖脊擋住、彈開、打 ✕；狀態字籤「形狀不符，拒絕反應」；兩顆被拒絕的分子在左上方晃動。
     3 形狀吻合：結合 — 三角形 A 從左上飛來、在凹槽上方轉正、往下插進尖凹槽（喀一聲閃綠光）；
       半圓形 B 從右上飛來、插進圓凹槽；兩者合起來剛好填滿活性位置，整個凹槽發綠光，狀態字籤「吻合，卡好了」。
     4 反應完成、催化劑復原 — A、B 在活性位置上結合（藍→橘、中間出現鍵），生成物 AB 往上離開；
       凹槽變回空的、發光（狀態字籤「活性位置恢復原狀」），再接下一組 A、B（週期 5 秒循環，12 秒內完成 3 個 AB）；
       計數牌「生成物 AB」1→2→3、「催化劑：沒變」。
   【示意／簡化（黃區）】
     ① 「鎖與鑰匙」只是比喻：分子畫成平面的幾何積木（三角形 A、半圓形 B、方形 X、圓形 Y），不是真實的分子結構；
        A、B 的上半部（圓角方塊）只是讓積木好看、好標字母；真實活性位置是原子排列造成的立體形狀與作用力，不是硬的凹洞。
     ② X、Y 被擋住的位置都畫在兩凹槽交界的尖脊上（同一個接觸點），撞擊、抖動、彈開的軌跡是手排的曲線，不是真實碰撞。
     ③ A 先、B 後依序卡進去只是為了看清楚；真實情況兩者不一定有先後。
     ④ 生成物 AB 畫成 A、B 兩塊黏在一起變橘色、中間一條鍵；真實生成物的形狀會改變，本頁不畫反應的中間過程
        （中間產物與位能圖留給資優子頁 steps），也不畫活化能。
     ⑤ 時間全部壓縮：飛入約 1.2～1.4 秒、插入 0.5～0.8 秒、結合 0.6 秒、離開 1.4 秒；第 4 步每 5 秒完成一個 AB 只是示意，
        不代表真實反應速率；計數 1→2→3 只數本畫面看到的。
     ⑥ 催化劑畫成一大塊灰色固體，大小、表面原子排列、只有一個活性位置都是示意（真實催化劑表面有許多活性位置）；不畫器材、不畫手。
     ⑦ draw 為時間純函式（只看 s.n／s.u／s.t／s.k），表面雜點、晃動都用 W5.hash 與 sin，無 Math.random。
   字級：畫布文字全部 22px 以上（字幕 22、標題 24、蓋章 24、計數 26）；分子積木上的單一字母 A／B／X／Y 為 22px（白字深描邊）。
   碰撞瞬間：✕ 會短暫壓在被彈開的 X／Y 上（約 0.3 秒），qa_text 若記到可接受。

   ─────────────── 匯出：window.C2Lock（給資優子頁 steps 動畫沿用；只匯出，不影響本檔行為）───────────────
     C2Lock.LAYOUT      版面常數 { BLOCK:{x:90,y:330,w:560,h:140}, SITE:{x:370,y:330}, NOTCH:{tw:70,td:56,br:35},
                          STATUS:{x:548,y:196}, CARD:{x:690,y:96,w:246,h:136}, STAMP:{x:813,y:292},
                          LBL_CAT:{x:170,y:436}, LBL_SITE:{x:370,y:436}, START_A, START_B（飛入起點，皆為「原點」座標）, HOVER }
     C2Lock.COLS        顏色 { react, prod, cat, catEdge, site, other, dim, white }
     C2Lock.CENTER      各積木的「中心」相對原點偏移 { A:[-35,-14], B:[35,-14], X:[0,-44], Y:[0,-44] }（旋轉、標字、閃光用）
     座標約定：所有積木都以「卡進活性位置時對齊 SITE 的那一點」為原點 (ox, oy)；ox＝SITE.x、oy＝SITE.y 時就是剛好卡好。
     C2Lock.notchPath(c, x, y)              在 (x,y)＝凹槽原點建立凹槽路徑（尖凹槽＋圓凹槽，未封口，沿頂面 −70→+70）
     C2Lock.notchPoint(f)                   凹槽邊緣上的點（f 0..1，由左往右，相對原點）→ [dx, dy]
     C2Lock.drawBlock(c, a, t, o?)          催化劑塊（含凹槽缺口、表面原子、雜點、凹槽暗底）：o.dy 往下位移（浮上動畫）、
                                            o.x／o.y／o.w／o.h 改位置大小（預設 LAYOUT.BLOCK，凹槽固定在塊頂面的 o.siteX，預設 SITE.x）
     C2Lock.siteGlow(c, a, t, o?)           凹槽發光：o.part 'all'|'A'|'B'、o.col（預設綠）、o.pulse 0..1 脈動量、o.x／o.y 原點
     C2Lock.siteScan(c, a, t, o?)           沿凹槽邊緣來回掃的亮點（o.speed、o.col）
     C2Lock.drawMol(c, a, kind, ox, oy, o?) 畫積木 kind＝'A'|'B'|'X'|'Y'：o.col 填色（A/B 預設藍、X/Y 預設淡紫）、
                                            o.rot 繞自身中心旋轉、o.glow 0..1 外光、o.glowCol、o.letter（預設＝kind；給 false 不寫字）
     C2Lock.drawAB(c, a, ox, oy, o?)        生成物 AB（A、B 兩塊＋中間的鍵）：o.k 0..1 藍→橘＋鍵長出、o.rot、o.flash 0..1、o.letter
     C2Lock.siteLabels(c, a)                塊正面兩個字籤「催化劑」「活性位置」（含指向凹槽的小箭頭）
     C2Lock.bz(p0, q, p1, k) → [x, y]       二次貝茲插值（飛入／彈開軌跡用）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const STEPS = [10, 11, 11, 12];

  /* ══════════════ 顏色與版面 ══════════════ */
  const COLS = { react: '#4dd2ff', prod: '#ff8040', cat: '#b8c4c0', catEdge: '#5f6d68', site: '#33cc99', other: '#c9a7ff', dim: '#a3b8b0', white: COL.white };
  const BLOCK = { x: 90, y: 330, w: 560, h: 140 };
  const SITE = { x: 370, y: 330 };
  const NOTCH = { tw: 70, td: 56, br: 35 };
  const STATUS = { x: 548, y: 196 };
  const CARD = { x: 690, y: 96, w: 246, h: 136 };
  const STAMP = { x: 813, y: 292 };
  const LBL_CAT = { x: 170, y: 436 }, LBL_SITE = { x: 370, y: 436 };
  const START_A = [190, 170], START_B = [590, 150], HOVER = [370, 252];
  const CENTER = { A: [-35, -14], B: [35, -14], X: [0, -44], Y: [0, -44] };

  const bz = (p0, q, p1, k) => {
    const m = 1 - k;
    return [m * m * p0[0] + 2 * m * k * q[0] + k * k * p1[0], m * m * p0[1] + 2 * m * k * q[1] + k * k * p1[1]];
  };

  /* ══════════════ 凹槽（活性位置）幾何 ══════════════ */
  function notchPath(c, x, y, noMove) {
    const tw = NOTCH.tw, td = NOTCH.td, br = NOTCH.br;
    if (noMove) c.lineTo(x - tw, y); else c.moveTo(x - tw, y);
    c.lineTo(x - tw / 2, y + td);
    c.lineTo(x, y);
    c.arc(x + br, y, br, Math.PI, 0, true);
  }
  /* 邊緣取樣點（相對原點），給掃描亮點用 */
  const NPTS = (() => {
    const pts = [[-70, 0], [-35, 56], [0, 0]];
    for (let i = 1; i <= 16; i++) { const an = Math.PI - Math.PI * i / 16; pts.push([35 + 35 * Math.cos(an), 35 * Math.sin(an)]); }
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts, len, total: len[len.length - 1] };
  })();
  function notchPoint(f) {
    const d = clamp01(f) * NPTS.total, { pts, len } = NPTS;
    for (let i = 1; i < pts.length; i++) {
      if (d <= len[i]) { const k = (d - len[i - 1]) / (len[i] - len[i - 1] || 1); return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; }
    }
    return pts[pts.length - 1].slice();
  }

  /* ══════════════ 催化劑塊 ══════════════ */
  function drawBlock(c, a, t, o) {
    o = o || {}; if (a <= 0.02) return;
    const B = { x: o.x == null ? BLOCK.x : o.x, y: (o.y == null ? BLOCK.y : o.y) + (o.dy || 0), w: o.w || BLOCK.w, h: o.h || BLOCK.h };
    const sx = o.siteX == null ? SITE.x : o.siteX, r = 18;
    C3.withA(c, a, () => {
      c.save();
      const path = () => {
        c.beginPath();
        c.moveTo(B.x + r, B.y);
        notchPath(c, sx, B.y, true);
        c.arcTo(B.x + B.w, B.y, B.x + B.w, B.y + B.h, r);
        c.arcTo(B.x + B.w, B.y + B.h, B.x, B.y + B.h, r);
        c.arcTo(B.x, B.y + B.h, B.x, B.y, r);
        c.arcTo(B.x, B.y, B.x + B.w, B.y, r);
        c.closePath();
      };
      /* 陰影 */
      c.fillStyle = 'rgba(5,14,11,0.45)'; W5.rr(c, B.x + 8, B.y + 12, B.w, B.h, r); c.fill();
      path();
      const g = c.createLinearGradient(0, B.y, 0, B.y + B.h);
      g.addColorStop(0, '#c9d3cf'); g.addColorStop(0.35, COLS.cat); g.addColorStop(1, '#7f8d88');
      c.fillStyle = g; c.fill();
      c.save(); c.clip();
      /* 雜點質感（同 grains 的灰階） */
      for (let i = 0; i < 46; i++) {
        const px = B.x + 14 + hash(i * 3.3 + 5) * (B.w - 28), py = B.y + 70 + hash(i * 7.1 + 2) * (B.h - 80);
        const rr = 2.5 + hash(i * 1.9 + 9) * 4.5;
        c.fillStyle = i % 3 ? 'rgba(95,109,104,0.35)' : 'rgba(246,243,234,0.22)';
        c.beginPath(); c.arc(px, py, rr, 0, TAU); c.fill();
      }
      /* 表面原子一排（避開凹槽） */
      for (let xx = B.x + 22; xx < B.x + B.w - 10; xx += 22) {
        if (xx > sx - 84 && xx < sx + 84) continue;
        const ph = Math.sin(t * 1.4 + xx * 0.05);
        const ag = c.createRadialGradient(xx - 3, B.y + 9, 1, xx, B.y + 12, 10);
        ag.addColorStop(0, '#eef2f0'); ag.addColorStop(1, '#8e9b96');
        c.fillStyle = ag; c.beginPath(); c.arc(xx, B.y + 12 + ph * 0.6, 9, 0, TAU); c.fill();
      }
      c.restore();
      path(); c.lineWidth = 3; c.strokeStyle = COLS.catEdge; c.stroke();
      /* 頂面高光 */
      c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(B.x + r, B.y + 2); c.lineTo(sx - NOTCH.tw - 4, B.y + 2);
      c.moveTo(sx + 2 * NOTCH.br + 4, B.y + 2); c.lineTo(B.x + B.w - r, B.y + 2); c.stroke();
      /* 凹槽暗底（看起來有深度） */
      c.beginPath(); notchPath(c, sx, B.y); c.closePath();
      const dg = c.createLinearGradient(0, B.y, 0, B.y + NOTCH.td);
      dg.addColorStop(0, 'rgba(11,26,21,0.55)'); dg.addColorStop(1, 'rgba(11,26,21,0.9)');
      c.fillStyle = dg; c.fill();
      c.restore();
    });
  }
  function siteGlow(c, a, t, o) {
    o = o || {}; if (a <= 0.02) return;
    const x = o.x == null ? SITE.x : o.x, y = o.y == null ? SITE.y : o.y, col = o.col || COLS.site, part = o.part || 'all';
    const pu = 1 - (o.pulse == null ? 0.3 : o.pulse) * (0.5 + 0.5 * Math.sin(t * 4));
    C3.withA(c, a * pu, () => {
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
      const pth = () => {
        c.beginPath();
        if (part === 'A') { c.moveTo(x - 70, y); c.lineTo(x - 35, y + 56); c.lineTo(x, y); }
        else if (part === 'B') { c.moveTo(x, y); c.arc(x + 35, y, 35, Math.PI, 0, true); }
        else notchPath(c, x, y);
      };
      const gx = part === 'A' ? x - 35 : part === 'B' ? x + 35 : x;
      W5.glow(c, gx, y + 22, part === 'all' ? 110 : 70, col, 0.28);
      pth(); c.strokeStyle = W5.rgba(col, 0.35); c.lineWidth = 13; c.stroke();
      pth(); c.strokeStyle = col; c.lineWidth = 3.6; c.stroke();
      c.restore();
    });
  }
  function siteScan(c, a, t, o) {
    o = o || {}; if (a <= 0.02) return;
    const x = o.x == null ? SITE.x : o.x, y = o.y == null ? SITE.y : o.y, sp = o.speed || 0.45;
    const ph = (t * sp) % 2, f = ph < 1 ? ph : 2 - ph, p = notchPoint(ease(f));
    C3.withA(c, a, () => { W5.glow(c, x + p[0], y + p[1], 20, o.col || COL.white, 0.9); W5.glow(c, x + p[0], y + p[1], 40, o.col || COLS.site, 0.4); });
  }
  function siteLabels(c, a) {
    if (a <= 0.02) return;
    P(c, a, L('催化劑', 'Catalyst'), LBL_CAT.x, LBL_CAT.y, COLS.cat, 22, 'center', false, 150);
    P(c, a, L('活性位置', 'Active site'), LBL_SITE.x, LBL_SITE.y, COLS.site, 22, 'center', false, 170);
    C3.withA(c, a, () => W5.arrow(c, LBL_SITE.x, LBL_SITE.y - 22, LBL_SITE.x, 394, COLS.site, 3, 10));
  }

  /* ══════════════ 積木分子 ══════════════ */
  function molPath(c, kind) {
    c.beginPath();
    if (kind === 'A') {
      c.moveTo(-68, -28); c.quadraticCurveTo(-68, -40, -56, -40); c.lineTo(-14, -40); c.quadraticCurveTo(-2, -40, -2, -28);
      c.lineTo(-2, -1); c.lineTo(-35, 52); c.lineTo(-68, -1); c.closePath();
    } else if (kind === 'B') {
      c.moveTo(2, -28); c.quadraticCurveTo(2, -40, 14, -40); c.lineTo(56, -40); c.quadraticCurveTo(68, -40, 68, -28);
      c.lineTo(68, 0); c.arc(35, 0, 33, 0, Math.PI, false); c.closePath();
    } else if (kind === 'X') {
      c.moveTo(-60, -74); c.quadraticCurveTo(-60, -86, -48, -86); c.lineTo(48, -86); c.quadraticCurveTo(60, -86, 60, -74);
      c.lineTo(60, -44); c.lineTo(26, -44); c.lineTo(26, 0); c.lineTo(-26, 0); c.lineTo(-26, -44); c.lineTo(-60, -44); c.closePath();
    } else {
      c.arc(0, -44, 44, 0, TAU);
    }
  }
  function drawMol(c, a, kind, ox, oy, o) {
    o = o || {}; if (a <= 0.02) return;
    const col = o.col || (kind === 'A' || kind === 'B' ? COLS.react : COLS.other), cen = CENTER[kind];
    C3.withA(c, a, () => {
      c.save(); c.translate(ox, oy);
      if (o.rot) { c.translate(cen[0], cen[1]); c.rotate(o.rot); c.translate(-cen[0], -cen[1]); }
      if (o.glow > 0.02) W5.glow(c, cen[0], cen[1] + 10, 80, o.glowCol || col, 0.45 * o.glow);
      molPath(c, kind);
      const g = c.createLinearGradient(0, -86, 0, 56);
      g.addColorStop(0, C3.mixHex(col, '#ffffff', 0.35)); g.addColorStop(0.5, col); g.addColorStop(1, C3.mixHex(col, '#0b1a15', 0.35));
      c.fillStyle = g; c.fill();
      c.lineJoin = 'round'; c.lineWidth = 2.6; c.strokeStyle = 'rgba(11,26,21,0.85)'; c.stroke();
      c.lineWidth = 1.2; c.strokeStyle = 'rgba(246,243,234,0.6)'; c.stroke();
      c.restore();
      if (o.letter !== false) {
        const cx = ox + cen[0], cy = oy + cen[1] - (kind === 'X' ? 21 : kind === 'Y' ? 0 : 6);
        const rx = o.rot ? ox + cen[0] + (cx - ox - cen[0]) * Math.cos(o.rot) - (cy - oy - cen[1]) * Math.sin(o.rot) : cx;
        const ry = o.rot ? oy + cen[1] + (cx - ox - cen[0]) * Math.sin(o.rot) + (cy - oy - cen[1]) * Math.cos(o.rot) : cy;
        T(c, 1, o.letter || kind, rx, ry, COL.white, 22, 'center', true);
      }
    });
  }
  function drawAB(c, a, ox, oy, o) {
    o = o || {}; if (a <= 0.02) return;
    const k = o.k == null ? 1 : clamp01(o.k), col = C3.mixHex(COLS.react, COLS.prod, k);
    C3.withA(c, a, () => {
      c.save(); c.translate(ox, oy);
      if (o.rot) { c.translate(0, -14); c.rotate(o.rot); c.translate(0, 14); }
      if (o.flash > 0.02) W5.glow(c, 0, -10, 120, COLS.prod, 0.6 * o.flash);
      drawMol(c, 1, 'A', 0, 0, { col, letter: false });
      drawMol(c, 1, 'B', 0, 0, { col, letter: false });
      /* 鍵：兩塊之間長出一條亮橘色的連結 */
      if (k > 0.02) {
        const w = 14 * ease(k);
        c.fillStyle = C3.mixHex(COLS.prod, '#ffffff', 0.25); W5.rr(c, -w, -30, 2 * w, 12, 6); c.fill();
        c.lineWidth = 1.6; c.strokeStyle = 'rgba(11,26,21,0.8)'; c.stroke();
      }
      c.restore();
      if (o.letter !== false) {
        const ca = Math.cos(o.rot || 0), sa = Math.sin(o.rot || 0);
        [[-35, -20, 'A'], [35, -20, 'B']].forEach(([dx, dy, s]) => {
          const yy = dy + 14;
          T(c, 1, s, ox + dx * ca - yy * sa, oy - 14 + dx * sa + yy * ca, COL.white, 22, 'center', true);
        });
      }
    });
  }

  /* ══════════════ 卡片、共用 ══════════════ */
  function noteCard(c, a, lines, u) {
    if (a <= 0.02) return;
    C3.panel(c, CARD.x, CARD.y, CARD.w, CARD.h, { a, bg: 'rgba(11,26,21,0.82)' });
    lines.forEach((ln, i) => {
      const la = a * ease(seg(u, ln[3], ln[3] + 0.5));
      T(c, la, L(ln[0], ln[1]), CARD.x + 14, CARD.y + 26 + i * 28, ln[2], 22, 'left', false, CARD.w - 28);
    });
  }
  const swap = (u, a) => [1 - ease(seg(u, a - 0.3, a)), ease(seg(u, a, a + 0.3))];
  function status(c, a, str, col) { P(c, a, str, STATUS.x, STATUS.y, col, 22, 'center', false, 262); }
  const shake = (u, t0, d) => { const q = seg(u, t0, t0 + d); return q <= 0 || q >= 1 ? 0 : Math.sin(q * 38) * 6 * (1 - q); };

  /* ───────── 第 1 步：活性位置準備好 ───────── */
  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    const bi = ease(seg(u, 0, 1.1));
    drawBlock(c, bi, t, { dy: (1 - bi) * 40 });
    const ga = ease(seg(u, 1.2, 2.4));
    const alt = seg(u, 4.4, 4.8), ph = Math.floor(Math.max(0, u - 4.4) / 1.4) % 2;
    siteGlow(c, ga * (1 - 0.6 * alt), t, { pulse: 0.35 });
    if (alt > 0) siteGlow(c, alt, t, { part: ph ? 'B' : 'A', col: COL.white, pulse: 0.2 });
    siteScan(c, ga, t);
    siteLabels(c, ease(seg(u, 2.4, 2.9)));
    const pa = ease(seg(u, 4.4, 4.9));
    T(c, pa * (ph ? 0.55 : 1), L('尖凹槽', 'Pointed'), 318, 300, ph ? COLS.dim : COL.white, 22, 'center', false, 96);
    T(c, pa * (ph ? 1 : 0.55), L('圓凹槽', 'Round'), 424, 300, ph ? COL.white : COLS.dim, 22, 'center', false, 96);
    status(c, ease(seg(u, 6.0, 6.5)), L('空著，等分子來', 'Empty, waiting'), COLS.site);
    noteCard(c, ease(seg(u, 0.4, 0.9)), [
      ['催化劑（灰色）', 'Catalyst (grey)', COLS.cat, 0.6],
      ['表面有凹槽', 'A pocket on top', COL.white, 1.6],
      ['＝活性位置', '= active site', COLS.site, 2.6],
      ['形狀是固定的', 'Its shape is set', COL.white, 4.6]
    ], u);
    C3.stamp(c, L('活性位置準備好', 'Site ready'), STAMP.x, STAMP.y, COLS.site, seg(u, 7.6, 8.2), k, 24, 236);
    C3.title(c, k, L('活性位置準備好', 'The active site is ready'));
    const [o1, o2] = swap(u, 5.0);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('催化劑表面有一個特定形狀的凹槽，叫做活性位置', 'The catalyst surface has a pocket of a set shape: the active site'), COL.yellow);
    C3.caption(c, k * o2, L('活性位置準備好了：只等形狀剛好吻合的分子來', 'The active site is ready, waiting for molecules of exactly the right shape'), COL.yellow);
  }

  /* ───────── 第 2 步：形狀不合：彈開 ───────── */
  /* 一次「撞上去→卡在尖脊→抖→彈開」：回傳原點位置、旋轉、透明度 */
  function reject(u, t, o) {
    const ap = seg(u, o.t0, o.tc), bo = seg(u, o.tc + 0.4, o.tc + 1.8);
    let p, rot;
    if (u < o.tc) { p = bz(o.from, o.q, [SITE.x, SITE.y], Math.pow(ap, 1.6)); rot = lerp(o.rot0, 0, ease(ap)); }
    else if (u < o.tc + 0.4) { p = [SITE.x + shake(u, o.tc, 0.4), SITE.y]; rot = 0; }
    else {
      const e = ease(bo);
      p = bz([SITE.x, SITE.y], o.bq, o.to, e); rot = o.rot1 * e;
      p[0] += 4 * Math.sin(t * 1.7 + o.seed) * e; p[1] += 5 * Math.sin(t * 2.1 + o.seed) * e;  /* 彈開後在附近晃 */
    }
    const al = ease(seg(u, o.t0, o.t0 + 0.4)) * (1 - 0.3 * ease(seg(u, o.tc + 1.4, o.tc + 2.0)));
    return { p, rot, al };
  }
  const RX = { t0: 0.6, tc: 2.4, from: [130, 180], q: [250, 110], rot0: -0.5, bq: [300, 170], to: [150, 250], rot1: -0.35, seed: 1 };
  const RY = { t0: 4.6, tc: 6.4, from: [230, 120], q: [380, 130], rot0: 0.4, bq: [330, 160], to: [270, 186], rot1: 0.6, seed: 4 };
  function step2(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    drawBlock(c, 1, t);
    const hit = Math.max(Math.sin(Math.PI * seg(u, RX.tc, RX.tc + 0.8)), Math.sin(Math.PI * seg(u, RY.tc, RY.tc + 0.8)));
    siteGlow(c, 1, t, { col: C3.mixHex(COLS.site, '#ff6a5a', hit), pulse: 0.3 });
    siteScan(c, 1 - hit, t);
    siteLabels(c, 1);
    [['X', RX], ['Y', RY]].forEach(([kd, R]) => {
      const m = reject(u, t, R);
      drawMol(c, m.al, kd, m.p[0], m.p[1], { rot: m.rot });
      C3.withA(c, 1, () => C3.flash(c, SITE.x, SITE.y - 4, Math.sin(Math.PI * seg(u, R.tc, R.tc + 0.5)), '#ff6a5a', 26));
      const ck = seg(u, R.tc + 0.3, R.tc + 0.7) * (1 - seg(u, R.tc + 2.4, R.tc + 2.8));
      C3.cross(c, SITE.x, SITE.y - 60, 22, ck);
    });
    status(c, ease(seg(u, RX.tc + 0.4, RX.tc + 0.9)) * (0.8 + 0.2 * Math.sin(t * 3)), L('形狀不符，拒絕反應', 'No fit: rejected'), '#ff6a5a');
    noteCard(c, 1, [
      ['方形分子 X', 'Square X', COLS.other, 0.8],
      ['卡不進 → 彈開', 'No fit → bounces', '#ff6a5a', RX.tc + 0.5],
      ['圓形分子 Y', 'Round Y', COLS.other, RY.t0 + 0.2],
      ['一樣被拒絕', 'Rejected too', '#ff6a5a', RY.tc + 0.5]
    ], u);
    C3.stamp(c, L('形狀不合 → 彈開', 'No fit → bounce'), STAMP.x, STAMP.y, '#ff6a5a', seg(u, 8.8, 9.4), k, 24, 236);
    C3.title(c, k, L('形狀不合：彈開', 'Wrong shape: bounces off'));
    const [o1, o2] = swap(u, 4.6);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('方形分子 X 撞上活性位置，形狀不合、卡不進去，只好彈開', 'Square X hits the site, but its shape is wrong: it can’t get in and bounces off'), COL.yellow);
    C3.caption(c, k * o2, L('圓形分子 Y 也一樣：形狀不符，催化劑拒絕它，不發生反應', 'Round Y too: wrong shape, so the catalyst rejects it and nothing reacts'), COL.yellow);
  }

  /* ───────── 第 3 步：形狀吻合：結合 ───────── */
  /* 一顆鑰匙分子：飛到凹槽上方、轉正、往下插進去 */
  function keyMol(u, t, o) {
    const fl = seg(u, o.t0, o.t1), sk = ease(seg(u, o.t2, o.t3));
    let p;
    if (u < o.t1) p = bz(o.from, o.q, HOVER, ease(fl));
    else p = [HOVER[0], lerp(HOVER[1], SITE.y, sk)];
    const bob = (1 - sk) * Math.sin(t * 3 + o.seed) * 4 * seg(u, o.t1 - 0.3, o.t1);
    const jig = u > o.t3 ? 0.8 * Math.sin(t * 5 + o.seed) : 0;
    return { x: p[0], y: p[1] + bob + jig, rot: o.rot0 * (1 - ease(seg(u, o.t0 + 0.4, o.t1 + 0.2))), al: ease(seg(u, o.t0, o.t0 + 0.4)), done: u >= o.t3 };
  }
  const KA = { t0: 0.8, t1: 2.2, t2: 2.5, t3: 3.2, from: START_A, q: [250, 130], rot0: -0.7, seed: 0.5 };
  const KB = { t0: 3.6, t1: 5.0, t2: 5.3, t3: 6.0, from: START_B, q: [500, 130], rot0: 0.6, seed: 2.2 };
  function step3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    drawBlock(c, 1, t);
    const full = ease(seg(u, 6.2, 6.8));
    const aIn = ease(seg(u, KA.t3, KA.t3 + 0.3)), bIn = ease(seg(u, KB.t3, KB.t3 + 0.3));
    siteGlow(c, (1 - aIn * 0.7) * (1 - full), t, { pulse: 0.35 });
    siteScan(c, 1 - aIn, t);
    /* 第 2 步彈開的 X、Y 往左飄走 */
    const fo = 1 - ease(seg(u, 0, 0.9));
    if (fo > 0.02) {
      drawMol(c, 0.7 * fo, 'X', RX.to[0] - 80 * (1 - fo), RX.to[1], { rot: RX.rot1 });
      drawMol(c, 0.7 * fo, 'Y', RY.to[0] - 80 * (1 - fo), RY.to[1], { rot: RY.rot1 });
    }
    const A = keyMol(u, t, KA), Bm = keyMol(u, t, KB);
    drawMol(c, A.al, 'A', A.x, A.y, { rot: A.rot, glow: A.done ? 0.3 + 0.7 * full : 0, glowCol: COLS.site });
    drawMol(c, Bm.al, 'B', Bm.x, Bm.y, { rot: Bm.rot, glow: Bm.done ? 0.3 + 0.7 * full : 0, glowCol: COLS.site });
    /* 插好後該凹槽發光（畫在分子上面的外框光） */
    siteGlow(c, aIn * (1 - full), t, { part: 'A', pulse: 0.2 });
    siteGlow(c, bIn * (1 - full), t, { part: 'B', pulse: 0.2 });
    siteGlow(c, full, t, { pulse: 0.4 });
    C3.withA(c, 1, () => {
      C3.flash(c, SITE.x - 35, SITE.y + 30, Math.sin(Math.PI * seg(u, KA.t3 - 0.1, KA.t3 + 0.5)), COLS.site, 30);
      C3.flash(c, SITE.x + 35, SITE.y + 20, Math.sin(Math.PI * seg(u, KB.t3 - 0.1, KB.t3 + 0.5)), COLS.site, 30);
    });
    siteLabels(c, 1);
    status(c, full * (0.85 + 0.15 * Math.sin(t * 3)), L('吻合，卡好了', 'A perfect fit'), COLS.site);
    noteCard(c, 1, [
      ['三角形 A', 'Triangle A', COLS.react, 0.8],
      ['半圓形 B', 'Half-round B', COLS.react, 3.6],
      ['依序卡進去', 'Slot in, one by one', COL.white, 5.3],
      ['剛好填滿凹槽', 'Fill it exactly', COLS.site, 6.4]
    ], u);
    C3.stamp(c, L('形狀吻合 → 結合', 'Right shape → in'), STAMP.x, STAMP.y, COLS.site, seg(u, 8.4, 9.0), k, 24, 236);
    C3.title(c, k, L('形狀吻合：結合', 'Right shape: fits'));
    const [o1, o2] = swap(u, 4.0);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('三角形 A 先卡進左邊的尖凹槽，就像鑰匙插進鎖孔', 'Triangle A slots into the pointed left pocket, like a key into a lock'), COL.yellow);
    C3.caption(c, k * o2, L('半圓形 B 再卡進右邊的圓凹槽：A、B 合起來剛好填滿活性位置', 'Half-round B fills the round right pocket: together A and B fill the site exactly'), COL.yellow);
  }

  /* ───────── 第 4 步：反應完成、催化劑復原 ───────── */
  const PER = 5.0, CYC0 = 2.6;                              /* 每 5 秒一組；u＝0 時第一組已卡好（τ＝2.6） */
  const C4 = { aIn: [0, 1.2, 1.2, 1.7], bIn: [0.8, 2.0, 2.0, 2.5], bond: [2.6, 3.2], leave: [3.3, 4.7] };
  const LEAVE_TO = [200, 140];
  function cycle(c, tau, t, idx) {
    if (tau < 0 || tau > PER) return;
    if (tau < C4.bond[0]) {
      const A = keyMol(tau, t, { t0: C4.aIn[0], t1: C4.aIn[1], t2: C4.aIn[2], t3: C4.aIn[3], from: START_A, q: [250, 130], rot0: -0.7, seed: idx });
      const Bm = keyMol(tau, t, { t0: C4.bIn[0], t1: C4.bIn[1], t2: C4.bIn[2], t3: C4.bIn[3], from: START_B, q: [500, 130], rot0: 0.6, seed: idx + 2 });
      drawMol(c, A.al, 'A', A.x, A.y, { rot: A.rot });
      drawMol(c, Bm.al, 'B', Bm.x, Bm.y, { rot: Bm.rot });
      C3.withA(c, 1, () => {
        C3.flash(c, SITE.x - 35, SITE.y + 30, Math.sin(Math.PI * seg(tau, C4.aIn[3] - 0.1, C4.aIn[3] + 0.4)), COLS.site, 26);
        C3.flash(c, SITE.x + 35, SITE.y + 20, Math.sin(Math.PI * seg(tau, C4.bIn[3] - 0.1, C4.bIn[3] + 0.4)), COLS.site, 26);
      });
      return;
    }
    const bk = seg(tau, C4.bond[0], C4.bond[1]), lv = seg(tau, C4.leave[0], C4.leave[1]);
    let x = SITE.x, y = SITE.y, rot = 0;
    if (lv > 0) {
      const lift = ease(seg(lv, 0, 0.3)), go = ease(seg(lv, 0.25, 1));
      y = SITE.y - 70 * lift; const p = bz([SITE.x, SITE.y - 70], [330, 170], LEAVE_TO, go);
      if (go > 0) { x = p[0]; y = p[1]; }
      rot = -0.4 * go;
    } else { x += 0.8 * Math.sin(t * 9); }
    const al = 1 - ease(seg(lv, 0.7, 1));
    drawAB(c, al, x, y, { k: ease(bk), rot, flash: Math.sin(Math.PI * bk) });
    if (bk > 0 && bk < 1) C3.withA(c, 1, () => C3.flash(c, SITE.x, SITE.y - 30, Math.sin(Math.PI * bk), COLS.prod, 34));
  }
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k;
    C3.backdrop(c, {});
    drawBlock(c, 1, t);
    const taus = [0, 1, 2].map(i => u + CYC0 - i * PER);
    /* 凹槽是否空著：τ 在 [離開開始+0.2, 下一組 A 插好] 之間＝空 → 發光（復原） */
    let empty = 0;
    taus.forEach(tau => {
      const e1 = ease(seg(tau, C4.leave[0] + 0.1, C4.leave[0] + 0.6));
      if (tau >= C4.leave[0] && tau <= PER) empty = Math.max(empty, e1);
      if (tau >= 0 && tau < C4.aIn[3] + 0.2) empty = Math.max(empty, 1 - ease(seg(tau, C4.aIn[3], C4.aIn[3] + 0.2)) * 0.7);
    });
    siteGlow(c, 0.3 + 0.7 * empty, t, { pulse: 0.35 });
    siteScan(c, empty, t);
    taus.forEach((tau, i) => cycle(c, tau, t, i));
    siteLabels(c, 1);
    /* 狀態字籤（固定位置，隨週期換字） */
    const phs = ((u + CYC0) % PER + PER) % PER;
    const inWin = (a, b) => ease(seg(phs, a, a + 0.3)) * (1 - ease(seg(phs, b - 0.3, b)));
    status(c, inWin(2.5, 3.9), 'A＋B → AB', COLS.prod);
    status(c, Math.max(inWin(3.9, PER + 0.001), phs < 0.6 && u > 1 ? 1 - ease(seg(phs, 0.3, 0.6)) : 0), L('活性位置恢復原狀', 'Site restored'), COLS.site);
    status(c, inWin(0.6, 2.5), L('再接下一組', 'Next pair'), COL.white);
    const made = taus.filter(tau => tau >= C4.leave[0]).length;
    const flm = taus.reduce((m, tau) => Math.max(m, 1 - Math.min(1, Math.abs(tau - C4.leave[0] - 0.3) / 0.5)), 0);
    noteCard(c, 1, [
      ['A、B 結合成 AB', 'A + B → AB', COLS.prod, 0.2],
      ['生成物 AB 離開', 'AB leaves', COLS.prod, 0.9],
      ['凹槽恢復原狀', 'Pocket restored', COLS.site, 1.8],
      ['再接下一組', 'Ready for more', COL.white, 3.0]
    ], u);
    C3.counter(c, CARD.x, 372, CARD.w, L('生成物 AB', 'Product AB'), made, COLS.prod, { flash: flm, size: 26 });
    C3.counter(c, CARD.x, 436, CARD.w, L('催化劑', 'Catalyst'), L('沒變', 'same'), COLS.site, { size: 24, flash: 0.25 + 0.25 * Math.sin(t * 2.4) });
    C3.stamp(c, L('催化劑復原', 'Catalyst restored'), STAMP.x, STAMP.y, COLS.site, seg(u, 2.0, 2.6), k, 24, 236);
    C3.title(c, k, L('反應完成、催化劑復原', 'Reaction done, catalyst restored'));
    const [o1, o2] = swap(u, 4.6);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('A 與 B 在活性位置上結合成生成物 AB，然後離開', 'On the active site A and B join into the product AB, which then leaves'), COL.yellow);
    C3.caption(c, k * o2, L('凹槽恢復原狀，催化劑沒有被用掉，可以一再接下一組分子', 'The pocket is restored: the catalyst is not used up and takes pair after pair'), COL.yellow);
  }

  W5.register('lock', {
    canvas: 'cvs-lock',
    steps: STEPS,
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });

  /* ══════════════ 匯出（給資優子頁 steps 沿用） ══════════════ */
  window.C2Lock = {
    LAYOUT: { BLOCK, SITE, NOTCH, STATUS, CARD, STAMP, LBL_CAT, LBL_SITE, START_A, START_B, HOVER },
    COLS, CENTER,
    notchPath: (c, x, y) => notchPath(c, x, y), notchPoint,
    drawBlock, siteGlow, siteScan, siteLabels, drawMol, drawAB, bz
  };
})();
