// ===================== Gemeinsame Modelle (Fuß, Gehirn, Lego, Löwe, Boxring, Stempel) – ab Video 126 =====================
const clay = (c, r = 0.5) => M(c, { roughness: r });
// Riesen-Fuß (Knete): Sohle, Ferse, 5 Zehen, Knöchel. Zehen zeigen nach +z. Rückgabe { g, toes, nails }
function makeFoot(skin = "#e8b896", ankH = 1.2) { const g = new THREE.Group(); const m = clay(skin, 0.45);
  const sole = sph(1, m, 40); sole.scale.set(0.46, 0.26, 0.95); sole.position.set(0, 0.26, 0); g.add(sole);
  const heel = sph(0.36, m, 32); heel.position.set(0, 0.32, -0.72); g.add(heel);
  const ank = cyl(0.3, 0.36, ankH, m, 32); ank.position.set(0, 0.35 + ankH / 2, -0.55); g.add(ank);
  const toes = [], nails = []; const TX = [-0.3, -0.12, 0.05, 0.2, 0.33], TR = [0.16, 0.12, 0.11, 0.1, 0.085];
  TX.forEach((x, i) => { const t = new THREE.Group(); t.position.set(x, 0.18, 0.92 - i * 0.07 - Math.abs(i - 1) * 0.02); const s = sph(TR[i], m, 24); s.scale.set(1, 0.9, 1.25); t.add(s);
    const n = sph(TR[i] * 0.62, M("#f6d8cc", { roughness: 0.2 }), 16); n.scale.set(1, 0.4, 0.9); n.position.set(0, TR[i] * 0.62, TR[i] * 0.45); t.add(n); g.add(t); toes.push(t); nails.push(n); });
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return { g, toes, nails, m }; }
// Gehirn: zwei gefaltete Hälften + Kleinhirn + Stamm. Rückgabe { g, mat }
function brainHalf(seed) { const geoB = new THREE.SphereGeometry(1, 150, 110); const p = geoB.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize(); const f = Math.sin(n.x * 9 + Math.sin(n.y * 7 + seed) * 2.4 + Math.sin(n.z * 5) * 1.5) * Math.cos(n.y * 8 + Math.sin(n.z * 6 + seed) * 2.0) + 0.5 * Math.sin(n.z * 14 + n.x * 4 + seed);
    v.copy(n).multiplyScalar(1 + 0.018 * f - 0.07 * Math.exp(-(f * f) / 0.012)); p.setXYZ(i, v.x, v.y, v.z); } geoB.computeVertexNormals(); return geoB; }
function makeBrain(col = "#f2a6b4") { const g = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.42, emissive: "#000000" });
  for (const s of [-1, 1]) { const h = mesh(brainHalf(s * 3), mat); h.scale.set(0.5, 0.62, 0.86); h.position.set(s * 0.26, 0, 0); g.add(h); }
  const cb = mesh(brainHalf(7), M("#e08e9e", { roughness: 0.45 })); cb.scale.set(0.42, 0.22, 0.26); cb.position.set(0, -0.42, -0.5); g.add(cb);
  const st = cyl(0.12, 0.08, 0.6, M("#e898a6", { roughness: 0.5 })); st.position.set(0, -0.62, -0.25); st.rotation.x = 0.35; g.add(st);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return { g, mat }; }
// Legostein 2×4 (rot, glänzend), Einheit ≈ 1 = Länge
function makeLego(col = "#d8262b") { const g = new THREE.Group(); const m = M(col, { roughness: 0.22, metalness: 0.0 });
  const b = box(1, 0.36, 0.5, m, 0.02); b.position.y = 0.18; g.add(b);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const s = cyl(0.075, 0.075, 0.07, m, 20); s.position.set(-0.375 + i * 0.25, 0.395, -0.125 + j * 0.25); g.add(s); }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; }
// Löwe (Knete): Körper, Mähne, Kopf, Beine, Schwanz. Blick nach +z. Rückgabe { g, head, jaw, legs, tail }
function makeLion(mane = "#8a4a1a") { const g = new THREE.Group(); const fur = clay("#d8a050", 0.6), mm2 = clay(mane, 0.85);
  const body = sph(1, fur, 32); body.scale.set(0.55, 0.5, 1.1); body.position.set(0, 0.95, 0); g.add(body);
  const legs = [[-0.32, 0.6], [0.32, 0.6], [-0.32, -0.62], [0.32, -0.62]].map(([x, z]) => { const L = new THREE.Group(); L.position.set(x, 0.9, z); const c = mesh(new THREE.CapsuleGeometry(0.15, 0.62, 6, 14), fur); c.position.y = -0.45; L.add(c); const p = sph(0.17, fur, 14); p.scale.set(1, 0.6, 1.25); p.position.set(0, -0.86, 0.06); L.add(p); g.add(L); return L; });
  const head = new THREE.Group(); head.position.set(0, 1.4, 1.05); g.add(head);
  const r = mulberry32(9); for (let i = 0; i < 46; i++) { const a = r() * 6.28, e = (r() - 0.35) * 2.2; const q = sph(0.22 + r() * 0.08, mm2, 12); q.position.set(Math.cos(a) * Math.cos(e) * 0.5, Math.sin(e) * 0.45, -0.12 - Math.abs(Math.sin(a)) * 0.15 + Math.sin(a) * Math.cos(e) * 0.2); head.add(q); }
  const sk = sph(0.42, fur, 28); sk.scale.set(1, 0.95, 1.0); sk.position.set(0, 0, 0.2); head.add(sk);
  const mz = sph(0.24, clay("#ecc890"), 20); mz.scale.set(1.1, 0.75, 0.9); mz.position.set(0, -0.12, 0.52); head.add(mz);
  const nose = sph(0.08, clay("#3a2420", 0.3), 12); nose.scale.set(1.3, 0.8, 0.8); nose.position.set(0, -0.02, 0.72); head.add(nose);
  for (const s of [-1, 1]) { const e = sph(0.075, M("#f8e8a0", { roughness: 0.2 }), 14); e.position.set(s * 0.17, 0.12, 0.54); head.add(e); const p = sph(0.04, M("#111"), 10); p.position.set(s * 0.17, 0.12, 0.61); head.add(p);
    const ear = sph(0.11, fur, 12); ear.scale.set(1, 1, 0.5); ear.position.set(s * 0.3, 0.36, 0.1); head.add(ear); }
  const jaw = new THREE.Group(); jaw.position.set(0, -0.22, 0.42); head.add(jaw); const jm = sph(0.17, clay("#ecc890"), 16); jm.scale.set(1, 0.5, 0.9); jm.position.set(0, -0.04, 0.08); jaw.add(jm);
  const mouthIn = sph(0.15, M("#7a1a20"), 14); mouthIn.scale.set(1, 0.4, 0.6); mouthIn.position.set(0, 0.02, 0.1); jaw.add(mouthIn);
  for (const s of [-1, 1]) { const f = mesh(new THREE.ConeGeometry(0.03, 0.1, 8), M("#fffaf0")); f.rotation.x = PI; f.position.set(s * 0.08, -0.05, 0.62); head.add(f); }
  const tail = new THREE.Group(); tail.position.set(0, 1.1, -1.05); g.add(tail); const tc = mesh(new THREE.CapsuleGeometry(0.05, 0.9, 4, 8), fur); tc.position.set(0, -0.3, -0.3); tc.rotation.x = 0.8; tail.add(tc); const tuft = sph(0.12, mm2, 12); tuft.position.set(0, -0.62, -0.62); tail.add(tuft);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return { g, head, jaw, legs, tail }; }
function lionPose(L, t, mode = "walk", seed = 0) { const ph = t * 6 + seed;
  if (mode === "walk") L.legs.forEach((l, i) => (l.rotation.x = Math.sin(ph + (i === 0 || i === 3 ? 0 : PI)) * 0.45));
  else L.legs.forEach((l) => (l.rotation.x = 0));
  L.tail.rotation.set(0.2 + Math.sin(t * 2 + seed) * 0.15, Math.sin(t * 1.6 + seed) * 0.5, 0);
  L.jaw.rotation.x = mode === "roar" ? 0.55 + Math.sin(t * 20) * 0.05 : 0.05 + Math.max(0, Math.sin(t * 1.3 + seed)) * 0.08;
  L.head.rotation.set(mode === "roar" ? -0.25 : 0, Math.sin(t * 0.8 + seed) * 0.25, 0); }
// Großer Stempel (rot, schräg) als kamerafestes Schild
function stampSign(txt, col = "#e8262b") { const t = canvasTex(1024, 384, (c, W2, H2) => { c.translate(W2 / 2, H2 / 2); c.rotate(-0.12); c.strokeStyle = col; c.lineWidth = 26; c.strokeRect(-470, -150, 940, 300); c.fillStyle = col; c.font = "150px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, 0, 12); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.5), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false })); s.renderOrder = 11; s.visible = false; ZONE.add(s); return s; }
// Sterne / Schmerzblitze um einen Punkt (Cartoon)
const STARS = Array.from({ length: 8 }, (_, i) => { const s = signMesh(i % 2 ? "✦" : "★", 0.5, 0.5, "#00000000", i % 3 ? "#ffe14a" : "#ffffff", 400, { transparent: true, stroke: "#3a2200" }); s.material.depthTest = false; s.renderOrder = 9; s.visible = false; ZONE.add(s); return s; });
function starsAt(P, t, t0, dur = 1.6, R = 0.45) { const u = (t - t0) / dur; STARS.forEach((s, i) => { s.visible = u > 0 && u < 1; if (!s.visible) return; const a = t * 3.2 + i * 0.785; s.position.set(P.x + Math.cos(a) * R, P.y + 0.1 * Math.sin(a * 2), P.z + Math.sin(a) * R); s.quaternion.copy(camera.quaternion); s.scale.setScalar(Math.min(1, u * 6) * (1 - u) * 1.4 + 0.2); }); }
