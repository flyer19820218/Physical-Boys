/* ==================================================================
   chem3_common_1203_v1.js ｜ 可逆反應與動態平衡（chem_reaction_balance_3）：共用畫法庫（window.C3）
   依賴：work_5_kit_1103_v1.js（W5）。畫布一律 960×540 邏輯座標；頂端 0～31 px 留給進度條。
   規範（AGENTS.md）：
     - 禁止純黑（深色一律 #0b1a15 / #0d201a）；不畫手（滴管、活塞等器具自己移動）
     - 畫布文字 ≥22px（粒子內小標籤、圖例小標 ≥16px，一律有深色描邊）；固定寬度容器內的字先 fitSize 再寫
     - 全部函式都是「純畫法」：不累積狀態、不用 Math.random / Date.now；隨機性一律 W5.hash(seed)
   規則：後面的動畫只能在檔尾「新增」函式，不改既有函式的簽名與畫法。

   ───────────────── 函式清單（簽名 → 說明）─────────────────
   ◆ 文字／時間／透明度
     C3.L(zh, en)                                      雙語字串（= 頁面 tr）
     C3.fin(s, step, t0, dur?)  C3.fout(s, step, t0, dur?)   第 step 步 u=t0 起淡入／淡出係數 0..1（別步時為 0/1）
     C3.withA(c, a, fn)                                在透明度 a 下執行 fn（a≤0.02 直接略過）
     C3.mixHex(a, b, k) → '#rrggbb'    C3.rgba(hex, a) → 'rgba()'
     C3.fitSize(c, str, maxW, size?, floor?, mono?) → px   量寬自動縮字（下限預設 16）
     C3.T(c, a, str, x, y, col?, size?, align?, mono?, maxW?) → 寬     帶透明度的描邊文字（W5.label）
     C3.P(c, a, str, x, y, col?, size?, align?, mono?, maxW?) → 框     帶透明度的膠囊文字（W5.pill）
     C3.title(c, a, str, col?)                        頂端步驟標題膠囊（y=58，24px）
     C3.caption(c, a, str, col?, y?)                  字幕條（預設 y=504，22px，寬度自動縮字）
     C3.stamp(c, str, x, y, col, slam, a?, size?, maxW?)    大字籤／印章（slam 0..1 由大縮小砸下）
   ◆ 顏色表 C3.COL（W5.COL 全部＋本課語意色）
     原子 N O H C Br Cr Ca｜離子 Na Cl Hp(H⁺) OH HCO3 Brm(Br⁻) Ca2(Ca²⁺)｜
     溶液／氣體 NO2gas N2O4 CrO4 Cr2O7 Br2 water｜方向 fwd(正反應 青) rev(逆反應 珊瑚) eq(＝ 黃) exo(放熱 橘紅) endo(吸熱 藍)
     C3.no2Tint(conc 0..1, aMax?=0.55) → 'rgba(紅棕)'   NO₂ 氣體顏色疊加（濃度越高越深）
   ◆ 背景
     C3.backdrop(c, {bench?: y})                       黑板格線背景，可選實驗桌面（桌面上緣 y）
     C3.panel(c, x, y, w, h, {a, bg, col, lw, r, dash})   圓角面板
   ◆ 原子與分子（r 都是「主原子」半徑；ang 弧度；o.a 透明度、o.glow 光暈色、o.label 是否寫元素符號（r≥14 才寫））
     C3.atom(c, x, y, el, r?, o?)                       el: 'N','O','H','C','Br','Cr','Ca','Na','Cl'
     C3.bond(c, x0, y0, x1, y1, {order, lw, col, a, dash})
     C3.h2o(c, x, y, r, ang, o?)          H₂O：V 形，ang＝兩個 H 所朝方向
     C3.no2(c, x, y, r, ang, o?)          NO₂：彎曲三原子（N 藍在中、兩個 O 珊瑚，鍵角約 134°），ang＝兩個 O 的開口方向
     C3.n2o4(c, x, y, r, ang, o?)         N₂O₄：N–N 相連，各接兩個 O；ang＝N–N 軸方向；o.pale（預設 true）加淡藍白 #cfe8ff 外暈表示「無色」
     C3.co2(c, x, y, r, ang, o?)          CO₂：O=C=O 直線，ang＝分子軸方向
     C3.br2(c, x, y, r, ang, o?)          Br₂：兩個暗紅 Br（亮紅外框讓它在深底看得見）
     C3.ion(c, x, y, r, kind, o?)         離子小球＋正負號；kind: 'Na','Cl','H','OH','HCO3','Br','Ca'；o.tag=true 在下方寫 16px 符號
     C3.na / C3.cl / C3.hp / C3.oh / C3.hco3 (c, x, y, r, o?)   上面 ion 的捷徑
     C3.cro4(c, x, y, r, o?)  C3.cr2o7(c, x, y, r, ang, o?)  鉻酸根（黃）／二鉻酸根（橘紅，雙核）示意小分子
   ◆ 器皿（皆回傳幾何資訊，可拿來 clip 或放粒子；o.a 透明度、o.t 時間（液面波紋）、o.level 液量 0..1、o.liq 液體色）
     C3.beaker(c, cx, botY, w, h, o?) → {x0,x1,topY,botY,surfY}        燒杯（o.ticks 刻度）
     C3.flaskPath(c, cx, botY, w, h)      錐形瓶外形路徑（只 beginPath…closePath，可拿來 clip）
     C3.flask(c, cx, botY, w, h, o?) → {mouthY, neckX0, neckX1, surfY, shoulderY}   錐形瓶（o.gas 氣體顏色、o.stopper 0..1 塞子）
     C3.bottlePath(c, cx, botY, w, h)     瓶子內腔路徑
     C3.bottle(c, cx, botY, w, h, o?) → {x0,x1,botY,shoulderY,neckY,mouthY,neckX0,neckX1,surfY,bodyH}
                                           寶特瓶剖面（o.cap 0..1 蓋子由上方落下蓋緊、o.ticks 右側刻度、o.mark 參考水位虛線 0..1）
     C3.bottleSurfY(botY, h, level) → y   給定水量時液面 y（與 bottle 一致）
     C3.syringe(c, x0, cy, len, dia, o?) → {cx0,cx1,y0,y1,pistonX}      橫放針筒（左端封口；o.pos 活塞位置 0..1、o.gas 氣體色、o.rod 推桿長）
     C3.thermo(c, x, topY, h, o?) → {bulbX,bulbY,colTop}     溫度計（o.frac 0..1、o.col 液柱色、o.text 讀數字串畫在右側 22px）
     C3.dropper(c, x, tipY, o?)            滴管（垂直，管尖在 (x,tipY)；o.squeeze 0..1 橡皮頭壓扁、o.liq 液色、o.fill 管內液量、o.len 管長）不畫手
     C3.drop(c, x, y, r, col, a?)          一滴液滴（淚滴形）
     C3.dripY(k, tipY, surfY) → y          液滴自管尖落到液面的位置（k 0..1 等加速）
     C3.flame(c, x, y, h, t, o?)  C3.smoke(c, x0, y0, t, o?)   火焰／煙（與 O4 同畫法）
     C3.gauze(c, cx, y, w, botY, o?)       鐵架＋陶瓷纖維網（三腳架側視）
   ◆ 放大鏡／計數器／量表／箭頭
     C3.loupe(c, cx, cy, r, k, paint(c), o?)   放大鏡圈（paint 內已 clip 在圓內；o.from=[x,y] 引線、o.rim 框色、o.handle=false 不畫柄）
     C3.counter(c, x, y, w, label, value, col, o?) → {x,y,w,h}   計數器（左標籤右數字；o.h 高、o.unit 單位、o.flash 0..1 閃光、o.size 數字字級）
     C3.meterBar(c, x, y, w, h, frac, col, o?)   水平量條（o.label 左上標籤、o.ghost 參考值虛線、o.a）
     C3.eqArrows(c, cx, cy, w, o?)          ⇌ 圖形：上青向右、下珊瑚向左；o.fw/o.rv 長度比例 0..1、o.pulse 0..1 光暈、o.lw、o.gap、o.fwCol/o.rvCol
     C3.oneArrow(c, x0, y0, x1, y1, col, o?)   單向粗箭頭（o.k 畫出進度 0..1、o.lw、o.glow）
     C3.curveArrow(c, x0, y0, qx, qy, x1, y1, col, o?)   二次曲線箭頭（o.k 進度、o.dash、o.lw）
     C3.cross(c, x, y, r, k)               紅色 ✗（k 0..1 砸下）
   ◆ 確定性運動／事件
     C3.jig(seed, t, amp?) → {x, y}         熱運動抖動（幾個不同頻率正弦相加，amp 預設 6）
     C3.bounce(seed, t, x0, y0, x1, y1, speed?) → {x, y}   在方框內來回反彈（三角波，速度 px/s，預設 60）
     C3.events(seed, n, t0, period, jit?) → [t...]   排定 n 個事件時間（t0 起每 period 一次，±jit·period 抖動，已排序）
     C3.countUntil(times, t) → 整數          t 以前發生了幾個事件
     C3.sinceLast(times, t) → 秒              距離最近一次事件幾秒（沒有則 Infinity），做計數器閃光用
   ◆ 反應動畫 helper（兩步：①靠近／抖動 ②閃光＋產物出現／碎裂飛開）
     C3.merge(k, A, B, M) → {a:[x,y], b:[x,y], m:[x,y], ra, rp, fl, sc}
         k 0..1：0～0.55 兩反應物 A、B 移向 M；0.45～0.75 閃光 fl；反應物透明度 ra 1→0、產物 rp 0→1（sc 產物彈跳縮放）
     C3.split(k, M, A, B) → {m:[x,y], a:[x,y], b:[x,y], rp, ra, fl, sc}
         k 0..1：0～0.4 產物在 M 抖動；0.3～0.6 閃光；0.45～1 兩碎片飛到 A、B（rp 1→0、ra 0→1）
     C3.flash(c, x, y, fl, col?, r?)        星芒＋光暈閃光（fl 0..1）
   ==================================================================
   【示意／簡化】分子為平面示意；鍵長、原子大小只取看得清楚，不按真實比例。
   ================================================================== */
(function (root) {
  'use strict';
  if (typeof W5 === 'undefined') return;

  const TAU = Math.PI * 2;
  const clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp, seg = W5.seg, hash = W5.hash;
  const L = (zh, en) => (typeof root.tr === 'function' ? root.tr(zh, en) : zh);
  const INK = '#0b1a15';

  const COL = Object.assign({}, W5.COL, {
    ink: INK,
    /* 原子 */
    N: '#5b8cff', O: '#ff5d4d', H: '#f6f3ea', C: '#7d8f9c', Br: '#b3202a', Cr: '#9a8cff', Ca: '#cfd8dc',
    /* 離子 */
    Na: '#ffb347', Cl: '#7fe3a1', Hp: '#ff6a3d', OH: '#4dd2ff', HCO3: '#c9a7ff', Brm: '#e9a3a8', Ca2: '#cfd8dc',
    /* 溶液／氣體 */
    NO2gas: '#c8602a', N2O4: '#cfe8ff', CrO4: '#ffe066', Cr2O7: '#ff6a3d', Br2: '#b3202a', water: '#9fd6f2',
    /* 方向語意 */
    fwd: '#4dd2ff', rev: '#ff8040', eq: '#ffe066', exo: '#ff6a3d', endo: '#5b8cff'
  });

  const C3 = root.C3 = { COL, INK, L, TAU };

  /* ── 時間與透明度 ── */
  C3.fin = (s, step, t0, dur) => s.n < step ? 0 : s.n > step ? 1 : ease(seg(s.u, t0, t0 + (dur || 0.45)));
  C3.fout = (s, step, t0, dur) => s.n < step ? 1 : s.n > step ? 0 : 1 - ease(seg(s.u, t0, t0 + (dur || 0.4)));
  C3.withA = function (c, a, fn) { if (a <= 0.02) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); };
  C3.mixHex = function (a, b, k) {
    const t = clamp01(k), p = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const A = p(a), B = p(b), h2 = v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0');
    return '#' + h2(lerp(A[0], B[0], t)) + h2(lerp(A[1], B[1], t)) + h2(lerp(A[2], B[2], t));
  };
  C3.rgba = W5.rgba;
  C3.no2Tint = (conc, aMax) => W5.rgba(COL.NO2gas, clamp01(conc) * (aMax == null ? 0.55 : aMax));

  /* ── 文字 ── */
  C3.fitSize = function (c, str, maxW, size, floor, mono) {
    let sz = size || 22; const fl = floor || 16;
    if (!maxW || !str) return sz;
    c.save(); c.font = W5.font(sz, mono);
    while (sz > fl && c.measureText(str).width > maxW) { sz -= 0.5; c.font = W5.font(sz, mono); }
    c.restore(); return sz;
  };
  C3.T = function (c, a, str, x, y, col, size, align, mono, maxW) {
    if (a <= 0.02 || !str) return 0;
    const sz = maxW ? C3.fitSize(c, str, maxW, size || 22, 16, mono) : (size || 22);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const w = W5.label(c, str, x, y, col || COL.white, sz, align || 'center', mono);
    c.restore(); return w;
  };
  C3.P = function (c, a, str, x, y, col, size, align, mono, maxW) {
    if (a <= 0.02 || !str) return null;
    const sz = maxW ? C3.fitSize(c, str, maxW - 28, size || 22, 16, mono) : (size || 22);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const r = W5.pill(c, str, x, y, col || COL.white, sz, align || 'center', mono);
    c.restore(); return r;
  };
  C3.title = (c, a, str, col) => C3.P(c, a, str, 480, 58, col || COL.white, 24, 'center', false, 900);
  C3.caption = function (c, a, str, col, y) {
    if (a <= 0.02 || !str) return;
    const yy = y || 504, sz = C3.fitSize(c, str, 884, 22, 16, false);
    const w = Math.min(930, W5.tw(c, str, sz, false) + 42), h = 44;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(11,26,21,0.93)'; W5.rr(c, 480 - w / 2, yy - h / 2, w, h, 14); c.fill();
    c.lineWidth = 2; c.strokeStyle = col || COL.yellow; c.stroke();
    W5.label(c, str, 480, yy, col || COL.yellow, sz, 'center', false);
    c.restore();
  };
  C3.stamp = function (c, str, x, y, col, slam, a, size, maxW) {
    if ((a != null && a <= 0.02) || slam <= 0.01) return;
    const e = ease(clamp01(slam)), sc = lerp(1.5, 1, e);
    const sz = C3.fitSize(c, str, (maxW || 520) - 40, size || 30, 16, false);
    const w = W5.tw(c, str, sz, false) + 40, h = sz + 22;
    c.save(); c.globalAlpha *= Math.min(1, (a == null ? 1 : a) * clamp01(slam * 2.2));
    c.translate(x, y); c.rotate(-0.04); c.scale(sc, sc);
    c.fillStyle = 'rgba(11,26,21,0.95)'; W5.rr(c, -w / 2, -h / 2, w, h, 10); c.fill();
    c.lineWidth = 3.4; c.strokeStyle = col || COL.coral; c.stroke();
    c.lineWidth = 1.4; W5.rr(c, -w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 7); c.stroke();
    const prev = W5.debug; W5.debug = false;
    W5.label(c, str, 0, 0, col || COL.coral, sz, 'center', false);
    W5.debug = prev;
    c.restore();
    if (W5.debug && slam > 0.6) W5.boxes.push({ str, x0: x - w / 2, y0: y - h / 2, x1: x + w / 2, y1: y + h / 2, size: sz });
  };

  /* ── 背景與面板 ── */
  C3.backdrop = function (c, o) {
    o = o || {};
    const gy = o.bench || 540;
    const g = c.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, '#10261f'); g.addColorStop(1, '#0d201a');
    c.fillStyle = g; c.fillRect(0, 0, 960, 540);
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.032)'; c.lineWidth = 1;
    for (let x = 40; x < 960; x += 40) { c.beginPath(); c.moveTo(x + 0.5, 32); c.lineTo(x + 0.5, gy); c.stroke(); }
    for (let y = 72; y < gy; y += 40) { c.beginPath(); c.moveTo(0, y + 0.5); c.lineTo(960, y + 0.5); c.stroke(); }
    c.restore();
    if (o.bench) {
      const by = o.bench, tg = c.createLinearGradient(0, by, 0, by + 16);
      tg.addColorStop(0, '#36564b'); tg.addColorStop(1, '#243c34');
      c.fillStyle = tg; c.fillRect(0, by, 960, 16);
      c.fillStyle = 'rgba(246,243,234,0.22)'; c.fillRect(0, by, 960, 2);
      const b2 = c.createLinearGradient(0, by + 16, 0, 540); b2.addColorStop(0, '#182c25'); b2.addColorStop(1, '#0f1e19');
      c.fillStyle = b2; c.fillRect(0, by + 16, 960, 540 - by - 16);
    }
  };
  C3.panel = function (c, x, y, w, h, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = o.bg || 'rgba(23,51,42,0.86)'; W5.rr(c, x, y, w, h, o.r || 16); c.fill();
    c.lineWidth = o.lw || 2.2; c.strokeStyle = o.col || 'rgba(246,243,234,0.25)';
    if (o.dash) c.setLineDash(o.dash); c.stroke(); c.restore();
  };

  /* ── 原子與鍵 ── */
  C3.EL = {
    C: { col: COL.C, rim: '#1a252c', txt: '#ffffff' }, H: { col: COL.H, rim: '#6d7a74', txt: '#0d201a' },
    O: { col: COL.O, rim: '#5a1612', txt: '#ffffff' }, N: { col: COL.N, rim: '#14224f', txt: '#ffffff' },
    Br: { col: COL.Br, rim: '#ff8a8a', txt: '#ffffff' }, Cr: { col: COL.Cr, rim: '#3a2f7a', txt: '#ffffff' },
    Ca: { col: COL.Ca, rim: '#55666e', txt: '#0d201a' }, Na: { col: COL.Na, rim: '#7a4a10', txt: '#0d201a' },
    Cl: { col: COL.Cl, rim: '#1d5a35', txt: '#0d201a' }
  };
  C3.atom = function (c, x, y, el, r, o) {
    o = o || {}; const E = C3.EL[el] || C3.EL.C, rad = r || 18, a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (o.glow) W5.glow(c, x, y, rad * 2.2, o.glow, 0.5);
    const g = c.createRadialGradient(x - rad * 0.34, y - rad * 0.38, rad * 0.08, x, y, rad);
    g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.32, o.col || E.col); g.addColorStop(1, W5.mix(o.col || E.col, INK, 0.5));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, rad, 0, TAU); c.fill();
    c.lineWidth = el === 'Br' ? 2.4 : 1.6; c.strokeStyle = o.rim || E.rim; c.stroke();
    if (o.label && rad >= 14) {
      const fs = Math.max(16, Math.round(rad * (el.length > 1 ? 0.78 : 0.95)));
      c.font = W5.font(fs, true); c.textAlign = 'center'; c.textBaseline = 'middle';
      if (E.txt === '#ffffff') { c.lineJoin = 'round'; c.lineWidth = 3.5; c.strokeStyle = 'rgba(11,26,21,0.85)'; c.strokeText(el, x, y + 0.5); }
      c.fillStyle = E.txt; c.fillText(el, x, y + 0.5);
    }
    c.restore();
  };
  C3.bond = function (c, x0, y0, x1, y1, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const order = o.order || 1, lw = o.lw || 4, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len, gap = o.gap || lw * 1.5;
    c.save(); c.globalAlpha *= Math.min(1, a); c.lineCap = 'round'; if (o.dash) c.setLineDash(o.dash);
    for (let i = 0; i < order; i++) {
      const off = (i - (order - 1) / 2) * gap;
      c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = lw + 2.5;
      c.beginPath(); c.moveTo(x0 + nx * off, y0 + ny * off); c.lineTo(x1 + nx * off, y1 + ny * off); c.stroke();
      c.strokeStyle = o.col || '#d9e2dd'; c.lineWidth = lw;
      c.beginPath(); c.moveTo(x0 + nx * off, y0 + ny * off); c.lineTo(x1 + nx * off, y1 + ny * off); c.stroke();
    }
    c.restore();
  };
  function molBegin(c, x, y, r, o) {
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return false;
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (o.glow) W5.glow(c, x, y, r * (o.glowR || 3), o.glow, o.glowA == null ? 0.55 : o.glowA);
    return true;
  }

  /* H₂O：V 形（H–O–H 約 104.5°），ang＝兩個 H 所朝方向 */
  C3.h2o = function (c, x, y, r, ang, o) {
    o = o || {}; if (!molBegin(c, x, y, r, o)) return;
    const hr = r * 0.62, d = r * 1.02;
    [-0.91, 0.91].forEach(da => C3.atom(c, x + Math.cos(ang + da) * d, y + Math.sin(ang + da) * d, 'H', hr, { label: false }));
    C3.atom(c, x, y, 'O', r, { label: o.label && r >= 14 });
    c.restore();
  };
  /* NO₂：N 在中、兩個 O 張開約 134°，ang＝O 開口方向 */
  C3.no2 = function (c, x, y, r, ang, o) {
    o = o || {}; if (!molBegin(c, x, y, r, o)) return;
    const d = r * 1.55, half = 1.17, orr = r * 0.92;
    const P = [-half, half].map(da => [x + Math.cos(ang + da) * d, y + Math.sin(ang + da) * d]);
    P.forEach(p => C3.bond(c, x, y, p[0], p[1], { lw: Math.max(2, r * 0.26) }));
    P.forEach(p => C3.atom(c, p[0], p[1], 'O', orr, { label: o.label }));
    C3.atom(c, x, y, 'N', r, { label: o.label });
    c.restore();
  };
  /* N₂O₄：O₂N–NO₂；ang＝N–N 軸；o.pale（預設 true）淡藍白外暈＝無色 */
  C3.n2o4 = function (c, x, y, r, ang, o) {
    o = o || {}; if (!molBegin(c, x, y, r, o)) return;
    const ux = Math.cos(ang), uy = Math.sin(ang), hn = r * 0.95, d = r * 1.5, orr = r * 0.88;
    if (o.pale !== false) {
      c.save(); c.globalAlpha *= 0.32; c.fillStyle = COL.N2O4;
      c.beginPath(); c.ellipse(x, y, r * 3.7, r * 2.6, ang, 0, TAU); c.fill(); c.restore();
    }
    const Ns = [[x - ux * hn, y - uy * hn, -1], [x + ux * hn, y + uy * hn, 1]];
    C3.bond(c, Ns[0][0], Ns[0][1], Ns[1][0], Ns[1][1], { lw: Math.max(2, r * 0.26) });
    const Os = [];
    Ns.forEach(n => {
      const base = n[2] > 0 ? ang : ang + Math.PI;
      [-1.05, 1.05].forEach(da => Os.push([n[0], n[1], n[0] + Math.cos(base + da) * d, n[1] + Math.sin(base + da) * d]));
    });
    Os.forEach(p => C3.bond(c, p[0], p[1], p[2], p[3], { lw: Math.max(2, r * 0.24) }));
    Os.forEach(p => C3.atom(c, p[2], p[3], 'O', orr, { label: o.label }));
    Ns.forEach(n => C3.atom(c, n[0], n[1], 'N', r, { label: o.label }));
    c.restore();
  };
  /* CO₂：O=C=O 直線 */
  C3.co2 = function (c, x, y, r, ang, o) {
    o = o || {}; if (!molBegin(c, x, y, r, o)) return;
    const d = r * 1.75, ux = Math.cos(ang) * d, uy = Math.sin(ang) * d;
    C3.bond(c, x - ux, y - uy, x + ux, y + uy, { order: 2, lw: Math.max(1.8, r * 0.18), gap: r * 0.32 });
    C3.atom(c, x - ux, y - uy, 'O', r * 0.95, { label: o.label });
    C3.atom(c, x + ux, y + uy, 'O', r * 0.95, { label: o.label });
    C3.atom(c, x, y, 'C', r, { label: o.label });
    c.restore();
  };
  /* Br₂：兩個暗紅 Br */
  C3.br2 = function (c, x, y, r, ang, o) {
    o = o || {}; if (!molBegin(c, x, y, r, o)) return;
    const d = r * 0.85, ux = Math.cos(ang) * d, uy = Math.sin(ang) * d;
    W5.glow(c, x, y, r * 2.4, '#ff4d4d', 0.18);
    C3.atom(c, x - ux, y - uy, 'Br', r, { label: o.label });
    C3.atom(c, x + ux, y + uy, 'Br', r, { label: o.label });
    c.restore();
  };

  /* 離子：彩色小球＋正負號（2±畫兩條） */
  C3.ION = {
    Na: { col: COL.Na, rim: '#7a4a10', ink: '#3a2208', q: 1, tag: 'Na⁺' },
    Cl: { col: COL.Cl, rim: '#1d5a35', ink: '#0d2a18', q: -1, tag: 'Cl⁻' },
    H: { col: COL.Hp, rim: '#6a1e08', ink: '#2a0d04', q: 1, tag: 'H⁺' },
    OH: { col: COL.OH, rim: '#0d4a66', ink: '#062433', q: -1, tag: 'OH⁻' },
    HCO3: { col: COL.HCO3, rim: '#4a3070', ink: '#22133a', q: -1, tag: 'HCO₃⁻' },
    Br: { col: COL.Brm, rim: '#6a1e25', ink: '#33090d', q: -1, tag: 'Br⁻' },
    Ca: { col: COL.Ca2, rim: '#55666e', ink: '#1a252c', q: 2, tag: 'Ca²⁺' }
  };
  function signGlyph(c, x, y, r, q, ink) {
    c.strokeStyle = ink; c.lineWidth = Math.max(1.8, r * 0.2); c.lineCap = 'round';
    const h = r * 0.42, dys = Math.abs(q) === 2 ? [-r * 0.17, r * 0.17] : [0];
    c.beginPath();
    dys.forEach(dy => {
      c.moveTo(x - h, y + dy); c.lineTo(x + h, y + dy);
      if (q > 0) { c.moveTo(x, y + dy - h * (Math.abs(q) === 2 ? 0.45 : 1)); c.lineTo(x, y + dy + h * (Math.abs(q) === 2 ? 0.45 : 1)); }
    });
    c.stroke();
  }
  C3.ion = function (c, x, y, r, kind, o) {
    o = o || {}; const I = C3.ION[kind] || C3.ION.Na; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (o.glow) W5.glow(c, x, y, r * 2.6, o.glow, 0.55);
    if (kind === 'OH') {           /* OH⁻：青色 O 端＋小 H */
      const hx = x + r * 0.95, hy = y - r * 0.55;
      W5.ball(c, hx, hy, r * 0.55, COL.H); c.lineWidth = 1.2; c.strokeStyle = '#6d7a74';
      c.beginPath(); c.arc(hx, hy, r * 0.55, 0, TAU); c.stroke();
    }
    W5.ball(c, x, y, r, I.col);
    c.lineWidth = 1.6; c.strokeStyle = I.rim; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    signGlyph(c, x, y, r, I.q, I.ink);
    c.restore();
    if (o.tag) C3.T(c, a, I.tag, x, y + r + 14, I.col, 16);
  };
  C3.na = (c, x, y, r, o) => C3.ion(c, x, y, r, 'Na', o);
  C3.cl = (c, x, y, r, o) => C3.ion(c, x, y, r, 'Cl', o);
  C3.hp = (c, x, y, r, o) => C3.ion(c, x, y, r, 'H', o);
  C3.oh = (c, x, y, r, o) => C3.ion(c, x, y, r, 'OH', o);
  C3.hco3 = (c, x, y, r, o) => C3.ion(c, x, y, r, 'HCO3', o);
  /* 鉻酸根 CrO₄²⁻（黃）：中心 Cr＋四個 O 小球，整體黃色光暈 */
  C3.cro4 = function (c, x, y, r, o) {
    o = o || {}; if (!molBegin(c, x, y, r, o)) return;
    W5.glow(c, x, y, r * 2.4, COL.CrO4, 0.42);
    for (let i = 0; i < 4; i++) { const an = i * TAU / 4 + Math.PI / 4 + (o.rot || 0); W5.ball(c, x + Math.cos(an) * r * 0.95, y + Math.sin(an) * r * 0.95, r * 0.45, '#fff2a8'); }
    W5.ball(c, x, y, r * 0.7, COL.CrO4);
    c.lineWidth = 1.4; c.strokeStyle = '#7a6410'; c.beginPath(); c.arc(x, y, r * 0.7, 0, TAU); c.stroke();
    c.restore();
  };
  /* 二鉻酸根 Cr₂O₇²⁻（橘紅）：兩個核以一個 O 相連 */
  C3.cr2o7 = function (c, x, y, r, ang, o) {
    o = o || {}; if (!molBegin(c, x, y, r, o)) return;
    const ux = Math.cos(ang || 0), uy = Math.sin(ang || 0), d = r * 0.95;
    W5.glow(c, x, y, r * 3, COL.Cr2O7, 0.42);
    [-1, 1].forEach(sg => {
      const cx = x + ux * d * sg, cy = y + uy * d * sg;
      for (let i = 0; i < 3; i++) { const an = (ang || 0) + (sg > 0 ? 0 : Math.PI) + (i - 1) * 1.1; W5.ball(c, cx + Math.cos(an) * r * 0.85, cy + Math.sin(an) * r * 0.85, r * 0.4, '#ffb08a'); }
      W5.ball(c, cx, cy, r * 0.62, COL.Cr2O7);
      c.lineWidth = 1.3; c.strokeStyle = '#6a1e08'; c.beginPath(); c.arc(cx, cy, r * 0.62, 0, TAU); c.stroke();
    });
    W5.ball(c, x, y, r * 0.4, '#ffb08a');
    c.restore();
  };

  /* ── 器皿 ── */
  const GLASS = 'rgba(225,245,255,0.86)', GLASS_FILL = 'rgba(185,228,242,0.08)';
  function wavyTop(c, x0, x1, y, t, amp) {
    c.moveTo(x0, y);
    for (let x = x0; x <= x1 + 0.1; x += 6) c.lineTo(x, y + Math.sin((x - x0) * 0.07 + t * 3.1) * amp + Math.sin((x - x0) * 0.13 - t * 2.3) * amp * 0.5);
  }
  C3.beaker = function (c, cx, botY, w, h, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a;
    const x0 = cx - w / 2, x1 = cx + w / 2, topY = botY - h;
    const lh = (h - 8) * clamp01(o.level || 0), surfY = botY - 4 - lh;
    if (a <= 0.02) return { x0, x1, topY, botY, surfY };
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = GLASS_FILL; W5.rr(c, x0, topY, w, h, 8); c.fill();
    if (o.level > 0.01) {
      c.save(); W5.rr(c, x0 + 3, topY + 2, w - 6, h - 5, 6); c.clip();
      c.fillStyle = o.liq || W5.rgba(COL.water, 0.42);
      c.beginPath(); wavyTop(c, x0, x1, surfY, o.t || 0, o.wob == null ? 1.6 : o.wob);
      c.lineTo(x1, botY); c.lineTo(x0, botY); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(225,246,255,0.7)'; c.lineWidth = 2;
      c.beginPath(); wavyTop(c, x0, x1, surfY, o.t || 0, o.wob == null ? 1.6 : o.wob); c.stroke();
      c.restore();
    }
    c.strokeStyle = GLASS; c.lineWidth = 2.8;
    c.beginPath(); c.moveTo(x0 - 6, topY - 2); c.lineTo(x0, topY + 5); c.lineTo(x0, botY - 7); c.arcTo(x0, botY, x0 + 8, botY, 7);
    c.lineTo(x1 - 8, botY); c.arcTo(x1, botY, x1, botY - 7, 7); c.lineTo(x1, topY); c.stroke();
    if (o.ticks !== false) {
      c.strokeStyle = 'rgba(225,245,255,0.42)'; c.lineWidth = 1.6;
      for (let i = 1; i <= 4; i++) { const gy = botY - h * 0.18 * i; c.beginPath(); c.moveTo(x1 - 14, gy); c.lineTo(x1 - 4, gy); c.stroke(); }
    }
    c.fillStyle = 'rgba(255,255,255,0.16)'; W5.rr(c, x0 + 6, topY + 12, 5, h - 24, 2.5); c.fill();
    c.restore();
    return { x0, x1, topY, botY, surfY };
  };

  function flaskGeo(cx, botY, w, h) {
    const nw = w * 0.3, neckH = h * 0.28, mouthY = botY - h, shoulderY = mouthY + neckH;
    return { nw, mouthY, shoulderY, x0: cx - w / 2, x1: cx + w / 2, neckX0: cx - nw / 2, neckX1: cx + nw / 2 };
  }
  C3.flaskPath = function (c, cx, botY, w, h) {
    const g = flaskGeo(cx, botY, w, h);
    c.beginPath();
    c.moveTo(g.neckX0, g.mouthY); c.lineTo(g.neckX0, g.shoulderY);
    c.lineTo(g.x0 + 6, botY - 12); c.quadraticCurveTo(g.x0, botY, g.x0 + 14, botY);
    c.lineTo(g.x1 - 14, botY); c.quadraticCurveTo(g.x1, botY, g.x1 - 6, botY - 12);
    c.lineTo(g.neckX1, g.shoulderY); c.lineTo(g.neckX1, g.mouthY); c.closePath();
  };
  C3.flask = function (c, cx, botY, w, h, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a, g = flaskGeo(cx, botY, w, h);
    const res = { mouthY: g.mouthY, neckX0: g.neckX0, neckX1: g.neckX1, shoulderY: g.shoulderY, x0: g.x0, x1: g.x1, surfY: botY - (botY - g.shoulderY) * clamp01(o.level || 0) };
    if (a <= 0.02) return res;
    c.save(); c.globalAlpha *= Math.min(1, a);
    C3.flaskPath(c, cx, botY, w, h); c.fillStyle = GLASS_FILL; c.fill();
    c.save(); C3.flaskPath(c, cx, botY, w, h); c.clip();
    if (o.gas) { c.fillStyle = o.gas; c.fillRect(g.x0, g.mouthY, w, h); }
    if (o.level > 0.01) {
      c.fillStyle = o.liq || W5.rgba(COL.water, 0.42);
      c.beginPath(); wavyTop(c, g.x0, g.x1, res.surfY, o.t || 0, 1.4); c.lineTo(g.x1, botY); c.lineTo(g.x0, botY); c.closePath(); c.fill();
    }
    c.restore();
    C3.flaskPath(c, cx, botY, w, h); c.strokeStyle = GLASS; c.lineWidth = 2.8; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.14)'; c.beginPath(); c.moveTo(g.neckX0 + 5, g.shoulderY + 8); c.lineTo(g.x0 + 18, botY - 18); c.lineTo(g.x0 + 25, botY - 18); c.lineTo(g.neckX0 + 10, g.shoulderY + 8); c.closePath(); c.fill();
    const st = o.stopper == null ? 0 : clamp01(o.stopper);
    if (st > 0.01) {
      const sy = g.mouthY - 20 - (1 - ease(st)) * 50;
      c.globalAlpha *= Math.min(1, st * 2);
      c.fillStyle = '#c87a4a'; c.strokeStyle = '#5a2c12'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(g.neckX0 - 6, sy); c.lineTo(g.neckX1 + 6, sy); c.lineTo(g.neckX1 - 2, sy + 30); c.lineTo(g.neckX0 + 2, sy + 30); c.closePath(); c.fill(); c.stroke();
    }
    c.restore();
    return res;
  };

  function bottleGeo(cx, botY, w, h) {
    const shoulderY = botY - h * 0.70, neckY = botY - h * 0.84, mouthY = botY - h, nw = w * 0.42;
    return { x0: cx - w / 2, x1: cx + w / 2, botY, shoulderY, neckY, mouthY, neckX0: cx - nw / 2, neckX1: cx + nw / 2, bodyH: botY - shoulderY };
  }
  C3.bottleSurfY = (botY, h, level) => { const g = bottleGeo(0, botY, 10, h); return botY - 6 - clamp01(level) * (g.bodyH - 6); };
  C3.bottlePath = function (c, cx, botY, w, h) {
    const g = bottleGeo(cx, botY, w, h), r = 18;
    c.beginPath();
    c.moveTo(g.neckX0, g.mouthY);
    c.lineTo(g.neckX0, g.neckY);
    c.bezierCurveTo(g.neckX0, g.neckY + (g.shoulderY - g.neckY) * 0.6, g.x0, g.neckY + (g.shoulderY - g.neckY) * 0.4, g.x0, g.shoulderY);
    c.lineTo(g.x0, botY - r); c.quadraticCurveTo(g.x0, botY, g.x0 + r, botY);
    c.lineTo(g.x1 - r, botY); c.quadraticCurveTo(g.x1, botY, g.x1, botY - r);
    c.lineTo(g.x1, g.shoulderY);
    c.bezierCurveTo(g.x1, g.neckY + (g.shoulderY - g.neckY) * 0.4, g.neckX1, g.neckY + (g.shoulderY - g.neckY) * 0.6, g.neckX1, g.neckY);
    c.lineTo(g.neckX1, g.mouthY);
  };
  C3.bottle = function (c, cx, botY, w, h, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a, g = bottleGeo(cx, botY, w, h);
    g.surfY = C3.bottleSurfY(botY, h, o.level || 0);
    if (a <= 0.02) return g;
    c.save(); c.globalAlpha *= Math.min(1, a);
    /* 影子 */
    c.fillStyle = 'rgba(11,26,21,0.35)'; c.beginPath(); c.ellipse(cx, botY + 3, w * 0.55, 6, 0, 0, TAU); c.fill();
    C3.bottlePath(c, cx, botY, w, h); c.closePath(); c.fillStyle = GLASS_FILL; c.fill();
    if (o.gas) { c.save(); C3.bottlePath(c, cx, botY, w, h); c.closePath(); c.clip(); c.fillStyle = o.gas; c.fillRect(g.x0, g.mouthY, w, h); c.restore(); }
    if ((o.level || 0) > 0.005) {
      c.save(); C3.bottlePath(c, cx, botY, w, h); c.closePath(); c.clip();
      const grd = c.createLinearGradient(0, g.surfY, 0, botY);
      grd.addColorStop(0, o.liq || W5.rgba(COL.water, 0.40)); grd.addColorStop(1, o.liq2 || W5.rgba('#5fb4e0', 0.55));
      c.fillStyle = grd; c.beginPath(); wavyTop(c, g.x0, g.x1, g.surfY, o.t || 0, o.wob == null ? 1.8 : o.wob);
      c.lineTo(g.x1, botY); c.lineTo(g.x0, botY); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(225,246,255,0.78)'; c.lineWidth = 2.2;
      c.beginPath(); wavyTop(c, g.x0, g.x1, g.surfY, o.t || 0, o.wob == null ? 1.8 : o.wob); c.stroke();
      c.restore();
    }
    if (o.mark != null) {
      const my = C3.bottleSurfY(botY, h, o.mark);
      c.save(); c.setLineDash([8, 6]); c.strokeStyle = o.markCol || COL.yellow; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(g.x0 - 10, my); c.lineTo(g.x1 + 10, my); c.stroke(); c.restore();
    }
    /* 瓶身（後畫） */
    C3.bottlePath(c, cx, botY, w, h); c.strokeStyle = GLASS; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
    /* 瓶口螺紋 */
    c.strokeStyle = 'rgba(225,245,255,0.55)'; c.lineWidth = 2;
    for (let i = 0; i < 3; i++) { const yy = g.mouthY + 7 + i * 7; c.beginPath(); c.moveTo(g.neckX0 - 3, yy); c.lineTo(g.neckX1 + 3, yy + 2); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,0.15)'; W5.rr(c, g.x0 + 8, g.shoulderY + 10, 6, g.bodyH - 30, 3); c.fill();
    if (o.ticks) {
      c.strokeStyle = 'rgba(225,245,255,0.55)'; c.lineWidth = 1.8;
      for (let i = 1; i <= 9; i++) { const ty = C3.bottleSurfY(botY, h, i / 10); const L2 = i % 5 === 0 ? 16 : 9; c.beginPath(); c.moveTo(g.x1 - L2, ty); c.lineTo(g.x1, ty); c.stroke(); }
    }
    /* 蓋子 */
    const cp = o.cap == null ? 0 : clamp01(o.cap);
    if (cp > 0.01) {
      const nw = g.neckX1 - g.neckX0, cw = nw + 14, chh = 30;
      const cy0 = g.mouthY - 6 - (1 - ease(cp)) * 70;
      c.save(); c.globalAlpha *= Math.min(1, cp * 2.5);
      const cg = c.createLinearGradient(cx - cw / 2, 0, cx + cw / 2, 0);
      cg.addColorStop(0, '#3f9e78'); cg.addColorStop(0.45, '#8fe0bd'); cg.addColorStop(1, '#2d7a5c');
      c.fillStyle = cg; W5.rr(c, cx - cw / 2, cy0, cw, chh, 5); c.fill();
      c.strokeStyle = '#123d2e'; c.lineWidth = 2; c.stroke();
      c.strokeStyle = 'rgba(18,61,46,0.6)'; c.lineWidth = 1.4;
      for (let x = cx - cw / 2 + 6; x < cx + cw / 2 - 3; x += 6) { c.beginPath(); c.moveTo(x, cy0 + 5); c.lineTo(x, cy0 + chh - 4); c.stroke(); }
      c.restore();
    }
    c.restore();
    return g;
  };

  C3.syringe = function (c, x0, cy, len, dia, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a;
    const y0 = cy - dia / 2, y1 = cy + dia / 2, pos = o.pos == null ? 1 : clamp01(o.pos);
    const px = x0 + 10 + (len - 24) * pos;
    const res = { cx0: x0 + 4, cx1: px - 6, y0: y0 + 4, y1: y1 - 4, pistonX: px };
    if (a <= 0.02) return res;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = GLASS_FILL; W5.rr(c, x0, y0, len, dia, 8); c.fill();
    if (o.gas) { c.fillStyle = o.gas; c.fillRect(x0 + 3, y0 + 3, px - x0 - 3, dia - 6); }
    /* 封口（左端） */
    c.fillStyle = '#6b7a80'; W5.rr(c, x0 - 26, cy - 9, 28, 18, 4); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke();
    /* 推桿與活塞 */
    const rod = o.rod || len * 0.85;
    c.fillStyle = '#c9d3d8'; c.fillRect(px + 8, cy - 6, rod, 12);
    c.fillStyle = '#9aa7ad'; W5.rr(c, px + 8 + rod, cy - dia * 0.42, 14, dia * 0.84, 4); c.fill();
    c.fillStyle = '#3d4a50'; W5.rr(c, px - 6, y0 + 3, 16, dia - 6, 3); c.fill();
    c.fillStyle = '#56656c'; c.fillRect(px - 6, y0 + 3, 4, dia - 6); c.fillRect(px + 6, y0 + 3, 4, dia - 6);
    /* 筒身 */
    c.strokeStyle = GLASS; c.lineWidth = 2.8; W5.rr(c, x0, y0, len, dia, 8); c.stroke();
    c.fillStyle = 'rgba(225,245,255,0.8)'; c.fillRect(x0 + len - 4, y0 - 10, 6, dia + 20);
    c.strokeStyle = 'rgba(225,245,255,0.45)'; c.lineWidth = 1.5;
    for (let i = 1; i < 10; i++) { const tx = x0 + len * i / 10; c.beginPath(); c.moveTo(tx, y0); c.lineTo(tx, y0 + (i % 5 === 0 ? 14 : 8)); c.stroke(); }
    c.restore();
    return res;
  };

  C3.thermo = function (c, x, topY, h, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a;
    const bulbY = topY + h - 16, colBot = bulbY - 10, colTop = lerp(colBot, topY + 12, clamp01(o.frac == null ? 0.5 : o.frac));
    const res = { bulbX: x, bulbY, colTop };
    if (a <= 0.02) return res;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(225,245,255,0.12)'; W5.rr(c, x - 11, topY, 22, h - 20, 11); c.fill();
    c.strokeStyle = GLASS; c.lineWidth = 2.4; W5.rr(c, x - 11, topY, 22, h - 20, 11); c.stroke();
    const col = o.col || COL.red;
    c.fillStyle = col; c.fillRect(x - 4.5, colTop, 9, colBot - colTop + 4);
    W5.ball(c, x, bulbY, 16, col); c.strokeStyle = GLASS; c.lineWidth = 2.4; c.beginPath(); c.arc(x, bulbY, 16, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(225,245,255,0.6)'; c.lineWidth = 1.5;
    for (let i = 0; i <= 10; i++) { const ty = lerp(colBot, topY + 12, i / 10); c.beginPath(); c.moveTo(x + 11, ty); c.lineTo(x + (i % 5 === 0 ? 20 : 15), ty); c.stroke(); }
    c.restore();
    if (o.text) C3.T(c, a, o.text, x + 28, colTop, o.textCol || COL.white, o.size || 22, 'left', true);
    return res;
  };

  C3.dropper = function (c, x, tipY, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const len = o.len || 110, tw2 = 7, bw = 13, sq = clamp01(o.squeeze || 0);
    const topY = tipY - len;
    c.save(); c.globalAlpha *= Math.min(1, a);
    /* 管內液體 */
    const fill = clamp01(o.fill == null ? 0.4 : o.fill);
    if (fill > 0.01) {
      c.fillStyle = o.liq || W5.rgba(COL.water, 0.75);
      const fy = lerp(tipY - 4, topY + 10, fill);
      c.beginPath(); c.moveTo(x - tw2 + 2, tipY - 22); c.lineTo(x - bw + 2, tipY - 34); c.lineTo(x - bw + 2, fy); c.lineTo(x + bw - 2, fy); c.lineTo(x + bw - 2, tipY - 34); c.lineTo(x + tw2 - 2, tipY - 22); c.lineTo(x + 2, tipY - 2); c.lineTo(x - 2, tipY - 2); c.closePath(); c.fill();
    }
    /* 玻璃管 */
    c.strokeStyle = GLASS; c.lineWidth = 2.4; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x - 2.5, tipY); c.lineTo(x - tw2, tipY - 22); c.lineTo(x - bw, tipY - 34); c.lineTo(x - bw, topY);
    c.moveTo(x + 2.5, tipY); c.lineTo(x + tw2, tipY - 22); c.lineTo(x + bw, tipY - 34); c.lineTo(x + bw, topY); c.stroke();
    /* 橡皮頭 */
    const bh = 54 * (1 - 0.28 * sq), bwid = 19 + 5 * sq;
    const rg = c.createLinearGradient(x - bwid, 0, x + bwid, 0);
    rg.addColorStop(0, '#7a1e22'); rg.addColorStop(0.45, '#d0464c'); rg.addColorStop(1, '#5e1418');
    c.fillStyle = rg; c.beginPath();
    c.moveTo(x - bw - 2, topY + 4); c.lineTo(x - bw - 2, topY - 6);
    c.bezierCurveTo(x - bwid, topY - 12, x - bwid, topY - bh, x, topY - bh);
    c.bezierCurveTo(x + bwid, topY - bh, x + bwid, topY - 12, x + bw + 2, topY - 6);
    c.lineTo(x + bw + 2, topY + 4); c.closePath(); c.fill();
    c.strokeStyle = '#3a0c0f'; c.lineWidth = 1.6; c.stroke();
    c.restore();
  };
  C3.drop = function (c, x, y, r, col, a) {
    if (a != null && a <= 0.02) return;
    c.save(); if (a != null) c.globalAlpha *= Math.min(1, a);
    c.fillStyle = col || W5.rgba(COL.water, 0.9);
    c.beginPath(); c.moveTo(x, y - r * 1.9); c.bezierCurveTo(x + r * 0.4, y - r * 1.1, x + r, y - r * 0.4, x + r, y + r * 0.1);
    c.arc(x, y + r * 0.1, r, 0, Math.PI); c.bezierCurveTo(x - r, y - r * 0.4, x - r * 0.4, y - r * 1.1, x, y - r * 1.9); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.1, r * 0.25, 0, TAU); c.fill();
    c.restore();
  };
  C3.dripY = (k, tipY, surfY) => lerp(tipY, surfY, clamp01(k) * clamp01(k));

  C3.flame = function (c, x, y, h, t, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02 || h <= 2) return;
    const w = o.w || h * 0.36, sd = o.seed || 0;
    const fl = 1 + 0.07 * Math.sin(t * 16 + sd) + 0.04 * Math.sin(t * 27 + 1.3 + sd);
    c.save(); c.globalAlpha *= Math.min(1, a);
    W5.glow(c, x, y - h * 0.42, h * 0.95, o.glowCol || '#ffa640', 0.3);
    const layer = (sc, col) => {
      const hh = h * sc * fl, ww = w * sc, sway = Math.sin(t * 8.5 + sc * 2 + sd) * ww * 0.18;
      c.fillStyle = col; c.beginPath(); c.moveTo(x - ww * 0.65, y);
      c.bezierCurveTo(x - ww * 1.15, y - hh * 0.38, x - ww * 0.36 + sway, y - hh * 0.72, x + sway, y - hh);
      c.bezierCurveTo(x + ww * 0.36 + sway, y - hh * 0.72, x + ww * 1.15, y - hh * 0.38, x + ww * 0.65, y);
      c.quadraticCurveTo(x, y + ww * 0.25, x - ww * 0.65, y); c.fill();
    };
    layer(1.0, o.outer || 'rgba(255,128,56,0.92)'); layer(0.66, o.mid || 'rgba(255,216,88,0.95)');
    if (o.blue !== false) layer(0.3, 'rgba(255,246,200,0.9)');
    c.restore();
  };
  C3.smoke = function (c, x0, y0, t, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const n = o.n || 9, h = o.h || 110, col = o.col || '#b9c4be', sp = o.spread || 22, r0 = o.r || 8;
    for (let i = 0; i < n; i++) {
      const u = ((t * (o.speed || 0.42) + i / n) % 1 + 1) % 1, al = a * Math.sin(u * Math.PI) * 0.5;
      if (al <= 0.01) continue;
      W5.glow(c, x0 + Math.sin(u * 5.2 + i * 1.9) * sp * u, y0 - u * h, r0 * (0.65 + 1.35 * u) * 1.6, col, al);
    }
  };
  C3.gauze = function (c, cx, y, w, botY, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.strokeStyle = '#5d6a70'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx - w * 0.36, y + 6); c.lineTo(cx - w * 0.5, botY);
    c.moveTo(cx + w * 0.36, y + 6); c.lineTo(cx + w * 0.5, botY);
    c.moveTo(cx, y + 6); c.lineTo(cx, botY - 4); c.stroke();
    c.strokeStyle = '#8b989e'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(cx - w * 0.36, y + 6); c.lineTo(cx - w * 0.5, botY); c.moveTo(cx + w * 0.36, y + 6); c.lineTo(cx + w * 0.5, botY); c.stroke();
    c.fillStyle = '#6f7c82'; c.fillRect(cx - w / 2 - 6, y, w + 12, 7);
    c.fillStyle = '#dcd6c8'; c.fillRect(cx - w * 0.28, y - 1, w * 0.56, 5);
    c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = 1;
    for (let x = cx - w / 2 - 4; x < cx + w / 2 + 6; x += 7) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3, y + 7); c.stroke(); }
    c.restore();
  };

  /* ── 放大鏡 ── */
  C3.loupe = function (c, cx, cy, r, k, paint, o) {
    o = o || {}; const kk = k == null ? 1 : clamp01(k); if (kk <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, kk);
    if (o.from) {
      c.save(); c.setLineDash([6, 6]); c.strokeStyle = o.leadCol || 'rgba(255,224,102,0.65)'; c.lineWidth = 2.2;
      const ang = Math.atan2(o.from[1] - cy, o.from[0] - cx);
      c.beginPath(); c.moveTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r); c.lineTo(o.from[0], o.from[1]); c.stroke();
      c.fillStyle = o.leadCol || COL.yellow; c.beginPath(); c.arc(o.from[0], o.from[1], 4.5, 0, TAU); c.fill(); c.restore();
    }
    const ha = o.handleAng == null ? 0.78 : o.handleAng;
    if (o.handle !== false) {
      c.save(); c.lineCap = 'round';
      const hx0 = cx + Math.cos(ha) * (r + 2), hy0 = cy + Math.sin(ha) * (r + 2), hx1 = cx + Math.cos(ha) * (r + 36), hy1 = cy + Math.sin(ha) * (r + 36);
      c.strokeStyle = INK; c.lineWidth = 15; c.beginPath(); c.moveTo(hx0, hy0); c.lineTo(hx1, hy1); c.stroke();
      c.strokeStyle = '#c89d66'; c.lineWidth = 10; c.beginPath(); c.moveTo(hx0, hy0); c.lineTo(hx1, hy1); c.stroke(); c.restore();
    }
    c.fillStyle = o.bg || '#0a1914'; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.arc(cx, cy, r - 2, 0, TAU); c.clip();
    if (paint) paint(c);
    const gl = c.createLinearGradient(cx - r, cy - r, cx + r * 0.4, cy + r * 0.4);
    gl.addColorStop(0, 'rgba(255,255,255,0.10)'); gl.addColorStop(0.45, 'rgba(255,255,255,0)');
    c.fillStyle = gl; c.fillRect(cx - r, cy - r, r * 2, r * 2);
    c.restore();
    c.lineWidth = 6.5; c.strokeStyle = INK; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke();
    c.lineWidth = 3.8; c.strokeStyle = o.rim || COL.yellow; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke();
    c.restore();
  };

  /* ── 計數器、量條 ── */
  C3.counter = function (c, x, y, w, label, value, col, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a, h = o.h || 54;
    if (a <= 0.02) return { x, y: y - h / 2, w, h };
    const vs = o.size || 28, vstr = String(value) + (o.unit ? ' ' + o.unit : '');
    const vw = W5.tw(c, vstr, vs, true);
    const fl = clamp01(o.flash || 0);
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (fl > 0.01) W5.glow(c, x + w - 14 - vw / 2, y, h * 1.1, col || COL.yellow, 0.45 * fl);
    c.fillStyle = 'rgba(11,26,21,0.9)'; W5.rr(c, x, y - h / 2, w, h, 12); c.fill();
    c.lineWidth = 2 + fl * 1.5; c.strokeStyle = col || COL.yellow; c.stroke();
    const ls = C3.fitSize(c, label, w - vw - 44, 22, 16);
    W5.label(c, label, x + 14, y, col || COL.yellow, ls, 'left');
    c.save(); c.translate(x + w - 14, y); const sc = 1 + 0.16 * fl; c.scale(sc, sc);
    const prev = W5.debug; W5.debug = false;
    W5.label(c, vstr, 0, 0, COL.white, vs, 'right', true);
    W5.debug = prev;
    c.restore();
    c.restore();
    if (W5.debug) W5.boxes.push({ str: vstr, x0: x + w - 14 - vw, y0: y - vs * 0.6, x1: x + w - 14, y1: y + vs * 0.6, size: vs });
    return { x, y: y - h / 2, w, h };
  };
  C3.meterBar = function (c, x, y, w, h, frac, col, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(11,26,21,0.85)'; W5.rr(c, x, y, w, h, h / 2); c.fill();
    const fw = Math.max(0, Math.min(1, frac)) * (w - 6);
    if (fw > 1) { c.fillStyle = col || COL.teal; W5.rr(c, x + 3, y + 3, fw, h - 6, (h - 6) / 2); c.fill(); }
    c.lineWidth = 1.8; c.strokeStyle = 'rgba(246,243,234,0.35)'; W5.rr(c, x, y, w, h, h / 2); c.stroke();
    if (o.ghost != null) { c.setLineDash([5, 4]); c.strokeStyle = COL.yellow; c.lineWidth = 2; const gx = x + 3 + clamp01(o.ghost) * (w - 6); c.beginPath(); c.moveTo(gx, y - 4); c.lineTo(gx, y + h + 4); c.stroke(); }
    c.restore();
    if (o.label) C3.T(c, a, o.label, x, y - 16, col || COL.white, 22, 'left');
  };

  /* ── 箭頭 ── */
  C3.oneArrow = function (c, x0, y0, x1, y1, col, o) {
    o = o || {}; const k = o.k == null ? 1 : clamp01(o.k); if (k <= 0.01) return;
    const ex = lerp(x0, x1, k), ey = lerp(y0, y1, k), lw = o.lw || 8;
    c.save(); if (o.a != null) c.globalAlpha *= Math.min(1, o.a);
    if (o.glow) W5.glow(c, (x0 + ex) / 2, (y0 + ey) / 2, Math.hypot(ex - x0, ey - y0) * 0.6, col, 0.25 * o.glow);
    W5.arrow(c, x0, y0, ex, ey, INK, lw + 4, lw * 2.6 + 3);
    W5.arrow(c, x0, y0, ex, ey, col, lw, lw * 2.6);
    c.restore();
  };
  C3.eqArrows = function (c, cx, cy, w, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const fw = o.fw == null ? 1 : o.fw, rv = o.rv == null ? 1 : o.rv, gap = o.gap || 12, lw = o.lw || 6, pl = o.pulse || 0;
    const fc = o.fwCol || COL.fwd, rc = o.rvCol || COL.rev;
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (pl > 0.01) { W5.glow(c, cx, cy - gap, w * 0.55, fc, 0.3 * pl); W5.glow(c, cx, cy + gap, w * 0.55, rc, 0.3 * pl); }
    const half = w / 2, hd = lw * 2.6;
    const half_ = (x0, y, x1, col) => {   /* 半箭頭（只有一邊倒鉤） */
      const dir = Math.sign(x1 - x0);
      c.strokeStyle = INK; c.lineWidth = lw + 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.lineTo(x1 - dir * hd, y - dir * hd * 0.7); c.stroke();
      c.strokeStyle = col; c.lineWidth = lw;
      c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.lineTo(x1 - dir * hd, y - dir * hd * 0.7); c.stroke();
    };
    if (fw > 0.01) half_(cx - half, cy - gap, cx - half + w * fw, fc);
    if (rv > 0.01) half_(cx + half, cy + gap, cx + half - w * rv, rc);
    c.restore();
  };
  C3.curveArrow = function (c, x0, y0, qx, qy, x1, y1, col, o) {
    o = o || {}; const k = o.k == null ? 1 : clamp01(o.k); if (k <= 0.01) return;
    const lw = o.lw || 6, N = 40, pts = [];
    for (let i = 0; i <= N * k; i++) { const t = i / N, m = 1 - t; pts.push([m * m * x0 + 2 * m * t * qx + t * t * x1, m * m * y0 + 2 * m * t * qy + t * t * y1]); }
    if (pts.length < 2) return;
    c.save(); if (o.a != null) c.globalAlpha *= Math.min(1, o.a); c.lineCap = 'round'; c.lineJoin = 'round';
    [[INK, lw + 4], [col, lw]].forEach(([cl, wd]) => {
      c.strokeStyle = cl; c.lineWidth = wd; if (o.dash) c.setLineDash(o.dash);
      c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.setLineDash([]);
    });
    const p1 = pts[pts.length - 1], p0 = pts[Math.max(0, pts.length - 4)], an = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), hd = lw * 2.8;
    [[INK, 3], [col, 0]].forEach(([cl, ex]) => {
      c.fillStyle = cl; c.beginPath(); c.moveTo(p1[0] + Math.cos(an) * ex, p1[1] + Math.sin(an) * ex);
      c.lineTo(p1[0] - Math.cos(an - 0.45) * (hd + ex), p1[1] - Math.sin(an - 0.45) * (hd + ex));
      c.lineTo(p1[0] - Math.cos(an + 0.45) * (hd + ex), p1[1] - Math.sin(an + 0.45) * (hd + ex)); c.closePath(); c.fill();
    });
    c.restore();
  };
  C3.cross = function (c, x, y, r, k) {
    const kk = clamp01(k == null ? 1 : k); if (kk <= 0.01) return;
    const sc = lerp(1.6, 1, ease(kk)), d = r * 0.62 * sc;
    c.save(); c.globalAlpha *= Math.min(1, kk * 2); c.lineCap = 'round';
    W5.glow(c, x, y, r * 1.8, COL.red, 0.35);
    c.fillStyle = 'rgba(11,26,21,0.9)'; c.beginPath(); c.arc(x, y, r * sc, 0, TAU); c.fill();
    c.strokeStyle = COL.red; c.lineWidth = 4; c.stroke();
    [[INK, r * 0.38], [COL.red, r * 0.26]].forEach(([cl, wd]) => {
      c.strokeStyle = cl; c.lineWidth = wd; c.beginPath(); c.moveTo(x - d, y - d); c.lineTo(x + d, y + d); c.moveTo(x + d, y - d); c.lineTo(x - d, y + d); c.stroke();
    });
    c.restore();
  };

  /* ── 確定性運動與事件 ── */
  C3.jig = function (seed, t, amp) {
    const A = amp == null ? 6 : amp, h1 = hash(seed * 3.1 + 1), h2 = hash(seed * 5.7 + 2), h3 = hash(seed * 7.3 + 3), h4 = hash(seed * 9.9 + 4);
    return {
      x: A * (0.62 * Math.sin(t * (2.1 + h1 * 2.2) + h2 * TAU) + 0.38 * Math.sin(t * (4.3 + h3 * 2.6) + h4 * TAU)),
      y: A * (0.62 * Math.sin(t * (1.9 + h3 * 2.3) + h1 * TAU) + 0.38 * Math.sin(t * (4.7 + h2 * 2.4) + h3 * TAU))
    };
  };
  const tri = (v, L2) => { const m = ((v % (2 * L2)) + 2 * L2) % (2 * L2); return m < L2 ? m : 2 * L2 - m; };
  C3.bounce = function (seed, t, x0, y0, x1, y1, speed) {
    const sp = speed == null ? 60 : speed, an = hash(seed * 2.3 + 7) * TAU;
    const W2 = Math.max(1, x1 - x0), H2 = Math.max(1, y1 - y0);
    return { x: x0 + tri(hash(seed + 11) * W2 * 2 + Math.cos(an) * sp * t, W2), y: y0 + tri(hash(seed + 23) * H2 * 2 + Math.sin(an) * sp * t, H2) };
  };
  C3.events = function (seed, n, t0, period, jit) {
    const j = jit == null ? 0.25 : jit, out = [];
    for (let i = 0; i < n; i++) out.push(t0 + i * period + (hash(seed * 13.7 + i * 3.3) - 0.5) * 2 * j * period);
    return out.sort((p, q) => p - q);
  };
  C3.countUntil = (times, t) => { let n = 0; for (const x of times) if (x <= t) n++; return n; };
  C3.sinceLast = (times, t) => { let best = Infinity; for (const x of times) if (x <= t && t - x < best) best = t - x; return best; };

  /* ── 反應動畫 helper ── */
  const bumpK = (k, a, b) => { const m = (a + b) / 2; return k < a || k > b ? 0 : k < m ? ease((k - a) / (m - a)) : 1 - ease((k - m) / (b - m)); };
  C3.merge = function (k, A, B, M) {
    k = clamp01(k); const mv = ease(seg(k, 0, 0.55));
    const a = [lerp(A[0], M[0], mv), lerp(A[1], M[1], mv)];
    const b = [lerp(B[0], M[0], mv), lerp(B[1], M[1], mv)];
    const rp = ease(seg(k, 0.5, 0.75)), ra = 1 - ease(seg(k, 0.5, 0.7));
    const sc = 1 + 0.25 * Math.sin(Math.PI * seg(k, 0.5, 0.9));
    return { a, b, m: [M[0], M[1]], ra, rp, fl: bumpK(k, 0.45, 0.8), sc };
  };
  C3.split = function (k, M, A, B) {
    k = clamp01(k); const sh = (1 - seg(k, 0.3, 0.45)) * seg(k, 0, 0.1) * 4;
    const m = [M[0] + Math.sin(k * 90) * sh, M[1] + Math.cos(k * 77) * sh * 0.6];
    const mv = ease(seg(k, 0.45, 1));
    return {
      m, a: [lerp(M[0], A[0], mv), lerp(M[1], A[1], mv)], b: [lerp(M[0], B[0], mv), lerp(M[1], B[1], mv)],
      rp: 1 - ease(seg(k, 0.4, 0.55)), ra: ease(seg(k, 0.4, 0.55)), fl: bumpK(k, 0.3, 0.65), sc: 1
    };
  };
  C3.flash = function (c, x, y, fl, col, r) {
    if (fl <= 0.01) return; const R = (r || 30) * (0.6 + 0.6 * fl), cl = col || COL.yellow;
    c.save(); c.globalAlpha *= Math.min(1, fl);
    W5.glow(c, x, y, R * 1.6, cl, 0.7);
    c.strokeStyle = cl; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const an = i * TAU / 8 + 0.2, r0 = R * 0.45, r1 = R * (i % 2 ? 0.8 : 1.1);
      c.beginPath(); c.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); c.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); c.stroke();
    }
    c.restore();
  };

  /* ═══════════ 以下為後續動畫新增的函式（只增不改） ═══════════ */

  /* ── [no2] 反射式漂移（粒子在方框內直線運動、碰壁反射；可帶起始「爆開」位移）── */
  C3.reflectIn = function (v, lo, hi) {
    const L2 = Math.max(1e-6, hi - lo), m = (((v - lo) % (2 * L2)) + 2 * L2) % (2 * L2);
    return lo + (m < L2 ? m : 2 * L2 - m);
  };
  /* sg = {t0, x0, y0, vx, vy, b?}：t0 時在 (x0,y0)、速度 (vx,vy) px/s；b＝沿速度方向額外的爆開距離（指數趨近）；box=[x0,y0,x1,y1] */
  C3.driftPos = function (sg, t, box) {
    const dt = Math.max(0, t - sg.t0), sp = Math.hypot(sg.vx, sg.vy) || 1, bb = (sg.b || 0) * (1 - Math.exp(-dt * 5));
    return { x: C3.reflectIn(sg.x0 + sg.vx * dt + sg.vx / sp * bb, box[0], box[2]), y: C3.reflectIn(sg.y0 + sg.vy * dt + sg.vy / sp * bb, box[1], box[3]) };
  };
  /* [no2] 階梯量的平滑值：evs=[[t, δ]...]，每個事件後以時間常數 tau 指數趨近（純函式，給量條／顏色用） */
  C3.smoothSteps = function (evs, t, tau) {
    let v = 0; const tt = tau || 0.7;
    for (const e of evs) if (e[0] <= t) v += e[1] * (1 - Math.exp(-(t - e[0]) / tt));
    return v;
  };
  /* [no2] 密封方形燒瓶：圓角方形瓶身 (x0,y0)-(x1,y1)，頂端中央短瓶頸＋橡皮塞
     o.gas 瓶內氣體色（填滿瓶身與瓶頸）、o.stopper 0..1 塞子由上方落下塞緊、o.neckW 瓶頸寬（預設 64）、o.neckH（預設 30）、o.a
     回傳 {x0,y0,x1,y1,neckX0,neckX1,mouthY}；C3.sqFlaskPath 只建路徑（可 clip） */
  C3.sqFlaskPath = function (c, x0, y0, x1, y1, o) {
    o = o || {}; const nw = o.neckW || 64, nh = o.neckH || 30, cx = (x0 + x1) / 2, r = 28;
    c.beginPath();
    c.moveTo(cx - nw / 2, y0 - nh); c.lineTo(cx - nw / 2, y0);
    c.lineTo(x0 + r, y0); c.quadraticCurveTo(x0, y0, x0, y0 + r);
    c.lineTo(x0, y1 - r); c.quadraticCurveTo(x0, y1, x0 + r, y1);
    c.lineTo(x1 - r, y1); c.quadraticCurveTo(x1, y1, x1, y1 - r);
    c.lineTo(x1, y0 + r); c.quadraticCurveTo(x1, y0, x1 - r, y0);
    c.lineTo(cx + nw / 2, y0); c.lineTo(cx + nw / 2, y0 - nh); c.closePath();
  };
  C3.sqFlask = function (c, x0, y0, x1, y1, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a, nw = o.neckW || 64, nh = o.neckH || 30, cx = (x0 + x1) / 2;
    const res = { x0, y0, x1, y1, neckX0: cx - nw / 2, neckX1: cx + nw / 2, mouthY: y0 - nh };
    if (a <= 0.02) return res;
    c.save(); c.globalAlpha *= Math.min(1, a);
    C3.sqFlaskPath(c, x0, y0, x1, y1, o); c.fillStyle = GLASS_FILL; c.fill();
    if (o.gas) { c.save(); C3.sqFlaskPath(c, x0, y0, x1, y1, o); c.clip(); c.fillStyle = o.gas; c.fillRect(x0, y0 - nh, x1 - x0, y1 - y0 + nh); c.restore(); }
    C3.sqFlaskPath(c, x0, y0, x1, y1, o); c.strokeStyle = GLASS; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
    /* 玻璃反光 */
    c.fillStyle = 'rgba(255,255,255,0.12)'; W5.rr(c, x0 + 12, y0 + 34, 9, (y1 - y0) * 0.55, 4); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.07)'; W5.rr(c, x1 - 22, y0 + 60, 6, (y1 - y0) * 0.3, 3); c.fill();
    const st = o.stopper == null ? 1 : clamp01(o.stopper);
    if (st > 0.01) {
      const sy = res.mouthY - 12 - (1 - ease(st)) * 40;
      c.globalAlpha *= Math.min(1, st * 2);
      c.fillStyle = '#c87a4a'; c.strokeStyle = '#5a2c12'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(res.neckX0 - 8, sy); c.lineTo(res.neckX1 + 8, sy); c.lineTo(res.neckX1 - 2, sy + 26); c.lineTo(res.neckX0 + 2, sy + 26); c.closePath(); c.fill(); c.stroke();
    }
    c.restore();
    return res;
  };

  /* ── [graph] 函數圖表 helper（座標框、座標軸、曲線、沿線流動光點、固定步長數值積分）── */
  /* C3.graph(x0, yTop, x1, yAxis, tMax, vMax) → G：畫圖區（x0 左軸、x1 右端、yTop 上緣、yAxis 橫軸 y）；G.X(τ)、G.Y(v) 換算座標 */
  C3.graph = function (x0, yTop, x1, yAxis, tMax, vMax) {
    const G = { x0, yTop, x1, yAxis, tMax, vMax };
    G.X = tau => x0 + (x1 - x0) * tau / tMax;
    G.Y = v => yAxis - (yAxis - yTop) * v / vMax;
    return G;
  };
  /* C3.graphAxes(c, G, o)：兩軸＋箭頭；o.yLabel 畫在縱軸上方（左對齊，22px）、o.xLabel 畫在橫軸右端下方（右對齊）；o.a、o.col、o.lw、o.labelCol */
  C3.graphAxes = function (c, G, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const col = o.col || 'rgba(246,243,234,0.85)';
    C3.withA(c, a, () => {
      c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = o.lw || 3; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(G.x0, G.yTop - 14); c.lineTo(G.x0, G.yAxis); c.lineTo(G.x1 + 14, G.yAxis); c.stroke();
      c.beginPath(); c.moveTo(G.x0, G.yTop - 24); c.lineTo(G.x0 - 7, G.yTop - 10); c.lineTo(G.x0 + 7, G.yTop - 10); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(G.x1 + 24, G.yAxis); c.lineTo(G.x1 + 10, G.yAxis - 7); c.lineTo(G.x1 + 10, G.yAxis + 7); c.closePath(); c.fill();
      c.restore();
    });
    if (o.yLabel) C3.T(c, a, o.yLabel, G.x0 - 12, G.yTop - 40, o.labelCol || COL.white, o.size || 22, 'left', false, o.yMaxW);
    if (o.xLabel) C3.T(c, a, o.xLabel, G.x1 + 24, G.yAxis + 29, o.labelCol || COL.white, o.size || 22, 'right', false, o.xMaxW);
  };
  /* C3.plotCurve(c, G, f, t0, t1, col, o)：畫 v=f(τ)（τ 從 t0 到 t1）；o.lw（4）、o.dash、o.dashOff、o.a、o.glow（外暈寬，0 不畫）、o.n 取樣點數 */
  C3.plotCurve = function (c, G, f, t0, t1, col, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02 || t1 <= t0) return;
    const n = Math.max(2, o.n || Math.ceil((G.X(t1) - G.X(t0)) / 3) + 1);
    c.save(); c.globalAlpha *= Math.min(1, a); c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath();
    for (let i = 0; i < n; i++) { const tau = lerp(t0, t1, i / (n - 1)), x = G.X(tau), y = G.Y(f(tau)); if (i) c.lineTo(x, y); else c.moveTo(x, y); }
    if (o.glow) { c.strokeStyle = W5.rgba(col, 0.22); c.lineWidth = (o.lw || 4) + o.glow; c.stroke(); }
    if (o.dash) { c.setLineDash(o.dash); c.lineDashOffset = o.dashOff || 0; }
    c.strokeStyle = col; c.lineWidth = o.lw || 4; c.stroke();
    c.restore();
  };
  /* C3.flowDots(c, G, f, t0, t1, t, col, o)：沿曲線 v=f(τ) 在 [t0,t1] 內向右流動的小光點（動畫時間 t）；
     o.gap 光點間距（τ 單位，預設 tMax/6）、o.speed（τ/秒，預設 tMax/8）、o.r（4）、o.a */
  C3.flowDots = function (c, G, f, t0, t1, t, col, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02 || t1 - t0 < 1e-6) return;
    const gap = o.gap || G.tMax / 6, sp = o.speed || G.tMax / 8, r = o.r || 4;
    const off = ((t * sp) % gap + gap) % gap;
    C3.withA(c, a, () => {
      for (let tau = t0 + off; tau <= t1; tau += gap) {
        const edge = Math.min(1, (tau - t0) / (gap * 0.4), (t1 - tau) / (gap * 0.4));
        const x = G.X(tau), y = G.Y(f(tau));
        W5.glow(c, x, y, r * 3.2, col, 0.55 * edge);
        c.fillStyle = W5.rgba('#ffffff', 0.85 * edge); c.beginPath(); c.arc(x, y, r * 0.6, 0, TAU); c.fill();
      }
    });
  };
  /* C3.odeTable(deriv, y0, dt, tMax) → {at(τ) → [..]}：固定步長 RK4 積分（純函式；載入時算一次也可，在 draw 內呼叫亦可）
     deriv(y陣列) → dy/dt 陣列（自治系統）；at(τ) 線性內插，τ 超出範圍取端點 */
  C3.odeTable = function (deriv, y0, dt, tMax) {
    const n = Math.ceil(tMax / dt), rows = [y0.slice()];
    let y = y0.slice();
    const add = (A, B, h) => A.map((v, i) => v + B[i] * h);
    for (let i = 0; i < n; i++) {
      const k1 = deriv(y), k2 = deriv(add(y, k1, dt / 2)), k3 = deriv(add(y, k2, dt / 2)), k4 = deriv(add(y, k3, dt));
      y = y.map((v, j) => v + dt / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
      rows.push(y.slice());
    }
    return {
      dt, tMax,
      at(tau) {
        const q = Math.max(0, Math.min(n, tau / dt)), i = Math.min(n - 1, Math.floor(q)), f = q - i;
        return rows[i].map((v, j) => v + (rows[i + 1][j] - v) * f);
      }
    };
  };

  /* ── [cr] 天平式 ⇌：⇌ 架在黃色支點三角上，可整體傾斜 ──
     C3.tiltEq(c, cx, cy, w, ang, o)：cx,cy＝⇌ 水平時的中心；整組繞支點頂端轉動；ang 弧度（> 0 順時針＝右端往下＝「向右」；< 0＝向左）；
     o.fw / o.rv 上下兩支半箭頭長度比例 0..1（同 eqArrows）、o.lw（6）、o.gap（10）、o.pulse、o.a；支點高 o.ph（26） */
  C3.tiltEq = function (c, cx, cy, w, ang, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const gap = o.gap || 10, lw = o.lw || 6, ph = o.ph || 26, py = cy + gap + lw / 2 + 3;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = W5.rgba(COL.eq, 0.85); c.strokeStyle = INK; c.lineWidth = 2;
    c.beginPath(); c.moveTo(cx, py); c.lineTo(cx - ph * 0.62, py + ph); c.lineTo(cx + ph * 0.62, py + ph); c.closePath(); c.fill(); c.stroke();
    c.translate(cx, py); c.rotate(ang || 0);
    C3.eqArrows(c, 0, py - cy > 0 ? cy - py : 0, w, { fw: o.fw, rv: o.rv, lw, gap, pulse: o.pulse });
    c.restore();
  };

})(window);
