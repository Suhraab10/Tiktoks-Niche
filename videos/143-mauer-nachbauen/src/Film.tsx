// Video 143 „Chinesische Mauer heute nachbauen“: Mauer über Hügeln → Karte Berlin–Peking → 6–8 m, fünf Pferde nebeneinander
// → früher 1 Mio. Menschen, 200 Jahre (Ego: Korb tragen) → heute Maschinen → 370 Mio. m³ = 100+ Pyramiden → Staudamm-Vergleich
// → 40.000 Leute: 200+ Jahre → 1 Mio.: ~9 Jahre (Ego: im Bagger). Grobe Schätzung, so auch im Text gesagt.
import React from "react";
import * as THREE from "three";
import { Shell, makeTime, subCut, Num, droneHop, shock, react, V, T, box, cyl, sph, cone, group, sign, glowMat, canvasTex, rnd, path, off, shotU, sm, pop, Pop, Box, Stamp, txt, useT, KIRO, Frame, Act, FxA, Env, K3, Outfit, makePov, placePov } from "../../_cartoon/kit";
import WORDS from "../assets/voice/words.json";
const { S, W, segAt, END, TOTAL } = makeTime(WORDS);
const TC = W(5, "Million"); // Schock-Frame 0: Höhepunkt des Videos
export { TOTAL };

const MING: Outfit = { jacket: "#3a5a8a", pants: "#2a3a5a", boots: "#2a1a1a", build: "adult", hat: "cap", cap: "#c8a050", skin: "#e8c090" };
const BUILDER: Outfit = { jacket: "#f08a2c", pants: "#2a4a7a", boots: "#3a2a1a", build: "adult", hat: "cap", cap: "#f2c418" };
const basket = () => canvasTex(300, 220, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#8a8a92"; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(70 + (i % 3) * 80, 70 + Math.floor(i / 3) * 40, 36, 0, 7); g.fill(); }
  g.fillStyle = "#b8864a"; g.beginPath(); g.moveTo(10, 90); g.lineTo(290, 90); g.lineTo(250, 210); g.lineTo(50, 210); g.closePath(); g.fill(); g.strokeStyle = "#8a5a2a"; g.lineWidth = 6; for (let y = 110; y < 210; y += 22) { g.beginPath(); g.moveTo(20, y); g.lineTo(280, y); g.stroke(); } });
const mapTex = () => canvasTex(1024, 512, (g, w, h) => { g.fillStyle = "#4a9ad8"; g.fillRect(0, 0, w, h); g.fillStyle = "#8ac86a"; g.beginPath(); g.moveTo(60, 120); g.bezierCurveTo(200, 40, 600, 30, 980, 110); g.lineTo(990, 380); g.bezierCurveTo(800, 460, 500, 430, 300, 400); g.bezierCurveTo(150, 380, 50, 300, 60, 120); g.fill();
  g.fillStyle = "#241726"; g.font = "44px 'Lilita One'"; g.fillText("Berlin", 120, 200); g.fillText("Peking", 830, 250); });

const HILLS = V(0, 0, 0), MAP = V(100, 0, 0), TOP = V(200, 0, 0), DAM = V(300, 0, 0), PYR = V(400, 0, 0);
const wallX = (x: number) => Math.sin(x * 0.18) * 3 + Math.sin(x * 0.05) * 6;
const hillY = (x: number, z: number) => 1.6 * Math.sin(x * 0.12 + 1) * Math.cos(z * 0.1) + 1.2 * Math.sin(x * 0.05);
const build = () => {
  const root = new THREE.Group(); const w: any = { root };
  // ---------- Hügel mit Mauer ----------
  const Hl = group(root, 0, 0, 0); { const geo = new THREE.PlaneGeometry(200, 200, 80, 80); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hillY(p.getX(i), p.getZ(i)) - 0.2); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, T("#6aa84a")); m.receiveShadow = true; Hl.add(m); }
  const stone = T("#b8a888"), stoneD = T("#9a8a6a");
  w.segs = []; for (let i = 0; i < 90; i++) { const x = -60 + i * 1.4, z = wallX(x), y = hillY(x, z); const sg = group(Hl, x, y, z); const nx = -60 + (i + 1) * 1.4; sg.rotation.y = -Math.atan2(wallX(nx) - z, 1.4);
    box(sg, 1.5, 1.4, 1.0, stone, 0, 0.7, 0); for (let c = 0; c < 3; c++) { box(sg, 0.3, 0.3, 0.12, stoneD, -0.5 + c * 0.5, 1.55, 0.44); box(sg, 0.3, 0.3, 0.12, stoneD, -0.5 + c * 0.5, 1.55, -0.44); }
    if (i % 9 === 4) { box(sg, 1.6, 2.4, 1.6, stoneD, 0, 1.2, 0); box(sg, 1.8, 0.2, 1.8, "#8a2a2a", 0, 2.5, 0); } w.segs.push(sg); }
  for (let i = 0; i < 40; i++) { const r = rnd(i + 5), x = -50 + r() * 100, z = (r() - 0.5) * 80; if (Math.abs(z - wallX(x)) < 4) continue; const y = hillY(x, z); cyl(Hl, 0.12, 0.18, 1.2, "#6a4a2a", x, y + 0.6, z, 6); cone(Hl, 0.8, 1.8, "#2a7a3a", x, y + 1.8, z, 8); }
  // Ming-Arbeiter-Kette + Bagger
  w.workers = Array.from({ length: 12 }, (_, i) => i);
  w.dig = group(root, 0, 0, 0); { box(w.dig, 1.6, 0.6, 2.2, "#2a2a30", 0, 0.3, 0); box(w.dig, 1.6, 1.0, 1.4, "#f2c418", 0, 1.1, -0.2); box(w.dig, 1.2, 0.8, 0.9, T("#bfe8ff", { emissive: "#bfe8ff", emissiveIntensity: 0.3 }), 0.1, 1.3, 0.5); w.arm = group(w.dig, 0, 1.4, 0.6); const a1 = box(w.arm, 0.25, 0.25, 2.2, "#f2c418", 0, 0.4, 1.0); a1.rotation.x = -0.5; const bk = box(w.arm, 0.6, 0.5, 0.5, "#4a4a52", 0, 0.1, 2.0); void bk; }
  w.crane = group(root, 0, 0, 0); { box(w.crane, 0.4, 9, 0.4, "#f2c418", 0, 4.5, 0); w.jib = group(w.crane, 0, 9, 0); box(w.jib, 7, 0.3, 0.3, "#f2c418", 2, 0, 0); w.hook = box(w.jib, 0.6, 0.6, 0.6, stone, 4.5, -3, 0); }
  // ---------- Karte Berlin → Peking ----------
  const Mp = group(root, MAP.x, 0, 0); box(Mp, 30, 0.1, 30, "#2a3a5a", 0, -0.05, 0); const mp = box(Mp, 10, 0.05, 5, T("#ffffff", { map: mapTex() }), 0, 0.03, 0); void mp;
  w.pinA = group(Mp, -3.6, 0, -0.6); cyl(w.pinA, 0.04, 0.04, 0.8, "#2a2a30", 0, 0.4, 0, 6); sph(w.pinA, 0.18, "#e2453c", 0, 0.85, 0); w.pinB = group(Mp, 3.6, 0, 0.0); cyl(w.pinB, 0.04, 0.04, 0.8, "#2a2a30", 0, 0.4, 0, 6); sph(w.pinB, 0.18, "#e2453c", 0, 0.85, 0);
  w.line = box(Mp, 1, 0.06, 0.12, T("#ffe14a", { emissive: "#ffe14a", emissiveIntensity: 1 }), 0, 0.08, -0.3); w.wline = box(Mp, 1, 0.08, 0.16, T("#e2453c", { emissive: "#e2453c", emissiveIntensity: 0.8 }), 0, 0.1, 0.6);
  // ---------- oben auf der Mauer: fünf Pferde nebeneinander ----------
  const Tp = group(root, TOP.x, 0, 0); box(Tp, 60, 0.1, 60, "#6aa84a", 0, -6, 0); box(Tp, 40, 7, 5.6, stone, 0, -3.5, 0); box(Tp, 40, 0.05, 5.4, "#c8b898", 0, 0.03, 0);
  for (let i = 0; i < 20; i++) for (const z of [-2.75, 2.75]) box(Tp, 0.8, 0.8, 0.3, stoneD, -19 + i * 2, 0.4, z);
  w.horses = Array.from({ length: 5 }, (_, i) => { const h = group(Tp, 0, 0, -2 + i * 1.0); const col = ["#8a5a2a", "#f4ecd8", "#3a2a1a", "#a8783a", "#6a4a3a"][i]; box(h, 1.4, 0.55, 0.45, col, 0, 1.15, 0); box(h, 0.35, 0.7, 0.3, col, 0.75, 1.55, 0); box(h, 0.5, 0.3, 0.28, col, 1.0, 1.8, 0); for (const [x, z] of [[-0.5, -0.15], [0.5, -0.15], [-0.5, 0.15], [0.5, 0.15]]) box(h, 0.12, 0.85, 0.12, "#2a1a1a", x, 0.43, z); return h; });
  // ---------- Staudamm ----------
  const Dm = group(root, DAM.x, 0, 0); box(Dm, 80, 0.1, 60, "#8a9a7a", 0, -0.05, 0); box(Dm, 30, 0.1, 20, T("#3a8ad8", { emissive: "#1a4a8a", emissiveIntensity: 0.3 }), 0, 4, -14);
  box(Dm, 30, 8, 3, "#c8c8c0", 0, 4, -4); for (let i = 0; i < 8; i++) box(Dm, 1.2, 6, 0.2, T("#bfeaff", { emissive: "#bfeaff", emissiveIntensity: 0.6 }), -12 + i * 3.4, 3, -2.45);
  w.crowd = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.3, 0.12), T("#f08a2c"), 400); Dm.add(w.crowd); { const m = new THREE.Matrix4(); for (let i = 0; i < 400; i++) { const r = rnd(i + 3); m.setPosition(-12 + r() * 24, 0.15, 0 + r() * 6); w.crowd.setMatrixAt(i, m); } }
  // ---------- Pyramiden ----------
  const Py = group(root, PYR.x, 0, 0); box(Py, 200, 0.1, 100, "#e8c88a", 0, -0.05, -20).receiveShadow = true;
  w.pyr = []; for (let i = 0; i < 120; i++) { const p = cone(Py, 1.0, 1.4, "#d8b070", -14 + (i % 15) * 2.0, 0.7, -2 - Math.floor(i / 15) * 2.0, 4); p.rotation.y = Math.PI / 4; w.pyr.push(p); }
  w.sun = sph(root, 3, T("#fff4b0", { emissive: "#ffe060", emissiveIntensity: 1.2 }), 30, 30, -80);
  w.pov = makePov(root, "#3a5a8a", basket(), 0.2, 0.15); w.pov2 = makePov(root, "#a8d8f8");
  return w;
};

const DAY: Env = { bg: "#8ad0ff", sky: "#eaf6ff", ground: "#6aa84a", hemi: 1.6, sun: 2.6, sunC: "#fff0d8", fog: 0.012 };
const DUSK: Env = { bg: "#f0a060", sky: "#ffe0b0", ground: "#6aa84a", hemi: 1.4, sun: 2.0, sunC: "#ffb070", fog: 0.014 };
const BOARD: Env = { bg: "#2a3a5a", sky: "#ffffff", ground: "#2a3a5a", hemi: 1.6, sun: 1.8, sunC: "#ffffff" };
const DESERT: Env = { bg: "#f8d898", sky: "#fff4e0", ground: "#e8c88a", hemi: 1.6, sun: 2.6, sunC: "#fff0d8", fog: 0.01 };
type Shot = { pos: K3[]; look: K3[]; env: Env; fov?: number; pov?: number };
const sh = (pos: K3[], look: K3[], env: Env, fov?: number, pov = 0): Shot => ({ pos, look, env, fov, pov });
const wp = (x: number, dy = 0, dz = 0): K3 => [x, hillY(x, wallX(x)) + dy, wallX(x) + dz];
const SHOTS: Shot[] = [
  sh([[-30, 14, 22], [-14, 8, 14]], [[-4, 2, 0], [-2, 1.5, 0]], DAY),                                                        // 0 Hook: Drohne über die Mauer
  sh([wp(-3, 1.0, 4.0), wp(-1, 1.2, 3.2)], [wp(2, 1.2, 0), wp(4, 1.2, 0)], DAY),                                             // 1 seitlich nah
  sh(off(MAP, [0, 22, 5], [0, 18, 4]), off(MAP, [0, 0, 0]), BOARD),                                                          // 2 Karte: 9.000 km
  sh(off(MAP, [-3, 6.5, 4.5], [3, 6.5, 4.5]), off(MAP, [-3, 0, -0.2], [3, 0, -0.2]), BOARD),                                       // 3 Berlin → Peking
  sh(off(TOP, [-1.5, 6.5, 8.5], [0, 5.8, 7.6]), off(TOP, [0, 0.9, 0]), DAY),                                                  // 4 fünf Pferde nebeneinander
  sh([[-6, 4, 10], [6, 5, 10]], [[-6, 1, 0], [6, 1.5, 0]], DUSK),                                                           // 5 Ming-Arbeiter-Kette
  sh([wp(-9, 1.25, 1.4), wp(-3, 1.3, 1.4)], [wp(-6, 1.0, 1.4), wp(1, 1.0, 1.2)], DUSK, 62, 1),                               // 6 EGO: Korb tragen
  sh([wp(5.0, 5.5, 11.0), wp(6.0, 4.8, 10.0)], [wp(10, 1.0, 1.5)], DAY),                                                        // 7 Froschperspektive: heute Maschinen
  sh([[0, 30, 8], [0, 24, 4]], [[0, 0, 0]], DAY),                                                                            // 8 von oben: 370 Mio m³
  sh(off(PYR, [-18, 5, 10], [10, 6, 12]), off(PYR, [-10, 0, -6], [6, 0, -8]), DESERT),                                       // 9 100+ Pyramiden
  sh(off(DAM, [-16, 12, 40], [-8, 10, 34]), off(DAM, [0, 4, -4]), DAY),                                                        // 10 Staudamm
  sh(off(DAM, [6, 2.2, 8], [3, 1.8, 6]), off(DAM, [0, 0.6, 2]), DAY),                                                        // 11 40.000 Arbeiter
  sh([[-20, 10, 18], [20, 12, 18]], [[-10, 1, 0], [10, 1, 0]], DAY),                                                        // 12 Mauer: zehnmal so groß
  sh([wp(20, 1.6, 5), wp(16, 1.4, 4)], [wp(22, 1, 0)], DUSK),                                                               // 13 40.000 Leute: 200 Jahre
  sh([wp(26, 2.2, 2.4), wp(28, 2.2, 2.4)], [wp(30, 1.0, 0), wp(33, 1.0, -0.4)], DAY, 62, 2),                                 // 14 EGO: im Bagger, Zeitraffer
  sh([[-26, 16, 20], [-10, 8, 12]], [[0, 2, 0]], DAY),                                                                       // 15 200 vs 9
  sh([wp(1.5, 2.4, 7.4), wp(1.2, 2.3, 6.6)], [wp(0.5, 1.4, 2.0)], DAY),                                                        // 16 Kommentar
  sh([wp(1.2, 2.3, 6.6), [-30, 14, 22]], [wp(0.5, 1.4, 2.0), [-4, 2, 0]], DAY),                                                // 17 Outro → Start
];

const frame = (t: number, w: any): Frame => {
  const k = segAt(t), u = shotU(t, S[k], S[k + 1]), s = SHOTS[k]; const acts: Act[] = [], fx: FxA[] = [];
  const cam = { pos: path(s.pos, u), look: path(s.look, u), fov: s.fov ?? 44 };
  if (!s.pov && ![1, 13].includes(k)) subCut(cam, t, S[k], S[k + 1], k); // 1, 13: nur Boden bzw. Wand im Bild
  const hopEnv = droneHop(cam, t, S, k, SHOTS);
  // Zeitraffer-Aufbau (Satz 14): Mauer wächst nach Osten
  const grow = k === 14 ? sm(S[14] + 0.3, S[15], t) : 1; const nVis = k === 13 ? 70 : k === 14 ? Math.round(70 + 20 * grow) : 90;
  w.segs.forEach((sg: THREE.Group, i: number) => { sg.visible = i < nVis; sg.scale.y = k === 14 && i >= nVis - 2 ? Math.max(0.05, (grow * 20) % 1) : 1; });
  // Karte: Linie wächst
  const L = k === 2 ? sm(W(2, "neuntausend") - 0.3, S[3], t) : k === 3 ? 1 : 0, A = V(MAP.x - 3.6, 0, -0.3), B = V(MAP.x + 3.6, 0, -0.3);
  w.line.scale.x = Math.max(0.01, 7.2 * (k === 3 ? sm(S[3], W(3, "Peking") + 0.3, t) : 0)); w.line.position.x = -3.6 + w.line.scale.x / 2;
  w.wline.scale.x = Math.max(0.01, 8.8 * L); w.wline.position.x = -4.4 + w.wline.scale.x / 2; void A; void B;
  // Pferde traben
  w.horses.forEach((h: THREE.Group, i: number) => { h.position.x = -4 + ((t * 1.6 + i * 0.1) % 8); h.position.y = Math.abs(Math.sin(t * 8 + i)) * 0.08; });
  // Ming-Arbeiter: Kette mit Körben
  if (k === 5 || k === 6) for (let i = 0; i < 12; i++) { const x = -8 + i * 1.3 + ((t * 0.5) % 1.3), z = wallX(x) + 1.4; if (k === 6 && Math.abs(x - path(s.pos, u).x) < 1.2) continue; acts.push({ o: MING, p: V(x, hillY(x, z), z), expr: i % 3 ? "tired" : "determined", opts: { mode: "stroll", phase: t * 2 + i, prop: "box", reach: 0.6 }, s: 0.9 }); }
  if (k === 5) fx.push({ k: "sweat", p: V(-2, hillY(-2, wallX(-2) + 1.4) + 1.6, wallX(-2) + 1.5), s: 0.4 });
  // Maschinen
  const machines = k === 7 || k === 13 || k === 14 || k === 12; w.dig.visible = machines; w.crane.visible = machines;
  if (machines) { const bx = k === 14 ? 26 + 2 * u : 10; const bz = wallX(bx) + 2.8; w.dig.position.set(bx, hillY(bx, bz), bz); w.dig.rotation.y = Math.PI + 0.3; w.arm.rotation.x = -0.3 + 0.4 * Math.sin(t * 2);
    const cx = k === 14 ? 31 : 13; w.crane.position.set(cx, hillY(cx, wallX(cx) - 4), wallX(cx) - 4); w.jib.rotation.y = Math.sin(t * 0.6) * 0.8; w.hook.position.y = -3 + Math.sin(t * 1.2) * 1.2;
    if (k !== 14) for (let i = 0; i < 3; i++) { const x = bx - 2 + i * 1.6, z = wallX(x) + 1.6; acts.push({ o: BUILDER, p: V(x, hillY(x, z), z), expr: "determined", opts: { arm: "point", armK: 1 } }); } }
  // Pyramiden ploppen auf
  w.pyr.forEach((p: THREE.Mesh, i: number) => { const on = k === 9 ? (t - W(9, "hundert") + 0.4) * 50 > i : false; p.visible = on || k !== 9; p.scale.setScalar(k === 9 ? Math.max(0.01, pop(t, W(9, "hundert") - 0.4 + i / 50)) : 1); });
  // Staudamm-Menge
  w.crowd.visible = k === 11 || k === 10;
  // KIRO als Reporter am Rand
  if (k === 1 || k === 16 || k === 17 || k === 15) { const x = 0.5, z = wallX(x) + 2.0; let e: any = "awe", o: any = { arm: "point", armK: 1 };
    if (k === 15) { e = "delighted"; o = { arm: "up", armK: 1 }; } if (k === 16) { e = "thinking"; o = { arm: "chest" }; fx.push({ k: "q", p: V(x + 0.32, hillY(x, z) + 1.6, z), s: 0.3 * pop(t, S[16] + 0.3) }); } if (k === 17) { e = "delighted"; o = { wave: Math.sin(t * 9) * 0.5 + 0.5 }; }
    acts.push({ o: KIRO, p: V(x, hillY(x, z), z), expr: e, opts: o }); }
  if (k === 4) acts.push({ o: KIRO, p: V(TOP.x - 2, 0, 2.2), expr: "awe", opts: { arm: "point", armK: 1 } });
  if (k === 2 || k === 3) acts.push({ o: KIRO, p: V(MAP.x + 4.8, 0, 2.8), expr: k === 3 ? "shock" : "thinking", opts: { arm: "point", armK: 1 } });
  placePov(w.pov, cam.pos, cam.look, t, s.pov === 1, 0.55 + 0.05 * Math.sin(t * 4.4));
  placePov(w.pov2, cam.pos, cam.look, t, s.pov === 2, 0.25 + 0.2 * Math.max(0, Math.sin(t * 3)));
  react(acts, fx, ({ 8: "steam", 13: "smoke", 14: "stars" } as Record<number, string>)[k]); // Kiro reagiert auf die Zahl
  return { cam, env: hopEnv ?? s.env, acts, fx };
};

const Hook: React.FC<{ t: number }> = ({ t }) => { if (t >= S[1]) return null; const p = 1 + 0.03 * Math.sin(t * 6); const out = Math.min(1, Math.max(0, (S[1] - t) / 0.25));
  return (<div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: out, transform: `scale(${p})` }}>
    <div style={{ ...txt(100, "#ffffff") }}>Chinesische Mauer<br /><span style={{ color: "#ffe14a" }}>heute nachbauen</span> –<br />wie lange? 🧱⏳</div></div>); };
const Ov: React.FC = () => { const t = useT(); return (<>
  <Hook t={t} />
  <Pop t={t} a={S[1]} b={S[2]} top={420}><Box>👀 Die Rechnung: ganz am Ende</Box></Pop>
  <Pop t={t} a={W(2, "neuntausend")} b={S[3]} top={420}><div style={txt(120, "#ffe14a")}>≈ <Num t={t} a={W(2, "neuntausend")} v={9000} /> km</div></Pop>
  <Pop t={t} a={W(3, "Berlin")} b={S[4]} top={420}><Box>🇩🇪 Berlin → Peking 🇨🇳 (7.400 km)</Box></Pop>
  <Pop t={t} a={W(4, "fünf")} b={S[5]} top={420}><Box>🐎×5 nebeneinander</Box></Pop>
  <Pop t={t} a={W(5, "Million")} b={S[6]} top={420}><div style={txt(96)}>👷 <Num t={t} a={W(5, "Million")} v={1000000} /> Menschen<br />⏳ 200 Jahre</div></Pop>
  <Pop t={t} a={W(6, "Ohne")} b={S[7]} top={420}><Box bg="#b8864a" col="#fff">🧺 nur Muskelkraft</Box></Pop>
  <Pop t={t} a={W(7, "Maschinen")} b={S[8]} top={420}><Box bg="#f2c418">🚜 heute: Maschinen</Box></Pop>
  <Pop t={t} a={W(8, "dreihundertsiebzig")} b={S[9]} top={420}><div style={txt(110, "#ffe14a")}>≈ <Num t={t} a={W(8, "dreihundertsiebzig")} v={370} /> Mio. m³</div></Pop>
  <Pop t={t} a={W(9, "hundert")} b={S[10]} top={420}><Box bg="#d8b070">🔺 100+ Cheops-Pyramiden</Box></Pop>
  <Pop t={t} a={W(10, "Staudamm")} b={S[11]} top={420}><Box>🌊 größter Staudamm der Welt</Box></Pop>
  <Pop t={t} a={W(11, "vierzigtausend")} b={S[12]} top={420}><div style={txt(96)}>👷 <Num t={t} a={W(11, "vierzigtausend")} v={40000} /> · ⏳ 17 Jahre</div></Pop>
  <Pop t={t} a={W(12, "zehnmal")} b={S[13]} top={420}><div style={txt(130, "#ff8a3a")}>× 13 größer</div></Pop>
  <Pop t={t} a={W(13, "zweihundert")} b={S[14]} top={420}><Box bg="#e2453c" col="#fff">40.000 Leute → 200+ Jahre</Box></Pop>
  <Stamp t={t} a={W(14, "neun")} b={S[15]} text="≈ 9 JAHRE" col="#3ad85a" />
  <Pop t={t} a={S[14]} b={W(14, "neun")} top={420}><Box bg="#3ad85a" col="#fff">👷 <Num t={t} a={S[14]} v={1000000} /> Leute</Box></Pop>
  <Pop t={t} a={S[15]} b={S[16]} top={420}><div style={txt(110)}>200 Jahre ➜ <span style={{ color: "#3ad85a" }}>9</span></div></Pop>
  <Pop t={t} a={S[16]} b={S[17]} top={420}><Box>Würdest du<br />mitbauen? 💬</Box></Pop>
  <Pop t={t} a={S[17]} b={END} top={420}><Box bg="#e2453c" col="#fff">Folgen für mehr ➕</Box></Pop>
  <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", ...txt(34, "#ffffff", 6), opacity: t > S[8] && t < S[16] ? 0.9 : 0 }}>grobe Schätzung</div>
</>); };
export const Film: React.FC = () => <Shell build={build} frame={shock(frame, TC)} bg="#8ad0ff"><Ov /></Shell>;
void glowMat; void cyl;
