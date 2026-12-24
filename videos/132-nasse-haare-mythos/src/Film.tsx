// Video 132 „Nasse Haare“ (Cartoon-Version): Flur mit Mama, Schnee draußen, Antarktis-Station, Eiswasser-Versuch, Nasen-Abwehr, Winter-Sofa.
import React from "react";
import * as THREE from "three";
import { Shell, makeTime, V, T, box, cyl, sph, cone, group, sign, glowMat, rnd, path, off, shotU, sm, pop, Pop, Box, Stamp, txt, useT, DU, people, Frame, Act, FxA, Env, K3, Outfit, makePov, placePov } from "../../_cartoon/kit";
import WORDS from "../assets/voice/words.json";
const { S, W, segAt, END, TOTAL } = makeTime(WORDS);
export { TOTAL };

const MAMA: Outfit = { jacket: "#c8508a", pants: "#3a3a5a", boots: "#5a3a2a", build: "adult", hat: "hair", hair: "#8a5a2a", hairdo: "bun", skin: "#ffe2c2" };
const PARKA = (i: number): Outfit => ({ jacket: ["#e2453c", "#f2a83a", "#3a7ad8"][i % 3], pants: "#2c3446", boots: "#2a2a30", build: i % 2 ? "tall" : "adult", hat: "knit", cap: ["#3a7ad8", "#e2453c", "#6ac84a"][i % 3], gloves: "#2a2a30", skin: ["#ffe2c2", "#c99067", "#f5c9a0"][i % 3] });
const HOME = V(0, 0, 0), OUT = V(0, 0, -8), ANT = V(100, 0, 0), LAB = V(200, 0, 0), NOSE = V(300, 0, 0);

const virus = (p: THREE.Object3D) => { const g = group(p); const m = T("#6ac84a", { own: true }); sph(g, 0.16, m, 0, 0, 0).castShadow = false;
  for (let i = 0; i < 14; i++) { const a = (i * 2.4) % (Math.PI * 2), b = Math.acos(1 - (2 * (i + 0.5)) / 14); const d = V(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a));
    const s = cyl(g, 0.012, 0.012, 0.1, "#3a8a2a", d.x * 0.18, d.y * 0.18, d.z * 0.18, 5); s.lookAt(d.clone().multiplyScalar(2)); s.rotateX(Math.PI / 2); s.castShadow = false;
    sph(g, 0.035, "#e2453c", d.x * 0.24, d.y * 0.24, d.z * 0.24).castShadow = false; }
  for (const x of [-0.06, 0.06]) { sph(g, 0.04, "#ffffff", x, 0.04, 0.14).castShadow = false; sph(g, 0.02, "#241726", x, 0.04, 0.175).castShadow = false; }
  return g; };

const build = () => {
  const root = new THREE.Group(); const w: any = { root };
  // ---------- Flur ----------
  box(root, 10, 0.2, 6, "#c89a6a", 0, -0.1, 0.4); box(root, 4.2, 4, 0.2, "#f2e6c8", -3.2, 2, -2.6); box(root, 4.2, 4, 0.2, "#f2e6c8", 3.2, 2, -2.6); box(root, 2.2, 1.2, 0.2, "#f2e6c8", 0, 3.4, -2.6);
  box(root, 0.2, 4, 6, "#e8d8b8", -5, 2, 0.4); box(root, 0.2, 4, 6, "#e8d8b8", 5, 2, 0.4);
  w.door = group(root, -1.1, 0, -2.6); box(w.door, 1.1, 2.8, 0.08, "#8a5a3a", 0.55, 1.4, 0); sph(w.door, 0.05, "#f2c418", 0.95, 1.3, 0.06);
  box(root, 2.2, 0.15, 0.3, "#8a5a3a", 0, 2.85, -2.55);
  const rack = group(root, 3.6, 0, -2.2); cyl(rack, 0.04, 0.05, 2.0, "#5a3a2a", 0, 1.0, 0, 8); box(rack, 0.6, 0.9, 0.12, "#3a7ad8", 0, 1.35, 0.06); box(rack, 0.5, 0.25, 0.1, "#e2453c", 0, 1.9, 0.1);
  box(root, 1.6, 0.05, 0.9, "#c8102e", 0.3, 0.02, 0.6);
  // Sofa für Satz 11
  w.sofa = group(root, 0, 0, 2.6); box(w.sofa, 4.4, 0.5, 1.0, "#5a7ab8", 0, 0.25, 0); box(w.sofa, 4.4, 1.0, 0.3, "#4a6aa8", 0, 0.75, 0.45); box(w.sofa, 0.3, 0.8, 1.0, "#4a6aa8", -2.2, 0.4, 0); box(w.sofa, 0.3, 0.8, 1.0, "#4a6aa8", 2.2, 0.4, 0);
  const lamp = new THREE.PointLight("#ffe0b0", 10, 10); lamp.position.set(0, 3.4, 0.6); root.add(lamp);
  // ---------- draußen: Schnee ----------
  box(root, 40, 0.2, 30, "#f4f8ff", 0, -0.12, -18);
  for (let i = 0; i < 18; i++) { const r = rnd(i + 3); const x = -14 + r() * 28, z = -11 - r() * 12; if (Math.abs(x) < 2.5 && z > -14) continue; const t = group(root, x, 0, z); cyl(t, 0.1, 0.14, 0.8, "#6a4a2a", 0, 0.4, 0, 6); cone(t, 0.9, 1.6, "#2a6a4a", 0, 1.5, 0, 8); cone(t, 0.7, 0.6, "#f4f8ff", 0, 2.2, 0, 8); }
  for (let i = 0; i < 6; i++) { const h = group(root, -12 + i * 4.8, 0, -24); box(h, 3.4, 2.8, 3, ["#e2453c", "#f2c84a", "#6ab8e8", "#c86ad8", "#6ac84a", "#f2a83a"][i], 0, 1.4, 0); const rf = cone(h, 2.6, 1.4, "#f4f8ff", 0, 3.5, 0, 4); rf.rotation.y = Math.PI / 4; box(h, 0.7, 0.7, 0.05, T("#ffe9a0", { emissive: "#ffb000", emissiveIntensity: 0.6 }), 0.7, 1.6, 1.52); }
  // ---------- Antarktis ----------
  const A = group(root, ANT.x, 0, 0); box(A, 60, 0.2, 60, "#f4f8ff", 0, -0.1, -10);
  for (let i = 0; i < 9; i++) { const r = rnd(i + 40); const b = sph(A, 2 + r() * 4, "#e8f0fa", -24 + i * 6, -1.2, -24 - r() * 10); b.scale.y = 0.5; b.castShadow = false; }
  for (const [x, z, c] of [[-2.6, -3.0, "#e2453c"], [1.6, -3.6, "#f2a83a"]] as const) { const st = group(A, x, 0, z); box(st, 3.2, 1.8, 2.0, c, 0, 1.1, 0); for (const lx of [-1.3, 1.3]) for (const lz of [-0.8, 0.8]) box(st, 0.12, 0.3, 0.12, "#5a5a62", lx, 0.15, lz); box(st, 0.6, 0.5, 0.05, T("#ffe9a0", { emissive: "#ffb000", emissiveIntensity: 0.5 }), -0.6, 1.3, 1.02); box(st, 0.5, 1.1, 0.05, "#5a5a62", 0.8, 0.85, 1.02); }
  sign(A, "FORSCHUNGSSTATION", 3.2, 0.5, "#241726", "#ffffff", -2.6, 2.4, -1.95);
  const ant = group(A, 4.2, 0, -4); cyl(ant, 0.05, 0.05, 4, "#c8ccd4", 0, 2, 0, 6); sph(ant, 0.2, "#e2453c", 0, 4.1, 0);
  w.peng = Array.from({ length: 4 }, (_, i) => { const p = group(A, -6 + i * 0.7, 0, -1.6 - (i % 2) * 0.6); const bd = sph(p, 0.22, "#241726", 0, 0.32, 0); bd.scale.y = 1.4; sph(p, 0.15, "#ffffff", 0, 0.3, 0.1).scale.y = 1.5; sph(p, 0.13, "#241726", 0, 0.68, 0); const bk = cone(p, 0.04, 0.12, "#f2a83a", 0, 0.66, 0.15, 6); bk.rotation.x = Math.PI / 2; return p; });
  w.plane = group(A, 0, 0, 0); box(w.plane, 0.7, 0.7, 4, "#e8ecf4", 0, 0, 0); box(w.plane, 6, 0.1, 0.9, "#e2453c", 0, 0.2, 0.2); box(w.plane, 2, 0.1, 0.6, "#e2453c", 0, 0.2, -1.8); box(w.plane, 0.1, 0.9, 0.7, "#e2453c", 0, 0.7, -1.8); const nose = cone(w.plane, 0.35, 0.6, "#e8ecf4", 0, 0, 2.3, 12); nose.rotation.x = Math.PI / 2;
  // ---------- Labor: Füße im Eiswasser ----------
  const L = group(root, LAB.x, 0, 0); box(L, 16, 0.2, 10, "#dfe8ee", 0, -0.1, 0); box(L, 16, 5, 0.2, "#eef4f8", 0, 2.5, -2.8); box(L, 0.12, 5, 6, "#c8d4dc", 0, 2.5, 0.2);
  sign(L, "MIT EISWASSER", 2.6, 0.5, "#3a7ad8", "#ffffff", -2.4, 3.2, -2.68); sign(L, "OHNE", 1.6, 0.5, "#8a9aaa", "#ffffff", 2.4, 3.2, -2.68);
  for (let i = 0; i < 6; i++) { const x = (i < 3 ? -4 : 0.8) + (i % 3) * 1.6; const b = group(L, x, 0, -0.6); cyl(b, 0.34, 0.28, 0.42, i < 3 ? "#3a7ad8" : "#8a9aaa", 0, 0.21, 0, 20);
    if (i < 3) { cyl(b, 0.31, 0.31, 0.02, T("#bfe8ff", { emissive: "#6ab8ff", emissiveIntensity: 0.3 }), 0, 0.4, 0, 20); for (let j = 0; j < 4; j++) box(b, 0.1, 0.08, 0.1, "#ffffff", Math.cos(j * 1.7) * 0.18, 0.43, Math.sin(j * 1.7) * 0.18).rotation.y = j; } }
  w.clock = group(L, 0, 3.6, -2.68); cyl(w.clock, 0.4, 0.4, 0.06, "#ffffff", 0, 0, 0, 24).rotation.x = Math.PI / 2; w.hand = box(w.clock, 0.04, 0.32, 0.02, "#241726", 0, 0.13, 0.05);
  const ll = new THREE.PointLight("#ffffff", 8, 12); ll.position.set(0, 3.5, 1.5); L.add(ll);
  // ---------- Nase innen ----------
  const N = group(root, NOSE.x, 0, 0); const tun = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 30, 32, 1, true).rotateX(Math.PI / 2), T("#ff8aa0", { side: THREE.BackSide })); tun.position.set(0, 2, -8); N.add(tun);
  for (let i = 0; i < 50; i++) { const r = rnd(i + 70); const a = r() * Math.PI * 2; const s = sph(N, 0.25 + r() * 0.3, "#ff7a94", Math.cos(a) * 2.1, 2 + Math.sin(a) * 2.1, -20 + r() * 24); s.castShadow = false; }
  w.guards = Array.from({ length: 5 }, (_, i) => { const g = group(N, -1.2 + i * 0.6, 0, 0); const b = sph(g, 0.3, T("#ffffff", { own: true }), 0, 0, 0); b.castShadow = false; for (const x of [-0.1, 0.1]) { sph(g, 0.07, "#ffffff", x, 0.1, 0.26).castShadow = false; sph(g, 0.04, "#241726", x, 0.1, 0.31).castShadow = false; } g.userData.b = b; return g; });
  w.ice = w.guards.map((g: THREE.Object3D) => { const c = sph(g, 0.34, T("#bfe8ff", { transparent: true, opacity: 0.45, depthWrite: false }), 0, 0, 0); c.castShadow = false; return c; });
  const nl = new THREE.PointLight("#ffd0d8", 10, 14); nl.position.set(0, 2.4, 2); N.add(nl);
  // Viren, Tropfen, Schnee
  w.vir = Array.from({ length: 14 }, () => virus(root));
  w.drops = Array.from({ length: 8 }, () => { const d = sph(root, 0.035, T("#6ab8ff", { emissive: "#2a6ab8", emissiveIntensity: 0.4 }), 0, -5, 0); d.castShadow = false; d.scale.y = 1.4; return d; });
  w.snow = Array.from({ length: 90 }, (_, i) => { const s = sph(root, 0.03, glowMat("#ffffff", 0.95), 0, -5, 0); s.castShadow = false; s.userData.r = [rnd(i + 500)(), rnd(i + 900)(), rnd(i + 1300)()]; return s; });
  w.pov = makePov(root);
  return w;
};

const ROOM: Env = { bg: "#2a2230", sky: "#fff4e0", ground: "#c89a6a", hemi: 1.9, sun: 2.0, sunC: "#ffe8c8" };
const SNOW: Env = { bg: "#b8d0e8", sky: "#ffffff", ground: "#dfe8f0", hemi: 1.6, sun: 2.2, sunC: "#ffffff", fog: 0.025 };
const POLE: Env = { bg: "#a8c8e8", sky: "#ffffff", ground: "#e8f0fa", hemi: 1.5, sun: 2.6, fog: 0.018 };
const LABE: Env = { bg: "#e8f0f4", sky: "#ffffff", ground: "#c8d0d8", hemi: 1.7, sun: 2.0 };
const PINK: Env = { bg: "#5a1a2a", sky: "#ffd0d8", ground: "#ff8aa0", hemi: 1.6, sun: 1.2 };
type Shot = { pos: K3[]; look: K3[]; env: Env };
const sh = (pos: K3[], look: K3[], env = ROOM): Shot => ({ pos, look, env });
const DUH = V(0.5, 0, 0.6), MAP = V(-0.9, 0, 0.3), DUO = OUT.clone().add(V(0.2, 0, 0));
const SHOTS: Shot[] = [
  sh(off(HOME, [2.6, 2.0, 5.4], [1.4, 1.6, 4.4]), off(HOME, [0, 1.2, -0.4], [0, 1.1, 0])),                  // 0 Mythos-Check
  sh(off(HOME, [0.5, 1.12, 0.75], [0.35, 1.12, 0.7]), off(HOME, [-0.9, 1.45, 0.3])),                         // 1 EGO: Mama schimpft dich an
  sh(off(HOME, [1.8, 1.5, 4.6], [1.3, 1.45, 4.2]), off(HOME, [-0.1, 1.0, 0.4])),                              // 2 stimmt das?
  sh(off(HOME, [-0.6, 1.8, 5.0], [-0.3, 1.6, 3.8]), off(HOME, [-0.2, 1.1, -2])),                                      // 3 gleich: wer schuld ist (Tür auf)
  sh(off(OUT, [0.2, 1.02, 0.32], [0.2, 1.02, 0.3]), off(OUT, [0.2, 1.15, -3])),                              // 4 EGO: Viren fliegen auf dich zu
  sh(off(OUT, [-2.4, 2.2, 4.2], [-1.6, 1.8, 3.6]), off(OUT, [0.2, 1.0, 0])),                                 // 5 kein Virus
  sh(off(ANT, [5, 3.4, 7], [2, 2.4, 6]), off(ANT, [-1, 1.2, -2])),                                           // 6 Antarktis
  sh(off(HOME, [-1.8, 1.5, 4.8], [-1.3, 1.45, 4.3]), off(HOME, [-0.2, 1.0, 0.4])),                            // 7 aber
  sh(off(LAB, [-5, 2.6, 6.4], [-1.5, 2.4, 6.6]), off(LAB, [-2.4, 1.4, -0.6], [-0.6, 1.4, -0.6])),                  // 8 Eiswasser
  sh(off(LAB, [0, 3.0, 9.0], [0, 2.8, 8.2]), off(LAB, [-0.8, 1.5, -0.6])),                                      // 9 1/3 vs 1/10
  sh(off(NOSE, [0.6, 2.4, 4], [0, 2, 2.4]), off(NOSE, [0, 2, -4])),                                          // 10 Abwehr langsam
  sh(off(HOME, [-1.0, 2.0, -1.8], [1.0, 2.0, -1.8]), off(HOME, [0, 1.0, 2.4])),                                 // 11 Winter-Sofa
  sh(off(HOME, [2.2, 1.6, 4.2], [1.6, 1.5, 3.6]), off(HOME, [-0.1, 1.0, 0.4])),                              // 12 halb wahr
  sh(off(HOME, [0.9, 1.35, 4.2], [0.8, 1.3, 3.8]), off(HOME, [0.3, 0.95, 0.6])),                              // 13 Kommentar
  sh(off(HOME, [0.8, 1.3, 3.8], [2.6, 2.0, 5.4]), off(HOME, [0.3, 0.95, 0.6], [0, 1.2, -0.4])),             // 14 Outro → Start
];

const frame = (t: number, w: any): Frame => {
  const k = segAt(t), u = shotU(t, S[k], S[k + 1]), s = SHOTS[k]; const acts: Act[] = [], fx: FxA[] = [];
  w.sofa.visible = k === 11; w.door.rotation.y = k === 3 ? -1.6 * sm(S[3] + 0.2, S[3] + 1.0, t) : k >= 4 && k <= 6 ? -1.6 : 0;
  w.vir.forEach((v: THREE.Object3D) => (v.visible = false)); w.drops.forEach((d: THREE.Mesh) => (d.visible = false));
  const V_ = (i: number, p: THREE.Vector3, sc = 1) => { const v = w.vir[i]; v.visible = true; v.position.copy(p); v.scale.setScalar(sc); v.rotation.set(t * 1.3 + i, t * 0.9 + i * 2, 0); };
  const wet = (p: THREE.Vector3, hy = 1.12) => w.drops.forEach((d: THREE.Mesh, i: number) => { const ph = (t * 0.9 + i / 8) % 1; d.visible = true; const sd = i % 2 ? 1 : -1; d.position.set(p.x + sd * (0.3 + (i % 4) * 0.03), p.y + hy - ph * 0.55, p.z - 0.02); });
  // Schnee draußen
  const outside = s.env === SNOW || s.env === POLE, c0 = s.env === POLE ? ANT : OUT;
  w.snow.forEach((m: THREE.Mesh) => { m.visible = outside || k === 3; if (!m.visible) return; const [a, b, c] = m.userData.r; const y = 4 - ((t * 0.5 + c) % 1) * 4; m.position.set(c0.x - 6 + a * 12 + Math.sin(t + c * 9) * 0.2, y, c0.z - 4 + b * 8); });
  // Flugzeug Antarktis
  const pl = k === 6 ? sm(W(6, "Bis") - 1.2, W(6, "Bis") + 1.2, t) : 0; w.plane.visible = k === 6 && pl > 0; w.plane.position.set(-14 + pl * 12, 3.5 - pl * 3.1, -6); w.plane.rotation.set(0.12 * (1 - pl), Math.PI / 2, 0);
  w.peng.forEach((p: THREE.Object3D, i: number) => (p.rotation.z = Math.sin(t * 5 + i) * 0.12));
  w.hand.parent!.rotation.z = 0; w.hand.rotation.z = -t * 3; w.hand.position.set(Math.sin(t * 3) * 0.13, Math.cos(t * 3) * 0.13, 0.05);
  // Nase: Abwehr langsam + Eis
  const cold = k === 10 ? sm(W(10, "Kälte"), W(10, "Kälte") + 1, t) : 0;
  w.guards.forEach((g: THREE.Object3D, i: number) => { g.position.set(-1.2 + i * 0.6 + Math.sin(t * (3 - 2.6 * cold) + i) * 0.25 * (1 - cold * 0.8), 1.0 + Math.sin(t * (4 - 3.5 * cold) + i * 2) * 0.3, -1 - i * 0.8); });
  w.ice.forEach((c: THREE.Mesh) => (c.visible = cold > 0.3));
  if (k === 10) for (let i = 0; i < 8; i++) { const p = ((t - S[10]) * 0.35 + i / 8) % 1; V_(i, NOSE.clone().add(V(Math.sin(i * 2.1) * 1.3, 2 + Math.cos(i * 1.7) * 0.9, -9 + p * 12)), 1.4); }
  // Figuren
  if (s.env === ROOM && k !== 11) {
    let de: any = "content", dopt: any = { arm: "chest" }, me: any = "stern", mopt: any = { arm: "hips" };
    if (k === 0) { de = "puzzled"; fx.push({ k: "q", p: DUH.clone().add(V(0.35, 1.5, 0)), s: 0.32 * pop(t, S[0] + 0.3) }); }
    if (k === 1) { me = "angry"; mopt = { arm: "point", armK: 1 }; de = "unamused"; }
    if (k === 2) { de = "skeptic"; me = "stern"; mopt = { arm: "fold" }; }
    if (k === 3) { de = "plotting"; dopt = { arm: "point", armK: 1 }; }
    if (k === 7) { de = "thinking"; me = "smug"; mopt = { arm: "point", armK: 1 }; }
    if (k === 12) { de = "sheepish"; dopt = { arm: "shrug", armK: 1 }; me = "smug_content"; }
    if (k === 13) { de = "thinking"; fx.push({ k: "q", p: DUH.clone().add(V(0.35, 1.5, 0)), s: 0.32 * pop(t, S[13] + 0.3) }); }
    if (k === 14) { de = "delighted"; dopt = { wave: Math.sin(t * 9) * 0.5 + 0.5 }; }
    if (k !== 1) { acts.push({ o: DU, p: DUH, expr: de, opts: dopt }); wet(DUH); } acts.push({ o: MAMA, p: MAP, expr: me, opts: mopt });
  }
  if (s.env === SNOW) {
    if (k === 4) { for (let i = 0; i < 6; i++) { const p = cl01((t - S[4] - i * 0.35) / 3.5); const st = V(Math.sin(i * 2.4) * 2.6, 1.4 + Math.cos(i * 1.9) * 0.8, -2 + Math.sin(i) * 1.0).add(OUT); V_(i, st.lerp(DUO.clone().add(V(0, 0.98, 0.15)), p), 1 - p * 0.6); } }
    if (k === 5) { acts.push({ o: DU, p: DUO, expr: "delighted", opts: { arm: "up", armK: 1 } }); fx.push({ k: "stars", p: DUO.clone().add(V(0, 1.6, 0)), s: 0.45 }); }
    if (k !== 4) wet(DUO);
  }
  if (k === 6) { for (let i = 0; i < 3; i++) acts.push({ o: PARKA(i), p: ANT.clone().add(V(-1.6 + i * 1.3, 0, -0.6 + (i % 2) * 0.5)), expr: t < W(6, "Bis") ? "content" : i === 1 ? "pained" : "worried" });
    if (t > W(6, "Bis") + 0.8) { const np = ANT.clone().add(V(2.2, 0, 0.2)); acts.push({ o: { ...PARKA(5), jacket: "#6ac84a" }, p: np, expr: "smile" }); for (let i = 0; i < 5; i++) V_(i, np.clone().add(V(Math.cos(t * 1.5 + i * 1.3) * 0.6, 1.3 + Math.sin(t * 2 + i) * 0.3, Math.sin(t * 1.5 + i * 1.3) * 0.4)), 0.8); } }
  if (s.env === LABE) for (let i = 0; i < 6; i++) { const x = (i < 3 ? -4 : 0.8) + (i % 3) * 1.6, sick = k === 9 && t > W(9, "Dritte") && (i === 1 || (i === 4 && t > W(9, "Zehnte")));
    acts.push({ o: people(i + 2), p: LAB.clone().add(V(x, 0.05, -0.6)), expr: sick ? "pained" : i < 3 ? "nervous" : "content", noBlob: true, seed: i });
    if (i < 3 && k === 8) fx.push({ k: "shiver", p: LAB.clone().add(V(x, 1.0, -0.5)), s: 0.5 }); if (sick) fx.push({ k: "sweat", p: LAB.clone().add(V(x + 0.25, 1.5, -0.5)), s: 0.3 }); }
  if (k === 11) { for (let i = 0; i < 5; i++) { const x = -1.8 + i * 0.9; acts.push({ o: i === 2 ? DU : people(i + 1), p: HOME.clone().add(V(x, 0, 2.3)), expr: i === 2 ? "worried" : ["laugh", "content", "", "smile", "pained"][i], yaw: Math.PI, noBlob: true }); }
    for (let i = 0; i < 4; i++) { const p = ((t - S[11]) * 0.6 + i * 0.25) % 1, a = -1.8 + i * 0.9; V_(i, HOME.clone().add(V(a + p * 0.9, 1.4 + Math.sin(p * Math.PI) * 0.6, 2.3)), 0.7); } }
  const ego = k === 1 || k === 4, pos = path(s.pos, u), look = path(s.look, u); placePov(w.pov, pos, look, t, ego, k === 4 && t > W(4, "Nase") ? 0.9 : 0.2);
  return { cam: { pos, look, fov: ego ? 62 : 44 }, env: s.env, acts, fx };
};
const cl01 = (x: number) => Math.max(0, Math.min(1, x));
// Umgebung pro Shot korrigieren: Shots 4/5 draußen, 6 Antarktis, 8/9 Labor, 10 Nase
SHOTS[4].env = SNOW; SHOTS[5].env = SNOW; SHOTS[6].env = POLE; SHOTS[8].env = LABE; SHOTS[9].env = LABE; SHOTS[10].env = PINK;

const Ov: React.FC = () => { const t = useT(); return (<>
  <Pop t={t} a={-1} b={S[1]} top={330}><div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}><Box bg="#ffe14a" size={64}>MYTHOS-CHECK 🔍</Box><div style={{ ...txt(100, "#ffffff"), marginTop: 16 }}>Machen <span style={{ color: "#6ad8ff" }}>nasse Haare</span><br />wirklich krank? 🥶</div></div></Pop>
  <Pop t={t} a={S[1]} b={S[2]} top={460}><div style={txt(84, "#ffffff")}>„Nicht mit <span style={{ color: "#6ad8ff" }}>nassen Haaren</span><br />raus, sonst wirst du krank!“</div></Pop>
  <Pop t={t} a={W(2, "Aber")} b={S[3]} top={510}><div style={txt(110, "#ffe14a")}>Stimmt das? 🤔</div></Pop>
  <Pop t={t} a={S[3]} b={S[4]} top={510} rot={2}><div style={txt(84)}>Gleich: der <span style={{ color: "#6ac84a" }}>wahre</span><br />Schuldige 👀</div></Pop>
  <Pop t={t} a={W(4, "Viren")} b={S[5]} top={510}><Box bg="#6ac84a" col="#fff">🦠 Viren!</Box></Pop>
  <Pop t={t} a={S[5]} b={S[6]} top={510}><div style={txt(96, "#ffffff")}>Kein Virus =<br /><span style={{ color: "#6ac84a" }}>keine Erkältung ✅</span></div></Pop>
  <Pop t={t} a={W(6, "Antarktis")} b={W(6, "Bis")} top={490}><Box>🐧 Antarktis: kaum Schnupfen</Box></Pop>
  <Pop t={t} a={W(6, "Bis")} b={S[7]} top={490}><Box bg="#e2453c" col="#fff">✈️ Neue Leute = neue Viren</Box></Pop>
  <Pop t={t} a={W(8, "zwanzig")} b={S[9]} top={490}><Box>🧊 20 Minuten Eiswasser</Box></Pop>
  <Pop t={t} a={W(9, "Dritte")} b={S[10]} top={460}><div style={{ display: "flex", gap: 30, justifyContent: "center" }}><Box bg="#3a7ad8" col="#fff">🧊 1 von 3 🤧</Box>{t > W(9, "Zehnte") ? <Box bg="#8a9aaa" col="#fff">1 von 10</Box> : null}</div></Pop>
  <Pop t={t} a={W(10, "langsamer")} b={S[11]} top={490}><Box bg="#bfe8ff">🥶 Abwehr wird langsam</Box></Pop>
  <Pop t={t} a={W(11, "drinnen")} b={S[12]} top={490}><Box>🛋️ Drinnen eng zusammen</Box></Pop>
  <Stamp t={t} a={W(12, "halb")} b={S[13]} text="HALB WAHR" col="#f2a83a" />
  <Pop t={t} a={S[13]} b={S[14]} top={460}><Box>Was hat deine Mama<br />dir noch erzählt? 💬</Box></Pop>
  <Pop t={t} a={S[14]} b={END} top={470}><Box bg="#e2453c" col="#fff">Folgen für mehr ➕</Box></Pop>
</>); };
export const Film: React.FC = () => <Shell build={build} frame={frame} bg="#2a2230"><Ov /></Shell>;
