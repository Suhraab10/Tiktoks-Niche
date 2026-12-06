// ==================== Welt 23: verschneites Berlin – Platz, Trichter, Hintergrund, Schnee-Ebenen ====================
const CITY = new THREE.Group(); SC.add(CITY);
const SNOWTEX = ctex(512, 512, (c, w, h) => { c.fillStyle = "#eef3fa"; c.fillRect(0, 0, w, h); for (let i = 0; i < 7000; i++) { const v = rnd(i, 1); c.fillStyle = v < 0.45 ? "#dde6f2" : v < 0.92 ? "#fbfdff" : "#c4d2e4"; c.fillRect(rnd(i, 2) * w, rnd(i, 3) * h, 2 + rnd(i, 4) * 6, 2 + rnd(i, 5) * 4); } });
SNOWTEX.wrapS = SNOWTEX.wrapT = THREE.RepeatWrapping; SNOWTEX.repeat.set(300, 300);
const SNOWM = new THREE.MeshStandardMaterial({ map: SNOWTEX, color: "#ffffff", roughness: 0.93 });
const SNOWC = MAT("#eef3fa", { roughness: 0.95 });
const FACMS = [];
function facade2(base, seed) { const win = (c, x, y, emiOnly) => { const on = rnd(x * 7 + y + seed, 9) < 0.55, warm = rnd(x + y + seed, 3) < 0.6; if (emiOnly) { if (on) { c.fillStyle = warm ? "#ffae5a" : "#ffd8a0"; c.fillRect(x, y, 24, 22); } return; } c.fillStyle = on ? (warm ? "#ffc070" : "#ffe2b0") : "#1c1e26"; c.fillRect(x, y, 24, 22); c.fillStyle = "#f4f8ff"; c.fillRect(x - 3, y + 22, 30, 4); c.fillStyle = "#ffffff1c"; c.fillRect(x - 2, y - 3, 28, 3); };
  const map = ctex(256, 512, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { c.fillStyle = rnd(i + seed, 1) < 0.5 ? "#00000016" : "#ffffff0d"; c.fillRect(rnd(i + seed, 2) * w, rnd(i + seed, 3) * h, 10, 4); } for (let y = 14; y < h; y += 34) for (let x = 12; x < w; x += 40) win(c, x, y, false); });
  const emi = ctex(256, 512, (c, w, h) => { c.fillStyle = "#000"; c.fillRect(0, 0, w, h); for (let y = 14; y < h; y += 34) for (let x = 12; x < w; x += 40) win(c, x, y, true); });
  for (const t of [map, emi]) t.wrapS = t.wrapT = THREE.RepeatWrapping; return { map, emi }; }
const FAC2 = ["#8a4e3c", "#a0664a", "#6e4a3e", "#94704f", "#7a5a52", "#5e4a4a", "#b07a56", "#86563e"].map((b, i) => facade2(b, i * 131));
function facMat(k, r1, r2) { const F = FAC2[k % FAC2.length], m = F.map.clone(), e = F.emi.clone(); m.needsUpdate = e.needsUpdate = true; m.repeat.set(r1, r2); e.repeat.set(r1, r2); const M = new THREE.MeshStandardMaterial({ map: m, emissiveMap: e, emissive: "#ffffff", emissiveIntensity: 0.85, roughness: 0.85 }); FACMS.push(M); return M; }
const BGM = FAC2.map((F, k) => { const m = F.map.clone(), e = F.emi.clone(); m.needsUpdate = e.needsUpdate = true; m.repeat.set(3, 4); e.repeat.set(3, 4); const M = new THREE.MeshStandardMaterial({ map: m, emissiveMap: e, emissive: "#ffffff", emissiveIntensity: 0.85, roughness: 0.85 }); FACMS.push(M); return M; });
function blk(x0, x1, z0, z1, h, k, top = SNOWC, par = CITY) { const w = x1 - x0, d = z0 - z1; const mw = facMat(k, w / 8, h / 16), md = facMat(k + 3, d / 8, h / 16);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [md, md, top, top, mw, mw]); b.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); b.castShadow = b.receiveShadow = true; par.add(b); return b; }
const cornice = (x0, x1, z0, z1, h) => { BOX(x1 - x0 + 0.5, 0.5, z0 - z1 + 0.5, MAT("#3e3a42"), (x0 + x1) / 2, h + 0.25, (z0 + z1) / 2, CITY); BOX(x1 - x0 + 0.3, 0.45, z0 - z1 + 0.3, SNOWC, (x0 + x1) / 2, h + 0.7, (z0 + z1) / 2, CITY); };
function bld(x0, x1, z0, z1, h, k) { blk(x0, x1, z0, z1, h, k); cornice(x0, x1, z0, z1, h); if (rnd(k, 44) < 0.7) for (let c = 0; c < 2; c++) { const cx = lerp(x0 + 2, x1 - 2, rnd(k + c, 45)), cz = lerp(z1 + 2, z0 - 2, rnd(k + c, 46)); BOX(1.0, 2.2, 1.0, MAT("#6a4a3e"), cx, h + 1.6, cz, CITY); BOX(1.25, 0.35, 1.25, SNOWC, cx, h + 2.8, cz, CITY); } }
function bgb(x, z, w, d, h, k) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [BGM[k % 8], BGM[k % 8], SNOWC, SNOWC, BGM[(k + 3) % 8], BGM[(k + 3) % 8]]); b.position.set(x, h / 2, z); CITY.add(b); }
// ---------- Boden + Schneedecke ----------
{ const asph = ctex(256, 256, (c, w, h) => { c.fillStyle = "#3a3840"; c.fillRect(0, 0, w, h); }); PLANE(3000, 3000, new THREE.MeshStandardMaterial({ map: asph, roughness: 0.5 }), CITY, 0, 0, 0, 0, -Math.PI / 2); }
const SNOWP = PLANE(6000, 6000, SNOWM, SC, 0, 0.12, 0, 0, -Math.PI / 2);
// Hang für Tag 50 (Süden tiefer): y = 30 + 0.3·(z + 40)
const slopeY = (z) => 30 + 0.3 * Math.max(0, z + 40);
const SLOPE = (() => { const g = new THREE.PlaneGeometry(120, 110, 24, 22); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) + 13; p.setZ(i, z); p.setY(i, slopeY(z) - (z < -40 ? 0.6 : 0) + Math.sin(p.getX(i) * 0.3 + z * 0.2) * 0.25 * (z > -38 ? 1 : 0)); } g.computeVertexNormals(); const m = new THREE.Mesh(g, SNOWM); m.receiveShadow = true; SC.add(m); m.visible = false; return m; })();
const KICK = BOX(7, 1.0, 3.2, SNOWC, 0, slopeY(-38) - 0.1, -38.6, SC); KICK.rotation.x = 0.3; KICK.visible = false;
// ---------- Platz: Gebäude ringsum ----------
for (const sx of [-1, 1]) { let z = 34, k = sx > 0 ? 2 : 0; while (z > -30) { const d = Math.min(z + 30, 12 + rnd(k, 3) * 8), h = 34 + rnd(k, 4) * 26; bld(sx > 0 ? 22 : -42, sx > 0 ? 42 : -22, z, z - d, h, k); z -= d; k++; } }
bld(-42, 42, 50, 34, 46, 4); bld(-24, 24, 80, 58, 96, 6);
bld(-36, -8, -30, -70, 34, 1); bld(8, 36, -30, -70, 40, 5); bld(-8, -2.5, -44, -70, 20, 2); bld(2.5, 8, -44, -70, 18, 6);
for (const sx of [-1, 1]) for (let z = 30; z > -40; z -= 16) bld(Math.min(sx * 60, sx * 90), Math.max(sx * 60, sx * 90), z, z - 15, 30 + rnd(z + sx * 9, 2) * 30, Math.abs(z) + (sx > 0 ? 3 : 0));
// Hintergrund-Stadt (für Drohnenflüge)
{ let k = 0; for (let gx = -320; gx <= 420; gx += 26) for (let gz = -330; gz <= 260; gz += 26) { if (Math.abs(gx) < 100 && gz > -120 && gz < 90) continue; if (Math.hypot(gx - 330, gz + 230) < 40) continue; k++; const w = 14 + rnd(k, 1) * 8, d = 14 + rnd(k, 2) * 8, h = 12 + rnd(k, 3) * 30 + (rnd(k, 4) < 0.08 ? 40 : 0); bgb(gx + rnd(k, 5) * 4, gz + rnd(k, 6) * 4, w, d, h, k); } }
bld(-40, 40, -72, -110, 22, 3);
// Fernsehturm
const FTURM = new THREE.Group(); FTURM.position.set(330, 0, -230); CITY.add(FTURM);
{ const cm = MAT("#d8d4cc", { flatShading: false }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(4, 7, 210, 16), cm); sh.position.y = 105; FTURM.add(sh);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(16, 32, 20), MAT("#b8bcc8", { metalness: 0.6, roughness: 0.3, flatShading: false })); ball.position.y = 215; FTURM.add(ball);
  for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283; BOX(3.0, 2.2, 0.3, MAT("#2a3040", { roughness: 0.1, metalness: 0.6 }), Math.sin(a) * 15.6, 218, Math.cos(a) * 15.6, FTURM).rotation.y = a; }
  const cap = new THREE.Mesh(new THREE.SphereGeometry(10.5, 24, 8, 0, 6.283, 0, 0.9), SNOWC); cap.position.y = 221.5; FTURM.add(cap);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 2, 80, 8), MAT("#e8e4dc")); ant.position.y = 270; FTURM.add(ant); BOX(4.4, 6, 4.4, MAT("#c8c4bc"), 0, 233, 0, FTURM);
  for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.SphereGeometry(1.2, 6, 4), new THREE.MeshBasicMaterial({ color: "#ff3030", fog: false })); r.position.set(0, 245 + k * 16, 1.6); FTURM.add(r); } }
// ---------- Bildschirme (Wetter / Eilmeldung) ----------
function weatherDraw(c, w, h, mode, flash, i) { const s = w / 512; c.textAlign = "center"; c.textBaseline = "middle";
  if (mode === 4) { c.fillStyle = "#06070a"; c.fillRect(0, 0, w, h); return; }
  if (mode === 0) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, ["#1a3a7a", "#3a1a5a", "#0a4a5a"][i % 3]); g.addColorStop(1, "#050812"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#ffffff"; c.font = `900 ${110 * s}px Nunito`; c.fillText(["−3°C", "GLÜHWEIN", "SCHNEE!"][i % 3], w / 2, h * 0.42); c.fillStyle = "#9fe8ff"; c.font = `900 ${46 * s}px Nunito`; c.fillText(["BERLIN · SCHNEEFALL", "2 FÜR 1 · HEUTE", "WINTER IN BERLIN"][i % 3], w / 2, h * 0.68); return; }
  c.fillStyle = flash ? "#3a0608" : "#14060a"; c.fillRect(0, 0, w, h); c.fillStyle = "#e3262b"; c.fillRect(0, 0, w, 96 * s); c.fillStyle = "#fff"; c.font = `900 ${66 * s}px Nunito`; c.fillText("EILMELDUNG", w / 2, 52 * s);
  c.font = `900 ${76 * s}px Nunito`; c.fillText("BERLIN", w / 2, h * 0.43); c.fillText("STEHT STILL", w / 2, h * 0.43 + 82 * s); c.fillStyle = "#ffd21a"; c.font = `900 ${40 * s}px Nunito`; c.fillText("BLEIBEN SIE ZUHAUSE", w / 2, h - 50 * s); c.strokeStyle = "#e3262b"; c.lineWidth = 14 * s; c.strokeRect(7 * s, 7 * s, w - 14 * s, h - 14 * s); }
function scr(w, h, x, y, z, ry, i, light = 0) { const tex = ctex(512, Math.round(512 * h / w), (c, cw, ch) => weatherDraw(c, cw, ch, 0, 0, i)); const m = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; CITY.add(g); BOX(w + 0.7, h + 0.7, 0.4, MAT("#121218"), 0, 0, -0.22, g); BOX(w + 0.9, 0.35, 0.8, SNOWC, 0, h / 2 + 0.5, 0, g); g.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), m));
  const L = light ? new THREE.PointLight("#ffffff", 0, light, 1.4) : null; if (L) { L.position.set(0, 0, 5); g.add(L); } const S = { tex, i, state: -1, L, g, w, h }; SCREENS.push(S); return S; }
function setScr(mode, flash, list = SCREENS) { for (const S of list) { const st = mode * 2 + (flash ? 1 : 0); if (S.state === st) continue; S.state = st; redraw(S.tex, (c, w, h) => weatherDraw(c, w, h, mode, flash, S.i)); } }
for (const [sx, list] of [[-1, [[16, 9, 14, 12, 40], [10, 16, 31, -10, 0], [9, 6, 24, 22, 0]]], [1, [[18, 10, 16, 2, 40], [12, 15, 34, 18, 0], [14, 8, 44, -16, 0]]]]) list.forEach(([w, h, y, z, li], k) => scr(w, h, sx * 21.7, y, z, -sx * Math.PI / 2, k + (sx > 0 ? 1 : 0), li));
scr(12, 7, -7.7, 24, -52, Math.PI / 2, 1); scr(12, 7, 7.7, 22, -50, -Math.PI / 2, 2);
const NEWS = scr(22, 13, 0, 30, 33.8, Math.PI, 0, 0);
const TICK = [0, 1].map((k) => { const t = ctex(2048, 64, (c, w, h) => { c.fillStyle = k ? "#2a0406" : "#06121e"; c.fillRect(0, 0, w, h); c.fillStyle = k ? "#ff4a3a" : "#7ad8ff"; c.font = "900 44px Nunito"; c.textBaseline = "middle"; const s = k ? "+++ EILMELDUNG +++ BERLIN STEHT STILL +++ ES SCHNEIT WEITER +++ " : "+++ BERLIN 18:42 · −3°C +++ ERSTER SCHNEE +++ GLÜHWEIN AM PLATZ +++ "; let x = 0; while (x < w) { c.fillText(s, x, h / 2 + 2); x += c.measureText(s).width; } }); t.wrapS = THREE.RepeatWrapping; t.repeat.set(2.2, 1); return t; });
const TICKM = new THREE.MeshBasicMaterial({ map: TICK[0], toneMapped: false }); for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(60, 1.5), TICKM); p.position.set(sx * 21.6, 8.6, 2); p.rotation.y = -sx * Math.PI / 2; CITY.add(p); }
// ---------- Laternen, Kioske, Autos, Schneemänner ----------
const LAMPS = []; for (const [x, z] of [[-12, 18], [12, 18], [-12, -8], [12, -8], [-12, -26], [12, -26], [-6, -42], [6, -42], [-15.5, -2]]) { BOX(0.14, 5.5, 0.14, MAT("#26262c"), x, 2.75, z, CITY); const hd = BOX(0.6, 0.25, 0.6, EMI("#ffe0a0", 2.2), x, 5.5, z, CITY); BOX(0.7, 0.18, 0.7, SNOWC, x, 5.72, z, CITY); LAMPS.push(hd); }
const LAMPM = LAMPS[0].material;
function kiosk(x, z, ry, label, col) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; CITY.add(g); BOX(4, 2.6, 2.6, MAT("#e8e0d0"), 0, 1.3, 0, g); BOX(4.4, 0.25, 3.2, MAT(col), 0, 2.75, 0.2, g); BOX(4.4, 0.3, 3.2, SNOWC, 0, 3.0, 0.2, g); BOX(3.4, 0.9, 0.05, EMI("#ffe9c0", 0.8), 0, 1.6, 1.31, g);
  const t = ctex(256, 64, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 40px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, w / 2, h / 2 + 2); }); BOX(4, 0.9, 0.08, new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), 0, 3.6, 1.2, g); return g; }
const KIOSKS = [kiosk(-15, 12, Math.PI / 2, "GLÜHWEIN", "#d33a2a"), kiosk(15, -14, -Math.PI / 2, "SPÄTI", "#2a6ad3")];
const TAXI = "#efe6c8";
function scar(x, z, col, r) { const g = car(CITY, x, z, col, r); BOX(1.5, 0.16, 2.0, SNOWC, 0, 1.53, -0.2, g); BOX(1.7, 0.1, 1.0, SNOWC, 0, 0.95, -1.6, g); BOX(1.7, 0.1, 0.8, SNOWC, 0, 0.95, 1.7, g); return g; }
const CARS = [[-19, 28, 0], [19, -27, Math.PI], [-19, 4, 0.1], [18.5, 14, Math.PI], [-12.5, -24, 0.5], [9, 25, 2.6], [-7, -18, 1.9]].map(([x, z, r]) => scar(x, z, TAXI, r));
const COVER = scar(2.4, -3.4, TAXI, Math.PI / 2); CARS.push(COVER); { const t = ctex(128, 40, (c, w, h) => { c.fillStyle = "#ffd21a"; c.fillRect(0, 0, w, h); c.fillStyle = "#111"; c.font = "900 30px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TAXI", w / 2, h / 2 + 2); }); BOX(0.7, 0.24, 0.3, new THREE.MeshBasicMaterial({ map: t }), 0, 1.6, 0.4, COVER).rotation.y = Math.PI / 2; }
// Schneehügel über begrabenen Autos
const MOUNDS = CARS.map((g) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8, 0, 6.283, 0, Math.PI / 2), SNOWM); m.position.set(g.position.x, 0, g.position.z); m.rotation.y = g.rotation.y; m.scale.set(1.5, 0.6, 2.8); m.visible = false; SC.add(m); return m; });
function snowman(x, z, s, ry) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); CITY.add(g); const sm = MAT("#f6f9ff", { flatShading: false, roughness: 0.9 }); for (const [y, r] of [[0.45, 0.5], [1.15, 0.36], [1.7, 0.25]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), sm); b.position.y = y; b.castShadow = true; g.add(b); }
  const n = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 6), MAT("#ff7a1a")); n.rotation.x = Math.PI / 2; n.position.set(0, 1.7, 0.33); g.add(n); for (const ex of [-0.09, 0.09]) BOX(0.05, 0.05, 0.03, MAT("#111"), ex, 1.78, 0.23, g); BOX(0.32, 0.22, 0.32, MAT("#1d1d24"), 0, 2.0, 0, g); BOX(0.46, 0.04, 0.46, MAT("#1d1d24"), 0, 1.9, 0, g); BOX(0.44, 0.08, 0.4, MAT("#d33a2a"), 0, 1.42, 0, g); return g; }
const SNOWMEN = [snowman(-9, -1, 1, 0.4), snowman(10, 6, 1.1, -0.6), snowman(-6, 14, 0.9, 0.2), snowman(14, -20, 1.2, -1.2), snowman(-15, -16, 1, 1.0)];
// Feuertonnen (Tag 20)
const FIRES = [[-5, -1], [7, -11], [-9, -19]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 0, z); SC.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.9, 12), MAT("#4a3a34", { metalness: 0.5 })); b.position.y = 0.45; g.add(b); const fl = []; for (let k = 0; k < 5; k++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.6, 6), new THREE.MeshBasicMaterial({ color: k % 2 ? "#ffb02a" : "#ff6a1a", toneMapped: false })); f.position.set((k - 2) * 0.12, 1.1, (k % 2) * 0.12 - 0.06); g.add(f); fl.push(f); } const L = new THREE.PointLight("#ff8a3a", 0, 14, 1.4); L.position.y = 1.8; g.add(L); g.userData = { fl, L }; g.visible = false; return g; });
// Hilfspakete
const CRATET = ctex(128, 128, (c, w, h) => { c.fillStyle = "#c8a46a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#8a6a3a"; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = "#fff"; c.fillRect(34, 34, 60, 60); c.fillStyle = "#e3262b"; c.fillRect(54, 40, 20, 48); c.fillRect(40, 54, 48, 20); });
const CRATEM = new THREE.MeshStandardMaterial({ map: CRATET, roughness: 0.8 });
function crate() { const g = new THREE.Group(); SC.add(g); const b = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.6), CRATEM); b.position.y = 0.3; b.castShadow = true; g.add(b); const lid = BOX(0.86, 0.06, 0.66, MAT("#a8844a"), 0, 0.63, 0, g);
  const ch = new THREE.Mesh(new THREE.SphereGeometry(1.6, 12, 6, 0, 6.283, 0, 1.2), MAT(rnd(SC.children.length, 3) < 0.5 ? "#ff7a2a" : "#f4f4f4", { side: THREE.DoubleSide })); ch.position.y = 3.6; ch.scale.y = 0.7; g.add(ch); const st = []; for (const [a, b2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = BOX(0.02, 2.6, 0.02, MAT("#e8e8e8"), a * 0.62, 2.1, b2 * 0.5, g); l.rotation.z = -a * 0.25; l.rotation.x = b2 * 0.2; st.push(l); }
  g.userData = { ch, st, lid, b }; g.visible = false; return g; }
const CRATES = [0, 1, 2, 3, 4].map(crate);
// ---------- Flur (unterirdisch, y = -200) mit Haustür ----------
const ROOM = new THREE.Group(); ROOM.position.set(0, -200, 0); SC.add(ROOM);
const DOORG = new THREE.Group(); DOORG.position.set(-0.5, 0, -3.5); ROOM.add(DOORG);
{ const wp = ctex(256, 256, (c, w, h) => { c.fillStyle = "#d9c9a8"; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { c.fillStyle = "#c8b48e"; c.fillRect(x, 0, 8, h); } }); wp.wrapS = wp.wrapT = THREE.RepeatWrapping; wp.repeat.set(3, 2);
  const wm = new THREE.MeshStandardMaterial({ map: wp, side: THREE.BackSide, roughness: 0.9 }), fm = MAT("#7a5034", { side: THREE.BackSide }), cm = MAT("#f2eee6", { side: THREE.BackSide });
  const room = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.8, 7.2), [wm, wm, cm, fm, wm, wm]); room.position.set(0, 1.4, 0); ROOM.add(room);
  BOX(1.02, 2.12, 0.05, MAT("#5a3a24"), 0.51, 1.06, 0, DOORG); BOX(0.1, 0.05, 0.12, MAT("#c8b070", { metalness: 0.7 }), 0.88, 1.0, 0.06, DOORG); BOX(0.6, 0.5, 0.02, MAT("#8a6a4a"), 0.51, 1.5, 0.04, DOORG);
  const sw = new THREE.MeshStandardMaterial({ map: SNOWTEX.clone(), roughness: 0.95 }); sw.map.repeat.set(1, 2); sw.map.needsUpdate = true; BOX(2.0, 2.3, 0.4, sw, 0, 1.1, -3.82, ROOM);
  BOX(1.24, 0.1, 0.1, MAT("#3a2a1c"), 0, 2.17, -3.56, ROOM); for (const sx of [-1, 1]) BOX(0.08, 2.2, 0.1, MAT("#3a2a1c"), sx * 0.58, 1.1, -3.56, ROOM);
  for (let k = 0; k < 3; k++) BOX(0.3, 0.12, 0.12, MAT(["#2a2a30", "#c0392b", "#3a5a8a"][k]), -0.9, 0.06, -1 - k * 0.45, ROOM); BOX(0.08, 1.8, 0.08, MAT("#3a2a1c"), 1.1, 0.9, -2.4, ROOM); BOX(0.5, 0.9, 0.2, MAT("#2a4a6a"), 1.05, 1.3, -2.4, ROOM);
  BOX(0.35, 0.08, 0.35, EMI("#fff0c8", 2.5), 0, 2.76, -1.5, ROOM); const L = new THREE.PointLight("#ffd8a0", 9, 10, 1.4); L.position.set(0, 2.4, -1.5); ROOM.add(L); }
const DCRUMB = []; for (let k = 0; k < 14; k++) DCRUMB.push(BOX(0.06 + rnd(k, 1) * 0.08, 0.06 + rnd(k, 2) * 0.06, 0.06, SNOWC, 0, 0, 0, ROOM));
// Fensterrahmen (Fassade links, z = 6)
const WINZ = 6, WINX = -22;
const WINF = new THREE.Group(); SC.add(WINF);
{ const fm = MAT("#efe8da"); BOX(0.55, 0.14, 1.6, fm, WINX - 0.22, 0, 0, WINF); BOX(0.55, 0.14, 1.6, fm, WINX - 0.22, 1.9, 0, WINF); BOX(0.55, 2.0, 0.14, fm, WINX - 0.22, 0.95, -0.8, WINF); BOX(0.55, 2.0, 0.14, fm, WINX - 0.22, 0.95, 0.8, WINF);
  const gl = BOX(0.05, 1.75, 0.72, MAT("#9ab8d0", { transparent: true, opacity: 0.35, roughness: 0.05 }), WINX + 0.05, 0.95, 0.75, WINF); gl.rotation.y = -1.2; BOX(0.6, 0.12, 1.5, SNOWC, WINX + 0.25, 0.08, 0, WINF);
  const wm = MAT("#5a4a42"); BOX(0.05, 3, 7, wm, WINX - 0.47, 3.47, 0, WINF); BOX(0.05, 3, 7, wm, WINX - 0.47, -1.57, 0, WINF); for (const sz of [-1, 1]) BOX(0.05, 2.1, 2.6, wm, WINX - 0.47, 0.95, sz * 2.13, WINF); const im = MAT("#c8b89a"); BOX(5, 0.05, 7, MAT("#6a4a32"), WINX - 3.0, -0.03, 0, WINF); BOX(5, 0.05, 7, MAT("#efe8da"), WINX - 3.0, 2.9, 0, WINF); for (const sz of [-1, 1]) BOX(5, 3, 0.05, im, WINX - 3.0, 1.4, sz * 3.4, WINF); BOX(0.7, 0.9, 0.5, MAT("#3a5a7a"), WINX - 1.4, 0.45, -2.6, WINF); BOX(1.0, 0.08, 0.6, MAT("#7a5034"), WINX - 1.6, 0.75, 2.4, WINF); }
// ---------- Lawine ----------
const AVA = new THREE.Group(); SC.add(AVA); AVA.visible = false;
const AVAB = []; { const gm = new THREE.DodecahedronGeometry(1, 0); for (let k = 0; k < 120; k++) { const m = new THREE.Mesh(gm, MAT("#cdd8ea")); m.castShadow = true; const s = 1.8 + rnd(k, 1) * 4.2; m.userData = { x: -26 + rnd(k, 2) * 52, dz: rnd(k, 3) * 12, s, y: rnd(k, 4) * 4, r: rnd(k, 5) * 6 }; m.scale.setScalar(s); AVA.add(m); AVAB.push(m); } }
const PUFFT = ctex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, "rgba(255,255,255,0.95)"); g.addColorStop(0.5, "rgba(240,246,255,0.6)"); g.addColorStop(1, "rgba(240,246,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const AVAC = []; for (let k = 0; k < 46; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFFT, transparent: true, depthWrite: false, opacity: 0.55 })); s.userData = { x: -28 + rnd(k, 7) * 56, dz: 3 + rnd(k, 8) * 14, y: 6 + rnd(k, 9) * 14, s: 7 + rnd(k, 10) * 9 }; AVA.add(s); AVAC.push(s); }
// ---------- Hubschrauber (Rettung) ----------
const HELI = new THREE.Group(); SC.add(HELI);
{ const hb = MAT("#c8302a", { roughness: 0.4, metalness: 0.3 }); BOX(2.3, 1.9, 4.4, hb, 0, 0, 0, HELI); BOX(2.0, 1.2, 1.4, MAT("#2a3a50", { roughness: 0.05, metalness: 0.7 }), 0, 0.2, -2.6, HELI); BOX(0.5, 0.5, 5.2, hb, 0, 0.3, 4.6, HELI); BOX(0.1, 1.4, 1.0, hb, 0, 0.9, 7.0, HELI);
  for (const sx of [-1, 1]) { BOX(0.1, 0.1, 3.6, MAT("#1a1a1e"), sx * 0.9, -1.35, 0, HELI); BOX(0.08, 0.5, 0.08, MAT("#1a1a1e"), sx * 0.9, -1.1, -1, HELI); BOX(0.08, 0.5, 0.08, MAT("#1a1a1e"), sx * 0.9, -1.1, 1, HELI); }
  const pt = ctex(256, 64, (c, w, h) => { c.fillStyle = "#c8302a"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 42px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("RETTUNG", w / 2, h / 2 + 2); }); for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshBasicMaterial({ map: pt })); p.position.set(sx * 1.16, -0.2, 0.6); p.rotation.y = sx * Math.PI / 2; HELI.add(p); }
  const rot = new THREE.Group(); rot.position.y = 1.15; HELI.add(rot); BOX(11, 0.05, 0.32, MAT("#111114"), 0, 0, 0, rot); BOX(0.32, 0.05, 11, MAT("#111114"), 0, 0, 0, rot); HELI.userData.rot = rot;
  const tr = new THREE.Group(); tr.position.set(0.3, 0.9, 7.0); HELI.add(tr); BOX(0.04, 1.6, 0.15, MAT("#111114"), 0, 0, 0, tr); HELI.userData.tr = tr;
  BOX(0.2, 0.2, 0.2, EMI("#ff3030", 3), 0, -0.9, 2.2, HELI); BOX(0.35, 0.35, 0.35, EMI("#f4f8ff", 4), 0, -1.1, -1.8, HELI); }
const HSPOT = new THREE.SpotLight("#eef4ff", 0, 70, 0.3, 0.45, 1.0); SC.add(HSPOT); SC.add(HSPOT.target);
// ---------- Schneefall ----------
const FLAKE = ctex(32, 32, (c, w, h) => { const g = c.createRadialGradient(16, 16, 1, 16, 16, 15); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.5, "rgba(255,255,255,0.7)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
function flakeLayer(n, box, size, op) { const g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), B = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) B[i] = rnd(i, 71) * box; g.setAttribute("position", new THREE.BufferAttribute(P, 3)); const m = new THREE.PointsMaterial({ size, map: FLAKE, transparent: true, opacity: op, depthWrite: false, sizeAttenuation: true, color: "#ffffff" }); const o = new THREE.Points(g, m); o.frustumCulled = false; SC.add(o); return { o, B, P, box, n, g }; }
const FLN = flakeLayer(9000, 26, 0.075, 0.95), FLF = flakeLayer(5000, 220, 0.5, 0.85);
function updFlakes(L, t, c, fall, wind) { const b = L.box, P = L.P, B = L.B; for (let i = 0; i < L.n; i++) { const k = i * 3, sp = 0.75 + rnd(i, 74) * 0.5; const x = B[k] + wind * t * sp + Math.sin(t * 0.9 + i) * 0.35, y = B[k + 1] - fall * t * sp, z = B[k + 2] + wind * 0.35 * t + Math.cos(t * 0.7 + i * 1.3) * 0.35;
    P[k] = c.x + ((((x - c.x) % b) + b) % b) - b / 2; P[k + 1] = c.y + ((((y - c.y) % b) + b) % b) - b / 2; P[k + 2] = c.z + ((((z - c.z) % b) + b) % b) - b / 2; } L.g.attributes.position.needsUpdate = true; }
// ---------- Schneebälle + Puder-Wolken ----------
const BALLM = MAT("#f8fbff", { flatShading: false, roughness: 0.8 });
const BALLS = []; for (let k = 0; k < 70; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), BALLM); m.visible = false; SC.add(m); BALLS.push(m); }
const PUFFS = []; for (let k = 0; k < 40; k++) { const g = new THREE.Group(); for (let j = 0; j < 9; j++) BOX(0.07, 0.07, 0.07, BALLM, 0, 0, 0, g); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFFT, transparent: true, depthWrite: false })); g.add(sp); g.visible = false; SC.add(g); PUFFS.push(g); }
// ---------- Menschen (Winterkleidung) ----------
const ALL = [];
const HATS = ["#c0392b", "#2e7fc2", "#2aa36b", "#e6b23a", "#1d1d24", "#8a5ab0", "#f4f2ee", "#e86a9a"];
const mk = (i, o = {}, sc = 1) => { const w = rnd(i, 61); const p = person2(i, { hat: w < 0.65 ? HATS[i % 8] : undefined, hat2: "#f4f2ee", scarf: rnd(i, 62) < 0.6 ? HATS[(i + 3) % 8] : undefined, boots: "#2a2a30", ...o }); p.g.rotation.order = "YXZ"; p.g.scale.setScalar(sc); CITY.add(p.g); ALL.push(p); p.sc = sc; return p; };
// Gegner vor dir (Bogen), Hintergrund-Teams, Kinder
const FOES = []; for (let j = 0; j < 26; j++) { const a = -0.95 + (j / 25) * 1.9 + (rnd(j, 1) - 0.5) * 0.08, r = 7.5 + rnd(j, 2) * 6.5; const p = mk(600 + j, { top: CLO[(j * 3) % 10] }, 0.95 + rnd(j, 3) * 0.12); p.home = V3(Math.sin(a) * r, 0, -Math.cos(a) * r - 1.0); p.seed = 600 + j; FOES.push(p); }
const SHOUT = mk(77, { top: "#e6b23a", hat: "#2e7fc2" }); SHOUT.home = V3(-1.4, 0, -6.5); SHOUT.seed = 77;
const GIANT = mk(91, { top: "#2a6a3a", pants: "#1d1d24", hair: "#1d1410", skin: "#c98f68", beard: true, hat: "#1d1d24", hat2: "#c0392b" }, 1.15); GIANT.seed = 91;
const BG = []; { let n = 0, i = 0; while (n < 84) { i++; const x = -19 + rnd(i, 21) * 38, z = -27 + rnd(i, 22) * 52; if (Math.hypot(x, z + 4) < 15 && z < 3 && Math.abs(x) < 12) continue; if (Math.hypot(x, z) < 4) continue; const kid = rnd(i, 23) < 0.25; const p = mk(700 + i, { top: CLO[i % 10] }, kid ? 0.68 : 0.95 + rnd(i, 24) * 0.1); p.home = V3(x, 0, z); p.seed = 700 + i; p.kid = kid; BG.push(p); n++; } }
BG.forEach((p, k) => { p.team = p.home.x < 0 ? 0 : 1; p.walk = rnd(k, 25) < 0.25; });
const DFIGHT = mk(92, { top: "#1d1d24", pants: "#2a2a30", hair: "#1d1410", skin: "#e3b08a", beard: true, hat: "#3a3a40", hat2: "#3a3a40" }, 1.12); DFIGHT.seed = 92;
const MEFULL = person2(1, { ...ME_OPT, hat: "#c0392b", hat2: "#f4f2ee", scarf: "#f4f2ee" }); MEFULL.g.rotation.order = "YXZ"; SC.add(MEFULL.g); MEFULL.g.visible = false;
const MELID = BOX(0.86, 0.06, 0.66, MAT("#a8844a"), 0, 0, 0, SC); MELID.visible = false;
// ---------- Hände (blauer Hoodie, rote Fäustlinge) ----------
const MITT = "#c0392b";
const HANDS = new THREE.Group(); HANDS.scale.setScalar(0.85); CAM.add(HANDS);
const HAND = [-1, 1].map((sd) => { const g = new THREE.Group(); HANDS.add(g); const sl = new THREE.Mesh(capGeo(0.055, 0.34), MATS(ME_OPT.top)); sl.rotation.x = Math.PI / 2; sl.position.set(0, 0, 0.26); g.add(sl); PM(PG.tor, MATS("#f4f2ee"), 0.056, 0.056, 0.07, 0, 0, 0.05, g); PM(PG.sph, MATS(MITT), 0.052, 0.042, 0.075, 0, -0.004, -0.04, g); PM(PG.sph, MATS(MITT), 0.02, 0.02, 0.035, sd * -0.048, 0.004, -0.04, g).rotation.y = sd * 0.5; return { g, sd }; });
const HBALL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), BALLM); HBALL.position.set(0, 0.02, -0.2); HAND[1].g.add(HBALL);
const BIGB = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), BALLM); BIGB.position.set(0, -0.32, -0.75); CAM.add(BIGB);
const HCRATE = new THREE.Group(); CAM.add(HCRATE); { const b = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.6), CRATEM); HCRATE.add(b); BOX(0.86, 0.06, 0.66, MAT("#a8844a"), 0, 0.33, 0, HCRATE); } HCRATE.position.set(0, -0.62, -0.75);
const HLID = BOX(0.86, 0.06, 0.66, MAT("#a8844a"), 0, -0.48, -0.55, CAM); HLID.rotation.x = 0.9;
function render3D() { R3.render(SC, CAM); return glc; }
