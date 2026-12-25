// Video 145 „Warum die Erde keine Scheibe sein kann“: Strand (Hook) → Blue-Marble-Foto 1972 nachgestellt → Satelliten
// → Mondfinsternis (Schatten immer rund) → Zeitzonen mit Globus + Lampe (Scheibe vs. Kugel) → Eratosthenes in der Wüste
// → Schiff verschwindet hinterm Horizont (Ego: Fernglas) → FALSCH → Kommentar → Outro zurück zum Strand.
import React from "react";
import { Img, staticFile } from "remotion";
import * as THREE from "three";
import { Shell, makeTime, subCut, Num, droneHop, shock, react, V, T, box, cyl, sph, cone, group, glowMat, canvasTex, rnd, path, off, shotU, sm, cl, pop, Pop, Box, Stamp, txt, useT, KIRO, Frame, Act, FxA, Env, K3, Outfit, makePov, placePov } from "../../_cartoon/kit";
import WORDS from "../assets/voice/words.json";
const { S, W, segAt, END, TOTAL } = makeTime(WORDS);
const TC = W(5, "rund"); // Schock-Frame 0: der runde Erdschatten auf dem Mond
export { TOTAL };

const GREEK: Outfit = { jacket: "#f4f1ea", pants: "#f4f1ea", boots: "#a8783a", build: "adult", hat: "hair", hair: "#e8e8e8", beard: "#e8e8e8", skin: "#e8b888" } as Outfit;
const ASTRO: Outfit = { ...KIRO, jacket: "#eef0f4", pants: "#eef0f4", boots: "#9aa8b8", gloves: "#9aa8b8", baggy: false, sling: undefined, belt: "#e2453c" } as Outfit;

// Erde mit groben Kontinenten (Längen-/Breitengrade → Textur), Afrika wie auf dem Blue-Marble-Foto
const LANDS: [number, number][][] = [
  [[-17, 15], [-5, 36], [10, 37], [32, 31], [43, 12], [51, 12], [40, -15], [35, -25], [20, -35], [12, -17], [9, 4], [-8, 5]],                       // Afrika
  [[35, 30], [48, 30], [57, 24], [59, 22], [52, 16], [43, 13], [38, 20]],                                                                         // Arabien
  [[-10, 36], [-9, 43], [-2, 48], [5, 52], [10, 55], [20, 55], [30, 60], [40, 62], [40, 45], [30, 40], [25, 36], [15, 38], [5, 43]],               // Europa
  [[40, 62], [60, 70], [100, 77], [140, 72], [180, 68], [160, 60], [140, 45], [122, 30], [110, 20], [100, 10], [80, 10], [70, 22], [60, 25], [48, 30], [40, 45]], // Asien
  [[114, -22], [130, -12], [142, -11], [153, -27], [145, -38], [130, -32], [115, -34]],                                                           // Australien
  [[-80, 8], [-60, 10], [-35, -6], [-40, -22], [-58, -38], [-70, -53], [-75, -40], [-72, -18], [-80, -3]],                                         // Südamerika
  [[-165, 65], [-140, 70], [-95, 72], [-60, 60], [-52, 48], [-75, 40], [-81, 25], [-97, 18], [-105, 22], [-118, 33], [-125, 48], [-150, 60]],       // Nordamerika
  [[44, -13], [50, -15], [49, -25], [44, -24]],                                                                                                   // Madagaskar
];
const earthTex = (clouds = true) => canvasTex(2048, 1024, (g, w, h) => {
  const X = (lon: number) => ((lon + 180) / 360) * w, Y = (lat: number) => ((90 - lat) / 180) * h;
  g.fillStyle = "#1f6fd0"; g.fillRect(0, 0, w, h);
  for (const L of LANDS) { g.fillStyle = "#5aa848"; g.beginPath(); L.forEach(([lo, la], i) => (i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)))); g.closePath(); g.fill(); }
  g.fillStyle = "#d8b868"; g.beginPath(); g.ellipse(X(15), Y(22), 200, 70, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(X(47), Y(23), 60, 40, 0, 0, 7); g.fill(); // Sahara, Arabien
  g.fillStyle = "#c8a858"; g.beginPath(); g.ellipse(X(133), Y(-25), 70, 40, 0, 0, 7); g.fill();
  g.fillStyle = "#ffffff"; g.fillRect(0, Y(-66), w, h); g.fillRect(0, 0, w, Y(78));
  if (clouds) { const r = rnd(7); g.globalAlpha = 0.8; for (let i = 0; i < 90; i++) { const x = r() * w, y = 80 + r() * (h - 160); g.beginPath(); g.ellipse(x, y, 30 + r() * 110, 8 + r() * 22, (r() - 0.5) * 0.8, 0, 7); g.fill(); } g.globalAlpha = 1; }
});
const stars = (p: THREE.Object3D, n: number, R: number, seed: number) => { const r = rnd(seed), pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, b = Math.acos(2 * r() - 1); pos.set([R * Math.sin(b) * Math.cos(a), R * Math.cos(b), R * Math.sin(b) * Math.sin(a)], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: "#ffffff", size: 1.6, sizeAttenuation: false, fog: false })); p.add(m); return m; };
const bino = () => canvasTex(300, 160, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#2a2a34"; g.beginPath(); g.roundRect(20, 20, 110, 130, 30); g.roundRect(170, 20, 110, 130, 30); g.fill(); g.fillRect(120, 50, 60, 40); g.fillStyle = "#6ab8e8"; g.beginPath(); g.arc(75, 125, 30, 0, 7); g.arc(225, 125, 30, 0, 7); g.fill(); });
const ruler = () => canvasTex(320, 120, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#f2c418"; g.fillRect(0, 30, w, 60); g.fillStyle = "#241726"; for (let i = 0; i <= 16; i++) g.fillRect(10 + i * 18.7, 30, 3, i % 4 ? 18 : 32); g.font = "30px 'Lilita One'"; g.fillText("7°", 140, 85); });

const BEACH = V(0, 0, 0), SPACE = V(100, 0, 0), ECL = V(200, 0, 0), CLASS = V(300, 0, 0), DES = V(400, 0, 0);
const R_SEA = 200, R_DES = 25;
const build = () => {
  const root = new THREE.Group(); const w: any = { root };
  // ---------- Strand + gekrümmtes Meer ----------
  const B = group(root, BEACH.x, 0, 0);
  const sea = new THREE.Mesh(new THREE.SphereGeometry(R_SEA, 160, 80), T("#2a8ad8", { emissive: "#0a3a7a", emissiveIntensity: 0.25 })); sea.position.set(0, -R_SEA, 0); sea.receiveShadow = true; B.add(sea);
  box(B, 60, 0.6, 14, "#f2dca0", 0, -0.22, 9).receiveShadow = true;                                                        // Sand
  for (let i = 0; i < 6; i++) box(B, 60, 0.02, 0.25, T("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.4 }), 0, 0.09, 1.9 - i * 0.7).castShadow = false; // Wellenlinien
  w.ship = group(B, 0, 0, 0); { const s = w.ship; box(s, 1.0, 0.9, 3.4, "#e2453c", 0, 0.45, 0); box(s, 1.02, 0.25, 3.42, "#f4f4f4", 0, 0.95, 0); box(s, 0.8, 0.7, 1.2, "#f4f4f4", 0, 1.4, 0.6); cyl(s, 0.06, 0.06, 3.2, "#5a3a1a", 0, 2.6, -0.6, 8);
    const sail = box(s, 0.04, 1.8, 1.4, "#ffffff", 0, 2.6, -1.1); void sail; box(s, 0.02, 0.4, 0.6, "#ffe14a", 0, 4.05, -0.6); }
  w.umbrella = group(B, -3.2, 0, 4.6); cyl(w.umbrella, 0.04, 0.04, 2.2, "#f4f4f4", 0, 1.1, 0, 8); cone(w.umbrella, 1.3, 0.6, "#e2453c", 0, 2.3, 0, 12);
  sph(B, 2.5, T("#fff4b0", { emissive: "#ffe060", emissiveIntensity: 1.2 }), 40, 30, -160).castShadow = false;
  // ---------- Weltall: Blue Marble + Satellit ----------
  const Sp = group(root, SPACE.x, 0, 0); stars(Sp, 1500, 250, 3);
  w.earth = new THREE.Mesh(new THREE.SphereGeometry(6, 64, 48), new THREE.MeshToonMaterial({ map: earthTex(), emissive: "#ffffff", emissiveMap: earthTex(), emissiveIntensity: 0.3 })); w.earth.rotation.y = -Math.PI / 2 - 0.3; w.earth.rotation.x = 0.3; Sp.add(w.earth);
  sph(Sp, 6.4, glowMat("#6ab8ff", 0.18), 0, 0, 0).castShadow = false;
  w.sat = group(Sp, 0, 0, 0); { box(w.sat, 0.5, 0.5, 0.8, "#d8dce4", 0, 0, 0); for (const x of [-1, 1]) box(w.sat, 1.2, 0.03, 0.5, T("#2a4aa8", { emissive: "#1a2a6a", emissiveIntensity: 0.5 }), x * 0.9, 0, 0); }
  // ---------- Mondfinsternis: Erde, Mond, runder Schatten ----------
  const Ec = group(root, ECL.x, 0, 0); stars(Ec, 1200, 250, 5);
  w.eEarth = new THREE.Mesh(new THREE.SphereGeometry(3, 48, 32), new THREE.MeshToonMaterial({ map: earthTex(), emissive: "#ffffff", emissiveMap: earthTex(), emissiveIntensity: 0.25 })); w.eEarth.position.set(-8, 0, -4); Ec.add(w.eEarth);
  w.moon = sph(Ec, 1.6, T("#d8d8d0", { emissive: "#8a8a84", emissiveIntensity: 0.4 }), 5, 0.4, 0); w.moon.castShadow = false;
  for (let i = 0; i < 7; i++) { const r = rnd(i + 30); const a = r() * 6.28, b = r() * 1.4 - 0.7; const c = sph(w.moon, 0.18 + r() * 0.2, "#b0b0a8", 1.58 * Math.cos(b) * Math.cos(a), 1.58 * Math.sin(b), 1.58 * Math.cos(b) * Math.sin(a)); c.scale.set(1, 1, 0.3); c.lookAt(0, 0, 0); c.castShadow = false; }
  w.umbra = new THREE.Mesh(new THREE.SphereGeometry(1.0, 48, 32), new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.72, depthWrite: false })); w.umbra.renderOrder = 2; Ec.add(w.umbra);
  w.cone = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.0, 13, 32, 1, true), new THREE.MeshBasicMaterial({ color: "#000010", transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })); w.cone.rotation.z = Math.PI / 2; w.cone.position.set(-1.5, 0.2, -2); Ec.add(w.cone);
  sph(Ec, 4, T("#fff4b0", { emissive: "#ffe060", emissiveIntensity: 1.4 }), -60, 0, -30).castShadow = false;
  // ---------- Klassenzimmer: Globus + Lampe, daneben eine Scheibe ----------
  const Cl = group(root, CLASS.x, 0, 0); box(Cl, 30, 0.1, 30, "#8a6a4a", 0, -0.05, 0).receiveShadow = true; box(Cl, 30, 12, 0.2, "#2a3a5a", 0, 6, -6);
  box(Cl, 4.4, 0.12, 2.2, "#a8784a", 0, 1.0, 0); for (const [x, z] of [[-2, -0.9], [2, -0.9], [-2, 0.9], [2, 0.9]]) box(Cl, 0.12, 1.0, 0.12, "#7a5a3a", x, 0.5, z);
  w.globe = new THREE.Mesh(new THREE.SphereGeometry(0.75, 64, 48), new THREE.MeshLambertMaterial({ map: earthTex(false) })); w.globe.position.set(0.9, 2.05, 0); w.globe.rotation.z = 0.41; Cl.add(w.globe);
  cyl(Cl, 0.04, 0.04, 0.3, "#c8a050", 0.9, 1.2, 0, 8); cyl(Cl, 0.3, 0.35, 0.08, "#c8a050", 0.9, 1.1, 0, 16);
  w.disc = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.06, 64), new THREE.MeshLambertMaterial({ map: canvasTex(512, 512, (g, ww, hh) => { g.fillStyle = "#1f6fd0"; g.beginPath(); g.arc(ww / 2, hh / 2, ww / 2, 0, 7); g.fill(); g.fillStyle = "#5aa848"; for (const [x, y, rr] of [[180, 200, 60], [330, 180, 70], [260, 340, 55], [370, 330, 40]]) { g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); } g.strokeStyle = "#ffffff"; g.lineWidth = 26; g.beginPath(); g.arc(ww / 2, hh / 2, ww / 2 - 13, 0, 7); g.stroke(); }) })); w.disc.position.set(-1.2, 1.12, 0); Cl.add(w.disc);
  w.lamp = group(Cl, -0.9, 1.06, 0); cyl(w.lamp, 0.25, 0.3, 0.06, "#2a2a34", 0, 0, 0, 16); cyl(w.lamp, 0.03, 0.03, 1.4, "#2a2a34", 0, 0.7, 0, 8); w.bulb = sph(w.lamp, 0.16, T("#fff4b0", { emissive: "#ffe060", emissiveIntensity: 2 }), 0, 1.45, 0); w.bulb.castShadow = false;
  w.light = new THREE.PointLight("#fff2d0", 0, 9, 1.6); w.light.position.set(-0.9, 2.5, 0); Cl.add(w.light);
  // ---------- Wüste von Eratosthenes: gekrümmter Boden, zwei Stäbe, senkrechte Sonnenstrahlen ----------
  const D = group(root, DES.x, 0, 0);
  const dg = new THREE.Mesh(new THREE.SphereGeometry(R_DES, 128, 64), T("#e8c88a")); dg.position.set(0, -R_DES, 0); dg.receiveShadow = true; D.add(dg);
  const A2 = 0.32; w.stickA = group(D, 0, 0, 0); cyl(w.stickA, 0.06, 0.06, 2.0, "#7a4a24", 0, 1.0, 0, 8); cyl(D, 0.6, 0.6, 0.5, "#b8a080", -1.0, 0.25, 0.4, 16); cyl(D, 0.5, 0.5, 0.52, T("#6ab8ff", { emissive: "#6ab8ff", emissiveIntensity: 0.8 }), -1.0, 0.26, 0.4, 16); // Brunnen
  w.stickB = group(D, R_DES * Math.sin(A2), R_DES * Math.cos(A2) - R_DES, 0); w.stickB.rotation.z = -A2; cyl(w.stickB, 0.06, 0.06, 2.0, "#7a4a24", 0, 1.0, 0, 8);
  w.shadowB = box(w.stickB, 0.7, 0.02, 0.12, T("#5a4020", { transparent: true, opacity: 0.75 }), 0.35, 0.02, 0); w.shadowB.castShadow = false;
  for (const [x, l] of [[-3, "SYENE"], [R_DES * Math.sin(A2) + 2, "ALEXANDRIA"]] as const) { const sg = group(D, x, 0, 2.2); void l; void sg; }
  w.rays = Array.from({ length: 9 }, (_, i) => { const r = box(D, 0.04, 30, 0.04, glowMat("#ffe14a", 0.55), -6 + i * 2.2, 15, -0.6); r.castShadow = false; return r; });
  for (let i = 0; i < 6; i++) { const r = rnd(i + 70), x = -10 + r() * 22, z = -6 - r() * 6, a = x / R_DES; const p = group(D, R_DES * Math.sin(a), R_DES * Math.cos(a) - R_DES, z); p.rotation.z = -a; cyl(p, 0.1, 0.14, 1.8, "#8a6a3a", 0, 0.9, 0, 6); for (let j = 0; j < 5; j++) { const l = box(p, 1.0, 0.06, 0.2, "#4a8a3a", 0, 1.8, 0); l.rotation.y = j * 1.25; l.rotation.z = -0.4; l.translateX(0.45); } }
  w.pov = makePov(root, "#a8d8f8", bino(), 0.34, 0.18); w.pov2 = makePov(root, "#a8d8f8", ruler(), 0.34, 0.13);
  return w;
};

const DAY: Env = { bg: "#8ad0ff", sky: "#eaf6ff", ground: "#f2dca0", hemi: 1.6, sun: 2.6, sunC: "#fff0d8", fog: 0.004 };
const SPC: Env = { bg: "#02030a", sky: "#c8d8ff", ground: "#202028", hemi: 1.1, sun: 3.0, sunC: "#ffffff", sunDir: [-6, 3, 4] };
const ROOM: Env = { bg: "#1a2238", sky: "#8a9ab8", ground: "#8a6a4a", hemi: 0.35, sun: 0.25, sunC: "#ffffff", sunDir: [2, 6, 6] };
const DESERT: Env = { bg: "#ffd890", sky: "#fff4e0", ground: "#e8c88a", hemi: 1.3, sun: 2.8, sunC: "#fff0d8", fog: 0.008, sunDir: [0.6, 10, 0.4] };
type Shot = { pos: K3[]; look: K3[]; env: Env; fov?: number; pov?: number };
const sh = (pos: K3[], look: K3[], env: Env, fov?: number, pov = 0): Shot => ({ pos, look, env, fov, pov });
const KB = V(1.6, 0, 4.2); // Kiro am Strand
const shipAt = (d: number): [THREE.Vector3, number] => { const a = d / R_SEA; return [V(BEACH.x - 2, R_SEA * Math.cos(a) - R_SEA, -R_SEA * Math.sin(a)), a]; };
const SHOTS: Shot[] = [
  sh(off(BEACH, [4.4, 1.6, 9.0], [3.4, 1.5, 7.8]), off(BEACH, [0.4, 1.3, 0], [0, 1.2, -4]), DAY),                       // 0 Hook: Kiro am Strand, Schiff draußen
  sh(off(BEACH, [-0.6, 0.6, 7.4], [-0.2, 0.7, 7.0]), off(BEACH, [1.7, 1.2, 4.0], [1.4, 1.3, 3.0]), DAY),                    // 1 Froschperspektive: Kiro zeigt aufs Meer
  sh(off(SPACE, [-2, 1, 30], [0, 0.4, 19]), off(SPACE, [0, 0, 0]), SPC, 40),                                               // 2 Blue Marble 1972 (Sucher)
  sh(off(SPACE, [16, 7, 16], [6, 8, 19]), off(SPACE, [0, 0, 0], [-1, 1, 0]), SPC),                                         // 3 Satellit umkreist die Erde
  sh(off(ECL, [-2, 2.5, 24], [0, 2, 21]), off(ECL, [-1, 0, -2]), SPC),                                                       // 4 Mondfinsternis Totale
  sh(off(ECL, [9.5, 1.2, 7.5], [8.4, 1.0, 6.6]), off(ECL, [4.2, 0.3, 0]), SPC),                                             // 5 Mond nah: Schatten rund
  sh(off(CLASS, [3.4, 2.2, 7.8], [2.8, 2.1, 7.0]), off(CLASS, [1.3, 1.4, 0.5]), ROOM),                                     // 6 Globus + Lampe: Mittag / Australien dunkel
  sh(off(CLASS, [-2.6, 2.3, 3.2], [-1.8, 2.1, 2.8]), off(CLASS, [-0.6, 1.6, 0], [0.4, 1.9, 0]), ROOM),                   // 7 Scheibe ganz hell → Kugel halb
  sh(off(DES, [-3.5, 2.4, 7.5], [-1.5, 2.0, 6.5]), off(DES, [0.8, 1.0, 0.4]), DESERT),                                                     // 8 Wüste, Eratosthenes
  sh(off(DES, [3.2, 1.6, 1.6], [3.6, 1.5, 1.2]), off(DES, [7.2, 0.2, 0], [7.8, 0.3, 0]), DESERT, 60, 2),                 // 9 EGO: Schatten messen (Lineal)
  sh(off(BEACH, [3.0, 1.5, 8.6], [2.4, 1.45, 7.4]), off(BEACH, [-1, 1.2, -6]), DAY),                                     // 10 Strand: Schiff fährt los
  sh(off(BEACH, [-1.6, 0.9, 6.0], [-1.8, 0.9, 5.4]), off(BEACH, [-2, 1.2, -30], [-2, 1.0, -44]), DAY, 22),               // 11 Tele: Rumpf weg, Mast noch da
  sh(off(BEACH, [1.6, 1.62, 4.6], [1.6, 1.62, 4.5]), off(BEACH, [-2, -3.5, -45]), DAY, 12, 1),                              // 12 EGO: Fernglas
  sh(off(SPACE, [3, 2, 20], [0, 0, 15]), off(SPACE, [0, 0, 0]), SPC),                                                     // 13 FALSCH: Kugel, Pole platt
  sh(off(BEACH, [2.6, 1.5, 7.8], [2.4, 1.45, 7.4]), off(BEACH, [1.6, 1.0, 4.2]), DAY),                                   // 14 Kommentar
  sh(off(BEACH, [2.4, 1.45, 7.4], [4.4, 1.6, 9.0]), off(BEACH, [1.6, 1.0, 4.2], [0.4, 1.3, 0]), DAY),                     // 15 Outro → Start
];

const frame = (t: number, w: any): Frame => {
  const k = segAt(t), u = shotU(t, S[k], S[k + 1]), s = SHOTS[k]; const acts: Act[] = [], fx: FxA[] = [];
  const cam = { pos: path(s.pos, u), look: path(s.look, u), fov: s.fov ?? 44 };
  if (!s.pov && ![1, 2, 6, 10, 11, 12, 15].includes(k)) subCut(cam, t, S[k], S[k + 1], k); // 2 Sucher, 11 Tele, 12 Fernglas: feste Einstellung
  const hopEnv = droneHop(cam, t, S, k, SHOTS);
  // Schiff: fährt aufs Meer hinaus und sinkt hinter die Wölbung
  const d = k <= 1 || k >= 14 ? 26 : k === 10 ? 10 + 18 * cl((t - S[10]) / (S[11] - S[10])) : k === 11 ? 28 + 18 * cl((t - S[11]) / (S[12] - S[11])) : k === 12 ? 46 + 4 * cl((t - S[12]) / (S[13] - S[12])) : 26;
  const [sp, sa] = shipAt(d); w.ship.position.copy(sp).sub(V(BEACH.x, 0, 0)); w.ship.rotation.x = -sa; w.ship.position.y += Math.sin(t * 1.6) * 0.03;
  // Satellit
  const sA = t * 0.6; w.sat.position.set(Math.cos(sA) * 8, 2 + Math.sin(sA) * 1.5, Math.sin(sA) * 8); w.sat.rotation.y = -sA;
  w.earth.rotation.y = -Math.PI / 2 - 0.3 + t * 0.03; w.earth.scale.set(1, k === 13 ? 1 - 0.1 * sm(W(13, "Polen") - 0.2, W(13, "Polen") + 0.4, t) : 1, 1);
  // Mondfinsternis: der Schatten wandert über den Mond und bleibt rund; die Erde dreht sich dabei
  const e = k === 4 ? sm(S[4] + 0.5, S[5], t) * 0.6 : k === 5 ? 0.6 + 0.4 * sm(S[5], W(5, "Kugel"), t) : 0;
  w.umbra.position.set(5 - 3.2 + e * 3.2, 0.4, 0.25); w.umbra.scale.setScalar(2.05); (w.moon.material as THREE.MeshToonMaterial).emissive.set(e > 0.9 ? "#c84a2a" : "#8a8a84");
  w.eEarth.rotation.y = t * (k === 5 ? 1.6 : 0.2); w.eEarth.rotation.x = k === 5 ? Math.sin(t * 2) * 0.5 : 0; w.cone.visible = k === 4;
  // Klassenzimmer: Lampe an, Globus dreht sich; Satz 7 erst Scheibe (ganz hell), dann Globus (halb)
  w.light.intensity = k === 6 || k === 7 ? 14 : 0; w.globe.rotation.y = t * 0.5;
  const onDisc = k === 7 && t < W(7, "Kugel"); w.lamp.position.set(onDisc ? -1.2 : -0.9, onDisc ? 1.9 : 1.06, 0); w.light.position.set(onDisc ? -1.2 : -0.9, onDisc ? 3.4 : 2.5, 0);
  w.disc.visible = k === 7;
  // Wüste: Schatten am zweiten Stab wächst, Strahlen flimmern
  w.shadowB.scale.x = k === 9 ? sm(S[9] + 0.6, W(9, "anderen") + 0.4, t) + 0.01 : k === 8 ? 1 : 1; w.shadowB.position.x = 0.35 * w.shadowB.scale.x;
  w.rays.forEach((r: THREE.Mesh, i: number) => ((r.material as THREE.MeshBasicMaterial).opacity = 0.35 + 0.2 * Math.sin(t * 3 + i)));
  // KIRO
  const kiro = (p: THREE.Vector3, expr: any, opts: any = {}, yaw?: number) => acts.push({ o: KIRO, p, expr, opts, yaw });
  if (s.env === DAY && k !== 11 && k !== 12) { const p = KB.clone(); let ex: any = "delighted", o: any = { arm: "point", armK: 1 }, yaw: number | undefined;
    if (k === 0) { ex = "smile"; o = { arm: "hips" }; } if (k === 10) { ex = "joy"; yaw = Math.PI * 0.9; }
    if (k === 14) { ex = "grin"; o = { arm: "chest" }; fx.push({ k: "q", p: p.clone().add(V(0.32, 1.65, 0)), s: 0.3 * pop(t, S[14] + 0.3) }); }
    if (k === 15) { ex = "delighted"; o = { wave: Math.sin(t * 9) * 0.5 + 0.5 }; }
    kiro(p, ex, o, yaw); }
  if (k === 6 || k === 7) kiro(V(CLASS.x + 2.5, 0, 1.5), k === 6 ? "aha" : t < W(7, "Kugel") ? "puzzled" : "delighted", { arm: "point", armK: 1 });
  if (k === 8) { const a = 0.06; acts.push({ o: GREEK, p: V(DES.x + R_DES * Math.sin(a), R_DES * Math.cos(a) - R_DES, 0.9), expr: "smile", opts: { arm: "point", armK: 1 } }); kiro(V(DES.x + 0.3, 0, 3.0), "awe", { arm: "chest" }); }
  if (k === 3) acts.push({ o: ASTRO, p: V(SPACE.x + Math.cos(sA) * 8 + 0.6, 1.4 + Math.sin(sA) * 1.5, Math.sin(sA) * 8), expr: "delighted", opts: { wave: Math.sin(t * 8) * 0.5 + 0.5 }, s: 0.35 });
    const thru = k === 12 && t > W(12, "Fernglas") + 0.5; if (k === 12 && !thru) cam.fov = 44; // erst Fernglas heben, dann durchschauen
  placePov(w.pov, cam.pos, cam.look, t, s.pov === 1 && !thru, 0.7);
  placePov(w.pov2, cam.pos, cam.look, t, s.pov === 2, 0.35 + 0.1 * Math.sin(t * 2));
  react(acts, fx, ({ 7: "bang", 13: "stars" } as Record<number, string>)[k]); // Kiro reagiert
  return { cam, env: hopEnv ?? s.env, acts, fx };
};

const Hook: React.FC<{ t: number }> = ({ t }) => { if (t >= S[1]) return null; const p = 1 + 0.03 * Math.sin(t * 6); const out = Math.min(1, Math.max(0, (S[1] - t) / 0.25));
  return (<div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: out, transform: `scale(${p})` }}>
    <div style={{ ...txt(104, "#ffffff"), textAlign: "center" }}>Die Erde –<br /><span style={{ color: "#ffe14a" }}>eine Scheibe?</span> 🌍</div></div>); };
// Sucher + Blitz fürs nachgestellte Foto (Satz 2)
const Finder: React.FC<{ t: number }> = ({ t }) => { if (t < S[2] || t >= S[3]) return null; const shot = W(2, "fotografiert"), fl = t > shot ? Math.max(0, 1 - (t - shot) / 0.35) : 0, after = t > shot + 0.35;
  return (<>{!after && <div style={{ position: "absolute", inset: 120, border: "6px solid rgba(255,255,255,0.85)", borderRadius: 30 }}><div style={{ position: "absolute", left: "50%", top: "50%", width: 80, height: 80, marginLeft: -40, marginTop: -40, border: "4px solid rgba(255,255,255,0.8)", borderRadius: 40 }} /><div style={{ position: "absolute", top: 20, left: 30, ...txt(44, "#ff4a3a", 6) }}>● REC</div></div>}
    <div style={{ position: "absolute", inset: 0, background: "#ffffff", opacity: fl }} /></>); };
const BinoMask: React.FC<{ t: number }> = ({ t }) => (t >= W(12, "Fernglas") + 0.5 && t < S[13] ? <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><defs><mask id="bm"><rect width={1080} height={1920} fill="#fff" /><circle cx={360} cy={860} r={330} fill="#000" /><circle cx={720} cy={860} r={330} fill="#000" /></mask></defs><rect width={1080} height={1920} fill="#000" mask="url(#bm)" /></svg> : null);
// Echtes Foto (NASA, gemeinfrei) als kurze Einblendung mit Quelle
const Real: React.FC<{ t: number; a: number; b: number; src: string; label: string }> = ({ t, a, b, src, label }) => { if (t < a || t >= b) return null; const u = Math.min(1, (t - a) / 0.25), o = Math.min(u, Math.max(0, (b - t) / 0.2));
  return (<div style={{ position: "absolute", left: 110, right: 110, top: 560, opacity: o, transform: `scale(${0.85 + 0.15 * u}) rotate(${-2 + 2 * u}deg)` }}><div style={{ background: "#ffffff", padding: "22px 22px 100px", boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }}><Img src={staticFile(src)} style={{ width: "100%", display: "block" }} />
    <div style={{ position: "absolute", bottom: 22, left: 0, right: 0, textAlign: "center", ...txt(46, "#241726", 0) }}>{label}</div></div></div>); };
const Ov: React.FC = () => { const t = useT(); return (<>
  <Finder t={t} />
  <Real t={t} a={W(2, "fotografiert") + 0.4} b={S[3]} src="nasa-bluemarble.jpg" label="📸 Echt: NASA · Apollo 17 · 1972" />
  <Real t={t} a={W(5, "Kugel")} b={S[6]} src="nasa-eclipse.jpg" label="📸 Echt: Mondfinsternis 2010 (NASA)" />
  <BinoMask t={t} />
  <Hook t={t} />
  <Pop t={t} a={S[1]} b={S[2]} top={420}><Box>🌊 Beweis 5: gleich selbst testen</Box></Pop>
  <Pop t={t} a={S[2]} b={W(2, "fotografiert")} top={330}><Box bg="#ffe14a">① Das Foto</Box></Pop>
  <Pop t={t} a={S[3]} b={S[4]} top={420}><Box>🛰️ Satelliten: jeden Tag</Box></Pop>
  <Pop t={t} a={S[4]} b={S[5]} top={420}><Box bg="#ffe14a">② Mondfinsternis</Box></Pop>
  <Pop t={t} a={W(5, "rund")} b={S[6]} top={420}><div style={txt(120, "#ffe14a")}>immer rund ⚫</div></Pop>
  <Pop t={t} a={S[6]} b={W(6, "Mittag")} top={420}><Box bg="#ffe14a">③ Zeitzonen</Box></Pop>
  <Pop t={t} a={W(6, "Mittag")} b={S[7]} top={420}><div style={txt(84)}>🇩🇪 12:00 ☀️<br />🇦🇺 22:00 🌙</div></Pop>
  <Pop t={t} a={W(7, "Scheibe")} b={W(7, "Kugel")} top={420}><Box bg="#e2453c" col="#fff">Scheibe: alles hell?</Box></Pop>
  <Pop t={t} a={W(7, "Kugel")} b={S[8]} top={420}><Box bg="#3ad85a" col="#fff">Kugel: halb Tag, halb Nacht</Box></Pop>
  <Pop t={t} a={S[8]} b={S[9]} top={420}><Box bg="#ffe14a">④ Eratosthenes · vor <Num t={t} a={W(8, "Jahren")} v={2200} />+ Jahren</Box></Pop>
  <Pop t={t} a={W(9, "Umfang")} b={S[10]} top={420}><div style={txt(96)}>🌍 Erdumfang ≈ <Num t={t} a={W(9, "Umfang")} v={40000} /> km</div></Pop>
  <Pop t={t} a={S[10]} b={S[11]} top={420}><Box bg="#ffe14a">⑤ Selbst testen: Schiff 🚢</Box></Pop>
  <Pop t={t} a={W(11, "Rumpf")} b={S[12]} top={420}><Box bg="#e2453c" col="#fff">⬇️ erst Rumpf, dann Mast</Box></Pop>
  <Pop t={t} a={W(12, "wölbt")} b={S[13]} top={330}><Box>🌍 Wölbung dazwischen</Box></Pop>
  <Stamp t={t} a={W(13, "Falsch")} b={W(13, "Polen") - 0.2} text="FALSCH" col="#e2453c" />
  <Pop t={t} a={W(13, "Polen")} b={S[14]} top={420}><Box>Pole etwas platt (übertrieben)</Box></Pop>
  <Pop t={t} a={S[14]} b={S[15]} top={420}><Box>Welcher Beweis<br />überzeugt dich? 💬</Box></Pop>
  <Pop t={t} a={S[15]} b={END} top={420}><Box bg="#e2453c" col="#fff">Folgen für mehr ➕</Box></Pop>
</>); };
export const Film: React.FC = () => <Shell build={build} frame={shock(frame, TC)} bg="#8ad0ff"><Ov /></Shell>;
void cone; void cyl;
