
// =====================================================================
// BUNK: Atombunker – Eingang in der Asche-Wüste, riesige Security, Luxus-Lounge innen
// Eingang (Tür) bei z = 0, außen z > 0, Lounge innen z < 0
// =====================================================================
const BUNK = new THREE.Scene(); BUNK.environment = ENV; BUNK.environmentIntensity = 0.35;
BUNK.fog = new THREE.FogExp2("#3a1810", 0.011);
{ const sk = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "varying vec3 p; void main(){ float y=clamp(p.y,0.,1.); vec3 c=mix(vec3(0.95,0.36,0.12), vec3(0.22,0.07,0.06), smoothstep(0.,0.35,y)); c=mix(c, vec3(0.04,0.02,0.03), smoothstep(0.3,0.9,y)); gl_FragColor=vec4(c,1.); }" }));
  BUNK.add(sk); }
const bHemi = new THREE.HemisphereLight("#ff9a6a", "#2a1410", 0.75); BUNK.add(bHemi);
const bSun = new THREE.DirectionalLight("#ff8a4a", 1.3); bSun.position.set(-40, 25, -60); BUNK.add(bSun);
const bFlood = new THREE.SpotLight("#fff1d8", 90, 26, 0.75, 0.5, 1.2); bFlood.position.set(0, 9.5, 5); bFlood.target.position.set(0, 0, 5); BUNK.add(bFlood, bFlood.target);
const bFill = new THREE.PointLight("#ffd6c0", 0, 14, 1.2); BUNK.add(bFill);
// Boden (Asche) + Trümmer
{ const ash = canvasTex(256, 256, (c) => { c.fillStyle = "#3a3532"; c.fillRect(0, 0, 256, 256); const r = mulberry32(8); for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},${r() * 0.12})`; c.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2 + r() * 3); } }, [40, 40]);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshStandardMaterial({ map: ash, roughness: 0.95 })); g.rotation.x = -Math.PI / 2; BUNK.add(g);
  const r = mulberry32(12); const dm = M("#5a524c", { roughness: 0.9 }); const BI = instancer(BUNK);
  for (let i = 0; i < 380; i++) { const x = (r() - 0.5) * 160, z = 4 + r() * 120; if (Math.abs(x) < 6 && z < 40) continue; const s = 0.3 + r() * 1.6; BI.add("deb", UBOX, dm, V(x, s * 0.3, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(r(), r() * 3, r())), V(s, s * 0.6, s * 0.8)); }
  // Ruinen am Horizont mit Glut in den Fenstern
  for (let i = 0; i < 60; i++) { const x = (r() - 0.5) * 700, z = -120 - r() * 260; const h = 15 + r() * 45, w = 12 + r() * 25; BI.add("ruin", UBOX, M("#1c1414", { roughness: 0.9, emissive: "#ff4a10", emissiveIntensity: 0.06 }), V(x, h / 2, z), null, V(w, h, w * 0.8)); }
  BI.flush(); }
// Atompilz am Horizont
{ const pm = (k) => M("#5a4038", { roughness: 0.9, emissive: "#ff5a1a", emissiveIntensity: k }); const P = new THREE.Group(); P.position.set(70, 0, -380); BUNK.add(P);
  for (let i = 0; i < 9; i++) { const s = sph(14 + i * 0.6, pm(0.9 - i * 0.08), 14); s.position.set(Math.sin(i) * 3, 10 + i * 18, 0); P.add(s); }
  const r = mulberry32(4); for (let i = 0; i < 26; i++) { const a = r() * 6.283, rr = 20 + r() * 30; const s = sph(18 + r() * 14, pm(0.25 + r() * 0.3), 14); s.position.set(Math.cos(a) * rr, 175 + (r() - 0.3) * 22, Math.sin(a) * rr * 0.6); P.add(s); }
  const pg = glow("#ff6a20", 260, 0.35); pg.position.set(70, 120, -380); BUNK.add(pg); }
// Asche-Flocken
const ASH_N = 260; const ashI = new THREE.InstancedMesh(UBOX, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.82, 0.78) }), ASH_N); ashI.frustumCulled = false; BUNK.add(ashI);
function updateAsh(t, cam) { const r = mulberry32(77); for (let i = 0; i < ASH_N; i++) { const x = cam.x + (r() - 0.5) * 16, z = cam.z + (r() - 0.5) * 16 - 3; const y = ((r() * 9 - t * (0.5 + r() * 0.5)) % 9 + 9) % 9; _p.set(x + Math.sin(t + i) * 0.3, y, z); _s.setScalar(0.03 + r() * 0.03); _m.compose(_p, _q, _s); ashI.setMatrixAt(i, _m); } ashI.instanceMatrix.needsUpdate = true; }
// ---------- Bunker-Bau ----------
const concTex = canvasTex(256, 256, (c) => { c.fillStyle = "#7a7672"; c.fillRect(0, 0, 256, 256); const r = mulberry32(3); for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(0,0,0,${r() * 0.12})`; c.fillRect(r() * 256, r() * 256, 1 + r() * 4, 1 + r() * 4); } c.fillStyle = "rgba(0,0,0,.18)"; for (let y = 0; y < 256; y += 64) c.fillRect(0, y, 256, 3); for (let i = 0; i < 6; i++) { c.fillStyle = "rgba(40,20,10,.15)"; c.fillRect(r() * 256, 0, 6 + r() * 10, 256); } }, [3, 2]);
const concM = new THREE.MeshStandardMaterial({ map: concTex, roughness: 0.9 });
function bb(w, h, d, m, x, y, z) { const b = box(w, h, d, m); b.position.set(x, y, z); BUNK.add(b); return b; }
const BW = 13, BH = 9, BD = 30, DW = 2.7, DH = 5.0;
bb(BW - DW - 1, BH, 1.2, concM, -(DW + 1 + BW) / 2 - 0.0, BH / 2, -0.6); bb(BW - DW - 1, BH, 1.2, concM, (DW + 1 + BW) / 2, BH / 2, -0.6); // Front links/rechts
bb((DW + 1) * 2, BH - DH - 1, 1.2, concM, 0, (BH + DH + 1) / 2, -0.6);                                             // Sturz
bb(1.2, BH, BD, concM, -BW, BH / 2, -BD / 2); bb(1.2, BH, BD, concM, BW, BH / 2, -BD / 2); bb(BW * 2, 1.2, BD, concM, 0, BH + 0.6, -BD / 2); bb(BW * 2, BH, 1.2, concM, 0, BH / 2, -BD);
// Erdwall an den Seiten
for (const s of []) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 10, BH + 2, 4, 1), M("#3a302a", { roughness: 1 })); m.rotation.y = Math.PI / 4; m.scale.set(1, 1, 3.2); m.position.set(s * (BW + 4), (BH + 2) / 2 - 1, -BD / 2); BUNK.add(m); }
// Portal mit Warnstreifen
const hazTex = canvasTex(64, 256, (c) => { c.fillStyle = "#f2c400"; c.fillRect(0, 0, 64, 256); c.fillStyle = "#111"; for (let y = -64; y < 320; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(64, y + 32); c.lineTo(64, y + 56); c.lineTo(0, y + 24); c.fill(); } }, [1, 2]);
const hazM = new THREE.MeshStandardMaterial({ map: hazTex, roughness: 0.6, emissive: "#3a2a00", emissiveIntensity: 0.4 });
for (const s of [-1, 1]) bb(0.7, DH + 0.7, 0.5, hazM, s * (DW + 0.35), (DH + 0.7) / 2, 0.15); bb(DW * 2 + 1.4, 0.7, 0.5, hazM, 0, DH + 0.35, 0.15);
// Panzertür (zwei Hälften)
const doorM = M("#6e737c", { metalness: 0.85, roughness: 0.35 });
const DOOR = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * DW / 2, 0, 0.05); BUNK.add(g); const p = box(DW, DH, 0.45, doorM, 0.04); p.position.y = DH / 2; g.add(p);
  for (let y = 0.6; y < DH; y += 0.9) for (const x of [-1.1, 1.1]) { const rv = sph(0.06, M("#9aa0a8", { metalness: 0.9, roughness: 0.3 }), 8); rv.position.set(x, y, 0.25); g.add(rv); }
  for (const y of [1.6, 3.4]) { const hb = box(0.12, 0.9, 0.12, M("#c8a040", { metalness: 0.9, roughness: 0.3 }), 0.03); hb.position.set(-s * 1.05, y, 0.32); g.add(hb); } const st = box(DW - 0.2, 0.18, 0.06, NEON("#ffd21a", 0.8)); st.position.set(0, 2.5, 0.25); g.add(st); return g; });
// Strahlenzeichen + Schriften
const radTex = canvasTex(256, 256, (c) => { c.fillStyle = "#f2c400"; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.fillStyle = "#111"; c.beginPath(); c.arc(128, 128, 22, 0, 7); c.fill();
  for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * 2.094; c.beginPath(); c.moveTo(128, 128); c.arc(128, 128, 104, a - 0.52, a + 0.52); c.closePath(); c.fill(); } c.fillStyle = "#f2c400"; c.beginPath(); c.arc(128, 128, 32, 0, 7); c.fill(); c.fillStyle = "#111"; c.beginPath(); c.arc(128, 128, 22, 0, 7); c.fill(); });
{ const rs = new THREE.Mesh(new THREE.CircleGeometry(1.4, 40), new THREE.MeshBasicMaterial({ map: radTex, toneMapped: false, color: new THREE.Color(1.5, 1.5, 1.5) })); rs.position.set(0, 7.0, 0.05); BUNK.add(rs); const rg = glow("#ffd21a", 7, 0.5); rg.position.set(0, 7.0, 0.3); BUNK.add(rg); }
function textPlane(scene, txt, col, w, h, font, x, y, z, k = 1.5, bg = "#05060c") { const tx = canvasTex(1024, Math.round(1024 * h / w), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.font = `700 ${font}px 'Lilita One'`; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = col; c.shadowBlur = 24; c.fillStyle = col; c.fillText(txt, W / 2, H / 2 + 6); c.shadowBlur = 0; c.strokeStyle = col; c.lineWidth = 8; c.strokeRect(10, 10, W - 20, H - 20); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false, color: new THREE.Color(k, k, k) })); m.position.set(x, y, z); scene.add(m); return m; }
textPlane(BUNK, "ATOMBUNKER", "#ffe14a", 7.5, 1.3, 138, 0, 8.6, 0.05, 1.6);
textPlane(BUNK, "NUR FÜR ABONNENTEN", "#ff3355", 3.6, 0.8, 92, 5.6, 3.2, 0.05, 1.7);
// Roter Teppich + Absperrkordel
{ const cp = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 16), M("#8a0f1a", { roughness: 0.8 })); cp.rotation.x = -Math.PI / 2; cp.position.set(0.4, 0.02, 8); BUNK.add(cp);
  const gold = M("#d4af37", { metalness: 1, roughness: 0.25 }), rope = M("#b01020", { roughness: 0.6 });
  for (const sx of [-1.6, 2.4]) for (let z = 4; z <= 14; z += 2.5) { const p = cyl(0.06, 0.09, 1.0, gold, 10); p.position.set(sx, 0.5, z); BUNK.add(p); const k = sph(0.1, gold, 10); k.position.set(sx, 1.05, z); BUNK.add(k);
    if (z < 14) { const r = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(sx, 0.95, z), V(sx, 0.7, z + 1.25), V(sx, 0.95, z + 2.5)]), 12, 0.035, 6), rope); BUNK.add(r); } } }
// ---------- Lounge (im Bunker) ----------
const LX = 12.2, LZ0 = -1.2, LZ1 = -29.2, LH = 8.2;
{ const mar = canvasTex(256, 256, (c) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 2 ? "#f2ece0" : "#1a1614"; c.fillRect(x * 64, y * 64, 64, 64); } c.strokeStyle = "rgba(212,175,55,.8)"; c.lineWidth = 2; for (let i = 0; i <= 256; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } }, [6, 7]);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(LX * 2, LZ0 - LZ1), new THREE.MeshStandardMaterial({ map: mar, roughness: 0.12, metalness: 0.15, envMapIntensity: 1.2 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.03, (LZ0 + LZ1) / 2); BUNK.add(fl);
  const wallM = M("#14281e", { roughness: 0.6 }), gold = NEON("#ffcf6a", 1.1), goldM = M("#d4af37", { metalness: 1, roughness: 0.22 });
  bb(0.2, LH, LZ0 - LZ1, wallM, -LX + 0.1, LH / 2, (LZ0 + LZ1) / 2); bb(0.2, LH, LZ0 - LZ1, wallM, LX - 0.1, LH / 2, (LZ0 + LZ1) / 2); bb(LX * 2, LH, 0.2, wallM, 0, LH / 2, LZ1 + 0.1);
  bb(LX * 2, 0.2, LZ0 - LZ1, M("#0e0c0a"), 0, LH, (LZ0 + LZ1) / 2);
  for (let z = LZ0 - 2; z > LZ1; z -= 3) for (const s of [-1, 1]) { bb(0.08, LH - 1, 0.12, gold, s * (LX - 0.25), LH / 2, z); const sc = glow("#ffcf8a", 1.6, 0.8); sc.position.set(s * (LX - 0.5), 3.2, z + 1.5); BUNK.add(sc); }
  for (let x = -LX + 1.5; x < LX; x += 3) bb(0.08, LH - 1, 0.12, gold, x, LH / 2, LZ1 + 0.3);
  textPlane(BUNK, "ABO LOUNGE", "#ffcf6a", 8, 1.6, 150, 0, 5.4, LZ1 + 0.35, 1.5, "#0a0806");
  // Kronleuchter
  for (const [x, z] of [[-5, -9], [5, -9], [0, -19]]) { const g = new THREE.Group(); g.position.set(x, 6.4, z); BUNK.add(g);
    for (const [r, y] of [[1.4, 0], [0.9, 0.5], [0.45, 0.9]]) { const tr = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 6, 32), goldM); tr.rotation.x = Math.PI / 2; tr.position.y = y; g.add(tr); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; const cr = sph(0.08, NEON("#fff4e0", 1.6), 8); cr.position.set(Math.cos(a) * r, y - 0.18, Math.sin(a) * r); g.add(cr); } }
    const ch = cyl(0.03, 0.03, 1.8, goldM, 6); ch.position.y = 1.8; g.add(ch); const gl = glow("#ffd9a0", 6, 0.55); g.add(gl);
    const L = new THREE.PointLight("#ffd9a0", 26, 11, 1.3); L.position.set(x, 5.6, z); BUNK.add(L); }
  // Bar mit Flaschen, Sofas, Champagner-Turm
  bb(10, 1.15, 1.2, M("#1a0e08", { roughness: 0.4 }), 0, 0.58, LZ1 + 2.4); bb(10.2, 0.08, 1.35, goldM, 0, 1.18, LZ1 + 2.4);
  const r = mulberry32(9); for (let i = 0; i < 30; i++) { const b = cyl(0.07, 0.07, 0.38, NEON(["#39ff88", "#ffcf6a", "#ff8a00", "#7fd0ff", "#ff3355"][i % 5], 0.7), 8); b.position.set(-4.6 + i * 0.32, 2.3 + (i % 2) * 0.9, LZ1 + 0.55); BUNK.add(b); }
  for (const y of [2.05, 2.95]) bb(10, 0.06, 0.4, goldM, 0, y, LZ1 + 0.5);
  for (const [x, z, ry] of [[-9.5, -10, Math.PI / 2], [9.5, -10, -Math.PI / 2], [-9.5, -18, Math.PI / 2], [9.5, -18, -Math.PI / 2]]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; BUNK.add(g); const vm = M("#7a0f20", { roughness: 0.85 });
    const se = box(4, 0.45, 1.2, vm, 0.1); se.position.y = 0.42; g.add(se); const bk = box(4, 1.0, 0.3, vm, 0.1); bk.position.set(0, 0.95, -0.55); g.add(bk); for (const s of [-1, 1]) { const ar = box(0.3, 0.75, 1.2, vm, 0.1); ar.position.set(s * 2.05, 0.6, 0); g.add(ar); } }
  const ct = new THREE.Group(); ct.position.set(-5.5, 0, -14); BUNK.add(ct); const tb = cyl(0.9, 0.9, 1.0, M("#f4f2ee", { roughness: 0.6 }), 24); tb.position.y = 0.5; ct.add(tb);
  const cg = new THREE.MeshStandardMaterial({ color: "#ffe9a8", emissive: "#ffcf6a", emissiveIntensity: 0.5, roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.85 });
  for (let l = 0; l < 4; l++) { const n = 4 - l; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const g = cyl(0.11, 0.05, 0.16, cg, 10); g.position.set((i - (n - 1) / 2) * 0.24, 1.08 + l * 0.18, (j - (n - 1) / 2) * 0.24); ct.add(g); } } }
// Goldenes Konfetti beim Eintreten
const CONF_N = 220; const confI = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), CONF_N); confI.frustumCulled = false; BUNK.add(confI);
{ const r = mulberry32(55); for (let i = 0; i < CONF_N; i++) confI.setColorAt(i, new THREE.Color(["#ffd86a", "#fff4d0", "#ff6fa8", "#7fd0ff"][i % 4]).multiplyScalar(1.4)); }
function updateConf(dt) { const r = mulberry32(56); const e = new THREE.Euler(); for (let i = 0; i < CONF_N; i++) { const x = (r() - 0.5) * 9, z = -3 - r() * 12, y0 = 7.5 + r() * 2; const tt = Math.max(0, dt - r() * 0.4); const y = dt <= 0 ? -10 : y0 - tt * (1.4 + r() * 0.8);
    _p.set(x + Math.sin(tt * 3 + i) * 0.3, y, z); e.set(tt * 5 + i, tt * 3, i); _q.setFromEuler(e); _s.set(0.07, 0.12, 1); _m.compose(_p, _q, _s); confI.setMatrixAt(i, _m); } _q.identity(); confI.instanceMatrix.needsUpdate = true; }
// ---------- Figuren ----------
const GUARDS = [1, -1].map((s, i) => makeBlock({ seed: 900 + i, scale: 0.98, skin: i ? "#f0c8a0" : "#6e4430", hair: "#141010", hairStyle: "bald", beard: true, top: "#0b0b0d", pants: "#0b0b0d", shoe: "#050505", suit: true, tie: "#111114", shades: true, earpiece: true, neon: "#ff3355", brow: "#141010" }, BUNK));
const BP = makeBlock(randomLook(950, { top: "#111114", pants: "#18181c", shoe: "#f4f2ee", print: null, stripeCap: "#cdbb94", hairStyle: "short", hair: "#1a1410", skin: "#c99772", chain: "#d8c070", bag: "#111", hat: undefined, headphones: undefined, glasses: undefined, backpack: undefined, scarf: undefined, coatLen: undefined, beard: false, mustache: false, stripes: undefined, neon: "#00e5ff", scale: 0.62 }), BUNK);
// Handy mit Abo-Bildschirm
const aboTex = canvasTex(256, 480, (c) => { c.fillStyle = "#101014"; c.fillRect(0, 0, 256, 480); c.fillStyle = "#2a2a34"; c.beginPath(); c.arc(128, 110, 52, 0, 7); c.fill(); c.fillStyle = "#ffe14a"; c.font = "700 64px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?!", 128, 114);
  c.fillStyle = "#fff"; c.font = "700 30px 'Lilita One'"; c.fillText("@was.waere.wenn", 128, 196); c.fillStyle = "#3a3a44"; c.fillRect(28, 236, 200, 64); c.fillStyle = "#fff"; c.font = "700 34px 'Lilita One'"; c.fillText("ABONNIERT", 128, 270);
  c.strokeStyle = "#39ff88"; c.lineWidth = 22; c.lineCap = "round"; c.beginPath(); c.moveTo(78, 372); c.lineTo(114, 410); c.lineTo(184, 330); c.stroke(); });
const BPHONE = new THREE.Group(); { const ph = box(0.34, 0.62, 0.05, M("#111"), 0.03); BPHONE.add(ph); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.56), new THREE.MeshBasicMaterial({ map: aboTex, toneMapped: false, color: new THREE.Color(1.3, 1.3, 1.3) })); sc.position.z = 0.03; BPHONE.add(sc); BPHONE.position.set(0, -1.18, 0.05); BPHONE.rotation.set(Math.PI / 2, 0, 0); BP.arms[1].add(BPHONE); }
// Reiche, schicke Gäste mit Champagner
const RICH = [
  [-3.2, -6.5, 0.4, { hairStyle: "short", hair: "#2a1a10", top: "#111114", pants: "#111114", suit: true, bowtie: "#111114", tie: "#111114", skin: "#e8b896", chain: "#d8c070" }],
  [-2.0, -6.9, -0.4, { hairStyle: "long", hair: "#e8cf8a", top: "#c0122b", pants: "#c0122b", coatLen: 0.95, pearls: true, skin: "#f6d2b0", cheeks: true }],
  [3.0, -6.2, -0.3, { hairStyle: "long", hair: "#1a1410", top: "#d4af37", pants: "#d4af37", coatLen: 0.95, skin: "#8d5a3c", pearls: true }],
  [4.2, -7.0, -0.6, { hairStyle: "short", hair: "#6a3e1e", top: "#f4f2ee", pants: "#111114", suit: true, bowtie: "#111114", tie: "#f4f2ee", skin: "#d9a07a" }],
  [-6.5, -12.0, 0.6, { hairStyle: "bun", hair: "#3a2214", top: "#0f6b4a", pants: "#0f6b4a", coatLen: 0.95, skin: "#c99772", pearls: true }],
  [-4.8, -11.6, -0.8, { hairStyle: "short", hair: "#9a9a9a", top: "#3a0f1e", pants: "#111114", suit: true, tie: "#d4af37", skin: "#f2c9a0", beard: true, glasses: "#d8c070" }],
  [6.2, -13.0, -0.5, { hairStyle: "curls", hair: "#1a1410", top: "#111114", pants: "#111114", suit: true, bowtie: "#c0122b", tie: "#111114", skin: "#6e4430" }],
  [7.4, -12.2, -1.2, { hairStyle: "long", hair: "#a8642e", top: "#111114", pants: "#111114", coatLen: 0.95, skin: "#efc2a0", pearls: true }],
  [-1.5, -17.5, 0.2, { hairStyle: "pigtails", hair: "#e8e0d0", top: "#e84393", pants: "#e84393", coatLen: 0.9, skin: "#f6d2b0" }],
  [1.6, -17.0, -0.2, { hairStyle: "short", hair: "#1a1410", top: "#1e272e", pants: "#1e272e", suit: true, tie: "#c0122b", skin: "#b07a55", chain: "#d8c070" }],
  [-8.0, -20.5, 0.9, { hairStyle: "afro", hair: "#1a1410", top: "#d4af37", pants: "#111114", suit: true, bowtie: "#111114", tie: "#d4af37", skin: "#4f3022" }],
  [8.2, -21.0, -0.9, { hairStyle: "long", hair: "#1a1410", top: "#7a1f6a", pants: "#7a1f6a", coatLen: 0.95, skin: "#e8b896", pearls: true }],
].map(([x, z, ry, o], i) => { const c = makeBlock({ ...o, seed: 960 + i, scale: 0.62 + (i % 3) * 0.02, shoe: "#111114", neon: "#ffcf6a", sole: "#d4af37" }, BUNK);
  const fl = new THREE.Group(); const fm = new THREE.MeshStandardMaterial({ color: "#ffe9a8", emissive: "#ffcf6a", emissiveIntensity: 0.6, transparent: true, opacity: 0.9, roughness: 0.1 }); const bowl = cyl(0.09, 0.05, 0.3, fm, 10); bowl.position.y = 0.32; fl.add(bowl); const stem = cyl(0.02, 0.02, 0.24, fm, 6); stem.position.y = 0.05; fl.add(stem);
  fl.position.set(0, -1.12, 0.12); fl.rotation.x = Math.PI / 2; c.arms[0].add(fl); return { x, z, ry, c, i }; });
function updateBunker(t) {
  // Security: Arme verschränkt, prüft das Handy, nickt, tritt zur Seite
  const aside = smooth(T.okay + 0.15, T.okay + 0.75, t);
  GUARDS.forEach((g, i) => { resetPose(g); const s = i ? -1 : 1; g.root.position.set(s * lerp(1.45, 3.3, aside), 0, 1.7); g.root.rotation.y = lerp(0, -s * 0.6, aside);
    g.arms[0].rotation.set(-1.35, 0, 0.78); g.arms[1].rotation.set(-1.12, 0, -0.78); g.expr = "squint"; g.neck.rotation.y = Math.sin(t * 0.7 + i * 2) * 0.12;
    if (i === 0) { const lean = smooth(T.sec + 0.6, T.sec + 1.1, t) * (1 - smooth(T.okay - 0.1, T.okay + 0.2, t)); g.root.rotation.x = lean * 0.18; g.neck.rotation.x = lean * 0.45; g.neck.rotation.y = lerp(g.neck.rotation.y, -0.25, lean);
      const w = TALK.find((k) => k.who === "S" && t >= k.s && t <= k.e); if (w) g.talk = 0.12 + Math.abs(Math.sin(t * 13)) * 0.4; if (t > T.okay - 0.05) { g.expr = "smile"; g.neck.rotation.x = Math.sin((t - T.okay) * 9) * 0.18 * (1 - smooth(T.okay + 0.4, T.okay + 0.8, t)); }
      if (t > T.okay + 0.2) { g.arms[1].rotation.set(-0.9, 0, -0.2); g.arms[1].rotation.y = -0.5; } }
    faceUpdate(g, t); });
  DOOR.forEach((d, i) => { const s = i ? 1 : -1; d.position.x = s * (DW / 2 + smooth(T.okay + 0.3, T.okay + 1.0, t) * (DW + 0.2)); });
  // Protagonist: läuft auf dem Teppich an, zeigt das Handy, geht rein
  const c = BP; resetPose(c); let x = 0.9, z, walk = 0, ry = Math.PI;
  if (t < T.aber + 0.3) { const u = clamp((t - T.bunker) / (T.aber + 0.3 - T.bunker)); z = lerp(24, 7.5, u); walk = 1; }
  else if (t < T.sec - 0.3) z = 7.5;
  else if (t < T.okay + 0.6) { const u = smooth(T.sec - 0.3, T.sec + 0.35, t); z = lerp(7.5, 3.7, u); walk = u < 1 ? 1 : 0; }
  else { const u = clamp((t - T.okay - 0.6) / 2.6); z = lerp(3.7, -9.5, u); x = lerp(0.9, 0.2, u); walk = 1; }
  c.root.position.set(x, 0, z); c.root.rotation.y = ry; if (walk) walkPose(c, t * 9, 1);
  BPHONE.visible = t > T.sec - 0.3 && t < T.okay + 0.7; if (BPHONE.visible) { const u = smooth(T.sec - 0.1, T.sec + 0.35, t); c.arms[1].rotation.set(lerp(-0.3, -1.75, u), 0, -0.25); c.neck.rotation.x = 0.1; }
  c.expr = t > T.okay ? "smile" : t > T.sec ? "neutral" : "neutral"; if (t > T.rein) { c.expr = "laugh"; }
  faceUpdate(c, t);
  // Gäste: feiern, drehen sich zum Neuen um, heben die Gläser
  const cheer = smooth(T.rein + 0.1, T.rein + 0.7, t);
  RICH.forEach(({ x, z, ry, c, i }) => { resetPose(c); c.root.position.set(x, Math.abs(Math.sin(t * 5 + i)) * 0.03 * cheer, z); const toP = Math.atan2(BP.root.position.x - x, BP.root.position.z - z); c.root.rotation.y = lerp(ry, toP, cheer * 0.85);
    c.arms[0].rotation.set(lerp(-1.3 - Math.max(0, Math.sin(t * 0.9 + i)) * 0.4, -2.6, cheer), 0, 0.25); c.arms[1].rotation.set(-0.3 - Math.abs(Math.sin(t * 1.7 + i)) * 0.4 * (1 - cheer), 0, -0.2);
    c.expr = cheer > 0.3 ? (i % 2 ? "laugh" : "smile") : (Math.sin(t * 0.8 + i) > 0.2 ? "laugh" : "smile"); if (cheer < 0.3 && i % 3 === 0) c.talk = 0.12 + Math.abs(Math.sin(t * 11 + i)) * 0.3; c.neck.rotation.y = Math.sin(t * 0.9 + i) * 0.2 * (1 - cheer);
    faceUpdate(c, t); });
}
