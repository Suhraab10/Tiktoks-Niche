// Video 135 „Wie DU den Kühlschrank erfunden hast“: eine three.js-Welt mit fünf Sets nebeneinander.
// KÜCHE x 0 · SEE x 40 · KELLER x 40 / y -8 · LABOR x 80 · KÜHLSCHRANK-KREISLAUF x 120. Alles deterministisch aus dem Frame.
import * as THREE from "three";

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const GRAD = (() => { const d = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 3, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const mats = new Map<string, THREE.Material>();
/** Cartoon-Material (3 Tonstufen) */
export const T = (c: string, o: Partial<THREE.MeshToonMaterialParameters> = {}) => {
  const k = c + JSON.stringify(o);
  if (!mats.has(k)) mats.set(k, new THREE.MeshToonMaterial({ color: c, gradientMap: GRAD, ...o }));
  return mats.get(k)! as THREE.MeshToonMaterial;
};
export const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p: THREE.Object3D, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
export const box = (p: THREE.Object3D, w: number, h: number, d: number, c: string | THREE.Material, x = 0, y = 0, z = 0) =>
  mesh(new THREE.BoxGeometry(w, h, d), typeof c === "string" ? T(c) : c, p, x, y, z);
export const cyl = (p: THREE.Object3D, r0: number, r1: number, h: number, c: string | THREE.Material, x = 0, y = 0, z = 0, n = 24) =>
  mesh(new THREE.CylinderGeometry(r0, r1, h, n), typeof c === "string" ? T(c) : c, p, x, y, z);
export const sph = (p: THREE.Object3D, r: number, c: string | THREE.Material, x = 0, y = 0, z = 0) =>
  mesh(new THREE.SphereGeometry(r, 24, 16), typeof c === "string" ? T(c) : c, p, x, y, z);
const rnd = (s: number) => { let a = s >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

export const KITCHEN = V(0, 0, 0), LAKE = V(40, 0, 0), CELLAR = V(40, -8, 0), LAB = V(80, 0, 0), LOOP = V(120, 0, 0);

export const buildWorld = () => {
  const root = new THREE.Group();
  const W: Record<string, any> = { root };
  // ---------- Küche (Sommer) ----------
  const K = new THREE.Group(); K.position.copy(KITCHEN); root.add(K);
  box(K, 9, 0.2, 7, "#d9a066", 0, -0.1, 0);
  const tiles = canvasTex(256, 256, (g) => { g.fillStyle = "#f6efe0"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#c9bca4"; g.lineWidth = 4; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } });
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(6, 3);
  box(K, 9, 4, 0.2, T("#ffffff", { map: tiles }), 0, 2, -2.6);
  box(K, 0.2, 4, 7, "#f2c48a", -4.4, 2, 0);
  // Fenster mit greller Sommersonne
  box(K, 1.9, 1.5, 0.12, "#ffffff", 1.6, 2.2, -2.48);
  mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ color: "#ffe9a0" }), K, 1.6, 2.2, -2.4);
  mesh(new THREE.CircleGeometry(0.32, 32), new THREE.MeshBasicMaterial({ color: "#fff6c8" }), K, 1.95, 2.45, -2.39);
  box(K, 1.9, 0.08, 0.3, "#ffffff", 1.6, 1.42, -2.35);
  // Theke + Tisch
  box(K, 3.0, 0.9, 0.8, "#7bb6d8", -2.4, 0.45, -2.1); box(K, 3.1, 0.08, 0.86, "#f4efe6", -2.4, 0.94, -2.1);
  box(K, 1.6, 0.08, 0.9, "#c47a3e", 0.9, 0.78, -0.9); for (const [x, z] of [[0.2, -1.25], [1.6, -1.25], [0.2, -0.55], [1.6, -0.55]]) box(K, 0.08, 0.76, 0.08, "#9a5a2a", x, 0.38, z);
  // Milchglas + Flasche
  W.milk = new THREE.Group(); K.add(W.milk); W.milk.position.set(0.65, 0.82, -0.75);
  cyl(W.milk, 0.06, 0.05, 0.16, T("#eaf6ff", { transparent: true, opacity: 0.55 }), 0, 0.08, 0);
  W.milkIn = cyl(W.milk, 0.052, 0.045, 0.12, "#f4f0dc", 0, 0.065, 0);
  // Fleisch mit Bakterien (Stufe 1)
  W.meat = new THREE.Group(); K.add(W.meat); W.meat.position.set(1.15, 0.82, -0.95);
  cyl(W.meat, 0.2, 0.2, 0.02, "#ffffff", 0, 0.01, 0); const m = sph(W.meat, 0.13, "#d8625a", 0, 0.05, 0); m.scale.set(1.2, 0.45, 0.9);
  W.bact = Array.from({ length: 22 }, (_, i) => { const r = rnd(i + 3); const b = sph(W.meat, 0.022, i % 3 ? "#7ad84a" : "#a8e86a", (r() - 0.5) * 0.28, 0.08 + r() * 0.03, (r() - 0.5) * 0.2); b.userData.t = r(); return b; });
  // Thermometer an der Wand (Hitze)
  W.wallTherm = canvasTex(256, 128, (g) => { g.fillStyle = "#fffaf0"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#e0402a"; g.font = "bold 80px sans-serif"; g.textAlign = "center"; g.fillText("32°C", 128, 96); });
  mesh(new THREE.PlaneGeometry(0.7, 0.35), new THREE.MeshBasicMaterial({ map: W.wallTherm }), K, -0.6, 2.4, -2.48);
  // fertiger Kühlschrank (Ende)
  W.fridge = new THREE.Group(); K.add(W.fridge); W.fridge.position.set(-0.6, 0, -2.0);
  box(W.fridge, 0.9, 1.9, 0.75, "#f4f6fa", 0, 0.95, 0); box(W.fridge, 0.9, 0.04, 0.02, "#b8c4d0", 0, 1.3, 0.38);
  W.door = new THREE.Group(); W.fridge.add(W.door); W.door.position.set(0.45, 0, 0.38);
  box(W.door, 0.9, 1.9, 0.06, "#e8eef6", -0.45, 0.95, 0.03); box(W.door, 0.04, 0.5, 0.06, "#9aa8b8", -0.82, 1.15, 0.09);
  mesh(new THREE.PlaneGeometry(0.8, 1.8), new THREE.MeshBasicMaterial({ color: "#eaf8ff" }), W.fridge, 0, 0.95, 0.376);
  W.fridgeMilk = cyl(W.fridge, 0.07, 0.07, 0.26, "#ffffff", -0.15, 1.45, 0.25); cyl(W.fridge, 0.035, 0.035, 0.05, "#3a8ad8", -0.15, 1.6, 0.25);
  W.fridgeL = new THREE.PointLight("#cfefff", 0, 3); W.fridgeL.position.set(0, 1.2, 0.8); W.fridge.add(W.fridgeL);
  W.mist = Array.from({ length: 14 }, (_, i) => { const s = sph(W.fridge, 0.12, T("#ffffff", { transparent: true, opacity: 0.5 }), 0, 0, 0); s.castShadow = false; s.userData.i = i; return s; });

  // ---------- See im Winter ----------
  const L = new THREE.Group(); L.position.copy(LAKE); root.add(L);
  const snow = mesh(new THREE.PlaneGeometry(50, 40, 30, 24).rotateX(-Math.PI / 2), T("#f4f8ff"), L, 0, 0, -10);
  { const p = snow.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const d = Math.hypot(x, z + 10 - 10); p.setY(i, d > 9 ? Math.sin(x * 0.3) * Math.cos(z * 0.25) * 0.8 + 0.4 : 0); } snow.geometry.computeVertexNormals(); }
  mesh(new THREE.CircleGeometry(8, 48).rotateX(-Math.PI / 2), T("#a8d8f0", { emissive: "#18405a", emissiveIntensity: 0.25 }), L, 0, 0.02, -2);
  for (let i = 0; i < 18; i++) { const r = rnd(i + 40); const a = r() * Math.PI * 2, d = 10 + r() * 8, x = Math.cos(a) * d, z = Math.sin(a) * d - 4; if (z > 3) continue;
    cyl(L, 0.12, 0.16, 0.8, "#6a4a2a", x, 0.4, z, 8); const c = mesh(new THREE.ConeGeometry(0.9, 2.2, 10), T("#2f7a4a"), L, x, 1.8, z); mesh(new THREE.ConeGeometry(0.6, 0.6, 10), T("#ffffff"), L, x, 2.7, z).castShadow = false; void c; }
  W.hole = box(L, 1.2, 0.04, 0.8, T("#2a6a9a", { emissive: "#0a2a4a", emissiveIntensity: 0.5 }), 0.6, 0.03, 0);
  W.ice = box(L, 1.0, 0.45, 0.7, T("#c8f0ff", { transparent: true, opacity: 0.85, emissive: "#3a8ab8", emissiveIntensity: 0.25 }), 0.6, 0.22, 0);
  W.saw = new THREE.Group(); L.add(W.saw); box(W.saw, 0.7, 0.12, 0.02, "#c8ccd4", 0, 0, 0); box(W.saw, 0.16, 0.1, 0.05, "#8a4a2a", -0.4, 0.02, 0);
  // Schlitten + Erdloch mit Stroh
  W.sled = new THREE.Group(); L.add(W.sled); box(W.sled, 1.2, 0.06, 0.8, "#b8783a", 0, 0.12, 0); for (const z of [-0.36, 0.36]) box(W.sled, 1.4, 0.05, 0.05, "#5a3a20", 0, 0.04, z);
  box(L, 2.6, 0.5, 2.0, "#8a6a48", 5.5, 0.15, -1.5); box(L, 1.2, 0.04, 0.9, "#1a120c", 5.5, 0.41, -1.2);
  for (let i = 0; i < 10; i++) { const r = rnd(i + 70); box(L, 0.5, 0.04, 0.08, "#e8c85a", 4.6 + r() * 1.8, 0.43, -2.1 + r() * 1.2).rotation.y = r() * 3; }
  W.flakes = Array.from({ length: 60 }, (_, i) => { const s = sph(L, 0.03, T("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.4 }), 0, 0, 0); s.castShadow = false; s.userData.r = rnd(i + 900); s.userData.o = [s.userData.r() * 14 - 7, s.userData.r() * 6, s.userData.r() * 8 - 5]; return s; });

  // ---------- Eiskeller (Querschnitt) ----------
  const C = new THREE.Group(); C.position.copy(CELLAR); root.add(C);
  const earth = canvasTex(256, 256, (g) => { g.fillStyle = "#7a5436"; g.fillRect(0, 0, 256, 256); const r = rnd(5); for (let i = 0; i < 160; i++) { g.fillStyle = r() > 0.5 ? "#6a462c" : "#8e6440"; g.beginPath(); g.arc(r() * 256, r() * 256, 3 + r() * 9, 0, 7); g.fill(); } });
  earth.wrapS = earth.wrapT = THREE.RepeatWrapping; earth.repeat.set(3, 3);
  const EM = T("#ffffff", { map: earth });
  box(C, 12, 6, 1, EM, 0, 0, -2.6); box(C, 4, 6, 4, EM, -4.5, 0, -0.6); box(C, 4, 6, 4, EM, 4.5, 0, -0.6); box(C, 12, 1.6, 4, EM, 0, -2.3, -0.6); box(C, 5, 1.4, 4, EM, 0, 2.3, -0.6);
  box(C, 12, 0.3, 4.2, "#6ac84a", 0, 3.15, -0.6); // Gras oben (Sommer)
  for (let i = 0; i < 8; i++) { const r = rnd(i + 11); const f = sph(C, 0.12, ["#ff6a8a", "#ffe14a", "#ffffff"][i % 3], -5 + r() * 10, 3.38, -1.5 + r() * 1.6); f.castShadow = false; }
  W.cellarL = new THREE.PointLight("#ffd8a0", 6, 8); W.cellarL.position.set(0, 0.8, 1.4); C.add(W.cellarL);
  W.cIce = []; for (let i = 0; i < 6; i++) { const b = box(C, 0.7, 0.4, 0.55, T("#c8f0ff", { transparent: true, opacity: 0.9, emissive: "#3a8ab8", emissiveIntensity: 0.25 }), -1.1 + (i % 3) * 0.75, -1.3 + Math.floor(i / 3) * 0.42, -1.3); W.cIce.push(b); }
  W.straw = []; for (let i = 0; i < 26; i++) { const r = rnd(i + 120); const s = box(C, 0.5, 0.03, 0.06, "#e8c85a", -1.5 + r() * 2.2, -1.48 + r() * 0.95, -1.0 - r() * 0.6); s.rotation.set(r() * 0.6, r() * 3, r() * 0.6); W.straw.push(s); }
  W.food = new THREE.Group(); C.add(W.food); cyl(W.food, 0.26, 0.26, 0.18, "#f2c84a", 1.3, -1.4, -1.2); cyl(W.food, 0.16, 0.18, 0.5, "#b8c4cc", 1.9, -1.25, -1.3);

  // ---------- Labor / Werkstatt ----------
  const B = new THREE.Group(); B.position.copy(LAB); root.add(B);
  box(B, 10, 0.2, 7, "#8a6a4a", 0, -0.1, 0); box(B, 10, 4, 0.2, "#5a7a9a", 0, 2, -2.6); box(B, 0.2, 4, 7, "#4a6a8a", -5, 2, 0);
  box(B, 4.4, 0.1, 1.2, "#c8925a", 0, 0.9, -1.4); for (const x of [-2.1, 2.1]) for (const z of [-1.9, -0.9]) box(B, 0.1, 0.88, 0.1, "#7a5a3a", x, 0.44, z);
  // Tafel
  W.board = canvasTex(1024, 512, (g) => { g.fillStyle = "#2a4a3a"; g.fillRect(0, 0, 1024, 512); g.strokeStyle = "#c8a060"; g.lineWidth = 24; g.strokeRect(0, 0, 1024, 512); g.fillStyle = "#f4f4e8"; g.font = "64px sans-serif"; g.fillText("❄ = Wärme weg", 70, 140); g.fillText("Eis + Salz → −21 °C", 70, 260); g.fillText("verdampfen = kühlen", 70, 380); });
  mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshBasicMaterial({ map: W.board }), B, -1.6, 2.4, -2.48);
  // Eimer mit Eis + Salzstreuer
  W.bucket = new THREE.Group(); B.add(W.bucket); W.bucket.position.set(-1.2, 0.95, -1.3);
  const bk = cyl(W.bucket, 0.3, 0.24, 0.42, T("#9aa8b4", { side: THREE.DoubleSide }), 0, 0.21, 0); bk.material = T("#9aa8b4", { side: THREE.DoubleSide });
  W.bIce = Array.from({ length: 7 }, (_, i) => box(W.bucket, 0.14, 0.12, 0.14, T("#d8f4ff", { transparent: true, opacity: 0.9, emissive: "#4a9ac8", emissiveIntensity: 0.3 }), Math.cos(i * 0.9) * 0.14, 0.4, Math.sin(i * 0.9) * 0.14));
  W.shaker = new THREE.Group(); B.add(W.shaker); cyl(W.shaker, 0.06, 0.07, 0.2, "#ffffff", 0, 0, 0); cyl(W.shaker, 0.062, 0.062, 0.05, "#c8ccd4", 0, 0.12, 0);
  W.salt = Array.from({ length: 30 }, (_, i) => { const s = sph(W.bucket, 0.012, "#ffffff", 0, 0, 0); s.castShadow = false; s.userData.i = i; return s; });
  // großes Thermometer
  W.therm = new THREE.Group(); B.add(W.therm); W.therm.position.set(-0.4, 0.95, -1.6);
  cyl(W.therm, 0.06, 0.06, 1.1, T("#ffffff", { transparent: true, opacity: 0.45 }), 0, 0.6, 0); sph(W.therm, 0.1, "#e0402a", 0, 0.06, 0);
  W.thermIn = cyl(W.therm, 0.035, 0.035, 1, "#e0402a", 0, 0.5, 0); W.thermIn.geometry.translate(0, 0.5, 0); W.thermIn.position.y = 0.06;
  // Eisbecher
  W.icecream = new THREE.Group(); B.add(W.icecream); W.icecream.position.set(0.4, 0.95, -1.1);
  cyl(W.icecream, 0.16, 0.1, 0.12, "#7ab8e8", 0, 0.06, 0); sph(W.icecream, 0.11, "#ffd0e0", -0.05, 0.16, 0); sph(W.icecream, 0.1, "#fff2c8", 0.07, 0.17, 0.02); sph(W.icecream, 0.04, "#e0303a", 0, 0.28, 0);
  // Kolben mit verdampfender Flüssigkeit + Wasserglas, das gefriert
  W.flask = new THREE.Group(); B.add(W.flask); W.flask.position.set(1.0, 0.95, -1.4);
  sph(W.flask, 0.2, T("#eaf6ff", { transparent: true, opacity: 0.4 }), 0, 0.2, 0); cyl(W.flask, 0.05, 0.05, 0.3, T("#eaf6ff", { transparent: true, opacity: 0.4 }), 0, 0.5, 0);
  W.flaskIn = sph(W.flask, 0.17, T("#b8f08a", { transparent: true, opacity: 0.8, emissive: "#4a8a2a", emissiveIntensity: 0.3 }), 0, 0.17, 0); W.flaskIn.scale.y = 0.6;
  W.vapor = Array.from({ length: 16 }, (_, i) => { const s = sph(W.flask, 0.06, T("#e8ffe0", { transparent: true, opacity: 0.5 }), 0, 0, 0); s.castShadow = false; s.userData.i = i; return s; });
  W.glass = new THREE.Group(); B.add(W.glass); W.glass.position.set(1.55, 0.95, -1.35);
  cyl(W.glass, 0.13, 0.11, 0.3, T("#eaf6ff", { transparent: true, opacity: 0.35 }), 0, 0.15, 0);
  W.water = cyl(W.glass, 0.115, 0.1, 0.24, T("#4aa8f0", { transparent: true, opacity: 0.85 }), 0, 0.13, 0);
  W.frost = Array.from({ length: 12 }, (_, i) => { const s = mesh(new THREE.ConeGeometry(0.02, 0.1, 5), T("#ffffff", { emissive: "#bfe8ff", emissiveIntensity: 0.5 }), W.glass, Math.cos(i * 0.52) * 0.13, 0.15 + (i % 3) * 0.06, Math.sin(i * 0.52) * 0.13); s.rotation.z = Math.cos(i * 0.52) * -1.2; s.rotation.x = Math.sin(i * 0.52) * 1.2; return s; });
  // Kompressor mit Kurbel
  W.comp = new THREE.Group(); B.add(W.comp); W.comp.position.set(3.2, 0, -1.0);
  cyl(W.comp, 0.4, 0.45, 0.9, "#4a5a6a", 0, 0.45, 0); cyl(W.comp, 0.42, 0.42, 0.08, "#2a3440", 0, 0.92, 0);
  W.piston = cyl(W.comp, 0.08, 0.08, 0.8, "#c8ccd4", 0, 1.2, 0); W.handle = box(W.comp, 0.7, 0.07, 0.07, "#e0402a", 0, 1.6, 0);
  W.pipeHot = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.4, 0.3, 0), V(0.9, 0.3, 0.1), V(1.2, 0.8, 0.0), V(1.2, 1.4, -0.3)]), 30, 0.06, 10), T("#b87a4a", { emissive: "#ff3a10", emissiveIntensity: 0 }), W.comp);
  W.heat = Array.from({ length: 10 }, (_, i) => { const s = sph(W.comp, 0.05, T("#ffb060", { transparent: true, opacity: 0.5, emissive: "#ff6020", emissiveIntensity: 0.8 }), 0, 0, 0); s.castShadow = false; s.userData.i = i; return s; });

  // ---------- Kühlschrank-Kreislauf ----------
  const P = new THREE.Group(); P.position.copy(LOOP); root.add(P);
  box(P, 14, 0.2, 10, "#e8dcc8", 0, -0.1, 0); box(P, 14, 6, 0.2, "#f2c48a", 0, 3, -3);
  W.cab = new THREE.Group(); P.add(W.cab);
  const shell = T("#f4f6fa", { transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false });
  box(W.cab, 1.4, 2.6, 1.1, shell, 0, 1.3, 0).castShadow = false;
  box(W.cab, 1.3, 0.04, 1.0, T("#cfefff", { transparent: true, opacity: 0.5 }), 0, 1.6, 0);
  // Kreislauf: Kompressor unten hinten → Kondensator hinten (heiß) → Ventil → Verdampfer innen (kalt) → zurück
  const pts = [V(0.35, 0.3, -0.75), V(0.6, 0.6, -0.78), V(-0.55, 0.9, -0.78), V(0.55, 1.2, -0.78), V(-0.55, 1.5, -0.78), V(0.55, 1.8, -0.78), V(-0.55, 2.1, -0.78), V(-0.62, 2.35, -0.5),
    V(-0.5, 2.3, 0.0), V(0.4, 2.3, 0.1), V(0.45, 2.0, 0.25), V(-0.4, 2.0, 0.25), V(-0.45, 1.75, 0.0), V(0.4, 1.75, -0.2), V(0.6, 1.0, -0.4), V(0.35, 0.3, -0.75)];
  W.curve = new THREE.CatmullRomCurve3(pts, true, "catmullrom", 0.3);
  const tube = new THREE.TubeGeometry(W.curve, 300, 0.035, 8, true);
  { const c = new Float32Array(tube.attributes.position.count * 3); const seg = 301, rad = 9; for (let i = 0; i < seg; i++) { const u = i / 300, col = new THREE.Color(u < 0.5 ? "#ff5a20" : "#3ab0ff").lerp(new THREE.Color(u < 0.5 ? "#ffb040" : "#8ad8ff"), Math.sin(u * Math.PI * 2) * 0.5 + 0.5); for (let j = 0; j < rad; j++) { const k = (i * rad + j) * 3; if (k + 2 < c.length) { c[k] = col.r; c[k + 1] = col.g; c[k + 2] = col.b; } } } tube.setAttribute("color", new THREE.BufferAttribute(c, 3)); }
  W.tube = mesh(tube, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: GRAD, emissive: "#000000" }), W.cab);
  W.tube.material.emissive = new THREE.Color("#201008");
  cyl(W.cab, 0.25, 0.28, 0.4, "#3a4450", 0.35, 0.22, -0.75); // Kompressor
  box(W.cab, 0.12, 0.12, 0.12, "#e8c84a", 0.6, 1.0, -0.4); // Ventil
  W.gas = Array.from({ length: 40 }, (_, i) => { const s = sph(W.cab, 0.05, T("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.6 }), 0, 0, 0); s.castShadow = false; s.userData.i = i; return s; });
  W.waves = Array.from({ length: 12 }, (_, i) => { const s = sph(W.cab, 0.06, T("#ffb060", { transparent: true, opacity: 0.45, emissive: "#ff6020", emissiveIntensity: 0.9 }), 0, 0, 0); s.castShadow = false; s.userData.i = i; return s; });
  W.snowIn = Array.from({ length: 14 }, (_, i) => { const s = sph(W.cab, 0.03, T("#ffffff", { emissive: "#cfefff", emissiveIntensity: 0.6 }), 0, 0, 0); s.castShadow = false; s.userData.i = i; return s; });
  W.cab.position.set(0, 0, 0);
  return W;
};
