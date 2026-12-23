// Video 131 „Mauer-Mythos“ (Cartoon-Version): Mond mit Blick auf die Erde, Chinesische Mauer, Raumstation über der Erde.
import React from "react";
import * as THREE from "three";
import { Shell, makeTime, V, T, box, cyl, sph, cone, group, sign, glowMat, canvasTex, rnd, path, off, shotU, sm, cl, pop, Pop, Box, Chip, Stamp, txt, useT, Frame, Act, FxA, Env, K3, Outfit } from "../../_cartoon/kit";
import WORDS from "../assets/voice/words.json";
const { S, W, segAt, END, TOTAL } = makeTime(WORDS);
export { TOTAL };

const ASTRO: Outfit = { jacket: "#eef0f4", pants: "#eef0f4", boots: "#9aa8b8", gloves: "#9aa8b8", build: "kid", hat: "hair", hair: "#5a3420", belt: "#e2453c" };
const YANG: Outfit = { jacket: "#f4f4f4", pants: "#f4f4f4", boots: "#5a6a7a", gloves: "#5a6a7a", build: "adult", hat: "hair", hair: "#1a1a1a", belt: "#c8102e", skin: "#f5d0a8" };

const earthTex = (night: boolean) => canvasTex(2048, 1024, (g, w, h) => {
  g.fillStyle = night ? "#0a1430" : "#2a7ad8"; g.fillRect(0, 0, w, h); const r = rnd(night ? 8 : 7);
  const blobs: [number, number, number][] = []; for (let i = 0; i < 26; i++) blobs.push([r() * w, 150 + r() * (h - 300), 60 + r() * 170]);
  for (const [x, y, s] of blobs) for (let j = 0; j < 7; j++) { g.fillStyle = night ? "#121a30" : ["#5ab84a", "#7ac85a", "#c8a85a", "#a8c85a"][j % 4]; g.beginPath(); g.ellipse(x + (r() - 0.5) * s, y + (r() - 0.5) * s * 0.7, s * (0.4 + r() * 0.5), s * (0.3 + r() * 0.4), r() * 3, 0, 7); g.fill(); }
  if (night) for (let i = 0; i < 900; i++) { const [x, y, s] = blobs[i % blobs.length]; g.fillStyle = r() > 0.3 ? "#ffd86a" : "#ffffff"; g.beginPath(); g.arc(x + (r() - 0.5) * s * 1.2, y + (r() - 0.5) * s * 0.8, 1.5 + r() * 3.5, 0, 7); g.fill(); }
  else { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, 70); g.fillRect(0, h - 70, w, 70); g.globalAlpha = 0.75; for (let i = 0; i < 70; i++) { g.beginPath(); g.ellipse(r() * w, r() * h, 40 + r() * 120, 10 + r() * 30, r() * 0.5, 0, 7); g.fill(); } g.globalAlpha = 1; }
});
const stars = (p: THREE.Object3D, n: number, R: number, seed: number) => { const r = rnd(seed), pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, b = Math.acos(2 * r() - 1); pos.set([R * Math.sin(b) * Math.cos(a), R * Math.cos(b), R * Math.sin(b) * Math.sin(a)], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: "#ffffff", size: 1.6, sizeAttenuation: false, fog: false })); p.add(m); return m; };

const MOON = V(0, 0, 0), ORB = V(300, 0, 0), WALL = V(600, 0, 0);
const build = () => {
  const root = new THREE.Group(); const Wd: any = { root };
  // ---------- Mond ----------
  const M = group(root, MOON.x, 0, 0); stars(M, 1500, 250, 3);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80, 60, 60).rotateX(-Math.PI / 2), T("#b8b8b4")); { const p = ground.geometry.attributes.position; const r = rnd(2); for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 0.4) * Math.cos(p.getZ(i) * 0.3) * 0.25 + (Math.hypot(p.getX(i), p.getZ(i)) > 15 ? -1.5 : 0)); ground.geometry.computeVertexNormals(); void r; }
  ground.receiveShadow = true; M.add(ground);
  for (let i = 0; i < 16; i++) { const r = rnd(i + 20); const c = new THREE.Mesh(new THREE.TorusGeometry(0.4 + r() * 1.2, 0.12, 8, 24).rotateX(Math.PI / 2), T("#a0a09c")); c.position.set(-10 + r() * 20, 0.05, -12 + r() * 14); c.receiveShadow = true; M.add(c); }
  Wd.flag = group(M, 2.4, 0, -1.6); cyl(Wd.flag, 0.025, 0.025, 1.6, "#d8d8dc", 0, 0.8, 0, 8); box(Wd.flag, 0.7, 0.45, 0.02, "#2a7ad8", 0.36, 1.35, 0);
  Wd.lander = group(M, -3.2, 0, -2.4); box(Wd.lander, 1.2, 0.8, 1.2, T("#e8c84a", { emissive: "#5a4a00", emissiveIntensity: 0.2 }), 0, 1.1, 0); cone(Wd.lander, 0.6, 0.8, "#d8d8dc", 0, 1.9, 0, 8); for (const [x, z] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) cyl(Wd.lander, 0.04, 0.04, 1.0, "#c8ccd4", x, 0.4, z, 6);
  Wd.earth = sph(M, 8, new THREE.MeshToonMaterial({ map: earthTex(false), emissive: "#ffffff", emissiveMap: earthTex(false), emissiveIntensity: 0.35 }), 6, 14, -48); Wd.earth.castShadow = false;
  sph(M, 8.6, glowMat("#6ab8ff", 0.18), 6, 14, -48).castShadow = false;
  Wd.coin = cyl(M, 0.12, 0.12, 0.02, T("#f2c418", { emissive: "#5a4000", emissiveIntensity: 0.3 }), 0, 0, 0, 24); Wd.coin.rotation.x = Math.PI / 2;
  // Helm-Glaskugeln für Karten-Astronauten
  Wd.helm = Array.from({ length: 2 }, () => { const s = sph(root, 0.34, new THREE.MeshPhysicalMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.25, roughness: 0.05, depthWrite: false }), 0, 0, 0); s.castShadow = false; s.renderOrder = 3; return s; });
  // ---------- Umlaufbahn: Erde unten, Raumstation ----------
  const O = group(root, ORB.x, 0, 0); stars(O, 1200, 250, 5);
  Wd.big = sph(O, 70, new THREE.MeshToonMaterial({ map: earthTex(false), emissive: "#ffffff", emissiveMap: earthTex(false), emissiveIntensity: 0.12 }), 0, -84, -10); Wd.big.castShadow = false; Wd.big.receiveShadow = false;
  Wd.bigN = sph(O, 70.05, new THREE.MeshBasicMaterial({ map: earthTex(true), transparent: true, opacity: 0, toneMapped: false }), 0, -84, -10); Wd.bigN.castShadow = false;
  sph(O, 72, glowMat("#6ab8ff", 0.12), 0, -84, -10).castShadow = false;
  const iss = group(O, 0, 0, 0); Wd.iss = iss;
  const al = T("#d8dce4");
  for (const [x, l] of [[-1.2, 1.6], [0.5, 1.8], [2.2, 1.4]] as const) { const c = cyl(iss, 0.42, 0.42, l, al, x, 0, 0, 20); c.rotation.z = Math.PI / 2; }
  box(iss, 8, 0.15, 0.15, "#9aa8b8", 0.5, 0.5, -0.7);
  for (const x of [-3, -2.2, 3.2, 4.0]) for (const z of [-1, 1]) box(iss, 0.7, 0.03, 1.6, T("#2a4aa8", { emissive: "#1a2a6a", emissiveIntensity: 0.4 }), x, 0.5, z * 1.0 - 0.7);
  
  // ---------- Mauer auf den Bergen ----------
  const Wl = group(root, WALL.x, 0, 0);
  const terr = new THREE.Mesh(new THREE.PlaneGeometry(160, 160, 120, 120).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ vertexColors: true }));
  const H = (x: number, z: number) => Math.sin(x * 0.12) * 2.6 + Math.cos(z * 0.1 + x * 0.05) * 2.2 + Math.sin(x * 0.31 + z * 0.23) * 0.8;
  { const p = terr.geometry.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const y = H(p.getX(i), p.getZ(i)); p.setY(i, y); const col = new THREE.Color(y > 2 ? "#8a8a5a" : "#6a9a4a").lerp(new THREE.Color("#a89a6a"), cl((y + 3) / 9)); c.set([col.r, col.g, col.b], i * 3); }
    terr.geometry.setAttribute("color", new THREE.BufferAttribute(c, 3)); terr.geometry.computeVertexNormals(); terr.receiveShadow = true; Wl.add(terr); }
  const wallM = T("#b8a888"), pts: THREE.Vector3[] = []; for (let i = 0; i <= 120; i++) { const x = -60 + i, z = Math.sin(i * 0.09) * 9 + Math.sin(i * 0.23) * 3; pts.push(V(x, H(x, z), z)); }
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], m = a.clone().lerp(b, 0.5), len = a.distanceTo(b);
    const seg = box(Wl, len + 0.05, 0.8, 0.6, wallM, m.x, m.y + 0.4, m.z); seg.lookAt(b.x, m.y + 0.4, b.z); seg.rotateY(Math.PI / 2);
    if (i % 2 === 0) { const c = box(Wl, 0.18, 0.2, 0.62, wallM, m.x, m.y + 0.9, m.z); c.rotation.copy(seg.rotation); }
    if (i % 14 === 7) box(Wl, 1.3, 1.8, 1.3, "#a89878", m.x, m.y + 0.9, m.z); }
  Wd.wallPts = pts;
  for (let i = 0; i < 30; i++) { const r = rnd(i + 70); const x = -50 + r() * 100, z = -30 + r() * 50; if (Math.abs(z - Math.sin((x + 60) * 0.09) * 9) < 3) continue; const tr = group(Wl, x, H(x, z), z); cyl(tr, 0.08, 0.12, 0.8, "#6a4a2a", 0, 0.4, 0, 6); sph(tr, 0.55, "#3a7a3a", 0, 1.1, 0); }
  // Gewächshäuser (weiße Felder) für Satz 12 – auf der Orbit-Erde als helle Flecken
  Wd.green = group(O, 0, 0, 0); for (let i = 0; i < 40; i++) { const r = rnd(i + 900); box(Wd.green, 1.2, 0.05, 0.6, T("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.5 }), -8 + (i % 8) * 1.4 + r() * 0.2, -13.95, -6 - Math.floor(i / 8) * 0.8).castShadow = false; }
  return Wd;
};

const SPACE: Env = { bg: "#02030a", sky: "#c8d8ff", ground: "#5a5a5a", hemi: 1.3, sun: 3.0, sunC: "#ffffff", sunDir: [6, 5, 6] };
const DAY: Env = { bg: "#9ad4ff", sky: "#eaf6ff", ground: "#8a9a5a", hemi: 1.5, sun: 2.6, sunC: "#fff0d8", fog: 0.012 };
type Shot = { pos: K3[]; look: K3[]; env: Env; fov?: number };
const sh = (pos: K3[], look: K3[], env = SPACE, fov?: number): Shot => ({ pos, look, env, fov });
const DUM = V(0.4, 0, 1.2), DUO = V(300.5, 0.42, 0);
const wp = (i: number): K3 => { const x = -60 + i, z = Math.sin(i * 0.09) * 9 + Math.sin(i * 0.23) * 3; const y = Math.sin(x * 0.12) * 2.6 + Math.cos(z * 0.1 + x * 0.05) * 2.2 + Math.sin(x * 0.31 + z * 0.23) * 0.8; return [WALL.x + x, y, z]; };
const WP = wp(60);
const SHOTS: Shot[] = [
  sh(off(MOON, [-0.6, 1.5, 4.4], [-0.1, 1.5, 3.9]), off(MOON, [2, 2.6, -12], [2.4, 2.8, -12]), SPACE, 55),                 // 0 Mythos-Check: Blick zur Erde
  sh(off(MOON, [1.2, 2.0, 3.0], [1.6, 3.0, 1.0]), off(MOON, [6, 14, -48])),                              // 1 Mythos
  sh(off(MOON, [2.4, 1.5, 4.4], [1.8, 1.4, 3.8]), off(MOON, [0.4, 1.0, 1.2])),                           // 2 stimmt das?
  sh(off(ORB, [9, 4, 16], [6, 2.5, 11]), off(ORB, [0.5, 0, 0])),                                            // 3 gleich: aus dem All
  sh([[WALL.x - 30, 22, 30], [WALL.x - 4, 9, 14]], [[WALL.x - 10, 0, 0], WP], DAY),                          // 4 Mauer lang/schmal
  sh([[WP[0] + 1.5, WP[1] + 3, WP[2] + 3], [WP[0] + 1, WP[1] + 18, WP[2] + 2]], [[WP[0], WP[1] + 0.8, WP[2]], WP], DAY), // 5 breit zählt
  sh(off(MOON, [2.0, 1.4, 4.6], [1.6, 1.4, 4.0]), off(MOON, [0.4, 1.1, 1.2], [1.5, 2.5, -10]), SPACE, 50),               // 6 Münze am Arm
  sh(off(MOON, [1.0, 3, -10], [2.5, 6, -22]), off(MOON, [6, 14, -48])),                                  // 7 Länder nur Flecken
  sh(off(ORB, [5, 2.4, 6], [3, 1.8, 4.2]), off(ORB, [0.5, 1.0, 0])),                                   // 8 Raumstation
  sh([[WALL.x - 10, 70, 30], [WALL.x - 4, 55, 20]], [WP], { ...DAY, fog: 0.002 }),               // 9 kaum zu sehen
  sh(off(ORB, [2.2, 1.6, 3.4], [1.8, 1.5, 3.0]), off(ORB, [0.5, 1.0, 0])),                               // 10 Haar aus 5 km
  sh(off(ORB, [-0.8, 1.6, 3.8], [-0.4, 1.5, 3.4]), off(ORB, [0.1, 1.1, 0])),                            // 11 Yang Liwei
  sh(off(ORB, [0, 34, 46], [0, 26, 34]), off(ORB, [0, -40, -10])),                              // 12 Lichter / Gewächshäuser
  sh(off(MOON, [-0.6, 1.7, 4.2], [0.6, 1.6, 3.8]), off(MOON, [0.4, 1.0, 1.2])),                          // 13 FALSCH
  sh(off(MOON, [1.6, 1.4, 4.0], [1.4, 1.35, 3.6]), off(MOON, [0.4, 0.95, 1.2])),                         // 14 Kommentar
  sh(off(MOON, [1.4, 1.35, 3.6], [-0.6, 1.7, 4.2]), off(MOON, [0.4, 0.95, 1.2], [3, 5, -30])),          // 15 Outro → Start
];

const frame = (t: number, w: any): Frame => {
  const k = segAt(t), u = shotU(t, S[k], S[k + 1]), s = SHOTS[k]; const acts: Act[] = [], fx: FxA[] = [];
  w.earth.rotation.y = t * 0.05; w.big.rotation.y = t * 0.01; w.bigN.rotation.y = t * 0.01;
  const night = k === 12 ? sm(S[12], S[12] + 0.8, t) * (t < W(12, "Tagsüber") ? 1 : 1 - sm(W(12, "Tagsüber"), W(12, "Tagsüber") + 0.5, t)) : 0;
  (w.bigN.material as THREE.MeshBasicMaterial).opacity = night; w.green.visible = k === 12 && t > W(12, "Tagsüber");
  w.helm.forEach((h: THREE.Mesh) => (h.visible = false));
  const astro = (o: Outfit, p: THREE.Vector3, expr: any, opts: any, i: number, s2 = 1) => { acts.push({ o, p, expr, opts, s: s2 }); const h = w.helm[i]; h.visible = true; h.position.copy(p).add(V(0, (o.build === "kid" ? 1.13 : 1.45) * s2, 0)); h.scale.setScalar(s2 * (o.build === "kid" ? 1 : 0.9)); };
  w.coin.visible = false;
  if (s.env === SPACE && s.pos[0][0] < 100) { // Mond
    let expr: any = "awe", opts: any = { arm: "chest" }, p = DUM.clone(), yaw: number | undefined;
    if (k === 0 || k === 1) { expr = "awe"; yaw = Math.PI * 0.95; }
    if (k === 2) { expr = "puzzled"; fx.push({ k: "q", p: p.clone().add(V(0.4, 1.9, 0)), s: 0.35 * pop(t, S[2] + 0.2) }); }
    if (k === 6) { expr = "thinking"; opts = { arm: "reach", armK: 1 }; w.coin.visible = true; w.coin.position.copy(p).add(V(0.38, 1.0, 0.25)); }
    if (k === 13) expr = "smug"; if (k === 14) { expr = "thinking"; fx.push({ k: "q", p: p.clone().add(V(0.4, 1.9, 0)), s: 0.35 * pop(t, S[14] + 0.3) }); }
    if (k === 15) { expr = "delighted"; opts = { wave: Math.sin(t * 9) * 0.5 + 0.5 }; }
    if (k !== 7) { astro(ASTRO, p, expr, opts, 0); if (yaw !== undefined) acts[acts.length - 1].yaw = yaw; }
  }
  if (s.env === SPACE && s.pos[0][0] > 100) { // Raumstation
    const fl = Math.sin(t * 1.3) * 0.04;
    if (k === 8 || k === 10) astro(ASTRO, DUO.clone().add(V(0, fl, 0)), k === 10 ? "skeptic" : k === 9 ? "puzzled" : "delighted", k === 10 ? { prop: "magnifier", reach: 0.8 } : { arm: k === 8 ? "up" : "chest", armK: 1 }, 0);
    if (k === 11) { astro(YANG, V(299.7, 0.42 + fl, 0), "neutral", { arm: "chest" }, 1); astro(ASTRO, V(300.7, 0.42 - fl, 0.2), "awe", {}, 0); }
    
  }
  if (k === 5) { const p = V(...WP).add(V(0, 0.8, 0)); acts.push({ o: { ...ASTRO, jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", gloves: undefined, belt: null }, p, expr: "delighted", opts: { arm: "up", armK: 1 }, s: 0.5 }); }
  return { cam: { pos: path(s.pos, u), look: path(s.look, u), fov: s.fov ?? 44 }, env: s.env, acts, fx };
};

const Ov: React.FC = () => { const t = useT(); return (<>
  <Pop t={t} a={S[0]} b={S[1]} top={250}><Box bg="#ffe14a" size={90}>MYTHOS-CHECK 🔍</Box></Pop>
  <Pop t={t} a={S[1]} b={S[2]} top={250}><div style={txt(84, "#ffffff")}>„Die <span style={{ color: "#ffe14a" }}>Chinesische Mauer</span><br />sieht man vom Mond!“ 🌕</div></Pop>
  <Pop t={t} a={S[2]} b={S[3]} top={300}><div style={txt(110, "#ffe14a")}>Stimmt das? 🤔</div></Pop>
  <Pop t={t} a={S[3]} b={S[4]} top={300} rot={2}><div style={txt(84)}>Gleich: wir schauen<br /><span style={{ color: "#6ad8ff" }}>selbst</span> nach 👀</div></Pop>
  <Pop t={t} a={W(4, "zwanzigtausend")} b={W(4, "Aber")} top={300}><Box>📏 20.000 km lang</Box></Pop>
  <Pop t={t} a={W(4, "sechs")} b={S[5] + 1.5} top={300}><Box bg="#e2453c" col="#fff">↔️ nur 6 m breit</Box></Pop>
  <Pop t={t} a={W(5, "breit")} b={S[6]} top={300}><div style={txt(100, "#ffe14a")}>Breite zählt!</div></Pop>
  <Pop t={t} a={W(6, "dreihundertvierundachtzigtausend")} b={W(6, "Von")} top={300}><Box>🌕 384.000 km weg</Box></Pop>
  <Pop t={t} a={W(6, "Münze")} b={S[7]} top={300}><div style={txt(110, "#ffe14a")}>Erde = 🪙</div></Pop>
  <Pop t={t} a={W(7, "Keine")} b={S[8]} top={300}><div style={txt(110, "#ff5a3a")}>Keine Chance ❌</div></Pop>
  <Pop t={t} a={W(8, "vierhundert")} b={S[9]} top={300}><Box>🛰️ 400 km hoch</Box></Pop>
  <Pop t={t} a={W(9, "Farbe")} b={S[10]} top={300}><Box bg="#a89a6a" col="#fff">gleiche Farbe wie die Berge</Box></Pop>
  <Pop t={t} a={W(10, "Haar")} b={S[11]} top={300}><Box>🔍 1 Haar aus 5 km</Box></Pop>
  <Pop t={t} a={W(11, "Ich")} b={S[12]} top={280}><Box>„Ich habe die Mauer<br />nicht gesehen.“<div style={{ fontSize: 40, marginTop: 8, color: "#c8102e" }}>Yang Liwei, 2003</div></Box></Pop>
  <Pop t={t} a={W(12, "Nachts")} b={W(12, "Tagsüber")} top={300}><Box bg="#0a1430" col="#ffd86a">🌃 Lichter der Städte</Box></Pop>
  <Pop t={t} a={W(12, "Tagsüber")} b={S[13]} top={300}><Box>🏠 Felder aus Gewächshäusern</Box></Pop>
  <Stamp t={t} a={W(13, "falsch")} b={S[14]} text="FALSCH" col="#e2453c" />
  <Pop t={t} a={S[14]} b={S[15]} top={250}><Box>Hättest du das<br />gedacht? 💬</Box></Pop>
  <Pop t={t} a={S[15]} b={END} top={260}><Box bg="#e2453c" col="#fff">Folgen für mehr ➕</Box></Pop>
</>); };
export const Film: React.FC = () => <Shell build={build} frame={frame} bg="#02030a"><Ov /></Shell>;
void cone; void glowMat; void sign; void Chip; void cl;
