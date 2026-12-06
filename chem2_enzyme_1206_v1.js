/* ==================================================================
   chem2_enzyme_1206_v1.js ｜ 生物體內的催化劑：酵素（tab5 子頁 enzyme，cvs-enzyme，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3：backdrop、title、caption、stamp、panel、T、P、bottle、drop、dripY、
         loupe、counter、meterBar、atom、bond、flash）、
         chem2_mno2_1206_v1.js（window.C2Mno2：bubble 氧氣泡、foam 泡沫 —— 與「雙氧水＋二氧化錳」同一套白色氣泡畫法）、
         chem2_lock_1206_v1.js（window.C2Lock：COLS 顏色、bz 曲線；酵素的凹槽照 C2Lock 活性位置的畫法：灰色塊＋暗色凹槽＋綠色發光輪廓＋沿邊緣掃的亮點）。
         頁面上這兩支都在本檔之前載入；萬一沒有，本檔用同樣的畫法自備（只是退路，畫面相同）。
   不畫手：棉花棒自己移動（同課其他器材的作法）。手臂皮膚與傷口為平面示意（皮膚色塊、擦傷的紅色區），不寫實。
   版面（四步固定，不跳位）：
     標題 y＝58、字幕 y＝504。右上卡「本步重點」(600～936, 92～244)：四行 y 118／150／182／214 依序出現；蓋章 (768, 286)。
     右下讀數區 (600～936, 337～451)：第 1、2 步＝兩列對照（完好的皮膚／傷口）；第 3 步＝「分解的 H₂O₂」計數、「過氧化氫酶：沒變」；
       第 4 步＝兩根「嫩度」量條（沒加／加鳳梨）。
     第 1、2 步左側：雙氧水瓶（C3.bottle，中心 x 96、瓶底 y 262、寬 84、高 132，瓶口 y 130，液面約 y 204）；
       手臂皮膚色塊 (30～580, 300～436)；完好的皮膚中心 (170, 368)、擦傷的傷口中心 (430, 368)；兩區名稱 y 462。
       棉花棒長 150（兩端棉頭），沾藥時接近垂直伸進瓶口、棉頭到液面下；擦皮膚時與水平夾約 57°。
     第 3 步：手臂縮小到左下角（×0.42），放大鏡 C3.loupe 中心 (395, 238)、半徑 150，引線連到傷口；
       鏡內：血液（深紅底＋淡淡的紅血球）、過氧化氫酶（灰色大分子，頂面 y 280，兩個相同的「雙圓凹槽」中心 x 341、449）。
     第 4 步：兩個盤子 (160, 404)、(440, 404)；上方各一個放大鏡（中心 y 205、半徑 104），下方標籤 y 336（放大鏡與盤子之間）、盤名 y 462。
   顏色：反應物藍 #4dd2ff（H₂O₂、蛋白質長鏈）、生成物橘 #ff8040（H₂O、O₂、剪斷的小段）、催化劑（酵素）灰 #b8c4c0、
         活性位置綠 #33cc99（同 C2Lock）、重點黃 #ffe066。原子：O 紅、H 白（C3.atom）。氧氣泡＝白色透明圈（C2Mno2.bubble）。
   四步（steps [11,12,12,12]）：
     1 擦在完好的皮膚 — 棉花棒從上方伸進雙氧水瓶口沾藥（棉頭變濕、抽出時滴回一滴）→ 移到完好的皮膚上來回擦 →
       皮膚只多一層濕亮的液膜（反光慢慢移動），沒有泡泡 → 棉花棒離開；讀數「完好的皮膚：幾乎沒泡」；蓋章「幾乎沒反應」。
     2 擦在傷口：冒白泡 — 換一支乾淨的棉花棒沾雙氧水，輕輕點在擦傷的傷口上兩下 → 傷口立刻冒出大量白色泡泡，
       泡沫堆高、表面氣泡不斷長大破掉、小氣泡往上逸出；標示「白泡＝氧氣 O₂」；讀數「傷口：大量白泡」；蓋章「傷口冒白泡」。
     3 過氧化氫酶分解雙氧水 — 手臂縮到左下角，放大鏡拉近傷口的血液：灰色的過氧化氫酶有兩個凹槽（活性位置，綠光）；
       每 3.4 秒一輪：兩個 H₂O₂ 飛來卡進凹槽 → 原子重新排列成 2 個 H₂O ＋ 1 個 O₂ → 離開，O₂ 外面長出一顆白色氣泡往上浮；
       凹槽恢復原狀再接下一組；卡上列出 2H₂O₂ → 2H₂O ＋ O₂；計數「分解的 H₂O₂」2→4→6、「過氧化氫酶：沒變」。蓋章「酵素＝生物的催化劑」。
     4 鳳梨蛋白酶嫩肉 — 兩盤牛肉片，右盤放上鳳梨塊（鳳梨汁滲開）；兩個放大鏡看肉裡的蛋白質長鏈：
       右邊兩個蛋白酶（小灰分子，凹槽發綠光）沿著長鏈移動，把鏈一段段剪斷（閃光、斷開、小段變橘色、散開），共剪 7 刀；
       左邊「沒加」的長鏈只是輕輕擺動、一條也沒斷；量條「嫩度：加鳳梨」一路上升，「嫩度：沒加」不動。蓋章「蛋白酶嫩肉」。
   【示意／簡化（黃區）】
     ① 皮膚、傷口、牛肉、鳳梨都是平面示意插畫；手臂只畫一塊皮膚色塊，傷口畫成淡紅擦傷區＋幾點小血點，不按真實比例、不寫實。
     ② 雙氧水濃度 3%（市售消毒用）；棉花棒長 150 px、瓶子大小為示意；沾藥時棉頭伸到液面下（真實也可把雙氧水倒在棉花棒上）。
        第 2 步換一支乾淨的棉花棒，是衛生上的作法，不影響結果。
     ③ 「完好的皮膚幾乎沒反應」：皮膚表面角質層讓雙氧水碰不到細胞裡的過氧化氫酶，動畫畫成完全沒有泡泡；真實可能偶爾有極少氣泡。
     ④ 傷口泡沫的多寡、高度（約 2～4 秒升到最高後維持）與泡泡大小都是示意，真實與傷口大小、出血量有關。
     ⑤ 分子圖：H₂O₂ 畫成平面的 H–O–O–H（兩個 H 都朝上，好讓兩個 O 剛好坐進「雙圓凹槽」），真實分子是立體、扭轉的；
        原子大小、鍵長、H₂O 的鍵角都是示意。
     ⑥ 過氧化氫酶畫成一個灰色大分子、上面「兩個相同的凹槽同時抓兩個 H₂O₂、一起反應成 2H₂O ＋ O₂」，是為了對應反應式；
        真實的過氧化氫酶（含鐵的血基質）是分兩步、一次處理一個 H₂O₂，而且每個酵素有多個活性位置，形狀也是立體的。
        凹槽「鎖與鑰匙」只是比喻（同 tab2 的鎖與鑰匙）。
     ⑦ 原子重新排列的路徑（H 先移位、兩個中間的 O 再結合成 O₂）是手排的動畫，不代表真實反應機制；O₂ 外面長出一顆氣泡
        表示「很多 O₂ 聚成看得見的氧氣泡」，真實一顆氣泡含有非常多個 O₂ 分子。
     ⑧ 時間全部壓縮：每 3.4 秒分解 2 個 H₂O₂ 只是示意；真實的過氧化氫酶每秒可分解數百萬個 H₂O₂，是已知最快的酵素之一。
        計數 2→4→6 只數本畫面看到的。
     ⑨ 鳳梨蛋白酶（鳳梨酵素）把蛋白質長鏈「剪斷」＝水解；長鏈畫成 11 顆珠子的鏈（每條 3 刀以內），不是真實的胺基酸數目，
        也不畫水分子參與水解。牛肉裡的蛋白質實際是纖維狀、成千上萬條。蛋白酶畫成小灰分子＋綠色凹槽，大小、移動路徑都是示意。
     ⑩ 對照組「沒加」：長鏈在畫面時間內完全不斷（真實只是極慢）；嫩度量條沒有單位、只表示變嫩的趨勢，醃肉真實需要數十分鐘。
     ⑪ draw 為時間純函式（只看 s.n／s.u／s.t／s.k），紅血球位置、泡泡、皮膚紋理一律用 W5.hash 與 sin，無 Math.random。
   字級：畫布文字全部 22px 以上（字幕 22、標題 24、卡片 22、讀數 22～24、反應式 24、蓋章 24、瓶上標籤 H₂O₂ 22、分子式標籤 22）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const M2 = window.C2Mno2 || null, LK = window.C2Lock || null;
  const STEPS = [11, 12, 12, 12];
  const T0 = [0, 11, 23, 35];
  const ABS = s => T0[s.n - 1] + s.u;
  const bump = k => (k <= 0 || k >= 1) ? 0 : Math.sin(Math.PI * k);
  const bz = LK ? LK.bz : (p0, q, p1, k) => { const m = 1 - k; return [m * m * p0[0] + 2 * m * k * q[0] + k * k * p1[0], m * m * p0[1] + 2 * m * k * q[1] + k * k * p1[1]]; };

  /* ══════════════ 顏色與版面 ══════════════ */
  const LC = LK ? LK.COLS : {};
  const COLS = {
    react: LC.react || '#4dd2ff', prod: LC.prod || '#ff8040', cat: LC.cat || '#b8c4c0', catEdge: LC.catEdge || '#5f6d68',
    site: LC.site || '#33cc99', eq: '#ffe066', dim: '#a3b8b0', white: COL.white,
    skin: '#e9b892', skinTop: '#f3caa6', skinBot: '#d69e78', skinEdge: '#9c6a4c',
    wound: '#d4605a', woundDark: '#b03c3c', blood: '#9c2430', woundLbl: '#f6a39a',
    beef: '#b44a40', beefDark: '#86312c', pine: '#ffd84d', pineDark: '#e0a826', pineEdge: '#9a6f14'
  };
  const CARD = { x: 600, y: 92, w: 336, h: 152 }, STAMP = { x: 768, y: 286 }, ROW_Y = [364, 424];
  const SKIN = { x: 30, y: 300, w: 550, h: 136 }, ZA = { x: 170, y: 368 }, ZB = { x: 430, y: 368 }, LBL_Y = 462;
  const BOT = { x: 96, y: 262, w: 84, h: 132, level: 0.6 };
  const SURF = C3.bottleSurfY(BOT.y, BOT.h, BOT.level);          /* 瓶中液面 ≈ 204 */
  const MOUTH = BOT.y - BOT.h;                                     /* 瓶口 130 */
  const SW_LEN = 150;
  const LP = { x: 395, y: 238, r: 150 };                           /* 第 3 步放大鏡 */
  const SY = 280, PX = [341, 449], PR = 17, PO = 15;               /* 酵素頂面、凹槽中心、凹槽圓半徑、兩圓心距中心 */
  const SHRINK = { sc: 0.42, x: 24, y: 398 };                      /* 第 3 步手臂縮到左下角 */
  const PLATE = [160, 440], PLATE_Y = 404, LP4 = { y: 205, r: 104 };

  /* ══════════════ 氣泡、泡沫（沿用 C2Mno2） ══════════════ */
  function bubble(c, x, y, r, o) {
    if (M2) return M2.bubble(c, x, y, r, o);
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02 || r < 0.5) return;
    c.save(); c.globalAlpha *= a;
    c.fillStyle = 'rgba(232,246,255,0.16)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(232,246,255,0.9)'; c.lineWidth = Math.max(1, r * 0.24); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.38, Math.max(0.7, r * 0.25), 0, TAU); c.fill();
    c.restore();
  }

  /* ══════════════ 棉花棒（不畫手） ══════════════ */
  function bud(c, x, y, ang, col, wet) {
    c.save(); c.translate(x, y); c.rotate(ang);
    c.fillStyle = 'rgba(11,26,21,0.8)'; c.beginPath(); c.ellipse(0, 0, 15, 9, 0, 0, TAU); c.fill();
    c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 13.4, 7.6, 0, 0, TAU); c.fill();
    for (let i = 0; i < 12; i++) {           /* 棉絮毛邊 */
      const an = i * TAU / 12 + 0.2;
      c.beginPath(); c.arc(Math.cos(an) * 12.2, Math.sin(an) * 6.6, 2.3, 0, TAU); c.fill();
    }
    c.fillStyle = 'rgba(160,150,135,0.35)';
    for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-6 + i * 4, 2 - (i % 2) * 3, 1.1, 0, TAU); c.fill(); }
    if (wet > 0.02) { c.fillStyle = 'rgba(255,255,255,' + (0.75 * wet).toFixed(2) + ')'; c.beginPath(); c.ellipse(-2, -3.4, 6, 1.6, 0, 0, TAU); c.fill(); }
    c.restore();
  }
  function swab(c, tx, ty, ang, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const dx = Math.cos(ang), dy = Math.sin(ang), wet = clamp01(o.wet || 0), pink = clamp01(o.pink || 0);
    c.save(); c.globalAlpha *= Math.min(1, a); c.lineCap = 'round';
    const x0 = tx + dx * 14, y0 = ty + dy * 14, x1 = tx + dx * (SW_LEN - 14), y1 = ty + dy * (SW_LEN - 14);
    c.strokeStyle = 'rgba(11,26,21,0.8)'; c.lineWidth = 7.4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = '#ece6d6'; c.lineWidth = 4.4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x0 - dy, y0 + dx); c.lineTo(x1 - dy, y1 + dx); c.stroke();
    let col = C3.mixHex('#fbfaf4', '#cfe6f2', wet * 0.75);
    col = C3.mixHex(col, '#f0b4ae', pink * 0.7);
    bud(c, tx + dx * 9, ty + dy * 9, ang, col, wet);
    bud(c, tx + dx * (SW_LEN - 9), ty + dy * (SW_LEN - 9), ang, '#fbfaf4', 0);
    c.restore();
  }
  /* 關鍵格內插：KF＝[[u, x, y, ang], …] */
  function pose(u, KF) {
    if (u <= KF[0][0]) return KF[0].slice(1);
    for (let i = 1; i < KF.length; i++) {
      if (u <= KF[i][0]) {
        const A = KF[i - 1], B = KF[i], e = ease((u - A[0]) / (B[0] - A[0] || 1));
        return [lerp(A[1], B[1], e), lerp(A[2], B[2], e), lerp(A[3], B[3], e)];
      }
    }
    return KF[KF.length - 1].slice(1);
  }
  /* 第 1 步：沾藥 → 擦完好的皮膚 → 離開 */
  const KF1 = [[0.5, 250, -40, -1.15], [1.8, 96, 96, -1.45], [2.5, 96, 214, -1.45], [2.9, 96, 214, -1.45], [3.6, 96, 92, -1.45],
               [4.2, 200, 150, -1.2], [5.0, 170, 360, -1.0], [8.2, 170, 360, -1.0], [9.4, 330, -70, -1.0]];
  /* 第 2 步：新棉花棒沾藥 → 點傷口兩下 → 離開 */
  const KF2 = [[0.3, 300, -60, -1.15], [1.4, 96, 96, -1.45], [2.0, 96, 214, -1.45], [2.4, 96, 214, -1.45], [3.0, 96, 92, -1.45],
               [3.6, 220, 150, -1.15], [4.4, 430, 340, -1.0], [5.4, 430, 340, -1.0], [6.6, 340, -70, -1.0]];
  const T_R2 = 4.62;                                      /* 第 2 步棉頭第一次碰到傷口（u） */
  const T_FOAM = T0[1] + T_R2;                            /* 絕對秒 */

  function swabStep(c, s, which) {
    const u = s.u;
    if (which === 1) {
      const p = pose(u, KF1), env = seg(u, 5.0, 5.3) * (1 - seg(u, 7.9, 8.2));
      const x = p[0] + 26 * Math.sin((u - 5.0) * TAU * 0.95) * env, y = p[1] + 2 * Math.sin((u - 5.0) * TAU * 1.9) * env;
      return { x, y, ang: p[2], a: ease(seg(u, 0.5, 0.9)) * (1 - ease(seg(u, 9.0, 9.4))), wet: ease(seg(u, 2.4, 2.7)) * (1 - 0.25 * seg(u, 5.0, 8.0)), pink: 0, dip: u > 1.7 && u < 3.7, dripK: seg(u, 3.65, 4.05) };
    }
    const p = pose(u, KF2), dab = 22 * Math.max(bump(seg(u, 4.4, 4.9)), bump(seg(u, 4.9, 5.4)));
    return { x: p[0], y: p[1] + dab, ang: p[2], a: ease(seg(u, 0.3, 0.7)) * (1 - ease(seg(u, 6.2, 6.6))), wet: ease(seg(u, 1.9, 2.2)), pink: 0.8 * ease(seg(u, T_R2, T_R2 + 0.3)), dip: u > 1.3 && u < 3.1, dripK: seg(u, 3.05, 3.45) };
  }

  /* ══════════════ 手臂皮膚、傷口、濕亮液膜、泡沫 ══════════════ */
  function skin(c, a) {
    if (a <= 0.02) return;
    C3.withA(c, a, () => {
      c.fillStyle = 'rgba(5,14,11,0.45)'; W5.rr(c, SKIN.x + 6, SKIN.y + 9, SKIN.w, SKIN.h, 28); c.fill();
      const g = c.createLinearGradient(0, SKIN.y, 0, SKIN.y + SKIN.h);
      g.addColorStop(0, COLS.skinTop); g.addColorStop(0.55, COLS.skin); g.addColorStop(1, COLS.skinBot);
      c.fillStyle = g; W5.rr(c, SKIN.x, SKIN.y, SKIN.w, SKIN.h, 28); c.fill();
      c.save(); W5.rr(c, SKIN.x, SKIN.y, SKIN.w, SKIN.h, 28); c.clip();
      /* 毛孔、汗毛、淡淡的皮紋 */
      for (let i = 0; i < 70; i++) {
        const x = SKIN.x + 16 + hash(i * 3.7 + 1) * (SKIN.w - 32), y = SKIN.y + 12 + hash(i * 5.3 + 2) * (SKIN.h - 24);
        c.fillStyle = 'rgba(150,95,70,0.35)'; c.beginPath(); c.arc(x, y, 1.2, 0, TAU); c.fill();
        if (i % 3 === 0) { c.strokeStyle = 'rgba(120,80,60,0.28)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 4, y - 2, x + 8, y - 1); c.stroke(); }
      }
      c.strokeStyle = 'rgba(160,105,80,0.25)'; c.lineWidth = 1.4;
      [[SKIN.y + 36, 0.4], [SKIN.y + 104, 1.3]].forEach(([yy, ph]) => {
        c.beginPath(); for (let x = SKIN.x; x <= SKIN.x + SKIN.w; x += 10) c.lineTo(x, yy + 3 * Math.sin(x * 0.02 + ph)); c.stroke();
      });
      c.fillStyle = 'rgba(255,240,225,0.22)'; W5.rr(c, SKIN.x + 20, SKIN.y + 8, SKIN.w - 40, 10, 5); c.fill();
      c.restore();
      c.strokeStyle = COLS.skinEdge; c.lineWidth = 2.2; W5.rr(c, SKIN.x, SKIN.y, SKIN.w, SKIN.h, 28); c.stroke();
    });
  }
  function wound(c, a) {
    if (a <= 0.02) return;
    const cx = ZB.x, cy = ZB.y;
    C3.withA(c, a, () => {
      c.fillStyle = 'rgba(226,120,108,0.32)'; c.beginPath(); c.ellipse(cx, cy, 82, 38, -0.05, 0, TAU); c.fill();
      c.beginPath();
      for (let i = 0; i <= 20; i++) {
        const an = i / 20 * TAU, f = 0.84 + 0.26 * hash((i % 20) * 4.1 + 7);
        const x = cx + Math.cos(an) * 64 * f, y = cy + Math.sin(an) * 25 * f - 0.08 * Math.cos(an) * 64;
        i ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.closePath();
      c.fillStyle = COLS.wound; c.fill();
      c.save(); c.clip();
      c.strokeStyle = COLS.woundDark; c.lineWidth = 2; c.lineCap = 'round';
      for (let i = 0; i < 7; i++) {                         /* 擦痕：幾條斜斜的細線 */
        const y = cy - 18 + i * 6, x0 = cx - 60 + hash(i * 2.3) * 24, x1 = cx + 34 + hash(i * 5.1) * 26;
        c.beginPath(); c.moveTo(x0, y + 3); c.lineTo(x1, y - 4); c.stroke();
      }
      c.restore();
      for (let i = 0; i < 6; i++) {                         /* 少許小血點 */
        const x = cx - 40 + hash(i * 6.7 + 3) * 80, y = cy - 12 + hash(i * 3.9 + 1) * 22, r = 2.4 + 1.8 * hash(i * 8.1);
        c.fillStyle = COLS.blood; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,220,220,0.55)'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, r * 0.3, 0, TAU); c.fill();
      }
    });
  }
  /* 完好皮膚上的濕亮液膜（g 0..1 擴大），反光慢慢左右移動 */
  function wetFilm(c, g, t) {
    if (g <= 0.02) return;
    const rx = 70 * g, ry = 27 * g;
    c.save();
    c.fillStyle = 'rgba(214,238,250,0.30)'; c.beginPath(); c.ellipse(ZA.x, ZA.y, rx, ry, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(236,250,255,0.55)'; c.lineWidth = 1.4; c.stroke();
    c.beginPath(); c.ellipse(ZA.x, ZA.y, rx, ry, 0, 0, TAU); c.clip();
    const hx = ZA.x + 44 * Math.sin(t * 0.9) * g;
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(hx, ZA.y - 8 * g, 16 * g, 3 * g, -0.1, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(hx + 26 * g, ZA.y + 6 * g, 8 * g, 2 * g, -0.1, 0, TAU); c.fill();
    c.restore();
  }
  /* 傷口上的白色泡沫（tau＝碰到後秒數）：白色泡沫堆＋C2Mno2.foam 的泡泡紋＋表面氣泡長大破掉＋往上逸出的小氣泡 */
  function woundFoam(c, tau, t) {
    if (tau <= 0) return;
    const cx = ZB.x, base = ZB.y + 8, e = 1 - Math.exp(-tau / 1.3);
    const H = 6 + 58 * e, w = 40 + 40 * e;
    const mound = () => { c.beginPath(); c.ellipse(cx, base, w, H, 0, Math.PI, TAU); c.ellipse(cx, base, w, 12, 0, 0, Math.PI); c.closePath(); };
    c.save();
    mound();
    const g = c.createLinearGradient(0, base - H, 0, base + 12);
    g.addColorStop(0, 'rgba(252,253,251,0.88)'); g.addColorStop(1, 'rgba(222,232,229,0.78)');
    c.fillStyle = g; c.fill();
    c.clip();
    if (M2) M2.foam(c, { x: cx, ri: w, surfY: base + 8 }, base - H, t, { seed: 5, grey: 0.15 });
    c.restore();
    /* 表面氣泡：一顆顆長大後破掉，再在旁邊長新的 */
    const n = Math.round(10 + 22 * e);
    for (let i = 0; i < n; i++) {
      const per = 1.1 + 1.3 * hash(i * 2.9 + 1), ph = hash(i * 4.3 + 2), q = tau / per + ph, gen = Math.floor(q), life = q - gen;
      const th = Math.PI + Math.PI * (0.06 + 0.88 * hash(i * 7.1 + gen * 1.7)), f = 0.62 + 0.38 * hash(i * 3.3 + gen * 2.9);
      const x = cx + Math.cos(th) * w * f, y = base + Math.sin(th) * H * f;
      const r = (3 + 7 * hash(i * 5.9 + gen)) * Math.sin(Math.PI * Math.min(1, life * 1.15));
      if (tau - life * per < 0) continue;
      bubble(c, x, y, r, { a: 0.95 });
    }
    /* 往上逸出的小氣泡 */
    for (let i = 0; i < 9; i++) {
      const per = 1.6 + hash(i * 1.7) * 1.2, q = tau / per + hash(i * 9.3), life = q - Math.floor(q);
      if (tau - life * per < 0) continue;
      const x = cx + (hash(i * 2.1 + Math.floor(q)) * 2 - 1) * w * 0.7 + Math.sin(life * 7 + i) * 3;
      const y = base - H * 0.85 - 46 * life;
      bubble(c, x, y, 2 + 2.2 * hash(i * 4.4), { a: (1 - life) * clamp01(life * 6) * e });
    }
  }
  /* 雙氧水瓶（開著蓋子放旁邊不畫）＋瓶上標籤 */
  function bottle(c, a, t) {
    if (a <= 0.02) return;
    C3.bottle(c, BOT.x, BOT.y, BOT.w, BOT.h, { a, level: BOT.level, t, liq: 'rgba(196,228,245,0.30)', liq2: 'rgba(170,214,238,0.42)' });
    C3.withA(c, a, () => {
      c.fillStyle = 'rgba(241,237,226,0.92)'; W5.rr(c, BOT.x - 34, 226, 68, 30, 5); c.fill();
      c.strokeStyle = 'rgba(120,130,120,0.7)'; c.lineWidth = 1; c.stroke();
    });
    T(c, a, 'H₂O₂', BOT.x, 241, '#1f5f86', 22, 'center', true, 62);
  }
  function drip(c, k) {
    if (k <= 0 || k >= 1) return;
    C3.drop(c, BOT.x, C3.dripY(k, MOUTH - 30, SURF - 3), 3.6, 'rgba(206,236,250,0.9)');
  }

  /* 第 1～3 步共用的左側場景（swab 參數可為 null）；o.tr＝{sc, x, y}（第 3 步縮小） */
  function armScene(c, s, o) {
    o = o || {}; const at = ABS(s), t = at;
    const wetG = s.n === 1 ? ease(seg(s.u, 5.0, 7.6)) : 1;
    const tr = o.tr;
    if (tr) { c.save(); c.translate(tr.x - SKIN.x * tr.sc, tr.y - SKIN.y * tr.sc); c.scale(tr.sc, tr.sc); }
    skin(c, o.a == null ? 1 : o.a);
    wound(c, o.a == null ? 1 : o.a);
    wetFilm(c, wetG, t);
    if (o.sw && !o.sw.dip) { bottle(c, o.bottleA, t); }
    woundFoam(c, at - T_FOAM, t);
    if (o.sw) {
      swab(c, o.sw.x, o.sw.y, o.sw.ang, { a: o.sw.a, wet: o.sw.wet, pink: o.sw.pink });
      if (o.sw.dip) bottle(c, o.bottleA, t);
      drip(c, o.sw.dripK);
    } else if (o.bottleA > 0.02) bottle(c, o.bottleA, t);
    if (tr) c.restore();
  }
  function zoneLabels(c, a) {
    T(c, a, L('完好的皮膚', 'Healthy skin'), ZA.x, LBL_Y, COL.white, 22, 'center', false, 220);
    T(c, a, L('擦傷的傷口', 'Scraped wound'), ZB.x, LBL_Y, COLS.woundLbl, 22, 'center', false, 220);
  }

  /* ══════════════ 卡片、讀數 ══════════════ */
  function noteCard(c, lines, u) {
    C3.panel(c, CARD.x, CARD.y, CARD.w, CARD.h, { bg: 'rgba(11,26,21,0.85)' });
    lines.forEach((ln, i) => {
      const la = ease(seg(u, ln[3], ln[3] + 0.5)), y = CARD.y + 26 + i * 32;
      if (ln[0] === '#eq') eqLine(c, la, CARD.x + 16, y);
      else T(c, la, L(ln[0], ln[1]), CARD.x + 16, y, ln[2], 22, 'left', false, CARD.w - 32);
    });
  }
  function eqLine(c, a, x, y) {
    if (a <= 0.02) return;
    const parts = [['2H₂O₂', COLS.react], [' → ', COL.white], ['2H₂O + O₂', COLS.prod]];
    let xx = x; parts.forEach(p => { xx += T(c, a, p[0], xx, y, p[1], 24, 'left', true); });
  }
  const swap = (u, a) => [1 - ease(seg(u, a - 0.3, a)), ease(seg(u, a, a + 0.3))];
  function rows12(c, s, t) {
    const u = s.u;
    const a1 = s.n === 1 ? ease(seg(u, 6.6, 7.1)) : 1;
    C3.counter(c, CARD.x, ROW_Y[0], CARD.w, L('完好的皮膚', 'Healthy skin'), L('幾乎沒泡', 'hardly any'), COL.white,
      { a: a1, size: 24, flash: s.n === 1 ? bump(seg(u, 6.6, 7.6)) : 0 });
    if (s.n === 1) return;
    const a2 = ease(seg(u, 0.3, 0.8)), got = u > 5.2;
    const fl = got ? Math.max(bump(seg(u, 5.2, 6.2)), 0.25 + 0.25 * Math.sin(t * 3)) : 0;
    C3.counter(c, CARD.x, ROW_Y[1], CARD.w, L('擦傷的傷口', 'Wound'), got ? L('大量白泡', 'lots of foam') : '？', got ? COLS.site : COLS.dim,
      { a: a2, size: 24, flash: fl });
  }

  /* ══════════════ 第 3 步：酵素（過氧化氫酶）與 H₂O₂ ══════════════ */
  const PA0 = Math.atan2(Math.sqrt(PR * PR - PO * PO), PO);
  function pocketPath(c, px, py, cont) {
    if (cont) c.lineTo(px - PO - PR, py); else c.moveTo(px - PO - PR, py);
    c.arc(px - PO, py, PR, Math.PI, PA0, true);
    c.arc(px + PO, py, PR, Math.PI - PA0, 0, true);
  }
  function pocketPoint(px, py, f) {
    f = clamp01(f);
    if (f < 0.5) { const an = lerp(Math.PI, PA0, f * 2); return [px - PO + Math.cos(an) * PR, py + Math.sin(an) * PR]; }
    const an = lerp(Math.PI - PA0, 0, (f - 0.5) * 2); return [px + PO + Math.cos(an) * PR, py + Math.sin(an) * PR];
  }
  function enzymePath(c, cx) {
    const x0 = cx - 128, x1 = cx + 128;
    c.beginPath();
    c.moveTo(x0, SY + 30); c.quadraticCurveTo(x0, SY, x0 + 28, SY);
    pocketPath(c, PX[0], SY, true);
    pocketPath(c, PX[1], SY, true);
    c.lineTo(x1 - 28, SY); c.quadraticCurveTo(x1, SY, x1, SY + 30);
    c.bezierCurveTo(x1 + 22, SY + 70, x1 - 4, SY + 110, x1 + 10, SY + 150);
    c.lineTo(x0 - 10, SY + 150);
    c.bezierCurveTo(x0 + 4, SY + 110, x0 - 22, SY + 70, x0, SY + 30);
    c.closePath();
  }
  /* 大分子酵素：灰色塊＋表面一排小圓＋雜點＋凹槽暗底（照 C2Lock.drawBlock 的畫法） */
  function enzyme(c, a, t) {
    if (a <= 0.02) return;
    const cx = LP.x;
    C3.withA(c, a, () => {
      enzymePath(c, cx);
      const g = c.createLinearGradient(0, SY, 0, SY + 150);
      g.addColorStop(0, '#c9d3cf'); g.addColorStop(0.35, COLS.cat); g.addColorStop(1, '#7f8d88');
      c.fillStyle = g; c.fill();
      c.save(); c.clip();
      for (let i = 0; i < 30; i++) {
        const px = cx - 120 + hash(i * 3.3 + 5) * 240, py = SY + 40 + hash(i * 7.1 + 2) * 110, rr = 2.5 + hash(i * 1.9 + 9) * 4;
        c.fillStyle = i % 3 ? 'rgba(95,109,104,0.35)' : 'rgba(246,243,234,0.22)'; c.beginPath(); c.arc(px, py, rr, 0, TAU); c.fill();
      }
      [cx - 112, cx - 92, cx + 92, cx + 112, cx - 2, cx + 2].forEach((xx, i) => {
        if (i >= 4) return;
        const ph = Math.sin(t * 1.4 + xx * 0.05), ag = c.createRadialGradient(xx - 3, SY + 9, 1, xx, SY + 12, 9);
        ag.addColorStop(0, '#eef2f0'); ag.addColorStop(1, '#8e9b96');
        c.fillStyle = ag; c.beginPath(); c.arc(xx, SY + 12 + ph * 0.6, 8, 0, TAU); c.fill();
      });
      c.restore();
      enzymePath(c, cx); c.lineWidth = 3; c.strokeStyle = COLS.catEdge; c.stroke();
      PX.forEach(px => {
        c.beginPath(); pocketPath(c, px, SY, false); c.closePath();
        const dg = c.createLinearGradient(0, SY, 0, SY + PR + 4);
        dg.addColorStop(0, 'rgba(11,26,21,0.55)'); dg.addColorStop(1, 'rgba(11,26,21,0.9)');
        c.fillStyle = dg; c.fill();
      });
    });
  }
  function pocketGlow(c, a, t, px, col) {
    if (a <= 0.02) return;
    const pu = 1 - 0.3 * (0.5 + 0.5 * Math.sin(t * 4)), cl = col || COLS.site;
    C3.withA(c, a * pu, () => {
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
      W5.glow(c, px, SY + 10, 58, cl, 0.28);
      c.beginPath(); pocketPath(c, px, SY, false); c.strokeStyle = W5.rgba(cl, 0.35); c.lineWidth = 13; c.stroke();
      c.beginPath(); pocketPath(c, px, SY, false); c.strokeStyle = cl; c.lineWidth = 3.6; c.stroke();
      c.restore();
    });
  }
  function pocketScan(c, a, t, px, ph) {
    if (a <= 0.02) return;
    const q = (t * 0.5 + ph) % 2, f = q < 1 ? q : 2 - q, p = pocketPoint(px, SY, ease(f));
    C3.withA(c, a, () => { W5.glow(c, p[0], p[1], 16, COL.white, 0.9); W5.glow(c, p[0], p[1], 32, COLS.site, 0.4); });
  }
  /* H₂O₂ 原子（相對分子中心）：Oa、Ob、Ha、Hb */
  const H2O2 = [[-15, 0], [15, 0], [-37, -15], [37, -15]];
  const rotP = (cx, cy, p, r) => [cx + p[0] * Math.cos(r) - p[1] * Math.sin(r), cy + p[0] * Math.sin(r) + p[1] * Math.cos(r)];
  const CY = { in1: 1.2, rH: [1.7, 1.95], rO: [1.95, 2.25], lv: [2.25, 3.3], end: 3.4 };
  const PER3 = 3.4, C3_0 = 2.8;
  const IN = [
    { from: [292, 112], q: [250, 200], rot0: -0.7, seed: 0.4 },
    { from: [500, 104], q: [540, 190], rot0: 0.6, seed: 2.1 }
  ];
  /* 一輪：回傳這一輪的原子、鍵、標籤 */
  function cycle3(c, tau, t, j, labA) {
    if (tau < 0 || tau > CY.end) return;
    const fade = ease(seg(tau, 0, 0.3)) * (1 - ease(seg(tau, 2.9, 3.35)));
    let atoms;   /* [x, y, el] ×8：m1 Oa Ob Ha Hb, m2 Oa Ob Ha Hb */
    const cen = [];
    if (tau < CY.rH[0]) {
      [0, 1].forEach(m => {
        const I = IN[m], k = ease(seg(tau, 0, CY.in1)), to = [PX[m], SY];
        const p = bz(I.from, I.q, to, k);
        const wob = (1 - k) * 5, jig = tau > CY.in1 ? 0.8 * Math.sin(t * 9 + m) : 0;
        const x = p[0] + Math.sin(t * 3 + I.seed + j) * wob + jig, y = p[1] + Math.cos(t * 2.6 + I.seed) * wob;
        cen.push([x, y, I.rot0 * (1 - ease(seg(tau, 0.2, CY.in1)))]);
      });
      atoms = [];
      cen.forEach(cc => H2O2.forEach((lp, i) => { const q = rotP(cc[0], cc[1], lp, cc[2]); atoms.push([q[0], q[1], i < 2 ? 'O' : 'H']); }));
    } else {
      const rh = ease(seg(tau, CY.rH[0], CY.rH[1])), ro = ease(seg(tau, CY.rO[0], CY.rO[1])), lv = ease(seg(tau, CY.lv[0], CY.lv[1]));
      const arc = 18 * Math.sin(Math.PI * rh);
      const w1 = [-45 * lv, -110 * lv], w2 = [45 * lv, -110 * lv], o2 = [0, -105 * lv];
      atoms = [
        [PX[0] - 15 + w1[0], SY + w1[1], 'O'],
        [lerp(PX[0] + 15, 380, ro) + o2[0], lerp(SY, 244, ro) + o2[1], 'O'],
        [PX[0] - 37 + w1[0], SY - 15 + w1[1], 'H'],
        [lerp(PX[0] + 37, PX[0] + 7, rh) + w1[0], SY - 15 - arc + w1[1], 'H'],
        [lerp(PX[1] - 15, 410, ro) + o2[0], lerp(SY, 244, ro) + o2[1], 'O'],
        [PX[1] + 15 + w2[0], SY + w2[1], 'O'],
        [lerp(PX[1] - 37, PX[1] - 7, rh) + w2[0], SY - 15 - arc + w2[1], 'H'],
        [PX[1] + 37 + w2[0], SY - 15 + w2[1], 'H']
      ];
    }
    const rh = ease(seg(tau, CY.rH[0], CY.rH[1])), ro = ease(seg(tau, CY.rO[0], CY.rO[1]));
    const A = atoms;
    C3.withA(c, fade, () => {
      /* 光暈：反應物藍 → 生成物橘 */
      if (tau < CY.rO[1]) {
        const mx = (A[0][0] + A[1][0]) / 2, my = (A[0][1] + A[1][1]) / 2 - 4, nx = (A[4][0] + A[5][0]) / 2, ny = (A[4][1] + A[5][1]) / 2 - 4;
        W5.glow(c, mx, my, 58, COLS.react, 0.32 * (1 - ro)); W5.glow(c, nx, ny, 58, COLS.react, 0.32 * (1 - ro));
      }
      if (ro > 0.02) {
        W5.glow(c, A[0][0], A[0][1] - 6, 50, COLS.prod, 0.3 * ro);
        W5.glow(c, A[5][0], A[5][1] - 6, 50, COLS.prod, 0.3 * ro);
        W5.glow(c, (A[1][0] + A[4][0]) / 2, A[1][1], 50, COLS.prod, 0.3 * ro);
      }
      /* 鍵：舊鍵斷、新鍵成 */
      const B = (i, k, al, ord) => C3.bond(c, A[i][0], A[i][1], A[k][0], A[k][1], { a: al, lw: 5, order: ord || 1 });
      B(2, 0, 1); B(0, 1, 1 - rh); B(1, 3, 1 - rh); B(0, 3, rh);
      B(7, 5, 1); B(4, 5, 1 - rh); B(6, 4, 1 - rh); B(5, 6, rh);
      if (ro > 0.02) B(1, 4, ro, 2);
      A.forEach(p => { if (p[2] === 'O') C3.atom(c, p[0], p[1], 'O', 14, {}); });
      A.forEach(p => { if (p[2] === 'H') C3.atom(c, p[0], p[1], 'H', 9, {}); });
      /* O₂ 外面長出氧氣泡 */
      const rb = 30 * ease(seg(tau, 2.45, 2.95));
      if (rb > 1) bubble(c, (A[1][0] + A[4][0]) / 2, A[1][1] - 2, rb, { a: 0.95 });
    });
    /* 反應瞬間的閃光 */
    C3.withA(c, 1, () => C3.flash(c, LP.x, SY - 16, bump(seg(tau, 1.65, 2.35)), COLS.prod, 30));
    /* 卡進凹槽的喀一聲 */
    C3.withA(c, 1, () => PX.forEach(px => C3.flash(c, px, SY + 4, bump(seg(tau, CY.in1 - 0.1, CY.in1 + 0.4)), COLS.site, 22)));
    /* 標籤 */
    if (labA) {
      const la = ease(seg(tau, 0.2, 0.6)) * (1 - ease(seg(tau, 1.5, 1.72)));
      if (la > 0.02) [0, 4].forEach(i => {
        const mx = (A[i][0] + A[i + 1][0]) / 2, my = Math.min(A[i + 2][1], A[i + 3][1]) - 26;
        T(c, la, 'H₂O₂', mx, my, COLS.react, 22, 'center', true);
      });
      const pa = ease(seg(tau, 2.3, 2.6)) * (1 - ease(seg(tau, 2.9, 3.3)));
      if (pa > 0.02) {
        T(c, pa, 'H₂O', A[0][0], A[0][1] - 44, COLS.prod, 22, 'center', true);
        T(c, pa, 'H₂O', A[5][0], A[5][1] - 44, COLS.prod, 22, 'center', true);
        T(c, pa, 'O₂', (A[1][0] + A[4][0]) / 2, A[1][1] - 46, COLS.prod, 22, 'center', true);
      }
    }
  }
  function cycleTaus(u) { return [0, 1, 2, 3].map(j => [u - C3_0 - j * PER3, j]); }
  function loupe3(c, u, t, k) {
    C3.loupe(c, LP.x, LP.y, LP.r, k, cc => {
      /* 血液：深紅底＋淡淡的紅血球慢慢漂 */
      const g = cc.createRadialGradient(LP.x, LP.y - 30, 20, LP.x, LP.y, LP.r);
      g.addColorStop(0, '#3a1a1f'); g.addColorStop(1, '#22100f');
      cc.fillStyle = g; cc.fillRect(LP.x - LP.r, LP.y - LP.r, LP.r * 2, LP.r * 2);
      for (let i = 0; i < 8; i++) {
        const x = LP.x - LP.r - 30 + ((hash(i * 3.1) * 360 + t * (8 + 6 * hash(i * 1.3))) % 360);
        const y = LP.y - 130 + hash(i * 7.7 + 1) * 190 + 6 * Math.sin(t * 0.7 + i);
        cc.fillStyle = 'rgba(196,66,66,0.30)'; cc.beginPath(); cc.ellipse(x, y, 21, 19, i, 0, TAU); cc.fill();
        cc.strokeStyle = 'rgba(120,30,32,0.35)'; cc.lineWidth = 2; cc.beginPath(); cc.ellipse(x, y, 10, 9, i, 0, TAU); cc.stroke();
      }
      const taus = cycleTaus(u);
      /* 凹槽是否空著 → 發光／掃描 */
      let occ = 0;
      taus.forEach(([tau]) => { if (tau >= 0 && tau <= CY.end) occ = Math.max(occ, ease(seg(tau, CY.in1 - 0.1, CY.in1 + 0.1)) * (1 - ease(seg(tau, 2.05, 2.4)))); });
      enzyme(cc, 1, t);
      PX.forEach((px, i) => { pocketGlow(cc, 1 - 0.6 * occ, t, px); pocketScan(cc, 1 - occ, t, px, i * 0.7); });
      T(cc, 1, L('過氧化氫酶', 'Catalase'), LP.x, SY + 50, COL.white, 22, 'center', false, 200);
      T(cc, 1, L('（酵素）', '(an enzyme)'), LP.x, SY + 78, COLS.site, 22, 'center', false, 160);
      /* 「活性位置」提示（第一組分子來之前） */
      const sa = ease(seg(u, 1.8, 2.2)) * (1 - ease(seg(u, 2.6, 2.95)));
      if (sa > 0.02) {
        P(cc, sa, L('活性位置', 'Active sites'), LP.x, 186, COLS.site, 22, 'center', false, 220);
        C3.withA(cc, sa, () => { W5.arrow(cc, LP.x - 26, 208, PX[0] + 6, SY - 16, COLS.site, 3, 10); W5.arrow(cc, LP.x + 26, 208, PX[1] - 6, SY - 16, COLS.site, 3, 10); });
      }
      taus.forEach(([tau, j]) => cycle3(cc, tau, t, j, true));
    }, { from: [SHRINK.x + (ZB.x - SKIN.x) * SHRINK.sc, SHRINK.y + (ZB.y - SKIN.y) * SHRINK.sc], bg: '#22100f' });
  }

  /* ══════════════ 第 4 步：牛肉、鳳梨、蛋白質長鏈、蛋白酶 ══════════════ */
  function plate(c, x) {
    const y = PLATE_Y;
    c.fillStyle = 'rgba(5,14,11,0.45)'; c.beginPath(); c.ellipse(x + 4, y + 8, 114, 32, 0, 0, TAU); c.fill();
    const g = c.createLinearGradient(0, y - 32, 0, y + 32); g.addColorStop(0, '#f3f5f2'); g.addColorStop(1, '#c3cbc7');
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, 112, 32, 0, 0, TAU); c.fill();
    c.strokeStyle = '#7d8a85'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(140,152,147,0.7)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, y + 2, 86, 22, 0, 0, TAU); c.stroke();
  }
  function beef(c, x, tend, t) {
    const y = PLATE_Y - 6;
    c.beginPath();
    for (let i = 0; i <= 18; i++) {
      const an = i / 18 * TAU, f = 0.9 + 0.12 * hash((i % 18) * 2.7 + x) + tend * 0.05 * Math.sin(i * 2.1 + t * 1.5);
      const px = x + Math.cos(an) * 76 * f, py = y + Math.sin(an) * 20 * f + tend * 2.5 * Math.sin(an * 3);
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath();
    const g = c.createLinearGradient(0, y - 20, 0, y + 20);
    g.addColorStop(0, C3.mixHex('#c95a4e', '#d98a7c', tend * 0.6)); g.addColorStop(1, C3.mixHex(COLS.beefDark, '#b0605a', tend * 0.6));
    c.fillStyle = g; c.fill();
    c.strokeStyle = '#5e211d'; c.lineWidth = 1.8; c.stroke();
    c.save(); c.clip();
    c.strokeStyle = 'rgba(250,226,220,0.7)'; c.lineWidth = 2; c.lineCap = 'round';
    [[-50, -6, 0.3], [-10, 4, 1.2], [26, -8, 2.1], [44, 8, 0.8]].forEach(([dx, dy, ph]) => {
      c.beginPath(); for (let k = 0; k <= 8; k++) c.lineTo(x + dx + k * 4, y + dy + 2.5 * Math.sin(k * 1.1 + ph)); c.stroke();
    });
    c.restore();
  }
  /* 鳳梨塊：罐頭鳳梨那種「扇形小塊」（環形切片的一角），斜看壓扁 */
  function pineChunk(c, x, y, rot) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, 0.72);
    const R0 = 9, R1 = 24, a0 = -Math.PI / 2 - 0.62, a1 = -Math.PI / 2 + 0.62;
    c.translate(0, 16);
    c.beginPath(); c.arc(0, 0, R1, a0, a1); c.arc(0, 0, R0, a1, a0, true); c.closePath();
    const g = c.createRadialGradient(0, 0, R0, 0, 0, R1); g.addColorStop(0, '#fff3b0'); g.addColorStop(0.6, COLS.pine); g.addColorStop(1, COLS.pineDark);
    c.fillStyle = g; c.fill(); c.strokeStyle = COLS.pineEdge; c.lineWidth = 1.8; c.stroke();
    c.strokeStyle = 'rgba(190,130,20,0.6)'; c.lineWidth = 1;
    for (let k = -2; k <= 2; k++) { const an = -Math.PI / 2 + k * 0.24; c.beginPath(); c.moveTo(Math.cos(an) * (R0 + 2), Math.sin(an) * (R0 + 2)); c.lineTo(Math.cos(an) * (R1 - 2), Math.sin(an) * (R1 - 2)); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-6, -18, 5, 1.6, -0.3, 0, TAU); c.fill();
    c.restore();
  }
  const CHUNKS = [[410, 389, -0.3, 0.8], [446, 382, 0.15, 1.15], [480, 392, 0.4, 1.5]];
  function chunks(c, u) {
    CHUNKS.forEach(([x, y, r, t0]) => {
      const d = u - t0; if (d < 0) return;
      const fall = 0.42, y0 = y - 150;
      let yy;
      if (d < fall) yy = lerp(y0, y, (d / fall) * (d / fall));
      else yy = y - 8 * bump(seg(d, fall, fall + 0.28));
      C3.withA(c, ease(seg(d, 0, 0.15)), () => pineChunk(c, x, yy, r + (d < fall ? (1 - d / fall) * 0.6 : 0)));
    });
  }
  /* 蛋白質長鏈：3 條 × 11 顆珠子；cuts＝[{ch, k, tc}]（k＝第 k 與 k+1 顆之間的鍵） */
  const NB = 11, BS = 15;
  const CUTS = [
    { ch: 1, k: 5, tc: 3.8 }, { ch: 0, k: 3, tc: 4.6 }, { ch: 2, k: 4, tc: 5.4 }, { ch: 1, k: 2, tc: 6.2 },
    { ch: 0, k: 7, tc: 7.0 }, { ch: 2, k: 7, tc: 7.8 }, { ch: 1, k: 8, tc: 8.6 }
  ];
  const ENZ = [{ cuts: [0, 2, 4, 6], start: [62, 118], t0: 3.0 }, { cuts: [1, 3, 5], start: [-70, 112], t0: 3.4 }];
  function beads(cx, cy, ch, u, t, cuts) {
    const by = cy + (ch - 1) * 42, out = [];
    for (let i = 0; i < NB; i++) {
      let x = cx - (NB - 1) * BS / 2 + i * BS + 1.2 * Math.sin(t * 1.7 + i * 0.9 + ch * 2);
      let y = by + 6 * Math.sin(i * 0.75 + ch * 1.3 + t * 1.1) + 2 * Math.sin(t * 2.6 + i * 1.3 + ch);
      let rel = Infinity, lft = -Infinity, rgt = -Infinity, hasL = false, hasR = false;
      cuts.forEach(cu => {
        if (cu.ch !== ch) return;
        const e = ease(seg(u, cu.tc, cu.tc + 0.8)), sgn = i <= cu.k ? -1 : 1;
        x += sgn * 4.5 * e; y += sgn * 3 * e * (hash(ch * 5 + cu.k) * 2 - 1);
        if (cu.k < i) { if (!hasL || cu.k > lft) { lft = cu.k; hasL = true; } }
        else if (!hasR || cu.k < rgt) { rgt = cu.k; hasR = true; }
      });
      /* 這顆所在小段被「放出來」的時間：兩端的刀都剪完 */
      const tl = hasL ? cuts.find(cu => cu.ch === ch && cu.k === lft).tc : -Infinity;
      const trr = hasR ? cuts.find(cu => cu.ch === ch && cu.k === rgt).tc : -Infinity;
      if (hasL || hasR) rel = Math.max(tl, trr);
      out.push({ x, y, rel });
    }
    return out;
  }
  function chains(c, cx, cy, u, t, cuts) {
    for (let ch = 0; ch < 3; ch++) {
      const B = beads(cx, cy, ch, u, t, cuts);
      const ck = b => (b.rel === Infinity ? 0 : ease(seg(u, b.rel, b.rel + 0.6)));
      for (let i = 0; i < NB - 1; i++) {
        const cu = cuts.find(q => q.ch === ch && q.k === i);
        const br = cu ? seg(u, cu.tc - 0.05, cu.tc + 0.1) : 0;
        if (br >= 1) continue;
        const col = C3.mixHex(COLS.react, COLS.prod, Math.min(ck(B[i]), ck(B[i + 1])));
        C3.bond(c, B[i].x, B[i].y, B[i + 1].x, B[i + 1].y, { a: 1 - br, lw: 3.4, col: C3.mixHex(col, '#ffffff', 0.35) });
      }
      B.forEach(b => {
        const col = C3.mixHex(COLS.react, COLS.prod, ck(b));
        c.fillStyle = 'rgba(11,26,21,0.85)'; c.beginPath(); c.arc(b.x, b.y, 7.6, 0, TAU); c.fill();
        W5.ball(c, b.x, b.y, 6.4, col);
      });
      cuts.forEach(cu => {
        if (cu.ch !== ch) return;
        const fl = bump(seg(u, cu.tc - 0.1, cu.tc + 0.45));
        if (fl > 0.01) C3.withA(c, 1, () => C3.flash(c, (B[cu.k].x + B[cu.k + 1].x) / 2, (B[cu.k].y + B[cu.k + 1].y) / 2, fl, COLS.prod, 18));
      });
    }
  }
  function bondMid(cx, cy, cu, u, t) {
    const B = beads(cx, cy, cu.ch, u, t, CUTS);
    return [(B[cu.k].x + B[cu.k + 1].x) / 2, (B[cu.k].y + B[cu.k + 1].y) / 2];
  }
  /* 小蛋白酶：灰色小分子，頂端凹槽（活性位置）夾住鍵；act 0..1 凹槽發綠光 */
  function protease(c, x, y, act, t, a) {
    if (a <= 0.02) return;
    C3.withA(c, a, () => {
      const cy = y + 19;
      c.beginPath();
      c.moveTo(x - 7, y + 5); c.lineTo(x, y + 13); c.lineTo(x + 7, y + 5);
      c.bezierCurveTo(x + 16, y + 3, x + 21, cy - 2, x + 18, cy + 8);
      c.bezierCurveTo(x + 14, cy + 18, x - 14, cy + 18, x - 18, cy + 8);
      c.bezierCurveTo(x - 21, cy - 2, x - 16, y + 3, x - 7, y + 5);
      c.closePath();
      const g = c.createLinearGradient(0, y, 0, cy + 16); g.addColorStop(0, '#c9d3cf'); g.addColorStop(1, '#7f8d88');
      c.fillStyle = g; c.fill(); c.strokeStyle = COLS.catEdge; c.lineWidth = 2.2; c.stroke();
      if (act > 0.02) {
        W5.glow(c, x, y + 8, 22, COLS.site, 0.5 * act);
        c.strokeStyle = COLS.site; c.lineWidth = 3; c.lineJoin = 'round';
        c.globalAlpha *= act; c.beginPath(); c.moveTo(x - 7, y + 5); c.lineTo(x, y + 13); c.lineTo(x + 7, y + 5); c.stroke();
      }
    });
  }
  function proteases(c, cx, cy, u, t, a) {
    ENZ.forEach((E, ei) => {
      const list = E.cuts.map(i => CUTS[i]);
      const st = [cx + E.start[0], cy + E.start[1]];
      let pos, act = 0;
      const arr = cu => cu.tc - 0.45, dep = cu => cu.tc + 0.2;
      if (u < arr(list[0])) {
        const m = bondMid(cx, cy, list[0], u, t), k = ease(seg(u, E.t0, arr(list[0])));
        pos = [lerp(st[0], m[0], k), lerp(st[1], m[1], k)];
      } else {
        pos = null;
        for (let i = 0; i < list.length; i++) {
          const cu = list[i], nx = list[i + 1];
          if (u <= dep(cu)) { pos = bondMid(cx, cy, cu, u, t); act = ease(seg(u, arr(cu), arr(cu) + 0.2)) * (1 - ease(seg(u, cu.tc + 0.05, dep(cu)))); break; }
          if (nx && u < arr(nx)) {
            const m0 = bondMid(cx, cy, cu, u, t), m1 = bondMid(cx, cy, nx, u, t), k = ease(seg(u, dep(cu), arr(nx)));
            pos = [lerp(m0[0], m1[0], k), lerp(m0[1], m1[1], k) + 16 * bump(k)]; break;
          }
        }
        if (!pos) {           /* 剪完了：往下方慢慢漂開 */
          const last = list[list.length - 1], m = bondMid(cx, cy, last, dep(last), t), k = ease(seg(u, dep(last), dep(last) + 1.4));
          pos = [m[0] + (ei ? -18 : 18) * k + 2 * Math.sin(t * 2 + ei), m[1] + 26 * k + 2 * Math.cos(t * 1.7 + ei)];
        }
      }
      protease(c, pos[0], pos[1] + 4, act, t, a * ease(seg(u, E.t0, E.t0 + 0.3)));
    });
  }
  function cutDone(u) { return CUTS.reduce((m, cu) => m + ease(seg(u, cu.tc, cu.tc + 0.6)), 0) / CUTS.length; }

  /* ───────── 第 1 步：擦在完好的皮膚 ───────── */
  function step1(c, s) {
    const u = s.u, k = s.k, t = ABS(s);
    C3.backdrop(c, {});
    const sw = swabStep(c, s, 1), sa = ease(seg(u, 0, 0.7));
    armScene(c, s, { a: sa, sw, bottleA: sa });
    zoneLabels(c, ease(seg(u, 0.4, 0.9)));
    noteCard(c, [
      ['棉花棒沾 3% 雙氧水', 'Swab dipped in 3% H₂O₂', COLS.react, 0.6],
      ['擦在完好的皮膚上', 'Wiped on healthy skin', COL.white, 5.0],
      ['皮膚只是濕濕的', 'The skin just gets wet', COLS.dim, 6.6],
      ['幾乎沒有反應', 'Hardly any reaction', COLS.dim, 8.0]
    ], u);
    rows12(c, s, t);
    C3.stamp(c, L('幾乎沒反應', 'Hardly reacts'), STAMP.x, STAMP.y, COLS.dim, seg(u, 9.0, 9.6), k, 24, 320);
    C3.title(c, k, L('擦在完好的皮膚', 'On healthy skin'));
    const [o1, o2] = swap(u, 5.0);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('棉花棒伸進瓶口，沾一點 3% 雙氧水（過氧化氫 H₂O₂）', 'Dip a cotton swab into the bottle of 3% hydrogen peroxide (H₂O₂)'), COL.yellow);
    C3.caption(c, k * o2, L('擦在完好的手臂皮膚上：只留下一層濕濕的液體，幾乎沒有反應', 'Wipe it on healthy skin: just a wet film, hardly any reaction'), COL.yellow);
  }

  /* ───────── 第 2 步：擦在傷口：冒白泡 ───────── */
  function step2(c, s) {
    const u = s.u, k = s.k, t = ABS(s);
    C3.backdrop(c, {});
    const sw = swabStep(c, s, 2);
    armScene(c, s, { sw, bottleA: 1 });
    zoneLabels(c, 1);
    /* 白泡＝氧氣 O₂ */
    const oa = ease(seg(u, 7.0, 7.5));
    if (oa > 0.02) {
      P(c, oa, L('白泡＝氧氣 O₂', 'Foam = oxygen O₂'), ZB.x, 262, COLS.prod, 22, 'center', false, 260);
      C3.withA(c, oa, () => W5.arrow(c, ZB.x, 283, ZB.x, 300 + 2 * Math.sin(t * 3), COLS.prod, 3, 10));
    }
    noteCard(c, [
      ['換一支乾淨的棉花棒', 'A fresh swab of H₂O₂', COL.white, 0.4],
      ['輕輕點在擦傷的傷口', 'Dabbed on the scrape', COLS.woundLbl, 4.4],
      ['立刻冒出大量白泡', 'Instant white foam', COLS.site, 5.2],
      ['泡泡是氧氣 O₂', 'The bubbles are O₂', COLS.prod, 7.0]
    ], u);
    rows12(c, s, t);
    C3.stamp(c, L('傷口冒白泡', 'The wound foams'), STAMP.x, STAMP.y, COLS.site, seg(u, 9.4, 10.0), k, 24, 320);
    C3.title(c, k, L('擦在傷口：冒白泡', 'On a wound: white foam'));
    const [o1, o2] = swap(u, 5.2);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('換一支乾淨的棉花棒沾雙氧水，輕輕點在擦傷的傷口上', 'Dip a fresh swab and dab it gently on the scraped wound'), COL.yellow);
    C3.caption(c, k * o2, L('傷口立刻冒出大量白色泡泡：雙氧水很快分解，放出氧氣', 'At once the wound fizzes with white foam: H₂O₂ splits fast and gives off oxygen'), COL.yellow);
  }

  /* ───────── 第 3 步：過氧化氫酶分解雙氧水 ───────── */
  function step3(c, s) {
    const u = s.u, k = s.k, t = ABS(s);
    C3.backdrop(c, {});
    const sk = ease(seg(u, 0, 1.2)), sc = lerp(1, SHRINK.sc, sk);
    bottle(c, 1 - ease(seg(u, 0, 0.6)), t);
    armScene(c, s, { tr: { sc, x: lerp(SKIN.x, SHRINK.x, sk), y: lerp(SKIN.y, SHRINK.y, sk) }, bottleA: 0 });
    zoneLabels(c, 1 - ease(seg(u, 0, 0.4)));
    loupe3(c, u, t, ease(seg(u, 0.8, 1.8)));
    noteCard(c, [
      ['血液裡有過氧化氫酶', 'Blood holds catalase', COLS.cat, 1.0],
      ['凹槽剛好抓住 H₂O₂', 'Its pockets grab H₂O₂', COLS.site, 3.6],
      ['#eq', '', null, 4.6],
      ['酵素本身沒有改變', 'The enzyme is unchanged', COL.white, 6.8]
    ], u);
    const taus = cycleTaus(u);
    const n = 2 * taus.filter(([tau]) => tau >= CY.rO[0]).length;
    const fl = taus.reduce((m, [tau]) => Math.max(m, bump(seg(tau, CY.rO[0], CY.rO[0] + 0.8))), 0);
    const ra = ease(seg(u, 0.3, 0.8));
    C3.counter(c, CARD.x, ROW_Y[0], CARD.w, L('分解的 H₂O₂', 'H₂O₂ split'), n, COLS.react, { a: ra, flash: fl, size: 26 });
    C3.counter(c, CARD.x, ROW_Y[1], CARD.w, L('過氧化氫酶', 'Catalase'), L('沒變', 'same'), COLS.site, { a: ra, size: 24, flash: 0.25 + 0.25 * Math.sin(t * 2.4) });
    C3.stamp(c, L('酵素＝生物的催化劑', 'A living catalyst'), STAMP.x, STAMP.y, COLS.site, seg(u, 9.0, 9.6), k, 24, 320);
    C3.title(c, k, L('過氧化氫酶分解雙氧水', 'Catalase splits H₂O₂'));
    const [o1, o2] = swap(u, 4.4);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('用放大鏡看傷口的血液：裡面有過氧化氫酶，是一種酵素', 'Zoom into the blood in the wound: it contains catalase, an enzyme'), COL.yellow);
    C3.caption(c, k * o2, L('凹槽抓住 H₂O₂，分解成水和氧氣後放開，再抓下一組', 'Its pockets grab H₂O₂, split it into water and oxygen, let go and grab more'), COL.yellow);
  }

  /* ───────── 第 4 步：鳳梨蛋白酶嫩肉 ───────── */
  function step4(c, s) {
    const u = s.u, k = s.k, t = ABS(s);
    C3.backdrop(c, {});
    const sa = ease(seg(u, 0, 0.7)), done = cutDone(u);
    C3.withA(c, sa, () => {
      PLATE.forEach(x => plate(c, x));
      beef(c, PLATE[0], 0, t);
      beef(c, PLATE[1], done, t);
      /* 鳳梨汁滲開 */
      const jz = ease(seg(u, 1.6, 3.2));
      if (jz > 0.02) { c.fillStyle = 'rgba(255,226,120,' + (0.28 * jz).toFixed(2) + ')'; c.beginPath(); c.ellipse(PLATE[1] + 4, PLATE_Y - 6, 70 * jz, 17 * jz, 0, 0, TAU); c.fill(); }
      chunks(c, u);
    });
    T(c, sa, L('沒加（對照）', 'Plain (control)'), PLATE[0], LBL_Y, COL.white, 22, 'center', false, 240);
    T(c, sa, L('加鳳梨', 'With pineapple'), PLATE[1], LBL_Y, COLS.pine, 22, 'center', false, 240);
    const lk = ease(seg(u, 2.4, 3.2));
    PLATE.forEach((x, i) => {
      C3.loupe(c, x, LP4.y, LP4.r, lk, cc => {
        const g = cc.createRadialGradient(x, LP4.y - 20, 10, x, LP4.y, LP4.r);
        g.addColorStop(0, '#3a1c1a'); g.addColorStop(1, '#231110');
        cc.fillStyle = g; cc.fillRect(x - LP4.r, LP4.y - LP4.r, LP4.r * 2, LP4.r * 2);
        chains(cc, x, LP4.y - 6, u, t, i ? CUTS : []);
        if (i) proteases(cc, x, LP4.y - 6, u, t, 1);
      }, { from: [x - 10, PLATE_Y - 10], bg: '#231110' });
    });
    /* 放大鏡與盤子之間的標籤 */
    P(c, lk, L('蛋白質長鏈', 'Protein chains'), PLATE[0], 336, COLS.react, 22, 'center', false, 230);
    const sw = ease(seg(u, 6.6, 7.0)), sw0 = ease(seg(u, 6.2, 6.6));
    P(c, lk * (1 - sw0), L('蛋白質長鏈', 'Protein chains'), PLATE[1], 336, COLS.react, 22, 'center', false, 230);
    P(c, lk * sw, L('被剪成小段', 'Snipped short'), PLATE[1], 336, COLS.prod, 22, 'center', false, 230);
    noteCard(c, [
      ['鳳梨含蛋白酶（嫩精）', 'Pineapple has a protease', COLS.pine, 0.6],
      ['把蛋白質長鏈剪斷', 'It snips protein chains', COLS.prod, 3.8],
      ['肉就變嫩了', 'So the meat gets tender', COL.white, 6.4],
      ['沒加：長鏈幾乎不斷', 'Plain: chains stay long', COLS.dim, 8.4]
    ], u);
    const ma = ease(seg(u, 0.4, 0.9));
    C3.meterBar(c, CARD.x, 350, CARD.w, 24, 0.18 + 0.012 * Math.sin(t * 2.2), COLS.dim, { a: ma, label: L('嫩度：沒加', 'Tenderness: plain') });
    C3.meterBar(c, CARD.x, 420, CARD.w, 24, 0.18 + 0.7 * done + 0.012 * Math.sin(t * 2.2 + 1), COLS.prod, { a: ma, label: L('嫩度：加鳳梨', 'Tenderness: pineapple') });
    C3.stamp(c, L('蛋白酶嫩肉', 'Protease tenderizes'), STAMP.x, STAMP.y, COLS.prod, seg(u, 9.6, 10.2), k, 24, 320);
    C3.title(c, k, L('鳳梨蛋白酶嫩肉', 'Pineapple protease tenderizes meat'));
    const [o1, o2] = swap(u, 5.6);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('牛肉片上放鳳梨：鳳梨裡的蛋白酶就是天然的嫩精', 'Pineapple on beef: its protease is a natural meat tenderizer'), COL.yellow);
    C3.caption(c, k * o2, L('蛋白酶把蛋白質長鏈剪成小段，肉變嫩；沒加的長鏈幾乎不斷', 'Protease cuts protein chains short: the meat softens. Plain meat stays tough'), COL.yellow);
  }

  W5.register('enzyme', {
    canvas: 'cvs-enzyme',
    steps: STEPS,
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
