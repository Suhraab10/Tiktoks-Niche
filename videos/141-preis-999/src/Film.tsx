// Video 141 „Warum 9,99 statt 10?“: Supermarkt → Gehirn liest von links (Linke-Ziffer-Effekt, Stufen 9 → 10) → krumm = Angebot,
// rund = edel → Kassen-Legende um 1900 → Kleider-Versuch 34/39/44 $ (39 gewinnt) → Tipp: aufrunden.
// Ego: Satz 2 (Produkt mit 9,99 in der Hand) und Satz 15 (im Kopf aufrunden).
import React from "react";
import * as THREE from "three";
import { Shell, makeTime, subCut, Num, droneHop, shock, react, V, T, box, cyl, sph, cone, group, sign, glowMat, canvasTex, rnd, path, off, shotU, sm, pop, Pop, Box, Stamp, txt, useT, KIRO, people, Frame, Act, FxA, Env, K3, Outfit, makePov, placePov } from "../../_cartoon/kit";
import WORDS from "../assets/voice/words.json";
const { S, W, segAt, END, TOTAL } = makeTime(WORDS);
const TC = W(4, "Neun"); // Schock-Frame 0: Höhepunkt des Videos
export { TOTAL };

const CASH: Outfit = { jacket: "#f4f1ea", pants: "#3a3a4a", boots: "#2a1a1a", build: "adult", hat: "flatcap", cap: "#5a4a3a", moustache: "#3a2416", bowtie: "#2a2a30" };
const BOSS: Outfit = { jacket: "#3a3a4a", pants: "#2a2a30", boots: "#1a1a1a", build: "stout", hat: "tophat", cap: "#1a1a1e", moustache: "#5a3a2a" };
const tagTex = (p: string, bg = "#ffe14a", fg = "#e2202e") => canvasTex(400, 220, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = "#241726"; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.fillStyle = fg; g.font = "130px 'Lilita One'"; g.textAlign = "center"; g.fillText(p, w / 2, 160); });
const digit = (d: string, col: string) => canvasTex(300, 400, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = col; g.strokeStyle = "#241726"; g.lineWidth = 22; g.font = "360px 'Lilita One'"; g.textAlign = "center"; g.strokeText(d, w / 2, 340); g.fillText(d, w / 2, 340); });
const pack = () => canvasTex(300, 380, (g, w, h) => { g.fillStyle = "#2a8ad8"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffffff"; g.font = "60px 'Lilita One'"; g.textAlign = "center"; g.fillText("CHIPS", 150, 80); g.font = "120px 'Emoji'"; g.fillText("🥔", 150, 220);
  g.fillStyle = "#ffe14a"; g.fillRect(40, 260, 220, 100); g.strokeStyle = "#241726"; g.lineWidth = 8; g.strokeRect(40, 260, 220, 100); g.fillStyle = "#e2202e"; g.font = "76px 'Lilita One'"; g.fillText("9,99", 150, 340); });

const SHOP = V(0, 0, 0), MIND = V(100, 0, 0), LUX = V(200, 0, 0), OLD = V(300, 0, 0), CAT = V(400, 0, 0);
const build = () => {
  const root = new THREE.Group(); const w: any = { root };
  // ---------- Supermarkt ----------
  const M = group(root, 0, 0, 0); box(M, 30, 0.1, 30, "#e8e4dc", 0, -0.05, 0).receiveShadow = true; box(M, 30, 5, 0.2, "#f4f1ea", 0, 2.5, -4);
  const prices = ["9,99", "4,99", "1,99", "2,49", "0,99", "19,99"]; const tags = prices.map((p) => tagTex(p));
  for (const z of [-2.6, 1.2]) for (let sx = -1; sx <= 1; sx += 2) { const sh = group(M, sx * 2.0, 0, z); box(sh, 0.1, 2.4, 3.6, "#9a9aa8", sx * 0.25, 1.2, 0);
    for (let r = 0; r < 4; r++) { box(sh, 0.7, 0.04, 3.6, "#a8a8b0", sx * -0.05, 0.4 + r * 0.55, 0); for (let i = 0; i < 6; i++) { const r2 = rnd(r * 9 + i + (z > 0 ? 50 : 0) + sx * 7); box(sh, 0.3, 0.38, 0.4, ["#e2453c", "#2a8ad8", "#f2c418", "#3ad85a", "#f08a2c", "#8a4ad8"][(i + r) % 6], sx * -0.12, 0.62 + r * 0.55, -1.5 + i * 0.6); const tg = box(sh, 0.02, 0.12, 0.22, T("#ffffff", { map: tags[Math.floor(r2() * 6)] }), sx * -0.36, 0.48 + r * 0.55, -1.5 + i * 0.6); tg.rotation.y = 0; } } }
  w.big999 = box(M, 0.02, 0.9, 1.6, T("#ffffff", { map: tagTex("9,99 €"), emissive: "#ffffff", emissiveMap: tagTex("9,99 €"), emissiveIntensity: 0.35 }), -1.63, 2.6, -2.6);
  box(M, 0.6, 0.03, 6, T("#f4f4f8", { emissive: "#ffffff", emissiveIntensity: 0.8 }), 0, 4.0, -0.6);
  const cart = group(M, 0.4, 0, 2.6); box(cart, 0.8, 0.5, 0.6, "#8a8a92", 0, 0.75, 0); for (const x of [-0.3, 0.3]) for (const z of [-0.25, 0.25]) sph(cart, 0.07, "#2a2a2a", x, 0.07, z);
  // ---------- im Kopf: Ziffern-Bühne ----------
  const K = group(root, MIND.x, 0, 0); box(K, 30, 30, 0.2, "#1a2a5a", 0, 2, -3); box(K, 30, 0.1, 30, "#1a2a5a", 0, -0.05, 0);
  const pl = (tex: THREE.Texture, x: number, y: number, sc = 1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2 * sc, 1.6 * sc), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false })); m.position.set(MIND.x + x, y, 0); root.add(m); return m; };
  w.dA = ["9", ",", "9", "9"].map((d, i) => pl(digit(d, i === 0 ? "#ffe14a" : "#ffffff"), -1.8 + i * 1.05 - (d === "," ? 0.25 : 0), 3.0, d === "," ? 0.7 : 1)); w.dB = ["1", "0", ",", "0", "0"].map((d, i) => pl(digit(d, i === 0 ? "#ff6a3a" : "#ffffff"), -2.2 + i * 1.0, 1.2, d === "," ? 0.7 : 0.9));
  w.spot = new THREE.Mesh(new THREE.CircleGeometry(0.85, 32), glowMat("#ffe14a", 0.35)); root.add(w.spot);
  // Stufen 9 → 10
  w.steps = group(root, MIND.x, 0, 0); for (let i = 0; i < 2; i++) { const st = box(w.steps, 2.2, 0.8 + i * 1.6, 1.6, i ? "#ff6a3a" : "#ffe14a", -1.2 + i * 2.4, (0.8 + i * 1.6) / 2, 1.6); void st; }
  w.stepLab = [sign(w.steps, "9", 0.8, 0.7, "#241726", "#ffe14a", -1.2, 1.3, 2.42), sign(w.steps, "10", 0.9, 0.7, "#241726", "#ff6a3a", 1.2, 2.9, 2.42)];
  // ---------- Luxus-Laden ----------
  const Lx = group(root, LUX.x, 0, 0); box(Lx, 20, 0.1, 20, T("#1a1a1e", { metalness: 0.4 }), 0, -0.05, 0).receiveShadow = true; box(Lx, 20, 5, 0.2, "#2a2a30", 0, 2.5, -3);
  for (let i = 0; i < 3; i++) { const pd = group(Lx, -2 + i * 2, 0, -1.2); cyl(pd, 0.45, 0.5, 1.0, "#f4f1ea", 0, 0.5, 0, 24); const wt = group(pd, 0, 1.2, 0); const f = cyl(wt, 0.22, 0.22, 0.06, T("#f2c418", { emissive: "#c89a00", emissiveIntensity: 0.6 }), 0, 0, 0, 24); f.rotation.x = Math.PI / 2; const fc = cyl(wt, 0.18, 0.18, 0.065, "#ffffff", 0, 0, 0.005, 24); fc.rotation.x = Math.PI / 2; box(wt, 0.14, 0.5, 0.03, "#2a2a30", 0, 0, -0.04);
    sign(pd, ["1.000 €", "5.000 €", "2.500 €"][i], 1.0, 0.32, "#f4f1ea", "#241726", 0, 0.75, 0.52); const sl = new THREE.SpotLight("#fff4d0", 12, 6, 0.4, 0.5); sl.position.set(LUX.x - 2 + i * 2, 4, 0); sl.target.position.set(LUX.x - 2 + i * 2, 1, -1.2); root.add(sl, sl.target); }
  // ---------- Laden um 1900 ----------
  const O = group(root, OLD.x, 0, 0); box(O, 12, 0.1, 10, "#8a5a3a", 0, -0.05, 0).receiveShadow = true; box(O, 12, 5, 0.2, "#c8a86a", 0, 2.5, -3);
  const ct = group(O, 0, 0, -0.8); box(ct, 3.4, 1.0, 0.8, "#6a3a1a", 0, 0.5, 0); w.reg = group(ct, 0.6, 1.0, 0); box(w.reg, 0.7, 0.5, 0.5, T("#c8a030", { metalness: 0.5 }), 0, 0.25, 0); box(w.reg, 0.6, 0.18, 0.3, "#f4e8c8", 0, 0.62, 0); w.drawer = box(w.reg, 0.6, 0.12, 0.5, "#a8802a", 0, 0.06, 0.05);
  w.bell = sph(w.reg, 0.07, T("#f2c418", { emissive: "#c89a00", emissiveIntensity: 0.6 }), 0.3, 0.55, 0.2);
  for (let i = 0; i < 12; i++) box(O, 0.4, 0.5, 0.3, ["#c8402a", "#2a6a3a", "#d8b878"][i % 3], -4 + (i % 6) * 0.6, 1.4 + Math.floor(i / 6) * 0.8, -2.7);
  // ---------- Kleider-Versuch ----------
  const C = group(root, CAT.x, 0, 0); box(C, 20, 0.1, 20, "#f4e8f0", 0, -0.05, 0).receiveShadow = true; box(C, 20, 5, 0.2, "#f8d8e8", 0, 2.5, -3);
  w.bars = []; for (let i = 0; i < 3; i++) { const x = -2.2 + i * 2.2, d = group(C, x, 0, -1.4); cyl(d, 0.04, 0.04, 1.2, "#8a8a92", 0, 0.6, 0, 8); sph(d, 0.18, "#f5d0b0", 0, 2.05, 0); const dr = cone(d, 0.55, 1.1, "#e2453c", 0, 1.3, 0, 24); void dr; cyl(d, 0.2, 0.32, 0.4, "#e2453c", 0, 1.85, 0, 16);
    sign(d, ["34 $", "39 $", "44 $"][i], 0.9, 0.4, i === 1 ? "#ffe14a" : "#ffffff", "#241726", 0, 0.45, 0.62); const bar = box(C, 0.6, 1, 0.3, i === 1 ? T("#3ad85a", { emissive: "#3ad85a", emissiveIntensity: 0.4 }) : "#8ab8e8", x + 0.9, 0.5, -0.6); w.bars.push(bar); }
  w.crown = cone(root, 0.25, 0.35, T("#f2c418", { emissive: "#f2c418", emissiveIntensity: 0.6 }), 0, -9, 0, 5);
  w.pov = makePov(root, "#a8d8f8", pack(), 0.12, 0.15); w.pov2 = makePov(root, "#a8d8f8", tagTex("9,99 → 10"), 0.2, 0.11);
  return w;
};

const STORE: Env = { bg: "#e8e0d0", sky: "#fff8ec", ground: "#a89a80", hemi: 1.25, sun: 1.5, sunC: "#ffffff" };
const HEAD: Env = { bg: "#1a2a5a", sky: "#c8d8ff", ground: "#1a2a5a", hemi: 1.5, sun: 1.6, sunC: "#ffffff" };
const NOIR: Env = { bg: "#2a2a32", sky: "#fff4d0", ground: "#2a2a30", hemi: 1.2, sun: 0.8, sunC: "#fff4d0" };
const SEPIA: Env = { bg: "#c8a86a", sky: "#ffe8c0", ground: "#8a5a3a", hemi: 1.5, sun: 1.8, sunC: "#ffd8a0" };
const PINK: Env = { bg: "#f8d8e8", sky: "#ffffff", ground: "#e8c8d8", hemi: 1.7, sun: 2.2, sunC: "#ffffff" };
type Shot = { pos: K3[]; look: K3[]; env: Env; fov?: number; pov?: number };
const sh = (pos: K3[], look: K3[], env: Env, fov?: number, pov = 0): Shot => ({ pos, look, env, fov, pov });
const DUP = V(0.2, 0, -0.6), CAP = V(OLD.x - 0.4, 0, -1.6), BOP = V(OLD.x - 2.2, 0, 0.2);
const SHOTS: Shot[] = [
  sh(off(SHOP, [0.8, 2.0, 5.8], [0.3, 1.6, 3.4]), off(SHOP, [-0.8, 2.2, -2.6], [0, 1.3, -0.6]), STORE),                 // 0 Hook: 9,99-Schild
  sh(off(SHOP, [1.9, 0.55, 2.2], [1.6, 0.6, 1.8]), off(SHOP, [0.2, 1.3, -0.6]), STORE),                                 // 1 Froschperspektive
  sh(off(SHOP, [0.2, 1.25, -0.4], [0.2, 1.25, -0.45]), off(SHOP, [-1.6, 1.3, -2.0], [-1.6, 1.1, -3.2]), STORE, 62, 1),  // 2 EGO: Packung 9,99
  sh(off(MIND, [-0.2, 2.1, 12.0], [0.2, 2.1, 10.6]), off(MIND, [0, 2.1, 0]), HEAD),                                           // 3 Ziffern, links → rechts
  sh(off(MIND, [-1.8, 3.0, 4.0], [-1.6, 3.0, 3.4]), off(MIND, [-1.6, 3.0, 0]), HEAD),                                    // 4 die Neun zuerst
  sh(off(MIND, [5.0, 2.6, 9.5], [4.0, 2.4, 8.4]), off(MIND, [0, 1.6, 1.4]), HEAD),                                       // 5 Stufe 9 → 10
  sh(off(MIND, [0, 4.6, 12.0], [0, 4.0, 10.8]), off(MIND, [0, 2.0, 0.6]), HEAD),                                           // 6 Linke-Ziffer-Effekt
  sh(off(SHOP, [-0.2, 2.6, 2.4], [0.8, 2.4, 1.8]), off(SHOP, [-1.4, 1.4, -1.4]), STORE),                                 // 7 krumm = Angebot
  sh(off(LUX, [3.0, 1.6, 3.6], [-2.4, 1.6, 3.4]), off(LUX, [1.6, 1.2, -1.2], [-1.6, 1.2, -1.2]), NOIR),                  // 8 Luxus-Uhren
  sh([[OLD.x - 5, 4, 7], [OLD.x - 1.6, 2, 3.4]], off(OLD, [0, 1.2, -1]), SEPIA),                                         // 9 Laden 1900
  sh(off(OLD, [1.8, 2.0, 2.8], [1.4, 1.9, 2.3]), off(OLD, [0.0, 1.2, -1.0]), SEPIA),                                    // 10 Kasse geht auf
  sh(off(CAT, [0, 2.6, 10.0], [0, 2.3, 8.8]), off(CAT, [0, 1.3, -1.2]), PINK),                                            // 11 drei Kleider
  sh(off(CAT, [-2.6, 1.6, 5.4], [2.6, 1.6, 5.4]), off(CAT, [-2.2, 1.2, -1.2], [2.2, 1.2, -1.2]), PINK),                  // 12 Preise, Fahrt
  sh(off(CAT, [0.4, 0.7, 8.6], [0.4, 0.8, 7.8]), off(CAT, [0.2, 1.5, -1.0]), PINK),                                       // 13 Froschperspektive: 39 gewinnt
  sh(off(CAT, [3.2, 2.8, 5.6], [2.6, 2.4, 5.0]), off(CAT, [0, 1.0, -1.0]), PINK),                                         // 14 trotzdem öfter
  sh(off(SHOP, [-0.4, 1.25, 0.6], [-0.4, 1.25, 0.5]), off(SHOP, [-1.7, 1.2, 0.6], [-1.7, 1.1, 1.8]), STORE, 62, 2),      // 15 EGO: aufrunden
  sh(off(SHOP, [1.4, 1.4, 2.4], [1.2, 1.35, 2.1]), off(SHOP, [0.2, 1.0, -0.6]), STORE),                                   // 16 Kommentar
  sh(off(SHOP, [1.2, 1.35, 2.1], [0.8, 2.0, 5.8]), off(SHOP, [0.2, 1.0, -0.6], [-0.8, 2.2, -2.6]), STORE),                // 17 Outro → Start
];

const frame = (t: number, w: any): Frame => {
  const k = segAt(t), u = shotU(t, S[k], S[k + 1]), s = SHOTS[k]; const acts: Act[] = [], fx: FxA[] = [];
  const cam = { pos: path(s.pos, u), look: path(s.look, u), fov: s.fov ?? 44 };
  if (!s.pov && ![0, 7, 10, 16].includes(k)) subCut(cam, t, S[k], S[k + 1], k); // 0, 7, 10: leeres Bild bzw. Figur zu nah
  const hopEnv = droneHop(cam, t, S, k, SHOTS);
  w.big999.scale.setScalar(k === 0 ? 1 + 0.06 * Math.sin(t * 6) : 1);
  if (s.env === STORE && !s.pov) {
    let e: any = "puzzled", o: any = { arm: "chest" };
    if (k === 0) { e = t > W(0, "nicht") ? "skeptic" : "puzzled"; o = { arm: "point", armK: 1 }; fx.push({ k: "q", p: DUP.clone().add(V(0.32, 1.65, 0)), s: 0.32 * pop(t, W(0, "nicht")) }); }
    if (k === 1) { e = "smug"; o = { arm: "hips" }; } if (k === 7) { e = "delighted"; o = { arm: "up", armK: 1 }; fx.push({ k: "hearts", p: DUP.clone().add(V(0.1, 1.6, 0)), s: 0.45 }); }
    if (k === 16) { e = "thinking"; fx.push({ k: "q", p: DUP.clone().add(V(0.32, 1.65, 0)), s: 0.3 * pop(t, S[16] + 0.3) }); } if (k === 17) { e = "delighted"; o = { wave: Math.sin(t * 9) * 0.5 + 0.5 }; }
    acts.push({ o: KIRO, p: DUP, expr: e, opts: o });
    if (k === 7 || k === 0) { acts.push({ o: people(3), p: V(-0.6, 0, 1.6), expr: k === 7 ? "delighted" : "content", opts: { arm: "chest" } }); acts.push({ o: people(6), p: V(1.6, 0, -1.4), expr: "smile", opts: { arm: "hips" } }); }
  }
  // Ziffern: Spot wandert von links nach rechts, die erste Ziffer pulsiert
  const scan = k === 3 ? sm(W(3, "links"), W(3, "rechts") + 0.3, t) : 0;
  w.dA.forEach((m: THREE.Mesh, i: number) => { m.visible = s.env === HEAD && k !== 5; m.scale.setScalar(i === 0 && (k === 4 || k === 6) ? 1.3 + 0.08 * Math.sin(t * 8) : i > 0 && k === 4 ? 0.75 : 1); });
  w.dB.forEach((m: THREE.Mesh, i: number) => { m.visible = s.env === HEAD && k !== 5 && (k !== 4); m.scale.setScalar(i === 0 && k === 6 ? 1.3 : 0.9); });
  w.spot.visible = k === 3; w.spot.position.set(MIND.x - 1.8 + scan * 3.2, 3.0, 0.05);
  w.steps.visible = k === 5; w.stepLab.forEach((x: THREE.Object3D) => (x.visible = k === 5));
  if (k === 5) { const up = sm(W(5, "Zehn") - 0.2, W(5, "Stufe") + 0.4, t); acts.push({ o: KIRO, p: V(MIND.x - 1.2 + up * 2.4, 0.8 + up * 1.6, 1.8), expr: up > 0.5 ? "alarmed" : "content", opts: { mode: up > 0 && up < 1 ? "stroll" : "stand", phase: t * 3, arm: "chest" } }); }
  if (k === 3 || k === 4) acts.push({ o: KIRO, p: V(MIND.x + 2.6, 0, 1.4), expr: k === 4 ? "smug" : "thinking", opts: { arm: k === 4 ? "point" : "chest", armK: 1 }, s: 0.9 });
  // Luxus
  if (k === 8) acts.push({ o: BOSS, p: V(LUX.x + 0.9, 0, 0.6), expr: "smug", opts: { arm: "hips" } });
  // Laden 1900: Kasse klingelt, Schublade fährt auf
  const ring = k === 10 ? sm(W(10, "Kasse") - 0.1, W(10, "Kasse") + 0.3, t) : 0; w.drawer.position.z = 0.05 + 0.35 * ring; w.bell.position.y = 0.55 + 0.04 * Math.sin(t * 40) * ring;
  if (k === 9 || k === 10) { acts.push({ o: CASH, p: CAP, expr: k === 9 ? "sly" : "sheepish", opts: k === 10 ? { arm: "up", armK: 1 } : { arm: "reach" } }); acts.push({ o: BOSS, p: BOP, expr: k === 10 && ring > 0.5 ? "smug" : "suspicious", opts: { arm: "fold" } }); acts.push({ o: people(2), p: V(OLD.x + 1.8, 0, 0.4), expr: "content", opts: { prop: "pouch", reach: 0.6 } });
    if (k === 10 && ring > 0.5) fx.push({ k: "notes", p: V(OLD.x + 0.9, 2.4, -0.6), s: 0.4 }); }
  // Kleider: Verkaufsbalken
  const grow = k === 13 ? sm(W(13, "verkaufte"), W(13, "teurere") + 0.4, t) : k === 14 ? 1 : 0; const H = [1.1, 2.3, 0.8];
  w.bars.forEach((b: THREE.Mesh, i: number) => { const h = Math.max(0.01, H[i] * grow); b.scale.y = h; b.position.y = h / 2; b.visible = k === 13 || k === 14; });
  w.crown.visible = grow > 0.9; if (w.crown.visible) { w.crown.position.set(CAT.x + 0.9, 2.3 * grow + 0.4, -0.6); w.crown.rotation.y = t * 2; }
  if (k >= 11 && k <= 14) { for (let i = 0; i < 3; i++) if (k <= 12 || i === 1) acts.push({ o: people(i + 4), p: V(CAT.x + (k >= 13 ? -0.9 : [-3.3, -1.1, 1.1][i]), 0, 1.4), expr: k >= 13 && i === 1 ? "delighted" : "thinking", opts: k >= 13 && i === 1 ? { prop: "pouch", reach: 0.8 } : { arm: "chest" }, s: 0.9 }); }
  if (k === 14) fx.push({ k: "stars", p: V(CAT.x, 2.6, -1.0), s: 0.5 });
  placePov(w.pov, cam.pos, cam.look, t, s.pov === 1, 0.45); placePov(w.pov2, cam.pos, cam.look, t, s.pov === 2, 0.5);
  react(acts, fx, ({ 13: "bang" } as Record<number, string>)[k]); // Kiro reagiert auf die Zahl
  return { cam, env: hopEnv ?? s.env, acts, fx };
};

const Hook: React.FC<{ t: number }> = ({ t }) => { if (t >= S[1]) return null; const p = 1 + 0.03 * Math.sin(t * 6); const out = Math.min(1, Math.max(0, (S[1] - t) / 0.25));
  return (<div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: out, transform: `scale(${p})` }}>
    <div style={{ ...txt(110, "#ffffff") }}>Warum <span style={{ color: "#ffe14a" }}>9,99 €</span><br />statt <span style={{ color: "#ff6a3a" }}>10 €</span>? 🧠</div></div>); };
const Ov: React.FC = () => { const t = useT(); return (<>
  <Hook t={t} />
  <Pop t={t} a={S[1]} b={S[2]} top={420}><Box>👀 Der Versuch: ganz am Ende</Box></Pop>
  <Pop t={t} a={W(2, "Cent")} b={S[3]} top={420}><div style={txt(120, "#ffe14a")}>nur 1 Cent?</div></Pop>
  <Pop t={t} a={W(3, "links")} b={S[4]} top={420}><Box>👉 von links nach rechts</Box></Pop>
  <Pop t={t} a={W(4, "Neun")} b={S[5]} top={420}><Box bg="#ffe14a">🧠 „fühlt sich an wie 9 €“</Box></Pop>
  <Pop t={t} a={W(5, "Stufe")} b={S[6]} top={420}><Box bg="#ff6a3a" col="#fff">🪜 ganz neue Stufe</Box></Pop>
  <Pop t={t} a={W(6, "Linke")} b={S[7]} top={420}><Box bg="#241726" col="#ffe14a">Linke-Ziffer-Effekt</Box></Pop>
  <Pop t={t} a={W(7, "billiger")} b={S[8]} top={420}><Box bg="#e2453c" col="#fff">🏷️ krumm = Angebot</Box></Pop>
  <Pop t={t} a={W(8, "edel")} b={S[9]} top={420}><Box bg="#f2c418">💎 rund = edel</Box></Pop>
  <Pop t={t} a={W(9, "Kassierer")} b={S[10]} top={420}><Box bg="#c8a86a">📜 Legende um 1900</Box></Pop>
  <Pop t={t} a={W(10, "Kasse")} b={S[11]} top={420}><div style={txt(120, "#ffe14a")}>KLING! 🔔</div></Pop>
  <Pop t={t} a={W(11, "Kleid")} b={S[12]} top={420}><Box>👗 3 Preise, gleiches Kleid</Box></Pop>
  <Pop t={t} a={W(13, "Welches")} b={W(13, "teurere")} top={420}><div style={txt(100)}>Welches gewinnt? 🤔</div></Pop>
  <Stamp t={t} a={W(13, "teurere")} b={S[14]} text="39 $" col="#3ad85a" />
  <Pop t={t} a={S[14]} b={S[15]} top={420}><Box bg="#3ad85a" col="#fff">📈 teurer – und öfter gekauft</Box></Pop>
  <Pop t={t} a={W(15, "Runde")} b={S[16]} top={420}><Box bg="#ffe14a">💡 9,99 → 10</Box></Pop>
  <Pop t={t} a={S[16]} b={S[17]} top={420}><Box>Welcher Preis hat<br />dich reingelegt? 💬</Box></Pop>
  <Pop t={t} a={S[17]} b={END} top={420}><Box bg="#e2453c" col="#fff">Folgen für mehr ➕</Box></Pop>
</>); };
export const Film: React.FC = () => <Shell build={build} frame={shock(frame, TC)} bg="#f4f1ea"><Ov /></Shell>;
void cyl; void glowMat;
