// Video 134 „Fortnite-Rang“ (Cartoon-Version): Rang-Stadt mit den Abzeichen des Creators, RezonAy, Schulturnier auf der Insel, Haus wächst, Rang-Reset.
import React from "react";
import * as THREE from "three";
import { Img, delayRender, continueRender } from "remotion";
import { Shell, makeTime, V, T, box, cyl, sph, cone, group, sign, glowMat, canvasTex, rnd, path, off, shotU, sm, pop, Pop, Box, txt, useT, DU, people, Frame, Act, FxA, Env, K3, Outfit, makePov, placePov } from "../../_cartoon/kit";
import WORDS from "../assets/voice/words.json";
import bronze from "../assets/ranks/bronze.png"; import silber from "../assets/ranks/silber.png"; import gold from "../assets/ranks/gold.png"; import platin from "../assets/ranks/platin.png";
import diamant from "../assets/ranks/diamant.png"; import elite from "../assets/ranks/elite.png"; import champion from "../assets/ranks/champion.png"; import unreal from "../assets/ranks/unreal.png";
const { S, W, segAt, END, TOTAL } = makeTime(WORDS);
export { TOTAL };

const RANKS = [bronze, silber, gold, platin, diamant, elite, champion, unreal];
const IMG: HTMLImageElement[] = [];
const REZON: Outfit = { jacket: "#1a1a1e", pants: "#2a2a30", boots: "#f4f1ea", build: "tall", hat: "hair", hair: "#3a2416", skin: "#f5d0b0", gloves: "#1a1a1e" };
const FOE: Outfit = { jacket: "#7a3ad8", pants: "#2a2a40", boots: "#f4f1ea", build: "kid", hat: "cap", cap: "#7a3ad8" };
const CITY = V(0, 0, 0), SCHOOL = V(60, 0, 0), ISL = V(120, 0, 0);
const LOT = [-14, -9, -4, 1, 6, 11, 16, 23]; // Bronze … Unreal entlang der Straße
const HUT = V(-14, 0, -1.2);

const build = () => {
  const root = new THREE.Group(); const w: any = { root };
  // Abzeichen-Texturen (Farbe + Grau) aus den vorgeladenen Bildern
  const mk = (im: HTMLImageElement, grey: boolean) => { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d")!; if (grey) g.filter = "grayscale(1) brightness(0.8)"; g.drawImage(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  w.badgeTex = IMG.map((im) => mk(im, false)); w.greyTex = IMG.map((im) => mk(im, true));
  const badge = (p: THREE.Object3D, r: number, x: number, y: number, z: number, s = 1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1 * s, 1.0 * s), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: w.badgeTex[r] })); m.position.set(x, y, z); m.userData.r = r; p.add(m); (w.badges ??= []).push(m); return m; };
  // ---------- Stadt ----------
  box(root, 80, 0.2, 40, "#7ab85a", 6, -0.1, -8); box(root, 80, 0.04, 3, "#4a4a52", 6, 0.01, 2.2);
  for (let i = 0; i < 26; i++) box(root, 1.2, 0.02, 0.15, "#f4f1ea", -30 + i * 3, 0.04, 2.2);
  box(root, 80, 0.06, 1.2, "#c8c0b0", 6, 0.03, 0.2);
  const wb = canvasTex(256, 256, (g) => { for (let x = 0; x < 256; x += 16) { g.fillStyle = x % 32 ? "#9aa0a8" : "#7a8088"; g.fillRect(x, 0, 16, 256); } g.fillStyle = "rgba(160,90,40,0.5)"; g.fillRect(30, 180, 60, 40); g.fillRect(170, 40, 40, 30); });
  const corr = T("#ffffff", { map: wb });
  // Bronze: Wellblech-Hütten + Eimer-Dusche
  for (const [x, z] of [[-16.2, -2.2], [-11.8, -2.6]] as const) { const g = group(root, x, 0, z); box(g, 1.8, 1.5, 1.6, corr, 0, 0.75, 0); const rf = box(g, 2.0, 0.08, 1.8, "#8a8a90", 0, 1.6, 0); rf.rotation.z = 0.12; box(g, 0.6, 1.1, 0.05, "#5a3a2a", 0.3, 0.55, 0.81); }
  const shw = group(root, -12.4, 0, -0.6); cyl(shw, 0.04, 0.04, 2.2, "#6a6a70", 0, 1.1, 0, 6); box(shw, 0.5, 0.04, 0.04, "#6a6a70", 0.25, 2.2, 0); cyl(shw, 0.16, 0.12, 0.26, "#3a7ad8", 0.5, 2.0, 0, 12);
  // eigenes Haus (Stufen): 0 Hütte, 1 Hütte+Dach, 2 Reihenhaus, 3 Villa, 4 Penthouse
  w.my = [0, 1, 2, 3, 4].map(() => group(root, HUT.x, 0, HUT.z - 0.8));
  box(w.my[0], 2.0, 1.6, 1.8, corr, 0, 0.8, 0); box(w.my[0], 0.6, 1.1, 0.05, "#5a3a2a", -0.3, 0.55, 0.91); box(w.my[0], 0.5, 0.4, 0.05, "#bfe8ff", 0.5, 1.0, 0.91);
  box(w.my[1], 2.0, 1.6, 1.8, corr, 0, 0.8, 0); box(w.my[1], 0.6, 1.1, 0.05, "#5a3a2a", -0.3, 0.55, 0.91); const r1 = cone(w.my[1], 1.7, 0.9, "#c8102e", 0, 2.05, 0, 4); r1.rotation.y = Math.PI / 4;
  box(w.my[2], 3.0, 2.6, 2.2, "#f2c84a", 0, 1.3, 0); const r2 = cone(w.my[2], 2.4, 1.2, "#8a3a2a", 0, 3.2, 0, 4); r2.rotation.y = Math.PI / 4; box(w.my[2], 0.7, 1.3, 0.05, "#5a3a2a", -0.6, 0.65, 1.11); box(w.my[2], 0.7, 0.6, 0.05, "#bfe8ff", 0.7, 1.7, 1.11); box(w.my[2], 3.6, 0.5, 0.1, "#4a8a3a", 0, 0.25, 1.8);
  box(w.my[3], 4.4, 2.0, 2.8, "#ffffff", 0, 1.0, 0); box(w.my[3], 3.0, 1.6, 2.4, "#f4f4f4", 0.6, 2.8, -0.2); box(w.my[3], 3.6, 1.2, 0.05, T("#9ad8ff", { emissive: "#4a8ab8", emissiveIntensity: 0.3 }), 0, 1.0, 1.42); box(w.my[3], 3.0, 0.05, 1.6, T("#4ab8ff", { emissive: "#2a8ad8", emissiveIntensity: 0.4 }), 0, 0.04, 2.3);
  box(w.my[4], 3.0, 12, 3.0, "#2a2a3a", 0, 6, 0); for (let i = 0; i < 10; i++) box(w.my[4], 3.04, 0.5, 3.04, T("#ffe9a0", { emissive: "#ffb000", emissiveIntensity: 0.5 }), 0, 1.2 + i * 1.1, 0); box(w.my[4], 3.4, 0.3, 3.4, "#f2c418", 0, 12.15, 0);
  // Silber: kleines Zimmer
  { const g = group(root, LOT[1], 0, -2.2); box(g, 2.2, 1.9, 2.0, "#c8ccd4", 0, 0.95, 0); box(g, 0.6, 0.6, 0.05, "#bfe8ff", 0.4, 1.1, 1.01); box(g, 0.6, 1.2, 0.05, "#5a5a6a", -0.5, 0.6, 1.01); }
  // Gold: Wohnung mit Balkon
  { const g = group(root, LOT[2], 0, -2.6); box(g, 3.2, 5.2, 2.6, "#f2a83a", 0, 2.6, 0); for (let f = 0; f < 3; f++) { box(g, 0.7, 0.7, 0.05, "#bfe8ff", -0.8, 1.0 + f * 1.6, 1.31); box(g, 0.7, 0.7, 0.05, "#bfe8ff", 0.8, 1.0 + f * 1.6, 1.31); } box(g, 1.4, 0.1, 0.7, "#ffffff", 0.8, 3.9, 1.6); box(g, 1.4, 0.4, 0.05, "#ffffff", 0.8, 4.15, 1.95); }
  // Platin: Haus + E-Scooter
  { const g = group(root, LOT[3], 0, -2.4); box(g, 2.8, 2.4, 2.4, "#6ab8c8", 0, 1.2, 0); const r = cone(g, 2.2, 1.0, "#3a5a6a", 0, 2.9, 0, 4); r.rotation.y = Math.PI / 4;
    const sc = group(root, LOT[3] + 1.6, 0, 0.4); w.scooter = sc; box(sc, 0.9, 0.06, 0.18, "#2a2a30", 0, 0.14, 0); cyl(sc, 0.025, 0.025, 1.0, "#c8ccd4", 0.42, 0.62, 0, 6); box(sc, 0.06, 0.04, 0.4, "#2a2a30", 0.42, 1.12, 0); for (const x of [-0.4, 0.42]) { const wh = cyl(sc, 0.1, 0.1, 0.06, "#1a1a1a", x, 0.1, 0, 12); wh.rotation.x = Math.PI / 2; } }
  // Diamant: Reihenhaus mit Garten
  { const g = group(root, LOT[4], 0, -2.8); for (let i = 0; i < 2; i++) { box(g, 1.9, 2.6, 2.4, ["#e8f0ff", "#d8e8ff"][i], -1 + i * 2, 1.3, 0); const r = cone(g, 1.6, 0.9, "#3a5aa8", -1 + i * 2, 3.05, 0, 4); r.rotation.y = Math.PI / 4; }
    for (let i = 0; i < 8; i++) box(g, 0.08, 0.5, 0.08, "#ffffff", -2 + i * 0.57, 0.25, 1.8); box(g, 4.2, 0.06, 0.06, "#ffffff", 0, 0.45, 1.8); for (let i = 0; i < 4; i++) sph(g, 0.22, ["#e2453c", "#f2c84a", "#ff8ab0", "#c86ad8"][i], -1.5 + i, 0.2, 1.3); }
  // Elite + Champion: Villen mit Pool und Sportwagen
  for (const [x, c] of [[LOT[5], "#e8e0ff"], [LOT[6], "#fff4e0"]] as const) { const g = group(root, x, 0, -3.2); box(g, 4.0, 2.0, 2.8, c, 0, 1.0, 0); box(g, 2.6, 1.4, 2.2, "#ffffff", 0.5, 2.7, -0.2); box(g, 3.2, 1.1, 0.05, T("#9ad8ff", { emissive: "#4a8ab8", emissiveIntensity: 0.3 }), 0, 1.0, 1.42);
    box(g, 2.6, 0.05, 1.4, T("#4ab8ff", { emissive: "#2a8ad8", emissiveIntensity: 0.4 }), -0.4, 0.04, 2.2); const car = group(root, x + 1.4, 0, 0.9); box(car, 1.6, 0.32, 0.72, "#e2302e", 0, 0.28, 0); box(car, 0.8, 0.22, 0.6, "#241726", -0.1, 0.52, 0); for (const cx of [-0.55, 0.55]) for (const cz of [-0.36, 0.36]) { const wh = cyl(car, 0.15, 0.15, 0.1, "#1a1a1a", cx, 0.15, cz, 12); wh.rotation.x = Math.PI / 2; } }
  // Unreal: Penthouse-Turm, Jet, roter Teppich
  { const g = group(root, LOT[7], 0, -3.6); box(g, 4.0, 14, 4.0, "#3a2a5a", 0, 7, 0); for (let i = 0; i < 12; i++) box(g, 4.04, 0.4, 4.04, T("#e8c8ff", { emissive: "#a86aff", emissiveIntensity: 0.5 }), 0, 1.4 + i * 1.05, 0); box(g, 4.6, 0.4, 4.6, "#f2c418", 0, 14.2, 0); box(g, 1.2, 2.0, 0.05, "#f2c418", 0, 1.0, 2.01); }
  box(root, 1.4, 0.03, 5.4, "#c8102e", LOT[7], 0.03, 0.9);
  w.jet = group(root, LOT[7] + 6, 0, -3); box(w.jet, 4.4, 0.6, 0.6, "#f4f4f8", 0, 0.9, 0); box(w.jet, 1.0, 0.1, 4.0, "#f4f4f8", 0.2, 0.9, 0); box(w.jet, 0.6, 1.0, 0.1, "#7a3ad8", -2.0, 1.5, 0); const jn = cone(w.jet, 0.3, 0.6, "#f4f4f8", 2.5, 0.9, 0, 12); jn.rotation.z = -Math.PI / 2; for (const x of [-1, 1]) cyl(w.jet, 0.04, 0.04, 0.6, "#5a5a62", x, 0.3, 0, 6);
  // Schilder mit Abzeichen
  w.posts = LOT.map((x, i) => { const g = group(root, x + (i === 0 ? 1.6 : i === 7 ? 2.6 : 0), 0, 0.9); cyl(g, 0.05, 0.05, 2.4, "#5a5a62", 0, 1.2, 0, 6); badge(g, i, 0, 2.9, 0.05, 1.3); return g; });
  // ---------- Schule ----------
  const SC = group(root, SCHOOL.x, 0, 0); box(SC, 30, 0.2, 20, "#c8c0b0", 0, -0.1, 0); box(SC, 14, 6, 0.3, "#e8b86a", 0, 3, -2.5); sign(SC, "SCHULE", 3.4, 0.8, "#c8102e", "#ffffff", 0, 5.2, -2.3);
  for (let i = 0; i < 4; i++) box(SC, 1.2, 1.2, 0.05, "#bfe8ff", -5 + i * 3.2 + (i > 1 ? 1.6 : 0), 3.4, -2.33);
  const posterTex = canvasTex(600, 840, (g) => { g.fillStyle = "#7a3ad8"; g.fillRect(0, 0, 600, 840); g.fillStyle = "#ffe14a"; g.fillRect(20, 20, 560, 800); g.fillStyle = "#241726"; g.textAlign = "center"; g.font = "86px 'Lilita One'"; g.fillText("FORTNITE", 300, 150); g.fillText("SCHUL-", 300, 250); g.fillText("TURNIER", 300, 350); g.font = "54px 'Lilita One'"; g.fillStyle = "#7a3ad8"; g.fillText("Gewinner wird", 300, 700); g.fillText("1 Tag UNREAL", 300, 770); });
  box(SC, 1.6, 2.24, 0.05, T("#ffffff", { map: posterTex }), 0, 1.7, -2.32); badge(SC, 7, 0, 1.42, -2.28, 0.7);
  box(SC, 0.9, 2.0, 0.05, "#5a3a2a", 3.4, 1.0, -2.33);
  // ---------- Insel ----------
  const I = group(root, ISL.x, 0, 0); const isl = cyl(I, 14, 12, 1.0, "#5ab84a", 0, -0.5, 0, 48); isl.receiveShadow = true;
  cyl(root, 300, 300, 0.1, T("#3a9ad8", { emissive: "#1a5a9a", emissiveIntensity: 0.25 }), ISL.x, -0.9, 0, 48);
  for (let i = 0; i < 16; i++) { const r = rnd(i + 11); const a = Math.PI * (1.1 + r() * 0.8), d = 6 + r() * 6; const t = group(I, Math.cos(a) * d, 0, Math.sin(a) * d - 2); cyl(t, 0.12, 0.18, 1.0, "#6a4a2a", 0, 0.5, 0, 6); sph(t, 0.7, "#2a7a3a", 0, 1.4, 0); }
  w.storm = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 12, 48, 1, true), T("#a86aff", { transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, emissive: "#7a3ad8", emissiveIntensity: 0.6 })); w.storm.position.set(ISL.x, 5, 0); w.storm.castShadow = false; root.add(w.storm);
  const wood = T("#c88a4a"); w.walls = Array.from({ length: 10 }, () => { const b = box(I, 1.3, 1.3, 0.1, wood, 0, 0, 0); b.visible = false; return b; });
  w.ramps = Array.from({ length: 4 }, () => { const b = box(I, 1.3, 0.1, 1.8, wood, 0, 0, 0); b.visible = false; return b; });
  w.win = box(I, 0.5, 0.5, 0.12, "#bfe8ff", 0, 0, 0); w.win.visible = false;
  w.foeBadge = badge(root, 7, 0, 0, 0, 0.55); w.duBadge = badge(root, 0, 0, 0, 0, 0.55);
  w.conf = Array.from({ length: 50 }, (_, i) => box(root, 0.07, 0.01, 0.11, ["#ffe14a", "#a86aff", "#4ad8ff", "#ff4a8a"][i % 4], 0, -5, 0));
  w.pov = makePov(root); w.povPhone = makePov(root, "#f08a2c", canvasTex(360, 640, (g, cw, ch) => { g.fillStyle = "#1a1a1e"; g.fillRect(0, 0, cw, ch); g.fillStyle = "#2a2a3a"; g.fillRect(16, 40, cw - 32, ch - 80); g.fillStyle = "#e2453c"; g.fillRect(36, 220, cw - 72, 200); g.fillStyle = "#ffffff"; g.textAlign = "center"; g.font = "52px 'Lilita One'"; g.fillText("Neue Saison", cw / 2, 300); g.fillText("Rang-Reset", cw / 2, 370); g.font = "80px 'Emoji'"; g.fillText("📱", cw / 2, 160); }), 0.2, 0.36);
  return w;
};

const DAY: Env = { bg: "#8ad0ff", sky: "#eaf6ff", ground: "#7ab85a", hemi: 1.6, sun: 2.6, sunC: "#fff0d8", fog: 0.008 };
const DUSK: Env = { bg: "#3a3a6a", sky: "#c8b8ff", ground: "#5a6a4a", hemi: 1.3, sun: 1.4, sunC: "#ffc8a0", fog: 0.012 };
const GAME: Env = { bg: "#6ac8ff", sky: "#ffffff", ground: "#5ab84a", hemi: 1.7, sun: 2.8, fog: 0.006 };
type Shot = { pos: K3[]; look: K3[]; env: Env };
const sh = (pos: K3[], look: K3[], env = DAY): Shot => ({ pos, look, env });
const DUC = V(-14.4, 0, 0.6), DUI = ISL.clone().add(V(-0.6, 0, 1.2)), FOEP = ISL.clone().add(V(2.6, 0, -2.4));
const lot = (i: number, ...ks: K3[]) => off(V(LOT[i], 0, 0), ...ks);
const SHOTS: Shot[] = [
  sh([[4, 22, 26], [-8, 7, 12], [-13.4, 2.0, 5.0]], [[4, 0, -4], [-12, 1, -2], [-14.2, 1.0, 0]]),     // 0 Stadt von oben → DU
  sh(off(DUC, [1.6, 1.5, 3.2], [1.0, 1.4, 2.8]), off(DUC, [0, 1.0, 0])),                               // 1 du bist Bronze
  sh(off(DUC, [-1.8, 1.8, 3.6], [-1.2, 1.6, 3.2]), off(DUC, [0.6, 1.4, -1.2])),                        // 2 gleich: ganz nach oben
  sh(lot(0, [-2, 2.4, 6], [1.5, 2.2, 6]), lot(0, [-1.5, 1.2, -1.5], [1.5, 1.4, -1.5])),               // 3 Bronze
  sh(lot(1, [-1, 2.6, 8.5], [5, 3.6, 10]), lot(1, [0, 1.4, -2], [5, 2.4, -2.6])),                         // 4 Silber → Gold
  sh(lot(3, [-1, 2.4, 7], [6, 2.6, 7.5]), lot(3, [0, 1.4, -1.5], [5, 1.6, -2])),                       // 5 Platin → Diamant
  sh(lot(5, [-1, 3.2, 8], [6, 3.4, 8.5]), lot(5, [0, 1.6, -2], [5, 1.6, -2])),                         // 6 Elite + Champion
  sh(lot(7, [-4, 1.2, 7], [-2, 6, 10]), lot(7, [0, 3, -3], [1, 9, -3])),                               // 7 Unreal
  sh(lot(7, [0.6, 1.6, 6.6], [0.3, 1.5, 5.6]), lot(7, [0, 1.2, 1.2])),                                 // 8 RezonAy, alle verbeugen sich
  sh(off(SCHOOL, [1.8, 1.6, 4.4], [0.6, 1.6, 3.4]), off(SCHOOL, [0, 1.6, -2.3])),                      // 9 Plakat
  sh(off(DUI, [0, 1.15, 0.5], [0.1, 1.12, 0.4]), off(DUI, [4, 1.7, 1.8])),                       // 10 EGO: Wand bauen, Shotgun
  sh(off(DUI, [-3, 2.4, 5], [-1.8, 3.6, 4.6]), off(DUI, [0.2, 1.4, -0.6], [0.2, 2.2, -0.6])),                            // 11 Runde 2 Sturm
  sh(off(HUT, [-0.6, 2.4, 7.6], [-0.2, 2.2, 7.0]), off(HUT, [-0.6, 1.2, 0.4])),                            // 12 Hütte bekommt Dach
  sh(off(DUI, [2.6, 2.6, 5.6], [1.2, 2.4, 5.0]), off(DUI, [-0.2, 1.4, -0.4])),                            // 13 Halbfinale
  sh(off(HUT, [-1.6, 2.6, 7.4], [-0.6, 2.4, 6.8]), off(HUT, [0.8, 1.5, 0])),                          // 14 Reihenhaus
  sh(off(FOEP, [2.4, 1.8, 4.2], [1.6, 2.0, 3.6]), off(FOEP, [-0.4, 1.2, 0])),                          // 15 Finale: Gegner
  sh(off(DUI, [-1.6, 1.6, 3.6], [-1.0, 1.5, 3.0]), off(DUI, [0.6, 1.0, -1.2])),                        // 16 letzter Schuss
  sh(off(DUI, [0, 1.5, 4.4], [0.4, 1.8, 4.0]), off(DUI, [0, 1.1, 0])),                                 // 17 Champion Unreal
  sh(off(HUT, [4, 2.6, 9], [5, 6, 16]), off(HUT, [0.8, 1.6, 0], [0.8, 5, -0.8])),                           // 18 Villa → Penthouse
  sh(off(DUC, [0, 1.08, 0.15], [0, 1.08, 0.12]), off(DUC, [0, 0.75, -1.6])),                            // 19 EGO: Handy in der Hand
  sh([[-8, 5, 11], [-12, 2.6, 5.5]], [[-9, 2, -1], [-14, 1.2, 0]], DUSK),                                    // 20 alles grau
  sh(off(DUC, [1.4, 1.4, 3.4], [1.2, 1.35, 3.0]), off(DUC, [0, 1.0, 0])),                              // 21 Kommentar
  sh(off(DUC, [1.2, 1.35, 3.0], [4, 22, 26]), off(DUC, [0, 1.0, 0], [4, 0, -4])),                     // 22 Outro → Start
];
[10, 11, 13, 15, 16, 17].forEach((i) => (SHOTS[i].env = GAME)); SHOTS[21].env = DUSK; SHOTS[22].env = DUSK;

const frame = (t: number, w: any): Frame => {
  const k = segAt(t), u = shotU(t, S[k], S[k + 1]), s = SHOTS[k]; const acts: Act[] = [], fx: FxA[] = [];
  // Haus-Stufe
  const stage = t < W(12, "Dach") ? 0 : t < W(14, "Reihenhaus") ? 1 : t < W(18, "Villa") ? 2 : t < W(18, "Penthouse") ? 3 : t < S[20] ? 4 : 0;
  w.my.forEach((g: THREE.Object3D, i: number) => { g.visible = i === stage; const st = [W(12, "Dach"), W(14, "Reihenhaus"), W(18, "Villa"), W(18, "Penthouse")][i - 1]; g.scale.setScalar(i && i === stage ? 0.6 + 0.4 * pop(t, st) : 1); });
  // Abzeichen grau ab Satz 20
  const grey = t > W(20, "grau") - 0.3 && k >= 20; w.badges?.forEach((b: THREE.Mesh) => { const m = b.material as THREE.MeshBasicMaterial; const tx = (grey ? w.greyTex : w.badgeTex)[b.userData.r]; if (tx && m.map !== tx) { m.map = tx; m.needsUpdate = true; } });
  // Spiel: Wände, Rampen, Sturm
  const isl = s.env === GAME; w.storm.visible = isl; w.storm.scale.set(k === 11 ? 12 - 3.5 * sm(S[11], S[12], t) : k >= 13 ? 8.5 : 12, 1, k === 11 ? 12 - 3.5 * sm(S[11], S[12], t) : k >= 13 ? 8.5 : 12);
  const wallSpots: [number, number, number, number][] = [[0.2, 0.65, -0.4, 0], [1.5, 0.65, -0.4, 0], [0.2, 1.95, -0.4, 0], [-1.1, 0.65, -0.4, 0], [1.5, 1.95, -0.4, 0], [0.2, 3.25, -0.4, 0]];
  const tW = [W(10, "Wand"), W(11, "nach") - 0.2, W(11, "nach"), W(11, "nach") + 0.2, W(11, "oben"), W(11, "oben") + 0.3];
  w.walls.forEach((b: THREE.Mesh, i: number) => { const sp = wallSpots[i]; b.visible = isl && !!sp && t > tW[i]; if (!b.visible) return; b.position.set(sp[0] - 0.6, sp[1], sp[2] + 1.2); b.scale.setScalar(pop(t, tW[i])); });
  w.ramps.forEach((b: THREE.Mesh, i: number) => { b.visible = isl && k >= 13 && i < 2 && t > W(13, "Doppelte") + i * 0.3; if (!b.visible) return; b.position.set(-1.6 + i * 1.3, 1.0 + i * 0.0, 0.2); b.rotation.x = -0.6; b.scale.setScalar(pop(t, W(13, "Doppelte") + i * 0.3)); });
  w.win.visible = isl && t > W(10, "editierst"); w.win.position.set(-0.4, 0.75, 0.8);
  // Abzeichen über den Köpfen
  const rk = t < W(10, "Silber") ? 0 : t < W(11, "Gold") ? 1 : t < W(13, "Diamant") ? 2 : t < W(17, "Champion") ? 4 : t < W(17, "Unreal") ? 6 : t < S[20] ? 7 : 0;
  w.duBadge.userData.r = rk; const dm = w.duBadge.material as THREE.MeshBasicMaterial; const dt = (grey ? w.greyTex : w.badgeTex)[rk]; if (dt && dm.map !== dt) { dm.map = dt; dm.needsUpdate = true; }
  w.duBadge.visible = false; w.foeBadge.visible = false;
  // Konfetti beim Sieg
  const party = k === 17 || (k === 18 && t < W(18, "RezonAy"));
  w.conf.forEach((m: THREE.Mesh, i: number) => { m.visible = party; if (!party) return; const p = ((t - S[17]) * 0.4 + (i * 0.618) % 1) % 1; m.position.set(DUI.x + Math.sin(i * 3.7) * 2.5, 4 - p * 4, DUI.z + Math.cos(i * 2.1) * 1.5); m.rotation.set(t * 4 + i, t * 3 + i, 0); });
  const duAt = (p: THREE.Vector3, expr: any, opts: any = {}) => { acts.push({ o: DU, p, expr, opts }); w.duBadge.visible = true; w.duBadge.position.copy(p).add(V(0, 1.78, 0)); w.duBadge.quaternion.copy(w.cam?.quaternion ?? new THREE.Quaternion()); };
  if (k <= 2 || k === 19 || k >= 20) {
    let e: any = "content", o: any = {};
    if (k === 0) e = "content"; if (k === 1) { e = "sad"; o = { arm: "shrug", armK: 1 }; } if (k === 2) { e = "determined"; o = { arm: "fist", armK: 1 }; }
    if (k === 19) { e = t > W(19, "Rang") ? "shock" : "puzzled"; o = { prop: "phone", reach: 0.7 }; } if (k === 20) e = "cry"; if (k === 21) { e = "thinking"; fx.push({ k: "q", p: DUC.clone().add(V(0.35, 1.55, 0)), s: 0.32 * pop(t, S[21] + 0.3) }); }
    if (k === 22) { e = "delighted"; o = { wave: Math.sin(t * 9) * 0.5 + 0.5 }; }
    if (k !== 19) duAt(DUC, e, o);
  }
  if (k === 3) acts.push({ o: people(1), p: V(-12.4, 0, -0.3), expr: "tired", seed: 4 });
  if (k === 5) acts.push({ o: people(3), p: V(LOT[3] + 1.6, 0.16, 0.4), expr: "smug", opts: { arm: "reach", armK: 0.6 } });
  if (k === 6 || k === 7) acts.push({ o: people(5), p: V(LOT[6] - 0.4, 0, -0.6), expr: "smug_content", opts: { arm: "hips" } });
  if (k === 8) { const rz = V(LOT[7], 0, 2.6 - 1.6 * sm(S[8], S[9], t)); acts.push({ o: REZON, p: rz, expr: "cool", opts: { mode: "stroll", phase: t * 2, arm: "chest" } });
    for (let i = 0; i < 6; i++) { const side = i % 2 ? 1 : -1; acts.push({ o: people(i + 1), p: V(LOT[7] + side * 1.5, 0, 2.6 - Math.floor(i / 2) * 1.2), expr: t > W(8, "verbeugen") ? "awe" : "smile", opts: { lean: t > W(8, "verbeugen") ? 0.6 : 0 }, seed: i }); } }
  if (k === 9) acts.push({ o: DU, p: SCHOOL.clone().add(V(-1.0, 0, -0.6)), expr: t > W(9, "Unreal") ? "delighted" : "awe", opts: { arm: "point", armK: 1 } });
  if (isl) {
    const fin = k >= 15; let e: any = "determined", o: any = { arm: "fist", armK: 1 };
    if (k === 10) { const hit = t > W(10, "Shotgun"); acts.push({ o: people(5), p: DUI.clone().add(V(3.3, 0, 1.5)), expr: hit ? "dazed" : "determined", opts: { arm: "fist", armK: 1 } }); if (hit) fx.push({ k: "stars", p: DUI.clone().add(V(3.3, 1.6, 1.5)), s: 0.5 }); }
    if (k === 10 && t > W(10, "Shotgun")) { o = { arm: "point", armK: 1 }; fx.push({ k: "bang", p: DUI.clone().add(V(0.9, 1.1, 0.2)), s: 0.4 * pop(t, W(10, "Shotgun")) }); }
    if (k === 11) e = "nervous"; if (k === 15) e = "nervous_ring";
    if (k === 16) { e = "determined"; if (t > W(16, "Schuss")) { o = { arm: "point", armK: 1 }; fx.push({ k: "bang", p: DUI.clone().add(V(1.0, 1.1, 0)), s: 0.45 * pop(t, W(16, "Schuss")) }); } if (t > W(16, "Sieg")) { e = "joy"; o = { arm: "up", armK: 1 }; } }
    if (k === 17) { e = "laugh_xd"; o = { arm: "up", armK: 1 }; fx.push({ k: "stars", p: DUI.clone().add(V(0, 1.7, 0)), s: 0.5 }); }
    if (k !== 10) duAt(DUI, e, o);
    if (fin && k < 17) { acts.push({ o: FOE, p: FOEP, expr: k === 16 && t > W(16, "Schuss") ? "dazed" : "smug", opts: { arm: "fist", armK: 1 } }); w.foeBadge.visible = true; w.foeBadge.position.copy(FOEP).add(V(0, 1.78, 0)); }
  }
  if (k === 12 || k === 14) duAt(HUT.clone().add(V(-1.5, 0, 1.4)), "delighted", { arm: "up", armK: 1 });
  if (k === 18) { duAt(HUT.clone().add(V(2.4, 0, 1.6)), "joy", { arm: "up", armK: 1 }); if (t > W(18, "RezonAy")) acts.push({ o: REZON, p: HUT.clone().add(V(3.8, 0, 1.8)), expr: "smile", opts: { wave: Math.sin(t * 12) * 0.5 + 0.5 } }); }
  const pos = path(s.pos, u), look = path(s.look, u); placePov(w.pov, pos, look, t, k === 10, t > W(10, "Shotgun") ? 0.9 : 0.5 + 0.3 * Math.max(0, Math.sin(t * 9))); placePov(w.povPhone, pos, look, t, k === 19, 0.3 + (t > W(19, "vibriert") && t < W(19, "Neue") ? 0.05 * Math.sin(t * 90) : 0));
  return { cam: { pos, look, fov: k === 10 || k === 19 ? 62 : 44 }, env: s.env, acts, fx };
};

// Abzeichen drehen sich zur Kamera: Billboard über eine eigene kleine Szene-Komponente wäre Overkill → Kamera-Quaternion im Frame merken
const frameWithCam = (t: number, w: any): Frame => { const f = frame(t, w); const c = new THREE.Object3D(); c.position.copy(f.cam.pos); c.lookAt(f.cam.look); w.cam = c; [w.duBadge, w.foeBadge].forEach((b: THREE.Mesh) => b.lookAt(f.cam.pos)); return f; };

const RankPop: React.FC<{ t: number; a: number; b: number; r: number; label: string }> = ({ t, a, b, r, label }) => (
  <Pop t={t} a={a} b={b} top={440}><div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}><Img src={RANKS[r]} style={{ width: 260 }} /><div style={txt(96, "#ffffff")}>{label}</div></div></Pop>);
const Ov: React.FC = () => { const t = useT(); return (<>
  <Pop t={t} a={-1} b={S[1]} top={330}><div style={txt(88, "#ffffff")}>In dieser Stadt bestimmt<br />dein <span style={{ color: "#a86aff" }}>Fortnite-Rang</span>,<br />wie du lebst 🏙️</div></Pop>
  <RankPop t={t} a={W(1, "Bronze")} b={S[2]} r={0} label="Bronze 😩" />
  <Pop t={t} a={S[2]} b={S[3]} top={490} rot={2}><div style={txt(84)}>Gleich: in <span style={{ color: "#ffe14a" }}>1 Nacht</span><br />ganz nach oben 🚀</div></Pop>
  <RankPop t={t} a={S[3]} b={S[4]} r={0} label="Wellblech-Hütte" />
  <RankPop t={t} a={S[4]} b={W(4, "Gold")} r={1} label="kleines Zimmer" />
  <RankPop t={t} a={W(4, "Gold")} b={S[5]} r={2} label="Wohnung + Balkon" />
  <RankPop t={t} a={S[5]} b={W(5, "Diamant")} r={3} label="E-Scooter 🛴" />
  <RankPop t={t} a={W(5, "Diamant")} b={S[6]} r={4} label="Reihenhaus 🏡" />
  <Pop t={t} a={S[6]} b={S[7]} top={440}><div style={{ display: "flex", justifyContent: "center", gap: 20 }}><Img src={RANKS[5]} style={{ width: 220 }} /><Img src={RANKS[6]} style={{ width: 220 }} /></div><div style={txt(84, "#ffffff")}>Villa + Pool 🏊</div></Pop>
  <RankPop t={t} a={W(7, "Unreal")} b={S[8]} r={7} label="Penthouse + Jet ✈️" />
  <Pop t={t} a={W(8, "RezonAy")} b={S[9]} top={470}><Box bg="#241726" col="#ffe14a">👑 RezonAy</Box></Pop>
  <Pop t={t} a={W(9, "Fortnite")} b={S[10]} top={460}><Box bg="#7a3ad8" col="#fff">🏆 Schulturnier</Box></Pop>
  <Pop t={t} a={S[10]} b={W(10, "Silber")} top={450}><Box>Runde 1</Box></Pop>
  <RankPop t={t} a={W(10, "Silber")} b={S[11]} r={1} label="Silber!" />
  <Pop t={t} a={S[11]} b={W(11, "Gold")} top={450}><Box bg="#a86aff" col="#fff">Runde 2 · Sturm 🌀</Box></Pop>
  <RankPop t={t} a={W(11, "Gold")} b={S[12] + 1} r={2} label="Gold!" />
  <Pop t={t} a={S[13]} b={W(13, "Diamant")} top={450}><Box>Halbfinale</Box></Pop>
  <RankPop t={t} a={W(13, "Diamant")} b={S[14] + 1} r={4} label="Diamant!" />
  <Pop t={t} a={S[15]} b={S[16]} top={450}><Box bg="#7a3ad8" col="#fff">FINALE 😳</Box></Pop>
  <Pop t={t} a={W(16, "Sieg")} b={S[17]} top={470}><div style={txt(150, "#ffe14a")}>SIEG! 🏆</div></Pop>
  <RankPop t={t} a={S[17]} b={W(17, "Unreal")} r={6} label="Champion!" />
  <RankPop t={t} a={W(17, "Unreal")} b={S[18] + 1.5} r={7} label="UNREAL!" />
  <Pop t={t} a={W(19, "Neue")} b={S[20]} top={470}><Box bg="#e2453c" col="#fff">📱 Neue Saison: Rang-Reset</Box></Pop>
  <Pop t={t} a={S[21]} b={S[22]} top={450}><Box>Welchen Rang hast du?<br />Wo würdest du wohnen? 💬</Box></Pop>
  <Pop t={t} a={S[22]} b={END} top={470}><Box bg="#e2453c" col="#fff">Folgen für mehr ➕</Box></Pop>
</>); };
// Bilder + Schrift laden, bevor die Szene gebaut wird (Canvas-Texturen brauchen beides)
export const Film: React.FC = () => {
  const [ready, setReady] = React.useState(false); const [h] = React.useState(() => delayRender("ranks"));
  React.useEffect(() => { Promise.all(RANKS.map((src, i) => new Promise<void>((r) => { const im = new Image(); im.onload = () => { IMG[i] = im; r(); }; im.src = src; }))).then(() => { setReady(true); continueRender(h); }); }, []);
  return ready ? <Shell build={build} frame={frameWithCam} bg="#8ad0ff"><Ov /></Shell> : null;
};
void sph; void glowMat;
