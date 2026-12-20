// =====================================================================
// ZONE (Video 121): Gizeh, um 2560 v. Chr. Pyramide im Bau bei (0,0,0), Rampe nach Süden (+z),
// Arbeitsweg bei x = LANE (Schlitten ziehen Richtung −z), Steinbruch Osten, Arbeiterdorf Südwesten, Nil im Westen.
// =====================================================================
const ZONE = new THREE.Scene(); ZONE.environment = ENV; ZONE.environmentIntensity = 0.35;
ZONE.fog = new THREE.FogExp2(new THREE.Color("#ead6ae"), 0.0028);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const tagShadow = (c) => { c.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return c; };
function plain(w, h, d, m, x, y, z, parent = ZONE) { const b = box(w, h, d, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; }
function signMesh(text, w, h, bg, fg, font = 110, o = {}) { const t = canvasTex(1024, Math.round(1024 * h / w), (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 14; c.strokeRect(7, 7, W2 - 14, H2 - 14); } c.font = `${font}px 'Lilita One'`; c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; if (o.stroke) { c.lineWidth = font * 0.16; c.strokeStyle = o.stroke; c.lineJoin = "round"; c.strokeText(text, W2 / 2, H2 / 2 + font * 0.05); } c.fillText(text, W2 / 2, H2 / 2 + font * 0.05); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, transparent: !!o.transparent, depthWrite: !o.transparent, side: THREE.DoubleSide, emissive: o.glow ? "#ffffff" : "#000000", emissiveMap: o.glow ? t : null, emissiveIntensity: o.glow || 0 })); }
// ---------- Himmel ----------
const skyU = { haze: { value: new THREE.Color("#f1dfb8") }, warm: { value: 0 } };
{ const sk = new THREE.Mesh(new THREE.SphereGeometry(4000, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: "varying vec3 p; void main(){ p=normalize(position); vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=q.xyww; }",
    fragmentShader: `uniform vec3 haze; uniform float warm; varying vec3 p; void main(){ float y=clamp(p.y,0.,1.); vec3 top=mix(vec3(0.27,0.55,0.9), vec3(0.36,0.3,0.6), warm); vec3 hz=mix(haze, vec3(1.0,0.6,0.32), warm);
      gl_FragColor=vec4(mix(hz, top, smoothstep(0.,0.45,y)),1.); }` }));
  sk.frustumCulled = false; ZONE.add(sk); }
const hemi = new THREE.HemisphereLight("#fff1d6", "#c99a62", 0.95); ZONE.add(hemi);
const sun = new THREE.DirectionalLight("#ffe6bc", 2.7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 400 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; ZONE.add(sun, sun.target);
let SUNDIR = V(-40, 70, 45);
function sunAt(x, y, z, r = 30) { sun.target.position.set(x, y, z); sun.position.set(x + SUNDIR.x, y + SUNDIR.y, z + SUNDIR.z); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.far = 300 + r * 2; c.updateProjectionMatrix(); }
sunAt(0, 0, 0);
const camFill = new THREE.PointLight("#fff2dc", 0, 14, 1.3); ZONE.add(camFill);
// ---------- Texturen ----------
const sandTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#e2bf86"; c.fillRect(0, 0, w, h); const r = mulberry32(4); for (let i = 0; i < 2600; i++) { c.fillStyle = ["#d6b077", "#ecca92", "#cfa66c", "#f2d6a4", "#c89c62"][Math.floor(r() * 5)]; c.fillRect(r() * w, r() * h, 2, 2); }
  for (let i = 0; i < 14; i++) { c.strokeStyle = "rgba(170,120,70,.18)"; c.lineWidth = 3; c.beginPath(); const y = r() * h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 8, w * 0.6, y - 8, w, y); c.stroke(); } }, [60, 60]);
const wetTex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#a67c4a"; c.fillRect(0, 0, w, h); const r = mulberry32(6); for (let i = 0; i < 500; i++) { c.fillStyle = r() > 0.5 ? "#946a3c" : "#b48a56"; c.fillRect(r() * w, r() * h, 2, 2); } }, [1, 6]);
function blockCanvas(seed, base = "#d8c39a", joints = "rgba(90,70,40,.55)") { return (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); const r = mulberry32(seed);
  for (let i = 0; i < 900; i++) { c.fillStyle = ["rgba(255,245,220,.25)", "rgba(150,120,80,.22)", "rgba(120,95,60,.18)"][Math.floor(r() * 3)]; c.fillRect(r() * w, r() * h, 3, 3); }
  c.strokeStyle = joints; c.lineWidth = 4; for (let row = 0; row < 2; row++) { const y = row * h / 2; c.beginPath(); c.moveTo(0, y + 2); c.lineTo(w, y + 2); c.stroke(); const off = row ? w / 4 : 0; for (let x = off; x < w + 1; x += w / 2) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + h / 2); c.stroke(); } } }; }
const lsCanvas = blockCanvas(11);
const mudTex = canvasTex(256, 128, (c, w, h) => { c.fillStyle = "#a77a4c"; c.fillRect(0, 0, w, h); const r = mulberry32(12); for (let i = 0; i < 900; i++) { c.fillStyle = ["#956a3e", "#b48756", "#8a6036"][Math.floor(r() * 3)]; c.fillRect(r() * w, r() * h, 3, 3); }
  c.strokeStyle = "rgba(70,45,25,.5)"; c.lineWidth = 2; for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 16) % 2 ? 0 : 16; x < w; x += 32) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 16); c.stroke(); } } }, [1, 1]);
const waterTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#3f8c96"; c.fillRect(0, 0, w, h); const r = mulberry32(13); for (let i = 0; i < 160; i++) { c.strokeStyle = r() > 0.5 ? "rgba(255,255,255,.22)" : "rgba(20,60,70,.3)"; c.lineWidth = 2; const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 8, y - 3, x + 18, y); c.stroke(); } }, [6, 60]);
const smokeTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(0.5, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const mSand = new THREE.MeshStandardMaterial({ map: sandTex, roughness: 1 });
const mLime = (w, h) => { const t = canvasTex(256, 256, lsCanvas, [w / 2.6, h / 2.6]); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); };
const mMud = new THREE.MeshStandardMaterial({ map: mudTex, roughness: 1 });
// ---------- Boden, Dünen, Nil ----------
{ const g = mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), mSand, 0, 0, 0); g.receiveShadow = true; ZONE.add(g);
  const I = instancer(ZONE), r = mulberry32(21), G = new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), m = new THREE.MeshStandardMaterial({ map: sandTex, roughness: 1 });
  for (let i = 0; i < 90; i++) { const a = r() * 6.28, d = 220 + r() * 700, x = Math.cos(a) * d + 120, z = Math.sin(a) * d; if (x < -90 && x > -330) continue; const s = 30 + r() * 70; I.add("dune", G, m, V(x, -2, z), QY(r() * 6), V(s, 6 + r() * 14, s * (0.5 + r() * 0.6))); }
  const sm = new THREE.MeshStandardMaterial({ color: "#c9a26a", roughness: 1 }); for (let i = 0; i < 260; i++) { const x = (r() - 0.5) * 240 + 20, z = (r() - 0.5) * 300; if (Math.abs(x) < 46 && Math.abs(z) < 46) continue; const s = 0.1 + r() * 0.35; I.add("rock", new THREE.DodecahedronGeometry(1, 0), sm, V(x, s * 0.3, z), QY(r() * 6), V(s, s * 0.6, s)); }
  Object.values(I.flush()).forEach((q) => (q.receiveShadow = q.castShadow = true)); }
const NILE_X = -170;
const water = mesh(new THREE.PlaneGeometry(70, 3000).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: waterTex, roughness: 0.15, metalness: 0.2, color: "#9adbe0" }), NILE_X, 0.06, 0); water.receiveShadow = true; ZONE.add(water);
{ const fm = new THREE.MeshStandardMaterial({ color: "#6f9a3a", roughness: 1 }); for (const x of [NILE_X - 60, NILE_X + 52]) { const p = mesh(new THREE.PlaneGeometry(x < NILE_X ? 50 : 34, 3000).rotateX(-Math.PI / 2), fm, x, 0.04, 0); p.receiveShadow = true; ZONE.add(p); } }
// Palmen am Nil + im Dorf
const PI_ = instancer(ZONE), G_CYL = new THREE.CylinderGeometry(1, 1, 1, 8).translate(0, 0.5, 0), G_FROND = new THREE.SphereGeometry(1, 8, 4);
const mTrunk = new THREE.MeshStandardMaterial({ color: "#8a6a44", roughness: 1 }), mLeaf = new THREE.MeshStandardMaterial({ color: "#4e8a32", roughness: 0.8 });
const GREENS = ["#3f7a2a", "#4e8a32", "#2f6a24", "#5a9a3a"];
function palm(x, z, h, r) { const lean = (r() - 0.5) * 0.35, ry = r() * 6; const top = V(x + Math.sin(ry) * lean * h, h, z + Math.cos(ry) * lean * h);
  PI_.add("palm", G_CYL, mTrunk, V(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.cos(ry) * lean, 0, -Math.sin(ry) * lean)), V(0.22, h, 0.22));
  for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28 + r(); PI_.add("frond", G_FROND, mLeaf, top.clone().add(V(Math.sin(a) * 1.9, -0.5, Math.cos(a) * 1.9)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.55, a, 0, "YXZ")), V(0.4, 0.06, 2.2)); } }
{ const r = mulberry32(22); for (let i = 0; i < 160; i++) { const side = r() > 0.5 ? 1 : -1, x = NILE_X + side * (38 + r() * (side > 0 ? 24 : 40)), z = -500 + r() * 900; palm(x, z, 8 + r() * 6, r); }
  for (let i = 0; i < 14; i++) palm(-75 + r() * 60, 128 + r() * 40, 7 + r() * 4, r); }
PI_.flush();
// ---------- Pyramide (Bauzustand) ----------
const PB = 40, LH = 1.6, NL = 32, PH = NL * LH; // Grundseite 80, Höhe 51,2
const half = (i) => PB * (1 - i / NL);
const LAYERS = []; for (let i = 0; i < NL; i++) { const w = half(i) * 2; const L = mesh(new THREE.BoxGeometry(w, LH, w), mLime(w, LH * 2), 0, i * LH + LH / 2, 0); L.castShadow = L.receiveShadow = true; ZONE.add(L); LAYERS.push(L); }
function buildTo(n) { LAYERS.forEach((L, i) => (L.visible = i < n)); }
const CASING = new THREE.Group(); { const c = mesh(new THREE.ConeGeometry(PB * Math.SQRT2, PH, 4, 1), new THREE.MeshStandardMaterial({ color: "#f3ead6", roughness: 0.35, metalness: 0.05 }), 0, PH / 2, 0); c.rotation.y = Math.PI / 4; c.castShadow = c.receiveShadow = true; CASING.add(c);
  const cap = mesh(new THREE.ConeGeometry(PB * Math.SQRT2 * 0.06, PH * 0.06, 4, 1), new THREE.MeshStandardMaterial({ color: "#ffcf4a", metalness: 0.9, roughness: 0.25, emissive: "#6a4a00", emissiveIntensity: 0.4 }), 0, PH * 0.97 + 0.05, 0); cap.rotation.y = Math.PI / 4; CASING.add(cap); } ZONE.add(CASING); CASING.visible = false;
// ---------- Rampe (gerade, Lehmziegel) auf Höhe der Lage NB ----------
const NB = 14, TOPY = NB * LH, TOPH = half(NB), RZ0 = 84, RW = 8;
const RAMP = new THREE.Group(); { const sh = new THREE.Shape(); sh.moveTo(RZ0, 0); sh.lineTo(TOPH - 0.5, 0); sh.lineTo(TOPH - 0.5, TOPY); sh.lineTo(RZ0, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: RW, bevelEnabled: false }); g.rotateY(-Math.PI / 2); g.translate(RW / 2, 0, 0); const m = mesh(g, mMud); m.castShadow = m.receiveShadow = true; RAMP.add(m);
  // Pfosten am Rand
  const pm = M("#7a5a36"); for (let k = 0; k < 14; k++) { const u = k / 13, z = lerp(RZ0 - 2, TOPH + 1, u), y = lerp(0, TOPY, (RZ0 - z) / (RZ0 - TOPH + 0.5)); for (const s of [-1, 1]) { const p = cyl(0.12, 0.14, 1.4, pm, 6); p.position.set(s * (RW / 2 - 0.25), y + 0.7, z); p.castShadow = true; RAMP.add(p); } } } ZONE.add(RAMP);
const rampY = (z) => clamp((RZ0 - z) / (RZ0 - TOPH + 0.5)) * TOPY;
const RANG = Math.atan2(TOPY, RZ0 - TOPH);
// Geister-Rampen (Theorien): Zickzack + Spirale
const ghostM = (c) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: 0.55, roughness: 0.8, depthWrite: false, emissive: c, emissiveIntensity: 0.25 });
const ZIG = new THREE.Group(), SPIRAL = new THREE.Group();
{ const m = ghostM("#ffb347"); for (let k = 0; k < 4; k++) { const len = 26, y0 = k * 5.4; const b = box(len, 0.8, 4, m); const dir = k % 2 ? -1 : 1; b.position.set(dir * 2, y0 + 2.7, PB - y0 * (PB / PH) + 3.2); b.rotation.z = dir * Math.atan2(5.4, len); ZIG.add(b); } ZONE.add(ZIG); ZIG.visible = false;
  const m2 = ghostM("#6fd3ff"); const n = 64; for (let k = 0; k < n; k++) { const u = k / n, y = u * TOPY * 1.5, h2 = PB - y * (PB / PH) + 2.5, side = Math.floor(u * 6) % 4, f = (u * 6) % 1; let x, z, ry;
    if (side === 0) { x = lerp(-h2, h2, f); z = h2; ry = 0; } else if (side === 1) { x = h2; z = lerp(h2, -h2, f); ry = Math.PI / 2; } else if (side === 2) { x = lerp(h2, -h2, f); z = -h2; ry = 0; } else { x = -h2; z = lerp(-h2, h2, f); ry = Math.PI / 2; }
    const b = box(4.2, 0.7, 3.6, m2); b.position.set(x, y + 0.35, z); b.rotation.y = ry; SPIRAL.add(b); } ZONE.add(SPIRAL); SPIRAL.visible = false; }
// ---------- Baustelle: liegende Blöcke, Hütten, Krüge ----------
const LANE = 14; // Arbeitsweg x
const mLs = mLime(2.6, 2.6);
{ const I = instancer(ZONE), r = mulberry32(31), G = new THREE.BoxGeometry(1, 1, 1);
  for (let i = 0; i < 90; i++) { let x = (r() - 0.5) * 80, z = 50 + r() * 70; if (Math.abs(x) < RW / 2 + 2 || Math.abs(x - LANE) < 4) continue; const s = 1.1 + r() * 0.5; I.add("blk", G, mLs, V(x, s * 0.42, z), QY((r() - 0.5) * 0.3), V(s * 1.3, s * 0.85, s), ["#ffffff", "#f2e6cc", "#e8dcc0"][i % 3]); }
  for (let i = 0; i < 40; i++) { const x = -PB - 4 - r() * 10, z = (r() - 0.5) * 70; const s = 1.1 + r() * 0.4; I.add("blk", G, mLs, V(x, s * 0.42, z), QY(r() * 0.4), V(s * 1.3, s * 0.85, s)); }
  // Blöcke oben auf der Lage NB
  for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * TOPH * 1.6, z = (r() - 0.5) * TOPH * 1.6; const s = 1.2; I.add("blk", G, mLs, V(x, TOPY + s * 0.42, z), QY(0), V(s * 1.3, s * 0.85, s)); }
  Object.values(I.flush()).forEach((q) => (q.castShadow = q.receiveShadow = true)); }
// Sonnensegel/Zelte am Weg
{ const cm = new THREE.MeshStandardMaterial({ color: "#f1e4c4", roughness: 0.9, side: THREE.DoubleSide }), pm = M("#6a4a2a");
  for (const [x, z] of [[28, 96], [32, 110], [-22, 104], [-30, 90]]) { for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) { const p = cyl(0.08, 0.08, 2.6, pm, 6); p.position.set(x + dx, 1.3, z + dz); p.castShadow = true; ZONE.add(p); } const c = mesh(new THREE.PlaneGeometry(4.6, 4.6).rotateX(-Math.PI / 2), cm, x, 2.6, z); c.rotation.z = 0.06; c.castShadow = true; ZONE.add(c); } }
// Krüge
const JAR_G = new THREE.LatheGeometry([[0, 0], [0.18, 0.02], [0.28, 0.25], [0.26, 0.5], [0.14, 0.62], [0.12, 0.72], [0.15, 0.75]].map(([x, y]) => new THREE.Vector2(x, y)), 16);
const mJar = M("#b0653a", { roughness: 0.9 });
{ const I = instancer(ZONE), r = mulberry32(33); for (let i = 0; i < 40; i++) { const x = LANE + 6 + r() * 4, z = 60 + r() * 40; I.add("jar", JAR_G, mJar, V(x, 0, z), QY(r() * 6), V(1, 1, 1)); } Object.values(I.flush()).forEach((q) => (q.castShadow = true)); }
// ---------- Schlitten mit Block, Seile, Wasser ----------
function makeSled(granite) { const g = new THREE.Group(); const wm = M("#8a5e34", { roughness: 0.9 });
  for (const s of [-1, 1]) { const r = box(0.22, 0.24, 3.2, wm, 0.06); r.position.set(s * 0.6, 0.12, 0); g.add(r); const tip = box(0.22, 0.24, 0.5, wm, 0.06); tip.position.set(s * 0.6, 0.28, -1.72); tip.rotation.x = 0.6; g.add(tip); }
  for (let k = 0; k < 4; k++) { const c = box(1.5, 0.12, 0.18, wm); c.position.set(0, 0.3, -1.1 + k * 0.75); g.add(c); }
  const b = box(1.35, 1.1, 1.9, granite ? M("#b85a4a", { roughness: 0.6 }) : mLime(1.9, 1.1), 0.03); b.position.y = 0.92; g.add(b); g.userData.block = b;
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); ZONE.add(g); return g; }
const SLED = makeSled(false), SLED2 = makeSled(false), SLED3 = makeSled(false);
const ROPES = [0, 1].map(() => { const r = cyl(0.035, 0.035, 1, M("#c8a868", { roughness: 1 }), 6); r.geometry.translate(0, 0.5, 0); r.geometry.rotateX(Math.PI / 2); r.castShadow = true; ZONE.add(r); return r; });
function ropeBetween(r, a, b) { r.position.copy(a); r.lookAt(b); r.scale.set(1, 1, a.distanceTo(b)); r.visible = true; }
const WET = mesh(new THREE.PlaneGeometry(1.8, 1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: wetTex, roughness: 0.35, color: "#c29a68" }), 0, 0.02, 0); WET.geometry.translate(0, 0, -0.5); WET.receiveShadow = true; ZONE.add(WET);
const DROPS = []; { const dm = new THREE.MeshStandardMaterial({ color: "#bfe8ff", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.85, emissive: "#3a7a9a", emissiveIntensity: 0.3 }); for (let i = 0; i < 40; i++) { const d = sph(0.045, dm, 6); ZONE.add(d); DROPS.push(d); } }
const POURJAR = mesh(JAR_G, mJar); POURJAR.scale.setScalar(0.9); POURJAR.castShadow = true; ZONE.add(POURJAR);
const DUST = []; for (let i = 0; i < 22; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: "#e8cf9e", transparent: true, opacity: 0.35, depthWrite: false })); ZONE.add(s); DUST.push(s); }
// ---------- Steinbruch (Osten) ----------
const QX = 92, QZ = 20;
{ const mq = mLime(12, 4); const r = mulberry32(41);
  // Terrassenwände (U-Form)
  plain(40, 6, 3, mq, QX, 3, QZ - 16); plain(3, 6, 32, mq, QX + 19, 3, QZ); plain(40, 3.5, 6, mq, QX, 1.75, QZ - 12); plain(6, 3.5, 26, mq, QX + 15, 1.75, QZ + 2);
  const mb = mLime(2.6, 2.6); for (let i = 0; i < 12; i++) { const b = plain(2.2, 1.6, 1.6, mb, QX - 14 + i * 2.5, 0.8, QZ - 7.8 + (i % 2) * 0.3); b.userData.k = i; }
  const gl = M("#8a6a44"); for (let i = 0; i < 18; i++) { const x = QX - 16 + r() * 30, z = QZ - 4 + r() * 18; const s = 0.25 + r() * 0.4; const p = mesh(new THREE.DodecahedronGeometry(s, 0), M("#cdb68a"), x, s * 0.4, z); p.castShadow = true; ZONE.add(p); } }
const CHIPS = []; for (let i = 0; i < 30; i++) { const c = box(0.06, 0.06, 0.06, M("#efe2c4")); ZONE.add(c); CHIPS.push(c); }
// ---------- Arbeiterdorf (Südwesten) ----------
const VX = -55, VZ = 150;
const OVENS = [], OSMOKE = [];
{ const roof = M("#8a6a44"); const r = mulberry32(51);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 7; i++) { const x = VX - 24 + i * 7.5, z = VZ - 14 + row * 9; if (row === 1 && i > 1 && i < 5) continue; const h = 3 + r() * 1.2; plain(6, h, 6, mMud, x, h / 2, z); plain(6.3, 0.25, 6.3, roof, x, h + 0.12, z); plain(1.2, 2, 0.1, M("#2a1a10"), x, 1, z + 3.02); plain(0.9, 0.7, 0.1, M("#2a1a10"), x + 1.8, 2.2, z + 3.02); }
  // Bäckerei-Hof (row 1 Mitte): Kuppelöfen
  const om = M("#9a6236", { roughness: 1 }); for (let i = 0; i < 4; i++) { const x = VX - 9 + i * 5, z = VZ - 5; const o = mesh(new THREE.SphereGeometry(1.2, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), om, x, 0, z); o.castShadow = o.receiveShadow = true; ZONE.add(o);
    const f = glow("#ff8a2a", 1.4, 0.8); f.position.set(x, 0.5, z + 1.15); ZONE.add(f); OVENS.push(f); const l = new THREE.PointLight("#ff9a4a", 0, 6, 1.6); l.position.set(x, 0.8, z + 1.6); ZONE.add(l); f.userData.l = l; }
  for (let i = 0; i < 18; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: "#d8d2c6", transparent: true, opacity: 0.4, depthWrite: false })); ZONE.add(s); OSMOKE.push(s); }
  // Tisch mit Brot + Bier
  plain(5, 0.12, 1.4, M("#8a5e34"), VX - 1.5, 0.85, VZ - 0.5); for (const dx of [-2, 2]) plain(0.15, 0.85, 1.2, M("#6a4a2a"), VX - 1.5 + dx, 0.42, VZ - 0.5);
  const bm = M("#c88a44", { roughness: 0.8 }); for (let i = 0; i < 6; i++) { const b = cyl(0.05, 0.16, 0.34, bm, 10); b.position.set(VX - 3.5 + i * 0.8, 1.08, VZ - 0.7); b.castShadow = true; ZONE.add(b); }
  for (let i = 0; i < 3; i++) { const j = mesh(JAR_G, mJar, VX - 3 + i * 1.6, 0.91, VZ - 0.2); j.scale.setScalar(0.55); ZONE.add(j); }
  const meat = mesh(new THREE.SphereGeometry(0.22, 12, 8), M("#8a3a2a"), VX + 0.4, 1.05, VZ - 0.4); meat.scale.set(1.4, 0.7, 1); ZONE.add(meat); }
const DOGTABLE = V(VX - 1.5, 0, VZ - 0.5);
// ---------- Boote auf dem Nil ----------
function makeBoat(cargoCol, sail = true) { const g = new THREE.Group(); const hm = M("#7a5230", { roughness: 0.85 });
  const hull = mesh(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), hm); hull.scale.set(2.4, 1.1, 9); g.add(hull);
  const deck = box(4.2, 0.2, 14, M("#9a7046")); deck.position.y = -0.05; g.add(deck);
  for (const s of [-1, 1]) { const e = cyl(0.25, 0.08, 3.2, hm, 10); e.position.set(0, 1.0, s * 8.6); e.rotation.x = s * 0.7; g.add(e); }
  if (cargoCol) { const b = box(1.6, 1.4, 3.6, M(cargoCol, { roughness: 0.6 }), 0.05); b.position.set(0, 0.75, 1); g.add(b); g.userData.cargo = b; }
  if (sail) { const m = cyl(0.1, 0.12, 9, M("#6a4a2a"), 8); m.position.set(0, 4.5, -2.5); g.add(m); const s = mesh(new THREE.PlaneGeometry(4.4, 6), new THREE.MeshStandardMaterial({ color: "#f2ead8", roughness: 0.9, side: THREE.DoubleSide }), 0, 5.5, -2.4); s.rotation.y = Math.PI / 2; g.add(s); g.userData.sail = s; }
  const ox = M("#5a3a20"); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const o = cyl(0.04, 0.04, 3.2, ox, 5); o.position.set(s * 2.6, 0.2, -3 + k * 2); o.rotation.z = s * 1.1; g.add(o); g.userData.oars = g.userData.oars || []; g.userData.oars.push(o); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(g); return g; }
const BOAT = makeBoat("#b85a4a"), BOAT2 = makeBoat("#e9dcc0"), BOAT3 = makeBoat(null);
// ---------- Ufo (Mythos) ----------
const UFO = new THREE.Group(); { const m = M("#c9d2dc", { metalness: 0.9, roughness: 0.25 }); const d = mesh(new THREE.SphereGeometry(1, 40, 16), m); d.scale.set(7, 1.4, 7); UFO.add(d);
  const dome = mesh(new THREE.SphereGeometry(2.6, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#7ef0ff", emissive: "#2ad0ff", emissiveIntensity: 0.8, transparent: true, opacity: 0.8, roughness: 0.1 })); dome.position.y = 0.9; UFO.add(dome);
  for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28; const l = sph(0.32, NEON(k % 2 ? "#39ff88" : "#ffe14a", 2.5), 10); l.position.set(Math.cos(a) * 6.3, -0.2, Math.sin(a) * 6.3); UFO.add(l); }
  const beam = mesh(new THREE.CylinderGeometry(2, 9, 40, 32, 1, true), new THREE.MeshBasicMaterial({ color: "#9fffd8", transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); beam.position.y = -20; UFO.add(beam); UFO.userData.beam = beam; }
ZONE.add(UFO); UFO.visible = false;
const CHAIN = new THREE.Group(); { const cm = M("#5a5a60", { metalness: 0.8, roughness: 0.4 }); for (let k = 0; k < 14; k++) { const l = mesh(new THREE.TorusGeometry(0.16, 0.045, 6, 12), cm, 0, 0, k * 0.26); l.rotation.y = k % 2 ? Math.PI / 2 : 0; l.rotation.x = Math.PI / 2 * (k % 2); CHAIN.add(l); } ZONE.add(CHAIN); CHAIN.visible = false; }
// ---------- Schilder / Einblendungen ----------
const SIGNS = {};
function addSign(k, text, w, h, col = "#ffffff", font = 150, glowK = 0.5) { const s = signMesh(text, w, h, "rgba(0,0,0,0)", col, font, { transparent: true, stroke: "#1a1008", glow: glowK }); s.visible = false; s.renderOrder = 5; ZONE.add(s); SIGNS[k] = s; return s; }
addSign("mio", "2.300.000 Blöcke", 6, 1.1, "#ffe14a", 120);
addSign("skl", "Sklaven?", 3.2, 1, "#ffffff", 170); addSign("ali", "Aliens?", 3.2, 1, "#7ef0ff", 170);
addSign("km", "Assuan → Gizeh: 800 km", 9, 1.2, "#ffe14a", 84);
addSign("kraft", "−50 % Kraft", 3.4, 0.9, "#7ef0ff", 150);
addSign("h146", "146 m", 14, 4.4, "#ffe14a", 330);
addSign("ger", "gerade", 9, 2.4, "#ffffff", 220); addSign("zig", "Zickzack", 11, 2.4, "#ffb347", 220); addSign("spi", "Spirale", 10, 2.4, "#6fd3ff", 220);
const XS = (() => { const t = canvasTex(512, 512, (c, w, h) => { c.lineCap = "round"; c.strokeStyle = "#1a0808"; c.lineWidth = 90; for (let k = 0; k < 2; k++) { c.beginPath(); c.moveTo(80, 80 + k * 352); c.lineTo(432, 432 - k * 352); c.stroke(); } c.strokeStyle = "#ff3344"; c.lineWidth = 62; for (let k = 0; k < 2; k++) { c.beginPath(); c.moveTo(80, 80 + k * 352); c.lineTo(432, 432 - k * 352); c.stroke(); } });
  const m = mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, fog: false })); m.renderOrder = 6; ZONE.add(m); m.visible = false; return m; })();
// Graffiti-Block (Trupp-Name in roter Farbe)
const GRAF = new THREE.Group(); { const t = canvasTex(512, 384, (c, w, h) => { blockCanvas(77, "#dccaa2", "rgba(0,0,0,0)")(c, w, h); c.fillStyle = "rgba(170,40,25,.88)"; c.strokeStyle = "rgba(170,40,25,.88)"; c.lineWidth = 9; c.lineCap = "round";
    // Kartusche + Zeichen
    c.beginPath(); c.roundRect(150, 40, 212, 120, 50); c.stroke(); const r = mulberry32(78); for (let i = 0; i < 4; i++) { const x = 185 + i * 45; c.beginPath(); c.arc(x, 95, 12, 0, 6.3); if (i % 2) c.fill(); else c.stroke(); }
    for (let i = 0; i < 8; i++) { const x = 60 + i * 52, y = 230 + (r() - 0.5) * 20; c.beginPath(); if (i % 3 === 0) { c.moveTo(x, y - 30); c.lineTo(x, y + 30); c.moveTo(x - 14, y - 10); c.lineTo(x + 14, y - 10); } else if (i % 3 === 1) { c.moveTo(x - 18, y + 20); c.quadraticCurveTo(x, y - 40, x + 18, y + 20); } else { c.arc(x, y, 16, 0.3, 5.9); } c.stroke(); }
    c.font = "40px 'Lilita One'"; c.textAlign = "center"; c.fillText("Betrunkene des Mykerinos", w / 2, 330); });
  const b = box(2.6, 1.9, 2.0, [mLime(2, 1.9), mLime(2, 1.9), mLime(2.6, 2), mLime(2.6, 2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), mLime(2.6, 1.9)]); b.castShadow = b.receiveShadow = true; GRAF.add(b); }
GRAF.position.set(-PB - 22, 0.95, 46); ZONE.add(GRAF);
// Papyrus (Tagebuch des Merer)
const PAPY = new THREE.Group(); { const t = canvasTex(512, 256, (c, w, h) => { c.fillStyle = "#e6d29c"; c.fillRect(0, 0, w, h); const r = mulberry32(81); for (let i = 0; i < 1200; i++) { c.fillStyle = r() > 0.5 ? "rgba(150,120,60,.18)" : "rgba(255,245,210,.25)"; c.fillRect(r() * w, r() * h, 6, 1); }
    c.strokeStyle = "#2a1a10"; c.fillStyle = "#2a1a10"; c.lineWidth = 3.5; for (let col = 0; col < 14; col++) { const x = 30 + col * 34; for (let k = 0; k < 6; k++) { const y = 30 + k * 36; c.beginPath(); const s = Math.floor(r() * 5); if (s === 0) c.arc(x, y, 9, 0, 6.3); else if (s === 1) { c.moveTo(x - 10, y + 8); c.lineTo(x, y - 10); c.lineTo(x + 10, y + 8); } else if (s === 2) { c.moveTo(x - 11, y); c.quadraticCurveTo(x, y - 14, x + 11, y); } else if (s === 3) { c.moveTo(x, y - 11); c.lineTo(x, y + 11); c.moveTo(x - 7, y - 4); c.lineTo(x + 7, y - 4); } else c.fillRect(x - 9, y - 4, 18, 8); c.stroke(); } }
    c.strokeStyle = "#b03020"; c.lineWidth = 4; c.beginPath(); c.moveTo(14, 18); c.lineTo(14, 238); c.stroke(); });
  const p = mesh(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide })); PAPY.add(p);
  for (const s of [-1, 1]) { const r = cyl(0.05, 0.05, 0.62, M("#d8c08a"), 12); r.position.set(s * 0.62, 0, 0.03); PAPY.add(r); } ZONE.add(PAPY); }
// Vögel (Ibisse)
const BIRDS = []; { const bm = M("#2a2420"); for (let i = 0; i < 9; i++) { const g = new THREE.Group(); const b = box(0.18, 0.12, 0.6, bm); g.add(b); const w = [-1, 1].map((s) => { const q = box(0.9, 0.03, 0.3, bm); q.geometry.translate(s * 0.45, 0, 0); g.add(q); return q; }); g.userData.w = w; ZONE.add(g); BIRDS.push(g); } }
// ---------- Figuren ----------
const SK = ["#b57a50", "#a86a42", "#c58a5c", "#9a5e3a", "#b0784c", "#8e5634", "#c4906a"];
const WORK = (seed, i, o = {}) => tagShadow(makeBlock({ seed, top: SK[i % 7], sleeve: false, pants: "#f4efe2", shoe: SK[i % 7], skin: SK[i % 7], hair: "#1a1410", hairStyle: "short", headcloth: i % 3 === 0 ? "#e6dcc4" : undefined, belt: true, scale: 0.6, ...o }, ZONE));
const PL = WORK(121, 0, { headcloth: "#d63a2a", scale: 0.62 });
const BOSS = tagShadow(makeBlock({ seed: 150, top: "#f4efe2", pants: "#f4efe2", shoe: "#8a6a44", skin: "#c48a5e", hair: "#141010", wig: "#141010", collar: "#e0b030", coatLen: 0.8, scale: 0.7 }, ZONE));
const WK = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => WORK(160 + i, i));
const DOC = tagShadow(makeBlock({ seed: 180, top: "#f4efe2", pants: "#f4efe2", shoe: "#8a6a44", skin: "#b07a52", hair: "#141010", hairStyle: "bald", coatLen: 1.0, scale: 0.62 }, ZONE));
const MERER = tagShadow(makeBlock({ seed: 181, top: "#f4efe2", pants: "#f4efe2", shoe: "#8a6a44", skin: "#c08a60", hair: "#141010", wig: "#141010", collar: "#e0b030", coatLen: 1.0, scale: 0.62 }, ZONE));
const BAK = tagShadow(makeBlock({ seed: 182, top: "#f4efe2", pants: "#f4efe2", shoe: "#8a6a44", skin: "#c99a70", hair: "#141010", wig: "#141010", coatLen: 1.1, scale: 0.58 }, ZONE));
const STICK = cyl(0.04, 0.05, 1.6, M("#6a4a2a"), 6); ZONE.add(STICK);
const HAMMERS = [0, 1, 2, 3].map(() => { const h = sph(0.17, M("#3a3a3a", { roughness: 0.6 }), 10); h.scale.set(1, 0.8, 1.1); h.castShadow = true; ZONE.add(h); return h; });
const SPLINT = box(0.3, 0.55, 0.3, M("#f4f0e6")); ZONE.add(SPLINT);
const BREAD = cyl(0.05, 0.14, 0.3, M("#c88a44"), 10); ZONE.add(BREAD);
const MUG = mesh(JAR_G, mJar); MUG.scale.setScalar(0.35); ZONE.add(MUG);
