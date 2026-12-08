/* conc1_boil_1208_v1.js
 * concerntration_1.html 第 3 分頁「純物質與混合物」畫布 #matterCanvas（960×540）。
 * 重新定義全域 renderMatterCanvas()（頁面唯一主迴圈 mainLoop 在 tab3 每格呼叫）與 switchMatter(type)；
 * 本檔不開自己的 requestAnimationFrame。老師 2026-12-08 授權重做。
 * 主題：沸點測試——純物質（蒸餾水）有固定沸點，混合物（食鹽水）沒有固定沸點。
 *   ① 同樣的火加熱，兩杯一起升溫（溫度計液柱上升、折線同步上升）。
 *   ② 蒸餾水沸騰：氣泡冒出，到 100°C 後溫度不再上升（折線變水平）；食鹽水剛要沸。
 *   ③ 食鹽水沸騰：氣泡冒出，但溫度仍慢慢上升（折線斜向上）；水蒸氣離開杯子。
 *   ④ 微觀放大：蒸餾水只有 H₂O；食鹽水有 H₂O＋Na⁺、Cl⁻。沸騰時只有 H₂O 離開，離子留下、愈來愈濃。
 *   ⑤ 結論：純物質沸騰時溫度不變；混合物沸騰時溫度繼續升。
 * 食鹽水升溫幅度為示意（放大）；1 atm 下純水沸點 100°C。
 * 學生模式：switchMatter('pure'|'mix') 播第 1／3 步；步驟鈕播指定步驟，播完停住。
 * 老師講解劇本用 window.c1BoilPlay(n) 與 C1Boil.isDone(n)。
 * 座標一律是畫布自己的座標（960×540），不量 DOM。
 */
(function () {
    'use strict';
    const W = 960, H = 540;
    const DUR = [8, 9, 10, 12, 8];
    const STARTS = []; let TOTAL = 0; DUR.forEach(d => { STARTS.push(TOTAL); TOTAL += d; });
    const FONT = '"Noto Sans TC", "Microsoft JhengHei", sans-serif';
    const MONO = '"JetBrains Mono", "Noto Sans TC", monospace';
    const TAU = Math.PI * 2;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
    const lerp = (a, b, t) => a + (b - a) * t;
    const trx = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);
    const isEn = () => trx('zh', 'en') === 'en';
    const GREEN = '#4ade80', PINK = '#f472b6';           /* 本頁 hl-green／hl-pink */
    const NA_COL = '#ff8040', CL_COL = '#33cc99';         /* 站內離子色：Na⁺ 橘、Cl⁻ 綠 */

    /* ───────── 幾何 ───────── */
    const BENCH = 520;
    const BW = 150, BH = 165, BY = 405;                    // 燒杯：寬、高、杯底最前緣 y
    const CUPS = [
        { key: 'w', cx: 120, name: ['蒸餾水', 'Distilled water'], col: GREEN },
        { key: 's', cx: 340, name: ['食鹽水', 'Salt water'], col: PINK }
    ];
    const RY = BW * 0.13, BOT = BY - RY, TOP = BOT - BH;
    const LEVEL0 = 0.55;
    const ROD_X = 230;
    const TH_DX = 22, TH_TOP = 124, TH_BULB = 352;       // 溫度計：相對杯心 x、管頂、玻璃泡中心
    const TY = T => 340 - (T - 20) * (340 - 150) / 90;    // 溫度計刻度（20～110°C）
    /* 折線圖 */
    const PNL = { x: 478, y: 36, w: 472, h: 494 };
    const GX0 = 588, GX1 = 932, GY0 = 82, GY1 = 396;
    const TAU_END = 125;
    const gx = tau => GX0 + (GX1 - GX0) * tau / TAU_END;
    const gy = T => GY1 - (T - 20) * (GY1 - GY0) / 90;

    /* ───────── 溫度模型（τ＝加熱時間，圖上的橫軸） ───────── */
    const TAU_AT = [[0, 40], [40, 70], [70, 110], [110, 125], [125, 125]];
    const shape = u => { u = clamp(u, 0, 1); return 0.8 * u + 0.2 * (1 - (1 - u) * (1 - u)); };
    const TB_W = 55;                                       // 蒸餾水開始沸騰的 τ
    const TB_S = 76;                                       // 食鹽水開始沸騰的 τ（第 3 步開頭不久）
    function tempW(tau) { return tau >= TB_W ? 100 : 25 + 75 * shape(tau / TB_W); }
    function tempS(tau) {
        if (tau < TB_S) return 25 + 76 * shape(tau / TB_S);   // 第 2 步結束時約 96°C，還沒沸騰
        return 101 + 6.5 * Math.pow((tau - TB_S) / (TAU_END - TB_S), 0.85);   // 示意：放大
    }
    const tempOf = (k, tau) => k === 'w' ? tempW(tau) : tempS(tau);
    const boilStart = k => k === 'w' ? TB_W : TB_S;

    /* ───────── 狀態 ───────── */
    const S = { step: 1, t: 0, playing: false, doneStep: 0, clock: 0, last: 0, langRefresh: false };
    const FX = { w: { bub: [], steam: [], acc: 0, sacc: 0 }, s: { bub: [], steam: [], acc: 0, sacc: 0 } };
    function tauNow() { const a = TAU_AT[S.step - 1]; return lerp(a[0], a[1], clamp(S.t / DUR[S.step - 1], 0, 1)); }
    function lampLit() { return S.step < 5 ? 1 : 1 - smooth(S.t / 1.5); }
    function boilFrac(k, tau) { return clamp((tau - boilStart(k)) / 4, 0, 1); }
    function levelOf(k, tau) { return LEVEL0 - 0.04 * clamp((tau - boilStart(k)) / (TAU_END - TB_W), 0, 1); }

    /* ───────── 微觀放大圈（第 4 步） ───────── */
    const ZR = 100, ZY = 205;
    const ZOOM = { w: { cx: 594, col: GREEN }, s: { cx: 830, col: PINK } };
    const RAD = { h2o: 14, na: 9, cl: 14 };
    function rng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    function initZoom() {
        const r = rng(41);
        ['w', 's'].forEach(k => {
            const z = ZOOM[k]; z.surf0 = ZY - 28; z.surf = z.surf0; z.left = 0; z.nextLeave = 1.4; z.p = [];
            const kinds = k === 'w' ? Array(22).fill('h2o') : ['h2o', 'na', 'h2o', 'cl', 'h2o', 'h2o', 'h2o', 'na', 'h2o', 'cl', 'h2o', 'h2o', 'h2o', 'na', 'h2o', 'cl', 'h2o', 'h2o', 'h2o', 'h2o', 'h2o', 'h2o'];
            /* 先排在格子上，再讓它自己散開 */
            const pts = [];
            for (let y = z.surf0 + 16; y < ZY + ZR - 12; y += 27) for (let x = z.cx - ZR + 12; x < z.cx + ZR - 12; x += 28) {
                if (Math.hypot(x - z.cx, y - ZY) < ZR - 16) pts.push({ x, y });
            }
            pts.sort(() => r() - 0.5);
            kinds.forEach((kind, i) => {
                const q = pts[i % pts.length];
                z.p.push({ kind, x: q.x + (r() - 0.5) * 6, y: q.y + (r() - 0.5) * 6, vx: 0, vy: 0, th: r() * TAU, om: 0, st: 'liq' });
            });
            for (let n = 0; n < 120; n++) zoomStep(z, 1 / 60, r);
        });
    }
    function zoomStep(z, dt, R) {
        R = R || Math.random;
        const p = z.p;
        for (const m of p) {
            const rm = RAD[m.kind];
            if (m.st === 'air') {
                m.x += m.vx * dt; m.y += m.vy * dt; m.th += m.om * dt; continue;
            }
            let ax = (R() - 0.5) * 2400, ay = (R() - 0.5) * 2400;
            for (const o of p) {
                if (o === m || o.st !== 'liq') continue;
                const dx = m.x - o.x, dy = m.y - o.y, d2 = dx * dx + dy * dy, rr = rm + RAD[o.kind] + 5;
                if (d2 < rr * rr && d2 > 1e-6) { const d = Math.sqrt(d2), f = 2400 * (rr - d) / d; ax += dx * f; ay += dy * f; }
            }
            m.vx += ax * dt; m.vy += ay * dt;
            const damp = Math.exp(-4 * dt); m.vx *= damp; m.vy *= damp;
            const sp = Math.hypot(m.vx, m.vy); if (sp > 120) { m.vx *= 120 / sp; m.vy *= 120 / sp; }
            m.x += m.vx * dt; m.y += m.vy * dt;
            m.om += (R() - 0.5) * 8 * dt; m.om *= Math.exp(-2 * dt); m.th += m.om * dt;
            /* 圈內、液面下 */
            const dx = m.x - z.cx, dy = m.y - ZY, d = Math.hypot(dx, dy), lim = ZR - rm - 4;
            if (d > lim) { m.x = z.cx + dx / d * lim; m.y = ZY + dy / d * lim; m.vx *= -0.3; m.vy *= -0.3; }
            if (m.y < z.surf + rm) { m.y = z.surf + rm; m.vy = Math.abs(m.vy) * 0.3; }
        }
        for (let i = p.length - 1; i >= 0; i--) if (p[i].st === 'air' && (p[i].y < ZY - ZR - 20)) p.splice(i, 1);
        z.surf += (z.surf0 + z.left * 4.2 - z.surf) * Math.min(1, dt * 2);
    }
    function zoomUpdate(dt) {
        ['w', 's'].forEach(k => {
            const z = ZOOM[k];
            if (S.step === 4 && S.t >= z.nextLeave && S.t < DUR[3] - 1.5) {
                const cand = z.p.filter(m => m.st === 'liq' && m.kind === 'h2o').sort((a, b) => a.y - b.y);
                if (cand.length > 5) {
                    const m = cand[Math.floor(Math.random() * Math.min(2, cand.length))];
                    m.st = 'air'; m.vy = -70 - Math.random() * 40; m.vx = (Math.random() - 0.5) * 50; m.om = (Math.random() - 0.5) * 4;
                    z.left++;
                }
                z.nextLeave += 1.25 + (k === 'w' ? 0.1 : 0);
            }
            zoomStep(z, dt);
        });
    }

    /* ───────── 播放控制 ───────── */
    function playStep(n) {
        n = clamp(n | 0, 1, 5);
        const cont = !S.playing && S.doneStep === n - 1 && S.step === n - 1;
        if (!cont) { ['w', 's'].forEach(k => { FX[k].bub = []; FX[k].steam = []; }); }
        if (n === 4) initZoom();
        S.step = n; S.t = 0; S.playing = true; S.doneStep = n - 1;
        updateButtons(); setText();
    }
    function update(dt) {
        S.clock += dt;
        if (S.playing) {
            S.t += dt;
            if (S.t >= DUR[S.step - 1]) { S.t = DUR[S.step - 1]; S.playing = false; S.doneStep = S.step; updateButtons(); }
        }
        const tau = tauNow(), lit = lampLit();
        CUPS.forEach(cup => {
            const k = cup.key, f = FX[k], bf = boilFrac(k, tau) * lit;
            const x0 = cup.cx - BW / 2, x1 = cup.cx + BW / 2;
            const surf = BOT - 4 - (BH - 14) * levelOf(k, tau);
            /* 氣泡：液體內部（杯底）產生，上升變大，到液面破掉 */
            f.acc += dt * 11 * bf;
            while (f.acc >= 1) { f.acc -= 1; f.bub.push({ x: lerp(x0 + 14, x1 - 14, Math.random()), y: BOT - 6 - Math.random() * 10, r: 2, v: 55 + Math.random() * 40, ph: Math.random() * TAU }); }
            for (let i = f.bub.length - 1; i >= 0; i--) {
                const b = f.bub[i]; b.y -= b.v * dt; b.r = Math.min(8, b.r + 5 * dt); b.x += Math.sin(S.clock * 6 + b.ph) * 10 * dt;
                if (b.y - b.r <= surf) { f.bub.splice(i, 1); f.steam.push({ x: b.x, y: surf - 4, r: 6, a: 0.5 * lit, vx: (Math.random() - 0.5) * 14 }); }
            }
            /* 水蒸氣（看得到的是凝結的小霧），往上離開杯子 */
            for (let i = f.steam.length - 1; i >= 0; i--) {
                const s = f.steam[i]; s.y -= 42 * dt; s.x += s.vx * dt; s.r += 9 * dt; s.a -= 0.16 * dt;
                if (s.a <= 0 || s.y < 40) f.steam.splice(i, 1);
            }
        });
        if (S.step === 4) zoomUpdate(dt);
    }

    /* ───────── 繪圖小工具 ───────── */
    function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function text(c, s, x, y, o) {
        o = o || {};
        c.font = (o.w || 700) + ' ' + (o.size || 22) + 'px ' + (o.mono ? MONO : FONT);
        c.textAlign = o.align || 'left'; c.textBaseline = o.base || 'middle';
        if (o.shadow !== false) { c.lineWidth = 4; c.strokeStyle = 'rgba(17,38,31,0.85)'; c.lineJoin = 'round'; c.strokeText(s, x, y); }
        c.fillStyle = o.col || '#f6f3ea'; c.fillText(s, x, y);
    }
    function wrapLines(c, s, maxW) {
        const out = []; let line = '';
        const toks = s.match(/[A-Za-z0-9₀-₉⁺⁻°'’().,:;\-–]+\s*|\s+|./gu) || [];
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
        c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = lw; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - Math.cos(a) * hd * 0.6, y1 - Math.sin(a) * hd * 0.6); c.stroke();
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - Math.cos(a - 0.45) * hd, y1 - Math.sin(a - 0.45) * hd); c.lineTo(x1 - Math.cos(a + 0.45) * hd, y1 - Math.sin(a + 0.45) * hd); c.closePath(); c.fill();
        c.restore();
    }
    /* H₂O：O 大紅球、兩個 H 小白球 */
    const HALF = 104.5 / 2 * Math.PI / 180;
    function drawMol(c, x, y, th, s, a) {
        s = s || 1; a = a == null ? 1 : a;
        const RO = 9.5 * s, RH = 5.8 * s, LOH = 12.5 * s;
        c.save(); c.globalAlpha *= a;
        for (const k of [-1, 1]) {
            const hx = x + Math.cos(th + k * HALF) * LOH, hy = y + Math.sin(th + k * HALF) * LOH;
            const g = c.createRadialGradient(hx - RH * 0.35, hy - RH * 0.35, 0.5, hx, hy, RH);
            g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#cfd8dc');
            c.fillStyle = g; c.beginPath(); c.arc(hx, hy, RH, 0, TAU); c.fill();
            c.strokeStyle = 'rgba(90,110,120,0.8)'; c.lineWidth = 1; c.stroke();
        }
        const g = c.createRadialGradient(x - RO * 0.35, y - RO * 0.4, 1, x, y, RO);
        g.addColorStop(0, '#ff9a8a'); g.addColorStop(0.55, '#e8432f'); g.addColorStop(1, '#a8261a');
        c.fillStyle = g; c.beginPath(); c.arc(x, y, RO, 0, TAU); c.fill();
        c.restore();
    }
    /* 離子：Na⁺ 橘小球（＋）、Cl⁻ 綠大球（－）；正負號用線畫 */
    function drawIon(c, kind, x, y) {
        const r = RAD[kind], col = kind === 'na' ? NA_COL : CL_COL;
        c.save();
        const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, 1, x, y, r);
        g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(0.35, col); g.addColorStop(1, col);
        c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(17,38,31,0.7)'; c.lineWidth = 1.2; c.stroke();
        c.strokeStyle = '#17332a'; c.lineWidth = 2.4; c.lineCap = 'round';
        const h = r * 0.5;
        c.beginPath(); c.moveTo(x - h, y); c.lineTo(x + h, y);
        if (kind === 'na') { c.moveTo(x, y - h); c.lineTo(x, y + h); }
        c.stroke();
        c.restore();
    }

    /* ───────── 器材 ───────── */
    function drawTripod(c, cx) {
        const y = BOT + 2, hw = BW / 2 + 18;
        c.save(); c.lineCap = 'round';
        c.strokeStyle = '#7d8a90'; c.lineWidth = 5;
        [[-hw + 12, -hw - 4], [hw - 12, hw + 4]].forEach(l => { c.beginPath(); c.moveTo(cx + l[0], y + RY * 0.7); c.lineTo(cx + l[1], BENCH - 2); c.stroke(); });
        c.fillStyle = 'rgba(170,180,185,0.55)'; c.strokeStyle = '#b8c3c8'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(cx - hw + 16, y - RY - 5); c.lineTo(cx + hw + 4, y - RY - 5); c.lineTo(cx + hw - 16, y + RY + 5); c.lineTo(cx - hw - 4, y + RY + 5); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = 'rgba(236,232,222,0.85)'; c.beginPath(); c.ellipse(cx, y, BW * 0.3, RY * 0.6, 0, 0, TAU); c.fill();
        c.restore();
    }
    function drawStand(c) {
        c.save();
        c.fillStyle = '#5d6a72'; rr(c, ROD_X - 40, BENCH - 10, 80, 10, 3); c.fill();
        const g = c.createLinearGradient(ROD_X - 4, 0, ROD_X + 4, 0); g.addColorStop(0, '#6f7c85'); g.addColorStop(0.45, '#e4ecef'); g.addColorStop(1, '#6f7c85');
        c.fillStyle = g; c.fillRect(ROD_X - 4, 128, 8, BENCH - 10 - 128);
        c.restore();
    }
    function drawArm(c, cup) {
        const tx = cup.cx + TH_DX, y = 146;
        c.save();
        c.fillStyle = '#9aa7ad'; c.fillRect(Math.min(ROD_X, tx), y - 3, Math.abs(tx - ROD_X), 6);
        c.fillStyle = '#7d8a90'; rr(c, ROD_X - 8, y - 9, 16, 18, 3); c.fill();
        c.fillStyle = '#b07a4a'; rr(c, tx - 10, y - 10, 20, 20, 4); c.fill();      // 軟木夾
        c.restore();
    }
    function drawThermo(c, cup, T) {
        const x = cup.cx + TH_DX;
        c.save();
        /* 玻璃管 */
        c.fillStyle = 'rgba(23,51,42,0.85)'; rr(c, x - 6, TH_TOP, 12, TH_BULB - TH_TOP, 6); c.fill();
        c.strokeStyle = 'rgba(214,240,250,0.85)'; c.lineWidth = 1.6; c.stroke();
        /* 刻度：每 10°C 一格，100°C 用黃色長刻度 */
        for (let k = 20; k <= 110; k += 10) {
            const y = TY(k);
            c.strokeStyle = k === 100 ? '#ffe066' : 'rgba(246,243,234,0.6)'; c.lineWidth = k === 100 ? 2.6 : 1.2;
            c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x - (k === 100 ? 16 : 10), y); c.stroke();
        }
        /* 液柱（水銀，銀色） */
        const yT = TY(T);
        const mg = c.createLinearGradient(x - 2.5, 0, x + 2.5, 0); mg.addColorStop(0, '#9aa6ad'); mg.addColorStop(0.45, '#f4f7f8'); mg.addColorStop(1, '#8d99a0');
        c.fillStyle = mg; c.fillRect(x - 3, yT, 6, TH_BULB - yT);
        c.beginPath(); c.arc(x, TH_BULB, 7.5, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(214,240,250,0.85)'; c.lineWidth = 1.4; c.beginPath(); c.arc(x, TH_BULB, 8.5, 0, TAU); c.stroke();
        c.restore();
    }
    function drawCup(c, cup, tau, lit) {
        const k = cup.key, f = FX[k], T = tempOf(k, tau);
        if (window.ChemGlass) ChemGlass.lamp(c, { x: cup.cx, y: BENCH, s: 0.66, lit, t: S.clock + (k === 's' ? 0.7 : 0), burnt: true });
        drawTripod(c, cup.cx);
        const inner = (cc) => {
            cc.save();
            for (const b of f.bub) {
                cc.fillStyle = 'rgba(200,235,255,0.18)'; cc.strokeStyle = 'rgba(235,250,255,0.85)'; cc.lineWidth = 1.6;
                cc.beginPath(); cc.arc(b.x, b.y, b.r, 0, TAU); cc.fill(); cc.stroke();
            }
            cc.restore();
        };
        const lv = levelOf(k, tau);
        /* 溫度計的玻璃泡在液體裡：先畫溫度計再畫燒杯前壁，看起來插在杯中 */
        if (window.ChemGlass) {
            ChemGlass.beaker(c, { x: cup.cx, y: BY, w: BW, h: BH, level: lv, col: '120,190,235', colA: 0.42, spout: true, inner: (cc, g) => { inner(cc); drawThermo(cc, cup, T); } });
        }
        /* 杯口以上那段溫度計（不被杯子裁切） */
        c.save(); c.beginPath(); c.rect(cup.cx + TH_DX - 20, 0, 40, TOP - RY + 1); c.clip(); drawThermo(c, cup, T); c.restore();
        /* 水蒸氣 */
        c.save();
        for (const s of f.steam) {
            const g = c.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
            g.addColorStop(0, 'rgba(240,248,252,' + (s.a * 0.55).toFixed(3) + ')'); g.addColorStop(1, 'rgba(240,248,252,0)');
            c.fillStyle = g; c.beginPath(); c.arc(s.x, s.y, s.r, 0, TAU); c.fill();
        }
        c.restore();
        /* 名稱＋溫度讀數 */
        text(c, trx(cup.name[0], cup.name[1]), cup.cx, 50, { align: 'center', size: isEn() ? 24 : 26, w: 800, col: cup.col });
        const bw = 118, bx = cup.cx - bw / 2;
        c.save(); rr(c, bx, 68, bw, 36, 8); c.fillStyle = 'rgba(17,38,31,0.92)'; c.fill(); c.lineWidth = 2; c.strokeStyle = cup.col; c.stroke(); c.restore();
        text(c, Math.round(T) + ' °C', cup.cx, 87, { align: 'center', size: 26, w: 700, mono: true, col: '#f6f3ea', shadow: false });
    }

    function drawScene(c) {
        const tau = tauNow(), lit = lampLit();
        if (window.ChemGlass) ChemGlass.bench(c, BENCH, W, H);
        drawStand(c);
        CUPS.forEach(cup => drawCup(c, cup, tau, lit));
        CUPS.forEach(cup => drawArm(c, cup));
        /* 標籤 */
        const st = S.step;
        if (st === 2 || st === 3) {
            const cup = st === 2 ? CUPS[0] : CUPS[1];
            if (boilFrac(cup.key, tau) > 0.3) {
                const lx = cup.cx - 18, ly = TOP - RY - 6;
                arrow(c, lx, ly, lx, ly - 30, '#f6f3ea', 3, 11);
                text(c, trx('水蒸氣', 'Vapor'), lx - 10, ly - 16, { align: 'right', col: '#f6f3ea' });
            }
        }
        if (st === 4) {
            /* 放大鏡圈：哪一杯放大到右邊哪個圈 */
            CUPS.forEach(cup => {
                const yy = BOT - 4 - (BH - 14) * levelOf(cup.key, tau) + 46;
                c.save(); c.strokeStyle = cup.col; c.lineWidth = 3; c.beginPath(); c.arc(cup.cx - 30, yy, 22, 0, TAU); c.stroke();
                c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(cup.cx - 30 + 16, yy + 16); c.lineTo(cup.cx - 30 + 28, yy + 28); c.stroke(); c.restore();
            });
        }
    }

    /* ───────── 右側：溫度—時間圖 ───────── */
    function curvePath(c, k, tauMax) {
        c.beginPath();
        for (let i = 0; i <= 160; i++) {
            const tau = Math.min(tauMax, TAU_END * i / 160);
            const x = gx(tau), y = gy(tempOf(k, tau));
            if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
            if (tau >= tauMax) break;
        }
    }
    function noteBox(c, lines, x, y, w, col, a) {
        c.save(); c.globalAlpha *= a;
        c.font = '700 22px ' + FONT;
        const all = []; lines.forEach(s => wrapLines(c, s, w - 20).forEach(l => all.push(l)));
        const h = all.length * 29 + 14;
        rr(c, x, y, w, h, 10); c.fillStyle = 'rgba(17,38,31,0.95)'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = col; c.stroke();
        all.forEach((l, i) => text(c, l, x + 10, y + 7 + 14.5 + i * 29, { col, shadow: false }));
        c.restore();
        return h;
    }
    function drawGraph(c) {
        const tau = tauNow(), st = S.step, en = isEn();
        /* 標題列 */
        text(c, trx('溫度（°C）', 'Temp (°C)'), PNL.x + 14, 58, { col: '#f6f3ea' });
        text(c, '1 atm', PNL.x + PNL.w - 16, 58, { align: 'right', col: '#4dd2ff', mono: true });
        /* 軸 */
        c.save();
        c.strokeStyle = 'rgba(246,243,234,0.85)'; c.lineWidth = 2.4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(GX0, GY0 - 6); c.lineTo(GX0, GY1); c.lineTo(GX1 + 6, GY1); c.stroke();
        /* 100°C 虛線 */
        c.setLineDash([8, 7]); c.strokeStyle = 'rgba(255,224,102,0.75)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(GX0, gy(100)); c.lineTo(GX1, gy(100)); c.stroke();
        c.restore();
        text(c, '100', GX0 - 10, gy(100), { align: 'right', col: '#ffe066', mono: true });
        text(c, '20', GX0 - 10, gy(20) - 4, { align: 'right', col: '#a3b8b0', mono: true });
        text(c, trx('時間 →', 'Time →'), (GX0 + GX1) / 2, GY1 + 24, { align: 'center', col: '#f6f3ea' });
        /* 曲線 */
        const tmax = st >= 4 ? TAU_END : tau;
        const pulse = st === 5 ? 0.5 + 0.5 * Math.sin(S.clock * 3) : 0;
        c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
        [['s', PINK], ['w', GREEN]].forEach(([k, col]) => {
            if (st === 5) { c.strokeStyle = col; c.globalAlpha = 0.25 + 0.25 * pulse; c.lineWidth = 12; curvePath(c, k, tmax); c.stroke(); c.globalAlpha = 1; }
            c.strokeStyle = col; c.lineWidth = 4.5; curvePath(c, k, tmax); c.stroke();
            /* 筆頭 */
            if (st <= 3) { const x = gx(tmax), y = gy(tempOf(k, tmax)); c.fillStyle = col; c.beginPath(); c.arc(x, y, 6.5, 0, TAU); c.fill(); }
        });
        c.restore();
        /* 右下角的說明框（曲線不經過的區域） */
        const bx = 724, bw = PNL.x + PNL.w - 12 - bx;
        if (st === 1) {
            let y = 236;
            c.save(); c.lineCap = 'round';
            [[GREEN, CUPS[0].name], [PINK, CUPS[1].name]].forEach(([col, nm]) => {
                c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(bx + 6, y); c.lineTo(bx + 40, y); c.stroke();
                text(c, trx(nm[0], nm[1]), bx + 50, y, { col }); y += 34;
            });
            c.restore();
            c.font = '700 22px ' + FONT;
            wrapLines(c, trx('同樣的火、同時加熱', 'Same flame, heated together'), bw).forEach(l => { text(c, l, bx + 4, y + 4, { col: '#ffe066' }); y += 29; });
        }
        if (st === 2 || st === 3) {
            const a1 = st === 2 ? smooth((tau - TB_W) / 3) : 1;
            let y = 214;
            if (a1 > 0) {
                const h = noteBox(c, [trx('蒸餾水沸騰：', 'Water boils:'), trx('溫度停在 100°C', 'stays at 100°C')], bx, y, bw, GREEN, a1);
                if (a1 > 0.5 && st === 2) arrow(c, bx + bw * 0.62, y - 2, bx + bw * 0.62, gy(100) + 8, GREEN, 3, 12);
                y += h + 14;
            }
            if (st === 3) {
                const a2 = smooth((S.t - 2.2) / 1.2);
                if (a2 > 0) {
                    noteBox(c, [trx('食鹽水沸騰：', 'Salt water boils:'), trx('溫度還在慢慢升', 'temp still rising')], bx, y, bw, PINK, a2);
                }
            }
        }
        if (st === 5) {
            const a = smooth(S.t / 1.2);
            let y = 202;
            const h1 = noteBox(c, [trx('純物質：', 'Pure substance:'), trx('沸騰時溫度不變', 'fixed boiling temp')], bx, y, bw, GREEN, a);
            y += h1 + 14;
            noteBox(c, [trx('混合物：', 'Mixture:'), trx('沸騰時溫度繼續升', 'boiling temp rises')], bx, y, bw, PINK, a);
        }
        /* 示意說明 */
        c.font = '500 22px ' + FONT;
        let ny = GY1 + 60;
        wrapLines(c, trx('※ 示意：食鹽水的升溫幅度有放大；實際只比 100°C 高零點幾度', '* Not to scale: the salt-water rise is exaggerated; real salt water boils only a few tenths of a degree above 100°C'), PNL.w - 28)
            .forEach(l => { text(c, l, PNL.x + 14, ny, { w: 500, col: '#a3b8b0', shadow: false }); ny += 27; });
    }

    /* ───────── 右側：微觀放大圈（第 4 步） ───────── */
    function drawZoom(c) {
        const en = isEn();
        ['w', 's'].forEach((k, i) => {
            const z = ZOOM[k], cup = CUPS[i];
            text(c, trx(cup.name[0] + '（放大）', cup.name[1]), z.cx, 58, { align: 'center', col: z.col, size: en ? 22 : 24, w: 800 });
            c.save();
            c.beginPath(); c.arc(z.cx, ZY, ZR, 0, TAU); c.fillStyle = 'rgba(23,51,42,1)'; c.fill();
            c.clip();
            /* 空氣（上）與液體（下） */
            c.fillStyle = 'rgba(120,190,235,0.22)'; c.fillRect(z.cx - ZR, z.surf, ZR * 2, ZR * 2);
            c.strokeStyle = 'rgba(200,235,255,0.85)'; c.lineWidth = 2; c.beginPath(); c.moveTo(z.cx - ZR, z.surf); c.lineTo(z.cx + ZR, z.surf); c.stroke();
            for (const m of z.p) {
                if (m.kind === 'h2o') drawMol(c, m.x, m.y, m.th, 1.05, 1);
                else drawIon(c, m.kind, m.x, m.y);
            }
            c.restore();
            c.save(); c.strokeStyle = z.col; c.lineWidth = 4; c.beginPath(); c.arc(z.cx, ZY, ZR, 0, TAU); c.stroke(); c.restore();
        });
        /* 圖例 */
        const ly = 342;
        drawMol(c, 516, ly + 2, -Math.PI / 2, 1.1, 1);
        text(c, 'H₂O', 536, ly, { col: '#f6f3ea', mono: true });
        drawIon(c, 'na', 652, ly); text(c, 'Na⁺', 668, ly, { col: NA_COL, mono: true });
        drawIon(c, 'cl', 780, ly); text(c, 'Cl⁻', 800, ly, { col: CL_COL, mono: true });
        /* 說明 */
        const a = smooth((S.t - 2) / 1.2);
        if (a > 0) {
            c.save(); c.globalAlpha *= a;
            c.font = '700 22px ' + FONT;
            let y = 384;
            [[trx('沸騰時只有 H₂O 跑到空氣中', 'Only H₂O escapes into the air when boiling'), '#f6f3ea'],
             [trx('Na⁺、Cl⁻ 留在杯中，食鹽水愈來愈濃', 'Na⁺ and Cl⁻ stay behind, so the salt water gets more concentrated'), '#ffe066']]
                .forEach(([s, col]) => wrapLines(c, s, PNL.w - 28).forEach(l => { text(c, l, PNL.x + 14, y, { col, shadow: false }); y += 30; }));
            c.restore();
        }
    }

    function drawPanel(c) {
        c.save();
        rr(c, PNL.x, PNL.y, PNL.w, PNL.h, 14); c.fillStyle = 'rgba(17,38,31,0.94)'; c.fill();
        c.lineWidth = 2; c.strokeStyle = 'rgba(255,224,102,0.55)'; c.stroke();
        c.restore();
        if (S.step === 4) drawZoom(c); else drawGraph(c);
    }

    /* ───────── 頁面介面：步驟鈕、結果框 ───────── */
    const STEP_LBL = [['① 一起加熱', '1 Heat both'], ['② 蒸餾水沸騰', '2 Water boils'], ['③ 食鹽水沸騰', '3 Salt water boils'], ['④ 微觀放大', '4 Zoom in'], ['⑤ 結論', '5 Conclusion']];
    const STEP_TEXT = ['pure', 'pure', 'mix', 'mix', 'both'];
    let btns = [];
    function buildButtons() {
        const cv = document.getElementById('matterCanvas'); if (!cv || document.getElementById('c1bSteps')) return;
        const st = document.createElement('style');
        st.textContent = '#tab3 .c1b-old{display:none !important}' +
            '#c1bSteps{display:flex;width:100%;box-sizing:border-box;gap:8px;justify-content:center;flex-wrap:wrap;max-width:960px;margin:12px auto 0}' +
            '#c1bSteps .c1b-step{flex:1 1 0;min-width:0;min-height:44px;font-size:18px;font-weight:700;line-height:1.2;padding:4px 8px;margin:0;white-space:nowrap;border-radius:10px;cursor:pointer;' +
            'background:rgba(246,243,234,0.06);color:#f6f3ea;border:2px solid rgba(246,243,234,0.28);font-family:inherit;touch-action:manipulation}' +
            '#c1bSteps .c1b-step.done{border-color:rgba(51,204,153,0.75);color:#9ff0cf}' +
            '#c1bSteps .c1b-step.on{border-color:#ffe066;background:rgba(255,224,102,0.18);color:#ffe066}' +
            '#matterCanvas{max-width:960px !important}' +
            '#matterText .c1b-sep{border:0;border-top:2px dashed rgba(246,243,234,0.25);margin:10px 0}';
        document.head.appendChild(st);
        const old = Array.from(document.querySelectorAll('#tab3 button[onclick*="switchMatter"]')).map(b => b.parentElement)[0];
        if (old) old.classList.add('c1b-old');
        const row = document.createElement('div'); row.id = 'c1bSteps';
        STEP_LBL.forEach((l, i) => {
            const b = document.createElement('button'); b.type = 'button'; b.className = 'c1b-step';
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
    const origSwitch = window.switchMatter;
    function setText() {
        if (typeof origSwitch !== 'function') return;
        const mode = STEP_TEXT[S.step - 1];
        try {
            if (mode !== 'both') { origSwitch(mode); return; }
            const el = document.getElementById('matterText'); if (!el) return;
            origSwitch('pure'); const a = el.innerHTML;
            origSwitch('mix'); const b = el.innerHTML;
            el.innerHTML = '<div>' + a + '</div><hr class="c1b-sep"><div>' + b + '</div>';
        } catch (e) { }
    }

    window.switchMatter = function (type) {
        if (S.langRefresh) { setText(); return; }
        playStep(type === 'mix' ? 3 : 1);
    };
    const origLang = window.setLang;
    if (typeof origLang === 'function') {
        window.setLang = function () { S.langRefresh = true; try { return origLang.apply(this, arguments); } finally { S.langRefresh = false; } };
    }

    window.renderMatterCanvas = function () {
        const cv = document.getElementById('matterCanvas'); if (!cv) return;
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

    window.c1BoilPlay = playStep;
    window.C1Boil = { W, H, DUR, S, play: playStep, isDone: n => S.step === n && !S.playing && S.doneStep === n, tempW, tempS, tauNow };

    buildButtons();
    initZoom();
    if (typeof activeTabId !== 'undefined' && activeTabId === 'tab3') playStep(1);
})();
