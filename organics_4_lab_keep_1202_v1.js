/* ==================================================================
   organics_4_lab_keep_1202_v1.js ｜ Tab 2 動手做：食物保存挑戰——幫食物選保存法（新增互動，舊版沒有）
   骨架：organics_4_labkit_1202_v1.js（O4Lab.make，AGENTS 3.5 版面）＋ organics_4_common_1202_v1.js（O4）
   內容只取自頁面 #sv-keep 的教學重點：
     防氧化（真空、充氮氣）｜防細菌（醃漬滲透壓、乾燥、防腐劑、乾燥劑、低溫冷凍）
     殺菌（高溫 100°C 以上：保久乳、罐頭；低溫 62～65°C 約 30 分鐘：鮮奶、冷藏果汁）｜鋁箔包隔絕光線
   流程（不畫手；拿東西一律由容器、包材自己移動）：
     選食物（4 個任務依序出題，做對才開放「下一題」）→ 先猜「什麼都不做，放 7 天會怎樣」（會壞掉／不會壞）
     → 選 6 種方法之一 → 按「⏩ 放 7 天」：先看「處理過程」（抽氣充氮、撒鹽糖、水浴殺菌、密封、包鋁箔），再縮時 7 天
     → 結果框：能不能保存、為什麼、是不是最合適 → 可換方法重試 → 四題都對給總評。
   畫面：左＝食物與包材（蘋果褐變／魚肉長斑長毛／牛奶結塊變酸／果汁變色）；右＝常駐放大鏡
        （O₂ 撞上食物、細菌分裂與計數、滲透壓讓細菌脫水皺縮、光線穿透、N₂ 與密封擋住 O₂、鋁箔擋光）
        ＋ 數值列（細菌數／褐變／褪色）＋ 「這個方法擋住了什麼」三列表。
   【示意／簡化（黃區，需老師確認）】
     ① 每題只設一個最怕的威脅：蘋果＝氧氣、魚肉＝細菌、鮮奶＝細菌、果汁＝光；放大鏡只畫那個威脅，
        實際食物可能同時怕好幾種。方法對三種威脅的「擋住／沒擋」是教學簡化：
        真空/充氮氣＝擋氧氣；醃漬＝抑制細菌；低溫殺菌＝細菌大減；高溫殺菌密封＝細菌全滅＋密封擋氧氣；鋁箔包＝擋光；對照組＝都不擋。
     ② 「不處理放 7 天」的猜測題四題答案都是「會壞掉」（果汁是變質變色）；猜測只讀取不影響流程。
     ③ 「能保存但不是最合適」的判定：蘋果＋高溫密封（不再是新鮮切蘋果）、魚肉＋高溫密封（罐頭，不是新鮮魚肉）、
        鮮奶＋醃漬（變鹹變甜，不是鮮奶口味）、鮮奶＋高溫密封（保久乳，不是鮮奶口味）。其餘錯誤方法一律視為壞掉。
     ④ 魚肉題「不能冷藏」、果汁題「放在窗邊」：低溫殺菌＋冷藏在這兩題用不到冰箱，視為保存失敗。
     ⑤ 「7 天」與「一整個月」是題目情境；放大鏡中細菌數（6 → 約 50）、分裂速度、O₂/N₂ 分子數量與位置皆為示意，非真實比例。
     ⑥ 溫度只用頁面寫的 100°C 以上、62～65°C、約 30 分鐘；計時圓盤與溫度計是示意，加熱時間已壓縮。
     ⑦ 鹽粒、糖粒與水珠為示意（白色小方塊＝鹽、淡黃＝糖）；食物外觀變化（褐變、長斑、長毛、結塊、褪色）為示意。
   ================================================================== */
(function () {
  'use strict';
  if (typeof O4Lab === 'undefined' || typeof O4 === 'undefined' || typeof W5 === 'undefined') return;
  const T = O4Lab.T, COL = O4Lab.COL, ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const mixh = (a, b, k) => W5.mix(a, b, clamp01(k));

  /* ── 版面常數（畫布 960×540） ── */
  const B = 452, FX = 300;                 /* 桌面 y、食物中心 x */
  const LX = 800, LY = 150, LR = 90;       /* 放大鏡 */
  const SY = 34, WY = -30;                 /* 放大鏡內（相對鏡心）：食物表面 y、密封牆 y */
  const PX = 650;                          /* 右欄左緣 */

  const FOODS = [
    { id: 'apple', threat: 'o2', zh: '切開的蘋果', en: 'Cut apple',
      scZh: '切開的蘋果，露在空氣裡放 7 天', scEn: 'Cut apple left out in the open air',
      box: { hw: 100, top: -146, bot: 12 }, fromX: 50, fromY: 70, best: 'vac',
      fearZh: '氧氣', fearEn: 'oxygen' },
    { id: 'fish', threat: 'bac', zh: '新鮮魚肉塊', en: 'Fresh fish',
      scZh: '新鮮魚肉，不能冷藏，要放一整個月', scEn: 'Fresh fish: no fridge, must last a month',
      box: { hw: 104, top: -84, bot: 12 }, fromX: 60, fromY: 40, best: 'pickle',
      fearZh: '細菌', fearEn: 'bacteria' },
    { id: 'milk', threat: 'bac', zh: '鮮奶', en: 'Fresh milk',
      scZh: '鮮奶：要喝起來像新鮮牛奶，需冷藏', scEn: 'Fresh milk: must taste fresh, fridge OK',
      box: { hw: 44, top: -184, bot: 4 }, fromX: 24, fromY: 90, best: 'low',
      fearZh: '細菌', fearEn: 'bacteria' },
    { id: 'juice', threat: 'light', zh: '果汁', en: 'Juice',
      scZh: '果汁：放在透明窗邊，陽光照進來', scEn: 'Juice on a window sill, sun shining in',
      box: { hw: 42, top: -178, bot: 4 }, fromX: 24, fromY: 90, best: 'foil',
      fearZh: '光線', fearEn: 'light' }
  ];

  const METHODS = [
    { id: 'vac', zh: '🫙 真空包裝／充氮氣', en: '🫙 Vacuum / nitrogen pack', nz: '真空包裝／充氮氣', ne: 'vacuum / nitrogen pack', td: 3.6 },
    { id: 'pickle', zh: '🧂 醃漬（鹽、糖）', en: '🧂 Pickling (salt, sugar)', nz: '醃漬（鹽、糖）', ne: 'pickling (salt, sugar)', td: 3.4 },
    { id: 'low', zh: '🌡️ 低溫殺菌＋冷藏', en: '🌡️ Low-temp sterilizing + fridge', nz: '低溫殺菌＋冷藏', ne: 'low-temp sterilizing + fridge', td: 4.8 },
    { id: 'high', zh: '🥫 高溫殺菌密封', en: '🥫 High-temp sterilize & seal', nz: '高溫殺菌密封', ne: 'high-temp sterilize & seal', td: 4.4 },
    { id: 'foil', zh: '📦 鋁箔包避光', en: '📦 Foil pack (blocks light)', nz: '鋁箔包避光', ne: 'foil pack (blocks light)', td: 2.8 },
    { id: 'none', zh: '🚫 什麼都不做（對照組）', en: '🚫 Do nothing (control)', nz: '什麼都不做（對照組）', ne: 'doing nothing (control)', td: 0.7 }
  ];
  const MET = id => METHODS.find(m => m.id === id);

  /* 判定：best＝能保存且最合適；ok＝能保存但不是最合適；fail＝壞掉 */
  const VERD = {
    apple: { vac: 'best', pickle: 'fail', low: 'fail', high: 'ok', foil: 'fail', none: 'fail' },
    fish:  { vac: 'fail', pickle: 'best', low: 'fail', high: 'ok', foil: 'fail', none: 'fail' },
    milk:  { vac: 'fail', pickle: 'ok', low: 'best', high: 'ok', foil: 'fail', none: 'fail' },
    juice: { vac: 'fail', pickle: 'fail', low: 'fail', high: 'fail', foil: 'best', none: 'fail' }
  };

  /* 每種方法擋住什麼（教學簡化） */
  const BLK = {
    vac:    { o2: 'block', bac: 'open', light: 'open' },
    pickle: { o2: 'open', bac: 'hold', light: 'open' },
    low:    { o2: 'open', bac: 'cut', light: 'open' },
    high:   { o2: 'block', bac: 'kill', light: 'open' },
    foil:   { o2: 'open', bac: 'open', light: 'block' },
    none:   { o2: 'open', bac: 'open', light: 'open' }
  };
  const STAT = {
    block: ['擋住 ✔', 'Blocked ✔'], hold: ['抑制 ✔', 'Held back ✔'], cut: ['大減 ✔', 'Cut down ✔'],
    kill: ['全滅 ✔', 'Killed ✔'], open: ['沒擋 ✘', 'Not stopped ✘'], regrow: ['又長回來 ✘', 'Regrows ✘']
  };

  /* 結果句（原理＋這題發生什麼） */
  const LEAD = {
    vac: ['真空包裝、充氮氣把氧氣擋在外面（防氧化），', 'Vacuum packing and nitrogen fill keep oxygen out (anti-oxidation), '],
    pickle: ['醃漬靠滲透壓把細菌體內的水分拉出來，細菌脫水就長不起來，', 'Pickling uses osmotic pressure to pull water out of bacteria, so they dry out and cannot grow, '],
    low: ['低溫殺菌（62～65°C 約 30 分鐘）殺掉大部分細菌，', 'Low-temperature sterilizing (62–65°C for about 30 min) kills most bacteria, '],
    high: ['高溫殺菌（100°C 以上）把細菌全部殺死，再密封，', 'High-temperature sterilizing (above 100°C) kills all bacteria, and then the food is sealed, '],
    foil: ['鋁箔包可以隔絕光線，', 'A foil pack keeps light out, '],
    none: ['什麼都不做，氧氣、細菌、光線都擋不住，', 'With nothing done, oxygen, bacteria and light all get through, ']
  };
  const TAIL = {
    apple: {
      vac: ['所以氧氣撞不到果肉，蘋果沒有褐變。', 'so oxygen cannot reach the flesh and the apple stays pale.'],
      pickle: ['但蘋果怕的是氧氣，氧氣還是一直撞上果肉，果肉氧化變成褐色。', 'but the apple fears oxygen, which keeps hitting the flesh and turns it brown.'],
      low: ['但蘋果怕的是氧氣，氧氣還是一直撞上果肉，果肉氧化變成褐色。', 'but the apple fears oxygen, which keeps hitting the flesh and turns it brown.'],
      high: ['密封又把氧氣擋在外面，所以能保存；但蘋果被高溫處理過，已經不是新鮮切開的蘋果。', 'sealing also keeps oxygen out, so it keeps; but the heated apple is no longer a fresh-cut apple.'],
      foil: ['但蘋果怕的是氧氣，不是光，氧氣還是撞上果肉，照樣褐變。', 'but the apple fears oxygen, not light: oxygen still hits the flesh and it browns.'],
      none: ['蘋果被氧氣氧化，果肉變成褐色。', 'oxygen oxidizes the apple and the flesh turns brown.']
    },
    fish: {
      vac: ['但魚肉怕的是細菌，細菌照樣分裂，魚肉長斑、長毛、發臭。', 'but fish fears bacteria, which keep dividing: the fish gets spots, mold and a bad smell.'],
      pickle: ['所以細菌分裂不了，魚肉不用冷藏也不會壞。', 'so the bacteria cannot divide, and the fish does not spoil even without a fridge.'],
      low: ['但要靠冷藏來維持，這題不能冷藏，剩下的細菌又慢慢分裂，魚肉長斑、發臭。', 'but it relies on the fridge afterwards; here the fridge is not allowed, so the survivors divide again and the fish spoils.'],
      high: ['新的細菌進不來，所以能保存（罐頭就是這樣）；但已經不是新鮮魚肉了。', 'no new bacteria get in, so it keeps (that is how canned food works); but it is no longer fresh fish.'],
      foil: ['但魚肉怕的是細菌，不是光，細菌照樣分裂，魚肉壞掉。', 'but fish fears bacteria, not light: bacteria keep dividing and the fish spoils.'],
      none: ['細菌大量分裂，魚肉長斑、長毛、發臭。', 'bacteria divide and divide: spots, mold and a bad smell.']
    },
    milk: {
      vac: ['但鮮奶怕的是細菌，細菌照樣分裂，鮮奶結塊變酸。', 'but milk fears bacteria, which keep dividing: the milk curdles and turns sour.'],
      pickle: ['所以能保存；但鮮奶會變得又鹹又甜，不是鮮奶的口味。', 'so it keeps; but the milk turns salty and sweet, not the taste of fresh milk.'],
      low: ['再靠冷藏讓細菌維持在很少，口味還是鮮奶。', 'and the fridge keeps the few survivors low, so it still tastes like fresh milk.'],
      high: ['所以能放很久（保久乳）；但口味不是鮮奶的口味。', 'so it keeps for a long time (UHT milk); but it does not taste like fresh milk.'],
      foil: ['但鮮奶怕的是細菌，不是光，細菌照樣分裂，鮮奶結塊變酸。', 'but milk fears bacteria, not light: bacteria keep dividing and the milk curdles.'],
      none: ['細菌大量分裂，鮮奶結塊變酸。', 'bacteria divide and divide: the milk curdles and turns sour.']
    },
    juice: {
      vac: ['但果汁怕的是光線，光線穿過透明瓶身，果汁慢慢變色。', 'but juice fears light, which passes through the clear bottle: the juice slowly changes color.'],
      pickle: ['但果汁怕的是光線，光線穿過透明瓶身，果汁慢慢變色。', 'but juice fears light, which passes through the clear bottle: the juice slowly changes color.'],
      low: ['但果汁怕的是光線；果汁放在窗邊、沒進冰箱，光線穿過透明瓶身，果汁慢慢變色。', 'but juice fears light; it sits on the window sill, not in a fridge, and light passes through the clear bottle: the juice changes color.'],
      high: ['但果汁怕的是光線，透明瓶身擋不住光，果汁慢慢變色。', 'but juice fears light and the clear bottle lets it through: the juice slowly changes color.'],
      foil: ['所以光線進不來，果汁沒有變色。', 'so no light gets in and the juice does not change color.'],
      none: ['光線穿過透明瓶身，果汁慢慢變色。', 'light passes through the clear bottle and the juice slowly changes color.']
    }
  };
  const SPOIL = {
    apple: ['變褐色', 'turned brown'], fish: ['長斑長毛', 'got spots and mold'],
    milk: ['結塊變酸', 'curdled and turned sour'], juice: ['變色了', 'changed color']
  };

  /* ── 狀態 ── */
  function init() {
    return {
      tt: 0, seq: O4Lab.Seq(),
      stage: 'guess',            /* guess 先猜 → choose 選方法 → run 縮時 → done 結果 → final 總評 */
      task: 0, guess: ['', '', '', ''], method: '',
      tr: 0, day: 0, open: 0, stamp: 0,
      hist: [[], [], [], []], solved: [false, false, false, false], first: ['', '', '', '']
    };
  }
  function resetAttempt(S) {
    S.seq.run([]);
    S.method = ''; S.tr = 0; S.day = 0; S.open = 0; S.stamp = 0;
  }
  function pick(S, id) {
    if (S.seq.busy || S.stage === 'guess' || S.stage === 'run' || S.stage === 'final') return;
    if (S.stage === 'done') resetAttempt(S);
    S.method = id; S.stage = 'choose';
  }
  function runSim(S) {
    if (S.seq.busy || S.stage !== 'choose' || !S.method) return;
    const mid = S.method, td = MET(mid).td;
    S.stage = 'run'; S.tr = 0; S.day = 0; S.open = 0; S.stamp = 0;
    S.seq.run([
      { d: td, u: p => { S.tr = p; }, e: () => { S.tr = 1; } },
      { d: 7.2, u: p => { S.day = 7 * p; }, e: () => { S.day = 7; } },
      { d: mid === 'foil' ? 1.4 : 0.3, u: p => { S.open = ease(p); }, e: () => { S.open = 1; } },
      { d: 0.7, u: p => { S.stamp = ease(p); }, e: () => { S.stamp = 1; finish(S); } }
    ]);
  }
  function finish(S) {
    const F = FOODS[S.task], kind = VERD[F.id][S.method];
    S.hist[S.task].push({ mid: S.method, kind });
    if (!S.first[S.task]) S.first[S.task] = kind;
    if (kind === 'best') S.solved[S.task] = true;
    S.stage = 'done';
  }
  function nextTask(S) {
    if (S.seq.busy || S.stage !== 'done' || !S.solved[S.task]) return;
    resetAttempt(S);
    if (S.task < 3) { S.task++; S.stage = 'guess'; } else S.stage = 'final';
  }

  /* ── 模型：由狀態推出畫面用的數值 ── */
  function bacCount(F, mid, tr, f) {
    if (!mid) return 6;
    if (mid === 'pickle') return 6 - 3 * ease(Math.max(f, 0.3 * seg(tr, 0.6, 1)));
    if (mid === 'low') {
      const base = lerp(6, 1, ease(seg(tr, 0.4, 0.8)));
      return base * Math.pow(F.id === 'fish' ? 40 : 2, f);
    }
    if (mid === 'high') return lerp(6, 0, ease(seg(tr, 0.4, 0.6)));
    return 6 * Math.pow(50 / 6, f);   /* none / vac / foil */
  }
  function model(S) {
    const F = FOODS[S.task], mid = S.method;
    const kind = mid ? VERD[F.id][mid] : '';
    const f = Math.pow(clamp01(S.day / 7), 1.15);
    const dEnd = (F.id === 'fish' && mid === 'low') ? 0.88 : 1;
    const dmg = kind === 'fail' ? f * dEnd : 0.03 * f;
    const M = { F, mid, kind, f, dmg, tr: S.tr, cnt: bacCount(F, mid, S.tr, f) };
    M.blk = mid ? BLK[mid] : null;
    M.wallK = mid === 'vac' ? seg(S.tr, 0.55, 0.9) : mid === 'high' ? seg(S.tr, 0.72, 0.88) : 0;
    M.treat = (mid === 'low' || mid === 'high') && S.stage === 'run' && S.day <= 0.001;
    return M;
  }

  /* ══════════════ 食物外觀（本地座標：原點＝食物底中心，y 往上為負） ══════════════ */
  function plate(c, hw) {
    c.fillStyle = '#dfe7e3'; c.strokeStyle = '#8fa39a'; c.lineWidth = 2.5;
    c.beginPath(); c.ellipse(0, 4, hw, 14, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#c9d5cf'; c.beginPath(); c.ellipse(0, 1, hw - 22, 8, 0, 0, TAU); c.fill();
  }
  function apPath(c, s) {
    c.save(); c.translate(0, -70); c.scale(s, s); c.translate(0, 70);
    c.beginPath(); c.moveTo(0, -118);
    c.bezierCurveTo(14, -146, 80, -146, 82, -82); c.bezierCurveTo(84, -26, 48, 2, 20, -4);
    c.quadraticCurveTo(0, 2, -20, -4); c.bezierCurveTo(-48, 2, -84, -26, -82, -82);
    c.bezierCurveTo(-80, -146, -14, -146, 0, -118); c.closePath(); c.restore();
  }
  function sprApple(c, d) {
    plate(c, 118);
    const sk = c.createLinearGradient(-80, -130, 80, 0);
    sk.addColorStop(0, '#e8503a'); sk.addColorStop(1, '#b02a22');
    apPath(c, 1); c.fillStyle = sk; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#6e1a16'; c.stroke();
    apPath(c, 0.86); c.fillStyle = mixh('#f8f1cf', '#8b5a2b', d * 0.92); c.fill();
    c.save(); apPath(c, 0.86); c.clip();
    for (let i = 0; i < 10; i++) {
      const x = (hash(i * 3.1) - 0.5) * 120, y = -112 + hash(i * 7.7) * 104, r = 12 + 24 * hash(i * 1.9);
      const a = clamp01(d * 1.7 - hash(i * 4.4) * 0.6);
      if (a < 0.02) continue;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(104,62,26,${0.75 * a})`); g.addColorStop(1, 'rgba(104,62,26,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    }
    c.fillStyle = mixh('#e9dfa8', '#6b4422', d * 0.9);
    c.beginPath(); c.ellipse(0, -76, 14, 29, 0, 0, TAU); c.fill();
    c.fillStyle = '#5b3a22';
    c.beginPath(); c.ellipse(-4, -84, 3.4, 6.5, 0.3, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(4, -68, 3.4, 6.5, -0.3, 0, TAU); c.fill();
    c.strokeStyle = `rgba(255,255,255,${0.5 * (1 - d)})`; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.arc(-34, -78, 38, Math.PI * 0.95, Math.PI * 1.35); c.stroke();
    c.restore();
    c.strokeStyle = '#6a4a2a'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -120); c.quadraticCurveTo(2, -134, 8, -146); c.stroke();
    c.fillStyle = '#4fb36a'; c.beginPath(); c.ellipse(20, -142, 16, 7, -0.4, 0, TAU); c.fill();
  }

  function sprFish(c, d, t) {
    plate(c, 124);
    const P = () => {
      c.beginPath(); c.moveTo(-96, -6);
      c.bezierCurveTo(-102, -44, -72, -78, -18, -76); c.bezierCurveTo(30, -74, 70, -80, 94, -52);
      c.bezierCurveTo(104, -34, 100, -14, 90, -6); c.bezierCurveTo(40, 2, -40, 2, -96, -6); c.closePath();
    };
    const g = c.createLinearGradient(0, -80, 0, 0);
    g.addColorStop(0, mixh('#ffa98b', '#8a9a6e', d * 0.85)); g.addColorStop(1, mixh('#ee6a52', '#6f7f58', d * 0.85));
    P(); c.fillStyle = g; c.fill(); c.lineWidth = 2.5; c.strokeStyle = mixh('#9a3a2a', '#4d5a3c', d); c.stroke();
    c.save(); P(); c.clip();
    c.strokeStyle = `rgba(255,236,226,${0.6 * (1 - 0.6 * d)})`; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      c.beginPath(); c.moveTo(-90, -62 + i * 15); c.bezierCurveTo(-40, -70 + i * 15, 20, -52 + i * 15, 92, -64 + i * 15); c.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const a = clamp01(d * 1.7 - hash(i * 2.3) * 0.7); if (a < 0.02) continue;
      const x = -78 + hash(i * 5.1) * 156, y = -66 + hash(i * 8.3) * 56, r = 5 + 8 * hash(i * 1.7);
      c.fillStyle = `rgba(62,76,48,${0.85 * a})`; c.beginPath(); c.arc(x, y, r * (0.5 + 0.5 * a), 0, TAU); c.fill();
      if (a > 0.5) {
        c.strokeStyle = `rgba(232,240,224,${0.9 * (a - 0.5) * 2})`; c.lineWidth = 1.6;
        for (let k = 0; k < 9; k++) {
          const an = k / 9 * TAU, rr = r * (1.1 + 0.8 * hash(i * 9 + k));
          c.beginPath(); c.moveTo(x + Math.cos(an) * r * 0.6, y + Math.sin(an) * r * 0.6);
          c.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); c.stroke();
        }
      }
    }
    c.restore();
    if (d > 0.35) O4.odorWaves(c, -30, -84, -30, -150, t, '#a8e060', clamp01((d - 0.35) / 0.4));
    if (d > 0.45) O4.odorWaves(c, 40, -84, 40, -150, t + 0.4, '#a8e060', clamp01((d - 0.45) / 0.4));
  }

  const BOT_MILK = { bw: 40, sh: -112, nk: 17, nt: -172 }, BOT_JUICE = { bw: 36, sh: -104, nk: 15, nt: -160 };
  function bottlePath(c, P) {
    const bw = P.bw, sh = P.sh, nk = P.nk, nt = P.nt;
    c.beginPath(); c.moveTo(-bw, -8); c.lineTo(-bw, sh);
    c.bezierCurveTo(-bw, sh - 22, -nk, sh - 22, -nk, sh - 44); c.lineTo(-nk, nt); c.lineTo(nk, nt); c.lineTo(nk, sh - 44);
    c.bezierCurveTo(nk, sh - 22, bw, sh - 22, bw, sh); c.lineTo(bw, -8);
    c.quadraticCurveTo(bw, 2, bw - 10, 2); c.lineTo(-bw + 10, 2); c.quadraticCurveTo(-bw, 2, -bw, -8); c.closePath();
  }
  function capDraw(c, P, col, dx, dy, rot) {
    c.save(); c.translate(dx || 0, dy || 0); c.rotate(rot || 0);
    c.fillStyle = col; c.strokeStyle = '#3a2a24'; c.lineWidth = 2;
    W5.rr(c, -P.nk - 3, P.nt - 13, 2 * P.nk + 6, 15, 4); c.fill(); c.stroke(); c.restore();
  }
  function sprMilk(c, d, t, noCap) {
    const P = BOT_MILK;
    c.save(); bottlePath(c, P); c.clip();
    const lv = -128;
    c.fillStyle = mixh('#f6f3e9', '#e0d28e', d * 0.9); c.fillRect(-60, lv, 120, 140);
    c.fillStyle = `rgba(255,255,255,0.5)`; c.fillRect(-P.bw + 6, lv + 6, 7, 110);
    if (d > 0.05) {
      for (let i = 0; i < 9; i++) {
        const a = clamp01(d * 1.7 - hash(i * 3.7) * 0.6); if (a < 0.02) continue;
        const x = -28 + hash(i * 6.1) * 56, y = -112 + hash(i * 9.9) * 100, rx = 5 + 8 * hash(i * 1.3);
        c.fillStyle = `rgba(240,228,176,${a})`; c.strokeStyle = `rgba(190,170,100,${0.8 * a})`; c.lineWidth = 1.6;
        c.beginPath(); c.ellipse(x, y, rx, rx * 0.72, hash(i) * 3, 0, TAU); c.fill(); c.stroke();
      }
      c.fillStyle = `rgba(255,252,236,${0.8 * d})`;
      for (let i = 0; i < 6; i++) {
        const y = lv + 4 - ((t * 0.6 + hash(i * 4.1)) % 1) * 22;
        c.beginPath(); c.arc(-24 + i * 9.5, y, 2.6, 0, TAU); c.fill();
      }
    }
    c.restore();
    c.lineWidth = 3; c.strokeStyle = 'rgba(225,246,255,0.85)'; bottlePath(c, P); c.stroke();
    c.fillStyle = '#7fc4f2'; W5.rr(c, -P.bw + 2, -74, 2 * P.bw - 4, 22, 3); c.fill();
    if (!noCap) capDraw(c, P, '#d9504a');
    if (d > 0.35) O4.odorWaves(c, 0, -190, 0, -250, t, '#a8e060', clamp01((d - 0.35) / 0.4));
  }
  function sprJuice(c, d, t, noCap) {
    const P = BOT_JUICE;
    c.save(); bottlePath(c, P); c.clip();
    const lv = -120;
    const g = c.createLinearGradient(-P.bw, 0, P.bw, 0);
    g.addColorStop(0, mixh('#ffb04a', '#d2bd8e', d)); g.addColorStop(0.55, mixh('#ff9a2e', '#c9b07c', d)); g.addColorStop(1, mixh('#ee8218', '#bda670', d));
    c.fillStyle = g; c.fillRect(-60, lv, 120, 140);
    c.fillStyle = 'rgba(255,255,255,0.42)'; c.fillRect(-P.bw + 6, lv + 6, 7, 110);
    c.restore();
    c.lineWidth = 3; c.strokeStyle = 'rgba(225,246,255,0.85)'; bottlePath(c, P); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.88)'; W5.rr(c, -P.bw + 6, -92, 2 * P.bw - 12, 52, 6); c.fill();
    c.fillStyle = mixh('#ff8a1a', '#d9b06a', d * 0.5); c.beginPath(); c.arc(0, -66, 14, 0, TAU); c.fill();
    c.fillStyle = '#4fb36a'; c.beginPath(); c.ellipse(9, -82, 9, 4, -0.5, 0, TAU); c.fill();
    if (!noCap) capDraw(c, P, '#8fa0a8');
  }
  function sprite(c, id, d, t, o) {
    o = o || {};
    if (id === 'apple') sprApple(c, d);
    else if (id === 'fish') sprFish(c, d, t);
    else if (id === 'milk') sprMilk(c, d, t, o.noCap);
    else sprJuice(c, d, t, o.noCap);
  }

  /* ══════════════ 包材與器具（本地座標同上） ══════════════ */
  function blobPath(c, cx, cy, a, b, n, wob, ph) {
    c.beginPath();
    for (let i = 0; i <= 72; i++) {
      const th = i / 72 * TAU, cs = Math.cos(th), sn = Math.sin(th), e = 2 / n;
      let x = a * Math.sign(cs) * Math.pow(Math.abs(cs), e), y = b * Math.sign(sn) * Math.pow(Math.abs(sn), e);
      const w = 1 + wob * Math.sin(th * 7 + ph) + wob * 0.6 * Math.sin(th * 11 - ph * 1.3);
      x *= w; y *= w;
      if (i) c.lineTo(cx + x, cy + y); else c.moveTo(cx + x, cy + y);
    }
    c.closePath();
  }
  function mol(c, x, y, ang, el, r, a) {
    if (a <= 0.02) return;
    const dx = Math.cos(ang) * r * 0.95, dy = Math.sin(ang) * r * 0.95;
    O4.atom(c, x - dx, y - dy, el, r, { label: false, a });
    O4.atom(c, x + dx, y + dy, el, r, { label: false, a });
  }
  /* 袋子（真空／充氮氣）：先鬆垮 → 抽氣 → 充 N₂ 鼓起 → 封口 */
  function drawBag(c, F, tr, t, ghost) {
    const bx = F.box, cy = (bx.top + bx.bot) / 2, hb = (bx.bot - bx.top) / 2;
    const inK = ghost ? 0.35 : clamp01(tr * 8) * 0.65 + 0.35;
    const puff = ease(seg(tr, 0.4, 0.85)), wob = (1 - puff) * 0.045 + 0.004;
    const a = bx.hw + 16 + 14 * puff, b = hb + 14 + 12 * puff, br = 1 + 0.012 * Math.sin(t * 2.4);
    c.save(); c.globalAlpha *= inK;
    blobPath(c, 0, cy, a * br, b * br, 4, wob, t * 0.6);
    c.fillStyle = 'rgba(205,240,255,0.10)'; c.fill();
    c.lineWidth = 3.2; c.strokeStyle = 'rgba(170,225,255,0.92)'; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.arc(0, cy, Math.min(a, b) * 0.93, Math.PI * 1.08, Math.PI * 1.3); c.stroke();
    const seal = ease(seg(tr, 0.86, 1));
    if (seal > 0.02) {
      c.strokeStyle = `rgba(190,235,255,${seal})`; c.lineWidth = 3;
      const y0 = cy - b * br - 2, hw = a * 0.55;
      c.beginPath(); c.moveTo(-hw, y0);
      for (let i = 1; i <= 14; i++) c.lineTo(-hw + (i / 14) * 2 * hw, y0 + (i % 2 ? -5 : 4));
      c.stroke();
    }
    c.restore();
    if (ghost) return;
    /* N₂ 在袋內；抽氣階段袋內的 O₂ 往上飄出 */
    const n2 = ease(seg(tr, 0.45, 0.8));
    for (let i = 0; i < 9; i++) {
      const th = i / 9 * TAU + t * 0.35, rx = (a - 14) * (0.9 + 0.1 * hash(i)), ry = (b - 12) * (0.9 + 0.1 * hash(i + 3));
      mol(c, Math.cos(th) * rx, cy + Math.sin(th) * ry, t * 1.6 + i, 'N', 6.5, n2 * clamp01(inK));
    }
    const outK = seg(tr, 0.14, 0.5);
    for (let i = 0; i < 6; i++) {
      const u = clamp01(outK * 1.3 - i * 0.07); if (u <= 0 || u >= 1) continue;
      const x0 = -50 + i * 20, y0 = cy - 20 + hash(i) * 40;
      mol(c, lerp(x0, 0, u * u), lerp(y0, cy - b - 24, u), t * 2 + i, 'O', 6.5, 1 - u * 0.6);
    }
    /* 袋外的 O₂：靠近袋子又彈開 */
    const o2 = seg(tr, 0.5, 0.85);
    for (let i = 0; i < 8; i++) {
      const th = i / 8 * TAU + 0.4 + t * 0.12, ph = ((t * 0.5 + hash(i * 3.3)) % 1), near = Math.sin(clamp01(seg(ph, 0.5, 1)) * Math.PI);
      const k = lerp(1.38, 1.07, near);
      mol(c, Math.cos(th) * a * k, cy + Math.sin(th) * b * k, t * 1.4 + i * 2, 'O', 6.5, o2);
    }
  }
  /* 玻璃罐（高溫殺菌密封） */
  function drawJar(c, F, tr, t, ghost) {
    const bx = F.box, jw = bx.hw + 24, jt = bx.top - 30, jb = 12;
    const sealK = ease(seg(tr, 0.7, 0.86)), inK = ghost ? 0.35 : 1;
    c.save(); c.globalAlpha *= inK;
    W5.rr(c, -jw, jt, 2 * jw, jb - jt, 18); c.fillStyle = 'rgba(205,235,245,0.10)'; c.fill();
    c.lineWidth = 3.2; c.strokeStyle = 'rgba(190,228,242,0.92)'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-jw + 8, jt + 16, 6, jb - jt - 34);
    const lift = (1 - sealK) * (ghost ? 18 : 30) + (ghost ? 0 : Math.sin(clamp01(seg(tr, 0.7, 0.86)) * Math.PI) * 0);
    const lg = c.createLinearGradient(0, jt - 20 - lift, 0, jt + 2 - lift);
    lg.addColorStop(0, '#dfe6ea'); lg.addColorStop(1, '#8e9aa2');
    c.fillStyle = lg; c.strokeStyle = '#4a5860'; c.lineWidth = 2.2;
    W5.rr(c, -jw - 5, jt - 20 - lift, 2 * jw + 10, 22, 5); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(60,76,84,0.5)'; c.lineWidth = 1.4;
    for (let i = -jw + 12; i < jw; i += 16) { c.beginPath(); c.moveTo(i, jt - 17 - lift); c.lineTo(i, jt - 3 - lift); c.stroke(); }
    c.restore();
  }
  /* 鋁箔包：由上方降下來蓋住；open 越大越透明（打開看裡面） */
  function drawFoil(c, F, drop, open, t, ghost) {
    const bx = F.box, a = (ghost ? 0.4 : 1) * (1 - 0.86 * open);
    if (a < 0.03) return;
    const oy = -(1 - ease(drop)) * 230;
    c.save(); c.translate(0, oy); c.globalAlpha *= a;
    const sg = c.createLinearGradient(-60, 0, 60, 0);
    sg.addColorStop(0, '#9aa6ab'); sg.addColorStop(0.28, '#eef3f5'); sg.addColorStop(0.55, '#b9c4c9'); sg.addColorStop(1, '#8b979d');
    if (F.id === 'juice') {
      const hw = 54, top = -176;
      c.fillStyle = sg; c.strokeStyle = '#56646b'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(-hw, 2); c.lineTo(-hw, top); c.lineTo(-hw + 12, top - 22); c.lineTo(hw - 12, top - 22); c.lineTo(hw, top); c.lineTo(hw, 2); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(86,100,107,0.7)'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(-hw, top); c.lineTo(hw, top); c.stroke();
      c.fillStyle = '#4dd2ff'; c.fillRect(-hw + 2, -100, 2 * hw - 4, 18);
      c.fillStyle = '#ff8a1a'; c.beginPath(); c.arc(0, -138, 17, 0, TAU); c.fill();
      c.fillStyle = '#4fb36a'; c.beginPath(); c.ellipse(11, -153, 10, 4.5, -0.5, 0, TAU); c.fill();
      c.strokeStyle = '#e45a4a'; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(18, top - 20); c.lineTo(26, top - 46); c.lineTo(46, top - 50); c.stroke();
    } else {
      const hw = bx.hw + 26, top = bx.top - 24, bot = 16;
      c.fillStyle = sg; c.strokeStyle = '#56646b'; c.lineWidth = 2.5;
      W5.rr(c, -hw, top, 2 * hw, bot - top, 16); c.fill(); c.stroke();
      c.strokeStyle = '#56646b'; c.lineWidth = 2; c.beginPath();
      c.moveTo(-hw + 6, top + 6); for (let i = 1; i <= 18; i++) c.lineTo(-hw + 6 + (i / 18) * (2 * hw - 12), top + 6 + (i % 2 ? 5 : 0));
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-hw + 14, top + 22, 8, bot - top - 44);
    }
    c.restore();
  }
  /* 冷藏箱（低溫殺菌後放進冷藏；魚、果汁不能冷藏就畫紅標籤） */
  function flake(c, x, y, r) {
    c.beginPath();
    for (let i = 0; i < 3; i++) { const a = i * TAU / 6; c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x - Math.cos(a) * r, y - Math.sin(a) * r); }
    c.stroke();
  }
  function drawCold(c, F, k, t) {
    if (k <= 0.02) return;
    const top = F.box.top - 36;
    c.save(); c.globalAlpha *= k;
    if (F.id === 'fish' || F.id === 'juice') {
      O4.P(c, 1, T('沒有冷藏', 'No fridge'), 0, top - 4, COL.coral, 22, 'center', false, 200);
    } else {
      W5.rr(c, -150, top, 300, 16 - top, 14);
      c.fillStyle = 'rgba(120,190,235,0.10)'; c.fill();
      c.setLineDash([10, 7]); c.lineWidth = 3; c.strokeStyle = 'rgba(143,216,255,0.9)'; c.stroke(); c.setLineDash([]);
      c.strokeStyle = 'rgba(200,240,255,0.85)'; c.lineWidth = 2; c.lineCap = 'round';
      const H = 16 - top;
      for (let i = 0; i < 5; i++) {
        const x = [-128, 128, -118, 120, 0][i], y = top + [24, 30, H * 0.55, H * 0.72, 14][i];
        flake(c, x, y, 7 + 1.5 * Math.sin(t * 2 + i));
      }
      O4.P(c, 1, T('冷藏', 'Fridge'), 0, top - 4, '#8fd8ff', 22, 'center', false, 200);
    }
    c.restore();
  }
  /* 水浴槽（低溫／高溫殺菌的加熱） */
  function drawBath(c, F, tr, t, hot) {
    const a = 1 - ease(seg(tr, 0.84, 0.96)), inK = ease(seg(tr, 0, 0.1));
    const k = a * inK; if (k <= 0.02) return;
    const hw = Math.max(150, F.box.hw + 48);
    c.save(); c.globalAlpha *= k;
    /* 電熱板 */
    const hg = c.createLinearGradient(0, 14, 0, 30);
    hg.addColorStop(0, '#5a3a30'); hg.addColorStop(1, '#2a1a16');
    c.fillStyle = hg; W5.rr(c, -hw - 10, 16, 2 * hw + 20, 14, 4); c.fill();
    W5.glow(c, 0, 22, hw * 0.9, '#ff8040', 0.35 * hot);
    c.strokeStyle = `rgba(255,150,80,${0.4 + 0.5 * hot})`; c.lineWidth = 3;
    c.beginPath(); for (let i = -hw + 10; i < hw; i += 12) { c.moveTo(i, 21); c.lineTo(i + 6, 25); } c.stroke();
    /* 水槽（前壁透明、水半透明） */
    c.fillStyle = 'rgba(91,184,232,0.30)'; W5.rr(c, -hw, -46, 2 * hw, 62, 8); c.fill();
    c.lineWidth = 3; c.strokeStyle = 'rgba(200,238,252,0.9)'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-hw, -46, 2 * hw, 2.5);
    c.strokeStyle = 'rgba(235,250,255,0.75)'; c.lineWidth = 1.8;
    for (let i = 0; i < 12; i++) {
      const u = (t * (0.5 + 0.5 * hot) + hash(i * 2.1)) % 1, x = -hw + 14 + hash(i * 4.7) * (2 * hw - 28) + Math.sin(u * 9 + i) * 3;
      c.beginPath(); c.arc(x, 12 - u * 52, 2.4 + 2.4 * hash(i * 6.3), 0, TAU); c.stroke();
    }
    c.restore();
    O4.smoke(c, 0, -50 - 0, t, { a: k * (0.3 + 0.7 * hot), n: 6, h: 70, col: '#dbe9ef', spread: hw * 0.5, r: 7, speed: 0.3 });
  }
  function thermo(c, x, frac, a) {
    if (a <= 0.02) return;
    const top = 150, bot = 402;
    c.save(); c.globalAlpha *= a;
    W5.rr(c, x - 8, top, 16, bot - top + 12, 8); c.fillStyle = 'rgba(210,235,245,0.14)'; c.fill();
    c.lineWidth = 2.6; c.strokeStyle = 'rgba(225,246,255,0.9)'; c.stroke();
    c.fillStyle = '#ff5d4d'; c.strokeStyle = '#5a1612'; c.lineWidth = 2;
    c.beginPath(); c.arc(x, bot + 24, 18, 0, TAU); c.fill(); c.stroke();
    const my = lerp(bot + 8, top + 14, clamp01(frac));
    c.fillStyle = '#ff5d4d'; c.fillRect(x - 4, my, 8, bot + 24 - my);
    c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 2;
    for (let i = 0; i <= 6; i++) { const y = lerp(bot, top + 14, i / 6); c.beginPath(); c.moveTo(x + 11, y); c.lineTo(x + (i % 2 ? 17 : 22), y); c.stroke(); }
    c.restore();
  }
  function clockDraw(c, x, y, r, p, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    c.fillStyle = '#17332a'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.lineWidth = 5; c.strokeStyle = 'rgba(246,243,234,0.4)'; c.stroke();
    c.strokeStyle = '#4dd2ff'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.arc(x, y, r - 8, -Math.PI / 2, -Math.PI / 2 + p * TAU); c.stroke();
    c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 2.2;
    for (let i = 0; i < 12; i++) { const an = i * TAU / 12; c.beginPath(); c.moveTo(x + Math.cos(an) * (r - 17), y + Math.sin(an) * (r - 17)); c.lineTo(x + Math.cos(an) * (r - 22), y + Math.sin(an) * (r - 22)); c.stroke(); }
    const an = -Math.PI / 2 + p * TAU;
    c.strokeStyle = '#ffe066'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an) * (r - 18), y + Math.sin(an) * (r - 18)); c.stroke();
    c.fillStyle = '#ffe066'; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill();
    c.restore();
  }
  /* 撒鹽糖（醃漬） */
  function saltLand(F, i) {
    const bx = F.box;
    if (F.id === 'milk' || F.id === 'juice') return { x: (hash(i * 3.7) - 0.5) * 2 * (bx.hw - 18), y: -12 + hash(i * 5.3) * 6 };
    if (F.id === 'fish') return { x: (hash(i * 3.7) - 0.5) * 150, y: -70 + hash(i * 5.3) * 54 };
    return { x: (hash(i * 3.7) - 0.5) * 110, y: -104 + hash(i * 5.3) * 74 };
  }
  function drawPickle(c, F, tr, f, t, ghost) {
    const shaker = ghost ? 0.45 : clamp01(Math.min(seg(tr, 0, 0.1), 1 - seg(tr, 0.72, 0.88)));
    const NG = 16;
    if (shaker > 0.02) {
      c.save(); c.globalAlpha *= shaker; c.translate(0, -258);
      c.rotate(Math.PI + (ghost ? 0 : 0.22 * Math.sin(t * 9))); /* 瓶口朝下並輕輕抖動 */
      c.fillStyle = 'rgba(225,245,250,0.3)'; c.strokeStyle = 'rgba(225,246,255,0.9)'; c.lineWidth = 2.5;
      W5.rr(c, -17, -6, 34, 46, 7); c.fill(); c.stroke();
      c.fillStyle = '#c9d2d6'; c.strokeStyle = '#56646b'; W5.rr(c, -15, -22, 30, 18, 4); c.fill(); c.stroke();
      c.fillStyle = '#56646b'; for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(i * 8, -13, 1.8, 0, TAU); c.fill(); }
      c.restore();
    }
    for (let i = 0; i < NG; i++) {
      const st = 0.10 + 0.04 * i, u = clamp01((tr - st) / 0.2);
      if (u <= 0) continue;
      const L = saltLand(F, i), sugar = i % 3 === 2;
      const x = lerp(0, L.x, Math.pow(u, 2.2)), y = lerp(-232, L.y, u * u);
      c.save(); c.translate(x, y); c.rotate(hash(i) * 3 + (u < 1 ? t * 6 : 0));
      c.fillStyle = sugar ? '#ffe2a2' : '#f6f3ea'; c.strokeStyle = sugar ? '#c9a45a' : '#9fb0a8'; c.lineWidth = 1.4;
      c.fillRect(-4.5, -4.5, 9, 9); c.strokeRect(-4.5, -4.5, 9, 9); c.restore();
    }
    if (F.id === 'apple' || F.id === 'fish') {
      const w = ease(seg(tr, 0.7, 1)) * (0.4 + 0.6 * ease(f * 2));
      for (let i = 0; i < 6; i++) {
        const u = ((t * 0.55 + hash(i * 3.1)) % 1), side = i % 2 ? 1 : -1, hw = F.box.hw * (F.id === 'apple' ? 0.78 : 0.9);
        c.fillStyle = `rgba(150,215,250,${0.85 * w * Math.sin(u * Math.PI)})`;
        c.beginPath(); c.ellipse(side * (hw - 6 + (i >> 1) * 4), -46 + u * 46, 2.8, 4.2, 0, 0, TAU); c.fill();
      }
      c.fillStyle = `rgba(150,215,250,${0.5 * w})`; c.beginPath(); c.ellipse(0, 6, 14 + 70 * w * ease(f * 1.5), 5, 0, 0, TAU); c.fill();
    }
    if (!ghost && (F.id === 'milk' || F.id === 'juice') && tr > 0.05 && tr < 0.88) {
      capDraw(c, F.id === 'milk' ? BOT_MILK : BOT_JUICE, F.id === 'milk' ? '#d9504a' : '#8fa0a8', 82, 168 + (F.id === 'milk' ? 0 : 12), 0.5);
    }
  }
  function legend(c, x, y, colTxt, str, dot) {
    /* x＝色點圓心；膠囊靠左接在色點右邊 */
    const w = O4.fxW(c, str, 22) + 32;
    c.save(); c.fillStyle = dot; c.strokeStyle = O4.INK; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 8, 0, TAU); c.fill(); c.stroke(); c.restore();
    O4.fxPill(c, 1, str, x + 16 + w / 2, y, colTxt, 22, 260);
  }

  /* ══════════════ 放大鏡（鏡內座標：原點＝鏡心） ══════════════ */
  function capsule(c, x, y, rot, len, wid, col, a, shr, t, seed, dead) {
    if (a <= 0.02) return;
    const L = len * (1 - 0.46 * shr), Wd = wid * (1 - 0.16 * shr);
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x + (dead ? 0 : Math.sin(t * 1.7 + seed * 1.9) * 2.6), y + (dead ? 0 : Math.cos(t * 2.1 + seed * 1.3) * 1.6)); c.rotate(rot + Math.sin(t * 2.4 + seed) * 0.12);
    c.fillStyle = dead ? '#8a9690' : mixh(col, '#9bb58a', shr * 0.6);
    c.strokeStyle = dead ? '#4d5a54' : mixh('#2f7a3c', '#6a7a54', shr * 0.5); c.lineWidth = 1.6;
    W5.rr(c, -L / 2, -Wd / 2, L, Wd, Wd / 2); c.fill(); c.stroke();
    if (shr > 0.3 && !dead) {
      c.strokeStyle = `rgba(60,80,50,${0.8 * shr})`; c.lineWidth = 1.3;
      for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * L * 0.2, -Wd / 2 + 1); c.lineTo(i * L * 0.2 + 1.5, Wd / 2 - 1); c.stroke(); }
    }
    if (dead) {
      c.strokeStyle = '#f6f3ea'; c.lineWidth = 1.8; const d = Wd * 0.35;
      c.beginPath(); c.moveTo(-d, -d); c.lineTo(d, d); c.moveTo(d, -d); c.lineTo(-d, d); c.stroke();
    }
    c.restore();
  }
  const COLORDER = [4, 1, 7, 2, 8, 5, 0, 9, 3, 6];
  function bacPos(k) {
    const col = COLORDER[k % 10], row = Math.floor(k / 10);
    return { x: -76 + col * 17 + (hash(k * 7.1) - 0.5) * 4, y: SY - 7 - row * 10 - hash(k * 3.3) * 2.5, r: (hash(k * 2.7) - 0.5) * 0.7 };
  }
  const CUBE_X = [-78, -56, -34, -12, 10, 32, 54, 76];

  function foodBand(c, F, d, t) {
    const y0 = SY;
    c.save();
    if (F.id === 'apple') {
      c.fillStyle = mixh('#f8f1cf', '#8b5a2b', d * 0.92); c.fillRect(-100, y0, 200, 70);
      c.strokeStyle = `rgba(150,128,70,${0.45})`; c.lineWidth = 1.5;
      for (let r = 0; r < 3; r++) for (let i = -4; i <= 4; i++) { c.beginPath(); c.ellipse(i * 26 + (r % 2) * 13, y0 + 12 + r * 20, 12, 9, 0, 0, TAU); c.stroke(); }
      for (let i = 0; i < 8; i++) {
        const a = clamp01(d * 1.6 - hash(i * 4.1) * 0.6); if (a < 0.02) continue;
        const x = -80 + hash(i * 2.9) * 160, r = 8 + 14 * hash(i * 1.3);
        const g = c.createRadialGradient(x, y0 + 4, 0, x, y0 + 4, r);
        g.addColorStop(0, `rgba(96,56,22,${0.85 * a})`); g.addColorStop(1, 'rgba(96,56,22,0)');
        c.fillStyle = g; c.beginPath(); c.arc(x, y0 + 4, r, 0, TAU); c.fill();
      }
    } else if (F.id === 'fish') {
      c.fillStyle = mixh('#f08a72', '#7c8c64', d * 0.85); c.fillRect(-100, y0, 200, 70);
      c.strokeStyle = `rgba(255,220,208,${0.55 * (1 - 0.6 * d)})`; c.lineWidth = 2;
      for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-100, y0 + 10 + i * 12); c.bezierCurveTo(-50, y0 + 4 + i * 12, 40, y0 + 18 + i * 12, 100, y0 + 8 + i * 12); c.stroke(); }
      for (let i = 0; i < 6; i++) {
        const a = clamp01(d * 1.6 - hash(i * 2.2) * 0.6); if (a < 0.02) continue;
        const x = -84 + hash(i * 5.7) * 168, r = 5 + 7 * hash(i * 3.3);
        c.fillStyle = `rgba(62,76,48,${0.85 * a})`; c.beginPath(); c.arc(x, y0 + 12 + hash(i * 8.1) * 28, r * (0.5 + 0.5 * a), 0, TAU); c.fill();
        if (a > 0.55) {
          c.strokeStyle = `rgba(232,240,224,${(a - 0.55) * 2.2})`; c.lineWidth = 1.7;
          for (let k = 0; k < 7; k++) { const hx = x - 7 + k * 2.4; c.beginPath(); c.moveTo(hx, y0 + 1); c.lineTo(hx + (hash(i * 7 + k) - 0.5) * 3, y0 - 5 - 6 * hash(i * 3 + k)); c.stroke(); }
        }
      }
    } else if (F.id === 'milk') {
      c.fillStyle = mixh('#f6f3e9', '#e0d28e', d * 0.9); c.fillRect(-100, y0, 200, 70);
      c.strokeStyle = 'rgba(255,236,170,0.8)'; c.lineWidth = 1.8;
      for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(-90 + hash(i * 3.1) * 180, y0 + 10 + hash(i * 6.7) * 50, 3 + 4 * hash(i), 0, TAU); c.stroke(); }
      for (let i = 0; i < 7; i++) {
        const a = clamp01(d * 1.7 - hash(i * 2.2) * 0.6); if (a < 0.02) continue;
        c.fillStyle = `rgba(238,224,168,${a})`; c.strokeStyle = `rgba(186,164,96,${0.9 * a})`; c.lineWidth = 1.6;
        c.beginPath(); c.ellipse(-80 + hash(i * 5.3) * 160, y0 + 14 + hash(i * 8.1) * 40, 8 + 10 * a, 6 + 7 * a, hash(i) * 3, 0, TAU); c.fill(); c.stroke();
      }
    } else {
      const g = c.createLinearGradient(-100, 0, 100, 0);
      g.addColorStop(0, mixh('#ffb04a', '#d2bd8e', d)); g.addColorStop(1, mixh('#ee8218', '#bda670', d));
      c.fillStyle = g; c.fillRect(-100, y0, 200, 70);
      for (let r = 0; r < 4; r++) for (let i = -4; i <= 4; i++) {
        const idx = r * 9 + i + 4, x = i * 21 + (r % 2) * 10, y = y0 + 12 + r * 15;
        const broken = hash(idx * 3.7) < d * 1.1;
        c.fillStyle = mixh('#ff6a10', '#dccaa0', d * 0.9);
        if (!broken) { c.beginPath(); c.arc(x, y, 4.6, 0, TAU); c.fill(); }
        else { c.beginPath(); c.arc(x - 4, y - 2, 2.4, 0, TAU); c.arc(x + 4, y + 2, 2.4, 0, TAU); c.fill(); }
      }
    }
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(-100, y0, 200, 2);
    c.restore();
  }

  function paintLoupe(c, S, M, t) {
    const F = M.F, mid = M.mid, tr = S.tr, hz = F.threat;
    c.save(); c.translate(LX, LY);
    const heat = M.treat ? Math.sin(Math.PI * clamp01(seg(tr, 0.04, 0.96))) : 0;
    if (heat > 0.02) { c.fillStyle = `rgba(255,110,60,${0.2 * heat})`; c.fillRect(-100, -100, 200, 200); }

    /* 光線（果汁題） */
    if (hz === 'light') {
      const foilK = mid === 'foil' ? ease(seg(tr, 0.35, 0.7)) : 0, stopY = foilK > 0.5 ? -56 : SY + 24;
      const dx = 0.5, dy = 0.866;
      for (let r = 0; r < 8; r++) {
        const x0 = -110 + r * 28;
        for (let j = 0; j < 3; j++) {
          const s = ((t * 64 + r * 37 + j * 71) % 230), hitS = (stopY + 100) / dy;
          const x = x0 + dx * s, y = -100 + dy * s;
          if (s <= hitS) {
            c.strokeStyle = 'rgba(255,224,102,0.92)'; c.lineWidth = 3; c.lineCap = 'round';
            c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx * 13, y + dy * 13); c.stroke();
            if (s > hitS - 8 && foilK > 0.5) { W5.glow(c, x, y, 12, '#ffe066', 0.8); }
          } else if (foilK > 0.5 && s < hitS + 16) {
            const u = (s - hitS);
            c.strokeStyle = `rgba(255,224,102,${0.9 - u / 20})`; c.lineWidth = 2.6;
            const rx = x0 + dx * hitS + u * 0.8, ry = stopY - u * 0.9;
            c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx + 8, ry - 8); c.stroke();
          }
        }
      }
    }

    foodBand(c, F, M.dmg, t);

    /* 鹽、糖 */
    if (mid === 'pickle') {
      for (let j = 0; j < 8; j++) {
        const st = 0.12 + 0.07 * j, u = ease(seg(tr, st, st + 0.22)); if (u <= 0.01) continue;
        const rest = SY - 5 - 3 * hash(j * 2.3), y = lerp(-92, rest, u * u);
        c.save(); c.translate(CUBE_X[j], y); c.rotate(hash(j) * 1.5 + (u < 1 ? t * 5 : 0));
        c.fillStyle = j % 3 === 2 ? '#ffe2a2' : '#f6f3ea'; c.strokeStyle = j % 3 === 2 ? '#c9a45a' : '#9fb0a8'; c.lineWidth = 1.4;
        c.fillRect(-6, -6, 12, 12); c.strokeRect(-6, -6, 12, 12); c.restore();
      }
    }
    /* 威脅：細菌 */
    if (hz === 'bac') {
      const kill = (mid === 'low' || mid === 'high') ? ease(seg(tr, 0.4, 0.8)) : 0;
      const shr = mid === 'pickle' ? ease(seg(tr, 0.55, 1)) : 0;
      const dying = (mid === 'low' || mid === 'high') && tr < 0.82 && S.day <= 0.001;
      const N = dying ? 6 : Math.min(50, Math.ceil(M.cnt));
      for (let k = 0; k < N; k++) {
        const P = bacPos(k);
        let a = 1, sc = 1, dead = false, x = P.x, y = P.y;
        if (dying) {
          const q = 0.12 + 0.7 * hash(k * 5.3 + 1), dk = (mid === 'low' && k === 0) ? 0 : clamp01((kill - q) / 0.18);
          dead = dk > 0.35; a = 1 - ease(clamp01((dk - 0.6) / 0.4));
        } else {
          const vis = clamp01(M.cnt - k); if (vis <= 0) continue;
          sc = ease(vis);
          if (k >= 6 && vis < 1) {
            const pp = bacPos(Math.floor(k / 2)); x = lerp(pp.x, P.x, sc); y = lerp(pp.y, P.y, sc);
          }
        }
        capsule(c, x, y, P.r, 15 * (0.55 + 0.45 * sc), 7, '#7ddc6a', a, shr, t, k, dead);
      }
      if (mid === 'pickle') {
        for (let k = 0; k < 6; k++) {
          const P = bacPos(k), cube = CUBE_X[(k * 3 + 1) % 8], cy = SY - 8;
          const u = (t * 0.7 + k * 0.31) % 1, w = shr * Math.sin(u * Math.PI);
          if (w <= 0.02) continue;
          c.fillStyle = `rgba(150,215,250,${0.95 * w})`;
          c.beginPath(); c.arc(lerp(P.x, cube, u), lerp(P.y, cy, u) - 8 * Math.sin(u * Math.PI), 3.8, 0, TAU); c.fill();
        }
      }
    }

    /* 威脅：氧氣（蘋果） */
    const n2K = mid === 'vac' ? ease(seg(tr, 0.45, 0.9)) : 0;
    const floor = lerp(SY - 8, WY - 8, M.wallK);
    const o2Show = hz === 'o2' ? 1 : M.wallK;
    if (o2Show > 0.02) {
      const n = hz === 'o2' ? 8 : 6;
      for (let i = 0; i < n; i++) {
        const col = i % 4, row = Math.floor(i / 4);
        const bx = -66 + col * 44 + hash(i * 3.1) * 12, by = -72 + row * 28 + hash(i * 5.7) * 10;
        let x = bx + 14 * Math.sin(t * 0.9 + i * 1.7), y = by + 9 * Math.cos(t * 1.1 + i * 2.3);
        const u = (t * 0.42 + hash(i * 9.3)) % 1, dive = Math.sin(seg(u, 0.55, 1) * Math.PI);
        y = lerp(y, floor, dive * 0.93);
        if (y > floor) y = floor;
        if (M.wallK > 0.02) y = Math.min(y, floor);
        mol(c, x, y, t * 1.5 + i, 'O', 6.5, o2Show);
        if (dive > 0.88) {
          c.strokeStyle = `rgba(255,224,102,${(dive - 0.88) * 7})`; c.lineWidth = 2;
          c.beginPath(); c.arc(x, floor + 6, 6 + (1 - dive) * 90, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
        }
        if (i === 5) O4.fx(c, 'O_2', x + 17, y - 11, '#ffb4a8', 16, 'left', o2Show);
      }
    }
    /* 密封牆與 N₂ */
    if (M.wallK > 0.02) {
      c.save(); c.globalAlpha *= M.wallK;
      c.strokeStyle = mid === 'high' ? 'rgba(200,225,240,0.95)' : 'rgba(170,225,255,0.95)'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(-100, WY); c.lineTo(100, WY); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-100, WY + 4); c.lineTo(100, WY + 4); c.stroke();
      c.restore();
    }
    if (n2K > 0.02) {
      for (let i = 0; i < 8; i++) {
        const x = -70 + (i % 4) * 46 + 12 * Math.sin(t * 0.8 + i * 2.1), y = WY + 14 + Math.floor(i / 4) * 16 + 4 * Math.cos(t * 1.1 + i);
        mol(c, x, y, t * 1.3 + i * 1.7, 'N', 6.5, n2K);
        if (i === 1) O4.fx(c, 'N_2', x, y + 15, '#a9c2ff', 16, 'center', n2K);
      }
    }
    /* 鋁箔（擋光） */
    if (mid === 'foil' && hz === 'light') {
      const fk = ease(seg(tr, 0.35, 0.7));
      if (fk > 0.02) {
        c.save(); c.globalAlpha *= fk;
        const g = c.createLinearGradient(0, -62, 0, -50);
        g.addColorStop(0, '#f2f6f8'); g.addColorStop(1, '#8b979d');
        c.fillStyle = g; c.fillRect(-100, -61, 200, 9);
        c.restore();
        O4.T(c, fk, T('鋁箔', 'Foil'), 0, -74, '#e5eef2', 16, 'center');
      }
    }
    c.restore();
  }

  function loupeCaption(S, M) {
    const F = M.F, mid = M.mid, hz = F.threat, tr = S.tr, afterT = S.stage !== 'run' || S.day > 0.001 || tr > 0.9;
    const still = hz === 'o2' ? T('氧氣還是撞上來', 'O₂ still hits it') : hz === 'bac' ? T('細菌還是在分裂', 'Bacteria still divide') : T('光線還是穿透', 'Light still passes');
    if (S.stage === 'done' || (S.stage === 'run' && S.day > 6.9)) {
      if (M.kind === 'best') return [T('擋住了，沒有壞', 'Blocked: no spoilage'), COL.green];
      if (M.kind === 'ok') return [T('擋住了，但風味變了', 'Blocked, flavor changed'), COL.yellow];
      return [T('壞掉了', 'Spoiled'), COL.coral];
    }
    if (!mid) return [T('先選一種保存法', 'Pick a method first'), COL.teal];
    const base = hz === 'o2' ? T('氧氣不斷撞上果肉', 'O₂ keeps hitting it') : hz === 'bac' ? T('細菌正在分裂', 'Bacteria dividing') : T('光線穿透瓶身', 'Light passes through');
    if (mid === 'none') return [base, COL.teal];
    if (mid === 'vac') return [M.wallK > 0.5 ? (hz === 'o2' ? T('O₂ 被擋在袋外', 'O₂ stays outside') : still) : T('抽氣、充 N₂ 中', 'Pumping in N₂'), M.wallK > 0.5 && hz === 'o2' ? COL.green : COL.teal];
    if (mid === 'pickle') return [hz === 'bac' ? T('滲透壓拉出水分', 'Osmosis pulls water') : (tr > 0.9 ? still : T('撒上鹽和糖', 'Adding salt, sugar')), COL.teal];
    if (mid === 'low') {
      if (M.treat) return [T('62～65°C 殺菌中', 'Warming to kill germs'), COL.coral];
      if (hz === 'bac') return [F.id === 'fish' ? T('沒冷藏，細菌長回來', 'No fridge: regrowth') : T('細菌大減，冷藏中', 'Bacteria cut down'), COL.teal];
      return [still, COL.teal];
    }
    if (mid === 'high') {
      if (M.treat) return [T('100°C 以上殺菌', 'Above 100°C: killing'), COL.coral];
      if (hz === 'light') return [still, COL.teal];
      return [hz === 'o2' ? T('密封：O₂ 進不來', 'Sealed: no O₂ in') : T('細菌全滅，密封', 'All killed, sealed'), COL.green];
    }
    if (mid === 'foil') return [hz === 'light' ? (tr > 0.5 ? T('鋁箔擋住光線', 'Foil blocks light') : T('包上鋁箔中', 'Wrapping in foil')) : still, COL.teal];
    return [still, COL.teal];
  }

  /* ══════════════ 左側場景 ══════════════ */
  function drawWindow(c, S, M, t) {
    const x0 = 110, x1 = 490, y0 = 118;
    c.save();
    const sg = c.createLinearGradient(0, y0, 0, B);
    sg.addColorStop(0, '#8ccbf0'); sg.addColorStop(1, '#d4eefc');
    c.fillStyle = sg; c.fillRect(x0, y0, x1 - x0, B - y0);
    c.fillStyle = '#ffe066'; c.beginPath(); c.arc(168, 168, 28, 0, TAU); c.fill();
    W5.glow(c, 168, 168, 80, '#ffe066', 0.55);
    /* 光束照向瓶子左緣 */
    const hit = M.mid === 'foil' ? ease(seg(S.tr, 0.2, 0.65)) : 0;
    const al = 0.17 + 0.05 * Math.sin(t * 2.2);
    c.fillStyle = `rgba(255,236,150,${al})`;
    c.beginPath(); c.moveTo(186, 186); c.lineTo(FX - 56, B - 200); c.lineTo(FX - 56, B - 4); c.lineTo(210, 214); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,248,200,0.5)'; c.lineWidth = 2.4;
    for (let i = 0; i < 5; i++) {
      const u = (t * 0.5 + i * 0.2) % 1;
      c.beginPath(); c.moveTo(lerp(190, FX - 70, u), lerp(190, B - 180 + i * 38, u)); c.lineTo(lerp(190, FX - 70, u) + 12, lerp(190, B - 180 + i * 38, u) + 7); c.stroke();
    }
    if (hit > 0.1) W5.glow(c, FX - 56, B - 100, 70, '#ffffff', 0.4 * hit);
    c.strokeStyle = '#8a6a4a'; c.lineWidth = 9; c.strokeRect(x0, y0, x1 - x0, B - y0);
    c.lineWidth = 6; c.beginPath(); c.moveTo((x0 + x1) / 2 + 100, y0); c.lineTo((x0 + x1) / 2 + 100, B); c.moveTo(x0, 246); c.lineTo(x1, 246); c.stroke();
    c.restore();
  }

  function drawTimeline(c, S) {
    const y = 500, x0 = 132, x1 = 556, p = clamp01(S.day / 7), d = Math.min(7, Math.floor(S.day + 0.001));
    O4.T(c, 1, T(`第 ${d} 天`, `Day ${d}`), 24, y, COL.yellow, 22, 'left', false, 100);
    c.save();
    c.fillStyle = 'rgba(246,243,234,0.18)'; W5.rr(c, x0, y - 5, x1 - x0, 10, 5); c.fill();
    c.fillStyle = COL.yellow; W5.rr(c, x0, y - 5, Math.max(10, (x1 - x0) * p), 10, 5); c.fill();
    c.fillStyle = 'rgba(246,243,234,0.6)';
    for (let i = 0; i <= 7; i++) c.fillRect(x0 + (x1 - x0) * i / 7 - 1, y - 12, 2, 8);
    W5.glow(c, x0 + (x1 - x0) * p, y, 22, '#ffe066', 0.7);
    c.fillStyle = '#fff4b0'; c.beginPath(); c.arc(x0 + (x1 - x0) * p, y, 8, 0, TAU); c.fill();
    c.restore();
    O4.T(c, 1, T('7 天', '7 days'), x1 + 14, y, COL.dim, 22, 'left', false, 90);
  }

  function drawLeft(c, S, M, t) {
    const F = M.F, mid = M.mid, tr = S.tr, day = S.day;
    O4.P(c, 1, T(`任務 ${S.task + 1}／4：${F.zh}`, `Task ${S.task + 1}/4: ${F.en}`), 326, 50, COL.yellow, 24, 'center', false, 610);
    O4.T(c, 1, T(F.scZh, F.scEn), 326, 92, COL.white, 22, 'center', false, 616);
    if (F.id === 'juice') drawWindow(c, S, M, t);
    const ghost = S.stage !== 'run' && S.stage !== 'done';     /* 選了方法但還沒放 7 天：包材半透明預覽 */
    const trUse = (S.stage === 'choose') ? 0 : tr;
    c.save(); c.translate(FX, B);
    /* 冷藏箱（低溫殺菌後） */
    if (mid === 'low' && S.stage !== 'choose') drawCold(c, F, ease(seg(trUse, 0.88, 1)), t);
    /* 食物 */
    const cap = !(mid === 'pickle' && S.stage !== 'choose' && tr > 0.05 && tr < 0.88);
    sprite(c, F.id, M.dmg, t, { noCap: !cap });
    /* 水浴槽 */
    if ((mid === 'low' || mid === 'high') && S.stage === 'run' && day <= 0.001) {
      const hot = ease(seg(tr, 0.06, 0.4));
      drawBath(c, F, tr, t, hot);
    }
    /* 包材 */
    if (mid === 'vac') drawBag(c, F, trUse, t, ghost);
    else if (mid === 'high') drawJar(c, F, trUse, t, ghost);
    else if (mid === 'foil') drawFoil(c, F, ghost ? 1 : ease(seg(tr, 0, 0.7)), S.open, t, ghost);
    else if (mid === 'pickle') drawPickle(c, F, trUse, M.f, t, ghost);
    c.restore();

    /* 溫度計、計時圓盤 */
    if (mid === 'low' || mid === 'high') {
      const inst = S.stage === 'run' && day > 0.001 ? 0 : (S.stage === 'done' ? 0 : 1 - ease(seg(tr, 0.9, 1)));
      const target = mid === 'low' ? 0.46 : 0.92;
      const frac = S.stage === 'choose' ? 0.06 : 0.06 + (target - 0.06) * ease(seg(tr, 0.05, 0.38)) * (1 - 0.3 * ease(seg(tr, 0.86, 1)));
      thermo(c, 62, frac, inst * (S.stage === 'choose' ? 0.7 : 1));
      O4.P(c, inst, mid === 'low' ? '62～65°C' : T('100°C 以上', 'Above 100°C'), 96, 128, COL.coral, 22, 'left', true, 230);
      if (mid === 'low') {
        const p = S.stage === 'choose' ? 0 : ease(seg(tr, 0.4, 0.8));
        clockDraw(c, 536, 200, 44, p, inst * (S.stage === 'choose' ? 0.7 : 1));
        O4.P(c, inst, T('30 分鐘', '30 min'), 536, 270, COL.teal, 22, 'center', false, 200);
      }
    }
    /* 圖例 */
    if (mid === 'vac' && (S.stage !== 'choose')) {
      const lk = ease(seg(tr, 0.4, 0.7));
      if (lk > 0.02) { c.save(); c.globalAlpha *= lk; legend(c, 456, 190, '#a9c2ff', T('氮氣 N_2（袋內）', 'N_2 inside'), '#5b8cff'); legend(c, 456, 236, '#ffb4a8', T('氧氣 O_2（袋外）', 'O_2 outside'), '#ff5d4d'); c.restore(); }
    }
    if (mid === 'pickle' && S.stage !== 'choose') {
      const lk = ease(seg(tr, 0.2, 0.5));
      if (lk > 0.02) { c.save(); c.globalAlpha *= lk; legend(c, 456, 190, COL.white, T('鹽', 'Salt'), '#f6f3ea'); legend(c, 456, 236, '#ffe2a2', T('糖', 'Sugar'), '#ffe2a2'); c.restore(); }
    }
    if (mid === 'high' && S.stage === 'run' && day <= 0.001) {
      O4.P(c, ease(seg(tr, 0.7, 0.86)), T('密封！', 'Sealed!'), 520, 190, COL.green, 22, 'center', false, 200);
    }
    if (mid === 'foil' && S.open > 0.2) O4.P(c, ease(seg(S.open, 0.2, 0.6)), T('拆開看看', 'Open it up'), 500, 300, COL.teal, 22, 'center', false, 200);
    drawTimeline(c, S);
    /* 結果印章 */
    if (S.stamp > 0.02) {
      const txt = M.kind === 'best' ? T('✔ 能保存・★ 最合適', '✔ Keeps · ★ Best fit') : M.kind === 'ok' ? T('✔ 能保存・△ 不是最合適', '✔ Keeps · △ Not the best fit') : T('✘ 壞掉了，不能保存', '✘ Spoiled');
      O4.stamp(c, txt, 326, 138, M.kind === 'best' ? COL.green : M.kind === 'ok' ? COL.yellow : COL.coral, S.stamp, 1, 24, 560);
    }
  }

  /* ══════════════ 右欄 ══════════════ */
  function drawRight(c, S, M, t) {
    const F = M.F, mid = M.mid;
    const [cap, capCol] = loupeCaption(S, M);
    const rim = M.treat ? COL.coral : (S.stage === 'done' ? (M.kind === 'fail' ? COL.coral : M.kind === 'ok' ? COL.yellow : COL.green) : COL.teal);
    O4.loupe(c, LX, LY, LR, 1, cc => paintLoupe(cc, S, M, t), { from: [FX + F.fromX, B - F.fromY], rim, handleAng: -0.8 });
    O4.P(c, 1, cap, LX, 262, capCol, 22, 'center', false, 300);

    /* 數值列 */
    const iy = 290;
    O4.panel(c, PX, iy, 300, 58, { col: 'rgba(246,243,234,0.30)' });
    let label, frac, col;
    if (F.threat === 'bac') {
      const n = Math.max(0, Math.round(M.cnt));
      label = T(`細菌數：${n}`, `Bacteria: ${n}`); frac = clamp01(M.cnt / 50); col = '#7ddc6a';
    } else if (F.threat === 'o2') {
      label = T('褐變程度', 'Browning'); frac = M.dmg; col = '#b07a3c';
    } else { label = T('褪色程度', 'Fading'); frac = M.dmg; col = '#ff9a2e'; }
    O4.T(c, 1, label, PX + 16, iy + 20, COL.white, 22, 'left', false, 270);
    c.fillStyle = 'rgba(246,243,234,0.2)'; W5.rr(c, PX + 16, iy + 38, 268, 10, 5); c.fill();
    c.fillStyle = col; W5.rr(c, PX + 16, iy + 38, Math.max(10, 268 * clamp01(frac)), 10, 5); c.fill();

    /* 擋住什麼 */
    const by = 356;
    O4.panel(c, PX, by, 300, 132, { col: 'rgba(246,243,234,0.30)' });
    O4.T(c, 1, T('這個方法擋住：', 'This method stops:'), PX + 150, by + 20, COL.yellow, 22, 'center', false, 280);
    const rows = [['o2', T('氧氣 O₂', 'Oxygen')], ['bac', T('細菌', 'Bacteria')], ['light', T('光線', 'Light')]];
    rows.forEach((r, i) => {
      const y = by + 54 + i * 30;
      let st = mid ? BLK[mid][r[0]] : null;
      if (st === 'cut' && F.id === 'fish') st = 'regrow';
      if (S.stage === 'done' && F.threat === r[0]) {
        c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 2.5; W5.rr(c, PX + 8, y - 14, 284, 28, 8); c.stroke(); c.restore();
      }
      O4.T(c, 1, r[1], PX + 18, y, COL.white, 22, 'left', false, 130);
      if (st) O4.T(c, 1, T(STAT[st][0], STAT[st][1]), PX + 286, y, (st === 'open' || st === 'regrow') ? COL.coral : COL.green, 22, 'right', false, 160);
      else O4.T(c, 1, '—', PX + 286, y, COL.dim, 22, 'right');
    });
  }

  /* ══════════════ 總評畫面 ══════════════ */
  function drawFinal(c, S, t) {
    /* 慶祝彩紙（背景，往下飄） */
    const cols = ['#ffe066', '#4dd2ff', '#ff8040', '#33cc99', '#f472b6'];
    for (let i = 0; i < 34; i++) {
      const u = (t * (0.12 + 0.08 * hash(i * 2.3)) + hash(i * 7.7)) % 1, x = 14 + hash(i * 3.9) * 932 + Math.sin(t * 1.5 + i) * 10, y = 36 + u * 480;
      c.save(); c.translate(x, y); c.rotate(t * 2 + i); c.globalAlpha = 0.8 * Math.sin(u * Math.PI);
      c.fillStyle = cols[i % 5]; c.fillRect(-5, -3, 10, 6); c.restore();
    }
    O4.P(c, 1, T('🎉 全部完成！食物保存總評', '🎉 All done! Food-keeping review'), 480, 52, COL.yellow, 26, 'center', false, 900);
    FOODS.forEach((F, i) => {
      const y0 = 92 + i * 88, m = MET(F.best);
      O4.panel(c, 36, y0, 888, 78, { col: 'rgba(246,243,234,0.30)' });
      c.save(); c.translate(98, y0 + 66 - 3 * Math.abs(Math.sin(t * 2.2 + i * 0.9))); c.scale(0.34, 0.34); sprite(c, F.id, 0, t, {}); c.restore();
      O4.T(c, 1, T(`${F.zh}：怕${F.fearZh}`, `${F.en}: fears ${F.fearEn}`), 168, y0 + 24, COL.yellow, 22, 'left', false, 740);
      const det = F.best === 'low' ? T('（62～65°C 約 30 分鐘）', ' (62–65°C, about 30 min)') : F.best === 'vac' ? '' : '';
      const mn = T(m.nz, m.ne.charAt(0).toUpperCase() + m.ne.slice(1));
      O4.T(c, 1, '→ ' + mn + det, 168, y0 + 54, COL.teal, 22, 'left', false, 740);
    });
    const tries = S.hist.reduce((a, h) => a + h.length, 0), fb = S.first.filter(k => k === 'best').length;
    O4.P(c, 1, T(`共嘗試 ${tries} 次，第一次就選對 ${fb} 題`, `${tries} tries in total, ${fb} right on the first try`), 480, 488, COL.green, 22, 'center', false, 900);
  }

  /* ══════════════ 結果框 ══════════════ */
  function verdictHtml(S) {
    const F = FOODS[S.task], mid = S.method, kind = VERD[F.id][mid], m = MET(mid);
    const lead = LEAD[mid], tail = TAIL[F.id][mid];
    const head = kind === 'best'
      ? `<span class="lw-ok">${T('✔ 能保存', '✔ It keeps')}</span>　<span class="lw-ok">${T('★ 最合適', '★ Best fit')}</span>`
      : kind === 'ok'
        ? `<span class="lw-ok">${T('✔ 能保存', '✔ It keeps')}</span>　<span class="lw-y">${T('△ 但不是最合適', '△ but not the best fit')}</span>`
        : `<span class="lw-bad">${T('✘ 不能保存', '✘ It does not keep')}</span>　<span class="lw-bad">${T(`放 7 天後${SPOIL[F.id][0]}了`, `after 7 days it ${SPOIL[F.id][1]}`)}</span>`;
    let out = `<div class="lw-big">${T(`你選了「${m.nz}」：`, `You chose ${m.ne}: `)}${head}</div>`;
    out += `<div><span class="lw-y">${T('為什麼：', 'Why: ')}</span>${T(lead[0] + tail[0], lead[1] + tail[1])}</div>`;
    const fear = T(`這題的食物最怕的是<b>${F.fearZh}</b>。`, `This food fears <b>${F.fearEn}</b> most. `);
    if (kind === 'best') out += `<div><span class="lw-c">${T('任務完成！', 'Task complete! ')}</span>${fear}${T(S.task < 3 ? '按「➡ 下一題」。' : '按「🏁 看總評」。', S.task < 3 ? 'Tap "➡ Next task".' : 'Tap "🏁 Final review".')}</div>`;
    else out += `<div><span class="lw-c">${T('再試試：', 'Try again: ')}</span>${fear}${T('換一種方法，找出<b>最合適</b>的。', 'Pick another method and find the <b>best fit</b>.')}</div>`;
    if (S.hist[S.task].length === 1) {
      const g = S.guess[S.task];
      out += `<div>${g === 'bad' ? `<span class="lw-ok">${T('🤔 你猜「會壞掉」：✔ 猜對了', '🤔 You guessed "it spoils": ✔ right')}</span>` : `<span class="lw-bad">${T('🤔 你猜「不會壞」：✘ 其實會壞', '🤔 You guessed "it is fine": ✘ it spoils')}</span>`}　${T('什麼都不做的食物，放 7 天就會變質（對照組）。', 'Food left untreated spoils within 7 days (the control).')}</div>`;
    }
    return out;
  }
  function result(S) {
    const F = FOODS[S.task];
    if (S.stage === 'final') {
      const tries = S.hist.reduce((a, h) => a + h.length, 0), fb = S.first.filter(k => k === 'best').length;
      const grade = fb === 4 ? T('🏆 保存達人：四題都一次選對！', '🏆 Keeping expert: all four right on the first try!')
        : fb >= 2 ? T('👍 很棒：多試幾次，也找到了最合適的方法！', '👍 Great: a few extra tries and you found the best fit!')
          : T('💪 完成！每次試錯都讓你更懂保存的原理。', '💪 Done! Every wrong try taught you more about keeping food.');
      return `<div class="lw-big lw-ok">${grade}</div>`
        + `<div>${T(`四題共嘗試 ${tries} 次，其中 ${fb} 題第一次就選對。`, `${tries} tries in total; ${fb} of 4 were right on the first try.`)}</div>`
        + `<div><span class="lw-y">${T('先想怕什麼：', 'Think first: ')}</span>${T('怕<b>氧氣</b>→真空包裝、充氮氣；怕<b>細菌</b>→醃漬（滲透壓）、乾燥、防腐劑、低溫冷凍，或殺菌；怕<b>光</b>→鋁箔包。', 'fears <b>oxygen</b> → vacuum, nitrogen; fears <b>bacteria</b> → pickling (osmosis), drying, preservatives, cold, or sterilizing; fears <b>light</b> → foil pack.')}</div>`
        + `<div><span class="lw-c">${T('殺菌：', 'Sterilizing: ')}</span>${T('高溫 100°C 以上（保久乳、罐頭）；低溫 62～65°C 約 30 分鐘（鮮奶、冷藏果汁）。', 'high-temperature above 100°C (UHT milk, canned food); low-temperature 62–65°C for about 30 min (fresh milk, chilled juice).')}</div>`;
    }
    const head = `<span class="lw-c">${T(`任務 ${S.task + 1}／4：`, `Task ${S.task + 1}/4: `)}</span>${T(F.scZh + '。', F.scEn + '. ')}`;
    if (S.stage === 'guess') return `<div class="lw-big lw-y">${T('👇 先猜猜看：這個食物什麼都不做，放 7 天會怎樣？', '👇 Predict: if we do nothing, what happens after 7 days?')}</div><div>${head}</div>`;
    if (S.stage === 'choose') {
      if (!S.method) return `<div><span class="lw-ok">${T('已記錄你的猜測！', 'Prediction locked in! ')}</span>${head}</div><div>${T('想一想：這個食物<b>怕的是氧氣、細菌還是光</b>？選一種保存法（下面 6 顆按鈕），再按「⏩ 放 7 天」。', 'Think: does this food fear <b>oxygen, bacteria or light</b>? Pick a method (6 buttons below), then tap "⏩ Leave it 7 days".')}</div>`;
      const m = MET(S.method);
      return `<div><span class="lw-c">${T('你選了：', 'You picked: ')}</span><b>${T(m.nz, m.ne)}</b></div><div>${T('按「⏩ 放 7 天」，看左邊食物怎麼變，再用右邊放大鏡看看微觀世界。', 'Tap "⏩ Leave it 7 days": watch the food on the left and the magnifier on the right.')}</div>`;
    }
    if (S.stage === 'run') {
      const d = Math.min(7, Math.floor(S.day + 0.001));
      const m = MET(S.method);
      return `<div><span class="lw-y">${S.day <= 0.001 ? T('處理中：', 'Treating: ') : T(`縮時中（第 ${d} 天）：`, `Time-lapse (day ${d}): `)}</span>${T(m.nz, m.ne)}</div><div>${T('看左邊食物的變化，也看右邊放大鏡裡擋不擋得住。', 'Watch the food on the left, and whether the magnifier on the right shows it blocked.')}</div>`;
    }
    return verdictHtml(S);
  }

  /* ── 控制 ── */
  const lab = O4Lab.make({
    key: 'keep',
    tab: 'tab2',
    titleZh: '🥫 動手做：食物保存挑戰——幫食物選保存法',
    titleEn: '🥫 Hands-On Lab: Food-Keeping Challenge — Pick the Right Method',
    subZh: '4 個食物依序出題：選保存法、放 7 天，用放大鏡看看擋住了什麼！',
    subEn: 'Four foods in turn: pick a method, wait 7 days, see what gets blocked!',
    tipZh: '💡 先想：這個食物怕的是氧氣、細菌還是光？再選保存法。',
    tipEn: '💡 Think first: does this food fear oxygen, bacteria or light? Then pick a keeping method.',
    init,
    controls(S) {
      const items = [];
      if (S.stage === 'guess') {
        items.push({ id: 'g_bad', cls: 'teal', zh: '🤔 我猜：會壞掉', en: '🤔 I guess: it spoils', on: () => { S.guess[S.task] = 'bad'; S.stage = 'choose'; } });
        items.push({ id: 'g_ok', zh: '🤔 我猜：不會壞', en: '🤔 I guess: it is fine', on: () => { S.guess[S.task] = 'ok'; S.stage = 'choose'; } });
      } else if (S.stage === 'choose' || S.stage === 'run') {
        items.push({ id: 'run', cls: 'green', zh: '⏩ 放 7 天', en: '⏩ Leave it 7 days', disabled: () => S.seq.busy || S.stage !== 'choose' || !S.method, on: () => runSim(S) });
      } else if (S.stage === 'done') {
        items.push({ id: 'again', cls: 'teal', zh: '🔁 重做這一題', en: '🔁 Redo this task', disabled: () => S.seq.busy, on: () => { resetAttempt(S); S.stage = 'choose'; } });
        items.push({ id: 'next', cls: 'green', zh: S.task < 3 ? '➡ 下一題' : '🏁 看總評', en: S.task < 3 ? '➡ Next task' : '🏁 Final review', disabled: () => S.seq.busy || !S.solved[S.task], on: () => nextTask(S) });
      }
      items.push({ id: 'reset', cls: 'coral', zh: '🔄 重新開始', en: '🔄 Start over', on: () => S.reset() });
      const rows = [{ kind: 'buttons', items }];
      if (S.stage !== 'final') {
        rows.push({
          kind: 'buttons',
          items: METHODS.map(m => ({
            id: 'm_' + m.id, zh: m.zh, en: m.en,
            active: () => S.method === m.id,
            disabled: () => S.stage === 'guess' || S.stage === 'run' || S.seq.busy,
            on: () => pick(S, m.id)
          }))
        });
      }
      return rows;
    },
    step(S, dt) {
      S.tt += dt;
      S.seq.step(dt);
      return true;
    },
    result,
    draw(c, S) {
      O4.backdrop(c, { bench: B });
      const t = S.tt;
      if (S.stage === 'final') { drawFinal(c, S, t); return; }
      const M = model(S);
      drawRight(c, S, M, t);
      drawLeft(c, S, M, t);
    },
    snapshot(S) {
      const F = FOODS[S.task], k = S.method ? VERD[F.id][S.method] : '';
      return {
        stage: S.stage, task: S.task, food: F.id, method: S.method, kind: k, tr: +S.tr.toFixed(3), day: +S.day.toFixed(2),
        guess: S.guess.slice(), solved: S.solved.slice(), first: S.first.slice(), tries: S.hist.map(h => h.length), busy: S.seq.busy
      };
    }
  });
  /* 重新開始：保留同一個狀態物件 */
  const S0 = lab.S;
  S0.reset = () => {
    const n = init();
    Object.keys(n).forEach(k => { S0[k] = n[k]; });
    lab.request();
  };
})();
