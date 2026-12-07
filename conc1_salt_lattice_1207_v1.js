/* conc1_salt_lattice_1207_v1.js
 * concerntration_1.html「分離與純化」分頁右側微觀畫布 #sepMicroCanvas（300×500）。
 * 重新定義全域 sepDrawMicroView(ctx)：由頁面原本的主迴圈 renderSepCanvas 每格呼叫，
 * 本檔不開自己的 requestAnimationFrame。
 * 老師 2026-12-07：拿掉外框；氯化鈉改成整齊的 3D 岩鹽堆疊（Na⁺／Cl⁻ 三方向交錯），
 * 溶解時由邊角、外層的離子先被水分子包圍拉走；結晶時離子由下往上重新排回晶格。
 * 化學：NaCl 是離子化合物，沒有 NaCl 分子；溶解是物理變化，離子沒有消失。
 * Na⁺ 由水分子的 O 端（帶部分負電）朝向；Cl⁻ 由水分子的 H 端（帶部分正電）朝向。
 */
(function () {
    'use strict';
    const W = 300, H = 500;
    const N = 4;                 // 4×4×4 = 64 個離子（Na⁺ 32、Cl⁻ 32）
    const D = 42;                // 相鄰離子中心距離（px）
    const R_CL = 15.6;           // Cl⁻ 半徑（181 pm）
    const R_NA = 10.4;            // Na⁺ 半徑（102 pm），約 Cl⁻ 的 1/1.5
    const R_O = 6.4, R_H = 3.7, BOND = 8.4, HALF_HOH = 52.25 * Math.PI / 180; // H–O–H 104.5°
    const LAT_CX = 150, LAT_CY = 248;
    const YAW = -22 * Math.PI / 180, PITCH = 17 * Math.PI / 180, PERSP = 900;
    const COL = {
        Na: {hi: '#e6fdff', base: '#55e9ff', dark: '#0b6f86'},
        Cl: {hi: '#e9ffef', base: '#4ade80', dark: '#166534'}
    };
    const FONT = '"Noto Sans TC", sans-serif';

    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
    const lerp = (a, b, t) => a + (b - a) * t;
    function rand(i, salt) {
        const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
        return s - Math.floor(s);
    }
    function trx(zh, en) { return typeof tr === 'function' ? tr(zh, en) : zh; }

    // ---------- 3D 投影（正交＋輕微透視） ----------
    const cy = Math.cos(YAW), sy = Math.sin(YAW), cp = Math.cos(PITCH), sp = Math.sin(PITCH);
    function project(x, y, z, cx, cyy, scale) {
        const x1 = x * cy + z * sy;
        const z1 = -x * sy + z * cy;
        const y2 = y * cp - z1 * sp;
        const z2 = y * sp + z1 * cp;           // 越大越靠近觀看者
        const f = PERSP / (PERSP - z2 * scale);
        return {x: cx + x1 * scale * f, y: cyy - y2 * scale * f, z: z2 * scale, f};
    }

    // ---------- 晶格資料 ----------
    const ions = [];
    (function buildLattice() {
        let idx = 0;
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
            const type = (i + j + k) % 2 === 0 ? 'Cl' : 'Na';
            const bc = (i === 0 || i === N - 1) + (j === 0 || j === N - 1) + (k === 0 || k === N - 1);
            const layer = Math.min(i, N - 1 - i, j, N - 1 - j, k, N - 1 - k);
            ions.push({
                idx, i, j, k, type, bc, layer,
                lx: (i - (N - 1) / 2) * D, ly: (j - (N - 1) / 2) * D, lz: (k - (N - 1) / 2) * D,
                phase: rand(idx, 3) * Math.PI * 2
            });
            idx++;
        }
        // 溶解順序：外層先於內層；同一層裡角 → 稜 → 面；加一點亂數
        const order = ions.slice().sort((a, b) =>
            (a.layer * 10 + (3 - a.bc) * 3 + rand(a.idx, 7) * 2.6) -
            (b.layer * 10 + (3 - b.bc) * 3 + rand(b.idx, 7) * 2.6));
        order.forEach((ion, r) => { ion.relRank = r; ion.tRelease = .07 + .70 * r / (ions.length - 1); });
        // 結晶順序：由下往上、由後往前
        const build = ions.slice().sort((a, b) =>
            (a.j * 1000 + a.k * 30 + (a.type === 'Cl' ? 0 : 5) + a.i) -
            (b.j * 1000 + b.k * 30 + (b.type === 'Cl' ? 0 : 5) + b.i));
        build.forEach((ion, r) => { ion.tBuild = .04 + .76 * r / (ions.length - 1); });
        ions.forEach(ion => { ion.lat = project(ion.lx, ion.ly, ion.lz, LAT_CX, LAT_CY, 1); });

        // 分散後的位置：比畫面大的 8×8 抖動網格（先被拉走的角、稜離子走得最遠，
        // 會漂出放大鏡視窗＝散布到整杯水中；後溶解的留在視窗內），深度亂數
        const cells = [];
        for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
            cells.push({
                x: -52 + c * 58 + (rand(r, 14) - .5) * 30 + (rand(r * 8 + c, 11) - .5) * 30,
                y: 52 + r * 60 + (rand(r * 8 + c, 12) - .5) * 34,
                z: (rand(r * 8 + c, 13) - .5) * 150,
                used: false
            });
        }
        order.forEach(ion => {
            let dx = ion.lat.x - LAT_CX, dy = ion.lat.y - LAT_CY;
            if (Math.hypot(dx, dy) < 4) { dx = rand(ion.idx, 9) - .5; dy = rand(ion.idx, 10) - .5; }
            const len = Math.hypot(dx, dy) || 1;
            const reach = 250 - ion.relRank * 2.9;
            const ideal = {x: LAT_CX + dx / len * reach, y: LAT_CY + dy / len * reach * 1.15};
            let best = null, bd = Infinity;
            cells.forEach(cell => {
                if (cell.used) return;
                const d2 = Math.hypot(cell.x - ideal.x, cell.y - ideal.y);
                if (d2 < bd) { bd = d2; best = cell; }
            });
            best.used = true;
            ion.disp = {x: best.x, y: best.y, z: best.z};
            ion.outAng = Math.atan2(dy, dx);
        });
    })();

    // ---------- 繪圖小工具 ----------
    function ball(ctx, x, y, r, type, alpha, labelSize) {
        const c = COL[type];
        ctx.save();
        ctx.globalAlpha *= alpha;
        const g = ctx.createRadialGradient(x - r * .38, y - r * .42, r * .08, x, y, r * 1.02);
        g.addColorStop(0, c.hi);
        g.addColorStop(.32, c.base);
        g.addColorStop(.78, c.base);
        g.addColorStop(1, c.dark);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(4,20,16,.55)';
        ctx.stroke();
        if (labelSize) {
            ctx.fillStyle = '#062019';
            ctx.font = '900 ' + labelSize.toFixed(1) + 'px "JetBrains Mono", ' + FONT;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(type === 'Na' ? 'Na⁺' : 'Cl⁻', x, y + labelSize * .06);
        }
        ctx.restore();
    }

    function atom(ctx, x, y, r, hi, base, dark) {
        const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
        g.addColorStop(0, hi); g.addColorStop(.45, base); g.addColorStop(1, dark);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }

    // 水分子：O 在 (ox,oy)，兩個 H 以 dirAng 為角平分線、夾角 104.5°
    function water(ctx, ox, oy, dirAng, s, alpha) {
        if (alpha <= .01) return;
        ctx.save();
        ctx.globalAlpha *= alpha;
        const h1 = {x: ox + Math.cos(dirAng - HALF_HOH) * BOND * s, y: oy + Math.sin(dirAng - HALF_HOH) * BOND * s};
        const h2 = {x: ox + Math.cos(dirAng + HALF_HOH) * BOND * s, y: oy + Math.sin(dirAng + HALF_HOH) * BOND * s};
        atom(ctx, ox, oy, R_O * s, '#ffd6ea', '#f472b6', '#9d174d');
        atom(ctx, h1.x, h1.y, R_H * s, '#ffffff', '#f2ecd9', '#9ca3af');
        atom(ctx, h2.x, h2.y, R_H * s, '#ffffff', '#f2ecd9', '#9ca3af');
        ctx.restore();
    }

    // 指向離子的水分子：Na⁺ → O 端朝向；Cl⁻ → 一個 H 朝向
    function hydWater(ctx, ix, iy, ionR, type, ang, s, alpha, extra) {
        const ux = Math.cos(ang), uy = Math.sin(ang);
        if (type === 'Na') {
            const d = ionR + R_O * s * .95 + extra;
            water(ctx, ix + ux * d, iy + uy * d, ang, s, alpha);
        } else {
            const d = ionR + R_H * s * .9 + extra;          // 朝向 Cl⁻ 的那個 H
            const hx = ix + ux * d, hy = iy + uy * d;
            const ox = hx + ux * BOND * s, oy = hy + uy * BOND * s;
            water(ctx, ox, oy, ang + Math.PI + HALF_HOH, s, alpha);
        }
    }

    function wrapLines(ctx, text, maxW) {
        if (ctx.measureText(text).width <= maxW) return [text];
        const m = text.match(/^(.+?[，：；,:;])\s*(.+)$/);
        if (m && ctx.measureText(m[1]).width <= maxW && ctx.measureText(m[2]).width <= maxW) return [m[1], m[2]];
        const tokens = text.match(/[⺀-鿿＀-￯][，。：；、）]?|[^\s⺀-鿿＀-￯]+\s*|\s+/g) || [text];
        const lines = [];
        let cur = '';
        tokens.forEach(t => {
            if (cur && ctx.measureText((cur + t).trimEnd()).width > maxW) { lines.push(cur.trimEnd()); cur = t.trimStart(); }
            else cur += t;
        });
        if (cur.trim()) lines.push(cur.trimEnd());
        return lines;
    }

    // 文字：先試 base 字級、最多 maxLines 行；放不下才縮字（不低於 minSize）
    function fitText(ctx, text, maxW, base, minSize, maxLines, weight) {
        for (let s = base; s >= minSize; s--) {
            ctx.font = weight + ' ' + s + 'px ' + FONT;
            const lines = wrapLines(ctx, text, maxW);
            if (lines.length <= maxLines) return {size: s, lines};
        }
        ctx.font = weight + ' ' + minSize + 'px ' + FONT;
        return {size: minSize, lines: wrapLines(ctx, text, maxW)};
    }

    function drawTextBlock(ctx, text, x, yTop, color, opts) {
        const o = Object.assign({maxW: 280, base: 22, min: 18, maxLines: 2, weight: '800', pill: false, alpha: 1}, opts || {});
        const f = fitText(ctx, text, o.maxW, o.base, o.min, o.maxLines, o.weight);
        const lh = Math.round(f.size * 1.22);
        ctx.save();
        ctx.globalAlpha *= o.alpha;
        ctx.font = o.weight + ' ' + f.size + 'px ' + FONT;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (o.pill) {
            const wmax = Math.max(...f.lines.map(l => ctx.measureText(l).width));
            ctx.fillStyle = 'rgba(8,22,18,.78)';
            const bx = x - wmax / 2 - 10, by = yTop - 3, bw = wmax + 20, bh = lh * f.lines.length + 6;
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 12); else ctx.rect(bx, by, bw, bh);
            ctx.fill();
        }
        ctx.fillStyle = color;
        f.lines.forEach((l, n) => ctx.fillText(l, x, yTop + lh * (n + .5)));
        ctx.restore();
        return yTop + lh * f.lines.length;
    }

    function drawLegend(ctx, y, withWater) {
        ctx.save();
        ctx.font = '800 22px ' + FONT;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        const items = [
            {w: 20, label: 'Na⁺', draw: (x) => ball(ctx, x + 10, y, 9.5, 'Na', 1, 0)},
            {w: 28, label: 'Cl⁻', draw: (x) => ball(ctx, x + 14, y, 14, 'Cl', 1, 0)}
        ];
        if (withWater) items.push({w: 24, label: 'H₂O', draw: (x) => water(ctx, x + 12, y - 2, Math.PI / 2, 1.05, 1)});
        const gap = 8, sep = 18;
        const widths = items.map(it => it.w + gap + ctx.measureText(it.label).width);
        let x = W / 2 - (widths.reduce((a, b) => a + b, 0) + sep * (items.length - 1)) / 2;
        items.forEach((it, n) => {
            it.draw(x);
            ctx.fillStyle = '#f2ecd9';
            ctx.font = '800 22px ' + FONT;
            ctx.fillText(it.label, x + it.w + gap, y + 1);
            x += widths[n] + sep;
        });
        ctx.restore();
    }

    // 依深度由後往前畫；標籤只在不會被前面的球蓋住時才畫
    function paint(ctx, items) {
        items.sort((a, b) => a.z - b.z || b.y - a.y);
        for (let n = 0; n < items.length; n++) {
            const it = items[n];
            let lab = it.label;
            if (lab) {
                for (let m = n + 1; m < items.length; m++) {
                    const o = items[m];
                    if (!o.r || o.alpha < .3) continue;
                    if (Math.hypot(o.x - it.x, o.y - it.y) < o.r + it.r * .95 + 1) { lab = 0; break; }
                }
            }
            if (it.pre) it.pre(ctx);
            if (it.r) ball(ctx, it.x, it.y, it.r, it.type, it.alpha, lab);
            if (it.post) it.post(ctx);
        }
    }

    const labelFor = (type, r) => type === 'Na' ? Math.max(8.5, r * .98) : Math.max(10, r * .8);

    // ---------- 背景水分子（自由移動） ----------
    const bulk = Array.from({length: 16}, (_, n) => {
        const side = n % 4;
        return {
            x: side === 0 ? 22 + rand(n, 21) * 40 : side === 1 ? 238 + rand(n, 21) * 40 : 30 + rand(n, 22) * 240,
            y: side < 2 ? 100 + rand(n, 23) * 320 : side === 2 ? 92 + rand(n, 24) * 28 : 388 + rand(n, 24) * 40,
            z: (rand(n, 25) - .5) * 160,
            ang: rand(n, 26) * Math.PI * 2,
            phase: rand(n, 27) * Math.PI * 2
        };
    });

    // ---------- 狀態（步驟切換／重設偵測、溶解顯示進度） ----------
    const st = {lastParticles: null, lastStep: null, lastTime: null, disp: 0, t4: 0};
    window.C1SaltLattice = st; // 方便驗證用：可直接設 st.disp

    function bg(ctx) {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#17342c');
        g.addColorStop(1, '#0b1a15');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
    }

    // ---------- 步驟 1：溶解 ----------
    const SC_TOP = 66, SC_BOT = 452;
    const edgeFade = (x, y) => clamp(Math.min(x + 8, W + 8 - x, y - SC_TOP + 4, SC_BOT + 4 - y) / 22, 0, 1);
    function step1(ctx, s, time) {
        const items = [];
        ctx.save();
        ctx.beginPath(); ctx.rect(0, SC_TOP, W, SC_BOT - SC_TOP); ctx.clip();
        bulk.forEach((b, n) => {
            const x = b.x + Math.sin(time * .9 + b.phase) * 5;
            const y = b.y + Math.cos(time * .7 + b.phase) * 4;
            const ang = b.ang + Math.sin(time * .6 + b.phase) * .5;
            const f = PERSP / (PERSP - b.z);
            items.push({z: b.z, y, pre: c => water(c, x, y, ang, .95 * f, .85)});
        });
        ions.forEach(ion => {
            const a = smooth((s - (ion.tRelease - .09)) / .09);     // 水分子靠近
            const m = smooth((s - ion.tRelease) / .2);               // 被拉離晶格、散開
            const vib = (1 - m) * .7;
            const lx = ion.lat.x + Math.sin(time * 7 + ion.phase) * vib;
            const ly = ion.lat.y + Math.cos(time * 6 + ion.phase) * vib;
            const dz = ion.disp.z, f = PERSP / (PERSP - dz);
            const dx = ion.disp.x + Math.sin(time * .8 + ion.phase) * 4 * m;
            const dy = ion.disp.y + Math.cos(time * .7 + ion.phase) * 3 * m;
            // 從晶格拉出時先沿外向方向移一小段，再飄到分散位置
            const pull = Math.sin(Math.PI * clamp(m, 0, 1)) * 14;
            const x = lerp(lx, dx, m) + Math.cos(ion.outAng) * pull;
            const y = lerp(ly, dy, m) + Math.sin(ion.outAng) * pull;
            const z = lerp(ion.lat.z, dz, m);
            const sc = lerp(ion.lat.f, .8 * f, m);
            const r = (ion.type === 'Na' ? R_NA : R_CL) * sc;
            const nW = 4;
            const ws = lerp(.95, .82, m) * sc / Math.max(.6, sc);
            const fade = lerp(1, edgeFade(x, y), m);
            const pre = a > .01 ? c => {
                const base = ion.outAng + time * .25 * m;
                const fan = lerp(.38, 1, m);
                for (let q = 0; q < nW; q++) {
                    const ang = base + (q - (nW - 1) / 2) * (Math.PI * 2 / nW) * fan;
                    hydWater(c, x, y, r, ion.type, ang, ws * .9, a * fade, (1 - a) * 46);
                }
            } : null;
            // 還在晶格裡、尚未被包圍的離子：深度用晶格深度；水分子畫在離子之前
            items.push({z, x, y, r, type: ion.type, alpha: fade, label: labelFor(ion.type, r), pre});
        });
        paint(ctx, items);
        ctx.restore();
    }

    // ---------- 步驟 4：結晶（由下往上一顆顆歸位） ----------
    function step4(ctx, b, time) {
        const items = [];
        // 剩下的少量水分子往上蒸發離開
        bulk.forEach((w, n) => {
            const e = smooth(b * 3.2 - (n % 8) * .08);
            if (e >= 1) return;
            const x = w.x + Math.sin(time + w.phase) * 4;
            const y = w.y - e * 120;
            items.push({z: w.z, y, pre: c => water(c, x, y, w.ang + time * .4, .9, (1 - e) * .8)});
        });
        ions.forEach(ion => {
            const m = smooth((b - ion.tBuild) / .14);
            const f = PERSP / (PERSP - ion.disp.z);
            const sx = LAT_CX + (ion.disp.x - LAT_CX) * .55 + Math.sin(time * .9 + ion.phase) * 4 * (1 - m);
            const sy2 = LAT_CY + (ion.disp.y - LAT_CY) * .6 + Math.cos(time * .8 + ion.phase) * 3 * (1 - m);
            const vib = m * .6;
            const x = lerp(sx, ion.lat.x, m) + Math.sin(time * 7 + ion.phase) * vib;
            const y = lerp(sy2, ion.lat.y, m) - Math.sin(Math.PI * m) * 10 + Math.cos(time * 6 + ion.phase) * vib;
            const z = lerp(ion.disp.z, ion.lat.z, m);
            const sc = lerp(.8 * f, ion.lat.f, m);
            const r = (ion.type === 'Na' ? R_NA : R_CL) * sc;
            items.push({z, x, y, r, type: ion.type, alpha: 1, label: labelFor(ion.type, r)});
        });
        paint(ctx, items);
        const cap = smooth((b - .86) / .1);
        if (cap > 0) drawTextBlock(ctx, trx('規則排列的食鹽晶體', 'Ordered salt crystal'), 150, 392, '#fde047', {weight: '900', alpha: cap});
    }

    // ---------- 步驟 2：過濾 ----------
    const pores = [38, 82, 126, 170, 214, 258];
    function step2(ctx, time) {
        const pour = sepLab.filterProgress;
        const passage = typeof sepFiltrateProgress === 'function' ? sepFiltrateProgress() : pour;
        const FY = 236;
        // 濾紙：有孔隙的橫條（不是框）
        ctx.save();
        ctx.strokeStyle = '#f2ecd9';
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        let x0 = 18;
        pores.forEach(px => {
            ctx.beginPath(); ctx.moveTo(x0, FY); ctx.lineTo(px - 15, FY); ctx.stroke();
            x0 = px + 15;
        });
        ctx.beginPath(); ctx.moveTo(x0, FY); ctx.lineTo(282, FY); ctx.stroke();
        ctx.restore();
        // 細砂：比孔隙大，被截留在濾紙上
        for (let i = 0; i < 11; i++) {
            const t = clamp(pour * 2.15 - i * .045, 0, 1);
            const st0 = {x: 42 + (i % 6) * 41, y: 90 + (i % 3) * 22};
            const end = i < 6 ? {x: 38 + i * 44 + 22, y: FY - 18} : {x: 60 + (i - 6) * 44 + 22, y: FY - 42};
            if (i === 5) end.x = 270;
            const gx = lerp(st0.x, end.x, smooth(t)), gy = lerp(st0.y, end.y, smooth(t));
            ctx.save();
            ctx.translate(gx, gy);
            ctx.rotate(i * 1.3);
            const g = ctx.createRadialGradient(-5, -6, 2, 0, 0, 20);
            g.addColorStop(0, '#e5e7eb'); g.addColorStop(.5, '#9ca3af'); g.addColorStop(1, '#4b5563');
            ctx.fillStyle = g;
            ctx.beginPath();
            for (let v = 0; v < 7; v++) {
                const ang = v / 7 * Math.PI * 2;
                const rr = 15 + rand(i * 7 + v, 31) * 5;
                v ? ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr) : ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
            }
            ctx.closePath(); ctx.fill();
            ctx.restore();
        }
        // 離子與水：經孔隙通過濾紙
        const items = [];
        for (let i = 0; i < 18; i++) {
            const p = sepMicroParticles[i] || {type: i % 2 ? 'Na' : 'Cl', phase: i};
            const col = i % 6;
            const startY = 92 + (i % 3) * 26;
            const y = startY + passage * (186 + (i % 4) * 22);
            const near = 1 - clamp(Math.abs(y - FY) / 40, 0, 1);
            const xc = 38 + col * 44;
            const x = xc + Math.sin(time + p.phase) * 3 * (1 - near);
            const r = (p.type === 'Na' ? R_NA : R_CL) * .78;
            items.push({z: (i % 3) * 10 + 20, x, y, r, type: p.type, alpha: 1, label: labelFor(p.type, r)});
        }
        for (let i = 0; i < 8; i++) {
            const xc = 38 + ((i * 2 + 1) % 6) * 44;
            const y = 104 + (i % 2) * 40 + passage * (200 + (i % 3) * 25);
            const ang = rand(i, 41) * 6.28 + time * .5;
            items.push({z: 0, y, pre: c => water(c, xc + 21 + Math.sin(time + i) * 3, y, ang, .85, .9)});
        }
        paint(ctx, items);
        drawTextBlock(ctx, pour <= .001 ? trx('食鹽離子與細砂：尚未倒入', 'Salt ions and sand: not poured yet')
            : trx('細砂：被截留', 'Sand: retained'), 150, 158, '#fde047', {pill: true});
        drawTextBlock(ctx, pour <= .001 ? trx('濾紙目前乾淨', 'Filter paper is still clean')
            : trx('食鹽離子＋水：通過', 'Salt ions + water: pass'), 150, 412, '#55e9ff', {pill: true});
    }

    // ---------- 步驟 3：蒸發，離子靠近、開始析出 ----------
    const slab = [];
    for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) slab.push({i, k, type: (i + k) % 2 === 0 ? 'Cl' : 'Na'});
    slab.forEach(sl => { sl.p = project((sl.i - 1.5) * D * .85, 0, (sl.k - 1) * D * .85, 150, 372, 1); });
    function step3(ctx, hp, time) {
        const items = [];
        const wl = 18 - hp * 15;
        for (let i = 0; i < 18; i++) {
            const alpha = clamp(wl - i, 0, 1);
            if (alpha <= 0) continue;
            const p = sepMicroParticles[i] || {x: 150, y: 200, phase: i};
            const x = p.x + Math.sin(time + p.phase) * 4;
            const y = 98 + (i % 6) * 46 - (1 - alpha) * 40;
            items.push({z: -20, y, pre: c => water(c, x, y, p.phase + time * .4, .95, alpha * .9)});
        }
        const c = 1 - hp * .58;
        const naSlots = slab.filter(s2 => s2.type === 'Na'), clSlots = slab.filter(s2 => s2.type === 'Cl');
        let nNa = 0, nCl = 0;
        for (let i = 0; i < 20; i++) {
            const p = sepMicroParticles[i] || {x: 150, y: 200, phase: i, type: i % 2 ? 'Na' : 'Cl'};
            const y0 = 92 + (p.y - 95) / 315 * 230;
            let x = 150 + (p.x - 150) * c + Math.sin(time * .9 + p.phase) * 3;
            let y = 210 + (y0 - 210) * c + Math.cos(time * .8 + p.phase) * 3;
            let z = 0, sc = 1;
            const slot = i < 12 ? (p.type === 'Na' ? naSlots[nNa++] : clSlots[nCl++]) : null;
            if (slot) {
                const m = smooth((hp - (.58 + i * .028)) / .06);
                x = lerp(x, slot.p.x, m); y = lerp(y, slot.p.y, m); z = lerp(0, slot.p.z, m); sc = lerp(1, slot.p.f, m);
            }
            const r = (p.type === 'Na' ? R_NA : R_CL) * .85 * sc;
            items.push({z, x, y, r, type: p.type, alpha: 1, label: labelFor(p.type, r)});
        }
        paint(ctx, items);
    }

    // ---------- 主函式（覆蓋頁面 inline 的 sepDrawMicroView） ----------
    function sepDrawMicroViewLattice(ctx) {
        const time = sepLab.time || 0;
        const dt = st.lastTime == null ? 0 : clamp(time - st.lastTime, 0, .1);
        st.lastTime = time;
        if (st.lastParticles !== sepMicroParticles || st.lastStep !== currentStep) {
            st.lastParticles = sepMicroParticles;
            st.lastStep = currentStep;
            st.disp = currentStep === '1' ? Math.min(st.disp, sepLab.stirPhase) : 0;
            st.t4 = time;
        }
        // 溶解畫面跟著 stirPhase，但最快約 6 秒走完，讓「一層層被拉走」看得清楚
        if (sepLab.stirPhase < st.disp) st.disp = sepLab.stirPhase;
        else st.disp = Math.min(sepLab.stirPhase, st.disp + dt * .16);

        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.scale(ctx.canvas.width / W, ctx.canvas.height / H);
        bg(ctx);
        const titles = {
            '1': trx('食鹽溶解，不是消失', 'Salt dissolves; it does not vanish'),
            '2': sepLab.filterProgress <= .001
                ? trx('尚未倒入：混合物仍在原燒杯', 'Before pouring: mixture remains in source beaker')
                : trx('離子能通過濾紙孔隙', 'Ions pass through filter pores'),
            '3': trx('水變少，離子距離縮短', 'Less water; ions move closer'),
            '4': trx('離子重新排列成晶格', 'Ions reorder into a lattice')
        };
        drawTextBlock(ctx, titles[currentStep] || titles['1'], 150, 10, '#f2ecd9', {maxW: 284});

        if (currentStep === '1') { step1(ctx, st.disp, time); drawLegend(ctx, 474, true); }
        else if (currentStep === '2') { step2(ctx, time); drawLegend(ctx, 474, true); }
        else if (currentStep === '3') { step3(ctx, sepLab.heatProgress, time); drawLegend(ctx, 474, true); }
        else { step4(ctx, clamp((time - st.t4) / 7, 0, 1), time); drawLegend(ctx, 474, false); }
        ctx.restore();
    }

    window.sepDrawMicroView = sepDrawMicroViewLattice;
    try { sepDrawMicroView = sepDrawMicroViewLattice; } catch (e) { /* 全域函式宣告即 window 屬性 */ }
})();
