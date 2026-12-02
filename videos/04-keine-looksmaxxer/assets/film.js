// „Was wäre, wenn es keine Looksmaxxer gäbe?“ – realistischerer Stil (Three.js), reine Funktion der Timeline-Zeit t.
import * as THREE from "./lib/three.module.min.js";
import { RoundedBoxGeometry } from "./lib/addons/RoundedBoxGeometry.js";
import { EffectComposer } from "./lib/addons/EffectComposer.js";
import { RenderPass } from "./lib/addons/RenderPass.js";
import { UnrealBloomPass } from "./lib/addons/UnrealBloomPass.js";
import { ShaderPass } from "./lib/addons/ShaderPass.js";
import { OutputPass } from "./lib/addons/OutputPass.js";
import { RoomEnvironment } from "./lib/addons/RoomEnvironment.js";
import { T, TALK } from "./timing.js";

const W = 1080, H = 1920, DURATION = T.ende;
const canvas = document.getElementById("film-canvas");

// ---------- Hilfen ----------
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = (i, s = 1) => mulberry32(i * 9301 + s * 49297)();
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = { io: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2), sine: (u) => 0.5 - Math.cos(Math.PI * u) / 2, out: (u) => 1 - Math.pow(1 - u, 3), in: (u) => u * u * u, lin: (u) => u };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function shake(t, amp, seed = 1) { return V(Math.sin(t * 7.1 + seed) * 0.6 + Math.sin(t * 13.3 + seed * 2) * 0.4, Math.sin(t * 8.7 + seed * 3) * 0.6 + Math.sin(t * 15.1 + seed) * 0.4, 0).multiplyScalar(amp); }
function canvasTex(w, h, draw, rep) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
const FONT = "Inter";

// ---------- Renderer ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35;
const camera = new THREE.PerspectiveCamera(50, W / H, 0.05, 2000);
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: V(0.3, 0.12, -1).normalize() }, sunCol: { value: new THREE.Color("#ffd2a0") } };
scene.add(new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: "varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: "uniform vec3 top; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 sunCol; varying vec3 p; void main(){ float h=clamp(p.y*1.5,0.,1.); vec3 c=mix(hor,top,pow(h,0.6)); float s=max(dot(p,sunDir),0.); c+=sunCol*(pow(s,600.)*3.+pow(s,12.)*0.35); gl_FragColor=vec4(c,1.); }" })));
scene.fog = new THREE.FogExp2("#d8c4b0", 0.0022);
const hemi = new THREE.HemisphereLight("#cfe0ff", "#5a5048", 0.6); scene.add(hemi);
const sun = new THREE.DirectionalLight("#ffd9b0", 3.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, { near: 1, far: 400 }); scene.add(sun, sun.target);
function sunFocus(x, y, z, r = 30, dir = V(60, 70, -110)) { sun.target.position.set(x, y, z); sun.position.set(x + dir.x, y + dir.y, z + dir.z); const c = sun.shadow.camera; c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.updateProjectionMatrix(); }
const ENV = {
  morgen: { top: "#4f86d4", hor: "#f0c8a4", fog: "#b8c6d6", fd: 0.0011, hs: "#cfe0ff", hg: "#5a5048", hi: 0.6, sc: "#ffd9b0", si: 3.2, exp: 1.0 },
  innen: { top: "#000", hor: "#000", fog: "#000", fd: 0, hs: "#fff4e6", hg: "#3a3028", hi: 0.55, sc: "#ffe2c0", si: 1.6, exp: 1.0 },
  nacht: { top: "#04060f", hor: "#1a1f3a", fog: "#0b0e1c", fd: 0.003, hs: "#2a3260", hg: "#0a0a12", hi: 0.25, sc: "#6070b0", si: 0.25, exp: 1.05 },
};
let curEnv = null;
function setEnv(k) { if (curEnv === k) return; curEnv = k; const e = ENV[k]; skyU.top.value.set(e.top); skyU.hor.value.set(e.hor); skyU.sunCol.value.set(k === "morgen" ? "#ffd2a0" : "#000000"); scene.fog.color.set(e.fog); scene.fog.density = e.fd; hemi.color.set(e.hs); hemi.groundColor.set(e.hg); hemi.intensity = e.hi; sun.color.set(e.sc); sun.intensity = e.si; renderer.toneMappingExposure = e.exp;
  winMat.emissiveIntensity = k === "nacht" ? 0.9 : 0.12; scene.environmentIntensity = k === "nacht" ? 0.08 : 0.35; streetLights.forEach((l) => (l.material.emissiveIntensity = k === "nacht" ? 3 : 0)); }
const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.35, 0.6, 0.85); composer.addPass(bloom);
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, vig: { value: 0.42 }, dark: { value: 0 }, warm: { value: 0.06 }, grain: { value: 0.012 }, time: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vig; uniform float dark; uniform float warm; uniform float grain; uniform float time; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time*37.1) * 43758.5453); }
    void main(){ vec4 c=texture2D(tDiffuse,vUv); c.rgb += vec3(warm, warm*0.4, -warm*0.5)*c.rgb; vec2 d=vUv-.5; d.x*=.62; c.rgb*=mix(1.,smoothstep(.8,.2,length(d)),vig);
      c.rgb += (h(vUv*1000.)-.5)*grain; c.rgb*=1.-dark; gl_FragColor=c; }` });
composer.addPass(grade); composer.addPass(new OutputPass());

// ---------- Materialien ----------
const matCache = new Map();
function M(color, o = {}) { const k = color + JSON.stringify(o); if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o })); return matCache.get(k); }
function mesh(g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; }
const box = (w, h, d, m, r = 0) => mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), m);
const cap = (r, l, m) => mesh(new THREE.CapsuleGeometry(r, l, 8, 16), m);
const sph = (r, m, s = 24) => mesh(new THREE.SphereGeometry(r, s, Math.max(8, s * 0.75)), m);
const cyl = (a, b, h, m, s = 24) => mesh(new THREE.CylinderGeometry(a, b, h, s), m);
function plane(w, d, m, x, y, z) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; scene.add(p); return p; }
function noiseTex(base, var1, n = 6000, size = 256, rep = [1, 1]) { return canvasTex(size, size, (c) => { c.fillStyle = base; c.fillRect(0, 0, size, size); const r = mulberry32(size + n); for (let i = 0; i < n; i++) { c.fillStyle = var1[Math.floor(r() * var1.length)]; c.globalAlpha = 0.15 + r() * 0.3; c.fillRect(r() * size, r() * size, 1 + r() * 3, 1 + r() * 3); } c.globalAlpha = 1; }, rep); }
const asphalt = new THREE.MeshStandardMaterial({ map: noiseTex("#3c3e44", ["#2c2e33", "#4a4c52", "#55575c"], 9000, 256, [8, 60]), roughness: 0.92 });
const pavement = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c) => { c.fillStyle = "#b9b2a8"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#8f887e"; c.lineWidth = 3; for (let i = 0; i <= 256; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } }, [3, 60]), roughness: 0.85 });

// Straße (Häuserschlucht entlang z)
plane(2000, 2000, M("#6a9a48", { roughness: 1 }), 0, -0.02, 0);
plane(16, 600, asphalt, 0, 0.0, -100);
for (const s of [-1, 1]) { plane(7, 600, pavement, s * 11.5, 0.15, -100); scene.add(mesh(new THREE.BoxGeometry(0.4, 0.15, 600), M("#9a958e"), s * 8.1, 0.15, -100)); }
for (let z = 180; z > -400; z -= 9) plane(0.35, 4, M("#e8e4d8"), 0, 0.02, z);
for (const zc of [-20, -120]) for (let i = 0; i < 7; i++) plane(1.2, 5, M("#e8e4d8"), -6 + i * 2, 0.025, zc);
const streetLights = [];
for (let z = 160; z > -380; z -= 22) for (const s of [-1, 1]) { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.12, 0.16, 8, 10), M("#2a2c30", { metalness: 0.6, roughness: 0.4 }), 0, 4, 0)); g.add(mesh(new THREE.BoxGeometry(1.8, 0.15, 0.2), M("#2a2c30"), -s * 0.9, 8, 0)); const b = mesh(new THREE.BoxGeometry(0.7, 0.18, 0.4), new THREE.MeshStandardMaterial({ color: "#fff0d0", emissive: "#ffd08a", emissiveIntensity: 0 }), -s * 1.6, 7.85, 0); g.add(b); streetLights.push(b); g.position.set(s * 8.6, 0, z + (s > 0 ? 11 : 0)); scene.add(g); }
// ---------- Amerikanische Vorstadt (alles instanziert → scharf, stabil, schnell) ----------
const INST = {};
const QY = (ry) => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry);
function inst(key, geo, mat, pos, q, scl, color) { (INST[key] ||= { geo, mat, list: [] }).list.push([new THREE.Matrix4().compose(pos, q, scl), color]); }
function flushInst() { for (const k in INST) { const { geo, mat, list } = INST[k]; const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach(([m, c], i) => { im.setMatrixAt(i, m); if (c) im.setColorAt(i, new THREE.Color(c)); }); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; scene.add(im); } }
const UBOX = new THREE.BoxGeometry(1, 1, 1);
const UROOF = (() => { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, 1); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); g.rotateY(Math.PI / 2); return g; })();
const ULEAF = new THREE.IcosahedronGeometry(1, 1), UTRUNK = new THREE.CylinderGeometry(0.7, 1, 1, 8);
const tintMat = (o = {}) => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85, ...o });
const sidingM = tintMat(), roofM = tintMat({ roughness: 0.9 }), doorM = tintMat({ roughness: 0.5 }), leafM = tintMat({ roughness: 0.9 });
const winMat = new THREE.MeshStandardMaterial({ color: "#2b3a4c", emissive: "#ffc878", emissiveIntensity: 0.0, roughness: 0.12, metalness: 0.4 }); // „bewohnte“ Fenster (nachts an)
const winDark = new THREE.MeshStandardMaterial({ color: "#2b3a4c", roughness: 0.12, metalness: 0.4 });
const trimM = M("#f7f5f0", { roughness: 0.6 }), drivewayM = M("#9b978f", { roughness: 0.95 }), hedgeM = M("#3f6e2e", { roughness: 0.95 }), trunkM = M("#5a4030");
const ROOFC = ["#5b3a30", "#3d4450", "#6b4f3a", "#33402f", "#7a3a2e", "#4a4a52"];
const LEAFC = ["#3d7a34", "#4a8a3a", "#2f6a2c", "#5a9440"];
function tree(x, z, sc = 1, seed = 1) { const r = mulberry32(seed); inst("trunk", UTRUNK, trunkM, V(x, 2 * sc, z), new THREE.Quaternion(), V(0.25 * sc, 4 * sc, 0.25 * sc));
  const c = LEAFC[Math.floor(r() * LEAFC.length)]; for (let i = 0; i < 4; i++) { const s = (1.3 + r() * 0.6) * sc; inst("leaf", ULEAF, leafM, V(x + (r() - 0.5) * 1.8 * sc, (4.4 + r() * 1.6) * sc, z + (r() - 0.5) * 1.8 * sc), new THREE.Quaternion(), V(s, s, s), c); } }
const screenSpots = [];
// Haus: Front zeigt lokal nach +z (Breite w entlang lokal x, Tiefe d entlang lokal z)
function house(x, z, ry, seed, o = {}) {
  const r = mulberry32(seed); const w = o.w || 10 + r() * 3, d = o.d || 8.5 + r() * 2, fl = o.floors || (r() > 0.3 ? 2 : 1), h = fl * 3.4;
  const q = QY(ry), P = (lx, ly, lz) => V(lx, ly, lz).applyQuaternion(q).add(V(x, 0, z));
  const col = "#" + new THREE.Color().setHSL(r(), 0.42 + r() * 0.28, 0.6 + r() * 0.14, THREE.SRGBColorSpace).getHexString();
  inst("body", UBOX, sidingM, P(0, h / 2, 0), q, V(w, h, d), col);
  inst("roof", UROOF, roofM, P(0, h, 0), q, V(w + 0.8, 2.2 + r() * 1.2, d + 1.2), ROOFC[Math.floor(r() * ROOFC.length)]);
  inst("trim", UBOX, trimM, P(0, h - 0.1, 0), q, V(w + 0.3, 0.25, d + 0.3));
  if (r() > 0.5) inst("trim", UBOX, M("#8a5a48"), P(w * 0.25, h + 1.6, -d * 0.15), q, V(0.9, 2.4, 0.9));
  const doorX = o.doorX ?? (r() > 0.5 ? -w * 0.18 : w * 0.18);
  for (const side of [1, -1]) for (let f = 0; f < fl; f++) { const xs = f === 0 ? [doorX > 0 ? -w * 0.3 : w * 0.3, doorX > 0 ? -w * 0.05 : w * 0.05] : [-w * 0.3, 0, w * 0.3];
    for (const wx of xs) { if (f === 0 && Math.abs(wx - doorX) < 1.6) continue; const lit = o.lit && f === 1 && wx === 0 && side === 1 ? true : r() > 0.6; const y = 1.9 + f * 3.4;
      inst("wtrim", UBOX, trimM, P(wx, y, side * (d / 2 + 0.03)), q, V(1.6, 1.75, 0.1)); inst(lit ? "wlit" : "wdark", UBOX, lit ? winMat : winDark, P(wx, y, side * (d / 2 + 0.08)), q, V(1.3, 1.45, 0.06));
      if (o.front && side === 1) screenSpots.push([P(wx, y, d / 2 + 0.15), ry]); } }
  inst("door", UBOX, doorM, P(doorX, 1.2, d / 2 + 0.06), q, V(1.2, 2.4, 0.1), ["#7a1f24", "#2e4a6b", "#2f4a2f", "#f2f0ea", "#3a3a3e"][Math.floor(r() * 5)]);
  inst("trim", UBOX, trimM, P(doorX, 0.12, d / 2 + 0.7), q, V(2.2, 0.24, 1.4));
  if (o.garage !== false && r() > 0.25) { const gx = w / 2 + 2.6, gd = d * 0.8; inst("body", UBOX, sidingM, P(gx, 1.6, d / 2 - gd / 2), q, V(5, 3.2, gd), col); inst("roof", UROOF, roofM, P(gx, 3.2, d / 2 - gd / 2), q, V(5.6, 1.4, gd + 0.8), ROOFC[(seed + 1) % ROOFC.length]);
    inst("gdoor", UBOX, trimM, P(gx, 1.35, d / 2 + 0.05), q, V(4.0, 2.6, 0.1)); inst("drive", UBOX, drivewayM, P(gx, 0.04, d / 2 + 4.2), q, V(4.2, 0.08, 8.2)); }
  else inst("drive", UBOX, drivewayM, P(doorX, 0.04, d / 2 + 4.2), q, V(1.4, 0.08, 8.2));
  if (r() > 0.45) inst("hedge", UBOX, hedgeM, P(-w * 0.15 - 0.6, 0.55, d / 2 + 6.4), q, V(w * 0.62, 1.1, 0.9));
  if (r() > 0.3) { const t = P(-w / 2 - 1.6, 0, d / 2 + 3.4); tree(t.x, t.z, 0.9 + r() * 0.4, seed + 77); }
  if (r() > 0.5) { const t = P(w / 2 - 1, 0, -d / 2 - 3); tree(t.x, t.z, 1 + r() * 0.5, seed + 99); }
  return { w, d, h };
}
// Bodenplatte als Rasen, Straße + Gehwege
const SKIP = { "1": [-60, -8, -100], "-1": [-100, -46] };
const BRAMAL_HOUSE = { x: -27, z: -46 }, NIGHT_HOUSE = { x: 27, z: -100 };
let sd = 100;
for (let row = 0; row < 6; row++) for (const s of [-1, 1]) for (let z = 170 + (row % 2) * 11; z > -400; z -= 22) {
  if (row === 0 && SKIP[s].some((zz) => Math.abs(z - zz) < 14)) continue;
  const x = s * (27 + row * 26); house(x, z + (hash(sd) - 0.5) * 3, s < 0 ? Math.PI / 2 : -Math.PI / 2, sd++, { front: row < 4 });
}
house(BRAMAL_HOUSE.x, BRAMAL_HOUSE.z, Math.PI / 2, 4242, { w: 12, d: 10, floors: 2, doorX: -3, front: true, garage: false });
house(NIGHT_HOUSE.x, NIGHT_HOUSE.z, -Math.PI / 2, 4343, { w: 12, d: 10, floors: 2, doorX: 3, lit: true, garage: false });
for (let zr = 0; zr < 6; zr++) for (let x = -200; x <= 200; x += 22) house(x + (zr % 2) * 11, -425 - zr * 30, 0, 5000 + zr * 40 + x, {});
for (let i = 0; i < 260; i++) { const r = mulberry32(9000 + i); const s = r() < 0.5 ? -1 : 1; tree(s * (175 + r() * 220), 200 - r() * 800, 1.3 + r() * 1.2, 9000 + i); }
for (let i = 0; i < 120; i++) { const r = mulberry32(9500 + i); tree((r() - 0.5) * 420, -600 - r() * 300, 1.4 + r() * 1.2, 9500 + i); }
// Läden an der Hauptstraße (Friseur, Café, Apotheke)
for (const [s, z, c] of [[1, -60, "#e8e0d2"], [1, -8, "#f0d9c0"], [-1, -100, "#dfe8e2"]]) { scene.add(mesh(new THREE.BoxGeometry(10, 5.8, 12), M(c), s * 20.05, 2.9, z)); scene.add(mesh(new THREE.BoxGeometry(10.6, 0.5, 12.6), M("#5a5a60"), s * 20.05, 6.0, z)); }
// Ladenzeilen im Erdgeschoss (rechts)
function shopSign(text, bg, fg, x, y, z, ry, w = 8) { const t = canvasTex(512, 128, (c) => { c.fillStyle = bg; c.fillRect(0, 0, 512, 128); c.fillStyle = fg; c.font = `700 74px "${FONT}"`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, 256, 68); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshStandardMaterial({ map: t, emissive: "#fff", emissiveMap: t, emissiveIntensity: 0.25 })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; }
shopSign("FRISEUR", "#1d1d1f", "#f2f2f2", 14.92, 5.2, -60, -Math.PI / 2);
shopSign("CAFÉ", "#3b2a20", "#f5e6cc", 14.92, 5.2, -8, -Math.PI / 2, 6);
shopSign("APOTHEKE", "#0d7a3e", "#ffffff", -14.92, 5.2, -100, Math.PI / 2);
const glassFront = new THREE.MeshPhysicalMaterial({ color: "#9fb6c8", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.35 });
for (const [x, z] of [[14.95, -60], [14.95, -8], [-14.95, -100]]) scene.add(mesh(new THREE.BoxGeometry(0.15, 3.6, 7.5), glassFront, x, 2.0, z));
// Bäume, Ampeln
const leaf = M("#3d7a34", { roughness: 0.85 });
function streetTree(x, z) { tree(x, z, 1, Math.round(x * 13 + z * 7 + 5000)); }
for (let z = 150; z > -360; z -= 18) { streetTree(-10.5, z + 6); if (Math.abs(z - 3 + 60) > 12) streetTree(10.5, z - 3); }
flushInst();
function trafficLight(x, z, ry) { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 4.5, 8), M("#222"), 0, 2.25, 0)); g.add(mesh(new THREE.BoxGeometry(0.5, 1.3, 0.4), M("#1a1a1a"), 0, 4.6, 0)); [["#ff3b30", 5.0], ["#ffcc00", 4.6], ["#2ecc71", 4.2]].forEach(([c, y], i) => g.add(mesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i === 2 ? 2 : 0.1 }), 0, y, 0.21))); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); }
trafficLight(8.3, -16, 0); trafficLight(-8.3, -24, Math.PI);
// Autos & Busse
const cars = []; const CARC = ["#1d1f24", "#c8ccd2", "#7a1f24", "#2e4a6b", "#e8e8e8", "#3a3a3e", "#9aa0a6"];
const carGlass = new THREE.MeshPhysicalMaterial({ color: "#1a222c", roughness: 0.05, metalness: 0.5 });
for (let i = 0; i < 10; i++) { const g = new THREE.Group(); const bus = i % 5 === 4; const cm = new THREE.MeshPhysicalMaterial({ color: bus ? "#e2c341" : CARC[i % CARC.length], metalness: 0.6, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 });
  if (bus) { g.add(box(2.8, 3.2, 11, cm, 0.3)); g.children[0].position.y = 2.0; const gw = box(2.85, 1.2, 10.4, carGlass, 0.1); gw.position.y = 2.6; g.add(gw); }
  else { const b1 = box(2.0, 0.8, 4.6, cm, 0.25); b1.position.y = 0.75; g.add(b1); const b2 = box(1.75, 0.65, 2.4, carGlass, 0.25); b2.position.set(0, 1.4, -0.2); g.add(b2); }
  for (const [x, z] of bus ? [[-1.4, 3.6], [1.4, 3.6], [-1.4, -3.6], [1.4, -3.6]] : [[-1, 1.5], [1, 1.5], [-1, -1.5], [1, -1.5]]) { const w = cyl(0.42, 0.42, 0.15, M("#151515"), 16); w.rotation.z = Math.PI / 2; w.position.set(x, 0.42, z); g.add(w); }
  g.userData = { lane: i % 2 ? 3.6 : -3.6, dir: i % 2 ? -1 : 1, off: i * 41, sp: 9 + (i % 4) * 1.5 }; scene.add(g); cars.push(g); }
function updateCars(t) { cars.forEach((c) => { const u = c.userData; let z = (u.off + t * u.sp) % 520; z = u.dir > 0 ? 170 - z : -350 + z; c.position.set(u.lane, 0, z); c.rotation.y = u.dir > 0 ? Math.PI : 0; }); }
// Tauben/Vögel
const birdM = M("#2b2b33", { side: THREE.DoubleSide });
const wingGeo = new THREE.BufferGeometry(); wingGeo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -0.18, 0, 0, 0.25, 0.9, 0, 0.04], 3)); wingGeo.computeVertexNormals();
const birds = []; for (let i = 0; i < 14; i++) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 0.6), birdM)); const wl = new THREE.Mesh(wingGeo, birdM), wr = new THREE.Mesh(wingGeo, birdM); wr.scale.x = -1; g.add(wl, wr); g.userData = { wl, wr }; scene.add(g); birds.push(g); }
function updateBirds(t) { birds.forEach((b, i) => { const r0 = mulberry32(6000 + i); const c = { x: Math.cos(t * 0.2) * 30, y: 45 + r0() * 6, z: -40 + Math.sin(t * 0.2) * 30 }; b.position.set(c.x + (r0() - 0.5) * 14, c.y + Math.sin(t * 2 + i) * 0.4, c.z + (r0() - 0.5) * 14); b.rotation.y = Math.atan2(-Math.sin(t * 0.2), Math.cos(t * 0.2)) + Math.PI; const fl = Math.sin(t * 12 + i) * 0.7; b.userData.wl.rotation.z = fl; b.userData.wr.rotation.z = -fl; }); }

// ---------- Realistischere Menschen ----------
const SKIN = { hell: "#e8bfa0", mittel: "#c99772", oliv: "#b98a66", dunkel: "#7a5238" };
const knitTex = canvasTex(128, 128, (c) => { c.fillStyle = "#8f8d88"; c.fillRect(0, 0, 128, 128); c.strokeStyle = "#76746f"; c.lineWidth = 3; for (let x = 8; x < 128; x += 32) { for (let y = 0; y < 128; y += 16) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y + 8, x, y + 16); c.stroke(); c.beginPath(); c.moveTo(x + 14, y); c.quadraticCurveTo(x + 4, y + 8, x + 14, y + 16); c.stroke(); } } const r = mulberry32(3); for (let i = 0; i < 900; i++) { c.fillStyle = r() > 0.5 ? "#9e9c97" : "#7c7a75"; c.fillRect(r() * 128, r() * 128, 2, 2); } }, [2, 2]);
const denimTex = noiseTex("#2c3a52", ["#24314a", "#38486a", "#1f2a40"], 5000, 128, [2, 3]);
const actors = [];
// Klötzchen-Figuren (Roblox-Look): alles Quader, gleiche Gelenkpunkte wie vorher → Posen & Kameras bleiben gültig
const pufferTex = canvasTex(128, 128, (c) => { c.fillStyle = "#151517"; c.fillRect(0, 0, 128, 128); for (let y = 0; y < 128; y += 32) { const g = c.createLinearGradient(0, y, 0, y + 32); g.addColorStop(0, "#0c0c0e"); g.addColorStop(0.5, "#2a2a2e"); g.addColorStop(1, "#0c0c0e"); c.fillStyle = g; c.fillRect(0, y + 1, 128, 30); } }, [1, 2]);
const plaidTex = canvasTex(128, 128, (c) => { c.fillStyle = "#5a5a5e"; c.fillRect(0, 0, 128, 128); c.globalAlpha = 0.6; c.fillStyle = "#1c1c1e"; for (let i = 0; i < 128; i += 32) { c.fillRect(i, 0, 14, 128); c.fillRect(0, i, 128, 14); } c.fillStyle = "#c8c8cc"; for (let i = 20; i < 128; i += 32) { c.fillRect(i, 0, 3, 128); c.fillRect(0, i, 128, 3); } c.globalAlpha = 1; }, [2, 2]);
function makeHuman(o) {
  const skin = M(o.skin || SKIN.mittel, { roughness: 0.6 });
  const top = o.topMat || M(o.top || "#3a5a7a", { roughness: 0.8 });
  const pants = o.pantsMat || new THREE.MeshStandardMaterial({ map: denimTex, roughness: 0.9 });
  const hairM = M(o.hair || "#2a1e16", { roughness: 0.8 });
  const B = (w, h, d, m, x = 0, y = 0, z = 0, par) => { const b = mesh(UBOX, m, x, y, z); b.scale.set(w, h, d); if (par) par.add(b); return b; };
  const RB = (w, h, d, m, r, x, y, z, par) => { const b = box(w, h, d, m, r); b.position.set(x, y, z); par.add(b); return b; };
  const root = new THREE.Group(); const hips = new THREE.Group(); hips.position.y = 3.05; root.add(hips);
  B(1.7, 0.6, 0.85, pants, 0, 0, 0, hips);
  const spine = new THREE.Group(); spine.position.y = 0.2; hips.add(spine);
  const tw = o.puffer ? 2.05 : 1.9;
  RB(tw, 1.9, o.puffer ? 1.05 : 0.9, top, 0.06, 0, 1.0, 0, spine);
  B(0.45, 0.35, 0.45, skin, 0, 2.05, 0, spine);
  const head = new THREE.Group(); head.position.y = 2.3; spine.add(head);
  RB(1.06, 1.06, 1.0, skin, 0.09, 0, 0.45, 0, head);
  for (const s of [-1, 1]) B(0.1, 0.26, 0.18, skin, s * 0.55, 0.45, 0, head);
  B(0.15, 0.24, 0.14, skin, 0, 0.42, 0.55, head); // Nase
  if (o.blush) for (const s of [-1, 1]) B(0.18, 0.1, 0.02, M("#e88a86", { roughness: 0.8 }), s * 0.3, 0.3, 0.505, head);
  const eyes = [], lids = [], brows = [];
  for (const s of [-1, 1]) { const eg = new THREE.Group(); eg.position.set(s * 0.21, 0.55, 0.5); head.add(eg);
    B(0.22, 0.15, 0.03, M("#f6f3ee", { roughness: 0.3 }), 0, 0, 0.005, eg); B(0.11, 0.13, 0.02, M(o.eye || "#3a2414", { roughness: 0.2 }), 0, 0, 0.022, eg); B(0.055, 0.07, 0.02, M("#070707"), 0, 0, 0.03, eg); B(0.03, 0.03, 0.01, new THREE.MeshBasicMaterial({ color: "#fff" }), 0.025, 0.03, 0.042, eg); eyes.push(eg);
    const lid = B(0.24, 0.17, 0.04, skin, s * 0.21, 0.63, 0.52, head); lid.scale.y = 0.001; lids.push(lid);
    const br = B(0.28, o.browH || 0.06, 0.05, hairM, s * 0.21, 0.71, 0.52, head); brows.push(br); }
  const mouth = new THREE.Group(); mouth.position.set(0, 0.22, 0.5); head.add(mouth);
  const lipM = M(o.lip || "#b0705e", { roughness: 0.5 });
  const cavity = B(0.3, 0.12, 0.02, M("#3a1010"), 0, 0, 0.005, mouth); cavity.scale.y = 0.01;
  const teeth = B(0.26, 0.05, 0.02, M("#f4f0e8"), 0, 0.03, 0.012, mouth); teeth.visible = false;
  const lipU = B(0.34, 0.04, 0.04, lipM, 0, 0.03, 0.02, mouth), lipL = B(0.3, o.lipL || 0.05, 0.04, lipM, 0, -0.03, 0.02, mouth);
  // Haare
  const hs = o.hairStyle || "short"; const r = mulberry32(o.seed || 1);
  if (hs === "short") { B(1.12, 0.24, 1.08, hairM, 0, 0.98, -0.02, head); B(1.12, 0.5, 0.14, hairM, 0, 0.75, -0.5, head); for (const s of [-1, 1]) B(0.08, 0.32, 0.7, hairM, s * 0.56, 0.82, -0.12, head); B(1.1, 0.14, 0.12, hairM, 0, 0.92, 0.5, head); }
  if (hs === "curly") { // Enzo: dichte, wilde Locken, Pony bis knapp über die Augenbrauen
    B(1.14, 0.34, 1.1, hairM, 0, 1.02, -0.02, head); B(1.16, 0.75, 0.2, hairM, 0, 0.62, -0.5, head); for (const s of [-1, 1]) B(0.14, 0.6, 0.85, hairM, s * 0.56, 0.68, -0.06, head);
    const n = 150, im = new THREE.InstancedMesh(UBOX, hairM, n); im.castShadow = true; const dm = new THREE.Object3D();
    for (let i = 0; i < n; i++) { const zone = r(); let x, y, z;
      if (zone < 0.3) { x = (r() - 0.5) * 1.1; y = 0.8 + r() * 0.2; z = 0.48 + r() * 0.12; } // Pony
      else if (zone < 0.65) { x = (r() - 0.5) * 1.25; y = 1.05 + r() * 0.3; z = (r() - 0.5) * 1.15; } // Oberkopf, voluminös
      else if (zone < 0.85) { const s = r() < 0.5 ? -1 : 1; x = s * (0.56 + r() * 0.12); y = 0.45 + r() * 0.65; z = (r() - 0.6) * 0.9; } // Seiten bis über die Ohren
      else { x = (r() - 0.5) * 1.15; y = 0.3 + r() * 0.8; z = -0.52 - r() * 0.12; } // Hinterkopf/Nacken
      dm.position.set(x, y, z); const k = 0.13 + r() * 0.14; dm.scale.set(k, k * (0.8 + r() * 0.5), k); dm.rotation.set(r() * 1.5, r() * 1.5, r() * 1.5); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); }
    head.add(im); }
  if (hs === "swept") { // Bramal: mittellanges, gewelltes Haar, zur Seite/nach hinten gestrichen, Strähnen an der Stirn
    B(1.14, 0.3, 1.1, hairM, 0, 1.02, -0.03, head); B(1.14, 0.6, 0.16, hairM, 0, 0.72, -0.51, head);
    for (const s of [-1, 1]) B(0.12, 0.42, 0.8, hairM, s * 0.56, 0.86, -0.1, head);
    const q1 = B(0.72, 0.24, 0.3, hairM, -0.16, 1.12, 0.38, head); q1.rotation.z = 0.12; // Welle vorne
    const q2 = B(0.5, 0.2, 0.28, hairM, 0.28, 1.08, 0.36, head); q2.rotation.z = -0.25;
    for (const [x, y, rz] of [[-0.3, 0.88, 0.5], [0.34, 0.9, -0.6], [0.02, 0.92, 0.2]]) { const st = B(0.12, 0.26, 0.08, hairM, x, y, 0.52, head); st.rotation.z = rz; } // Strähnen
    const side = B(0.16, 0.24, 0.3, hairM, 0.6, 1.02, 0.28, head); side.rotation.z = -0.4; }
  if (o.beard) { const bm = M(o.beardCol || o.hair || "#2a1e16", { roughness: 0.9 }); // Vollbart (blockig), Mund bleibt frei
    B(0.92, 0.2, 0.14, bm, 0, -0.02, 0.47, head); B(0.62, 0.12, 0.12, bm, 0, 0.12, 0.49, head);
    for (const s of [-1, 1]) { B(0.12, 0.5, 0.5, bm, s * 0.5, 0.22, 0.24, head); B(0.18, 0.2, 0.12, bm, s * 0.38, 0.12, 0.48, head); }
    B(1.0, 0.16, 0.85, bm, 0, -0.05, 0.08, head); B(0.44, 0.06, 0.05, bm, 0, 0.3, 0.52, head); }
  // Arme & Beine
  const arm = (s) => { const sh = new THREE.Group(); sh.position.set(s * (tw / 2 + 0.28), 1.7, 0); spine.add(sh); B(0.55, 1.0, 0.55, o.puffer ? top : top, 0, -0.42, 0, sh); const el = new THREE.Group(); el.position.y = -0.95; sh.add(el); B(0.5, 0.75, 0.5, top, 0, -0.36, 0, el); const hand = B(0.42, 0.36, 0.42, skin, 0, -0.9, 0, el); return { sh, el, hand }; };
  const leg = (s) => { const hp = new THREE.Group(); hp.position.set(s * 0.43, 0, 0); hips.add(hp); B(0.8, 1.5, 0.8, pants, 0, -0.7, 0, hp); const kn = new THREE.Group(); kn.position.y = -1.42; hp.add(kn); B(0.76, 1.3, 0.76, pants, 0, -0.6, 0, kn); B(0.82, 0.32, 1.0, M(o.shoe || "#e8e8e8", { roughness: 0.6 }), 0, -1.38, 0.1, kn); return { hp, kn }; };
  const A = [arm(-1), arm(1)], L = [leg(-1), leg(1)];
  if (o.puffer) { B(1.3, 0.42, 1.05, top, 0, 2.02, -0.02, spine); B(0.05, 1.8, 0.05, M("#8a8a90", { metalness: 1, roughness: 0.3 }), 0.1, 1.0, 0.53, spine); }
  if (o.scarf) { const sc = new THREE.MeshStandardMaterial({ map: plaidTex, roughness: 0.95 }); B(1.0, 0.36, 0.8, sc, 0, 2.12, 0.08, spine); const tail = B(0.38, 0.85, 0.12, sc, 0.28, 1.6, 0.55, spine); tail.rotation.z = 0.12; }
  if (o.hoodie) { B(1.4, 0.55, 0.45, top, 0, 2.05, -0.42, spine); B(1.1, 0.5, 0.06, top, 0, 0.45, 0.47, spine); for (const s of [-1, 1]) B(0.04, 0.5, 0.04, M("#d8d8d8"), s * 0.14, 1.7, 0.48, spine); if (o.print) { const t = canvasTex(256, 96, (c) => { c.clearRect(0, 0, 256, 96); c.fillStyle = "#d8d4c8"; c.font = `700 64px "${FONT}"`; c.textAlign = "center"; c.fillText(o.print, 128, 70); }); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.34), new THREE.MeshStandardMaterial({ map: t, transparent: true })); p.position.set(-0.35, 0.95, 0.455); spine.add(p); } }
  if (o.jacket) { B(1.5, 0.3, 0.6, top, 0, 1.95, 0.1, spine); B(0.5, 1.0, 0.04, M("#e8e8e8"), 0, 1.4, 0.46, spine); }
  root.scale.setScalar(o.scale || 1);
  const a = { root, hips, spine, head, eyes, lids, brows, mouth, cavity, teeth, lipU, lipL, A, L, seed: o.seed || 1, expr: "neutral", talk: 0, look: V(0, 0, 0), smileBase: o.smileBase || 0 };
  a.place = (x, y, z, ry = 0) => { root.position.set(x, y, z); root.rotation.y = ry; root.visible = true; };
  a.face = (expr = "neutral", talk = 0, t = 0) => { a.expr = expr; const E = { neutral: [0, 0, 0.1, a.smileBase], smile: [0, 0.03, 0.1, 1], laugh: [0.05, 0.05, 0.2, 1], sad: [0.35, -0.03, 0.45, -1], shock: [-0.25, 0.06, 0, 0], worried: [0.4, 0.02, 0.15, -0.5], smug: [-0.1, 0.0, 0.4, 0.6], focused: [0.15, -0.02, 0.35, 0] }[expr] || [0, 0, 0.1, 0];
    brows.forEach((b, i) => { const s = i ? 1 : -1; b.rotation.z = s * -E[0]; b.position.y = 0.71 + E[1]; });
    const blink = ((t + a.seed * 0.7) % 3.4) < 0.1; lids.forEach((l) => { const k = blink ? 1 : E[2] * 0.6; l.scale.y = Math.max(0.001, k * 0.17); l.position.y = 0.635 - k * 0.17 / 2 + 0.0; });
    let open = expr === "laugh" ? 0.6 + Math.abs(Math.sin(t * 9)) * 0.3 : expr === "shock" ? 0.6 : 0.0; if (talk > 0) open = Math.max(open, talk);
    const sm = E[3]; cavity.scale.set(0.3 * (1 + Math.max(0, sm) * 0.2), 0.12 * Math.max(0.01, open * 1.2 + (sm > 0.5 ? 0.6 : 0)), 0.02);
    lipL.position.y = -0.03 - open * 0.09 - (sm > 0.5 ? 0.04 : 0); lipU.position.y = 0.03 + open * 0.02; teeth.visible = open > 0.25 || sm > 0.5; teeth.position.y = 0.02;
    mouth.scale.set(1 + Math.max(0, sm) * 0.25, 1, 1); mouth.position.y = 0.22 + sm * 0.015; lipL.scale.x = sm < 0 ? 0.24 : 0.3; };
  a.pose = (p = {}) => { A.forEach((arm, i) => { const s = i ? -1 : 1; arm.sh.rotation.set(p[i ? "aRx" : "aLx"] || 0.05, 0, (p[i ? "aRz" : "aLz"] ?? 0.06 * s)); arm.el.rotation.set(p[i ? "eR" : "eL"] ?? -0.15, 0, 0); });
    L.forEach((leg, i) => { leg.hp.rotation.set(p[i ? "lR" : "lL"] || 0, 0, 0); leg.kn.rotation.set(p[i ? "kR" : "kL"] || 0, 0, 0); });
    head.rotation.set(p.hx || 0, p.hy || 0, p.hz || 0); spine.rotation.set(p.sx || 0, p.sy || 0, p.sz || 0); hips.position.y = 3.05 + (p.by || 0); };
  a.walk = (ph, amt = 1, extra = {}) => { const s = Math.sin(ph) * 0.55 * amt, k = Math.max(0, Math.sin(ph + 1.2)) * 0.7 * amt, k2 = Math.max(0, Math.sin(ph + 1.2 + Math.PI)) * 0.7 * amt; a.pose({ lL: s, lR: -s, kL: k, kR: k2, aLx: -s * 0.8, aRx: s * 0.8, eL: -0.3, eR: -0.3, by: -Math.abs(Math.cos(ph)) * 0.06 * amt, sx: 0.04 * amt, ...extra }); };
  a.run = (ph, extra = {}) => a.walk(ph, 1.6, { sx: 0.25, eL: -1.4, eR: -1.4, ...extra });
  a.idle = (t, extra = {}) => { const b = Math.sin(t * 1.8 + a.seed) * 0.03; a.pose({ hx: b, hz: b * 0.5, sx: b * 0.3, ...extra }); };
  a.sit = (t, extra = {}) => a.pose({ lL: -1.45, lR: -1.4, kL: 1.45, kR: 1.4, by: -1.35, hx: Math.sin(t * 1.5 + a.seed) * 0.03, ...extra });
  root.visible = false; scene.add(root); actors.push(a); return a;
}

// Besetzung (nach den Fotos des Creators)
const BRAMAL_O = { skin: "#f2c9ad", hair: "#5a3a22", hairStyle: "swept", beard: true, beardCol: "#6e4a2e", top: "#141416", hoodie: true, print: "DPC", pantsMat: M("#1e2230", { roughness: 0.9 }), eye: "#6a8294", lip: "#c97a74", blush: true, seed: 3, shoe: "#e8e8e8", smileBase: 0.6 };
const ENZO_O = { skin: "#dcae8a", hair: "#110b07", hairStyle: "curly", puffer: true, scarf: true, topMat: new THREE.MeshStandardMaterial({ map: pufferTex, roughness: 0.45, metalness: 0.05 }), pantsMat: M("#121212"), eye: "#24160c", lip: "#b36f66", lipL: 0.065, browH: 0.075, seed: 5, shoe: "#111" };
const bramal = makeHuman(BRAMAL_O);
const enzo = makeHuman(ENZO_O);
const du = makeHuman({ skin: SKIN.mittel, hair: "#3a2a1a", hairStyle: "short", top: "#d4d0c8", seed: 1 });
const lmx = makeHuman({ skin: SKIN.hell, hair: "#1a1410", hairStyle: "short", top: "#111", seed: 9 }); // Clavicular
const barber = makeHuman({ skin: SKIN.dunkel, hair: "#0e0a08", hairStyle: "short", top: "#1f1f22", seed: 11, beard: true, beardCol: "#0e0a08" });
const junge = makeHuman({ skin: SKIN.mittel, hair: "#2a1a10", hairStyle: "curly", top: "#3a6ea5", seed: 12, scale: 0.92 });
const crowd = []; const TOPS = ["#3a5a7a", "#8a3a3a", "#d8d2c4", "#2f5a3f", "#6a4a7a", "#c8a060", "#202428", "#e0e0e0", "#7a6a5a", "#4a6a8a"];
for (let i = 0; i < 18; i++) { const r = mulberry32(700 + i); crowd.push(makeHuman({ skin: Object.values(SKIN)[Math.floor(r() * 4)], hair: ["#1a1410", "#3a2a1a", "#6a4a2a", "#a07a4a", "#0e0a08"][Math.floor(r() * 5)], hairStyle: r() > 0.7 ? "curly" : "short", top: TOPS[i % TOPS.length], seed: 20 + i, scale: 0.92 + r() * 0.14 })); }

// ---------- Innenräume (unter der Erde, y = -300) ----------
const IY = -300;
function room(cx, cz, w, d, h, wallCol, floorMat) { const g = new THREE.Group(); g.position.set(cx, IY, cz); scene.add(g); const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl); const ce = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M("#f2efe8")); ce.rotation.x = Math.PI / 2; ce.position.y = h; g.add(ce); const wm = M(wallCol, { roughness: 0.9 });
  [[0, h / 2, -d / 2, 0, w], [0, h / 2, d / 2, Math.PI, w], [-w / 2, h / 2, 0, Math.PI / 2, d], [w / 2, h / 2, 0, -Math.PI / 2, d]].forEach(([x, y, z, ry, ww]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(ww, h), wm); p.position.set(x, y, z); p.rotation.y = ry; p.receiveShadow = true; g.add(p); }); return g; }
const wood = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c) => { c.fillStyle = "#8a6a4a"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? "#7a5c3e" : "#94744f"; c.fillRect(0, i * 16, 256, 15); } const r = mulberry32(4); for (let i = 0; i < 400; i++) { c.fillStyle = "rgba(60,40,20,.25)"; c.fillRect(r() * 256, r() * 256, 20 + r() * 40, 1); } }, [3, 3]), roughness: 0.6 });
const tiles = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c) => { c.fillStyle = "#e9e7e2"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#c9c6bf"; c.lineWidth = 3; for (let i = 0; i <= 256; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } }, [4, 4]), roughness: 0.3 });
const skylineTex = canvasTex(1024, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#7aa6e0"); g.addColorStop(1, "#f6dcb6"); c.fillStyle = g; c.fillRect(0, 0, 1024, 512); const r = mulberry32(5);
  c.fillStyle = "#6a9a48"; c.fillRect(0, 360, 1024, 152); for (let i = 0; i < 9; i++) { const x = i * 120 + r() * 30, w = 90 + r() * 20, h = 70 + r() * 30, y = 370; c.fillStyle = `hsl(${r() * 360},50%,70%)`; c.fillRect(x, y - h, w, h); c.fillStyle = ["#5b3a30", "#3d4450", "#6b4f3a"][i % 3]; c.beginPath(); c.moveTo(x - 8, y - h); c.lineTo(x + w / 2, y - h - 40); c.lineTo(x + w + 8, y - h); c.fill();
    c.fillStyle = "#2b3a4c"; c.fillRect(x + 14, y - h + 14, 18, 18); c.fillRect(x + w - 32, y - h + 14, 18, 18); c.fillStyle = "#3d7a34"; c.beginPath(); c.arc(x + w + 14, y - 40, 26, 0, 7); c.fill(); } });
// Schlafzimmer
const bed = room(0, 0, 14, 12, 7, "#d9d4ca", wood);
const bedFrame = box(5, 1, 7, M("#6a5040"), 0.1); bedFrame.position.set(-3, 0.5, -1.5); bed.add(bedFrame);
const mattress = box(4.7, 0.6, 6.7, M("#f2f0ea"), 0.2); mattress.position.set(-3, 1.3, -1.5); bed.add(mattress);
const blanket = box(4.8, 0.35, 4.4, M("#5a7a9a", { roughness: 0.95 }), 0.15); blanket.position.set(-3, 1.75, -0.4); bed.add(blanket);
const pillow = box(2.6, 0.5, 1.2, M("#ffffff"), 0.2); pillow.position.set(-3, 1.8, -4.2); bed.add(pillow);
const winB = new THREE.Mesh(new THREE.PlaneGeometry(5, 4.2), new THREE.MeshBasicMaterial({ map: skylineTex })); winB.position.set(3.2, 3.8, -5.95); bed.add(winB);
bed.add(mesh(new THREE.BoxGeometry(5.4, 0.25, 0.3), M("#f2f2f2"), 3.2, 1.6, -5.85)); bed.add(mesh(new THREE.BoxGeometry(5.4, 0.25, 0.3), M("#f2f2f2"), 3.2, 6.0, -5.85));
const curtL = box(1.6, 4.8, 0.15, M("#c9b89a", { roughness: 1 })); curtL.position.set(1.2, 3.8, -5.6); bed.add(curtL); const curtR = box(1.6, 4.8, 0.15, M("#c9b89a", { roughness: 1 })); curtR.position.set(5.2, 3.8, -5.6); bed.add(curtR);
const morningLight = new THREE.SpotLight("#ffd9a8", 0, 30, 0.6, 0.6, 1.2); morningLight.position.set(3.2, 6, -8); morningLight.target.position.set(-2, 0, 2); bed.add(morningLight, morningLight.target); morningLight.castShadow = true;
const roomFill = new THREE.PointLight("#ffe8d0", 40, 25, 1.5); roomFill.position.set(0, 6, 3); bed.add(roomFill);
// Badezimmer mit Spiegel (Spiegelbild = gespiegelter Raum + Zwilling)
const bath = room(60, 2.5, 10, 12, 7, "#e6e2da", tiles); bath.children[2].visible = false;
function sinkSet(g, z) { const sk = box(3.4, 0.4, 1.6, M("#f4f4f2", { roughness: 0.2 }), 0.15); sk.position.set(0, 2.9, z); g.add(sk); g.add(mesh(new THREE.BoxGeometry(3.4, 2.7, 1.4), M("#8a6a50"), 0, 1.35, z)); const tap = cyl(0.06, 0.06, 0.5, M("#ccc", { metalness: 1, roughness: 0.15 }), 10); tap.position.set(0, 3.3, z + (z < -6 ? 0.5 : -0.5)); g.add(tap); }
sinkSet(bath, -2.6 - 2.5);
for (const [w, h, x, y] of [[10, 0.25, 0, 7.0], [10, 0.25, 0, 0.12], [0.2, 7, -4.95, 3.5], [0.2, 7, 4.95, 3.5]]) bath.add(mesh(new THREE.BoxGeometry(w, h, 0.12), M("#9aa3aa", { metalness: 0.8, roughness: 0.25 }), x, y, -6.0));
const mirrorGlass = new THREE.Mesh(new THREE.PlaneGeometry(10, 7), new THREE.MeshPhysicalMaterial({ color: "#cfe0e6", roughness: 0.02, metalness: 0.2, transparent: true, opacity: 0.1, depthWrite: false })); mirrorGlass.position.set(0, 3.5, -5.98); bath.add(mirrorGlass);

// Spiegel-„Loch“: Rückwand hinter dem Spiegel weg, gespiegelter Raum dahinter
const mirrorRoom = room(60, -9.5, 10, 12, 7, "#e6e2da", tiles); mirrorRoom.children[3].visible = false; sinkSet(mirrorRoom, -2.6 + 9.5 - 6.0 * 0 + 0.0 - 0.0 + (-3.5 + 2.6) * 2 + 0.0 - (-3.5 + 2.6) * 0);
const bathLight = new THREE.PointLight("#fff2dc", 26, 20, 1.5); bathLight.position.set(0, 6.6, 0.5); bath.add(bathLight);
const bathLight2 = new THREE.PointLight("#fff2dc", 16, 20, 1.5); bathLight2.position.set(0, 6.6, -0.5); mirrorRoom.add(bathLight2);
const bramalM = makeHuman(BRAMAL_O);
// Friseursalon
const barberRoom = room(120, 0, 14, 14, 7, "#2a2826", new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (c) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? "#1a1a1a" : "#e8e8e8"; c.fillRect(x * 16, y * 16, 16, 16); } }, [6, 6]), roughness: 0.4 }));
const chair = new THREE.Group(); chair.add(mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.4, 20), M("#888", { metalness: 0.8, roughness: 0.3 }), 0, 0.2, 0)); chair.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.4, 10), M("#888", { metalness: 0.8 }), 0, 0.9, 0)); chair.add(box(2.4, 0.6, 2.2, M("#7a1f1f", { roughness: 0.4 }), 0.2)); chair.children[2].position.y = 1.7; chair.add(box(2.4, 2.8, 0.5, M("#7a1f1f", { roughness: 0.4 }), 0.2)); chair.children[3].position.set(0, 3.2, -1.0); chair.position.set(0, 0, 1); barberRoom.add(chair);
const bMirror = new THREE.Mesh(new THREE.PlaneGeometry(9, 3.6), new THREE.MeshPhysicalMaterial({ color: "#b8c8d0", roughness: 0.05, metalness: 0.9 })); bMirror.position.set(0, 4.2, 6.95); bMirror.rotation.y = Math.PI; barberRoom.add(bMirror);
const menuTex = canvasTex(512, 640, (c) => { c.fillStyle = "#111"; c.fillRect(0, 0, 512, 640); c.fillStyle = "#f2f2f2"; c.font = `700 52px "${FONT}"`; c.textAlign = "center"; c.fillText("PREISE", 256, 80); c.font = `500 38px "${FONT}"`; [["Haarschnitt", "18 €"], ["Bart", "10 €"], ["Kinder", "12 €"]].forEach(([a, b], i) => { c.textAlign = "left"; c.fillText(a, 50, 190 + i * 90); c.textAlign = "right"; c.fillText(b, 462, 190 + i * 90); }); c.fillStyle = "#666"; c.textAlign = "left"; c.fillText("Low Taper Fade", 50, 470); c.textAlign = "right"; c.fillText("—", 462, 470); c.strokeStyle = "#e33"; c.lineWidth = 8; c.beginPath(); c.moveTo(40, 458); c.lineTo(472, 458); c.stroke(); });
const menu = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3), new THREE.MeshStandardMaterial({ map: menuTex, emissive: "#fff", emissiveMap: menuTex, emissiveIntensity: 0.2 })); menu.position.set(-6.9, 4.2, 0); menu.rotation.y = Math.PI / 2; barberRoom.add(menu);
const pole = cyl(0.25, 0.25, 2.4, new THREE.MeshStandardMaterial({ map: canvasTex(64, 256, (c) => { for (let i = -8; i < 24; i++) { c.fillStyle = ["#d22", "#fff", "#24a"][((i % 3) + 3) % 3]; c.beginPath(); c.moveTo(0, i * 16); c.lineTo(64, i * 16 - 30); c.lineTo(64, i * 16 - 14); c.lineTo(0, i * 16 + 16); c.fill(); } }), roughness: 0.3 }), 16); pole.position.set(14.6, 3.4, -55.5); scene.add(pole);
const barberLight = new THREE.PointLight("#fff4e0", 60, 22, 1.4); barberLight.position.set(0, 6.5, 0); barberRoom.add(barberLight);
const clipper = box(0.18, 0.55, 0.14, M("#222", { metalness: 0.4 }), 0.05); scene.add(clipper); clipper.visible = false;
// Dunkles Zimmer (letzter Looksmaxxer)
const dark = room(180, 0, 12, 12, 7, "#1c1d22", M("#22201e", { roughness: 0.9 }));
const desk = box(5, 0.25, 2.4, M("#2a2622"), 0.05); desk.position.set(0, 2.6, -3.6); dark.add(desk); dark.add(mesh(new THREE.BoxGeometry(0.2, 2.6, 2.2), M("#222"), -2.3, 1.3, -3.6)); dark.add(mesh(new THREE.BoxGeometry(0.2, 2.6, 2.2), M("#222"), 2.3, 1.3, -3.6));
const ringLight = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.09, 12, 40), new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#fff6ea", emissiveIntensity: 1.6 })); ringLight.position.set(0, 4.7, -1.0); dark.add(ringLight); dark.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 4.6, 8), M("#111"), 0, 2.3, -1.0));
const phone = box(0.42, 0.85, 0.06, M("#0a0a0a", { metalness: 0.6, roughness: 0.2 }), 0.06); phone.position.set(0, 4.7, -1.0); dark.add(phone);
const ringPL = new THREE.PointLight("#fff2e0", 0, 12, 1.6); ringPL.position.set(0, 4.7, -0.6); dark.add(ringPL);
const monitorTex = canvasTex(512, 300, (c) => { c.fillStyle = "#0b1020"; c.fillRect(0, 0, 512, 300); c.fillStyle = "#4a8cff"; c.font = `700 40px "${FONT}"`; c.fillText("@clavicular", 30, 70); c.fillStyle = "#9ab"; c.font = `400 26px "${FONT}"`; ["Canthal Tilt ........ +", "Gonial Angle ........ 118°", "Hunter Eyes ......... ✓", "Mog Score ........... 9.1"].forEach((l, i) => c.fillText(l, 30, 130 + i * 40)); });
const monitor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.9, 0.1), [M("#111"), M("#111"), M("#111"), M("#111"), new THREE.MeshStandardMaterial({ map: monitorTex, emissive: "#fff", emissiveMap: monitorTex, emissiveIntensity: 0.9 }), M("#111")]); monitor.position.set(1.2, 3.9, -4.6); dark.add(monitor);
const posterTex = canvasTex(256, 384, (c) => { c.fillStyle = "#151515"; c.fillRect(0, 0, 256, 384); c.strokeStyle = "#ddd"; c.lineWidth = 3; c.beginPath(); c.moveTo(60, 80); c.lineTo(70, 260); c.quadraticCurveTo(128, 330, 186, 260); c.lineTo(196, 80); c.stroke(); c.fillStyle = "#ddd"; c.font = `700 30px "${FONT}"`; c.textAlign = "center"; c.fillText("JAWLINE", 128, 360); });
const poster = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.4), new THREE.MeshStandardMaterial({ map: posterTex })); poster.position.set(-2.8, 4.8, -5.95); dark.add(poster);
dark.add(box(2.0, 0.4, 2.0, M("#1a1a1a"), 0.1)); dark.children[dark.children.length - 1].position.set(0, 1.75, 3.6); dark.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.6, 8), M("#333"), 0, 0.8, 3.6));
// Neon-Schriftzug „CLAVICULAR“ an der Wand hinter ihm (im Handy-Shot sichtbar) + Poster an der Schreibtischwand
const neonTex = canvasTex(1024, 220, (c) => { c.clearRect(0, 0, 1024, 220); c.font = `900 150px "${FONT}"`; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = "#ff2d6a"; c.shadowBlur = 30; c.fillStyle = "#ffd0e0"; c.fillText("CLAVICULAR", 512, 115); c.shadowBlur = 0; c.fillText("CLAVICULAR", 512, 115); });
const neon = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 1.33), new THREE.MeshBasicMaterial({ map: neonTex, transparent: true, toneMapped: false })); neon.position.set(0, 6.05, 5.93); neon.rotation.y = Math.PI; neon.scale.setScalar(0.4); dark.add(neon);
const neonPL = new THREE.PointLight("#ff3a7a", 14, 9, 1.6); neonPL.position.set(0, 5.8, 5.2); dark.add(neonPL);
const neon2 = neon.clone(); neon2.scale.setScalar(0.55); neon2.position.set(-2.6, 6.45, -5.93); neon2.rotation.y = 0; dark.add(neon2);
const monitorPL = new THREE.PointLight("#5a8cff", 18, 10, 1.6); monitorPL.position.set(1.2, 3.9, -3.8); dark.add(monitorPL);
// Bildschirme/Fenster, die am Ende angehen
const screens = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5, 1.6), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 1.5, 3.2), toneMapped: false }), screenSpots.length); screens.frustumCulled = false; scene.add(screens);
const screenPos = screenSpots.map(([p, ry], i) => [p, ry, mulberry32(8000 + i)()]);
function updateScreens(t, k) { screenPos.forEach(([p, ry, on], i) => { const vis = k > on; dummy.position.set(p.x, vis ? p.y : -900, p.z); dummy.rotation.set(0, ry, 0); dummy.scale.setScalar(vis ? 1 : 0.0001); dummy.updateMatrix(); screens.setMatrixAt(i, dummy.matrix); }); screens.instanceMatrix.needsUpdate = true; }
const dummy = new THREE.Object3D();

const cafeTable = new THREE.Group(); cafeTable.add(mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.1, 24), M("#e8e2d8", { roughness: 0.4 }), 0, 2.45, 0)); cafeTable.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.4, 10), M("#333"), 0, 1.2, 0)); cafeTable.add(mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.4, 14), M("#fff"), 0.4, 2.7, 0.2)); cafeTable.add(mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.4, 14), M("#fff"), -0.5, 2.7, -0.3)); cafeTable.position.set(12, 0.15, -7.8); scene.add(cafeTable);
for (const [x, z] of [[13.2, -6.6], [10.6, -6.8], [12, -10]]) { const st = box(1.0, 1.6, 1.0, M("#3a2a20"), 0.1); st.position.set(x, 0.95, z); scene.add(st); }
// ---------- Kamera ----------
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
const R0 = (g, x, y, z) => V(g.position.x + x, g.position.y + y, g.position.z + z); // Raum-Koordinaten → Welt

// ---------- Straßen-Bausteine ----------
const walkers = crowd.map((_, i) => { const r = mulberry32(1300 + i); return { x: (r() < 0.5 ? -1 : 1) * (10.2 + r() * 2.6), z0: 30 - r() * 120, dir: r() < 0.5 ? 1 : -1, sp: 1.6 + r() * 0.8, ph: r() * 6 }; });
function streetLife(t, n = 18, skip = []) { crowd.slice(0, n).forEach((c, i) => { if (skip.includes(i)) return; const w = walkers[i]; const z = w.z0 + w.dir * t * w.sp; c.place(w.x, 0.15, z, w.dir > 0 ? 0 : Math.PI); c.walk(t * 6.5 + w.ph, 0.9); c.face(i % 3 ? "neutral" : "smile", 0, t); }); }
function talkAmt(t, who) { const w = TALK.find((q) => q.who === who && t >= q.s && t < q.e); if (!w) return 0; return 0.15 + Math.abs(Math.sin(t * 15 + Math.sin(t * 7) * 2)) * 0.45; }

// ---------- Shots ----------
const S = [];
const shot = (s, e, env, f) => S.push({ s, e, env, f });
shot(0, T.wach, "morgen", (lt, t, d) => { // Hook: über der Skyline, Sturzflug in die Häuserschlucht
  sunFocus(0, 0, -40, 60); streetLife(t); camSpline(lt, d, [V(-70, 120, 150), V(-25, 60, 70), V(0, 22, 30)], [V(0, 0, -300), V(0, 0, -150), V(0, 3, -60)], ease.sine, 55, 52); });
shot(T.wach, T.vorhang, "innen", (lt, t, d) => { // Aufwachen im Bett
  du.place(bed.position.x - 3, IY + 0.25, -2.6, 0); du.sit(t, { aRx: -2.3 + Math.sin(t * 9) * 0.1, eR: -2.0, aRz: 0.25, hx: 0.12 }); du.face(lt > 1.2 ? "neutral" : "sad", 0, t); morningLight.intensity = 30;
  camSpline(lt, d, [R0(bed, 1.5, 5.0, 4.5), R0(bed, 0.6, 4.7, 3.2)], [R0(bed, -3, 4.2, -2.6)], ease.sine, 46, 40); });
shot(T.vorhang, T.keine, "innen", (lt, t, d) => { // Vorhang auf, Licht flutet rein
  const o = ease.io(clamp(lt / 0.8)); curtL.position.x = 1.2 - o * 1.4; curtR.position.x = 5.2 + o * 1.4; morningLight.intensity = 30 + o * 220;
  du.place(bed.position.x + 3.2, IY, -3.8, Math.PI); du.idle(t, { aLx: -1.5 + o, aRx: -1.5 + o, aLz: 0.6, aRz: -0.6 }); du.face("smile", 0, t);
  camSpline(lt, d, [R0(bed, -1, 5.6, 2.5), R0(bed, 0, 5.2, 1.5)], [R0(bed, 3.2, 4, -5.9)], ease.sine, 52, 50); });
shot(T.keine, T.doch, "morgen", (lt, t, d) => { // Kran-Fahrt runter in die Straße (Begriffe werden durchgestrichen)
  sunFocus(0, 0, -30, 50); streetLife(t); camSpline(lt, d, [V(5, 45, 30), V(3, 18, 10), V(2, 6, -2)], [V(0, 10, -60), V(0, 3, -40), V(0, 3, -30)], ease.sine, 54, 50); });
shot(T.doch, T.bramal, "morgen", (lt, t, d) => { // Drohne zieht hoch zu einem Fenster – „Doch einer …“
  sunFocus(-20, 30, -40, 40); streetLife(t); camSpline(lt, d, [V(2, 7, 5), V(-6, 11, -28), V(-15.5, 5.9, -44.2)], [V(-8, 5, -46), V(-20, 6, -46), V(-22, 5.4, -46)], ease.io, 52, 44); grade.uniforms.dark.value = clamp((lt - d + 0.4) / 0.4); });
shot(T.bramal, T.chat, "innen", (lt, t, d) => { // Bramal vor dem Spiegel
  const bx = bath.position.x; bramal.place(bx, IY, -1.2, Math.PI); bramal.idle(t, { aLx: -0.5, aRx: -0.5, eL: -1.2, eR: -1.2, sx: 0.12, hx: 0.08 }); bramal.face("sad", 0, t);
  bramalM.place(bx, IY, -5.8, 0); bramalM.idle(t, { aLx: -0.5, aRx: -0.5, eL: -1.2, eR: -1.2, sx: 0.12, hx: 0.08 }); bramalM.face("sad", 0, t); bramalM.root.scale.x = -1;
  camSpline(lt, d, [V(bx + 4.4, IY + 6.3, 1.8), V(bx + 4.0, IY + 6.1, 1.0)], [V(bx - 0.3, IY + 5.6, -3.2), V(bx - 0.3, IY + 5.7, -4.0)], ease.sine, 52, 46); });
shot(T.chat, T.enzo, "innen", (lt, t, d) => { // „Chat … bin ich cooked?“ – Nah im Spiegel
  const bx = bath.position.x; const tk = talkAmt(t, "B"); bramal.place(bx, IY, -1.2, Math.PI); bramal.idle(t, { aLx: -0.5, aRx: -0.5, eL: -1.2, eR: -1.2, sx: 0.12, hx: 0.12 }); bramal.face("worried", tk, t);
  bramalM.place(bx, IY, -5.8, 0); bramalM.root.scale.x = -1; bramalM.idle(t, { aLx: -0.5, aRx: -0.5, eL: -1.2, eR: -1.2, sx: 0.12, hx: 0.12 }); bramalM.face("worried", tk, t);
  camSpline(lt, d, [V(bx + 0.7, IY + 6.0, -2.5), V(bx + 0.6, IY + 6.0, -2.7)], [V(bx, IY + 5.95, -5.8)], ease.sine, 42, 36); });
shot(T.enzo, T.sucht, "morgen", (lt, t, d) => { // Enzo rennt durch die Stadt (Tracking von vorn)
  sunFocus(-10, 0, -40, 30); streetLife(t, 14); const z = -20 - lt * 6.5; enzo.place(-10.8, 0.15, z, Math.PI); enzo.run(t * 10.5); enzo.face("worried", 0, t);
  camSpline(lt, d, [V(-9.6, 5.4, z - 7.5), V(-9.4, 5.2, z - 7)], [V(-10.8, 4.6, z)], ease.lin, 44, 44); camera.position.add(shake(t, 0.06, 3)); });
shot(T.sucht, T.enzoRuf, "morgen", (lt, t, d) => { // Enzo fragt Passanten nach Hunter Eyes, die zucken mit den Schultern
  sunFocus(-10, 0, -46, 25); const p = crowd[0]; streetLife(t, 12, [0, ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((i) => walkers[i].x < 0)]); enzo.place(-11.2, 0.15, -46, -Math.PI / 2 + 0.3); enzo.idle(t, { aLx: -1.0, aRx: -1.1, eL: -1.0, eR: -0.9, aLz: 0.4, aRz: -0.4, sx: 0.12 }); enzo.face("worried", talkAmt(t + 0.3, "E") * 0, t);
  p.place(-13.4, 0.15, -45.6, Math.PI / 2 + 0.2); const sh = lt > d * 0.5 ? Math.sin((lt - d * 0.5) * 6) * 0.25 : 0; p.idle(t, { aLz: 0.5 + sh, aRz: -0.5 - sh, eL: -1.2, eR: -1.2, hz: 0.1 }); p.face("neutral", 0, t);
  camSpline(lt, d, [V(-4.6, 6.4, -53.0), V(-5.2, 6.2, -52.2)], [V(-12.2, 4.4, -45.8)], ease.sine, 50, 46); });
shot(T.enzoRuf, T.morgen2, "morgen", (lt, t, d) => { // „Bruder, wo sind die Claviculars?“ – Orbit, verzweifelt
  sunFocus(-10, 0, -46, 25); streetLife(t, 12); enzo.place(-11.2, 0.15, -46, 0.4 - lt * 0.2); const g = Math.sin(t * 5) * 0.4; enzo.idle(t, { aLx: -1.4 + g * 0.3, aRx: -1.4 - g * 0.3, aLz: 1.0, aRz: -1.0, eL: -0.6, eR: -0.6, hx: -0.15, sx: -0.08 }); enzo.face("shock", talkAmt(t, "E"), t);
  const a = 0.6 + lt * 0.35; camera.position.set(-11.2 + Math.sin(a) * 6.2, 6.0, -46 + Math.cos(a) * 6.2); camera.lookAt(-11.2, 5.6, -46); camera.fov = 40; camera.updateProjectionMatrix(); });
shot(T.morgen2, T.friseur, "morgen", (lt, t, d) => { // Nächster Morgen: Friseur von außen
  sunFocus(10, 0, -58, 25); streetLife(t, 16); junge.place(11.6, 0.15, -51 - lt * 1.4, Math.PI); junge.walk(t * 6, 0.8); junge.face("smile", 0, t);
  camSpline(lt, d, [V(4, 4.4, -72), V(4.5, 4.6, -69.5)], [V(13.5, 4.2, -57), V(14.0, 4.4, -58.5)], ease.sine, 54, 50); });
shot(T.friseur, T.psl, "innen", (lt, t, d) => { // Im Salon: normaler Haarschnitt
  const bx = barberRoom.position.x; junge.place(bx, IY + 0.15, 1.2, 0); junge.sit(t, { sx: -0.05, aLx: -0.6, aRx: -0.6 }); junge.face("smile", 0, t); barber.place(bx + 1.7, IY, 0.4, -1.13); barber.idle(t, { aRx: -1.6 + Math.sin(t * 6) * 0.15, eR: -1.2, aLx: -1.0, eL: -1.0, hx: 0.25 }); barber.face("focused", 0, t);
  clipper.visible = true; barber.A[1].hand.getWorldPosition(clipper.position); clipper.rotation.set(0.4, 0, 0.3);
  camSpline(lt, d, [V(bx - 2.8, IY + 5.4, 5.6), V(bx - 2.1, IY + 5.2, 4.8)], [V(bx + 0.4, IY + 4.6, 1.2)], ease.sine, 50, 44); });
shot(T.psl, T.hoffnung, "morgen", (lt, t, d) => { // Junge verlässt den Salon, Freunde begrüßen ihn ganz normal
  sunFocus(10, 0, -58, 25); streetLife(t, 12, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((i) => walkers[i].x > 0)); junge.place(11.6, 0.15, -58.5 + lt * 0.3, 0.3); junge.walk(t * 6, 0.4); junge.face("smile", 0, t);
  [[10.0, -52.0, Math.PI - 0.3], [13.4, -52.6, Math.PI + 0.4]].forEach(([x, z, ry], i) => { const c = crowd[14 + i]; c.place(x, 0.15, z, ry); c.idle(t, { aRz: -2.2 + Math.sin(t * 8 + i) * 0.3, eR: -0.3 }); c.face("laugh", 0, t + i); });
  camSpline(lt, d, [V(6.2, 4.6, -64), V(6.6, 4.4, -63)], [V(11.6, 4.0, -57.2)], ease.sine, 46, 42); });
shot(T.hoffnung, T.zimmer, "nacht", (lt, t, d) => { // Nacht: Drohne gleitet zu einem einzelnen leuchtenden Fenster
  sunFocus(0, 0, -60, 60); camSpline(lt, d, [V(0, 60, 40), V(6, 26, -50), V(15.5, 5.9, -98.2)], [V(0, 5, -140), V(20, 6, -100), V(22, 5.4, -100)], ease.io, 54, 44); grade.uniforms.dark.value = clamp((lt - d + 0.35) / 0.35); });
shot(T.zimmer, T.back, "innen", (lt, t, d) => { // Dunkles Zimmer, Ringlicht, Handy auf Stativ
  const dx = dark.position.x; lmx.place(dx, IY + 0.1, -0.2 + 3.6, Math.PI); lmx.sit(t, { sx: 0.05, aLx: -0.9, aRx: -0.9, eL: -0.6, eR: -0.6 }); lmx.face("focused", 0, t); ringPL.intensity = 12;
  hemi.intensity = 0.12; camSpline(lt, d, [V(dx - 4.5, IY + 6.5, 8), V(dx - 3.0, IY + 5.8, 6.2)], [V(dx, IY + 4.4, 1.5)], ease.sine, 48, 40); });
shot(T.back, T.schwarz, "innen", (lt, t, d) => { // „Gentlemen … we are so back.“ – aus der Handy-Kamera
  const dx = dark.position.x; lmx.place(dx, IY + 0.1, 3.4, Math.PI); lmx.sit(t, { sx: -0.08, hx: 0.05, aLx: -0.5, aRx: -0.5 }); lmx.face(lt > d * 0.7 ? "smug" : "focused", talkAmt(t, "L"), t); ringPL.intensity = 10; hemi.intensity = 0.1;
  camSpline(lt, d, [V(dx, IY + 4.75, -0.9), V(dx, IY + 4.75, -0.2)], [V(dx, IY + 4.6, 3.4)], ease.sine, 40, 30); });
shot(T.schwarz, T.wieder, "nacht", (lt, t, d) => { grade.uniforms.dark.value = 1; camera.position.set(0, 7, 20); camera.lookAt(0, 3, -60); });
shot(T.wieder, T.ende, "nacht", (lt, t, d) => { // „… begann alles von vorne“: überall gehen Bildschirme an
  sunFocus(0, 0, -60, 60); updateScreens(t, clamp(lt / 2.6)); grade.uniforms.dark.value = clamp(1 - lt / 0.6) * 0.9;
  camSpline(lt, d, [V(0, 12, 10), V(0, 30, 40)], [V(-4, 2, -40), V(0, 0, -90)], ease.sine, 58, 62); });

// ---------- renderAt ----------
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  for (const a of actors) { a.root.visible = false; a.root.scale.x = Math.abs(a.root.scale.y); a.pose({}); a.face("neutral", 0, t); }
  grade.uniforms.dark.value = 0; grade.uniforms.time.value = t; clipper.visible = false; cafeTable.visible = false; morningLight.intensity = 0; ringPL.intensity = 0;
  curtL.position.x = 1.2; curtR.position.x = 5.2; setEnv(s.env); updateCars(t); updateBirds(t); updateScreens(t, 0);
  s.f(lt, t, d);
  composer.render();
}
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { renderer.compile(scene, camera); ready = true; renderAt(pending); })();
