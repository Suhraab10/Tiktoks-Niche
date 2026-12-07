// ===== Video 24: Schwerkraft fällt aus – Ego-Perspektive, schwebende Stadt, Kampf in der Luft, Absturz =====
let BLACK = 0, WHITE = 0, RED = 0;
const E = 1.65, GRAV = 10;
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, -(tz - z));
const pitTo = (x, y, z, tx, ty, tz) => Math.atan2(ty - y, Math.hypot(tx - x, tz - z));
const L = (t, x, y, z, tx, ty, tz, fov) => [t, x, y, z, yawTo(x, z, tx, tz), pitTo(x, y, z, tx, ty, tz), fov];
function kf(K, t, yi = 4) { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1] || A; const u = eio(clamp((t - A[0]) / Math.max(0.01, B[0] - A[0]))); return A.map((v, k) => { let w = B[k]; if (k === yi) { while (w - v > Math.PI) w -= 2 * Math.PI; while (w - v < -Math.PI) w += 2 * Math.PI; } return lerp(v, w, u); }); }
const bump = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
const pulse = (t, t0, a, b) => (t < t0 ? ramp(t, t0 - a, t0) : 1 - ramp(t, t0, t0 + b));
const _v = V3(), _w = V3();
const headPos = (p) => p.head.getWorldPosition(_v.set(0, 0, 0)).clone();
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const ein = (x) => x * x * x;
// ---------- Zeitpunkte ----------
const TF = () => T.eins + 0.53;            // Schwerkraft kehrt zurück
const H1 = () => T.stoss, H2 = () => T.auto;   // Abstoßen von Auto zu Auto
const HIT2 = () => T.ramm + 0.32, SWG = () => T.ramm - 0.5; // 2. Treffer (Aufwärtshaken), Günthers Schwinger
const PUSHB = () => T.stoesst, RAM = () => T.ramm, CATCH = () => T.wieder, PUSH4 = () => T.abst, GRIP = () => T.fest;
// Blickrichtung beim Kampf: zum Fernsehturm
const D0 = [-4, 26.5, -6];
const FWD = (() => { const dx = FTC[0] - D0[0], dz = FTC[1] - D0[2], l = Math.hypot(dx, dz); return [dx / l, 0, dz / l]; })();
const RIGHT = [-FWD[2], 0, FWD[0]], LEFT = [FWD[2], 0, -FWD[0]];
const RAMP_ = add3(D0, FWD, 8.6); RAMP_[1] = 27.0; // Ramm-Punkt
const P44 = [-8.8, 31.7, -14.6];
const NRM = (() => { const dx = P44[0] - FTC[0], dz = P44[2] - FTC[1], l = Math.hypot(dx, dz); return [dx / l, 0, dz / l]; })();
const GY = 31.4, GSURF = [FTC[0] + NRM[0] * FTR(GY), GY, FTC[1] + NRM[2] * FTR(GY)], GEYE = add3(GSURF, NRM, 0.5);
// ---------- Dein Weg (Augenposition) ----------
// [t, x, y, z, Ease des Abschnitts bis hierher, Bogen]
const MEK = () => [[0, 6, E, 8], [6.37, 6, E, 8, "lin"], [9.81, 6.1, E + 0.35, 7.8, "eio"], [12.35, 6.6, 3.8, 7.1, "ein"], [13.68, 7.0, 6.9, 6.5, "lin"], [18.0, 4.7, 22.4, 4.7, "eout"], [H1(), 4.5, 22.5, 4.5, "eio"],
  [H2() - 0.12, 0.6, 23.5, 0.1, "eout", 1.0], [H2(), 0.5, 23.5, 0.0, "eio"], [19.95, -3, 24.5, -4, "eout", 1.0], [28.3, D0[0], D0[1], D0[2], "eio"], [PUSHB() + 0.05, D0[0] - 0.05, D0[1] + 0.05, D0[2] - 0.05, "eio"],
  [RAM(), RAMP_[0] - FWD[0] * 0.9, RAMP_[1], RAMP_[2] - FWD[2] * 0.9, "ein"], [CATCH(), RAMP_[0] - FWD[0] * 0.3, 28.6, RAMP_[2] - FWD[2] * 0.3, "eout"], [43.58, -8.6, 31.6, -14.4, "eio"], [PUSH4(), P44[0], P44[1], P44[2], "eio"],
  [GRIP(), GEYE[0], GEYE[1], GEYE[2], "lin", 0.6], [1e9, GEYE[0], GEYE[1], GEYE[2], "lin"]];
let _MEK = null;
function meAt(t) { const K = _MEK || (_MEK = MEK()); let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1]; const r = clamp((t - A[0]) / Math.max(0.001, B[0] - A[0]));
  const e = B[4] === "lin" ? r : B[4] === "ein" ? r * r : B[4] === "eout" ? eout(r) : eio(r); const p = [lerp(A[1], B[1], e), lerp(A[2], B[2], e), lerp(A[3], B[3], e)]; if (B[5]) p[1] += B[5] * Math.sin(Math.PI * r);
  if (t > GRIP()) { const j = TF(); p[1] -= 0.28 * eout(ramp(t, j, j + 0.25)) - 0.08 * Math.sin(clamp((t - j) / 1.2) * Math.PI * 3) * (t > j ? 1 : 0); }
  if (t > 6.37 && t < 9.81) p[1] += Math.abs(Math.sin((t - 6.37) * 9)) * 0.06 * (1 - ramp(t, 6.37, 8));
  return p; }
// angezeigte Höhe (passt zu „Zehn Meter. Zwanzig.“)
function altAt(t) { const K = [[0, 0], [9.81, 0], [13.68, 5], [T.zehn, 10], [T.zwanzig, 20], [19.95, 22], [28.3, 25], [37.38, 27], [T.dreissig, 30], [GRIP(), 31], [1e9, 31]]; let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; return lerp(K[i][1], K[i + 1][1], clamp((t - K[i][0]) / (K[i + 1][0] - K[i][0]))); }
// ---------- Szenen ----------
const SCN = () => [[5.2, "drone"], [19.6, "pov"], [T.n1, "orbit"], [T.s6, "news"], [T.s7, "spree"], [T.d1, "pov"], [T.s8, "gclose"], [41.53, "pov"], [T.s12, "below"], [T.s13, "pov"], [T.eins, "grip"], [T.kracht, "pov"], [51.33, "fall"], [T.s15, "crash"], [1e9, "end"]];
function sceneAt(t) { const S = SCN(); for (let i = 0; i < S.length; i++) if (t < S[i][0]) return { n: S[i][1], a: i ? S[i - 1][0] : 0, b: S[i][0] }; }
const isPov = (s) => s.n === "pov";
// ---------- Spezial-Objekte ----------
const thiefHead = () => headPos(THIEF), kumpelHead = () => headPos(KUMPEL);
function hcPos(k, t) { // Autos zum Abstoßen: [x,y,z,ry,rx]
  const me = (tt) => meAt(tt);
  const spec = [[[15, 0, 0], 6.6, H1(), () => { const a = meAt(H1()), b = meAt(H2()); return [a, b]; }], [[-2, 0, 12], 6.9, H2(), () => [meAt(H2()), meAt(19.95)]], [[-10, 0, 3], 7.1, 19.95, () => [meAt(19.95), add3(meAt(19.95), [-1, 0, -1])]], [[-16, 0, -6], 37.5, PUSH4(), () => [P44, GEYE]]][k];
  const [g0, tl, tp, ab] = spec, [a, b] = ab(), dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, d = [dx / l, 0, dz / l];
  const tgt = [a[0] + d[0] * 1.0, a[1] - 2.35, a[2] + d[2] * 1.0], ry = Math.atan2(d[0], d[2]) + Math.PI / 2;
  if (t < tl) return [g0[0], 0, g0[2], ry + 1.2, 0];
  const u = eio(ramp(t, tl, tp - 0.5)); let p = [lerp(g0[0], tgt[0], u), lerp(0, tgt[1], u), lerp(g0[2], tgt[2], u)]; let rx = 0.3 * Math.sin((t - tl) * 0.7) * (1 - u) + 0.04 * Math.sin(t * 1.3 + k);
  if (t > tp) { const q = 1 - Math.exp(-(t - tp) * 0.5); p = [p[0] - d[0] * 9 * q, p[1] - 8 * q, p[2] - d[2] * 9 * q]; rx += 1.5 * q; }
  return [p[0], p[1], p[2], ry + 1.2 * (1 - u) + 0.15 * Math.sin(t * 0.4 + k), rx]; }
function busrPos(t) { const tl = 6.8; if (t < tl) return [11, 0, 13, 0, 0, 0]; const dt = t - tl; return [lerp(11, 9.0, eio(ramp(t, tl, 17.2))), Math.min(dt * 0.75, 9.5) + 0.3 * Math.sin(t * 0.8), lerp(13, 9.5, eio(ramp(t, tl, 17.2))), dt * 0.35, 0.25 * Math.sin(dt * 0.5) + dt * 0.12, 0.1 * dt]; }
const BUS2T = () => add3(add3(D0, LEFT, 3.3), [0, -1.9, 0]);
function bus2Pos(t) { const tg = BUS2T(), ry = Math.atan2(FWD[0], FWD[2]); const u = eio(ramp(t, 7.0, 31.0)); let p = [lerp(27.5, tg[0], u), lerp(0, tg[1], u), lerp(-10, tg[2], u)]; if (t < 7.0) return [27.5, 0, -10, Math.PI, 0];
  if (t > PUSHB()) { const q = 1 - Math.exp(-(t - PUSHB()) * 0.9); p = add3(p, LEFT, 3.2 * q); } return [p[0], p[1], p[2], ry + 0.4 * (1 - u) + 0.04 * Math.sin(t), 0.05 * Math.sin(t * 0.7)]; }
const THIEF_T1 = () => add3(RAMP_, [0, 0.3 - 1.0, 0]);
function thiefPos(t) { // Körpermitte unten (Füße) [x,y,z]
  const D = D0, ph = phoneFloat(T.typ + 0.43), a = add3(add3(D, RIGHT, 7.5), [FWD[0] * 2, -0.6, FWD[2] * 2]), g = add3(add3(ph, RIGHT, 0.55), [0, -1.25, 0]), t1 = THIEF_T1();
  if (t < T.typ - 0.5) return a; if (t < T.typ + 0.43) return a.map((v, k) => lerp(v, g[k], eio(ramp(t, T.typ - 0.5, T.typ + 0.43))));
  if (t < RAM()) return g.map((v, k) => lerp(v, t1[k], eio(ramp(t, T.typ + 0.43, T.d1 + 0.2)))) .map((v, k) => v + (k === 1 ? 0.15 * Math.sin(t * 1.7) : 0));
  if (t < HIT2()) { const k = 0.35 * eout(ramp(t, RAM(), RAM() + 0.15)); return add3(t1, FWD, k); }
  const q = 1 - Math.exp(-(t - HIT2()) * 0.55); return add3(add3(t1, FWD, 9 * q), [0, 5 * q, 0]).map((v, k) => v + (k === 0 ? RIGHT[0] * 3 * q : k === 2 ? RIGHT[2] * 3 * q : 0)); }
function phoneFloat(t) { const m = meAt(t); return add3(add3(m, FWD, 0.75), [0, -0.3 + 0.05 * Math.sin(t * 2), 0]); }
function phonePos(t) { // [x,y,z] oder null (in deiner Hand)
  if (t < 28.45) return null; if (t < T.typ + 0.43) { const m = meAt(t), u = eout(ramp(t, 28.45, 29.0)); const f = phoneFloat(t); return [f[0], lerp(m[1] - 1.0, f[1], u), f[2]]; }
  if (t < HIT2()) return null; // in Günthers Hand
  if (t < CATCH()) { THIEF.arms[1].updateWorldMatrix(true, false); const h = THIEF.arms[1].localToWorld(_w.set(0, -0.62, 0.1)); const t0 = [h.x, h.y, h.z]; const m = meAt(CATCH()), d = add3(add3(m, FWD, 0.5), [0, -0.25, 0]); const u = eio(ramp(t, HIT2() + 0.1, CATCH())); return [lerp(t0[0], d[0], u), lerp(t0[1], d[1], u) + 0.6 * Math.sin(u * Math.PI), lerp(t0[2], d[2], u)]; }
  return null; }
// ---------- Kamera ----------
function aimP(x) { const r = typeof x === "function" ? x() : x; return r.isVector3 ? [r.x, r.y, r.z] : r; }
// POV-Blickziele: [t, Ziel (Punkt oder Funktion), fov]
const AIM = () => { const me = meAt, F = (k, dy = 0) => () => { const m = meAt(TNOW); return [m[0] + FWD[0] * k, m[1] + dy, m[2] + FWD[2] * k]; };
  return [[5.2, [-24, 9, -26], 60], [5.9, [30, 2.5, 6], 62], [6.6, [30, 3, 2], 62], [7.44, [30, 6, -6], 64], [7.9, () => { const b = busrPos(TNOW); return [b[0], b[1] + 2, b[2]]; }, 64], [8.45, [-4, 3, 2], 64], [9.3, [-6, 2.5, 4], 64], [9.81, [2, 0, 0], 70], [10.4, [4, 0.5, 2], 68],
    [10.71, () => kumpelHead(), 60], [12.15, () => kumpelHead(), 60], [12.35, [7.6, 3.6, 5.6], 62], [13.4, [7.6, 5.0, 5.6], 62], [13.68, [7.6, 2.0, 5.6], 64], [14.6, [7.4, 0, 5.0], 70], [15.83, [5.2, 0, 4.4], 74], [16.6, () => { const b = busrPos(TNOW); return [b[0], b[1], b[2]]; }, 70], [17.53, () => { const b = busrPos(TNOW); return [b[0], b[1], b[2]]; }, 68],
    [17.9, [1.5, 24.0, 1.0], 66], [H1(), [0.5, 25.2, 0], 66], [H2() - 0.1, [-3, 26.2, -4], 70], [19.6, [-6, 26.5, -8], 70],
    [28.3, F(4, -0.8), 62], [28.9, () => phoneFloat(TNOW), 58], [29.2, () => phoneFloat(TNOW), 58], [T.typ + 0.3, () => thiefHead(), 60], [T.d1, () => thiefHead(), 56], [32.53, () => thiefHead(), 56], [32.83, () => { const b = bus2Pos(TNOW); return [b[0], b[1] + 1.6, b[2]]; }, 62], [PUSHB() + 0.1, () => thiefHead(), 66], [RAM(), () => thiefHead(), 74],
    [T.wirbel + 0.3, () => thiefHead(), 64], [36.53, () => { const p = phonePos(TNOW); return p || thiefHead(); }, 58], [CATCH(), F(0.6, -0.5), 58], [T.piept, F(0.6, -0.55), 54], [40.13, F(0.6, -0.55), 54], [T.dreissig + 0.1, F(3, -28), 72], [41.53, F(3, -28), 72],
    [T.s12, [FTC[0], 33, FTC[1]], 60], [T.turm + 0.5, [FTC[0], 140, FTC[1]], 56], [44.53, [FTC[0], 60, FTC[1]], 60], [PUSH4() - 0.2, [P44[0] + NRM[0] * -2, 29.5, P44[2] + NRM[2] * -2], 64], [PUSH4() + 0.2, [FTC[0], 32, FTC[1]], 70], [GRIP(), [FTC[0], 32.23, FTC[1]], 62], [47.33, [FTC[0], 34, FTC[1]], 62],
    [T.eins, () => add3(GEYE, NRM, 26).map((v, k) => (k === 1 ? 6 : v)), 66], [TF(), () => add3(GEYE, NRM, 30).map((v, k) => (k === 1 ? 0 : v)), 70], [T.kracht, () => add3(GEYE, NRM, 34).map((v, k) => (k === 1 ? 0 : v)), 70]]; };
let _AIM = null;
function povAim(t) { const K = _AIM || (_AIM = AIM()); let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1]; const u = eio(clamp((t - A[0]) / Math.max(0.01, B[0] - A[0]))); const a = aimP(A[1]), b = aimP(B[1]); return [[lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)], lerp(A[2], B[2], u)]; }
function shakeAmp(t) { let a = 0; for (const [t0, k, d] of [[T.ruck, 2.2, 1.0], [H1(), 0.5, 0.3], [H2(), 0.5, 0.3], [RAM(), 2.2, 0.4], [HIT2(), 2.6, 0.6], [GRIP(), 1.4, 0.5], [TF(), 2.0, 0.8], [T.kracht + 0.3, 0.8, 1.5], [PUSHB(), 0.5, 0.3], [PUSH4(), 0.6, 0.3]]) if (t > t0 && t < t0 + d) a += k * (1 - (t - t0) / d) ** 2; return a; }
const flying = (t) => (t > PUSHB() && t < RAM()) || (t > PUSH4() && t < GRIP()) || (t > H1() && t < 19.95);
function camFor(s, t) {
  const m = meAt(t);
  switch (s.n) {
    case "drone": return kf([L(T.s1, 34, 214, 46, FTC[0], 212, FTC[1], 48), L(4.15, 40, 52, 46, 6, 1, 8, 54), L(5.2, 11.5, 2.4, 15, 6, 1.4, 8, 60)], t);
    case "orbit": { const u = (t - s.a) / (s.b - s.a), a = 2.4 + u * 1.3, R = 5.8 - u * 0.8; return L(t, m[0] + Math.cos(a) * R, m[1] + 0.6 - u * 0.8, m[2] + Math.sin(a) * R, m[0], m[1] - 0.6, m[2], 60); }
    case "news": { const u = eio(ramp(t, s.a, s.b)); return L(t, lerp(0.4, 0.15, u), -200 + 1.38, lerp(3.0, 2.3, u), 0, -200 + 1.08, -0.8, 40); }
    case "gclose": { const h = thiefHead(), m2 = meAt(t), d = [m2[0] - h.x, 0, m2[2] - h.z], n = Math.hypot(d[0], d[2]) || 1, u = (t - s.a) / (s.b - s.a), side = [-d[2] / n, 0, d[0] / n], R = lerp(1.9, 1.35, eio(u)); return L(t, h.x + d[0] / n * R + side[0] * 0.45, h.y + 0.12, h.z + d[2] / n * R + side[2] * 0.45, h.x, h.y - 0.05, h.z, 48); }
    case "spree": { const u = eio(ramp(t, s.a, s.b)); return L(t, lerp(16, 30, u), lerp(30, 20, u), lerp(34, 22, u), lerp(60, 60, u), lerp(-2, 12, u), lerp(-14, -24, u), lerp(62, 58, u)); }
    case "below": { const u = eio(ramp(t, s.a, s.b)); return L(t, lerp(-1, -2.5, u), 1.4, lerp(4, 2, u), m[0], m[1] - 0.8, m[2], lerp(72, 64, u)); }
    case "grip": { const tg = [-NRM[2], 0, NRM[0]], c = add3(add3(add3(GSURF, NRM, 2.4), tg, 1.9), [0, -0.5 + (t - s.a) * 0.3, 0]); return L(t, c[0], c[1], c[2], GEYE[0], GEYE[1] - 0.55, GEYE[2], 54); }
    case "fall": { const u = eio(ramp(t, s.a, s.b)); return L(t, lerp(42, 41, u), lerp(21, 16, u), lerp(34, 30, u), 31, lerp(8, 3, u), -14, 66); }
    case "crash": { const u = eio(ramp(t, s.a, s.b)); return L(t, lerp(34, 33, u), lerp(3.2, 4.2, u), lerp(36, 30, u), 52, lerp(4, 6, u), -14, 64); }
    case "end": { const u = eio(ramp(t, s.a, T.ende)), a = Math.atan2(NRM[2], NRM[0]) + lerp(0.9, -0.6, u), R = lerp(4.2, 42, u * u), h = lerp(-0.5, 14, u * u); return L(t, GEYE[0] + Math.cos(a) * R, GEYE[1] + h, GEYE[2] + Math.sin(a) * R, lerp(GEYE[0], FTC[0], u), lerp(GEYE[1] - 0.6, 26, u), lerp(GEYE[2], FTC[1], u), lerp(56, 62, u)); }
  }
  // ---- Ego-Perspektive ----
  const [tg, fov0] = povAim(t); let yaw = yawTo(m[0], m[2], tg[0], tg[2]), pitch = pitTo(m[0], m[1], m[2], tg[0], tg[1], tg[2]), fov = fov0, roll = 0;
  const fl = t > T.ruck && t < GRIP(); if (fl) { roll += Math.sin(t * 0.7) * 0.08 + Math.sin(t * 0.31) * 0.05; yaw += Math.sin(t * 0.5) * 0.03; }
  if (flying(t)) { fov += 6; roll += Math.sin(t * 6) * 0.03; }
  const a = shakeAmp(t); yaw += noise(t * 24, 4) * 0.03 * a; pitch += noise(t * 24, 3) * 0.03 * a; roll += noise(t * 20, 5) * 0.04 * a;
  return [t, m[0] + noise(t * 28, 1) * 0.035 * a, m[1] + noise(t * 28, 2) * 0.035 * a, m[2], yaw, pitch, fov, roll];
}
function setupCamera(t, s) { const [, x, y, z, yaw, pitch, fov, roll = 0] = camFor(s, t); CAM.position.set(x, y, z); CAM.fov = fov; CAM.updateProjectionMatrix(); CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch, -yaw, roll + (isPov(s) ? 0 : Math.sin(t * 0.45) * 0.006));
  if (isPov(s)) { const dk = Math.sin(Math.PI * ramp(t, SWG() - 0.1, SWG() + 0.35)); CAM.position.y -= 0.35 * dk; CAM.rotation.z += 0.32 * dk; CAM.rotation.x -= 0.1 * dk; }
  CAM.updateMatrixWorld(true); }
// ---------- Licht ----------
function lights(t, s) { skyU.top.value.set("#2f6fc4"); skyU.hor.value.set("#cfe4f6"); FOG.color.set("#cfdcea"); FOG.near = 90; FOG.far = 900; SC.fog = FOG; HEMI.color.set("#eef6ff"); HEMI.groundColor.set("#a89a88"); HEMI.intensity = 1.15; SUNL.color.set("#fff0d8"); SUNL.intensity = 2.6; R3.toneMappingExposure = 0.88;
  const F = isPov(s) ? CAM.position : s.n === "drone" ? V3(6, 0, 8) : s.n === "news" ? V3(0, -200, 0) : s.n === "spree" || s.n === "crash" || s.n === "fall" ? V3(46, 4, 0) : V3(...meAt(t)); const r = isPov(s) ? 24 : 46;
  Object.assign(SUNL.shadow.camera, { left: -r, right: r, top: r, bottom: -r }); SUNL.shadow.camera.updateProjectionMatrix(); SUNL.position.set(F.x + 40, F.y + 60, F.z + 25); SUNL.target.position.set(F.x, F.y, F.z); }
// ---------- Schweben / Fallen ----------
function flState(f, t) { // → [x,y,z, rx,ry,rz, landed]
  const tw = Math.min(t, f.tl); let x = f.x, z = f.z; if (f.drive) z += f.drive * tw; if (f.walkv) { x += Math.sin(f.ry) * f.walkv * tw; z += Math.cos(f.ry) * f.walkv * tw; }
  const at = (tt) => { if (tt < f.tl) return [x, f.y, z, 0, f.ry, 0]; const dt = tt - f.tl; let xx = x + f.dx * dt, zz = z + f.dz * dt; if (f.drive) zz += f.drive * (1 - Math.exp(-dt * 0.9)) / 0.9; const y = f.y + Math.min(f.cap, f.vy * dt + 0.5 * (1 - Math.exp(-dt * 3)));
    return [xx, y, zz, f.w[0] * dt + (f.kind === "car" ? 0.08 * Math.sin(tt * 0.9 + f.i) : 0), f.ry + f.w[1] * dt, f.w[2] * dt]; };
  const tf = TF(); if (t < tf) return [...at(t), 0];
  const S = at(tf), h = S[1] - f.y, tfall = Math.sqrt(2 * Math.max(0.01, h) / GRAV), d = t - tf;
  const lr = f.kind === "person" ? [0, S[4], 0] : [f.land[0], S[4], f.land[1]];
  if (d < tfall) { const u = d / tfall; return [S[0], S[1] - 0.5 * GRAV * d * d, S[2], lerp(S[3], lr[0], u * u), S[4], lerp(S[5], lr[2], u * u), 0]; }
  return [S[0], f.y + (lr[0] > 1 ? (f.kind === "bus" ? 3.3 : 1.45) : 0), S[2], lr[0], lr[1], lr[2], 1]; }
const landT = (f) => { const tf = TF(); const tmp = flStateAtTF(f); return tf + Math.sqrt(2 * Math.max(0.01, tmp - f.y) / GRAV); };
function flStateAtTF(f) { return flState(f, TF() - 1e-4)[1]; }
let EVENTS = null; // Landungen → Staub / Spritzer
function buildEvents() { EVENTS = []; for (const f of FLO) { const lt = landT(f), S = flState(f, lt + 0.01); if (lt - TF() > 0.05) EVENTS.push({ t: lt, p: [S[0], 0.6, S[2]], s: f.kind === "bus" ? 9 : f.kind === "car" ? 5.5 : f.kind === "person" ? 1.6 : 2.2, c: "#d8d0c4" }); }
  for (const b of BLOBS) { const st = blobAt(b, TF() - 1e-3), h = st[1] - (b.y < 0 ? -1.2 : 0.4), lt = TF() + Math.sqrt(2 * Math.max(0.01, h) / GRAV); EVENTS.push({ t: lt, p: [st[0], b.y < 0 ? 0 : 0.8, st[2]], s: b.r * (b.y < 0 ? 4.5 : 3), c: "#e8f4ff", w: 1 }); }
  EVENTS.sort((a, b) => a.t - b.t); }
function blobAt(b, t) { if (t < b.t0) return [b.x, b.y, b.z, 0]; const dt = t - b.t0, sc = b.vy === 0 ? eout(clamp(dt / 0.7)) : 1; return [b.x + b.dx * dt, b.y + Math.min(b.cap, b.vy * dt) + (b.vy === 0 ? 0.3 * Math.sin(t * 0.8 + b.i) : 0), b.z + b.dz * dt, sc]; }
function updBlobs(t) { const tf = TF(); for (const b of BLOBS) { let st = blobAt(b, Math.min(t, tf)), vis = t > b.t0; if (t > tf) { const d = t - tf, y = st[1] - 0.5 * GRAV * d * d; if (y < (b.y < 0 ? -1.2 : 0.4)) vis = false; st = [st[0], y, st[2], st[3]]; }
    b.m.visible = vis && st[3] > 0.01; if (!b.m.visible) continue; const w = Math.sin(t * 3.1 + b.i) * 0.12, w2 = Math.cos(t * 2.3 + b.i * 2) * 0.1; b.m.position.set(st[0], st[1], st[2]); b.m.scale.set(b.r * (1 + w) * st[3], b.r * (1 - w + w2) * st[3], b.r * (1 - w2) * st[3]); b.m.rotation.y = t * 0.3 + b.i; } }
function updPuffs(t) { let j = 0; for (const P of EVENTS) { const D = P.w ? 1.4 : 1.1; if (t < P.t || t > P.t + D) continue; if (j + 3 > PUFFS.length) break; const u = (t - P.t) / D; for (let k = 0; k < 3; k++) { const s = PUFFS[j++], a = k * 2.1 + P.t * 7; s.visible = true; s.material.color.set(P.c); s.material.opacity = 0.85 * (1 - u); const r = P.s * (0.35 + 0.25 * k) * (0.5 + eout(u)); s.scale.setScalar(r * 1.6); s.position.set(P.p[0] + Math.cos(a) * r * 0.4, P.p[1] + r * 0.35 + (P.w ? u * P.s * 0.6 : 0), P.p[2] + Math.sin(a) * r * 0.4); } } for (; j < PUFFS.length; j++) PUFFS[j].visible = false; }
// ---------- Figuren ----------
const talkM = (t, a, b, k = 2.5) => (t > a && t < b ? 1 + Math.abs(Math.sin(t * 11)) * k : 1);
function resetP(p) { p.g.rotation.set(0, 0, 0); p.legs.forEach((l) => l.rotation.set(0, 0, 0)); p.arms.forEach((a) => a.rotation.set(0, 0, 0)); p.head.rotation.set(0, 0, 0); p.mouth.scale.y = 1; if (p.eyes) p.eyes.forEach((e) => (e.scale.y = 1)); }
function flail(p, t, k = 1) { const i = p.seed || p.i; p.arms[0].rotation.set(-1.6 + Math.sin(t * 3.2 + i) * 0.9 * k, 0, -0.9 - Math.sin(t * 2.1 + i) * 0.4); p.arms[1].rotation.set(-1.6 + Math.sin(t * 3.0 + i + 1) * 0.9 * k, 0, 0.9 + Math.sin(t * 2.4 + i) * 0.4); p.legs[0].rotation.x = Math.sin(t * 4 + i) * 0.6 * k; p.legs[1].rotation.x = -Math.sin(t * 4 + i) * 0.6 * k; p.mouth.scale.y = 2 + Math.abs(Math.sin(t * 5 + i)) * 1.5; }
function walkP(p, t) { const ph = t * 6 + (p.seed || 0) * 1.7, a = Math.sin(ph) * 0.45; p.legs[0].rotation.x = a; p.legs[1].rotation.x = -a; p.arms[0].rotation.x = -a; p.arms[1].rotation.x = a; return Math.abs(Math.cos(ph)) * 0.04; }
function updatePeople(t, s) {
  ALL.forEach((p) => (p.g.visible = false));
  for (const p of PEOPLE) { const f = p.f; f.walkv = p.walk ? 1.2 : 0; const S = flState(f, t); resetP(p); p.g.visible = true; p.g.position.set(S[0], S[1], S[2]); p.g.rotation.set(S[3], S[4], S[5]);
    if (t < f.tl) { if (p.walk) p.g.position.y += walkP(p, t); else p.arms[0].rotation.z = -0.08; if (t > T.ruck) { p.arms.forEach((a, k) => (a.rotation.z = (k ? 1 : -1) * 1.0)); p.mouth.scale.y = 2.5; } }
    else if (!S[6]) flail(p, t, t > TF() ? 1.6 : 1); else { p.legs.forEach((l) => (l.rotation.x = -1.5)); p.g.position.y = S[1] - 0.45; p.arms.forEach((a, k) => (a.rotation.z = (k ? 1 : -1) * 0.5)); p.mouth.scale.y = 2; } }
  // Kumpel an der Laterne
  { const p = KUMPEL; resetP(p); p.g.visible = true; const tg = T.ruck + 0.25;
    if (t < tg) { p.g.position.set(7.0, 0, 6.6); p.g.rotation.y = yawTo(7, 6.6, 6, 8) * -1 + Math.PI; p.g.rotation.y = Math.atan2(6 - 7, 8 - 6.6); p.mouth.scale.y = talkM(t, 5.4, 6.2, 1.5); }
    else { const lift = t < TF() ? eio(ramp(t, tg, 11.0)) : 1 - eout(ramp(t, TF(), TF() + 0.45)); const hy = 1.7 + 1.6 * lift; // Hände am Mast
      p.g.position.set(L0[0] + 0.45, hy - 1.42 - 0.25 * lift + 0.1 * Math.sin(t * 1.5), L0[1] + 0.55); p.g.rotation.order = "YXZ"; p.g.rotation.y = Math.atan2(6 - L0[0], 8 - L0[1]); p.g.rotation.x = -1.25 * lift + 0.15 * Math.sin(t * 1.1) * lift;
      p.arms.forEach((a, k) => { a.rotation.x = -2.9 + 0.3 * lift; a.rotation.z = (k ? -1 : 1) * 0.25; }); p.legs[0].rotation.x = Math.sin(t * 3) * 0.5 * lift; p.legs[1].rotation.x = -Math.sin(t * 3) * 0.5 * lift; p.mouth.scale.y = talkM(t, T.x1, T.s3, 3.4) * (t > T.x1 ? 1.3 : 2); if (t > TF() + 0.45) { p.g.rotation.x = 0; p.g.position.y = -0.4; p.legs.forEach((l) => (l.rotation.x = -1.5)); p.arms[1].rotation.x = -1.2; } } }
  // Dieb
  if (t > T.typ - 0.6 && t < TF()) { const p = THIEF, q = thiefPos(t); resetP(p); p.g.visible = true; p.g.position.set(q[0], q[1], q[2]); const m = meAt(t); p.g.rotation.order = "YXZ"; p.g.rotation.y = Math.atan2(m[0] - q[0], m[2] - q[2]); p.g.rotation.x = 0.15 * Math.sin(t * 1.3);
    if (t < T.typ + 0.43) { p.arms[1].rotation.x = -1.4 - 0.2 * ramp(t, T.typ, T.typ + 0.4); p.arms[0].rotation.x = -0.6; p.legs[0].rotation.x = 0.4; p.mouth.scale.y = 1.8; }
    else if (t < RAM()) { p.arms[1].rotation.x = -2.5 + 0.2 * Math.sin(t * 6); p.arms[0].rotation.x = -0.8; p.mouth.scale.y = t > T.d1 ? talkM(t, T.d1, T.s8, 3.2) * 1.3 : 2.4; p.head.rotation.x = -0.2; p.legs[0].rotation.x = 0.5; p.legs[1].rotation.x = -0.3;
      if (t > PUSHB()) { const w = ramp(t, SWG() - 0.45, SWG()), sw = eio(ramp(t, SWG(), SWG() + 0.25)); p.arms[1].rotation.x = -2.5; p.arms[0].rotation.x = lerp(-0.8, -1.6, w) + sw * 0.2; p.arms[0].rotation.z = lerp(0, 1.4, w) - sw * 2.6; p.g.rotation.y += lerp(0, 0.5, w) - sw * 0.9; p.mouth.scale.y = 3.4; p.head.rotation.x = -0.3; } }
    else if (t < HIT2()) { const d = t - RAM(); p.head.rotation.x = -0.7 * Math.exp(-d * 8); p.head.rotation.z = 0.4 * Math.exp(-d * 8); p.g.rotation.x = -0.25 * Math.exp(-d * 6); p.arms[1].rotation.x = -2.3; p.arms[0].rotation.x = -0.4; p.arms[0].rotation.z = -0.9; p.mouth.scale.y = 3.8; p.eyes.forEach((e) => (e.scale.y = 0.2)); }
    else { const d = t - HIT2(); p.g.rotation.x = -d * 6 * Math.exp(-d * 0.15); p.g.rotation.z = d * 2.5; flail(p, t, 1.6); p.mouth.scale.y = 3.4; p.head.rotation.x = -0.9 * Math.exp(-d * 5); } }
  { const H = THIEF.hatG; if (H) { const d = t - HIT2(); if (d > 0 && d < 1.6) { H.position.set(0.25 * d, 0.13 + 1.8 * d - 0.3 * d * d, -0.4 * d); H.rotation.set(-0.08 + d * 7, d * 4, 0.06 + d * 5); H.visible = d < 1.5; } else { H.position.set(0, 0.13, -0.005); H.rotation.set(-0.08, 0, 0.06); H.visible = true; } } }
  { const d = t - HIT2(), on = THIEF.g.visible && d > 0.15 && d < 3.2; STARS.forEach((st, k) => { st.visible = on; if (!on) return; const h = headPos(THIEF), a = t * 7 + k * Math.PI * 2 / STARS.length; st.position.set(h.x + Math.cos(a) * 0.3, h.y + 0.32 + 0.04 * Math.sin(a * 2), h.z + Math.sin(a) * 0.3); st.rotation.set(t * 5, t * 3 + k, 0); st.scale.setScalar(0.07 * (1 - ramp(d, 2.8, 3.2))); }); }
  // Du (Außensicht)
  const M = MEFULL; resetP(M); M.g.visible = !isPov(s) && s.n !== "news" && s.n !== "gclose" && s.n !== "drone" || (s.n === "drone" && t > 4.0); if (!M.g.visible) return; const m = meAt(t);
  if (t < T.ruck) { M.g.position.set(m[0], 0, m[2]); M.g.rotation.y = Math.atan2(FTC[0] - 6, FTC[1] - 8); return; }
  if (t < GRIP()) { M.g.position.set(m[0], m[1] - 1.55, m[2]); const h = heading(t); M.g.rotation.order = "YXZ"; M.g.rotation.y = h; M.g.rotation.x = s.n === "orbit" ? 0.9 + 0.2 * Math.sin(t * 2) : 0.2; flail(M, t, 0.6); if (s.n === "orbit") { M.arms.forEach((a) => (a.rotation.x = -2.6 + Math.sin(t * 5) * 0.4)); M.legs[0].rotation.x = 0.4; M.legs[1].rotation.x = -0.5; } return; }
  // am Fernsehturm
  const hang = t > TF() ? 1 : 0, fy = ramp(t, TF(), TF() + 0.3); M.g.rotation.order = "YXZ"; M.g.rotation.y = Math.atan2(-NRM[0], -NRM[2]); const b = add3(GSURF, NRM, 0.42 + 0.05 * Math.sin(t * 1.4)); M.g.position.set(b[0], b[1] - 1.75 - 0.45 * fy, b[2]); M.g.rotation.x = 0.12 - 0.05 * fy;
  M.arms.forEach((a, k) => { a.rotation.x = -2.75 + 0.15 * fy; a.rotation.z = (k ? -1 : 1) * (0.55 - 0.1 * fy); }); M.legs[0].rotation.x = hang ? Math.sin(t * 2.4) * 0.35 : 0.3; M.legs[1].rotation.x = hang ? -Math.sin(t * 2.4) * 0.35 : -0.2; M.head.rotation.x = t > T.s15 ? -0.25 : 0.35; M.mouth.scale.y = t > T.gerettet ? 1.2 : 2.6;
}
const heading = (t) => { const a = meAt(t), b = meAt(t + 0.15); return Math.hypot(b[0] - a[0], b[2] - a[2]) < 1e-4 ? Math.atan2(FWD[0], FWD[2]) : Math.atan2(b[0] - a[0], b[2] - a[2]); };
// ---------- Welt-Update ----------
function setObj(g, x, y, z, rx, ry, rz) { g.position.set(x, y, z); g.rotation.order = "YXZ"; g.rotation.set(rx, ry, rz); g.visible = true; }
function specialFall(g, p, t, tf, land) { if (t < tf) return false; const S = p(tf - 1e-3), h = S[1], tfall = Math.sqrt(2 * Math.max(0.01, h) / GRAV), d = t - tf; if (d < tfall) setObj(g, S[0], h - 0.5 * GRAV * d * d, S[2], lerp(S[4] || 0, land, d / tfall), S[3], 0); else setObj(g, S[0], land > 1 ? 1.45 : 0, S[2], land, S[3], 0); return true; }
function updateWorld(t, s) {
  for (const f of FLO) { if (f.kind === "person") continue; const S = flState(f, t); setObj(f.g, S[0], S[1], S[2], S[3], S[4], S[5]); }
  HC.forEach((g, k) => { const P = (tt) => hcPos(k, tt); if (!specialFall(g, P, t, TF(), k === 2 ? Math.PI : 0)) { const p = P(t); setObj(g, p[0], p[1], p[2], p[4], p[3], 0); } });
  if (!specialFall(BUSR, (tt) => { const b = busrPos(tt); return [b[0], b[1], b[2], b[3], b[4]]; }, t, TF(), 0)) { const b = busrPos(t); setObj(BUSR, b[0], b[1], b[2], b[4], b[3], b[5]); }
  if (!specialFall(BUS2, bus2Pos, t, TF(), 0)) { const b = bus2Pos(t); setObj(BUS2, b[0], b[1], b[2], b[4], b[3], 0); }
  // Spree sinkt (Wasser hebt ab) und kommt zurück
  WATER.position.y = t < TF() ? lerp(-1.2, -4.6, eio(ramp(t, T.spree, T.blasen + 0.8))) : lerp(-4.6, -0.9, eout(ramp(t, TF() + 1.4, TF() + 3.2))) + 0.15 * Math.sin(t * 6) * ramp(t, TF() + 1.4, TF() + 2) * (1 - ramp(t, TF() + 3, TF() + 5));
  FOUNTW.visible = t < 7.2;
  updBlobs(t); if (!EVENTS) buildEvents(); updPuffs(t);
  // Bildschirm
  setNews(0, false);
  { const A = ANCHOR; resetP(A); A.arms.forEach((a, k) => { a.rotation.x = -0.75; a.rotation.z = (k ? -1 : 1) * 0.12; }); A.mouth.scale.y = talkM(t, T.n1 + 0.05, T.s6 - 0.15, 2.2); A.head.rotation.x = 0.05 * Math.sin(t * 2.2); A.head.rotation.y = 0.06 * Math.sin(t * 1.3); }
  // Handy
  const pp = phonePos(t); PHONE.visible = !!pp && !isPov(s) ? !!pp : !!pp; if (pp) { PHONE.position.set(pp[0], pp[1], pp[2]); PHONE.rotation.set(t * 1.7, t * 1.1, t * 0.6); }
  if (t > T.typ + 0.43 && t < HIT2() && THIEF.g.visible) { THIEF.arms[1].updateWorldMatrix(true, false); const h = THIEF.arms[1].localToWorld(_w.set(0, -0.6, 0.1)); PHONE.visible = true; PHONE.position.copy(h); PHONE.rotation.set(-0.4, THIEF.g.rotation.y + Math.PI, 0); }
  phoneDraw(t > T.piept - 0.05 ? 1 : 0, cdAt(t));
}
// Countdown 10 … 0
function cdAt(t) { if (t < T.zehn10) return 10; if (t < T.drei) return 10 - Math.min(6, Math.floor((t - T.zehn10) / ((T.drei - T.zehn10) / 7))); if (t < T.zwei) return 3; if (t < T.eins) return 2; if (t < TF()) return 1; return 0; }
// ---------- Hände ----------
function hp(k, x, y, z, rx, ry = 0, rz = 0) { const h = HAND[k].g; h.visible = true; h.position.set(x, y, z); h.rotation.set(rx, ry, rz); }
const P_IDLE = (k, t) => { const sd = k ? 1 : -1; hp(k, sd * 0.17, -0.33 + Math.sin(t * 2.5 + k) * 0.006, -0.42, 0.25, -sd * 0.15, sd * 0.1); };
const P_FLOAT = (k, t, a = 1) => { const sd = k ? 1 : -1, w = Math.sin(t * 2.2 + k * 2.3); hp(k, sd * (0.27 + 0.05 * w * a), -0.24 + 0.06 * w * a, -0.42, 0.6 + 0.3 * w * a, -sd * 0.3, sd * (0.5 + 0.3 * w * a)); };
const P_REACH = (k, e, x = 0.1, y = -0.1) => { const sd = k ? 1 : -1; hp(k, lerp(sd * 0.2, x, e), lerp(-0.28, y, e), lerp(-0.42, -0.72, e), lerp(0.4, 1.35, e), 0, 0); };
const P_PLANT = (k, e = 1) => { const sd = k ? 1 : -1; hp(k, sd * 0.2, lerp(-0.3, -0.42, e), lerp(-0.45, -0.58, e), lerp(0.3, -0.5, e), 0, sd * 0.15); };
const P_PUSHB = (k, e) => { const sd = k ? 1 : -1; hp(k, sd * 0.24, -0.38 + 0.1 * e, -0.4 + 0.25 * e, -0.2 + 0.9 * e, 0, sd * 0.4); };
const P_FIST = (k, e) => { const sd = k ? 1 : -1; hp(k, sd * 0.15 * (1 - e) + sd * 0.03, -0.25 + 0.1 * e, -0.4 - 0.25 * e, 0.6 + 0.5 * e, 0, 0); };
const P_GRIP = (k, t) => { const sd = k ? 1 : -1; hp(k, sd * 0.27, -0.02 + Math.sin(t * 3 + k) * 0.01, -0.36, 1.5, -sd * 0.6, -sd * 0.2); };
function hands(t, s) { HAND.forEach((h) => (h.g.visible = false)); HPHONE.visible = false; HANDS.visible = isPov(s); if (!HANDS.visible) return; const both = (f) => { f(0); f(1); };
  if (t < T.ruck) return both((k) => P_IDLE(k, t));
  if (t < 12.2) return both((k) => P_FLOAT(k, t, 1.4));
  if (t < 13.8) { P_FLOAT(0, t); const e = eout(ramp(t, 12.2, 12.75)) * (1 - 0.5 * ramp(t, 13.5, 13.8)); P_REACH(1, e, 0.18, -0.05); return; }
  if (t < 17.95) return both((k) => P_FLOAT(k, t, 1.2));
  for (const [a, b] of [[17.95, H1()], [H2() - 0.2, H2()], [19.75, 19.95]]) if (t >= a && t < b + 0.12) return both((k) => P_PLANT(k, eio(ramp(t, a, b))));
  for (const b of [H1(), H2()]) if (t >= b + 0.12 && t < b + 0.6) return both((k) => P_PUSHB(k, eout(ramp(t, b + 0.12, b + 0.4))));
  if (t < 28.3) return both((k) => P_FLOAT(k, t));
  if (t < T.typ + 0.45) { P_FLOAT(0, t, 0.5); const e = eout(ramp(t, 28.9, T.typ + 0.25)); P_REACH(1, e, 0.05, -0.18); return; }
  if (t < 32.68) return both((k) => P_FLOAT(k, t, 0.7));
  if (t < PUSHB() + 0.1) { HAND.forEach((h, k) => P_PLANT(k, 1)); HAND[0].g.position.x = -0.32; HAND[1].g.position.x = -0.05; return; }
  if (t < RAM() + 0.1) { const e = eout(ramp(t, RAM() - 0.3, RAM())); P_FIST(1, e); P_FIST(0, 0.25); return; }
  if (t < HIT2() + 0.18) { const e = eout(ramp(t, HIT2() - 0.2, HIT2())), r = 1 - eio(ramp(t, RAM() + 0.1, RAM() + 0.3)); P_FIST(1, r); P_FIST(0, e); HAND[0].g.position.y += 0.1 * e - 0.06; HAND[0].g.rotation.x += 0.4 * e; return; }
  if (t < CATCH() - 0.5) return both((k) => P_FLOAT(k, t));
  if (t < T.s12) { P_FLOAT(0, t, 0.4); const e = eout(ramp(t, CATCH() - 0.5, CATCH())); if (t > CATCH()) { HPHONE.visible = true; hp(1, 0.08, -0.2, -0.36, 1.05, 0, 0); } else P_REACH(1, e, 0.08, -0.2); return; }
  if (t < PUSH4() - 0.25) return both((k) => P_FLOAT(k, t));
  if (t < PUSH4() + 0.1) return both((k) => P_PLANT(k, eio(ramp(t, PUSH4() - 0.25, PUSH4()))));
  if (t < GRIP() - 0.3) return both((k) => P_PUSHB(k, eout(ramp(t, PUSH4() + 0.1, PUSH4() + 0.4))));
  if (t < GRIP()) return both((k) => P_REACH(k, eout(ramp(t, GRIP() - 0.3, GRIP())), (k ? 1 : -1) * 0.25, -0.02));
  return both((k) => P_GRIP(k, t));
}
// ---------- Rendern ----------
let ready = false, pending = 0;
let HOOKF = 0, HOOKW = 0;
function hookMap(t) { if (t >= T.s1) return null; if (t < 0.7) return lerp(16.95, 17.6, t / 0.7); if (t < 1.35) return lerp(34.08, 34.78, (t - 0.7) / 0.65); if (t < 2.05) return lerp(51.08, 52.08, (t - 1.35) / 0.7); return lerp(53.83, 55.03, (t - 2.05) / (T.s1 - 2.05)); }
function renderAt(t) { for (const h of [T.ramm, T.ramm + 0.32]) if (t > h && t < h + 0.09) t = h + 0.001; const hm = hookMap(t); if (hm) { HOOKF = 1; HOOKW = Math.max(0, 1 - Math.min(...[0.7, 1.35, 2.05].map((c) => Math.abs(t - c))) / 0.09) * 0.8; renderCore(hm); HOOKF = 0; return; } renderCore(t); }
function renderCore(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; RED = 0;
  const s = sceneAt(t); updateWorld(t, s); updatePeople(t, s); setupCamera(t, s); lights(t, s); updateWorld(t, s); updatePeople(t, s); hands(t, s); CAM.updateMatrixWorld(true);
  if (s.n === "news") { NCAM.position.set(-26, 22, 40); NCAM.lookAt(8, 10, 2); R3.setRenderTarget(NRT); R3.render(SC, NCAM); R3.setRenderTarget(null); }
  const src = render3D();
  const spd = isPov(s) && flying(t) ? 0.7 : s.n === "drone" ? 0.3 * ramp(t, 3.2, 4.0) * (1 - ramp(t, 4.6, 5.2)) : 0;
  composite(src, { tint: "rgba(255,220,170,0.12)", vig: s.n === "grip" || s.n === "below" ? 0.55 : 0.36, soft: 0.08, bloom: 0.25, blur: 8, mid0: 0.24, mid1: 0.8, speed: spd });
  screen();
  for (const [t0, k, d] of [[T.ruck, 0.35, 0.25], [RAM(), 0.35, 0.15], [HIT2(), 0.35, 0.18], [TF(), 0.4, 0.3]]) if (t > t0 && t < t0 + d) WHITE = Math.max(WHITE, k * (1 - (t - t0) / d));
  for (const c of [5.2, 19.6, T.n1, T.s6, T.s7, T.d1, T.s8, 41.53, T.s12, T.s13, T.eins, T.kracht, 51.33, T.s15]) if (Math.abs(t - c) < 0.07) BLACK = Math.max(BLACK, 0.5 * (1 - Math.abs(t - c) / 0.07));
  RED = Math.max(0.45 * pulse(t, RAM(), 0.02, 0.5), 0.25 * ramp(t, 47.33, 48.83) * (t < TF() + 0.3 ? 1 : 0));
  if (HOOKF) WHITE = Math.max(WHITE, HOOKW);
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (RED > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, 380, W / 2, H / 2, 1150); g.addColorStop(0, "rgba(255,0,0,0)"); g.addColorStop(1, `rgba(200,0,0,${RED})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  if (!HOOKF) hud(t, s);
  if (THIEF.g.visible) for (const [h, w, c] of [[RAM(), "BAM!", "#ffe11a"], [HIT2(), "POW!", "#ff4a3a"]]) if (t > h - 0.01 && t < h + 0.55) comicBurst(t - h, w, c, THIEF);
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();

// Kampf: Comic-Treffer + Schwindel-Sterne
const STARS = []; { const g = new THREE.OctahedronGeometry(1, 0); for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(g, MATS("#ffd21a", { emissive: "#ffb400", emissiveIntensity: 0.9 })); m.visible = false; SC.add(m); STARS.push(m); } }
function comicBurst(d, word, col, P) { const h = headPos(P).project(CAM); if (h.z > 1) return; const x = clamp((h.x * 0.5 + 0.5) * W, 260, W - 260), y = clamp((-h.y * 0.5 + 0.5) * H, 420, 900) - 60, sc = (d < 0.12 ? back(d / 0.12) : 1) * (1 + 0.08 * d), a = 1 - ramp(d, 0.4, 0.55);
  screen(); ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(word === "POW!" ? 0.18 : -0.15); ctx.scale(sc, sc);
  ctx.beginPath(); for (let k = 0; k < 28; k++) { const r = k % 2 ? 120 : 200 + 20 * Math.sin(k * 7.3), an = k / 28 * Math.PI * 2; ctx.lineTo(Math.cos(an) * r * 1.15, Math.sin(an) * r * 0.8); } ctx.closePath();
  ctx.fillStyle = "#fff"; ctx.strokeStyle = "#1a0f10"; ctx.lineWidth = 14; ctx.lineJoin = "round"; ctx.stroke(); ctx.fill();
  ctx.font = "900 118px Nunito"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 18; ctx.strokeText(word, 0, 6); ctx.fillStyle = col; ctx.fillText(word, 0, 6); ctx.restore(); }
