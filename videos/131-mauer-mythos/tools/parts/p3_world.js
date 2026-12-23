// =====================================================================
// ZONE (Video 131 „Mauer-Mythos“): Mond x 0 · Chinesische Mauer x 600 · Raumstation x 1200
// =====================================================================
// ---------- Erd-Textur (Tag / Nacht), prozedural ----------
const EARTH_LAND = (() => { const r = mulberry32(77), L = []; const C = [[0.13, 0.32, 9], [0.2, 0.62, 7], [0.5, 0.3, 9], [0.52, 0.55, 8], [0.68, 0.3, 12], [0.78, 0.68, 5], [0.62, 0.9, 6], [0.3, 0.92, 5]];
  for (const [cx, cy, n] of C) for (let i = 0; i < n * 5; i++) L.push([cx + (r() - 0.5) * 0.12 * Math.sqrt(n / 6), cy + (r() - 0.5) * 0.16 * Math.sqrt(n / 6), 8 + r() * 26]); return L; })();
const earthTex = (night) => canvasTex(1024, 512, (c, w, h) => { c.fillStyle = night ? "#050a1a" : "#2a6ad8"; c.fillRect(0, 0, w, h); const r = mulberry32(5);
  for (const [x, y, s] of EARTH_LAND) { c.fillStyle = night ? "#0c1222" : (y < 0.12 || y > 0.88 ? "#f4f8ff" : ["#4a9a3e", "#7aa04a", "#c8a860", "#3f8a36"][Math.floor(r() * 4)]); c.beginPath(); c.arc(x * w, y * h, s, 0, 7); c.fill(); }
  if (night) { for (const [x, y, s] of EARTH_LAND) if (r() < 0.5 && y > 0.15 && y < 0.85) for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(255,${200 + r() * 50},${90 + r() * 60},${0.5 + r() * 0.5})`; c.fillRect(x * w + (r() - 0.5) * s * 1.4, y * h + (r() - 0.5) * s * 1.4, 2 + r() * 3, 2 + r() * 3); } }
  else { c.fillStyle = "rgba(255,255,255,0.75)"; for (let i = 0; i < 90; i++) { c.beginPath(); c.ellipse(r() * w, r() * h, 10 + r() * 40, 4 + r() * 10, r(), 0, 7); c.fill(); } } });
const ETEX = { day: earthTex(false), night: earthTex(true) };
const earthMat = new THREE.MeshStandardMaterial({ map: ETEX.day, roughness: 0.7, emissive: "#ffffff", emissiveMap: ETEX.night, emissiveIntensity: 0 });
// Sternenhimmel
{ const g = new THREE.BufferGeometry(), r = mulberry32(3), P = []; for (let i = 0; i < 2500; i++) { const a = r() * 2 * PI, b = Math.acos(2 * r() - 1), R = 900; P.push(Math.sin(b) * Math.cos(a) * R, Math.cos(b) * R, Math.sin(b) * Math.sin(a) * R); } g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  const st = new THREE.Points(g, new THREE.PointsMaterial({ color: "#ffffff", size: 2.2, sizeAttenuation: false, fog: false, toneMapped: false })); var STARF = st; ZONE.add(st); }
// ---------- Mond ----------
const MOON = V(0, 0, 0);
{ const geo = new THREE.PlaneGeometry(220, 220, 160, 160).rotateX(-PI / 2); const p = geo.attributes.position, r = mulberry32(21); const CR = Array.from({ length: 50 }, () => [(r() - 0.5) * 120, (r() - 0.5) * 120, 1.5 + r() * 6]);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let y = 0.25 * Math.sin(x * 0.3) * Math.cos(z * 0.25); for (const [cx, cz, R] of CR) { const d = Math.hypot(x - cx, z - cz) / R; if (d < 1.4) y += d < 1 ? -0.5 * R * 0.25 * (1 - d * d) : 0.25 * R * 0.25 * Math.sin((d - 1) / 0.4 * PI); } if (Math.hypot(x, z) < 4) y *= 0.15; p.setY(i, y); }
  geo.computeVertexNormals(); const m = mesh(geo, M("#8e8e8a", { roughness: 0.95, flatShading: true }), MOON.x, 0, MOON.z); m.receiveShadow = true; ZONE.add(m); }
const EARTH = mesh(new THREE.SphereGeometry(11, 64, 40), earthMat); EARTH.position.set(MOON.x + 8, 22, MOON.z - 62); ZONE.add(EARTH);
const EGLOW = glow("#6ab0ff", 27, 0.5); EGLOW.position.copy(EARTH.position); ZONE.add(EGLOW);
const moonL = new THREE.PointLight("#ffffff", 0, 30, 1.2); moonL.position.set(MOON.x + 3, 5, MOON.z + 4); ZONE.add(moonL);
const FLAG = new THREE.Group(); { const p = cyl(0.03, 0.03, 2.2, M("#ddd", { metalness: 0.6 }), 8); p.position.y = 1.1; FLAG.add(p); const f = signMesh("MOND-BASIS", 1.2, 0.7, "#2e6ad8", "#ffffff", 170); f.position.set(0.62, 1.8, 0); FLAG.add(f); FLAG.position.set(MOON.x + 3.4, 0, MOON.z - 2.8); ZONE.add(FLAG); }
const COIN = cyl(0.09, 0.09, 0.012, M("#f2c418", { metalness: 0.85, roughness: 0.25 }), 28); COIN.rotation.x = PI / 2; COIN.visible = false; ZONE.add(COIN);
// ---------- Chinesische Mauer (1 Einheit ≈ 1 m) ----------
const WALLZ = V(600, 0, 0);
const HGT = (x, z) => 14 * Math.sin(x * 0.018 + 1) * Math.cos(z * 0.02) + 7 * Math.sin(x * 0.05 + z * 0.03) + 3 * Math.sin(x * 0.13) * Math.sin(z * 0.11);
const WPATH = (u) => { const x = -160 + u * 320; return V(x, 0, 18 * Math.sin(x * 0.022) + 6 * Math.sin(x * 0.07)); };   // lokal (relativ zu WALLZ)
{ const geo = new THREE.PlaneGeometry(420, 420, 180, 180).rotateX(-PI / 2); const p = geo.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const y = HGT(x, z); p.setY(i, y); const c = new THREE.Color().setHSL(0.24 + 0.04 * Math.sin(x * 0.1), 0.35, 0.3 + y * 0.006 + 0.04 * Math.sin(z * 0.3)); if (y > 15) c.lerp(new THREE.Color("#a89a80"), 0.5); col.push(c.r, c.g, c.b); }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); const m = mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }), WALLZ.x, 0, WALLZ.z); m.receiveShadow = true; ZONE.add(m); }
const WSEG = []; { const N = 160, stone = M("#b8a888", { roughness: 0.9 }), seg = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), stone, N), cren = new THREE.InstancedMesh(new THREE.BoxGeometry(0.7, 0.9, 0.5), stone, N * 2); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, a = WPATH(u - 0.5 / N), b = WPATH(u + 0.5 / N), c = WPATH(u); const y = HGT(c.x, c.z); q.setFromAxisAngle(V(0, 1, 0), Math.atan2(-(b.z - a.z), b.x - a.x)); WSEG.push({ p: V(WALLZ.x + c.x, y + 5, WALLZ.z + c.z), q: q.clone() });
    m4.compose(V(WALLZ.x + c.x, y + 1.5, WALLZ.z + c.z), q, V(a.distanceTo(b) + 0.15, 7, 5)); seg.setMatrixAt(i, m4);
    for (const s of [-1, 1]) { const o = V(0, 0, s * 2.35).applyQuaternion(q); m4.compose(V(WALLZ.x + c.x + o.x, y + 5.45, WALLZ.z + c.z + o.z), q, V(1, 1, 1)); cren.setMatrixAt(i * 2 + (s > 0 ? 1 : 0), m4); } }
  seg.castShadow = seg.receiveShadow = cren.castShadow = true; ZONE.add(seg, cren);
  for (let i = 8; i < N; i += 18) { const w = WSEG[i]; const tw = box(7, 11, 7, stone); tw.position.set(w.p.x, w.p.y - 1.5, w.p.z); tw.quaternion.copy(w.q); tw.castShadow = true; ZONE.add(tw); const rf = box(7.6, 0.6, 7.6, M("#8a3a2a")); rf.position.set(w.p.x, w.p.y + 4.3, w.p.z); rf.quaternion.copy(w.q); ZONE.add(rf); } }
const wallAt = (u) => { const c = WPATH(u); return V(WALLZ.x + c.x, HGT(c.x, c.z) + 5, WALLZ.z + c.z); };
// Maßband über die Breite
const TAPE = new THREE.Group(); { const t = box(5, 0.06, 0.25, M("#ffd23a", { roughness: 0.4 })); TAPE.add(t); for (let i = 0; i <= 6; i++) { const m = box(0.03, 0.08, 0.26, M("#111")); m.position.x = -2.5 + i * 5 / 6; TAPE.add(m); } TAPE.visible = false; ZONE.add(TAPE); }
// ---------- Raumstation über der Erde ----------
const ISS = V(1200, 0, 0);
const BIGE = mesh(new THREE.SphereGeometry(140, 96, 64), earthMat); BIGE.position.set(ISS.x, -150, ISS.z); BIGE.rotation.set(0.3, 0, 0.2); ZONE.add(BIGE);
const ATM = mesh(new THREE.SphereGeometry(143, 64, 48), new THREE.MeshBasicMaterial({ color: "#6ab0ff", transparent: true, opacity: 0.18, side: THREE.BackSide, fog: false })); ATM.position.copy(BIGE.position); ZONE.add(ATM);
const STATION = new THREE.Group(); { const wh = M("#e8e8ec", { roughness: 0.5, metalness: 0.3 }), gold = M("#d8a840", { metalness: 0.8, roughness: 0.3 }), pan = new THREE.MeshStandardMaterial({ color: "#1a3a8a", roughness: 0.3, metalness: 0.6, emissive: "#0a1a4a", emissiveIntensity: 0.4 });
  const truss = box(14, 0.35, 0.35, M("#c8c8d0", { metalness: 0.5 })); STATION.add(truss);
  for (const x of [-6, -4.4, 4.4, 6]) for (const s of [-1, 1]) { const p = box(1.3, 0.04, 4.2, pan); p.position.set(x, 0, s * 2.4); STATION.add(p); }
  for (const [x, z, l] of [[0, 0, 3.2], [0, 2.6, 2.4], [0, -2.4, 2.2]]) { const m = cyl(0.55, 0.55, l, wh, 20); m.rotation.x = PI / 2; m.position.set(x, -0.7, z); STATION.add(m); }
  const cup = sph(0.5, new THREE.MeshStandardMaterial({ color: "#9ad0ff", roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0.7 }), 16); cup.position.set(0, -1.3, 0); STATION.add(cup);
  const rad = box(1.0, 0.03, 2.6, gold); rad.position.set(1.4, -0.7, 0); STATION.add(rad); STATION.position.set(ISS.x, 8, ISS.z); STATION.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(STATION); }
const issL = new THREE.PointLight("#ffffff", 0, 30, 1.2); issL.position.set(ISS.x + 4, 12, ISS.z + 6); ZONE.add(issL);
// Lupe (Luftbild): Berge mit kaum sichtbarer Mauer
const LUPE = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: canvasTex(512, 512, (c, w, h) => { const r = mulberry32(9); c.save(); c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 14, 0, 7); c.clip();
  c.fillStyle = "#7a8a5a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { c.fillStyle = `hsl(${60 + r() * 30},${20 + r() * 20}%,${30 + r() * 25}%)`; c.beginPath(); c.arc(r() * w, r() * h, 6 + r() * 30, 0, 7); c.fill(); }
  c.strokeStyle = "rgba(170,160,130,0.55)"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 300); for (let x = 0; x <= w; x += 16) c.lineTo(x, 300 + Math.sin(x * 0.03) * 60 + Math.sin(x * 0.11) * 12); c.stroke(); c.restore();
  c.strokeStyle = "#ffffff"; c.lineWidth = 16; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 14, 0, 7); c.stroke(); }), transparent: true, depthTest: false, toneMapped: false }));
LUPE.renderOrder = 12; LUPE.visible = false; ZONE.add(LUPE);
// ---------- Schilder ----------
mk("nurmauer", "nur die Mauer? 🔭", "#ffe14a", 5, 130); mk("lang", "20.000 km lang", "#ffe14a", 4.6, 150); mk("breit", "nur 6 m breit", "#ff6a6a", 4.6, 150);
mk("breitzaehlt", "Breite zählt, nicht Länge", "#ffffff", 5.6, 100); mk("km384", "384.000 km", "#ffe14a", 4.6, 160); mk("chance", "Mauer? Keine Chance!", "#ff6a6a", 5.4, 110);
mk("km400", "nur 400 km hoch", "#6ad8ff", 4.8, 140); mk("farbe", "gleiche Farbe wie die Berge", "#ffffff", 5.8, 92); mk("haar", "1 Haar aus 5 km 🔍", "#ffe14a", 5.2, 120);
mk("zitat", "„Ich habe die Mauer\nnicht gesehen.“", "#ffffff", 5.4, 100, 1.4); mk("yang", "Chinas 1. Astronaut, 2003", "#ffb02a", 5.6, 90); mk("lichter", "Städte bei Nacht ✨", "#ffe14a", 5, 130); mk("glas", "Gewächshaus-Felder", "#ffffff", 5.2, 120);
const STAMP = stampSign("FALSCH");
inst.flush();
// ---------- Figuren ----------
function astronaut(seed, flag) { const c = tagShadow(makeBlock({ seed, top: "#dfe2e8", pants: "#dfe2e8", shoe: "#c8c8d0", skin: "#e8b890", hair: "#2a1a10", hairStyle: "short", scale: 0.4 }, ZONE));
  const hel = sph(HR * 1.22, new THREE.MeshStandardMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.3, depthWrite: false }), 24); hel.position.set(0, HC, 0); c.neck.add(hel);
  const ring = mesh(new THREE.TorusGeometry(HR * 1.1, 0.08, 8, 24).rotateX(PI / 2), M("#c8c8d0", { metalness: 0.6 })); ring.position.set(0, 0.05, 0); c.neck.add(ring);
  const pack = box(0.9, 1.1, 0.45, M("#e0e0e6", { roughness: 0.5 })); pack.position.set(0, 1.85, -0.5); c.root.add(pack); if (flag) { const f = signMesh(flag, 0.3, 0.2, "#e3262b", "#ffe14a", 120); f.position.set(0.32, 2.2, 0.27); c.root.add(f); } return c; }
const DU = astronaut(721); const ASTRO2 = astronaut(722, "★");
const TOUR = tagShadow(makeBlock({ seed: 723, top: "#e74c3c", pants: "#2c3446", shoe: "#f4f2ee", skin: "#e8b890", hair: "#2a1a10", hairStyle: "short", scale: 0.4 }, ZONE));
