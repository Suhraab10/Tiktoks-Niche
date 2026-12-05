// Video 14 „Zug vs. Gegenstände“ (Three.js) – reine Funktion der Timeline-Zeit t.
// Einheiten: Meter. Gleis entlang x, Zug fährt in +x. Das jeweilige Objekt steht bei x≈0 auf dem Gleis.
import * as THREE from "./lib/three.module.min.js";
import { RoundedBoxGeometry } from "./lib/addons/RoundedBoxGeometry.js";
import { EffectComposer } from "./lib/addons/EffectComposer.js";
import { RenderPass } from "./lib/addons/RenderPass.js";
import { UnrealBloomPass } from "./lib/addons/UnrealBloomPass.js";
import { ShaderPass } from "./lib/addons/ShaderPass.js";
import { OutputPass } from "./lib/addons/OutputPass.js";
import { RoomEnvironment } from "./lib/addons/RoomEnvironment.js";
import { T } from "./timing.js";

const W = 1080, H = 1920, DURATION = T.ende;
const canvas = document.getElementById("film-canvas");
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = (i, s = 1) => mulberry32(i * 9301 + s * 49297)();
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const eio = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function canvasTex(w, h, draw, rep) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }

// ---------- Renderer + Post ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const pmrem = new THREE.PMREMGenerator(renderer); const ENV = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(50, W / H, 0.05, 6000);
const scene = new THREE.Scene(); scene.environment = ENV; scene.environmentIntensity = 0.35;
const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.32, 0.4, 0.97); composer.addPass(bloom);
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, vig: { value: 0.4 }, grain: { value: 0.01 }, time: { value: 0 }, rgb: { value: 0 }, tear: { value: 0 }, flash: { value: 0 }, flashCol: { value: new THREE.Color(1, 0.97, 0.9) }, sat: { value: 1.1 }, warm: { value: 0.04 }, dark: { value: 0 }, lines: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vig, grain, time, rgb, tear, flash, sat, warm, dark, lines; uniform vec3 flashCol; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time*37.1) * 43758.5453); }
    float hl(float y){ return fract(sin(floor(y)*91.7 + floor(time*24.)*13.1)*43758.5); }
    void main(){ vec2 uv=vUv; float band=hl(uv.y*28.); uv.x += tear*(band>0.7 ? (band-0.7)*1.6-0.2 : 0.)*0.5;
      vec3 c; c.r=texture2D(tDiffuse,uv+vec2(rgb*0.012,0.)).r; c.g=texture2D(tDiffuse,uv).g; c.b=texture2D(tDiffuse,uv-vec2(rgb*0.012,0.)).b;
      float l=dot(c,vec3(0.299,0.587,0.114)); c=mix(vec3(l),c,sat); c=mix(c, c*vec3(1.2,0.97,0.78), warm);
      c *= 1. - lines*0.35*step(0.5, fract(vUv.y*240. + time*30.));
      vec2 d=vUv-.5; d.x*=.62; c*=mix(1.,smoothstep(.8,.2,length(d)),vig);
      c += (h(vUv*1000.)-.5)*grain; c*=1.-dark; c=mix(c, flashCol, clamp(flash,0.,1.)); gl_FragColor=vec4(c,1.); }` });
composer.addPass(grade); composer.addPass(new OutputPass());

// ---------- Helfer ----------
const matCache = new Map();
function M(color, o = {}) { const k = color + JSON.stringify(o); if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o })); return matCache.get(k); }
function GLOWM(color, k = 3) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: false }); }
function mesh(g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; }
const box = (w, h, d, m, r = 0) => mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), m);
const sph = (r, m, s = 32) => mesh(new THREE.SphereGeometry(r, s, Math.max(12, s * 0.75)), m);
const cyl = (a, b, h, m, s = 24) => mesh(new THREE.CylinderGeometry(a, b, h, s), m);
const glowTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,255,255,.5)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const smokeTex = canvasTex(256, 256, (c) => { const r = mulberry32(7); for (let i = 0; i < 60; i++) { const x = 128 + (r() - 0.5) * 120, y = 128 + (r() - 0.5) * 120, rad = 30 + r() * 60; const g = c.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, "rgba(255,255,255,.22)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); } });
function glow(color, size, op = 1) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.scale.set(size, size, 1); return s; }

// ---------- Welt ----------
const sky = new THREE.Mesh(new THREE.SphereGeometry(5000, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: canvasTex(16, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#2f6fc4"); g.addColorStop(0.42, "#7fb3e6"); g.addColorStop(0.5, "#dfe9ee"); g.addColorStop(1, "#dfe9ee"); c.fillStyle = g; c.fillRect(0, 0, w, h); }) }));
scene.add(sky); scene.fog = new THREE.Fog("#cfe0ea", 250, 1800);
const sun = new THREE.DirectionalLight("#fff2dc", 3.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 400 }); scene.add(sun, sun.target);
scene.add(new THREE.HemisphereLight("#cfe6ff", "#5a6a3a", 1.1));
function sunAt(cx, cz) { sun.position.set(cx - 60, 110, cz + 80); sun.target.position.set(cx, 0, cz); sun.target.updateMatrixWorld(); }
const grassTex = canvasTex(512, 512, (c, w, h) => { c.fillStyle = "#5f8a3a"; c.fillRect(0, 0, w, h); const r = mulberry32(3); for (let i = 0; i < 9000; i++) { c.fillStyle = `hsl(${85 + r() * 30},${35 + r() * 25}%,${25 + r() * 22}%)`; c.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 5); } }, [400, 400]);
const ground = mesh(new THREE.PlaneGeometry(8000, 8000), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.castShadow = false; scene.add(ground);
const gravelTex = canvasTex(512, 256, (c, w, h) => { c.fillStyle = "#6e6a64"; c.fillRect(0, 0, w, h); const r = mulberry32(5); for (let i = 0; i < 6000; i++) { const g = 70 + r() * 90; c.fillStyle = `rgb(${g + 10},${g + 6},${g})`; c.beginPath(); c.arc(r() * w, r() * h, 1.5 + r() * 3.5, 0, 7); c.fill(); } }, [600, 1]);
const ballast = mesh(new THREE.CylinderGeometry(1.9, 2.7, 0.5, 4, 1, false, Math.PI / 4), new THREE.MeshStandardMaterial({ map: gravelTex, roughness: 1 }));
ballast.geometry.rotateY(0); ballast.scale.set(1, 1, 1);
{ const g = new THREE.BoxGeometry(3000, 0.5, 4.2); const b = mesh(g, new THREE.MeshStandardMaterial({ map: gravelTex, roughness: 1 }), 0, 0.25, 0); b.castShadow = false; scene.add(b); }
const RAIL_Y = 0.82, GAUGE = 0.7175;
for (const z of [-GAUGE, GAUGE]) { const r = box(3000, 0.16, 0.08, M("#8d8f93", { metalness: 0.85, roughness: 0.3 })); r.position.set(0, RAIL_Y - 0.08, z); scene.add(r); const f = box(3000, 0.04, 0.16, M("#4a3a30", { metalness: 0.5, roughness: 0.8 })); f.position.set(0, RAIL_Y - 0.15, z); scene.add(f); }
{ const n = 2400, im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 0.17, 2.6), M("#8a8580", { roughness: 0.95 }), n); const m4 = new THREE.Matrix4(); for (let i = 0; i < n; i++) { m4.makeTranslation(-780 + i * 0.65, 0.56, 0); im.setMatrixAt(i, m4); } im.receiveShadow = true; im.castShadow = true; scene.add(im); }
// Oberleitungsmasten
{ const poles = new THREE.Group(); for (let i = -14; i <= 14; i++) { const x = i * 55 + 20; const p = cyl(0.14, 0.18, 7.5, M("#9aa0a6", { metalness: 0.6, roughness: 0.4 })); p.position.set(x, 3.75, -3.6); const a = box(0.12, 0.12, 3.8, M("#9aa0a6", { metalness: 0.6 })); a.position.set(x, 6.9, -1.8); poles.add(p, a); }
  const wire = box(3000, 0.03, 0.03, M("#3a3a3a")); wire.position.set(0, 6.6, 0); poles.add(wire); scene.add(poles); }
// Bäume, Büsche, Hügel
{ const r = mulberry32(11), n = 520; const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25, 0.35, 3, 8), M("#6a4a32"), n), crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.6, 1), M("#3f7a32", { flatShading: true }), n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const side = r() < 0.5 ? -1 : 1, z = side * (14 + Math.pow(r(), 1.6) * 260), x = -900 + r() * 1800, s = 0.8 + r() * 1.3; m4.compose(V(x, 1.5 * s, z), q, V(s, s, s)); trunk.setMatrixAt(i, m4); m4.compose(V(x, (3 + 2) * s, z), q.setFromEuler(new THREE.Euler(r(), r() * 6, r())), V(s, s * (1 + r() * 0.5), s)); crown.setMatrixAt(i, m4); crown.setColorAt(i, c.setHSL(0.25 + r() * 0.08, 0.45, 0.25 + r() * 0.12)); q.identity(); }
  trunk.castShadow = crown.castShadow = true; scene.add(trunk, crown);
  for (let i = 0; i < 14; i++) { const h = sph(1, M("#6f9a4a", { roughness: 1 }), 24); h.scale.set(250 + r() * 300, 50 + r() * 70, 200 + r() * 200); h.position.set(-1500 + i * 230, -10, (i % 2 ? 1 : -1) * (700 + r() * 600)); h.castShadow = false; scene.add(h); }
}

// ---------- Hochgeschwindigkeitszug (vorne bei lokalem x=0, nach hinten -x) ----------
const TRAIN = new THREE.Group(); scene.add(TRAIN);
{ const white = M("#dfe2e6", { metalness: 0.3, roughness: 0.35 }), red = M("#d42a2a", { metalness: 0.2, roughness: 0.3 }), glass = M("#0d1620", { metalness: 0.9, roughness: 0.08 }), dark = M("#26292e", { roughness: 0.7 });
  const nose = sph(1, white, 48); nose.scale.set(8, 1.75, 1.55); nose.position.set(-8, 2.85, 0); TRAIN.add(nose);
  const lower = sph(1, red, 48); lower.scale.set(8.05, 0.75, 1.57); lower.position.set(-8, 1.85, 0); TRAIN.add(lower);
  const wind = sph(1, glass, 48); wind.scale.set(5.6, 1.3, 1.42); wind.position.set(-8.8, 3.35, 0); TRAIN.add(wind);
  const body = box(78, 3.5, 3.1, white, 0.6); body.position.set(-7 - 39, 2.85, 0); TRAIN.add(body);
  const stripe = box(78, 0.35, 3.14, red); stripe.position.set(-46, 2.05, 0); TRAIN.add(stripe);
  const skirt = box(84, 0.6, 2.9, dark); skirt.position.set(-44, 1.15, 0); TRAIN.add(skirt);
  for (let k = 0; k < 3; k++) { const gap = box(0.5, 3.6, 3.16, dark); gap.position.set(-14 - k * 26, 2.85, 0); TRAIN.add(gap); }
  for (let i = 0; i < 34; i++) { if (i % 11 === 0) continue; const w = box(1.5, 0.75, 3.14, glass, 0.12); w.position.set(-16 - i * 2.05, 3.45, 0); TRAIN.add(w); }
  for (const z of [-0.72, 0.72]) { const hl = sph(0.17, GLOWM("#fff6d8", 6), 16); hl.position.set(-1.9, 2.05, z * 0.85); TRAIN.add(hl); const g = glow("#fff3cf", 0.9, 0.7); g.position.set(-1.8, 2.05, z * 0.85); TRAIN.add(g); }
  for (const x of [-5, -12, -18, -31, -38, -44, -57, -64, -70]) for (const z of [-GAUGE, GAUGE]) { const w = cyl(0.46, 0.46, 0.14, M("#3a3a3e", { metalness: 0.8, roughness: 0.4 }), 20); w.rotation.x = Math.PI / 2; w.position.set(x, 1.28, z); TRAIN.add(w); }
  const pant = box(0.12, 1.2, 0.12, dark); pant.position.set(-30, 5.1, 0); pant.rotation.z = 0.5; const pant2 = box(1.6, 0.1, 0.2, dark); pant2.position.set(-30.3, 5.7, 0); TRAIN.add(pant, pant2);
  const logo = box(6, 0.5, 3.12, M("#b8bcc4", { metalness: 0.6, roughness: 0.3 })); logo.position.set(-25, 4.25, 0); TRAIN.add(logo);
}
const TV = 58; // m/s ≈ 210 km/h
// ---------- Objekte ----------
const OBJ = {};
function grp(name) { const g = new THREE.Group(); g.visible = false; scene.add(g); OBJ[name] = g; return g; }
// Stein
{ const g = grp("stone"); const s = mesh(new THREE.DodecahedronGeometry(0.2, 1), M("#8a8378", { roughness: 0.95, flatShading: true })); s.scale.set(1.2, 0.8, 1); s.position.set(0, RAIL_Y + 0.09, GAUGE); g.add(s); g.userData.parts = [{ m: s, size: 0.13 }]; }
// PS5 (generische weiße Konsole, quer über der Schiene liegend)
{ const g = grp("ps5"); const parts = []; const wh = M("#e8e9ec", { roughness: 0.5 }), bk = M("#121318", { roughness: 0.4, metalness: 0.2 }), blue = GLOWM("#3d7bff", 4);
  const add = (m) => { g.add(m); parts.push({ m, size: 0.12 }); return m; };
  // Kern
  for (let i = 0; i < 4; i++) add(box(0.09, 0.09, 0.36, bk, 0.01)).position.set(-0.045 + (i % 2) * 0.09, RAIL_Y + 0.05 + Math.floor(i / 2) * 0.0, GAUGE + (i < 2 ? -0.09 : 0.09));
  // Weiße Seitenplatten in Scherben
  for (let s = 0; s < 2; s++) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const p = add(box(0.13, 0.012, 0.15, wh, 0.004)); p.position.set(-0.13 + i * 0.13, RAIL_Y + (s ? 0.112 : 0.002), GAUGE - 0.075 + j * 0.15); }
  const strip = add(box(0.39, 0.01, 0.01, blue)); strip.position.set(0, RAIL_Y + 0.105, GAUGE + 0.19);
  const st = add(box(0.39, 0.1, 0.012, bk)); st.position.set(0, RAIL_Y + 0.055, GAUGE + 0.185);
  g.userData.parts = parts; }
// Kleinwagen (quer über den Gleisen, Front zeigt +z)
const CAR = grp("car"); { const yel = M("#ffcc1a", { metalness: 0.4, roughness: 0.25 }), glass = M("#1b2a36", { metalness: 0.9, roughness: 0.05 }), blk = M("#1a1a1c");
  const body = new THREE.Group(); CAR.add(body); body.position.set(0, 0.62, 0);
  body.add(box(1.7, 0.72, 3.7, yel, 0.18)); body.children[0].position.y = 0.55;
  const cab = box(1.55, 0.62, 2.0, yel, 0.22); cab.position.set(0, 1.12, -0.2); body.add(cab);
  for (const [x, z, w, d] of [[0, 1.13, 1.42, 0.05], [0.79, 1.13, 0.05, 1.7], [-0.79, 1.13, 0.05, 1.7]]) { const gl = box(w, 0.46, d, glass); gl.position.set(x, 1.15, x === 0 ? 0.81 : -0.2); body.add(gl); }
  for (const x of [-0.85, 0.85]) for (const z of [-1.2, 1.2]) { const w = cyl(0.33, 0.33, 0.24, blk, 20); w.rotation.z = Math.PI / 2; w.position.set(x, 0.33, z); body.add(w); }
  for (const x of [-0.55, 0.55]) { const l = sph(0.1, GLOWM("#fff2c8", 2), 12); l.position.set(x, 0.65, 1.85); body.add(l); }
  CAR.userData.body = body; }
// Privatjet (Nase zeigt -x zum Zug, Flügel quer über das Gleis)
const JET = grp("jet"); { const wh = M("#f6f7f9", { metalness: 0.3, roughness: 0.25 }), gr = M("#9aa3ad", { metalness: 0.6, roughness: 0.3 }), glass = M("#0b141c", { metalness: 0.9, roughness: 0.05 }), gold = M("#c9a24a", { metalness: 0.8, roughness: 0.3 });
  const P = {}; const part = (name, ...ms) => { const g = new THREE.Group(); ms.forEach((m) => g.add(m)); JET.add(g); P[name] = g; return g; };
  const Y = 2.3; const fus = (x0, x1) => { const c = cyl(1.05, 1.05, x1 - x0, wh, 36); c.rotation.z = Math.PI / 2; c.position.set((x0 + x1) / 2, Y, 0); return c; };
  const nose = sph(1, wh, 40); nose.scale.set(3.2, 1.05, 1.05); nose.position.set(-6.5, Y, 0); const cw = sph(1, glass, 40); cw.scale.set(0.9, 0.3, 0.8); cw.position.set(-8.5, Y + 0.62, 0);
  const st1 = box(6.8, 0.12, 2.12, gold); st1.position.set(-3, Y - 0.25, 0);
  part("nose", nose, cw, fus(-6.6, -3.2));
  const front = fus(-3.2, 1.5), rear = fus(1.5, 5.8);
  const wins = (x0, x1) => { const out = []; for (let x = x0; x < x1; x += 0.85) for (const z of [-1.03, 1.03]) { const w = box(0.4, 0.42, 0.05, glass, 0.08); w.position.set(x, Y + 0.25, z); out.push(w); } return out; };
  part("front", front, ...wins(-2.8, 1.3), st1);
  const tail = cyl(1.05, 0.35, 3.4, wh, 30); tail.rotation.z = -Math.PI / 2; tail.position.set(7.5, Y + 0.25, 0);
  const fin = box(2.6, 3.2, 0.18, wh, 0.05); fin.position.set(8.2, Y + 2.0, 0); fin.rotation.z = -0.45; const hst = box(1.6, 0.1, 5.2, wh, 0.04); hst.position.set(9.0, Y + 3.5, 0);
  part("rear", rear, ...wins(1.7, 5.2)); part("tail", tail, fin, hst);
  for (const s of [-1, 1]) { const wg = box(2.6, 0.18, 7.2, wh, 0.06); wg.position.set(1.6, Y - 0.55, s * 4.4); wg.rotation.y = s * -0.32; const tip = box(0.8, 0.9, 0.12, wh); tip.position.set(2.8, Y - 0.1, s * 7.9); part("wing" + s, wg, tip);
    const eng = cyl(0.55, 0.5, 2.6, gr, 24); eng.rotation.z = Math.PI / 2; eng.position.set(5.6, Y + 0.6, s * 1.75); const pyl = box(0.8, 0.2, 0.6, wh); pyl.position.set(5.6, Y + 0.45, s * 1.25); part("eng" + s, eng, pyl); }
  for (const [x, z] of [[-5, 0], [1.6, -1.6], [1.6, 1.6]]) { const l = cyl(0.08, 0.08, 1.1, gr, 10); l.position.set(x, Y - 1.4, z); const w = cyl(0.3, 0.3, 0.2, M("#1a1a1c"), 16); w.rotation.x = Math.PI / 2; w.position.set(x, 0.85, z); part("gear" + x + z, l, w); }
  JET.userData.P = P; }

// ---------- Trümmer-Physik (vorberechnet, deterministisch) ----------
const groundY = (z) => (Math.abs(z) < 2.1 ? 0.5 : 0);
function simulate(p0, v0, w0, r, seed) {
  const out = [], p = p0.clone(), v = v0.clone(), q = new THREE.Quaternion(), w = w0.clone(), dq = new THREE.Quaternion(), dt = 1 / 240;
  for (let i = 0; i < 240 * 9; i++) {
    v.y -= 9.81 * dt; v.multiplyScalar(1 - 0.12 * dt); p.addScaledVector(v, dt);
    const gy = groundY(p.z) + r; if (p.y < gy) { p.y = gy; if (v.y < 0) v.y = -v.y * 0.28; v.x *= 0.82; v.z *= 0.82; w.multiplyScalar(0.8); }
    const a = w.length(); if (a > 1e-4) { dq.setFromAxisAngle(w.clone().normalize(), a * dt); q.premultiply(dq); }
    if (i % 4 === 0) out.push([p.clone(), q.clone()]);
  }
  return out;
}
function sample(tr, tau) { const f = clamp(tau * 60, 0, tr.length - 1.001), i = Math.floor(f), u = f - i; return [tr[i][0].clone().lerp(tr[i + 1][0], u), tr[i][1].clone().slerp(tr[i + 1][1], u)]; }
// Teile: { obj(Group/Mesh), base(Position/Quaternion), hit(Zeitversatz), tr(Trajektorie relativ) }
function prepParts(list, vfun) {
  return list.map((m, i) => { const r = mulberry32(i * 31 + 7); m.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(m), c = bb.getCenter(V(0, 0, 0)), sz = bb.getSize(V(0, 0, 0));
    const { v, w } = vfun(c, r, i); const tr = simulate(V(0, 0, 0).add(c), v, w, Math.min(sz.x, sz.y, sz.z) * 0.4 + 0.02, i);
    return { m, c, base: m.position.clone(), q0: m.quaternion.clone(), hitX: bb.min.x, tr }; });
}
function placeParts(parts, front, tauOf) { // Teil fliegt ab dem Moment, in dem die Zugnase es erreicht
  for (const p of parts) { const tt = tauOf(p.hitX); if (tt <= 0) { p.m.position.copy(p.base); p.m.quaternion.copy(p.q0); continue; }
    const [pos, q] = sample(p.tr, tt); p.m.quaternion.copy(q).multiply(p.q0); p.m.position.copy(pos).add(p.base.clone().sub(p.c).applyQuaternion(q)); }
}
const STONEP = prepParts(OBJ.stone.userData.parts.map((x) => x.m), (c, r) => ({ v: V(TV * 0.45, 4 + r() * 2, 13 + r() * 3), w: V(r() * 30, r() * 30, r() * 30) }));
const PSP = prepParts(OBJ.ps5.userData.parts.map((x) => x.m), (c, r) => ({ v: V(TV * (0.55 + r() * 0.5), 3 + r() * 9, (c.z - GAUGE) * 40 + (r() - 0.3) * 14), w: V((r() - 0.5) * 40, (r() - 0.5) * 40, (r() - 0.5) * 40) }));
// Auto: Karosserie als ein Körper + abfliegende Teile
const CARP = prepParts([CAR.userData.body], () => ({ v: V(TV * 0.75, 7, 11), w: V(5.5, 2.2, -4.0) }))[0];
const SH = []; { const gm = M("#9fc6dc", { metalness: 0.5, roughness: 0.1, transparent: true, opacity: 0.85 }), ym = M("#ffcc1a", { metalness: 0.4, roughness: 0.3 }), bm = M("#1a1a1c");
  for (let i = 0; i < 70; i++) { const r = mulberry32(i + 300), k = i % 5; const s = k < 3 ? 0.06 + r() * 0.1 : 0.15 + r() * 0.25; const m = box(s, k < 3 ? 0.01 : s * 0.4, s * 0.8, k < 3 ? gm : k === 3 ? ym : bm); m.position.set(-0.9 + r() * 0.3, 1.2 + r() * 0.6, (r() - 0.5) * 3); m.visible = false; scene.add(m); SH.push(m); } }
const SHP = prepParts(SH, (c, r) => ({ v: V(TV * (0.5 + r() * 0.6), 2 + r() * 10, 4 + (r() - 0.3) * 22), w: V((r() - 0.5) * 50, (r() - 0.5) * 50, (r() - 0.5) * 50) }));
// Jet: große Teile + viele Splitter
const JP = JET.userData.P; const JBIG = Object.values(JP);
const JETP = prepParts(JBIG, (c, r, i) => ({ v: V(TV * (0.75 + r() * 0.45), 6 + r() * 14, c.z * 3.2 + (r() - 0.5) * 18 + (Math.abs(c.z) < 1 ? (r() < 0.5 ? -1 : 1) * 9 : 0)), w: V((r() - 0.5) * 6, (r() - 0.5) * 6, (r() - 0.5) * 6) }));
const JD = []; { const ms = [M("#f6f7f9", { metalness: 0.3, roughness: 0.3 }), M("#9aa3ad", { metalness: 0.7 }), M("#c9a24a", { metalness: 0.8 }), M("#2a2c30")];
  for (let i = 0; i < 140; i++) { const r = mulberry32(i + 900), s = 0.15 + r() * 0.7; const m = box(s, 0.05 + r() * 0.25, s * (0.4 + r()), ms[i % 4]); m.position.set(-8 + r() * 16, 1.6 + r() * 1.6, (r() - 0.5) * 3); m.visible = false; scene.add(m); JD.push(m); } }
const JDP = prepParts(JD, (c, r) => ({ v: V(TV * (0.3 + r() * 0.9), 3 + r() * 22, (r() - 0.5) * 40), w: V((r() - 0.5) * 30, (r() - 0.5) * 30, (r() - 0.5) * 30) }));

// ---------- Partikel (Staub, Feuer, Funken) ----------
const POOL = []; for (let i = 0; i < 700; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); POOL.push(s); }
const FPOOL = []; for (let i = 0; i < 260; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.visible = false; scene.add(s); FPOOL.push(s); }
let pi = 0, fi = 0;
function burst(tau, o) { // o: pos, n, spd, up, size, grow, life, col, seed, fire
  if (tau < 0) return; const pool = o.fire ? FPOOL : POOL;
  for (let k = 0; k < o.n; k++) { const r = mulberry32(o.seed * 1000 + k), life = o.life * (0.6 + r() * 0.7), a = tau - r() * (o.spread || 0.15); if (a < 0 || a > life) continue; const u = a / life;
    const s = o.fire ? FPOOL[fi++ % FPOOL.length] : POOL[pi++ % POOL.length]; s.visible = true;
    const dir = V((r() - 0.5) * 2 + (o.dx || 0), r() * (o.up ?? 0.6), (r() - 0.5) * 2).normalize(), sp = o.spd * (0.4 + r()) * (1 - Math.exp(-a * 3)) / 3;
    s.position.copy(o.pos).addScaledVector(dir, sp + (o.drift || 0) * a).add(V((o.carry || 0) * a, (o.rise || 0) * a * a * 0.5 + (o.rise ? a * 0.6 : 0), 0));
    const sz = o.size * (0.6 + r() * 0.8) * (1 + o.grow * Math.sqrt(a)); s.scale.set(sz, sz, 1); s.material.rotation = r() * 6 + a * 0.3;
    const col = new THREE.Color(o.col); if (o.col2) col.lerp(new THREE.Color(o.col2), r()); if (o.fire) col.lerp(new THREE.Color("#ff3a10"), u); s.material.color.copy(col);
    const cd = s.position.distanceTo(camera.position); s.material.opacity = (o.op ?? 0.9) * Math.min(1, a * 8) * Math.pow(1 - u, o.fire ? 1.6 : 1.1) * Math.min(1, Math.max(0, (cd - sz * 0.4) / (sz * 0.8)));
  }
}
function sparks(tau, pos, n, seed) { if (tau < 0) return; for (let k = 0; k < n; k++) { const r = mulberry32(seed * 77 + k), life = 0.35 + r() * 0.5, a = tau - r() * 0.3; if (a < 0 || a > life) continue; const s = FPOOL[fi++ % FPOOL.length]; s.visible = true; const v = V(10 + r() * 25, 2 + r() * 8, (r() - 0.5) * 18); s.position.copy(pos).addScaledVector(v, a).add(V(0, -4.9 * a * a, 0)); const sz = 0.12 + r() * 0.15; s.scale.set(sz, sz, 1); s.material.color.set("#ffd27a"); s.material.opacity = 1 - a / life; } }
const FLASH = new THREE.PointLight("#ffb060", 0, 80, 1.5); scene.add(FLASH);

// ---------- Zeitlupe ----------
// tau(t): Simulationszeit relativ zum Aufprall (th = Wandzeit des Aufpralls); Zeitlupe im Fenster [a,b]
function warp(t, th, a, b, slow) { const rate = (x) => { const k = smooth(a - 0.12, a, x) * (1 - smooth(b, b + 0.25, x)); return lerp(1, slow, k); }; const n = 160, lo = Math.min(t, th), hi = Math.max(t, th), h = (hi - lo) / n; let s = 0; for (let i = 0; i < n; i++) s += rate(lo + (i + 0.5) * h) * h; return t >= th ? s : -s; }
// ---------- Szenen ----------
const SC = {
  stone: { th: T.sHit, a: T.sHit - 0.05, b: T.sHit + 1.0, slow: 0.12, obj: "stone", xHit: -0.15, brake: 0 },
  ps5: { th: T.pHit, a: T.pHit - 0.08, b: T.pHit + 1.4, slow: 0.08, obj: "ps5", xHit: -0.2, brake: 0 },
  car: { th: T.cHit, a: T.cHit - 0.2, b: T.cHit + 1.6, slow: 0.1, obj: "car", xHit: -0.86, brake: 9 },
  jet: { th: T.jHit, a: T.jHit - 0.25, b: T.jHit + 2.2, slow: 0.07, obj: "jet", xHit: -9.6, brake: 8 },
};
function trainFront(sc, tau) { const b = sc.brake; if (tau < 0 || !b) return sc.xHit + TV * tau; const tt = Math.min(tau, TV / b); return sc.xHit + TV * tt - 0.5 * b * tt * tt; }
let CUR = null;
function setScene(name, tau) {
  const sc = SC[name]; CUR = sc; for (const k in OBJ) OBJ[k].visible = k === sc.obj; for (const m of SH) m.visible = name === "car"; for (const m of JD) m.visible = name === "jet";
  const F = trainFront(sc, tau); TRAIN.position.set(F, 0, 0);
  const tauOf = (x) => { // Zeit seit die Nase x erreicht hat
    if (tau < 0) return -1; const xr = Math.max(x, sc.xHit); const dt = (xr - sc.xHit) / TV; return tau - dt; };
  if (name === "stone") placeParts(STONEP, F, tauOf);
  if (name === "ps5") placeParts(PSP, F, tauOf);
  if (name === "car") { placeParts([CARP], F, (x) => tau < 0 ? -1 : tau); placeParts(SHP, F, (x) => tau < 0 ? -1 : tau - 0.02);
    const sq = tau > 0 ? 1 - 0.35 * smooth(0, 0.12, tau) : 1; CAR.userData.body.scale.set(sq, 1 - (1 - sq) * 0.3, 1); }
  if (name === "jet") { placeParts(JETP, F, (x) => tau < 0 ? -1 : tau - Math.max(0, (x - sc.xHit) / TV) * 0.6); placeParts(JDP, F, (x) => tau < 0 ? -1 : tau - Math.max(0, (x - sc.xHit) / TV) * 0.6); }
  sunAt(0, 0);
  return F;
}
function effects(name, tau) {
  pi = 0; fi = 0; for (const s of POOL) s.visible = false; for (const s of FPOOL) s.visible = false; FLASH.intensity = 0;
  // Fahrtwind-Staub hinter dem Zug
  const F = TRAIN.position.x; if (F > -60 && F < 120) for (let k = 0; k < 40; k++) { const r = mulberry32(k + 50), x = F - 3 - k * 2.2; if (x < -80) continue; const s = POOL[pi++]; s.visible = true; s.position.set(x, 0.8 + r() * 0.8, (r() - 0.5) * 6); const sz = 1.5 + r() * 2.5; s.scale.set(sz, sz, 1); s.material.color.set("#bdb3a4"); s.material.opacity = 0.12; }
  if (tau < 0) return;
  if (name === "stone") { burst(tau, { pos: V(0, RAIL_Y + 0.1, GAUGE), n: 18, spd: 2, up: 0.8, size: 0.25, grow: 2, life: 1.2, col: "#b7ab98", seed: 1, op: 0.6 }); sparks(tau, V(0, RAIL_Y + 0.1, GAUGE), 14, 1); }
  if (name === "ps5") { burst(tau, { pos: V(0, RAIL_Y + 0.1, GAUGE), n: 30, spd: 3, up: 0.7, size: 0.3, grow: 2.5, life: 1.4, col: "#d9d6d0", seed: 2, op: 0.6 }); sparks(tau, V(0, RAIL_Y + 0.1, GAUGE), 40, 2); burst(tau, { pos: V(0, RAIL_Y + 0.1, GAUGE), n: 12, spd: 1, size: 0.25, grow: 0.5, life: 0.25, col: "#7aa8ff", seed: 3, fire: true }); }
  if (name === "car") { burst(tau, { pos: V(0, 1.2, 0), n: 70, spd: 9, up: 0.6, size: 1.4, grow: 2.2, life: 3, col: "#c2b6a3", seed: 4, carry: 6, op: 0.55 }); sparks(tau, V(0, 0.9, 0), 90, 4); burst(tau, { pos: V(0, 1.2, 0), n: 10, spd: 2, size: 1.6, grow: 1, life: 0.3, col: "#fff0c0", seed: 5, fire: true }); FLASH.position.set(0, 2, 2); FLASH.intensity = 60 * Math.max(0, 1 - tau / 0.3); }
  if (name === "jet") {
    burst(tau, { pos: V(-6, 2.4, 0), n: 320, spd: 30, up: 0.3, size: 2.4, grow: 2.4, life: 8, col: "#d8c8a8", col2: "#8f7f68", seed: 6, carry: 3, op: 0.3, spread: 0.6 });
    burst(tau, { pos: V(-2, 1.5, 0), n: 120, spd: 12, up: 0.9, size: 3, grow: 2, life: 6, col: "#bfae90", col2: "#6e6152", seed: 9, carry: 4, rise: 0.8, op: 0.32, spread: 0.4 });
    burst(tau - 0.15, { pos: V(0, 2.5, 0), n: 120, spd: 14, up: 0.9, size: 3, grow: 2.2, life: 2.4, col: "#ffd27a", seed: 7, fire: true, carry: 4, rise: 4 });
    burst(tau - 0.3, { pos: V(4, 4, 0), n: 120, spd: 10, up: 1.0, size: 3.2, grow: 2.4, life: 7, col: "#3a3632", col2: "#6a625a", seed: 8, carry: 1.5, rise: 1.2, op: 0.45 });
    sparks(tau, V(-8, 1.5, 0), 160, 9); FLASH.position.set(2, 5, 4); FLASH.intensity = 300 * Math.max(0, 1 - tau / 1.2);
  }
}

// ---------- Shots ----------
const S = [];
const shot = (s, e, scene, f, o = {}) => S.push({ s, e, scene, f, ...o });
function look(p, tgt, fov = 50, roll = 0, up = V(0, 1, 0)) { camera.up.copy(up); camera.position.copy(p); camera.lookAt(tgt); if (roll) camera.rotateZ(roll); camera.fov = fov; camera.updateProjectionMatrix(); }
const shake = (t, a) => V(Math.sin(t * 61) * a, Math.sin(t * 47 + 1) * a, Math.sin(t * 53 + 2) * a);
// Teaser-Zeit: Zug rast auf den Jet zu, friert ein, spult zurück
function teaserTau(t) { if (t < T.tz3) return t - T.tz3 - 0.38; if (t < T.freeze) return -0.38 + (t - T.tz3) * 0.38 / (T.freeze - T.tz3) * 0.85; const f = -0.38 + 0.38 * 0.85; return f - Math.pow(Math.max(0, t - T.freeze - 0.15), 2) * 9; }
shot(0, T.tz2, "jet", (lt, t) => { const tau = teaserTau(t); setScene("jet", tau); look(V(-110, 1.1, 3.2).add(shake(t, 0.04)), V(-200, 2.2, 0.2), 45); return tau; }, { tease: true });
shot(T.tz2, T.tz3, "jet", (lt, t) => { const tau = teaserTau(t), F = setScene("jet", tau); look(V(F - 18, 9, 9), V(F + 40, 1.5, 0), 55); return tau; }, { tease: true });
shot(T.tz3, T.stone, "jet", (lt, t) => { const tau = teaserTau(t); setScene("jet", tau); look(V(1 + lt * 0.3, 5, 9), V(-13, 2.4, 0), 50); return tau; }, { tease: true });
// STEIN
shot(T.stone, T.s2, "stone", (lt, t) => { const tau = warp(t, SC.stone.th, SC.stone.a, SC.stone.b, SC.stone.slow); setScene("stone", tau); const u = eio(clamp(lt / (T.s2 - T.stone))); look(V(0.3, lerp(70, 6, u), 0.75), V(0, 0.8, 0.72), 50, 0, V(1, 0, 0)); return tau; });
shot(T.s2, T.s3, "stone", (lt, t) => { const tau = warp(t, SC.stone.th, SC.stone.a, SC.stone.b, SC.stone.slow); setScene("stone", tau); look(V(0.75 - lt * 0.05, 0.98, 1.05), V(-1.5, 0.92, 0.65), 40); return tau; });
shot(T.s3, T.ps5, "stone", (lt, t) => { const tau = warp(t, SC.stone.th, SC.stone.a, SC.stone.b, SC.stone.slow); setScene("stone", tau); const st = STONEP[0].m.position; const tg = V(Math.min(st.x, 30), Math.min(st.y, 6), Math.min(st.z, 25)); look(V(6, 0.75, 3.8).lerp(V(tg.x - 4, tg.y + 1.2, tg.z + 6), smooth(0, 0.5, tau)).add(shake(t, tau > 0 && tau < 0.3 ? 0.03 : 0.006)), V(-1, 1.0, 0.7).lerp(tg, smooth(0, 0.4, tau)), 48); return tau; });
// PS5
shot(T.ps5, T.p2, "ps5", (lt, t) => { const tau = warp(t, SC.ps5.th, SC.ps5.a, SC.ps5.b, SC.ps5.slow); setScene("ps5", tau); const a = -0.7 + lt * 0.35; look(V(Math.sin(a) * 1.0, 1.15, GAUGE + Math.cos(a) * 1.0), V(0, RAIL_Y + 0.06, GAUGE), 38); return tau; });
shot(T.p2, T.p3, "ps5", (lt, t) => { const tau = warp(t, SC.ps5.th, SC.ps5.a, SC.ps5.b, SC.ps5.slow); setScene("ps5", tau); look(V(-6, 26 - lt * 4, 0.7), V(-6, 0, 0.7), 55, 0, V(1, 0, 0)); return tau; });
shot(T.p3, T.car, "ps5", (lt, t) => { const tau = warp(t, SC.ps5.th, SC.ps5.a, SC.ps5.b, SC.ps5.slow); setScene("ps5", tau); look(V(5.5 + smooth(0, 1, tau) * 2, 0.95 + smooth(0, 1, tau) * 1.2, 3.8 + smooth(0, 1, tau) * 4).add(shake(t, tau > 0 && tau < 0.4 ? 0.02 : 0.004)), V(0.2 + smooth(0, 1, tau) * 3, RAIL_Y + 0.3, GAUGE + smooth(0, 1, tau) * 2), 38); return tau; });
// AUTO
shot(T.car, T.c2, "car", (lt, t) => { const tau = warp(t, SC.car.th, SC.car.a, SC.car.b, SC.car.slow); setScene("car", tau); look(V(9, 3.4, 0.6).add(shake(t, 0.01 + smooth(T.car, T.c2, t) * 0.03)), V(-40, 1.2, 0), 42); return tau; });
shot(T.c2, T.c3, "car", (lt, t) => { const tau = warp(t, SC.car.th, SC.car.a, SC.car.b, SC.car.slow); setScene("car", tau); look(V(1 + lt * 0.6, 2.2, 15).add(shake(t, tau > 0 && tau < 0.5 ? 0.06 : 0)), V(1.5 + Math.max(0, tau) * 6, 1.6, 0), 48); return tau; });
shot(T.c3, T.jet, "car", (lt, t) => { const tau = warp(t, SC.car.th, SC.car.a, SC.car.b, SC.car.slow); setScene("car", tau); const c = CAR.userData.body.getWorldPosition(V(0, 0, 0)); look(c.clone().add(V(-9, 6, 12)), c.clone().add(V(0, 0.5, 0)), 50); return tau; });
// PRIVATJET
shot(T.jet, T.j2, "jet", (lt, t) => { const tau = warp(t, SC.jet.th, SC.jet.a, SC.jet.b, SC.jet.slow); setScene("jet", tau); look(V(-19 + lt * 0.6, 4.2, 7.5 - lt * 0.3), V(-6, 2.4, 0), 45); return tau; });
shot(T.j2, T.j3, "jet", (lt, t) => { const tau = warp(t, SC.jet.th, SC.jet.a, SC.jet.b, SC.jet.slow); const F = setScene("jet", tau), cx = -224; const pass = smooth(cx - 6, cx + 30, F); look(V(cx, 1.0, 3.4).add(shake(t, 0.02 + pass * 0.05)), V(lerp(cx - 110, cx + 200, pass), 2.2, lerp(0.2, 1, pass)), 45); return tau; });
shot(T.j3, T.j4, "jet", (lt, t) => { const tau = warp(t, SC.jet.th, SC.jet.a, SC.jet.b, SC.jet.slow); setScene("jet", tau); look(V(-85, 215 - lt * 20, 2), V(-85, 0, 0), 55, 0, V(1, 0, 0)); return tau; });
shot(T.j4, T.j5, "jet", (lt, t) => { const tau = warp(t, SC.jet.th, SC.jet.a, SC.jet.b, SC.jet.slow); setScene("jet", tau); look(V(-4 + lt * 1.2, 5, 40 - lt * 1.5).add(shake(t, tau > 0 && tau < 1.5 ? 0.12 : 0.01)), V(-4 + Math.max(0, tau) * 8, 3, 0), 50); return tau; });
shot(T.j5, T.endc, "jet", (lt, t) => { const tau = warp(t, SC.jet.th, SC.jet.a, SC.jet.b, SC.jet.slow); setScene("jet", tau); look(V(10 + lt * 6, 26 + lt * 3, 80 + lt * 5), V(10, 6, 0), 50); return tau; });
shot(T.endc, DURATION + 1, "jet", (lt, t) => { const tau = warp(t, SC.jet.th, SC.jet.a, SC.jet.b, SC.jet.slow); setScene("jet", tau); const a = 0.6 + lt * 0.08; look(V(90 + Math.sin(a) * 120, 55, Math.cos(a) * 120), V(80, 0, 0), 50); return tau; });

// ---------- Rendern ----------
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s;
  const g = grade.uniforms; g.time.value = t; g.rgb.value = 0; g.tear.value = 0; g.flash.value = 0; g.lines.value = 0; g.sat.value = 1.1; g.warm.value = 0.04; g.dark.value = 0; g.vig.value = 0.4;
  const tau = s.f(lt, t);
  effects(s.scene, tau);
  // Effekte im Teaser: Einfrieren + Zurückspulen
  if (s.tease && t > T.freeze) { const u = clamp((t - T.freeze) / (T.stone - T.freeze)); g.rgb.value = 0.5 + u * 0.8; g.tear.value = 0.25 + u * 0.6; g.lines.value = 1; g.sat.value = 0.6; }
  if (s.tease && t > T.freeze - 0.05 && t < T.freeze + 0.15) { g.flash.value = 0.5; g.flashCol.value.set("#ffffff"); }
  // Aufprall-Blitze
  for (const k of ["stone", "ps5", "car", "jet"]) { const th = SC[k].th, wt = t - th; if (s.scene === k && !s.tease && wt > 0 && wt < 0.3) { const u = 1 - wt / 0.3; g.flash.value = Math.max(g.flash.value, (k === "jet" ? 0.6 : k === "car" ? 0.35 : 0.12) * u); g.flashCol.value.set("#fff3d8"); g.rgb.value = Math.max(g.rgb.value, (k === "jet" ? 1 : 0.5) * u); } }
  if (s.scene === "jet" && !s.tease && t > T.jHit) g.warm.value = 0.12;
  const near = s.scene === "stone" || s.scene === "ps5"; camera.near = near ? 0.02 : 0.1; camera.updateProjectionMatrix();
  scene.updateMatrixWorld(true); composer.render();
}
let ready = false, pending = 0;
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(scene, camera); ready = true; renderAt(pending); })();
