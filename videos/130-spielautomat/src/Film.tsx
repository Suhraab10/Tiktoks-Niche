// Video 130 „Spielautomat“ (Cartoon-Version): Casino mit Riesen-Automat, Gehirn mit Dopamin, Tauben-Labor.
import React from "react";
import * as THREE from "three";
import { Shell, makeTime, V, T, box, cyl, sph, cone, group, sign, glowMat, canvasTex, rnd, path, off, shotU, sm, cl, pop, Pop, Box, Chip, txt, useT, DU, people, Frame, Act, FxA, Env, K3, makePov, placePov } from "../../_cartoon/kit";
import WORDS from "../assets/voice/words.json";
const { S, W, segAt, END, TOTAL } = makeTime(WORDS);
export { TOTAL };

// ---------- Walzen ----------
const SYM = ["7", "🍒", "🔔", "🍋", "⭐", "BAR"]; const N = SYM.length;
const I7 = 0, ICH = 1, IBAR = 5, ISTAR = 4;
/** Drehungen: Start, Stoppzeiten der 3 Walzen, Ziel-Symbole */
const SPINS: [number, number[], number[]][] = [
  [0.35, [W(1, "Stopp", 0), W(1, "Stopp", 1), W(1, "Stopp", 2) + 0.4], [I7, I7, ICH]],
  [S[7] + 0.2, [W(7, "Genau") - 0.6, W(7, "Genau") - 0.3, W(7, "Genau")], [ISTAR, 3, 2]],
  [S[10] + 0.1, [W(10, "Sieben", 0), W(10, "Sieben", 1), W(10, "Kirsche")], [I7, I7, ICH]],
  [W(11, "drückst"), [S[12] - 0.9, S[12] - 0.6, S[12] - 0.3], [2, 3, ISTAR]],
  [S[12] + 0.6, [W(12, "fünfzig") - 0.7, W(12, "fünfzig") - 0.45, W(12, "fünfzig") - 0.2], [IBAR, IBAR, 3]],
];
const reelAng = (i: number, t: number) => {
  let a = 0;
  for (const [st, stops, tg] of SPINS) { if (t < st) break; const tS = stops[i], tot = Math.ceil(((tS - st) * 16) / (2 * Math.PI)) * 2 * Math.PI + (((N - tg[i]) % N) / N) * 2 * Math.PI;
    const u = cl((t - st) / (tS - st)); a = tot * (1 - (1 - u) ** 2.2); }
  return a;
};
const spinning = (t: number) => SPINS.some(([st, stops]) => t >= st && t < stops[2]);
const lever = (t: number) => Math.max(...SPINS.map(([st]) => (t >= st - 0.25 && t < st + 0.35 ? Math.sin(cl((t - st + 0.25) / 0.6) * Math.PI) : 0)));

const reelTex = () => canvasTex(1536, 256, (g) => {
  for (let i = 0; i < N; i++) { const x = i * 256; g.fillStyle = "#fffaf0"; g.fillRect(x, 0, 256, 256); g.fillStyle = "#e8dcc8"; g.fillRect(x, 0, 6, 256);
    g.save(); g.translate(x + 128, 128); g.rotate(Math.PI / 2); g.textAlign = "center"; g.textBaseline = "middle";
    if (SYM[i] === "7") { g.font = "190px 'Lilita One'"; g.lineWidth = 14; g.strokeStyle = "#241726"; g.strokeText("7", 0, 10); g.fillStyle = "#e2453c"; g.fillText("7", 0, 10); }
    else if (SYM[i] === "BAR") { g.fillStyle = "#241726"; g.fillRect(-100, -45, 200, 90); g.font = "80px 'Lilita One'"; g.fillStyle = "#ffe14a"; g.fillText("BAR", 0, 6); }
    else { g.font = "150px 'Emoji'"; g.fillText(SYM[i], 0, 10); }
    g.restore(); }
});

// Taube
const pigeon = (p: THREE.Object3D) => {
  const g = group(p); const gr = T("#8a90a0");
  const b = sph(g, 0.16, gr, 0, 0.18, 0); b.scale.set(1.4, 1, 1); sph(g, 0.1, T("#6a8a9a"), 0.08, 0.26, 0).scale.set(1, 1.2, 1.1);
  const head = group(g, 0.18, 0.34, 0); sph(head, 0.08, gr, 0, 0, 0); const bk = cone(head, 0.025, 0.07, "#e8a05a", 0.09, -0.01, 0); bk.rotation.z = -Math.PI / 2;
  for (const z of [-0.05, 0.05]) sph(head, 0.018, "#e2453c", 0.04, 0.02, z);
  const tail = box(g, 0.2, 0.03, 0.12, gr, -0.25, 0.2, 0); tail.rotation.z = 0.3;
  for (const z of [-0.05, 0.05]) cyl(g, 0.012, 0.012, 0.1, "#e88a8a", 0.02, 0.04, z, 6);
  return { g, head };
};

const build = () => {
  const root = new THREE.Group(); const W2: any = { root };
  // ---------- Casino ----------
  const carpet = canvasTex(256, 256, (g) => { g.fillStyle = "#8a1a3a"; g.fillRect(0, 0, 256, 256); const r = rnd(4); for (let i = 0; i < 50; i++) { g.fillStyle = ["#ffd04a", "#2a8ad8", "#5a0a2a"][i % 3]; g.beginPath(); g.arc(r() * 256, r() * 256, 4 + r() * 10, 0, 7); g.fill(); } });
  carpet.wrapS = carpet.wrapT = THREE.RepeatWrapping; carpet.repeat.set(8, 8);
  box(root, 30, 0.2, 30, T("#ffffff", { map: carpet }), 0, -0.1, 0); box(root, 30, 8, 0.3, "#3a1a4a", 0, 4, -4);
  for (let i = 0; i < 8; i++) { const x = -10 + i * 2.9; if (Math.abs(x) < 2.6) continue; const m = group(root, x, 0, -3.2); box(m, 1.2, 2.2, 0.9, i % 2 ? "#2a7ab8" : "#c8102e", 0, 1.1, 0); box(m, 0.9, 0.6, 0.05, T("#ffe9a0", { emissive: "#ffb000", emissiveIntensity: 0.6 }), 0, 1.5, 0.46); sph(m, 0.12, glowMat("#ffe14a", 0.9), 0, 2.35, 0).castShadow = false; }
  sign(root, "★ CASINO ★", 6, 1.1, "#c8102e", "#ffe14a", 0, 6.4, -3.8);
  // Riesen-Automat
  const SM = group(root, 0, 0, -1.6); W2.slot = SM;
  box(SM, 3.0, 3.6, 1.4, "#e2453c", 0, 1.8, 0); box(SM, 3.2, 0.5, 1.6, "#ffe14a", 0, 3.75, 0); box(SM, 3.2, 0.4, 1.6, "#ffe14a", 0, 0.2, 0);
  box(SM, 2.6, 1.3, 0.2, "#241726", 0, 2.25, -0.35); box(SM, 2.7, 0.14, 0.7, "#ffe14a", 0, 2.85, 0.75); box(SM, 2.7, 0.14, 0.7, "#ffe14a", 0, 1.65, 0.75); sign(SM, "JACKPOT", 2.4, 0.5, "#241726", "#ffe14a", 0, 3.75, 0.81);
  const tex = reelTex(); W2.reels = [-0.8, 0, 0.8].map((x) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.7, 48, 1, true).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); r.position.set(x, 2.25, 0.55); SM.add(r); return r; });
  box(SM, 2.6, 0.03, 0.04, "#e2453c", 0, 2.25, 1.07).castShadow = false;
  W2.lamps = Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; const s = sph(SM, 0.07, glowMat("#ffe14a", 0.9), Math.cos(a) * 1.4, 2.25 + Math.sin(a) * 0.75, 1.12); s.castShadow = false; return s; });
  W2.lever = group(SM, 1.65, 2.0, 0); cyl(W2.lever, 0.05, 0.05, 1.2, "#c8ccd4", 0, 0.6, 0); sph(W2.lever, 0.16, "#e2453c", 0, 1.25, 0);
  box(SM, 1.0, 0.25, 0.4, "#241726", 0, 0.75, 0.6);
  W2.coins = Array.from({ length: 12 }, (_, i) => { const c = cyl(SM, 0.12, 0.12, 0.03, T("#f2c418", { emissive: "#5a4000", emissiveIntensity: 0.3 }), 0, 0, 0, 20); c.rotation.x = Math.PI / 2; c.userData.i = i; return c; });
  W2.casL = new THREE.PointLight("#ffd0a0", 14, 12); W2.casL.position.set(0, 4, 3); root.add(W2.casL);
  W2.flash = new THREE.PointLight("#ff4ad8", 0, 10); W2.flash.position.set(0, 3, 1); root.add(W2.flash);
  W2.conf = Array.from({ length: 60 }, (_, i) => box(root, 0.07, 0.01, 0.11, ["#ffe14a", "#ff4a8a", "#4ad8ff", "#7aff6a"][i % 4], 0, -5, 0));
  // ---------- Gehirn (x 60) ----------
  const B = group(root, 60, 0, 0); W2.brainG = B;
  box(B, 20, 0.2, 20, "#2a1a5a", 0, -0.1, 0);
  const brain = group(B, 0, 2.2, -1); W2.brain = brain;
  const pink = T("#ff9ab8", { own: true }); W2.pink = pink;
  for (let i = 0; i < 60; i++) { const r = rnd(i + 5); const a = r() * Math.PI * 2, b = r() * Math.PI - Math.PI / 2; const s = sph(brain, 0.32 + r() * 0.15, pink, Math.cos(a) * Math.cos(b) * 1.05, Math.sin(b) * 0.75, Math.sin(a) * Math.cos(b) * 0.85); s.castShadow = false; }
  sph(brain, 1.05, pink, 0, 0, 0).scale.set(1.15, 0.8, 0.95); cyl(brain, 0.25, 0.18, 1.0, T("#ff8aa8"), 0.1, -1.1, 0);
  W2.dopa = Array.from({ length: 40 }, (_, i) => { const s = sph(B, 0.07, glowMat("#ffe14a", 0.95), 0, 0, 0); s.castShadow = false; s.userData.r = rnd(i + 300); s.userData.o = [s.userData.r(), s.userData.r(), s.userData.r()]; return s; });
  W2.brainL = new THREE.PointLight("#ffe14a", 0, 8); W2.brainL.position.set(0, 2.4, 1); B.add(W2.brainL);
  for (let i = 0; i < 40; i++) { const r = rnd(i + 600); sph(B, 0.04, glowMat("#ffffff", 0.8), -8 + r() * 16, r() * 8, -6 + r() * 3).castShadow = false; }
  // ---------- Tauben-Labor (x 120) ----------
  const P = group(root, 120, 0, 0); box(P, 16, 0.2, 14, "#c8d0d8", 0, -0.1, 0); box(P, 16, 5, 0.2, "#e8f0f4", 0, 2.5, -3);
  box(P, 5, 0.9, 1.4, "#8a9aaa", 0, 0.45, -1.6);
  W2.pig = [-1.2, 1.2].map((x, i) => { const g = group(P, x, 0.9, -1.6); const glass = T("#d8f0ff", { transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false });
    box(g, 1.8, 1.3, 1.1, glass, 0, 0.65, 0).castShadow = false; box(g, 1.8, 0.05, 1.1, "#e8d8b0", 0, 0.03, 0);
    const key = cyl(g, 0.1, 0.1, 0.06, T(i ? "#6ac84a" : "#e2453c", { emissive: i ? "#2a6a1a" : "#6a1a1a", emissiveIntensity: 0.5 }), 0.7, 0.45, -0.52, 16); key.rotation.x = Math.PI / 2;
    const tray = box(g, 0.35, 0.06, 0.25, "#5a5a62", 0.6, 0.08, -0.3); const grains = Array.from({ length: 8 }, (_, j) => sph(g, 0.02, "#e8c05a", 0.5 + (j % 4) * 0.06, 0.13, -0.32 + Math.floor(j / 4) * 0.06));
    const pg = pigeon(g); pg.g.position.set(0.15, 0.05, -0.3); pg.g.rotation.y = -0.6;
    sign(g, i ? "JEDES MAL FUTTER" : "MANCHMAL FUTTER", 1.7, 0.32, i ? "#6ac84a" : "#e2453c", "#ffffff", 0, 1.5, 0.56); void tray;
    return { g, pg, grains, key };
  });
  W2.labL = new THREE.PointLight("#ffffff", 6, 10); W2.labL.position.set(0, 3, 2); P.add(W2.labL);
  W2.pov = makePov(root);
  return W2;
};

const CASINO: Env = { bg: "#2a0a2a", sky: "#ffc8e8", ground: "#8a1a3a", hemi: 1.9, sun: 2.0, sunC: "#ffe8d0" };
const BRAIN: Env = { bg: "#1a0a3a", sky: "#c8b8ff", ground: "#2a1a5a", hemi: 1.7, sun: 1.8 };
const LABE: Env = { bg: "#e8f0f4", sky: "#ffffff", ground: "#c8d0d8", hemi: 1.6, sun: 2.0 };
const Z = V(0, 0, 0), BR = V(60, 0, 0), LB = V(120, 0, 0), DUP = V(-0.9, 0, 0.6);
type Shot = { pos: K3[]; look: K3[]; env: Env };
const sh = (pos: K3[], look: K3[], env = CASINO): Shot => ({ pos, look, env });
const SHOTS: Shot[] = [
  sh(off(Z, [3.2, 2.6, 7.4], [1.4, 1.9, 5.4]), off(Z, [0, 2.0, -1.6], [-0.4, 1.5, -0.4])),  // 0 Komm schon
  sh(off(Z, [-0.5, 1.3, 1.6], [-0.35, 1.35, 1.25]), off(Z, [0, 2.1, -1.4])),                     // 1 EGO: Stopp drücken
  sh(off(Z, [-2.8, 1.6, 4.6], [-2.3, 1.5, 4.0]), off(Z, [-0.6, 1.2, 0])),  // 2 Kirsche, so knapp
  sh(off(Z, [0, 4.5, 9], [0, 3.2, 6.5]), off(Z, [0, 2, -2])),                                     // 3 Frage
  sh(off(Z, [-0.2, 1.3, 4.0], [-0.4, 1.25, 3.6]), off(Z, [-0.9, 0.95, 0.6])),  // 4 gleich
  sh(off(BR, [4, 3, 7], [2, 2.6, 6]), off(BR, [0, 2.2, -1]), BRAIN),  // 5 Dopamin
  sh(off(BR, [-3, 2.4, 6], [-1.8, 2.4, 5.4]), off(BR, [0, 2.2, -1]), BRAIN),  // 6 Vorfreude
  sh(off(Z, [3.2, 2.0, 5.4], [2.4, 1.9, 4.6]), off(Z, [-0.3, 1.5, -0.6])),  // 7 kurz davor
  sh(off(Z, [-2.8, 2.8, 6.4], [-1.8, 2.6, 5.6]), off(Z, [0, 2.0, -1.4])),  // 8 Trick 1
  sh(off(LB, [0, 2.0, 4.6], [0.4, 1.9, 4.0], [-0.3, 1.8, 3.8]), off(LB, [0, 1.3, -1.6]), LABE),  // 9 Tauben
  sh(off(Z, [0.3, 2.3, 2.6], [0.1, 2.25, 2.0]), off(Z, [0, 2.25, -1.4])),                         // 10 Beinahe
  sh(off(BR, [0, 2.4, 6.4], [0.8, 2.4, 5.6]), off(BR, [0, 2.2, -1]), BRAIN),  // 11 Gehirn reagiert
  sh(off(Z, [3.4, 2.6, 6.4], [-2.4, 2.4, 6.4]), off(Z, [0, 2.0, -1.2])),  // 12 Lichter + Musik
  sh(off(Z, [-0.6, 1.3, 1.7], [-0.4, 1.35, 1.3]), off(Z, [0, 1.9, -1.2])),  // 13 EGO: Automat feiert
  sh(off(Z, [2.0, 2.2, 3.6], [1.6, 2.0, 3.0]), off(Z, [0, 1.0, -0.8])),  // 14 Haus gewinnt
  sh(off(Z, [-0.4, 1.3, 4.0], [-0.6, 1.25, 3.6]), off(Z, [-0.9, 0.95, 0.6])),  // 15 Geld weg
  sh(off(Z, [-0.4, 1.3, 4.0], [-0.6, 1.25, 3.6]), off(Z, [-0.9, 0.95, 0.6])),  // 16 Kommentar
  sh(off(Z, [-0.6, 1.25, 3.6], [3.2, 2.6, 7.4]), off(Z, [-0.9, 0.95, 0.6], [0, 2.0, -1.6])),  // 17 Outro → Hook
];

const frame = (t: number, w: any): Frame => {
  const k = segAt(t), u = shotU(t, S[k], S[k + 1]), s = SHOTS[k]; const acts: Act[] = [], fx: FxA[] = [];
  w.reels.forEach((r: THREE.Mesh, i: number) => (r.rotation.x = -reelAng(i, t) + Math.PI / N));
  w.lever.rotation.x = 1.1 * lever(t);
  const party = (k === 12 && t > W(12, "fünfzig") - 0.2) || k === 13;
  w.lamps.forEach((l: THREE.Mesh, i: number) => { const on = spinning(t) || party ? (Math.floor(t * 10) + i) % 2 === 0 : (Math.floor(t * 2) + i) % 3 === 0; (l.material as THREE.MeshBasicMaterial).color.set(on ? (party ? ["#ff4ad8", "#4ad8ff", "#ffe14a"][i % 3] : "#ffe14a") : "#5a4a2a"); });
  w.flash.intensity = party ? 8 * (0.5 + 0.5 * Math.sin(t * 14)) : 0;
  w.conf.forEach((m: THREE.Mesh, i: number) => { m.visible = party; if (!party) return; const p = ((t - S[12]) * 0.35 + (i * 0.618) % 1) % 1; m.position.set(Math.sin(i * 3.7) * 3, 4.5 - p * 4.5, -0.5 + Math.cos(i * 2.1) * 2); m.rotation.set(t * 4 + i, t * 3 + i, 0); });
  // Münzen: Einwurf (12), Auswurf 50 Cent (12), Haus gewinnt: Münzen wandern in den Automaten (14)
  w.coins.forEach((c: THREE.Mesh, i: number) => { c.visible = false;
    if (k === 12 && i === 0 && t < S[12] + 0.6) { c.visible = true; const p = sm(S[12], S[12] + 0.6, t); c.position.set(-0.6, 1.2 + p * 0.3, 1.2 - p * 0.5); }
    if (k === 12 && i === 1 && t > W(12, "fünfzig")) { c.visible = true; const p = sm(W(12, "fünfzig"), W(12, "fünfzig") + 0.5, t); c.position.set(0, 0.78 - p * 0.1, 0.65 + p * 0.3); c.scale.setScalar(0.7); }
    if (k === 14) { c.visible = true; const p = ((t - S[14]) * 0.5 + i / 12) % 1; c.position.set(-1.0 + p * 1.0, 0.85 + Math.sin(p * Math.PI) * 0.6, 1.4 - p * 0.8); c.scale.setScalar(1); } });
  // Gehirn + Dopamin
  const dop = k === 5 ? sm(W(5, "Dopamin"), W(5, "Dopamin") + 1.5, t) : k === 6 ? 1 : k === 11 ? sm(S[11], S[11] + 1, t) : 0;
  w.pink.emissive = new THREE.Color("#ff4a8a"); w.pink.emissiveIntensity = 0.15 + 0.35 * dop * (0.6 + 0.4 * Math.sin(t * 6)); w.brainL.intensity = 8 * dop;
  w.brain.rotation.y = Math.sin(t * 0.6) * 0.3; w.brain.scale.setScalar(1 + 0.03 * Math.sin(t * 4) * dop);
  w.dopa.forEach((d: THREE.Mesh) => { const [a, b, c] = d.userData.o, p = (t * (0.3 + a * 0.4) + b) % 1; d.visible = dop > 0.05 && c < dop; const ang = a * Math.PI * 2 + t * 0.8; d.position.set(Math.cos(ang) * (1.4 + p * 1.4), 2.2 + (b - 0.5) * 2 + p * 0.8, -1 + Math.sin(ang) * (1.2 + p)); d.scale.setScalar(1 - p * 0.6); });
  // Tauben: links pickt wie verrückt, rechts entspannt
  w.pig.forEach((P: any, i: number) => { const busy = i === 0; const pk = busy ? Math.max(0, Math.sin(t * 16)) : 0;
    P.pg.g.position.set(busy ? 0.4 : 0.0, 0.05, busy ? -0.32 : -0.1); P.pg.g.rotation.y = busy ? -0.9 : 0.4 + Math.sin(t * 0.7) * 0.2;
    P.pg.head.rotation.z = busy ? -1.0 * pk : -0.15 + 0.1 * Math.sin(t * 1.3); P.pg.g.position.y = 0.05 + (busy ? Math.abs(Math.sin(t * 8)) * 0.02 : 0);
    P.grains.forEach((g: THREE.Mesh, j: number) => (g.visible = busy ? (Math.floor(t * 0.7) + j) % 5 === 0 : true)); });
  if (k === 9) { fx.push({ k: "bang", p: LB.clone().add(V(-0.8, 2.0, -1.4)), s: 0.35 * (0.8 + 0.2 * Math.sin(t * 20)) }); if (t > W(9, "entspannt") - 1) fx.push({ k: "zzz", p: LB.clone().add(V(1.2, 2.0, -1.4)), s: 0.45 }); }
  // DU + Gäste im Casino
  if (s.env === CASINO) {
    for (let i = 0; i < 3; i++) acts.push({ o: people(i + 3), p: V(-4.6 + i * 2.6 + (i === 2 ? 5 : 0), 0, -2.4), expr: party ? "delighted" : "content", yaw: 0 });
    let expr: any = "nervous_ring", opts: any = { arm: "chest" }, p = DUP.clone();
    if (k === 0) { expr = "nervous_ring"; opts = { arm: t < 0.9 ? "reach" : "fist", armK: 1 }; }
    if (k === 1) { expr = t > W(1, "Stopp", 2) + 0.4 ? "shock" : "nervous_ring"; opts = { arm: "fist", armK: 1 }; }
    if (k === 2) { expr = "pained"; opts = { arm: "up", armK: 1 }; }
    if (k === 3) { expr = "puzzled"; fx.push({ k: "q", p: p.clone().add(V(0.32, 1.75, 0)), s: 0.35 * pop(t, S[3] + 0.3) }); }
    if (k === 4) { expr = "plotting"; opts = { arm: "hips" }; }
    if (k === 7) { const sp = spinning(t); expr = sp ? "delighted" : "content"; if (sp) fx.push({ k: "hearts", p: p.clone().add(V(0.1, 1.6, 0.05)), s: 0.55 }); opts = { arm: sp ? "fist" : "chest", armK: 1 }; }
    if (k === 8) { expr = "puzzled"; fx.push({ k: "q", p: V(0, 3.0, -0.8), s: 0.6 * pop(t, S[8] + 0.3) }); }
    if (k === 10) { expr = t > W(10, "Kirsche") ? "cringe" : "nervous_ring"; opts = { arm: "fist", armK: 1 }; }
    if (k === 12) { expr = party ? "delighted" : "content"; opts = { arm: party ? "up" : "reach", armK: 1 }; }
    if (k === 13) { expr = "laugh_xd"; opts = { arm: "up", armK: 1 }; }
    if (k === 14) { expr = "worried"; }
    if (k === 15) { expr = "sad"; opts = { arm: "shrug", armK: 1 }; }
    if (k === 16) { expr = "thinking"; fx.push({ k: "q", p: p.clone().add(V(0.32, 1.75, 0)), s: 0.35 * pop(t, S[16] + 0.3) }); }
    if (k === 17) { expr = "delighted"; opts = { wave: Math.sin(t * 9) * 0.5 + 0.5 }; }
    if (k !== 1 && k !== 13) acts.push({ o: DU, p, expr, opts });
  }
  if (k === 11) { fx.push({ k: "stars", p: BR.clone().add(V(0, 3.6, -0.6)), s: 0.9 }); }
  const ego = k === 1 || k === 13, pos = path(s.pos, u), look = path(s.look, u);
  const press = k === 1 ? Math.max(...[0, 1, 2].map((n) => Math.max(0, 1 - Math.abs(t - W(1, "Stopp", n)) * 4))) : 0.25 + 0.25 * Math.max(0, Math.sin(t * 7));
  placePov(w.pov, pos, look, t, ego, press);
  return { cam: { pos, look, fov: ego ? 62 : 44 }, env: s.env, acts, fx };
};

const Meter: React.FC<{ t: number }> = ({ t }) => {
  if (segAt(t) !== 7) return null; const sp = spinning(t), lv = sp ? 0.92 : 0.45 + 0.05 * Math.sin(t * 3);
  return <div style={{ position: "absolute", right: 70, top: 380, width: 120, height: 560, border: "10px solid #241726", borderRadius: 30, background: "#fff", overflow: "hidden", boxShadow: "0 10px 0 #241726" }}>
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${lv * 100}%`, background: "linear-gradient(#ffe14a, #ff8a1a)" }} />
    <div style={{ position: "absolute", top: -70, left: -60, right: -60, ...txt(44, "#ffe14a", 10) }}>Dopamin</div></div>;
};
const Ov: React.FC = () => { const t = useT(); return (<>
  <Pop t={t} a={-1} b={S[1]} top={330}><div style={txt(100, "#ffffff")}>Dieser Automat<br /><span style={{ color: "#ffe14a" }}>trickst dein Gehirn</span> aus 🧠</div></Pop>
  <Pop t={t} a={S[3]} b={S[4]} top={460}><div style={txt(92, "#ffe14a")}>Warum machen<br /><span style={{ color: "#6ad8ff" }}>Spielautomaten</span><br />so glücklich? 🎰</div></Pop>
  <Pop t={t} a={S[4]} b={S[5]} top={510} rot={2}><div style={txt(84)}>Gleich: der <span style={{ color: "#ffe14a" }}>Trick</span><br />dahinter 👀</div></Pop>
  <Pop t={t} a={W(5, "Dopamin")} b={S[6]} top={470}><div style={txt(130, "#ffe14a")}>Dopamin 🧠</div></Pop>
  <Pop t={t} a={W(6, "Vorfreude")} b={S[7]} top={470}><Box bg="#ffe14a">Vorfreude-Stoff ✨</Box></Pop>
  <Meter t={t} />
  <Pop t={t} a={S[8]} b={S[8] + 2.4} top={450}><Chip>Trick 1 · Zufall</Chip></Pop>
  <Pop t={t} a={S[10]} b={S[10] + 2.0} top={450}><Chip>Trick 2 · Beinahe</Chip></Pop>
  <Pop t={t} a={W(11, "Obwohl")} b={S[12]} top={510}><div style={txt(96, "#ff5a3a")}>0 € gewonnen ❌</div></Pop>
  <Pop t={t} a={S[12]} b={S[12] + 2.0} top={450}><Chip>Trick 3 · Lichter</Chip></Pop>
  <Pop t={t} a={W(12, "fünfzig")} b={S[13]} top={510}><Box>1 € rein → 0,50 € raus</Box></Pop>
  <Pop t={t} a={W(13, "verloren")} b={S[14]} top={510}><div style={txt(120, "#ff5a3a")}>−50 Cent 📉</div></Pop>
  <Pop t={t} a={W(14, "immer")} b={S[15]} top={510}><Box bg="#241726" col="#ffe14a">🏦 Der Automat gewinnt</Box></Pop>
  <Pop t={t} a={W(15, "Geld")} b={S[16]} top={510}><div style={txt(110, "#ffffff")}>Geld weg 💸</div></Pop>
  <Pop t={t} a={S[16]} b={S[17]} top={450}><Box>Schon mal auf einen<br />Beinahe-Gewinn reingefallen? 💬</Box></Pop>
  <Pop t={t} a={S[17]} b={END} top={470}><Box bg="#e2453c" col="#fff">Folgen für mehr ➕</Box></Pop>
</>); };
export const Film: React.FC = () => <Shell build={build} frame={frame} bg="#2a0a2a"><Ov /></Shell>;
