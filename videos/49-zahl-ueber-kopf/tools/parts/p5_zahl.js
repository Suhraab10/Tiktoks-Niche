// =====================================================================
// Video 49 „Die Zahl über meinem Kopf“ – Hass-Zahlen über allen Köpfen, Verdächtige, Passanten
// =====================================================================
NOMEN.visible = false; BOARDM.visible = false; VBAN.visible = false;
const BAECKER = mk({ seed: 910, top: "#f4f2ee", pants: "#3a3a42", skin: "#e8b890", hair: "#3a2416", hairStyle: "short", beard: true, scale: 0.64 }); apron(BAECKER, "#ffffff");
const NACHBAR = mk({ seed: 920, top: "#8a5a2b", pants: "#4a4a52", skin: "#d9a57c", hair: "#9a9a9a", hairStyle: "short", glasses: true, scale: 0.63 });
const FREUND = mk({ seed: 930, top: "#ff7a1a", pants: "#2c3446", skin: "#8d5a3b", hair: "#1a1410", hairStyle: "short", scale: 0.5 }); addStrands(FREUND, { n: 380, len: 0.35, part: 0.0, fringe: 0.6, seed: 31, col: "#1a1410" });
const CROWD = Array.from({ length: 40 }, (_, i) => mk(randomLook(950 + i, { scale: 0.56 + (i % 4) * 0.02 })));
// ---------- Zahlen-Schilder (Sprite, schaut immer zur Kamera) ----------
const TAGS = new Map();
function drawTag(T0, n, glow) { const c = T0.c.getContext("2d"), W = 256, H = 160; c.clearRect(0, 0, W, H);
  const col = n === 0 ? "#39ff88" : "#ff2d3f"; c.shadowColor = col; c.shadowBlur = 26 * glow;
  c.fillStyle = "rgba(12,14,24,.86)"; c.beginPath(); c.roundRect(22, 22, W - 44, H - 44, 40); c.fill(); c.shadowBlur = 0;
  c.lineWidth = 9; c.strokeStyle = col; c.stroke();
  c.font = "700 96px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 12; c.strokeStyle = "#000"; c.strokeText(String(n), W / 2, H / 2 + 6); c.fillStyle = "#ffffff"; c.fillText(String(n), W / 2, H / 2 + 6);
  T0.tex.needsUpdate = true; }
function tagOf(c) { let T0 = TAGS.get(c); if (T0) return T0; const cv = document.createElement("canvas"); cv.width = 256; cv.height = 160;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, toneMapped: false, transparent: true, depthWrite: false })); sp.renderOrder = 5; TOWN.add(sp);
  T0 = { c: cv, tex, sp, k: "" }; TAGS.set(c, T0); return T0; }
// Zahl n über Figur c; pop = 0..1 Aufploppen, glow = Leuchten, flick = Flackern
function numTag(c, n, { pop = 1, glow = 1, size = 1 } = {}) { const T0 = tagOf(c); const k = n + "|" + glow.toFixed(1); if (k !== T0.k) { T0.k = k; drawTag(T0, n, glow); }
  const h = headW(c); const s = c.sc * 1.5 * size * (pop < 1 ? ease.out(pop) * (1 + 0.25 * Math.sin(pop * Math.PI)) : 1);
  T0.sp.visible = pop > 0.01; T0.sp.position.copy(h).add(V(0, c.sc * 1.45, 0)); T0.sp.scale.set(s, s * 0.625, 1); T0.base = s; }
// in der Totalen wachsen die Schilder mit, damit man die Zahlen lesen kann
const tagsForCam = () => TAGS.forEach((T0) => { if (!T0.sp.visible) return; const k = Math.max(1, T0.sp.position.distanceTo(camera.position) / 9); T0.sp.scale.set(T0.base * k, T0.base * k * 0.625, 1); });
const hideTags = () => TAGS.forEach((T0) => (T0.sp.visible = false));
// zufällige, aber feste Zahlen der Passanten
const crowdNum = (i) => [2, 5, 10, 9, 1, 14, 3, 7, 22, 4, 6, 1, 11, 8, 3, 2, 16, 5, 9, 4, 13, 7, 2, 30, 6, 1][i % 26] + (i >= 26 ? 1 : 0);

// ---------- Zimmer mit Spiegel (aus Video 47) ----------
const DOUBLE = mk({ ...ICH_O }); addStrands(DOUBLE, { n: 520, len: 0.5, part: 0.35, fringe: 0.9, seed: 11 });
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
MW.add(DOUBLE.root);
// Glas (leicht bläulich, Glanzstreifen)
const glassTex = canvasTex(256, 512, (c, w, h) => { c.clearRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "rgba(255,255,255,0.0)"); g.addColorStop(0.42, "rgba(255,255,255,0.0)"); g.addColorStop(0.5, "rgba(255,255,255,0.5)"); g.addColorStop(0.56, "rgba(255,255,255,0.0)"); g.addColorStop(0.68, "rgba(255,255,255,0.25)"); g.addColorStop(0.72, "rgba(255,255,255,0.0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const GLASS = new THREE.Mesh(new THREE.PlaneGeometry(MWD, MHT), new THREE.MeshBasicMaterial({ map: glassTex, color: "#cfe0f0", transparent: true, opacity: 0.18, depthWrite: false, toneMapped: false })); GLASS.position.set(MX, MB + MHT / 2, ZW + 0.004); BRG.add(GLASS);
