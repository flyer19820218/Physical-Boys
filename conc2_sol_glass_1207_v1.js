/* conc2_sol_glass_1207_v1.js ｜ concerntration_2.html 第一分頁「水溶液與飽和」器材與微觀模型精緻化（1208 refine）
 * 原則：換筆不換畫。沿用頁面 inline 的 solLab（相機 yaw／pitch／zoom、拖曳、攪拌、溶解進度與時間）、
 * projectSolPoint 投影、燒杯／水面／玻棒／晶體的世界座標與數量公式；只重新定義「怎麼畫」的全域函式。
 * 本檔不開 requestAnimationFrame，由頁面原本的 initializeSolLab → animate 每格呼叫 drawSolMacro／drawSolMicro。
 *
 * 覆寫的全域函式（頁面 inline 版本保留不刪，本檔載入後取代）：
 *   drawSolTable   實驗桌：桌面四角、格線、桌腳座標不變；改成深綠石材＋斑點＋燈光暈＋台面厚度邊
 *   drawSolCube    糖晶粒：同位置、同大小；改成有稜角的半透明 3D 晶粒（溶解越多越小、邊角越圓）
 *   drawSolMacro   燒杯：外徑／內徑／杯口／杯底／水面座標不變；玻璃內外壁、外翻杯唇＋杯嘴、刻度（水面對齊 100 mL）、
 *                  厚玻璃底、高光條、邊緣折射暗帶、液面橢圓＋彎月面、液體越深越濃（橘色＝溶解量模型標記，語意不變）、
 *                  杯底陰影；玻棒（同端點）改成玻璃質感，水下段較淡＋穿過水面的小漣漪；黃色握點同位置同半徑。
 *                  底部說明字由 19px 放大到 22px（英文放不下時自動兩行）。
 *   drawSolMicro   微觀：拿掉虛線框；蔗糖是「分子」——晶體為整齊 3D 堆疊的分子晶體（每格一整顆蔗糖分子），
 *                  溶解時整顆分子離開晶體分散到水中（不拆成離子，與食鹽對比）；水分子 V 形（H–O–H 104.5°）；
 *                  溶解分子數＝溶解量／12g × 36（與原本「溶解量越多、粒子越多」的比例語意相同），字 ≥ 22px。
 * 老師講解劇本 concerntration_2_tour_1207_v1.js 用到的 setSugarState、toggleSolAutoStir、resetSolExperiment、
 * solLab.progress／autoStir 都沒有改。
 */
(function () {
    'use strict';
    if (typeof solLab === 'undefined' || typeof projectSolPoint !== 'function') return;
    const TAU = Math.PI * 2;
    const P = projectSolPoint;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const lerp = (a, b, t) => a + (b - a) * t;
    const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
    const FONT = '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    const trx = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);
    function rand(i, salt) { const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return s - Math.floor(s); }
    const setGlobal = (name, fn) => { window[name] = fn; };

    /* ───────── 小工具 ───────── */
    function ringPts(n, fn) {
        const out = new Array(n);
        for (let i = 0; i < n; i++) {
            const t = i / n * TAU, q = fn(t);
            const p = P(Math.cos(t) * q.r, q.y, Math.sin(t) * q.r);
            p.t = t; out[i] = p;
        }
        return out;
    }
    function path(ctx, pts, close) {
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        if (close) ctx.closePath();
    }
    function fillPoly(ctx, pts, style) { if (!pts || pts.length < 3) return; ctx.fillStyle = style; ctx.beginPath(); path(ctx, pts, true); ctx.fill(); }
    function strokePoly(ctx, pts, style, w, close) { if (!pts || pts.length < 2) return; ctx.strokeStyle = style; ctx.lineWidth = w; ctx.beginPath(); path(ctx, pts, close); ctx.stroke(); }
    /* 環上點分成前半圈／後半圈連續折線（前＝比環心近：depth 較小） */
    function runs(pts, cDepth) {
        const front = pts.map(p => p.depth < cDepth);
        const n = pts.length, Fr = [], Bk = [];
        let s = -1;
        for (let i = 0; i < n; i++) if (front[i] !== front[(i + n - 1) % n]) { s = i; break; }
        if (s < 0) { (front[0] ? Fr : Bk).push(pts.concat([pts[0]])); return { F: Fr, B: Bk }; }
        let cur = [pts[(s + n - 1) % n]], f = front[s];
        for (let k = 0; k < n; k++) {
            const i = (s + k) % n;
            if (front[i] !== f) { cur.push(pts[i]); (f ? Fr : Bk).push(cur); cur = [pts[(i + n - 1) % n], pts[i]]; f = front[i]; }
            else cur.push(pts[i]);
        }
        cur.push(pts[s]); (f ? Fr : Bk).push(cur);
        return { F: Fr, B: Bk };
    }
    function strokeRuns(ctx, list, style, w) {
        if (!list.length) return;
        ctx.strokeStyle = style; ctx.lineWidth = w; ctx.beginPath();
        list.forEach(r => path(ctx, r, false)); ctx.stroke();
    }
    function hull(points) {
        const p = points.map(q => [q.x, q.y]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        if (p.length < 3) return p.map(a => ({ x: a[0], y: a[1] }));
        const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
        const lo = [], up = [];
        for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
        for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
        up.pop(); lo.pop();
        return lo.concat(up).map(a => ({ x: a[0], y: a[1] }));
    }
    function lgrad(ctx, a, b, stops) {
        const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        stops.forEach(s => g.addColorStop(s[0], s[1]));
        return g;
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
    function fitText(ctx, text, maxW, base, minSize, maxLines, weight) {
        for (let s = base; s >= minSize; s--) {
            ctx.font = weight + ' ' + s + 'px ' + FONT;
            const lines = wrapLines(ctx, text, maxW);
            if (lines.length <= maxLines) return { size: s, lines };
        }
        ctx.font = weight + ' ' + minSize + 'px ' + FONT;
        return { size: minSize, lines: wrapLines(ctx, text, maxW) };
    }

    /* ───────── 實驗桌（四角、格線、桌腳座標同原本） ───────── */
    const SPECKS = [];
    for (let i = 0; i < 260; i++) SPECKS.push({ x: -305 + rand(i, 801) * 610, z: -198 + rand(i, 802) * 386, k: rand(i, 803) });
    setGlobal('drawSolTable', function (ctx) {
        const corners = [
            P(-315, 0, -205), P(315, 0, -205),
            P(315, 0, 195), P(-315, 0, 195)
        ];
        // 1208 refine：台面厚度（前側兩邊，深色石材）
        const edge = [P(-315, 9, -205), P(315, 9, -205), P(315, 9, 195), P(-315, 9, 195)];
        ctx.save();
        ctx.lineJoin = 'round';
        for (let i = 0; i < 4; i++) {
            const j = (i + 1) % 4;
            const quad = [corners[i], corners[j], edge[j], edge[i]];
            fillPoly(ctx, quad, i % 2 ? '#16322b' : '#1b3a32');
        }
        // 桌腳（同原本座標，改成帶明暗的金屬方管）
        [[-270, 150], [270, 150], [-270, -145], [270, -145]].forEach(([x, z]) => {
            const top = P(x, 4, z), bottom = P(x, 88, z);
            const w = 16 * bottom.scale;
            ctx.lineCap = 'round';
            ctx.strokeStyle = 'rgba(120,156,144,.55)'; ctx.lineWidth = w;
            ctx.beginPath(); ctx.moveTo(top.x, top.y); ctx.lineTo(bottom.x, bottom.y); ctx.stroke();
            ctx.strokeStyle = 'rgba(205,232,222,.35)'; ctx.lineWidth = w * .28;
            ctx.beginPath(); ctx.moveTo(top.x - w * .22, top.y); ctx.lineTo(bottom.x - w * .22, bottom.y); ctx.stroke();
        });
        // 台面（石材漸層＋燈光暈）
        let far = corners[0], near = corners[0];
        corners.forEach(p => { if (p.depth > far.depth) far = p; if (p.depth < near.depth) near = p; });
        ctx.beginPath(); path(ctx, corners, true);
        ctx.fillStyle = lgrad(ctx, far, near, [[0, '#1f4238'], [.55, '#2a5246'], [1, '#335d50']]);
        ctx.fill();
        ctx.save();
        ctx.clip();
        const pool = P(0, 0, -20);
        const g = ctx.createRadialGradient(pool.x, pool.y, 6, pool.x, pool.y, 330 * pool.scale);
        g.addColorStop(0, 'rgba(205,245,228,.16)'); g.addColorStop(1, 'rgba(205,245,228,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.fillStyle = 'rgba(215,240,230,.16)'; ctx.beginPath();
        SPECKS.forEach(s => { if (s.k < .5) { const p = P(s.x, -.2, s.z); ctx.rect(p.x, p.y, 1.3, 1.3); } }); ctx.fill();
        ctx.fillStyle = 'rgba(8,28,22,.30)'; ctx.beginPath();
        SPECKS.forEach(s => { if (s.k >= .5) { const p = P(s.x, -.2, s.z); ctx.rect(p.x, p.y, 1.4, 1.4); } }); ctx.fill();
        // 原本的格線（同座標，淡一些，像桌面上的刻線）
        ctx.strokeStyle = 'rgba(85,233,255,.08)';
        ctx.lineWidth = 1;
        for (let x = -280; x <= 280; x += 70) {
            const a = P(x, -1, -195), b = P(x, -1, 185);
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
        for (let z = -175; z <= 175; z += 55) {
            const a = P(-305, -1, z), b = P(305, -1, z);
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
        ctx.restore();
        strokePoly(ctx, corners, 'rgba(178,222,205,.62)', 1.6, true);
        ctx.restore();
    });

    /* ───────── 糖晶粒：有稜角的半透明 3D 晶粒（同位置、同大小） ───────── */
    function roundPoly(ctx, pts, rad) {
        const n = pts.length;
        ctx.beginPath();
        if (rad <= .2) { path(ctx, pts, true); return; }
        for (let i = 0; i < n; i++) {
            const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n];
            const m1 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
            const lim = Math.min(Math.hypot(b.x - a.x, b.y - a.y), Math.hypot(c.x - b.x, c.y - b.y)) * .5;
            if (i === 0) ctx.moveTo(m1.x, m1.y);
            ctx.arcTo(b.x, b.y, c.x, c.y, Math.min(rad, lim));
        }
        ctx.closePath();
    }
    // 晶粒局部頂點：略斜的單斜晶（蔗糖晶體的樣子），每顆比例、轉角不同
    const BOX = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
    const FACES = [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [3, 2, 6, 7], [0, 3, 7, 4], [1, 5, 6, 2]];
    const FACE_N = [[0, 0, -1], [0, 0, 1], [0, -1, 0], [0, 1, 0], [-1, 0, 0], [1, 0, 0]];
    function drawGrain(ctx, x, y, z, size, alpha, seed, roundK, spin) {
        const s = size * .5;
        const ax = s * (.95 + rand(seed, 1) * .35), ay = s * (.62 + rand(seed, 2) * .25), az = s * (.7 + rand(seed, 3) * .3);
        const yaw = rand(seed, 4) * TAU + (spin || 0), tilt = (rand(seed, 5) - .5) * .7, shear = .28;
        const cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt);
        const tf = v => {
            let lx = v[0] * ax + v[1] * ay * shear, ly = v[1] * ay, lz = v[2] * az;
            const ly2 = ly * ct - lz * st, lz2 = ly * st + lz * ct;
            return [lx * cy - lz2 * sy, ly2, lx * sy + lz2 * cy];
        };
        const pts = BOX.map(v => { const w = tf(v); return P(x + w[0], y + w[1], z + w[2]); });
        const cP = P(x, y, z);
        const faces = FACES.map((f, i) => {
            const nrm = tf(FACE_N[i]);
            return { f, i, depth: f.reduce((a, k) => a + pts[k].depth, 0) / 4, ny: nrm[1] / (Math.hypot(nrm[0], nrm[1], nrm[2]) || 1), nx: nrm[0] };
        }).sort((a, b) => b.depth - a.depth);
        const rad = roundK * Math.max(1.2, size * cP.scale * .32);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.lineJoin = 'round';
        faces.forEach(fc => {
            const poly = fc.f.map(k => pts[k]);
            const isFront = fc.depth <= cP.depth;
            // 頂面（ny<0 朝上）最亮；側面依朝向明暗；背面只淡淡透出
            const lit = clamp(.55 - fc.ny * .45 + fc.nx * .12, .15, 1);
            const a = isFront ? .30 + lit * .42 : .14;
            roundPoly(ctx, poly, rad);
            ctx.fillStyle = `rgba(${Math.round(236 + lit * 19)},${Math.round(232 + lit * 22)},${Math.round(212 + lit * 36)},${a.toFixed(3)})`;
            ctx.fill();
            ctx.strokeStyle = isFront ? 'rgba(255,253,236,.92)' : 'rgba(253,224,71,.30)';
            ctx.lineWidth = isFront ? 1.1 : .8;
            ctx.stroke();
        });
        // 稜角亮點（變圓後亮點變柔）
        const top = pts.reduce((b, p) => (p.y < b.y ? p : b), pts[0]);
        ctx.fillStyle = `rgba(255,255,255,${(.85 - roundK * .4).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(top.x + 1, top.y + 1.4, Math.max(.9, size * cP.scale * .09), 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(253,224,71,.55)'; ctx.lineWidth = .9;
        roundPoly(ctx, hull(pts), rad); ctx.stroke();
        ctx.restore();
    }
    setGlobal('drawSolCube', function (ctx, x, y, z, size, alpha) { drawGrain(ctx, x, y, z, size, alpha, 0, 0, 0); });

    /* ───────── 燒杯（座標同原本） ───────── */
    const topY = -238, bottomY = -22, waterY = -154;
    const topRadius = 126, bottomRadius = 114, innerTopRadius = 117, innerBottomRadius = 106;
    const floorY = bottomY - 8;                    // 原本液體底環高度＝厚玻璃底上緣
    const rOut = y => bottomRadius + (topRadius - bottomRadius) * (y - bottomY) / (topY - bottomY);
    const rIn = y => innerBottomRadius + (innerTopRadius - innerBottomRadius) * (y - (bottomY - 5)) / ((topY + 3) - (bottomY - 5));
    const SPOUT = { len: 22, up: 5, w: .2 };
    const bump = t => Math.exp(-Math.pow(Math.atan2(Math.sin(t), Math.cos(t)) / SPOUT.w, 2));
    const mlY = ml => floorY + (waterY - floorY) * ml / 100;   // 水面剛好對齊 100 mL
    const N = 72;

    function shadow(ctx) {
        // 杯底陰影：桌面上（y=0）略往右後偏的三層柔和橢圓
        [[1.42, .06], [1.24, .08], [1.08, .11]].forEach(([k, a]) => {
            const r = [];
            for (let i = 0; i < 40; i++) { const t = i / 40 * TAU; r.push(P(Math.cos(t) * bottomRadius * k + 10, 0, Math.sin(t) * bottomRadius * k + 8)); }
            fillPoly(ctx, r, `rgba(3,18,13,${a})`);
        });
    }

    function drawRod(ctx, a, b, alpha, w) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.lineCap = 'round';
        const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
        ctx.strokeStyle = 'rgba(190,236,246,.55)'; ctx.lineWidth = w;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.strokeStyle = 'rgba(236,252,255,.75)'; ctx.lineWidth = w * .55;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.strokeStyle = 'rgba(85,233,255,.55)'; ctx.lineWidth = Math.max(1, w * .16);
        ctx.beginPath(); ctx.moveTo(a.x + nx * w * .3, a.y + ny * w * .3); ctx.lineTo(b.x + nx * w * .3, b.y + ny * w * .3); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = Math.max(1, w * .16);
        ctx.beginPath(); ctx.moveTo(a.x - nx * w * .22, a.y - ny * w * .22); ctx.lineTo(b.x - nx * w * .22, b.y - ny * w * .22); ctx.stroke();
        ctx.restore();
    }

    setGlobal('drawSolMacro', function () {
        const canvas = document.getElementById('solMacroCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const bg = ctx.createRadialGradient(340, 230, 30, 340, 250, 430);
        bg.addColorStop(0, '#17493c'); bg.addColorStop(.58, '#0d2c25'); bg.addColorStop(1, '#071812');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, canvas.width, canvas.height);
        drawSolTable(ctx);
        shadow(ctx);

        /* 杯身幾何 */
        const top = ringPts(N, t => ({ r: topRadius + SPOUT.len * bump(t), y: topY - SPOUT.up * bump(t) }));
        const topIn = ringPts(N, t => ({ r: innerTopRadius + SPOUT.len * .85 * bump(t), y: topY + 3 - SPOUT.up * .85 * bump(t) }));
        const lip = ringPts(N, t => ({ r: topRadius + 4 + SPOUT.len * .6 * bump(t), y: topY + 7 - SPOUT.up * .5 * bump(t) }));
        const bot = ringPts(N, () => ({ r: bottomRadius, y: bottomY }));
        const heel = ringPts(N, () => ({ r: bottomRadius - 2.5, y: bottomY + 2 }));
        const flo = ringPts(N, () => ({ r: innerBottomRadius - 2, y: floorY }));
        const cT = P(0, topY, 0), cB = P(0, bottomY, 0), cF = P(0, floorY, 0), cMid = P(0, (topY + bottomY) / 2, 0);
        const topR = runs(top, cT.depth), inR = runs(topIn, cT.depth), lipR = runs(lip, cT.depth);
        const botR = runs(bot, cB.depth), heelR = runs(heel, cB.depth), floR = runs(flo, cF.depth);
        const body = hull(top.concat(bot));
        // 面向相機的角度、畫面左右輪廓角度
        const mid = ringPts(N, () => ({ r: rOut((topY + bottomY) / 2), y: (topY + bottomY) / 2 }));
        let iF = 0, iL = 0, iR = 0;
        mid.forEach((p, i) => { if (p.depth < mid[iF].depth) iF = i; if (p.x < mid[iL].x) iL = i; if (p.x > mid[iR].x) iR = i; });
        const thF = mid[iF].t, thL = mid[iL].t, thR = mid[iR].t;
        const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
        const dL = Math.sign(wrap(thF - thL)) || 1, dR = Math.sign(wrap(thF - thR)) || -1;
        const at = (th, r, y) => P(Math.cos(th) * r, y, Math.sin(th) * r);
        const line = (th, rf, ya, yb) => [at(th, rf(ya), ya), at(th, rf(yb), yb)];
        const strip = (t0, t1, rf, ya, yb) => line(t0, rf, ya, yb).concat(line(t1, rf, ya, yb).reverse());
        const sL = at(thL, rOut(-130), -130), sR = at(thR, rOut(-130), -130);
        const leftTop = top.reduce((b, p) => (p.x < b.x ? p : b), top[0]);
        const rightTop = top.reduce((b, p) => (p.x > b.x && bump(p.t) < .05 ? p : b), top[0]);
        const leftBot = bot.reduce((b, p) => (p.x < b.x ? p : b), bot[0]);
        const rightBot = bot.reduce((b, p) => (p.x > b.x ? p : b), bot[0]);

        ctx.save();
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        /* 1. 後層：杯身淡色、後半圈杯口、厚玻璃底、背面刻度 */
        fillPoly(ctx, body, lgrad(ctx, sL, sR, [[0, 'rgba(223,252,255,.17)'], [.13, 'rgba(223,252,255,.05)'], [.5, 'rgba(223,252,255,.02)'], [.87, 'rgba(223,252,255,.06)'], [1, 'rgba(223,252,255,.19)']]));
        strokeRuns(ctx, botR.B, 'rgba(223,252,255,.30)', 1.4);
        strokeRuns(ctx, lipR.B, 'rgba(223,252,255,.30)', 1.3);
        strokeRuns(ctx, topR.B, 'rgba(223,252,255,.62)', 2.6);
        strokeRuns(ctx, inR.B, 'rgba(168,237,245,.34)', 1.3);
        // 厚玻璃底（外底環到內底面之間）
        fillPoly(ctx, hull(bot.concat(flo)), 'rgba(214,248,252,.10)');
        fillPoly(ctx, flo, 'rgba(214,248,252,.07)');
        strokeRuns(ctx, floR.B, 'rgba(214,248,252,.28)', 1.1);

        /* 2. 液體：液柱越深越濃；橘色＝已溶解的糖（模型標記，越多越濃） */
        const masses = solMasses();
        const dRatio = clamp(masses.dissolved / 12, 0, 1);
        const waterRadius = rOut(waterY) - 7;
        const edge = ringPts(N, () => ({ r: waterRadius, y: waterY - 2.6 }));     // 彎月面：貼壁略高
        const surf = ringPts(N, () => ({ r: waterRadius - .8, y: waterY - 1 }));
        const innerRip = ringPts(N, () => ({ r: waterRadius - 9, y: waterY }));
        const lb = ringPts(N, () => ({ r: innerBottomRadius - 2, y: floorY }));
        const pS = P(0, waterY, 0);
        const bodyL = hull(edge.concat(lb));
        fillPoly(ctx, bodyL, lgrad(ctx, pS, cF, [[0, 'rgba(56,189,248,.16)'], [.55, 'rgba(46,170,226,.26)'], [1, 'rgba(30,140,200,.40)']]));
        if (dRatio > .001) {
            const oa = .05 + dRatio * .2;
            fillPoly(ctx, bodyL, lgrad(ctx, pS, cF, [[0, `rgba(251,146,60,${(oa * .7).toFixed(3)})`], [1, `rgba(251,146,60,${oa.toFixed(3)})`]]));
        }
        const wL = at(thL, waterRadius, -90), wR = at(thR, waterRadius, -90);
        fillPoly(ctx, bodyL, lgrad(ctx, wL, wR, [[0, 'rgba(6,70,96,.26)'], [.15, 'rgba(6,70,96,0)'], [.85, 'rgba(6,70,96,0)'], [1, 'rgba(6,70,96,.28)']]));
        // 液面橢圓
        const pNear = at(thF, waterRadius, waterY), pFar = at(thF + Math.PI, waterRadius, waterY);
        fillPoly(ctx, surf, lgrad(ctx, pNear, pFar, [[0, 'rgba(56,189,248,.14)'], [.6, 'rgba(110,210,245,.22)'], [1, 'rgba(200,244,255,.34)']]));
        if (dRatio > .001) {
            const ext = solRingExtrema(surf);
            const rg = ctx.createRadialGradient(pS.x - 22 * pS.scale, pS.y - 5 * pS.scale, 4, pS.x, pS.y, Math.max(24, (ext.right.x - ext.left.x) * .56));
            rg.addColorStop(0, `rgba(251,146,60,${(.08 + dRatio * .26).toFixed(3)})`);
            rg.addColorStop(1, `rgba(251,146,60,${(.02 + dRatio * .08).toFixed(3)})`);
            fillPoly(ctx, surf, rg);
        }
        strokePoly(ctx, innerRip, 'rgba(225,250,255,.16)', 1, true);
        strokeRuns(ctx, runs(edge, pS.depth).B, 'rgba(150,236,255,.62)', 1.8);

        /* 3. 水流（同原本：水平繞玻棒旋轉） */
        if (solLab.progress > 0 && solLab.progress < .995) {
            for (let ring = 0; ring < 3; ring++) {
                const y = -74 + ring * 18;
                const phase = solLab.rodPhase * .72 + ring * 1.7;
                solEllipsePath(ctx, 0, y, 0, 48 + ring * 22, 27 + ring * 10, phase, phase + Math.PI * .92);
                ctx.strokeStyle = `rgba(150,236,255,${.34 - ring * .06})`;
                ctx.lineWidth = 2; ctx.stroke();
            }
        }

        /* 4. 糖晶粒（數量、位置、大小公式同原本） */
        const crystalCount = Math.round(masses.solid * 3.2);
        const sizeRatio = solLab.amount > 0 ? masses.solid / solLab.amount : 0;
        const crystalSize = 4.5 + 7.5 * Math.sqrt(sizeRatio);
        const roundK = clamp(1 - sizeRatio, 0, 1);
        const stirBlend = clamp(solLab.progress * 9, 0, 1);
        const settleBlend = clamp((solLab.progress - .92) / .08, 0, 1);
        const grains = [];
        for (let i = 0; i < crystalCount; i++) {
            const row = Math.floor(i / 10), col = i % 10;
            const pileX = -82 + col * 18 + (row % 2) * 7;
            const pileY = bottomY - 7 - row * 10;
            const pileZ = -24 + ((i * 37) % 48);
            const angle = i * 2.399 + solLab.rodPhase * .58;
            const radius = 24 + (i % 6) * 12;
            const orbitX = Math.cos(angle) * radius;
            const orbitZ = Math.sin(angle) * radius * .72;
            const orbitY = bottomY - 14 - (i % 3) * 5;
            const movingBlend = stirBlend * (1 - settleBlend);
            const x = pileX + (orbitX - pileX) * movingBlend;
            const y = pileY + (orbitY - pileY) * movingBlend;
            const z = pileZ + (orbitZ - pileZ) * movingBlend;
            grains.push({ i, x, y, z, d: P(x, y, z).depth });
        }
        grains.sort((a, b) => b.d - a.d).forEach(g => drawGrain(ctx, g.x, g.y, g.z, crystalSize, .95, g.i + 1, roundK, solLab.rodPhase * .3 * stirBlend * (1 - settleBlend)));

        /* 5. 玻棒（端點同原本）：水下段較淡，穿過水面處有小漣漪 */
        const sweep = Math.sin(solLab.rodPhase) * 46;
        const rb = { x: sweep * .42, y: -52, z: 4 }, rt = { x: 58 + sweep, y: -270, z: -8 };
        const rodBottom = P(rb.x, rb.y, rb.z), rodTop = P(rt.x, rt.y, rt.z);
        const k = (waterY - rb.y) / (rt.y - rb.y);
        const wx = lerp(rb.x, rt.x, k), wz = lerp(rb.z, rt.z, k);
        const rodWater = P(wx, waterY, wz);
        drawRod(ctx, rodBottom, rodWater, .62, 10);
        ctx.strokeStyle = 'rgba(150,236,255,.35)'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(rodBottom.x, rodBottom.y); ctx.lineTo(rodWater.x, rodWater.y); ctx.stroke();
        drawRod(ctx, rodWater, rodTop, 1, 10);
        solEllipsePath(ctx, wx, waterY - .5, wz, 11, 7, 0, TAU);
        ctx.strokeStyle = 'rgba(225,250,255,.7)'; ctx.lineWidth = 1.4; ctx.stroke();
        solLab.handleX = rodTop.x; solLab.handleY = rodTop.y;
        const hg = ctx.createRadialGradient(rodTop.x - 4, rodTop.y - 5, 1, rodTop.x, rodTop.y, 14);
        hg.addColorStop(0, '#fffbe0'); hg.addColorStop(.45, '#fde047'); hg.addColorStop(1, '#eab308');
        ctx.save();
        ctx.shadowColor = 'rgba(253,224,71,.55)'; ctx.shadowBlur = 12;
        ctx.fillStyle = hg; ctx.strokeStyle = '#fff7ae'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(rodTop.x, rodTop.y, 13, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.restore();

        /* 6. 液面前緣（彎月面） */
        strokeRuns(ctx, runs(edge, pS.depth).F, 'rgba(206,248,255,.92)', 2.2);

        /* 7. 前層玻璃：折射暗帶、內外壁、高光條、刻度、杯口厚度、外翻杯唇、杯嘴 */
        const ya = bottomY - 2, yb = topY + 9;
        fillPoly(ctx, strip(thL, thL + dL * .26, y => rOut(y) + .2, ya, yb), 'rgba(6,52,62,.18)');
        fillPoly(ctx, strip(thR, thR + dR * .22, y => rOut(y) + .2, ya, yb), 'rgba(6,52,62,.15)');
        const hiA = strip(thF - dL * .52, thF - dL * .66, y => rOut(y) + .3, bottomY - 20, topY + 28);
        fillPoly(ctx, hiA, lgrad(ctx, cB, cT, [[0, 'rgba(255,255,255,0)'], [.16, 'rgba(255,255,255,.40)'], [.82, 'rgba(255,255,255,.30)'], [1, 'rgba(255,255,255,0)']]));
        fillPoly(ctx, strip(thF - dR * .74, thF - dR * .8, y => rOut(y) + .3, bottomY - 40, topY + 48), 'rgba(255,255,255,.13)');
        // 內壁線（玻璃厚度）
        strokePoly(ctx, line(thL - dL * .05, rIn, floorY - 1, topY + 4), 'rgba(168,237,245,.36)', 1.3);
        strokePoly(ctx, line(thR - dR * .05, rIn, floorY - 1, topY + 4), 'rgba(168,237,245,.36)', 1.3);
        // 外輪廓
        strokePoly(ctx, [leftTop, leftBot], 'rgba(235,252,255,.86)', 3);
        strokePoly(ctx, [rightTop, rightBot], 'rgba(235,252,255,.86)', 3);
        // 杯底前緣（外底＋圓角腳跟）與內底面
        strokeRuns(ctx, botR.F, 'rgba(223,249,252,.74)', 2.6);
        strokeRuns(ctx, heelR.F, 'rgba(223,249,252,.30)', 1.2);
        strokeRuns(ctx, floR.F, 'rgba(190,240,247,.34)', 1.2);
        // 刻度（白色印刷刻度，固定印在杯身一側；轉到背面就看不到數字）
        const thT = -Math.PI / 2 - .62;
        ctx.save();
        for (let ml = 25; ml <= 150; ml += 25) {
            const y = mlY(ml), major = ml % 50 === 0, span = major ? .24 : .13;
            const facing = Math.cos(thT + span / 2 - thF);
            const pts = [];
            for (let j = 0; j <= 4; j++) pts.push(at(thT + span * j / 4, rOut(y) + .5, y));
            strokePoly(ctx, pts, facing > .12 ? 'rgba(248,252,255,.88)' : 'rgba(240,250,255,.18)', major ? 2 : 1.4);
            if (major && facing > .3) {
                const tp = at(thT + span + .05, rOut(y) + .5, y);
                const fs = clamp(22 * tp.scale, 20, 26);
                ctx.font = '800 ' + fs.toFixed(1) + 'px ' + FONT;
                ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
                ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(7,24,18,.55)';
                ctx.strokeText(String(ml), tp.x, tp.y);
                ctx.fillStyle = 'rgba(248,252,255,.95)';
                ctx.fillText(String(ml), tp.x, tp.y);
                if (ml === 150) {
                    // 「mL」印在 150 右邊（以畫面上量到的數字寬度定位，不會疊字）
                    const wx = tp.x + ctx.measureText('150').width + 5;
                    ctx.font = '800 20px ' + FONT;
                    ctx.strokeText('mL', wx, tp.y + 1);
                    ctx.fillText('mL', wx, tp.y + 1);
                }
            }
        }
        ctx.restore();
        // 杯口厚度（內外兩圈之間）＋外翻杯唇
        ctx.fillStyle = 'rgba(229,252,255,.20)';
        ctx.beginPath(); path(ctx, top, true); path(ctx, topIn.slice().reverse(), true); ctx.fill('evenodd');
        ctx.fillStyle = 'rgba(229,252,255,.10)';
        ctx.beginPath(); path(ctx, lip, true); path(ctx, top.slice().reverse(), true); ctx.fill('evenodd');
        strokeRuns(ctx, lipR.F, 'rgba(223,252,255,.55)', 1.6);
        strokeRuns(ctx, inR.F, 'rgba(168,237,245,.72)', 1.8);
        strokeRuns(ctx, topR.F, 'rgba(240,253,255,.97)', 3.6);
        // 杯嘴：外緣亮線＋往下收的導流稜線
        const tip = at(0, topRadius + SPOUT.len, topY - SPOUT.up), tipBase = at(0, topRadius - 1, topY + 16);
        strokePoly(ctx, [tip, tipBase], 'rgba(223,252,255,.55)', 1.4);
        ctx.fillStyle = 'rgba(255,255,255,.9)';
        ctx.beginPath(); ctx.arc(tip.x, tip.y, 2.2, 0, TAU); ctx.fill();
        ctx.restore();

        /* 8. 底部說明（19px → 22px，放不下自動兩行；位置同原本，框依行數往上長） */
        const cap = trx('糖晶體跟著水流旋轉並逐漸縮小；不會往上飛出水面。', 'Sugar crystals follow the water flow and gradually shrink; they do not fly upward.');
        const f = fitText(ctx, cap, 616, 22, 20, 2, '700');
        const lh = Math.round(f.size * 1.25), bh = Math.max(48, lh * f.lines.length + 18);
        ctx.fillStyle = 'rgba(7,24,18,.84)'; ctx.strokeStyle = 'rgba(85,233,255,.36)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect(18, 478 - bh, 644, bh, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e8f7f2'; ctx.font = '700 ' + f.size + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        f.lines.forEach((l, n) => ctx.fillText(l, 340, 478 - bh + 9 + lh * (n + .5)));
        ctx.textBaseline = 'alphabetic';
    });

    /* ═════════ 微觀：蔗糖分子晶體 → 整顆分子分散 ═════════ */
    const MW = 320, MH = 500;
    const NX = 5, NY = 3, NZ = 3, SITES = NX * NY * NZ;   // 最多 45 格（15g）
    const DX = 40, DY = 27, DZ = 34, LAT_S = .82;   // 晶體裡的分子略小、格距較大，看得出整齊排列
    const LAT_CX = 156, LAT_BASE = 352;
    const YAW = -18 * Math.PI / 180, PITCH = 24 * Math.PI / 180, PERSP = 900;
    const cyw = Math.cos(YAW), syw = Math.sin(YAW), cpt = Math.cos(PITCH), spt = Math.sin(PITCH);
    function proj(x, y, z, cx, cy) {
        const x1 = x * cyw + z * syw, z1 = -x * syw + z * cyw;
        const y2 = y * cpt - z1 * spt, z2 = y * spt + z1 * cpt;
        const f = PERSP / (PERSP - z2);
        return { x: cx + x1 * f, y: cy - y2 * f, z: z2, f };
    }
    const sites = [];
    for (let j = 0; j < NY; j++) for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) {
        const s = { i, j, k, lx: (i - (NX - 1) / 2) * DX, ly: j * DY, lz: (k - (NZ - 1) / 2) * DZ };
        s.fill = j * 1.0 + Math.abs(i - 2) * .9 + Math.abs(k - 1) * .75 + rand(i * 9 + j * 3 + k, 5) * .05;
        s.p = proj(s.lx, s.ly, s.lz, LAT_CX, LAT_BASE);
        sites.push(s);
    }
    const byFill = sites.slice().sort((a, b) => a.fill - b.fill);   // 由下、由中心往外堆
    // 分散位置：水中抖動網格（不與晶體重疊），深度亂數
    const spots = [];
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
        const n = r * 7 + c;
        spots.push({ x: 30 + c * 43 + (rand(n, 11) - .5) * 16 + (r % 2 ? 8 : -4), y: 134 + r * 40 + (rand(n, 12) - .5) * 16, z: (rand(n, 13) - .5) * 160, ang: rand(n, 14) * TAU, ph: rand(n, 15) * TAU, spin: (rand(n, 16) - .5) * .8 });
    }
    // 避開最後可能留下的小晶體（杯底中央）；其餘位置打散後依序分配
    const freeSpots = spots.filter(s => !(s.y > 318 && s.x > 62 && s.x < 258))
        .map((s, n) => ({ s, k: rand(n, 17) })).sort((a, b) => a.k - b.k).map(o => o.s);
    const ATOM = { O: ['#ffd6ea', '#f472b6', '#9d174d'], H: ['#ffffff', '#f2ecd9', '#9ca3af'] };
    function atom(ctx, x, y, r, c) {
        const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
        g.addColorStop(0, c[0]); g.addColorStop(.45, c[1]); g.addColorStop(1, c[2]);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
    const HALF_HOH = 52.25 * Math.PI / 180;
    function water(ctx, ox, oy, dir, s, alpha) {
        if (alpha <= .01) return;
        ctx.save(); ctx.globalAlpha *= alpha;
        const b = 8.4 * s;
        atom(ctx, ox + Math.cos(dir - HALF_HOH) * b, oy + Math.sin(dir - HALF_HOH) * b, 3.7 * s, ATOM.H);
        atom(ctx, ox + Math.cos(dir + HALF_HOH) * b, oy + Math.sin(dir + HALF_HOH) * b, 3.7 * s, ATOM.H);
        atom(ctx, ox, oy, 6.4 * s, ATOM.O);
        ctx.restore();
    }
    // 蔗糖分子：葡萄糖六角環＋果糖五角環，以一個 O 相連（整顆一起移動）
    function sucrose(ctx, x, y, s, ang, alpha) {
        if (alpha <= .01) return;
        ctx.save();
        ctx.globalAlpha *= alpha;
        ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
        const ring = (cx, cy, n, r, rot) => {
            ctx.beginPath();
            for (let v = 0; v < n; v++) { const a = rot + v / n * TAU; const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r; v ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
            ctx.closePath();
        };
        const fillRing = (cx, cy, n, r, rot) => {
            ring(cx, cy, n, r, rot);
            const g = ctx.createRadialGradient(cx - r * .35, cy - r * .4, r * .1, cx, cy, r * 1.1);
            g.addColorStop(0, '#ffe3c2'); g.addColorStop(.5, '#fb923c'); g.addColorStop(1, '#c2410c');
            ctx.fillStyle = g; ctx.fill();
            ctx.lineWidth = 1.6; ctx.strokeStyle = '#ffedd5'; ctx.stroke();
        };
        ctx.strokeStyle = '#fed7aa'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-6, 1); ctx.lineTo(5, -1); ctx.stroke();
        fillRing(-10.5, 1.5, 6, 8.2, Math.PI / 6);
        fillRing(10, -1.5, 5, 7, -Math.PI / 2);
        atom(ctx, -.4, -.2, 2.6, ['#ffe4ef', '#f472b6', '#9d174d']);    // 連接兩環的 O
        ctx.restore();
    }
    // 晶格小格：每顆分子占一格，畫成半透明小立方體，整塊就是整齊 3D 堆疊的分子晶體
    const CUBE = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
    const CFACES = [[0, 1, 2, 3, 0], [4, 5, 6, 7, 0], [0, 1, 5, 4, 0], [3, 2, 6, 7, 1], [0, 3, 7, 4, 0], [1, 2, 6, 5, 0]];
    function cell(ctx, s, a) {
        if (a <= .02) return;
        if (!s.cube) s.cube = CUBE.map(v => proj(s.lx + v[0] * DX * .5, s.ly + v[1] * DY * .5, s.lz + v[2] * DZ * .5, LAT_CX, LAT_BASE));
        const faces = CFACES.map(f => ({ f, z: (s.cube[f[0]].z + s.cube[f[1]].z + s.cube[f[2]].z + s.cube[f[3]].z) / 4 })).sort((p, q) => p.z - q.z);
        ctx.save();
        ctx.globalAlpha *= a;
        ctx.lineJoin = 'round';
        faces.forEach(fc => {
            const pts = fc.f.slice(0, 4).map(k => s.cube[k]);
            ctx.beginPath(); path(ctx, pts, true);
            ctx.fillStyle = fc.f[4] ? 'rgba(255,246,220,.10)' : 'rgba(255,244,214,.045)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(253,224,71,.26)'; ctx.lineWidth = 1;
            ctx.stroke();
        });
        ctx.restore();
    }
    const SUC_HALF = 19;   // 分子半寬（px），用來判斷前後遮擋
    const freeWater = Array.from({ length: 13 }, (_, n) => ({
        x: 24 + rand(n, 21) * 272, y: 128 + rand(n, 22) * 270, z: (rand(n, 23) - .5) * 150, ang: rand(n, 24) * TAU, ph: rand(n, 25) * TAU
    })).filter(w => !(w.y > 300 && w.x > 52 && w.x < 268));

    function textBlock(ctx, text, x, yTop, color, opts) {
        const o = Object.assign({ maxW: 296, base: 22, min: 22, maxLines: 2, weight: '800', pill: false }, opts || {});
        const f = fitText(ctx, text, o.maxW, o.base, o.min, o.maxLines, o.weight);
        const lh = Math.round(f.size * 1.22);
        ctx.save();
        ctx.font = o.weight + ' ' + f.size + 'px ' + FONT;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        if (o.pill) {
            const wmax = Math.max(...f.lines.map(l => ctx.measureText(l).width));
            ctx.fillStyle = 'rgba(8,22,18,.8)';
            ctx.beginPath(); ctx.roundRect(x - wmax / 2 - 10, yTop - 3, wmax + 20, lh * f.lines.length + 6, 12); ctx.fill();
        }
        ctx.fillStyle = color;
        f.lines.forEach((l, n) => ctx.fillText(l, x, yTop + lh * (n + .5)));
        ctx.restore();
        return yTop + lh * f.lines.length;
    }

    setGlobal('drawSolMicro', function () {
        const canvas = document.getElementById('solMicroCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const time = performance.now() / 1000;
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.scale(canvas.width / MW, canvas.height / MH);
        const g = ctx.createLinearGradient(0, 0, 0, MH);
        g.addColorStop(0, '#0d342d'); g.addColorStop(1, '#081b16');
        ctx.fillStyle = g; ctx.fillRect(0, 0, MW, MH);

        const masses = solMasses();
        const amount = solLab.amount;
        const total = Math.min(SITES, Math.round(amount / 12 * 36));          // 晶體一開始的分子格數
        const finalOut = Math.round(Math.min(amount, 12) / 12 * 36);          // 最後溶進水中的分子數
        const W = 4;                                                          // 每顆分子的移動窗口（以分子數計）
        const D = solLab.progress * (finalOut + W);
        const occupied = byFill.slice(0, total);
        // 溶解順序：最外層、最高、邊角的分子先離開（堆疊順序反過來，加一點亂數）
        const leaveOrder = occupied.slice().sort((a, b) => (b.fill + rand(b.i * 7 + b.j * 3 + b.k, 9) * .6) - (a.fill + rand(a.i * 7 + a.j * 3 + a.k, 9) * .6));
        const items = [];
        // 背景水分子
        freeWater.forEach((w, n) => {
            const x = w.x + Math.sin(time * .9 + w.ph) * 5, y = w.y + Math.cos(time * .7 + w.ph) * 4;
            const f = PERSP / (PERSP - w.z);
            items.push({ z: w.z, draw: c => water(c, x, y, w.ang + Math.sin(time * .6 + w.ph) * .5, .95 * f, .8) });
        });
        leaveOrder.forEach((s, r) => {
            const m = r < finalOut ? smooth((D - r) / W) : 0;
            const spot = freeSpots[r % freeSpots.length];
            const vib = (1 - m) * .6;
            const lx = s.p.x + Math.sin(time * 7 + r) * vib, ly = s.p.y + Math.cos(time * 6 + r) * vib;
            const dx = spot.x + Math.sin(time * .8 + spot.ph) * 5 * m, dy = spot.y + Math.cos(time * .7 + spot.ph) * 4 * m;
            const lift = Math.sin(Math.PI * m) * 16;
            const x = lerp(lx, dx, m), y = lerp(ly, dy, m) - lift;
            const df = PERSP / (PERSP - spot.z);
            const z = lerp(s.p.z, spot.z, m), sc = lerp(s.p.f * LAT_S, .8 * df, m);
            const ang = lerp(0, spot.ang + Math.sin(time * .5 + spot.ph) * spot.spin, m);
            items.push({
                z, draw: c => {
                    // 已溶解的分子旁有水分子圍繞（氫鍵），晶體裡的分子沒有
                    if (m > .5) {
                        const wa = smooth((m - .5) / .5) * .85;
                        const wa2 = (r % 2 ? 1.9 : -1.6) + ang;
                        water(c, x + Math.cos(wa2) * 24 * sc, y + Math.sin(wa2) * 24 * sc, wa2 + Math.PI, .85 * sc, wa);
                    }
                    // 1208：老師不要框框，晶格只靠分子整齊排列表現（不畫小立方格）
                    sucrose(c, x, y, sc, ang, 1);
                }
            });
        });
        items.sort((a, b) => a.z - b.z).forEach(it => it.draw(ctx));

        // 標題（最多兩行，22px）
        let title;
        if (solLab.progress < .02) title = trx('糖晶體：蔗糖分子整齊堆疊', 'Sugar crystal: sucrose molecules stacked in order');
        else if (solLab.progress < .995) title = trx('蔗糖分子一顆顆離開晶體', 'Sucrose molecules leave the crystal one by one');
        else if (masses.finalSolid > 0) title = trx('已飽和，仍剩一小塊晶體', 'Saturated; a small crystal remains');
        else title = trx('蔗糖分子均勻分散在水中', 'Sucrose molecules spread evenly in the water');
        textBlock(ctx, title, MW / 2, 62, masses.solid > .05 ? '#fde047' : '#4ade80');
        // 與食鹽對比：整顆分子分散、不拆成離子
        textBlock(ctx, trx('整顆分子分散，不拆成離子', 'Whole molecules, no ions'), MW / 2, 412, '#bdefff', { pill: true, weight: '700' });
        // 圖例
        ctx.save();
        ctx.font = '800 22px ' + FONT; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        const l1 = trx('蔗糖分子', 'Sucrose'), l2 = 'H₂O';
        const w1 = 40 + 8 + ctx.measureText(l1).width, w2 = 24 + 8 + ctx.measureText(l2).width, sep = 18;
        let lx = MW / 2 - (w1 + sep + w2) / 2;
        const ly = 474;
        sucrose(ctx, lx + 20, ly, .95, 0, 1);
        ctx.fillStyle = '#f2ecd9'; ctx.fillText(l1, lx + 48, ly + 1);
        lx += w1 + sep;
        water(ctx, lx + 12, ly - 3, Math.PI / 2, 1.05, 1);
        ctx.fillStyle = '#f2ecd9'; ctx.fillText(l2, lx + 32, ly + 1);
        ctx.restore();
        ctx.restore();
    });

    // 立即重畫一次（若第一分頁已顯示）
    try { if (typeof drawSolScene === 'function') drawSolScene(solLab.amount); } catch (e) { /* 頁面尚未初始化 */ }
})();
