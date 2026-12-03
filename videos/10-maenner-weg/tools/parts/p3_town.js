
// =====================================================================
// TOWN: bunte Roblox-Kleinstadt am Tag. Straße entlang x (Fahrbahn z 4…12),
// Nordseite (z < 0): JVA (Knast) · Café BLOXX · Kita/Nagelstudio mit Spielplatz.
// Zeitebenen (Ära): 0 = heute, 1 / 10 / 25 / 300 Jahre später.
// =====================================================================
const TOWN = new THREE.Scene(); TOWN.environment = ENV; TOWN.environmentIntensity = 0.3;
const SKYC = new THREE.Color("#cfe8ff"); TOWN.fog = new THREE.Fog(SKYC.clone(), 80, 360);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
{ const tx = canvasTex(16, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#2f7fe6"); g.addColorStop(0.45, "#6cb6ff"); g.addColorStop(0.62, "#d6eeff"); g.addColorStop(1, "#ffe2b8"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false })); sky.renderOrder = -1; TOWN.add(sky); TOWN.userData.sky = sky; }
const hemi = new THREE.HemisphereLight("#e4f2ff", "#8a7a5a", 0.8); TOWN.add(hemi);
const sun = new THREE.DirectionalLight("#fff3dc", 2.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 160 }); sun.shadow.bias = -0.0005; TOWN.add(sun, sun.target);
function sunAt(x, z, r = 24) { sun.target.position.set(x, 0, z); sun.position.set(x + 28, 50, z + 34); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); }
sunAt(0, 2);
// ---------- Noppen-Bausteine ----------
const studTex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); for (const [x, y] of [[32, 32], [96, 32], [32, 96], [96, 96]]) { const g = c.createRadialGradient(x - 6, y - 6, 2, x, y, 22); g.addColorStop(0, "#ffffff"); g.addColorStop(0.7, "#e4e4e4"); g.addColorStop(1, "#b9b9b9"); c.fillStyle = g; c.beginPath(); c.arc(x, y, 20, 0, 7); c.fill(); c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 3; c.stroke(); } c.strokeStyle = "rgba(0,0,0,.12)"; c.lineWidth = 4; c.strokeRect(0, 0, w, h); }, [1, 1]);
const brickMats = new Map();
function brickMat(color, w, d) { const k = color + w + "x" + d; if (!brickMats.has(k)) { const t = studTex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 1.2, d / 1.2); brickMats.set(k, new THREE.MeshStandardMaterial({ color, map: t, roughness: 0.55 })); } return brickMats.get(k); }
function brick(w, h, d, color, x, y, z, parent = TOWN) { const side = M(color, { roughness: 0.6 }); const top = brickMat(color, w, d);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, side, side, side]); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; }
function shade(col, k) { return "#" + new THREE.Color(col).multiplyScalar(k).getHexString(); }
// ---------- Boden ----------
{ const g = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#79c95a"; c.fillRect(0, 0, w, h); const r = mulberry32(4); for (let i = 0; i < 900; i++) { c.fillStyle = r() > 0.5 ? "#6dbd50" : "#86d466"; c.fillRect(r() * w, r() * h, 3, 3); } }, [120, 120]);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ map: g, roughness: 1 })); p.rotation.x = -Math.PI / 2; p.position.y = -0.02; p.receiveShadow = true; TOWN.add(p); }
const roadTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#44484f"; c.fillRect(0, 0, w, h); const r = mulberry32(9); for (let i = 0; i < 1400; i++) { c.fillStyle = r() > 0.5 ? "#3d4148" : "#4c5058"; c.fillRect(r() * w, r() * h, 2, 2); } c.fillStyle = "#f4f2ee"; c.fillRect(0, 122, 150, 12); }, [24, 1]);
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(200, 8), new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.9 })); p.rotation.x = -Math.PI / 2; p.position.set(0, 0.0, 8); p.receiveShadow = true; TOWN.add(p); }
const swTex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#d8d2c6"; c.fillRect(0, 0, w, h); c.strokeStyle = "#b9b2a4"; c.lineWidth = 4; c.strokeRect(0, 0, w, h); }, [100, 2]);
for (const z of [2, 14]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(200, 4), new THREE.MeshStandardMaterial({ map: swTex, roughness: 0.9 })); p.rotation.x = -Math.PI / 2; p.position.set(0, 0.01, z); p.receiveShadow = true; TOWN.add(p);
  const curb = box(200, 0.12, 0.25, M("#bdb6a8")); curb.position.set(0, 0.06, z === 2 ? 4 : 12); curb.receiveShadow = true; TOWN.add(curb); }
// ---------- Gebäude ----------
const BLD = [];
function facadeTex(base, w, h, seed, o = {}) {
  const cols = Math.max(1, Math.round(w / 3.2)), rows = Math.max(1, Math.round(h / 3.1));
  return canvasTex(512, Math.round(512 * h / w), (c, W2, H2) => { c.fillStyle = base; c.fillRect(0, 0, W2, H2); const cw = W2 / cols, rh = H2 / rows; const r = mulberry32(seed);
    c.fillStyle = "rgba(255,255,255,.12)"; for (let y = 0; y < rows; y++) c.fillRect(0, y * rh + rh - 6, W2, 6);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { if (y === rows - 1 && o.door != null && Math.abs(x - o.door) < 0.5) continue; if (o.skipGround && y === rows - 1) continue;
      const wx = x * cw + cw * 0.2, wy = y * rh + rh * 0.18, ww = cw * 0.6, wh = rh * 0.56; c.fillStyle = "#f8f8f4"; c.fillRect(wx - 6, wy - 6, ww + 12, wh + 12);
      const g = c.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, "#9fd4ff"); g.addColorStop(1, r() > 0.3 ? "#3f7fc0" : "#ffd98a"); c.fillStyle = g; c.fillRect(wx, wy, ww, wh); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(wx + ww * 0.1, wy + wh * 0.08, ww * 0.18, wh * 0.6);
      if (o.bars) { c.fillStyle = "#2a2e34"; for (let k = 1; k < 5; k++) c.fillRect(wx + ww * k / 5 - 3, wy, 6, wh); } }
    if (o.door != null) { const dx = o.door * cw + cw * 0.18, dw = cw * 0.64; c.fillStyle = "#6a4022"; c.fillRect(dx, H2 - rh * 0.78, dw, rh * 0.78); c.fillStyle = "#9fd4ff"; c.fillRect(dx + dw * 0.15, H2 - rh * 0.7, dw * 0.7, rh * 0.32); } });
}
function building(x0, x1, z0, z1, h, color, o = {}) {
  const front = o.front ?? 1; const w = x1 - x0, d = z1 - z0; const g = new THREE.Group(); g.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); TOWN.add(g);
  const ft = facadeTex(color, w, h, Math.round(x0 * 7 + z0 * 3 + 1000), o); const fm = new THREE.MeshStandardMaterial({ map: ft, roughness: 0.7 }); const sm = M(color, { roughness: 0.7 });
  const mats = [sm, sm, sm, sm, front > 0 ? fm : sm, front > 0 ? sm : fm];
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); body.position.y = h / 2; body.castShadow = body.receiveShadow = true; g.add(body);
  const roof = brick(w + 0.5, 0.6, d + 0.5, o.roof || shade(color, 0.8), 0, h + 0.3, 0, g);
  const b = { g, body, roof, h, w, d, front, x0, x1, z0, z1, fz: front > 0 ? z1 : z0, color }; BLD.push(b); return b;
}
const CAFE = building(-6, 6, -10, 0, 7, "#f3c98b", { door: 0.5, skipGround: true });
const JVA = building(-24, -11, -12, 0, 9, "#8e98a3", { bars: true, skipGround: true, roof: "#5d6670" });
const KITA = building(9, 25, -18, -8, 6, "#ffd84d", { door: 2, roof: "#ff7b54" });
building(-46, -25, -12, 0, 12, "#6fa8dc"); building(26, 44, -12, 0, 10, "#93c47d"); building(45, 68, -12, 0, 14, "#e06666"); building(-70, -47, -12, 0, 9, "#f6b26b");
[[-46, -31, 11, "#f6b26b"], [-30, -15, 8, "#8e7cc3"], [-14, 0, 13, "#76d7c4"], [1, 14, 9, "#ff8fab"], [15, 30, 12, "#ffd966"], [31, 46, 10, "#a4c2f4"], [47, 66, 15, "#c27ba0"]].forEach(([a, b, h, c]) => building(a, b, 16.5, 28, h, c, { front: -1, door: 1 }));
// Schilder
function signMesh(text, w, h, bg, fg, font = 110, o = {}) { const t = canvasTex(512, Math.round(512 * h / w), (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 14; c.strokeRect(7, 7, W2 - 14, H2 - 14); } c.font = `700 ${font}px 'Lilita One'`; c.textAlign = "center"; c.textBaseline = "middle"; if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = 24; } c.fillStyle = fg; c.fillText(text, W2 / 2, H2 / 2 + 6); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.neon ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: new THREE.Color(1.3, 1.3, 1.3) }) : new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); }
{ const s = signMesh("CAFÉ BLOXX", 7, 1.3, "#5a3220", "#ffe9c2", 120, { border: "#ffcf7a" }); s.position.set(0, 4.3, 0.06); TOWN.add(s);
  const j = signMesh("JVA BLOXHEIM", 8, 1.1, "#2b3038", "#e8edf2", 100); j.position.set(-17.5, 6.2, 0.06); TOWN.add(j); }
const KSIGN = signMesh("KITA SONNENSCHEIN", 11, 1.5, "#ffffff", "#ff7b54", 76, { border: "#3db8ff" }); KSIGN.position.set(17, 4.6, -7.94); TOWN.add(KSIGN);
const NSIGN = signMesh("NAGELSTUDIO", 11, 1.7, "#2a0a20", "#ff5fc8", 104, { neon: true, glow: "#ff2bd6", border: "#ff8ad8" }); NSIGN.position.set(17, 4.6, -7.92); TOWN.add(NSIGN); NSIGN.visible = false;
const RENT = signMesh("ZU VERMIETEN", 3.6, 0.9, "#ffffff", "#d0202a", 92, { border: "#d0202a" }); RENT.position.set(-17.5, 3.9, 0.12); TOWN.add(RENT); RENT.visible = false;
// Café: Markise, Fenster, Tische, Stühle, Tassen
const AWN = new THREE.Group(); TOWN.add(AWN);
{ const t = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#ffffff" : "#e2343c"; c.fillRect(i * 32, 0, 32, h); } }); const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, side: THREE.DoubleSide });
  const a = new THREE.Mesh(new THREE.PlaneGeometry(11, 1.9), m); a.position.set(0, 3.15, 0.9); a.rotation.x = -Math.PI / 2 + 0.38; a.castShadow = true; AWN.add(a); AWN.userData.m = m;
  const gl = box(10, 2.2, 0.08, M("#bfe3ff", { roughness: 0.1, metalness: 0.2, emissive: "#ffd9a0", emissiveIntensity: 0.25 })); gl.position.set(0.5, 1.3, 0.04); TOWN.add(gl);
  for (const x of [-4.6, -1.6, 1.6, 4.6]) { const f = box(0.14, 2.3, 0.12, M("#5a3220")); f.position.set(x, 1.3, 0.08); TOWN.add(f); } }
function chair(x, z, ry, col = "#5a3220") { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; const m = M(col); const s = box(0.55, 0.07, 0.5, m, 0.02); s.position.y = 0.48; g.add(s); const b = box(0.55, 0.6, 0.07, m, 0.02); b.position.set(0, 0.8, -0.24); g.add(b); for (const [a, c] of [[-0.23, -0.2], [0.23, -0.2], [-0.23, 0.2], [0.23, 0.2]]) { const l = box(0.05, 0.48, 0.05, m); l.position.set(a, 0.24, c); g.add(l); } g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); TOWN.add(g); return g; }
function table(x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); const top = cyl(0.62, 0.62, 0.06, M("#f4f2ee", { roughness: 0.35 }), 24); top.position.y = 0.78; g.add(top); const p = cyl(0.06, 0.06, 0.76, M("#333"), 10); p.position.y = 0.39; g.add(p); const f = cyl(0.3, 0.3, 0.04, M("#333"), 16); f.position.y = 0.02; g.add(f); g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); TOWN.add(g); return g; }
const TA = V(0, 0, 2.2); table(TA.x, TA.z); const CHA = chair(TA.x - 1.0, TA.z, Math.PI / 2), CHB = chair(TA.x + 1.0, TA.z, -Math.PI / 2);
table(3.7, 2.0); chair(3.7, 1.0, 0); table(-3.6, 2.0); chair(-4.6, 2.0, Math.PI / 2); chair(-2.6, 2.0, -Math.PI / 2);
function cupMesh(col = "#ffffff") { const g = new THREE.Group(); const c = cyl(0.07, 0.06, 0.13, M(col, { roughness: 0.3 }), 14); c.position.y = 0.065; g.add(c); const cof = cyl(0.062, 0.062, 0.01, M("#4a2a14"), 14); cof.position.y = 0.125; g.add(cof); const s = cyl(0.11, 0.11, 0.015, M(col), 16); g.add(s); return g; }
const CUPS = [V(-0.32, 0.81, 0.05), V(0.32, 0.81, -0.05)].map((p) => { const c = cupMesh(); c.position.copy(p).add(TA); TOWN.add(c); return c; });
// JVA-Tor (Gitter, schwingt auf)
const GATE = new THREE.Group(); GATE.position.set(-19.2, 0, 0.15); TOWN.add(GATE);
{ const dark = box(3.4, 3.2, 0.05, M("#15181c")); dark.position.set(-17.5, 1.6, 0.04); TOWN.add(dark); const gm = M("#3a3f46", { metalness: 0.7, roughness: 0.4 });
  for (let i = 0; i <= 8; i++) { const b = cyl(0.05, 0.05, 3.1, gm, 8); b.position.set(0.2 + i * 0.38, 1.55, 0); GATE.add(b); } for (const y of [0.3, 1.6, 2.9]) { const b = box(3.3, 0.1, 0.08, gm); b.position.set(1.7, y, 0); GATE.add(b); }
  for (let x = -23.8; x < -11.2; x += 0.5) { const s = box(0.04, 0.5, 0.04, gm); s.position.set(x, 9.85, -0.3); s.rotation.z = (x * 7) % 2 > 1 ? 0.4 : -0.4; TOWN.add(s); } }
// Spielplatz vor der Kita: Zaun, Sand, Schaukeln, Rutsche, Bank
const SWINGS = [];
{ const fence = M("#ffffff", { roughness: 0.6 }); for (let x = 9.2; x <= 24.8; x += 0.45) { if (x > 16.2 && x < 17.8) continue; const p = box(0.1, 0.8, 0.06, fence); p.position.set(x, 0.4, -0.25); p.castShadow = true; TOWN.add(p); } const rail = box(15.8, 0.08, 0.06, fence); rail.position.set(17, 0.62, -0.25); TOWN.add(rail);
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(15.6, 7.5), M("#f1d9a0", { roughness: 1 })); sand.rotation.x = -Math.PI / 2; sand.position.set(17, 0.015, -4.1); sand.receiveShadow = true; TOWN.add(sand);
  const pm = M("#e2343c", { roughness: 0.5 }); for (const x of [11.6, 16.4]) for (const z of [-5.0, -3.6]) { const p = cyl(0.08, 0.08, 2.7, pm, 10); p.position.set(x, 1.3, z); p.rotation.x = z < -4 ? 0.2 : -0.2; TOWN.add(p); }
  const top = cyl(0.09, 0.09, 4.9, pm, 10); top.rotation.z = Math.PI / 2; top.position.set(14, 2.6, -4.3); TOWN.add(top);
  for (const x of [13.0, 15.0]) { const g = new THREE.Group(); g.position.set(x, 2.6, -4.3); TOWN.add(g); for (const s of [-1, 1]) { const ch = box(0.03, 2.05, 0.03, M("#9aa0a6", { metalness: 0.8 })); ch.position.set(s * 0.28, -1.03, 0); g.add(ch); } const seat = box(0.7, 0.07, 0.3, M("#3d6bff"), 0.02); seat.position.y = -2.06; seat.castShadow = true; g.add(seat); SWINGS.push(g); }
  const sl = brick(1.2, 3.0, 1.2, "#3db8ff", 21, 1.5, -5.5); const ramp = box(0.9, 0.08, 3.6, M("#ffd23a", { roughness: 0.3 }), 0.03); ramp.position.set(21, 1.55, -3.2); ramp.rotation.x = -0.72; ramp.castShadow = true; TOWN.add(ramp); }
const BENCH = V(23.6, 0, -1.4);
{ const g = new THREE.Group(); g.position.copy(BENCH); g.rotation.y = Math.PI; const m = M("#7a4a2a"); const s = box(1.8, 0.08, 0.5, m, 0.02); s.position.y = 0.48; g.add(s); const b = box(1.8, 0.45, 0.06, m, 0.02); b.position.set(0, 0.78, -0.24); g.add(b); for (const x of [-0.8, 0.8]) { const l = box(0.08, 0.48, 0.45, M("#333")); l.position.set(x, 0.24, 0); g.add(l); } g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); TOWN.add(g); }
// Gerüst am grünen Haus (Bauarbeiter)
{ const sm = M("#c7cbd0", { metalness: 0.6, roughness: 0.4 }); for (let x = 27; x <= 35; x += 2) for (const z of [0.4, 1.4]) { const p = cyl(0.05, 0.05, 7, sm, 8); p.position.set(x, 3.5, z); TOWN.add(p); } for (const y of [2.6, 5.2]) { const pl = box(8.4, 0.08, 1.2, M("#b98a4a"), 0.01); pl.position.set(31, y, 0.9); pl.castShadow = pl.receiveShadow = true; TOWN.add(pl); } }
// Laternen, Bäume
function lamp(x, z) { const p = cyl(0.07, 0.09, 4.2, M("#2c3038"), 8); p.position.set(x, 2.1, z); TOWN.add(p); const h = box(0.5, 0.25, 0.5, M("#2c3038"), 0.05); h.position.set(x, 4.3, z); TOWN.add(h); }
const leafM = M("#3fae4a", { roughness: 0.8 }), trunkM = M("#7a4f2a", { roughness: 0.9 });
function tree(x, z, s = 1, seed = 1, parent = TOWN) { const g = new THREE.Group(); g.position.set(x, 0, z); const r = mulberry32(seed); const t = box(0.4 * s, 2.6 * s, 0.4 * s, trunkM); t.position.y = 1.3 * s; g.add(t);
  for (let i = 0; i < 4; i++) { const k = (1.4 + r() * 0.8) * s; const l = box(k, k * 0.8, k, leafM, 0.08 * s); l.position.set((r() - 0.5) * 1.2 * s, 2.7 * s + r() * 1.0 * s, (r() - 0.5) * 1.2 * s); l.rotation.y = r(); g.add(l); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); parent.add(g); return g; }
for (const x of [-30, -9, 8.2, 25.5, 40]) lamp(x, 3.75); for (const x of [-36, -27, 7, 37]) lamp(x, 12.3);
// Crash-Laterne (Auto ohne Fahrer kracht rein): kippt um ihren Fuß
const CLAMP = new THREE.Group(); CLAMP.position.set(-6, 0, 12.3); TOWN.add(CLAMP);
{ const p = cyl(0.07, 0.09, 4.2, M("#2c3038"), 8); p.position.y = 2.1; CLAMP.add(p); const h = box(0.5, 0.25, 0.5, M("#2c3038"), 0.05); h.position.y = 4.3; CLAMP.add(h); const b = glow("#fff2c0", 1.2, 0.0); b.position.y = 4.15; CLAMP.add(b); CLAMP.userData.bulb = b; CLAMP.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
// Funken + Rauch beim Crash
const SPARKS = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), NEON("#ffd35a", 2.2), 60); SPARKS.frustumCulled = false; TOWN.add(SPARKS);
const SMOKE = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: "#8a8a8a", roughness: 1, transparent: true, opacity: 0.75 }), 24); SMOKE.frustumCulled = false; TOWN.add(SMOKE);
function updateCrash(t, t0, p) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); const u = t - t0; const r = mulberry32(42);
  for (let i = 0; i < 60; i++) { const a = r() * 6.283, v = 2 + r() * 5, vy = 2 + r() * 5; const ok = u > 0 && u < 0.9; m4.compose(V(p.x + Math.cos(a) * v * u, p.y + vy * u - 6 * u * u, p.z + Math.sin(a) * v * u), q, V(1, 1, 1).multiplyScalar(ok ? 1 - u / 0.9 : 0)); SPARKS.setMatrixAt(i, m4); }
  for (let i = 0; i < 24; i++) { const a = r() * 6.283; const k = Math.max(0, u - r() * 0.4); const s = u > 0 ? Math.min(1, k * 1.5) * (0.4 + r() * 0.5) : 0; m4.compose(V(p.x + Math.cos(a) * 0.6 + k * 0.3, p.y + k * (0.6 + r()), p.z + Math.sin(a) * 0.6), q, V(s, s, s)); SMOKE.setMatrixAt(i, m4); }
  SPARKS.instanceMatrix.needsUpdate = true; SMOKE.instanceMatrix.needsUpdate = true; }
for (const [x, z] of [[-40, 3.6], [-28.5, 13], [-8.5, 13], [10, 13], [28, 13], [44, 3.6]]) tree(x, z, 0.9, x * 3 + z);
// Ferne Hügel, Wolken, Bausteine am Horizont
{ const r = mulberry32(55); const cols = ["#e74c3c", "#3498db", "#f1c40f", "#2ecc71", "#9b59b6", "#e67e22", "#1abc9c", "#ff6fa8"];
  for (let i = 0; i < 60; i++) { const a = r() * 6.283, d = 110 + r() * 200; const s = 8 + r() * 14; const b = brick(s, s * (0.6 + r() * 1.6), s, cols[i % cols.length], Math.cos(a) * d, 0, Math.sin(a) * d); b.position.y = b.geometry.parameters.height / 2; b.castShadow = false; }
  const cm = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, emissive: "#ffffff", emissiveIntensity: 0.25 });
  for (let i = 0; i < 24; i++) { const g = new THREE.Group(); const a = r() * 6.283, d = 90 + r() * 260; g.position.set(Math.cos(a) * d, 55 + r() * 60, Math.sin(a) * d); for (let k = 0; k < 6; k++) { const b = box(6 + r() * 10, 3 + r() * 3, 5 + r() * 8, cm, 1.2); b.position.set((r() - 0.5) * 16, (r() - 0.5) * 3, (r() - 0.5) * 8); g.add(b); } TOWN.add(g); } }
// ---------- Ära-Gruppen ----------
const ERA1 = new THREE.Group(), ERA10 = new THREE.Group(), ERA25 = new THREE.Group(), ERA300 = new THREE.Group(); TOWN.add(ERA1, ERA10, ERA25, ERA300);
const bagG = new RoundedBoxGeometry(1, 1, 1, 2, 0.32);
function pile(parent, cx, cz, n, rx, rz, hmax, seed) { const r = mulberry32(seed); const cols = ["#1d1f22", "#2a2d31", "#1f3a26", "#24405e", "#3a3a3a", "#d8d2c0"]; const im = new THREE.InstancedMesh(bagG, M("#ffffff", { roughness: 0.35, metalness: 0.1 }), n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < n; i++) { const u = r(), a = r() * 6.283; const d = Math.sqrt(u); const x = cx + Math.cos(a) * d * rx, z = cz + Math.sin(a) * d * rz; const s = 0.45 + r() * 0.35; const y = (1 - d) * hmax * (0.6 + r() * 0.5) + s * 0.4; e.set(r() * 0.6, r() * 3, r() * 0.6); q.setFromEuler(e); m4.compose(V(x, y, z), q, V(s, s * 0.9, s)); im.setMatrixAt(i, m4); im.setColorAt(i, new THREE.Color(cols[Math.floor(r() * cols.length)])); }
  im.castShadow = im.receiveShadow = true; parent.add(im); return im; }
const PILES = [[-8.4, 1.6, 90, 2.2, 1.6, 2.6], [-27, 2.0, 220, 3.6, 2.2, 4.2], [6.8, 3.0, 50, 1.4, 1.0, 1.4], [-3, 13.6, 120, 3.0, 1.8, 2.6], [18, 14, 90, 2.4, 1.6, 2.2], [32, 3.0, 70, 2.0, 1.2, 1.8], [-14, 3.2, 60, 1.6, 0.9, 1.5]];
for (const [x, z, n, rx, rz, h] of PILES) pile(ERA1, x, z, n, rx, rz, h, x * 13 + z);
const FLIES = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.035, 0.05), M("#111"), 80); FLIES.frustumCulled = false; TOWN.add(FLIES);
function updateFlies(t, on) { FLIES.visible = on; if (!on) return; const m4 = new THREE.Matrix4(); for (let i = 0; i < 80; i++) { const p = PILES[i % PILES.length]; const r = mulberry32(i * 31); const a = t * (2 + r() * 3) * (r() > 0.5 ? 1 : -1) + r() * 6.28, rr = 0.6 + r() * 1.6; m4.makeTranslation(p[0] + Math.cos(a) * rr, p[5] * 0.6 + 0.6 + Math.sin(t * 5 + i) * 0.4 + r() * 1.2, p[1] + Math.sin(a) * rr * 0.8); FLIES.setMatrixAt(i, m4); } FLIES.instanceMatrix.needsUpdate = true; }
// Spinnweben am JVA-Tor (Ära 1+)
{ const w = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (c) => { c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(0, 0); const a = i / 8 * Math.PI / 2; c.lineTo(Math.cos(a) * 256, Math.sin(a) * 256); c.stroke(); } for (let k = 1; k < 7; k++) { c.beginPath(); c.arc(0, 0, k * 36, 0, Math.PI / 2); c.stroke(); } }), transparent: true, side: THREE.DoubleSide })); w.position.set(-15.9, 2.5, 0.18); w.rotation.z = Math.PI; ERA1.add(w); ERA10.add(w.clone()); }
// Bewuchs: Gras-Büschel (Ära 10 wenig, 25 viel, 300 Dschungel), Ranken an Fassaden
const tuftG = new THREE.BoxGeometry(1, 1, 1);
function greenery(parent, n, seed, area, hgt = 0.25) { const r = mulberry32(seed); const im = new THREE.InstancedMesh(tuftG, M("#ffffff", { roughness: 0.9 }), n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) { let x = area[0] + r() * (area[1] - area[0]), z = area[2] + r() * (area[3] - area[2]); if (x > -5.5 && x < 5.5 && z > 0.2 && z < 5) { x += 12 * (x < 0 ? -1 : 1); } const s = 0.3 + r() * 0.7; q.setFromAxisAngle(V(0, 1, 0), r() * 3); m4.compose(V(x, hgt * s * 0.5, z), q, V(s, hgt * s * (1 + r()), s)); im.setMatrixAt(i, m4); im.setColorAt(i, new THREE.Color().setHSL(0.27 + r() * 0.08, 0.55, 0.32 + r() * 0.15)); }
  im.receiveShadow = true; parent.add(im); return im; }
function vines(parent, n, seed, hk) { const r = mulberry32(seed); const im = new THREE.InstancedMesh(tuftG, M("#ffffff", { roughness: 0.85 }), n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let i = 0;
  while (i < n) { const b = BLD[Math.floor(r() * BLD.length)]; const x = b.x0 + 0.3 + r() * (b.w - 0.6), y = Math.pow(r(), 1.6) * b.h * hk, s = 0.3 + r() * 0.55; m4.compose(V(x, y, b.fz + b.front * (0.08 + r() * 0.15)), q, V(s, s * (1 + r() * 2), s * 0.5)); im.setMatrixAt(i, m4); im.setColorAt(i, new THREE.Color().setHSL(0.28 + r() * 0.07, 0.6, 0.25 + r() * 0.15)); i++; }
  im.castShadow = true; parent.add(im); return im; }
// Ära 25: blühende, saubere Stadt – Blumenkästen, Bäume, Wimpelketten, Solar-Dächer
{ const r = mulberry32(25); const box2 = M("#8a5a32", { roughness: 0.8 }); const fl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), M("#ffffff", { roughness: 0.6 }), 2400); const stem = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 1, 0.035), M("#3a9a3a"), 2400); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let n = 0;
  const cols = ["#ff4d8d", "#ffd23a", "#ff7b54", "#b56bff", "#ffffff", "#ff3355", "#3db8ff"];
  const planter = (x, z, w) => { const b = box(w, 0.4, 0.55, box2, 0.04); b.position.set(x, 0.2, z); b.castShadow = b.receiveShadow = true; ERA25.add(b); for (let k = 0; k < w * 14 && n < 2400; k++) { const fx = x + (r() - 0.5) * (w - 0.15), fz = z + (r() - 0.5) * 0.4, h = 0.45 + r() * 0.3; m4.compose(V(fx, h, fz), q, V(1, 1, 1)); fl.setMatrixAt(n, m4); fl.setColorAt(n, new THREE.Color(cols[Math.floor(r() * cols.length)])); m4.compose(V(fx, h / 2 + 0.1, fz), q, V(1, h - 0.1, 1)); stem.setMatrixAt(n, m4); n++; } };
  for (let x = -44; x <= 44; x += 5.5) { if (x > -14 && x < 8) continue; planter(x, 3.55, 1.8); } for (let x = -40; x <= 44; x += 6) planter(x, 12.6, 1.8);
  for (const b of BLD) if (b !== CAFE && b !== KITA) for (let x = b.x0 + 1.2; x < b.x1 - 1; x += 3.4) planter(x, b.fz + b.front * 0.4, 1.6);
  for (let x = -5; x <= 5; x += 2.5) planter(x, 0.35, 1.6);
  fl.count = n; stem.count = n; ERA25.add(fl, stem);
  for (const [x, z] of [[-33, 13.2], [-20, 13.2], [-12, 13.2], [14, 13.2], [22, 13.2], [-30, 3.3], [-15, 3.4], [33, 3.3]]) { const t = tree(x, z, 0.95, x * 11 + z, ERA25); t.traverse((o) => { if (o.isMesh && o.material === leafM) o.material = M(r() > 0.5 ? "#ff9ccf" : "#4cc85a", { roughness: 0.8 }); }); }
  const flagG = new THREE.PlaneGeometry(0.36, 0.42); const fm = cols.map((c) => new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: 0.7 }));
  for (const x of [-30, -16, 16, 30]) for (let k = 0; k <= 18; k++) { const u = k / 18; const z = lerp(3.75, 12.3, u), y = 5.4 - Math.sin(u * Math.PI) * 0.8; const f = new THREE.Mesh(flagG, fm[k % fm.length]); f.position.set(x, y - 0.2, z); f.rotation.y = Math.PI / 2; f.rotation.z = Math.PI; ERA25.add(f); }
  const solar = M("#1a2a50", { roughness: 0.15, metalness: 0.6 }); for (const b of BLD) if (b !== JVA) for (let x = b.x0 + 1; x < b.x1 - 2; x += 2.6) { const p = box(2.2, 0.08, Math.min(3, b.d - 1), solar); p.position.set(x + 1.1, b.h + 0.75, (b.z0 + b.z1) / 2); p.rotation.x = 0.25; ERA25.add(p); } }

// Ära 25: friedliche Zukunftsstadt – Glastürme mit Neonringen, fliegende Autos, Drohnen, Schwebezug, Hologramm
{ const r = mulberry32(2525); const tc = ["#bfe6ff", "#ffd1ec", "#d9ccff", "#c8ffe8", "#fff1c2"];
  const glass = (c) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.55, roughness: 0.08 });
  const tower = (x, z, w, h, col, ring) => { const g = new THREE.Group(); g.position.set(x, 0, z); const b = box(w, h, w, glass(col), Math.min(1.4, w * 0.2)); b.position.y = h / 2; g.add(b);
    for (let y = 8; y < h - 2; y += 9) { const rg = new THREE.Mesh(new THREE.TorusGeometry(w * 0.64, 0.2, 6, 32), NEON(ring, 1.6)); rg.rotation.x = Math.PI / 2; rg.position.y = y; g.add(rg); }
    const sp = cyl(0.12, 0.5, 8, M("#e8f4ff", { metalness: 0.8, roughness: 0.2 }), 8); sp.position.y = h + 4; g.add(sp); const tip = glow(ring, 5, 0.9); tip.position.y = h + 8.2; g.add(tip); ERA25.add(g); return g; };
  for (let k = 0; k < 18; k++) tower(-100 + k * 12 + (r() - 0.5) * 5, -45 - r() * 40, 7 + r() * 6, 40 + r() * 60, tc[k % 5], NEONC[k % NEONC.length]);
  for (let k = 0; k < 10; k++) tower(-90 + k * 20 + r() * 6, 45 + r() * 40, 7 + r() * 5, 35 + r() * 50, tc[(k + 2) % 5], NEONC[(k + 3) % NEONC.length]);
  // Brücken zwischen Türmen (Himmelsstege)
  for (let k = 0; k < 5; k++) { const b = box(14, 0.5, 2.2, glass("#e8f4ff"), 0.2); b.position.set(-60 + k * 30, 30 + k * 5, -50); ERA25.add(b); const e = box(14, 0.12, 0.12, NEON("#00e5ff", 1.4)); e.position.set(b.position.x, b.position.y + 0.3, -48.9); ERA25.add(e); } }
function makeFly(col) { const g = new THREE.Group(); const b = box(1.8, 0.6, 3.6, M(col, { metalness: 0.6, roughness: 0.25 }), 0.28); b.position.y = 0.3; g.add(b);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#aee4ff", roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.55 })); dome.scale.set(1, 0.7, 1.5); dome.position.set(0, 0.58, -0.2); g.add(dome);
  for (const [x, z] of [[-0.98, 1.2], [0.98, 1.2], [-0.98, -1.2], [0.98, -1.2]]) { const ri = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.08, 6, 20), NEON("#00e5ff", 1.8)); ri.rotation.x = Math.PI / 2; ri.position.set(x, 0.05, z); g.add(ri); }
  const under = glow("#7af3ff", 3, 0.75); under.position.y = -0.35; g.add(under);
  for (const x of [-0.55, 0.55]) { const l = glow("#ffffff", 0.6, 0.9); l.position.set(x, 0.35, 1.84); g.add(l); const tl = glow("#ff3355", 0.5, 0.9); tl.position.set(x, 0.35, -1.84); g.add(tl); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ERA25.add(g); return g; }
const FLYCARS = ["#ff5fa2", "#ffffff", "#3ad6a0", "#7a5cff", "#ffd23a", "#3db8ff", "#ff7b54", "#e84393", "#f4f2ee", "#39ff88", "#ff8ad8", "#5fe3ff", "#ff5fa2", "#ffffff", "#3ad6a0", "#7a5cff", "#ffd23a", "#3db8ff", "#ff7b54", "#e84393", "#f4f2ee", "#39ff88", "#ff8ad8", "#5fe3ff"].map(makeFly);
const DRONES = []; for (let k = 0; k < 7; k++) { const g = new THREE.Group(); g.add(box(0.5, 0.15, 0.5, M("#f4f2ee", { metalness: 0.4 }), 0.05)); for (const [x, z] of [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) { const pr = cyl(0.2, 0.2, 0.02, NEON("#00e5ff", 1.2), 12); pr.position.set(x, 0.1, z); g.add(pr); } const pk = box(0.3, 0.3, 0.3, M("#ff9ccf"), 0.03); pk.position.y = -0.3; g.add(pk); ERA25.add(g); DRONES.push(g); }
const TRAIN = new THREE.Group(); ERA25.add(TRAIN); for (let k = 0; k < 5; k++) { const c = box(7.6, 2.2, 2.6, M("#f4f2ee", { metalness: 0.5, roughness: 0.2 }), 1.0); c.position.x = k * 8; TRAIN.add(c); const w = box(7, 0.6, 2.66, new THREE.MeshStandardMaterial({ color: "#7fd8ff", roughness: 0.05, metalness: 0.4 })); w.position.set(k * 8, 0.35, 0); TRAIN.add(w); const s = box(7.6, 0.15, 2.7, NEON("#ff5fc8", 1.6)); s.position.set(k * 8, -0.8, 0); TRAIN.add(s); }
const HOLO = new THREE.Group(); HOLO.position.set(0, 13.5, -5); ERA25.add(HOLO);
{ const s = new THREE.Mesh(new THREE.IcosahedronGeometry(2.4, 1), new THREE.MeshBasicMaterial({ color: "#ff8ad8", wireframe: true, transparent: true, opacity: 0.9 })); HOLO.add(s);
  const h = new THREE.Mesh(new THREE.IcosahedronGeometry(1.3, 0), new THREE.MeshBasicMaterial({ color: "#ffb8ec", transparent: true, opacity: 0.45 })); HOLO.add(h);
  for (const a of [0, 1.1]) { const rg = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.07, 6, 48), NEON("#00e5ff", 1.6)); rg.rotation.set(Math.PI / 2 + a * 0.4, a, 0); HOLO.add(rg); }
  const gl = glow("#ff8ad8", 9, 0.6); HOLO.add(gl); }
function updateFuture(t) {
  const Y = [6.5, 9, 11.5, 14.5, 17.5, 21], Z = [6, 9.5, 7.5, 11, 5, 8];
  FLYCARS.forEach((g, k) => { const dir = k % 2 ? 1 : -1, sp = 9 + (k % 4) * 2.5, lane = k % 6; const x = ((k * 23 + dir * sp * t) % 130 + 130) % 130 - 65;
    const z = ([0, -16, -30, 20][Math.floor(k / 6)] + Z[lane]) + Math.sin(t * 0.7 + k) * 0.6; g.position.set(x, Y[lane] + Math.sin(t * 2 + k) * 0.25, z); g.rotation.set(0, dir > 0 ? Math.PI / 2 : -Math.PI / 2, Math.sin(t * 1.3 + k) * 0.06); });
  DRONES.forEach((g, k) => { const a = t * (0.35 + k * 0.05) + k * 0.9, R = 10 + k * 3; g.position.set(Math.cos(a) * R - 4 + k * 2, 8 + k * 0.9 + Math.sin(t * 2 + k) * 0.2, Math.sin(a) * R * 0.5 + 2); g.rotation.y = -a; });
  TRAIN.position.set(((t * 16) % 260) - 150, 26, -24); HOLO.rotation.y = t * 0.6; HOLO.children[1].rotation.x = t * 0.9; }
// ---------- Fahrzeuge ----------
function makeCar(col) { const g = new THREE.Group(); const body = box(1.9, 0.8, 4.2, M(col, { metalness: 0.5, roughness: 0.35 }), 0.2); body.position.y = 0.7; g.add(body);
  const cab = box(1.7, 0.7, 2.2, new THREE.MeshStandardMaterial({ color: "#9fc8e8", roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.35 }), 0.18); cab.position.set(0, 1.42, -0.2); g.add(cab);
  for (const [x, z] of [[-0.9, 1.3], [0.9, 1.3], [-0.9, -1.3], [0.9, -1.3]]) { const w = cyl(0.36, 0.36, 0.3, M("#151515"), 16); w.rotation.z = Math.PI / 2; w.position.set(x, 0.36, z); g.add(w); }
  for (const x of [-0.6, 0.6]) { const l = glow("#fff2c0", 0.5, 0.8); l.position.set(x, 0.75, 2.12); g.add(l); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); TOWN.add(g); g.userData.body = body; return g; }
const CAR1 = makeCar("#2e86c1"), CAR2 = makeCar("#e84393");
const BIKE = makeBike(TOWN, "#27ae60");
const DOG = makeDog(TOWN, "#c8873e");
const LEASH = box(0.03, 0.03, 1, M("#e2343c")); TOWN.add(LEASH);
// ---------- Puff-Wolken (Männer verschwinden) ----------
const PUFF_N = 18; const puffM = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, emissive: "#ffe8f6", emissiveIntensity: 0.6 });
const PUFFS = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), puffM, PUFF_N * 16); PUFFS.frustumCulled = false; TOWN.add(PUFFS);
const POOFS = []; // {p: Vector3, t0}
function updatePuffs(t) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let i = 0;
  POOFS.forEach((pf, k) => { const r = mulberry32(k * 97 + 5); const u = t - pf.t0; for (let j = 0; j < PUFF_N; j++) { const a = r() * 6.283, b = r() * 1.2 - 0.3, v = 0.8 + r() * 1.6; let s = 0;
      if (u > 0 && u < 1.4) s = (0.25 + r() * 0.35) * pf.k * Math.sin(Math.min(1, u / 0.12) * Math.PI / 2) * (1 - smooth(0.5, 1.4, u)); const d = (1 - Math.exp(-u * 4)) * v * pf.k;
      m4.compose(V(pf.p.x + Math.cos(a) * Math.cos(b) * d, pf.p.y + Math.sin(b) * d + u * 0.6, pf.p.z + Math.sin(a) * Math.cos(b) * d), q, V(s, s, s).addScalar(1e-4)); PUFFS.setMatrixAt(i++, m4); } });
  for (; i < PUFFS.count; i++) { m4.makeScale(0, 0, 0); PUFFS.setMatrixAt(i, m4); } PUFFS.instanceMatrix.needsUpdate = true; }
const POOFGLOW = []; for (let i = 0; i < 16; i++) { const g = glow("#ffc8ef", 3, 0.0); TOWN.add(g); POOFGLOW.push(g); }
// ---------- Badezimmer (Spinne), unter der Welt bei y = -200 ----------
const BATH = new THREE.Group(); BATH.position.set(0, -200, 0); TOWN.add(BATH);
{ const tile = canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#e8f6ff"; c.fillRect(0, 0, w, h); c.strokeStyle = "#a9cfe6"; c.lineWidth = 4; for (let k = 0; k <= 4; k++) { c.beginPath(); c.moveTo(k * 32, 0); c.lineTo(k * 32, h); c.stroke(); c.beginPath(); c.moveTo(0, k * 32); c.lineTo(w, k * 32); c.stroke(); } }, [4, 2]);
  const wm = new THREE.MeshStandardMaterial({ map: tile, roughness: 0.3, side: THREE.BackSide }); const room = new THREE.Mesh(new THREE.BoxGeometry(5, 3, 5), [wm, wm, M("#ffffff", { side: THREE.BackSide }), M("#c9e3f2", { side: THREE.BackSide, roughness: 0.4 }), wm, wm]); room.position.y = 1.5; room.receiveShadow = true; BATH.add(room);
  const tub = box(1.6, 0.6, 0.8, M("#ffffff", { roughness: 0.15 }), 0.12); tub.position.set(-1.6, 0.3, -2.05); BATH.add(tub); const wc = box(0.45, 0.45, 0.6, M("#ffffff", { roughness: 0.15 }), 0.1); wc.position.set(1.8, 0.23, -2.1); BATH.add(wc); const tank = box(0.5, 0.5, 0.2, M("#ffffff", { roughness: 0.15 }), 0.05); tank.position.set(1.8, 0.7, -2.4); BATH.add(tank);
  const mir = box(1.0, 0.8, 0.04, M("#cfe8ff", { roughness: 0.02, metalness: 0.9 }), 0.02); mir.position.set(0.2, 1.7, -2.48); BATH.add(mir); const sink = box(0.7, 0.18, 0.45, M("#ffffff", { roughness: 0.15 }), 0.05); sink.position.set(0.2, 0.9, -2.25); BATH.add(sink);
  const L = new THREE.PointLight("#fff6e8", 5, 12, 1.5); L.position.set(0, 2.7, 0); BATH.add(L); const lamp2 = sph(0.15, NEON("#fff6e8", 1.5)); lamp2.position.set(0, 2.9, 0); BATH.add(lamp2);
  BATH.traverse((o) => { if (o.isMesh) { o.castShadow = o !== room; o.receiveShadow = true; } }); }
const STOOL = new THREE.Group(); { const m = M("#ff7b54"); const s = box(0.6, 0.08, 0.6, m, 0.03); s.position.y = 0.55; STOOL.add(s); for (const [a, b] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) { const l = box(0.06, 0.55, 0.06, m); l.position.set(a, 0.27, b); STOOL.add(l); } STOOL.position.set(0.9, 0, -0.8); BATH.add(STOOL); }
const SPIDER = new THREE.Group(); BATH.add(SPIDER);
{ const bm = M("#151217", { roughness: 0.6 }); const ab = box(0.55, 0.42, 0.65, bm, 0.15); ab.position.set(0, 0.42, -0.42); SPIDER.add(ab); const th = box(0.42, 0.3, 0.4, bm, 0.1); th.position.set(0, 0.36, 0.05); SPIDER.add(th);
  for (const s of [-1, 1]) for (const y of [0.42, 0.34]) { const e = box(0.08, 0.08, 0.03, NEON("#ff2a2a", 1.6), 0.02); e.position.set(s * (y > 0.4 ? 0.08 : 0.15), y, 0.26); SPIDER.add(e); }
  const fang = M("#2a2228"); for (const s of [-1, 1]) { const f = box(0.06, 0.14, 0.06, fang); f.position.set(s * 0.07, 0.2, 0.27); SPIDER.add(f); }
  SPIDER.userData.legs = []; for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const g = new THREE.Group(); g.position.set(s * 0.2, 0.38, 0.15 - k * 0.14); g.rotation.y = s * (0.5 - k * 0.35); const a = box(0.6, 0.05, 0.05, bm); a.position.set(s * 0.3, 0.12, 0); a.rotation.z = s * 0.45; g.add(a); const b = box(0.05, 0.05, 0.05, bm); const lw = new THREE.Group(); lw.position.set(s * 0.56, 0.24, 0); g.add(lw); const lo = box(0.05, 0.55, 0.05, bm); lo.position.set(s * 0.1, -0.22, 0); lo.rotation.z = -s * 0.35; lw.add(lo); SPIDER.add(g); SPIDER.userData.legs.push({ g, s, k }); }
  SPIDER.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
function updateSpider(t, t0) { const u = Math.max(0, t - t0); SPIDER.position.set(lerp(-1.4, 0.1, Math.min(1, u / 2.2)), 0, lerp(1.4, -0.2, Math.min(1, u / 2.2))); SPIDER.rotation.y = Math.atan2(1.5, -1.6);
  SPIDER.userData.legs.forEach(({ g, s, k }) => { g.rotation.x = Math.sin(t * 16 + k * 1.6 + (s > 0 ? 0 : Math.PI)) * 0.25; }); SPIDER.position.y = Math.abs(Math.sin(t * 16)) * 0.02; }
// ---------- Figuren ----------
const tagShadow = (c) => c.root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
// Die zwei Freundinnen (Signatur-Outfits)
const LOOKA = { seed: 11, skin: "#f2c9a0", hair: "#e8c26a", hairStyle: "long", top: "#ff5fa2", pants: "#f4f2ee", shoe: "#f4f2ee", print: "heart", printCol: "#ffffff", lines: false, scale: 0.6, cheeks: true, pearls: true };
const LOOKB = { seed: 22, skin: "#b07a55", hair: "#2a1a12", hairStyle: "long", cheeks: true, top: "#3ad6a0", pants: "#2e4a6a", shoe: "#ffffff", print: "star", printCol: "#ffffff", lines: false, scale: 0.6, chain: "#d8c070" };
const WA = makeBlock(LOOKA, TOWN), WB = makeBlock(LOOKB, TOWN);
const WA2 = makeBlock({ ...LOOKA, seed: 12, hair: "#dcdcdc", glasses: "#7a5a3a", top: "#c9739a", print: null, cheeks: false }, TOWN);
const WB2 = makeBlock({ ...LOOKB, seed: 23, hair: "#e8e8e8", glasses: true, top: "#5aa88a", print: null, scarf: "#8e44ad" }, TOWN);
// Männer (verschwinden)
const MEN = [];
function man(seed, extra) { const c = makeBlock(randomLook(seed, { hairStyle: ["short", "bald", "mohawk", "curls", "short"][seed % 5], scale: 0.62, lines: false, pearls: false, ...extra }), TOWN); MEN.push(c); return c; }
const WAITER = man(101, { top: "#f4f2ee", print: null, bowtie: "#111", pants: "#111114", hairStyle: "short", hair: "#1a1410", mustache: true });
const LAPTOP = man(102, { top: "#30336b", print: "txt:GG", hat: "cap", hatCol: "#111", headphones: "#ff2bd6" });
const JOGGER = man(103, { top: "#e67e22", print: "num:23", pants: "#111", headphones: undefined, backpack: undefined, coatLen: undefined });
const CYCLIST = man(104, { top: "#27ae60", print: "bolt", backpack: "#111" });
const DRIVER = man(105, { top: "#c0392b", print: null, beard: true });
const DOGMAN = man(106, { top: "#8e44ad", print: null, coatLen: 0.5, hat: undefined });
const WORKER = man(107, { top: "#ff8a00", print: "stripes", printCol: "#e8ff3a", pants: "#2e4a6a", hat: "cap", hatCol: "#f2c400" });
const WALKM = [man(108, {}), man(109, {}), man(110, {}), man(111, {})];
// Frauen, die bleiben (Passantinnen) + Fahrerin
const WALKW = [makeBlock(randomLook(201, { hairStyle: "long", scale: 0.6, lines: false, beard: false, mustache: false }), TOWN), makeBlock(randomLook(202, { hairStyle: "pigtails", scale: 0.6, lines: false, beard: false, mustache: false }), TOWN), makeBlock(randomLook(203, { hairStyle: "bun", scale: 0.6, lines: false, beard: false, mustache: false }), TOWN)];
const DRIVER2 = makeBlock(randomLook(204, { hairStyle: "long", scale: 0.6, lines: false, beard: false, mustache: false }), TOWN);
const TRAY = new THREE.Group(); { const tr = cyl(0.3, 0.3, 0.03, M("#c0c4c8", { metalness: 0.8, roughness: 0.3 }), 20); TRAY.add(tr); for (const [x, z] of [[-0.12, 0.05], [0.13, -0.06]]) { const c = cupMesh(); c.position.set(x, 0.02, z); TRAY.add(c); } TOWN.add(TRAY); }
const LAPMESH = new THREE.Group(); { const b = box(0.5, 0.03, 0.35, M("#9aa0a6", { metalness: 0.8 })); LAPMESH.add(b); const s = box(0.5, 0.33, 0.02, M("#9aa0a6", { metalness: 0.8 })); s.position.set(0, 0.16, -0.17); s.rotation.x = -0.25; LAPMESH.add(s); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.28), NEON("#7ad0ff", 1.0)); sc.position.set(0, 0.16, -0.155); sc.rotation.x = -0.25; LAPMESH.add(sc); LAPMESH.position.set(3.7, 0.83, 2.1); LAPMESH.rotation.y = Math.PI; TOWN.add(LAPMESH); }
const HAMMER = new THREE.Group(); { const h = box(0.05, 0.4, 0.05, M("#7a4f2a")); h.position.y = -0.2; HAMMER.add(h); const hd = box(0.2, 0.1, 0.1, M("#555", { metalness: 0.8 })); hd.position.y = -0.4; HAMMER.add(hd); TOWN.add(HAMMER); }
// Motorhaube (Ära 10: Mia repariert), Schraubenschlüssel, Kinder (Kita voll)
const HOOD = box(1.8, 0.06, 1.4, M("#2e86c1", { metalness: 0.5, roughness: 0.35 }), 0.03); HOOD.geometry.translate(0, 0, 0.7); TOWN.add(HOOD); HOOD.visible = false;
const WRENCH = new THREE.Group(); { const h = box(0.06, 0.45, 0.03, M("#b8bcc4", { metalness: 0.9, roughness: 0.25 })); h.position.y = -0.22; WRENCH.add(h); const hd = box(0.16, 0.1, 0.03, M("#b8bcc4", { metalness: 0.9, roughness: 0.25 })); hd.position.y = -0.47; WRENCH.add(hd); TOWN.add(WRENCH); WRENCH.visible = false; }
const KIDS = [301, 302, 303, 304, 305, 306].map((sd, k) => makeBlock(randomLook(sd, { scale: 0.36, lines: false, beard: false, mustache: false, chain: undefined, coatLen: undefined, bag: undefined, hairStyle: ["pigtails", "short", "curls", "long", "bun", "afro"][k] }), TOWN));
for (const c of [...MEN, WA, WB, WA2, WB2, ...WALKW, DRIVER2, ...KIDS]) tagShadow(c);
