/* ==================================================================
   chem3_cave_1203_v1.js ｜ 鐘乳石：溶蝕向右，沉積向左（cvs-cave，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3；本檔只讀不改，需要的輔助函式寫在本檔內）。
   畫面：全幅剖面側視——上＝天空（雨雲、雨滴）、草地與土壤（CO₂ 小分子）；中＝石灰岩層（一條細岩縫通到洞頂）；
         下＝洞穴（洞頂鐘乳石、洞底石筍、右側一根早已連成的石柱）。
         左上＝放大鏡（微觀：雨滴／岩縫壁面／洞頂水滴／鐘乳石尖端）；放大鏡下＝圖例；
         左下＝方向膠囊；右下＝常駐化學式條 CaCO₃(固) + H₂O + CO₂ ⇌ Ca(HCO₃)₂(aq)（⇌ 依步驟高亮）；最下＝字幕條。
   四步（steps [11,11,11,12]）：
     1 雨水溶入 CO₂ — 雨滴從雲落下，穿過空氣、滲進土壤（空氣、土壤裡飄著 CO₂ 小分子），越往下顏色越轉淡粉；
       放大鏡：一顆大雨滴，外面的 CO₂ 一個個鑽進水滴（6 個），水滴由淡藍轉淡粉，最後標「弱酸性」；
       化學式條的 H₂O、CO₂ 以淡粉閃動；字幕「雨水落下…」→「雨水溶入 CO₂ → 弱酸性水」。
     2 向右：溶蝕岩石 — 粉色弱酸性水沿岩縫往下滲，岩縫變寬、洞穴輪廓向外擴大（虛線＝原本洞壁），洞底細流把溶出物帶走；
       放大鏡：岩縫壁面的 CaCO₃ 小方塊，CO₂＋H₂O 靠近 → 青色閃光 → 方塊消失、變成 Ca²⁺＋2 HCO₃⁻ 被水流帶走（6 塊、壁面後退兩排）；
       化學式條 ⇌ 上方青色箭頭拉長並發光、Ca(HCO₃)₂ 變青；左下「向右 → 溶蝕」；字幕「溶蝕：碳酸鈣 → 碳酸氫鈣」。
     3 洞頂：CO₂ 逸散 — 水從洞頂小鐘乳石尖端滲出、掛成一顆水滴（由粉轉淡藍）；CO₂ 小分子不斷從水滴跑到洞穴空氣中、右側淡水蒸氣上升；
       放大鏡：洞頂下的水滴裡有 Ca²⁺、HCO₃⁻、H₂O、CO₂，CO₂ 一個個離開水滴（4 個）、H₂O 蒸發（3 個），水滴變小；
       化學式條 H₂O、CO₂ 以珊瑚色閃動、下方珊瑚箭頭開始變長；左下「CO₂、H₂O 減少」；字幕「水滴滲出，CO₂ 跑掉、水蒸發」。
     4 向左：沉積成石柱 — 右上年數計（畫面 1 秒 ＝ 100 年，0 → 1200 年）；水滴一滴滴從鐘乳石尖端落到石筍頂，
       鐘乳石往下變長、石筍往上長高（表面一層白色沉澱閃亮）；右側早已連成的「石柱」示意最後結果；
       放大鏡：Ca²⁺＋2 HCO₃⁻ 聚到尖端 → 珊瑚色閃光 → 新的 CaCO₃ 方塊接到尖端下方（3 塊），同時放出 CO₂ 與 H₂O；
       化學式條 ⇌ 下方珊瑚箭頭拉長發光、CaCO₃(固) 變珊瑚色；左下「← 向左 沉積」；字幕「沉積：析出碳酸鈣…」。
   【示意／簡化（黃區）】
     ① 岩層厚度、洞穴大小、岩縫位置與走向、雨水與滲水的流動路徑全為示意，比例不按真實；洞穴在第 2 步 11 秒內明顯變大是時間壓縮
        （真實溶洞要數萬～數百萬年）。
     ② 年數計「畫面 1 秒 ＝ 100 年」、第 4 步 0 → 1200 年、鐘乳石變長約 50 px、石筍長高約 40 px 都是示意，長度不代表真實公分數；
        右側早已連成的石柱只示意「長得夠久會上下相連」，不代表 1200 年就能形成。
     ③ 雨滴變粉紅＝「溶了 CO₂ 的弱酸性水」的辨識色（真實雨水無色）；岩縫水由粉轉淡藍＝CO₂ 逸散後酸性變弱的示意。
     ④ 放大鏡把碳酸鈣畫成「CaCO₃ 小方塊」（不畫晶格與 CO₃²⁻ 離子）；反應整合成一步
        CaCO₃ ＋ H₂O ＋ CO₂ ⇌ Ca²⁺ ＋ 2 HCO₃⁻，省略 H₂CO₃、CO₃²⁻ 等中間步驟與水合作用；
        化學式條寫成 Ca(HCO₃)₂(aq)，放大鏡裡則畫成溶液中的 Ca²⁺ 與 HCO₃⁻。
     ⑤ 放大鏡中的分子／離子個數（雨滴 6 個 CO₂、壁面溶掉 6 塊、水滴逸出 4 個 CO₂ 與 3 個 H₂O、尖端長 3 塊）、大小、速度都是示意。
     ⑥ 土壤 CO₂ 比空氣多（植物根部呼吸、有機物分解）只以小分子較多表示，不代表真實濃度比例。
     ⑦ 第 3 步只畫一顆掛著的水滴；第 4 步水滴每 1.5 秒滴一次是時間壓縮示意。
   draw 為時間純函式（只看 s.n / s.u / s.t / s.k）；所有事件時間表在載入時固定排定、亂數一律 W5.hash；不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const COL = C3.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const PINK = '#f5a3c7', BLUE = COL.water, FWD = COL.fwd, REV = COL.rev;

  /* ── 版面 ── */
  const GRASS = 168, SOIL = 178, LIME = 226, FLOOR = 420;
  const MX = 640, CRX = 596, COLX = 820;                     /* 主鐘乳石 x、岩縫頂 x、石柱 x */
  const LX = 140, LY = 192, LR = 112;                        /* 放大鏡 */
  const FB = { x: 300, y: 462, w: 644, h: 44 };              /* 化學式條 */
  const bump = (k, a, b) => { const m = (a + b) / 2; return k < a || k > b ? 0 : k < m ? ease((k - a) / (m - a)) : 1 - ease((k - m) / (b - m)); };

  /* ── 洞穴幾何（g 0..1：溶蝕擴大程度）── */
  const caveL = g => lerp(392, 334, g), caveR = g => lerp(906, 930, g), caveH = g => lerp(96, 124, g);
  function caveQ(x, g) { const xl = caveL(g), xr = caveR(g); return (x - (xl + xr) / 2) / ((xr - xl) / 2); }
  function roofY(x, g) {
    const q = caveQ(x, g); if (Math.abs(q) >= 1) return FLOOR;
    const s = Math.sqrt(1 - Math.pow(Math.abs(q), 4));
    return FLOOR - caveH(g) * s + (4 * Math.sin(x * 0.031) + 3 * Math.sin(x * 0.077 + 1.3)) * s;
  }
  function floorY(x, g) { const q = caveQ(x, g); return Math.abs(q) >= 1 ? FLOOR : FLOOR + 8 * Math.sqrt(1 - Math.pow(Math.abs(q), 4)); }
  function cavePath(c, g) {
    const xl = caveL(g), xr = caveR(g);
    c.beginPath(); c.moveTo(xl, FLOOR);
    for (let x = xl; x <= xr; x += 4) c.lineTo(x, roofY(x, g));
    c.lineTo(xr, FLOOR);
    for (let x = xr; x >= xl; x -= 4) c.lineTo(x, floorY(x, g));
    c.closePath();
  }
  function crackPt(s, g) {
    const ry = roofY(MX, g);
    return [lerp(CRX, MX, s) + 11 * Math.sin(s * 9.5 + 0.6) * (1 - s) * Math.min(1, s * 6), lerp(LIME, ry, s)];
  }

  /* ── 本檔區域輔助：水滴外形、CaCO₃ 小方塊、鐘乳石／石筍 ── */
  function dropPath(c, x, y, r) {   /* 與 C3.drop 同外形：尖頂在 y − 1.9r */
    c.beginPath(); c.moveTo(x, y - r * 1.9); c.bezierCurveTo(x + r * 0.4, y - r * 1.1, x + r, y - r * 0.4, x + r, y + r * 0.1);
    c.arc(x, y + r * 0.1, r, 0, Math.PI); c.bezierCurveTo(x - r, y - r * 0.4, x - r * 0.4, y - r * 1.1, x, y - r * 1.9); c.closePath();
  }
  /* 放大鏡內（已 translate 到鏡心）寫字：先移回畫布座標再寫，檢查框才會是真實位置 */
  let OFF = [0, 0];
  function TL(c, a, str, x, y, col, size, align, mono, maxW) {
    c.save(); c.translate(-OFF[0], -OFF[1]); const w = T(c, a, str, x + OFF[0], y + OFF[1], col, size, align, mono, maxW); c.restore(); return w;
  }
  function PL(c, a, str, x, y, col, size, align, mono, maxW) {
    c.save(); c.translate(-OFF[0], -OFF[1]); const r = P(c, a, str, x + OFF[0], y + OFF[1], col, size, align, mono, maxW); c.restore(); return r;
  }
  function tile(c, x, y, a, o) {
    o = o || {}; if (a <= 0.02) return;
    const w = o.w || 60, h = o.h || 30;
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (o.glow) W5.glow(c, x, y, w * 0.9, o.glow, 0.5 * o.glowA);
    const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, '#9a927a'); g.addColorStop(1, '#756f5f');
    c.fillStyle = g; W5.rr(c, x - w / 2, y - h / 2, w, h, 7); c.fill();
    c.lineWidth = 2; c.strokeStyle = o.rim || '#e6dfc8'; c.stroke();
    c.restore();
    const inL = !OFF[0] || Math.hypot(Math.abs(x) + w / 2 - 4, Math.abs(y) + h / 2 - 4) <= LR - 4;
    if (o.text !== false && w >= 56 && inL) TL(c, a, 'CaCO₃', x, y, COL.white, 18, 'center', true, w - 6);
  }
  function stalactite(c, x, y0, len, w, o) {
    o = o || {};
    const gt = c.createLinearGradient(0, y0, 0, y0 + len); gt.addColorStop(0, '#cbbd9f'); gt.addColorStop(1, '#f6efe0');
    c.fillStyle = gt; c.strokeStyle = 'rgba(110,95,75,0.85)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(x - w, y0 - 4); c.quadraticCurveTo(x - w * 0.42, y0 + len * 0.62, x, y0 + len);
    c.quadraticCurveTo(x + w * 0.42, y0 + len * 0.62, x + w, y0 - 4); c.closePath(); c.fill(); c.stroke();
    if (o.shine > 0.02) {   /* 新沉積的白色薄層 */
      c.save(); c.globalAlpha *= o.shine; c.strokeStyle = '#ffffff'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x - w * 0.62, y0 + len * 0.28); c.quadraticCurveTo(x - w * 0.3, y0 + len * 0.75, x, y0 + len);
      c.quadraticCurveTo(x + w * 0.3, y0 + len * 0.75, x + w * 0.62, y0 + len * 0.28); c.stroke(); c.restore();
    }
  }
  function stalagmite(c, x, y0, len, w, o) {
    o = o || {};
    const gs = c.createLinearGradient(0, y0 - len, 0, y0); gs.addColorStop(0, '#f6efe0'); gs.addColorStop(1, '#cbbd9f');
    c.fillStyle = gs; c.strokeStyle = 'rgba(110,95,75,0.85)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(x - w, y0 + 4); c.quadraticCurveTo(x - w * 0.45, y0 - len * 0.6, x, y0 - len);
    c.quadraticCurveTo(x + w * 0.45, y0 - len * 0.6, x + w, y0 + 4); c.closePath(); c.fill(); c.stroke();
    if (o.shine > 0.02) {
      c.save(); c.globalAlpha *= o.shine; c.strokeStyle = '#ffffff'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x - w * 0.55, y0 - len * 0.3); c.quadraticCurveTo(x - w * 0.25, y0 - len * 0.8, x, y0 - len);
      c.quadraticCurveTo(x + w * 0.25, y0 - len * 0.8, x + w * 0.55, y0 - len * 0.3); c.stroke(); c.restore();
    }
  }

  /* ── 剖面場景 ── */
  function rainDrops(c, t, a) {
    for (let i = 0; i < 18; i++) {
      const x0 = 466 + hash(i * 3.1 + 1) * 320, Pd = 1.7 + hash(i * 5.3 + 2) * 0.7, f = (t / Pd + hash(i * 7.7 + 3)) % 1;
      if (f < 0.42) {
        const k = f / 0.42, y = lerp(116, 170, Math.pow(k, 1.3));
        C3.drop(c, x0, y, 4.4, C3.mixHex(BLUE, PINK, 0.25 * k), a * seg(k, 0, 0.12));
      } else {
        const k = (f - 0.42) / 0.58, x = lerp(x0, CRX, ease(k) * 0.55), y = lerp(176, 224, k);
        c.save(); c.globalAlpha *= a * (1 - seg(k, 0.85, 1));
        c.fillStyle = C3.mixHex(BLUE, PINK, lerp(0.25, 1, ease(k))); c.beginPath(); c.arc(x, y, 3.8, 0, TAU); c.fill(); c.restore();
      }
    }
  }
  function clouds(c, t) {
    [[548, 98, 0], [700, 94, 1]].forEach(cl => {
      const dx = 6 * Math.sin(t * 0.35 + cl[2] * 2);
      c.fillStyle = 'rgba(196,212,220,0.92)';
      [[-46, 8, 16], [-22, -2, 22], [6, -6, 24], [32, 2, 20], [54, 10, 14]].forEach(q => { c.beginPath(); c.arc(cl[0] + dx + q[0], cl[1] + q[1], q[2], 0, TAU); c.fill(); });
      c.fillStyle = 'rgba(150,168,178,0.9)'; c.fillRect(cl[0] + dx - 60, cl[1] + 10, 124, 10);
    });
  }
  function seepDots(c, t, g, a, n3) {   /* 岩縫裡往下滲的水 */
    for (let j = 0; j < 8; j++) {
      const s = (t * 0.16 + j / 8) % 1, p = crackPt(s, g);
      const col = n3 ? C3.mixHex(PINK, BLUE, ease(seg(s, 0.55, 1))) : PINK;
      c.save(); c.globalAlpha *= a * Math.min(1, s * 8, (1 - s) * 8);
      c.fillStyle = col; c.beginPath(); c.arc(p[0], p[1], 3.4 + g * 0.8, 0, TAU); c.fill(); c.restore();
    }
  }
  /* st = {g, lt, lm, t, step, shine, rainA, oldOutline} */
  function scene(c, st) {
    const t = st.t, g = st.g;
    /* 天空 */
    const sk = c.createLinearGradient(0, 32, 0, GRASS); sk.addColorStop(0, '#10263a'); sk.addColorStop(1, '#1f3d48');
    c.fillStyle = sk; c.fillRect(0, 0, 960, GRASS);
    /* 石灰岩 */
    const lg = c.createLinearGradient(0, LIME, 0, 540); lg.addColorStop(0, '#8f826a'); lg.addColorStop(1, '#6d6250');
    c.fillStyle = lg; c.fillRect(0, LIME, 960, 540 - LIME);
    c.strokeStyle = 'rgba(55,46,36,0.35)'; c.lineWidth = 2;
    for (let y = LIME + 30, i = 0; y < 540; y += 36, i++) {
      c.beginPath(); for (let x = 0; x <= 960; x += 40) { const yy = y + 4 * Math.sin(x * 0.012 + i * 1.7); x ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke();
    }
    c.fillStyle = 'rgba(60,50,40,0.28)';
    for (let i = 0; i < 70; i++) { c.beginPath(); c.arc(hash(i * 2.7 + 5) * 960, LIME + 8 + hash(i * 4.1 + 9) * 300, 1.5 + hash(i * 6.3) * 2, 0, TAU); c.fill(); }
    /* 草地＋土壤（根） */
    c.fillStyle = '#5a4632'; c.fillRect(0, SOIL, 960, LIME - SOIL);
    c.fillStyle = 'rgba(40,30,20,0.35)';
    for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(hash(i * 3.9 + 2) * 960, SOIL + 6 + hash(i * 8.1 + 4) * 40, 2 + hash(i) * 2, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(214,190,140,0.45)'; c.lineWidth = 1.6;
    for (let i = 0; i < 14; i++) {
      const x = 300 + i * 46 + hash(i * 1.3) * 20;
      c.beginPath(); c.moveTo(x, SOIL); c.quadraticCurveTo(x + 8, SOIL + 18, x - 4 + hash(i * 2.2) * 12, SOIL + 30 + hash(i * 3.3) * 12); c.stroke();
    }
    const gg = c.createLinearGradient(0, GRASS, 0, SOIL); gg.addColorStop(0, '#5f9a4a'); gg.addColorStop(1, '#3f6d3a');
    c.fillStyle = gg; c.fillRect(0, GRASS, 960, SOIL - GRASS);
    c.strokeStyle = '#78b85a'; c.lineWidth = 2;
    for (let x = 6; x < 960; x += 14) { const sw = 2 * Math.sin(t * 1.6 + x * 0.05); c.beginPath(); c.moveTo(x, GRASS + 2); c.lineTo(x + sw, GRASS - 6 - hash(x) * 4); c.stroke(); }
    clouds(c, t);
    /* 洞穴 */
    const cg = c.createLinearGradient(0, FLOOR - 130, 0, FLOOR + 8); cg.addColorStop(0, '#2a2219'); cg.addColorStop(1, '#130f0c');
    c.fillStyle = cg; cavePath(c, g); c.fill();
    c.strokeStyle = 'rgba(40,32,24,0.9)'; c.lineWidth = 3; cavePath(c, g); c.stroke();
    if (st.oldOutline > 0.02) {
      c.save(); c.globalAlpha *= st.oldOutline; c.setLineDash([7, 6]); c.strokeStyle = 'rgba(246,243,234,0.8)'; c.lineWidth = 2;
      cavePath(c, 0); c.stroke(); c.restore();
    }
    /* 岩縫 */
    c.strokeStyle = '#3d3328'; c.lineWidth = 3 + 4 * g; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); for (let j = 0; j <= 30; j++) { const p = crackPt(j / 30, g); j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke();
    /* 小裝飾鐘乳石、石柱 */
    [[470, 16], [532, 10], [738, 14], [780, 9]].forEach(d => stalactite(c, d[0], roofY(d[0], g), d[1], 6));
    [[738, 8], [500, 6]].forEach(d => stalagmite(c, d[0], floorY(d[0], g), d[1], 8));
    const cy0 = roofY(COLX, g), cy1 = floorY(COLX, g);
    const pg = c.createLinearGradient(COLX - 20, 0, COLX + 20, 0); pg.addColorStop(0, '#bfb194'); pg.addColorStop(0.45, '#f3ead8'); pg.addColorStop(1, '#a99c80');
    c.fillStyle = pg; c.strokeStyle = 'rgba(110,95,75,0.85)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(COLX - 26, cy0 - 3); c.quadraticCurveTo(COLX - 9, (cy0 + cy1) / 2, COLX - 26, cy1 + 3);
    c.lineTo(COLX + 26, cy1 + 3); c.quadraticCurveTo(COLX + 9, (cy0 + cy1) / 2, COLX + 26, cy0 - 3); c.closePath(); c.fill(); c.stroke();
    /* 主鐘乳石、石筍 */
    const ry = roofY(MX, g), fy = floorY(MX, g);
    stalactite(c, MX, ry, st.lt, 9 + st.lt * 0.14, { shine: st.shine });
    stalagmite(c, MX, fy, st.lm, 12 + st.lm * 0.22, { shine: st.shine });
    /* CO₂ 小分子：空氣（少）與土壤（多） */
    const ca = st.step === 1 ? 1 : 0.55;
    for (let i = 0; i < 5; i++) { const q = C3.bounce(300 + i, t, 300, 124, 940, 160, 18); C3.co2(c, q.x, q.y, 4.2, t * 0.8 + i, { a: ca }); }
    for (let i = 0; i < 12; i++) { const q = C3.bounce(340 + i, t, 290, 186, 944, 218, 14); C3.co2(c, q.x, q.y, 4.2, t * 0.7 + i * 1.3, { a: ca }); }
    rainDrops(c, t, st.rainA);
    seepDots(c, t, g, st.seepA, st.step >= 3);
    return { ry, fy, tip: ry + st.lt, mite: fy - st.lm };
  }

  /* ── 放大鏡內容（原點＝放大鏡中心，半徑 112）── */
  /* 1：雨滴吸收 CO₂ */
  const OUT1 = [[-90, -36], [92, -26], [-88, 44], [90, 52], [-52, -84], [56, -80]];
  const IN1 = [[-24, -30], [26, -6], [-30, 34], [22, 52], [0, 10], [-6, -58]];
  const H2O1 = [[8, -36], [-30, 4], [34, 26], [-8, 62], [30, -46], [-2, 36]];
  const TE1 = [0, 1, 2, 3, 4, 5].map(i => 1.6 + i * 1.2 + (hash(i * 3.7 + 1) - 0.5) * 0.3);
  function paint1(c, u, t) {
    c.fillStyle = '#16323e'; c.fillRect(-120, -120, 240, 240);
    const n = C3.smoothSteps(TE1.map(x => [x, 1]), u, 0.5), kk = clamp01(n / 6);
    const col = C3.mixHex(BLUE, PINK, kk);
    W5.glow(c, 0, 20, 90, col, 0.18 + 0.05 * Math.sin(t * 2));
    dropPath(c, 0, 18, 64); c.fillStyle = C3.rgba(col, 0.3); c.fill();
    c.lineWidth = 3; c.strokeStyle = C3.rgba(col, 0.9); c.stroke();
    H2O1.forEach((p, i) => { const j = C3.jig(60 + i, t, 5); C3.h2o(c, p[0] + j.x, p[1] + j.y, 7, t * 0.9 + i * 1.7); });
    TE1.forEach((te, i) => {
      const jo = C3.jig(80 + i, t, 7), ji = C3.jig(90 + i, t, 4);
      const o = [OUT1[i][0] + jo.x, OUT1[i][1] + jo.y], q = [IN1[i][0] + ji.x, IN1[i][1] + ji.y];
      const m = ease(seg(u, te - 0.9, te)), x = lerp(o[0], q[0], m), y = lerp(o[1], q[1], m);
      C3.co2(c, x, y, 6.5, t * 0.8 + i * 2.1, { glow: m > 0.02 && m < 0.98 ? PINK : null });
      const fl = bump(u, te - 0.55, te + 0.25);
      if (fl > 0.02) C3.flash(c, lerp(o[0], q[0], 0.5), lerp(o[1], q[1], 0.5), fl, PINK, 18);
    });
    PL(c, ease(seg(u, 8.6, 9.2)), L('弱酸性', 'Weak acid'), 0, 70, PINK, 22, 'center', false, 118);
  }
  /* 2：岩縫壁面溶蝕 */
  const COLS = [-64, 0, 64], ROWS = [16, 48, 80];
  const EV2 = [[0, 1], [0, 0], [0, 2], [1, 1], [1, 0], [1, 2]].map((p, i) => ({ r: p[0], c: p[1], te: 1.0 + i * 1.45 }));
  const D2 = 1.3;
  function paint2(c, u, t) {
    c.fillStyle = '#1a2a32'; c.fillRect(-120, -120, 240, 240);
    c.fillStyle = C3.rgba(PINK, 0.16); c.fillRect(-120, -120, 240, 240);
    /* 水流紋 */
    c.strokeStyle = C3.rgba(PINK, 0.35); c.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const y = -90 + i * 20, x = ((t * 40 + hash(i * 3.3) * 240) % 260) - 130;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 34, y); c.stroke();
    }
    const rg = c.createLinearGradient(0, 94, 0, 120); rg.addColorStop(0, '#8f826a'); rg.addColorStop(1, '#6d6250');
    c.fillStyle = rg; c.fillRect(-120, 95, 240, 30);
    /* 背景 CO₂／H₂O */
    for (let i = 0; i < 3; i++) { const q = C3.bounce(120 + i, t, -96, -96, 96, -20, 22); C3.co2(c, q.x, q.y, 6, t + i * 2, { a: 0.8 }); }
    for (let i = 0; i < 4; i++) { const q = C3.bounce(130 + i, t, -96, -96, 96, -14, 18); C3.h2o(c, q.x, q.y, 6.5, t * 0.8 + i * 1.6, { a: 0.85 }); }
    /* 方塊 */
    ROWS.forEach((y, r) => COLS.forEach((x, cc) => {
      const e = EV2.find(v => v.r === r && v.c === cc);
      const a = e ? 1 - ease(seg((u - e.te) / D2, 0.5, 0.66)) : 1;
      const sh = e ? seg((u - e.te) / D2, 0.05, 0.5) * (1 - seg((u - e.te) / D2, 0.5, 0.55)) : 0;
      tile(c, x + Math.sin(t * 60) * 2 * sh, y, a, { glow: sh > 0 ? FWD : null, glowA: sh });
    }));
    const flashes = [];
    EV2.forEach((e, i) => {
      const tx = COLS[e.c], ty = ROWS[e.r], k = (u - e.te) / D2;
      if (k >= -0.05 && k < 0.66) {   /* 反應物靠近 */
        const m = ease(seg(k, 0, 0.5)), a = seg(k, -0.05, 0.08) * (1 - seg(k, 0.5, 0.64));
        C3.co2(c, lerp(tx - 44, tx - 14, m), lerp(-80, ty - 24, m), 6.5, 0.3 + t * 0.5, { a, glow: FWD });
        C3.h2o(c, lerp(tx + 44, tx + 16, m), lerp(-76, ty - 22, m), 7, -Math.PI / 2 + Math.sin(t * 2), { a, glow: FWD });
      }
      flashes.push([tx, ty - 6, bump(k, 0.38, 0.82)]);
      const age = u - (e.te + 0.55 * D2);
      if (age >= 0 && age < 3.6) {   /* 產物：Ca²⁺＋2 HCO₃⁻ 被水帶走（往右上） */
        const a = seg(age, 0, 0.2) * (1 - seg(age, 2.8, 3.6)), vx = 22 + hash(i * 4.4) * 10;
        const base = (dx, dy, sd) => { const j = C3.jig(sd, t, 3); return [tx + dx + vx * age + j.x, ty + dy - 26 * Math.min(age, 2.4) - 4 * age + j.y]; };
        let p = base(0, 0, 200 + i); C3.ion(c, p[0], p[1], 10, 'Ca', { a });
        p = base(-22, -8, 210 + i); C3.hco3(c, p[0], p[1], 8.5, { a });
        p = base(22, -14, 220 + i); C3.hco3(c, p[0], p[1], 8.5, { a });
      }
    });
    flashes.forEach(f => C3.flash(c, f[0], f[1], f[2], FWD, 26));
  }
  /* 3：洞頂水滴，CO₂ 逸散、水蒸發 */
  const CO2OUT = [1.4, 3.4, 5.4, 7.4], EVAP = [2.4, 4.8, 7.2];
  const IN3 = { Ca: [[-18, -6], [20, 22]], HC: [[-28, 22], [16, -14], [2, 40], [30, 0]],
    H2O: [[-4, 10], [-26, 44], [26, 40], [0, -26], [34, 18]], CO2: [[-14, -24], [12, 26], [-30, 4], [22, 6]] };
  const OUTD3 = [[-104, 40], [104, 46], [-100, -10], [100, -2]];
  function ceilingRock(c, t) {
    const rg = c.createLinearGradient(0, -120, 0, -58); rg.addColorStop(0, '#6d6250'); rg.addColorStop(1, '#8f826a');
    c.fillStyle = rg; c.fillRect(-120, -120, 240, 56);
  }
  function paint3(c, u, t) {
    c.fillStyle = '#1b1a1a'; c.fillRect(-120, -120, 240, 240);
    ceilingRock(c, t);
    [-64, 0, 64].forEach(x => tile(c, x, -78, 1, { text: false }));
    const lost = C3.smoothSteps(CO2OUT.map(x => [x + 0.6, 1]), u, 0.5), ev = C3.smoothSteps(EVAP.map(x => [x + 0.5, 1]), u, 0.6);
    const r = 54 - ev * 2.6, cy = -62 + 1.9 * r, sc = r / 50;
    const col = C3.mixHex(PINK, BLUE, clamp01(lost / 4));
    W5.glow(c, 0, cy + 6, r * 1.6, col, 0.16 + 0.05 * Math.sin(t * 2.2));
    dropPath(c, Math.sin(t * 2.3) * 1.2, cy, r); c.fillStyle = C3.rgba(col, 0.3); c.fill();
    c.lineWidth = 3; c.strokeStyle = C3.rgba(col, 0.9); c.stroke();
    const at = (p, sd, amp) => { const j = C3.jig(sd, t, amp || 3.5); return [p[0] * sc + j.x, cy + p[1] * sc + j.y]; };
    IN3.H2O.forEach((p, i) => {
      const te = EVAP[i - 2];
      if (te == null) { const q = at(p, 300 + i); C3.h2o(c, q[0], q[1], 6.5, t + i * 1.4); return; }
      const q = at(p, 300 + i), m = ease(seg(u, te, te + 1.6)), a = 1 - seg(u, te + 1.0, te + 1.9);
      const x = lerp(q[0], q[0] + 70 * Math.sign(p[0] || 1), m), y = lerp(q[1], q[1] - 60, m);
      if (m > 0.02 && a > 0.02) { c.fillStyle = 'rgba(205,232,245,' + (0.35 * a).toFixed(3) + ')'; c.beginPath(); c.arc(x, y, 14, 0, TAU); c.fill(); }
      C3.h2o(c, x, y, 6.5, t + i * 1.4, { a });
    });
    IN3.Ca.forEach((p, i) => { const q = at(p, 320 + i); C3.ion(c, q[0], q[1], 10, 'Ca'); });
    IN3.HC.forEach((p, i) => { const q = at(p, 330 + i); C3.hco3(c, q[0], q[1], 8.5); });
    const flashes = [];
    IN3.CO2.forEach((p, i) => {
      const te = CO2OUT[i], q = at(p, 340 + i, 4), o = OUTD3[i];
      const m = ease(seg(u, te, te + 1.4)), a = 1 - seg(u, te + 1.6, te + 2.6), drift = Math.max(0, u - te - 1.4) * 10;
      C3.co2(c, lerp(q[0], o[0], m), lerp(q[1], o[1], m) - drift, 6.5, t * 0.8 + i, { a, glow: m > 0.02 && m < 0.98 ? REV : null });
      flashes.push([lerp(q[0], o[0], 0.45), lerp(q[1], o[1], 0.45), bump(u, te + 0.3, te + 1.0)]);
    });
    flashes.forEach(f => C3.flash(c, f[0], f[1], f[2], REV, 18));
  }
  /* 4：尖端長出新的 CaCO₃ */
  const BASE4 = [[-64, -80], [0, -80], [64, -80], [-32, -48], [32, -48]];
  const NEW4 = [[0, -16], [0, 16], [0, 48]], TE4 = [1.4, 4.6, 7.8], D4 = 2.0;
  function paint4(c, u, t) {
    c.fillStyle = '#1b1a1a'; c.fillRect(-120, -120, 240, 240);
    ceilingRock(c, t);
    BASE4.forEach(p => tile(c, p[0], p[1], 1, { text: p[1] > -60 }));
    let tipB = -33;
    NEW4.forEach((p, i) => { if (u >= TE4[i] + 0.55 * D4) tipB = Math.max(tipB, p[1] + 15); });
    /* 尖端下的水膜 */
    const dr = 24, dcy = tipB + 1.9 * dr - 6;
    dropPath(c, Math.sin(t * 2.1) * 1.2, dcy, dr); c.fillStyle = C3.rgba(BLUE, 0.28); c.fill();
    c.lineWidth = 2.5; c.strokeStyle = C3.rgba(BLUE, 0.8); c.stroke();
    /* 背景離子（水膜下方即將上來的） */
    const flashes = [];
    NEW4.forEach((p, i) => {
      const te = TE4[i], k = (u - te) / D4, tx = p[0], ty = p[1];
      const na = ease(seg(k, 0.55, 0.72));
      tile(c, tx, ty, na, { glow: '#ffffff', glowA: 1 - seg(k, 0.7, 1.3), rim: k < 1.2 ? '#ffffff' : null });
      if (k > -0.4 && k < 0.7) {
        const m = ease(seg(k, -0.3, 0.5)), a = seg(k, -0.4, -0.25) * (1 - seg(k, 0.52, 0.66));
        const tgt = [[tx, ty], [tx - 22, ty + 4], [tx + 22, ty + 4]], src = [[tx - 10, 112], [tx - 52, 104], [tx + 48, 108]];
        tgt.forEach((g2, j) => {
          const jj = C3.jig(400 + i * 3 + j, t, 3 * (1 - m));
          const x = lerp(src[j][0], g2[0], m) + jj.x, y = lerp(src[j][1], g2[1], m) + jj.y;
          if (j === 0) C3.ion(c, x, y, 10, 'Ca', { a, glow: m > 0.6 ? REV : null });
          else C3.hco3(c, x, y, 8.5, { a, glow: m > 0.6 ? REV : null });
        });
      }
      flashes.push([tx, ty, bump(k, 0.42, 0.85)]);
      const age = u - (te + 0.6 * D4);
      if (age >= 0 && age < 2.4) {   /* 放出 CO₂（左）與 H₂O（右） */
        const m = ease(seg(age, 0, 1.4)), a = seg(age, 0, 0.15) * (1 - seg(age, 1.6, 2.4));
        C3.co2(c, lerp(tx - 20, tx - 84, m), lerp(ty + 6, ty + 26, m) - age * 6, 6.5, t + i, { a, glow: REV });
        C3.h2o(c, lerp(tx + 20, tx + 84, m), lerp(ty + 6, ty + 20, m) - age * 8, 7, t * 0.9 + i, { a, glow: REV });
      }
    });
    /* 水膜裡游動的離子 */
    for (let i = 0; i < 2; i++) { const q = C3.bounce(450 + i, t, -40, dcy - 6, 40, dcy + 22, 16); C3.hco3(c, q.x, q.y, 8, { a: 0.75 }); }
    flashes.forEach(f => C3.flash(c, f[0], f[1], f[2], REV, 26));
  }

  /* ── 圖例、化學式條、方向膠囊 ── */
  function legend(c, a, t, dim) {
    if (a <= 0.02) return;
    C3.panel(c, 16, 316, 274, 114, { a, bg: 'rgba(11,26,21,0.86)' });
    const items = [
      ['CaCO₃', COL.white, (x, y) => tile(c, x, y, 1, { w: 30, h: 16, text: false })],
      ['CO₂', '#c8d3da', (x, y) => C3.co2(c, x, y, 5.5, 0.4 * Math.sin(t * 1.2))],
      ['H₂O', BLUE, (x, y) => C3.h2o(c, x, y, 7, -Math.PI / 2 + 0.3 * Math.sin(t * 1.3))],
      ['Ca²⁺', COL.Ca2, (x, y) => C3.ion(c, x, y, 9, 'Ca')],
      ['HCO₃⁻', COL.HCO3, (x, y) => C3.hco3(c, x, y, 8.5)],
      [L('酸性水', 'Acidic'), PINK, (x, y) => C3.drop(c, x, y + 4, 7, PINK)]
    ];
    items.forEach((it, i) => {
      const col = i % 2, row = Math.floor(i / 2), x = 40 + col * 134, y = 340 + row * 34, ia = a * (dim[i] ? 0.4 : 1);
      C3.withA(c, ia, () => it[2](x, y));
      T(c, ia, it[0], x + 26, y, it[1], 22, 'left', i !== 5, 98);
    });
  }
  /* mode：'C' 雨水溶入（H₂O、CO₂ 粉）、'R' 向右、'E' CO₂/H₂O 減少（珊瑚閃）、'L' 向左 */
  function formula(c, a, mode, t, k) {
    if (a <= 0.02) return;
    const bc = mode === 'R' ? FWD : mode === 'L' || mode === 'E' ? REV : mode === 'C' ? PINK : 'rgba(246,243,234,0.4)';
    C3.panel(c, FB.x, FB.y - FB.h / 2, FB.w, FB.h, { a, bg: 'rgba(11,26,21,0.93)', col: bc, r: 12 });
    const parts = [L('CaCO₃(固)', 'CaCO₃(s)'), ' + ', 'H₂O', ' + ', 'CO₂', null, 'Ca(HCO₃)₂(aq)'];
    const AW = 62, PAD = 12;
    let sz = 22, ws, tot;
    const meas = () => { ws = parts.map(p => p == null ? AW + 2 * PAD : W5.tw(c, p, sz, false)); tot = ws.reduce((s, v) => s + v, 0); };
    meas(); while (tot > FB.w - 28 && sz > 16) { sz -= 0.5; meas(); }
    let x = FB.x + (FB.w - tot) / 2;
    const pl = 0.5 + 0.5 * Math.sin(t * 5);
    parts.forEach((p, i) => {
      if (p == null) {
        const fw = mode === 'R' ? 1 : mode === 'L' ? 0.45 : mode === 'E' ? lerp(0.85, 0.6, k) : 0.85;
        const rv = mode === 'L' ? 1 : mode === 'R' ? 0.45 : mode === 'E' ? lerp(0.85, 1, k) : 0.85;
        const pul = mode === 'R' || mode === 'L' ? pl : 0;
        C3.eqArrows(c, x + ws[i] / 2, FB.y, AW, { a, fw, rv, lw: 4, gap: 7, pulse: pul,
          fwCol: mode === 'L' ? C3.mixHex(FWD, '#0d201a', 0.45) : FWD, rvCol: mode === 'R' ? C3.mixHex(REV, '#0d201a', 0.45) : REV });
      } else {
        let col = COL.white, ga = 0;
        if (mode === 'R' && i === 6) { col = FWD; ga = pl; }
        if (mode === 'L' && i === 0) { col = REV; ga = pl; }
        if ((mode === 'C' || mode === 'E') && (i === 2 || i === 4)) { col = mode === 'C' ? PINK : REV; ga = pl; }
        if (ga > 0.02) C3.withA(c, a, () => W5.glow(c, x + ws[i] / 2, FB.y, ws[i] * 0.75, col, 0.28 * ga));
        T(c, a, p.trim(), x + ws[i] / 2, FB.y, p === ' + ' ? COL.white : col, sz, 'center');
      }
      x += ws[i];
    });
  }
  const dirPill = (c, a, str, col) => P(c, a, str, 153, 462, col, 22, 'center', false, 270);
  const titleP = (c, a, str) => P(c, a, str, 540, 58, COL.white, 24, 'center', false, 420);
  const zoomTag = (c, a, str) => T(c, a, str, 262, 100, COL.yellow, 22, 'left', false, 200);
  function loupe(c, a, paint, u, t, from) {
    C3.loupe(c, LX, LY, LR, a, cc => { cc.save(); cc.translate(LX, LY); OFF = [LX, LY]; paint(cc, u, t); OFF = [0, 0]; cc.restore(); }, { from, rim: COL.yellow, handle: false });
  }
  function caps(c, k, u, sw, a, b) {
    const so = ease(seg(u, sw - 0.3, sw)), si = ease(seg(u, sw, sw + 0.3));
    C3.caption(c, k * (1 - so) * ease(seg(u, 0.5, 1.0)), a, COL.yellow, 512);
    C3.caption(c, k * si, b, COL.yellow, 512);
  }

  /* ───────── 第 1 步：雨水溶入 CO₂ ───────── */
  function step1(c, s) {
    const u = s.u, t = s.t, k = s.k;
    scene(c, { g: 0, lt: 12, lm: 5, t, step: 1, shine: 0, rainA: 1, seepA: ease(seg(u, 5, 7)), oldOutline: 0 });
    loupe(c, k, paint1, u, t, [548, 202]);
    zoomTag(c, k, L('放大：雨滴', 'Zoom: raindrop'));
    T(c, k * ease(seg(u, 1.2, 1.8)), L('空氣中的 CO₂', 'CO₂ in the air'), 940, 140, '#e8f4ff', 22, 'right', false, 170);
    T(c, k * ease(seg(u, 2.4, 3.0)), L('土壤中的 CO₂ 更多', 'More CO₂ in soil'), 940, 202, '#ffe9c8', 22, 'right', false, 210);
    P(c, k * ease(seg(u, 6.0, 6.6)), L('弱酸性水', 'Weakly acidic water'), 452, 262, PINK, 22, 'center', false, 250);
    legend(c, k, t, [1, 0, 0, 1, 1, 0]);
    formula(c, k, 'C', t, 0);
    dirPill(c, k, L('CO₂ 溶入雨水', 'CO₂ dissolves in rain'), PINK);
    titleP(c, k, L('雨水溶入 CO₂', 'Rain absorbs CO₂'));
    caps(c, k, u, 5.4, L('雨水落下，穿過空氣與土壤', 'Rain falls through the air and the soil'),
      L('雨水溶入 CO₂ → 弱酸性水', 'Rain absorbs CO₂ → weakly acidic water'));
  }

  /* ───────── 第 2 步：向右，溶蝕岩石 ───────── */
  function step2(c, s) {
    const u = s.u, t = s.t, k = s.k, g = ease(seg(u, 1.2, 10.2));
    scene(c, { g, lt: 12, lm: 5, t, step: 2, shine: 0, rainA: 0.6, seepA: 1, oldOutline: ease(seg(u, 1.0, 1.8)) });
    /* 洞底細流：溶出的離子被水帶走 */
    for (let i = 0; i < 9; i++) {
      const f = (t * 0.12 + i / 9) % 1, x = lerp(caveL(g) + 30, caveR(g) - 20, f), y = floorY(x, g) - 4 + Math.sin(f * 30 + t) * 1.5;
      c.save(); c.globalAlpha *= Math.min(1, f * 6, (1 - f) * 6) * 0.9;
      c.fillStyle = i % 3 ? COL.HCO3 : COL.Ca2; c.beginPath(); c.arc(x, y, 3.2, 0, TAU); c.fill(); c.restore();
    }
    const cp = crackPt(0.55, g);
    loupe(c, k, paint2, u, t, [cp[0] - 4, cp[1]]);
    zoomTag(c, k, L('放大：岩縫壁面', 'Zoom: crack wall'));
    P(c, k * ease(seg(u, 0.6, 1.2)), L('弱酸性水滲入岩縫', 'Acidic water seeps in'), 940, 256, PINK, 22, 'right', false, 290);
    P(c, k * ease(seg(u, 3.0, 3.6)), L('溶蝕 → 洞穴變大', 'Dissolving → cave grows'), 520, 372, FWD, 22, 'center', false, 270);
    legend(c, k, t, [0, 0, 0, 0, 0, 0]);
    formula(c, k, 'R', t, 0);
    dirPill(c, k, L('向右 → 溶蝕', 'Right → dissolving'), FWD);
    titleP(c, k, L('向右：溶蝕岩石', 'Right: rock dissolves'));
    caps(c, k, u, 4.6, L('弱酸性水沿岩縫滲入石灰岩', 'Acidic water seeps into the limestone through cracks'),
      L('溶蝕：碳酸鈣 → 碳酸氫鈣（可溶，被水帶走）', 'Dissolving: CaCO₃ → Ca(HCO₃)₂ (soluble, carried away)'));
  }

  /* ───────── 第 3 步：洞頂，CO₂ 逸散 ───────── */
  function step3(c, s) {
    const u = s.u, t = s.t, k = s.k;
    const G = scene(c, { g: 1, lt: 12, lm: 5, t, step: 3, shine: 0, rainA: 0.6, seepA: 1, oldOutline: 0 });
    /* 掛在尖端的水滴 */
    const r = lerp(2, 7, ease(seg(u, 0.3, 3.0))) + 0.4 * Math.sin(t * 3), col = C3.mixHex(PINK, BLUE, ease(seg(u, 1.5, 9)));
    W5.glow(c, MX, G.tip + 12, 22, col, 0.25 + 0.1 * Math.sin(t * 3));
    C3.drop(c, MX, G.tip + 1.9 * r, r, col);
    /* CO₂ 從水滴逸散 */
    for (let j = 0; j < 10; j++) {
      const te = 1.2 + j * 0.9, age = u - te; if (age < 0 || age > 3.4) continue;
      const m = ease(seg(age, 0, 3.0)), dx = -(70 + hash(j * 2.9) * 60), dy = -10 + hash(j * 5.1) * 44;
      const a = seg(age, 0, 0.3) * (1 - seg(age, 2.6, 3.4));
      C3.co2(c, MX - 6 + dx * m, G.tip + 10 + dy * m + Math.sin(age * 4 + j) * 3, 4.8, t + j, { a, glow: REV });
    }
    /* 水蒸氣 */
    for (let q = 0; q < 6; q++) {
      const v = (t * 0.35 + q / 6) % 1, a = ease(seg(u, 2, 3)) * 0.55 * Math.sin(Math.PI * v);
      c.fillStyle = 'rgba(205,232,245,' + a.toFixed(3) + ')';
      c.beginPath(); c.arc(MX + 16 + v * 60 + Math.sin(v * 7 + q) * 6, G.tip + 14 - v * 22 + (q % 3) * 6, 3 + v * 6, 0, TAU); c.fill();
    }
    loupe(c, k, paint3, u, t, [MX - 8, G.tip + 10]);
    zoomTag(c, k, L('放大：洞頂水滴', 'Zoom: hanging drop'));
    T(c, k * ease(seg(u, 1.8, 2.4)), L('CO₂ 逸散', 'CO₂ escapes'), 524, 382, REV, 22, 'center', false, 170);
    T(c, k * ease(seg(u, 2.8, 3.4)), L('水蒸發', 'Water evaporates'), 746, 382, '#cde8f5', 22, 'center', false, 170);
    legend(c, k, t, [0, 0, 0, 0, 0, 0]);
    formula(c, k, 'E', t, ease(seg(u, 2, 9)));
    dirPill(c, k, L('CO₂、H₂O 減少', 'Less CO₂ and H₂O'), REV);
    titleP(c, k, L('洞頂：CO₂ 逸散', 'Ceiling: CO₂ escapes'));
    caps(c, k, u, 4.2, L('含碳酸氫鈣的水從洞頂滲出，掛成水滴', 'Water carrying Ca(HCO₃)₂ seeps out and hangs from the ceiling'),
      L('水滴滲出，CO₂ 跑掉、水蒸發', 'At the drip, CO₂ escapes and water evaporates'));
  }

  /* ───────── 第 4 步：向左，沉積成石柱 ───────── */
  function step4(c, s) {
    const u = s.u, t = s.t, k = s.k, gk = clamp01((u - 0.4) / 11.2);
    const lt = 12 + 52 * gk, lm = 5 + 40 * gk;
    const Pd = 1.5, f = ((u + 0.6) % Pd) / Pd, hang = 0.7;
    const splash = f > 0.92 ? 1 - (f - 0.92) / 0.08 : f < 0.25 ? 1 - f / 0.25 : 0;
    const G = scene(c, { g: 1, lt, lm, t, step: 4, shine: 0.35 + 0.3 * Math.sin(t * 3) + 0.3 * splash, rainA: 0.6, seepA: 1, oldOutline: 0 });
    if (f < hang) {
      const hk = ease(f / hang), r = 1.8 + 3.6 * hk;
      C3.drop(c, MX, G.tip + 1.9 * r, r, BLUE);
      const p = clamp01((f - 0.15) / 0.5);
      if (p > 0 && p < 1) C3.co2(c, MX - 12 - p * 40, G.tip + 10 - p * 18, 4.6, -0.5 + p, { a: 1 - ease(seg(p, 0.6, 1)), glow: REV });
    } else {
      const kk = (f - hang) / (1 - hang), r = 5.4, y0 = G.tip + 1.9 * r, y1 = G.mite - 1.1 * r;
      C3.drop(c, MX, C3.dripY(kk, y0, Math.max(y0, y1)), r, BLUE);
    }
    if (f > 0.9 || f < 0.2) {
      const e = f > 0.9 ? (f - 0.9) / 0.3 : (f + 0.1) / 0.3;
      c.strokeStyle = 'rgba(246,243,234,' + (0.85 * (1 - e)).toFixed(3) + ')'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(MX, G.mite + 2, 8 + e * 26, 3 + e * 3, 0, 0, TAU); c.stroke();
      W5.glow(c, MX, G.mite, 26, '#ffffff', 0.4 * (1 - e));
    }
    loupe(c, k, paint4, u, t, [MX - 6, G.tip - 4]);
    zoomTag(c, k, L('放大：鐘乳石尖端', 'Zoom: stalactite tip'));
    T(c, k, L('鐘乳石', 'Stalactite'), MX - 30, G.ry + 22, COL.white, 22, 'right', false, 130);
    T(c, k, L('石筍', 'Stalagmite'), MX - 34, G.fy - 18, COL.white, 22, 'right', false, 130);
    T(c, k * ease(seg(u, 5.5, 6.1)), L('石柱', 'Column'), COLX + 30, 340, COL.white, 22, 'left', false, 92);
    legend(c, k, t, [0, 0, 0, 0, 0, 1]);
    formula(c, k, 'L', t, 0);
    dirPill(c, k, L('← 向左 沉積', '← Left: depositing'), REV);
    titleP(c, k, L('向左：沉積成石柱', 'Left: deposits grow'));
    /* 年數計（畫面 1 秒 ＝ 100 年） */
    const yrs = Math.floor(clamp01(u / 12) * 1200 / 10) * 10;
    C3.counter(c, 770, 58, 174, L('年數', 'Years'), yrs, COL.yellow, { a: k, h: 44, size: 24, flash: 1 - clamp01(((u * 100) % 100) / 40) });
    T(c, k, L('1 秒 ＝ 100 年', '1 s = 100 years'), 944, 100, COL.yellow, 22, 'right', false, 172);
    caps(c, k, u, 4.8, L('CO₂ 少了 → 平衡向左，析出碳酸鈣', 'Less CO₂ → the equilibrium shifts left and CaCO₃ comes out'),
      L('沉積：析出碳酸鈣，鐘乳石往下長、石筍往上長', 'Depositing: CaCO₃ builds stalactites down and stalagmites up'));
  }

  W5.register('cave', {
    canvas: 'cvs-cave',
    steps: [11, 11, 11, 12],
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else step4(c, s);
    }
  });
})();
