// =====================================================================
// Video 46 „Countdown“: Über jedem Kopf läuft die verbleibende Lebenszeit. Nur man selbst sieht sie nicht.
// Figuren, Countdown-Anzeigen, Küche, Kinderzimmer (Nacht/Morgen/Rückblende), Lichtfluss.
// =====================================================================
[MYPL, MYSTAT.root, MEDAL, HAMMER, PAD, CHECK, FLOWERS, PLATE, STACK, BOOK, OPENBOOK, CRIB, RAIN, DINO].forEach((o) => { if (o) o.visible = false; });
CHUNKS.forEach((k) => (k.m.visible = false)); BILLS.forEach((b) => (b.visible = false));
// ---------- Countdown-Anzeige ----------
const YS = 365 * 86400, DS = 86400;
const p2 = (n) => String(Math.floor(n)).padStart(2, "0");
function fmt(sec) {
  if (sec === null || sec === undefined) return null; if (typeof sec === "string") return sec;
  sec = Math.max(0, Math.floor(sec)); const y = Math.floor(sec / YS), d = Math.floor((sec % YS) / DS), r = sec % DS;
  const hms = `${p2(r / 3600)}:${p2((r % 3600) / 60)}:${p2(r % 60)}`;
  return y ? `${y}J ${d}T ${hms}` : d ? `${d}T ${hms}` : hms;
}
const tcol = (sec) => (typeof sec === "string" ? "#b07aff" : sec >= YS ? "#39ff88" : sec >= DS ? "#ffd23a" : sec > 0.5 ? "#ff3347" : "#9aa0a8");
function makeTimer() {
  const cv = document.createElement("canvas"); cv.width = 800; cv.height = 180; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, fog: false })); sp.renderOrder = 5; TOWN.add(sp); sp.visible = false;
  return { cv, tex, sp, key: "" };
}
function drawTimer(tm, txt, col) {
  const key = txt + col; if (key === tm.key) return; tm.key = key;
  const c = tm.cv.getContext("2d"), W2 = 800, H2 = 180; c.clearRect(0, 0, W2, H2);
  c.font = "700 104px 'Lilita One'"; const dw = c.measureText("0").width * 1.02;
  const adv = (ch) => (/[0-9?]/.test(ch) ? dw : c.measureText(ch).width);
  let tw = 0; for (const ch of txt) tw += adv(ch); const iw = 96, pad = 34, bw = Math.min(W2 - 8, tw + iw + pad * 2), x0 = (W2 - bw) / 2;
  c.fillStyle = "rgba(8,10,20,.78)"; c.strokeStyle = col; c.lineWidth = 9; c.shadowColor = col; c.shadowBlur = 26;
  c.beginPath(); c.roundRect(x0, 22, bw, 136, 68); c.fill(); c.stroke(); c.shadowBlur = 0;
  c.font = "84px Emoji, sans-serif"; c.textBaseline = "middle"; c.textAlign = "left"; c.fillText("⏳", x0 + pad - 6, 94);
  const k = Math.min(1, (bw - iw - pad * 2) / tw); c.font = "700 104px 'Lilita One'"; c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 18;
  let x = x0 + pad + iw; c.save(); c.translate(x, 96); c.scale(k, 1); x = 0;
  for (const ch of txt) { const a = adv(ch); c.textAlign = "center"; c.lineWidth = 10; c.strokeStyle = "#05060c"; c.strokeText(ch, x + a / 2, 0); c.fillText(ch, x + a / 2, 0); x += a; }
  c.restore(); tm.tex.needsUpdate = true;
}
// ---------- Figuren ----------
const mk = (o) => tagShadow(makeBlock(o, TOWN));
const MIKA_O = { top: "#ff8a1e", pants: "#3a5a8a", shoe: "#f4f2ee", skin: "#f2c9a0", hair: "#6a3e1e", hairStyle: "short", print: 0 };
const MIKA = mk({ seed: 540, ...MIKA_O, scale: 0.56 });
const MIKA3 = mk({ seed: 541, ...MIKA_O, top: "#ffb85a", scale: 0.3 });
const MAMA = mk({ seed: 512, top: "#ff6b81", pants: "#4a2a3a", coatLen: 1.25, skin: "#f2c9a0", hair: "#a8642e", hairStyle: "bun", scale: 0.6 });
const JONAS = mk({ seed: 560, top: "#2ecc71", pants: "#2c3446", shoe: "#f4f2ee", skin: "#c99772", hair: "#1a1410", hairStyle: "curls", scale: 0.56, bag: "#1f2a44" });
const BAKER = mk({ seed: 561, top: "#f4f2ee", pants: "#e8e2d4", skin: "#efc2a0", hair: "#6a4a2a", hairStyle: "bald", mustache: true, scale: 0.64 });
{ const hm = M("#ffffff", { roughness: 0.8 }); const h = cyl(0.62, 0.55, 0.75, hm, 24); h.position.y = HC + 0.85; BAKER.neck.add(h); const p = sph(0.72, hm, 18); p.scale.y = 0.55; p.position.y = HC + 1.28; BAKER.neck.add(p);
  const ap = box(0.9, 1.0, 0.05, M("#f8f6f0"), 0.02); ap.position.set(0, 1.3, 0.47); BAKER.root.add(ap); }
BAKER.tOff0 = 0.95;
const BREAD = new THREE.Group(); { const bm = M("#c98a3a", { roughness: 0.7 }); const b = sph(0.16, bm, 16); b.scale.set(1.8, 0.8, 1); BREAD.add(b); for (let i = 0; i < 3; i++) { const s = box(0.03, 0.02, 0.2, M("#e8c07a"), 0.01); s.position.set(-0.12 + i * 0.12, 0.11, 0); s.rotation.y = 0.5; BREAD.add(s); } TOWN.add(BREAD); }
const KRUEG = mk({ seed: 534, top: "#8a6a9a", pants: "#4a4238", coatLen: 1.35, skin: "#efc2a0", hair: "#d8d4cc", hairStyle: "bun", glasses: true, scale: 0.58 });
const EXTRA = Array.from({ length: 30 }, (_, i) => mk(randomLook(700 + i, { scale: 0.56 + (i % 4) * 0.02 })));
const BOUQ = [0, 1, 2, 3].map(() => { const f = FLOWERS.clone(); f.visible = true; TOWN.add(f); return f; });
const TEARS = [0, 1, 2, 3].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), TEARM); d.scale.set(0.7, 1.2, 0.6); return d; });
// Lebenszeit der Statisten (Sekunden bei t = 0)
const ELIFE = EXTRA.map((_, i) => { const r = mulberry32(900 + i); const y = i % 9 === 4 ? 0 : 3 + Math.floor(r() * 62); return y * YS + Math.floor(r() * 364) * DS + Math.floor(r() * DS) + (y === 0 ? 40 * DS + Math.floor(r() * 200) * DS : 0); });
// ---------- Küche (unter der Welt, x = 120) ----------
const KITCH = room(120, 7, 6, 3.0, new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.7 }), M("#fff1c8", { roughness: 0.9, side: THREE.DoubleSide }));
{ const km = M("#7ab8a0", { roughness: 0.5 }); plain(4.5, 0.95, 0.7, km, -0.5, 0.475, -2.6, KITCH); plain(4.5, 0.06, 0.74, M("#e8e2d4"), -0.5, 0.97, -2.6, KITCH); plain(4.5, 0.8, 0.4, km, -0.5, 2.1, -2.75, KITCH);
  const t = cyl(0.7, 0.7, 0.06, M("#d8b07a"), 28); t.position.set(0, 0.78, 0.2); KITCH.add(t); const p = cyl(0.06, 0.06, 0.76, M("#5a3a24"), 8); p.position.set(0, 0.39, 0.2); KITCH.add(p);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), M("#cfe8ff", { emissive: "#e6f4ff", emissiveIntensity: 0.9 })); w.position.set(3.48, 1.8, -0.5); w.rotation.y = -Math.PI / 2; KITCH.add(w);
  const fr = canvasTex(256, 200, (c, w2, h2) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w2, h2); c.fillStyle = "#ff6b81"; c.font = "700 54px 'Lilita One'"; c.textAlign = "center"; c.fillText("MAMA ♥ MIKA", w2 / 2, 118); });
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.78), new THREE.MeshStandardMaterial({ map: fr })); pic.position.set(1.6, 1.9, -2.98); KITCH.add(pic);
  const mug = cyl(0.07, 0.07, 0.14, M("#ffffff"), 14); mug.position.set(0.3, 0.88, 0.0); KITCH.add(mug); }
// ---------- Kinderzimmer (x = 200) ----------
const BED = room(200, 6, 5, 3.0, new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.7 }), M("#c9d8f2", { roughness: 0.9, side: THREE.DoubleSide }));
const BEDX = -1.2, BEDZ = -1.0, BTOP = 0.55;   // Bett (lokal): x −2.3…−0.1, z −1.7…−0.3
{ plain(2.3, 0.35, 1.5, M("#6a4a32"), BEDX, 0.18, BEDZ, BED); plain(2.2, 0.2, 1.4, M("#f4f2ee", { roughness: 0.9 }), BEDX, 0.45, BEDZ, BED);
  plain(0.12, 1.1, 1.5, M("#6a4a32"), BEDX - 1.18, 0.55, BEDZ, BED); const pil = box(0.45, 0.14, 0.9, M("#ffffff", { roughness: 0.9 }), 0.06); pil.position.set(BEDX - 0.85, 0.6, BEDZ); BED.add(pil);
  const bl = box(1.3, 0.08, 1.46, M("#3d6bff", { roughness: 0.95 }), 0.04); bl.position.set(BEDX + 0.4, 0.58, BEDZ); BED.add(bl);
  plain(0.5, 0.55, 0.45, M("#8a6a4a"), -2.65, 0.28, -2.0, BED); const lp = cyl(0.12, 0.16, 0.3, M("#ffe7a8", { emissive: "#ffcf6a", emissiveIntensity: 0.9 }), 14); lp.position.set(-2.65, 0.72, -2.0); BED.add(lp);
  const ps = canvasTex(256, 360, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#1a1f4a"); g.addColorStop(1, "#7a3cff"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#ffe14a"; c.font = "700 64px 'Lilita One'"; c.textAlign = "center"; c.fillText("GALAXY", w / 2, 300); c.beginPath(); c.arc(w / 2, 140, 70, 0, 7); c.fill(); });
  const po = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.12), new THREE.MeshStandardMaterial({ map: ps })); po.position.set(-2.99, 1.8, 0.6); po.rotation.y = Math.PI / 2; BED.add(po);
  plain(1.2, 0.06, 0.6, M("#f4f2ee"), 1.9, 0.76, -2.1, BED); for (const x of [1.35, 2.45]) plain(0.06, 0.76, 0.55, M("#333"), x, 0.38, -2.1, BED); }
const WIN = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), new THREE.MeshBasicMaterial({ color: "#1a2a5a", toneMapped: false })); WIN.position.set(0.9, 1.75, -2.49); BED.add(WIN);
{ const fm = M("#ffffff"); plain(1.45, 0.08, 0.06, fm, 0.9, 2.32, -2.47, BED); plain(1.45, 0.08, 0.06, fm, 0.9, 1.18, -2.47, BED); plain(0.06, 1.2, 0.06, fm, 0.9, 1.75, -2.47, BED); plain(0.08, 1.2, 0.06, fm, 0.2, 1.75, -2.47, BED); plain(0.08, 1.2, 0.06, fm, 1.6, 1.75, -2.47, BED); }
const MOON = new THREE.Mesh(new THREE.CircleGeometry(0.13, 24), new THREE.MeshBasicMaterial({ color: "#fff6d0", toneMapped: false })); MOON.position.set(1.25, 2.0, -2.485); BED.add(MOON);
const CLOCK = { c: document.createElement("canvas"), k: "" }; CLOCK.c.width = CLOCK.c.height = 256; CLOCK.tex = new THREE.CanvasTexture(CLOCK.c); CLOCK.tex.colorSpace = THREE.SRGBColorSpace;
function setClock(min) { const k = Math.floor(min); if (k === CLOCK.k) return; CLOCK.k = k; const c = CLOCK.c.getContext("2d"); c.clearRect(0, 0, 256, 256); c.fillStyle = "#ffffff"; c.strokeStyle = "#2a2e36"; c.lineWidth = 14; c.beginPath(); c.arc(128, 128, 118, 0, 7); c.fill(); c.stroke();
  c.fillStyle = "#2a2e36"; for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI; c.fillRect(128 + Math.sin(a) * 96 - 4, 128 - Math.cos(a) * 96 - 10, 8, 20); }
  const hand = (a, l, w) => { c.save(); c.translate(128, 128); c.rotate(a); c.fillRect(-w / 2, -l, w, l + 12); c.restore(); }; const h = (k / 60) % 12, m = k % 60; hand(h / 6 * Math.PI, 62, 12); c.fillStyle = "#e2232b"; hand(m / 30 * Math.PI, 92, 7); CLOCK.tex.needsUpdate = true; }
setClock(23 * 60); const CLK = new THREE.Mesh(new THREE.CircleGeometry(0.28, 32), new THREE.MeshStandardMaterial({ map: CLOCK.tex, roughness: 0.5 })); CLK.position.set(-1.0, 2.25, -2.48); BED.add(CLK);
const BEDL = BED.children.find((o) => o.isPointLight); const LAMPL = new THREE.PointLight("#ffc070", 3, 6, 1.4); LAMPL.position.set(-2.6, 1.0, -1.6); BED.add(LAMPL);
const MOONL = new THREE.PointLight("#8aa8ff", 2, 9, 1.2); MOONL.position.set(0.9, 1.8, -1.4); BED.add(MOONL);
const SUNL = new THREE.PointLight("#ffd9a0", 0, 10, 1.0); SUNL.position.set(0.9, 2.0, -1.6); BED.add(SUNL);
// ---------- Lichtfluss (Zeit fließt von Mama zu Mika) ----------
const FLOW = Array.from({ length: 46 }, (_, i) => { const s = glow(i % 3 ? "#ffd27a" : "#9ef0ff", 0.18 + (i % 4) * 0.05, 0.9); TOWN.add(s); s.visible = false; return s; });
const AURA = [glow("#ffd27a", 1.6, 0.5), glow("#9ef0ff", 1.4, 0.4)]; AURA.forEach((a) => { TOWN.add(a); a.visible = false; });
[KITCH, BED].forEach((g) => g.children.forEach((o) => { if (o.isPointLight && o !== LAMPL && o !== MOONL && o !== SUNL) { o.intensity = 4; o.position.z = 1.0; } }));
