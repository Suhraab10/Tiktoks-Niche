// =====================================================================
// ZONE (Video 122): Area 51, Nevada. Salzsee (Groom Lake) bei (0,0,0), Startbahn entlang z bei x = RWX,
// Hangars bei x = HX, Tor + Wachhäuschen im Süden (z = GZ), Berge ringsum. Flugzeuge hoch oben für Himmelsszenen.
// Büro-/Schreibtisch-Set bei y = UGY (Innenraum), Cockpit-Set wird an die Kamera gehängt.
// =====================================================================
const ZONE = new THREE.Scene(); ZONE.environment = ENV; ZONE.environmentIntensity = 0.35;
ZONE.fog = new THREE.FogExp2(new THREE.Color("#e2c9a4"), 0.0016);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const UGY = -200;
const tagShadow = (c) => { c.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return c; };
function plain(w, h, d, m, x, y, z, parent = ZONE) { const b = box(w, h, d, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; }
function signMesh(text, w, h, bg, fg, font = 110, o = {}) { const t = canvasTex(1024, Math.round(1024 * h / w), (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 18; c.strokeRect(9, 9, W2 - 18, H2 - 18); } c.font = `${font}px 'Lilita One'`; c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle";
    const lines = text.split("\n"); lines.forEach((ln, i) => { const y = H2 / 2 + (i - (lines.length - 1) / 2) * font * 1.05 + font * 0.05; if (o.stroke) { c.lineWidth = font * 0.16; c.strokeStyle = o.stroke; c.lineJoin = "round"; c.strokeText(ln, W2 / 2, y); } c.fillText(ln, W2 / 2, y); }); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, transparent: !!o.transparent, depthWrite: !o.transparent, side: THREE.DoubleSide, emissive: o.glow ? "#ffffff" : "#000000", emissiveMap: o.glow ? t : null, emissiveIntensity: o.glow || 0 })); }
// ---------- Himmel (Tag / Abend / Nacht) ----------
const skyU = { haze: { value: new THREE.Color("#eed7b0") }, warm: { value: 0 }, night: { value: 0 }, t: { value: 0 } };
{ const sk = new THREE.Mesh(new THREE.SphereGeometry(4000, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: "varying vec3 p; void main(){ p=normalize(position); vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=q.xyww; }",
    fragmentShader: `uniform vec3 haze; uniform float warm, night, t; varying vec3 p;
      float h(vec2 q){ return fract(sin(dot(q, vec2(127.1,311.7)))*43758.5); }
      void main(){ float y=clamp(p.y,0.,1.); vec3 top=mix(vec3(0.24,0.5,0.88), vec3(0.22,0.18,0.45), warm); vec3 hz=mix(haze, vec3(1.0,0.5,0.25), warm);
      vec3 c=mix(hz, top, smoothstep(0.,0.45,y)); vec3 n=mix(vec3(0.05,0.07,0.16), vec3(0.01,0.01,0.05), smoothstep(0.,0.6,y));
      vec2 g=floor(p.xz/(p.y+0.3)*180.); float st=step(0.996,h(g))*smoothstep(0.05,0.3,y)*(0.7+0.3*sin(t*3.+h(g)*40.));
      c=mix(c, n+st, night); gl_FragColor=vec4(c,1.); }` }));
  sk.frustumCulled = false; ZONE.add(sk); }
const hemi = new THREE.HemisphereLight("#fff1d6", "#b08a5a", 0.95); ZONE.add(hemi);
const sun = new THREE.DirectionalLight("#ffe6bc", 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 400 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; ZONE.add(sun, sun.target);
let SUNDIR = V(-55, 62, 48);
function sunAt(x, y, z, r = 30) { sun.target.position.set(x, y, z); sun.position.set(x + SUNDIR.x, y + SUNDIR.y, z + SUNDIR.z); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.far = 300 + r * 2; c.updateProjectionMatrix(); }
sunAt(0, 0, 0);
const camFill = new THREE.PointLight("#fff2dc", 0, 14, 1.3); ZONE.add(camFill);
// ---------- Texturen ----------
const dirtTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#c8a77a"; c.fillRect(0, 0, w, h); const r = mulberry32(4); for (let i = 0; i < 2600; i++) { c.fillStyle = ["#b8966a", "#d4b488", "#a88a60", "#dcc298", "#9a7c56"][Math.floor(r() * 5)]; c.fillRect(r() * w, r() * h, 2, 2); } }, [80, 80]);
const saltTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#ece6da"; c.fillRect(0, 0, w, h); const r = mulberry32(5); c.strokeStyle = "rgba(150,130,110,.35)"; c.lineWidth = 1.5; for (let i = 0; i < 70; i++) { c.beginPath(); let x = r() * w, y = r() * h; c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 50; y += (r() - 0.5) * 50; c.lineTo(x, y); } c.stroke(); } }, [24, 24]);
const runTex = canvasTex(128, 512, (c, w, h) => { c.fillStyle = "#4a4a4c"; c.fillRect(0, 0, w, h); const r = mulberry32(6); for (let i = 0; i < 900; i++) { c.fillStyle = r() > 0.5 ? "#555558" : "#3e3e40"; c.fillRect(r() * w, r() * h, 2, 2); } c.fillStyle = "#f2f2f2"; for (let y = 0; y < h; y += 64) c.fillRect(w / 2 - 3, y, 6, 34); c.fillRect(6, 0, 4, h); c.fillRect(w - 10, 0, 4, h); }, [1, 30]);
const smokeTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(0.5, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
// ---------- Boden, Salzsee, Berge, Büsche ----------
const RWX = 40, HX = 75, GZ = 260;
{ const g = mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: dirtTex, roughness: 1 }), 0, 0, 0); g.receiveShadow = true; ZONE.add(g);
  const salt = mesh(new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: saltTex, roughness: 0.6 }), -120, 0.03, -40); salt.scale.set(150, 1, 230); salt.receiveShadow = true; ZONE.add(salt);
  const I = instancer(ZONE), r = mulberry32(21), G = new THREE.ConeGeometry(1, 1, 7, 1); const mm = new THREE.MeshStandardMaterial({ color: "#9a7650", roughness: 1, flatShading: true });
  for (let i = 0; i < 140; i++) { const a = r() * 6.28, d = 520 + r() * 900, x = Math.cos(a) * d, z = Math.sin(a) * d; const s = 120 + r() * 220; I.add("mtn", G, mm, V(x, -4, z), QY(r() * 6), V(s, 40 + r() * 140, s * (0.6 + r() * 0.5)), ["#9a7650", "#8a6a48", "#a8845a", "#7a5e40"][i % 4]); }
  const bm = new THREE.MeshStandardMaterial({ color: "#7a8a52", roughness: 1 }), BG = new THREE.IcosahedronGeometry(1, 0);
  for (let i = 0; i < 900; i++) { const x = (r() - 0.5) * 700, z = (r() - 0.5) * 700; if (Math.hypot((x + 120) / 150, (z + 40) / 230) < 1.05 || Math.abs(x - RWX) < 16 || (x > HX - 20 && x < HX + 40 && z > -80 && z < 80)) continue; const s = 0.4 + r() * 0.8; I.add("bush", BG, bm, V(x, s * 0.4, z), QY(r() * 6), V(s, s * 0.7, s), ["#7a8a52", "#8a9460", "#6a7a48"][i % 3]); }
  // Joshua-Bäume
  const tm = new THREE.MeshStandardMaterial({ color: "#6a5a44", roughness: 1 }), lm = new THREE.MeshStandardMaterial({ color: "#5a7a3a", roughness: 1 }), CY = new THREE.CylinderGeometry(1, 1, 1, 6).translate(0, 0.5, 0);
  for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 600, z = 120 + r() * 260; if (Math.abs(x - RWX) < 20 || Math.abs(x) < 14) continue; const h = 2.5 + r() * 3; I.add("jt", CY, tm, V(x, 0, z), QY(r() * 6), V(0.25, h, 0.25)); for (let k = 0; k < 3; k++) { const a = k * 2.1 + r(); const p = V(x + Math.sin(a) * 0.9, h + 0.3 + r() * 0.6, z + Math.cos(a) * 0.9); I.add("jt", CY, tm, V(x, h * 0.75, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.cos(a) * 0.8, 0, -Math.sin(a) * 0.8)), V(0.16, 1.4, 0.16)); I.add("jl", BG, lm, p, QY(r() * 6), V(0.45, 0.6, 0.45)); } }
  Object.values(I.flush()).forEach((q) => (q.receiveShadow = q.castShadow = true)); }
// Startbahn + Rollweg
{ const rw = mesh(new THREE.PlaneGeometry(16, 1800).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: runTex, roughness: 0.85 }), RWX, 0.05, -300); rw.receiveShadow = true; ZONE.add(rw);
  const tw = mesh(new THREE.PlaneGeometry(HX - RWX, 12).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#5a5a5c", roughness: 0.9 }), (RWX + HX) / 2, 0.04, 0); tw.receiveShadow = true; ZONE.add(tw);
  const apron = mesh(new THREE.PlaneGeometry(50, 160).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#6a6a6c", roughness: 0.9 }), HX + 10, 0.045, 0); apron.receiveShadow = true; ZONE.add(apron); }
const RLIGHTS = []; for (let i = 0; i < 60; i++) for (const s of [-1, 1]) { const g = glow("#ffd890", 1.2, 0); g.position.set(RWX + s * 8.5, 0.3, 200 - i * 20); ZONE.add(g); RLIGHTS.push(g); }
// ---------- Hangars, Tower, Radar, Wassertank ----------
const HANG = [];
{ const wm = M("#d8d4cc", { roughness: 0.6, metalness: 0.2 }), dm = M("#8a8c90", { roughness: 0.5, metalness: 0.4 });
  for (let i = 0; i < 4; i++) { const z = -60 + i * 34, g = new THREE.Group(); g.position.set(HX + 22, 0, z);
    const back = box(22, 12, 26, wm); back.position.set(6, 6, 0); g.add(back); const roof = mesh(new THREE.CylinderGeometry(13, 13, 22, 28, 1, false, 0, Math.PI), wm); roof.rotation.z = Math.PI / 2; roof.rotation.y = 0; roof.position.set(6, 12, 0); roof.scale.set(1, 1, 0.42); g.add(roof);
    const door = box(0.4, 11, 24, dm); door.position.set(-5.2, 5.5, 0); g.add(door); g.userData.door = door; const inn = box(0.2, 11, 24, M("#1a1a1e")); inn.position.set(-4.8, 5.5, 0); g.add(inn);
    g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); ZONE.add(g); HANG.push(g); }
  plain(4, 14, 4, wm, HX + 8, 7, 90); plain(6.5, 3, 6.5, M("#2a3a4a", { metalness: 0.6, roughness: 0.2 }), HX + 8, 15.5, 90); plain(7, 0.4, 7, wm, HX + 8, 17.2, 90);
  const tank = cyl(4, 4, 6, M("#c8c4bc", { metalness: 0.3 }), 24); tank.position.set(HX + 40, 14, 110); tank.castShadow = true; ZONE.add(tank); for (const [dx, dz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) { const l = cyl(0.25, 0.25, 11, M("#8a8c90"), 6); l.position.set(HX + 40 + dx, 5.5, 110 + dz); ZONE.add(l); } }
const RADAR = new THREE.Group(); { const d = mesh(new THREE.SphereGeometry(5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 3), M("#e8e8ea", { side: THREE.DoubleSide, metalness: 0.4, roughness: 0.4 })); d.rotation.x = Math.PI / 2.4; d.position.y = 9; RADAR.add(d); const p = cyl(0.5, 0.8, 9, M("#9a9ca0"), 10); p.position.y = 4.5; RADAR.add(p); RADAR.position.set(HX + 30, 0, 140); RADAR.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(RADAR); }
// ---------- Zaun, Tor, Wachhäuschen, Schilder ----------
{ const pm = M("#8a8c90", { metalness: 0.5 }); for (let i = 0; i < 40; i++) { const p = cyl(0.06, 0.06, 2.4, pm, 6); p.position.set(-60 + i * 4, 1.2, GZ); ZONE.add(p); }
  const fm = new THREE.MeshStandardMaterial({ color: "#a0a4a8", transparent: true, opacity: 0.35, side: THREE.DoubleSide, metalness: 0.6 }); for (const [x0, x1] of [[-60, -6], [6, 100]]) { const f = mesh(new THREE.PlaneGeometry(x1 - x0, 2.2), fm, (x0 + x1) / 2, 1.2, GZ); ZONE.add(f); }
  plain(3, 2.6, 3, M("#e8e4da"), 9, 1.3, GZ - 2); plain(3.4, 0.25, 3.4, M("#3a3c40"), 9, 2.7, GZ - 2);
  const bar = box(11, 0.18, 0.18, M("#e43a3a")); bar.position.set(1, 1.1, GZ + 0.2); ZONE.add(bar); }
const WARN = signMesh("SPERRGEBIET\nBetreten verboten!\nSchusswaffengebrauch erlaubt", 4.2, 2.6, "#f4f2ea", "#b81e1e", 92, { border: "#b81e1e" });
WARN.position.set(-4.5, 2.4, GZ + 8); WARN.castShadow = true; ZONE.add(WARN); { const p = cyl(0.07, 0.07, 1.6, M("#5a5c60"), 6); p.position.set(-4.5, 0.8, GZ + 7.98); ZONE.add(p); }
const WARN2 = signMesh("ACHTUNG\nMilitärisches Gelände", 3, 1.5, "#f4f2ea", "#1a1a1a", 100, { border: "#1a1a1a" }); WARN2.position.set(-14, 1.8, GZ + 30); WARN2.rotation.y = 0.3; ZONE.add(WARN2);
// Sensor im Boden (blinkt)
const SENSOR = new THREE.Group(); { const b = box(0.5, 0.25, 0.5, M("#5a5a52")); b.position.y = 0.12; SENSOR.add(b); const l = glow("#ff3344", 0.6, 1); l.position.y = 0.32; SENSOR.add(l); SENSOR.userData.l = l; SENSOR.position.set(3.5, 0, GZ + 18); SENSOR.scale.setScalar(2.2); ZONE.add(SENSOR); }
// ---------- Fahrzeuge ----------
function pickup() { const g = new THREE.Group(); const wm = M("#f2f2f0", { roughness: 0.35, metalness: 0.3 }), tm = M("#1a1a1c", { roughness: 0.8 });
  const body = box(2.0, 0.8, 4.8, wm, 0.12); body.position.y = 0.85; g.add(body); const cab = box(1.9, 0.75, 1.8, wm, 0.12); cab.position.set(0, 1.6, -0.5); g.add(cab); const win = box(1.92, 0.5, 1.4, M("#2a3a4a", { metalness: 0.6, roughness: 0.1 })); win.position.set(0, 1.65, -0.5); g.add(win);
  for (const [x, z] of [[-1, -1.5], [1, -1.5], [-1, 1.5], [1, 1.5]]) { const w = cyl(0.42, 0.42, 0.3, tm, 16); w.rotation.z = Math.PI / 2; w.position.set(x, 0.42, z); g.add(w); }
  const lb = box(1.2, 0.15, 0.3, M("#ffb020", { emissive: "#ff8a00", emissiveIntensity: 1.2 })); lb.position.set(0, 2.05, -0.5); g.add(lb);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(g); return g; }
const TRUCKS = [pickup(), pickup()];
const DUSTP = []; for (let i = 0; i < 20; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: "#d8bc90", transparent: true, opacity: 0.4, depthWrite: false })); ZONE.add(s); DUSTP.push(s); }
// Flugzeug-Baukasten
const mWhite = M("#f4f4f2", { roughness: 0.35, metalness: 0.2 }), mSilver = M("#d8dce2", { roughness: 0.18, metalness: 0.95 }), mBlack = M("#16161a", { roughness: 0.55, metalness: 0.3, flatShading: true });
function airliner(stripe) { const g = new THREE.Group(); const f = mesh(new THREE.CapsuleGeometry(1.5, 16, 8, 20), mWhite); f.rotation.x = Math.PI / 2; g.add(f);
  const st = mesh(new THREE.CylinderGeometry(1.52, 1.52, 15, 20, 1, true, Math.PI * 0.42, Math.PI * 0.16), M(stripe, { side: THREE.DoubleSide })); st.rotation.x = Math.PI / 2; st.rotation.y = Math.PI / 2; g.add(st); const st2 = st.clone(); st2.rotation.y = -Math.PI / 2; g.add(st2);
  const w = box(26, 0.3, 3.4, mWhite); w.position.set(0, -0.4, 0.5); g.add(w); const tw = box(8, 0.2, 1.6, mWhite); tw.position.set(0, 0.4, 8.6); g.add(tw); const fin = box(0.25, 3.4, 2.4, mWhite); fin.position.set(0, 2.2, 8.4); g.add(fin);
  for (const s of [-1, 1]) { const e = cyl(0.55, 0.55, 2.4, M("#9a9ca0", { metalness: 0.6 }), 14); e.rotation.x = Math.PI / 2; e.position.set(s * 5, -1.0, -0.4); g.add(e); }
  for (let i = 0; i < 14; i++) for (const s of [-1, 1]) { const wdw = box(0.05, 0.3, 0.3, M("#22303e")); wdw.position.set(s * 1.5, 0.35, -6 + i * 0.95); g.add(wdw); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(g); return g; }
const AIRLINER = airliner("#2a5aa8"), JANET = airliner("#c8282a");
const U2 = new THREE.Group(); { const f = mesh(new THREE.CapsuleGeometry(0.55, 10, 6, 16), mSilver); f.rotation.x = Math.PI / 2; U2.add(f); const w = box(32, 0.14, 1.8, mSilver); w.position.set(0, 0, -0.5); U2.add(w);
  const fin = box(0.14, 2.2, 1.6, mSilver); fin.position.set(0, 1.2, 5.2); U2.add(fin); const tp = box(5, 0.1, 1.1, mSilver); tp.position.set(0, 0.3, 5.3); U2.add(tp); const cp = mesh(new THREE.SphereGeometry(0.5, 16, 10), M("#3a5a7a", { metalness: 0.7, roughness: 0.1 })); cp.position.set(0, 0.45, -3.6); cp.scale.set(0.9, 0.8, 1.6); U2.add(cp);
  const gl = glow("#fff6d8", 9, 0); U2.add(gl); U2.userData.glint = gl; U2.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(U2); }
const STEALTH = new THREE.Group(); { const sh = new THREE.Shape(); sh.moveTo(0, -7); sh.lineTo(6.5, 4.5); sh.lineTo(2.5, 3.2); sh.lineTo(0, 4.4); sh.lineTo(-2.5, 3.2); sh.lineTo(-6.5, 4.5); sh.lineTo(0, -7);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.4, bevelSegments: 1 }); g.rotateX(Math.PI / 2); const m = mesh(g, mBlack); STEALTH.add(m); const ck = mesh(new THREE.ConeGeometry(1.2, 4, 4, 1), mBlack); ck.rotation.x = -Math.PI / 2; ck.position.set(0, 0.7, -3); ck.scale.set(1, 1, 0.45); STEALTH.add(ck);
  for (const s of [-1, 1]) { const f = box(0.12, 1.8, 1.6, mBlack); f.position.set(s * 1.4, 1.2, 3.6); f.rotation.z = s * 0.6; STEALTH.add(f); const n = glow(s > 0 ? "#39ff88" : "#ff3344", 0.9, 0.9); n.position.set(s * 6.4, 0.2, 4.4); STEALTH.add(n); } ZONE.add(STEALTH); }
// ---------- Ufo + Alien ----------
const UFO = new THREE.Group(); { const m = M("#c9d2dc", { metalness: 0.9, roughness: 0.25 }); const d = mesh(new THREE.SphereGeometry(1, 40, 16), m); d.scale.set(7, 1.4, 7); UFO.add(d);
  const dome = mesh(new THREE.SphereGeometry(2.6, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#7ef0ff", emissive: "#2ad0ff", emissiveIntensity: 0.8, transparent: true, opacity: 0.8, roughness: 0.1 })); dome.position.y = 0.9; UFO.add(dome);
  for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28; const l = sph(0.32, NEON(k % 2 ? "#39ff88" : "#ffe14a", 2.5), 10); l.position.set(Math.cos(a) * 6.3, -0.2, Math.sin(a) * 6.3); UFO.add(l); }
  const beam = mesh(new THREE.CylinderGeometry(2, 9, 40, 32, 1, true), new THREE.MeshBasicMaterial({ color: "#9fffd8", transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); beam.position.y = -20; UFO.add(beam); UFO.userData.beam = beam;
  const ul = new THREE.PointLight("#6fffc8", 0, 60, 1.2); ul.position.y = -6; UFO.add(ul); UFO.userData.l = ul; }
ZONE.add(UFO); UFO.visible = false;
// ---------- Innenraum (Büro, y = UGY): Schreibtisch, Akte, Fernseher, Aktenschrank ----------
const OFF = new THREE.Group(); OFF.position.set(0, UGY, 0); ZONE.add(OFF);
const offL = new THREE.PointLight("#ffe2b0", 0, 18, 1.4); offL.position.set(0, UGY + 3.4, 0.5); ZONE.add(offL);
{ const wall = M("#6a7a72", { roughness: 0.9 }), floor = M("#4a3a2c", { roughness: 0.8 }); plain(14, 0.2, 10, floor, 0, -0.1, 0, OFF); plain(14, 5, 0.2, wall, 0, 2.5, -4, OFF); plain(0.2, 5, 10, wall, -7, 2.5, 0, OFF); plain(0.2, 5, 10, wall, 7, 2.5, 0, OFF);
  plain(3.2, 0.12, 1.6, M("#5a3a22", { roughness: 0.6 }), 0, 1.0, 0, OFF); for (const [x, z] of [[-1.5, -0.7], [1.5, -0.7], [-1.5, 0.7], [1.5, 0.7]]) plain(0.1, 1.0, 0.1, M("#3a2618"), x, 0.5, z, OFF);
  const lamp = cyl(0.05, 0.25, 0.3, M("#2a5a3a", { metalness: 0.4 }), 16); lamp.position.set(1.1, 1.45, -0.4); OFF.add(lamp); const lg = glow("#ffe2b0", 1.2, 0.6); lg.position.set(1.1, 1.3, -0.4); OFF.add(lg);
  // Aktenschrank
  plain(1.2, 2.4, 0.9, M("#7a7c80", { metalness: 0.5, roughness: 0.4 }), 4.5, 1.2, -3.3, OFF); for (let k = 0; k < 4; k++) plain(1.0, 0.45, 0.05, M("#8a8c90", { metalness: 0.5 }), 4.5, 0.4 + k * 0.56, -2.82, OFF);
  const flag = signMesh("TOP SECRET", 3, 0.8, "#1a1a1a", "#e8e4d8", 150); flag.position.set(-2.5, 3.4, -3.88); OFF.add(flag); }
const DRAWER = plain(1.0, 0.45, 0.85, M("#8a8c90", { metalness: 0.5 }), 4.5, 1.52, -3.0, OFF);
const FILE = new THREE.Group(); { const t = canvasTex(512, 680, (c, w, h) => { c.fillStyle = "#f2ead6"; c.fillRect(0, 0, w, h); c.font = "38px 'Lilita One'"; c.fillStyle = "#222"; c.fillText("CIA – AKTE", 40, 70); c.fillText("Projekt AQUATONE", 40, 120);
    const r = mulberry32(61); for (let i = 0; i < 13; i++) { const y = 175 + i * 36; c.fillStyle = "#3a3a3a"; c.fillRect(40, y, 420 * (0.5 + r() * 0.5), 8); if (r() > 0.45) { c.fillStyle = "#0c0c0c"; c.fillRect(60 + r() * 120, y - 10, 140 + r() * 160, 26); } } });
  const p = mesh(new THREE.PlaneGeometry(0.9, 1.2).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); FILE.add(p); FILE.position.set(-0.4, UGY + 1.07, 0.1); FILE.rotation.y = 0.15; ZONE.add(FILE); }
function stamp(text, col) { const t = canvasTex(512, 200, (c, w, h) => { c.strokeStyle = col; c.lineWidth = 14; c.strokeRect(12, 12, w - 24, h - 24); c.font = "110px 'Lilita One'"; c.fillStyle = col; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, w / 2, h / 2 + 6); });
  const m = mesh(new THREE.PlaneGeometry(0.75, 0.29).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); m.renderOrder = 4; ZONE.add(m); m.visible = false; return m; }
const STAMP1 = stamp("GEHEIM", "#c81e1e"), STAMP2 = stamp("2013: ES GIBT SIE", "#1e7a2e");
// Röhrenfernseher (1989)
const TV = new THREE.Group(); { const b = box(1.6, 1.3, 1.2, M("#5a4a3a", { roughness: 0.6 }), 0.12); TV.add(b); const tvTex = canvasTex(512, 400, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.7); g.addColorStop(0, "#5a7aa8"); g.addColorStop(1, "#0a1428"); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = "#c8d4e0"; c.beginPath(); c.ellipse(w / 2, h * 0.45, 150, 38, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(w / 2, h * 0.38, 60, 40, 0, Math.PI, 0); c.fill(); c.fillStyle = "#ffe14a"; c.font = "64px 'Lilita One'"; c.textAlign = "center"; c.fillText("UFO-ARBEIT?", w / 2, h * 0.8); c.font = "40px 'Lilita One'"; c.fillStyle = "#fff"; c.fillText("TV-Interview 1989", w / 2, h * 0.94);
      c.fillStyle = "rgba(255,255,255,.06)"; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 2); });
  const s = mesh(new THREE.PlaneGeometry(1.25, 0.98), new THREE.MeshBasicMaterial({ map: tvTex, toneMapped: false })); s.position.z = 0.605; TV.add(s); for (const k of [-1, 1]) { const a = cyl(0.015, 0.015, 0.9, M("#9a9ca0", { metalness: 0.8 }), 6); a.position.set(k * 0.3, 1.0, 0); a.rotation.z = k * 0.5; TV.add(a); }
  TV.position.set(-3.6, UGY + 1.62, -2.6); TV.rotation.y = 0.35; ZONE.add(TV); plain(2.2, 1.0, 1.4, M("#5a3a22"), -3.6, 0.5, -2.6, OFF); }
// ---------- Cockpit (an die Kamera gehängt) ----------
const COCK = new THREE.Group(); { const dm = M("#2a2c30", { roughness: 0.7 }), fm = M("#3a3c42", { roughness: 0.6 });
  const dash = box(3.2, 0.7, 0.7, dm, 0.08); dash.position.set(0, -0.95, -1.5); COCK.add(dash);
  for (let i = 0; i < 8; i++) { const g = cyl(0.11, 0.11, 0.04, M("#111"), 20); g.rotation.x = Math.PI / 2 - 0.4; g.position.set(-1.1 + (i % 4) * 0.32, -0.72 + Math.floor(i / 4) * 0.22 - 0.15, -1.14); COCK.add(g); const n = box(0.012, 0.08, 0.01, M("#f4f4f0")); n.position.copy(g.position).add(V(0, 0.02, 0.03)); n.rotation.z = i * 0.7; COCK.add(n); }
  for (const s of [-1, 1]) { const p = box(0.18, 2.2, 0.2, fm); p.position.set(s * 1.05, 0.15, -1.6); p.rotation.z = s * -0.25; COCK.add(p); }
  const top = box(3.4, 0.25, 1.6, fm); top.position.set(0, 1.15, -1.1); COCK.add(top); const yoke = box(0.5, 0.08, 0.08, M("#1a1a1a")); yoke.position.set(-0.55, -0.65, -0.95); COCK.add(yoke); COCK.userData.yoke = yoke;
  COCK.traverse((o) => { if (o.isMesh) o.frustumCulled = false; }); ZONE.add(COCK); COCK.visible = false; }
// ---------- Schilder ----------
const SIGNS = {};
function addSign(k, text, w, h, col = "#ffffff", font = 150, glowK = 0.5) { const s = signMesh(text, w, h, "rgba(0,0,0,0)", col, font, { transparent: true, stroke: "#100c14", glow: glowK }); s.visible = false; s.renderOrder = 5; s.material.depthTest = false; ZONE.add(s); SIGNS[k] = s; return s; }
addSign("ufo", "UFO?!", 3, 1, "#7ef0ff", 200);
addSign("ali", "Aliens?", 3.2, 1, "#39ff88", 170);
addSign("y55", "1955", 3, 1, "#ffe14a", 220);
addSign("janet", "„Janet“", 3, 1, "#ff6a6a", 200);
addSign("u2", "U-2 · 20 km hoch", 6, 1.1, "#ffe14a", 130);
addSign("k6", "6 km", 2.4, 0.8, "#ffffff", 180); addSign("k20", "20 km", 2.4, 0.8, "#ffe14a", 180);
addSign("half", "über 50 % der Ufo-Meldungen", 8, 1.1, "#7ef0ff", 80);
addSign("mio", "2.000.000 Zusagen", 6, 1.1, "#ffe14a", 120); addSign("real", "gekommen: ein paar Tausend", 7, 1.1, "#ffffff", 84);
addSign("lazar", "Beweise: keine", 5, 1.1, "#ff6a6a", 150);
const XS = (() => { const t = canvasTex(512, 512, (c) => { c.lineCap = "round"; for (const [col, lw] of [["#1a0808", 90], ["#ff3344", 62]]) { c.strokeStyle = col; c.lineWidth = lw; for (let k = 0; k < 2; k++) { c.beginPath(); c.moveTo(80, 80 + k * 352); c.lineTo(432, 432 - k * 352); c.stroke(); } } });
  const m = mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, fog: false })); m.renderOrder = 6; ZONE.add(m); m.visible = false; return m; })();
// Ufo-Meldungen (fliegende Zettel)
const PAPERS = []; { const t = canvasTex(256, 330, (c, w, h) => { c.fillStyle = "#f6f2e6"; c.fillRect(0, 0, w, h); c.fillStyle = "#b81e1e"; c.font = "44px 'Lilita One'"; c.fillText("UFO!", 20, 54); c.fillStyle = "#555"; for (let i = 0; i < 8; i++) c.fillRect(20, 80 + i * 28, 200 - (i % 3) * 30, 8); });
  const m = new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.9 }); for (let i = 0; i < 26; i++) { const p = mesh(new THREE.PlaneGeometry(0.42, 0.55), m); ZONE.add(p); PAPERS.push(p); } }
// ---------- Figuren ----------
const PL = tagShadow(makeBlock({ seed: 220, top: "#f4f2ee", pants: "#1c2236", shoe: "#111", skin: "#f0c8a4", hair: "#6a4a2a", officerCap: true, capCol: "#1c2236", suit: true, tie: "#1c2236", scale: 0.6 }, ZONE));
const COP = tagShadow(makeBlock({ seed: 221, top: "#f4f2ee", pants: "#1c2236", shoe: "#111", skin: "#e2b08c", hair: "#2a1a12", officerCap: true, capCol: "#1c2236", suit: true, tie: "#1c2236", mustache: true, scale: 0.6 }, ZONE));
const AGENT = tagShadow(makeBlock({ seed: 222, top: "#16161a", pants: "#16161a", shoe: "#0a0a0a", skin: "#e8bc98", hair: "#141010", suit: true, tie: "#0a0a0a", glasses: "#0a0a0a", scale: 0.64 }, ZONE));
const GUARD = [223, 224].map((s, i) => tagShadow(makeBlock({ seed: s, top: "#b8a072", pants: "#8a7a56", shoe: "#3a2a1a", skin: i ? "#8d5a3c" : "#e8b896", hair: "#2a1a12", glasses: "#0a0a0a", armyHelmet: undefined, scale: 0.62 }, ZONE)));
const ALIEN = tagShadow(makeBlock({ seed: 225, top: "#9aa8a4", pants: "#9aa8a4", shoe: "#9aa8a4", skin: "#a8c4b0", hair: "#a8c4b0", hairStyle: "bald", sleeve: false, scale: 0.5 }, ZONE));
const FANS = [0, 1, 2, 3, 4, 5].map((i) => tagShadow(makeBlock({ seed: 230 + i, top: ["#ff6fa8", "#2e86c1", "#39b54a", "#ffb020", "#8e44ad", "#e74c3c"][i], pants: ["#2c3446", "#e8d8b0", "#1c1c20"][i % 3], shoe: "#f4f2ee", skin: i % 2 ? "#a8e8a0" : ["#f6d2b0", "#c48a5e", "#8d5a3c"][i % 3], hair: ["#d8b060", "#1a1410", "#6a4a2a"][i % 3], hairStyle: ["bun", "short", "curls"][i % 3], scale: 0.58 }, ZONE)));
const MIC = box(0.08, 0.14, 0.08, M("#1a1a1a")); ZONE.add(MIC);
const FANSIGN = signMesh("STORM AREA 51", 1.6, 0.6, "#f4f2ea", "#1a1a1a", 120, { border: "#2e86c1" }); ZONE.add(FANSIGN);
