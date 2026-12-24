// Video 136 „Weihnachtsmann-Mythos“: Hat Coca-Cola den Weihnachtsmann erfunden? Zeitreise Myra → Holland/NY → 1823 Gedicht →
// 1863 Nast → 1902 rotes Titelblatt → 1923 Mineralwasser-Werbung → 1931 Sundblom → FALSCH (aber weltberühmt).
// Ego-Perspektiven (eigene Hände im Bild): Satz 6 (Gedichtbuch) und Satz 8 (Zeitschrift).
import React from "react";
import * as THREE from "three";
import { Shell, makeTime, V, T, box, cyl, sph, cone, group, sign, glowMat, canvasTex, rnd, path, off, shotU, sm, pop, Pop, Box, Stamp, txt, useT, DU, people, Frame, Act, FxA, Env, K3, Outfit } from "../../_cartoon/kit";
import WORDS from "../assets/voice/words.json";
const { S, W, segAt, END, TOTAL } = makeTime(WORDS);
export { TOTAL };

const SANTA = (suit: string): Outfit => ({ jacket: suit, pants: suit, boots: "#1a1a1e", gloves: "#1a1a1e", belt: "#1a1a1e", build: "stout", hat: "hair", hair: "#f4f4f4", moustache: "#ffffff", beard: "#ffffff", fur: "#ffffff", skin: "#f5c8a8" });
const BISHOP: Outfit = { jacket: "#c8102e", pants: "#f4f1ea", boots: "#6a4a2a", build: "tall", hat: "crown", cap: "#f2c418", beard: "#e8e8e8", moustache: "#e8e8e8", sash: "#f2c418", skin: "#e8b890" };
const NAST: Outfit = { jacket: "#3a3a4a", pants: "#2a2a30", boots: "#1a1a1e", build: "adult", hat: "hair", hair: "#3a2416", moustache: "#3a2416", beard: "#3a2416", bowtie: "#c8102e" };
const PAINTER: Outfit = { jacket: "#f4f1ea", pants: "#5a6a8a", boots: "#3a2a1a", build: "tall", hat: "hair", hair: "#c8a050", skin: "#f5d0b0", scarf: "#2a7ab8" };

// ---------- gemalte Weihnachtsmann-Bilder (Canvas) ----------
const INK = "#241726";
const drawSanta = (g: CanvasRenderingContext2D, cx: number, cy: number, s: number, suit: string, bw = false) => {
  const st = (c: string) => (bw ? (c === "#ffffff" ? "#ffffff" : c === suit ? "#ffffff" : "#ffffff") : c);
  g.lineWidth = 6 * s; g.strokeStyle = INK; g.lineJoin = "round";
  const el = (x: number, y: number, rx: number, ry: number, c: string) => { g.fillStyle = st(c); g.beginPath(); g.ellipse(cx + x * s, cy + y * s, rx * s, ry * s, 0, 0, 7); g.fill(); g.stroke(); };
  el(0, 120, 110, 120, suit); g.fillStyle = bw ? INK : "#1a1a1e"; g.fillRect(cx - 110 * s, cy + 120 * s, 220 * s, 22 * s); // Bauch + Gürtel
  g.fillStyle = bw ? "#ffffff" : "#f2c418"; g.fillRect(cx - 18 * s, cy + 116 * s, 36 * s, 30 * s); g.strokeRect(cx - 18 * s, cy + 116 * s, 36 * s, 30 * s);
  el(0, -10, 62, 62, "#f5c8a8"); // Kopf
  g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(cx - 64 * s, cy - 6 * s); g.quadraticCurveTo(cx - 60 * s, cy + 110 * s, cx, cy + 120 * s); g.quadraticCurveTo(cx + 60 * s, cy + 110 * s, cx + 64 * s, cy - 6 * s); g.quadraticCurveTo(cx, cy + 30 * s, cx - 64 * s, cy - 6 * s); g.fill(); g.stroke(); // Bart
  g.fillStyle = st(suit); g.beginPath(); g.moveTo(cx - 64 * s, cy - 40 * s); g.quadraticCurveTo(cx - 20 * s, cy - 150 * s, cx + 90 * s, cy - 120 * s); g.lineTo(cx + 64 * s, cy - 40 * s); g.closePath(); g.fill(); g.stroke(); // Mütze
  el(90, -120, 18, 18, "#ffffff"); g.fillStyle = "#ffffff"; g.fillRect(cx - 70 * s, cy - 52 * s, 140 * s, 22 * s); g.strokeRect(cx - 70 * s, cy - 52 * s, 140 * s, 22 * s);
  g.fillStyle = INK; for (const x of [-22, 22]) { g.beginPath(); g.arc(cx + x * s, cy - 12 * s, 7 * s, 0, 7); g.fill(); }
  if (!bw) { g.fillStyle = "rgba(255,90,90,0.6)"; for (const x of [-38, 38]) { g.beginPath(); g.arc(cx + x * s, cy + 4 * s, 12 * s, 0, 7); g.fill(); } }
  g.lineWidth = 5 * s; g.beginPath(); g.arc(cx, cy + 30 * s, 22 * s, 0.2, Math.PI - 0.2); g.stroke(); // Lächeln im Bart
};
const picNast = (bw: boolean) => canvasTex(600, 800, (g, w, h) => { g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, w, h); drawSanta(g, 300, 360, 1.6, "#c8102e", bw); g.fillStyle = INK; g.font = "54px 'Lilita One'"; g.textAlign = "center"; g.fillText("1863", 300, 760); });
const picMag = () => canvasTex(600, 800, (g, w, h) => { g.fillStyle = "#f2e2a8"; g.fillRect(0, 0, w, h); g.fillStyle = "#2a5a3a"; g.fillRect(0, 0, w, 130); g.fillStyle = "#f4ecd8"; g.font = "92px 'Lilita One'"; g.textAlign = "center"; g.fillText("MAGAZIN", 300, 100);
  drawSanta(g, 300, 420, 1.5, "#d8202e"); g.fillStyle = INK; g.font = "60px 'Lilita One'"; g.fillText("Dezember 1902", 300, 760); });
const picAd = () => canvasTex(1200, 700, (g, w, h) => { g.fillStyle = "#e8f4ff"; g.fillRect(0, 0, w, h); g.fillStyle = "#2a7ad8"; g.fillRect(0, 0, w, 40); g.fillRect(0, h - 40, w, 40);
  drawSanta(g, 330, 330, 1.25, "#d8202e"); g.fillStyle = "#2a7ad8"; g.font = "120px 'Lilita One'"; g.textAlign = "center"; g.fillText("MINERAL-", 860, 260); g.fillText("WASSER", 860, 390); g.fillStyle = INK; g.font = "70px 'Lilita One'"; g.fillText("1923", 860, 520); });
const picPaint = () => canvasTex(800, 1000, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#7a2a1a"); gr.addColorStop(1, "#3a120a"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(255,200,120,0.25)"; g.beginPath(); g.arc(400, 420, 330, 0, 7); g.fill(); drawSanta(g, 400, 470, 2.1, "#e2202e"); });
const poemTex = () => canvasTex(800, 560, (g, w, h) => { g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, w, h); g.fillStyle = "#c8b898"; g.fillRect(396, 0, 8, h); g.fillStyle = INK; g.textAlign = "center"; g.font = "46px 'Lilita One'"; g.fillText("Ein Gedicht", 200, 90); g.fillText("1823", 200, 150);
  g.fillStyle = "#8a7a6a"; for (let i = 0; i < 7; i++) { g.fillRect(60, 210 + i * 42, 280 - (i % 3) * 40, 12); g.fillRect(460, 70 + i * 60, 280 - (i % 2) * 60, 12); } g.font = "90px 'Emoji'"; g.fillText("🦌", 600, 520); g.fillText("🛷", 200, 530); });

const LIV = V(0, 0, 0), MYRA = V(100, 0, 0), NL = V(200, 0, 0), ROOF = V(300, 0, 0), STU = V(400, 0, 0), ST = V(500, 0, 0), ATL = V(600, 0, 0), CITY = V(700, 0, 0);
const build = () => {
  const root = new THREE.Group(); const w: any = { root };
  // ---------- Wohnzimmer (Hook, Urteil) ----------
  const L = group(root, LIV.x, 0, 0);
  box(L, 12, 0.1, 10, "#b8814a", 0, -0.05, 0).receiveShadow = true; box(L, 12, 5, 0.2, "#2a4a7a", 0, 2.5, -3.2); box(L, 0.2, 5, 10, "#2a4a7a", -5, 2.5, 0);
  box(L, 12, 0.3, 0.22, "#f4f1ea", 0, 0.15, -3.08);
  box(L, 1.8, 1.4, 0.05, T("#0a1a3a", { emissive: "#0a1a3a", emissiveIntensity: 0.6 }), 0.6, 2.4, -3.08); box(L, 1.9, 0.08, 0.1, "#f4f1ea", 0.6, 1.7, -3.05); box(L, 0.08, 1.4, 0.08, "#f4f1ea", 0.6, 2.4, -3.04);
  for (let i = 0; i < 14; i++) { const r = rnd(i + 3); sph(L, 0.03, T("#ffffff", { emissive: "#ffffff", emissiveIntensity: 1 }), -0.2 + r() * 1.6, 1.8 + r() * 1.2, -3.04); }
  const fp = group(L, -2.4, 0, -2.85); box(fp, 1.8, 1.6, 0.6, "#a8483a", 0, 0.8, 0); box(fp, 2.1, 0.15, 0.75, "#f4f1ea", 0, 1.65, 0.05); box(fp, 1.0, 0.8, 0.1, "#1a0a0a", 0, 0.55, 0.26);
  w.fire = cone(fp, 0.3, 0.55, T("#ffa020", { emissive: "#ff7a00", emissiveIntensity: 1.6 }), 0, 0.4, 0.28, 8);
  const fl = new THREE.PointLight("#ffa050", 6, 7, 1.6); fl.position.set(-2.4, 0.8, -2.0); L.add(fl);
  for (const x of [-0.6, 0, 0.6]) { box(fp, 0.22, 0.32, 0.04, "#c8102e", x, 1.4, 0.36); box(fp, 0.22, 0.08, 0.05, "#ffffff", x, 1.55, 0.37); }
  const tr = group(L, 2.8, 0, -2.2); cyl(tr, 0.12, 0.15, 0.5, "#6a4a2a", 0, 0.25, 0, 8); for (let i = 0; i < 4; i++) cone(tr, 1.1 - i * 0.24, 0.9, "#2a8a4a", 0, 0.8 + i * 0.55, 0, 10);
  for (let i = 0; i < 22; i++) { const r = rnd(i + 40), a = r() * 7, y = 0.6 + r() * 2.0, rr = (1.1 - (y - 0.6) * 0.42) * 0.9; sph(tr, 0.07, T(["#e2453c", "#f2c418", "#4ab8ff", "#ff8ad8"][i % 4], { emissive: ["#e2453c", "#f2c418", "#4ab8ff", "#ff8ad8"][i % 4], emissiveIntensity: 0.6 }), Math.cos(a) * rr, y, Math.sin(a) * rr); }
  cone(tr, 0.16, 0.3, T("#ffe14a", { emissive: "#ffc800", emissiveIntensity: 1.2 }), 0, 3.0, 0, 5);
  for (let i = 0; i < 3; i++) { const r = rnd(i + 60); const b = box(tr, 0.4 + r() * 0.2, 0.3, 0.4, ["#c8102e", "#2a7ad8", "#f2c418"][i], -0.6 + i * 0.6, 0.15, 0.9); box(tr, 0.06, 0.31, 0.41, "#ffffff", b.position.x, 0.15, 0.9); }
  const tb = group(L, 0.9, 0, -0.9); cyl(tb, 0.45, 0.45, 0.06, "#8a5a3a", 0, 0.7, 0, 20); cyl(tb, 0.05, 0.05, 0.7, "#6a4a2a", 0, 0.35, 0, 8);
  w.bottle = group(tb, 0, 0.73, 0); cyl(w.bottle, 0.07, 0.08, 0.3, T("#5a1a10", { transparent: true, opacity: 0.9 }), 0, 0.15, 0, 16); cyl(w.bottle, 0.025, 0.06, 0.12, T("#5a1a10", { transparent: true, opacity: 0.9 }), 0, 0.36, 0, 16); cyl(w.bottle, 0.082, 0.082, 0.08, "#e2202e", 0, 0.14, 0, 16);
  // Weihnachtsmann-Mütze (3D) – folgt der Figur
  w.hat = group(root, 0, 0, 0); { const c = cone(w.hat, 0.3, 0.55, "#d8202e", 0.06, 0.3, 0, 16); c.rotation.z = -0.35; cyl(w.hat, 0.32, 0.32, 0.1, "#ffffff", 0, 0.02, 0, 20); sph(w.hat, 0.08, "#ffffff", 0.3, 0.5, 0); }
  // ---------- Myra (Türkei, um 300) ----------
  const M = group(root, MYRA.x, 0, 0); box(M, 60, 0.1, 40, "#d8b878", 0, -0.05, -6).receiveShadow = true;
  for (let i = 0; i < 12; i++) { const r = rnd(i + 80); const x = -12 + i * 2.3, z = -4 - r() * 6, hh = 1.6 + r() * 1.4; box(M, 2, hh, 2, "#f4ecd8", x, hh / 2, z); box(M, 0.5, 0.9, 0.05, "#2a5ab8", x, 0.45, z + 1.01); }
  w.home = group(M, 1.2, 0, -1.6); box(w.home, 3, 2.4, 2.2, "#f4ecd8", 0, 1.2, 0); box(w.home, 0.8, 0.6, 0.05, T("#ffd86a", { emissive: "#ffb030", emissiveIntensity: 1.1 }), -0.4, 1.4, 1.11); box(w.home, 0.6, 1.1, 0.05, "#2a5ab8", 0.8, 0.55, 1.11);
  const ml = new THREE.PointLight("#ffc070", 4, 5, 1.6); ml.position.set(MYRA.x + 0.8, 1.4, -0.2); root.add(ml);
  sph(M, 1.6, T("#fff4d0", { emissive: "#fff4d0", emissiveIntensity: 1 }), 14, 16, -30).castShadow = false;
  w.pouch = sph(root, 0.12, "#8a5a2a", 0, -5, 0);
  // ---------- Holland → Amerika ----------
  const N = group(root, NL.x, 0, 0); box(N, 60, 0.1, 30, "#6ab84a", 0, -0.05, -4).receiveShadow = true; box(N, 16, 0.06, 1.6, T("#3a8ad8", { emissive: "#1a4a8a", emissiveIntensity: 0.3 }), -6, 0.01, -2.5);
  const mill = group(N, -5, 0, -4.5); cyl(mill, 0.9, 1.3, 4, "#a8483a", 0, 2, 0, 8); cone(mill, 1.1, 1.2, "#3a2a2a", 0, 4.6, 0, 8); w.blades = group(mill, 0, 4.0, 1.1); for (let i = 0; i < 4; i++) { const b = box(w.blades, 0.35, 2.8, 0.05, "#f4ecd8", 0, 1.4, 0); const p = new THREE.Group(); p.rotation.z = (i * Math.PI) / 2; p.add(b); w.blades.add(p); }
  for (let i = 0; i < 4; i++) { const hh = 2.4 + (i % 2) * 0.5; box(N, 1.4, hh, 1.6, ["#c8603a", "#8a3a2a", "#d8a84a", "#6a3a2a"][i], -9 + i * 1.5, hh / 2, -5.5); cone(N, 0.9, 0.9, "#4a2a1a", -9 + i * 1.5, hh + 0.4, -5.5, 4).rotation.y = Math.PI / 4; }
  for (let i = 0; i < 9; i++) { const r = rnd(i + 120), hh = 6 + r() * 10; const b = box(N, 2.2, hh, 2.2, ["#8a9ab8", "#b8a888", "#6a7a9a", "#c8b8a8"][i % 4], 4 + i * 2.6, hh / 2, -6 - r() * 3); for (let f = 1; f < hh - 0.5; f += 1.1) box(N, 2.24, 0.25, 2.24, T("#ffe9a0", { emissive: "#ffb000", emissiveIntensity: 0.3 }), b.position.x, f, b.position.z); }
  const ps = group(N, 1.2, 0, 0.4); cyl(ps, 0.06, 0.06, 3.0, "#5a5a62", 0, 1.5, 0, 8);
  w.sinter = sign(ps, "SINTERKLAAS", 2.6, 0.6, "#f08a2c", "#ffffff", 0, 2.7, 0.05); w.santaSign = sign(ps, "SANTA CLAUS", 2.6, 0.6, "#c8102e", "#ffffff", 0, 2.0, 0.05);
  // ---------- Dächer bei Nacht (1823) ----------
  const R = group(root, ROOF.x, 0, 0); box(R, 80, 0.1, 40, "#eef4ff", 0, -0.05, -6).receiveShadow = true;
  for (let i = 0; i < 9; i++) { const r = rnd(i + 200), x = -16 + i * 4, z = -6 - r() * 4, hh = 3 + r() * 1.5; box(R, 3.2, hh, 3, ["#c8603a", "#6a7ab8", "#d8a84a", "#8a4a6a"][i % 4], x, hh / 2, z); const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 2.3, 1.4, 4, 1).rotateY(Math.PI / 4), T("#eef4ff")); rf.scale.set(1, 1, 0.95); rf.position.set(x, hh + 0.7, z); R.add(rf); box(R, 0.5, 1.2, 0.5, "#8a3a2a", x + 0.8, hh + 0.9, z - 0.3);
    for (let f = 0; f < 2; f++) box(R, 0.6, 0.6, 0.05, T("#ffd86a", { emissive: "#ffb030", emissiveIntensity: 0.9 }), x - 0.7 + f * 1.4, hh * 0.5, z + 1.51); }
  sph(R, 2, T("#fff4d0", { emissive: "#fff4d0", emissiveIntensity: 1 }), -10, 18, -40).castShadow = false;
  w.sleigh = group(root, 0, 0, 0); { const sl = group(w.sleigh, 0, 0, 0); box(sl, 1.4, 0.5, 0.8, "#c8102e", 0, 0.45, 0); box(sl, 0.4, 0.8, 0.8, "#c8102e", -0.6, 0.7, 0); box(sl, 1.8, 0.06, 0.06, "#f2c418", 0.1, 0.1, 0.35); box(sl, 1.8, 0.06, 0.06, "#f2c418", 0.1, 0.1, -0.35); box(sl, 0.9, 0.6, 0.6, "#6a3a1a", -0.1, 0.9, 0);
    for (let i = 0; i < 8; i++) { const d = group(w.sleigh, 1.6 + Math.floor(i / 2) * 1.0, 0.2, (i % 2 ? 0.35 : -0.35)); box(d, 0.7, 0.3, 0.25, "#8a5a2a", 0, 0.5, 0); box(d, 0.18, 0.35, 0.18, "#8a5a2a", 0.4, 0.75, 0); for (const lx of [-0.25, 0.25]) box(d, 0.07, 0.4, 0.07, "#6a4a2a", lx, 0.2, 0); cone(d, 0.05, 0.25, "#d8c8a8", 0.42, 1.02, 0.06, 5); cone(d, 0.05, 0.25, "#d8c8a8", 0.42, 1.02, -0.06, 5); }
    sph(w.sleigh, 0.06, T("#ff2020", { emissive: "#ff2020", emissiveIntensity: 1.5 }), 4.65, 0.95, -0.35); }
  // ---------- Zeichenstudio (1863) ----------
  const D = group(root, STU.x, 0, 0); box(D, 12, 0.1, 10, "#8a5a3a", 0, -0.05, 0).receiveShadow = true; box(D, 12, 5, 0.2, "#c8b88a", 0, 2.5, -3); box(D, 0.2, 5, 10, "#c8b88a", -4, 2.5, 0);
  box(D, 1.6, 1.2, 0.05, T("#bfe0ff", { emissive: "#8ab8e8", emissiveIntensity: 0.5 }), -1.6, 2.6, -2.88);
  const desk = group(D, 0.6, 0, -1.4); box(desk, 2.0, 0.08, 1.0, "#6a3a1a", 0, 0.85, 0); for (const [x, z] of [[-0.9, -0.4], [0.9, -0.4], [-0.9, 0.4], [0.9, 0.4]]) box(desk, 0.08, 0.85, 0.08, "#4a2a1a", x, 0.42, z);
  w.board = box(desk, 0.9, 1.2, 0.04, T("#ffffff", { map: picNast(true) }), 0, 1.45, -0.2); w.board.rotation.x = -0.35;
  const lamp = new THREE.PointLight("#ffe0a0", 3, 5, 1.6); lamp.position.set(STU.x + 0.6, 2.4, -0.8); root.add(lamp); cyl(desk, 0.15, 0.25, 0.2, "#2a5a3a", 0.8, 1.6, 0.2, 12);
  // ---------- Straße mit Plakat (1923) ----------
  const Sg = group(root, ST.x, 0, 0); box(Sg, 60, 0.1, 30, "#c8c0b0", 0, -0.05, -4).receiveShadow = true; box(Sg, 60, 0.04, 3, "#4a4a52", 0, 0.01, 1.8);
  for (let i = 0; i < 8; i++) { const r = rnd(i + 300), hh = 4 + r() * 4; box(Sg, 3.4, hh, 3, ["#c8a888", "#a8b8c8", "#d8c8a8", "#b88a6a"][i % 4], -12 + i * 3.5, hh / 2, -6); }
  const bb = group(Sg, 0, 0, -3.6); for (const x of [-1.8, 1.8]) box(bb, 0.15, 3, 0.15, "#4a4a52", x, 1.5, 0); box(bb, 4.4, 2.6, 0.12, T("#ffffff", { map: picAd() }), 0, 3.6, 0.05);
  w.car = group(root, 0, 0, 0); box(w.car, 1.8, 0.6, 0.9, "#1a1a1e", 0, 0.5, 0); box(w.car, 1.0, 0.5, 0.85, "#1a1a1e", -0.2, 1.0, 0); for (const cx of [-0.6, 0.6]) for (const cz of [-0.45, 0.45]) { const wh = cyl(w.car, 0.25, 0.25, 0.1, "#2a2a2a", cx, 0.25, cz, 12); wh.rotation.x = Math.PI / 2; }
  // ---------- Maleratelier (1931) ----------
  const A = group(root, ATL.x, 0, 0); box(A, 12, 0.1, 10, "#c8a87a", 0, -0.05, 0).receiveShadow = true; box(A, 12, 5, 0.2, "#f4ecd8", 0, 2.5, -3); box(A, 0.2, 5, 10, "#f4ecd8", 4.5, 2.5, 0);
  box(A, 2.4, 2, 0.05, T("#bfe8ff", { emissive: "#bfe8ff", emissiveIntensity: 0.6 }), -1.5, 2.6, -2.88);
  const ea = group(A, 0.9, 0, -0.6); for (const x of [-0.5, 0.5]) { const l = box(ea, 0.06, 2.4, 0.06, "#8a5a2a", x, 1.2, 0); l.rotation.z = x > 0 ? -0.12 : 0.12; } box(ea, 1.3, 0.06, 0.15, "#8a5a2a", 0, 0.9, 0.05);
  w.canvas = box(ea, 1.2, 1.5, 0.04, T("#ffffff", { map: picPaint() }), 0, 1.7, 0.08); w.canvasBlank = box(ea, 1.2, 1.5, 0.04, "#f4f1ea", 0, 1.7, 0.1);
  const chair = group(A, -1.6, 0, -1.4); box(chair, 0.8, 0.1, 0.8, "#6a3a1a", 0, 0.5, 0); box(chair, 0.8, 0.9, 0.1, "#6a3a1a", 0, 0.95, -0.35);
  w.bottle2 = group(A, -0.9, 0, -1.2); cyl(w.bottle2, 0.3, 0.3, 0.7, "#8a5a3a", 0, 0.35, 0, 12); { const b = group(w.bottle2, 0, 0.7, 0); cyl(b, 0.07, 0.08, 0.3, T("#5a1a10", { transparent: true, opacity: 0.9 }), 0, 0.15, 0, 16); cyl(b, 0.025, 0.06, 0.12, T("#5a1a10", { transparent: true, opacity: 0.9 }), 0, 0.36, 0, 16); cyl(b, 0.082, 0.082, 0.08, "#e2202e", 0, 0.14, 0, 16); }
  // ---------- Stadt voller Plakate ----------
  const C = group(root, CITY.x, 0, 0); box(C, 80, 0.1, 80, "#8ab85a", 0, -0.05, 0).receiveShadow = true; box(C, 80, 0.04, 4, "#4a4a52", 0, 0.01, 0); box(C, 4, 0.04, 80, "#4a4a52", 0, 0.012, 0);
  const pt = picPaint(); for (let i = 0; i < 16; i++) { const r = rnd(i + 500); const qx = (i % 4) - 1.5, qz = Math.floor(i / 4) - 1.5; const x = qx * 9 + (qx > 0 ? 2 : -2), z = qz * 9 + (qz > 0 ? 2 : -2); const hh = 3 + r() * 5;
    box(C, 5, hh, 5, ["#c8a888", "#a8b8c8", "#d8c8a8", "#b88a6a", "#e8d0b0"][i % 5], x, hh / 2, z); const pb = box(C, 3.2, 4, 0.1, T("#ffffff", { map: pt }), x, hh + 2.1, z + 2.6); pb.rotation.y = r() * 0.3 - 0.15; for (const lx of [-1.2, 1.2]) box(C, 0.1, 1.2, 0.1, "#4a4a52", x + lx, hh + 0.4, z + 2.6); }
  // ---------- Ego-Perspektive: eigene Hände + Gegenstand ----------
  w.pov = group(root, 0, 0, 0); { const sk = T("#f5c8a0", { emissive: "#f5c8a0", emissiveIntensity: 0.45, own: true }), sl = T("#f08a2c", { emissive: "#f08a2c", emissiveIntensity: 0.3, own: true });
    w.hands = [-1, 1].map((s) => { const h = group(w.pov, s * 0.15, -0.25, 0.6); const a = V(s * 0.09, -0.24, -0.26), len = a.length(); const arm = cyl(h, 0.026, 0.032, len, sl, a.x / 2, a.y / 2, a.z / 2, 12); arm.quaternion.setFromUnitVectors(V(0, 1, 0), a.clone().normalize());
      const palm = sph(h, 0.032, sk, 0, 0, 0); palm.scale.set(1, 1.15, 0.7); sph(h, 0.014, sk, -s * 0.03, 0.018, -0.006); for (let f = 0; f < 3; f++) sph(h, 0.011, sk, s * (0.004 - f * 0.012), 0.038, -0.01); return h; }); }
  w.povBook = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.25), new THREE.MeshBasicMaterial({ map: poemTex(), toneMapped: false })); w.povBook.position.set(0, -0.13, 0.6); w.povBook.rotation.set(-0.35, Math.PI, 0); w.pov.add(w.povBook);
  w.povMag = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.36), new THREE.MeshBasicMaterial({ map: picMag(), toneMapped: false })); w.povMag.position.set(0, -0.08, 0.6); w.povMag.rotation.set(-0.15, Math.PI, 0); w.pov.add(w.povMag);
  w.pov.traverse((o: THREE.Object3D) => { o.castShadow = false; o.renderOrder = 5; });
  // Gedanken-Bild über dem Kopf (Satz 13)
  w.thought = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.88), new THREE.MeshBasicMaterial({ map: picPaint(), toneMapped: false })); root.add(w.thought);
  w.snow = Array.from({ length: 60 }, () => sph(root, 0.035, T("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.6 }), 0, -9, 0));
  return w;
};

const NIGHT: Env = { bg: "#0e1a3a", sky: "#8aa8ff", ground: "#3a3a5a", hemi: 1.2, sun: 1.0, sunC: "#a8c0ff", fog: 0.02 };
const COZY: Env = { bg: "#0e1a3a", sky: "#ffd8b0", ground: "#6a4a3a", hemi: 1.5, sun: 1.6, sunC: "#ffe0b0" };
const DAY: Env = { bg: "#8ad0ff", sky: "#eaf6ff", ground: "#8ab85a", hemi: 1.6, sun: 2.6, sunC: "#fff0d8", fog: 0.008 };
const ROOM: Env = { bg: "#c8b88a", sky: "#fff4e0", ground: "#8a6a4a", hemi: 1.6, sun: 2.0, sunC: "#fff0d8" };
type Shot = { pos: K3[]; look: K3[]; env: Env; fov?: number; pov?: boolean };
const sh = (pos: K3[], look: K3[], env: Env, fov?: number, pov = false): Shot => ({ pos, look, env, fov, pov });
const SAP = V(-0.55, 0, -0.6), DUP = V(0.55, 0, 0.15), BIP = V(MYRA.x + 0.3, 0, 0.2), SIP = V(NL.x - 1.4, 0, 0.6), NAP = V(STU.x - 0.2, 0, -0.9), PAP = V(ATL.x + 1.5, 0, 0.1), SMP = V(ATL.x - 1.6, 0.42, -1.3);
const SHOTS: Shot[] = [
  sh(off(LIV, [0.6, 1.9, 6.6], [0, 1.6, 4.7]), off(LIV, [0.2, 2.1, -0.4], [0, 1.85, -0.4]), COZY),                                              // 0 Hook
  sh(off(LIV, [-1.4, 0.45, 2.4], [-1.1, 0.5, 2.0]), off(LIV, [-0.7, 1.4, -1.0]), COZY),                                        // 1 Froschperspektive Santa
  sh(off(LIV, [0.6, 3.4, 3.4], [0.2, 3.0, 3.0]), off(LIV, [-0.4, 0.9, -0.6]), COZY),                                         // 2 von oben: grün → rot
  sh([[MYRA.x - 14, 12, 14], [MYRA.x - 2, 4, 7]], [[MYRA.x, 0, -4], [MYRA.x + 0.6, 1.2, -0.6]], NIGHT),                       // 3 Drohne über Myra
  sh(off(MYRA, [-2.2, 1.6, 3.6], [-1.6, 1.5, 3.2]), off(MYRA, [0.6, 1.2, -0.8]), NIGHT),                                      // 4 Bischof am Fenster
  sh(off(NL, [-4, 2.2, 8.5], [6, 2.8, 9.5]), off(NL, [-3, 1.8, -2], [5, 3, -3]), DAY),                                            // 5 Mühle → Skyline
  sh(off(ROOF, [0, 1.6, 6], [0, 1.6, 5.8]), off(ROOF, [0, 1.6, 0], [0, 3.6, -3]), NIGHT, 62, true),                             // 6 EGO: Gedicht, Schlitten
  sh(off(STU, [0.4, 1.9, 2.6], [0.3, 1.8, 2.1]), off(STU, [0.25, 1.3, -1.3]), ROOM),                                            // 7 über die Schulter: Nast
  sh(off(STU, [-1.0, 1.4, 2.4], [-1.0, 1.4, 2.3]), off(STU, [-0.6, 1.2, -1.0]), ROOM, 62, true),                                // 8 EGO: Zeitschrift 1902
  sh(off(ST, [-1.4, 0.5, 7.6], [-0.5, 0.6, 6.6]), off(ST, [0, 3.0, -3.6]), DAY),                                               // 9 Froschperspektive Plakat
  sh(off(ATL, [0.2, 2.2, 6.6], [0.1, 2.0, 5.8]), off(ATL, [0, 1.1, -0.7]), ROOM, 50),                                            // 10 Atelier total
  sh(off(ATL, [2.8, 1.6, 2.6], [-0.2, 1.7, 3.4]), off(ATL, [0.9, 1.5, -0.6]), ROOM),                                            // 11 Orbit um die Staffelei
  sh(off(CITY, [-10, 16, 30], [6, 11, 22]), off(CITY, [-2, 3, 0], [3, 4, -6]), DAY),                                                // 12 Drohne von oben
  sh(off(LIV, [1.2, 1.4, 2.6], [1.0, 1.35, 2.2]), off(LIV, [0.7, 1.5, 0.3]), COZY),                                            // 13 Nah: Bild im Kopf
  sh(off(LIV, [3.2, 2.4, 5.4], [2.4, 2.0, 4.8]), off(LIV, [0, 1.0, -0.6]), COZY),                                              // 14 Urteil total
  sh(off(LIV, [-1.0, 0.5, 2.0], [-0.4, 0.6, 2.2]), off(LIV, [-0.7, 1.5, -1.0]), COZY),                                         // 15 Froschperspektive: weltberühmt
  sh(off(LIV, [1.4, 1.4, 2.8], [1.2, 1.35, 2.5]), off(LIV, [0.7, 1.0, 0.3]), COZY),                                            // 16 Kommentar
  sh(off(LIV, [0.6, 1.45, 3.4], [0.15, 1.7, 6.3]), off(LIV, [0.6, 1.1, 0.2], [0, 2.0, -0.4]), COZY),                            // 17 Outro → Start
];

const frame = (t: number, w: any): Frame => {
  const k = segAt(t), u = shotU(t, S[k], S[k + 1]), s = SHOTS[k]; const acts: Act[] = [], fx: FxA[] = [];
  const cam = { pos: path(s.pos, u), look: path(s.look, u), fov: s.fov ?? 44 };
  w.fire.scale.set(1, 0.85 + 0.2 * Math.sin(t * 13) + 0.1 * Math.sin(t * 7), 1); w.blades.rotation.z = t * 1.2;
  w.hat.visible = false;
  const santa = (p: THREE.Vector3, suit: string, expr: any, opts: any = {}, sc = 1) => { acts.push({ o: SANTA(suit), p, expr, opts, s: sc }); w.hat.visible = true; w.hat.position.copy(p).add(V(0, 1.72 * sc, 0)); w.hat.scale.setScalar(sc); w.hat.lookAt(cam.pos.x, w.hat.position.y, cam.pos.z); };
  // Wohnzimmer
  if (s.env === COZY) {
    const green = k === 2 && t < W(2, "rot") ? 1 : 0;
    let se: any = "smile", so: any = { arm: "hips" };
    if (k === 0) { se = t > W(0, "Weihnachtsmann") ? "laugh_xd" : "smug"; so = { arm: "up", armK: t > W(0, "Weihnachtsmann") ? 1 : 0.3 }; } if (k === 2) se = green ? "puzzled" : "delighted";
    if (k === 14) { se = t > W(14, "Nein") ? "smug" : "thinking"; } if (k === 15) { se = "joy"; so = { arm: "up", armK: 1 }; fx.push({ k: "stars", p: SAP.clone().add(V(0, 2.2, 0)), s: 0.6 }); }
    if (k === 17) { se = "delighted"; so = { wave: Math.sin(t * 9) * 0.5 + 0.5 }; }
    santa(SAP, green ? "#2a8a3a" : "#d8202e", se, so);
    let de: any = "shock", dop: any = { arm: "point", armK: 1 };
    if (k === 0) { de = t > W(0, "stimmt") ? "puzzled" : "shock"; } if (k === 1) { de = "skeptic"; dop = { arm: "chest" }; } if (k === 2) { de = green ? "awe" : "shock"; }
    if (k === 13) { de = "thinking"; dop = { arm: "chest" }; } if (k === 14) { de = t > W(14, "Nein") ? "delighted" : "puzzled"; dop = {}; } if (k === 15) { de = "awe"; dop = { arm: "up", armK: 1 }; }
    if (k === 16) { de = "thinking"; dop = { arm: "chest" }; fx.push({ k: "q", p: DUP.clone().add(V(0.35, 1.55, 0)), s: 0.32 * pop(t, S[16] + 0.3) }); } if (k === 17) { de = "delighted"; dop = { wave: Math.sin(t * 9 + 1) * 0.5 + 0.5 }; }
    acts.push({ o: DU, p: DUP, expr: de, opts: dop });
    if (k === 0) fx.push({ k: t < W(0, "stimmt") ? "bang" : "q", p: DUP.clone().add(V(0.12, 1.62, 0.15)), s: 0.55 * (t < W(0, "stimmt") ? 1 : pop(t, W(0, "stimmt"))) });
  }
  w.thought.visible = k === 13; if (k === 13) { w.thought.position.copy(DUP).add(V(0.15, 2.05, 0)); w.thought.scale.setScalar(Math.max(0.01, pop(t, S[13] + 0.3))); w.thought.lookAt(cam.pos); }
  // Myra
  w.pouch.visible = k === 4 && t > W(4, "Geschenke");
  if (k === 3 || k === 4) acts.push({ o: BISHOP, p: BIP, expr: k === 4 ? "smile" : "content", opts: k === 4 ? { prop: "pouch", reach: t > W(4, "durchs") ? 1 : 0.5 } : { arm: "chest" }, yaw: k === 4 ? -0.6 : undefined });
  if (w.pouch.visible) { const q = sm(W(4, "Geschenke"), W(4, "wirft") + 0.3, t); w.pouch.position.set(BIP.x + 0.3 + q * 0.6, 1.1 + Math.sin(q * Math.PI) * 0.6, 0.2 - q * 0.6); }
  // Holland → Amerika
  if (k === 5) { const us = t > W(5, "Amerika"); const p = us ? V(NL.x + 2.6, 0, 0.4) : SIP; if (us) santa(p, "#d8202e", "delighted", { wave: Math.sin(t * 9) * 0.5 + 0.5 }); else acts.push({ o: BISHOP, p, expr: "smile", opts: { arm: "chest" } });
    acts.push({ o: people(2), p: V(NL.x - 3.2, 0, 1.0), expr: "smile", seed: 2 }); acts.push({ o: people(4), p: V(NL.x + 4.2, 0, 1.0), expr: "awe", seed: 5 }); }
  // Schlitten (1823)
  const sleighOn = k === 6 && t > W(6, "Schlitten") - 0.4; w.sleigh.visible = sleighOn;
  if (sleighOn) { const q = sm(W(6, "Schlitten") - 0.4, S[7], t); w.sleigh.position.set(ROOF.x - 7 + q * 12, 3.6 + Math.sin(q * 3) * 0.5, -3); w.sleigh.rotation.z = 0.08; acts.push({ o: SANTA("#d8202e"), p: w.sleigh.position.clone().add(V(-0.1, 0.55, 0)), expr: "joy", opts: { arm: "up", armK: 1 }, s: 0.5, noBlob: true }); }
  // Studio
  if (k === 7) { acts.push({ o: NAST, p: NAP, expr: "content", opts: { prop: "spoon", reach: 0.8 }, yaw: Math.PI * 0.85 }); }
  const drawn = k === 7 ? sm(W(7, "zeichnet"), W(7, "Rauschebart") + 0.4, t) : 1; w.board.scale.set(1, Math.max(0.01, drawn), 1);
  // Straße 1923
  w.car.visible = false; if (k === 9) { w.car.position.set(ST.x - 6 + (t - S[9]) * 2.2, 0, 1.6); acts.push({ o: people(1), p: V(ST.x + 2.6, 0, 1.0), expr: "awe", opts: { arm: "point", armK: 1 }, seed: 1 }); acts.push({ o: people(3), p: V(ST.x - 2.8, 0, 0.2), expr: "smile", seed: 3 }); }
  // Atelier 1931
  const painted = k === 10 ? 0 : k === 11 ? sm(W(11, "malt"), W(11, "Wangen") + 0.3, t) : 1;
  w.canvasBlank.visible = painted < 0.999; w.canvasBlank.scale.set(1, Math.max(0.001, 1 - painted), 1); w.canvasBlank.position.y = 1.7 - 0.75 * painted;
  if (k === 10 || k === 11) { acts.push({ o: PAINTER, p: PAP, expr: k === 10 ? "smile" : "content", opts: { prop: "spoon", reach: k === 11 ? 1 : 0.4 } }); santa(SMP, "#d8202e", "smile", { arm: "hips" }); }
  // Ego-Perspektive
  w.pov.visible = !!s.pov; w.povBook.visible = k === 6; w.povMag.visible = k === 8;
  if (s.pov) { w.pov.position.copy(cam.pos); w.pov.lookAt(cam.look); const lower = k === 6 ? sm(W(6, "Schlitten") - 0.6, W(6, "Schlitten") + 0.2, t) : 0; w.povBook.position.y = -0.13 - lower * 0.3; w.hands.forEach((h: THREE.Object3D) => (h.position.y = -0.25 - lower * 0.12)); w.pov.translateY(Math.sin(t * 2.2) * 0.008); }
  // Schnee draußen (Satz 6)
  w.snow.forEach((m: THREE.Mesh, i: number) => { m.visible = k === 6; if (!m.visible) return; const r = rnd(i + 700); const y = 6 - ((t * 0.5 + r()) % 1) * 6; m.position.set(ROOF.x - 4 + r() * 8, y, -1 + r() * 6); });
  return { cam, env: s.env, acts, fx };
};

const Hook: React.FC<{ t: number }> = ({ t }) => { if (t >= S[1]) return null; const p = 1 + 0.03 * Math.sin(t * 6); const out = Math.min(1, Math.max(0, (S[1] - t) / 0.25));
  return (<div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: out, transform: `scale(${p})` }}>
    <Box bg="#ffe14a" size={64}>MYTHOS-CHECK 🔍</Box>
    <div style={{ ...txt(104, "#ffffff"), marginTop: 18 }}>Hat <span style={{ color: "#ff3a3a" }}>Coca-Cola</span><br />den Weihnachtsmann<br />erfunden? 🎅</div></div>); };
const Ov: React.FC = () => { const t = useT(); const yr = Math.round(1931 + 33 * Math.min(1, Math.max(0, (t - S[12]) / Math.max(0.1, S[13] - S[12] - 0.3)))); return (<>
  <Hook t={t} />
  <Pop t={t} a={S[1]} b={S[2]} top={470}><Box>⏳ Antwort ganz am Ende</Box></Pop>
  <Pop t={t} a={W(2, "grün")} b={S[3]} top={470}><div style={txt(110)}><span style={{ color: "#3ad85a" }}>grün</span> → <span style={{ color: "#ff3a3a" }}>rot</span>?</div></Pop>
  <Pop t={t} a={S[3] + 0.2} b={S[4]} top={470}><Box>📍 Türkei · vor 1700 Jahren</Box></Pop>
  <Pop t={t} a={W(4, "heimlich")} b={S[5]} top={470}><Box bg="#c8102e" col="#fff">🎁 heimlich</Box></Pop>
  <Pop t={t} a={W(5, "Sinterklaas")} b={W(5, "Amerika")} top={470}><Box bg="#f08a2c" col="#fff">🇳🇱 Sinterklaas</Box></Pop>
  <Pop t={t} a={W(5, "Santa")} b={S[6]} top={470}><Box bg="#c8102e" col="#fff">🇺🇸 Santa Claus</Box></Pop>
  <Pop t={t} a={S[6]} b={W(6, "Schlitten")} top={470}><Box>📜 1823</Box></Pop>
  <Pop t={t} a={W(6, "acht")} b={S[7]} top={470}><div style={txt(110)}>8 × 🦌</div></Pop>
  <Pop t={t} a={S[7]} b={S[8]} top={470}><Box>✏️ 1863 · Thomas Nast</Box></Pop>
  <Pop t={t} a={W(8, "roten")} b={S[9]} top={470}><Box bg="#c8102e" col="#fff">📰 1902 – schon rot!</Box></Pop>
  <Pop t={t} a={S[9] + 0.2} b={S[10]} top={470}><Box bg="#2a7ad8" col="#fff">💧 1923 – Werbung für Wasser</Box></Pop>
  <Pop t={t} a={W(10, "erst")} b={S[11]} top={470}><div style={txt(130, "#ffe14a")}>erst 1931! 🥤</div></Pop>
  <Pop t={t} a={W(11, "Haddon")} b={S[12]} top={470}><Box>🎨 Haddon Sundblom</Box></Pop>
  <Pop t={t} a={S[12] + 0.1} b={S[13]} top={470}><Box bg="#241726" col="#ffe14a">🗓️ 1931 → {yr}</Box></Pop>
  <Pop t={t} a={W(14, "Also")} b={W(14, "Nein")} top={470}><div style={txt(96)}>Erfunden? 🤔</div></Pop>
  <Stamp t={t} a={W(14, "Nein")} b={S[15]} text="FALSCH" col="#e2453c" />
  <Pop t={t} a={S[15]} b={S[16]} top={470}><div style={txt(100, "#ffe14a")}>…aber weltberühmt 🌍</div></Pop>
  <Pop t={t} a={S[16]} b={S[17]} top={470}><Box>Welchen Mythos<br />als Nächstes? 💬</Box></Pop>
  <Pop t={t} a={S[17]} b={END} top={470}><Box bg="#e2453c" col="#fff">Folgen für mehr ➕</Box></Pop>
</>); };
export const Film: React.FC = () => <Shell build={build} frame={frame} bg="#0e1a3a"><Ov /></Shell>;
void glowMat; void cone;
