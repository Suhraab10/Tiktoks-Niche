// ===== Video 22b: durchgehende Ego-Verfolgungsjagd – Strecke, Kamera, Figuren, Rendern =====
let BLACK = 0, WHITE = 0, RED = 0;
const E = 1.7;
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, -(tz - z));
const pitTo = (x, y, z, tx, ty, tz) => Math.atan2(ty - y, Math.hypot(tx - x, tz - z));
const L = (t, x, y, z, tx, ty, tz, fov) => [t, x, y, z, yawTo(x, z, tx, tz), pitTo(x, y, z, tx, ty, tz), fov];
function kf(K, t, yi = 4) { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1] || A; const u = eio(clamp((t - A[0]) / Math.max(0.01, B[0] - A[0]))); return A.map((v, k) => { let w = B[k]; if (k === yi) { while (w - v > Math.PI) w -= 2 * Math.PI; while (w - v < -Math.PI) w += 2 * Math.PI; } return lerp(v, w, u); }); }
// Gierwinkel-Keyframes vorab entfalten (sonst springt die Kamera bei ±π)
function unwrapK(K, yi) { for (let i = 1; i < K.length; i++) { while (K[i][yi] - K[i - 1][yi] > Math.PI) K[i][yi] -= 2 * Math.PI; while (K[i][yi] - K[i - 1][yi] < -Math.PI) K[i][yi] += 2 * Math.PI; } return K; }
const bump = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
const pulse = (t, t0, a, b) => (t < t0 ? ramp(t, t0 - a, t0) : 1 - ramp(t, t0, t0 + b));
// ---------- Zeitpunkte ----------
const V0 = () => T.motor + 0.05, V1 = () => V0() + 0.75, AE = () => T.j1 + 1.95, LS = () => T.leiter + 0.18, LT = () => T.s7 - 0.25;
const JL = 45.3, J2 = () => T.dusp + 0.05, J2L = () => J2() + 0.7;
const PI_ = () => T.schlag + 0.18, UI_ = () => T.haust + 0.18;
const warp = (u) => u + 0.12 * Math.sin(2 * Math.PI * u);
// ---------- Wo bist du? (Bodenposition x, Bodenhöhe y, z) ----------
function meAt(t) {
  if (t < T.renn) return [0, 0, 0];
  if (t < V0()) { const u = (t - T.renn) / (V0() - T.renn); const x = -0.9 * ramp(t, T.renn, T.renn + 0.35) * (1 - ramp(t, T.renn + 0.9, T.renn + 1.6)) + Math.sin(t * 2.3) * 0.55 * ramp(t, T.renn + 1.2, T.renn + 1.9) * (1 - ramp(t, V0() - 0.5, V0())); return [x, 0, -33.2 * (0.3 * u * u + 0.7 * u)]; }
  if (t < V1()) { const u = (t - V0()) / (V1() - V0()); return [0, Math.sin(u * Math.PI) * 1.0, lerp(-33.2, -37.4, u)]; }
  if (t < T.j1) { const u = (t - V1()) / (T.j1 - V1()); return [0, 0, lerp(-37.4, -45, u)]; }
  if (t < T.s6) { const u = clamp((t - T.j1) / (AE() - T.j1)); return [lerp(0, 0.4, u), 0, lerp(-45, -67.4, u)]; }
  if (t < LS()) { const u = eio(ramp(t, LS() - 0.3, LS())); return [lerp(0.4, LAD.x, u), 0, lerp(-67.4, -69.25, u)]; }
  if (t < LT()) { const u = (t - LS()) / (LT() - LS()); return [LAD.x, (R1H - 0.15) * u, -69.25]; }
  if (t < T.s7) { const u = (t - LT()) / (T.s7 - LT()); return [lerp(LAD.x, 0.9, u), lerp(R1H - 0.15, R1H, u) + Math.sin(u * Math.PI) * 0.3, lerp(-69.25, -71.2, u)]; }
  if (t < T.hub) { const u = eio(ramp(t, T.s7, T.s7 + 0.7)); return [lerp(0.9, 0.6, u), R1H, lerp(-71.2, -72.0, u)]; }
  if (t < 41.6) { const u = (t - T.hub) / (41.6 - T.hub), z = lerp(-72.0, -84, u); return [0.6 + 1.7 * Math.sin(clamp((-72 - z) / 6.5) * Math.PI), R1H, z]; }
  if (t < T.spring) { const u = (t - 41.6) / (T.spring - 41.6); return [0.6, R1H, lerp(-84, -95.4, u)]; }
  if (t < JL) { const u = warp(ramp(t, T.spring, JL)); return [0.6, lerp(R1H, R2H, u) + Math.sin(u * Math.PI) * 1.6, lerp(-95.4, -103.6, u)]; }
  if (t < 45.85) return [0.6, R2H, lerp(-103.6, -105.3, eout(ramp(t, JL, 45.85)))];
  if (t < T.s12) return [0.6, R2H, -105.3];
  if (t < J2()) { const u = ramp(t, T.s12, J2()); return [0.6, R2H, lerp(-105.3, -117.4, u * 0.85 + u * u * 0.15)]; }
  const c = 0.6 - trainX(J2L());
  if (t < J2L()) { const u = (t - J2()) / (J2L() - J2()); return [lerp(0.6, trainX(t) + c, u), lerp(R2H, TRH, u) + Math.sin(u * Math.PI) * 0.9, lerp(-117.4, TZ, u)]; }
  return [trainX(t) + c, TRH, TZ];
}
const heading = (t) => { const a = meAt(t), b = meAt(t + 0.12); return Math.hypot(b[0] - a[0], b[2] - a[2]) < 1e-4 ? 0 : yawTo(a[0], a[2], b[0], b[2]); };
// Zeit, zu der du (im Platz-Sprint) die Tiefe z erreichst
function timeAtZ(z) { let a = T.renn, b = V0(); for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (meAt(m)[2] > z) a = m; else b = m; } return (a + b) / 2; }
// ---------- Szenen ----------
const SCN = () => [[6.0, "drone"], [T.j1, "pov"], [T.s6, "cctv"], [T.hub, "pov2"], [41.6, "heli"], [43.55, "pov3"], [JL, "slowmo"], [49.0, "pov4"], [T.s13, "train"], [1e9, "pov5"]];
function sceneAt(t) { const S = SCN(); for (let i = 0; i < S.length; i++) if (t < S[i][0]) return { n: S[i][1], a: i ? S[i - 1][0] : 0, b: S[i][0] }; }
const isPov = (s) => s.n.startsWith("pov");
let _K = null; function KEYS() { if (_K) return _K; const P = yawTo(0, 0, POINTER.home.x, POINTER.home.z);
  _K = { pov: unwrapK([[6.0, 0.02, 0.15, 58], [7.6, 0.04, 0.18, 52], [8.4, -0.78, 0.4, 60], [9.1, -0.85, 0.36, 60], [9.8, 0.8, 0.38, 60], [10.3, 0.7, 0.08, 62], [11.0, -0.15, -0.05, 62], [11.85, -0.2, 0.0, 62], [12.15, P, 0.03, 56], [14.4, P, 0.03, 54], [14.85, 1.0, 0.05, 64], [15.35, -1.1, 0.05, 64], [15.85, 2.3, 0.02, 64], [16.5, 0.9, 0.0, 64], [16.95, 0.12, 0.08, 68], [19.3, 0.05, 0.06, 68], [19.7, 0.0, -0.3, 66], [20.1, 0.0, -0.08, 70], [26.5, 0.0, -0.08, 70]], 1),
    pov2: unwrapK([[T.s6, 0, 0.08, 64], [28.9, -0.8, 0.12, 64], [29.15, 0.35, 0.1, 64], [29.45, 2.85, -0.02, 66], [29.82, 2.95, -0.02, 66], [30.08, 0.12, 0.7, 64], [30.4, 0.05, 0.66, 64], [31.18, 0.05, 0.66, 64], [31.4, 2.7, -0.95, 66], [31.72, 2.75, -0.98, 66], [31.98, 0.05, 0.66, 64], [32.2, 0.0, 0.35, 64], [32.55, 0.0, -0.02, 62], [33.3, -0.1, -0.03, 62], [34.0, -0.25, 0.0, 58], [39.5, 0.0, -0.35, 62], [39.75, 0.3, 0.1, 64], [40.15, 0.95, 0.6, 62], [40.4, 0.97, 0.62, 60]], 1),
    pov4: unwrapK([[JL, 0, -0.1, 64], [45.85, 0, -0.1, 64], [46.2, 3.0, 0.32, 60], [46.65, 3.1, 0.35, 58], [47.05, 6.28, -0.05, 70], [47.4, 5.73, -0.02, 70], [47.85, 6.13, -0.25, 70], [48.15, 6.23, -0.35, 70], [48.6, 6.38, -0.6, 72], [48.85, 6.48, -0.3, 70], [49.0, 6.58, -0.2, 70]], 1),
    pov5: [[T.s13, 1.5, -0.05, 70], [50.85, 1.45, 0.05, 68], [51.3, 1.5, 0.32, 66], [52.3, 1.45, 0.0, 66], [55.8, 1.3, 0.05, 64], [60.5, 1.25, 0.08, 60]] }; return _K; }
// Kopf-Weltposition einer Figur
const headPos = (p) => p.head.getWorldPosition(_v.set(0, 0, 0)).clone();
const _v = V3();
// ---------- Wackeln / Laufen ----------
function shakeAmp(t) { let a = 0; const imp = [[T.g1 + 0.1, 0.9, 0.5], [PI_(), 1.4, 0.5], [V0() + 0.05, 0.6, 0.35], [V1() - 0.05, 0.9, 0.4], [37.15, 0.5, 0.3], [UI_(), 1.3, 0.5], [JL, 1.7, 0.7], [J2L(), 1.1, 0.5], [T.verd, 0.5, 0.4]];
  for (const b of BLOCK) imp.push([b.tPass, 0.55, 0.3]);
  for (const [t0, k, d] of imp) if (t > t0 && t < t0 + d) a += k * (1 - (t - t0) / d) ** 2;
  if (t > T.g1 + 0.1 && t < PI_()) a += 0.45; if (t > 39.9 && t < 43.55) a += 0.3; if (t > LS() && t < LT()) a += 0.15; if (t > J2L()) a += 0.22; return a; }
function runK(t) { if ((t > T.renn && t < V0() - 0.1) || (t > V1() && t < T.j1) || (t > 41.6 && t < T.spring) || (t > T.s12 + 0.3 && t < J2())) return 1; if (t > T.s7 && t < T.s7 + 0.7) return 0.4; return 0; }
// ---------- Kamera ----------
function camFor(s, t) {
  const m = meAt(t);
  switch (s.n) {
    case "drone": return kf([L(0, 5, 44, 42, 0, 14, -30, 50), L(3.3, 3.5, 20, 22, 0, 12, -40, 52), L(6.0, 1.2, 3.0, 5.5, 0, 3.2, -14, 56)], t);
    case "cctv": { const u = ramp(t, s.a, s.b); return L(t, 0, 8.0, -44.9, 0.3, 0, lerp(-56, -63, u), 62); }
    case "heli": { const u = ramp(t, s.a, s.b); return L(t, -2 + u * 0.6, 11.0, -91 + u * 1.2, 2.5, 14.5, -77, 70); }
    case "slowmo": { const u = ramp(t, s.a, s.b); return L(t, lerp(13, 11, u), lerp(9.0, 9.6, u), lerp(-97.5, -101.5, u), 0.6, 9.6, -99.5, 46); }
    case "train": { const u = ramp(t, s.a, s.b), tx = trainX(t); return L(t, tx + 6.5 - u * 1.2, 9.3, TZ - 2.8, tx - 2.15, 8.4, TZ, 52); }
  }
  // ---- Ego-Perspektive ----
  let yaw = 0, pitch = 0, fov = 64, eye = E, roll = 0;
  if (s.n === "pov") { const k = kf(KEYS().pov, t, 1); [, yaw, pitch, fov] = k;
    if (t > 20.1) { yaw = heading(t) + Math.sin(t * 1.7) * 0.05; pitch = kf([[20.1, -0.08], [V0() - 0.25, -0.1], [V0() + 0.1, -0.6], [V1() - 0.1, -0.15], [V1() + 0.2, -0.05], [26.5, -0.05]], t, -1)[1]; fov = 70; for (const b of BLOCK) yaw += b.side * 0.12 * pulse(t, b.tPass, 0.15, 0.3); } }
  if (s.n === "pov2") { [, yaw, pitch, fov] = kf(KEYS().pov2, t, 1);
    const wD = bump(t, 33.5, 34.0, 39.45, 39.9); if (wD > 0) { const h = headPos(ROOFG), c = V3(m[0], m[1] + eye, m[2]); let yD = yawTo(c.x, c.z, h.x, h.z); while (yD - yaw > Math.PI) yD -= 2 * Math.PI; while (yD - yaw < -Math.PI) yD += 2 * Math.PI; yaw = lerp(yaw, yD, wD); pitch = lerp(pitch, pitTo(c.x, c.y, c.z, h.x, h.y - 0.1, h.z), wD); }
    eye -= 0.5 * bump(t, 36.95, 37.15, 37.55, 37.95);
    const wH = ramp(t, 39.7, 40.1); if (wH > 0) { const h = HELI.position, c = V3(m[0], m[1] + eye, m[2]); let yH = yawTo(c.x, c.z, h.x, h.z); while (yH - yaw > Math.PI) yH -= 2 * Math.PI; while (yH - yaw < -Math.PI) yH += 2 * Math.PI; yaw = lerp(yaw, yH, wH); pitch = lerp(pitch, pitTo(c.x, c.y, c.z, h.x, h.y - 1, h.z), wH); } }
  if (s.n === "pov3") { yaw = heading(t); pitch = kf([[41.6, -0.1], [42.9, -0.15], [43.3, -0.35], [43.55, -0.1]], t, -1)[1]; fov = 72; }
  if (s.n === "pov4") { [, yaw, pitch, fov] = kf(KEYS().pov4, t, 1); if (t < 45.85) { pitch = -0.25 - 2 * Math.PI * eio(ramp(t, 45.33, 45.83)); eye = E - 1.0 * bump(t, JL, 45.4, 45.7, 45.95); } }
  if (s.n === "pov5") { [, yaw, pitch, fov] = kf(KEYS().pov5, t, 1); eye = 1.0; const w = bump(t, 52.9, 53.4, 55.3, 55.9); if (w > 0) { const S = VERD.g.position; let yS = yawTo(m[0], m[2], S.x, S.z); yaw = lerp(yaw, yS, w); pitch = lerp(pitch, pitTo(m[0], m[1] + eye, m[2], S.x, S.y, S.z), w); fov = lerp(fov, 56, w); } }
  // Laufen, Atmen, Wackeln
  const rk = runK(t), ph = t * Math.PI * 2 * 2.7; eye += (Math.abs(Math.sin(ph)) * 0.07 - 0.035) * rk; roll += Math.sin(ph) * 0.025 * rk; pitch += Math.abs(Math.cos(ph)) * 0.015 * rk; fov += 6 * rk;
  yaw += Math.sin(t * 0.9) * 0.01; pitch += Math.sin(t * 1.3) * 0.008;
  const a = shakeAmp(t); yaw += noise(t * 24, 4) * 0.03 * a; pitch += noise(t * 24, 3) * 0.03 * a; roll += noise(t * 20, 5) * 0.04 * a;
  const zc = s.n === "pov2" && t > LS() - 0.1 && t < LT() ? 0.3 * bump(t, LS() - 0.1, LS() + 0.2, LT() - 0.2, LT()) : 0;
  return [t, m[0] + noise(t * 28, 1) * 0.035 * a, m[1] + eye + noise(t * 28, 2) * 0.035 * a, m[2] + zc, yaw, pitch, fov, roll];
}
function setupCamera(t, s) { const [, x, y, z, yaw, pitch, fov, roll = 0] = camFor(s, t); CAM.position.set(x, y, z); CAM.fov = fov; CAM.updateProjectionMatrix(); CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch, -yaw, roll + (isPov(s) ? 0 : Math.sin(t * 0.45) * 0.006)); CAM.updateMatrixWorld(true); }
// ---------- Licht ----------
const _col = new THREE.Color();
function lights(t, s) { const F = isPov(s) ? CAM.position : (s.n === "drone" ? V3(0, 0, -6) : s.n === "cctv" ? V3(0, 0, -58) : V3(meAt(t)[0], meAt(t)[1], meAt(t)[2])); const wide = !isPov(s);
  skyU.top.value.set("#3a2f6e"); skyU.hor.value.set("#ffb27a"); FOG.color.set("#c08a7a"); FOG.near = 50; FOG.far = 480; SC.fog = FOG; HEMI.color.set("#ffc8a0"); HEMI.groundColor.set("#3a3050"); HEMI.intensity = 0.9; SUNL.color.set("#ff9a50"); SUNL.intensity = 2.5; R3.toneMappingExposure = 1.12;
  const r = wide ? 34 : 16; Object.assign(SUNL.shadow.camera, { left: -r, right: r, top: r, bottom: -r }); SUNL.shadow.camera.updateProjectionMatrix();
  SUNL.position.set(F.x - 34, F.y + 24, F.z - 52); SUNL.target.position.set(F.x, F.y, F.z); }
// ---------- Hände ----------
function hp(k, x, y, z, rx, ry = 0, rz = 0) { const h = HAND[k].g; h.visible = true; h.position.set(x, y, z); h.rotation.set(rx, ry, rz); }
const P_IDLE = (k, t) => { const sd = k ? 1 : -1; hp(k, sd * 0.17, -0.31 + Math.sin(t * 2.5 + k) * 0.006, -0.42, 0.25, -sd * 0.15, sd * 0.1); };
const P_GUARD = (k, t, lo = 0) => { const sd = k ? 1 : -1; hp(k, sd * 0.12, -0.19 - lo + Math.sin(t * 3 + k) * 0.008, -0.4, 1.0, -sd * 0.1, -sd * 0.2); };
const P_RUN = (k, t) => { const sd = k ? 1 : -1, ph = Math.sin(t * Math.PI * 2 * 2.7 + k * Math.PI); hp(k, sd * 0.15, -0.28 + ph * 0.06, -0.42 + ph * 0.1, 0.55 + ph * 0.35, 0, sd * 0.25); };
const P_SHOVE = (k, e) => { const sd = k ? 1 : -1; hp(k, sd * (0.1 + 0.16 * e), -0.2 + 0.03 * e, -0.42 - 0.22 * e, 1.25, -sd * 0.4 * e, 0); };
const P_PUNCH = (k, e) => { const sd = k ? 1 : -1; hp(k, sd * 0.15 * (1 - e), -0.25 + 0.17 * e, -0.38 - 0.3 * e, 0.15 + 0.1 * e, -sd * 0.15 * e, 0); };
const P_UPPER = (k, e) => { const sd = k ? 1 : -1; hp(k, sd * 0.12 * (1 - e) + sd * 0.02, -0.32 + 0.3 * e, -0.4 - 0.18 * e, 0.2 + 1.0 * e, 0, 0); };
const P_PLANT = (k) => { const sd = k ? 1 : -1; hp(k, sd * 0.17, -0.36, -0.5, -0.35, 0, sd * 0.15); };
const P_CLIMB = (k, t) => { const sd = k ? 1 : -1, ph = (t * 2.6 + k * 0.5) % 1, u = ph < 0.45 ? eio(ph / 0.45) : 1 - eio((ph - 0.45) / 0.55); hp(k, sd * 0.14, -0.18 + 0.36 * u, -0.3, 1.35, 0, 0); };
const P_COVER = (k) => hp(k, -0.13, 0.1, -0.36, 1.35, 0.35, 0.3);
const P_HOLD = (k, t) => { const sd = k ? 1 : -1; hp(k, sd * 0.2, -0.4 + noise(t * 12, k) * 0.004, -0.46, -0.25, 0, sd * 0.2); };
function hands(t, s) { HAND.forEach((h) => (h.g.visible = false)); HANDS.visible = isPov(s); if (!HANDS.visible) return;
  const both = (f) => { f(0); f(1); };
  if (s.n === "pov") {
    if (t < 16.2) return both((k) => P_IDLE(k, t));
    if (t < T.g1) return both((k) => P_GUARD(k, t, 0.05 * (1 - ramp(t, 16.2, 16.6))));
    if (t < T.schlag) return both((k) => P_SHOVE(k, 0.45 + noise(t * 9, k) * 0.15));
    if (t < 19.6) { P_GUARD(0, t); P_PUNCH(1, pulse(t, PI_(), 0.18, 0.3)); return; }
    if (t < T.renn) return both((k) => P_GUARD(k, t));
    if (t > V0() - 0.15 && t < V1() - 0.1) return both((k) => P_PLANT(k));
    both((k) => P_RUN(k, t)); for (const b of BLOCK) { const e = pulse(t, b.tPass, 0.14, 0.2); if (e > 0) P_SHOVE(b.side > 0 ? 1 : 0, e); } return; }
  if (s.n === "pov2") {
    if (t < LS()) return both((k) => P_GUARD(k, t, 0.08));
    if (t < LT()) { if (t > 31.3 && t < 31.88) return; return both((k) => P_CLIMB(k, t)); }
    if (t < T.s7) return both((k) => P_PLANT(k));
    if (t < 33.9) return both((k) => P_IDLE(k, t));
    if (t < 38.3) return both((k) => P_GUARD(k, t, t > 36.9 && t < 37.9 ? 0.06 : 0));
    if (t < 38.8) { P_GUARD(0, t); P_UPPER(1, pulse(t, UI_(), 0.18, 0.35)); return; }
    if (t < 40.0) return both((k) => P_GUARD(k, t, ramp(t, 39.3, 39.8) * 0.1));
    return both((k) => P_GUARD(k, t, 0.12)); }
  if (s.n === "pov3") return both((k) => P_RUN(k, t));
  if (s.n === "pov4") { if (t < 46.73) return; if (t < J2()) return both((k) => P_RUN(k, t)); if (t < J2L()) return both((k) => P_PLANT(k)); return both((k) => P_HOLD(k, t)); }
  if (s.n === "pov5") return both((k) => P_HOLD(k, t));
}
// ---------- Figuren ----------
const talkM = (t, a, b, k = 2.5) => (t > a && t < b ? 1 + Math.abs(Math.sin(t * 11)) * k : 1);
function place(p, x, y, z, mode, t) { posePerson(p, t, mode); p.g.position.x = x; p.g.position.z = z; p.g.position.y += y; p.g.visible = true; }
function face(p, x, z) { p.g.rotation.y = Math.atan2(x - p.g.position.x, z - p.g.position.z); }
const walkPos = (p, i, t) => { if (!p.walk) return [p.home.x, p.home.z]; const s = ((p.walk * t * 1.1 + rnd(i, 11) * 12) % 12 + 12) % 12 - 6; return [clamp(p.wax ? p.home.x + s : p.home.x, -20.5, 20.5), clamp(p.wax ? p.home.z : p.home.z + s, -29, 30)]; };
// Position eines Platz-Menschen vor dem Sprint (Phasen: bummeln → Bildschirme → dich ansehen → auf dich zu)
function crowdBefore(p, i, t) { const tS = T.eil + rnd(i, 12) * 0.6; let [x, z] = walkPos(p, i, Math.min(t, tS)); let mode = t < tS && p.walk ? "walk" : "stand";
  const tGo = T.dreh + rnd(i, 13) * 0.5; if (t > tGo) { const d = Math.hypot(x, z), rr = 1.7 + rnd(i, 14) * 3 + Math.max(0, d - 8) * 0.55, st = Math.max(0, Math.min(d - rr, (t - tGo) * 1.4)); if (d > 0.01) { x -= x / d * st; z -= z / d * st; } if (st > 0 && st < d - rr) mode = "walk"; if (p.isPanic) { const q = (t - tGo) * 3.8; x = clamp(x + Math.cos(p.panic) * q, -19, 19); z = clamp(z + Math.sin(p.panic) * q, -28, 25); mode = "run"; } }
  return [x, z, mode, tS, tGo]; }
function crowdLook(p, i, t, x, z, tS, tGo) { const tL = T.handy + rnd(i, 15) * 3.2;
  if (t < tS) { if (p.walk) p.g.rotation.y = p.wax ? (p.walk > 0 ? Math.PI / 2 : -Math.PI / 2) : (p.walk > 0 ? 0 : Math.PI); else p.g.rotation.y = rnd(i, 16) * 6.28; p.phone.visible = rnd(i, 17) < 0.3; if (p.phone.visible) { p.arms[1].rotation.x = -1.1; p.head.rotation.x = 0.35; } return; }
  p.phone.visible = t > tS + 0.8 + rnd(i, 18) || rnd(i, 17) < 0.3;
  if (t < tL) { if (x < -9) face(p, -22, z); else if (x > 9) face(p, 22, z); else face(p, 0, -129); p.head.rotation.x = -0.35; if (p.phone.visible) p.arms[1].rotation.x = rnd(i, 19) < 0.6 ? -1.6 : -1.1; return; }
  const me = meAt(t); face(p, me[0], me[2]); p.head.rotation.x = 0; if (p.phone.visible) p.arms[1].rotation.x = -1.4; p.mouth.scale.y = 1.4 + (t > tGo ? 1.2 + Math.abs(Math.sin(t * 9 + i)) : 0); if (t > tGo) p.arms[0].rotation.x = -1.2 - Math.sin(t * 5 + i) * 0.2; if (p.isPanic && t > tGo) { p.g.rotation.y = Math.atan2(Math.cos(p.panic), Math.sin(p.panic)); p.arms.forEach((a, k) => (a.rotation.x = -2.5 + Math.sin(t * 14 + k * 3) * 0.5)); p.phone.visible = false; p.mouth.scale.y = 3; } }
function updatePeople(t, s) {
  const cam = CAM.position, me = meAt(t), inSquare = t < T.j1, renn = T.renn;
  // Platz-Menge
  [...CROWD, POINTER].forEach((p) => { const i = p.seed; if (p === POINTER && t <= renn) { let [x, z, mode, tS, tGo] = crowdBefore(p, i, t); place(p, x, 0, z, mode, t); crowdLook(p, i, t, x, z, tS, tGo); if (t > T.handy + 0.6) { face(p, 0, 0); p.head.rotation.x = 0; } if (t > T.x1 - 0.2 && t < T.dreh) { p.arms[0].rotation.x = -1.65; p.arms[0].rotation.z = 0.25; } p.mouth.scale.y = talkM(t, T.x1, T.s2, 3.5); return; }
    if (p.chase === undefined && !inSquare) { p.g.visible = false; return; } if (p.chase !== undefined && t > T.hub) { p.g.visible = false; return; }
    let [x, z, mode, tS, tGo] = crowdBefore(p, i, p.isPanic ? t : Math.min(t, renn));
    if (t > renn && !p.isPanic) { if (p.chase !== undefined) { const j = p.chase, b = eio(ramp(t, renn + 0.15 + rnd(i, 20) * 0.3, renn + 0.9 + rnd(i, 21) * 0.5)); const f = meAt(t - p.lag); let lat = p.lat; if (f[2] < -44) lat = clamp(lat * 0.5, -1.3, 1.3); let fx = f[0] + lat, fz = f[2] + 0.9; const row = Math.floor(j / 5), sz = -65.8 + row * 0.8, sx = ((j % 5) - 2) * 0.75 + (row % 2) * 0.35; let stop = false; if (fz < sz) { fz = sz; stop = true; } fx = lerp(fx, sx, clamp((-60 - fz) / 6));
        x = lerp(x, fx, b); z = lerp(z, fz, b); place(p, x, 0, z, b > 0 && !stop ? "run" : "stand", t + i); if (stop && b >= 1) { face(p, LAD.x, -70); p.arms.forEach((a, k) => (a.rotation.x = -2.6 - Math.sin(t * 7 + i + k) * 0.3)); p.head.rotation.x = -0.55; p.g.position.y = Math.abs(Math.sin(t * 5 + i)) * 0.12; p.mouth.scale.y = 2.6; p.phone.visible = false; } else { const g = meAt(t - p.lag + 0.3); face(p, g[0] + lat, g[2]); p.arms[0].rotation.x = -1.4; p.mouth.scale.y = 2.4; p.phone.visible = j % 3 === 0; } return; }
      const u = Math.min(4, (t - renn) * 2.5), d = Math.hypot(x, z - 5) || 1; x -= x / d * u * 0.6; z -= (z - 5) / d * u * 0.25; mode = u < 4 ? "run" : "stand"; }
    place(p, x, 0, z, mode, t + i); crowdLook(p, i, t, x, z, tS, tGo); });
  // Blocker auf der Sprintstrecke
  BLOCK.forEach((p, i) => { if (!inSquare) { p.g.visible = false; return; } let [x, z, mode, tS, tGo] = crowdBefore(p, p.seed, Math.min(t, T.dreh - 0.01)); place(p, x, 0, z, mode, t + i); crowdLook(p, p.seed, t, x, z, tS, tGo);
    if (t > renn) { const cx = meAt(p.tPass)[0], kin = eio(ramp(t, p.tIn - 0.5, p.tIn)); x = lerp(x, cx + p.side * 0.55, kin); const e = eout(ramp(t, p.tPass - 0.04, p.tPass + 0.35)); x += p.side * 1.9 * e; z -= 0.5 * e; place(p, x, 0, z, kin > 0 && kin < 1 ? "run" : "stand", t + i); face(p, cx, z + 3); p.arms.forEach((a) => (a.rotation.x = -1.5)); p.mouth.scale.y = 2.6; p.phone.visible = false; p.g.rotation.z = -p.side * 1.45 * e; if (e > 0) p.arms.forEach((a, k) => (a.rotation.z = (k ? 1 : -1) * 1.2 * e)); } });
  // Packer
  { const p = GRAB; if (!inSquare) p.g.visible = false; else { let [x, z, mode, tS, tGo] = crowdBefore(p, 998, Math.min(t, T.dreh)); place(p, x, 0, z, mode, t); crowdLook(p, 998, t, x, z, tS, tGo);
      if (t > T.dreh) { const a = eio(ramp(t, T.dreh, T.g1 - 0.2)), b = eout(ramp(t, T.g1 - 0.2, T.g1 + 0.2)); x = lerp(lerp(x, 0.9, a), 0.14, b); z = lerp(lerp(z, -1.6, a), -0.8, b); const sh = t > T.g1 && t < PI_() ? 1 : 0; x += noise(t * 9, 41) * 0.06 * sh; z += noise(t * 9, 42) * 0.04 * sh;
        place(p, x, 0, z, a > 0 && a < 1 ? "walk" : "stand", t); face(p, 0, 0); p.mouth.scale.y = talkM(t, T.g1, T.s3, 3.5) * (t > T.dreh ? 1.3 : 1); p.phone.visible = false;
        if (t > T.g1 - 0.2) p.arms.forEach((ar, k) => { ar.rotation.x = -1.45 + noise(t * 9, k) * 0.1; ar.rotation.z = (k ? -1 : 1) * 0.3; });
        const e = eout(ramp(t, PI_(), PI_() + 0.55)); if (t > PI_()) { p.head.rotation.x = -0.55 * Math.min(1, (t - PI_()) / 0.08); p.g.rotation.x = -1.45 * e; p.g.position.z -= 0.9 * e; p.arms.forEach((ar, k) => { ar.rotation.x = lerp(-1.45, -2.8, e); ar.rotation.z = (k ? 1 : -1) * 0.5 * e; }); p.mouth.scale.y = 2.2; } } } }
  // Kämpfer auf Dach 1
  { const p = ROOFG; p.g.visible = t > 33.2 && t < 49; if (p.g.visible) { const w = eio(ramp(t, 33.45, 35.6)); let x = lerp(-4.1, 0.45, w), z = lerp(-83.3, -73.9, w); const lean = 0.25 * bump(t, 36.85, 37.1, 37.3, 37.6); z += lean;
      place(p, x, R1H, z, w > 0 && w < 1 ? "run" : "stand", t * 0.8); face(p, me[0], me[2]); p.mouth.scale.y = talkM(t, T.d1, T.s8, 3.2) * (t > 34 ? 1.2 : 1); p.phone.visible = false;
      if (t > 35.4) { p.arms.forEach((a, k) => { a.rotation.x = -1.2 + Math.sin(t * 4 + k) * 0.08; a.rotation.z = (k ? -1 : 1) * 0.15; }); }
      const wu = ramp(t, 36.2, 36.85), sw = eio(ramp(t, 36.85, 37.3)), rc = ramp(t, 37.3, 38.1); if (t > 36.2 && t < 38.1) { const a = p.arms[1]; a.rotation.x = lerp(lerp(-1.2, 0.55, wu), -1.6, sw); a.rotation.z = lerp(-0.9 * wu, 0.85, sw); if (rc > 0) { a.rotation.x = lerp(-1.6, -1.2, rc); a.rotation.z = lerp(0.85, -0.15, rc); } p.g.rotation.y += 0.35 * wu - 0.8 * sw + 0.45 * rc; }
      const e = eout(ramp(t, UI_(), UI_() + 0.6)); if (t > UI_()) { p.head.rotation.x = -0.6 * Math.min(1, (t - UI_()) / 0.08); p.g.rotation.x = -1.45 * e; p.g.position.z -= 0.7 * e; p.arms.forEach((a, k) => { a.rotation.x = lerp(-1.2, -2.9, e); a.rotation.z = (k ? 1 : -1) * 0.6 * e; }); p.mouth.scale.y = 2; } } }
  DOOR.rotation.y = -1.7 * eout(ramp(t, 33.25, 33.6));
  // Leute in der Straße zwischen den Dächern
  STREETC.forEach((p, i) => { p.g.visible = t > 40.3 && t < 50.1; if (!p.g.visible) return; const run = i % 3 === 0; const x = p.home.x + (run ? ((t * 2.2 + i * 3) % 14) - 7 : 0); place(p, x, 0, p.home.z, run ? "run" : "stand", t + i); if (run) p.g.rotation.y = Math.PI / 2; else { face(p, 0.6, -99.5); p.head.rotation.x = -0.6; p.arms[0].rotation.x = i % 2 ? -2.3 : 0; p.arms[1].rotation.x = -1.8; p.phone.visible = true; p.mouth.scale.y = 2; } });
  // Abstand zur Kamera (nichts steckt in der Kamera)
  if (isPov(s)) for (const p of ALL) { if (!p.g.visible) continue; const dx = p.g.position.x - cam.x, dz = p.g.position.z - cam.z, d = Math.hypot(dx, dz), dy = Math.abs(p.g.position.y - (cam.y - E)); if (dy < 1.2 && d < 0.75 && p !== GRAB) { if (d < 0.01) p.g.position.x += 0.75; else { p.g.position.x = cam.x + dx / d * 0.75; p.g.position.z = cam.z + dz / d * 0.75; } } }
  // Du (Außensicht)
  const M = MEFULL; M.g.visible = !isPov(s); if (M.g.visible) { M.g.rotation.set(0, 0, 0); if (s.n === "drone") { place(M, 0, 0, 0, "stand", t); M.g.rotation.y = Math.PI; M.head.rotation.x = t > T.eil ? -0.3 : 0; }
    if (s.n === "cctv" || s.n === "heli") { place(M, me[0], me[1], me[2], "run", t * 1.2); M.g.rotation.y = Math.PI - heading(t) * -1; M.g.rotation.y = Math.atan2(meAt(t + 0.1)[0] - me[0], meAt(t + 0.1)[2] - me[2]); }
    if (s.n === "slowmo") { place(M, me[0], me[1], me[2], "stand", t); M.g.rotation.y = Math.PI; M.legs[0].rotation.x = -1.0; M.legs[1].rotation.x = 0.8; M.arms[0].rotation.x = -2.3; M.arms[1].rotation.x = -1.1; M.arms[0].rotation.z = -0.3; M.arms[1].rotation.z = 0.5; M.g.rotation.x = 0.3; M.head.rotation.x = 0.25; M.mouth.scale.y = 2.5; }
    if (s.n === "train") { place(M, me[0], me[1], me[2], "sit", t); M.g.position.y = TRH - 0.55; M.g.rotation.y = Math.PI / 2; M.arms.forEach((a) => (a.rotation.x = -0.4)); } }
}
// ---------- Welt-Update ----------
function updateWorld(t, s) {
  // Bildschirme + Laufband
  const sq = SCREENS.filter((S) => S !== VERD);
  if (t < T.eil) setScreens(0, 0, t, sq); else if (t < T.eil + 0.45) setScreens(3, 0, t, sq); else setScreens(1, Math.floor(t * (t < 14 ? 3 : 1.5)) % 2 === 0, t, sq);
  if (t < T.verd - 0.35) setScreens(t < T.eil ? 0 : 1, Math.floor(t * 1.5) % 2 === 0, t, [VERD]); else if (t < T.verd) setScreens(3, 0, t, [VERD]); else setScreens(2, Math.floor(t * 3) % 2 === 0, t, [VERD]);
  SCREENS.forEach((S) => { if (S.L) S.L.intensity = t < T.eil ? 3 : 6 + Math.sin(t * 18) * 2; });
  TICKM.map = t > T.eil ? TICK[1] : TICK[0]; TICK[0].offset.x = TICK[1].offset.x = t * 0.06;
  // Polizei-Blaulicht
  const on = Math.floor(t * 6) % 2; PBL[0].emissiveIntensity = on ? 4 : 0.15; PBL[1].emissiveIntensity = on ? 0.15 : 4; PL1.intensity = t > T.eil + 2 ? (on ? 10 : 2) : 0; PL2.intensity = on ? 14 : 3;
  // Tauben
  PIGS.forEach((g, i) => { const u = g.userData, gx = Math.cos(u.a) * u.r, gz = u.z0 + Math.sin(u.a) * 2, tk = T.eil + 0.1 + rnd(i, 4) * 0.5; g.visible = t < 12; if (!g.visible) return; if (t < tk) { g.position.set(gx, 0.07, gz); g.rotation.y = u.a; g.rotation.x = Math.max(0, Math.sin(t * 3 + i)) * 0.5; u.wl.rotation.z = u.wr.rotation.z = 0; return; } const d = t - tk, dir = u.a + 0.6; g.position.set(gx + Math.sin(dir) * d * 6, 0.07 + d * 3.5 + d * d * 1.2, gz - Math.abs(Math.cos(dir)) * d * 5); g.rotation.set(-0.3, dir, 0); const f = Math.sin(t * 42 + i) * 0.9; u.wl.rotation.z = f; u.wr.rotation.z = -f; });
  // S-Bahn + Hubschrauber
  TRAIN.visible = t > 44; TRAIN.position.x = trainX(t);
  HELI.visible = t > 39.3; BEAM.visible = false; HSPOT.intensity = 0; if (HELI.visible) { const me = meAt(t); let pos, tgt, on = 1;
    if (t < T.hub) { const u = eout(ramp(t, 39.4, 40.35)); pos = V3(lerp(14, 8, u), lerp(17, 24, u), lerp(-92, -84, u)); tgt = V3(me[0], R1H, me[2]); on = ramp(t, 39.9, 40.2); }
    else if (t < 41.6) { const u = ramp(t, T.hub, 41.6); pos = V3(lerp(5, 4, u), lerp(22.5, 22, u), lerp(-79, -82, u)); tgt = V3(me[0], me[1], me[2]); }
    else if (t < JL) { const u = ramp(t, 41.6, JL); pos = V3(lerp(4, 3, u), lerp(22, 23, u), lerp(-82, -95, u)); tgt = V3(me[0], me[1], me[2]); }
    else { const u = ramp(t, JL, 52); pos = V3(lerp(3, 0, u), lerp(23, 22, u), lerp(-95, -99, u)); tgt = t < 49 ? V3(Math.sin(t * 1.3) * 6, R1H, -92 + Math.cos(t) * 3) : V3(Math.sin(t * 1.5) * 8, R2H, -110); }
    aimHeli(pos, tgt, on); HELI.userData.rot.rotation.y = t * 31; HELI.userData.tr.rotation.x = t * 43; }
}
// ---------- Rendern ----------
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; RED = 0;
  if (BLOCK[0].tPass === undefined) BLOCK.forEach((b) => { b.tIn = timeAtZ(b.zk + 3.2); b.tPass = timeAtZ(b.zk + 0.45); });
  const s = sceneAt(t); updatePeople(t, s); updateWorld(t, s); setupCamera(t, s); lights(t, s); updateWorld(t, s); updatePeople(t, s); hands(t, s); CAM.updateMatrixWorld(true);
  const src = render3D();
  const spd = isPov(s) ? runK(t) * 0.55 + (t > T.spring && t < 43.55 ? 0.6 : 0) + (t > J2() && t < J2L() ? 0.5 : 0) : 0;
  composite(src, { tint: s.n === "slowmo" ? "rgba(120,160,255,0.22)" : "rgba(255,150,80,0.22)", vig: s.n === "slowmo" ? 0.6 : 0.45, soft: 0.1, bloom: 0.38, blur: 9, mid0: 0.28, mid1: 0.78, speed: spd, gray: s.n === "cctv" });
  screen(); if (s.n === "cctv") cctvHud(t);
  // Flashs: Schläge, Landung, Schnitte, Scheinwerfer
  for (const [t0, k, d] of [[PI_(), 0.55, 0.18], [UI_(), 0.55, 0.18], [JL, 0.3, 0.2], [T.eil, 0.35, 0.25], [T.verd, 0.3, 0.25]]) if (t > t0 && t < t0 + d) WHITE = Math.max(WHITE, k * (1 - (t - t0) / d));
  WHITE = Math.max(WHITE, 0.55 * bump(t, 40.12, 40.25, 40.3, 40.42));
  for (const c of [T.j1, T.s6, T.hub, 41.6, 43.55, JL, 49.0, T.s13]) if (Math.abs(t - c) < 0.07) BLACK = Math.max(BLACK, 0.5 * (1 - Math.abs(t - c) / 0.07));
  RED = Math.max(0.5 * pulse(t, PI_(), 0.02, 0.5), 0.4 * pulse(t, T.g1 + 0.1, 0.02, 0.6), 0.35 * pulse(t, UI_(), 0.02, 0.5), 0.45 * pulse(t, JL, 0.02, 0.6), 0.25 * bump(t, T.dreh, T.dreh + 0.4, T.renn, T.renn + 0.5) * (0.6 + 0.4 * Math.sin(t * 12)));
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (RED > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, 380, W / 2, H / 2, 1150); g.addColorStop(0, "rgba(255,0,0,0)"); g.addColorStop(1, `rgba(200,0,0,${RED})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  hud(t, s);
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
