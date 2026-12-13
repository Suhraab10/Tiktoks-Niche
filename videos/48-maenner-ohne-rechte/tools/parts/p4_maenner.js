// =====================================================================
// Video 48 „Männer ohne Rechte“: Rollentausch-Satire. Taghelle Stadt, Rathaus = Wahllokal, Männerschule, Küche, Wahlraum/Büro, Auto.
// =====================================================================
[MYPL, MYSTAT.root, MEDAL, HAMMER, PAD, CHECK, FLOWERS, PLATE, STACK, BOOK, OPENBOOK, CRIB, DINO, SCOREM].forEach((o) => { if (o) o.visible = false; });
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
// ---------- Schilder am Rathaus (Wahllokal) ----------
const textTex = (w, h, draw) => canvasTex(w, h, (c, W2, H2) => { c.textAlign = "center"; c.textBaseline = "middle"; draw(c, W2, H2); });
const plane = (w, h, tex, parent, x, y, z, ry = 0, basic = false) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }) : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })); p.position.set(x, y, z); p.rotation.y = ry; parent.add(p); return p; };
{ const s = signMesh("WAHLLOKAL", 5.6, 1.1, "#ffffff", "#c0262d", 110, { border: "#c0262d" }); s.position.set(-20.2, 3.4, 0.33); TOWN.add(s); }
// „Nur Frauen“: Mann-Symbol durchgestrichen
const NOMEN = plane(1.5, 2.0, textTex(300, 400, (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); c.strokeStyle = "#151a24"; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
  c.fillStyle = "#151a24"; c.beginPath(); c.arc(150, 95, 32, 0, 7); c.fill(); c.fillRect(118, 135, 64, 95); c.fillRect(124, 225, 22, 70); c.fillRect(154, 225, 22, 70);
  c.strokeStyle = "#e2232b"; c.lineWidth = 18; c.beginPath(); c.arc(150, 170, 118, 0, 7); c.stroke(); c.beginPath(); c.moveTo(66, 86); c.lineTo(234, 254); c.stroke();
  c.fillStyle = "#e2232b"; c.font = "700 50px 'Lilita One'"; c.fillText("NUR FRAUEN", w / 2, 345); }), TOWN, -23.6, 2.0, 0.33);
// Ergebnis-Tafel (live beschrieben)
const BOARD = { c: document.createElement("canvas"), k: "" }; BOARD.c.width = 768; BOARD.c.height = 300; BOARD.tex = new THREE.CanvasTexture(BOARD.c); BOARD.tex.colorSpace = THREE.SRGBColorSpace;
function setBoard(title, big, sub, col = "#ffcf3a") { const k = title + big + sub; if (k === BOARD.k) return; BOARD.k = k; const c = BOARD.c.getContext("2d"); c.fillStyle = "#101522"; c.fillRect(0, 0, 768, 300); c.strokeStyle = col; c.lineWidth = 12; c.strokeRect(6, 6, 756, 288);
  c.textAlign = "center"; c.fillStyle = "#ffffff"; c.font = "700 58px 'Lilita One'"; c.fillText(title, 384, 78); c.fillStyle = col; c.font = "700 120px 'Lilita One'"; c.fillText(big, 384, 196); c.fillStyle = "#ffffff"; c.font = "700 36px 'Lilita One'"; c.fillText(sub, 384, 262); BOARD.tex.needsUpdate = true; }
setBoard("WAHLBETEILIGUNG", "0 %", "MÄNNER");
const BOARDM = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.5), new THREE.MeshBasicMaterial({ map: BOARD.tex, toneMapped: false })); BOARDM.position.set(-36.5, 3.0, 0.36); TOWN.add(BOARDM); plain(6.7, 2.8, 0.1, M("#2a2e36"), -36.5, 3.0, 0.31);
// Banner „Volksabstimmung“ (fällt vom Rathaus herunter)
const VBAN = new THREE.Group(); VBAN.position.set(-28, 9.6, 0.5); TOWN.add(VBAN);
{ const b = signMesh("VOLKSABSTIMMUNG", 9.0, 1.6, "#ffe14a", "#c0262d", 80, { border: "#c0262d" }); b.position.y = -0.8; VBAN.add(b); }
// Bank
{ const s = signMesh("BANK", 4.0, 1.1, "#1a5a3a", "#ffe14a", 120, { border: "#ffe14a" }); s.position.set(57, 4.0, 0.06); TOWN.add(s); }
// ---------- Figuren ----------
const mk = (o) => tagShadow(makeBlock(o, TOWN));
const ICH_O = { seed: 610, top: "#2f8f6a", pants: "#2c3446", shoe: "#f4f2ee", skin: "#f2c9a0", hair: "#4a2c18", hairStyle: "short", strands: 1, print: 0, scale: 0.5 };
const ICH = mk(ICH_O); addStrands(ICH, { n: 520, len: 0.5, part: 0.35, fringe: 0.9, seed: 11 });
// Schürze (Blümchen) – für Papa und die Hausmänner
const apronTex = (bg) => printTex("floral", bg, "#ffffff");
function apron(c, bg = "#ff8ac0") { const m = new THREE.MeshStandardMaterial({ map: apronTex(bg), roughness: 0.8 }); const a = new THREE.Mesh(cap(0.42, 0.5, 1.0, 0.2), m); a.position.set(0, 1.42, 0.3); a.scale.set(1.05, 1, 1); c.root.add(a);
  const b = mm(ell(0.5, 0.05, 0.42), M("#ffffff"), 0, 1.5, 0); c.root.add(b); return a; }
const PAPA = mk({ seed: 650, top: "#8fd0ff", pants: "#3a4a6a", shoe: "#8a5a3a", skin: "#efc2a0", hair: "#3a2214", hairStyle: "short", strands: 1, mustache: true, scale: 0.62 });
addStrands(PAPA, { n: 380, len: 0.3, part: 0.55, fringe: 0, back: 1.2, seed: 41 }); const PAPRON = apron(PAPA);
const PTIE = mm(cap(0.045, 0.32), M("#c0262d", { roughness: 0.4 }), 0, 1.78, TZ + 0.02); PAPA.root.add(PTIE);   // bestes Hemd: Krawatte
const MAMA = mk({ seed: 630, top: "#2c3446", pants: "#2c3446", suit: true, tie: "#7a4ac0", shoe: "#111", coatLen: 1.0, skin: "#efc2a0", hair: "#7a3e1e", hairStyle: "bun", strands: 1, pearls: true, scale: 0.62 });
addStrands(MAMA, { n: 420, len: 0.36, part: 0.0, fringe: 0, back: 1.6, seed: 31 });
const LEHRERIN = mk({ seed: 660, top: "#c0392b", pants: "#2c3446", skin: "#e8b896", hair: "#6a3e1e", hairStyle: "bun", strands: 1, glasses: true, coatLen: 1.4, scale: 0.62 });
addStrands(LEHRERIN, { n: 400, len: 0.34, part: 0.0, fringe: 0, back: 1.5, seed: 51 });
const PUPILS = [["#ffd23a", "#2a1a12"], ["#39c06a", "#a8642e"], ["#e2232b", "#1a1410"], ["#7a3cff", "#e8c26a"], ["#3db8ff", "#5a3a1e"]].map(([top, hair], i) => {
  const c = mk({ seed: 670 + i, top, pants: "#2c3446", skin: SKINS[i * 2 + 1], hair, hairStyle: "short", strands: 1, scale: 0.44 }); addStrands(c, { n: 360, len: 0.42, part: 0.2 + i * 0.1, fringe: 0.8, seed: 60 + i }); apron(c, ["#8fd0ff", "#ffd23a", "#c9f2b0", "#ffb38a", "#e0c8ff"][i]); return c; });
const GUARDW = tagShadow(makeBlock(GUARDO(61, "#e8c26a", "#f2c9a0"), TOWN));
const CLERK = mk({ seed: 680, top: "#1a5a3a", pants: "#1a5a3a", suit: true, coatLen: 1.1, skin: "#c99772", hair: "#1a1410", hairStyle: "bun", strands: 1, glasses: "#d8c070", scale: 0.62 }); addStrands(CLERK, { n: 380, len: 0.34, part: 0, fringe: 0, back: 1.5, seed: 71 });
const DRIVER = mk({ seed: 690, top: "#c0262d", pants: "#2c3446", skin: "#f2c9a0", hair: "#d8b060", hairStyle: "long", strands: 1, glasses: "#111", scale: 0.6 }); addStrands(DRIVER, { n: 420, len: 0.7, part: 0.3, fringe: 0.5, back: 1.3, seed: 81 });
const KID1 = mk({ seed: 691, top: "#ffd23a", pants: "#2e86c1", skin: "#f6d2b0", hair: "#a8642e", hairStyle: "pigtails", scale: 0.36 });
const KID2 = mk({ seed: 692, top: "#39c06a", pants: "#2c3446", skin: "#d9a07a", hair: "#1a1410", hairStyle: "curls", scale: 0.34 });
// Hausmänner (Statisten mit Schürze) und Frauen (Statisten im Kostüm)
const HMEN = Array.from({ length: 14 }, (_, i) => { const c = mk(randomLook(800 + i, { hairStyle: ["short", "bald", "short", "curls"][i % 4], coatLen: undefined, scale: 0.6 + (i % 3) * 0.02, backpack: undefined, bag: undefined, beard: i % 3 === 0, headphones: undefined })); c.apr = apron(c, ["#ff8ac0", "#8fd0ff", "#ffd23a", "#c9f2b0", "#ffb38a", "#e0c8ff"][i % 6]); return c; });
const HWOM = Array.from({ length: 10 }, (_, i) => { const c = mk(randomLook(900 + i, { hairStyle: ["bun", "long", "bun", "long"][i % 4], top: ["#2c3446", "#1a5a3a", "#5a1a2a", "#30336b"][i % 4], suit: true, coatLen: 1.0, beard: false, mustache: false, scale: 0.6 + (i % 3) * 0.02 })); return c; });
// Fußball-Fan (weint)
const FAN = mk({ seed: 700, top: "#e2232b", pants: "#f4f2ee", skin: "#efc2a0", hair: "#6a3e1e", hairStyle: "short", strands: 1, scarf: "#e2232b", scale: 0.62 }); addStrands(FAN, { n: 380, len: 0.4, part: 0.3, fringe: 0.6, seed: 91 });
const BALL = new THREE.Group(); { const b = sph(0.22, M("#f4f2ee", { roughness: 0.5 }), 20); BALL.add(b); for (let i = 0; i < 6; i++) { const p = sph(0.07, M("#111"), 8); const a = i * 1.05; p.position.set(Math.cos(a) * 0.2, Math.sin(i * 2.1) * 0.1, Math.sin(a) * 0.2); BALL.add(p); } BALL.position.set(0, -1.15, 0.2); FAN.arms[0].add(BALL); }
// ---------- Requisiten ----------
const handProp = (c, i, obj, x = 0, y = -1.12, z = 0.15) => { obj.position.set(x, y, z); c.arms[i].add(obj); return obj; };
const FORM = new THREE.Group(); { const t = textTex(400, 520, (c, w, h) => { c.fillStyle = "#fbf8f0"; c.fillRect(0, 0, w, h); c.fillStyle = "#1a5a3a"; c.fillRect(0, 0, w, 70); c.fillStyle = "#fff"; c.font = "700 44px 'Lilita One'"; c.fillText("KONTOANTRAG", w / 2, 38);
  c.fillStyle = "#333"; c.font = "700 30px 'Lilita One'"; c.textAlign = "left"; ["Name: Herr Klotz", "Geschlecht: Mann ✗", "Einkommen: 0 €"].forEach((s, i) => c.fillText(s, 30, 120 + i * 48));
  c.fillStyle = "#c0262d"; c.font = "700 36px 'Lilita One'"; c.fillText("Unterschrift", 30, 330); c.fillText("der EHEFRAU:", 30, 372); c.strokeStyle = "#333"; c.lineWidth = 4; c.beginPath(); c.moveTo(30, 450); c.lineTo(370, 450); c.stroke();
  c.save(); c.translate(270, 230); c.rotate(-0.3); c.strokeStyle = "#c0262d"; c.lineWidth = 8; c.strokeRect(-110, -36, 220, 72); c.textAlign = "center"; c.font = "700 44px 'Lilita One'"; c.fillText("ABGELEHNT", 0, 4); c.restore(); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.52), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, side: THREE.DoubleSide })); FORM.add(p); TOWN.add(FORM); }
const NEWS = new THREE.Group(); { const t = textTex(512, 360, (c, w, h) => { c.fillStyle = "#f4f0e4"; c.fillRect(0, 0, w, h); c.fillStyle = "#151a24"; c.font = "700 54px 'Lilita One'"; c.fillText("TAGESZEITUNG", w / 2, 50); c.fillRect(20, 84, w - 40, 6); c.font = "700 40px 'Lilita One'"; c.fillText("FRAUEN-QUOTE IM", w / 2, 140); c.fillText("RATHAUS: 100 %", w / 2, 190); c.fillStyle = "#888"; for (let i = 0; i < 6; i++) c.fillRect(30, 230 + i * 20, w - 60, 8); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.63), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, side: THREE.DoubleSide })); NEWS.add(p); TOWN.add(NEWS); }
const BRIEF = box(0.5, 0.36, 0.12, M("#5a3220", { roughness: 0.5 }), 0.03);
const CLIP = new THREE.Group(); { const b = box(0.32, 0.44, 0.02, M("#8a5a2a"), 0.01); CLIP.add(b); const p = box(0.28, 0.36, 0.01, M("#ffffff"), 0.003); p.position.set(0, -0.02, 0.015); CLIP.add(p); for (let i = 0; i < 6; i++) { const l = box(0.22, 0.012, 0.005, M("#555")); l.position.set(0, 0.1 - i * 0.05, 0.022); CLIP.add(l); } }
const PROTEST = new THREE.Group(); { const st = cyl(0.03, 0.03, 1.6, M("#a07a4a"), 8); st.position.y = 0.3; PROTEST.add(st); const t = textTex(512, 340, (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); c.strokeStyle = "#c0262d"; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = "#c0262d"; c.font = "700 74px 'Lilita One'"; c.fillText("WAHLRECHT", w / 2, 110); c.fillText("FÜR MÄNNER!", w / 2, 200); c.fillStyle = "#151a24"; c.font = "700 50px 'Lilita One'"; c.fillText("JETZT!", w / 2, 280); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.73), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, side: THREE.DoubleSide })); s.position.y = 1.35; PROTEST.add(s); TOWN.add(PROTEST); }
// Unterschriften-Stapel mit Zähler
const PILE = new THREE.Group(); TOWN.add(PILE); const PILES = []; { const pm = M("#fbf8f0", { roughness: 0.8 }); for (let i = 0; i < 4; i++) { const p = box(0.5, 1, 0.36, pm, 0.01); p.position.set(-0.75 + i * 0.5, 0, 0); PILE.add(p); PILES.push(p); } }
const CNT = { c: document.createElement("canvas"), k: -1 }; CNT.c.width = 512; CNT.c.height = 200; CNT.tex = new THREE.CanvasTexture(CNT.c); CNT.tex.colorSpace = THREE.SRGBColorSpace;
function setCount(n) { if (n === CNT.k) return; CNT.k = n; const c = CNT.c.getContext("2d"); c.fillStyle = "#ffe14a"; c.fillRect(0, 0, 512, 200); c.strokeStyle = "#151a24"; c.lineWidth = 10; c.strokeRect(5, 5, 502, 190); c.fillStyle = "#151a24"; c.textAlign = "center"; c.font = "700 110px 'Lilita One'"; c.fillText(n.toLocaleString("de-DE"), 256, 135); CNT.tex.needsUpdate = true; }
setCount(0); const CNTM = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.55), new THREE.MeshBasicMaterial({ map: CNT.tex, toneMapped: false })); TOWN.add(CNTM);
// Wolke über dem Kopf (Regen) – RAIN/DROPS aus der Welt
// ---------- Auto ----------
const CAR = new THREE.Group(); TOWN.add(CAR); const WHEELS = [];
{ const bm = M("#3d8bff", { roughness: 0.35, metalness: 0.3 }); const b = box(4.0, 0.7, 1.9, bm, 0.2); b.position.y = 0.75; CAR.add(b);
  const gm = new THREE.MeshStandardMaterial({ color: "#bfe6ff", roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false });
  const cab = box(2.4, 0.72, 1.8, gm, 0.15); cab.position.set(-0.25, 1.46, 0); CAR.add(cab); const roof = box(2.3, 0.08, 1.8, bm, 0.04); roof.position.set(-0.25, 1.84, 0); CAR.add(roof);
  for (const x of [-1.38, 0.88]) for (const z of [-0.86, 0.86]) { const p = box(0.08, 0.72, 0.08, bm); p.position.set(x, 1.46, z); CAR.add(p); }
  for (const x of [-1.3, 1.3]) for (const z of [-0.92, 0.92]) { const w = cyl(0.36, 0.36, 0.26, M("#151515", { roughness: 0.8 }), 20); w.rotation.x = Math.PI / 2; w.position.set(x, 0.36, z); CAR.add(w); WHEELS.push(w); }
  for (const z of [-0.6, 0.6]) { const l = sph(0.12, NEON("#fff2c0", 1.4), 10); l.position.set(2.0, 0.85, z); CAR.add(l); }
  for (const x of [0.35, -0.85]) { const s = box(0.6, 0.12, 1.6, M("#2a2e36"), 0.04); s.position.set(x, 0.62, 0); CAR.add(s); }
  CAR.traverse((o) => { if (o.isMesh && o.material !== gm) o.castShadow = true; }); }
// ---------- Männerschule (Klassenzimmer) ----------
plane(4.4, 1.6, textTex(512, 186, (c, w, h) => { c.fillStyle = "#2d5a3a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#8a5a2a"; c.lineWidth = 14; c.strokeRect(0, 0, w, h); c.fillStyle = "#f4f2ee"; c.font = "700 46px 'Lilita One'"; c.fillText("MÄNNERSCHULE", w / 2, 44);
  c.font = "700 34px 'Lilita One'"; c.fillText("1. Hemden bügeln", w / 2, 90); c.fillText("2. Kuchen backen", w / 2, 128); c.fillStyle = "#ffb3d0"; c.fillText("3. Hübsch lächeln :)", w / 2, 166); }), CLASS, 0, 1.9, -4.46);
const IRONS = DESKS.map((g) => { const ir = new THREE.Group(); const b = box(0.32, 0.12, 0.18, M("#f4f2ee", { roughness: 0.3 }), 0.05); b.position.y = 0.06; ir.add(b); const h = box(0.2, 0.06, 0.05, M("#3d8bff"), 0.02); h.position.y = 0.17; ir.add(h); const s = box(0.9, 0.02, 0.5, M("#ffffff", { roughness: 0.9 }), 0.01); s.position.set(-0.1, -0.005, 0); ir.add(s); ir.position.set(0.1, 0.76, 0.05); g.add(ir); return ir; });
// ---------- Küche (x = 400) ----------
const KIT = room(400, 6, 5, 3.0, new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.7 }), M("#fff1c8", { roughness: 0.9, side: THREE.DoubleSide }));
{ const km = M("#ff9cc8", { roughness: 0.5 }); plain(4.5, 0.95, 0.7, km, -0.5, 0.475, -2.1, KIT); plain(4.5, 0.06, 0.74, M("#e8e2d4"), -0.5, 0.97, -2.1, KIT); plain(4.5, 0.8, 0.4, km, -0.5, 2.1, -2.3, KIT);
  plain(0.8, 2.0, 0.7, M("#e8ecf0", { roughness: 0.3 }), 2.4, 1.0, -2.0, KIT);
  const t = cyl(0.8, 0.8, 0.06, M("#d8b07a"), 28); t.position.set(0.2, 0.76, 0.6); KIT.add(t); const p = cyl(0.06, 0.06, 0.74, M("#5a3a24"), 8); p.position.set(0.2, 0.38, 0.6); KIT.add(p);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), M("#fff4d6", { emissive: "#fff0c8", emissiveIntensity: 1.2 })); w.position.set(-2.98, 1.8, 0.4); w.rotation.y = Math.PI / 2; KIT.add(w);
  const door = box(0.06, 2.1, 1.0, M("#8a5a3a"), 0.02); door.position.set(2.97, 1.05, 1.3); KIT.add(door); }
const KCLK = { c: document.createElement("canvas"), k: "" }; KCLK.c.width = KCLK.c.height = 256; KCLK.tex = new THREE.CanvasTexture(KCLK.c); KCLK.tex.colorSpace = THREE.SRGBColorSpace; drawClock(KCLK, 18 * 60, false);
{ const f = new THREE.Mesh(new THREE.CircleGeometry(0.28, 32), new THREE.MeshStandardMaterial({ map: KCLK.tex, roughness: 0.5 })); f.position.set(2.4, 2.45, -2.47); KIT.add(f); }
// Essen auf dem Tisch, drei Kuchen, Pantoffeln, Tee, Gurkenmaske
const FOOD = new THREE.Group(); KIT.add(FOOD); FOOD.position.set(0.2, 0.8, 0.6);
{ for (const [x, z] of [[-0.4, 0.3], [0.45, 0.25], [0, -0.45]]) { const p = cyl(0.2, 0.17, 0.03, M("#ffffff", { roughness: 0.3 }), 20); p.position.set(x, 0, z); FOOD.add(p); const f = sph(0.11, M(["#e2a23a", "#c0392b", "#6ab04c"][Math.abs(Math.round(x * 3)) % 3]), 12); f.scale.y = 0.5; f.position.set(x, 0.05, z); FOOD.add(f); }
  const pot = cyl(0.16, 0.14, 0.2, M("#c0262d", { roughness: 0.3 }), 18); pot.position.set(0, 0.1, 0.05); FOOD.add(pot); }
const CAKES = new THREE.Group(); KIT.add(CAKES); CAKES.position.set(-1.6, 1.0, -2.05);
[["#f4d2a0", "#ff8ac0"], ["#5a3220", "#f4f2ee"], ["#ffe6b0", "#e2232b"]].forEach(([b, top], i) => { const g = new THREE.Group(); g.position.x = i * 0.7; CAKES.add(g); const c = cyl(0.26, 0.26, 0.22, M(b, { roughness: 0.6 }), 24); c.position.y = 0.11; g.add(c); const ic = cyl(0.27, 0.27, 0.05, M(top, { roughness: 0.4 }), 24); ic.position.y = 0.23; g.add(ic);
  for (let k = 0; k < 6; k++) { const s = sph(0.035, M("#e2232b"), 8); s.position.set(Math.cos(k) * 0.17, 0.28, Math.sin(k) * 0.17); g.add(s); } const pl = cyl(0.32, 0.3, 0.02, M("#ffffff"), 24); g.add(pl); });
const SLIPPERS = new THREE.Group(); KIT.add(SLIPPERS); SLIPPERS.position.set(2.45, 0.05, 1.3); for (const z of [-0.14, 0.14]) { const s = box(0.34, 0.1, 0.14, M("#c96a9a", { roughness: 1 }), 0.05); s.position.z = z; SLIPPERS.add(s); const f = sph(0.06, M("#ffffff", { roughness: 1 }), 8); f.position.set(-0.12, 0.06, z); SLIPPERS.add(f); }
const MASK = [-1, 1].map((s) => { const d = cyl(0.07, 0.07, 0.015, M("#8fd05a", { roughness: 0.5 }), 16); d.rotation.x = Math.PI / 2; d.position.set(s * 0.17, 0.04, 0.48); PAPA.mouth.parent.add(d); return d; });
const FACEM = mm(ell(0.5, 0.5, 0.3), M("#c9f2b0", { roughness: 0.9, transparent: true, opacity: 0.45 }), 0, -0.02, 0.32); PAPA.mouth.parent.add(FACEM);
const TEA = cyl(0.07, 0.07, 0.14, M("#ffffff"), 14); TEA.position.set(0.6, 0.87, 0.3); KIT.add(TEA);
const KSUN = new THREE.PointLight("#ffe2b0", 9, 12, 1.0); KSUN.position.set(-2.4, 2.0, 0.4); KIT.add(KSUN);
// ---------- Wahlraum / Büro (x = 500) ----------
const OFF = room(500, 6, 5, 3.0, new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.7 }), M("#e6eef8", { roughness: 0.9, side: THREE.DoubleSide }));
const URN = new THREE.Group(); OFF.add(URN); URN.position.set(0.6, 0, -0.9);
{ const t = plain(0.9, 0.8, 0.7, M("#8a6a4a"), 0, 0.4, 0, URN); const b = box(0.62, 0.62, 0.5, new THREE.MeshStandardMaterial({ color: "#dff1ff", transparent: true, opacity: 0.5, roughness: 0.05 }), 0.03); b.position.y = 1.11; URN.add(b);
  const s = signMesh("WAHLURNE", 0.6, 0.16, "#1f2a44", "#ffffff", 90); s.position.set(0, 0.9, 0.36); URN.add(s); const sl = box(0.3, 0.02, 0.04, M("#222")); sl.position.y = 1.43; URN.add(sl);
  for (let i = 0; i < 10; i++) { const p = box(0.14, 0.01, 0.1, M("#ffffff")); p.position.set(Math.sin(i * 2.3) * 0.18, 0.84 + i * 0.012, Math.cos(i * 1.7) * 0.14); p.rotation.y = i; URN.add(p); } }
const BOOTH = new THREE.Group(); OFF.add(BOOTH); BOOTH.position.set(-1.8, 0, -1.6);
{ for (const x of [-0.6, 0.6]) plain(0.06, 2.0, 1.2, M("#f4f2ee"), x, 1.0, 0, BOOTH); plain(1.26, 0.06, 1.2, M("#f4f2ee"), 0, 2.0, 0, BOOTH); const cu = plain(1.2, 1.4, 0.03, M("#3d8bff", { roughness: 1 }), 0, 1.25, 0.6, BOOTH);
  const s = signMesh("WAHLKABINE", 1.1, 0.25, "#3d8bff", "#ffffff", 80); s.position.set(0, 2.2, 0.62); BOOTH.add(s); }
{ const s = signMesh("ABSTIMMUNG", 3.0, 0.6, "#ffe14a", "#c0262d", 100); s.position.set(0, 2.4, -2.48); OFF.add(s); }
const BALLOT = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.28), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, map: textTex(200, 280, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#151a24"; c.font = "700 30px 'Lilita One'"; c.fillText("STIMMZETTEL", w / 2, 34); c.strokeStyle = "#151a24"; c.lineWidth = 4; c.strokeRect(30, 90, 40, 40); c.strokeRect(30, 180, 40, 40); c.font = "700 32px 'Lilita One'"; c.textAlign = "left"; c.fillText("JA", 90, 112); c.fillText("NEIN", 90, 202); c.strokeStyle = "#c0262d"; c.lineWidth = 7; c.beginPath(); c.moveTo(32, 92); c.lineTo(68, 128); c.moveTo(68, 92); c.lineTo(32, 128); c.stroke(); }) }));
// Schreibtisch mit Aktenbergen (Schluss)
const DESK = new THREE.Group(); OFF.add(DESK); DESK.position.set(0.3, 0, 0.6);
{ const t = box(1.8, 0.07, 0.9, M("#7a4a2a"), 0.02); t.position.y = 0.76; DESK.add(t); for (const [x, z] of [[-0.82, -0.38], [0.82, -0.38], [-0.82, 0.38], [0.82, 0.38]]) { const l = box(0.06, 0.76, 0.06, M("#5a3220")); l.position.set(x, 0.38, z); DESK.add(l); }
  const pm = M("#fbf8f0", { roughness: 0.8 }); [[-0.68, 1.6], [0.68, 1.2]].forEach(([x, h]) => { for (let k = 0; k < 3; k++) { const p = box(0.42, h / 3, 0.32, pm, 0.01); p.position.set(x + Math.sin(k * 3 + x) * 0.03, 0.8 + h / 6 + k * h / 3, -0.15); p.rotation.y = Math.sin(k + x) * 0.06; DESK.add(p); } });
  const nm = signMesh("MONTAG 6:00", 1.4, 0.4, "#c0262d", "#ffffff", 90, { border: "#7a1218" }); nm.position.set(0, 2.2, -1.1); DESK.add(nm); }
const ITIE = mm(cap(0.045, 0.32), M("#1f2a44", { roughness: 0.4 }), 0, 1.78, TZ + 0.02); ICH.root.add(ITIE);
