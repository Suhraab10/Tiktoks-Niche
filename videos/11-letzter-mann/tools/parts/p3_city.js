// ---------- Welt: bunte Kleinstadt-Hauptstraße mit Vorstadt dahinter, Riesenrad + Heißluftballons (Video 11) ----------
// Hauptstraße entlang x, Fahrbahn z ∈ [-6, 6], Gehwege bis |z| = 10.5, Häuserfronten bei z = ±10.5.
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
bloom.strength = 0.22; bloom.threshold = 0.92; bloom.radius = 0.4;
const CITY = new THREE.Scene(); CITY.environment = ENV; CITY.environmentIntensity = 0.42;
CITY.background = canvasTex(16, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#5f95d6"); g.addColorStop(0.55, "#a9cdf0"); g.addColorStop(1, "#f4dcc0"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
CITY.fog = new THREE.Fog("#d9e3ee", 70, 420);
const hemi = new THREE.HemisphereLight("#d6e8ff", "#7a6550", 0.55); CITY.add(hemi);
const sun = new THREE.DirectionalLight("#ffe7c8", 2.7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; CITY.add(sun, sun.target);
function sunAt(x, z, r = 26) { sun.target.position.set(x, 0, z); sun.position.set(x - 30, 46, z + 38); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = 160; c.updateProjectionMatrix(); }
const RND = mulberry32(1107);
// ---------- Texturen ----------
const asphalt = canvasTex(512, 512, (c, w, h) => { c.fillStyle = "#3b3d40"; c.fillRect(0, 0, w, h); const r = mulberry32(3); for (let i = 0; i < 9000; i++) { const g = 40 + r() * 40; c.fillStyle = `rgb(${g},${g},${g + 3})`; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } for (let i = 0; i < 14; i++) { c.strokeStyle = "rgba(20,20,22,.5)"; c.lineWidth = 1.5; c.beginPath(); let x = r() * w, y = r() * h; c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; c.lineTo(x, y); } c.stroke(); } }, [24, 2]);
const paving = canvasTex(512, 512, (c, w, h) => { const r = mulberry32(5); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const g = 178 + r() * 26; c.fillStyle = `rgb(${g},${g - 4},${g - 10})`; c.fillRect(x * 64 + 1, y * 64 + 1, 62, 62); } c.fillStyle = "rgba(0,0,0,.25)"; for (let i = 0; i <= 8; i++) { c.fillRect(i * 64 - 1, 0, 2, h); c.fillRect(0, i * 64 - 1, w, 2); } }, [80, 2.2]);
const ROAD = new THREE.Mesh(new THREE.PlaneGeometry(320, 12), new THREE.MeshStandardMaterial({ map: asphalt, roughness: 0.92 })); ROAD.rotation.x = -Math.PI / 2; ROAD.receiveShadow = true; CITY.add(ROAD);
for (const s of [1, -1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(320, 4.5), new THREE.MeshStandardMaterial({ map: paving, roughness: 0.85 })); sw.rotation.x = -Math.PI / 2; sw.position.set(0, 0.15, s * 8.25); sw.receiveShadow = true; CITY.add(sw);
  const curb = box(320, 0.16, 0.25, M("#b9b6b0", { roughness: 0.8 })); curb.position.set(0, 0.08, s * 6.1); curb.receiveShadow = true; CITY.add(curb); }
{ const lm = M("#f2f0e8", { roughness: 0.6 }); const ins = instancer(CITY); for (let x = -158; x < 160; x += 6) ins.add("ld", UBOX, lm, V(x, 0.01, 0), null, V(3, 0.02, 0.15));
  for (const z of [-5.4, 5.4]) ins.add("le", UBOX, lm, V(0, 0.01, z), null, V(320, 0.02, 0.12));
  for (let k = 0; k < 9; k++) for (const x0 of [30, 112]) ins.add("zebra", UBOX, lm, V(x0, 0.012, -4.8 + k * 1.2), null, V(4, 0.02, 0.6)); ins.flush(); }
// ---------- Fassaden ----------
const GABLE = (() => { const sh = new THREE.Shape(); sh.moveTo(-0.5, 0); sh.lineTo(0.5, 0); sh.lineTo(0, 1); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); g.rotateY(Math.PI / 2); return g; })(); // Dachprisma: First entlang x
const SHOPS = ["BÄCKEREI", "APOTHEKE", "CAFÉ LUNA", "KIOSK", "FRISEUR", "DÖNER", "BLUMEN", "BUCHLADEN", "MODE", "BANK", "SUPERMARKT", "ELEKTRO", "OPTIKER", "PIZZERIA", "SPORT", "SCHUHE"];
const WALLS = ["#f7a8b8", "#9fd8c8", "#a8c8f0", "#ffd36e", "#c9b0f0", "#ffb27a", "#b8e08a", "#f4f1ea", "#ff8f8f", "#8fd0f0", "#f0c8e0", "#e8d890"];
function facade(seed, w, h, wall, o = {}) {
  const r = mulberry32(seed), PX = 48, cw = Math.round(w * PX), chh = Math.round(h * PX);
  return canvasTex(cw, chh, (c, W2, H2) => {
    c.fillStyle = wall; c.fillRect(0, 0, W2, H2);
    for (let i = 0; i < 2400; i++) { c.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},${0.025 + r() * 0.03})`; c.fillRect(r() * W2, r() * H2, 2 + r() * 5, 2 + r() * 5); }
    if (o.brick) { c.fillStyle = "rgba(0,0,0,.12)"; for (let y = 0; y < H2; y += 6) { c.fillRect(0, y, W2, 1); for (let x = (y / 6) % 2 ? 0 : 7; x < W2; x += 14) c.fillRect(x, y, 1, 6); } }
    const floors = Math.floor((h - 4.5) / 3.3), cols = Math.max(2, Math.floor(w / 2.6)); const fw = W2 / cols;
    // Gesims-Linien
    c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(0, H2 - 4.4 * PX, W2, 6); c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(0, H2 - 4.4 * PX + 6, W2, 4);
    const frame = o.frame || "#f7f5f0", gl0 = ["#2c4766", "#36577a", "#253c58", "#41678d"];
    for (let f = 0; f < floors; f++) for (let k = 0; k < cols; k++) {
      if (o.skip && o.skip(f, k)) continue;
      const x = k * fw + fw * 0.22, y = H2 - (4.6 + (f + 1) * 3.3 - 0.75) * PX, ww = fw * 0.56, wh = 1.75 * PX;
      c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(x - 5, y - 5, ww + 10, wh + 12); c.fillStyle = frame; c.fillRect(x - 4, y - 4, ww + 8, wh + 8);
      const g = c.createLinearGradient(x, y, x + ww, y + wh); const gc = gl0[Math.floor(r() * 4)]; g.addColorStop(0, "#9fc3e0"); g.addColorStop(0.35, gc); g.addColorStop(1, "#1b2a3c"); c.fillStyle = g; c.fillRect(x, y, ww, wh);
      if (r() < 0.45) { c.fillStyle = ["#f3efe4", "#e9e2cf", "#d8c9b0"][Math.floor(r() * 3)]; const cu = r() * 0.4; c.fillRect(x, y, ww * cu, wh); c.fillRect(x + ww * (1 - cu * 0.8), y, ww * cu * 0.8, wh); }
      c.fillStyle = frame; c.fillRect(x + ww / 2 - 2, y, 4, wh); c.fillRect(x, y + wh * 0.32, ww, 3);
      c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(x - 8, y + wh + 6, ww + 16, 5); c.fillStyle = "#f2efe8"; c.fillRect(x - 8, y + wh + 4, ww + 16, 4);
    }
    // Erdgeschoss: Laden
    const gy = H2 - 4.2 * PX; c.fillStyle = o.shopCol || "#2d2f33"; c.fillRect(0, gy, W2, 4.2 * PX);
    const g2 = c.createLinearGradient(0, gy + PX, 0, H2); g2.addColorStop(0, "#5d7fa0"); g2.addColorStop(1, "#1d2733"); c.fillStyle = g2; c.fillRect(PX * 0.5, gy + 1.3 * PX, W2 - PX, 2.9 * PX);
    c.fillStyle = "rgba(255,240,210,.35)"; for (let k = 0; k < 6; k++) c.fillRect(PX + r() * (W2 - 3 * PX), gy + 2.7 * PX + r() * PX, PX * (0.4 + r()), PX * 0.25);
    c.fillStyle = "#1a1c20"; for (let x = PX * 0.5; x < W2; x += W2 / 4) c.fillRect(x, gy + 1.3 * PX, 5, 2.9 * PX);
    if (o.shop) { c.fillStyle = o.signBg || "#f4f1ea"; c.fillRect(PX * 0.4, gy + 0.2 * PX, W2 - PX * 0.8, 0.95 * PX); c.fillStyle = o.signFg || "#1c2a3a"; c.font = `bold ${Math.round(0.68 * PX)}px "Lilita One", sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(o.shop, W2 / 2, gy + 0.7 * PX); }
  });
}
const BLD = [];
function building(x0, x1, side, h, seed, o = {}) {
  const w = x1 - x0, d = o.d || 14, zf = side * 10.5, zc = side * (10.5 + d / 2);
  const wall = o.wall || WALLS[seed % WALLS.length];
  const tex = facade(seed, w, h, wall, { shop: o.shop === undefined ? SHOPS[seed % SHOPS.length] : o.shop, brick: o.brick ?? seed % 4 === 1, signBg: o.signBg, signFg: o.signFg, skip: o.skip, frame: o.frame });
  const sideM = new THREE.MeshStandardMaterial({ color: shadeC(wall, 0.92), roughness: 0.9 }); const front = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78, transparent: !!o.cut, alphaTest: o.cut ? 0.5 : 0 });
  if (o.cut) o.cut(tex);
  const mats = [sideM, sideM, M(shadeC(wall, 0.7)), sideM, side < 0 ? front : sideM, side > 0 ? front : sideM];
  let body;
  if (o.cut) { // Vorderfassade als eigene Fläche (mit Loch), Baukörper etwas dahinter
    body = new THREE.Group(); const fp = new THREE.Mesh(new THREE.PlaneGeometry(w, h), front); fp.position.set((x0 + x1) / 2, h / 2, zf); fp.rotation.y = side > 0 ? Math.PI : 0; fp.castShadow = fp.receiveShadow = true; body.add(fp);
    for (const [bx0, bx1, by0, by1, bz0, bz1] of o.mass) { const b = new THREE.Mesh(UBOX, sideM); b.scale.set(bx1 - bx0, by1 - by0, bz1 - bz0); b.position.set((bx0 + bx1) / 2, (by0 + by1) / 2, (bz0 + bz1) / 2); b.castShadow = b.receiveShadow = true; body.add(b); }
  } else { body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); body.position.set((x0 + x1) / 2, h / 2, zc); body.castShadow = body.receiveShadow = true; }
  CITY.add(body);
  const cor = box(w + 0.5, 0.55, 0.7, M(shadeC(wall, 1.08), { roughness: 0.7 })); cor.position.set((x0 + x1) / 2, h + 0.1, zf + side * 0.1); cor.castShadow = true; CITY.add(cor);
  const roofC = ["#c0392b", "#3d4450", "#7a3a2e", "#2e5a8a", "#5b3a30", "#33402f"][seed % 6];
  if (o.flat) { const roof = box(w, 0.3, d, M("#5b5652", { roughness: 0.9 })); roof.position.set((x0 + x1) / 2, h + 0.15, zc); CITY.add(roof); }
  else { const rh = Math.min(5, d * 0.38); const rf = new THREE.Mesh(GABLE, M(roofC, { roughness: 0.85 })); rf.scale.set(w + 0.6, rh, d + 0.6); rf.position.set((x0 + x1) / 2, h + 0.35, zc); rf.castShadow = rf.receiveShadow = true; CITY.add(rf);
    const gm = M(shadeC(wall, 0.96), { roughness: 0.9 }); for (const ex of [x0 + 0.02, x1 - 0.02]) { const gb = new THREE.Mesh(GABLE, gm); gb.scale.set(0.05, rh * 0.98, d * 0.98); gb.position.set(ex, h + 0.36, zc); CITY.add(gb); }
    const r = mulberry32(seed * 7); if (r() < 0.6) { const ch = box(0.8, 2.2, 0.8, M("#8a4a3a", { roughness: 0.9 })); ch.position.set(x0 + 2 + r() * (w - 4), h + rh * 0.6 + 0.6, zc + side * d * 0.15); ch.castShadow = true; CITY.add(ch); }
    if (r() < 0.7) { const dw = box(1.6, 1.4, 1.4, M(shadeC(wall, 1.02), { roughness: 0.8 })); dw.position.set(x0 + w * (0.3 + r() * 0.4), h + 0.9, zf + side * 1.6); CITY.add(dw); const dwg = box(1.0, 0.8, 0.05, M("#2c4766", { roughness: 0.1, metalness: 0.4 })); dwg.position.set(dw.position.x, h + 0.9, zf + side * 0.87); CITY.add(dwg); const dr = box(1.9, 0.12, 1.7, M(roofC)); dr.position.set(dw.position.x, h + 1.66, zf + side * 1.6); CITY.add(dr); } }
  // Balkone
  if (!o.noBalc && seed % 3 === 0) { const floors = Math.floor((h - 4.5) / 3.3); for (let f = 1; f < floors; f += 1) { const bx = (x0 + x1) / 2 + (f % 2 ? -1 : 1) * w * 0.22; const y = 4.6 + f * 3.3 - 0.75 - 0.15;
    const sl = box(2.6, 0.14, 1.1, M("#e8e6e0")); sl.position.set(bx, y, zf + side * 0.55); sl.castShadow = true; CITY.add(sl); const rl = box(2.6, 0.9, 0.05, M("#2a2c30", { metalness: 0.6, roughness: 0.4 })); rl.position.set(bx, y + 0.5, zf + side * 1.08); CITY.add(rl);
    if (f % 2 === 0) { const pl = sph(0.3, M("#4f8f3a")); pl.position.set(bx - 0.9, y + 0.35, zf + side * 0.7); CITY.add(pl); } } }
  // Markise
  if (!o.noAwn && seed % 2 === 0) { const aw = box(w - 1.2, 0.08, 1.6, M(["#c0392b", "#2e6e4e", "#264d7a", "#d07a1f"][seed % 4], { roughness: 0.8 })); aw.position.set((x0 + x1) / 2, 3.9, zf + side * 0.8); aw.rotation.x = side * 0.22; aw.castShadow = true; CITY.add(aw); }
  const B = { x0, x1, side, h, w, zf, body }; BLD.push(B); return B;
}
function shadeC(col, k) { return "#" + new THREE.Color(col).multiplyScalar(k).getHexString(); }
// Häuserzeilen (Lücken: Seitenstraßen bei x = 30 und 112); wo Bildschirme hängen, bleiben die Häuser hoch
const SCRSPOT = [{ side: 1, x0: 40, x1: 56, top: 18.5 }, { side: -1, x0: 69, x1: 83, top: 16 }, { side: 1, x0: 115, x1: 133, top: 21 }, { side: -1, x0: 15, x1: 25, top: 16 }];
const HOME_X = [-8, 8], HOTEL_X = [92, 108];
let sd = 1;
for (const side of [1, -1]) { let x = -160; while (x < 160) { const w = 10 + Math.floor(RND() * 8); if (x < 34 && x + w > 26) { x = 34; continue; } if (x < 116 && x + w > 108 && x + w > 108) { if (x < 116 && x + w > 108) { x = 116; continue; } }
    if (side > 0 && x < HOME_X[1] && x + w > HOME_X[0]) { x = HOME_X[1]; continue; } if (side < 0 && x < HOTEL_X[1] && x + w > HOTEL_X[0]) { x = HOTEL_X[1]; continue; }
    const scr = SCRSPOT.find((q) => q.side === side && x < q.x1 && x + w > q.x0); building(x, Math.min(x + w, 160), side, scr ? Math.max(scr.top, 11.3) : 8 + Math.floor(RND() * 2) * 3.3, sd++, scr ? { flat: true } : {}); x += w; } }
// Heimhaus des Helden (Nordseite): Fenster im 3. OG mit echtem Zimmer dahinter
const ROOMY = 4.6 + 2 * 3.3; // Fußboden des Zimmers (≈ 11.2)
const HOME = building(HOME_X[0], HOME_X[1], 1, 20.4, 501, { shop: "BLUMEN", noBalc: true, noAwn: true, d: 14, flat: true,
  skip: (f, k) => f === 2 && k === 2, cut: () => {},
  mass: [[-8, 8, 0, ROOMY, 10.6, 24.5], [-8, 8, ROOMY + 3.3, 20.4, 10.6, 24.5], [-8, -4, ROOMY, ROOMY + 3.3, 10.6, 24.5], [4, 8, ROOMY, ROOMY + 3.3, 10.6, 24.5], [-4, 4, ROOMY, ROOMY + 3.3, 16.2, 24.5]] });
// Loch in die Fassade (Fenster des Zimmers, Spalte 2 von 6, Etage 2)
{ const tex = HOME.body.children[0].material.map; const cv = tex.image; const c = cv.getContext("2d"); const PX = 48, cols = 6, fw = cv.width / cols, x = 2 * fw + fw * 0.12, ww = fw * 0.76, y = cv.height - (4.6 + 3 * 3.3 - 0.85) * PX, wh = 2.05 * PX;
  c.fillStyle = "#f7f5f0"; c.fillRect(x - 6, y - 6, ww + 12, wh + 12); c.clearRect(x, y, ww, wh); tex.needsUpdate = true;
  HOME.win = { x: HOME_X[0] + (x + ww / 2) / PX, y: 20.4 - (y + wh / 2) / PX, w: ww / PX, h: wh / PX }; }
// Hotel mit Glas-Lobby (Südseite)
const HOTEL = building(HOTEL_X[0], HOTEL_X[1], -1, 26.5, 777, { shop: "HOTEL ASTORIA", signBg: "#1c2a3a", signFg: "#f2d58a", noAwn: true, flat: true, cut: () => {},
  mass: [[92, 108, 4.2, 26.5, -24.5, -10.6], [92, 108, 0, 4.2, -24.5, -19], [92, 92.4, 0, 4.2, -19, -10.6], [107.6, 108, 0, 4.2, -19, -10.6]] });
{ const tex = HOTEL.body.children[0].material.map; const c = tex.image.getContext("2d"); const PX = 48; c.clearRect(PX * 0.5, tex.image.height - 2.9 * PX, tex.image.width - PX, 2.9 * PX); tex.needsUpdate = true; }
const LOBBY = new THREE.Group(); CITY.add(LOBBY);
{ const fl = new THREE.Mesh(new THREE.PlaneGeometry(15.2, 8.4), M("#d9d2c5", { roughness: 0.25, metalness: 0.1 })); fl.rotation.x = -Math.PI / 2; fl.position.set(100, 0.16, -14.8); fl.receiveShadow = true; LOBBY.add(fl);
  const desk = box(4.5, 1.1, 1.0, M("#6a4a33", { roughness: 0.5 }), 0.05); desk.position.set(103, 0.7, -17.6); LOBBY.add(desk); const sign = box(3.2, 0.5, 0.05, NEON("#f2d58a", 1.3)); sign.position.set(103, 2.6, -18.9); LOBBY.add(sign);
  for (const x of [95, 99, 105]) { const p = cyl(0.25, 0.25, 4.0, M("#efe9df")); p.position.set(x, 2.1, -14.5); LOBBY.add(p); }
  const plant = sph(0.6, M("#3f7f35")); plant.position.set(93.5, 1.0, -12); LOBBY.add(plant); const pot = cyl(0.4, 0.3, 0.6, M("#2b2b2b")); pot.position.set(93.5, 0.45, -12); LOBBY.add(pot);
  const lamp = new THREE.PointLight("#ffe3b0", 18, 14); lamp.position.set(100, 3.6, -14); LOBBY.add(lamp); }
// Glasfront + Schiebetür der Lobby
const GLASSM = new THREE.MeshPhysicalMaterial({ color: "#cfe6f2", roughness: 0.05, metalness: 0, transmission: 0, transparent: true, opacity: 0.22 });
for (const [x0, x1] of [[92.5, 98.4], [101.6, 107.5]]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 3.9), GLASSM); g.position.set((x0 + x1) / 2, 2.1, -10.6); CITY.add(g); }
const DOORL = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.0), GLASSM), DOORR = DOORL.clone(); for (const d of [DOORL, DOORR]) { d.position.set(100, 1.65, -10.62); CITY.add(d); }
const DOORF = box(3.4, 0.15, 0.15, M("#2a2c30", { metalness: 0.7, roughness: 0.3 })); DOORF.position.set(100, 3.2, -10.6); CITY.add(DOORF);
const LOCK = box(0.05, 0.3, 0.05, M("#e8c25a", { metalness: 0.9, roughness: 0.2 })); CITY.add(LOCK);
// ---------- Straßenmöbel ----------
function lampPost(x, z) { const s = Math.sign(z); const p = cyl(0.08, 0.11, 6.4, M("#2b2e33", { metalness: 0.5, roughness: 0.5 }), 10); p.position.set(x, 3.2, z); p.castShadow = true; CITY.add(p);
  const a = box(0.08, 0.08, 1.6, M("#2b2e33")); a.position.set(x, 6.3, z - s * 0.8); CITY.add(a); const hd = box(0.5, 0.18, 0.8, M("#3a3d42")); hd.position.set(x, 6.22, z - s * 1.5); CITY.add(hd); }
for (let x = -150; x <= 150; x += 18) { lampPost(x, 6.6); lampPost(x + 9, -6.6); }
const TREES = [];
function tree(x, z, s = 1, seed = 1) { const g = new THREE.Group(); g.position.set(x, 0.15, z); const r = mulberry32(seed); const tr = cyl(0.13 * s, 0.2 * s, 3.2 * s, M("#5b4433", { roughness: 0.95 }), 8); tr.position.y = 1.6 * s; tr.castShadow = true; g.add(tr);
  const lm = new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.26 + r() * 0.06, 0.45, 0.3 + r() * 0.08), roughness: 0.9 });
  for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((0.9 + r() * 0.6) * s, 1), lm); b.position.set((r() - 0.5) * 1.8 * s, (3.4 + r() * 1.6) * s, (r() - 0.5) * 1.8 * s); b.castShadow = true; g.add(b); }
  const pit = box(1.2, 0.04, 1.2, M("#4b3a2c")); pit.position.y = 0.02; g.add(pit); CITY.add(g); TREES.push(g); return g; }
for (let x = -146; x <= 150; x += 13) { if (Math.abs(x - 30) < 6 || Math.abs(x - 112) < 6) continue; tree(x + 3, 9.2, 0.95, x * 3 + 1); if (Math.abs(x - 100) > 8) tree(x - 2, -9.2, 0.95, x * 5 + 2); }
// Bank, Mülleimer, Bushaltestelle, Ampel
for (let x = -140; x <= 150; x += 26) { const bn = box(1.8, 0.08, 0.5, M("#7a5434", { roughness: 0.7 })); bn.position.set(x + 7, 0.62, 9.9); CITY.add(bn); const bb = box(1.8, 0.45, 0.06, M("#7a5434")); bb.position.set(x + 7, 0.95, 10.15); CITY.add(bb);
  const bin = cyl(0.25, 0.22, 0.85, M("#2f5d3a", { roughness: 0.6 }), 12); bin.position.set(x + 11, 0.58, 6.9); CITY.add(bin); }
function trafficLight(x, z) { const p = cyl(0.07, 0.07, 3.6, M("#2b2e33"), 8); p.position.set(x, 1.95, z); CITY.add(p); const hb = box(0.32, 0.9, 0.26, M("#1d1f22"), 0.04); hb.position.set(x, 3.9, z); CITY.add(hb);
  const ls = ["#ff3b2f", "#ffb020", "#36d16b"].map((c, k) => { const l = sph(0.09, new THREE.MeshBasicMaterial({ color: "#222" }), 12); l.position.set(x, 4.18 - k * 0.28, z + Math.sign(z || 1) * -0.14); CITY.add(l); l.userData.on = new THREE.Color(c).multiplyScalar(2.2); return l; }); return ls; }
const TLIGHTS = [trafficLight(26, 6.8), trafficLight(34, -6.8), trafficLight(108, 6.8), trafficLight(116, -6.8)];
function updateLights(t, blink) { for (const ls of TLIGHTS) ls.forEach((l, k) => { const on = blink ? k === 1 && Math.sin(t * 6) > 0 : k === 2; l.material.color.copy(on ? l.userData.on : new THREE.Color("#222")); }); }
// Bushaltestelle mit Werbeplakat
const BUSAD = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.2), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.4, emissive: "#ffffff", emissiveIntensity: 0.25 }));
{ const g = new THREE.Group(); g.position.set(62, 0.15, 9.6); const rf = box(4.2, 0.12, 1.6, M("#2b2e33", { metalness: 0.5 })); rf.position.set(0, 2.6, -0.3); g.add(rf); for (const x of [-2, 2]) { const p = box(0.1, 2.6, 0.1, M("#2b2e33")); p.position.set(x, 1.3, 0.3); g.add(p); }
  const back = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.3), GLASSM); back.position.set(0, 1.35, 0.35); back.rotation.y = Math.PI; g.add(back); BUSAD.position.set(1.2, 1.35, 0.32); BUSAD.rotation.y = Math.PI; g.add(BUSAD);
  const bn = box(2.2, 0.08, 0.45, M("#9aa0a6", { metalness: 0.6 })); bn.position.set(-0.6, 0.5, 0.1); g.add(bn); CITY.add(g); }
// Zeitungen, die über die leere Straße wehen
const PAPERS = []; for (let k = 0; k < 6; k++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.3), new THREE.MeshStandardMaterial({ color: "#efece4", side: THREE.DoubleSide, roughness: 0.9 })); p.castShadow = true; CITY.add(p); PAPERS.push(p); }
function updatePapers(t, on) { PAPERS.forEach((p, k) => { p.visible = on; if (!on) return; const u = t * (1.6 + k * 0.3) + k * 7; p.position.set(((u * 2.2 + k * 9) % 40) - 12 + k * 3, 0.2 + Math.abs(Math.sin(u * 1.7)) * 0.5, -3 + k * 1.3 + Math.sin(u) * 0.8); p.rotation.set(u * 1.3, u * 0.7, u * 2.1); }); }
// ---------- Autos ----------
function makeCar(col, seed) { const g = new THREE.Group(); const pm = new THREE.MeshPhysicalMaterial({ color: col, metalness: 0.55, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 });
  const body = box(1.85, 0.62, 4.3, pm, 0.22); body.position.y = 0.62; g.add(body); const hood = box(1.75, 0.2, 1.3, pm, 0.1); hood.position.set(0, 0.95, 1.35); g.add(hood);
  const glass = new THREE.MeshPhysicalMaterial({ color: "#1d2733", roughness: 0.05, metalness: 0.6 }); const cab = box(1.62, 0.6, 2.1, glass, 0.22); cab.position.set(0, 1.18, -0.25); g.add(cab); const top = box(1.5, 0.08, 1.7, pm, 0.04); top.position.set(0, 1.5, -0.3); g.add(top);
  const tire = M("#141414", { roughness: 0.85 }), rim = M("#c9ccd0", { metalness: 0.9, roughness: 0.25 });
  for (const [x, z] of [[-0.86, 1.35], [0.86, 1.35], [-0.86, -1.35], [0.86, -1.35]]) { const w = cyl(0.34, 0.34, 0.24, tire, 18); w.rotation.z = Math.PI / 2; w.position.set(x, 0.34, z); g.add(w); const rm = cyl(0.2, 0.2, 0.25, rim, 12); rm.rotation.z = Math.PI / 2; rm.position.set(x * 1.01, 0.34, z); g.add(rm); }
  for (const x of [-0.6, 0.6]) { const l = box(0.4, 0.12, 0.05, NEON("#fff6dc", 1.1)); l.position.set(x, 0.78, 2.15); g.add(l); const tl = box(0.4, 0.1, 0.05, NEON("#ff2a2a", 0.9)); tl.position.set(x, 0.8, -2.15); g.add(tl); }
  const plate = box(0.5, 0.12, 0.02, M("#f4f4f4")); plate.position.set(0, 0.45, 2.16); g.add(plate);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); CITY.add(g); return g; }
const CARCOL = ["#1f3b63", "#b8bcc2", "#2a2a2c", "#8c1c1c", "#f2f2f0", "#3d5a40", "#5e6b78", "#c46a1c"];
const PARKED = []; { const r = mulberry32(77); for (let x = -150; x < 150; x += 7 + r() * 6) { if (Math.abs(x - 30) < 7 || Math.abs(x - 112) < 7 || Math.abs(x - 62) < 4) continue; const s = r() > 0.5 ? 1 : -1; const c = makeCar(CARCOL[Math.floor(r() * CARCOL.length)]); c.position.set(x, 0, s * 4.7); c.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2; PARKED.push(c); } }
// ---------- Riesige Bildschirme (Nachrichten) ----------
const SCREENS = [];
function screenAt(x, y, z, w, h, ry) { const fr = box(w + 0.4, h + 0.4, 0.3, M("#141518", { metalness: 0.6, roughness: 0.4 })); fr.position.set(x, y, z); fr.rotation.y = ry; CITY.add(fr);
  const m = new THREE.MeshBasicMaterial({ color: "#0c0d10", toneMapped: false }); const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); s.position.set(x, y, z); s.rotation.y = ry; s.translateZ(0.16); CITY.add(s); SCREENS.push({ mesh: s, m, w, h }); return s; }
screenAt(48, 14, 10.4, 14, 8, Math.PI); screenAt(76, 12, -10.4, 12, 7, 0); screenAt(124, 16, 10.4, 16, 9, Math.PI); screenAt(150, 18.5, 0, 20, 11, -Math.PI / 2); screenAt(20, 13, -10.4, 9, 5.5, 0);
for (const z of [-9, 9]) { const leg = box(0.7, 13, 0.7, M("#2b2e33", { metalness: 0.5, roughness: 0.4 })); leg.position.set(150.3, 6.5, z); leg.castShadow = true; CITY.add(leg); }
// ---------- Hubschrauber ----------
const HELI = new THREE.Group(); CITY.add(HELI);
{ const pm = new THREE.MeshPhysicalMaterial({ color: "#e8eaee", metalness: 0.4, roughness: 0.3, clearcoat: 1 }); const body = new THREE.Mesh(new THREE.SphereGeometry(1.4, 24, 16), pm); body.scale.set(1, 0.95, 1.7); HELI.add(body);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshPhysicalMaterial({ color: "#1b2a3a", roughness: 0.05, metalness: 0.7 })); glass.rotation.x = Math.PI / 2 - 0.3; glass.position.set(0, 0.25, 1.1); HELI.add(glass);
  const tail = cyl(0.18, 0.4, 5.2, pm, 12); tail.rotation.x = Math.PI / 2; tail.position.set(0, 0.35, -4.2); HELI.add(tail); const fin = box(0.1, 1.2, 0.8, M("#c0392b")); fin.position.set(0, 1.0, -6.6); HELI.add(fin);
  const stripe = box(2.86, 0.3, 3.4, M("#c0392b", { roughness: 0.4 })); stripe.position.y = -0.3; stripe.scale.set(0.99, 1, 1); HELI.add(stripe);
  for (const x of [-0.9, 0.9]) { const sk = box(0.08, 0.08, 3.4, M("#333")); sk.position.set(x, -1.55, 0); HELI.add(sk); for (const z of [-0.8, 0.8]) { const st = box(0.06, 0.45, 0.06, M("#333")); st.position.set(x * 0.85, -1.3, z); HELI.add(st); } }
  const mast = cyl(0.1, 0.1, 0.5, M("#333")); mast.position.y = 1.5; HELI.add(mast); const rot = new THREE.Group(); rot.position.y = 1.75; HELI.add(rot); HELI.userData.rot = rot;
  for (let k = 0; k < 4; k++) { const b = box(5.2, 0.04, 0.28, M("#1a1a1a")); b.position.x = 2.6; const p = new THREE.Group(); p.rotation.y = k * Math.PI / 2; p.add(b); rot.add(p); }
  const blur = new THREE.Mesh(new THREE.CircleGeometry(5.3, 40), new THREE.MeshBasicMaterial({ color: "#222", transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false })); blur.rotation.x = -Math.PI / 2; rot.add(blur);
  const tr = new THREE.Group(); tr.position.set(0.2, 1.0, -6.6); HELI.add(tr); HELI.userData.tr = tr; for (let k = 0; k < 2; k++) { const b = box(0.04, 1.3, 0.12, M("#1a1a1a")); b.rotation.x = k * Math.PI / 2; tr.add(b); }
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.45), new THREE.MeshBasicMaterial({ map: canvasTex(256, 64, (c) => { c.fillStyle = "#c0392b"; c.fillRect(0, 0, 256, 64); c.fillStyle = "#fff"; c.font = 'bold 44px "Lilita One"'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("NEWS 24", 128, 34); }), transparent: true }));
  for (const s of [1, -1]) { const l = lbl.clone(); l.position.set(s * 1.42, 0.1, -0.4); l.rotation.y = s * Math.PI / 2; HELI.add(l); }
  const cone = new THREE.Mesh(new THREE.ConeGeometry(4.5, 22, 32, 1, true), new THREE.MeshBasicMaterial({ color: "#fff6dc", transparent: true, opacity: 0.09, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); cone.position.y = -11.5; HELI.add(cone); HELI.userData.cone = cone;
  HELI.traverse((o) => { if (o.isMesh && o !== cone) o.castShadow = true; }); }
function heliAt(t, p, yaw) { HELI.position.copy(p); HELI.rotation.set(0.12 + Math.sin(t * 0.9) * 0.03, yaw, Math.sin(t * 0.7) * 0.05); HELI.userData.rot.rotation.y = t * 31; HELI.userData.tr.rotation.x = t * 45; }
// ---------- Schlafzimmer (hinter dem Fenster im Heimhaus) ----------
const ROOM = new THREE.Group(); CITY.add(ROOM);
{ const y0 = ROOMY, wallM = M("#e8e1d4", { roughness: 0.9 }), floorM = M("#9b7350", { roughness: 0.6 });
  const fl = box(8, 0.1, 5.6, floorM); fl.position.set(0, y0 + 0.05, 13.4); fl.receiveShadow = true; ROOM.add(fl); const ce = box(8, 0.1, 5.6, wallM); ce.position.set(0, y0 + 3.25, 13.4); ROOM.add(ce);
  for (const x of [-3.95, 3.95]) { const w = box(0.1, 3.3, 5.6, wallM); w.position.set(x, y0 + 1.65, 13.4); w.receiveShadow = true; ROOM.add(w); } const bw = box(8, 3.3, 0.1, wallM); bw.position.set(0, y0 + 1.65, 16.15); ROOM.add(bw);
  const bed = box(2.0, 0.5, 2.4, M("#f1f1f1", { roughness: 0.95 }), 0.12); bed.position.set(-2.4, y0 + 0.45, 14.6); bed.castShadow = true; ROOM.add(bed); const blanket = box(2.05, 0.18, 1.6, M("#3b5f8f", { roughness: 0.95 }), 0.08); blanket.position.set(-2.4, y0 + 0.75, 14.2); blanket.rotation.z = 0.05; ROOM.add(blanket);
  const pillow = box(1.2, 0.2, 0.5, M("#fafafa"), 0.1); pillow.position.set(-2.4, y0 + 0.8, 15.5); ROOM.add(pillow); const hb = box(2.1, 1.2, 0.12, M("#6b4a33")); hb.position.set(-2.4, y0 + 0.8, 15.9); ROOM.add(hb);
  const ns = box(0.6, 0.6, 0.5, M("#6b4a33"), 0.03); ns.position.set(-0.9, y0 + 0.35, 15.6); ROOM.add(ns);
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.5), new THREE.MeshStandardMaterial({ map: canvasTex(220, 300, (c) => { const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, "#111"); g.addColorStop(1, "#3a1a5a"); c.fillStyle = g; c.fillRect(0, 0, 220, 300); c.fillStyle = "#ff4fa3"; c.font = 'bold 40px "Lilita One"'; c.textAlign = "center"; c.fillText("GAMING", 110, 60); c.fillStyle = "#4fd1ff"; c.beginPath(); c.arc(110, 170, 60, 0, 7); c.fill(); }) })); poster.position.set(1.8, y0 + 1.9, 16.08); poster.rotation.y = Math.PI; ROOM.add(poster);
  const desk = box(1.6, 0.08, 0.7, M("#d8d2c8")); desk.position.set(2.6, y0 + 0.78, 15.6); ROOM.add(desk); const mon = box(0.9, 0.55, 0.05, M("#111")); mon.position.set(2.6, y0 + 1.15, 15.85); ROOM.add(mon);
  const rl = new THREE.PointLight("#ffe2c0", 9, 9); rl.position.set(0, y0 + 2.9, 14); ROOM.add(rl); }
// Wecker (Nahaufnahme): Ziffern als Canvas
const CLOCKC = document.createElement("canvas"); CLOCKC.width = 256; CLOCKC.height = 96; const CLOCKT = new THREE.CanvasTexture(CLOCKC);
const CLOCK = new THREE.Group(); { const b = box(0.36, 0.16, 0.12, M("#1a1a1c", { roughness: 0.4 }), 0.03); CLOCK.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.11), new THREE.MeshBasicMaterial({ map: CLOCKT, toneMapped: false })); s.position.z = -0.062; s.rotation.y = Math.PI; CLOCK.add(s); CLOCK.position.set(-0.9, ROOMY + 0.73, 15.55); ROOM.add(CLOCK); }
function drawClock(on) { const c = CLOCKC.getContext("2d"); c.fillStyle = "#050505"; c.fillRect(0, 0, 256, 96); c.fillStyle = on ? "#ff3030" : "#5a0f0f"; c.font = 'bold 78px monospace'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("07:00", 128, 52); CLOCKT.needsUpdate = true; }
drawClock(true);
// ---------- Versteck: Abstellkammer (unter der Stadt, y = -200) ----------
const HIDE = new THREE.Group(); HIDE.position.set(0, -200, 0); CITY.add(HIDE);
const BULB = new THREE.Group(); const BULBL = new THREE.PointLight("#ffcf8a", 7, 7, 1.6); BULBL.castShadow = true; BULBL.shadow.mapSize.set(1024, 1024);
{ const wm = M("#6d665c", { roughness: 0.95 }); const fl = box(3.6, 0.1, 3.2, M("#4a4038", { roughness: 0.95 })); fl.receiveShadow = true; HIDE.add(fl);
  for (const [x, z, w, d] of [[-1.8, 0, 0.1, 3.2], [1.8, 0, 0.1, 3.2], [0, -1.6, 3.6, 0.1], [0, 1.6, 3.6, 0.1]]) { const wl = box(w, 2.8, d, wm); wl.position.set(x, 1.4, z); wl.receiveShadow = true; HIDE.add(wl); } const ce = box(3.6, 0.1, 3.2, wm); ce.position.y = 2.8; HIDE.add(ce);
  const shelf = box(1.4, 0.05, 0.4, M("#7a5a3a")); for (const y of [0.9, 1.5, 2.1]) { const s = shelf.clone(); s.position.set(-1.0, y, -1.38); HIDE.add(s); }
  for (let k = 0; k < 6; k++) { const b = box(0.2, 0.3, 0.2, M(["#d33", "#36c", "#fc3", "#3a3", "#eee", "#a5f"][k], { roughness: 0.5 })); b.position.set(-1.5 + (k % 3) * 0.4, 1.08 + Math.floor(k / 3) * 0.6, -1.38); HIDE.add(b); }
  const mop = cyl(0.025, 0.025, 1.5, M("#a07a4a")); mop.position.set(1.45, 0.8, -1.3); mop.rotation.z = 0.15; HIDE.add(mop); const mh = box(0.3, 0.12, 0.3, M("#ddd")); mh.position.set(1.36, 0.1, -1.3); HIDE.add(mh);
  const bucket = cyl(0.22, 0.18, 0.35, M("#2a6ecf", { roughness: 0.5 })); bucket.position.set(1.2, 0.22, -0.9); HIDE.add(bucket);
  for (let k = 0; k < 4; k++) { const p = box(0.45, 0.06, 0.45, M("#c8a678", { roughness: 0.9 })); p.position.set(0.7 + (k % 2) * 0.15, 0.08 + k * 0.065, 0.6 - k * 0.05); p.rotation.y = k * 0.3; HIDE.add(p); }
  // Strichliste (3 Tage) an der Wand
  for (let k = 0; k < 3; k++) { const s = box(0.05, 0.42, 0.02, M("#f6f3ea")); s.position.set(0.85 + k * 0.14, 1.45, -1.53); s.rotation.z = (k - 1) * 0.06; HIDE.add(s); }
  const door = box(0.95, 2.1, 0.06, M("#5a4636", { roughness: 0.8 })); door.position.set(0, 1.05, 1.56); HIDE.add(door); const gap = box(0.95, 0.04, 0.02, NEON("#ffe9c0", 1.4)); gap.position.set(0, 0.03, 1.52); HIDE.add(gap); HIDE.userData.gap = gap; HIDE.userData.door = door;
  const cord = box(0.01, 0.6, 0.01, M("#111")); cord.position.y = -0.3; BULB.add(cord); const bb = sph(0.06, NEON("#ffd9a0", 2.2), 12); bb.position.y = -0.62; BULB.add(bb); BULBL.position.y = -0.65; BULB.add(BULBL); BULB.position.set(0, 2.75, 0); HIDE.add(BULB);
  const hl = new THREE.HemisphereLight("#6b5a48", "#201812", 0.25); hl.position.y = 2; HIDE.add(hl); }
// ---------- Vorstadt hinter der Hauptstraße (bunte Einfamilienhäuser, Gärten, Bäume) ----------
{ const grass = new THREE.Mesh(new THREE.PlaneGeometry(900, 700), new THREE.MeshStandardMaterial({ color: "#6fae4a", roughness: 0.95 })); grass.rotation.x = -Math.PI / 2; grass.position.set(20, -0.03, 0); grass.receiveShadow = true; CITY.add(grass);
  for (const x0 of [30, 112]) { const sr = new THREE.Mesh(new THREE.PlaneGeometry(8, 300), new THREE.MeshStandardMaterial({ map: asphalt, roughness: 0.92 })); sr.rotation.x = -Math.PI / 2; sr.position.set(x0, -0.01, 0); CITY.add(sr); }
  const ins = instancer(CITY), r = mulberry32(4711); const HC = ["#f7a8b8", "#9fd8c8", "#a8c8f0", "#ffd36e", "#c9b0f0", "#ffb27a", "#b8e08a", "#f4f1ea", "#8fd0f0", "#f0c8e0"], RC = ["#c0392b", "#3d4450", "#7a3a2e", "#2e5a8a", "#5b3a30", "#33402f"];
  const wallM = new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.85 }), roofM = new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.85 }), winM = M("#2c4766", { roughness: 0.15, metalness: 0.4 }), trimM = M("#f7f5f0"), doorM = new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.6 });
  const leafM = new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.9 }), LEAF = new THREE.IcosahedronGeometry(1, 1), TRUNK = new THREE.CylinderGeometry(0.7, 1, 1, 8);
  for (const side of [1, -1]) for (let row = 0; row < 4; row++) { const z = side * (34 + row * 22); for (let x = -180; x < 175; x += 15 + r() * 4) {
    if (Math.abs(x - 30) < 9 || Math.abs(x - 112) < 9) continue; if (x > 150 && side < 0 && row < 3) continue;
    const w = 8 + r() * 3, h = 4.2 + (r() < 0.4 ? 3 : 0), d = 7 + r() * 2, ry = side > 0 ? Math.PI : 0, fz = z - side * d / 2;
    ins.add("hw", UBOX, wallM, V(x, h / 2, z), QY(0), V(w, h, d), HC[Math.floor(r() * HC.length)]);
    ins.add("hr", GABLE, roofM, V(x, h, z), QY(0), V(w + 0.8, 2.6, d + 0.8), RC[Math.floor(r() * RC.length)]);
    for (const wx of [-w * 0.28, w * 0.28]) { ins.add("hwin", UBOX, winM, V(x + wx, h * 0.6, fz - side * 0.03), null, V(1.3, 1.2, 0.1)); ins.add("htr", UBOX, trimM, V(x + wx, h * 0.6, fz - side * 0.01), null, V(1.5, 1.4, 0.06)); }
    ins.add("hd", UBOX, doorM, V(x, 1.0, fz - side * 0.03), null, V(1.0, 2.0, 0.1), ["#c0392b", "#2e5a8a", "#2f6a2c", "#f4f1ea", "#ffd36e"][Math.floor(r() * 5)]);
    ins.add("hdw", UBOX, M("#9b978f", { roughness: 0.95 }), V(x + w * 0.35, 0.0, fz - side * 4), null, V(3, 0.04, 8));
    for (let k = 0; k < 2; k++) { const tx = x + (r() - 0.5) * 12, tz = z - side * (6.5 + r() * 3), s = 0.8 + r() * 0.6; ins.add("tt", TRUNK, M("#5b4433"), V(tx, 1.2 * s, tz), null, V(0.25 * s, 2.4 * s, 0.25 * s));
      ins.add("tl", LEAF, leafM, V(tx, 3.2 * s, tz), null, V(1.8 * s, 1.6 * s, 1.8 * s), ["#3d7a34", "#4a8a3a", "#2f6a2c", "#5a9440"][Math.floor(r() * 4)]); } } }
  const ims = ins.flush(); for (const k in ims) { ims[k].castShadow = true; ims[k].receiveShadow = true; } }
// ---------- Riesenrad am Ende der Straße (dreht sich langsam) ----------
const WHEEL = new THREE.Group(); WHEEL.position.set(205, 0, -26); CITY.add(WHEEL);
const WROT = new THREE.Group(); WROT.position.y = 36; WHEEL.add(WROT); const WGOND = [];
{ const R = 31, steel = M("#f4f2ee", { metalness: 0.3, roughness: 0.4 }), red = M("#d8343f", { metalness: 0.2, roughness: 0.45 });
  for (const z of [-2.2, 2.2]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.35, 8, 96), red); rim.position.z = z; WROT.add(rim); const rim2 = new THREE.Mesh(new THREE.TorusGeometry(R * 0.55, 0.22, 8, 64), steel); rim2.position.z = z; WROT.add(rim2);
    for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; const sp = box(0.22, R, 0.22, steel); sp.position.set(Math.cos(a) * R / 2, Math.sin(a) * R / 2, z); sp.rotation.z = a - Math.PI / 2; WROT.add(sp); } }
  const hub = cyl(1.6, 1.6, 5.4, red, 20); hub.rotation.x = Math.PI / 2; WROT.add(hub);
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.28, 8, 6), NEON("#ffe9a8", 1.6), 96 * 2); let bi = 0; const m4 = new THREE.Matrix4();
  for (const z of [-2.5, 2.5]) for (let k = 0; k < 96; k++) { const a = (k / 96) * Math.PI * 2; m4.makeTranslation(Math.cos(a) * R, Math.sin(a) * R, z); bulbs.setMatrixAt(bi++, m4); } WROT.add(bulbs);
  const GC = ["#ffd23a", "#3a9bff", "#ff5c8a", "#4fd17a", "#b07aff", "#ff8a2a"];
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; const piv = new THREE.Group(); piv.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); WROT.add(piv);
    const gm = M(GC[k % GC.length], { roughness: 0.4 }); const cab = box(3.0, 2.4, 3.4, gm, 0.4); cab.position.y = -2.4; piv.add(cab); const rf = box(3.4, 0.35, 3.8, M("#f4f2ee"), 0.15); rf.position.y = -1.0; piv.add(rf);
    const win = box(3.05, 0.9, 3.45, M("#1b2a3c", { roughness: 0.1, metalness: 0.5 }), 0.1); win.position.y = -2.0; piv.add(win); const rod = box(0.15, 1.2, 0.15, steel); rod.position.y = -0.5; piv.add(rod); WGOND.push(piv); }
  for (const z of [-4.5, 4.5]) for (const s of [-1, 1]) { const len = Math.hypot(18, 36); const leg = box(0.9, len, 0.9, steel); leg.position.set(s * 9, 18, z); leg.rotation.z = -s * Math.atan2(18, 36); WHEEL.add(leg); }
  const base = box(26, 1.2, 14, M("#3a3d42")); base.position.y = 0.6; WHEEL.add(base);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.2), new THREE.MeshBasicMaterial({ map: canvasTex(512, 116, (c) => { c.fillStyle = "#d8343f"; c.fillRect(0, 0, 512, 116); c.fillStyle = "#ffe14a"; c.font = 'bold 80px "Lilita One"'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("RIESENRAD", 256, 62); }), toneMapped: false })); sg.position.set(0, 3.6, 7.2); WHEEL.add(sg);
  WHEEL.rotation.y = -Math.PI / 2 + 0.35; WHEEL.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
// ---------- Heißluftballons ----------
const BALLOONS = [];
{ const bt = (a, b) => canvasTex(256, 256, (c, w, h) => { for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? a : b; c.fillRect((k * w) / 8, 0, w / 8 + 1, h); } c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(0, h * 0.45, w, h * 0.06); });
  [[60, 58, -85, "#ff4f5a", "#ffd23a"], [-40, 72, 70, "#3a9bff", "#ffffff"], [140, 50, 60, "#4fd17a", "#ff8a2a"], [10, 88, -150, "#b07aff", "#ffe14a"]].forEach(([x, y, z, a, b], i) => {
    const g = new THREE.Group(); const env = new THREE.Mesh(new THREE.SphereGeometry(7, 32, 24), new THREE.MeshStandardMaterial({ map: bt(a, b), roughness: 0.6 })); env.scale.set(1, 1.18, 1); g.add(env);
    const neck = cyl(3.2, 1.6, 4, new THREE.MeshStandardMaterial({ map: bt(a, b), roughness: 0.6 }), 16); neck.position.y = -8.8; g.add(neck);
    const bas = box(2.4, 1.8, 2.4, M("#8a5a2a", { roughness: 0.9 }), 0.15); bas.position.y = -14.5; g.add(bas); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const rp = box(0.06, 4.2, 0.06, M("#3a2a1a")); rp.position.set(sx * 1.3, -12, sz * 1.3); g.add(rp); }
    g.position.set(x, y, z); g.userData = { x, y, z, ph: i * 1.7 }; CITY.add(g); BALLOONS.push(g); }); }
function updateFun(t) { WROT.rotation.z = t * 0.06; WGOND.forEach((p) => (p.rotation.z = -WROT.rotation.z)); BALLOONS.forEach((b) => { const u = b.userData; b.position.set(u.x + t * 0.35, u.y + Math.sin(t * 0.4 + u.ph) * 1.2, u.z); b.rotation.y = t * 0.05 + u.ph; }); }
