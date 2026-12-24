// Video 133 „Haare nach dem Tod“ (Cartoon-Version): Friedhof mit Querschnitt (Opa Heinz im Sarg), Haar-Fabrik in der Haut, Traube→Rosine, Kinn- und Finger-Querschnitt.
import React from "react";
import * as THREE from "three";
import { Shell, makeTime, V, T, box, cyl, sph, cone, group, sign, glowMat, canvasTex, rnd, path, off, shotU, sm, pop, Pop, Box, Stamp, txt, useT, DU, Frame, Act, FxA, Env, K3, Outfit, makePov, placePov } from "../../_cartoon/kit";
import WORDS from "../assets/voice/words.json";
const { S, W, segAt, END, TOTAL } = makeTime(WORDS);
export { TOTAL };

const OPA: Outfit = { jacket: "#3a3a4a", pants: "#2a2a34", boots: "#1a1a1a", build: "stout", hat: "hair", hair: "#d8d8d8", moustache: "#d8d8d8", skin: "#f5d8c0", bowtie: "#8a1a2a" };
const GR = V(0, 0, 0), BODY = V(60, 0, 0), GRAPE = V(120, 0, 0), CHIN = V(160, 0, 0), FING = V(200, 0, 0);
const C_ = (h: string) => new THREE.Color(h);

const build = () => {
  const root = new THREE.Group(); const w: any = { root };
  // ---------- Friedhof mit Querschnitt ----------
  const dirt = T("#6a4a32"), dark = T("#4a3222"), grass = T("#4a8a4a");
  box(root, 60, 0.3, 40, grass, 0, -0.15, -23);                          // Wiese hinten
  box(root, 12, 0.3, 3, grass, 0, -0.15, -1.5);                           // Grasnarbe über dem Schnitt
  box(root, 12, 0.5, 3, dirt, 0, -0.55, -1.5);                            // Erde über dem Sarg
  box(root, 4.6, 1.6, 3, dirt, -3.8, -1.6, -1.5); box(root, 4.6, 1.6, 3, dirt, 3.8, -1.6, -1.5); box(root, 12, 1.4, 3, dark, 0, -3.1, -1.5);
  box(root, 3.0, 1.6, 0.1, dark, 0, -1.6, -2.95);                         // Rückwand der Grube
  for (let i = 0; i < 14; i++) { const r = rnd(i + 3); const x = -5.5 + r() * 11; if (Math.abs(x) < 2) continue; sph(root, 0.06 + r() * 0.1, "#8a7a6a", x, -0.6 - r() * 2.8, 0.01).castShadow = false; }
  const coffin = group(root, 0, -2.1, -1.6); box(coffin, 2.6, 0.12, 1.0, "#6a3a1a", 0, 0, 0); box(coffin, 2.6, 0.5, 0.1, "#7a4a2a", 0, 0.25, -0.5); box(coffin, 0.1, 0.5, 1.0, "#7a4a2a", -1.3, 0.25, 0); box(coffin, 0.1, 0.5, 1.0, "#7a4a2a", 1.3, 0.25, 0);
  box(coffin, 0.5, 0.18, 0.7, "#f4eee6", -1.0, 0.15, 0);                  // Kissen
  // Grabstein + weitere Gräber
  const stoneTex = canvasTex(512, 640, (g) => { g.fillStyle = "#9aa0a8"; g.fillRect(0, 0, 512, 640); g.fillStyle = "#4a5058"; g.textAlign = "center"; g.font = "88px 'Lilita One'"; g.fillText("OPA", 256, 220); g.fillText("HEINZ", 256, 330); g.font = "70px 'Lilita One'"; g.fillText("✝", 256, 470); });
  const st = box(root, 1.2, 1.5, 0.25, T("#ffffff", { map: stoneTex }), 0, 0.75, -2.7); void st;
  for (let i = 0; i < 9; i++) { const r = rnd(i + 30); const x = -9 + (i % 5) * 4.5 + r(), z = -6 - Math.floor(i / 5) * 4; box(root, 0.9, 1.1 + r() * 0.4, 0.2, "#8a9098", x, 0.6, z); box(root, 0.9, 0.12, 1.8, "#3a6a3a", x, 0.06, z + 1.0); }
  for (let i = 0; i < 8; i++) { const r = rnd(i + 60); const t = group(root, -14 + i * 4 + r(), 0, -16 - r() * 4); cyl(t, 0.15, 0.25, 2.2, "#3a2a22", 0, 1.1, 0, 6); sph(t, 1.2, "#2a4a3a", 0, 2.8, 0); }
  w.moonM = sph(root, 2.2, glowMat("#fff4c8", 1), 8, 14, -40); w.moonM.castShadow = false;
  const gl2 = new THREE.PointLight("#ffd8a0", 7, 5); gl2.position.set(0.2, -1.3, -0.2); root.add(gl2);
  const lan = new THREE.PointLight("#ffc870", 6, 8); w.lanL = lan; root.add(lan);
  // ---------- Haut-Fabrik ----------
  const B = group(root, BODY.x, 0, 0); box(B, 30, 0.2, 20, "#5a2a3a", 0, -0.1, 0); box(B, 30, 10, 0.2, "#7a3a4a", 0, 5, -4);
  box(B, 7, 0.5, 2, "#ffd8c8", 0, 3.25, -1); box(B, 7, 2.6, 2, "#ff9a8a", 0, 1.7, -1); box(B, 7, 0.4, 2, "#ffe8a0", 0, 0.2, -1);
  w.folli = sph(B, 0.32, "#c87a5a", 0, 1.3, 0.05); w.folli.scale.set(1, 1.3, 0.6);
  w.hairS = cyl(B, 0.06, 0.06, 1, "#3a2416", 0, 0, 0.05, 10);
  w.cells = Array.from({ length: 10 }, (_, i) => { const m = sph(B, 0.11, T("#ffb070", { own: true }), 0, 0, 0.12); m.castShadow = false; m.userData.i = i; return m; });
  const tube = cyl(B, 0.32, 0.32, 9, T("#ff5a6a", { transparent: true, opacity: 0.35, depthWrite: false }), 0, 0.75, 0.3, 20); tube.rotation.z = Math.PI / 2; tube.castShadow = false;
  w.rbc = Array.from({ length: 12 }, () => { const m = cyl(B, 0.16, 0.16, 0.06, "#e2302e", 0, 0.75, 0.3, 16); m.rotation.x = Math.PI / 2; m.castShadow = false; return m; });
  w.o2 = Array.from({ length: 8 }, () => { const m = sph(B, 0.09, T("#6ab8ff", { emissive: "#2a6ab8", emissiveIntensity: 0.4 }), 0, 0, 0.3); m.castShadow = false; return m; });
  w.heart = group(B, -5.2, 2.2, 0.4); const hm = T("#e2302e", { own: true }); w.hm = hm; sph(w.heart, 0.5, hm, -0.32, 0.2, 0); sph(w.heart, 0.5, hm, 0.32, 0.2, 0); const hc = cone(w.heart, 0.66, 1.0, hm, 0, -0.42, 0, 24); hc.rotation.z = Math.PI;
  const rulerTex = canvasTex(128, 1024, (g) => { g.fillStyle = "#ffe14a"; g.fillRect(0, 0, 128, 1024); g.fillStyle = "#241726"; for (let i = 0; i <= 20; i++) g.fillRect(0, 1024 - i * 50, i % 5 ? 40 : 80, 6); });
  box(B, 0.25, 2.2, 0.06, T("#ffffff", { map: rulerTex }), 0.6, 4.6, 0.05);
  const bl = new THREE.PointLight("#ffe0e0", 9, 14); bl.position.set(0, 4, 4); B.add(bl);
  // ---------- Traube → Rosine ----------
  const G = group(root, GRAPE.x, 0, 0); box(G, 20, 0.2, 14, "#e8d8b8", 0, -0.1, 0); box(G, 20, 6, 0.2, "#c8e0b8", 0, 3, -3);
  box(G, 3, 0.1, 1.8, "#a86a3a", 0, 1.0, -0.6); for (const x of [-1.3, 1.3]) for (const z of [-1.3, 0.1]) cyl(G, 0.06, 0.06, 1.0, "#8a5a2a", x, 0.5, z, 8);
  cyl(G, 0.6, 0.5, 0.06, "#ffffff", 0, 1.08, -0.6, 32);
  w.grape = sph(G, 0.38, T("#8a3aa8", { own: true }), 0, 1.45, -0.6); w.grapeM = w.grape.material;
  w.bumps = Array.from({ length: 10 }, (_, i) => { const a = i * 2.4, b = (i / 10) * Math.PI; const m = sph(w.grape, 0.1, w.grapeM, Math.cos(a) * Math.sin(b) * 0.33, Math.cos(b) * 0.33, Math.sin(a) * Math.sin(b) * 0.33); m.castShadow = false; return m; });
  // ---------- Kinn-Querschnitt ----------
  const C = group(root, CHIN.x, 0, 0); box(C, 20, 0.2, 14, "#5a2a3a", 0, -0.1, 0); box(C, 20, 8, 0.2, "#7a3a4a", 0, 4, -3);
  box(C, 6, 1.0, 2, "#d89a7a", 0, 0.5, -1);
  w.skinC = box(C, 6, 1, 2, "#ffc8a8", 0, 0, -1); w.skinC.userData.top = 2.2;
  w.stub = Array.from({ length: 9 }, (_, i) => cyl(C, 0.05, 0.035, 1.2, "#3a2416", -2.4 + i * 0.6, 1.7, 0.02, 8));
  const cl2 = new THREE.PointLight("#ffe0e0", 8, 12); cl2.position.set(0, 3.5, 4); C.add(cl2);
  // ---------- Finger ----------
  const F = group(root, FING.x, 0, 0); box(F, 20, 0.2, 14, "#5a2a3a", 0, -0.1, 0); box(F, 20, 8, 0.2, "#7a3a4a", 0, 4, -3);
  const fing = cyl(F, 0.62, 0.62, 4.4, "#f5c9a0", -0.4, 1.4, -0.6, 32); fing.rotation.z = Math.PI / 2;
  const tip = sph(F, 0.62, "#f5c9a0", 1.8, 1.4, -0.6); void tip; for (const x of [-1.2, -1.05, -0.9]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.015, 6, 32), T("#c88a6a")); r.rotation.y = Math.PI / 2; r.position.set(x, 1.4, -0.6); F.add(r); }
  w.nail = box(F, 1.3, 0.16, 0.9, T("#fff8f0", { emissive: "#ffffff", emissiveIntensity: 0.35 }), 1.55, 2.0, -0.6);
  w.cuticle = box(F, 1.0, 0.2, 1.02, "#e8a888", 0.6, 2.02, -0.6);
  const fl = new THREE.PointLight("#ffe0e0", 8, 12); fl.position.set(0, 3.5, 4); F.add(fl);
  w.pov = makePov(root);
  return w;
};

const NIGHT: Env = { bg: "#141a38", sky: "#8aa0e8", ground: "#3a4a3a", hemi: 1.5, sun: 1.5, sunC: "#c8d8ff", fog: 0.02, sunDir: [-4, 8, 6] };
const INSIDE: Env = { bg: "#5a2a3a", sky: "#ffe0e0", ground: "#ff9a8a", hemi: 1.8, sun: 1.6 };
const KITCHEN: Env = { bg: "#e8f0d8", sky: "#ffffff", ground: "#e8d8b8", hemi: 1.7, sun: 2.2 };
type Shot = { pos: K3[]; look: K3[]; env: Env };
const sh = (pos: K3[], look: K3[], env = NIGHT): Shot => ({ pos, look, env });
const DUG = V(1.9, 0, -0.9), OPAP = V(0.55, -1.62, -1.4);
const SHOTS: Shot[] = [
  sh(off(GR, [-1.0, 0.9, 6.6], [-0.2, 0.5, 5.6]), off(GR, [0.6, -0.5, -1.4], [0.6, -0.7, -1.4])),        // 0 Mythos-Check (Friedhof)
  sh(off(GR, [0.2, -1.2, 4.8], [0.0, -1.3, 4.2]), off(GR, [-0.2, -1.7, -1.4])),                          // 1 Opa im Sarg, Bart wächst
  sh(off(GR, [1.95, 1.08, -0.75], [1.85, 1.05, -0.8]), off(GR, [0.55, -1.2, -1.4])),                    // 2 EGO: Blick ins Grab
  sh(off(GR, [0, 2.4, 7.2], [0, 1.2, 5.6]), off(GR, [0.8, -0.4, -1.4])),                                // 3 gleich: Trick
  sh(off(BODY, [2.4, 3.2, 6.6], [0.8, 3.0, 5.6]), off(BODY, [0, 2.6, -0.5])),                           // 4 Zellen bauen
  sh(off(BODY, [-1.8, 1.4, 5.4], [0.8, 1.4, 5.0]), off(BODY, [-1, 1.2, 0], [1, 1.2, 0])),               // 5 Blut bringt O2
  sh(off(BODY, [-5.2, 2.4, 5.0], [-3.4, 2.4, 6.0]), off(BODY, [-5.0, 2.1, 0.4], [-2.2, 1.6, 0])),         // 6 Herz stoppt
  sh(off(BODY, [1.6, 3.6, 6.6], [0.9, 3.5, 6.0]), off(BODY, [0.2, 3.3, 0])),                            // 7 kein Millimeter
  sh(off(GR, [-2.8, 1.5, 4.0], [-2.2, 1.4, 3.4]), off(GR, [1.5, 0.9, -0.9])),                           // 8 aber warum?
  sh(off(GRAPE, [-1.7, 1.15, 0.9], [-1.5, 1.1, 0.6]), off(GRAPE, [-0.4, 0.85, -0.3])),                  // 9 EGO: Traube vor dir
  sh(off(CHIN, [2.4, 2.8, 5.6], [0.6, 2.4, 5.0]), off(CHIN, [0, 1.4, -0.6])),                           // 10 Kinn
  sh(off(FING, [-0.6, 2.4, 3.8], [0.2, 2.3, 3.4]), off(FING, [1.0, 1.7, -0.6])),                         // 11 Finger
  sh(off(CHIN, [-2.6, 2.6, 5.2], [-1.2, 2.4, 5.0]), off(CHIN, [0, 1.4, -0.6])),                         // 12 Haut geschrumpft
  sh(off(GR, [3.0, 1.8, 4.6], [2.4, 1.6, 4.0]), off(GR, [1.4, 0.9, -0.9])),                             // 13 FALSCH
  sh(off(GR, [2.6, 1.4, 3.6], [2.4, 1.35, 3.2]), off(GR, [1.9, 0.95, -0.9])),                           // 14 Kommentar
  sh(off(GR, [2.4, 1.35, 3.2], [-2.6, 2.4, 6.4]), off(GR, [1.9, 0.95, -0.9], [0.4, 0.2, -1.4])),       // 15 Outro → Start
];
SHOTS[4].env = INSIDE; SHOTS[5].env = INSIDE; SHOTS[6].env = INSIDE; SHOTS[7].env = INSIDE; SHOTS[9].env = KITCHEN; SHOTS[10].env = INSIDE; SHOTS[11].env = INSIDE; SHOTS[12].env = INSIDE;

const frame = (t: number, w: any): Frame => {
  const k = segAt(t), u = shotU(t, S[k], S[k + 1]), s = SHOTS[k]; const acts: Act[] = [], fx: FxA[] = [];
  // Herz + Blut: läuft bis „schlagen“ in Satz 6
  const tStop = W(6, "schlagen"), alive = t < tStop, dead = sm(W(6, "sterben"), W(6, "sterben") + 2, t);
  const beat = alive ? Math.max(0, Math.sin(t * 7)) ** 6 : 0; w.heart.scale.setScalar(1 + 0.15 * beat); w.hm.color.copy(C_("#e2302e").lerp(C_("#8a7a7a"), alive ? 0 : sm(tStop, tStop + 1, t)));
  const flow = alive ? t : tStop; // Blut bleibt stehen
  w.rbc.forEach((m: THREE.Mesh, i: number) => { m.position.x = -4.2 + (((flow * 0.5 + i / 12) % 1) * 8.4); });
  w.o2.forEach((m: THREE.Mesh, i: number) => { const p = (flow * 0.5 + i / 8 + 0.04) % 1; m.position.set(-4.2 + p * 8.4, 0.75 + Math.sin(i * 3) * 0.12, 0.3); m.visible = !(Math.abs(m.position.x) < 0.4 && alive); });
  // Haar wächst bis zum Tod, danach nicht mehr
  const grow = Math.min(t, tStop) - S[4], L = 0.8 + Math.max(0, grow) * 0.05; w.hairS.scale.y = L * 2.2; w.hairS.position.set(0, 1.3 + L * 1.1, 0.05);
  const cellN = Math.max(0, Math.min(10, Math.floor((Math.min(t, tStop) - S[4]) * 1.3)));
  w.cells.forEach((m: THREE.Mesh, i: number) => { m.visible = i < cellN; const a = i * 2.2; m.position.set(Math.cos(a) * 0.38, 1.3 + Math.sin(a) * 0.36, 0.12); (m.material as THREE.MeshToonMaterial).color.copy(C_("#ffb070").lerp(C_("#9a9a9a"), dead)); });
  // Traube → Rosine
  const dry = k === 9 ? sm(W(9, "trocknet"), W(9, "Rosine") + 0.5, t) : k > 9 ? 1 : 0;
  w.grape.scale.setScalar(1 - 0.45 * dry); w.grapeM.color.copy(C_("#8a3aa8").lerp(C_("#6a3a1a"), dry)); w.bumps.forEach((b: THREE.Mesh) => (b.scale.setScalar(dry)));
  // Kinn: Haut sinkt, Stoppeln bleiben
  const shrink = k === 10 ? sm(W(10, "flacher") - 0.4, W(10, "flacher") + 1.2, t) : k === 12 ? 0.5 + 0.5 * Math.sin((t - S[12]) * 2.5) : 0;
  w.skinC.scale.y = 1.4 - 0.9 * shrink; w.skinC.position.y = 1.0 + w.skinC.scale.y / 2;
  // Finger: Haut zieht sich zurück
  const back = k === 11 ? sm(W(11, "zurück") - 0.4, W(11, "zurück") + 1.2, t) : 0; w.cuticle.position.x = 0.6 - 0.45 * back; w.cuticle.scale.y = 1 - 0.4 * back;
  // Laterne an DU
  w.lanL.position.copy(DUG).add(V(0.3, 1.0, 0.4)); w.lanL.intensity = s.env === NIGHT ? 6 : 0;
  // Figuren
  if (s.env === NIGHT) {
    const beard = k === 1 ? sm(W(1, "Bart") - 0.3, W(1, "Bart") + 0.6, t) > 0.5 : false;
    acts.push({ o: beard ? { ...OPA, beard: "#d8d8d8" } : OPA, p: OPAP, expr: "smile_closed", roll: Math.PI / 2, noBlob: true, s: 0.95 });
    if (k === 1 && beard) fx.push({ k: "stars", p: OPAP.clone().add(V(-0.9, 0.3, 0.3)), s: 0.4 });
    let e: any = "content", o: any = { prop: "lantern", reach: 0.4 };
    if (k === 0) e = "nervous"; if (k === 2) { e = "skeptic"; fx.push({ k: "q", p: DUG.clone().add(V(0.35, 1.55, 0)), s: 0.32 * pop(t, S[2] + 0.2) }); }
    if (k === 3) e = "plotting"; if (k === 8) { e = "puzzled"; fx.push({ k: "q", p: DUG.clone().add(V(0.35, 1.55, 0)), s: 0.32 * pop(t, S[8] + 0.2) }); }
    if (k === 13) { e = "smug"; o = { arm: "hips" }; } if (k === 14) { e = "thinking"; o = { arm: "chest" }; }
    if (k === 15) { e = "delighted"; o = { wave: Math.sin(t * 9) * 0.5 + 0.5 }; }
    if (k === 1) e = "fear";
    if (k !== 2) acts.push({ o: DU, p: DUG, expr: e, opts: o });
  }
  if (k === 99) acts.push({ o: DU, p: GRAPE.clone().add(V(-1.9, 0, 0.2)), expr: dry > 0.6 ? "awe" : "content", opts: { arm: "point", armK: 1 } });
  if (k === 7) fx.push({ k: "zzz", p: BODY.clone().add(V(0.4, 3.4, 0.4)), s: 0.5 });
  const ego = k === 2 || k === 9, pos = path(s.pos, u), look = path(s.look, u); placePov(w.pov, pos, look, t, ego, k === 9 ? 0.7 : 0.15);
  return { cam: { pos, look, fov: ego ? 62 : 44 }, env: s.env, acts, fx };
};

const Ov: React.FC = () => { const t = useT(); return (<>
  <Pop t={t} a={-1} b={S[1]} top={330}><div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}><Box bg="#ffe14a" size={64}>MYTHOS-CHECK 🔍</Box><div style={{ ...txt(100, "#ffffff"), marginTop: 16 }}>Wachsen Haare nach<br />dem Tod <span style={{ color: "#ffe14a" }}>weiter?</span> 💀</div></div></Pop>
  <Pop t={t} a={S[1]} b={W(1, "Manche")} top={460}><div style={txt(84, "#ffffff")}>„Haare und Nägel<br /><span style={{ color: "#ffe14a" }}>wachsen weiter!</span>“</div></Pop>
  <Pop t={t} a={W(1, "Bart")} b={S[2]} top={490}><Box>🧔 Bart im Grab?</Box></Pop>
  <Pop t={t} a={S[2]} b={S[3]} top={510}><div style={txt(110, "#ffe14a")}>Stimmt das? 🤔</div></Pop>
  <Pop t={t} a={S[3]} b={S[4]} top={510} rot={2}><div style={txt(84)}>Gleich: der <span style={{ color: "#ff5a3a" }}>Trick</span><br />dahinter 👀</div></Pop>
  <Pop t={t} a={W(4, "Zellen")} b={S[5]} top={470}><Box bg="#ffb070">🧱 neue Zellen</Box></Pop>
  <Pop t={t} a={W(5, "Energie")} b={S[6]} top={470}><Box bg="#e2302e" col="#fff">🩸 Blut bringt ⚡ + O₂</Box></Pop>
  <Pop t={t} a={W(6, "schlagen")} b={W(6, "Ohne")} top={470}><Box bg="#241726" col="#fff">💔 Herz stoppt</Box></Pop>
  <Pop t={t} a={W(6, "Stunden")} b={S[7]} top={470}><Box>⏱️ nach ein paar Stunden</Box></Pop>
  <Pop t={t} a={W(7, "Kein")} b={S[8]} top={470}><div style={txt(110, "#ff5a3a")}>0 mm ❌</div></Pop>
  <Pop t={t} a={W(9, "Weintraube")} b={S[10]} top={470}><Box>🍇 → Rosine</Box></Pop>
  <Pop t={t} a={W(10, "Bartstoppeln")} b={S[11]} top={470}><Box>Stoppeln stehen raus</Box></Pop>
  <Pop t={t} a={W(11, "Millimeter")} b={S[12]} top={470}><Box>📏 nur ein paar mm</Box></Pop>
  <Pop t={t} a={W(12, "Haut")} b={S[13]} top={490}><div style={txt(96, "#ffffff")}>Nicht gewachsen –<br /><span style={{ color: "#ffe14a" }}>geschrumpft!</span></div></Pop>
  <Stamp t={t} a={W(13, "falsch")} b={S[14]} text="FALSCH" col="#e2453c" />
  <Pop t={t} a={S[14]} b={S[15]} top={460}><Box>Welchen Mythos soll<br />ich als Nächstes checken? 💬</Box></Pop>
  <Pop t={t} a={S[15]} b={END} top={470}><Box bg="#e2453c" col="#fff">Folgen für mehr ➕</Box></Pop>
</>); };
export const Film: React.FC = () => <Shell build={build} frame={frame} bg="#141a38"><Ov /></Shell>;
void sign;
