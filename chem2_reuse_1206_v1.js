/* ==================================================================
   chem2_reuse_1206_v1.js ｜ 催化劑反應前後質量不變、可以重複使用：過濾 → 烘乾 → 秤重 → 再用（tab4 子頁 reuse，cvs-reuse，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3：backdrop、title、caption、stamp、panel、counter、beaker、smoke、flash、T、P）、
         chem2_mno2_1206_v1.js（window.C2Mno2：試管、試管架、藥匙、粉末落下、氣泡、泡沫、懸浮粉末；本檔必須排在它後面載入）。
         倒液照抄改寫 organics_2_common_1128_v1.js 的 O2.pourAlongRod（面積守恆二分法、尖脣貼玻璃棒、順玻璃棒引流）
         與 chem1_cross_1205_v1.js 的玻璃棒、量筒倒液畫法；本頁沒載入 O2，所以在本檔內照抄改寫。只讀不改那些檔。
   不畫手：試管、玻璃棒、濾紙、表玻璃、藥匙、稱量紙都自己移動（同第一課、同 mno2 作法）。
   版面（說明卡四步固定，不跳位）：
     實驗桌面 y＝452。標題 y＝58、字幕 y＝504、蓋章 (745, 440)。
     右上卡「流程」(550～940, 88～148)：四個膠囊 過濾 › 烘乾 › 秤重 › 再用，目前這一步亮綠色。
     右下卡「本步重點」(550～940, 162～406)：五行 y 192／232／272／312／352 依序出現。
     左側器材區 x 0～540（每步換器材，但同一步內不跳位）：
       第 1 步 過濾：鐵架底座 (300～536, 440～452)、鐵棒 x＝512（y 150～440）、鐵環 (330, 228) 半徑 46（前後兩半分開畫，漏斗穿過環）。
         漏斗：軸 x＝330、漏斗口 y＝200、口半徑 60、錐面半角 30°（60° 漏斗）、頸 y≈293.5、管尖 y≈381.5，管尖斜切、長邊在左、緊靠燒杯左內壁。
         濾紙：摺成圓錐，緊貼漏斗內壁，紙緣 y＝212（低於漏斗口 12 px），三層的一邊在左（玻璃棒靠的那一邊）。
         燒杯：中心 x＝385、寬 124、高 112，放在鐵架底座上（杯底 y＝440）；燒杯左壁 x＝323，漏斗頸外緣 x＝325 貼著它。
         玻璃棒：下端 (313, 262) 輕靠在左側三層濾紙上，上端 (373, 98) 斜向右上；接觸點 P＝棒長 20% 處 ≈ (361, 131)。
         試管 B（同 C2Mno2 外半徑 20、長 236，約 1/3 管灰黑色液體）：管口外翻唇貼在 P 上順時針傾斜，管底在左上方、高於漏斗口。
         漏斗內液面最高 y≈241（低於濾紙邊緣 212 約 29 px）。
       第 2 步 烘乾：烘箱 (30～262, 176～452)，上方控制列（指示燈、溫度顯示），門鉸鏈在左、門開到 95°；內部網架 y＝362。
         表玻璃 (420, 446) → 抬起送進烘箱網架 (146, 362)。時間快轉鐘 (420, 250)＋膠囊 (420, 312)。
       第 3 步 秤重：電子天平 機身 (100～400, 392～452)、秤盤 (250, 372) 半徑 88、顯示窗 (175～315, 404～438)、歸零鍵 (330～392, 406～438)。
         烘乾後的濾紙（表玻璃上）放在 (470, 446)；藥匙把粉末移到秤盤上方 (262, 336) 倒下。
       第 4 步 再用：試管架 (110～290)＋一支新的雙氧水試管 x＝200（同 C2Mno2 尺寸、管口 y＝204）；稱量紙＋MnO₂ 在 (450, 446)。
   顏色：反應物藍 #4dd2ff（H₂O₂）、生成物橘 #ff8040（O₂）、催化劑灰 #b8c4c0（MnO₂ 文字）、加速綠 #33cc99、重點黃 #ffe066。
         MnO₂＝黑色粉末（深灰＋淺色描邊）；B 管液體＝含 MnO₂ 的灰黑色混濁液；濾液＝無色透明（淡藍白半透明）。
   四步（steps [12,12,11,12]）：
     1 過濾取出二氧化錳 — 濾紙圓錐落進漏斗、玻璃棒斜靠三層濾紙處；B 試管從左邊移來，管口外翻唇貼上玻璃棒並順時針傾斜，
       管內液面永遠水平（面積守恆二分法求水平液面與最小傾角，剩越少傾角越大：約 84°→108°），灰黑色液體沿玻璃棒流進漏斗；
       漏斗內液面低於濾紙邊緣；黑色粉末一層層留在濾紙上；無色濾液從漏斗尖端沿燒杯內壁流下，燒杯液面慢慢上升；倒完試管退走。
     2 烘乾 — 濾紙從漏斗取出、攤開在表玻璃上（濕亮的黑色粉末）；烘箱門打開，表玻璃送到網架上，關門；指示燈亮、溫度 25→105 °C，
       窗內熱氣與水蒸氣往上飄，時間快轉鐘轉動；粉末由濕亮變成乾的暗灰黑色。
     3 秤重：0.50 g — 電子天平讀 0.00 g；放上稱量紙（0.36 g）→ 按「歸零」回到 0.00 g；藥匙把烘乾的 MnO₂ 移到稱量紙上，
       讀數一路跳到 0.50 g 定住；右卡「反應前 0.50 g／反應後 0.50 g」，蓋章「質量不變」。
     4 再用一次 — 試管架上一支新的雙氧水；藥匙把同一份 MnO₂ 加進去 → 又大量冒泡、泡沫上升；計數「第 2 次」；
       流程卡快速走一圈（過濾、烘乾後收回），換一支新的雙氧水再加一次 → 又冒泡，計數「第 3 次…」；結論：可以重複使用、少量就有效。
   【示意／簡化（黃區）】
     ① 器材比例：試管沿用 C2Mno2（外徑 40、長 236，比真實粗短）；漏斗口徑 120 px、燒杯 124×112 px、烘箱、天平都是示意大小，不按真實比例。
        鐵架只畫底座、直棒、鐵環與固定夾（不畫螺絲細節）；烘箱是常見前開門小烘箱的前視示意；天平是常見 0.01 g 電子天平示意（沒有防風罩）。
     ② 倒液：依 AGENTS 3.2。試管內液量用內腔多邊形面積守恆、二分法求水平液面；開始倒的傾角＝液面剛好到內側管口的最小傾角（約 84°），
        之後依剩餘量加大，最後到約 108°（1.88 rad）讓管底明顯高於管口倒乾淨；過程中液面永遠水平、永遠到得了管口（不會液體退在後段還在流）。
        真實操作時倒完要用少量蒸餾水沖洗試管、把殘留的 MnO₂ 也沖進漏斗，動畫省略沖洗。
     ③ 過濾時間壓縮：真實過濾要幾分鐘，動畫約 7 秒；漏斗內液面高度、濾液量、濾紙上黑色粉末的厚度都是示意。
     ④ 烘乾：溫度 105 °C 是常見烘乾溫度（示意）；真實要烘數十分鐘到 1 小時以上，動畫以「時間快轉」約 4 秒表示，不標實際時間。
        濾紙攤開的過程（圓錐 → 圓片）簡化成壓扁再展開的淡入；熱氣、水蒸氣為示意。
     ⑤ 秤重：0.50 g 取自頁面（反應前加入 0.50 g）；稱量紙 0.36 g 是示意數字；讀數跳動只是示意。
        真實上濾紙會吸附、過濾時會有少量損失，秤到的值可能略小於 0.50 g，課本把「質量不變」當作結論；
        動畫一匙就把全部 MnO₂ 移到稱量紙上（真實要用藥匙把濾紙上的粉末刮下來，可能分好幾次）。
     ⑥ 第 4 步：「第 3 次」之前的過濾、烘乾、秤重以流程卡快速閃過一圈＋「回收」膠囊代替，不再畫一次；冒泡強度、泡沫高度同 mno2 示意。
     ⑦ 時間：每步 11～12 秒；所有位置、粉末、氣泡、熱氣由 W5.hash 與時間決定（draw 為純函式，只看 s.n／s.u／s.k），無 Math.random。
   字級：畫布文字全部 22px 以上（字幕 22、標題 24、卡片 22、天平讀數 26、蓋章 24、計數 26）。

   ─────────────── 匯出：window.C2Reuse（給「雙氧水」動手做借用；只匯出，不影響本檔行為）───────────────
     C2Reuse.LAYOUT   版面常數 { BENCH, FIL:{x, top, R, slope, stemR, neck, tip, ringY, ringR, paperTop, apex},
                        BEAK:{cx, botY, w, h}, STAND:{x0, x1, plateTop, rodX, rodTop}, ROD:{tx,ty,bx,by}, ULIP, P,
                        TUBE:{R, H}, OV:{…烘箱}, BAL:{…天平}, WG0:{x,y}, STG, NOTE, STAMP }
     C2Reuse.COLS     顏色 { liqB, liqBTop, filtrate, paper, iron, … }
     C2Reuse.rIn(y) / rPaper(y)          漏斗內壁／濾紙在高度 y 的半徑（版面 FIL 的 60° 漏斗）
     C2Reuse.stand(c, o)                 鐵架：o.part 'back'（底座、直棒、鐵環後半、橫桿、固定夾）／'front'（鐵環前半）；o.a；o.fil 改漏斗位置
     C2Reuse.funnel(c, o)                漏斗：o.part 'back'（玻璃底色）／'front'（外框、口緣、斜切管尖）；o.a；o.stemLiq 0..1 管內濾液
     C2Reuse.paperCone(c, cx, topY, o)   摺好的濾紙圓錐（三層在左）：o.dep 0..1 黑色粉末量、o.wet 0..1、o.sq 0..1 壓扁（攤開用）、o.a、o.t
     C2Reuse.funnelLiquid(c, ys, o)      漏斗濾紙內的液體（液面 y＝ys，水平），o.col
     C2Reuse.funnelLevel(V)              漏斗內液量 V（0..0.5）→ 液面 y
     C2Reuse.filtrateFilm(c, x, y0, y1, t, k)  濾液從管尖沿燒杯內壁流下（k 流量 0..1）
     C2Reuse.glassRod(c, x0, y0, x1, y1, a)    玻璃棒（同 chem1_cross 畫法）
     C2Reuse.tubeTilted(c, ox, oy, ang, area, o)  傾斜試管（管口中心 (ox,oy)、ang>0 順時針；area 液體面積，液面永遠水平）
     C2Reuse.tubeTiltFor(area)           面積守恆二分法：液面剛好到內側管口所需的最小傾角
     C2Reuse.pourAlongRod(c, o)          沿玻璃棒倒液（AGENTS 3.2 四點）：o.rod{tx,ty,bx,by} o.uLip o.fill0 0..1 o.app 0..1 o.pour 0..1（已倒出比例）
                                         o.back 0..1 o.from{x,y,ang} o.to{x,y,ang} o.endY 液流終點 y o.t o.liq o.liqTop o.specks o.a
                                         → { P, ox, oy, ang, flowing, area }
     C2Reuse.oven(c, o)                  烘箱：o.open 0..1（門 0→95°）o.heat 0..1 o.temp 數字 o.t o.a o.inside(c) 在門後畫內容物
     C2Reuse.watchGlass(c, x, y, o)      表玻璃（y＝底部接觸面）：o.a
     C2Reuse.paperDisk(c, x, y, o)       攤開的濾紙＋黑色粉末：o.dep 0..1 o.wet 0..1 o.a o.t
     C2Reuse.balance(c, o)               電子天平：o.reading 數字（g）o.press 0..1 歸零鍵按下 o.flash 0..1 o.t o.a o.on
     C2Reuse.weighPaper(c, x, y, o)      稱量紙（菱形透視、對角摺痕）：o.a
     C2Reuse.pile(c, x, y, f, o)         一小堆黑色粉末（f 0..1 大小）
     C2Reuse.ovenClock(c, x, y, ang, a)  時間快轉鐘
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const M = window.C2Mno2;
  if (!M) { if (typeof console !== 'undefined') console.warn('chem2_reuse: 需要先載入 chem2_mno2_1206_v1.js（window.C2Mno2）'); return; }
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const MC = M.COLS, ML = M.LAYOUT;
  const STEPS = [12, 12, 11, 12];

  /* ══════════════ 顏色與版面 ══════════════ */
  const COLS = {
    react: MC.react, prod: MC.prod, cat: MC.cat, fast: MC.fast, eq: MC.eq, dim: MC.dim, white: MC.white,
    liqB: 'rgba(70,78,80,0.80)', liqBTop: 'rgba(132,142,144,0.88)',
    funLiq: 'rgba(84,92,94,0.62)', filtrate: 'rgba(186,226,248,0.26)', filtrateLine: 'rgba(225,246,255,0.85)',
    paper: 'rgba(240,242,236,0.30)', paperEdge: 'rgba(236,240,232,0.92)', paperSolid: '#e9ebe4',
    iron: '#7f8d93', ironDark: '#475358', ironHi: '#c3cfd3',
    glass: 'rgba(225,246,255,0.90)', glassFill: 'rgba(185,228,244,0.10)',
    mno2: MC.mno2, mno2Rim: MC.mno2Rim, mno2Dry: '#4d5355', ink: '#17332a'
  };
  const BENCH = ML.BENCH;                                  /* 452 */
  const FIL = { x: 330, top: 200, R: 60, slope: Math.tan(Math.PI / 6), stemR: 5, ringR: 46, paperGap: 12 };
  FIL.neck = FIL.top + (FIL.R - 6) / FIL.slope;            /* ≈293.5 */
  FIL.tip = FIL.neck + 88;                                 /* ≈381.5 */
  FIL.ringY = FIL.top + (FIL.R - 44) / FIL.slope;          /* ≈227.7：漏斗外半徑 44 處 */
  FIL.paperTop = FIL.top + FIL.paperGap;                   /* 212：濾紙邊緣低於漏斗口 */
  FIL.apex = FIL.neck - 2;                                 /* 濾紙圓錐尖 */
  const rIn = y => FIL.R - 3 - (y - FIL.top) * FIL.slope;
  const rPaper = y => Math.max(0, rIn(y) - 1.5);
  const PAPER_HW = rPaper(FIL.paperTop), PAPER_H = FIL.apex - FIL.paperTop;
  const BEAK = { cx: FIL.x - FIL.stemR - 2 + 62, botY: 440, w: 124, h: 112 };
  const STAND = { x0: 300, x1: 536, plateTop: 440, rodX: 512, rodTop: 150 };
  const RB = { x: FIL.x - rPaper(262) + 3, y: 262 };
  const ROD_LEN = 175, ROD_TILT = 20 * Math.PI / 180;
  const ROD = { bx: RB.x, by: RB.y, tx: RB.x + ROD_LEN * Math.sin(ROD_TILT), ty: RB.y - ROD_LEN * Math.cos(ROD_TILT) };
  const ULIP = 0.2;
  const PLIP = { x: lerp(ROD.tx, ROD.bx, ULIP), y: lerp(ROD.ty, ROD.by, ULIP) };
  const TUBE = { R: ML.TR, H: ML.TLEN };
  const ANG_END = 1.88;                                    /* 倒到最後約 108° */
  const OV = { x0: 30, x1: 262, top: 176, y1: 440, feet: 452, door: { x0: 44, x1: 248, y0: 226, y1: 428 }, shelfY: 362 };
  const OVC = (OV.door.x0 + OV.door.x1) / 2;
  const WG0 = { x: 420, y: 446 };
  const BAL = { cx: 250, x0: 100, x1: 400, top: 392, bot: BENCH, panY: 372, panR: 88, disp: { x0: 175, x1: 315, y0: 404, y1: 438 }, tare: { x0: 330, x1: 392, y0: 406, y1: 438 } };
  const STG = { x: 550, y: 88, w: 390, h: 60 }, NOTE = { x: 550, y: 162, w: 390, h: 244 }, STAMP = { x: 745, y: 440 };
  const ROWS = [192, 232, 272, 312, 352];

  /* ══════════════ 面積守恆工具（照抄 O2 / chem1_cross） ══════════════ */
  function rot2(x, y, a) { const cs = Math.cos(a), sn = Math.sin(a); return { x: x * cs - y * sn, y: x * sn + y * cs }; }
  function polyAreaBelow(pts, Y) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length], ip = p.y >= Y, iq = q.y >= Y;
      if (ip) out.push(p);
      if (ip !== iq) { const k = (Y - p.y) / (q.y - p.y); out.push({ x: p.x + (q.x - p.x) * k, y: Y }); }
    }
    let s = 0;
    for (let i = 0; i < out.length; i++) { const p = out[i], q = out[(i + 1) % out.length]; s += p.x * q.y - q.x * p.y; }
    return Math.abs(s) / 2;
  }
  function vesselLevel(shape, a, area) {
    const pts = shape.map(p => rot2(p[0], p[1], a));
    let lo = Infinity, hi = -Infinity;
    pts.forEach(p => { lo = Math.min(lo, p.y); hi = Math.max(hi, p.y); });
    if (area <= 0.5) return hi;
    for (let it = 0; it < 26; it++) { const mid = (lo + hi) / 2; if (polyAreaBelow(pts, mid) > area) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  function vesselTiltFor(shape, lip, area) {
    const reaches = th => { const q = rot2(lip[0], lip[1], th); return vesselLevel(shape, th, area) <= q.y + 0.5; };
    if (reaches(0.18)) return 0.18;
    let lo = 0.18, hi = 1.76;
    if (!reaches(hi)) return hi;
    for (let it = 0; it < 22; it++) { const mid = (lo + hi) / 2; if (reaches(mid)) hi = mid; else lo = mid; }
    return hi;
  }
  function chordAtY(pts, Y) {
    const xs = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      if ((p.y <= Y && q.y > Y) || (q.y <= Y && p.y > Y)) xs.push(p.x + (q.x - p.x) * ((Y - p.y) / (q.y - p.y)));
    }
    if (xs.length < 2) return null;
    xs.sort((m, n) => m - n); return [xs[0], xs[xs.length - 1]];
  }
  /* 試管內腔多邊形：原點＝管口中心、+y 往管底；右緣＝倒液管口 */
  const TSH = (function () {
    const R = TUBE.R, H = TUBE.H, ri = R - 3, sh = [[-ri, 2], [ri, 2], [ri, H - 3 - ri]];
    for (let k = 1; k <= 9; k++) { const th = (k / 10) * Math.PI; sh.push([Math.cos(th) * ri, H - 3 - ri + Math.sin(th) * ri]); }
    sh.push([-ri, H - 3 - ri]);
    const full = polyAreaBelow(sh.map(p => ({ x: p[0], y: p[1] })), -1e9);
    return { shape: sh, ri, innerLip: [ri, 2], outerLip: [R + 3, -1], full };
  })();
  const A0 = TSH.full * ML.LEVEL;                          /* B 管約 1/3 管 */
  const tubeTiltFor = area => vesselTiltFor(TSH.shape, TSH.innerLip, area);
  const TH0 = tubeTiltFor(A0) + 0.015;                     /* 開始倒的傾角（約 84°） */

  /* ══════════════ 玻璃棒（同 chem1_cross） ══════════════ */
  function glassRod(c, x0, y0, x1, y1, a) {
    C3.withA(c, a == null ? 1 : a, () => {
      c.lineCap = 'round';
      c.strokeStyle = 'rgba(200,230,245,0.35)'; c.lineWidth = 7; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
      c.strokeStyle = 'rgba(230,248,255,0.85)'; c.lineWidth = 1.4;
      const nx = -(y1 - y0), ny = x1 - x0, nl = Math.hypot(nx, ny) || 1, ox = nx / nl * 3.2, oy = ny / nl * 3.2;
      c.beginPath(); c.moveTo(x0 + ox, y0 + oy); c.lineTo(x1 + ox, y1 + oy); c.moveTo(x0 - ox, y0 - oy); c.lineTo(x1 - ox, y1 - oy); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x0 + ox * 0.3, y0 + oy * 0.3); c.lineTo(x1 + ox * 0.3, y1 + oy * 0.3); c.stroke();
    });
  }

  /* ══════════════ 傾斜試管（畫風同 C2Mno2.tube；液面永遠水平） ══════════════ */
  function tubeTilted(c, ox, oy, ang, area, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return null;
    const R = TUBE.R, H = TUBE.H, ri = TSH.ri, t = o.t || 0;
    const outer = () => { c.beginPath(); c.moveTo(-R, 0); c.lineTo(-R, H - R); c.arc(0, H - R, R, Math.PI, 0, true); c.lineTo(R, 0); c.closePath(); };
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.save(); c.translate(ox, oy); c.rotate(ang); outer(); c.fillStyle = COLS.glassFill; c.fill(); c.restore();
    let surf = null;
    if (area > 2) {
      const wp = TSH.shape.map(p => { const q = rot2(p[0], p[1], ang); return { x: ox + q.x, y: oy + q.y }; });
      surf = oy + vesselLevel(TSH.shape, ang, area);
      c.save(); c.beginPath(); wp.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.clip();
      const lg = c.createLinearGradient(0, surf, 0, surf + 40);
      lg.addColorStop(0, o.liqTop || COLS.liqBTop); lg.addColorStop(1, o.liq || COLS.liqB);
      c.fillStyle = lg; c.fillRect(ox - H - 40, surf, 2 * H + 80, 2 * H);
      if (o.specks !== false) {                           /* 懸浮的黑色粉末 */
        for (let i = 0; i < 22; i++) {
          const lx = (hash(i * 3.1 + 1) * 2 - 1) * (ri - 3) + Math.sin(t * 1.3 + i) * 2, ly = 6 + hash(i * 7.7 + 2) * (H - 14);
          const q = rot2(lx, ly, ang), wx = ox + q.x, wy = oy + q.y;
          if (wy < surf + 2) continue;
          c.fillStyle = 'rgba(38,42,44,0.9)'; c.fillRect(wx - 1.3, wy - 1.3, 2.6, 2.6);
        }
      }
      const ch = chordAtY(wp, surf + 0.8);
      if (ch) {
        const mx = (ch[0] + ch[1]) / 2, rx = Math.max(2, (ch[1] - ch[0]) / 2), ry = Math.min(5, rx * 0.16);
        c.fillStyle = 'rgba(170,180,182,0.45)'; c.beginPath(); c.ellipse(mx, surf + 0.8, rx, ry, 0, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(230,240,240,0.85)'; c.lineWidth = 1.5; c.stroke();
      }
      c.restore();
    }
    /* 玻璃外壁＋外翻唇（同 C2Mno2.tube） */
    c.save(); c.translate(ox, oy); c.rotate(ang);
    c.strokeStyle = MC.glass; c.lineWidth = 2.6; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-R - 3, -1); c.quadraticCurveTo(-R, 0, -R, 5); c.lineTo(-R, H - R); c.arc(0, H - R, R, Math.PI, 0, true);
    c.lineTo(R, 5); c.quadraticCurveTo(R, 0, R + 3, -1); c.stroke();
    c.strokeStyle = 'rgba(225,245,255,0.5)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, -1, R + 3, 3.4, 0, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(225,245,255,0.22)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(-ri, 4); c.lineTo(-ri, H - 3 - ri); c.moveTo(ri, 4); c.lineTo(ri, H - 3 - ri); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.16)'; W5.rr(c, -R + 5, 14, 4, H - 46, 2); c.fill();
    c.restore();
    c.restore();
    return surf;
  }

  /* ══════════════ 沿玻璃棒倒液（O2.pourAlongRod 改寫：試管用，AGENTS 3.2 四點） ══════════════
     1 順時針傾斜（ang>0）：管底在左上、管口在右下；2 管口外翻唇固定貼在玻璃棒接觸點 P，繞 P 轉；
     3 液面永遠水平：面積守恆二分法求液面，傾角＝max(液面剛好到管口的最小傾角, 依倒出量加大的傾角)，剩越少傾角越大；
     4 液流從 P 緊貼玻璃棒流到 endY（不懸空、不拋射）。 */
  function pourAlongRod(c, o) {
    const alpha = o.a == null ? 1 : o.a; if (alpha <= 0.02) return null;
    const rod = o.rod || ROD, uLip = o.uLip == null ? ULIP : o.uLip;
    const Pp = { x: lerp(rod.tx, rod.bx, uLip), y: lerp(rod.ty, rod.by, uLip) };
    const a0 = (o.fill0 == null ? ML.LEVEL : o.fill0) * TSH.full;
    const th0 = o.fill0 == null ? TH0 : tubeTiltFor(a0) + 0.015;
    const app = clamp01(o.app == null ? 1 : o.app), pour = clamp01(o.pour || 0), back = clamp01(o.back || 0);
    const from = o.from || { x: Pp.x - 200, y: Pp.y + 60, ang: 0.15 }, to = o.to || from;
    const anchor = ang => { const q = rot2(TSH.outerLip[0], TSH.outerLip[1], ang); return { x: Pp.x - q.x, y: Pp.y - q.y }; };
    let ang, ox, oy, area;
    if (back > 0) {
      const e = ease(back), aEnd = Math.max(tubeTiltFor(0.5) + 0.015, ANG_END);
      ang = lerp(aEnd, to.ang, e); const an = anchor(aEnd);
      ox = lerp(an.x, to.x, e); oy = lerp(an.y, to.y, e) - Math.sin(Math.PI * e) * 30; area = 0;
    } else if (pour > 0) {
      area = a0 * (1 - pour);
      ang = Math.max(area > 1 ? tubeTiltFor(area) + 0.015 : 0, lerp(th0, ANG_END, pour));
      const an = anchor(ang); ox = an.x; oy = an.y;
    } else {
      const e = ease(app); area = a0;
      ang = lerp(from.ang, th0, e); const an = anchor(ang);
      ox = lerp(from.x, an.x, e); oy = lerp(from.y, an.y, e) - Math.sin(Math.PI * e) * 26;
    }
    c.save(); c.globalAlpha *= Math.min(1, alpha);
    if (o.drawRod !== false) glassRod(c, rod.tx, rod.ty, rod.bx, rod.by, 1);
    const flowing = app >= 0.999 && back <= 0 && pour > 0.01 && pour < 0.985;
    if (flowing && o.endY != null) {
      const uEnd = clamp01((o.endY - rod.ty) / (rod.by - rod.ty));
      const ex = lerp(rod.tx, rod.bx, uEnd), ey = lerp(rod.ty, rod.by, uEnd);
      const dx = rod.bx - rod.tx, dy = rod.by - rod.ty, ln = Math.hypot(dx, dy) || 1;
      const nx = dy / ln * 2.2, ny = -dx / ln * 2.2;      /* 偏向玻璃棒下側 */
      const nn = ny < 0 ? -1 : 1, ux = nx * nn, uy = ny * nn;
      c.strokeStyle = o.liqTop || COLS.liqBTop; c.lineWidth = 4.4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(Pp.x + ux, Pp.y + uy + 1); c.lineTo(ex + ux, ey + uy); c.stroke();
      c.fillStyle = 'rgba(205,214,214,0.9)';
      const tt = o.t || 0;
      for (let i = 0; i < 5; i++) { const q = (tt * 1.6 + i / 5) % 1; c.beginPath(); c.arc(lerp(Pp.x + ux, ex + ux, q), lerp(Pp.y + uy + 1, ey + uy, q), 1.9, 0, TAU); c.fill(); }
    }
    tubeTilted(c, ox, oy, ang, area, { t: o.t, liq: o.liq, liqTop: o.liqTop, specks: o.specks });
    c.restore();
    return { P: Pp, ox, oy, ang, flowing, area };
  }

  /* ══════════════ 鐵架＋鐵環 ══════════════ */
  function stand(c, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const fx = o.fx == null ? FIL.x : o.fx, ry = FIL.ringY, rr = FIL.ringR;
    C3.withA(c, a, () => {
      if (o.part !== 'front') {
        /* 底座 */
        const g = c.createLinearGradient(0, STAND.plateTop, 0, BENCH); g.addColorStop(0, COLS.iron); g.addColorStop(1, COLS.ironDark);
        c.fillStyle = g; W5.rr(c, STAND.x0, STAND.plateTop, STAND.x1 - STAND.x0, BENCH - STAND.plateTop, 3); c.fill();
        c.fillStyle = 'rgba(230,240,242,0.35)'; c.fillRect(STAND.x0 + 3, STAND.plateTop, STAND.x1 - STAND.x0 - 6, 1.6);
        /* 直棒 */
        const rg = c.createLinearGradient(STAND.rodX - 5, 0, STAND.rodX + 5, 0);
        rg.addColorStop(0, COLS.ironDark); rg.addColorStop(0.45, COLS.ironHi); rg.addColorStop(1, COLS.ironDark);
        c.fillStyle = rg; c.fillRect(STAND.rodX - 4.5, STAND.rodTop, 9, STAND.plateTop - STAND.rodTop);
        c.fillStyle = COLS.ironDark; W5.rr(c, STAND.rodX - 6, STAND.rodTop - 4, 12, 6, 2); c.fill();
        /* 鐵環後半 */
        c.strokeStyle = COLS.ironDark; c.lineWidth = 4.5;
        c.beginPath(); c.ellipse(fx, ry, rr, 8, 0, Math.PI, TAU); c.stroke();
        /* 橫桿＋固定夾 */
        c.fillStyle = COLS.iron; c.fillRect(fx + rr - 1, ry - 2.5, STAND.rodX - fx - rr, 5);
        c.fillStyle = COLS.ironDark; W5.rr(c, STAND.rodX - 9, ry - 11, 18, 22, 3); c.fill();
        c.strokeStyle = 'rgba(220,230,232,0.45)'; c.lineWidth = 1; c.stroke();
        c.fillStyle = COLS.iron; c.fillRect(STAND.rodX + 9, ry - 2, 10, 4);
        c.beginPath(); c.arc(STAND.rodX + 21, ry, 4.5, 0, TAU); c.fill();
      }
      if (o.part !== 'back') {
        c.strokeStyle = COLS.iron; c.lineWidth = 4.5;
        c.beginPath(); c.ellipse(fx, ry, rr, 8, 0, 0, Math.PI); c.stroke();
        c.strokeStyle = 'rgba(230,240,242,0.5)'; c.lineWidth = 1.2;
        c.beginPath(); c.ellipse(fx, ry + 1, rr, 8, 0, 0.3, Math.PI - 0.3); c.stroke();
      }
    });
  }

  /* ══════════════ 漏斗（60°，斜切管尖長邊在左） ══════════════ */
  function funnel(c, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const x = FIL.x, top = FIL.top, R = FIL.R, nk = FIL.neck, sr = FIL.stemR, tipL = FIL.tip, tipR = FIL.tip - 9;
    C3.withA(c, a, () => {
      if (o.part !== 'front') {
        c.fillStyle = COLS.glassFill;
        c.beginPath(); c.moveTo(x - R, top); c.lineTo(x - sr - 1, nk); c.lineTo(x - sr, tipL); c.lineTo(x + sr, tipR); c.lineTo(x + sr + 1, nk); c.lineTo(x + R, top); c.closePath(); c.fill();
        const sl = clamp01(o.stemLiq || 0);
        if (sl > 0.01) { c.fillStyle = W5.rgba('#cfe9f7', 0.55 * sl); c.fillRect(x - sr + 2, nk - 2, 2 * sr - 4, tipL - nk - 3); }
      }
      if (o.part !== 'back') {
        c.strokeStyle = COLS.glass; c.lineWidth = 2.4; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(x - R, top); c.lineTo(x - sr - 1, nk); c.lineTo(x - sr, tipL); c.lineTo(x + sr, tipR); c.lineTo(x + sr + 1, nk); c.lineTo(x + R, top); c.stroke();
        c.strokeStyle = 'rgba(225,246,255,0.75)'; c.lineWidth = 2;
        c.beginPath(); c.ellipse(x, top, R, R * 0.17, 0, 0, TAU); c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.18)';
        c.beginPath(); c.moveTo(x + R - 12, top + 6); c.lineTo(x + R - 7, top + 6); c.lineTo(x + sr + 3, nk - 6); c.lineTo(x + sr + 1, nk - 10); c.closePath(); c.fill();
      }
    });
  }

  /* ══════════════ 濾紙圓錐（三層在左） ══════════════ */
  function paperCone(c, cx, topY, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const sq = clamp01(o.sq || 0), hw = PAPER_HW * (1 + 0.18 * sq), h = PAPER_H * (1 - sq) + 3 * sq, tip = topY + h;
    const dep = clamp01(o.dep || 0), wet = clamp01(o.wet == null ? 0 : o.wet), t = o.t || 0;
    const halfAt = y => hw * clamp01((tip - y) / h);
    C3.withA(c, a, () => {
      const path = () => { c.beginPath(); c.moveTo(cx - hw, topY); c.lineTo(cx - 3, tip - 3); c.quadraticCurveTo(cx, tip + 1, cx + 3, tip - 3); c.lineTo(cx + hw, topY); c.closePath(); };
      path(); c.fillStyle = wet > 0.05 ? 'rgba(214,222,222,0.34)' : COLS.paper; c.fill();
      /* 三層那一邊（左）比較不透明 */
      c.fillStyle = 'rgba(244,246,240,0.20)';
      c.beginPath(); c.moveTo(cx - hw, topY); c.lineTo(cx - hw * 0.35, topY + 2); c.lineTo(cx, tip - 2); c.closePath(); c.fill();
      /* 黑色粉末（從錐尖往上積） */
      if (dep > 0.01) {
        c.save(); path(); c.clip();
        const dh = (10 + 30 * dep) * (1 - sq * 0.85), y0 = tip - dh;
        c.fillStyle = COLS.mno2; c.beginPath(); c.moveTo(cx - halfAt(y0) - 2, y0);
        for (let k = 0; k <= 10; k++) { const xx = cx - halfAt(y0) + 2 * halfAt(y0) * k / 10; c.lineTo(xx, y0 + Math.sin(k * 2.1 + 1) * 1.6); }
        c.lineTo(cx + 3, tip + 2); c.lineTo(cx - 3, tip + 2); c.closePath(); c.fill();
        c.strokeStyle = COLS.mno2Rim; c.lineWidth = 1; c.stroke();
        /* 壁上零星粉末 */
        const n = Math.round(26 * dep);
        for (let i = 0; i < n; i++) {
          const yy = y0 - hash(i * 2.3 + 4) * 12 * dep, s = hash(i * 5.1) < 0.5 ? -1 : 1, hx = halfAt(yy) * (0.55 + 0.4 * hash(i * 3.9));
          c.fillStyle = 'rgba(52,58,60,0.9)'; c.fillRect(cx + s * hx - 1.2, yy - 1.2, 2.4, 2.4);
        }
        if (wet > 0.05) {                                 /* 濕亮反光 */
          c.fillStyle = 'rgba(255,255,255,' + (0.35 * wet * (0.6 + 0.4 * Math.sin(t * 2.2))).toFixed(2) + ')';
          c.beginPath(); c.ellipse(cx - 4, y0 + dh * 0.35, 4, 1.8, -0.3, 0, TAU); c.fill();
        }
        c.restore();
      }
      /* 邊線、摺線、紙緣 */
      c.strokeStyle = COLS.paperEdge; c.lineWidth = 1.6; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(cx - hw, topY); c.lineTo(cx - 3, tip - 3); c.quadraticCurveTo(cx, tip + 1, cx + 3, tip - 3); c.lineTo(cx + hw, topY); c.stroke();
      c.strokeStyle = 'rgba(236,240,232,0.55)'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(cx - hw * 0.62, topY + 3); c.lineTo(cx - 1, tip - 3); c.moveTo(cx - hw * 0.3, topY + 4); c.lineTo(cx, tip - 3); c.stroke();
      c.strokeStyle = COLS.paperEdge; c.lineWidth = 1.5;
      c.beginPath(); c.ellipse(cx, topY, hw, Math.max(2, hw * 0.17), 0, 0, TAU); c.stroke();
    });
  }
  /* 漏斗內液體（濾紙內，水平液面） */
  function funnelLiquid(c, ys, o) {
    o = o || {}; if (ys >= FIL.apex - 2) return;
    const r = rPaper(ys) - 1, x = FIL.x;
    c.save();
    c.fillStyle = o.col || COLS.funLiq;
    c.beginPath(); c.moveTo(x - r, ys); c.lineTo(x - 2, FIL.apex - 2); c.lineTo(x + 2, FIL.apex - 2); c.lineTo(x + r, ys); c.closePath(); c.fill();
    c.fillStyle = 'rgba(150,160,162,0.55)'; c.beginPath(); c.ellipse(x, ys, r, Math.max(1.5, r * 0.15), 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(225,236,236,0.8)'; c.lineWidth = 1.3; c.stroke();
    c.restore();
  }
  const funnelLevel = V => FIL.apex - 52 * Math.sqrt(clamp01(V / 0.5));
  /* 濾液從管尖沿燒杯內壁流下（不懸空） */
  function filtrateFilm(c, x, y0, y1, t, k) {
    if (k <= 0.02 || y1 <= y0) return;
    c.save();
    c.strokeStyle = W5.rgba('#d6eefa', 0.55 * k); c.lineWidth = 2.6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke();
    c.fillStyle = W5.rgba('#f2fbff', 0.9 * k);
    for (let i = 0; i < 3; i++) { const q = (t * 0.9 + i / 3) % 1; c.beginPath(); c.arc(x + 0.5, lerp(y0, y1, q * q), 1.8, 0, TAU); c.fill(); }
    c.restore();
  }

  /* ══════════════ 烘箱 ══════════════ */
  function oven(c, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const d = OV.door, heat = clamp01(o.heat || 0), t = o.t || 0, open = clamp01(o.open || 0);
    C3.withA(c, a, () => {
      /* 腳＋機身 */
      c.fillStyle = '#5d6864'; c.fillRect(OV.x0 + 14, OV.y1, 18, OV.feet - OV.y1); c.fillRect(OV.x1 - 32, OV.y1, 18, OV.feet - OV.y1);
      const bg = c.createLinearGradient(OV.x0, 0, OV.x1, 0); bg.addColorStop(0, '#aeb8b4'); bg.addColorStop(0.5, '#cdd5d2'); bg.addColorStop(1, '#9fa9a5');
      c.fillStyle = bg; W5.rr(c, OV.x0, OV.top, OV.x1 - OV.x0, OV.y1 - OV.top, 8); c.fill();
      c.strokeStyle = 'rgba(40,52,48,0.7)'; c.lineWidth = 1.5; c.stroke();
      /* 控制列：指示燈、溫度顯示、旋鈕 */
      c.fillStyle = '#26322e'; W5.rr(c, OV.x0 + 8, OV.top + 6, OV.x1 - OV.x0 - 16, 36, 6); c.fill();
      const lampOn = heat > 0.02, pulse = 0.75 + 0.25 * Math.sin(t * 5);
      if (lampOn) W5.glow(c, OV.x0 + 28, OV.top + 24, 18, '#ff7a3d', 0.6 * heat * pulse);
      c.fillStyle = lampOn ? C3.mixHex('#6b3a26', '#ff8a4a', heat * pulse) : '#4a3328';
      c.beginPath(); c.arc(OV.x0 + 28, OV.top + 24, 6.5, 0, TAU); c.fill();
      c.fillStyle = '#0c1a15'; W5.rr(c, OV.x0 + 60, OV.top + 10, 112, 28, 4); c.fill();
      c.save(); const prev = W5.debug; W5.debug = false;
      W5.label(c, Math.round(o.temp == null ? 25 : o.temp) + ' °C', OV.x0 + 164, OV.top + 24, lampOn ? '#ffb070' : '#9fdcb8', 22, 'right', true);
      W5.debug = prev; c.restore();
      if (W5.debug) W5.boxes.push({ str: 'temp', x0: OV.x0 + 64, y0: OV.top + 12, x1: OV.x0 + 168, y1: OV.top + 36, size: 22 });
      c.fillStyle = '#8b9692'; c.beginPath(); c.arc(OV.x1 - 30, OV.top + 24, 10, 0, TAU); c.fill();
      c.strokeStyle = '#26322e'; c.lineWidth = 2; c.beginPath(); c.moveTo(OV.x1 - 30, OV.top + 24); c.lineTo(OV.x1 - 30 + 7 * Math.cos(-2.2 + 1.8 * heat), OV.top + 24 + 7 * Math.sin(-2.2 + 1.8 * heat)); c.stroke();
      /* 內腔（透視：後牆內縮） */
      c.fillStyle = '#1b2723'; c.fillRect(d.x0, d.y0, d.x1 - d.x0, d.y1 - d.y0);
      c.fillStyle = '#24312c'; c.fillRect(d.x0 + 18, d.y0 + 14, d.x1 - d.x0 - 36, d.y1 - d.y0 - 28);
      c.strokeStyle = 'rgba(160,176,170,0.25)'; c.lineWidth = 1;
      [[d.x0, d.y0, d.x0 + 18, d.y0 + 14], [d.x1, d.y0, d.x1 - 18, d.y0 + 14], [d.x0, d.y1, d.x0 + 18, d.y1 - 14], [d.x1, d.y1, d.x1 - 18, d.y1 - 14]].forEach(q => { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); });
      if (heat > 0.02) {
        c.fillStyle = W5.rgba('#ff7a3d', 0.10 * heat); c.fillRect(d.x0, d.y0, d.x1 - d.x0, d.y1 - d.y0);
        /* 加熱管 */
        c.strokeStyle = C3.mixHex('#5a4036', '#ff7a3d', heat * pulse); c.lineWidth = 3;
        c.beginPath(); for (let k = 0; k <= 12; k++) { const xx = lerp(d.x0 + 22, d.x1 - 22, k / 12); c.lineTo(xx, d.y1 - 12 + (k % 2 ? -5 : 5)); } c.stroke();
        /* 熱氣 */
        c.save(); c.beginPath(); c.rect(d.x0, d.y0, d.x1 - d.x0, d.y1 - d.y0); c.clip();
        c.strokeStyle = W5.rgba('#ffb070', 0.28 * heat); c.lineWidth = 1.6;
        for (let i = 0; i < 4; i++) {
          const q = (t * 0.35 + i / 4) % 1, xb = lerp(d.x0 + 36, d.x1 - 36, (i + 0.5) / 4), yb = lerp(d.y1 - 24, d.y0 + 20, q);
          c.beginPath(); for (let k = 0; k <= 8; k++) c.lineTo(xb + Math.sin(k * 0.9 + t * 3 + i) * 5, yb - k * 6); c.stroke();
        }
        c.restore();
      } else {
        c.strokeStyle = 'rgba(120,110,100,0.6)'; c.lineWidth = 3;
        c.beginPath(); for (let k = 0; k <= 12; k++) { const xx = lerp(d.x0 + 22, d.x1 - 22, k / 12); c.lineTo(xx, d.y1 - 12 + (k % 2 ? -5 : 5)); } c.stroke();
      }
      /* 網架 */
      c.strokeStyle = 'rgba(200,210,206,0.75)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(d.x0 + 6, OV.shelfY); c.lineTo(d.x1 - 6, OV.shelfY); c.stroke();
      c.lineWidth = 1; for (let xx = d.x0 + 14; xx < d.x1 - 6; xx += 16) { c.beginPath(); c.moveTo(xx, OV.shelfY - 3); c.lineTo(xx + 6, OV.shelfY + 3); c.stroke(); }
      /* 內容物 */
      if (o.inside) o.inside(c);
      /* 門（鉸鏈在左） */
      const phi = open * 95 * Math.PI / 180, W = d.x1 - d.x0, fx = d.x0 + W * Math.cos(phi), gr = 16 * Math.sin(phi);
      const quad = (u0, v0, u1, v1) => {   /* 門面上 (u,v) 0..1 對應到畫面 */
        const pt = (u, v) => { const x = lerp(d.x0, fx, u), yt = lerp(d.y0, d.y0 - gr, u), yb = lerp(d.y1, d.y1 + gr, u); return [x, lerp(yt, yb, v)]; };
        const p = [pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1)];
        c.beginPath(); c.moveTo(p[0][0], p[0][1]); p.slice(1).forEach(q => c.lineTo(q[0], q[1])); c.closePath();
      };
      const quadPath = (u0, v0, u1, v1) => {   /* 同 quad，但不開新路徑（給 evenodd 挖窗） */
        const pt = (u, v) => { const x = lerp(d.x0, fx, u), yt = lerp(d.y0, d.y0 - gr, u), yb = lerp(d.y1, d.y1 + gr, u); return [x, lerp(yt, yb, v)]; };
        const p = [pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1)];
        c.moveTo(p[0][0], p[0][1]); p.slice(1).forEach(q => c.lineTo(q[0], q[1])); c.closePath();
      };
      const dg = c.createLinearGradient(d.x0, 0, d.x1, 0); dg.addColorStop(0, '#9aa5a1'); dg.addColorStop(1, '#c2cbc7');
      const hasWin = Math.cos(phi) > 0.15;
      c.beginPath(); quadPath(0, 0, 1, 1); if (hasWin) quadPath(0.12, 0.08, 0.88, 0.86);
      c.fillStyle = open > 0.5 ? '#7e8985' : dg; c.fill('evenodd');
      quad(0, 0, 1, 1); c.strokeStyle = 'rgba(40,52,48,0.8)'; c.lineWidth = 1.5; c.stroke();
      if (hasWin) {
        quad(0.12, 0.08, 0.88, 0.86); c.fillStyle = 'rgba(150,190,200,0.10)'; c.fill();
        c.strokeStyle = '#4f5a56'; c.lineWidth = 3; c.stroke();
        c.save(); quad(0.12, 0.08, 0.88, 0.86); c.clip();
        c.fillStyle = 'rgba(255,255,255,0.10)'; c.beginPath(); c.moveTo(d.x0 + 30, d.y0); c.lineTo(d.x0 + 60, d.y0); c.lineTo(d.x0 + 10, d.y1); c.lineTo(d.x0 - 20, d.y1); c.closePath(); c.fill();
        c.restore();
        /* 把手 */
        quad(0.9, 0.3, 0.95, 0.6); c.fillStyle = '#4f5a56'; c.fill();
      }
    });
  }
  function ovenClock(c, x, y, ang, a) {
    C3.withA(c, a, () => {
      c.fillStyle = 'rgba(11,26,21,0.9)'; c.beginPath(); c.arc(x, y, 34, 0, TAU); c.fill();
      c.strokeStyle = COLS.eq; c.lineWidth = 3; c.stroke();
      c.strokeStyle = 'rgba(255,224,102,0.6)'; c.lineWidth = 2;
      for (let k = 0; k < 12; k++) { const q = k / 12 * TAU; c.beginPath(); c.moveTo(x + Math.cos(q) * 27, y + Math.sin(q) * 27); c.lineTo(x + Math.cos(q) * 31, y + Math.sin(q) * 31); c.stroke(); }
      c.strokeStyle = COLS.white; c.lineCap = 'round';
      c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ang / 12 - Math.PI / 2) * 16, y + Math.sin(ang / 12 - Math.PI / 2) * 16); c.stroke();
      c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ang - Math.PI / 2) * 24, y + Math.sin(ang - Math.PI / 2) * 24); c.stroke();
      c.fillStyle = COLS.eq; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill();
    });
  }

  /* ══════════════ 表玻璃、攤開的濾紙 ══════════════ */
  function watchGlass(c, x, y, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    C3.withA(c, a, () => {
      c.fillStyle = 'rgba(185,228,244,0.14)';
      c.beginPath(); c.moveTo(x - 56, y - 10); c.quadraticCurveTo(x, y + 6, x + 56, y - 10); c.closePath(); c.fill();
      c.strokeStyle = COLS.glass; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(x - 56, y - 10); c.quadraticCurveTo(x, y + 6, x + 56, y - 10); c.stroke();
      c.strokeStyle = 'rgba(225,246,255,0.55)'; c.lineWidth = 1.4;
      c.beginPath(); c.ellipse(x, y - 10, 56, 6, 0, 0, TAU); c.stroke();
    });
  }
  function paperDisk(c, x, y, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const dep = clamp01(o.dep == null ? 1 : o.dep), wet = clamp01(o.wet || 0), t = o.t || 0;
    C3.withA(c, a, () => {
      c.fillStyle = wet > 0.05 ? C3.mixHex('#e9ebe4', '#b9c1c0', wet) : COLS.paperSolid;
      c.beginPath(); c.ellipse(x, y - 11, 50, 7.5, 0, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(150,160,156,0.8)'; c.lineWidth = 1; c.stroke();
      c.strokeStyle = 'rgba(150,160,156,0.55)'; c.beginPath(); c.moveTo(x - 50, y - 11); c.lineTo(x + 50, y - 11); c.moveTo(x - 30, y - 17); c.lineTo(x + 30, y - 5); c.stroke();
      if (dep > 0.01) pile(c, x, y - 11, dep, { wet, t, w: 26 });
    });
  }
  function pile(c, x, y, f, o) {
    o = o || {}; f = clamp01(f); if (f <= 0.01) return;
    const w = (o.w || 22) * Math.sqrt(f), h = (o.h || 9) * Math.sqrt(f), wet = clamp01(o.wet || 0), t = o.t || 0;
    c.save();
    c.fillStyle = wet > 0.05 ? C3.mixHex(COLS.mno2Dry, '#2a3032', wet) : COLS.mno2Dry;
    c.beginPath(); c.moveTo(x - w, y + 1);
    for (let k = 0; k <= 12; k++) { const q = k / 12, xx = x - w + 2 * w * q; c.lineTo(xx, y + 1 - h * Math.sin(Math.PI * q) * (0.85 + 0.15 * Math.sin(k * 2.7))); }
    c.closePath(); c.fill();
    c.strokeStyle = COLS.mno2Rim; c.lineWidth = 1; c.stroke();
    for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(30,34,36,0.9)'; const q = hash(i * 4.1 + 3); c.fillRect(x - w * 0.8 + 1.6 * w * q, y - h * 0.5 * hash(i * 2.2) - 1, 2, 2); }
    if (wet > 0.05) { c.fillStyle = 'rgba(255,255,255,' + (0.4 * wet * (0.6 + 0.4 * Math.sin(t * 2.4))).toFixed(2) + ')'; c.beginPath(); c.ellipse(x - w * 0.25, y - h * 0.55, w * 0.22, 1.6, 0, 0, TAU); c.fill(); }
    c.restore();
  }

  /* ══════════════ 電子天平、稱量紙 ══════════════ */
  function weighPaper(c, x, y, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    C3.withA(c, a, () => {
      c.fillStyle = '#f1f1ea'; c.beginPath(); c.moveTo(x - 62, y); c.lineTo(x, y - 10); c.lineTo(x + 62, y); c.lineTo(x, y + 10); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(140,150,146,0.85)'; c.lineWidth = 1.1; c.stroke();
      c.strokeStyle = 'rgba(160,168,164,0.7)'; c.beginPath(); c.moveTo(x - 62, y); c.lineTo(x + 62, y); c.moveTo(x, y - 10); c.lineTo(x, y + 10); c.stroke();
    });
  }
  function balance(c, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const B = BAL, press = clamp01(o.press || 0), fl = clamp01(o.flash || 0), on = o.on !== false;
    C3.withA(c, a, () => {
      /* 機身上面＋前面 */
      c.fillStyle = '#bfc8c5'; c.beginPath(); c.moveTo(B.x0 + 14, B.top - 12); c.lineTo(B.x1 - 14, B.top - 12); c.lineTo(B.x1, B.top); c.lineTo(B.x0, B.top); c.closePath(); c.fill();
      const fg = c.createLinearGradient(0, B.top, 0, B.bot); fg.addColorStop(0, '#dfe5e2'); fg.addColorStop(1, '#aab4b0');
      c.fillStyle = fg; W5.rr(c, B.x0, B.top, B.x1 - B.x0, B.bot - B.top, 6); c.fill();
      c.strokeStyle = 'rgba(40,52,48,0.7)'; c.lineWidth = 1.4; c.stroke();
      /* 秤盤支柱＋秤盤 */
      c.fillStyle = '#8f9a96'; c.fillRect(B.cx - 7, B.panY + 2, 14, B.top - 12 - B.panY);
      c.fillStyle = '#9aa6aa'; c.beginPath(); c.ellipse(B.cx, B.panY + 4, B.panR, 13, 0, 0, Math.PI); c.fill();
      c.fillRect(B.cx - B.panR, B.panY, 2 * B.panR, 4);
      const pg = c.createLinearGradient(B.cx - B.panR, 0, B.cx + B.panR, 0); pg.addColorStop(0, '#c9d2d6'); pg.addColorStop(0.5, '#eef3f5'); pg.addColorStop(1, '#b7c1c5');
      c.fillStyle = pg; c.beginPath(); c.ellipse(B.cx, B.panY, B.panR, 13, 0, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(80,92,96,0.7)'; c.lineWidth = 1.2; c.stroke();
      if (o.t != null) {                                   /* 秤盤反光慢慢移動 */
        const gx = B.cx - B.panR + 20 + ((o.t * 22) % (2 * B.panR - 40));
        c.save(); c.beginPath(); c.ellipse(B.cx, B.panY, B.panR, 13, 0, 0, TAU); c.clip();
        c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(gx - 6, B.panY - 14, 12, 28); c.restore();
      }
      /* 顯示窗 */
      const D = B.disp;
      if (fl > 0.02) W5.glow(c, (D.x0 + D.x1) / 2, (D.y0 + D.y1) / 2, 70, '#9df0b8', 0.35 * fl);
      c.fillStyle = '#0f1d18'; W5.rr(c, D.x0, D.y0, D.x1 - D.x0, D.y1 - D.y0, 5); c.fill();
      c.strokeStyle = '#56625e'; c.lineWidth = 2; c.stroke();
      if (on) {
        const str = (o.reading == null ? 0 : o.reading).toFixed(2) + ' g';
        const prev = W5.debug; W5.debug = false;
        W5.label(c, str, D.x1 - 12, (D.y0 + D.y1) / 2 + 1, '#9df0b8', 26, 'right', true);
        W5.debug = prev;
        if (W5.debug) W5.boxes.push({ str: 'reading', x0: D.x0 + 8, y0: D.y0 + 2, x1: D.x1 - 8, y1: D.y1 - 2, size: 26 });
      }
      /* 電源鈕＋燈 */
      c.fillStyle = '#6d7874'; c.beginPath(); c.arc(B.x0 + 30, (D.y0 + D.y1) / 2, 10, 0, TAU); c.fill();
      c.fillStyle = on ? '#4ade80' : '#355a44'; c.beginPath(); c.arc(B.x0 + 54, (D.y0 + D.y1) / 2, 4, 0, TAU); c.fill();
      /* 歸零鍵（按下時往下 3 px、變亮） */
      const K = B.tare, dy = 3 * press;
      c.fillStyle = C3.mixHex('#3e6f8a', '#5fb0d8', press); W5.rr(c, K.x0, K.y0 + dy, K.x1 - K.x0, K.y1 - K.y0, 6); c.fill();
      c.strokeStyle = '#26475a'; c.lineWidth = 1.4; c.stroke();
      T(c, 1, L('歸零', 'TARE'), (K.x0 + K.x1) / 2, (K.y0 + K.y1) / 2 + dy, '#f6f3ea', 22, 'center', false);
    });
  }

  /* ══════════════ 說明卡 ══════════════ */
  const STAGES = [['過濾', 'Filter'], ['烘乾', 'Dry'], ['秤重', 'Weigh'], ['再用', 'Reuse']];
  function stageCard(c, s, sweep) {
    C3.panel(c, STG.x, STG.y, STG.w, STG.h, { bg: 'rgba(11,26,21,0.85)' });
    const strs = STAGES.map(p => L(p[0], p[1])), tws = strs.map(x => W5.tw(c, x, 22, false)), gap = 18;
    const pad = Math.max(8, Math.min(12, (STG.w - 24 - tws.reduce((m, w) => m + w, 0) - 3 * gap) / 8)), ws = tws.map(w => w + 2 * pad);
    const total = ws.reduce((m, w) => m + w, 0) + gap * 3, y = STG.y + STG.h / 2;
    let x = STG.x + (STG.w - total) / 2;
    strs.forEach((str, i) => {
      const cur = i + 1 === s.n, sw = sweep ? sweep[i] : 0, done = i + 1 < s.n;
      const hot = Math.max(cur ? 1 : 0, sw);
      const col = hot > 0.5 ? COLS.fast : done ? COLS.white : COLS.dim;
      c.save();
      if (hot > 0.02) W5.glow(c, x + ws[i] / 2, y, 44, COLS.fast, 0.22 * hot * (0.8 + 0.2 * Math.sin(s.t * 3)));
      c.fillStyle = hot > 0.02 ? W5.rgba(COLS.fast, 0.22 * hot) : 'rgba(23,51,42,0.6)';
      W5.rr(c, x, y - 17, ws[i], 34, 17); c.fill();
      c.lineWidth = 2; c.strokeStyle = W5.rgba(hot > 0.5 ? COLS.fast : '#a3b8b0', hot > 0.5 ? 1 : 0.5); c.stroke();
      c.restore();
      T(c, 1, str, x + ws[i] / 2, y, col, 22, 'center', false);
      x += ws[i];
      if (i < 3) {
        c.save(); c.fillStyle = 'rgba(246,243,234,0.55)'; c.beginPath(); c.moveTo(x + 7, y - 6); c.lineTo(x + 15, y); c.lineTo(x + 7, y + 6); c.closePath(); c.fill(); c.restore();
        x += gap;
      }
    });
  }
  function noteCard(c, lines, u) {
    C3.panel(c, NOTE.x, NOTE.y, NOTE.w, NOTE.h, { bg: 'rgba(11,26,21,0.85)' });
    lines.forEach((ln, i) => {
      if (!ln) return;
      const la = ease(seg(u, ln[3], ln[3] + 0.5)), y = ln[4] || ROWS[i];
      T(c, la, L(ln[0], ln[1]), NOTE.x + 16, y, ln[2], 22, 'left', false, NOTE.w - 32);
    });
  }
  const swap = (u, a) => [1 - ease(seg(u, a - 0.3, a)), ease(seg(u, a, a + 0.3))];

  /* ══════════════ 第 1 步：過濾取出二氧化錳 ══════════════ */
  const S1 = { paper: [0.3, 1.3], rod: [1.1, 1.9], lbl: [0.8, 2.5], tin: [2.4, 2.9], app: [2.9, 4.3], pour: [4.4, 8.4], back: [8.6, 9.8], drain: [5.0, 11.6] };
  const TUBE_FROM = { x: 150, y: 196, ang: 0.15 };
  function s1state(u) {
    const pf = ease(seg(u, S1.pour[0], S1.pour[1])), dr = ease(seg(u, S1.drain[0], S1.drain[1]));
    const V = Math.max(0, pf - dr);
    return { pf, dr, V, ys: funnelLevel(Math.min(0.5, V)) };
  }
  function filtrationRig(c, s, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a, t = s.t, st = o.st;
    stand(c, { a, part: 'back' });
    /* 燒杯（濾液）＋沿內壁流下的濾液 */
    const bk = C3.beaker(c, BEAK.cx, BEAK.botY, BEAK.w, BEAK.h, { a, level: 0.05 + 0.2 * st.dr, liq: 'rgba(186,226,248,0.28)', t, wob: 0.8 });
    funnel(c, { a, part: 'back', stemLiq: o.stemLiq });
    const film = st.dr > 0.001 && st.dr < 0.995 ? Math.min(1, (1 - st.dr) * 4) * Math.min(1, st.dr * 20) : 0;
    C3.withA(c, a, () => filtrateFilm(c, BEAK.cx - BEAK.w / 2 + 3.5, FIL.tip - 2, bk.surfY, t, film));
    /* 濾紙＋粉末＋漏斗內液體 */
    if (o.paperA > 0.02) {
      paperCone(c, FIL.x, FIL.paperTop + (o.paperDy || 0), { a: a * o.paperA, dep: st.pf, wet: o.wet == null ? 1 : o.wet, t });
      if (!o.paperDy) C3.withA(c, a, () => funnelLiquid(c, st.ys, {}));
    }
    funnel(c, { a, part: 'front' });
    stand(c, { a, part: 'front' });
    return bk;
  }
  function step1(c, s) {
    const u = s.u, k = s.k, t = s.t;
    C3.backdrop(c, { bench: BENCH });
    const st = s1state(u);
    const paperDy = -70 * (1 - ease(seg(u, S1.paper[0], S1.paper[1])));
    const paperA = ease(seg(u, S1.paper[0], S1.paper[0] + 0.4));
    filtrationRig(c, s, { a: k, st, paperA, paperDy: paperDy < -0.5 ? paperDy : 0, stemLiq: st.dr > 0 && st.dr < 0.99 ? Math.min(1, st.V * 6 + 0.3) : 0 });
    /* 液體沿濾紙流到液面（液面低於玻璃棒下端時） */
    const rodIn = ease(seg(u, S1.rod[0], S1.rod[1]));
    const pp = seg(u, S1.pour[0], S1.pour[1]);
    /* 玻璃棒（沿軸滑進）＋試管倒液 */
    const dx = ROD.bx - ROD.tx, dy = ROD.by - ROD.ty, ln = Math.hypot(dx, dy), dl = -(1 - rodIn) * 80;
    const rod = { tx: ROD.tx + dx / ln * dl, ty: ROD.ty + dy / ln * dl, bx: ROD.bx + dx / ln * dl, by: ROD.by + dy / ln * dl };
    const flowingNow = u > S1.pour[0] + 0.04 && u < S1.pour[1] - 0.06;
    if (flowingNow && st.ys > ROD.by + 1) C3.withA(c, k, () => {
      c.strokeStyle = COLS.liqBTop; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(ROD.bx + 1, ROD.by); c.lineTo(FIL.x - rPaper(st.ys) + 4, st.ys); c.stroke();
    });
    const tubeA = ease(seg(u, S1.tin[0], S1.tin[1])) * (1 - ease(seg(u, 9.4, 9.9)));
    const tin = { x: TUBE_FROM.x - 120 * (1 - ease(seg(u, S1.tin[0], S1.tin[1]))), y: TUBE_FROM.y, ang: TUBE_FROM.ang };
    glassRod(c, rod.tx, rod.ty, rod.bx, rod.by, k * rodIn);
    if (u < S1.app[0]) {
      tubeTilted(c, tin.x, tin.y, tin.ang, A0, { a: k * tubeA, t });
    } else {
      pourAlongRod(c, {
        a: k * tubeA, drawRod: false, t, from: TUBE_FROM, to: { x: 120, y: 150, ang: 0.2 },
        app: seg(u, S1.app[0], S1.app[1]), pour: ease(pp), back: seg(u, S1.back[0], S1.back[1]),
        endY: Math.min(st.ys, ROD.by)
      });
    }
    /* 器材名稱（試管來之前） */
    const la = k * ease(seg(u, S1.lbl[0], S1.lbl[0] + 0.4)) * (1 - ease(seg(u, S1.lbl[1] - 0.4, S1.lbl[1])));
    if (la > 0.02) C3.withA(c, la, () => {
      c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 1.4;
      [[196, 236, FIL.x - 46, 232], [196, 296, FIL.x - 34, 248], [214, 404, BEAK.cx - BEAK.w / 2, 404], [440, 196, STAND.rodX - 30, FIL.ringY - 2], [440, 112, ROD.tx - 6, ROD.ty + 18]].forEach(q => {
        c.beginPath(); c.moveTo(q[0] + (q[0] < 300 ? 36 : -44), q[1]); c.lineTo(q[2], q[3]); c.stroke();
      });
    });
    P(c, la, L('漏斗', 'Funnel'), 196, 236, COLS.white, 22, 'center', false, 120);
    P(c, la, L('濾紙', 'Paper'), 196, 296, COLS.white, 22, 'center', false, 120);
    P(c, la, L('燒杯', 'Beaker'), 214, 404, COLS.white, 22, 'center', false, 120);
    P(c, la, L('鐵環', 'Ring'), 440, 196, COLS.white, 22, 'center', false, 120);
    P(c, la, L('玻璃棒', 'Glass rod'), 440, 112, COLS.white, 22, 'center', false, 150);
    P(c, k * ease(seg(u, 2.5, 2.9)) * (1 - ease(seg(u, 3.0, 3.3))), L('試管 B', 'Tube B'), 72, 300, COLS.cat, 22, 'center', false, 130);
    stageCard(c, s);
    noteCard(c, [
      ['濾紙摺成圓錐，緊貼漏斗壁', 'Paper cone hugs the funnel', COLS.white, 0.8],
      ['濾紙邊緣低於漏斗口', 'Paper edge below the rim', COLS.white, 1.6],
      ['漏斗尖端靠著燒杯內壁', 'Stem tip on the beaker wall', COLS.white, 2.4],
      ['液面低於濾紙邊緣', 'Liquid below the paper edge', COLS.eq, 5.6],
      ['黑色 MnO₂ 留在濾紙上', 'Black MnO₂ stays on paper', COLS.cat, 9.0]
    ], u);
    C3.stamp(c, L('MnO₂ 留在濾紙上', 'MnO₂ caught on paper'), STAMP.x, STAMP.y, COLS.cat, seg(u, 10.2, 10.8), k, 24, 360);
    C3.title(c, k, L('過濾取出二氧化錳', 'Filter out the MnO₂'));
    const [o1, o2] = swap(u, 4.2), [p1, p2] = swap(u, 8.8);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('鐵環托住漏斗，濾紙摺成圓錐貼緊漏斗壁，漏斗尖端靠著燒杯內壁', 'Ring holds the funnel; paper cone on the wall; stem tip on the beaker wall'), COL.yellow);
    C3.caption(c, k * o2 * p1, L('試管順時針傾斜、管口貼著玻璃棒，液體沿玻璃棒流進漏斗', 'Tilt the tube, lip on the rod: the liquid runs down the rod'), COL.yellow);
    C3.caption(c, k * p2, L('黑色二氧化錳留在濾紙上，無色濾液沿燒杯內壁流下', 'Black MnO₂ stays on the paper; clear filtrate runs into the beaker'), COL.yellow);
  }

  /* ══════════════ 第 2 步：烘乾 ══════════════ */
  function step2(c, s) {
    const u = s.u, k = s.k, t = s.t;
    C3.backdrop(c, { bench: BENCH });
    const rigA = k * (1 - ease(seg(u, 1.7, 2.4)));
    const st = { pf: 1, dr: 1, V: 0, ys: FIL.apex };
    /* 濾紙抬起 → 移到表玻璃上 → 攤開 */
    const lift = ease(seg(u, 0.4, 1.6)), mv = ease(seg(u, 1.9, 3.0)), unf = ease(seg(u, 3.0, 4.2));
    /* 表玻璃（含濾紙）送進烘箱 */
    const tA = ease(seg(u, 4.8, 5.3)), tB = ease(seg(u, 5.3, 6.1)), tC = ease(seg(u, 6.1, 6.6));
    const wgx = lerp(WG0.x, OVC, tB), wgy = lerp(lerp(WG0.y, 330, tA), OV.shelfY, tC);
    const open = ease(seg(u, 3.6, 4.6)) * (1 - ease(seg(u, 6.8, 7.6)));
    const heat = ease(seg(u, 7.6, 8.2)), temp = lerp(25, 105, ease(seg(u, 7.6, 9.0)));
    const wet = 1 - ease(seg(u, 8.4, 11.0));
    const ovA = k * ease(seg(u, 0.1, 0.9));
    const wgA = k * ease(seg(u, 1.8, 2.4));
    /* 濾紙圓錐位置 */
    const coneX = lerp(FIL.x, WG0.x, mv), coneTop = lerp(FIL.paperTop - 110 * lift, WG0.y - 12 - PAPER_H * 0.35, mv);
    const inside = cc => {
      watchGlass(cc, wgx, wgy, { a: wgA });
      if (unf > 0.02) paperDisk(cc, wgx, wgy, { a: wgA * unf, dep: 1, wet, t });
      if (heat > 0.02 && wet > 0.02 && wgx < OV.x1) C3.smoke(cc, wgx, wgy - 22, t, { a: heat * wet * 0.9, n: 6, h: 90, r: 5, spread: 14, col: '#d8e4e0', speed: 0.5 });
    };
    oven(c, { a: ovA, open, heat, temp, t, inside });
    filtrationRig(c, s, { a: rigA, st, paperA: 0 });
    if (unf < 0.98) paperCone(c, coneX, coneTop, { a: k * (1 - unf), dep: 1, wet: 1, t, sq: unf });
    /* 時間快轉鐘 */
    const ca = k * ease(seg(u, 7.8, 8.3));
    ovenClock(c, 420, 250, (u - 7.8) * TAU * 1.1, ca);
    P(c, ca, L('烘乾（時間快轉）', 'Drying (sped up)'), 420, 312, COLS.eq, 22, 'center', false, 230);
    P(c, k * ease(seg(u, 0.3, 0.8)) * (1 - ease(seg(u, 2.6, 3.0))), L('烘箱', 'Oven'), 146, 140, COLS.white, 22, 'center', false, 120);
    P(c, k * ease(seg(u, 2.6, 3.0)) * (1 - ease(seg(u, 4.6, 5.0))), L('表玻璃', 'Watch glass'), WG0.x, 384, COLS.white, 22, 'center', false, 170);
    stageCard(c, s);
    noteCard(c, [
      ['取下濾紙，攤在表玻璃上', 'Paper spread on watch glass', COLS.white, 2.8],
      ['放進烘箱，關上門', 'Into the oven, door shut', COLS.white, 6.4],
      ['約 105 °C 把水分烘乾', 'About 105 °C dries it', COLS.prod, 8.0],
      ['剩下乾燥的黑色 MnO₂', 'Dry black MnO₂ is left', COLS.cat, 10.4]
    ], u);
    C3.stamp(c, L('烘乾完成', 'Dried'), STAMP.x, STAMP.y, COLS.prod, seg(u, 10.8, 11.4), k, 24, 300);
    C3.title(c, k, L('烘乾', 'Dry it'));
    const [o1, o2] = swap(u, 5.0);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('從漏斗取下濾紙，攤開在表玻璃上', 'Lift out the filter paper and open it on a watch glass'), COL.yellow);
    C3.caption(c, k * o2, L('放進烘箱烘乾，把水分趕走，只留下二氧化錳', 'Dry it in the oven: the water leaves, the MnO₂ stays'), COL.yellow);
  }

  /* ══════════════ 第 3 步：秤重 0.50 g ══════════════ */
  const S3 = { paper: [1.0, 2.0], tare: [2.8, 3.25], scoop: [3.6, 4.2], move: [4.3, 5.3], tip: [5.3, 5.6], pour0: 5.5, dur: 1.1, leave: [6.9, 7.8] };
  const WG3 = { x: 470, y: 446 };
  const POUR3 = { x: 262, y: 336, ang: -0.62 };
  const PILE3_Y = BAL.panY - 5;
  function landedFrac(tp, n, dur, seed, y0, surfY) {
    if (tp <= 0) return 0;
    let m = 0; const tHit = Math.sqrt(2 * Math.max(1, surfY - y0) / 900);
    for (let i = 0; i < n; i++) { const rel = dur * hash(seed + i * 4.37); if (tp - rel >= tHit + 0.01) m++; }
    return m / n;
  }
  function spoonPath(u, sc, mv, tp, lv, from, to) {
    /* 回傳藥匙 {x,y,ang,load}：在 from 舀起 → 移到 to → 傾斜輕敲 → 離開 */
    const dip = Math.sin(Math.PI * seg(u, sc[0], sc[1])) * 8;
    const m = ease(seg(u, mv[0], mv[1])), tilt = ease(seg(u, tp[0], tp[1]));
    const tap = (u > tp[1] && u < tp[1] + 1.1) ? Math.sin((u - tp[1]) * Math.PI * 7.3) * 0.06 : 0;
    const out = ease(seg(u, lv[0], lv[1]));
    const x = lerp(from.x, to.x, m) + 60 * out, y = lerp(from.y + dip, to.y, m) - Math.sin(Math.PI * m) * 40 - 190 * out;
    const ang = lerp(lerp(from.ang, -0.25, m), to.ang, tilt) + tap;
    return { x, y, ang, m, tilt };
  }
  function step3(c, s) {
    const u = s.u, k = s.k, t = s.t;
    C3.backdrop(c, { bench: BENCH });
    const tp = u - S3.pour0;
    const tip = M.spoonTip(POUR3.x, POUR3.y, POUR3.ang);
    const lf = landedFrac(tp, 22, S3.dur, 13, tip.y + 2, PILE3_Y);
    /* 讀數 */
    const paperOn = seg(u, S3.paper[0], S3.paper[1]) >= 1, tared = u >= S3.tare[0] + 0.3;
    let reading = 0;
    if (!tared) reading = paperOn ? (u < S3.paper[1] + 0.5 ? 0.36 + (hash(Math.floor(u * 9)) - 0.5) * 0.04 : 0.36) : 0;
    else {
      reading = 0.5 * lf;
      if (lf > 0 && u < S3.pour0 + S3.dur + 0.9) reading += (hash(Math.floor(u * 9) + 7) - 0.5) * 0.02;
      reading = Math.max(0, Math.round(reading * 100) / 100);
      if (lf >= 1 && u >= S3.pour0 + S3.dur + 0.9) reading = 0.5;
    }
    const settle = S3.pour0 + S3.dur + 0.9;
    const flash = u > settle ? 1 - seg(u, settle, settle + 0.9) : (u > S3.tare[0] + 0.3 && u < S3.tare[0] + 1.0 ? 1 - seg(u, S3.tare[0] + 0.3, S3.tare[0] + 1.0) : 0);
    const press = Math.sin(Math.PI * seg(u, S3.tare[0], S3.tare[1]));
    const balA = k * ease(seg(u, 0, 0.6));
    balance(c, { a: balA, reading, press, flash, t });
    /* 稱量紙落到秤盤上 */
    const pd = ease(seg(u, S3.paper[0], S3.paper[1]));
    weighPaper(c, BAL.cx, lerp(BAL.panY - 130, BAL.panY - 4, pd), { a: k * ease(seg(u, S3.paper[0], S3.paper[0] + 0.3)) });
    if (pd >= 1) pile(c, BAL.cx, PILE3_Y, lf, { w: 32, h: 13, t });
    /* 表玻璃＋烘乾的濾紙 */
    const wgA = k * ease(seg(u, 0.2, 0.8));
    const scooped = ease(seg(u, S3.scoop[0] + 0.1, S3.scoop[1]));
    watchGlass(c, WG3.x, WG3.y, { a: wgA });
    paperDisk(c, WG3.x, WG3.y, { a: wgA, dep: 1 - scooped * 0.97, wet: 0, t });
    /* 藥匙 */
    const sp = spoonPath(u, S3.scoop, S3.move, S3.tip, S3.leave, { x: WG3.x + 6, y: WG3.y - 18, ang: -2.74 }, POUR3);
    const spA = k * ease(seg(u, 3.2, 3.6)) * (1 - ease(seg(u, S3.leave[1] - 0.3, S3.leave[1])));
    if (tp > 0) M.powder(c, tip.x + 2, tip.y + 2, PILE3_Y, PILE3_Y + 0.5, tp, { dur: S3.dur, seed: 13, n: 22, spread: 4 });
    M.spatula(c, sp.x, sp.y, sp.ang, { a: spA, load: scooped * (1 - seg(u, S3.pour0, S3.pour0 + S3.dur)) });
    P(c, k * ease(seg(u, 1.4, 1.8)) * (1 - ease(seg(u, 2.6, 3.0))), L('稱量紙', 'Weighing paper'), BAL.cx, 300, COLS.white, 22, 'center', false, 200);
    P(c, k * ease(seg(u, 0.4, 0.8)) * (1 - ease(seg(u, 2.6, 3.0))), L('電子天平', 'Balance'), BAL.cx, 252, COLS.white, 22, 'center', false, 200);
    P(c, k * ease(seg(u, S3.tare[0], S3.tare[0] + 0.3)) * (1 - ease(seg(u, 4.0, 4.4))), L('歸零 → 0.00 g', 'TARE → 0.00 g'), BAL.cx + 112, 300, COLS.react, 22, 'center', true, 220);
    stageCard(c, s);
    /* 右卡：步驟＋反應前後對照 */
    noteCard(c, [
      ['先放稱量紙，按「歸零」', 'Weighing paper, then TARE', COLS.white, 1.2],
      ['再倒上烘乾的 MnO₂', 'Then add the dried MnO₂', COLS.white, 3.8],
      null, null,
      ['化學性質呢？下一步再試', 'Does it still work? Next!', COLS.dim, 9.8]
    ], u);
    const r3 = ease(seg(u, 7.6, 8.1)), r4 = ease(seg(u, 8.1, 8.6));
    T(c, r3, L('反應前', 'Before'), NOTE.x + 16, ROWS[2], COLS.white, 22, 'left', false, 200);
    T(c, r3, '0.50 g', NOTE.x + NOTE.w - 20, ROWS[2], COLS.eq, 24, 'right', true);
    T(c, r4, L('反應後', 'After'), NOTE.x + 16, ROWS[3], COLS.white, 22, 'left', false, 200);
    T(c, r4, '0.50 g', NOTE.x + NOTE.w - 20, ROWS[3], COLS.fast, 24, 'right', true);
    if (r4 > 0.02) C3.withA(c, r4, () => {             /* 兩行之間的等號＋流動虛線 */
      c.save(); c.setLineDash([5, 5]); c.lineDashOffset = -t * 18; c.strokeStyle = W5.rgba(COLS.fast, 0.8); c.lineWidth = 2;
      c.beginPath(); c.moveTo(NOTE.x + 150, ROWS[2] + 20); c.lineTo(NOTE.x + NOTE.w - 140, ROWS[2] + 20); c.stroke(); c.restore();
      W5.label(c, '=', NOTE.x + NOTE.w - 120, ROWS[2] + 20, COLS.fast, 24, 'center', true);
    });
    C3.stamp(c, L('質量不變', 'Mass unchanged'), STAMP.x, STAMP.y, COLS.fast, seg(u, 9.0, 9.6), k, 24, 320);
    C3.title(c, k, L('秤重：0.50 g', 'Weigh: 0.50 g'));
    const [o1, o2] = swap(u, 3.6);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('電子天平先放稱量紙，再按「歸零」，讀數回到 0.00 g', 'Put weighing paper on the balance, press TARE: 0.00 g'), COL.yellow);
    C3.caption(c, k * o2, L('倒上烘乾的二氧化錳：0.50 g，和反應前一樣', 'Add the dried MnO₂: 0.50 g — the same as before'), COL.yellow);
  }

  /* ══════════════ 第 4 步：再用一次 ══════════════ */
  const TX4 = 200, G4 = M.tubeGeo(TX4, ML.TB);
  const WP4 = { x: 450, y: 440 };
  const R4A = { sc: [1.4, 2.0], mv: [2.1, 3.0], tp: [3.0, 3.3], pour0: 3.2, lv: [4.5, 5.4] };
  const R4B = { sc: [8.4, 8.9], mv: [8.9, 9.6], tp: [9.6, 9.8], pour0: 9.7, lv: [10.6, 11.4] };
  const POUR4 = { x: TX4 + (ML.SPOON_POUR.x - ML.TX[1]), y: ML.SPOON_POUR.y, ang: ML.SPOON_POUR.ang };
  const tip4 = M.spoonTip(POUR4.x, POUR4.y, POUR4.ang);
  const TMN = r => r.pour0 + Math.sqrt(2 * (G4.surfY - (tip4.y + 2)) / 900);
  const T_MN_A = TMN(R4A), T_MN_B = TMN(R4B);
  function step4(c, s) {
    const u = s.u, k = s.k, t = s.t;
    C3.backdrop(c, { bench: BENCH });
    const rk = { x0: 110, x1: 290, holes: [TX4] };
    /* 試管：第 1 支 0.2～1.4 插入、6.4～7.4 抽出；第 2 支 7.4～8.4 插入 */
    const second = u >= 7.4;
    const yOff = second ? -200 * (1 - ease(seg(u, 7.4, 8.4))) : (-200 * (1 - ease(seg(u, 0.2, 1.4))) - 260 * ease(seg(u, 6.4, 7.4)));
    const ta = second ? ease(seg(u, 7.4, 7.8)) : ease(seg(u, 0.2, 0.6)) * (1 - ease(seg(u, 7.0, 7.4)));
    const R = second ? R4B : R4A, tauB = u - (second ? T_MN_B : T_MN_A), tp = u - R.pour0;
    const g = Math.abs(yOff) > 0.3 ? M.tubeGeo(TX4, ML.TB + yOff) : G4;
    M.rack(c, Object.assign({ part: 'back', a: k }, rk));
    if (tauB > 0) W5.glow(c, TX4, G4.surfY - 40, 100, COLS.fast, 0.22 * ease(clamp01(tauB / 1)) * ta);
    const opt = { a: k * ta, t, glint: (t * 0.12) % 1 };
    if (tauB > 0) {
      const mx = ease(clamp01(tauB / 1.6));
      opt.murk = mx; opt.bed = ease(clamp01(tauB / 1.2));
      opt.inner = (cc, gg) => {
        M.bubbleField(cc, gg, tauB, { rate: ease(clamp01(tauB / 0.8)), seed: second ? 19 : 7, n: 38, top: M.foamTop(gg, tauB) + 6 });
        M.foam(cc, gg, M.foamTop(gg, tauB), t, { seed: second ? 5 : 3, grey: 0.5 * mx });
      };
    } else opt.inner = (cc, gg) => M.rareBubbles(cc, gg, u + (second ? 3 : 0), { seed: 23 });
    M.tube(c, g, opt);
    M.rack(c, Object.assign({ part: 'front', a: k }, rk));
    M.tag(c, k * ta, second ? '2' : '1', TX4, ML.TAG_Y[0]);
    /* 稱量紙上的 MnO₂（第一次舀走 → 6.8～7.6 收回） */
    const wpA = k * ease(seg(u, 0.2, 0.8));
    weighPaper(c, WP4.x, WP4.y, { a: wpA });
    const left = u < 6.8 ? 1 - ease(seg(u, R4A.sc[0] + 0.1, R4A.sc[1])) : (u < R4B.sc[0] ? ease(seg(u, 6.8, 7.6)) : 1 - ease(seg(u, R4B.sc[0] + 0.1, R4B.sc[1])));
    C3.withA(c, wpA, () => pile(c, WP4.x, WP4.y - 2, left, { w: 24, h: 10, t }));
    if (u > 6.8 && u < 7.8) C3.flash(c, WP4.x, WP4.y - 8, Math.sin(Math.PI * seg(u, 6.8, 7.8)), COLS.fast, 40);
    /* 藥匙 */
    const sp = spoonPath(u, R.sc, R.mv, R.tp, R.lv, { x: WP4.x + 6, y: WP4.y - 16, ang: -2.74 }, POUR4);
    const spA = k * ease(seg(u, R.sc[0] - 0.4, R.sc[0])) * (1 - ease(seg(u, R.lv[1] - 0.3, R.lv[1])));
    if (tp > 0 && u < R.lv[1] + 2) M.powder(c, tip4.x + 2, tip4.y + 2, g.surfY, g.innerBot - 8, tp, { dur: 1.1, seed: second ? 9 : 5 });
    const scooped = ease(seg(u, R.sc[0] + 0.1, R.sc[1]));
    M.spatula(c, sp.x, sp.y, sp.ang, { a: spA, load: scooped * (1 - seg(u, R.pour0, R.pour0 + 1.1)) });
    P(c, k * ease(seg(u, 0.5, 0.9)) * (1 - ease(seg(u, 2.0, 2.4))), L('新的雙氧水', 'Fresh H₂O₂'), TX4, 140, COLS.react, 22, 'center', false, 200);
    P(c, k * ease(seg(u, 6.2, 6.6)) * (1 - ease(seg(u, 7.9, 8.3))), L('過濾、烘乾後收回', 'Recovered again'), WP4.x - 10, 360, COLS.fast, 22, 'center', false, 210);
    /* 流程卡：6.2～7.8 快速走一圈 */
    const sweep = [0, 1, 2, 3].map(i => Math.sin(Math.PI * seg(u, 6.2 + 0.4 * i, 6.7 + 0.4 * i)));
    stageCard(c, s, sweep);
    /* 右卡＋計數 */
    noteCard(c, [
      ['同一份 MnO₂，加入新的雙氧水', 'Same MnO₂ + fresh H₂O₂', COLS.white, 0.8],
      ['又大量冒泡：化學性質不變', 'Fizzes again: still works', COLS.fast, T_MN_A + 1.0],
      null,
      ['催化劑沒有被用掉', 'The catalyst is not used up', COLS.eq, 10.6, 330],
      ['只要少量就有效', 'A little is enough', COLS.eq, 11.0, 370]
    ], u);
    const n = u >= T_MN_B + 0.6 ? 3 : u >= T_MN_A + 0.6 ? 2 : 1;
    const fl = n === 3 ? 1 - seg(u, T_MN_B + 0.6, T_MN_B + 1.4) : n === 2 ? 1 - seg(u, T_MN_A + 0.6, T_MN_A + 1.4) : 0;
    const vstr = n === 1 ? L('第 1 次', '1st') : n === 2 ? L('第 2 次', '2nd') : L('第 3 次…', '3rd…');
    C3.counter(c, NOTE.x + 16, 284, NOTE.w - 32, L('使用次數', 'Times used'), vstr, COLS.fast, { a: ease(seg(u, 1.0, 1.5)), flash: fl, size: 26 });
    C3.stamp(c, L('可以重複使用', 'Reusable'), STAMP.x, STAMP.y, COLS.eq, seg(u, 10.9, 11.5), k, 24, 300);
    C3.title(c, k, L('再用一次', 'Use it again'));
    const [o1, o2] = swap(u, 6.0);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('同一份二氧化錳用藥匙加入新的雙氧水：又大量冒泡', 'The same MnO₂ into fresh H₂O₂: it fizzes hard again'), COL.yellow);
    C3.caption(c, k * o2, L('過濾、烘乾後再用，還是有效：可以重複使用，少量就有效', 'Filter, dry, reuse: it still works — and a little is enough'), COL.yellow);
  }

  W5.register('reuse', {
    canvas: 'cvs-reuse',
    steps: STEPS,
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });

  /* ══════════════ 匯出（給雙氧水動手做借用） ══════════════ */
  window.C2Reuse = {
    LAYOUT: { BENCH, FIL, BEAK, STAND, ROD, ULIP, P: PLIP, TUBE, ANG_END, OV, BAL, WG0, STG, NOTE, STAMP, ROWS },
    COLS,
    rIn, rPaper, stand, funnel, paperCone, funnelLiquid, funnelLevel, filtrateFilm,
    glassRod, tubeTilted, tubeTiltFor, pourAlongRod,
    oven, ovenClock, watchGlass, paperDisk, balance, weighPaper, pile
  };
})();
