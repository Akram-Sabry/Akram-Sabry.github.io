
import * as THREE from 'three';
let RoundedBoxGeometry = null, RectAreaLightUniformsLib = null;
let EffectComposer = null, RenderPass = null, UnrealBloomPass = null, OutputPass = null;
try { ({ RoundedBoxGeometry } = await import('three/addons/geometries/RoundedBoxGeometry.js')); } catch (e) {}
try { ({ RectAreaLightUniformsLib } = await import('three/addons/lights/RectAreaLightUniformsLib.js')); } catch (e) {}
if (RectAreaLightUniformsLib) RectAreaLightUniformsLib.init();
try { ({ EffectComposer } = await import('three/addons/postprocessing/EffectComposer.js')); } catch (e) {}
try { ({ RenderPass } = await import('three/addons/postprocessing/RenderPass.js')); } catch (e) {}
try { ({ UnrealBloomPass } = await import('three/addons/postprocessing/UnrealBloomPass.js')); } catch (e) {}
try { ({ OutputPass } = await import('three/addons/postprocessing/OutputPass.js')); } catch (e) {}

let __T0 = performance.now(), __TL = __T0;
const __mc = new MessageChannel();
let __res = null;
__mc.port1.onmessage = () => { const r = __res; __res = null; if (r) r(); };
const Y = (label) => { const n = performance.now(); (window.__PH = window.__PH || []).push([label, Math.round(n - __TL)]); __TL = n; return new Promise(r => { __res = r; __mc.port2.postMessage(0); }); };
(async function(){
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setClearColor(0x0a0e12, 1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.62;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x33444f, 7.5, 34);
const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 120);

await Y('texture helpers');
/* ---------- texture helpers ---------- */
function canvasTex(size, draw, repeat) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  draw(cv.getContext('2d'), size);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
function radial(stops) {
  return canvasTex(256, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
  });
}
await Y('texture:grain');
const grain = canvasTex(256, (ctx, s) => {
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 5200; i++) {
    const y = Math.random() * s, x = Math.random() * s, w = 4 + Math.random() * 40;
    const v = 118 + Math.random() * 34;
    ctx.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.5)';
    ctx.fillRect(x, y, w, 1);
  }
}, [3, 1]);
grain.wrapS = grain.wrapT = THREE.RepeatWrapping;

await Y('texture:wallTex');
const wallTex = canvasTex(512, (ctx, s) => {
  ctx.fillStyle = '#2a3238'; ctx.fillRect(0, 0, s, s);
  const g = ctx.createLinearGradient(0, 0, 0, s);
  g.addColorStop(0, 'rgba(255,255,255,.05)'); g.addColorStop(0.55, 'rgba(0,0,0,.10)'); g.addColorStop(1, 'rgba(0,0,0,.35)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
  ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 3;
  for (let i = 0; i <= 4; i++) { const x = i * s / 4; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, s); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 4; i++) { const x = i * s / 4 + 3; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, s); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, s * 0.62); ctx.lineTo(s, s * 0.62); ctx.stroke();
  // grime washing down from the floor line, and a darker kick plate
  for (let i = 0; i < 60; i++) {
    const x = Math.random() * s, w = 6 + Math.random() * 40, h = 20 + Math.random() * 90;
    ctx.fillStyle = 'rgba(12,15,17,' + (0.05 + Math.random() * 0.12).toFixed(3) + ')';
    ctx.fillRect(x, s - h, w, h);
  }
  const kg = ctx.createLinearGradient(0, s * 0.86, 0, s);
  kg.addColorStop(0, 'rgba(10,13,15,0)'); kg.addColorStop(1, 'rgba(10,13,15,0.85)');
  ctx.fillStyle = kg; ctx.fillRect(0, s * 0.86, s, s * 0.14);
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, s * 0.955, s, s * 0.045);
}, [18, 1]);

await Y('texture:floorTex');
const floorTex = canvasTex(1024, (ctx, s) => {
  ctx.fillStyle = '#1b2024'; ctx.fillRect(0, 0, s, s);
  // broad tonal patches in the concrete
  for (let i = 0; i < 90; i++) {
    const x = Math.random() * s, y = Math.random() * s, r = 40 + Math.random() * 220;
    const v = 20 + Math.random() * 34 | 0;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + (v + 8) + ',' + (v + 12) + ',' + (v + 14) + ',0.35)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
  }
  // aggregate
  for (let i = 0; i < 22000; i++) {
    const x = Math.random() * s, y = Math.random() * s, r = 0.6 + Math.random() * 2.4;
    const v = 38 + Math.random() * 74 | 0;
    ctx.fillStyle = 'rgba(' + v + ',' + (v + 4) + ',' + (v + 6) + ',' + (0.10 + Math.random() * 0.32).toFixed(2) + ')';
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
  }
  // saw-cut joints
  ctx.strokeStyle = 'rgba(6,8,10,0.8)'; ctx.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    const q = i * s / 4;
    ctx.beginPath(); ctx.moveTo(q, 0); ctx.lineTo(q, s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, q); ctx.lineTo(s, q); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(126,138,146,0.10)'; ctx.lineWidth = 1.5;
  for (let i = 0; i <= 4; i++) { const q = i * s / 4 + 2; ctx.beginPath(); ctx.moveTo(q, 0); ctx.lineTo(q, s); ctx.stroke(); }
  // patched slabs
  for (let i = 0; i < 8; i++) {
    const w = 90 + Math.random() * 250, h = 70 + Math.random() * 190;
    const x = Math.random() * (s - w), y = Math.random() * (s - h);
    const v = 22 + Math.random() * 26 | 0;
    ctx.fillStyle = 'rgba(' + (v + 6) + ',' + (v + 10) + ',' + (v + 12) + ',0.5)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(4,6,8,0.6)'; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
  }
  // cracks
  ctx.strokeStyle = 'rgba(5,7,9,0.5)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 10; i++) {
    let x = Math.random() * s, y = Math.random() * s;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let k = 0; k < 14; k++) { x += (Math.random() - 0.5) * 60; y += (Math.random() - 0.5) * 60; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  // pallet-truck arcs
  ctx.strokeStyle = 'rgba(10,13,16,0.4)'; ctx.lineWidth = 6;
  for (let i = 0; i < 8; i++) {
    const x = Math.random() * s, y = Math.random() * s, r = 40 + Math.random() * 120;
    const a0 = Math.random() * 6.28;
    ctx.beginPath(); ctx.arc(x, y, r, a0, a0 + 0.7); ctx.stroke();
  }
}, [3, 9]);

// floor roughness: worn, patchy polish
await Y('texture:floorRough');
const floorRough = canvasTex(512, (ctx, s) => {
  ctx.fillStyle = '#6e6e6e'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 260; i++) {
    const x = Math.random() * s, y = Math.random() * s, r = 10 + Math.random() * 70;
    const v = 40 + Math.random() * 120;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + v + ',' + v + ',' + v + ',0.5)');
    g.addColorStop(1, 'rgba(' + v + ',' + v + ',' + v + ',0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
  }
}, [3, 9]);

// steel roughness: brushed streaks, polish patches, dull spots
await Y('texture:steelRough');
const steelRough = canvasTex(256, (ctx, s) => {
  ctx.fillStyle = '#8a8a8a'; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 900; i++) {
    const y = Math.random() * s, x = Math.random() * s, w = 10 + Math.random() * 90;
    const v = 88 + Math.random() * 92 | 0;
    ctx.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.35)';
    ctx.fillRect(x, y, w, 1);
  }
  for (let i = 0; i < 44; i++) {
    const x = Math.random() * s, y = Math.random() * s, r = 12 + Math.random() * 54;
    const v = 58 + Math.random() * 112 | 0;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + v + ',' + v + ',' + v + ',0.45)');
    g.addColorStop(1, 'rgba(' + v + ',' + v + ',' + v + ',0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
  }
}, [2, 1]);

await Y('environment');
/* ---------- environment ---------- */
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene();
envScene.background = new THREE.Color(0x05070a);
function envPanel(w, h, color, intensity, pos, rot) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
  m.position.set(pos[0], pos[1], pos[2]); m.rotation.set(rot[0], rot[1], rot[2]);
  envScene.add(m);
}
envPanel(1.2, 16, 0xfff0d8, 5.0, [-2.6, 3.4, 0], [0, Math.PI / 2, 0]);
envPanel(1.2, 16, 0xfff0d8, 3.6, [2.6, 3.4, 0], [0, -Math.PI / 2, 0]);
envPanel(3.0, 9, 0xcfe2ee, 2.4, [0, 2.4, -9], [0, 0, 0]);
envPanel(9, 3, 0x9fb4c2, 0.4, [0, 5.2, 0], [Math.PI / 2, 0, 0]);
envPanel(10, 10, 0x141a1e, 1.0, [0, -1.6, 0], [-Math.PI / 2, 0, 0]);
envPanel(0.6, 3, 0xc99a45, 2.4, [1.9, 1.4, 3.2], [0, -0.7, 0]);
const envRT = pmrem.fromScene(envScene, 0.01);
scene.environment = envRT.texture;

await Y('materials');
/* ---------- materials ---------- */
const matSteel = new THREE.MeshStandardMaterial({ color: 0x9ea8b0, metalness: 0.95, roughness: 0.34, roughnessMap: steelRough, envMapIntensity: 1.65, bumpMap: grain, bumpScale: 0.0012 });
const matSteelDull = new THREE.MeshStandardMaterial({ color: 0x939ca4, metalness: 0.85, roughness: 0.48, roughnessMap: steelRough, envMapIntensity: 1.2 });
const matFrame = new THREE.MeshStandardMaterial({ color: 0x232a2e, metalness: 0.65, roughness: 0.55, envMapIntensity: 1.0 });
const matDark = new THREE.MeshStandardMaterial({ color: 0x2f373c, metalness: 0.4, roughness: 0.6, envMapIntensity: 0.8 });
const matInner = new THREE.MeshStandardMaterial({ color: 0x3a4349, metalness: 0.05, roughness: 0.95, envMapIntensity: 0.5 });
const matBelt = new THREE.MeshStandardMaterial({ color: 0x121619, metalness: 0.05, roughness: 0.88 });
const matGold = new THREE.MeshStandardMaterial({ color: 0xc99a45, metalness: 1.0, roughness: 0.28, emissive: 0xc99a45, emissiveIntensity: 0.18 });
const matGlass = new THREE.MeshStandardMaterial({ color: 0x9fb6c4, metalness: 0.1, roughness: 0.12, transparent: true, opacity: 0.16, side: THREE.DoubleSide });
const matWall = new THREE.MeshStandardMaterial({ color: 0x2b343b, map: wallTex, metalness: 0.35, roughness: 0.72, envMapIntensity: 0.6 });
const matFloor = new THREE.MeshStandardMaterial({ color: 0x161b1f, map: floorTex, metalness: 0.68, roughness: 0.26, roughnessMap: floorRough, envMapIntensity: 1.7 });
const matStrip = new THREE.MeshBasicMaterial({ color: 0xf7e4cb, fog: true });
const matCool = new THREE.MeshBasicMaterial({ color: 0xe6f1f8, fog: false });
const matCarton = new THREE.MeshStandardMaterial({ color: 0x6d685c, metalness: 0.05, roughness: 0.88 });

await Y('helpers');
/* ---------- helpers ---------- */
const unit = new THREE.BoxGeometry(1, 1, 1);
const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 16);
function box(w, h, d, mat, x, y, z, parent) {
  const m = new THREE.Mesh(unit, mat); m.scale.set(w, h, d); m.position.set(x, y, z);
  (parent || scene).add(m); return m;
}
function rbox(w, h, d, r, mat, x, y, z, parent) {
  const g = RoundedBoxGeometry ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); (parent || scene).add(m); return m;
}
function cyl(r, h, mat, x, y, z, axis, parent) {
  const m = new THREE.Mesh(cylGeo, mat); m.scale.set(r, h, r); m.position.set(x, y, z);
  if (axis === 'z') m.rotation.x = Math.PI / 2; else if (axis === 'x') m.rotation.z = Math.PI / 2;
  (parent || scene).add(m); return m;
}
function instanced(mat, items) {
  const im = new THREE.InstancedMesh(unit, mat, items.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3();
  items.forEach((it, i) => {
    v.set(it[0], it[1], it[2]); s.set(it[3], it[4], it[5]);
    q.setFromEuler(new THREE.Euler(it[6] || 0, it[7] || 0, it[8] || 0));
    m4.compose(v, q, s); im.setMatrixAt(i, m4);
  });
  im.instanceMatrix.needsUpdate = true;
  scene.add(im); return im;
}

await Y('hall shell');
/* ---------- hall shell ---------- */
const Z1 = -30, HALF = 5.2, CEIL = 5.6;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 46), matFloor);
floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -9); scene.add(floor);

const ceil = new THREE.Mesh(new THREE.PlaneGeometry(14, 46), new THREE.MeshStandardMaterial({ color: 0x2b343a, metalness: 0.3, roughness: 0.8, envMapIntensity: 0.6 }));
ceil.rotation.x = Math.PI / 2; ceil.position.set(0, CEIL, -9); scene.add(ceil);

[-1, 1].forEach(s => {
  const w = new THREE.Mesh(new THREE.PlaneGeometry(46, CEIL), matWall);
  w.position.set(s * HALF, CEIL / 2, -9);
  w.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
  scene.add(w);
  box(0.12, 0.34, 46, matFrame, s * (HALF - 0.05), 1.05, -9);
  box(0.1, 0.08, 46, matSteelDull, s * (HALF - 0.05), 3.9, -9);
});

const colItems = [], colBase = [];
for (let z = 5; z > -28; z -= 5.5) {
  colItems.push([-HALF + 0.42, CEIL / 2, z, 0.34, CEIL, 0.34]);
  colItems.push([HALF - 0.42, CEIL / 2, z, 0.34, CEIL, 0.34]);
  colBase.push([-HALF + 0.42, 0.06, z, 0.6, 0.12, 0.6]);
  colBase.push([HALF - 0.42, 0.06, z, 0.6, 0.12, 0.6]);
}
instanced(matFrame, colItems);
instanced(matDark, colBase);

const beams = [];
for (let z = 4; z > -28; z -= 4.4) beams.push([0, CEIL - 0.12, z, 10.2, 0.16, 0.14]);
instanced(matFrame, beams);

[-2.5, 2.5].forEach(x => {
  box(0.34, 0.1, 44, matDark, x, CEIL - 0.32, -9);
  box(0.2, 0.05, 44, matStrip, x, CEIL - 0.37, -9);
});

[-3.9, -4.45].forEach(x => cyl(0.085, 44, matSteelDull, x, CEIL - 0.75, -9, 'z'));
cyl(0.06, 44, matSteelDull, -4.45, CEIL - 0.95, -9, 'z');
box(0.46, 0.06, 44, matDark, 3.7, CEIL - 0.8, -9);
const rungs = [];
for (let z = 6; z > -28; z -= 0.55) rungs.push([3.7, CEIL - 0.83, z, 0.46, 0.03, 0.03]);
instanced(matDark, rungs);

const farWall = new THREE.Mesh(new THREE.PlaneGeometry(10.4, CEIL), new THREE.MeshStandardMaterial({ color: 0x272f35, metalness: 0.3, roughness: 0.8, envMapIntensity: 0.5 }));
farWall.position.set(0, CEIL / 2, Z1); scene.add(farWall);
// partition across the hall with a lit opening, so the line leads to a bright end
const PW = 10.4, PZ = -20.7, OPEN_L = -1.35, OPEN_R = 2.35, OPEN_T = 3.25;
box((OPEN_L + PW / 2), CEIL, 0.16, matWall, (-PW / 2 + OPEN_L) / 2, CEIL / 2, PZ);
box((PW / 2 - OPEN_R), CEIL, 0.16, matWall, (OPEN_R + PW / 2) / 2, CEIL / 2, PZ);
box(OPEN_R - OPEN_L, CEIL - OPEN_T, 0.16, matWall, (OPEN_L + OPEN_R) / 2, (CEIL + OPEN_T) / 2, PZ);
box(OPEN_R - OPEN_L - 0.1, OPEN_T, 0.06, new THREE.MeshStandardMaterial({ color: 0x11171b, roughness: 0.9, metalness: 0.1 }), (OPEN_L + OPEN_R) / 2, OPEN_T / 2, PZ + 0.1);
box(0.12, OPEN_T + 0.1, 0.2, matFrame, OPEN_L, OPEN_T / 2, PZ + 0.05);
box(0.12, OPEN_T + 0.1, 0.2, matFrame, OPEN_R, OPEN_T / 2, PZ + 0.05);
box(OPEN_R - OPEN_L, 0.12, 0.2, matFrame, (OPEN_L + OPEN_R) / 2, OPEN_T, PZ + 0.05);

await Y('the line');
/* ---------- the line ---------- */
const LINE_Z0 = 6.4, LINE_Z1 = -24;
const BELT_Y = 0.92, BELT_W = 0.95;

[-1, 1].forEach(s => box(0.09, 0.26, LINE_Z0 - LINE_Z1, matFrame, s * (BELT_W / 2 + 0.06), BELT_Y - 0.1, (LINE_Z0 + LINE_Z1) / 2));
box(BELT_W, 0.05, LINE_Z0 - LINE_Z1, matBelt, 0, BELT_Y, (LINE_Z0 + LINE_Z1) / 2);

const legs = [], braces = [];
for (let z = LINE_Z0 - 0.6; z > LINE_Z1; z -= 2.4) {
  [-1, 1].forEach(s => legs.push([s * (BELT_W / 2 + 0.06), (BELT_Y - 0.2) / 2, z, 0.07, BELT_Y - 0.2, 0.07]));
  braces.push([0, 0.4, z, BELT_W + 0.2, 0.04, 0.04]);
}
instanced(matFrame, legs);
instanced(matDark, braces);

const rollers = [];
for (let z = LINE_Z0 - 1.2; z > LINE_Z1; z -= 1.2) rollers.push([0, BELT_Y - 0.12, z, 0.055, BELT_W - 0.08, 0.055, Math.PI / 2, 0, 0]);
instanced(matSteelDull, rollers);

const cartons = new THREE.Group(); scene.add(cartons);

await Y('client marks riding the line as flat labels');
/* ---------- client marks riding the line as flat labels ---------- */
const MARKS = [
  { c:0, r:0, nw:215, nh:190, a:1.1316 },
  { c:1, r:0, nw:215, nh:201, a:1.0697 },
  { c:2, r:0, nw:215, nh:211, a:1.0190 },
  { c:3, r:0, nw:215, nh:194, a:1.1082 },
  { c:4, r:0, nw:215, nh:202, a:1.0644 },
  { c:5, r:0, nw:215, nh:152, a:1.4145 },
  { c:0, r:1, nw:156, nh:215, a:0.7256 },
  { c:1, r:1, nw:215, nh:177, a:1.2147 },
  { c:2, r:1, nw:214, nh:215, a:0.9953 },
  { c:3, r:1, nw:144, nh:215, a:0.6698 },
  { c:4, r:1, nw:215, nh:197, a:1.0914 },
  { c:5, r:1, nw:207, nh:215, a:0.9628 },
  { c:0, r:2, nw:207, nh:215, a:0.9628 },
  { c:1, r:2, nw:215, nh:165, a:1.3030 },
  { c:2, r:2, nw:172, nh:215, a:0.8000 },
  { c:3, r:2, nw:215, nh:163, a:1.3190 },
  { c:4, r:2, nw:215, nh:80, a:2.6875 },
];
const ACOLS = 6, AROWS = 3, ACELL = 256;
const BELT_TOP = BELT_Y + 0.03;
const CARD_W = 1.05, CARD_H = 0.71, CARD_T = 0.022;
const CARD_YAW = -0.3142;                       // turns the card square to the marks camera at the park
const FOOT_H = 0.05;
const CARD_Y = BELT_TOP + FOOT_H + CARD_H / 2;  // 1.355
const matCardBody = new THREE.MeshStandardMaterial({ color: 0x2b3134, roughness: 0.62, metalness: 0.25 });
const matStand = new THREE.MeshStandardMaterial({ color: 0x2b3236, roughness: 0.55, metalness: 0.45 });
const products = [];
const plateShadows = new THREE.Group(); scene.add(plateShadows);
const plateShadowTex = radial([[0, 'rgba(0,0,0,.5)'], [.45, 'rgba(0,0,0,.2)'], [1, 'rgba(0,0,0,0)']]);
const ATLAS_URI = '/assets/portfolio/19-marks-atlas.webp';
const atlasImg = new Image();
let atlasReady = false;
atlasImg.onload = () => { atlasReady = true; products.forEach(p => paintPlate(p, p.mi)); buildMarksRow(); };
atlasImg.src = ATLAS_URI;
function paintPlate(p, mi) {
  if (!atlasReady) return;
  const c = document.createElement('canvas');
  c.width = 620; c.height = 420;
  const g = c.getContext('2d');
  g.fillStyle = '#eef0e4'; g.fillRect(0, 0, c.width, c.height);
  const m = MARKS[mi];
  let w = m.nw, h = m.nh;
  const PAD = 0.062;
  const s = Math.min(c.width * (1 - 2 * PAD) / w, c.height * (1 - 2 * PAD) / h);
  w *= s; h *= s;
  g.drawImage(atlasImg, m.c * ACELL + (ACELL - m.nw) / 2, m.r * ACELL + (ACELL - m.nh) / 2, m.nw, m.nh,
    (c.width - w) / 2, (c.height - h) / 2, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (p.mat.map) p.mat.map.dispose();
  p.mat.map = t; p.mat.emissiveMap = t; p.mat.needsUpdate = true;
}
const P_START = 3.4, P_READ = -1.6, P_END = -7.4, P_SPEED = 0.7, P_PAUSE = 2.5;
function addProduct(i, z) {
  const g = new THREE.Group();
  g.position.set(0, 0, z);
  g.rotation.order = 'YXZ';
  g.rotation.y = CARD_YAW;
  const mat = new THREE.MeshStandardMaterial({ color: 0x262626, roughness: 0.95, metalness: 0.0, emissive: 0xfff4e4, emissiveIntensity: 0.76, fog: false });
  const rig = new THREE.Group();
  rig.position.set(0, BELT_TOP, 0);
  g.add(rig);
  const cardGrp = new THREE.Group();
  cardGrp.position.set(0, FOOT_H + CARD_H / 2, 0);
  rig.add(cardGrp);
  const body = new THREE.Mesh(new THREE.BoxGeometry(CARD_W, CARD_H, CARD_T), matCardBody);
  cardGrp.add(body);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W, CARD_H), mat);
  face.position.set(0, 0, -CARD_T / 2 - 0.0015);
  face.rotation.y = Math.PI;
  cardGrp.add(face);
  const face2 = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W, CARD_H), mat);
  face2.position.set(0, 0, CARD_T / 2 + 0.0015);
  cardGrp.add(face2);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(CARD_W + 0.015, FOOT_H, 0.052), matStand);
  grip.position.set(0, FOOT_H / 2, 0);
  rig.add(grip);
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.016, 0.19), matStand);
  foot.position.set(0, 0.008, 0);
  rig.add(foot);
  cartons.add(g);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.30, 0.72),
    new THREE.MeshBasicMaterial({ map: plateShadowTex, transparent: true, opacity: 0.62, depthWrite: false, toneMapped: false }));
  sh.rotation.x = -Math.PI / 2;
  sh.position.set(0, BELT_TOP + 0.006, z);
  plateShadows.add(sh);
  const p = { g, rig, sh, z, hold: 0, done: false, tipT: 0, mi: i % MARKS.length, mat };
  paintPlate(p, p.mi);
  products.push(p);
}
(window.innerWidth >= 880 ? [3.2, -0.6, -3.6, -6.6] : [1.6, -1.6, -4.6]).forEach((z, i) => addProduct(i, z));


/* inspection head */
const head = new THREE.Group(); head.position.set(0, 0, 0.9); scene.add(head);
const POST_H = 1.06, POST_TOP = BELT_Y + POST_H;
[-1, 1].forEach(s => {
  rbox(0.34, POST_H, 0.3, 0.03, matSteel, s * 0.78, BELT_Y + POST_H / 2, 0, head);
  box(0.06, POST_H - 0.1, 0.02, matInner, s * 0.605, BELT_Y + POST_H / 2, 0, head);
});
rbox(1.94, 0.3, 0.44, 0.03, matSteelDull, 0, POST_TOP + 0.13, 0, head);
box(1.9, 0.02, 0.42, matFrame, 0, POST_TOP + 0.285, 0, head);
box(1.86, 0.22, 0.02, matDark, 0, POST_TOP + 0.13, 0.225, head);
box(2.0, 0.035, 0.5, matGold, 0, POST_TOP - 0.02, 0, head);
box(0.9, 0.03, 0.4, matInner, 0, POST_TOP - 0.03, 0, head);

const panel = new THREE.Group(); panel.position.set(0.5, 1.28, 0.24); head.add(panel);
rbox(0.44, 0.34, 0.14, 0.02, matSteelDull, 0, 0, 0, panel);
const screenMat = new THREE.MeshStandardMaterial({ color: 0x141a1e, emissive: 0x2a4a52, emissiveIntensity: 0.6, roughness: 0.4 });
box(0.24, 0.14, 0.02, matDark, -0.04, 0.04, 0.075, panel);
box(0.18, 0.09, 0.01, screenMat, -0.04, 0.04, 0.086, panel);
[[-0.16, -0.09], [-0.06, -0.09], [0.04, -0.09]].forEach(([bx, by]) => cyl(0.017, 0.02, matDark, bx, by, 0.078, 'z', panel));
box(0.1, 0.03, 0.01, matGold, 0.12, -0.09, 0.078, panel);

const cablePts = [new THREE.Vector3(0.5, 1.12, 0.3), new THREE.Vector3(0.42, 0.8, 0.34), new THREE.Vector3(0.2, 0.62, 0.24), new THREE.Vector3(0.12, 0.6, 0.1)];
const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cablePts), 24, 0.018, 8, false), matBelt);
head.add(cable);
box(0.16, 0.18, 0.1, matDark, 0.14, 0.62, 0.14, head);

/* filling unit */
const fill = new THREE.Group(); fill.position.set(1.95, 0, -6.4); scene.add(fill);
rbox(1.0, 1.5, 0.9, 0.03, matSteel, 0, 0.75, 0, fill);
rbox(1.04, 0.06, 0.94, 0.02, matSteelDull, 0, 1.52, 0, fill);
box(0.9, 0.5, 0.02, matGlass, 0, 1.1, 0.46, fill);
const hopper = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.14, 0.5, 20, 1, true), matSteel);
hopper.position.set(0, 1.82, 0); fill.add(hopper);
cyl(0.09, 0.5, matSteelDull, 0, 1.35, 0, 'y', fill);
box(0.36, 0.26, 0.1, matDark, -0.3, 1.15, 0.47, fill);
box(0.2, 0.12, 0.02, screenMat, -0.3, 1.17, 0.53, fill);
box(0.5, 0.02, 0.5, matFrame, 0, 0.02, 0, fill);

/* control cabinet */
const cab = new THREE.Group(); cab.position.set(-1.75, 0, -6.4); scene.add(cab);
rbox(1.0, 1.9, 0.62, 0.02, matSteelDull, 0, 0.97, 0, cab);
box(0.9, 0.02, 0.02, matDark, 0, 1.5, 0.32, cab);
box(0.9, 0.02, 0.02, matDark, 0, 0.45, 0.32, cab);
box(0.02, 1.9, 0.02, matDark, 0, 0.97, 0.32, cab);
box(0.26, 0.18, 0.03, screenMat, 0.16, 1.28, 0.33, cab);
[[-0.2, 1.28], [-0.1, 1.28], [0, 1.28]].forEach(([bx, by]) => cyl(0.014, 0.02, matDark, bx, by, 0.33, 'z', cab));
box(0.04, 0.3, 0.04, matSteel, 0.42, 1.1, 0.34, cab);
[-0.35, 0.35].forEach(x => box(0.1, 0.12, 0.5, matFrame, x, 0.06, 0, cab));

/* packer further down */
const pack = new THREE.Group(); pack.position.set(-2.7, 0, -14.6); scene.add(pack);
rbox(1.2, 1.15, 1.0, 0.03, matSteelDull, 0, 0.58, 0, pack);
rbox(0.5, 0.9, 0.5, 0.02, matDark, 0.25, 1.6, 0, pack);
box(0.3, 0.2, 0.02, screenMat, 0.25, 1.62, 0.26, pack);
box(1.24, 0.06, 1.04, matFrame, 0, 1.17, 0, pack);

/* guard rails */
const posts = [], railBars = [];
for (let z = 4.5; z > -19; z -= 2.2) [-1, 1].forEach(s => posts.push([s * 1.62, 0.52, z, 0.05, 1.04, 0.05]));
[-1, 1].forEach(s => {
  railBars.push([s * 1.62, 1.0, -7.25, 0.05, 0.05, 23.5]);
  railBars.push([s * 1.62, 0.58, -7.25, 0.04, 0.04, 23.5]);
});
instanced(matSteelDull, posts);
instanced(matSteelDull, railBars);

/* crates against the wall */
const crates = [];
for (let i = 0; i < 5; i++) {
  crates.push([-4.1, 0.22, -13 - i * 0.9, 1.0, 0.44, 0.8]);
  crates.push([-4.1, 0.66, -13 - i * 0.9, 0.9, 0.4, 0.7]);
}
instanced(matCarton, crates);

/* distant machinery */
const farBits = [];
for (let i = 0; i < 8; i++) {
  const z = -16 - i * 1.6, side = i % 2 ? 1 : -1;
  farBits.push([side * (2.1 + (i % 3) * 0.45), 0.65 + (i % 4) * 0.12, z, 0.7 + (i % 3) * 0.35, 1.2 + (i % 4) * 0.28, 0.8]);
}
instanced(matSteelDull, farBits);

/* clerestory windows on the right wall: the cool daylight source */
const winMat = new THREE.MeshBasicMaterial({ color: 0x7f97a8, fog: true });
for (let z = 1; z > -20; z -= 4.2) box(0.06, 1.0, 3.2, winMat, HALF - 0.06, 4.35, z);
const winGlow = new THREE.RectAreaLight(0xa9c9dd, 9.5, 3.4, 1.1);
winGlow.position.set(HALF - 0.2, 4.35, -8); winGlow.lookAt(0, 1.2, -8); scene.add(winGlow);

/* mid machines: guards, doors, chutes, stacks so each one says what it does */
const FU = new THREE.Group(); FU.position.set(1.95, 0, -6.4); scene.add(FU);
[[-0.52, 0.62], [0.52, 0.62]].forEach(([dx, dz]) => cyl(0.03, 0.95, matSteelDull, dx, 0.48, dz, 'y', FU));
box(1.06, 0.05, 0.04, matSteelDull, 0, 0.92, 0.62, FU);
box(1.06, 0.05, 0.04, matSteelDull, 0, 0.55, 0.62, FU);
box(0.44, 1.0, 0.03, matSteelDull, -0.24, 0.62, 0.47, FU);
box(0.05, 0.2, 0.05, matDark, -0.05, 0.62, 0.5, FU);
cyl(0.06, 0.66, matSteel, 0.3, 1.12, 0.3, 'y', FU);
box(0.2, 0.1, 0.2, matDark, 0.3, 0.8, 0.3, FU);
[[-0.3, 0.14], [0.3, 0.14]].forEach(([dx, dz]) => box(0.16, 0.02, 0.16, matSteelDull, dx, 1.56, dz, FU));

const CB = new THREE.Group(); CB.position.set(-1.75, 0, -6.4); scene.add(CB);
rbox(0.34, 1.7, 0.56, 0.02, matSteelDull, 0.7, 0.87, 0, CB);
box(0.3, 0.02, 0.02, matDark, 0.7, 1.4, 0.29, CB);
[[0.1, 0.62], [0.1, 1.0]].forEach(([dx, y]) => box(0.05, 0.14, 0.02, matSteel, 0.7 + dx, y, 0.29, CB));
[1.74, 1.86, 1.98].forEach(y => cyl(0.035, 0.1, matDark, -0.3, y, 0.3, 'y', CB));
box(0.5, 0.06, 0.26, matFrame, -0.24, 2.12, 0, CB);

const PK = new THREE.Group(); PK.position.set(-2.7, 0, -14.6); scene.add(PK);
[[-0.72, -0.52], [0.72, -0.52], [-0.72, 0.52], [0.72, 0.52]].forEach(([dx, dz]) => cyl(0.04, 2.0, matFrame, dx, 1.0, dz, 'y', PK));
box(1.52, 0.06, 0.06, matFrame, 0, 2.0, 0.52, PK);
box(1.52, 0.06, 0.06, matFrame, 0, 2.0, -0.52, PK);
cyl(0.32, 1.15, matSteelDull, 0, 1.5, 0.28, 'x', PK);
box(0.46, 0.55, 0.28, matDark, 0.52, 1.05, 0.06, PK);
box(0.5, 0.3, 0.42, matCarton, 0.95, 0.16, 0.5, PK);
box(0.5, 0.3, 0.42, matCarton, 0.95, 0.47, 0.5, PK);

const TK = new THREE.Group(); TK.position.set(-3.0, 0, -18.6); scene.add(TK);
cyl(0.62, 1.7, matSteelDull, 0, 1.55, 0, 'y', TK);
cyl(0.64, 0.12, matSteel, 0, 2.46, 0, 'y', TK);
[[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]].forEach(([dx, dz]) => cyl(0.05, 0.8, matFrame, dx, 0.4, dz, 'y', TK));
cyl(0.07, 2.3, matSteelDull, 0.1, 2.4, -0.55, 'y', TK);
box(0.55, 0.85, 0.45, matDark, 0.95, 0.43, 0.1, TK);

/* pedestal control box beside the line, and a pallet stack for scale */
const PD = new THREE.Group(); PD.position.set(1.25, 0, -2.6); scene.add(PD);
box(0.1, 1.15, 0.1, matFrame, 0, 0.58, 0, PD);
box(0.34, 0.3, 0.14, matSteelDull, 0, 1.2, 0, PD);
box(0.22, 0.16, 0.02, screenMat, 0, 1.22, 0.08, PD);
cyl(0.03, 0.06, matGold, 0.1, 1.1, 0.08, 'z', PD);

const PL = new THREE.Group(); PL.position.set(-4.35, 0, -4.8); scene.add(PL);
box(1.0, 0.14, 1.1, matFrame, 0, 0.07, 0, PL);
for (let i = 0; i < 3; i++) {
  box(0.9, 0.16, 1.0, matCarton, 0, 0.24 + i * 0.18, 0, PL);
  box(0.9, 0.02, 0.02, matGold, 0, 0.24 + i * 0.18 + 0.07, 0.5, PL);
}

await Y('used equipment: seams, bolts, vents, plinths, grime');
/* ---------- used equipment: seams, bolts, vents, plinths, grime ---------- */
const seamItems = [], boltItems = [], ventItems = [], hingeItems = [];
function bolt(x, y, z) { boltItems.push([x, y, z, 0.022, 0.022, 0.022]); }
function seam(x, y, z, w, h, d) { seamItems.push([x, y, z, w, h, d]); }

// inspection head: panel joints on the posts, bolts and a vent on the top box
[-1, 1].forEach(sd => {
  seam(sd * 0.78, 1.45, 1.055, 0.02, 0.86, 0.012);
  seam(sd * 0.78, 1.06, 1.055, 0.3, 0.016, 0.012);
  bolt(sd * 0.9, 2.06, 1.13); bolt(sd * 0.9, 2.16, 1.13);
  bolt(sd * 0.78, 1.0, 1.06); bolt(sd * 0.78, 1.92, 1.06);
});
box(0.46, 0.17, 0.02, matInner, 0.5, 2.13, 1.132);
for (let i = 0; i < 5; i++) ventItems.push([0.5, 2.06 + i * 0.032, 1.142, 0.4, 0.012, 0.012]);
box(0.14, 0.06, 0.014, matSteelDull, -0.55, 2.13, 1.134);
[-0.42, 0.42].forEach(x => { bolt(x, 2.22, 1.13); bolt(x, 2.0, 1.13); });

// filling unit: door seams, vent, hinges, bolts, plinth
const FX = 1.95, FZ = -5.945, FY = 0.75;
seam(FX, FY, FZ, 0.014, 1.3, 0.012);
seam(FX, 1.02, FZ, 0.92, 0.014, 0.012);
[0.18, 0.35, 0.52, 0.69].forEach(y => ventItems.push([FX + 0.24, y + 0.3, FZ + 0.004, 0.34, 0.03, 0.01]));
[[-0.44, 0.1], [-0.44, 1.36], [0.44, 0.1], [0.44, 1.36]].forEach(([dx, y]) => bolt(FX + dx, y + 0.02, FZ + 0.006));
[[-0.46, 0.55], [-0.46, 0.95]].forEach(([dx, y]) => hingeItems.push([FX + dx, y, FZ + 0.008, 0.05, 0.12, 0.02]));
box(1.02, 0.12, 0.92, matDark, FX, 0.06, -6.4);   // plinth
box(0.1, 0.5, 0.04, matSteelDull, FX + 0.38, 0.72, FZ + 0.02); // handle strip

// control cabinet: hinges, handle, bolts, plinth
const CX = -1.75, CZ = -6.085;
[[-0.42, 1.4], [-0.42, 0.62]].forEach(([dx, y]) => hingeItems.push([CX + dx, y, CZ + 0.01, 0.05, 0.14, 0.02]));
box(0.05, 0.26, 0.04, matSteel, CX + 0.38, 1.0, CZ + 0.02);
[[-0.44, 1.82], [0.44, 1.82], [-0.44, 0.12], [0.44, 0.12]].forEach(([dx, y]) => bolt(CX + dx, y, CZ + 0.006));
for (let i = 0; i < 5; i++) ventItems.push([CX - 0.25 + i * 0.12, 0.72, CZ + 0.004, 0.08, 0.26, 0.01]);
box(1.02, 0.1, 0.64, matDark, CX, 0.05, -6.4);

// packer: seams, vent, plinth
const PX = -2.7, PZ2 = -14.095;
seam(PX, 0.58, PZ2, 0.014, 1.0, 0.012);
seam(PX, 0.9, PZ2, 1.1, 0.014, 0.012);
[0.3, 0.42, 0.54, 0.66].forEach(y => ventItems.push([PX + 0.3, y, PZ2 + 0.004, 0.4, 0.03, 0.01]));
[[-0.52, 0.12], [0.52, 0.12], [-0.52, 1.05], [0.52, 1.05]].forEach(([dx, y]) => bolt(PX + dx, y, PZ2 + 0.006));
box(1.24, 0.1, 1.02, matDark, PX, 0.05, -14.6);

instanced(matDark, seamItems);
instanced(matSteelDull, boltItems);
instanced(matDark, ventItems);
instanced(matSteelDull, hingeItems);

/* grime where machines meet the floor, and worn paths on the floor */
const grimeTex = radial([[0, 'rgba(0,0,0,0.6)'], [0.5, 'rgba(0,0,0,0.24)'], [1, 'rgba(0,0,0,0)']]);
const grimeMat = new THREE.MeshBasicMaterial({ map: grimeTex, transparent: true, depthWrite: false, opacity: 0.6 });
function grime(x, z, w, d, op) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), grimeMat.clone());
  m.material.opacity = op === undefined ? 0.6 : op;
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.007, z); scene.add(m);
}
grime(0, 0.9, 3.0, 2.2);      // under the head
grime(1.95, -6.4, 2.2, 1.8);  // under the filling unit
grime(-1.75, -6.4, 2.0, 1.6); // under the cabinet
grime(-2.7, -14.6, 2.4, 2.0); // under the packer
grime(0, -7, 3.4, 26, 0.42);  // wear path along the line
grime(2.9, -6, 1.6, 20, 0.3); // walking route on the right
grime(1.3, 5.4, 3.2, 5, 0.28);// scuffed floor near the camera

/* daylight from the clerestory hitting the floor and the wall below */
const winPoolMat = new THREE.MeshBasicMaterial({ map: grimeTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.16, color: 0xbcd8ea });
for (let z = 1; z > -20; z -= 4.2) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.0), winPoolMat);
  p.rotation.x = -Math.PI / 2; p.position.set(4.1, 0.014, z); scene.add(p);
}

/* grime creeping up from the machine bases, worn polish on the floor */
await Y('texture:edgeTex');
const edgeTex = canvasTex(64, (ctx, s) => {
  const g = ctx.createLinearGradient(0, 0, 0, s);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.5, 'rgba(0,0,0,0.12)');
  g.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
});
const edgeMat = new THREE.MeshBasicMaterial({ map: edgeTex, transparent: true, depthWrite: false, opacity: 0.9 });
function edgeGrime(x, y, z, w, h) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), edgeMat);
  m.position.set(x, y, z); scene.add(m);
}
edgeGrime(-0.78, 1.0, 1.056, 0.34, 0.34);
edgeGrime(0.78, 1.0, 1.056, 0.34, 0.34);
edgeGrime(1.95, 0.16, -5.944, 1.0, 0.34);
edgeGrime(-1.75, 0.18, -6.084, 1.0, 0.4);
edgeGrime(-2.7, 0.2, -14.094, 1.1, 0.44);

const sheenMat = new THREE.MeshBasicMaterial({ map: grimeTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.08, color: 0x9fb4c2 });
function sheen(x, z, w, d, op) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), sheenMat.clone());
  m.material.opacity = op === undefined ? 0.08 : op;
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.006, z); scene.add(m);
}
sheen(0, -7, 2.6, 26, 0.09);
sheen(2.9, -6, 1.2, 20, 0.06);
sheen(1.2, 5.2, 3.0, 4.5, 0.07);

/* the aisle floor: a worn walking path, and oil and water with real shapes */
await Y('texture:pathTex');
const pathTex = canvasTex(256, (ctx, s) => {
  for (let i = 0; i < 1400; i++) {
    const y = Math.random() * s;
    const cx = s / 2 + Math.sin(y / 24) * 14 + (Math.random() - 0.5) * 52;
    const r = 8 + Math.random() * 26;
    const g = ctx.createRadialGradient(cx, y, 0, cx, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.22)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, y, r, 0, 6.2832); ctx.fill();
  }
});
const pathMat = new THREE.MeshBasicMaterial({ map: pathTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.3, color: 0xaebfca });
[[1.6, -4, 1.9, 22], [3.05, -6, 1.5, 20], [1.35, 6.4, 1.7, 5]].forEach(([x, z, w, d]) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), pathMat);
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.0066, z); scene.add(m);
});
await Y('texture:stainTex');
const stainTex = canvasTex(256, (ctx, s) => {
  for (let i = 0; i < 30; i++) {
    const x = s / 2 + (Math.random() - 0.5) * s * 0.55, y = s / 2 + (Math.random() - 0.5) * s * 0.55;
    const r = 8 + Math.random() * 42;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(0,0,0,0.8)');
    g.addColorStop(0.55, 'rgba(0,0,0,0.42)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
  }
});
const oilMat = new THREE.MeshBasicMaterial({ map: stainTex, transparent: true, depthWrite: false, opacity: 0.55, color: 0x05070a });
const wetMat = new THREE.MeshBasicMaterial({ map: stainTex, transparent: true, depthWrite: false, opacity: 0.3, color: 0x0a1014 });
[[0.95, 2.6, 1.9, 1.4, 0.4], [2.5, -0.6, 1.5, 1.1, 1.9], [0.55, -4.2, 2.2, 1.6, 2.6], [3.3, -9.4, 1.6, 1.2, 1.1], [1.2, 5.6, 1.4, 1.0, 3.0]].forEach(([x, z, w, d, rot]) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), oilMat);
  m.rotation.x = -Math.PI / 2; m.rotation.z = rot; m.position.set(x, 0.0069, z); scene.add(m);
});
[[1.7, 1.4, 1.7, 1.2, 0.9], [2.9, -3.6, 1.3, 0.9, 2.2], [1.1, -8.0, 1.6, 1.1, 1.4]].forEach(([x, z, w, d, rot]) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), wetMat);
  m.rotation.x = -Math.PI / 2; m.rotation.z = rot; m.position.set(x, 0.0071, z); scene.add(m);
});

/* wall detail: skirting, conduit, junction boxes, patched panels, grime at the base */
const wallGrimeMat = new THREE.MeshBasicMaterial({ map: edgeTex, transparent: true, depthWrite: false, opacity: 0.75 });
[-1, 1].forEach(sd => {
  box(0.1, 0.22, 46, matDark, sd * (HALF - 0.06), 0.11, -9);
  for (let z = 2; z > -18; z -= 6.4) {
    box(0.16, 0.55, 0.42, matSteelDull, sd * (HALF - 0.12), 1.72, z);
    box(0.02, 0.4, 0.3, matDark, sd * (HALF - 0.21), 1.72, z);
  }
  box(0.07, 0.07, 46, matFrame, sd * (HALF - 0.09), 3.25, -9);
  for (let z = 4; z > -22; z -= 7.2) {
    box(0.05, 1.3, 0.05, matFrame, sd * (HALF - 0.09), 2.62, z);
    box(0.12, 0.22, 0.26, matDark, sd * (HALF - 0.12), 3.02, z);
  }
  [1.5, -11.5].forEach(z => box(0.02, 1.25, 2.8, matDark, sd * (HALF - 0.015), 2.3, z));
  const g = new THREE.Mesh(new THREE.PlaneGeometry(46, 1.5), wallGrimeMat);
  g.position.set(sd * (HALF - 0.012), 0.75, -9);
  g.rotation.y = sd > 0 ? -Math.PI / 2 : Math.PI / 2;
  scene.add(g);
});

await Y('lights');
/* ---------- lights ---------- */
scene.add(new THREE.HemisphereLight(0x8fa8b8, 0x3a3f43, 1.9));
scene.add(new THREE.AmbientLight(0x6a7480, 0.9));
const nearBounce = new THREE.PointLight(0xffb070, 4.0, 11, 2.0);
nearBounce.position.set(1.7, 1.5, 6.6); scene.add(nearBounce);
const warmA = new THREE.DirectionalLight(0xffe3bd, 1.5); warmA.position.set(1.2, 5.0, 5); scene.add(warmA);
warmA.castShadow = true;
warmA.shadow.mapSize.set(1024, 1024);
warmA.shadow.camera.left = -8; warmA.shadow.camera.right = 8;
warmA.shadow.camera.top = 6; warmA.shadow.camera.bottom = -6;
warmA.shadow.camera.near = 0.5; warmA.shadow.camera.far = 40;
warmA.shadow.bias = -0.0009; warmA.shadow.normalBias = 0.02;
warmA.target.position.set(0, 0.6, -8); scene.add(warmA.target);
const warmB = new THREE.DirectionalLight(0xffdcb0, 1.4); warmB.position.set(-1.4, 4.2, -6); scene.add(warmB);
const cool = new THREE.DirectionalLight(0xbcd8ea, 1.7); cool.position.set(0.6, 2.6, -22); scene.add(cool);
const frontFill = new THREE.DirectionalLight(0xffe8cf, 0.4); frontFill.position.set(2.4, 2.0, 9); scene.add(frontFill);
const backRim = new THREE.DirectionalLight(0xa9c9dd, 0.9); backRim.position.set(-2.6, 2.4, -18); scene.add(backRim);
const unitLight = new THREE.SpotLight(0xffe4c4, 34, 12, 0.85, 0.6, 1.4);
unitLight.position.set(1.6, 4.4, -4.2); unitLight.target.position.set(1.9, 0.9, -6.6);
scene.add(unitLight); scene.add(unitLight.target);
const packLight = new THREE.SpotLight(0xd8e8f4, 30, 13, 0.8, 0.6, 1.4);
packLight.position.set(-1.4, 4.2, -12.4); packLight.target.position.set(-2.7, 1.0, -14.6);
scene.add(packLight); scene.add(packLight.target);
const unitRim = new THREE.SpotLight(0xcfe4f2, 18, 10, 0.7, 0.7, 1.5);
unitRim.position.set(4.6, 2.8, -7.6); unitRim.target.position.set(1.9, 1.1, -6.4);
scene.add(unitRim); scene.add(unitRim.target);
const headRim = new THREE.SpotLight(0xcfe4f2, 12, 9, 0.8, 0.6, 1.6); headRim.position.set(3.2, 3.0, -1.5); headRim.target.position.set(0, 1.5, 0.9); scene.add(headRim); scene.add(headRim.target);
const labelLight = new THREE.SpotLight(0xfff4e6, 2.4, 8.5, 0.70, 0.95, 1.5);
labelLight.position.set(0.15, 2.80, -2.50); labelLight.target.position.set(0, 1.32, -1.60);
scene.add(labelLight); scene.add(labelLight.target);
const labelKick = new THREE.SpotLight(0xeef4ff, 1.2, 6.0, 0.55, 0.9, 1.6);
labelKick.position.set(-1.45, 1.70, -2.15); labelKick.target.position.set(0, 1.34, -1.60);
scene.add(labelKick); scene.add(labelKick.target);
if (RectAreaLightUniformsLib) {
  [3.4, -3.2, -9.5, -16].forEach((z, i) => {
    const a = new THREE.RectAreaLight(0xffe9cd, 13.0 - i * 1.2, 7.6, 1.5);
    a.position.set(0, CEIL - 0.45, z); a.lookAt(0, 0, z); scene.add(a);
  });
  const nearWarm = new THREE.RectAreaLight(0xffb877, 3.2, 3.2, 1.4);
  nearWarm.position.set(1.4, 2.6, 4.6); nearWarm.lookAt(1.0, 0.8, 3.2); scene.add(nearWarm);
  [1.2, -4.2, -9.6].forEach(z => {
    const p = new THREE.RectAreaLight(0xffe2bb, 5.0, 0.9, 2.6);
    p.position.set(0, 2.42, z); p.lookAt(0, 0, z); scene.add(p);
  });
  const door = new THREE.RectAreaLight(0xcfe4f2, 20.0, 3.6, 3.2);
  door.position.set(-0.3, 3.6, -20.3); door.lookAt(-0.3, 2.0, 6); scene.add(door);
}

/* haze sprites */
const hazeTex = radial([[0, 'rgba(255,232,200,0.55)'], [0.45, 'rgba(255,225,190,0.16)'], [1, 'rgba(255,220,180,0)']]);
const hazeMat = new THREE.SpriteMaterial({ map: hazeTex, transparent: true, blending: THREE.AdditiveBlending, opacity: 0.38, depthWrite: false });
[-2.5, 2.5].forEach(x => {
  for (let z = 3; z > -22; z -= 5) {
    const s = new THREE.Sprite(hazeMat); s.position.set(x, CEIL - 0.55, z); s.scale.set(2.6, 2.6, 1); scene.add(s);
  }
});

/* light spilling from the end opening */
const spillTex = radial([[0, 'rgba(214,236,248,0.45)'], [0.4, 'rgba(200,226,240,0.12)'], [1, 'rgba(190,220,238,0)']]);
const spill = new THREE.Sprite(new THREE.SpriteMaterial({ map: spillTex, transparent: true, blending: THREE.AdditiveBlending, opacity: 0.35, depthWrite: false }));
spill.position.set(0.5, 1.6, -19.8); spill.scale.set(6.5, 4.5, 1); scene.add(spill);

/* floor streaks */
await Y('texture:reflTex');
const reflTex = canvasTex(256, (ctx, s) => {
  const g = ctx.createLinearGradient(0, 0, s, 0);
  g.addColorStop(0, 'rgba(255,226,190,0)'); g.addColorStop(0.5, 'rgba(255,226,190,0.9)'); g.addColorStop(1, 'rgba(255,226,190,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
  const g2 = ctx.createLinearGradient(0, 0, 0, s);
  g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(0.5, 'rgba(0,0,0,0.55)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = g2; ctx.fillRect(0, 0, s, s);
});
const reflMat = new THREE.MeshBasicMaterial({ map: reflTex, transparent: true, blending: THREE.AdditiveBlending, opacity: 0.5, depthWrite: false });
// broken reflection: short segments under each strip instead of one unbroken band
[-2.5, 2.5].forEach(x => {
  let z = 7.5;
  while (z > -21) {
    const len = 0.7 + Math.random() * 1.9;
    const w = 0.5 + Math.random() * 0.55;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, len), reflMat.clone());
    p.material.opacity = 0.16 + Math.random() * 0.34;
    p.rotation.x = -Math.PI / 2;
    p.position.set(x + (Math.random() - 0.5) * 0.3, 0.012, z - len / 2);
    scene.add(p);
    z -= len + 0.5 + Math.random() * 1.5;
  }
});

scene.traverse(o => {
  if (o.isMesh || o.isInstancedMesh) { o.castShadow = true; o.receiveShadow = true; }
});
floor.receiveShadow = true;
floor.castShadow = false;

await Y('cinematic grade: coloured light in his palette');
/* ---------- cinematic grade: coloured light in his palette ---------- */
const amberKey = new THREE.SpotLight(0xffa860, 36, 17, 1.1, 0.72, 1.6);
amberKey.position.set(3.4, 3.1, 2.2); amberKey.target.position.set(-0.2, 1.0, -6.0);
scene.add(amberKey); scene.add(amberKey.target);
const steelRim = new THREE.SpotLight(0x86bcdd, 28, 19, 1.0, 0.78, 1.7);
steelRim.position.set(-3.6, 3.4, -3.4); steelRim.target.position.set(0.6, 1.1, -11.0);
scene.add(steelRim); scene.add(steelRim.target);
const farGlow = new THREE.PointLight(0xffc98a, 6.0, 14, 2.0);
farGlow.position.set(0, 2.6, -19.5); scene.add(farGlow);
const floorSpill = new THREE.PointLight(0xffb877, 3.4, 7.5, 2.0);
floorSpill.position.set(0.4, 0.9, -2.2); scene.add(floorSpill);

await Y('grade: light spill on the floor and in the air');
/* ---------- grade: light spill on the floor and in the air ---------- */
const spillWarm = radial([[0, 'rgba(255,176,104,.55)'], [.45, 'rgba(255,160,90,.18)'], [1, 'rgba(255,150,80,0)']]);
const spillCool = radial([[0, 'rgba(126,178,214,.45)'], [.45, 'rgba(110,165,205,.15)'], [1, 'rgba(100,160,200,0)']]);
function floorPool(x, z, r, tex, op) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r, r), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.012, z); scene.add(m);
}
floorPool(0.2, -1.6, 8.5, spillWarm, 0.78);
floorPool(-0.6, -11.0, 10.0, spillCool, 0.55);
floorPool(0.0, -18.0, 8.0, spillCool, 0.35);
const airTex = radial([[0, 'rgba(255,206,150,.42)'], [.5, 'rgba(255,190,130,.12)'], [1, 'rgba(255,180,120,0)']]);
const airMat = new THREE.SpriteMaterial({ map: airTex, transparent: true, blending: THREE.AdditiveBlending, opacity: 0.5, depthWrite: false, toneMapped: false });
[[0.1, 1.9, 0.6, 5.0], [-0.4, 2.1, -7.5, 6.0], [0.3, 2.4, -15.5, 7.0]].forEach(([x, y, z, sc]) => {
  const sp = new THREE.Sprite(airMat.clone()); sp.position.set(x, y, z); sp.scale.set(sc, sc, 1); scene.add(sp);
});

await Y('bloom');
/* ---------- bloom ---------- */
let composer = null, bloomPass = null;
if (EffectComposer && RenderPass && UnrealBloomPass) {
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.24, 0.5, 0.9);
  composer.addPass(bloomPass);
  if (OutputPass) composer.addPass(new OutputPass());
  window.__stats = Object.assign(window.__stats || {}, { bloom: true });
}

await Y('wall and steel spill');
/* ---------- wall and steel spill ---------- */
const washWarm = radial([[0, 'rgba(255,196,130,.8)'], [.5, 'rgba(255,182,110,.24)'], [1, 'rgba(255,170,100,0)']]);
const washCool = radial([[0, 'rgba(120,178,214,.8)'], [.5, 'rgba(100,160,200,.25)'], [1, 'rgba(90,150,190,0)']]);
function wallWash(x, y, z, w, h, tex, op, ry) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  m.position.set(x, y, z); m.rotation.y = ry; scene.add(m);
}
wallWash(-HALF + 0.05, 2.1, -1.6, 13.0, 5.2, washWarm, 0.26, Math.PI / 2);
wallWash(HALF - 0.05, 2.2, -7.0, 10.0, 4.6, washCool, 0.30, -Math.PI / 2);
wallWash(-HALF + 0.05, 2.4, -14.0, 9.0, 4.2, washCool, 0.26, Math.PI / 2);
wallWash(HALF - 0.05, 2.0, 2.0, 10.0, 4.6, washWarm, 0.22, -Math.PI / 2);


await Y('variant A: case screens standing on the line');
/* ---------- variant A: case screens standing on the line ---------- */
const screens = [];
const screenGlowTex = radial([[0, 'rgba(224,238,244,.55)'], [.45, 'rgba(196,220,232,.18)'], [1, 'rgba(186,210,228,0)']]);
const CASES = [
  { n: '01', name: 'سان بيتر' },
  { n: '02', name: 'القائمة البيضاء' },
  { n: '03', name: 'Royal Suite' },
  { n: '04', name: 'OSHA' }
];
const plateTex = [];
function drawPlate(i) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 640;
  const g = c.getContext('2d');
  const cs = CASES[i];
  g.fillStyle = '#0a1115'; g.fillRect(0, 0, 1024, 640);
  const grd = g.createLinearGradient(0, 0, 0, 640);
  grd.addColorStop(0, 'rgba(46,74,84,.55)'); grd.addColorStop(.55, 'rgba(12,22,27,.2)'); grd.addColorStop(1, 'rgba(6,12,15,.85)');
  g.fillStyle = grd; g.fillRect(0, 0, 1024, 640);
  g.textBaseline = 'alphabetic';
  // top small-caps label
  g.fillStyle = 'rgba(226,232,230,.55)';
  g.font = '500 26px "IBM Plex Sans Arabic", "Cairo", sans-serif';
  g.direction = 'rtl'; g.textAlign = 'right';
  g.fillText('سابقة الأعمال', 984, 74);
  // big number
  g.direction = 'ltr'; g.textAlign = 'left';
  g.fillStyle = 'rgba(240,242,238,.92)';
  g.font = '600 190px "IBM Plex Sans Arabic", "Cairo", sans-serif';
  g.fillText(cs.n, 64, 300);
  // gold hairline
  g.fillStyle = '#c99a45'; g.fillRect(64, 344, 132, 3);
  // case name
  const arabic = /[\u0600-\u06FF]/.test(cs.name);
  g.direction = arabic ? 'rtl' : 'ltr';
  g.textAlign = 'left';
  g.fillStyle = '#f2f4f0';
  g.font = '600 84px "IBM Plex Sans Arabic", "Cairo", sans-serif';
  g.fillText(cs.name, 64, 470);
  // bottom hairline
  g.fillStyle = 'rgba(226,232,230,.18)'; g.fillRect(64, 560, 896, 1);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
CASES.forEach((c, i) => plateTex.push(drawPlate(i)));
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {
  plateTex.forEach((t, i) => { const n = drawPlate(i); if (plateTex[i] && plateTex[i].dispose) plateTex[i].dispose(); plateTex[i] = n; });
  setStep(caseStep);
});
function addScreen(x, z, yaw, w) {
  const h = w * 0.625;
  const g = new THREE.Group();
  g.position.set(x, 0, z); g.rotation.y = yaw; scene.add(g);
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 0.08), matFrame);
  post.position.set(0, 0.52, -0.06); g.add(post);
  const base = new THREE.Mesh(new THREE.BoxGeometry(w * 0.5, 0.05, 0.42), matDark);
  base.position.set(0, 0.03, 0); g.add(base);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.07, h + 0.07, 0.05), matFrame);
  frame.position.set(0, 1.05 + h / 2, 0); g.add(frame);
  const mat = new THREE.MeshBasicMaterial({ color: 0xeef2ef, toneMapped: false });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  face.position.set(0, 1.05 + h / 2, 0.031); g.add(face);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(w * 3.0, h * 3.6), new THREE.MeshBasicMaterial({ map: screenGlowTex, transparent: true, opacity: .42, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  glow.position.set(0, 1.05 + h / 2, -0.02); g.add(glow);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(w * 3.4, w * 3.4), new THREE.MeshBasicMaterial({ map: screenGlowTex, transparent: true, opacity: .26, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.014, 0.55); g.add(pool);
  screens.push({ g, face, mat, slot: screens.length });
}
addScreen(-1.82, 1.0, 0.12, 1.55);
addScreen(-1.62, -6.6, 0.26, 1.25);
addScreen(-1.35, -13.2, 0.16, 1.05);
let caseStep = 0;
function setStep(s) {
  caseStep = s;
  screens.forEach((sc, i) => { sc.mat.map = plateTex[(s + i) % plateTex.length]; sc.mat.needsUpdate = true; });
}
setStep(0);
function updateScreens() {
  const k = Math.min(1, (window.scrollY || 0) / (window.innerHeight * 0.45));
  const st = Math.min(CASES.length - 1, Math.floor(k * CASES.length));
  if (st !== caseStep) setStep(st);
}
window.addEventListener('scroll', updateScreens, { passive: true });

await Y('layout');
/* ---------- layout ---------- */
let wide = true;
function layout() {
  const w = window.innerWidth, h = window.innerHeight;
  wide = w >= 880;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, wide ? 2 : 1.35));
  renderer.setSize(w, h, false);
  if (composer) composer.setSize(w, h);
  if (bloomPass) bloomPass.strength = wide ? 0.24 : 0.12;
  camera.aspect = w / h;
  if (wide) {
    camera.fov = 40;
    camera.position.set(1.72, 1.86, 8.6);
    camera.lookAt(-0.5, 1.04, -9);
  } else {
    camera.fov = 50;
    camera.position.set(0.3, 1.92, 8.4);
    camera.lookAt(-0.3, 0.82, -12);
  }
  window.__scene = scene; window.__cam = camera; window.__THREE = THREE;
camera.updateProjectionMatrix();
  window.__stats = Object.assign(window.__stats || {}, { dpr: renderer.getPixelRatio(), wide });
}
window.addEventListener('resize', layout, { passive: true });
window.addEventListener('orientationchange', () => setTimeout(layout, 120), { passive: true });
layout();

const heroCopyEl = document.querySelector('.hero-copy');
function fadeHero() {
  if (!heroCopyEl) return;
  const k = Math.min(1, (window.scrollY || 0) / (window.innerHeight * 0.42));
  heroCopyEl.style.opacity = (1 - k).toFixed(3);
}
window.addEventListener('scroll', fadeHero, { passive: true });
fadeHero();

await Y('slow dolly drift');
/* ---------- slow dolly drift ---------- */
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clock = new THREE.Clock();
let lastDt = 0.016;
let frames = 0, fpsT = performance.now(), running = true, lowWin = 0;
window.__stats = window.__stats || {};
document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) clock.getDelta(); });
const camBase = new THREE.Vector3(), lookBase = new THREE.Vector3();
const ST_W = new THREE.Vector3(0.55, 1.58, -2.2), ST_L = new THREE.Vector3(-0.45, 1.16, -12.5);
const ST_PW = new THREE.Vector3(0.25, 1.66, -1.4), ST_PL = new THREE.Vector3(-0.2, 1.05, -13.5);
const ST3_W = new THREE.Vector3(0.68, 1.47, -3.69), ST3_L = new THREE.Vector3(0.0, 1.19, -1.60);
const ST3_PW = new THREE.Vector3(0.91, 1.44, -4.41), ST3_PL = new THREE.Vector3(0.0, 1.17, -1.60);

await Y('client marks band on the first screen');
/* ---------- client marks band on the first screen ---------- */
function buildMarksRow() {
  const row = document.getElementById('marksRow');
  if (!row || !atlasReady) return;
  row.innerHTML = '';
  MARKS.forEach(m => {
    const h = 108, w = Math.max(8, Math.round(h * (m.nw / m.nh)));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.drawImage(atlasImg, m.c * ACELL + (ACELL - m.nw) / 2, m.r * ACELL + (ACELL - m.nh) / 2, m.nw, m.nh, 0, 0, w, h);
    const cell = document.createElement('span');
    cell.className = 'mk';
    cell.style.aspectRatio = (m.nw / m.nh).toFixed(3);
    const img = new Image();
    img.alt = '';
    img.src = c.toDataURL('image/png');
    cell.appendChild(img);
    row.appendChild(cell);
  });
}
const FREEZE = parseFloat(new URLSearchParams(location.search).get('freeze') || '0');
const STILL = new URLSearchParams(location.search).has('still');
const T0 = performance.now();
if (STILL) {                     // deterministic frame for review stills
  const hold = [P_READ, P_READ + 3.2, P_READ + 6.2, P_READ + 9.2];
  products.forEach((p, i) => { p.z = hold[i % hold.length]; p.g.position.z = p.z; p.sh.position.z = p.z; p.hold = 1e12; p.tipT = 0; });
}
function frame() {
  requestAnimationFrame(frame);
  if (!running) return;
  updateScreens();
  {
    const now = window.__sim ? window.__sim.t : (STILL ? T0 : (FREEZE ? T0 + Math.min(performance.now() - T0, FREEZE * 1000) : performance.now()));
    let d = Math.min(0.06, (now - (window.__prevT || now - 16)) / 1000);
    if (window.__sim) { d = window.__sim.dt; window.__sim.dt = 0; }
    window.__prevT = now;
    for (const p of products) {
      if (p.hold > now) continue;
      if (p.hold && p.hold <= now) { p.hold = 0; p.tipT = now; }
      p.z -= P_SPEED * d;
      if (!p.done && p.z <= P_READ) { p.done = true; p.hold = now + P_PAUSE * 1000; }
      if (p.z <= P_END) {
        p.z = P_START; p.done = false; p.hold = 0; p.tipT = 0;
        p.mi = (p.mi + 5) % MARKS.length; paintPlate(p, p.mi);
      }
      const tk = p.tipT ? Math.min(1, (now - p.tipT) / 560) : 0;
      const te = tk * tk * (3 - 2 * tk);
      p.rig.rotation.x = te * Math.PI / 2;
      p.rig.position.y = BELT_TOP + (CARD_T / 2 + 0.003) * te;
      p.g.position.z = p.z;
      p.sh.position.z = p.z;
    }
  }
  clock.getDelta();
  const t = clock.elapsedTime;

  if (!reduce) {
    if (wide) { camBase.set(1.72, 1.86, 8.6); lookBase.set(-0.5, 1.04, -9); }
    else { camBase.set(0.3, 1.92, 8.4); lookBase.set(-0.3, 0.82, -12); }
    // two-screen scroll: dolly from the hero viewpoint down the hall to the head of the line
    const raw = (window.scrollY || 0) / Math.max(1, window.innerHeight);
    const s1 = Math.max(0, Math.min(1, raw)), s2 = Math.max(0, Math.min(1, raw - 1));
    const e1 = s1 * s1 * (3 - 2 * s1), e2 = s2 * s2 * (3 - 2 * s2);
    if (wide) {
      camBase.lerp(ST_W, e1); lookBase.lerp(ST_L, e1);
      camBase.lerp(ST3_W, e2); lookBase.lerp(ST3_L, e2);
    } else {
      camBase.lerp(ST_PW, e1); lookBase.lerp(ST_PL, e1);
      camBase.lerp(ST3_PW, e2); lookBase.lerp(ST3_PL, e2);
    }
    const dr = 1 - 0.82 * e2;   // hold the marks camera steady so the parked card stays square
    camera.position.set(camBase.x + Math.sin(t * 0.055) * 0.14 * dr, camBase.y + Math.sin(t * 0.043 + 1.1) * 0.03, camBase.z + Math.sin(t * 0.05) * 0.34 * dr);
    camera.lookAt(lookBase.x + Math.sin(t * 0.037) * 0.1 * dr, lookBase.y, lookBase.z);
  }
  { const __t = performance.now();
  if (composer) composer.render(); else renderer.render(scene, camera);
  if (!window.__FR) { window.__FR = 1; (window.__PH = window.__PH || []).push(['FIRST-RENDER', Math.round(performance.now() - __t)]); } }

  frames++;
  const nowMs = performance.now();
  if (nowMs - fpsT >= 500) {
    window.__stats.fps = Math.round(frames * 1000 / (nowMs - fpsT));
    window.__stats.calls = renderer.info.render.calls;
    window.__stats.tris = renderer.info.render.triangles;
    lowWin = (frames >= 4 && window.__stats.fps && window.__stats.fps < 24) ? lowWin + 1 : 0;
    if (lowWin >= 4 && !(window.__KHATWA && window.__KHATWA.forced)) {
      lowWin = 0; running = false;
      if (window.__KHATWA && window.__KHATWA.downgrade) window.__KHATWA.downgrade();
    }
    frames = 0; fpsT = nowMs;
  }
}
/* progressive warm-up: shader programs compile as objects appear, in slices,
   so no single frame freezes the page */
try {
  updateScreens();
  const __warm = scene.children.slice();
  __warm.forEach(o => { o.visible = false; });
  /* capped: at most 12 slices, so the total warm-up work stays bounded on weak devices */
  const __B = Math.max(1, Math.ceil(__warm.length / 12));
  for (let i = 0; i < __warm.length; i += __B) {
    for (let k = i; k < Math.min(i + __B, __warm.length); k++) __warm[k].visible = true;
    try { renderer.render(scene, camera); } catch (e) {}
    await Y('warm:' + Math.min(i + __B, __warm.length) + '/' + __warm.length);
  }
  __warm.forEach(o => { o.visible = true; });
  if (composer) { try { composer.render(); } catch (e) {} await Y('warm:composer'); }
} catch (e) {}
(window.__PH = window.__PH || []).push(['loop-start', Math.round(performance.now() - __T0)]);
frame();

if (new URLSearchParams(location.search).has('fps')) {
  const badge = document.createElement('div');
  badge.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:99;font:12px/1.5 ui-monospace,monospace;color:#c99a45;background:rgba(0,0,0,.65);padding:5px 9px;border-radius:7px;letter-spacing:.04em';
  document.body.appendChild(badge);
  setInterval(() => { const s = window.__stats || {}; badge.textContent = (s.fps || 0) + ' fps / ' + (s.calls || 0) + ' draws / ' + ((s.tris || 0) / 1000).toFixed(1) + 'k tris'; }, 400);
}


})();
