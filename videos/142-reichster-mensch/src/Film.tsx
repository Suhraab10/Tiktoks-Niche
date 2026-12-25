// Video 142 „Reichster Mensch pro Minute“: Tresor mit Münzberg + Live-Zähler → 900 Mrd. → +200 Mrd. dieses Jahr → 380.000 $/min
// → 6.000 $/s = Gebrauchtwagen pro Atemzug → Video-Zähler → nur Aktienwert → Arbeiter 50.000/Jahr → 8 Jahre/Minute, 450 Jahre/Stunde
// → 18 Mio. Jahre → Urzeit. Ego: Satz 6 (Handy mit diesem Video) und Satz 9 (am Schreibtisch, Kalender).
import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from "remotion";
import * as THREE from "three";
import { Shell, makeTime, subCut, Num, droneHop, shock, react, V, T, box, cyl, sph, cone, group, sign, glowMat, canvasTex, rnd, path, off, shotU, sm, pop, Pop, Box, Stamp, txt, useT, KIRO, people, Frame, Act, FxA, Env, K3, Outfit, makePov, placePov } from "../../_cartoon/kit";
import WORDS from "../assets/voice/words.json";
const { S, W, segAt, END, TOTAL } = makeTime(WORDS);
const TC = W(12, "Millionen"); // Schock-Frame 0: Höhepunkt des Videos
export { TOTAL };

const RICH: Outfit = { jacket: "#1a1a1e", pants: "#1a1a1e", boots: "#1a1a1e", build: "tall", hat: "hair", hair: "#5a3a2a", skin: "#f5d8c0", bowtie: "#c8102e" };
const WORKER: Outfit = { jacket: "#2a7ad8", pants: "#3a3a4a", boots: "#2a1a1a", build: "adult", hat: "hair", hair: "#3a2416", glasses: true };
const CAVE: Outfit = { jacket: "#8a5a2a", pants: "#8a5a2a", boots: "#c88a5a", build: "stout", hat: "hair", hair: "#3a2416", beard: "#3a2416", skin: "#d8a070" };
const phoneTex = () => canvasTex(220, 400, (g, w, h) => { g.fillStyle = "#1a1a1e"; g.fillRect(0, 0, w, h); g.fillStyle = "#0e3a1e"; g.fillRect(12, 30, w - 24, h - 60); g.fillStyle = "#3aff6a"; g.font = "44px 'Lilita One'"; g.textAlign = "center"; g.fillText("+ $ $ $", w / 2, 150); g.font = "90px 'Emoji'"; g.fillText("💸", w / 2, 280); });

const VAULT = V(0, 0, 0), SPACE = V(100, 0, 0), CARS = V(200, 0, 0), OFFICE = V(300, 0, 0), AGE = V(400, 0, 0);
const build = () => {
  const root = new THREE.Group(); const w: any = { root };
  // ---------- Tresor mit Münzberg ----------
  const Vt = group(root, 0, 0, 0); box(Vt, 16, 0.1, 14, T("#3a3a42", { metalness: 0.3 }), 0, -0.05, 0).receiveShadow = true; box(Vt, 16, 6, 0.2, "#4a4a52", 0, 3, -4);
  const door = group(Vt, -4.2, 2.4, -3.85); const dr = cyl(door, 1.8, 1.8, 0.3, T("#a8a8b0", { metalness: 0.6 }), 0, 0, 0, 40); dr.rotation.x = Math.PI / 2; for (let i = 0; i < 6; i++) { const sp = box(door, 0.12, 1.6, 0.12, "#6a6a72", 0, 0, 0.25); sp.rotation.z = (i * Math.PI) / 3; }
  const goldM = T("#f2c418", { emissive: "#c89a00", emissiveIntensity: 0.5, metalness: 0.4 });
  w.hill = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 16), goldM, 900); Vt.add(w.hill); w.hillN = 0;
  { const m = new THREE.Matrix4(), q = new THREE.Quaternion(); for (let i = 0; i < 900; i++) { const r = rnd(i + 1), a = r() * 7, rr = Math.sqrt(r()) * 3.0, hh = Math.max(0, 2.2 - rr * 0.72) * r(); q.setFromEuler(new THREE.Euler((r() - 0.5) * 1.2, r() * 3, (r() - 0.5) * 1.2)); m.compose(V(Math.cos(a) * rr + 0.6, hh + 0.03, Math.sin(a) * rr - 1.4), q, V(1, 1, 1)); w.hill.setMatrixAt(i, m); } }
  for (let i = 0; i < 10; i++) { const r = rnd(i + 99); box(Vt, 0.6, 0.25, 0.3, goldM, -5 + r() * 1.6, 0.13 + Math.floor(i / 4) * 0.26, 1 + (i % 4) * 0.32); }
  w.rain = Array.from({ length: 40 }, () => { const c = cyl(root, 0.12, 0.12, 0.04, goldM, 0, -9, 0, 14); return c; });
  w.bills = Array.from({ length: 24 }, () => { const b = box(root, 0.36, 0.01, 0.18, T("#6ad84a", { emissive: "#3a8a2a", emissiveIntensity: 0.3 }), 0, -9, 0); return b; });
  // ---------- Raketen-Startplatz ----------
  const Sp = group(root, SPACE.x, 0, 0); box(Sp, 80, 0.1, 60, "#c8b890", 0, -0.05, -10).receiveShadow = true; box(Sp, 6, 0.3, 6, "#6a6a72", 0, 0.15, -6);
  w.rocket = group(Sp, 0, 0.3, -6); cyl(w.rocket, 0.55, 0.55, 6, "#f4f4f8", 0, 3, 0, 24); cone(w.rocket, 0.55, 1.4, "#f4f4f8", 0, 6.7, 0, 24); for (let i = 0; i < 4; i++) { const f = box(w.rocket, 0.08, 1.2, 0.8, "#2a2a30", 0, 0.6, 0); f.rotation.y = (i * Math.PI) / 2; f.position.set(Math.cos((i * Math.PI) / 2) * 0.6, 0.6, Math.sin((i * Math.PI) / 2) * 0.6); }
  w.flame = cone(w.rocket, 0.5, 2.2, T("#ffa020", { emissive: "#ff7a00", emissiveIntensity: 2 }), 0, -1.1, 0, 16); w.flame.rotation.x = Math.PI;
  for (let i = 0; i < 2; i++) box(Sp, 0.4, 9, 0.4, "#8a2a2a", 2.0 + i * 0.01, 4.5, -6.6);
  // ---------- Autohaus (ein Auto pro Atemzug) ----------
  const Ca = group(root, CARS.x, 0, 0); box(Ca, 60, 0.1, 30, "#4a4a52", 0, -0.05, -4).receiveShadow = true; for (let i = 0; i < 12; i++) box(Ca, 0.15, 0.02, 2, "#f4f1ea", -10 + i * 2, 0.01, -2);
  w.cars = Array.from({ length: 10 }, (_, i) => { const c = group(Ca, -9 + i * 2, 0, -2); const col = ["#e2453c", "#2a8ad8", "#f2c418", "#3ad85a", "#8a4ad8"][i % 5]; box(c, 1.6, 0.5, 0.85, col, 0, 0.45, 0); box(c, 0.9, 0.42, 0.8, col, -0.1, 0.9, 0); box(c, 0.92, 0.3, 0.82, T("#bfe8ff", { emissive: "#bfe8ff", emissiveIntensity: 0.3 }), -0.1, 0.92, 0); for (const x of [-0.5, 0.5]) for (const z of [-0.43, 0.43]) { const wh = cyl(c, 0.2, 0.2, 0.1, "#1a1a1e", x, 0.2, z, 12); wh.rotation.x = Math.PI / 2; } c.rotation.y = 0.5; return c; });
  // ---------- Büro ----------
  const Of = group(root, OFFICE.x, 0, 0); box(Of, 12, 0.1, 10, "#8a8a92", 0, -0.05, 0).receiveShadow = true; box(Of, 12, 5, 0.2, "#c8d8e8", 0, 2.5, -3); box(Of, 0.2, 5, 10, "#c8d8e8", -4, 2.5, 0);
  const dk = group(Of, 0, 0, -1.2); box(dk, 2.2, 0.08, 1.0, "#f4f1ea", 0, 0.85, 0); for (const [x, z] of [[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]]) box(dk, 0.06, 0.85, 0.06, "#8a8a92", x, 0.42, z); box(dk, 1.0, 0.65, 0.05, T("#4ab8ff", { emissive: "#4ab8ff", emissiveIntensity: 0.8 }), 0, 1.3, -0.3); box(dk, 0.8, 0.03, 0.3, "#2a2a30", 0, 0.9, 0.1);
  w.cal = group(Of, -1.8, 2.5, -2.88); box(w.cal, 1.0, 1.1, 0.04, "#ffffff", 0, 0, 0); box(w.cal, 1.0, 0.25, 0.05, "#e2453c", 0, 0.45, 0.01);
  w.calN = ["2026", "2031", "2034"].map((y, i) => { const sg = sign(w.cal, y, 0.85, 0.5, "#ffffff", "#241726", 0, -0.08, 0.03 + i * 0.001); return sg; });
  // ---------- Urzeit ----------
  const Ag = group(root, AGE.x, 0, 0); box(Ag, 80, 0.1, 60, "#8ab85a", 0, -0.05, -10).receiveShadow = true; for (let i = 0; i < 6; i++) { const r = rnd(i + 200); cone(Ag, 4 + r() * 3, 6 + r() * 4, "#8a6a4a", -20 + i * 8, 3, -22 - r() * 6, 7); }
  const cv = group(Ag, -2.2, 0, -3); sph(cv, 2.4, "#7a6a5a", 0, 0.6, 0).scale.set(1.3, 1, 1); sph(cv, 1.2, "#2a1a1a", 0.2, 0.6, 1.4).scale.set(1, 1.1, 0.6);
  w.fire = cone(Ag, 0.35, 0.7, T("#ffa020", { emissive: "#ff7a00", emissiveIntensity: 1.8 }), 0.8, 0.35, -0.4, 8); const fl = new THREE.PointLight("#ffa050", 5, 6, 1.6); fl.position.set(AGE.x + 0.8, 1, -0.4); root.add(fl);
  w.pot = group(Ag, -0.2, 0, -0.2); cyl(w.pot, 0.3, 0.22, 0.4, "#a85a3a", 0, 0.2, 0, 14); for (let i = 0; i < 3; i++) cyl(w.pot, 0.08, 0.08, 0.02, goldM, -0.08 + i * 0.08, 0.42 + i * 0.02, 0, 10);
  w.mammoth = group(Ag, 5, 0, -6); sph(w.mammoth, 1.3, "#7a4a2a", 0, 1.9, 0).scale.set(1.4, 1, 1); sph(w.mammoth, 0.7, "#7a4a2a", 1.6, 2.4, 0); for (const [x, z] of [[-0.8, -0.5], [0.8, -0.5], [-0.8, 0.5], [0.8, 0.5]]) cyl(w.mammoth, 0.28, 0.28, 1.2, "#6a3a1a", x, 0.6, z, 10);
  for (const s of [-1, 1]) { const tk = cyl(w.mammoth, 0.06, 0.1, 1.2, "#f4ecd8", 2.0, 1.8, s * 0.3, 8); tk.rotation.z = -0.9; }
  w.pov = makePov(root, "#a8d8f8", phoneTex(), 0.11, 0.2); w.pov2 = makePov(root, "#2a7ad8");
  return w;
};

const GOLD: Env = { bg: "#1a1a22", sky: "#fff0c0", ground: "#3a3a42", hemi: 1.3, sun: 2.0, sunC: "#ffe8a0" };
const SKY: Env = { bg: "#6ab8ff", sky: "#eaf6ff", ground: "#c8b890", hemi: 1.6, sun: 2.6, sunC: "#fff0d8", fog: 0.006 };
const LOT: Env = { bg: "#2a2a3a", sky: "#c8d8ff", ground: "#4a4a52", hemi: 1.4, sun: 2.0, sunC: "#ffffff" };
const OFF: Env = { bg: "#c8d8e8", sky: "#ffffff", ground: "#8a8a92", hemi: 1.6, sun: 2.0, sunC: "#ffffff" };
const STONE: Env = { bg: "#f0a060", sky: "#ffe0b0", ground: "#8ab85a", hemi: 1.5, sun: 2.2, sunC: "#ffc080", fog: 0.012 };
type Shot = { pos: K3[]; look: K3[]; env: Env; fov?: number; pov?: number };
const sh = (pos: K3[], look: K3[], env: Env, fov?: number, pov = 0): Shot => ({ pos, look, env, fov, pov });
const RIP = V(-0.8, 0, 2.6), DUP = V(0.8, 0, 2.8), WKP = V(OFFICE.x, 0, -0.4);
const SHOTS: Shot[] = [
  sh(off(VAULT, [0.3, 2.4, 9.6], [0.1, 2.0, 7.6]), off(VAULT, [0, 1.4, 1.0], [0, 1.2, 1.6]), GOLD),                   // 0 Hook
  sh(off(VAULT, [3.6, 0.5, 3.2], [3.0, 0.55, 2.6]), off(VAULT, [0.6, 1.4, -1.0]), GOLD),                                  // 1 Froschperspektive Münzberg
  sh(off(VAULT, [-2.6, 1.8, 5.8], [-1.9, 1.6, 5.2]), off(VAULT, [-0.8, 1.2, 2.6]), GOLD),                                 // 2 der Reichste
  sh(off(SPACE, [-8, 3, 10], [6, 6, 12]), off(SPACE, [0, 3, -6], [0, 8, -6]), SKY),                                       // 3 Rakete: +200 Mrd
  sh(off(VAULT, [0.6, 7.5, 3.0], [0.6, 6.5, 2.0]), off(VAULT, [0.6, 0.5, -1.2]), GOLD),                                   // 4 von oben: Münzregen
  sh([[CARS.x - 10, 2.0, 4], [CARS.x + 8, 2.4, 4]], [[CARS.x - 9, 0.6, -2], [CARS.x + 9, 0.6, -2]], LOT),                 // 5 Autos am Fließband
  sh(off(VAULT, [0.8, 1.25, 2.9], [0.8, 1.25, 2.8]), off(VAULT, [0.7, 0.9, 1.8], [0.6, 1.2, -1.2]), GOLD, 62, 1),         // 6 EGO: Handy
  sh(off(VAULT, [-2.0, 1.5, 5.4], [-1.6, 1.45, 5.0]), off(VAULT, [-0.8, 1.2, 2.6]), GOLD),                                // 7 nur Aktienwert
  sh(off(OFFICE, [2.6, 2.0, 3.6], [1.8, 1.7, 3.0]), off(OFFICE, [0, 1.0, -0.6]), OFF),                                    // 8 Arbeiter
  sh(off(OFFICE, [0, 1.3, -0.35], [0, 1.3, -0.4]), off(OFFICE, [0, 1.15, -1.5], [-1.8, 2.5, -2.9]), OFF, 62, 2),           // 9 EGO: Schreibtisch → Kalender
  sh(off(OFFICE, [-1.0, 0.5, 1.6], [-0.6, 0.55, 1.2]), off(OFFICE, [-1.4, 2.2, -2.6]), OFF),                              // 10 450 Jahre
  sh(off(VAULT, [0, 3.4, 9], [0, 2.4, 6]), off(VAULT, [0.6, 1.2, -1.2]), GOLD),                                           // 11 und sein ganzes Geld?
  sh([[AGE.x - 12, 9, 14], [AGE.x - 3, 3, 6]], off(AGE, [0, 1, -2]), STONE),                                               // 12 18 Mio. Jahre: Zeitreise
  sh(off(AGE, [3.0, 2.6, 7.0], [2.4, 2.3, 6.0]), off(AGE, [3.0, 1.6, -5.0]), STONE),                                      // 13 Urzeit-Tiere
  sh(off(AGE, [-0.1, 1.5, 4.2], [-0.2, 1.4, 3.5]), off(AGE, [-0.4, 0.8, 0.1]), STONE),                                   // 14 Steinzeit-Sparer
  sh(off(VAULT, [1.5, 1.5, 6.3], [1.3, 1.45, 6.0]), off(VAULT, [0.8, 1.0, 2.8]), GOLD),                                   // 15 Kommentar
  sh(off(VAULT, [1.3, 1.45, 6.0], [0.3, 2.4, 9.6]), off(VAULT, [0.8, 1.0, 2.8], [0, 1.4, 1.0]), GOLD),                    // 16 Outro
];

const frame = (t: number, w: any): Frame => {
  const k = segAt(t), u = shotU(t, S[k], S[k + 1]), s = SHOTS[k]; const acts: Act[] = [], fx: FxA[] = [];
  const cam = { pos: path(s.pos, u), look: path(s.look, u), fov: s.fov ?? 44 };
  if (!s.pov && ![1, 5].includes(k)) subCut(cam, t, S[k], S[k + 1], k); // 1, 5: Figur zu nah bzw. leere Straße
  const hopEnv = droneHop(cam, t, S, k, SHOTS);
  // Münzberg wächst über das ganze Video
  w.hill.count = Math.round(300 + 600 * Math.min(1, t / END));
  const rainOn = s.env === GOLD && (k === 0 || k === 4 || k === 6 || k === 11);
  w.rain.forEach((c: THREE.Mesh, i: number) => { c.visible = rainOn; if (!rainOn) return; const r = rnd(i + 7), p = (t * 0.8 + r()) % 1; c.position.set(0.6 + (r() - 0.5) * 5, 6 - p * 5.5, -1.4 + (r() - 0.5) * 4); c.rotation.set(t * 3 + i, t * 2, 0); });
  w.bills.forEach((b: THREE.Mesh, i: number) => { const on = k === 3 || k === 12; b.visible = on; if (!on) return; const base = k === 3 ? SPACE : AGE, r = rnd(i + 30), p = (t * 0.4 + r()) % 1; b.position.set(base.x + (r() - 0.5) * 8, 7 - p * 7, (r() - 0.5) * 6 - 2); b.rotation.set(t * 2 + i, t + i, t * 1.5); });
  if (s.env === GOLD) {
    let re: any = "smug", ro: any = { arm: "hips" }, de: any = "awe", dop: any = { arm: "chest" };
    if (k === 0) { de = t > W(0, "sieben") ? "shock" : "awe"; re = "smug"; } if (k === 1) { de = "puzzled"; fx.push({ k: "q", p: DUP.clone().add(V(0.32, 1.6, 0)), s: 0.32 * pop(t, S[1] + 0.3) }); }
    if (k === 2) { re = "delighted"; ro = { wave: Math.sin(t * 6) * 0.5 + 0.5 }; } if (k === 4) { re = "laugh_xd"; ro = { arm: "up", armK: 1 }; de = "shock"; }
    if (k === 7) { re = "worried"; ro = { arm: "shrug", armK: 1 }; de = "thinking"; } if (k === 11) { de = "fear"; re = "smug"; }
    if (k === 15) { de = "thinking"; fx.push({ k: "q", p: DUP.clone().add(V(0.32, 1.6, 0)), s: 0.3 * pop(t, S[15] + 0.3) }); } if (k === 16) { de = "delighted"; dop = { wave: Math.sin(t * 9) * 0.5 + 0.5 }; re = "smile"; ro = { wave: Math.sin(t * 9 + 1) * 0.5 + 0.5 }; }
    acts.push({ o: RICH, p: RIP, expr: re, opts: ro }); if (k !== 6) acts.push({ o: KIRO, p: DUP, expr: de, opts: dop });
    if (k === 7) { fx.push({ k: "sweat", p: RIP.clone().add(V(0.32, 1.7, 0)), s: 0.4 }); }
  }
  // Rakete steigt
  if (k === 3) { const q = sm(S[3] + 0.4, S[4], t); w.rocket.position.y = 0.3 + q * q * 14; w.flame.scale.set(1, 1 + 0.3 * Math.sin(t * 30), 1); acts.push({ o: RICH, p: V(SPACE.x - 3, 0, -1), expr: "delighted", opts: { arm: "up", armK: 1 } }); } else w.rocket.position.y = 0.3;
  w.flame.visible = k === 3;
  // Autos: ein neues pro Sekunde
  w.cars.forEach((c: THREE.Group, i: number) => { const on = k === 5 && (t - S[5]) * 1.6 > i; c.visible = k === 5 && on; c.scale.setScalar(Math.max(0.01, pop(t, S[5] + i / 1.6))); });
  if (k === 5) fx.push({ k: "wind", p: V(cam.pos.x + 1.4, 1.6, 1.6), s: 0.4 });
  // Büro
  w.calN.forEach((sg: THREE.Object3D, i: number) => (sg.visible = k === 10 ? i === Math.min(2, Math.floor((t - S[10]) * 1.4)) : i === (k === 9 && t > W(9, "acht") ? 1 : 0)));
  if (s.env === OFF && k !== 9) acts.push({ o: WORKER, p: WKP, expr: k === 10 ? "dazed" : "tired", opts: { mode: "sit", arm: "reach", armK: 1 } });
  if (k === 8) fx.push({ k: "sweat", p: WKP.clone().add(V(0.3, 1.2, 0.1)), s: 0.4 }); if (k === 10) fx.push({ k: "zzz", p: WKP.clone().add(V(0.3, 1.3, 0.1)), s: 0.4 });
  // Urzeit
  w.fire.scale.set(1, 0.85 + 0.25 * Math.sin(t * 13), 1); w.mammoth.position.x = 6 - ((t * 0.5) % 5); w.mammoth.rotation.y = Math.PI;
  if (k === 14) { acts.push({ o: CAVE, p: V(AGE.x - 0.7, 0, 0.4), expr: "determined", opts: { prop: "pouch", reach: 0.7 } }); fx.push({ k: "sweat", p: V(AGE.x - 0.4, 1.5, 0.5), s: 0.4 }); }
  if (false) acts.push({ o: CAVE, p: V(AGE.x + 1.6, 0, -1.0), expr: "awe", opts: { arm: "point", armK: 1 } });
  placePov(w.pov, cam.pos, cam.look, t, s.pov === 1, 0.6); placePov(w.pov2, cam.pos, cam.look, t, s.pov === 2, 0.35 + 0.15 * Math.max(0, Math.sin(t * 14)));
  react(acts, fx, ({ 9: "steam", 10: "smoke", 12: "smoke" } as Record<number, string>)[k]); // Kiro reagiert auf die Zahl
  return { cam, env: hopEnv ?? s.env, acts, fx };
};

const fmt = (n: number) => Math.round(n).toLocaleString("de-DE");
const Hook: React.FC<{ t: number }> = ({ t }) => { if (t >= S[1]) return null; const p = 1 + 0.03 * Math.sin(t * 6); const out = Math.min(1, Math.max(0, (S[1] - t) / 0.25));
  return (<div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: out, transform: `scale(${p})` }}>
    <div style={{ ...txt(100, "#ffffff") }}>1 Minute von ihm =<br /><span style={{ color: "#ffe14a" }}>7 Jahre</span> von dir 😳</div></div>); };
// Echter Einstieg: gemeinfreier NASA-Clip (Elon Musk an Startrampe 39A, 2019), dann Schnitt in den Cartoon
const Real: React.FC<{ t: number }> = ({ t }) => t >= S[1] ? null : (<AbsoluteFill style={{ opacity: Math.min(1, (S[1] - t) / 0.2) }}>
  <Sequence durationInFrames={Math.ceil(S[1] * 30) + 2}><OffthreadVideo src={staticFile("musk-nasa.mp4")} muted style={{ width: 1080, height: 1920 }} /></Sequence>
  <div style={{ position: "absolute", top: 1560, left: 0, right: 0, textAlign: "center", ...txt(40, "#ffffff", 6) }}>🎥 Echt: NASA-Video · 2019</div></AbsoluteFill>);
const Ov: React.FC = () => { const t = useT(); const live = 6430 * Math.max(0, t); return (<>
  <Real t={t} />
  <Hook t={t} />
  <div style={{ position: "absolute", top: 170, left: 0, right: 0, display: "flex", justifyContent: "center" }}><Box bg="#241726" col="#3aff6a" size={58}>💰 seit Videostart: +{fmt(live)} $</Box></div>
  <Pop t={t} a={S[1]} b={S[2]} top={420}><Box>👀 Die absurde Zahl: am Ende</Box></Pop>
  <Pop t={t} a={W(2, "Elon")} b={S[3]} top={420}><div style={txt(110, "#ffe14a")}>900.000.000.000 $</div></Pop>
  <Pop t={t} a={W(3, "zweihundert")} b={S[4]} top={420}><Box bg="#3ad85a" col="#fff">📈 +<Num t={t} a={W(3, "zweihundert")} v={200} /> Mrd. in 2026</Box></Pop>
  <Pop t={t} a={W(4, "dreihundertachtzigtausend")} b={S[5]} top={420}><div style={txt(120, "#ffe14a")}>380.000 $ / Minute</div></Pop>
  <Pop t={t} a={W(5, "Sekunde")} b={S[6]} top={420}><Box>🚗 6.000 $ / Sekunde</Box></Pop>
  <Pop t={t} a={W(6, "halbe")} b={S[7]} top={420}><Box bg="#3ad85a" col="#fff">📱 ≈ 500.000 $ pro Video</Box></Pop>
  <Pop t={t} a={W(7, "Gehalt")} b={S[8]} top={420}><Box bg="#f08a2c" col="#fff">📊 Aktienwert, kein Gehalt</Box></Pop>
  <Pop t={t} a={W(8, "fünfzigtausend")} b={S[9]} top={420}><Box>👷 50.000 / Jahr</Box></Pop>
  <Pop t={t} a={W(9, "acht")} b={S[10]} top={420}><div style={txt(120, "#ffe14a")}>1 Minute = <Num t={t} a={W(9, "acht")} v={8} /> Jahre</div></Pop>
  <Pop t={t} a={W(10, "vierhundertfünfzig")} b={S[11]} top={420}><div style={txt(120, "#ff8a3a")}>1 Stunde = <Num t={t} a={W(10, "vierhundertfünfzig")} v={450} /> Jahre</div></Pop>
  <Pop t={t} a={S[11]} b={S[12]} top={420}><div style={txt(110)}>Und alles? 😨</div></Pop>
  <Stamp t={t} a={W(12, "achtzehn")} b={S[13]} text="18 MIO. JAHRE" col="#e2453c" />
  <Pop t={t} a={W(13, "Menschen")} b={S[14]} top={420}><Box bg="#8a6a4a" col="#fff">🦣 noch keine Menschen</Box></Pop>
  <Pop t={t} a={W(14, "zwei")} b={S[15]} top={420}><Box bg="#241726" col="#ffe14a">Steinzeit bis heute: &lt; 2 %</Box></Pop>
  <Pop t={t} a={S[15]} b={S[16]} top={420}><Box>Was machst du mit<br />1 Minute davon? 💬</Box></Pop>
  <Pop t={t} a={S[16]} b={END} top={420}><Box bg="#e2453c" col="#fff">Folgen für mehr ➕</Box></Pop>
</>); };
export const Film: React.FC = () => <Shell build={build} frame={shock(frame, TC)} bg="#1a1a22"><Ov /></Shell>;
void glowMat; void people;
