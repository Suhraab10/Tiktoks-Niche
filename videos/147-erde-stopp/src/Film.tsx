// Video 147 „Was wäre, wenn die Erde aufhört, sich zu drehen?“: realistische Erde dreht sich und stoppt abrupt (Wolken drehen weiter)
// → 1.600 km/h am Äquator → Stopp: Autos, Häuser, Bäume, Menschen fliegen nach Osten (Kamera fliegt mit) → Riesenwelle → Sturm
// (Ego: Laterne festhalten) → 1 Tag = 1 Jahr → heiß/eiskalt (Ego: Thermometer) → Wasser zu den Polen, Ring-Kontinent
// → Magnetfeld schwächer → zum Glück nie plötzlich → Kommentar → Outro.
import React, { useEffect, useState } from "react";
import { staticFile, delayRender, continueRender } from "remotion";
import * as THREE from "three";
import { Shell, makeTime, subCut, Num, droneHop, react, V, T, box, cyl, sph, cone, group, glowMat, canvasTex, rnd, path, off, shotU, sm, cl, pop, Pop, Box, Stamp, txt, useT, KIRO, people, Frame, Act, FxA, Env, K3, makePov, placePov } from "../../_cartoon/kit";
import WORDS from "../assets/voice/words.json";
const { S, W, segAt, END, TOTAL } = makeTime(WORDS);
export { TOTAL };

// Echte Erdtexturen (three.js-Beispiele) vor dem Start laden
const TEX: Record<string, THREE.Texture> = {};
const texP = Promise.all([["atmos", "earth_atmos_2048.jpg", 1], ["clouds", "earth_clouds_1024.png", 1], ["normal", "earth_normal_2048.jpg", 0]].map(([k, f, c]) =>
  new THREE.TextureLoader().loadAsync(staticFile(f as string)).then((t) => { if (c) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; TEX[k as string] = t; })));
// Erde ohne Fliehkraft: Meere am Äquator laufen leer (Land), Polgebiete laufen voll (Wasser)
const shiftTex = () => { const im = TEX.atmos.image as HTMLImageElement, c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d")!; g.drawImage(im, 0, 0);
  const D = g.getImageData(0, 0, c.width, c.height), d = D.data;
  for (let y = 0; y < c.height; y++) { const lat = 90 - (y / c.height) * 180; for (let x = 0; x < c.width; x++) { const o = (y * c.width + x) * 4, r = d[o], gg = d[o + 1], b = d[o + 2], sea = b > r + 12 && b > gg;
    const n = ((x * 7 + y * 13) % 23) / 23;
    if (sea && Math.abs(lat) < 42) { d[o] = 150 + n * 40; d[o + 1] = 126 + n * 30; d[o + 2] = 84; } else if (!sea && Math.abs(lat) > 52 && Math.abs(lat) < 80) { d[o] = 14; d[o + 1] = 40; d[o + 2] = 92; } } }
  g.putImageData(D, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const thermo = (hot: boolean) => canvasTex(160, 400, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#f4f4f8"; g.beginPath(); g.roundRect(50, 10, 60, 320, 30); g.fill(); g.beginPath(); g.arc(80, 340, 50, 0, 7); g.fill();
  g.fillStyle = hot ? "#e2453c" : "#3a8ae8"; g.beginPath(); g.arc(80, 340, 38, 0, 7); g.fill(); g.fillRect(66, hot ? 30 : 270, 28, hot ? 300 : 60); g.fillStyle = "#241726"; g.font = "44px 'Lilita One'"; g.textAlign = "center"; g.fillText(hot ? "🔥" : "❄️", 80, 60 + (hot ? 0 : 200)); });

const SPACE = V(0, 0, -400), CITY = V(0, 0, 0), DES = V(0, 0, 400), ICE = V(0, 0, 900);
const R_E = 5, W0 = 0.9;
const tStop = () => S[0] + (S[1] - S[0]) * 0.55;
const spin = (t: number) => (t < tStop() ? W0 * t : W0 * tStop() + 0.04 * Math.sin((t - tStop()) * 18) * Math.exp(-(t - tStop()) * 5)); // harter Stopp mit Nachwackeln
const T0 = () => W(3, "fliegt"); // alles hebt ab

const build = () => {
  const root = new THREE.Group(); const w: any = { root };
  // ---------- Weltall: realistische Erde ----------
  const Sp = group(root, SPACE.x, SPACE.y, SPACE.z);
  { const r = rnd(3), n = 2500, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = r() * 6.28, b = Math.acos(2 * r() - 1); pos.set([250 * Math.sin(b) * Math.cos(a), 250 * Math.cos(b), 250 * Math.sin(b) * Math.sin(a)], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); Sp.add(new THREE.Points(g, new THREE.PointsMaterial({ color: "#ffffff", size: 1.4, sizeAttenuation: false, fog: false }))); }
  w.tilt = group(Sp, 0, 0, 0); w.tilt.rotation.z = 0.41;
  w.earth = new THREE.Mesh(new THREE.SphereGeometry(R_E, 128, 96), new THREE.MeshStandardMaterial({ map: TEX.atmos, normalMap: TEX.normal, roughness: 0.75, metalness: 0 })); w.tilt.add(w.earth);
  w.shift = new THREE.Mesh(new THREE.SphereGeometry(R_E + 0.01, 128, 96), new THREE.MeshStandardMaterial({ map: shiftTex(), roughness: 0.8, transparent: true, opacity: 0 })); w.earth.add(w.shift);
  w.clouds = new THREE.Mesh(new THREE.SphereGeometry(R_E + 0.06, 128, 96), new THREE.MeshStandardMaterial({ map: TEX.clouds, transparent: true, opacity: 0.85, depthWrite: false, roughness: 1 })); w.tilt.add(w.clouds);
  w.atm = new THREE.Mesh(new THREE.SphereGeometry(R_E * 1.07, 96, 64), new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    vertexShader: "varying vec3 n;varying vec3 v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}",
    fragmentShader: "varying vec3 n;varying vec3 v;void main(){float f=pow(1.-max(dot(n,v),0.),3.);gl_FragColor=vec4(0.35,0.65,1.,1.)*f*1.8;}" })); Sp.add(w.atm);
  w.equator = new THREE.Mesh(new THREE.TorusGeometry(R_E + 0.08, 0.05, 8, 160), glowMat("#ffe14a", 0.9)); w.equator.rotation.x = Math.PI / 2; w.tilt.add(w.equator);
  // Magnetfeldlinien (Dipol r = L·cos²λ) + Sonnenwind-Teilchen
  w.field = Array.from({ length: 10 }, (_, i) => { const L = 8 + (i % 5) * 2.2, a = (i / 10) * Math.PI * 2, pts: THREE.Vector3[] = [];
    for (let j = 0; j <= 60; j++) { const lam = -1.2 + (2.4 * j) / 60, r = L * Math.cos(lam) ** 2; if (r < R_E) continue; pts.push(V(r * Math.cos(lam) * Math.cos(a), r * Math.sin(lam), r * Math.cos(lam) * Math.sin(a))); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.05, 6), glowMat("#6ae8ff", 0.6)); w.tilt.add(m); return m; });
  w.wind = Array.from({ length: 60 }, (_, i) => { const m = sph(Sp, 0.08, glowMat("#ffd27a", 0.9), 0, 0, 0); m.castShadow = false; m.userData = { y: (rnd(i + 5)() - 0.5) * 16, z: (rnd(i + 9)() - 0.5) * 16, o: rnd(i + 2)() }; return m; });
  // ---------- Stadt-Straße (lang, damit die Kamera mitfliegen kann) ----------
  const C = group(root, CITY.x, 0, CITY.z);
  box(C, 900, 0.2, 80, "#6ab84a", 300, -0.1, 0).receiveShadow = true; box(C, 900, 0.03, 4, "#4a4a54", 300, 0.01, 0).receiveShadow = true;
  for (let i = 0; i < 260; i++) box(C, 1.2, 0.04, 0.14, "#ffffff", -40 + i * 3.4, 0.03, 0).castShadow = false;
  const r = rnd(11), loose: { o: THREE.Object3D; p: THREE.Vector3; v: THREE.Vector3; s: THREE.Vector3; d: number }[] = [];
  const add = (o: THREE.Object3D, heavy: number) => { loose.push({ o, p: o.position.clone(), v: V(17 + r() * 8 - heavy * 3, 3 + r() * 5 - heavy * 1.5, (r() - 0.5) * 3), s: V((r() - 0.5) * 4, (r() - 0.5) * 3, (r() - 0.5) * 4), d: r() * 0.25 }); };
  const COLS = ["#e2453c", "#ffcc3a", "#5ab0ff", "#f28a3a", "#9a6ad8", "#3ad8a0", "#f4f1ea"];
  for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1, x = -24 + Math.floor(i / 2) * 9 + r() * 2; const h = group(C, x, 0, side * (7 + r() * 2)); const hw = 3 + r() * 1.5, hh = 2.4 + r() * 1.6;
    box(h, hw, hh, 3.2, COLS[i % COLS.length], 0, hh / 2, 0); const rf = cone(h, hw * 0.78, 1.6, "#8a3a2a", 0, hh + 0.8, 0, 4); rf.rotation.y = Math.PI / 4;
    for (const wx of [-0.7, 0.7]) box(h, 0.6, 0.6, 0.05, T("#bfe6ff", { emissive: "#6ab8ff", emissiveIntensity: 0.3 }), wx * hw * 0.4, hh * 0.6, side * -1.62); add(h, 1); }
  for (let i = 0; i < 40; i++) { const x = -26 + i * 6 + r() * 3, z = (i % 2 ? 1 : -1) * (3.4 + r() * 1.2); const tr = group(C, x, 0, z); cyl(tr, 0.14, 0.2, 1.5, "#7a4a24", 0, 0.75, 0, 8); sph(tr, 0.9, "#3a9a3a", 0, 1.9, 0); add(tr, 0.4); }
  for (let i = 0; i < 22; i++) { const x = -20 + i * 11 + r() * 4, z = i % 2 ? 0.9 : -0.9; const car = group(C, x, 0, z); box(car, 2.0, 0.6, 1.0, COLS[(i + 3) % COLS.length], 0, 0.45, 0); box(car, 1.1, 0.5, 0.9, T("#bfe6ff", { emissive: "#6ab8ff", emissiveIntensity: 0.2 }), -0.1, 0.95, 0);
    for (const [wx, wz] of [[-0.65, 0.5], [0.65, 0.5], [-0.65, -0.5], [0.65, -0.5]]) { const wh = cyl(car, 0.22, 0.22, 0.14, "#202024", wx, 0.22, wz, 12); wh.rotation.x = Math.PI / 2; } add(car, 0); }
  w.loose = loose;
  w.post = group(C, 2.2, 0, 2.3); cyl(w.post, 0.07, 0.09, 3.6, "#3a3a44", 0, 1.8, 0, 10); sph(w.post, 0.25, T("#fff4b0", { emissive: "#ffe060", emissiveIntensity: 1.2 }), 0, 3.7, 0);
  w.dust = Array.from({ length: 90 }, (_, i) => { const m = box(C, 0.5 + rnd(i)() * 1.4, 0.03, 0.03, glowMat("#ffffff", 0.5), 0, 0, 0); m.castShadow = false; return m; });
  // Riesenwelle
  w.wave = group(C, -60, 0, 0); { const m = box(w.wave, 12, 26, 160, new THREE.MeshStandardMaterial({ color: "#1a6ac8", roughness: 0.2, metalness: 0.1, emissive: "#0a2a5a", emissiveIntensity: 0.4 }), 0, 13, 0); m.rotation.z = -0.25;
    box(w.wave, 5, 3, 162, new THREE.MeshStandardMaterial({ color: "#f4fbff", roughness: 0.7 }), 3.5, 26, 0).rotation.z = -0.25; }
  // ---------- Tagseite (Wüste) / Nachtseite (Eis) ----------
  const D = group(root, DES.x, 0, DES.z); box(D, 200, 0.2, 200, "#e8b860", 0, -0.1, 0).receiveShadow = true; sph(D, 6, T("#fff4b0", { emissive: "#ffd040", emissiveIntensity: 1.6 }), -20, 30, -90).castShadow = false;
  for (let i = 0; i < 8; i++) { const x = -12 + rnd(i + 40)() * 24, z = -6 - rnd(i + 41)() * 14; const c = group(D, x, 0, z); cyl(c, 0.25, 0.3, 1.8, "#4a8a3a", 0, 0.9, 0, 8); }
  const I = group(root, ICE.x, 0, ICE.z); box(I, 200, 0.2, 200, "#eaf4ff", 0, -0.1, 0).receiveShadow = true;
  for (let i = 0; i < 10; i++) box(I, 1 + rnd(i + 60)() * 2, 0.6 + rnd(i + 61)() * 2, 1 + rnd(i + 62)() * 2, "#f4fbff", -14 + rnd(i + 63)() * 28, 0.4, -6 - rnd(i + 64)() * 14);
  { const n = 900, pos = new Float32Array(n * 3), rr = rnd(77); for (let i = 0; i < n; i++) { const a = rr() * 6.28, b = Math.acos(rr()); pos.set([150 * Math.sin(b) * Math.cos(a), 150 * Math.cos(b), 150 * Math.sin(b) * Math.sin(a)], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); I.add(new THREE.Points(g, new THREE.PointsMaterial({ color: "#ffffff", size: 1.4, sizeAttenuation: false, fog: false }))); }
  w.pov = makePov(root, "#a8d8f8"); w.povH = makePov(root, "#a8d8f8", thermo(true), 0.12, 0.3); w.povC = makePov(root, "#a8d8f8", thermo(false), 0.12, 0.3);
  for (const p of [w.povH, w.povC]) (p.held!.material as THREE.MeshBasicMaterial).transparent = true;
  return w;
};

const SPC: Env = { bg: "#000004", sky: "#8aa8ff", ground: "#101018", hemi: 0.3, sun: 3.4, sunC: "#ffffff", sunDir: [-8, 3, 6], exp: 1.3 };
const DAYC: Env = { bg: "#8ad0ff", sky: "#eaf6ff", ground: "#6ab84a", hemi: 1.5, sun: 2.6, sunC: "#fff0d8", fog: 0.006, sunDir: [3, 8, 5] };
const STORM: Env = { bg: "#6a7480", sky: "#b8c0c8", ground: "#5a6a4a", hemi: 1.2, sun: 1.2, sunC: "#e0e4e8", fog: 0.03, sunDir: [3, 8, 5] };
const HOT: Env = { bg: "#ffb050", sky: "#fff0c0", ground: "#e8b860", hemi: 1.5, sun: 3.4, sunC: "#ffe0a0", fog: 0.012, sunDir: [-3, 6, -4] };
const WAVE: Env = { bg: "#7a8a9a", sky: "#c8d0d8", ground: "#5a6a4a", hemi: 1.3, sun: 1.8, sunC: "#e0e4e8", fog: 0.006, sunDir: [3, 8, 5] };
const COLD: Env = { bg: "#04081a", sky: "#4a6ab8", ground: "#eaf4ff", hemi: 0.7, sun: 0.4, sunC: "#a8c0ff", sunDir: [3, 6, 4] };
type Shot = { pos: K3[]; look: K3[]; env: Env; fov?: number; pov?: number };
const sh = (pos: K3[], look: K3[], env: Env, fov?: number, pov = 0): Shot => ({ pos, look, env, fov, pov });
const SHOTS: Shot[] = [
  sh(off(SPACE, [0, 2, 31], [3, 1.5, 27]), off(SPACE, [0, 0, 0]), SPC),                                                   // 0 Hook: Erde dreht sich … STOPP
  sh(off(CITY, [-3, 1.6, 7.5], [-1.5, 1.5, 6.5]), off(CITY, [1.6, 1.2, 1.5], [2.0, 1.3, 1.6]), DAYC),                       // 1 Teaser: Kiro an der Laterne
  sh(off(SPACE, [12, 2, 25], [-12, 2.5, 25]), off(SPACE, [0, 0, 0]), SPC),                                                   // 2 Äquator 1.600 km/h
  sh(off(CITY, [-14, 9, 24], [-11, 8, 22]), off(CITY, [6, 1, 0], [9, 2, 0]), DAYC),                                               // 3 Stopp: alles hebt ab
  sh(off(CITY, [0, 2.5, 13], [0, 2.5, 13]), off(CITY, [0, 2, 0]), DAYC, 50),                                               // 4 Kamera fliegt mit (überschrieben)
  sh(off(CITY, [48, 4, 30], [44, 5, 28]), off(CITY, [0, 10, 0], [8, 12, 0]), WAVE),                                     // 5 Welle rollt heran
  sh(off(CITY, [2.6, 1.7, 3.4], [2.7, 1.7, 3.3]), off(CITY, [6, 1.6, 0], [7, 1.4, 0.4]), STORM, 60, 1),                    // 6 EGO: an der Laterne festhalten
  sh(off(CITY, [4, 1.3, 8], [-1, 1.6, 7]), off(CITY, [2.2, 1.0, 2.3]), DAYC),                                              // 7 du überlebst – was dann?
  sh(off(SPACE, [-20, 3, 20], [-3, 5, 27]), off(SPACE, [0, 0, 0]), SPC),                                                   // 8 ein Tag = ein Jahr
  sh(off(DES, [0.2, 1.6, 3], [0.2, 1.6, 2.9]), off(DES, [0, 1.3, 0], [-1, 2.5, -4]), HOT, 55, 2),                          // 9 EGO: Thermometer (heiß → kalt)
  sh(off(SPACE, [0, 22, 17], [0, 17, 21]), off(SPACE, [0, 0, 0]), SPC),                                                    // 10 Wasser zu den Polen
  sh(off(SPACE, [15, 1, 20], [19, 0, 12]), off(SPACE, [0, 0, 0]), SPC),                                                     // 11 Ring-Kontinent
  sh(off(SPACE, [-6, 5, 30], [6, 3, 28]), off(SPACE, [0, 0, 0]), SPC),                                                     // 12 Magnetfeld
  sh(off(SPACE, [0, 1, 27], [0, 1, 24]), off(SPACE, [0, 0, 0]), SPC),                                                      // 13 zum Glück
  sh(off(CITY, [-1.2, 1.5, 6.6], [-0.6, 1.45, 6.0]), off(CITY, [1.8, 1.1, 2.2]), DAYC),                                    // 14 Kommentar
  sh(off(CITY, [-0.6, 1.45, 6.0], [-3, 1.6, 7.5]), off(CITY, [1.8, 1.1, 2.2], [1.6, 1.2, 1.5]), DAYC),                    // 15 Outro
];

const frame = (t: number, w: any): Frame => {
  const k = segAt(t), u = shotU(t, S[k], S[k + 1]), s = SHOTS[k]; const acts: Act[] = [], fx: FxA[] = [];
  const cam = { pos: path(s.pos, u), look: path(s.look, u), fov: s.fov ?? 44 };
  const t0 = T0();
  if (k === 4) { const x = 4 + 19 * (t - t0); cam.pos.set(x - 3, 3.8 + Math.sin(t * 2) * 0.3, 21); cam.look.set(x + 3, 2.5, 0); } // Drohne fliegt mit den Trümmern
  if (k === 9 && t > W(9, "Nachtseite") - 0.1) { cam.pos.add(V(0, 0, ICE.z - DES.z)); cam.look.add(V(0, 0, ICE.z - DES.z)); }
  if (!s.pov && ![0, 3, 4, 5, 13, 15].includes(k)) subCut(cam, t, S[k], S[k + 1], k);
  const hopEnv = k === 4 ? undefined : droneHop(cam, t, S, k, SHOTS);
  // Kamera-Ruck beim Stopp
  const jolt = (a: number) => (t > a && t < a + 0.6 ? Math.exp(-(t - a) * 6) * 0.35 : 0); const j = jolt(tStop()) + jolt(t0);
  if (j) { cam.pos.add(V(Math.sin(t * 90) * j, Math.cos(t * 77) * j, 0)); }
  // Erde: dreht sich, stoppt; Wolken (die Luft) drehen weiter und bremsen langsam ab
  const after = k >= 13 ? 0.15 * (t - S[13]) : 0;
  w.earth.rotation.y = spin(t) + after; const ts = tStop(); w.clouds.rotation.y = t < ts ? W0 * t * 1.02 : W0 * ts + (W0 / 0.6) * (1 - Math.exp(-(t - ts) * 0.6)) + after;
  w.equator.visible = k === 2; (w.equator.material as THREE.MeshBasicMaterial).opacity = 0.6 + 0.3 * Math.sin(t * 8);
  (w.shift.material as THREE.MeshStandardMaterial).opacity = k < 10 || k >= 13 ? 0 : k === 10 ? sm(S[10] + 0.4, S[11], t) : 1;
  const fieldO = k === 12 ? 0.75 * (1 - 0.8 * sm(W(12, "schwächer"), W(12, "Strahlung"), t)) : 0;
  w.field.forEach((m: THREE.Mesh) => { m.visible = fieldO > 0; (m.material as THREE.MeshBasicMaterial).opacity = fieldO * (0.7 + 0.3 * Math.sin(t * 4)); });
  w.wind.forEach((m: THREE.Mesh) => { const d = m.userData, x = -40 + ((t * 9 + d.o * 40) % 40); m.visible = k === 12; const r = Math.hypot(d.y, d.z), hit = fieldO > 0.3 && x > -12 && r < 9; m.position.set(hit ? -12 : x, d.y, d.z); });
  // Stadt: vor dem Stopp fahren die Autos; danach fliegt alles mit ~20 m/s nach Osten (Bogen + Drehung)
  const flying = k >= 3 && k <= 7 && t > t0;
  w.loose.forEach((l: any) => { const dt = flying ? Math.max(0, t - t0 - l.d) : 0;
    l.o.position.set(l.p.x + l.v.x * dt, l.p.y + (1.5 + l.v.y * 0.5) * Math.abs(Math.sin(dt * (1.6 + l.s.x * 0.3))) * Math.min(1, dt * 2), l.p.z + l.v.z * dt * 0.5); l.o.rotation.set(l.s.x * dt, l.s.y * dt, l.s.z * dt); l.o.visible = !(k === 7 && dt > 0); });
  const windy = (k >= 3 && t > t0 && k <= 6);
  w.dust.forEach((m: THREE.Mesh, i: number) => { m.visible = windy; const rr = rnd(i + 300), base = k === 4 ? 4 + 19 * (t - t0) : 0; m.position.set(base - 20 + ((t * (30 + rr() * 20) + rr() * 60) % 60), 0.3 + rr() * 6, -6 + rr() * 14); });
  w.wave.visible = k === 5; w.wave.position.x = k === 5 ? -50 + 62 * sm(S[5], S[6], t) : -60;
  // KIRO
  const kiro = (p: THREE.Vector3, expr: any, opts: any = {}, roll?: number) => acts.push({ o: KIRO, p, expr, opts, roll });
  const KP = V(1.9, 0, 2.5);
  if (k === 1 || k === 14) kiro(KP, k === 1 ? "delighted" : "grin", { arm: "reach", armK: 1 });
  if (k === 15) kiro(KP, "delighted", { wave: Math.sin(t * 9) * 0.5 + 0.5 });
  if (k === 3) { const g = sm(t0 - 0.2, t0 + 0.6, t); kiro(V(1.9 + 0.5 * g, 1.2 * g, 2.5), t < t0 ? "smile" : "shock", { arm: "reach", armK: 1 }, -1.35 * g); }
  if (k === 7) kiro(V(2.2, 0, 3.0), t < W(7, "Was") ? "puzzled" : "grin", { arm: "chest" });
  // Passanten fliegen mit (Karten drehen sich)
  if (k === 3 || k === 4) for (let i = 0; i < 4; i++) { const dt = Math.max(0, t - t0 - i * 0.1), x0 = -6 + i * 3.5; acts.push({ o: people(i + 2), p: V(x0 + (18 + i * 2) * dt, 0.0 + Math.max(0, 4 * dt - 1.2 * dt * dt), -1.8 + i * 0.4), expr: dt > 0 ? "shock" : "smile", opts: { arm: "up", armK: 1 }, roll: -dt * (3 + i), noBlob: dt > 0 }); }
  placePov(w.pov, cam.pos, cam.look, t, s.pov === 1, 0.9);
  w.post.visible = true; if (s.pov === 1) { w.post.position.set(cam.pos.x + 0.35, 0, cam.pos.z - 0.5); } else w.post.position.set(2.2, 0, 2.3);
  const cold = k === 9 && t > W(9, "Nachtseite") - 0.1;
  placePov(w.povH, cam.pos, cam.look, t, s.pov === 2 && !cold, 0.45); placePov(w.povC, cam.pos, cam.look, t, s.pov === 2 && cold, 0.45);
  react(acts, fx, ({ 3: "bang" } as Record<number, string>)[k]);
  const env = k === 9 ? (cold ? COLD : HOT) : s.env;
  return { cam, env: hopEnv ?? env, acts, fx };
};

const Hook: React.FC<{ t: number }> = ({ t }) => { if (t >= S[1]) return null; const p = 1 + 0.03 * Math.sin(t * 6); const out = Math.min(1, Math.max(0, (S[1] - t) / 0.25));
  return (<div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: out, transform: `scale(${p})` }}>
    <div style={{ ...txt(100, "#ffffff"), textAlign: "center" }}>Was wäre, wenn die Erde<br /><span style={{ color: "#ff5a4a" }}>stehen bleibt?</span> 🌍⛔</div></div>); };
const Ov: React.FC = () => { const t = useT(); return (<>
  <Hook t={t} />
  <Stamp t={t} a={tStop()} b={S[1]} text="STOPP!" col="#e2453c" />
  <Pop t={t} a={S[1]} b={S[2]} top={420}><Box>⚠️ gleich: alles fliegt</Box></Pop>
  <Pop t={t} a={W(2, "Kilometer")} b={S[3]} top={420}><Box bg="#ffe14a">🌍 Äquator: <Num t={t} a={W(2, "Kilometer")} v={1670} /> km/h</Box></Pop>
  <Stamp t={t} a={W(3, "Schlag")} b={W(3, "Schlag") + 0.7} text="STOPP!" col="#e2453c" />
  <Pop t={t} a={W(4, "Schall")} b={S[5]} top={420}><Box bg="#e2453c" col="#fff">💥 schneller als der Schall</Box></Pop>
  <Pop t={t} a={W(5, "Kilometerhohe")} b={S[6]} top={420}><Box>🌊 km-hohe Wellen</Box></Pop>
  <Pop t={t} a={W(6, "Sturm")} b={S[7]} top={420}><Box bg="#ffe14a">🌪️ Mega-Sturm</Box></Pop>
  <Pop t={t} a={W(8, "Jahr")} b={S[9]} top={420}><Box>1 Tag = <Num t={t} a={W(8, "Jahr")} v={365} /> Tage ☀️🌙</Box></Pop>
  <Pop t={t} a={W(9, "heiß")} b={W(9, "Nachtseite")} top={420}><Box bg="#e2453c" col="#fff">🔥 glühend heiß</Box></Pop>
  <Pop t={t} a={W(9, "eiskalt")} b={S[10]} top={420}><Box bg="#3a8ae8" col="#fff">❄️ eiskalt</Box></Pop>
  <Pop t={t} a={W(10, "Polen")} b={S[11]} top={420}><Box>💧 Wasser → Pole</Box></Pop>
  <Pop t={t} a={W(11, "Kontinent")} b={S[12]} top={420}><Box bg="#ffe14a">🌍 Ring-Kontinent</Box></Pop>
  <Pop t={t} a={W(12, "Strahlung")} b={S[13]} top={420}><Box bg="#e2453c" col="#fff">🧲 schwächer → ☢️ mehr Strahlung</Box></Pop>
  <Pop t={t} a={W(13, "plötzlich")} b={S[14]} top={420}><Box bg="#3ad85a" col="#fff">😮‍💨 passiert nie plötzlich</Box></Pop>
  <Pop t={t} a={S[14]} b={S[15]} top={420}><Box>Was hältst du fest? 💬</Box></Pop>
  <Pop t={t} a={S[15]} b={END} top={420}><Box bg="#e2453c" col="#fff">Folgen für mehr ➕</Box></Pop>
</>); };
export const Film: React.FC = () => { const [ok, setOk] = useState(false); const [h] = useState(() => delayRender("tex")); useEffect(() => { texP.then(() => { setOk(true); continueRender(h); }); }, []);
  return ok ? <Shell build={build} frame={frame} bg="#000004"><Ov /></Shell> : null; };
void cl; void pop;
