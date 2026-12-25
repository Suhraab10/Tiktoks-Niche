// Video 145 „Was wäre, wenn die Erde eine Scheibe wäre?“: Scheibenwelt im All → Schwerkraft zur Mitte → Boden wird schief
// (Australien = Berg) → Wasser sammelt sich am Nordpol, Küsten trocken (Schiff in der Wüste) → Lampe über der Scheibe: überall
// gleichzeitig Tag/Nacht → Kompass (Ego) → Eisring = Rand → dünne Luft → Blick über die Kante (Ego) → Scheibe wird zur Kugel.
import React, { useEffect, useState } from "react";
import { Img, staticFile, delayRender, continueRender } from "remotion";
import * as THREE from "three";
import { Shell, makeTime, subCut, Num, droneHop, react, V, T, box, cyl, sph, cone, group, glowMat, canvasTex, rnd, path, off, shotU, sm, cl, pop, Pop, Box, Stamp, txt, useT, KIRO, Frame, Act, FxA, Env, K3, makePov, placePov } from "../../_cartoon/kit";
import WORDS from "../assets/voice/words.json";
const { S, W, segAt, END, TOTAL } = makeTime(WORDS);
export { TOTAL };

const LANDS: [number, number][][] = [
  [[-17, 15], [-5, 36], [10, 37], [32, 31], [43, 12], [51, 12], [40, -15], [35, -25], [20, -35], [12, -17], [9, 4], [-8, 5]],                       // Afrika
  [[35, 30], [48, 30], [57, 24], [59, 22], [52, 16], [43, 13], [38, 20]],                                                                         // Arabien
  [[-10, 36], [-9, 43], [-2, 48], [5, 52], [10, 55], [20, 55], [30, 60], [40, 62], [40, 45], [30, 40], [25, 36], [15, 38], [5, 43]],               // Europa
  [[40, 62], [60, 70], [100, 77], [140, 72], [180, 68], [160, 60], [140, 45], [122, 30], [110, 20], [100, 10], [80, 10], [70, 22], [60, 25], [48, 30], [40, 45]], // Asien
  [[114, -22], [130, -12], [142, -11], [153, -27], [145, -38], [130, -32], [115, -34]],                                                           // Australien
  [[-80, 8], [-60, 10], [-35, -6], [-40, -22], [-58, -38], [-70, -53], [-75, -40], [-72, -18], [-80, -3]],                                         // Südamerika
  [[-165, 65], [-140, 70], [-95, 72], [-60, 60], [-52, 48], [-75, 40], [-81, 25], [-97, 18], [-105, 22], [-118, 33], [-125, 48], [-150, 60]],       // Nordamerika
  [[44, -13], [50, -15], [49, -25], [44, -24]],                                                                                                   // Madagaskar
];
const earthTex = (clouds = true) => canvasTex(2048, 1024, (g, w, h) => {
  const X = (lon: number) => ((lon + 180) / 360) * w, Y = (lat: number) => ((90 - lat) / 180) * h;
  g.fillStyle = "#1f6fd0"; g.fillRect(0, 0, w, h);
  for (const L of LANDS) { g.fillStyle = "#5aa848"; g.beginPath(); L.forEach(([lo, la], i) => (i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)))); g.closePath(); g.fill(); }
  g.fillStyle = "#d8b868"; g.beginPath(); g.ellipse(X(15), Y(22), 200, 70, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(X(47), Y(23), 60, 40, 0, 0, 7); g.fill(); // Sahara, Arabien
  g.fillStyle = "#c8a858"; g.beginPath(); g.ellipse(X(133), Y(-25), 70, 40, 0, 0, 7); g.fill();
  g.fillStyle = "#ffffff"; g.fillRect(0, Y(-66), w, h); g.fillRect(0, 0, w, Y(78));
  if (clouds) { const r = rnd(7); g.globalAlpha = 0.8; for (let i = 0; i < 90; i++) { const x = r() * w, y = 80 + r() * (h - 160); g.beginPath(); g.ellipse(x, y, 30 + r() * 110, 8 + r() * 22, (r() - 0.5) * 0.8, 0, 7); g.fill(); } g.globalAlpha = 1; }
});
// Scheibenkarte: Nordpol in der Mitte, Breitengrad → Radius, Antarktis = Eisring außen (dry: Meere ausgelaufen)
const discTex = (dry: boolean) => canvasTex(1024, 1024, (g, w, h) => {
  const c = w / 2, P = (lo: number, la: number): [number, number] => { const r = ((90 - la) / 180) * c, a = (lo * Math.PI) / 180; return [c + r * Math.sin(a), c + r * Math.cos(a)]; };
  g.fillStyle = dry ? "#eab050" : "#1f6fd0"; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
  if (dry) { g.fillStyle = "#c8a050"; const r = rnd(4); for (let i = 0; i < 160; i++) { g.fillRect(r() * w, r() * h, 3 + r() * 30, 2); } }
  for (const L of LANDS) { g.fillStyle = "#5aa848"; g.beginPath(); L.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill(); }
  g.fillStyle = "#ffffff"; g.beginPath(); g.arc(c, c, c * 0.07, 0, 7); g.fill();
  g.strokeStyle = "#f4fbff"; g.lineWidth = c * 0.13; g.beginPath(); g.arc(c, c, c * 0.935, 0, 7); g.stroke();
});
const stars = (p: THREE.Object3D, n: number, R: number, seed: number) => { const r = rnd(seed), pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, b = Math.acos(2 * r() - 1); pos.set([R * Math.sin(b) * Math.cos(a), R * Math.cos(b), R * Math.sin(b) * Math.sin(a)], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: "#ffffff", size: 1.6, sizeAttenuation: false, fog: false })); p.add(m); return m; };
const sign = (text: string, bg = "#2a8a4a") => canvasTex(512, 200, (g, w, h) => { g.fillStyle = bg; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 24); g.fill(); g.strokeStyle = "#ffffff"; g.lineWidth = 10; g.stroke(); g.fillStyle = "#ffffff"; g.font = "86px 'Lilita One'"; g.textAlign = "center"; g.fillText(text, w / 2, 132); });
const compass = () => canvasTex(300, 300, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#3a3a44"; g.beginPath(); g.arc(150, 150, 140, 0, 7); g.fill(); g.fillStyle = "#f4f1ea"; g.beginPath(); g.arc(150, 150, 118, 0, 7); g.fill();
  g.fillStyle = "#e2453c"; g.beginPath(); g.moveTo(150, 40); g.lineTo(172, 150); g.lineTo(128, 150); g.fill(); g.fillStyle = "#8a8a94"; g.beginPath(); g.moveTo(150, 260); g.lineTo(172, 150); g.lineTo(128, 150); g.fill();
  g.fillStyle = "#241726"; g.font = "44px 'Lilita One'"; g.textAlign = "center"; g.fillText("N", 150, 36 + 30); });
const shipMesh = (p: THREE.Object3D) => { const s = group(p, 0, 0, 0); box(s, 1.0, 0.9, 3.4, "#e2453c", 0, 0.45, 0); box(s, 1.02, 0.25, 3.42, "#f4f4f4", 0, 0.95, 0); box(s, 0.8, 0.7, 1.2, "#f4f4f4", 0, 1.4, 0.6); cyl(s, 0.06, 0.06, 3.2, "#5a3a1a", 0, 2.6, -0.6, 8); box(s, 0.04, 1.8, 1.4, "#ffffff", 0, 2.6, -1.1); return s; };

// Echte Erdtexturen (three.js-Beispiele) vor dem Start laden
const TEX: Record<string, THREE.Texture> = {};
const texP = Promise.all([["atmos", "earth_atmos_2048.jpg", 1], ["clouds", "earth_clouds_1024.png", 1], ["normal", "earth_normal_2048.jpg", 0], ["spec", "earth_specular_2048.jpg", 0]].map(([k, f, c]) =>
  new THREE.TextureLoader().loadAsync(staticFile(f as string)).then((t) => { if (c) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; TEX[k as string] = t; })));
// Scheibe ohne Meere: Satellitenbild in Scheibenprojektion (wie das Morph-Gitter), Meer (hell im Specular-Bild) → Sand
const dryTex = () => { const px = (im: any) => { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d")!; g.drawImage(im, 0, 0); return g.getImageData(0, 0, c.width, c.height); };
  const A = px(TEX.atmos.image), Sp = px(TEX.spec.image), N = 1024, out = document.createElement("canvas"); out.width = out.height = N; const g = out.getContext("2d")!, D = g.createImageData(N, N);
  for (let py = 0; py < N; py++) for (let qx = 0; qx < N; qx++) { const x = (qx / N - 0.5) * 2, z = (py / N - 0.5) * 2, r = Math.hypot(x, z); if (r > 1) continue;
    const u = ((Math.atan2(z, -x) / (2 * Math.PI)) + 1) % 1, v = r; const ix = Math.min(A.width - 1, Math.floor(u * A.width)), iy = Math.min(A.height - 1, Math.floor(v * A.height)), j = (iy * A.width + ix) * 4;
    const sx = Math.floor(u * Sp.width), sy = Math.floor(v * Sp.height), sea = Sp.data[(sy * Sp.width + sx) * 4] > 100, o = (py * N + qx) * 4;
    if (sea && r > 0.22) { const n = ((qx * 7 + py * 13) % 17) / 17; D.data.set([214 + n * 20, 170 + n * 14, 96, 255], o); } else D.data.set([A.data[j], A.data[j + 1], A.data[j + 2], 255], o); }
  g.putImageData(D, 0, 0); const t = new THREE.CanvasTexture(out); t.colorSpace = THREE.SRGBColorSpace; return t; };
const DISC = V(100, 0, 0), CLASS = V(300, 0, 0), DES = V(400, 0, 0), SURF = V(500, 0, 0), EDGE = V(600, 0, 0);
const R_D = 8, R_DES = 25;
const ang = (t: number, k: number) => (k === 3 ? 0.24 * sm(W(3, "Aber"), S[4], t) : k === 4 ? 0.5 + 0.06 * sm(S[4], S[5], t) : 0); // Bodenneigung (Schwerkraft zur Mitte)
const build = () => {
  const root = new THREE.Group(); const w: any = { root };
  // ---------- Scheibenwelt im All ----------
  const Dg = group(root, DISC.x, 0, 0); stars(Dg, 1600, 250, 3);
  // realistische Erde: EIN Gitter, das zwischen Kugel (u=0) und Scheibe (u=1) morpht – Kontinente bleiben dabei an ihrem Platz
  w.disc = group(Dg, 0, 0, 0);
  w.rim = cyl(w.disc, R_D, R_D * 0.97, 0.9, T("#5a4632", { own: true }), 0, -0.47, 0, 128);
  const morphMesh = (R: number, y: number, mat: THREE.Material) => { const g = new THREE.SphereGeometry(R, 192, 96), a = g.attributes.position as THREE.BufferAttribute, A = Float32Array.from(a.array as Float32Array), B = new Float32Array(A.length);
    for (let i = 0; i < a.count; i++) { const x = A[i * 3], yy = A[i * 3 + 1], z = A[i * 3 + 2], az = Math.atan2(x, z), r = (Math.acos(Math.max(-1, Math.min(1, yy / R))) / Math.PI) * R_D; B.set([r * Math.sin(az), y, r * Math.cos(az)], i * 3); }
    const m = new THREE.Mesh(g, mat); m.userData = { A, B, u: -1 }; w.disc.add(m); return m; };
  w.globe = morphMesh(5, 0.01, new THREE.MeshStandardMaterial({ map: TEX.atmos, normalMap: TEX.normal, roughness: 0.75, metalness: 0 }));
  w.clouds = morphMesh(5.06, 0.05, new THREE.MeshStandardMaterial({ map: TEX.clouds, transparent: true, opacity: 0.8, depthWrite: false, roughness: 1 }));
  w.dry = new THREE.Mesh(new THREE.CircleGeometry(R_D, 128), new THREE.MeshStandardMaterial({ map: dryTex(), transparent: true, opacity: 0, depthWrite: false, roughness: 0.9 })); w.dry.rotation.x = -Math.PI / 2; w.dry.position.y = 0.03; w.disc.add(w.dry);
  w.atm = new THREE.Mesh(new THREE.SphereGeometry(5.35, 96, 64), new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, uniforms: { o: { value: 1 } },
    vertexShader: "varying vec3 n;varying vec3 v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}",
    fragmentShader: "uniform float o;varying vec3 n;varying vec3 v;void main(){float f=pow(1.-max(dot(n,v),0.),3.);gl_FragColor=vec4(0.35,0.65,1.,1.)*f*1.8*o;}" })); Dg.add(w.atm);
  w.dome = sph(w.disc, 1, T("#2a7ae0", { emissive: "#0a3a8a", emissiveIntensity: 0.4 }), 0, 0, 0); w.dome.castShadow = false;
  w.arrows = Array.from({ length: 8 }, (_, i) => { const a = group(w.disc, 0, 0.3, 0); a.rotation.y = (i / 8) * Math.PI * 2; const m = glowMat("#ffe14a", 0.95); const sh2 = box(a, 0.22, 0.08, 1.1, m, 0, 0, 0.55); const hd = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.6, 12), m); hd.rotation.x = -Math.PI / 2; a.add(hd); sh2.castShadow = false; return a; });
  w.ice = new THREE.Mesh(new THREE.TorusGeometry(R_D * 0.94, 0.35, 12, 96), glowMat("#9ae8ff", 0.6)); w.ice.rotation.x = Math.PI / 2; w.ice.position.y = 0.1; w.disc.add(w.ice);
  w.sunBall = sph(Dg, 0.7, T("#fff4b0", { emissive: "#ffe060", emissiveIntensity: 1.6 }), 2.5, 4.5, -1.5); w.sunBall.castShadow = false;
  // ---------- Klassenzimmer: Lampe über einer Scheibe ----------
  const Cl = group(root, CLASS.x, 0, 0); box(Cl, 30, 0.1, 30, "#8a6a4a", 0, -0.05, 0).receiveShadow = true; box(Cl, 30, 12, 0.2, "#2a3a5a", 0, 6, -6);
  box(Cl, 4.4, 0.12, 2.2, "#a8784a", 0, 1.0, 0); for (const [x, z] of [[-2, -0.9], [2, -0.9], [-2, 0.9], [2, 0.9]]) box(Cl, 0.12, 1.0, 0.12, "#7a5a3a", x, 0.5, z);
  const cd = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.06, 64), new THREE.MeshLambertMaterial({ map: discTex(false) })); cd.position.set(-0.4, 1.1, 0); Cl.add(cd);
  w.lamp = group(Cl, -0.4, 1.9, 0); cyl(w.lamp, 0.03, 0.03, 1.4, "#2a2a34", 0, 0.7, 0, 8); w.bulb = sph(w.lamp, 0.16, T("#fff4b0", { emissive: "#ffe060", emissiveIntensity: 2 }), 0, 0, 0); w.bulb.castShadow = false;
  w.light = new THREE.PointLight("#fff2d0", 0, 9, 1.6); w.light.position.set(-0.4, 3.2, 0); Cl.add(w.light);
  // ---------- ausgetrocknete Küste: Schiff im Sand ----------
  const D = group(root, DES.x, 0, 0);
  const dg = new THREE.Mesh(new THREE.SphereGeometry(R_DES, 128, 64), T("#e0c080")); dg.position.set(0, -R_DES, 0); dg.receiveShadow = true; D.add(dg);
  const sp = shipMesh(D); sp.position.set(-1.6, -0.15, -1.2); sp.rotation.set(0.1, 0.5, 0.32);
  for (let i = 0; i < 14; i++) { const r = rnd(i + 40); const c = box(D, 0.8 + r() * 1.6, 0.02, 0.05, "#b89858", -6 + r() * 12, 0.005, -4 + r() * 8); c.rotation.y = r() * 3; c.castShadow = false; } // Risse
  box(D, 60, 0.04, 0.4, T("#2a8ad8", { emissive: "#0a3a7a", emissiveIntensity: 0.3 }), 0, -0.4, -16); // Wasser weit weg
  // ---------- schiefer Boden (Weg nach außen) ----------
  const Sf = group(root, SURF.x, 0, 0); w.Sf = Sf; w.slope = group(Sf, 0, 0, 0);
  box(w.slope, 60, 0.4, 24, "#6ab84a", 0, -0.2, 0).receiveShadow = true; box(w.slope, 60, 0.02, 1.6, "#4a4a54", 0, 0.01, 1.2); for (let i = -14; i < 15; i++) box(w.slope, 0.8, 0.03, 0.1, "#ffffff", i * 2, 0.02, 1.2);
  w.trees = [-6, -3.5, 2.5, 5.5, 8].map((x, i) => { const g = group(Sf, x, 0, -2.5 - (i % 2) * 1.5); cyl(g, 0.12, 0.16, 1.4, "#7a4a24", 0, 0.7, 0, 8); sph(g, 0.8, "#3a9a3a", 0, 1.8, 0); return g; });
  w.signs = ([[-2.6, "NORDPOL", "#2a6ad8"], [4.2, "AUSTRALIEN", "#e2453c"]] as const).map(([x, l, c]) => { const g = group(Sf, x, 0, -0.4); cyl(g, 0.05, 0.05, 1.8, "#c8c8d0", 0, 0.9, 0, 8); const b = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.6), new THREE.MeshBasicMaterial({ map: sign(l, c), transparent: true })); b.position.y = 1.9; g.add(b); return g; });
  // ---------- Eisrand ----------
  const E = group(root, EDGE.x, 0, 0); stars(E, 1600, 200, 9);
  box(E, 40, 4, 30, T("#eaf6ff", { emissive: "#9ac8e8", emissiveIntensity: 0.15 }), -20, -2, 0).receiveShadow = true;
  box(E, 0.3, 4, 30, "#b8d8f0", -0.15, -2, 0); // Kante
  for (let i = 0; i < 10; i++) { const r = rnd(i + 90); box(E, 0.8 + r() * 1.6, 0.4 + r() * 1.4, 0.8 + r() * 1.6, "#f4fbff", -5 - r() * 20, 0.2, -10 + r() * 7); }
  w.pov = makePov(root, "#a8d8f8"); w.pov2 = makePov(root, "#a8d8f8", compass(), 0.22, 0.22); (w.pov2.held!.material as THREE.MeshBasicMaterial).transparent = true;
  return w;
};

const SPC: Env = { bg: "#000004", sky: "#8aa8ff", ground: "#101018", hemi: 0.35, sun: 3.4, sunC: "#ffffff", sunDir: [-7, 5, 6], exp: 1.35 };
const ROOM: Env = { bg: "#1a2238", sky: "#8a9ab8", ground: "#8a6a4a", hemi: 0.35, sun: 0.25, sunC: "#ffffff", sunDir: [2, 6, 6] };
const DESERT: Env = { bg: "#ffd890", sky: "#fff4e0", ground: "#e0c080", hemi: 1.3, sun: 2.8, sunC: "#fff0d8", fog: 0.008, sunDir: [3, 8, 4] };
const GRASS: Env = { bg: "#8ad0ff", sky: "#eaf6ff", ground: "#6ab84a", hemi: 1.5, sun: 2.6, sunC: "#fff0d8", fog: 0.01, sunDir: [3, 8, 5] };
const ICE: Env = { bg: "#04050e", sky: "#c8e0ff", ground: "#eaf6ff", hemi: 1.1, sun: 2.4, sunC: "#ffffff", sunDir: [-4, 7, 5] };
type Shot = { pos: K3[]; look: K3[]; env: Env; fov?: number; pov?: number };
const sh = (pos: K3[], look: K3[], env: Env, fov?: number, pov = 0): Shot => ({ pos, look, env, fov, pov });
const SHOTS: Shot[] = [
  sh(off(DISC, [0, 1.5, 27], [0, 13, 19]), off(DISC, [0, 0.3, 0], [0, -0.5, 0]), SPC),                                                    // 0 Hook: Scheibenwelt im All
  sh(off(EDGE, [-5.2, 1.5, 5.8], [-4.4, 1.4, 4.8]), off(EDGE, [-0.8, 0.8, 0], [0.4, 0.4, 0]), ICE),                      // 1 Teaser: Kiro am Rand
  sh(off(DISC, [0, 16, 9], [0, 14, 5]), off(DISC, [0, 0, 0]), SPC),                                                    // 2 Pfeile zur Mitte
  sh(off(SURF, [-1.6, 1.6, 6.4], [0.4, 1.7, 6.0]), off(SURF, [-1.2, 1.0, 0], [1.2, 1.2, 0]), GRASS),                     // 3 Nordpol: flach → schief
  sh(off(SURF, [-2.6, 0.2, 6.2], [-2.0, 0.4, 5.6]), off(SURF, [1.6, 1.6, 0]), GRASS),                                   // 4 Froschperspektive: steile Straße
  sh(off(DISC, [6, 9, 13], [2, 8, 12]), off(DISC, [0, 0, 0]), SPC),                                                     // 5 Wasser sammelt sich in der Mitte
  sh(off(DES, [3.6, 1.6, 6.8], [2.4, 1.5, 6.0]), off(DES, [-0.6, 0.9, 0]), DESERT),                                      // 6 Schiff in der Wüste
  sh(off(CLASS, [1.4, 2.2, 6.2], [1.0, 2.1, 5.4]), off(CLASS, [0.1, 1.3, 0.6]), ROOM),                                   // 7 Lampe: alles hell
  sh(off(CLASS, [-2.6, 2.6, 4.6], [-2.0, 2.5, 4.2]), off(CLASS, [0.7, 1.2, 1.1]), ROOM),                                // 8 Licht aus: überall dunkel
  sh(off(EDGE, [-7, 1.6, 2], [-7.4, 1.6, 2]), off(EDGE, [-20, 0.8, 2]), ICE, 55, 2),                                     // 9 EGO: Kompass zeigt zur Mitte
  sh(off(DISC, [10, 9, 12], [13, 7, 8]), off(DISC, [4, 0, 4], [6, 0, 2]), SPC),                                                    // 10 Eisring = Rand
  sh(off(EDGE, [-3.6, 1.5, 3.8], [-3.0, 1.45, 3.2]), off(EDGE, [-1.4, 1.0, 0.4]), ICE),                                 // 11 dünne Luft
  sh(off(EDGE, [-0.5, 1.6, 0.3], [-0.3, 1.6, 0.3]), off(EDGE, [5, -3, 0.3], [4, -6, 0.3]), ICE, 60, 1),                  // 12 EGO: über die Kante
  sh(off(DISC, [0, 6, 22], [0, 3, 19]), off(DISC, [0, 0, 0]), SPC),                                                     // 13 Scheibe → Kugel
  sh(off(EDGE, [-4.8, 1.5, 4.6], [-4.4, 1.45, 4.2]), off(EDGE, [-2.6, 1.0, 0.6]), ICE),                                  // 14 Kommentar
  sh(off(EDGE, [-4.4, 1.45, 4.2], [-6, 3, 7]), off(EDGE, [-2.6, 1.0, 0.6], [0, 0, 0]), ICE),                             // 15 Outro
];

const frame = (t: number, w: any): Frame => {
  const k = segAt(t), u = shotU(t, S[k], S[k + 1]), s = SHOTS[k]; const acts: Act[] = [], fx: FxA[] = [];
  const cam = { pos: path(s.pos, u), look: path(s.look, u), fov: s.fov ?? 44 };
  if (!s.pov && ![0, 1, 4, 13, 15].includes(k)) subCut(cam, t, S[k], S[k + 1], k);
  const hopEnv = droneHop(cam, t, S, k, SHOTS);
  // Scheibe: Pfeile (Satz 2), Wasser zur Mitte (Satz 5+), Eisring leuchtet (Satz 10), wird zur Kugel (Satz 13)
  w.arrows.forEach((a: THREE.Group, i: number) => { a.visible = k === 2; a.children.forEach((c) => (c.position.z = (c.position.z % 1.2) + 0)); const r = 6.5 - ((t * 1.6 + i * 0.37) % 4.5); a.children[0].position.z = r + 0.55; a.children[1].position.z = r; });
  const wet = k < 5 ? 0 : k === 5 ? sm(S[5] + 0.3, W(5, "Ozean") + 0.3, t) : 1;
  (w.dry.material as THREE.MeshStandardMaterial).opacity = wet; w.dome.scale.set(0.01 + 2.6 * wet, 0.01 + 0.9 * wet, 0.01 + 2.6 * wet);
  w.ice.visible = k === 10; (w.ice.material as THREE.MeshBasicMaterial).opacity = 0.35 + 0.3 * Math.sin(t * 5);
  // Intro (Satz 0): Kugel wird plattgedrückt; Satz 13: zurück zur Kugel
  const flat = k === 0 ? sm(0.7, S[1] - 0.3, t) : k === 13 ? 1 - sm(W(13, "zusammendrücken") - 0.3, W(13, "Kugel") + 0.2, t) : 1;
  for (const mm of [w.globe, w.clouds]) { const d = mm.userData, a = mm.geometry.attributes.position; if (d.u !== flat) { d.u = flat; const e = flat * flat * (3 - 2 * flat); for (let i = 0; i < a.array.length; i++) a.array[i] = d.A[i] + (d.B[i] - d.A[i]) * e; a.needsUpdate = true; mm.geometry.computeVertexNormals(); } }
  w.rim.visible = flat > 0.97; w.dry.visible = flat > 0.97; (w.atm.material as THREE.ShaderMaterial).uniforms.o.value = 1 - flat; w.atm.visible = flat < 0.99;
  w.disc.rotation.y = flat < 1 ? t * 0.15 : t * 0.05; w.sunBall.visible = k !== 13 && k !== 0;
  // Klassenzimmer: Lampe über der Scheibe an (7), aus (8)
  w.light.intensity = k === 7 || (k === 8 && t < S[8] + 0.4) ? 14 : 0; (w.bulb.material as THREE.MeshToonMaterial).emissiveIntensity = w.light.intensity ? 2 : 0;
  // schiefer Boden: Boden kippt, Bäume/Schilder bleiben senkrecht (Schwerkraft zeigt schräg zur Mitte)
  const a = ang(t, k), ty = (x: number) => x * Math.tan(a); w.slope.rotation.z = a; w.Sf.visible = k >= 2 && k <= 5; w.slope.position.y = 0;
  [...w.trees, ...w.signs].forEach((g: THREE.Group) => (g.position.y = ty(g.position.x)));
  // KIRO
  const kiro = (p: THREE.Vector3, expr: any, opts: any = {}) => acts.push({ o: KIRO, p, expr, opts });
  if (k === 3) { const x = -1.6 + 3.0 * cl((t - S[3]) / (S[4] - S[3])); kiro(V(SURF.x + x, ty(x), 0.6), t < W(3, "Aber") ? "delighted" : "awe", { mode: "stroll", phase: t * 6 }); }
  if (k === 4) { const x = 1.2 + 0.2 * Math.sin(t * 3); kiro(V(SURF.x + x, ty(x), 0.6), "grin", { arm: "up", mode: "march", phase: t * 9, lean: 14 }); }
  if (k === 6) kiro(V(DES.x + 1.4, 0, 2.2), "aha", { arm: "point", armK: 1 });
  if (k === 7 || k === 8) kiro(V(CLASS.x + 0.6, 0, 1.8), k === 7 ? "delighted" : "awe", { arm: "point", armK: 1 });
  if (k === 1) kiro(V(EDGE.x - 2.0, 0, 0.6), "smile", { arm: "point", armK: 1 });
  if (k === 11) kiro(V(EDGE.x - 1.6, 0, 0.6), t < W(11, "dünn") ? "puzzled" : "shock", { arm: "chest" });
  if (k === 14) { const p = V(EDGE.x - 2.6, 0, 0.6); kiro(p, "grin", { arm: "chest" }); fx.push({ k: "q", p: p.clone().add(V(0.32, 1.65, 0)), s: 0.3 * pop(t, S[14] + 0.3) }); }
  if (k === 15) kiro(V(EDGE.x - 2.6, 0, 0.6), "delighted", { wave: Math.sin(t * 9) * 0.5 + 0.5 });
  placePov(w.pov, cam.pos, cam.look, t, s.pov === 1, 0.55);
  placePov(w.pov2, cam.pos, cam.look, t, s.pov === 2, 0.35 + 0.05 * Math.sin(t * 2));
  react(acts, fx, ({ 4: "bang", 11: "bang", 13: "stars" } as Record<number, string>)[k]);
  return { cam, env: hopEnv ?? s.env, acts, fx };
};

const Hook: React.FC<{ t: number }> = ({ t }) => { if (t >= S[1]) return null; const p = 1 + 0.03 * Math.sin(t * 6); const out = Math.min(1, Math.max(0, (S[1] - t) / 0.25));
  return (<div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: out, transform: `scale(${p})` }}>
    <div style={{ ...txt(96, "#ffffff"), textAlign: "center" }}>Was wäre, wenn die Erde<br /><span style={{ color: "#ffe14a" }}>eine Scheibe wäre?</span> 🥏</div></div>); };
// Echtes Foto (NASA, gemeinfrei) als kurze Einblendung mit Quelle
const Real: React.FC<{ t: number; a: number; b: number; src: string; label: string }> = ({ t, a, b, src, label }) => { if (t < a || t >= b) return null; const u = Math.min(1, (t - a) / 0.25), o = Math.min(u, Math.max(0, (b - t) / 0.2));
  return (<div style={{ position: "absolute", left: 110, right: 110, top: 560, opacity: o, transform: `scale(${0.85 + 0.15 * u}) rotate(${-2 + 2 * u}deg)` }}><div style={{ background: "#ffffff", padding: "22px 22px 100px", boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }}><Img src={staticFile(src)} style={{ width: "100%", display: "block" }} />
    <div style={{ position: "absolute", bottom: 22, left: 0, right: 0, textAlign: "center", ...txt(46, "#241726", 0) }}>{label}</div></div></div>); };
const Ov: React.FC = () => { const t = useT(); return (<>
  <Real t={t} a={W(13, "Kugel") + 0.6} b={S[14] + 1.2} src="nasa-bluemarble.jpg" label="📸 Echt: NASA · Apollo 17 · 1972" />
  <Hook t={t} />
  <Pop t={t} a={S[1]} b={S[2]} top={420}><Box>⚠️ Der Rand: gleich</Box></Pop>
  <Pop t={t} a={S[2]} b={S[3]} top={420}><Box bg="#ffe14a">① Schwerkraft → Mitte</Box></Pop>
  <Pop t={t} a={W(3, "schiefer")} b={S[4]} top={420}><Box>Boden wird schief ↗️</Box></Pop>
  <Pop t={t} a={S[4]} b={S[5]} top={420}><Box bg="#e2453c" col="#fff">🇦🇺 jede Straße = Berg</Box></Pop>
  <Pop t={t} a={S[5]} b={W(5, "Ozean")} top={420}><Box bg="#ffe14a">② Wasser → Mitte</Box></Pop>
  <Pop t={t} a={W(5, "Ozean")} b={S[6]} top={420}><Box>🌊 ein Riesen-Ozean</Box></Pop>
  <Pop t={t} a={S[6]} b={S[7]} top={420}><Box>🏜️ Küsten trocken</Box></Pop>
  <Pop t={t} a={S[7]} b={S[8]} top={420}><Box bg="#ffe14a">③ überall Mittag ☀️</Box></Pop>
  <Pop t={t} a={S[8]} b={S[9]} top={420}><Box>🌙 überall Nacht · keine Zeitzonen</Box></Pop>
  <Pop t={t} a={S[9]} b={S[10]} top={420}><Box bg="#ffe14a">④ kein Südpol 🧭</Box></Pop>
  <Pop t={t} a={W(10, "Eisring")} b={S[11]} top={420}><Box>🧊 Eisring: <Num t={t} a={W(10, "Eisring")} v={125000} /> km</Box></Pop>
  <Pop t={t} a={W(11, "Everest")} b={S[12]} top={420}><Box>🏔️ Luft wie auf <Num t={t} a={W(11, "Everest")} v={8849} /> m</Box></Pop>
  <Pop t={t} a={W(12, "Nichts")} b={S[13]} top={420}><div style={txt(120, "#ffffff")}>Nichts.</div></Pop>
  <Stamp t={t} a={W(13, "Kugel")} b={W(13, "Kugel") + 0.6} text="KUGEL!" col="#3ad85a" />
  <Pop t={t} a={S[14] + 1.2} b={S[15]} top={420}><Box>Wo würdest du<br />wohnen? 💬</Box></Pop>
  <Pop t={t} a={S[15]} b={END} top={420}><Box bg="#e2453c" col="#fff">Folgen für mehr ➕</Box></Pop>
</>); };
export const Film: React.FC = () => { const [ok, setOk] = useState(false); const [h] = useState(() => delayRender("tex")); useEffect(() => { texP.then(() => { setOk(true); continueRender(h); }); }, []); return ok ? <Shell build={build} frame={frame} bg="#000004"><Ov /></Shell> : null; };
void cone;

void earthTex;
