// =====================================================================
// ZONE (Video 43): Prypjat 1986 bei Nacht + Kernkraftwerk Tschernobyl (Block 4) im Norden.
// Stadt um den Ursprung, Hauptstraße entlang x (z -5…5), Feuerwache Nordseite. Kraftwerk bei z = PZ.
// Innenräume bei y = -200: Kontrollraum (x 0), Krankenhaus Moskau (x 40), Treppenhaus (x 80).
// Modi: night (0) / day (1, Morgen + heute), heute = überwuchert, Sarkophag-Bogen.
// =====================================================================
const ZONE = new THREE.Scene(); ZONE.environment = ENV; ZONE.environmentIntensity = 0.12;
const FOG_N = new THREE.Color("#0a0e1a"), FOG_D = new THREE.Color("#9aa4ac");
ZONE.fog = new THREE.FogExp2(FOG_N.clone(), 0.0016);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const PZ = -420, B4X = 32;   // Kraftwerk: Block-4-Mitte (x 32, z PZ)
// ---------- Himmel ----------
const GLSL_STARS = `
  float sh1(vec3 q){ return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453); }
  float starL(vec3 d, float sc, float th){ vec3 q=d*sc; vec3 c=floor(q); float h=sh1(c); if(h<th) return 0.; vec3 o=vec3(sh1(c+1.3),sh1(c+2.7),sh1(c+4.1))*0.6+0.2; float r=length(fract(q)-o); return smoothstep(0.24,0.,r)*(0.35+0.65*sh1(c+9.1)); }
  float stars(vec3 d){ return starL(d,150.,0.978)*1.7 + starL(d,290.,0.972)*0.9 + starL(d,470.,0.968)*0.5; }`;
const skyU = { day: { value: 0 }, fire: { value: 0 }, fogC: { value: FOG_N.clone() } };
{ const sk = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: "varying vec3 p; void main(){ p=normalize(position); vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=q.xyww; }",
    fragmentShader: `uniform float day, fire; uniform vec3 fogC; varying vec3 p; ${GLSL_STARS}
      void main(){ vec3 d=normalize(p); float y=clamp(d.y,0.,1.);
        vec3 n=mix(vec3(0.035,0.05,0.1), vec3(0.008,0.012,0.03), smoothstep(0.,0.55,y)); n+=vec3(0.95,0.97,1.)*stars(d)*smoothstep(0.,0.1,d.y);
        vec3 dd=normalize(vec3(d.x,0.,d.z)+1e-4); float k=pow(max(dot(dd, vec3(0.,0.,-1.)),0.),3.); n+=vec3(1.,0.38,0.12)*fire*k*exp(-y*7.)*0.55;
        vec3 dy=mix(vec3(0.72,0.75,0.78), vec3(0.48,0.55,0.64), smoothstep(0.,0.7,y));
        vec3 col=mix(n, dy, day); col=mix(fogC, col, smoothstep(-0.02,0.06,d.y)); gl_FragColor=vec4(col,1.); }` }));
  sk.frustumCulled = false; ZONE.add(sk); }
const hemi = new THREE.HemisphereLight("#5a6a96", "#0a0c10", 0.5); ZONE.add(hemi);
const sun = new THREE.DirectionalLight("#9fb0e0", 0.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 300 }); sun.shadow.bias = -0.0005; ZONE.add(sun, sun.target);
function sunAt(x, y, z, r = 30) { sun.target.position.set(x, y, z); sun.position.set(x - 40, y + 70, z + 30); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); }
sunAt(0, 0, 0);
const camFill = new THREE.PointLight("#b8c4e8", 0, 14, 1.3); ZONE.add(camFill);
const fireL = new THREE.PointLight("#ff7a30", 0, 600, 1.0); fireL.position.set(B4X, 75, PZ + 12); ZONE.add(fireL);
const fireL2 = new THREE.PointLight("#ff8a40", 0, 60, 1.2); fireL2.position.set(B4X, 36, PZ + 40); ZONE.add(fireL2);
// ---------- Helfer ----------
function shade(col, k) { return "#" + new THREE.Color(col).multiplyScalar(k).getHexString(); }
function plain(w, h, d, m, x, y, z, parent = ZONE) { const b = box(w, h, d, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; }
function signMesh(text, w, h, bg, fg, font = 110, o = {}) { const t = canvasTex(512, Math.round(512 * h / w), (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 14; c.strokeRect(7, 7, W2 - 14, H2 - 14); } c.font = `700 ${font}px 'Lilita One'`; c.textAlign = "center"; c.textBaseline = "middle"; if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = 24; } c.fillStyle = fg; c.fillText(text, W2 / 2, H2 / 2 + 6); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.neon ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: !!o.transparent, color: new THREE.Color(1.3, 1.3, 1.3) }) : new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, transparent: !!o.transparent })); }
const tagShadow = (c) => { c.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return c; };
const concTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#8e9196"; c.fillRect(0, 0, w, h); const r = mulberry32(3); for (let i = 0; i < 600; i++) { c.fillStyle = r() > 0.5 ? "#878a8f" : "#979a9f"; c.fillRect(r() * w, r() * h, 3, 3); } c.fillStyle = "#7c7f84"; c.fillRect(0, 126, w, 3); c.fillRect(126, 0, 3, h); }, [40, 40]);
// ---------- Boden + Straßen ----------
const grassTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#4f7a3a"; c.fillRect(0, 0, w, h); const r = mulberry32(4); for (let i = 0; i < 900; i++) { c.fillStyle = r() > 0.5 ? "#476f33" : "#5a8642"; c.fillRect(r() * w, r() * h, 3, 3); } }, [300, 300]);
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 })); p.rotation.x = -Math.PI / 2; p.position.y = -0.02; p.receiveShadow = true; ZONE.add(p); }
const roadTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#3e4148"; c.fillRect(0, 0, w, h); const r = mulberry32(9); for (let i = 0; i < 1400; i++) { c.fillStyle = r() > 0.5 ? "#373a40" : "#464950"; c.fillRect(r() * w, r() * h, 2, 2); } c.fillStyle = "#d8d4c8"; c.fillRect(0, 124, 120, 8); }, [40, 1]);
function road(x, z, w, d, rot = 0) { const t = roadTex.clone(); t.needsUpdate = true; t.repeat.set((rot ? d : w) / 10, 1); const p = new THREE.Mesh(new THREE.PlaneGeometry(rot ? d : w, rot ? w : d), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 })); p.rotation.x = -Math.PI / 2; if (rot) p.rotation.z = Math.PI / 2; p.position.set(x, 0.01, z); p.receiveShadow = true; ZONE.add(p); }
road(0, 0, 400, 10);                    // Hauptstraße (entlang x)
road(-6, -170, 8, 320, 1);              // Straße zum Kraftwerk (entlang z)
{ const sw = new THREE.MeshStandardMaterial({ map: concTex, roughness: 0.9 }); for (const z of [-7, 7]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(400, 4), sw); p.rotation.x = -Math.PI / 2; p.position.set(0, 0.015, z); p.receiveShadow = true; ZONE.add(p); }
  const ap = new THREE.Mesh(new THREE.PlaneGeometry(20, 8), sw); ap.rotation.x = -Math.PI / 2; ap.position.set(-6, 0.02, -9); ZONE.add(ap);
  const pa = new THREE.Mesh(new THREE.PlaneGeometry(260, 120), sw); pa.rotation.x = -Math.PI / 2; pa.position.set(0, 0.02, PZ + 110); ZONE.add(pa); }
// ---------- Plattenbauten ----------
const facTex = canvasTex(512, 1152, (c, w, h) => { c.fillStyle = "#cfc8b8"; c.fillRect(0, 0, w, h); const cw = w / 4, rh = h / 9; c.fillStyle = "rgba(0,0,0,.12)"; for (let y = 0; y < 9; y++) c.fillRect(0, y * rh, w, 3); for (let x = 0; x < 4; x++) c.fillRect(x * cw, 0, 3, h);
  for (let y = 0; y < 9; y++) for (let x = 0; x < 4; x++) { const wx = x * cw + cw * 0.18, wy = y * rh + rh * 0.22; c.fillStyle = "#f2efe6"; c.fillRect(wx - 5, wy - 5, cw * 0.64 + 10, rh * 0.5 + 10); c.fillStyle = "#1c2430"; c.fillRect(wx, wy, cw * 0.64, rh * 0.5); c.fillStyle = "#e8e4da"; c.fillRect(wx + cw * 0.31, wy, 4, rh * 0.5);
    if (x % 2 === 1) { c.fillStyle = "#b8b0a0"; c.fillRect(x * cw + 6, y * rh + rh * 0.78, cw - 12, rh * 0.18); } } });
const facEm = (seed, lit) => canvasTex(256, 576, (c, w, h) => { c.fillStyle = "#000"; c.fillRect(0, 0, w, h); const r = mulberry32(seed); const cw = w / 4, rh = h / 9;
  for (let y = 0; y < 9; y++) for (let x = 0; x < 4; x++) if (r() < lit) { c.fillStyle = `hsl(${30 + r() * 14},85%,${45 + r() * 18}%)`; c.fillRect(x * cw + cw * 0.18, y * rh + rh * 0.22, cw * 0.64, rh * 0.5); } });
const FACEM = [facEm(11, 0.16), facEm(12, 0.1), facEm(13, 0.2)];
const FACMATS = [];
function panelBlock(x0, x1, z0, z1, floors, front, seed) {
  const w = x1 - x0, d = z1 - z0, h = floors * 3; const g = new THREE.Group(); g.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); ZONE.add(g);
  const mk = (len) => { const t = facTex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(len / 12, floors / 9); const e = FACEM[seed % 3].clone(); e.needsUpdate = true; e.wrapS = e.wrapT = THREE.RepeatWrapping; e.repeat.set(len / 12, floors / 9); e.offset.set(seed * 0.37, 0);
    const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: e, emissive: "#ffffff", emissiveIntensity: 1, roughness: 0.85 }); FACMATS.push(m); return m; };
  const fw = mk(w), fd = mk(d); const sm = M("#bdb6a6", { roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [fd, fd, M("#6a6660", { roughness: 0.9 }), sm, fw, fw]); body.position.y = h / 2; body.castShadow = body.receiveShadow = true; g.add(body);
  plain(w + 0.4, 0.5, d + 0.4, M("#8a847a"), 0, h + 0.25, 0, g); return g; }
// Nordseite (Front +z), Südseite (Front -z), dahinter höhere Türme
panelBlock(-60, -22, -30, -18, 9, 1, 1); panelBlock(10, 46, -30, -18, 9, 1, 2); panelBlock(60, 100, -30, -18, 9, 1, 3);
panelBlock(-50, -14, 16, 28, 9, -1, 4); panelBlock(-4, 30, 16, 28, 9, -1, 5); panelBlock(40, 76, 16, 28, 9, -1, 6); panelBlock(-96, -62, 16, 28, 9, -1, 7);
panelBlock(-48, -34, -66, -52, 16, 1, 8); panelBlock(-90, -76, -40, -26, 16, 1, 9); panelBlock(84, 98, -70, -56, 16, 1, 10); panelBlock(-20, -6, 44, 58, 16, 1, 11); panelBlock(30, 44, 46, 60, 16, 1, 12); panelBlock(-110, -70, -100, -88, 9, 1, 13); panelBlock(100, 140, 40, 52, 9, 1, 14);
// Schriftzug auf dem Dach
const PRYSIGN = signMesh("PRYPJAT · 1970", 30, 4.6, "rgba(0,0,0,0)", "#ff4a3a", 150, { neon: true, transparent: true, glow: "#ff2a1a" }); PRYSIGN.position.set(28, 30.6, -21); ZONE.add(PRYSIGN);
{ const fm = M("#3a3a3a", { metalness: 0.6 }); for (const x of [16, 28, 40]) plain(0.15, 3, 0.15, fm, x, 28.8, -21.2); }
// Laternen
const LAMPS = []; const lampM = M("#2c3038", { roughness: 0.6 });
for (let x = -90; x <= 90; x += 20) for (const z of [-6.2, 6.2]) { const p = cyl(0.08, 0.1, 6, lampM, 8); p.position.set(x + (z > 0 ? 10 : 0), 3, z); ZONE.add(p); const arm = box(1.2, 0.1, 0.1, lampM); arm.position.set(x + (z > 0 ? 10 : 0), 6, z - Math.sign(z) * 0.5); arm.rotation.y = Math.PI / 2; ZONE.add(arm);
  const gl = glow("#ffb050", 3.2, 0.85); gl.position.set(x + (z > 0 ? 10 : 0), 5.9, z - Math.sign(z) * 1.0); ZONE.add(gl); LAMPS.push(gl); }
for (let z = -30; z > -320; z -= 32) { const p = cyl(0.08, 0.1, 6, lampM, 8); p.position.set(-1.2, 3, z); ZONE.add(p); const gl = glow("#ffb050", 3.2, 0.85); gl.position.set(-2, 5.9, z); ZONE.add(gl); LAMPS.push(gl); }
// Bäume (instanziert)
const TREES = instancer(ZONE); { const r = mulberry32(77); const put = (x, z, s) => { TREES.add("t", new THREE.CylinderGeometry(0.2, 0.28, 3, 8), M("#4a3626"), V(x, 1.5 * s, z), null, V(s, s, s)); for (let k = 0; k < 3; k++) TREES.add("l", new THREE.IcosahedronGeometry(1, 1), M("#2f5a2c", { roughness: 0.9, flatShading: true }), V(x + (r() - 0.5) * 1.4 * s, (3.4 + r() * 1.2) * s, z + (r() - 0.5) * 1.4 * s), null, V(1.5 * s, 1.3 * s, 1.5 * s)); };
  for (let x = -100; x <= 100; x += 9) { const xx = x + r() * 3; if (xx < -24 || xx > 14) put(xx, -10.5, 0.9 + r() * 0.3); put(x + r() * 3, 10.5, 0.9 + r() * 0.3); }
  for (let i = 0; i < 260; i++) { const x = (r() - 0.5) * 700, z = -60 - r() * 300; if (Math.abs(x + 6) < 12 || (z < PZ + 140 && Math.abs(x) < 150)) continue; put(x, z, 1 + r() * 0.8); }
  for (let i = 0; i < 120; i++) { const x = (r() - 0.5) * 500, z = 30 + r() * 200; if (Math.abs(x) < 110 && z < 70) continue; put(x, z, 1 + r() * 0.6); } }
const TREEI = TREES.flush(); Object.values(TREEI).forEach((m) => { m.castShadow = true; });
// Überwucherung (nur „heute“): Büsche + junge Bäume auf Straßen
const OVER = instancer(ZONE); { const r = mulberry32(91); for (let i = 0; i < 170; i++) { const x = (r() - 0.5) * 190, z = (r() - 0.5) * 22; const s = 0.6 + r() * 1.4; if (x > -24 && x < 2 && z > -1 && z < 8) continue; OVER.add("b", new THREE.IcosahedronGeometry(1, 1), M("#3f6a2c", { roughness: 0.95, flatShading: true }), V(x, s * 0.6, z), null, V(s * 1.3, s, s * 1.3)); }
  for (let i = 0; i < 40; i++) { const x = (r() - 0.5) * 180, z = (r() - 0.5) * 14; const s = 0.7 + r() * 0.6; if (x > -24 && x < 2 && z > -1 && z < 8) continue; OVER.add("t", new THREE.CylinderGeometry(0.12, 0.18, 3, 6), M("#4a3626"), V(x, 1.5 * s, z), null, V(s, s, s)); OVER.add("b", null, null, V(x, 3.6 * s, z), null, V(1.6 * s, 1.4 * s, 1.6 * s)); } }
const OVERI = OVER.flush();
// ---------- Feuerwache ----------
const WACHE = V(-6, 0, -12);   // Mitte der Front (Front zeigt nach +z)
const FSM = M("#d8cdb8", { roughness: 0.85 }), FSR = M("#7a2a24", { roughness: 0.7 });
{ const x0 = WACHE.x - 10, x1 = WACHE.x + 10, zb = WACHE.z - 12, h = 7.5;
  plain(20, h, 0.4, FSM, WACHE.x, h / 2, zb); plain(0.4, h, 12, FSM, x0, h / 2, WACHE.z - 6); plain(0.4, h, 12, FSM, x1, h / 2, WACHE.z - 6); plain(20.6, 0.5, 12.6, M("#6a6660"), WACHE.x, h + 0.25, WACHE.z - 6);
  // Front mit drei Toren (je 4.4 breit, 4.6 hoch)
  for (const x of [-10, -3.2, 3.2, 10]) plain(x === -10 || x === 10 ? 1.6 : 2.0, h, 0.4, FSM, WACHE.x + x + (x === -10 ? 0.6 : x === 10 ? -0.6 : 0), h / 2, WACHE.z);
  plain(20, h - 4.6, 0.4, FSM, WACHE.x, 4.6 + (h - 4.6) / 2, WACHE.z);
  const s = signMesh("FEUERWACHE", 12, 1.5, "#b2221c", "#ffffff", 120); s.position.set(WACHE.x, 6.0, WACHE.z + 0.22); ZONE.add(s);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(19.6, 11.6), M("#9a958c", { roughness: 0.9 })); f.rotation.x = -Math.PI / 2; f.position.set(WACHE.x, 0.03, WACHE.z - 6); ZONE.add(f);
  // Schlauchturm mit Uhr
  plain(4, 16, 4, FSM, x0 + 2.2, 8, zb + 2.2); plain(4.6, 0.6, 4.6, FSR, x0 + 2.2, 16.3, zb + 2.2); }
const CLOCK = new THREE.Group(); { const t = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#f4f0e0"; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.lineWidth = 10; c.strokeStyle = "#222"; c.stroke(); c.fillStyle = "#222"; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.fillRect(128 + Math.sin(a) * 96 - 5, 128 - Math.cos(a) * 96 - 10, 10, 20); } });
  const f = new THREE.Mesh(new THREE.CircleGeometry(1.3, 40), new THREE.MeshStandardMaterial({ map: t, emissive: "#fff2d0", emissiveIntensity: 0.6, emissiveMap: t })); CLOCK.add(f);
  const hm = M("#111"); const hh = box(0.12, 0.7, 0.04, hm); hh.geometry.translate(0, 0.3, 0); hh.position.z = 0.03; const mh = box(0.08, 1.05, 0.04, hm); mh.geometry.translate(0, 0.45, 0); mh.position.z = 0.05; CLOCK.add(hh, mh); CLOCK.userData = { hh, mh };
  CLOCK.position.set(WACHE.x - 7.8, 13, WACHE.z - 7.78); ZONE.add(CLOCK); }
const GLAMP = new THREE.Group(); { const b = cyl(0.25, 0.3, 0.4, NEON("#ff2020", 2.5), 16); GLAMP.add(b); const g = glow("#ff2a2a", 3.5, 0.9); GLAMP.add(g); GLAMP.userData.g = g; GLAMP.position.set(WACHE.x, 4.95, WACHE.z + 0.35); ZONE.add(GLAMP); }
const garL = new THREE.PointLight("#ffe0b0", 0, 18, 1.3); garL.position.set(WACHE.x, 5.5, WACHE.z - 5); ZONE.add(garL);
const apronL = new THREE.PointLight("#ffc890", 9, 22, 1.4); apronL.position.set(WACHE.x - 4, 6.5, WACHE.z + 3.5); ZONE.add(apronL);
const BENCH = V(WACHE.x + 12.5, 0, WACHE.z + 1.5); { const wm = M("#6a4a2a"); plain(2.2, 0.1, 0.5, wm, BENCH.x, 0.5, BENCH.z); plain(2.2, 0.5, 0.08, wm, BENCH.x, 0.85, BENCH.z - 0.25); for (const s of [-0.9, 0.9]) plain(0.1, 0.5, 0.5, M("#333"), BENCH.x + s, 0.25, BENCH.z); }
// ---------- Löschfahrzeug ----------
function makeTruck() { const g = new THREE.Group(); const red = M("#c41e1e", { roughness: 0.45, metalness: 0.2 }), wh = M("#f4f2ee"), dk = M("#1a1c20", { roughness: 0.4 });
  const cab = box(2.5, 2.2, 2.0, red, 0.15); cab.position.set(0, 1.75, 2.8); g.add(cab); const ws = box(2.3, 0.9, 0.05, M("#20303c", { roughness: 0.1, metalness: 0.4 })); ws.position.set(0, 2.2, 3.81); g.add(ws);
  for (const s of [-1, 1]) { const sw = box(0.05, 0.8, 1.2, M("#20303c", { roughness: 0.1, metalness: 0.4 })); sw.position.set(s * 1.26, 2.2, 2.8); g.add(sw); }
  const body = box(2.6, 2.4, 5.4, red, 0.12); body.position.set(0, 1.85, -1.1); g.add(body); const st = box(2.64, 0.18, 5.44, wh); st.position.set(0, 1.3, -1.1); g.add(st);
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const d = box(0.04, 1.3, 1.5, M("#a8181a")); d.position.set(s * 1.31, 2.2, -2.9 + i * 1.75); g.add(d); }
  const bump = box(2.6, 0.35, 0.3, M("#c8ccd0", { metalness: 0.8, roughness: 0.3 })); bump.position.set(0, 0.7, 3.85); g.add(bump);
  const lm = M("#c8ccd0", { metalness: 0.8, roughness: 0.3 }); for (const s of [-0.7, 0.7]) { const r = box(0.08, 0.08, 6.2, lm); r.position.set(s, 3.2, -0.6); g.add(r); } for (let i = 0; i < 13; i++) { const r = box(1.4, 0.05, 0.05, lm); r.position.set(0, 3.2, -3.6 + i * 0.5); g.add(r); }
  const tm = M("#141414", { roughness: 0.8 }); for (const z of [2.6, -1.2, -2.8]) for (const s of [-1, 1]) { const w = cyl(0.55, 0.55, 0.4, tm, 18); w.rotation.z = Math.PI / 2; w.position.set(s * 1.15, 0.55, z); g.add(w); }
  const beac = [-0.6, 0.6].map((x) => { const b = box(0.35, 0.25, 0.35, NEON("#2a6bff", 2.6), 0.05); b.position.set(x, 2.98, 2.8); g.add(b); const gl = glow("#3a7bff", 3.4, 0.9); gl.position.set(x, 3.1, 2.8); g.add(gl); return gl; });
  for (const s of [-0.85, 0.85]) { const h = glow("#fff2d0", 1.6, 0.9); h.position.set(s, 1.15, 3.9); g.add(h); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(g); return { g, beac }; }
const TRUCK = makeTruck(), TRUCK2 = makeTruck();
// ---------- Kraftwerk ----------
const PLM = M("#c4c6c2", { roughness: 0.85 }), PLD = M("#9a9c98", { roughness: 0.9 });
const hallTex = canvasTex(512, 128, (c, w, h) => { c.fillStyle = "#d6dad6"; c.fillRect(0, 0, w, h); c.fillStyle = "#3d6fa8"; c.fillRect(0, 20, w, 16); c.fillStyle = "#2a3440"; for (let x = 8; x < w; x += 32) c.fillRect(x, 56, 22, 40); c.fillStyle = "rgba(0,0,0,.1)"; for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 3, h); }, [8, 1]);
{ const hm = new THREE.MeshStandardMaterial({ map: hallTex, roughness: 0.85 }); const b = new THREE.Mesh(new THREE.BoxGeometry(220, 30, 40), [PLM, PLM, M("#7c7e7a", { roughness: 0.95 }), PLM, hm, hm]); b.position.set(0, 15, PZ + 50); b.castShadow = b.receiveShadow = true; ZONE.add(b); }
plain(55, 72, 60, PLM, -32, 36, PZ);         // Block 3
plain(10, 62, 40, PLD, 0, 31, PZ);           // Zwischenbau
const B4LOW = plain(55, 45, 60, PLM, B4X, 22.5, PZ);
const B4TOP = plain(55, 27, 60, PLM, B4X, 58.5, PZ);
{ const s = signMesh("BLOCK 4", 30, 8, "#e8e6e0", "#b2221c", 190); s.position.set(B4X, 60, PZ + 30.05); B4TOP.add(s); s.position.sub(B4TOP.position); }
{ const s = signMesh("BLOCK 3", 30, 8, "#e8e6e0", "#2a3a5a", 190); s.position.set(-32, 60, PZ + 30.05); ZONE.add(s); }
const CHIM = new THREE.Group(); { const t = canvasTex(64, 256, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#f4f2ee" : "#c8261e"; c.fillRect(0, i * 32, w, 32); } }); const ch = cyl(3.6, 5, 90, new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), 24); ch.position.y = 45; CHIM.add(ch);
  const lm = M("#5a5c60", { metalness: 0.6 }); for (const y of [20, 45, 70]) { const r = mesh(new THREE.TorusGeometry(5.2 - y * 0.012, 0.25, 6, 24), lm); r.rotation.x = Math.PI / 2; r.position.y = y; CHIM.add(r); }
  CHIM.userData.av = [88, 60].map((y) => { const g = glow("#ff2020", 4, 0.9); g.position.set(0, y, 4.6); CHIM.add(g); return g; }); CHIM.position.set(0, 62, PZ); ZONE.add(CHIM); }
// Kraftwerkslichter
const PLLIGHTS = []; for (let x = -105; x <= 105; x += 10) { const g = glow("#ffe8c0", 2.6, 0.8); g.position.set(x, 30.8, PZ + 70.5); ZONE.add(g); PLLIGHTS.push(g); }
for (let x = -50; x <= 60; x += 14) { const g = glow("#ffe8c0", 2.2, 0.7); g.position.set(x, 4, PZ + 70.6); ZONE.add(g); PLLIGHTS.push(g); }
// Ruine von Block 4 (nach der Explosion)
const RUIN = new THREE.Group(); ZONE.add(RUIN); { const r = mulberry32(44); const rm = M("#8a8c88", { roughness: 0.95 }); const add = (x, z, w, d) => { const h = 3 + r() * 20; const b = box(w, h, d, rm); b.position.set(x, 45 + h / 2, z); b.rotation.set((r() - 0.5) * 0.12, 0, (r() - 0.5) * 0.12); b.castShadow = true; RUIN.add(b); };
  for (let i = 0; i < 12; i++) { const x = B4X - 25 + i * 4.6; if (r() > 0.25) add(x, PZ + 28.5, 4.2, 2.5); if (r() > 0.3) add(x, PZ - 28.5, 4.2, 2.5); }
  for (let i = 0; i < 12; i++) { const z = PZ - 25 + i * 4.6; if (r() > 0.2) add(B4X - 26, z, 2.5, 4.2); if (r() > 0.4) add(B4X + 26, z, 2.5, 4.2); }
  const core = new THREE.Mesh(new THREE.PlaneGeometry(48, 54), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff6a20").multiplyScalar(1.6), toneMapped: false })); core.rotation.x = -Math.PI / 2; core.position.set(B4X, 44, PZ); RUIN.add(core);
  for (let i = 0; i < 30; i++) { const b = box(1 + r() * 3, 0.6 + r() * 1.5, 1 + r() * 3, M("#3a3634", { roughness: 1 })); b.position.set(B4X + (r() - 0.5) * 40, 45 + r() * 0.8, PZ + (r() - 0.5) * 44); b.rotation.set(r(), r(), r()); RUIN.add(b); } }
// Deckel „Elena“ (1000 t)
const LID = new THREE.Group(); { const m = M("#8a8580", { metalness: 0.5, roughness: 0.5 }); const d = cyl(7, 7, 2.2, m, 40); LID.add(d); const tm = M("#5a5450", { metalness: 0.6 }); for (let i = 0; i < 60; i++) { const a = i * 2.4, rr = Math.sqrt(i / 60) * 6.2; const p = cyl(0.25, 0.25, 1.2, tm, 6); p.position.set(Math.cos(a) * rr, 1.6, Math.sin(a) * rr); LID.add(p); } LID.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(LID); }
// Feuer, Trümmer, Rauch, blauer Strahl
const FLAMES = []; { const r = mulberry32(55); const spots = [];
  for (let i = 0; i < 14; i++) spots.push([B4X + (r() - 0.5) * 44, 46 + r() * 4, PZ + (r() - 0.5) * 50, 10 + r() * 10]);
  for (let i = 0; i < 16; i++) spots.push([B4X - 22 + r() * 50, 31, PZ + 33 + r() * 32, 1.6 + r() * 2]);
  for (let i = 0; i < 6; i++) spots.push([-32 + (r() - 0.5) * 40, 73, PZ + (r() - 0.5) * 40, 6 + r() * 5]);
  for (const [x, y, z, s] of spots) { const a = glow("#ff7a20", s, 0.95), b = glow("#ffd060", s * 0.5, 0.9); a.position.set(x, y + s * 0.25, z); b.position.set(x, y + s * 0.15, z); ZONE.add(a, b); FLAMES.push({ a, b, s, y, ph: r() * 9 }); } }
const DEBRIS = []; { const r = mulberry32(66); const dm = M("#2a2826", { roughness: 1 }); for (let i = 0; i < 70; i++) { const b = box(0.6 + r() * 2.6, 0.5 + r() * 1.6, 0.6 + r() * 2.2, dm); ZONE.add(b); const a = r() * Math.PI * 2, sp = 10 + r() * 34; DEBRIS.push({ b, v: V(Math.cos(a) * sp, 30 + r() * 60, Math.sin(a) * sp * 0.8 + 6), rs: (r() - 0.5) * 8, d: r() * 0.5 }); } }
const smokeTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(0.5, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const SMOKE = []; for (let i = 0; i < 70; i++) { const m = new THREE.SpriteMaterial({ map: smokeTex, color: "#4a4440", transparent: true, opacity: 0.6, depthWrite: false }); const s = new THREE.Sprite(m); s.material.rotation = i; ZONE.add(s); SMOKE.push(s); }
const BALLS = [0, 1].map(() => { const g = glow("#ffa040", 10, 1); ZONE.add(g); return g; });
const BEAM = new THREE.Group(); { const mk = (r0, r1, op, col) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 520, 32, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); m.position.y = 260; BEAM.add(m); return m; };
  mk(5, 16, 0.18, new THREE.Color(0.35, 0.6, 1.6)); mk(2.2, 6, 0.32, new THREE.Color(0.6, 0.85, 1.8)); const g = glow("#7ab8ff", 40, 0.8); g.position.y = 6; BEAM.add(g); BEAM.position.set(B4X, 44, PZ); ZONE.add(BEAM); }
// Graphitbrocken + Schutt auf dem Turbinenhallen-Dach (y 30)
const ROOFY = 30.02;
const GRAPH = []; { const r = mulberry32(33); const gm = M("#1a1a1d", { roughness: 0.8, metalness: 0.2 }); for (let i = 0; i < 44; i++) { const s = 0.3 + r() * 0.9; const b = box(s * 1.2, s * 0.7, s, gm, 0.04); b.position.set(B4X - 24 + r() * 52, ROOFY + s * 0.35, PZ + 33 + r() * 30); b.rotation.set(0, r() * 3, (r() - 0.5) * 0.4); b.castShadow = true; ZONE.add(b); GRAPH.push(b); } }
const CHUNK = box(0.42, 0.26, 0.34, M("#1a1a1d", { roughness: 0.75, metalness: 0.25 }), 0.03); ZONE.add(CHUNK);
// Wasserstrahl
const SPRAY = new THREE.InstancedMesh(new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshStandardMaterial({ color: "#d8ecff", roughness: 0.1, emissive: "#3a5a7a", transparent: true, opacity: 0.8 }), 120); SPRAY.frustumCulled = false; ZONE.add(SPRAY);
// Dosimeter
const DOSI = new THREE.Group(); { const t = canvasTex(256, 200, (c, w, h) => { c.fillStyle = "#f2ecd8"; c.fillRect(0, 0, w, h); c.strokeStyle = "#222"; c.lineWidth = 4; c.beginPath(); c.arc(128, 170, 120, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); c.fillStyle = "#222"; c.font = "700 26px 'Lilita One'"; c.textAlign = "center";
    [["0", 1.17], ["1", 1.33], ["2", 1.5], ["3", 1.67], ["3,6", 1.83]].forEach(([s, a]) => c.fillText(s, 128 + Math.cos(a * Math.PI) * 96, 176 + Math.sin(a * Math.PI) * 96)); c.fillStyle = "#c0261e"; c.fillRect(196, 40, 40, 14); c.fillStyle = "#222"; c.font = "700 30px 'Lilita One'"; c.fillText("R/h", 128, 150); });
  const b = box(0.62, 0.42, 0.22, M("#3a4a3a", { roughness: 0.6 }), 0.04); DOSI.add(b); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.39), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.08 })); f.position.z = 0.112; DOSI.add(f);
  const n = box(0.012, 0.2, 0.01, M("#c0261e")); n.geometry.translate(0, 0.1, 0); n.position.set(0, -0.13, 0.12); DOSI.add(n); DOSI.userData.n = n; ZONE.add(DOSI); }
// Schlauch-Leitungen auf dem Dach
const HOSES = []; { const hm = M("#c8b48a", { roughness: 0.8 }); for (const [a, b] of [[V(B4X - 6, ROOFY, PZ + 70), V(B4X - 3.4, ROOFY + 0.9, PZ + 48.4)], [V(B4X + 8, ROOFY, PZ + 70), V(B4X + 6.2, ROOFY + 0.9, PZ + 46.6)]]) {
  const c = new THREE.CatmullRomCurve3([a, V(a.x, ROOFY + 0.08, a.z - 6), V(b.x + 0.5, ROOFY + 0.08, b.z + 3), V(b.x, ROOFY + 0.08, b.z + 1.2), b]); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 40, 0.07, 6), hm); ZONE.add(m); HOSES.push(m); } }
// Sarkophag-Bogen (heute)
const ARCH = new THREE.Group(); { const t = canvasTex(512, 256, (c, w, h) => { c.fillStyle = "#c8ccd0"; c.fillRect(0, 0, w, h); c.fillStyle = "#9aa0a6"; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 4, h); for (let y = 0; y < h; y += 64) c.fillRect(0, y, w, 3); }, [6, 1]);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(56, 56, 70, 48, 1, true, -Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ map: t, metalness: 0.55, roughness: 0.4, side: THREE.DoubleSide })); m.rotation.z = Math.PI / 2; ARCH.add(m);
  const em = M("#aab0b6", { metalness: 0.5, roughness: 0.5 }); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(56, 48, 0, Math.PI), em); e.rotation.y = s * Math.PI / 2; e.position.x = s * 35; ARCH.add(e); }
  ARCH.position.set(B4X + 2, 0, PZ - 2); ZONE.add(ARCH); }
// ---------- Riesenrad ----------
const FW = V(52, 15.5, -58);
const WHEEL = new THREE.Group(); const WHEELM = M("#f2c21a", { roughness: 0.5, metalness: 0.3 }); { const R = 13; const ring = mesh(new THREE.TorusGeometry(R, 0.3, 8, 64), WHEELM); WHEEL.add(ring); const ring2 = ring.clone(); ring2.position.z = -1.4; WHEEL.add(ring2);
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; const sp = box(0.14, R, 0.14, WHEELM); sp.position.set(Math.cos(a) * R / 2, Math.sin(a) * R / 2, -0.7); sp.rotation.z = a - Math.PI / 2; WHEEL.add(sp); }
  const hub = cyl(0.9, 0.9, 2, M("#c41e1e"), 20); hub.rotation.x = Math.PI / 2; hub.position.z = -0.7; WHEEL.add(hub);
  const GCOL = ["#f2c21a", "#c41e1e", "#2e86c1", "#f2c21a"]; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + 0.1; const g = box(1.7, 1.5, 1.5, M(GCOL[i % 4], { roughness: 0.6 }), 0.2); g.position.set(Math.cos(a) * R, Math.sin(a) * R - 1.1, -0.7); WHEEL.add(g); const roof = box(1.9, 0.15, 1.7, M("#f4f2ee")); roof.position.set(Math.cos(a) * R, Math.sin(a) * R - 0.25, -0.7); WHEEL.add(roof); }
  WHEEL.position.copy(FW); ZONE.add(WHEEL); const lm = M("#d8d0c0", { roughness: 0.6 }); for (const z of [1.2, -2.6]) for (const s of [-1, 1]) { const l = box(0.5, 17.5, 0.5, lm); l.position.set(FW.x + s * 3.8, 7.6, FW.z + z * 0.6); l.rotation.z = s * 0.24; ZONE.add(l); }
  const base = box(10, 0.6, 6, M("#8a8478")); base.position.set(FW.x, 0.3, FW.z - 0.7); ZONE.add(base); WHEEL.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
// ---------- Busse ----------
function makeBus() { const g = new THREE.Group(); const y = M("#f0a828", { roughness: 0.5, metalness: 0.15 }); const b = box(2.5, 2.7, 11, y, 0.25); b.position.y = 1.75; g.add(b); const st = box(2.54, 0.3, 11.04, M("#f4f2ee")); st.position.y = 1.15; g.add(st);
  const gm = M("#26343e", { roughness: 0.1, metalness: 0.4 }); for (const s of [-1, 1]) { const w = box(0.05, 0.9, 9.6, gm); w.position.set(s * 1.26, 2.35, -0.3); g.add(w); } const f = box(2.2, 1.2, 0.05, gm); f.position.set(0, 2.2, 5.51); g.add(f);
  const tm = M("#141414"); for (const z of [3.6, -3.4]) for (const s of [-1, 1]) { const w = cyl(0.5, 0.5, 0.35, tm, 16); w.rotation.z = Math.PI / 2; w.position.set(s * 1.15, 0.5, z); g.add(w); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(g); return g; }
const BUSES = Array.from({ length: 9 }, () => makeBus());
// Teddy + Koffer
const TEDDY = new THREE.Group(); { const m = M("#a8743a", { roughness: 0.95 }); const b = sph(0.2, m); b.scale.set(1, 1.15, 0.9); b.position.y = 0.2; TEDDY.add(b); const h = sph(0.15, m); h.position.y = 0.48; TEDDY.add(h); for (const s of [-1, 1]) { const e = sph(0.06, m); e.position.set(s * 0.11, 0.6, 0); TEDDY.add(e); const a = sph(0.07, m); a.scale.set(1, 1.6, 1); a.position.set(s * 0.2, 0.25, 0.04); TEDDY.add(a); }
  const sn = sph(0.06, M("#e8d0a8")); sn.position.set(0, 0.45, 0.13); TEDDY.add(sn); for (const s of [-1, 1]) { const ey = sph(0.022, M("#111")); ey.position.set(s * 0.05, 0.52, 0.13); TEDDY.add(ey); } ZONE.add(TEDDY); }
const SUITC = box(0.6, 0.45, 0.2, M("#5a3a24", { roughness: 0.6 }), 0.04); ZONE.add(SUITC);
// ---------- Innenräume (y = -200) ----------
const UGY = -200;
function room(gx, w, d, h, floorM, wallM, li = 22, col = "#fff2dc") { const g = new THREE.Group(); g.position.set(gx, UGY, 0); ZONE.add(g); const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorM); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; g.add(f);
  const mk = (W, H, x, y, z, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(W, H), wallM); p.position.set(x, y, z); p.rotation.y = ry; p.receiveShadow = true; g.add(p); return p; };
  mk(w, h, 0, h / 2, -d / 2, 0); mk(d, h, -w / 2, h / 2, 0, Math.PI / 2); mk(d, h, w / 2, h / 2, 0, -Math.PI / 2); mk(w, h, 0, h / 2, d / 2, Math.PI); const c = mk(w, d, 0, h, 0, 0); c.rotation.x = Math.PI / 2;
  const L = new THREE.PointLight(col, li, 26, 1.2); L.position.set(0, h - 0.4, 0.5); g.add(L); g.userData.L = L; return g; }
// Kontrollraum
const CTRL = room(0, 16, 12, 4.6, M("#7a7466", { roughness: 0.6 }), M("#c8cbbe", { roughness: 0.9, side: THREE.DoubleSide }), 16, "#f4f8ff");
const panelTex = canvasTex(1024, 300, (c, w, h) => { c.fillStyle = "#9fa89a"; c.fillRect(0, 0, w, h); const r = mulberry32(5); c.fillStyle = "#7e877a"; for (let x = 0; x < w; x += 128) c.fillRect(x, 0, 4, h);
  for (let y = 18; y < h - 20; y += 22) for (let x = 14; x < w - 10; x += 22) { if (x > 400 && x < 620 && y > 30 && y < 270) continue; const k = r(); c.fillStyle = k < 0.55 ? "#e8e4d0" : k < 0.75 ? "#5ad06a" : k < 0.88 ? "#f0d040" : "#e0402a"; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); }
  c.fillStyle = "#2a2e28"; c.fillRect(400, 30, 220, 240); for (let y = 0; y < 11; y++) for (let x = 0; x < 10; x++) { c.fillStyle = r() > 0.15 ? "#c8c8b8" : "#e0402a"; c.fillRect(412 + x * 20.5, 42 + y * 20.5, 14, 14); } });
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(15.6, 4.2), new THREE.MeshStandardMaterial({ map: panelTex, roughness: 0.6, emissive: "#ffffff", emissiveMap: panelTex, emissiveIntensity: 0.18 })); p.position.set(0, 2.2, -5.95); CTRL.add(p);
  const deskTex = canvasTex(512, 128, (c, w, h) => { c.fillStyle = "#8a9384"; c.fillRect(0, 0, w, h); const r = mulberry32(8); for (let x = 12; x < w; x += 18) for (let y = 14; y < h; y += 26) { c.fillStyle = r() > 0.8 ? "#e0402a" : r() > 0.5 ? "#2a2a2a" : "#e8e4d0"; c.fillRect(x, y, 10, 12); } });
  const dm = new THREE.MeshStandardMaterial({ map: deskTex, roughness: 0.6 }); for (const x of [-4.2, 0, 4.2]) { const d = box(4, 1.0, 1.1, M("#7e877a"), 0.05); d.position.set(x, 0.5, -3.2); CTRL.add(d); const top = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.9), dm); top.rotation.x = -1.05; top.position.set(x, 1.12, -3.25); CTRL.add(top); } }
const GAUGE = new THREE.Group(); { const t = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#f2ecd8"; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.lineWidth = 22; c.strokeStyle = "#e0402a"; c.beginPath(); c.arc(128, 128, 100, -0.35, 0.75); c.stroke(); c.strokeStyle = "#2a2a2a"; c.lineWidth = 4; c.beginPath(); c.arc(128, 128, 112, Math.PI * 0.75, Math.PI * 2.25); c.stroke();
    c.fillStyle = "#222"; c.font = "700 30px 'Lilita One'"; c.textAlign = "center"; c.fillText("LEISTUNG", 128, 190); for (let i = 0; i <= 10; i++) { const a = Math.PI * 0.75 + i * Math.PI * 0.15; c.fillRect(128 + Math.cos(a) * 104 - 3, 128 + Math.sin(a) * 104 - 3, 6, 6); } });
  const f = new THREE.Mesh(new THREE.CircleGeometry(0.75, 48), new THREE.MeshStandardMaterial({ map: t, roughness: 0.4, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.25 })); GAUGE.add(f); const rim = mesh(new THREE.TorusGeometry(0.76, 0.05, 8, 40), M("#2a2a2a", { metalness: 0.6 })); GAUGE.add(rim);
  const n = box(0.035, 0.62, 0.02, M("#c0261e")); n.geometry.translate(0, 0.28, 0); n.position.z = 0.02; GAUGE.add(n); GAUGE.userData.n = n; GAUGE.position.set(4.6, UGY + 3.05, -5.9); GAUGE.position.x += 0; ZONE.add(GAUGE); }
const LEVER = new THREE.Group(); { const pl = box(0.9, 0.6, 0.06, M("#9a9888"), 0.02); LEVER.add(pl); const s1 = signMesh("NOTKÜHLUNG", 0.86, 0.16, "#9a9888", "#111", 70); s1.position.set(0, 0.2, 0.035); LEVER.add(s1);
  const lab = signMesh("EIN       AUS", 0.86, 0.12, "#9a9888", "#222", 60); lab.position.set(0, -0.22, 0.035); LEVER.add(lab);
  const arm = new THREE.Group(); arm.position.set(0, -0.04, 0.05); const st = cyl(0.025, 0.025, 0.26, M("#c8ccd0", { metalness: 0.8 }), 8); st.position.y = 0.13; arm.add(st); const kb = sph(0.055, M("#c0261e", { roughness: 0.3 })); kb.position.y = 0.27; arm.add(kb); LEVER.add(arm); LEVER.userData.arm = arm;
  const lp = sph(0.05, NEON("#40ff60", 2)); lp.position.set(0.34, 0.02, 0.05); LEVER.add(lp); LEVER.userData.lp = lp; LEVER.position.set(0.6, UGY + 1.155, -3.23); LEVER.rotation.x = -1.05; ZONE.add(LEVER); }
const ALARM = new THREE.Group(); { const b = cyl(0.2, 0.25, 0.35, NEON("#ff2020", 2.4), 16); ALARM.add(b); const g = glow("#ff3030", 3, 0.9); ALARM.add(g); ALARM.position.set(0, UGY + 4.35, -2); ZONE.add(ALARM); }
const alarmL = new THREE.PointLight("#ff2a1a", 0, 20, 1.2); alarmL.position.set(0, UGY + 3.6, -1); ZONE.add(alarmL);
// Krankenhaus (Moskau)
const tileTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#dfe8e4"; c.fillRect(0, 0, w, h); c.fillStyle = "#c4d0cc"; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 2, h); for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 2); }, [4, 2]);
const HOSP = room(40, 8, 9, 3.3, M("#b8bcb0", { roughness: 0.5 }), new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.6, side: THREE.DoubleSide }), 8, "#e8f4ff");
const BED = V(40, UGY, -1.4); { const g = new THREE.Group(); g.position.copy(BED); ZONE.add(g); const fm = M("#c8ccd0", { metalness: 0.6, roughness: 0.4 }); const f = box(1.1, 0.5, 2.2, fm, 0.03); f.position.y = 0.3; g.add(f);
  const mt = box(1.0, 0.16, 2.1, M("#f4f4f0", { roughness: 0.9 }), 0.06); mt.position.y = 0.63; g.add(mt); const pil = box(0.6, 0.12, 0.35, M("#ffffff"), 0.05); pil.position.set(0, 0.76, -0.85); g.add(pil);
  const hb = box(1.1, 0.9, 0.06, fm, 0.02); hb.position.set(0, 0.95, -1.1); g.add(hb); const bl = box(1.06, 0.34, 1.3, M("#b8d0e8", { roughness: 0.9 }), 0.08); bl.position.set(0, 0.9, 0.4); g.add(bl); BED.blanket = bl; }
const CURTAIN = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.2), new THREE.MeshStandardMaterial({ color: "#cfe6f0", transparent: true, opacity: 0.32, roughness: 0.15, side: THREE.DoubleSide, depthWrite: false })); CURTAIN.position.set(40, UGY + 1.6, 0.6); ZONE.add(CURTAIN);
{ const rm = M("#c8ccd0", { metalness: 0.7 }); plain(6, 0.05, 0.05, rm, 40, UGY + 3.2, 0.6); const w = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.3), M("#cfe2ff", { emissive: "#dff0ff", emissiveIntensity: 0.9 })); w.position.set(43.98, UGY + 1.9, -1.6); w.rotation.y = -Math.PI / 2; ZONE.add(w);
  const st = box(0.5, 0.6, 0.4, M("#e8e4da"), 0.03); st.position.set(41.2, UGY + 0.3, -2.2); ZONE.add(st); }
const HELMB = new THREE.Group(); ZONE.add(HELMB);
const CARN = new THREE.Group(); { const s = cyl(0.01, 0.01, 0.5, M("#3a8a3a"), 5); s.rotation.z = Math.PI / 2; CARN.add(s); const f = sph(0.07, M("#d01a2a", { roughness: 0.7 })); f.position.x = 0.27; CARN.add(f); ZONE.add(CARN); }
// Treppenhaus
const STAIR = room(80, 8, 10, 9, M("#6a6c6a", { roughness: 0.9 }), new THREE.MeshStandardMaterial({ map: concTex.clone(), roughness: 0.9, side: THREE.DoubleSide }), 10, "#ff9a7a");
STAIR.children.forEach((o) => { if (o.material && o.material.map) { o.material.map.repeat.set(3, 3); o.material.map.needsUpdate = true; } });
{ const sm = M("#8a8c88", { roughness: 0.9 }); for (let i = 0; i < 26; i++) { const b = box(2.2, 0.3, 0.32, sm); b.position.set(80 + 1.0, UGY + 0.15 + i * 0.3, 3.8 - i * 0.32); b.castShadow = b.receiveShadow = true; ZONE.add(b); const u = box(2.2, i * 0.3 + 0.01, 0.32, sm); u.position.set(81, UGY + (i * 0.3) / 2, 3.8 - i * 0.32); ZONE.add(u); }
  const rm = M("#c8a020", { metalness: 0.4 }); const rail = box(0.08, 0.08, 8.6, rm); rail.position.set(79.85, UGY + 4.9, -0.2); rail.rotation.x = Math.atan2(0.3, 0.32); ZONE.add(rail);
  const el = glow("#ff4a2a", 2, 0.9); el.position.set(84 - 0.1, UGY + 7.5, 0); ZONE.add(el); }
// ---------- Figuren ----------
const UNI = { top: "#3a4656", pants: "#323c4a", shoe: "#141414", fireJacket: true };
const PL = tagShadow(makeBlock({ seed: 43, ...UNI, skin: "#efc4a1", hair: "#6a4a2a", hairStyle: "short", fireHelmet: "#a8aeb2", crest: "#c8261e", scale: 0.62 }, ZONE));
PL.helm = []; PL.neck.traverse((o) => { if (o.isMesh && (o.material === M("#a8aeb2", { metalness: 0.55, roughness: 0.35 }) || o.material === M("#c8261e", { metalness: 0.7, roughness: 0.3 }))) PL.helm.push(o); });
const KOLL = tagShadow(makeBlock({ seed: 44, ...UNI, skin: "#e8b896", hair: "#2a1a12", hairStyle: "short", mustache: true, fireHelmet: "#a8aeb2", scale: 0.63 }, ZONE));
const FF = [45, 46, 47].map((s, i) => tagShadow(makeBlock({ seed: s, ...UNI, skin: SKINS[i * 2 + 1], hair: ["#3a2214", "#a8642e", "#1a1410"][i], hairStyle: "short", fireHelmet: "#a8aeb2", beard: i === 1, scale: 0.6 + i * 0.01 }, ZONE)));
const OFFZ = tagShadow(makeBlock({ seed: 48, ...UNI, skin: "#e8b896", hair: "#6a6a6a", hairStyle: "short", mustache: true, officerCap: true, capCol: "#2a3446", scale: 0.64 }, ZONE));
const OPS = [49, 50, 51].map((s, i) => tagShadow(makeBlock({ seed: s, top: "#f4f2ee", pants: "#d8d4cc", shoe: "#f4f2ee", coatLen: 1.3, skin: SKINS[i * 3], hair: ["#3a2214", "#1a1410", "#9a9a9a"][i], hairStyle: i === 2 ? "bald" : "short", beanie: true, hatCol: "#f4f2ee", glasses: i === 2, scale: 0.62 }, ZONE)));
const KIDS = [["#c0392b", "#d8b060", "short"], ["#2e86c1", "#6a3e1e", "pigtails"], ["#27ae60", "#1a1410", "short"], ["#f1c40f", "#a8642e", "bun"]].map(([top, hair, hs], i) => tagShadow(makeBlock({ seed: 60 + i, top, pants: "#2c3446", skin: SKINS[i * 2], hair, hairStyle: hs, scale: 0.4 }, ZONE)));
const MOM = tagShadow(makeBlock({ seed: 65, top: "#8e4a6a", pants: "#3a3228", coatLen: 1.2, skin: "#f2c9a0", hair: "#6a3e1e", hairStyle: "bun", scale: 0.6 }, ZONE));
const WIFE = tagShadow(makeBlock({ seed: 66, top: "#6a7a9a", pants: "#3a3a4a", coatLen: 1.3, skin: "#f2c9a0", hair: "#3a2214", hairStyle: "long", scale: 0.58 }, ZONE));
const EVAC = Array.from({ length: 12 }, (_, i) => tagShadow(makeBlock(randomLook(700 + i, { top: ["#6a4a3a", "#4a5a6a", "#7a6a4a", "#5a3a4a", "#3a5a4a", "#8a7a6a"][i % 6], hairStyle: ["short", "bun", "short", "long", "bald", "curls"][i % 6], scale: 0.58 + (i % 3) * 0.02 }), ZONE)));
const BALL = sph(0.16, M("#e2232b", { roughness: 0.4 })); ZONE.add(BALL);
// Helm auf dem leeren Bett (eigene Kopie)
{ const g = new THREE.Group(); const hm = M("#a8aeb2", { metalness: 0.55, roughness: 0.35 }); const d = mesh(new THREE.SphereGeometry(0.42, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), hm); g.add(d); const b = cyl(0.48, 0.5, 0.03, hm, 32); g.add(b); const c = sph(0.1, M("#c8261e", { metalness: 0.6, roughness: 0.3 })); c.scale.set(0.5, 1, 4); c.position.y = 0.38; g.add(c); HELMB.add(g); }
// Tiere
const WOLVES = [0, 1, 2].map((i) => { const d = makeDog(ZONE, ["#7a7a80", "#8a8680", "#5a5a60"][i]); d.g.scale.setScalar(1.6); return d; });
const HORSES = [0, 1, 2].map((i) => { const d = makeDog(ZONE, ["#b08a5a", "#9a7448", "#c8a070"][i]); d.g.scale.set(2.6, 3.2, 2.8); return d; });
const BEAR = makeDog(ZONE, "#4a3222"); BEAR.g.scale.set(3.0, 2.6, 2.4);
