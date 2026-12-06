// ===== Video 21: Szenenablauf, Kamera, Rendern =====
let BLACK = 0, WHITE = 0, ROLL = 0;
const SCN = () => [[T.k1, "hook"], [T.s1, "shore"], [T.s2, "ground"], [T.k2, "feet"], [T.s3, "stop"], [T.s4, "fall"], [T.s6, "surface"], [T.s7, "jacket"], [T.s8, "edge"], [T.s9, "slip"], [T.k3, "drone"], [T.s10, "murat"], [T.s11, "turn"], [T.k4, "out"], [1e9, "end"]];
function sceneAt(t) { const L = SCN(); for (let i = 0; i < L.length; i++) if (t < L[i][0]) return { n: L[i][1], a: i ? L[i - 1][0] : 0, b: L[i][0] }; }
function kf(K, t) { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1] || A; const u = eio(clamp((t - A[0]) / Math.max(0.01, B[0] - A[0]))); return A.map((v, k) => lerp(v, B[k], u)); }
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, -(tz - z));
const pitTo = (x, y, z, tx, ty, tz) => Math.atan2(ty - y, Math.hypot(tx - x, tz - z));
const L = (t, x, y, z, tx, ty, tz, fov) => [t, x, y, z, yawTo(x, z, tx, tz), pitTo(x, y, z, tx, ty, tz), fov];
const E = 1.65, EY = 0.12; // Augenhöhe stehend / im Wasser
const HF = () => -HR[0]; // vordere Lochkante (z)
const HB = () => HR[6]; // hintere Lochkante (z, Richtung Ufer)
const pz = (t) => lerp(5.4, 3.2, ramp(t, T.s1, T.s2)); // Spieler beim Laufen (ground)
const fz = (t) => lerp(3.0, 0.3, eio(ramp(t, T.s2, T.risse + 0.9)));
function murPos(t) { // Murat: steht vorne, rennt zum Ufer (k3), kommt mit Ast zurück (k4)
  if (t < T.k3 + 0.5) return [1.4, -4.5, "stand"];
  if (t < T.k3 + 2.6) { const u = ramp(t, T.k3 + 0.5, T.k3 + 2.6); return [lerp(1.4, 8.8, u), lerp(-4.5, -2.4, u), "run"]; }
  if (t < T.k4 - 1.6) return [9.5, -1.5, "stand"];
  if (t < T.k4 + 0.4) { const u = ramp(t, T.k4 - 1.6, T.k4 + 0.4); return [lerp(7.5, 0.35, u), lerp(4.5, HB() + 1.9, u), "run"]; }
  return [0.35, HB() + 1.9, "stand"]; }
function camFor(s, t) {
  switch (s.n) {
    case "hook": return kf([L(0, 11, 15, 22, 0, 0, 1.5, 52), L(s.b, 2.6, 3.0, 10.8, 0.4, 1.0, 1.0, 54)], t);
    case "shore": { const z = lerp(6.6, 5.7, ramp(t, s.a + 0.6, s.b)); return kf([[s.a, 0, E, 6.6, yawTo(0, 6.6, 1.4, -4.5), -0.06, 60], [T.k1 + 1.6, 0, E, 6.6, yawTo(0, 6.6, 1.4, -4.5), -0.04, 58], [s.b, 0, E, 0, 0.05, -0.32, 60]], t).map((v, k) => (k === 3 ? z : v)); }
    case "ground": { const p = pz(t), c = kf([[s.a, 0.9, 0.45, -3.6, 0, 0.8, 0, 58], [T.ist - 0.3, 0.8, 0.3, -3.3, 0, 0.7, 0, 58], [T.ist + 0.4, 0.6, 0.06, -3.0, 0, 0.45, 0, 56], [s.b, 0.55, 0.06, -2.9, 0, 0.4, 0, 56]], t); return L(t, c[1], c[2], p + c[3], 0, c[5], p - 0.1, c[7]); }
    case "feet": return [t, 0, E, fz(t), 0, -1.25 + Math.sin(t * 0.7) * 0.03, 64];
    case "stop": { const y0 = yawTo(0, 0.3, 1.4, -4.5); return kf([[s.a, 0, E, 0.3, 0.0, -1.2, 64], [s.a + 0.6, 0, E, 0.3, y0, -0.06, 58], [T.k2 + 1.4, 0, E, 0.3, y0, -0.04, 56], [s.b, 0, E, 0.3, y0 * 0.5, -0.8, 62]], t); }
    case "fall": { if (t < T.spaet + 0.12) return [t, 0, E, 0.3, 0.07, -0.85, 62]; const u = clamp((t - T.spaet - 0.12) / 0.45);
      if (u < 1) return [t, 0, E - 2.95 * u * u, 0.3 - u * 0.3, 0.07, lerp(-0.85, -0.3, u), 64]; return kf([[T.spaet + 0.57, 0, -1.3, 0, 0.07, -0.3, 66], [T.spaet + 1.0, 0, -1.45, 0.1, 0.15, 1.15, 66], [s.b, 0.05, -1.4, 0.05, 0.3, 1.3, 64]], t); }
    case "surface": { if (t < T.s4 + 0.55) return kf([[s.a, 0.05, -1.4, 0.05, 0.3, 1.3, 64], [T.s4 + 0.55, 0, EY, -0.1, 0.13, 0.05, 62]], t);
      const y0 = yawTo(0, -0.1, 1.4, -4.5), dip = t > T.kopf - 0.1 && t < T.kopf + 1.6 ? Math.sin(clamp((t - T.kopf + 0.1) / 1.7) * Math.PI) : 0;
      return [t, Math.sin(t * 0.8) * 0.05, EY + Math.sin(t * 2.4) * 0.035 - Math.min(1, dip * 1.6) * 0.5, -0.1, y0 + Math.sin(t * 0.9) * 0.3 + Math.sin(t * 2.3) * 0.06, 0.04 + Math.sin(t * 1.7) * 0.04 - dip * 0.2, 62]; }
    case "jacket": { const sink = ramp(t, T.s6 + 1.3, s.b - 0.4); return kf([[s.a, 0, EY, -0.1, 0.2, -0.1, 62], [s.a + 0.6, 0, EY, -0.15, 0.05, -0.55, 64], [s.b, 0, EY, -0.2, -0.05, -0.62, 64]], t).map((v, k) => (k === 2 ? v - sink * 0.07 + Math.sin(t * 2.2) * 0.02 : v)); }
    case "edge": { const z = -0.45 - eout(ramp(t, T.b1 + 0.15, T.b1 + 0.6)) * 0.32 - eout(ramp(t, T.b2 + 0.15, T.b2 + 0.6)) * 0.32, dn = Math.exp(-Math.max(0, t - T.b1 - 0.15) * 5) * (t > T.b1 + 0.15) + Math.exp(-Math.max(0, t - T.b2 - 0.15) * 5) * (t > T.b2 + 0.15);
      return [t, 0, EY - dn * 0.12 + Math.sin(t * 2) * 0.02, z, Math.sin(t * 0.7) * 0.05, -0.32 - dn * 0.15, 60]; }
    case "slip": return [t, 0, EY + Math.sin(t * 2.2) * 0.02, HF() - 0.05, Math.sin(t * 0.6) * 0.06, -0.42, 60];
    case "drone": return kf([L(s.a, 0.2, 9.5, -0.6, 0, 0, -1.05, 50), L(T.r1 + 0.8, -0.4, 7.5, -0.2, 0, 0, -1.05, 50), L(T.r10 - 0.2, 2.6, 4.2, 1.8, 0, 0.2, -1.6, 52), L(T.r60 + 0.2, 3.6, 2.6, -0.2, 0, 0.3, -1.9, 54), L(s.b, 3.2, 1.6, -4.0, 0, 0.4, -1.6, 54)], t);
    case "murat": { const [mx, mz] = murPos(t); return [t, 0, EY + Math.sin(t * 2.4) * 0.03, HF() - 0.05, yawTo(0, HF(), mx, mz), 0.08, 60]; }
    case "turn": { const [mx, mz] = murPos(s.a), y0 = yawTo(0, HF(), mx, mz), u = eio(ramp(t, T.dreh - 0.1, T.dreh + 1.3)), z = lerp(HF() - 0.05, HB() - 0.42, eio(ramp(t, T.dreh + 0.9, s.b)));
      return [t, Math.sin(t * 1.1) * 0.04, EY + Math.sin(t * 2.4) * 0.03, z, lerp(y0, Math.PI, u), lerp(0.05, -0.18, u), 60]; }
    case "out": { const z0 = HB() - 0.42, push = ramp(t, T.beine, T.roll) * 0.45 + ramp(t, s.a, T.beine) * 0.15, kick = t > T.beine && t < T.roll ? Math.abs(Math.sin((t - T.beine) * 6.5)) * 0.05 : 0, ru = ramp(t, T.roll + 0.1, T.roll + 1.0);
      const y = lerp(EY, 0.21, ramp(t, T.beine, T.roll)) + kick, x = -eio(ru) * 1.1, z = z0 + push + eio(ru) * 0.25; ROLL = eio(ru) * Math.PI * 2;
      return [t, x, y + Math.sin(ru * Math.PI) * 0.12, z, Math.PI + (t > T.nicht ? Math.sin((t - T.nicht) * 0.6) * 0.06 : 0), lerp(-0.25, -0.05, ru), 60]; }
    case "end": { const z1 = HB() + 0.38, [mx, mz] = murPos(t), yM = yawTo(-1.1, z1, mx, mz);
      if (t < T.s12) return kf([[s.a, -1.1, 0.21, z1, Math.PI, -0.05, 60], [s.a + 0.9, -1.1, 0.21, z1, yM, 0.42, 58], [s.b, -1.1, 0.21, z1, yM, 0.45, 56]], t);
      return kf([[T.s12, -1.1, 0.21, z1, yM, 0.45, 56], L(T.s12 + 2.4, 3.5, 6.5, 7.5, -0.4, 0, 1.0, 54), L(T.ende, 4.2, 8.5, 9.0, -0.4, 0, 0.8, 54)], t); }
  }
}
function setupCamera(t, s) {
  ROLL = 0; const [, x, y, z, yaw, pitch, fov] = camFor(s, t);
  const walk = s.n === "shore" ? ramp(t, s.a + 0.6, s.a + 1.0) : s.n === "feet" ? 1 - ramp(t, T.risse + 0.6, T.risse + 0.9) : 0, bob = walk * Math.sin(t * 9) * 0.04;
  const shk = (s.n === "fall" && t > T.spaet - 0.1 && t < T.spaet + 0.6 ? 0.035 : 0) + (s.n === "feet" && Math.abs(t - T.risse) < 0.3 ? 0.012 : 0) + (s.n === "edge" && (Math.abs(t - T.b1 - 0.2) < 0.25 || Math.abs(t - T.b2 - 0.2) < 0.25) ? 0.02 : 0);
  CAM.position.set(x + (noise(t * 30, 1)) * shk, y + bob + (noise(t * 30, 2)) * shk, z); CAM.fov = fov; CAM.updateProjectionMatrix();
  CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch + noise(t * 25, 3) * shk, -yaw, Math.sin(t * 0.45) * 0.008 + walk * Math.sin(t * 4.5) * 0.01 + ROLL); CAM.updateMatrixWorld(true);
}
// ---------- Szene pro Zeitpunkt ----------
const _col = new THREE.Color(), _v = V3(), _q2 = new THREE.Quaternion(), _e2 = new THREE.Euler();
const UNDER = () => CAM.position.y < WATER_Y - 0.03;
function lightsFor(t) {
  SC.background = null; SKY.visible = true; SC.fog = FOG; R3.toneMappingExposure = 1.0; WHOLE.material = WMAT; RAYS.forEach((r) => (r.visible = false)); SNOW.visible = true;
  SUNL.position.set(CAM.position.x + 24, 30, CAM.position.z + 14); SUNL.target.position.set(CAM.position.x, 0, CAM.position.z - 3);
  if (UNDER()) { SC.fog = UFOG; SC.background = _col.set("#062a32"); SKY.visible = false; SNOW.visible = false; WHOLE.material = WUND; RAYS.forEach((r) => (r.visible = true)); }
}
// Hand an Weltposition legen (flach, Blick-Gier der Kamera)
function handAt(h, wx, wy, wz, yaw, rx = 0, rz = 0) { h.g.visible = true; _v.set(wx, wy, wz); CAM.worldToLocal(_v); h.g.position.copy(_v); _e2.set(rx, -yaw, rz, "YXZ"); _q2.setFromEuler(_e2); h.g.quaternion.copy(CAM.quaternion).invert().multiply(_q2); }
function handCam(h, x, y, z, rx = 0.15, ry = 0, rz = 0) { h.g.visible = true; h.g.position.set(x, y, z); h.g.rotation.set(rx, ry, rz); }
const talkM = (t, a, b, k = 2.5) => (t > a && t < b ? 1 + Math.abs(Math.sin(t * 11)) * k : 1);
function placeP(p, x, z, mode, t) { posePerson(p, t, mode); p.g.position.x = x; p.g.position.z = z; p.g.rotation.x = 0; p.g.visible = true; }
function face(p, x, z) { p.g.rotation.y = Math.atan2(x - p.g.position.x, z - p.g.position.z); }
function slabAt(o, ang, y) { o.m.quaternion.setFromAxisAngle(o.ax, ang); o.m.position.set(o.mid.x, y, o.mid.z); o.m.visible = y > -3; }
function updateScene(t, s) {
  showSet("LAKE"); lightsFor(t); HANDS.visible = false; HAND.forEach((h) => (h.g.visible = false)); PLAYER.g.visible = MEBODY.g.visible = BRANCH.visible = false; puffs(t, []); bubbles(t, false); WET.visible = false;
  const cx = CAM.position.x, cz = CAM.position.z, sp = T.spaet;
  snowfall(t, CAM.position);
  // Risse + Einbruch
  const crp = t < T.s2 ? 0 : t < T.risse ? ramp(t, T.s2 + 0.8, T.s2 + 1.0) * 0.08 : t < T.k2 ? 0.08 + ramp(t, T.risse, T.risse + 1.4) * 0.32 : t < sp ? 0.4 + ramp(t, T.k2 + 0.6, sp) * 0.6 : 1;
  cracks(crp, t < sp + 0.1 ? 0 : t < T.b1 + 0.15 ? 1 : t < T.b2 + 0.15 ? 2 : 3);
  SLABS.forEach((o, i) => { const t0 = sp + 0.08 + i * 0.03, u = ramp(t, t0, t0 + 0.45); const dr = eout(ramp(t, t0 + 0.3, t0 + 1.6)) * 0.7; slabAt(o, eout(u) * (1.35 + rnd(i, 4) * 0.3), -0.05 - ramp(t, t0 + 0.3, t0 + 1.6) * 0.35); const d = Math.hypot(o.mid.x, o.mid.z) || 1; o.m.position.x += o.mid.x / d * dr; o.m.position.z += o.mid.z / d * dr; });
  RIMS.forEach((o, i) => { const t0 = (i ? T.b2 : T.b1) + 0.15, u = ramp(t, t0, t0 + 0.4); slabAt(o, eout(u) * 1.35, -ramp(t, t0 + 0.3, t0 + 2.5) * 3.2); });
  CHUNKS.forEach((m, i) => { m.visible = t > sp + 0.35; if (!m.visible) return; const a = rnd(i, 3) * 6.283 + t * 0.05 * (i % 2 ? 1 : -1), r = 0.55 + rnd(i, 4) * 0.35; let x = Math.cos(a) * r, z = Math.sin(a) * r * 0.95 - 0.1;
    if (Math.hypot(x - cx, z - cz) < 0.35) { const d = Math.hypot(x - cx, z - cz) || 1; x = cx + (x - cx) / d * 0.35; z = cz + (z - cz) / d * 0.35; } m.position.set(x, WATER_Y + 0.025 + Math.sin(t * 2 + i) * 0.01, z); m.rotation.set(Math.sin(t * 1.3 + i) * 0.08, a, Math.cos(t * 1.1 + i) * 0.08); });
  WHOLE.visible = t > sp + 0.1; if (WHOLE.visible) waves(t, cx, cz, t < sp + 2 ? 2.2 - ramp(t, sp, sp + 2) * 1.5 : 0.7 + (s.n === "out" && t < T.roll ? 0.6 : 0));
  STEPM.emissiveIntensity = t > T.da - 0.2 ? 0.9 * Math.exp(-Math.max(0, t - T.da - 0.6) * 0.9) * (0.75 + 0.25 * Math.sin(t * 8)) : 0; STEPM.opacity = 0.55 + STEPM.emissiveIntensity * 0.4;
  // Murat
  const [mx, mz, mm] = murPos(t); placeP(MUR, mx, mz, mm, t); MUR.mouth.scale.y = 1;
  if (mm === "stand") face(MUR, cx, cz); else face(MUR, mx + (mm === "run" && t > T.k4 - 2 ? -1 : 1), mz + (t > T.k4 - 2 ? 1 : 0.3));
  if (t < T.s1) { MUR.mouth.scale.y = talkM(t, T.k1, T.s1, 2.5); MUR.arms[1].rotation.x = -2.6 + Math.sin(t * 9) * 0.35; MUR.arms[1].rotation.z = 0.3; if (t > T.k1) MUR.arms[0].rotation.x = -0.6; }
  else if (t < sp) { if (t > T.k2 - 0.3) { MUR.arms.forEach((a, k) => { a.rotation.x = -1.45; a.rotation.z = (k ? 1 : -1) * 0.15; }); MUR.mouth.scale.y = talkM(t, T.k2, T.s3, 3); MUR.g.rotation.x = -0.08; } }
  else if (t < T.k3 + 0.5) { MUR.arms.forEach((a, k) => { a.rotation.x = -2.9; a.rotation.z = (k ? 1 : -1) * 0.5; }); MUR.mouth.scale.y = t < T.s4 + 2 ? 3 : 1.6; MUR.head.rotation.x = Math.sin(t * 3) * 0.08; MUR.mouth.scale.y = Math.max(MUR.mouth.scale.y, talkM(t, T.k3, T.s10, 3));
    if (t > sp + 0.5 && t < T.k3) { MUR.g.rotation.x = 0.0; } }
  else if (t < T.k4 - 1.6) { MUR.mouth.scale.y = talkM(t, T.k3, T.s10, 3); }
  if (t > T.k3 + 2.4) { BRANCH.visible = true; MUR.arms[1].rotation.x = mm === "run" ? -1.0 : -0.9; MUR.arms[1].updateMatrixWorld(true); _v.set(0, -0.5, 0); MUR.arms[1].localToWorld(_v); BRANCH.position.copy(_v); BRANCH.rotation.set(0.9, MUR.g.rotation.y, 0); }
  if (t > T.k4 + 0.4) { MUR.mouth.scale.y = talkM(t, T.k4, T.s12, 2.5); if (t > T.nie) { MUR.g.position.y = Math.abs(Math.sin(t * 5)) * 0.08; MUR.arms[0].rotation.x = -2.8; MUR.arms[0].rotation.z = -0.4; } }
  // Spieler (Außensicht)
  if (s.n === "hook") { placeP(PLAYER, 0, 6.4, "stand", t); PLAYER.g.rotation.y = Math.PI; }
  if (s.n === "ground") { placeP(PLAYER, 0, pz(t), "walk", t); PLAYER.g.rotation.y = Math.PI; PLAYER.head.rotation.x = 0.3; }
  if (s.n === "drone") { placeP(PLAYER, 0, HF() - 0.05, "stand", t); PLAYER.g.position.y = -1.18 + Math.sin(t * 2.4) * 0.03; PLAYER.g.rotation.y = Math.PI + Math.sin(t * 0.5) * 0.2; PLAYER.arms.forEach((a, k) => { a.rotation.x = -1.35 + Math.sin(t * 3 + k * 2) * 0.12; a.rotation.z = (k ? 1 : -1) * 0.25; }); PLAYER.head.rotation.x = -0.2; }
  if (s.n === "end" && t > T.s12) { const z1 = HB() + 0.38; PLAYER.g.visible = true; posePerson(PLAYER, t, "stand"); PLAYER.g.position.set(-1.1, 0.15, z1 - 0.8); PLAYER.g.rotation.set(-Math.PI / 2, 0, 0); PLAYER.arms[0].rotation.z = -0.5; PLAYER.arms[1].rotation.z = 0.5; }
  // eigener Körper beim Runterschauen
  if (s.n === "feet" || s.n === "stop" || (s.n === "fall" && t < sp + 0.12)) { MEBODY.g.visible = true; posePerson(MEBODY, t, s.n === "feet" && t < T.risse + 0.9 ? "walk" : "stand"); MEBODY.g.position.set(cx, 0, cz + 0.24); MEBODY.g.rotation.y = Math.PI; MEBODY.arms.forEach((a) => (a.rotation.x = 0)); if (s.n === "stop" && t > T.k2 + 1.4) MEBODY.arms.forEach((a, k) => { a.rotation.z = (k ? 1 : -1) * 0.6; }); }
  // Hände (Ich-Perspektive)
  const wetU = t < T.s6 ? 0 : ramp(t, T.s6 + 0.3, T.s6 + 2.0); SLEEVE.color.set(MEOPT.top).lerp(_col.set("#7a3410"), wetU); MAT(MEOPT.top).color.set(MEOPT.top).lerp(_col.set("#7a3410"), wetU);
  if (s.n === "jacket" || s.n === "surface" && t > T.s4 + 0.55) { MEBODY.g.visible = true; posePerson(MEBODY, t, "stand"); MEBODY.g.position.set(cx, CAM.position.y - 1.62 - (s.n === "jacket" ? ramp(t, T.s6 + 1.3, s.b) * 0.08 : 0), cz + 0.12); MEBODY.g.rotation.set(0.15, Math.PI, 0); MEBODY.legs.forEach((l, k) => (l.rotation.x = Math.sin(t * 3 + k * 3) * 0.4)); MEBODY.arms.forEach((a, k) => { a.rotation.x = -0.7 + Math.sin(t * 3 + k) * 0.2; a.rotation.z = (k ? 1 : -1) * 0.5; }); }
  const yaw = -CAM.rotation.y;
  if (s.n === "surface" && t > T.s4 + 0.55) { HANDS.visible = true; HAND.forEach((h, k) => { const ph = Math.sin(t * 5 + k * 2); handCam(h, (k ? 1 : -1) * (0.1 + ph * 0.015), -0.2 + ph * 0.03, -0.62, 0.4, (k ? -1 : 1) * 0.3, (k ? 1 : -1) * 0.4); }); }
  if (s.n === "jacket") { HANDS.visible = true; HAND.forEach((h, k) => { const ph = Math.sin(t * 2 + k * 2); handAt(h, cx + (k ? 0.16 : -0.16), WATER_Y + 0.005 + ph * 0.012, cz - 0.5, yaw, 0.1, (k ? 1 : -1) * 0.3); }); }
  if (s.n === "edge") { HANDS.visible = true; const r1 = t < T.b1 + 0.15, reach = r1 ? ramp(t, s.a + 0.1, s.a + 0.6) : ramp(t, T.g2, T.g2 + 0.45), drop = r1 ? 0 : t < T.g2 ? 1 : 0;
    const zE = r1 ? HF() - 0.12 : HF() - 0.5, falling = (t > T.b1 + 0.15 && t < T.g2) || t > T.b2 + 0.15;
    HAND.forEach((h, k) => { const x = cx + (k ? 0.16 : -0.16), zr = lerp(cz - 0.3, zE, eout(reach)), yr = falling ? WATER_Y - 0.08 : lerp(WATER_Y - 0.05, 0.02, eout(reach)); handAt(h, x, yr, falling ? cz - 0.35 : zr, yaw, falling ? 0.4 : -0.05, 0); }); }
  if (s.n === "slip") { HANDS.visible = true; WET.visible = true; WET.position.z = HF() - 0.75 - 0.3; HAND.forEach((h, k) => { const ph = ((t - s.a + k * 0.15) % 1.3) / 1.3, u = ph < 0.25 ? eout(ph / 0.25) : 1 - eio((ph - 0.25) / 0.75);
      handAt(h, cx + (k ? 0.15 : -0.15), 0.015 + (ph < 0.25 ? Math.sin(ph / 0.25 * Math.PI) * 0.05 : 0), lerp(HF() - 0.8 + 0.05, HF() - 0.8 - 0.4, u), yaw, -0.05, (k ? 1 : -1) * 0.1); }); }
  if (s.n === "murat" || (s.n === "turn" && t < T.dreh + 0.6)) { HANDS.visible = true; HAND.forEach((h, k) => handAt(h, cx + (k ? 0.15 : -0.15) * Math.cos(yaw) , 0.015, cz - 0.3 * Math.cos(yaw), yaw, -0.05, 0)); }
  if (s.n === "out" && t < T.roll + 0.1) { HANDS.visible = t > T.s11 + 0.25; const reach = eout(ramp(t, T.s11 + 0.25, T.s11 + 0.9)); HAND.forEach((h, k) => { const sw = t > T.beine ? Math.sin((t - T.beine) * 6.5 + k * Math.PI) * 0.02 : 0;
      handAt(h, cx + (k ? -0.19 : 0.19), lerp(WATER_Y - 0.05, 0.02, reach), cz + lerp(0.25, 0.42, reach) + sw, yaw, -0.08, 0); }); }
  // Atem + Blasen
  if (!UNDER()) { if (s.n === "surface" || s.n === "jacket" || s.n === "edge" || s.n === "slip" || s.n === "murat" || s.n === "turn") { const P = []; const st = t > T.luft - 0.2 && t < T.s5 + 0.6 ? 0.45 : 1.1; for (let x = T.s4 + 0.6; x < t + 0.01; x += st) if (t - x < 1.1) P.push(x); puffs(t, P); }
    if (s.n === "shore" || s.n === "feet" || s.n === "stop") puffs(t, [Math.floor(t / 1.6) * 1.6, Math.floor(t / 1.6) * 1.6 - 1.6]); }
  else bubbles(t, true, s.n === "fall" ? 1 - ramp(t, sp + 0.6, sp + 1.3) * 0.7 : t < T.kopf + 0.4 ? 0.8 : 0.3);
}
// ---------- Rendern ----------
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0;
  const s = sceneAt(t); setupCamera(t, s); updateScene(t, s); CAM.updateMatrixWorld(true);
  const src = render3D(); const under = UNDER();
  composite(src, { tint: under ? "rgba(30,150,160,0.4)" : "rgba(150,195,235,0.2)", vig: under ? 0.65 : 0.32, soft: under ? 0.55 : 0, blur: under ? 7 : 9, mid0: s.n === "drone" || s.n === "hook" ? 0.3 : 0.26, mid1: 0.78 });
  screen();
  const cold = clamp((t > T.s4 && t < T.k4 ? 1 : 0) * (0.5 + ramp(t, T.s4, T.k3) * 0.5)) * (s.n === "drone" ? 0 : 1); if (cold > 0 && !under) frost(cold, t);
  for (const c of [[T.s1, 0.25], [T.s2, 0.2], [T.s9, 0.3], [T.k3, 0.25], [T.k4, 0.25]]) if (t > c[0] - c[1] && t < c[0] + c[1]) BLACK = Math.max(BLACK, 1 - Math.abs(t - c[0]) / c[1]);
  if (t > T.spaet + 0.5 && t < T.spaet + 0.85) WHITE = 0.7 * (1 - (t - T.spaet - 0.5) / 0.35);
  if (t > T.s4 + 0.5 && t < T.s4 + 0.75) WHITE = Math.max(WHITE, 0.45 * (1 - (t - T.s4 - 0.5) / 0.25));
  if (t > T.s12 + 0.2) BLACK = Math.max(BLACK, 0.5 * ramp(t, T.s12 + 0.2, T.s12 + 0.8));
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  hud(t);
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
