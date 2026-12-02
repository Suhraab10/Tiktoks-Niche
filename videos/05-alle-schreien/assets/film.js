// „Was wäre, wenn alle Menschen gleichzeitig schreien würden?“ – Cartoon-Menschen (Three.js), reine Funktion der Timeline-Zeit t.
import * as THREE from "./lib/three.module.min.js";
import { RoundedBoxGeometry } from "./lib/addons/RoundedBoxGeometry.js";
import { EffectComposer } from "./lib/addons/EffectComposer.js";
import { RenderPass } from "./lib/addons/RenderPass.js";
import { UnrealBloomPass } from "./lib/addons/UnrealBloomPass.js";
import { ShaderPass } from "./lib/addons/ShaderPass.js";
import { OutputPass } from "./lib/addons/OutputPass.js";
import { T, TALK } from "./timing.js";

const W = 1080, H = 1920, DURATION = T.ende;
const canvas = document.getElementById("film-canvas");

// ---------- Hilfen ----------
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = { io: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2), sine: (u) => 0.5 - Math.cos(Math.PI * u) / 2, out: (u) => 1 - Math.pow(1 - u, 3), in: (u) => u * u * u, lin: (u) => u };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
function shake(t, amp, seed = 1) { return V(Math.sin(t * 17.1 + seed) * 0.6 + Math.sin(t * 31.3 + seed * 2) * 0.4, Math.sin(t * 19.7 + seed * 3) * 0.6 + Math.sin(t * 27.1 + seed) * 0.4, Math.sin(t * 23.3 + seed) * 0.3).multiplyScalar(amp); }
function sway(t, amp, seed = 1) { return V(Math.sin(t * 1.3 + seed) * 0.6 + Math.sin(t * 2.9 + seed * 2) * 0.4, Math.sin(t * 1.7 + seed * 3) * 0.6 + Math.sin(t * 3.3 + seed) * 0.4, 0).multiplyScalar(amp); }
function canvasTex(w, h, draw, rep) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.userData.ctx = c.getContext("2d"); return t; }
const FONT = "Lilita One";
const dummy = new THREE.Object3D();

// ---------- Renderer / Post ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const camera = new THREE.PerspectiveCamera(50, W / H, 0.03, 6000);
const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
const rpass = new RenderPass(new THREE.Scene(), camera); composer.addPass(rpass);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.45, 0.45, 0.92); composer.addPass(bloom);
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, vig: { value: 0.45 }, dark: { value: 0 }, flash: { value: 0 }, red: { value: 0 }, ab: { value: 0 }, sat: { value: 1 }, grain: { value: 0.012 }, time: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vig, dark, flash, red, ab, sat, grain, time; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time*37.1) * 43758.5453); }
    void main(){ vec2 d=vUv-.5; vec2 o=d*ab*0.03; vec4 c=texture2D(tDiffuse,vUv); c.r=texture2D(tDiffuse,vUv+o).r; c.b=texture2D(tDiffuse,vUv-o).b;
      float l=dot(c.rgb,vec3(.299,.587,.114)); c.rgb=mix(vec3(l),c.rgb,sat);
      vec2 e=d; e.x*=.62; float r=length(e); c.rgb*=mix(1.,smoothstep(.8,.2,r),vig);
      c.rgb=mix(c.rgb, vec3(1.,.05,.08), red*smoothstep(.25,.75,r)*0.75);
      c.rgb += (h(vUv*1000.)-.5)*grain; c.rgb=mix(c.rgb,vec3(1.),flash); c.rgb*=1.-dark; gl_FragColor=c; }` });
composer.addPass(grade); composer.addPass(new OutputPass());

// ---------- Material-Hilfen ----------
const matCache = new Map();
function M(color, o = {}) { const k = color + JSON.stringify(o); if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o })); return matCache.get(k); }
function mesh(g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; }
const box = (w, h, d, m, r = 0) => mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), m);
function noiseTex(base, cols, n = 6000, size = 256, rep = [1, 1]) { return canvasTex(size, size, (c) => { c.fillStyle = base; c.fillRect(0, 0, size, size); const r = mulberry32(size + n); for (let i = 0; i < n; i++) { c.fillStyle = cols[Math.floor(r() * cols.length)]; c.globalAlpha = 0.15 + r() * 0.3; c.fillRect(r() * size, r() * size, 1 + r() * 3, 1 + r() * 3); } c.globalAlpha = 1; }, rep); }
function skyDome(sc, top, hor, r = 2500) { const u = { top: { value: new THREE.Color(top) }, hor: { value: new THREE.Color(hor) } }; sc.add(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u,
  vertexShader: "varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: "uniform vec3 top; uniform vec3 hor; varying vec3 p; void main(){ float h=clamp(p.y*1.6,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.55)),1.); }" }))); return u; }

// =====================================================================
// ---------- Cartoon-Menschen (instanziert, Skelett aus Object3D) ----------
// =====================================================================
const G = {
  sph: new THREE.SphereGeometry(1, 22, 16), sphLo: new THREE.SphereGeometry(1, 12, 8),
  cap: new THREE.CapsuleGeometry(1, 2, 6, 14), capLo: new THREE.CapsuleGeometry(1, 2, 3, 8),
  hairCap: new THREE.SphereGeometry(1, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.47), box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 12),
};
const MAT = { cloth: new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.75 }), skin: new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.55 }), eye: new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.25 }),
  pupil: new THREE.MeshStandardMaterial({ color: "#111", roughness: 0.2 }), mouth: new THREE.MeshStandardMaterial({ color: "#3a0b10", roughness: 0.6 }), tongue: new THREE.MeshStandardMaterial({ color: "#e0505e", roughness: 0.5 }),
  teeth: new THREE.MeshStandardMaterial({ color: "#fbf8f0", roughness: 0.3 }), hair: new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.8 }), shoe: new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.5 }) };
const SKINS = ["#f1c7a5", "#e0ac86", "#c98d64", "#a86c45", "#7a4a2c", "#f6d5bd", "#d39c76", "#5c3a24"];
const HAIRS = ["#1a1310", "#3a2516", "#6a4224", "#b07a3e", "#e2c27a", "#0d0b0a", "#8a2a1a", "#c9c3bb"];
const TOPS = ["#e84a4a", "#3a7be0", "#f2c230", "#3fb36a", "#9a4fd6", "#ff8a2a", "#22c2c8", "#ef5fa8", "#f4f1ea", "#2a2d36", "#7ac943", "#2a4c9a", "#d9343f", "#fde047"];
const PANTS = ["#2c3a5a", "#1e2230", "#4a4a52", "#6b5a44", "#22283a", "#3a3530", "#7a8aa0"];
const L = (x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const capS = (r, len) => [r, len / 4, r]; // Einheits-Kapsel: Radius 1, Gesamthöhe 4

function makePeople(sc, max) {
  const sys = { list: [], sc };
  const defs = []; // [key, geo, mat, colorKey]
  const IM = {};
  const add = (key, geo, mat, n) => { const im = new THREE.InstancedMesh(geo, mat, n); im.frustumCulled = false; im.count = 0; im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); sc.add(im); IM[key] = im; return im; };
  const P = [ // key, geo, mat, joint, local, color
    ["pelvis", G.sph, "cloth", "hips", L(0, 0, 0, 0.19, 0.13, 0.14), "pants"],
    ["torso", G.cap, "cloth", "chest", L(0, 0.09, 0, ...capS(0.19, 0.56)), "top"],
    ["neck", G.cyl, "skin", "chest", L(0, 0.38, 0, 0.05, 0.12, 0.05), "skin"],
    ["head", G.sph, "skin", "head", L(0, 0, 0, 0.18, 0.2, 0.18), "skin"],
    ["nose", G.sph, "skin", "head", L(0, -0.015, 0.18, 0.032, 0.035, 0.03), "skin"],
    ["earL", G.sph, "skin", "head", L(-0.178, 0, 0, 0.03, 0.05, 0.03), "skin"], ["earR", G.sph, "skin", "head", L(0.178, 0, 0, 0.03, 0.05, 0.03), "skin"],
    ["uaL", G.cap, "cloth", "shL", L(0, -0.13, 0, ...capS(0.062, 0.3)), "top"], ["uaR", G.cap, "cloth", "shR", L(0, -0.13, 0, ...capS(0.062, 0.3)), "top"],
    ["faL", G.cap, "skin", "elL", L(0, -0.12, 0, ...capS(0.052, 0.27)), "arm"], ["faR", G.cap, "skin", "elR", L(0, -0.12, 0, ...capS(0.052, 0.27)), "arm"],
    ["haL", G.sph, "skin", "elL", L(0, -0.285, 0, 0.058, 0.07, 0.048), "skin"], ["haR", G.sph, "skin", "elR", L(0, -0.285, 0, 0.058, 0.07, 0.048), "skin"],
    ["thL", G.cap, "cloth", "hipL", L(0, -0.2, 0, ...capS(0.085, 0.46)), "pants"], ["thR", G.cap, "cloth", "hipR", L(0, -0.2, 0, ...capS(0.085, 0.46)), "pants"],
    ["shinL", G.cap, "cloth", "knL", L(0, -0.2, 0, ...capS(0.072, 0.44)), "pants"], ["shinR", G.cap, "cloth", "knR", L(0, -0.2, 0, ...capS(0.072, 0.44)), "pants"],
    ["footL", G.sph, "shoe", "knL", L(0, -0.44, 0.04, 0.08, 0.06, 0.13), "shoe"], ["footR", G.sph, "shoe", "knR", L(0, -0.44, 0.04, 0.08, 0.06, 0.13), "shoe"],
  ];
  for (const [k, g, m] of P) add(k, g, MAT[m], max);
  // Gesicht (dynamisch), Haare (Stile)
  for (const k of ["eyeL", "eyeR"]) add(k, G.sph, MAT.eye, max);
  for (const k of ["pupL", "pupR"]) add(k, G.sph, MAT.pupil, max);
  for (const k of ["browL", "browR"]) add(k, G.box, MAT.hair, max);
  add("mouth", G.sph, MAT.mouth, max); add("tongue", G.sph, MAT.tongue, max); add("teeth", G.box, MAT.teeth, max);
  add("hairCap", G.hairCap, MAT.hair, max); add("hairBall", G.sph, MAT.hair, max); add("hairBack", G.cap, MAT.hair, max);
  add("hat", G.cyl, MAT.cloth, max); add("brim", G.cyl, MAT.cloth, max);
  sys.IM = IM; sys.P = P;
  sys.add = (o = {}) => {
    const r = mulberry32(o.seed ?? sys.list.length * 7 + 3);
    const p = { seed: o.seed ?? sys.list.length, r,
      skin: new THREE.Color(o.skin || SKINS[Math.floor(r() * SKINS.length)]), top: new THREE.Color(o.top || TOPS[Math.floor(r() * TOPS.length)]),
      pants: new THREE.Color(o.pants || PANTS[Math.floor(r() * PANTS.length)]), shoe: new THREE.Color(o.shoe || ["#f2f2f2", "#222", "#c83a3a", "#3a5ac8", "#e8d8b0"][Math.floor(r() * 5)]),
      hair: new THREE.Color(o.hair || HAIRS[Math.floor(r() * HAIRS.length)]), style: o.style || ["cap", "cap", "cap", "ball", "long", "bun", "bald", "hat"][Math.floor(r() * 8)],
      hatC: new THREE.Color(o.hatC || TOPS[Math.floor(r() * TOPS.length)]), sleeve: o.sleeve ?? (r() > 0.45), scale: o.scale || (0.92 + r() * 0.16), ph: r() * 10, vis: true, ...o.extra };
    p.arm = p.sleeve ? p.top : p.skin;
    if (o.armCol) p.arm = new THREE.Color(o.armCol);
    const J = {}; const mk = (name, par, x, y, z) => { const j = new THREE.Object3D(); j.position.set(x, y, z); if (par) J[par].add(j); J[name] = j; return j; };
    mk("root", null, 0, 0, 0); mk("hips", "root", 0, 0.92, 0); mk("chest", "hips", 0, 0.16, 0); mk("head", "chest", 0, 0.6, 0);
    mk("shL", "chest", -0.245, 0.34, 0); mk("elL", "shL", 0, -0.275, 0); mk("shR", "chest", 0.245, 0.34, 0); mk("elR", "shR", 0, -0.275, 0);
    mk("hipL", "hips", -0.1, -0.02, 0); mk("knL", "hipL", 0, -0.43, 0); mk("hipR", "hips", 0.1, -0.02, 0); mk("knR", "hipR", 0, -0.43, 0);
    p.J = J; p.pose = {}; sys.list.push(p); return p;
  };
  const m4 = new THREE.Matrix4(), m5 = new THREE.Matrix4();
  const put = (im, i, jointM, local, col) => { m4.multiplyMatrices(jointM, local); im.setMatrixAt(i, m4); if (col) im.setColorAt(i, col); };
  // Pose anwenden → Joint-Rotationen
  sys.apply = (p, t) => {
    const q = p.pose, J = p.J;
    J.root.position.set(q.x || 0, q.y || 0, q.z || 0); J.root.rotation.set(0, q.ry || 0, q.rz || 0); J.root.scale.setScalar(p.scale * (q.sc || 1));
    const walk = q.walk || 0, ph = (q.wph ?? t * 7) + p.ph;
    const bob = (q.bob ?? 0.6) * Math.sin(t * 2.1 + p.ph) * 0.012;
    J.hips.position.y = 0.92 + bob - Math.abs(Math.cos(ph)) * 0.03 * walk + (q.hy || 0) + (q.jump || 0);
    J.hips.rotation.set(q.hrx || 0, 0, 0);
    J.chest.rotation.set((q.lean || 0) + Math.sin(t * 1.7 + p.ph) * 0.02, (q.twist || 0), (q.tilt || 0));
    J.head.rotation.set(-(q.look_up || 0) + Math.sin(t * 1.3 + p.ph * 2) * 0.03, (q.yaw || 0) + Math.sin(t * 0.7 + p.ph) * 0.08 * (q.idleYaw ?? 1), q.roll || 0);
    // Arme: Mischung aus Ruhe, hoch (Schrei), Ohren zuhalten, Hand am Ohr (rechts), Winken
    const up = q.up || 0, cov = q.cover || 0, cup = q.cup || 0, shrug = q.shrug || 0, wv = q.wave || 0, sit = q.sit || 0, hold = q.hold || 0;
    const pump = Math.sin(t * 9 + p.ph) * 0.18 * up;
    for (const s of [-1, 1]) {
      const sh = s < 0 ? J.shL : J.shR, el = s < 0 ? J.elL : J.elR;
      let sz = s * 0.12, sx = 0, ez = 0, ex = -0.18;
      sz = lerp(sz, s * (2.55 + pump), up); sx = lerp(sx, -0.25, up); ez = lerp(ez, s * 0.35, up); ex = lerp(ex, 0, up);
      sz = lerp(sz, s * 2.12, cov); sx = lerp(sx, -0.2, cov); ez = lerp(ez, s * 2.15, cov); ex = lerp(ex, 0, cov);
      sz = lerp(sz, s * 0.5, shrug); ez = lerp(ez, -s * 1.6, shrug); ex = lerp(ex, -0.6, shrug);
      if (s > 0) { sz = lerp(sz, 2.12, cup); sx = lerp(sx, -0.2, cup); ez = lerp(ez, 2.15, cup); ex = lerp(ex, 0, cup); }
      if (s > 0 && wv) { sz = lerp(sz, 2.6 + Math.sin(t * 10) * 0.25, wv); ez = lerp(ez, 0.5, wv); }
      sx = lerp(sx, -0.5, sit); ex = lerp(ex, -1.1, sit);
      sx = lerp(sx, -1.0, hold); sz = lerp(sz, s * 0.1, hold); ex = lerp(ex, -1.2, hold); ez = lerp(ez, -s * 0.4, hold);
      if (q.arms) { const a = q.arms[s < 0 ? 0 : 1]; if (a) { sx = a[0]; sz = a[1]; ex = a[2]; ez = a[3]; } }
      sh.rotation.set(sx, 0, sz); el.rotation.set(ex, 0, ez);
    }
    const sw = Math.sin(ph) * 0.5 * walk;
    J.hipL.rotation.set(lerp(sw, -1.5, sit), 0, 0); J.hipR.rotation.set(lerp(-sw, -1.5, sit), 0, 0);
    J.knL.rotation.set(lerp(Math.max(0, Math.sin(ph + 1.3)) * 0.8 * walk, 1.5, sit), 0, 0); J.knR.rotation.set(lerp(Math.max(0, Math.sin(ph + 1.3 + Math.PI)) * 0.8 * walk, 1.5, sit), 0, 0);
    if (sit) J.hips.position.y = lerp(J.hips.position.y, q.seatY ?? 0.55, sit);
    J.root.updateMatrixWorld(true);
  };
  sys.update = (t, camPos, detailDist = 40) => {
    let n = 0, nf = 0; const C = sys.IM;
    for (const p of sys.list) {
      if (!p.vis) continue;
      sys.apply(p, t); const J = p.J, q = p.pose;
      for (const [k, , , j, loc, ck] of P) put(C[k], n, J[j].matrixWorld, loc, ck === "arm" ? p.arm : p[ck]);
      // Haare
      const hm = J.head.matrixWorld; const st = p.style;
      const hc = (k, loc) => { put(C[k], C[k].__n, hm, loc, p.hair); C[k].__n++; };
      if (st === "cap" || st === "long" || st === "bun") hc("hairCap", L(0, 0.025, -0.012, 0.192, 0.212, 0.192, -0.32, 0, 0));
      if (st === "ball") hc("hairBall", L(0, 0.08, -0.03, 0.24, 0.22, 0.23));
      if (st === "long") hc("hairBack", L(0, -0.1, -0.12, ...capS(0.15, 0.36)));
      if (st === "bun") hc("hairBall", L(0, 0.2, -0.1, 0.08, 0.08, 0.08));
      if (st === "hat") { put(C.hat, C.hat.__n, hm, L(0, 0.13, -0.01, 0.185, 0.14, 0.185), p.hatC); C.hat.__n++; put(C.brim, C.brim.__n, hm, L(0, 0.08, 0.1, 0.17, 0.02, 0.15), p.hatC); C.brim.__n++; }
      // Gesicht
      const d = camPos ? hm.elements[12] - camPos.x : 0, dz = camPos ? hm.elements[14] - camPos.z : 0, dy = camPos ? hm.elements[13] - camPos.y : 0;
      if (!camPos || d * d + dz * dz + dy * dy < detailDist * detailDist) {
        const sc = q.scream || 0, talk = q.talk || 0, sm = q.smile || 0;
        const open = Math.max(sc * (0.85 + Math.sin(t * 23 + p.ph) * 0.15), talk);
        const mw = 0.05 + open * 0.022 + sm * 0.02, mh = 0.008 + open * 0.07;
        const squint = q.squint ?? sc * 0.5;
        for (const s of [-1, 1]) { const k = s < 0 ? "L" : "R";
          put(C["eye" + k], nf, hm, L(s * 0.068, 0.035, 0.155, 0.05, 0.056 * (1 - squint * 0.75) * (q.wide ? 1.25 : 1), 0.03), null);
          put(C["pup" + k], nf, hm, L(s * 0.068 + (q.px || 0) * 0.02, 0.03 + (q.py || 0) * 0.015, 0.182, 0.024, 0.028 * (1 - squint * 0.8), 0.012), null);
          const ang = (q.brow ?? (sc ? 0.45 : 0)) * -s; put(C["brow" + k], nf, hm, L(s * 0.07, 0.11 + (q.browUp || 0) * 0.02 - Math.abs(ang) * 0.01, 0.168, 0.07, 0.016, 0.016, 0, 0, ang), p.hair); }
        put(C.mouth, nf, hm, L(0, -0.088 - open * 0.025, 0.158, mw, mh, 0.028), null);
        put(C.tongue, nf, hm, L(0, -0.088 - open * 0.055, 0.164, mw * 0.62, Math.max(0.001, mh * 0.35), 0.022), null);
        put(C.teeth, nf, hm, L(0, -0.088 - open * 0.025 + mh * 0.82, 0.176, mw * 1.3, open > 0.15 || sm > 0.5 ? 0.016 : 0.0001, 0.01), null);
        nf++;
      }
      n++;
    }
    for (const [k] of P) { C[k].count = n; C[k].instanceMatrix.needsUpdate = true; C[k].instanceColor.needsUpdate = true; }
    for (const k of ["eyeL", "eyeR", "pupL", "pupR", "browL", "browR", "mouth", "tongue", "teeth"]) { C[k].count = nf; C[k].instanceMatrix.needsUpdate = true; C[k].instanceColor.needsUpdate = true; }
    for (const k of ["hairCap", "hairBall", "hairBack", "hat", "brim"]) { C[k].count = C[k].__n || 0; C[k].__n = 0; C[k].instanceMatrix.needsUpdate = true; C[k].instanceColor.needsUpdate = true; }
  };
  for (const k of ["hairCap", "hairBall", "hairBack", "hat", "brim"]) IM[k].__n = 0;
  return sys;
}

// Ferne Menge (sehr einfach: Körper + Kopf + Haare + Arme), Arme hoch beim Schreien
function makeFarCrowd(sc, pts, seed = 1) {
  const n = pts.length; const r = mulberry32(seed);
  const body = new THREE.InstancedMesh(G.capLo, MAT.cloth, n), head = new THREE.InstancedMesh(G.sphLo, MAT.skin, n), hair = new THREE.InstancedMesh(G.sphLo, MAT.hair, n), arms = new THREE.InstancedMesh(G.capLo, MAT.cloth, n * 2);
  for (const im of [body, head, hair, arms]) { im.frustumCulled = false; sc.add(im); }
  const D = pts.map(([x, z, ry]) => ({ x, z, ry: ry ?? Math.PI + (r() - 0.5) * 0.6, s: 0.9 + r() * 0.2, ph: r() * 10, top: new THREE.Color(TOPS[Math.floor(r() * TOPS.length)]), skin: new THREE.Color(SKINS[Math.floor(r() * SKINS.length)]), hair: new THREE.Color(HAIRS[Math.floor(r() * HAIRS.length)]), lazy: r() }));
  D.forEach((d, i) => { body.setColorAt(i, d.top); head.setColorAt(i, d.skin); hair.setColorAt(i, d.hair); arms.setColorAt(i * 2, d.top); arms.setColorAt(i * 2 + 1, d.top); });
  const f = { D, update(t, scream = 0, waveFn = null) {
    D.forEach((d, i) => { let up = scream * (d.lazy < 0.85 ? 1 : 0.3); if (waveFn) up = waveFn(d, t); const b = Math.sin(t * 2 + d.ph) * 0.02 + Math.abs(Math.sin(t * 9 + d.ph)) * 0.04 * up;
      dummy.position.set(d.x, (0.95 + b) * d.s, d.z); dummy.rotation.set(0, d.ry, 0); dummy.scale.set(0.22 * d.s, 0.24 * d.s, 0.16 * d.s); dummy.updateMatrix(); body.setMatrixAt(i, dummy.matrix);
      dummy.position.set(d.x, (1.62 + b) * d.s, d.z); dummy.rotation.set(-up * 0.3, d.ry, 0); dummy.scale.set(0.19 * d.s, 0.21 * d.s, 0.19 * d.s); dummy.updateMatrix(); head.setMatrixAt(i, dummy.matrix);
      dummy.position.set(d.x, (1.68 + b) * d.s, d.z); dummy.scale.set(0.2 * d.s, 0.18 * d.s, 0.2 * d.s); dummy.updateMatrix(); hair.setMatrixAt(i, dummy.matrix);
      for (const s of [-1, 1]) { const a = lerp(0.12, 2.7 + Math.sin(t * 9 + d.ph) * 0.15, up) * s; const cx = Math.cos(d.ry), sx = Math.sin(d.ry);
        const ox = s * 0.25, len = 0.3; const mx = ox + Math.sin(a) * len, my = 1.35 - Math.cos(a) * len; // Mitte des Arms in lokal (x,y)
        dummy.position.set(d.x + cx * mx * d.s, (my + b) * d.s, d.z - sx * mx * d.s); dummy.rotation.set(0, d.ry, a); dummy.scale.set(0.06 * d.s, 0.16 * d.s, 0.06 * d.s); dummy.updateMatrix(); arms.setMatrixAt(i * 2 + (s > 0 ? 1 : 0), dummy.matrix); } });
    for (const im of [body, head, hair, arms]) im.instanceMatrix.needsUpdate = true; } };
  return f;
}

// =====================================================================
// ---------- Szene 1: Times Square bei Nacht ----------
// =====================================================================
const TS = new THREE.Scene();
skyDome(TS, "#070a1e", "#3a2350");
TS.fog = new THREE.FogExp2("#2a1d3c", 0.0045);
TS.add(new THREE.HemisphereLight("#8a8ad8", "#2a1c24", 1.1));
const moon = new THREE.DirectionalLight("#b8b0ff", 0.6); moon.position.set(-30, 80, 40); TS.add(moon);
const tsLights = [["#ff3a6a", -16, 10, -30], ["#3ad8ff", 16, 12, -45], ["#ffd23a", -16, 9, -70], ["#7a5aff", 14, 10, -10], ["#ff8a2a", 0, 22, -110], ["#3aff8a", -14, 8, 12]];
for (const [c, x, y, z] of tsLights) { const l = new THREE.PointLight(c, 160, 70, 1.6); l.position.set(x, y, z); TS.add(l); }
const front = new THREE.PointLight("#ffe8d8", 1.6, 8, 1.2); TS.add(front); // Füll-Licht für Nahaufnahmen (folgt der Kamera)
// Boden
const plaza = new THREE.MeshStandardMaterial({ map: noiseTex("#2c2a33", ["#24222a", "#35333d", "#3e3a44"], 9000, 256, [40, 60]), roughness: 0.55, metalness: 0.15 });
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(400, 600), plaza); p.rotation.x = -Math.PI / 2; p.position.set(0, 0, -100); TS.add(p); }
for (let z = 40; z > -230; z -= 6) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 2.6), M("#d8d0b0", { roughness: 0.6 })); s.rotation.x = -Math.PI / 2; s.position.set(0, 0.01, z); TS.add(s); }
// Rote Tribüne (Treppe) hinten links
for (let i = 0; i < 8; i++) TS.add(mesh(new THREE.BoxGeometry(10, 0.45, 1.2), new THREE.MeshStandardMaterial({ color: "#c81e2e", emissive: "#ff2030", emissiveIntensity: 0.35, roughness: 0.4 }), -9, 0.22 + i * 0.45, -86 - i * 1.2));
// Gebäude + Werbetafeln
function windowsTex(seed, base = "#1a1c26") { return canvasTex(256, 512, (c) => { c.fillStyle = base; c.fillRect(0, 0, 256, 512); const r = mulberry32(seed); for (let y = 8; y < 512; y += 22) for (let x = 8; x < 256; x += 20) { const on = r(); c.fillStyle = on > 0.72 ? `hsl(${38 + r() * 20},80%,${55 + r() * 25}%)` : on > 0.5 ? "#2c3346" : "#141621"; c.fillRect(x, y, 13, 14); } }); }
const winTex = [windowsTex(1), windowsTex(2, "#20222e"), windowsTex(3, "#16181f")];
function adTex(kind, seed) { return canvasTex(512, 768, (c, w, h) => { const r = mulberry32(seed); const hue = Math.floor(r() * 360);
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, `hsl(${hue},85%,${35 + r() * 15}%)`); g.addColorStop(1, `hsl(${(hue + 60) % 360},90%,${20 + r() * 15}%)`); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff"; c.shadowColor = "rgba(0,0,0,.4)"; c.shadowBlur = 12;
  if (kind[0] === "big") { c.font = `${kind[2] || 190}px "${FONT}"`; c.fillText(kind[1], w / 2, h * 0.42); c.font = `56px "${FONT}"`; c.fillText(kind[3] || "", w / 2, h * 0.72); }
  if (kind[0] === "circle") { c.beginPath(); c.arc(w / 2, h * 0.4, 170, 0, 7); c.fillStyle = `hsl(${(hue + 180) % 360},90%,60%)`; c.fill(); c.fillStyle = "#fff"; c.font = `110px "${FONT}"`; c.fillText(kind[1], w / 2, h * 0.4); c.font = `60px "${FONT}"`; c.fillText(kind[3] || "", w / 2, h * 0.8); }
  if (kind[0] === "stripes") { for (let i = 0; i < 9; i++) { c.fillStyle = `hsla(${(hue + i * 30) % 360},90%,60%,.85)`; c.fillRect(0, i * 90, w, 50); } c.fillStyle = "#fff"; c.font = `150px "${FONT}"`; c.fillText(kind[1], w / 2, h / 2); }
}); }
const ADS = [["big", "FIZZ", 200, "Jetzt mit 0 % Langeweile"], ["circle", "NOVA", 0, "Das neue Phone"], ["stripes", "GLOW"], ["big", "LUNA", 180, "Parfum der Nacht"], ["big", "PIXEL", 170, "Spiele ab Freitag"], ["circle", "MEGA", 0, "Burger 2 für 1"],
  ["big", "ROCKET", 150, "Energy Drink"], ["stripes", "SALE"], ["big", "WOW", 220, "Der Film des Jahres"], ["circle", "ZING", 0, "Kaugummi"], ["big", "TIMES SQ", 120, "New York"], ["stripes", "NYC"], ["big", "BOOM", 200, "Sneaker"], ["circle", "YUM", 0, "Pizza 24/7"]];
const adMeshes = [];
function building(x, z, w, d, h, seed, face) {
  const mat = new THREE.MeshStandardMaterial({ map: winTex[seed % 3], emissive: "#fff", emissiveMap: winTex[seed % 3], emissiveIntensity: 0.55, roughness: 0.6 });
  winTex[seed % 3].wrapS = winTex[seed % 3].wrapT = THREE.RepeatWrapping;
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); b.position.set(x, h / 2, z); TS.add(b);
  const r = mulberry32(seed * 13);
  const nAds = 1 + Math.floor(r() * 3);
  for (let i = 0; i < nAds; i++) { const aw = Math.min(d * 0.8, 8 + r() * 8), ah = aw * (1.1 + r() * 0.5); const tex = adTex(ADS[(seed * 3 + i) % ADS.length], seed * 7 + i);
    const ad = new THREE.Mesh(new THREE.PlaneGeometry(aw, ah), new THREE.MeshStandardMaterial({ map: tex, emissive: "#fff", emissiveMap: tex, emissiveIntensity: 1.25, roughness: 0.4 }));
    const y = 5 + ah / 2 + i * (ah + 2.5); if (y + ah / 2 > h - 2) break; ad.position.set(x + face * (w / 2 + 0.15), y, z + (r() - 0.5) * (d - aw) * 0.6); ad.rotation.y = face * Math.PI / 2; TS.add(ad); adMeshes.push(ad); }
  // Leuchtband unten
  const band = new THREE.Mesh(new THREE.PlaneGeometry(d, 1.2), new THREE.MeshBasicMaterial({ color: new THREE.Color().setHSL(r(), 1, 0.55), toneMapped: false })); band.position.set(x + face * (w / 2 + 0.2), 4.2, z); band.rotation.y = face * Math.PI / 2; TS.add(band);
}
let bs = 1;
for (const side of [-1, 1]) for (let z = 50; z > -200; ) { const d = 16 + mulberry32(bs * 5)() * 14, w = 20, h = 40 + mulberry32(bs * 9)() * 110; building(side * (24 + w / 2), z - d / 2, w, d, h, bs++, -side); z -= d + 0.5; }
for (let i = 0; i < 8; i++) building(-70 + i * 20, -232, 19, 20, 50 + mulberry32(i + 70)() * 120, 60 + i, 0); // Rückwand
for (let i = 0; i < 6; i++) { const b = TS.children[TS.children.length - 1]; } // (Platzhalter)
// Turm am Ende (Countdown-Bildschirm)
const tower = new THREE.Mesh(new THREE.BoxGeometry(18, 120, 14), new THREE.MeshStandardMaterial({ map: winTex[0], emissive: "#fff", emissiveMap: winTex[0], emissiveIntensity: 0.5 })); tower.position.set(0, 60, -175); TS.add(tower);
const cdTex = canvasTex(512, 640, () => {});
const cdScreen = new THREE.Mesh(new THREE.PlaneGeometry(16, 20), new THREE.MeshBasicMaterial({ map: cdTex, toneMapped: false })); cdScreen.position.set(0, 34, -167.8); TS.add(cdScreen);
let cdLast = "";
function drawCountdown(txt, sub, col = "#ffffff", bg = "#0a0f2a") { const key = txt + sub + col + bg; if (key === cdLast) return; cdLast = key; const c = cdTex.userData.ctx; c.fillStyle = bg; c.fillRect(0, 0, 512, 640);
  c.strokeStyle = "#3ad8ff"; c.lineWidth = 10; c.strokeRect(10, 10, 492, 620); c.fillStyle = col; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = col; c.shadowBlur = 40; c.font = `${txt.length > 3 ? 150 : 400}px "${FONT}"`; c.fillText(txt, 256, 300);
  c.shadowBlur = 0; c.font = `52px "${FONT}"`; c.fillStyle = "#ffe11a"; c.fillText(sub, 256, 560); cdTex.needsUpdate = true; }
for (let i = 0; i < 3; i++) { const t2 = adTex(ADS[(i * 5 + 2) % ADS.length], 300 + i); const s = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), new THREE.MeshStandardMaterial({ map: t2, emissive: "#fff", emissiveMap: t2, emissiveIntensity: 1.2 })); s.position.set(0, 54 + i * 14, -167.8); TS.add(s); }
// Laufschrift („Eilmeldung“)
const tickTex = canvasTex(2048, 128, (c) => { c.fillStyle = "#0a0a12"; c.fillRect(0, 0, 2048, 128); c.fillStyle = "#ff3a3a"; c.font = `80px "${FONT}"`; c.textBaseline = "middle"; c.fillText("+++ EILMELDUNG: DIE GANZE WELT SCHREIT +++ EILMELDUNG: DIE GANZE WELT SCHREIT +++", 10, 66); });
tickTex.wrapS = THREE.RepeatWrapping;
const ticker = new THREE.Mesh(new THREE.PlaneGeometry(40, 2.5), new THREE.MeshBasicMaterial({ map: tickTex, toneMapped: false })); ticker.position.set(-23.8, 9, -40); ticker.rotation.y = Math.PI / 2; TS.add(ticker);
// Taxi (Alarmanlage)
const taxi = new THREE.Group(); { const y = new THREE.MeshPhysicalMaterial({ color: "#f5c518", metalness: 0.4, roughness: 0.3, clearcoat: 1 }); const gl = new THREE.MeshPhysicalMaterial({ color: "#1a222c", roughness: 0.05, metalness: 0.5 });
  const b1 = box(2.0, 0.8, 4.6, y, 0.25); b1.position.y = 0.75; taxi.add(b1); const b2 = box(1.75, 0.65, 2.4, gl, 0.25); b2.position.set(0, 1.4, -0.2); taxi.add(b2);
  const sign = box(0.8, 0.28, 0.3, new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#fff6c0", emissiveIntensity: 0.8 }), 0.05); sign.position.set(0, 1.85, -0.2); taxi.add(sign);
  for (const [x, z] of [[-1, 1.5], [1, 1.5], [-1, -1.5], [1, -1.5]]) { const w = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.25, 16), M("#151515"), x, 0.42, z); w.rotation.z = Math.PI / 2; taxi.add(w); }
  taxi.userData.blink = []; for (const [x, z] of [[-0.85, 2.31], [0.85, 2.31], [-0.85, -2.31], [0.85, -2.31]]) { const l = box(0.4, 0.18, 0.06, new THREE.MeshStandardMaterial({ color: "#ffb020", emissive: "#ff9a00", emissiveIntensity: 0 }), 0.03); l.position.set(x, 0.9, z); taxi.add(l); taxi.userData.blink.push(l); }
  const pl = new THREE.PointLight("#ff9a00", 0, 8, 1.5); pl.position.set(0, 1.5, 0); taxi.add(pl); taxi.userData.pl = pl; }
taxi.position.set(17.5, 0, -40); taxi.rotation.y = 0.3; TS.add(taxi);
// Tauben
const pigeonBody = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), M("#8a8e9a", { roughness: 0.8 }), 160), pigeonWing = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.06, 0.5), M("#6a6e7a", { roughness: 0.8 }), 320);
pigeonBody.frustumCulled = pigeonWing.frustumCulled = false; TS.add(pigeonBody, pigeonWing);
const PIG = Array.from({ length: 160 }, (_, i) => { const r = mulberry32(4000 + i); return { x: 4 + r() * 18, z: -18 - r() * 40, y0: 0.05, vx: (r() - 0.5) * 6, vy: 5 + r() * 6, vz: (r() - 0.5) * 6 - 2, d: r() * 0.4, ph: r() * 6 }; });
function updatePigeons(t, t0) { PIG.forEach((p, i) => { const lt = Math.max(0, t - t0 - p.d); const fly = lt > 0; const x = p.x + p.vx * lt, y = p.y0 + p.vy * lt + (fly ? 0.4 : 0), z = p.z + p.vz * lt;
  dummy.position.set(x, y + 0.18, z); dummy.rotation.set(fly ? -0.4 : 0, Math.atan2(p.vx, p.vz), 0); dummy.scale.set(0.16, 0.14, 0.26); dummy.updateMatrix(); pigeonBody.setMatrixAt(i, dummy.matrix);
  for (const s of [-1, 1]) { const fl = fly ? Math.sin(lt * 26 + p.ph) * 0.9 : 0.05; const o = new THREE.Object3D(); o.position.copy(dummy.position); o.rotation.copy(dummy.rotation); o.updateMatrix(); const m = new THREE.Matrix4().makeRotationZ(s * fl); m.premultiply(new THREE.Matrix4().makeTranslation(s * 0.22, 0.03, 0)); const sm = new THREE.Matrix4().makeScale(0.34, 1, 0.5); m.multiply(sm); o.matrix.multiply(m); pigeonWing.setMatrixAt(i * 2 + (s > 0 ? 1 : 0), o.matrix); } });
  pigeonBody.instanceMatrix.needsUpdate = pigeonWing.instanceMatrix.needsUpdate = true; }
// Kinderwagen + Hund
const stroller = new THREE.Group(); { const m = M("#2a6ae0", { roughness: 0.5 }); const bx = box(0.75, 0.42, 0.95, m, 0.12); bx.position.y = 0.68; stroller.add(bx); const hood = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 10, 0, Math.PI, 0, Math.PI / 2), m); hood.rotation.y = Math.PI / 2; hood.position.set(0, 0.86, -0.3); stroller.add(hood);
  for (const [x, z] of [[-0.35, 0.35], [0.35, 0.35], [-0.35, -0.35], [0.35, -0.35]]) { const w = mesh(new THREE.TorusGeometry(0.17, 0.04, 8, 16), M("#222"), x, 0.2, z); w.rotation.y = Math.PI / 2; stroller.add(w); }
  const hb = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6), M("#ccc", { metalness: 0.8 }), 0, 1.0, 0.65); hb.rotation.x = 0.6; stroller.add(hb); }
stroller.position.set(1.6, 0, -3.2); stroller.rotation.y = -0.5; TS.add(stroller);
const dog = new THREE.Group(); const dogJaw = new THREE.Group(); { const f = M("#c8894a", { roughness: 0.8 }), dk = M("#6a4426");
  const body = mesh(G.sph, f, 0, 0.42, 0); body.scale.set(0.2, 0.18, 0.36); dog.add(body); const head = new THREE.Group(); head.position.set(0, 0.62, 0.34); dog.add(head);
  const hd = mesh(G.sph, f); hd.scale.set(0.16, 0.15, 0.16); head.add(hd); const sn = mesh(G.sph, f, 0, -0.03, 0.15); sn.scale.set(0.09, 0.07, 0.1); head.add(sn); const nose = mesh(G.sph, M("#111"), 0, -0.01, 0.24); nose.scale.setScalar(0.03); head.add(nose);
  for (const s of [-1, 1]) { const e = mesh(G.sph, M("#111", { roughness: 0.2 }), s * 0.07, 0.04, 0.13); e.scale.setScalar(0.025); head.add(e); const ear = mesh(G.sph, dk, s * 0.13, 0.04, -0.02); ear.scale.set(0.05, 0.12, 0.07); ear.rotation.z = s * 0.4; head.add(ear); }
  dogJaw.position.set(0, -0.07, 0.08); head.add(dogJaw); const jaw = mesh(G.sph, f, 0, -0.01, 0.08); jaw.scale.set(0.08, 0.03, 0.1); dogJaw.add(jaw); const mouthIn = mesh(G.sph, MAT.mouth, 0, -0.06, 0.15); mouthIn.scale.set(0.06, 0.04, 0.05); head.add(mouthIn);
  for (const [x, z] of [[-0.1, 0.2], [0.1, 0.2], [-0.1, -0.2], [0.1, -0.2]]) { const l = mesh(G.cap, f, x, 0.15, z); l.scale.set(0.05, 0.07, 0.05); dog.add(l); }
  const tail = mesh(G.cap, f, 0, 0.55, -0.38); tail.scale.set(0.035, 0.06, 0.035); tail.rotation.x = -0.7; dog.add(tail); dog.userData = { head, tail }; }
dog.position.set(0.4, 0, -3.6); dog.rotation.y = 0.4; TS.add(dog);
// Smartwatch-Nahaufnahme (eigenes Arm-Requisit)
const wrist = new THREE.Group(); const watchTex = canvasTex(320, 380, () => {}); let watchLast = -1;
{ const sleeve = mesh(G.cap, M("#ff7a1a", { roughness: 0.85 }), 0, 0, 0.0); sleeve.scale.set(0.075, 0.09, 0.075); sleeve.rotation.x = Math.PI / 2; sleeve.position.z = -0.3; wrist.add(sleeve);
  const fa = mesh(G.cap, M("#e0ac86", { roughness: 0.55 }), 0, 0, -0.05); fa.scale.set(0.05, 0.07, 0.048); fa.rotation.x = Math.PI / 2; wrist.add(fa);
  const hand = mesh(G.sph, M("#e0ac86", { roughness: 0.55 }), 0, 0, 0.2); hand.scale.set(0.06, 0.03, 0.08); wrist.add(hand);
  const strap = mesh(new THREE.TorusGeometry(0.055, 0.016, 8, 24), M("#18181c", { roughness: 0.5 }), 0, 0, 0.06); wrist.add(strap);
  const caseM = box(0.075, 0.02, 0.09, M("#2a2a30", { metalness: 0.8, roughness: 0.25 }), 0.012); caseM.position.set(0, 0.058, 0.06); wrist.add(caseM);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.076), new THREE.MeshBasicMaterial({ map: watchTex, toneMapped: false })); scr.rotation.x = -Math.PI / 2; scr.position.set(0, 0.0695, 0.06); wrist.add(scr); }
wrist.position.set(0, -50, 0); TS.add(wrist);
function drawWatch(k) { if (k === watchLast) return; watchLast = k; const c = watchTex.userData.ctx; c.fillStyle = "#000"; c.fillRect(0, 0, 320, 380); c.textAlign = "center";
  c.fillStyle = k % 2 ? "#ffcc00" : "#ff9500"; c.beginPath(); c.moveTo(160, 40); c.lineTo(220, 140); c.lineTo(100, 140); c.closePath(); c.fill(); c.fillStyle = "#000"; c.font = `80px "${FONT}"`; c.fillText("!", 160, 132);
  c.fillStyle = "#fff"; c.font = `44px "${FONT}"`; c.fillText("LAUTSTÄRKE", 160, 200); c.fillStyle = "#ffcc00"; c.font = `92px "${FONT}"`; c.fillText("120 dB", 160, 295); c.fillStyle = "#bbb"; c.font = `30px "${FONT}"`; c.fillText("Gefahr fürs Gehör", 160, 350); watchTex.needsUpdate = true; }
// POV-Hände mit Handy (hängen an der Kamera)
const povRig = new THREE.Group(); { const sl = M("#ff7a1a", { roughness: 0.85 }), sk = M("#e0ac86", { roughness: 0.55 });
  for (const s of [-1, 1]) { const a = mesh(G.cap, sl, s * 0.13, -0.3, -0.25); a.scale.set(0.05, 0.07, 0.05); a.rotation.set(-1.1, 0, -s * 0.5); povRig.add(a); const h = mesh(G.sph, sk, s * 0.06, -0.19, -0.42); h.scale.set(0.04, 0.05, 0.035); povRig.add(h); }
  const ph = box(0.085, 0.17, 0.012, M("#111", { metalness: 0.6, roughness: 0.2 }), 0.01); ph.position.set(0.05, -0.2, -0.5); ph.rotation.set(0.15, 0, -0.08); povRig.add(ph);
  const recTex = canvasTex(160, 320, (c) => { const g = c.createLinearGradient(0, 0, 0, 320); g.addColorStop(0, "#1a2050"); g.addColorStop(1, "#3a1a40"); c.fillStyle = g; c.fillRect(0, 0, 160, 320); c.fillStyle = "#ff2a3a"; c.beginPath(); c.arc(30, 30, 12, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = `28px "${FONT}"`; c.fillText("REC", 50, 40); c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 3; c.strokeRect(20, 80, 120, 160); c.fillStyle = "#ffe11a"; c.fillRect(60, 280, 40, 14); });
  const ps = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.155), new THREE.MeshBasicMaterial({ map: recTex, toneMapped: false })); ps.position.set(0.05, -0.2, -0.493); ps.rotation.set(0.15, 0, -0.08); povRig.add(ps); }
camera.add(povRig); povRig.visible = false;
TS.add(camera);

// Menschenmenge Times Square (Sperrzonen: Held/Kumpel, Kamera-Wege, Kinderwagen)
const tsFree = (x, z) => (x > -1.1 && x < 1.7 && z > -1.9 && z < 1.5) || (Math.hypot(x - 1.6, z + 6) < 2.3 && z > -6.6) || Math.hypot(x - 1.3, z + 3.4) < 1.2 || Math.hypot(x - 5.2, z + 12.5) < 1.6 || Math.hypot(x + 2.5, z + 15.5) < 1.6;
const tsP = makePeople(TS, 520);
const hero = tsP.add({ seed: 1, top: "#ff7a1a", pants: "#2c3a5a", skin: "#e0ac86", hair: "#3a2516", style: "cap", sleeve: true, scale: 1, shoe: "#f2f2f2" });
const kumpel = tsP.add({ seed: 2, top: "#2fbf71", pants: "#1e2230", skin: "#c98d64", hair: "#1a1310", style: "hat", hatC: "#e84a4a", sleeve: true, scale: 1.02 });
const solo = tsP.add({ seed: 3, top: "#3a7be0", pants: "#4a4a52", skin: "#f1c7a5", hair: "#b07a3e", style: "cap", sleeve: false, scale: 1 });
const baby = tsP.add({ seed: 4, top: "#ffd1e8", pants: "#ffd1e8", skin: "#f6d5bd", hair: "#6a4224", style: "bald", scale: 0.33 });
hero.base = [0, 0]; kumpel.base = [0.75, 0.15]; solo.base = [1.6, -6];
const crowdTS = [];
{ const r = mulberry32(77); let i = 0; while (crowdTS.length < 500) { i++; const x = (r() - 0.5) * 34, z = 6 - r() * 42; if (tsFree(x, z)) continue;
  if (crowdTS.some((p) => Math.hypot(p.base[0] - x, p.base[1] - z) < 0.62)) continue; const p = tsP.add({ seed: 100 + i }); p.base = [x, z]; crowdTS.push(p); } }
const farPts = []; { const r = mulberry32(91); for (let i = 0; i < 4200; i++) { const x = (r() - 0.5) * 44, z = -34 - r() * 128; if (x < -4 && x > -14 && z < -84 && z > -97) continue; if (x > 9 && z < -29 && z > -47) continue; farPts.push([x, z]); } for (let i = 0; i < 700; i++) farPts.push([(r() - 0.5) * 44, 6 + r() * 40]); }
const farTS = makeFarCrowd(TS, farPts, 5);

// =====================================================================
// ---------- Szene 2: Weltall (Erde + ISS) ----------
// =====================================================================
const SP = new THREE.Scene();
{ const st = new THREE.BufferGeometry(); const r = mulberry32(3); const a = []; for (let i = 0; i < 6000; i++) { const v = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(2000); a.push(v.x, v.y, v.z); } st.setAttribute("position", new THREE.Float32BufferAttribute(a, 3)); SP.add(new THREE.Points(st, new THREE.PointsMaterial({ color: "#ffffff", size: 2.2, sizeAttenuation: false }))); }
const spSun = new THREE.DirectionalLight("#fff4e8", 3.2); spSun.position.set(-200, 80, 160); SP.add(spSun); SP.add(new THREE.AmbientLight("#405070", 0.35));
const CONT = [
  [[-168, 65], [-140, 70], [-95, 72], [-80, 63], [-60, 55], [-52, 47], [-70, 43], [-76, 35], [-81, 25], [-90, 30], [-97, 26], [-105, 20], [-95, 16], [-85, 10], [-80, 8], [-90, 14], [-105, 22], [-115, 30], [-125, 40], [-125, 50], [-135, 58], [-150, 60], [-165, 60]],
  [[-50, 60], [-42, 60], [-20, 70], [-20, 80], [-60, 82], [-70, 76], [-55, 68]],
  [[-80, 8], [-60, 10], [-50, 0], [-35, -7], [-40, -22], [-48, -28], [-58, -38], [-65, -42], [-68, -55], [-75, -50], [-73, -35], [-70, -18], [-78, -5], [-80, 0]],
  [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [3, 51], [8, 54], [8, 57], [5, 62], [15, 69], [28, 71], [40, 67], [40, 55], [30, 45], [28, 41], [22, 36], [15, 38], [12, 44], [3, 42], [-5, 36]],
  [[-17, 15], [-17, 21], [-10, 30], [-5, 36], [10, 37], [20, 32], [32, 31], [35, 28], [43, 12], [51, 12], [45, 0], [40, -15], [35, -25], [20, -35], [17, -30], [12, -17], [13, -5], [8, 4], [-8, 5], [-15, 10]],
  [[28, 41], [30, 45], [40, 55], [40, 67], [60, 70], [80, 73], [110, 77], [140, 72], [180, 68], [170, 60], [160, 55], [140, 52], [135, 45], [128, 35], [122, 31], [120, 22], [108, 20], [105, 10], [100, 5], [103, 1], [98, 8], [98, 16], [92, 22], [88, 22], [80, 15], [77, 8], [72, 20], [67, 25], [57, 25], [50, 30], [48, 30], [55, 23], [58, 20], [52, 16], [45, 13], [43, 15], [35, 30], [35, 36]],
  [[130, 31], [135, 34], [140, 36], [142, 40], [141, 45], [139, 42], [137, 36], [131, 34]],
  [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [141, -38], [131, -31], [115, -34]],
  [[-5, 50], [1, 51], [0, 53], [-3, 58], [-6, 57], [-4, 54]], [[95, 5], [105, -6], [115, -8], [120, -9], [125, -8], [118, -3], [110, -2], [100, 0]], [[45, -15], [50, -15], [49, -25], [44, -24]],
];
const EW = 2048, EH = 1024; const ex = (lon) => ((lon + 180) / 360) * EW, ey = (lat) => ((90 - lat) / 180) * EH;
function landPath(c) { c.beginPath(); for (const poly of CONT) { poly.forEach(([lo, la], i) => (i ? c.lineTo(ex(lo), ey(la)) : c.moveTo(ex(lo), ey(la)))); c.closePath(); } }
const earthTex = canvasTex(EW, EH, (c) => { const g = c.createLinearGradient(0, 0, 0, EH); g.addColorStop(0, "#14365e"); g.addColorStop(0.5, "#1d4f8a"); g.addColorStop(1, "#14365e"); c.fillStyle = g; c.fillRect(0, 0, EW, EH);
  landPath(c); c.fillStyle = "#4f8a3c"; c.fill(); c.save(); landPath(c); c.clip(); const r = mulberry32(8); for (let i = 0; i < 9000; i++) { c.fillStyle = ["#6f9a45", "#3f7432", "#a08a58", "#c2aa6a", "#5e8c3a"][Math.floor(r() * 5)]; c.globalAlpha = 0.5; c.beginPath(); c.arc(r() * EW, r() * EH, 4 + r() * 18, 0, 7); c.fill(); } c.globalAlpha = 1;
  c.fillStyle = "rgba(200,170,100,.6)"; c.fillRect(ex(-15), ey(32), ex(35) - ex(-15), ey(15) - ey(32)); c.restore();
  c.fillStyle = "#eef4f8"; c.fillRect(0, ey(-68), EW, EH); c.fillRect(0, 0, EW, ey(78)); });
const landMask = canvasTex(EW / 2, EH / 2, (c) => { c.fillStyle = "#000"; c.fillRect(0, 0, EW / 2, EH / 2); c.scale(0.5, 0.5); landPath(c); c.fillStyle = "#fff"; c.fill(); });
const earth = new THREE.Mesh(new THREE.SphereGeometry(100, 96, 64), new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.8, metalness: 0 })); SP.add(earth);
const cloudTex = canvasTex(1024, 512, (c) => { c.clearRect(0, 0, 1024, 512); const r = mulberry32(12); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.08})`; c.beginPath(); c.ellipse(r() * 1024, 60 + r() * 392, 6 + r() * 26, 2 + r() * 6, 0, 0, 7); c.fill(); } });
const clouds = new THREE.Mesh(new THREE.SphereGeometry(100.8, 64, 48), new THREE.MeshStandardMaterial({ map: cloudTex, transparent: true, depthWrite: false })); SP.add(clouds);
const screamU = { t: { value: 0 }, amt: { value: 0 }, mask: { value: landMask } };
const screamGlow = new THREE.Mesh(new THREE.SphereGeometry(100.4, 96, 64), new THREE.ShaderMaterial({ uniforms: screamU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `uniform float t, amt; uniform sampler2D mask; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    void main(){ float m=texture2D(mask,vUv).r; vec2 g=floor(vUv*vec2(420.,210.)); float n=h(g); float pulse=0.5+0.5*sin(t*9.+n*40.); float dots=step(0.55,n)*pulse; vec3 c=vec3(1.,.42,.12)*(dots*0.7+0.08)*m*amt; gl_FragColor=vec4(c,1.); }` }));
SP.add(screamGlow);
const atmo = new THREE.Mesh(new THREE.SphereGeometry(104, 64, 48), new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color("#5aa8ff") }, k: { value: 1 } }, transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: "varying vec3 n; varying vec3 v; void main(){ n=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); v=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }",
  fragmentShader: "uniform vec3 c; uniform float k; varying vec3 n; varying vec3 v; void main(){ float f=pow(1.-abs(dot(n,v)),3.); gl_FragColor=vec4(c*f*1.6*k,1.); }" })); SP.add(atmo);
// Schallwellen-Schalen in der Atmosphäre (stoppen am Rand des Alls)
const shells = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), new THREE.MeshBasicMaterial({ color: "#ffb070", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, wireframe: true })); SP.add(m); return m; });
// ISS (stilisiert)
const iss = new THREE.Group(); { const wm = M("#e8e8ea", { metalness: 0.5, roughness: 0.4 }); const panel = new THREE.MeshStandardMaterial({ map: canvasTex(128, 256, (c) => { c.fillStyle = "#1b2c5a"; c.fillRect(0, 0, 128, 256); c.strokeStyle = "#c8a24a"; c.lineWidth = 2; for (let i = 0; i < 256; i += 16) { c.beginPath(); c.moveTo(0, i); c.lineTo(128, i); c.stroke(); } c.beginPath(); c.moveTo(64, 0); c.lineTo(64, 256); c.stroke(); }), metalness: 0.6, roughness: 0.3, emissive: "#0a1a3a", emissiveIntensity: 0.4 });
  const truss = mesh(new THREE.BoxGeometry(22, 0.6, 0.6), M("#b8b8bc", { metalness: 0.7 }), 0, 0, 0); iss.add(truss);
  for (const z of [-1, 1]) for (const x of [-9, -6, 6, 9]) { const p = mesh(new THREE.BoxGeometry(2.4, 0.05, 7.5), panel, x, 0, z * 4.2); iss.add(p); }
  const mod = (x, z, l, r, ry) => { const c = mesh(new THREE.CylinderGeometry(r, r, l, 20), wm, x, -1.2, z); c.rotation.set(Math.PI / 2, 0, ry || 0); iss.add(c); };
  mod(0, 0, 9, 0.9); mod(0, 5, 4, 0.8); mod(0, -5, 4, 0.8); { const c = mesh(new THREE.CylinderGeometry(0.8, 0.8, 5, 20), wm, 2.8, -1.2, 0); c.rotation.z = Math.PI / 2; iss.add(c); }
  for (const x of [-3.5, 3.5]) { const r = mesh(new THREE.BoxGeometry(0.1, 3, 2.2), M("#f2f2f2"), x, 1.6, 0); iss.add(r); }
  const win = mesh(G.sph, new THREE.MeshStandardMaterial({ color: "#ffd9a0", emissive: "#ffcf80", emissiveIntensity: 1.2 }), 0, -2.1, 3.5); win.scale.set(0.3, 0.12, 0.3); iss.add(win); }
iss.scale.setScalar(0.12); SP.add(iss);

// =====================================================================
// ---------- Szene 3: Innenräume (Tokio-Büro, Berliner U-Bahn, Zahnarzt, Cockpit, ISS innen) ----------
// =====================================================================
const RM = new THREE.Scene(); RM.background = new THREE.Color("#0a0a0f");
RM.add(new THREE.HemisphereLight("#fff6e8", "#3a3430", 0.75));
const rmP = makePeople(RM, 24);
function roomBox(cx, w, d, h, wall, floor, ceil = "#f2efe8") { const g = new THREE.Group(); g.position.set(cx, 0, 0); RM.add(g); const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), typeof floor === "string" ? M(floor, { roughness: 0.6 }) : floor); fl.rotation.x = -Math.PI / 2; g.add(fl);
  const ce = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M(ceil)); ce.rotation.x = Math.PI / 2; ce.position.y = h; g.add(ce); const wm = typeof wall === "string" ? M(wall, { roughness: 0.9 }) : wall;
  [[0, h / 2, -d / 2, 0, w], [0, h / 2, d / 2, Math.PI, w], [-w / 2, h / 2, 0, Math.PI / 2, d], [w / 2, h / 2, 0, -Math.PI / 2, d]].forEach(([x, y, z, ry, ww]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(ww, h), wm); p.position.set(x, y, z); p.rotation.y = ry; g.add(p); });
  const l = new THREE.PointLight("#fff2e0", 6, 14, 1.4); l.position.set(0, h - 0.3, 0.5); g.add(l); return g; }
function sign(g, text, bg, fg, x, y, z, w, ry = 0, fs = 80) { const t = canvasTex(512, 128, (c) => { c.fillStyle = bg; c.fillRect(0, 0, 512, 128); c.fillStyle = fg; c.font = `${fs}px "${FONT}"`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, 256, 68); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshStandardMaterial({ map: t, emissive: "#fff", emissiveMap: t, emissiveIntensity: 0.5 })); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; }
// Tokio-Büro (x = 0)
const office = roomBox(0, 8, 8, 3, "#e6e8ec", "#8a9098");
{ const nightTex = canvasTex(512, 256, (c) => { c.fillStyle = "#0b1030"; c.fillRect(0, 0, 512, 256); const r = mulberry32(31); for (let i = 0; i < 40; i++) { const x = r() * 512, w = 20 + r() * 40, h = 60 + r() * 180; c.fillStyle = "#151a33"; c.fillRect(x, 256 - h, w, h); for (let y = 256 - h + 6; y < 256; y += 10) for (let xx = x + 3; xx < x + w - 4; xx += 8) if (r() > 0.5) { c.fillStyle = "#ffd27a"; c.fillRect(xx, y, 4, 5); } } c.fillStyle = "#ff2a4a"; c.fillRect(380, 40, 8, 120); });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 2.2), new THREE.MeshBasicMaterial({ map: nightTex })); win.position.set(0, 1.6, -3.98); office.add(win);
  sign(office, "TOKIO", "#c8102e", "#ffffff", -2.6, 2.6, -3.9, 1.8);
  for (const x of [-2.4, 0, 2.4]) { const d = box(1.8, 0.06, 0.9, M("#f4f4f2"), 0.02); d.position.set(x, 0.75, -0.6); office.add(d); const mon = box(0.9, 0.55, 0.05, new THREE.MeshStandardMaterial({ color: "#111", emissive: "#3a7be0", emissiveIntensity: 0.6 }), 0.02); mon.position.set(x, 1.15, -0.85); office.add(mon); }
}
// Berliner U-Bahn (x = 30)
const ubahn = roomBox(30, 3, 12, 2.4, "#f2d23a", M("#4a4a52", { roughness: 0.9 }), "#f4f1e6");
{ for (const s of [-1, 1]) for (let z = -5; z <= 5; z += 2.5) { const seat = box(0.55, 0.45, 1.8, M("#2a4c9a", { roughness: 0.9 }), 0.06); seat.position.set(s * 1.15, 0.45, z); ubahn.add(seat); const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), new THREE.MeshBasicMaterial({ color: "#0b0d14" })); win.position.set(s * 1.49, 1.5, z); win.rotation.y = -s * Math.PI / 2; ubahn.add(win); }
  for (let z = -4; z <= 4; z += 2.6) { const pole = mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.4, 8), M("#f2c230", { metalness: 0.6, roughness: 0.3 }), 0.5, 1.2, z); ubahn.add(pole); }
  sign(ubahn, "U2 · Alexanderplatz", "#0b0d14", "#ffb020", 0, 2.05, -5.95, 1.9, 0, 64); }
// Zahnarzt (x = 60)
const dent = roomBox(60, 6, 6, 3, "#e8f4f2", "#cfd8d6");
{ const ch = new THREE.Group(); const cm = M("#3fb3a6", { roughness: 0.4 }); const s = box(0.7, 0.18, 1.4, cm, 0.08); s.position.set(0, 0.6, 0); ch.add(s); const b = box(0.7, 0.9, 0.18, cm, 0.08); b.position.set(0, 1.0, -0.75); b.rotation.x = -0.6; ch.add(b); const f = box(0.6, 0.15, 0.7, cm, 0.06); f.position.set(0, 0.5, 0.95); f.rotation.x = 0.3; ch.add(f); ch.add(mesh(new THREE.CylinderGeometry(0.1, 0.25, 0.5, 12), M("#ddd"), 0, 0.25, 0)); dent.add(ch);
  const lampArm = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 8), M("#ddd"), 0.6, 2.4, -0.2); lampArm.rotation.z = 0.8; dent.add(lampArm); const lamp = mesh(G.sph, new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#fff8e0", emissiveIntensity: 1.2 }), 0.15, 2.05, -0.2); lamp.scale.set(0.2, 0.08, 0.15); dent.add(lamp);
  sign(dent, "ZAHNARZTPRAXIS", "#ffffff", "#1a8a7e", 0, 2.4, -2.95, 2.2, 0, 66); }
// Cockpit (x = 90)
const cock = roomBox(90, 4, 4, 2.4, "#3a3d44", "#2a2c30", "#3a3d44");
{ const skyTex = canvasTex(512, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "#2a6ae0"); g.addColorStop(0.7, "#8ac0ff"); g.addColorStop(1, "#f2f6ff"); c.fillStyle = g; c.fillRect(0, 0, 512, 256); const r = mulberry32(5); for (let i = 0; i < 30; i++) { c.fillStyle = "rgba(255,255,255,.8)"; c.beginPath(); c.ellipse(r() * 512, 160 + r() * 90, 30 + r() * 60, 10 + r() * 14, 0, 0, 7); c.fill(); } });
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.1), new THREE.MeshBasicMaterial({ map: skyTex })); ws.position.set(0, 1.65, -1.98); cock.add(ws);
  const dash = box(3.8, 0.5, 0.8, M("#1c1e22"), 0.05); dash.position.set(0, 0.95, -1.5); cock.add(dash);
  const instTex = canvasTex(512, 128, (c) => { c.fillStyle = "#050608"; c.fillRect(0, 0, 512, 128); for (let i = 0; i < 6; i++) { c.strokeStyle = ["#3aff8a", "#3ad8ff", "#ffd23a"][i % 3]; c.lineWidth = 4; c.beginPath(); c.arc(42 + i * 85, 64, 34, 0, 7); c.stroke(); c.beginPath(); c.moveTo(42 + i * 85, 64); c.lineTo(42 + i * 85 + 24, 44); c.stroke(); } });
  const inst = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.4), new THREE.MeshBasicMaterial({ map: instTex, toneMapped: false })); inst.position.set(0, 1.21, -1.1); inst.rotation.x = -0.5; cock.add(inst);
  for (const x of [-0.75, 0.75]) { const seat = box(0.7, 1.2, 0.2, M("#5a4a3a"), 0.06); seat.position.set(x, 0.9, 0.55); cock.add(seat); const yoke = mesh(new THREE.TorusGeometry(0.15, 0.025, 8, 16, Math.PI), M("#222"), x, 1.15, -0.65); yoke.rotation.z = Math.PI; cock.add(yoke); } }
// ISS innen (x = 120)
const issIn = new THREE.Group(); issIn.position.set(120, 0, 0); RM.add(issIn);
{ const tube = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 10, 24, 1, true), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c) => { c.fillStyle = "#e9e9e4"; c.fillRect(0, 0, 256, 256); const r = mulberry32(2); for (let i = 0; i < 30; i++) { c.fillStyle = ["#d8d8d2", "#c8ccd0", "#3a7be0", "#e84a4a", "#f2c230", "#bbb"][Math.floor(r() * 6)]; c.fillRect(r() * 240, r() * 240, 10 + r() * 40, 8 + r() * 30); } c.strokeStyle = "#b8b8b2"; for (let i = 0; i < 256; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.stroke(); } }, [3, 2]), side: THREE.BackSide, roughness: 0.7 }));
  tube.rotation.x = Math.PI / 2; tube.position.y = 1.6; issIn.add(tube); const l = new THREE.PointLight("#f4f8ff", 7, 12, 1.3); l.position.set(0, 2.6, 0); issIn.add(l);
  const port = mesh(new THREE.CircleGeometry(0.45, 24), new THREE.MeshBasicMaterial({ map: earthTex }), 0, 1.6, -4.9); issIn.add(port); }
// Personen in den Räumen
const tokio = [rmP.add({ seed: 501, top: "#f4f1ea", pants: "#2a2d36", skin: "#f1c7a5", hair: "#0d0b0a", style: "cap" }), rmP.add({ seed: 502, top: "#f4f1ea", pants: "#2a2d36", skin: "#e0ac86", hair: "#1a1310", style: "bun" }), rmP.add({ seed: 503, top: "#2a4c9a", pants: "#2a2d36", skin: "#f1c7a5", hair: "#0d0b0a", style: "cap" })];
const ubPeople = [rmP.add({ seed: 511, top: "#e84a4a" }), rmP.add({ seed: 512, top: "#3fb36a" }), rmP.add({ seed: 513, top: "#9a4fd6", style: "ball" }), rmP.add({ seed: 514, top: "#f2c230" })];
const dentist = rmP.add({ seed: 521, top: "#f4f1ea", pants: "#f4f1ea", skin: "#c98d64", hair: "#1a1310", style: "cap", sleeve: true }), patient = rmP.add({ seed: 522, top: "#3a7be0", skin: "#f1c7a5", hair: "#e2c27a", style: "long" });
const pilot = rmP.add({ seed: 531, top: "#f4f1ea", pants: "#22283a", skin: "#e0ac86", hair: "#3a2516", style: "hat", hatC: "#22283a" }), copilot = rmP.add({ seed: 532, top: "#f4f1ea", pants: "#22283a", skin: "#7a4a2c", hair: "#0d0b0a", style: "hat", hatC: "#22283a" });
const astro = [rmP.add({ seed: 541, top: "#f2f2f0", pants: "#e8e8e4", skin: "#f1c7a5", hair: "#b07a3e", style: "cap" }), rmP.add({ seed: 542, top: "#f2f2f0", pants: "#e8e8e4", skin: "#a86c45", hair: "#1a1310", style: "ball" })];

// =====================================================================
// ---------- Szene 4: Kreis aus 8 Milliarden (Einheit: km) ----------
// =====================================================================
const DK = new THREE.Scene();
const dkSky = skyDome(DK, "#2a3e70", "#e8a070", 3000); DK.fog = new THREE.FogExp2("#c89880", 0.0042);
DK.add(new THREE.HemisphereLight("#cfe0ff", "#6a5a40", 1.2)); const dkSun = new THREE.DirectionalLight("#ffd0a0", 2.0); dkSun.position.set(-200, 120, -100); DK.add(dkSun);
const landTex = canvasTex(2048, 2048, (c) => { c.fillStyle = "#6a8a48"; c.fillRect(0, 0, 2048, 2048); const r = mulberry32(44); for (let i = 0; i < 3000; i++) { c.fillStyle = ["#7a9a52", "#5a7a3e", "#8a8a5a", "#9a8a60", "#4f7038"][Math.floor(r() * 5)]; c.globalAlpha = 0.5; c.fillRect(r() * 2048, r() * 2048, 20 + r() * 90, 20 + r() * 90); } c.globalAlpha = 1;
  c.strokeStyle = "#3a6aa0"; c.lineWidth = 14; c.beginPath(); c.moveTo(0, 300); for (let x = 0; x <= 2048; x += 64) c.lineTo(x, 300 + Math.sin(x * 0.01) * 120 + x * 0.6); c.stroke(); c.fillStyle = "#2a5a90"; c.beginPath(); c.moveTo(2048, 1200); c.lineTo(2048, 2048); c.lineTo(1300, 2048); c.quadraticCurveTo(1700, 1500, 2048, 1200); c.fill();
  c.strokeStyle = "rgba(220,210,190,.6)"; c.lineWidth = 4; for (let i = 0; i < 18; i++) { c.beginPath(); c.moveTo(r() * 2048, 0); c.lineTo(r() * 2048, 2048); c.stroke(); } });
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ map: landTex, roughness: 1 })); g.rotation.x = -Math.PI / 2; DK.add(g); }
const diskU = { R: { value: 25 }, t: { value: 0 }, amt: { value: 0 } };
const crowdDisk = new THREE.Mesh(new THREE.CircleGeometry(1, 256), new THREE.ShaderMaterial({ uniforms: diskU, transparent: true,
  vertexShader: "varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `uniform float R, t, amt; varying vec2 p; float h(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); }
    void main(){ float r=length(p); float edge=1.-smoothstep(0.985,1.0,r+ (h(floor(p*400.))-.5)*0.01); vec2 g=floor(p*170.); float n=h(g); vec3 col=0.55+0.45*cos(6.28*(n+vec3(0.,.33,.67)));
      col=mix(vec3(0.55,0.36,0.28), col, 0.7); float shade=0.45+0.4*h(g+3.); vec3 c=col*shade*0.8; c+=vec3(1.,.35,.1)*amt*(0.3+0.7*step(.6,h(g+floor(t*12.)))); gl_FragColor=vec4(c,edge); }` }));
crowdDisk.rotation.x = -Math.PI / 2; crowdDisk.position.y = 0.05; DK.add(crowdDisk);
const youPin = new THREE.Group(); { const c = mesh(new THREE.ConeGeometry(0.6, 1.6, 16), new THREE.MeshBasicMaterial({ color: "#ff7a1a", toneMapped: false })); c.rotation.x = Math.PI; c.position.y = 1.3; youPin.add(c); const s = mesh(G.sph, new THREE.MeshBasicMaterial({ color: "#ff7a1a", toneMapped: false }), 0, 2.4, 0); s.scale.setScalar(0.75); youPin.add(s); } DK.add(youPin);
const soundRing = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 256), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.6, 0.6), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })); soundRing.rotation.x = -Math.PI / 2; soundRing.position.y = 0.15; DK.add(soundRing);
const soundRing2 = soundRing.clone(); soundRing2.material = soundRing.material.clone(); DK.add(soundRing2);
const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: "varying vec3 n; varying vec3 v; void main(){ n=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); v=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }",
  fragmentShader: "uniform float k; varying vec3 n; varying vec3 v; void main(){ float f=pow(1.-abs(dot(n,v)),2.5); gl_FragColor=vec4(vec3(1.,.85,.7)*(f*1.8+0.06)*k,1.); }" })); DK.add(dome);
const measure = new THREE.Group(); { const m = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }); const bar = mesh(new THREE.BoxGeometry(50, 0.6, 0.6), m, 0, 0.6, 0); measure.add(bar); for (const s of [-1, 1]) { const e = mesh(new THREE.BoxGeometry(0.6, 4, 0.6), m, s * 25, 0.6, 0); measure.add(e); } } DK.add(measure); measure.position.z = 0;

// =====================================================================
// ---------- Szene 5: Feld – Menschen bis zum Horizont ----------
// =====================================================================
const FD = new THREE.Scene();
skyDome(FD, "#2a3e70", "#f0a878"); FD.fog = new THREE.FogExp2("#d8a088", 0.011);
FD.add(new THREE.HemisphereLight("#d8e4ff", "#6a5040", 1.3)); const fdSun = new THREE.DirectionalLight("#ffc890", 2.2); fdSun.position.set(-60, 30, -80); FD.add(fdSun);
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshStandardMaterial({ map: noiseTex("#5a7038", ["#4a6030", "#6a8040", "#7a7a48"], 9000, 256, [120, 120]), roughness: 1 })); g.rotation.x = -Math.PI / 2; FD.add(g); }
const fdP = makePeople(FD, 260);
const fdCrowd = []; { const r = mulberry32(55); let i = 0; while (fdCrowd.length < 250) { i++; const x = (r() - 0.5) * 22, z = 4 - r() * 26; if (Math.hypot(x - 1.2, z + 6) < 1.3) continue; if (fdCrowd.some((p) => Math.hypot(p.base[0] - x, p.base[1] - z) < 0.62)) continue; const p = fdP.add({ seed: 900 + i }); p.base = [x, z]; fdCrowd.push(p); } }
const fdFarPts = []; { const r = mulberry32(66); for (let i = 0; i < 9000; i++) { const x = (r() - 0.5) * 140, z = -22 - r() * 160; fdFarPts.push([x, z]); } }
const farFD = makeFarCrowd(FD, fdFarPts, 9);

// =====================================================================
// ---------- Kamera ----------
// =====================================================================
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const Pc = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(Pc.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
const talkAmt = (t, who) => { const w = TALK.find((q) => q.who === who && t >= q.s && t < q.e); return w ? 0.2 + Math.abs(Math.sin(t * 15 + Math.sin(t * 7) * 2)) * 0.5 : 0; };

// ---------- Times-Square-Menge: Zustände ----------
// mode: "idle" | "count" | "scream" | "solo" | "silent" | "confused" | "look"
function tsCrowd(t, mode, o = {}) {
  const sc = o.sc ?? 1;
  for (const p of crowdTS) { const r = p.r; p.vis = true; const k = p.seed; const [x, z] = p.base; const q = { x, z, ry: Math.PI + Math.sin(k) * 0.25 };
    if (mode === "idle" || mode === "count") { q.smile = 0.6; q.yaw = Math.sin(k * 3) * 0.3; if (mode === "count") { q.up = (Math.sin(k * 7) > 0.2 ? 0.5 + 0.5 * Math.sin(t * 3 + k) : 0) * 0.6; q.talk = Math.abs(Math.sin(t * 6 + k)) * 0.3; q.look_up = 0.15; } }
    if (mode === "scream") { const d0 = (Math.sin(k * 13.7) * 0.5 + 0.5) * 0.25; const a = smooth(0, 0.25, (o.lt ?? 1) - d0) * sc; q.scream = a; q.up = a * (Math.sin(k * 5.3) > -0.3 ? 1 : 0.2); q.cover = a * (Math.sin(k * 5.3) <= -0.6 ? 1 : 0); if (q.cover) q.up = 0; q.look_up = a * 0.35; q.lean = -a * 0.12; q.brow = 0.5 * a; }
    if (mode === "solo") { let a = Math.atan2(solo.base[0] - x, solo.base[1] - z) - q.ry; a = Math.atan2(Math.sin(a), Math.cos(a)); q.yaw = Math.max(-0.9, Math.min(0.9, a)); q.wide = true; q.browUp = 1; }
    if (mode === "silent") { q.wide = true; q.browUp = 1; q.cover = Math.sin(k * 3.1) > 0.3 ? 0.9 : 0; q.idleYaw = 0.3; }
    if (mode === "confused") { q.shrug = Math.sin(k * 2.3) > 0 ? 0.5 + 0.5 * Math.sin(t * 4 + k) : 0; q.yaw = Math.sin(t * 1.5 + k) * 0.6; q.browUp = 1; q.brow = -0.3; q.talk = Math.sin(k) > 0.4 ? Math.abs(Math.sin(t * 12 + k)) * 0.4 : 0; }
    if (mode === "look") { const cp = camera.position; const ang = Math.atan2(cp.x - x, cp.z - z); q.ry = ang; q.smile = 0.8; q.up = Math.sin(k * 3) > 0.4 ? 0.4 : 0; q.wave = Math.sin(k * 5) > 0.5 ? 1 : 0; }
    p.pose = q; }
}
function heroPose(q) { hero.vis = true; hero.pose = { x: hero.base[0], z: hero.base[1], ry: Math.PI, ...q }; }
function kumpelPose(q) { kumpel.vis = true; kumpel.pose = { x: kumpel.base[0], z: kumpel.base[1], ry: Math.PI, ...q }; }
function soloPose(q) { solo.vis = true; solo.pose = { x: solo.base[0], z: solo.base[1], ry: 0, ...q }; }
function hideTS() { for (const p of tsP.list) p.vis = false; }
let farMode = { sc: 0 };
function finishTS(t, det = 40) { farTS.update(t, farMode.sc); front.position.copy(camera.position).add(V(0, 0.6, 0.0)); tsP.update(t, camera.position, det); }

// =====================================================================
// ---------- Shots ----------
// =====================================================================
const S = [];
const shot = (s, e, sc, f, near = 0.03) => S.push({ s, e, sc, f, near });
const HP = V(0, 1.66, 0); // Kopf des Helden (POV)

// 1) POV im Times Square, Countdown 3-2-1
shot(0, T.schrei, TS, (lt, t, d) => { hideTS(); tsCrowd(t, t > T.drei - 0.3 ? "count" : "idle"); kumpelPose({ smile: 0.8, yaw: -0.4, talk: talkAmt(t, "X") });
  const n = t < T.drei ? "?" : t < T.zwei ? "3" : t < T.eins ? "2" : "1"; drawCountdown(n, n === "?" ? "GLEICH GEHT'S LOS" : "ALLE ZUSAMMEN!", n === "?" ? "#ffffff" : "#ffe11a");
  povRig.visible = true; const sw = sway(t, 0.03, 2); camera.position.copy(HP).add(sw); camera.lookAt(V(Math.sin(t * 0.4) * 2.5, 12 + lt * 1.6, -80)); camera.fov = 58 - lt * 1.2; camera.updateProjectionMatrix();
  povRig.position.set(0, Math.sin(t * 2) * 0.006, 0); povRig.rotation.set(0.05, 0, 0); farMode.sc = 0; finishTS(t); });
// 2) POV: alle schreien
shot(T.schrei, T.schrei2, TS, (lt, t, d) => { hideTS(); tsCrowd(t, "scream", { lt }); kumpelPose({ scream: smooth(0, 0.2, lt), up: smooth(0, 0.2, lt), look_up: 0.3 });
  drawCountdown("AAAH!", "0", "#ff3a3a", "#1a0208"); povRig.visible = true; const a = smooth(0, 0.15, lt);
  camera.position.copy(HP).add(shake(t, 0.07 * a, 1)); camera.lookAt(V(0 + Math.sin(t * 3) * 1.5, 9, -60)); camera.fov = 62; camera.updateProjectionMatrix(); povRig.position.copy(shake(t + 1, 0.02 * a, 4));
  grade.uniforms.ab.value = 0.8 * a; grade.uniforms.red.value = 0.25 * a; bloom.strength = 0.8; farMode.sc = a; finishTS(t); });
// 3) Totale von vorne: hunderte Gesichter schreien
shot(T.schrei2, T.einzeln, TS, (lt, t, d) => { hideTS(); tsCrowd(t, "scream", { lt: 2 }); heroPose({ scream: 1, up: 1, look_up: 0.3 }); kumpelPose({ scream: 1, up: 1, look_up: 0.3 }); drawCountdown("AAAH!", "0", "#ff3a3a", "#1a0208");
  camSpline(lt, d, [V(-3, 2.2, -16), V(-1.5, 3.2, -13)], [V(0, 1.8, -4), V(0, 2.0, -3)], ease.sine, 46, 40); camera.position.add(shake(t, 0.05, 2)); grade.uniforms.ab.value = 0.6; grade.uniforms.red.value = 0.15; farMode.sc = 1; finishTS(t); });
// 4) Ein einzelner Schrei: 100 dB – nur einer schreit, alle anderen starren
shot(T.einzeln, T.motorrad, TS, (lt, t, d) => { hideTS(); tsCrowd(t, "solo"); heroPose({ yaw: 0.2, wide: true }); kumpelPose({ yaw: 0.3, wide: true }); soloPose({ scream: smooth(0.1, 0.3, lt), up: smooth(0.1, 0.3, lt) * 0.7, look_up: 0.15, lean: -0.1 }); drawCountdown("1", "MENSCH", "#ffffff");
  const sp = V(solo.base[0], 1.62, solo.base[1]); camSpline(lt, d, [sp.clone().add(V(-0.5, 0.05, 1.5)), sp.clone().add(V(-0.25, 0.0, 1.05))], [sp.clone().add(V(0, -0.05, 0))], ease.sine, 44, 40); farMode.sc = 0; finishTS(t); });
// 5) Motorrad-Vergleich: Orbit um den Schreier
shot(T.motorrad, T.times, TS, (lt, t, d) => { hideTS(); tsCrowd(t, "solo"); heroPose({ yaw: 0.2, wide: true }); kumpelPose({ yaw: 0.3, wide: true }); soloPose({ scream: 1, up: 0.9, look_up: 0.2, lean: -0.12 });
  const sp = V(solo.base[0], 1.55, solo.base[1]); const a = -0.9 + lt * 0.35; camera.position.set(sp.x + Math.sin(a) * 1.9, 1.35, sp.z + Math.cos(a) * 1.9); camera.lookAt(sp.x, 1.62, sp.z); camera.fov = 44; camera.updateProjectionMatrix(); farMode.sc = 0; finishTS(t); });
// 6) Kranfahrt nach oben: 50.000 schreien
shot(T.times, T.herum, TS, (lt, t, d) => { hideTS(); tsCrowd(t, "scream", { lt: lt + 0.3 }); heroPose({ scream: 1, up: 1 }); kumpelPose({ scream: 1, up: 1 }); drawCountdown("AAAH!", "50.000", "#ff3a3a", "#1a0208");
  camSpline(lt, d, [V(2, 2.5, -14), V(6, 14, -26), V(10, 42, -52)], [V(0, 1.5, -2), V(0, 0, -10), V(0, 0, -40)], ease.io, 52, 58); camera.position.add(shake(t, 0.04, 5)); farMode.sc = 1; grade.uniforms.ab.value = 0.4; finishTS(t, 30); });
// 7) Um dich herum: 120 dB – Held hält sich die Ohren zu
shot(T.herum, T.herumE, TS, (lt, t, d) => { hideTS(); tsCrowd(t, "scream", { lt: 2 }); heroPose({ cover: smooth(0, 0.3, lt), squint: 0.8, brow: 0.6, scream: 0, talk: 0.15, lean: 0.1 }); kumpelPose({ scream: 1, up: 1, look_up: 0.3 });
  const hp = V(0, 1.6, 0); camSpline(lt, d, [V(0.5, 1.65, -1.5), V(0.25, 1.62, -1.1)], [hp], ease.sine, 46, 42); camera.position.add(shake(t, 0.025, 7));
  const pulse = 0.5 + 0.5 * Math.sin(t * 8); grade.uniforms.red.value = 0.35 + 0.3 * pulse * smooth(2.0, 2.6, lt); grade.uniforms.ab.value = 0.5; farMode.sc = 1; finishTS(t); });
// 8) Tauben schießen in den Himmel
shot(T.tauben, T.alarm, TS, (lt, t, d) => { hideTS(); tsCrowd(t, "scream", { lt: 2 }); updatePigeons(t, T.tauben + 0.1); drawCountdown("AAAH!", "", "#ff3a3a", "#1a0208");
  camSpline(lt, d, [V(5, 0.8, -12), V(5.5, 1.2, -13)], [V(12, 6, -30), V(13, 16, -36)], ease.sine, 60, 64); camera.position.add(shake(t, 0.02, 9)); farMode.sc = 1; finishTS(t); });
// 9) Autoalarm: Taxi blinkt
shot(T.alarm, T.watch, TS, (lt, t, d) => { hideTS(); tsCrowd(t, "scream", { lt: 2 }); updatePigeons(t, T.tauben + 0.1); const on = Math.sin(t * 14) > 0 ? 1 : 0; taxi.userData.blink.forEach((b) => (b.material.emissiveIntensity = on * 2.2)); taxi.userData.pl.intensity = on * 14;
  camSpline(lt, d, [V(12.5, 1.3, -33.5), V(13.2, 1.5, -35)], [V(17.5, 0.9, -40)], ease.sine, 48, 44); camera.position.add(shake(t, 0.015, 3)); farMode.sc = 1; finishTS(t); });
// 10) Smartwatch warnt
shot(T.watch, T.watchE, TS, (lt, t, d) => { hideTS(); tsCrowd(t, "scream", { lt: 2 }); drawWatch(Math.floor(t * 4)); const wp = V(0.15, 1.3, -0.55); wrist.position.copy(wp).add(shake(t, 0.003, 3)); wrist.rotation.set(0, 0, 0);
  const u = ease.sine(clamp(lt / d)); const sc0 = wp.clone().add(V(0, 0.07, 0.06)); camera.position.copy(sc0).add(V(0, lerp(0.3, 0.2, u), lerp(0.16, 0.1, u))); camera.up.set(0, 0, -1); camera.lookAt(sc0.clone().add(V(0, 0, 0.03))); camera.fov = 40; camera.updateProjectionMatrix(); farMode.sc = 1; finishTS(t); });
// 11) Kamera schießt in den Himmel
shot(T.welt, T.globus, TS, (lt, t, d) => { hideTS(); tsCrowd(t, "scream", { lt: 2 }); heroPose({ scream: 1, up: 1 }); kumpelPose({ scream: 1, up: 1 });
  const u = ease.in(clamp(lt / d)); camera.position.set(0, lerp(3, 420, u), lerp(-6, -60, u)); camera.lookAt(0, 0, lerp(-20, -80, u)); camera.fov = 60; camera.updateProjectionMatrix(); grade.uniforms.flash.value = smooth(d - 0.35, d, lt); farMode.sc = 1; finishTS(t, 20); });
// 12) Die ganze Welt: Erde glüht
const llv = (lat, lon, r = 100) => { const phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180; return V(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th)); };
const DV = V(-0.3, 0.42, 0.86).normalize(); const azim = (v) => Math.atan2(v.x, v.z);
function earthFace(lon, t) { const a = azim(DV) - azim(llv(0, lon, 1)); earth.rotation.y = screamGlow.rotation.y = a; clouds.rotation.y = a + t * 0.01; }
const onEarth = (lat, lon, r) => { const v = llv(lat, lon, r); v.applyAxisAngle(V(0, 1, 0), earth.rotation.y); return v; };
shot(T.globus, T.tokio, SP, (lt, t, d) => { earthFace(lerp(-74, 25, ease.sine(lt / d)), t); screamU.t.value = t; screamU.amt.value = smooth(0, 1.2, lt); grade.uniforms.flash.value = 1 - smooth(0, 0.3, lt);
  camera.position.copy(DV).multiplyScalar(lerp(160, 470, ease.out(lt / d))); camera.lookAt(0, 0, 0); camera.fov = 45; camera.updateProjectionMatrix(); }, 1);
// 13–16) Vignetten: Tokio-Büro, Berliner U-Bahn, Zahnarzt, Cockpit
function rmHide() { for (const p of rmP.list) p.vis = false; }
function rmFinish(t) { rmP.update(t, camera.position, 30); }
shot(T.tokio, T.berlin, RM, (lt, t, d) => { rmHide(); const g = office.position.x; [[-2.4, -0.2], [0, 0.1], [2.4, -0.1]].forEach(([x, z], i) => { const p = tokio[i]; p.vis = true; p.pose = { x: g + x, z, ry: Math.PI * 0 + (i - 1) * 0.3, scream: 1, up: i === 1 ? 1 : 0, cover: i === 2 ? 0 : 0, look_up: 0.3, lean: -0.1, jump: i === 1 ? Math.abs(Math.sin(t * 7)) * 0.1 : 0 }; });
  camSpline(lt, d, [V(g + 0.6, 1.5, 3.4), V(g + 0.3, 1.55, 2.6)], [V(g, 1.45, 0)], ease.sine, 52, 48); camera.position.add(shake(t, 0.02, 2)); rmFinish(t); });
shot(T.berlin, T.zahnarzt, RM, (lt, t, d) => { rmHide(); const g = ubahn.position.x; [[-1.1, -2.5, Math.PI / 2, 1], [-1.1, 0, Math.PI / 2, 1], [1.1, -1.2, -Math.PI / 2, 1], [0.35, 1.5, Math.PI, 0]].forEach(([x, z, ry, sit], i) => { const p = ubPeople[i]; p.vis = true; p.pose = { x: g + x, z, ry, sit, seatY: 0.62, scream: 1, up: i === 3 ? 0 : 0.8, look_up: 0.3, arms: i === 3 ? [null, [-1.3, 2.9, 0, 0]] : null }; });
  camSpline(lt, d, [V(g + 0.2, 1.6, 4.5), V(g + 0.1, 1.55, 3.6)], [V(g, 1.2, -2)], ease.sine, 56, 52); camera.position.add(shake(t, 0.03, 3)); rmFinish(t); });
shot(T.zahnarzt, T.pilot, RM, (lt, t, d) => { rmHide(); const g = dent.position.x; patient.vis = true; patient.pose = { x: g, z: -0.35, ry: 0, sit: 1, seatY: 0.75, hrx: 0.0, lean: -0.55, scream: 1, look_up: 0.2, arms: [[-0.6, -0.2, -0.3, 0], [-0.6, 0.2, -0.3, 0]] };
  dentist.vis = true; dentist.pose = { x: g + 0.7, z: 0.2, ry: -Math.PI / 2 - 0.3, scream: 1, up: 1, look_up: 0.3, lean: -0.15 };
  camSpline(lt, d, [V(g - 1.6, 1.6, 2.2), V(g - 1.2, 1.55, 1.7)], [V(g + 0.2, 1.2, -0.1)], ease.sine, 50, 46); camera.position.add(shake(t, 0.02, 5)); rmFinish(t); });
shot(T.pilot, T.pilotE, RM, (lt, t, d) => { rmHide(); const g = cock.position.x; pilot.vis = true; pilot.pose = { x: g - 0.75, z: 0.25, ry: Math.PI, sit: 1, seatY: 0.6, scream: 1, up: 1, look_up: 0.3 }; copilot.vis = true; copilot.pose = { x: g + 0.75, z: 0.25, ry: Math.PI, sit: 1, seatY: 0.6, scream: 1, cover: 1, look_up: 0.2 };
  camSpline(lt, d, [V(g - 0.2, 1.55, -1.2), V(g - 0.25, 1.5, -0.95)], [V(g - 0.4, 1.35, 0.4)], ease.sine, 66, 60); camera.position.add(shake(t, 0.03, 8)); rmFinish(t); });
// 17–18) ISS über der Erde – im All kein Schall
function issPose(t) { const p = DV.clone().multiplyScalar(107); iss.position.copy(p); iss.lookAt(0, 0, 0); iss.rotateX(Math.PI / 2); iss.rotateY(t * 0.05); }
shot(T.iss, T.weltall, SP, (lt, t, d) => { earthFace(10, t); screamU.t.value = t; screamU.amt.value = 0.45; issPose(t); const ip = iss.position.clone(); const out = ip.clone().normalize();
  camSpline(lt, d, [ip.clone().add(out.clone().multiplyScalar(1.2)).add(V(3.5, 0.6, 1.5)), ip.clone().add(out.clone().multiplyScalar(0.9)).add(V(2.6, 0.4, 1.0))], [ip.clone().add(V(0, -0.4, 0))], ease.sine, 50, 46); }, 0.1);
shot(T.weltall, T.innen, SP, (lt, t, d) => { earthFace(10, t); screamU.t.value = t; screamU.amt.value = 0.45; issPose(t); const dir = DV.clone();
  atmo.material.uniforms.k.value = 1.4; const ip = iss.position.clone(); const side = V(0, 1, 0).cross(dir).normalize();
  camSpline(lt, d, [ip.clone().add(dir.clone().multiplyScalar(2.2)).add(side.clone().multiplyScalar(4.5)), ip.clone().add(dir.clone().multiplyScalar(2.6)).add(side.clone().multiplyScalar(6))], [ip.clone().add(side.clone().multiplyScalar(-6)).add(dir.clone().multiplyScalar(-1.5))], ease.sine, 55, 58); }, 0.1);
// 19) ISS innen: Astronauten schreien sich an
shot(T.innen, T.kreis, RM, (lt, t, d) => { rmHide(); const g = issIn.position.x; astro.forEach((p, i) => { p.vis = true; const s = i ? 1 : -1; p.pose = { x: g + s * 0.55, y: 0.6 + Math.sin(t * 1.3 + i) * 0.08, z: -0.5 + i * 0.2, ry: -s * Math.PI / 2, rz: s * 0.15 + Math.sin(t + i) * 0.05, scream: 1, lean: 0.25, brow: 0.6, arms: [[-0.6, -0.8, -0.4, 0], [-0.6, 0.8, -0.4, 0]], hipL: 0 }; });
  camSpline(lt, d, [V(g + 0.1, 1.55, 2.4), V(g, 1.5, 1.8)], [V(g, 1.45, -0.4)], ease.sine, 52, 48); rmFinish(t); });
// 20–21) Alle 8 Milliarden an einem Ort: Kreis, 50 km
function dkBase(t, R = 25, amt = 0) { crowdDisk.scale.set(R, R, 1); diskU.t.value = t; diskU.amt.value = amt; soundRing.material.opacity = 0; soundRing2.material.opacity = 0; dome.material.uniforms.k.value = 0; measure.visible = false; youPin.position.set(0, 0, 0); youPin.scale.setScalar(0.0001); }
shot(T.kreis, T.km, DK, (lt, t, d) => { const R = lerp(0.6, 25, ease.out(clamp((lt - 0.2) / (d * 0.85)))); dkBase(t, R, 0);
  camSpline(lt, d, [V(0, 30, 40), V(0, 70, 75)], [V(0, 0, 0)], ease.sine, 50, 52); }, 0.5);
shot(T.km, T.rech, DK, (lt, t, d) => { dkBase(t, 25, 0); measure.visible = true; measure.scale.set(clamp(lt / 0.6), 1, 1); camSpline(lt, d, [V(0, 70, 75), V(0, 95, 70)], [V(0, 0, 0), V(0, 0, -4)], ease.sine, 52, 54); }, 0.5);
// 22–23) 199 dB – mitten in der Menge, Bild wird verzerrt
function fdCrowdPose(t, f) { for (const p of fdCrowd) { p.vis = true; const [x, z] = p.base; p.pose = { x, z, ry: Math.PI + Math.sin(p.seed) * 0.3, ...f(p) }; } }
shot(T.rech, T.luft, FD, (lt, t, d) => { const a = smooth(0, 1.5, lt); fdCrowdPose(t, (p) => ({ scream: 1, up: Math.sin(p.seed * 5.3) > -0.4 ? 1 : 0, cover: Math.sin(p.seed * 5.3) <= -0.4 ? 1 : 0, look_up: 0.35, lean: -0.12 })); farFD.update(t, 1);
  camSpline(lt, d, [V(1.5, 0.6, -5), V(1, 0.9, -7)], [V(0, 2.4, 3)], ease.sine, 58, 64); camera.position.add(shake(t, 0.02 + a * 0.08, 4)); grade.uniforms.ab.value = 0.4 + a * 1.4; grade.uniforms.red.value = a * 0.4; fdP.update(t, camera.position, 25); });
shot(T.luft, T.druck, FD, (lt, t, d) => { fdCrowdPose(t, (p) => ({ scream: 1, up: Math.sin(p.seed * 5.3) > -0.4 ? 1 : 0, cover: Math.sin(p.seed * 5.3) <= -0.4 ? 1 : 0, look_up: 0.35, lean: -0.12 })); farFD.update(t, 1);
  camSpline(lt, d, [V(-2, 3, 8), V(-4, 12, 14)], [V(0, 1, -10), V(0, 0, -30)], ease.sine, 54, 58); camera.position.add(shake(t, 0.1, 6)); grade.uniforms.ab.value = 1.6 + Math.sin(t * 20) * 0.4; grade.uniforms.red.value = 0.35; fdP.update(t, camera.position, 25); });
// 24) Druckwelle über dem Kreis
shot(T.druck, T.langsam, DK, (lt, t, d) => { dkBase(t, 25, 1); const u = ease.out(clamp((lt - 0.15) / 2.6)); dome.scale.setScalar(lerp(0.5, 60, u)); dome.material.uniforms.k.value = (1 - u) * 1.6 + 0.15;
  soundRing.scale.setScalar(lerp(0.5, 60, u)); soundRing.material.opacity = 1 - u; grade.uniforms.flash.value = (1 - smooth(0.1, 0.5, lt)) * 0.85;
  camSpline(lt, d, [V(30, 40, 70), V(45, 60, 95)], [V(0, 0, 0)], ease.sine, 50, 54); camera.position.add(shake(t, 1.2 * (1 - smooth(0, 1.5, lt)), 2)); }, 0.5);
// 25–26) Schall ist langsam: Ring vom Rand wandert nach innen
shot(T.langsam, T.rand, DK, (lt, t, d) => { dkBase(t, 25, 1); youPin.scale.setScalar(1.6); const u = clamp((t - T.langsam) / (T.still - T.langsam)); soundRing.scale.setScalar(lerp(25, 1.2, u)); soundRing.material.opacity = 1; soundRing2.scale.setScalar(lerp(25, 1.2, clamp(u - 0.15))); soundRing2.material.opacity = 0.5;
  camSpline(lt, d, [V(0, 85, 60), V(0, 75, 50)], [V(0, 0, 0)], ease.sine, 52, 50); }, 0.5);
shot(T.rand, T.donner, DK, (lt, t, d) => { dkBase(t, 25, 1); youPin.scale.setScalar(1.2); const u = clamp((t - T.langsam) / (T.still - T.langsam)); soundRing.scale.setScalar(lerp(25, 1.2, u)); soundRing.material.opacity = 1; soundRing2.scale.setScalar(lerp(25, 1.2, clamp(u - 0.15))); soundRing2.material.opacity = 0.5;
  camSpline(lt, d, [V(-28, 18, 26), V(-20, 10, 18)], [V(0, 0, 0), V(0, 1, 0)], ease.sine, 50, 46); }, 0.5);
// 27) Donner: die Welle rollt über die Menge (Arme gehen hoch, wenn die Welle ankommt)
shot(T.donner, T.still, FD, (lt, t, d) => { const front = lerp(-180, 12, ease.lin(lt / d));
  const wv = (z) => { const k = z - front; return Math.exp(-(k * k) / 30); };
  fdCrowdPose(t, (p) => { const w = wv(p.base[1]); return { scream: Math.max(0.15, w), up: w, look_up: w * 0.3 }; }); farFD.update(t, 0, (dd) => wv(dd.z));
  camSpline(lt, d, [V(0, 2.2, 6), V(0, 2.6, 7)], [V(0, 1.5, -30)], ease.sine, 58, 56); camera.position.add(shake(t, 0.02 + 0.08 * wv(6), 3)); fdP.update(t, camera.position, 25); });
// 28) Stille am Times Square
shot(T.still, T.pfeifen, TS, (lt, t, d) => { hideTS(); tsCrowd(t, "silent"); heroPose({ wide: true, browUp: 1 }); kumpelPose({ wide: true, browUp: 1, cover: 0.8 }); drawCountdown("…", "", "#888888", "#05060c");
  camSpline(lt, d, [V(-6, 6, -20), V(-5, 5, -17)], [V(0, 1.4, -4)], ease.sine, 48, 46); grade.uniforms.sat.value = 0.55; farMode.sc = 0; finishTS(t); });
// 29) Nur noch Pfeifen: Held hält sich die Ohren, Ringe
shot(T.pfeifen, T.aufhoeren, TS, (lt, t, d) => { hideTS(); tsCrowd(t, "silent"); heroPose({ cover: 1, squint: 0.9, brow: 0.5, yaw: Math.sin(t * 2) * 0.2 }); kumpelPose({ cover: 1, squint: 0.6 });
  camSpline(lt, d, [V(-0.6, 1.7, -1.6), V(-0.35, 1.66, -1.15)], [V(0, 1.62, 0)], ease.sine, 46, 40); camera.position.add(shake(t, 0.006, 4)); grade.uniforms.sat.value = 0.6; grade.uniforms.ab.value = 0.35 + 0.25 * Math.sin(t * 30); farMode.sc = 0; finishTS(t); });
// 30) Menschen hören auf – verwirrt
shot(T.aufhoeren, T.babys, TS, (lt, t, d) => { hideTS(); tsCrowd(t, "confused"); heroPose({ shrug: 0.7, browUp: 1 }); kumpelPose({ shrug: 0.5, browUp: 1, yaw: -0.5 });
  camSpline(lt, d, [V(3, 2.6, -9), V(2, 2.4, -8)], [V(0.5, 1.5, -3)], ease.sine, 50, 48); farMode.sc = 0; finishTS(t); });
// 31) Babys und Hunde … nicht
shot(T.babys, T.kumpel, TS, (lt, t, d) => { hideTS(); tsCrowd(t, "confused"); heroPose({ shrug: 0.4, yaw: 0.6 }); kumpelPose({ yaw: 0.5, browUp: 1 }); baby.vis = true;
  const sp = stroller.position; baby.pose = { x: sp.x + 0.05, y: 0.58, z: sp.z - 0.05, ry: stroller.rotation.y + Math.PI, scream: 1, up: Math.abs(Math.sin(t * 6)), look_up: 0.3, sit: 1, seatY: 0.25, bob: 3 };
  const bark = Math.abs(Math.sin(t * 9)); dog.userData.head.rotation.x = -0.3 - bark * 0.2; dogJaw.rotation.x = bark * 0.5; dog.userData.tail.rotation.z = Math.sin(t * 20) * 0.6; dog.position.y = bark * 0.05;
  camSpline(lt, d, [V(1.9, 0.75, -5.2), V(1.6, 0.85, -4.9)], [V(1.2, 0.7, -3.4)], ease.sine, 54, 50); farMode.sc = 0; finishTS(t); });
// 32) Du drehst dich zum Kumpel: „Alter, war das krass.“
shot(T.kumpel, T.was, TS, (lt, t, d) => { hideTS(); tsCrowd(t, "confused"); const turn = smooth(0, 0.6, lt); heroPose({ ry: Math.PI - turn * 1.2, talk: talkAmt(t, "D"), smile: 0.7, browUp: 1 }); kumpelPose({ ry: Math.PI + turn * 1.3, cover: 0.3, wide: true });
  camSpline(lt, d, [V(-0.55, 1.75, 0.75), V(-0.4, 1.72, 0.55)], [V(0.75, 1.62, 0.1)], ease.sine, 44, 40); farMode.sc = 0; finishTS(t); });
// 33) Kumpel: „WAS?!“
shot(T.was, T.frage, TS, (lt, t, d) => { hideTS(); tsCrowd(t, "confused"); kumpelPose({ ry: Math.PI + 1.3, cup: 1, talk: talkAmt(t, "F") * 1.6, scream: talkAmt(t, "F") ? 0.6 : 0, brow: -0.4, browUp: 1, lean: 0.15, yaw: -0.15 });
  const kp = V(kumpel.base[0], 1.68, kumpel.base[1]); const dir = V(Math.sin(Math.PI + 1.3), 0, Math.cos(Math.PI + 1.3)); const pu = ease.out(clamp(lt / 0.25));
  camera.position.copy(kp).add(dir.clone().multiplyScalar(lerp(1.5, 1.05, pu))).add(V(0, 0.02, 0)); camera.lookAt(kp.clone().add(V(0, -0.03, 0))); camera.fov = 44; camera.updateProjectionMatrix(); camera.position.add(shake(t, 0.01 * (1 - pu), 2)); farMode.sc = 0; finishTS(t); });
// 34) Alle schauen in die Kamera – Frage an die Zuschauer
shot(T.frage, T.ende, TS, (lt, t, d) => { hideTS(); camSpline(lt, d, [V(0, 4.5, -9), V(0, 7.5, -14)], [V(0, 1.6, -2)], ease.sine, 52, 56); tsCrowd(t, "look"); heroPose({ ry: 0, smile: 1, wave: 1 }); kumpelPose({ ry: 0, smile: 1, up: 0.6 }); drawCountdown("?", "SCHREIB'S IN DIE KOMMENTARE", "#ffe11a");
  farMode.sc = 0; finishTS(t); });

// ---------- renderAt ----------
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.dark.value = 0; g.flash.value = 0; g.red.value = 0; g.ab.value = 0; g.sat.value = 1; g.time.value = t; bloom.strength = 0.55;
  povRig.visible = false; wrist.position.y = -50; taxi.userData.blink.forEach((b) => (b.material.emissiveIntensity = 0)); taxi.userData.pl.intensity = 0; atmo.material.uniforms.k.value = 1; shells.forEach((x) => (x.material.opacity = 0));
  dog.position.y = 0; dogJaw.rotation.x = 0; updatePigeons(0, 1e9); ticker.material.map.offset.x = (t * 0.08) % 1;
  rpass.scene = s.sc; camera.near = s.near; camera.updateProjectionMatrix(); s.f(lt, t, d); camera.updateMatrixWorld(true);
  composer.render();
}
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; drawCountdown("?", "GLEICH GEHT'S LOS"); for (const sc of [TS, SP, RM, DK, FD]) renderer.compile(sc, camera); ready = true; renderAt(pending); })();
