// =====================================================================
// ZONE (Video 120): Dschungel in Vietnam 1967. Pfad entlang z (x = pathX(z)), Fallen am Pfad.
// Lichtung (Helme) bei x 40, z 10. Tunnel-Diorama (Erdschnitt, 3 Ebenen) bei y = UGY, Front bei z = 0.
// =====================================================================
const ZONE = new THREE.Scene(); ZONE.environment = ENV; ZONE.environmentIntensity = 0.3;
const FOG_J = new THREE.Color("#9fb59a");
ZONE.fog = new THREE.FogExp2(FOG_J.clone(), 0.009);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const UGY = -200;
const pathX = (z) => 1.2 * Math.sin(z * 0.06);
const tagShadow = (c) => { c.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return c; };
function shade(col, k) { return "#" + new THREE.Color(col).multiplyScalar(k).getHexString(); }
function plain(w, h, d, m, x, y, z, parent = ZONE) { const b = box(w, h, d, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; }
function signMesh(text, w, h, bg, fg, font = 110, o = {}) { const t = canvasTex(512, Math.round(512 * h / w), (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 14; c.strokeRect(7, 7, W2 - 14, H2 - 14); } c.font = `${font}px 'Lilita One'`; c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; if (o.stroke) { c.lineWidth = font * 0.16; c.strokeStyle = o.stroke; c.strokeText(text, W2 / 2, H2 / 2 + 4); } c.fillText(text, W2 / 2, H2 / 2 + 4); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, transparent: !!o.transparent, emissive: o.glow ? "#ffffff" : "#000000", emissiveMap: o.glow ? t : null, emissiveIntensity: o.glow || 0 })); }
const inside = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 1, side: THREE.BackSide, ...o });
// ---------- Himmel ----------
const skyU = { haze: { value: new THREE.Color("#cfe0c8") }, warm: { value: 0 } };
{ const sk = new THREE.Mesh(new THREE.SphereGeometry(4000, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: "varying vec3 p; void main(){ p=normalize(position); vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=q.xyww; }",
    fragmentShader: `uniform vec3 haze; uniform float warm; varying vec3 p; void main(){ float y=clamp(p.y,0.,1.); vec3 top=mix(vec3(0.33,0.58,0.86), vec3(0.42,0.36,0.62), warm); vec3 hz=mix(haze, vec3(1.0,0.62,0.36), warm);
      gl_FragColor=vec4(mix(hz, top, smoothstep(0.,0.5,y)),1.); }` }));
  sk.frustumCulled = false; ZONE.add(sk); }
const hemi = new THREE.HemisphereLight("#dff0d0", "#3a4a22", 0.9); ZONE.add(hemi);
const sun = new THREE.DirectionalLight("#fff0d0", 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 260 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; ZONE.add(sun, sun.target);
function sunAt(x, y, z, r = 30) { sun.target.position.set(x, y, z); sun.position.set(x + 30, y + 80, z + 25); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); }
sunAt(0, 0, 0);
const camFill = new THREE.PointLight("#fff2dc", 0, 14, 1.3); ZONE.add(camFill);
// ---------- Texturen ----------
const leafTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#5a5026"; c.fillRect(0, 0, w, h); const r = mulberry32(4);
  for (let i = 0; i < 260; i++) { c.save(); c.translate(r() * w, r() * h); c.rotate(r() * 6.3); c.fillStyle = ["#6e5a2a", "#7a6a30", "#4a5a22", "#5a6a2a", "#8a6a34", "#3e4a1c"][Math.floor(r() * 6)]; c.beginPath(); c.ellipse(0, 0, 9 + r() * 8, 4 + r() * 3, 0, 0, 7); c.fill(); c.restore(); }
  for (let i = 0; i < 500; i++) { c.fillStyle = r() > 0.5 ? "rgba(30,24,10,.35)" : "rgba(140,120,60,.25)"; c.fillRect(r() * w, r() * h, 2, 2); } }, [1, 1]);
const dirtTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#8a5a36"; c.fillRect(0, 0, w, h); const r = mulberry32(5); for (let i = 0; i < 1600; i++) { c.fillStyle = ["#7a4e2e", "#966844", "#6e4428", "#a27650"][Math.floor(r() * 4)]; c.fillRect(r() * w, r() * h, 3, 3); }
  for (let i = 0; i < 30; i++) { c.save(); c.translate(r() * w, r() * h); c.rotate(r() * 6.3); c.fillStyle = "#6a6026"; c.beginPath(); c.ellipse(0, 0, 8, 3.5, 0, 0, 7); c.fill(); c.restore(); } }, [1, 1]);
const earthTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#9a5a34"; c.fillRect(0, 0, w, h); const r = mulberry32(8); for (let i = 0; i < 1800; i++) { c.fillStyle = ["#8a4e2c", "#a8683e", "#7a4426", "#b07446"][Math.floor(r() * 4)]; c.fillRect(r() * w, r() * h, 3, 3); } for (let i = 0; i < 40; i++) { c.strokeStyle = "rgba(60,30,16,.4)"; c.lineWidth = 2; c.beginPath(); const x = r() * w; c.moveTo(x, 0); c.lineTo(x + (r() - 0.5) * 40, h); c.stroke(); } }, [2, 2]);
const bambooTex = canvasTex(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "#5a7a22"); g.addColorStop(0.5, "#8aac3a"); g.addColorStop(1, "#4a6a1a"); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 64) { c.fillStyle = "#3a4a14"; c.fillRect(0, y, w, 5); c.fillStyle = "#b8c870"; c.fillRect(0, y + 5, w, 2); } }, [1, 4]);
const barkTex = canvasTex(128, 256, (c, w, h) => { c.fillStyle = "#6e6452"; c.fillRect(0, 0, w, h); const r = mulberry32(9); for (let i = 0; i < 60; i++) { c.strokeStyle = r() > 0.5 ? "#5a5040" : "#857a64"; c.lineWidth = 2 + r() * 3; c.beginPath(); const x = r() * w; c.moveTo(x, 0); c.bezierCurveTo(x + 10, h * 0.3, x - 10, h * 0.6, x + 4, h); c.stroke(); } for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(90,120,50,.5)"; c.beginPath(); c.arc(r() * w, r() * h, 3 + r() * 6, 0, 7); c.fill(); } }, [1, 3]);
// ---------- Boden: 2-m-Kacheln (Löcher für Grube + Falltür) ----------
const HOLES = new Set(["-1,-11", "5,-19"]);
const PIT = V(-1, 0, -11), DOOR = V(5, 0, -19);
{ const I = instancer(ZONE), g = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), mL = new THREE.MeshStandardMaterial({ map: leafTex, roughness: 1 }), mD = new THREE.MeshStandardMaterial({ map: dirtTex, roughness: 1 });
  for (let x = -79; x <= 79; x += 2) for (let z = -99; z <= 59; z += 2) { if (HOLES.has(`${x},${z}`)) continue; const onPath = Math.abs(x - pathX(z)) < 1.4 && z < 34 && z > -70; I.add(onPath ? "d" : "l", g, onPath ? mD : mL, V(x, 0, z), QY(((x * 7 + z * 3) % 4) * Math.PI / 2), V(1, 1, 1)); }
  Object.values(I.flush()).forEach((m) => (m.receiveShadow = true));
  const far = new THREE.MeshStandardMaterial({ color: "#4a5a2a", roughness: 1 }); for (const [w, d, x, z] of [[3000, 1400, 0, -800], [3000, 1400, 0, 760], [1400, 160, -780, -20], [1400, 160, 780, -20]]) { const p = mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), far, x, -0.01, z); p.receiveShadow = true; ZONE.add(p); } }
// ---------- Vegetation (instanziert) ----------
const JI = instancer(ZONE);
const G_TRUNK = new THREE.CylinderGeometry(0.62, 1, 1, 10).translate(0, 0.5, 0), G_BLOB = new THREE.IcosahedronGeometry(1, 1), G_CYL = new THREE.CylinderGeometry(1, 1, 1, 8).translate(0, 0.5, 0);
const G_FROND = new THREE.SphereGeometry(1, 8, 4), G_BLADE = new THREE.ConeGeometry(0.06, 1, 4).translate(0, 0.5, 0), G_LEAF = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
const mTrunk = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 1 }), mLeaf = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.75 }), mBamboo = new THREE.MeshStandardMaterial({ map: bambooTex, roughness: 0.6 });
const mBig = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6, side: THREE.DoubleSide }), mVine = M("#4a5a22", { roughness: 1 });
const GREENS = ["#2f6a22", "#3a7a2a", "#24561c", "#4a8a30", "#2a6a3a", "#5a8a2a", "#1e4a18"];
const free = (x, z) => Math.abs(x - pathX(z)) > 3.2 && Math.hypot(x - 40, z - 10) > 9 && !(Math.abs(x - 5) < 2.5 && Math.abs(z + 19) < 2.5);
const q3 = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
{ const r = mulberry32(120);
  // Urwaldriesen
  for (let i = 0; i < 520; i++) { const x = (r() - 0.5) * 220, z = -100 + r() * 170; if (!free(x, z) || Math.abs(x - pathX(z)) < 7.5) continue; const h = 14 + r() * 16, rr = 0.35 + r() * 0.5;
    JI.add("trunk", G_TRUNK, mTrunk, V(x, 0, z), q3((r() - 0.5) * 0.08, r() * 6, (r() - 0.5) * 0.08), V(rr, h, rr));
    for (let k = 0; k < 5; k++) { const s = 2.5 + r() * 3, bx = x + (r() - 0.5) * 5, by = h - 1 + r() * 3, bz = z + (r() - 0.5) * 5; if (Math.abs(bx - pathX(bz)) - s < 3) continue; JI.add("blob", G_BLOB, mLeaf, V(bx, by, bz), q3(r(), r(), r()), V(s, s * 0.55, s), GREENS[Math.floor(r() * GREENS.length)]); }
    if (r() > 0.5) for (let k = 0; k < 3; k++) JI.add("vine", G_CYL, mVine, V(x + (r() - 0.5) * 4, 2 + r() * 4, z + (r() - 0.5) * 4), null, V(0.04, h - 4, 0.04)); }
  // Palmen
  for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 120, z = -80 + r() * 120; if (!free(x, z)) continue; const h = 6 + r() * 6, lean = (r() - 0.5) * 0.4, ry = r() * 6;
    const top = V(x + Math.sin(ry) * lean * h, h, z + Math.cos(ry) * lean * h); JI.add("palm", G_CYL, mTrunk, V(x, 0, z), q3(Math.cos(ry) * lean, 0, -Math.sin(ry) * lean), V(0.18, h, 0.18));
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28 + r(); JI.add("frond", G_FROND, mLeaf, top.clone().add(V(Math.sin(a) * 1.6, -0.4, Math.cos(a) * 1.6)), q3(0.5, a, 0), V(0.35, 0.05, 1.9), GREENS[(k + i) % 4]); } }
  // Bambus-Horste
  for (let i = 0; i < 110; i++) { let x = (r() - 0.5) * 90, z = -75 + r() * 105; if (i < 40) { z = -70 + r() * 100; x = pathX(z) + (r() > 0.5 ? 1 : -1) * (3.6 + r() * 4); } if (!free(x, z)) continue;
    for (let k = 0; k < 9; k++) { const h = 5 + r() * 5, lx = (r() - 0.5) * 0.3, lz = (r() - 0.5) * 0.3; JI.add("bamboo", G_CYL, mBamboo, V(x + (r() - 0.5) * 1.2, 0, z + (r() - 0.5) * 1.2), q3(lx, 0, lz), V(0.06, h, 0.06));
      JI.add("bleaf", G_BLOB, mLeaf, V(x + lz * h + (r() - 0.5), h * 0.95, z - lx * h + (r() - 0.5)), q3(r(), r(), r()), V(1.1, 0.35, 1.1), GREENS[(k + 3) % 7]); } }
  // Farne, Bananenblätter, Gras
  for (let i = 0; i < 1300; i++) { const z = -95 + r() * 150, near = i < 500, x = near ? pathX(z) + (r() > 0.5 ? 1 : -1) * (1.5 + r() * 4) : (r() - 0.5) * 160; if (Math.abs(x - pathX(z)) < 1.4 && z < 34) continue; if (Math.hypot(x - PIT.x, z - PIT.z) < 1.6 || Math.hypot(x - DOOR.x, z - DOOR.z) < 1.6) continue;
    const s = 0.6 + r() * 0.9; for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28 + r() * 0.4; JI.add("fern", G_FROND, mLeaf, V(x + Math.sin(a) * 0.55 * s, 0.32 * s, z + Math.cos(a) * 0.55 * s), q3(-0.55, a, 0), V(0.16 * s, 0.03, 0.75 * s), GREENS[(i + k) % 7]); } }
  for (let i = 0; i < 260; i++) { const z = -90 + r() * 140, x = (r() - 0.5) * 120; if (Math.abs(x - pathX(z)) < 2.2 || !free(x, z) && Math.abs(x - pathX(z)) < 3.2) continue; for (let k = 0; k < 4; k++) JI.add("banana", G_LEAF, mBig, V(x, 0.2, z), q3(-0.5 - r() * 0.5, k * 1.6 + r(), 0), V(0.7, 2.2 + r(), 1), GREENS[(i + k) % 5]); }
  for (let i = 0; i < 2600; i++) { const z = -90 + r() * 140, x = pathX(z) + (r() - 0.5) * 16; if (Math.abs(x - pathX(z)) < 1.0 && z < 34) continue; if (Math.hypot(x - PIT.x, z - PIT.z) < 1.5) continue; JI.add("blade", G_BLADE, mLeaf, V(x, 0, z), q3((r() - 0.5) * 0.6, 0, (r() - 0.5) * 0.6), V(1, 0.3 + r() * 0.5, 1), GREENS[i % 7]); }
  // Baumstämme am Boden
  for (let i = 0; i < 14; i++) { const z = -60 + r() * 90, x = pathX(z) + (r() > 0.5 ? 1 : -1) * (4 + r() * 8); JI.add("log", G_CYL, mTrunk, V(x, 0.35, z), q3(0, r() * 6, Math.PI / 2), V(0.35, 4 + r() * 4, 0.35)); } }
const JIM = JI.flush(); Object.entries(JIM).forEach(([k, m]) => { m.castShadow = !["blade", "fern"].includes(k); m.receiveShadow = true; });
// Lichtstrahlen + Bodennebel + Schmetterlinge
const RAYS = []; { const r = mulberry32(31); const rm = new THREE.MeshBasicMaterial({ color: "#fff4c8", transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  for (let i = 0; i < 26; i++) { const z = -60 + r() * 90, x = pathX(z) + (r() - 0.5) * 20; const c = mesh(new THREE.CylinderGeometry(0.4 + r() * 0.8, 1.4 + r() * 1.5, 26, 10, 1, true), rm, x, 12, z); c.rotation.set(0.32, 0, -0.38); ZONE.add(c); RAYS.push(c); } }
const smokeTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(0.5, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const MIST = []; { const r = mulberry32(32); for (let i = 0; i < 70; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: "#eef4e8", transparent: true, opacity: 0.09, depthWrite: false })); const z = -70 + r() * 100; s.userData = { x: pathX(z) + (r() - 0.5) * 30, z, y: 0.6 + r() * 2.2, s: 6 + r() * 8, ph: r() * 6 }; ZONE.add(s); MIST.push(s); } }
const BUGS = []; { const r = mulberry32(33); for (let i = 0; i < 30; i++) { const g = glow(["#ffd84a", "#7ad8ff", "#ff9ad8", "#ffffff"][i % 4], 0.16, 0.9); const z = -50 + r() * 70; g.userData = { x: pathX(z) + (r() - 0.5) * 8, z, y: 0.6 + r() * 2, ph: r() * 6 }; ZONE.add(g); BUGS.push(g); } }
// ---------- Figuren ----------
const OLIVE = "#4f5a30";
const GI = { top: OLIVE, pants: "#48522c", shoe: "#221a12", sole: "#141010", armyHelmet: "#4a5a2c", hairStyle: "short", backpack: "#3e4824", belt: true };
const PL = tagShadow(makeBlock({ seed: 120, ...GI, skin: "#efc4a1", hair: "#6a4a2a", scale: 0.6 }, ZONE));
const SARGE = tagShadow(makeBlock({ seed: 121, ...GI, skin: "#e8b896", hair: "#2a1a12", mustache: true, scale: 0.66 }, ZONE));
const G2 = tagShadow(makeBlock({ seed: 122, ...GI, skin: "#8d5a3c", hair: "#1a1410", scale: 0.62 }, ZONE));
const G3 = tagShadow(makeBlock({ seed: 123, ...GI, skin: "#d9a07a", hair: "#3a2214", scale: 0.6 }, ZONE));
const BIG = tagShadow(makeBlock({ seed: 124, ...GI, skin: "#f2c9a0", hair: "#a8642e", scale: 0.74 }, ZONE));
const RAT = tagShadow(makeBlock({ seed: 125, top: OLIVE, pants: "#48522c", shoe: "#221a12", skin: "#d9a07a", hair: "#1a1410", hairStyle: "short", scale: 0.5 }, ZONE));
const VCO = { top: "#1c1c22", pants: "#1c1c22", shoe: "#3a2a1a", skin: "#c99772", hair: "#141010", hairStyle: "short", coneHat: "#d8c48a" };
const VC = [130, 131, 132].map((s, i) => tagShadow(makeBlock({ seed: s, ...VCO, coneHat: i === 0 ? "#d8c48a" : undefined, scale: 0.56 }, ZONE)));
const TOUR = tagShadow(makeBlock({ seed: 140, top: "#ff6fa8", pants: "#e8d8b0", shoe: "#f4f2ee", skin: "#f6d2b0", hair: "#d8b060", hairStyle: "bun", backpack: "#2e86c1", scale: 0.58 }, ZONE));
// Requisiten
const FLASH = new THREE.Group(); { FLASH.add(cyl(0.05, 0.06, 0.28, M("#2a3a2a", { metalness: 0.4 }), 12)); FLASH.children[0].rotation.x = Math.PI / 2; const g = glow("#fff6d0", 0.5, 1); g.position.z = 0.16; FLASH.add(g); ZONE.add(FLASH); }
const spot = new THREE.SpotLight("#fff4d8", 0, 14, 0.42, 0.5, 1.2); spot.castShadow = false; ZONE.add(spot, spot.target); const flashP = new THREE.PointLight("#fff0d0", 0, 5, 1.5); ZONE.add(flashP);
const PISTOL = box(0.06, 0.1, 0.24, M("#1a1a1c", { metalness: 0.6, roughness: 0.4 })); ZONE.add(PISTOL);
// ---------- Falle 1: Punji-Grube ----------
const pitM = inside("#6a4a2e"); { const b = mesh(new THREE.BoxGeometry(2, 2.2, 2), new THREE.MeshStandardMaterial({ map: earthTex, roughness: 1, side: THREE.BackSide }), PIT.x, -1.1, PIT.z); b.receiveShadow = true; ZONE.add(b); }
const STAKES = new THREE.Group(); { const r = mulberry32(41); const sm = M("#c8b070", { roughness: 0.7 }), tm = M("#4a3a22", { roughness: 1 });
  for (let i = 0; i < 30; i++) { const x = PIT.x - 0.8 + (i % 6) * 0.32 + (r() - 0.5) * 0.08, z = PIT.z - 0.8 + Math.floor(i / 6) * 0.38 + (r() - 0.5) * 0.08, h = 0.9 + r() * 0.5; const s = cyl(0.0, 0.045, h, sm, 6); s.position.set(x, -2.2 + h / 2, z); s.rotation.set((r() - 0.5) * 0.2, 0, (r() - 0.5) * 0.2); STAKES.add(s);
    const tip = cyl(0.0, 0.016, 0.14, tm, 5); tip.position.set(0, h / 2 - 0.07, 0); s.add(tip); } ZONE.add(STAKES); }
const COVER = new THREE.Group(); { const cm = new THREE.MeshStandardMaterial({ map: leafTex, roughness: 1 }); const p = mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), cm, 0, 0, 0); p.receiveShadow = true; COVER.add(p); const r = mulberry32(42); for (let i = 0; i < 6; i++) { const s = cyl(0.025, 0.025, 2.1, M("#6a5030"), 6); s.rotation.z = Math.PI / 2; s.rotation.y = (r() - 0.5) * 0.6; s.position.set(0, -0.03, -0.9 + i * 0.36); COVER.add(s); } COVER.position.copy(PIT); COVER.position.y = 0.01; ZONE.add(COVER); }
const FLIES = []; for (let i = 0; i < 8; i++) { const f = sph(0.018, M("#111111"), 6); ZONE.add(f); FLIES.push(f); }
// ---------- Falle 2: Stolperdraht + Granate ----------
const WZ = -22, WX = pathX(WZ);
{ const bm = mBamboo; for (const s of [-1, 1]) plain(0.07, 0.5, 0.07, bm, WX + s * 1.6, 0.25, WZ); }
const WIRE = mesh(new THREE.CylinderGeometry(0.004, 0.004, 3.2, 4), new THREE.MeshStandardMaterial({ color: "#d8d8d0", metalness: 1, roughness: 0.2, emissive: "#555550" }), WX, 0.16, WZ); WIRE.rotation.z = Math.PI / 2; ZONE.add(WIRE);
const GREN = new THREE.Group(); { GREN.add(mesh(new THREE.SphereGeometry(0.06, 14, 10), M("#3e4a2a", { roughness: 0.6 }))); GREN.children[0].scale.set(1, 1.3, 1); const l = box(0.016, 0.1, 0.02, M("#8a8a80", { metalness: 0.7 })); l.position.set(0.045, 0.06, 0); GREN.add(l);
  const ring = mesh(new THREE.TorusGeometry(0.025, 0.004, 6, 14), M("#c8c8c0", { metalness: 1, roughness: 0.3 }), 0.06, 0.1, 0.02); GREN.add(ring); GREN.userData.ring = ring; GREN.position.set(WX + 1.65, 0.22, WZ + 0.06); ZONE.add(GREN); }
// ---------- Falle 3: Stachelkugel ----------
const MZ = -30, MX = pathX(MZ), MPIV = V(MX + 0.2, 9, MZ);
const MACE = new THREE.Group(); { const bm = M("#5a4428", { roughness: 0.9 }); const b = sph(0.55, bm, 16); MACE.add(b); const sm = M("#c8b070", { roughness: 0.6 }); const r = mulberry32(43);
  for (let i = 0; i < 40; i++) { const d = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); const s = cyl(0, 0.04, 0.5, sm, 5); s.position.copy(d.clone().multiplyScalar(0.7)); s.quaternion.setFromUnitVectors(V(0, 1, 0), d); MACE.add(s); }
  MACE.traverse((o) => (o.castShadow = true)); ZONE.add(MACE); }
const ROPE = mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 5).translate(0, -0.5, 0), M("#8a7a50")); ZONE.add(ROPE);
plain(0.35, 0.35, 8, mTrunk, MX + 0.2, 9.1, MZ, ZONE).rotation.set(0, 0.2, 0);
// ---------- Falle 4: Patrone im Bambusrohr ----------
const CZ = -36, CX = pathX(CZ) + 0.2;
{ const t = cyl(0.03, 0.03, 0.12, mBamboo, 10); t.position.set(CX, 0.0, CZ); ZONE.add(t); const b = cyl(0.008, 0.013, 0.05, M("#d8a040", { metalness: 0.9, roughness: 0.25 }), 10); b.position.set(CX, 0.07, CZ); ZONE.add(b); }
const SPARK = glow("#ffd890", 0.8, 1); ZONE.add(SPARK);
// ---------- Falltür ----------
{ const gm = new THREE.MeshStandardMaterial({ map: leafTex, roughness: 1 }); for (const [w, d, dx, dz] of [[2, 0.6, 0, -0.7], [2, 0.6, 0, 0.7], [0.6, 0.8, -0.7, 0], [0.6, 0.8, 0.7, 0]]) { const p = mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), gm, DOOR.x + dx, 0, DOOR.z + dz); p.receiveShadow = true; ZONE.add(p); }
  ZONE.add(mesh(new THREE.BoxGeometry(0.8, 3, 0.8), new THREE.MeshStandardMaterial({ map: earthTex, roughness: 1, side: THREE.BackSide }), DOOR.x, -1.5, DOOR.z)); }
const LID = new THREE.Group(); { const l = box(0.82, 0.06, 0.82, M("#6a5030", { roughness: 0.9 })); l.position.set(0, 0, 0.41); LID.add(l); const top = mesh(new THREE.PlaneGeometry(0.9, 0.9).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: leafTex, roughness: 1 }), 0, 0.035, 0.41); LID.add(top);
  const r = mulberry32(44); for (let i = 0; i < 6; i++) { const f = mesh(G_FROND, M(GREENS[i]), (r() - 0.5) * 0.6, 0.06, 0.41 + (r() - 0.5) * 0.6); f.scale.set(0.08, 0.02, 0.3); f.rotation.y = r() * 6; LID.add(f); } LID.position.set(DOOR.x, 0.01, DOOR.z - 0.41); ZONE.add(LID); }
const CCSIGN = new THREE.Group(); { const pm = M("#6a4a2a"); for (const s of [-1, 1]) { const p = cyl(0.06, 0.06, 2.2, pm, 8); p.position.set(s * 0.8, 1.1, 0); CCSIGN.add(p); } const sg = signMesh("CU CHI TUNNELS", 2.0, 0.6, "#7a5030", "#ffe8b0", 72, { border: "#4a2a14" }); sg.position.set(0, 1.9, 0.07); CCSIGN.add(sg); CCSIGN.position.set(DOOR.x + 1.8, 0, DOOR.z + 1.2); CCSIGN.rotation.y = -0.5; ZONE.add(CCSIGN); }
// ---------- Lichtung: 10 Helme ----------
const CLR = V(40, 0, 10);
{ const lg = cyl(0.3, 0.3, 7, mTrunk, 12); lg.rotation.z = Math.PI / 2; lg.position.set(CLR.x, 0.3, CLR.z); lg.castShadow = true; ZONE.add(lg); }
const HELMS = Array.from({ length: 10 }, (_, i) => { const h = mesh(new THREE.SphereGeometry(0.26, 20, 10, 0, 6.29, 0, Math.PI / 2), M(i === 6 ? "#5a2a1a" : "#4a5a2c", { roughness: 0.8, emissive: i === 6 ? "#ff2a10" : "#000000", emissiveIntensity: 0 }), CLR.x - 3.1 + i * 0.68, 0.6, CLR.z); h.castShadow = true; ZONE.add(h); return h; });
const RED = glow("#ff3a1a", 1.6, 0); RED.position.set(CLR.x - 3.1 + 6 * 0.68, 0.8, CLR.z); ZONE.add(RED);
const ONE10 = signMesh("1 von 10", 2.0, 0.7, "rgba(0,0,0,0)", "#ffffff", 150, { transparent: true, stroke: "#1a0f10" }); ONE10.position.set(CLR.x, 2.3, CLR.z); ONE10.rotation.y = -0.2; ZONE.add(ONE10);
// =====================================================================
// Tunnel-Diorama (Erdschnitt) bei y = UGY, Front z = 0, x -22…22, Oberfläche y = UGY
// =====================================================================
const DX0 = -22, DX1 = 22, DY0 = -13;
const ROOMS = [
  ["shaftA", -15.4, -14.6, -3.0, 0.02, 0.8], ["l1a", -15.4, -2, -3.0, -2.0, 1.0], ["sleep", -11, -6.8, -3.7, -1.9, 3], ["l1b", -2, 8, -3.0, -2.0, 1.0], ["kitchen", 1, 5.2, -3.9, -1.9, 3],
  ["shaftB", -2.4, -1.6, -6.6, -2.5, 0.8], ["l2", -8, 10, -6.6, -5.6, 1.0], ["hosp", 3, 7.6, -7.3, -5.4, 3], ["shaftC", 8.6, 9.4, -10.6, -5.7, 0.8], ["l3", -18, 12, -10.6, -9.7, 1.0], ["well", -16.4, -12, -11.5, -9.6, 3],
  ...Array.from({ length: 8 }, (_, i) => [`smoke${i}`, 5 + i * 1.8, 5 + i * 1.8 + 2.0, -2.7 + i * 0.32, -2.35 + i * 0.32, 0.6])];
const ROOM = {};
{ const S = 40; // px pro Meter
  const tex = canvasTex((DX1 - DX0) * S, -DY0 * S + 20, (c, w, h) => { const y2p = (y) => -y * S + 20, x2p = (x) => (x - DX0) * S;
    const L = [["#5a3a1e", 0, 0.6], ["#8a4a24", 0.6, 3], ["#a45a30", 3, 6], ["#8e4e2c", 6, 9.5], ["#6e3e24", 9.5, 14]]; for (const [col, a, b] of L) { c.fillStyle = col; c.fillRect(0, y2p(-a), w, (b - a) * S); }
    const r = mulberry32(51); for (let i = 0; i < 9000; i++) { c.fillStyle = ["rgba(0,0,0,.12)", "rgba(255,220,180,.10)", "rgba(60,30,10,.18)"][i % 3]; c.fillRect(r() * w, r() * h, 3, 3); }
    for (let i = 0; i < 90; i++) { c.fillStyle = r() > 0.5 ? "#7a7268" : "#9a8e80"; c.beginPath(); c.ellipse(r() * w, 60 + r() * (h - 60), 5 + r() * 9, 4 + r() * 6, r() * 3, 0, 7); c.fill(); }
    c.strokeStyle = "#3a2a14"; for (let i = 0; i < 40; i++) { c.lineWidth = 1 + r() * 3; c.beginPath(); let x = r() * w, y = 20; c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 30; y += 8 + r() * 14; c.lineTo(x, y); } c.stroke(); }
    c.fillStyle = "#3e6a22"; c.fillRect(0, 0, w, 22);
    c.globalCompositeOperation = "destination-out"; for (const [, x0, x1, y0, y1] of ROOMS) { c.beginPath(); c.roundRect(x2p(x0), y2p(y1), (x1 - x0) * S, (y1 - y0) * S, 14); c.fill(); } c.globalCompositeOperation = "source-over"; });
  const front = mesh(new THREE.PlaneGeometry(DX1 - DX0, -DY0 + 0.5), new THREE.MeshStandardMaterial({ map: tex, roughness: 1, alphaTest: 0.5, side: THREE.DoubleSide }), 0, UGY + (DY0 + 0.5) / 2, 0); ZONE.add(front); ZONE.add(mesh(new THREE.PlaneGeometry(DX1 - DX0, 30), new THREE.MeshStandardMaterial({ color: "#4a2414", roughness: 1 }), 0, UGY + DY0 - 15, 0)); // Erde unter dem Schnitt, sonst grauer Nebel unten
  const em = new THREE.MeshStandardMaterial({ map: earthTex, roughness: 1 }); plain(0.6, -DY0, 6, em, DX0 - 0.3, UGY + DY0 / 2, -3); plain(0.6, -DY0, 6, em, DX1 + 0.3, UGY + DY0 / 2, -3); plain(DX1 - DX0 + 1.2, 0.6, 6, em, 0, UGY + DY0 - 0.3, -3);
  for (const [n, x0, x1, y0, y1, d] of ROOMS) { const b = mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, d), new THREE.MeshStandardMaterial({ map: earthTex, roughness: 1, side: THREE.BackSide, color: n.startsWith("smoke") ? "#6a6060" : "#ffffff" }), (x0 + x1) / 2, UGY + (y0 + y1) / 2, -d / 2 - 0.01); b.receiveShadow = true; ZONE.add(b); ROOM[n] = { x0, x1, y0, y1, d, cx: (x0 + x1) / 2, cy: UGY + (y0 + y1) / 2 }; }
  const top = mesh(new THREE.PlaneGeometry(DX1 - DX0, 8).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: leafTex, roughness: 1 }), 0, UGY + 0.02, -4); top.receiveShadow = true; ZONE.add(top); }
// Einrichtung
const UGI = instancer(ZONE);
{ const r = mulberry32(52); for (let i = 0; i < 90; i++) { const x = DX0 + 1 + r() * (DX1 - DX0 - 2), z = -1 - r() * 6.5; if (Math.abs(x + 15) < 0.8 && z > -1.2) continue; const s = 0.6 + r() * 0.7; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + r(); UGI.add("fern", G_FROND, mLeaf, V(x + Math.sin(a) * 0.5 * s, UGY + 0.3 * s, z + Math.cos(a) * 0.5 * s), q3(-0.55, a, 0), V(0.15 * s, 0.03, 0.7 * s), GREENS[(i + k) % 7]); } }
  for (let i = 0; i < 26; i++) { const x = DX0 + 1 + r() * (DX1 - DX0 - 2), z = -3 - r() * 4.5; if (Math.abs(x - 19) < 2) continue; UGI.add("trunk", G_TRUNK, mTrunk, V(x, UGY, z), q3(0, r() * 6, 0), V(0.3, 8 + r() * 6, 0.3)); for (let k = 0; k < 3; k++) { const s = 2 + r() * 2; UGI.add("blob", G_BLOB, mLeaf, V(x + (r() - 0.5) * 3, UGY + 8 + r() * 5, z + (r() - 0.5) * 3), q3(r(), r(), r()), V(s, s * 0.6, s), GREENS[(i + k) % 7]); } } }
Object.values(UGI.flush()).forEach((m) => (m.castShadow = true));
const wood = M("#7a5434", { roughness: 0.85 }), cloth = M("#3e4a2a", { roughness: 1 });
{ const R = ROOM.sleep; for (let k = 0; k < 2; k++) { const h = mesh(new THREE.CylinderGeometry(0.35, 0.35, 2.2, 12, 1, true, 0, Math.PI), M("#5a6a3a", { roughness: 1, side: THREE.DoubleSide }), R.cx, R.cy - 0.1 + k * 0.7 - 0.3, -1.2 - k * 1.0); h.rotation.set(0, 0, Math.PI / 2); h.rotation.x = Math.PI; ZONE.add(h); }
  const R2 = ROOM.kitchen; plain(1.4, 0.6, 1.0, M("#6a4a3a", { roughness: 1 }), R2.cx, R2.cy - 0.7, -1.6); const pot = cyl(0.3, 0.24, 0.3, M("#2a2a2a", { metalness: 0.5 }), 16); pot.position.set(R2.cx, R2.cy - 0.25, -1.6); ZONE.add(pot);
  const R3 = ROOM.hosp; plain(1.9, 0.12, 0.8, cloth, R3.cx - 0.6, R3.cy - 0.5, -1.4); for (const [dx, dz] of [[-0.9, -0.35], [0.9, -0.35], [-0.9, 0.35], [0.9, 0.35]]) plain(0.06, 0.4, 0.06, wood, R3.cx - 0.6 + dx, R3.cy - 0.75, -1.4 + dz);
  for (let k = 0; k < 3; k++) plain(0.5, 0.4, 0.4, wood, R3.cx + 1.4, R3.cy - 0.75 + k * 0.42, -2.2); plain(0.3, 0.3, 0.02, M("#f4f2ee"), R3.cx + 1.4, R3.cy + 0.5, -2.44);
  const R4 = ROOM.well; const w = cyl(0.6, 0.6, 0.5, M("#6a6460", { roughness: 1 }), 18); w.position.set(R4.cx, R4.cy - 0.7, -1.5); ZONE.add(w); const wa = cyl(0.52, 0.52, 0.02, new THREE.MeshStandardMaterial({ color: "#2a4a5a", roughness: 0.1, metalness: 0.3 }), 18); wa.position.set(R4.cx, R4.cy - 0.48, -1.5); ZONE.add(wa); }
const FIRE = glow("#ff8a30", 1.4, 1); FIRE.position.set(ROOM.kitchen.cx, ROOM.kitchen.cy - 0.35, -1.6); ZONE.add(FIRE);
const LAMPS = [[ROOM.sleep, 0.7], [ROOM.kitchen, 0.7], [ROOM.hosp, 0.7], [ROOM.well, 0.6], [ROOM.l2, 0.3], [ROOM.l1a, 0.3]].map(([R, dy], i) => { const g = glow("#ffb050", 0.5, 0.9); g.position.set(R.cx + (i > 3 ? -3 : 0), R.cy + dy - 0.2, -0.6); ZONE.add(g); return g; });
const ugL = [ROOM.sleep, ROOM.kitchen, ROOM.hosp, ROOM.l3].map((R) => { const l = new THREE.PointLight("#ffb060", 0, 9, 1.4); l.position.set(R.cx, R.cy + 0.3, -0.8); ZONE.add(l); return l; });
const USMOKE = []; for (let i = 0; i < 16; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: "#cfcac0", transparent: true, opacity: 0.4, depthWrite: false })); ZONE.add(s); USMOKE.push(s); }
const SIGN200 = signMesh("über 200 km", 5, 1.3, "rgba(0,0,0,0)", "#ffe14a", 84, { transparent: true, stroke: "#1a0f10", glow: 0.6 }); SIGN200.position.set(-4, UGY + 1.2, 0.3); ZONE.add(SIGN200);
const LVL = [1, 2, 3].map((n, i) => { const s = signMesh(`Ebene ${n}`, 3.2, 0.9, "rgba(0,0,0,0)", "#ffffff", 120, { transparent: true, stroke: "#1a0f10", glow: 0.5 }); s.position.set(DX0 + 2.6, UGY + [-2.5, -6.1, -10.15][i] + 0.1, 0.25); ZONE.add(s); return s; });
const LID2 = box(0.9, 0.08, 0.9, M("#6a5030")); LID2.position.set(-15, UGY + 0.05, -0.45); ZONE.add(LID2);
// Tiere im Tunnel L3
const SNAKE = new THREE.Group(); { const sm = M("#5a6a2a", { roughness: 0.5 }); for (let i = 0; i < 26; i++) { const s = sph(0.07 - i * 0.0015, sm, 10); SNAKE.add(s); } const hd = sph(0.08, M("#4a5a22"), 12); hd.scale.set(1.2, 0.7, 1); SNAKE.add(hd); ZONE.add(SNAKE); }
const SCORP = Array.from({ length: 3 }, () => { const g = new THREE.Group(); const m = M("#1a1410", { roughness: 0.4 }); const b = sph(0.05, m, 10); b.scale.set(1, 0.5, 1.6); g.add(b); for (let k = 0; k < 5; k++) { const s = sph(0.022, m, 8); s.position.set(0, 0.02 + Math.sin(k / 4 * 2.4) * 0.09, -0.07 - Math.cos(k / 4 * 2.4) * 0.07 + 0.0); g.add(s); }
  for (const s of [-1, 1]) { const c = sph(0.025, m, 8); c.scale.set(1.4, 0.6, 1); c.position.set(s * 0.06, 0, 0.1); g.add(c); for (let k = 0; k < 3; k++) { const l = box(0.08, 0.008, 0.01, m); l.position.set(s * 0.06, -0.01, -0.02 + k * 0.035); l.rotation.z = s * 0.4; g.add(l); } } ZONE.add(g); return g; });
