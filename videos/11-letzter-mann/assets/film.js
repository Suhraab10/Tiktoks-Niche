// „Was wäre, wenn …“ – Video 08 „Kreuzfahrtschiff“ (Three.js), reine Funktion der Timeline-Zeit t.
// Einheiten: Meter. Fernsehturm steht im Ursprung. x = Osten, z = Süden.
import * as THREE from "./lib/three.module.min.js";
import { RoundedBoxGeometry } from "./lib/addons/RoundedBoxGeometry.js";
import { EffectComposer } from "./lib/addons/EffectComposer.js";
import { RenderPass } from "./lib/addons/RenderPass.js";
import { UnrealBloomPass } from "./lib/addons/UnrealBloomPass.js";
import { ShaderPass } from "./lib/addons/ShaderPass.js";
import { OutputPass } from "./lib/addons/OutputPass.js";
import { RoomEnvironment } from "./lib/addons/RoomEnvironment.js";
import { T, TALK, MOUTH } from "./timing.js";

const W = 1080, H = 1920, DURATION = T.ende;
const canvas = document.getElementById("film-canvas");
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = (i, s = 1) => mulberry32(i * 9301 + s * 49297)();
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const ease = { io: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2), sine: (u) => 0.5 - Math.cos(Math.PI * u) / 2, out: (u) => 1 - Math.pow(1 - u, 3), in: (u) => u * u * u, lin: (u) => u };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function canvasTex(w, h, draw, rep) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
{ const ff = new FontFace("Lilita One", "url(assets/fonts/LilitaOne.ttf)"); document.fonts.add(ff); await ff.load(); }

// ---------- Renderer + Post ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const pmrem = new THREE.PMREMGenerator(renderer); const ENV = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 120000);
const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
const rpass = new RenderPass(new THREE.Scene(), camera); composer.addPass(rpass);
// Schutz: NaN/extreme HDR-Werte (z. B. aus Haar-Geometrie) vor dem Bloom entfernen
composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: "uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c=texture2D(tDiffuse,vUv); bool bad = !(c.r==c.r) || !(c.g==c.g) || !(c.b==c.b) || !(c.a==c.a) || c.r>1e4 || c.g>1e4 || c.b>1e4; gl_FragColor = bad ? vec4(0.,0.,0.,1.) : vec4(min(c.rgb, vec3(2.5)), 1.); }" }));
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.85, 0.55, 0.78); composer.addPass(bloom);
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, vig: { value: 0.5 }, grain: { value: 0.012 }, time: { value: 0 }, rgb: { value: 0 }, tear: { value: 0 }, flash: { value: 0 }, flashCol: { value: new THREE.Color(1, 0.97, 0.9) }, sat: { value: 1 }, warm: { value: 0 }, dark: { value: 0 }, heat: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vig, grain, time, rgb, tear, flash, sat, warm, dark, heat; uniform vec3 flashCol; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time*37.1) * 43758.5453); }
    float hl(float y){ return fract(sin(floor(y)*91.7 + floor(time*24.)*13.1)*43758.5); }
    void main(){ vec2 uv=vUv; float band=hl(uv.y*28.); uv.x += tear*(band>0.72 ? (band-0.72)*1.6-0.2 : 0.)*0.5;
      uv.x += heat*sin(uv.y*90.+time*20.)*0.0025;
      vec3 c; c.r=texture2D(tDiffuse,uv+vec2(rgb*0.012,0.)).r; c.g=texture2D(tDiffuse,uv).g; c.b=texture2D(tDiffuse,uv-vec2(rgb*0.012,0.)).b;
      float l=dot(c,vec3(0.299,0.587,0.114)); c=mix(vec3(l),c,sat); c=mix(c, c*vec3(1.25,0.95,0.7), warm);
      vec2 d=vUv-.5; d.x*=.62; c*=mix(1.,smoothstep(.8,.2,length(d)),vig);
      c += (h(vUv*1000.)-.5)*grain; c*=1.-dark; c=mix(c, flashCol, clamp(flash,0.,1.)); gl_FragColor=vec4(c,1.); }` });
composer.addPass(grade); composer.addPass(new OutputPass());

// ---------- Material-Helfer ----------
const matCache = new Map();
function M(color, o = {}) { const k = color + JSON.stringify(o); if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o })); return matCache.get(k); }
function NEON(color, k = 2.2) { const key = "neon" + color + k; if (!matCache.has(key)) matCache.set(key, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: false })); return matCache.get(key); }
function mesh(g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; }
const box = (w, h, d, m, r = 0) => mesh(r ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d), m);
const sph = (r, m, s = 24) => mesh(new THREE.SphereGeometry(r, s, Math.max(8, s * 0.75)), m);
const cyl = (a, b, h, m, s = 24) => mesh(new THREE.CylinderGeometry(a, b, h, s), m);
const UBOX = new THREE.BoxGeometry(1, 1, 1);
const QY = (ry) => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry);
// Instanz-Sammler pro Szene
function instancer(scene) {
  const G = {};
  return { add(key, geo, mat, pos, q, scl, color) { (G[key] ||= { geo, mat, list: [] }).list.push([new THREE.Matrix4().compose(pos, q || new THREE.Quaternion(), scl), color]); },
    flush() { const out = {}; for (const k in G) { const { geo, mat, list } = G[k]; const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach(([m, c], i) => { im.setMatrixAt(i, m); if (c) im.setColorAt(i, new THREE.Color(c)); }); im.frustumCulled = false; scene.add(im); out[k] = im; } return out; } };
}
// Glüh-Sprite (radialer Verlauf)
const glowTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
function glow(color, size, op = 1) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); s.scale.set(size, size, 1); return s; }
const NEONC = ["#00e5ff", "#ff2bd6", "#ff8a00", "#7a5cff", "#39ff88", "#ff3355", "#ffe14a", "#3d8bff"];
// Fenster-Raster-Textur (Plattenbau / Bürohaus) – emissive
function windowTex(seed, cols, rows, warmth = 0.6, lit = 0.45) {
  return canvasTex(256, 512, (c, w, h) => { c.fillStyle = "#05060c"; c.fillRect(0, 0, w, h); const r = mulberry32(seed); const cw = w / cols, rh = h / rows;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { if (r() > lit) { c.fillStyle = "#0d1020"; } else { const k = r(); c.fillStyle = k < warmth ? `hsl(${32 + r() * 18},90%,${55 + r() * 20}%)` : k < warmth + 0.25 ? `hsl(${190 + r() * 30},90%,${60 + r() * 20}%)` : `hsl(${290 + r() * 40},85%,${62 + r() * 15}%)`; }
      c.fillRect(x * cw + cw * 0.18, y * rh + rh * 0.2, cw * 0.64, rh * 0.55); } });
}
// ---------- Realistische 3D-Menschen mit Welt-Rotations-Retargeting ----------
// Held + Frauen: Microsoft Rocketbox (MIT-Lizenz, FBX, 3ds-Max-Biped-Skelett). Bewegungen: Mixamo X-Bot (GLTF).
import { GLTFLoader } from "./lib/addons/GLTFLoader.js";
import { FBXLoader } from "./lib/addons/FBXLoader.js";
import * as SkeletonUtils from "./lib/addons/SkeletonUtils.js";
const gltfL = new GLTFLoader(); const loadG = (f) => new Promise((ok, no) => gltfL.load("assets/models/" + f, ok, undefined, no));
// Texturen der FBX ignorieren (eigene Materialien unten)
const FBXM = new THREE.LoadingManager(); FBXM.setURLModifier((u) => (/\.fbx$/i.test(u) ? u : "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="));
const fbxL = new FBXLoader(FBXM); const TL = new THREE.TextureLoader();
const tex = (u, srgb = true) => new Promise((ok) => TL.load(u, (t) => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; ok(t); }, undefined, () => ok(null)));
async function loadRB(name, facial = false) {
  const dir = "assets/models/rb/" + name + "/"; const g = await new Promise((ok, no) => fbxL.load(dir + name + (facial ? "_facial" : "") + ".fbx", ok, undefined, no));
  g.scale.setScalar(0.01); const strip = []; g.traverse((o) => { if (o.isLight || o.isCamera) strip.push(o); }); strip.forEach((o) => o.parent.remove(o)); const mats = new Map();
  for (const m of (() => { const a = []; g.traverse((o) => { if (o.isMesh) a.push(...(Array.isArray(o.material) ? o.material : [o.material])); }); return a; })()) mats.set(m.name, null);
  for (const mn of mats.keys()) { const op = /opacity/.test(mn);
    const [map, nrm] = await Promise.all([tex(dir + mn + "_color." + (op ? "png" : "jpg")), op ? null : tex(dir + mn + "_normal.jpg", false)]);
    const m = new THREE.MeshStandardMaterial({ name: mn, map, normalMap: nrm, roughness: /head/.test(mn) ? 0.62 : 0.8, metalness: 0 });
    if (nrm) m.normalScale.set(0.7, 0.7); if (op) { m.alphaTest = 0.4; m.side = THREE.DoubleSide; m.roughness = 0.7; }
    mats.set(mn, m); }
  g.traverse((o) => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map((m) => mats.get(m.name)) : mats.get(o.material.name); });
  return { scene: g, animations: [] };
}
const WNAMES = ["Female_Adult_01", "Female_Adult_03", "Female_Adult_04", "Female_Adult_05", "Female_Adult_07", "Female_Adult_08", "Female_Adult_09", "Female_Adult_12", "Female_Adult_13", "Female_Adult_15", "Female_Adult_17", "Female_Party_01", "Female_Party_02"];
const [G_XBOT, G_HERO, ...G_WOMEN] = await Promise.all([loadG("Xbot.glb"), loadRB("Male_Adult_17", true), ...WNAMES.map((n, k) => loadRB(n, k === 0))]);
// Biped → Mixamo-Namen
const RBMAP = { Bip01_Pelvis: "Hips", Bip01_Spine: "Spine", Bip01_Spine1: "Spine1", Bip01_Spine2: "Spine2", Bip01_Neck: "Neck", Bip01_Head: "Head" };
for (const [s, S] of [["L", "Left"], ["R", "Right"]]) { Object.assign(RBMAP, { [`Bip01_${s}_Clavicle`]: S + "Shoulder", [`Bip01_${s}_UpperArm`]: S + "Arm", [`Bip01_${s}_Forearm`]: S + "ForeArm", [`Bip01_${s}_Hand`]: S + "Hand",
  [`Bip01_${s}_Thigh`]: S + "UpLeg", [`Bip01_${s}_Calf`]: S + "Leg", [`Bip01_${s}_Foot`]: S + "Foot", [`Bip01_${s}_Toe0`]: S + "ToeBase" });
  ["Thumb", "Index", "Middle", "Ring", "Pinky"].forEach((f, i) => { for (let j = 0; j < 3; j++) RBMAP[`Bip01_${s}_Finger${i}${j ? j : ""}`] = S + "Hand" + f + (j + 1); }); }
const bname = (n) => RBMAP[n] || n.replace(/^mixamorig:?/, "");
function bonesOf(root) { const out = []; root.traverse((o) => { if (o.isBone) out.push(o); }); return out; } // traverse = Eltern vor Kindern
const worldQ = (o) => o.getWorldQuaternion(new THREE.Quaternion());
// Rocketbox-A-Pose → T-Pose (Arme waagerecht, Beine senkrecht), wie X-Bot
function tposeRB(root) { root.updateMatrixWorld(true); const by = {}; for (const b of bonesOf(root)) by[bname(b.name)] = b;
  const aim = (b, c, dir) => { const p = b.getWorldPosition(new THREE.Vector3()), q = by[c].getWorldPosition(new THREE.Vector3()); const d = new THREE.Quaternion().setFromUnitVectors(q.sub(p).normalize(), dir);
    const w = worldQ(b).premultiply(d); b.quaternion.copy(worldQ(b.parent).invert().multiply(w)); b.updateMatrixWorld(true); };
  for (const [S, x] of [["Left", 1], ["Right", -1]]) { const X = new THREE.Vector3(x, 0, 0), D = new THREE.Vector3(0, -1, 0);
    aim(by[S + "Arm"], S + "ForeArm", X); aim(by[S + "ForeArm"], S + "Hand", X); aim(by[S + "Hand"], S + "HandMiddle1", X);
    aim(by[S + "UpLeg"], S + "Leg", D); aim(by[S + "Leg"], S + "Foot", D); } }
function bake(src, clip, dstScene, fps = 30) {
  const sr = SkeletonUtils.clone(src.scene), dst = SkeletonUtils.clone(dstScene); sr.updateMatrixWorld(true); tposeRB(dst);
  const sB = {}; for (const b of bonesOf(sr)) sB[bname(b.name)] = b; const dB = bonesOf(dst);
  const sT = {}, dT = new Map(), dLocalT = new Map(); for (const k in sB) sT[k] = worldQ(sB[k]); for (const b of dB) { dT.set(b, worldQ(b)); dLocalT.set(b, b.quaternion.clone()); }
  const rootParentQ = new Map(); for (const b of dB) if (!b.parent.isBone) rootParentQ.set(b, worldQ(b.parent));
  const n = Math.max(2, Math.round(clip.duration * fps) + 1); const times = new Float32Array(n); const vals = new Map(dB.map((b) => [b, new Float32Array(n * 4)]));
  const mixer = new THREE.AnimationMixer(sr); const act = mixer.clipAction(clip); act.play();
  const W = new Map(), inv = new THREE.Quaternion(), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) { const t = Math.min(clip.duration, i / fps); times[i] = t; mixer.setTime(t); sr.updateMatrixWorld(true);
    for (const b of dB) { const k = bname(b.name), s = sB[k]; const pw = b.parent.isBone ? W.get(b.parent) : rootParentQ.get(b); let w;
      if (s) { w = worldQ(s).multiply(inv.copy(sT[k]).invert()).multiply(dT.get(b)); } else w = pw.clone().multiply(dLocalT.get(b));
      W.set(b, w); q.copy(pw).invert().multiply(w); vals.get(b).set([q.x, q.y, q.z, q.w], i * 4); } }
  const tracks = dB.map((b) => new THREE.QuaternionKeyframeTrack(b.name + ".quaternion", times, vals.get(b)));
  return new THREE.AnimationClip(clip.name.toLowerCase(), clip.duration, tracks);
}
const CLIPS_USED = ["run", "walk", "idle", "headshake", "sad_pose", "agree"];
function bakeAll(dstScene) { const out = {}; for (const c of G_XBOT.animations) if (CLIPS_USED.includes(c.name.toLowerCase())) out[c.name.toLowerCase()] = bake(G_XBOT, c, dstScene); return out; }
const CL_H = bakeAll(G_HERO.scene); const CL_WS = G_WOMEN.map((g) => bakeAll(g.scene)); const CL_W = CL_WS[0];
// Akteur: deterministisch – pose(a, zeitA, b, zeitB, mix)
function actor(src, clips, scale = 1) {
  const root = SkeletonUtils.clone(src.scene); root.scale.multiplyScalar(scale); root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
  const holder = new THREE.Group(); holder.add(root); const mixer = new THREE.AnimationMixer(root); const acts = {};
  for (const k in clips) { const a = mixer.clipAction(clips[k]); a.play(); a.setEffectiveWeight(0); acts[k] = a; }
  const bones = {}; root.traverse((o) => { if (o.isBone) bones[bname(o.name)] = o; });
  const morph = []; root.traverse((o) => { if (o.isMesh && o.morphTargetDictionary) morph.push(o); });
  const mk = (o, re) => Object.keys(o.morphTargetDictionary).filter((k) => re.test(k)).map((k) => o.morphTargetDictionary[k]);
  return { g: holder, root, mixer, acts, bones, morph,
    pose(a, ta, b, tb, m = 0) { for (const k in acts) acts[k].setEffectiveWeight(0); const A = acts[a]; A.setEffectiveWeight(1 - m); A.time = ta % A.getClip().duration; if (b && m > 0) { const B = acts[b]; B.setEffectiveWeight(m); B.time = tb % B.getClip().duration; } mixer.update(0); root.updateMatrixWorld(true); },
    face(open = 0, smile = 0, blink = 0) { for (const o of morph) { const I = o.morphTargetInfluences;
      for (const i of mk(o, /JawOpen$/)) I[i] = open * 0.55; for (const i of mk(o, /AA_VI_10_aa$/)) I[i] = open * 0.6;
      for (const i of mk(o, /MouthSmile(Left|Right)$/)) I[i] = smile * 0.75; for (const i of mk(o, /EyeBlink(Left|Right)$/)) I[i] = blink; } } };
}
// ---------- Welt: realistische Innenstadt (Video 11 „Der letzte Mann“) ----------
// Hauptstraße entlang x, Fahrbahn z ∈ [-6, 6], Gehwege bis |z| = 10.5, Häuserfronten bei z = ±10.5.
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
bloom.strength = 0.22; bloom.threshold = 0.92; bloom.radius = 0.4;
const CITY = new THREE.Scene(); CITY.environment = ENV; CITY.environmentIntensity = 0.42;
CITY.background = canvasTex(16, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#5f95d6"); g.addColorStop(0.55, "#a9cdf0"); g.addColorStop(1, "#f4dcc0"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
CITY.fog = new THREE.Fog("#d9e3ee", 70, 420);
const hemi = new THREE.HemisphereLight("#d6e8ff", "#7a6550", 0.55); CITY.add(hemi);
const sun = new THREE.DirectionalLight("#ffe7c8", 2.7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; CITY.add(sun, sun.target);
function sunAt(x, z, r = 26) { sun.target.position.set(x, 0, z); sun.position.set(x - 30, 46, z + 38); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = 160; c.updateProjectionMatrix(); }
const RND = mulberry32(1107);
// ---------- Texturen ----------
const asphalt = canvasTex(512, 512, (c, w, h) => { c.fillStyle = "#3b3d40"; c.fillRect(0, 0, w, h); const r = mulberry32(3); for (let i = 0; i < 9000; i++) { const g = 40 + r() * 40; c.fillStyle = `rgb(${g},${g},${g + 3})`; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } for (let i = 0; i < 14; i++) { c.strokeStyle = "rgba(20,20,22,.5)"; c.lineWidth = 1.5; c.beginPath(); let x = r() * w, y = r() * h; c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; c.lineTo(x, y); } c.stroke(); } }, [24, 2]);
const paving = canvasTex(512, 512, (c, w, h) => { const r = mulberry32(5); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const g = 178 + r() * 26; c.fillStyle = `rgb(${g},${g - 4},${g - 10})`; c.fillRect(x * 64 + 1, y * 64 + 1, 62, 62); } c.fillStyle = "rgba(0,0,0,.25)"; for (let i = 0; i <= 8; i++) { c.fillRect(i * 64 - 1, 0, 2, h); c.fillRect(0, i * 64 - 1, w, 2); } }, [80, 2.2]);
const ROAD = new THREE.Mesh(new THREE.PlaneGeometry(320, 12), new THREE.MeshStandardMaterial({ map: asphalt, roughness: 0.92 })); ROAD.rotation.x = -Math.PI / 2; ROAD.receiveShadow = true; CITY.add(ROAD);
for (const s of [1, -1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(320, 4.5), new THREE.MeshStandardMaterial({ map: paving, roughness: 0.85 })); sw.rotation.x = -Math.PI / 2; sw.position.set(0, 0.15, s * 8.25); sw.receiveShadow = true; CITY.add(sw);
  const curb = box(320, 0.16, 0.25, M("#b9b6b0", { roughness: 0.8 })); curb.position.set(0, 0.08, s * 6.1); curb.receiveShadow = true; CITY.add(curb); }
{ const lm = M("#f2f0e8", { roughness: 0.6 }); const ins = instancer(CITY); for (let x = -158; x < 160; x += 6) ins.add("ld", UBOX, lm, V(x, 0.01, 0), null, V(3, 0.02, 0.15));
  for (const z of [-5.4, 5.4]) ins.add("le", UBOX, lm, V(0, 0.01, z), null, V(320, 0.02, 0.12));
  for (let k = 0; k < 9; k++) for (const x0 of [30, 112]) ins.add("zebra", UBOX, lm, V(x0, 0.012, -4.8 + k * 1.2), null, V(4, 0.02, 0.6)); ins.flush(); }
// ---------- Fassaden ----------
const SHOPS = ["BÄCKEREI", "APOTHEKE", "CAFÉ LUNA", "KIOSK", "FRISEUR", "DÖNER", "BLUMEN", "BUCHLADEN", "MODE", "BANK", "SUPERMARKT", "ELEKTRO", "OPTIKER", "PIZZERIA", "SPORT", "SCHUHE"];
const WALLS = ["#e9d9c2", "#d9b99b", "#c7d3d9", "#e6c8b5", "#f1e6cf", "#b9c7b3", "#d8c3d6", "#e3d0a6", "#c98f73", "#a9a9a4", "#e8e1d6", "#cfb5a0"];
function facade(seed, w, h, wall, o = {}) {
  const r = mulberry32(seed), PX = 48, cw = Math.round(w * PX), chh = Math.round(h * PX);
  return canvasTex(cw, chh, (c, W2, H2) => {
    c.fillStyle = wall; c.fillRect(0, 0, W2, H2);
    for (let i = 0; i < 2400; i++) { c.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},${0.025 + r() * 0.03})`; c.fillRect(r() * W2, r() * H2, 2 + r() * 5, 2 + r() * 5); }
    if (o.brick) { c.fillStyle = "rgba(0,0,0,.12)"; for (let y = 0; y < H2; y += 6) { c.fillRect(0, y, W2, 1); for (let x = (y / 6) % 2 ? 0 : 7; x < W2; x += 14) c.fillRect(x, y, 1, 6); } }
    const floors = Math.floor((h - 4.5) / 3.3), cols = Math.max(2, Math.floor(w / 2.6)); const fw = W2 / cols;
    // Gesims-Linien
    c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(0, H2 - 4.4 * PX, W2, 6); c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(0, H2 - 4.4 * PX + 6, W2, 4);
    const frame = o.frame || "#f7f5f0", gl0 = ["#2c4766", "#36577a", "#253c58", "#41678d"];
    for (let f = 0; f < floors; f++) for (let k = 0; k < cols; k++) {
      if (o.skip && o.skip(f, k)) continue;
      const x = k * fw + fw * 0.22, y = H2 - (4.6 + (f + 1) * 3.3 - 0.75) * PX, ww = fw * 0.56, wh = 1.75 * PX;
      c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(x - 5, y - 5, ww + 10, wh + 12); c.fillStyle = frame; c.fillRect(x - 4, y - 4, ww + 8, wh + 8);
      const g = c.createLinearGradient(x, y, x + ww, y + wh); const gc = gl0[Math.floor(r() * 4)]; g.addColorStop(0, "#9fc3e0"); g.addColorStop(0.35, gc); g.addColorStop(1, "#1b2a3c"); c.fillStyle = g; c.fillRect(x, y, ww, wh);
      if (r() < 0.45) { c.fillStyle = ["#f3efe4", "#e9e2cf", "#d8c9b0"][Math.floor(r() * 3)]; const cu = r() * 0.4; c.fillRect(x, y, ww * cu, wh); c.fillRect(x + ww * (1 - cu * 0.8), y, ww * cu * 0.8, wh); }
      c.fillStyle = frame; c.fillRect(x + ww / 2 - 2, y, 4, wh); c.fillRect(x, y + wh * 0.32, ww, 3);
      c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(x - 8, y + wh + 6, ww + 16, 5); c.fillStyle = "#f2efe8"; c.fillRect(x - 8, y + wh + 4, ww + 16, 4);
    }
    // Erdgeschoss: Laden
    const gy = H2 - 4.2 * PX; c.fillStyle = o.shopCol || "#2d2f33"; c.fillRect(0, gy, W2, 4.2 * PX);
    const g2 = c.createLinearGradient(0, gy + PX, 0, H2); g2.addColorStop(0, "#5d7fa0"); g2.addColorStop(1, "#1d2733"); c.fillStyle = g2; c.fillRect(PX * 0.5, gy + 1.3 * PX, W2 - PX, 2.9 * PX);
    c.fillStyle = "rgba(255,240,210,.35)"; for (let k = 0; k < 6; k++) c.fillRect(PX + r() * (W2 - 3 * PX), gy + 2.7 * PX + r() * PX, PX * (0.4 + r()), PX * 0.25);
    c.fillStyle = "#1a1c20"; for (let x = PX * 0.5; x < W2; x += W2 / 4) c.fillRect(x, gy + 1.3 * PX, 5, 2.9 * PX);
    if (o.shop) { c.fillStyle = o.signBg || "#f4f1ea"; c.fillRect(PX * 0.4, gy + 0.2 * PX, W2 - PX * 0.8, 0.95 * PX); c.fillStyle = o.signFg || "#1c2a3a"; c.font = `bold ${Math.round(0.68 * PX)}px "Lilita One", sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(o.shop, W2 / 2, gy + 0.7 * PX); }
  });
}
const BLD = [];
function building(x0, x1, side, h, seed, o = {}) {
  const w = x1 - x0, d = o.d || 14, zf = side * 10.5, zc = side * (10.5 + d / 2);
  const wall = o.wall || WALLS[seed % WALLS.length];
  const tex = facade(seed, w, h, wall, { shop: o.shop === undefined ? SHOPS[seed % SHOPS.length] : o.shop, brick: o.brick ?? seed % 4 === 1, signBg: o.signBg, signFg: o.signFg, skip: o.skip, frame: o.frame });
  const sideM = new THREE.MeshStandardMaterial({ color: shadeC(wall, 0.92), roughness: 0.9 }); const front = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78, transparent: !!o.cut, alphaTest: o.cut ? 0.5 : 0 });
  if (o.cut) o.cut(tex);
  const mats = [sideM, sideM, M(shadeC(wall, 0.7)), sideM, side < 0 ? front : sideM, side > 0 ? front : sideM];
  let body;
  if (o.cut) { // Vorderfassade als eigene Fläche (mit Loch), Baukörper etwas dahinter
    body = new THREE.Group(); const fp = new THREE.Mesh(new THREE.PlaneGeometry(w, h), front); fp.position.set((x0 + x1) / 2, h / 2, zf); fp.rotation.y = side > 0 ? Math.PI : 0; fp.castShadow = fp.receiveShadow = true; body.add(fp);
    for (const [bx0, bx1, by0, by1, bz0, bz1] of o.mass) { const b = new THREE.Mesh(UBOX, sideM); b.scale.set(bx1 - bx0, by1 - by0, bz1 - bz0); b.position.set((bx0 + bx1) / 2, (by0 + by1) / 2, (bz0 + bz1) / 2); b.castShadow = b.receiveShadow = true; body.add(b); }
  } else { body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); body.position.set((x0 + x1) / 2, h / 2, zc); body.castShadow = body.receiveShadow = true; }
  CITY.add(body);
  const cor = box(w + 0.5, 0.55, 0.7, M(shadeC(wall, 1.08), { roughness: 0.7 })); cor.position.set((x0 + x1) / 2, h + 0.1, zf + side * 0.1); cor.castShadow = true; CITY.add(cor);
  const roof = box(w, 0.3, d, M("#5b5652", { roughness: 0.9 })); roof.position.set((x0 + x1) / 2, h + 0.15, zc); CITY.add(roof);
  const r = mulberry32(seed * 7); for (let k = 0; k < 2; k++) { const ac = box(1.4, 0.9, 1.1, M("#b8bcc0", { metalness: 0.4, roughness: 0.5 }), 0.05); ac.position.set(x0 + 2 + r() * (w - 4), h + 0.75, zc + (r() - 0.5) * (d - 3)); ac.castShadow = true; CITY.add(ac); }
  // Balkone
  if (!o.noBalc && seed % 3 === 0) { const floors = Math.floor((h - 4.5) / 3.3); for (let f = 1; f < floors; f += 1) { const bx = (x0 + x1) / 2 + (f % 2 ? -1 : 1) * w * 0.22; const y = 4.6 + f * 3.3 - 0.75 - 0.15;
    const sl = box(2.6, 0.14, 1.1, M("#e8e6e0")); sl.position.set(bx, y, zf + side * 0.55); sl.castShadow = true; CITY.add(sl); const rl = box(2.6, 0.9, 0.05, M("#2a2c30", { metalness: 0.6, roughness: 0.4 })); rl.position.set(bx, y + 0.5, zf + side * 1.08); CITY.add(rl);
    if (f % 2 === 0) { const pl = sph(0.3, M("#4f8f3a")); pl.position.set(bx - 0.9, y + 0.35, zf + side * 0.7); CITY.add(pl); } } }
  // Markise
  if (!o.noAwn && seed % 2 === 0) { const aw = box(w - 1.2, 0.08, 1.6, M(["#c0392b", "#2e6e4e", "#264d7a", "#d07a1f"][seed % 4], { roughness: 0.8 })); aw.position.set((x0 + x1) / 2, 3.9, zf + side * 0.8); aw.rotation.x = side * 0.22; aw.castShadow = true; CITY.add(aw); }
  const B = { x0, x1, side, h, w, zf, body }; BLD.push(B); return B;
}
function shadeC(col, k) { return "#" + new THREE.Color(col).multiplyScalar(k).getHexString(); }
// Häuserzeilen (Lücken: Seitenstraßen bei x = 30 und 112)
const HOME_X = [-8, 8], HOTEL_X = [92, 108];
let sd = 1;
for (const side of [1, -1]) { let x = -160; while (x < 160) { const w = 10 + Math.floor(RND() * 8); if (x < 34 && x + w > 26) { x = 34; continue; } if (x < 116 && x + w > 108 && x + w > 108) { if (x < 116 && x + w > 108) { x = 116; continue; } }
    if (side > 0 && x < HOME_X[1] && x + w > HOME_X[0]) { x = HOME_X[1]; continue; } if (side < 0 && x < HOTEL_X[1] && x + w > HOTEL_X[0]) { x = HOTEL_X[1]; continue; }
    building(x, Math.min(x + w, 160), side, 13 + Math.floor(RND() * 5) * 3.3, sd++); x += w; } }
// Heimhaus des Helden (Nordseite): Fenster im 3. OG mit echtem Zimmer dahinter
const ROOMY = 4.6 + 2 * 3.3; // Fußboden des Zimmers (≈ 11.2)
const HOME = building(HOME_X[0], HOME_X[1], 1, 20.4, 501, { shop: "BLUMEN", noBalc: true, noAwn: true, d: 14,
  skip: (f, k) => f === 2 && k === 2, cut: () => {},
  mass: [[-8, 8, 0, ROOMY, 10.6, 24.5], [-8, 8, ROOMY + 3.3, 20.4, 10.6, 24.5], [-8, -4, ROOMY, ROOMY + 3.3, 10.6, 24.5], [4, 8, ROOMY, ROOMY + 3.3, 10.6, 24.5], [-4, 4, ROOMY, ROOMY + 3.3, 16.2, 24.5]] });
// Loch in die Fassade (Fenster des Zimmers, Spalte 2 von 6, Etage 2)
{ const tex = HOME.body.children[0].material.map; const cv = tex.image; const c = cv.getContext("2d"); const PX = 48, cols = 6, fw = cv.width / cols, x = 2 * fw + fw * 0.12, ww = fw * 0.76, y = cv.height - (4.6 + 3 * 3.3 - 0.85) * PX, wh = 2.05 * PX;
  c.fillStyle = "#f7f5f0"; c.fillRect(x - 6, y - 6, ww + 12, wh + 12); c.clearRect(x, y, ww, wh); tex.needsUpdate = true;
  HOME.win = { x: HOME_X[0] + (x + ww / 2) / PX, y: 20.4 - (y + wh / 2) / PX, w: ww / PX, h: wh / PX }; }
// Hotel mit Glas-Lobby (Südseite)
const HOTEL = building(HOTEL_X[0], HOTEL_X[1], -1, 26.5, 777, { shop: "HOTEL ASTORIA", signBg: "#1c2a3a", signFg: "#f2d58a", noAwn: true, cut: () => {},
  mass: [[92, 108, 4.2, 26.5, -24.5, -10.6], [92, 108, 0, 4.2, -24.5, -19], [92, 92.4, 0, 4.2, -19, -10.6], [107.6, 108, 0, 4.2, -19, -10.6]] });
{ const tex = HOTEL.body.children[0].material.map; const c = tex.image.getContext("2d"); const PX = 48; c.clearRect(PX * 0.5, tex.image.height - 2.9 * PX, tex.image.width - PX, 2.9 * PX); tex.needsUpdate = true; }
const LOBBY = new THREE.Group(); CITY.add(LOBBY);
{ const fl = new THREE.Mesh(new THREE.PlaneGeometry(15.2, 8.4), M("#d9d2c5", { roughness: 0.25, metalness: 0.1 })); fl.rotation.x = -Math.PI / 2; fl.position.set(100, 0.16, -14.8); fl.receiveShadow = true; LOBBY.add(fl);
  const desk = box(4.5, 1.1, 1.0, M("#6a4a33", { roughness: 0.5 }), 0.05); desk.position.set(103, 0.7, -17.6); LOBBY.add(desk); const sign = box(3.2, 0.5, 0.05, NEON("#f2d58a", 1.3)); sign.position.set(103, 2.6, -18.9); LOBBY.add(sign);
  for (const x of [95, 99, 105]) { const p = cyl(0.25, 0.25, 4.0, M("#efe9df")); p.position.set(x, 2.1, -14.5); LOBBY.add(p); }
  const plant = sph(0.6, M("#3f7f35")); plant.position.set(93.5, 1.0, -12); LOBBY.add(plant); const pot = cyl(0.4, 0.3, 0.6, M("#2b2b2b")); pot.position.set(93.5, 0.45, -12); LOBBY.add(pot);
  const lamp = new THREE.PointLight("#ffe3b0", 18, 14); lamp.position.set(100, 3.6, -14); LOBBY.add(lamp); }
// Glasfront + Schiebetür der Lobby
const GLASSM = new THREE.MeshPhysicalMaterial({ color: "#cfe6f2", roughness: 0.05, metalness: 0, transmission: 0, transparent: true, opacity: 0.22 });
for (const [x0, x1] of [[92.5, 98.4], [101.6, 107.5]]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 3.9), GLASSM); g.position.set((x0 + x1) / 2, 2.1, -10.6); CITY.add(g); }
const DOORL = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.0), GLASSM), DOORR = DOORL.clone(); for (const d of [DOORL, DOORR]) { d.position.set(100, 1.65, -10.62); CITY.add(d); }
const DOORF = box(3.4, 0.15, 0.15, M("#2a2c30", { metalness: 0.7, roughness: 0.3 })); DOORF.position.set(100, 3.2, -10.6); CITY.add(DOORF);
const LOCK = box(0.08, 0.6, 0.08, M("#c9a94a", { metalness: 0.9, roughness: 0.25 })); CITY.add(LOCK);
// ---------- Straßenmöbel ----------
function lampPost(x, z) { const s = Math.sign(z); const p = cyl(0.08, 0.11, 6.4, M("#2b2e33", { metalness: 0.5, roughness: 0.5 }), 10); p.position.set(x, 3.2, z); p.castShadow = true; CITY.add(p);
  const a = box(0.08, 0.08, 1.6, M("#2b2e33")); a.position.set(x, 6.3, z - s * 0.8); CITY.add(a); const hd = box(0.5, 0.18, 0.8, M("#3a3d42")); hd.position.set(x, 6.22, z - s * 1.5); CITY.add(hd); }
for (let x = -150; x <= 150; x += 18) { lampPost(x, 6.6); lampPost(x + 9, -6.6); }
const TREES = [];
function tree(x, z, s = 1, seed = 1) { const g = new THREE.Group(); g.position.set(x, 0.15, z); const r = mulberry32(seed); const tr = cyl(0.13 * s, 0.2 * s, 3.2 * s, M("#5b4433", { roughness: 0.95 }), 8); tr.position.y = 1.6 * s; tr.castShadow = true; g.add(tr);
  const lm = new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.26 + r() * 0.06, 0.45, 0.3 + r() * 0.08), roughness: 0.9 });
  for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((0.9 + r() * 0.6) * s, 1), lm); b.position.set((r() - 0.5) * 1.8 * s, (3.4 + r() * 1.6) * s, (r() - 0.5) * 1.8 * s); b.castShadow = true; g.add(b); }
  const pit = box(1.2, 0.04, 1.2, M("#4b3a2c")); pit.position.y = 0.02; g.add(pit); CITY.add(g); TREES.push(g); return g; }
for (let x = -146; x <= 150; x += 13) { if (Math.abs(x - 30) < 6 || Math.abs(x - 112) < 6) continue; tree(x + 3, 9.2, 0.95, x * 3 + 1); if (Math.abs(x - 100) > 8) tree(x - 2, -9.2, 0.95, x * 5 + 2); }
// Bank, Mülleimer, Bushaltestelle, Ampel
for (let x = -140; x <= 150; x += 26) { const bn = box(1.8, 0.08, 0.5, M("#7a5434", { roughness: 0.7 })); bn.position.set(x + 7, 0.62, 9.9); CITY.add(bn); const bb = box(1.8, 0.45, 0.06, M("#7a5434")); bb.position.set(x + 7, 0.95, 10.15); CITY.add(bb);
  const bin = cyl(0.25, 0.22, 0.85, M("#2f5d3a", { roughness: 0.6 }), 12); bin.position.set(x + 11, 0.58, 6.9); CITY.add(bin); }
function trafficLight(x, z) { const p = cyl(0.07, 0.07, 3.6, M("#2b2e33"), 8); p.position.set(x, 1.95, z); CITY.add(p); const hb = box(0.32, 0.9, 0.26, M("#1d1f22"), 0.04); hb.position.set(x, 3.9, z); CITY.add(hb);
  const ls = ["#ff3b2f", "#ffb020", "#36d16b"].map((c, k) => { const l = sph(0.09, new THREE.MeshBasicMaterial({ color: "#222" }), 12); l.position.set(x, 4.18 - k * 0.28, z + Math.sign(z || 1) * -0.14); CITY.add(l); l.userData.on = new THREE.Color(c).multiplyScalar(2.2); return l; }); return ls; }
const TLIGHTS = [trafficLight(26, 6.8), trafficLight(34, -6.8), trafficLight(108, 6.8), trafficLight(116, -6.8)];
function updateLights(t, blink) { for (const ls of TLIGHTS) ls.forEach((l, k) => { const on = blink ? k === 1 && Math.sin(t * 6) > 0 : k === 2; l.material.color.copy(on ? l.userData.on : new THREE.Color("#222")); }); }
// Bushaltestelle mit Werbeplakat
const BUSAD = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.2), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.4, emissive: "#ffffff", emissiveIntensity: 0.25 }));
{ const g = new THREE.Group(); g.position.set(62, 0.15, 9.6); const rf = box(4.2, 0.12, 1.6, M("#2b2e33", { metalness: 0.5 })); rf.position.set(0, 2.6, -0.3); g.add(rf); for (const x of [-2, 2]) { const p = box(0.1, 2.6, 0.1, M("#2b2e33")); p.position.set(x, 1.3, 0.3); g.add(p); }
  const back = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.3), GLASSM); back.position.set(0, 1.35, 0.35); back.rotation.y = Math.PI; g.add(back); BUSAD.position.set(1.2, 1.35, 0.32); BUSAD.rotation.y = Math.PI; g.add(BUSAD);
  const bn = box(2.2, 0.08, 0.45, M("#9aa0a6", { metalness: 0.6 })); bn.position.set(-0.6, 0.5, 0.1); g.add(bn); CITY.add(g); }
// Zeitungen, die über die leere Straße wehen
const PAPERS = []; for (let k = 0; k < 6; k++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.3), new THREE.MeshStandardMaterial({ color: "#efece4", side: THREE.DoubleSide, roughness: 0.9 })); p.castShadow = true; CITY.add(p); PAPERS.push(p); }
function updatePapers(t, on) { PAPERS.forEach((p, k) => { p.visible = on; if (!on) return; const u = t * (1.6 + k * 0.3) + k * 7; p.position.set(((u * 2.2 + k * 9) % 40) - 12 + k * 3, 0.2 + Math.abs(Math.sin(u * 1.7)) * 0.5, -3 + k * 1.3 + Math.sin(u) * 0.8); p.rotation.set(u * 1.3, u * 0.7, u * 2.1); }); }
// ---------- Autos ----------
function makeCar(col, seed) { const g = new THREE.Group(); const pm = new THREE.MeshPhysicalMaterial({ color: col, metalness: 0.55, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 });
  const body = box(1.85, 0.62, 4.3, pm, 0.22); body.position.y = 0.62; g.add(body); const hood = box(1.75, 0.2, 1.3, pm, 0.1); hood.position.set(0, 0.95, 1.35); g.add(hood);
  const glass = new THREE.MeshPhysicalMaterial({ color: "#1d2733", roughness: 0.05, metalness: 0.6 }); const cab = box(1.62, 0.6, 2.1, glass, 0.22); cab.position.set(0, 1.18, -0.25); g.add(cab); const top = box(1.5, 0.08, 1.7, pm, 0.04); top.position.set(0, 1.5, -0.3); g.add(top);
  const tire = M("#141414", { roughness: 0.85 }), rim = M("#c9ccd0", { metalness: 0.9, roughness: 0.25 });
  for (const [x, z] of [[-0.86, 1.35], [0.86, 1.35], [-0.86, -1.35], [0.86, -1.35]]) { const w = cyl(0.34, 0.34, 0.24, tire, 18); w.rotation.z = Math.PI / 2; w.position.set(x, 0.34, z); g.add(w); const rm = cyl(0.2, 0.2, 0.25, rim, 12); rm.rotation.z = Math.PI / 2; rm.position.set(x * 1.01, 0.34, z); g.add(rm); }
  for (const x of [-0.6, 0.6]) { const l = box(0.4, 0.12, 0.05, NEON("#fff6dc", 1.1)); l.position.set(x, 0.78, 2.15); g.add(l); const tl = box(0.4, 0.1, 0.05, NEON("#ff2a2a", 0.9)); tl.position.set(x, 0.8, -2.15); g.add(tl); }
  const plate = box(0.5, 0.12, 0.02, M("#f4f4f4")); plate.position.set(0, 0.45, 2.16); g.add(plate);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); CITY.add(g); return g; }
const CARCOL = ["#1f3b63", "#b8bcc2", "#2a2a2c", "#8c1c1c", "#f2f2f0", "#3d5a40", "#5e6b78", "#c46a1c"];
const PARKED = []; { const r = mulberry32(77); for (let x = -150; x < 150; x += 7 + r() * 6) { if (Math.abs(x - 30) < 7 || Math.abs(x - 112) < 7 || Math.abs(x - 62) < 4) continue; const s = r() > 0.5 ? 1 : -1; const c = makeCar(CARCOL[Math.floor(r() * CARCOL.length)]); c.position.set(x, 0, s * 4.7); c.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2; PARKED.push(c); } }
// ---------- Riesige Bildschirme (Nachrichten) ----------
const SCREENS = [];
function screenAt(x, y, z, w, h, ry) { const fr = box(w + 0.4, h + 0.4, 0.3, M("#141518", { metalness: 0.6, roughness: 0.4 })); fr.position.set(x, y, z); fr.rotation.y = ry; CITY.add(fr);
  const m = new THREE.MeshBasicMaterial({ color: "#0c0d10", toneMapped: false }); const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); s.position.set(x, y, z); s.rotation.y = ry; s.translateZ(0.16); CITY.add(s); SCREENS.push({ mesh: s, m, w, h }); return s; }
screenAt(48, 14, 10.4, 14, 8, Math.PI); screenAt(76, 12, -10.4, 12, 7, 0); screenAt(124, 16, 10.4, 16, 9, Math.PI); screenAt(150, 18, 0, 20, 11, -Math.PI / 2); screenAt(20, 13, -10.4, 9, 5.5, 0);
{ const ft = facade(4242, 30, 36, "#d8c7b0", { shop: "KAUFHAUS", noAwn: true }); const sm = M("#cdbca5"); const wall = new THREE.Mesh(new THREE.BoxGeometry(4, 36, 30), [sm, new THREE.MeshStandardMaterial({ map: ft, roughness: 0.8 }), sm, sm, sm, sm]); wall.position.set(153, 18, 0); wall.castShadow = wall.receiveShadow = true; CITY.add(wall); }
// ---------- Hubschrauber ----------
const HELI = new THREE.Group(); CITY.add(HELI);
{ const pm = new THREE.MeshPhysicalMaterial({ color: "#e8eaee", metalness: 0.4, roughness: 0.3, clearcoat: 1 }); const body = new THREE.Mesh(new THREE.SphereGeometry(1.4, 24, 16), pm); body.scale.set(1, 0.95, 1.7); HELI.add(body);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshPhysicalMaterial({ color: "#1b2a3a", roughness: 0.05, metalness: 0.7 })); glass.rotation.x = Math.PI / 2 - 0.3; glass.position.set(0, 0.25, 1.1); HELI.add(glass);
  const tail = cyl(0.18, 0.4, 5.2, pm, 12); tail.rotation.x = Math.PI / 2; tail.position.set(0, 0.35, -4.2); HELI.add(tail); const fin = box(0.1, 1.2, 0.8, M("#c0392b")); fin.position.set(0, 1.0, -6.6); HELI.add(fin);
  const stripe = box(2.86, 0.3, 3.4, M("#c0392b", { roughness: 0.4 })); stripe.position.y = -0.3; stripe.scale.set(0.99, 1, 1); HELI.add(stripe);
  for (const x of [-0.9, 0.9]) { const sk = box(0.08, 0.08, 3.4, M("#333")); sk.position.set(x, -1.55, 0); HELI.add(sk); for (const z of [-0.8, 0.8]) { const st = box(0.06, 0.45, 0.06, M("#333")); st.position.set(x * 0.85, -1.3, z); HELI.add(st); } }
  const mast = cyl(0.1, 0.1, 0.5, M("#333")); mast.position.y = 1.5; HELI.add(mast); const rot = new THREE.Group(); rot.position.y = 1.75; HELI.add(rot); HELI.userData.rot = rot;
  for (let k = 0; k < 4; k++) { const b = box(5.2, 0.04, 0.28, M("#1a1a1a")); b.position.x = 2.6; const p = new THREE.Group(); p.rotation.y = k * Math.PI / 2; p.add(b); rot.add(p); }
  const blur = new THREE.Mesh(new THREE.CircleGeometry(5.3, 40), new THREE.MeshBasicMaterial({ color: "#222", transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false })); blur.rotation.x = -Math.PI / 2; rot.add(blur);
  const tr = new THREE.Group(); tr.position.set(0.2, 1.0, -6.6); HELI.add(tr); HELI.userData.tr = tr; for (let k = 0; k < 2; k++) { const b = box(0.04, 1.3, 0.12, M("#1a1a1a")); b.rotation.x = k * Math.PI / 2; tr.add(b); }
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.45), new THREE.MeshBasicMaterial({ map: canvasTex(256, 64, (c) => { c.fillStyle = "#c0392b"; c.fillRect(0, 0, 256, 64); c.fillStyle = "#fff"; c.font = 'bold 44px "Lilita One"'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("NEWS 24", 128, 34); }), transparent: true }));
  for (const s of [1, -1]) { const l = lbl.clone(); l.position.set(s * 1.42, 0.1, -0.4); l.rotation.y = s * Math.PI / 2; HELI.add(l); }
  const cone = new THREE.Mesh(new THREE.ConeGeometry(4.5, 22, 32, 1, true), new THREE.MeshBasicMaterial({ color: "#fff6dc", transparent: true, opacity: 0.09, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); cone.position.y = -11.5; HELI.add(cone); HELI.userData.cone = cone;
  HELI.traverse((o) => { if (o.isMesh && o !== cone) o.castShadow = true; }); }
function heliAt(t, p, yaw) { HELI.position.copy(p); HELI.rotation.set(0.12 + Math.sin(t * 0.9) * 0.03, yaw, Math.sin(t * 0.7) * 0.05); HELI.userData.rot.rotation.y = t * 31; HELI.userData.tr.rotation.x = t * 45; }
// ---------- Schlafzimmer (hinter dem Fenster im Heimhaus) ----------
const ROOM = new THREE.Group(); CITY.add(ROOM);
{ const y0 = ROOMY, wallM = M("#e8e1d4", { roughness: 0.9 }), floorM = M("#9b7350", { roughness: 0.6 });
  const fl = box(8, 0.1, 5.6, floorM); fl.position.set(0, y0 + 0.05, 13.4); fl.receiveShadow = true; ROOM.add(fl); const ce = box(8, 0.1, 5.6, wallM); ce.position.set(0, y0 + 3.25, 13.4); ROOM.add(ce);
  for (const x of [-3.95, 3.95]) { const w = box(0.1, 3.3, 5.6, wallM); w.position.set(x, y0 + 1.65, 13.4); w.receiveShadow = true; ROOM.add(w); } const bw = box(8, 3.3, 0.1, wallM); bw.position.set(0, y0 + 1.65, 16.15); ROOM.add(bw);
  const bed = box(2.0, 0.5, 2.4, M("#f1f1f1", { roughness: 0.95 }), 0.12); bed.position.set(-2.4, y0 + 0.45, 14.6); bed.castShadow = true; ROOM.add(bed); const blanket = box(2.05, 0.18, 1.6, M("#3b5f8f", { roughness: 0.95 }), 0.08); blanket.position.set(-2.4, y0 + 0.75, 14.2); blanket.rotation.z = 0.05; ROOM.add(blanket);
  const pillow = box(1.2, 0.2, 0.5, M("#fafafa"), 0.1); pillow.position.set(-2.4, y0 + 0.8, 15.5); ROOM.add(pillow); const hb = box(2.1, 1.2, 0.12, M("#6b4a33")); hb.position.set(-2.4, y0 + 0.8, 15.9); ROOM.add(hb);
  const ns = box(0.6, 0.6, 0.5, M("#6b4a33"), 0.03); ns.position.set(-0.9, y0 + 0.35, 15.6); ROOM.add(ns);
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.5), new THREE.MeshStandardMaterial({ map: canvasTex(220, 300, (c) => { const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, "#111"); g.addColorStop(1, "#3a1a5a"); c.fillStyle = g; c.fillRect(0, 0, 220, 300); c.fillStyle = "#ff4fa3"; c.font = 'bold 40px "Lilita One"'; c.textAlign = "center"; c.fillText("GAMING", 110, 60); c.fillStyle = "#4fd1ff"; c.beginPath(); c.arc(110, 170, 60, 0, 7); c.fill(); }) })); poster.position.set(1.8, y0 + 1.9, 16.08); poster.rotation.y = Math.PI; ROOM.add(poster);
  const desk = box(1.6, 0.08, 0.7, M("#d8d2c8")); desk.position.set(2.6, y0 + 0.78, 15.6); ROOM.add(desk); const mon = box(0.9, 0.55, 0.05, M("#111")); mon.position.set(2.6, y0 + 1.15, 15.85); ROOM.add(mon);
  const rl = new THREE.PointLight("#ffe2c0", 9, 9); rl.position.set(0, y0 + 2.9, 14); ROOM.add(rl); }
// Wecker (Nahaufnahme): Ziffern als Canvas
const CLOCKC = document.createElement("canvas"); CLOCKC.width = 256; CLOCKC.height = 96; const CLOCKT = new THREE.CanvasTexture(CLOCKC);
const CLOCK = new THREE.Group(); { const b = box(0.36, 0.16, 0.12, M("#1a1a1c", { roughness: 0.4 }), 0.03); CLOCK.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.11), new THREE.MeshBasicMaterial({ map: CLOCKT, toneMapped: false })); s.position.z = -0.062; s.rotation.y = Math.PI; CLOCK.add(s); CLOCK.position.set(-0.9, ROOMY + 0.73, 15.55); ROOM.add(CLOCK); }
function drawClock(on) { const c = CLOCKC.getContext("2d"); c.fillStyle = "#050505"; c.fillRect(0, 0, 256, 96); c.fillStyle = on ? "#ff3030" : "#5a0f0f"; c.font = 'bold 78px monospace'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("07:00", 128, 52); CLOCKT.needsUpdate = true; }
drawClock(true);
// ---------- Versteck: Abstellkammer (unter der Stadt, y = -200) ----------
const HIDE = new THREE.Group(); HIDE.position.set(0, -200, 0); CITY.add(HIDE);
const BULB = new THREE.Group(); const BULBL = new THREE.PointLight("#ffcf8a", 7, 7, 1.6); BULBL.castShadow = true; BULBL.shadow.mapSize.set(1024, 1024);
{ const wm = M("#6d665c", { roughness: 0.95 }); const fl = box(3.6, 0.1, 3.2, M("#4a4038", { roughness: 0.95 })); fl.receiveShadow = true; HIDE.add(fl);
  for (const [x, z, w, d] of [[-1.8, 0, 0.1, 3.2], [1.8, 0, 0.1, 3.2], [0, -1.6, 3.6, 0.1], [0, 1.6, 3.6, 0.1]]) { const wl = box(w, 2.8, d, wm); wl.position.set(x, 1.4, z); wl.receiveShadow = true; HIDE.add(wl); } const ce = box(3.6, 0.1, 3.2, wm); ce.position.y = 2.8; HIDE.add(ce);
  const shelf = box(1.4, 0.05, 0.4, M("#7a5a3a")); for (const y of [0.9, 1.5, 2.1]) { const s = shelf.clone(); s.position.set(-1.0, y, -1.38); HIDE.add(s); }
  for (let k = 0; k < 6; k++) { const b = box(0.2, 0.3, 0.2, M(["#d33", "#36c", "#fc3", "#3a3", "#eee", "#a5f"][k], { roughness: 0.5 })); b.position.set(-1.5 + (k % 3) * 0.4, 1.08 + Math.floor(k / 3) * 0.6, -1.38); HIDE.add(b); }
  const mop = cyl(0.025, 0.025, 1.5, M("#a07a4a")); mop.position.set(1.45, 0.8, -1.3); mop.rotation.z = 0.15; HIDE.add(mop); const mh = box(0.3, 0.12, 0.3, M("#ddd")); mh.position.set(1.36, 0.1, -1.3); HIDE.add(mh);
  const bucket = cyl(0.22, 0.18, 0.35, M("#2a6ecf", { roughness: 0.5 })); bucket.position.set(1.2, 0.22, -0.9); HIDE.add(bucket);
  for (let k = 0; k < 4; k++) { const p = box(0.45, 0.06, 0.45, M("#c8a678", { roughness: 0.9 })); p.position.set(0.7 + (k % 2) * 0.15, 0.08 + k * 0.065, 0.6 - k * 0.05); p.rotation.y = k * 0.3; HIDE.add(p); }
  // Strichliste (3 Tage) an der Wand
  for (let k = 0; k < 3; k++) { const s = box(0.05, 0.42, 0.02, M("#f6f3ea")); s.position.set(0.85 + k * 0.14, 1.45, -1.53); s.rotation.z = (k - 1) * 0.06; HIDE.add(s); }
  const door = box(0.95, 2.1, 0.06, M("#5a4636", { roughness: 0.8 })); door.position.set(0, 1.05, 1.56); HIDE.add(door); const gap = box(0.95, 0.04, 0.02, NEON("#ffe9c0", 1.4)); gap.position.set(0, 0.03, 1.52); HIDE.add(gap); HIDE.userData.gap = gap; HIDE.userData.door = door;
  const cord = box(0.01, 0.6, 0.01, M("#111")); cord.position.y = -0.3; BULB.add(cord); const bb = sph(0.06, NEON("#ffd9a0", 2.2), 12); bb.position.y = -0.62; BULB.add(bb); BULBL.position.y = -0.65; BULB.add(BULBL); BULB.position.set(0, 2.75, 0); HIDE.add(BULB);
  const hl = new THREE.HemisphereLight("#6b5a48", "#201812", 0.25); hl.position.y = 2; HIDE.add(hl); }
// ---------- Besetzung: Held, Frauen, Menschenmenge, Porträt ----------
// Welt-Rotations-Helfer für Knochen
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3();
function boneDir(b) { const c = b.children.find((o) => o.isBone); b.getWorldPosition(_v); (c ? c.getWorldPosition(_v2) : _v2.copy(_v).add(V(0, 0.1, 0).applyQuaternion(b.getWorldQuaternion(_q)))); return _v2.sub(_v).normalize().clone(); }
function aimBone(b, dir, k = 1) { const from = boneDir(b), to = dir.clone().normalize(); const d = new THREE.Quaternion().setFromUnitVectors(from, to); if (k < 1) d.slerp(new THREE.Quaternion(), 1 - k);
  const w = b.getWorldQuaternion(_q).premultiply(d); const pw = b.parent.getWorldQuaternion(_q2).invert(); b.quaternion.copy(pw.multiply(w)); b.updateMatrixWorld(true); }
function rotWorld(b, axis, ang) { const d = new THREE.Quaternion().setFromAxisAngle(axis, ang); const w = b.getWorldQuaternion(_q).premultiply(d); const pw = b.parent.getWorldQuaternion(_q2).invert(); b.quaternion.copy(pw.multiply(w)); b.updateMatrixWorld(true); }
const yawDir = (yaw, x, y, z) => V(x, y, z).applyAxisAngle(V(0, 1, 0), yaw); // lokale Richtung (x rechts? z vorn) → Welt
// Anhängen im Figuren-Rahmen (Welt-Achsen in Ruhepose): pos relativ zum Knochen in Metern, y oben, z vorn
function attach(bone, obj, pos, rot) { bone.updateMatrixWorld(true); const s = bone.getWorldScale(new THREE.Vector3()).x; const g = new THREE.Group(); g.scale.setScalar(1 / s);
  g.quaternion.copy(bone.getWorldQuaternion(new THREE.Quaternion()).invert()); g.add(obj); obj.position.copy(pos); if (rot) obj.rotation.copy(rot); bone.add(g); return g; }
const wpos = (o) => o.getWorldPosition(new THREE.Vector3());
function rbByName(a, n) { let r = null; a.root.traverse((o) => { if (o.name === n) r = o; }); return r; }
// Handy in die rechte Hand: Rückseite auf der Handfläche, Bildschirm zeigt in Richtung Handflächen-Normale
function attachPhone(a, ph, side = "Right") { a.root.updateMatrixWorld(true); const h = a.bones[side + "Hand"]; const hp = wpos(h), mid = wpos(a.bones[side + "HandMiddle1"]), ix = wpos(a.bones[side + "HandIndex1"]), pk = wpos(a.bones[side + "HandPinky1"]);
  const dir = mid.clone().sub(hp).normalize(); let nrm = ix.clone().sub(pk).cross(dir).normalize(); if (side === "Left") nrm.negate(); nrm.multiplyScalar(PHONE_FLIP);
  const x = dir.clone().cross(nrm).normalize(); const m = new THREE.Matrix4().makeBasis(x, dir, nrm); const rq = new THREE.Quaternion().setFromRotationMatrix(m);
  const off = dir.clone().multiplyScalar(0.075).add(nrm.clone().multiplyScalar(0.022)); const g = attach(h, ph, off); ph.quaternion.copy(rq); return g; }
const PHONE_FLIP = 1;
// ---------- Held (Rocketbox, moderner Look: Jacke, Jeans, Sneaker) ----------
const HERO = actor(G_HERO, CL_H); CITY.add(HERO.g); HERO.root.updateMatrixWorld(true);
const SHADES = new THREE.Group(); { const lm = new THREE.MeshPhysicalMaterial({ color: "#0b0b0d", roughness: 0.05, metalness: 0.8 }); for (const x of [-0.034, 0.034]) { const l = box(0.056, 0.036, 0.008, lm, 0.006); l.position.x = x; SHADES.add(l); } const br = box(0.03, 0.006, 0.006, M("#111")); SHADES.add(br); const fr = box(0.15, 0.008, 0.008, M("#111")); fr.position.y = 0.016; SHADES.add(fr);
  for (const x of [-0.075, 0.075]) { const arm = box(0.006, 0.006, 0.11, M("#111")); arm.position.set(x, 0.012, -0.055); SHADES.add(arm); } }
const BEARD = new THREE.Group(); { const hm = M("#3a2516", { roughness: 0.95 }); const mu = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 10), hm); mu.scale.set(1.05, 0.28, 0.4); BEARD.add(mu);
  const ch = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), hm); ch.scale.set(1.05, 0.9, 0.55); ch.position.set(0, -0.06, -0.012); BEARD.add(ch); }
const HAT = new THREE.Group(); { const cm = M("#c8282e", { roughness: 0.8 }); const cr = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), cm); cr.scale.set(1, 0.75, 1.08); HAT.add(cr);
  const br = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.008, 24, 1, false, -Math.PI / 2, Math.PI), cm); br.scale.set(1, 1, 0.95); br.position.set(0, 0.004, 0.08); HAT.add(br); }
const PHONE = new THREE.Group(); { const b = box(0.075, 0.155, 0.009, M("#111216", { metalness: 0.6, roughness: 0.3 }), 0.008); PHONE.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.145), new THREE.MeshBasicMaterial({ color: new THREE.Color("#9fd0ff").multiplyScalar(1.3), toneMapped: false })); s.position.z = 0.0055; PHONE.add(s); PHONE.userData.screen = s; }
{ const hd = HERO.bones.Head, hp = wpos(hd); const eyes = wpos(rbByName(HERO, "Bip01_LEye")).add(wpos(rbByName(HERO, "Bip01_REye"))).multiplyScalar(0.5); const lip = wpos(rbByName(HERO, "Bip01_MUpperLip"));
  attach(hd, SHADES, eyes.clone().sub(hp).add(V(0, 0.004, 0.035))); attach(hd, BEARD, lip.clone().sub(hp).add(V(0, -0.006, 0.012))); attach(hd, HAT, eyes.clone().sub(hp).add(V(0, 0.07, -0.03)), new THREE.Euler(-0.12, 0, 0)); }
attachPhone(HERO, PHONE);
function heroLook(disguise, phone) { HAT.visible = !!disguise; BEARD.visible = !!disguise; SHADES.visible = !!disguise; PHONE.visible = !!phone; }
heroLook(false, false);
const headPos = (a) => { const l = rbByName(a, "Bip01_LEye"), r = rbByName(a, "Bip01_REye"); return l && r ? wpos(l).add(wpos(r)).multiplyScalar(0.5).add(V(0, -0.02, 0)) : a.bones.Head.getWorldPosition(new THREE.Vector3()).add(V(0, 0.08, 0)); };
// ---------- Frauen: 13 verschiedene Rocketbox-Frauen (eigene Gesichter, Frisuren, moderne Outfits) ----------
const NWM = G_WOMEN.length; const WORDER = [0, 4, 11, 2, 7, 9, 1, 12, 5, 8, 3, 10, 6];
function woman(k, m = WORDER[k % NWM]) { const a = actor(G_WOMEN[m], CL_WS[m], 0.95 + hash(k, 3) * 0.08); CITY.add(a.g); a.k = k; a.m = m; return a; }
const WOMEN = Array.from({ length: 34 }, (_, k) => woman(k));
const WPHONES = WOMEN.map((w, k) => { const p = PHONE.clone(); p.visible = k % 3 === 0; attachPhone(w, p); return p; });
// ---------- Porträt + Sprite-Atlas (in den Haupt-Canvas gerendert, dann kopiert) ----------
function snapCanvas(scene, cam, w, h, bg) { renderer.setRenderTarget(null); renderer.setScissorTest(true); renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h); const ob = scene.background; scene.background = bg ? new THREE.Color(bg) : ob;
  renderer.render(scene, cam); scene.background = ob; renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(renderer.domElement, 0, renderer.domElement.height - h, w, h, 0, 0, w, h); return c; }
const STUDIO = new THREE.Scene(); STUDIO.environment = ENV; STUDIO.environmentIntensity = 0.6; { const k = new THREE.DirectionalLight("#fff0e0", 2.4); k.position.set(1.5, 2.5, 3); STUDIO.add(k); const f = new THREE.DirectionalLight("#a8c8ff", 1.0); f.position.set(-2, 1, 1); STUDIO.add(f); STUDIO.add(new THREE.HemisphereLight("#fff", "#555", 0.5)); }
let PORTRAIT;
{ const h = actor(G_HERO, CL_H); STUDIO.add(h.g); h.pose("idle", 0.4); h.face(0.15, 0.85); h.root.updateMatrixWorld(true);
  const hp = headPos(h); const cam = new THREE.PerspectiveCamera(24, 1, 0.05, 50); cam.position.set(hp.x + 0.1, hp.y + 0.02, hp.z + 1.45); cam.lookAt(hp.x, hp.y - 0.02, hp.z);
  PORTRAIT = snapCanvas(STUDIO, cam, 512, 512, "#3b6fb6"); STUDIO.remove(h.g); }
const ATLAS = document.createElement("canvas"); const AC = 128, AR = 256, NF = 8, NV = 3, NVAR = 8; ATLAS.width = AC * NF; ATLAS.height = AR * NV * NVAR;
{ const ac = ATLAS.getContext("2d"); const cam = new THREE.OrthographicCamera(-0.55, 0.55, 2.0, -0.2, 0.1, 30);
  for (let vr = 0; vr < NVAR; vr++) { const w = woman(0, [1, 2, 3, 5, 6, 8, 10, 11][vr]); CITY.remove(w.g); STUDIO.add(w.g);
    for (let v = 0; v < NV; v++) { const ang = [0, Math.PI / 2, Math.PI][v]; cam.position.set(Math.sin(ang) * 6, 0, Math.cos(ang) * 6); cam.lookAt(0, 0, 0);
      for (let f = 0; f < NF; f++) { w.pose("run", (f / NF) * w.acts.run.getClip().duration); const c = snapCanvas(STUDIO, cam, AC * 2, AR * 2, "#ff00ff"); const cx = c.getContext("2d"); const id = cx.getImageData(0, 0, c.width, c.height), d = id.data;
        for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2]; const key = Math.min(r, b) - g; if (key > 90) d[i + 3] = 0; else if (key > 40) { d[i + 3] = 255 * (1 - (key - 40) / 50); d[i] = Math.min(r, g + 40); d[i + 2] = Math.min(b, g + 40); } }
        cx.putImageData(id, 0, 0); ac.drawImage(c, f * AC, (vr * NV + v) * AR, AC, AR); } } STUDIO.remove(w.g); } }
const ATLAST = new THREE.CanvasTexture(ATLAS); ATLAST.colorSpace = THREE.SRGBColorSpace; ATLAST.repeat.set(1 / NF, 1 / (NV * NVAR));
const CROWD = []; { const r = mulberry32(909); for (let i = 0; i < 300; i++) { const m = new THREE.SpriteMaterial({ map: ATLAST.clone(), transparent: true, alphaTest: 0.3, fog: true }); m.map.repeat.set(1 / NF, 1 / (NV * NVAR)); const s = new THREE.Sprite(m); s.center.set(0.5, 0.09); const sc = 0.96 + r() * 0.1; s.scale.set(1.1 * sc, 2.2 * sc, 1); s.userData = { lane: -5.6 + r() * 11.2 + (r() < 0.25 ? (r() < 0.5 ? 4.5 : -4.5) : 0), lag: 14 + r() * 60, ph: r() * 8, vr: Math.floor(r() * NVAR), sp: 0.9 + r() * 0.2 }; s.visible = false; CITY.add(s); CROWD.push(s); } }
function spriteFrame(s, f, heading) { // heading: Laufrichtung (Welt-Yaw); Ansicht nach Kamerawinkel
  const dx = camera.position.x - s.position.x, dz = camera.position.z - s.position.z; let a = Math.atan2(dx, dz) - heading; a = Math.atan2(Math.sin(a), Math.cos(a));
  const v = Math.abs(a) < Math.PI / 4 ? 0 : Math.abs(a) > (3 * Math.PI) / 4 ? 2 : 1; const flip = v === 1 && a < 0;
  const m = s.material.map; const row = s.userData.vr * NV + v; m.offset.set(((Math.floor(f) % NF) + (flip ? 1 : 0)) / NF, 1 - (row + 1) / (NV * NVAR)); m.repeat.x = (flip ? -1 : 1) / NF; }
// ---------- Plakate + Bildschirm-Inhalte mit dem Gesicht ----------
function posterTex(kind) { return canvasTex(512, 720, (c, w, h) => { const bg = ["#d81e3a", "#ffe14a", "#1d1f24", "#ff5fa2"][kind]; c.fillStyle = bg; c.fillRect(0, 0, w, h); c.drawImage(PORTRAIT, 36, 120, 440, 440);
  c.strokeStyle = "#fff"; c.lineWidth = 10; c.strokeRect(36, 120, 440, 440); c.textAlign = "center"; c.fillStyle = kind === 1 ? "#1d1f24" : "#fff";
  c.font = 'bold 74px "Lilita One"'; c.fillText(["LETZTER MANN", "HEIRATE MICH!", "GESUCHT", "SINGLE?! 💍"][kind], w / 2, 92); c.font = 'bold 50px "Lilita One"'; c.fillText(["DER WELT GEFUNDEN!", "Bitte meld dich 💌", "Belohnung: ❤️❤️❤️", "Ruf an: 0800-MANN"][kind], w / 2, 640); }); }
const POSTERS = []; { const r = mulberry32(55); for (let k = 0; k < 18; k++) { const x = 40 + k * 2.1 + r() * 0.4; const p = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.83), new THREE.MeshStandardMaterial({ map: posterTex(k % 4), roughness: 0.6 })); p.position.set(x, 2.35 + (k % 3 === 1 ? 0.25 : 0), 10.44); p.rotation.set(0, Math.PI, (r() - 0.5) * 0.08); CITY.add(p); POSTERS.push(p); }
  for (let k = 0; k < 10; k++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.83), new THREE.MeshStandardMaterial({ map: posterTex((k + 1) % 4), roughness: 0.6 })); p.position.set(120 + k * 2.2, 2.4, -10.44); p.rotation.z = (r() - 0.5) * 0.08; CITY.add(p); POSTERS.push(p); } }
const NEWS = canvasTex(1024, 576, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#0b1c3d"); g.addColorStop(1, "#14306b"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.drawImage(PORTRAIT, 40, 70, 400, 400); c.strokeStyle = "#ffd23a"; c.lineWidth = 8; c.strokeRect(40, 70, 400, 400);
  c.fillStyle = "#d81e3a"; c.fillRect(470, 80, 520, 90); c.fillStyle = "#fff"; c.font = 'bold 72px "Lilita One"'; c.textBaseline = "middle"; c.fillText("EILMELDUNG", 495, 128);
  c.font = 'bold 66px "Lilita One"'; c.fillStyle = "#fff"; c.fillText("LETZTER MANN", 475, 245); c.fillText("DER WELT", 475, 320); c.fillStyle = "#ffd23a"; c.fillText("GEFUNDEN!", 475, 395);
  c.fillStyle = "#d81e3a"; c.fillRect(0, 490, w, 86); c.fillStyle = "#fff"; c.font = 'bold 44px "Lilita One"'; c.fillText("LIVE  •  +++ ER IST SINGLE +++ ALLE SENDER BERICHTEN +++", 24, 535);
  c.fillStyle = "#fff"; c.beginPath(); c.arc(w - 60, 40, 14, 0, 7); c.fill(); c.font = 'bold 34px "Lilita One"'; c.fillText("LIVE", w - 150, 42); });
NEWS.wrapS = THREE.RepeatWrapping;
BUSAD.material.map = posterTex(1); BUSAD.material.emissiveMap = BUSAD.material.map; BUSAD.material.needsUpdate = true;
function screensOn(t, t0) { SCREENS.forEach((s, k) => { const u = t - t0 - k * 0.12; if (u < 0) { s.m.map = null; s.m.color.set("#0c0d10"); s.m.needsUpdate = true; return; }
    const fl = u < 0.45 ? (Math.sin(u * 90) > 0 ? 1 : 0.15) : 1; if (!s.m.map) { s.m.map = NEWS; s.m.needsUpdate = true; } s.m.color.setScalar(1.15 * fl); }); }
// ---------- Inszenierung: alles als reine Funktion von t ----------
const UP = V(0, 1, 0);
const fwd = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw));
const lookUp = (b, yaw, a) => rotWorld(b, fwd(yaw).cross(UP), a);
const turnHead = (b, a) => rotWorld(b, UP, a);
const heroRunX = (t) => 52 + 9.4 * (t - T.chase);
const HOOKT = (t) => 33.6 + t * 0.55;          // Hook = Vorgriff auf die Jagd
const mouthAt = (t, who = "H") => { const s = TALK.find((q) => q.who === who && t >= q.s - 0.02 && t <= q.e + 0.05); return s ? clamp((MOUTH[Math.floor(t * 30)] || 0) * 1.1) : 0; };
const HOOKP = V(0, 0, 0); let heroX = 0;
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
// ---------- Held ----------
const HATFLY = SHADES.clone(); HATFLY.scale.setScalar(1.3); HATFLY.visible = false; CITY.add(HATFLY);
function heroAt(t) {
  const H_ = HERO; let p = V(0, 0, 0), yaw = 0, A = "idle", ta = t, smile = 0.15, disg = false, ph = false, mouthK = 1; H_.g.visible = true; HATFLY.visible = false;
  const post = [];
  if (t < T.bed) { const tc = HOOKT(t); p.set(heroRunX(tc), 0, 0.5); yaw = Math.PI / 2; A = "run"; ta = tc; smile = 0; post.push(() => lookUp(H_.bones.Neck, yaw, -0.1)); }
  else if (t < T.leer) { const y = ROOMY + 0.1; const u = smooth(T.bed + 1.5, T.komisch + 0.1, t);
    p.set(lerp(-1.7, -1.33, u), y, lerp(14.2, 11.45, u)); yaw = Math.PI; A = u > 0 && u < 1 ? "walk" : "idle"; smile = 0.05;
    if (t < T.bed + 1.5) { A = "idle"; yaw = Math.PI - 0.4; post.push(() => { aimBone(H_.bones.RightArm, V(0.2, 1, 0.1), 0.9); aimBone(H_.bones.LeftArm, V(-0.2, 1, 0.1), 0.9); aimBone(H_.bones.RightForeArm, V(0, 1, 0), 0.8); aimBone(H_.bones.LeftForeArm, V(0, 1, 0), 0.8); }); }
    if (t > T.komisch + 0.3) post.push(() => turnHead(H_.bones.Head, Math.sin(t * 1.3) * 0.25)); }
  else if (t < T.hallo) { p.set(10 + 1.3 * (t - T.leer), 0, 0.8); yaw = Math.PI / 2; A = "walk"; post.push(() => turnHead(H_.bones.Head, Math.sin(t * 0.9) * 0.4)); }
  else if (t < T.news) { p.set(26, 0, 0.6); yaw = Math.PI / 2;
    if (t < T.wo) { A = "idle"; post.push(() => { for (const s of ["Right", "Left"]) { aimBone(H_.bones[s + "Arm"], fwd(yaw).add(V(0, -0.35, 0)).add(fwd(yaw + (s === "Right" ? -1 : 1) * Math.PI / 2).multiplyScalar(0.55)), 1); aimBone(H_.bones[s + "ForeArm"], fwd(yaw).add(V(0, 0.9, 0)).add(fwd(yaw + (s === "Right" ? 1 : -1) * Math.PI / 2).multiplyScalar(0.5)), 1); } lookUp(H_.bones.Neck, yaw, 0.12); }); }
    else { A = "headshake"; ta = (t - T.wo) * 0.9; } }
  else if (t < T.face) { p.set(40, 0, -1.5); yaw = 0.62; A = t < T.ich ? "idle" : "idle"; smile = 0; post.push(() => { lookUp(H_.bones.Neck, yaw, 0.32); lookUp(H_.bones.Head, yaw, 0.12); if (t > T.ich) { aimBone(H_.bones.RightArm, fwd(yaw).add(V(0, -0.6, 0)), 0.6); aimBone(H_.bones.RightForeArm, fwd(yaw).add(V(0.0, 1.0, 0)), 1); } }); }
  else if (t < T.tuff) { p.set(46, 0, -1.2); yaw = Math.PI / 2 + 0.3; A = "idle"; ph = t > T.face + 1.6; smile = t > T.handy ? 0.9 : 0.3;
    if (ph) post.push(() => { aimBone(H_.bones.RightArm, fwd(yaw).multiplyScalar(0.35).add(V(0, -0.9, 0)).add(fwd(yaw - Math.PI / 2).multiplyScalar(0.25)), 1); aimBone(H_.bones.RightForeArm, fwd(yaw).add(V(0, 0.55, 0)).add(fwd(yaw + Math.PI / 2).multiplyScalar(0.35)), 1); lookUp(H_.bones.Neck, yaw, -0.25); }); }
  else if (t < T.da) { p.set(46 + 1.3 * (t - T.tuff), 0, -0.6); yaw = Math.PI / 2; A = "walk"; smile = 1; }
  else if (t < T.chase) { p.set(50.6, 0, -0.4); const u = smooth(T.da + 0.2, T.da + 0.7, t); yaw = lerp(Math.PI / 2, -Math.PI / 2 + 0.2, u); A = "idle"; smile = 0; post.push(() => lookUp(H_.bones.Neck, yaw, 0.05)); }
  else if (t < T.geb) { p.set(heroRunX(t), 0, 0.5); yaw = Math.PI / 2; A = "run"; smile = 0; }
  else if (t < T.tuer + 0.15) { const u = clamp((t - T.geb) / (T.tuer + 0.15 - T.geb)); const a = V(heroRunX(T.geb), 0, 0.5), b = V(100, 0, -8), c = V(100.4, 0, -13.2);
    p = u < 0.55 ? a.lerp(b, u / 0.55) : b.lerp(c, (u - 0.55) / 0.45); yaw = u < 0.2 ? lerp(Math.PI / 2, Math.PI, u / 0.2) : Math.PI; A = "run"; smile = 0; }
  else if (t < T.plan) { p.set(100.4, 0, -13.2); const u = smooth(T.tuer + 0.15, T.tuer + 0.6, t); yaw = lerp(Math.PI, 0.15, u); A = "idle"; smile = 0;
    if (t > T.ab - 0.4 && t < T.ab + 0.5) post.push(() => { aimBone(H_.bones.RightArm, fwd(yaw).add(V(0, -0.2, 0)), 1); aimBone(H_.bones.RightForeArm, fwd(yaw).add(V(0, 0.2, 0)), 1); }); }
  else if (t < T.hey) { p.set(128 + 1.15 * (t - T.plan), 0, -8.1); yaw = Math.PI / 2; A = "walk"; disg = true; smile = 0.9; }
  else if (t < T.nein) { p.set(128 + 1.15 * (T.hey - T.plan), 0, -8.1); yaw = Math.PI / 2 - 0.25; A = "idle"; disg = true; smile = 0; }
  else if (t < T.vers) { const x0 = 128 + 1.15 * (T.hey - T.plan), u = t - T.nein; p.set(x0 + 9.5 * u, 0, -8.1 + Math.min(u, 0.6) * 6); yaw = Math.PI / 2 - 0.45; A = "run"; ta = u; disg = true; smile = 0;
    HATFLY.visible = u < 1.4; SHADES.visible = false; const hp = V(x0 + 0.3, 1.75, -8.1); HATFLY.position.set(hp.x - u * 1.5, hp.y + u * 2.2 - 3 * u * u, hp.z + u * 0.6); HATFLY.rotation.set(u * 5, u * 3, u * 4); }
  else { // Versteck
    p.set(-0.75, -200 + 0.05, -0.35); yaw = 0.45; A = t < T.frage ? "sad_pose" : "idle"; ta = t; smile = t > T.frage ? 0.35 : 0;
    if (t > T.frage) { const L = TALK[TALK.length - 1].e; yaw = 0.45; if (t > L + 0.3) post.push(() => turnHead(H_.bones.Head, -0.5 * smooth(L + 0.3, L + 0.8, t))); }
  }
  heroLook(disg, ph); if (t > T.nein && t < T.vers) SHADES.visible = false;
  H_.g.position.copy(p); H_.g.rotation.set(0, yaw, 0); H_.pose(A, ta); post.forEach((f) => f());
  H_.face(clamp(mouthAt(t) * 0.9 * mouthK), smile); heroX = p.x;
}
// ---------- Frauen + Menge ----------
const SLOT = (i) => V(92.9 + (i % 13) * 1.12, 0, -9.85 + Math.floor(i / 13) * 0.75);
function chaseWomanPos(i, tc) { const lag = 7 + i * 0.85 + hash(i, 7) * 3, lane = -5.2 + hash(i, 9) * 10.4; const x0 = 25 - (lag - 7) * 0.4;
  let x = tc < T.chase ? x0 : x0 + 11.2 * (tc - T.chase); x = Math.min(x, heroRunX(Math.min(tc, T.geb + 2)) - 2.2 - i * 0.12); return { x, z: lane }; }
function womenAt(t) {
  WOMEN.forEach((w) => (w.g.visible = false)); WPHONES.forEach((p, k) => (p.visible = k % 3 === 0));
  const chase = t < T.bed || (t >= T.da && t < T.plan);
  if (chase) { const tc = t < T.bed ? HOOKT(t) : t;
    WOMEN.forEach((w, i) => { const { x, z } = chaseWomanPos(i, tc); const s = SLOT(i); let p = V(x, 0, z), yaw = Math.PI / 2, A = "run", ta = tc * 1.0 + hash(i, 2) * 3;
      const u = smooth(s.x - 9, s.x - 0.5, x); if (u > 0) { p.lerpVectors(V(x, 0, z), s, u); yaw = lerp(Math.PI / 2, Math.PI, u); if (u >= 1) { A = "idle"; } }
      if (tc < T.chase) { A = "idle"; yaw = Math.PI / 2 + (hash(i, 4) - 0.5) * 0.8; if (i === 1) { p.set(22.2, 0, 1.15); } }
      w.g.visible = true; w.g.position.copy(p); w.g.rotation.set(0, yaw, 0); w.pose(A, ta);
      if (tc < T.chase && i === 1) { aimBone(w.bones.RightArm, V(1, 0.25, -0.05), 1); aimBone(w.bones.RightForeArm, V(1, 0.22, -0.05), 1); }
      else if (A === "idle" && u >= 1) { for (const s2 of ["Right", "Left"]) { aimBone(w.bones[s2 + "Arm"], V(s2 === "Right" ? -0.4 : 0.4, 0.55, -1), 1); aimBone(w.bones[s2 + "ForeArm"], V(0, 0.9, -0.5), 1); } }
      else if (i % 3 === 0 && tc > T.chase) { aimBone(w.bones.RightArm, fwd(yaw).multiplyScalar(0.6).add(V(0, 0.7, 0)).add(fwd(yaw - Math.PI / 2).multiplyScalar(0.3)), 1); aimBone(w.bones.RightForeArm, fwd(yaw).multiplyScalar(-0.3).add(V(0, 1, 0)), 1); } }); }
  else if (t >= T.plan && t < T.vers) { const hx = heroX;
    WOMEN.slice(0, 12).forEach((w, i) => { let p, yaw, A = "walk", ta = t + i;
      if (i === 0) { const sx = 128 + 1.15 * (T.hey - T.plan) + 1.3; if (t < T.hey) { p = V(sx + 9 - 1.2 * (t - T.plan) - 3.6 + 3.6, 0, -7.0); p.x = Math.max(sx, 148 - 1.3 * (t - T.plan) - 4); yaw = -Math.PI / 2; }
        else if (t < T.nein) { p = V(sx, 0, -7.2); yaw = -Math.PI / 2 - 0.5; A = "idle"; }
        else { const u = t - T.nein; p = V(sx + 8.5 * Math.max(0, u - 0.25), 0, -7.2 + Math.min(u, 0.6) * 5); yaw = Math.PI / 2 - 0.4; A = u > 0.25 ? "run" : "idle"; } }
      else { const dir = i % 2 ? 1 : -1, z = i % 2 ? -9.0 : 8.6; p = V(118 + i * 3.1 + dir * 1.1 * (t - T.plan), 0, z); yaw = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        if (t > T.nein + 0.3) { const u = t - T.nein - 0.3; p.x += 8.5 * u; p.z = lerp(z, -2 + (i % 5) * 1.2, Math.min(1, u)); yaw = Math.PI / 2; A = "run"; ta = t + i * 0.3; } }
      w.g.visible = true; w.g.position.copy(p); w.g.rotation.set(0, yaw, 0); w.pose(A, ta);
      if (i === 0 && t >= T.hey && t < T.nein + 0.25) { aimBone(w.bones.RightArm, fwd(yaw).add(V(0, 0.15, 0)), 0.8); aimBone(w.bones.RightForeArm, fwd(yaw).add(V(0, 0.2, 0)), 0.8); } });
    WPHONES.forEach((p) => (p.visible = false)); }
  // Sprite-Menge
  const crowdOn = t < T.bed || (t >= T.da && t < T.plan) || (t >= T.nein && t < T.vers);
  CROWD.forEach((s, i) => { s.visible = crowdOn; if (!crowdOn) return; const d = s.userData; let x, z = d.lane, run = true, heading = Math.PI / 2;
    if (t >= T.nein) { const u = t - T.nein; x = 112 - d.lag * 0.5 + 9 * u * d.sp; z = -2 + (d.lane * 0.6); }
    else { const tc = t < T.bed ? HOOKT(t) : t; const x0 = 22 - d.lag * 0.6; x = tc < T.chase ? x0 : x0 + 13.5 * d.sp * (tc - T.chase); if (tc < T.chase) run = false;
      const lim = 90 - (d.lag - 14) * 0.08 + (d.lane + 6) * 0.2; if (x > lim) { x = lim - (d.lag % 7); run = false; } }
    s.position.set(x, 0.0, z); spriteFrame(s, run ? (t * 14 + d.ph) : 0, heading); });
}
// ---------- Shots ----------
const S = []; const shot = (s, e, f, sunP = null) => S.push({ s, e, f, sunP });
const HP = () => headPos(HERO);
// HOOK (Vorgriff): Jagd – drei Einstellungen
shot(0, 1.7, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x + 5.2, 1.15, 1.6), V(h.x + 4.4, 1.25, 1.2)], [V(h.x - 2, 1.4, 0.3)], ease.lin, 46, 42); hand(t, 0.05); });
shot(1.7, 3.2, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x - 46, 13, -2.5), V(h.x - 36, 10, -1.5)], [V(h.x - 4, 1, 0), V(h.x, 1, 0)], ease.out, 50, 46); });
shot(3.2, T.bed, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x + 1.5, h.y + 0.05, 1.3), V(h.x + 1.25, h.y, 1.1)], [h.clone().add(V(0, -0.05, -0.1))], ease.sine, 40, 36); hand(t, 0.025); });
// Zimmer: Wecker → Aufstehen → Blick aus dem Fenster
const RY = ROOMY;
shot(T.bed, T.bed + 1.4, (lt, t, d) => camSpline(lt, d, [V(-0.62, RY + 0.9, 15.0), V(-0.7, RY + 0.85, 15.15)], [V(-0.9, RY + 0.73, 15.55)], ease.sine, 32, 26));
shot(T.bed + 1.4, T.komisch + 0.2, (lt, t, d) => camSpline(lt, d, [V(2.9, RY + 2.1, 11.6), V(2.6, RY + 1.9, 11.9)], [V(-1.6, RY + 1.1, 13.4), V(-1.4, RY + 1.3, 12.2)], ease.sine, 54, 50));
shot(T.komisch + 0.2, T.leer, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(0.55, 0.22, 1.35)), h.clone().add(V(0.42, 0.15, 1.05))], [V(-1.6, 12.0, 0), V(-2.5, 10, -12)], ease.sine, 52, 46); });
// Leere Stadt
const EL = T.leer + 2.2;
shot(T.leer, EL, (lt, t, d) => camSpline(lt, d, [V(-40, 34, 3), V(-12, 18, 0.5)], [V(30, 2, 0), V(40, 0, 0)], ease.out, 56, 52), [10, 0, 50]);
shot(EL, T.hallo, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x + 4.2, 0.6, 1.9), V(h.x + 3.6, 0.7, 1.6)], [h.clone().add(V(0, -0.4, 0))], ease.lin, 50, 48); });
// „Hallo?!“ – symmetrische Totale, dann nah
shot(T.hallo, T.wo, (lt, t, d) => camSpline(lt, d, [V(4, 7.5, 0.6), V(8, 5.5, 0.6)], [V(40, 2, 0.6)], ease.out, 52, 50), [26, 0, 30]);
shot(T.wo, T.news, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(1.2, 0.05, -0.7)), h.clone().add(V(0.95, 0.02, -0.5))], [h.clone()], ease.sine, 40, 38); });
// Eilmeldung auf den Riesenbildschirmen
const N2 = T.news + 1.6;
shot(T.news, N2, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x - 2.4, 0.9, h.z - 3.2), V(h.x - 2.0, 1.0, h.z - 2.6)], [V(46, 10, 10), V(47, 12.5, 10)], ease.out, 58, 54); }, [44, 2, 30]);
shot(N2, T.ich, (lt, t, d) => camSpline(lt, d, [V(58, 2.2, -2.5), V(64, 3.2, -3)], [V(140, 14, 2), V(150, 16, 0)], ease.sine, 46, 42), [70, 0, 60]);
shot(T.ich, T.face, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(0.85, -0.05, 1.15)), h.clone().add(V(0.55, -0.05, 0.75))], [h.clone().add(V(0, 0.02, 0))], ease.out, 40, 34); });
// Gesicht überall: Plakatwand, dann Handy
const F2 = T.face + 1.6;
shot(T.face, F2, (lt, t, d) => camSpline(lt, d, [V(39, 1.9, 7.4), V(52, 2.1, 7.6)], [V(43, 2.3, 10.4), V(56, 2.4, 10.4)], ease.lin, 44, 44), [48, 8, 20]);
shot(F2, T.handy + 0.6, (lt, t, d) => { const h = HP(), f = fwd(HERO.g.rotation.y); camSpline(lt, d, [h.clone().addScaledVector(f, 1.0).add(V(0, -0.35, 0)), h.clone().addScaledVector(f, 0.8).add(V(0, -0.3, 0))], [h.clone().add(V(0, -0.05, 0))], ease.sine, 42, 38); });
shot(T.handy + 0.6, T.tuff, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(1.4, -0.1, -0.25)), h.clone().add(V(1.0, -0.08, -0.15))], [h.clone().add(V(0, -0.05, 0))], ease.sine, 40, 36); });
// „lowkey tuff“: Held schlendert, Froschperspektive
shot(T.tuff, T.da, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x + 3.6, 0.35, -1.6), V(h.x + 3.0, 0.4, -1.4)], [h.clone().add(V(0, -0.25, 0))], ease.lin, 46, 44); }, [50, 0, 24]);
// „DA IST ER!“: über die Schulter der Frau
shot(T.da, T.chase, (lt, t, d) => camSpline(lt, d, [V(19.5, 1.9, 1.55), V(19.9, 1.85, 1.5)], [V(52, 1.1, -0.4)], ease.out, 40, 32), [36, 0, 30]);
// Jagd
const C2 = T.selfies - 0.2, C3 = T.heli - 0.3;
shot(T.chase, C2, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x + 5.5, 1.3, 1.8), V(h.x + 4.6, 1.2, 1.4)], [V(h.x - 3, 1.3, 0.3)], ease.lin, 50, 46); hand(t, 0.05); });
shot(C2, C3, (lt, t, d) => { const w = WOMEN[0].g.position; camSpline(lt, d, [V(w.x + 3.8, 1.6, w.z + 2.6), V(w.x + 3.3, 1.5, w.z + 2.2)], [V(w.x - 4, 1.3, w.z - 1)], ease.lin, 50, 48); hand(t, 0.06); });
shot(C3, T.geb, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x + 7, 0.5, -3.2), V(h.x + 5.5, 0.6, -2.8)], [V(h.x - 6, 13, 3), V(h.x - 3, 9, 2)], ease.sine, 60, 56); hand(t, 0.05); });
// Hotel-Lobby: rein, Tür zu, abschließen, Frauen an der Scheibe
shot(T.geb, T.tuer + 0.1, (lt, t, d) => camSpline(lt, d, [V(100.9, 1.6, -17.8), V(100.8, 1.55, -17.2)], [V(100, 1.3, -10.6)], ease.sine, 54, 52), [100, -8, 22]);
shot(T.tuer + 0.1, T.ab + 0.55, (lt, t, d) => camSpline(lt, d, [V(101.1, 1.45, -12.0), V(100.9, 1.42, -11.8)], [V(100.0, 1.35, -10.6)], ease.sine, 44, 40), [100, -8, 22]);
shot(T.ab + 0.55, T.plan, (lt, t, d) => { camSpline(lt, d, [V(100.3, 1.6, -16.6), V(100.3, 1.55, -15.9)], [V(100.2, 1.5, -10)], ease.sine, 56, 52); if (lt < 0.4) shakeCam(t, 0.02); }, [100, -8, 22]);
// Verkleidung
const PK = T.keiner;
shot(T.plan, PK, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(2.6, -0.2, 0.9)), h.clone().add(V(2.1, -0.15, 0.7))], [h.clone().add(V(0, -0.15, 0))], ease.lin, 44, 42); }, [132, -6, 24]);
shot(PK, T.hey, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x, 1.5, h.z + 5.5), V(h.x + 0.3, 1.45, h.z + 5.0)], [h.clone().add(V(0, -0.5, 0))], ease.lin, 46, 44); }, [134, -6, 24]);
// „Hey … bist du nicht …?!“
const HY = T.hey + 1.0;
shot(T.hey, HY, (lt, t, d) => { const w = headPos(WOMEN[0]); camSpline(lt, d, [w.clone().add(V(-0.9, 0.0, -0.75)), w.clone().add(V(-0.75, 0.0, -0.6))], [w.clone()], ease.sine, 38, 36); }, [136, -6, 20]);
shot(HY, T.nein, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(0.95, 0.02, 0.85)), h.clone().add(V(0.75, 0.0, 0.62))], [h.clone()], ease.out, 38, 34); }, [136, -6, 20]);
// „NEIN!“ – Flucht, Hut fliegt
shot(T.nein, T.vers, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x + 6, 2.4, h.z + 6.5), V(h.x + 4.5, 2.0, h.z + 5)], [V(h.x - 3, 1.0, h.z)], ease.out, 54, 50); if (lt < 0.3) shakeCam(t, 0.04); }, [140, -4, 26]);
// Versteck
const VY = -200; const V2 = T.vers + 2.4;
shot(T.vers, V2, (lt, t, d) => camSpline(lt, d, [V(1.2, VY + 1.9, 1.25), V(0.9, VY + 1.7, 1.0)], [V(-0.6, VY + 1.0, -0.4)], ease.sine, 54, 46), [0, 0, 8]);
shot(V2, T.frage, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(1.7, VY + 1.3, 1.0), V(1.3, VY + 1.5, 1.2)], [V(0.9, VY + 1.0, -1.4), h.clone()], ease.io, 46, 40); }, [0, 0, 8]);
const QW = T.frage + 4.6;
shot(T.frage, QW, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(fwd(0.45).multiplyScalar(1.05)).add(V(0, -0.02, 0)), h.clone().add(fwd(0.45).multiplyScalar(0.8))], [h.clone().add(V(0, -0.03, 0))], ease.sine, 38, 34); hand(t, 0.004); }, [0, 0, 8]);
shot(QW, DURATION + 1, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(fwd(0.45).multiplyScalar(1.4)).add(V(0.2, 0.1, 0)), h.clone().add(fwd(0.45).multiplyScalar(1.7)).add(V(0.35, 0.2, 0))], [h.clone().add(V(0, -0.2, 0))], ease.sine, 44, 48); hand(t, 0.004); }, [0, 0, 8]);
// ---------- Rendern ----------
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.06; g.warm.value = 0.06; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.35; g.grain.value = 0.01;
  const inHide = t >= T.vers; const inRoom = t >= T.bed && t < T.leer;
  // Welt-Zustand
  const morning = t >= T.bed && t < T.news; updateLights(t, t >= T.bed && t < T.da); updatePapers(t, t >= T.leer && t < T.news);
  screensOn(t, t < T.bed ? -10 : T.news + 0.15); POSTERS.forEach((p) => (p.visible = t < T.bed || t >= T.face)); BUSAD.visible = t < T.bed || t >= T.face;
  drawClock(Math.sin(t * 9) > -0.2);
  const heliOn = t < T.bed || (t >= T.chase && t < T.plan) || (t >= T.nein && t < T.vers); HELI.visible = heliOn;
  heroAt(t); womenAt(t); WOMEN[0].face(clamp(mouthAt(t, "W") * 0.9), 0.1);
  if (heliOn) { const tc = t < T.bed ? HOOKT(t) : t; const hx = t >= T.nein ? heroX : Math.min(heroRunX(Math.min(tc, T.geb)), 100); heliAt(t, V(hx - 7 + Math.sin(t * 0.4) * 2, 21, 5), Math.PI / 2 - 0.2); }
  // Tür + Schloss
  const dc = t >= T.tuer && t < T.vers ? smooth(T.tuer, T.tuer + 0.35, t) : t >= T.geb && t < T.tuer ? 0 : 1; const open = (t >= T.geb - 0.4 && t < T.tuer) ? 1 : 1 - dc;
  DOORL.position.x = 99.2 - open * 1.5; DOORR.position.x = 100.8 + open * 1.5; LOCK.position.set(100.0, 1.35 + (t > T.ab ? 0 : 0.35), -10.55); LOCK.rotation.z = t > T.ab ? 0 : Math.PI / 2;
  // Versteck: Glühbirne pendelt, am Ende rüttelt die Tür
  BULB.rotation.z = Math.sin(t * 1.6) * 0.12; BULB.rotation.x = Math.cos(t * 1.3) * 0.06; const L = TALK[TALK.length - 1].e;
  HIDE.userData.door.rotation.y = t > L + 0.2 ? Math.sin(t * 38) * 0.012 : 0; HIDE.userData.gap.material.color.setScalar(t > L + 0.5 ? (Math.sin(t * 7) > 0 ? 0.35 : 1.4) : 1.4);
  ROOM.visible = inRoom || t < T.bed; // Zimmer nur im Hausinneren nötig
  if (s.sunP) sunAt(s.sunP[0], s.sunP[1], s.sunP[2]); else { const h = HP(); sunAt(h.x, h.z, 18); }
  CITY.updateMatrixWorld(true);
  s.f(lt, t, d);
  // Licht/Farbe je Szene
  if (inRoom) { g.warm.value = 0.1; } if (inHide) { g.sat.value = 0.92; g.warm.value = 0.18; g.vig.value = 0.6; }
  if (t > T.news && t < T.news + 0.4) { g.flash.value = 0.35 * (1 - (t - T.news) / 0.4); g.flashCol.value.set("#bfe0ff"); g.rgb.value = 0.5 * (1 - (t - T.news) / 0.4); }
  if (t > T.da && t < T.da + 0.25) { g.rgb.value = 0.6; }
  if (t > T.nein && t < T.nein + 0.3) { g.rgb.value = 0.7 * (1 - (t - T.nein) / 0.3); g.tear.value = 0.4 * (1 - (t - T.nein) / 0.3); }
  if (t > T.bed - 0.05 && t < T.bed + 0.25) { g.flash.value = 0.6 * (1 - (t - T.bed + 0.05) / 0.3); g.flashCol.value.set("#ffffff"); }
  CITY.fog.near = inHide || inRoom ? 400 : 70; CITY.fog.far = inHide || inRoom ? 900 : 420;
  camera.near = 0.03; camera.far = 1500; camera.updateProjectionMatrix();
  rpass.scene = CITY; camera.updateMatrixWorld(true);
  composer.render();
}
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(CITY, camera); ready = true; renderAt(pending); })();
