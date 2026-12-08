/* conc1_states_1208_v1.js
 * concerntration_1.html 第 1 分頁「物質與三態」畫布 #stateCanvas（960×540）。
 * 重新定義全域 renderStateCanvas()（頁面唯一主迴圈 mainLoop 在 tab1 每格呼叫）與 switchState(state)；
 * 本檔不開自己的 requestAnimationFrame。老師 2026-12-08 授權重做。
 * 主題：水的三態變化是「物理變化」——H₂O 分子本身不變，只有排列與運動改變。
 *   ① 固態：燒杯裡的冰，H₂O 排成六角形（蜂巢）空心晶格，虛線＝分子間的吸引（氫鍵），原位振動。
 *   ② 熔化：酒精燈加熱，晶格從外圍一顆顆鬆開、分子靠近填補空隙，液面比原本冰面低一點。
 *   ③ 液態：分子緊密但不規則、互相滑動；液面水平、形狀隨容器。
 *   ④ 氣化：蓋上活塞；液面分子脫離（蒸發）、液體內部冒出氣泡（沸騰），氣泡裡也是 H₂O。
 *   ⑤ 氣態：分子距離遠、速度各不相同、充滿容器；推下活塞＝可壓縮，分子仍是完整 H₂O。
 * 學生模式：switchState('solid'|'liquid'|'gas') 播第 1／3／5 步；步驟鈕播指定步驟，播完停住（分子仍在熱運動）。
 * 老師講解劇本用 window.c1StatesPlay(n) 與 C1States.isDone(n)。
 * 座標一律是畫布自己的座標（960×540），不量 DOM。
 */
(function () {
    'use strict';
    const W = 960, H = 540;
    const DUR = [7, 10, 8, 12, 9];
    const STARTS = []; let TOTAL = 0; DUR.forEach(d => { STARTS.push(TOTAL); TOTAL += d; });
    const FONT = '"Noto Sans TC", "Microsoft JhengHei", sans-serif';
    const TAU = Math.PI * 2;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
    const lerp = (a, b, t) => a + (b - a) * t;
    const trx = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);
    const isEn = () => trx('zh', 'en') === 'en';
    function rng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

    /* ───────── 幾何 ───────── */
    const BK = { x: 290, y: 420, w: 340, h: 300 };
    const RY = BK.w * 0.13, BOT = BK.y - RY, TOP = BOT - BK.h;
    const R = 13;                                    // 分子碰撞半徑
    const XL = BK.x - BK.w / 2 + 6, XR = BK.x + BK.w / 2 - 6, FLOOR = BOT + 4;
    const RO = 9.5, RH = 5.8, LOH = 12.5, HALF = 104.5 / 2 * Math.PI / 180;
    const A = 31;                                    // 冰：相鄰分子（氧）距離
    const ICE_H = 100;
    const DLIQ = 33.5;                                 // 液態：分子互斥距離
    const BENCH = 528;
    const P_REST = TOP + 46, P_DOWN = TOP + 126;     // 活塞（底面中心 y）
    const GAP_X = BK.x + BK.w / 2 + 16;              // 燒杯右側標籤起點
    const PANEL = { x: 640, y: 40, w: 308 };

    /* ───────── 冰的蜂巢晶格 ───────── */
    const SITES = (function () {
        const pts = [], s3 = Math.sqrt(3);
        const ox = XL + R, oy = FLOOR - R;
        for (let j = 0; j < 8; j++) for (let i = -6; i < 12; i++) {
            const lx = ox + i * s3 * A + j * s3 * A / 2, ly = oy - j * 1.5 * A;
            [[lx, ly], [lx, ly - A]].forEach(p => {
                if (p[0] >= XL + R - 1 && p[0] <= XR - R + 1 && p[1] <= FLOOR - R + 0.5 && p[1] >= FLOOR - R - ICE_H) pts.push({ x: p[0], y: p[1] });
            });
        }
        let list = pts;
        for (let k = 0; k < 1; k++) {          // 去掉孤立（沒有鄰居）的分子
            list = list.filter(p => list.filter(q => q !== p && Math.abs(Math.hypot(q.x - p.x, q.y - p.y) - A) < 1).length >= 1);
        }
        let mn = 1e9, mx = -1e9; list.forEach(p => { mn = Math.min(mn, p.x); mx = Math.max(mx, p.x); });
        const sh = (XL + XR) / 2 - (mn + mx) / 2;
        list.forEach(p => { p.x += sh; });
        list.forEach((p, i) => { p.i = i; p.nb = list.filter(q => q !== p && Math.abs(Math.hypot(q.x - p.x, q.y - p.y) - A) < 1); });
        return list;
    })();
    const N = SITES.length;
    const ICE_TOP = Math.min.apply(null, SITES.map(p => p.y)) - R;
    const ICE_MINX = Math.min.apply(null, SITES.map(p => p.x)), ICE_MAXX = Math.max.apply(null, SITES.map(p => p.x));
    /* 每個分子的兩個 H 指向兩個鄰居（二維示意） */
    (function () {
        const r = rng(7);
        SITES.forEach(p => {
            const nb = p.nb.slice();
            while (nb.length > 2) nb.splice(Math.floor(r() * nb.length), 1);
            let ux = 0, uy = 0;
            nb.forEach(q => { const d = Math.hypot(q.x - p.x, q.y - p.y); ux += (q.x - p.x) / d; uy += (q.y - p.y) / d; });
            p.th = Math.atan2(uy, ux);
        });
    })();
    /* 冰的熔化順序：外圍（上面、兩側）先鬆開 */
    (function () {
        const r = rng(11);
        const o = SITES.map(p => ({ p, v: Math.min(p.x - ICE_MINX, ICE_MAXX - p.x, p.y - (ICE_TOP + R)) + r() * 14 }));
        o.sort((a, b) => a.v - b.v);
        o.forEach((e, k) => { e.p.meltT = 1.3 + 6.6 * k / Math.max(1, N - 1); });
    })();
    /* 冰晶裡的一個六角形空隙（標「空隙」用） */
    const VOID = (function () {
        const c = [];
        SITES.forEach(p => {
            for (let k = 0; k < 12; k++) {
                const a = k * Math.PI / 6, x = p.x + Math.cos(a) * A, y = p.y + Math.sin(a) * A;
                const n = SITES.filter(q => Math.abs(Math.hypot(q.x - x, q.y - y) - A) < 1.5).length;
                const tooClose = SITES.some(q => Math.hypot(q.x - x, q.y - y) < A * 0.6);
                if (n === 6 && !tooClose) c.push({ x, y });
            }
        });
        c.sort((a, b) => (b.x - a.x) + (a.y - b.y) * 0.3);
        return c[0] || { x: XR - 60, y: FLOOR - 60 };
    })();

    /* ───────── 分子 ───────── */
    const M = SITES.map(p => ({ x: p.x, y: p.y, vx: 0, vy: 0, th: p.th, om: 0, st: 'ice', site: p, br: 0, ph: p.i * 1.7 }));

    /* ───────── 狀態 ───────── */
    const S = {
        step: 1, t: 0, playing: false, doneStep: 0, clock: 0, last: 0,
        surf: FLOOR, dep: 0, depT: [], depMode: [], langRefresh: false, liqSurf0: FLOOR
    };

    /* ───────── 液體／氣體物理 ───────── */
    let RND = Math.random;
    function liquidStep(dt, t, noise, pist) {
        const sub = 3, h = dt / sub, K = 3200, G = 520;
        for (let s = 0; s < sub; s++) {
            for (let i = 0; i < N; i++) {
                const m = M[i]; if (m.st !== 'liq') continue;
                let ax = 70 * Math.sin(m.y * 0.05 + t * 0.9 + (m.y > FLOOR - 60 ? 1.7 : 0)) * noise + (RND() - 0.5) * 900 * noise;
                let ay = G + (RND() - 0.5) * 500 * noise;
                if (m.y < S.surf + R * 0.5) ay += 2600 * Math.min(1, (S.surf + R * 0.5 - m.y) / 6);
                for (let j = 0; j < N; j++) {
                    if (j === i) continue;
                    const o = M[j]; if (o.st === 'gas') continue;
                    const rr = o.st === 'bub' ? o.br + R : DLIQ;
                    const dx = m.x - o.x, dy = m.y - o.y, d2 = dx * dx + dy * dy;
                    if (d2 < rr * rr && d2 > 1e-6) { const d = Math.sqrt(d2), f = Math.min(K * (rr - d), 9000) / d; ax += dx * f; ay += dy * f; }
                }
                m.vx += ax * h; m.vy += ay * h;
                const damp = Math.exp(-6 * h); m.vx *= damp; m.vy *= damp;
                const sp = Math.hypot(m.vx, m.vy); if (sp > 260) { m.vx *= 260 / sp; m.vy *= 260 / sp; }
                m.x += m.vx * h; m.y += m.vy * h;
                if (m.x < XL + R) { m.x = XL + R; m.vx = Math.abs(m.vx) * 0.3; }
                if (m.x > XR - R) { m.x = XR - R; m.vx = -Math.abs(m.vx) * 0.3; }
                if (m.y > FLOOR - R) { m.y = FLOOR - R; m.vy = -Math.abs(m.vy) * 0.2; }
                if (pist != null && m.y < pist + R + 4) { m.y = pist + R + 4; m.vy = Math.abs(m.vy); }
            }
        }
        for (const m of M) if (m.st === 'liq') { m.om += (RND() - 0.5) * 6 * dt; m.om *= Math.exp(-1.5 * dt); m.th += m.om * dt; }
    }
    function gasStep(dt, pist, pv, liqTop) {
        for (const m of M) {
            if (m.st === 'bub') {
                m.br = Math.min(21, m.br + 40 * dt);
                m.y -= 115 * dt; m.x += Math.sin(S.clock * 5 + m.ph) * 12 * dt; m.th += 2 * dt;
                m.x = clamp(m.x, XL + m.br, XR - m.br);
                if (m.y - m.br <= S.surf + 2) { m.st = 'gas'; launchGas(m, true); }
                continue;
            }
            if (m.st !== 'gas') continue;
            m.x += m.vx * dt; m.y += m.vy * dt; m.th += m.om * dt;
            if (m.x < XL + R) { m.x = XL + R; m.vx = Math.abs(m.vx); }
            if (m.x > XR - R) { m.x = XR - R; m.vx = -Math.abs(m.vx); }
            const floor = liqTop != null ? liqTop - R : FLOOR - R;
            if (m.y > floor && m.vy > 0) { m.y = floor; m.vy = -Math.abs(m.vy); }
            if (pist != null && m.y < pist + R + 4) { m.y = pist + R + 4; m.vy = Math.abs(m.vy) + Math.max(0, pv); }
        }
    }
    function launchGas(m, up) {
        const sp = 150 + Math.random() * 230, a = up ? -Math.PI / 2 + (Math.random() - 0.5) * 1.3 : Math.random() * TAU;
        m.vx = Math.cos(a) * sp; m.vy = Math.sin(a) * sp; m.om = (Math.random() - 0.5) * 7; m.br = 0;
    }

    /* 液態的標準樣子（第 3、4 步直接跳入時用）：從冰的位置放開後讓它自己沉降 */
    const LIQ0 = (function () {
        RND = rng(5); S.surf = -1e4;
        M.forEach(m => { m.st = 'liq'; m.x = m.site.x + (RND() - 0.5) * 4; m.y = m.site.y; m.vx = m.vy = 0; });
        for (let k = 0; k < 420; k++) liquidStep(1 / 60, k / 60, k < 300 ? 0.6 : 0.15, null);
        RND = Math.random;
        const snap = M.map(m => ({ x: m.x, y: m.y, th: m.th }));
        return snap;
    })();
    function liqTopOf(list) {
        const ys = list.filter(m => m.st === 'liq').map(m => m.y).sort((a, b) => a - b);
        if (!ys.length) return null;
        const k = Math.min(4, ys.length); let s = 0; for (let i = 0; i < k; i++) s += ys[i];
        return s / k - R * 0.9;
    }
    S.liqSurf0 = liqTopOf(M);
    const A_ICE = (FLOOR - ICE_TOP) / N, A_LIQ = (FLOOR - S.liqSurf0) / N;   // 每個分子佔的「高度」（同寬燒杯）
    function surfTarget() {
        let ni = 0, nl = 0; for (const m of M) { if (m.st === 'ice') ni++; else if (m.st === 'liq' || m.st === 'bub') nl++; }
        return (ni + nl) ? FLOOR - ni * A_ICE - nl * A_LIQ : null;
    }

    function setIce() { M.forEach(m => { m.st = 'ice'; m.x = m.site.x; m.y = m.site.y; m.th = m.site.th; m.vx = m.vy = m.om = 0; m.br = 0; }); S.surf = ICE_TOP; }
    function setLiq() { M.forEach((m, i) => { m.st = 'liq'; m.x = LIQ0[i].x; m.y = LIQ0[i].y; m.th = LIQ0[i].th; m.vx = m.vy = m.om = 0; m.br = 0; }); S.surf = S.liqSurf0; }
    function setGas() {
        const r = rng(23);
        M.forEach(m => { m.st = 'gas'; m.x = lerp(XL + R, XR - R, r()); m.y = lerp(P_REST + R + 6, FLOOR - R, r()); m.th = r() * TAU; launchGas(m, false); });
        S.surf = FLOOR;
    }
    function buildDepartures() {
        S.depT = []; S.depMode = []; S.dep = 0;
        for (let k = 0; k < N; k++) {
            const f = k / Math.max(1, N - 1), t = 1.6 + 8.6 * Math.pow(f, 0.7);
            S.depT.push(t);
            S.depMode.push(t < 4.6 || t > 9.4 ? 'surf' : (k % 5 === 1 ? 'surf' : 'bub'));
        }
    }
    function depart(mode) {
        const liq = M.filter(m => m.st === 'liq'); if (!liq.length) return;
        if (mode === 'bub') {
            const cand = liq.filter(m => m.x > XL + 40 && m.x < XR - 40 && m.y > S.surf + 50);
            if (cand.length) { cand.sort((a, b) => b.y - a.y); const m = cand[Math.floor(Math.random() * Math.min(5, cand.length))]; m.st = 'bub'; m.br = 6; m.vx = m.vy = 0; return; }
        }
        liq.sort((a, b) => a.y - b.y);
        const m = liq[Math.floor(Math.random() * Math.min(2, liq.length))];
        m.st = 'gas'; launchGas(m, true);
    }

    /* ───────── 播放控制 ───────── */
    const PHASE_START = ['ice', 'ice', 'liq', 'liq', 'gas'];
    function playStep(n) {
        n = clamp(n | 0, 1, 5);
        const cont = !S.playing && S.doneStep === n - 1 && S.step === n - 1;
        if (!cont) {
            if (PHASE_START[n - 1] === 'ice') setIce();
            else if (PHASE_START[n - 1] === 'liq') setLiq();
            else setGas();
        } else {
            M.forEach(m => { if (m.st === 'bub') { m.st = 'gas'; launchGas(m, true); } });
            if (n === 3) M.forEach(m => { if (m.st === 'ice') m.st = 'liq'; });
            if (n === 5) M.forEach(m => { if (m.st === 'liq') { m.st = 'gas'; launchGas(m, true); } });
        }
        if (n === 4) buildDepartures();
        S.step = n; S.t = 0; S.playing = true; S.doneStep = n - 1;
        updateButtons(); setText();
    }
    function pistonY() {
        if (S.step < 4) return null;
        if (S.step === 4) return lerp(TOP - 140, P_REST, smooth(S.t / 1.3));
        return lerp(P_REST, P_DOWN, smooth((S.t - 2.2) / 3.2));
    }
    function heat() { return S.step === 1 ? 0 : S.step === 2 ? smooth(S.t / 0.8) : 1; }

    function update(dt) {
        S.clock += dt;
        if (S.playing) {
            S.t += dt;
            if (S.t >= DUR[S.step - 1]) { S.t = DUR[S.step - 1]; S.playing = false; S.doneStep = S.step; updateButtons(); }
        }
        const st = S.step, t = S.t;
        if (st === 2) for (const m of M) if (m.st === 'ice' && t >= m.site.meltT) { m.st = 'liq'; m.vx = (Math.random() - 0.5) * 30; m.vy = -10; }
        if (st === 4) while (S.dep < S.depT.length && t >= S.depT[S.dep]) { depart(S.depMode[S.dep]); S.dep++; }
        if (st === 4 && !S.playing) M.forEach(m => { if (m.st === 'liq') { m.st = 'gas'; launchGas(m, true); } });
        /* 冰：原位振動 */
        const amp = st === 2 ? 1.6 + 2.6 * smooth(t / 2) : 1.6;
        for (const m of M) if (m.st === 'ice') {
            m.x = m.site.x + amp * Math.sin(S.clock * 23 + m.ph);
            m.y = m.site.y + amp * Math.cos(S.clock * 19 + m.ph * 1.3);
            m.th = m.site.th + 0.06 * Math.sin(S.clock * 17 + m.ph);
        }
        const p = pistonY();
        const pv = S._lastP != null && p != null && dt > 0 ? (p - S._lastP) / dt : 0; S._lastP = p;
        liquidStep(dt, S.clock, st >= 4 ? 1.25 : 1, p);
        const lt = surfTarget();
        if (lt == null) S.surf = FLOOR; else S.surf += (lt - S.surf) * Math.min(1, dt * 2.5);
        gasStep(dt, p, pv, M.some(m => m.st === 'liq') ? S.surf : null);
    }

    /* ───────── 繪圖小工具 ───────── */
    function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function text(c, s, x, y, o) {
        o = o || {};
        c.font = (o.w || 700) + ' ' + (o.size || 22) + 'px ' + FONT;
        c.textAlign = o.align || 'left'; c.textBaseline = o.base || 'middle';
        if (o.shadow !== false) { c.lineWidth = 4; c.strokeStyle = 'rgba(17,38,31,0.85)'; c.lineJoin = 'round'; c.strokeText(s, x, y); }
        c.fillStyle = o.col || '#f6f3ea'; c.fillText(s, x, y);
    }
    function wrapLines(c, s, maxW) {
        const out = []; let line = '';
        const toks = s.match(/[A-Za-z0-9₀-₉'’().,:;\-–]+\s*|\s+|./gu) || [];
        for (const tk of toks) {
            const test = line + tk;
            if (c.measureText(test.trimEnd()).width > maxW && line.trim()) { out.push(line.trimEnd()); line = tk.trimStart(); }
            else line = test;
        }
        if (line.trim()) out.push(line.trimEnd());
        return out;
    }
    function arrow(c, x0, y0, x1, y1, col, lw, hd) {
        const a = Math.atan2(y1 - y0, x1 - x0);
        c.strokeStyle = col; c.fillStyle = col; c.lineWidth = lw; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - Math.cos(a) * hd * 0.6, y1 - Math.sin(a) * hd * 0.6); c.stroke();
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - Math.cos(a - 0.45) * hd, y1 - Math.sin(a - 0.45) * hd); c.lineTo(x1 - Math.cos(a + 0.45) * hd, y1 - Math.sin(a + 0.45) * hd); c.closePath(); c.fill();
    }
    /* H₂O：O 大紅球、兩個 H 小白球，H–O–H 約 104.5° */
    function drawMol(c, x, y, th, s, a) {
        s = s || 1; a = a == null ? 1 : a;
        c.save(); c.globalAlpha *= a;
        for (const k of [-1, 1]) {
            const hx = x + Math.cos(th + k * HALF) * LOH * s, hy = y + Math.sin(th + k * HALF) * LOH * s;
            const g = c.createRadialGradient(hx - RH * s * 0.35, hy - RH * s * 0.35, 0.5, hx, hy, RH * s);
            g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#cfd8dc');
            c.fillStyle = g; c.beginPath(); c.arc(hx, hy, RH * s, 0, TAU); c.fill();
            c.strokeStyle = 'rgba(90,110,120,0.8)'; c.lineWidth = 1 * s; c.stroke();
        }
        const g = c.createRadialGradient(x - RO * s * 0.35, y - RO * s * 0.4, 1, x, y, RO * s);
        g.addColorStop(0, '#ff9a8a'); g.addColorStop(0.55, '#e8432f'); g.addColorStop(1, '#a8261a');
        c.fillStyle = g; c.beginPath(); c.arc(x, y, RO * s, 0, TAU); c.fill();
        c.restore();
    }
    function label(c, s, tx, ty, ly, col) {
        c.save();
        c.strokeStyle = col; c.globalAlpha = 0.85; c.lineWidth = 2; c.setLineDash([]);
        c.beginPath(); c.moveTo(tx, ty); c.lineTo(GAP_X - 6, ly); c.stroke();
        c.fillStyle = col; c.beginPath(); c.arc(tx, ty, 4, 0, TAU); c.fill();
        c.restore();
        text(c, s, GAP_X, ly, { col });
    }

    /* ───────── 器材 ───────── */
    function drawTripod(c) {
        const cx = BK.x, y = BOT + 2, hw = BK.w / 2 + 26;
        c.save(); c.lineCap = 'round';
        c.strokeStyle = '#7d8a90'; c.lineWidth = 6;
        [[-hw + 14, -hw - 6], [hw - 14, hw + 6]].forEach(l => { c.beginPath(); c.moveTo(cx + l[0], y + RY * 0.7); c.lineTo(cx + l[1], BENCH - 2); c.stroke(); });
        /* 陶瓷纖維網（俯視成平行四邊形） */
        c.fillStyle = 'rgba(170,180,185,0.55)'; c.strokeStyle = '#b8c3c8'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(cx - hw + 20, y - RY - 6); c.lineTo(cx + hw + 4, y - RY - 6); c.lineTo(cx + hw - 20, y + RY + 6); c.lineTo(cx - hw - 4, y + RY + 6); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = 'rgba(236,232,222,0.85)'; c.beginPath(); c.ellipse(cx, y, BK.w * 0.3, RY * 0.6, 0, 0, TAU); c.fill();
        c.restore();
    }
    function drawPiston(c, p) {
        if (p == null) return;
        const rx = BK.w / 2 - 4, th = 14, rod = 34;
        c.save();
        /* 活塞桿＋握把 */
        const rg = c.createLinearGradient(BK.x - 8, 0, BK.x + 8, 0); rg.addColorStop(0, '#6f7c85'); rg.addColorStop(0.45, '#e4ecef'); rg.addColorStop(1, '#6f7c85');
        c.fillStyle = rg; c.fillRect(BK.x - 8, p - th - rod - RY, 16, rod + RY);
        c.fillStyle = '#9aa7ad'; rr(c, BK.x - 46, p - th - rod - RY - 12, 92, 14, 6); c.fill();
        /* 活塞（金屬圓盤：側面＋上面） */
        const sg = c.createLinearGradient(BK.x - rx, 0, BK.x + rx, 0); sg.addColorStop(0, '#5d6a72'); sg.addColorStop(0.35, '#c9d3d8'); sg.addColorStop(1, '#55626a');
        c.fillStyle = sg; c.beginPath(); c.ellipse(BK.x, p, rx, RY, 0, 0, Math.PI); c.lineTo(BK.x - rx, p - th); c.ellipse(BK.x, p - th, rx, RY, 0, Math.PI, 0, true); c.closePath(); c.fill();
        c.fillStyle = '#aab6bc'; c.beginPath(); c.ellipse(BK.x, p - th, rx, RY, 0, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(240,245,248,0.6)'; c.lineWidth = 1.5; c.stroke();
        const tg = c.createLinearGradient(BK.x - 8, 0, BK.x + 8, 0); tg.addColorStop(0, '#6f7c85'); tg.addColorStop(0.45, '#e4ecef'); tg.addColorStop(1, '#6f7c85');
        c.fillStyle = tg; c.fillRect(BK.x - 8, p - th - RY * 0.9, 16, RY * 0.9);
        c.fillStyle = '#c9d3d8'; c.beginPath(); c.ellipse(BK.x, p - th, 8, 3, 0, 0, TAU); c.fill();
        c.restore();
        /* 燒杯口前半圈畫回最前面 */
        if (p - th < TOP + RY + 4) { c.save(); c.strokeStyle = 'rgba(214,240,250,0.92)'; c.lineWidth = 2.8; c.beginPath(); c.ellipse(BK.x, TOP, BK.w / 2, RY, 0, 0, Math.PI); c.stroke(); c.restore(); }
    }

    function drawInner(c) {
        const st = S.step;
        /* 冰：分子之間的吸引（氫鍵，虛線） */
        c.save(); c.setLineDash([4, 4]); c.lineWidth = 2; c.strokeStyle = 'rgba(77,210,255,0.6)';
        for (const m of M) if (m.st === 'ice') for (const q of m.site.nb) {
            const o = M[q.i]; if (o.st !== 'ice' || q.i < m.site.i) continue;
            const dx = o.x - m.x, dy = o.y - m.y, d = Math.hypot(dx, dy) || 1;
            c.beginPath(); c.moveTo(m.x + dx / d * RO, m.y + dy / d * RO); c.lineTo(o.x - dx / d * RO, o.y - dy / d * RO); c.stroke();
        }
        c.restore();
        /* 原本冰面（虛線） */
        if (st === 2 || st === 3) {
            c.save(); c.setLineDash([10, 7]); c.strokeStyle = 'rgba(77,210,255,0.85)'; c.lineWidth = 2.5;
            c.beginPath(); c.ellipse(BK.x, ICE_TOP, BK.w / 2 - 2, RY * 0.92, 0, 0, TAU); c.stroke(); c.restore();
        }
        /* 氣泡 */
        for (const m of M) if (m.st === 'bub') {
            c.save(); c.fillStyle = 'rgba(200,235,255,0.18)'; c.strokeStyle = 'rgba(235,250,255,0.85)'; c.lineWidth = 2;
            c.beginPath(); c.arc(m.x, m.y, m.br, 0, TAU); c.fill(); c.stroke();
            c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.arc(m.x - m.br * 0.4, m.y - m.br * 0.45, m.br * 0.18, 0, TAU); c.fill();
            c.restore();
        }
        for (const m of M) drawMol(c, m.x, m.y, m.th, 1, 1);
        /* 氣體：速度短尾巴（越長越快） */
        c.save(); c.lineCap = 'round';
        for (const m of M) if (m.st === 'gas') {
            const sp = Math.hypot(m.vx, m.vy) || 1;
            c.strokeStyle = 'rgba(255,224,102,0.45)'; c.lineWidth = 3;
            c.beginPath(); c.moveTo(m.x - m.vx / sp * (RO + 2), m.y - m.vy / sp * (RO + 2)); c.lineTo(m.x - m.vx * 0.09, m.y - m.vy * 0.09); c.stroke();
        }
        c.restore();
    }

    function drawScene(c) {
        const st = S.step, lit = heat();
        if (window.ChemGlass) ChemGlass.bench(c, BENCH, W, H);
        if (window.ChemGlass) ChemGlass.lamp(c, { x: BK.x, y: BENCH, s: 0.78, lit, t: S.clock, burnt: true });
        drawTripod(c);
        const anyLiq = M.some(m => m.st === 'liq' || m.st === 'bub');
        const iceLeft = M.filter(m => m.st === 'ice').length;
        let level = 0, colA = 0.4;
        if (anyLiq) {
            level = clamp((BOT - 4 - S.surf) / (BK.h - 14), 0, 1);
            if (st === 2) colA = 0.4 * smooth(1 - iceLeft / (N * 0.35));
        }
        if (window.ChemGlass) {
            ChemGlass.beaker(c, { x: BK.x, y: BK.y, w: BK.w, h: BK.h, level: colA > 0.02 ? level : 0, col: '77,170,230', colA, spout: false, inner: drawInner });
        } else drawInner(c);
        drawPiston(c, pistonY());

        /* 標籤（燒杯右側） */
        const en = isEn();
        if (st === 1) {
            label(c, trx('冰', 'Ice'), XR - 30, (ICE_TOP + FLOOR) / 2 + 26, (ICE_TOP + FLOOR) / 2 + 26, '#4dd2ff');
            label(c, trx('空隙', 'Gap'), VOID.x, VOID.y, ICE_TOP - 30, '#ffe066');
            c.save(); c.strokeStyle = 'rgba(255,224,102,0.9)'; c.lineWidth = 2.5; c.beginPath(); c.arc(VOID.x, VOID.y, 9, 0, TAU); c.stroke(); c.restore();
        }
        if (st === 2 || st === 3) label(c, trx('原本冰面', 'Ice top'), XR - 4, ICE_TOP, ICE_TOP - 34, '#4dd2ff');
        if ((st === 2 && iceLeft < N * 0.35) || st === 3) label(c, trx('水面', 'Water top'), XR - 4, S.surf, S.surf + 30, '#33cc99');
        if (st === 4) {
            const p = pistonY();
            if (p > TOP) label(c, trx('活塞', 'Piston'), XR - 30, p - 14, Math.max(70, p - 40), '#f6f3ea');
            if (anyLiq && S.t > 1.4) {
                label(c, trx('蒸發', 'Evaporating'), XR - 40, S.surf - 6, S.surf - 44, '#ffe066');
                const b = M.find(m => m.st === 'bub');
                if (b) label(c, trx('氣泡（沸騰）', 'Boiling bubble'), b.x + b.br, b.y, Math.min(FLOOR - 4, S.surf + 46), '#f6f3ea');
            }
        }
        if (st === 5) {
            const p = pistonY();
            label(c, trx('活塞', 'Piston'), XR - 30, p - 14, p - 40, '#f6f3ea');
            if (S.t > 1.6 && S.t < 6) { c.save(); arrow(c, BK.x - 60, p - 96, BK.x - 60, p - 30, '#ff8040', 5, 16); c.restore(); text(c, trx('往下推', 'Push'), BK.x - 74, p - 64, { align: 'right', col: '#ff8040' }); }
        }
        if (lit > 0.3) text(c, trx('加熱', 'Heat'), BK.x + 58, BENCH - 40, { col: '#ff8040' });
    }

    /* ───────── 右側說明（畫布內） ───────── */
    const CAP = [
        ['① 固態：冰', '1  Solid: ice', ['排列：六角形、規則，空隙大', '運動：只在原位振動', '形狀固定、體積固定', '虛線：分子之間的吸引（氫鍵）'],
            ['Order: regular hexagons, with gaps', 'Motion: vibrate in place', 'Fixed shape, fixed volume', 'Dashes: attraction between molecules (H-bonds)']],
        ['② 熔化：冰 → 水', '2  Melting', ['加熱後，分子振動變大', '晶格從外圍一顆顆鬆開', '分子靠近、填補空隙', '體積變小一點'],
            ['Heat makes them vibrate more', 'The lattice breaks from the outside in', 'Molecules move closer, filling the gaps', 'Volume gets a little smaller']],
        ['③ 液態：水', '3  Liquid: water', ['排列：緊密但不規則', '運動：互相滑動、流動', '形狀隨容器改變', '體積固定、液面水平'],
            ['Order: close but irregular', 'Motion: slide past each other', 'Takes the shape of the container', 'Fixed volume, level surface']],
        ['④ 氣化：水 → 水蒸氣', '4  Vaporizing', ['蓋上活塞，水蒸氣跑不掉', '蒸發：液面的分子脫離', '沸騰：液體內部冒出氣泡', '氣泡裡也是 H₂O 分子'],
            ['A piston closes the beaker', 'Evaporation: molecules leave the surface', 'Boiling: bubbles form inside the liquid', 'Bubbles hold H₂O molecules too']],
        ['⑤ 氣態：水蒸氣', '5  Gas: water vapor', ['分子距離很遠、快速亂動', '充滿整個容器', '推活塞：可以被壓縮', '沒有固定形狀和體積'],
            ['Far apart, moving fast at random', 'Fills the whole container', 'Push the piston: it compresses', 'No fixed shape or volume']]
    ];
    function drawPanel(c) {
        const en = isEn(), cap = CAP[S.step - 1], x = PANEL.x, w = PANEL.w, pad = 14;
        /* 上：本步說明 */
        const y0 = PANEL.y, y1 = 368;
        c.save();
        rr(c, x, y0, w, y1 - y0, 14); c.fillStyle = 'rgba(17,38,31,0.92)'; c.fill();
        c.lineWidth = 2; c.strokeStyle = 'rgba(255,224,102,0.6)'; c.stroke();
        c.font = '800 28px ' + FONT;
        let y = y0 + 28;
        wrapLines(c, en ? cap[1] : cap[0], w - pad * 2).forEach(s => { text(c, s, x + pad, y, { size: 28, w: 800, col: '#ffe066', shadow: false }); y += 36; });
        y += 6;
        c.font = '500 22px ' + FONT;
        (en ? cap[3] : cap[2]).forEach(item => {
            const ls = wrapLines(c, item, w - pad * 2 - 18);
            c.fillStyle = '#33cc99'; c.beginPath(); c.arc(x + pad + 5, y, 4, 0, TAU); c.fill();
            ls.forEach(s => { text(c, s, x + pad + 18, y, { w: 500, col: '#f6f3ea', shadow: false }); y += 29; });
            y += 5;
        });
        S.panelBottom = y;
        c.restore();
        /* 下：固定大小的 H₂O 圖例 */
        const ly0 = 380, ly1 = 520;
        c.save();
        rr(c, x, ly0, w, ly1 - ly0, 14); c.fillStyle = 'rgba(17,38,31,0.92)'; c.fill();
        c.lineWidth = 2.5; c.strokeStyle = 'rgba(51,204,153,0.8)'; c.stroke();
        const mx = x + 62, my = ly0 + 62, s = 2.3;
        drawMol(c, mx, my, Math.PI / 2, s, 1);
        text(c, 'O', mx, my + 1, { align: 'center', col: '#f6f3ea', size: 22, w: 800 });
        for (const k of [-1, 1]) {
            const hx = mx + Math.cos(Math.PI / 2 + k * HALF) * LOH * s, hy = my + Math.sin(Math.PI / 2 + k * HALF) * LOH * s;
            text(c, 'H', hx, hy + 1, { align: 'center', col: '#17332a', size: 22, w: 800, shadow: false });
        }
        text(c, trx('還是 H₂O', 'Still H₂O'), x + 120, ly0 + 44, { size: 28, w: 800, col: '#33cc99', shadow: false });
        text(c, trx('分子沒有變', 'Same molecule'), x + 120, ly0 + 80, { col: '#f6f3ea', w: 500, shadow: false });
        text(c, trx('→ 物理變化', 'Physical change'), x + 120, ly0 + 112, { col: '#ffe066', w: 700, shadow: false });
        c.restore();
    }

    /* ───────── 頁面介面：步驟鈕、結果框 ───────── */
    const STEP_LBL = [['① 固態', '1 Solid'], ['② 熔化', '2 Melting'], ['③ 液態', '3 Liquid'], ['④ 氣化', '4 Vaporizing'], ['⑤ 氣態', '5 Gas']];
    const STEP_STATE = ['solid', 'liquid', 'liquid', 'gas', 'gas'];
    let btns = [];
    function buildButtons() {
        const cv = document.getElementById('stateCanvas'); if (!cv || document.getElementById('c1sSteps')) return;
        const st = document.createElement('style');
        st.textContent = '#tab1 .c1s-old{display:none !important}' +
            '#c1sSteps{display:flex;width:100%;box-sizing:border-box;gap:8px;justify-content:center;flex-wrap:wrap;max-width:960px;margin:12px auto 0}' +
            '#c1sSteps .c1s-step{flex:1 1 0;min-width:0;min-height:44px;font-size:18px;font-weight:700;line-height:1.2;padding:4px 8px;margin:0;white-space:nowrap;border-radius:10px;cursor:pointer;' +
            'background:rgba(246,243,234,0.06);color:#f6f3ea;border:2px solid rgba(246,243,234,0.28);font-family:inherit;touch-action:manipulation}' +
            '#c1sSteps .c1s-step.done{border-color:rgba(51,204,153,0.75);color:#9ff0cf}' +
            '#c1sSteps .c1s-step.on{border-color:#ffe066;background:rgba(255,224,102,0.18);color:#ffe066}' +
            '#stateCanvas{max-width:960px !important}';
        document.head.appendChild(st);
        const old = Array.from(document.querySelectorAll('#tab1 button[onclick*="switchState"]')).map(b => b.parentElement)[0];
        if (old) old.classList.add('c1s-old');
        const row = document.createElement('div'); row.id = 'c1sSteps';
        STEP_LBL.forEach((l, i) => {
            const b = document.createElement('button'); b.type = 'button'; b.className = 'c1s-step';
            b.setAttribute('data-zh', l[0]); b.setAttribute('data-en', l[1]); b.innerHTML = trx(l[0], l[1]);
            b.addEventListener('click', () => playStep(i + 1));
            row.appendChild(b); btns.push(b);
        });
        cv.parentNode.insertBefore(row, cv);
        if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
        updateButtons();
    }
    function updateButtons() {
        btns.forEach((b, i) => {
            const n = i + 1;
            b.classList.toggle('on', n === S.step);
            b.classList.toggle('done', n < S.step || (n === S.step && !S.playing));
        });
    }
    const origSwitch = window.switchState;
    function setText() { if (typeof origSwitch === 'function') { try { origSwitch(STEP_STATE[S.step - 1]); } catch (e) { } } }

    window.switchState = function (state) {
        if (S.langRefresh) { setText(); return; }
        playStep({ solid: 1, liquid: 3, gas: 5 }[state] || 1);
    };
    const origLang = window.setLang;
    if (typeof origLang === 'function') {
        window.setLang = function () { S.langRefresh = true; try { return origLang.apply(this, arguments); } finally { S.langRefresh = false; } };
    }

    window.renderStateCanvas = function () {
        const cv = document.getElementById('stateCanvas'); if (!cv) return;
        if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
        const now = performance.now();
        let dt = S.last ? (now - S.last) / 1000 : 0; S.last = now;
        if (document.hidden) return;
        if (dt > 0.25 || dt < 0) dt = 0; else dt = Math.min(dt, 1 / 30);   // 離開分頁／暫停回來不跳格
        update(dt);
        const c = cv.getContext('2d');
        c.clearRect(0, 0, W, H);
        const bg = c.createLinearGradient(0, 0, 0, BENCH);
        bg.addColorStop(0, '#17332a'); bg.addColorStop(1, '#11261f');
        c.fillStyle = bg; c.fillRect(0, 0, W, H);
        drawScene(c);
        drawPanel(c);
        if (window.AnimBar) AnimBar.draw(c, W, STARTS, TOTAL, STARTS[S.step - 1] + S.t);
    };

    window.c1StatesPlay = playStep;
    window.C1States = { W, H, N, DUR, S, M, play: playStep, isDone: n => S.step === n && !S.playing && S.doneStep === n, iceTop: ICE_TOP, liqSurf0: () => S.liqSurf0 };

    buildButtons();
    setIce();
    if (typeof activeTabId !== 'undefined' && activeTabId === 'tab1') playStep(1);
})();
