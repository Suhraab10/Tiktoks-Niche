// Video 129 „Zwei Türen“ (Cartoon-Version): Spielshow-Studio, zwei Türen, dahinter je eine Welt pro Runde.
import React from "react";
import * as THREE from "three";
import { Shell, makeTime, V, T, box, cyl, sph, cone, group, sign, glowMat, rnd, path, off, shotU, sm, cl, pop, Pop, Box, Chip, txt, useT, DU, people, Frame, Act, FxA, Env, K3, Outfit, makePov, placePov } from "../../_cartoon/kit";
import WORDS from "../assets/voice/words.json";
const { S, W, segAt, END, TOTAL } = makeTime(WORDS);
export { TOTAL };

const ALI: Outfit = { jacket: "#8a5a3a", pants: "#ffffff", boots: "#f4f1ea", skin: "#8a5a3a", gloves: "#e2453c", build: "tall", hat: "hair", hair: "#1a1a1a" };
const REF: Outfit = { jacket: "#f4f4f4", pants: "#2a2a30", boots: "#2a2a30", bowtie: "#241726", build: "adult", hat: "hair", hair: "#8a8a90" };
const HOST: Outfit = { jacket: "#c8102e", pants: "#2a2a30", boots: "#2a2a30", bowtie: "#ffe14a", build: "adult", hat: "hair", hair: "#e8c86a" };

// Löwe aus Kugeln (läuft, brüllt)
const lion = (p: THREE.Object3D) => {
  const g = group(p); const fur = T("#e0a64a"), mane = T("#a8582a");
  const body = sph(g, 0.5, fur, 0, 0.75, 0); body.scale.set(1.6, 0.85, 0.85);
  const head = group(g, 0.85, 1.05, 0); sph(head, 0.42, mane, 0, 0, 0).scale.set(0.8, 1.1, 1.1);
  sph(head, 0.3, fur, 0.18, -0.02, 0); sph(head, 0.12, T("#f4d8a0"), 0.42, -0.1, 0); sph(head, 0.05, T("#241726"), 0.52, -0.04, 0);
  for (const z of [-0.12, 0.12]) { sph(head, 0.045, T("#241726"), 0.4, 0.08, z); sph(head, 0.07, mane, 0.05, 0.28, z * 2); }
  const jaw = sph(head, 0.11, T("#c84a4a"), 0.36, -0.22, 0); jaw.scale.set(1, 0.4, 1);
  const legs = [[0.5, 0.25], [0.5, -0.25], [-0.5, 0.25], [-0.5, -0.25]].map(([x, z]) => { const l = group(g, x, 0.6, z); cyl(l, 0.1, 0.09, 0.6, fur, 0, -0.3, 0); sph(l, 0.11, fur, 0.03, -0.6, 0); return l; });
  const tail = group(g, -0.75, 0.85, 0); cyl(tail, 0.03, 0.03, 0.7, fur, -0.3, 0.1, 0).rotation.z = 1.1; sph(tail, 0.08, mane, -0.6, 0.25, 0);
  return { g, head, jaw, legs, tail };
};
type Lion = ReturnType<typeof lion>;
const lionPose = (L: Lion, t: number, walk: number, roar: number) => {
  L.legs.forEach((l, i) => (l.rotation.z = Math.sin(t * 9 + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI / 2 : 0)) * 0.5 * walk));
  L.g.position.y = Math.abs(Math.sin(t * 9)) * 0.05 * walk; L.jaw.position.y = -0.22 - 0.12 * roar; L.head.rotation.z = 0.25 * roar; L.tail.rotation.y = Math.sin(t * 3) * 0.4;
};

const build = () => {
  const root = new THREE.Group(); const W: any = { root };
  // ---------- Studio ----------
  box(root, 30, 0.2, 24, "#3a2a5a", 0, -0.1, 2);
  const stage = cyl(root, 4.2, 4.4, 0.3, T("#5a3a8a"), 0, 0.15, -1.2, 48);
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; sph(root, 0.06, glowMat(i % 2 ? "#ffe14a" : "#ff4ad8", 0.95), Math.cos(a) * 4.3, 0.3, -1.2 + Math.sin(a) * 4.3).castShadow = false; }
  for (const [w2, x] of [[3.7, -5.15], [2.2, 0], [3.7, 5.15]]) box(root, w2, 7, 0.4, "#4a2a7a", x, 3.5, -3.2); box(root, 6.6, 3.4, 0.4, "#4a2a7a", 0, 5.3, -3.2);
  for (let i = 0; i < 30; i++) { const r = rnd(i + 99); sph(root, 0.05, glowMat("#ffffff", 0.9), -7 + r() * 14, 3.8 + r() * 3, -2.98).castShadow = false; }
  sign(root, "ZWEI TÜREN", 6, 1.2, "#e2453c", "#ffe14a", 0, 6.0, -2.95);
  // Türen (Rahmen + Türblatt, öffnet nach hinten)
  W.doors = [-2.2, 2.2].map((x, i) => {
    const g = group(root, x, 0.3, -3.0); box(g, 2.2, 0.3, 0.3, "#ffe14a", 0, 3.25, 0); box(g, 0.3, 3.4, 0.3, "#ffe14a", -1.0, 1.6, 0); box(g, 0.3, 3.4, 0.3, "#ffe14a", 1.0, 1.6, 0);
    const hinge = group(g, -0.85, 0, 0.0); box(hinge, 1.7, 3.1, 0.12, i ? "#2a7ab8" : "#e2453c", 0.85, 1.55, 0); sph(hinge, 0.09, "#ffe14a", 1.45, 1.5, 0.1);
    const num = sign(hinge, i ? "2" : "1", 0.7, 0.7, i ? "#2a7ab8" : "#e2453c", "#ffffff", 0.85, 2.3, 0.07);
    const tag = sign(g, "", 2.0, 0.6, "#ffffff", "#241726", 0, 3.75, 0.2); tag.visible = false; void num;
    return { g, hinge };
  });
  // Anzeigetafel
  W.board = group(root, 0, 4.4, -2.9);
  // Tribüne links und rechts (Fans)
  for (const s of [-1, 1]) for (let r = 0; r < 3; r++) box(root, 4, 0.5, 1.2, r % 2 ? "#4a3a7a" : "#3a2a6a", s * 6.2, 0.25 + r * 0.5, 0.2 + r * 1.2 - 1.2).rotation.y = s * 0.5;
  // Scheinwerfer-Kegel
  for (const x of [-5, 5]) { const c = cone(root, 1.8, 8, glowMat("#fff2c8", 0.07), x * 0.6, 4, 0, 24); c.castShadow = false; c.rotation.z = -x * 0.04; }
  W.spot = new THREE.PointLight("#fff0d8", 22, 16); W.spot.position.set(0, 5, 2); root.add(W.spot);
  W.purple = new THREE.PointLight("#c86aff", 0, 10); W.purple.position.set(0, 2.5, 0); root.add(W.purple);
  // 3. Tür (Teaser)
  W.door3 = group(root, 0, 0.3, -0.6); { const g = W.door3; box(g, 2.6, 0.35, 0.35, "#c88aff", 0, 3.9, 0); for (const x of [-1.15, 1.15]) box(g, 0.35, 4, 0.35, "#c88aff", x, 1.95, 0);
    box(g, 1.95, 3.75, 0.14, T("#2a0a4a", { emissive: "#5a1a9a", emissiveIntensity: 0.6 }), 0, 1.88, 0); sign(g, "3", 0.9, 0.9, "#7a3ad8", "#ffe14a", 0, 2.6, 0.09);
    W.d3glow = sph(g, 2.4, glowMat("#a84aff", 0.18), 0, 2, -0.2); W.d3glow.castShadow = false; }
  // Konfetti
  W.conf = Array.from({ length: 70 }, (_, i) => box(root, 0.07, 0.01, 0.11, ["#ffe14a", "#ff4a8a", "#4ad8ff", "#7aff6a", "#c88aff"][i % 5], 0, -5, 0));
  // ---------- hinter Tür 1 (links): Glut-Steine / Boxring ----------
  const L = group(root, -2.2, 0, -4.0);
  W.hot = group(L); box(W.hot, 3, 0.1, 12, "#5a3a2a", 0, 0.05, -6);
  W.stones = Array.from({ length: 40 }, (_, i) => { const r = rnd(i + 7); const s = sph(W.hot, 0.18 + r() * 0.1, T("#ff6a20", { emissive: "#ff3a00", emissiveIntensity: 0.8, own: true }), (r() - 0.5) * 2.2, 0.12, -0.6 - r() * 11); s.scale.y = 0.5; return s; });
  W.hotL = new THREE.PointLight("#ff6a20", 6, 8); W.hotL.position.set(0, 1, -3); W.hot.add(W.hotL);
  W.steam = Array.from({ length: 10 }, (_, i) => { const s = sph(W.hot, 0.15, T("#ffffff", { transparent: true, opacity: 0.4, own: true }), 0, 0, 0); s.castShadow = false; s.userData.i = i; return s; });
  W.ring = group(L, -1.5, 0, -7); box(W.ring, 6, 0.8, 6, "#2a4a8a", 0, 0.4, 0); box(W.ring, 5.6, 0.05, 5.6, "#e8e8f0", 0, 0.82, 0);
  for (const [x, z] of [[-2.8, -2.8], [2.8, -2.8], [-2.8, 2.8], [2.8, 2.8]]) cyl(W.ring, 0.12, 0.12, 1.6, "#e2453c", x, 1.6, z);
  for (const y of [1.2, 1.6, 2.0]) for (const [a, b, rot] of [[0, -2.8, 0], [0, 2.8, 0], [-2.8, 0, 1], [2.8, 0, 1]] as const) { const r = cyl(W.ring, 0.03, 0.03, 5.6, "#ffffff", a, y, b, 6); r.rotation.set(Math.PI / 2, 0, 0); if (rot) r.rotation.set(0, 0, Math.PI / 2); }
  sign(W.ring, "MUHAMMAD ALI 🥊", 4, 0.8, "#c8102e", "#ffe14a", 0, 3.4, -2.9);
  W.ringL = new THREE.PointLight("#fff2d8", 6, 10); W.ringL.position.set(0, 5, 0); W.ring.add(W.ringL);
  // ---------- hinter Tür 2 (rechts): Nagelbett / Löwengehege ----------
  const R = group(root, 2.2, 0, -4.0);
  W.nail = group(R); box(W.nail, 2.4, 0.2, 12, "#8a6a4a", 0, 0.1, -6);
  { const g = new THREE.ConeGeometry(0.025, 0.14, 5); const m = T("#c8ccd4"); const inst = new THREE.InstancedMesh(g, m, 1200); const M = new THREE.Matrix4(); let n = 0;
    for (let x = -1.1; x <= 1.1; x += 0.11) for (let z = -0.3; z > -11.8 && n < 1200; z -= 0.22) { M.makeTranslation(x, 0.27, z); inst.setMatrixAt(n++, M); } inst.count = n; inst.castShadow = true; W.nail.add(inst); }
  W.arrows = Array.from({ length: 9 }, (_, i) => { const a = cone(W.nail, 0.06, 0.18, T("#ffe14a", { emissive: "#ffb000", emissiveIntensity: 0.6 }), -0.4 + (i % 3) * 0.4, 0.6, -2.2 - Math.floor(i / 3) * 0.3); a.rotation.x = Math.PI; return a; });
  W.pen = group(R, 3, 0, -9); box(W.pen, 12, 0.1, 12, "#c8a85a", 0, 0.05, 0);
  for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; cyl(W.pen, 0.06, 0.06, 2.6, "#5a5a62", Math.cos(a) * 5.5, 1.3, Math.sin(a) * 5.5, 8); }
  for (let i = 0; i < 6; i++) { const r = rnd(i + 30); const b = sph(W.pen, 0.5 + r(), T("#9a8a6a"), -4 + r() * 8, 0, -4 + r() * 3); b.scale.y = 0.6; }
  for (let i = 0; i < 5; i++) { const r = rnd(i + 50); const tr = group(W.pen, -4.5 + r() * 9, 0, -4.8); cyl(tr, 0.15, 0.2, 2.4, "#6a4a2a", 0, 1.2, 0, 8); const c = sph(tr, 1.1, "#5a9a3a", 0, 2.8, 0); c.scale.y = 0.6; }
  W.lions = [lion(W.pen), lion(W.pen)];
  W.penL = new THREE.PointLight("#fff2d8", 5, 12); W.penL.position.set(0, 5, 2); W.pen.add(W.penL);
  W.pov = makePov(root);
  return W;
};

const STUDIO: Env = { bg: "#2a1a50", sky: "#d8c8ff", ground: "#5a3a8a", hemi: 2.1, sun: 2.4, sunC: "#fff0e0" };
const OUT: Env = { bg: "#9ad4ff", sky: "#eaf6ff", ground: "#c8a85a", hemi: 1.5, sun: 2.4, sunC: "#fff0d8", fog: 0.015 };
const RING: Env = { bg: "#141428", sky: "#c8c8ff", ground: "#2a2a4a", hemi: 1.2, sun: 1.8 };
const HOT: Env = { bg: "#2a1410", sky: "#ffb080", ground: "#5a2a1a", hemi: 1.2, sun: 1.4, sunC: "#ffd0a0" };
const DUP = V(0, 0.3, 0.4);
const TL = V(-2.2, 0, -4), TR = V(2.2, 0, -4), RC = V(-3.7, 0.82, -11), PC = V(5.2, 0, -13);
type Shot = { pos: K3[]; look: K3[]; env: Env; fov?: number };
const sh = (pos: K3[], look: K3[], env = STUDIO, fov?: number): Shot => ({ pos, look, env, fov });
const Z = V(0, 0, 0);
const SHOTS: Shot[] = [
  sh(off(Z, [4.5, 3.6, 7.5], [1.4, 1.9, 4.4]), off(Z, [0, 2, -2.5], [0, 1.1, 0.4])),                        // 0
  sh(off(Z, [-0.6, 1.6, 5.2], [0.6, 1.7, 5.4]), off(Z, [0, 2.0, -2.5])),                                    // 1
  sh(off(Z, [-1.0, 1.8, 2.6], [-1.8, 1.7, 0.6]), off(Z, [-2.2, 1.6, -3], [-2.2, 1.0, -6])),               // 2
  sh(off(Z, [0.1, 1.4, 0.55], [1.5, 1.35, -1.6]), off(Z, [1.4, 1.3, -2], [2.2, 0.6, -6]), STUDIO, 62),     // 3 EGO: zur Nagel-Tür
  sh(off(Z, [-2.8, 1.4, 3.2], [2.8, 1.4, 3.2]), off(Z, [0, 1.3, 0])),                                       // 4
  sh(off(Z, [1.6, 2.0, 2.6], [0.6, 2.2, 3.0]), off(Z, [-5.8, 1.3, -0.4])),  // 5
  sh(off(Z, [1.8, 1.4, 3.2], [1.2, 1.3, 2.6]), off(Z, [0, 1.1, 0.4])),                                     // 6
  sh(off(TR, [2.8, 1.5, 0.4], [2.6, 1.4, -1.8]), off(TR, [0, 0.8, -1.2], [0, 0.8, -3.0]), OUT),                         // 7
  sh(off(TL, [-3.4, 1.6, 0.6], [-3.0, 1.5, -1.4]), off(TL, [0, 0.8, -1.2], [0, 0.8, -2.6]), HOT),                       // 8
  sh(off(Z, [0, 2.6, 6.2], [0, 1.8, 4.2]), off(Z, [0, 1.6, -2], [0, 1.3, 0])),                             // 9
  sh(off(Z, [-1.0, 1.8, 2.6], [-1.8, 1.8, 0.4]), off(Z, [-2.2, 1.6, -3], [-2.2, 1.6, -8])),              // 10
  sh(off(Z, [0.1, 1.4, 0.55], [1.5, 1.4, -1.6]), off(Z, [1.4, 1.35, -2], [2.2, 1.0, -9]), STUDIO, 62),    // 11 EGO: zur Löwen-Tür
  sh(off(Z, [2.8, 1.4, 3.2], [-2.8, 1.4, 3.2]), off(Z, [0, 1.3, 0])),                                       // 12
  sh(off(Z, [-1.6, 2.0, 2.6], [-0.6, 2.2, 3.0]), off(Z, [5.8, 1.3, -0.4])),  // 13
  sh(off(RC, [0.5, 2.6, 4.8], [1.2, 2.4, 4.2]), off(RC, [-0.3, 0.8, 0]), RING),                          // 14
  sh(off(PC, [-1.5, 4.5, 5.2], [-0.8, 3.8, 4.8]), off(PC, [0, 0.5, 0]), OUT),                         // 15
  sh(off(PC, [2.8, 0.9, 3.0], [2.2, 0.8, 2.4]), off(PC, [0, 0.9, 0]), OUT),                        // 16
  sh(off(PC, [0, 9, 6], [0, 10, 5]), off(PC, [0, 0.3, 0]), OUT),                                // 17
  sh(off(Z, [0.4, 1.4, 3.4], [0.3, 1.3, 3.0]), off(Z, [0, 1.15, 0.4])),                                    // 18
  sh(off(Z, [0, 0.5, 5.0], [0, 0.9, 3.8]), off(Z, [0, 2.6, -0.6], [0, 2.2, -0.6])),                       // 19
  sh(off(Z, [0.3, 1.3, 3.0], [6.5, 4.0, 7.5]), off(Z, [0, 1.15, 0.4], [0, 2, -2.5])),                     // 20
];

const frame = (t: number, w: any): Frame => {
  const k = segAt(t), u = shotU(t, S[k], S[k + 1]), s = SHOTS[k];
  const acts: Act[] = [], fx: FxA[] = [];
  const r2 = k >= 9, open = (i: number) => {
    if (k === 2 && i === 0) return sm(S[2], S[2] + 0.6, t); if (k === 3 && i === 1) return sm(S[3], S[3] + 0.6, t);
    if (k === 10 && i === 0) return sm(S[10], S[10] + 0.6, t); if (k === 11 && i === 1) return sm(S[11], S[11] + 0.6, t);
    if ((k >= 3 && k <= 8) || (k >= 11 && k <= 17)) return 1; if (k === 2 || k === 10) return 0; return 0;
  };
  w.doors.forEach((d: any, i: number) => { d.hinge.rotation.y = 1.7 * open(i); d.g.visible = k < 19; });
  w.hot.visible = !r2; w.nail.visible = !r2; w.ring.visible = r2; w.pen.visible = r2;
  w.door3.visible = k >= 19; w.door3.position.y = 0.3 - 4.3 * (1 - sm(S[19], S[19] + 1.4, t)); w.purple.intensity = k >= 19 ? 6 : 0; w.d3glow.scale.setScalar(1 + 0.08 * Math.sin(t * 5));
  w.stones.forEach((st: THREE.Mesh, i: number) => ((st.material as THREE.MeshToonMaterial).emissiveIntensity = 0.7 + 0.3 * Math.sin(t * 4 + i)));
  // Konfetti bei „richtig“ und „gute Wahl“
  const cf = k === 6 ? S[6] : k === 14 && t < W(14, "Ali") + 0.8 ? S[14] : -9;
  w.conf.forEach((m: THREE.Mesh, i: number) => { const on = cf > 0; m.visible = on; if (!on) return; const p = ((t - cf) * 0.35 + (i * 0.618) % 1) % 1; m.position.set(Math.sin(i * 3.7) * 4, 5 - p * 5, 0.5 + Math.cos(i * 2.1) * 2.5); m.rotation.set(t * 4 + i, t * 3 + i, 0); });
  // Fans auf der Tribüne (jubeln)
  const cheer = [0, 4, 5, 6, 12, 13].includes(k) ? 1 : 0.3;
  if (s.env === STUDIO && k !== 19) for (let i = 0; i < 8; i++) { const side = i < 4 ? -1 : 1, j = i % 4, r = j % 2, x = side * (5.4 + j * 0.55), z = -1.0 + r * 1.2 + j * 0.15, y = 0.5 + r * 0.5;
    const jump = Math.max(0, Math.sin(t * 7 + i * 1.3)) * 0.18 * cheer; acts.push({ o: people(i + 2), p: V(x, y + jump, z), expr: cheer > 0.5 ? "delighted" : "smile", opts: { arm: cheer > 0.5 ? "up" : "chest", armK: 1 }, s: 0.9 }); }
  // Moderator am Rand
  if (s.env === STUDIO && k !== 19) acts.push({ o: HOST, p: V(3.4, 0.3, -0.4), expr: [5, 13].includes(k) ? "delighted" : "smile", opts: { arm: [2, 3, 10, 11].includes(k) ? "point" : "chest", armK: 1 }, mirror: [3, 11].includes(k) });
  // DU
  if (s.env === STUDIO) {
    let expr: any = "nervous", opts: any = { arm: "chest" };
    if (k === 1 || k === 9) expr = "worried"; if (k === 2 || k === 10) expr = "alarmed"; if (k === 3 || k === 11) expr = "fear";
    if (k === 4 || k === 12) { expr = "nervous_ring"; fx.push({ k: "sweat", p: DUP.clone().add(V(0, 1.5, 0.05)), s: 0.5 }); }
    if (k === 5 || k === 13) { expr = "awe"; } if (k === 6) { expr = "delighted"; opts = { arm: "up", armK: 1 }; }
    if (k === 18) { expr = "thinking"; fx.push({ k: "q", p: DUP.clone().add(V(0.32, 1.75, 0)), s: 0.35 * pop(t, S[18] + 0.3) }); }
    if (k === 19) { expr = "terror"; } if (k === 20) { expr = "delighted"; opts = { wave: Math.sin(t * 9) * 0.5 + 0.5 }; }
    if (k === 0) fx.push({ k: "q", p: DUP.clone().add(V(0.32, 1.75, 0)), s: 0.3 * pop(t, S[0] + 1.2) });
    if (k !== 3 && k !== 11) acts.push({ o: DU, p: k === 19 ? V(0, 0.3, 1.6) : DUP, expr, opts });
  }
  if (k === 7) { const z = -0.6 - u * 3.0; acts.push({ o: DU, p: TR.clone().add(V(0, 0.3, z)), expr: "content", opts: { mode: "stroll", phase: t * 1.4, arm: "hips" } });
    w.arrows.forEach((a: THREE.Mesh, i: number) => { a.position.z = z - 0.1 - Math.floor(i / 3) * 0.12; a.position.x = -0.3 + (i % 3) * 0.3; a.position.y = 0.55 + 0.05 * Math.sin(t * 8 + i); a.visible = t > W(7, "verteilt"); }); }
  else w.arrows.forEach((a: THREE.Mesh) => (a.visible = false));
  if (k === 8) { const n = Math.floor((t - S[8]) * 2.2), hop = Math.abs(Math.sin((t - S[8]) * Math.PI * 2.2)), z = -0.6 - Math.min(n, 3) * 0.7 - hop * 0.35;
    const burnt = t > W(8, "Brandblasen"); acts.push({ o: DU, p: TL.clone().add(V(0, 0.15 + hop * 0.35 * (burnt ? 0.4 : 1), burnt ? -2.6 : z)), expr: burnt ? "cry" : "pained", opts: { arm: "up", armK: 1 } });
    fx.push({ k: burnt ? "boom" : "sweat", p: TL.clone().add(V(0.3, burnt ? 0.4 : 1.55, (burnt ? -2.6 : z) + 0.1)), s: burnt ? 0.5 * pop(t, W(8, "Brandblasen")) : 0.45 }); }
  w.steam.forEach((m: THREE.Mesh) => { const i = m.userData.i, p = (t * 0.6 + i / 10) % 1; m.visible = k === 8; m.position.set(Math.sin(i * 2.3) * 0.6, 0.2 + p * 1.6, -1.2 - (i % 4) * 0.6); m.scale.setScalar(0.5 + p * 1.5); (m.material as THREE.MeshToonMaterial).opacity = 0.25 * (1 - p); m.position.x += 0.9; });
  // Ring: Ali boxt, DU geht k. o., Ringrichter
  if (r2) { const ring = RC.clone();
    const ko = k === 14 ? sm(W(14, "haut"), W(14, "haut") + 0.5, t) : 0, jab = Math.max(0, Math.sin(t * 8));
    acts.push({ o: ALI, p: ring.clone().add(V(0.6, 0, -0.4 + (k === 14 ? 0.3 : 0))), expr: k === 14 ? "smug" : "determined", opts: { arm: "fist", armK: 1, lean: 6 * jab }, mirror: true });
    if (k === 14) { acts.push({ o: DU, p: ring.clone().add(V(-0.8 - ko * 0.4, 0.02 * ko, 0.2)), expr: ko > 0.5 ? "dazed" : "fear", opts: { arm: "fist", armK: 1 }, roll: ko * 1.45 });
      if (ko > 0.5) fx.push({ k: "stars", p: ring.clone().add(V(-1.6, 0.5, 0.3)), s: 0.6 });
      if (t > W(14, "Ringrichter") - 0.2) acts.push({ o: REF, p: ring.clone().add(V(-0.3, 0, 0.9)), expr: "stern", opts: { arm: "up", armK: 1 } }); } }
  // Löwen
  if (r2) { const pen = PC.clone();
    w.lions.forEach((L: Lion, i: number) => { const sp = k === 16 && t > W(16, "schneller") ? 2.6 : 0.5, a = t * sp * 0.5 + i * Math.PI;
      const rr = k === 16 && i === 0 && t > W(16, "schneller") ? 2.0 : 3.0; L.g.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr); L.g.rotation.y = -a - Math.PI / 2 * (i ? 1 : 1) + Math.PI;
      const roar = (k === 11 || k === 15) && i === 0 ? Math.max(0, Math.sin(t * 2.5)) : 0; lionPose(L, t, sp > 1 ? 1.6 : 0.8, roar); L.g.scale.setScalar(k === 16 && i === 0 ? 1.25 : 1.1); });
    if (k >= 15 && k <= 17) { acts.push({ o: DU, p: pen.clone().add(V(0, 0.1, 0.6)), expr: k === 15 ? "fear" : "terror", opts: { arm: "up", armK: 1 } }); fx.push({ k: "sweat", p: pen.clone().add(V(0, 1.65, 0.65)), s: 0.5 }); } }
  const look = (k === 7 || k === 8) && acts.length ? acts[acts.length - 1].p.clone().add(V(0, 0.75, 0)) : path(s.look, u);
  const pos = path(s.pos, u); placePov(w.pov, pos, look, t, k === 3 || k === 11, 0.35 + 0.1 * Math.sin(t * 3));
  return { cam: { pos, look, fov: s.fov ?? 44 }, env: s.env, acts, fx };
};

const CD: React.FC<{ t: number; k: number }> = ({ t, k }) => (<>{["Drei", "Zwei", "Eins"].map((wd, i) => { const a = W(k, wd), b = i < 2 ? W(k, ["Zwei", "Eins"][i]) : a + 0.9; return <Pop key={wd} t={t} a={a} b={b} top={520}><div style={txt(320, ["#6ad8ff", "#ffe14a", "#ff5a3a"][i], 22)}>{3 - i}</div></Pop>; })}</>);
const Bar: React.FC<{ t: number; a: number; b: number; l: string; r: string; p: number; win: 0 | 1 }> = ({ t, a, b, l, r, p, win }) => {
  if (t < a || t > b) return null; const u = sm(a, a + 1.2, t), s = pop(t, a, 0.3);
  return <div style={{ position: "absolute", left: 80, right: 80, top: 300, transform: `scale(${s})` }}>
    <div style={{ display: "flex", height: 130, border: "10px solid #241726", borderRadius: 30, overflow: "hidden", boxShadow: "0 12px 0 #241726" }}>
      <div style={{ width: `${(win === 0 ? p : 100 - p) * u + 50 * (1 - u)}%`, background: "#e2453c", ...txt(64, "#fff", 10), display: "flex", alignItems: "center", justifyContent: "center" }}>{Math.round(win === 0 ? p * u : (100 - p) * u)} %</div>
      <div style={{ flex: 1, background: "#2a7ab8", ...txt(64, "#fff", 10), display: "flex", alignItems: "center", justifyContent: "center" }}>{Math.round(win === 1 ? p * u : (100 - p) * u)} %</div></div>
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, ...txt(58) }}><span>{l}</span><span>{r}</span></div></div>;
};
const Ov: React.FC = () => { const t = useT(); return (<>
  <Pop t={t} a={-1} b={S[1]} top={330}><div style={txt(100, "#ffffff")}>Hinter einer Tür wartet<br /><span style={{ color: "#ff3a3a" }}>etwas Schlimmes</span> 😱</div></Pop>
  <Pop t={t} a={S[1]} b={S[2]} top={470}><div style={txt(96, "#ffe14a")}>Was würdest du<br />eher nehmen? 🤔</div></Pop>
  <Pop t={t} a={S[2]} b={S[2] + 2.2} top={450}><Chip bg="#e2453c">Runde 1</Chip></Pop>
  <Pop t={t} a={S[2] + 0.6} b={S[3]} top={420}><Box bg="#ff7a3a" col="#fff">🔥 Glühende Steine</Box></Pop>
  <Pop t={t} a={S[3] + 0.6} b={S[4]} top={420}><Box bg="#9aa8b8" col="#fff">📌 Nagelbett</Box></Pop>
  <CD t={t} k={4} /><Bar t={t} a={S[5]} b={S[6]} l="🔥 Steine" r="📌 Nägel" p={65} win={1} />
  <Pop t={t} a={S[6]} b={S[7]} top={510}><div style={txt(120, "#7aff6a")}>RICHTIG! ✅</div></Pop>
  <Pop t={t} a={W(7, "Jeder")} b={S[8]} top={510}><Box>Gewicht verteilt ⚖️</Box></Pop>
  <Pop t={t} a={W(8, "Brandblasen")} b={S[9]} top={510}><div style={txt(110, "#ff5a3a")}>Brandblasen! 🔥</div></Pop>
  <Pop t={t} a={S[9]} b={S[10]} top={470}><Chip bg="#7a3ad8">Runde 2 😬</Chip></Pop>
  <Pop t={t} a={S[10] + 0.6} b={S[11]} top={420}><Box bg="#e2453c" col="#fff">🥊 5 Min. gegen Ali</Box></Pop>
  <Pop t={t} a={S[11] + 0.6} b={S[12]} top={420}><Box bg="#e0a64a" col="#fff">🦁 5 Min. mit 2 Löwen</Box></Pop>
  <CD t={t} k={12} /><Bar t={t} a={S[13]} b={S[14]} l="🥊 Ali" r="🦁 Löwen" p={80} win={0} />
  <Pop t={t} a={W(14, "Ringrichter")} b={S[15]} top={510}><Box>Ringrichter passt auf 🛑</Box></Pop>
  <Pop t={t} a={S[15] + 0.3} b={S[16]} top={510}><div style={txt(96, "#ff5a3a")}>Kein Ringrichter! ❌</div></Pop>
  <Pop t={t} a={W(16, "zweihundertfünfzig")} b={S[17]} top={510}><div style={txt(130, "#ffe14a")}>250 kg 🦁</div></Pop>
  <Pop t={t} a={S[17]} b={S[18]} top={510}><div style={txt(150, "#ffffff")}>⏱️ {`${4 - Math.min(4, Math.floor((t - S[17]) * 1.2))}:${String(59 - (Math.floor((t - S[17]) * 23) % 60)).padStart(2, "0")}`}</div></Pop>
  <Pop t={t} a={S[18]} b={S[19]} top={470}><Box>Was hättest du<br />genommen? 💬</Box></Pop>
  <Pop t={t} a={S[19] + 0.8} b={S[20]} top={460}><Chip bg="#7a3ad8">Runde 3 … 😱</Chip></Pop>
  <Pop t={t} a={S[20]} b={END} top={470}><Box bg="#e2453c" col="#fff">Folgen für mehr ➕</Box></Pop>
</>); };
export const Film: React.FC = () => <Shell build={build} frame={frame} bg="#1a1030"><Ov /></Shell>;
