// =====================================================================
// ZONE (Video 130 „Spielautomat“): Casino x 0 · Gehirn x 200 · Tauben-Labor x 400
// =====================================================================
// ---------- Spielautomat (Walzen aus Symbol-Kacheln, Hebel, Display) ----------
const SYMS = ["7", "🍒", "🔔", "🍋", "💎", "BAR", "🍉", "⭐"], NS = SYMS.length, RR = 0.17;
const symTex = SYMS.map((s) => canvasTex(256, 216, (c, w, h) => { c.fillStyle = "#fbf6ea"; c.fillRect(0, 0, w, h); c.strokeStyle = "#d8cfb8"; c.lineWidth = 6; c.strokeRect(0, 0, w, h); c.textAlign = "center"; c.textBaseline = "middle";
  if (s === "7") { c.font = "190px 'Lilita One'"; c.fillStyle = "#e3262b"; c.strokeStyle = "#5a0a0a"; c.lineWidth = 10; c.strokeText("7", w / 2, h / 2 + 10); c.fillText("7", w / 2, h / 2 + 10); }
  else if (s === "BAR") { c.fillStyle = "#1a1a1a"; c.fillRect(30, 60, w - 60, h - 120); c.font = "86px 'Lilita One'"; c.fillStyle = "#ffe14a"; c.fillText("BAR", w / 2, h / 2 + 4); }
  else { c.font = "150px 'Emoji'"; c.fillText(s, w / 2, h / 2 + 8); } }));
function makeSlot(sc = 1) { const g = new THREE.Group(); g.scale.setScalar(sc); ZONE.add(g);
  const red = M("#c8202a", { roughness: 0.35, metalness: 0.2 }), gold = M("#f2c418", { metalness: 0.85, roughness: 0.25 }), dark = M("#15121c", { roughness: 0.5 });
  const b = box(1.1, 1.9, 0.8, red, 0.06); b.position.set(0, 0.95, 0); b.castShadow = b.receiveShadow = true; g.add(b);
  const top = box(1.1, 0.36, 0.8, red, 0.06); top.position.set(0, 2.06, 0); top.castShadow = true; g.add(top);
  const sign = signMesh("777", 0.9, 0.3, "#14081e", "#ffe14a", 220, { glow: 1.4 }); sign.position.set(0, 2.02, 0.41); g.add(sign);
  // Walzenfenster
  plain(0.92, 0.5, 0.08, dark, 0, 1.3, 0.38, g); const reels = [-0.25, 0, 0.25].map((x) => { const R = new THREE.Group(); R.position.set(x, 1.3, 0.3); g.add(R);
    const dr = cyl(RR * 0.97, RR * 0.97, 0.22, M("#b8b2a6"), 24); dr.rotation.z = PI / 2; R.add(dr);
    SYMS.forEach((_, j) => { const th = j * 2 * PI / NS; const p = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 2 * RR * Math.tan(PI / NS) * 1.02), new THREE.MeshBasicMaterial({ map: symTex[j], color: "#c9c3b6" })); p.position.set(0, RR * Math.sin(th), RR * Math.cos(th)); p.rotation.x = -th; R.add(p); }); return R; });
  for (const [w, h, x, y] of [[1.0, 0.09, 0, 1.53], [1.0, 0.09, 0, 1.07], [0.06, 0.5, -0.47, 1.3], [0.06, 0.5, 0.47, 1.3], [0.03, 0.42, -0.125, 1.3], [0.03, 0.42, 0.125, 1.3]]) plain(w, h, 0.06, gold, x, y, 0.45, g);
  const line = box(0.86, 0.012, 0.01, new THREE.MeshBasicMaterial({ color: "#ff2b4a", toneMapped: false })); line.position.set(0, 1.3, 0.495); g.add(line);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.38), new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.3 })); glass.position.set(0, 1.3, 0.49); g.add(glass);
  // Display
  const scC = document.createElement("canvas"); scC.width = 512; scC.height = 160; const scT = new THREE.CanvasTexture(scC); scT.colorSpace = THREE.SRGBColorSpace;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.25), new THREE.MeshBasicMaterial({ map: scT, toneMapped: false })); scr.position.set(0, 0.86, 0.41); g.add(scr);
  plain(1.0, 0.08, 0.3, gold, 0, 0.66, 0.5, g); const btn = sph(0.06, new THREE.MeshStandardMaterial({ color: "#39ff88", emissive: "#39ff88", emissiveIntensity: 0.8 }), 14); btn.position.set(0.3, 0.72, 0.6); g.add(btn);
  // Hebel rechts
  const lev = new THREE.Group(); lev.position.set(0.62, 1.05, 0.05); g.add(lev); const base = cyl(0.08, 0.08, 0.12, gold, 16); base.rotation.z = PI / 2; lev.add(base); const arm = cyl(0.025, 0.025, 0.6, M("#c8ccd4", { metalness: 0.9, roughness: 0.2 }), 10); arm.position.set(0.05, 0.3, 0); lev.add(arm); const ball = sph(0.08, M("#e3262b", { roughness: 0.3 }), 16); ball.position.set(0.05, 0.62, 0); lev.add(ball);
  // Lichterkette
  const bulbs = []; for (let i = 0; i < 22; i++) { const u = i / 21; const bb = sph(0.025, new THREE.MeshBasicMaterial({ color: "#fff2b0", toneMapped: false }), 8); bb.position.set(i < 11 ? -0.56 : 0.56, 0.25 + (i % 11) / 10 * 1.6, 0.42); g.add(bb); bulbs.push(bb); }
  const lamp = new THREE.PointLight("#ffcf6a", 1.2, 4, 1.6); lamp.position.set(0, 1.4, 1.0); g.add(lamp);
  return { g, reels, lev, bulbs, scC, scT, scr, lamp, key: "" }; }
function screenDraw(S, a, b, col = "#39ff88") { const key = a + b + col; if (S.key === key) return; S.key = key; const c = S.scC.getContext("2d"); c.fillStyle = "#06120a"; c.fillRect(0, 0, 512, 160); c.textAlign = "center";
  c.fillStyle = "#9ab0a0"; c.font = "46px 'Lilita One'"; c.fillText(a, 256, 60); c.fillStyle = col; c.font = "72px 'Lilita One'"; c.fillText(b, 256, 135); S.scT.needsUpdate = true; }
// Walzenwinkel: Symbol j vorne bei Winkel j·2π/N
const symA = (j) => j * 2 * PI / NS;
function reelAt(R, t, t0, ts, j, spins = 4) { const end = symA(j) + 2 * PI * 50; if (t < t0) { R.rotation.x = end - 2 * PI * spins; return; } // Startpos: gleiche Position wie Ende (−spins Umdrehungen)
  const u = clamp((t - t0) / (ts - t0)); const k = 1 - Math.pow(1 - u, 2.2); let a = end - 2 * PI * spins * (1 - k); if (u >= 1) a = end + 0.12 * Math.sin((t - ts) * 22) * Math.exp(-(t - ts) * 7); R.rotation.x = a; }
// ---------- Casino ----------
const CAS = V(0, 0, 0);
{ const carpet = canvasTex(512, 512, (c, w, h) => { c.fillStyle = "#5a0e1e"; c.fillRect(0, 0, w, h); const r = mulberry32(8); for (let i = 0; i < 90; i++) { c.strokeStyle = ["#f2c418", "#1a4a8a", "#ff6a3a"][i % 3]; c.lineWidth = 6; c.beginPath(); c.arc(r() * w, r() * h, 10 + r() * 30, 0, 2 * PI); c.stroke(); } }, [8, 8]);
  const fl = mesh(new THREE.PlaneGeometry(40, 40).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: carpet, roughness: 0.9 }), 0, 0, 0); fl.receiveShadow = true; ZONE.add(fl);
  plain(40, 8, 0.3, M("#1a0e24", { roughness: 0.8 }), 0, 4, -6); const ceil = mesh(new THREE.PlaneGeometry(40, 40).rotateX(PI / 2), M("#0e0a14"), 0, 5.5, 0); ZONE.add(ceil);
  for (let i = 0; i < 6; i++) { const s = box(10, 0.05, 0.08, new THREE.MeshBasicMaterial({ color: ["#ff2bd6", "#00e5ff", "#ffe14a"][i % 3], toneMapped: false })); s.position.set(0, 5.4, -5 + i * 2); ZONE.add(s); }
  const r = mulberry32(5); for (let i = 0; i < 60; i++) { const g = glow(["#ff2bd6", "#ffe14a", "#00e5ff", "#ff6a3a"][i % 4], 0.2 + r() * 0.5, 0.35); g.position.set((r() - 0.5) * 16, 0.5 + r() * 4.5, -5.6 + r() * 3); ZONE.add(g); } }
const SLOT = makeSlot(1); SLOT.g.position.set(0, 0, 0);
// Reihe weiterer Automaten (Hintergrund)
const BGSLOTS = []; for (const [x, z, ry] of [[-1.35, -0.2, 0.15], [1.45, -0.2, -0.15], [-2.7, -0.6, 0.3], [2.8, -0.6, -0.3], [-4.0, -1.2, 0.45], [4.1, -1.2, -0.45], [-1.4, -3.6, 0], [0, -3.6, 0], [1.4, -3.6, 0]]) { const s = makeSlot(0.95); s.g.position.set(x, 0, z); s.g.rotation.y = ry; s.reels.forEach((R, i) => (R.rotation.x = symA((i * 3 + Math.round(x * 7)) % NS))); screenDraw(s, "GUTHABEN", "0,00 €", "#ff6a6a"); BGSLOTS.push(s); }
const casL = new THREE.PointLight("#ffd0a0", 16, 14, 1.4); casL.position.set(0, 4.2, 2.5); ZONE.add(casL);
// Münzen + Konfetti
const COINM = M("#f2c418", { metalness: 0.85, roughness: 0.25 }); const COINS = Array.from({ length: 40 }, () => { const c = cyl(0.06, 0.06, 0.015, COINM, 16); c.rotation.x = PI / 2; c.visible = false; ZONE.add(c); return c; });
const CONF = Array.from({ length: 80 }, (_, i) => { const c = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.03), new THREE.MeshBasicMaterial({ color: NEONC[i % 8], side: THREE.DoubleSide, toneMapped: false })); c.visible = false; ZONE.add(c); return c; });
// ---------- Gehirn ----------
const BRN = V(200, 0, 0);
{ const fl = mesh(new THREE.CircleGeometry(20, 48).rotateX(-PI / 2), M("#141030", { roughness: 0.4, metalness: 0.3 }), BRN.x, 0, BRN.z); fl.receiveShadow = true; ZONE.add(fl);
  const r = mulberry32(12); for (let i = 0; i < 70; i++) { const g = glow(["#7a5cff", "#00e5ff", "#ff2bd6"][i % 3], 0.2 + r() * 0.4, 0.3); g.position.set(BRN.x + (r() - 0.5) * 14, r() * 7, BRN.z - 6 + r() * 5); ZONE.add(g); } }
const BR = makeBrain(); BR.g.scale.setScalar(1.6); BR.g.position.set(BRN.x, 2.3, BRN.z); ZONE.add(BR.g);
const DOPA = Array.from({ length: 60 }, (_, i) => { const s = glow(i % 3 ? "#ffd84a" : "#ffffff", 0.18, 0); ZONE.add(s); return s; });
const SLOT2 = makeSlot(0.8); SLOT2.g.position.set(BRN.x + 1.9, 0, BRN.z + 0.6); SLOT2.g.rotation.y = -0.5; screenDraw(SLOT2, "EINSATZ", "1,00 €");
const brL = new THREE.PointLight("#c8b8ff", 12, 12, 1.4); brL.position.set(BRN.x + 1, 4.5, BRN.z + 3); ZONE.add(brL);
// Dopamin-Anzeige (Canvas)
const gC = document.createElement("canvas"); gC.width = 420; gC.height = 760; const gT = new THREE.CanvasTexture(gC); gT.colorSpace = THREE.SRGBColorSpace;
const GAUGE = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.0), new THREE.MeshBasicMaterial({ map: gT, transparent: true, depthTest: false, toneMapped: false })); GAUGE.renderOrder = 12; GAUGE.visible = false; ZONE.add(GAUGE); let gKey = "";
function gaugeDraw(v, lab) { const key = v.toFixed(2) + lab; if (key === gKey) return; gKey = key; const c = gC.getContext("2d"), w = 420, h = 760; c.clearRect(0, 0, w, h);
  c.fillStyle = "rgba(14,10,26,0.92)"; c.beginPath(); c.roundRect(8, 8, w - 16, h - 16, 40); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 7; c.stroke();
  c.textAlign = "center"; c.font = "62px 'Lilita One'"; c.fillStyle = "#ffe14a"; c.fillText("DOPAMIN", w / 2, 85);
  const x0 = 140, y0 = 130, bh = 480, bw = 140; c.fillStyle = "rgba(255,255,255,0.15)"; c.beginPath(); c.roundRect(x0, y0, bw, bh, 40); c.fill();
  const fh = Math.max(40, bh * v); const gr = c.createLinearGradient(0, y0 + bh, 0, y0); gr.addColorStop(0, "#ff8a00"); gr.addColorStop(1, "#ffe14a"); c.fillStyle = gr; c.beginPath(); c.roundRect(x0, y0 + bh - fh, bw, fh, 40); c.fill();
  c.font = "54px 'Lilita One', 'Emoji'"; c.fillStyle = "#fff"; c.fillText(lab, w / 2, h - 70); gT.needsUpdate = true; }
// ---------- Tauben-Labor ----------
const LAB = V(400, 0, 0);
{ const fl = mesh(new THREE.PlaneGeometry(30, 30).rotateX(-PI / 2), M("#5a6478", { roughness: 0.6 }), LAB.x, 0, LAB.z); fl.receiveShadow = true; ZONE.add(fl); plain(30, 6, 0.3, M("#3c4a5e", { roughness: 0.8 }), LAB.x, 3, LAB.z - 4);
  const wall = M("#9fd0c8", { roughness: 0.5 }); plain(2.4, 0.1, 1.6, wall, LAB.x, 0.05, LAB.z); plain(2.4, 1.5, 0.08, wall, LAB.x, 0.8, LAB.z - 0.8); plain(0.08, 1.5, 1.6, wall, LAB.x - 1.2, 0.8, LAB.z); plain(0.08, 1.5, 1.6, wall, LAB.x + 1.2, 0.8, LAB.z);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), new THREE.MeshStandardMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.12, roughness: 0.05 })); gl.position.set(LAB.x, 0.8, LAB.z + 0.8); ZONE.add(gl);
  plain(2.5, 0.08, 1.7, M("#8a94a8", { metalness: 0.5 }), LAB.x, 1.58, LAB.z);
  const desk = M("#6a7a8a"); plain(3.5, 0.9, 1.0, desk, LAB.x - 3.2, 0.45, LAB.z - 2.5); plain(0.9, 0.6, 0.06, M("#1a2030"), LAB.x - 3.2, 1.3, LAB.z - 2.7); }
const KEY = cyl(0.12, 0.12, 0.04, new THREE.MeshStandardMaterial({ color: "#ff3a3a", emissive: "#ff3a3a", emissiveIntensity: 0.6 }), 20); KEY.rotation.z = PI / 2; KEY.position.set(LAB.x + 1.14, 0.62, LAB.z - 0.05); ZONE.add(KEY);
const HOPPER = box(0.3, 0.14, 0.2, M("#4a5060", { metalness: 0.5 })); HOPPER.position.set(LAB.x + 1.04, 0.17, LAB.z + 0.4); HOPPER.rotation.y = PI / 2; ZONE.add(HOPPER);
const GRAINS = Array.from({ length: 24 }, () => { const s = sph(0.022, M("#e8b84a"), 8); s.visible = false; ZONE.add(s); return s; });
function makePigeon() { const g = new THREE.Group(); const grey = clay("#8a92a8", 0.6), dk = clay("#5a6278", 0.6);
  const body = sph(0.22, grey, 20); body.scale.set(0.85, 0.85, 1.25); body.position.y = 0.3; g.add(body); const neck = new THREE.Group(); neck.position.set(0, 0.42, 0.18); g.add(neck);
  const nk = sph(0.1, clay("#6a8a8a", 0.4), 14); nk.scale.set(1, 1.2, 1); nk.position.set(0, 0.04, 0.02); neck.add(nk); const head = sph(0.095, grey, 16); head.position.set(0, 0.14, 0.07); neck.add(head);
  const beak = mesh(new THREE.ConeGeometry(0.025, 0.08, 8), clay("#e8c070", 0.5)); beak.rotation.x = PI / 2; beak.position.set(0, 0.13, 0.18); neck.add(beak);
  for (const s of [-1, 1]) { const e = sph(0.022, M("#ff8a20"), 8); e.position.set(s * 0.06, 0.17, 0.12); neck.add(e); const p = sph(0.011, M("#111"), 6); p.position.set(s * 0.068, 0.17, 0.135); neck.add(p);
    const w = sph(0.16, dk, 14); w.scale.set(0.35, 0.6, 1.1); w.position.set(s * 0.17, 0.32, -0.03); g.add(w); const l = cyl(0.012, 0.012, 0.16, clay("#d86a6a"), 6); l.position.set(s * 0.06, 0.08, 0.02); g.add(l); }
  const tail = sph(0.12, dk, 10); tail.scale.set(0.8, 0.3, 1.4); tail.position.set(0, 0.28, -0.3); g.add(tail); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return { g, neck }; }
const PIG = makePigeon(); PIG.g.position.set(LAB.x + 0.55, 0.1, LAB.z - 0.05); PIG.g.scale.setScalar(1.4); ZONE.add(PIG.g);
const labL = new THREE.PointLight("#fff2dc", 6, 10, 1.4); labL.position.set(LAB.x + 1, 3.2, LAB.z + 2.5); ZONE.add(labL);
// ---------- Schilder ----------
mk("dopa", "DOPAMIN", "#ffe14a", 4.4, 190); mk("kein", "❌ kein Glücksstoff", "#ff6a6a", 5.4, 105); mk("vor", "✅ Vorfreude-Stoff", "#7aff9a", 5.4, 105);
mk("t1", "TRICK 1", "#ffffff", 4, 190); mk("t2", "TRICK 2", "#ff6aa8", 4, 190); mk("t3", "TRICK 3", "#6ad8ff", 4, 190); mk("nie", "Wann kommt der Gewinn?", "#ffffff", 5.4, 100);
mk("taube", "Tauben-Test", "#ffe14a", 4.4, 150); mk("manch", "nur manchmal Futter", "#ffffff", 5.4, 110); mk("beinahe", "BEINAHE-GEWINN", "#ffb02a", 5.4, 125);
mk("nochmal", "NOCHMAL!", "#ffe14a", 4.4, 170); mk("einsatz", "Einsatz: 1 €", "#ffffff", 4.6, 140); mk("gew", "Gewinn: 0,50 €", "#7aff9a", 4.6, 130); mk("minus", "= 50 Cent MINUS", "#ff4a4a", 5, 125);
mk("haus", "Der Automat gewinnt immer", "#ffe14a", 5.6, 100); mk("weg", "Geld weg 💸", "#ff6a6a", 4.6, 140); mk("knapp", "SO KNAPP!", "#ff4a4a", 4.4, 170);
inst.flush();
// ---------- Figuren ----------
const DU = tagShadow(makeBlock({ seed: 711, top: "#2e6ad8", pants: "#2c3446", shoe: "#f4f2ee", skin: "#e8b890", hair: "#2a1a10", hairStyle: "short", scale: 0.4 }, ZONE));
