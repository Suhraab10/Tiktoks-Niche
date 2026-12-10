
// =====================================================================
// Video 44 „Stirn“: Alles, was ein Mann sagt, bleibt auf seiner Stirn stehen.
// Neue Orte (Bad, Küche, Büro unter der Welt), Bushaltestelle, Steuer-Plakat, Figuren, Stirn-Schrift.
// =====================================================================
// alte Requisiten aus Video 42 ausblenden
[MYPL, MYSTAT.root, MEDAL, HAMMER, PAD, CHECK, FLOWERS, PLATE, STACK, BOOK, OPENBOOK, CRIB, RAIN, DINO].forEach((o) => { if (o) o.visible = false; });
CHUNKS.forEach((k) => (k.m.visible = false)); BILLS.forEach((b) => (b.visible = false));
const OLD = blocks.filter((c) => c !== LADY);
// ---------- Stirn-Schrift ----------
function brTex(text, col = "#111", bg = null) {
  return canvasTex(1024, 256, (c, w, h) => { if (bg) { c.fillStyle = bg; c.fillRect(0, 0, w, h); }
    const words = text.split(" "); let lines = [text], fs = 150; const fit = (ls, f) => { c.font = `700 ${f}px 'Lilita One'`; return ls.every((l) => c.measureText(l).width < w * 0.94) && ls.length * f * 1.02 < h * 0.98; };
    for (let n = 1; n <= 4; n++) { const per = Math.ceil(words.length / n); const ls = []; for (let i = 0; i < words.length; i += per) ls.push(words.slice(i, i + per).join(" ")); let f = 170; while (f > 30 && !fit(ls, f)) f -= 4; if (n === 1 || f > fs) { fs = f; lines = ls; } if (f >= 120) break; }
    c.font = `700 ${fs}px 'Lilita One'`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
    lines.forEach((l, i) => { const y = h / 2 + (i - (lines.length - 1) / 2) * fs * 1.0; c.lineWidth = fs * 0.16; c.strokeStyle = "rgba(255,255,255,.85)"; c.strokeText(l, w / 2, y); c.fillStyle = col; c.fillText(l, w / 2, y); }); });
}
// Text auf die Stirn kleben (Gesichtsraum: Brauen bei y 0.24, Kopfradius ~0.52)
function brow(c, text, col = "#111", o = {}) {
  const face = c.mouth.parent; const r = o.r || 0.47, hh = o.h || 0.2, a = o.a || 0.78;
  const g = new THREE.CylinderGeometry(r, r, hh, 32, 1, true, -a, 2 * a);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: brTex(text, col, o.bg), transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.position.set(0, o.y || 0.36, -0.04); m.rotation.x = -0.12; face.add(m); m.visible = false; (c.brows2 ||= []).push(m); return m;
}
// ---------- Räume unter der Welt ----------
const tileT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#e8f2f4"; c.fillRect(0, 0, w, h); c.fillStyle = "#c8d6da"; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 2, h); for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 2); }, [4, 2]);
const BATH = room(80, 5, 5, 3.0, M("#c8d0d4", { roughness: 0.5 }), new THREE.MeshStandardMaterial({ map: tileT, roughness: 0.5, side: THREE.DoubleSide }));
{ plain(1.4, 0.9, 0.6, M("#f4f2ee", { roughness: 0.3 }), 0, 0.45, -2.2, BATH); const mi = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.0), new THREE.MeshStandardMaterial({ color: "#bcd8e8", metalness: 0.9, roughness: 0.05 })); mi.position.set(0, 1.75, -2.48); BATH.add(mi);
  plain(0.08, 0.3, 0.08, M("#c8ccd0", { metalness: 0.8 }), 0, 1.05, -2.35, BATH); }
const SPONGE = box(0.22, 0.12, 0.14, M("#ffd23a", { roughness: 0.95 }), 0.03); TOWN.add(SPONGE);
const FOAM = new THREE.Group(); for (let i = 0; i < 9; i++) { const b = sph(0.05 + (i % 3) * 0.02, M("#ffffff", { roughness: 0.3 }), 10); b.position.set((i % 3 - 1) * 0.09, Math.floor(i / 3) * 0.06, 0); FOAM.add(b); } TOWN.add(FOAM);
const KITCH = room(120, 7, 6, 3.0, new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.7 }), M("#fff1c8", { roughness: 0.9, side: THREE.DoubleSide }));
{ const km = M("#7ab8a0", { roughness: 0.5 }); plain(4.5, 0.95, 0.7, km, -0.5, 0.475, -2.6, KITCH); plain(4.5, 0.06, 0.74, M("#e8e2d4"), -0.5, 0.97, -2.6, KITCH); plain(4.5, 0.8, 0.4, km, -0.5, 2.1, -2.75, KITCH);
  const t = cyl(0.7, 0.7, 0.06, M("#d8b07a"), 28); t.position.set(1.2, 0.78, 0.4); KITCH.add(t); const p = cyl(0.06, 0.06, 0.76, M("#5a3a24"), 8); p.position.set(1.2, 0.39, 0.4); KITCH.add(p);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), M("#cfe8ff", { emissive: "#e6f4ff", emissiveIntensity: 0.9 })); w.position.set(3.48, 1.8, -0.5); w.rotation.y = -Math.PI / 2; KITCH.add(w);
  const fr = canvasTex(256, 200, (c, w2, h2) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w2, h2); c.fillStyle = "#e2232b"; c.font = "700 64px 'Lilita One'"; c.textAlign = "center"; c.fillText("♥ 20 JAHRE ♥", w2 / 2, 120); });
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.78), new THREE.MeshStandardMaterial({ map: fr })); pic.position.set(1.6, 1.9, -2.98); KITCH.add(pic); }
const OFFICE = room(160, 7, 6, 3.0, M("#8a8f98", { roughness: 0.8 }), M("#eef0f2", { roughness: 0.9, side: THREE.DoubleSide }));
{ plain(2.4, 0.08, 1.2, M("#f4f2ee", { roughness: 0.3 }), 0, 0.78, -0.8, OFFICE); for (const x of [-1.1, 1.1]) plain(0.06, 0.78, 1.1, M("#333"), x, 0.39, -0.8, OFFICE);
  plain(0.5, 0.35, 0.05, M("#151515"), 0.5, 1.0, -1.1, OFFICE); const s = signMesh("PERSONALABTEILUNG", 3.0, 0.45, "#1f2a44", "#ffffff", 70); s.position.set(0, 2.4, -2.98); OFFICE.add(s);
  const dr = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.2), M("#6a4022")); dr.position.set(-3.48, 1.1, 1.2); dr.rotation.y = Math.PI / 2; OFFICE.add(dr); const ex = signMesh("AUSGANG", 0.9, 0.3, "#1aa84a", "#ffffff", 80); ex.position.set(-3.47, 2.45, 1.2); ex.rotation.y = Math.PI / 2; OFFICE.add(ex); }
chair(160, 0.55, Math.PI); chair(160, -1.85, 0); TOWN.children.slice(-2).forEach((g) => (g.position.y = -200));
// ---------- Bushaltestelle (Südseite) ----------
const BUS = V(-2, 0, 15.3);
{ const g = new THREE.Group(); g.position.copy(BUS); TOWN.add(g); const fm = M("#2e3440", { metalness: 0.5, roughness: 0.4 }); for (const x of [-1.9, 1.9]) plain(0.1, 2.6, 0.1, fm, x, 1.3, 0.55, g); plain(4.2, 0.1, 1.5, fm, 0, 2.62, 0, g);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.2), new THREE.MeshStandardMaterial({ color: "#bfe0ff", transparent: true, opacity: 0.25, roughness: 0.05 })); gl.position.set(0, 1.45, 0.62); g.add(gl);
  plain(3.0, 0.08, 0.45, M("#c0392b"), 0, 0.5, 0.3, g); for (const x of [-1.3, 1.3]) plain(0.08, 0.5, 0.08, fm, x, 0.25, 0.3, g);
  const s = signMesh("H", 0.6, 0.6, "#ffd23a", "#1a7a2a", 120); s.position.set(2.4, 2.6, 0); g.add(s); plain(0.08, 2.6, 0.08, fm, 2.4, 1.3, -0.05, g); }
// Steuer-Plakat vorm Finanzamt
const TAXB = new THREE.Group(); { const t = canvasTex(512, 640, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#151a24"; c.font = "700 88px 'Lilita One'"; c.textAlign = "center"; c.fillText("STEUERN", w / 2, 110);
    c.fillStyle = "#e2232b"; c.beginPath(); c.moveTo(w / 2, 150); c.lineTo(w / 2 + 130, 330); c.lineTo(w / 2 + 55, 330); c.lineTo(w / 2 + 55, 470); c.lineTo(w / 2 - 55, 470); c.lineTo(w / 2 - 55, 330); c.lineTo(w / 2 - 130, 330); c.fill(); c.font = "700 120px 'Lilita One'"; c.fillText("+20 %", w / 2, 600); c.strokeStyle = "#151a24"; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.0), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); p.position.set(0, 2.6, 0.07); TAXB.add(p); plain(2.6, 3.2, 0.1, M("#2a2e36"), 0, 2.6, 0, TAXB); for (const x of [-1, 1]) plain(0.14, 1.1, 0.14, M("#2a2e36"), x, 0.55, 0, TAXB);
  TAXB.position.set(-12.2, 0, 1.6); TAXB.rotation.y = 0.3; TOWN.add(TAXB); }
// Eiswagen-Sonne: Eis in der Hand
const ICE = new THREE.Group(); { const k = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 12), M("#d8a060")); k.rotation.x = Math.PI; ICE.add(k); const b = sph(0.08, M("#ff9ac8"), 14); b.position.y = 0.13; ICE.add(b); TOWN.add(ICE); }
const SWEAT = []; for (let i = 0; i < 4; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshStandardMaterial({ color: "#9fd8ff", roughness: 0.05, transparent: true, opacity: 0.85 })); d.scale.set(0.7, 1.2, 0.6); SWEAT.push(d); }
// Herzen
const HEARTS = []; { const t = canvasTex(128, 128, (c) => { c.font = "100px Emoji, sans-serif"; c.textAlign = "center"; c.fillText("❤️", 64, 104); }); for (let i = 0; i < 8; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(0.25, 0.25, 1); TOWN.add(s); HEARTS.push(s); } }
const PHONE2 = RB(0.12, 0.22, 0.03, M("#111"), 0.02); TOWN.add(PHONE2);
// ---------- Figuren ----------
const mk = (o) => tagShadow(makeBlock(o, TOWN));
const WALK = [["#2e86c1", "#3a2214", "short", "SCHÖNES WETTER HEUTE"], ["#27ae60", "#1a1410", "bald", "WO IST MEIN HANDY?"], ["#e67e22", "#a8642e", "short", "ICH HAB HUNGER"], ["#8e44ad", "#6a3e1e", "bald", "BIN GLEICH DA"]]
  .map(([top, hair, hs, txt], i) => { const c = mk({ seed: 500 + i, top, pants: PANTC[i], skin: SKINS[i * 2 + 1], hair, hairStyle: hs, beard: i === 2, scale: 0.6 + (i % 2) * 0.02 }); c.txt = brow(c, txt); return c; });
const SCRUB = mk({ seed: 510, top: "#f4f2ee", pants: "#3a6ea5", skin: "#e8b896", hair: "#3a2214", hairStyle: "bald", scale: 0.6 }); SCRUB.txt = brow(SCRUB, "UPS, FALSCHE NUMMER");
const PAPA = mk({ seed: 511, top: "#3a6ea5", pants: "#3a3228", skin: "#efc2a0", hair: "#6a4a2a", hairStyle: "bald", mustache: true, scale: 0.63 }); PAPA.txt = brow(PAPA, "ICH LIEBE DICH", "#e2232b");
const MAMA = mk({ seed: 512, top: "#ff6b81", pants: "#4a2a3a", coatLen: 1.25, skin: "#f2c9a0", hair: "#a8642e", hairStyle: "bun", scale: 0.6 });
const MAYOR_O = { top: "#1f2a44", pants: "#1f2a44", suit: true, tie: "#e2232b", skin: "#f0c6a2", hair: "#9a9a9a", hairStyle: "bald", scale: 0.64 };
const HORST = mk({ seed: 513, ...MAYOR_O }); HORST.txt = brow(HORST, "ICH SENKE DIE STEUERN!");
const HORSTB = mk({ seed: 513, ...MAYOR_O, beanie: true, hatCol: "#3d6bff" }); HORSTB.txt = brow(HORSTB, "…STEUERN!", "#111", { y: 0.3, h: 0.12 });
[HORST, HORSTB].forEach((h) => { const s = box(0.18, 1.25, 0.05, M("#ffd23a", { metalness: 0.4, roughness: 0.4 }), 0.02); s.position.set(0, 1.62, 0.37); s.rotation.z = 0.6; h.root.add(s); });
const TYPO = [{ top: "#c0392b", pants: "#c0392b", stripes: true, hair: "#1a1410", hairStyle: "short", skin: "#e8b896" }, { top: "#f4f2ee", pants: "#2c3446", hair: "#d8b060", hairStyle: "short", skin: "#f2c9a0", chain: "#d8c070" }, { top: "#111114", pants: "#111114", hair: "#2a1a12", hairStyle: "bald", beard: true, skin: "#c99772" }];
const TXT3 = [["GEILE T***N!", "#e2232b"], ["#@%&*!! ███", "#111"], ["███ ██ ████!", "#111"]];
const TYP = TYPO.map((o, i) => { const c = mk({ seed: 520 + i, ...o, scale: 0.62 }); c.txt = brow(c, TXT3[i][0], TXT3[i][1]); return c; });
const TYPB = TYPO.map((o, i) => mk({ seed: 520 + i, ...o, balaclava: "#16161a", beard: false, scale: 0.62 }));
const SIS = mk({ seed: 530, top: "#ffd23a", pants: "#3db8ff", shoe: "#f4f2ee", skin: "#f2c9a0", hair: "#3a2214", hairStyle: "long", scale: 0.58, bag: "#7a1f24" });
const WALKW = mk({ seed: 531, top: "#39c06a", pants: "#2c3446", coatLen: 1.2, skin: "#c99772", hair: "#1a1410", hairStyle: "curls", scale: 0.6 });
const CHEFIN = mk({ seed: 532, top: "#1f2a44", pants: "#1f2a44", suit: true, tie: "#1f2a44", coatLen: 1.2, skin: "#e8b896", hair: "#e8c26a", hairStyle: "bun", glasses: true, scale: 0.62 });
const DATEW = mk({ seed: 533, top: "#e84393", pants: "#30336b", skin: "#f6d2b0", hair: "#1a1410", hairStyle: "long", scale: 0.59 });
const MUTTER = mk({ seed: 534, top: "#8a6a9a", pants: "#4a4238", coatLen: 1.35, skin: "#efc2a0", hair: "#9a9a9a", hairStyle: "bun", glasses: true, scale: 0.6 });
const ICHM = mk({ seed: 540, top: "#ff8a1e", pants: "#3a5a8a", shoe: "#f4f2ee", skin: "#f2c9a0", hair: "#6a3e1e", hairStyle: "short", scale: 0.56 }); ICHM.txt = brow(ICHM, "DU BIST DAS SCHÖNSTE, WAS ICH JE GESEHEN HABE", "#e2232b", { h: 0.24, y: 0.37 });
const LENA = mk({ seed: 541, top: "#7a5cff", pants: "#2c3446", shoe: "#f4f2ee", skin: "#f6d2b0", hair: "#c0502a", hairStyle: "long", scale: 0.54 });
const CROWD = Array.from({ length: 9 }, (_, i) => mk(randomLook(600 + i, { scale: 0.58 + (i % 3) * 0.02 })));
[BATH, KITCH, OFFICE].forEach((g) => g.children.forEach((o) => { if (o.isPointLight) { o.intensity = 4; o.position.z = 1.0; } }));
