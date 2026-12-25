// Video 137 „Fingerknacken = Arthrose?“: Wohnzimmer (Oma warnt) → Zoom in den Finger (Gelenk, Flüssigkeit, Gasblase, Plopp)
// → Dr. Unger knackt 60 Jahre nur links → Röntgen: beide Hände gesund → FALSCH. Ego-Perspektiven: Satz 3 und Satz 8.
import React from "react";
import * as THREE from "three";
import { Shell, makeTime, subCut, Num, droneHop, shock, react, V, T, box, cyl, sph, group, sign, glowMat, canvasTex, rnd, path, off, shotU, sm, pop, Pop, Box, Stamp, txt, useT, KIRO, Frame, Act, FxA, Env, K3, Outfit, makePov, placePov } from "../../_cartoon/kit";
import WORDS from "../assets/voice/words.json";
const { S, W, segAt, END, TOTAL } = makeTime(WORDS);
const TC = W(7, "Ploppen"); // Schock-Frame 0: Höhepunkt des Videos
export { TOTAL };

const OMA: Outfit = { jacket: "#8a6aa8", pants: "#5a4a6a", boots: "#3a2a2a", build: "stout", hat: "hair", hair: "#e4e4e4", hairdo: "bun", glasses: true, dress: "#8a6aa8", skin: "#f5d8c0" };
const UNGER: Outfit = { jacket: "#f4f4f4", pants: "#3a3a4a", boots: "#1a1a1a", build: "adult", hat: "hair", hair: "#dcdcdc", glasses: true, moustache: "#dcdcdc", skin: "#f5d8c0" };

const xray = () => canvasTex(900, 600, (g, w, h) => { g.fillStyle = "#0a1a2a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#cfe8ff"; g.lineCap = "round";
  for (const [cx, lab] of [[230, "LINKS"], [670, "RECHTS"]] as [number, string][]) { g.lineWidth = 26; for (let f = 0; f < 4; f++) { const x = cx - 105 + f * 70; g.beginPath(); g.moveTo(x, 420); g.lineTo(x, 300); g.stroke(); g.beginPath(); g.moveTo(x, 285); g.lineTo(x, 190 - (f % 3) * 15); g.stroke(); g.beginPath(); g.moveTo(x, 175 - (f % 3) * 15); g.lineTo(x, 110 - (f % 3) * 15); g.stroke(); }
    g.lineWidth = 60; g.beginPath(); g.moveTo(cx - 30, 560); g.lineTo(cx - 10, 440); g.stroke(); g.fillStyle = "#3ad85a"; g.font = "56px 'Lilita One'"; g.textAlign = "center"; g.fillText(lab + " ✓", cx, 60); } });

const HOME = V(0, 0, 0), FING = V(100, 0, 0), DOC = V(200, 0, 0);
const build = () => {
  const root = new THREE.Group(); const w: any = { root };
  // ---------- Wohnzimmer ----------
  const L = group(root, 0, 0, 0);
  box(L, 12, 0.1, 10, "#c8955a", 0, -0.05, 0).receiveShadow = true; box(L, 12, 5, 0.2, "#6ab0a0", 0, 2.5, -3.2); box(L, 0.2, 5, 10, "#6ab0a0", -5, 2.5, 0);
  box(L, 12, 0.3, 0.22, "#f4f1ea", 0, 0.15, -3.08); box(L, 2.6, 1.6, 0.05, T("#bfe8ff", { emissive: "#bfe8ff", emissiveIntensity: 0.5 }), 1.6, 2.5, -3.08);
  const so = group(L, -1.4, 0, -2.2); box(so, 2.6, 0.5, 1.0, "#c84a5a", 0, 0.35, 0); box(so, 2.6, 0.8, 0.3, "#c84a5a", 0, 0.9, -0.4); for (const x of [-1.25, 1.25]) box(so, 0.25, 0.7, 1.0, "#a83a4a", x, 0.5, 0);
  box(L, 1.6, 0.06, 0.04, "#8a5a3a", -1.4, 2.6, -3.06); box(L, 1.2, 0.8, 0.04, "#f2c418", -1.4, 2.6, -3.04);
  const pl = group(L, 3.6, 0, -2.4); cyl(pl, 0.3, 0.25, 0.6, "#d86a3a", 0, 0.3, 0, 12); for (let i = 0; i < 5; i++) sph(pl, 0.35, "#3a9a4a", Math.sin(i * 1.3) * 0.3, 0.9 + i * 0.2, Math.cos(i * 1.7) * 0.25);
  // ---------- im Finger (Querschnitt) ----------
  const F = group(root, FING.x, 0, 0); box(F, 30, 30, 0.2, "#1a2a4a", 0, 2, -6); box(F, 30, 0.1, 30, "#1a2a4a", 0, -1, 0);
  w.skin = cyl(F, 1.35, 1.35, 7.6, T("#f5b8a0", { transparent: true, opacity: 0.22, depthWrite: false }), 0, 2, 0, 40); w.skin.rotation.z = Math.PI / 2;
  const bone = T("#f4ecd8"), cart = T("#bfe4ff", { emissive: "#bfe4ff", emissiveIntensity: 0.25 });
  const b1 = cyl(F, 0.55, 0.55, 3.0, bone, -1.95, 2, 0, 32); b1.rotation.z = Math.PI / 2; sph(F, 0.72, bone, -0.5, 2, 0); sph(F, 0.74, cart, -0.46, 2, 0).scale.set(0.5, 1, 1);
  w.b2 = group(F, 0, 2, 0); { const c = cyl(w.b2, 0.5, 0.5, 2.8, bone, 2.0, 0, 0, 32); c.rotation.z = Math.PI / 2; const e = sph(w.b2, 0.7, bone, 0.7, 0, 0); e.scale.set(0.7, 1, 1); sph(w.b2, 0.72, cart, 0.48, 0, 0).scale.set(0.35, 1, 1); }
  w.fluid = cyl(F, 0.95, 0.95, 1.0, T("#4ab8ff", { transparent: true, opacity: 0.35, emissive: "#2a8ad8", emissiveIntensity: 0.4, depthWrite: false }), 0.1, 2, 0, 32); w.fluid.rotation.z = Math.PI / 2;
  w.caps = cyl(F, 1.0, 1.0, 1.3, T("#ff8a9a", { transparent: true, opacity: 0.25, depthWrite: false }), 0.1, 2, 0, 32); w.caps.rotation.z = Math.PI / 2;
  w.bubble = sph(F, 0.32, T("#ffffff", { transparent: true, opacity: 0.85, emissive: "#ffffff", emissiveIntensity: 0.6 }), 0.1, 2, 0.3);
  w.ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.05, 48), glowMat("#ffe14a", 0.9)); w.ring.position.set(FING.x + 0.1, 2, 0.8); root.add(w.ring);
  w.mini = Array.from({ length: 14 }, (_, i) => sph(F, 0.05 + (i % 3) * 0.02, T("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.5 }), 0, 2, 0));
  const lab = new THREE.PointLight("#bfe0ff", 8, 12, 1.4); lab.position.set(FING.x + 1, 5, 4); root.add(lab);
  // ---------- Dr. Ungers Zimmer ----------
  const D = group(root, DOC.x, 0, 0); box(D, 12, 0.1, 10, "#8a5a3a", 0, -0.05, 0).receiveShadow = true; box(D, 12, 5, 0.2, "#d8c89a", 0, 2.5, -3); box(D, 0.2, 5, 10, "#d8c89a", -4.5, 2.5, 0);
  const ac = group(D, -0.8, 0, -1.2); box(ac, 1.3, 0.5, 1.1, "#6a3a5a", 0, 0.3, 0); box(ac, 1.3, 1.1, 0.25, "#6a3a5a", 0, 1.0, -0.45); for (const x of [-0.6, 0.6]) box(ac, 0.2, 0.75, 1.1, "#5a2a4a", x, 0.55, 0);
  for (let i = 0; i < 5; i++) box(D, 0.9, 1.1, 0.04, ["#e8d8a8", "#c8d8e8", "#f4e8c8", "#d8c8e8", "#e8c8a8"][i], -3.6 + i * 1.2 + (i > 2 ? 1.6 : 0), 3.6, -2.88);
  w.cal = sign(D, "1950 → 2010", 2.0, 0.55, "#241726", "#ffe14a", -0.8, 3.0, -2.86);
  w.lightbox = group(D, 2.2, 0, -1.6); box(w.lightbox, 0.1, 1.6, 0.1, "#4a4a52", 0, 0.8, 0); w.xr = box(w.lightbox, 2.4, 1.6, 0.06, T("#ffffff", { map: xray(), emissive: "#ffffff", emissiveMap: xray(), emissiveIntensity: 0.35 }), 0, 2.4, 0.05);
  w.cup = group(root, 0, -9, 0); { cyl(w.cup, 0.18, 0.12, 0.35, T("#f2c418", { emissive: "#c89a00", emissiveIntensity: 0.4 }), 0, 0.5, 0, 16); cyl(w.cup, 0.05, 0.05, 0.25, "#f2c418", 0, 0.22, 0, 8); cyl(w.cup, 0.18, 0.2, 0.08, "#2a2a30", 0, 0.05, 0, 16); }
  w.pov = makePov(root);
  return w;
};

const ROOM: Env = { bg: "#bfe0d8", sky: "#fff4e0", ground: "#8a6a4a", hemi: 1.6, sun: 2.2, sunC: "#fff0d8" };
const INSIDE: Env = { bg: "#1a2a4a", sky: "#cfe4ff", ground: "#1a2a4a", hemi: 1.4, sun: 1.6, sunC: "#ffffff" };
const STUDY: Env = { bg: "#d8c89a", sky: "#fff0d0", ground: "#8a6a4a", hemi: 1.5, sun: 2.0, sunC: "#ffe8c0" };
type Shot = { pos: K3[]; look: K3[]; env: Env; fov?: number; pov?: boolean };
const sh = (pos: K3[], look: K3[], env: Env, fov?: number, pov = false): Shot => ({ pos, look, env, fov, pov });
const DUP = V(0.5, 0, 0.2), OMP = V(-0.8, 0, -0.5), UNP = V(DOC.x - 0.8, 0.12, -1.05);
const SHOTS: Shot[] = [
  sh(off(HOME, [0.9, 1.6, 6.0], [0.5, 1.3, 4.2]), off(HOME, [0, 1.5, -0.6], [0.1, 1.2, -0.2]), ROOM),                       // 0 Hook: KNACK
  sh(off(HOME, [1.6, 0.5, 2.6], [1.2, 0.55, 2.2]), off(HOME, [0.5, 1.2, 0.2]), ROOM),                                         // 1 Froschperspektive
  sh(off(HOME, [-2.2, 1.7, 1.6], [-1.9, 1.6, 1.2]), off(HOME, [0.4, 1.0, 0.2], [0.5, 1.1, 0.2]), ROOM),                       // 2 über Omas Schulter
  sh(off(HOME, [0.5, 1.2, 0.35], [0.5, 1.18, 0.3]), off(HOME, [0.6, 0.7, -1.2], [0.5, 0.75, -0.6]), ROOM, 62, true),        // 3 EGO: Blick auf die Hände
  sh(off(FING, [-3.5, 4.2, 6.5], [1.5, 3.0, 6.8]), off(FING, [0, 2, 0]), INSIDE),                                            // 4 Querschnitt, seitliche Fahrt
  sh(off(FING, [0, 2.3, 5.2], [0.2, 2.2, 4.4]), off(FING, [0.2, 2, 0]), INSIDE),                                              // 5 Ziehen
  sh(off(FING, [2.4, 3.0, 5.0], [1.6, 2.6, 4.2]), off(FING, [0.15, 2, 0]), INSIDE),                                           // 6 Blase entsteht (nah)
  sh(off(FING, [0.1, 2.2, 4.4], [0.1, 2.1, 5.2]), off(FING, [0.1, 2, 0]), INSIDE),                                            // 7 Plopp
  sh(off(HOME, [0.5, 1.2, 0.35], [0.45, 1.2, 0.3]), off(HOME, [0.3, 0.8, -1.2], [0.7, 0.85, -1.0]), ROOM, 62, true),        // 8 EGO: nochmal versuchen
  sh(off(FING, [0, 7.5, 2.0], [0, 6.5, 1.0]), off(FING, [0.1, 2, 0]), INSIDE),                                                // 9 von oben: Gas löst sich
  sh(off(DOC, [3.5, 4.0, 7.5], [1.2, 2.2, 4.4]), off(DOC, [-0.6, 1.2, -1.0]), STUDY),                                         // 10 Drohne ins Zimmer
  sh(off(DOC, [0.9, 1.6, 2.4], [0.6, 1.5, 2.0]), off(DOC, [-0.8, 0.9, -1.0]), STUDY),                                          // 11 Nah: linke Hand
  sh(off(DOC, [-0.2, 0.4, 1.8], [-0.4, 0.45, 1.5]), off(DOC, [-0.8, 1.3, -1.1]), STUDY),                                      // 12 Froschperspektive
  sh(off(DOC, [2.6, 2.4, 2.6], [2.3, 2.4, 2.0]), off(DOC, [2.2, 2.4, -1.5]), STUDY),                                           // 13 Röntgenbild
  sh(off(DOC, [-3.2, 2.6, 4.4], [-2.2, 2.2, 4.0]), off(DOC, [0.4, 1.3, -1.2]), STUDY),                                         // 14 Urteil total
  sh(off(HOME, [-1.6, 1.4, 3.0], [-1.2, 1.35, 2.6]), off(HOME, [-0.2, 1.0, -0.2]), ROOM),                                     // 15 Oma + du
  sh(off(HOME, [1.3, 1.4, 3.5], [1.2, 1.35, 3.1]), off(HOME, [0.5, 1.0, 0.2]), ROOM),                                         // 16 Kommentar
  sh(off(HOME, [1.2, 1.35, 3.1], [0.9, 1.6, 6.0]), off(HOME, [0.5, 1.0, 0.2], [0, 1.5, -0.6]), ROOM),                           // 17 Outro → Start
];

const frame = (t: number, w: any): Frame => {
  const k = segAt(t), u = shotU(t, S[k], S[k + 1]), s = SHOTS[k]; const acts: Act[] = [], fx: FxA[] = [];
  const cam = { pos: path(s.pos, u), look: path(s.look, u), fov: s.fov ?? 44 };
  if (!s.pov) subCut(cam, t, S[k], S[k + 1], k);
  const hopEnv = droneHop(cam, t, S, k, SHOTS);
  if (k === 3) cam.fov = 62 - 14 * sm(S[3] + 0.4, S[4], t);
  // Wohnzimmer
  if (s.env === ROOM && !s.pov) {
    let de: any = "smug", dop: any = { arm: "fist", armK: 1 }, oe: any = "stern", oo: any = { arm: "point", armK: 1 };
    const crack = k === 0 && t > W(0, "Fingerknacken");
    if (k === 0) { de = crack ? "laugh_xd" : "plotting"; oe = crack ? "shock" : "unamused"; oo = crack ? { arm: "up", armK: 1 } : { arm: "fold" }; if (crack) fx.push({ k: "bang", p: DUP.clone().add(V(0.35, 1.0, 0.2)), s: 0.55 * pop(t, W(0, "Fingerknacken")) }); }
    if (k === 1) { de = "thinking"; dop = { arm: "chest" }; oe = "skeptic"; oo = { arm: "fold" }; fx.push({ k: "q", p: DUP.clone().add(V(0.32, 1.65, 0)), s: 0.32 * pop(t, S[1] + 0.3) }); }
    if (k === 2) { de = "worried"; oe = "angry"; }
    if (k === 15) { de = "relief"; dop = { arm: "hips" }; oe = "smile"; oo = { arm: "chest" }; }
    if (k === 16) { de = "thinking"; dop = { arm: "chest" }; oe = "smile"; oo = { arm: "fold" }; fx.push({ k: "q", p: DUP.clone().add(V(0.32, 1.65, 0)), s: 0.32 * pop(t, S[16] + 0.3) }); }
    if (k === 17) { de = "delighted"; dop = { wave: Math.sin(t * 9) * 0.5 + 0.5 }; oe = "smile"; oo = { wave: Math.sin(t * 9 + 1) * 0.5 + 0.5 }; }
    acts.push({ o: KIRO, p: DUP, expr: de, opts: dop }); acts.push({ o: OMA, p: OMP, expr: oe, opts: oo });
  }
  // im Finger: Ziehen → Blase → Plopp → löst sich auf
  const pull = k === 5 ? sm(W(5, "ziehst"), W(5, "größer"), t) : k === 6 || k === 7 ? 1 : k === 9 ? 1 - sm(S[9], S[9] + 1.2, t) : 0;
  w.b2.position.x = 0.42 * pull; w.fluid.scale.y = 1 + 0.4 * pull; w.fluid.position.x = 0.1 + 0.2 * pull; w.caps.scale.y = w.fluid.scale.y;
  const grow = k === 6 ? sm(W(6, "Gasblase") - 0.3, W(6, "Gasblase") + 0.4, t) : k === 7 ? 1 : 0, popK = k === 7 ? sm(W(7, "Ploppen") - 0.1, W(7, "Ploppen") + 0.35, t) : 0;
  w.bubble.visible = grow > 0.01 && popK < 0.5; w.bubble.scale.setScalar(Math.max(0.01, grow * (1 + 0.6 * popK) * (1 + 0.04 * Math.sin(t * 20))));
  w.ring.visible = k === 7 && popK > 0; w.ring.scale.setScalar(0.4 + popK * 2.2); (w.ring.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - popK);
  const dis = k === 7 ? popK : k === 9 ? 1 - sm(S[9] + 0.5, S[10] - 0.3, t) : 0;
  w.mini.forEach((m: THREE.Mesh, i: number) => { const r = rnd(i + 9); m.visible = dis > 0.02; const a = r() * 7, rr = 0.2 + r() * 0.55; m.position.set(0.1 + Math.cos(a) * rr * 0.6, 2 + Math.sin(a) * rr, (r() - 0.5) * 0.8 + 0.1 * Math.sin(t * 3 + i)); m.scale.setScalar(Math.max(0.01, dis)); });
  // Dr. Unger
  w.cal.visible = k !== 12;
  w.cup.visible = k === 13 && t > W(13, "Preis") - 0.2; if (w.cup.visible) { w.cup.position.set(DOC.x + 0.3, 0, -0.2); w.cup.scale.setScalar(Math.max(0.01, pop(t, W(13, "Preis") - 0.2))); w.cup.rotation.y = t * 1.5; }
  if (s.env === STUDY) {
    const cr = (k === 11 || k === 12) && Math.sin(t * 5) > 0.6;
    let e: any = k === 13 || k === 14 ? "delighted" : cr ? "smug" : "content", o: any = { mode: "sit", arm: k === 13 ? "up" : "fist", armK: 1 };
    if (k === 10) { e = "thinking"; o = { mode: "sit", arm: "chest" }; }
    acts.push({ o: UNGER, p: UNP, expr: e, opts: o });
    if (cr) fx.push({ k: "bang", p: UNP.clone().add(V(-0.35, 0.75, 0.25)), s: 0.3 });
    if (k === 14) fx.push({ k: "stars", p: UNP.clone().add(V(0, 1.6, 0)), s: 0.45 });
  }
  // Ego-Perspektive: Hände vor dir, knacken
  const tryK = k === 8 ? Math.max(0, Math.sin((t - S[8]) * 6)) : k === 3 ? 0.3 + 0.5 * sm(S[3] + 0.3, S[3] + 1.2, t) : 0;
  placePov(w.pov, cam.pos, cam.look, t, !!s.pov, tryK);
  if (s.pov) w.pov.hands.forEach((h: THREE.Object3D, i: number) => { h.position.x = (i ? 1 : -1) * (0.06 + 0.03 * (1 - tryK)); h.position.y = -0.16; });
  react(acts, fx, ({ 12: "steam", 14: "stars" } as Record<number, string>)[k]); // Kiro reagiert auf die Zahl
  return { cam, env: hopEnv ?? s.env, acts, fx };
};

const Hook: React.FC<{ t: number }> = ({ t }) => { if (t >= S[1]) return null; const p = 1 + 0.03 * Math.sin(t * 6); const out = Math.min(1, Math.max(0, (S[1] - t) / 0.25));
  return (<div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: out, transform: `scale(${p})` }}>
    <Box bg="#ffe14a" size={64}>MYTHOS-CHECK 🔍</Box>
    <div style={{ ...txt(104, "#ffffff"), marginTop: 18 }}><span style={{ color: "#ffb03a" }}>Fingerknacken</span><br />= Arthrose? 🦴</div></div>); };
const Ov: React.FC = () => { const t = useT(); const n = Math.round(36500 * Math.min(1, Math.max(0, (t - S[12]) / Math.max(0.1, S[13] - S[12] - 0.2)))); return (<>
  <Hook t={t} />
  <Pop t={t} a={W(0, "Fingerknacken")} b={S[1]} top={760}><div style={txt(150, "#ffe14a", 20)}>KNACK!</div></Pop>
  <Pop t={t} a={S[1]} b={S[2]} top={420}><Box>👀 Gleich: Was wirklich knackt</Box></Pop>
  <Pop t={t} a={W(2, "fünfzig")} b={S[3]} top={420}><Box bg="#e2453c" col="#fff">„Mit 50 kaputt!“ 👵</Box></Pop>
  <Pop t={t} a={S[3] + 0.3} b={S[4]} top={420}><Box>🔍 Zoom in deinen Finger</Box></Pop>
  <Pop t={t} a={W(4, "Knochen")} b={W(4, "Flüssigkeit")} top={420}><Box>🦴 Knochen + Gelenk</Box></Pop>
  <Pop t={t} a={W(4, "Flüssigkeit")} b={S[5]} top={420}><Box bg="#2a8ad8" col="#fff">💧 Gelenk-Flüssigkeit</Box></Pop>
  <Pop t={t} a={W(5, "ziehst")} b={S[6]} top={420}><Box>↔️ mehr Platz im Gelenk</Box></Pop>
  <Pop t={t} a={W(6, "Gasblase")} b={S[7]} top={420}><Box bg="#ffffff">🫧 Gasblase</Box></Pop>
  <Pop t={t} a={W(7, "Ploppen")} b={S[8]} top={760}><div style={txt(150, "#ffe14a", 20)}>PLOPP!</div></Pop>
  <Pop t={t} a={W(8, "nicht")} b={S[9]} top={420}><Box>…nichts 🤷</Box></Pop>
  <Pop t={t} a={W(9, "zwanzig")} b={S[10]} top={420}><Box bg="#241726" col="#ffe14a">⏱️ ca. <Num t={t} a={W(9, "zwanzig")} v={20} /> Minuten</Box></Pop>
  <Pop t={t} a={W(10, "Donald")} b={S[11]} top={420}><Box>👨‍⚕️ Dr. Donald Unger</Box></Pop>
  <Pop t={t} a={W(11, "Sechzig")} b={S[12]} top={420}><div style={txt(96)}>🫲 links: JA<br />🫱 rechts: NIE</div></Pop>
  <Pop t={t} a={S[12]} b={S[13]} top={420}><div style={txt(140, "#ffe14a")}>{n.toLocaleString("de-DE")} ×</div></Pop>
  <Pop t={t} a={W(13, "Arthrose")} b={W(13, "Preis")} top={420}><Box bg="#3ad85a" col="#fff">✅ beide Hände gesund</Box></Pop>
  <Pop t={t} a={W(13, "Preis")} b={S[14]} top={420}><Box bg="#ffe14a">🏆 Ig-Nobelpreis 2009</Box></Pop>
  <Pop t={t} a={S[14]} b={W(14, "Falsch")} top={420}><div style={txt(96)}>Arthrose? 🤔</div></Pop>
  <Stamp t={t} a={W(14, "Falsch")} b={S[15]} text="FALSCH" col="#e2453c" />
  <Pop t={t} a={W(15, "wehtut")} b={S[16]} top={420}><Box>😣 Schmerz? → Arzt 🩺</Box></Pop>
  <Pop t={t} a={S[16]} b={S[17]} top={420}><Box>Knackst du deine<br />Finger? 💬</Box></Pop>
  <Pop t={t} a={S[17]} b={END} top={420}><Box bg="#e2453c" col="#fff">Folgen für mehr ➕</Box></Pop>
</>); };
export const Film: React.FC = () => <Shell build={build} frame={shock(frame, TC)} bg="#bfe0d8"><Ov /></Shell>;
