// Video 139 „Nach dem Essen schwimmen = ertrinken?“: Freibad, Pommes, Mama ruft → Körper: Blut zum Magen / Beine (Mythos-Version)
// → untergehen (dramatisiert) → Wahrheit: genug Blut für beides, kein Fall gefunden → echte Gefahren → Pfadfinder-Buch 1908 → FALSCH.
// Ego: Satz 1 (Pommes in der Hand, Blick zu Mama) und Satz 14 (Sprung ins Becken).
import React from "react";
import * as THREE from "three";
import { Shell, makeTime, subCut, Num, droneHop, shock, react, V, T, box, cyl, sph, cone, group, sign, glowMat, canvasTex, rnd, path, off, shotU, sm, pop, Pop, Box, Stamp, txt, useT, KIRO, people, Frame, Act, FxA, Env, K3, Outfit, makePov, placePov } from "../../_cartoon/kit";
import WORDS from "../assets/voice/words.json";
const { S, W, segAt, END, TOTAL } = makeTime(WORDS);
const TC = S[5] + 1.0; // Schock-Frame 0: Höhepunkt des Videos
export { TOTAL };

const MAMA: Outfit = { jacket: "#e2453c", pants: "#3a3a5a", boots: "#f4f1ea", build: "adult", hat: "hair", hair: "#8a5a2a", hairdo: "bun", skin: "#ffe2c2", glasses: false };
const SWIM: Outfit = { ...KIRO, bolt: undefined, sling: undefined, noButtons: true, jacket: "#f5c8a0", pants: "#2a7ad8", boots: "#f5c8a0" };
const GUARD: Outfit = { jacket: "#e2453c", pants: "#e2453c", boots: "#f5c8a0", build: "tall", hat: "cap", cap: "#f2c418", skin: "#c88a5a" };
const DOCO: Outfit = { jacket: "#f4f4f4", pants: "#3a3a4a", boots: "#1a1a1a", build: "adult", hat: "hair", hair: "#3a2416", glasses: true };
const SCOUT: Outfit = { jacket: "#8a7a3a", pants: "#6a5a2a", boots: "#3a2a1a", build: "adult", hat: "tophat", cap: "#6a5a2a", scarf: "#c8102e", moustache: "#6a4a2a" };
const fries = () => canvasTex(300, 360, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#f2c418"; for (let i = 0; i < 9; i++) { g.save(); g.translate(60 + i * 22, 150); g.rotate((i - 4) * 0.08); g.fillRect(-9, -120, 18, 150); g.restore(); }
  g.fillStyle = "#e2453c"; g.beginPath(); g.moveTo(30, 150); g.lineTo(270, 150); g.lineTo(230, 350); g.lineTo(70, 350); g.closePath(); g.fill(); g.fillStyle = "#ffffff"; g.font = "64px 'Lilita One'"; g.textAlign = "center"; g.fillText("POMMES", 150, 270); });
const book = () => canvasTex(600, 800, (g, w, h) => { g.fillStyle = "#6a5a2a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e8d8a8"; g.lineWidth = 12; g.strokeRect(30, 30, w - 60, h - 60); g.fillStyle = "#e8d8a8"; g.textAlign = "center"; g.font = "76px 'Lilita One'"; g.fillText("PFADFINDER", 300, 220); g.fillText("HANDBUCH", 300, 310); g.font = "120px 'Lilita One'"; g.fillText("1908", 300, 520); g.font = "110px 'Emoji'"; g.fillText("⛺", 300, 700); });

const POOL = V(0, 0, 0), BODY = V(100, 0, 0), UNDER = V(200, 0, 0), LIB = V(300, 0, 0);
const build = () => {
  const root = new THREE.Group(); const w: any = { root };
  // ---------- Freibad ----------
  const P = group(root, 0, 0, 0); box(P, 60, 0.1, 40, "#6ac84a", 0, -0.06, 0).receiveShadow = true; box(P, 12, 0.12, 9, "#e8e0d0", 0, 0, -3.5).receiveShadow = true;
  w.water = box(P, 9, 0.1, 6, T("#3ab8ff", { transparent: true, opacity: 0.85, emissive: "#1a7ad8", emissiveIntensity: 0.3 }), 0, 0.02, -4.5);
  for (let i = 0; i < 4; i++) box(P, 9, 0.04, 0.06, "#f4f1ea", 0, 0.08, -2.6 - i * 1.3);
  const lad = group(P, 3.6, 0, -1.4); for (const x of [-0.2, 0.2]) cyl(lad, 0.03, 0.03, 1.0, "#c8c8d0", x, 0.5, 0, 8);
  const tw = group(P, 5.8, 0, -4.5); for (const [x, z] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) box(tw, 0.08, 2.4, 0.08, "#f4f1ea", x, 1.2, z); box(tw, 1.1, 0.1, 1.1, "#f4f1ea", 0, 2.4, 0); box(tw, 1.0, 0.9, 0.08, "#e2453c", 0, 2.9, -0.5);
  const ki = group(P, -5.2, 0, 0.4); box(ki, 2.6, 2.0, 1.4, "#f2c418", 0, 1.0, 0); w.kiosk = sign(ki, "POMMES 🍟", 2.4, 0.6, "#e2453c", "#ffffff", 0, 2.4, 0.72); box(ki, 2.0, 0.8, 0.05, "#2a2a30", 0, 1.3, 0.71);
  for (let i = 0; i < 4; i++) { const u = group(P, -9.4 + i * 2.2, 0, 3.4); cyl(u, 0.04, 0.04, 2.2, "#f4f1ea", 0, 1.1, 0, 8); cone(u, 1.1, 0.5, ["#e2453c", "#2a7ad8", "#f2c418", "#3ad85a"][i], 0, 2.3, 0, 12); }
  const lo = group(P, -2.2, 0, 1.8); box(lo, 0.8, 0.25, 1.8, "#f4f1ea", 0, 0.3, 0); box(lo, 0.8, 0.7, 0.1, "#f4f1ea", 0, 0.6, -0.9).rotation.x = 0.4;
  sph(P, 2.4, T("#fff4b0", { emissive: "#ffe060", emissiveIntensity: 1.2 }), 12, 22, -40).castShadow = false;
  w.splash = Array.from({ length: 16 }, () => sph(root, 0.08, T("#bfeaff", { emissive: "#bfeaff", emissiveIntensity: 0.6 }), 0, -9, 0));
  // ---------- Körper-Querschnitt ----------
  const B = group(root, BODY.x, 0, 0); box(B, 30, 30, 0.2, "#4a3a7a", 0, 2, -3); box(B, 30, 0.1, 30, "#3a2a5a", 0, -1, 0);
  const sil = T("#ffd8b8", { transparent: true, opacity: 0.5, emissive: "#f5b890", emissiveIntensity: 0.35, depthWrite: false });
  sph(B, 0.65, sil, 0, 4.4, 0); cyl(B, 1.0, 0.85, 2.4, sil, 0, 2.7, 0, 24); for (const s of [-1, 1]) { cyl(B, 0.28, 0.24, 2.4, sil, s * 0.45, 0.4, 0, 16); const a = cyl(B, 0.2, 0.18, 2.0, sil, s * 1.25, 2.9, 0, 16); a.rotation.z = s * 0.25; }
  w.stom = sph(B, 0.48, T("#ff8a9a", { emissive: "#e2453c", emissiveIntensity: 0.3 }), 0.25, 2.7, 0.2); w.stom.scale.set(1.2, 0.8, 0.7);
  sph(B, 0.22, T("#e2202e", { emissive: "#e2202e", emissiveIntensity: 0.5 }), -0.15, 3.4, 0.3);
  w.blood = Array.from({ length: 40 }, (_, i) => sph(B, 0.11, T("#ff2a3a", { emissive: "#ff2020", emissiveIntensity: 0.9 }), 0, 0, 0));
  // ---------- unter Wasser (Mythos-Version) ----------
  const U = group(root, UNDER.x, 0, 0); box(U, 40, 0.2, 40, "#2a8ab8", 0, -3, 0); for (let i = 0; i < 4; i++) box(U, 0.1, 0.05, 40, "#1a5a8a", -4 + i * 2.6, -2.88, 0);
  w.bub = Array.from({ length: 20 }, () => sph(root, 0.06, T("#ffffff", { transparent: true, opacity: 0.7, emissive: "#ffffff", emissiveIntensity: 0.5 }), 0, -9, 0));
  // ---------- Bibliothek 1908 ----------
  const Lb = group(root, LIB.x, 0, 0); box(Lb, 12, 0.1, 10, "#6a3a1a", 0, -0.05, 0).receiveShadow = true; box(Lb, 12, 5, 0.2, "#8a5a3a", 0, 2.5, -3);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 18; i++) { const rr = rnd(r * 30 + i); box(Lb, 0.22, 0.6 + rr() * 0.2, 0.5, ["#8a2a2a", "#2a5a3a", "#2a3a6a", "#a8783a"][(i + r) % 4], -4.2 + i * 0.5, 0.7 + r * 0.95, -2.6); }
  const tb = group(Lb, 0.6, 0, -0.8); box(tb, 1.8, 0.08, 1.0, "#5a2a1a", 0, 0.9, 0); for (const [x, z] of [[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.4], [0.8, 0.4]]) box(tb, 0.08, 0.9, 0.08, "#4a2a1a", x, 0.45, z);
  w.book = box(tb, 0.6, 0.8, 0.06, T("#ffffff", { map: book() }), 0, 1.35, 0.1); w.book.rotation.x = -0.4;
  const lamp = new THREE.PointLight("#ffe0a0", 4, 5, 1.6); lamp.position.set(LIB.x + 0.6, 2.4, 0); root.add(lamp);
  w.pov = makePov(root, "#f5c8a0", fries(), 0.14, 0.17);
  w.pov2 = makePov(root, "#f5c8a0");
  return w;
};

const SUN: Env = { bg: "#8ad0ff", sky: "#eaf6ff", ground: "#6ac84a", hemi: 1.7, sun: 2.8, sunC: "#fff0d8", fog: 0.008 };
const INSIDE: Env = { bg: "#4a3a7a", sky: "#ffe8f0", ground: "#3a2a5a", hemi: 1.9, sun: 1.4, sunC: "#ffffff" };
const WET: Env = { bg: "#1a6a9a", sky: "#8ad8ff", ground: "#0a3a5a", hemi: 1.3, sun: 1.2, sunC: "#bfeaff", fog: 0.09 };
const OLD: Env = { bg: "#8a5a3a", sky: "#ffe0b0", ground: "#6a3a1a", hemi: 1.4, sun: 1.8, sunC: "#ffd8a0" };
type Shot = { pos: K3[]; look: K3[]; env: Env; fov?: number; pov?: number };
const sh = (pos: K3[], look: K3[], env: Env, fov?: number, pov = 0): Shot => ({ pos, look, env, fov, pov });
const DUP = V(0.6, 0, 0.2), MAP = V(-2.2, 0.45, 1.9), GUP = V(5.8, 2.45, -4.5), DOP = V(4.2, 0, -1.0), SCP = V(LIB.x - 0.8, 0, -0.6);
const SHOTS: Shot[] = [
  sh(off(POOL, [2.6, 2.4, 6.4], [1.6, 1.6, 4.4]), off(POOL, [0, 1.0, -1.0], [0.4, 1.0, 0]), SUN),                         // 0 Hook: Freibad
  sh(off(POOL, [0.6, 1.2, 0.4], [0.6, 1.2, 0.35]), off(POOL, [0.4, 0.6, -3], [-2.2, 1.0, 1.9]), SUN, 62, 1),               // 1 EGO: Pommes → Blick zu Mama
  sh(off(POOL, [-4.0, 1.6, 4.2], [-3.2, 1.5, 3.6]), off(POOL, [-1.2, 1.0, 1.0]), SUN),                                       // 2 seitlich: Mama + du
  sh(off(BODY, [0.6, 2.8, 10.5], [0.6, 2.7, 9.2]), off(BODY, [0.8, 2.4, 0]), INSIDE),                                               // 3 Körper: Blut zum Magen
  sh(off(BODY, [3.6, 1.8, 8.0], [2.6, 1.7, 7.4]), off(BODY, [0, 1.4, 0]), INSIDE),                                           // 4 Arme/Beine leer
  sh([[UNDER.x + 1.5, 0.2, 4.6], [UNDER.x + 0.6, -1.0, 3.6]], [[UNDER.x, 0.8, 0], [UNDER.x, -1.0, 0]], WET),            // 5 untergehen (Mythos)
  sh(off(POOL, [3.6, 0.6, 3.0], [2.8, 0.7, 2.4]), off(POOL, [0.6, 1.3, 0.2]), SUN),                                         // 6 Froschperspektive: Moment mal
  sh(off(BODY, [-2.6, 3.4, 6.0], [-1.8, 3.2, 5.4]), off(BODY, [0.2, 2.6, 0]), INSIDE),                                      // 7 Magen: etwas mehr Blut
  sh(off(BODY, [0.8, 2.4, 11.0], [0.8, 2.6, 9.8]), off(BODY, [0.9, 2.2, 0]), INSIDE),                                               // 8 genug für beides
  sh([[6, 6, 7], [5, 4, 3]], [[5.8, 2.6, -4.5], [4.6, 1.5, -2]], SUN),                                                       // 9 Rettungsschwimmer sucht
  sh(off(POOL, [2.0, 1.5, 3.5], [1.6, 1.45, 3.1]), off(POOL, [0.6, 1.0, 0.2]), SUN),                                        // 10 träge
  sh(off(POOL, [-1, 5.5, 3], [1, 5, 2]), off(POOL, [0, 0, -3.5]), SUN),                                                     // 11 von oben: echte Gefahren
  sh(off(LIB, [-2.0, 1.8, 3.2], [-1.4, 1.6, 2.6]), off(LIB, [0.4, 1.3, -0.8]), OLD),                                         // 12 Pfadfinder-Buch
  sh(off(LIB, [1.0, 1.7, 1.4], [0.8, 1.6, 1.0]), off(LIB, [0.6, 1.3, -0.7]), OLD),                                           // 13 nah: 100 Jahre weitererzählt
  sh(off(POOL, [0.6, 1.3, -0.9], [0.6, 1.25, -1.6], [0.6, 0.1, -3.2]), off(POOL, [0.6, 0.2, -4.0], [0.6, -1.5, -6]), SUN, 62, 2), // 14 EGO: Sprung
  sh(off(POOL, [1.8, 1.45, 3.5], [1.6, 1.4, 3.2]), off(POOL, [0.6, 1.0, 0.2]), SUN),                                         // 15 Kommentar
  sh(off(POOL, [1.6, 1.4, 3.2], [2.6, 2.4, 6.4]), off(POOL, [0.6, 1.0, 0.2], [0, 1.0, -1.0]), SUN),                         // 16 Outro → Start
];

const frame = (t: number, w: any): Frame => {
  const k = segAt(t), u = shotU(t, S[k], S[k + 1]), s = SHOTS[k]; const acts: Act[] = [], fx: FxA[] = [];
  const cam = { pos: path(s.pos, u), look: path(s.look, u), fov: s.fov ?? 44 };
  if (!s.pov) subCut(cam, t, S[k], S[k + 1], k);
  const hopEnv = droneHop(cam, t, S, k, SHOTS);
  w.water.position.y = 0.02 + 0.01 * Math.sin(t * 2);
  if (s.env === SUN) {
    let de: any = "delighted", dop: any = { arm: "chest" }, me: any = "stern", mo: any = { arm: "point", armK: 1, mode: "sit" };
    if (k === 0) { de = t > W(0, "Essen") ? "worried" : "delighted"; dop = { prop: "cup", reach: 0.4 }; me = "content"; mo = { mode: "sit", arm: "fold" }; }
    if (k === 2) { de = "puzzled"; me = "stern"; } if (k === 6) { de = "skeptic"; dop = { arm: "chest" }; me = "content"; mo = { mode: "sit", arm: "fold" }; }
    if (k === 10) { de = "sleepy"; dop = { arm: "chest" }; fx.push({ k: "zzz", p: DUP.clone().add(V(0.3, 1.6, 0)), s: 0.4 }); }
    if (k === 15) { de = "thinking"; fx.push({ k: "q", p: DUP.clone().add(V(0.32, 1.6, 0)), s: 0.3 * pop(t, S[15] + 0.3) }); me = "smile"; mo = { mode: "sit", arm: "fold" }; }
    if (k === 16) { de = "delighted"; dop = { wave: Math.sin(t * 9) * 0.5 + 0.5 }; me = "smile"; mo = { mode: "sit", wave: Math.sin(t * 9 + 1) * 0.5 + 0.5 }; }
    if (!s.pov && k !== 9 && k !== 11) acts.push({ o: SWIM, p: DUP, expr: de, opts: dop });
    acts.push({ o: MAMA, p: MAP, expr: k === 1 && t > W(1, "Mama") ? "angry" : me, opts: k === 1 ? { mode: "sit", arm: "point", armK: 1 } : mo });
    if (k === 1 && t > W(1, "Eine")) fx.push({ k: "bang", p: MAP.clone().add(V(0.3, 1.4, 0)), s: 0.45 });
    acts.push({ o: GUARD, p: GUP, expr: k === 9 ? "suspicious" : "content", opts: k === 9 ? { prop: "magnifier", reach: 0.8 } : { arm: "fold" }, s: 0.9, noBlob: true });
    if (k === 9) { acts.push({ o: DOCO, p: DOP, expr: "thinking", opts: { prop: "magnifier", reach: 0.8 } }); fx.push({ k: "q", p: DOP.clone().add(V(0.3, 1.7, 0)), s: 0.4 }); }
    if (k === 11) { acts.push({ o: people(3), p: V(-2.5, 0, -1.6), expr: "dazed", opts: { arm: "up", armK: 1 } }); acts.push({ o: people(5), p: V(2.2, 0, -1.6), expr: "tired", opts: { arm: "chest" } }); acts.push({ o: people(1), p: V(-0.4, 0, -1.7), expr: "laugh_xd", opts: { arm: "up", armK: 1 } }); }
    for (let i = 0; i < 3; i++) if (k !== 11) acts.push({ o: { ...people(i + 2), jacket: "#f5c8a0" }, p: V(-2.6 + i * 2.4, -0.55, -4.2 - (i % 2) * 1.2 + Math.sin(t + i) * 0.2), expr: "joy", opts: { arm: "up", armK: 1 }, s: 0.8, noBlob: true });
  }
  // Körper: Blutströme
  const toSt = k === 3 ? sm(W(3, "Blut") - 0.3, W(3, "Blut") + 0.6, t) : k === 4 ? 1 : k === 7 ? 0.5 : k === 8 ? 0.5 : 0;
  w.blood.forEach((b: THREE.Mesh, i: number) => { const r = rnd(i + 3), ph = (t * 0.45 + r()) % 1, goSt = r() < 0.3 + 0.6 * toSt;
    const from = V(BODY.x - 0.15, 3.4, 0.3), to = goSt ? V(BODY.x + 0.25, 2.7, 0.3) : (i % 2 ? V(BODY.x + (i % 4 ? 0.45 : -0.45), -0.6, 0.2) : V(BODY.x + (i % 4 ? 1.5 : -1.5), 2.1, 0.2));
    b.position.copy(from).lerp(to, ph); b.visible = s.env === INSIDE; });
  w.stom.scale.set(1.2 + 0.1 * toSt + 0.04 * Math.sin(t * 5), 0.8 + 0.08 * toSt, 0.7);
  if (s.env === INSIDE) { acts.push({ o: SWIM, p: V(BODY.x + 2.4, 0, 0.6), expr: k === 4 ? "worried" : k === 8 ? "delighted" : "thinking", opts: { arm: k === 8 ? "up" : "chest", armK: 1 }, s: 0.8 });
    if (k === 4) fx.push({ k: "q", p: V(BODY.x + 0.45, 0.6, 0.5), s: 0.4 }); if (k === 8) fx.push({ k: "stars", p: V(BODY.x, 4.2, 0.4), s: 0.5 }); }
  // unter Wasser: Krampf (dramatisiert)
  if (k === 5) { const q = sm(S[5] + 0.3, S[6], t); acts.push({ o: SWIM, p: V(UNDER.x, -0.2 - q * 1.8, 0), expr: "terror", opts: { arm: "up", armK: 1 }, roll: Math.sin(t * 6) * 0.15, noBlob: true }); fx.push({ k: "sweat", p: V(UNDER.x + 0.3, 1.2 - q * 1.8, 0.1), s: 0.4 }); }
  w.bub.forEach((m: THREE.Mesh, i: number) => { m.visible = k === 5 || (k === 14 && t > W(14, "Spring")); if (!m.visible) return; const r = rnd(i + 5), p = (t * 0.6 + r()) % 1;
    const base = k === 5 ? V(UNDER.x, -1.4, 0) : cam.pos.clone().add(V(0, -0.6, -0.6)); m.position.set(base.x + (r() - 0.5) * 1.2, base.y + p * 2.2, base.z + (r() - 0.5) * 0.8); });
  // Bibliothek
  if (k === 12 || k === 13) acts.push({ o: SCOUT, p: SCP, expr: k === 13 ? "smug" : "stern", opts: { arm: "point", armK: 1 } });
  // Sprung: Spritzer beim Eintauchen
  const dive = k === 14 ? sm(W(14, "Spring") - 0.1, W(14, "Spring") + 0.5, t) : 0;
  w.splash.forEach((m: THREE.Mesh, i: number) => { m.visible = dive > 0.6 && dive < 0.999; if (!m.visible) return; const a = (i / 16) * 7, q = (dive - 0.6) / 0.4; m.position.set(0.6 + Math.cos(a) * q * 1.2, 0.1 + Math.sin(q * Math.PI) * 1.0, -3.2 + Math.sin(a) * q * 0.8); });
  placePov(w.pov, cam.pos, cam.look, t, s.pov === 1, 0.45); placePov(w.pov2, cam.pos, cam.look, t, s.pov === 2, 0.2 + 0.7 * dive);
  react(acts, fx, ({ 9: "bang", 14: "stars" } as Record<number, string>)[k]); // Kiro reagiert auf die Zahl
  return { cam, env: k === 14 && dive > 0.75 ? WET : hopEnv ?? s.env, acts, fx };
};

const Hook: React.FC<{ t: number }> = ({ t }) => { if (t >= S[1]) return null; const p = 1 + 0.03 * Math.sin(t * 6); const out = Math.min(1, Math.max(0, (S[1] - t) / 0.25));
  return (<div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: out, transform: `scale(${p})` }}>
    <Box bg="#ffe14a" size={64}>MYTHOS-CHECK 🔍</Box>
    <div style={{ ...txt(100, "#ffffff"), marginTop: 18 }}>Nach dem Essen<br />schwimmen = <span style={{ color: "#4ab8ff" }}>ertrinken</span>? 🍟🏊</div></div>); };
const Ov: React.FC = () => { const t = useT(); return (<>
  <Hook t={t} />
  <Pop t={t} a={W(1, "Eine")} b={S[2]} top={420}><Box bg="#e2453c" col="#fff">„30 Minuten nicht rein!“ ⏱️</Box></Pop>
  <Pop t={t} a={S[2]} b={S[3]} top={420}><Box>👀 Woher die Regel kommt: am Ende</Box></Pop>
  <Pop t={t} a={W(3, "Blut")} b={S[4]} top={420}><Box bg="#e2202e" col="#fff">🩸 Blut → Magen</Box></Pop>
  <Pop t={t} a={W(4, "Armen")} b={S[5]} top={420}><Box>💪🦵 angeblich leer</Box></Pop>
  <Pop t={t} a={W(5, "verkrampfen")} b={S[6]} top={420}><Box bg="#241726" col="#ffe14a">MYTHOS-VERSION 😱</Box></Pop>
  <Pop t={t} a={W(6, "genauer")} b={S[7]} top={420}><div style={txt(110)}>Moment mal… 🔍</div></Pop>
  <Pop t={t} a={W(7, "mehr")} b={S[8]} top={420}><Box>🩸 etwas mehr – ja</Box></Pop>
  <Pop t={t} a={W(8, "beides")} b={S[9]} top={420}><Box bg="#3ad85a" col="#fff">✅ genug für beides</Box></Pop>
  <Pop t={t} a={W(9, "keinen")} b={S[10]} top={420}><div style={txt(110, "#ffe14a")}>0 Fälle gefunden</div></Pop>
  <Pop t={t} a={W(10, "träge")} b={S[11]} top={420}><Box>😴 höchstens träge</Box></Pop>
  <Pop t={t} a={W(11, "Alkohol")} b={S[12]} top={420}><div style={txt(90)}>⚠️ Alkohol<br />⚠️ Erschöpfung<br />⚠️ Leichtsinn</div></Pop>
  <Pop t={t} a={W(12, "Pfadfinder")} b={S[13]} top={420}><Box bg="#ffe14a">📖 Pfadfinder-Buch 1908</Box></Pop>
  <Pop t={t} a={W(13, "hundert")} b={S[14]} top={420}><Box>🗣️ 100+ Jahre weitererzählt</Box></Pop>
  <Stamp t={t} a={W(14, "Falsch")} b={W(14, "Spring")} text="FALSCH" col="#e2453c" />
  <Pop t={t} a={W(14, "Spring")} b={S[15]} top={420}><div style={txt(140, "#4ab8ff")}>SPLASH! 💦</div></Pop>
  <Pop t={t} a={S[15]} b={S[16]} top={420}><Box>Musstest du auch<br />immer warten? 💬</Box></Pop>
  <Pop t={t} a={S[16]} b={END} top={420}><Box bg="#e2453c" col="#fff">Folgen für mehr ➕</Box></Pop>
</>); };
export const Film: React.FC = () => <Shell build={build} frame={shock(frame, TC)} bg="#8ad0ff"><Ov /></Shell>;
void glowMat;
