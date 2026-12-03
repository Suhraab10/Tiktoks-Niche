// „Was wäre, wenn …“ – Video 06 „Sie sehen dich“ (Three.js), reine Funktion der Timeline-Zeit t.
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
const FONT = "Lilita One";
{ const ff = new FontFace("Lilita One", "url(assets/fonts/LilitaOne.ttf)"); document.fonts.add(ff); await ff.load(); }

// ---------- Renderer ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35;
const camera = new THREE.PerspectiveCamera(50, W / H, 0.05, 2000);
// Himmel: Tag ↔ Sturm, mit Blitz-Aufhellung und Wolkenrauschen
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: V(0.3, 0.12, -1).normalize() }, sunCol: { value: new THREE.Color("#ffd2a0") }, storm: { value: 0 }, flash: { value: 0 }, time: { value: 0 } };
scene.add(new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: "varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 sunCol; uniform float storm; uniform float flash; uniform float time; varying vec3 p;
    float h(vec2 q){ return fract(sin(dot(q, vec2(127.1,311.7)))*43758.5453); }
    float n(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    void main(){ float hh=clamp(p.y*1.5,0.,1.); vec3 c=mix(hor,top,pow(hh,0.6)); float s=max(dot(p,sunDir),0.); c+=sunCol*(pow(s,600.)*3.+pow(s,12.)*0.35)*(1.-storm);
      vec2 q=p.xz/(p.y+0.15)*2.2+vec2(time*0.25,time*0.08); float cl=n(q)*0.55+n(q*2.3)*0.3+n(q*5.1)*0.15; cl=smoothstep(0.35,0.85,cl)*smoothstep(-0.05,0.25,p.y);
      c=mix(c, mix(vec3(0.03,0.035,0.05), vec3(0.55,0.6,0.75)*flash*1.6+vec3(0.06,0.07,0.1), cl), storm*0.95);
      c+= vec3(0.55,0.6,0.85)*flash*storm*(0.5+cl*0.8); gl_FragColor=vec4(c,1.); }` })));
scene.fog = new THREE.FogExp2("#b8c6d6", 0.0011);
const hemi = new THREE.HemisphereLight("#cfe0ff", "#5a5048", 0.6); scene.add(hemi);
const sun = new THREE.DirectionalLight("#ffd9b0", 3.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, { near: 1, far: 400 }); scene.add(sun, sun.target);
function sunFocus(x, y, z, r = 30, dir = V(60, 70, -110)) { sun.target.position.set(x, y, z); sun.position.set(x + dir.x, y + dir.y, z + dir.z); const c = sun.shadow.camera; c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.updateProjectionMatrix(); }
// Gruseliges Licht von unten vor der Kamera (wie eine Taschenlampe unterm Kinn)
const creep = new THREE.PointLight("#9fb4ff", 0, 40, 1.6); scene.add(creep);
const warmFill = new THREE.PointLight("#ffd29a", 0, 60, 1.4); scene.add(warmFill);
const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.35, 0.6, 0.85); composer.addPass(bloom);
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, vig: { value: 0.42 }, dark: { value: 0 }, grain: { value: 0.012 }, time: { value: 0 }, stat: { value: 0 }, rgb: { value: 0 }, tear: { value: 0 }, flash: { value: 0 }, sat: { value: 1 }, cold: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vig, dark, grain, time, stat, rgb, tear, flash, sat, cold; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time*37.1) * 43758.5453); }
    float hl(float y){ return fract(sin(floor(y)*91.7 + floor(time*24.)*13.1)*43758.5); }
    void main(){ vec2 uv=vUv; float band=hl(uv.y*28.); uv.x += tear*(band>0.72 ? (band-0.72)*1.6-0.2 : 0.)*0.5;
      vec3 c; c.r=texture2D(tDiffuse,uv+vec2(rgb*0.012,0.)).r; c.g=texture2D(tDiffuse,uv).g; c.b=texture2D(tDiffuse,uv-vec2(rgb*0.012,0.)).b;
      float l=dot(c,vec3(0.299,0.587,0.114)); c=mix(vec3(l),c,sat); c=mix(c, c*vec3(0.78,0.9,1.15), cold);
      vec2 d=vUv-.5; d.x*=.62; c*=mix(1.,smoothstep(.8,.2,length(d)),vig);
      float sn=h(floor(vUv*vec2(270.,480.))); float roll=step(0.5, fract(vUv.y*3.-time*1.7))*0.08; c=mix(c, vec3(sn*0.9+roll), stat);
      c += (h(vUv*1000.)-.5)*grain; c*=1.-dark; c+=vec3(0.85,0.9,1.)*flash; gl_FragColor=vec4(c,1.); }` });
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
shopSign("POST", "#f2c400", "#1f2a44", 14.92, 5.2, -60, -Math.PI / 2);
shopSign("BÄCKEREI", "#3b2a20", "#f5e6cc", 14.92, 5.2, -8, -Math.PI / 2);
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

// ======================================================================
// Video 06 „Sie sehen dich“ – Wetter, Klötzchen-Figuren, Tafel, Riesen-Handy, Shots
// ======================================================================

// ---------- Wetter / Strom ----------
const DAY = { top: "#4f86d4", hor: "#f0c8a4", fog: "#b8c6d6", fd: 0.0011, hs: "#cfe0ff", hg: "#5a5048", hi: 0.6, sc: "#ffd9b0", si: 3.2, exp: 1.0 };
const STORM = { top: "#05070d", hor: "#121826", fog: "#0c111c", fd: 0.0065, hs: "#4a5a86", hg: "#0c0e14", hi: 0.42, sc: "#5a6a9a", si: 0.18, exp: 1.08 };
const cA = new THREE.Color(), cB = new THREE.Color();
const mixC = (a, b, u, out) => out.set(cA.set(a).lerp(cB.set(b), u));
// Blitze (Zeitpunkte relativ zur Timeline)
const STRIKES = [T.dunkel + 0.05, T.drehen + 1.1, T.krause2 + 0.05, T.bett + 0.1, T.zweimal + 0.05, T.guckst + 0.15, T.neun + 0.4, T.dreissig + 0.2, T.guckst2 + 0.1, T.immer + 0.25, T.los + 0.6];
function flashAt(t) { let f = 0; for (const s of STRIKES) { const u = t - s; if (u < 0 || u > 0.9) continue; f = Math.max(f, Math.exp(-u * 7) + (u > 0.12 ? Math.exp(-(u - 0.12) * 12) * 0.7 : 0)); } return Math.min(1, f); }
const W8 = { storm: 0, power: 1, flash: 0 };
function setWeather(storm, power, flash) {
  W8.storm = storm; W8.power = power; W8.flash = flash;
  mixC(DAY.top, STORM.top, storm, skyU.top.value); mixC(DAY.hor, STORM.hor, storm, skyU.hor.value); skyU.storm.value = storm; skyU.flash.value = flash;
  mixC(DAY.fog, STORM.fog, storm, scene.fog.color); scene.fog.density = lerp(DAY.fd, STORM.fd, storm);
  mixC(DAY.hs, STORM.hs, storm, hemi.color); mixC(DAY.hg, STORM.hg, storm, hemi.groundColor); hemi.intensity = lerp(DAY.hi, STORM.hi, storm) + flash * 2.6 * storm;
  mixC(DAY.sc, STORM.sc, storm, sun.color); sun.intensity = lerp(DAY.si, STORM.si, storm) + flash * 3 * storm; renderer.toneMappingExposure = lerp(DAY.exp, STORM.exp, storm);
  scene.environmentIntensity = lerp(0.35, 0.06, storm);
  const night = storm; winMat.emissiveIntensity = power * night * 0.9; streetLights.forEach((l, i) => (l.material.emissiveIntensity = power * night * 3.2));
  warmFill.intensity = power * night * 30; rain.visible = storm > 0.3; bolt.visible = flash > 0.55 && storm > 0.5;
}

// ---------- Regen ----------
const RAIN_N = 2600;
const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.025, 1.1, 0.025), new THREE.MeshBasicMaterial({ color: "#9fb2d6", transparent: true, opacity: 0.32, fog: false, depthWrite: false }), RAIN_N); rain.frustumCulled = false; scene.add(rain);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.12)), _s = V(1, 1, 1), _p = V(0, 0, 0);
function updateRain(t) { const c = camera.position; for (let i = 0; i < RAIN_N; i++) { const r = mulberry32(777 + i); const x = c.x + (r() - 0.5) * 50, z = c.z + (r() - 0.5) * 50, y = c.y + 16 - (((r() * 32) + t * 26) % 32); _p.set(x, y, z); _m.compose(_p, _q, _s); rain.setMatrixAt(i, _m); } rain.instanceMatrix.needsUpdate = true; }
// Blitz-Zacken am Himmel
const bolt = (() => { const pts = []; const r = mulberry32(42); let x = 0, y = 120; while (y > 20) { pts.push(V(x, y, 0)); x += (r() - 0.5) * 14; y -= 6 + r() * 8; } pts.push(V(x, 18, 0)); const g = new THREE.BufferGeometry().setFromPoints(pts); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: "#e8f0ff", fog: false })); l.visible = false; scene.add(l); return l; })();
function placeBolt(t) { const k = STRIKES.findIndex((s) => t >= s && t < s + 0.9); const f = camera.getWorldDirection(V(0, 0, 0)); const side = V(-f.z, 0, f.x).normalize(); const r = mulberry32(900 + k); bolt.position.copy(camera.position).add(f.clone().setY(0).normalize().multiplyScalar(160)).add(side.multiplyScalar((r() - 0.5) * 120)); bolt.position.y = 0; bolt.lookAt(camera.position.x, 0, camera.position.z); bolt.scale.setScalar(1); }

// ---------- Klötzchen-Figuren (Roblox-artig) ----------
const blocks = [];
const eyeW = new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#e8f0ff", emissiveIntensity: 0, roughness: 0.3 });
const pupM = new THREE.MeshStandardMaterial({ color: "#0b0b0e", roughness: 0.2 });
const mouthM = new THREE.MeshStandardMaterial({ color: "#2a0c10", roughness: 0.6 });
const toothM = M("#f4f1ea", { roughness: 0.4 });
const RB = (w, h, d, m, r = 0.06) => box(w, h, d, m, r);
function makeBlock(o) {
  const sc = o.scale || 1.6, root = new THREE.Group(); root.scale.setScalar(sc); scene.add(root);
  const skin = M(o.skin || "#f2c9a0", { roughness: 0.6 }), top = M(o.top || "#3a6ea5", { roughness: 0.75 }), pants = M(o.pants || "#2c3446", { roughness: 0.85 }), shoeM = M(o.shoe || "#1c1c20");
  const legs = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.26, 1.0, 0); const l = RB(0.47, 0.84, 0.5, pants, 0.05); l.position.y = -0.42 + 0.08; g.add(l); const sh = RB(0.5, 0.2, 0.6, shoeM, 0.05); sh.position.set(0, -0.92, 0.04); g.add(sh); root.add(g); return g; });
  const torso = RB(1.04, 1.1, 0.56, top, 0.08); torso.position.y = 1.56; root.add(torso);
  if (o.coatLen) { const c = RB(1.1, o.coatLen, 0.62, top, 0.08); c.position.y = 1.1 - o.coatLen / 2 + 0.6; root.add(c); }
  if (o.bag) { const b = RB(0.5, 0.55, 0.25, M(o.bag), 0.05); b.position.set(0.62, 1.25, 0.1); root.add(b); const st = RB(0.08, 1.0, 0.6, M(o.bag), 0.02); st.position.set(0.1, 1.78, 0); st.rotation.z = 0.75; root.add(st); }
  if (o.apron) { const a = RB(0.86, 1.2, 0.04, M("#ffffff"), 0.02); a.position.set(0, 1.42, 0.3); root.add(a); }
  const arms = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.77, 2.02, 0); const a = RB(0.44, 0.98, 0.46, o.sleeve === false ? skin : top, 0.05); a.position.y = -0.42; g.add(a); const hd = RB(0.4, 0.22, 0.42, skin, 0.05); hd.position.y = -0.98; g.add(hd); root.add(g); return g; });
  const neck = new THREE.Group(); neck.position.y = 2.12; neck.rotation.order = "YXZ"; root.add(neck);
  const head = RB(0.86, 0.86, 0.86, skin, 0.1); head.position.y = 0.44; neck.add(head);
  const face = new THREE.Group(); face.position.set(0, 0.44, 0.43); neck.add(face);
  const eyes = [-1, 1].map((s) => { const e = RB(0.2, 0.24, 0.04, eyeW, 0.02); e.position.set(s * 0.18, 0.06, 0.01); face.add(e); const p = RB(0.1, 0.13, 0.03, pupM, 0.015); p.position.set(s * 0.18, 0.05, 0.035); face.add(p); return { e, p, s }; });
  const brows = [-1, 1].map((s) => { const b = RB(0.24, 0.06, 0.04, M(o.brow || o.hair || "#3a2a1a"), 0.01); b.position.set(s * 0.18, 0.24, 0.02); face.add(b); return b; });
  const mouth = RB(0.3, 0.06, 0.03, mouthM, 0.01); mouth.position.set(0, -0.2, 0.012); face.add(mouth);
  const teeth = RB(0.26, 0.04, 0.02, toothM, 0.005); teeth.position.set(0, -0.18, 0.03); face.add(teeth);
  const corners = [-1, 1].map((s) => { const c = RB(0.07, 0.06, 0.03, mouthM, 0.01); c.position.set(s * 0.17, -0.17, 0.012); face.add(c); return c; });
  const hairM = M(o.hair || "#3a2a1a", { roughness: 0.85 });
  const add = (w, h, d, m, x, y, z, r = 0.04) => { const b = RB(w, h, d, m, r); b.position.set(x, y, z); neck.add(b); return b; };
  const hs = o.hairStyle || "short";
  if (hs === "short") { add(0.92, 0.22, 0.92, hairM, 0, 0.92, -0.01); add(0.92, 0.5, 0.2, hairM, 0, 0.66, -0.37); }
  if (hs === "pigtails") { add(0.92, 0.22, 0.92, hairM, 0, 0.92, -0.01); add(0.92, 0.6, 0.2, hairM, 0, 0.62, -0.37); for (const s of [-1, 1]) add(0.22, 0.5, 0.22, hairM, s * 0.55, 0.5, -0.1); }
  if (hs === "bald") { for (const s of [-1, 1]) add(0.08, 0.3, 0.6, hairM, s * 0.45, 0.5, -0.12); add(0.9, 0.3, 0.1, hairM, 0, 0.5, -0.44); }
  if (hs === "bun") { add(0.92, 0.2, 0.92, hairM, 0, 0.92, -0.01); add(0.42, 0.32, 0.42, hairM, 0, 1.12, -0.12); }
  if (o.hat === "toque") { add(0.94, 0.14, 0.94, M("#ffffff"), 0, 0.92, 0); const tq = cyl(0.42, 0.36, 0.7, M("#ffffff"), 16); tq.position.set(0, 1.32, 0); neck.add(tq); }
  if (o.hat === "cap") { add(0.94, 0.24, 0.94, M(o.hatCol || "#f2c400"), 0, 0.96, 0); add(0.7, 0.06, 0.4, M(o.hatCol || "#f2c400"), 0, 0.87, 0.55); }
  if (o.hat === "hood") { add(1.0, 0.18, 1.0, top, 0, 0.94, 0); for (const s of [-1, 1]) add(0.1, 0.84, 0.95, top, s * 0.49, 0.48, -0.02); add(1.0, 0.86, 0.1, top, 0, 0.5, -0.48); }
  if (o.glasses) { const gm = M("#141414", { roughness: 0.3 }); for (const s of [-1, 1]) { add(0.3, 0.035, 0.03, gm, s * 0.18, 0.66, 0.46, 0.005); add(0.3, 0.035, 0.03, gm, s * 0.18, 0.34, 0.46, 0.005); add(0.035, 0.32, 0.03, gm, s * 0.33, 0.5, 0.46, 0.005); add(0.035, 0.32, 0.03, gm, s * 0.03, 0.5, 0.46, 0.005); } }
  if (o.mustache) add(0.42, 0.09, 0.05, M(o.hair || "#3a2a1a"), 0, 0.3, 0.45, 0.02);
  if (o.cheeks) for (const s of [-1, 1]) add(0.13, 0.07, 0.02, M("#f08a8a"), s * 0.28, 0.32, 0.435, 0.01);
  const c = { o, root, legs, arms, neck, head, eyes, brows, mouth, teeth, corners, vis: false, stare: 0, overturn: 2.9, expr: "neutral", talk: 0, eyeSq: 0 };
  root.visible = false; blocks.push(c); return c;
}
function place(c, x, z, ry, y = 0.15) { c.vis = true; c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.set(0, ry, 0); }
function walkPose(c, ph, amt = 1) { const a = Math.sin(ph) * 0.65 * amt; c.legs[0].rotation.x = a; c.legs[1].rotation.x = -a; c.arms[0].rotation.x = -a * 0.8; c.arms[1].rotation.x = a * 0.8; c.root.position.y += Math.abs(Math.cos(ph)) * 0.06 * amt; }
function resetPose(c) { c.legs.forEach((l) => l.rotation.set(0, 0, 0)); c.arms.forEach((a, i) => a.rotation.set(0, 0, i ? -0.06 : 0.06)); c.neck.rotation.set(0, 0, 0); c.stare = 0; c.expr = "neutral"; c.talk = 0; c.lean = 0; }
// Ausdruck + Mund
function faceUpdate(c, t) {
  const blink = ((t * 0.9 + c.o.seed * 0.37) % 4) < 0.12 && c.stare < 0.5 ? 0.15 : 1; // Starrer blinzeln nicht
  const wide = c.stare > 0.5 ? 1.22 : 1; c.eyes.forEach(({ e, p }) => { e.scale.set(1, wide * blink, 1); p.scale.set(c.stare > 0.5 ? 0.78 : 1, (c.stare > 0.5 ? 0.82 : 1) * blink, 1); });
  const ex = c.expr; const ta = c.talk;
  c.brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = ex === "grin" ? 0.2 : ex === "smile" ? 0.27 : c.stare > 0.5 ? 0.21 : 0.24; b.rotation.z = ex === "grin" ? s * 0.28 : c.stare > 0.5 ? s * 0.12 : 0; });
  const grin = ex === "grin", smile = ex === "smile";
  c.mouth.scale.set(grin ? 1.75 : smile ? 1.2 : 1, 1 + ta * 3.2 + (smile ? 0.4 : 0), 1); c.mouth.position.y = -0.2 - ta * 0.05;
  c.teeth.visible = grin || smile || ta > 0.25; c.teeth.scale.set(grin ? 1.75 : 1.1, 1, 1); c.teeth.position.y = -0.2 + 0.02 + (grin ? 0 : ta * 0.04);
  c.corners.forEach((k, i) => { const s = i ? 1 : -1; k.visible = grin || smile; k.position.set(s * (grin ? 0.29 : 0.2), grin ? -0.15 : -0.17, 0.012); k.rotation.z = s * 0.5; });
}
// Kopf (und Pupillen) zur Kamera drehen – über 90° hinaus = gruselig
const _v = V(0, 0, 0);
function stareUpdate(c) {
  if (c.stare <= 0) { c.eyes.forEach(({ p, s }) => p.position.set(s * 0.18, 0.05, 0.035)); return; }
  c.root.updateMatrixWorld(true); _v.copy(camera.position); c.root.worldToLocal(_v); _v.y -= 2.56;
  let yaw = Math.atan2(_v.x, _v.z); const lim = c.overturn; yaw = clamp(yaw, -lim, lim); const pitch = clamp(-Math.atan2(_v.y, Math.hypot(_v.x, _v.z)), -1.5, 0.9);
  c.neck.rotation.y = lerp(c.neck.rotation.y, yaw, c.stare); c.neck.rotation.x = lerp(c.neck.rotation.x, pitch, c.stare);
  c.neck.updateMatrixWorld(true); _v.copy(camera.position); c.neck.worldToLocal(_v); _v.y -= 0.44;
  const gx = clamp(_v.x / Math.max(0.3, _v.z), -1, 1) * 0.045, gy = clamp(_v.y / Math.max(0.3, _v.z), -1, 1) * 0.05;
  c.eyes.forEach(({ p, s }) => p.position.set(s * 0.18 + gx * c.stare, 0.05 + gy * c.stare, 0.035));
}
const LENA = makeBlock({ seed: 1, scale: 1.2, skin: "#f6d2b0", hair: "#6a3e1e", hairStyle: "pigtails", top: "#f5c518", pants: "#2c4a7a", hat: "hood", coatLen: 0.5, cheeks: true, shoe: "#d23a3a" });
const KRAUSE = makeBlock({ seed: 2, skin: "#efc2a0", hair: "#9a9a9a", hairStyle: "bald", top: "#7a6f62", pants: "#3a3a40", glasses: true, mustache: false });
const BAECKER = makeBlock({ seed: 3, skin: "#e8b896", hair: "#3a2214", hairStyle: "short", top: "#f4f2ec", pants: "#d8d4cc", hat: "toque", apron: true, mustache: true, sleeve: true });
const OMA = makeBlock({ seed: 4, scale: 1.45, skin: "#f0c8aa", hair: "#d8d8dc", hairStyle: "bun", top: "#7a4a8a", pants: "#5a3a6a", glasses: true, coatLen: 0.7, cheeks: true });
const POST = makeBlock({ seed: 5, skin: "#c99772", hair: "#1a1410", hairStyle: "short", top: "#f2c400", pants: "#1f2a44", hat: "cap", hatCol: "#1f2a44", bag: "#3a2a1e" });
const PAPA = makeBlock({ seed: 6, skin: "#f2c9a0", hair: "#6a3e1e", hairStyle: "short", top: "#3a6ea5", pants: "#3a3228", mustache: false });
const NAMED = [LENA, KRAUSE, BAECKER, OMA, POST, PAPA];
const TOPS = ["#c0392b", "#2e86c1", "#27ae60", "#8e44ad", "#e67e22", "#16a085", "#d35400", "#f1c40f", "#7f8c8d", "#e84393", "#00a8cc", "#6ab04c", "#30336b", "#eb4d4b"];
const SKINS = ["#f6d2b0", "#efc2a0", "#e0ac84", "#c99772", "#a8744e", "#7a5238"], HAIRS = ["#1a1410", "#3a2214", "#6a3e1e", "#b8892e", "#d8d8dc", "#8a2a14"];
const crowd = []; for (let i = 0; i < 56; i++) { const r = mulberry32(400 + i); crowd.push(makeBlock({ seed: 10 + i, scale: r() < 0.2 ? 1.2 : 1.5 + r() * 0.2, skin: SKINS[Math.floor(r() * 6)], hair: HAIRS[Math.floor(r() * 6)], hairStyle: ["short", "short", "pigtails", "bun", "bald"][Math.floor(r() * 5)], top: TOPS[Math.floor(r() * TOPS.length)], pants: ["#2c3446", "#3a3228", "#1e1e22", "#4a5a6a"][Math.floor(r() * 4)], glasses: r() < 0.2, hat: r() < 0.12 ? "cap" : null, hatCol: TOPS[Math.floor(r() * TOPS.length)] })); }
const ALL = [...NAMED, ...crowd];
// Laufwege auf den Gehwegen (Tag)
const walkers = crowd.map((_, i) => { const r = mulberry32(1300 + i); return { x: (r() < 0.5 ? -1 : 1) * (9.6 + r() * 3.2), z0: 20 - r() * 110, dir: r() < 0.5 ? 1 : -1, sp: 2.2 + r() * 1.0, ph: r() * 6 }; });
function streetLife(t, n = crowd.length, freezeAt = null) { const tt = freezeAt ?? t; crowd.slice(0, n).forEach((c, i) => { const w = walkers[i]; const z = w.z0 + w.dir * tt * w.sp; place(c, w.x, z, w.dir > 0 ? 0 : Math.PI); if (freezeAt === null) walkPose(c, tt * 7 + w.ph, 1); else walkPose(c, tt * 7 + w.ph, 0.4); }); }
// Starrende Menge auf der Straße (Blick Richtung +z / Kamera)
const standSpots = crowd.map((_, i) => { const r = mulberry32(2100 + i); const row = Math.floor(i / 9), col = i % 9; return { x: (col - 4) * 1.9 + (r() - 0.5) * 0.8, z: -18 - row * 3.2 + (r() - 0.5) * 1.2 }; });
function crowdStare(t, zOff = 0, amt = 1, n = crowd.length, skipNear = null) { crowd.slice(0, n).forEach((c, i) => { const p = standSpots[i]; if (skipNear && Math.hypot(p.x - skipNear[0], p.z + zOff - skipNear[1]) < 2.2) return; place(c, p.x, p.z + zOff, 0, 0.0); c.stare = amt; c.root.position.y += Math.sin(t * 1.3 + i) * 0.01; }); }

// ---------- Tafel „ZUSCHAUER“ ----------
const BOARD = { x: 0, z: -70 };
const boardCan = document.createElement("canvas"); boardCan.width = 1024; boardCan.height = 700; const bctx = boardCan.getContext("2d");
const boardTex = new THREE.CanvasTexture(boardCan); boardTex.colorSpace = THREE.SRGBColorSpace; boardTex.anisotropy = 8;
const board = new THREE.Group(); board.position.set(BOARD.x, 0, BOARD.z); scene.add(board);
for (const s of [-1, 1]) board.add(mesh(new THREE.BoxGeometry(0.5, 7, 0.5), M("#2a2a2e"), s * 6.4, 3.5, 0));
board.add(mesh(new THREE.BoxGeometry(14.2, 9.6, 0.6), M("#1a1a1e"), 0, 11, 0));
const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(13.4, 9.16), new THREE.MeshStandardMaterial({ map: boardTex, emissive: "#ffffff", emissiveMap: boardTex, emissiveIntensity: 0.9, roughness: 0.6 })); boardFace.position.set(0, 11, 0.31); board.add(boardFace);
const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 10, 8), new THREE.MeshStandardMaterial({ color: "#fff3c4", emissive: "#ffd36a", emissiveIntensity: 2.2 }), 64);
{ let k = 0; const d = new THREE.Object3D(); for (let i = 0; i < 64; i++) { const u = i / 64; let x, y; if (u < 0.3) { x = -7 + u / 0.3 * 14; y = 15.8; } else if (u < 0.5) { x = 7; y = 15.8 - (u - 0.3) / 0.2 * 9.6; } else if (u < 0.8) { x = 7 - (u - 0.5) / 0.3 * 14; y = 6.2; } else { x = -7; y = 6.2 + (u - 0.8) / 0.2 * 9.6; } d.position.set(x, y, 0.4); d.updateMatrix(); bulbs.setMatrixAt(k++, d.matrix); } board.add(bulbs); }
const fmtT = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
function faceIcon(c, x, y, s, col, dead) { c.fillStyle = col; c.fillRect(x, y, s, s); c.fillStyle = "#111"; c.fillRect(x + s * 0.22, y + s * 0.3, s * 0.16, s * 0.2); c.fillRect(x + s * 0.62, y + s * 0.3, s * 0.16, s * 0.2); c.fillRect(x + s * 0.3, y + s * 0.7, s * 0.4, s * 0.07);
  if (dead) { c.strokeStyle = "#ff2a2a"; c.lineWidth = 14; c.beginPath(); c.moveTo(x - 6, y - 6); c.lineTo(x + s + 6, y + s + 6); c.moveTo(x + s + 6, y - 6); c.lineTo(x - 6, y + s + 6); c.stroke(); } }
let lastBoard = "";
function drawBoard(t) {
  const x1 = t > T.vier + 0.75, x2 = t > T.neun + 0.75, hot = t > T.dreissig && t < T.folgst, fol = t > T.folgst - 0.2, pulse = Math.floor(t * 4) % 2;
  const key = [x1, x2, hot, fol, pulse, Math.floor(t)].join(); if (key === lastBoard) return; lastBoard = key;
  const c = bctx; c.fillStyle = "#07070b"; c.fillRect(0, 0, 1024, 700);
  c.fillStyle = "#ffd36a"; c.font = `700 70px "Lilita One"`; c.textAlign = "center"; c.fillText("ZUSCHAUER", 512, 92);
  c.textAlign = "left"; c.font = `700 84px "Lilita One"`;
  faceIcon(c, 90, 140, 100, "#f5c518", x1); c.fillStyle = x1 ? "#ff3a3a" : "#ffffff"; c.fillText(x1 ? "0:04  WEG" : "0:04", 240, 222);
  faceIcon(c, 90, 270, 100, "#f5c518", x2); c.fillStyle = x2 ? "#ff3a3a" : "#ffffff"; c.fillText(x2 ? "0:09  WEG" : (t > T.vier ? "0:09" : ""), 240, 352);
  faceIcon(c, 90, 400, 100, "#5ab0ff", false); c.fillStyle = hot && pulse ? "#ff3a3a" : "#3cff7a"; c.fillText("DU  " + fmtT(t), 240, 482);
  if (fol) { c.fillStyle = pulse ? "#ff2f55" : "#e0163d"; c.beginPath(); c.roundRect(170, 545, 684, 130, 40); c.fill(); c.fillStyle = "#fff"; c.textAlign = "center"; c.font = `700 90px "Lilita One"`; c.fillText("+ FOLGEN", 512, 640); }
  boardTex.needsUpdate = true;
}

// ---------- Riesen-Handy mitten in der Stadt („wir sehen dich“) ----------
const PHONE = { x: 0, z: -96 };
const phoneCan = document.createElement("canvas"); phoneCan.width = 540; phoneCan.height = 1080; const pctx = phoneCan.getContext("2d");
const phoneTex = new THREE.CanvasTexture(phoneCan); phoneTex.colorSpace = THREE.SRGBColorSpace; phoneTex.anisotropy = 8;
const phone = new THREE.Group(); phone.position.set(PHONE.x, 0, PHONE.z); scene.add(phone);
phone.add(box(8.6, 16.4, 0.9, M("#111114", { roughness: 0.3, metalness: 0.5 }), 0.7)); phone.children[0].position.y = 9.4;
const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 15.6), new THREE.MeshBasicMaterial({ map: phoneTex, toneMapped: false })); phoneScreen.position.set(0, 9.4, 0.46); phone.add(phoneScreen);
function room2d(c, mode, t) {
  c.fillStyle = "#0b0d16"; c.fillRect(0, 0, 540, 1080);
  // Fenster mit Regen
  c.fillStyle = "#1a2236"; c.fillRect(300, 120, 180, 230); c.strokeStyle = "#3a4256"; c.lineWidth = 10; c.strokeRect(300, 120, 180, 230); c.beginPath(); c.moveTo(390, 120); c.lineTo(390, 350); c.stroke();
  const r = mulberry32(5); c.strokeStyle = "rgba(160,180,220,.5)"; c.lineWidth = 2; for (let i = 0; i < 26; i++) { const x = 305 + r() * 170, y = 125 + ((r() * 220 + t * 260) % 220); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y + 18); c.stroke(); }
  if (mode === "schule") { c.fillStyle = "#1e2a22"; c.fillRect(40, 90, 230, 150); c.fillStyle = "#cfd8cf"; c.font = `30px "Lilita One"`; c.fillText("2 + 2 =", 70, 175); c.fillStyle = "#6a4a2e"; c.fillRect(30, 640, 480, 46); c.fillRect(60, 686, 30, 260); c.fillRect(450, 686, 30, 260); }
  else { c.fillStyle = "#3a2a22"; c.fillRect(20, 700, 500, 300); c.fillStyle = mode === "decke" ? "#4a76b8" : "#2e4a7a"; c.beginPath(); c.roundRect(20, 640, 500, 220, 50); c.fill(); c.fillStyle = "#e8e4dc"; c.beginPath(); c.roundRect(40, 560, 180, 100, 30); c.fill();
    c.fillStyle = "#1a0a0a"; c.fillRect(400, 520, 110, 70); c.fillStyle = "#ff2a2a"; c.font = `44px "Lilita One"`; c.fillText("02:00", 404, 572); }
  // „Du“ – Kopf mit Handy-Leuchten im Gesicht
  const hx = mode === "schule" ? 230 : 150, hy = mode === "schule" ? 520 : 520; const g = c.createRadialGradient(hx + 60, hy + 70, 10, hx + 60, hy + 70, 220); g.addColorStop(0, "rgba(140,190,255,.55)"); g.addColorStop(1, "rgba(140,190,255,0)"); c.fillStyle = g; c.fillRect(0, 300, 540, 600);
  c.fillStyle = "#c9d6ff"; c.fillRect(hx, hy, 120, 120); c.fillStyle = "#0b0b0e"; c.fillRect(hx + 26, hy + 40, 18, 24); c.fillRect(hx + 76, hy + 40, 18, 24); c.fillRect(hx + 40, hy + 92, 40, 7);
  if (mode === "schule") { c.fillStyle = "#3a6ea5"; c.fillRect(hx - 10, hy + 120, 140, 170); }
  c.fillStyle = "#e8f2ff"; c.fillRect(hx + 30, hy + 150, 60, 100); c.fillStyle = "#9fc4ff"; c.fillRect(hx + 36, hy + 158, 48, 84);
  if (mode === "daumen") { const u = clamp((t - T.daumen) / 0.9); const ty = lerp(1180, 760, ease.out(u)) + Math.sin(t * 3) * 10; c.fillStyle = "#e8b896"; c.beginPath(); c.roundRect(250, ty, 170, 420, 80); c.fill(); c.fillStyle = "#f4d0b8"; c.beginPath(); c.roundRect(278, ty + 22, 112, 120, 40); c.fill(); }
  // REC-Overlay
  c.fillStyle = Math.floor(t * 2) % 2 ? "#ff2a2a" : "#7a1010"; c.beginPath(); c.arc(50, 50, 16, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = `34px "Lilita One"`; c.fillText("LIVE", 76, 62);
  c.fillStyle = "rgba(255,255,255,.06)"; for (let y = 0; y < 1080; y += 6) c.fillRect(0, y, 540, 2);
}
let lastPhone = "";
function drawPhone(mode, t) { const key = mode + Math.floor(t * 12); if (key === lastPhone) return; lastPhone = key; room2d(pctx, mode, t); phoneTex.needsUpdate = true; }

// ---------- Kamera ----------
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
const headPos = (c) => { c.root.updateMatrixWorld(true); return c.head.getWorldPosition(V(0, 0, 0)); };
// Nahaufnahme: Kamera vor dem Gesicht, langsam näher
function closeUp(c, lt, d, dist0, dist1, side = 0, up = 0, fov = 40) { const h = headPos(c); const dir = V(Math.sin(c.root.rotation.y + side), 0, Math.cos(c.root.rotation.y + side)); const dd = lerp(dist0, dist1, ease.sine(clamp(lt / d)));
  camera.position.copy(h).addScaledVector(dir, dd).add(V(0, up, 0)); camera.up.set(0, 1, 0); camera.lookAt(h.x, h.y + 0.05, h.z); camera.fov = fov; camera.updateProjectionMatrix(); }
function talkAmt(t, who) { const w = TALK.find((q) => q.who === who && t >= q.s && t < q.e); if (!w) return 0; return 0.12 + Math.abs(Math.sin(t * 15 + Math.sin(t * 7) * 2)) * 0.4; }
const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---------- Wetter-Verlauf über die ganze Timeline ----------
function weatherAt(t) {
  let storm = smooth(T.static, T.dunkel + 0.3, t) * (1 - smooth(T.normal - 0.05, T.normal + 0.05, t));
  let power = 1 - smooth(T.static + 0.1, T.dunkel, t); // Stromausfall
  if (t > T.dunkel && t < T.aus) power = 0.18 + Math.max(0, Math.sin(t * 23) * Math.sin(t * 7.3)) * 0.25; // flackernde Notbeleuchtung
  if (t >= T.aus && t < T.folgst) power = 0.18 * (1 - smooth(T.aus, T.immer, t));
  if (t >= T.folgst) power = smooth(T.folgst + 0.3, T.folgst + 1.6, t);
  return { storm, power, flash: t > T.dunkel - 0.1 && t < T.normal ? flashAt(t) : 0 };
}

// ---------- Shots ----------
const S = [];
const shot = (s, e, f) => S.push({ s, e, f });
const drone = (lt, d) => camSpline(lt, d, [V(-30, 70, 110), V(-10, 34, 55), V(0, 12, 22)], [V(0, 0, -200), V(0, 2, -90), V(0, 4, -40)], ease.sine, 56, 52);
const LOOPD = T.ende - T.loop;
// 1) Tag: Drohnenflug, „Was wäre, wenn …“
shot(0, T.glitch, (lt, t) => { streetLife(t); place(LENA, 1.5, -12, 0); walkPose(LENA, t * 8, 0.6); drone(lt + (LOOPD - T.glitch), LOOPD); });
// 2) Bild friert ein + Glitch
shot(T.glitch, T.static, (lt, t) => { streetLife(t, crowd.length, T.glitch); place(LENA, 1.5, -12, 0); drone(LOOPD, LOOPD); camera.position.add(shake(t * 3, 0.5, 2));
  const g = grade.uniforms; g.rgb.value = 1.2; g.tear.value = 1; g.stat.value = 0.15 + 0.3 * Math.max(0, Math.sin(t * 60)); });
// 3) Rauschen → Stromausfall, Gewitter, alle bleiben stehen
shot(T.static, T.drehen, (lt, t, d) => { streetLife(t, crowd.length, T.glitch); place(LENA, 1.5, -12, 0); camSpline(lt, d, [V(3, 5.2, 16), V(2.5, 5.0, 12)], [V(0, 6, -60)], ease.sine, 54, 52);
  grade.uniforms.stat.value = 1 - smooth(0.05, 0.6, lt); grade.uniforms.rgb.value = 0.6 * (1 - smooth(0, 0.6, lt)); });
// 4) Alle stehen mit dem Rücken zur Kamera – die Köpfe drehen sich einer nach dem anderen um 180°
shot(T.drehen, T.psst, (lt, t, d) => { crowd.forEach((c, i) => { const p = standSpots[i]; place(c, p.x, p.z + 4, Math.PI, 0); c.overturn = 3.14; const k = 0.05 + ((i * 7) % 13) * 0.07; c.stare = smooth(k, k + 0.2, lt); }); place(LENA, 0.8, -9, Math.PI, 0); LENA.overturn = 3.14; LENA.stare = smooth(1.0, 1.2, lt);
  camSpline(lt, d, [V(0.5, 5.6, 6), V(0.4, 5.4, 3.5)], [V(0, 4.2, -24)], ease.sine, 50, 46); });
// 5) Lena: „Psst … er guckt schon wieder.“
shot(T.psst, T.krause, (lt, t, d) => { crowdStare(t, 0, 1); place(LENA, 0, -10, 0); LENA.stare = 1; LENA.talk = talkAmt(t, "L") * 0.6; LENA.arms[1].rotation.set(-2.0, 0, -0.75); LENA.root.rotation.x = 0.04;
  closeUp(LENA, lt, d, 5.4, 4.0, 0.1, 0.2, 40); });
// 6) Totale: alle stehen im Regen und starren
shot(T.krause, T.krause2, (lt, t, d) => { crowdStare(t, 0, 1, crowd.length, [0, -12]); place(KRAUSE, 0, -12, 0); KRAUSE.stare = 1; KRAUSE.talk = talkAmt(t, "K"); place(LENA, -2.4, -9.5, 0); LENA.stare = 1;
  camSpline(lt, d, [V(0, 6.5, 14), V(0, 5.6, 4)], [V(0, 4.2, -30), V(0, 4.5, -20)], ease.sine, 52, 46); });
// 7) Krause nah: „… dass wir dich auch sehen.“
shot(T.krause2, T.baecker, (lt, t, d) => { crowdStare(t, 0, 1, crowd.length, [0, -12]); place(KRAUSE, 0, -12, 0); KRAUSE.stare = 1; KRAUSE.talk = talkAmt(t, "K"); KRAUSE.expr = lt > d * 0.6 ? "grin" : "neutral";
  closeUp(KRAUSE, lt, d, 7.0, 5.4, -0.15, 0.1, 38); });
// 8) Bäcker vor der Bäckerei
shot(T.baecker, T.bett, (lt, t, d) => { place(BAECKER, 11.2, -8, -Math.PI / 2 + 0.25); BAECKER.stare = 1; BAECKER.talk = talkAmt(t, "B"); BAECKER.overturn = 0.9; crowdStare(t, -4, 1, 30);
  closeUp(BAECKER, lt, d, 7.2, 6.0, 0.25, 0.1, 40); });
// 9) Riesen-Handy: du im Bett, 2 Uhr nachts
shot(T.bett, T.oma, (lt, t, d) => { drawPhone("bett", t); crowdStare(t, -50, 1, 27); place(BAECKER, 3.2, -84, 0); BAECKER.stare = 1; BAECKER.talk = talkAmt(t, "B");
  camSpline(lt, d, [V(1.5, 7, -58), V(0.5, 9, -75)], [V(0, 9.4, -96)], ease.sine, 50, 48); });
// 10) Oma am Gartenzaun
shot(T.oma, T.schule, (lt, t, d) => { place(OMA, -11.0, -30, Math.PI / 2 - 0.2); OMA.stare = 1; OMA.talk = talkAmt(t, "O"); OMA.expr = "smile"; closeUp(OMA, lt, d, 6.0, 5.0, -0.2, 0.1, 40); });
// 11) Handy: du in der Schule, unterm Tisch
shot(T.schule, T.post, (lt, t, d) => { drawPhone("schule", t); crowdStare(t, -50, 1, 27); place(OMA, -3, -84, 0.1); OMA.stare = 1; OMA.talk = talkAmt(t, "O");
  camSpline(lt, d, [V(-2, 6, -62), V(-1, 8.5, -77)], [V(0, 9.4, -96)], ease.sine, 50, 46); });
// 12) Postbote aus der Froschperspektive
shot(T.post, T.zweimal, (lt, t, d) => { place(POST, 10.8, -58, -Math.PI / 2 + 0.4); POST.stare = 1; POST.talk = talkAmt(t, "P"); const h = headPos(POST);
  camSpline(lt, d, [V(h.x - 6.0, 1.0, h.z + 4.2), V(h.x - 5.2, 1.3, h.z + 3.6)], [V(h.x, h.y + 0.3, h.z)], ease.sine, 50, 46); });
// 13) „Zweimal.“ – zwei Finger
shot(T.zweimal, T.guckst, (lt, t, d) => { place(POST, 10.8, -58, -Math.PI / 2 + 0.4); POST.stare = 1; POST.talk = talkAmt(t, "P"); POST.arms[0].rotation.set(-2.2, 0, 0.35); POST.expr = lt > 1.2 ? "grin" : "neutral";
  closeUp(POST, lt, d, 6.4, 5.2, 0.25, 0.3, 42); });
// 14) Von oben: alle im Kreis, Köpfe nach oben in die Kamera
shot(T.guckst, T.papa, (lt, t, d) => { crowd.forEach((c, i) => { const a = (i / crowd.length) * Math.PI * 2; const r = i % 2 ? 7.5 : 10; place(c, Math.cos(a) * r, -40 + Math.sin(a) * r, -a - Math.PI / 2, 0); c.stare = 1; c.overturn = 3.1; });
  place(LENA, 0, -40, 0, 0); LENA.stare = 1; LENA.talk = talkAmt(t, "L");
  camSpline(lt, d, [V(0.01, 46, -39.9), V(0.01, 30, -39.9)], [V(0, 0, -40)], ease.sine, 50, 50); camera.up.set(0, 0, -1); camera.lookAt(0, 0, -40); });
// 15) Papa an der Tafel
shot(T.papa, T.vier, (lt, t, d) => { drawBoard(t); place(PAPA, -4.2, -66, 0.15); PAPA.stare = 1; PAPA.talk = talkAmt(t, "V"); PAPA.arms[0].rotation.set(0, 0, 1.6); crowdStare(t, -38, 1, 20, [-4.2, -66]);
  camSpline(lt, d, [V(-1, 6, -44), V(-2, 6, -50)], [V(-2, 8, -70)], ease.sine, 54, 50); });
// 16) Tafel nah: 0:04 weg, 0:09 weg
shot(T.vier, T.unddu, (lt, t, d) => { drawBoard(t); place(PAPA, -4.2, -66, 0.15); PAPA.stare = 1; PAPA.talk = talkAmt(t, "V"); PAPA.arms[0].rotation.set(-0.4, 0, 2.3);
  camSpline(lt, d, [V(1.5, 11, -52), V(0.8, 11.2, -57)], [V(0, 11, -70)], ease.sine, 44, 42); });
// 17) „Und du?“ – Papa zeigt in die Kamera
shot(T.unddu, T.dreissig, (lt, t, d) => { drawBoard(t); place(PAPA, -4.2, -66, 0.15); PAPA.stare = 1; PAPA.talk = talkAmt(t, "V"); PAPA.arms[1].rotation.set(-1.55, 0.2, 0); closeUp(PAPA, lt, d, 7.4, 6.0, 0.12, 0.2, 42); });
// 18) Tafel: DU – die Zeit läuft wirklich
shot(T.dreissig, T.zimmer, (lt, t, d) => { drawBoard(t); camSpline(lt, d, [V(-1.4, 9.4, -49), V(-1.4, 9.4, -51.5)], [V(-1.4, 9.3, -70)], ease.sine, 40, 38); camera.position.add(shake(t, 0.03, 5)); });
// 19) Handy: dein Zimmer, deine Decke
shot(T.zimmer, T.daumen, (lt, t, d) => { drawPhone(t > T.decke ? "decke" : "bett", t); crowdStare(t, -50, 1, 27); place(KRAUSE, 2.6, -85, -0.1); KRAUSE.stare = 1; KRAUSE.talk = talkAmt(t, "K");
  camSpline(lt, d, [V(4, 6.5, -64), V(2, 8, -74)], [V(0, 9.4, -96)], ease.sine, 50, 48); });
// 20) Dein Daumen … genau jetzt – Fahrt in den Bildschirm
shot(T.daumen, T.guckst2, (lt, t, d) => { drawPhone("daumen", t); place(KRAUSE, 2.6, -85, -0.1); KRAUSE.stare = 1; KRAUSE.talk = talkAmt(t, "K");
  camSpline(lt, d, [V(0, 9.4, -80), V(0, 9.4, -90.5)], [V(0, 9.4, -96)], ease.in, 50, 46); });
// 21) „Du guckst ja immer noch.“ – alle ganz nah an der Kamera
shot(T.guckst2, T.licht, (lt, t, d) => { const pts = [[-1.6, -3.2], [1.5, -3.0], [0, -4.6], [-3.1, -5.2], [3.0, -5.0], [-1.4, -6.8], [1.6, -7.0], [-4.2, -7.6], [4.2, -7.6]];
  crowd.slice(0, pts.length).forEach((c, i) => { place(c, pts[i][0], pts[i][1] + lt * 0.5, 0, 0); c.stare = 1; c.expr = i % 3 === 0 ? "grin" : "neutral"; }); place(LENA, 0, -2.0 + lt * 0.4, 0, 0); LENA.stare = 1; LENA.talk = talkAmt(t, "L");
  camera.position.set(0, 3.6, 1.2); camera.up.set(0, 1, 0); camera.lookAt(0, 3.4, -6); camera.fov = 62; camera.updateProjectionMatrix(); camera.position.add(shake(t, 0.02, 7)); });
// 22) Papa nah: „Wenn du jetzt wegwischst …“
shot(T.licht, T.aus, (lt, t, d) => { place(PAPA, 0, -14, 0); PAPA.stare = 1; PAPA.talk = talkAmt(t, "V"); crowdStare(t, -4, 1, 36, [0, -14]); closeUp(PAPA, lt, d, 7.0, 5.6, -0.1, 0.15, 40); });
// 23) Alle Lichter gehen aus – nur noch Augen
shot(T.aus, T.folgst, (lt, t, d) => { crowdStare(t, 0, 1); place(PAPA, 0, -12, 0); PAPA.stare = 1; PAPA.talk = talkAmt(t, "V"); camSpline(lt, d, [V(0, 5.2, 2), V(0, 4.8, -3)], [V(0, 4.2, -25)], ease.sine, 50, 44); });
// 24) Lena: „Aber wenn du uns folgst … bleibt das Licht an.“
shot(T.folgst, T.los, (lt, t, d) => { crowdStare(t, -2, 1, 40, [0, -10]); place(LENA, 0, -10, 0); LENA.stare = 1; LENA.talk = talkAmt(t, "L") * 0.6; LENA.expr = "smile"; closeUp(LENA, lt, d, 5.2, 4.0, 0.1, 0.2, 40); });
// 25) „Na los. Folg uns doch jetzt mal.“ – Lena zeigt auf FOLGEN
shot(T.los, T.normal, (lt, t, d) => { drawBoard(t); place(LENA, 3.4, -63, -0.35); LENA.stare = 1; LENA.talk = talkAmt(t, "L") * 0.6; LENA.expr = "smile"; LENA.arms[0].rotation.set(-2.5, 0, 0.4);
  crowdStare(t, -40, 1, 24, [3.4, -63]); place(PAPA, -3.6, -64, 0.2); PAPA.stare = 1; PAPA.expr = "grin";
  camSpline(lt, d, [V(4.5, 6.4, -47), V(3.8, 7.2, -51)], [V(1, 7.6, -68)], ease.sine, 54, 50); });
// 26) Plötzlich wieder Tag, als wäre nichts gewesen
shot(T.normal, T.loop, (lt, t, d) => { streetLife(t); place(LENA, 1.5, -12 + lt * 2, 0); walkPose(LENA, t * 8, 0.6); camSpline(lt, d, [V(5, 5.5, 8), V(4.6, 5.6, 6)], [V(0, 4, -40)], ease.sine, 50, 50); });
// 27) Loop: wieder der Drohnenflug vom Anfang – bricht beim selben Wort ab
shot(T.loop, T.ende + 1, (lt, t, d) => { streetLife(t); place(LENA, 1.5, -12, 0); walkPose(LENA, t * 8, 0.6); drone(lt, LOOPD);
  const k = smooth(T.ende - 0.12, T.ende, t); grade.uniforms.rgb.value = k * 1.2; grade.uniforms.tear.value = k; });

// ---------- renderAt ----------
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  for (const c of blocks) { c.vis = false; c.root.visible = false; c.root.rotation.x = 0; c.overturn = 2.9; resetPose(c); }
  const g = grade.uniforms; g.dark.value = 0; g.flash.value = 0; g.rgb.value = 0; g.tear.value = 0; g.stat.value = 0; g.time.value = t; g.sat.value = 1; g.cold.value = 0; skyU.time.value = t;
  const w = weatherAt(t); sunFocus(0, 0, -40, 60);
  updateCars(w.storm > 0.5 ? T.static : t); updateBirds(t); birds.forEach((b) => (b.visible = w.storm < 0.3));
  phone.visible = board.visible = false; if (t > T.bett - 0.01 && t < T.guckst2) phone.visible = true; if (t > T.papa - 0.01 && !(t >= T.zimmer && t < T.guckst2)) board.visible = true;
  bulbs.material.emissiveIntensity = 2.2 * (0.25 + 0.75 * w.power);
  s.f(lt, t, d);
  camera.updateMatrixWorld(true);
  setWeather(w.storm, w.power, w.flash);
  // Licht von unten (Gruselstimmung) vor der Kamera
  const fw = camera.getWorldDirection(V(0, 0, 0)); creep.position.copy(camera.position).addScaledVector(fw, 2.5).add(V(0, -1.6, 0)); creep.intensity = w.storm * (11 - 7 * (t > T.aus && t < T.folgst ? smooth(T.aus, T.immer + 0.4, t) : 0));
  warmFill.position.copy(camera.position).addScaledVector(fw, 6).add(V(0, 4, 0));
  eyeW.emissiveIntensity = w.storm * (0.25 + (t > T.aus && t < T.folgst ? 1.6 * smooth(T.aus, T.immer, t) : 0));
  g.dark.value = t > T.aus && t < T.folgst ? 0.35 * smooth(T.aus, T.immer, t) * (1 - smooth(T.folgst, T.folgst + 0.6, t)) : 0;
  g.cold.value = w.storm * 0.6; g.sat.value = 1 - w.storm * 0.3; g.flash.value = w.flash * w.storm * 0.18; g.vig.value = 0.42 + w.storm * 0.3;
  if (w.storm > 0.3) { updateRain(t); if (bolt.visible) placeBolt(t); }
  for (const c of blocks) if (c.vis) { stareUpdate(c); faceUpdate(c, t); }
  composer.render();
}
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; drawBoard(0); drawPhone("bett", 0); renderer.compile(scene, camera); ready = true; renderAt(pending); })();
