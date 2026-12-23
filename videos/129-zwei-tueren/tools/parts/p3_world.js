// =====================================================================
// ZONE (Video 129 „Zwei Türen“): Türen-Halle x 0 · Steine/Nägel x 200 · Boxring x 400 · Löwengehege x 600
// =====================================================================
// ---------- Türen-Halle ----------
const HALL = V(0, 0, 0);
{ const fl = mesh(new THREE.CircleGeometry(16, 64).rotateX(-PI / 2), M("#1a1626", { roughness: 0.25, metalness: 0.4 }), 0, 0, 0); fl.receiveShadow = true; ZONE.add(fl);
  const wall = M("#2a2440", { roughness: 0.8 }); plain(14, 7, 0.3, wall, 0, 3.5, -3.6);
  const r = mulberry32(5); for (let i = 0; i < 50; i++) { const g = glow(["#7a5cff", "#ff2bd6", "#00e5ff"][i % 3], 0.2 + r() * 0.4, 0.35); g.position.set((r() - 0.5) * 14, 0.3 + r() * 6, -3.3 + r() * 6); ZONE.add(g); } }
function doorTex(icon, line, bg) { return canvasTex(512, 900, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, bg[0]); g.addColorStop(1, bg[1]); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 14; c.strokeRect(40, 40, w - 80, h / 2 - 60); c.strokeRect(40, h / 2 + 20, w - 80, h / 2 - 60);
  c.font = "230px 'Emoji', 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(icon, w / 2, h * 0.3); c.font = "92px 'Lilita One'"; c.fillStyle = "#ffffff"; c.strokeStyle = "#111"; c.lineWidth = 14; line.split("\n").forEach((ln, i) => { c.strokeText(ln, w / 2, h * 0.66 + i * 100); c.fillText(ln, w / 2, h * 0.66 + i * 100); });
  c.fillStyle = "#f2c418"; c.beginPath(); c.arc(w - 70, h / 2, 22, 0, 7); c.fill(); }); }
const DTEX = { q: [doorTex("❓", "Tür 1", ["#4a4a6a", "#2a2a40"]), doorTex("❓", "Tür 2", ["#4a4a6a", "#2a2a40"])], r1: [doorTex("🔥", "heiße\nSteine", ["#ff7a2a", "#a0200a"]), doorTex("📌", "Nagel-\nbett", ["#8a94a8", "#3a4054"])], r2: [doorTex("🥊", "Ali\nim Ring", ["#2e6ad8", "#0a1a5a"]), doorTex("🦁", "2 Löwen", ["#e8b020", "#8a4a0a"])] };
const DOORS = [-1, 1].map((s) => { const piv = new THREE.Group(); piv.position.set(s * 0.95 - 0.75, 0, -3.42); ZONE.add(piv);
  const d = mesh(new THREE.PlaneGeometry(1.5, 2.7), new THREE.MeshStandardMaterial({ map: DTEX.q[0], roughness: 0.6, side: THREE.DoubleSide })); d.position.set(0.75, 1.35, 0); piv.add(d);
  const fr = M("#d8c070", { metalness: 0.7, roughness: 0.3 }); plain(1.75, 0.14, 0.24, fr, s * 0.95, 2.78, -3.42); for (const x of [-0.82, 0.82]) plain(0.12, 2.85, 0.24, fr, s * 0.95 + x, 1.42, -3.42);
  const glowIn = signMesh("", 1.5, 2.7, "#fff6d8", "#000", 10, { glow: 1.5 }); glowIn.position.set(s * 0.95, 1.35, -3.5); ZONE.add(glowIn);
  const lamp = new THREE.PointLight(s < 0 ? "#ff9a5a" : "#9ac8ff", 0, 6, 1.6); lamp.position.set(s * 0.95, 2.0, -2.6); ZONE.add(lamp);
  return { piv, d, lamp, s }; });
const DOOR3 = (() => { const g = new THREE.Group(); const d = mesh(new THREE.PlaneGeometry(1.4, 2.5), new THREE.MeshStandardMaterial({ map: doorTex("❓", "Tür 3", ["#ff2b4a", "#5a0a1a"]), roughness: 0.6, emissive: "#ff2b4a", emissiveIntensity: 0.25 })); d.position.y = 1.25; g.add(d); const f = mesh(new THREE.TorusGeometry(0.02, 0.02, 4, 4), M("#000")); g.add(f); g.position.set(0, 0, -3.3); ZONE.add(g); return g; })();
const hallL = new THREE.PointLight("#c8b8ff", 14, 14, 1.4); hallL.position.set(0, 4.5, 1.5); ZONE.add(hallL);
// Abstimmungs-Karte (Canvas, pro Frame neu)
const voteC = document.createElement("canvas"); voteC.width = 1024; voteC.height = 560; const voteT = new THREE.CanvasTexture(voteC); voteT.colorSpace = THREE.SRGBColorSpace;
const VOTE = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.19), new THREE.MeshBasicMaterial({ map: voteT, transparent: true, depthTest: false, toneMapped: false })); VOTE.renderOrder = 12; VOTE.visible = false; ZONE.add(VOTE);
let voteKey = "";
function voteDraw(a, b, la, lb, ca, cb, win) { const key = [a.toFixed(3), b.toFixed(3), la, win].join(); if (key === voteKey) return; voteKey = key; const c = voteC.getContext("2d"), w = 1024, h = 560; c.clearRect(0, 0, w, h);
  c.fillStyle = "rgba(14,10,26,0.88)"; c.beginPath(); c.roundRect(10, 10, w - 20, h - 20, 50); c.fill(); c.strokeStyle = "#ffffff"; c.lineWidth = 8; c.stroke();
  c.textAlign = "center"; c.font = "62px 'Lilita One'"; c.fillStyle = "#ffe14a"; c.fillText("SO HABEN DIE MEISTEN GEWÄHLT", w / 2, 95);
  [[a, la, ca, 0], [b, lb, cb, 1]].forEach(([p, lab, col, i]) => { const y = 170 + i * 175; c.fillStyle = "#ffffff"; c.font = "60px 'Emoji', 'Lilita One'"; c.textAlign = "left"; c.fillText(lab, 60, y + 45);
    const x0 = 360, bw = 470; c.fillStyle = "rgba(255,255,255,0.15)"; c.beginPath(); c.roundRect(x0, y, bw, 80, 40); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(x0, y, Math.max(80, bw * p), 80, 40); c.fill();
    c.fillStyle = "#ffffff"; c.font = "70px 'Lilita One'"; c.textAlign = "right"; c.fillText(Math.round(p * 100) + " %", w - 50, y + 65); if (win === i) { c.font = "60px 'Emoji'"; c.textAlign = "left"; c.fillText("👑", x0 + Math.max(80, bw * p) - 70, y - 10); } });
  voteT.needsUpdate = true; }
// ---------- Steine (links) & Nagelbett (rechts) ----------
const PATH = V(200, 0, 0);
{ ground(PATH.x, PATH.z, 60, 60, M("#2a2218", { roughness: 0.95 })); for (const s of [-1, 1]) plain(2.2, 0.18, 12, M("#4a3a2a", { roughness: 0.9 }), PATH.x + s * 1.6, 0.09, PATH.z - 4); }
const STONES = []; { const r = mulberry32(17); for (let i = 0; i < 70; i++) { const s = sph(0.16 + r() * 0.1, new THREE.MeshStandardMaterial({ color: "#3a2a22", emissive: "#ff4a10", emissiveIntensity: 0.8 + r() * 0.8, roughness: 0.8 }), 10); s.scale.y = 0.55; s.position.set(PATH.x - 1.6 + (r() - 0.5) * 1.9, 0.22, PATH.z + 1.6 - r() * 11.5); ZONE.add(s); STONES.push(s); } }
const NAILS = new THREE.InstancedMesh(new THREE.ConeGeometry(0.018, 0.16, 6), M("#c8ccd4", { metalness: 0.9, roughness: 0.25 }), 2400); { const m4 = new THREE.Matrix4(); let i = 0; for (let x = 0; x < 20; x++) for (let z = 0; z < 120; z++) { m4.makeTranslation(PATH.x + 1.6 - 0.95 + x * 0.1, 0.26, PATH.z + 1.6 - z * 0.096); NAILS.setMatrixAt(i++, m4); } } NAILS.castShadow = true; ZONE.add(NAILS);
const SMOKE = Array.from({ length: 16 }, () => { const s = glow("#c8c0b8", 0.8, 0); s.material.blending = THREE.NormalBlending; ZONE.add(s); return s; });
const pathL = [new THREE.PointLight("#ff6a20", 18, 8, 1.6), new THREE.PointLight("#cfe0ff", 10, 8, 1.6)]; pathL[0].position.set(PATH.x - 1.6, 1.2, PATH.z - 2); pathL[1].position.set(PATH.x + 1.6, 2.4, PATH.z - 2); ZONE.add(...pathL);
// ---------- Boxring ----------
const RING = V(400, 0, 0), RH = 1.0, RS = 3.2;
{ const fl = mesh(new THREE.CircleGeometry(30, 64).rotateX(-PI / 2), M("#120e18", { roughness: 0.6 }), RING.x, 0, RING.z); fl.receiveShadow = true; ZONE.add(fl);
  const base = box(RS * 2 + 0.6, RH, RS * 2 + 0.6, M("#1a1a24", { roughness: 0.6 })); base.position.set(RING.x, RH / 2, RING.z); base.receiveShadow = true; ZONE.add(base);
  const mat = box(RS * 2 + 0.4, 0.06, RS * 2 + 0.4, M("#5a6a8a", { roughness: 0.85 })); mat.position.set(RING.x, RH + 0.03, RING.z); mat.receiveShadow = true; ZONE.add(mat);
  const logo = signMesh("CHAMP", 3, 1, "#00000000", "#c0392b", 220, { transparent: true }); logo.rotation.x = -PI / 2; logo.position.set(RING.x, RH + 0.065, RING.z); ZONE.add(logo);
  const post = M("#c0392b", { roughness: 0.4, metalness: 0.3 }); const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  C.forEach(([a, b], i) => { const p = cyl(0.1, 0.1, 1.5, i % 2 ? M("#2e6ad8", { roughness: 0.4, metalness: 0.3 }) : post, 16); p.position.set(RING.x + a * RS, RH + 0.75, RING.z + b * RS); p.castShadow = true; ZONE.add(p); });
  for (const [h, col] of [[0.45, "#c0392b"], [0.85, "#f4f2ee"], [1.25, "#2e6ad8"]]) for (let i = 0; i < 4; i++) { const [a1, b1] = C[i], [a2, b2] = C[(i + 1) % 4]; const L = RS * 2; const r = cyl(0.035, 0.035, L, M(col, { roughness: 0.5 }), 8); r.position.set(RING.x + (a1 + a2) / 2 * RS, RH + h, RING.z + (b1 + b2) / 2 * RS); if (a1 === a2) r.rotation.x = PI / 2; else r.rotation.z = PI / 2; ZONE.add(r); }
  const r = mulberry32(23); for (let i = 0; i < 120; i++) { const a = r() * 6.28, R = 7 + r() * 6; const h = mesh(new THREE.CapsuleGeometry(0.3, 0.55, 4, 8), M(["#2a2a3a", "#3a2a3a", "#2a3a4a", "#4a3a2a"][i % 4])); h.position.set(RING.x + Math.cos(a) * R, 0.6 + (R - 7) * 0.4, RING.z + Math.sin(a) * R); ZONE.add(h); }
  for (let i = 0; i < 4; i++) { const g = glow("#ffffff", 1.2, 0.5); g.position.set(RING.x + (i % 2 ? 3 : -3), 8, RING.z + (i < 2 ? 3 : -3)); ZONE.add(g); } }
const ringL = new THREE.SpotLight("#fff6e8", 70, 30, 0.6, 0.5, 1.2); ringL.position.set(RING.x, 12, RING.z + 2); ringL.target.position.set(RING.x, RH, RING.z); ringL.castShadow = true; ringL.shadow.mapSize.set(2048, 2048); ZONE.add(ringL, ringL.target);
const RBOARD = signMesh("RUNDE 1 · 5:00", 4, 0.8, "#111", "#ffe14a", 140, { glow: 0.8 }); RBOARD.position.set(RING.x, 5.5, RING.z - 6); ZONE.add(RBOARD);
// ---------- Löwengehege ----------
const ZOO = V(600, 0, 0);
{ const gr = canvasTex(256, 256, (c, w, h) => { const r = mulberry32(3); c.fillStyle = "#a8a050"; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = `hsl(${55 + r() * 20},${40 + r() * 15}%,${38 + r() * 16}%)`; c.fillRect(r() * w, r() * h, 2, 5); } }, [30, 30]);
  ground(ZOO.x, ZOO.z, 80, 80, new THREE.MeshStandardMaterial({ map: gr, roughness: 0.95 }));
  const r = mulberry32(61); for (let i = 0; i < 14; i++) { const a = r() * 6.28, R = 6 + r() * 6; const s = sph(0.8 + r() * 1.4, M("#9a8a70", { roughness: 0.95, flatShading: true }), 7); s.scale.y = 0.6; s.position.set(ZOO.x + Math.cos(a) * R, 0.3, ZOO.z - 3 + Math.sin(a) * R * 0.6 - 3); ZONE.add(s); }
  for (let i = 0; i < 40; i++) { const x = ZOO.x - 10 + i * 0.5; plain(0.06, 3.2, 0.06, M("#3a3a3a", { metalness: 0.6 }), x, 1.6, ZOO.z - 7); } plain(20, 0.06, 0.06, M("#3a3a3a", { metalness: 0.6 }), ZOO.x, 3.1, ZOO.z - 7); plain(20, 0.06, 0.06, M("#3a3a3a", { metalness: 0.6 }), ZOO.x, 1.6, ZOO.z - 7);
  for (let i = 0; i < 6; i++) tree(ZOO.x - 9 + i * 3.6 + Math.sin(i) * 0.8, ZOO.z - 10 - (i % 2) * 2, 1.6, i + 4); }
const LIONS = [makeLion("#8a4a1a"), makeLion("#6a3a14")]; LIONS.forEach((L) => { L.g.scale.setScalar(0.95); ZONE.add(L.g); });
const TIMER = signMesh("5:00", 2.4, 1, "#111", "#ff4a4a", 300, { glow: 0.9 }); TIMER.renderOrder = 11; TIMER.material.depthTest = false; TIMER.visible = false; ZONE.add(TIMER);
// ---------- Schilder ----------
mk("q", "?", "#ffe14a", 2, 400, 2); mk("n3", "3", "#ffffff", 2, 500, 2); mk("n2", "2", "#ffe14a", 2, 500, 2); mk("n1", "1", "#ff4a4a", 2, 500, 2); mk("go", "ENTSCHEIDE DICH!", "#ffe14a", 6, 130);
mk("r1", "RUNDE 1", "#ffffff", 4, 200); mk("r2", "RUNDE 2", "#ff6aa8", 4, 200); mk("heikel", "HEIKEL!", "#ff4a4a", 4, 210); mk("richtig", "RICHTIG ✓", "#7aff9a", 4.4, 190);
mk("verteilt", "Gewicht verteilt", "#ffffff", 5, 150); mk("brand", "BRANDBLASEN", "#ff6a2a", 5, 160); mk("ali", "Muhammad Ali", "#ffe14a", 5, 150); mk("prime", "in seiner besten Zeit", "#ffffff", 5.4, 120);
mk("loewen", "2 hungrige Löwen", "#ffb02a", 5, 150); mk("ko", "K.O. – aber Schluss", "#ffffff", 5.4, 128); mk("kein", "KEIN Ringrichter", "#ff4a4a", 5, 150); mk("kg", "bis 250 kg", "#ffe14a", 4.4, 180);
mk("schnell", "viel schneller als du", "#ffffff", 5.4, 128); mk("t3", "Runde 3 …", "#ff4a4a", 4.4, 190);
inst.flush();
// ---------- Figuren ----------
const DU = tagShadow(makeBlock({ seed: 701, top: "#e74c3c", pants: "#2c3446", shoe: "#e0b090", skin: "#e0b090", hair: "#4a2c1a", hairStyle: "short", scale: 0.4 }, ZONE));
const DU2 = tagShadow(makeBlock({ seed: 701, top: "#e74c3c", pants: "#2c3446", shoe: "#e0b090", skin: "#e0b090", hair: "#4a2c1a", hairStyle: "short", scale: 0.4 }, ZONE));
const ALI = tagShadow(makeBlock({ seed: 702, top: "#7a4a30", sleeve: false, pants: "#f4f2ee", shoe: "#f4f2ee", skin: "#7a4a30", hair: "#141010", hairStyle: "short", eye: "#3a2214", belt: true, scale: 0.5 }, ZONE));
const REF = tagShadow(makeBlock({ seed: 703, top: "#f4f2ee", pants: "#111114", shoe: "#111", skin: "#e8c0a0", hair: "#5a5a5a", hairStyle: "short", bowtie: "#111", scale: 0.44 }, ZONE));
function addGloves(c, col) { c.gloves = c.arms.map((a) => { const g = sph(0.3, M(col, { roughness: 0.35 }), 20); g.scale.set(1, 1.05, 1.2); g.position.set(0, -0.98, 0.05); g.castShadow = true; a.add(g); g.visible = false; return g; }); }
addGloves(ALI, "#c0262b"); addGloves(DU, "#2e6ad8");
// Ali: weißer Hosenbund mit schwarzem Streifen
{ const st = mesh(new THREE.CylinderGeometry(0.505, 0.505, 0.06, 28, 1, true), M("#111", { roughness: 0.5 })); st.scale.z = 0.8; st.position.y = 1.2; ALI.root.add(st); }
