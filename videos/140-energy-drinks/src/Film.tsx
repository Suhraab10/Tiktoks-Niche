// Video 140 „Nur noch Energy-Drinks“: Tag 1 (Kühlschrank voller Dosen, 80 mg + 9 Würfel, 10 Dosen = 800 mg, Herz rast, wach im Bett)
// → Tag 3 (Absturz, Kopfweh, Zähne + Magen) → Woche 1 (Nährstoffe fehlen) → Monat 1 (270 g Zucker, Notaufnahme) → Fazit.
// Ego: Satz 2 (Kühlschrank auf, Dose greifen) und Satz 6 (nachts wach im Bett).
import React from "react";
import * as THREE from "three";
import { Shell, makeTime, subCut, Num, droneHop, shock, react, V, T, box, cyl, sph, cone, group, sign, glowMat, canvasTex, rnd, path, off, shotU, sm, pop, Pop, Box, Stamp, txt, useT, KIRO, Frame, Act, FxA, Env, K3, Outfit, makePov, placePov } from "../../_cartoon/kit";
import WORDS from "../assets/voice/words.json";
const { S, W, segAt, END, TOTAL } = makeTime(WORDS);
const TC = W(5, "Herz"); // Schock-Frame 0: Höhepunkt des Videos
export { TOTAL };

const DOC: Outfit = { jacket: "#f4f4f4", pants: "#3aa8a0", boots: "#f4f4f4", build: "adult", hat: "hair", hair: "#3a2416", hairdo: "bun", glasses: true };
// Parodie-Dose „ROTE KUH“: blau-silbernes Rautenmuster, gelbe Sonne, zwei rote Kühe, die aufeinander zulaufen
const cow = (g: CanvasRenderingContext2D, x: number, y: number, s: number, dir: number) => { g.save(); g.translate(x, y); g.scale(dir * s, s); g.fillStyle = "#e2202e"; g.strokeStyle = "#7a0a10"; g.lineWidth = 2;
  g.beginPath(); g.ellipse(0, 0, 34, 16, -0.15, 0, 7); g.fill(); g.beginPath(); g.ellipse(36, -8, 13, 10, -0.5, 0, 7); g.fill();
  g.beginPath(); g.moveTo(40, -16); g.quadraticCurveTo(52, -30, 60, -24); g.lineTo(46, -14); g.fill(); g.fillRect(-26, 8, 7, 22); g.fillRect(-10, 10, 7, 20); g.fillRect(10, 8, 7, 22); g.fillRect(22, 4, 7, 20);
  g.beginPath(); g.moveTo(-32, -4); g.quadraticCurveTo(-48, -14, -44, 6); g.stroke(); g.fillStyle = "#ffd8e0"; g.beginPath(); g.ellipse(4, 15, 8, 5, 0, 0, 7); g.fill(); g.restore(); };
const kuh = (g: CanvasRenderingContext2D, w: number, h: number, top: number) => { const d = 24; g.fillStyle = "#c8ccd8"; g.fillRect(0, 0, w, h); g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
  for (let y = 0; y < h; y += d) for (let x = (y / d) % 2 ? 0 : d; x < w; x += d * 2) { g.fillStyle = "#1a3a9a"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + d / 2, y + d / 2); g.lineTo(x, y + d); g.lineTo(x - d / 2, y + d / 2); g.fill(); }
  g.fillStyle = "#1a3a9a"; g.fillRect(0, top - 10, w, h * 0.55); const cx = w / 2, cy = top + h * 0.14; g.fillStyle = "#ffcf1a"; g.beginPath(); g.arc(cx, cy, w * 0.17, 0, 7); g.fill();
  cow(g, cx - w * 0.22, cy + 6, w / 420, 1); cow(g, cx + w * 0.22, cy + 6, w / 420, -1);
  g.fillStyle = "#e2202e"; g.strokeStyle = "#ffffff"; g.lineWidth = 4; g.font = `${Math.round(w * 0.2)}px 'Lilita One', 'Arial Black', sans-serif`; g.textAlign = "center"; g.strokeText("ROTE KUH", cx, cy + h * 0.2); g.fillText("ROTE KUH", cx, cy + h * 0.2);
  g.fillStyle = "#ffffff"; g.font = `${Math.round(w * 0.07)}px 'Lilita One', 'Arial Black', sans-serif`; g.fillText("ENERGY DRINK", cx, cy + h * 0.28); g.restore(); };
const label = () => canvasTex(512, 256, (g, w, h) => { for (const ox of [0, 256]) { g.save(); g.translate(ox, 0); kuh(g, 256, h, 46); g.restore(); } });
const canFront = () => canvasTex(220, 360, (g, w, h) => kuh(g, w, h, 90));
let LAB_: THREE.Texture | undefined; const LAB = () => (LAB_ ??= label()); // lazy: erst nach dem Laden der Schrift zeichnen
const ROOM = V(0, 0, 0), HEART = V(100, 0, 0), BED = V(200, 0, 0), MOUTH = V(300, 0, 0), ER = V(400, 0, 0);
const can = (p: THREE.Object3D, x: number, y: number, z: number, sc = 1) => { const g = group(p, x, y, z); g.scale.setScalar(sc); cyl(g, 0.09, 0.09, 0.3, T("#ffffff", { map: LAB() }), 0, 0.15, 0, 20); cyl(g, 0.085, 0.09, 0.02, "#c8c8d0", 0, 0.31, 0, 20); return g; };
const build = () => {
  const root = new THREE.Group(); const w: any = { root };
  // ---------- Zimmer mit Kühlschrank ----------
  const R = group(root, 0, 0, 0); box(R, 12, 0.1, 10, "#8a8aa8", 0, -0.05, 0).receiveShadow = true; box(R, 12, 5, 0.2, "#3a4a8a", 0, 2.5, -3.2); box(R, 0.2, 5, 10, "#3a4a8a", -5, 2.5, 0);
  for (let i = 0; i < 6; i++) box(R, 0.6, 0.06, 0.04, T(["#3aff6a", "#ff3ad8", "#3ad8ff"][i % 3], { emissive: ["#3aff6a", "#ff3ad8", "#3ad8ff"][i % 3], emissiveIntensity: 1.2 }), -3 + i * 1.2, 3.6, -3.08);
  const fr = group(R, -1.4, 0, -2.5); box(fr, 1.3, 2.2, 0.06, "#f4f4f8", 0, 1.1, -0.42); for (const x of [-0.62, 0.62]) box(fr, 0.06, 2.2, 0.9, "#f4f4f8", x, 1.1, 0); box(fr, 1.3, 0.06, 0.9, "#f4f4f8", 0, 2.17, 0); box(fr, 1.3, 0.12, 0.9, "#f4f4f8", 0, 0.06, 0); box(fr, 1.18, 2.0, 0.02, "#c8dcf0", 0, 1.1, -0.38); w.door = group(fr, 0.65, 0, 0.45); box(w.door, 1.3, 2.2, 0.08, "#e8e8f0", -0.65, 1.1, 0.04); box(w.door, 0.06, 0.6, 0.06, "#8a8a9a", -1.2, 1.3, 0.12);
  for (let r = 0; r < 4; r++) { box(fr, 1.2, 0.03, 0.8, "#c8d8e8", 0, 0.35 + r * 0.5, 0); for (let i = 0; i < 6; i++) can(fr, -0.5 + i * 0.2, 0.37 + r * 0.5, 0.2, 0.9); }
  w.frl = new THREE.PointLight("#e0f4ff", 0, 3, 1.6); w.frl.position.set(-1.4, 1.2, -1.6); root.add(w.frl);
  const ds = group(R, 1.6, 0, -2.2); box(ds, 2.0, 0.08, 1.0, "#5a3a2a", 0, 0.9, 0); for (const [x, z] of [[-0.9, -0.4], [0.9, -0.4], [-0.9, 0.4], [0.9, 0.4]]) box(ds, 0.08, 0.9, 0.08, "#4a2a1a", x, 0.45, z); box(ds, 1.0, 0.6, 0.05, T("#4ab8ff", { emissive: "#4ab8ff", emissiveIntensity: 0.8 }), 0, 1.4, -0.3);
  w.pile = Array.from({ length: 30 }, (_, i) => { const r = rnd(i + 11); return can(R, 0.4 + (r() - 0.5) * 2.2, 0, 0.9 + (r() - 0.5) * 1.6, 1.3); });
  w.pile.forEach((c: THREE.Group, i: number) => { c.rotation.z = Math.PI / 2; c.rotation.y = i * 0.7; c.position.y = 0.12; });
  w.cubes = Array.from({ length: 90 }, (_, i) => box(root, 0.16, 0.16, 0.16, T("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.3 }), 0, -9, 0));
  w.big = can(root, 0, -9, 0, 3.2);
  // ---------- Herz ----------
  const H = group(root, HEART.x, 0, 0); box(H, 30, 30, 0.2, "#2a0a1a", 0, 2, -3); box(H, 30, 0.1, 30, "#2a0a1a", 0, -1, 0);
  w.heart = group(H, 0, 2.3, 0); { const m = T("#e2202e", { emissive: "#c8102e", emissiveIntensity: 0.5 }); sph(w.heart, 0.7, m, -0.42, 0.25, 0); sph(w.heart, 0.7, m, 0.42, 0.25, 0); const c = cone(w.heart, 0.98, 1.4, m, 0, -0.55, 0, 24); c.rotation.z = Math.PI; }
  w.ekg = Array.from({ length: 40 }, (_, i) => box(H, 0.1, 0.06, 0.02, T("#3aff6a", { emissive: "#3aff6a", emissiveIntensity: 1.5 }), -2 + i * 0.1, 0.6, 0.6));
  // ---------- Bett bei Nacht ----------
  const B = group(root, BED.x, 0, 0); box(B, 12, 0.1, 10, "#3a3a5a", 0, -0.05, 0).receiveShadow = true; box(B, 12, 0.1, 10, "#3a3a6a", 0, 3.2, 0); box(B, 12, 3.2, 0.2, "#3a3a6a", 0, 1.6, -3); box(B, 12, 3.2, 0.2, "#3a3a6a", 0, 1.6, 3); box(B, 0.2, 3.2, 6, "#3a3a6a", 3, 1.6, 0); box(B, 0.2, 3.2, 6, "#3a3a6a", -3, 1.6, 0);
  box(B, 1.4, 0.5, 2.4, "#6a4a3a", 0, 0.25, 0); box(B, 1.3, 0.2, 2.3, "#f4f4f8", 0, 0.6, 0); box(B, 1.3, 0.12, 1.5, "#3a7ad8", 0, 0.72, 0.4); box(B, 0.9, 0.18, 0.45, "#f4f4f8", 0, 0.75, -0.85);
  w.clock = sign(B, "03:12", 0.9, 0.4, "#0a0a14", "#ff3a3a", 1.4, 0.9, -1.1); box(B, 0.6, 0.6, 0.6, "#5a3a2a", 1.4, 0.3, -1.1);
  box(B, 1.2, 1.0, 0.05, T("#1a2a5a", { emissive: "#2a3a8a", emissiveIntensity: 0.6 }), -1.6, 1.9, -2.88); const ml = new THREE.PointLight("#8aa8ff", 5, 7, 1.4); ml.position.set(BED.x - 1, 2, -1); root.add(ml);
  for (let i = 0; i < 5; i++) can(B, -0.9 + i * 0.12, 0, 0.6 - i * 0.2, 1.1).rotation.z = i % 2 ? Math.PI / 2 : 0;
  // ---------- Zähne ----------
  const M = group(root, MOUTH.x, 0, 0); box(M, 30, 30, 0.2, "#8a1a2a", 0, 2, -3);
  w.teeth = []; for (let row = 0; row < 2; row++) for (let i = 0; i < 8; i++) { const a = (i - 3.5) * 0.22; const th = box(M, 0.4, 0.55, 0.3, T("#ffffff", { own: true }), Math.sin(a) * 2.2, row ? 1.55 : 2.45, Math.cos(a) * 2.2 - 2.2); th.rotation.y = a; w.teeth.push(th); }
  box(M, 4.6, 0.3, 1.2, "#e2687a", 0, 2.8, -0.6); box(M, 4.6, 0.3, 1.2, "#e2687a", 0, 1.2, -0.6);
  w.holes = w.teeth.filter((_: unknown, i: number) => i % 3 === 1).map((th: THREE.Mesh) => { const h = sph(M, 0.08, "#3a2a1a", th.position.x, th.position.y, th.position.z + 0.16); return h; });
  w.acid = Array.from({ length: 16 }, () => sph(root, 0.05, T("#c8ff3a", { emissive: "#c8ff3a", emissiveIntensity: 1 }), 0, -9, 0));
  // ---------- Notaufnahme ----------
  const E = group(root, ER.x, 0, 0); box(E, 60, 0.1, 30, "#8a8a92", 0, -0.05, -4).receiveShadow = true; box(E, 10, 5, 4, "#f4f4f8", 0, 2.5, -5);
  w.erSign = sign(E, "NOTAUFNAHME", 4.2, 0.8, "#e2453c", "#ffffff", 0, 4.0, -2.95); box(E, 2.4, 2.4, 0.05, T("#bfe8ff", { emissive: "#bfe8ff", emissiveIntensity: 0.5 }), 0, 1.2, -2.97);
  w.siren = sph(E, 0.25, T("#3a8aff", { emissive: "#3a8aff", emissiveIntensity: 2, own: true }), 2.8, 2.2, -1.2); { const am = group(E, 3.2, 0, -1.2); box(am, 3, 1.6, 1.5, "#ffffff", 0, 1.1, 0); box(am, 3.02, 0.25, 1.52, "#e2453c", 0, 1.1, 0); for (const x of [-1, 1]) for (const z of [-0.75, 0.75]) { const wh = cyl(am, 0.3, 0.3, 0.2, "#2a2a2a", x, 0.3, z, 14); wh.rotation.x = Math.PI / 2; } }
  w.pov = makePov(root, "#a8d8f8", canFront(), 0.09, 0.16); w.pov2 = makePov(root, "#3a7ad8");
  return w;
};

const NEON: Env = { bg: "#1a1a3a", sky: "#c8d8ff", ground: "#3a3a5a", hemi: 1.5, sun: 1.8, sunC: "#e8e0ff" };
const DARK: Env = { bg: "#2a0a1a", sky: "#ffc0c8", ground: "#2a0a1a", hemi: 1.3, sun: 1.4, sunC: "#ffffff" };
const NIGHT: Env = { bg: "#1a2048", sky: "#8a9ae8", ground: "#3a3a6a", hemi: 1.6, sun: 0.6, sunC: "#8aa8ff" };
const PINK: Env = { bg: "#8a1a2a", sky: "#ffe0e8", ground: "#8a1a2a", hemi: 1.6, sun: 2.0, sunC: "#ffffff" };
const DAY: Env = { bg: "#9ad0ff", sky: "#eaf6ff", ground: "#8a8a92", hemi: 1.6, sun: 2.4, sunC: "#fff0d8", fog: 0.01 };
type Shot = { pos: K3[]; look: K3[]; env: Env; fov?: number; pov?: number };
const sh = (pos: K3[], look: K3[], env: Env, fov?: number, pov = 0): Shot => ({ pos, look, env, fov, pov });
const DUP = V(0.4, 0, 0.3);
const SHOTS: Shot[] = [
  sh(off(ROOM, [1.4, 1.6, 5.4], [0.8, 1.3, 3.8]), off(ROOM, [-0.2, 1.4, -1.0], [0.2, 1.2, 0]), NEON),                  // 0 Hook
  sh(off(ROOM, [-2.4, 0.5, 2.6], [-1.8, 0.55, 2.2]), off(ROOM, [0.2, 1.3, 0]), NEON),                                   // 1 Froschperspektive
  sh(off(ROOM, [-1.6, 1.45, 0.4], [-1.6, 1.4, -0.3]), off(ROOM, [-1.4, 1.3, -2.3], [-1.4, 1.1, -2.3]), NEON, 62, 1),   // 2 EGO: Kühlschrank
  sh(off(ROOM, [2.8, 1.8, 4.4], [2.4, 1.7, 3.8]), off(ROOM, [1.0, 1.0, 0.4]), NEON),                                    // 3 Dose + 9 Würfel
  sh(off(ROOM, [0.4, 4.6, 3.6], [0.4, 3.6, 3.0]), off(ROOM, [0.4, 0.3, 0.6]), NEON),                                    // 4 von oben: 10 Dosen
  sh(off(HEART, [0, 2.3, 9.0], [0.3, 2.3, 7.6]), off(HEART, [0, 2.0, 0]), DARK),                                         // 5 Herz rast
  sh(off(BED, [0, 1.1, -0.6], [0, 1.1, -0.6]), off(BED, [0, 1.6, 3.0], [1.4, 0.9, -1.1]), NIGHT, 62, 2),                 // 6 EGO: wach im Bett
  sh(off(ROOM, [3.2, 2.2, 4.0], [2.4, 1.8, 3.4]), off(ROOM, [0.4, 0.9, 0.3]), NEON),                                    // 7 Tag 3: Absturz
  sh(off(ROOM, [1.2, 1.4, 3.3], [0.9, 1.35, 3.0]), off(ROOM, [0.4, 1.2, 0.3]), NEON),                                   // 8 Kopfweh nah
  sh(off(MOUTH, [0, 2.0, 4.6], [0.6, 2.0, 3.6]), off(MOUTH, [0, 2.0, -1.5]), PINK),                                      // 9 Zähne + Säure
  sh(off(ROOM, [-3.2, 2.0, 3.6], [-2.4, 1.8, 3.0]), off(ROOM, [0.4, 1.0, 0.3]), NEON),                                  // 10 Woche 1
  sh(off(ROOM, [2.0, 0.9, 2.0], [1.6, 0.95, 1.6]), off(ROOM, [0.4, 1.0, 0.3]), NEON),                                   // 11 nervös
  sh(off(ROOM, [0, 2.4, 6.0], [0.3, 1.8, 4.0]), off(ROOM, [0.4, 0.8, 0.6]), NEON),                                      // 12 Monat 1: Zuckerberg
  sh(off(ER, [-6, 3, 8], [-2, 2, 6]), off(ER, [0, 2, -3], [1, 1.6, -2]), DAY),                                           // 13 Notaufnahme
  sh(off(ROOM, [1.6, 1.45, 3.5], [1.3, 1.4, 3.2]), off(ROOM, [0.4, 1.0, 0.3]), NEON),                                   // 14 Fazit
  sh(off(ROOM, [-1.2, 1.45, 3.5], [-0.9, 1.4, 3.2]), off(ROOM, [0.4, 1.0, 0.3]), NEON),                                 // 15 Wasser
  sh(off(ROOM, [1.2, 1.4, 3.3], [1.0, 1.35, 3.1]), off(ROOM, [0.4, 1.0, 0.3]), NEON),                                   // 16 Kommentar
  sh(off(ROOM, [1.0, 1.35, 3.1], [1.4, 1.6, 5.4]), off(ROOM, [0.4, 1.0, 0.3], [-0.2, 1.4, -1.0]), NEON),                 // 17 Outro → Start
];

const frame = (t: number, w: any): Frame => {
  const k = segAt(t), u = shotU(t, S[k], S[k + 1]), s = SHOTS[k]; const acts: Act[] = [], fx: FxA[] = [];
  const cam = { pos: path(s.pos, u), look: path(s.look, u), fov: s.fov ?? 44 };
  if (!s.pov) subCut(cam, t, S[k], S[k + 1], k);
  const hopEnv = droneHop(cam, t, S, k, SHOTS);
  const open = k === 2 ? sm(S[2] + 0.2, S[2] + 0.9, t) : 0; w.door.rotation.y = 1.8 * open; w.frl.intensity = 1.4 * open;
  const nPile = k < 4 ? 0 : k === 4 ? Math.min(10, Math.floor((t - W(4, "zehn")) * 6)) : k >= 7 ? (k >= 12 ? 30 : 18) : 10;
  w.pile.forEach((c: THREE.Group, i: number) => (c.visible = s.env === NEON && i < nPile));
  // Zuckerwürfel: 9 pro Dose (Satz 3), 90 als Berg (Satz 12)
  const nc = k === 3 ? Math.min(9, Math.max(0, Math.floor((t - W(3, "Zucker")) * 10))) : k === 12 ? Math.min(90, Math.max(0, Math.floor((t - W(12, "Zucker") + 0.2) * 40))) : 0;
  w.cubes.forEach((c: THREE.Mesh, i: number) => { c.visible = i < nc; if (!c.visible) return; if (k === 3) c.position.set(0.95 + (i % 3) * 0.18, 0.96 + Math.floor(i / 3) * 0.17, 0.9); else { const lay = Math.floor(Math.cbrt(i)); const r = rnd(i + 2); c.position.set(-1.0 + (r() - 0.5) * (1.6 - lay * 0.3), 0.08 + lay * 0.16 + r() * 0.05, 1.2 + (r() - 0.5) * (1.2 - lay * 0.25)); c.rotation.y = r() * 3; } });
  w.big.visible = k === 3; if (k === 3) { w.big.position.set(1.6, 0, 0.1); w.big.rotation.y = t * 0.8; }
  if (s.env === NEON) {
    const tired = k >= 7, jitter = k === 0 || k === 1 || k === 11 ? Math.sin(t * 40) * 0.015 : 0;
    let e: any = "delighted", o: any = { arm: "up", armK: 1 }, ou: Outfit = KIRO;
    if (k === 0) { e = t > W(0, "Energy") ? "laugh_xd" : "content"; } if (k === 1) { e = "smug"; o = { arm: "hips" }; } if (k === 3) { e = "awe"; o = { arm: "point", armK: 1 }; } if (k === 4) { e = "joy"; }
    if (k === 7) { e = "tired"; o = { arm: "chest" }; } if (k === 8) { e = "pained"; o = { arm: "up", armK: 1 }; fx.push({ k: "boom", p: DUP.clone().add(V(0.3, 1.75, 0.05)), s: 0.35 }); }
    if (k === 10) { e = "sad"; o = { arm: "chest" }; ou = { ...KIRO, build: "kid" }; } if (k === 11) { e = "nervous"; o = { arm: "chest" }; fx.push({ k: "sweat", p: DUP.clone().add(V(0.3, 1.5, 0.05)), s: 0.45 }); }
    if (k === 12) { e = "dazed"; o = { arm: "shrug", armK: 1 }; ou = { ...KIRO, build: "stout" }; } if (k === 14) { e = "sheepish"; o = { arm: "shrug", armK: 1 }; } if (k === 15) { e = "delighted"; o = { prop: "cup", reach: 0.6 }; }
    if (k === 16) { e = "thinking"; o = { arm: "chest" }; fx.push({ k: "q", p: DUP.clone().add(V(0.32, 1.6, 0)), s: 0.3 * pop(t, S[16] + 0.3) }); } if (k === 17) { e = "delighted"; o = { wave: Math.sin(t * 9) * 0.5 + 0.5 }; }
    if (tired && k < 12 && k !== 10) fx.push({ k: "zzz", p: DUP.clone().add(V(-0.3, 1.7, 0)), s: 0.3 });
    if (!s.pov) acts.push({ o: ou, p: DUP.clone().add(V(jitter, 0, 0)), expr: e, opts: o });
  }
  // Herz rast + EKG
  const bpm = k === 5 ? 3.2 : 1.2, beat = Math.pow(Math.max(0, Math.sin(t * bpm * Math.PI)), 8); w.heart.scale.setScalar(1 + 0.18 * beat);
  w.ekg.forEach((b: THREE.Mesh, i: number) => { const x = (i / 40) * 4 - (t * 2) % 0.1; const ph = (i * 0.1 - t * 2.5) * bpm; b.position.y = 0.6 + Math.pow(Math.max(0, Math.sin(ph)), 30) * 0.8 - Math.pow(Math.max(0, Math.sin(ph + 0.4)), 30) * 0.3; void x; });
  if (k === 5) { acts.push({ o: KIRO, p: V(HEART.x + 1.9, 0, 0.6), expr: "shock", opts: { arm: "chest" }, s: 0.8 }); fx.push({ k: "bang", p: V(HEART.x + 0.9, 3.4, 0.4), s: 0.4 * beat + 0.2 }); }
  // Bett: Uhr springt weiter
  w.clock.visible = true;
  // Zähne: Säure-Blasen, Löcher ab Monat 1
  w.acid.forEach((m: THREE.Mesh, i: number) => { m.visible = k === 9; if (!m.visible) return; const r = rnd(i + 8), p = (t * 0.5 + r()) % 1; m.position.set(MOUTH.x + (r() - 0.5) * 3.6, 1.6 + p * 1.0, -0.5 + r() * 0.4); });
  w.teeth.forEach((th: THREE.Mesh, i: number) => ((th.material as THREE.MeshToonMaterial).color.set(k === 9 && i % 2 && t > W(9, "Zähne") ? "#f4e8a8" : "#ffffff")));
  w.holes.forEach((h: THREE.Mesh) => (h.visible = k === 9 && t > W(9, "Zähne") + 0.6));
  // Notaufnahme
  (w.siren.material as THREE.MeshToonMaterial).emissiveIntensity = 1 + Math.max(0, Math.sin(t * 12)) * 2.5;
  if (k === 13) { acts.push({ o: DOC, p: V(ER.x - 1.2, 0, -1.6), expr: "stern", opts: { arm: "point", armK: 1 } }); acts.push({ o: KIRO, p: V(ER.x + 0.4, 0, -1.4), expr: "dazed", opts: { arm: "chest" } }); fx.push({ k: "stars", p: V(ER.x + 0.4, 1.6, -1.3), s: 0.4 }); }
  placePov(w.pov, cam.pos, cam.look, t, s.pov === 1, 0.3 + 0.6 * sm(S[2] + 0.8, S[2] + 1.6, t));
  placePov(w.pov2, cam.pos, cam.look, t, s.pov === 2, 0.05);
  react(acts, fx, ({ 4: "steam", 12: "smoke" } as Record<number, string>)[k]); // Kiro reagiert auf die Zahl
  return { cam, env: hopEnv ?? s.env, acts, fx };
};

const Day: React.FC<{ t: number; a: number; b: number; text: string; col: string }> = ({ t, a, b, text, col }) => (t < a || t > b ? null :
  <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center" }}><Box bg={col} col="#fff" size={80}>{text}</Box></div>);
const Hook: React.FC<{ t: number }> = ({ t }) => { if (t >= S[1]) return null; const p = 1 + 0.03 * Math.sin(t * 6); const out = Math.min(1, Math.max(0, (S[1] - t) / 0.25));
  return (<div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: out, transform: `scale(${p})` }}>
    <div style={{ ...txt(104, "#ffffff") }}>Nur noch<br /><span style={{ color: "#3aff6a" }}>Energy-Drinks</span>?! ⚡</div></div>); };
const Ov: React.FC = () => { const t = useT(); const mg = Math.round(80 * Math.min(10, Math.max(1, (t - W(4, "zehn")) * 6))); return (<>
  <Hook t={t} />
  <Pop t={t} a={S[1]} b={S[2]} top={420}><Box>👀 Monat 1: ganz am Ende</Box></Pop>
  <Day t={t} a={S[2]} b={S[7] - 0.1} text="📅 TAG 1" col="#2a8ad8" />
  <Day t={t} a={S[7]} b={S[10] - 0.1} text="📅 TAG 3" col="#f08a2c" />
  <Day t={t} a={S[10]} b={S[12] - 0.1} text="📅 WOCHE 1" col="#c8402a" />
  <Day t={t} a={S[12]} b={S[14] - 0.1} text="📅 MONAT 1" col="#8a1a2a" />
  <Pop t={t} a={W(3, "Koffein")} b={W(3, "Zucker")} top={420}><Box bg="#3aff6a">☕ <Num t={t} a={W(3, "Koffein")} v={80} /> mg Koffein</Box></Pop>
  <Pop t={t} a={W(3, "Zucker")} b={S[4]} top={420}><Box>🧊 9 Zuckerwürfel</Box></Pop>
  <Pop t={t} a={W(4, "zehn")} b={S[5]} top={420}><div style={txt(130, "#ffe14a")}>{mg} mg</div></Pop>
  <Pop t={t} a={W(4, "doppelt")} b={S[5]} top={590}><Box bg="#e2453c" col="#fff">2 × zu viel ⚠️</Box></Pop>
  <Pop t={t} a={W(5, "Herz")} b={S[6]} top={420}><Box bg="#e2202e" col="#fff">💓 Herzrasen</Box></Pop>
  <Pop t={t} a={W(6, "Decke")} b={S[7]} top={420}><Box bg="#241726" col="#ff3a3a">🕒 03:12 – hellwach</Box></Pop>
  <Pop t={t} a={W(7, "Absturz")} b={S[8]} top={420}><div style={txt(120, "#ff8a3a")}>Absturz 📉</div></Pop>
  <Pop t={t} a={W(8, "Kopfweh")} b={S[9]} top={420}><Box>🤕 Kopfweh</Box></Pop>
  <Pop t={t} a={W(9, "Säure")} b={S[10]} top={420}><Box bg="#c8ff3a">🦷 Säure-Angriff</Box></Pop>
  <Pop t={t} a={W(10, "Eiweiß")} b={S[11]} top={420}><div style={txt(90)}>❌ Eiweiß<br />❌ Fett<br />❌ Nährstoffe</div></Pop>
  <Pop t={t} a={W(11, "Muskeln")} b={S[12]} top={420}><Box>💪📉 Muskeln weg</Box></Pop>
  <Pop t={t} a={W(12, "Zucker")} b={S[13]} top={420}><div style={txt(120, "#ffffff")}><Num t={t} a={W(12, "Zucker")} v={270} /> g Zucker / Tag</div></Pop>
  <Pop t={t} a={W(13, "Notaufnahme")} b={S[14]} top={420}><Box bg="#e2453c" col="#fff">🚑 Notaufnahme</Box></Pop>
  <Stamp t={t} a={W(14, "Nur")} b={S[15]} text="NUR KURZ" col="#e2453c" />
  <Pop t={t} a={W(15, "Wasser")} b={S[16]} top={420}><Box bg="#4ab8ff" col="#fff">💧 lieber Wasser</Box></Pop>
  <Pop t={t} a={S[16]} b={S[17]} top={420}><Box>Wie viele Dosen<br />pro Woche? 💬</Box></Pop>
  <Pop t={t} a={S[17]} b={END} top={420}><Box bg="#e2453c" col="#fff">Folgen für mehr ➕</Box></Pop>
</>); };
export const Film: React.FC = () => <Shell build={build} frame={shock(frame, TC)} bg="#1a1a3a"><Ov /></Shell>;
void glowMat;
