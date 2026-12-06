/* ==================================================================
   chem2_mno2_1206_v1.js ｜ 正催化劑與負催化劑：雙氧水的分解（tab4 子頁 mno2，cvs-mno2，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3：backdrop、title、caption、stamp、panel、T、P、flame、smoke、drop、dripY、flash）。
         試管、試管架、藥匙、滴管、帶火星的線香、氣泡／泡沫都寫在本檔（藥匙照 organics_1_common 的 O1.spatula、
         氣泡照 O1.bubble、滴管照 C3.dropper 改寫：橡皮頭可調高度），本頁沒載入 O1，所以在本檔內照抄改寫。
   不畫手：藥匙、滴管、線香自己移動（同第一課作法）。
   版面（四步固定，不跳位）：
     實驗桌面 y＝452。木製試管架（前視）x 60～380：上層板頂面 y 290～298（有孔）、前面 298～322；底板頂面 434～440、前面 440～452；兩端立柱。
     三支試管（外半徑 20、內半徑 17、長 236）直立插在上層板的孔裡、管底靠在底板上：中心 x＝120（A）、220（B）、320（C），
       管口 y＝204、外底 y＝440；液面 y≈359（內腔約 1/3）。管上貼紙標籤 A／B／C（y 326～352，上層板與液面之間）。
     右上卡「三支試管」(410～930, 88～248)：三列（y 116／168／220）＝字母圓章＋內容（只有雙氧水／加二氧化錳／加甘油）＋右側狀態膠囊。
     右下卡「本步重點」(410～930, 262～406)：四行 y 288／320／352／384 依序出現。蓋章 (670, 440)。標題 y＝58、字幕 y＝504。
     藥匙倒粉位置：勺中心 (228, 186)、柄朝右上（角度 −0.62 rad），勺尖 ≈ (213, 197) 在 B 管口（y 204）正上方、不伸進管內、不碰液面。
     滴管：垂直，管尖 (320, 198) 懸在 C 管口正上方 6 px、不碰管壁；全長 124（玻璃 80＋橡皮頭 44）。
     線香（長 112、與鉛直夾 30°、尾端朝右上）：插入時火星端在 (x−6, 228)＝管口內 24 px（泡沫最高 y≈262、液面 359，都碰不到），
       管口處線香離管壁 ≥ 9 px；插入前退在軸線上 46 px 的位置。
   顏色：反應物藍 #4dd2ff（H₂O₂）、生成物橘 #ff8040（H₂O、O₂）、催化劑灰 #b8c4c0、加速（正催化劑）綠 #33cc99、重點黃 #ffe066。
         液體＝無色透明（淡藍白半透明）；二氧化錳＝黑色粉末（深灰＋淺色描邊，深底上才看得見）；甘油＝無色。
   四步（steps [10,12,11,12]）：
     1 三支試管裝雙氧水 — 三支試管依序插進試管架（各約 1/3 管 3% 雙氧水）；右上卡列出 A、B、C；三管都只偶爾冒出極小的氣泡（雙氧水自己慢慢分解）。
     2 加入二氧化錳、甘油 — 藥匙從上方伸到 B 管口上方、傾斜輕敲，黑色粉末直直落進 B → B 立刻大量冒泡、泡沫上升（停在管口下 58 px，不溢出），
       藥匙退走；滴管垂直降到 C 管口正上方，擠三滴甘油（液滴垂直落下、液面漣漪、甘油紋影下沉）→ C 再也沒有氣泡，比 A 還平靜。
     3 插入帶火星的線香 — 三支線香在各管上方點著小火焰，吹熄後留下紅色火星、冒細煙；依序伸進 A、B、C 的管口內上方（不碰液面、不碰泡沫）；
       B 的火星一進去就明顯變亮（迸出小火花），A、C 不變。
     4 B 復燃：氧氣 — B 的火星「呼」一聲變成火焰（閃光）並持續燃燒，A、C 仍只是火星；結論卡：B 產生大量氧氣、正催化劑（加速）＝二氧化錳、
       負催化劑（減緩）＝甘油、市售雙氧水這樣保存。
   【示意／簡化（黃區）】
     ① 器材比例：試管畫成外徑 40 px、長 236 px（長寬比約 6：1，真實試管約 8～10：1，為了看得見氣泡畫粗）；滴管全長約試管的 1/2；
        線香只畫前端 112 px（真實線香更長）；試管架為常見木製雙層架的前視示意，不按真實尺寸。
     ② 液量「約 1/3 管」、3% 雙氧水取自簡報；二氧化錳約 18 粒粉末、甘油 3 滴，都是示意數量。
     ③ 第 1 步三管（還沒加東西，都是純雙氧水）都畫「偶爾一顆極小氣泡」（每管兩串，約 4～6 秒一顆），簡報只寫 A，但加料前三管相同，
        所以三管一起畫；加甘油後 C 完全不畫氣泡、A 照舊，以表示「C 比 A 還平靜」。真實常溫下幾乎看不到雙氧水自己冒泡，這裡誇大成看得見。
     ④ 加入二氧化錳後的冒泡強度、泡沫高度（約 6 秒升到最高後維持）、液體變灰黑都是示意；真實的劇烈程度與雙氧水濃度、粉末量有關，
        冒泡也會隨雙氧水用完而變慢，動畫在四步內不畫變慢。
     ⑤ 時間壓縮：B 的線香真實上伸進去約 1 秒內就會復燃；動畫把「火星變亮」放在第 3 步、「冒出火焰」放到第 4 步開頭，方便分步講解。
        線香一開始的火焰、吹熄過程也縮短成約 1 秒（不畫吹氣的人）。
     ⑥ 三支試管各用一支新的帶火星線香（同時插著），方便比較；實驗課也可以用同一支依序檢驗，結果相同。
     ⑦ 甘油在本課稱「負催化劑」（依課本與頁面說明）；較嚴謹的說法是「抑制劑／安定劑」，市售雙氧水常加入安定劑（如磷酸等）減緩分解。
     ⑧ 藥匙依簡報「伸到管口上方倒下」（不伸進管內）；課本另有「用藥匙或紙槽伸入試管底部再倒」的做法，本動畫不畫。滴管全程垂直懸在管口正上方。
     ⑨ 氣泡（白色透明圈）＝氧氣；不畫分子。泡沫為白灰色小泡堆積示意。draw 為時間純函式（只看 s.n／s.u），氣泡、粉末、泡沫位置一律 W5.hash，無 Math.random。
   字級：畫布文字全部 22px 以上（字幕 22、標題 24、卡片 22、試管標籤 22、蓋章 24）。

   ─────────────── 匯出：window.C2Mno2（給 reuse 動畫與「雙氧水」動手做借用；只匯出，不影響本檔行為）───────────────
     C2Mno2.LAYOUT    版面常數 { BENCH:452, TX:[120,220,320], TB:440 管外底, TLEN:236, TR:20, TRI:17, MOUTH:204, SURF:≈359, LEVEL:1/3,
                        RACK:{x0:60,x1:380,top:290,face0:298,face1:322,base0:434,base1:440,base2:452}, LEG, NOTE, STAMP, TAG_Y:[326,352],
                        SPOON_POUR:{x:228,y:186,ang:-0.62}, DROP_TIP_Y:198, SPLINT:{len:112, tilt:π/6, depth:24, back:46}, FOAM_MAX:58 }
     C2Mno2.COLS      顏色 { react, prod, cat, fast, eq, dim, white, liq, glass, mno2, glyc, wood… }
     C2Mno2.tubeGeo(x, botY, o?) → g   試管幾何 { x, botY, mouthY, R, ri, len, innerBot, surfY }；o.R(20) o.len(236) o.level(1/3)
     C2Mno2.tubePath(c, g, inner?)     試管外形（inner=true 為內腔）路徑，可拿來 clip
     C2Mno2.tube(c, g, o?)             直立試管：o.a、o.t（液面微動）、o.liq 液色、o.murk 0..1 液體變灰黑（MnO₂ 懸浮）、o.bed 0..1 管底黑色粉末、
                                       o.inner(c, g) 在內腔 clip 中畫內容（氣泡、泡沫…）、o.glint 0..1 管壁反光帶位置、o.noLiquid 只畫空管
     C2Mno2.rack(c, o)                 試管架：o.part 'back'（上層板頂面＋孔、底板頂面，畫在試管前）／'front'（板子前面＋立柱，畫在試管後）；
                                       o.x0／o.x1／o.top／o.base2、o.holes＝[x…]（孔位）、o.a
     C2Mno2.tag(c, a, str, x, y)       試管上的白色標籤貼紙（字 22px，貼紙 28×26）
     C2Mno2.bubble(c, x, y, r, o?)     一顆氣泡（透明圈＋高光；同 O1.bubble）
     C2Mno2.bubbleField(c, g, tau, o?) 大量冒泡（tau＝開始後秒數）：o.n(34) o.rate 0..1 o.seed o.top（氣泡升到哪；預設液面）o.src 起點 y
     C2Mno2.rareBubbles(c, g, tau, o?) 偶爾一顆極小氣泡（兩串，週期 4.2／5.6 s）：o.seed o.a
     C2Mno2.foam(c, g, topY, t, o?)    液面上的泡沫（topY＝泡沫頂；o.seed o.grey 0..1 灰色程度）
     C2Mno2.foamTop(g, tau, o?) → y    泡沫頂高度（tau 秒後；o.max 最高離液面 px，預設 LAYOUT 對應的 97，o.k 時間常數 2.0 s）
     C2Mno2.murk(c, g, m, t, o?)       液體中懸浮的黑色粉末（m 0..1）＋管底沉積（o.bed 0..1）
     C2Mno2.spatula(c, x, y, ang, o?)  金屬藥匙（勺中心 (x,y)、柄朝 ang 方向；o.len(115) o.load 0..1 勺上粉末 o.col 粉末色 o.a）
     C2Mno2.spoonTip(x, y, ang) → {x,y} 勺尖（倒粉的出口）位置
     C2Mno2.powder(c, x0, y0, surfY, bedY, tp, o?)  粉末落下：tp＝開始倒後的秒數；o.n(18) o.dur 倒的時間(1.1) o.spread o.seed；
                                       粉末直直落下（不拋射），入水後慢慢沉到管底；回傳已沉到底的比例 0..1
     C2Mno2.dropper(c, x, tipY, o?)    滴管（垂直、不畫手）：o.len 玻璃長(80) o.bulb 橡皮頭高(44) o.squeeze 0..1 o.fill 0..1 o.liq 液色 o.a
     C2Mno2.drops(c, x, tipY, surfY, times, tau, o?) 依 times（秒）排定的液滴：在管尖長大→垂直落到液面；o.col o.grow(0.35) o.fall(0.45)
     C2Mno2.ripple(c, g, k, o?)        液面漣漪（k 0..1）
     C2Mno2.splint(c, tipX, tipY, ang, o?)  線香（ang＝從火星端指向尾端的角度 rad）：o.len(112) o.ember 0..2 火星亮度（>1 更亮＋火花）、
                                       o.flame 0..1 火焰（復燃或剛點著）、o.smoke 0..1 細煙、o.t、o.seed、o.a
     C2Mno2.splintPose(x, k, o?) → {x, y, ang}  第 k（0＝退在上方、1＝插到管口內）時的火星端位置（x＝試管中心）；o.mouthY o.depth o.back o.tilt
     C2Mno2.flameBurst(c, x, y, k)     復燃瞬間的閃光（k 0..1）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const STEPS = [10, 12, 11, 12];
  const T0 = [0, 10, 22, 33];             /* 每步開始的絕對秒 */

  /* ══════════════ 顏色與版面 ══════════════ */
  const COLS = {
    react: '#4dd2ff', prod: '#ff8040', cat: '#b8c4c0', fast: '#33cc99', eq: '#ffe066', dim: '#a3b8b0', white: '#f6f3ea',
    liq: 'rgba(176,220,245,0.22)', glass: 'rgba(225,245,255,0.86)', glassFill: 'rgba(185,228,242,0.07)',
    mno2: '#3a4042', mno2Rim: 'rgba(214,224,220,0.6)', glyc: 'rgba(236,246,242,0.92)',
    wood: '#9b7650', woodDark: '#6f5236', woodTop: '#b8936a', ink: '#17332a'
  };
  const BENCH = 452, TB = 440, TLEN = 236, TR = 20, TRI = 17, MOUTH = TB - TLEN, LEVEL = 1 / 3;
  const TX = [120, 220, 320];
  const RACK = { x0: 60, x1: 380, top: 290, face0: 298, face1: 322, base0: 434, base1: 440, base2: 452 };
  const LEG = { x: 410, y: 88, w: 520, h: 160 }, NOTE = { x: 410, y: 262, w: 520, h: 144 }, STAMP = { x: 670, y: 440 };
  const TAG_Y = [326, 352];
  const SPOON_POUR = { x: 228, y: 186, ang: -0.62 }, DROP_TIP_Y = MOUTH - 6;
  const SPLINT = { len: 112, tilt: Math.PI / 6, depth: 24, back: 46 };
  const FOAM_MAX = 58;                    /* 泡沫頂最高停在管口下 58 px */

  /* ══════════════ 試管 ══════════════ */
  function tubeGeo(x, botY, o) {
    o = o || {};
    const R = o.R || TR, ri = R - 3, len = o.len || TLEN, mouthY = botY - len, innerBot = botY - 3;
    const level = o.level == null ? LEVEL : o.level;
    return { x, botY, mouthY, R, ri, len, innerBot, surfY: innerBot - (innerBot - mouthY) * level };
  }
  function tubePath(c, g, inner) {
    const r = inner ? g.ri : g.R, by = inner ? g.innerBot : g.botY;
    c.beginPath(); c.moveTo(g.x - r, g.mouthY); c.lineTo(g.x - r, by - r);
    c.arc(g.x, by - r, r, Math.PI, 0, true); c.lineTo(g.x + r, g.mouthY); c.closePath();
  }
  function tube(c, g, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return g;
    const t = o.t || 0, x = g.x;
    c.save(); c.globalAlpha *= Math.min(1, a);
    tubePath(c, g, false); c.fillStyle = COLS.glassFill; c.fill();
    c.save(); tubePath(c, g, true); c.clip();
    if (!o.noLiquid) {
      const sy = g.surfY, wob = Math.sin(t * 2.3) * 0.6;
      const surf = () => { c.moveTo(x - g.ri - 1, sy - 3 + wob); c.quadraticCurveTo(x, sy + 3 - wob, x + g.ri + 1, sy - 3 + wob); };
      c.beginPath(); surf(); c.lineTo(x + g.ri + 1, g.botY + 2); c.lineTo(x - g.ri - 1, g.botY + 2); c.closePath();
      c.fillStyle = o.liq || COLS.liq; c.fill();
      if (o.murk > 0.01 || o.bed > 0.01) murk(c, g, o.murk || 0, t, { bed: o.bed || 0 });
      if (o.inner) o.inner(c, g);
      c.beginPath(); surf(); c.strokeStyle = 'rgba(225,246,255,0.75)'; c.lineWidth = 1.8; c.stroke();
    } else if (o.inner) o.inner(c, g);
    c.restore();
    /* 玻璃外壁（上端開口）＋管口外翻的唇 */
    c.strokeStyle = COLS.glass; c.lineWidth = 2.6; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x - g.R - 3, g.mouthY - 1); c.quadraticCurveTo(x - g.R, g.mouthY, x - g.R, g.mouthY + 5);
    c.lineTo(x - g.R, g.botY - g.R); c.arc(x, g.botY - g.R, g.R, Math.PI, 0, true);
    c.lineTo(x + g.R, g.mouthY + 5); c.quadraticCurveTo(x + g.R, g.mouthY, x + g.R + 3, g.mouthY - 1); c.stroke();
    c.strokeStyle = 'rgba(225,245,255,0.5)'; c.lineWidth = 1.6;
    c.beginPath(); c.ellipse(x, g.mouthY - 1, g.R + 3, 3.4, 0, 0, TAU); c.stroke();
    /* 內壁線＋反光帶（緩慢上下移動） */
    c.strokeStyle = 'rgba(225,245,255,0.22)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(x - g.ri, g.mouthY + 4); c.lineTo(x - g.ri, g.innerBot - g.ri); c.moveTo(x + g.ri, g.mouthY + 4); c.lineTo(x + g.ri, g.innerBot - g.ri); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.16)'; W5.rr(c, x - g.R + 5, g.mouthY + 14, 4, g.len - 46, 2); c.fill();
    if (o.glint != null) {
      const gy = lerp(g.mouthY + 20, g.botY - 40, o.glint);
      const gr = c.createLinearGradient(0, gy - 26, 0, gy + 26);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = gr; c.fillRect(x - g.R + 4, gy - 26, 6, 52);
    }
    c.restore();
    return g;
  }

  /* ══════════════ 試管架（木製雙層，前視） ══════════════ */
  function rack(c, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const x0 = o.x0 == null ? RACK.x0 : o.x0, x1 = o.x1 == null ? RACK.x1 : o.x1;
    const top = o.top == null ? RACK.top : o.top, dy = top - RACK.top;
    const f0 = RACK.face0 + dy, f1 = RACK.face1 + dy, b0 = RACK.base0 + dy, b1 = RACK.base1 + dy, b2 = (o.base2 == null ? RACK.base2 : o.base2);
    const holes = o.holes || TX, hr = (o.R || TR) + 3;
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (o.part !== 'front') {
      /* 上層板頂面（透視一點點）＋孔 */
      c.fillStyle = COLS.woodTop; c.beginPath(); c.moveTo(x0 + 8, top); c.lineTo(x1 - 8, top); c.lineTo(x1, f0); c.lineTo(x0, f0); c.closePath(); c.fill();
      holes.forEach(hx => { c.fillStyle = '#3b2c1c'; c.beginPath(); c.ellipse(hx, (top + f0) / 2, hr, 3.6, 0, 0, TAU); c.fill(); });
      /* 底板頂面＋淺凹槽 */
      c.fillStyle = '#a8845a'; c.beginPath(); c.moveTo(x0 + 8, b0); c.lineTo(x1 - 8, b0); c.lineTo(x1, b1); c.lineTo(x0, b1); c.closePath(); c.fill();
      holes.forEach(hx => { c.fillStyle = 'rgba(59,44,28,0.75)'; c.beginPath(); c.ellipse(hx, (b0 + b1) / 2, hr - 3, 2.6, 0, 0, TAU); c.fill(); });
    }
    if (o.part !== 'back') {
      const board = (y, h) => {
        const gr = c.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, COLS.wood); gr.addColorStop(1, COLS.woodDark);
        c.fillStyle = gr; c.fillRect(x0, y, x1 - x0, h);
        c.fillStyle = 'rgba(255,236,200,0.28)'; c.fillRect(x0, y, x1 - x0, 1.6);
        c.strokeStyle = 'rgba(60,40,22,0.35)'; c.lineWidth = 1;
        for (let k = 0; k < 3; k++) { const yy = y + h * (0.3 + 0.22 * k); c.beginPath(); c.moveTo(x0 + 10 + k * 37, yy); c.bezierCurveTo(x0 + 90, yy - 2, x1 - 120, yy + 2, x1 - 14 - k * 23, yy); c.stroke(); }
        c.strokeStyle = 'rgba(40,26,14,0.7)'; c.lineWidth = 1.4; c.strokeRect(x0 + 0.5, y + 0.5, x1 - x0 - 1, h - 1);
      };
      /* 兩端立柱 */
      [x0, x1 - 14].forEach(px => {
        const gr = c.createLinearGradient(px, 0, px + 14, 0); gr.addColorStop(0, COLS.woodDark); gr.addColorStop(0.5, COLS.wood); gr.addColorStop(1, COLS.woodDark);
        c.fillStyle = gr; c.fillRect(px, top, 14, b2 - top);
        c.strokeStyle = 'rgba(40,26,14,0.7)'; c.lineWidth = 1.2; c.strokeRect(px + 0.5, top + 0.5, 13, b2 - top - 1);
      });
      board(f0, f1 - f0);
      board(b1, b2 - b1);
    }
    c.restore();
  }
  /* 試管上的白色標籤貼紙 */
  function tag(c, a, str, x, y) {
    if (a <= 0.02) return;
    C3.withA(c, a, () => {
      c.fillStyle = '#f1ede2'; W5.rr(c, x - 14, y, 28, 26, 3); c.fill();
      c.strokeStyle = 'rgba(120,130,120,0.7)'; c.lineWidth = 1; c.stroke();
      c.save(); c.font = W5.font(22, true); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = COLS.ink;
      c.fillText(str, x, y + 14); c.restore();
    });
  }

  /* ══════════════ 氣泡、泡沫、懸浮粉末 ══════════════ */
  function bubble(c, x, y, r, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02 || r < 0.5) return;
    c.save(); c.globalAlpha *= a;
    c.fillStyle = 'rgba(232,246,255,0.16)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.strokeStyle = W5.rgba(o.col || '#e8f6ff', 0.9); c.lineWidth = Math.max(1, r * 0.24); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.38, Math.max(0.7, r * 0.25), 0, TAU); c.fill();
    c.restore();
  }
  function bubbleField(c, g, tau, o) {
    o = o || {}; if (tau <= 0) return;
    const n = o.n || 34, rate = o.rate == null ? 1 : o.rate, seed = o.seed || 0;
    const y0 = o.src == null ? g.innerBot - 8 : o.src, y1 = (o.top == null ? g.surfY : o.top) + 2;
    const m = Math.round(n * clamp01(rate));
    for (let i = 0; i < m; i++) {
      const per = 0.75 + 0.7 * hash(seed + i * 3.17), ph = hash(seed + i * 5.71);
      const q = tau / per + ph, u = q - Math.floor(q), born = tau - u * per;
      if (born < 0) continue;
      const x = g.x + (hash(seed + i * 7.93 + Math.floor(q) * 1.3) * 2 - 1) * (g.ri - 4) + Math.sin(u * 9 + i) * 1.6;
      const y = lerp(y0, y1, u * u * 0.4 + u * 0.6), r = (1.4 + 2.4 * hash(seed + i * 2.21)) * (0.7 + 0.5 * u);
      bubble(c, x, y, r, { a: clamp01(u * 8) });
    }
  }
  function rareBubbles(c, g, tau, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a, seed = o.seed || 0;
    [[4.2, 0.3], [5.6, 2.9]].forEach((pp, k) => {
      const per = pp[0], q = (tau - pp[1]) / per; if (q < 0) return;
      const j = Math.floor(q), dt = (q - j) * per, rise = 2.6;
      if (dt > rise) return;
      const u = dt / rise, x = g.x + (hash(seed + k * 9.1 + j * 2.3) * 2 - 1) * (g.ri - 5);
      bubble(c, x + Math.sin(u * 6) * 1.2, lerp(g.innerBot - 10 - 20 * hash(seed + j), g.surfY + 3, u), 1.7, { a: a * clamp01(u * 6) * clamp01((1 - u) * 10) });
    });
  }
  function foamTop(g, tau, o) {
    o = o || {}; const mx = o.max == null ? (g.surfY - (g.mouthY + FOAM_MAX)) : o.max, k = o.k || 2.0;
    return tau <= 0 ? g.surfY : g.surfY - mx * (1 - Math.exp(-tau / k));
  }
  function foam(c, g, topY, t, o) {
    o = o || {}; const bot = g.surfY + 3; if (topY >= bot - 2) return;
    const seed = o.seed || 0, grey = o.grey == null ? 0.4 : o.grey, H = bot - topY, x0 = g.x - g.ri, w = g.ri * 2;
    c.save();
    c.fillStyle = W5.rgba(C3.mixHex('#eef4f2', '#9aa3a2', grey), 0.32);
    c.beginPath(); c.moveTo(x0, bot);
    for (let x = 0; x <= w; x += 4) c.lineTo(x0 + x, topY + 3 + Math.sin(x * 0.45 + t * 4 + seed) * 2.2);
    c.lineTo(x0 + w, bot); c.closePath(); c.fill();
    const n = Math.min(110, Math.round(H * 1.1));
    for (let j = 0; j < n; j++) {
      const hx = hash(seed + j * 3.1), hy = hash(seed + j * 7.7), r = 2.4 + 4.2 * hash(seed + j * 1.9);
      const x = x0 + r * 0.6 + hx * (w - r * 1.2) + Math.sin(t * 2.6 + j) * 0.8;
      const y = topY + r + hy * Math.max(0, H - r * 1.5) + Math.sin(t * 3.1 + j * 1.7) * 1.0;
      const tw = 0.55 + 0.45 * Math.sin(t * (1.4 + hash(seed + j * 4.3) * 2) + j);
      c.fillStyle = 'rgba(255,255,255,0.08)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      c.strokeStyle = W5.rgba(C3.mixHex('#f4faf8', '#b4bcbb', grey * 0.6), 0.5 + 0.4 * tw); c.lineWidth = 1.1; c.stroke();
      if (r > 4.5) { c.fillStyle = 'rgba(255,255,255,' + (0.5 * tw).toFixed(2) + ')'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, 1, 0, TAU); c.fill(); }
    }
    c.restore();
  }
  function murk(c, g, m, t, o) {
    o = o || {}; const bed = clamp01(o.bed || 0);
    if (m > 0.01) {
      c.fillStyle = 'rgba(48,54,56,' + (0.68 * clamp01(m)).toFixed(3) + ')';
      c.fillRect(g.x - g.ri - 1, g.surfY - 2, g.ri * 2 + 2, g.botY - g.surfY + 4);
      const H = g.innerBot - g.surfY - 10;
      for (let i = 0; i < 26; i++) {
        const sp = 0.25 + 0.35 * hash(i * 2.7 + 5), q = hash(i * 1.3 + 2) + t * sp;
        const y = g.innerBot - 6 - (q - Math.floor(q)) * H, x = g.x + Math.sin(t * (0.8 + hash(i)) + i * 2.1) * (g.ri - 4) * (0.4 + 0.6 * hash(i * 3.3));
        c.fillStyle = W5.rgba('#2a2f30', 0.8 * m); c.fillRect(x - 1.2, y - 1.2, 2.4, 2.4);
      }
    }
    if (bed > 0.01) {
      const top = g.innerBot - 4 - 9 * bed;
      c.fillStyle = COLS.mno2; c.beginPath(); c.moveTo(g.x - g.ri - 1, g.botY + 2);
      for (let x = -g.ri - 1; x <= g.ri + 1; x += 3) c.lineTo(g.x + x, top + Math.sin(x * 0.7 + t * 5) * 1.3 + Math.abs(x) * 0.12);
      c.lineTo(g.x + g.ri + 1, g.botY + 2); c.closePath(); c.fill();
      c.strokeStyle = COLS.mno2Rim; c.lineWidth = 1; c.stroke();
    }
  }

  /* ══════════════ 藥匙、粉末 ══════════════ */
  function spatula(c, x, y, ang, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const len = o.len || 115;
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.rotate(ang); c.lineCap = 'round';
    c.strokeStyle = 'rgba(11,26,21,0.8)'; c.lineWidth = 9; c.beginPath(); c.moveTo(16, 0); c.lineTo(len, 0); c.stroke();
    c.strokeStyle = '#c9d3d8'; c.lineWidth = 5; c.beginPath(); c.moveTo(16, 0); c.lineTo(len, 0); c.stroke();
    c.fillStyle = '#d9e2e6'; c.strokeStyle = 'rgba(11,26,21,0.8)'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(0, 0, 18, 9, 0, 0, TAU); c.fill(); c.stroke();
    const ld = clamp01(o.load || 0);
    if (ld > 0.02) {
      c.fillStyle = o.col || COLS.mno2;
      c.beginPath(); c.ellipse(-2 * (1 - ld), -3 * ld, 13 * Math.sqrt(ld), 7 * ld + 1, 0, 0, TAU); c.fill();
      c.strokeStyle = COLS.mno2Rim; c.lineWidth = 1.2; c.stroke();
    }
    c.restore();
  }
  const spoonTip = (x, y, ang) => ({ x: x - 18 * Math.cos(ang), y: y - 18 * Math.sin(ang) });
  function powder(c, x0, y0, surfY, bedY, tp, o) {
    o = o || {}; const n = o.n || 18, dur = o.dur || 1.1, sp = o.spread == null ? 3 : o.spread, seed = o.seed || 0, G = 900;
    let landed = 0;
    for (let i = 0; i < n; i++) {
      const rel = dur * hash(seed + i * 4.37), dt = tp - rel; if (dt < 0) continue;
      const x = x0 + (hash(seed + i * 2.9) * 2 - 1) * sp, tHit = Math.sqrt(2 * (surfY - y0) / G);
      let y;
      if (dt < tHit) y = y0 + 0.5 * G * dt * dt;
      else { y = surfY + 70 * (dt - tHit); if (y >= bedY) { landed++; continue; } }
      const r = 1.6 + 1.2 * hash(seed + i * 6.1);
      c.fillStyle = COLS.mno2; c.strokeStyle = COLS.mno2Rim; c.lineWidth = 0.9;
      c.beginPath(); c.arc(x + (dt > tHit ? Math.sin(dt * 6 + i) * 1.5 : 0), y, r, 0, TAU); c.fill(); c.stroke();
    }
    return landed / n;
  }

  /* ══════════════ 滴管（垂直、不畫手；照 C3.dropper 改寫：橡皮頭高度可調） ══════════════ */
  function dropper(c, x, tipY, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const len = o.len || 80, bh0 = o.bulb || 44, tw2 = 6, bw = 11, sq = clamp01(o.squeeze || 0), topY = tipY - len;
    c.save(); c.globalAlpha *= Math.min(1, a);
    const fill = clamp01(o.fill == null ? 0.4 : o.fill);
    if (fill > 0.01) {
      c.fillStyle = o.liq || COLS.glyc; c.globalAlpha *= 0.55;
      const fy = lerp(tipY - 4, topY + 8, fill);
      c.beginPath(); c.moveTo(x - tw2 + 2, tipY - 20); c.lineTo(x - bw + 2, tipY - 30); c.lineTo(x - bw + 2, fy); c.lineTo(x + bw - 2, fy);
      c.lineTo(x + bw - 2, tipY - 30); c.lineTo(x + tw2 - 2, tipY - 20); c.lineTo(x + 2, tipY - 2); c.lineTo(x - 2, tipY - 2); c.closePath(); c.fill();
      c.globalAlpha /= 0.55;
    }
    c.strokeStyle = COLS.glass; c.lineWidth = 2.3; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x - 2.5, tipY); c.lineTo(x - tw2, tipY - 20); c.lineTo(x - bw, tipY - 30); c.lineTo(x - bw, topY);
    c.moveTo(x + 2.5, tipY); c.lineTo(x + tw2, tipY - 20); c.lineTo(x + bw, tipY - 30); c.lineTo(x + bw, topY); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x - bw + 3, topY + 4, 3, len - 40);
    const bh = bh0 * (1 - 0.28 * sq), bwid = 17 + 5 * sq;
    const rg = c.createLinearGradient(x - bwid, 0, x + bwid, 0);
    rg.addColorStop(0, '#7a1e22'); rg.addColorStop(0.45, '#d0464c'); rg.addColorStop(1, '#5e1418');
    c.fillStyle = rg; c.beginPath();
    c.moveTo(x - bw - 2, topY + 4); c.lineTo(x - bw - 2, topY - 6);
    c.bezierCurveTo(x - bwid, topY - 10, x - bwid, topY - bh, x, topY - bh);
    c.bezierCurveTo(x + bwid, topY - bh, x + bwid, topY - 10, x + bw + 2, topY - 6);
    c.lineTo(x + bw + 2, topY + 4); c.closePath(); c.fill();
    c.strokeStyle = '#3a0c0f'; c.lineWidth = 1.6; c.stroke();
    c.restore();
  }
  /* 液滴：在管尖長大（grow 秒）→ 垂直落下（fall 秒）到液面；回傳 [{k 落到液面後的秒}]（給漣漪用） */
  function drops(c, x, tipY, surfY, times, tau, o) {
    o = o || {}; const grow = o.grow || 0.35, fall = o.fall || 0.45, col = o.col || COLS.glyc, out = [];
    times.forEach(t0 => {
      const d = tau - t0;
      if (d < -grow || d > fall + 3) { if (d > fall) out.push(d - fall); return; }
      if (d < 0) { const r = 4.2 * (1 + d / grow); if (r > 0.6) C3.drop(c, x, tipY + r * 1.2, r, col); return; }
      if (d < fall) { C3.drop(c, x, C3.dripY(d / fall, tipY + 5, surfY - 4), 4.2, col); return; }
      out.push(d - fall);
    });
    return out;
  }
  function ripple(c, g, k, o) {
    if (k <= 0 || k >= 1) return;
    c.save(); c.strokeStyle = 'rgba(236,250,255,' + (0.8 * (1 - k)).toFixed(2) + ')'; c.lineWidth = 1.5;
    c.beginPath(); c.ellipse(g.x, g.surfY + 1, 3 + (g.ri - 3) * k, 1.5 + 1.5 * k, 0, 0, TAU); c.stroke(); c.restore();
  }
  /* 甘油紋影：滴入後一條略折光的細紋慢慢往下沉、散開 */
  function schlieren(c, g, d, seed) {
    if (d <= 0 || d > 3.2) return;
    const a = 0.55 * (1 - d / 3.2), len = 70 * ease(clamp01(d / 2.2));
    c.save(); c.strokeStyle = 'rgba(236,250,246,' + a.toFixed(2) + ')'; c.lineWidth = 1.6; c.beginPath();
    for (let k = 0; k <= 12; k++) { const y = g.surfY + 2 + len * k / 12; c.lineTo(g.x + Math.sin(k * 0.9 + d * 3 + seed) * (2 + 4 * k / 12), y); }
    c.stroke(); c.restore();
  }

  /* ══════════════ 線香（帶火星／復燃） ══════════════ */
  function splint(c, tx, ty, ang, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const len = o.len || SPLINT.len, t = o.t || 0, sd = o.seed || 0, dx = Math.cos(ang), dy = Math.sin(ang);
    const em = Math.max(0, o.ember || 0), fl = clamp01(o.flame || 0);
    c.save(); c.globalAlpha *= Math.min(1, a); c.lineCap = 'round';
    /* 細煙（火星冒出，往上飄） */
    if ((o.smoke || 0) > 0.02) C3.smoke(c, tx + 1, ty - 4, t + sd, { a: o.smoke * 0.85, n: 7, h: 78, r: 2.6, spread: 9, col: '#cfd8d3', speed: 0.55 });
    /* 香身：紅褐色細棒 */
    c.strokeStyle = 'rgba(40,24,14,0.85)'; c.lineWidth = 7.5;
    c.beginPath(); c.moveTo(tx + dx * 4, ty + dy * 4); c.lineTo(tx + dx * len, ty + dy * len); c.stroke();
    c.strokeStyle = '#a5633a'; c.lineWidth = 4.6;
    c.beginPath(); c.moveTo(tx + dx * 10, ty + dy * 10); c.lineTo(tx + dx * len, ty + dy * len); c.stroke();
    c.strokeStyle = 'rgba(255,214,170,0.45)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(tx + dx * 12 - dy * 1.2, ty + dy * 12 + dx * 1.2); c.lineTo(tx + dx * (len - 2) - dy * 1.2, ty + dy * (len - 2) + dx * 1.2); c.stroke();
    /* 燒過的灰黑段 */
    c.strokeStyle = '#5c5550'; c.lineWidth = 4.6; c.beginPath(); c.moveTo(tx + dx * 2, ty + dy * 2); c.lineTo(tx + dx * 10, ty + dy * 10); c.stroke();
    c.strokeStyle = 'rgba(190,184,176,0.8)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(tx + dx * 3 + dy * 1.6, ty + dy * 3 - dx * 1.6); c.lineTo(tx + dx * 9 + dy * 1.6, ty + dy * 9 - dx * 1.6); c.stroke();
    /* 火星 */
    if (em > 0.02) {
      const fk = 0.85 + 0.15 * Math.sin(t * 13 + sd) * Math.sin(t * 7.3 + sd * 2), e = Math.min(2, em) * fk;
      W5.glow(c, tx, ty, 10 + 10 * e, '#ff6a3d', Math.min(0.9, 0.45 * e));
      c.fillStyle = '#e0401e'; c.beginPath(); c.arc(tx, ty, 3.6, 0, TAU); c.fill();
      c.fillStyle = C3.mixHex('#ff8a3c', '#fff2b0', clamp01(e - 0.8)); c.beginPath(); c.arc(tx, ty, 2 + 0.6 * e, 0, TAU); c.fill();
      if (em > 1.05) {        /* 變亮時迸出小火花 */
        const k = clamp01(em - 1);
        for (let i = 0; i < 6; i++) {
          const q = t * 1.8 + hash(sd + i * 3.7), u = q - Math.floor(q), an = -Math.PI / 2 + (hash(sd + i * 5.3 + Math.floor(q)) - 0.5) * 2.2;
          const r = 4 + 18 * u; c.fillStyle = 'rgba(255,214,120,' + (k * (1 - u)).toFixed(2) + ')';
          c.beginPath(); c.arc(tx + Math.cos(an) * r, ty + Math.sin(an) * r, 1.4, 0, TAU); c.fill();
        }
      }
    }
    /* 火焰（剛點著／復燃）：火焰往上，包住香頭 */
    if (fl > 0.02) {
      W5.glow(c, tx, ty - 10 * fl, 46 * fl, '#ffa640', 0.35 * fl);
      C3.flame(c, tx, ty + 4, 42 * fl, t, { w: 14 * fl, seed: sd });
    }
    c.restore();
  }
  function splintPose(x, k, o) {
    o = o || {};
    const mouthY = o.mouthY == null ? MOUTH : o.mouthY, depth = o.depth == null ? SPLINT.depth : o.depth;
    const back = o.back == null ? SPLINT.back : o.back, tilt = o.tilt == null ? SPLINT.tilt : o.tilt;
    const ang = -Math.PI / 2 + tilt, ix = x - 6, iy = mouthY + depth, d = back * (1 - ease(clamp01(k)));
    return { x: ix + Math.cos(ang) * d, y: iy + Math.sin(ang) * d, ang };
  }
  function flameBurst(c, x, y, k) {
    if (k <= 0.01 || k >= 1) return;
    C3.flash(c, x, y - 8, Math.sin(Math.PI * k), COLS.eq, 30);
  }

  /* ══════════════ 本檔場景 ══════════════ */
  const ABS = s => T0[s.n - 1] + s.u;
  const G = TX.map(x => tubeGeo(x, TB));
  /* 事件時刻（絕對秒） */
  const POUR0 = T0[1] + 1.8, POUR_DUR = 1.1;                         /* 藥匙倒粉 */
  const T_MN = POUR0 + Math.sqrt(2 * (G[1].surfY - (SPOON_POUR.y + 11)) / 900);   /* 第一粒粉末入水 */
  const DROP_T = [T0[1] + 6.6, T0[1] + 7.5, T0[1] + 8.4];           /* 甘油三滴離開管尖 */
  const T_GLY = DROP_T[0] + 0.45;
  const T_RELIT = T0[3] + 0.7;                                       /* B 復燃 */

  /* 狀態膠囊時間表 */
  const ST = [
    [[5.6, '偶爾小氣泡', 'Rare bubbles', 'dim'], [T0[2] + 4.6, '火星沒變', 'No change', 'white'], [T0[3] + 2.2, '沒有復燃', 'No relight', 'dim']],
    [[5.6, '偶爾小氣泡', 'Rare bubbles', 'dim'], [T0[1] + 3.0, '大量冒泡', 'Fizzing hard', 'fast'], [T0[2] + 6.6, '火星變亮', 'Glows brighter', 'eq'], [T0[3] + 1.2, '復燃！', 'Relights!', 'eq']],
    [[5.6, '偶爾小氣泡', 'Rare bubbles', 'dim'], [T0[1] + 9.2, '更平靜', 'Even calmer', 'white'], [T0[2] + 8.6, '火星沒變', 'No change', 'white'], [T0[3] + 2.6, '沒有復燃', 'No relight', 'dim']]
  ];
  function statusPill(c, i, at) {
    const ev = ST[i], x = LEG.x + LEG.w - 14, y = LEG.y + 28 + i * 52;
    for (let j = ev.length - 1; j >= 0; j--) {
      if (at < ev[j][0]) continue;
      const k = ease(seg(at, ev[j][0], ev[j][0] + 0.45));
      if (j > 0 && k < 1) { const p = ev[j - 1]; P(c, 1 - k, L(p[1], p[2]), x, y, COLS[p[3]], 22, 'right', false, 200); }
      const e = ev[j]; P(c, k, L(e[1], e[2]), x, y, COLS[e[3]], 22, 'right', false, 200);
      return at - ev[j][0];
    }
    return -1;
  }
  function legend(c, at, s) {
    C3.panel(c, LEG.x, LEG.y, LEG.w, LEG.h, { bg: 'rgba(11,26,21,0.85)' });
    const rows = [['只有雙氧水', 'H₂O₂ only', COLS.white], ['加二氧化錳（黑色粉末）', '+ MnO₂ (black powder)', COLS.cat], ['加幾滴甘油', '+ glycerin drops', COLS.cat]];
    rows.forEach((r, i) => {
      const a = s.n === 1 ? ease(seg(s.u, 2.6 + 0.6 * i, 3.1 + 0.6 * i)) : 1, y = LEG.y + 28 + i * 52, bx = LEG.x + 28;
      if (a <= 0.02) return;
      C3.withA(c, a, () => {
        c.fillStyle = '#f1ede2'; c.beginPath(); c.arc(bx, y, 17, 0, TAU); c.fill();
        c.save(); c.font = W5.font(22, true); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = COLS.ink; c.fillText('ABC'[i], bx, y + 1); c.restore();
      });
      T(c, a, L(r[0], r[1]), LEG.x + 56, y, r[2], 22, 'left', false, 262);
      if (i < 2) C3.withA(c, a * 0.5, () => { c.strokeStyle = 'rgba(246,243,234,0.18)'; c.lineWidth = 1; c.beginPath(); c.moveTo(LEG.x + 14, y + 26); c.lineTo(LEG.x + LEG.w - 14, y + 26); c.stroke(); });
      statusPill(c, i, at);
    });
  }
  function noteCard(c, lines, u) {
    C3.panel(c, NOTE.x, NOTE.y, NOTE.w, NOTE.h, { bg: 'rgba(11,26,21,0.85)' });
    lines.forEach((ln, i) => {
      const la = ease(seg(u, ln[3], ln[3] + 0.5)), y = NOTE.y + 26 + i * 32;
      if (ln[0] === '#eq') eqLine(c, la, NOTE.x + 16, y);
      else T(c, la, L(ln[0], ln[1]), NOTE.x + 16, y, ln[2], 22, 'left', false, NOTE.w - 32);
    });
  }
  /* 2H₂O₂ → 2H₂O ＋ O₂（反應物藍、生成物橘） */
  function eqLine(c, a, x, y) {
    if (a <= 0.02) return;
    const parts = [['2H₂O₂', COLS.react], [' → ', COLS.white], ['2H₂O + O₂', COLS.prod]];
    let xx = x; parts.forEach(p => { xx += T(c, a, p[0], xx, y, p[1], 24, 'left', true); });
  }
  const swap = (u, a) => [1 - ease(seg(u, a - 0.3, a)), ease(seg(u, a, a + 0.3))];

  /* 畫三支試管＋架子（含內容物） */
  function scene(c, s, o) {
    o = o || {};
    const at = ABS(s), t = at;
    C3.backdrop(c, { bench: BENCH });
    rack(c, { part: 'back' });
    G.forEach((g0, i) => {
      const yOff = s.n === 1 ? -170 * (1 - ease(seg(s.u, 0.2 + 0.55 * i, 1.3 + 0.55 * i))) : 0;
      const ta = s.n === 1 ? ease(seg(s.u, 0.1 + 0.55 * i, 0.5 + 0.55 * i)) : 1;
      const g = yOff ? tubeGeo(g0.x, TB + yOff) : g0;
      if (o.hi && o.hi[i] > 0.02) C3.withA(c, o.hi[i], () => W5.glow(c, g.x, g.surfY - 40, 90, o.hiCol ? o.hiCol[i] : COLS.eq, 0.22));
      const tauB = at - T_MN;
      const opt = { a: ta, t, glint: ((t * 0.12 + i * 0.31) % 1) };
      if (i === 1 && tauB > 0) {
        const mx = ease(clamp01(tauB / 1.6));
        opt.murk = mx; opt.bed = clamp01(o.bedB == null ? 1 : o.bedB);
        opt.inner = (cc, gg) => {
          bubbleField(cc, gg, tauB, { rate: ease(clamp01(tauB / 0.8)), seed: 7, n: 38, top: foamTop(gg, tauB) + 6 });
          foam(cc, gg, foamTop(gg, tauB), t, { seed: 3, grey: 0.5 * mx });
        };
      } else {
        opt.inner = (cc, gg) => {
          const calm = i === 2 && at > T_GLY;
          if (!calm) rareBubbles(cc, gg, at, { seed: 11 + i * 17 });
          if (i === 2) {
            DROP_T.forEach((d0, k) => schlieren(cc, gg, at - d0 - 0.45, k * 2.1));
            DROP_T.forEach(d0 => ripple(cc, gg, (at - d0 - 0.45) / 0.7));
          }
        };
      }
      tube(c, g, opt);
    });
    rack(c, { part: 'front' });
    G.forEach((g, i) => {
      const ta = s.n === 1 ? ease(seg(s.u, 1.3 + 0.55 * i, 1.7 + 0.55 * i)) : 1;
      tag(c, ta, 'ABC'[i], g.x, TAG_Y[0]);
    });
    return at;
  }

  /* 線香三支（第 3、4 步） */
  function splints(c, s) {
    const at = ABS(s), t = at;
    G.forEach((g, i) => {
      let k, burn, ember, smoke, flame = 0;
      if (s.n === 3) {
        const u = s.u;
        k = ease(seg(u, 3.0 + 2 * i, 4.2 + 2 * i));
        burn = 1 - ease(seg(u, 1.4, 2.0));
        ember = seg(u, 1.5, 1.9);
        smoke = ember;
        if (i === 1) ember += 0.9 * ease(seg(u, 6.2, 7.2));
      } else {
        k = 1; burn = 0; smoke = 1; ember = 1;
        if (i === 1) { ember = 1.9 * (1 - seg(at, T_RELIT, T_RELIT + 0.5)) + 0.6; flame = ease(seg(at, T_RELIT, T_RELIT + 0.45)); smoke = 1 - flame; }
      }
      const p = splintPose(g.x, k), a = s.n === 3 ? ease(seg(s.u, 0, 0.6)) : 1;
      splint(c, p.x, p.y, p.ang, { a, ember, smoke, flame: Math.max(flame, burn), t, seed: i * 2.3 });
      if (s.n === 3 && burn > 0.02 && burn < 0.98) C3.smoke(c, p.x, p.y - 10, t, { a: Math.sin(Math.PI * burn) * 0.9, n: 5, h: 40, r: 6, spread: 12, col: '#cfd8d3', speed: 1.1 });
      if (i === 1 && s.n === 4) flameBurst(c, p.x, p.y, seg(at, T_RELIT - 0.05, T_RELIT + 0.9));
    });
  }

  /* ───────── 第 1 步：三支試管裝雙氧水 ───────── */
  function step1(c, s) {
    const u = s.u, k = s.k;
    const hi = [0, 1, 2].map(i => ease(seg(u, 2.6 + 0.6 * i, 3.1 + 0.6 * i)) * (1 - ease(seg(u, 3.6 + 0.6 * i, 4.4 + 0.6 * i))));
    const at = scene(c, s, { hi });
    legend(c, at, s);
    noteCard(c, [
      ['3% 雙氧水（過氧化氫 H₂O₂）', '3% hydrogen peroxide (H₂O₂)', COLS.react, 0.6],
      ['無色透明，各約 1/3 管', 'Colourless, each about 1/3 full', COLS.white, 1.8],
      ['自己會慢慢分解，但非常慢', 'Breaks down by itself — very slowly', COLS.dim, 5.6],
      ['偶爾才冒出一個極小的氣泡', 'Only a rare, tiny bubble', COLS.dim, 6.6]
    ], u);
    C3.stamp(c, L('三管一樣', 'All the same'), STAMP.x, STAMP.y, COLS.react, seg(u, 8.2, 8.8), k, 24, 300);
    C3.title(c, k, L('三支試管裝雙氧水', 'Three tubes of H₂O₂'));
    const [o1, o2] = swap(u, 5.2);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('試管架上三支試管，各裝約 1/3 管的 3% 雙氧水（無色透明）', 'Three test tubes in a rack, each about 1/3 full of colourless 3% H₂O₂'), COL.yellow);
    C3.caption(c, k * o2, L('貼上標籤 A、B、C；仔細看：偶爾才冒出一個極小的氣泡', 'Labelled A, B, C. Look closely: only a rare, tiny bubble'), COL.yellow);
  }

  /* ───────── 第 2 步：加入二氧化錳、甘油 ───────── */
  function step2(c, s) {
    const u = s.u, k = s.k, at = ABS(s);
    const hiB = ease(seg(u, 2.6, 3.2)) * (1 - 0.6 * ease(seg(u, 5.0, 6.0)));
    const hiC = ease(seg(u, 8.8, 9.4));
    const tp = at - POUR0;
    const at0 = scene(c, s, { hi: [0, hiB, hiC], hiCol: [COLS.eq, COLS.fast, COLS.white], bedB: ease(seg(u, 2.6, 3.6)) });
    /* 藥匙：從上方下來 → 管口上方傾斜輕敲倒粉 → 退回上方 */
    const inK = ease(seg(u, 0.2, 1.5)), outK = ease(seg(u, 3.2, 4.4));
    const tilt = ease(seg(u, 1.5, 1.9)) * (1 - ease(seg(u, 3.0, 3.4)));
    const tap = Math.sin(seg(u, 1.9, 3.0) * Math.PI * 8) * 0.06 * (u > 1.9 && u < 3.0 ? 1 : 0);
    const ang = lerp(-0.25, SPOON_POUR.ang, tilt) + tap;
    const sx = SPOON_POUR.x, sy = lerp(-40, SPOON_POUR.y, inK) - 230 * outK;
    if (u < 4.5) {
      const tip = spoonTip(sx, sy, SPOON_POUR.ang);
      if (tp > 0) powder(c, tip.x + 2, tip.y + 2, G[1].surfY, G[1].innerBot - 8, tp, { dur: POUR_DUR, seed: 5 });
      spatula(c, sx, sy, ang, { load: 1 - seg(u, 1.85, 1.85 + POUR_DUR) });
    } else if (tp > 0) powder(c, spoonTip(sx, sy, SPOON_POUR.ang).x + 2, SPOON_POUR.y - 7, G[1].surfY, G[1].innerBot - 8, tp, { dur: POUR_DUR, seed: 5 });
    /* 滴管：垂直降到 C 管口正上方 → 擠三滴 → 往上離開 */
    const dIn = ease(seg(u, 4.8, 6.0)), dOut = ease(seg(u, 9.2, 10.4));
    const tipY = lerp(-60, DROP_TIP_Y, dIn) - 260 * dOut;
    const sq = DROP_T.reduce((m, d0) => Math.max(m, Math.sin(Math.PI * seg(at, d0 - 0.4, d0 + 0.15))), 0);
    if (u > 4.6 && u < 10.6) {
      drops(c, TX[2], tipY, G[2].surfY, DROP_T, at, {});
      dropper(c, TX[2], tipY, { squeeze: sq, fill: 0.55 - 0.08 * DROP_T.filter(d => at > d).length });
    }
    legend(c, at0, s);
    noteCard(c, [
      ['#eq', '', null, 0.4],
      ['B：二氧化錳讓分解變得很快', 'B: MnO₂ makes it break down fast', COLS.fast, 3.2],
      ['氣泡就是氧氣 O₂', 'The bubbles are oxygen, O₂', COLS.prod, 4.6],
      ['C：甘油讓分解變得更慢', 'C: glycerin slows it down', COLS.white, 9.2]
    ], u);
    C3.stamp(c, L('B 冒泡最快', 'B fizzes fastest'), STAMP.x, STAMP.y, COLS.fast, seg(u, 10.6, 11.2), k, 24, 300);
    C3.title(c, k, L('加入二氧化錳、甘油', 'Add MnO₂ and glycerin'));
    const [o1, o2] = swap(u, 5.0);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('藥匙伸到 B 管口上方，倒入少量黑色二氧化錳：B 立刻大量冒泡', 'The spatula tips a little black MnO₂ into B: it fizzes at once'), COL.yellow);
    C3.caption(c, k * o2, L('滴管垂直懸在 C 管口正上方、不碰管壁，滴入幾滴甘油：C 比 A 還平靜', 'A dropper held straight above C adds glycerin: C is even calmer than A'), COL.yellow);
  }

  /* ───────── 第 3 步：插入帶火星的線香 ───────── */
  function step3(c, s) {
    const u = s.u, k = s.k;
    const hi = [ease(seg(u, 4.2, 4.8)) * (1 - ease(seg(u, 5.6, 6.2))), ease(seg(u, 6.2, 6.8)), ease(seg(u, 8.2, 8.8)) * (1 - ease(seg(u, 9.6, 10.2)))];
    const at = scene(c, s, { hi, hiCol: [COLS.white, COLS.eq, COLS.white] });
    splints(c, s);
    legend(c, at, s);
    noteCard(c, [
      ['帶火星的線香：檢驗氧氣', 'Glowing splint: a test for O₂', COLS.eq, 0.6],
      ['氧氣能幫助燃燒（助燃）', 'Oxygen helps things burn', COLS.prod, 1.8],
      ['伸進管口內上方', 'Held just inside the mouth', COLS.white, 3.2],
      ['不碰液面、不碰泡沫', 'Not touching liquid or foam', COLS.dim, 4.4]
    ], u);
    C3.stamp(c, L('B 的火星變亮', 'B glows brighter'), STAMP.x, STAMP.y, COLS.eq, seg(u, 9.4, 10.0), k, 24, 300);
    C3.title(c, k, L('插入帶火星的線香', 'Insert a glowing splint'));
    const [o1, o2] = swap(u, 2.8);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('點燃線香再吹熄，留下紅色火星、冒著細煙：帶火星的線香', 'Light a splint, then blow it out: a red glowing tip with thin smoke'), COL.yellow);
    C3.caption(c, k * o2, L('依序伸進 A、B、C 的管口內上方：不碰液面，也不碰泡沫', 'Lower one just inside each mouth (A, B, C), clear of liquid and foam'), COL.yellow);
  }

  /* ───────── 第 4 步：B 復燃：氧氣 ───────── */
  function step4(c, s) {
    const u = s.u, k = s.k, t = ABS(s);
    const hb = ease(seg(u, 0.7, 1.2)) * (0.75 + 0.25 * Math.sin(t * 3.2));
    const hac = ease(seg(u, 2.2, 2.7)) * (1 - ease(seg(u, 4.0, 4.6)));
    const at = scene(c, s, { hi: [hac, hb, hac], hiCol: [COLS.dim, COLS.prod, COLS.dim] });
    splints(c, s);
    legend(c, at, s);
    noteCard(c, [
      ['B 復燃 → 產生大量氧氣', 'B relights → lots of O₂', COLS.eq, 1.4],
      ['正催化劑（加速）：二氧化錳', 'Positive catalyst (faster): MnO₂', COLS.fast, 4.2],
      ['負催化劑（減緩）：甘油', 'Negative catalyst (slower): glycerin', COLS.white, 5.6],
      ['市售雙氧水就這樣保存', 'That is how bottled H₂O₂ is kept', COLS.dim, 7.0]
    ], u);
    C3.stamp(c, L('B 產生大量氧氣', 'B makes lots of O₂'), STAMP.x, STAMP.y, COLS.prod, seg(u, 9.4, 10.0), k, 24, 300);
    C3.title(c, k, L('B 復燃：氧氣', 'B relights: oxygen'));
    const [o1, o2] = swap(u, 4.0);
    C3.caption(c, k * o1 * ease(seg(u, 0.3, 0.8)), L('只有 B 的線香復燃：火星變成火焰——B 產生了大量氧氣', "Only B's splint bursts into flame: B is giving off lots of oxygen"), COL.yellow);
    C3.caption(c, k * o2, L('二氧化錳加速分解＝正催化劑；甘油減緩分解＝負催化劑', 'MnO₂ speeds it up: positive catalyst. Glycerin slows it: negative catalyst'), COL.yellow);
  }

  W5.register('mno2', {
    canvas: 'cvs-mno2',
    steps: STEPS,
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });

  /* ══════════════ 匯出（給 reuse 動畫與雙氧水動手做借用） ══════════════ */
  window.C2Mno2 = {
    LAYOUT: { BENCH, TX, TB, TLEN, TR, TRI, MOUTH, SURF: G[0].surfY, LEVEL, RACK, LEG, NOTE, STAMP, TAG_Y, SPOON_POUR, DROP_TIP_Y, SPLINT, FOAM_MAX },
    COLS,
    tubeGeo, tubePath, tube, rack, tag,
    bubble, bubbleField, rareBubbles, foam, foamTop, murk,
    spatula, spoonTip, powder,
    dropper, drops, ripple,
    splint, splintPose, flameBurst
  };
})();
