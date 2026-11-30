/* ==================================================================
   organics_3_lab_plastics_1129_v1.js ｜ Tab 2 動手做：兩種塑膠一起加熱（PE vs 美耐皿）
   嚴格遵守 AGENTS 3.5 版面：150°C 加熱 → PE 刮入星星模具重塑 → 預測 300°C → 美耐皿碳化燒焦
   ================================================================== */
(function () {
  'use strict';
  if (typeof O3Lab === 'undefined' || typeof O3 === 'undefined') return;
  const T = O3Lab.T, COL = O3Lab.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, TAU = Math.PI * 2;
  const COLS = ['#ffe066', '#4dd2ff', '#ff8040', '#33cc99', '#f472b6'];

  function init() {
    const S = {
      phase: 0, /* 0:待戴護目鏡, 1:待150°C, 2:待刮進模具, 3:待猜測300°C, 4:已猜待300°C, 5:完成 */
      gogOn: false, temp: 25, meltK: 0, moldedK: 0, guess: '', charK: 0,
      tt: 0, seq: O3Lab.Seq()
    };
    S.reset = () => {
      const g = S.gogOn;
      const n = init();
      Object.keys(n).forEach(k => { if (k !== 'reset') S[k] = n[k]; });
      if (g) { S.gogOn = true; S.phase = 1; }
    };
    return S;
  }

  function runAct(S, act) {
    if (S.seq.busy) return;
    if (act === 'gog' && S.phase === 0) {
      S.gogOn = true; S.phase = 1;
    } else if (act === 'h150' && S.phase === 1) {
      S.seq.run([
        { d: 2.2, u: p => { S.temp = 25 + 125 * ease(p); S.meltK = clamp01((S.temp - 102) / 42); }, e: () => { S.temp = 150; S.meltK = 1; S.phase = 2; } }
      ]);
    } else if (act === 'mold' && S.phase === 2) {
      S.seq.run([
        { d: 2.0, u: p => { S.moldedK = ease(p); }, e: () => { S.moldedK = 1; S.phase = 3; } }
      ]);
    } else if (act.startsWith('guess:') && S.phase === 3) {
      S.guess = act.slice(6); S.phase = 4;
    } else if (act === 'h300' && S.phase === 4) {
      S.seq.run([
        { d: 2.5, u: p => { S.temp = 150 + 150 * ease(p); S.charK = clamp01((S.temp - 215) / 80); }, e: () => { S.temp = 300; S.charK = 1; S.phase = 5; } }
      ]);
    }
  }

  function drawStar(c, cx, cy, R, col) {
    c.save();
    c.fillStyle = col; c.strokeStyle = O3.INK; c.lineWidth = 2.2;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? R * 0.45 : R, a = -Math.PI / 2 + i * Math.PI / 5;
      const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fill(); c.stroke();
    c.restore();
  }

  O3Lab.make({
    key: 'plastics',
    tab: 'tab2',
    titleZh: '🔥 動手做：兩種塑膠一起加熱（PE 保鮮膜 vs 美耐皿碎片）',
    titleEn: '🔥 Hands-On Lab: Heat Two Plastics Together (PE vs Melamine)',
    subZh: '先戴護目鏡加熱到 150°C、把熔化的 PE 刮入星星模具冷卻，再預測並升溫到 300°C！',
    subEn: 'Put on goggles, heat to 150 °C, reshape molten PE in the star mould, then predict what 300 °C does to melamine!',
    tipZh: '💡 安全規則：加熱塑膠會釋出刺鼻有害氣體，實驗務必戴護目鏡、保持通風，且不可直接用火燒塑膠。',
    tipEn: '💡 Safety: Heating plastics gives off harmful fumes — wear goggles, ventilate well, and never use an open flame.',
    init,
    controls(S) {
      if (S.phase === 3) {
        return [{
          kind: 'buttons',
          items: [
            { id: 'g_char',   cls: 'coral', zh: '🤔 我猜美耐皿：不會熔化，表面燒焦變黑', en: '🤔 Predict: Never melts, chars black', on: () => runAct(S, 'guess:char') },
            { id: 'g_melt',   zh: '🤔 我猜美耐皿：在 300°C 也會熔化成液體', en: '🤔 Predict: Melts into liquid at 300 °C', on: () => runAct(S, 'guess:melt') },
            { id: 'g_vanish', zh: '🤔 我猜美耐皿：直接蒸發不見', en: '🤔 Predict: Evaporates completely', on: () => runAct(S, 'guess:vanish') }
          ]
        }];
      }
      return [{
        kind: 'buttons',
        items: [
          { id: 'gog',   zh: '1 戴上護目鏡', en: '1 Goggles on', active: () => S.phase === 0, disabled: () => S.seq.busy || S.gogOn, on: () => runAct(S, 'gog') },
          { id: 'h150',  zh: '2 調到 150°C', en: '2 Heat to 150 °C', active: () => S.phase === 1, disabled: () => S.seq.busy || S.phase !== 1, on: () => runAct(S, 'h150') },
          { id: 'mold',  zh: '3 刮進星星模具', en: '3 Mould PE star', active: () => S.phase === 2, disabled: () => S.seq.busy || S.phase !== 2, on: () => runAct(S, 'mold') },
          { id: 'h300',  zh: '4 調高到 300°C', en: '4 Heat to 300 °C', active: () => S.phase === 4, disabled: () => S.seq.busy || S.phase !== 4, on: () => runAct(S, 'h300') },
          { id: 'reset', zh: '↺ 重來', en: '↺ Reset', disabled: () => S.seq.busy, on: () => S.reset() }
        ]
      }];
    },
    step(S, dt) {
      S.tt += dt;
      const mv = S.seq.step(dt);
      return mv || S.temp > 25;
    },
    result(S) {
      if (S.phase === 0) {
        return `<div><span class="lw-y">${T('安全準備：', 'Safety First: ')}</span>${T('加熱塑膠前，請先按下方「1 戴上護目鏡」並在通風處操作。', 'Tap "1 Goggles on" before heating the plastics on the hot plate.')}</div>`;
      }
      if (S.phase === 1) {
        return `<div><span class="lw-c">${T('護目鏡已戴好！', 'Goggles on! ')}</span>${T('加熱盤左邊是<b>保鮮膜（PE）</b>，右邊是<b>美耐皿碎片</b>。請按「2 調到 150°C」。', 'On the tray: <b>PE cling film</b> (left) and <b>melamine</b> (right). Tap "2 Heat to 150 °C".')}</div>`;
      }
      if (S.phase === 2) {
        return `<div><span class="lw-y">${T('150°C 觀察：', 'At 150 °C: ')}</span>${T('PE（鏈狀）分子鏈滑開<b>變軟熔化</b>了；美耐皿（網狀）<b>完全不變</b>！請按「3 刮進星星模具」測試回收塑形。', 'PE (chain) <b>melts</b>; melamine (network) shows <b>no change</b>! Tap "3 Mould PE star".')}</div>`;
      }
      if (S.phase === 3) {
        return `<div class="lw-big lw-y">${T('✔ PE 冷卻變硬成一顆星星（可回收再製）！👇 接著請在下方猜猜看：美耐皿升溫到 300°C 會怎樣？', '✔ PE hardened into a star (recyclable)! 👇 Now predict below: what will melamine do at 300 °C?')}</div>`;
      }
      if (S.phase === 4) {
        return `<div><span class="lw-c">${T('預測完成！', 'Prediction set! ')}</span>${T('請按「4 調高到 300°C」驗證網狀聚合物的命運。', 'Tap "4 Heat to 300 °C" to test the network polymer.')}</div>`;
      }
      const judge = S.guess === 'char'
        ? `<span class="lw-ok">${T('✔ 你猜對了！', '✔ You nailed it!')}</span> `
        : `<span class="lw-bad">${T('✘ 跟預測不同！', '✘ Not what you guessed!')}</span> `;
      return `<div>${judge}${T('美耐皿是<b>網狀聚合物（熱固性）</b>，立體鍵結鎖死分子，300°C 也<b>不會熔化</b>，只會直接斷鍵<b>碳化燒焦變黑</b>，不可回收再製！', 'Melamine is a <b>3D network thermoset</b>: even at 300 °C it <b>never melts</b> — it directly <b>chars black</b> and cannot be recycled!')}</div>`;
    },
    draw(c, S) {
      O3.backdrop(c, { bench: 454 });
      const t = S.tt, botY = 454, hx = 370, hotK = clamp01((S.temp - 25) / 275);

      /* 頂部兩個微觀放大鏡：左 PE 鏈狀，右 美耐皿網狀 */
      O3.goggles(c, 74, 64, { s: 0.78, on: S.gogOn });
      O3.T(c, 1, S.gogOn ? T('護目鏡 ✔', 'Goggles ✔') : T('先戴護目鏡', 'Wear goggles'), 74, 98, S.gogOn ? COL.yellow : COL.dim, 17, 'center', false, 128);

      const ly = 166, lr = 94;
      const peAlpha = 1 - S.moldedK * 0.85;
      O3.loupe(c, 250, ly, lr, peAlpha, cc => {
        for (let i = 0; i < 4; i++) {
          const pts = [];
          const slide = Math.sin(t * 1.4 + i) * 24 * S.meltK;
          for (let x = 148; x <= 352; x += 10) {
            pts.push({ x: x + slide * 0.25, y: ly - 48 + i * 32 + Math.sin(x * 0.06 + i + t * (1.5 + 3 * S.meltK)) * (5 + 6 * S.meltK) });
          }
          O3.polymerChain(cc, pts, COLS[i], 4.5);
        }
      }, { from: peAlpha > 0.3 ? [268, 354] : null, rim: COL.teal, handle: false });
      O3.P(c, 1, T('PE 保鮮膜：鏈狀', 'PE: Chain'), 250, 52, COL.teal, 19, 'center', false, 210);

      O3.loupe(c, 504, ly, lr, 1, cc => {
        const N = 5, sp = 34, ox = 504 - (N - 1) * sp / 2, oy = ly - (N - 1) * sp / 2;
        const jig = 0.8 + 3.2 * hotK * (1 - S.charK * 0.5);
        const pt = (i, j) => ({ x: ox + i * sp + Math.sin(t * 11 + i * 3 + j) * jig, y: oy + j * sp + Math.cos(t * 10 + j * 2 + i) * jig });
        const hCol = W5.mix('#ffe066', '#453930', S.charK), vCol = W5.mix('#f472b6', '#453930', S.charK);
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
          const p = pt(i, j);
          if (i < N - 1 && !(S.charK > 0.3 && (i + j) % 3 === 0)) { const p2 = pt(i + 1, j); O3.bond(cc, p.x, p.y, p2.x, p2.y, { col: hCol, lw: 4 }); }
          if (j < N - 1 && !(S.charK > 0.3 && (i * 2 + j) % 3 === 1)) { const p2 = pt(i, j + 1); O3.bond(cc, p.x, p.y, p2.x, p2.y, { col: vCol, lw: 3.8 }); }
        }
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
          const p = pt(i, j);
          W5.ball(cc, p.x, p.y, 5.5, O3.mixHex('#4dd2ff', '#26201c', S.charK));
        }
      }, { from: [472, 348], rim: COL.pink, handle: false });
      O3.P(c, 1, T('美耐皿：網狀', 'Melamine: Network'), 504, 52, COL.pink, 19, 'center', false, 210);

      /* 加熱板主體 */
      if (hotK > 0.15) W5.glow(c, hx, botY - 82, 210, '#ff5a36', 0.28 * hotK);
      c.fillStyle = '#dce5e2'; c.strokeStyle = O3.INK; c.lineWidth = 2.4;
      W5.rr(c, hx - 200, botY - 64, 400, 60, 10); c.fill(); c.stroke();
      c.fillStyle = W5.mix('#465254', '#e03e24', hotK);
      W5.rr(c, hx - 182, botY - 76, 364, 12, 4); c.fill(); c.stroke();
      c.fillStyle = '#152520'; W5.rr(c, hx - 176, botY - 52, 132, 36, 6); c.fill();
      W5.label(c, Math.round(S.temp) + ' °C', hx - 110, botY - 34, hotK > 0.1 ? COL.coral : COL.teal, 24, 'center', true);
      O3.T(c, 1, T('控溫加熱板', 'Hot plate'), hx, 488, COL.white, 19, 'center', false, 200);

      /* 鋁箔盤 */
      const trayY = botY - 76;
      c.fillStyle = '#bcc6c8'; c.strokeStyle = '#435053'; c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(hx - 156, trayY - 12); c.lineTo(hx - 146, trayY);
      c.lineTo(hx + 146, trayY); c.lineTo(hx + 156, trayY - 12);
      c.closePath(); c.fill(); c.stroke();

      /* 左樣品：PE 保鮮膜（熔化後刮進模具） */
      if (S.moldedK < 0.95) {
        const rem = 1 - S.moldedK;
        const wid = lerp(38, 64, S.meltK) * rem, ht = lerp(34, 9, S.meltK);
        c.fillStyle = `rgba(225,244,252,${lerp(0.88, 0.62, S.meltK)})`;
        c.strokeStyle = '#ffffff'; c.lineWidth = 1.8;
        c.beginPath(); c.ellipse(268, trayY - 10, wid, ht, 0, Math.PI, TAU); c.closePath(); c.fill(); c.stroke();
      }

      /* 右樣品：美耐皿碎片（300°C 燒焦冒煙） */
      if (S.charK > 0.2) {
        O3.smoke(c, 472, trayY - 36, t, { a: S.charK * 0.85, col: '#958e84', h: 72, spread: 20, r: 9 });
      }
      c.fillStyle = W5.mix('#f5f1e6', '#211b17', S.charK);
      c.strokeStyle = O3.INK; c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(422, trayY - 10); c.lineTo(430, trayY - 34); c.lineTo(476, trayY - 40);
      c.lineTo(516, trayY - 32); c.lineTo(522, trayY - 10);
      c.closePath(); c.fill(); c.stroke();

      /* 右側矽膠星星模具（由上往下俯視模穴與注入冷卻重塑成品） */
      const mx = 776, my = 352;
      O3.starMouldTop(c, mx, my, 156, {
        pourK: clamp01(S.moldedK / 0.58),
        coolK: clamp01((S.moldedK - 0.50) / 0.42),
        popK: clamp01((S.moldedK - 0.84) / 0.16),
        pouring: S.moldedK > 0.03 && S.moldedK < 0.58,
        t
      });
      O3.T(c, 1, T('星星模具（俯視）', 'Star mould (top view)'), mx, 488, COL.white, 19, 'center', false, 200);
      if (S.moldedK > 0.8) {
        O3.P(c, 1, T('PE 重塑成功 ♻️', 'PE reshaped ♻️'), mx, 244, COL.green, 19, 'center', false, 200);
      }
    }
  });
})();
