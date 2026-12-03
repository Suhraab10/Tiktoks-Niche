
// =====================================================================
// CITY: Neon-Berlin bei Nacht
// =====================================================================
const CITY = new THREE.Scene(); CITY.environment = ENV; CITY.environmentIntensity = 0.25;
CITY.fog = new THREE.FogExp2("#2a1438", 0.00011);
const skyU = { fire: { value: 0 }, white: { value: 0 }, fdir: { value: V(0, 0.1, -1) }, fogC: { value: new THREE.Color("#2a1438") } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(100000, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: "varying vec3 p; void main(){ p=normalize(position); vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=q.xyww; }",
  fragmentShader: `uniform float fire, white; uniform vec3 fdir; uniform vec3 fogC; varying vec3 p;
    float h(vec3 q){ return fract(sin(dot(q, vec3(127.1,311.7,74.7)))*43758.5453); }
    void main(){ float y=clamp(p.y,0.,1.); vec3 top=vec3(0.012,0.014,0.05), mid=vec3(0.06,0.03,0.14), hor=vec3(0.32,0.12,0.34);
      vec3 c=mix(hor, mid, smoothstep(0.,0.12,y)); c=mix(c, top, smoothstep(0.1,0.6,y));
      vec3 g=floor(p*420.); float s=step(0.9975,h(g))*smoothstep(0.05,0.3,y)*(1.-fire); c+=vec3(s);
      float f=max(dot(p,normalize(fdir)),0.); c+=fire*(vec3(1.,0.45,0.12)*pow(f,3.)*1.6+vec3(0.5,0.2,0.08)*(1.-y)*0.9);
      c=mix(fogC, c, smoothstep(-0.02,0.3,p.y)); c=mix(c, vec3(1.,0.95,0.88)*3., white); gl_FragColor=vec4(c,1.); }` }));
sky.frustumCulled = false; CITY.add(sky);
const hemi = new THREE.HemisphereLight("#6a7cff", "#1a1020", 0.55); CITY.add(hemi);
const moonL = new THREE.DirectionalLight("#8aa0ff", 0.5); moonL.position.set(300, 500, 200); CITY.add(moonL);
const camFill = new THREE.PointLight("#ffd6f0", 0, 30, 1.2); CITY.add(camFill);
const fireL = new THREE.PointLight("#ffe2b0", 0, 0, 0); CITY.add(fireL); // Licht des Feuerballs (ohne Abfall)
const CI = instancer(CITY);
// Boden
const groundM = new THREE.MeshStandardMaterial({ color: "#0b0b14", roughness: 0.55, metalness: 0.2 });
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(240000, 240000), groundM); g.rotation.x = -Math.PI / 2; CITY.add(g); }
const plazaTex = canvasTex(512, 512, (c) => { c.fillStyle = "#262433"; c.fillRect(0, 0, 512, 512); c.strokeStyle = "#3a3850"; c.lineWidth = 2; for (let i = 0; i <= 512; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 512); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(512, i); c.stroke(); } const r = mulberry32(5); for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(255,255,255,${r() * 0.05})`; c.fillRect(r() * 512, r() * 512, 2, 2); } }, [40, 40]);
const plazaM = new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.35, metalness: 0.25 });
function flat(w, d, m, x, z, y = 0.02) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); CITY.add(p); return p; }
flat(560, 400, plazaM, 40, 20);
const roadM = new THREE.MeshStandardMaterial({ color: "#121218", roughness: 0.4, metalness: 0.3 });
const laneM = NEON("#ffe7a0", 0.8);
function road(x0, z0, x1, z1, w) { const len = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0); const p = flat(len, w, roadM, (x0 + x1) / 2, (z0 + z1) / 2, 0.03); p.rotation.z = -a;
  for (let s = 0; s < len; s += 18) CI.add("lane", UBOX, laneM, V(x0 + Math.cos(a) * s, 0.05, z0 + Math.sin(a) * s), QY(-a), V(7, 0.02, 0.25)); }
// ---------- Fernsehturm ----------
const TOWER = new THREE.Group(); CITY.add(TOWER);
const concrete = M("#6e7280", { roughness: 0.55, metalness: 0.2 });
{ const sh = cyl(4.6, 16, 250, concrete, 32); sh.position.y = 125; TOWER.add(sh);
  for (let y = 20; y < 200; y += 30) { const rg = cyl(16 - y * 0.046 + 0.3, 16 - y * 0.046 + 0.3, 0.8, NEON("#ff2bd6", 1.4), 32); rg.position.y = y; TOWER.add(rg); }
  for (let i = 0; i < 3; i++) { const st = box(1.2, 245, 1.2, NEON("#00e5ff", 1.6)); const a = i * 2.094; st.position.set(Math.cos(a) * 10, 122, Math.sin(a) * 10); st.rotation.set(Math.sin(a) * 0.024, 0, -Math.cos(a) * 0.024); TOWER.add(st); } }
const kugelM = new THREE.MeshStandardMaterial({ color: "#d0d4de", metalness: 0.9, roughness: 0.25, envMapIntensity: 1.2 });
{ const k = sph(16, kugelM, 48); k.position.y = 213; TOWER.add(k);
  const band = cyl(16.25, 16.25, 4, NEON("#ff2bd6", 1.8), 48); band.position.y = 215; TOWER.add(band);
  const band2 = cyl(15.2, 15.2, 1.2, NEON("#ffffff", 1.6), 48); band2.position.y = 205; TOWER.add(band2);
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; const p = box(1.2, 5, 0.5, NEON("#ffe7b0", 1.4)); p.position.set(Math.cos(a) * 16.1, 222, Math.sin(a) * 16.1); p.rotation.y = -a + Math.PI / 2; p.scale.set(1, 1, 1); TOWER.add(p); }
  const top = cyl(4.4, 4.6, 40, concrete, 24); top.position.y = 248; TOWER.add(top);
  for (let i = 0; i < 12; i++) { const s = cyl(1.6, 1.6, 10, M(i % 2 ? "#e8e8e8" : "#d01818", { roughness: 0.5 }), 12); s.position.y = 273 + i * 8; s.scale.setScalar(1 - i * 0.06); TOWER.add(s); }
  const tip = glow("#ff2020", 24); tip.position.y = 368; TOWER.add(tip); const mid = glow("#ff2020", 16); mid.position.y = 255; TOWER.add(mid); }
// Pavillon (Faltdächer) am Fuß
for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; const g = new THREE.Group(); g.position.set(Math.cos(a) * 34, 0, Math.sin(a) * 34); g.rotation.y = -a;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(20, 14, 4, 1, true), M("#7a7e8c", { roughness: 0.5, side: THREE.DoubleSide })); roof.position.y = 9; roof.rotation.y = Math.PI / 4; g.add(roof);
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ConeGeometry(20, 14, 4, 1, true)), lineMat("#00e5ff")); edge.position.y = 9; edge.rotation.y = Math.PI / 4; g.add(edge);
  const glass = box(26, 5, 26, M("#1a2440", { emissive: "#ffb870", emissiveIntensity: 0.6, roughness: 0.1, metalness: 0.5 })); glass.position.y = 2.5; g.add(glass); TOWER.add(g); }
// ---------- Weltzeituhr ----------
const WZU = new THREE.Group(); WZU.position.set(95, 0, 60); CITY.add(WZU);
const clockTex = canvasTex(512, 256, () => {}); // wird in drawClock gezeichnet
function drawClock(txt) { const c = clockTex.image.getContext("2d"); c.fillStyle = "#04060c"; c.fillRect(0, 0, 512, 256); c.font = "700 170px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = "#00e5ff"; c.shadowBlur = 30; c.fillStyle = "#bff6ff"; c.fillText(txt, 256, 136); clockTex.needsUpdate = true; }
drawClock("18:42");
{ const col = cyl(0.9, 1.1, 6.5, M("#8a8f98", { metalness: 0.8, roughness: 0.3 }), 16); col.position.y = 3.25; WZU.add(col);
  const base = cyl(4.2, 4.6, 0.5, M("#5a5f6a", { metalness: 0.4 }), 32); base.position.y = 0.25; WZU.add(base);
  const ring = new THREE.Group(); ring.position.y = 8; WZU.add(ring); WZU.userData.ring = ring;
  const drum = cyl(4.4, 4.4, 2.6, M("#202634", { metalness: 0.6, roughness: 0.3 }), 24); ring.add(drum);
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; const p = box(1.0, 2.2, 0.1, NEON(NEONC[i % NEONC.length], 0.9)); p.position.set(Math.cos(a) * 4.42, 0, Math.sin(a) * 4.42); p.rotation.y = -a + Math.PI / 2; ring.add(p); }
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.1), new THREE.MeshBasicMaterial({ map: clockTex, toneMapped: false })); disp.position.set(0, 4.6, 1.0); WZU.add(disp); WZU.userData.disp = disp;
  const dispBack = box(4.5, 2.4, 0.3, M("#111")); dispBack.position.set(0, 4.6, 0.8); WZU.add(dispBack);
  const atom = new THREE.Group(); atom.position.y = 11.2; WZU.add(atom); WZU.userData.atom = atom;
  for (let i = 0; i < 3; i++) { const o = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.06, 6, 40), NEON("#ffe14a", 1.5)); o.rotation.set(i * 1.05, i * 0.7, 0); atom.add(o); const b = sph(0.28, NEON("#ff8a00", 1.6), 12); b.position.set(Math.cos(i * 2.1) * 1.8, Math.sin(i * 2.1) * 1.2, 0); atom.add(b); }
  const st = cyl(0.12, 0.12, 2.6, M("#8a8f98", { metalness: 0.8 }), 8); st.position.y = 10.2; WZU.add(st); }
// ---------- Schilder ----------
function signTex(text, col, bg = "#05060c", w = 512, h = 160, font = 110) { return canvasTex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.font = `700 ${font}px 'Lilita One'`; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = col; c.shadowBlur = 26; c.fillStyle = col; c.fillText(text, w / 2, h / 2 + 6); c.shadowBlur = 0; c.strokeStyle = col; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); }); }
function sign(scene, text, col, w, x, y, z, ry = 0, k = 1.6) { const tex = signTex(text, col); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 160 / 512), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(k, k, k), toneMapped: false })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; }
function uSign(scene, x, y, z, ry = 0) { const t = canvasTex(128, 128, (c) => { c.fillStyle = "#1554c8"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#fff"; c.font = "700 104px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("U", 64, 70); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: new THREE.Color(1.5, 1.5, 1.5) })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); const p = cyl(0.12, 0.12, y, M("#444"), 8); p.position.set(x, y / 2 - 1.2, z - 0.1); scene.add(p); }
function sSign(scene, x, y, z, ry = 0) { const t = canvasTex(128, 128, (c) => { c.fillStyle = "#0a0a0a"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#13a538"; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = "700 96px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("S", 64, 70); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: new THREE.Color(1.5, 1.5, 1.5), transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); }
// ---------- Gebäude in der Nähe (einzeln, mit passendem Fensterraster) ----------
const OBST = []; // Hindernisse für Fußgänger (Kreise: x, z, r)
const nearB = [];
function building(x, z, w, h, d, seed, o = {}) {
  const fl = Math.max(3, Math.round(h / 3.2)), cols = Math.max(2, Math.round(w / 3.4)); const tex = windowTex(seed, cols, fl, o.warm ?? 0.55, o.lit ?? 0.5); const texS = windowTex(seed + 1, Math.max(2, Math.round(d / 3.4)), fl, o.warm ?? 0.55, o.lit ?? 0.5);
  const base = new THREE.Color(o.col || "#1a1b2a");
  const mf = new THREE.MeshStandardMaterial({ color: base, emissiveMap: tex, emissive: "#ffffff", emissiveIntensity: 1.3, roughness: 0.6, map: tex });
  const ms = new THREE.MeshStandardMaterial({ color: base, emissiveMap: texS, emissive: "#ffffff", emissiveIntensity: 1.3, roughness: 0.6, map: texS });
  const mr = M("#15151f");
  const b = new THREE.Mesh(UBOX, [ms, ms, mr, mr, mf, mf]); b.scale.set(w, h, d); b.position.set(x, h / 2, z); b.rotation.y = o.ry || 0; CITY.add(b);
  const nc = o.neon || NEONC[seed % NEONC.length]; const q = QY(o.ry || 0);
  const P = (lx, ly, lz) => V(lx, ly, lz).applyQuaternion(q).add(V(x, 0, z));
  for (const [lx, lz, sx, sz] of [[0, d / 2, w, 0.5], [0, -d / 2, w, 0.5], [w / 2, 0, 0.5, d], [-w / 2, 0, 0.5, d]]) CI.add("roofneon", UBOX, NEON("#ffffff", 2), P(lx, h + 0.3, lz), q, V(sx + 0.5, 0.5, sz + 0.5), nc);
  if (o.stripes) for (const sx of [-1, 1]) CI.add("roofneon", UBOX, NEON("#ffffff", 2), P(sx * w / 2, h / 2, d / 2 + 0.3), q, V(0.5, h, 0.5), nc);
  OBST.push([x, z, Math.hypot(w, d) / 2 + 1]); nearB.push(b); return b;
}
// Alexanderplatz-Rand
building(215, 20, 40, 125, 30, 11, { neon: "#00e5ff", stripes: true, warm: 0.4 }); // Hotel-Hochhaus
sign(CITY, "HOTEL BERLIN", "#00e5ff", 34, 215, 118, 35.6, 0);
building(110, 185, 150, 32, 46, 12, { neon: "#ff2bd6" }); sign(CITY, "KAUFHAUS", "#ff2bd6", 44, 110, 26, 161.6, Math.PI);
building(-40, 210, 90, 28, 40, 13, { neon: "#ffe14a" }); sign(CITY, "KINO", "#ffe14a", 16, -40, 20, 189.6, Math.PI);
building(300, 140, 60, 45, 50, 14, { neon: "#39ff88" }); building(300, -120, 70, 60, 40, 15, { neon: "#7a5cff", stripes: true });
building(-150, -160, 70, 40, 60, 16, { neon: "#ff8a00" }); building(60, -200, 120, 36, 40, 17, { neon: "#3d8bff" });
building(-170, 30, 50, 22, 60, 18, { neon: "#ff3355" }); // Rathaus-Block
sign(CITY, "CURRYWURST", "#ffe14a", 9, 165, 6, 85, -Math.PI / 2, 1.8);
sign(CITY, "SPÄTI", "#39ff88", 7, 165, 6, 105, -Math.PI / 2, 1.8);
uSign(CITY, 130, 4.2, 95, -Math.PI / 2 + 0.3); sSign(CITY, 150.5, 12, 60, -Math.PI / 2);
// Kiosk + Bänke + Bäume auf dem Platz (Hindernisse)
{ const k = box(4, 3, 3, M("#2a2238"), 0.1); k.position.set(140, 1.5, 95); CITY.add(k); OBST.push([140, 95, 3.2]);
  const awn = box(4.6, 0.3, 4, NEON("#ff8a00", 0.8)); awn.position.set(140, 3.2, 95); CITY.add(awn); }
const TREES = [[60, 20], [125, 25], [60, 110], [125, 125], [40, 70]];
for (const [x, z] of TREES) { const tr = cyl(0.3, 0.4, 5, M("#3a2a20"), 8); tr.position.set(x, 2.5, z); CITY.add(tr); for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(2.4, 1), M("#1d4a2a", { roughness: 0.9, emissive: "#0a2a10", emissiveIntensity: 0.4 })); l.position.set(x + (hash(i, x) - 0.5) * 2.4, 6.5 + hash(i, z) * 1.6, z + (hash(i + 3, x) - 0.5) * 2.4); CITY.add(l); }
  const ringL = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.08, 6, 32), NEON("#39ff88", 1.2)); ringL.rotation.x = Math.PI / 2; ringL.position.set(x, 0.15, z); CITY.add(ringL); OBST.push([x, z, 1.9]); }
for (const [x, z, ry] of [[85, 35, 0], [105, 85, Math.PI / 2], [70, 90, 0.4]]) { const b = box(3.2, 0.5, 0.8, M("#5a4a3a")); b.position.set(x, 0.55, z); b.rotation.y = ry; CITY.add(b); const bl = box(3.2, 0.7, 0.12, M("#5a4a3a")); bl.position.set(x - Math.sin(ry) * 0.4, 1.1, z - Math.cos(ry) * 0.4); bl.rotation.y = ry; CITY.add(bl); OBST.push([x, z, 2.0]); }
OBST.push([95, 60, 5.2]); // Weltzeituhr
for (let i = 0; i < 6; i++) OBST.push([Math.cos(i / 6 * 6.283) * 34, Math.sin(i / 6 * 6.283) * 34, 18]);
// Laternen
const LAMPS = [[52, 50], [135, 55], [90, 125], [52, 125], [135, 128]];
for (const [x, z] of LAMPS) { const p = cyl(0.12, 0.16, 6, M("#2a2c30", { metalness: 0.7 }), 8); p.position.set(x, 3, z); CITY.add(p); const h = box(0.8, 0.25, 0.8, NEON("#ffe2b0", 1.4)); h.position.set(x, 6.1, z); CITY.add(h); const g = glow("#ffcf8a", 6, 0.6); g.position.set(x, 6, z); CITY.add(g); OBST.push([x, z, 0.8]); }
// ---------- S-Bahn-Viadukt (entlang z bei x = 152) + Zug ----------
{ const vm = M("#3a2f3a", { roughness: 0.8 }); for (let z = -600; z < 600; z += 20) { const pier = box(3, 8, 12, vm); pier.position.set(152, 4, z); CITY.add(pier); }
  const deck = box(12, 2, 1200, vm); deck.position.set(152, 9, 0); CITY.add(deck); for (const s of [-1, 1]) { const n = box(0.3, 0.3, 1200, NEON("#ff2bd6", 1.2)); n.position.set(152 + s * 6.1, 9.8, 0); CITY.add(n); } }
const TRAIN = new THREE.Group(); CITY.add(TRAIN);
for (let i = 0; i < 4; i++) { const car = box(3, 3.6, 17.5, M("#b5121b", { roughness: 0.4 }), 0.3); car.position.set(0, 0, i * 18); TRAIN.add(car); const up = box(3.05, 1.2, 17.5, M("#f2c400", { roughness: 0.4 }), 0.2); up.position.set(0, 1.4, i * 18); TRAIN.add(up);
  for (const s of [-1, 1]) { const w = box(0.05, 1, 15, NEON("#fff1c8", 1.3)); w.position.set(s * 1.53, 0.7, i * 18); TRAIN.add(w); } }
function updateTrain(t) { TRAIN.position.set(152, 11.8, -300 + ((t * 14) % 700)); }
// Tram
const TRAM = new THREE.Group(); CITY.add(TRAM);
for (let i = 0; i < 3; i++) { const car = box(10, 3.3, 2.6, M("#f2c400", { roughness: 0.4 }), 0.3); car.position.set(i * 10.4, 1.9, 0); TRAM.add(car); for (const s of [-1, 1]) { const w = box(8.5, 1.1, 0.05, NEON("#fff1c8", 1.2)); w.position.set(i * 10.4, 2.3, s * 1.32); TRAM.add(w); } }
road(-150, 140, 600, 140, 14);
function updateTram(t) { TRAM.position.set(260 - t * 7, 0, 140); }
// ---------- Unter den Linden + Brandenburger Tor (Westen) ----------
road(-150, 150, -2600, 150, 22); road(500, -20, 3800, -20, 30);
const LINDEN = [];
const TRUNKG = new THREE.CylinderGeometry(0.25, 0.35, 1, 6), LEAFG = new THREE.IcosahedronGeometry(1, 1), lleafM = M("#1f4a2e", { roughness: 0.9, emissive: "#0c2a14", emissiveIntensity: 0.5 });
const lbodyTex = windowTex(31, 14, 7, 0.75, 0.55), lbodyM = new THREE.MeshStandardMaterial({ color: "#20212e", map: lbodyTex, emissiveMap: lbodyTex, emissive: "#ffffff", emissiveIntensity: 1.2, roughness: 0.6 });
for (let x = -200; x > -2240; x -= 16) for (const s of [-1, 1]) { const z = 150 + s * 15; CI.add("ltrunk", TRUNKG, M("#2a1e18"), V(x, 2.5, z), null, V(1, 5, 1)); CI.add("lleaf", LEAFG, lleafM, V(x, 6.5, z), null, V(3.4, 2.8, 3.4)); LINDEN.push([x, z]); }
for (let x = -260; x > -2200; x -= 70) for (const s of [-1, 1]) { const h = 20 + hash(x, s) * 8; CI.add("lbody", UBOX, lbodyM, V(x, h / 2, 150 + s * 46), null, V(64, h, 26));
  CI.add("roofneon", UBOX, NEON("#ffffff", 2), V(x, h + 0.3, 150 + s * 33), null, V(64, 0.5, 0.5), NEONC[(Math.abs(x) / 70 + s + 2) % NEONC.length | 0]); }
// Tor (zerlegbar in Teile)
const TOR = new THREE.Group(); TOR.position.set(-2300, 0, 150); CITY.add(TOR);
const sand = new THREE.MeshStandardMaterial({ color: "#d9c9a3", roughness: 0.7, emissive: "#ffb060", emissiveIntensity: 0.25 });
const torParts = [];
function torPart(m, x, y, z) { m.position.set(x, y, z); TOR.add(m); torParts.push({ m, p0: m.position.clone(), r0: m.rotation.clone() }); return m; }
for (const zc of [-27.5, -16.5, -5.5, 5.5, 16.5, 27.5]) for (const xc of [-4.5, 4.5]) torPart(cyl(0.95, 1.05, 14, sand, 16), xc, 7.4, zc);
for (const zc of [-30, -18, -6, 6, 18, 30]) torPart(box(11, 2.6, 12, sand), 0, 15.7, zc);
for (const zc of [-22, -11, 0, 11, 22]) torPart(box(10, 3.2, 11, sand), 0, 18.6, zc);
torPart(box(9, 2.4, 14, sand), 0, 21.4, 0);
const quad = new THREE.Group(); { const qm = M("#3f6f5a", { metalness: 0.6, roughness: 0.4 }); for (let i = 0; i < 4; i++) { const h = box(1.2, 2.2, 3.4, qm, 0.2); h.position.set(-1.5, 1.4, -3 + i * 2); quad.add(h); const hd = box(1.4, 1.2, 0.8, qm, 0.2); hd.position.set(-2.6, 2.8, -3 + i * 2); quad.add(hd); } const wag = box(2, 1.4, 4, qm, 0.2); wag.position.set(0.8, 1.2, 0); quad.add(wag); const vic = box(0.8, 3.4, 0.8, qm, 0.2); vic.position.set(0.8, 3.6, 0); quad.add(vic); const ar = box(0.3, 1.8, 2.2, qm, 0.1); ar.position.set(0.8, 5.6, 0); quad.add(ar); }
torPart(quad, 0, 22.6, 0);
for (const s of [-1, 1]) torPart(box(10, 9, 12, sand), 0, 4.5, s * 40);
const torLight = new THREE.PointLight("#ffc27a", 3, 90, 1.2); torLight.position.set(-2330, 12, 150); CITY.add(torLight);
const torGlow = glow("#ffb060", 70, 0.35); torGlow.position.set(-2304, 14, 150); CITY.add(torGlow);
// ---------- Karl-Marx-Allee (Osten): lange Plattenbauten ----------
for (let x = 650; x < 3700; x += 140) for (const s of [-1, 1]) building(x, -20 + s * 42, 120, 32 + hash(x, s) * 10, 22, 40 + (x / 140 | 0) * 2 + (s > 0 ? 1 : 0), { neon: NEONC[(x / 140 + (s > 0 ? 3 : 0)) % NEONC.length | 0], warm: 0.7, lit: 0.55 });
// ---------- Kiez in 9 km Entfernung (Süden, z = 9000) ----------
const KZ = 9000;
road(0, KZ - 400, 0, KZ + 250, 12);
for (let z = KZ - 380; z < KZ + 240; z += 34) for (const s of [-1, 1]) building(s * 24, z, 18, 15 + hash(z, s) * 4, 30, 200 + (z - KZ + 400) / 34 * 2 + (s > 0 ? 1 : 0), { ry: 0, neon: NEONC[((z / 34 | 0) + (s > 0 ? 2 : 0)) % NEONC.length], warm: 0.75, lit: 0.6 });
const KTREES = []; for (let z = KZ - 360; z < KZ + 230; z += 17) for (const s of [-1, 1]) { const x = s * 11.5 + (hash(z, s) - 0.5) * 0.4; const tr = cyl(0.22, 0.32, 4.4, M("#3a2a20"), 8); tr.position.set(x, 2.2, z); CITY.add(tr);
  const leaves = []; for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(1.9, 1), new THREE.MeshStandardMaterial({ color: "#1f4a2e", roughness: 0.9, emissive: "#ff6a1a", emissiveIntensity: 0 })); l.position.set(x + (hash(i, z) - 0.5) * 1.8, 5.6 + hash(i, s + z) * 1.2, z + (hash(i + 3, z) - 0.5) * 1.8); CITY.add(l); leaves.push(l); }
  KTREES.push({ x, z, leaves }); }
const KCARS = []; for (let z = KZ - 340; z < KZ + 200; z += 13) for (const s of [-1, 1]) { if (hash(z, s + 5) < 0.35) continue; const g = new THREE.Group(); const col = TOPC[(z / 13 + s + 20 | 0) % TOPC.length]; const b = box(1.9, 0.9, 4.3, M(col, { metalness: 0.6, roughness: 0.35 }), 0.2); b.position.y = 0.75; g.add(b); const c = box(1.7, 0.7, 2.3, M("#0d1018", { roughness: 0.1, metalness: 0.6 }), 0.2); c.position.set(0, 1.5, -0.2); g.add(c);
  for (const wz of [-1.4, 1.4]) for (const wx of [-0.9, 0.9]) { const w = cyl(0.36, 0.36, 0.25, M("#111"), 12); w.rotation.z = Math.PI / 2; w.position.set(wx, 0.36, wz); g.add(w); }
  g.position.set(s * 7.3, 0, z); CITY.add(g); KCARS.push(g); }
// Straßenlaternen im Kiez
for (let z = KZ - 370; z < KZ + 240; z += 30) for (const s of [-1, 1]) { const p = cyl(0.1, 0.14, 7, M("#2a2c30", { metalness: 0.7 }), 8); p.position.set(s * 9, 3.5, z + 15); CITY.add(p); const h = box(0.6, 0.2, 1.4, NEON("#ffd9a0", 1.5)); h.position.set(s * 8.4, 7, z + 15); CITY.add(h); }
sign(CITY, "SPÄTI", "#39ff88", 6, 14.6, 4.5, KZ + 20, -Math.PI / 2, 1.8); sign(CITY, "DÖNER", "#ff8a00", 6, -14.6, 4.5, KZ - 40, Math.PI / 2, 1.8); sign(CITY, "BÄCKEREI", "#ffe14a", 7, 14.6, 4.5, KZ - 90, -Math.PI / 2, 1.8);
// ---------- Ferne Stadt (instanziert) ----------
const farTex = windowTex(77, 8, 12, 0.6, 0.5), farM = new THREE.MeshStandardMaterial({ color: "#16172a", map: farTex, emissiveMap: farTex, emissive: "#ffffff", emissiveIntensity: 1.1, roughness: 0.7 });
const farB = [];
function blockedFar(x, z, r) {
  if (Math.hypot(x, z) < 320) return true;
  if (x < -120 && x > -2700 && Math.abs(z - 150) < 70 + r) return true;            // Unter den Linden
  if (x > 450 && x < 3900 && Math.abs(z + 20) < 110 + r) return true;             // Karl-Marx-Allee
  if (Math.abs(x) < 60 + r && z > KZ - 450 && z < KZ + 300) return true;          // Kiez
  if (Math.abs(x) < 40 + r && z > 1500 && z < KZ - 400) return true;                // Sichtachse Kiez → Zentrum
  if (x < -1800 && x > -3400 && Math.abs(z - 150) < 600) return true;              // Tiergarten
  return false;
}
{ const r = mulberry32(99); let n = 0; while (n < 5200) { const rad = 300 * Math.exp(r() * Math.log(60)), a = r() * 6.283; const x = Math.cos(a) * rad, z = Math.sin(a) * rad; const s = 30 + rad * 0.012 + r() * 30; if (blockedFar(x, z, s)) continue;
  const h = (rad < 2500 ? 22 + r() * 40 : 16 + r() * 22) * (r() > 0.96 ? 2.6 : 1); const ry = r() * 0.4; CI.add("far", UBOX, farM, V(x, h / 2, z), QY(ry), V(s, h, s * (0.6 + r() * 0.6)), null); farB.push([x, z, h, s]);
  if (rad < 6000 && r() > 0.55) CI.add("roofneon", UBOX, NEON("#ffffff", 2), V(x, h + 0.4, z), QY(ry), V(s + 0.6, 0.8, 0.8), NEONC[n % NEONC.length]); n++; } }
// Tiergarten (Bäume westlich vom Tor)
{ const r = mulberry32(5); for (let i = 0; i < 900; i++) { const x = -2380 - r() * 1000, z = 150 + (r() - 0.5) * 1100; if (Math.abs(z - 150) < 14) continue; const s = 3 + r() * 3; CI.add("tleaf", LEAFG, M("#1a3d24", { roughness: 0.9, emissive: "#081a0c", emissiveIntensity: 0.4 }), V(x, s * 1.6, z), null, V(s, s * 0.9, s)); } }
const CIM = CI.flush();
