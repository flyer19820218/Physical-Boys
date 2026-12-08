/* conc1_props_1208_v1.js
 * concerntration_1.html 第 2 分頁「物理與化學性質」畫布 #propCanvas（960×540）。老師 2026-12-08 授權新增。
 * 定義全域 renderPropCanvas()（頁面唯一主迴圈 mainLoop 在 tab2 每格呼叫）；本檔不開自己的 requestAnimationFrame。
 * 主題：用「一根鐵釘」區分物理性質／化學性質、物理變化／化學變化。
 *   ① 物理性質：顏色光澤、長度（用尺量）、磁性、導電性，一格一格出現——不必讓鐵變成別的物質就能觀察或測量。
 *     （老師 2026-12-08：純鐵釘其實容易敲彎，原「硬度」格改為「長度」。）
 *   ② 物理變化：彎折、敲扁、磨成鐵粉；放大看仍全是鐵原子 Fe。
 *   ③ 化學性質：鐵釘半浸在水中、接觸空氣，「幾天後」長出紅褐色、鬆脆、會剝落的鐵鏽。
 *   ④ 微觀對照：彎折只改排列形狀；生鏽時 Fe 與 O 結合成鐵鏽，鐵原子變少，產生新物質。
 *   ⑤ 歸類：顏色、熔點、彎折 → 物理；可燃性、酸鹼性、生鏽 → 化學（與頁面「經典性質對照」表一致）。
 * 學生模式：進入分頁播第 1 步；步驟鈕播指定步驟，播完停住。老師講解劇本用 window.c1PropsPlay(n) 與 C1Props.isDone(n)。
 * 座標一律是畫布自己的座標（960×540），不量 DOM。
 */
(function () {
    'use strict';
    const W = 960, H = 540;
    const DUR = [13, 12, 14, 14, 13];
    const STARTS = []; let TOTAL = 0; DUR.forEach(d => { STARTS.push(TOTAL); TOTAL += d; });
    const FONT = '"Noto Sans TC", "Microsoft JhengHei", sans-serif';
    const MONO = '"JetBrains Mono", "Noto Sans TC", monospace';
    const TAU = Math.PI * 2;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
    const lerp = (a, b, t) => a + (b - a) * t;
    const trx = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);
    const isEn = () => trx('zh', 'en') === 'en';
    const PHY = '#38bdf8', CHE = '#f472b6';              /* 本頁 hl-blue（物理）／hl-pink（化學） */
    const WHITE = '#f6f3ea', GREY = '#a3b8b0', YEL = '#ffe066', ELEC = '#4dd2ff';
    const RUST = '#b5532a', RUST_D = '#7a3418', RUST_L = '#d9773f';

    const S = { step: 1, t: 0, playing: false, doneStep: 0, clock: 0, last: 0, lang: '' };

    /* ───────── 小工具 ───────── */
    function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function text(c, s, x, y, o) {
        o = o || {};
        c.font = (o.w || 700) + ' ' + (o.size || 22) + 'px ' + (o.mono ? MONO : FONT);
        c.textAlign = o.align || 'left'; c.textBaseline = o.base || 'middle';
        if (o.shadow !== false) { c.lineWidth = 4; c.strokeStyle = 'rgba(17,38,31,0.85)'; c.lineJoin = 'round'; c.strokeText(s, x, y); }
        c.fillStyle = o.col || WHITE; c.fillText(s, x, y);
    }
    /* 量過再寫：從 size 往下縮，最小 22px */
    function fitSize(c, s, maxW, size, w) {
        let sz = size;
        while (sz > 22) { c.font = (w || 700) + ' ' + sz + 'px ' + FONT; if (c.measureText(s).width <= maxW) break; sz--; }
        return sz;
    }
    function wrapLines(c, s, maxW) {
        const out = []; let line = '';
        const toks = s.match(/[A-Za-z0-9₀-₉⁺⁻°'’().,:;/\-–]+\s*|\s+|./gu) || [];
        for (const tk of toks) {
            const test = line + tk;
            if (c.measureText(test.trimEnd()).width > maxW && line.trim()) { out.push(line.trimEnd()); line = tk.trimStart(); }
            else line = test;
        }
        if (line.trim()) out.push(line.trimEnd());
        return out;
    }
    function para(c, s, x, y, maxW, o) {
        o = o || {};
        c.font = (o.w || 700) + ' ' + (o.size || 22) + 'px ' + FONT;
        const ls = wrapLines(c, s, maxW), lh = o.lh || Math.round((o.size || 22) * 1.32);
        ls.forEach((l, i) => text(c, l, x, y + i * lh, o));
        return ls.length * lh;
    }
    function twoLines(c, a, b, cx, maxW) {
        text(c, a, cx, 410, { align: 'center', size: fitSize(c, a, maxW, 22, 700), col: WHITE });
        text(c, b, cx, 440, { align: 'center', size: fitSize(c, b, maxW, 22, 700), col: WHITE });
    }
    function box(c, x, y, w, h, col, a, fillA) {
        c.save(); c.globalAlpha *= a == null ? 1 : a;
        rr(c, x, y, w, h, 12); c.fillStyle = 'rgba(17,38,31,' + (fillA == null ? 0.9 : fillA) + ')'; c.fill();
        c.lineWidth = 2.4; c.strokeStyle = col; c.stroke(); c.restore();
    }
    function banner(c, s, y, col, a) {
        if (a <= 0) return;
        c.save(); c.globalAlpha *= a;
        const sz = fitSize(c, s, 880, 26, 800);
        c.font = '800 ' + sz + 'px ' + FONT;
        const tw = c.measureText(s).width + 48;
        rr(c, W / 2 - tw / 2, y - 26, tw, 52, 14); c.fillStyle = 'rgba(17,38,31,0.95)'; c.fill();
        c.lineWidth = 3; c.strokeStyle = col; c.stroke();
        text(c, s, W / 2, y + 1, { align: 'center', size: sz, w: 800, col, shadow: false });
        c.restore();
    }
    function rng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    function star(c, x, y, r, col, a) {
        c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = 3; c.lineCap = 'round';
        for (let k = 0; k < 6; k++) { const an = k * TAU / 6 + 0.3; c.beginPath(); c.moveTo(x + Math.cos(an) * r * 0.35, y + Math.sin(an) * r * 0.35); c.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); c.stroke(); }
        c.restore();
    }

    /* ───────── 鐵釘（中心線＋粗細；頭在 pts[0]，尖在最後一點） ───────── */
    /* 中心線：從 (x,y) 沿 ang 方向，前 straightFrac 直、之後均勻轉 bend（弧度，正＝往畫面下彎） */
    function curvePt(x, y, ang, L, bend, s, v, straightFrac) {
        const s0 = L * (straightFrac == null ? 0.45 : straightFrac);
        let px, py, a;
        if (s <= s0 || Math.abs(bend) < 1e-4) { px = x + Math.cos(ang) * s; py = y + Math.sin(ang) * s; a = ang; }
        else {
            const R = (L - s0) / bend, phi = (s - s0) / R;
            const bx = x + Math.cos(ang) * s0, by = y + Math.sin(ang) * s0;
            const nx = -Math.sin(ang), ny = Math.cos(ang);           // 往右轉的法向
            const cx = bx + nx * R, cy = by + ny * R;
            a = ang + phi;
            px = cx + (bx - cx) * Math.cos(phi) - (by - cy) * Math.sin(phi);
            py = cy + (bx - cx) * Math.sin(phi) + (by - cy) * Math.cos(phi);
        }
        return { x: px + (-Math.sin(a)) * v, y: py + Math.cos(a) * v, a };
    }
    function nailPts(x, y, ang, L, bend, sf) {
        const pts = [], n = Math.max(6, Math.ceil(L / 5));
        for (let i = 0; i <= n; i++) pts.push(curvePt(x, y, ang, L, bend, L * i / n, 0, sf));
        return pts;
    }
    /* o.w 粗細、o.tip 尖端長、o.head 釘頭寬、o.rust 0～1 整體鏽色 */
    function drawNail(c, pts, o) {
        o = o || {};
        const w = o.w || 12, tipL = o.tip == null ? w * 1.8 : o.tip, headW = o.head || w * 2.3;
        /* 找出尖端起點：從尾端往回量 tipL */
        let acc = 0, k = pts.length - 1;
        while (k > 1 && acc < tipL) { acc += Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y); k--; }
        const body = pts.slice(0, k + 1), tipEnd = pts[pts.length - 1], tb = pts[k];
        c.save(); c.lineJoin = 'round'; c.lineCap = 'butt';
        const path = (off) => {
            c.beginPath();
            body.forEach((p, i) => { const nx = -Math.sin(p.a) * off, ny = Math.cos(p.a) * off; if (i === 0) c.moveTo(p.x + nx, p.y + ny); else c.lineTo(p.x + nx, p.y + ny); });
        };
        /* 尖端 */
        const ta = Math.atan2(tipEnd.y - tb.y, tipEnd.x - tb.x), tnx = -Math.sin(ta), tny = Math.cos(ta);
        c.fillStyle = '#8c969c';
        c.beginPath(); c.moveTo(tb.x + tnx * w / 2, tb.y + tny * w / 2); c.lineTo(tipEnd.x, tipEnd.y); c.lineTo(tb.x - tnx * w / 2, tb.y - tny * w / 2); c.closePath(); c.fill();
        c.fillStyle = 'rgba(230,236,240,0.7)';
        c.beginPath(); c.moveTo(tb.x - tnx * w * 0.3, tb.y - tny * w * 0.3); c.lineTo(tipEnd.x, tipEnd.y); c.lineTo(tb.x - tnx * w * 0.05, tb.y - tny * w * 0.05); c.closePath(); c.fill();
        /* 釘身：深邊、本色、亮線 */
        c.strokeStyle = '#5f686d'; c.lineWidth = w + 2; path(0); c.stroke();
        c.strokeStyle = '#99a3a9'; c.lineWidth = w; path(0); c.stroke();
        c.strokeStyle = 'rgba(236,242,245,0.85)'; c.lineWidth = Math.max(2, w * 0.22); path(-w * 0.22); c.stroke();
        c.strokeStyle = 'rgba(70,78,84,0.55)'; c.lineWidth = Math.max(1.5, w * 0.16); path(w * 0.3); c.stroke();
        /* 釘頭 */
        const h0 = pts[0], hnx = -Math.sin(h0.a), hny = Math.cos(h0.a), hdx = Math.cos(h0.a), hdy = Math.sin(h0.a), th = Math.max(6, w * 0.6);
        c.fillStyle = '#868f95'; c.strokeStyle = '#5f686d'; c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(h0.x + hnx * headW / 2, h0.y + hny * headW / 2); c.lineTo(h0.x - hnx * headW / 2, h0.y - hny * headW / 2);
        c.lineTo(h0.x - hnx * headW / 2 - hdx * th, h0.y - hny * headW / 2 - hdy * th); c.lineTo(h0.x + hnx * headW / 2 - hdx * th, h0.y + hny * headW / 2 - hdy * th);
        c.closePath(); c.fill(); c.stroke();
        c.strokeStyle = 'rgba(236,242,245,0.8)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(h0.x - hnx * headW / 2 - hdx * th * 0.5, h0.y - hny * headW / 2 - hdy * th * 0.5); c.lineTo(h0.x + hnx * headW * 0.2 - hdx * th * 0.5, h0.y + hny * headW * 0.2 - hdy * th * 0.5); c.stroke();
        c.restore();
    }

    /* ───────── 原子小球（Fe 灰、O 紅），元素符號 22px ───────── */
    const AR = 17;
    function atom(c, el, x, y, a, r) {
        r = r || AR; a = a == null ? 1 : a;
        c.save(); c.globalAlpha *= a;
        const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, 1, x, y, r);
        if (el === 'Fe') { g.addColorStop(0, '#eef2f4'); g.addColorStop(0.5, '#a7b1b7'); g.addColorStop(1, '#6b767c'); }
        else { g.addColorStop(0, '#ffb3a6'); g.addColorStop(0.5, '#e8432f'); g.addColorStop(1, '#a8261a'); }
        c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(17,38,31,0.6)'; c.lineWidth = 1.2; c.stroke();
        c.font = '800 22px ' + MONO; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = el === 'Fe' ? '#17332a' : '#fff6ee';
        c.fillText(el, x, y + 1);
        c.restore();
    }

    /* ───────── 器材小圖 ───────── */
    /* 鎚子：握把末端 (px,py)，握把朝 ang 方向，長 len；鎚頭垂直握把 */
    function hammer(c, px, py, ang, len, hh) {
        hh = hh || 24;
        c.save(); c.translate(px, py); c.rotate(ang);
        c.fillStyle = '#9a6a3c'; c.strokeStyle = '#6b4523'; c.lineWidth = 1.5;
        rr(c, 0, -5, len, 10, 4); c.fill(); c.stroke();
        const hg = c.createLinearGradient(0, -hh, 0, hh); hg.addColorStop(0, '#c9d1d5'); hg.addColorStop(0.5, '#8d979d'); hg.addColorStop(1, '#5f686d');
        c.fillStyle = hg; rr(c, len - 14, -hh, 28, hh * 2, 4); c.fill(); c.strokeStyle = '#4f575c'; c.stroke();
        c.restore();
    }
    function anvil(c, x, y, w) {
        c.save();
        const g = c.createLinearGradient(0, y, 0, y + 26); g.addColorStop(0, '#7b868c'); g.addColorStop(1, '#4b555a');
        c.fillStyle = g; rr(c, x - w / 2, y, w, 22, 4); c.fill();
        c.fillStyle = '#56606a'; c.fillRect(x - w * 0.28, y + 22, w * 0.56, 12);
        c.restore();
    }
    function magnet(c, x, y, s) {
        /* U 形磁鐵，開口朝下，(x,y)＝彎頂中心 */
        const lw = 30 * s, gap = 34 * s, leg = 62 * s, R = gap / 2 + lw / 2;
        c.save(); c.lineCap = 'butt';
        c.strokeStyle = '#8f9aa0'; c.lineWidth = lw;
        c.beginPath(); c.moveTo(x - R, y + leg * 0.55); c.lineTo(x - R, y + R * 0.2); c.arc(x, y + R * 0.2, R, Math.PI, 0); c.lineTo(x + R, y + leg * 0.55); c.stroke();
        c.lineWidth = lw;
        c.strokeStyle = '#e8432f'; c.beginPath(); c.moveTo(x - R, y + leg * 0.5); c.lineTo(x - R, y + leg); c.stroke();
        c.strokeStyle = '#3b82c4'; c.beginPath(); c.moveTo(x + R, y + leg * 0.5); c.lineTo(x + R, y + leg); c.stroke();
        c.restore();
        text(c, 'N', x - R, y + leg * 0.76, { align: 'center', size: 22, mono: true, shadow: false, col: '#fff6ee' });
        text(c, 'S', x + R, y + leg * 0.76, { align: 'center', size: 22, mono: true, shadow: false, col: '#fff6ee' });
        return { bottom: y + leg, R };
    }

    /* ═════════ 第 1 步：物理性質（四格） ═════════ */
    const CARDS = [
        { x: 20, y: 40, name: ['顏色、光澤', 'Color & luster'], obs: ['銀灰色，有金屬光澤', 'Silver-gray, metallic shine'], t0: 0.4 },
        { x: 490, y: 40, name: ['長度', 'Length'], obs: ['用尺量得到：長 5 公分', 'Measured with a ruler: 5 cm long'], t0: 3.0 },
        { x: 20, y: 245, name: ['磁性', 'Magnetism'], obs: ['能被磁鐵吸引', 'Attracted by a magnet'], t0: 5.6 },
        { x: 490, y: 245, name: ['導電性', 'Conductivity'], obs: ['接上電池，燈泡會亮', 'In a circuit, the bulb lights up'], t0: 8.2 }
    ];
    const CW = 450, CH = 195;
    function drawStep1(c) {
        const t = S.t;
        CARDS.forEach((cd, i) => {
            const a = smooth((t - cd.t0) / 0.6); if (a <= 0) return;
            const lt = t - cd.t0;                       // 這一格自己的時間
            c.save(); c.globalAlpha *= a; c.translate(0, (1 - a) * 18);
            box(c, cd.x, cd.y, CW, CH, PHY, 1, 0.92);
            const nm = trx(cd.name[0], cd.name[1]);
            text(c, nm, cd.x + 18, cd.y + 28, { size: 24, w: 800, col: PHY });
            const ob = trx(cd.obs[0], cd.obs[1]);
            const osz = fitSize(c, ob, CW - 36, 22, 700);
            text(c, ob, cd.x + 18, cd.y + CH - 24, { size: osz, col: WHITE });
            const cx = cd.x + CW / 2, cy = cd.y + 100;
            c.save(); c.beginPath(); c.rect(cd.x + 4, cd.y + 46, CW - 8, CH - 86); c.clip();
            if (i === 0) card1(c, cx, cy, lt);
            if (i === 1) card2(c, cx, cy, lt);
            if (i === 2) card3(c, cx, cy, lt);
            if (i === 3) card4(c, cd, lt);
            c.restore();
            c.restore();
        });
        banner(c, trx('物理性質：不必讓鐵變成別的物質，就能觀察或測量', 'Physical properties: seen or measured without making a new substance'), 494, PHY, smooth((t - 10.6) / 0.8));
    }
    function card1(c, cx, cy, lt) {
        const pts = nailPts(cx - 140, cy, 0, 280, 0);
        drawNail(c, pts, { w: 16 });
        /* 光澤：一道亮光沿釘身掃過 */
        const ph = ((S.clock * 0.45) % 1.4) / 1.4, gx = cx - 150 + ph * 320;
        c.save(); c.beginPath(); c.rect(cx - 130, cy - 8, 250, 16); c.clip();
        const g = c.createLinearGradient(gx - 30, 0, gx + 30, 0);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g; c.fillRect(gx - 30, cy - 10, 60, 20); c.restore();
        star(c, gx, cy - 14, 12, '#ffffff', 0.5 + 0.5 * Math.sin(S.clock * 6));
    }
    /* 長度：尺從右側滑入、0 刻度對齊釘頭；測量線（兩端小豎線）沿釘身拉到釘尖；讀數 5 cm 跳出、指示線閃動。
     * 比例 1 cm = 64 px；釘頭外緣在 0、釘尖在 5 cm。 */
    function card2(c, cx, cy, lt) {
        const cd = CARDS[1], PXCM = 64;
        const zx = cd.x + 30, tipX = zx + 5 * PXCM;          // 0 刻度、釘尖
        const ny = cd.y + 76;                                 // 釘身中心線
        const w = 12, th = Math.max(6, w * 0.6);              // drawNail 的釘頭厚度（往後長）
        drawNail(c, nailPts(zx + th, ny, 0, tipX - zx - th, 0), { w, head: 26, tip: 20 });
        /* 尺：0～6 cm，公分大刻度＋半公分中刻度＋毫米小刻度 */
        const slide = 1 - smooth((lt - 0.2) / 1.0);
        const ox = slide * 460, rT = cd.y + 92, rB = cd.y + 152;
        c.save(); c.translate(ox, 0);
        const rg = c.createLinearGradient(0, rT, 0, rB); rg.addColorStop(0, '#f3e3b3'); rg.addColorStop(1, '#d9c38a');
        rr(c, zx - 16, rT, 6 * PXCM + 32, rB - rT, 5); c.fillStyle = rg; c.fill();
        c.lineWidth = 1.5; c.strokeStyle = '#8a6f35'; c.stroke();
        c.strokeStyle = '#2b2418'; c.lineCap = 'butt';
        for (let mm = 0; mm <= 60; mm++) {
            const x = zx + mm * PXCM / 10, len = mm % 10 === 0 ? 24 : (mm % 5 === 0 ? 16 : 9);
            c.lineWidth = mm % 10 === 0 ? 2.2 : 1.3;
            c.beginPath(); c.moveTo(x, rT); c.lineTo(x, rT + len); c.stroke();
        }
        for (let k = 0; k <= 6; k++) if (zx + k * PXCM + ox < cd.x + CW - 14) text(c, String(k), zx + k * PXCM, rT + 41, { align: 'center', size: 22, mono: true, w: 800, col: '#2b2418', shadow: false });
        c.restore();
        /* 測量線：沿釘身上方從 0 拉到釘尖 */
        const g = smooth((lt - 1.4) / 1.2);
        if (g > 0) {
            const my = cd.y + 56, ex = lerp(zx, tipX, g);
            c.save(); c.strokeStyle = YEL; c.lineWidth = 3; c.lineCap = 'round';
            c.beginPath(); c.moveTo(zx, my - 8); c.lineTo(zx, my + 8); c.moveTo(ex, my - 8); c.lineTo(ex, my + 8);
            c.moveTo(zx, my); c.lineTo(ex, my); c.stroke(); c.restore();
        }
        /* 讀數：跳出＋指示線閃動（釘尖對到尺上 5 cm） */
        const r = lt - 2.7;
        if (r > 0) {
            const blink = 0.55 + 0.45 * Math.sin(S.clock * 6);
            c.save(); c.globalAlpha *= blink; c.strokeStyle = YEL; c.lineWidth = 3; c.setLineDash([5, 4]);
            c.beginPath(); c.moveTo(tipX, cd.y + 48); c.lineTo(tipX, rT + 28); c.stroke(); c.restore();
            const pop = r < 0.25 ? 0.6 + 0.4 * smooth(r / 0.25) * 1.15 : (r < 0.4 ? lerp(1.06, 1, (r - 0.25) / 0.15) : 1);
            c.save(); c.translate(tipX + 44, cd.y + 70); c.scale(pop, pop);
            rr(c, -36, -18, 72, 36, 8); c.fillStyle = 'rgba(17,38,31,0.92)'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = YEL; c.stroke();
            text(c, '5 cm', 0, 1, { align: 'center', size: 24, mono: true, w: 800, col: YEL, shadow: false });
            c.restore();
        }
    }
    function card3(c, cx, cy, lt) {
        const down = smooth(lt / 1.2) * 6;
        const m = magnet(c, cx, cy - 58 + down, 0.8);
        const lift = smooth((lt - 1.2) / 0.7);
        const ny = lerp(cy + 34, m.bottom + 7, lift);
        drawNail(c, nailPts(cx - 120, ny, 0, 240, 0), { w: 14 });
        if (lift > 0.95) { star(c, cx - m.R, m.bottom + 4, 12, YEL, 0.5 + 0.5 * Math.sin(S.clock * 5)); }
        if (lift < 0.98 && lt > 1.0) {
            c.save(); c.strokeStyle = YEL; c.lineWidth = 3; c.setLineDash([5, 5]);
            c.beginPath(); c.moveTo(cx + 150, ny - 2); c.lineTo(cx + 150, ny - 26); c.stroke(); c.restore();
        }
    }
    function card4(c, cd, lt) {
        const x = cd.x, y = cd.y;
        const L = x + 54, R = x + 396, T = y + 86, B = y + 140;
        const nx0 = x + 150, nx1 = x + 300;
        const drop = smooth(lt / 0.9), nyy = lerp(T - 34, T, drop);
        const on = drop > 0.98 ? smooth((lt - 0.9) / 0.4) : 0;
        /* 導線 */
        c.save(); c.strokeStyle = '#d8a657'; c.lineWidth = 3.5; c.lineJoin = 'round'; c.lineCap = 'round';
        c.beginPath(); c.moveTo(nx0 + 4, T); c.lineTo(L, T); c.lineTo(L, B); c.lineTo(x + 170, B); c.stroke();
        c.beginPath(); c.moveTo(nx1 - 4, T); c.lineTo(R, T); c.lineTo(R, B); c.lineTo(x + 280, B); c.stroke();
        c.restore();
        /* 鱷魚夾接點 */
        c.fillStyle = '#c84b3a'; rr(c, nx0 - 6, T - 7, 14, 14, 3); c.fill(); rr(c, nx1 - 8, T - 7, 14, 14, 3); c.fill();
        /* 電池（水平，左－右＋） */
        const bx0 = x + 170, bx1 = x + 280;
        const bg = c.createLinearGradient(0, B - 16, 0, B + 16); bg.addColorStop(0, '#5d6a72'); bg.addColorStop(0.4, '#c7d0d4'); bg.addColorStop(1, '#4b555a');
        c.fillStyle = bg; rr(c, bx0, B - 15, bx1 - bx0, 30, 5); c.fill();
        c.fillStyle = '#c84b3a'; rr(c, bx1 - 34, B - 15, 34, 30, 5); c.fill();
        c.fillStyle = '#c7d0d4'; c.fillRect(bx1, B - 6, 6, 12);
        text(c, '−', bx0 + 16, B + 1, { align: 'center', size: 24, mono: true, col: '#17332a', shadow: false });
        text(c, '+', bx1 - 17, B + 1, { align: 'center', size: 24, mono: true, col: '#fff6ee', shadow: false });
        /* 燈泡（右側導線上） */
        const lx = R, ly = (T + B) / 2;
        if (on > 0) {
            const gg = c.createRadialGradient(lx, ly, 2, lx, ly, 58);
            gg.addColorStop(0, 'rgba(255,224,102,' + (0.8 * on) + ')'); gg.addColorStop(1, 'rgba(255,224,102,0)');
            c.fillStyle = gg; c.beginPath(); c.arc(lx, ly, 58, 0, TAU); c.fill();
        }
        c.fillStyle = on > 0 ? 'rgba(255,240,170,' + (0.35 + 0.6 * on) + ')' : 'rgba(200,230,245,0.25)';
        c.strokeStyle = 'rgba(220,240,250,0.9)'; c.lineWidth = 2;
        c.beginPath(); c.arc(lx, ly, 17, 0, TAU); c.fill(); c.stroke();
        c.strokeStyle = on > 0 ? '#fff3b0' : '#8d979d'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(lx - 6, ly + 8); c.lineTo(lx - 6, ly - 2); c.lineTo(lx - 2, ly - 7); c.lineTo(lx + 2, ly - 2); c.lineTo(lx + 6, ly - 7); c.lineTo(lx + 6, ly + 8); c.stroke();
        /* 鐵釘：放上去接通電路 */
        drawNail(c, nailPts(nx0 - 6, nyy, 0, nx1 - nx0 + 14, 0), { w: 12, head: 24 });
        /* 電子流：從電池－極出發，經外電路回到＋極 */
        if (on > 0.5) {
            const path = [[bx0, B], [L, B], [L, T], [R, T], [R, B], [bx1 + 6, B]];
            const seg = []; let tot = 0;
            for (let i = 0; i < path.length - 1; i++) { const d = Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]); seg.push(d); tot += d; }
            const n = 16;
            for (let k = 0; k < n; k++) {
                let s = ((S.clock * 45 + k * tot / n) % tot), i = 0;
                while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
                const f = s / seg[i], px = lerp(path[i][0], path[i + 1][0], f), py = lerp(path[i][1], path[i + 1][1], f);
                if (Math.hypot(px - lx, py - ly) < 19) continue;
                c.fillStyle = ELEC; c.beginPath(); c.arc(px, py, 4, 0, TAU); c.fill();
            }
        }
    }

    /* ═════════ 第 2 步：物理變化（彎折、敲扁、磨粉） ═════════ */
    const P2 = [
        { x: 15, name: ['彎折', 'Bend'], t0: 0.3 },
        { x: 330, name: ['敲扁', 'Flatten'], t0: 3.4 },
        { x: 645, name: ['磨成鐵粉', 'Grind to powder'], t0: 6.5 }
    ];
    const PW = 300, PY0 = 40, PH = 345;
    /* 鐵原子小群：每格 8 顆，原本 2 列 × 4 行 */
    function feBlock(cx, cy) { const out = []; for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) out.push({ x: cx + (k - 1.5) * 36, y: cy + (r - 0.5) * 36 }); return out; }
    function drawStep2(c) {
        const t = S.t;
        P2.forEach((p, i) => {
            const a = smooth((t - p.t0 + 0.3) / 0.5); if (a <= 0) return;
            const u = clamp((t - p.t0) / 2.6, 0, 1);                // 這一格的動作進度
            c.save(); c.globalAlpha *= a;
            box(c, p.x, PY0, PW, PH, PHY, 1, 0.92);
            text(c, trx(p.name[0], p.name[1]), p.x + PW / 2, PY0 + 28, { align: 'center', size: 26, w: 800, col: PHY });
            const cx = p.x + PW / 2, cy = 170;
            c.save(); c.beginPath(); c.rect(p.x + 4, PY0 + 50, PW - 8, 200); c.clip();
            if (i === 0) {
                /* 台鉗夾住釘頭這一段，鉗子把後段往下扳 */
                const bend = smooth(u) * 1.25;
                const x0 = p.x + 28, L = 230;
                const pts = nailPts(x0, cy - 20, 0, L, bend, 0.42);
                drawNail(c, pts, { w: 13 });
                c.fillStyle = '#56606a'; rr(c, x0 + 16, cy - 46, 70, 20, 3); c.fill(); rr(c, x0 + 16, cy - 14, 70, 20, 3); c.fill();
                c.fillStyle = '#3f474c'; c.fillRect(x0 + 40, cy - 26, 22, 12);
                const q = curvePt(x0, cy - 20, 0, L, bend, L * 0.8, 0, 0.42);
                c.save(); c.translate(q.x, q.y); c.rotate(q.a);
                c.fillStyle = '#3f474c'; rr(c, -14, -13, 28, 7, 2); c.fill(); rr(c, -14, 6, 28, 7, 2); c.fill();
                c.strokeStyle = '#c84b3a'; c.lineWidth = 9; c.lineCap = 'round';
                c.beginPath(); c.moveTo(-4, -12); c.lineTo(-30, -62); c.moveTo(4, 12); c.lineTo(-14, 70); c.stroke();
                c.restore();
            }
            if (i === 1) {
                anvil(c, cx, cy + 14, 270);
                const hits = clamp(Math.floor(u * 4 + 0.001), 0, 4);
                const w = 13 + (u >= 1 ? 4 : hits) * 3;
                drawNail(c, nailPts(cx - 115, cy + 3 - (w - 13) / 2 * 0, 0, 230 + (w - 13) * 1.2, 0), { w, head: 30 });
                /* 鎚子：每 0.65 秒敲一下 */
                const lt = t - p.t0;
                let up = 1;
                if (lt > 0 && u < 1) { const ph = (lt % 0.65) / 0.65; up = ph < 0.5 ? 1 - smooth(ph / 0.5) : smooth((ph - 0.5) / 0.5); if (ph < 0.12) star(c, cx + 10, cy - 12, 18, YEL, 1 - ph / 0.12); }
                hammer(c, cx + 132, cy - 52, Math.PI + 0.25 - up * 0.85, 120);
            }
            if (i === 2) {
                const L = 240 - 95 * smooth(u);
                const x0 = p.x + 26, ny = cy - 10;
                /* 鐵粉堆在尖端下方 */
                const R = rng(7), n = Math.floor(90 * smooth(u));
                const tipX = x0 + L;
                for (let k = 0; k < n; k++) {
                    const dx = (R() - 0.5) * 70, hh = (1 - Math.abs(dx) / 40) * 26;
                    const px = tipX + 6 + dx, py = cy + 52 - R() * Math.max(2, hh);
                    c.fillStyle = k % 3 ? '#8d979d' : '#c7d0d4'; c.fillRect(px, py, 3, 3);
                }
                c.fillStyle = 'rgba(163,184,176,0.35)'; c.fillRect(p.x + 10, cy + 54, PW - 20, 3);
                drawNail(c, nailPts(x0, ny, 0, L, 0), { w: 13 });
                /* 銼刀在尖端來回 */
                const lt = t - p.t0, mv = u < 1 && lt > 0 ? Math.sin(lt * 9) * 22 : 0;
                c.save(); c.translate(tipX - 40 + mv, ny - 16); c.rotate(-0.08);
                const fg = c.createLinearGradient(0, -10, 0, 10); fg.addColorStop(0, '#c7d0d4'); fg.addColorStop(1, '#6b767c');
                c.fillStyle = fg; rr(c, -10, -9, 110, 14, 3); c.fill();
                c.strokeStyle = 'rgba(60,66,70,0.7)'; c.lineWidth = 1.2;
                for (let k = 0; k < 18; k++) { c.beginPath(); c.moveTo(-6 + k * 6, -9); c.lineTo(-2 + k * 6, 5); c.stroke(); }
                c.fillStyle = '#9a6a3c'; rr(c, 100, -8, 44, 12, 4); c.fill();
                c.restore();
                if (u > 0.4) text(c, trx('鐵粉', 'Iron powder'), tipX + 6, cy + 20, { align: 'center', size: 22, col: GREY });
            }
            c.restore();
            /* 放大看：仍全是 Fe */
            const za = smooth((t - p.t0 - 1.2) / 0.8);
            if (za > 0) {
                const blk = feBlock(cx, 302);
                blk.forEach((b, k) => {
                    let x = b.x, y = b.y;
                    const col = k % 4, row = (k / 4) | 0;
                    if (i === 0) { const q = curvePt(cx - 63, 290, 0, 126, smooth(u) * 0.55, col * 36 + 9, (row - 0.5) * 36, 0.3); x = q.x; y = q.y; }
                    if (i === 1) { const idx = row === 0 ? col * 2 : col * 2 + 1; x = lerp(b.x, cx + (idx - 3.5) * 34, smooth(u)); y = lerp(b.y, 302, smooth(u)); }
                    if (i === 2) { const grp = col, gx = (grp - 1.5) * 18; x = b.x + gx * smooth(u); y = b.y + (grp % 2 ? 8 : -8) * smooth(u); }
                    atom(c, 'Fe', x, y, za, 16);
                });
                text(c, trx('放大看：全是 Fe', 'Zoom in: all Fe'), cx, 362, { align: 'center', size: 22, col: YEL, w: 800 });
            }
            c.restore();
        });
        const ba = smooth((t - 9.8) / 0.8);
        banner(c, trx('形狀、大小改變，組成不變（還是鐵）→ 物理變化', 'Shape and size change, composition stays (still iron) → physical change'), 428, PHY, ba);
        if (ba > 0) { c.save(); c.globalAlpha *= ba; text(c, trx('沒有產生新物質', 'No new substance is formed'), W / 2, 494, { align: 'center', size: 24, col: WHITE }); c.restore(); }
    }

    /* ═════════ 第 3 步：化學性質（生鏽） ═════════ */
    const BEN3 = 470, BX = 215, BWD = 190, BHT = 250;
    const NAIL3 = { x: BX, y: 150, L: 285 };
    const DAYS = 7, D0 = 1.2, D1 = 10.2;
    const dayNow = () => S.step === 3 ? clamp((S.t - D0) / (D1 - D0), 0, 1) * DAYS : (S.step > 3 ? DAYS : 0);
    const RUSTS = (function () {
        const r = rng(19), out = [];
        for (let k = 0; k < 46; k++) {
            /* 多數靠近水面（水與空氣都碰得到），也有在水裡、水面上方 */
            const nearW = r() < 0.6;
            const y = nearW ? 318 + (r() - 0.5) * 70 : 205 + r() * 220;
            out.push({ y, dx: (r() - 0.5) * 10, r: 3 + r() * 5, d0: 0.6 + r() * 3.5 + (nearW ? 0 : 1.2) });
        }
        return out;
    })();
    const FLAKES = (function () {
        const r = rng(23), out = [];
        for (let k = 0; k < 9; k++) out.push({ y: 260 + r() * 120, side: r() < 0.5 ? -1 : 1, d0: 4.2 + r() * 2.6, vx: (r() - 0.5) * 30, rot: r() * 3, s: 5 + r() * 4 });
        return out;
    })();
    const O2S = (function () { const r = rng(31), out = []; for (let k = 0; k < 7; k++) out.push({ x: (k % 2 ? 250 + r() * 80 : 95 + r() * 80), y: 60 + r() * 110, ph: r() * TAU, sp: 0.4 + r() * 0.5, th: r() * TAU }); return out; })();
    function drawRust(c, day, nailX) {
        RUSTS.forEach(p => {
            const g = clamp((day - p.d0) / 2.2, 0, 1); if (g <= 0) return;
            c.fillStyle = 'rgba(181,83,42,' + (0.55 + 0.4 * g) + ')';
            c.beginPath(); c.ellipse(nailX + p.dx * 0.5, p.y, 7.5, p.r * (0.6 + 1.2 * g), 0, 0, TAU); c.fill();
            c.fillStyle = 'rgba(122,52,24,' + 0.6 * g + ')';
            c.beginPath(); c.arc(nailX + p.dx * 0.4, p.y + 1, 1.8 + g * 1.2, 0, TAU); c.fill();
        });
        /* 整根釘身慢慢變暗紅 */
        const all = clamp((day - 2) / 5, 0, 1);
        if (all > 0) { c.fillStyle = 'rgba(160,70,35,' + 0.5 * all + ')'; c.fillRect(nailX - 7, 200, 14, NAIL3.y + NAIL3.L - 30 - 200); }
    }
    function drawFlakes(c, day, surfY, botY) {
        FLAKES.forEach(f => {
            const age = day - f.d0; if (age <= 0) return;
            const fall = clamp(age / 1.6, 0, 1);
            const x = NAIL3.x + f.side * (10 + fall * 18) + f.vx * fall;
            const y = lerp(f.y, botY - 8 - (f.s * 0.3), smooth(fall));
            c.save(); c.translate(x, y); c.rotate(f.rot + fall * 2);
            c.fillStyle = RUST_L; c.strokeStyle = RUST_D; c.lineWidth = 1;
            c.beginPath(); c.moveTo(-f.s, -f.s * 0.4); c.lineTo(f.s * 0.6, -f.s * 0.7); c.lineTo(f.s, f.s * 0.3); c.lineTo(-f.s * 0.3, f.s * 0.6); c.closePath(); c.fill(); c.stroke();
            c.restore();
        });
    }
    function o2(c, x, y, th, a) {
        const d = 9;
        c.save(); c.globalAlpha *= a;
        [-1, 1].forEach(k => {
            const px = x + Math.cos(th) * d * k, py = y + Math.sin(th) * d * k;
            const g = c.createRadialGradient(px - 3, py - 3, 1, px, py, 10);
            g.addColorStop(0, '#ffb3a6'); g.addColorStop(0.5, '#e8432f'); g.addColorStop(1, '#a8261a');
            c.fillStyle = g; c.beginPath(); c.arc(px, py, 10, 0, TAU); c.fill();
        });
        c.restore();
    }
    function drawStep3(c) {
        const t = S.t, day = dayNow(), en = isEn();
        if (window.ChemGlass) ChemGlass.bench(c, BEN3, W, H);
        /* 空氣中的氧氣分子 */
        O2S.forEach(m => {
            const x = m.x + Math.sin(S.clock * m.sp + m.ph) * 14, y = m.y + Math.cos(S.clock * m.sp * 0.8 + m.ph) * 10;
            o2(c, x, y, m.th + S.clock * 0.3, 0.85);
        });
        text(c, trx('空氣中的氧氣', 'Oxygen in air'), 30, 52, { size: 22, col: '#ff9a8a' });
        const nailDraw = (cc) => drawNail(cc, nailPts(NAIL3.x, NAIL3.y, Math.PI / 2, NAIL3.L, 0), { w: 14, head: 34 });
        let gInfo = null;
        if (window.ChemGlass) {
            gInfo = ChemGlass.beaker(c, {
                x: BX, y: BEN3, w: BWD, h: BHT, level: 0.5, col: '120,190,235', colA: 0.3, spout: true,
                inner: (cc, g) => {
                    nailDraw(cc);
                    cc.save(); cc.beginPath(); cc.rect(NAIL3.x - 8, 0, 16, H); cc.clip(); drawRust(cc, day, NAIL3.x); cc.restore();
                    drawFlakes(cc, day, g.surfY, g.bot);
                    /* 水蓋在水中那段釘子上 */
                    cc.fillStyle = 'rgba(120,190,235,0.22)'; cc.fillRect(g.x0, g.surfY, g.w, g.bot - g.surfY + g.ry);
                }
            });
            /* 杯口以上那段釘子 */
            c.save(); c.beginPath(); c.rect(0, 0, W, gInfo.top - gInfo.ry + 1); c.clip(); nailDraw(c); c.restore();
            text(c, trx('水', 'Water'), gInfo.x1 + 14, gInfo.surfY + 40, { size: 24, col: '#8fd0f5' });
            /* 指出水面附近 */
            if (day > 3) {
                const a = smooth((day - 3) / 1);
                c.save(); c.globalAlpha *= a;
                c.strokeStyle = RUST_L; c.lineWidth = 3; c.beginPath(); c.ellipse(NAIL3.x, gInfo.surfY + 4, 28, 46, 0, 0, TAU); c.stroke();
                c.restore();
            }
        }
        /* 右側：時間軸與觀察 */
        const PX = 470, PWD = 475;
        box(c, PX, 40, PWD, 420, CHE, 1, 0.92);
        text(c, trx('鐵釘放在潮濕的空氣中……', 'Leave the nail in damp air…'), PX + 18, 70, { size: 24, w: 800, col: CHE });
        const tx0 = PX + 40, tx1 = PX + PWD - 40, ty = 122;
        c.save(); c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(tx0, ty); c.lineTo(tx1, ty); c.stroke();
        c.strokeStyle = YEL; c.beginPath(); c.moveTo(tx0, ty); c.lineTo(lerp(tx0, tx1, day / DAYS), ty); c.stroke();
        for (let d = 0; d <= DAYS; d++) {
            const x = lerp(tx0, tx1, d / DAYS);
            c.fillStyle = d <= day ? YEL : 'rgba(246,243,234,0.6)'; c.beginPath(); c.arc(x, ty, 5, 0, TAU); c.fill();
        }
        c.restore();
        const mx = lerp(tx0, tx1, day / DAYS);
        c.fillStyle = YEL; c.beginPath(); c.arc(mx, ty, 9, 0, TAU); c.fill();
        text(c, '0', tx0, ty + 26, { align: 'center', mono: true, col: GREY });
        text(c, String(DAYS), tx1, ty + 26, { align: 'center', mono: true, col: GREY });
        const dTxt = en ? 'Day ' + Math.floor(day) : '第 ' + Math.floor(day) + ' 天';
        text(c, dTxt, PX + PWD / 2, ty + 30, { align: 'center', size: 26, w: 800, col: YEL, mono: false });
        const notes = [
            [0.2, trx('需要：氧氣＋水', 'Needs: oxygen + water'), WHITE],
            [2.0, trx('表面長出紅褐色的鐵鏽', 'Reddish-brown rust appears'), RUST_L],
            [4.4, trx('鐵鏽鬆脆，會一片片剝落', 'Rust is brittle and flakes off'), RUST_L],
            [6.3, trx('鐵鏽（鐵的氧化物，含水）：新物質', 'Rust (hydrated iron oxide) is a new substance'), YEL]
        ];
        let ny = 192;
        notes.forEach(([d, s, col]) => {
            const a = smooth((day - d) / 0.6) * (S.step === 3 ? 1 : 1); if (a <= 0) { return; }
            c.save(); c.globalAlpha *= a;
            c.fillStyle = col; c.beginPath(); c.arc(PX + 26, ny, 6, 0, TAU); c.fill();
            const h = para(c, s, PX + 42, ny, PWD - 60, { size: 22, col });
            c.restore();
            ny += Math.max(h, 30) + 10;
        });
        const ba = smooth((t - 11.2) / 0.8);
        if (ba > 0) {
            c.save(); c.globalAlpha *= ba;
            rr(c, PX + 14, 372, PWD - 28, 76, 12); c.fillStyle = 'rgba(244,114,182,0.14)'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = CHE; c.stroke();
            const s1 = trx('化學性質：要發生化學變化才展現', 'Chemical property: shown by reacting');
            const s2 = trx('（鐵容易與氧氣、水反應）', '(iron reacts easily with oxygen and water)');
            text(c, s1, PX + PWD / 2, 396, { align: 'center', size: fitSize(c, s1, PWD - 48, 24, 800), w: 800, col: CHE, shadow: false });
            text(c, s2, PX + PWD / 2, 428, { align: 'center', size: fitSize(c, s2, PWD - 48, 22, 700), col: WHITE, shadow: false });
            c.restore();
        }
    }

    /* ═════════ 第 4 步：微觀對照 ═════════ */
    const LB = { x: 20, w: 450 }, RB = { x: 490, w: 450 }, BY0 = 40, BH4 = 420;
    const ROWS = 3, COLS = 7, SP = 37;
    const RCX = 652, RCY = 290;
    const EVENTS = [{ cols: [0, 1], t0: 1.6 }, { cols: [3, 4], t0: 4.4 }, { cols: [5, 6], t0: 7.2 }];
    const EV_DUR = 2.6;
    const PILE = [{ x: 862, y: 160 }, { x: 862, y: 240 }, { x: 862, y: 320 }];
    function drawStep4(c) {
        const t = S.t, en = isEn();
        /* 左：彎折 */
        box(c, LB.x, BY0, LB.w, BH4, PHY, 1, 0.92);
        text(c, trx('彎折鐵釘（物理變化）', 'Bending (physical change)'), LB.x + LB.w / 2, 68, { align: 'center', size: 24, w: 800, col: PHY });
        const bend = smooth((t - 1.2) / 4) * 0.6;
        text(c, bend < 0.6 ? trx('彎折前', 'Before') : trx('彎折後', 'After'), LB.x + LB.w / 2, 104, { align: 'center', size: 22, col: GREY });
        const SPL = 40, lx0 = LB.x + 225 - (COLS - 1) * SPL / 2 - 30, ly0 = 164;
        for (let r = 0; r < ROWS; r++) for (let k = 0; k < COLS; k++) {
            const q = curvePt(lx0, ly0, 0, (COLS - 1) * SPL + 12, bend, 6 + k * SPL, (r - 1) * SPL, 0.3);
            atom(c, 'Fe', q.x, q.y + 40);
        }
        const la = smooth((t - 5.6) / 0.8);
        if (la > 0) {
            c.save(); c.globalAlpha *= la;
            text(c, trx('Fe 原子：21 個 → 21 個', 'Fe atoms: 21 → 21'), LB.x + LB.w / 2, 372, { align: 'center', size: 24, mono: false, col: YEL });
            twoLines(c, trx('全部仍是 Fe 原子', 'Still all Fe atoms'), trx('只有排列的形狀改變', "only the arrangement's shape changes"), LB.x + LB.w / 2, LB.w - 40);
            c.restore();
        }
        /* 右：生鏽 */
        box(c, RB.x, BY0, RB.w, BH4, CHE, 1, 0.92);
        text(c, trx('鐵生鏽（化學變化）', 'Rusting (chemical change)'), RB.x + RB.w / 2, 68, { align: 'center', size: 24, w: 800, col: CHE });
        text(c, trx('鐵鏽', 'Rust'), 862, 102, { align: 'center', size: 22, col: RUST_L });
        c.save(); c.setLineDash([6, 6]); c.strokeStyle = 'rgba(217,119,63,0.6)'; c.lineWidth = 2; rr(c, 796, 118, 132, 240, 12); c.stroke(); c.restore();
        const gone = new Set(); let feLeft = ROWS * COLS;
        EVENTS.forEach((ev, ei) => {
            const u = (t - ev.t0) / EV_DUR;
            const pos = ev.cols.map(k => ({ x: RCX + (k - (COLS - 1) / 2) * SP, y: RCY - SP }));
            const mid = { x: (pos[0].x + pos[1].x) / 2, y: pos[0].y };
            const Ostart = [{ x: 540 + ei * 70, y: 128 }, { x: 580 + ei * 70, y: 104 }, { x: 620 + ei * 70, y: 132 }];
            const Obond = [{ x: mid.x - 37, y: mid.y - 30 }, { x: mid.x, y: mid.y - 34 }, { x: mid.x + 37, y: mid.y - 30 }];
            if (u <= 0) {
                if (u > -0.6) Ostart.forEach(o => atom(c, 'O', o.x, o.y, smooth((u + 0.6) / 0.6)));
                return;
            }
            ev.cols.forEach(k => gone.add(k));
            /* 0～0.45：O 飛到表面的 Fe 上；0.45～0.6：結合（變鏽色）；0.6～1：整塊剝離、飛到鐵鏽區 */
            const a1 = smooth(u / 0.45), a3 = smooth((u - 0.6) / 0.4);
            const dest = PILE[ei];
            const off = { x: (dest.x - mid.x) * a3, y: (dest.y - (mid.y - 14)) * a3 };
            if (u >= 0.6) feLeft -= 2;
            const bondA = smooth((u - 0.4) / 0.2);
            const grpC = { x: mid.x + off.x, y: mid.y - 14 + off.y };
            if (bondA > 0) {
                const s = 1;
                c.save(); c.globalAlpha *= bondA * 0.75;
                c.fillStyle = 'rgba(181,83,42,0.6)'; c.beginPath(); c.ellipse(grpC.x, grpC.y - 4, 60 * s, 38 * s, 0, 0, TAU); c.fill();
                c.restore();
            }
            const sc = 1;
            const P = (p) => ({ x: grpC.x + (p.x - mid.x) * sc, y: grpC.y + (p.y - (mid.y - 14)) * sc });
            pos.forEach(p => { const q = P(p); atom(c, 'Fe', q.x, q.y, 1, AR * sc); });
            Obond.forEach((o, j) => {
                const q0 = Ostart[j], q1 = P(o);
                const x = lerp(q0.x, q1.x, a1), y = lerp(q0.y, q1.y, a1) - Math.sin(a1 * Math.PI) * 20;
                atom(c, 'O', x, y, 1, AR * (a3 > 0 ? sc : 1));
            });
        });
        for (let r = 0; r < ROWS; r++) for (let k = 0; k < COLS; k++) {
            if (r === 0 && gone.has(k)) continue;
            atom(c, 'Fe', RCX + (k - (COLS - 1) / 2) * SP, RCY + (r - 1) * SP);
        }
        const fa = smooth((t - 1.4) / 0.6);
        if (fa > 0) {
            c.save(); c.globalAlpha *= fa;
            text(c, trx('Fe 原子：21 個 → ' + feLeft + ' 個', 'Fe atoms: 21 → ' + feLeft), RB.x + RB.w / 2, 372, { align: 'center', size: 24, col: YEL });
            c.restore();
        }
        const ra = smooth((t - 10.2) / 0.8);
        if (ra > 0) {
            c.save(); c.globalAlpha *= ra;
            twoLines(c, trx('Fe 與 O 結合成鐵鏽', 'Fe joins with O to form rust'), trx('組成改變，產生新物質', 'new composition, new substance'), RB.x + RB.w / 2, RB.w - 40);
            c.restore();
        }
        /* 圖例 */
        const ga = 1;
        atom(c, 'Fe', 200, 498, ga); text(c, trx('鐵原子', 'iron atom'), 224, 498, { size: 22, col: WHITE });
        atom(c, 'O', 430, 498, ga); text(c, trx('氧原子（生鏽還需要水）', 'oxygen atom (rusting also needs water)'), 454, 498, { size: 22, col: WHITE });
    }

    /* ═════════ 第 5 步：歸類 ═════════ */
    const ITEMS = [
        { name: ['顏色', 'Color'], kind: 'p', tag: 'prop', icon: 'color' },
        { name: ['可燃性', 'Flammability'], kind: 'c', tag: 'prop', icon: 'fire' },
        { name: ['熔點', 'Melting point'], kind: 'p', tag: 'prop', icon: 'thermo' },
        { name: ['酸鹼性', 'Acidity/basicity'], kind: 'c', tag: 'prop', icon: 'litmus' },
        { name: ['鐵釘彎折', 'Bending a nail'], kind: 'p', tag: 'chg', icon: 'bend' },
        { name: ['鐵生鏽', 'Iron rusting'], kind: 'c', tag: 'chg', icon: 'rust' }
    ];
    const CHIP_W = 270, CHIP_H = 74, SLOT_Y = [170, 258, 346];
    const IT0 = 1.4, IT_GAP = 1.5;
    function icon(c, kind, x, y) {
        c.save();
        if (kind === 'color') {
            [['#e8432f', -10, -6], ['#ffe066', 8, -8], ['#4dd2ff', -4, 9], ['#9aa4aa', 12, 8]].forEach(([col, dx, dy]) => { c.fillStyle = col; c.beginPath(); c.arc(x + dx, y + dy, 8, 0, TAU); c.fill(); });
        } else if (kind === 'thermo') {
            c.strokeStyle = WHITE; c.lineWidth = 2; rr(c, x - 5, y - 22, 10, 34, 5); c.stroke();
            c.fillStyle = '#ff4d4d'; c.fillRect(x - 2, y - 8, 4, 20); c.beginPath(); c.arc(x, y + 15, 7, 0, TAU); c.fill();
            c.fillStyle = '#bfe6ff'; c.fillRect(x + 9, y + 8, 12, 9);
        } else if (kind === 'bend') {
            drawNail(c, nailPts(x - 22, y - 8, 0, 48, 1.4, 0.4), { w: 6, head: 14, tip: 8 });
        } else if (kind === 'fire') {
            if (window.ChemGlass) ChemGlass.flame(c, x, y + 16, 38, S.clock, { w: 1.1 });
        } else if (kind === 'litmus') {
            c.fillStyle = '#e8432f'; c.fillRect(x - 14, y - 20, 11, 40);
            c.fillStyle = '#3b82c4'; c.fillRect(x + 3, y - 20, 11, 40);
        } else if (kind === 'rust') {
            drawNail(c, nailPts(x - 24, y, 0, 50, 0), { w: 8, head: 16, tip: 9 });
            c.fillStyle = RUST; [[-8, -1], [4, 2], [14, -1]].forEach(([dx, dy]) => { c.beginPath(); c.arc(x + dx, y + dy, 4, 0, TAU); c.fill(); });
        }
        c.restore();
    }
    function chip(c, it, x, y, a) {
        const col = it.kind === 'p' ? PHY : CHE;
        c.save(); c.globalAlpha *= a;
        rr(c, x, y, CHIP_W, CHIP_H, 12); c.fillStyle = 'rgba(23,51,42,0.97)'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = col; c.stroke();
        icon(c, it.icon, x + 34, y + CHIP_H / 2);
        const nm = trx(it.name[0], it.name[1]);
        const sz = fitSize(c, nm, CHIP_W - 84, 26, 800);
        text(c, nm, x + 68, y + 24, { size: sz, w: 800, col: WHITE, shadow: false });
        const tg = it.tag === 'prop' ? trx('性質', 'property') : trx('變化', 'change');
        text(c, tg, x + 68, y + 54, { size: 22, w: 700, col: it.tag === 'prop' ? YEL : '#33cc99', shadow: false });
        c.restore();
    }
    function drawStep5(c) {
        const t = S.t, en = isEn();
        const cols = [{ x: 20, col: PHY, h1: ['物理性質／物理變化', 'Physical property / change'], h2: ['組成不變、不產生新物質', 'Same composition, no new substance'] },
                      { x: 490, col: CHE, h1: ['化學性質／化學變化', 'Chemical property / change'], h2: ['組成改變、產生新物質', 'Composition changes, new substance'] }];
        cols.forEach((cl, i) => {
            const a = smooth((t - i * 0.3) / 0.6);
            c.save(); c.globalAlpha *= a;
            box(c, cl.x, 40, 450, 400, cl.col, 1, 0.92);
            const s1 = trx(cl.h1[0], cl.h1[1]), s2 = trx(cl.h2[0], cl.h2[1]);
            text(c, s1, cl.x + 225, 76, { align: 'center', size: fitSize(c, s1, 420, 28, 800), w: 800, col: cl.col });
            text(c, s2, cl.x + 225, 122, { align: 'center', size: fitSize(c, s2, 420, 24, 700), col: YEL });
            c.restore();
        });
        /* 逐項：先在中間出現，再飛進該欄 */
        const cnt = { p: 0, c: 0 };
        ITEMS.forEach((it, k) => {
            const t0 = IT0 + k * IT_GAP, u = t - t0;
            const slot = cnt[it.kind]++;
            if (u <= 0) return;
            const tx = it.kind === 'p' ? 20 + 225 - CHIP_W / 2 : 490 + 225 - CHIP_W / 2, ty = SLOT_Y[slot];
            const sx = W / 2 - CHIP_W / 2, sy = 452;
            const f = smooth((u - 0.5) / 0.7);
            const x = lerp(sx, tx, f), y = lerp(sy, ty, f) - Math.sin(f * Math.PI) * 40;
            chip(c, it, x, y, smooth(u / 0.35));
        });
        const ba = smooth((t - (IT0 + ITEMS.length * IT_GAP + 0.6)) / 0.8);
        if (ba > 0) {
            c.save(); c.globalAlpha *= ba;
            const s = trx('「性質」是物質本身的特性；「變化」是發生的過程', '"Property" = what a substance is like; "change" = a process that happens');
            text(c, s, W / 2, 494, { align: 'center', size: fitSize(c, s, 900, 26, 800), w: 800, col: WHITE });
            c.restore();
        }
    }

    /* ───────── 播放控制 ───────── */
    function playStep(n) {
        n = clamp(n | 0, 1, 5);
        S.step = n; S.t = 0; S.playing = true; S.doneStep = n - 1;
        updateButtons(); setText();
    }
    function update(dt) {
        S.clock += dt;
        if (S.playing) {
            S.t += dt;
            if (S.t >= DUR[S.step - 1]) { S.t = DUR[S.step - 1]; S.playing = false; S.doneStep = S.step; updateButtons(); }
        }
    }

    /* ───────── 頁面介面：步驟鈕、結果框 ───────── */
    const STEP_LBL = [['① 物理性質', '1 Physical'], ['② 物理變化', '2 Phys. change'], ['③ 生鏽', '3 Rusting'], ['④ 微觀對照', '4 Zoom in'], ['⑤ 歸類', '5 Sort']];
    const TXT = [
        ["🔩 <strong class='hl-blue'>物理性質：</strong>鐵釘銀灰色、有金屬光澤，用尺可以量出長度（5 公分），能被磁鐵吸引、會導電。這些都<span class='hl-green'>不需要發生化學變化</span>，用感官或儀器就能直接測知。",
         "🔩 <strong class='hl-blue'>Physical properties:</strong> the nail is silver-gray and shiny, its length can be measured with a ruler (5 cm), it is attracted by a magnet and conducts electricity. All can be observed or measured directly <span class='hl-green'>without a chemical change</span>."],
        ["🔨 <strong class='hl-blue'>物理變化：</strong>把鐵釘彎折、敲扁、磨成鐵粉，只改變形狀與大小，<span class='hl-blue'>組成不變、沒有產生新物質</span>，仍然是鐵。",
         "🔨 <strong class='hl-blue'>Physical change:</strong> bending, flattening or grinding the nail only changes its shape and size; <span class='hl-blue'>the composition stays the same and no new substance forms</span> — it is still iron."],
        ["💧 <strong class='hl-pink'>化學性質：</strong>鐵在潮濕的空氣中容易與氧氣、水反應而生鏽。這種性質必須在<span class='hl-pink'>發生化學變化的過程中</span>才展現。鐵鏽紅褐色、鬆脆、易剝落，是和鐵不同的新物質。",
         "💧 <strong class='hl-pink'>Chemical property:</strong> in damp air, iron reacts easily with oxygen and water and rusts. This property shows only <span class='hl-pink'>while a chemical change happens</span>. Rust is reddish-brown, brittle and flakes off — a new substance, not iron."],
        ["🔬 <strong class='hl-yellow'>放大看：</strong>彎折時全部仍是鐵原子，只是排列的形狀改變（<span class='hl-blue'>物理變化</span>）；生鏽時鐵與氧結合成鐵鏽，<span class='hl-pink'>組成改變，產生新物質</span>（化學變化）。",
         "🔬 <strong class='hl-yellow'>Zoom in:</strong> when bent, the nail is still all iron atoms in a new shape (<span class='hl-blue'>physical change</span>); when rusting, iron joins with oxygen to form rust — <span class='hl-pink'>the composition changes and a new substance forms</span> (chemical change)."],
        ["✅ <strong class='hl-yellow'>判斷口訣：</strong><span class='hl-blue'>組成不變、不產生新物質 → 物理</span>（顏色、熔點、彎折）；<span class='hl-pink'>組成改變、產生新物質 → 化學</span>（可燃性、酸鹼性、生鏽）。「性質」是物質本身的特性，「變化」是發生的過程。",
         "✅ <strong class='hl-yellow'>Rule of thumb:</strong> <span class='hl-blue'>same composition, no new substance → physical</span> (color, melting point, bending); <span class='hl-pink'>composition changes, new substance → chemical</span> (flammability, acidity/basicity, rusting). A \"property\" is what a substance is like; a \"change\" is a process."]
    ];
    let btns = [];
    function buildButtons() {
        const cv = document.getElementById('propCanvas'); if (!cv || document.getElementById('c1pSteps')) return;
        const st = document.createElement('style');
        st.textContent = '#c1pSteps{display:flex;width:100%;box-sizing:border-box;gap:8px;justify-content:center;flex-wrap:wrap;max-width:960px;margin:12px auto 0}' +
            '#c1pSteps .c1p-step{flex:1 1 0;min-width:0;min-height:44px;font-size:18px;font-weight:700;line-height:1.2;padding:4px 8px;margin:0;white-space:nowrap;border-radius:10px;cursor:pointer;' +
            'background:rgba(246,243,234,0.06);color:#f6f3ea;border:2px solid rgba(246,243,234,0.28);font-family:inherit;touch-action:manipulation}' +
            '#c1pSteps .c1p-step.done{border-color:rgba(51,204,153,0.75);color:#9ff0cf}' +
            '#c1pSteps .c1p-step.on{border-color:#ffe066;background:rgba(255,224,102,0.18);color:#ffe066}' +
            '#propCanvas{display:block;width:100%;max-width:960px;height:auto;margin:10px auto 0}';
        document.head.appendChild(st);
        const row = document.createElement('div'); row.id = 'c1pSteps';
        STEP_LBL.forEach((l, i) => {
            const b = document.createElement('button'); b.type = 'button'; b.className = 'c1p-step';
            b.setAttribute('data-zh', l[0]); b.setAttribute('data-en', l[1]); b.innerHTML = trx(l[0], l[1]);
            b.addEventListener('click', () => playStep(i + 1));
            row.appendChild(b); btns.push(b);
        });
        cv.parentNode.insertBefore(row, cv);
        updateButtons();
    }
    function updateButtons() {
        btns.forEach((b, i) => {
            const n = i + 1;
            b.classList.toggle('on', n === S.step);
            b.classList.toggle('done', n < S.step || (n === S.step && !S.playing));
        });
    }
    function setText() {
        const el = document.getElementById('propText'); if (!el) return;
        const p = TXT[S.step - 1];
        el.innerHTML = trx(p[0], p[1]);
        S.lang = trx('zh', 'en');
    }

    /* 進入第 2 分頁就從第 1 步播 */
    const origTab = window.switchTab;
    if (typeof origTab === 'function') {
        window.switchTab = function (id) {
            const r = origTab.apply(this, arguments);
            if (id === 'tab2') playStep(1);
            return r;
        };
    }

    window.renderPropCanvas = function () {
        const cv = document.getElementById('propCanvas'); if (!cv) return;
        if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
        const now = performance.now();
        let dt = S.last ? (now - S.last) / 1000 : 0; S.last = now;
        if (document.hidden) return;
        if (dt > 0.25 || dt < 0) dt = 0; else dt = Math.min(dt, 1 / 30);   // 離開分頁／切回來不跳格
        if (S.lang !== trx('zh', 'en')) setText();
        update(dt);
        const c = cv.getContext('2d');
        c.clearRect(0, 0, W, H);
        const bg = c.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, '#17332a'); bg.addColorStop(1, '#11261f');
        c.fillStyle = bg; c.fillRect(0, 0, W, H);
        c.save();
        [drawStep1, drawStep2, drawStep3, drawStep4, drawStep5][S.step - 1](c);
        c.restore();
        if (window.AnimBar) AnimBar.draw(c, W, STARTS, TOTAL, STARTS[S.step - 1] + S.t);
    };

    window.c1PropsPlay = playStep;
    window.C1Props = { W, H, DUR, S, play: playStep, isDone: n => S.step === n && !S.playing && S.doneStep === n };

    buildButtons();
    setText();
    if (typeof activeTabId !== 'undefined' && activeTabId === 'tab2') playStep(1);
})();
