/* ht3d_core_1122_v1.js — 3D 醫學版血液循環的可重用核心（ES module）
 * 場景／材質／鏡頭／血流粒子／標籤／放大窗／播放器。場景資料（器官、步驟）放在 ht3d_scene_*.js。
 *
 * 設計重點
 *  - 一個場景＝一個 glb（每個結構一個 node，名稱＝si_parts 的 id）＋ 中心線 json（si_centerlines_v1.json）。
 *  - 畫面任何時刻都由 stateAt(step, 秒) 決定（純函式）：鏡頭、透明度、流動區段、標籤、追蹤血球、放大窗。
 *    有聲講解可以 go(step, ms) 直接跳到某步某秒。
 *  - 只有一條 requestAnimationFrame；暫停或播完就停（OrbitControls 轉動時才補畫一張）；document.hidden 時停。
 *  - 每幀不配置記憶體：粒子矩陣、顏色都直接寫進預先配置好的 typed array。
 *  - 顏色：動脈鮮紅、靜脈暗紅；不畫藍色血液。背景用黑板色 #11261f（不用純黑）。
 */
import * as THREE from 'three';
import { GLTFLoader } from '../../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../../vendor/three/examples/jsm/libs/meshopt_decoder.module.js';
import { OrbitControls } from '../../vendor/three/examples/jsm/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from '../../vendor/three/examples/jsm/renderers/CSS2DRenderer.js';
import { RoomEnvironment } from '../../vendor/three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from '../../vendor/three/examples/jsm/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const frac = (x) => x - Math.floor(x);
/* 血管含氧量（0＝靜脈血色、1＝動脈血色）：'rich'／'poor'／數字／[起,終]（沿血管由起到終漸變）／'poor>rich'（肺泡微血管：暗紅→鮮紅）／未寫或 'rich>poor'＝微血管（鮮紅→暗紅）。 */
const o2Of = (m, u) => { const v = m.o2; if (v === 'rich') return 1; if (v === 'poor') return 0; if (v === 'poor>rich') return smooth(u * 1.1); if (typeof v === 'number') return v; if (Array.isArray(v)) return v[0] + (v[1] - v[0]) * smooth(u * 1.1); return 1 - smooth(u * 1.1); };
const RICH = new THREE.Color('#e3312c'), POOR = new THREE.Color('#8a1a24');   // 鮮紅／暗紅（缺氧血是暗紅色，不偏紫、不用藍色；老師 2026-11-23 指定全站統一）
export const GAP = 1.5;   // 老師講解：步驟之間停頓秒數（與 human_transport_teach_0118_v1.js 相同）

/* 心動週期脈動：f(τ)=max(0,sin(2πτ/T))²，F(t)=∫f 的解析式（同一時刻永遠算出同一個位置，可重現） */
function pulseIntegral(t, T) {
  const n = Math.floor(t / T), tau = t - n * T;
  const part = tau < T / 2 ? tau / 2 - (T / (8 * Math.PI)) * Math.sin((4 * Math.PI * tau) / T) : T / 4;
  return n * (T / 4) + part;
}
function flowDistance(type, v, t, T) {
  if (type === 'pulse') return v * (0.45 * t + 1.4 * pulseIntegral(t, T));      // 動脈：快、脈動
  if (type === 'pulseSoft') return v * (0.75 * t + 0.5 * pulseIntegral(t, T));  // 小動脈：脈動變小
  return v * t;                                                                   // 微血管 slow／靜脈 steady：平穩
}
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }

/* ---------- 中心線：等距重取樣＋平行移動標架（T,N,B） ---------- */
class Path {
  constructor(id, pts, rad, step = 0.0006) {
    this.id = id;
    const n0 = pts.length, cum = new Float64Array(n0);
    for (let i = 1; i < n0; i++) cum[i] = cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
    const len = cum[n0 - 1] || 1e-6, N = Math.max(2, Math.round(len / step) + 1);
    this.len = len; this.n = N;
    const P = (this.P = new Float32Array(N * 3)), R = (this.R = new Float32Array(N));
    let j = 0;
    for (let i = 0; i < N; i++) {
      const d = (i / (N - 1)) * len;
      while (j < n0 - 2 && cum[j + 1] < d) j++;
      const f = cum[j + 1] > cum[j] ? (d - cum[j]) / (cum[j + 1] - cum[j]) : 0;
      for (let k = 0; k < 3; k++) P[i * 3 + k] = pts[j][k] + (pts[j + 1][k] - pts[j][k]) * f;
      R[i] = rad[j] + (rad[j + 1] - rad[j]) * f;
    }
    const T = (this.T = new Float32Array(N * 3)), Nn = (this.N = new Float32Array(N * 3)), B = (this.B = new Float32Array(N * 3));
    const t = new THREE.Vector3(), nrm = new THREE.Vector3(), b = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      const a = Math.max(0, i - 1), c = Math.min(N - 1, i + 1);
      t.set(P[c * 3] - P[a * 3], P[c * 3 + 1] - P[a * 3 + 1], P[c * 3 + 2] - P[a * 3 + 2]).normalize();
      if (i === 0) { nrm.set(0, 1, 0); if (Math.abs(t.y) > 0.9) nrm.set(1, 0, 0); }
      nrm.addScaledVector(t, -nrm.dot(t)).normalize();
      b.crossVectors(t, nrm);
      T.set([t.x, t.y, t.z], i * 3); Nn.set([nrm.x, nrm.y, nrm.z], i * 3); B.set([b.x, b.y, b.z], i * 3);
    }
    let rs = 0; for (let i = 0; i < N; i++) rs += R[i]; this.rMean = rs / N;
  }
  point(u, out) { const f = clamp01(u) * (this.n - 1), i = Math.min(this.n - 2, Math.floor(f)), g = f - i, P = this.P; return out.set(P[i * 3] + (P[i * 3 + 3] - P[i * 3]) * g, P[i * 3 + 1] + (P[i * 3 + 4] - P[i * 3 + 1]) * g, P[i * 3 + 2] + (P[i * 3 + 5] - P[i * 3 + 2]) * g); }
  index(u) { return Math.min(this.n - 1, Math.round(clamp01(u) * (this.n - 1))); }
}

/* ---------- 紅血球：雙凹圓盤（Evans–Fung 外形，直徑 1） ---------- */
function rbcGeometry(seg) {
  const pts = [], R = 0.5, n = 9;
  const z = (r) => { const x = r / R, s = Math.sqrt(Math.max(0, 1 - x * x)); return 0.5 * s * (0.207 + 2.003 * x * x - 1.123 * x ** 4) * 0.5; };
  for (let i = 0; i <= n; i++) { const r = (i / n) * R * 0.999; pts.push(new THREE.Vector2(r, z(r) + 0.004)); }
  for (let i = n; i >= 0; i--) { const r = (i / n) * R * 0.999; pts.push(new THREE.Vector2(r, -z(r) - 0.004)); }
  const g = new THREE.LatheGeometry(pts, seg); g.computeVertexNormals(); return g;
}

/* ---------- 變半徑單層管：沿 Path 的標架與半徑（p.R）畫一根管（管壁＝血流範圍，不另外套外殼） ---------- */
function varTube(p, u0, u1, radial, stepM) {
  const i0 = p.index(u0), i1 = Math.max(i0 + 1, p.index(u1));
  const stride = Math.max(1, Math.round(stepM / (p.len / (p.n - 1))));
  const idx = []; for (let i = i0; i < i1; i += stride) idx.push(i); idx.push(i1);
  const rings = idx.length, pos = new Float32Array(rings * radial * 3), nor = new Float32Array(rings * radial * 3), uv = new Float32Array(rings * radial * 2), ind = [];
  for (let r = 0; r < rings; r++) {
    const i = idx[r], k = i * 3, R = p.R[i];
    for (let a = 0; a < radial; a++) {
      const ang = (a / radial) * TAU, c = Math.cos(ang), s = Math.sin(ang), o = (r * radial + a) * 3;
      const dx = p.N[k] * c + p.B[k] * s, dy = p.N[k + 1] * c + p.B[k + 1] * s, dz = p.N[k + 2] * c + p.B[k + 2] * s;
      pos[o] = p.P[k] + dx * R; pos[o + 1] = p.P[k + 1] + dy * R; pos[o + 2] = p.P[k + 2] + dz * R;
      nor[o] = dx; nor[o + 1] = dy; nor[o + 2] = dz;
      uv[(r * radial + a) * 2] = a / radial; uv[(r * radial + a) * 2 + 1] = r / (rings - 1);
    }
  }
  for (let r = 0; r < rings - 1; r++) for (let a = 0; a < radial; a++) {
    const a1 = (a + 1) % radial, A = r * radial + a, B = (r + 1) * radial + a, C = (r + 1) * radial + a1, D = r * radial + a1;
    ind.push(A, D, B, B, D, C);   // (N,B,T) 為右手系：這個順序讓正面朝外
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(ind); return g;
}

/* ---------- 變半徑圓頭管：同 varTube，但兩端封成半球（圓頭），半徑沿中心線漸變（由粗變細） ----------
 * 程式生成的小血管用：每一段是「兩頭圓」的管，接點處的圓頭包在對方管裡面（半徑比對方小），
 * 看起來是順順地接起來，不會再有「平口水管插進套管」的斷面。 colorAt(u) 回傳頂點色。
 * capS／capE=false：該端不封圓頭（管口埋在大血管壁裡，例如腎動脈起於主動脈、腎靜脈止於下腔靜脈）。 */
const CAP_FULL = [20, 45, 68, 86].map((d) => d * Math.PI / 180), CAP_LITE = [50, 82].map((d) => d * Math.PI / 180);   // 半球的緯度環；lite（手機／iPad）只用 2 環，接點封口多了也不增加太多三角形
function varTubeCapped(p, radial, stepM, colorAt, u0 = 0, u1 = 1, capS = true, capE = true, CAP = CAP_FULL) {
  const i0 = p.index(u0), i1 = Math.max(i0 + 1, p.index(u1));   // u0／u1：只畫這一段（例如從大血管壁外才開始畫）
  const stride = Math.max(1, Math.round(stepM / (p.len / (p.n - 1))));
  const idx = []; for (let i = i0; i < i1; i += stride) idx.push(i); idx.push(i1);
  const rings = [];   // {i（中心線點）, off（沿切線位移＝R·sinθ）, k（半徑縮放＝cosθ）, th, u, end（-1 起端／+1 末端／0）}
  if (capS) for (let q = CAP.length - 1; q >= 0; q--) rings.push({ i: i0, off: -Math.sin(CAP[q]), k: Math.cos(CAP[q]), th: CAP[q], u: i0 / (p.n - 1), end: -1 });
  for (const i of idx) rings.push({ i, off: 0, k: 1, th: 0, u: i / (p.n - 1), end: 0 });
  if (capE) for (let q = 0; q < CAP.length; q++) rings.push({ i: i1, off: Math.sin(CAP[q]), k: Math.cos(CAP[q]), th: CAP[q], u: i1 / (p.n - 1), end: 1 });
  const nR = rings.length, pos = new Float32Array(nR * radial * 3), nor = new Float32Array(nR * radial * 3), col = new Float32Array(nR * radial * 3), ind = [];
  for (let r = 0; r < nR; r++) {
    const g = rings[r], k = g.i * 3, R = p.R[g.i], c3 = colorAt(g.u);
    const cx = p.P[k] + p.T[k] * g.off * R, cy = p.P[k + 1] + p.T[k + 1] * g.off * R, cz = p.P[k + 2] + p.T[k + 2] * g.off * R;
    const ts = g.end === 0 ? 0 : Math.sin(g.th) * g.end;   // 圓頭的法線朝切線方向傾斜
    for (let a = 0; a < radial; a++) {
      const ang = (a / radial) * TAU, c = Math.cos(ang), sn = Math.sin(ang), o = (r * radial + a) * 3;
      const dx = p.N[k] * c + p.B[k] * sn, dy = p.N[k + 1] * c + p.B[k + 1] * sn, dz = p.N[k + 2] * c + p.B[k + 2] * sn, rr = R * g.k;
      pos[o] = cx + dx * rr; pos[o + 1] = cy + dy * rr; pos[o + 2] = cz + dz * rr;
      const ck = g.end === 0 ? 1 : Math.cos(g.th);
      nor[o] = dx * ck + p.T[k] * ts; nor[o + 1] = dy * ck + p.T[k + 1] * ts; nor[o + 2] = dz * ck + p.T[k + 2] * ts;
      col[o] = c3.r; col[o + 1] = c3.g; col[o + 2] = c3.b;
    }
  }
  for (let r = 0; r < nR - 1; r++) for (let a = 0; a < radial; a++) {
    const a1 = (a + 1) % radial, A = r * radial + a, B = (r + 1) * radial + a, C = (r + 1) * radial + a1, D = r * radial + a1;
    ind.push(A, D, B, B, D, C);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(ind); return g;
}

/* ---------- 材質：MeshPhysical＋邊緣微光（fresnel）＝醫學圖譜的次表面感 ---------- */
function rimMaterial(opts) {
  const m = new THREE.MeshPhysicalMaterial({
    color: opts.color, roughness: opts.rough ?? 0.5, metalness: 0, clearcoat: opts.clearcoat ?? 0.15, clearcoatRoughness: 0.45,
    sheen: opts.sheen ? 0.6 : 0, sheenColor: new THREE.Color(opts.sheen || '#ffffff'), sheenRoughness: 0.55,
    envMapIntensity: opts.env ?? 0.55, vertexColors: !!opts.vertexColors, side: THREE.FrontSide
  });
  const rim = new THREE.Color(opts.rim || opts.sheen || '#ffd8c8');
  m.userData.rim = { value: rim.multiplyScalar(opts.rimStrength ?? 0.32) };
  m.userData.vcGlow = { value: 0 };   // 頂點色血管的「同色自發光」強度（SCENE.vesselGlow:'bright' 才會用到；0＝不加）：發光顏色＝頂點色本身，不會往白、粉紅偏
  m.onBeforeCompile = (sh) => {
    sh.uniforms.rimColor = m.userData.rim; sh.uniforms.vcGlow = m.userData.vcGlow;
    sh.fragmentShader = 'uniform vec3 rimColor;\nuniform float vcGlow;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n  { float rimF = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 2.6); totalEmissiveRadiance += rimColor * rimF; }\n#ifdef USE_COLOR\n  totalEmissiveRadiance += vColor.rgb * vcGlow;\n#endif');
  };
  m.customProgramCacheKey = () => 'ht3d-rim-v1';
  return m;
}

/* =====================================================================================
 * Viewer
 * ===================================================================================== */
export async function createViewer(o) {
  const SC = o.scene, host = o.host, lite = !!o.lite;
  const V = { lite, lang: o.lang || 'zh', stats: { rafCount: 0, frames: 0, frameMs: 0, fps: 0 }, disposed: false };
  const tr = (p) => (Array.isArray(p) ? p[V.lang === 'en' ? 1 : 0] : String(p ?? ''));

  /* --- DOM --- */
  const wrap = document.createElement('div'); wrap.className = 'ht3d-layers';
  host.append(wrap);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: !lite, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { wrap.remove(); throw new Error('webgl'); }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x11261f, 0);
  renderer.domElement.className = 'ht3d-gl';
  renderer.domElement.setAttribute('aria-label', o.ariaLabel || '3D');
  wrap.append(renderer.domElement);
  const css2d = new CSS2DRenderer(); css2d.domElement.className = 'ht3d-labels'; wrap.append(css2d.domElement);
  const ui = document.createElement('div'); ui.className = 'ht3d-ui'; wrap.append(ui);
  const chipL = document.createElement('div'), chipR = document.createElement('div');
  chipL.className = 'ht3d-chip ht3d-chip-l'; chipR.className = 'ht3d-chip ht3d-chip-r'; ui.append(chipL, chipR);
  const note = document.createElement('div'); note.className = 'ht3d-note'; ui.append(note);
  /* 放大窗（2D 畫布＋連線） */
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'ht3d-link');
  const link = document.createElementNS('http://www.w3.org/2000/svg', 'line'), ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  ring.setAttribute('r', '14'); svg.append(link, ring); ui.append(svg);
  const inset = document.createElement('div'); inset.className = 'ht3d-inset';
  const insetBox = document.createElement('div'); insetBox.className = 'ht3d-inset-box';
  const insetCanvas = document.createElement('canvas'); insetCanvas.width = 960; insetCanvas.height = 600; insetBox.append(insetCanvas);
  const insetTag = document.createElement('div'); insetTag.className = 'ht3d-inset-tag'; inset.append(insetTag, insetBox);
  ui.append(inset);
  const insetCtx = insetCanvas.getContext('2d');

  /* --- three 場景 --- */
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1.6, 0.004, 6);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04); scene.environment = envRT.texture;
  scene.add(new THREE.HemisphereLight(0xfff2e6, 0x1d3a30, 0.55));
  const key = new THREE.DirectionalLight(0xfff0e0, 2.1); key.position.set(-0.6, 1.0, 1.1); scene.add(key);   // 主光：左上前方
  const fill = new THREE.DirectionalLight(0xd8e8ff, 0.7); fill.position.set(0.9, 0.3, 0.6); scene.add(fill);  // 補光
  const back = new THREE.DirectionalLight(0xffe2d0, 1.0); back.position.set(0.1, 0.6, -1.2); scene.add(back); // 輪廓光
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = false; controls.rotateSpeed = 0.7; controls.zoomSpeed = 0.8; controls.minDistance = 0.025; controls.maxDistance = Math.max(1.8, Number(SC.maxDistance) || 0);   // SC.maxDistance（選用）：全身總覽要拉遠到 3 公尺以上
  controls.enablePan = true; controls.screenSpacePanning = true;

  /* --- 載入 --- */
  const progress = (f) => o.onProgress && o.onProgress(f);
  const get = (u) => fetch(u, { cache: 'force-cache' }).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const glbUrl = lite ? SC.glbLite : SC.glb;
  let gltf, parts, CL;
  try {
    [parts, CL, gltf] = await Promise.all([get(SC.parts), get(SC.centerlines), new Promise((res, rej) => loader.load(glbUrl, res, (e) => { if (e.total) progress(Math.min(0.95, e.loaded / e.total)); }, rej))]);
  } catch (e) { pmrem.dispose(); envRT.dispose(); renderer.dispose(); renderer.forceContextLoss(); wrap.remove(); throw e; }
  progress(1);
  const PARTS = new Map(parts.map((p) => [p.id, p]));
  const SAN = new Map(parts.map((p) => [THREE.PropertyBinding.sanitizeNodeName(p.id), p.id]));
  /* 額外模型（選用 SCENE.extras＝[{ glb, glbLite, parts }]）：和主模型同一座標系，疊進同一個場景。
   * 用途：「全身血管底圖」body_vessels_v1.glb（四肢、頭頸等約 590 條血管合併成 8 個 node，tools/anatomy/extract_body_vessels.mjs）。
   * 載入失敗就略過（背景血管而已，不影響場景本身）。 */
  for (const x of (SC.extras || [])) {
    try {
      const [xp, xg] = await Promise.all([get(x.parts), new Promise((res, rej) => loader.load(lite ? x.glbLite : x.glb, res, undefined, rej))]);
      for (const q of xp) { PARTS.set(q.id, q); SAN.set(THREE.PropertyBinding.sanitizeNodeName(q.id), q.id); }
      gltf.scene.add(xg.scene);
    } catch (e) { console.warn('ht3d extras skipped:', e && e.message); }
  }
  const GROUP_OF = new Map();
  for (const [g, ids] of Object.entries(SC.groups)) for (const id of ids) if (!GROUP_OF.has(id)) GROUP_OF.set(id, g);
  const ROUTE = new Set(SC.routeVessels);

  /* 結構 */
  const structures = new Map();   // id → {id, meshes, mat, kind, group, op}
  const root = gltf.scene; scene.add(root);
  const REPL = new Set(Object.keys(SC.replaceMesh || {})), dropMeshes = [];   // replaceMesh：這些群組不畫資料集的網格外殼，改畫單層管（見下）
  root.traverse((ob) => {
    if (!ob.isMesh) return;
    // GLTFLoader 會把 node 名稱的「.」去掉（PropertyBinding.sanitizeNodeName），用對照表找回 si_parts 的 id
    const id = SAN.get(ob.name) || (ob.parent && SAN.get(ob.parent.name)) || ob.name;
    if (REPL.has(GROUP_OF.get(id))) { dropMeshes.push(ob); return; }
    let s = structures.get(id);
    if (!s) {
      const p = PARTS.get(id) || {}; const kind = p.kind || 'organ';
      const group = GROUP_OF.get(id) || (kind === 'artery' ? 'otherArteries' : kind === 'vein' ? 'otherVeins' : 'otherOrgans');
      const M = SC.material;
      const spec = M[id] || M[group] || (kind === 'artery' ? M.artery : kind === 'vein' ? M.vein : { color: '#b9877a', rough: 0.6 });
      const vessel = kind === 'artery' || kind === 'vein';
      const mat = rimMaterial(vessel ? { ...(kind === 'artery' ? M.artery : M.vein), clearcoat: 0.6, env: 0.6, rimStrength: 0.35 } : { ...spec, rimStrength: group === 'torso' ? 0.5 : 0.22 });
      if (group === 'torso') { mat.side = THREE.DoubleSide; }
      s = { id, meshes: [], mat, kind, group, op: -1, route: ROUTE.has(id) };
      structures.set(id, s);
    }
    if (ob.material && ob.material.dispose) ob.material.dispose();
    ob.material = s.mat; s.meshes.push(ob);
  });
  for (const ob of dropMeshes) { ob.removeFromParent(); ob.geometry.dispose(); if (ob.material && ob.material.dispose) ob.material.dispose(); }
  /* 中心線 → Path */
  const paths = new Map();
  for (const [id, sg] of Object.entries(CL.segments)) paths.set(id, Object.assign(new Path(id, sg.points, sg.radius, sg.step || 0.0006), { meta: sg }));   // sg.step（選用）：很細、轉彎很急的生成管（例：腦的微血管）用較密的取樣，沒寫＝0.6 mm 不變
  /* 區段清單可用「前綴*」一次指定一整批（例：'pt*' ＝ 所有 id 以 pt 開頭的區段），給有大量程式生成分支的場景用 */
  const expandIds = (list) => list.flatMap((id) => (id.endsWith('*') ? [...paths.keys()].filter((k) => k.startsWith(id.slice(0, -1))) : [id]));
  const stepFlows = SC.steps.map((st) => expandIds(st.flows));

  /* 程式生成的示意管（依群組合併，節省 draw call） */
  const tubeBuckets = {};
  const tmpC = new THREE.Color();
  for (const [id, sg] of Object.entries(CL.segments)) {
    const g = SC.tubeGroup(id); if (!g) continue;
    if (SC.smoothTubes) {   // 選用：變半徑（由粗變細）＋圓頭封口的管；沒開的場景走下面原本的等半徑管
      const cp = paths.get(id);
      const gr = (SC.genTubeRange && sg.tubeRange) || [0, 1];   // 選用（SCENE.genTubeRange）：生成管也照 tubeRange 只畫一段（側支從母管中心線分出時，從母管壁才開始畫）；沒開的場景不變
      (tubeBuckets[g] = tubeBuckets[g] || []).push(varTubeCapped(cp, lite ? 6 : 10, 0.0007, (u) => {
        const o2 = sg.o2 === 'rich' ? 1 : sg.o2 === 'poor' ? 0 : sg.o2 === 'poor>rich' ? smooth(u * 1.1) : 1 - smooth(u * 1.1);
        return tmpC.copy(POOR).lerp(RICH, o2).multiplyScalar(0.72);
      }, gr[0], gr[1], sg.capStart !== false, sg.capEnd !== false, lite ? CAP_LITE : CAP_FULL));
      continue;
    }
    const curve = new THREE.CatmullRomCurve3(sg.points.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal');
    const len = paths.get(id).len, r = paths.get(id).rMean;
    const geo = new THREE.TubeGeometry(curve, Math.max(8, Math.round(len / 0.0008)), r, lite ? 6 : 8, false);
    const n = geo.attributes.position.count, cols = new Float32Array(n * 3), rs = (lite ? 6 : 8) + 1;
    for (let i = 0; i < n; i++) {
      const u = Math.floor(i / rs) / Math.max(1, Math.floor(n / rs) - 1);
      const o2 = o2Of(sg, u);
      tmpC.copy(POOR).lerp(RICH, o2).multiplyScalar(0.72); cols.set([tmpC.r, tmpC.g, tmpC.b], i * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    (tubeBuckets[g] = tubeBuckets[g] || []).push(geo);
  }
  const bridgePath = SC.bridge && paths.get(SC.bridge.seg);
  if (bridgePath) {
    const pts = CL.segments[SC.bridge.seg].points.filter((p) => p[1] >= SC.bridge.fromY);
    if (pts.length > 2) {
      const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), 24, SC.bridge.radius, lite ? 8 : 12, false);
      const cols = new Float32Array(geo.attributes.position.count * 3); tmpC.set(SC.material.vein.color);
      for (let i = 0; i < cols.length; i += 3) cols.set([tmpC.r, tmpC.g, tmpC.b], i);
      geo.setAttribute('color', new THREE.BufferAttribute(cols, 3)); tubeBuckets.genBridge = [geo];
    }
  }
  for (const [g, geos] of Object.entries(tubeBuckets)) {
    const geo = mergeGeometries(geos, false); geos.forEach((x) => x.dispose());
    const mat = rimMaterial({ color: '#ffffff', rough: 0.36, clearcoat: 0.5, env: 0.6, vertexColors: true, rim: '#ffb0a0', rimStrength: 0.25 });
    const mesh = new THREE.Mesh(geo, mat); mesh.name = '@' + g; scene.add(mesh);
    const sid = SC.groups[g][0];
    structures.set(sid, { id: sid, meshes: [mesh], mat, kind: 'generated', group: g, op: -1, route: true });
  }
  /* 囊（sacs）：中心線 json 可帶 sacs: { <群組>: [[x,y,z,半徑], …] }，畫成合併的半透明球（例：肺泡，示意）；群組要寫在場景的 groups，材質讀 SCENE.material[群組]。沒有 sacs 的場景不受影響。 */
  for (const [g, list] of Object.entries(CL.sacs || {})) {
    if (!SC.groups[g] || !list.length) continue;
    const geos = list.map(([x, y, z, r]) => { const sg = new THREE.SphereGeometry(r, lite ? 12 : 20, lite ? 8 : 14); sg.deleteAttribute('uv'); sg.translate(x, y, z); return sg; });
    const geo = mergeGeometries(geos, false); geos.forEach((x) => x.dispose());
    const mat = rimMaterial({ ...(SC.material[g] || { color: '#e9b8b0' }), rimStrength: 0.4 });
    const mesh = new THREE.Mesh(geo, mat); mesh.name = '@' + g; scene.add(mesh);
    const sid = SC.groups[g][0];
    structures.set(sid, { id: sid, meshes: [mesh], mat, kind: 'organ', group: g, op: -1, route: false });
  }
  /* 靜脈單層管：依中心線與其半徑（口徑依文獻，見 tools/anatomy/set_vein_calibers.py、sources.md）畫成一根管；
   * 資料集的網格外殼已在上面丟掉，所以畫面上的粗細＝血球流動的範圍，不會再有「外面套一層膜」。 */
  for (const [g, segIds] of Object.entries(SC.replaceMesh || {})) {
    const geos = [], rs = (SC.replaceStyle && SC.replaceStyle[g]) || {}, kind = rs.kind || 'vein';   // replaceStyle[g]＝{kind:'artery'|'vein', mat:材質鍵, radial:[完整,lite], step:環距(m)}；沒寫＝靜脈
    for (const sid of expandIds(segIds)) {
      const p = paths.get(sid); if (!p) continue;
      const rg = p.meta.tubeRange || [0, 1];
      // smoothTubes：兩端圓頭、半徑照中心線漸變（腎動脈→分支→小動脈；小靜脈→腎靜脈），接點不再有平口斷面
      const rad = lite ? (rs.radial ? rs.radial[1] : 10) : (rs.radial ? rs.radial[0] : 14), stp = rs.step || 0.0012;
      geos.push(SC.smoothTubes ? varTubeCapped(p, rad, stp, () => tmpC.set('#ffffff'), rg[0], rg[1], p.meta.capStart !== false, p.meta.capEnd !== false, lite ? CAP_LITE : CAP_FULL) : varTube(p, rg[0], rg[1], rad, stp));
    }
    if (!geos.length) continue;
    const geo = mergeGeometries(geos, false); geos.forEach((x) => x.dispose());
    const rk = (SC.replaceKind && SC.replaceKind[g]) || kind;   // 預設靜脈；動脈組可在場景寫 replaceKind: { 組名: 'artery' }，或 replaceStyle[組名].kind
    const mat = rimMaterial({ ...SC.material[rs.mat || rk], clearcoat: 0.6, env: 0.6, rimStrength: 0.35 });
    const mesh = new THREE.Mesh(geo, mat); mesh.name = '@' + g; scene.add(mesh);
    structures.set('@' + g, { id: '@' + g, meshes: [mesh], mat, kind: rk, group: g, op: -1, route: true });
  }

  /* 血流粒子（InstancedMesh：一個 draw call） */
  const budgetMax = o.budget || (lite ? 1000 : 2400);
  const rbcGeo = rbcGeometry(lite ? 8 : 12);
  const rbcMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.45, clearcoat: 0.2, sheen: 0.25, sheenColor: new THREE.Color('#ff7a68'), envMapIntensity: 0.45 });
  /* 血球亮度倍率：場景可設 SCENE.flowBright（預設 1＝不變；2＝亮度加倍）。乘在材質顏色上，再補一點自發光，暗處也看得到 */
  const FB = Math.min(4, Math.max(0.2, Number(SC.flowBright) || 1)), SMT = !!SC.smoothTubes;
  const CELL_MIN = Number(SC.cellMin) > 0 ? Number(SC.cellMin) : 0.00055;   // 選用（SCENE.cellMin）：血球最小直徑（公尺）；沒寫＝0.55 mm 不變。腦的微血管很細，血球要能更小才不會擠出管外
  /* 血球「同色發光」（SCENE.flowGlow，預設 0＝舊做法 flowBright）：不再用乘法把顏色拉到爆表（鮮紅 R 已到頂，乘上去只會 G／B 一起變高＝偏粉白），
   * 改成底色不變、再加上「血球自己那個紅」的自發光，所以更亮但仍是同一個紅（充氧鮮紅、缺氧暗紅各自維持色相）。 */
  const CG = Math.min(2, Math.max(0, Number(SC.flowGlow) || 0));
  if (CG > 0) {
    const cgU = { value: CG };
    rbcMat.color.setScalar(1);
    rbcMat.onBeforeCompile = (sh) => { sh.uniforms.cellGlow = cgU; sh.fragmentShader = 'uniform float cellGlow;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += vColor.rgb * cellGlow;'); };
    rbcMat.customProgramCacheKey = () => 'ht3d-rbc-glow-v1';
  } else { rbcMat.color.setScalar(FB); if (FB > 1) rbcMat.emissive.set('#ff5a48').multiplyScalar(0.1 * (FB - 1)); }
  const cells = new THREE.InstancedMesh(rbcGeo, rbcMat, budgetMax);
  cells.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  cells.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(budgetMax * 3), 3); cells.instanceColor.setUsage(THREE.DynamicDrawUsage);
  cells.frustumCulled = false; cells.count = 0; scene.add(cells);
  const pSeg = new Int16Array(budgetMax), pU0 = new Float32Array(budgetMax), pRad = new Float32Array(budgetMax), pAng = new Float32Array(budgetMax),
    pTum = new Float32Array(budgetMax), pRate = new Float32Array(budgetMax), pScale = new Float32Array(budgetMax);
  let flowList = [], flowKeySig = '', budget = budgetMax;
  const flowInfo = [];   // per active seg: {path, F, len, size, o2, fadeIn}

  /* 追蹤的那一顆紅血球＋黃圈 */
  const tracerMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.4, sheen: 0.6, sheenColor: new THREE.Color('#ffd0c0'), emissive: new THREE.Color('#5a120f'), envMapIntensity: 0.6 });
  const tracer = new THREE.Mesh(rbcGeo, tracerMat); tracer.visible = false; scene.add(tracer);
  const ringMesh = new THREE.Mesh(new THREE.RingGeometry(0.78, 1, 48), new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.95, depthTest: false, side: THREE.DoubleSide }));
  ringMesh.renderOrder = 10; ringMesh.visible = false; scene.add(ringMesh);
  const tracerPaths = SC.steps.map((st) => {
    if (!st.tracer) return null;
    // 接續的區段從「最靠近上一段終點」的位置開始（例如小靜脈接進腸繫膜上靜脈的匯入點）
    const list = st.tracer.path.map((id) => paths.get(id)).filter(Boolean), u0 = [0], cum = [0], end = new THREE.Vector3(), q = new THREE.Vector3();
    for (let i = 1; i < list.length; i++) {
      list[i - 1].point(1, end); let best = 0, bd = 1e9;
      for (let k = 0; k < list[i].n; k += 2) { const d = list[i].point(k / (list[i].n - 1), q).distanceToSquared(end); if (d < bd) { bd = d; best = k / (list[i].n - 1); } }
      u0.push(best);
    }
    list.forEach((p, i) => cum.push(cum[cum.length - 1] + p.len * (1 - u0[i]))); return { list, u0, cum, total: cum[cum.length - 1] };
  });

  /* 標籤（CSS2D） */
  const labels = new Map();
  const tmpV = new THREE.Vector3();
  function anchorOf(at) {
    if (at.pos) return new THREE.Vector3().fromArray(at.pos);
    if (at.seg) { const p = paths.get(at.seg); if (p) return p.point(at.u ?? 0.5, new THREE.Vector3()); }
    if (at.part) { const c = PARTS.get(at.part)?.centroid || [0, 0, 0]; return new THREE.Vector3(c[0] + (at.dx || 0), c[1] + (at.dy || 0), c[2] + (at.dz || 0)); }
    return new THREE.Vector3();
  }
  for (const [lid, L] of Object.entries(SC.labels)) {
    if (!SC.labelAllow.includes(L.key)) continue;    // 名稱定案表外的一律不標
    const el = document.createElement('div'); el.className = 'ht3d-label side-' + L.side;
    el.innerHTML = '<span class="dot"></span><span class="lead"></span><span class="txt"><b></b><small></small></span>';
    const obj = new CSS2DObject(el);
    obj.center.set(L.side === 'r' ? 0 : L.side === 'l' ? 1 : 0.5, L.side === 'u' ? 1 : L.side === 'd' ? 0 : 0.5);
    obj.position.copy(anchorOf(L.at)); obj.visible = false; scene.add(obj);
    labels.set(lid, { obj, el, key: L.key, alpha: -1, side0: L.side });
  }
  function labelText() {
    for (const L of labels.values()) {
      const n = SC.names[L.key] || { zh: L.key, en: L.key };
      L.el.querySelector('b').textContent = V.lang === 'en' ? n.en : n.zh;
      L.el.querySelector('small').textContent = V.lang === 'en' ? '' : n.note || '';
    }
    // 手機窄螢幕只留一行（完整授權與出處在頁面下方的來源區塊，全寬版仍顯示完整說明）
    note.innerHTML = '<span class="n-full"></span><span class="n-short"></span>';
    note.firstChild.textContent = tr(SC.note) + '　' + tr(SC.credit);
    note.lastChild.textContent = V.lang === 'en' ? 'Schematic · credits below' : '示意圖｜授權與出處見下方';
    chipSig = '';
  }

  /* --- 每步狀態（純函式） --- */
  const styleCache = SC.steps.map((st) => ({ ...SC.baseStyle, ...(st.style || {}) }));
  const NEAR = 0.004;   // 預設近裁切面；關鍵格可指定較大的 near，把鏡頭前擋住的腸管切掉（剖面視角）
  function camAt(st, t) {
    const K = st.camera; if (t <= K[0].t) return [K[0].pos, K[0].target, K[0].near || NEAR];
    for (let i = 0; i < K.length - 1; i++) {
      if (t <= K[i + 1].t) { const s = smooth((t - K[i].t) / (K[i + 1].t - K[i].t)); return [lerp3(K[i].pos, K[i + 1].pos, s), lerp3(K[i].target, K[i + 1].target, s), (K[i].near || NEAR) + ((K[i + 1].near || NEAR) - (K[i].near || NEAR)) * s]; }
    }
    const k = K[K.length - 1]; return [k.pos, k.target, k.near || NEAR];
  }
  function lerp3(a, b, s) { return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s]; }
  function stateAt(k, tau) {
    const st = SC.steps[k], t = Math.min(tau, st.dur);
    const [pos, target, near] = camAt(st, t);
    const prev = styleCache[k > 0 ? k - 1 : 0], cur = styleCache[k], b = k > 0 ? smooth(t / 1.0) : 1, style = {};
    for (const key of new Set([...Object.keys(prev), ...Object.keys(cur)])) {
      const z = /^(deep|glow|lit)\./.test(key) ? 0 : undefined;   // 加深／發亮沒寫＝0，才會從 0 平滑過渡
      const a = prev[key] ?? SC.baseStyle[key] ?? z ?? cur[key], c = cur[key] ?? SC.baseStyle[key] ?? z ?? a; style[key] = a + (c - a) * b;
    }
    const prevFlows = new Set(k > 0 ? stepFlows[k - 1] : []);
    const flows = stepFlows[k].map((id) => ({ id, alpha: prevFlows.has(id) ? 1 : smooth(t / 0.8) }));
    const lab = (st.labels || []).map((L) => {
      const a = smooth((t - L.at[0]) / 0.4) * (L.at[1] >= st.dur ? 1 : 1 - smooth((t - (L.at[1] - 0.4)) / 0.4)); return { id: L.id, alpha: a };
    });
    let tracerU = null;
    if (st.tracer) { const T = st.tracer; tracerU = smooth((t - T.from) / (T.to - T.from)); }
    let win = null;
    if (st.window) {
      const W = st.window; let a = 1;
      if (W.open) a *= smooth((t - W.open[0]) / (W.open[1] - W.open[0]));
      if (W.close) a *= 1 - smooth((t - W.close[0]) / (W.close[1] - W.close[0]));
      win = { kind: W.kind, amount: a, t: Math.max(0, tau - (W.open ? W.open[0] : -8)), focus: W.focus, tag: W.tag };
    }
    return { scene: SC.id, step: k + 1, ms: Math.round(tau * 1000), t, camera: { pos, target, near }, style, flows, labels: lab, tracer: st.tracer ? { path: st.tracer.path, u: tracerU } : null, window: win, flowTime: tau + k * 41.3 };
  }

  /* --- 套用狀態 --- */
  let camFrom = null, userCam = false, lastStep = -1, chipSig = '';
  const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3();
  /* 加深（deep.<群組或id>：0～1）＝目標器官的顏色變深、變飽和；發亮（glow.<群組或id>：0～1）＝正在講解的血管加自發光與較強邊緣光。
   * 兩者都放在每一步的 style 裡，跟透明度一樣隨步驟平滑過渡；不改血管透明度，血球才不會被遮住。 */
  const DIM = Math.min(0.8, Math.max(0, SC.vesselDim == null ? 0.5 : Number(SC.vesselDim))), GLOWE = Math.min(1.5, Math.max(0, SC.vesselGlowE == null ? 0.55 : Number(SC.vesselGlowE)));   // 'bright' 模式：非目標變暗幅度、目標自發光強度
  const VF = SC.vesselFloor == null ? null : (typeof SC.vesselFloor === 'number' ? { all: SC.vesselFloor } : { all: 0, ...SC.vesselFloor });
  const hsl = { h: 0, s: 0, l: 0 }, VEIN_GLOW = new THREE.Color('#d23a66'), ART_GLOW = new THREE.Color('#ff3b2c');
  function tint(s, deep, glow, lit) {
    const m = s.mat; if (!m.userData.base) m.userData.base = { color: m.color.clone(), rim: m.userData.rim.value.clone() };
    const b = m.userData.base;
    if (SC.vesselGlow === 'bright' && (s.kind === 'artery' || s.kind === 'vein' || s.kind === 'generated')) {
      /* 亮度對比（場景寫 vesselGlow:'bright'；2026-11-23 老師：目標血管亮度加倍、沒講到的血管仍留在畫面上）：
       * 鮮紅的 R 通道已接近上限，用乘法加亮只會把 G／B 一起拉高變粉白，所以改成「沒講到的血管變暗（vesselDim）、講到的血管同色自發光」：
       * 目標／非目標的亮度比 ≥ 2 倍，色相不變，兩種血管色（鮮紅＝充氧、暗紅＝缺氧）永遠只有這兩種。 */
      const dim = DIM * (1 - glow), e = GLOWE * glow * (s.kind === 'vein' ? 1.15 : 1);
      m.color.copy(b.color).multiplyScalar(1 - dim);
      if (m.vertexColors) { m.emissive.setScalar(0); m.userData.vcGlow.value = e; } else { m.emissive.copy(b.color).multiplyScalar(e); m.emissiveIntensity = 1; }
      m.userData.rim.value.copy(b.rim).multiplyScalar((1 - 0.6 * dim) * (1 + 0.8 * glow));
    } else if (SC.vesselGlow === 'hue' && (s.kind === 'artery' || s.kind === 'vein' || s.kind === 'generated')) {
      /* 同色加亮（場景寫 vesselGlow:'hue' 才啟用；肝臟場景，2026-11-23 老師：充氧／缺氧各一種血管色，目標血管只加亮度）：
       * 不往白色／粉紅偏，只把材質原本那個紅變亮（本體色、自發光、邊緣光都用同一個色相），所以動脈、靜脈、肝竇看起來永遠是兩種顏色 */
      const kv = s.kind === 'vein' ? 0.7 : 1;   // 缺氧血管本來就暗，加亮幅度小一點，才不會亮到和充氧血管（鮮紅）分不清
      m.color.copy(b.color).multiplyScalar(1 + 1.0 * kv * glow);
      m.emissive.copy(b.color).multiplyScalar(0.9 * kv * kv * glow); m.emissiveIntensity = 1;
      m.userData.rim.value.copy(b.rim).multiplyScalar(1 + 0.8 * kv * glow);
    } else if (s.kind === 'artery' || s.kind === 'vein' || s.kind === 'generated') {
      m.emissive.copy(s.kind === 'vein' || /Ven|Bridge/.test(s.group) ? VEIN_GLOW : ART_GLOW); m.emissiveIntensity = 0.6 * glow;
      m.userData.rim.value.copy(b.rim).multiplyScalar(1 + 2.6 * glow);
      if (!m.vertexColors) m.color.copy(b.color).lerp(tmpWhite, 0.14 * glow);
    } else if (s.group !== 'torso') {
      b.color.getHSL(hsl); m.color.setHSL(hsl.h, Math.min(1, hsl.s + 0.28 * deep), hsl.l * (1 - 0.34 * deep));
      /* 亮（lit.<群組或id>：0～1）＝目標器官亮度最多加倍：顏色 ×(1+lit)，再補自發光，透明的器官也不會灰暗；沒寫＝0＝不變 */
      if (lit > 0) { m.color.multiplyScalar(1 + lit); m.emissive.copy(b.color).multiplyScalar(0.5 * lit); m.emissiveIntensity = 1; }
      else m.emissive.setScalar(0);
      /* 目標器官的外框（邊緣光）一起加亮：lit=1 時約 ×6.5，輪廓一眼就看得到（2026-11-23 老師要求） */
      m.userData.rim.value.copy(b.rim).multiplyScalar(1 + 5.5 * lit);
    }
  }
  const tmpWhite = new THREE.Color(1, 1, 1);
  function applyStyles(style) {
    for (const s of structures.values()) {
      let op = style[s.id] ?? style[s.group];
      if (op === undefined) op = s.group === 'otherOrgans' ? 0.2 : 0.3;
      /* 血管底線（場景寫 vesselFloor 才啟用；2026-11-23 老師：沒用到的血管不要消失或被截掉，學生會問「怎麼不見了」）：
       * 任何一步裡，所有血管的透明度都不低於底線，沒講到的血管淡淡地留在畫面上，講到的那一組再由 style 拉高。
       * 寫法：vesselFloor: 0.3（全部），或 { all: 0.3, 群組名: 0 }（某群組例外，例如放大的微血管床維持原本只在自己那一步才出現）。底線一律 < 0.6，血球才不會被遮住。 */
      if (VF && (s.kind === 'artery' || s.kind === 'vein' || s.kind === 'generated')) { const f = VF[s.group] ?? VF.all; if (f > op) op = f; }
      op = Math.round(op * 100) / 100;
      const deep = Math.round((style['deep.' + s.id] ?? style['deep.' + s.group] ?? 0) * 50) / 50, glow = Math.round((style['glow.' + s.id] ?? style['glow.' + s.group] ?? 0) * 50) / 50;
      const lit = Math.round((style['lit.' + s.id] ?? style['lit.' + s.group] ?? 0) * 50) / 50;
      if (deep !== s.deep || glow !== s.glow || lit !== s.lit) { s.deep = deep; s.glow = glow; s.lit = lit; tint(s, deep, glow, lit); }
      if (op === s.op) continue;
      s.op = op;
      const vis = op > 0.01, transparent = op < 0.985, depth = s.group === 'torso' ? false : op >= 0.6;
      for (const m of s.meshes) m.visible = vis;
      if (s.mat.transparent !== transparent || s.mat.depthWrite !== depth) { s.mat.transparent = transparent; s.mat.depthWrite = depth; s.mat.needsUpdate = true; }
      s.mat.opacity = op;
      for (const m of s.meshes) m.renderOrder = transparent ? (depth ? 1 : 2) : 0;
    }
  }
  function allocate(flows) {
    const sig = flows.map((f) => f.id).join(','); if (sig === flowKeySig) return; flowKeySig = sig;
    flowList = flows.map((f) => f.id).filter((id) => paths.has(id));
    flowInfo.length = 0;
    const want = flowList.map((id) => {
      const p = paths.get(id), F = SC.flow[SC.flowKey(id)] || { type: 'steady', v: 0.02, density: 300 };
      return F.singleFile ? Math.floor(p.len / F.spacing) : Math.round(p.len * F.density);
    });
    const total = want.reduce((a, b) => a + b, 0), scale = total > budget ? budget / total : 1;
    let n = 0;
    flowList.forEach((id, j) => {
      const p = paths.get(id), F = SC.flow[SC.flowKey(id)] || { type: 'steady', v: 0.02, density: 300 };
      const size = Math.min(0.0042, Math.max(CELL_MIN, p.rMean * 0.75));
      const m2 = p.meta.o2, o2 = typeof m2 === 'number' ? m2 : m2 === 'rich' ? 1 : m2 === 'poor' ? 0 : -1;   // -1＝沿管漸變（陣列 [起,終] 或微血管預設）
      flowInfo.push({ path: p, F, size, o2, grad: Array.isArray(m2) ? m2 : m2 === 'poor>rich' ? [0, 1] : null, alpha: 1 });
      const cnt = Math.max(F.singleFile ? 2 : 3, Math.floor(want[j] * scale)), rnd = mulberry32(hashStr(id));
      for (let i = 0; i < cnt && n < budget; i++, n++) {
        pSeg[n] = j; pU0[n] = F.singleFile ? i / cnt : (i + rnd() * 0.8) / cnt;
        const maxR = Math.max(0, (p.rMean - size * 0.55) / p.rMean) * 0.8;
        pRad[n] = F.singleFile ? 0 : Math.sqrt(rnd()) * maxR; pAng[n] = rnd() * TAU; pTum[n] = rnd() * TAU; pRate[n] = (rnd() - 0.5) * 2.4; pScale[n] = 0.85 + rnd() * 0.3;
        tmpC.copy(POOR).lerp(RICH, o2 < 0 ? 1 : o2); cells.instanceColor.setXYZ(n, tmpC.r, tmpC.g, tmpC.b);
      }
    });
    cells.count = n; cells.instanceColor.needsUpdate = true;
  }
  const M = cells.instanceMatrix.array;
  function updateCells(flows, ft) {
    for (let j = 0; j < flowInfo.length; j++) flowInfo[j].alpha = flows[j] ? flows[j].alpha : 1;
    const T = SC.heartPeriod, C = cells.instanceColor.array;
    for (let i = 0; i < cells.count; i++) {
      const fi = flowInfo[pSeg[i]], p = fi.path, F = fi.F;
      const u = frac(pU0[i] + flowDistance(F.type, F.v, ft, T) / p.len);
      const k = Math.min(p.n - 1, Math.round(u * (p.n - 1))), k3 = k * 3;
      const R = p.R[k] * pRad[i], ca = Math.cos(pAng[i]) * R, sa = Math.sin(pAng[i]) * R;
      const tx = p.T[k3], ty = p.T[k3 + 1], tz = p.T[k3 + 2], nx = p.N[k3], ny = p.N[k3 + 1], nz = p.N[k3 + 2], bx = p.B[k3], by = p.B[k3 + 1], bz = p.B[k3 + 2];
      const px = p.P[k3] + nx * ca + bx * sa, py = p.P[k3 + 1] + ny * ca + by * sa, pz = p.P[k3 + 2] + nz * ca + bz * sa;
      let fade = fi.alpha;
      if (F.fadeEnd) fade *= smooth((1 - u) / 0.1);
      if (F.fadeStart) fade *= smooth(u / 0.1);
      const s = fi.size * pScale[i] * fade * (SMT ? Math.min(1.2, p.R[k] / p.rMean) : 1);   // 管徑漸變時血球跟著變小，不會擠出細管
      let yx, yy, yz, xx, xy, xz;
      if (F.singleFile) { yx = tx; yy = ty; yz = tz; xx = nx; xy = ny; xz = nz; }        // 微血管：一顆接一顆，盤面朝前
      else { const a = pTum[i] + pRate[i] * ft, c = Math.cos(a), sn = Math.sin(a); yx = nx * c + bx * sn; yy = ny * c + by * sn; yz = nz * c + bz * sn; xx = tx; xy = ty; xz = tz; }
      const zx = xy * yz - xz * yy, zy = xz * yx - xx * yz, zz = xx * yy - xy * yx, o = i * 16;
      M[o] = xx * s; M[o + 1] = xy * s; M[o + 2] = xz * s; M[o + 3] = 0;
      M[o + 4] = yx * s; M[o + 5] = yy * s; M[o + 6] = yz * s; M[o + 7] = 0;
      M[o + 8] = zx * s; M[o + 9] = zy * s; M[o + 10] = zz * s; M[o + 11] = 0;
      M[o + 12] = px; M[o + 13] = py; M[o + 14] = pz; M[o + 15] = 1;
      if (fi.o2 < 0) { const g = fi.grad ? fi.grad[0] + (fi.grad[1] - fi.grad[0]) * smooth(u * 1.1) : 1 - smooth(u * 1.1), o3 = i * 3; C[o3] = POOR.r + (RICH.r - POOR.r) * g; C[o3 + 1] = POOR.g + (RICH.g - POOR.g) * g; C[o3 + 2] = POOR.b + (RICH.b - POOR.b) * g; }
    }
    cells.instanceMatrix.needsUpdate = true; cells.instanceColor.needsUpdate = true;
  }
  const tq = new THREE.Vector3(), tt = new THREE.Vector3(), tnn = new THREE.Vector3(), tb = new THREE.Vector3(), basisM = new THREE.Matrix4();
  function updateTracer(k, tr0) {
    const TP = tracerPaths[k];
    if (!TP || !tr0) { tracer.visible = ringMesh.visible = false; return; }
    const st = SC.steps[k].tracer; let d = tr0.u * TP.total;
    if (st.startU) d = Math.max(d, 0) * (1 - st.startU * TP.list[0].len / TP.total) + st.startU * TP.list[0].len;
    let i = 0; while (i < TP.list.length - 1 && d > TP.cum[i + 1]) i++;
    const p = TP.list[i], u = TP.u0[i] + (d - TP.cum[i]) / p.len, idx = p.index(u) * 3;
    p.point(u, tq); tt.fromArray(p.T, idx); tnn.fromArray(p.N, idx); tb.crossVectors(tt, tnn);
    const size = Math.min(0.0042, Math.max(CELL_MIN, p.rMean * 0.75)) * 1.5 * (SMT ? Math.min(1.2, p.R[idx / 3] / p.rMean) : 1);
    basisM.makeBasis(tt, tnn, tb); tracer.quaternion.setFromRotationMatrix(basisM); tracer.position.copy(tq); tracer.scale.setScalar(size);
    const o2 = o2Of(p.meta, u);
    tracerMat.color.copy(POOR).lerp(RICH, o2).multiplyScalar(FB);
    // SC.ringMinPx（選用）：黃圈在畫面上的最小半徑（CSS px）。總覽場景鏡頭離人體 1～2 公尺、血球在細管裡很小，黃圈會小到看不見；
    // 沒設＝原本的大小（其他場景畫面不變）
    let ringR = size * 1.5;
    if (SC.ringMinPx) { const ch = renderer.domElement.clientHeight || 600; ringR = Math.max(ringR, SC.ringMinPx * 2 * camera.position.distanceTo(tq) * Math.tan(camera.fov * Math.PI / 360) / ch); }
    ringMesh.position.copy(tq); ringMesh.quaternion.copy(camera.quaternion); ringMesh.scale.setScalar(ringR);
    tracer.visible = ringMesh.visible = true;
  }
  function updateLabels(lab) {
    const on = new Map(lab.map((l) => [l.id, l.alpha]));
    for (const [id, L] of labels) {
      const a = Math.round((on.get(id) || 0) * 20) / 20;
      if (a === L.alpha) continue; L.alpha = a;
      L.obj.visible = a > 0.02; L.el.style.opacity = String(a);
    }
  }
  // 窄舞台（手機直式）：左右標籤若會被舞台邊緣切掉，先翻到放得下的那一邊；兩邊都放不下就選空間大的一邊、讓文字換行
  function fitLabels(w, h) {
    let pending = false;
    for (const L of labels.values()) {
      if (!L.obj.visible || (L.side0 !== 'r' && L.side0 !== 'l')) continue;
      const txt = L.el.querySelector('.txt');
      if (L.nat == null || L.natLang !== V.lang) {   // 自然寬度（不換行）只量一次；語言切換才重量
        L.el.classList.remove('wrap'); L.nat = L.el.offsetWidth || null; L.natLang = V.lang;
      }
      const bw = L.nat; if (!bw) { pending = true; continue; }
      const x = toScreen(L.obj.position, w, h)[0];
      const roomR = w - 4 - x, roomL = x - 4;
      const fits = (side) => (side === 'r' ? roomR : roomL) >= bw;
      let side = L.side0; if (!fits(side) && fits(side === 'r' ? 'l' : 'r')) side = side === 'r' ? 'l' : 'r';
      const wrap = !fits(side);
      if (wrap) { const r = roomR >= roomL ? 'r' : 'l'; side = r; txt.style.maxWidth = Math.max(120, (r === 'r' ? roomR : roomL) - 46) + 'px'; }
      else txt.style.maxWidth = '';
      L.el.classList.toggle('wrap', wrap);
      if (!L.el.classList.contains('side-' + side)) {
        L.el.classList.remove('side-r', 'side-l'); L.el.classList.add('side-' + side);
        L.obj.center.x = side === 'r' ? 0 : 1;
      }
    }
    return pending;
  }
  const proj = new THREE.Vector3(), X5 = new THREE.Vector3(0.05, 0, 0);
  function toScreen(v, w, h) { proj.copy(v).project(camera); return [(proj.x * 0.5 + 0.5) * w, (-proj.y * 0.5 + 0.5) * h, proj.z]; }
  function updateChips(w, h) {
    // 往人體 +X（左側）挪一小段（相對於鏡頭距離，避免跑到鏡頭後面），看它在畫面上往哪邊
    X5.set(camera.position.distanceTo(controls.target) * 0.15, 0, 0);
    const a = toScreen(controls.target, w, h), b = toScreen(tmpV.copy(controls.target).add(X5), w, h);
    const dx = b[0] - a[0], sig = Math.abs(dx) < 12 ? 'none' : dx > 0 ? 'std' : 'flip';
    if (sig + V.lang === chipSig) return; chipSig = sig + V.lang;
    const R = V.lang === 'en' ? 'Body right' : '人體右', L = V.lang === 'en' ? 'Body left' : '人體左';
    chipL.style.display = chipR.style.display = sig === 'none' ? 'none' : '';
    chipL.textContent = '◀ ' + (sig === 'std' ? R : L); chipR.textContent = (sig === 'std' ? L : R) + ' ▶';
    chipL.title = chipR.title = V.lang === 'en' ? 'Viewer left = body right' : '觀眾左＝人體右';
  }
  let insetShown = -1;
  function updateInset(win, w, h) {
    const a = win ? win.amount : 0;
    note.style.opacity = a > 0.3 ? '0' : '';   // 放大窗蓋住左下說明時先淡出；授權與來源仍在頁面下方的來源區塊
    if (a <= 0.01) { if (insetShown !== 0) { inset.style.display = 'none'; svg.style.display = 'none'; insetShown = 0; } return; }
    insetShown = 1; inset.style.display = 'block'; svg.style.display = 'block';
    const f = win.focus.seg ? paths.get(win.focus.seg).point(win.focus.u ?? 0.5, tmpV) : anchorOf(win.focus);
    const [fx, fy] = toScreen(f, w, h);
    const portrait = h > w * 0.75;
    const bw = w * (portrait ? 0.9 : 0.84), bh = bw / 1.6, bx = w - bw - w * 0.012, by = h - bh - h * 0.02;
    inset.style.left = bx + 'px'; inset.style.top = by + 'px'; inset.style.width = bw + 'px'; inset.style.height = bh + 'px';
    inset.style.transformOrigin = (fx - bx) + 'px ' + (fy - by) + 'px';
    inset.style.transform = 'scale(' + (0.15 + 0.85 * a).toFixed(3) + ')'; inset.style.opacity = String(Math.min(1, a * 1.4));
    link.setAttribute('x1', fx); link.setAttribute('y1', fy); link.setAttribute('x2', bx); link.setAttribute('y2', by + bh * 0.5);
    ring.setAttribute('cx', fx); ring.setAttribute('cy', fy); svg.style.opacity = String(a);
    insetTag.textContent = win.tag ? (V.lang === 'en' ? win.tag[1] : win.tag[0]) : win.kind === 'liver' ? (V.lang === 'en' ? 'Enlarged: liver cells (schematic)' : '放大：肝細胞（示意）') : (V.lang === 'en' ? 'Enlarged: villus in the gut wall (schematic)' : '放大：腸壁裡的絨毛（示意）');
    if (o.drawInset) { insetCtx.setTransform(1, 0, 0, 1, 0, 0); o.drawInset(insetCtx, win.kind, win.t, V.lang); }
  }

  /* 心臟跳動：心臟四個腔（group 'heart'）隨心動週期收縮。收縮期＝每個週期的前半（與動脈血流脈動 pulseIntegral 同一個相位，所以血被擠出去的同時心臟縮一下）。
     場景可寫 SCENE.heartBeat = { amp: 0.06 }（線性縮小比例，教學用略放大）或 false 關掉；預設開。以心臟中心為軸縮放，不動頂點資料。 */
  const beatMeshes = [], beatPivot = new THREE.Vector3(), beatM = new THREE.Matrix4(), beatA = new THREE.Matrix4(), beatB = new THREE.Matrix4();
  let beatInit = false, beatAmp = SC.heartBeat === false ? 0 : (SC.heartBeat && SC.heartBeat.amp) || 0.06, beatLast = 1;
  function beatSetup() {
    beatInit = true;
    const box = new THREE.Box3(), b = new THREE.Box3();
    for (const s of structures.values()) if (s.group === 'heart' && s.kind === 'organ') for (const m of s.meshes) {
      m.updateWorldMatrix(true, false); b.setFromObject(m); box.union(b);
      beatMeshes.push({ m, base: m.matrix.clone(), auto: m.matrixAutoUpdate });
    }
    box.getCenter(beatPivot);
  }
  function updateBeat(ft) {
    if (!beatAmp || !SC.heartPeriod) return;
    if (!beatInit) beatSetup();
    if (!beatMeshes.length) return;
    const T = SC.heartPeriod, tau = ((ft % T) + T) % T, sn = tau < T / 2 ? Math.sin((2 * Math.PI * tau) / T) : 0;
    const k = 1 - beatAmp * sn * sn;
    if (Math.abs(k - beatLast) < 1e-5) return; beatLast = k;
    for (const e of beatMeshes) {
      const par = e.m.parent, pl = par ? par.worldToLocal(beatPivot.clone()) : beatPivot.clone();
      beatA.makeTranslation(pl.x, pl.y, pl.z); beatB.makeTranslation(-pl.x, -pl.y, -pl.z);
      beatM.makeScale(k, k, k);
      e.m.matrixAutoUpdate = false;
      e.m.matrix.copy(beatA).multiply(beatM).multiply(beatB).multiply(e.base);
      e.m.matrixWorldNeedsUpdate = true;
    }
  }
  let current = null;
  function apply(k, tau) {
    const S = stateAt(k, tau); current = S;
    if (k !== lastStep) {   // 新的一步：若學生剛轉過鏡頭，從目前鏡頭平滑接回關鍵格
      camFrom = userCam ? [camera.position.toArray(), controls.target.toArray()] : null; userCam = false; lastStep = k;
    }
    if (!userCam) {
      let p = S.camera.pos, t = S.camera.target;
      if (camFrom && S.t < 1.2) { const s = smooth(S.t / 1.2); p = lerp3(camFrom[0], p, s); t = lerp3(camFrom[1], t, s); }
      camera.position.fromArray(p); controls.target.fromArray(t); camera.lookAt(controls.target);
      const nr = camFrom && S.t < 1.2 ? NEAR : S.camera.near;
      if (Math.abs(camera.near - nr) > 1e-5) { camera.near = nr; camera.updateProjectionMatrix(); }
    } else if (camera.near !== NEAR) { camera.near = NEAR; camera.updateProjectionMatrix(); }
    applyStyles(S.style); allocate(S.flows); updateCells(S.flows, S.flowTime); updateBeat(S.flowTime); updateTracer(k, S.tracer); updateLabels(S.labels);
    return S;
  }
  let W = 0, H = 0;
  function render() {
    if (V.disposed) return;
    renderer.render(scene, camera); fitLabels(W, H); css2d.render(scene, camera);
    if (fitLabels(W, H)) css2d.render(scene, camera);   // 標籤剛顯示、還沒量到寬度時，量完再排一次
    updateChips(W, H); if (current) updateInset(current.window, W, H);
    V.stats.drawCalls = renderer.info.render.calls; V.stats.triangles = renderer.info.render.triangles;
  }
  let lastZ = 1;
  function resize() {
    // 電視模式（頁面 CSS zoom）下 getBoundingClientRect 是螢幕像素：除以 window.__tvZoom 換回 CSS 像素，
    // 小視窗、標籤、畫布大小才不會被多放大一次；畫布解析度再乘回倍率，放大後才不糊。
    const Z = window.__tvZoom || 1;
    const r = host.getBoundingClientRect(), w = Math.max(50, Math.round(r.width / Z)), h = Math.max(30, Math.round(r.height / Z));
    if (w === W && h === H && Z === lastZ) return false; W = w; H = h;
    if (Z !== lastZ) { lastZ = Z; renderer.setPixelRatio(Math.min(Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 2) * Z, lite ? 2 : 3)); }
    renderer.setSize(w, h, false); css2d.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
    insetCanvas.style.width = '100%'; insetCanvas.style.height = '100%'; chipSig = ''; return true;
  }
  resize(); labelText();
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { if (resize()) V.requestRender(); }) : null; if (ro) ro.observe(host);
  window.addEventListener('resize', () => { if (!V.disposed && resize()) V.requestRender(); });   // 電視模式切換會送 resize

  /* --- 播放器（唯一一條 rAF） --- */
  const P = { step: 0, tau: 0, playing: false, queue: [], after: 'stop', gap: 0, raf: 0, last: 0, dirty: true, onStep: null, onEnd: null, fpsWin: [] };
  function frame(now) {
    P.raf = 0; if (V.disposed) return;
    V.stats.rafCount++;
    if (document.hidden) { P.last = 0; return; }   // 分頁隱藏：停（visibilitychange 時恢復）
    const dt = P.last ? Math.min(0.1, (now - P.last) / 1000) : 0; P.last = now;
    if (P.playing) tick(dt);
    const st = SC.steps[P.step];
    const lastKey = st.camera[st.camera.length - 1].t;
    controls.enabled = !(P.playing && P.tau < lastKey);   // 鏡頭自動飛行時鎖住
    apply(P.step, P.tau); render();
    if (P.playing && dt > 0) { P.fpsWin.push(dt); if (P.fpsWin.length > 60) P.fpsWin.shift(); const avg = P.fpsWin.reduce((a, b) => a + b, 0) / P.fpsWin.length; V.stats.fps = Math.round(1 / avg); V.stats.frames++; }
    P.dirty = false;
    if (P.playing || P.dirty) P.raf = requestAnimationFrame(frame); else P.last = 0;
  }
  function tick(dt) {
    const st = SC.steps[P.step];
    if (P.gap > 0) { P.gap -= dt; P.tau += dt; if (P.gap <= 0) start(P.queue.shift(), 0); return; }
    P.tau += dt;
    if (P.tau >= st.dur) {
      if (P.queue.length) { P.gap = GAP; }
      else if (P.after === 'loop') { /* 有聲講解：鏡頭停在最後一格，血流繼續 */ }
      else { P.tau = st.dur; P.playing = false; P.onEnd && P.onEnd(P.step); }
    }
  }
  function start(k, tau0) { P.step = k; P.tau = tau0 || 0; P.gap = 0; P.onStep && P.onStep(k); }
  function ensure() { if (!P.raf && !V.disposed) P.raf = requestAnimationFrame(frame); }
  V.requestRender = () => { P.dirty = true; ensure(); };
  controls.addEventListener('start', () => { userCam = true; });
  controls.addEventListener('change', () => { if (!P.playing) V.requestRender(); });
  const onVis = () => { if (!document.hidden) { P.last = 0; ensure(); } };
  document.addEventListener('visibilitychange', onVis);

  Object.assign(V, {
    three: THREE, scene, camera, renderer, controls, paths, structures, labels, stateAt,
    steps: SC.steps,
    playStep(k) { P.queue = []; P.after = 'stop'; start(k, 0); P.playing = true; ensure(); },
    playFrom(k) { P.queue = []; for (let i = k + 1; i < SC.steps.length; i++) P.queue.push(i); P.after = 'stop'; start(k, 0); P.playing = true; ensure(); },
    go(k, ms, after) { P.queue = []; P.after = after || 'loop'; start(k, (ms || 0) / 1000); P.playing = true; ensure(); },
    pause() { P.playing = false; V.requestRender(); },
    resume() { if (P.step >= 0) { P.playing = true; P.last = 0; ensure(); } },
    isPlaying: () => P.playing,
    setHandlers(h) { P.onStep = h.onStep || null; P.onEnd = h.onEnd || null; },
    position: () => ({ step: P.step, tau: P.tau, playing: P.playing, queue: P.queue.slice(), after: P.after, inGap: P.gap > 0 }),
    getState() { return current ? JSON.parse(JSON.stringify({ ...current, playing: P.playing, userCamera: userCam, particles: cells.count, lite, lang: V.lang })) : null; },
    setLang(l) { V.lang = l === 'en' ? 'en' : 'zh'; labelText(); V.requestRender(); },
    setBudget(n) { budget = Math.max(200, Math.min(budgetMax, n)); flowKeySig = ''; V.requestRender(); },
    resetCamera() { userCam = false; camFrom = null; V.requestRender(); },
    sampleParticles(n) {   // 測試用：抽樣目前粒子的世界座標與所在區段
      const out = []; const step = Math.max(1, Math.floor(cells.count / n));
      for (let i = 0; i < cells.count; i += step) { const o = i * 16, fi = flowInfo[pSeg[i]]; out.push({ seg: fi.path.id, x: M[o + 12], y: M[o + 13], z: M[o + 14] }); }
      return out;
    },
    lumenCheck(n, meshMap) {   // 測試用：粒子位置往 8 個垂直方向射線，都要打到該血管的網格
      const ray = new THREE.Raycaster(), dir = new THREE.Vector3(), o3 = new THREE.Vector3(), res = { checked: 0, inside: 0, fails: [] };
      scene.updateMatrixWorld(true);
      const sides = new Map(); for (const s of structures.values()) { sides.set(s.mat, s.mat.side); s.mat.side = THREE.DoubleSide; }
      const step = Math.max(1, Math.floor(cells.count / n));
      for (let i = 0; i < cells.count; i += step) {
        const fi = flowInfo[pSeg[i]], ids = meshMap[fi.path.id]; if (!ids) continue;
        const meshes = ids.flatMap((id) => (structures.get(id) || { meshes: [] }).meshes);
        const o = i * 16; o3.set(M[o + 12], M[o + 13], M[o + 14]);
        const u = frac(pU0[i] + flowDistance(fi.F.type, fi.F.v, current.flowTime, SC.heartPeriod) / fi.path.len), k = fi.path.index(u) * 3;
        const T = new THREE.Vector3().fromArray(fi.path.T, k), N = new THREE.Vector3().fromArray(fi.path.N, k), B = new THREE.Vector3().crossVectors(T, N);
        let ok = true;
        for (let a = 0; a < 8 && ok; a++) {
          dir.copy(N).multiplyScalar(Math.cos((a * TAU) / 8)).addScaledVector(B, Math.sin((a * TAU) / 8)).normalize();
          ray.set(o3, dir); ray.far = Math.max(0.006, fi.path.R[k / 3] * 4);
          if (!ray.intersectObjects(meshes, false).length) ok = false;
        }
        res.checked++; if (ok) res.inside++; else if (res.fails.length < 12) res.fails.push({ seg: fi.path.id, u: +u.toFixed(3) });
      }
      for (const [m, sd] of sides) m.side = sd;
      return res;
    },
    dispose() {
      if (V.disposed) return; V.disposed = true;
      if (P.raf) cancelAnimationFrame(P.raf); P.raf = 0;
      document.removeEventListener('visibilitychange', onVis); if (ro) ro.disconnect(); controls.dispose();
      scene.traverse((ob) => { if (ob.geometry) ob.geometry.dispose(); const ms = Array.isArray(ob.material) ? ob.material : ob.material ? [ob.material] : []; ms.forEach((m) => { for (const v of Object.values(m)) if (v && v.isTexture) v.dispose(); m.dispose(); }); });
      for (const L of labels.values()) L.el.remove();
      envRT.dispose(); pmrem.dispose(); cells.dispose && cells.dispose();
      renderer.renderLists.dispose(); renderer.dispose(); renderer.forceContextLoss();
      wrap.remove();
    }
  });
  return V;
}
