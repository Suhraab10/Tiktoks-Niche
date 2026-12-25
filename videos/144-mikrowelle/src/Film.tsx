// Video 144 „Warum dreht sich das Essen in der Mikrowelle?“: Küche → Magnetron → Wellen (2,45 GHz) → Wasserteilchen zappeln
// → Wellen prallen ab → heiße/kalte Stellen (Schachbrett, ~6 cm) → stehender Teller: heiß/kalt → Teller dreht: gleichmäßig
// → Propeller-Variante → Schokoladen-Test. Ego: Satz 9 (Blick durch die Tür) und Satz 15 (Lineal an der Schokolade).
import React from "react";
import * as THREE from "three";
import { Shell, makeTime, subCut, Num, droneHop, shock, react, V, T, box, cyl, sph, cone, group, glowMat, canvasTex, rnd, path, off, shotU, sm, pop, Pop, Box, Stamp, txt, useT, KIRO, Frame, Act, FxA, Env, K3, makePov, placePov } from "../../_cartoon/kit";
import WORDS from "../assets/voice/words.json";
const { S, W, segAt, END, TOTAL } = makeTime(WORDS);
const TC = W(9, "glühend"); // Schock-Frame 0: Höhepunkt des Videos
export { TOTAL };

const pizzaTex = () => canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#e8b86a"; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.fillStyle = "#e2453c"; g.beginPath(); g.arc(256, 256, 215, 0, 7); g.fill();
  g.fillStyle = "#ffe08a"; for (let i = 0; i < 30; i++) { const a = i * 2.4, r = 30 + (i * 37) % 170; g.beginPath(); g.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 26, 0, 7); g.fill(); } g.fillStyle = "#a8202a"; for (let i = 0; i < 10; i++) { const a = i * 1.9, r = 60 + (i * 53) % 140; g.beginPath(); g.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 22, 0, 7); g.fill(); } });
const rulerTex = () => canvasTex(600, 120, (g, w, h) => { g.fillStyle = "#f2c418"; g.fillRect(0, 0, w, h); g.fillStyle = "#241726"; for (let i = 0; i <= 30; i++) g.fillRect(i * 20, 0, 3, i % 5 ? 30 : 55); g.font = "40px 'Lilita One'"; g.fillText("6 cm", 250, 105); });

const KIT = V(0, 0, 0), MOL = V(100, 0, 0);
const MW = V(0, 1.0, -1.6); // Mikrowelle (Mitte des Garraums)
const build = () => {
  const root = new THREE.Group(); const w: any = { root };
  // ---------- Küche ----------
  const K = group(root, 0, 0, 0); box(K, 12, 0.1, 10, "#d8c8a8", 0, -0.05, 0).receiveShadow = true; box(K, 12, 5, 0.2, "#8ad0c8", 0, 2.5, -3.2); box(K, 0.2, 5, 10, "#8ad0c8", -5, 2.5, 0);
  for (let i = 0; i < 10; i++) for (let j = 0; j < 4; j++) box(K, 0.55, 0.55, 0.02, (i + j) % 2 ? "#f4f4f8" : "#e0eef0", -4.6 + i * 0.6, 1.2 + j * 0.6, -3.08);
  box(K, 7, 0.9, 1.2, "#f4f1ea", 0, 0.45, -2.5); box(K, 7.1, 0.08, 1.3, "#5a4a3a", 0, 0.92, -2.5);
  // Mikrowelle (Garraum offen sichtbar: Glas-Tür transparent)
  const M = group(root, MW.x, MW.y, MW.z); const shell = T("#e8e8ee"), wall = T("#c8ccd4");
  box(M, 2.4, 0.1, 1.5, shell, 0, -0.6, 0); w.top = box(M, 2.4, 0.1, 1.5, shell, 0, 0.6, 0); box(M, 0.1, 1.3, 1.5, shell, -1.15, 0, 0); w.panel = box(M, 0.6, 1.3, 1.5, T("#e8e8ee", { transparent: true, opacity: 0.35, depthWrite: false }), 0.95, 0, 0); box(M, 2.4, 1.3, 0.1, wall, 0, 0, -0.72);
  box(M, 1.9, 0.08, 0.06, "#4a4a52", -0.25, 0.56, 0.76); box(M, 1.9, 0.08, 0.06, "#4a4a52", -0.25, -0.56, 0.76);
  w.disp = box(M, 0.4, 0.15, 0.02, T("#3aff6a", { emissive: "#3aff6a", emissiveIntensity: 1.2 }), 0.95, 0.35, 0.76); for (let i = 0; i < 3; i++) cyl(M, 0.07, 0.07, 0.04, "#8a8a92", 0.95, 0.05 - i * 0.2, 0.76, 12).rotation.x = Math.PI / 2;
  w.inLight = new THREE.PointLight("#ffe8a0", 0, 2.5, 1.6); w.inLight.position.set(MW.x - 0.3, MW.y + 0.4, MW.z); root.add(w.inLight);
  // Magnetron (hinten rechts im Gehäuse, rot leuchtend)
  w.mag = group(M, 0.95, 0.1, -0.2); box(w.mag, 0.4, 0.4, 0.5, "#8a8a92", 0, 0, 0); for (let i = 0; i < 5; i++) box(w.mag, 0.42, 0.03, 0.52, "#c8c8d0", 0, -0.16 + i * 0.08, 0); w.magGlow = sph(w.mag, 0.12, T("#ff4a2a", { emissive: "#ff4a2a", emissiveIntensity: 2, own: true }), -0.22, 0, 0);
  // Drehteller + Pizza
  w.plate = group(M, -0.25, -0.5, 0); cyl(w.plate, 0.6, 0.6, 0.04, T("#e8f4ff", { transparent: true, opacity: 0.6 }), 0, 0.02, 0, 40);
  w.pizzaTop = new THREE.Mesh(new THREE.CircleGeometry(0.5, 48), new THREE.MeshToonMaterial({ map: pizzaTex(), transparent: true })); w.pizzaTop.rotation.x = -Math.PI / 2; w.pizzaTop.position.y = 0.06; w.plate.add(w.pizzaTop);
  // Hitzeflecken auf der Pizza (fest im Raum, nicht am Teller)
  w.heat = []; for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.13, 24), glowMat(i % 2 ? "#3a8aff" : "#ff3a1a", 0.65)); m.rotation.x = -Math.PI / 2; m.position.set(-0.25 + ((i % 3) - 1) * 0.3, -0.42, ((Math.floor(i / 3)) - 1) * 0.3); M.add(m); w.heat.push(m); }
  // Wellen: Bänder im Garraum
  const wm = T("#ffb03a", { emissive: "#ff8a1a", emissiveIntensity: 1.6 });
  w.waves = Array.from({ length: 5 }, (_, i) => Array.from({ length: 28 }, (_, j) => sph(M, 0.028, wm, -1.05 + (j / 27) * 1.9, -0.3 + i * 0.16, -0.35 + (i % 3) * 0.3)));
  // Schachbrett aus heißen/kalten Punkten
  w.grid = []; for (let x = 0; x < 6; x++) for (let y = 0; y < 4; y++) for (let z = 0; z < 4; z++) { const hot = (x + y + z) % 2 === 0; const m = sph(M, 0.045, hot ? T("#ff3a1a", { emissive: "#ff3a1a", emissiveIntensity: 1.4 }) : T("#3a8aff", { emissive: "#3a8aff", emissiveIntensity: 1.0 }), -1.0 + x * 0.3, -0.4 + y * 0.27, -0.55 + z * 0.33); m.userData.hot = hot; w.grid.push(m); }
  // Propeller (Wellenrührer) oben
  w.stir = group(M, -0.25, 0.5, 0); for (let i = 0; i < 4; i++) { const b = box(w.stir, 0.55, 0.03, 0.16, "#3a3a48", 0.27, 0, 0); const p = new THREE.Group(); p.rotation.y = (i * Math.PI) / 2; p.add(b); w.stir.add(p); }
  // Schokolade mit geschmolzenen Punkten
  w.choc = group(M, -0.25, -0.5, 0); box(w.choc, 1.4, 0.06, 0.5, "#6a3a1a", 0, 0.06, 0); for (let i = 0; i < 7; i++) box(w.choc, 0.02, 0.07, 0.5, "#4a2a10", -0.6 + i * 0.2, 0.065, 0);
  w.melt = [-0.45, 0, 0.45].map((x) => { const m = sph(w.choc, 0.13, T("#3a1a08", { emissive: "#2a1000", emissiveIntensity: 0.2 }), x, 0.08, 0); m.scale.set(1, 0.25, 1); return m; });
  // ---------- Wassermoleküle ----------
  const Ml = group(root, MOL.x, 0, 0); box(Ml, 30, 30, 0.2, "#1a2a4a", 0, 2, -4); box(Ml, 30, 0.1, 30, "#1a2a4a", 0, -1, 0);
  w.mols = Array.from({ length: 9 }, (_, i) => { const g = group(Ml, -2.4 + (i % 3) * 2.4, 0.9 + Math.floor(i / 3) * 1.3, -0.5 - (i % 2) * 0.6); sph(g, 0.4, "#e2453c"); for (const s of [-1, 1]) sph(g, 0.24, "#f4f4f8", s * 0.36, -0.28, 0.1); return g; });
  w.sparks = Array.from({ length: 20 }, () => sph(root, 0.05, T("#ffe14a", { emissive: "#ffe14a", emissiveIntensity: 1.5 }), 0, -9, 0));
  const ml = new THREE.PointLight("#bfe0ff", 6, 12, 1.4); ml.position.set(MOL.x, 4, 3); root.add(ml);
  w.pov = makePov(root); w.pov2 = makePov(root, "#a8d8f8", rulerTex(), 0.3, 0.06);
  return w;
};

const ROOM: Env = { bg: "#8ad0c8", sky: "#fff8e8", ground: "#a8987a", hemi: 1.6, sun: 2.0, sunC: "#fff0d8" };
const DEEP: Env = { bg: "#1a2a4a", sky: "#cfe4ff", ground: "#1a2a4a", hemi: 1.4, sun: 1.6, sunC: "#ffffff" };
type Shot = { pos: K3[]; look: K3[]; env: Env; fov?: number; pov?: number };
const sh = (pos: K3[], look: K3[], env: Env = ROOM, fov?: number, pov = 0): Shot => ({ pos, look, env, fov, pov });
const DUP = V(1.6, 0, -0.4), C = MW;
const SHOTS: Shot[] = [
  sh(off(KIT, [0.6, 1.8, 4.6], [0.2, 1.4, 2.6]), off(C, [0, 0, 0], [0, -0.1, 0])),                                   // 0 Hook
  sh(off(KIT, [3.2, 0.75, 2.6], [2.8, 0.8, 2.2]), off(C, [0.4, 0, 0])),                                                // 1 Froschperspektive
  sh(off(C, [1.6, 0.8, 1.4], [1.3, 0.6, 1.0]), off(C, [0.95, 0.1, -0.2])),                                              // 2 Magnetron nah
  sh(off(C, [-0.2, 0.3, 2.2], [0.4, 0.2, 1.8]), off(C, [-0.2, 0, -0.2])),                                               // 3 Wellen
  sh(off(MOL, [0, 2.2, 10.5], [0.3, 2.1, 9.4]), off(MOL, [0, 2.0, -0.5]), DEEP),                                               // 4 Wasserteilchen
  sh(off(MOL, [3.6, 1.9, 7.4], [2.8, 1.8, 6.6]), off(MOL, [0, 1.6, -0.6]), DEEP),                                             // 5 reiben → Wärme
  sh(off(C, [-1.6, 0.3, 1.6], [-1.2, 0.2, 1.4]), off(C, [0, 0, -0.4])),                                                 // 6 prallen ab
  sh(off(C, [0.3, 0.35, 2.1], [0.1, 0.25, 1.8]), off(C, [-0.2, -0.05, -0.1])),                                                 // 7 Schachbrett
  sh(off(C, [-0.25, 1.7, 0.4], [-0.25, 1.6, 0.35]), off(C, [-0.25, -0.5, 0])),                                         // 8 von oben: 6 cm
  sh(off(C, [-0.25, 0.1, 1.5], [-0.25, 0.05, 1.3]), off(C, [-0.25, -0.45, 0], [-0.4, -0.4, 0]), ROOM, 62, 1),   // 9 EGO
  sh(off(C, [1.4, 0.4, 2.0], [-1.2, 0.4, 2.0]), off(C, [-0.25, -0.4, 0])),                                              // 10 Teller dreht (Kamerafahrt)
  sh(off(C, [-0.25, 1.7, 0.4], [-0.25, 1.6, 0.35]), off(C, [-0.25, -0.5, 0])),                                         // 11 gleichmäßig
  sh(off(C, [-0.25, -0.25, 1.9], [-0.25, -0.3, 1.6]), off(C, [-0.25, 0.45, -0.2])),                                          // 12 Propeller (Untersicht)
  sh(off(KIT, [-1.6, 1.6, 2.6], [-1.2, 1.5, 2.2]), off(C, [0, -0.2, 0])),                                                // 13 Schokoladen-Test
  sh(off(C, [-0.25, 0.5, 0.95], [-0.25, 0.45, 0.75]), off(C, [-0.25, -0.45, 0])),                                          // 14 geschmolzene Punkte
  sh(off(C, [-0.25, 0.25, 0.95], [-0.25, 0.2, 0.85]), off(C, [-0.45, -0.45, 0], [0.0, -0.45, 0]), ROOM, 62, 2),                      // 15 EGO: Lineal
  sh(off(KIT, [2.8, 1.5, 3.2], [2.5, 1.45, 2.9]), off(KIT, [1.6, 1.0, -0.4])),                                          // 16 Kommentar
  sh(off(KIT, [2.5, 1.45, 2.9], [1.2, 1.8, 5.2]), off(KIT, [1.6, 1.0, -0.4], [0.6, 1.0, -1.4])),                          // 17 Outro → Start
];

const frame = (t: number, w: any): Frame => {
  const k = segAt(t), u = shotU(t, S[k], S[k + 1]), s = SHOTS[k]; const acts: Act[] = [], fx: FxA[] = [];
  const cam = { pos: path(s.pos, u), look: path(s.look, u), fov: s.fov ?? 44 };
  if (!s.pov && ![1, 2, 14].includes(k)) subCut(cam, t, S[k], S[k + 1], k); // 2: Magnetron-Nahaufnahme unklar
  const hopEnv = k === 13 || k === 14 ? undefined : droneHop(cam, t, S, k, SHOTS); // kein Drohnenflug durch die Küchendecke
  const on = (k >= 2 && k <= 3) || (k >= 6 && k <= 12) || k === 0 || (k === 13 && t > W(13, "schalte")) || k === 14;
  w.inLight.intensity = on ? 3 : 0; (w.magGlow.material as THREE.MeshToonMaterial).emissiveIntensity = on ? 1.5 + Math.sin(t * 20) * 0.8 : 0.2;
  const spin = k === 9 ? 0 : k === 10 || k === 11 ? 1.2 : on && k !== 12 && k < 13 ? 0.9 : 0; w.plate.rotation.y += 0; w.plate.rotation.y = (w.plate.userData.a = (t * spin));
  const chocMode = k >= 13 && k <= 15; w.plate.visible = !chocMode && k !== 12; w.choc.visible = chocMode;
  w.melt.forEach((m: THREE.Mesh) => (m.visible = k >= 14 && k <= 15));
  // Wellen: schwingen, ab Satz 6 hin und her
  w.waves.forEach((row: THREE.Mesh[], i: number) => row.forEach((m, j) => { m.visible = k === 3 || k === 6 || k === 2; m.position.y = -0.3 + i * 0.16 + Math.sin((j / 27) * 18 - t * 9 * (k === 6 && i % 2 ? -1 : 1) + i) * 0.05; }));
  w.grid.forEach((m: THREE.Mesh) => { m.visible = k === 7 || k === 8; m.scale.setScalar(m.userData.hot ? 1 + 0.25 * Math.sin(t * 6) : 0.8); });
  const still = k === 9, even = k === 11 ? sm(S[11], S[12] - 0.3, t) : 0;
  w.heat.forEach((m: THREE.Mesh, i: number) => { m.visible = (k >= 8 && k <= 11) && !chocMode; (m.material as THREE.MeshBasicMaterial).color.set(even > 0.5 ? "#ff8a3a" : i % 2 ? "#3a8aff" : "#ff3a1a"); (m.material as THREE.MeshBasicMaterial).opacity = still ? 0.8 : 0.55; });
  w.stir.visible = k === 12; w.stir.rotation.y = t * 4;
  // Moleküle zappeln
  const jig = k === 4 ? 6 : k === 5 ? 14 : 2; w.mols.forEach((g: THREE.Group, i: number) => { g.rotation.z = Math.sin(t * jig + i) * (k === 5 ? 1.0 : 0.6); g.position.x = -2.4 + (i % 3) * 2.4 + (k === 5 ? Math.sin(t * 20 + i) * 0.08 : 0); });
  w.sparks.forEach((m: THREE.Mesh, i: number) => { m.visible = k === 5 && t > W(5, "reiben"); if (!m.visible) return; const r = rnd(i + 4), p = (t * 1.2 + r()) % 1; m.position.set(MOL.x + (r() - 0.5) * 6, 0.6 + p * 3.2, -0.6 + (r() - 0.5)); });
  w.top.visible = !(k === 8 || k === 11 || k === 14 || k === 15 || k === 7);
  // Display zeigt Zeit
  (w.disp.material as THREE.MeshToonMaterial).emissiveIntensity = on ? 1.2 : 0.2;
  // KIRO
  if (s.env === ROOM && !s.pov && k !== 8 && k !== 11 && k !== 14) {
    let e: any = "puzzled", o: any = { arm: "point", armK: 1 };
    if (k === 0) { e = "puzzled"; fx.push({ k: "q", p: DUP.clone().add(V(0.32, 1.65, 0)), s: 0.35 * pop(t, S[0] + 0.6) }); } if (k === 1) { e = "thinking"; o = { arm: "chest" }; }
    if (k === 10) { e = "aha"; } if (k === 13) { e = "plotting"; o = { arm: "reach" }; } if (k === 16) { e = "thinking"; o = { arm: "chest" }; fx.push({ k: "q", p: DUP.clone().add(V(0.32, 1.65, 0)), s: 0.3 * pop(t, S[16] + 0.3) }); }
    if (k === 17) { e = "delighted"; o = { wave: Math.sin(t * 9) * 0.5 + 0.5 }; }
    acts.push({ o: KIRO, p: DUP, expr: e, opts: o });
  }
  if (k === 4 || k === 5) { acts.push({ o: KIRO, p: V(MOL.x + 3.4, 0, 0.6), expr: k === 5 ? "awe" : "puzzled", opts: { arm: "point", armK: 1 }, s: 0.9 }); }
  if (k === 5) fx.push({ k: "stars", p: V(MOL.x, 3.6, 0), s: 0.6 });
  placePov(w.pov, cam.pos, cam.look, t, s.pov === 1, 0.55); placePov(w.pov2, cam.pos, cam.look, t, s.pov === 2, 0.4);
  react(acts, fx, ({ 3: "steam", 14: "bang" } as Record<number, string>)[k]); // Kiro reagiert auf die Zahl
  return { cam, env: hopEnv ?? s.env, acts, fx };
};

const Hook: React.FC<{ t: number }> = ({ t }) => { if (t >= S[1]) return null; const p = 1 + 0.03 * Math.sin(t * 6); const out = Math.min(1, Math.max(0, (S[1] - t) / 0.25));
  return (<div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: out, transform: `scale(${p})` }}>
    <div style={{ ...txt(104, "#ffffff") }}>Warum <span style={{ color: "#ffe14a" }}>dreht</span> sich<br />dein Essen? 🔄🍕</div></div>); };
const Ov: React.FC = () => { const t = useT(); return (<>
  <Hook t={t} />
  <Pop t={t} a={S[1]} b={S[2]} top={420}><Box>🍫 Der Test: ganz am Ende</Box></Pop>
  <Pop t={t} a={W(2, "Magnetron")} b={S[3]} top={420}><Box bg="#ff4a2a" col="#fff">📡 Magnetron</Box></Pop>
  <Pop t={t} a={W(3, "zweieinhalb")} b={S[4]} top={420}><div style={txt(100, "#ffe14a")}><Num t={t} a={W(3, "zweieinhalb")} v={2.45} dec={2} /> Mrd. × pro Sekunde</div></Pop>
  <Pop t={t} a={W(4, "Wasserteilchen")} b={S[5]} top={420}><Box bg="#2a8ad8" col="#fff">💧 H₂O zappelt</Box></Pop>
  <Pop t={t} a={W(5, "reiben")} b={S[6]} top={420}><Box bg="#ff8a3a" col="#fff">🔥 Reibung = Wärme</Box></Pop>
  <Pop t={t} a={W(6, "Problem")} b={S[7]} top={420}><Box bg="#241726" col="#ffe14a">⚠️ das Problem</Box></Pop>
  <Pop t={t} a={W(7, "heiße")} b={S[8]} top={420}><div style={txt(90)}>🟥 heiß · 🟦 kalt</div></Pop>
  <Pop t={t} a={W(8, "sechs")} b={S[9]} top={420}><div style={txt(130, "#ffe14a")}>≈ <Num t={t} a={W(8, "sechs")} v={6} /> cm</div></Pop>
  <Pop t={t} a={W(9, "glühend")} b={S[10]} top={420}><Box>🥵 heiß  |  🥶 kalt</Box></Pop>
  <Pop t={t} a={W(10, "dreht")} b={S[11]} top={420}><div style={txt(120, "#3ad85a")}>🔄 DESHALB!</div></Pop>
  <Pop t={t} a={W(11, "gleichmäßiger")} b={S[12]} top={420}><Box bg="#3ad85a" col="#fff">✅ gleichmäßiger warm</Box></Pop>
  <Pop t={t} a={W(12, "Propeller")} b={S[13]} top={420}><Box>🌀 oder: Propeller oben</Box></Pop>
  <Pop t={t} a={W(13, "Eltern")} b={S[14]} top={420}><Box bg="#e2453c" col="#fff">⚠️ nur mit Eltern</Box></Pop>
  <Stamp t={t} a={W(14, "einzelnen")} b={S[15]} text="HOT-SPOTS" col="#e2453c" />
  <Pop t={t} a={W(15, "Abstand")} b={S[16]} top={420}><Box bg="#f2c418">📏 ≈ 6 cm Abstand</Box></Pop>
  <Pop t={t} a={S[16]} b={S[17]} top={420}><Box>Hast du das<br />gewusst? 💬</Box></Pop>
  <Pop t={t} a={S[17]} b={END} top={420}><Box bg="#e2453c" col="#fff">Folgen für mehr ➕</Box></Pop>
</>); };
export const Film: React.FC = () => <Shell build={build} frame={shock(frame, TC)} bg="#8ad0c8"><Ov /></Shell>;
void cone;
