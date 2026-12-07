/* conc1_chroma_1207_v1.js
 * concerntration_1.html「色層分析」分頁畫布 #chromaCanvas（960×620）。
 * 重新定義全域 renderChromaCanvas()（頁面唯一主迴圈 mainLoop 在 tab5 每格呼叫）與 toggleChroma(action)，
 * 沿用頁面的全域 chromaProgress（0→100）與 isChromaRunning；本檔不開自己的 requestAnimationFrame。
 * 老師 2026-12-07：「色層分析幫我優化，最好有移動相和固定相的吸引力動畫」。
 *   左：巨觀實驗——燒杯裝少量水，濾紙條掛在玻璃棒上、下端浸水；起始線（鉛筆）與黑墨水點在水面上方；
 *       水靠毛細作用往上滲，墨水分成黃、紅、藍三種色素，最後標出溶劑前緣。
 *   右：放大鏡下的濾紙（示意）——米色纖維＝固定相、往上流的水分子＝移動相；
 *       色素「隨水往上（藍箭頭）→ 被纖維吸住（粉紅虛線）停一下 → 再被水帶走」。
 *       吸附弱的黃色素很少停、跑最快；吸附強的藍色素常被抓住、跑最慢。
 *   步驟：① 水往上滲 → ② 色素分開 → ③ 放大看兩種力 → ④ 結果（按「開始分析」自動播完，約 40 秒）。
 * 科學：色素是「溶在水中隨水移動」，不是被水吸上去；各色素移動距離＝Rf×溶劑前緣移動距離（Rf 固定）。
 */
(function () {
    'use strict';
    const W = 960, H = 620;
    const DUR = 40;                                   // 0→100 共 40 秒
    const STEP_AT = [0, 20, 50, 85];                  // 各步驟起點（progress）
    const FONT = '"Noto Sans TC", "Microsoft JhengHei", sans-serif';
    const TAU = Math.PI * 2;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
    const lerp = (a, b, t) => a + (b - a) * t;
    const trx = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);
    function rand(i, s) { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }

    /* ───────── 巨觀幾何（和 ChemGlass.beaker 相同公式） ───────── */
    const BX = 300, BW = 180, BH = 350, BY = 566, LV = 0.127;
    const BRY = BW * 0.13, BBOT = BY - BRY, BTOP = BBOT - BH;
    const SURF = BBOT - 4 - (BH - 14) * LV;           // 水面 y
    const PX0 = BX - 34, PX1 = BX + 34;               // 濾紙條左右
    const PTOP = BTOP - 13, PBOT = SURF + 20;         // 濾紙上下（下端浸水 20px）
    const ORIGIN = SURF - 26;                         // 起始線（鉛筆）＋墨水點
    const FRONT_END = BTOP + 40;                      // 溶劑前緣最後位置
    const TOT = SURF - FRONT_END;
    const LENS = { x: BX, y: ORIGIN - 54, r: 40 };    // 放大鏡位置
    const BENCH_Y = 548;

    /* 三種色素：rf＝移動距離／溶劑前緣距離（吸附越弱 rf 越大） */
    const PIG = [
        { k: 'y', zh: '黃色素', en: 'Yellow', rgb: '238,186,0', txt: '#fde047', rf: 0.84, D: 130, T: 0.35 },
        { k: 'r', zh: '紅色素', en: 'Red', rgb: '214,30,96', txt: '#ff7aa8', rf: 0.55, D: 55, T: 0.9 },
        { k: 'b', zh: '藍色素', en: 'Blue', rgb: '36,88,222', txt: '#8fb0ff', rf: 0.27, D: 28, T: 1.5 }
    ];

    /* ───────── 微觀窗 ───────── */
    const WX0 = 492, WY0 = 64, WX1 = 950, WY1 = 444;
    const SX0 = 502, SY0 = 106, SX1 = 940, SY1 = 372;  // 纖維場景
    const SW = SX1 - SX0, SH = SY1 - SY0;
    const CARD = { x: 492, y: 456, w: 458, h: 156 };
    const V_WATER = 62;                                // 水分子往上速度（px/s）
    const R_PIG = 10;

    /* 濾紙纖維（固定相）：三次貝茲曲線，座標是場景比例 0～1，最後一個數是粗細 */
    const FIB_DEF = [
        [-0.05, 0.18, 0.30, 0.05, 0.62, 0.35, 1.05, 0.22, 17],
        [-0.05, 0.62, 0.25, 0.48, 0.55, 0.80, 1.05, 0.66, 18],
        [0.08, 1.05, 0.12, 0.70, 0.30, 0.35, 0.22, -0.05, 15],
        [0.55, 1.05, 0.48, 0.70, 0.66, 0.30, 0.50, -0.05, 16],
        [0.86, 1.05, 0.95, 0.66, 0.74, 0.40, 0.90, -0.05, 15],
        [-0.05, 0.95, 0.35, 0.88, 0.70, 1.02, 1.05, 0.90, 14],
        [0.30, -0.05, 0.40, 0.25, 0.20, 0.45, 0.38, 0.62, 12],
        [0.62, 0.55, 0.80, 0.45, 0.88, 0.62, 1.05, 0.48, 12]
    ];
    const FIB = FIB_DEF.map(f => {
        const P = [];
        for (let i = 0; i <= 40; i++) {
            const t = i / 40, u = 1 - t;
            const x = u * u * u * f[0] + 3 * u * u * t * f[2] + 3 * u * t * t * f[4] + t * t * t * f[6];
            const y = u * u * u * f[1] + 3 * u * u * t * f[3] + 3 * u * t * t * f[5] + t * t * t * f[7];
            P.push({ x: SX0 + x * SW, y: SY0 + y * SH });
        }
        return { P, w: f[8] };
    });
    /* 細纖維（紋理） */
    const FIBRIL = [];
    for (let i = 0; i < 26; i++) {
        const x = SX0 + rand(i, 1) * SW, y = SY0 + rand(i, 2) * SH, a = rand(i, 3) * Math.PI, l = 18 + rand(i, 4) * 34;
        FIBRIL.push([x, y, x + Math.cos(a) * l, y + Math.sin(a) * l]);
    }
    function nearestFiber(x, y) {
        let best = null, bd = 1e9;
        for (const f of FIB) for (const p of f.P) {
            if (p.x < SX0 + 8 || p.x > SX1 - 8 || p.y < SY0 + 8 || p.y > SY1 - 8) continue;
            const d = Math.hypot(p.x - x, p.y - y);
            if (d < bd) { bd = d; best = { x: p.x, y: p.y, w: f.w, d }; }
        }
        return best;
    }

    /* 微觀粒子 */
    const S = { last: 0, t: 0, water: [], mols: [] };
    for (let i = 0; i < 54; i++) {
        S.water.push({ x: SX0 + rand(i, 7) * SW, y: SY0 + rand(i, 8) * (SH + 30), sp: V_WATER * (0.88 + rand(i, 9) * 0.25), ph: rand(i, 10) * TAU, rot: (rand(i, 11) - 0.5) * 1.2 });
    }
    function resetMicro() {
        S.mols = [];
        const lanes = [0.12, 0.45, 0.78, 0.28, 0.62, 0.92, 0.20, 0.53, 0.86];
        for (let i = 0; i < 9; i++) {
            const kind = i % 3;
            const lane = SX0 + lanes[i] * SW;
            S.mols.push({ kind, lane, x: lane, y: SY1 + 18 + Math.floor(i / 3) * 34 + kind * 8, state: 'flow', flowLeft: PIG[kind].D * (0.3 + rand(i, 21) * 0.7), stickLeft: 0, fp: null, ax: 0, ay: 0, seed: i * 13 + 1, active: false });
        }
    }
    resetMicro();

    /* ───────── 進度 → 畫面量 ───────── */
    const getP = () => { try { return clamp(+chromaProgress || 0, 0, 100); } catch (e) { return 0; } };
    const running = () => { try { return !!isChromaRunning; } catch (e) { return false; } };
    function frontY(p) { const F = 1 - Math.pow(1 - p / 100, 1.6); return SURF - TOT * F; }
    function stepOf(p) {
        if (p <= 0 && !running()) return 0;
        if (p < STEP_AT[1]) return 1;
        if (p < STEP_AT[2]) return 2;
        if (p < STEP_AT[3]) return 3;
        return 4;
    }
    /* 放大鏡看的範圍：巨觀 y ∈ [LENS.y−r, LENS.y+r] 對到場景 y ∈ [SY0, SY1] */
    function microFront(p) {
        const fy = frontY(p);
        const k = (fy - (LENS.y - LENS.r)) / (2 * LENS.r);
        return clamp(SY0 + k * SH, SY0 - 30, SY1 + 6);
    }

    /* ───────── 小工具 ───────── */
    function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function text(c, s, x, y, o) {
        o = o || {};
        c.font = (o.w || 700) + ' ' + (o.size || 22) + 'px ' + FONT;
        c.textAlign = o.align || 'left'; c.textBaseline = o.base || 'middle';
        if (o.shadow !== false) { c.lineWidth = 5; c.strokeStyle = 'rgba(8,18,14,0.85)'; c.lineJoin = 'round'; c.strokeText(s, x, y); }
        c.fillStyle = o.col || '#f1f5f9'; c.fillText(s, x, y);
    }
    function arrow(c, x0, y0, x1, y1, col, lw, head) {
        const a = Math.atan2(y1 - y0, x1 - x0); head = head || 9;
        c.strokeStyle = col; c.fillStyle = col; c.lineWidth = lw; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - Math.cos(a) * head * 0.7, y1 - Math.sin(a) * head * 0.7); c.stroke();
        c.beginPath(); c.moveTo(x1, y1);
        c.lineTo(x1 - Math.cos(a - 0.45) * head, y1 - Math.sin(a - 0.45) * head);
        c.lineTo(x1 - Math.cos(a + 0.45) * head, y1 - Math.sin(a + 0.45) * head); c.closePath(); c.fill();
    }
    function wrapLines(c, s, maxW) {
        const en = /[A-Za-z]/.test(s) && !/[一-鿿]/.test(s);
        const tokens = en ? s.split(' ') : Array.from(s);
        const lines = []; let cur = '';
        for (const tk of tokens) {
            const tryS = cur ? (en ? cur + ' ' + tk : cur + tk) : tk;
            if (c.measureText(tryS).width > maxW && cur) {
                /* 中文：標點不放行首 */
                if (!en && /^[，。、；：！？）」]$/.test(tk)) { lines.push(tryS); cur = ''; continue; }
                lines.push(cur); cur = tk;
            } else cur = tryS;
        }
        if (cur) lines.push(cur);
        return lines;
    }

    /* ───────── 上方步驟列 ───────── */
    function drawChips(c, st, p) {
        const L = [['① 水往上滲', '1 Water rises'], ['② 色素分開', '2 Pigments split'], ['③ 放大看兩種力', '3 Two forces'], ['④ 結果', '4 Result']];
        const gap = 10, w = (W - 24 - gap * 3) / 4;
        for (let i = 0; i < 4; i++) {
            const x = 12 + i * (w + gap), y = 8, h = 40, n = i + 1;
            const on = st === n, done = st > n;
            rr(c, x, y, w, h, 12);
            c.fillStyle = on ? 'rgba(253,224,71,0.22)' : done ? 'rgba(74,222,128,0.12)' : 'rgba(255,255,255,0.05)'; c.fill();
            c.lineWidth = on ? 2.5 : 1.5; c.strokeStyle = on ? '#fde047' : done ? 'rgba(74,222,128,0.7)' : 'rgba(255,255,255,0.22)'; c.stroke();
            const s = trx(L[i][0], L[i][1]) + (done ? ' ✓' : '');
            text(c, s, x + w / 2, y + h / 2 + 1, { align: 'center', col: on ? '#fde047' : done ? '#86efac' : 'rgba(226,232,240,0.7)', shadow: false });
        }
        c.fillStyle = 'rgba(255,255,255,0.12)'; rr(c, 12, 53, W - 24, 5, 2.5); c.fill();
        if (p > 0) { c.fillStyle = '#fde047'; rr(c, 12, 53, (W - 24) * p / 100, 5, 2.5); c.fill(); }
    }

    /* ───────── 巨觀：濾紙 ───────── */
    function drawPaper(c, p) {
        const fy = frontY(p), fd = Math.max(0, ORIGIN - fy), t = S.t;
        c.save();
        /* 紙條（上端圓弧摺過玻璃棒） */
        c.beginPath(); c.moveTo(PX0, PBOT); c.lineTo(PX0, PTOP + 8); c.quadraticCurveTo(PX0, PTOP, PX0 + 8, PTOP); c.lineTo(PX1 - 8, PTOP); c.quadraticCurveTo(PX1, PTOP, PX1, PTOP + 8); c.lineTo(PX1, PBOT); c.closePath();
        c.fillStyle = '#efe7d3'; c.fill();
        c.clip();
        /* 紙纖維紋理 */
        c.strokeStyle = 'rgba(150,130,95,0.16)'; c.lineWidth = 1;
        for (let i = 0; i < 40; i++) { const x = PX0 + rand(i, 31) * (PX1 - PX0), y = PTOP + rand(i, 32) * (PBOT - PTOP), a = rand(i, 33) * Math.PI; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); c.stroke(); }
        /* 溼的部分（前緣微不規則） */
        const amp = 3.2 * smooth((SURF - fy) / 30);
        const edge = [];
        for (let x = PX0 - 2; x <= PX1 + 2; x += 4) edge.push([x, fy + amp * (Math.sin(x * 0.31 + t * 0.9) * 0.6 + Math.sin(x * 0.83 + 1.7) * 0.4)]);
        c.beginPath(); c.moveTo(PX0 - 2, PBOT + 2); edge.forEach(e => c.lineTo(e[0], e[1])); c.lineTo(PX1 + 2, PBOT + 2); c.closePath();
        const wg = c.createLinearGradient(0, fy, 0, PBOT);
        wg.addColorStop(0, 'rgba(176,196,204,0.9)'); wg.addColorStop(0.12, 'rgba(168,189,199,0.92)'); wg.addColorStop(1, 'rgba(150,176,190,0.95)');
        c.fillStyle = wg; c.fill();
        if (fy < SURF - 2) {
            c.beginPath(); edge.forEach((e, i) => (i ? c.lineTo(e[0], e[1]) : c.moveTo(e[0], e[1])));
            c.strokeStyle = 'rgba(96,135,155,0.75)'; c.lineWidth = 2; c.stroke();
        }
        /* 起始線（鉛筆） */
        c.strokeStyle = '#6b7079'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(PX0 + 3, ORIGIN); c.lineTo(PX1 - 3, ORIGIN); c.stroke();
        /* 色素（multiply：三色疊在一起就是深色的墨水） */
        c.globalCompositeOperation = 'multiply';
        PIG.forEach(g => {
            const d = g.rf * fd, y = ORIGIN - d;
            const rx = Math.min(29, 8 + 0.08 * d), ry = 5 + 0.045 * d, a = 0.95 - 0.0012 * d;
            if (d > 4) {   /* 拖尾 */
                const tg = c.createLinearGradient(0, ORIGIN, 0, y);
                tg.addColorStop(0, 'rgba(' + g.rgb + ',0.05)'); tg.addColorStop(1, 'rgba(' + g.rgb + ',0.22)');
                c.fillStyle = tg; c.fillRect(BX - rx * 0.55, y, rx * 1.1, d);
            }
            c.save(); c.translate(BX, y); c.scale(1, ry / rx);
            const rg = c.createRadialGradient(0, 0, 0, 0, 0, rx);
            rg.addColorStop(0, 'rgba(' + g.rgb + ',' + a + ')'); rg.addColorStop(0.6, 'rgba(' + g.rgb + ',' + (a * 0.75) + ')'); rg.addColorStop(1, 'rgba(' + g.rgb + ',0)');
            c.fillStyle = rg; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill();
            c.restore();
        });
        const ink = 1 - smooth(fd / 34);
        if (ink > 0.01) {
            c.fillStyle = 'rgba(34,26,44,' + (0.92 * ink) + ')';
            c.beginPath(); c.ellipse(BX, ORIGIN, 7.5, 6, 0, 0, TAU); c.fill();
        }
        c.globalCompositeOperation = 'source-over';
        c.restore();
    }

    function drawWaterOnPaper(c) {
        c.save();
        c.fillStyle = 'rgba(120,190,235,0.42)'; c.fillRect(PX0, SURF, PX1 - PX0, PBOT - SURF + 2);
        /* 彎月面：水沿紙面往上翹 */
        [[PX0, -1], [PX1, 1]].forEach(([ex, s]) => {
            c.beginPath(); c.moveTo(ex + s * 16, SURF); c.quadraticCurveTo(ex + s * 2, SURF, ex, SURF - 7); c.lineTo(ex, SURF + 2); c.lineTo(ex + s * 16, SURF + 2); c.closePath();
            c.fillStyle = 'rgba(120,190,235,0.55)'; c.fill();
            c.beginPath(); c.moveTo(ex + s * 16, SURF); c.quadraticCurveTo(ex + s * 2, SURF, ex, SURF - 7);
            c.strokeStyle = 'rgba(235,250,255,0.85)'; c.lineWidth = 1.6; c.stroke();
        });
        c.strokeStyle = 'rgba(235,250,255,0.75)'; c.lineWidth = 1.4;
        c.beginPath(); c.ellipse(BX, SURF, BW / 2 - 1.6, BRY * 0.92, 0, 0, Math.PI); c.stroke();
        c.restore();
    }

    function drawRod(c) {
        const y = BTOP - 5, x0 = BX - BW / 2 - 40, x1 = BX + BW / 2 + 40;
        c.save(); c.lineCap = 'round';
        c.strokeStyle = 'rgba(150,195,215,0.75)'; c.lineWidth = 10; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
        c.strokeStyle = 'rgba(230,248,255,0.85)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 + 2, y - 2.5); c.lineTo(x1 - 2, y - 2.5); c.stroke();
        c.restore();
    }
    function drawClip(c) {
        const x = BX, y = PTOP + 4;
        c.save();
        /* 鋼絲把手 */
        c.strokeStyle = '#cfd8de'; c.lineWidth = 2.4; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(x - 11, y - 6); c.lineTo(x - 15, y - 30); c.lineTo(x + 15, y - 30); c.lineTo(x + 11, y - 6); c.stroke();
        /* 夾身 */
        const g = c.createLinearGradient(0, y - 8, 0, y + 14);
        g.addColorStop(0, '#5b6470'); g.addColorStop(0.5, '#2f3640'); g.addColorStop(1, '#3d4550');
        c.fillStyle = g; c.beginPath(); c.moveTo(x - 17, y + 14); c.lineTo(x - 13, y - 8); c.lineTo(x + 13, y - 8); c.lineTo(x + 17, y + 14); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x - 12, y - 7, 24, 2);
        c.restore();
    }

    function drawBeakerFallback(c) {
        c.save(); c.strokeStyle = 'rgba(214,240,250,0.9)'; c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(BX - BW / 2, BTOP); c.lineTo(BX - BW / 2, BBOT); c.lineTo(BX + BW / 2, BBOT); c.lineTo(BX + BW / 2, BTOP); c.stroke();
        c.fillStyle = 'rgba(120,190,235,0.45)'; c.fillRect(BX - BW / 2, SURF, BW, BBOT - SURF);
        c.restore();
    }

    function drawMacro(c, p, st) {
        /* 實驗桌 */
        if (window.ChemGlass) ChemGlass.bench(c, BENCH_Y, W, H);
        else { c.fillStyle = '#4a3420'; c.fillRect(0, BENCH_Y, W, H - BENCH_Y); }
        drawRod(c);
        /* 燒杯（濾紙在杯內的部分畫在 inner：液體之後、前壁之前） */
        if (window.ChemGlass) {
            ChemGlass.beaker(c, {
                x: BX, y: BY, w: BW, h: BH, level: LV, col: '120,190,235', colA: 0.5,
                inner: (cc) => { drawPaper(cc, p); drawWaterOnPaper(cc); }
            });
            /* 玻璃厚度：內壁線＋杯口內圈 */
            c.save();
            c.strokeStyle = 'rgba(214,240,250,0.3)'; c.lineWidth = 1.2;
            c.beginPath(); c.moveTo(BX - BW / 2 + 5, BTOP + BRY + 2); c.lineTo(BX - BW / 2 + 5, BBOT - 2); c.moveTo(BX + BW / 2 - 5, BTOP + BRY + 2); c.lineTo(BX + BW / 2 - 5, BBOT - 2); c.stroke();
            c.strokeStyle = 'rgba(214,240,250,0.55)'; c.lineWidth = 1.4;
            c.beginPath(); c.ellipse(BX, BTOP, BW / 2 - 4, BRY - 2, 0, 0, Math.PI); c.stroke();
            c.restore();
        } else { drawBeakerFallback(c); drawPaper(c, p); }
        /* 杯口以上的濾紙 */
        c.save(); c.beginPath(); c.rect(0, 0, W, BTOP); c.clip(); drawPaper(c, p); c.restore();
        drawClip(c);

        /* 結果：移動距離箭頭（濾紙右側、杯內） */
        const fy = frontY(p), fd = Math.max(0, ORIGIN - fy);
        const ra = smooth((p - STEP_AT[3]) / 6);
        if (ra > 0.01) {
            c.save(); c.globalAlpha = ra;
            PIG.forEach((g, i) => {
                const y = ORIGIN - g.rf * fd, x = PX1 + 12 + i * 14;
                arrow(c, x, ORIGIN, x, y + 2, g.txt, 3, 9);
            });
            arrow(c, PX1 + 54, ORIGIN, PX1 + 54, fy + 2, '#4dd2ff', 3, 9);
            c.strokeStyle = 'rgba(77,210,255,0.95)'; c.lineWidth = 2.4; c.setLineDash([7, 5]);
            c.beginPath(); c.moveTo(PX0 - 6, fy); c.lineTo(PX1 + 62, fy); c.stroke(); c.setLineDash([]);
            c.restore();
        }
        drawLabels(c, p, st);
    }

    /* 左側標籤（由上往下排，彼此至少隔 30px） */
    function drawLabels(c, p, st) {
        const fy = frontY(p), fd = Math.max(0, ORIGIN - fy);
        const L = [];
        L.push({ y: 112, ty: PTOP + 24, zh: '濾紙（固定相）', en: 'Filter paper', col: '#f5e6c8' });
        if (st >= 4) L.push({ y: fy, ty: fy, zh: '溶劑前緣', en: 'Solvent front', col: '#4dd2ff', a: smooth((p - STEP_AT[3]) / 6) });
        const sep = smooth((fd - 40) / 30);
        if (sep > 0.01) PIG.forEach(g => L.push({ y: ORIGIN - g.rf * fd, ty: ORIGIN - g.rf * fd, zh: g.zh, en: g.en, col: g.txt, a: sep }));
        if (sep < 0.99) L.push({ y: ORIGIN - 2, ty: ORIGIN - 6, zh: '黑色墨水', en: 'Black ink', col: '#e2e8f0', a: 1 - sep });
        L.push({ y: ORIGIN + 1, ty: ORIGIN, zh: '起始線（鉛筆）', en: 'Pencil line', col: '#cbd5e1' });
        L.push({ y: SURF + 14, ty: SURF + 10, zh: '水（移動相）', en: 'Water', col: '#7dd3fc', tx: BX - BW / 2 + 8 });
        L.sort((a, b) => a.y - b.y);
        const GAP = 30;
        for (let i = 1; i < L.length; i++) if (L[i].y < L[i - 1].y + GAP) L[i].y = L[i - 1].y + GAP;
        const MAXY = 594;
        if (L[L.length - 1].y > MAXY) { L[L.length - 1].y = MAXY; for (let i = L.length - 2; i >= 0; i--) if (L[i].y > L[i + 1].y - GAP) L[i].y = L[i + 1].y - GAP; }
        const XR = 198;
        L.forEach(l => {
            const a = l.a == null ? 1 : l.a;
            c.save(); c.globalAlpha = a;
            c.strokeStyle = l.col; c.globalAlpha = a * 0.75; c.lineWidth = 1.6;
            c.beginPath(); c.moveTo(XR + 6, l.y); c.lineTo(XR + 22, l.y); c.lineTo(l.tx || PX0 - 3, l.ty); c.stroke();
            c.globalAlpha = a;
            text(c, trx(l.zh, l.en), XR, l.y, { align: 'right', col: l.col });
            c.restore();
        });
    }

    /* 放大鏡＋引線 */
    function drawLens(c, st) {
        const hi = st === 3 ? 0.55 + 0.25 * Math.sin(S.t * 4) : 0.4;
        const la = st === 4 ? 1 - 0.55 * smooth((getP() - STEP_AT[3]) / 6) : 1;   // 結果時放大鏡變淡，讓色帶看清楚
        const a1 = -1.05, a2 = 1.05;
        const p1 = { x: LENS.x + Math.cos(a1) * LENS.r, y: LENS.y + Math.sin(a1) * LENS.r };
        const p2 = { x: LENS.x + Math.cos(a2) * LENS.r, y: LENS.y + Math.sin(a2) * LENS.r };
        c.save(); c.globalAlpha = la;
        c.beginPath(); c.moveTo(p1.x, p1.y); c.lineTo(WX0, WY0 + 10); c.lineTo(WX0, WY1 - 10); c.lineTo(p2.x, p2.y); c.closePath();
        c.fillStyle = 'rgba(253,224,71,' + (hi * 0.12) + ')'; c.fill();
        c.strokeStyle = 'rgba(253,224,71,' + hi + ')'; c.lineWidth = 1.6; c.setLineDash([6, 5]);
        c.beginPath(); c.moveTo(p1.x, p1.y); c.lineTo(WX0, WY0 + 10); c.moveTo(p2.x, p2.y); c.lineTo(WX0, WY1 - 10); c.stroke();
        c.setLineDash([]);
        c.fillStyle = 'rgba(200,230,255,0.08)'; c.beginPath(); c.arc(LENS.x, LENS.y, LENS.r, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(30,40,50,0.8)'; c.lineWidth = 7; c.stroke();
        c.strokeStyle = st === 3 ? '#fde047' : '#e2e8f0'; c.lineWidth = 3.5; c.stroke();
        c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 2; c.beginPath(); c.arc(LENS.x, LENS.y, LENS.r - 7, Math.PI * 1.1, Math.PI * 1.45); c.stroke();
        c.restore();
    }

    /* ───────── 微觀模擬 ───────── */
    function stepMicro(dt, p) {
        const mf = microFront(p);
        S.water.forEach(w => {
            w.y -= w.sp * dt;
            if (w.y < SY0 - 12) { w.y += SH + 28; w.x = SX0 + rand(w.ph * 100 + S.t, 5) * SW; }
        });
        if (p <= 0) return;
        const go = mf < SY1 - SH * 0.25;
        S.mols.forEach((m, i) => {
            const g = PIG[m.kind];
            if (!m.active) { if (go) m.active = true; else return; }
            if (m.state === 'flow') {
                let ny = m.y - V_WATER * dt;
                if (mf > SY0 - 20 && ny < mf + 14) ny = Math.min(m.y, Math.max(ny, mf + 14));   // 水前緣還在視野內：色素跑不過水
                const moved = m.y - ny;
                m.y = ny;
                m.x += (m.lane - m.x) * Math.min(1, dt * 2.2) + Math.sin(S.t * 2 + m.seed) * 0.25;
                m.flowLeft -= moved;
                if (m.flowLeft <= 0 && m.y < SY1 - 4) {
                    const f = nearestFiber(m.x, m.y);
                    if (f && f.d < 95) {
                        const ux = (m.x - f.x) / (f.d || 1), uy = (m.y - f.y) / (f.d || 1);
                        const off = f.w / 2 + R_PIG + 24;   // 留一小段距離，畫得出「吸引」的虛線
                        m.fp = { x: f.x, y: f.y, w: f.w };
                        m.ax = f.x + (f.d > 0.5 ? ux : 1) * off; m.ay = f.y + (f.d > 0.5 ? uy : 0) * off;
                        m.state = 'stick';
                        m.stickLeft = g.T * (0.75 + rand(m.seed, S.t) * 0.5);
                    } else m.flowLeft = 12;
                }
                if (m.y < SY0 - 16) { m.y = SY1 + 16 + rand(m.seed, S.t) * 24; m.x = m.lane; m.fp = null; m.flowLeft = g.D * (0.5 + rand(m.seed, 2 + S.t) * 0.5); }
            } else {
                const k = Math.min(1, dt * 9);
                m.x = lerp(m.x, m.ax, k); m.y = lerp(m.y, m.ay, k);
                m.stickLeft -= dt;
                if (m.stickLeft <= 0) { m.state = 'flow'; m.flowLeft = g.D * (0.7 + rand(m.seed, S.t * 3) * 0.6); m.fp = null; m.seed += 7; }
            }
        });
    }

    function drawWaterMol(c, x, y, rot, a) {
        c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = a;
        c.strokeStyle = 'rgba(186,230,253,0.9)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(-5.5, 5); c.lineTo(0, 0); c.lineTo(5.5, 5); c.stroke();
        c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(0, 0, 4, 0, TAU); c.fill();
        c.fillStyle = '#e0f2fe'; c.beginPath(); c.arc(-5.5, 5, 2.4, 0, TAU); c.arc(5.5, 5, 2.4, 0, TAU); c.fill();
        c.restore();
    }

    function drawMicro(c, p, st) {
        const mf = microFront(p), t = S.t;
        const focus = st === 3;
        /* 外框 */
        c.save();
        rr(c, WX0, WY0, WX1 - WX0, WY1 - WY0, 16);
        c.fillStyle = 'rgba(10,22,18,0.92)'; c.fill();
        c.lineWidth = focus ? 3.5 : 2.5; c.strokeStyle = focus ? 'rgba(253,224,71,' + (0.75 + 0.25 * Math.sin(t * 4)) + ')' : 'rgba(226,232,240,0.55)'; c.stroke();
        /* 標題（小放大鏡圖示） */
        c.strokeStyle = '#fde047'; c.lineWidth = 3;
        c.beginPath(); c.arc(WX0 + 24, WY0 + 20, 8, 0, TAU); c.stroke();
        c.beginPath(); c.moveTo(WX0 + 30, WY0 + 26); c.lineTo(WX0 + 37, WY0 + 33); c.stroke();
        text(c, trx('放大鏡下的濾紙（示意）', 'Inside the paper (zoomed-in model)'), WX0 + 46, WY0 + 22, { col: '#fde047', shadow: false });

        /* 場景 */
        c.save();
        rr(c, SX0, SY0, SW, SH, 10); c.clip();
        c.fillStyle = '#211d16'; c.fillRect(SX0, SY0, SW, SH);                         // 乾：纖維間是空氣
        if (mf < SY1 + 4) {                                                             // 溼：纖維間充滿水
            c.beginPath(); c.moveTo(SX0, SY1 + 2);
            for (let x = SX0; x <= SX1; x += 8) c.lineTo(x, mf + Math.sin(x * 0.05 + t * 1.6) * 4);
            c.lineTo(SX1, SY1 + 2); c.closePath();
            const wg = c.createLinearGradient(0, mf, 0, SY1);
            wg.addColorStop(0, 'rgba(30,92,140,0.95)'); wg.addColorStop(1, 'rgba(18,58,96,0.95)');
            c.fillStyle = wg; c.fill();
            c.beginPath(); for (let x = SX0; x <= SX1; x += 8) { const y = mf + Math.sin(x * 0.05 + t * 1.6) * 4; x === SX0 ? c.moveTo(x, y) : c.lineTo(x, y); }
            c.strokeStyle = 'rgba(125,211,252,0.8)'; c.lineWidth = 2; c.stroke();
        }
        /* 細纖維＋纖維 */
        c.strokeStyle = 'rgba(214,196,150,0.35)'; c.lineWidth = 2; c.lineCap = 'round';
        FIBRIL.forEach(f => { c.beginPath(); c.moveTo(f[0], f[1]); c.lineTo(f[2], f[3]); c.stroke(); });
        FIB.forEach(f => {
            const path = () => { c.beginPath(); f.P.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); };
            c.lineJoin = 'round'; c.lineCap = 'round';
            path(); c.strokeStyle = '#8f7a52'; c.lineWidth = f.w + 3; c.stroke();
            path(); c.strokeStyle = '#e6d6ae'; c.lineWidth = f.w; c.stroke();
            path(); c.strokeStyle = 'rgba(255,250,235,0.55)'; c.lineWidth = f.w * 0.25; c.stroke();
        });
        /* 水分子（移動相）只在溼的地方 */
        S.water.forEach(w => { if (w.y > mf + 4 && w.y < SY1 + 8) drawWaterMol(c, w.x + Math.sin(t * 2 + w.ph) * 3, w.y, w.rot, 0.9); });

        /* 色素分子＋兩種力 */
        const fa = smooth((p - STEP_AT[2]) / 4);                                       // ③ 起出現箭頭
        S.mols.forEach(m => {
            if (!m.active && p <= 0) return;
            if (m.y > SY1 + R_PIG || m.y < SY0 - R_PIG) return;
            const g = PIG[m.kind];
            /* 分子本體 */
            const rg = c.createRadialGradient(m.x - 3, m.y - 3, 1, m.x, m.y, R_PIG);
            rg.addColorStop(0, 'rgba(255,255,255,0.9)'); rg.addColorStop(0.35, 'rgb(' + g.rgb + ')'); rg.addColorStop(1, 'rgb(' + g.rgb + ')');
            c.fillStyle = rg; c.beginPath(); c.arc(m.x, m.y, R_PIG, 0, TAU); c.fill();
            c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.6; c.stroke();
            if (fa > 0.01 && m.state === 'stick' && m.fp) {
                c.save(); c.globalAlpha = fa;
                const pulse = 0.5 + 0.5 * Math.sin(t * 10);
                const dx = m.x - m.fp.x, dy = m.y - m.fp.y, dd = Math.hypot(dx, dy) || 1, ux = dx / dd, uy = dy / dd;
                const ex = m.fp.x + ux * (m.fp.w / 2 + 1), ey = m.fp.y + uy * (m.fp.w / 2 + 1);   // 纖維表面
                /* 纖維上被抓住的地方發亮 */
                const gg = c.createRadialGradient(ex, ey, 0, ex, ey, 16);
                gg.addColorStop(0, 'rgba(255,122,182,' + (0.55 + 0.35 * pulse) + ')'); gg.addColorStop(1, 'rgba(255,122,182,0)');
                c.fillStyle = gg; c.beginPath(); c.arc(ex, ey, 16, 0, TAU); c.fill();
                c.strokeStyle = 'rgba(255,122,182,' + (0.5 + 0.4 * pulse) + ')'; c.lineWidth = 2.5;
                c.beginPath(); c.arc(m.x, m.y, R_PIG + 4 + pulse * 2, 0, TAU); c.stroke();
                /* 吸引力：從色素拉向纖維的粉紅虛線箭頭（三條） */
                c.setLineDash([4, 3]);
                [-0.5, 0, 0.5].forEach(k => {
                    const ca = Math.cos(k), sa = Math.sin(k);
                    const vx = -(ux * ca - uy * sa), vy = -(ux * sa + uy * ca);
                    const sx = m.x + vx * (R_PIG + 3), sy = m.y + vy * (R_PIG + 3);
                    const tx = ex + (sx - ex) * 0.12 + k * 6 * -uy, ty = ey + (sy - ey) * 0.12 + k * 6 * ux;
                    arrow(c, sx, sy, tx, ty, "#ff7ab6", k ? 2.6 : 3.4, k ? 8 : 10);
                });
                c.setLineDash([]);
                c.restore();
            }
            if (fa > 0.01 && m.active && m.y > mf) {
                c.save(); c.globalAlpha = fa * (m.state === 'stick' ? 0.55 : 1);
                arrow(c, m.x, m.y - R_PIG - 3, m.x, m.y - R_PIG - (m.state === 'stick' ? 16 : 26), '#4dd2ff', 3.2, 9);
                c.restore();
            }
        });
        if (p <= 0) {   /* 還沒加水 */
            rr(c, SX0 + SW / 2 - 150, SY0 + SH / 2 - 22, 300, 44, 12); c.fillStyle = 'rgba(10,22,18,0.85)'; c.fill();
            text(c, trx('乾的濾紙：還沒有水', 'Dry paper: no water yet'), SX0 + SW / 2, SY0 + SH / 2, { align: 'center', col: '#f5e6c8', shadow: false });
        }
        c.restore();

        /* 圖例 */
        const ly1 = 396, ly2 = 428, cx1 = 510, cx2 = 736;
        c.save(); c.lineCap = 'round';
        c.strokeStyle = '#8f7a52'; c.lineWidth = 11; c.beginPath(); c.moveTo(cx1, ly1); c.lineTo(cx1 + 20, ly1); c.stroke();
        c.strokeStyle = '#e6d6ae'; c.lineWidth = 8; c.stroke();
        c.restore();
        text(c, trx('纖維＝固定相', 'Fiber: stationary'), cx1 + 30, ly1, { col: '#f5e6c8', shadow: false });
        drawWaterMol(c, cx2 + 10, ly1 - 2, 0, 1);
        text(c, trx('水＝移動相', 'Water: mobile'), cx2 + 30, ly1, { col: '#7dd3fc', shadow: false });
        const fl = 0.35 + 0.65 * fa;
        c.save(); c.globalAlpha = fl;
        arrow(c, cx1 + 10, ly2 + 12, cx1 + 10, ly2 - 12, '#4dd2ff', 3.2, 9);
        text(c, trx('水流帶色素往上', 'Water carries up'), cx1 + 30, ly2, { col: '#4dd2ff', shadow: false });
        c.setLineDash([5, 4]); arrow(c, cx2, ly2, cx2 + 22, ly2, '#ff7ab6', 3, 9); c.setLineDash([]);
        text(c, trx('纖維吸住色素', 'Fibers hold on'), cx2 + 30, ly2, { col: '#ff9cc7', shadow: false });
        c.restore();
        c.restore();
    }

    /* ───────── 下方說明卡 ───────── */
    const CAP = [
        ['準備：墨水點在起始線上', '濾紙下端浸在水裡，起始線和墨水點要高於水面。按「開始分析」。',
            'Ready: ink on the start line', "The paper's bottom sits in water; the pencil line and ink dot stay above the water. Press Start."],
        ['① 水往上滲', '水（移動相）靠毛細作用沿濾紙（固定相）往上爬，溼的地方顏色變深。',
            '1  Water creeps up', 'Water (mobile phase) climbs the filter paper (stationary phase) by capillary action; wet paper looks darker.'],
        ['② 色素開始分開', '墨水裡的色素溶在水中，隨水往上移動，但每種色素跑的快慢不同。',
            '2  The pigments separate', "The ink's pigments dissolve in the water and move up with it, but each one travels at a different speed."],
        ['③ 放大看：兩種力在拔河', '水流把色素往上帶（藍箭頭）；纖維把色素吸住（粉紅虛線）。吸得越緊，停得越久。',
            '3  Zoom in: a tug-of-war', 'Flowing water carries pigments up (blue arrows); paper fibers hold them (pink dashes). Held tighter = stuck longer.'],
        ['④ 被濾紙吸得越緊，跑得越慢', '黃色素吸附最弱、跑最遠；藍色素吸附最強、跑最近。黑墨水是混合物。',
            '4  Held tighter, moves slower', 'Yellow is held most weakly and goes farthest; blue is held most strongly and stays lowest. Black ink is a mixture.']
    ];
    function drawCard(c, st) {
        const cap = CAP[st], en = trx('zh', 'en') === 'en';
        const title = en ? cap[2] : cap[0], body = en ? cap[3] : cap[1];
        const fin = st === 4;
        c.save();
        rr(c, CARD.x, CARD.y, CARD.w, CARD.h, 14);
        c.fillStyle = fin ? 'rgba(66,52,8,0.94)' : 'rgba(10,22,18,0.94)'; c.fill();
        c.lineWidth = fin ? 3 : 2; c.strokeStyle = fin ? '#fde047' : 'rgba(253,224,71,0.55)'; c.stroke();
        c.font = '800 ' + (fin ? 26 : 24) + 'px ' + FONT;
        const tl = wrapLines(c, title, CARD.w - 32);
        let y = CARD.y + 24;
        tl.forEach(s => { text(c, s, CARD.x + 16, y, { size: fin ? 26 : 24, w: 800, col: '#fde047', shadow: false }); y += 32; });
        c.font = '500 22px ' + FONT;
        wrapLines(c, body, CARD.w - 32).forEach(s => { text(c, s, CARD.x + 16, y, { w: 500, col: '#f1f5f9', shadow: false }); y += 30; });
        S.cardBottom = y - 15;
        c.restore();
    }

    /* ───────── 對外介面（覆蓋頁面 inline 版本） ───────── */
    window.toggleChroma = function (action) {
        if (action === 'start') {
            if (getP() >= 100) { chromaProgress = 0; resetMicro(); }
            if (getP() <= 0) resetMicro();
            isChromaRunning = true;
        } else if (action === 'reset') {
            isChromaRunning = false; chromaProgress = 0; resetMicro();
        }
        /* 'none'（切換語言時）：保持目前進度，不重來 */
    };

    window.renderChromaCanvas = function () {
        const cv = document.getElementById('chromaCanvas'); if (!cv) return;
        if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
        const now = performance.now();
        let dt = S.last ? (now - S.last) / 1000 : 0; S.last = now;
        if (dt > 0.25 || dt < 0) dt = 0; else dt = Math.min(dt, 0.05);   // 離開分頁／暫停回來不跳格
        if (running() && getP() < 100) chromaProgress = Math.min(100, getP() + dt * 100 / DUR);
        S.t += dt;
        const p = getP(), st = stepOf(p);
        stepMicro(dt, p);

        const c = cv.getContext('2d');
        c.clearRect(0, 0, W, H);
        const bg = c.createLinearGradient(0, 0, 0, BENCH_Y);
        bg.addColorStop(0, '#13261d'); bg.addColorStop(1, '#0f1f17');
        c.fillStyle = bg; c.fillRect(0, 0, W, H);
        drawChips(c, st, p);
        drawMacro(c, p, st);
        drawLens(c, st);
        drawMicro(c, p, st);
        drawCard(c, st);
    };

    /* 測試用 */
    window.C1Chroma = { W, H, state: S, stepOf, frontY, layout: { BX, BTOP, SURF, ORIGIN, FRONT_END, PIG, CARD } };
})();
