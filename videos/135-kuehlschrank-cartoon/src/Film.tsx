// Video 135 „Wie DU den Kühlschrank erfunden hast“ – Cartoon-Short (2D-Figur im 3D-Cartoon-Set, three.js in Remotion).
// Zeit kommt aus der Stimme (assets/voice/words.json): jeder Satz (seg) = ein Shot, Ereignisse auf Wörtern.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, staticFile, useCurrentFrame, Img, delayRender, continueRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Pen, bodyFront, Outfit, ExprIn, FrontOpts } from "./toon";
import { buildWorld, canvasTex, V, KITCHEN, LAKE, CELLAR, LAB, LOOP } from "./world";
import WORDS from "../assets/voice/words.json";
import { makePov, placePov } from "../../_cartoon/kit";

export const FPS = 30;
type Wd = { w: string; s: number; e: number; seg: number };
const WS = WORDS as Wd[];
const NSEG = Math.max(...WS.map((w) => w.seg)) + 1;
const norm = (s: string) => s.toLowerCase().replace(/[^a-zäöüß0-9]/g, "");
const segW = (k: number) => WS.filter((w) => w.seg === k);
export const S = Array.from({ length: NSEG + 1 }, (_, k) => (k < NSEG ? Math.max(0, segW(k)[0].s - 0.08) : WS[WS.length - 1].e + 0.6));
/** Zeit (s), zu der in Satz k das n-te Wort beginnt, das mit `p` anfängt */
const W = (k: number, p: string, n = 0) => { const l = segW(k).filter((w) => norm(w.w).startsWith(norm(p))); return (l[n] ?? l[0] ?? segW(k)[0]).s; };
export const END = S[NSEG];
export const TOTAL = Math.ceil(END * FPS);
const cl = (x: number) => Math.max(0, Math.min(1, x));
const sm = (a: number, b: number, t: number) => { const u = cl((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const pop = (t: number, t0: number, d = 0.35) => { const u = cl((t - t0) / d); return u <= 0 ? 0 : u >= 1 ? 1 : 1 + Math.sin(u * Math.PI) * 0.25 - (1 - u) * 0.6; };
const segAt = (t: number) => { let k = 0; for (let i = 0; i < NSEG; i++) if (t >= S[i]) k = i; return k; };

// ---------------- Figur ----------------
const DU: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", build: "kid", hat: "hair", hair: "#5a3420" };
const DUW: Outfit = { ...DU, jacket: "#3a7ad8", hat: "cap", cap: "#e2453c", scarf: "#e2453c" };
const SU = 0.00216;
class Card {
  cv = document.createElement("canvas"); tex: THREE.CanvasTexture; mesh: THREE.Mesh;
  constructor(parent: THREE.Object3D, w: number, h: number, geo: THREE.BufferGeometry) {
    this.cv.width = w; this.cv.height = h; this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: this.tex, alphaTest: 0.4, side: THREE.DoubleSide, transparent: false }));
    this.mesh.renderOrder = 2; parent.add(this.mesh);
  }
  draw(k: number, f: (g: CanvasRenderingContext2D) => void) { const g = this.cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); g.setTransform(k, 0, 0, k, 0, 0); f(g); this.tex.needsUpdate = true; }
}
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
// Effekt-Bildchen (Glühbirne, Stinkwolke, Schweiß, Wind, Fragezeichen)
const FXD: Record<string, (g: CanvasRenderingContext2D, t: number) => void> = {
  bulb: (g, t) => { g.lineWidth = 14; g.strokeStyle = "#241726"; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r0 = 170, r1 = 205 + 15 * Math.sin(t * 9 + i); g.beginPath(); g.moveTo(256 + Math.cos(a) * r0, 230 + Math.sin(a) * r0); g.lineTo(256 + Math.cos(a) * r1, 230 + Math.sin(a) * r1); g.stroke(); }
    g.fillStyle = "#ffe14a"; g.beginPath(); g.arc(256, 220, 120, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#9aa8b8"; g.fillRect(206, 330, 100, 70); g.strokeRect(206, 330, 100, 70); g.fillStyle = "#fff8c8"; g.beginPath(); g.arc(215, 180, 34, 0, 7); g.fill(); },
  stink: (g, t) => { g.lineCap = "round"; for (let i = 0; i < 3; i++) { g.lineWidth = 26; g.strokeStyle = "#241726"; const x = 150 + i * 105; g.beginPath(); for (let y = 0; y <= 340; y += 10) g.lineTo(x + 26 * Math.sin(y * 0.03 + t * 6 + i), 470 - y); g.stroke(); g.lineWidth = 14; g.strokeStyle = "#8ad84a"; g.stroke(); } },
  sweat: (g, t) => { for (let i = 0; i < 3; i++) { const y = ((t * 1.2 + i / 3) % 1) * 160; const x = [120, 400, 300][i]; g.fillStyle = "#6ac8ff"; g.strokeStyle = "#241726"; g.lineWidth = 10; g.beginPath(); g.moveTo(x, 150 + y); g.quadraticCurveTo(x + 40, 230 + y, x, 250 + y); g.quadraticCurveTo(x - 40, 230 + y, x, 150 + y); g.fill(); g.stroke(); } },
  wind: (g, t) => { g.lineCap = "round"; g.lineWidth = 16; g.strokeStyle = "#ffffff"; for (let i = 0; i < 4; i++) { const o = ((t * 1.4 + i * 0.27) % 1) * 300; g.beginPath(); g.moveTo(30 + o, 120 + i * 90); g.bezierCurveTo(130 + o, 90 + i * 90, 200 + o, 150 + i * 90, 260 + o, 120 + i * 90); g.stroke(); } },
  q: (g) => { g.font = "380px 'Lilita One'"; g.textAlign = "center"; g.lineWidth = 26; g.strokeStyle = "#241726"; g.strokeText("?", 256, 380); g.fillStyle = "#ffe14a"; g.fillText("?", 256, 380); },
  shiver: (g, t) => { g.lineCap = "round"; g.lineWidth = 14; g.strokeStyle = "#8ad8ff"; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = 256 + s * (170 + i * 40) + Math.sin(t * 40) * 6; g.beginPath(); g.moveTo(x, 200 + i * 30); g.lineTo(x + s * 30, 230 + i * 30); g.stroke(); } },
};

// ---------------- Kamera ----------------
type K = [number, number, number];
type Shot = { pos: K[]; look: K[]; fov?: number };
const lerpK = (a: K[], u: number): THREE.Vector3 => { if (a.length === 1) return V(...a[0]); const n = a.length - 1, i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i; return V(...a[i]).lerp(V(...a[i + 1]), f); };
const add = (o: THREE.Vector3, k: K): K => [o.x + k[0], o.y + k[1], o.z + k[2]];
const kk = (o: THREE.Vector3, ...ks: K[]) => ks.map((k) => add(o, k));
const DUK = V(0.2, 0, -0.35), DUL = V(-0.3, 0, 0.55), DUC = V(0.4, -1.5, -0.2), DUB = V(-0.2, 0, -0.55);
const HEAD = (o: THREE.Vector3, d: THREE.Vector3, h = 1.25): K => [o.x + d.x, o.y + d.y + h, o.z + d.z];
const SHOTS: Shot[] = [
  { pos: kk(KITCHEN, [3.4, 2.6, 5.4], [0.9, 1.3, 2.9]), look: kk(KITCHEN, [0.6, 1.3, -1.2], [0.2, 0.8, -0.35]) },  // 0 Hook: saure Milch
  { pos: kk(KITCHEN, [-1.8, 1.9, 3.6], [-1.2, 1.7, 3.1]), look: kk(KITCHEN, [0.2, 1.0, -0.6]) },                              // 1 Frage
  { pos: kk(KITCHEN, [0.6, 0.7, 2.9], [0.4, 0.8, 2.6]), look: kk(KITCHEN, [0.2, 0.9, -0.35]) },  // 2 gleich
  { pos: kk(KITCHEN, [1.6, 1.5, 0.4], [1.3, 1.25, 0.0]), look: kk(KITCHEN, [1.0, 0.85, -0.9]) },                              // 3 Bakterien
  { pos: kk(LAKE, [2.6, 1.9, 4.4], [4.2, 2.4, 4.6]), look: kk(LAKE, [0.2, 0.6, 0.0], [3.0, 0.5, -0.8]) },                     // 4 Eis sägen + schleppen
  { pos: kk(CELLAR, [1.8, 0.6, 7.6], [0.6, 0.2, 6.2]), look: kk(CELLAR, [0, 0.4, -1.0], [0, -0.6, -1.0]) },                  // 5 Eiskeller
  { pos: kk(LAB, [-0.1, 1.12, -0.3], [-0.15, 1.1, -0.38]), look: kk(LAB, [-0.7, 0.8, -1.0]), fov: 62 },  // 6 EGO: Salz streuen
  { pos: kk(LAB, [0.9, 1.4, 2.4], [0.6, 1.35, 2.1]), look: kk(LAB, [-0.2, 1.0, -0.9]) },  // 7 minus 20
  { pos: kk(LAB, [1.8, 1.4, 2.6], [1.4, 1.3, 2.3]), look: kk(LAB, [0.6, 0.9, -0.8]) },  // 8 Speiseeis (dann Keller leer)
  { pos: kk(LAB, [-0.8, 1.3, 2.8], [-1.1, 1.2, 2.4]), look: kk(LAB, [-1.6, 0.8, -0.3]) },  // 9 Schweiß
  { pos: kk(LAB, [0.5, 1.12, -0.38], [0.52, 1.1, -0.45]), look: kk(LAB, [0.95, 0.85, -1.05]), fov: 62 },  // 10 EGO: verdampfen
  { pos: kk(LAB, [4.6, 1.5, 2.6], [4.2, 1.4, 2.3]), look: kk(LAB, [2.9, 0.8, -0.8]) },  // 11 Kompressor
  { pos: kk(LOOP, [-2.4, 1.8, -2.6], [-2.0, 1.7, -2.5]), look: kk(LOOP, [-0.4, 1.0, -0.4]) },  // 12 hinten warm
  { pos: kk(LOOP, [3.4, 2.2, 3.4], [4.0, 2.0, 0.4], [3.2, 1.9, -2.2]), look: kk(LOOP, [0, 1.3, 0]) },  // 13 Kreislauf
  { pos: kk(KITCHEN, [0.2, 1.5, 2.4], [-0.2, 1.35, 2.1]), look: kk(KITCHEN, [-1.0, 0.95, -1.4]) },  // 14 geschafft
  { pos: kk(KITCHEN, [0.6, 1.2, 2.9], [0.5, 1.15, 2.6]), look: kk(KITCHEN, [0.2, 0.8, -0.35]) },  // 15 Kommentar
  { pos: kk(KITCHEN, [0.5, 1.15, 2.6], [3.4, 2.6, 5.4]), look: kk(KITCHEN, [0.2, 0.8, -0.35], [0.6, 1.3, -1.2]) },  // 16 Outro → Hook
];
const ENV: Record<string, { bg: string; hemi: number; sun: number; sunC: string; sky: string; ground: string; fog: number }> = {
  kitchen: { bg: "#ffd9a0", hemi: 1.5, sun: 2.4, sunC: "#ffe8c0", sky: "#fff2d8", ground: "#c89a6a", fog: 0.02 },
  lake: { bg: "#bcd8f0", hemi: 1.6, sun: 2.0, sunC: "#eaf4ff", sky: "#e8f4ff", ground: "#a8c0d8", fog: 0.025 },
  cellar: { bg: "#8ad0f4", hemi: 1.2, sun: 2.4, sunC: "#fff2d0", sky: "#fff4e0", ground: "#6a4a30", fog: 0.0 },
  lab: { bg: "#3a5a7a", hemi: 1.5, sun: 2.0, sunC: "#fff4e8", sky: "#e8f0ff", ground: "#8a6a4a", fog: 0.0 },
  loop: { bg: "#ffd9a0", hemi: 1.5, sun: 2.2, sunC: "#fff0d8", sky: "#fff2d8", ground: "#c8a888", fog: 0.0 },
};
const SETK = ["kitchen", "kitchen", "kitchen", "kitchen", "lake", "cellar", "lab", "lab", "lab", "lab", "lab", "lab", "loop", "loop", "kitchen", "kitchen", "kitchen"];

const Inner: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const { camera, scene, gl } = useThree();
  const w = useMemo(() => {
    const W = buildWorld();
    const hemi = new THREE.HemisphereLight("#fff", "#888", 1.4); W.root.add(hemi);
    const sun = new THREE.DirectionalLight("#fff", 2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
    const sc = sun.shadow.camera as THREE.OrthographicCamera; sc.left = -6; sc.right = 6; sc.top = 6; sc.bottom = -6; sc.near = 0.5; sc.far = 40; W.root.add(sun); W.root.add(sun.target);
    const du = new Card(W.root, 900, 1500, BODY); du.mesh.castShadow = true; du.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: du.tex, alphaTest: 0.4 });
    const fx = new Card(W.root, 512, 512, new THREE.PlaneGeometry(1, 1));
    const blob = new THREE.Mesh(new THREE.CircleGeometry(0.32, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.18, depthWrite: false })); W.root.add(blob);
    const conf = Array.from({ length: 50 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.1), new THREE.MeshBasicMaterial({ color: ["#ffe14a", "#ff4a8a", "#4ad8ff", "#7aff6a", "#c88aff"][i % 5], side: THREE.DoubleSide })); W.root.add(m); return m; });
    return { ...W, hemi, sun, du, fx, blob, conf };
  }, []);
  useMemo(() => { gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; }, [gl]);
  const k = segAt(t), lt = t - S[k], d = S[k + 1] - S[k], u = sm(0, d, lt) * 0.9 + cl(lt / d) * 0.1;
  // ---- Set + Licht ----
  const env = ENV[k === 8 && t >= W(8, "Aber") ? "cellar" : SETK[k]];
  scene.background = new THREE.Color(env.bg); scene.fog = env.fog ? new THREE.FogExp2(env.bg, env.fog) : null;
  w.hemi.color.set(env.sky); w.hemi.groundColor.set(env.ground); w.hemi.intensity = env.hemi; w.sun.color.set(env.sunC); w.sun.intensity = env.sun;
  // ---- Kamera ----
  let sh = SHOTS[k];
  if (k === 8 && t >= W(8, "Aber")) sh = { pos: kk(CELLAR, [-1.4, 0.3, 5.8], [-0.8, 0.0, 5.0]), look: kk(CELLAR, [0, -0.6, -1.0]) };
  const uu = k === 8 && t >= W(8, "Aber") ? sm(W(8, "Aber"), S[9], t) : u;
  const cp = lerpK(sh.pos, uu), cq = lerpK(sh.look, uu);
  const cam = camera as THREE.PerspectiveCamera; cam.fov = sh.fov ?? 42; cam.near = 0.1; cam.far = 300; cam.updateProjectionMatrix();
  cam.position.copy(cp); cam.lookAt(cq);
  const focus = cq.clone(); w.sun.position.copy(focus).add(V(3, 7, 5)); w.sun.target.position.copy(focus);
  // ---- Requisiten pro Shot ----
  w.fridge.visible = k >= 14; w.door.rotation.y = k === 14 ? -1.9 * sm(W(14, "Du"), W(14, "Du") + 0.8, t) : 0;
  const open = k === 14 ? sm(W(14, "Du"), W(14, "Du") + 0.8, t) : 0; w.fridgeL.intensity = 4 * open;
  w.mist.forEach((m: THREE.Mesh) => { const i = m.userData.i, p = ((t * 0.5 + i / 14) % 1); m.visible = open > 0.3; m.position.set(-0.2 + Math.sin(i * 2.1) * 0.3, 0.3 + Math.cos(i) * 0.6 + p * 0.3, 0.45 + p * 0.6); m.scale.setScalar(0.6 + p); (m.material as THREE.MeshToonMaterial).opacity = 0.25 * (1 - p); });
  const grow = k === 3 ? sm(W(3, "Bakterien"), W(3, "Also"), t) : k < 3 ? 0.15 : 0;
  w.bact.forEach((b: THREE.Mesh, i: number) => { b.visible = grow > b.userData.t * 0.9; b.scale.setScalar(0.6 + grow * 1.4 + 0.15 * Math.sin(t * 5 + i)); });
  w.meat.visible = k <= 3; w.milk.visible = true;
  // See: sägen, Block heben, schleppen
  const saw = k === 4 ? cl((t - W(4, "sägst")) / 0.2) * (t < W(4, "schleppst") ? 1 : 0) : 0, drag = k === 4 ? sm(W(4, "schleppst"), W(4, "Stroh"), t) : 0;
  const rise = k === 4 ? sm(W(4, "Eis") + 0.3, W(4, "schleppst"), t) : 0;
  w.saw.visible = k === 4 && t < W(4, "schleppst"); w.saw.position.copy(LAKE).add(V(0.6 + Math.sin(t * 14) * 0.18 * saw, 0.5, 0.42)); w.saw.rotation.z = -0.3;
  const sled = V(0.6 + drag * 4.4, 0, 0.0 - drag * 1.0); w.sled.position.copy(sled); w.sled.visible = k === 4 && t >= W(4, "schleppst") - 0.4;
  w.ice.position.set(sled.x, 0.22 + rise * 0.0 + (t >= W(4, "schleppst") ? 0.15 : -0.2 + rise * 0.2), sled.z); w.ice.visible = k >= 4 || k < 0;
  w.flakes.forEach((s: THREE.Mesh) => { const [x, y, z] = s.userData.o; s.position.set(x, 6 - ((y + t * 0.6) % 6), z + Math.sin(t + x) * 0.2); });
  // Keller: Eis bleibt bis in den Sommer – in Satz 8 („irgendwann weg") ist es leer
  const gone = k === 8 && t >= W(8, "Aber") ? sm(W(8, "Aber"), W(8, "weg"), t) : 0;
  w.cIce.forEach((b: THREE.Mesh, i: number) => { b.scale.setScalar(Math.max(0.001, 1 - cl(gone * 1.6 - i * 0.12))); });
  // Labor: Salz, Thermometer, Eis, Dampf, Frost, Kompressor
  const salt = k === 6 ? cl((t - W(6, "Salz")) / 0.3) : 0;
  w.shaker.visible = k === 6 || k === 7; w.shaker.position.copy(LAB).add(V(-1.05, 1.62 + Math.sin(t * 18) * 0.03 * salt, -1.3)); w.shaker.rotation.z = 2.4 * salt;
  w.salt.forEach((s: THREE.Mesh) => { const i = s.userData.i, p = (t * 1.5 + i / 30) % 1; s.visible = salt > 0.5 && k === 6; s.position.set(0.12 + Math.sin(i * 1.7) * 0.05, 0.62 - p * 0.3, Math.cos(i * 2.3) * 0.05); });
  const cold = k === 7 ? sm(W(7, "schmilzt"), W(7, "minus"), t) : k > 7 ? 1 : 0;
  w.thermIn.scale.y = 0.55 - 0.47 * cold; w.therm.visible = k >= 6 && k <= 8;
  w.bIce.forEach((b: THREE.Mesh) => b.scale.setScalar(1 - 0.35 * cold));
  w.icecream.visible = k === 8; w.icecream.scale.setScalar(Math.max(0.01, k === 8 ? pop(t, W(8, "Speiseeis") - 0.1) : 0));
  const evap = k === 10 ? sm(W(10, "verdampfen"), W(10, "Und"), t) : 0, freeze = k === 10 ? sm(W(10, "friert"), W(10, "friert") + 1.0, t) : k > 10 ? 1 : 0;
  w.flask.visible = w.glass.visible = k >= 9 && k <= 10; w.flaskIn.scale.set(1, Math.max(0.05, 0.6 - 0.45 * evap), 1);
  w.vapor.forEach((s: THREE.Mesh) => { const i = s.userData.i, p = (t * 0.7 + i / 16) % 1; s.visible = evap > 0.05 && k === 10; s.position.set(Math.sin(i * 1.3 + t) * 0.08 * p, 0.6 + p * 0.8, Math.cos(i * 1.9) * 0.05); s.scale.setScalar(0.5 + p * 1.5); (s.material as THREE.MeshToonMaterial).opacity = 0.5 * (1 - p); });
  (w.water.material as THREE.MeshToonMaterial).color.set(new THREE.Color("#4aa8f0").lerp(new THREE.Color("#eaf8ff"), freeze));
  w.frost.forEach((s: THREE.Mesh, i: number) => s.scale.setScalar(Math.max(0.001, cl(freeze * 1.5 - i * 0.04))));
  const pump = k === 11 ? cl((t - W(11, "Kompressor")) / 0.3) : 0, hot = k === 11 ? sm(W(11, "heiß") - 0.6, W(11, "heiß") + 0.3, t) : 0;
  w.comp.visible = k === 11 || k === 9 || k === 10; const py = Math.abs(Math.sin(t * 5)) * 0.35 * pump;
  w.piston.position.y = 1.2 - py; w.handle.position.y = 1.6 - py;
  (w.pipeHot.material as THREE.MeshToonMaterial).emissiveIntensity = 1.2 * hot;
  w.heat.forEach((s: THREE.Mesh) => { const i = s.userData.i, p = (t * 0.8 + i / 10) % 1; s.visible = hot > 0.3; s.position.set(1.2 + Math.sin(i * 2 + t * 3) * 0.08, 0.8 + p * 1.2, -0.2); s.scale.setScalar(0.6 + p); });
  // Kreislauf: Gasteilchen laufen im Kreis (rot = heiß, blau = kalt)
  w.gas.forEach((s: THREE.Mesh) => { const i = s.userData.i, p = (t * 0.12 + i / 40) % 1; s.position.copy(w.curve.getPointAt(p)); (s.material as THREE.MeshToonMaterial).emissive.set(p < 0.5 ? "#ff6a30" : "#4ac0ff"); });
  w.waves.forEach((s: THREE.Mesh) => { const i = s.userData.i, p = (t * 0.6 + i / 12) % 1; s.position.set(-0.5 + (i % 4) * 0.33, 0.9 + p * 1.6, -0.95 - p * 0.3); s.scale.setScalar(0.5 + p); });
  w.snowIn.forEach((s: THREE.Mesh) => { const i = s.userData.i; s.position.set(Math.sin(i * 1.3) * 0.5, 1.85 + Math.cos(i * 2.1) * 0.25 + Math.sin(t * 2 + i) * 0.03, Math.cos(i * 0.7) * 0.35); });
  // Konfetti
  w.conf.forEach((m: THREE.Mesh, i: number) => { const on = k === 14 && t > W(14, "Kühlschrank"); m.visible = on; if (!on) return; const p = ((t - W(14, "Kühlschrank")) * 0.35 + (i * 0.618) % 1) % 1; m.position.copy(KITCHEN).add(V(-1.2 + Math.sin(i * 3.7) * 1.6, 2.6 - p * 2.6, -0.6 + Math.cos(i * 2.1) * 1.0)); m.rotation.set(t * 4 + i, t * 3 + i * 0.5, 0); });
  // ---- DU ----
  let base = KITCHEN.clone().add(DUK), o: Outfit = DU, expr: ExprIn = "neutral", opts: FrontOpts = { mode: "stand" }, fx = "", fxPos = V(0, 0, 0), fxS = 0.45, hide = false;
  const aber8 = k === 8 && t >= W(8, "Aber");
  if (k === 0) { expr = t > W(0, "sauer") ? "disgust" : "puzzled"; opts = { mode: "stand", prop: "cup", reach: 0.45 * sm(S[0] + 0.2, W(0, "sauer"), t) }; if (t > W(0, "sauer")) { fx = "stink"; fxPos = V(0.34, 1.2, 0.08); fxS = 0.4; } if (t > W(0, "Sommer")) { fx = "sweat"; fxPos = V(0, 1.55, 0.05); fxS = 0.55; } }
  if (k === 1) { expr = "puzzled"; opts = { mode: "stand", arm: "chest" }; fx = "q"; fxPos = V(0.32, 1.75, 0); fxS = 0.4 * pop(t, S[1] + 0.2); }
  if (k === 2) { expr = "idea"; opts = { mode: "stand", arm: "up", armK: sm(S[2], S[2] + 0.3, t) }; fx = "bulb"; fxPos = V(0, 1.95, 0); fxS = 0.5 * pop(t, S[2] + 0.1); }
  if (k === 3) { base = KITCHEN.clone().add(V(0.25, 0, -0.75)); expr = grow > 0.4 ? "disgust" : "worried"; opts = { mode: "stand", arm: "point" }; }
  if (k === 4) { o = DUW; const walk = t >= W(4, "schleppst"); base = LAKE.clone().add(walk ? V(sled.x + 1.0, 0, sled.z + 0.15) : V(0.6, 0, 0.75)); expr = walk ? "determined" : "determined"; opts = walk ? { mode: "stroll", phase: t * 1.6, arm: "reach" } : { mode: "stand", arm: "reach", lean: 8 * Math.sin(t * 14) * saw }; }
  if (k === 5) { o = DU; base = CELLAR.clone().add(DUC); expr = "delighted"; opts = { mode: "stand", arm: "hips" }; }
  if (k === 6) { base = LAB.clone().add(DUB); expr = "plotting"; opts = { mode: "stand", arm: "reach" }; }
  if (k === 7) { base = LAB.clone().add(V(0.1, 0, -0.55)); expr = cold > 0.6 ? "alarmed" : "awe"; opts = { mode: "stand", arm: "chest" }; if (cold > 0.6) { fx = "shiver"; fxPos = V(0, 1.3, 0.05); fxS = 0.7; } }
  if (k === 8 && !aber8) { base = LAB.clone().add(V(0.9, 0, -0.6)); expr = "delighted"; opts = { mode: "stand", prop: "icecream", reach: 0.6 }; }
  if (aber8) { base = CELLAR.clone().add(DUC); expr = "sad"; opts = { mode: "stand", arm: "shrug" }; }
  if (k === 9) { base = LAB.clone().add(V(-1.6, 0, -0.2)); const cool = sm(W(9, "kühl") - 0.5, W(9, "kühl"), t); expr = cool > 0.5 ? "relief" : "tired"; opts = { mode: "stand" }; fx = cool > 0.5 ? "wind" : "sweat"; fxPos = cool > 0.5 ? V(-0.4, 1.2, 0.1) : V(0, 1.55, 0.05); fxS = 0.6; }
  if (k === 10) { base = LAB.clone().add(V(0.55, 0, -0.6)); expr = freeze > 0.3 ? "awe" : "thinking"; opts = { mode: "stand", arm: freeze > 0.3 ? "up" : "chest", armK: 1 }; }
  if (k === 11) { base = LAB.clone().add(V(2.6, 0, -0.55)); expr = hot > 0.5 ? "alarmed" : "determined"; opts = { mode: "stand", arm: "reach", lean: 6 * Math.sin(t * 10) * pump }; }
  if (k === 12) { base = LOOP.clone().add(V(-1.2, 0, 0.4)); expr = "alarmed"; opts = { mode: "stand", arm: "point" }; fx = "sweat"; fxPos = V(0, 1.55, 0.05); }
  if (k === 13 || k === 6 || k === 10) { hide = true; }
  if (k === 14) { base = KITCHEN.clone().add(V(-1.4, 0, -1.15)); expr = open > 0.5 ? "delighted" : "determined"; opts = { mode: "stand", arm: open > 0.5 ? "up" : "reach", armK: 1 }; }
  if (k === 15) { expr = "thinking"; opts = { mode: "stand", arm: "chest" }; fx = "q"; fxPos = V(0.32, 1.75, 0); fxS = 0.35 * pop(t, S[15] + 0.3); }
  if (k === 16) { expr = "delighted"; opts = { mode: "stand", wave: Math.sin(t * 9) * 0.5 + 0.5 }; }
  const blink = (t % 3.1) < 0.1;
  w.du.mesh.visible = !hide; w.du.mesh.position.copy(base);
  w.du.mesh.rotation.set(0, Math.atan2(cp.x - base.x, cp.z - base.z), 0);
  w.du.draw(1.5, (g) => bodyFront(new Pen(g), o, { ...opts, expr, blink, seed: 3, light: -0.6 }));
  w.blob.visible = !hide; w.blob.position.set(base.x, base.y + 0.012, base.z);
  w.fx.mesh.visible = !!fx && !hide && fxS > 0.01;
  if (fx) { w.fx.draw(1, (g) => FXD[fx](g, t)); w.fx.mesh.position.copy(base).add(fxPos); w.fx.mesh.scale.setScalar(Math.max(0.001, fxS)); w.fx.mesh.quaternion.copy(cam.quaternion); }
  if (!w.pov) w.pov = makePov(w.root); placePov(w.pov, cp, cq, t, k === 6 || k === 10, k === 6 ? 0.6 + 0.2 * Math.sin(t * 8) : 0.3);
  return <primitive object={w.root} dispose={null} />;
};

// ---------------- Overlays (Titel, Stufen, Labels, Kommentar, Outro) ----------------
const font = `@font-face { font-family: "Lilita One"; src: url(${staticFile("LilitaFull.woff2")}) format("woff2"); } @font-face { font-family: "Emoji"; src: url(${staticFile("NotoColorEmoji.ttf")}); }`;
const txt = (size: number, col = "#ffffff", stroke = 16): React.CSSProperties => ({ fontFamily: "'Lilita One', 'Emoji'", fontSize: size, color: col, WebkitTextStroke: `${stroke}px #241726`, paintOrder: "stroke fill", textShadow: "0 8px 0 #241726", lineHeight: 1.05, textAlign: "center" });
const Pop: React.FC<{ t: number; a: number; b: number; top: number; children: React.ReactNode; rot?: number }> = ({ t, a, b, top, children, rot = -2 }) => {
  if (t < a || t > b) return null; const s = pop(t, a, 0.3) * (t > b - 0.25 ? cl((b - t) / 0.25) : 1);
  return <div style={{ position: "absolute", left: 60, right: 60, top, display: "flex", justifyContent: "center", transform: `scale(${s}) rotate(${rot}deg)` }}>{children}</div>;
};
const Chip: React.FC<{ n: number; label: string }> = ({ n, label }) => (
  <div style={{ background: "#2a7ab8", border: "10px solid #241726", borderRadius: 30, padding: "6px 34px 14px", boxShadow: "0 10px 0 #241726", ...txt(78, "#fff", 0), textShadow: "none" }}>Stufe {n}<span style={{ color: "#ffe14a" }}> · {label}</span></div>
);
const Overlays: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <style>{font}</style>
      <Pop t={t} a={-1} b={S[1]} top={330}><div style={txt(100, "#ffffff")}>Deine Milch ist<br /><span style={{ color: "#8ad84a" }}>schon wieder sauer</span> 🤢</div></Pop>
      <Pop t={t} a={S[1]} b={S[2]} top={460}><div style={txt(92, "#ffe14a")}>Wie hat man den<br /><span style={{ color: "#6ad8ff" }}>Kühlschrank</span> erfunden? 🧊</div></Pop>
      <Pop t={t} a={S[2]} b={S[3]} top={510} rot={2}><div style={txt(84)}>Gleich: Du erfindest<br />ihn <span style={{ color: "#ffe14a" }}>selbst</span> 👀</div></Pop>
      <Pop t={t} a={S[3]} b={S[3] + 2.4} top={450}><Chip n={1} label="kalt halten" /></Pop>
      <Pop t={t} a={S[5] + 0.2} b={S[6]} top={460}><div style={txt(96, "#ffe14a")}>Eiskeller 🧊</div></Pop>
      <Pop t={t} a={S[6]} b={S[6] + 2.4} top={450}><Chip n={2} label="Eis + Salz" /></Pop>
      <Pop t={t} a={W(7, "minus")} b={S[8]} top={470}><div style={txt(130, "#6ad8ff")}>−20 °C ❄️</div></Pop>
      <Pop t={t} a={S[9]} b={S[9] + 2.4} top={450}><Chip n={3} label="verdampfen" /></Pop>
      <Pop t={t} a={W(10, "friert")} b={S[11]} top={470}><div style={txt(96, "#ffffff")}>Wasser friert! 🥶</div></Pop>
      <Pop t={t} a={S[11]} b={S[11] + 2.4} top={450}><Chip n={4} label="Kompressor" /></Pop>
      <Pop t={t} a={W(11, "heiß")} b={S[12]} top={470}><div style={txt(110, "#ff7a3a")}>heiß 🔥</div></Pop>
      <Pop t={t} a={S[12] + 0.2} b={S[13]} top={470}><div style={txt(96, "#ff7a3a")}>hinten warm 🔥</div></Pop>
      <Pop t={t} a={W(13, "eiskalt")} b={S[14]} top={470}><div style={txt(110, "#6ad8ff")}>innen eiskalt ❄️</div></Pop>
      <Pop t={t} a={W(14, "Kühlschrank")} b={S[15]} top={450}><div style={txt(100, "#ffe14a")}>Erfunden! 🎉</div></Pop>
      <Pop t={t} a={S[15]} b={S[16]} top={450}><div style={{ background: "#ffffff", border: "10px solid #241726", borderRadius: 34, padding: "18px 40px 26px", boxShadow: "0 12px 0 #241726", ...txt(70, "#241726", 0), textShadow: "none" }}>Was soll ich als Nächstes<br />erfinden? 💬</div></Pop>
      <Pop t={t} a={S[16]} b={END} top={470}><div style={{ background: "#e2453c", border: "10px solid #241726", borderRadius: 34, padding: "14px 40px 22px", boxShadow: "0 12px 0 #241726", ...txt(74, "#ffffff", 0), textShadow: "none" }}>Folgen für mehr ➕</div></Pop>
    </AbsoluteFill>
  );
};

// Schrift laden, bevor die Welt Schilder zeichnet
export const Film: React.FC = () => {
  const [ready, setReady] = React.useState(false); const [h] = React.useState(() => delayRender("font"));
  React.useEffect(() => { new FontFace("Lilita One", `url(${staticFile("LilitaFull.woff2")})`).load().then((f) => { document.fonts.add(f); setReady(true); continueRender(h); }); }, []);
  return (
  <AbsoluteFill style={{ background: "#ffd9a0" }}>
    {ready ? <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 42, near: 0.1, far: 300 }} gl={{ antialias: true }}><Inner /></ThreeCanvas> : null}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 65% at 50% 48%, rgba(0,0,0,0) 60%, rgba(30,15,30,0.28) 100%)" }} />
    <Overlays />
  </AbsoluteFill>);
};
void Img;
