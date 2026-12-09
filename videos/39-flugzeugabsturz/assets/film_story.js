
// ==================== VIDEO 39: Absturz-Geschichte ====================
const TAILS = ["#1d3f8f", "#c8102e", "#0a7c66", "#f2a900", "#5b2a86", "#0a6fb8", "#e05a1e"];
// ---------- Flughafen im Osten ----------
plane(900, 500, "#97a184", 1350, 0.02, -80, { m: { roughness: 1 } });
plane(520, 22, "#4a4d52", 1330, 0.05, -80);
for (let x = 1090; x < 1580; x += 22) plane(10, 0.8, "#f2f2f2", x, 0.07, -80);
plane(520, 0.5, "#f2f2f2", 1330, 0.07, -90); plane(520, 0.5, "#f2f2f2", 1330, 0.07, -70);
box(180, 14, 36, "#dcd8d0", 1330, 0, -160); box(180, 2, 38, "#8fa9c2", 1330, 14, -160);
box(6, 30, 6, "#e6e2da", 1450, 0, -140); box(11, 5, 11, "#3a4a5c", 1450, 30, -140); box(12, 1, 12, "#e6e2da", 1450, 35, -140);
for (let i = 0; i < 4; i++) { const p = makePlane(TAILS[i]); p.position.set(1270 + i * 45, 0, -128); p.rotation.y = Math.PI; scene.add(p); }

for (let x = 330; x <= 1000; x += 30) for (let z = -30; z <= 300; z += 30) { if (R() < 0.15) continue; addB(x + rnd(-4, 4), z + rnd(-4, 4), rnd(13, 21), rnd(13, 21), rnd(7, 22) * (1 - (x - 330) / 1400)); }
for (let x = 430; x <= 1000; x += 32) for (let z = -125; z >= -330; z -= 32) { if (R() < 0.2) continue; addB(x + rnd(-4, 4), z + rnd(-4, 4), rnd(14, 22), rnd(14, 22), rnd(10, 40) * (1 - (x - 430) / 1500)); }
// ---------- Held: Flug 3801 ----------
const HERO = new THREE.Group(); scene.add(HERO);
const heroBody = makePlane("#0a6fb8"); HERO.add(heroBody);
box(3.86, 0.42, 26, "#26303c", 0, 3.45, 0.5, { parent: heroBody, cast: false });                       // Fensterband
box(3.0, 0.55, 1.0, "#1b2530", 0, 3.75, 16.1, { parent: heroBody, cast: false });                       // Cockpitfenster
for (const sx of [-7, 7]) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.95, 12), mat("#2a2d33")); f.position.set(sx, 1.4, 5.27); heroBody.add(f); }
const HS = 0.8; HERO.scale.setScalar(HS);
// Notrutschen (gelb), aufblasbar
const SLIDES = [];
for (const [sx, sz] of [[-1, 11], [1, 11], [-1, -11], [1, -11]]) { const g = new THREE.Group(); g.position.set(sx * 1.9, 2.2, sz); g.rotation.z = -sx * 0.55; heroBody.add(g); const m = box(7, 0.6, 2.2, "#f2c230", sx * 3.5, -0.3, 0, { parent: g }); g.scale.set(0.001, 1, 1); SLIDES.push(g); }
// Feuer + Rauch der Triebwerke
const FIRE = []; for (const sx of [-7, 7]) { const f = new THREE.Mesh(new THREE.SphereGeometry(1.3, 10, 8), new THREE.MeshBasicMaterial({ color: "#ff7a1a", toneMapped: false, transparent: true, opacity: 0.9 })); f.position.set(sx, 1.4, -0.5); heroBody.add(f); FIRE.push(f); }

// Flugbahn: kubische Hermite-Interpolation durch PK
function hermite(t, idx) {
  if (t <= PK[0][0]) return PK[0][idx];
  let i = 0; while (i < PK.length - 2 && t > PK[i + 1][0]) i++;
  const [t0, t1] = [PK[i][0], PK[i + 1][0]], p0 = PK[i][idx], p1 = PK[i + 1][idx];
  if (t >= PK[PK.length - 1][0]) return PK[PK.length - 1][idx];
  const sl = (j) => { const a = PK[Math.max(0, j - 1)], b = PK[Math.min(PK.length - 1, j + 1)]; return (b[idx] - a[idx]) / (b[0] - a[0]); };
  const h = t1 - t0, u = (t - t0) / h, m0 = sl(i) * h, m1 = sl(i + 1) * h;
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * p1 + (u3 - u2) * m1;
}
function heroState(t) {
  const x = hermite(t, 1); let y = Math.max(0, hermite(t, 2));
  let pitch = 0; if (t < 7.4) pitch = 0.14 * sm(ramp(t, 5.6, 6.6)); else if (t < 13.6) pitch = lerp(0.14, 0.03, ramp(t, 12.8, 13.6)); else if (t < T.touch) pitch = lerp(0.03, 0.13, sm(ramp(t, 35.0, 35.9))); else pitch = lerp(0.13, -0.02, sm(ramp(t, T.touch, T.touch + 1.2)));
  if (t < 13.6) pitch = Math.min(pitch, 0.14);
  let roll = t > T.hit && t < T.touch ? Math.sin(t * 1.3) * 0.05 + Math.sin(t * 3.1) * 0.02 : 0;
  if (t >= T.touch) { roll = Math.sin(t * 0.8) * 0.015 * (1 + 3 * Math.exp(-(t - T.touch) * 1.5)); }
  if (t >= T.touch) y = -1.15 - 0.05 * ramp(t, T.touch + 3, 66) + Math.sin(t * 1.1) * 0.06 + 1.0 * Math.exp(-(t - T.touch) * 3) * Math.abs(Math.sin((t - T.touch) * 9));
  return { x, y, z: -80, pitch, roll };
}
const _hm = new THREE.Matrix4(), _hq = new THREE.Quaternion(), _he = new THREE.Euler(0, 0, 0, "YXZ");
function heroMatrix(t, out = _hm) { const s = heroState(t); _he.set(-s.pitch, -Math.PI / 2, s.roll); _hq.setFromEuler(_he); return out.compose(V(s.x, s.y, s.z), _hq, V(HS, HS, HS)); }
const heroLocal = (t, lx, ly, lz) => V(lx, ly, lz).applyMatrix4(heroMatrix(t, new THREE.Matrix4()));

// Rauch (ab Vogelschlag bis Aufsetzen)
const SMOKE = []; for (let te = T.hit + 0.12; te < T.hit + 7.5; te += 0.04) SMOKE.push({ te, side: SMOKE.length % 2 ? 7 : -7, r: R() });
const smokeM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: "#fff", roughness: 1, flatShading: true }), SMOKE.length); smokeM.frustumCulled = false; scene.add(smokeM);
SMOKE.forEach((s) => (s.pos = heroLocal(s.te, s.side, 1.4, -3)));
// Vögel (Vogelschlag)
const NBIRD = 46, BIRD = []; for (let i = 0; i < NBIRD; i++) BIRD.push({ side: i % 2 ? 7 : -7, hitme: i < 6, oy: rnd(-6, 12), oz: rnd(-14, 14), d: rnd(0, 30), fl: R() * 6 });
const bwG = new THREE.BoxGeometry(0.9, 0.08, 0.35); bwG.translate(0.45, 0, 0);
const bwL = new THREE.InstancedMesh(bwG, mat("#2a2a30"), NBIRD), bwR = new THREE.InstancedMesh(bwG, mat("#2a2a30"), NBIRD); bwL.frustumCulled = bwR.frustumCulled = false; scene.add(bwL, bwR);
const FEATH = []; for (let i = 0; i < 80; i++) FEATH.push({ side: i % 2 ? 7 : -7, v: V(rnd(-6, 6), rnd(2, 10), rnd(-6, 6)), r: R() });
const feathM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.05, 0.25), mat("#e8e4dc"), FEATH.length); feathM.frustumCulled = false; scene.add(feathM);
// Gischt beim Aufprall
const SPRAY = []; for (let i = 0; i < 900; i++) { const te = T.touch + Math.pow(R(), 1.6) * 3.0; SPRAY.push({ te, dz: (R() < 0.5 ? -1 : 1) * rnd(1, 11), dx: rnd(-8, 8), vy: rnd(6, 22) * Math.exp(-(te - T.touch) * 0.5), vz: rnd(-1, 1) * 8, s: rnd(0.3, 0.95) }); }
SPRAY.forEach((p) => (p.x0 = heroState(p.te).x + p.dx));
const sprayM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: "#f4f8fb", roughness: 0.6, flatShading: true }), SPRAY.length); sprayM.frustumCulled = false; scene.add(sprayM);
const wake = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#eaf3f8", transparent: true, opacity: 0.6, depthWrite: false })); wake.rotation.x = -Math.PI / 2; scene.add(wake);
// Rettungsboote + Einsatzwagen
const BOATS = [];
for (const [x0, z0, x1, z1, c] of [[-420, -66, -175, -70, "#d8483a"], [120, -94, -140, -92, "#f2efe9"], [-60, -66, -150, -68, "#f2c230"], [-380, -94, -190, -91, "#f2efe9"]]) {
  const g = new THREE.Group(); scene.add(g); box(14, 2.6, 5.5, c, 0, -1, 0, { parent: g }); box(14.1, 0.5, 5.6, "#2f4a7a", 0, 0.4, 0, { parent: g }); box(6, 2.6, 4.2, "#f2f2f2", -1, 1.6, 0, { parent: g }); box(2.6, 1.4, 3.4, "#2c3440", -1, 4.2, 0, { parent: g });
  const lt = new THREE.Mesh(new THREE.SphereGeometry(0.4, 6, 4), new THREE.MeshBasicMaterial({ color: "#3aa0ff", toneMapped: false })); lt.position.set(-1, 5.4, 0); g.add(lt);
  BOATS.push({ g, x0, z0, x1, z1, lt, k: BOATS.length });
}
const TRUCKS = [];
for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.position.set(-215 + i * 16, 0, -52); g.rotation.y = 0.2 * (i % 2 ? 1 : -1); scene.add(g); box(3, 3, 8, i % 2 ? "#f2f2f2" : "#d8302a", 0, 0.4, 0, { parent: g }); box(3.02, 0.4, 8.02, i % 2 ? "#d8302a" : "#f2f2f2", 0, 1.5, 0, { parent: g, cast: false });
  const a = new THREE.Mesh(new THREE.SphereGeometry(0.35, 6, 4), new THREE.MeshBasicMaterial({ color: "#3a7bff", toneMapped: false })); a.position.set(-0.8, 3.6, 2.5); g.add(a); const b = a.clone(); b.position.x = 0.8; g.add(b); TRUCKS.push({ g, a, b, i }); }

// ---------- KABINE (Schnitt, x = 5000) ----------
const CX = 5000, ROWS = 30;
plane(8, ROWS * 1.9 + 10, "#4a5568", CX, 0.02, ROWS * 0.95);
plane(1.2, ROWS * 1.9 + 8, "#7b2d3a", CX, 0.04, ROWS * 0.95);
for (const sx of [-1, 1]) { box(0.4, 3.2, ROWS * 1.9 + 10, "#e9e6e0", CX + sx * 3.9, 0, ROWS * 0.95); box(1.4, 0.9, ROWS * 1.9 + 8, "#f2f0ec", CX + sx * 3.1, 2.4, ROWS * 0.95);
  for (let r = 0; r < ROWS; r++) box(0.1, 0.7, 0.9, "#7ea6cf", CX + sx * 3.68, 1.5, r * 1.9 + 0.4, { cast: false });
  const strip = new THREE.Mesh(BOXG, new THREE.MeshBasicMaterial({ color: "#ff5040", toneMapped: false })); strip.scale.set(0.08, 0.05, ROWS * 1.9); strip.position.set(CX + sx * 0.66, 0.06, ROWS * 0.95); scene.add(strip); }
const SEATX = [-2.75, -2.05, -1.35, 1.35, 2.05, 2.75];
for (let r = 0; r < ROWS; r++) for (const sx of SEATX) { box(0.62, 0.45, 0.6, "#2f4a7a", CX + sx, 0.25, r * 1.9, { cast: false }); box(0.62, 1.15, 0.16, "#27406b", CX + sx, 0.45, r * 1.9 + 0.36); }
const cabLight = new THREE.PointLight("#fff2dd", 500, 90, 1.5); cabLight.position.set(CX, 14, 30); scene.add(cabLight);

// ---------- MENSCHEN ----------
const bodyG = new THREE.CylinderGeometry(0.27, 0.32, 1.15, 6); bodyG.translate(0, 0.6, 0);
const headG = new THREE.SphereGeometry(0.22, 7, 5); headG.translate(0, 1.45, 0);
const PPL = [];
const SHIRTS = ["#e63946", "#f4a261", "#2a9d8f", "#264653", "#e9c46a", "#457b9d", "#ffffff", "#8d5fd3", "#ff70a6", "#3a86ff", "#fb5607", "#222222", "#90be6d", "#ffbe0b", "#06d6a0"];
const SKIN = ["#f1c8a5", "#d9a37c", "#a8714d", "#7a4b32", "#f5d6bd", "#c68a5e"];
function addP(zone, n, gen) { for (let i = 0; i < n; i++) PPL.push({ zone, k: R(), col: pick(SHIRTS), skin: pick(SKIN), ph: R() * 6.28, spd: rnd(0.9, 1.6), i, ...gen(i) }); }
addP("platz", 1500, () => { let x, z; do { x = rnd(-41, 41); z = rnd(-31, 32); } while (Math.hypot(x, z) < 6.3 || (Math.abs(x - TOWER.x) < 6 && Math.abs(z - TOWER.z) < 6)); return { x, z, walk: R() < 0.3, dir: R() * 6.28, rect: [-41, 41, -31, 32] }; });
addP("ufer", 500, () => ({ x: rnd(-320, 40), z: rnd(-61, -57.5), walk: false, dir: 0 }));
addP("ufer2", 300, () => ({ x: rnd(-320, 40), z: rnd(-104, -100.5), walk: false, dir: 0 }));
addP("kabine", ROWS * 6, (i) => ({ x: CX + SEATX[i % 6], z: Math.floor(i / 6) * 1.9 - 0.05, row: Math.floor(i / 6), walk: false }));
// Evakuierung: Ziele in Flugzeug-Koordinaten (Tragflächen + Rutschen)
addP("evak", 150, (i) => { const side = i % 2 ? 1 : -1, onWing = i < 110; const k = Math.floor(i / 2);
  if (onWing) { const row = k % 11, col = Math.floor(k / 11); return { side, lx: side * (3 + row * 1.35), lz: 2.4 - col * 1.2 + (row * 0.1), ly: 2.75, te: T.s12 + 0.7 + i * 0.045, door: [side * 1.9, 2.8, 0.5] }; }
  const sl = (k - 55) % 2, j = Math.floor((k - 55) / 2); return { side, lx: side * (4 + j * 1.0), lz: sl ? 11 : -11, ly: 0.4 - j * 0.25, te: T.s12 + 1.4 + (i - 110) * 0.09, door: [side * 1.9, 2.8, sl ? 11 : -11] }; });
const NP = PPL.length;
const bodyM = new THREE.InstancedMesh(bodyG, new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.8, flatShading: true }), NP);
const headM = new THREE.InstancedMesh(headG, new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.7, flatShading: true }), NP);
bodyM.castShadow = headM.castShadow = true; bodyM.frustumCulled = headM.frustumCulled = false; scene.add(bodyM, headM);
PPL.forEach((p, i) => { bodyM.setColorAt(i, C(p.col)); headM.setColorAt(i, C(p.skin)); });
const wrap = (v, a, b) => a + ((((v - a) % (b - a)) + (b - a)) % (b - a));
const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), Y = V(0, 1, 0), sc1 = V(1.25, 1.25, 1.25), _e = new THREE.Euler(), _v = V(0, 0, 0);
function updatePeople(t) {
  const hm = heroMatrix(t, new THREE.Matrix4());
  for (let i = 0; i < NP; i++) {
    const p = PPL[i]; let x = p.x, z = p.z, y = 0, ry = p.ph, sc = sc1, hide = false;
    if (p.zone === "platz") { if (p.walk) { x = wrap(x + Math.cos(p.dir) * p.spd * t, -41, 41); z = wrap(z + Math.sin(p.dir) * p.spd * t, -31, 32); ry = -p.dir + Math.PI / 2; y = Math.abs(Math.sin(t * 7 + p.ph)) * 0.12; } }
    else if (p.zone === "ufer" || p.zone === "ufer2") { hide = p.k > ramp(t, T.s11 - 1, T.s14); ry = Math.sin(t * 0.5 + p.ph) * 0.4; y = Math.abs(Math.sin(t * 5 + p.ph)) * 0.08 * (p.k < 0.3 ? 1 : 0); }
    else if (p.zone === "kabine") {
      const b = sm(ramp(t, T.s8 + 0.5 + (ROWS - p.row) * 0.03, T.s8 + 1.3 + (ROWS - p.row) * 0.03)); const sh = t > T.s8 ? (Math.sin(t * 23 + p.ph) * 0.03) : 0;
      _e.set(-1.05 * b + sh, 0, Math.sin(t * 17 + p.ph) * 0.02, "YXZ"); qq.setFromEuler(_e); m4.compose(V(x, 0.62, z), qq, V(1.15, 0.85, 1.15)); bodyM.setMatrixAt(i, m4); headM.setMatrixAt(i, m4); continue;
    }
    else if (p.zone === "evak") {
      const u = (t - p.te) / 1.3; if (u < 0) hide = true; else {
        const w = sm(clamp(u)); _v.set(lerp(p.door[0], p.lx, w), lerp(p.door[1], p.ly, w), lerp(p.door[2], p.lz, w)).applyMatrix4(hm); x = _v.x; y = _v.y; z = _v.z; ry = p.side > 0 ? 0 : Math.PI;
        if (u < 1) y += Math.abs(Math.sin(t * 9 + p.ph)) * 0.15; }
    }
    if (hide) { m4.makeScale(0, 0, 0); bodyM.setMatrixAt(i, m4); headM.setMatrixAt(i, m4); continue; }
    qq.setFromAxisAngle(Y, ry); m4.compose(V(x, y, z), qq, sc); bodyM.setMatrixAt(i, m4); headM.setMatrixAt(i, m4);
  }
  bodyM.instanceMatrix.needsUpdate = headM.instanceMatrix.needsUpdate = true;
}

// ---------- Welt pro Zeit ----------
const LITS = buildCity();
const BIRDS = [], NB = 22;
const wingL = new THREE.InstancedMesh(bwG, mat("#2a2a30"), NB), wingR = new THREE.InstancedMesh(bwG, mat("#2a2a30"), NB); wingL.frustumCulled = wingR.frustumCulled = false; scene.add(wingL, wingR);
for (let i = 0; i < NB; i++) BIRDS.push({ r: 26 + R() * 22, y: 32 + R() * 16, ph: R() * 6.28, sp: 0.35 + R() * 0.15, fl: R() * 6 });
let BS = 1.3;
function setBird(mL, mR, i, pos, yaw, t, fl, vis) {
  for (const [m, sg] of [[mL, -1], [mR, 1]]) { if (!vis) { m4.makeScale(0, 0, 0); m.setMatrixAt(i, m4); continue; } const f = Math.sin(t * 10 + fl) * 0.7; _e.set(0, yaw + (sg < 0 ? Math.PI : 0), -f, "XYZ"); qq.setFromEuler(_e); m4.compose(pos, qq, V(BS, BS, BS)); m.setMatrixAt(i, m4); }
}
function updateWorld(t) {
  const hrs = (15.6 + t * 0.012) % 12, mins = ((15.6 + t * 0.012) * 60) % 60;
  for (const [hh, mh] of HANDS) { hh.rotation.z = -(hrs / 12) * Math.PI * 2; mh.rotation.z = -(mins / 60) * Math.PI * 2; }
  // Held
  const st = heroState(t); heroMatrix(t); HERO.position.set(st.x, st.y, st.z); HERO.quaternion.copy(_hq);
  FIRE.forEach((f, i) => { const a = t > T.hit && t < T.hit + 2.6 ? (1 - ramp(t, T.hit, T.hit + 2.6)) * (0.7 + 0.5 * Math.sin(t * 40 + i * 2)) : 0; f.visible = a > 0.02; f.scale.setScalar(0.5 + a * 1.6); });
  SLIDES.forEach((g, i) => { const u = eout(ramp(t, T.s12 + 0.25 + i * 0.35, T.s12 + 0.85 + i * 0.35)); g.scale.set(Math.max(0.001, u), 1, 1); g.visible = u > 0.002; });
  // Rauch
  SMOKE.forEach((s, i) => { const age = t - s.te; if (age < 0 || age > 7 || t > T.touch + 2) { m4.makeScale(0, 0, 0); smokeM.setMatrixAt(i, m4); return; }
    const sc = (1.0 + age * 2.6) * (1 - ramp(age, 5, 7)); m4.compose(V(s.pos.x + age * 2.5 + (s.r - 0.5) * 2, s.pos.y + age * 1.1 + (s.r - 0.5) * 2, s.pos.z + (s.r - 0.5) * (2 + age * 3)), qq.identity(), V(sc, sc * 0.85, sc)); smokeM.setMatrixAt(i, m4);
    const g = 0.42 + 0.4 * ramp(age, 0, 3); smokeM.setColorAt(i, _a.setRGB(g, g, g * 1.02)); });
  smokeM.instanceMatrix.needsUpdate = true; if (smokeM.instanceColor) smokeM.instanceColor.needsUpdate = true;
  // Vogelschwarm: fliegt von vorn auf die Maschine zu
  BIRD.forEach((b, i) => { const dt = T.hit - t, vis = t > T.s3 - 0.5 && (dt > 0 || !b.hitme) && t < T.hit + 2.5;
    const eng = heroLocal(Math.min(t, T.hit + 3), b.side, 1.4, 5); const ahead = dt * 34 + (b.hitme ? 0 : b.d);
    const pos = V(eng.x - ahead + (b.hitme ? 0 : 0), eng.y + (b.hitme ? 0 : b.oy) + Math.sin(t * 2 + i) * 0.6, eng.z + (b.hitme ? 0 : b.oz) * (1 + Math.max(0, -dt) * 0.4));
    BS = 0.6; setBird(bwL, bwR, i, pos, Math.PI / 2, t, b.fl, vis); }); BS = 1.3;
  bwL.instanceMatrix.needsUpdate = bwR.instanceMatrix.needsUpdate = true;
  FEATH.forEach((f, i) => { const age = t - T.hit; if (age < 0 || age > 2.2) { m4.makeScale(0, 0, 0); feathM.setMatrixAt(i, m4); return; } const e = heroLocal(T.hit, f.side, 1.4, -3);
    _e.set(t * 7 + f.r * 6, t * 5, 0); qq.setFromEuler(_e); m4.compose(V(e.x + f.v.x * age + age * 30, e.y + f.v.y * age - 6 * age * age, e.z + f.v.z * age), qq, V(1, 1, 1)); feathM.setMatrixAt(i, m4); });
  feathM.instanceMatrix.needsUpdate = true;
  // Gischt + Kielwasser
  SPRAY.forEach((p, i) => { const a = t - p.te; const y = p.vy * a - 12 * a * a; if (a < 0 || y < -0.5) { m4.makeScale(0, 0, 0); sprayM.setMatrixAt(i, m4); return; }
    const sc = p.s * (1 - ramp(a, 0.8, 2.6) * 0.7); m4.compose(V(p.x0 - a * 4, y, -80 + p.dz + p.vz * a * 0.3 + Math.sign(p.dz) * a * 3), qq.identity(), V(sc, sc, sc)); sprayM.setMatrixAt(i, m4); });
  sprayM.instanceMatrix.needsUpdate = true;
  if (t > T.touch) { const x0 = heroState(T.touch).x + 20, x1 = st.x; wake.visible = true; wake.scale.set(Math.max(1, x0 - x1), 9, 1); wake.position.set((x0 + x1) / 2, 0.07, -80); wake.material.opacity = 0.6 * (1 - ramp(t, T.touch + 6, T.ende)); } else wake.visible = false;
  // Boote + Einsatzwagen
  BOATS.forEach((b) => { const u = eio(ramp(t, T.s14 - 1.5 + b.k * 0.6, T.s14 + 3.5 + b.k * 0.6)); b.g.visible = t > T.s13; b.g.position.set(lerp(b.x0, b.x1, u), 0.2 + Math.sin(t * 1.5 + b.k) * 0.1, lerp(b.z0, b.z1, u)); b.g.rotation.y = b.x1 < b.x0 ? Math.PI : 0; b.lt.visible = Math.sin(t * 10 + b.k) > 0; });
  TRUCKS.forEach((k) => { k.g.visible = t > T.s11; k.a.visible = Math.sin(t * 11 + k.i) > 0; k.b.visible = !k.a.visible; });
  // Vögel über dem Platz
  BIRDS.forEach((b, i) => { const a = b.ph + t * b.sp; setBird(wingL, wingR, i, V(Math.cos(a) * b.r, b.y + Math.sin(t * 0.7 + i) * 2, Math.sin(a) * b.r * 0.8), -a, t, b.fl, true); });
  wingL.instanceMatrix.needsUpdate = wingR.instanceMatrix.needsUpdate = true;
  // Abendlicht: einige Fenster an
  const eve = ramp(t, T.s15, T.ende) * 0.7;
  for (const b of BLD) b.lit.setColorAt(b.li, _a.setRGB(b.rl < 0.5 ? eve : 0, b.rl < 0.5 ? eve * 0.95 : 0, b.rl < 0.5 ? eve * 0.9 : 0));
  LITS.forEach((m) => { m.instanceColor.needsUpdate = true; m.visible = eve > 0; });
  if (ANTRED) ANTRED.visible = t > T.s14 && Math.sin(t * 4) > -0.2;
}

// ---------- KAMERA ----------
const S = [];
const P = (t) => { const s = heroState(t); return V(s.x, s.y + 2.2, s.z); };
const shot = (a, b, fn, o = {}) => S.push({ a, b, fn, ...o });
// fn(t, u) → [pos, ziel, fov]
shot(0, T.s1, (t, u) => { const p = P(t); return [p.clone().add(V(lerp(-22, -60, eio(u)), lerp(3, 16, eio(u)), lerp(14, 52, eio(u)))), p.clone().add(V(-4, lerp(1, 8, u), 0)), lerp(34, 42, u)]; }, { sh: [1450, 0, -80, 80] });
shot(T.s1, T.s2, (t, u) => [V(1300, 5, -26), P(t).add(V(-10, 0, 0)), lerp(36, 22, eio(u))], { sh: [1330, 0, -80, 120] });
shot(T.s2, T.s3, (t, u) => [V(1150, 3, -40), P(t), lerp(44, 30, eio(u))], { sh: [1200, 0, -80, 120] });
shot(T.s3, T.s4, (t, u) => { const p = P(t); return [p.clone().add(V(lerp(-46, -36, u), lerp(9, 7, u), lerp(30, 24, u))), p.clone().add(V(-12, 0, 0)), lerp(36, 30, u)]; }, { sh: [1080, 0, -80, 120] });
shot(T.s4, T.s5, (t, u) => { const p = P(t); return [p.clone().add(V(lerp(30, 40, u), lerp(8, 12, u), lerp(26, 34, u))), p.clone().add(V(-14, 0, 0)), lerp(40, 46, u)]; }, { sh: [950, 0, -80, 140] });
shot(T.s5, T.s6, (t, u) => [V(860, 48, 70), P(t), lerp(26, 48, eio(u))], { sh: [780, 0, -60, 200] });
shot(T.s6, T.s7, (t, u) => { const c = V(lerp(560, 720, eio(u)), 0, -80); return [c.clone().add(V(-20, lerp(380, 1280, eio(u)), 0.01)), c, 46]; }, { sh: [700, 0, -80, 600], tilt: 0.6, fd: 0.00012, up: [-1, 0, 0] });
shot(T.s7, T.s8, (t, u) => [V(-120, 9, -80), P(t), lerp(9, 14, u)], { sh: [100, 0, -80, 300] });
shot(T.s8, T.s9, (t, u) => [V(CX + 0.5, lerp(9, 6.5, eio(u)), ROWS * 1.9 + lerp(10, 4, eio(u))), V(CX, 0, ROWS * 0.95 - 6), lerp(52, 44, u)], { sh: [CX, 0, 30, 50], cabin: 1, shake: 0.6 });
shot(T.s9, T.s10, (t, u) => [V(VX - 30, 5, -72), V(VX + 80, lerp(20, 26, u), -80), lerp(50, 56, u)], { sh: [VX, 0, -80, 80] });
shot(T.s10, T.s11, (t, u) => [V(-55, lerp(6, 9, u), -59), P(t).add(V(-8, -1, 0)), lerp(40, 34, u)], { sh: [-80, 0, -80, 120], shake: 0 });
shot(T.s11, T.s12, (t, u) => { const c = P(t); const a = lerp(-0.9, 0.5, eio(u)); return [c.clone().add(V(Math.sin(a) * 62, 22, Math.cos(a) * 62)), c.clone().add(V(0, -1, 0)), 40]; }, { sh: [-150, 0, -80, 80] });
shot(T.s12, T.s13, (t, u) => { const c = P(t); return [c.clone().add(V(lerp(-6, 4, u), lerp(16, 13, u), lerp(34, 28, u))), c.clone().add(V(0, -1.5, 0)), lerp(40, 34, u)]; }, { sh: [-155, 0, -80, 60] });
shot(T.s13, T.s14, (t, u) => { const c = P(t); return [c.clone().add(V(-4, lerp(60, 40, eio(u)), lerp(14, 10, eio(u)))), c.clone().add(V(0, -2, 0)), lerp(42, 34, u)]; }, { sh: [-160, 0, -80, 60] });
shot(T.s14, T.s15, (t, u) => { const c = P(t); return [c.clone().add(V(lerp(80, 110, u), lerp(34, 46, u), lerp(60, 80, u))), c.clone().add(V(-10, -2, 0)), lerp(40, 48, u)]; }, { sh: [-170, 0, -80, 140] });
shot(T.s15, T.s16, (t, u) => { const c = P(t); return [c.clone().add(V(60, lerp(60, 120, eio(u)), lerp(150, 260, eio(u)))), c.clone().add(V(40, 10, 0)), lerp(44, 52, u)]; }, { sh: [-100, 0, -40, 260] });
shot(T.s16, T.ende + 1, (t, u) => { const c = P(t); return [c.clone().add(V(60, lerp(120, 170, u), lerp(260, 340, u))), c.clone().add(V(40, 18, 0)), lerp(52, 56, u)]; }, { sh: [-100, 0, -40, 260], dark: 0.35 });
const PUNCH = [T.hit, T.s4 + 0.3, T.bruecke, T.touch, T.s12 + 0.3];
const ENVAT = (t) => (t < T.s11 ? ["mittag", "abend", 0.1 * ramp(t, 0, T.s11)] : ["mittag", "abend", lerp(0.1, 0.85, ramp(t, T.s11, T.ende))]);

function renderAt(t) {
  const sh = S.find((s) => t >= s.a && t < s.b) || S[S.length - 1];
  const u = clamp((t - sh.a) / (sh.b - sh.a));
  updateWorld(t); updatePeople(t);
  let [pos, look, fov] = sh.fn(t, u);
  const tin = t - sh.a, tout = sh.b - t; let zb = 0;
  if (tout < 0.22 && sh !== S[S.length - 1]) { const e = 1 - tout / 0.22; fov *= 1 - 0.32 * e * e; zb = e * e; }
  if (tin < 0.26 && sh !== S[0]) { const e = 1 - tin / 0.26; fov *= 1 + 0.45 * e * e; zb = Math.max(zb, e * e); }
  const pk = PUNCH.reduce((m, p) => Math.max(m, t >= p && t < p + 0.5 ? Math.exp(-(t - p) * 8) : 0), 0);
  fov *= 1 - 0.12 * pk; zb = Math.max(zb, pk * 0.5);
  let shk = (sh.shake || 0) + (t > T.hit && t < T.hit + 0.8 ? 1.2 * (1 - ramp(t, T.hit, T.hit + 0.8)) : 0) + (t > T.touch && t < T.touch + 2.5 ? 1.6 * (1 - ramp(t, T.touch, T.touch + 2.5)) : 0);
  if (shk > 0) { pos = pos.clone().add(V(Math.sin(t * 37) * 0.3, Math.sin(t * 41 + 1) * 0.3, Math.sin(t * 29 + 2) * 0.3).multiplyScalar(shk)); }
  camera.up.set(...(sh.up || [0, 1, 0])); camera.position.copy(pos); camera.lookAt(look); camera.fov = fov; camera.updateProjectionMatrix();
  sky.position.copy(camera.position);
  const [e1, e2, eu] = ENVAT(t); applyEnv(e1, e2, eu, sh.fd ?? 0.0005);
  cabLight.visible = !!sh.cabin; const s4 = sh.sh; sunFocus(s4[0], s4[1], s4[2], s4[3]);
  skyU.time.value = t; grade.uniforms.zb.value = zb; grade.uniforms.time.value = t;
  grade.uniforms.dark.value = (sh.dark || 0) * ramp(t, sh.a, sh.a + 0.8) + (t < 0.25 ? 1 - t / 0.25 : 0);
  grade.uniforms.flash.value = 0.25 * PUNCH.reduce((m, p) => Math.max(m, t >= p && t < p + 0.12 ? 1 - (t - p) / 0.12 : 0), 0);
  grade.uniforms.sat.value = 1.08; grade.uniforms.tilt.value = sh.tilt ?? (sh.cabin ? 0.5 : 1);
  composer.render();
}
let ready = false, pending = 0;
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { renderer.compile(scene, camera); ready = true; renderAt(pending); })();
