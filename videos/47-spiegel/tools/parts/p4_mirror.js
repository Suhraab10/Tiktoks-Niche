// =====================================================================
// Video 47 „Spiegel“: Nach 22 Uhr darf niemand in den Spiegel schauen.
// Nachtstadt, Kinderzimmer mit echtem Spiegel-Raum (gespiegelte Kopie hinter dem Glas), Küche, Figuren mit Strähnen-Haar.
// =====================================================================
[MYPL, MYSTAT.root, MEDAL, HAMMER, PAD, CHECK, FLOWERS, PLATE, STACK, BOOK, OPENBOOK, CRIB, RAIN, DINO, SCOREM].forEach((o) => { if (o) o.visible = false; });
CHUNKS.forEach((k) => (k.m.visible = false)); BILLS.forEach((b) => (b.visible = false));
const UGY = -200;
// ---------- Haar: Strähnen-Büschel (InstancedMesh im Kopfraum, Radius 1) ----------
// Eine Strähne: flaches, spitz zulaufendes Band, das sich an die Kopfkugel anschmiegt; Ansatz dunkler, Spitze heller.
const LOCKG = (() => { const g = new THREE.CylinderGeometry(0.5, 0.5, 1, 7, 12); g.translate(0, 0.5, 0); const P = g.attributes.position, col = [];
  for (let i = 0; i < P.count; i++) { const y = P.getY(i), k = 1 - y * 0.85; P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k * 0.07 - 0.2 * y * y); const c = 0.55 + 0.6 * y; col.push(c, c, c); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; })();
function addStrands(c, { n = 420, len = 0.45, part = 0.3, fringe = 1, back = 1, ymin = 0.2, seed = 1, col } = {}) {
  const base = new THREE.Color(col || c.o.hair), rnd = mulberry32(seed), m4 = new THREE.Matrix4();
  const mat = new THREE.MeshStandardMaterial({ color: "#ffffff", vertexColors: true, roughness: 0.48, metalness: 0.05, side: THREE.DoubleSide });
  const layers = [[Math.round(n * 0.5), 0.15, 0.27, 1.25], [Math.round(n * 1.6), 0.03, 0.05, 1.05]];   // [Anzahl, Breite min, max, Länge] – erst breite Büschel, dann feine Strähnen
  const im = new THREE.InstancedMesh(LOCKG, mat, layers[0][0] + layers[1][0]); let k = 0;
  for (const [cnt, w0, w1, lk] of layers) for (let j = 0, guard = 0; j < cnt && guard < 40000; guard++) {
    const a = rnd() * Math.PI * 2, y = ymin + rnd() * (1 - ymin), rr = Math.sqrt(1 - y * y); const p = V(Math.sin(a) * rr, y, Math.cos(a) * rr);
    if (p.z > 0.35 && p.y < 0.7) continue;   // Gesicht frei lassen
    const side = Math.sign(p.x - part) || 1; let d = V(side * 0.9, -0.65, -0.35 * back); let L = len * lk * (0.75 + rnd() * 0.5);
    if (fringe && p.z > 0.25 && p.y > 0.62) { d = V(side * fringe, -0.3, 0.45); L *= 0.6; }
    d.add(V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.25)); d.addScaledVector(p, -d.dot(p)).normalize();
    const X = new THREE.Vector3().crossVectors(d, p).normalize(), W = w0 + rnd() * (w1 - w0);
    m4.makeBasis(X.multiplyScalar(W), d.clone().multiplyScalar(L), p.clone().multiplyScalar(2.5 * L * L * (0.2 + rnd() * 0.35) + 0.14)); m4.setPosition(p.clone().multiplyScalar(1.03 + rnd() * 0.05));
    im.setMatrixAt(k, m4); im.setColorAt(k, base.clone().offsetHSL((rnd() - 0.5) * 0.02, 0, (rnd() - 0.5) * 0.12)); k++; j++;
  }
  im.count = k; im.castShadow = true; c.HG.add(im); return im;
}
const hairPart = (c, g, m, x, y, z) => { const o = mm(g, m, x, y, z); c.HG.add(o); return o; };
function braids(c, col, tie) { const hm = M(col, { roughness: 0.6 }), tm = M(tie, { roughness: 0.4 });
  for (const s of [-1, 1]) { const t = hairPart(c, geo("tie", () => new THREE.TorusGeometry(0.17, 0.06, 8, 16)), tm, s * 1.02, -0.08, -0.32); t.rotation.set(0.4, 0, s * 0.9);
    for (let i = 0; i < 5; i++) { const b = hairPart(c, ell(0.17 - i * 0.012, 0.15, 0.17 - i * 0.012, 14), hm, s * (1.1 + i * 0.06), -0.28 - i * 0.24, -0.36 - i * 0.03); b.rotation.z = s * (i % 2 ? 0.35 : -0.35); } } }
function bow(c, side, col) { const bm = M(col, { roughness: 0.35 }); const g = new THREE.Group(); g.position.set(side * 0.66, 0.7, 0.5); g.rotation.set(-0.5, side * 0.6, side * -0.5); c.HG.add(g);
  for (const s of [-1, 1]) { const w = mm(ell(0.2, 0.13, 0.07, 14), bm, s * 0.17, 0, 0); w.rotation.z = s * 0.35; g.add(w); } g.add(mm(ell(0.07, 0.07, 0.07, 10), M("#ffe14a"), 0, 0, 0.03)); return g; }
// ---------- Figuren ----------
const mk = (o) => tagShadow(makeBlock(o, TOWN));
const ICH_O = { seed: 610, top: "#2f8f6a", pants: "#2c3446", shoe: "#f4f2ee", skin: "#f2c9a0", hair: "#4a2c18", hairStyle: "short", strands: 1, print: 0, scale: 0.56 };
const ICH = mk(ICH_O); addStrands(ICH, { n: 520, len: 0.5, part: 0.35, fringe: 0.9, seed: 11 });
const DOUBLE = mk({ ...ICH_O }); addStrands(DOUBLE, { n: 520, len: 0.5, part: 0.35, fringe: 0.9, seed: 11 });
const LEA_O = { seed: 620, top: "#ff9cc8", pants: "#b98cff", shoe: "#f6d2b0", skin: "#f6d2b0", hair: "#e0b45a", hairStyle: "short", strands: 1, print: "star", printCol: "#ffffff", scale: 0.4 };
function makeLea(fake) { const c = mk(fake ? { ...LEA_O, skin: "#eadcd6", shoe: "#eadcd6" } : LEA_O); addStrands(c, { n: 460, len: 0.42, part: 0.0, fringe: 0.6, back: 1.4, seed: 21 }); braids(c, "#d4a64e", "#ff3d7f"); bow(c, -1, "#e2232b");
  if (fake) { c.mir = true; c.noBlink = true; const em = M("#4a0005", { emissive: "#ff1428", emissiveIntensity: 1.1, roughness: 0.25 }), hm = M("#ffd6d6", { emissive: "#ff7070", emissiveIntensity: 1.2 });   // rote Augen
    c.eyes.forEach(({ e, p }) => { e.material = em; p.material = hm; }); }
  return c; }
const LEA = makeLea(true);   // die falsche Lea: seitenverkehrt, blass, rote Augen, blinzelt nie
const LEAM = makeLea(true);  // ihr Spiegelbild (in der Spiegelwelt)
const LEAR = makeLea();                  // die echte Lea (im Spiegel gefangen)
const MAMA = mk({ seed: 630, top: "#7a4ac0", pants: "#3a3048", coatLen: 1.2, skin: "#efc2a0", hair: "#7a3e1e", hairStyle: "bun", strands: 1, scale: 0.6 });
addStrands(MAMA, { n: 420, len: 0.36, part: 0.0, fringe: 0, back: 1.6, seed: 31 });
const WORKER = mk({ seed: 640, top: "#ff7a1a", pants: "#2c3446", skin: "#c99772", hair: "#1a1410", hairStyle: "short", beanie: true, hatCol: "#ff7a1a", scale: 0.6, stripes: "#f4f2ee" });
const EXTRA = Array.from({ length: 22 }, (_, i) => mk(randomLook(700 + i, { scale: 0.56 + (i % 4) * 0.02 })));
// Stift (linke Hand der falschen Lea), Zeichenblatt
const PENCIL = new THREE.Group(); { const p = cyl(0.02, 0.02, 0.3, M("#ffd23a"), 8); PENCIL.add(p); const tip = cyl(0.0, 0.02, 0.05, M("#2a2a2a"), 8); tip.position.y = -0.17; PENCIL.add(tip); TOWN.add(PENCIL); }
// ---------- Nachtfenster in der Stadt ----------
BLD.forEach((b, i) => { const cols = Math.max(1, Math.round(b.w / 3.2)), rows = Math.max(1, Math.round(b.h / 3.1)); const r = mulberry32(500 + i);
  const t = canvasTex(256, Math.round(256 * b.h / b.w), (c, W2, H2) => { c.fillStyle = "#000"; c.fillRect(0, 0, W2, H2); const cw = W2 / cols, rh = H2 / rows;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { if (r() > 0.42) continue; c.fillStyle = r() > 0.25 ? "#ffcf7a" : "#9fd0ff"; c.fillRect(x * cw + cw * 0.2, y * rh + rh * 0.18, cw * 0.6, rh * 0.56); } });
  const fm = b.body.material[b.front > 0 ? 4 : 5]; fm.emissiveMap = t; fm.emissive = new THREE.Color("#ffffff"); fm.emissiveIntensity = 0; fm.needsUpdate = true; b.nightM = fm; });
const LAMPS = [[-40, 3.75], [-12, 3.75], [9, 3.75], [32, 3.75], [46, 3.75], [-36, 12.3], [-16, 12.3], [12, 12.3], [30, 12.3]].map(([x, z]) => {
  const g = glow("#ffd89a", 2.2, 0.85); g.position.set(x, 4.15, z); TOWN.add(g); const l = new THREE.PointLight("#ffcf8a", 0, 16, 1.3); l.position.set(x, 4.0, z); TOWN.add(l); return { g, l }; });
// ---------- Uhrturm (Rathaus) ----------
const TOWER = new THREE.Group(); TOWER.position.set(PRI.gx, 0, -5); TOWN.add(TOWER);
plain(3.2, 15, 3.2, M("#b9a98e", { roughness: 0.8 }), 0, 7.5, 0, TOWER); { const r = new THREE.Mesh(new THREE.ConeGeometry(2.6, 3.4, 4), M("#5a3a2e")); r.position.y = 16.7; r.rotation.y = Math.PI / 4; TOWER.add(r); }
const BCLK = { c: document.createElement("canvas"), k: "" }; BCLK.c.width = BCLK.c.height = 256; BCLK.tex = new THREE.CanvasTexture(BCLK.c); BCLK.tex.colorSpace = THREE.SRGBColorSpace;
function drawClock(C, min, dark) { const k = Math.floor(min); if (k === C.k) return; C.k = k; const c = C.c.getContext("2d"); c.clearRect(0, 0, 256, 256); c.fillStyle = dark ? "#fff3c8" : "#ffffff"; c.strokeStyle = "#2a2e36"; c.lineWidth = 14; c.beginPath(); c.arc(128, 128, 118, 0, 7); c.fill(); c.stroke();
  c.fillStyle = "#2a2e36"; for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI; c.fillRect(128 + Math.sin(a) * 96 - 4, 128 - Math.cos(a) * 96 - 10, 8, 20); }
  const hand = (a, l, w) => { c.save(); c.translate(128, 128); c.rotate(a); c.fillRect(-w / 2, -l, w, l + 12); c.restore(); }; const h = (k / 60) % 12, m = k % 60; hand(h / 6 * Math.PI, 62, 12); c.fillStyle = "#e2232b"; hand(m / 30 * Math.PI, 92, 7); C.tex.needsUpdate = true; }
{ const f = new THREE.Mesh(new THREE.CircleGeometry(1.25, 40), new THREE.MeshStandardMaterial({ map: BCLK.tex, emissive: "#ffe9b0", emissiveMap: BCLK.tex, emissiveIntensity: 0.9 })); f.position.set(0, 12.6, 1.62); TOWER.add(f); }
const BELL = new THREE.Group(); BELL.position.set(0, 14.6, 1.0); TOWER.add(BELL); { const b = cyl(0.25, 0.6, 0.8, M("#c9a24a", { metalness: 0.8, roughness: 0.3 }), 20); b.position.y = -0.4; BELL.add(b); }
plain(2.4, 1.6, 0.1, M("#1a1410"), 0, 14.5, 1.58, TOWER);
// ---------- Verkehrsspiegel an der Ecke (wird zugedeckt) ----------
const SMIR = new THREE.Group(); SMIR.position.set(3.0, 0, 3.6); SMIR.rotation.y = -0.6; TOWN.add(SMIR);
{ const p = cyl(0.06, 0.06, 2.9, M("#d8d4cc", { metalness: 0.6 }), 10); p.position.y = 1.45; SMIR.add(p); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 10, 32), M("#e2232b")); rim.position.set(0, 2.9, 0.08); SMIR.add(rim);
  const d = new THREE.Mesh(new THREE.SphereGeometry(0.9, 32, 16, 0, Math.PI * 2, 0, 0.66), new THREE.MeshStandardMaterial({ color: "#cfd8e6", metalness: 1, roughness: 0.04 })); d.rotation.x = Math.PI / 2; d.position.set(0, 2.9, -0.62); SMIR.add(d); }
const SBAG = new THREE.Mesh(ell(0.66, 0.7, 0.34, 20), M("#3a3a42", { roughness: 1 })); SBAG.position.set(0, 2.85, 0.05); SMIR.add(SBAG);
// ---------- Kinderzimmer mit Spiegel-Raum (x = 300, unter der Welt) ----------
const BR = 300, ZW = -2.5, MX = 0.6, MWD = 1.0, MHT = 1.95, MB = 0.08, RH = 2.9, BTOP = 0.55;
const wallTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#c7d2e8"; c.fillRect(0, 0, w, h); c.fillStyle = "#b8c4de"; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 12, h); }, [3, 2]);
const roomWallM = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9 });
const CLOCK = { c: document.createElement("canvas"), k: "" }; CLOCK.c.width = CLOCK.c.height = 256; CLOCK.tex = new THREE.CanvasTexture(CLOCK.c); CLOCK.tex.colorSpace = THREE.SRGBColorSpace;
const setClock = (min) => drawClock(CLOCK, min, false);
function buildBoyRoom(g) {
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.7 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const wall = (w, h, x, y, z, ry, m = roomWallM) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; p.receiveShadow = true; g.add(p); return p; };
  const x0 = MX - MWD / 2, x1 = MX + MWD / 2, y1 = MB + MHT;
  wall(x0 + 2.5, RH, (-2.5 + x0) / 2, RH / 2, ZW, 0); wall(2.5 - x1, RH, (x1 + 2.5) / 2, RH / 2, ZW, 0); wall(MWD, RH - y1, MX, (y1 + RH) / 2, ZW, 0); wall(MWD, MB, MX, MB / 2, ZW, 0);
  wall(5, RH, -2.5, RH / 2, 0, Math.PI / 2); wall(5, RH, 0, RH / 2, 2.5, Math.PI);
  wall(3.1, RH, 2.5, RH / 2, -0.95, -Math.PI / 2); wall(0.9, RH, 2.5, RH / 2, 2.05, -Math.PI / 2); wall(1.0, RH - 2.1, 2.5, (RH + 2.1) / 2, 1.1, -Math.PI / 2);
  const ce = wall(5, 5, 0, RH, 0, 0, M("#eef0f4")); ce.rotation.x = Math.PI / 2;
  // Flur hinter der Tür (dunkel)
  const dm = M("#2a2630", { roughness: 0.95 }); plain(2.2, 0.02, 2.6, dm, 3.6, 0.0, 1.1, g, false); plain(2.2, RH, 0.05, dm, 3.6, RH / 2, -0.2, g, false); plain(2.2, RH, 0.05, dm, 3.6, RH / 2, 2.4, g, false); plain(0.05, RH, 2.6, dm, 4.7, RH / 2, 1.1, g, false); plain(2.2, 0.05, 2.6, dm, 3.6, RH, 1.1, g, false);
  const fr = M("#f4f2ee"); plain(0.12, 2.1, 0.1, fr, 2.48, 1.05, 0.6, g); plain(0.12, 2.1, 0.1, fr, 2.48, 1.05, 1.6, g); plain(0.12, 0.1, 1.1, fr, 2.48, 2.12, 1.1, g);
  // Bett (Kopfende vorne, z = 2)
  plain(1.15, 0.35, 2.3, M("#5a3a24"), -1.9, 0.18, 0.85, g); plain(1.05, 0.2, 2.15, M("#f4f2ee", { roughness: 0.9 }), -1.9, 0.45, 0.85, g); plain(1.15, 1.0, 0.1, M("#5a3a24"), -1.9, 0.6, 2.02, g);
  const pil = box(0.8, 0.14, 0.42, M("#ffffff", { roughness: 0.9 }), 0.06); pil.position.set(-1.9, 0.62, 1.7); g.add(pil);
  const bl = box(1.1, 0.09, 1.45, M("#2d4a9a", { roughness: 0.95 }), 0.04); bl.position.set(-1.9, 0.6, 0.35); g.add(bl);
  // Nachttisch + Lampe
  plain(0.5, 0.55, 0.45, M("#8a6a4a"), -1.0, 0.28, 2.2, g); const lp = cyl(0.12, 0.17, 0.3, M("#ffe7a8", { emissive: "#ffcf6a", emissiveIntensity: 0.9 }), 14); lp.position.set(-1.0, 0.72, 2.2); g.add(lp);
  // Schreibtisch + Stuhl rechts hinten
  plain(0.6, 0.06, 1.2, M("#f4f2ee"), 2.15, 0.76, -1.5, g); for (const z of [-2.0, -1.0]) plain(0.55, 0.73, 0.05, M("#444"), 2.15, 0.37, z, g);
  const lap = box(0.36, 0.02, 0.26, M("#2a2e36"), 0.01); lap.position.set(2.15, 0.8, -1.5); g.add(lap); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.22), new THREE.MeshBasicMaterial({ color: "#3d6bff" })); scr.position.set(2.31, 0.92, -1.5); scr.rotation.y = -Math.PI / 2 + 0.3; g.add(scr);
  plain(0.45, 0.06, 0.45, M("#e2232b"), 1.55, 0.46, -1.5, g); plain(0.06, 0.5, 0.45, M("#e2232b"), 1.32, 0.7, -1.5, g);
  // Teppich, Poster, Uhr, Fenster
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.0, 40), M("#e8a23a", { roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0.3, 0.012, 0.2); g.add(rug);
  const ps = canvasTex(256, 360, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0d1340"); gr.addColorStop(1, "#3a8cff"); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = "#ffffff"; c.font = "700 60px 'Lilita One'"; c.textAlign = "center"; c.fillText("SPACE", w / 2, 300); c.fillStyle = "#ffe14a"; c.beginPath(); c.arc(w / 2, 140, 66, 0, 7); c.fill(); });
  const po = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.12), new THREE.MeshStandardMaterial({ map: ps })); po.position.set(2.49, 1.7, -0.2); po.rotation.y = -Math.PI / 2; g.add(po);
  const clk = new THREE.Mesh(new THREE.CircleGeometry(0.26, 32), new THREE.MeshStandardMaterial({ map: CLOCK.tex, roughness: 0.5 })); clk.position.set(2.49, 2.3, -1.5); clk.rotation.y = -Math.PI / 2; g.add(clk);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({ color: "#16224e", toneMapped: false })); win.position.set(-2.49, 1.9, -1.2); win.rotation.y = Math.PI / 2; g.add(win);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), new THREE.MeshBasicMaterial({ color: "#fff6d0", toneMapped: false })); moon.position.set(-2.485, 2.15, -1.45); moon.rotation.y = Math.PI / 2; g.add(moon);
  const wf = M("#ffffff"); plain(0.06, 1.1, 0.08, wf, -2.47, 1.9, -1.72, g); plain(0.06, 1.1, 0.08, wf, -2.47, 1.9, -0.68, g); plain(0.06, 0.08, 1.12, wf, -2.47, 2.42, -1.2, g); plain(0.06, 0.08, 1.12, wf, -2.47, 1.38, -1.2, g); plain(0.06, 1.0, 0.05, wf, -2.47, 1.9, -1.2, g);
  // Spiegelrahmen
  const fm = M("#3a2a1e", { roughness: 0.5 }); plain(0.09, MHT + 0.18, 0.07, fm, x0 - 0.045, MB + MHT / 2, ZW + 0.035, g); plain(0.09, MHT + 0.18, 0.07, fm, x1 + 0.045, MB + MHT / 2, ZW + 0.035, g);
  plain(MWD + 0.18, 0.09, 0.07, fm, MX, y1 + 0.045, ZW + 0.035, g); plain(MWD + 0.18, 0.09, 0.07, fm, MX, MB - 0.04, ZW + 0.035, g);
  // Lichter
  const ceil = new THREE.PointLight("#fff2dc", 6, 12, 1.2); ceil.position.set(0, RH - 0.35, 0.6); g.add(ceil);
  const lampL = new THREE.PointLight("#ffc070", 0, 6, 1.4); lampL.position.set(-1.0, 1.05, 2.0); g.add(lampL);
  const moonL = new THREE.PointLight("#7f9cff", 0, 9, 1.1); moonL.position.set(-2.0, 1.9, -1.2); g.add(moonL);
  const sunL = new THREE.PointLight("#ffd9a0", 0, 10, 1.0); sunL.position.set(-1.6, 2.0, -1.2); g.add(sunL);
  return { ceil, lampL, moonL, sunL, win, moon, bl };
}
const BRG = new THREE.Group(); BRG.position.set(BR, UGY, 0); TOWN.add(BRG);
const MW = new THREE.Group(); MW.position.z = 2 * ZW; MW.scale.z = -1; BRG.add(MW);   // Spiegelwelt: alles hinter dem Glas, an z = ZW gespiegelt
const ROOMA = buildBoyRoom(BRG), ROOMB = buildBoyRoom(MW);
[DOUBLE, LEAR, LEAM].forEach((c) => MW.add(c.root));
// Glas (leicht bläulich, Glanzstreifen)
const glassTex = canvasTex(256, 512, (c, w, h) => { c.clearRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "rgba(255,255,255,0.0)"); g.addColorStop(0.42, "rgba(255,255,255,0.0)"); g.addColorStop(0.5, "rgba(255,255,255,0.5)"); g.addColorStop(0.56, "rgba(255,255,255,0.0)"); g.addColorStop(0.68, "rgba(255,255,255,0.25)"); g.addColorStop(0.72, "rgba(255,255,255,0.0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const GLASS = new THREE.Mesh(new THREE.PlaneGeometry(MWD, MHT), new THREE.MeshBasicMaterial({ map: glassTex, color: "#cfe0f0", transparent: true, opacity: 0.18, depthWrite: false, toneMapped: false })); GLASS.position.set(MX, MB + MHT / 2, ZW + 0.004); BRG.add(GLASS);
// Risse im Glas (wachsen beim Hämmern)
const CRACK = { c: document.createElement("canvas"), k: -1 }; CRACK.c.width = 256; CRACK.c.height = 512; CRACK.tex = new THREE.CanvasTexture(CRACK.c);
function setCracks(n) { if (n === CRACK.k) return; CRACK.k = n; const c = CRACK.c.getContext("2d"); c.clearRect(0, 0, 256, 512); c.strokeStyle = "rgba(235,245,255,0.2)"; c.lineWidth = 1.0; const r = mulberry32(5);
  for (let h = 0; h < n; h++) { const cx = 100 + r() * 60, cy = 180 + r() * 80; for (let i = 0; i < 6; i++) { let x = cx, y = cy, a = r() * 7; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { a += (r() - 0.5) * 0.8; x += Math.cos(a) * (14 + r() * 18); y += Math.sin(a) * (14 + r() * 18); c.lineTo(x, y); } c.stroke(); } }
  CRACK.tex.needsUpdate = true; }
const CRK = new THREE.Mesh(new THREE.PlaneGeometry(MWD, MHT), new THREE.MeshBasicMaterial({ map: CRACK.tex, transparent: true, depthWrite: false, toneMapped: false })); CRK.position.set(MX, MB + MHT / 2, ZW + 0.006); BRG.add(CRK); setCracks(0);
// Tuch über dem Spiegel (Pivot an der Oberkante)
const clothM = new THREE.MeshStandardMaterial({ color: "#ece6d8", roughness: 1, side: THREE.DoubleSide });
const CLOTH = new THREE.Group(); BRG.add(CLOTH);
{ const gg = new THREE.PlaneGeometry(MWD + 0.3, MHT + 0.25, 14, 24); const p = gg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const v = (MHT + 0.25) / 2 - y; p.setZ(i, 0.035 * Math.sin(x * 15 + y * 2) * Math.min(1, v * 1.5) + 0.02 * Math.sin(x * 31) + (v < 0.12 ? -(0.12 - v) * 1.2 : 0)); } gg.translate(0, -(MHT + 0.25) / 2, 0); gg.computeVertexNormals();
  const cl = new THREE.Mesh(gg, clothM); cl.castShadow = true; CLOTH.add(cl); }
const CLOTH_HANG = V(MX, MB + MHT + 0.13, ZW + 0.1);
const CRUMPLE = new THREE.Group(); BRG.add(CRUMPLE); { const r = mulberry32(3); for (let i = 0; i < 7; i++) { const b = mm(ell(0.25 + r() * 0.15, 0.07 + r() * 0.05, 0.2 + r() * 0.1, 16), clothM, (r() - 0.5) * 0.6, 0.06, (r() - 0.5) * 0.35); b.rotation.y = r() * 3; CRUMPLE.add(b); } }
// ---------- Küche (x = 400) ----------
const KIT = room(400, 6, 5, 3.0, new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.7 }), M("#fff1c8", { roughness: 0.9, side: THREE.DoubleSide }));
{ const km = M("#7ab8a0", { roughness: 0.5 }); plain(4.5, 0.95, 0.7, km, -0.5, 0.475, -2.1, KIT); plain(4.5, 0.06, 0.74, M("#e8e2d4"), -0.5, 0.97, -2.1, KIT); plain(4.5, 0.8, 0.4, km, -0.5, 2.1, -2.3, KIT);
  plain(0.8, 2.0, 0.7, M("#e8ecf0", { roughness: 0.3 }), 2.4, 1.0, -2.0, KIT);
  const t = cyl(0.75, 0.75, 0.06, M("#d8b07a"), 28); t.position.set(0.2, 0.76, 0.6); KIT.add(t); const p = cyl(0.06, 0.06, 0.74, M("#5a3a24"), 8); p.position.set(0.2, 0.38, 0.6); KIT.add(p);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), M("#fff4d6", { emissive: "#fff0c8", emissiveIntensity: 1.2 })); w.position.set(-2.98, 1.8, 0.4); w.rotation.y = Math.PI / 2; KIT.add(w);
  const pap = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.26), new THREE.MeshStandardMaterial({ map: canvasTex(256, 196, (c, w2, h2) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w2, h2); c.strokeStyle = "#222"; c.lineWidth = 5; c.beginPath(); c.arc(80, 90, 28, 0, 7); c.stroke(); c.beginPath(); c.moveTo(80, 118); c.lineTo(80, 170); c.stroke(); c.beginPath(); c.arc(176, 90, 28, 0, 7); c.stroke(); c.beginPath(); c.moveTo(176, 118); c.lineTo(176, 170); c.stroke(); c.strokeStyle = "#e2232b"; c.beginPath(); c.moveTo(128, 30); c.lineTo(128, 180); c.stroke(); c.fillStyle = "#e2232b"; c.font = "700 30px 'Lilita One'"; c.fillText("ICH", 58, 40); }) }));
  pap.rotation.x = -Math.PI / 2; pap.position.set(0.05, 0.795, 0.95); KIT.add(pap);
  const mug = cyl(0.07, 0.07, 0.14, M("#ffffff"), 14); mug.position.set(0.55, 0.86, 0.35); KIT.add(mug); }
const KSUN = new THREE.PointLight("#ffe2b0", 4, 12, 1.0); KIT.children.forEach((o) => { if (o.isPointLight) o.intensity = 9; }); KSUN.position.set(-2.4, 2.0, 0.4); KIT.add(KSUN);
