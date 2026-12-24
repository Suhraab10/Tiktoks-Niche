// Video 138 „Nah am Fernseher = Brille?“: Oma schimpft → 1967 Röntgen-Fernseher + Rückruf → heute: nur müde Augen (Auge nah)
// → Trick: schlecht sehen → nah ran → wahrer Grund: zu wenig Tageslicht → FALSCH. Ego: Satz 7 (nah am TV) und Satz 13 (draußen).
import React from "react";
import * as THREE from "three";
import { Shell, makeTime, subCut, Num, droneHop, shock, react, V, T, box, cyl, sph, cone, group, sign, glowMat, canvasTex, rnd, path, off, shotU, sm, pop, Pop, Box, Stamp, txt, useT, KIRO, people, Frame, Act, FxA, Env, K3, Outfit, makePov, placePov } from "../../_cartoon/kit";
import WORDS from "../assets/voice/words.json";
const { S, W, segAt, END, TOTAL } = makeTime(WORDS);
const TC = W(4, "Röntgenstrahlung"); // Schock-Frame 0: Höhepunkt des Videos
export { TOTAL };

const OMA: Outfit = { jacket: "#8a6aa8", pants: "#5a4a6a", boots: "#3a2a2a", build: "stout", hat: "hair", hair: "#e4e4e4", hairdo: "bun", glasses: true, dress: "#8a6aa8", skin: "#f5d8c0" };
const DAD60: Outfit = { jacket: "#8a6a3a", pants: "#4a3a2a", boots: "#2a1a1a", build: "adult", hat: "hair", hair: "#3a2416", moustache: "#3a2416", bowtie: "#c8102e" };
const show = (old: boolean) => canvasTex(640, 400, (g, w, h) => { if (old) { g.fillStyle = "#9ab8a0"; g.fillRect(0, 0, w, h); g.fillStyle = "#2a3a2a"; g.font = "70px 'Lilita One'"; g.textAlign = "center"; g.fillText("TAGESSCHAU", w / 2, 230); return; }
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#4ab8ff"); gr.addColorStop(1, "#bfe8ff"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "#6ad84a"; g.fillRect(0, 300, w, 100);
  g.fillStyle = "#ffe14a"; g.beginPath(); g.arc(520, 80, 50, 0, 7); g.fill(); g.font = "150px 'Emoji'"; g.textAlign = "center"; g.fillText("🦖", 230, 320); g.fillText("🚀", 450, 220); });

const LIV = V(0, 0, 0), RETRO = V(100, 0, 0), DEP = V(200, 0, 0), EYE = V(300, 0, 0), PARK = V(400, 0, 0);
const tv = (p: THREE.Object3D, x: number, z: number, old: boolean) => { const g = group(p, x, 0, z);
  if (old) { box(g, 1.6, 0.7, 0.9, "#8a5a2a", 0, 0.35, 0); for (const lx of [-0.6, 0.6]) box(g, 0.08, 0.3, 0.08, "#3a2a1a", lx, -0.1, 0); box(g, 1.4, 1.1, 1.0, "#6a4a2a", 0, 1.25, 0); const sc = box(g, 1.0, 0.8, 0.04, T("#ffffff", { map: show(true), emissive: "#ffffff", emissiveMap: show(true), emissiveIntensity: 0.5 }), -0.1, 1.27, 0.5); sc.rotation.y = 0; for (let i = 0; i < 2; i++) cyl(g, 0.06, 0.06, 0.05, "#d8c89a", 0.55, 1.5 - i * 0.3, 0.5, 12).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { const a = cyl(g, 0.012, 0.012, 0.8, "#c8c8c8", s * 0.2, 2.1, 0, 6); a.rotation.z = s * 0.5; } }
  else { box(g, 2.2, 0.5, 0.6, "#5a3a2a", 0, 0.25, 0); box(g, 2.6, 1.5, 0.08, "#1a1a1e", 0, 1.35, 0); box(g, 2.45, 1.35, 0.02, T("#ffffff", { map: show(false), emissive: "#ffffff", emissiveMap: show(false), emissiveIntensity: 0.7 }), 0, 1.35, 0.05); }
  return g; };
const build = () => {
  const root = new THREE.Group(); const w: any = { root };
  // ---------- Wohnzimmer heute ----------
  const L = group(root, 0, 0, 0); box(L, 12, 0.1, 10, "#c8955a", 0, -0.05, 0).receiveShadow = true; box(L, 12, 5, 0.2, "#e8b86a", 0, 2.5, -3.2); box(L, 0.2, 5, 10, "#e8b86a", -5, 2.5, 0);
  box(L, 3, 0.02, 2, "#c84a5a", 0.2, 0.01, 0.4); tv(L, 0.2, -2.7, false);
  w.tvLight = new THREE.PointLight("#8ac8ff", 3, 4, 1.6); w.tvLight.position.set(0.2, 1.3, -1.8); L.add(w.tvLight);
  const so = group(L, 0.6, 0, 3.4); box(so, 2.8, 0.5, 1.0, "#5a7ac8", 0, 0.35, 0); box(so, 2.8, 0.8, 0.3, "#5a7ac8", 0, 0.9, 0.4); for (const x of [-1.35, 1.35]) box(so, 0.25, 0.7, 1.0, "#4a6ab8", x, 0.5, 0);
  const pl = group(L, -3.6, 0, -2.4); cyl(pl, 0.3, 0.25, 0.6, "#d86a3a", 0, 0.3, 0, 12); for (let i = 0; i < 5; i++) sph(pl, 0.35, "#3a9a4a", Math.sin(i * 1.3) * 0.3, 0.9 + i * 0.2, Math.cos(i * 1.7) * 0.25);
  box(L, 2.0, 1.3, 0.05, T("#bfe8ff", { emissive: "#bfe8ff", emissiveIntensity: 0.4 }), -2.6, 2.6, -3.08);
  // ---------- 1967 ----------
  const R = group(root, RETRO.x, 0, 0); box(R, 12, 0.1, 10, "#a8784a", 0, -0.05, 0).receiveShadow = true; box(R, 12, 5, 0.2, "#c8a86a", 0, 2.5, -3.2);
  for (let i = 0; i < 6; i++) box(R, 0.9, 5, 0.04, i % 2 ? "#d8b878" : "#b8985a", -5 + i * 2, 2.5, -3.08);
  tv(R, 0, -1.6, true); w.rays = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 1.2), glowMat("#6aff6a", 0.8)); root.add(m); m.userData.i = i; return m; });
  const rs = group(R, -2.6, 0, -0.6); box(rs, 2.2, 0.5, 0.9, "#8a6a3a", 0, 0.3, 0); box(rs, 2.2, 0.7, 0.25, "#8a6a3a", 0, 0.8, -0.35);
  // ---------- Rückruf: Lager voller Kisten + Laster ----------
  const Dp = group(root, DEP.x, 0, 0); box(Dp, 60, 0.1, 30, "#9a9a8a", 0, -0.05, -4).receiveShadow = true; box(Dp, 14, 6, 0.3, "#b86a4a", 0, 3, -6);
  w.rueck = sign(Dp, "RÜCKRUF 1967", 4.2, 0.9, "#e2453c", "#ffffff", 0, 4.6, -5.8);
  w.crates = []; for (let i = 0; i < 24; i++) { const r = rnd(i + 31); const c = box(Dp, 0.9, 0.9, 0.9, "#c89a5a", -4 + (i % 8) * 1.05, 0.45 + Math.floor(i / 8) * 0.92, -4.2 + r() * 0.2); box(c, 0.92, 0.12, 0.92, "#8a5a2a", 0, 0, 0); w.crates.push(c); }
  const trk = group(Dp, 3.2, 0, -0.6); box(trk, 3.0, 1.6, 1.4, "#f4f1ea", 0, 1.3, 0); box(trk, 1.0, 1.2, 1.4, "#2a7ad8", 2.0, 1.1, 0); for (const x of [-0.9, 0.9, 2.0]) for (const z of [-0.7, 0.7]) { const wh = cyl(trk, 0.32, 0.32, 0.2, "#2a2a2a", x, 0.32, z, 16); wh.rotation.x = Math.PI / 2; }
  // ---------- Riesenauge ----------
  const E = group(root, EYE.x, 0, 0); box(E, 30, 30, 0.2, "#f5c8a8", 0, 2, -3); w.eye = group(E, 0, 2.2, 0);
  sph(w.eye, 1.4, "#ffffff"); w.iris = group(w.eye, 0, 0, 0); { const ir = cyl(w.iris, 0.62, 0.62, 0.05, "#3a8ad8", 0, 0, 1.36, 40); ir.rotation.x = Math.PI / 2; const pu = cyl(w.iris, 0.3, 0.3, 0.06, "#101018", 0, 0, 1.38, 32); pu.rotation.x = Math.PI / 2; sph(w.iris, 0.1, T("#ffffff", { emissive: "#ffffff", emissiveIntensity: 1 }), 0.2, 0.2, 1.42); }
  w.redV = Array.from({ length: 8 }, (_, i) => { const v = box(w.eye, 0.5, 0.04, 0.02, "#e2453c", 0, 0, 0); const a = (i / 8) * Math.PI * 2; v.position.set(Math.cos(a) * 1.05, Math.sin(a) * 1.05, 0.85); v.rotation.z = a; return v; });
  w.lidT = group(w.eye, 0, 0, 0); { const l = new THREE.Mesh(new THREE.SphereGeometry(1.46, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), T("#f0b090")); w.lidT.add(l); } w.lidB = group(w.eye, 0, 0, 0); { const l = new THREE.Mesh(new THREE.SphereGeometry(1.46, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), T("#f0b090")); l.rotation.x = Math.PI; w.lidB.add(l); }
  for (let i = 0; i < 7; i++) { const la = box(w.lidT, 0.05, 0.4, 0.05, "#2a1a1a", -0.9 + i * 0.3, 0.2, 1.4); la.rotation.x = 0.6; }
  // ---------- Park ----------
  const P = group(root, PARK.x, 0, 0); box(P, 80, 0.1, 80, "#6ac84a", 0, -0.05, 0).receiveShadow = true;
  for (let i = 0; i < 14; i++) { const r = rnd(i + 70), a = r() * 7, d = 6 + r() * 10, x = Math.cos(a) * d, z = Math.sin(a) * d - 2; cyl(P, 0.18, 0.25, 1.6, "#7a4a2a", x, 0.8, z, 8); sph(P, 1.1 + r() * 0.5, "#3aa84a", x, 2.2, z); }
  const sw = group(P, 2.6, 0, -2.4); for (const x of [-1, 1]) { const l = box(sw, 0.1, 2.6, 0.1, "#e2453c", x, 1.3, 0); void l; } box(sw, 2.2, 0.1, 0.1, "#e2453c", 0, 2.6, 0); w.seat = group(sw, 0, 2.55, 0); box(w.seat, 0.02, 1.8, 0.02, "#4a4a52", -0.25, -0.9, 0); box(w.seat, 0.02, 1.8, 0.02, "#4a4a52", 0.25, -0.9, 0); box(w.seat, 0.6, 0.06, 0.3, "#2a7ad8", 0, -1.8, 0);
  sph(P, 2.4, T("#fff4b0", { emissive: "#ffe060", emissiveIntensity: 1.2 }), 10, 22, -40).castShadow = false;
  w.ball = sph(root, 0.22, "#f2c418", 0, -9, 0);
  w.pov = makePov(root);
  return w;
};

const ROOM: Env = { bg: "#e8b86a", sky: "#fff4e0", ground: "#8a6a4a", hemi: 1.6, sun: 2.0, sunC: "#fff0d8" };
const SEP: Env = { bg: "#c8a86a", sky: "#ffe8c0", ground: "#8a6a3a", hemi: 1.5, sun: 1.8, sunC: "#ffd8a0" };
const YARD: Env = { bg: "#9ad0ff", sky: "#eaf6ff", ground: "#9a9a8a", hemi: 1.6, sun: 2.4, sunC: "#fff0d8", fog: 0.01 };
const SKIN: Env = { bg: "#f5c8a8", sky: "#fff4f0", ground: "#c89a8a", hemi: 1.6, sun: 2.2, sunC: "#ffffff" };
const DAY: Env = { bg: "#8ad0ff", sky: "#eaf6ff", ground: "#6ac84a", hemi: 1.6, sun: 2.8, sunC: "#fff0d8", fog: 0.008 };
type Shot = { pos: K3[]; look: K3[]; env: Env; fov?: number; pov?: boolean };
const sh = (pos: K3[], look: K3[], env: Env, fov?: number, pov = false): Shot => ({ pos, look, env, fov, pov });
const DUP = V(0.2, 0, -1.4), OMP = V(-0.6, 0, 2.2), KID60 = V(RETRO.x + 0.1, 0, -0.5), DADP = V(RETRO.x - 2.3, 0.1, -0.5), PKP = V(PARK.x - 0.6, 0, 0.4);
const SHOTS: Shot[] = [
  sh(off(LIV, [0.3, 2.6, 5.0], [0.2, 2.4, 4.5]), off(LIV, [-0.4, 0.8, 0.2], [-0.4, 0.75, 0.1]), ROOM),                   // 0 Hook: Oma schimpft
  sh(off(LIV, [0.9, 0.5, 0.2], [0.7, 0.55, -0.1]), off(LIV, [0.0, 1.0, -1.6]), ROOM),                                     // 1 Froschperspektive: Kind vorm TV
  sh(off(LIV, [-2.6, 1.6, -1.4], [-2.2, 1.5, -0.8]), off(LIV, [0.3, 0.7, -1.5]), ROOM),                                   // 2 seitlich
  sh([[RETRO.x - 6, 4.5, 8], [RETRO.x - 2, 2.4, 4.6]], off(RETRO, [0, 1.2, -1.2]), SEP),                                  // 3 Zeitreise 60er
  sh(off(RETRO, [1.4, 1.2, 1.6], [1.0, 1.25, 1.2]), off(RETRO, [-0.1, 1.2, -1.2]), SEP),                                  // 4 Röntgen-Strahlen nah
  sh(off(DEP, [-6, 3.5, 8], [2, 3, 9]), off(DEP, [-1, 1.4, -4], [2, 1.4, -2]), YARD),                                     // 5 Rückruf, Fahrt
  sh(off(LIV, [1.8, 1.4, 1.0], [1.3, 1.4, 0.4]), off(LIV, [0.2, 1.3, -2.6]), ROOM),                                      // 6 Fernseher heute
  sh(off(LIV, [0.2, 0.9, -1.25], [0.2, 0.9, -1.4]), off(LIV, [0.2, 1.3, -2.7], [0.5, 1.2, -2.7]), ROOM, 62, true),       // 7 EGO: ganz nah am TV
  sh(off(EYE, [0, 2.2, 6.4], [0, 2.2, 5.2]), off(EYE, [0, 2.2, 0]), SKIN),                                                 // 8 Auge: trocken, blinzeln
  sh(off(LIV, [3.0, 1.8, 2.4], [2.4, 1.6, 2.0]), off(LIV, [0.2, 0.9, -1.0]), ROOM),                                      // 9 Pause
  sh(off(LIV, [-1.4, 0.6, 0.6], [-1.0, 0.6, 0.2]), off(LIV, [0.2, 0.9, -1.4]), ROOM),                                     // 10 Trick
  sh(off(LIV, [0.4, 1.2, 0.2], [0.3, 1.2, -0.2]), off(LIV, [0.2, 0.9, -1.4]), ROOM),                                      // 11 Brille fehlte schon
  sh([[PARK.x - 10, 9, 14], [PARK.x - 3, 3, 7]], off(PARK, [0, 1, -1]), DAY),                                              // 12 Drohne in den Park
  sh(off(PARK, [-0.6, 1.25, 0.5], [-0.3, 1.3, 0.2]), off(PARK, [2.6, 1.0, -2.4], [6, 4, -6]), DAY, 62, true),             // 13 EGO: draußen umschauen
  sh(off(PARK, [3.6, 0.6, 3.4], [2.8, 0.7, 2.6]), off(PARK, [-0.4, 1.1, 0.2]), DAY),                                      // 14 Froschperspektive: 2 Stunden
  sh(off(LIV, [-2.2, 2.2, 4.4], [-1.6, 1.8, 3.6]), off(LIV, [-0.2, 1.0, 0.4]), ROOM),                                     // 15 Urteil
  sh(off(LIV, [0.1, 1.7, -2.3], [0.0, 1.65, -2.0]), off(LIV, [0.0, 1.0, 2.2]), ROOM),                                      // 16 Kommentar
  sh(off(LIV, [0.0, 1.65, -2.0], [0.0, 1.6, -1.6]), off(LIV, [0.0, 1.0, 2.2]), ROOM),                                        // 17 Outro
];

const frame = (t: number, w: any): Frame => {
  const k = segAt(t), u = shotU(t, S[k], S[k + 1]), s = SHOTS[k]; const acts: Act[] = [], fx: FxA[] = [];
  const cam = { pos: path(s.pos, u), look: path(s.look, u), fov: s.fov ?? 44 };
  if (!s.pov && ![1, 4, 15].includes(k)) subCut(cam, t, S[k], S[k + 1], k); // 1, 4, 15: Figuren fielen aus dem Bild
  const hopEnv = droneHop(cam, t, S, k, SHOTS);
  w.tvLight.intensity = 2.5 + Math.sin(t * 7) * 0.6;
  if (s.env === ROOM) {
    const near = k <= 2 || k === 10 || k === 11 || k === 7, glasses = k === 11 && t > W(11, "Brille") - 0.2;
    let de: any = "content", dop: any = { mode: "sit" }, oe: any = "angry", oo: any = { arm: "point", armK: 1 };
    if (k === 0) { de = t > W(0, "Brille") ? "shock" : "content"; } if (k === 1) { de = "puzzled"; oe = "stern"; oo = { arm: "fold" }; }
    if (k === 2) { de = "thinking"; oe = "stern"; oo = { arm: "fold" }; }
    if (k === 6) { de = "smile"; dop = { mode: "sit" }; oe = "content"; oo = { arm: "fold" }; } if (k === 9) { de = "relief"; dop = { arm: "up", armK: 1 }; oe = "smile"; oo = { arm: "chest" }; }
    if (k === 10) { de = "suspicious"; oe = "puzzled"; oo = { arm: "chest" }; } if (k === 11) { de = glasses ? "delighted" : "suspicious"; oe = "aha"; oo = { arm: "point", armK: 1 }; }
    if (k === 15) { de = "delighted"; dop = { arm: "up", armK: 1 }; oe = "sheepish"; oo = { arm: "shrug", armK: 1 }; }
    if (k === 16) { de = "thinking"; dop = { arm: "chest" }; oe = "smile"; oo = { arm: "fold" }; fx.push({ k: "q", p: V(0.6, 1.6, 2.4), s: 0.3 * pop(t, S[16] + 0.3) }); }
    if (k === 17) { de = "delighted"; dop = { wave: Math.sin(t * 9) * 0.5 + 0.5 }; oe = "smile"; oo = { wave: Math.sin(t * 9 + 1) * 0.5 + 0.5 }; }
    const duP = near ? DUP : V(0.6, 0, 2.2);
    if (k !== 7) acts.push({ o: glasses || k >= 15 ? { ...KIRO, glasses: true } : KIRO, p: duP, expr: de, opts: dop });
    if (k !== 7) acts.push({ o: OMA, p: OMP, expr: oe, opts: oo });
    if (k === 0 && t > W(0, "Brille")) fx.push({ k: "bang", p: OMP.clone().add(V(0.35, 1.7, 0)), s: 0.45 });
  }
  // 1967: Röntgen-Strahlen
  w.rays.forEach((m: THREE.Mesh) => { const i = m.userData.i, on = k === 4 && t > W(4, "Röntgenstrahlung") - 0.3; m.visible = on; if (!on) return; const a = (i / 10) * Math.PI - Math.PI / 2, p = ((t * 0.8 + i * 0.13) % 1);
    m.position.set(RETRO.x - 0.1 + Math.sin(a) * (0.4 + p * 1.6), 1.27 + Math.cos(a) * 0.3 * p, -1.0 + p * 1.6); m.lookAt(cam.pos); (m.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - p); });
  if (k === 3 || k === 4) { acts.push({ o: { jacket: "#c8603a", pants: "#3b5b9a", boots: "#f4f1ea", build: "kid", hat: "hair", hair: "#a8642a" } as Outfit, p: KID60, expr: k === 4 ? "awe" : "content", opts: { mode: "sit" } }); acts.push({ o: DAD60, p: DADP, expr: k === 4 && t > W(4, "Röntgenstrahlung") ? "alarmed" : "content", opts: { mode: "sit" } }); }
  // Rückruf: Kisten fliegen in den Laster
  if (k === 5) { const q = sm(W(5, "zurückrufen") - 0.4, S[6] - 0.2, t); w.crates.forEach((c: THREE.Mesh, i: number) => { const qq = Math.max(0, Math.min(1, q * 1.6 - i * 0.025)); c.visible = qq < 0.99; c.position.y = 0.45 + Math.floor(i / 8) * 0.92 + Math.sin(qq * Math.PI) * 1.4; });
    acts.push({ o: people(3), p: V(DEP.x - 2, 0, 0.4), expr: "worried", opts: { arm: "chest" } }); acts.push({ o: people(6), p: V(DEP.x + 1.2, 0, 0.8), expr: "alarmed", opts: { arm: "up", armK: 1 } }); }
  // Riesenauge: blinzelt immer seltener, wird rot, nach der Pause wieder normal
  if (k === 8) { const dry = sm(W(8, "trocken") - 0.5, W(8, "trocken") + 0.4, t); const bl = Math.max(0, 1 - Math.abs(((t - S[8]) % 2.4) - 0.15) * 7) * (1 - dry);
    w.lidT.rotation.x = -0.5 + 1.25 * bl; w.lidB.rotation.x = 0.5 - 1.25 * bl; w.redV.forEach((v: THREE.Mesh) => (v.visible = dry > 0.3)); w.iris.position.x = 0.15 * Math.sin(t * 1.2); w.eye.rotation.y = 0.15 * Math.sin(t * 0.6); }
  // Park
  w.seat.rotation.x = Math.sin(t * 2.4) * 0.5; w.ball.visible = s.env === DAY; if (w.ball.visible) { const q = (t * 0.7) % 1; w.ball.position.set(PARK.x + 1.2 - q * 3, 0.22 + Math.abs(Math.sin(q * Math.PI * 3)) * 1.2, -1.2); }
  if (s.env === DAY) { if (k !== 13) acts.push({ o: { ...KIRO, glasses: false }, p: PKP, expr: "joy", opts: { arm: "up", armK: 1 } }); acts.push({ o: people(2), p: V(PARK.x - 2.6, 0, -1.6), expr: "delighted", opts: { wave: Math.sin(t * 8) * 0.5 + 0.5 } }); acts.push({ o: people(5), p: V(PARK.x + 2.6, 0.75, -2.4), expr: "laugh_xd", opts: { mode: "sit" }, noBlob: true }); }
  if (k === 14) fx.push({ k: "stars", p: PKP.clone().add(V(0, 1.6, 0)), s: 0.45 });
  placePov(w.pov, cam.pos, cam.look, t, !!s.pov, k === 13 ? 0.6 + 0.3 * Math.sin(t * 4) : 0.1);
  react(acts, fx, ({ 5: "steam", 15: "stars" } as Record<number, string>)[k]); // Kiro reagiert auf die Zahl
  return { cam, env: hopEnv ?? s.env, acts, fx };
};

const Hook: React.FC<{ t: number }> = ({ t }) => { if (t >= S[1]) return null; const p = 1 + 0.03 * Math.sin(t * 6); const out = Math.min(1, Math.max(0, (S[1] - t) / 0.25));
  return (<div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: out, transform: `scale(${p})` }}>
    <Box bg="#ffe14a" size={64}>MYTHOS-CHECK 🔍</Box>
    <div style={{ ...txt(96, "#ffffff"), marginTop: 18 }}>„Geh weg vom Fernseher,<br />sonst brauchst du<br />eine <span style={{ color: "#ffb03a" }}>Brille</span>!“ 👵</div></div>); };
const Ov: React.FC = () => { const t = useT(); return (<>
  <Hook t={t} />
  <Pop t={t} a={W(1, "stimmt")} b={S[2]} top={420}><div style={txt(110)}>Stimmt das? 🤔</div></Pop>
  <Pop t={t} a={S[2]} b={S[3]} top={420}><Box>👀 Der wahre Schuldige: am Ende</Box></Pop>
  <Pop t={t} a={S[3] + 0.2} b={S[4]} top={420}><Box bg="#c8a86a">📺 die 60er</Box></Pop>
  <Pop t={t} a={W(4, "Röntgenstrahlung")} b={S[5]} top={420}><Box bg="#3ad85a" col="#fff">☢️ Röntgenstrahlung</Box></Pop>
  <Pop t={t} a={W(5, "fast")} b={S[6]} top={420}><div style={txt(120, "#ffe14a")}>1967: <Num t={t} a={W(5, "fast")} v={90000} /> TVs</div></Pop>
  <Pop t={t} a={W(6, "nichts")} b={S[7]} top={420}><Box bg="#3ad85a" col="#fff">✅ heute: keine Strahlung</Box></Pop>
  <Pop t={t} a={W(7, "müde")} b={S[8]} top={420}><Box>😵‍💫 nur müde Augen</Box></Pop>
  <Pop t={t} a={W(8, "blinzelst")} b={W(8, "trocken")} top={420}><Box>😑 weniger blinzeln</Box></Pop>
  <Pop t={t} a={W(8, "trocken")} b={S[9]} top={420}><Box bg="#e2453c" col="#fff">🏜️ trocken + Kopfweh</Box></Pop>
  <Pop t={t} a={W(9, "Pause")} b={S[10]} top={420}><Box bg="#3ad85a" col="#fff">⏸️ Pause → weg</Box></Pop>
  <Pop t={t} a={W(10, "Trick")} b={S[11]} top={420}><Box bg="#241726" col="#ffe14a">💡 der Trick</Box></Pop>
  <Pop t={t} a={W(11, "Brille")} b={S[12]} top={420}><div style={txt(96)}>schlecht sehen ➜<br />nah ran 👓</div></Pop>
  <Pop t={t} a={W(12, "Tageslicht")} b={S[13]} top={420}><Box bg="#ffe14a">☀️ zu wenig Tageslicht</Box></Pop>
  <Pop t={t} a={W(13, "draußen")} b={S[14]} top={420}><Box bg="#3ad85a" col="#fff">🌳 seltener kurzsichtig</Box></Pop>
  <Pop t={t} a={W(14, "zwei")} b={S[15]} top={420}><div style={txt(130, "#ffe14a")}>2 h ☀️ / Tag</div></Pop>
  <Stamp t={t} a={W(15, "Falsch")} b={S[16]} text="FALSCH" col="#e2453c" />
  <Pop t={t} a={S[16]} b={S[17]} top={420}><Box>Was sagt deine<br />Oma immer? 💬</Box></Pop>
  <Pop t={t} a={S[17]} b={END} top={420}><Box bg="#e2453c" col="#fff">Folgen für mehr ➕</Box></Pop>
</>); };
export const Film: React.FC = () => <Shell build={build} frame={shock(frame, TC)} bg="#e8b86a"><Ov /></Shell>;
void cone;
