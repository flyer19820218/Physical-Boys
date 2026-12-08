/* conc1_sep3d_glass_1207_v1.js ｜ concerntration_1.html「分離與純化」左側 3D 實驗桌 #sepMacroCanvas 器材精緻化（1208 refine）
 * 原則：換筆不換畫。沿用頁面 inline 的 3D 引擎（sepV3Camera／相機參數、深度排序、拖曳、hit target、步驟流程、時間與進度），
 * 只重新定義「怎麼畫器材」的全域函式；本檔不開 requestAnimationFrame，由頁面原本的 mainLoop → renderSepCanvas → sepV3DrawScene 每格呼叫。
 *
 * 覆寫的全域函式（頁面 inline 版本保留不刪，本檔載入後取代）：
 *   sepV3Camera            同一格內快取相機（數值與原函式完全相同，只省重算）
 *   sepV3BuildBench        桌面：深綠石材台面＋斑點＋燈光暈＋倒角；桌腳、地面格線同原本
 *   sepV3QueueBeaker       燒杯：內外壁兩圈、外翻杯唇＋杯嘴、白色刻度與數字、厚玻璃底、高光條、邊緣折射暗帶、液面橢圓＋彎月面、液體隨深度變濃、杯底陰影
 *   sepV3QueueTiltedBeaker / sepV3QueueTiltedLiquid  倒液燒杯（同上畫法；水平液面、繞尖脣轉動的幾何與原本相同）
 *   sepV3QueueFlame        酒精燈火焰：改用 ChemGlass.flame（圓弧底包住燈芯頭、焰心／內焰／外焰）
 *   sepV3BuildStep1～4     各步驟：邏輯、座標、進度、hit target、標籤與原本相同，只換器材畫法
 *     步驟二：漏斗（玻璃厚度、杯唇、漏斗頸斜口）、摺好的錐形濾紙（貼漏斗內壁、三層側＋摺痕）、鐵架＋鐵環、
 *             漏斗頸尖端貼接收燒杯內壁（化學修正：整組漏斗＋玻棒＋倒液燒杯往 +x 平移 7，讓斜口尖端剛好碰到杯壁）、濾液沿杯壁流下
 *     步驟三：三腳架（鐵環＋三腳）、陶瓷纖維網（鐵絲網＋中央陶瓷纖維）、酒精燈（玻璃燈身、酒精、燈芯往下泡進酒精、黃銅燈頭）、
 *             瓷製蒸發皿（白瓷、內面淺弧、杯緣厚度、小嘴、圈足）、水留在皿內並隨蒸發縮小
 *     步驟四：兩個玻璃皿（厚底、杯緣、陰影），顆粒同原本
 * 老師講解劇本會用到的 sepPrimaryAction、sepLab.stirPhase、sepFilterComplete()、sepLab.heatProgress 都沒有改。
 */
(function () {
    'use strict';
    if (typeof sepV3 !== 'function' || typeof sepWorld === 'undefined' || typeof sepV3Camera !== 'function') return;
    const TAU = Math.PI * 2;
    const V = sepV3;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const setGlobal = (name, fn) => { window[name] = fn; };

    /* ───────── 相機快取（數值與原 sepV3Camera 相同） ───────── */
    const baseCamera = sepV3Camera;
    let camKey = '', camVal = null;
    function cachedCamera() {
        const k = sepWorld.yaw + '|' + sepWorld.pitch + '|' + sepWorld.distance + '|' + currentStep + '|' + sepWorld.width + '|' + sepWorld.height;
        if (k !== camKey) { camKey = k; camVal = baseCamera(); }
        return camVal;
    }
    setGlobal('sepV3Camera', cachedCamera);

    function P(p) {
        const b = cachedCamera();
        const rx = p.x - b.camera.x, ry = p.y - b.camera.y, rz = p.z - b.camera.z;
        const depth = rx * b.forward.x + ry * b.forward.y + rz * b.forward.z;
        if (depth <= 20) return null;
        const s = b.focal / depth;
        return {
            x: sepWorld.width / 2 + (rx * b.right.x + ry * b.right.y + rz * b.right.z) * s,
            y: sepWorld.height / 2 - (rx * b.up.x + ry * b.up.y + rz * b.up.z) * s,
            depth, scale: s
        };
    }
    const prim = (depth, draw) => sepWorld.primitives.push({ depth, draw });

    /* 局部座標系：與 sepV3RotateLocal 相同（繞 z 軸轉 ang，再平移到 o） */
    function frame(o, ang) {
        const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
        return {
            w: (x, y, z) => V(o.x + x * c - y * s, o.y + x * s + y * c, o.z + z),
            toLocal: p => { const dx = p.x - o.x, dy = p.y - o.y; return V(dx * c + dy * s, -dx * s + dy * c, p.z - o.z); }
        };
    }
    function ring(F, n, fn) {
        const out = new Array(n);
        for (let i = 0; i < n; i++) {
            const t = i / n * TAU, q = fn(t);
            const p = P(F.w(Math.cos(t) * q.r, q.y, Math.sin(t) * q.r));
            if (!p) return null;
            out[i] = p;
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
    /* 把環上的點分成「前半圈」「後半圈」的連續折線（前＝比環心近） */
    function runs(pts, front) {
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
        const p = points.filter(Boolean).map(q => [q.x, q.y]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        if (p.length < 3) return p.map(a => ({ x: a[0], y: a[1] }));
        const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
        const lo = [], up = [];
        for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
        for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
        up.pop(); lo.pop();
        return lo.concat(up).map(a => ({ x: a[0], y: a[1] }));
    }
    function grad(ctx, a, b, stops) {
        const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        stops.forEach(s => g.addColorStop(s[0], s[1]));
        return g;
    }
    const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < 0.5;

    /* ───────── 桌面 ───────── */
    let benchTopDepth = 0, shadowSeq = 0;
    const SPECKS = [];
    for (let i = 0; i < 240; i++) SPECKS.push({ x: -400 + sepRand(i, 801) * 800, z: -262 + sepRand(i, 802) * 524, k: sepRand(i, 803) });
    function buildBench() {
        shadowSeq = 0;
        for (let n = -6; n <= 6; n++) {
            sepV3QueueLine([V(n * 90, -285, -560), V(n * 90, -285, 560)], 'rgba(85,233,255,.09)', 1, [], 1200);
            sepV3QueueLine([V(-560, -285, n * 90), V(560, -285, n * 90)], 'rgba(192,132,252,.08)', 1, [], 1200);
        }
        const x1 = -410, x2 = 410, y1 = -25, y2 = 0, z1 = -270, z2 = 270;
        const lbf = V(x1, y1, z1), rbf = V(x2, y1, z1), lbb = V(x1, y1, z2), rbb = V(x2, y1, z2);
        const ltf = V(x1, y2, z1), rtf = V(x2, y2, z1), ltb = V(x1, y2, z2), rtb = V(x2, y2, z2);
        // 1208 refine：台面側邊（深色石材厚度＋亮邊）
        sepV3QueuePolygon([lbf, rbf, rtf, ltf], '#1b3a32', 'rgba(150,196,178,.55)', 1, 900);
        sepV3QueuePolygon([rbf, rbb, rtb, rtf], '#16322b', 'rgba(150,196,178,.55)', 1, 900);
        sepV3QueuePolygon([rbb, lbb, ltb, rtb], '#1b3a32', 'rgba(150,196,178,.55)', 1, 900);
        sepV3QueuePolygon([lbb, lbf, ltf, ltb], '#16322b', 'rgba(150,196,178,.55)', 1, 900);
        const legs = [[-350, -215], [350, -215], [-350, 215], [350, 215]];
        legs.forEach(([x, z]) => sepV3QueueBox(x - 18, x + 18, -280, -22, z - 18, z + 18, '#526d62', '#334b42', '#718a80', 700));
        // 台面（石材）
        const corners = [ltf, rtf, rtb, ltb].map(P);
        if (corners.some(p => !p)) return;
        benchTopDepth = corners.reduce((s, p) => s + p.depth, 0) / 4 + 898;
        const inset = [V(-398, 0.3, -258), V(398, 0.3, -258), V(398, 0.3, 258), V(-398, 0.3, 258)].map(P);
        const pool = P(V(0, 0, -30));
        let far = corners[0], nearC = corners[0];
        corners.forEach(p => { if (p.depth > far.depth) far = p; if (p.depth < nearC.depth) nearC = p; });
        const specks = SPECKS.map(s => P(V(s.x, 0.2, s.z)));
        const veins = [];
        for (let v = 0; v < 5; v++) {
            const pts = [];
            const z0 = -230 + v * 115 + sepRand(v, 811) * 40;
            for (let x = -400; x <= 400; x += 50) pts.push(P(V(x, 0.2, z0 + Math.sin(x * 0.011 + v * 1.9) * 22 + Math.sin(x * 0.031 + v) * 6)));
            if (pts.every(Boolean)) veins.push(pts);
        }
        const camAbove = cachedCamera().camera.y > 0;
        prim(benchTopDepth, ctx => {
            ctx.save();
            ctx.beginPath(); path(ctx, corners, true);
            ctx.fillStyle = grad(ctx, far, nearC, [[0, '#24473d'], [0.55, '#2d5548'], [1, '#356052']]);
            ctx.fill();
            if (camAbove) {
                if (pool) {
                    const g = ctx.createRadialGradient(pool.x, pool.y, 4, pool.x, pool.y, 380 * pool.scale);
                    g.addColorStop(0, 'rgba(205,245,228,.13)'); g.addColorStop(1, 'rgba(205,245,228,0)');
                    ctx.fillStyle = g; ctx.fill();
                }
                ctx.clip();
                ctx.strokeStyle = 'rgba(210,240,228,.06)'; ctx.lineWidth = 1.2;
                ctx.beginPath(); veins.forEach(v => path(ctx, v, false)); ctx.stroke();
                ctx.fillStyle = 'rgba(215,240,230,.17)'; ctx.beginPath();
                specks.forEach((p, i) => { if (p && SPECKS[i].k < .5) ctx.rect(p.x, p.y, 1.3, 1.3); }); ctx.fill();
                ctx.fillStyle = 'rgba(8,28,22,.28)'; ctx.beginPath();
                specks.forEach((p, i) => { if (p && SPECKS[i].k >= .5) ctx.rect(p.x, p.y, 1.4, 1.4); }); ctx.fill();
                if (inset.every(Boolean)) strokePoly(ctx, inset, 'rgba(205,240,226,.10)', 1, true);
            }
            ctx.restore();
            ctx.save();
            strokePoly(ctx, corners, 'rgba(178,222,205,.62)', 1.4, true);
            ctx.restore();
        });
    }
    /* 桌面上的柔和陰影（畫在台面之後、所有器材之前） */
    function benchShadow(cx, cz, r, strength) {
        const rings = [1.34, 1.17, 1.02].map(k => ring(frame(V(cx, 0.6, cz), 0), 28, () => ({ r: r * k, y: 0 })));
        if (rings.some(a => !a)) return;
        const a = strength == null ? 1 : strength;
        prim(benchTopDepth - 0.5 - (shadowSeq++) * 0.001, ctx => {
            ctx.save();
            [0.07, 0.08, 0.1].forEach((al, i) => fillPoly(ctx, rings[i], 'rgba(3,18,13,' + (al * a) + ')'));
            ctx.restore();
        });
    }

    /* ───────── 玻璃容器（直立或傾斜）通用畫法 ─────────
       o.F 局部座標系、o.prof [{y,r}] 由底到口（外壁）、o.wall 壁厚、o.base 厚底厚度、o.spout {len,up}、o.ticks、o.liquid {y,col}
       回傳 { dMin, dMax, front, back, cT, cB, sc, rAt, thF } */
    function glass(o) {
        const F = o.F, n = o.n || 40, prof = o.prof, wall = o.wall == null ? 2.6 : o.wall, tint = o.tint || '223,252,255';
        const y0 = prof[0].y, yT = prof[prof.length - 1].y, r0 = prof[0].r, rT = prof[prof.length - 1].r;
        const rAt = y => {
            if (y <= y0) return r0;
            for (let i = 1; i < prof.length; i++) if (y <= prof[i].y) { const a = prof[i - 1], b = prof[i]; return a.r + (b.r - a.r) * (y - a.y) / ((b.y - a.y) || 1); }
            return rT;
        };
        const sp = o.spout;
        const bump = t => sp ? Math.exp(-Math.pow(Math.atan2(Math.sin(t), Math.cos(t)) / 0.2, 2)) : 0;
        const rim = (dr, dy, k) => ring(F, n, t => { const b = bump(t) * (k == null ? 1 : k); return { r: rT + dr + (sp ? sp.len * b : 0), y: yT + dy + (sp ? sp.up * b : 0) }; });
        const top = rim(0, 0), topIn = rim(-wall, -0.6, 0.85), bead = o.bead === false ? [] : rim(0.9, -3.6, 0.6);
        const bot = ring(F, n, () => ({ r: r0, y: y0 }));
        const yFl = y0 + (o.base || 0);
        const flo = o.base ? ring(F, n, () => ({ r: rAt(yFl) - wall, y: yFl })) : [];
        if (!top || !topIn || !bot || !flo || !bead) return null;
        const yM = (y0 + yT) / 2;
        const cT = P(F.w(0, yT, 0)), cB = P(F.w(0, y0, 0)), cM = P(F.w(0, yM, 0));
        if (!cT || !cB || !cM) return null;
        let dMin = Infinity, dMax = -Infinity;
        for (const a of [top, bot]) for (const p of a) { if (p.depth < dMin) dMin = p.depth; if (p.depth > dMax) dMax = p.depth; }
        const camL = F.toLocal(cachedCamera().camera);
        const thF = Math.atan2(camL.z, camL.x);
        const sc = cM.scale;
        const ax = cT.x - cB.x, ay = cT.y - cB.y;
        const at = (th, r, y) => P(F.w(Math.cos(th) * r, y, Math.sin(th) * r));
        const qL = at(thF + 0.8, rAt(yM), yM);
        const sgn = qL && (ax * (qL.y - cM.y) - ay * (qL.x - cM.x)) < 0 ? 1 : -1;     // thF + sgn·Δ 在畫面左邊
        const prLine = (th, dr, ya, yb) => {
            const ys = [ya]; prof.forEach(q => { if (q.y > ya + 0.01 && q.y < yb - 0.01) ys.push(q.y); }); ys.push(yb);
            const out = [];
            for (const y of ys) { const p = at(th, rAt(y) + dr, y); if (!p) return null; out.push(p); }
            return out;
        };
        const strip = (t0, t1, dr, ya, yb) => { const a = prLine(t0, dr, ya, yb), b = prLine(t1, dr, ya, yb); return a && b ? a.concat(b.reverse()) : null; };
        const thL = thF + sgn * Math.PI / 2, thR = thF - sgn * Math.PI / 2;
        const silL = prLine(thL, 0, y0, yT), silR = prLine(thR, 0, y0, yT);
        const inL = prLine(thL - sgn * 0.05, -wall, yFl + 1, yT - 1), inR = prLine(thR + sgn * 0.05, -wall, yFl + 1, yT - 1);
        const bandL = strip(thL, thL - sgn * 0.26, 0.2, y0 + 2, yT - 2), bandR = strip(thR, thR + sgn * 0.22, 0.2, y0 + 2, yT - 2);
        const hiA = strip(thF + sgn * 0.5, thF + sgn * 0.64, 0.3, y0 + (yT - y0) * 0.1, yT - (yT - y0) * 0.13);
        const hiB = strip(thF - sgn * 0.74, thF - sgn * 0.8, 0.3, y0 + (yT - y0) * 0.2, yT - (yT - y0) * 0.22);
        const sL = at(thL, rAt(yM), yM), sR = at(thR, rAt(yM), yM);
        const topR = runs(top, top.map(p => p.depth < cT.depth));
        const inRun = runs(topIn, topIn.map(p => p.depth < cT.depth));
        const beadR = bead.length ? runs(bead, bead.map(p => p.depth < cT.depth)) : { F: [], B: [] };
        const botR = runs(bot, bot.map(p => p.depth < cB.depth));
        const floR = flo.length ? runs(flo, flo.map(p => p.depth < cB.depth)) : { F: [], B: [] };
        const body = hull(top.concat(bot));
        // 刻度（固定印在杯身的一側，轉到背面時變淡、不寫數字）
        const tickF = [], tickB = [], tickTxt = [];
        if (o.ticks) {
            const tk = o.ticks, N = tk.n * 2;
            for (let k = 1; k <= N; k++) {
                const y = tk.y0 + (tk.y1 - tk.y0) * k / N, major = k % 2 === 0, span = major ? 0.26 : 0.14;
                const pts = [];
                for (let j = 0; j <= 4; j++) { const p = at(tk.th + span * j / 4, rAt(y) + 0.4, y); if (p) pts.push(p); }
                const facing = Math.cos(tk.th + span / 2 - thF) > 0.12;
                (facing ? tickF : tickB).push({ pts, major });
                if (major && facing && !tk.noText) { const p = at(tk.th + span + 0.11, rAt(y) + 0.4, y); if (p) tickTxt.push({ p, t: String(tk.step * k / 2) }); }
            }
            if (tickTxt.length) { const p = at(o.ticks.th + 0.13, rAt(tk.y1) + 0.4, tk.y1 + (tk.y1 - tk.y0) / tk.n * 0.55); if (p) tickTxt.push({ p, t: 'mL', small: true }); }
        }
        const fs = clamp(16 * sc, 0, 15);
        const back = dMax + 0.5, frontD = dMin - 0.5;
        if (o.shadow) benchShadow(o.shadow.x, o.shadow.z, r0, o.shadow.a);
        /* 1. 後層：杯身淡色、後半圈杯口、厚玻璃底 */
        prim(back, ctx => {
            ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
            if (sL && sR) fillPoly(ctx, body, grad(ctx, sL, sR, [[0, 'rgba(' + tint + ',.20)'], [0.13, 'rgba(' + tint + ',.06)'], [0.5, 'rgba(' + tint + ',.025)'], [0.87, 'rgba(' + tint + ',.07)'], [1, 'rgba(' + tint + ',.22)']]));
            if (o.base) {
                fillPoly(ctx, bot, 'rgba(' + tint + ',.10)');
                fillPoly(ctx, flo, 'rgba(' + tint + ',.09)');
                strokeRuns(ctx, floR.B, 'rgba(' + tint + ',.30)', Math.max(0.8, 1.1 * sc));
            }
            strokeRuns(ctx, botR.B, 'rgba(' + tint + ',.34)', Math.max(0.8, 1.3 * sc));
            tickB.forEach(t => strokePoly(ctx, t.pts, 'rgba(240,250,255,.22)', Math.max(0.8, 1.2 * sc)));
            strokeRuns(ctx, topR.B, 'rgba(' + tint + ',.66)', Math.max(1.2, 2.6 * sc));
            strokeRuns(ctx, inRun.B, 'rgba(' + tint + ',.36)', Math.max(0.8, 1.1 * sc));
            ctx.restore();
        });
        /* 2. 液體（直立容器）：液柱越深越濃、液面橢圓＋彎月面 */
        if (o.liquid && o.liquid.y > yFl + 0.5) liquidUpright(F, rAt, wall, yFl, Object.assign({ bodyDepth: back - 0.2 }, o.liquid), n, dMin, thF, sgn);
        /* 3. 前層：折射暗帶、內外壁輪廓、高光條、刻度、杯口厚度、杯唇、杯嘴 */
        prim(frontD, ctx => {
            ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
            fillPoly(ctx, bandL, 'rgba(6,52,62,.16)'); fillPoly(ctx, bandR, 'rgba(6,52,62,.13)');
            if (hiA) fillPoly(ctx, hiA, grad(ctx, cB, cT, [[0, 'rgba(255,255,255,0)'], [0.16, 'rgba(255,255,255,.40)'], [0.82, 'rgba(255,255,255,.30)'], [1, 'rgba(255,255,255,0)']]));
            if (hiB) fillPoly(ctx, hiB, 'rgba(255,255,255,.13)');
            if (inL) strokePoly(ctx, inL, 'rgba(' + tint + ',.34)', Math.max(0.8, 1.1 * sc));
            if (inR) strokePoly(ctx, inR, 'rgba(' + tint + ',.34)', Math.max(0.8, 1.1 * sc));
            if (silL) strokePoly(ctx, silL, 'rgba(' + tint + ',.80)', Math.max(1.1, 2.2 * sc));
            if (silR) strokePoly(ctx, silR, 'rgba(' + tint + ',.80)', Math.max(1.1, 2.2 * sc));
            strokeRuns(ctx, botR.F, 'rgba(' + tint + ',.66)', Math.max(1, 1.8 * sc));
            if (o.base) strokeRuns(ctx, floR.F, 'rgba(' + tint + ',.30)', Math.max(0.8, 1.1 * sc));
            tickF.forEach(t => strokePoly(ctx, t.pts, 'rgba(248,252,255,.86)', Math.max(0.9, (t.major ? 1.7 : 1.2) * sc)));
            if (fs >= 9.5) {
                ctx.fillStyle = 'rgba(248,252,255,.9)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                tickTxt.forEach(t => { ctx.font = '800 ' + (t.small ? fs * 0.82 : fs).toFixed(1) + 'px "Noto Sans TC", sans-serif'; ctx.fillText(t.t, t.p.x, t.p.y); });
            }
            // 杯口厚度（內外兩圈之間）
            ctx.fillStyle = 'rgba(' + tint + ',.16)'; ctx.beginPath(); path(ctx, top, true); path(ctx, topIn.slice().reverse(), true); ctx.fill('evenodd');
            strokeRuns(ctx, beadR.F, 'rgba(' + tint + ',.40)', Math.max(0.8, 1.3 * sc));
            strokeRuns(ctx, inRun.F, 'rgba(' + tint + ',.50)', Math.max(0.8, 1.1 * sc));
            strokeRuns(ctx, topR.F, o.rimCol || 'rgba(234,252,255,.96)', Math.max(1.3, 2.8 * sc));
            if (sp) {
                const tip = at(0, rT + sp.len, yT + sp.up), base = at(0, rT - 1.5, yT - 12);
                if (tip && base) strokePoly(ctx, [tip, base], 'rgba(' + tint + ',.55)', Math.max(0.8, 1.2 * sc));
            }
            ctx.restore();
        });
        return { dMin, dMax, front: frontD, back, cT, cB, sc, rAt, thF, sgn, wall };
    }

    function liquidUpright(F, rAt, wall, yFl, L, n, dMin, thF, sgn) {
        const col = L.col || '56,189,248';
        const yL = L.y, rs = rAt(yL) - wall - 0.3, rf = rAt(yFl) - wall - 0.3;
        const edge = ring(F, n, () => ({ r: rs, y: yL + 2.6 }));      // 彎月面：貼壁處略高
        const surf = ring(F, n, () => ({ r: rs - 0.6, y: yL + 1.2 }));
        const inner = ring(F, n, () => ({ r: rs - 5, y: yL }));
        const lb = ring(F, n, () => ({ r: rf, y: yFl }));
        const pS = P(F.w(0, yL, 0)), pF = P(F.w(0, yFl, 0));
        const at = (th, r, y) => P(F.w(Math.cos(th) * r, y, Math.sin(th) * r));
        const yM = (yL + yFl) / 2, sL = at(thF + sgn * Math.PI / 2, rAt(yM) - wall, yM), sR = at(thF - sgn * Math.PI / 2, rAt(yM) - wall, yM);
        const pNear = at(thF, rs, yL), pFar = at(thF + Math.PI, rs, yL);
        if (!edge || !surf || !inner || !lb || !pS || !pF || !sL || !sR || !pNear || !pFar) return;
        const bodyPts = hull(edge.concat(lb));
        // 液柱畫在杯內東西（細砂、食鹽、玻棒）之前，所以細砂仍清楚可見；液面（半透明）最後蓋上
        prim(L.bodyDepth != null ? L.bodyDepth : dMin + 0.8, ctx => {
            ctx.save();
            fillPoly(ctx, bodyPts, grad(ctx, pS, pF, [[0, 'rgba(' + col + ',.22)'], [0.55, 'rgba(' + col + ',.36)'], [1, 'rgba(' + col + ',.52)']]));
            fillPoly(ctx, bodyPts, grad(ctx, sL, sR, [[0, 'rgba(6,70,96,.24)'], [0.16, 'rgba(6,70,96,0)'], [0.84, 'rgba(6,70,96,0)'], [1, 'rgba(6,70,96,.26)']]));
            ctx.restore();
        });
        prim(dMin + 0.6, ctx => {
            ctx.save();
            fillPoly(ctx, surf, grad(ctx, pNear, pFar, [[0, 'rgba(' + col + ',.16)'], [0.6, 'rgba(' + col + ',.24)'], [1, 'rgba(190,240,255,.34)']]));
            strokePoly(ctx, inner, 'rgba(225,250,255,.22)', 1, true);
            strokePoly(ctx, edge, 'rgba(206,248,255,.88)', Math.max(1, 1.6 * pS.scale), true);
            ctx.restore();
        });
    }

    /* ───────── 燒杯（直立）：sepV3QueueBeaker(cx, cz, radius, height, liquidFraction) ───────── */
    function queueBeaker(cx, cz, radius, height, liquidFraction, extra) {
        const baseY = 8, topY = baseY + height, bottomRadius = radius * .9;
        const liquidY = baseY + 18 + (height - 42) * liquidFraction;
        const ml = height >= 220 ? 50 : 40;
        const g = glass({
            F: frame(V(cx, 0, cz), 0), n: 44,
            prof: [{ y: baseY, r: bottomRadius }, { y: topY, r: radius }],
            wall: 2.6, base: 9, spout: { len: 12, up: 4 },
            ticks: { th: 1.02, y0: baseY + 18, y1: baseY + 18 + (height - 42) * 0.84, n: 4, step: ml },
            liquid: liquidFraction > 0 ? { y: liquidY, col: '56,189,248' } : null,
            shadow: { x: cx, z: cz, a: 1 }
        });
        const out = { cx, cz, radius, height, baseY, topY, liquidY };
        if (g) Object.assign(out, { dMin: g.dMin, dMax: g.dMax, front: g.front, back: g.back, rAt: g.rAt });
        return out;
    }
    setGlobal('sepV3QueueBeaker', queueBeaker);

    /* ───────── 傾斜燒杯（倒液）：幾何同原本，尖脣＝(radius, height) 經 sepV3RotateLocal ───────── */
    function queueTiltedLiquid(center, radius, height, angle, depths) {
        const segments = 36, bottomY = 8, topY = height - 2, bottomRadius = radius * .88, topRadius = radius * .985;
        const bottom = [], top = [];
        for (let i = 0; i < segments; i++) {
            const t = i / segments * TAU;
            bottom.push(sepV3RotateLocal(V(Math.cos(t) * bottomRadius, bottomY, Math.sin(t) * bottomRadius), center, angle));
            top.push(sepV3RotateLocal(V(Math.cos(t) * topRadius, topY, Math.sin(t) * topRadius), center, angle));
        }
        // 自由液面永遠是世界座標中的水平面，並通過最低的杯口內緣（同原本）
        const surfaceY = sepV3RotateLocal(V(topRadius, topY, 0), center, angle).y;
        const all = [], surfacePoints = [];
        const take = poly => poly.forEach(p => { all.push(p); if (Math.abs(p.y - surfaceY) < 1e-4) surfacePoints.push(p); });
        for (let i = 0; i < segments; i++) {
            const next = (i + 1) % segments;
            const c = sepV3ClipBelowPlane([bottom[i], bottom[next], top[next], top[i]], surfaceY);
            if (c.length >= 3) take(c);
        }
        const cb = sepV3ClipBelowPlane(bottom, surfaceY);
        if (cb.length >= 3) take(cb);
        if (all.length < 3) return;
        const uniq = [];
        surfacePoints.forEach(p => { if (!uniq.some(e => Math.hypot(e.x - p.x, e.z - p.z) < .45)) uniq.push(p); });
        let surfP = null, sc = 0.6;
        if (uniq.length >= 3) {
            const mx = uniq.reduce((s, p) => s + p.x, 0) / uniq.length, mz = uniq.reduce((s, p) => s + p.z, 0) / uniq.length;
            uniq.sort((a, b) => Math.atan2(a.z - mz, a.x - mx) - Math.atan2(b.z - mz, b.x - mx));
            surfP = uniq.map(P);
            if (surfP.some(p => !p)) surfP = null;
        }
        const proj = all.map(P);
        if (proj.some(p => !p)) return;
        let lowY = Infinity; all.forEach(p => { if (p.y < lowY) lowY = p.y; });
        const mid = all.reduce((s, p) => sepV3Add(s, p), V()); const c0 = sepV3Scale(mid, 1 / all.length);
        const pTop = P(V(c0.x, surfaceY, c0.z)), pLow = P(V(c0.x, lowY, c0.z));
        if (!pTop || !pLow) return;
        sc = pTop.scale;
        const body = hull(proj);
        const dMin = depths ? depths.dMin : proj.reduce((m, p) => Math.min(m, p.depth), Infinity);
        prim(dMin + 0.8, ctx => {
            ctx.save();
            fillPoly(ctx, body, grad(ctx, pTop, pLow, [[0, 'rgba(56,189,248,.22)'], [1, 'rgba(14,116,144,.42)']]));
            ctx.restore();
        });
        if (surfP) prim(dMin + 0.6, ctx => {
            ctx.save();
            fillPoly(ctx, surfP, 'rgba(120,214,250,.40)');
            strokePoly(ctx, surfP, 'rgba(206,248,255,.9)', Math.max(1, 1.7 * sc), true);
            ctx.restore();
        });
    }
    setGlobal('sepV3QueueTiltedLiquid', (center, radius, height, angle) => queueTiltedLiquid(center, radius, height, angle, null));

    function queueTiltedBeaker(center, radius, height, angle, liquidFraction) {
        const g = glass({
            F: frame(center, angle), n: 36,
            prof: [{ y: 0, r: radius * .9 }, { y: height, r: radius }],
            wall: 2.4, base: 8, spout: { len: 6, up: 3 },
            ticks: { th: 1.02, y0: 18, y1: 18 + (height - 42) * 0.84, n: 2, step: 50, noText: true }
        });
        if (liquidFraction > 0) queueTiltedLiquid(center, radius, height, angle, g);
        return {
            lip: sepV3RotateLocal(V(radius, height, 0), center, angle),
            centerTop: sepV3RotateLocal(V(0, height, 0), center, angle),
            dMin: g ? g.dMin : 0, front: g ? g.front : 0
        };
    }
    setGlobal('sepV3QueueTiltedBeaker', queueTiltedBeaker);

    /* ───────── 玻璃棒 ───────── */
    function drawRod(ctx, pa, pb, w, wet) {
        const dx = pb.x - pa.x, dy = pb.y - pa.y, L = Math.hypot(dx, dy) || 1;
        let nx = -dy / L, ny = dx / L; if (nx > 0) { nx = -nx; ny = -ny; }
        ctx.save(); ctx.lineCap = 'round';
        ctx.strokeStyle = wet ? 'rgba(170,225,240,.9)' : 'rgba(214,242,250,.95)'; ctx.lineWidth = w;
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
        ctx.strokeStyle = wet ? 'rgba(40,130,170,.5)' : 'rgba(110,170,188,.5)'; ctx.lineWidth = w * .46;
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
        const o = w * .24;
        ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = Math.max(1, w * .15);
        ctx.beginPath(); ctx.moveTo(pa.x + nx * o, pa.y + ny * o); ctx.lineTo(pb.x + nx * o, pb.y + ny * o); ctx.stroke();
        ctx.restore();
    }
    function queueRod(a, b, width, depth, wet) {
        const pa = P(a), pb = P(b);
        if (!pa || !pb) return;
        const w = Math.max(2, width * (pa.scale + pb.scale) / 2);
        prim(depth, ctx => drawRod(ctx, pa, pb, w, wet));
    }

    /* ───────── 步驟一：溶解攪拌（邏輯同原本） ───────── */
    setGlobal('sepV3BuildStep1', function () {
        sepV3BuildBench();
        const beaker = sepV3QueueBeaker(0, 0, 112, 245, .73);
        const progress = sepLab.stirPhase;
        const agitation = Math.sin(progress * Math.PI);
        for (let i = 0; i < 48; i++) {
            const angle = sepRand(i, 201) * Math.PI * 2 + sepLab.time * agitation * (1.2 + sepRand(i, 202));
            const radius = Math.sqrt(sepRand(i, 203)) * 86;
            const lift = agitation * Math.abs(Math.sin(sepLab.time * 2 + i)) * (12 + sepRand(i, 204) * 74);
            sepV3QueueIrregularFlake(V(Math.cos(angle) * radius, 20 + lift, Math.sin(angle) * radius), 5.5, i + 410, -4);
        }
        const saltAlpha = Math.max(0, 1 - progress * 1.16);
        if (saltAlpha > 0) {
            for (let i = 0; i < 38; i++) {
                const angle = sepRand(i, 205) * Math.PI * 2 + sepLab.time * agitation * (1.6 + sepRand(i, 206));
                const radius = Math.sqrt(sepRand(i, 207)) * 82;
                const lift = agitation * Math.abs(Math.sin(sepLab.time * 2.4 + i)) * (22 + sepRand(i, 208) * 110);
                sepV3QueueCrystalCube(Math.cos(angle) * radius, 18 + lift, Math.sin(angle) * radius, 7 + sepRand(i, 209) * 2, -5, saltAlpha);
            }
        }
        const swing = sepLab.demoStirring || sepWorld.dragging && sepWorld.dragMode === 'stir' ? Math.sin(sepLab.time * 7) * 46 : Math.sin(progress * 15) * 12;
        // 1208 refine：玻璃棒（水面下那段畫在液面之前，會被液面染色；水面上那段畫在杯壁前層之前）
        const a = V(62, 330, -18), b = V(swing, 35, 6);
        const ly = beaker.liquidY != null ? beaker.liquidY + 1.2 : -1;
        if (beaker.dMin != null && ly > b.y && ly < a.y) {
            const k = (ly - b.y) / (a.y - b.y), m = V(b.x + (a.x - b.x) * k, ly, b.z + (a.z - b.z) * k);
            queueRod(b, m, 11, beaker.dMin + 1.0, true);
            queueRod(m, a, 11, beaker.dMin + 0.4, false);
        } else {
            queueRod(a, b, 11, beaker.dMin != null ? beaker.dMin + 0.4 : (P(V((a.x + b.x) / 2, 180, 0)) || { depth: 0 }).depth - 8, false);
        }
        sepV3RegisterHitTarget('rod', V((62 + swing) / 2, 182, -6), 54, tr('拖曳玻棒', 'Drag rod'));
        sepV3QueueLabel(V(0, 285, 0), progress >= 1 ? tr('食鹽已溶解｜細砂仍可見', 'Salt dissolved | Sand remains') : tr('拖曳玻棒或按示範攪拌', 'Drag the rod or demonstrate stirring'), '#fde047', -18);
    });

    /* ───────── 步驟二：過濾 ───────── */
    // 漏斗外壁：頸部上端 r7.5@196 → r12@210 → r108@325（錐面與原本相同）
    const FUN_TOP = 325, FUN_R = 108, FUN_BOT = 210, FUN_RB = 12, STEM_R = 7.5, STEM_TIP = 76;
    const funOuter = y => FUN_RB + (y - FUN_BOT) * (FUN_R - FUN_RB) / (FUN_TOP - FUN_BOT);
    const funInner = y => funOuter(y) - 3;
    const paperR = y => y <= 216 ? Math.max(0.5, 13.5 * (y - 211) / 5) : funInner(y) - 0.6;   // 濾紙貼漏斗內壁
    const PAPER_TOP = 316;

    function metalLine(a, b, width, depth, dark, light) {
        const pa = P(a), pb = P(b);
        if (!pa || !pb) return;
        const w = Math.max(1.5, width * (pa.scale + pb.scale) / 2);
        prim(depth, ctx => {
            ctx.save(); ctx.lineCap = 'round';
            ctx.strokeStyle = dark || '#4c5a60'; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
            ctx.strokeStyle = 'rgba(150,170,176,.85)'; ctx.lineWidth = w * .55; ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
            ctx.strokeStyle = light || 'rgba(225,236,240,.85)'; ctx.lineWidth = Math.max(0.8, w * .16);
            ctx.beginPath(); ctx.moveTo(pa.x - w * .18, pa.y); ctx.lineTo(pb.x - w * .18, pb.y); ctx.stroke();
            ctx.restore();
        });
    }
    function metalRing(cx, y, cz, r, width, dBack, dFront) {
        const F = frame(V(cx, 0, cz), 0);
        const pts = ring(F, 40, () => ({ r, y }));
        const c = P(V(cx, y, cz));
        if (!pts || !c) return;
        const R = runs(pts, pts.map(p => p.depth < c.depth));
        const w = Math.max(1.5, width * c.scale);
        const draw = list => ctx => {
            ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            strokeRuns(ctx, list, '#46545a', w);
            strokeRuns(ctx, list, 'rgba(150,170,176,.9)', w * .5);
            ctx.translate(0, -w * .22); strokeRuns(ctx, list, 'rgba(228,238,242,.75)', Math.max(0.7, w * .14));
            ctx.restore();
        };
        prim(dBack, draw(R.B));
        prim(dFront, draw(R.F));
    }

    function queueStand(stemX, stemZ, ringY, dBack, dFront) {
        // 鐵架：底座放在桌子最後方（-z），預設視角下在接收燒杯右後方，不會疊在燒杯後面；立桿＋十字夾＋鐵環托住漏斗錐面
        const px = stemX, pz = -232;
        benchShadow(px + 10, pz - 2, 60, 0.8);
        sepV3QueueBox(px - 62, px + 78, 0, 9, pz - 34, pz + 30, '#58666c', '#39454a', 'rgba(170,190,196,.7)', 0);
        metalLine(V(px, 9, pz), V(px, 400, pz), 11, (P(V(px, 220, pz)) || { depth: 0 }).depth, '#46545a');
        sepV3QueueBox(px - 12, px + 12, ringY - 12, ringY + 12, pz - 12, pz + 12, '#9a6a3c', '#7a5230', 'rgba(240,205,160,.6)', -2);
        const ringR = funOuter(ringY) + 1.5;
        metalLine(V(px, ringY, pz + 10), V(stemX, ringY, stemZ - ringR), 6, (P(V((px + stemX) / 2, ringY, (pz + stemZ - ringR) / 2)) || { depth: 0 }).depth - 1, '#46545a');
        metalRing(stemX, ringY, stemZ, ringR, 6, dBack, dFront);
    }

    function queueFunnel(stemX, stemZ, paperSand, liquidLevel, draining) {
        const F = frame(V(stemX, 0, stemZ), 0);
        const n = 44;
        const camL = F.toLocal(cachedCamera().camera), thF = Math.atan2(camL.z, camL.x);
        const top = ring(F, n, () => ({ r: FUN_R, y: FUN_TOP }));
        const topIn = ring(F, n, () => ({ r: FUN_R - 3.2, y: FUN_TOP - 0.6 }));
        const bead = ring(F, n, () => ({ r: FUN_R + 0.9, y: FUN_TOP - 3.6 }));
        const neck = ring(F, 20, () => ({ r: STEM_R, y: 196 }));
        const cT = P(V(stemX, FUN_TOP, stemZ)), cC = P(V(stemX, 270, stemZ)), cB = P(V(stemX, 196, stemZ));
        if (!top || !topIn || !bead || !neck || !cT || !cC || !cB) return null;
        let dMin = Infinity, dMax = -Infinity;
        top.forEach(p => { dMin = Math.min(dMin, p.depth); dMax = Math.max(dMax, p.depth); });
        const sc = cC.scale;
        const at = (th, r, y) => P(F.w(Math.cos(th) * r, y, Math.sin(th) * r));
        const qL = at(thF + 0.8, 60, 270);
        const ax = cT.x - cB.x, ay = cT.y - cB.y;
        const sgn = qL && (ax * (qL.y - cC.y) - ay * (qL.x - cC.x)) < 0 ? 1 : -1;
        const thL = thF + sgn * Math.PI / 2, thR = thF - sgn * Math.PI / 2;
        const coneLine = (th, dr, y0, y1) => { const a = at(th, funOuter(y0) + dr, y0), b = at(th, funOuter(y1) + dr, y1); return a && b ? [a, b] : null; };
        const silL = [at(thL, STEM_R, 196), at(thL, FUN_RB, FUN_BOT), at(thL, FUN_R, FUN_TOP)], silR = [at(thR, STEM_R, 196), at(thR, FUN_RB, FUN_BOT), at(thR, FUN_R, FUN_TOP)];
        if (silL.some(p => !p) || silR.some(p => !p)) return null;
        const inL = coneLine(thL - sgn * 0.06, -3, 214, FUN_TOP - 1), inR = coneLine(thR + sgn * 0.06, -3, 214, FUN_TOP - 1);
        const hi = [at(thF + sgn * 0.5, funOuter(222), 222), at(thF + sgn * 0.5, funOuter(312), 312), at(thF + sgn * 0.62, funOuter(312), 312), at(thF + sgn * 0.62, funOuter(222), 222)];
        const body = hull(top.concat(neck));
        const topR = runs(top, top.map(p => p.depth < cT.depth));
        const inRun = runs(topIn, topIn.map(p => p.depth < cT.depth));
        const beadR = runs(bead, bead.map(p => p.depth < cT.depth));
        const sL = at(thL, funOuter(270), 270), sR = at(thR, funOuter(270), 270);
        const tint = '223,252,255';
        // 濾紙：錐形、貼著漏斗內壁；-x 側（玻棒靠的那側）是三層，另一側一層
        const pTop = ring(F, n, () => ({ r: paperR(PAPER_TOP), y: PAPER_TOP }));
        const apex = P(V(stemX, 211, stemZ));
        const pc = P(V(stemX, PAPER_TOP, stemZ));
        if (!pTop || !apex || !pc) return null;
        const paperRun = runs(pTop, pTop.map(p => p.depth < pc.depth));
        const triF = [], triB = [];
        const camPos = cachedCamera().camera;
        for (let i = 0; i < n; i++) {
            const t = (i + 0.5) / n * TAU;
            const tri = Math.cos(t) < 0;                       // 三層側：θ∈(π/2, 3π/2)
            const nx = Math.cos(t), nz = Math.sin(t), ny = -(FUN_R - FUN_RB) / (FUN_TOP - FUN_BOT);
            const wp = V(stemX + nx * paperR(266), 266, stemZ + nz * paperR(266));
            const facing = (camPos.x - wp.x) * nx + (camPos.y - wp.y) * ny + (camPos.z - wp.z) * nz > 0;
            const seg = { a: pTop[i], b: pTop[(i + 1) % n], tri };
            (facing ? triF : triB).push(seg);
        }
        const creases = [Math.PI / 2, 3 * Math.PI / 2, Math.PI / 2 + 0.16].map(t => [at(t, paperR(PAPER_TOP), PAPER_TOP), apex]);
        const paperFill = (ctx, segs, onlyTri, style) => {
            ctx.fillStyle = style; ctx.beginPath();
            segs.forEach(s => { if (onlyTri && !s.tri) return; ctx.moveTo(apex.x, apex.y); ctx.lineTo(s.a.x, s.a.y); ctx.lineTo(s.b.x, s.b.y); ctx.closePath(); });
            ctx.fill();
        };
        const dBackF = dMax + 0.5, dFrontF = dMin - 0.5;
        // 後層：漏斗玻璃、濾紙內面（後半）
        prim(dBackF, ctx => {
            ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
            if (sL && sR) fillPoly(ctx, body, grad(ctx, sL, sR, [[0, 'rgba(' + tint + ',.18)'], [0.14, 'rgba(' + tint + ',.05)'], [0.86, 'rgba(' + tint + ',.06)'], [1, 'rgba(' + tint + ',.2)']]));
            strokeRuns(ctx, topR.B, 'rgba(' + tint + ',.66)', Math.max(1.2, 2.6 * sc));
            strokeRuns(ctx, inRun.B, 'rgba(' + tint + ',.36)', Math.max(0.8, 1.1 * sc));
            ctx.restore();
        });
        prim(dBackF - 0.2, ctx => {
            ctx.save(); ctx.lineJoin = 'round';
            const pg = grad(ctx, apex, pc, [[0, 'rgba(196,204,200,.70)'], [1, 'rgba(246,244,236,.66)']]);
            paperFill(ctx, triB, false, pg);
            paperFill(ctx, triB, true, 'rgba(255,255,250,.16)');
            ctx.strokeStyle = 'rgba(150,150,140,.45)'; ctx.lineWidth = Math.max(0.7, 1 * sc);
            ctx.beginPath(); creases.forEach(c => { if (c[0]) { ctx.moveTo(c[0].x, c[0].y); ctx.lineTo(c[1].x, c[1].y); } }); ctx.stroke();
            strokeRuns(ctx, paperRun.B, 'rgba(250,248,240,.9)', Math.max(0.9, 1.5 * sc));
            ctx.restore();
        });
        // 漏斗內液體（液面低於濾紙上緣）
        let dLiquid = dMin + 0.8;
        if (liquidLevel > 0) {
            const liquidY = 219 + liquidLevel * 88;
            const rl = paperR(liquidY) - 1.2;
            const surf = ring(F, n, () => ({ r: rl, y: liquidY }));
            const edge = ring(F, n, () => ({ r: rl + 0.4, y: liquidY + 1.6 }));
            const lb = ring(F, 12, () => ({ r: paperR(219) - 1, y: 219 }));
            const pS = P(V(stemX, liquidY, stemZ)), pB = P(V(stemX, 219, stemZ));
            const pNear = at(thF, rl, liquidY), pFar = at(thF + Math.PI, rl, liquidY);
            if (surf && edge && lb && pS && pB && pNear && pFar) {
                const bodyL = hull(edge.concat(lb));
                prim(dLiquid, ctx => {
                    ctx.save();
                    fillPoly(ctx, bodyL, grad(ctx, pS, pB, [[0, 'rgba(56,189,248,.26)'], [1, 'rgba(14,116,144,.55)']]));
                    fillPoly(ctx, surf, grad(ctx, pNear, pFar, [[0, 'rgba(56,189,248,.34)'], [1, 'rgba(190,240,255,.46)']]));
                    strokePoly(ctx, edge, 'rgba(206,248,255,.85)', Math.max(1, 1.5 * sc), true);
                    ctx.restore();
                });
            }
        }
        // 前層：濾紙外面（前半，透過玻璃看）、漏斗玻璃前緣
        prim(dMin + 0.3, ctx => {
            ctx.save(); ctx.lineJoin = 'round';
            paperFill(ctx, triF, false, 'rgba(238,236,226,.34)');
            paperFill(ctx, triF, true, 'rgba(250,248,240,.14)');
            strokeRuns(ctx, paperRun.F, 'rgba(250,248,240,.92)', Math.max(0.9, 1.5 * sc));
            ctx.restore();
        });
        prim(dFrontF, ctx => {
            ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
            if (hi.every(Boolean)) fillPoly(ctx, hi, 'rgba(255,255,255,.30)');
            if (inL) strokePoly(ctx, inL, 'rgba(' + tint + ',.34)', Math.max(0.8, 1.1 * sc));
            if (inR) strokePoly(ctx, inR, 'rgba(' + tint + ',.34)', Math.max(0.8, 1.1 * sc));
            strokePoly(ctx, silL, 'rgba(' + tint + ',.82)', Math.max(1.1, 2.2 * sc));
            strokePoly(ctx, silR, 'rgba(' + tint + ',.82)', Math.max(1.1, 2.2 * sc));
            ctx.fillStyle = 'rgba(' + tint + ',.16)'; ctx.beginPath(); path(ctx, top, true); path(ctx, topIn.slice().reverse(), true); ctx.fill('evenodd');
            strokeRuns(ctx, beadR.F, 'rgba(' + tint + ',.40)', Math.max(0.8, 1.3 * sc));
            strokeRuns(ctx, inRun.F, 'rgba(' + tint + ',.5)', Math.max(0.8, 1.1 * sc));
            strokeRuns(ctx, topR.F, 'rgba(234,252,255,.96)', Math.max(1.3, 2.8 * sc));
            ctx.restore();
        });
        return { dMin, dMax, dBack: dBackF, dFront: dFrontF, dLiquid, sc, thF };
    }

    /* 漏斗頸：細玻璃管，下端斜口，斜口尖端（-x 側）貼接收燒杯內壁 */
    function queueStem(stemX, stemZ, filled, receiver, filmTo) {
        const F = frame(V(stemX, 0, stemZ), 0), n = 18;
        const tipY = t => STEM_TIP + 9 * (1 + Math.cos(t)) / 2;   // θ=π（-x，杯壁側）最低
        const top = ring(F, n, () => ({ r: STEM_R, y: 200 }));
        const bot = ring(F, n, t => ({ r: STEM_R, y: tipY(t) }));
        const c = P(V(stemX, 140, stemZ));
        const camL = F.toLocal(cachedCamera().camera), thF = Math.atan2(camL.z, camL.x);
        if (!top || !bot || !c) return;
        const at = (th, r, y) => P(F.w(Math.cos(th) * r, y, Math.sin(th) * r));
        const sA = [at(thF + Math.PI / 2, STEM_R, 200), at(thF + Math.PI / 2, STEM_R, tipY(thF + Math.PI / 2))];
        const sB = [at(thF - Math.PI / 2, STEM_R, 200), at(thF - Math.PI / 2, STEM_R, tipY(thF - Math.PI / 2))];
        const hiL = [at(thF + 0.55, STEM_R, 196), at(thF + 0.55, STEM_R, tipY(thF + 0.55) + 3)];
        const col = [at(thF + Math.PI / 2, STEM_R - 2, 200), at(thF + Math.PI / 2, STEM_R - 2, tipY(thF + Math.PI / 2) + 1), at(thF - Math.PI / 2, STEM_R - 2, tipY(thF - Math.PI / 2) + 1), at(thF - Math.PI / 2, STEM_R - 2, 200)];
        const body = hull(top.concat(bot));
        const film = filmTo ? filmTo.map(P) : null;
        prim(c.depth, ctx => {
            ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            fillPoly(ctx, body, 'rgba(223,252,255,.07)');
            if (filled && col.every(Boolean)) fillPoly(ctx, col, 'rgba(56,189,248,.45)');
            if (sA.every(Boolean)) strokePoly(ctx, sA, 'rgba(223,252,255,.8)', Math.max(1, 1.6 * c.scale));
            if (sB.every(Boolean)) strokePoly(ctx, sB, 'rgba(223,252,255,.8)', Math.max(1, 1.6 * c.scale));
            if (hiL.every(Boolean)) strokePoly(ctx, hiL, 'rgba(255,255,255,.55)', Math.max(1, 2.2 * c.scale));
            strokePoly(ctx, bot, 'rgba(223,252,255,.75)', Math.max(0.8, 1.2 * c.scale), true);
            if (film && film.every(Boolean) && film.length > 1) {
                strokePoly(ctx, film, 'rgba(56,189,248,.7)', Math.max(1.5, 3.4 * c.scale));
                strokePoly(ctx, film, 'rgba(200,245,255,.7)', Math.max(0.7, 0.9 * c.scale));
            }
            ctx.restore();
        });
    }

    setGlobal('sepV3BuildStep2', function () {
        sepV3BuildBench();
        const pourProgress = sepLab.filterProgress;
        const drainProgress = sepLab.filterDrainProgress;
        const filtrateProgress = sepFiltrateProgress();
        const funnelLiquidLevel = sepFunnelLiquidLevel();
        const isPouring = sepLab.filtering && pourProgress < 1;
        const isDraining = sepLab.filtering && pourProgress >= 1 && drainProgress < 1;
        const receiver = sepV3QueueBeaker(118, 28, 94, 190, filtrateProgress * .64);
        // 1208 refine（化學修正）：漏斗頸斜口尖端要碰到接收燒杯內壁。原本 stemX=33（頸外緣 x=25）穿出杯壁，
        // 改為 40：頸外緣 x=32.5＝接收燒杯在 y=76 的內壁位置。漏斗、玻棒、倒液燒杯都以 stemX 為基準，一起平移 7。
        const stemX = 40;
        const stemZ = 28;
        const funnel = queueFunnel(stemX, stemZ, Math.floor(34 * pourProgress), funnelLiquidLevel, isDraining);
        if (funnel) queueStand(stemX, stemZ, 300, funnel.dBack + 0.3, funnel.dFront - 0.3);
        // 濾液：漏斗頸裝滿濾液；從斜口尖端沿接收燒杯內壁流到液面（不拋射）
        const receiverLiquidY = receiver.baseY + 18 + (receiver.height - 42) * filtrateProgress * .64;
        let film = null;
        if ((isPouring || isDraining) && funnelLiquidLevel > 0 && receiver.rAt) {
            film = [];
            if (receiverLiquidY < STEM_TIP) {
                for (let y = STEM_TIP; y >= receiverLiquidY - 0.1; y -= 8) {
                    const r = receiver.rAt(y) - 2.6 - 0.8;
                    film.push(V(118 - r, Math.max(y, receiverLiquidY), stemZ));
                }
            } else film = null;
        }
        queueStem(stemX, stemZ, funnelLiquidLevel > 0, receiver, film);

        const sourceRadius = 72;
        const sourceHeight = 165;
        const sourceLiquidFraction = Math.max(0, 1 - pourProgress) * .72;
        const sourceLocalLevel = 12 + (sourceHeight - 42) * sourceLiquidFraction;
        const sourceAngle = sepSourcePourAngle(pourProgress, sourceRadius, sourceHeight, sourceLocalLevel);
        // 尖脣固定在玻棒接觸點；燒杯繞尖脣轉動（同原本）
        const sourceLipAnchor = V(stemX - 76, 357, stemZ - 4);
        const sourceLipOffset = sepV3RotateLocal(V(sourceRadius, sourceHeight, 0), V(0, 0, 0), sourceAngle);
        const sourceCenter = sepV3Sub(sourceLipAnchor, sourceLipOffset);
        const source = sepV3QueueTiltedBeaker(sourceCenter, sourceRadius, sourceHeight, sourceAngle, sourceLiquidFraction);
        const sourceHandle = sepV3RotateLocal(V(0, sourceHeight * .54, 0), sourceCenter, sourceAngle);
        sepV3RegisterHitTarget('source-beaker', sourceHandle, 66, tr('拖曳燒杯倒液', 'Drag beaker to pour'));

        const sourceSandCount = Math.round(34 * (1 - pourProgress));
        for (let i = 0; i < sourceSandCount; i++) {
            const angle = sepRand(i, 220) * Math.PI * 2;
            const radius = Math.sqrt(sepRand(i, 221)) * sourceRadius * .68;
            const localPoint = V(Math.cos(angle) * radius, 17 + sepRand(i, 222) * 25, Math.sin(angle) * radius);
            sepV3QueueIrregularFlake(sepV3RotateLocal(localPoint, sourceCenter, sourceAngle), 5.2, i + 510, -7);
        }
        const filterSandCount = Math.floor(34 * pourProgress);
        for (let i = 0; i < filterSandCount; i++) {
            const y = 221 + sepRand(i, 223) * 34;
            const paperRadius = 14 + (y - 216) / 100 * (94 - 14);
            const radius = Math.sqrt(sepRand(i, 224)) * Math.max(3, paperRadius - 8);
            const angle = sepRand(i, 225) * Math.PI * 2;
            sepV3QueueIrregularFlake(V(stemX + Math.cos(angle) * radius, y, stemZ + Math.sin(angle) * radius), 5.2, i + 610, -8);
        }

        const rodEnd = V(stemX - 70, 307, stemZ - 4);
        // 必考幾何：尖脣是玻棒路徑上的共同點，兩者必須精確接觸（同原本）
        const lipToFunnel = sepV3Sub(rodEnd, source.lip);
        const rodStart = sepV3Sub(source.lip, sepV3Scale(lipToFunnel, 1.55));
        const rodDepth = funnel ? funnel.dMin + 0.5 : (P(source.lip) || { depth: 0 }).depth - 8;
        queueRod(rodStart, rodEnd, 9, rodDepth, false);
        if (isPouring) {
            // 液流貼著玻棒（畫在玻棒下緣），到玻棒末端後沿三層濾紙內壁流到液面
            const a = P(sepV3Add(source.lip, V(0, 1.5, 0))), b = P(sepV3Add(rodEnd, V(0, 1.5, 0)));
            const dir = sepV3Normalize(V(rodEnd.x - stemX, 0, rodEnd.z - stemZ));
            const ly = 219 + funnelLiquidLevel * 88;
            const wallPts = [];
            for (let y = 303; y >= ly; y -= 9) { const r = paperR(y) - 1.6; wallPts.push(V(stemX + dir.x * r, y, stemZ + dir.z * r)); }
            if (ly < 303) { const r = paperR(ly) - 1.6; wallPts.push(V(stemX + dir.x * r, ly + 1, stemZ + dir.z * r)); }
            const wp = [b].concat(wallPts.map(P));
            const grains = [];
            for (let i = 0; i < 4; i++) {
                const travel = (sepLab.time * .62 + i / 4) % 1;
                grains.push(P(sepV3Add(source.lip, sepV3Scale(lipToFunnel, travel))));
            }
            if (a && b) prim(rodDepth - 0.1, ctx => {
                ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
                const w = Math.max(2, 4.6 * (a.scale + b.scale) / 2);
                ctx.strokeStyle = 'rgba(56,189,248,.82)'; ctx.lineWidth = w;
                ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
                if (wp.every(Boolean) && wp.length > 1) { ctx.lineWidth = w * .8; ctx.beginPath(); path(ctx, wp, false); ctx.stroke(); }
                ctx.strokeStyle = 'rgba(215,248,255,.8)'; ctx.lineWidth = Math.max(0.8, w * .22);
                ctx.setLineDash([w * 1.6, w * 2.4]); ctx.lineDashOffset = -sepLab.time * 60;
                ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
                ctx.setLineDash([]);
                grains.forEach(g => {
                    if (!g) return;
                    ctx.beginPath(); ctx.arc(g.x, g.y, Math.max(1.5, 4 * g.scale), 0, TAU);
                    ctx.fillStyle = '#7b8488'; ctx.fill(); ctx.strokeStyle = '#364248'; ctx.lineWidth = 1; ctx.stroke();
                });
                ctx.restore();
            });
        }
    });

    /* ───────── 酒精燈火焰：sepV3QueueFlame(basePoint, ceilingY, depthOverride) ───────── */
    setGlobal('sepV3QueueFlame', function (basePoint, ceilingY = 181, depthOverride) {
        const flicker = Math.sin(sepLab.time * 14) * 2.2;
        const topY = Math.min(ceilingY, basePoint.y + 35 + flicker);
        const height = Math.max(22, topY - basePoint.y);
        const pb = P(basePoint), pt = P(V(basePoint.x, basePoint.y + height, basePoint.z));
        if (!pb || !pt) return;
        prim(depthOverride != null ? depthOverride : pb.depth - 7, ctx => {
            const dx = pt.x - pb.x, dy = pt.y - pb.y, L = Math.hypot(dx, dy);
            if (L < 2) return;
            ctx.save();
            ctx.translate(pb.x, pb.y); ctx.rotate(Math.atan2(dx, -dy));
            if (window.ChemGlass && ChemGlass.flame) {
                // ChemGlass.flame 會再乘一點閃爍，這裡用投影後的高度；寬度依世界寬約 17 換算
                ChemGlass.flame(ctx, 0, 0, L / 1.03, sepLab.time, { w: clamp(17 * pb.scale / (L * 0.3), 0.9, 1.9) });
            } else {
                ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.ellipse(0, -L / 2, L * .22, L / 2, 0, 0, TAU); ctx.fill();
            }
            ctx.restore();
        });
    });

    /* ───────── 步驟三：加熱蒸發 ───────── */
    function cylSolid(cx, cz, r, y0, y1, cols, depth, topCol, hole) {
        const F = frame(V(cx, 0, cz), 0), n = 22;
        const top = ring(F, n, () => ({ r, y: y1 })), bot = ring(F, n, () => ({ r, y: y0 }));
        const camL = F.toLocal(cachedCamera().camera), thF = Math.atan2(camL.z, camL.x);
        const at = (th, y) => P(F.w(Math.cos(th) * r, y, Math.sin(th) * r));
        const sA = at(thF + Math.PI / 2, (y0 + y1) / 2), sB = at(thF - Math.PI / 2, (y0 + y1) / 2);
        const hp = hole ? ring(F, 16, () => ({ r: hole, y: y1 + 0.2 })) : null;
        const camAbove = cachedCamera().camera.y > y1;
        if (!top || !bot || !sA || !sB) return;
        const body = hull(top.concat(bot));
        const c = P(V(cx, y1, cz));
        prim(depth, ctx => {
            ctx.save();
            fillPoly(ctx, body, grad(ctx, sA, sB, cols.map((cc, i) => [i / (cols.length - 1), cc])));
            if (camAbove) { fillPoly(ctx, top, topCol); if (hp) fillPoly(ctx, hp, 'rgba(60,45,20,.55)'); }
            strokePoly(ctx, top, 'rgba(255,245,205,.45)', Math.max(0.7, 1 * (c ? c.scale : 0.6)), true);
            ctx.restore();
        });
    }

    function queueLamp(lampX, lampZ, lit) {
        // 燈身外形：底 r70@12 → 頂 r45@110（端點同原本），中段略鼓成圓肩
        const g = glass({
            F: frame(V(lampX, 0, lampZ), 0), n: 36,
            prof: [{ y: 12, r: 70 }, { y: 42, r: 70 }, { y: 72, r: 63 }, { y: 96, r: 52 }, { y: 110, r: 45 }],
            wall: 3, base: 6, bead: false, tint: '214,240,250',
            shadow: { x: lampX, z: lampZ, a: 0.9 }
        });
        if (!g) return null;
        const F = frame(V(lampX, 0, lampZ), 0);
        // 酒精：y 18～62，貼著燈身內壁（原本 r62 的圓柱會穿出燈身，改為內壁半徑）
        const aTop = 62;
        liquidUpright(F, g.rAt, 3, 18, { y: aTop, col: '120,190,240' }, 36, g.dMin, g.thF, g.sgn);
        // 燈芯：從燈頭往下穿過燈頸，一路泡進酒精（液面下那段畫在液面之前，會被染色）
        const wickPts = [V(lampX, 104, lampZ), V(lampX + 1.5, 84, lampZ), V(lampX - 1, aTop + 1.2, lampZ), V(lampX - 3, 44, lampZ), V(lampX + 3, 30, lampZ), V(lampX + 11, 23, lampZ)];
        const wp = wickPts.map(P);
        if (wp.every(Boolean)) {
            const w = Math.max(2, 7 * wp[2].scale);
            const drawWick = (pts) => ctx => {
                ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
                ctx.strokeStyle = '#e8dfc6'; ctx.lineWidth = w; ctx.beginPath(); path(ctx, pts, false); ctx.stroke();
                ctx.strokeStyle = 'rgba(150,130,90,.5)'; ctx.lineWidth = Math.max(0.6, w * .18); ctx.setLineDash([w * .5, w * .6]);
                ctx.beginPath(); path(ctx, pts, false); ctx.stroke(); ctx.setLineDash([]);
                ctx.restore();
            };
            prim(g.dMin + 1.0, drawWick(wp.slice(2)));
            prim(g.dMin + 0.4, drawWick(wp.slice(0, 3)));
        }
        // 黃銅燈頭（原本 r28、103～128）＋燈芯頭（r8、126～143），點過的燈芯頭焦黑
        cylSolid(lampX, lampZ, 28, 103, 128, ['#6b5a25', '#a88f43', '#efe0a0', '#b49a4a', '#5f4f20'], g.front - 0.5, '#d4bd6e', 10);
        const wF = frame(V(lampX, 0, lampZ), 0);
        const wTop = ring(wF, 14, () => ({ r: 8, y: 143 })), wBot = ring(wF, 14, () => ({ r: 8, y: 127 }));
        const wc = P(V(lampX, 135, lampZ));
        if (wTop && wBot && wc) {
            const camL = wF.toLocal(cachedCamera().camera), thF = Math.atan2(camL.z, camL.x);
            const sA = P(wF.w(Math.cos(thF + Math.PI / 2) * 8, 135, Math.sin(thF + Math.PI / 2) * 8)), sB = P(wF.w(Math.cos(thF - Math.PI / 2) * 8, 135, Math.sin(thF - Math.PI / 2) * 8));
            const pTop = P(V(lampX, 145, lampZ)), pBot = P(V(lampX, 127, lampZ));
            const body = hull(wTop.concat(wBot));
            const burnt = lit || sepLab.heatProgress > 0;
            prim(g.front - 1, ctx => {
                ctx.save();
                if (sA && sB) fillPoly(ctx, body, grad(ctx, sA, sB, [[0, '#cbbd96'], [0.45, '#f7f0dc'], [1, '#b9aa80']]));
                fillPoly(ctx, wTop, '#efe6cc');
                if (burnt && pTop && pBot) fillPoly(ctx, body, grad(ctx, pTop, pBot, [[0, 'rgba(40,30,22,.95)'], [0.32, 'rgba(60,45,30,.55)'], [0.5, 'rgba(70,55,40,0)']]));
                ctx.restore();
            });
        }
        return g;
    }

    function queueDish(depthOff) {
        // 瓷製蒸發皿：底 r84@192 → 口 r132@225（端點同原本），外形微鼓；圈足 r60 坐在網上（184～192）
        const F = frame(V(0, 0, 0), 0), n = 44;
        const prof = [];
        for (let k = 0; k <= 5; k++) { const t = k / 5; prof.push({ y: 192 + 33 * t, r: 84 + 48 * (0.35 * t + 0.65 * (1 - (1 - t) * (1 - t))) }); }
        const rings = prof.map(q => ring(F, n, () => ({ r: q.r, y: q.y })));
        const foot = ring(F, 24, () => ({ r: 60, y: 185 })), footT = ring(F, 24, () => ({ r: 66, y: 192 }));
        const sp = t => Math.exp(-Math.pow(Math.atan2(Math.sin(t), Math.cos(t)) / 0.22, 2));
        const rimO = ring(F, n, t => ({ r: 132 + 7 * sp(t), y: 225 + 1.2 * sp(t) }));
        const rimI = ring(F, n, t => ({ r: 125 + 6 * sp(t), y: 225 + 0.8 * sp(t) }));
        const cT = P(V(0, 225, 0)), cF = P(V(0, 193, 0));
        if (rings.some(r => !r) || !foot || !footT || !rimO || !rimI || !cT || !cF) return null;
        let dMin = Infinity, dMax = -Infinity;
        rimO.concat(rings[0]).forEach(p => { dMin = Math.min(dMin, p.depth); dMax = Math.max(dMax, p.depth); });
        const camL = F.toLocal(cachedCamera().camera), thF = Math.atan2(camL.z, camL.x);
        const camAbove = cachedCamera().camera.y > 225;
        const at = (th, r, y) => P(F.w(Math.cos(th) * r, y, Math.sin(th) * r));
        const sA = at(thF + Math.PI / 2, 120, 214), sB = at(thF - Math.PI / 2, 120, 214);
        const nearI = at(thF, 125, 225), farI = at(thF + Math.PI, 125, 225);
        const qL = at(thF + 0.8, 120, 214);
        const sgn = qL && cT && (qL.x < cT.x) ? 1 : -1;
        const hi = [at(thF + sgn * 0.55, 96, 197), at(thF + sgn * 0.55, 128, 221), at(thF + sgn * 0.7, 128, 221), at(thF + sgn * 0.7, 96, 197)];
        const body = hull([].concat(...rings, rimO));
        const footBody = hull(foot.concat(footT));
        const rimR = runs(rimO, rimO.map(p => p.depth < cT.depth));
        const sc = cT.scale;
        prim(dMax + 0.5 + depthOff, ctx => {
            ctx.save(); ctx.lineJoin = 'round';
            if (sA && sB) {
                fillPoly(ctx, footBody, grad(ctx, sA, sB, [[0, '#7e8684'], [0.4, '#d9d5c9'], [1, '#6f7775']]));
                fillPoly(ctx, body, grad(ctx, sA, sB, [[0, '#8b9493'], [0.22, '#e4e1d7'], [0.36, '#fbf9f2'], [0.62, '#d6d3c8'], [1, '#7d8685']]));
            }
            if (hi.every(Boolean)) fillPoly(ctx, hi, 'rgba(255,255,255,.55)');
            if (camAbove && nearI && farI) {
                // 內面淺弧：遠側內壁朝向鏡頭較亮，近側較暗；中央皿底略深
                fillPoly(ctx, rimI, grad(ctx, nearI, farI, [[0, '#a7adaa'], [0.45, '#d9d6cc'], [1, '#f6f3ea']]));
                const rg = ctx.createRadialGradient(cF.x, cF.y, 2, cF.x, cF.y, 80 * sc);
                rg.addColorStop(0, 'rgba(120,128,124,.22)'); rg.addColorStop(1, 'rgba(120,128,124,0)');
                fillPoly(ctx, rimI, rg);
                // 杯緣厚度（平頂白瓷環）
                ctx.fillStyle = '#f4f1e8'; ctx.beginPath(); path(ctx, rimO, true); path(ctx, rimI.slice().reverse(), true); ctx.fill('evenodd');
                strokePoly(ctx, rimI, 'rgba(140,146,142,.75)', Math.max(0.7, 1 * sc), true);
            }
            strokeRuns(ctx, rimR.B, 'rgba(250,247,238,.9)', Math.max(1, 1.6 * sc));
            ctx.restore();
        });
        prim(dMin - 0.5 + depthOff, ctx => {
            ctx.save(); ctx.lineJoin = 'round';
            strokeRuns(ctx, rimR.F, '#fffdf6', Math.max(1.2, 2.4 * sc));
            ctx.restore();
        });
        return { dMin, dMax, sc, thF };
    }

    /* ───────── 步驟三：蒸發結晶的時間軸（1208 重做；巨觀與微觀共用同一個 heatProgress） ─────────
       老師指正：水要連續慢慢變少，飽和後晶體才在水最少的地方零星成核、一點一點長大；不能水還很多就撒滿晶體。
       heatProgress p（0～1）：
         加熱中      p 每秒 +1/28（約 23.5 秒到 p=0.84「水剩一點點」）
         停火後      p ≥ SAFE 時靠餘熱每秒 +0.024，再約 6.5 秒蒸乾（p=1）
         未停火      p ≥ WARN 時過熱警示並自動熄火（餘熱照樣蒸乾，晶體留在皿內）
       水量 w = 1 − p/0.985（與 p 成正比連續下降）
       飽和：w ≤ 1/3（p ≈ 0.66，約第 19 秒）；之前一顆晶體都沒有
       析出的晶體量 c = 1 − w/(1/3)：溶在剩餘水中的鹽 ∝ 水量，其餘析出 → 水乾時 c = 1（＝原本溶進去的鹽全部） */
    const EV = {
        HEAT_RATE: 1 / 28, RESID_RATE: .024, SAFE: .80, WARN: .92, DRY_P: .985, SAT_W: 1 / 3,
        water(p) { return clamp(1 - p / EV.DRY_P, 0, 1); },
        crystal(p) { const w = EV.water(p); return w >= EV.SAT_W ? 0 : clamp(1 - w / EV.SAT_W, 0, 1); },
        // 1 水變少、變濃　2 剛飽和、開始成核　3 晶體長大　4 水乾了
        stage(p) { const w = EV.water(p), c = EV.crystal(p); return w <= 0 ? 4 : c <= 0 ? 1 : c < .25 ? 2 : 3; },
        last: null,
        tick() {
            const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
            const dt = EV.last == null ? .016 : clamp((now - EV.last) / 1000, 0, .1);
            EV.last = now;
            const centered = Math.hypot(sepLab.lampX, sepLab.lampZ) < 62;
            if (sepLab.heating && centered) {
                sepLab.heatProgress = Math.min(1, sepLab.heatProgress + dt * EV.HEAT_RATE);
                if (sepLab.heatProgress >= EV.WARN) { sepLab.warning = true; sepLab.heating = false; }
            } else if (!sepLab.heating && sepLab.heatProgress >= EV.SAFE && sepLab.heatProgress < 1) {
                sepLab.heatProgress = Math.min(1, sepLab.heatProgress + dt * EV.RESID_RATE);   // 餘熱
            }
        }
    };
    window.C1Evap = EV;

    // 瓷皿內面：口徑 r(y)（同 queueDish 的外形），皿底中央略凹 6（讓最後一灘水往中央縮小）
    const BASIN_R = y => { const t = clamp((y - 192) / 33, 0, 1); return 84 + 48 * (0.35 * t + 0.65 * (1 - (1 - t) * (1 - t))); };
    const FLOOR_DEPTH = 6, FILL_Y = 218;
    const basinVol = (() => {
        const tab = [];   // [y, V]
        let v = 0, y0 = 192 - FLOOR_DEPTH;
        for (let y = y0; y <= 192.0001; y += .25) { const rs2 = 84 * 84 * (y - y0) / FLOOR_DEPTH; tab.push([y, Math.PI * rs2 * (y - y0) / 2]); }
        v = tab[tab.length - 1][1];
        for (let y = 192.25; y <= 225.0001; y += .25) { const r = BASIN_R(y - .125); v += Math.PI * r * r * .25; tab.push([y, v]); }
        return tab;
    })();
    const V0 = (() => { for (const e of basinVol) if (e[0] >= FILL_Y) return e[1]; return basinVol[basinVol.length - 1][1]; })();
    function levelFor(w) {   // 剩 w 的水 → 水面高度與水面半徑
        const target = w * V0;
        let k = 0;
        while (k < basinVol.length - 1 && basinVol[k + 1][1] < target) k++;
        const a = basinVol[k], b = basinVol[Math.min(k + 1, basinVol.length - 1)];
        const y = b[1] > a[1] ? a[0] + (b[0] - a[0]) * (target - a[1]) / (b[1] - a[1]) : a[0];
        const r = y >= 192 ? BASIN_R(y) : 84 * Math.sqrt(Math.max(0, (y - 192 + FLOOR_DEPTH) / FLOOR_DEPTH));
        return { y, r };
    }
    const yOnBasin = r => { if (r <= 84) return 192; let lo = 192, hi = 225; for (let n = 0; n < 18; n++) { const m = (lo + hi) / 2; if (BASIN_R(m) < r) lo = m; else hi = m; } return (lo + hi) / 2; };
    // 晶體（1208 evap2；老師指正「水往下之後，脫離水面的食鹽不會再變大」）：
    // 晶體要泡在溶液裡、碰得到溶液中的離子才會長大；水面退到它下方（水面半徑小於它所在的半徑）後就停住、保持當時大小。
    //   ① 水線上的小鹽粒（rim 16 顆）：在當時水線正下方成核，水一退就露出 → 皿壁上留下一圈小鹽粒
    //   ② 皿底（floor 42 顆，一顆在正中央）：一直泡在水裡，到最後一灘水退到它旁邊才露出 → 皿底一堆大小不一的大晶體
    // 守恆：任何時刻全部晶體體積和 = c × VMAX（c＝析出量＝1−剩餘水量÷飽和時水量），新析出的量只分給「已成核且仍浸在水中」的晶體。
    const CRYSTALS = (() => {
        const list = [], GA = Math.PI * (3 - Math.sqrt(5));
        const lvlC = c => levelFor(EV.SAT_W * (1 - clamp(c, 0, 1)));
        // ① 水線上的小鹽粒 16 顆：在成核那一刻的水線正下方（剛好浸在溶液裡）成核，水一退就露出、停止長大
        for (let i = 0; i < 16; i++) {
            const n = i < 3 ? i * .02 : .06 + (i - 3) / 12 * .66 + (sepRand(i, 271) - .5) * .03;
            const r = lvlC(n).r - .5 - sepRand(i, 274) * 1.3;
            const ang = i * GA * 3.1 + sepRand(i, 275) * .5;
            list.push({ kind: 'rim', n, r, ang, k: .6 + 6 * n });
        }
        // ② 皿底 42 顆（一顆在正中央）：一直泡在水裡，水退到它旁邊才露出；彼此保持距離避免重疊
        const floor = [];
        for (let tries = 0; floor.length < 42 && tries < 6000; tries++) {
            const j = floor.length;
            const r = j === 0 ? 0 : 6 + Math.sqrt(sepRand(tries, 277)) * 72, ang = sepRand(tries, 278) * Math.PI * 2;
            const x = Math.cos(ang) * r, z = Math.sin(ang) * r;
            // 間距：外圈（後成核、較小）12，內圈 15.5 → 最後每顆都不會和鄰居重疊
            if (floor.some(f => Math.hypot(f.x - x, f.z - z) < (r > 60 || f.r > 60 ? 12 : 15.5))) continue;
            floor.push({ x, z, r, ang });
        }
        floor.forEach((f, j) => {
            const n = j < 6 ? j * .006 : clamp(.03 + (j - 6) / 35 * .72 + (sepRand(j, 279) - .5) * .05, .03, .8);
            list.push({ kind: 'floor', n, r: f.r, ang: f.ang, k: 1 });
        });
        list.forEach((cr, i) => {
            cr.x = Math.cos(cr.ang) * cr.r; cr.z = Math.sin(cr.ang) * cr.r; cr.y = yOnBasin(cr.r);
            // 露出水面的時刻（以析出量 c 計）：水面半徑退到比晶體所在半徑還小
            let lo = cr.n, hi = 1;
            if (lvlC(lo).r < cr.r) cr.cExp = lo; else { for (let t = 0; t < 40; t++) { const m = (lo + hi) / 2; if (lvlC(m).r < cr.r) hi = m; else lo = m; } cr.cExp = hi; }
        });
        // 數值模擬：c 每增加 dc，析出量 dc×VMAX 由「已成核、仍浸在水中」的晶體依表面積分攤；露出水面的晶體不再分到
        const VMAX = 34000, STEPS = 8000, REC = 800;
        const v = list.map(() => 0);
        list.forEach(cr => { cr.vt = new Float32Array(REC + 1); });
        for (let s = 1; s <= STEPS; s++) {
            const c = (s - .5) / STEPS;
            let sw = 0; const wts = list.map((cr, i) => { const a = c >= cr.n && c < cr.cExp ? cr.k * Math.pow(v[i] + 8, 2 / 3) : 0; sw += a; return a; });
            if (sw > 0) list.forEach((cr, i) => { v[i] += VMAX / STEPS * wts[i] / sw; });
            if (s % (STEPS / REC) === 0) list.forEach((cr, i) => { cr.vt[s / (STEPS / REC)] = v[i]; });
        }
        list.VMAX = VMAX; list.REC = REC;
        return list;
    })();
    EV.levelFor = levelFor;
    // 某析出量 c 時每顆晶體的狀態（體積表線性內插；露出後的表值固定不變）
    function crystalsAt(c) {
        const R = CRYSTALS.REC, u = clamp(c, 0, 1) * R, k = Math.min(R - 1, Math.floor(u)), f = u - k;
        return CRYSTALS.map(cr => {
            const vol = c >= cr.cExp ? cr.vt[R] : cr.vt[k] + (cr.vt[k + 1] - cr.vt[k]) * f;   // 露出後＝露出那一刻的體積（之後不再分到析出量）
            return { kind: cr.kind, x: cr.x, y: cr.y, z: cr.z, r: cr.r, n: cr.n, cExp: cr.cExp, vol, size: Math.cbrt(vol), submerged: c >= cr.n && c < cr.cExp };
        });
    }
    EV.crystalsAt = c => crystalsAt(c);
    EV.crystalsAtP = p => crystalsAt(EV.crystal(p));
    EV.VMAX = CRYSTALS.VMAX;

    setGlobal('sepV3BuildStep3', function () {
        sepV3BuildBench();
        const topY = 184;
        const camY = cachedCamera().camera.y;
        // 陶瓷纖維網是水平面：鏡頭在網上方時，網上的東西（蒸發皿、水、晶體、水氣）一定畫在網之後；在網下方則相反
        const UP = camY > topY ? -1000 : 500, GZ = camY > topY ? -500 : 250;
        // 三腳架：三支腳（座標同原本）＋頂部鐵環
        [25, 145, 265].forEach(deg => {
            const rad = deg * Math.PI / 180;
            const a = V(Math.cos(rad) * 105, topY, Math.sin(rad) * 105), b = V(Math.cos(rad) * 178, 8, Math.sin(rad) * 178);
            const pa = P(a), pb = P(b);
            if (!pa || !pb) return;
            benchShadow(b.x, b.z, 14, 0.8);
            metalLine(a, b, 14, (pa.depth + pb.depth) / 2 - 2, '#4f5d63');
        });
        // 陶瓷纖維網
        const gz = [V(-138, topY, -138), V(138, topY, -138), V(138, topY, 138), V(-138, topY, 138)].map(P);
        const gc = P(V(0, topY, 0));
        let gzDepth = null;
        if (gz.every(Boolean) && gc) {
            const gDepth = gz.reduce((s, p) => s + p.depth, 0) / 4 - 4 + GZ;
            gzDepth = gDepth;
            metalRing(0, topY - 3, 0, 105, 7, gDepth + 0.6, gDepth + 0.5);
            const mesh = [];
            for (let k = -11; k <= 11; k++) {
                const a1 = P(V(k * 12, topY + .6, -134)), b1 = P(V(k * 12, topY + .6, 134)), a2 = P(V(-134, topY + .6, k * 12)), b2 = P(V(134, topY + .6, k * 12));
                if (a1 && b1) mesh.push([a1, b1]); if (a2 && b2) mesh.push([a2, b2]);
            }
            const disc = ring(frame(V(0, 0, 0), 0), 36, () => ({ r: 74, y: topY + 1.2 }));
            const discIn = ring(frame(V(0, 0, 0), 0), 36, () => ({ r: 50, y: topY + 1.3 }));
            const fib = [];
            for (let i = 0; i < 40; i++) { const t = sepRand(i, 831) * TAU, r = Math.sqrt(sepRand(i, 832)) * 70; fib.push(P(V(Math.cos(t) * r, topY + 1.4, Math.sin(t) * r))); }
            const sc = gc.scale;
            prim(gDepth, ctx => {
                ctx.save(); ctx.lineCap = 'round';
                fillPoly(ctx, gz, 'rgba(190,206,210,.10)');
                ctx.strokeStyle = 'rgba(205,218,222,.55)'; ctx.lineWidth = Math.max(0.6, 0.9 * sc);
                ctx.beginPath(); mesh.forEach(m => { ctx.moveTo(m[0].x, m[0].y); ctx.lineTo(m[1].x, m[1].y); }); ctx.stroke();
                strokePoly(ctx, gz, '#dce8eb', Math.max(1, 2.2 * sc), true);
                if (disc && discIn) {
                    // 中央陶瓷纖維（白色、半透明，讓下方火焰仍看得到）
                    fillPoly(ctx, disc, 'rgba(236,232,220,.42)');
                    fillPoly(ctx, discIn, 'rgba(240,236,226,.16)');
                    strokePoly(ctx, disc, 'rgba(250,247,238,.65)', Math.max(0.8, 1.2 * sc), true);
                    ctx.fillStyle = 'rgba(160,155,140,.35)'; ctx.beginPath(); fib.forEach(p => { if (p) ctx.rect(p.x, p.y, 1.3, 1.3); }); ctx.fill();
                }
                ctx.restore();
            });
            // 火焰碰到網的地方發紅光
            const lampNear = Math.hypot(sepLab.lampX, sepLab.lampZ) < 100;
            if (sepLab.lampLit && lampNear) {
                const hc = P(V(sepLab.lampX, topY + 1.5, sepLab.lampZ));
                const hr = ring(frame(V(sepLab.lampX, 0, sepLab.lampZ), 0), 24, () => ({ r: 46, y: topY + 1.5 }));
                if (hc && hr) prim(gDepth - 0.02, ctx => {
                    ctx.save();
                    const rg = ctx.createRadialGradient(hc.x, hc.y, 1, hc.x, hc.y, 46 * hc.scale);
                    const fl = 0.85 + 0.15 * Math.sin(sepLab.time * 9);
                    rg.addColorStop(0, 'rgba(255,140,60,' + (0.5 * fl) + ')'); rg.addColorStop(0.5, 'rgba(255,90,40,' + (0.22 * fl) + ')'); rg.addColorStop(1, 'rgba(255,90,40,0)');
                    fillPoly(ctx, hr, rg);
                    ctx.restore();
                });
            }
        }
        // 酒精燈
        const lampX = sepLab.lampX, lampZ = sepLab.lampZ;
        const lamp = queueLamp(lampX, lampZ, sepLab.lampLit);
        // 火焰在網下方；為了教學看得清楚，鏡頭在網上方時把火焰畫在網之後、蒸發皿之前（不被半透明陶瓷纖維洗白）
        const flameDepth = camY > topY && gzDepth != null ? gzDepth - 0.1 : (lamp ? lamp.front - 2 : undefined);
        if (sepLab.lampLit) sepV3QueueFlame(V(lampX, 145, lampZ), 181, flameDepth);
        sepV3RegisterHitTarget('alcohol-lamp', V(lampX, 78, lampZ), 68, tr('拖曳酒精燈', 'Drag alcohol lamp'));
        // 蒸發皿
        const dish = queueDish(UP);
        // 水（1208 重做）：剩餘水量 w 由 C1Evap 算，水面高度依瓷皿實際容積換算——水位沿皿壁連續下降、水面圈連續縮小，最後在皿底中央縮成一小灘後乾掉
        const hp = sepLab.heatProgress, water = EV.water(hp), cAmt = EV.crystal(hp);
        const lvl = levelFor(water);
        const residual = !sepLab.heating && hp >= EV.SAFE && hp < 1;
        if (water > 0.0015 && dish) {
            const wr = Math.max(2, lvl.r - 1);
            const y = Math.max(lvl.y, 192.6);
            const F = frame(V(0, 0, 0), 0);
            const surf = ring(F, 40, () => ({ r: wr, y: y + 0.4 }));
            const edge = ring(F, 40, () => ({ r: wr + 0.5, y: y + 1.0 }));
            const pn = P(V(Math.cos(dish.thF) * wr, y, Math.sin(dish.thF) * wr)), pf = P(V(-Math.cos(dish.thF) * wr, y, -Math.sin(dish.thF) * wr));
            const bub = [];
            if (sepLab.heating) for (let i = 0; i < 9; i++) {
                const ph = (sepLab.time * (0.9 + sepRand(i, 841) * 0.8) + sepRand(i, 842)) % 1;
                const t = sepRand(i, 843) * TAU + Math.floor(sepLab.time * 0.9 + sepRand(i, 842)) * 2.3, r = Math.sqrt(sepRand(i, 844)) * wr * 0.8;
                bub.push({ p: P(V(Math.cos(t) * r, y + 0.8, Math.sin(t) * r)), k: ph });
            }
            // 水愈少愈淺（顏色變淡），但一直看得到
            const deep = clamp(0.35 + 0.65 * Math.sqrt(water), 0.35, 1);
            if (surf && edge && pn && pf) prim(dish.dMax + 0.3 + UP, ctx => {
                ctx.save();
                fillPoly(ctx, surf, grad(ctx, pn, pf, [[0, 'rgba(56,189,248,' + (0.5 * deep) + ')'], [1, 'rgba(170,230,252,' + (0.55 * deep + 0.1) + ')']]));
                strokePoly(ctx, edge, 'rgba(200,245,255,.9)', Math.max(0.9, 1.5 * dish.sc), true);
                bub.forEach(b => {
                    if (!b.p) return;
                    ctx.beginPath(); ctx.arc(b.p.x, b.p.y, Math.max(0.8, (1.5 + b.k * 3.5) * b.p.scale), 0, TAU);
                    ctx.strokeStyle = 'rgba(235,250,255,' + (0.75 * (1 - b.k)) + ')'; ctx.lineWidth = 1; ctx.stroke();
                });
                ctx.restore();
            });
        }
        // 晶體：飽和（c>0）之前一顆都沒有；之後每顆在自己的成核點原地長大（邊長＝體積的立方根），露出水面後大小凍結
        if (cAmt > 0) crystalsAt(cAmt).forEach(cr => {
            if (cr.size < 1.6) return;
            sepV3QueueCrystalCube(cr.x, cr.y + 0.6, cr.z, cr.size, -8 + UP, cr.submerged && water > 0.0015 ? 0.8 : 1);
        });
        if (sepLab.heating || residual) {
            // 水氣（白霧）：加熱時 14 團；停火後靠餘熱只剩少量、愈來愈淡
            const nPuff = sepLab.heating ? 14 : Math.round(6 * clamp(water / 0.15, 0.2, 1));
            const fade = sepLab.heating ? 1 : 0.6;
            for (let i = 0; i < nPuff; i++) {
                const rise = (sepLab.time * (25 + i) + i * 19) % 125;
                const p = P(V(Math.sin(i * 1.7 + sepLab.time) * 76 * clamp(lvl.r / 110, 0.3, 1), 245 + rise, Math.cos(i * 2.1) * 45));
                if (!p) continue;
                const r = Math.max(2, (7 + i % 4) * p.scale * 1.5), al = (0.2 * (1 - rise / 125) + 0.05) * fade;
                prim(p.depth - 4 + UP, ctx => {
                    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
                    g.addColorStop(0, 'rgba(232,246,250,' + al + ')'); g.addColorStop(1, 'rgba(232,246,250,0)');
                    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
                });
            }
        }
        if (sepLab.warning) {
            sepV3QueueRing(0, 229, 0, 142, 'rgba(251,146,60,.92)', 5, -12 + UP, 44);
            sepV3QueueLabel(V(0, 306, 0), tr('過熱警示：請立即停火', 'Overheat warning: stop heating now'), '#fb923c', -16);
        }
        sepV3QueueLabel(V(0, 410, 0), tr('蒸發皿・陶瓷纖維網・三角架・酒精燈', 'Basin · ceramic gauze · tripod · alcohol lamp'), '#fde047', -10);
    });

    /* ───────── 步驟四：取得晶體 ───────── */
    setGlobal('sepV3BuildStep4', function () {
        sepV3BuildBench();
        const dishes = [
            { x: sepLab.sandDishX, z: sepLab.sandDishZ, type: 'sand', id: 'sand-dish' },
            { x: sepLab.saltDishX, z: sepLab.saltDishZ, type: 'salt', id: 'salt-dish' }
        ];
        dishes.forEach(item => {
            // 玻璃皿：外徑 118、12～25 為厚玻璃底（顆粒放在 25 的皿面上），杯緣加高到 30
            glass({
                F: frame(V(item.x, 0, item.z), 0), n: 48,
                prof: [{ y: 12, r: 118 }, { y: 30, r: 118 }],
                wall: 3.2, base: 13, bead: false,
                rimCol: item.type === 'salt' ? 'rgba(242,236,217,.96)' : 'rgba(176,184,194,.96)',
                shadow: { x: item.x, z: item.z, a: 0.9 }
            });
            sepV3RegisterHitTarget(item.id, V(item.x, 30, item.z), 70, item.type === 'salt' ? tr('拖曳食鹽皿', 'Drag salt dish') : tr('拖曳細砂皿', 'Drag sand dish'));
            const count = sepLab.collected ? (item.type === 'salt' ? 42 : 50) : (item.type === 'salt' ? 30 : 36);
            for (let i = 0; i < count; i++) {
                const angle = i * Math.PI * (3 - Math.sqrt(5)) + (item.type === 'salt' ? .35 : .08);
                const radius = Math.sqrt((i + .5) / count) * 91;
                const x = item.x + Math.cos(angle) * radius;
                const z = item.z + Math.sin(angle) * radius;
                if (item.type === 'salt') sepV3QueueCrystalCube(x, 26, z, 5.2 + sepRand(i, 253) * 1.6, -5);
                else sepV3QueueIrregularGrain(x, 26, z, 5 + sepRand(i, 254) * 3, i + 370, -5);
            }
            sepV3QueueLabel(V(item.x, 92, item.z), item.type === 'salt' ? tr('食鹽晶體', 'Salt crystals') : tr('細砂', 'Fine sand'), item.type === 'salt' ? '#fde047' : '#cbd5e1', -10);
        });
        if (sepLab.collected) sepV3QueueLabel(V(0, 245, 0), tr('✓ 兩種固體都已取回', '✓ Both solids recovered'), '#4ade80', -16);
    });

    setGlobal('sepV3BuildBench', buildBench);

    /* ───────── 同頁「物質與三態」#stateCanvas、「純物質與混合物」#matterCanvas 的容器（1208 refine）─────────
       原函式照常先畫（清畫布、白色 U 形杯、粒子運動、標題字），再把杯子用同一個座標描成玻璃燒杯：
       厚壁（內外兩條線）、圓角厚底、外翻杯唇＋左上杯嘴、白色刻度、側邊高光。粒子位置與運動完全不動。 */
    function glass2D(ctx, x0, yTop, x1, yBot, surfaceY) {
        const w = x1 - x0, wall = 6, r = 5;
        ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        // 杯壁玻璃（外緣＝原本 4px 白線的外側）
        ctx.fillStyle = 'rgba(200,236,248,.20)';
        ctx.beginPath();
        ctx.moveTo(x0 - 2.5, yTop); ctx.lineTo(x0 - 2.5, yBot + 2.5 - r); ctx.quadraticCurveTo(x0 - 2.5, yBot + 2.5, x0 - 2.5 + r, yBot + 2.5);
        ctx.lineTo(x1 + 2.5 - r, yBot + 2.5); ctx.quadraticCurveTo(x1 + 2.5, yBot + 2.5, x1 + 2.5, yBot + 2.5 - r); ctx.lineTo(x1 + 2.5, yTop);
        ctx.lineTo(x1 + 2.5 - wall, yTop); ctx.lineTo(x1 + 2.5 - wall, yBot - 4 - r * .6); ctx.quadraticCurveTo(x1 + 2.5 - wall, yBot - 4, x1 + 2.5 - wall - r * .6, yBot - 4);
        ctx.lineTo(x0 - 2.5 + wall + r * .6, yBot - 4); ctx.quadraticCurveTo(x0 - 2.5 + wall, yBot - 4, x0 - 2.5 + wall, yBot - 4 - r * .6); ctx.lineTo(x0 - 2.5 + wall, yTop);
        ctx.closePath(); ctx.fill();
        // 外壁亮線
        ctx.strokeStyle = 'rgba(226,246,252,.95)'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(x0 - 1.5, yTop + 2); ctx.lineTo(x0 - 1.5, yBot + 1.5 - r); ctx.quadraticCurveTo(x0 - 1.5, yBot + 1.5, x0 - 1.5 + r, yBot + 1.5);
        ctx.lineTo(x1 + 1.5 - r, yBot + 1.5); ctx.quadraticCurveTo(x1 + 1.5, yBot + 1.5, x1 + 1.5, yBot + 1.5 - r); ctx.lineTo(x1 + 1.5, yTop + 2); ctx.stroke();
        // 內壁淡線（看得出玻璃厚度）
        ctx.strokeStyle = 'rgba(214,240,250,.45)'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(x0 + 3.5, yTop + 4); ctx.lineTo(x0 + 3.5, yBot - 4 - r * .6); ctx.quadraticCurveTo(x0 + 3.5, yBot - 4, x0 + 3.5 + r * .6, yBot - 4);
        ctx.lineTo(x1 - 3.5 - r * .6, yBot - 4); ctx.quadraticCurveTo(x1 - 3.5, yBot - 4, x1 - 3.5, yBot - 4 - r * .6); ctx.lineTo(x1 - 3.5, yTop + 4); ctx.stroke();
        // 外翻杯唇＋左上杯嘴
        ctx.strokeStyle = 'rgba(236,250,255,.98)'; ctx.lineWidth = 3.4;
        ctx.beginPath(); ctx.moveTo(x1 - 3.5, yTop + 1); ctx.quadraticCurveTo(x1 + 1, yTop - 2, x1 + 6, yTop); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x0 + 3.5, yTop + 1); ctx.quadraticCurveTo(x0 - 4, yTop - 1, x0 - 12, yTop - 6); ctx.stroke();
        // 白色刻度（左側，長短交錯）
        ctx.strokeStyle = 'rgba(246,250,255,.62)'; ctx.lineWidth = 1.5;
        const t0 = yBot - 18, t1 = yTop + (yBot - yTop) * .2, N = 8;
        ctx.beginPath();
        for (let k = 0; k <= N; k++) { const y = t0 + (t1 - t0) * k / N; ctx.moveTo(x0 + 5, y); ctx.lineTo(x0 + (k % 2 ? 13 : 21), y); }
        ctx.stroke();
        // 側邊高光條（上下淡出）
        const g = ctx.createLinearGradient(0, yTop, 0, yBot);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.18, 'rgba(255,255,255,.16)'); g.addColorStop(.85, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g; ctx.fillRect(x1 - w * .1, yTop + 10, 7, yBot - yTop - 22);
        ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(x1 - w * .1 + 11, yTop + 24, 3, yBot - yTop - 50);
        // 水面彎月面（只有原本畫了水面線的容器）
        if (surfaceY != null) {
            ctx.strokeStyle = 'rgba(120,214,250,.95)'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(x0 + 3.5, surfaceY - 5); ctx.quadraticCurveTo(x0 + 5, surfaceY, x0 + 18, surfaceY); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x1 - 3.5, surfaceY - 5); ctx.quadraticCurveTo(x1 - 5, surfaceY, x1 - 18, surfaceY); ctx.stroke();
        }
        ctx.restore();
    }
    if (typeof window.renderStateCanvas === 'function') {
        const baseState = window.renderStateCanvas;
        setGlobal('renderStateCanvas', function () {
            baseState.apply(this, arguments);
            const c = document.getElementById('stateCanvas');
            if (c) glass2D(c.getContext('2d'), 220, 40, 530, 240, null);
        });
    }
    if (typeof window.renderMatterCanvas === 'function') {
        const baseMatter = window.renderMatterCanvas;
        setGlobal('renderMatterCanvas', function () {
            baseMatter.apply(this, arguments);
            const c = document.getElementById('matterCanvas');
            if (c) glass2D(c.getContext('2d'), 250, 30, 500, 220, 70);
        });
    }
    window.C1Sep3DGlass = { version: '20261208-a', P, glass };
})();
