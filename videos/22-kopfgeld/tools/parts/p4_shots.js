// ===== Video 22: Szenenablauf, Kamera, Rendern =====
let BLACK = 0, WHITE = 0, THERM = 0;
const SCN = () => [[T.a1, "hook"], [T.s1, "alarm"], [T.x1, "face"], [T.s2, "shout"], [T.tueren - 0.1, "run"], [T.s3, "train"], [T.wirf, "phone"], [T.wirf + 1.6, "throw"], [T.s5, "chase"], [T.k1, "booth"], [T.s7, "murat"], [T.decke, "thermal"], [T.sieht, "blanket"], [T.s9, "thermal2"], [T.s11, "garage"], [T.a2, "won"], [1e9, "twist"]];
function sceneAt(t) { const L = SCN(); for (let i = 0; i < L.length; i++) if (t < L[i][0]) return { n: L[i][1], a: i ? L[i - 1][0] : 0, b: L[i][0] }; }
function kf(K, t) { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1] || A; const u = eio(clamp((t - A[0]) / Math.max(0.01, B[0] - A[0]))); return A.map((v, k) => { let w = B[k]; if (k === 4) { while (w - v > Math.PI) w -= 2 * Math.PI; while (w - v < -Math.PI) w += 2 * Math.PI; } return lerp(v, w, u); }); }
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, -(tz - z));
const pitTo = (x, y, z, tx, ty, tz) => Math.atan2(ty - y, Math.hypot(tx - x, tz - z));
const L = (t, x, y, z, tx, ty, tz, fov) => [t, x, y, z, yawTo(x, z, tx, tz), pitTo(x, y, z, tx, ty, tz), fov];
const E = 1.77; // Augenhöhe (Gehweg 0,12)
const SETOF = { hook: "CITY", alarm: "CITY", face: "CITY", shout: "CITY", run: "CITY", train: "UB", phone: "HWY", throw: "HWY", chase: "HWY", booth: "BOOTH", murat: "GAR", thermal: "FOR", blanket: "FOR", thermal2: "FOR", garage: "GAR", won: "GAR", twist: "GAR" };
function countLeft(t) { if (t < T.noch) return 10; if (t < T.drei) return lerp(10, 3, (t - T.noch) / (T.drei - T.noch)); if (t < T.zwei) return lerp(3, 2, (t - T.drei) / (T.zwei - T.drei)); if (t < T.eins) return lerp(2, 1, (t - T.zwei) / (T.eins - T.zwei)); return Math.max(0, 1 - (t - T.eins) / 0.7); }
const T0 = () => T.wirf + 0.85; // Lkw unter der Brücke
const truckZ = (t) => -(t - T0()) * 20;
function camFor(s, t) {
  switch (s.n) {
    case "hook": return kf([L(0, 3, 46, 50, 0, 10, -60, 52), L(s.b, -5, 7, 10, -6, 6, -30, 56)], t);
    case "alarm": { const yS = yawTo(-9, 0, -16.7, -12), pS = pitTo(-9, E, 0, -16.7, 9, -12); return kf([[s.a, -9, E, 0, 0.05, -0.12, 60], [T.eil + 0.3, -9, E, 0, 0.0, -0.08, 60], [T.eil + 1.4, -9, E, 0, yS, pS, 56], [s.b, -9, E, 0.2, yS, pS, 50]], t); }
    case "face": { const a = lerp(0.7, 2.1, eio(ramp(t, s.a, s.b))), r = lerp(3.2, 2.4, ramp(t, s.a, s.b)); return L(t, -9 + Math.sin(a) * r, lerp(0.5, 1.1, ramp(t, s.a, s.b)), Math.cos(a) * r, -9, 1.55, 0, 52); }
    case "shout": return kf([[s.a, -9, E, 0, yawTo(-9, 0, -8.2, -2.2), -0.05, 58], [s.b, -9, E, 0.1, yawTo(-9, 0, -8.2, -2.2) + 0.2, -0.02, 60]], t);
    case "run": { const u = ramp(t, s.a, s.b), x = lerp(-9, -9.8, u), z = lerp(0, -7.5, eio(u) * 0.9 + u * 0.1); return [t, x, E - ramp(t, s.b - 0.3, s.b) * 0.5, z, yawTo(-9, 0, -10, -12) + Math.sin(t * 2) * 0.05, -0.15 - ramp(t, s.b - 0.6, s.b) * 0.3, 66]; }
    case "train": return kf([[s.a, 0.9, 1.5, 1.9, yawTo(0.9, 1.9, -1.4, -0.3), -0.03, 66], [T.schaff - 0.2, 0.9, 1.5, 1.7, yawTo(0.9, 1.7, -1.4, -0.1), -0.03, 62], [s.b, 1.0, 1.45, 1.6, yawTo(1.0, 1.6, -1.4, 0.3), -0.02, 58]], t);
    case "phone": return kf([[s.a, 4, 8.0, 1.0, Math.PI, -0.75, 56], [T.handy + 1.0, 4, 8.0, 1.0, Math.PI, -0.85, 52], [T.handy + 2.6, 4, 8.0, 1.2, Math.PI + 0.1, -0.35, 58], [s.b, 4, 8.0, 1.2, Math.PI - 0.05, -0.55, 60]], t);
    case "throw": return kf([[s.a, 4, 8.0, 1.2, Math.PI - 0.05, -0.55, 60], [s.a + 0.5, 4.1, 8.1, 1.3, Math.PI - 0.1, -0.7, 60], [s.b, 4, 8.0, 0.9, -0.1, -0.95, 60]], t);
    case "chase": { const tz = truckZ(t), k = ramp(t, s.a, s.b); return L(t, lerp(9, 22, k), lerp(12, 34, k), tz + lerp(30, 60, k), 4, 1, tz + lerp(5, -10, k), 54); }
    case "booth": return kf([[s.a, -9.2, E, 3.0, yawTo(-9.2, 3, -8, -6), -0.02, 58], [T.murat - 0.2, -8.2, E, -4.6, yawTo(-8.2, -4.6, -7.8, -6.5), -0.1, 58], [T.murat + 0.7, -8.0, E, -5.7, 0.75, -0.02, 62], [s.b, -8.0, E, -5.8, 0.9, 0.0, 60]], t);
    case "murat": return kf([L(s.a, 0.6, 1.4, -1.8, 0.45, 1.7, 1.2, 50), L(T.s6 - 0.3, 0.7, 1.45, -1.2, 0.5, 1.7, 1.4, 46), L(s.b, 0.8, 1.5, -0.7, 0.6, 1.7, 1.6, 40)], t);
    case "thermal": case "thermal2": { const a = t * 0.06; return [t, Math.sin(a) * 1.5, 42 - ramp(t, s.a, s.b) * 4, Math.cos(a) * 1.5, a * 2, -1.5, 34]; }
    case "blanket": return kf([[s.a, 0, 0.55, 0, 0.3, 1.2, 70], [T.s8 + 2.6, 0, 0.5, 0, 0.6, 1.36, 66], [s.b, 0, 0.5, 0, 0.9, 1.4, 64]], t);
    case "garage": return kf([[s.a, 0.5, E - 0.12, 2.6, 0.05, -0.2, 58], [T.noch + 0.3, 0.5, E - 0.12, 2.6, 0.0, -0.55, 56], [T.x3 - 0.3, 0.5, E - 0.12, 2.6, 0.0, -0.1, 60], [T.k2, 0.5, E - 0.12, 2.8, -0.05, -0.05, 62], [T.drei, 0.5, E - 0.12, 2.9, 0, -0.02, 58], [s.b, 0.5, E - 0.12, 2.9, 0, -0.02, 50]], t);
    case "won": { const a = lerp(-0.7, 0.7, eio(ramp(t, s.a, s.b))); return L(t, 0.2 + Math.sin(a) * 2.2, 0.5, 2.3 + Math.cos(a) * 2.2, 0.2, 1.3, 1.6, 54); }
    case "twist": { if (t < T.auf - 0.2) return kf([L(s.a, 0.4, 2.1, -1.8, 0.3, 1.7, 4.9, 50), L(T.zwei2 + 0.3, 0.3, 2.1, -0.8, 0.3, 1.6, 4.9, 44), L(T.auf - 0.2, 0.3, 2.0, -0.2, 0.3, 1.7, 4.9, 40)], t);
      return kf([[T.auf - 0.2, 0.5, E - 0.12, 2.7, 0, -0.05, 60], [T.ende, 0.5, E - 0.12, 3.4, 0, -0.03, 54]], t); }
  }
}
function setupCamera(t, s) {
  const [, x, y, z, yaw, pitch, fov] = camFor(s, t), set = SETS[SETOF[s.n]];
  const walk = s.n === "run" ? 2 : s.n === "booth" ? ramp(t, s.a, s.a + 0.3) * (1 - ramp(t, T.murat - 0.4, T.murat)) : 0, bob = walk * Math.sin(t * (s.n === "run" ? 14 : 8)) * 0.03;
  const shk = (s.n === "train" && t > T.schaff - 0.3 && t < T.schaff + 0.4 ? 0.02 : 0) + (s.n === "garage" && t > T.x3 - 0.1 && t < T.x3 + 0.6 ? 0.03 : 0);
  CAM.position.set(set.position.x + x + noise(t * 30, 1) * shk, y + bob + noise(t * 30, 2) * shk, set.position.z + z); CAM.fov = fov; CAM.updateProjectionMatrix();
  CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch + noise(t * 25, 3) * shk, -yaw, Math.sin(t * 0.45) * 0.008 + walk * Math.sin(t * 7) * 0.012); CAM.updateMatrixWorld(true);
}
const _col = new THREE.Color(), _v = V3();
function lightsFor(s, t) {
  const n = SETOF[s.n]; SC.background = null; SKY.visible = true; SC.fog = FOG; SC.environment = ENV; R3.toneMappingExposure = 1.05; RAIN.visible = false; SUNL.castShadow = true;
  const sun = (dx, dy, dz) => { SUNL.position.set(CAM.position.x + dx, dy, CAM.position.z + dz); SUNL.target.position.set(CAM.position.x, 0, CAM.position.z - 6); };
  if (n === "CITY") { skyU.top.value.set("#2a3a72"); skyU.hor.value.set("#ff9a5a"); FOG.color.set("#b8786a"); FOG.near = 60; FOG.far = 520; HEMI.color.set("#ffc8a0"); HEMI.groundColor.set("#3a3050"); HEMI.intensity = 0.85; SUNL.color.set("#ff9a50"); SUNL.intensity = 2.4; sun(-30, 18, -60); R3.toneMappingExposure = 1.1; }
  if (n === "UB") { SKY.visible = false; SC.background = _col.set("#1a1a1e"); SC.environment = null; HEMI.color.set("#fff8f0"); HEMI.groundColor.set("#5a5a60"); HEMI.intensity = 1.0; SUNL.intensity = 0; SC.fog = null; }
  if (n === "HWY") { skyU.top.value.set("#4a8ae0"); skyU.hor.value.set("#ffd8a8"); FOG.color.set("#e8d8c8"); FOG.near = 120; FOG.far = 900; HEMI.color.set("#e8f0ff"); HEMI.groundColor.set("#6a7a4a"); HEMI.intensity = 1.0; SUNL.color.set("#ffe0b0"); SUNL.intensity = 2.4; SUNL.shadow.camera.left = SUNL.shadow.camera.bottom = -40; SUNL.shadow.camera.right = SUNL.shadow.camera.top = 40; SUNL.shadow.camera.updateProjectionMatrix(); sun(40, 30, -20); }
  else { SUNL.shadow.camera.left = SUNL.shadow.camera.bottom = -14; SUNL.shadow.camera.right = SUNL.shadow.camera.top = 14; SUNL.shadow.camera.updateProjectionMatrix(); }
  if (n === "BOOTH") { skyU.top.value.set("#04060c"); skyU.hor.value.set("#1a2232"); FOG.color.set("#141a26"); FOG.near = 8; FOG.far = 90; HEMI.color.set("#8aa0c8"); HEMI.groundColor.set("#1a1a22"); HEMI.intensity = 0.35; SUNL.intensity = 0; SC.environment = null; RAIN.visible = true; R3.toneMappingExposure = 1.25; }
  if (n === "FOR") { skyU.top.value.set("#08101e"); skyU.hor.value.set("#1a2a48"); FOG.color.set("#0a1222"); FOG.near = 4; FOG.far = 70; HEMI.color.set("#6a8aff"); HEMI.groundColor.set("#0a0a12"); HEMI.intensity = 0.25; SUNL.intensity = 0; SC.environment = null; R3.toneMappingExposure = 1.3; }
  if (n === "GAR") { SKY.visible = false; SC.background = _col.set("#05070c"); SC.environment = null; SC.fog = null; HEMI.color.set("#ffe8d0"); HEMI.groundColor.set("#3a3028"); HEMI.intensity = 0.45; SUNL.intensity = 0; }
}
const talkM = (t, a, b, k = 2.5) => (t > a && t < b ? 1 + Math.abs(Math.sin(t * 11)) * k : 1);
function placeP(p, x, z, mode, t, y = 0) { posePerson(p, t, mode); p.g.position.x = x; p.g.position.z = z; p.g.position.y += y; p.g.rotation.x = 0; p.g.visible = true; }
function face(p, x, z) { p.g.rotation.y = Math.atan2(x - p.g.position.x, z - p.g.position.z); }
function updateScene(t, s) {
  const n = SETOF[s.n]; showSet(n); lightsFor(s, t); HANDS.visible = false; HAND.forEach((h) => (h.g.visible = false)); COFFEE.visible = PHONEH.visible = RECV2.visible = false; MEFULL.g.visible = MUROLD.g.visible = false; PHONE.visible = false; BLANKET.visible = false;
  const cx = CAM.position.x, cz = CAM.position.z;
  // ----- Berlin -----
  if (n === "CITY") { setScreens(t < T.eil ? 0 : 1, t > T.eil && Math.floor(t * 3) % 2 === 0);
    SCREENS.forEach((S) => (S.L.intensity = t < T.eil ? 3 : 6 + Math.sin(t * 18) * 2));
    CCARS.forEach((c) => { const u = c.userData, d = t < T.x1 ? t * u.sp : T.x1 * u.sp + (t - T.x1) * u.sp * 0.2; c.position.z = u.lane > 0 ? ((u.z0 + d + 200) % 220) - 200 : ((u.z0 - d) % 220 + 220) % 220 - 200; });
    const turn = ramp(t, T.jaeger, T.jaeger + 1.6), chase = ramp(t, T.s2, T.s2 + 1.2), meX = s.n === "run" ? cx : -9, meZ = s.n === "run" ? cz : 0;
    CROWD.forEach((p, i) => { const d0 = Math.hypot(p.home.x - meX, p.home.z - meZ); let x = p.home.x, z = p.home.z, mode = "stand";
      if (p.walk && t < T.eil + 0.5) { z = p.home.z + ((p.walk * t * 1.2 + 60) % 30) - 15; mode = "walk"; p.g.rotation.y = p.walk > 0 ? 0 : Math.PI; }
      const close = d0 < 14, gx = meX, gz = meZ + (s.n === "run" ? 2.5 : 0); if (t > T.x1 && close) { const k = ramp(t, T.x1 + 0.2 + rnd(i, 7) * 0.6, T.s2 + 3); const dx = gx - x, dz = gz - z, dd = Math.hypot(dx, dz) || 1; const step = Math.min(dd - 1.2, k * 9); x += dx / dd * step; z += dz / dd * step; mode = k > 0 && k < 1 ? (t > T.s2 ? "run" : "walk") : "stand"; }
      if (s.n === "run" && p.home.z < cz) { x = p.home.x; z = p.home.z; mode = "stand"; } placeP(p, x, z, mode, t, 0.12); if (Math.hypot(x - cx, z - cz) < 1.1) p.g.visible = false; if (!(p.walk && t < T.eil + 0.5) || t > T.eil + 0.5) { if (t > T.eil) face(p, t > T.jaeger + rnd(i, 4) * 1.2 ? meX : x + 0.3, t > T.jaeger + rnd(i, 4) * 1.2 ? meZ : z + 1); }
      p.phone.visible = t > T.eil + rnd(i, 5) * 0.6; if (p.phone.visible && mode !== "run") { p.arms[1].rotation.x = t > T.jaeger + 0.5 + rnd(i, 4) && i % 3 === 0 ? -1.5 : -1.1; p.head.rotation.x = t < T.jaeger + rnd(i, 4) * 1.2 ? 0.35 : 0; }
      p.mouth.scale.y = t > T.x1 && close ? 1.5 + Math.abs(Math.sin(t * 9 + i)) : 1; });
    SHOUTER.g.visible = t > T.s1; if (SHOUTER.g.visible) { const k = ramp(t, T.s2, T.s2 + 1); placeP(SHOUTER, lerp(-8.2, -9.6, k), lerp(-2.2, -1, k), t > T.s2 ? "run" : "stand", t, 0.12); face(SHOUTER, -9, 0); SHOUTER.arms[0].rotation.x = t > T.x1 ? -1.6 : 0; SHOUTER.mouth.scale.y = talkM(t, T.x1, T.s2, 3.5); SHOUTER.phone.visible = true; SHOUTER.arms[1].rotation.x = -1.0; }
    if (s.n === "face") CROWD.forEach((p) => { if (p.g.position.x > -9.6 && Math.hypot(p.g.position.x + 9, p.g.position.z) < 3.6) p.g.visible = false; });
    if (s.n === "hook" || s.n === "face") { MEFULL.g.visible = true; posePerson(MEFULL, t, "stand"); MEFULL.g.position.set(-9, 0.12, 0); MEFULL.g.rotation.y = s.n === "face" ? Math.PI * 0.6 : Math.PI; MEFULL.head.rotation.x = s.n === "face" ? -0.35 + ramp(t, T.jaeger, T.jaeger + 0.8) * 0.35 : 0; MEFULL.head.rotation.y = s.n === "face" ? ramp(t, T.jaeger, T.jaeger + 1) * 0.6 * Math.sin(t * 2) : 0; MEFULL.arms[1].rotation.x = -0.8; }
    if (s.n === "alarm" || s.n === "shout") { HANDS.visible = true; HAND[1].g.visible = true; COFFEE.visible = true; HAND[1].g.position.set(0.1, -0.19 + (s.n === "shout" ? 0.02 : 0), -0.5); HAND[1].g.rotation.set(0.25, -0.15, 0); }
    if (s.n === "run") { HANDS.visible = true; HAND.forEach((h, k) => { h.g.visible = true; const ph = Math.sin(t * 14 + k * Math.PI); h.g.position.set((k ? 1 : -1) * 0.12, -0.25 + ph * 0.06, -0.45 + ph * 0.08); h.g.rotation.set(0.6 + ph * 0.3, 0, (k ? 1 : -1) * 0.3); }); }
  }
  // ----- U-Bahn -----
  if (n === "UB") { const cl = eio(ramp(t, T.schaff - 0.65, T.schaff - 0.2)); DOORS.forEach((d) => d.position.set(-1.4, 0, d.userData.sd * lerp(1.06, 0.355, cl)));
    const go = Math.max(0, t - T.schaff - 0.2); PLAT.position.z = go * go * 2.4;
    UBH.forEach((p, i) => { const arr = T.schaff - 0.3 + i * 0.25, k = ramp(t, s.a - 0.2, arr); const z0 = -14 - i * 2.2, zt = [0, -0.35, 0.35, -1.4, 1.4, -2.6, 2.6, -0.2][i]; placeP(p, lerp(-4.5 + (i % 2) * 1.5, -2.0 - (i % 2) * 0.6, k), lerp(z0, zt, k), k < 1 ? "run" : "stand", t + i, 0.05); face(p, 0, zt + PLAT.position.z * 0);
      if (k >= 1) { p.arms.forEach((a, j) => { a.rotation.x = -1.6 + Math.sin(t * 12 + j + i) * 0.4 * (t < T.schaff + 1.5 ? 1 : 0); }); p.mouth.scale.y = 2.5 + Math.sin(t * 9 + i); } }); }
  // ----- Autobahn -----
  if (n === "HWY") { const tz = truckZ(t); TRUCK.position.set(4.2, 0, tz + 1); for (let i = 0; i < 4; i++) HWY.userData["w" + i].rotation.z = t * 0.8 + i;
    HCARS.forEach((c, i) => { const u = c.userData, st = T.tausend - 1.2; c.visible = t > st - 3; c.position.x = 1.8 + (i % 3) * 3.3; const z = t < st ? 400 : tz + 7 + i * 2.6 + 300 * Math.max(0, 1 - (t - st) / 2.6) ** 2; c.position.z = z; c.position.y = Math.abs(Math.sin(t * 14 + i)) * 0.03; });
    const held = s.n === "phone" || (s.n === "throw" && t < s.a + 0.45);
    if (held) { HANDS.visible = true; HAND[1].g.visible = true; PHONEH.visible = true; phoneDraw("map", t); const u = s.n === "throw" ? ramp(t, s.a, s.a + 0.45) : 0; HAND[1].g.position.set(0.06 + u * 0.08, -0.13 + u * 0.1, -0.36 - u * 0.15); HAND[1].g.rotation.set(0.9 - u * 1.4, -0.1, 0); }
    if (s.n === "throw" && t >= s.a + 0.45 || s.n === "chase") { PHONE.visible = true; const t0 = T.wirf + 0.45, u = clamp((t - t0) / 0.5), land = V3(HWY.position.x + 4.2, 3.8 + 0.02, truckZ(t0 + 0.5) + 1.5); _v.set(HWY.position.x + 4.05, 7.9, 0.85);
      if (u < 1) { PHONE.position.set(lerp(_v.x, land.x, u), lerp(_v.y, land.y, u) + Math.sin(u * Math.PI) * 0.5, lerp(_v.z, land.z, u)); PHONE.rotation.set(t * 9, t * 5, 0); } else { PHONE.position.set(land.x, 3.83, truckZ(t) + 1 + 0.5); PHONE.rotation.set(-Math.PI / 2, 0, 0.4); }
      phoneDraw("map", t); PHONE.scale.setScalar(s.n === "chase" ? 6 : 1); } }
  // ----- Telefonzelle -----
  if (n === "BOOTH") { rainfall(t, CAM.position); const B = BOOTH.userData.b; const lift = t > T.murat - 0.1; RECEIVER.visible = !lift; RECEIVER.position.set(0.2, 1.3 + (!lift && t > T.klingel ? Math.abs(Math.sin(t * 40)) * 0.006 : 0), -0.4); RECEIVER.rotation.set(0, 0, Math.PI / 2);
    if (lift) { HANDS.visible = true; HAND[1].g.visible = true; RECV2.visible = true; const u = eout(ramp(t, T.murat - 0.1, T.murat + 0.4)); HAND[1].g.position.set(lerp(0.05, 0.2, u), lerp(-0.1, -0.02, u), lerp(-0.45, -0.22, u)); HAND[1].g.rotation.set(0.3 + u * 0.6, -0.4 * u, 1.2 * u); } }
  // ----- Murat am Telefon (Garage, Tag 7) -----
  if (s.n === "murat") { MUROLD.g.visible = true; posePerson(MUROLD, t, "stand"); MUROLD.g.position.set(GAR.position.x + 0.75, 0, 1.2); MUROLD.g.rotation.y = Math.PI + 0.15; MUROLD.arms[1].rotation.x = -2.6; MUROLD.arms[1].rotation.z = 0.5; MUROLD.mouth.scale.y = talkM(t, T.k1, T.s6, 2.5);
    const look = ramp(t, T.s6 + 0.6, T.s6 + 1.2); MUROLD.head.rotation.y = -look * 1.1; MUROLD.eyes.forEach((e) => (e.position.x = (e.position.x > 0 ? 0.07 : -0.07) - look * 0.02));
    redraw(GARTV, (c, w, h) => wantedDraw(c, w, h)); ROLLP(0); GHUNT.forEach((p) => (p.g.visible = false)); MURG.g.visible = false; BULB.intensity = 6; OUTL.intensity = 0; }
  // ----- Wald -----
  if (n === "FOR") { const dr = s.n === "blanket" ? V3(Math.sin(t * 0.5) * 2 + 1.5, 20, -3 + Math.cos(t * 0.4) * 1.5) : V3(Math.sin(t * 0.3) * 4, 18, Math.cos(t * 0.3) * 4); DRONE.position.copy(dr); DRONE.rotation.y = t * 0.3; DRONE.userData.cone.visible = s.n === "blanket";
    FHUNT.forEach((p, i) => { const a = i / 9 * 6.283 + t * 0.03 * (i % 2 ? 1 : -1), r = s.n === "thermal2" ? 7 + i * 1.2 + (t - T.sieht) * 1.2 : 5 + i * 1.4 - ramp(t, T.s7, T.decke) * 2; placeP(p, Math.cos(a) * r, Math.sin(a) * r, "walk", t * 0.6 + i); p.g.rotation.y = a + Math.PI / 2 * (i % 2 ? 1 : -1); p.arms[1].rotation.x = -1.2; });
    MEFOR.g.visible = s.n !== "blanket"; if (MEFOR.g.visible) { posePerson(MEFOR, t, "sit"); MEFOR.g.position.set(0, -0.4, 0); MEFOR.g.rotation.y = 0.5; }
    if (s.n === "blanket") { BLANKET.visible = true; BLANKET.rotation.z = Math.sin(t * 0.7) * 0.05; } }
  // ----- Garage Tag 30 -----
  if (n === "GAR" && s.n !== "murat") { const open = ramp(t, T.x3 - 0.15, T.x3 + 0.25); ROLLP(open); OUTL.intensity = open * 70; BULB.intensity = 7 + (t > T.x3 ? Math.sin(t * 30) * 2 * (t < T.x3 + 0.8 ? 1 : 0) : 0);
    const tv = t > T.a2 ? 2 : t > T.s11 + 1.5 ? 3 : 1; redraw(GARTV, (c, w, h) => (tv === 3 ? (c.fillStyle = "#0a3a1a", c.fillRect(0, 0, w, h), c.fillStyle = "#5dff8a", c.font = "900 60px Nunito", c.textAlign = "center", c.textBaseline = "middle", c.fillText("ÜBERLEBT", w / 2, h / 2)) : wantedDraw(c, w, h, tv === 2 ? "2.000.000.000 €" : "1.000.000.000 €", tv === 2 && Math.floor(t * 3) % 2 === 0)));
    const freeze = t > T.eins + 0.65, buzz = t > T.s11 - 0.1;
    GHUNT.forEach((p, i) => { const st = T.x3 + 0.1 + i * 0.12, k = ramp(t, st, st + 1.3), slow = t > T.drei ? 0.25 : 1; const tx = -1.6 + (i % 5) * 0.75, tz = 0.3 + Math.floor(i / 5) * -1.1;
      p.g.visible = t > T.x3; if (!p.g.visible) return; const kk = freeze ? ramp(T.eins + 0.65, st, st + 1.3) : k; placeP(p, lerp(tx * 1.6, tx, kk), lerp(-9 - i * 0.4, tz, kk), kk < 1 && !freeze ? "run" : "stand", t * (t > T.drei ? 0.3 : 1) + i); face(p, 0.5, 2.6);
      if (!freeze) { p.arms[1].rotation.x = -1.5; p.arms[0].rotation.x = -1.3 * kk; p.mouth.scale.y = 2.5; p.phone.visible = false; }
      if (buzz) { p.phone.visible = true; const look = t < T.auf ? 1 : 1 - ramp(t, T.auf - 0.2, T.auf + 0.6); p.arms[1].rotation.x = -1.2 * Math.min(1, ramp(t, T.s11 - 0.1 + i * 0.04, T.s11 + 0.4) * 1.2); p.arms[0].rotation.x = 0; p.head.rotation.x = 0.4 * look; p.phone.rotation.z = Math.sin(t * 60) * 0.06 * (t < T.s11 + 1.8 || (t > T.a2 && t < T.a2 + 1.5) ? 1 : 0); p.mouth.scale.y = t > T.a2 + 0.8 ? 2.2 : 1;
        if (t > T.auf) { p.g.position.z += ramp(t, T.auf, T.ende) * 0.6; p.arms[0].rotation.x = -1.3 * ramp(t, T.auf + 0.5, T.auf + 1.5); } }
      p.phoneScr.material.color.set(t > T.a2 ? (Math.floor(t * 3) % 2 ? "#ff2a2a" : "#ff8a8a") : "#bfe6ff"); p.phoneScr.material.emissive.copy(p.phoneScr.material.color); });
    // Murat
    MURG.g.visible = true; const step = ramp(t, T.k2 - 0.1, T.k2 + 0.4); placeP(MURG, lerp(-0.7, 0.45, step), lerp(1.9, 1.5, step), step > 0 && step < 1 ? "walk" : "stand", t); MURG.g.rotation.y = lerp(Math.PI * 0.85, Math.PI, step);
    MURG.mouth.scale.y = talkM(t, T.k2, T.s10, 3); if (step > 0.5 && t < T.s11) MURG.arms.forEach((a, k) => { a.rotation.z = (k ? 1 : -1) * 1.3; });
    if (s.n === "won") { face(MURG, 0.2, 2.3); MURG.arms.forEach((a, k) => { a.rotation.x = -2.8 + Math.sin(t * 8 + k) * 0.2; a.rotation.z = (k ? 1 : -1) * 0.3; }); MURG.g.position.y = Math.abs(Math.sin(t * 6)) * 0.12; MURG.mouth.scale.y = 3; }
    if (t > T.a2) { MURG.phone.visible = true; MURG.arms[1].rotation.x = -1.2; MURG.head.rotation.x = t < T.zwei2 + 0.8 ? 0.4 : 0; if (t > T.zwei2 + 0.8) face(MURG, 0.5, 2.6); }
    if (s.n === "won" || (s.n === "twist" && t < T.auf - 0.2)) { MEFULL.g.visible = true; posePerson(MEFULL, t, "stand"); MEFULL.g.position.set(GAR.position.x + 0.2, 0, 2.3); MEFULL.g.rotation.y = s.n === "won" ? 0.3 : Math.PI; if (s.n === "won") { MEFULL.arms.forEach((a, k) => { a.rotation.x = -2.9; a.rotation.z = (k ? 1 : -1) * 0.4; }); MEFULL.g.position.y = Math.abs(Math.sin(t * 6 + 1)) * 0.1; MEFULL.mouth.scale.y = 3; } else { MEFULL.head.rotation.x = 0; } }
    if (s.n === "garage" && t < T.x3 + 0.5) { HANDS.visible = true; HAND[1].g.visible = true; PHONEH.visible = true; phoneDraw("count", t); HAND[1].g.position.set(0.05, -0.15, -0.38); HAND[1].g.rotation.set(0.95, -0.05, 0); }
    if (s.n === "garage" && t > T.x3 + 0.5) { HANDS.visible = true; HAND.forEach((h, k) => { h.g.visible = true; h.g.position.set((k ? 1 : -1) * 0.1, -0.2, -0.5); h.g.rotation.set(1.1, 0, (k ? 1 : -1) * 0.2); }); } }
}
function ROLLP(u) { ROLL.position.y = u * 2.75; ROLL.visible = u < 0.99; }
// ---------- Rendern ----------
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0;
  const s = sceneAt(t); setupCamera(t, s); updateScene(t, s); CAM.updateMatrixWorld(true);
  THERM = s.n === "thermal" || s.n === "thermal2" ? 1 : 0; if (THERM) HEMI.intensity = 1.3;
  const src = THERM ? thermalRender(s.n === "thermal") : render3D(); const n = SETOF[s.n];
  const tint = THERM ? "rgba(140,60,255,0.25)" : n === "CITY" ? "rgba(255,150,80,0.22)" : n === "HWY" ? "rgba(255,210,150,0.18)" : n === "BOOTH" || n === "FOR" ? "rgba(80,120,255,0.2)" : "rgba(255,190,120,0.2)";
  composite(src, { tint, vig: THERM ? 0.6 : 0.42, soft: THERM ? 0.35 : 0.12, bloom: THERM ? 0.5 : n === "CITY" || n === "BOOTH" ? 0.35 : 0.2, blur: 9, mid0: 0.3, mid1: 0.75 });
  screen(); if (THERM) { thermalHud(t, s.n === "thermal2"); if (s.n === "thermal") { const v = MEFOR.g.getWorldPosition(V3()).project(CAM), x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H, r = 70 + Math.sin(t * 8) * 6; ctx.save(); ctx.strokeStyle = "#ff3a3a"; ctx.lineWidth = 6; ctx.strokeRect(x - r, y - r, 2 * r, 2 * r); text("ZIEL?", x, y - r - 30, 34, { font: "Nunito", weight: "900", fill: "#ff3a3a" }); ctx.restore(); } }
  for (const c of [[T.s1, 0.2], [T.tueren - 0.1, 0.2], [T.s3, 0.35], [T.s5, 0.35], [T.s7, 0.35], [T.decke, 0.2], [T.sieht, 0.2], [T.s9, 0.35], [T.a2, 0.2]]) if (t > c[0] - c[1] && t < c[0] + c[1]) BLACK = Math.max(BLACK, 1 - Math.abs(t - c[0]) / c[1]);
  if (t > T.eil && t < T.eil + 0.25) WHITE = 0.35 * (1 - (t - T.eil) / 0.25);
  if (t > T.x3 - 0.1 && t < T.x3 + 0.3) WHITE = Math.max(WHITE, 0.5 * (1 - Math.abs(t - T.x3 - 0.1) / 0.2));
  if (t > T.eins + 0.65 && t < T.eins + 1.0) WHITE = Math.max(WHITE, 0.6 * (1 - (t - T.eins - 0.65) / 0.35));
  if (t > T.s12 + 0.3) BLACK = Math.max(BLACK, 0.55 * ramp(t, T.s12 + 0.3, T.s12 + 0.9));
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  hud(t, s);
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
