// Video 148 „Warum wippt sie die ganze Zeit mit dem Bein?“: Klassenzimmer, Mia wippt ab Sekunde 0 → alle denken „nervös“
// → Gehirn wird beim Stillsitzen müde → Wippen = kleiner Motor (wach + Konzentration) → Ego: Test mit Häkchen
// → Blut fließt langsamer, Wippen pumpt (Ader) → Energie → Gründe: nervös/Langeweile/Kälte/Gewohnheit
// → Kribbeln abends im Bett: Eltern/Arzt → Fazit: nicht automatisch nervös → Kommentar → Outro.
import React from "react";
import * as THREE from "three";
import { Shell, makeTime, subCut, droneHop, react, V, T, box, cyl, sph, group, glowMat, canvasTex, rnd, path, off, shotU, sm, Pop, Box, Stamp, txt, useT, KIRO, people, Frame, Act, FxA, Env, K3, makePov, placePov, Num } from "../../_cartoon/kit";
import type { Outfit } from "../../_cartoon/toon";
import WORDS from "../assets/voice/words.json";
const { S, W, segAt, END, TOTAL } = makeTime(WORDS);
export { TOTAL };

const MIA: Outfit = { jacket: "#ff6fa8", pants: "#3b5b9a", boots: "#f4f1ea", hat: "hair", hair: "#5a3420", hairdo: "braid", build: "kid", skin: "#ffe2c2" };
const LEHRER: Outfit = { jacket: "#4a7a5a", pants: "#3a3a44", boots: "#3a2a2a", hat: "hair", hair: "#8a8a8a", glasses: true, build: "adult" };
const CLASS = V(0, 0, 0), BED = V(100, 0, 0), VEIN = V(200, 0, 0);
const MIAP = V(0, 0.1, 0), KIROP = V(-1.7, 0.1, 0), KS = 1;
const SEATS: [number, number, number][] = [[1.7, 0, 3], [-1.7, -2.2, 1], [0, -2.2, 4], [1.7, -2.2, 6]]; // x, z, people-Index
const bounce = (t: number, k = 1) => k * Math.abs(Math.sin(t * 13));

const chalk = () => canvasTex(1024, 512, (g, w, h) => { g.fillStyle = "#1f4a3a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#8a5a2a"; g.lineWidth = 28; g.strokeRect(0, 0, w, h);
  g.fillStyle = "#f4f4ea"; g.font = "86px 'Lilita One'"; g.textAlign = "center"; g.fillText("Mathe", w / 2, 120); g.font = "110px 'Lilita One'"; g.fillText("7 × 8 = ?", w / 2, 280); g.font = "60px 'Lilita One'"; g.fillText("Ruhe bitte!", w / 2, 420); });
const testTex = () => canvasTex(300, 400, (g, w, h) => { g.fillStyle = "#fbfbf4"; g.fillRect(0, 0, w, h); g.fillStyle = "#241726"; g.font = "44px 'Lilita One'"; g.fillText("TEST", 24, 60);
  g.strokeStyle = "#c8d4e8"; g.lineWidth = 3; for (let y = 100; y < 380; y += 46) { g.beginPath(); g.moveTo(20, y); g.lineTo(w - 20, y); g.stroke(); }
  g.fillStyle = "#2a9a3a"; g.font = "50px 'Lilita One'"; for (let i = 0; i < 4; i++) g.fillText("✔", 220, 140 + i * 50); g.fillStyle = "#e2453c"; g.font = "80px 'Lilita One'"; g.fillText("1+", 30, 370); });
const bookTex = () => canvasTex(400, 300, (g, w, h) => { g.fillStyle = "#fbfbf4"; g.fillRect(0, 0, w, h); g.fillStyle = "#d8d8d0"; g.fillRect(w / 2 - 3, 0, 6, h);
  g.strokeStyle = "#9ab8e8"; g.lineWidth = 2; for (let y = 30; y < h; y += 26) { g.beginPath(); g.moveTo(10, y); g.lineTo(w - 10, y); g.stroke(); } g.fillStyle = "#3a5ab8"; g.font = "34px 'Lilita One'"; g.fillText("7 × 8 = 56", 30, 80); g.fillText("Hausaufgaben", 216, 80); });

const desk = (p: THREE.Object3D, x: number, z: number) => { const d = group(p, x, 0, z); box(d, 1.3, 0.05, 0.55, "#d8a868", 0, 0.64, 0); for (const sx of [-0.6, 0.6]) for (const sz of [-0.24, 0.24]) cyl(d, 0.025, 0.025, 0.62, "#8a8a94", sx, 0.31, sz, 6); return d; };
const chair = (p: THREE.Object3D, x: number, z: number) => { const c = group(p, x, 0, z); box(c, 0.5, 0.05, 0.45, "#3a7ad8", 0, 0.34, 0); box(c, 0.5, 0.45, 0.05, "#3a7ad8", 0, 0.6, -0.24); for (const sx of [-0.22, 0.22]) for (const sz of [-0.2, 0.2]) cyl(c, 0.02, 0.02, 0.34, "#8a8a94", sx, 0.17, sz, 6); return c; };

const build = () => {
  const root = new THREE.Group(); const w: any = { root };
  // ---------- Klassenzimmer (Schüler schauen Richtung Tafel bei +z, Kamera meist von vorn) ----------
  const C = group(root, CLASS.x, 0, CLASS.z);
  box(C, 14, 0.1, 14, "#c89a6a", 0, -0.05, 0).receiveShadow = true;
  box(C, 14, 4, 0.2, "#f2e6c8", 0, 2, -4.5); box(C, 0.2, 4, 14, "#eadcb8", -6.5, 2, 0); box(C, 0.2, 4, 14, "#eadcb8", 6.5, 2, 0); box(C, 14, 4, 0.2, "#f2e6c8", 0, 2, 6.5);
  for (const x of [-4.2, -1.4, 1.4, 4.2]) box(C, 2, 1.4, 0.05, T("#bfe6ff", { emissive: "#bfe6ff", emissiveIntensity: 0.6 }), x, 2.3, -4.38);
  const clock = group(C, 0, 3.4, -4.36); cyl(clock, 0.3, 0.3, 0.05, "#ffffff", 0, 0, 0, 24).rotation.x = Math.PI / 2; w.hand = box(clock, 0.03, 0.22, 0.02, "#241726", 0, 0.1, 0.04);
  for (const [x, c, tx] of [[-5.2, "#ffcc3a", "ABC"], [5.2, "#5ab0ff", "1 2 3"]] as [number, string, string][]) { const pl = box(C, 1.0, 0.7, 0.03, T("#ffffff", { map: canvasTex(256, 180, (g, ww, hh) => { g.fillStyle = c; g.fillRect(0, 0, ww, hh); g.fillStyle = "#241726"; g.font = "70px 'Lilita One'"; g.textAlign = "center"; g.fillText(tx, ww / 2, 115); }) }), x, 2.6, -4.37); void pl; }
  const board = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.2), new THREE.MeshBasicMaterial({ map: chalk() })); board.position.set(0, 2.1, 6.38); board.rotation.y = Math.PI; C.add(board);
  desk(C, 0, 0.55); chair(C, 0, -0.3); desk(C, -1.7, 0.55); chair(C, -1.7, -0.3); w.mdesk = C.children[C.children.length - 4];
  for (const [x, z] of SEATS) { desk(C, x, z + 0.55); chair(C, x, z - 0.3); }
  box(C, 1.8, 0.85, 0.8, "#a8784a", 1.5, 0.42, 5.2); // Lehrerpult
  // ---------- Schlafzimmer (Nacht) ----------
  const B = group(root, BED.x, 0, BED.z);
  box(B, 10, 0.1, 10, "#5a4a6a", 0, -0.05, 0).receiveShadow = true; box(B, 10, 4, 0.2, "#3a3a6a", 0, 2, -2.5);
  box(B, 1.6, 1.2, 0.05, T("#1a2a5a", { emissive: "#1a2a5a", emissiveIntensity: 0.6 }), -2, 2.4, -2.38); sph(B, 0.25, T("#fff8d0", { emissive: "#fff4b0", emissiveIntensity: 1.5 }), -1.7, 2.6, -2.33);
  box(B, 2.6, 0.45, 1.4, "#8a6a4a", 0, 0.22, 0); box(B, 2.5, 0.15, 1.3, "#ffffff", 0, 0.52, 0); box(B, 0.5, 0.18, 0.9, "#f4f4ff", -1.0, 0.68, 0);
  w.blanket = box(B, 1.8, 0.14, 1.36, "#ff8ab0", 0.35, 0.65, 0); w.feet = [-0.25, 0.25].map((z) => { const m = sph(B, 0.17, "#ff8ab0", 1.1, 0.7, z); m.scale.set(1, 0.8, 1); return m; });
  // ---------- Blick in die Ader im Bein ----------
  const Vn = group(root, VEIN.x, 0, VEIN.z);
  const curve = new THREE.CatmullRomCurve3([V(-12, 1, -4), V(-5, 2.2, -2), V(0, 1.6, 0), V(5, 2.4, -2), V(12, 1.2, -5)]); w.curve = curve;
  w.tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 120, 1.25, 32), T("#ff8a8a", { transparent: true, opacity: 0.35, side: THREE.DoubleSide, emissive: "#a8203a", emissiveIntensity: 0.3, depthWrite: false })); Vn.add(w.tube);
  w.cells = Array.from({ length: 70 }, (_, i) => { const r = rnd(i + 7), m = sph(Vn, 0.28, T("#d8202a", { emissive: "#8a0a10", emissiveIntensity: 0.4 }), 0, 0, 0); m.scale.set(1, 0.4, 1); m.userData = { u: r(), a: r() * 6.28, rr: r() * 0.8, sp: 0.8 + r() * 0.4, rot: r() * 3 }; return m; });
  w.pov = makePov(root, "#ff6fa8", bookTex(), 0.36, 0.27); w.povT = makePov(root, "#ff6fa8", testTex(), 0.21, 0.28);
  return w;
};

const ROOM: Env = { bg: "#f2e6c8", sky: "#fff8ea", ground: "#c89a6a", hemi: 1.7, sun: 2.2, sunC: "#fff0d8", sunDir: [-4, 7, 6] };
const NIGHT: Env = { bg: "#141a3a", sky: "#8a9ae8", ground: "#5a5a8a", hemi: 1.5, sun: 1.4, sunC: "#a8b8ff", sunDir: [-3, 5, 3] };
const BLOOD: Env = { bg: "#3a0a14", sky: "#ff8a8a", ground: "#5a1020", hemi: 1.2, sun: 1.6, sunC: "#ffd0d0", sunDir: [2, 6, 6] };
type Shot = { pos: K3[]; look: K3[]; env: Env; fov?: number; pov?: number };
const sh = (pos: K3[], look: K3[], env: Env, fov?: number, pov = 0): Shot => ({ pos, look, env, fov, pov });
const SHOTS: Shot[] = [
  sh(off(CLASS, [-2.0, 1.15, 2.0], [-1.85, 1.1, 1.6]), off(CLASS, [-1.7, 0.85, 0], [-1.6, 0.85, 0]), ROOM, 46),   // 0 Hook: Kiro im Unterricht … plötzlich sieht er es
  sh(off(CLASS, [0.45, 0.42, 2.1], [0.4, 1.05, 3.0]), off(CLASS, [0, 0.38, 0], [0, 0.8, 0]), ROOM, 46),          // 1 wippendes Bein → alle: nervös?
  sh(off(CLASS, [0, 1.25, 0.15], [0, 1.25, 0.18]), off(CLASS, [0, 0.82, 0.75], [0.05, 0.8, 0.8]), ROOM, 62, 1),   // 2 EGO: Heft auf dem Tisch, Bein wippt
  sh(off(CLASS, [-0.6, 1.5, 1.0], [0.1, 1.6, 1.4]), off(CLASS, [-0.3, 1.6, 6.2], [0.1, 1.6, 6.2]), ROOM),           // 3 Tafel + Lehrer, Gehirn müde
  sh(off(CLASS, [-0.5, 0.45, 2.0], [-0.3, 0.6, 2.4]), off(CLASS, [0, 0.45, 0]), ROOM),                             // 4 Motor
  sh(off(CLASS, [0, 1.25, 0.15], [0, 1.22, 0.2]), off(CLASS, [0, 0.95, 0.7], [0, 0.9, 0.75]), ROOM, 60, 2),       // 5 EGO: Test mit Häkchen
  sh(off(VEIN, [-6, 2.6, 6], [-1, 2.2, 5]), off(VEIN, [-2, 1.8, -1], [2, 1.8, -1]), BLOOD, 50),                  // 6 Blut langsam
  sh(off(VEIN, [1, 2.0, 3.5], [4, 2.3, 3.2]), off(VEIN, [3, 2.0, -1.5], [6, 2.0, -2]), BLOOD, 55),               // 7 Wippen pumpt
  sh(off(CLASS, [0.3, 0.3, 1.7], [0.6, 0.4, 1.9]), off(CLASS, [0, 0.32, 0]), ROOM),                          // 8 Energie
  sh(off(CLASS, [0, 2.6, 5.6], [1.5, 2.4, 5.4]), off(CLASS, [0, 0.8, -0.8]), ROOM, 52),                          // 9 Gründe
  sh(off(BED, [0.6, 2.4, 3.0], [-0.2, 2.2, 2.6]), off(BED, [0.1, 0.6, 0]), NIGHT),                                // 10 Bett: Kribbeln
  sh(off(CLASS, [0.3, 1.1, 2.4], [0.1, 1.15, 2.0]), off(CLASS, [0, 1.0, 0]), ROOM),                              // 11 Fazit
  sh(off(CLASS, [-0.85, 1.5, 4.2], [-0.85, 1.5, 3.9]), off(CLASS, [-0.85, 0.8, 0]), ROOM, 50),                        // 12 Kommentar
  sh(off(CLASS, [-0.85, 1.5, 3.9], [-1.3, 1.45, 3.5]), off(CLASS, [-0.85, 0.8, 0], [-1.5, 0.8, 0]), ROOM, 50),        // 13 Outro
];

const frame = (t: number, w: any): Frame => {
  const k = segAt(t), u = shotU(t, S[k], S[k + 1]), s = SHOTS[k]; const acts: Act[] = [], fx: FxA[] = [];
  const cam = { pos: path(s.pos, u), look: path(s.look, u), fov: s.fov ?? 44 };
  if (!s.pov && ![0, 1, 6, 7, 10, 12, 13].includes(k)) subCut(cam, t, S[k], S[k + 1], k);
  const hopEnv = droneHop(cam, t, S, k, SHOTS);
  // Mia wippt fast die ganze Zeit (Pause nur, wenn sie sich wundert)
  const calm = k === 11 && t < W(11, "Oft"); const b = calm ? 0 : bounce(t);
  if (s.pov) { cam.pos.y += b * 0.006; cam.look.y += b * 0.006; }
  w.mdesk.position.y = b * 0.006; w.hand.rotation.z = -t * 0.5;
  const kidE: Record<number, any> = { 0: "content", 1: "unbothered", 3: "bored", 4: "determined", 8: "smile", 9: "content", 11: "delighted", 12: "grin", 13: "delighted" };
  if (s.env === ROOM && !s.pov) {
    acts.push({ o: MIA, p: MIAP, s: KS, expr: kidE[k] ?? "content", opts: { mode: "sit", bounce: b, arm: k === 11 ? "up" : undefined, armK: 1 } });
    acts.push({ o: KIRO, p: KIROP, s: KS, expr: k === 0 ? (t < W(0, "plötzlich") ? "bored" : "alarmed") : k === 1 ? "puzzled" : k === 13 ? "delighted" : k === 12 ? "grin" : "smile", opts: { mode: "sit", wave: k === 13 ? Math.sin(t * 9) * 0.5 + 0.5 : undefined, bounce: k === 9 ? bounce(t + 0.4, 0.7) : 0 } });
    SEATS.forEach(([x, z, i], n) => acts.push({ o: people(i), p: V(x, 0.1, z), s: KS, expr: k === 1 ? (n % 2 ? "suspicious" : "skeptic") : k === 3 ? "sleepy" : "neutral", opts: { mode: "sit", bounce: k === 9 && n !== 1 ? bounce(t + n, 0.8) : 0 } }));
    acts.push({ o: LEHRER, p: V(-0.9, 0, 5.5), expr: k === 3 ? "deadpan" : "neutral", opts: { talk: k === 3 ? t * 8 : 0 } });
  }
  if (k === 0 && t > W(0, "plötzlich")) fx.push({ k: "bang", p: V(-1.7, 1.55, 0.1), s: 0.3 });
  if (k === 3) fx.push({ k: "zzz", p: V(0, 1.75, 0.1), s: 0.35 });
  if (k === 8) fx.push({ k: "steam", p: V(0.2, 0.7, 0.2), s: 0.35 });
  if (k === 10) { acts.push({ o: MIA, p: V(BED.x + 1.1, 0.7, 0.1), s: KS, expr: "tired", opts: { mode: "stand" }, roll: Math.PI / 2, noBlob: true }); }
  w.feet.forEach((m: THREE.Mesh, i: number) => { m.position.y = 0.7 + (k === 10 ? 0.06 * Math.abs(Math.sin(t * (9 + i * 3))) : 0); m.position.x = BED.x + 1.1 + (k === 10 ? 0.04 * Math.sin(t * 7 + i) : 0); });
  // Ader: Blut fließt langsam (Seg 6), dann gepumpt (Seg 7)
  const flow = k === 7 ? 0.16 + 0.12 * Math.max(0, Math.sin(t * 13)) : 0.035;
  w.tube.scale.setScalar(k === 7 ? 1 + 0.03 * Math.abs(Math.sin(t * 13)) : 1);
  w.cells.forEach((m: THREE.Mesh) => { const d = m.userData, tt = (d.u + t * flow * d.sp + (k === 7 ? (t - S[7]) * 0.06 : 0)) % 1, p = w.curve.getPointAt(tt), n = new THREE.Vector3(0, Math.cos(d.a), Math.sin(d.a)).multiplyScalar(d.rr);
    m.position.set(p.x + n.x, p.y + n.y, p.z + n.z); m.rotation.set(d.rot + t * 0.5, d.rot, 0); });
  placePov(w.pov, cam.pos, cam.look, t, s.pov === 1, 0.85); placePov(w.povT, cam.pos, cam.look, t, s.pov === 2, 0.9);
  react(acts, fx, ({ 11: "stars" } as Record<number, string>)[k]);
  return { cam, env: hopEnv ?? s.env, acts, fx };
};

const Bat: React.FC<{ t: number; a: number; b: number; from: number; to: number }> = ({ t, a, b, from, to }) => { const v = from + (to - from) * sm(a, b, t), col = v < 30 ? "#e2453c" : v < 60 ? "#ffcc3a" : "#3ad85a";
  return (<div style={{ display: "flex", alignItems: "center", gap: 18 }}><span style={{ fontSize: 80 }}>🧠</span>
    <div style={{ width: 360, height: 90, border: "10px solid #241726", borderRadius: 18, background: "#fff", padding: 6, boxSizing: "border-box" }}><div style={{ width: `${v}%`, height: "100%", background: col, borderRadius: 8 }} /></div></div>); };
const Hook: React.FC<{ t: number }> = ({ t }) => { const e = W(1, "Alle"); if (t >= e) return null; const p = 1 + 0.03 * Math.sin(t * 6); const out = Math.min(1, Math.max(0, (e - t) / 0.25));
  return (<div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: out, transform: `scale(${p})` }}>
    <div style={{ ...txt(104, "#ffffff"), textAlign: "center" }}>Warum <span style={{ color: "#ff6fa8" }}>wippt</span> sie<br />die ganze Zeit? 🦵</div></div>); };
const Ov: React.FC = () => { const t = useT(); return (<>
  <Hook t={t} />
  <Pop t={t} a={W(1, "nervös")} b={W(1, "Gleich")} top={420}><Box bg="#e2453c" col="#fff">😬 nervös?</Box></Pop>
  <Pop t={t} a={W(1, "Gleich")} b={S[2]} top={420}><Box>👀 gleich: der echte Grund</Box></Pop>
  <Pop t={t} a={W(3, "Gehirn")} b={S[4]} top={420}><Bat t={t} a={W(3, "Gehirn")} b={S[4]} from={70} to={12} /></Pop>
  <Pop t={t} a={S[4]} b={S[5]} top={420}><Bat t={t} a={W(4, "Motor")} b={W(4, "wach") + 0.3} from={12} to={95} /></Pop>
  <Pop t={t} a={W(4, "konzentrieren")} b={S[5]} top={620}><Box bg="#3ad85a" col="#fff">🎯 Konzentration</Box></Pop>
  <Pop t={t} a={W(5, "besser")} b={S[6]} top={420}><Box bg="#ffe14a">🧪 Zappeln → besser lösen</Box></Pop>
  <Pop t={t} a={W(6, "langsamer")} b={S[7]} top={420}><Box>🩸 Blut fließt langsamer</Box></Pop>
  <Pop t={t} a={W(7, "pumpt")} b={S[8]} top={420}><Box bg="#3ad85a" col="#fff">💪 Wippen pumpt</Box></Pop>
  <Pop t={t} a={W(8, "Energie")} b={S[9]} top={420}><Box bg="#ffe14a">🔥 verbrennt Energie</Box></Pop>
  <Pop t={t} a={W(9, "Nervosität")} b={S[10]} top={380}><Box>😬 nervös</Box></Pop>
  <Pop t={t} a={W(9, "Langeweile")} b={S[10]} top={500}><Box>🥱 Langeweile</Box></Pop>
  <Pop t={t} a={W(9, "Kälte")} b={S[10]} top={620}><Box>🥶 Kälte</Box></Pop>
  <Pop t={t} a={W(9, "Gewohnheit")} b={S[10]} top={740}><Box>🔁 Gewohnheit</Box></Pop>
  <Pop t={t} a={W(10, "Eltern")} b={S[11]} top={420}><Box bg="#5ab0ff" col="#fff">🛏️ Kribbeln? → Eltern/Arzt</Box></Pop>
  <Stamp t={t} a={W(11, "nervös")} b={S[12]} text="NICHT NERVÖS!" col="#3ad85a" />
  <Pop t={t} a={W(11, "Hochtouren")} b={S[12]} top={620}><Box bg="#ffe14a">🧠 Gehirn: <Num t={t} a={W(11, "Hochtouren")} v={100} /> %</Box></Pop>
  <Pop t={t} a={S[12]} b={S[13]} top={420}><Box>Wippst du auch? 💬</Box></Pop>
  <Pop t={t} a={S[13]} b={END} top={420}><Box bg="#e2453c" col="#fff">Folgen für mehr ➕</Box></Pop>
</>); };
export const Film: React.FC = () => <Shell build={build} frame={frame} bg="#f2e6c8"><Ov /></Shell>;
void glowMat;
