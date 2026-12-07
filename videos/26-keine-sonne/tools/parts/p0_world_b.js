// ==================== Video 26: Nacht ohne Ende – Sterne, Schnee, Eis, Feuertonne, Generator, U-Bahn ====================
SC.environment = null; // keine Tageslicht-Umgebung (Nacht)
// Riesige dunkle Bodenfläche bis zum Horizont (verdeckt Sterne unter dem Horizont)
{ const m = new THREE.MeshBasicMaterial({ color: "#0c1020" }); m.userData.nosnow = 1; const p = PLANE(30000, 30000, m, SC, 0, -0.6, 0, 0, -Math.PI / 2); p.receiveShadow = false; }
// ---------- Sterne (drehen sich um den Himmelspol, Berlin 52,5° N, Norden = -z) ----------
const STARF = new THREE.Group(); SC.add(STARF); const POLE = V3(0, Math.sin(0.916), -Math.cos(0.916)).normalize();
{ const n = 2400, pos = new Float32Array(n * 3), col = new Float32Array(n * 3); for (let k = 0; k < n; k++) { const u = rnd(k, 401) * 2 - 1, a = rnd(k, 402) * 6.283, r = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * r * 6000, u * 6000, Math.sin(a) * r * 6000], k * 3); const b = 0.3 + 0.7 * Math.pow(rnd(k, 403), 2.2), w = rnd(k, 404); col.set([b * (w < 0.15 ? 0.75 : 1), b * (w < 0.15 ? 0.88 : 1), b * (w > 0.85 ? 0.7 : 1)], k * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const st = ctex(32, 32, (c) => { const gr = c.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.75)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, 32, 32); });
  STARF.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 6, sizeAttenuation: false, vertexColors: true, map: st, transparent: true, depthWrite: false, fog: false, toneMapped: false })));
  // Milchstraße: schwaches Band aus vielen kleinen Sternen
  const m = 3000, p2 = new Float32Array(m * 3); for (let k = 0; k < m; k++) { const a = rnd(k, 411) * 6.283, d = (rnd(k, 412) + rnd(k, 413) - 1) * 0.16; const v = V3(Math.cos(a), d, Math.sin(a)).normalize().applyAxisAngle(V3(1, 0, 0), 1.1).applyAxisAngle(V3(0, 1, 0), 0.6).multiplyScalar(6000); p2.set([v.x, v.y, v.z], k * 3); }
  const g2 = new THREE.BufferGeometry(); g2.setAttribute("position", new THREE.BufferAttribute(p2, 3)); STARF.add(new THREE.Points(g2, new THREE.PointsMaterial({ size: 3, sizeAttenuation: false, color: "#9fb0e0", map: st, transparent: true, opacity: 0.55, depthWrite: false, fog: false, toneMapped: false }))); }
// ---------- Fernsehturm: rote Flugwarnlichter ----------
const FTBLINK = []; for (const [y, r] of [[351, 0.9], [300, 2.2], [262, 2.4], [228, 5.0]]) for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4, s = new THREE.Mesh(PG.sph, new THREE.MeshBasicMaterial({ color: "#ff2a1a", toneMapped: false })); s.scale.setScalar(1.1); s.position.set(Math.sin(a) * r, y, Math.cos(a) * r); FTURM.add(s); FTBLINK.push(s); }
// ---------- Schnee: alle nach oben zeigenden Flächen werden weiß (Shader-Patch), Raureif auf allem ----------
const SNOWU = { uSnow: { value: 0 }, uFrost: { value: 0 } };
function snowPatch(m) { if (!m || !m.isMeshStandardMaterial || m.userData.nosnow || m.userData.snowP) return; m.userData.snowP = 1; const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); Object.assign(sh.uniforms, SNOWU);
    sh.vertexShader = "varying vec3 vSW;\n" + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n vSW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = "varying vec3 vSW; uniform float uSnow, uFrost;\n" + sh.fragmentShader.replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n vec3 wN = inverseTransformDirection(normal, viewMatrix); float sn = uSnow * smoothstep(0.3, 0.72, wN.y) * (0.86 + 0.14 * sin(vSW.x * 2.1 + sin(vSW.z * 1.7) * 2.0)); float fr = uFrost * (0.18 + 0.22 * clamp(wN.y + 0.3, 0.0, 1.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.94, 1.0), clamp(max(sn * 1.12, fr), 0.0, 1.0));"); };
  m.customProgramCacheKey = () => "snow" + (prev ? "p" : ""); m.needsUpdate = true; }
// Schneedecke (wächst in die Höhe) – zweigeteilt um die Spree
const SNOWT = ctex(256, 256, (c, w, h) => { c.fillStyle = "#e8eef6"; c.fillRect(0, 0, w, h); for (let i = 0; i < 1800; i++) { c.fillStyle = rnd(i, 421) < 0.5 ? "#d4deea" : "#ffffff"; const r = 2 + rnd(i, 422) * 9; c.beginPath(); c.arc(rnd(i, 423) * w, rnd(i, 424) * h, r, 0, 7); c.fill(); } });
SNOWT.wrapS = SNOWT.wrapT = THREE.RepeatWrapping;
const SNOWDM = new THREE.MeshStandardMaterial({ map: SNOWT, roughness: 0.9, color: "#ffffff" }); SNOWDM.userData.nosnow = 1;
const SNOWD = new THREE.Group(); CITY.add(SNOWD);
for (const [x0, x1] of [[-500, 47.6], [72.4, 500]]) { const w = x1 - x0, m = SNOWDM.clone(); m.map = SNOWT.clone(); m.map.needsUpdate = true; m.map.repeat.set(w / 6, 1000 / 6); m.userData.nosnow = 1; PLANE(w, 1000, m, SNOWD, (x0 + x1) / 2, 0, 0, 0, -Math.PI / 2); }
// Spree-Eis
WATERM.userData.nosnow = 1;
// Schneefall (Partikel um die Kamera)
const FLAKE = ctex(32, 32, (c) => { const g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.5, "rgba(240,246,255,0.7)"); g.addColorStop(1, "rgba(240,246,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 32, 32); });
const NFL = 3200, FLP = new Float32Array(NFL * 3), FLG = new THREE.BufferGeometry(); FLG.setAttribute("position", new THREE.BufferAttribute(FLP, 3));
const FLM = new THREE.PointsMaterial({ size: 0.075, map: FLAKE, transparent: true, depthWrite: false, color: "#ffffff", opacity: 0.9, fog: false }); const FLAKES = new THREE.Points(FLG, FLM); FLAKES.frustumCulled = false; FLAKES.renderOrder = 5; SC.add(FLAKES);
// Eiskristalle (Glitzer) für den gefrierenden Atem
const GLITT = ctex(32, 32, (c) => { c.translate(16, 16); for (let k = 0; k < 4; k++) { c.rotate(Math.PI / 4); const g = c.createLinearGradient(-16, 0, 16, 0); g.addColorStop(0, "rgba(200,235,255,0)"); g.addColorStop(0.5, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(200,235,255,0)"); c.fillStyle = g; c.fillRect(-16, -1.2, 32, 2.4); } });
const GLITS = []; for (let k = 0; k < 60; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLITT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.visible = false; s.renderOrder = 6; SC.add(s); GLITS.push(s); }
// ---------- Lager auf dem Platz: Feuertonne, Generator, Baustrahler, Kabel ----------
const FB = [3.0, 3.2], GENP = [4.7, 2.0], WLP = [1.6, 1.6];
const FBAR = new THREE.Group(); FBAR.position.set(FB[0], 0, FB[1]); CITY.add(FBAR);
{ const rust = MATS("#7a4a2e", { roughness: 0.9 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.95, 18, 1, true), new THREE.MeshStandardMaterial({ color: "#6a3e26", roughness: 0.95, side: THREE.DoubleSide })); b.position.y = 0.475; b.castShadow = true; FBAR.add(b);
  for (const y of [0.2, 0.7]) PM(PG.tor, rust, 0.37, 0.37, 0.12, 0, y, 0, FBAR, Math.PI / 2); for (let k = 0; k < 6; k++) { const a = k * 1.05; BOX(0.08, 0.06, 0.04, EMI("#ff7a2a", 1.6), Math.sin(a) * 0.35, 0.35, Math.cos(a) * 0.35, FBAR).rotation.y = a; } }
const FLAMES = []; for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 8), new THREE.MeshBasicMaterial({ color: k < 3 ? "#ffd27a" : "#ff7a1a", transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); m.renderOrder = 4; FBAR.add(m); FLAMES.push(m); }
const FIREL = new THREE.PointLight("#ff8a3a", 0, 9, 1.6); FIREL.position.set(FB[0], 1.6, FB[1]); CITY.add(FIREL);
const GEN = new THREE.Group(); CITY.add(GEN);
{ BOX(0.78, 0.46, 0.48, MATS("#e8b02a", { roughness: 0.5 }), 0, 0.38, 0, GEN); BOX(0.6, 0.2, 0.3, MATS("#2a2a30"), 0.05, 0.7, 0, GEN); for (const sx of [-0.42, 0.42]) { BOX(0.04, 0.6, 0.04, MATS("#1a1a1e"), sx, 0.4, 0.26, GEN); BOX(0.04, 0.6, 0.04, MATS("#1a1a1e"), sx, 0.4, -0.26, GEN); BOX(0.04, 0.04, 0.56, MATS("#1a1a1e"), sx, 0.72, 0, GEN); }
  for (const sx of [-0.3, 0.3]) PM(PG.cyl, MATS("#141418"), 0.12, 0.08, 0.12, sx, 0.12, 0.27, GEN, Math.PI / 2); BOX(0.12, 0.12, 0.02, EMI("#4aff6a", 2), -0.22, 0.48, 0.245, GEN); }
const WLAMP = new THREE.Group(); WLAMP.position.set(WLP[0], 0, WLP[1]); CITY.add(WLAMP);
{ for (let k = 0; k < 3; k++) { const a = k * 2.09; const l = BOX(0.035, 1.7, 0.035, MATS("#2a2a30"), Math.sin(a) * 0.28, 0.8, Math.cos(a) * 0.28, WLAMP); l.rotation.set(Math.cos(a) * 0.18, 0, -Math.sin(a) * 0.18); }
  const hd = new THREE.Group(); hd.position.y = 1.72; WLAMP.add(hd); BOX(0.42, 0.32, 0.16, MATS("#e8b02a"), 0, 0, 0, hd); WLAMP.userData.face = BOX(0.36, 0.26, 0.02, new THREE.MeshBasicMaterial({ color: "#fff6dc", toneMapped: false }), 0, 0, 0.085, hd); WLAMP.userData.hd = hd; }
const WLIGHT = new THREE.PointLight("#ffe8c0", 0, 16, 1.4); CITY.add(WLIGHT);
const CABLEM = MATS("#151518", { roughness: 0.6 }); let CABLE = null;
function cableSet(a, b, sag = 0.4, tight = 0) { if (CABLE) { CABLE.geometry.dispose(); CITY.remove(CABLE); } const P = []; for (let k = 0; k <= 8; k++) { const u = k / 8, s = Math.sin(Math.PI * u); P.push(V3(lerp(a[0], b[0], u), Math.max(0.03, lerp(a[1], b[1], u) - sag * (1 - tight) * s), lerp(a[2], b[2], u) + 0.25 * (1 - tight) * Math.sin(Math.PI * 2 * u))); }
  CABLE = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 32, 0.022, 6, false), CABLEM); CABLE.castShadow = true; CITY.add(CABLE); }
// ---------- Schneeberg (Günther landet darin) + Eisblock ----------
const SB = [12.8, 6.4];
const SBERG = new THREE.Group(); SBERG.position.set(SB[0], 0, SB[1]); CITY.add(SBERG);
{ const m = new THREE.MeshStandardMaterial({ map: SNOWT, roughness: 0.92 }); m.userData.nosnow = 1; const g = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  for (const [x, z, sx, sy, sz] of [[0, 0, 2.9, 2.3, 2.7], [1.6, 0.9, 1.6, 1.4, 1.5], [-1.4, -1.0, 1.7, 1.2, 1.6], [-0.6, 1.5, 1.3, 1.1, 1.2], [1.2, -1.4, 1.2, 0.9, 1.3]]) { const o = new THREE.Mesh(g, m); o.scale.set(sx, sy, sz); o.position.set(x, -0.05, z); o.castShadow = o.receiveShadow = true; SBERG.add(o); }
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 6), MATS("#6a4a32")); sh.position.set(1.5, 1.6, -1.2); sh.rotation.set(0.3, 0, 0.5); SBERG.add(sh); BOX(0.32, 0.4, 0.05, MATS("#c0392b"), 1.85, 2.2, -1.05, SBERG).rotation.set(0.3, 0, -0.5); }
const ICEM = new THREE.MeshStandardMaterial({ color: "#8fd0ff", emissive: "#2a6a9a", emissiveIntensity: 0.35, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.55, depthWrite: false }); ICEM.userData.nosnow = 1;
const ICEB = new THREE.Group(); CITY.add(ICEB); ICEB.visible = false;
{ const b = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), ICEM); b.renderOrder = 7; ICEB.add(b); const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.95, 0.95, 0.95)), new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.8 })); ICEB.add(e);
  for (let k = 0; k < 9; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.035 + rnd(k, 431) * 0.03, 0.18 + rnd(k, 432) * 0.25, 6), ICEM); c.rotation.x = Math.PI; c.position.set(-0.4 + k * 0.1, -0.55 - rnd(k, 433) * 0.08, 0.46); ICEB.add(c); } }
// ---------- Eiszapfen an den Laternen und Fassaden-Simsen nahe dem Platz ----------
const ICICLES = new THREE.Group(); CITY.add(ICICLES);
{ const g = new THREE.ConeGeometry(1, 1, 6); g.rotateX(Math.PI); for (const L of LAMPS) for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(g, ICEM); const h = 0.25 + rnd(k + L.id, 441) * 0.4; c.scale.set(0.04, h, 0.04); c.position.set(L.position.x - 0.35 + k * 0.17, 5.9 - h / 2, L.position.z + 0.4); ICICLES.add(c); }
  for (let k = 0; k < 60; k++) { const z = -60 + k * 1.9, c = new THREE.Mesh(g, ICEM), h = 0.4 + rnd(k, 442) * 1.0; c.scale.set(0.09, h, 0.09); c.position.set(-49.6, 4.1 - h / 2, z); ICICLES.add(c); } }
// ---------- Späti: Regal mit Waren + „AUSVERKAUFT“ ----------
const SPATI = new THREE.Group(); SPATI.position.set(16, 0, 22); SPATI.rotation.y = -Math.PI / 2; CITY.add(SPATI);
BOX(3.8, 0.1, 0.7, MATS("#8a5a3a"), 0, 1.05, 1.62, SPATI);
const WARES = []; for (let k = 0; k < 26; k++) { const kind = k % 4, x = -1.7 + (k % 13) * 0.28, z = 1.45 + Math.floor(k / 13) * 0.28; let o;
  if (kind === 0) { o = new THREE.Group(); PM(PG.cyl, MATS("#f4f0e4"), 0.045, 0.24, 0.045, 0, 0.12, 0, o); PM(PG.sph, new THREE.MeshBasicMaterial({ color: "#ffb03a", toneMapped: false }), 0.025, 0.045, 0.025, 0, 0.27, 0, o); }
  else if (kind === 1) { o = new THREE.Group(); BOX(0.16, 0.22, 0.06, MATS("#2a2a30"), 0, 0.11, 0, o); BOX(0.16, 0.08, 0.062, MATS("#e8b02a"), 0, 0.18, 0, o); }
  else if (kind === 2) { o = new THREE.Group(); PM(PG.cyl, MATS(["#c0392b", "#2e7fc2", "#2aa36b"][k % 3], { metalness: 0.5 }), 0.07, 0.16, 0.07, 0, 0.08, 0, o); }
  else { o = new THREE.Group(); BOX(0.2, 0.14, 0.14, MATS(["#d8b07a", "#e86a9a", "#8a5ab0"][k % 3]), 0, 0.07, 0, o); }
  o.position.set(x, 1.1, z); SPATI.add(o); WARES.push({ o, k, x, z }); }
const SOLDT = ctex(512, 128, (c, w, h) => { c.fillStyle = "#e3262b"; c.fillRect(0, 0, w, h); c.strokeStyle = "#fff"; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = "#fff"; c.font = "900 76px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("AUSVERKAUFT", w / 2, h / 2 + 4); });
const SOLD = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshBasicMaterial({ map: SOLDT, toneMapped: false, side: THREE.DoubleSide })); SOLD.position.set(0, 2.15, 1.45); SPATI.add(SOLD); SOLD.visible = false;
// ---------- U-Bahn-Eingang (Pavillon mit warmem Licht) ----------
const UBP = [-3, 23];
const UBG = new THREE.Group(); UBG.position.set(UBP[0], 0, UBP[1]); UBG.rotation.y = Math.PI / 2; CITY.add(UBG); // Eingang zeigt nach +x
{ const fr = MATS("#2a3446", { roughness: 0.4, metalness: 0.4 }), gl = MATS("#9fc4e0", { roughness: 0.05, metalness: 0.5, transparent: true, opacity: 0.55 });
  BOX(5.2, 0.25, 4.0, MAT("#8a8a92"), 0, 0.12, 0, UBG); for (const [x, z] of [[-2.5, -1.9], [2.5, -1.9], [-2.5, 1.9], [2.5, 1.9]]) BOX(0.16, 3.0, 0.16, fr, x, 1.6, z, UBG);
  BOX(5.6, 0.3, 4.4, fr, 0, 3.15, 0, UBG); BOX(5.0, 2.8, 0.05, gl, 0, 1.6, -1.9, UBG); for (const sx of [-2.5, 2.5]) BOX(0.05, 2.8, 3.7, gl, sx, 1.6, 0, UBG);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.7), new THREE.MeshBasicMaterial({ map: ctex(256, 160, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#ffcf8a"); g.addColorStop(1, "#7a3a10"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#5a2a0a"; for (let k = 0; k < 9; k++) c.fillRect(0, 70 + k * 10, w, 4); }), toneMapped: false })); glow.position.set(0, 1.6, -1.6); UBG.add(glow);
  BOX(4.8, 0.06, 3.4, new THREE.MeshBasicMaterial({ color: "#3a1a08" }), 0, 0.26, 0.2, UBG);
  const ut = ctex(256, 256, (c, w, h) => { c.fillStyle = "#115eb5"; c.fillRect(0, 0, w, h); c.strokeStyle = "#fff"; c.lineWidth = 12; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = "#fff"; c.font = "900 200px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("U", w / 2, h / 2 + 10); });
  const pole = new THREE.Group(); pole.position.set(2.9, 0, 2.6); UBG.add(pole); BOX(0.14, 3.6, 0.14, MATS("#2a2a30"), 0, 1.8, 0, pole); for (const r of [0, Math.PI]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({ map: ut, toneMapped: false })); s.position.set(0, 3.9, r ? -0.04 : 0.04); s.rotation.y = r; pole.add(s); }
  const nt = ctex(512, 96, (c, w, h) => { c.fillStyle = "#115eb5"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 54px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("U ALEXANDERPLATZ", w / 2, h / 2 + 3); });
  const nb = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.86), new THREE.MeshBasicMaterial({ map: nt, toneMapped: false })); nb.position.set(0, 3.15, 2.22); UBG.add(nb); }
const UBL = new THREE.PointLight("#ffb060", 0, 12, 1.5); CITY.add(UBL);
// ---------- U-Bahnhof unter der Erde (y = -100): warm, voller Menschen ----------
const PLAT = new THREE.Group(); PLAT.position.set(0, -100, 0); SC.add(PLAT);
const PM_ = (c, o = {}) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o }); m.userData.nosnow = 1; return m; };
{ const tile = ctex(256, 256, (c, w, h) => { c.fillStyle = "#c8b89a"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 64) { c.fillStyle = rnd(x + y * 7, 451) < 0.15 ? "#a8946e" : "#d8c8aa"; c.fillRect(x + 2, y + 2, 60, 28); } }); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(20, 2);
  const flo = ctex(256, 256, (c, w, h) => { c.fillStyle = "#6a6a72"; c.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { c.fillStyle = rnd(i, 452) < 0.5 ? "#5a5a62" : "#7a7a82"; c.fillRect(rnd(i, 453) * w, rnd(i, 454) * h, 4, 4); } c.fillStyle = "#4a4a52"; for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 2, h); }); flo.wrapS = flo.wrapT = THREE.RepeatWrapping; flo.repeat.set(4, 20);
  const fm = PM_("#ffffff", { map: flo }), wm = PM_("#ffffff", { map: tile, roughness: 0.4 });
  const p = new THREE.Mesh(new THREE.BoxGeometry(10, 1.1, 90), fm); p.position.set(1, -0.55, 0); p.receiveShadow = true; PLAT.add(p);
  const wl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7, 90), wm); wl.position.set(6.2, 3.5, 0); PLAT.add(wl); const wr = wl.clone(); wr.position.x = -10.5; PLAT.add(wr);
  BOX(17, 0.4, 90, PM_("#3a3a42"), -2, 7, 0, PLAT); BOX(6, 0.2, 90, PM_("#3a3228"), -7.4, -1.2, 0, PLAT); for (const x of [-8.3, -6.5]) BOX(0.12, 0.15, 90, PM_("#8a8a92", { metalness: 0.7, roughness: 0.3 }), x, -1.05, 0, PLAT);
  BOX(0.3, 0.02, 90, PM_("#ffd21a"), -3.6, 0.01, 0, PLAT); for (let z = -40; z <= 40; z += 8) { BOX(0.5, 7, 0.5, PM_("#2e5fa8"), 1.5, 3.5, z, PLAT); BOX(0.25, 0.08, 6, new THREE.MeshBasicMaterial({ color: "#fff2d0", toneMapped: false }), 1.0, 6.78, z + 4, PLAT); }
  const st = ctex(512, 96, (c, w, h) => { c.fillStyle = "#115eb5"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 60px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("Alexanderplatz", w / 2, h / 2 + 3); });
  for (const z of [-18, 6, 26]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.82), new THREE.MeshBasicMaterial({ map: st })); s.position.set(5.98, 3.2, z); s.rotation.y = -Math.PI / 2; PLAT.add(s); }
  // Zug (gelb) mit erleuchteten Fenstern
  const tr = new THREE.Group(); tr.position.set(-7.4, -1.1, 0); PLAT.add(tr); const tb = PM_("#f2c230", { roughness: 0.45 }); const body = new THREE.Mesh(new THREE.BoxGeometry(2.7, 3.1, 70), tb); body.position.y = 1.75; tr.add(body);
  const wt = ctex(512, 64, (c, w, h) => { c.fillStyle = "#2a2a30"; c.fillRect(0, 0, w, h); for (let x = 8; x < w; x += 64) { c.fillStyle = "#ffe2a8"; c.fillRect(x, 10, 48, 44); } }); wt.wrapS = THREE.RepeatWrapping; wt.repeat.set(8, 1);
  const wn = new THREE.Mesh(new THREE.PlaneGeometry(68, 1.0), new THREE.MeshBasicMaterial({ map: wt, toneMapped: false })); wn.position.set(1.37, 2.3, 0); wn.rotation.y = Math.PI / 2; tr.add(wn); BOX(2.72, 0.12, 70.02, PM_("#1a1a1e"), 0, 1.3, 0, tr); }
const PLATL = [[1, 4, -14], [1, 4, -2], [1, 4, 10]].map(([x, y, z]) => { const l = new THREE.PointLight("#ffd8a0", 40, 24, 1.3); l.position.set(x, y, z); PLAT.add(l); return l; });
const PLATP = []; { const BL = ["#c0392b", "#2e7fc2", "#2aa36b", "#e6b23a", "#8a5ab0", "#e86a9a"]; for (let k = 0; k < 14; k++) { const p = person2(1200 + k, { top: CLO[(k * 7) % 10], hat: k % 3 === 0 ? CLO[(k + 5) % 10] : undefined }); p.g.rotation.order = "YXZ"; PLAT.add(p.g); const z = -18 + k * 3.6 + rnd(k, 461) * 1.2, x = k % 2 ? 4.4 : 2.6 + rnd(k, 462);
    const bl = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 1.1), PM_(BL[k % 6])); bl.position.set(x, 0.03, z); PLAT.add(bl); p.g.position.set(x, 0, z); p.g.rotation.y = k % 2 ? -Math.PI / 2 + 0.3 : Math.PI / 2 - 0.4; Object.assign(p, { seed: 1200 + k, k }); PLATP.push(p); }
  for (const [x, z, c] of [[4.4, -12, "#2aa36b"], [4.4, 12, "#e86a9a"], [3.0, 22, "#2e7fc2"]]) { const t = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.4, 4), PM_(c)); t.position.set(x, 0.7, z); t.rotation.y = 0.785; PLAT.add(t); } }
// ---------- Menschenmenge (Läden stürmen, Lager, U-Bahn) ----------
const CROWD = []; for (let k = 0; k < 16; k++) { const p = mk(1000 + k, { top: CLO[(k * 3 + 1) % 10], hat: rnd(k, 471) < 0.45 ? CLO[(k + 6) % 10] : undefined, scarf: rnd(k, 472) < 0.4 ? CLO[(k + 2) % 10] : undefined }, 0.93 + rnd(k, 473) * 0.12); p.seed = 1000 + k; p.k = k; CROWD.push(p); }
// Schal + Mütze für dich und deinen Kumpel
for (const [P, c] of [[MEFULL, "#f4f2ee"], [KUMPEL, "#c0392b"]]) { const sm = MATS(c); PM(PG.tor, sm, 0.1, 0.1, 0.12, 0, 1.58, 0, P.g, Math.PI / 2); PM(PG.cap, sm, 0.04, 0.05, 0.015, 0.06, 1.45, 0.15, P.g, 0, 0.12); }
// Licht-Pool: Straßenlaternen nahe am Geschehen leuchten wirklich
const LPOOL = []; for (let k = 0; k < 4; k++) { const l = new THREE.PointLight("#ffcf8a", 0, 20, 1.5); SC.add(l); LPOOL.push(l); }
const PHL = new THREE.PointLight("#c8d8ff", 0, 2.5, 1.5); SC.add(PHL);
// Auto-Lichtspuren für den Zeitraffer
const TRAILS = ROADV.map((v) => { const g = new THREE.Group(); CITY.add(g); const dirF = v.v > 0 ? 1 : -1; for (const sx of [-0.55, 0.55]) { BOX(0.12, 0.08, 1, new THREE.MeshBasicMaterial({ color: dirF > 0 ? "#ff3a2a" : "#fff2c8", toneMapped: false, transparent: true, opacity: 0.9 }), sx, 0.72, 0, g).castShadow = false; } return g; });
// Am Ende: alle Standard-Materialien bekommen den Schnee-Patch
SC.traverse((o) => { if (!o.material) return; (Array.isArray(o.material) ? o.material : [o.material]).forEach(snowPatch); });
// ---------- Mond (verblasst), Blätter, Fische unter dem Eis ----------
const MOONP = V3(1100, 1300, -2600);
const MOON = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 60, 128, 128, 128); g.addColorStop(0, "rgba(255,250,230,0.5)"); g.addColorStop(1, "rgba(255,250,230,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.fillStyle = "#f4f0dc"; c.beginPath(); c.arc(128, 128, 62, 0, 7); c.fill(); c.fillStyle = "#d8d2bc"; for (const [x, y, r] of [[105, 110, 14], [150, 140, 10], [130, 160, 8], [118, 95, 6], [160, 105, 9]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }), transparent: true, depthWrite: false, fog: false, toneMapped: false }));
MOON.position.copy(MOONP); MOON.scale.setScalar(520); SC.add(MOON);
const LEAFM = MATS("#4f9a4a");
const UWL = new THREE.PointLight("#5ad0ff", 0, 14, 1.4); SC.add(UWL);
WATERM.side = THREE.DoubleSide;
const FISH = []; for (let k = 0; k < 12; k++) { const g = new THREE.Group(), m = MATS(["#9aa6b4", "#c8a050", "#7a8a6a", "#d8783a"][k % 4], { roughness: 0.35, metalness: 0.3 }); PM(PG.sph, m, 0.09, 0.13, 0.3, 0, 0, 0, g); PM(PG.sph, MATS("#101010"), 0.022, 0.022, 0.022, 0.07, 0.04, 0.2, g); PM(PG.sph, MATS("#101010"), 0.022, 0.022, 0.022, -0.07, 0.04, 0.2, g);
  const tail = new THREE.Group(); tail.position.z = -0.28; g.add(tail); const tm = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 4), m); tm.rotation.x = -Math.PI / 2; tm.position.z = -0.08; tm.scale.x = 0.3; tail.add(tm); g.scale.setScalar(1.4); SC.add(g); FISH.push({ g, tail }); }
for (let k = 0; k < 26; k++) { const r = new THREE.Mesh(PG.sph, MATS(["#4a4a52", "#5a5448", "#3a3a40"][k % 3])); r.scale.set(0.3 + rnd(k, 711) * 0.6, 0.2 + rnd(k, 712) * 0.3, 0.3 + rnd(k, 713) * 0.6); r.position.set(50 + rnd(k, 714) * 20, -4.9, -14 + rnd(k, 715) * 34); CITY.add(r); }
for (let k = 0; k < 18; k++) { const w = new THREE.Mesh(new THREE.ConeGeometry(0.08, 1.2 + rnd(k, 721), 4), MATS("#2a5a3a")); w.position.set(51 + rnd(k, 722) * 18, -4.3, -10 + rnd(k, 723) * 30); w.rotation.z = (rnd(k, 724) - 0.5) * 0.4; CITY.add(w); }
CITY.children.forEach((g) => { if (g.isGroup && Math.abs(g.position.x - 23.2) < 0.01 && Math.abs(g.position.z + 6) < 0.01) g.children.forEach((m, i) => { if (i > 0 && m.isMesh) { m.material = LEAFM; m.userData.nosnow = 1; } }); });
const PLL = new THREE.PointLight("#ffe6b0", 0, 16, 1.2); PLL.position.set(20.5, 4.5, -3.5); SC.add(PLL);
