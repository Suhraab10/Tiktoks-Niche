// ===== Video 23: Dauerschnee – Ego-Perspektive, Schneeballschlacht, Zeitsprünge, Lawine =====
let BLACK = 0, WHITE = 0, RED = 0;
const E = 1.65;
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, -(tz - z));
const pitTo = (x, y, z, tx, ty, tz) => Math.atan2(ty - y, Math.hypot(tx - x, tz - z));
const L = (t, x, y, z, tx, ty, tz, fov) => [t, x, y, z, yawTo(x, z, tx, tz), pitTo(x, y, z, tx, ty, tz), fov];
function kf(K, t, yi = 4) { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1] || A; const u = eio(clamp((t - A[0]) / Math.max(0.01, B[0] - A[0]))); return A.map((v, k) => { let w = B[k]; if (k === yi) { while (w - v > Math.PI) w -= 2 * Math.PI; while (w - v < -Math.PI) w += 2 * Math.PI; } return lerp(v, w, u); }); }
function unwrapK(K, yi) { for (let i = 1; i < K.length; i++) { while (K[i][yi] - K[i - 1][yi] > Math.PI) K[i][yi] -= 2 * Math.PI; while (K[i][yi] - K[i - 1][yi] < -Math.PI) K[i][yi] += 2 * Math.PI; } return K; }
const bump = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
const pulse = (t, t0, a, b) => (t < t0 ? ramp(t, t0 - a, t0) : 1 - ramp(t, t0, t0 + b));
const _v = V3();
const headPos = (p) => p.head.getWorldPosition(_v.set(0, 0, 0)).clone();
// ---------- Zeitpunkte ----------
const TC = () => T.ab + 0.6;                       // hinter dem Taxi
const RA = () => T.werfen + 0.05, RB = 12.85, RC = 13.12, RG = 14.25, RBIG = () => T.krieg - 0.18; // Würfe (Loslassen)
const W0 = () => T.also + 0.35, W1 = () => W0() + 1.3;  // aus dem Fenster
const LAND0 = 36.85, GRAB = 37.15, DROP = 39.35, UI_ = () => T.haust + 0.18;
const LID0 = 47.88, HOP = 48.2, SL = 48.45;
const SLOWS = 13.45;
// ---------- Schneehöhe ----------
function SN(t) { if (t < T.s5) return 0.12; if (t < T.s6) return lerp(0.12, 4.3, eio(ramp(t, T.s5 + 0.2, T.n1 + 1.8))); if (t < T.s8) return 4.3; if (t < T.s11) return 8.5; if (t < T.s14) return 30; return 205; }
const tag50 = (t) => t >= T.s11 && t < T.s14;
const gY = (t, z) => (tag50(t) ? slopeY(z) : SN(t));
// ---------- Wo bist du? [x, Fußhöhe, z] ----------
function meAt(t) {
  if (t < T.s5) { if (t < T.ab) return [0, 0.05, 0]; const u = eio(ramp(t, T.ab, TC())); let z = lerp(0, -0.2, u); z += 0.4 * eout(ramp(t, T.mitten, T.mitten + 0.35)); return [lerp(0, 2.2, u), 0.05, z]; }
  if (t < T.s8) { const s = SN(t); if (t < W1()) { const u = eio(ramp(t, W0(), W1())); return [lerp(-26.3, -21.1, u), s + 0.3 * (1 - ramp(t, W1() - 0.3, W1())), WINZ - 0.05]; } const u = ramp(t, W1(), T.s8); return [lerp(-21.1, -17.8, u), s - 0.2, lerp(WINZ, 2.6, u)]; }
  if (t < T.s11) { const s = SN(t) - 0.15; if (t < T.dann) return [0, s, lerp(6, 3.2, ramp(t, T.s8, T.dann))]; if (t < T.renn - 0.1) return [0, s, 3.2]; return [0, s, lerp(3.2, -3.1, eio(ramp(t, T.renn - 0.1, LAND0 + 0.1)))]; }
  if (t < T.s14) { if (t < SL) { const z = t < T.groll ? lerp(20, 10, ramp(t, T.s11, T.groll)) : 10; const hop = Math.sin(clamp((t - HOP) / 0.25) * Math.PI) * 0.45 * (t > HOP ? 1 : 0); return [0, slopeY(z) + hop + (t > HOP + 0.2 ? 0.1 : 0), z - 1.2 * ramp(t, HOP, SL)]; }
    const ab = T.absprung; if (t < ab) { const u = ramp(t, SL, ab); const z = 8.8 - 46.8 * Math.pow(u, 1.6); return [3.2 * Math.sin(u * Math.PI * 2.2) * (1 - u * 0.8), slopeY(z) + 0.1, z]; }
    const d = t - ab; const z = -38 - d * 15; return [0, slopeY(-38) + 0.3 + d * 7 - d * d * 4.9, z]; }
  return [0, 205, 0];
}
const heading = (t) => { const a = meAt(t), b = meAt(t + 0.12); return Math.hypot(b[0] - a[0], b[2] - a[2]) < 1e-4 ? 0 : yawTo(a[0], a[2], b[0], b[2]); };
// Gegner-Riese (Schneeballschlacht)
function gPos(t) { const a = eio(ramp(t, 12.75, 13.95)); return [lerp(-4.2, 0.8, a), lerp(-13.5, -7.6, a)]; }
// ---------- Szenen ----------
const SCN = () => [[4.3, "drone"], [SLOWS, "pov1"], [T.mitten - 0.02, "slow"], [T.s5, "pov1"], [T.n1, "lapse"], [T.s6, "news"], [W0(), "room"], [T.s8, "pov7"], [T.s11, "pov20"], [T.du50 - 0.1, "drone50"], [T.absprung + 0.08, "pov50"], [T.s14, "jump"], [1e9, "year"]];
function sceneAt(t) { const S = SCN(); for (let i = 0; i < S.length; i++) if (t < S[i][0]) return { n: S[i][1], a: i ? S[i - 1][0] : 0, b: S[i][0] }; }
const isPov = (s) => s.n.startsWith("pov") || s.n === "room";
let _K = null; function KEYS() { if (_K) return _K; const yS = yawTo(0, 0, SHOUT.home.x, SHOUT.home.z), cB = [2.2, -0.2], yB = yawTo(...cB, FOES[8].home.x, FOES[8].home.z), yC = yawTo(...cB, FOES[18].home.x, FOES[18].home.z), yG = yawTo(2.2, 0.2, 0.8, -7.6);
  _K = { pov1: unwrapK([[4.3, 0, -0.06, 62], [5.0, -0.65, -0.1, 62], [5.7, 0.55, -0.06, 62], [6.15, yS, 0.0, 56], [7.35, yS, 0.02, 54], [7.7, 0.7, 0.0, 66], [8.15, -0.55, 0.0, 66], [8.55, 0, 0.0, 66], [9.55, 0, 0.02, 66], [9.8, 0.05, 0.3, 68], [10.05, 0, -0.6, 62], [10.5, 0, -0.55, 62], [10.66, yS, -0.02, 62], [11.45, yS, 0.02, 58], [11.75, 0.95, -0.12, 72], [12.2, 0.2, -0.05, 66], [12.75, 0.12, 0.06, 64], [12.88, yB, 0.0, 62], [13.1, yC, 0.0, 62], [13.45, yC, 0.0, 62],
      [14.91, yG, 0.0, 62], [15.6, yG, 0.04, 62], [16.35, yG, 0.0, 60], [16.75, yG - 0.05, -0.6, 64], [17.12, yG, -0.1, 62], [17.45, yG, 0.0, 60], [18.2, yG, -0.02, 56]], 1),
    pov7: unwrapK([[W0(), Math.PI / 2, -0.06, 58], [W0() + 0.7, Math.PI / 2, -0.25, 62], [W1(), Math.PI / 2, -0.05, 66], [28.95, 1.1, -0.45, 64], [29.55, 0.95, -0.15, 64], [30.0, 0.55, -0.1, 62], [30.7, 0.5, -0.06, 60], [31.1, 0.65, 0.0, 60]], 1),
    pov20: unwrapK([[T.s8, 0, -0.05, 64], [32.0, -0.75, 0.02, 64], [32.9, 0.55, 0.2, 64], [33.7, 0.15, 0.08, 64], [36.0, 0.0, -0.05, 66], [36.85, 0, -0.55, 66], [37.15, 0, -0.6, 64], [37.45, 0, -0.05, 60], [39.4, 0, -0.08, 60], [41.9, 0, -0.08, 60], [42.3, 0, -0.5, 62]], 1),
    pov50: unwrapK([[T.du50 - 0.1, 0, -0.18, 64], [45.9, 0.4, -0.1, 64], [46.6, -0.3, -0.08, 64], [47.0, Math.PI, 0.14, 62], [47.55, Math.PI, 0.16, 60], [47.85, 0, -0.45, 66], [48.2, 0, -0.55, 66], [48.5, 0, -0.22, 72], [49.45, 0, -0.18, 74], [49.72, Math.PI - 0.25, 0.02, 74], [50.0, 0.05, -0.15, 76], [50.69, 0, -0.08, 78], [50.8, 0, 0.18, 78]], 1) }; return _K; }
// ---------- Wackeln / Laufen ----------
function shakeAmp(t) { let a = 0; const imp = [[T.mitten, 2.0, 0.6], [UI_(), 1.3, 0.5], [40.75, 0.6, 0.3], [HOP + 0.22, 0.9, 0.35], [T.groll, 0.8, 1.2], [LAND0, 0.3, 0.3]];
  for (const [t0, k, d] of imp) if (t > t0 && t < t0 + d) a += k * (1 - (t - t0) / d) ** 2;
  if (t > T.groll && t < T.absprung) a += 0.35 + 0.4 * ramp(t, 49.0, 50.6); if (t > 37.9 && t < DROP) a += 0.45; if (t > 33.9 && t < 35.8) a += 0.2; return a; }
function runK(t) { if (t > T.ab && t < TC() - 0.05) return 1; if (t > T.renn - 0.1 && t < LAND0) return 1; if (t > W1() && t < T.s8) return 0.35; if (t > T.s8 && t < T.dann) return 0.3; if (t > T.du50 - 0.1 && t < T.groll) return 0.35; return 0; }
// ---------- Kamera ----------
function camFor(s, t) {
  const m = meAt(t);
  switch (s.n) {
    case "drone": return kf([L(T.s1, 12, 60, 26, 0, 6, -14, 54), L(3.35, 6, 24, 14, 0, 3, -12, 56), L(4.3, 0.15, 1.7, 0.4, 0, 1.6, -10, 62)], t);
    case "slow": { const g = gPos(t), gh = [g[0], 2.0, g[1]]; if (t < 14.1) { const u = ramp(t, s.a, 14.1); return L(t, 1.6 - u * 0.3, 0.75, -4.6 + u * 0.3, gh[0], gh[1], gh[2], 50); } const u = eio(ramp(t, 14.1, 14.35)), w = ramp(t, 14.25, 14.9); const tx = lerp(g[0], lerp(1.2, 2.2, w), u), ty = lerp(2.0, 1.6, u), tz = lerp(g[1], lerp(-6, -0.2, w), u); return L(t, lerp(1.6, g[0] - 1.3, u), lerp(0.8, 2.7, u), lerp(-4.3, g[1] - 3.4, u), tx, ty, tz, lerp(50, 40, u)); }
    case "lapse": { const u = ramp(t, s.a, s.b), a = lerp(0.7, -0.5, u); return L(t, Math.sin(a) * 34, 30 + u * 4, -4 + Math.cos(a) * 34, 0, SN(t) + 2, -6, 56); }
    case "news": { const u = eio(ramp(t, s.a, s.b)); return L(t, lerp(-3, 1.5, u), SN(t) + 2.2 + u * 1.2, lerp(4, 13, u), 0, 29, 33.8, 58); }
    case "room": { const u = eio(ramp(t, s.a, T.haus - 0.1)); const yaw = 0.06 * Math.sin(t * 1.3) + 0.9 * eio(ramp(t, T.also + 0.05, s.b)); let pitch = -0.05 - 0.1 * bump(t, 26.1, 26.3, 27.0, 27.2); const a = shakeDoor(t);
      return [t, 0.12 + noise(t * 26, 1) * 0.02 * a, -200 + 1.62 + Math.abs(Math.sin(t * 9)) * 0.03 * (1 - ramp(t, T.haus - 0.3, T.haus)), lerp(1.0, -1.95, u), yaw + noise(t * 22, 4) * 0.03 * a, pitch + noise(t * 22, 3) * 0.02 * a, 64, noise(t * 20, 5) * 0.03 * a]; }
    case "drone50": { const u = ramp(t, s.a, s.b); return kf([L(s.a, 46, 98, 72, 0, 40, 4, 54), L(s.b, 5, 54, 23, 0, 46.8, 13, 58)], t); }
    case "jump": { const tj = T.absprung + 0.08 + (t - s.a) * 0.22, mj = meAt(tj), u = t - s.a; return L(t, mj[0] + 6.5 - u * 2, mj[1] + 0.2 + u, mj[2] - 8.5, mj[0], mj[1] + 1.6, mj[2] + 2.5, 54); }
    case "year": { const c = FTURM.position; return kf([L(s.a, c.x + 120, 238, c.z + 150, c.x, 222, c.z, 52), L(56.1, c.x + 52, 224, c.z + 64, c.x, 225, c.z, 52), L(60.7, c.x + 28, 226, c.z + 62, c.x, 232, c.z, 56)], t); }
  }
  // ---- Ego-Perspektive ----
  let yaw = 0, pitch = 0, fov = 64, eye = E, roll = 0;
  if (s.n === "pov1") { [, yaw, pitch, fov] = kf(KEYS().pov1, t, 1);
    eye -= 0.8 * bump(t, 9.55, 9.72, 9.95, 10.1) + 0.45 * bump(t, 10.0, 10.15, 10.45, 10.6) + 0.6 * bump(t, 12.05, 12.25, 12.65, 12.78) + 0.45 * bump(t, 16.65, 16.8, 17.0, 17.15);
    const h = pulse(t, T.mitten, 0.02, 0.9); pitch += 0.5 * h; roll += 0.3 * h; eye -= 0.15 * h; }
  if (s.n === "pov7") { [, yaw, pitch, fov] = kf(KEYS().pov7, t, 1); if (t < W1()) eye = lerp(0.95, 1.55, eio(ramp(t, W0() + 0.8, W1()))); }
  if (s.n === "pov20") { [, yaw, pitch, fov] = kf(KEYS().pov20, t, 1);
    const wH = bump(t, 33.8, 34.25, 35.7, 36.05); if (wH > 0) { const h = HELI.position, c = V3(m[0], m[1] + eye, m[2]); let yH = yawTo(c.x, c.z, h.x, h.z); while (yH - yaw > Math.PI) yH -= 2 * Math.PI; while (yH - yaw < -Math.PI) yH += 2 * Math.PI; yaw = lerp(yaw, yH, wH); pitch = lerp(pitch, pitTo(c.x, c.y, c.z, h.x, h.y - 1, h.z), wH); fov = lerp(fov, 58, wH); }
    eye -= 0.55 * bump(t, 40.4, 40.6, 40.95, 41.15) + 0.35 * bump(t, 36.85, 37.0, 37.1, 37.3); }
  if (s.n === "pov50") { [, yaw, pitch, fov] = kf(KEYS().pov50, t, 1); if (t > SL) { eye = 1.3; roll += Math.sin((t - SL) * 5.2) * 0.12; yaw += -Math.cos((t - SL) * 5.2) * 0.06; } if (t > HOP && t < SL) eye -= 0.25 * bump(t, HOP, HOP + 0.05, HOP + 0.2, SL); }
  const rk = runK(t), ph = t * Math.PI * 2 * (rk > 0.5 ? 2.7 : 1.7); eye += (Math.abs(Math.sin(ph)) * 0.07 - 0.035) * rk; roll += Math.sin(ph) * 0.025 * rk; pitch += Math.abs(Math.cos(ph)) * 0.015 * rk; fov += 5 * rk + (s.n === "pov50" && t > SL ? 8 * ramp(t, SL, 50.5) : 0);
  yaw += Math.sin(t * 0.9) * 0.01; pitch += Math.sin(t * 1.3) * 0.008;
  const a = shakeAmp(t); yaw += noise(t * 24, 4) * 0.03 * a; pitch += noise(t * 24, 3) * 0.03 * a; roll += noise(t * 20, 5) * 0.04 * a;
  return [t, m[0] + noise(t * 28, 1) * 0.035 * a, m[1] + eye + noise(t * 28, 2) * 0.035 * a, m[2], yaw, pitch, fov, roll];
}
const shakeDoor = (t) => 0.7 * bump(t, 26.15, 26.25, 26.4, 26.5) + 1.2 * bump(t, 26.55, 26.62, 26.85, 27.0) + 0.15;
function setupCamera(t, s) { const [, x, y, z, yaw, pitch, fov, roll = 0] = camFor(s, t); CAM.position.set(x, y, z); CAM.fov = fov; CAM.updateProjectionMatrix(); CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch, -yaw, roll + (isPov(s) ? 0 : Math.sin(t * 0.45) * 0.006)); CAM.updateMatrixWorld(true); }
// ---------- Licht / Stimmung ----------
const LOOKS = {
  night: { top: "#16224a", hor: "#b49ab8", fog: "#8a8fb0", fn: 25, ff: 280, hc: "#b8c8ff", hg: "#4a4a6a", hi: 0.95, sc: "#ffb070", si: 1.3, ex: 1.08, win: 0.95, lamp: 2.4 },
  day: { top: "#8ea6bf", hor: "#e6edf2", fog: "#dfe6ec", fn: 25, ff: 240, hc: "#eef4ff", hg: "#9aa6b4", hi: 1.35, sc: "#fff1dc", si: 1.6, ex: 1.0, win: 0.3, lamp: 1.4 },
  gray: { top: "#6a7a96", hor: "#c8d0dc", fog: "#b8c2d0", fn: 20, ff: 220, hc: "#dfe8f6", hg: "#8a94a4", hi: 1.15, sc: "#f4f0ea", si: 0.9, ex: 1.0, win: 0.55, lamp: 1.8 },
  dusk: { top: "#3a4866", hor: "#8a94a8", fog: "#6c7688", fn: 15, ff: 170, hc: "#aab8d0", hg: "#3a3a4a", hi: 0.8, sc: "#c8d0e0", si: 0.45, ex: 1.05, win: 0.0, lamp: 0.0, ck: 0.32 },
  sun: { top: "#2f5fb0", hor: "#d8e6f4", fog: "#d0dcea", fn: 80, ff: 700, hc: "#eef4ff", hg: "#9aaabc", hi: 1.15, sc: "#fff4e0", si: 2.8, ex: 0.95, win: 0.0, lamp: 0.0 },
  white: { top: "#9aa8bc", hor: "#e8eef4", fog: "#dde4ec", fn: 60, ff: 560, hc: "#eef4ff", hg: "#aab4c4", hi: 1.35, sc: "#fff8f0", si: 1.1, ex: 1.0, win: 0.0, lamp: 0.0 } };
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
function mixLook(A, B, u) { const o = {}; for (const k in A) { if (typeof A[k] === "number") o[k] = lerp(A[k], B[k], u); else o[k] = "#" + _c1.set(A[k]).lerp(_c2.set(B[k]), u).getHexString(); } return o; }
function lookAt(t, s) { if (t < T.s5) return LOOKS.night; if (s.n === "lapse") { const d = 0.5 + 0.5 * Math.sin((t - T.s5) * 5.5 - 1.6); return mixLook(LOOKS.night, LOOKS.day, d); } if (t < T.s6) return LOOKS.gray; if (t < T.s8) return LOOKS.day; if (t < T.s11) return LOOKS.dusk; if (t < T.s14) return LOOKS.sun; return LOOKS.white; }
function lights(t, s) { const Lk = lookAt(t, s); const m = meAt(t), F = isPov(s) ? CAM.position : s.n === "year" ? V3(330, 205, -230) : s.n === "drone50" ? V3(0, 46, 12) : s.n === "lapse" || s.n === "news" ? V3(0, SN(t), 0) : s.n === "slow" ? V3(1.5, 0, -4) : V3(m[0], m[1], m[2]); const wide = !isPov(s);
  skyU.top.value.set(Lk.top); skyU.hor.value.set(Lk.hor); FOG.color.set(Lk.fog); FOG.near = Lk.fn; FOG.far = Lk.ff; SC.fog = FOG; HEMI.color.set(Lk.hc); HEMI.groundColor.set(Lk.hg); HEMI.intensity = Lk.hi; SUNL.color.set(Lk.sc); SUNL.intensity = Lk.si; R3.toneMappingExposure = Lk.ex;
  for (const M of FACMS) { M.emissiveIntensity = Lk.win; M.color.setScalar(Lk.ck ?? 1); } LAMPM.emissiveIntensity = Lk.lamp;
  const r = wide ? 40 : 16; Object.assign(SUNL.shadow.camera, { left: -r, right: r, top: r, bottom: -r }); SUNL.shadow.camera.updateProjectionMatrix();
  SUNL.position.set(F.x - 34, F.y + 40, F.z + 30); SUNL.target.position.set(F.x, F.y, F.z); }
// ---------- Schneebälle (Plan) ----------
let THROWS = null, PUFFL = null;
function buildThrows() { THROWS = []; PUFFL = [];
  const add = (a, f, to, o = {}) => { const d = o.d ?? Math.max(0.22, Math.hypot(to[0] - f[0], to[1] - f[1], to[2] - f[2]) / (o.v ?? 15)); const th = { a, b: a + d, f, to, h: o.h ?? 9.8 * d * d / 8 * 0.7, who: o.who, tgt: o.tgt, big: o.big }; THROWS.push(th); if (o.who) (o.who.thr ||= []).push(a); if (o.tgt) (o.tgt.hit ||= []).push(th.b); if (o.puff !== false) PUFFL.push({ b: th.b, p: to, s: o.big ? 3 : 1 }); return th; };
  const hand = (p, tx, tz) => { const h = p.home, d = Math.hypot(tx - h.x, tz - h.z) || 1, fx = (tx - h.x) / d, fz = (tz - h.z) / d; return [h.x + fx * 0.25 - fz * 0.3, 1.95 * (p.sc || 1), h.z + fz * 0.25 + fx * 0.3]; };
  const viaMe = (f, mx, mz, side, y, k = 1) => { const P = [mx + side, y, mz], dx = P[0] - f[0], dy = P[1] - f[1], dz = P[2] - f[2], s = (mz + 4 - f[2]) / dz; return [f[0] + dx * s, f[1] + dy * s + 0.0, f[2] + dz * s]; };
  FOES.forEach((p, j) => { const r = (k) => rnd(j, 30 + k);
    { const a = 7.7 + r(1) * 1.25; const f = hand(p, 0, 0); add(a, f, viaMe(f, 0, 0, (r(2) < 0.5 ? -1 : 1) * (0.55 + r(3) * 0.9), 1.2 + r(4) * 0.8), { who: p, puff: false }); }
    { const f = hand(p, 0, 0), to = viaMe(f, 0, 0, (r(5) - 0.5) * 1.0, 1.6 + r(6) * 0.35), d = Math.hypot(to[0] - f[0], to[2] - f[2]) / 15, dm = Math.hypot(f[0], f[2]) / 15; add(9.72 + r(7) * 0.35 - dm, f, to, { who: p, puff: false, d }); }
    if (j % 2) { const to = [(r(8) < 0.5 ? -1 : 1) * (0.6 + r(9) * 1.0), 0.12, -0.4 - r(10) * 1.3], f = hand(p, to[0], to[2]); add(10.1 + r(11) * 0.45 - Math.hypot(f[0] - to[0], f[2] - to[2]) / 15, f, to, { who: p }); }
    { const to = [0.6 + r(12) * 3.6, 0.9 + r(13) * 0.55, -4.32], f = hand(p, to[0], to[2]); add(12.12 + r(14) * 0.6 - Math.hypot(f[0] - to[0], f[2] - to[2]) / 15, f, to, { who: p }); }
    if (j % 3 === 0 && j !== 18) { const f = hand(p, 2.2, -0.2); add(12.95 + r(15) * 0.4, f, viaMe(f, 2.2, -0.2, (r(16) < 0.5 ? -1 : 1) * (0.6 + r(17) * 0.6), 1.3 + r(18) * 0.6), { who: p, puff: false }); }
    if (j % 4 === 1) { const to = [2.2 + (r(19) - 0.5) * 3, 0.12, -0.6 - r(20) * 1.4], f = hand(p, to[0], to[2]); add(15.4 + r(21) * 1.6, f, to, { who: p }); } });
  // deine Würfe
  add(RA(), [0.25, 1.45, -0.4], [SHOUT.home.x, 1.72, SHOUT.home.z], { tgt: SHOUT, d: T.voll - RA() });
  for (const [a, p] of [[RB, FOES[8]], [RC, FOES[18]]]) add(a, [2.45, 1.45, -0.6], [p.home.x, 1.75 * p.sc, p.home.z], { tgt: p, d: 0.3 });
  { const g = gPos(RG); add(RG, [g[0] + 0.3, 2.2, g[1] + 0.3], [2.2, 1.62, -0.15], { who: GIANT, puff: false, d: T.mitten - RG }); }
  { const g = gPos(18); add(RBIG(), [2.2, 1.5, 0.0], [g[0], 1.95, g[1]], { tgt: GIANT, big: true, d: 0.38 }); }
  // Hintergrund-Teams
  const adults = BG.filter((p) => !p.kid);
  adults.forEach((p, k) => { const opp = adults.filter((q) => q.team !== p.team); if (!opp.length) return; let a = 4.4 + rnd(k, 40) * 1.8; let n = 0; while (a < 17.6 && n < 9) { const q = opp[Math.floor(rnd(k * 13 + n, 41) * opp.length)]; const miss = rnd(k * 7 + n, 42) < 0.5; const to = miss ? [q.home.x + (rnd(k + n, 43) - 0.5) * 2, 0.12, q.home.z + (rnd(k + n, 44) - 0.5) * 2] : [q.home.x, 1.7 * q.sc, q.home.z]; add(a, hand(p, q.home.x, q.home.z), to, { who: p, tgt: miss ? undefined : q }); a += 1.6 + rnd(k * 5 + n, 45) * 1.8; n++; } });
  // Sonder-Puder: Riese fällt, Kämpfer fällt, Kisten, Deckel
  PUFFL.push({ b: RBIG() + 0.38 + 0.45, p: [gPos(18)[0], 0.3, gPos(18)[1] - 1.3], s: 4 }); PUFFL.push({ b: UI_() + 0.4, p: [0.15, 8.6, -5.6], s: 5 }); PUFFL.push({ b: LID0 + 0.3, p: [0, slopeY(8.8) + 0.1, 8.8], s: 2.2 });
  CRATEP.forEach((c) => PUFFL.push({ b: c.tl, p: [c.x, 8.6, c.z], s: 2.5 }));
  PUFFL.sort((a, b) => a.b - b.b); }
const CRATEP = [[0.25, -4.0, LAND0], [-6, -12, 36.6], [5, -15, 36.75], [-3, -20, 37.0], [8, -7, 36.9]].map(([x, z, tl], k) => ({ x, z, tl, td: 35.2 + k * 0.09 }));
function ballPos(th, t) { const u = clamp((t - th.a) / (th.b - th.a)); return [lerp(th.f[0], th.to[0], u), lerp(th.f[1], th.to[1], u) + th.h * 4 * u * (1 - u), lerp(th.f[2], th.to[2], u)]; }
function updBalls(t) { let k = 0; for (const th of THROWS) { if (t < th.a || t >= th.b) continue; if (k >= BALLS.length) break; const b = BALLS[k++], p = ballPos(th, t); b.visible = true; b.position.set(p[0], p[1], p[2]); b.scale.setScalar(th.big ? 2.6 : 1); }
  for (; k < BALLS.length; k++) BALLS[k].visible = false;
  let j = 0; for (const P of PUFFL) { if (t < P.b || t > P.b + 0.6) continue; if (j >= PUFFS.length) break; const g = PUFFS[j++], u = (t - P.b) / 0.6; g.visible = true; g.position.set(P.p[0], P.p[1], P.p[2]); g.scale.setScalar(P.s);
    g.children.forEach((c, i) => { if (c.isSprite) { c.scale.setScalar(0.25 + u * 0.9); c.material.opacity = 0.85 * (1 - u); return; } const a = i * 2.4 + P.b * 3, r = (0.15 + rnd(i, 50) * 0.3) * eout(u) * 1.6; c.position.set(Math.cos(a) * r, 0.05 + (0.6 + rnd(i, 51) * 0.5) * u - 1.6 * u * u, Math.sin(a) * r); c.scale.setScalar(1 - u * 0.6); }); }
  for (; j < PUFFS.length; j++) PUFFS[j].visible = false; }
// ---------- Hände ----------
function hp(k, x, y, z, rx, ry = 0, rz = 0) { const h = HAND[k].g; h.visible = true; h.position.set(x, y, z); h.rotation.set(rx, ry, rz); }
const P_IDLE = (k, t) => { const sd = k ? 1 : -1; hp(k, sd * 0.17, -0.31 + Math.sin(t * 2.5 + k) * 0.006, -0.42, 0.25, -sd * 0.15, sd * 0.1); };
const P_GUARD = (k, t, lo = 0) => { const sd = k ? 1 : -1; hp(k, sd * 0.12, -0.19 - lo + Math.sin(t * 3 + k) * 0.008, -0.4, 1.0, -sd * 0.1, -sd * 0.2); };
const P_RUN = (k, t) => { const sd = k ? 1 : -1, ph = Math.sin(t * Math.PI * 2 * 2.7 + k * Math.PI); hp(k, sd * 0.15, -0.28 + ph * 0.06, -0.42 + ph * 0.1, 0.55 + ph * 0.35, 0, sd * 0.25); };
const P_PUNCH = (k, e) => { const sd = k ? 1 : -1; hp(k, sd * 0.15 * (1 - e), -0.25 + 0.17 * e, -0.38 - 0.3 * e, 0.15 + 0.1 * e, -sd * 0.15 * e, 0); };
const P_UPPER = (k, e) => { const sd = k ? 1 : -1; hp(k, sd * 0.12 * (1 - e) + sd * 0.02, -0.32 + 0.3 * e, -0.4 - 0.18 * e, 0.2 + 1.0 * e, 0, 0); };
const P_PLANT = (k) => { const sd = k ? 1 : -1; hp(k, sd * 0.2, -0.36, -0.5, -0.35, 0, sd * 0.15); };
const P_SCOOP = (k, t) => { const sd = k ? 1 : -1, w = Math.sin(t * 16 + k * Math.PI) * 0.03; hp(k, sd * (0.1 + w), -0.3 + Math.abs(w), -0.52, 0.5, -sd * 0.5, sd * 0.3); };
const P_COVER = (k, t) => { const sd = k ? 1 : -1; hp(k, sd * 0.09, -0.06 + Math.sin(t * 14 + k) * 0.02, -0.3, 1.45, sd * 0.3, -sd * 0.3); };
// Wurf: e < 0 Ausholen (−0.35…0), e > 0 Durchziehen (0…0.3)
function P_THROW(t, r) { if (t < r) { const u = eio(clamp(1 - (r - t) / 0.3)); hp(1, lerp(0.15, 0.3, u), lerp(-0.25, -0.02, u), lerp(-0.42, -0.2, u), lerp(0.5, 1.9, u), -0.4 * u, -0.3 * u); hp(0, -0.12 + 0.05 * u, -0.2, -0.45 - 0.08 * u, 1.0, 0.3 * u, 0.2); return 1; } const e = eout(clamp((t - r) / 0.25)); hp(1, lerp(0.3, 0.02, e), lerp(-0.02, -0.18, e), lerp(-0.2, -0.62, e), lerp(1.9, 0.35, e), lerp(-0.4, 0.3, e), 0); hp(0, -0.16, -0.3, -0.42, 0.4, 0, -0.1); return 0; }
function hands(t, s) { HAND.forEach((h) => (h.g.visible = false)); HBALL.visible = false; BIGB.visible = false; HCRATE.visible = false; HLID.visible = false; HANDS.visible = isPov(s) && s.n !== "room" || (s.n === "room" && t > 26.0 && t < 27.1); if (!HANDS.visible) return;
  const both = (f) => { f(0); f(1); };
  if (s.n === "room") { const e = 0.6 + 0.4 * bump(t, 26.5, 26.6, 26.85, 27.0); both((k) => { const sd = k ? 1 : -1; hp(k, sd * 0.16, -0.12, -0.38 - 0.05 * e, 1.35, -sd * 0.2, 0); }); return; }
  if (s.n === "pov1") {
    if (t < 7.6) return both((k) => P_IDLE(k, t));
    if (t < 9.55) { P_GUARD(0, t); P_GUARD(1, t); return; }
    if (t < 10.0) return both((k) => P_GUARD(k, t, 0.12));
    if (t < 10.42) { HBALL.visible = t > 10.25; return both((k) => P_SCOOP(k, t)); }
    if (t < RA() + 0.3) { HBALL.visible = t < RA(); P_THROW(t, RA()); return; }
    if (t < T.ab) return both((k) => P_GUARD(k, t));
    if (t < TC()) return both((k) => P_RUN(k, t));
    if (t < 12.6) { HBALL.visible = true; return both((k) => P_GUARD(k, t, 0.1)); }
    if (t < SLOWS) { const r = t < RB + 0.12 ? RB : RC; HBALL.visible = t < r; P_THROW(t, r); return; }
    if (t < 15.4) return;
    if (t < T.okay) return both((k) => P_IDLE(k, t));
    if (t < 16.72) { const w = eio(ramp(t, T.okay, 16.72)); hp(0, lerp(0.3, -0.35, w), -0.02, -0.2, 1.45, 0.4, -0.2); P_IDLE(1, t); return; }
    if (t < 17.12) { BIGB.visible = true; const g = ramp(t, 16.72, 17.1); BIGB.scale.setScalar(0.35 + 0.65 * g); BIGB.position.set(0, -0.3, -0.72); both((k) => { const sd = k ? 1 : -1; hp(k, sd * (0.12 + 0.18 * g), -0.3, -0.62, 0.1, -sd * 0.5, sd * 0.4); }); return; }
    if (t < RBIG()) { BIGB.visible = true; BIGB.scale.setScalar(1); const u = eio(ramp(t, 17.12, RBIG())); BIGB.position.set(0, lerp(-0.34, -0.22, u), -0.8); both((k) => { const sd = k ? 1 : -1; hp(k, sd * 0.31, lerp(-0.34, -0.22, u), -0.72, 0.3, -sd * 0.6, sd * 0.5); }); return; }
    if (t < RBIG() + 0.4) { const e = eout(ramp(t, RBIG(), RBIG() + 0.25)); both((k) => { const sd = k ? 1 : -1; hp(k, sd * lerp(0.3, 0.12, e), lerp(-0.05, -0.15, e), lerp(-0.5, -0.65, e), lerp(0.3, 0.6, e), 0, 0); }); return; }
    return both((k) => P_GUARD(k, t)); }
  if (s.n === "pov7") { if (t < W1() - 0.1) return both((k) => P_PLANT(k)); return both((k) => P_IDLE(k, t)); }
  if (s.n === "pov20") {
    if (t < T.renn - 0.1) return both((k) => P_IDLE(k, t));
    if (t < LAND0) return both((k) => P_RUN(k, t));
    if (t < GRAB) return both((k) => P_SCOOP(k, t));
    if (t < DROP) { HCRATE.visible = true; const j = t > 37.9 ? noise(t * 10, 9) * 0.06 : 0; HCRATE.position.set(j, -0.62 + 0.12 * ramp(t, GRAB, GRAB + 0.3), -0.78 - Math.abs(j)); HCRATE.rotation.set(0, j * 2, 0); both((k) => { const sd = k ? 1 : -1; hp(k, sd * 0.42 + j, -0.5 + 0.12 * ramp(t, GRAB, GRAB + 0.3), -0.76, 0.2, -sd * 0.9, 0); }); return; }
    if (t < 41.3) return both((k) => P_GUARD(k, t, t > 40.4 && t < 41.0 ? 0.06 : 0));
    if (t < 41.95) { P_GUARD(0, t); P_UPPER(1, pulse(t, UI_(), 0.18, 0.35)); return; }
    return both((k) => P_GUARD(k, t)); }
  if (s.n === "pov50") {
    if (t < LID0) { HLID.visible = true; HLID.position.set(0, -0.66, -0.55); HLID.rotation.set(1.25, 0, 0); both((k) => { const sd = k ? 1 : -1; hp(k, sd * 0.42, -0.62, -0.55, 0.95, -sd * 0.9, 0); }); return; }
    if (t < HOP) { const e = eout(ramp(t, LID0, LID0 + 0.2)); both((k) => { const sd = k ? 1 : -1; hp(k, sd * 0.25, lerp(-0.5, -0.4, e), lerp(-0.58, -0.66, e), lerp(0.95, -0.2, e), 0, 0); }); return; }
    if (t < SL) return both((k) => { const sd = k ? 1 : -1; hp(k, sd * 0.3, -0.22, -0.42, 0.7, 0, sd * 0.4); });
    return both((k) => { const sd = k ? 1 : -1, w = Math.sin((t - SL) * 5.2 + k) * 0.05; hp(k, sd * (0.34 + w), -0.2 - sd * Math.sin((t - SL) * 5.2) * 0.06, -0.42, 0.45, 0, sd * 0.6); }); }
}
// ---------- Figuren ----------
const talkM = (t, a, b, k = 2.5) => (t > a && t < b ? 1 + Math.abs(Math.sin(t * 11)) * k : 1);
function place(p, x, y, z, mode, t) { posePerson(p, t, mode); p.g.position.x = x; p.g.position.z = z; p.g.position.y += y; p.g.visible = true; }
function face(p, x, z) { p.g.rotation.y = Math.atan2(x - p.g.position.x, z - p.g.position.z); }
// Wurf-Animation einer Figur (Ausholen 0,35 s, Durchziehen 0,3 s), Ducken/Formen dazwischen
function throwAnim(p, t) { if (!p.thr) return false; for (const a of p.thr) { if (t > a - 0.38 && t < a + 0.3) { const ar = p.arms[1]; if (t < a) { const u = eio(ramp(t, a - 0.38, a)); ar.rotation.x = lerp(0, -3.6, u); ar.rotation.z = 0.2 * u; } else { const e = eout(ramp(t, a, a + 0.25)); ar.rotation.x = lerp(-3.6, -1.1, e); } p.arms[0].rotation.x = -1.2; return true; }
    if (t > a - 1.2 && t < a - 0.45) { const u = bump(t, a - 1.2, a - 1.05, a - 0.6, a - 0.45); p.g.rotation.x = 0.75 * u; p.arms.forEach((ar) => (ar.rotation.x = -0.9 * u)); return true; } } return false; }
function hitAnim(p, t) { if (!p.hit) return 0; for (const b of p.hit) if (t > b && t < b + 0.5) { const e = 1 - (t - b) / 0.5; p.head.rotation.x = -0.5 * e; p.arms.forEach((ar, k) => { ar.rotation.x = -2.2 * e; ar.rotation.z = (k ? 1 : -1) * 0.4 * e; }); p.mouth.scale.y = 3; return e; } return 0; }
function fallBack(p, t0, t, k = 1.45) { const e = eout(ramp(t, t0, t0 + 0.55)); if (t <= t0) return; p.head.rotation.x = -0.6 * Math.min(1, (t - t0) / 0.08); p.g.rotation.x = -k * e; p.arms.forEach((a, i) => { a.rotation.x = lerp(-1.2, -2.9, e); a.rotation.z = (i ? 1 : -1) * 0.6 * e; }); p.mouth.scale.y = 2.4; }
function updatePeople(t, s) {
  const cam = CAM.position, me = meAt(t); ALL.forEach((p) => (p.g.visible = false)); DFIGHT.g.visible = false;
  const fight = t < T.s5 && (s.n === "drone" || s.n === "pov1" || s.n === "slow");
  if (fight) { const sn = SN(t), dr = t < 4.3;
    [...FOES, SHOUT].forEach((p) => { const i = p.seed, h = p.home; let x = h.x + Math.sin(t * 0.8 + i) * 0.15, z = h.z; place(p, x, 0.02, z, "stand", t + i); face(p, me[0], me[2]); p.mouth.scale.y = 1.6 + Math.abs(Math.sin(t * 7 + i)) * 1.2;
      if (t < T.alle - 0.3 + rnd(i, 3) * 0.4) { if (p !== SHOUT) { p.g.rotation.y = rnd(i, 4) * 6.28; p.g.rotation.x = rnd(i, 5) < 0.3 ? 0.6 : 0; p.arms.forEach((a) => (a.rotation.x = rnd(i, 5) < 0.3 ? -0.9 : 0)); p.mouth.scale.y = 1.4; } }
      throwAnim(p, t); hitAnim(p, t);
      if (p === SHOUT) { p.mouth.scale.y = talkM(t, T.x1, T.s2, 3.2); if (t > T.x1 - 0.2 && t < T.alle + 0.6 && !p.thr?.some((a) => Math.abs(t - a) < 0.4)) { p.arms[1].rotation.x = -1.6; p.arms[0].rotation.x = -2.8 * bump(t, T.alle - 0.1, T.alle + 0.1, T.alle + 0.4, T.alle + 0.6); } fallBack(p, T.voll, t); }
      if (p === FOES[8]) fallBack(p, RB + 0.3, t, 1.0); if (p === FOES[18]) fallBack(p, RC + 0.3, t, 1.0); });
    { const p = GIANT, g = gPos(t), slow = s.n === "slow"; place(p, g[0], 0.02, g[1], t > 12.75 && t < 13.95 ? "run" : "stand", slow ? 12.75 + (t - 12.75) * 0.45 : t); face(p, 2.2, -0.2); p.mouth.scale.y = talkM(t, T.g1, T.s4, 3.4) * 1.3;
      if (t > 13.95 && t < RG + 0.4) { const ar = p.arms[1]; if (t < RG) { const u = eio(ramp(t, 13.95, RG)); ar.rotation.x = lerp(-1.0, -3.7, u); } else { ar.rotation.x = lerp(-3.7, -1.0, eout(ramp(t, RG, RG + 0.3))); } p.arms[0].rotation.x = -1.3; }
      if (t > T.mitten && t < RBIG() + 0.38) { p.mouth.scale.y = 3.2; p.arms.forEach((a, k) => (a.rotation.x = -2.6 + Math.sin(t * 9 + k * 3) * 0.3)); p.g.position.y += Math.abs(Math.sin(t * 6)) * 0.12; }
      fallBack(p, RBIG() + 0.38, t, 1.5); if (t > RBIG() + 0.38) p.g.position.y -= 0.35 * ramp(t, RBIG() + 0.6, RBIG() + 0.9); }
    BG.forEach((p, i) => { const h = p.home; let x = h.x, z = h.z, mode = "stand"; if (p.walk && !p.thr) { const q = ((t * 1.1 + i * 3) % 10) - 5; x = clamp(h.x + q, -20, 20); mode = "walk"; } place(p, x, 0.02, z, mode, t + i);
      if (p.kid) { const sm = SNOWMEN[i % SNOWMEN.length].position; face(p, sm.x, sm.z); p.g.rotation.x = 0.4 + Math.sin(t * 3 + i) * 0.2; p.arms.forEach((a, k) => (a.rotation.x = -1.2 + Math.sin(t * 4 + k + i) * 0.4)); p.mouth.scale.y = 2; return; }
      if (mode === "walk") p.g.rotation.y = Math.PI / 2 * ((Math.floor((t * 1.1 + i * 3) / 10) % 2) ? -1 : 1); else { const op = BG.find((q, j) => j !== i && q.team !== p.team && Math.abs(q.home.z - h.z) < 8); face(p, op ? op.home.x : 0, op ? op.home.z : 0); }
      p.mouth.scale.y = 1.5 + Math.abs(Math.sin(t * 6 + i)) * 1.5; throwAnim(p, t); hitAnim(p, t); });
  }
  // Tag 7: Leute auf der Schneedecke
  if (t >= T.s6 && t < T.s8 && s.n === "pov7") { const sn = SN(t) - 0.25; BG.slice(0, 16).forEach((p, i) => { const a = rnd(i, 80) * 6.28, r = 5 + rnd(i, 81) * 14; let x = 2 + Math.cos(a) * r * 0.8, z = -2 + Math.sin(a) * r * 1.2; const wk = i % 3 !== 0; if (wk) { x += Math.cos(a + 1.57) * (t - 28) * 0.9; z += Math.sin(a + 1.57) * (t - 28) * 0.9; } x = clamp(x, -12, 20); z = clamp(z, -26, 30);
      place(p, x, sn, z, wk ? "walk" : "stand", t + i); if (wk) p.g.rotation.y = Math.atan2(Math.cos(a + 1.57), Math.sin(a + 1.57)); else { p.g.rotation.x = 0.5; p.arms.forEach((ar) => (ar.rotation.x = -1.0 + Math.sin(t * 4 + i) * 0.5)); } p.mouth.scale.y = 1.3; }); }
  // Tag 20: Menge, Feuer, Kisten, Kämpfer
  if (t >= T.s8 && t < T.s11 && s.n === "pov20") { const sn = SN(t) - 0.2;
    BG.slice(0, 44).forEach((p, i) => { const fi = FIRES[i % 3].position; const a = i * 2.39, r = 1.3 + (i % 4) * 0.25; let x = fi.x + Math.cos(a) * r, z = fi.z + Math.sin(a) * r; if (i >= 15) { x = -17 + rnd(i, 82) * 34; z = -24 + rnd(i, 83) * 40; if (Math.hypot(x, z - 1) < 4) x += 5; } let mode = "stand";
      const tg = T.renn + rnd(i, 84) * 0.5; if (t > tg) { const c = CRATEP[1 + (i % 4)], u = clamp((t - tg) * 4.2 / (Math.hypot(c.x - x, c.z - z) || 1)); const ox = x, oz = z; x = lerp(x, c.x + Math.cos(a) * (0.9 + (i % 3) * 0.4), u); z = lerp(z, c.z + Math.sin(a) * (0.9 + (i % 3) * 0.4), u); mode = u < 1 ? "run" : "stand"; place(p, x, sn, z, mode, t + i); if (u < 1) face(p, c.x, c.z); else { face(p, c.x, c.z); p.arms.forEach((ar, k) => (ar.rotation.x = -1.6 + Math.sin(t * 9 + i + k * 2) * 0.6)); p.g.rotation.x = 0.25; } p.mouth.scale.y = 2.6; return; }
      place(p, x, sn, z, mode, t + i); if (i < 15) { face(p, fi.x, fi.z); p.arms.forEach((ar) => (ar.rotation.x = -1.3)); p.head.rotation.x = 0.2; } if (t > 33.9) { p.head.rotation.x = -0.6; } p.mouth.scale.y = 1.2; });
    { const p = DFIGHT; if (t > 36.6) { const c = Math.min(1, (t - 36.6) / 0.9); const x = lerp(-4.5, 0.15, eio(c)), z = lerp(-6.5, -4.75, eio(c)); place(p, x, sn, z, c < 1 ? "run" : "stand", t); face(p, me[0], me[2]); p.mouth.scale.y = talkM(t, T.d1, T.s10, 3.4) * 1.3;
        if (t > GRAB && t < DROP) { p.arms.forEach((a, k) => { a.rotation.x = -1.45 + noise(t * 10, k) * 0.15; a.rotation.z = (k ? -1 : 1) * 0.35; }); p.g.rotation.x = -0.15 + noise(t * 10, 7) * 0.08; }
        if (t > DROP) { p.arms.forEach((a, k) => { a.rotation.x = -1.2 + Math.sin(t * 4 + k) * 0.08; a.rotation.z = (k ? -1 : 1) * 0.15; }); }
        const wu = ramp(t, 39.95, 40.4), sw = eio(ramp(t, 40.4, 40.8)), rc = ramp(t, 40.8, 41.4); if (t > 39.95 && t < 41.4) { const a = p.arms[1]; a.rotation.x = lerp(lerp(-1.2, 0.55, wu), -1.6, sw); a.rotation.z = lerp(-0.9 * wu, 0.85, sw); if (rc > 0) { a.rotation.x = lerp(-1.6, -1.2, rc); a.rotation.z = lerp(0.85, -0.15, rc); } p.g.rotation.y += 0.35 * wu - 0.8 * sw + 0.45 * rc; }
        fallBack(p, UI_(), t); if (t > UI_()) { p.g.position.z -= 0.6 * eout(ramp(t, UI_(), UI_() + 0.5)); p.g.position.y -= 0.45 * ramp(t, UI_() + 0.35, UI_() + 0.7); } } } }
  // Kameraabstand
  if (isPov(s)) for (const p of ALL) { if (!p.g.visible || p === DFIGHT) continue; const dx = p.g.position.x - cam.x, dz = p.g.position.z - cam.z, d = Math.hypot(dx, dz); if (Math.abs(p.g.position.y - (cam.y - E)) < 1.4 && d < 0.8) { if (d < 0.01) p.g.position.x += 0.8; else { p.g.position.x = cam.x + dx / d * 0.8; p.g.position.z = cam.z + dz / d * 0.8; } } }
  // Du (Außensicht)
  const M = MEFULL; M.g.visible = s.n === "drone" || s.n === "slow" || s.n === "drone50" || s.n === "jump"; MELID.visible = false; if (!M.g.visible) { if (s.n === "pov50" && t > LID0) { MELID.visible = true; const lp = t < HOP + 0.15 ? [0, slopeY(8.8) + 0.04 + 0.5 * (1 - eout(ramp(t, LID0, LID0 + 0.3))), 8.8] : [me[0], me[1] - 0.06, me[2]]; MELID.position.set(...lp); MELID.rotation.set(0, t > SL ? -Math.cos((t - SL) * 5.2) * 0.3 : 0, 0); } return; }
  M.g.rotation.set(0, 0, 0);
  if (s.n === "drone") { place(M, 0, 0.02, 0, "stand", t); M.g.rotation.y = Math.PI; }
  if (s.n === "slow") { place(M, 2.2, 0.02, -0.2, "stand", t); face(M, gPos(t)[0], gPos(t)[1]); M.arms[1].rotation.x = t < 14.1 ? -1.1 : -2.4; M.arms[0].rotation.x = -1.3; M.head.rotation.x = 0.1; M.mouth.scale.y = 1.8; if (t > T.mitten - 0.25) M.g.rotation.x = -0.15; }
  if (s.n === "drone50") { const z = lerp(20, 14, ramp(t, T.s11, T.du50)); place(M, 0, slopeY(z), z, "walk", t); M.g.rotation.y = Math.PI; M.arms.forEach((a) => (a.rotation.x = -1.2)); MELID.visible = true; MELID.position.set(0, slopeY(z) + 1.05, z - 0.42); MELID.rotation.set(1.3, 0, 0); }
  if (s.n === "jump") { const tj = T.absprung + 0.08 + (t - s.a) * 0.22, mj = meAt(tj); place(M, mj[0], mj[1], mj[2], "stand", tj); M.g.rotation.y = Math.PI / 2; M.legs[0].rotation.x = -0.6; M.legs[1].rotation.x = 0.4; M.arms[0].rotation.z = -1.2; M.arms[1].rotation.z = 1.2; M.arms.forEach((a) => (a.rotation.x = -0.3)); M.g.rotation.x = 0.0; M.g.rotation.z = 0.15; M.mouth.scale.y = 3; MELID.visible = true; MELID.position.set(mj[0], mj[1] - 0.04, mj[2]); MELID.rotation.set(0.2, 0, 0.15); }
}
// ---------- Welt-Update ----------
function avaFront(t) { return kf([[46.8, 52], [48.45, 34], [49.65, 3], [50.7, -30], [51.5, -48]], t, -1)[1]; }
function updateWorld(t, s) {
  const sn = SN(t), t50 = tag50(t); SNOWP.position.y = sn; SLOPE.visible = t50; KICK.visible = t50; SNOWP.visible = true;
  CARS.forEach((g, i) => { const bur = sn > 1.4; g.visible = !bur; MOUNDS[i].visible = bur && sn < 6; MOUNDS[i].position.y = sn - 0.15; });
  SNOWMEN.forEach((g) => (g.visible = sn < 1.5)); KIOSKS.forEach((g) => (g.visible = sn < 3));
  WINF.visible = s.n === "pov7"; WINF.position.set(0, sn + 0.3, WINZ);
  ROOM.visible = s.n === "room"; DOORG.rotation.y = 0.32 * ramp(t, 26.2, 26.45) + 0.04 * bump(t, 26.55, 26.62, 26.85, 27.0);
  DCRUMB.forEach((c, k) => { const t0 = 26.3 + rnd(k, 1) * 0.8, u = clamp((t - t0) / 0.6); c.visible = t > t0 && s.n === "room"; c.position.set(0.35 + rnd(k, 2) * 0.12, Math.max(0.03, 1.0 + rnd(k, 3) * 1.0 - 4.9 * u * u * 0.36 * 3), -3.55 + u * 0.25); });
  // Bildschirme
  const off = t >= T.s8 && t < T.s14; if (off) setScr(4, 0); else if (t < T.s5) setScr(0, 0); else setScr(1, Math.floor(t * 2) % 2 === 0); SCREENS.forEach((S) => { if (S.L) S.L.intensity = off ? 0 : 5; });
  TICKM.map = t > T.s5 ? TICK[1] : TICK[0]; TICK[0].offset.x = TICK[1].offset.x = t * 0.06; TICKM.color.set(off ? "#000000" : "#ffffff");
  FIRES.forEach((g, k) => { g.visible = t >= T.s8 && t < T.s11; g.position.y = sn - 0.3; const fl = g.userData.fl; fl.forEach((f, i) => { f.scale.y = 0.8 + Math.abs(Math.sin(t * 13 + i * 2 + k)) * 0.7; f.rotation.z = Math.sin(t * 9 + i) * 0.2; }); g.userData.L.intensity = 14 + Math.sin(t * 17 + k) * 3; });
  // Kisten am Fallschirm
  CRATES.forEach((g, k) => { const c = CRATEP[k]; g.visible = t > c.td && t < T.s11 && !(k === 0 && t > GRAB && t < DROP); if (!g.visible) return; const ud = g.userData; const hp0 = heliAt(c.td);
    if (k === 0 && t > DROP) { g.position.set(0.7, 8.5, -3.9); g.rotation.set(0, 0.5, 0); ud.ch.visible = false; ud.st.forEach((l) => (l.visible = false)); return; }
    const u = clamp((t - c.td) / (c.tl - c.td)), y = lerp(hp0.y - 2, 8.5, 1 - Math.pow(1 - u, 1.25)); g.position.set(lerp(hp0.x, c.x, eout(u)), y, lerp(hp0.z, c.z, eout(u))); g.rotation.set(Math.sin(t * 2 + k) * 0.1 * (1 - u), k, Math.cos(t * 2.3 + k) * 0.1 * (1 - u)); const open = ramp(t, c.td + 0.1, c.td + 0.45); ud.ch.visible = u < 1; ud.st.forEach((l) => (l.visible = u < 1)); ud.ch.scale.set(open, 0.7 * open, open); });
  // Hubschrauber
  HELI.visible = t > 33.5 && t < 39.5; HSPOT.intensity = 0; if (HELI.visible) { const p = heliAt(t), q = heliAt(t + 0.2); HELI.position.copy(p); HELI.lookAt(V3(q.x, p.y, q.z).add(V3(0.001, 0, 0))); HELI.rotateY(Math.PI); HELI.rotation.x += 0.0; HELI.userData.rot.rotation.y = t * 31; HELI.userData.tr.rotation.x = t * 43; }
  // Lawine
  AVA.visible = (s.n === "pov50" && t > 46.7) || s.n === "jump"; if (AVA.visible) { const tt = s.n === "jump" ? T.absprung + 0.08 + (t - s.a) * 0.22 : t, zf = avaFront(tt);
    AVAB.forEach((m, k) => { const u = m.userData, z = zf + u.dz; m.position.set(u.x, slopeY(z) + u.y * 1.6 + Math.abs(Math.sin(tt * 3 + k)) * 1.5 - 1, z); m.rotation.set(tt * 2 + u.r, tt * 1.3 + k, 0); });
    AVAC.forEach((sp, k) => { const u = sp.userData, z = zf + u.dz; sp.position.set(u.x, slopeY(z) + u.y, z); sp.scale.setScalar(u.s * (1 + 0.2 * Math.sin(tt * 2 + k))); }); }
  // Schneefall
  const pov = isPov(s), fall = s.n === "lapse" ? 9 : s.n === "jump" ? 0.6 : 1.8, wind = s.n === "lapse" ? 3 : 0.7, tt = s.n === "lapse" ? t * 1.0 : t;
  FLN.o.visible = (pov && s.n !== "room") || s.n === "slow"; FLF.o.visible = !pov || s.n === "pov50"; FLN.o.material.opacity = t50 ? 0.55 : 0.95; FLF.o.material.size = s.n === "pov50" ? 0.25 : 0.5;
  if (FLN.o.visible) updFlakes(FLN, tt, CAM.position, fall, wind); if (FLF.o.visible) updFlakes(FLF, tt, CAM.position, fall * 2.2, wind * 2);
  updBalls(t);
}
function heliAt(t) { const K = [[33.4, -14, 46, 64], [35.0, 0, 30, -4], [35.75, 0, 29.5, -8], [36.6, 6, 32, -16], [39.6, 50, 48, -70]]; const k = kf(K.map((r) => [r[0], r[1], r[2], r[3]]), t, -1); return V3(k[1], k[2], k[3]); }
// ---------- Rendern ----------
let ready = false, pending = 0;
// Hook: 0 s bis s1 = Schnellschnitt-Vorschau der krassesten Momente (Flash-Forward), dann Drohne
let HOOKF = 0, HOOKW = 0;
function hookMap(t) { if (t >= T.s1) return null;
  if (t < 0.42) return lerp(13.7, 14.1, t / 0.42); if (t < 0.8) return lerp(T.mitten - 0.04, T.mitten + 0.3, (t - 0.42) / 0.38);
  if (t < 1.5) return lerp(40.6, 41.85, (t - 0.8) / 0.7); return lerp(56.2, 57.4, (t - 1.5) / (T.s1 - 1.5)); }
function renderAt(t) { const hm = hookMap(t); if (hm) { HOOKF = 1; HOOKW = Math.max(0, 1 - Math.min(...[0.8, 1.5].map((c) => Math.abs(t - c))) / 0.09) * 0.8; renderCore(hm); HOOKF = 0; return; } renderCore(t); }
function renderCore(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; RED = 0;
  if (!THROWS) buildThrows();
  const s = sceneAt(t); updatePeople(t, s); updateWorld(t, s); setupCamera(t, s); lights(t, s); updateWorld(t, s); updatePeople(t, s); hands(t, s); CAM.updateMatrixWorld(true);
  const src = render3D();
  const spd = isPov(s) ? runK(t) * 0.5 + (s.n === "pov50" && t > SL ? 0.4 + 0.5 * ramp(t, SL, 50.4) : 0) : s.n === "lapse" ? 0.25 : 0;
  const tint = t < T.s5 ? "rgba(150,170,255,0.16)" : s.n === "pov20" ? "rgba(140,160,200,0.2)" : s.n === "room" ? "rgba(255,190,120,0.18)" : "rgba(200,220,255,0.12)";
  composite(src, { tint, vig: s.n === "slow" || s.n === "jump" ? 0.6 : 0.42, soft: 0.1, bloom: t < T.s5 ? 0.42 : 0.3, blur: 9, mid0: 0.28, mid1: 0.78, speed: spd });
  screen(); splatHud(t);
  for (const [t0, k, d] of [[UI_(), 0.55, 0.18], [T.voll, 0.25, 0.15], [RBIG() + 0.38, 0.35, 0.2], [T.s6 - 0.1, 0.9, 0.5], [T.s8 - 0.1, 0.9, 0.5], [T.s11 - 0.1, 0.9, 0.5], [T.s14 - 0.05, 1.0, 0.7]]) if (t > t0 && t < t0 + d) WHITE = Math.max(WHITE, k * (1 - (t - t0) / d));
  for (const t0 of [T.s6, T.s8, T.s11, T.s14]) WHITE = Math.max(WHITE, ramp(t, t0 - 0.35, t0 - 0.1) * (t < t0 ? 0.9 : 0));
  for (const c of [4.3, SLOWS, T.mitten - 0.02, T.s5, T.n1, T.du50 - 0.1, T.absprung + 0.08]) if (Math.abs(t - c) < 0.07) BLACK = Math.max(BLACK, 0.5 * (1 - Math.abs(t - c) / 0.07));
  RED = Math.max(0.4 * pulse(t, UI_(), 0.02, 0.5), 0.3 * pulse(t, 40.75, 0.02, 0.4), 0.3 * ramp(t, 49.4, 50.6) * (t < T.absprung + 0.08 ? 1 : 0));
  if (HOOKF) WHITE = Math.max(WHITE, HOOKW);
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (RED > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, 380, W / 2, H / 2, 1150); g.addColorStop(0, "rgba(255,0,0,0)"); g.addColorStop(1, `rgba(200,0,0,${RED})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  if (!HOOKF) hud(t, s);
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
