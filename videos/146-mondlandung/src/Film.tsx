// Video 146 „War die Mondlandung 1969 echt?“: Filmstudio (Mythos) → Saturn-V-Start → erster Schritt auf der Leiter
// → Fernsehabend 1969 → Mythos Flagge (Querstange) → Mythos keine Sterne (Ego: Kamera, Blitz) → Mythos Schatten (Hügel)
// → Staub fliegt in Bögen → 382 kg Mondgestein im Labor → Spiegel auf dem Mond (Ego) → Laser von der Sternwarte
// → Sondenfoto mit Fußwegen → FALSCH → Kommentar + Outro zurück ins Studio. Alle Aufnahmen nachgestellt.
import React, { useEffect, useState } from "react";
import { Img, staticFile, delayRender, continueRender } from "remotion";
import * as THREE from "three";
import { Shell, makeTime, subCut, Num, droneHop, shock, react, V, T, box, cyl, sph, cone, group, glowMat, canvasTex, rnd, path, off, shotU, sm, cl, pop, Pop, Box, Stamp, txt, useT, KIRO, people, Frame, Act, FxA, Env, K3, Outfit, makePov, placePov } from "../../_cartoon/kit";
import WORDS from "../assets/voice/words.json";
const { S, W, segAt, END, TOTAL } = makeTime(WORDS);
const TC = W(15, "echt"); // Schock-Frame 0: Staub fliegt in perfekten Bögen
export { TOTAL };

const SUIT = { jacket: "#eef0f4", pants: "#eef0f4", boots: "#9aa8b8", gloves: "#9aa8b8", belt: null };
const KASTRO: Outfit = { ...KIRO, ...SUIT, baggy: false, sling: undefined } as Outfit;                   // Kiro im Raumanzug
const ASTRO: Outfit = { ...SUIT, build: "adult", hat: "hair", hair: "#6a4a2a" } as Outfit;                 // Astronaut (nachgestellt, kein Porträt)
const SCI: Outfit = { jacket: "#f4f4f4", pants: "#3a3a4a", boots: "#2a2a30", build: "adult", hat: "hair", hair: "#3a2a1a", glasses: true } as Outfit;
const CREW: Outfit = { jacket: "#2a2a34", pants: "#2a2a34", boots: "#1a1a1a", build: "adult", hat: "cap", cap: "#e2453c" } as Outfit;

const earthTex = () => canvasTex(1024, 512, (g, w, h) => { g.fillStyle = "#1f6fd0"; g.fillRect(0, 0, w, h); const r = rnd(7);
  for (let i = 0; i < 14; i++) { g.fillStyle = ["#5aa848", "#7ac85a", "#c8a85a"][i % 3]; g.beginPath(); g.ellipse(r() * w, 80 + r() * (h - 160), 40 + r() * 90, 25 + r() * 60, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = "#ffffff"; g.globalAlpha = 0.8; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(r() * w, r() * h, 20 + r() * 60, 6 + r() * 14, r(), 0, 7); g.fill(); } g.globalAlpha = 1; });
const flagTex = () => canvasTex(380, 200, (g, w, h) => { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#c8102e"; g.fillRect(0, (i * h) / 13, w, h / 13 + 1); } g.fillStyle = "#1a2a6a"; g.fillRect(0, 0, w * 0.42, h * 0.54); g.fillStyle = "#ffffff"; for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) { g.beginPath(); g.arc(14 + x * 25, 12 + y * 21, 4, 0, 7); g.fill(); } });
const tvTex = () => canvasTex(512, 384, (g, w, h) => { g.fillStyle = "#1a1a1a"; g.fillRect(0, 0, w, h); g.fillStyle = "#8a8a8a"; g.fillRect(0, h * 0.62, w, h); // Mondboden
  g.fillStyle = "#c8c8c8"; g.fillRect(250, 120, 150, 110); g.fillStyle = "#6a6a6a"; g.beginPath(); g.moveTo(240, 230); g.lineTo(200, 300); g.lineTo(215, 300); g.lineTo(255, 230); g.fill(); g.beginPath(); g.moveTo(400, 230); g.lineTo(440, 300); g.lineTo(425, 300); g.lineTo(390, 230); g.fill();
  g.strokeStyle = "#aaaaaa"; g.lineWidth = 5; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(255, 150 + i * 30); g.lineTo(285, 150 + i * 30); g.stroke(); } // Leiter
  g.fillStyle = "#e8e8e8"; g.beginPath(); g.arc(270, 205, 18, 0, 7); g.fill(); g.fillRect(256, 220, 28, 45); // Astronaut auf der Leiter
  g.globalAlpha = 0.18; g.fillStyle = "#ffffff"; for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2); g.globalAlpha = 1; g.fillStyle = "#ffffff"; g.font = "34px 'Lilita One'"; g.fillText("LIVE", 24, 44); });
const printTex = () => canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "rgba(60,60,58,0.85)"; g.beginPath(); g.ellipse(128, 128, 60, 110, 0, 0, 7); g.fill(); g.fillStyle = "rgba(150,150,146,1)"; for (let i = 0; i < 9; i++) g.fillRect(74, 40 + i * 20, 108, 7); });
const trackTex = () => canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = "rgba(70,70,66,0.9)"; g.lineWidth = 7; g.setLineDash([10, 6]); const r = rnd(3);
  for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(200, 230); let x = 200, y = 230; for (let i = 0; i < 12; i++) { x += (r() - 0.3) * 34; y += (r() - 0.5) * 40 + (j - 1.5) * 8; g.lineTo(x, y); } g.stroke(); } });
const camTex = () => canvasTex(300, 220, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#b8bcc4"; g.beginPath(); g.roundRect(30, 30, 240, 170, 20); g.fill(); g.fillStyle = "#2a2a34"; g.beginPath(); g.arc(150, 120, 60, 0, 7); g.fill(); g.fillStyle = "#4a6a9a"; g.beginPath(); g.arc(150, 120, 36, 0, 7); g.fill(); g.fillStyle = "#2a2a34"; g.fillRect(40, 10, 60, 26); });
const reflTex = () => canvasTex(300, 220, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#c8a050"; g.fillRect(20, 30, 260, 170); g.fillStyle = "#8ac8f0"; for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) { g.beginPath(); g.arc(45 + x * 35, 55 + y * 30, 13, 0, 7); g.fill(); } });

// Echte Texturen (three.js-Beispiele): Mondboden + Erde am Mondhimmel
const TEX: Record<string, THREE.Texture> = {};
const texP = Promise.all([["moon", "moon_1024.jpg"], ["atmos", "earth_atmos_2048.jpg"], ["clouds", "earth_clouds_1024.png"]].map(([k, f]) =>
  new THREE.TextureLoader().loadAsync(staticFile(f)).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; TEX[k] = t; })));
const STUDIO = V(0, 0, 0), LAUNCH = V(100, 0, 0), MOON = V(200, 0, 0), TV = V(300, 0, 0), LAB = V(400, 0, 0), OBS = V(500, 0, 0);
const mH = (x: number, z: number) => 0.35 * Math.sin(x * 0.45) * Math.cos(z * 0.4) + 0.25 * Math.sin(x * 0.17 + z * 0.23);
const build = () => {
  const root = new THREE.Group(); const w: any = { root };
  const helm = new THREE.MeshPhysicalMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false });
  w.helm = Array.from({ length: 4 }, () => { const s = sph(root, 0.34, helm, 0, 0, 0); s.castShadow = false; s.renderOrder = 3; s.visible = false; return s; });
  // ---------- Filmstudio (der Mythos) ----------
  const St = group(root, STUDIO.x, 0, 0); box(St, 40, 0.1, 40, "#3a3a40", 0, -0.05, 0).receiveShadow = true; box(St, 40, 16, 0.3, "#0a0a12", 0, 8, -7);
  box(St, 9, 0.2, 6, "#a8a8a4", 0, 0.1, -3).receiveShadow = true; for (let i = 0; i < 5; i++) { const r = rnd(i + 3); sph(St, 0.2 + r() * 0.3, "#8a8a86", -3.5 + r() * 7, 0.15, -5 + r() * 4).scale.y = 0.5; }
  const fl = group(St, 1.6, 0.2, -4); cyl(fl, 0.02, 0.02, 1.4, "#d8d8dc", 0, 0.7, 0, 6); box(fl, 0.6, 0.38, 0.02, T("#ffffff", { map: flagTex() }), 0.31, 1.18, 0);
  w.spots = [-4, 0, 4].map((x, i) => { const g2 = group(St, x, 0, 2.8); cyl(g2, 0.04, 0.04, 4.6, "#2a2a30", 0, 2.3, 0, 6); const hd = group(g2, 0, 4.6, 0); hd.rotation.x = -0.7 + i * 0.05; cyl(hd, 0.32, 0.25, 0.6, "#2a2a30", 0, 0, 0, 12).rotation.x = Math.PI / 2;
    const beam = cone(hd, 1.6, 6, glowMat("#fff4c8", 0.12), 0, 0, -3.3, 24); beam.rotation.x = -Math.PI / 2; beam.castShadow = false; return g2; });
  w.cam = group(St, -2.4, 0, 3.2); for (const a of [0, 2.1, 4.2]) { const l = cyl(w.cam, 0.03, 0.03, 1.6, "#5a4a3a", Math.cos(a) * 0.3, 0.75, Math.sin(a) * 0.3, 6); l.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); }
  box(w.cam, 0.5, 0.45, 0.8, "#2a2a34", 0, 1.7, 0); for (const z of [-0.2, 0.25]) cyl(w.cam, 0.3, 0.3, 0.08, "#3a3a44", 0, 2.15, z, 16).rotation.z = Math.PI / 2; cyl(w.cam, 0.12, 0.14, 0.3, "#1a1a20", 0, 1.7, -0.5, 12).rotation.x = Math.PI / 2;
  const clap = group(St, 4.6, 0, 0.6); box(clap, 0.9, 0.6, 0.06, "#1a1a1a", 0, 1.0, 0); box(clap, 0.9, 0.14, 0.07, "#f4f4f4", 0, 1.38, 0); cyl(clap, 0.03, 0.03, 0.7, "#5a4a3a", 0, 0.35, 0, 6);
  // ---------- Startrampe: Saturn V ----------
  const La = group(root, LAUNCH.x, 0, 0); box(La, 120, 0.1, 120, "#6a8a5a", 0, -0.05, 0); box(La, 14, 0.4, 14, "#8a8a88", 0, 0.2, 0);
  w.rocket = group(La, 0, 0.4, 0); { const r = w.rocket; cyl(r, 1.0, 1.0, 6, "#f4f4f4", 0, 3, 0); for (let i = 0; i < 3; i++) box(r, 2.02, 0.4, 2.02, "#1a1a1a", 0, 1 + i * 2, 0).scale.set(1, 1, 1); cyl(r, 0.8, 1.0, 4, "#f4f4f4", 0, 8, 0); cyl(r, 0.6, 0.8, 2.5, "#f4f4f4", 0, 11.2, 0); cone(r, 0.6, 1.6, "#f4f4f4", 0, 13.3, 0); cyl(r, 0.06, 0.06, 1.4, "#e2453c", 0, 14.6, 0, 6);
    for (const a of [0, 1.57, 3.14, 4.71]) { const f = box(r, 0.1, 1.2, 0.8, "#1a1a1a", Math.cos(a) * 1.05, 0.6, Math.sin(a) * 1.05); f.rotation.y = -a; }
    w.flame = cone(r, 0.9, 4, glowMat("#ffa040", 0.85), 0, -2, 0, 16); w.flame.rotation.x = Math.PI; w.flame.castShadow = false; }
  const tower = group(La, -2.6, 0.4, 0); for (let i = 0; i < 10; i++) { box(tower, 1.2, 0.08, 1.2, "#c83a2a", 0, i * 1.5, 0); for (const [x, z] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) box(tower, 0.08, 1.5, 0.08, "#c83a2a", x, i * 1.5 + 0.75, z); }
  w.smoke = Array.from({ length: 26 }, (_, i) => { const s = sph(La, 1, T("#f4f0ea", { transparent: true, opacity: 0.9 }), 0, 0, 0); s.castShadow = false; s.userData.a = (i / 26) * 6.28; return s; });
  // ---------- Mond ----------
  const M = group(root, MOON.x, 0, 0);
  const st = rnd(4), sp = new Float32Array(1500 * 3); for (let i = 0; i < 1500; i++) { const a = st() * 6.28, b = Math.acos(2 * st() - 1); sp.set([240 * Math.sin(b) * Math.cos(a), 240 * Math.cos(b), 240 * Math.sin(b) * Math.sin(a)], i * 3); }
  { const g2 = new THREE.BufferGeometry(); g2.setAttribute("position", new THREE.BufferAttribute(sp, 3)); w.stars = new THREE.Points(g2, new THREE.PointsMaterial({ color: "#ffffff", size: 1.6, sizeAttenuation: false, fog: false })); M.add(w.stars); }
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(90, 90, 180, 180).rotateX(-Math.PI / 2), (() => { const g = TEX.moon.clone(); g.wrapS = g.wrapT = THREE.RepeatWrapping; g.repeat.set(7, 7); g.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: g, bumpMap: g, bumpScale: 3, color: "#d8d8d4", roughness: 1 }); })()); { const p = gr.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, mH(p.getX(i), p.getZ(i))); gr.geometry.computeVertexNormals(); } gr.receiveShadow = true; M.add(gr);
  for (let i = 0; i < 22; i++) { const r = rnd(i + 20), x = -14 + r() * 28, z = -14 + r() * 18; const c = new THREE.Mesh(new THREE.TorusGeometry(0.4 + r() * 1.3, 0.16, 10, 32).rotateX(Math.PI / 2).scale(1, 0.22, 1), new THREE.MeshStandardMaterial({ map: TEX.moon, bumpMap: TEX.moon, bumpScale: 2, color: "#c4c4c0", roughness: 1 })); c.position.set(x, mH(x, z) + 0.04, z); c.receiveShadow = true; M.add(c); }
  w.rocks = Array.from({ length: 9 }, (_, i) => { const r = rnd(i + 50), x = 1 + r() * 7, z = -1 + r() * 5; const k = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22 + r() * 0.25, 1), new THREE.MeshStandardMaterial({ map: TEX.moon, bumpMap: TEX.moon, bumpScale: 4, color: "#a8a8a4", roughness: 1, flatShading: true })); k.position.set(x, mH(x, z) + 0.12, z); k.castShadow = true; M.add(k); return k; });
  w.lander = group(M, -3, mH(-3, -2), -2); { const l = w.lander; box(l, 1.6, 0.9, 1.6, T("#e8c84a", { emissive: "#5a4a00", emissiveIntensity: 0.2 }), 0, 1.25, 0); box(l, 1.2, 0.9, 1.2, "#c8ccd4", 0, 2.1, 0); cone(l, 0.4, 0.5, "#9aa0a8", 0, 2.8, 0, 8);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const leg = cyl(l, 0.04, 0.04, 1.3, "#c8ccd4", x * 0.85, 0.55, z * 0.85, 6); leg.rotation.set(z * 0.3, 0, -x * 0.3); cyl(l, 0.2, 0.2, 0.04, "#c8ccd4", x, 0.03, z, 12); }
    for (let i = 0; i < 6; i++) box(l, 0.5, 0.04, 0.06, "#d8d8dc", 0, 0.15 + i * 0.16, 1.02); box(l, 0.04, 1.0, 0.06, "#d8d8dc", -0.25, 0.55, 1.02); box(l, 0.04, 1.0, 0.06, "#d8d8dc", 0.25, 0.55, 1.02); }
  w.flag = group(M, 1.5, mH(1.5, -1), -1); cyl(w.flag, 0.025, 0.025, 2.0, "#d8d8dc", 0, 1.0, 0, 8); w.bar = cyl(w.flag, 0.02, 0.02, 1.0, "#d8d8dc", 0.5, 1.95, 0, 6); w.bar.rotation.z = Math.PI / 2;
  w.barGlow = cyl(w.flag, 0.06, 0.06, 1.05, glowMat("#ffe14a", 0.8), 0.5, 1.95, 0, 8); w.barGlow.rotation.z = Math.PI / 2; w.barGlow.castShadow = false;
  const ft = flagTex(); w.strips = Array.from({ length: 6 }, (_, i) => { const m = new THREE.MeshToonMaterial({ map: ft.clone(), side: THREE.DoubleSide }); m.map!.repeat.set(1 / 6, 1); m.map!.offset.set(i / 6, 0); m.map!.needsUpdate = true; const s = new THREE.Mesh(new THREE.PlaneGeometry(1 / 6, 0.6), m); s.position.set(0.04 + (i + 0.5) / 6, 1.64, 0); w.flag.add(s); return s; });
  w.print = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: printTex(), transparent: true, depthWrite: false })); w.print.position.set(-3, mH(-3, -0.4) + 0.03, -0.4); M.add(w.print);
  w.tracks = new THREE.Mesh(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: trackTex(), transparent: true, depthWrite: false })); w.tracks.position.set(-1, 0.5, 0); M.add(w.tracks);
  w.refl = group(M, 3.4, mH(3.4, 1.2), 1.2); box(w.refl, 0.9, 0.05, 0.6, "#c8a050", 0, 0.3, 0).rotation.x = -0.4; for (const x of [-0.35, 0.35]) cyl(w.refl, 0.02, 0.02, 0.3, "#d8d8dc", x, 0.15, 0, 6);
  w.earthS = sph(M, 7, new THREE.MeshStandardMaterial({ map: TEX.atmos, roughness: 0.8, emissive: "#ffffff", emissiveMap: TEX.atmos, emissiveIntensity: 0.15 }), -10, 8, -70); w.earthS.castShadow = false; w.earthS.rotation.y = 2.2;
  sph(w.earthS, 7.08, new THREE.MeshStandardMaterial({ map: TEX.clouds, transparent: true, opacity: 0.85, depthWrite: false, roughness: 1 }), 0, 0, 0).castShadow = false;
  w.earthS.add(new THREE.Mesh(new THREE.SphereGeometry(7.5, 64, 48), new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    vertexShader: "varying vec3 n;varying vec3 v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}",
    fragmentShader: "varying vec3 n;varying vec3 v;void main(){float f=pow(1.-max(dot(n,v),0.),3.);gl_FragColor=vec4(0.35,0.65,1.,1.)*f*1.8;}" })));
  w.dust = Array.from({ length: 36 }, () => { const d = sph(M, 0.035, "#a8a8a2", 0, -5, 0); d.castShadow = false; return d; });
  // ---------- Fernsehabend 1969 ----------
  const Tv = group(root, TV.x, 0, 0); box(Tv, 20, 0.1, 20, "#8a5a3a", 0, -0.05, 0); box(Tv, 20, 8, 0.2, "#d8a868", 0, 4, -3.4); box(Tv, 0.2, 8, 20, "#c89858", -5, 4, 0);
  box(Tv, 1.8, 1.4, 1.1, "#7a4a24", 0, 1.1, -2.4); w.tvScr = box(Tv, 1.3, 0.95, 0.04, T("#ffffff", { map: tvTex(), emissive: "#ffffff", emissiveMap: tvTex(), emissiveIntensity: 0.9 }), -0.1, 1.15, -1.84); for (const x of [-0.7, 0.7]) box(Tv, 0.08, 0.4, 0.08, "#4a2a14", x, 0.2, -2.4);
  box(Tv, 3.4, 0.5, 1.1, "#3a7a5a", 0, 0.45, 1.6); box(Tv, 3.4, 0.9, 0.3, "#3a7a5a", 0, 0.9, 2.1);
  // ---------- Labor ----------
  const Lb = group(root, LAB.x, 0, 0); box(Lb, 20, 0.1, 20, "#d8dce4", 0, -0.05, 0); box(Lb, 20, 8, 0.2, "#eef2f8", 0, 4, -3.4);
  box(Lb, 1.0, 1.1, 1.0, "#2a3a5a", 0, 0.55, 0); w.rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), T("#6a6a66")); w.rock.position.set(0, 1.35, 0); Lb.add(w.rock);
  box(Lb, 0.8, 0.8, 0.8, new THREE.MeshPhysicalMaterial({ color: "#dff4ff", transparent: true, opacity: 0.25, roughness: 0.05, depthWrite: false }), 0, 1.5, 0).castShadow = false;
  // ---------- Sternwarte bei Nacht + Laser ----------
  const Ob = group(root, OBS.x, 0, 0); box(Ob, 120, 0.1, 120, "#2a3a2a", 0, -0.05, 0); cyl(Ob, 2.2, 2.2, 2.4, "#d8d8dc", 0, 1.2, 0, 24);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), T("#eef0f4")); dome.position.set(0, 2.4, 0); Ob.add(dome); box(Ob, 0.7, 2.4, 0.2, "#1a1a2a", 0, 3.4, 2.1).rotation.x = -0.5;
  w.obsMoon = sph(Ob, 6, T("#e8e8e0", { emissive: "#b8b8b0", emissiveIntensity: 0.7 }), 30, 60, -90); w.obsMoon.castShadow = false;
  { const r = rnd(9), pos = new Float32Array(900 * 3); for (let i = 0; i < 900; i++) { const a = r() * 6.28, b = Math.acos(r()); pos.set([200 * Math.sin(b) * Math.cos(a), 200 * Math.cos(b), 200 * Math.sin(b) * Math.sin(a)], i * 3); } const g2 = new THREE.BufferGeometry(); g2.setAttribute("position", new THREE.BufferAttribute(pos, 3)); Ob.add(new THREE.Points(g2, new THREE.PointsMaterial({ color: "#ffffff", size: 1.5, sizeAttenuation: false, fog: false }))); }
  const A = V(0, 3.6, 1.6), Bm = V(30, 60, -90), mid = A.clone().lerp(Bm, 0.5), len = A.distanceTo(Bm);
  w.beam = cyl(Ob, 0.06, 0.06, len, glowMat("#3aff6a", 0.75), mid.x, mid.y, mid.z, 8); w.beam.quaternion.setFromUnitVectors(V(0, 1, 0), Bm.clone().sub(A).normalize()); w.beam.castShadow = false;
  w.pulse = sph(Ob, 0.8, glowMat("#b8ffc8", 1), 0, 0, 0); w.pulse.castShadow = false; w.pA = A; w.pB = Bm;
  w.pov = makePov(root, "#eef0f4", camTex(), 0.3, 0.22); w.pov2 = makePov(root, "#eef0f4", reflTex(), 0.32, 0.22);
  return w;
};

const STU: Env = { bg: "#0a0a12", sky: "#c8c8d8", ground: "#3a3a40", hemi: 1.1, sun: 2.6, sunC: "#fff4d8", sunDir: [2, 6, 5] };
const DAY: Env = { bg: "#8ad0ff", sky: "#eaf6ff", ground: "#6a8a5a", hemi: 1.6, sun: 2.6, sunC: "#fff0d8", fog: 0.004 };
const LUNA: Env = { bg: "#000003", sky: "#c8c8d8", ground: "#8a8a86", hemi: 0.4, sun: 3.8, sunC: "#ffffff", sunDir: [-7, 3, 3], exp: 1.15 };
const HOME: Env = { bg: "#2a1a10", sky: "#ffd8a8", ground: "#8a5a3a", hemi: 1.3, sun: 1.6, sunC: "#ffd8a0", sunDir: [3, 6, 6] };
const LABE: Env = { bg: "#eef2f8", sky: "#ffffff", ground: "#d8dce4", hemi: 1.6, sun: 2.0, sunC: "#ffffff" };
const NIGHT: Env = { bg: "#060a1a", sky: "#6a7ab8", ground: "#2a3a2a", hemi: 0.8, sun: 1.0, sunC: "#a8b8ff", sunDir: [4, 6, 4] };
type Shot = { pos: K3[]; look: K3[]; env: Env; fov?: number; pov?: number };
const sh = (pos: K3[], look: K3[], env: Env, fov?: number, pov = 0): Shot => ({ pos, look, env, fov, pov });
const mp = (x: number, dy: number, z: number): K3 => [MOON.x + x, mH(x, z) + dy, z];
const SHOTS: Shot[] = [
  sh(off(STUDIO, [0.6, 1.6, 3.4], [1.2, 2.6, 8.6]), off(STUDIO, [0.6, 1.1, -3], [0.2, 1.6, -2]), STU),                   // 0 Hook: Mondset → Studio enthüllt
  sh(off(STUDIO, [3.6, 1.4, 6.0], [3.0, 1.35, 5.2]), off(STUDIO, [1.8, 1.0, 1.6]), STU),                                 // 1 Kiro im Studio
  sh(off(LAUNCH, [-14, 3, 22], [-8, 9, 18]), off(LAUNCH, [0, 6, 0], [0, 16, 0]), DAY),                                   // 2 Start Saturn V (→ Leiter)
  sh(off(TV, [4.6, 3.0, 4.4], [4.0, 2.8, 3.8]), off(TV, [-0.4, 0.8, 0.2]), HOME),                                     // 3 Fernsehabend
  sh([mp(4.2, 1.6, 4.8), mp(3.4, 1.5, 4.0)], [mp(1.4, 1.2, -1)], LUNA),                                                 // 4 Flagge weht?
  sh([mp(2.6, 1.9, 1.6), mp(2.3, 1.85, 1.3)], [mp(1.9, 1.6, -1)], LUNA),                                                // 5 Querstange
  sh([mp(-0.6, 1.2, 3.2), mp(-0.4, 1.2, 2.9)], [mp(0.8, 1.1, -1.2), mp(1.4, 1.1, -1.2)], LUNA, 50, 1),                 // 6 EGO: Foto, keine Sterne
  sh([mp(-1.5, 2.2, 6.5), mp(-0.6, 2.0, 5.6)], [mp(0.4, 0.9, 0.5)], LUNA),                                              // 7 heller Boden
  sh([mp(7.5, 1.0, 5.5), mp(6.4, 1.0, 5.2)], [mp(4, 0.2, 1.5)], LUNA),                                                  // 8 Schatten schief?
  sh([mp(4.5, 7, 7), mp(5, 6, 5.5)], [mp(4.2, 0, 1.5)], LUNA),                                                          // 9 von oben: Hügel
  sh([mp(-3.4, 0.9, 4.4), mp(-2.9, 0.9, 4.0)], [mp(-0.4, 0.6, 1.0)], LUNA),                                             // 10 Staub in Bögen
  sh(off(LAB, [1.6, 1.8, 4.4], [1.1, 1.7, 3.9]), off(LAB, [0, 1.1, 0.3]), LABE),                                         // 11 Mondgestein
  sh([mp(3.0, 1.25, 2.6), mp(3.2, 1.2, 2.3)], [mp(3.4, 0.3, 1.2)], LUNA, 55, 2),                                       // 12 EGO: Spiegel aufstellen
  sh(off(OBS, [9, 2, 13], [7.5, 2.4, 12]), off(OBS, [0.8, 2.6, 0], [4, 9, -14]), NIGHT),                                      // 13 Laser
  sh([mp(-1, 34, 0.4), mp(-1, 30, 0.2)], [mp(-1, 0, 0)], LUNA, 30),                                                     // 14 Sondenfoto von oben
  sh([mp(-0.2, 1.3, 4.6), mp(0.2, 1.4, 4.0)], [mp(0.4, 1.0, 0.5)], LUNA),                                               // 15 FALSCH
  sh(off(STUDIO, [2.6, 1.45, 5.0], [2.3, 1.4, 4.6]), off(STUDIO, [1.8, 1.0, 1.6]), STU),                                // 16 Kommentar
  sh(off(STUDIO, [2.3, 1.4, 4.6], [0.6, 1.6, 3.4]), off(STUDIO, [1.8, 1.0, 1.6], [0.6, 1.1, -3]), STU),                 // 17 Outro → Start
];
const LADDER = sh([mp(-0.4, 1.3, 3.4), mp(-0.9, 1.2, 3.0)], [mp(-3, 1.0, -0.8)], LUNA);                                    // 2b erster Schritt

const frame = (t: number, w: any): Frame => {
  const k = segAt(t), u = shotU(t, S[k], S[k + 1]); const tN = W(2, "Neil"); const alt = k === 2 && t > tN;
  const s = alt ? LADDER : SHOTS[k], uu = alt ? shotU(t, tN, S[3]) : k === 2 ? shotU(t, S[2], tN) : u; const acts: Act[] = [], fx: FxA[] = [];
  const cam = { pos: path(s.pos, uu), look: path(s.look, uu), fov: s.fov ?? 44 };
  if (!s.pov && ![2, 9, 13, 14, 17].includes(k)) subCut(cam, t, S[k], S[k + 1], k);
  const hopEnv = alt ? undefined : droneHop(cam, t, S, k, SHOTS);
  w.helm.forEach((h: THREE.Mesh) => (h.visible = false)); let hi = 0;
  const astro = (o: Outfit, p: THREE.Vector3, expr: any, opts: any = {}, yaw?: number) => { acts.push({ o, p, expr, opts, yaw }); const h = w.helm[hi++]; if (!h) return; h.visible = true; h.position.copy(p).add(V(0, o.build === "kid" ? 1.13 : 1.45, 0)); h.scale.setScalar(o.build === "kid" ? 1 : 0.9); };
  // Studio: Scheinwerfer schwenken leicht
  w.spots.forEach((g2: THREE.Group, i: number) => (g2.rotation.y = Math.sin(t * 0.7 + i) * 0.15));
  // Rakete hebt ab
  const lift = k === 2 && !alt ? sm(S[2] + 0.4, tN, t) : 0; w.rocket.position.y = 0.4 + lift * lift * 14; w.flame.scale.set(1, 1 + 0.3 * Math.sin(t * 30), 1); w.flame.visible = k === 2;
  w.smoke.forEach((m: THREE.Mesh, i: number) => { const a = m.userData.a, r = 1.5 + lift * 6 * (0.6 + 0.4 * Math.sin(i)); m.position.set(LAUNCH.x + Math.cos(a) * r - LAUNCH.x, 0.8 + (i % 3) * 0.5, Math.sin(a) * r); m.scale.setScalar(0.5 + lift * 1.6); m.visible = k === 2; });
  // Mond: Flagge wackelt nur, solange am Mast gedreht wird
  const twist = k === 4 ? 1 : k === 5 ? 1 - sm(W(5, "Danach") - 0.3, W(5, "Danach") + 0.3, t) : 0; w.flag.rotation.y = twist * Math.sin(t * 7) * 0.25;
  w.strips.forEach((m: THREE.Mesh, i: number) => { m.rotation.y = twist * Math.sin(t * 9 - i * 0.9) * 0.35; m.position.z = twist * Math.sin(t * 9 - i * 0.9) * 0.04; });
  w.barGlow.visible = k === 5 && t > W(5, "Querstange") - 0.1 && t < W(5, "wackelt"); w.stars.visible = k === 14 ? false : true;
  // Staub: Bögen ohne Luft (Satz 10)
  const kick = k === 10 ? (t - S[10] - 0.3) % 1.6 : -1;
  w.dust.forEach((d: THREE.Mesh, i: number) => { if (kick < 0) { d.visible = false; return; } const r = rnd(i + 11), vx = 0.6 + r() * 1.4, vy = 1.0 + r() * 1.0, vz = (r() - 0.5) * 0.8, g = 1.62, tt = kick * 1.3;
    const y = 0.15 + vy * tt - 0.5 * g * tt * tt; d.visible = y > 0; d.position.set(-0.9 + vx * tt, mH(-0.9, 1.2) + Math.max(0, y), 1.2 + vz * tt); });
  w.print.visible = alt || k >= 3; w.earthS.visible = s.env === LUNA; w.tracks.visible = k === 14;
  // Laser-Puls: hin und zurück in ~2,5 s
  const lp = k === 13 ? ((t - S[13] - 0.4) % 2.5) / 2.5 : -1; w.pulse.visible = lp >= 0; if (lp >= 0) w.pulse.position.copy(w.pA.clone().lerp(w.pB, lp < 0.5 ? lp * 2 : 2 - lp * 2)); w.beam.visible = k === 13;
  (w.tvScr.material as THREE.MeshToonMaterial).emissiveIntensity = 0.8 + 0.15 * Math.sin(t * 40);
  w.rock.rotation.y = t * 0.6;
  // Figuren
  const KS = V(STUDIO.x + 1.8, 0, 1.6);
  if (k === 0 || k === 1 || k === 16 || k === 17) { let e: any = "puzzled", o: any = { arm: "point", armK: 1 };
    if (k === 1) { e = "grin"; } if (k === 16) { e = "grin"; o = { arm: "chest" }; fx.push({ k: "q", p: KS.clone().add(V(0.32, 1.65, 0)), s: 0.3 * pop(t, S[16] + 0.3) }); } if (k === 17) { e = "delighted"; o = { wave: Math.sin(t * 9) * 0.5 + 0.5 }; }
    acts.push({ o: KIRO, p: KS, expr: e, opts: o }); if (k <= 1) acts.push({ o: CREW, p: V(STUDIO.x - 2.0, 0, 2.4), expr: "smile", opts: { arm: "point", armK: 1 } }); }
  if (alt) { const step = sm(tN + 0.3, tN + 1.6, t); astro(ASTRO, V(MOON.x - 3, mH(-3, -0.9) + 0.6 * (1 - step), -0.9 + 0.5 * step), "awe", { arm: "reach", armK: 1 }); }
  if (k === 3) { for (let i = 0; i < 3; i++) acts.push({ o: { ...people(i + 2), skin: undefined } as Outfit, p: V(TV.x - 1.0 + i * 0.9, 0.55, 1.6), expr: i === 1 ? "joy" : "awe", opts: { mode: "sit", arm: i === 1 ? "up" : "chest", armK: 1 }, yaw: Math.PI }); acts.push({ o: KIRO, p: V(TV.x + 1.6, 0, -0.2), expr: "delighted", opts: { arm: "up", armK: 1 } }); }
  if (k === 4 || k === 5) astro(ASTRO, V(MOON.x + 1.2, mH(1.2, -0.6), -0.6), "smile", { arm: "reach", armK: twist });
  if (k === 4) astro(KASTRO, V(MOON.x + 3.0, mH(3.0, 1.6), 1.6), "smile", { arm: "point", armK: 1 });
  if (k === 7 || k === 15) astro(KASTRO, V(MOON.x + 0.4, mH(0.4, 0.5), 0.5), k === 15 ? "joy" : "aha", { arm: "up", armK: 1 });
  if (k === 8 || k === 9) astro(KASTRO, V(MOON.x + 2.6, mH(2.6, 2.4), 2.4), "puzzled", { arm: "point", armK: 1 });
  if (k === 10) astro(KASTRO, V(MOON.x - 1.0, mH(-1.0, 1.0), 1.0), "delighted", { mode: "stroll", phase: t * 3 });
  if (k === 6) astro(ASTRO, V(MOON.x + 1.0, mH(1.0, -1.4), -1.4), "smile", { wave: Math.sin(t * 7) * 0.5 + 0.5 });
  if (k === 11) for (let i = 0; i < 2; i++) acts.push({ o: { ...SCI, jacket: i ? "#f4f4f4" : "#eef4ff" } as Outfit, p: V(LAB.x - 0.9 + i * 1.8, 0, 0.5), expr: i ? "awe" : "delighted", opts: i ? { prop: "magnifier", reach: 0.8 } : { arm: "point", armK: 1 } });
  if (k === 13) acts.push({ o: KIRO, p: V(OBS.x + 3.6, 0, 5.4), expr: "awe", opts: { arm: "point", armK: 1 } });
  const ego = k === 6 || k === 12;
  placePov(w.pov, cam.pos, cam.look, t, s.pov === 1, 0.75);
  placePov(w.pov2, cam.pos, cam.look, t, s.pov === 2, 0.3 + 0.3 * sm(S[12], S[12] + 1.5, t)); void ego;
  react(acts, fx, ({ 3: "stars", 15: "stars" } as Record<number, string>)[k]); // Kiro reagiert
  return { cam, env: hopEnv ?? s.env, acts, fx };
};

const Hook: React.FC<{ t: number }> = ({ t }) => { if (t >= S[1]) return null; const p = 1 + 0.03 * Math.sin(t * 6); const out = Math.min(1, Math.max(0, (S[1] - t) / 0.25));
  return (<div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: out, transform: `scale(${p})` }}>
    <div style={{ ...txt(100, "#ffffff"), textAlign: "center" }}>Mondlandung 1969 –<br /><span style={{ color: "#ffe14a" }}>nur im Studio?</span> 🎬🌕</div></div>); };
// Fotos (nachgestellt): Blitz + Polaroid-Rahmen; Sondenfoto in Graustufen
const Flash: React.FC<{ t: number; at: number; until: number; label: string; gray?: boolean }> = ({ t, at, until, label, gray }) => { if (t < at - 0.05 || t >= until) return null; const fl = Math.max(0, 1 - (t - at) / 0.35);
  return (<><div style={{ position: "absolute", left: 120, right: 120, top: 500, height: 900, border: "24px solid #ffffff", borderBottomWidth: 110, boxShadow: "0 20px 60px rgba(0,0,0,0.6)", backdropFilter: gray ? "grayscale(1) contrast(1.2)" : undefined }}><div style={{ position: "absolute", bottom: -92, left: 0, right: 0, textAlign: "center", ...txt(54, "#241726", 0) }}>{label}</div></div>
    <div style={{ position: "absolute", inset: 0, background: "#ffffff", opacity: fl }} /></>); };
// Echtes Foto (NASA, gemeinfrei) als kurze Einblendung mit Quelle
const Real: React.FC<{ t: number; a: number; b: number; src: string; label: string }> = ({ t, a, b, src, label }) => { if (t < a || t >= b) return null; const u = Math.min(1, (t - a) / 0.25), o = Math.min(u, Math.max(0, (b - t) / 0.2));
  return (<div style={{ position: "absolute", left: 110, right: 110, top: 560, opacity: o, transform: `scale(${0.85 + 0.15 * u}) rotate(${-2 + 2 * u}deg)` }}><div style={{ background: "#ffffff", padding: "22px 22px 100px", boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }}><Img src={staticFile(src)} style={{ width: "100%", display: "block" }} />
    <div style={{ position: "absolute", bottom: 22, left: 0, right: 0, textAlign: "center", ...txt(46, "#241726", 0) }}>{label}</div></div></div>); };
const Ov: React.FC = () => { const t = useT(); return (<>
  <Flash t={t} at={W(6, "Sterne")} until={S[7]} label="📷 Mond-Foto: keine Sterne" />
  <Flash t={t} at={W(14, "fotografiert")} until={S[15]} label="🛰️ NASA-Sonde: Fußwege" gray />
  <Hook t={t} />
  <Real t={t} a={W(2, "Apollo")} b={W(2, "Neil") - 0.1} src="nasa-launch.jpg" label="📸 Echt: Start Apollo 11 · 16.7.1969" />
  <Real t={t} a={W(2, "Fuß")} b={S[3]} src="nasa-footprint.jpg" label="📸 Echt: Fußabdruck · Apollo 11" />
  <Real t={t} a={W(4, "Ohne")} b={S[5]} src="nasa-flag.jpg" label="📸 Echt: Flagge · Apollo 11" />
  <Real t={t} a={W(12, "Astronauten")} b={S[13]} src="nasa-experiments.jpg" label="📸 Echt: Experimente · Apollo 11" />
  <Pop t={t} a={S[1]} b={S[2]} top={420}><Box>👀 Der stärkste Beweis: gleich</Box></Pop>
  <Pop t={t} a={S[2]} b={W(2, "Neil")} top={420}><Box bg="#ffe14a">🚀 Apollo 11 · Juli 1969</Box></Pop>
  <Pop t={t} a={W(2, "Fuß")} b={S[3]} top={420}><Box>👣 erster Schritt</Box></Pop>
  <Pop t={t} a={W(3, "sechshundert")} b={S[4]} top={420}><div style={txt(104, "#ffe14a")}>📺 <Num t={t} a={W(3, "sechshundert")} v={600} /> Mio.</div></Pop>
  <Pop t={t} a={S[4]} b={S[5]} top={420}><Box bg="#ffe14a">Mythos 1: Die Flagge weht 🏳️</Box></Pop>
  <Pop t={t} a={W(5, "Querstange")} b={S[6]} top={420}><Box bg="#3ad85a" col="#fff">➖ Querstange oben</Box></Pop>
  <Pop t={t} a={S[6]} b={W(6, "Sterne")} top={420}><Box bg="#ffe14a">Mythos 2: keine Sterne ✨</Box></Pop>
  <Pop t={t} a={S[7]} b={S[8]} top={420}><Box bg="#3ad85a" col="#fff">☀️ Boden zu hell → Sterne zu schwach</Box></Pop>
  <Pop t={t} a={S[8]} b={S[9]} top={420}><Box bg="#ffe14a">Mythos 3: schiefe Schatten 🔦</Box></Pop>
  <Pop t={t} a={W(9, "Hügel")} b={S[10]} top={420}><Box bg="#3ad85a" col="#fff">⛰️ Hügel + Krater</Box></Pop>
  <Pop t={t} a={W(10, "Bögen")} b={S[11]} top={420}><Box>🌙 keine Luft → keine Staubwolke</Box></Pop>
  <Pop t={t} a={W(11, "dreihundertzweiundachtzig")} b={S[12]} top={420}><div style={txt(104, "#ffe14a")}>🪨 <Num t={t} a={W(11, "dreihundertzweiundachtzig")} v={382} /> kg</div></Pop>
  <Pop t={t} a={W(12, "Spiegel")} b={S[13]} top={420}><Box bg="#ffe14a">🪞 Spiegel auf dem Mond</Box></Pop>
  <Pop t={t} a={W(13, "zweieinhalb")} b={S[14]} top={420}><div style={txt(110, "#3aff6a")}>⏱️ <Num t={t} a={W(13, "zweieinhalb")} v={2.5} dec={1} /> s</div></Pop>
  <Stamp t={t} a={W(15, "Falsch")} b={S[16]} text="FALSCH" col="#e2453c" />
  <Pop t={t} a={S[16]} b={S[17]} top={420}><Box>Wärst du<br />mitgeflogen? 💬</Box></Pop>
  <Pop t={t} a={S[17]} b={END} top={420}><Box bg="#e2453c" col="#fff">Folgen für mehr ➕</Box></Pop>
  <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", ...txt(34, "#ffffff", 6), opacity: t > S[2] && t < S[16] ? 0.85 : 0 }}>nachgestellt</div>
</>); };
export const Film: React.FC = () => { const [ok, setOk] = useState(false); const [h] = useState(() => delayRender("tex")); useEffect(() => { texP.then(() => { setOk(true); continueRender(h); }); }, []); return ok ? <Shell build={build} frame={shock(frame, TC)} bg="#0a0a12"><Ov /></Shell> : null; };
void cl; void cone;

void earthTex;
