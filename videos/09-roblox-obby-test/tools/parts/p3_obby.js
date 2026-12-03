
// =====================================================================
// OBBY: Roblox-Hindernisparcours am Tag, Plattformen 12 m über einem Lavasee. y = oben, der Parcours läuft Richtung −z.
// =====================================================================
const OBBY = new THREE.Scene(); OBBY.environment = ENV; OBBY.environmentIntensity = 0.55;
const SKYC = new THREE.Color("#bfe3ff"); OBBY.fog = new THREE.Fog(SKYC.clone(), 60, 420);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const TOP = 12; // Oberkante der Plattformen
{ const tx = canvasTex(16, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#2f7fe6"); g.addColorStop(0.45, "#69b4ff"); g.addColorStop(0.62, "#cfeaff"); g.addColorStop(1, "#ffd9a8"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false })); sky.renderOrder = -1; OBBY.add(sky); OBBY.userData.sky = sky; }
const hemi = new THREE.HemisphereLight("#d8ecff", "#ff9a4a", 1.1); OBBY.add(hemi);
const sun = new THREE.DirectionalLight("#fff4e0", 2.6); sun.position.set(30, 60, 25); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 160 }); sun.shadow.bias = -0.0006; OBBY.add(sun, sun.target); sun.target.position.set(0, TOP, -6);
const lavaUp = new THREE.PointLight("#ff6a1a", 0, 60, 1.4); lavaUp.position.set(0, 4, -6); OBBY.add(lavaUp);
// Noppen-Textur (Studs) – der typische Baustein-Look
const studTex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); for (const [x, y] of [[32, 32], [96, 32], [32, 96], [96, 96]]) { const g = c.createRadialGradient(x - 6, y - 6, 2, x, y, 22); g.addColorStop(0, "#ffffff"); g.addColorStop(0.7, "#e4e4e4"); g.addColorStop(1, "#b9b9b9"); c.fillStyle = g; c.beginPath(); c.arc(x, y, 20, 0, 7); c.fill(); c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 3; c.stroke(); } c.strokeStyle = "rgba(0,0,0,.12)"; c.lineWidth = 4; c.strokeRect(0, 0, w, h); }, [1, 1]);
const brickMats = new Map();
function brickMat(color, w, d) { const k = color + w + "x" + d; if (!brickMats.has(k)) { const t = studTex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 1.2, d / 1.2); brickMats.set(k, new THREE.MeshStandardMaterial({ color, map: t, roughness: 0.55 })); } return brickMats.get(k); }
function brick(w, h, d, color, x, y, z, parent = OBBY) { const side = M(color, { roughness: 0.6 }); const top = brickMat(color, w, d);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, side, side, side]); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; }
// Lava: animierte Textur (leuchtend), Blasen
const lavaDraw = (c, w, h) => { c.fillStyle = "#c22a06"; c.fillRect(0, 0, w, h); const r = mulberry32(7); for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, s = 8 + r() * 46; const g = c.createRadialGradient(x, y, 0, x, y, s); const hot = r() > 0.5; g.addColorStop(0, hot ? "rgba(255,236,120,.95)" : "rgba(255,140,30,.9)"); g.addColorStop(1, "rgba(255,80,0,0)"); c.fillStyle = g; c.fillRect(x - s, y - s, 2 * s, 2 * s); }
  c.strokeStyle = "rgba(60,8,0,.55)"; c.lineWidth = 5; for (let i = 0; i < 40; i++) { c.beginPath(); let x = r() * w, y = r() * h; c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; c.lineTo(x, y); } c.stroke(); } };
const lavaTex = canvasTex(512, 512, lavaDraw, [60, 60]);
const lava = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshStandardMaterial({ map: lavaTex, emissiveMap: lavaTex, emissive: "#ffffff", emissiveIntensity: 0.55, roughness: 0.4 })); lava.rotation.x = -Math.PI / 2; OBBY.add(lava);
const BUBBLES = []; { const r = mulberry32(31); for (let i = 0; i < 40; i++) { const b = sph(0.5, NEON("#ffb347", 1.3), 12); b.userData = { x: (r() - 0.5) * 50, z: -6 + (r() - 0.5) * 50, ph: r() * 3, s: 0.3 + r() * 0.8 }; OBBY.add(b); BUBBLES.push(b); } }
// Parcours
const P0 = brick(6, 1, 6, "#2e86c1", 0, TOP - 0.5, 1);                 // letzter Checkpoint (blau)
const CP = new THREE.Group(); OBBY.add(CP); CP.position.set(-1.2, TOP, 2);
{ const pad = box(2.2, 0.12, 2.2, M("#39d353", { emissive: "#1a8a30", emissiveIntensity: 0.6 }), 0.04); pad.position.y = 0.06; CP.add(pad); const fl = box(0.12, 3, 0.12, M("#dddddd")); fl.position.set(-1.0, 1.5, 1.0); CP.add(fl); const fg = box(1.1, 0.7, 0.05, M("#39d353", { emissive: "#1a8a30", emissiveIntensity: 0.5 })); fg.position.set(-1.55, 2.6, 1.0); CP.add(fg); }
const FIN = brick(8, 1, 7, "#f1c40f", 0, TOP - 0.5, -14.5);           // Ziel (gold)
const WIN = new THREE.Group(); OBBY.add(WIN); WIN.position.set(0, TOP, -16.8);
{ const gm = M("#ffd24a", { metalness: 0.8, roughness: 0.25, emissive: "#a06a00", emissiveIntensity: 0.35 });
  for (const s of [-1, 1]) { const p = box(0.6, 6, 0.6, gm, 0.08); p.position.set(s * 3.2, 3, 0); p.castShadow = true; WIN.add(p); } const bar = box(7, 1.2, 0.6, gm, 0.1); bar.position.y = 6.4; WIN.add(bar);
  const t = canvasTex(512, 96, (c) => { c.fillStyle = "#1a1a1a"; c.fillRect(0, 0, 512, 96); c.font = "700 76px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#ffe14a"; c.fillText("🏆 WIN 🏆", 256, 52); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.1), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); sg.position.set(0, 6.4, 0.31); WIN.add(sg);
  const cup = new THREE.Group(); const c1 = cyl(0.5, 0.25, 0.9, gm, 20); c1.position.y = 1.4; cup.add(c1); const c2 = cyl(0.12, 0.12, 0.5, gm, 12); c2.position.y = 0.75; cup.add(c2); const c3 = box(0.7, 0.2, 0.7, gm, 0.05); c3.position.y = 0.5; cup.add(c3); const ped = brick(1.4, 0.4, 1.4, "#ffffff", 0, 0.2, 0, cup); cup.position.set(2.7, 0, 0.6); WIN.add(cup); WIN.userData.cup = cup; }
// frühere Stufen hinter dem Spieler (+z) + Killbrick + Drehbalken
const STAGES = [[1.5, 9, 4, "#e74c3c"], [-1.5, 15, 3, "#27ae60"], [1.8, 21, 3, "#8e44ad"], [0, 28, 5, "#e67e22"], [-2, 35, 3, "#16a085"]];
STAGES.forEach(([x, z, s, col]) => brick(s, 1, s, col, x, TOP - 0.5 + (z > 20 ? 0.8 : 0), z));
const KILL = box(3, 0.4, 1, M("#ff2a2a", { emissive: "#ff0000", emissiveIntensity: 0.9 }), 0.05); KILL.position.set(-1.5, TOP + 0.2, 15); OBBY.add(KILL);
const SPIN = new THREE.Group(); SPIN.position.set(0, TOP + 0.9, 28); OBBY.add(SPIN); { const b = box(5.5, 0.4, 0.4, M("#ff2a2a", { emissive: "#ff0000", emissiveIntensity: 0.8 }), 0.05); SPIN.add(b); const hub = cyl(0.3, 0.3, 1, M("#333"), 12); hub.position.y = -0.5; SPIN.add(hub); }
// ferne Obby-Türme, schwebende Blöcke, Wolken
{ const r = mulberry32(55); const cols = ["#e74c3c", "#3498db", "#f1c40f", "#2ecc71", "#9b59b6", "#e67e22", "#1abc9c", "#ff6fa8"];
  for (let i = 0; i < 70; i++) { const a = r() * 6.283, d = 45 + r() * 220; const x = Math.cos(a) * d, z = -10 + Math.sin(a) * d; const s = 2 + r() * 6; const y = 4 + r() * 40; const b = brick(s, s * (0.3 + r() * 0.5), s, cols[i % cols.length], x, y, z); b.castShadow = false; b.rotation.y = r() * 3; }
  for (let i = 0; i < 6; i++) { const a = r() * 6.283, d = 90 + r() * 140; const x = Math.cos(a) * d, z = -10 + Math.sin(a) * d; let y = 0; for (let k = 0; k < 10; k++) { const s = 3 + r() * 3; const b = brick(s, 1.2, s, cols[(i + k) % cols.length], x + (r() - 0.5) * 6, y, z + (r() - 0.5) * 6); b.castShadow = false; y += 4 + r() * 4; } }
  const cm = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, emissive: "#ffffff", emissiveIntensity: 0.25 });
  for (let i = 0; i < 26; i++) { const g = new THREE.Group(); const a = r() * 6.283, d = 80 + r() * 300; g.position.set(Math.cos(a) * d, 40 + r() * 70, Math.sin(a) * d); for (let k = 0; k < 6; k++) { const b = box(6 + r() * 10, 3 + r() * 3, 5 + r() * 8, cm, 1.2); b.position.set((r() - 0.5) * 16, (r() - 0.5) * 3, (r() - 0.5) * 8); g.add(b); } OBBY.add(g); } }
// Konfetti beim Ziel
const CONF_N = 140; const confetti = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.02, 0.09), new THREE.MeshBasicMaterial({ vertexColors: false, toneMapped: false }), CONF_N); confetti.frustumCulled = false; OBBY.add(confetti); confetti.visible = false;
{ const r = mulberry32(8); const c = new THREE.Color(); for (let i = 0; i < CONF_N; i++) { c.set(["#ff3355", "#ffe14a", "#39ff88", "#3d8bff", "#ff2bd6"][i % 5]); confetti.setColorAt(i, c); } }
const _cm = new THREE.Matrix4(), _cq = new THREE.Quaternion(), _cs = V(1, 1, 1), _cp = V(0, 0, 0), _ce = new THREE.Euler();
function updateConfetti(o, dt) { const r = mulberry32(3); for (let i = 0; i < CONF_N; i++) { const a = r() * 6.283, v = 2 + r() * 5, vy = 6 + r() * 7; _cp.set(o.x + Math.cos(a) * v * dt, o.y + vy * dt - 4.5 * dt * dt, o.z + Math.sin(a) * v * dt); _ce.set(dt * (3 + r() * 8), dt * 5 * r(), dt * 7); _cq.setFromEuler(_ce); _cm.compose(_cp, _cq, _cs); confetti.setMatrixAt(i, _cm); } confetti.instanceMatrix.needsUpdate = true; }
// Lava-Spritzer + Respawn-Funken
const SPL_N = 70; const splash = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), NEON("#ffb347", 1.4), SPL_N); splash.frustumCulled = false; OBBY.add(splash); splash.visible = false;
function updateSplash(o, dt, k = 1) { const r = mulberry32(12); for (let i = 0; i < SPL_N; i++) { const a = r() * 6.283, v = (1.5 + r() * 4) * k, vy = (5 + r() * 7) * k; _cp.set(o.x + Math.cos(a) * v * dt, o.y + vy * dt - 12 * dt * dt, o.z + Math.sin(a) * v * dt); _cs.setScalar(Math.max(0, 0.25 * (1 - dt / 1.2))); _cq.identity(); _cm.compose(_cp, _cq, _cs); splash.setMatrixAt(i, _cm); } _cs.set(1, 1, 1); splash.instanceMatrix.needsUpdate = true; }
const SPARK = new THREE.Group(); OBBY.add(SPARK); { const r = mulberry32(5); for (let i = 0; i < 24; i++) { const g = glow(i % 2 ? "#9fffb0" : "#ffffff", 0.5, 0.9); g.userData = { a: r() * 6.283, h: r() * 3, s: 0.5 + r() }; SPARK.add(g); } } SPARK.visible = false;
// ---------- Figuren ----------
// Hauptfigur: Signatur-Outfit oranger Hoodie
const PL = makeBlock(randomLook(808, { top: "#ff7a1a", print: null, pants: "#2c3446", hairStyle: "short", hair: "#3a2214", skin: "#e8b896", hat: undefined, headphones: undefined, glasses: undefined, backpack: undefined, scarf: undefined, bag: undefined, chain: undefined, beard: false, mustache: false, coatLen: undefined, rips: false, neon: "#ff9a3a", scale: 0.62, stripes: "#f4f2ee", sole: "#ff9a3a", soleGlow: true, lines: false }), OBBY);
// Der „Noob“: klassischer Standard-Avatar (gelb, blau, grün) – als eigene Klötzchen-Parodie
const NOOB = makeBlock({ seed: 4242, skin: "#f5cd30", top: "#0d69ac", pants: "#a4bd47", shoe: "#a4bd47", hairStyle: "none", sleeve: false, print: null, lines: false, scale: 0.62, brow: "#222" }, OBBY);
for (const c of [PL, NOOB]) c.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
// ADMIN-Schild über dem Kopf + Krone + Bann-Hammer
const ADMIN = new THREE.Group(); OBBY.add(ADMIN); ADMIN.visible = false;
{ const t = canvasTex(512, 160, (c) => { c.font = "700 112px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 18; c.strokeStyle = "#3a1d00"; c.strokeText("ADMIN", 256, 84); const g = c.createLinearGradient(0, 30, 0, 140); g.addColorStop(0, "#fff6b0"); g.addColorStop(0.5, "#ffd23a"); g.addColorStop(1, "#ff9a00"); c.fillStyle = g; c.fillText("ADMIN", 256, 84); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, toneMapped: false, depthTest: false, fog: false })); sp.scale.set(1.7, 0.53, 1); sp.renderOrder = 10; ADMIN.add(sp);
  const gl = glow("#ffd23a", 3.0, 0.4); ADMIN.add(gl); ADMIN.userData.sp = sp; }
const CROWN = new THREE.Group(); { const gm = M("#ffd24a", { metalness: 0.85, roughness: 0.2, emissive: "#a06a00", emissiveIntensity: 0.4 }); const b = box(0.7, 0.18, 0.7, gm, 0.03); CROWN.add(b); for (const [x, z] of [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28], [0, 0.3], [0, -0.3]]) { const s = box(0.14, 0.28, 0.14, gm, 0.02); s.position.set(x, 0.2, z); CROWN.add(s); } const gem = box(0.16, 0.16, 0.05, NEON("#ff2a55", 1.5)); gem.position.set(0, 0.1, 0.36); CROWN.add(gem); }
NOOB.neck.add(CROWN); CROWN.position.set(0, 0.98, 0); CROWN.visible = false;
const HAMMER = new THREE.Group(); { const hm = M("#4a4a52", { metalness: 0.8, roughness: 0.3 }); const head = box(1.4, 0.8, 0.8, hm, 0.08); head.position.y = -2.4; HAMMER.add(head); const st = box(1.42, 0.25, 0.82, NEON("#ff2a3a", 1.4)); st.position.y = -2.4; HAMMER.add(st);
  const hd = cyl(0.11, 0.11, 2.4, M("#6a4220"), 10); hd.position.y = -1.2; HAMMER.add(hd);
  const t = canvasTex(256, 96, (c) => { c.font = "700 80px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#ffffff"; c.fillText("BAN", 128, 52); });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.42), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); p.position.set(0, -2.4, s * 0.42); p.rotation.y = s > 0 ? 0 : Math.PI; HAMMER.add(p); } }
NOOB.arms[1].add(HAMMER); HAMMER.position.set(0, -1.0, 0.1); HAMMER.rotation.x = Math.PI; HAMMER.visible = false;
