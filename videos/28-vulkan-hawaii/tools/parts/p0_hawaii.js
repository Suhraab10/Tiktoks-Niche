// ==================== Welt 28: Hawaii – Strand, kleine Surferstadt, Mauna Loa, Lava ====================
const CITY = new THREE.Group(); SC.add(CITY);
const SHORE = (x) => 42 + 4 * Math.sin(x * 0.021) + 2 * Math.sin(x * 0.053 + 1);
const VX = 40, VZ = -760, VH = 420, VR = 760, CRR = 60;
const VTOP = VH * Math.pow(1 - CRR / VR, 1.25);
const HEAD = [-100, 24];
const smo = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
function HGT(x, z) { const sh = SHORE(x), d = sh - z; let h;
  if (d < 0) h = Math.max(-16, d * 0.22);
  else if (d < 32) h = d * 0.05;
  else h = 1.6 + Math.max(0, d - 100) * 0.035 + smo((d - 100) / 120) * (noise(x * 0.015, 71) * 0.5 + 0.5) * 9;
  const r = Math.hypot(x - VX, z - VZ);
  if (r < VR) { let hv = VH * Math.pow(1 - r / VR, 1.25); if (r < CRR) hv = VTOP - 34 * smo(1 - r / CRR) + 6 * smo(1 - Math.abs(r - CRR + 4) / 8); const an = Math.atan2(z - VZ, x - VX); hv += (6 * noise(an * 9, 72) + 5 * noise(an * 23 + r * 0.01, 73) + 3 * noise(r * 0.05 + an * 4, 74)) * smo(r / 200) * smo((VR - r) / 200); h = Math.max(h, hv); }
  const rh = Math.hypot(x - HEAD[0], z - HEAD[1]); if (rh < 48) h = Math.max(h, 5.2 * smo(1 - rh / 48) * 1.15 - 0.3);
  return h; }
// ---------- Gelände (ungleichmäßiges Raster: dicht in Stadt/Strand, mittel am Vulkan, grob außen) ----------
function axis(a, b, segs) { const out = []; for (const [s0, s1, st] of segs) { for (let v = s0; v < s1; v += st) out.push(v); } out.push(b); return out.filter((v, i, arr) => i === 0 || v > arr[i - 1] + 0.01); }
const TER = (() => {
  const xs = axis(-2600, 2600, [[-2600, -900, 40], [-900, -280, 6], [-280, 280, 2], [280, 900, 6], [900, 2600, 40]]);
  const zs = axis(-2600, 1800, [[-2600, -1550, 40], [-1550, -280, 6], [-280, 160, 2], [160, 600, 10], [600, 1800, 60]]);
  const nx = xs.length, nz = zs.length, pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3), c = new THREE.Color(), c2 = new THREE.Color();
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = xs[i], z = zs[j], h = HGT(x, z), k = (j * nx + i) * 3; pos[k] = x; pos[k + 1] = h; pos[k + 2] = z;
    const d = SHORE(x) - z, n = noise(x * 0.11 + z * 0.07, 81) * 0.5 + 0.5, rv = Math.hypot(x - VX, z - VZ), rh = Math.hypot(x - HEAD[0], z - HEAD[1]);
    if (h < -0.2) { c.set("#e9d7a4").lerp(c2.set("#8fb9a8"), clamp(-h / 14)); }
    else if (d < 33 || (rh < 40 && h < 3.2)) { c.set("#e2cc94").lerp(c2.set("#d4b77c"), n * 0.6); if (d < 3) c.lerp(c2.set("#bfa676"), clamp(1 - d / 3) * 0.8); }
    else { c.set("#4d9a3a").lerp(c2.set("#7ab04a"), n); if (d < 40) c.lerp(c2.set("#d9c890"), clamp((40 - d) / 7)); }
    if (rh < 14 && h > 4.6) c.lerp(c2.set("#9ab85a"), 0.5 * clamp((14 - rh) / 6));
    const up = clamp((h - 18) / 90); if (up > 0 && rv < VR) { c.lerp(c2.set("#5a4436"), up * 0.85); }
    const top = clamp((h - 110) / 140); if (top > 0) c.lerp(c2.set("#2e2624"), top * 0.9);
    // alte, dunkle Lavaströme am Hang
    if (rv < VR - 40 && h > 30) { const a = Math.atan2(z - VZ, x - VX); const st = Math.abs(Math.sin(a * 7 + noise(rv * 0.01, 83) * 1.4)); if (st < 0.22) c.lerp(c2.set("#1e1918"), 0.85 * (1 - st / 0.22)); }
    col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b; }
  const idx = []; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, cc = a + nx, dd = cc + 1; idx.push(a, cc, b, b, cc, dd); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 })); m.receiveShadow = true; CITY.add(m); return m; })();
// ---------- Meer ----------
const RIPW = ctex(512, 512, (c, w, h) => { c.fillStyle = "#2f8fb8"; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const x = rnd(i, 801) * w, y = rnd(i, 802) * h, r = 6 + rnd(i, 803) * 30; c.strokeStyle = rnd(i, 804) < 0.5 ? "rgba(255,255,255,0.13)" : "rgba(10,40,70,0.12)"; c.lineWidth = 2 + rnd(i, 805) * 3; c.beginPath(); c.ellipse(x, y, r, r * 0.35, 0, 0, Math.PI * 2); c.stroke(); } });
RIPW.wrapS = RIPW.wrapT = THREE.RepeatWrapping; RIPW.repeat.set(300, 300);
const SEAM = new THREE.MeshStandardMaterial({ map: RIPW, color: "#d8fbff", roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.8, depthWrite: true });
const SEA = PLANE(10000, 10000, SEAM, SC, 0, 0, 0, 0, -Math.PI / 2); SEA.renderOrder = 2;
// Brandung (Schaumstreifen entlang der Küste)
const FOAMU = { uT: { value: 0 }, uK: { value: 1 } };
const FOAM = (() => { const n = 400, pos = [], uv = [], idx = []; for (let i = 0; i <= n; i++) { const x = -420 + i * 840 / n, s = SHORE(x); for (let j = 0; j <= 6; j++) { const v = j / 6; pos.push(x, 0.06, s - 1.5 + v * 9); uv.push(x / 10, v); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const a = i * 7 + j, b = a + 7; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.ShaderMaterial({ uniforms: FOAMU, transparent: true, depthWrite: false, fog: false,
    vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
    fragmentShader: "uniform float uT, uK; varying vec2 vU; float h1(float x){ return fract(sin(x*91.7)*437.5); } void main(){ float v = vU.y; float w = fract(v*1.2 - uT*0.22 + 0.15*sin(vU.x*1.3 + uT*0.4)); float band = smoothstep(0.0,0.08,w)*smoothstep(0.32,0.12,w); float edge = smoothstep(0.0, 0.12, v) * smoothstep(1.0, 0.55, v); float a = (band*0.75 + smoothstep(0.18,0.0,v)*0.5) * edge * uK; gl_FragColor = vec4(1.,1.,1., a*0.85); }" });
  const o = new THREE.Mesh(g, m); o.renderOrder = 4; SC.add(o); return o; })();
// ---------- Straße entlang der Küste ----------
{ const t = ctex(256, 64, (c, w, h) => { c.fillStyle = "#4a4a50"; c.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { c.fillStyle = rnd(i, 1) < 0.5 ? "#55555c" : "#424248"; c.fillRect(rnd(i, 2) * w, rnd(i, 3) * h, 3, 2); } c.fillStyle = "#f2e6a0"; for (let x = 0; x < w; x += 64) c.fillRect(x, h / 2 - 2, 36, 4); });
  t.wrapS = THREE.RepeatWrapping; t.repeat.set(60, 1);
  const n = 160, pos = [], uv = [], idx = []; for (let i = 0; i <= n; i++) { const x = -60 + i * 260 / n, z = SHORE(x) - 36; for (const v of [0, 1]) { pos.push(x, HGT(x, z) + 0.06, z - 3.5 + v * 7); uv.push(i / n, v); } }
  for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 })); m.receiveShadow = true; CITY.add(m); }
const ROADZ = (x) => SHORE(x) - 36;
// ---------- Palmen ----------
const PALMS = [];
const FROND = (() => { const g = new THREE.PlaneGeometry(1.1, 4.2, 2, 8); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + 2.1, u = y / 4.2; p.setXYZ(i, x * (1 - u * 0.85) * (1 + 0.25 * Math.sin(u * 3)), y, -u * u * 1.8 + Math.abs(x) * 0.25); } g.computeVertexNormals(); return g; })();
const FRONDM = [MATS("#3f8a2e", { side: THREE.DoubleSide, roughness: 0.8 }), MATS("#5aa23a", { side: THREE.DoubleSide, roughness: 0.8 })];
const TRUNKM = MATS("#8a6a48", { roughness: 0.9 });
function palm(x, z, h = 8, lean = 0.2, ry = 0, coco = false) { const g = new THREE.Group(); g.position.set(x, HGT(x, z) - 0.1, z); g.rotation.y = ry; CITY.add(g);
  const sway = new THREE.Group(); g.add(sway); const n = 6; let px = 0, py = 0; for (let k = 0; k < n; k++) { const a = lean * (k / n) * 1.4, L = h / n, s = new THREE.Mesh(PG.cyl, TRUNKM); s.scale.set(0.24 - k * 0.02, L * 1.02, 0.24 - k * 0.02); s.position.set(px + Math.sin(a) * L / 2, py + Math.cos(a) * L / 2, 0); s.rotation.z = -a; s.castShadow = true; sway.add(s); px += Math.sin(a) * L; py += Math.cos(a) * L; }
  const top = new THREE.Group(); top.position.set(px, py, 0); sway.add(top);
  for (let k = 0; k < 9; k++) { const f = new THREE.Mesh(FROND, FRONDM[k % 2]); f.rotation.order = "YXZ"; f.rotation.set(1.0 + 0.25 * Math.sin(k * 2.3), k * 0.698 + 0.2 * Math.sin(k), 0); f.scale.setScalar(0.85 + 0.25 * rnd(k + x, 41)); f.castShadow = true; top.add(f); }
  const cocos = []; for (let k = 0; k < (coco ? 4 : 3); k++) { const c = PM(PG.sph, MATS("#6a4a26"), 0.17, 0.2, 0.17, Math.cos(k * 2.1) * 0.24, -0.25, Math.sin(k * 2.1) * 0.24, top); cocos.push(c); }
  const P = { g, sway, top, cocos, x, z, h, seed: PALMS.length }; PALMS.push(P); return P; }
// ---------- Häuser der Surferstadt ----------
const HOUSES = [];
const HOUSEC = ["#f6d6a8", "#9fd8d2", "#f4a6a0", "#fff2c8", "#b8d8f4", "#f8c478", "#c8e6b0", "#f2b8d8", "#ffffff", "#a8e0f0"], ROOFC = ["#c0392b", "#2a7a8a", "#f4f2ee", "#3a5a8a", "#d8783a", "#5a8a3a"];
const WINT = ctex(256, 128, (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); c.fillStyle = "#00000014"; for (let y = 0; y < h; y += 8) c.fillRect(0, y, w, 1);
  for (const x of [30, 150]) { c.fillStyle = "#f8f6f0"; c.fillRect(x - 6, 30, 76, 62); const g = c.createLinearGradient(0, 36, 0, 86); g.addColorStop(0, "#8ec8e8"); g.addColorStop(1, "#2a5a7a"); c.fillStyle = g; c.fillRect(x, 36, 64, 50); c.fillStyle = "#f8f6f0"; c.fillRect(x + 30, 36, 4, 50); c.fillStyle = "#3a6a8a"; c.fillRect(x - 14, 32, 8, 58); c.fillRect(x + 70, 32, 8, 58); }
  c.fillStyle = "#8a5a3a"; c.fillRect(108, 54, 34, 74); });
function sign(txt, bg, fg, w = 512, h = 128) { return ctex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = fg; c.font = `900 ${h * 0.5}px Nunito`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, w / 2, h / 2 + 4); }); }
function house(x, z, ry, k, shop) { const g = new THREE.Group(); const y0 = HGT(x, z); g.position.set(x, y0, z); g.rotation.y = ry; CITY.add(g);
  const w = 6.5 + rnd(k, 51) * 2.5, d = 6 + rnd(k, 52) * 2, hh = 3.2 + (rnd(k, 53) < 0.3 ? 2.8 : 0), col = HOUSEC[k % HOUSEC.length];
  const wt = WINT.clone(); wt.needsUpdate = true; wt.wrapS = THREE.RepeatWrapping; wt.repeat.set(Math.round(w / 4), hh > 4 ? 2 : 1); wt.wrapT = THREE.RepeatWrapping;
  const bm = new THREE.MeshStandardMaterial({ map: wt, color: col, roughness: 0.85 }), body = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), bm); body.position.y = hh / 2 + 0.6; body.castShadow = body.receiveShadow = true; g.add(body);
  BOX(w + 0.6, 0.6, d + 0.6, MAT("#d8d0c0"), 0, 0.3, 0, g);
  const sh = new THREE.Shape(); sh.moveTo(-d / 2 - 0.7, 0); sh.lineTo(d / 2 + 0.7, 0); sh.lineTo(0, 1.9); sh.closePath(); const rg = new THREE.ExtrudeGeometry(sh, { depth: w + 0.8, bevelEnabled: false }); rg.translate(0, 0, -(w + 0.8) / 2); rg.rotateY(Math.PI / 2);
  const roof = new THREE.Mesh(rg, MAT(ROOFC[k % ROOFC.length])); roof.position.y = hh + 0.6; roof.castShadow = true; g.add(roof);
  // Veranda
  BOX(w * 0.8, 0.15, 2.2, MAT("#b88a5a"), 0, 0.75, d / 2 + 1.1, g); for (const sx of [-1, 1]) BOX(0.14, 2.6, 0.14, MAT("#f4f2ee"), sx * w * 0.38, 2.0, d / 2 + 2.1, g); BOX(w * 0.8, 0.14, 2.3, MAT(ROOFC[(k + 2) % ROOFC.length]), 0, 3.3, d / 2 + 1.1, g);
  if (shop) { const st = sign(shop[0], shop[1], shop[2]); const s = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.9, w * 0.9 / 4), new THREE.MeshStandardMaterial({ map: st, emissiveMap: st, emissive: "#ffffff", emissiveIntensity: 0.25 })); s.position.set(0, 3.9 + (w * 0.9 / 8), d / 2 + 2.26); g.add(s); }
  const H_ = { g, x, z, y0, w, d, k, burn: 1e9 }; HOUSES.push(H_); return H_; }
const SHOPN = [["SURF SHOP", "#1aa0c8", "#ffffff"], ["SHAVE ICE", "#ff6a9a", "#ffffff"], ["ALOHA CAFÉ", "#ffd21a", "#1a3a5a"], ["POKE BAR", "#2a7a5a", "#fff4d0"], ["TIKI BAR", "#8a4a22", "#ffd27a"], ["BADEMODE", "#f08a3a", "#ffffff"], ["EIS", "#b8e4ff", "#c0392b"], ["SURFSCHULE", "#3a5a8a", "#ffffff"]];
{ let k = 0; for (const [row, zoff] of [[0, -45], [1, -64], [2, -83], [3, -102]]) for (let x = -12; x < 125; x += 11 + rnd(k + row * 7, 55) * 3) { k++; if (row === 1 && Math.abs(x - 50) < 8) continue; if (rnd(k, 56) < 0.12 && row) continue; const z = SHORE(x) + zoff + (rnd(k, 57) - 0.5) * 2; house(x, z, (row % 2 ? Math.PI : 0) + (rnd(k, 58) - 0.5) * 0.12, k, row === 0 ? SHOPN[k % SHOPN.length] : null); } }
// Palmen: Strand, Stadt, Landzunge
for (let k = 0; k < 34; k++) { const x = -70 + k * 6 + (rnd(k, 61) - 0.5) * 4; if (Math.abs(x + 29) < 16) continue; const z = SHORE(x) - 28 - rnd(k, 62) * 6; palm(x, z, 7 + rnd(k, 63) * 4, 0.25 + rnd(k, 64) * 0.35, 0.6 + rnd(k, 65) * 0.6 + (rnd(k, 66) < 0.5 ? 0 : Math.PI)); }
for (let k = 0; k < 26; k++) { const x = -5 + rnd(k, 71) * 130, z = SHORE(x) - 55 - rnd(k, 72) * 60; if (HOUSES.some((h) => Math.abs(h.x - x) < 5 && Math.abs(h.z - z) < 5)) continue; palm(x, z, 8 + rnd(k, 73) * 5, 0.15 + rnd(k, 74) * 0.2, rnd(k, 75) * 6); }
const KPALM = palm(-97.5, 20.5, 7.5, 0.45, 2.6, true);
for (const [x, z, h, l, r] of [[-108, 30, 8.5, 0.5, 0.6], [-92, 12, 9, 0.3, 4], [-114, 14, 7, 0.35, 1.8], [-86, 12, 6.5, 0.5, 5.3]]) palm(x, z, h, l, r);
// Strandkram
const BEACH = new THREE.Group(); CITY.add(BEACH);
function umbrella(x, z, col, k) { const g = new THREE.Group(); g.position.set(x, HGT(x, z), z); g.rotation.z = (rnd(k, 91) - 0.5) * 0.2; BEACH.add(g); PM(PG.cyl, MATS("#f4f2ee"), 0.04, 2.4, 0.04, 0, 1.2, 0, g); const c = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.6, 12, 1, true), MATS(col, { side: THREE.DoubleSide })); c.position.y = 2.35; c.castShadow = true; g.add(c); return g; }
function towel(x, z, col, ry) { const t = BOX(0.9, 0.03, 1.9, MATS(col), x, HGT(x, z) + 0.02, z, BEACH); t.rotation.y = ry; return t; }
function board(x, z, col, ry) { const b = new THREE.Mesh(PG.cap, MATS(col, { roughness: 0.4 })); b.scale.set(0.27, 0.9, 0.05); b.position.set(x, HGT(x, z) + 0.9, z); b.rotation.set(0.1, ry, 0.12); b.castShadow = true; BEACH.add(b); return b; }
const UMBC = ["#ff5a5a", "#ffd21a", "#3ab0ff", "#ff8ad8", "#5adf8a", "#ff9a3a"];
for (let k = 0; k < 16; k++) { const x = 0 + k * 8 + rnd(k, 92) * 4, z = SHORE(x) - 18 + rnd(k, 93) * 8; umbrella(x, z, UMBC[k % 6], k); towel(x + 1.2, z + 1.2, UMBC[(k + 2) % 6], rnd(k, 94)); }
for (let k = 0; k < 9; k++) { const x = 6 + k * 13 + rnd(k, 95) * 3, z = SHORE(x) - 24; board(x, z, ["#ff5a5a", "#ffd21a", "#3ab0ff", "#f4f2ee", "#5adf8a"][k % 5], rnd(k, 96) * 2); }
// Rettungsschwimmer-Turm
{ const x = 62, z = SHORE(62) - 14, g = new THREE.Group(); g.position.set(x, HGT(x, z), z); BEACH.add(g); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) PM(PG.cyl, MATS("#f4f2ee"), 0.08, 2.6, 0.08, a * 0.9, 1.3, b * 0.9, g); BOX(2.4, 1.6, 2.4, MAT("#e3262b"), 0, 3.4, 0, g); BOX(2.8, 0.15, 2.8, MAT("#ffd21a"), 0, 4.3, 0, g); }
// Dein Platz auf der Düne: Handtuch + Kühlbox
const ME_SPOT = [-100.5, 26.5], KU_SPOT = [-98.2, 25.4];
towel(ME_SPOT[0], ME_SPOT[1] - 0.3, "#2e7fc2", 0.35); towel(KU_SPOT[0], KU_SPOT[1] - 0.3, "#ff8a3a", 0.3);
{ const x = -101.8, z = 24.0; BOX(0.6, 0.4, 0.4, MAT("#e3262b"), x, HGT(x, z) + 0.2, z, BEACH); BOX(0.62, 0.08, 0.42, MAT("#f4f2ee"), x, HGT(x, z) + 0.43, z, BEACH); umbrella(-102.5, 27.8, "#ffd21a", 3).rotation.z = -0.25; }
// ---------- Lava (über dem Gelände) ----------
const LPATH = [[40, -702], [33, -620], [18, -520], [4, -420], [-10, -320], [-20, -220], [-27, -130], [-31, -60], [-31, -10], [-29, 20], [-28, 40], [-27, 52], [-26, 64]];
const LS = [0]; for (let i = 1; i < LPATH.length; i++) LS.push(LS[i - 1] + Math.hypot(LPATH[i][0] - LPATH[i - 1][0], LPATH[i][1] - LPATH[i - 1][1]));
const LTOT = LS[LS.length - 1];
function pathAt(s) { s = clamp(s, 0, LTOT); for (let i = 1; i < LS.length; i++) if (s <= LS[i]) { const u = (s - LS[i - 1]) / (LS[i] - LS[i - 1]); return [lerp(LPATH[i - 1][0], LPATH[i][0], u), lerp(LPATH[i - 1][1], LPATH[i][1], u)]; } return LPATH[LPATH.length - 1]; }
const sAtZ = (z) => { for (let i = 1; i < LPATH.length; i++) if (LPATH[i][1] >= z) { const u = (z - LPATH[i - 1][1]) / (LPATH[i][1] - LPATH[i - 1][1]); return lerp(LS[i - 1], LS[i], u); } return LTOT; };
const LWID = (s) => lerp(9, 15, clamp(s / 700));
const DCEN = [-27, SHORE(-27) - 1];
const LAVAT = ctex(512, 512, (c, w, h) => { const im = c.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let v = 0, a = 1, f = 1; for (let o = 0; o < 5; o++) { v += a * (Math.sin(i * 0.031 * f + Math.sin(j * 0.023 * f + o) * 2.2 + o * 1.3) * Math.sin(j * 0.027 * f + Math.sin(i * 0.019 * f) * 2 + o * 2.1)); a *= 0.55; f *= 2.03; } v = v * 0.5 + 0.5; const k = (j * w + i) * 4; im.data[k] = clamp(v) * 255; im.data[k + 1] = clamp(v * v) * 255; im.data[k + 2] = 0; im.data[k + 3] = 255; } c.putImageData(im, 0, 0); });
LAVAT.wrapS = LAVAT.wrapT = THREE.RepeatWrapping; LAVAT.colorSpace = THREE.NoColorSpace;
const LU = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uF1: { value: 0 }, uF2: { value: 0 }, uD: { value: 0 }, uCool: { value: 0 }, uGlow: { value: 1 }, uT: { value: 0 }, uSun: { value: V3(0, 1, 0) }, uSunC: { value: new THREE.Color("#ffffff") }, uAmb: { value: new THREE.Color("#666666") }, uP: { value: LPATH.map((p, i) => V3(p[0], p[1], LS[i])) }, uDC: { value: new THREE.Vector2(DCEN[0], DCEN[1]) } }]);
LU.uN = { value: LAVAT };
const LAVAM = new THREE.ShaderMaterial({ uniforms: LU, fog: true, transparent: false,
  vertexShader: "varying vec3 vW; varying vec3 vNn; varying float vSh;\n#include <fog_pars_vertex>\n attribute float sh; void main(){ vec4 wp = modelMatrix * vec4(position,1.); vW = wp.xyz; vSh = sh; vNn = normalize(mat3(modelMatrix)*normal); vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n }",
  fragmentShader: `uniform float uF1, uF2, uD, uCool, uGlow, uT; uniform vec3 uSun, uSunC, uAmb; uniform vec3 uP[${LPATH.length}]; uniform vec2 uDC; uniform sampler2D uN; varying vec3 vW; varying vec3 vNn; varying float vSh;
#include <fog_pars_fragment>
float nz(vec2 p){ return texture2D(uN, p).r; }
void main(){ vec2 p = vW.xz; float best = 1e9, bs = 0.;
  for (int i = 1; i < ${LPATH.length}; i++) { vec2 a = uP[i-1].xy, b = uP[i].xy; vec2 ab = b - a; float u = clamp(dot(p - a, ab) / dot(ab, ab), 0., 1.); float d = length(p - a - ab * u); if (d < best) { best = d; bs = mix(uP[i-1].z, uP[i].z, u); } }
  float n1 = nz(p * 0.013), n2 = nz(p * 0.05 + vec2(0.3, 0.7));
  float w = mix(9., 15., clamp(bs / 700., 0., 1.)) * (0.8 + 0.45 * n1);
  float age = -1.; float chan = 1.; float m1 = step(best, w) * step(bs, uF1 - 6. * n2); if (m1 > 0.) { age = uF1 - bs; chan = smoothstep(0.2, 0.9, best / w); }
  // ganze Stadt (Wochen später)
  float fz = mix(-130., vSh + 10., uF2) - 14. * n1; float m2 = step(-50., p.x) * step(p.x, 130. + 20. * n1) * step(p.y, fz) * step(-150., p.y) * step(0.001, uF2);
  if (m2 > 0. && age < 0.) age = (fz - p.y) * 3.;
  // Delta im Meer
  float dd = length((p - uDC) * vec2(0.8, 1.0)); float m3 = step(dd, uD * (0.85 + 0.3 * n1)) * step(vSh - 3., p.y); if (m3 > 0. && age < 0.) age = (uD - dd) * 4.;
  if (age < 0.) discard;
  float crust = clamp(mix(0.12, 1.0, chan) * smoothstep(5., 70., age) + uCool, 0., 1.);
  vec2 fl = p * 0.02 + vec2(0., -uT * 0.02);
  float hot = nz(fl) * 0.4 + nz(fl * 2.7 + 0.4) * 0.3 + nz(p * 0.13 + vec2(uT * 0.01, 0.)) * 0.3;
  float plates = smoothstep(0.46, 0.64, nz(fl * 1.7 + vec2(0.17, 0.53))) * mix(0.55, 1., smoothstep(2., 14., age));
  vec3 lava = mix(vec3(0.55, 0.035, 0.0), vec3(1.0, 0.33, 0.03), smoothstep(0.3, 0.85, hot)) * 1.8 + vec3(1.0, 0.75, 0.3) * pow(hot, 7.) * 1.4;
  float crack = smoothstep(0.42, 0.5, nz(p * 0.09)) * smoothstep(0.58, 0.5, nz(p * 0.09));
  vec3 rockC = mix(vec3(0.085, 0.08, 0.078), vec3(0.17, 0.15, 0.14), n2);
  float dif = max(dot(normalize(vNn + vec3((n2 - 0.5) * 0.6, 0., (n1 - 0.5) * 0.6)), uSun), 0.);
  vec3 rock = rockC * (uAmb + uSunC * dif * 1.2) + vec3(0.6, 0.5, 0.45) * uSunC * pow(max(dot(reflect(-uSun, vNn), normalize(cameraPosition - vW)), 0.), 24.) * 0.12;
  float sand = uCool * smoothstep(vSh - 2., vSh + 3., p.y);
  rock = mix(rock, vec3(0.05, 0.05, 0.055) * (uAmb * 1.2 + uSunC * dif * 1.4) + vec3(0.5) * step(0.985, nz(p * 1.7)) * uSunC * dif, sand);
  float c2 = max(crust, plates * 0.8);
  float glowCrack = crack * (1. - uCool * 0.85) * uGlow * (1. - sand);
  vec3 col = mix(lava, rock, c2) + vec3(1.0, 0.3, 0.04) * glowCrack * 1.5 * c2 + vec3(0.9, 0.2, 0.02) * (1. - smoothstep(0., 0.12, abs(plates - 0.5))) * (1. - crust) * 0.8;
  float edge = smoothstep(4., 0., age); col = mix(col, vec3(1.0, 0.5, 0.1) * 2.0, edge * 0.3 * (1. - uCool));
  gl_FragColor = vec4(col, 1.);
  #include <fog_fragment>
}` });
const LAVA = (() => { const x0 = -150, x1 = 170, z0 = -790, z1 = 120, st = 2.2, nx = Math.round((x1 - x0) / st) + 1, nz2 = Math.round((z1 - z0) / st) + 1, pos = new Float32Array(nx * nz2 * 3), shv = new Float32Array(nx * nz2);
  for (let j = 0; j < nz2; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * st, z = z0 + j * st, k = j * nx + i, h = HGT(x, z); pos[k * 3] = x; pos[k * 3 + 1] = Math.max(h, 0) + 0.55 + 0.35 * clamp(1 - Math.abs(h) / 4); pos[k * 3 + 2] = z; shv[k] = SHORE(x); }
  const idx = []; for (let j = 0; j < nz2 - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("sh", new THREE.BufferAttribute(shv, 1)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, LAVAM); m.renderOrder = 3; m.frustumCulled = false; SC.add(m); return m; })();
const LAVAL = new THREE.PointLight("#ff6a1a", 0, 120, 1.3); SC.add(LAVAL);
const CRATL = new THREE.PointLight("#ff5a10", 0, 900, 1.2); CRATL.position.set(VX, VTOP + 40, VZ); SC.add(CRATL);
const FIREL = new THREE.PointLight("#ffa040", 0, 12, 1.6); SC.add(FIREL);
// ---------- Glut-Partikel (Lava-Fontäne, Feuer) ----------
const GLOWT = ctex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,250,210,1)"); g.addColorStop(0.25, "rgba(255,200,90,0.95)"); g.addColorStop(0.6, "rgba(255,90,20,0.45)"); g.addColorStop(1, "rgba(255,40,0,0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
const EMB = []; for (let k = 0; k < 420; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); s.visible = false; s.renderOrder = 6; SC.add(s); EMB.push(s); }
// Rauch / Dampf
const PUFFT = ctex(128, 128, (c, w, h) => { for (let i = 0; i < 9; i++) { const x = 64 + (rnd(i, 1) - 0.5) * 46, y = 64 + (rnd(i, 2) - 0.5) * 46, r = 26 + rnd(i, 3) * 26; const g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, "rgba(255,255,255,0.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); } });
const PUFFS = []; for (let k = 0; k < 260; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFFT, transparent: true, depthWrite: false, color: "#d8d0c4", fog: true })); s.visible = false; s.renderOrder = 5; SC.add(s); PUFFS.push(s); }
// ---------- Fahrzeuge ----------
const CARC = ["#d94a3a", "#2e7fc2", "#f4f2ee", "#1d1d24", "#e6b23a", "#2aa36b", "#8a8a92", "#e86a9a", "#f08a3a"];
function carR(col) { const g = new THREE.Group(); CITY.add(g); const body = MATS(col, { roughness: 0.35, metalness: 0.3 }), gl = MATS("#1e2a3a", { roughness: 0.08, metalness: 0.6 });
  PM(PG.cap, body, 0.95, 0.75, 0.55, 0, 0.62, 0, g, Math.PI / 2); PM(PG.sph, gl, 0.78, 0.5, 1.15, 0, 1.08, -0.15, g); PM(PG.sph, body, 0.8, 0.38, 1.2, 0, 1.12, -0.15, g).scale.set(0.82, 0.42, 1.05);
  for (const [wx, wz] of [[-0.86, 1.35], [0.86, 1.35], [-0.86, -1.35], [0.86, -1.35]]) PM(PG.cyl, MATS("#141418"), 0.36, 0.26, 0.36, wx, 0.36, wz, g, 0, Math.PI / 2);
  for (const sx of [-0.55, 0.55]) { PM(PG.sph, MATS("#fff6d8", { emissive: "#fff6d8", emissiveIntensity: 0.6 }), 0.16, 0.1, 0.05, sx, 0.72, -2.18, g); PM(PG.sph, MATS("#ff3a2a", { emissive: "#ff2a1a", emissiveIntensity: 0.5 }), 0.15, 0.09, 0.05, sx, 0.78, 2.18, g); } return g; }
const CARS = []; for (let k = 0; k < 12; k++) { const g = carR(CARC[k % 9]); CARS.push({ g, x0: -40 + k * 17 + rnd(k, 141) * 6, lane: k % 2 }); }
// ---------- Menschen ----------
const ALL = [];
const mk = (i, o = {}, sc = 1) => { const p = person2(i, { boots: ["#2a2a30", "#f4f2ee", "#8a3a2a"][i % 3], ...o }); p.g.rotation.order = "YXZ"; p.g.scale.setScalar(sc); CITY.add(p.g); ALL.push(p); p.sc = sc; return p; };
const KUMPEL = mk(77, { top: "#e6b23a", hat: "#2e7fc2", hat2: "#f4f2ee", boots: "#3ab0ff" }); KUMPEL.seed = 77;
const THIEF = mk(92, { ...GUENTHER_OPT, boots: "#ff4fa0" }, 1.05); THIEF.seed = 92;
// Blumenkette (Lei) für Günther
{ const L = new THREE.Group(); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; PM(PG.sph, MATS(["#ff4fa0", "#ffd21a", "#ffffff", "#ff7a3a"][k % 4], { roughness: 0.6 }), 0.045, 0.045, 0.045, Math.sin(a) * 0.2, 1.5 - 0.1 * Math.max(0, Math.cos(a)) - 0.02, Math.cos(a) * 0.15, L); } THIEF.g.add(L); }
// Grillgabel + Wurst (rechte Hand), Kugelgrill
const FORK = new THREE.Group(); { PM(PG.cyl, MATS("#9a9aa2", { metalness: 0.6, roughness: 0.3 }), 0.015, 1.5, 0.015, 0, -0.75, 0, FORK); PM(PG.cyl, MATS("#5a3a22"), 0.03, 0.35, 0.03, 0, -0.1, 0, FORK); }
const WURST = PM(PG.cap, MATS("#c86a4a", { roughness: 0.5 }), 0.06, 0.14, 0.06, 0, -1.55, 0, FORK); THIEF.arms[1].add(FORK); FORK.position.set(0, -0.55, 0.05); FORK.rotation.x = -1.2;
const GRILL = new THREE.Group(); CITY.add(GRILL); { const m = MATS("#1a1a1e", { roughness: 0.4, metalness: 0.4 }); const b = new THREE.Mesh(PG.hemi, m); b.scale.set(0.45, -0.4, 0.45); b.position.y = 0.95; GRILL.add(b); for (let k = 0; k < 3; k++) { const a = k * 2.094; PM(PG.cyl, m, 0.02, 0.95, 0.02, Math.sin(a) * 0.3, 0.47, Math.cos(a) * 0.3, GRILL, 0, 0).rotation.set(Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25); } PM(PG.cyl, MATS("#b8b8c0", { metalness: 0.6 }), 0.43, 0.01, 0.43, 0, 0.97, 0, GRILL); for (let k = 0; k < 3; k++) PM(PG.cap, MATS("#b84a32"), 0.045, 0.12, 0.045, -0.15 + k * 0.15, 1.0, 0, GRILL, Math.PI / 2); }
// Sonnenbrille Kumpel + Kokosnuss
const COCO = PM(PG.sph, MATS("#6a4a26"), 0.17, 0.2, 0.17, 0, 0, 0, SC); COCO.visible = false;
// Menschen am Strand
const CROWD = []; for (let k = 0; k < 22; k++) { const p = mk(1000 + k, { top: CLO[(k * 3 + 1) % 10], hat: rnd(k, 471) < 0.35 ? CLO[(k + 6) % 10] : undefined, boots: SKINS[k % 6] }, 0.93 + rnd(k, 473) * 0.12); p.seed = 1000 + k; p.k = k; CROWD.push(p); }
const HIKER = mk(1300, { top: "#e3262b", pants: "#3a3a40", hat: "#f4f2ee", hat2: "#e3262b" }); HIKER.seed = 1300;
// ---------- Nachrichtenstudio (unter der Erde, y = -200) ----------
const STU = new THREE.Group(); STU.position.set(0, -200, 0); SC.add(STU);
BOX(40, 0.2, 40, MAT("#1a2440", { roughness: 0.35 }), 0, -0.1, 0, STU);
{ const tex = ctex(1024, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#0b3a8a"); g.addColorStop(1, "#06183f"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(140,200,255,0.25)"; c.lineWidth = 3; for (let k = 0; k < 7; k++) { c.beginPath(); c.ellipse(w * 0.22, h * 0.5, 190, 190 * (1 - k / 7), 0, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.ellipse(w * 0.22, h * 0.5, 190 * (1 - k / 7), 190, 0, 0, Math.PI * 2); c.stroke(); }
    for (let k = 0; k < 14; k++) { c.fillStyle = `rgba(120,190,255,${0.05 + 0.05 * (k % 3)})`; c.fillRect(w * 0.55 + k * 30, 0, 12, h); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 13), new THREE.MeshBasicMaterial({ map: tex })); m.position.set(0, 6, -7); STU.add(m); }
const NRT = new THREE.WebGLRenderTarget(640, 360); NRT.texture.colorSpace = THREE.SRGBColorSpace;
const NCAM = new THREE.PerspectiveCamera(50, 16 / 9, 0.5, 6000);
BOX(6.4, 3.8, 0.2, MAT("#0c0c12"), 0, 2.75, -5.9, STU);
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 3.375), new THREE.MeshBasicMaterial({ map: NRT.texture, toneMapped: false })); m.position.set(0, 2.75, -5.78); STU.add(m); }
BOX(3.4, 0.08, 1.2, MAT("#f4f6fa", { roughness: 0.3 }), 0, 0.82, 0.15, STU); BOX(3.2, 0.78, 0.12, MAT("#0b3a8a"), 0, 0.4, 0.7, STU); BOX(3.2, 0.07, 0.13, MAT("#6ab8ff", { emissive: "#6ab8ff", emissiveIntensity: 1.2 }), 0, 0.62, 0.71, STU);
{ const L = new THREE.PointLight("#fff4e8", 40, 30, 1.6); L.position.set(0.5, 4.5, 5); STU.add(L); const L2 = new THREE.PointLight("#9fc8ff", 18, 20, 1.6); L2.position.set(-3, 3, -2); STU.add(L2); }
const ANCHOR = person2(305, { top: "#2c3e66", pants: "#2a2a30", hair: "#7a4228", skin: "#f2c9a8", long: true, boots: "#1a1a1a" }); ANCHOR.g.position.set(0, -0.3, -0.8); ANCHOR.legs.forEach((l) => (l.visible = false)); STU.add(ANCHOR.g);
PM(PG.sph, MATS("#f4f2ee"), 0.09, 0.12, 0.05, 0, 1.4, 0.13, ANCHOR.g);
const MEFULL = person2(1, { ...ME_OPT, top: "#2e7fc2", pants: "#ff8a3a", boots: ME_OPT.skin }); MEFULL.g.rotation.order = "YXZ"; SC.add(MEFULL.g); MEFULL.g.visible = false;
function render3D() { R3.render(SC, CAM); return glc; }
