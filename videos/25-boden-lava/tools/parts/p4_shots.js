// ===== Video 25: Der Boden ist Lava – Ego-Perspektive, Springen von Bank zu Auto zu Bus, Kampf auf dem Busdach, Weltzeituhr =====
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
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
// ---------- Zeitpunkte ----------
const TF = () => T.eins + 0.53;            // Lava wird zu Stein
const HIT2 = () => T.ramm + 0.32, SWG = () => T.ramm - 0.5;
const PUSHB = () => T.stoesst, RAM = () => T.ramm, CATCH = () => T.wieder, PUSH4 = () => T.abst, GRIP = () => T.fest;
const HOOK = () => T.typ + 0.35, LANDG = () => T.brunnen + 0.25;
const FWD = [0, 0, -1], RIGHT = [1, 0, 0], LEFT = [-1, 0, 0];
const ROOF = 3.35, CROOF = 1.45, BTOP = 0.53;
// ---------- Lava-Pegel ----------
function lavaY(t) { const K = [[T.ruck, 0.03], [9.5, 0.28], [T.sinkt, 0.48], [30, 0.7], [37.3, 0.76], [39.2, 1.1], [1e9, 1.1]]; if (t < K[0][0]) return 0.03; let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; return lerp(K[i][1], K[i + 1][1], eio(clamp((t - K[i][0]) / (K[i + 1][0] - K[i][0])))); }
const LT0 = () => T.ruck - 0.12, LV_V = 50; // Lava-Front: Start und Geschwindigkeit (m/s) ab Fernsehturm
const arrive = (x, z) => LT0() + Math.hypot(x - FTC[0], z - FTC[1]) / LV_V;
const lavaOn = (t) => ramp(t, T.ruck, T.hebt + 0.3);
const coolU = (t) => eio(ramp(t, TF(), TF() + 2.0));
const benchY = (t) => -0.38 * eio(ramp(t, T.sinkt, T.sinkt + 1.0)) - 0.3 * ramp(t, T.sinkt + 1.0, T.sinkt + 6);
const busBY = (t) => -1.4 * eio(ramp(t, 37.3, TF())), busAY = (t) => -0.5 * eio(ramp(t, 32, TF()));
const carY = (k, t) => -0.25 * ramp(t, [16.2, 16.9, 17.8][k], [16.2, 16.9, 17.8][k] + 3);
// ---------- Orte ----------
const G0 = [3.3, ROOF, -12.65];                          // Günther auf Bus B
const GEYE = [CLK[0] - 0.95, 4.55, CLK[1] + 0.05];       // du an der Weltzeituhr
const FSEAT = [FOUNT[0] + 0.6, 0.3, FOUNT[1] + 1.2];   // Günther sitzt im Brunnen
// ---------- Dein Weg (Augenposition) ----------
// [t, x, y, z, Ease, Bogen]
const MEK = () => [[0, 6, E, 12.6], [5.3, 6, E, 12.6, "lin"], [T.ruck, 6, E, 11.4, "lin"], [7.2, 6, E, 11.25, "eout"], [T.greif, 6, E, 11.2, "lin"],
  [12.19, 5.7, BTOP + E, 9.75, "eio", 0.7], [T.spring, 5.7, BTOP + E, 9.7, "lin"], [15.95, 5.0, CROOF + E, 5.4, "eio", 0.9], [16.2, 4.9, CROOF + E, 5.2, "lin"], [16.7, 3.6, CROOF + E, 1.4, "eio", 0.7], [16.75, 3.6, CROOF + E, 1.4, "lin"], [17.2, 2.6, CROOF + E, -2.6, "eio", 0.6], [17.6, 2.6, CROOF + E, -2.9, "lin"],
  [18.3, 3.0, ROOF + E, -7.0, "eio", 0.9], [25.14, 3.0, ROOF + E, -7.5, "lin"], [25.6, 3.1, ROOF + E, -8.75, "eio"], [PUSHB(), 3.1, ROOF + E, -8.8, "lin"],
  [RAM(), 3.2, ROOF + E, -11.8, "eio", 0.6], [CATCH(), 3.2, ROOF + E, -12.3, "eio"], [39.6, 3.3, ROOF + E, -12.6, "eio"], [40.45, 8.4, ROOF + E, -13.1, "eio"], [GRIP(), GEYE[0], GEYE[1], GEYE[2], "eio", 0.5], [1e9, GEYE[0], GEYE[1], GEYE[2], "lin"]];
let _MEK = null;
function meAt(t) { const K = _MEK || (_MEK = MEK()); let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1]; const r = clamp((t - A[0]) / Math.max(0.001, B[0] - A[0]));
  const e = B[4] === "lin" ? r : B[4] === "ein" ? r * r : B[4] === "eout" ? eout(r) : eio(r); const p = [lerp(A[1], B[1], e), lerp(A[2], B[2], e), lerp(A[3], B[3], e)]; if (B[5]) p[1] += B[5] * Math.sin(Math.PI * r);
  if (t > 12.19 && t < T.spring + 0.3) p[1] += benchY(t) * (1 - ramp(t, T.spring, T.spring + 0.3));
  if (t > 18.3 && t < RAM()) p[1] += busAY(t);
  if (t > RAM() - 0.2 && t < GRIP()) p[1] += busBY(t) * (1 - ramp(t, PUSH4(), GRIP()));
  if (t > 5.3 && t < T.ruck) p[1] += Math.abs(Math.sin((t - 5.3) * 8)) * 0.05;
  if (t > 39.6 && t < 40.45) p[1] += Math.abs(Math.sin((t - 39.6) * 11)) * 0.06;
  if (t > GRIP()) p[0] -= 0.04 * Math.sin((t - GRIP()) * 1.6);
  return p; }
// ---------- Szenen ----------
const SCN = () => [[5.3, "drone"], [6.83, "pov"], [7.9, "erupt"], [8.9, "lowcam"], [12.8, "pov"], [13.7, "feet"], [15.15, "pov"], [17.25, "track"], [T.n1, "hero"], [T.s6, "news"], [T.s7, "spree"], [T.d1, "pov"], [T.s8, "gclose"], [31.15, "leap"], [T.s9, "pov"], [33.5, "splash"], [T.s11, "pov"], [T.s12, "below"], [T.s13, "pov"], [TF() + 0.5, "grip"], [46.05, "fall"], [T.s15, "crash"], [1e9, "end"]];
function sceneAt(t) { const S = SCN(); for (let i = 0; i < S.length; i++) if (t < S[i][0]) return { n: S[i][1], a: i ? S[i - 1][0] : 0, b: S[i][0] }; }
const CUTS = () => SCN().slice(0, -1).map((s) => s[0]);
const isPov = (s) => s.n === "pov";
// ---------- Günther ----------
const thiefHead = () => headPos(THIEF), kumpelHead = () => headPos(KUMPEL);
const GFLY0 = () => add3(G0, FWD, 0.35);
function thiefPos(t) { // Füße [x,y,z]
  const by = busBY(t);
  if (t < HIT2()) { const k = t > RAM() ? 0.35 * eout(ramp(t, RAM(), RAM() + 0.15)) : 0; const lean = t > T.typ && t < HOOK() + 0.5 ? 0.25 * bump(t, T.typ, HOOK(), HOOK() + 0.1, HOOK() + 0.5) : 0; return [G0[0], G0[1] + by, G0[2] + lean - k]; }
  const a = GFLY0(), b = FSEAT, u = clamp((t - HIT2()) / (LANDG() - HIT2()));
  if (u < 1) { const p = lerp3(a, b, u); p[1] += 4.0 * Math.sin(Math.PI * u) + (1 - u) * busBY(HIT2()); return p; }
  return [b[0], b[1] - 0.12 * Math.exp(-(t - LANDG()) * 3) * Math.sin((t - LANDG()) * 14), b[2]]; }
function phoneFloat(t) { const m = meAt(t); return add3(add3(m, FWD, 0.55), [0.08, -0.3, 0]); }
function handW(p, k, dy = -0.6) { p.arms[k].updateWorldMatrix(true, false); const h = p.arms[k].localToWorld(_w.set(0, dy, 0.1)); return [h.x, h.y, h.z]; }
function phonePos(t) { // [x,y,z] oder null (in deiner Hand)
  if (t < HOOK()) return null;
  if (t < HOOK() + 0.6) { const a = phoneFloat(HOOK()), b = handW(THIEF, 1), u = eio(ramp(t, HOOK(), HOOK() + 0.6)); const p = lerp3(a, b, u); p[1] += 0.4 * Math.sin(Math.PI * u); return p; }
  if (t < HIT2()) return handW(THIEF, 1);
  if (t < CATCH()) { const m = meAt(CATCH()), d = add3(add3(m, FWD, 0.5), [0.05, -0.25, 0]); const u = eio(ramp(t, HIT2() + 0.05, CATCH())); const a = [G0[0], G0[1] + 1.9, G0[2] - 0.3]; return [lerp(a[0], d[0], u), lerp(a[1], d[1], u) + 2.2 * Math.sin(u * Math.PI), lerp(a[2], d[2], u)]; }
  return null; }
function hatPos(t) { const a = [G0[0], G0[1] + 2.05, G0[2] - 0.5], b = [FSEAT[0] - 1.1, 1.56, FSEAT[2] + 1.0], d = t - HIT2(), u = clamp(d / 1.7); if (u < 1) { const p = lerp3(a, b, u); p[1] += 3.2 * Math.sin(Math.PI * u); return [p, [d * 7, d * 4, d * 5]]; } return [[b[0] + 0.15 * Math.sin(t * 0.7), b[1] + 0.025 * Math.sin(t * 2.3), b[2] + 0.1 * Math.cos(t * 0.6)], [0.08 * Math.sin(t * 1.7), t * 0.4, 0.06 * Math.cos(t * 1.3)]]; }
// ---------- Kamera ----------
function aimP(x) { const r = typeof x === "function" ? x() : x; return r.isVector3 ? [r.x, r.y, r.z] : r; }
const AIM = () => { const F = (k, dy = 0) => () => { const m = meAt(TNOW); return [m[0] + FWD[0] * k, m[1] + dy, m[2] + FWD[2] * k]; };
  return [[5.3, [-8, 5, -14], 60], [6.3, [3, 2.5, -2], 62], [T.ruck, [-8, 0.6, -12], 60], [6.83, [-6, 0.3, -8], 62], [7.9, [5.6, 0, 7.4], 66],
    [8.9, [4.0, 0, 7.5], 68], [9.5, [7.4, 0, 7.6], 68], [9.85, () => kumpelHead(), 60], [11.2, () => kumpelHead(), 60], [11.45, [5.6, 0.3, 9.2], 64], [12.19, [5.5, 0.2, 7.6], 66],
    [12.8, [5.6, 0, 6.6], 66], [13.7, [5.6, 0, 6.8], 66], [14.9, [5.5, 0, 7.2], 68], [T.spring, [5.0, CROOF, 5.0], 66], [15.95, [3.8, CROOF - 0.2, 1.4], 66], [16.6, [2.7, CROOF - 0.2, -2.6], 66], [17.15, [3.3, 3.2, -7.6], 64], [18.0, [3.3, 3.3, -8], 66], [18.5, [2, 3, -16], 64],
    [25.14, () => thiefHead(), 60], [T.typ, () => thiefHead(), 60], [HOOK(), () => phoneFloat(HOOK()), 56], [HOOK() + 0.6, () => thiefHead(), 58], [T.nebenan, () => thiefHead(), 58],
    [T.s8, () => thiefHead(), 60], [PUSHB() + 0.1, () => thiefHead(), 66], [RAM(), () => thiefHead(), 74], [HIT2() + 0.25, () => thiefHead(), 66],
    [33.5, () => { const p = phonePos(TNOW); return p || F(0.6, -0.55)(); }, 58], [CATCH(), F(0.6, -0.55), 56], [T.piept, F(0.6, -0.55), 54], [36.7, F(0.6, -0.55), 54], [37.0, [3.5, 0, -16], 70],
    [T.s12, [CLK[0], 4.4, CLK[1]], 62], [40.45, [CLK[0], 4.6, CLK[1]], 62], [GRIP(), [CLK[0], 4.9, CLK[1]], 66], [43, [CLK[0], 5.4, CLK[1]], 66]]; };
let _AIM = null;
function povAim(t) { const K = _AIM || (_AIM = AIM()); let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1]; const u = eio(clamp((t - A[0]) / Math.max(0.01, B[0] - A[0]))); const a = aimP(A[1]), b = aimP(B[1]); return [[lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)], lerp(A[2], B[2], u)]; }
const JUMPS = () => [[T.greif, 12.19], [T.spring, 15.95], [16.2, 16.7], [16.75, 17.2], [17.6, 18.3], [PUSHB(), RAM()], [40.45, GRIP()]];
const jumping = (t) => JUMPS().some(([a, b]) => t > a && t < b);
function shakeAmp(t) { let a = 0; for (const [t0, k, d] of [[T.ruck, 1.6, 1.2], [12.19, 0.6, 0.25], [15.95, 0.7, 0.3], [16.7, 0.6, 0.25], [17.2, 0.6, 0.25], [18.3, 0.8, 0.3], [RAM(), 2.2, 0.4], [HIT2(), 2.6, 0.6], [GRIP(), 1.2, 0.45], [T.sinkt, 0.8, 0.5], [37.3, 0.9, 0.8], [TF(), 1.2, 0.8]]) if (t > t0 && t < t0 + d) a += k * (1 - (t - t0) / d) ** 2; return a; }
function camFor(s, t) {
  const m = meAt(t);
  switch (s.n) {
    case "drone": return kf([L(T.s1, 34, 214, 46, FTC[0], 212, FTC[1], 48), L(4.4, 40, 52, 40, 6, 1, 12, 54), L(5.3, 11, 2.4, 19, 6, 1.4, 12, 60)], t);
    case "lowcam": { const u = eio(ramp(t, s.a, s.b)); return L(t, lerp(-1, -5, u), lerp(0.75, 1.3, u), lerp(14, 9, u), lerp(-12, -14, u), lerp(1.8, 2.2, u), lerp(4, -2, u), 62); }
    case "feet": { const u = eio(ramp(t, s.a, s.b)), b = BTOP + benchY(t); return L(t, 5.7 + lerp(2.4, 2.0, u), b + lerp(0.7, 0.55, u), 9.75 + lerp(1.6, 1.3, u), 5.7, b + 0.55, 9.75, 50); }
    case "erupt": { const u = eio(ramp(t, s.a, s.b)); return L(t, lerp(5.2, 4.8, u), lerp(1.5, 1.05, u), lerp(16.4, 15.2, u), -10, lerp(1.6, 1.2, u), -16, lerp(50, 56, u)); }
    case "track": { let x = 0, z = 0; for (let k = -2; k <= 2; k++) { const q = meAt(t + k * 0.15); x += q[0] / 5; z += q[2] / 5; } return L(t, x - 5.8, 1.55, z + 1.4, x, lerp(m[1] - 0.7, 2.3, 0.35), z - 0.8, 50); }
    case "hero": { const u = eio(ramp(t, s.a, s.b)); return L(t, lerp(0.9, 0.5, u), lerp(2.0, 1.8, u), lerp(-4.2, -4.5, u), lerp(m[0], 3.0, 0.5), lerp(m[1] - 0.6, 4.3, 0.5), lerp(m[2], -7.0, 0.5), 56); }
    case "leap": { const u = eio(ramp(t, s.a, s.b)); return L(t, lerp(-6.5, -5.5, u), 4.6, -10.7, 3.3, 4.2, -10.7, 46); }
    case "news": { const u = eio(ramp(t, s.a, s.b)); return L(t, lerp(0.4, 0.15, u), -200 + 1.38, lerp(3.0, 2.3, u), 0, -200 + 1.08, -0.8, 40); }
    case "spree": { const u = eio(ramp(t, s.a, s.b)); return L(t, lerp(16, 30, u), lerp(30, 20, u), lerp(34, 22, u), 60, lerp(-2, 6, u), lerp(-14, -24, u), lerp(62, 58, u)); }
    case "gclose": { const h = thiefHead(), d = [m[0] - h.x, 0, m[2] - h.z], n = Math.hypot(d[0], d[2]) || 1, u = (t - s.a) / (s.b - s.a), side = [-d[2] / n, 0, d[0] / n], R = lerp(1.9, 1.35, eio(u)); return L(t, h.x + d[0] / n * R + side[0] * 0.45, h.y + 0.12, h.z + d[2] / n * R + side[2] * 0.45, h.x, h.y - 0.05, h.z, 48); }
    case "splash": { const u = eio(ramp(t, s.a, s.b)); return L(t, lerp(14.5, 13.5, u), lerp(5.4, 4.6, u), lerp(-19.5, -20.5, u), lerp(3.6, 3.8, u), lerp(2.8, 1.6, u), lerp(-17, -20.5, u), 60); }
    case "below": { const u = eio(ramp(t, s.a, s.b)); return L(t, lerp(14.5, 13.8, u), lerp(2.3, 2.0, u), lerp(-9.0, -9.8, u), m[0], m[1] - 0.9, m[2], lerp(56, 50, u)); }
    case "grip": { const u = (t - s.a) / (s.b - s.a); return L(t, CLK[0] - 2.6 + u * 0.4, 3.5 + u * 0.3, CLK[1] + 3.2 - u * 0.3, GEYE[0], GEYE[1] - 0.7, GEYE[2], 56); }
    case "fall": { const u = eio(ramp(t, s.a, s.b)); return L(t, lerp(26, 24, u), lerp(18, 15, u), lerp(14, 11, u), lerp(2, 1, u), 0, lerp(-8, -10, u), 64); }
    case "crash": { const u = eio(ramp(t, s.a, s.b)); return L(t, FSEAT[0] + lerp(5.2, 4.4, u), lerp(3.9, 3.5, u), FSEAT[2] + lerp(6.2, 5.3, u), FSEAT[0] - 0.4, 1.6, FSEAT[2] + 0.3, 50); }
    case "end": { const u = eio(ramp(t, s.a, T.ende)), a = Math.PI * 0.75 + lerp(0, -1.1, u), R = lerp(3.4, 34, u * u), h = lerp(-0.4, 12, u * u); return L(t, GEYE[0] + Math.cos(a) * R, GEYE[1] + h, GEYE[2] + Math.sin(a) * R, lerp(GEYE[0], 3, u), lerp(GEYE[1] - 0.6, 2, u), lerp(GEYE[2], -12, u), lerp(54, 62, u)); }
  }
  // ---- Ego-Perspektive ----
  const [tg, fov0] = povAim(t); let yaw = yawTo(m[0], m[2], tg[0], tg[2]), pitch = pitTo(m[0], m[1], m[2], tg[0], tg[1], tg[2]), fov = fov0, roll = 0;
  if (t > T.ruck && t < GRIP()) { roll += Math.sin(t * 0.9) * 0.04; yaw += Math.sin(t * 0.6) * 0.02; }
  if (jumping(t)) { fov += 5; roll += Math.sin(t * 6) * 0.03; }
  const a = shakeAmp(t); yaw += noise(t * 24, 4) * 0.03 * a; pitch += noise(t * 24, 3) * 0.03 * a; roll += noise(t * 20, 5) * 0.04 * a;
  return [t, m[0] + noise(t * 28, 1) * 0.035 * a, m[1] + noise(t * 28, 2) * 0.035 * a, m[2], yaw, pitch, fov, roll];
}
function setupCamera(t, s) { const [, x, y, z, yaw, pitch, fov, roll = 0] = camFor(s, t); CAM.position.set(x, y, z); CAM.fov = fov; CAM.updateProjectionMatrix(); CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch, -yaw, roll + (isPov(s) ? 0 : Math.sin(t * 0.45) * 0.006));
  if (isPov(s)) { const dk = Math.sin(Math.PI * ramp(t, SWG() - 0.1, SWG() + 0.35)); CAM.position.y -= 0.35 * dk; CAM.rotation.z += 0.32 * dk; CAM.rotation.x -= 0.1 * dk; }
  CAM.updateMatrixWorld(true); }
// ---------- Licht ----------
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
const mixC = (o, a, b, u) => o.set(_c1.set(a).lerp(_c2.set(b), u));
function heatAt(t) { return lavaOn(t) * (1 - 0.85 * coolU(t)); }
function lights(t, s) { const h = s.n === "news" ? 0 : heatAt(t);
  mixC(skyU.top.value, "#2c3a7a", "#4a2a5a", h); mixC(skyU.hor.value, "#ff9e62", "#ff7a40", h); skyU.sunD.value.copy(SUNDIR); skyU.sunK.value = 1;
  mixC(FOG.color, "#e8a080", "#e88a60", h); FOG.near = lerp(80, 60, h); FOG.far = lerp(800, 520, h); SC.fog = FOG;
  mixC(HEMI.color, "#a8b4e8", "#c89ab0", h); mixC(HEMI.groundColor, "#7a5a4a", "#ff5216", h); HEMI.intensity = lerp(0.8, 1.3, h); SUNL.color.set("#ffa050"); SUNL.intensity = 3.3; R3.toneMappingExposure = 0.95;
  const F = isPov(s) ? CAM.position : s.n === "drone" ? V3(6, 0, 8) : s.n === "news" ? V3(0, -200, 0) : s.n === "spree" ? V3(46, 4, 0) : s.n === "fall" ? V3(2, 0, -6) : s.n === "crash" || s.n === "splash" ? V3(FOUNT[0], 1, FOUNT[1]) : V3(...meAt(t)); const r = isPov(s) ? 24 : s.n === "fall" ? 40 : 30;
  Object.assign(SUNL.shadow.camera, { left: -r, right: r, top: r, bottom: -r }); SUNL.shadow.camera.updateProjectionMatrix(); SUNL.position.set(F.x + SUNDIR.x * 90, F.y + SUNDIR.y * 90, F.z + SUNDIR.z * 90); SUNL.target.position.set(F.x, F.y, F.z); SUNL.shadow.camera.near = 55; SUNL.shadow.camera.far = 135; SUNL.shadow.camera.updateProjectionMatrix();
  LAVALIGHT.intensity = 26 * h; LAVALIGHT.position.set(CAM.position.x, lavaY(t) + 1.2, CAM.position.z); }
// ---------- Lava, Blasen, Funken, Dampf ----------
function updLava(t, s) { const y = lavaY(t); LAVA.position.y = y;
  LU.uR.value = Math.max(0, (t - LT0()) * LV_V); LU.uR2.value = t > TF() ? (t - TF()) * 30 : -1; LAVA.visible = t > LT0();
  for (const p of LAVA.children) { const m = p.material; if (m.map.image === LAVAT.image) m.map.offset.set(t * 0.035, t * 0.02); else if (m.map.image === CRUSTT.image) { m.opacity = 0.9; m.map.offset.set(-t * 0.02, t * 0.03); } else m.map.offset.set(-TF() * 0.02, TF() * 0.03); }
  const F = s.n === "fall" ? [6, 0, -4] : [CAM.position.x, 0, CAM.position.z], h = heatAt(t);
  BUBS.forEach((b, k) => { const per = 1.3 + rnd(k, 51) * 0.9, ph = (t + rnd(k, 52) * per) / per, n = Math.floor(ph), u = ph - n, a = rnd(k * 31 + n, 53) * 6.283, r = 2 + rnd(k * 17 + n, 54) * 10;
    const x = F[0] + Math.cos(a) * r, z = F[2] + Math.sin(a) * r, sc = (0.12 + rnd(k, 55) * 0.3) * Math.sin(Math.PI * Math.min(1, u * 1.1)); b.visible = h > 0.3 && u < 0.9 && Math.hypot(x - FTC[0], z - FTC[1]) < LU.uR.value - 2 && (t < TF() || Math.hypot(x - CLK[0], z - CLK[1]) > LU.uR2.value) && freeAt(x, z, -1.5) && Math.hypot(x - FOUNT[0], z - FOUNT[1]) > 6; b.position.set(x, y - 0.02, z); b.scale.set(sc, sc * 0.8, sc); });
  EMBERS.forEach((e, k) => { const per = 2.5 + rnd(k, 61) * 2, u = ((t + rnd(k, 62) * per) / per) % 1, x = F[0] + (rnd(k, 63) - 0.5) * 24, z = F[2] + (rnd(k, 64) - 0.5) * 24; e.visible = h > 0.2; e.position.set(x + Math.sin(t * 2 + k) * 0.3, y + u * 6, z); e.material.opacity = h * (1 - u); e.scale.setScalar(0.09 + 0.06 * rnd(k, 65)); }); }
// Dampf-Emitter: {p: () => [x,y,z], t0, t1, rate, life, size, rise, col, spread}
let _pj = 0;
function emit(t, E_) { const { p, t0, t1, rate, life, size, rise = 1.2, col = "#e8e4de", spread = 0.3, op = 0.75, key = 0 } = E_; const n0 = Math.max(0, Math.floor((t - life - t0) * rate)), n1 = Math.floor((Math.min(t, t1) - t0) * rate);
  for (let n = n0; n <= n1 && _pj < PUFFS.length; n++) { const ts = t0 + n / rate, d = t - ts; if (d < 0 || d > life) continue; const u = d / life, q = p(ts), s = PUFFS[_pj++]; s.visible = true; s.material.color.set(col); s.material.opacity = op * Math.sin(Math.PI * Math.min(1, u * 1.3 + 0.08));
    const a = rnd(n + key, 81) * 6.283, r = spread * rnd(n + key, 82); s.position.set(q[0] + Math.cos(a) * r + d * 0.3 * Math.sin(n), q[1] + d * rise, q[2] + Math.sin(a) * r); s.scale.setScalar(size * (0.6 + 0.9 * eout(u))); } }
function updPuffs(t, s) { _pj = 0; const lv = lavaY(t);
  if (t > LT0() && t < LT0() + 2.4) for (let k = 0; k < 9; k++) { const ang = Math.atan2(12 - FTC[1], 7 - FTC[0]) + (k - 4) * 0.07; emit(t, { p: (ts) => { const R = (ts - LT0()) * LV_V; return [FTC[0] + Math.cos(ang) * R, 0.35, FTC[1] + Math.sin(ang) * R]; }, t0: LT0() + 0.4, t1: LT0() + 1.6, rate: 7, life: 1.0, size: 1.7, rise: 2.2, col: "#5a4a44", spread: 0.8, op: 0.5, key: 2000 + k * 100 }); }
  if (s.n === "spree" || s.n === "news") for (let k = 0; k < 14; k++) emit(t, { p: () => [52 + rnd(k, 91) * 16, -2.5, -60 + rnd(k, 92) * 80], t0: 18, t1: 30, rate: 1.1, life: 4.5, size: 11 + rnd(k, 93) * 7, rise: 5, col: "#ffffff", spread: 3, op: 0.85, key: k * 100 });
  emit(t, { p: () => { const m = meAt(TNOW); return [m[0], BTOP + benchY(TNOW) + 0.05, m[2]]; }, t0: 12.25, t1: T.spring, rate: 9, life: 1.4, size: 0.6, rise: 1.0, col: "#8a847c", spread: 0.3, op: 0.9, key: 500 });
  emit(t, { p: () => [5.6, lv, 9.6], t0: T.sinkt, t1: 22, rate: 3, life: 1.8, size: 1.1, rise: 1.2, col: "#9a948c", spread: 0.6, key: 600 });
  if (t > LANDG() - 0.1) { emit(t, { p: () => [FSEAT[0], 1.6, FSEAT[2]], t0: LANDG(), t1: LANDG() + 0.35, rate: 26, life: 1.4, size: 1.6, rise: 1.4, col: "#ffffff", spread: 1.6, op: 0.9, key: 700 }); emit(t, { p: () => [FSEAT[0], 1.9, FSEAT[2]], t0: LANDG() + 0.3, t1: 1e9, rate: 3, life: 2.2, size: 0.7, rise: 0.9, col: "#f4f2ee", spread: 0.3, key: 800 }); }
  if (t > TF()) { const F = s.n === "grip" || s.n === "end" ? [GEYE[0], 0, GEYE[2]] : s.n === "crash" ? FSEAT : [4, 0, -6]; for (let k = 0; k < 10; k++) emit(t, { p: () => [F[0] + (rnd(k, 95) - 0.5) * 26, lv, F[2] + (rnd(k, 96) - 0.5) * 26], t0: TF() + rnd(k, 97) * 0.4, t1: TF() + 5, rate: 1.2, life: 3, size: 4 + rnd(k, 98) * 3, rise: 1.6, col: "#f0ece6", spread: 2, op: 0.55 * (1 - ramp(t, TF() + 5, TF() + 8)), key: 1000 + k * 50 }); }
  for (; _pj < PUFFS.length; _pj++) PUFFS[_pj].visible = false; }
// ---------- Figuren ----------
const talkM = (t, a, b, k = 2.5) => (t > a && t < b ? 1 + Math.abs(Math.sin(t * 11)) * k : 1);
function resetP(p) { p.g.rotation.set(0, 0, 0); p.legs.forEach((l) => { l.rotation.set(0, 0, 0); if (l.knee) l.knee.rotation.set(0, 0, 0); }); p.arms.forEach((a) => a.rotation.set(0, 0, 0)); p.head.rotation.set(0, 0, 0); p.mouth.scale.y = 1; if (p.eyes) p.eyes.forEach((e) => (e.scale.y = 1)); }
function flail(p, t, k = 1) { const i = p.seed || p.i; p.arms[0].rotation.set(-1.6 + Math.sin(t * 3.2 + i) * 0.9 * k, 0, -0.9 - Math.sin(t * 2.1 + i) * 0.4); p.arms[1].rotation.set(-1.6 + Math.sin(t * 3.0 + i + 1) * 0.9 * k, 0, 0.9 + Math.sin(t * 2.4 + i) * 0.4); p.legs[0].rotation.x = Math.sin(t * 4 + i) * 0.6 * k; p.legs[1].rotation.x = -Math.sin(t * 4 + i) * 0.6 * k; p.mouth.scale.y = 2 + Math.abs(Math.sin(t * 5 + i)) * 1.5; }
function walkP(p, t) { const ph = t * 6 + (p.seed || 0) * 1.7, a = Math.sin(ph) * 0.45; p.legs[0].rotation.x = a; p.legs[1].rotation.x = -a; p.legs[0].knee.rotation.x = Math.max(0, Math.sin(ph + 1.3)) * 0.8; p.legs[1].knee.rotation.x = Math.max(0, -Math.sin(ph + 1.3)) * 0.8; p.arms[0].rotation.x = -a; p.arms[1].rotation.x = a; return Math.abs(Math.cos(ph)) * 0.04; }
// Sprung-Animation: Ausholen (Hocke) → Flug (Beine angezogen, Arme rudern) → Landung (abfedern)
function crouchP(p, k) { p.legs.forEach((l) => { l.rotation.x = -1.0 * k; l.knee.rotation.x = 1.9 * k; }); p.g.rotation.x += 0.35 * k; p.arms.forEach((a, i) => { a.rotation.x = 0.9 * k; a.rotation.z = (i ? 1 : -1) * 0.25 * k; }); return -0.36 * k; }
function airP(p, u, t) { const s = Math.sin(Math.PI * u); p.legs[0].rotation.x = -1.4 * s; p.legs[0].knee.rotation.x = 1.8 * s; p.legs[1].rotation.x = -0.5 * s + 0.4 * (1 - s); p.legs[1].knee.rotation.x = 1.3 * s; p.arms.forEach((a, i) => { a.rotation.x = -2.5 + 0.5 * Math.sin(t * 14 + i * 3); a.rotation.z = (i ? 1 : -1) * 0.6; }); p.g.rotation.x += 0.15 * s; p.mouth.scale.y = 2.8; }
function jumpAnim(p, t, a, b) { if (t > a - 0.22 && t <= a) return crouchP(p, eout(ramp(t, a - 0.22, a))); if (t > a && t < b) { airP(p, (t - a) / (b - a), t); return 0; } if (t >= b && t < b + 0.35) return crouchP(p, 0.8 * (1 - eio(ramp(t, b, b + 0.35)))); return null; }
function panic(p, t) { const i = p.seed || 0; p.arms[0].rotation.set(-0.4 + Math.sin(t * 7 + i) * 0.5, 0, -1.2 - Math.sin(t * 5 + i) * 0.3); p.arms[1].rotation.set(-0.4 + Math.sin(t * 6.3 + i) * 0.5, 0, 1.2 + Math.sin(t * 5.5 + i) * 0.3); p.legs[0].rotation.x = Math.max(0, Math.sin(t * 9 + i)) * 0.5; p.legs[1].rotation.x = Math.max(0, -Math.sin(t * 9 + i)) * 0.5; p.mouth.scale.y = 2.4 + Math.abs(Math.sin(t * 4 + i)); }
function cheer(p, t) { const i = p.seed || 0; p.arms.forEach((a, k) => { a.rotation.x = -2.8 + Math.sin(t * 8 + i + k) * 0.25; a.rotation.z = (k ? 1 : -1) * 0.3; }); p.mouth.scale.y = 2.2; }
const jumpTo = (a, b, u, hgt) => { const p = lerp3(a, b, eio(u)); p[1] += hgt * Math.sin(Math.PI * u); return p; };
function pcarY(t) { return -0.22 * ramp(t, T.ruck + 2, T.ruck + 12); }
function updatePeople(t, s) {
  ALL.forEach((p) => (p.g.visible = false));
  for (const p of WALKERS) { resetP(p); const tw = Math.min(t, T.ruck); let x, z, ry; if (p.row) { x = p.x0; z = p.z0 + p.dir * 1.2 * tw; ry = p.dir > 0 ? 0 : Math.PI; } else { x = p.x0 + p.dir * 1.2 * tw; z = p.z0; ry = p.dir > 0 ? Math.PI / 2 : -Math.PI / 2; }
    let sp = 1; if (t > T.ruck + 0.3) { const d = t - T.ruck - 0.3; sp = 1.9; if (p.row) { x -= d * 4; ry = -Math.PI / 2; if (x < -49.6) continue; } else { z += d * 4; ry = 0; if (z > 49.6) continue; } }
    p.g.visible = true; p.g.position.set(x, 0, z); p.g.rotation.y = ry; p.g.position.y += walkP(p, t * sp); if (sp > 1) { p.mouth.scale.y = 2.4; p.arms.forEach((a, k) => (a.rotation.x *= 1.8)); } }
  for (const p of PEOPLE) { resetP(p); p.g.visible = true; const tj = arrive(p.sx, p.sz) - 0.3, D = 0.6 + p.ph * 0.07, u = clamp((t - tj) / D), top = [p.px + (p.seed % 3 - 1) * 0.15, p.ph + (p.ph < 2 ? pcarY(t) : 0), p.pz];
    if (t < tj - 0.22) { const wk = t < T.ruck; p.g.position.set(p.sx + (wk ? Math.sin(p.ry0) * 1.1 * (t - 5) : 0), 0, p.sz + (wk ? Math.cos(p.ry0) * 1.1 * (t - 5) : 0)); p.g.rotation.y = wk ? p.ry0 : Math.atan2(p.px - p.sx, p.pz - p.sz); if (wk) p.g.position.y += walkP(p, t); else panic(p, t); continue; }
    const st = [p.sx, 0, p.sz]; const q = t < tj ? st : u < 1 ? jumpTo(st, top, u, 1.0 + p.ph * 0.35) : top; p.g.position.set(q[0], q[1], q[2]); p.g.rotation.y = Math.atan2(p.px - p.sx, p.pz - p.sz) + (u >= 1 && t > tj + D + 0.35 ? 0.6 * Math.sin(t * 0.7 + p.seed) * ramp(t, tj + D + 0.35, tj + D + 1.2) : 0);
    const jy = jumpAnim(p, t, tj, tj + D); if (jy !== null) p.g.position.y += jy; else if (t > TF() + 1.2) cheer(p, t); else panic(p, t); }
  for (const p of HANGERS) { resetP(p); p.g.visible = true; const tg = arrive(p.lx, p.lz) - 0.6; if (t < tg) { p.g.position.set(p.lx + 0.7, 0, p.lz); p.g.rotation.y = -Math.PI / 2; if (t > T.ruck) panic(p, t); continue; }
    const lift = eio(ramp(t, tg, tg + 0.9)), hy = 1.7 + 2.2 * lift; p.g.position.set(p.lx + 0.45, hy - 1.42 - 0.25 * lift + 0.08 * Math.sin(t * 1.5 + p.seed), p.lz); p.g.rotation.order = "YXZ"; p.g.rotation.y = -Math.PI / 2; p.g.rotation.x = -0.25 * lift;
    p.arms.forEach((a, k) => { a.rotation.x = -2.9 + 0.3 * lift; a.rotation.z = (k ? -1 : 1) * 0.25; }); p.legs[0].rotation.x = -1.2 * lift + Math.sin(t * 3 + p.seed) * 0.3; p.legs[1].rotation.x = -1.0 * lift - Math.sin(t * 3 + p.seed) * 0.3; p.mouth.scale.y = 2.4; }
  // Kumpel: läuft neben dir, springt aufs rote Auto, ruft „rauf auf die Bank!“
  { const p = KUMPEL; resetP(p); p.g.visible = true; const tj = arrive(7.3, 11.6) - 0.4, a = [7.3, 0, lerp(13.0, 11.6, ramp(t, 5.3, T.ruck))], b = [HCK.position.x, CROOF + pcarY(t), HCK.position.z], u = clamp((t - tj) / 0.6);
    if (t < tj) { p.g.position.set(...a); p.g.rotation.y = Math.PI; if (t < T.ruck) p.g.position.y += walkP(p, t); else { const jy = jumpAnim(p, t, tj, tj + 0.6); if (jy !== null) p.g.position.y += jy; else panic(p, t); } }
    else { const q = u < 1 ? jumpTo(a, b, u, 1.6) : b; p.g.position.set(...q); const m = meAt(t); p.g.rotation.y = u < 1 ? Math.atan2(b[0] - a[0], b[2] - a[2]) : Math.atan2(m[0] - q[0], m[2] - q[2]); const kj = jumpAnim(p, t, tj, tj + 0.6); if (kj !== null) p.g.position.y += kj; else { panic(p, t); if (t > T.x1 - 0.2 && t < T.s3 + 0.3) { p.arms[1].rotation.set(-2.2 + 0.4 * Math.sin(t * 9), 0, 0.5); p.arms[0].rotation.set(-1.2, 0, -0.5); } if (t > TF() + 1.2) cheer(p, t); }
      p.mouth.scale.y = t > T.x1 && t < T.s3 ? talkM(t, T.x1, T.s3, 3.4) * 1.3 : p.mouth.scale.y; } }
  // Günther
  if (t > 22 && s.n !== "drone") { const p = THIEF, q = thiefPos(t); resetP(p); p.g.visible = true; p.g.position.set(q[0], q[1], q[2]); const m = meAt(t); p.g.rotation.order = "YXZ"; p.g.rotation.y = Math.atan2(m[0] - q[0], m[2] - q[2]); CANE.visible = true;
    if (t < T.typ) { p.arms[0].rotation.x = -0.25; p.arms[1].rotation.x = -0.2; p.mouth.scale.y = 1.2; p.head.rotation.x = 0.05 * Math.sin(t * 2); }
    else if (t < HOOK() + 0.6) { const e = bump(t, T.typ, HOOK(), HOOK() + 0.1, HOOK() + 0.55); p.arms[0].rotation.x = lerp(-0.25, -1.45, e); p.arms[1].rotation.x = lerp(-0.2, -1.2, ramp(t, HOOK(), HOOK() + 0.6)); p.g.rotation.x = 0.2 * e; p.mouth.scale.y = 1.8; }
    else if (t < RAM()) { p.arms[1].rotation.x = -2.5 + 0.2 * Math.sin(t * 6); p.arms[0].rotation.x = -0.8 + 0.3 * Math.sin(t * 4); p.mouth.scale.y = t > T.d1 ? talkM(t, T.d1, T.s8, 3.2) * 1.3 : 2.2; p.head.rotation.x = -0.2; p.legs[0].rotation.x = 0.3;
      if (t > PUSHB()) { const w = ramp(t, SWG() - 0.45, SWG()), sw = eio(ramp(t, SWG(), SWG() + 0.25)); p.arms[1].rotation.x = -2.5; p.arms[0].rotation.x = lerp(-0.8, -1.6, w) + sw * 0.2; p.arms[0].rotation.z = lerp(0, 1.4, w) - sw * 2.6; p.g.rotation.y += lerp(0, 0.5, w) - sw * 0.9; p.mouth.scale.y = 3.4; p.head.rotation.x = -0.3; } }
    else if (t < HIT2()) { const d = t - RAM(); p.head.rotation.x = -0.7 * Math.exp(-d * 8); p.head.rotation.z = 0.4 * Math.exp(-d * 8); p.g.rotation.x = -0.25 * Math.exp(-d * 6); p.arms[1].rotation.x = -2.3; p.arms[0].rotation.x = -0.4; p.arms[0].rotation.z = -0.9; p.mouth.scale.y = 3.8; p.eyes.forEach((e) => (e.scale.y = 0.2)); }
    else if (t < LANDG()) { const d = t - HIT2(); p.g.rotation.x = -d * 7; p.g.rotation.z = d * 2.5; flail(p, t, 1.6); p.mouth.scale.y = 3.4; p.head.rotation.x = -0.9 * Math.exp(-d * 5); }
    else { p.g.rotation.y = Math.atan2(5 - q[0], 4 - q[2]) + 0.25 * Math.sin(t * 0.8); p.legs.forEach((l) => (l.rotation.x = -1.45)); p.arms[0].rotation.set(-0.3, 0, -0.9); p.arms[1].rotation.set(t > 45.9 ? -2.6 + 0.35 * Math.sin(t * 12) : -0.3, 0, t > 45.9 ? 0.2 : 0.9); p.head.rotation.x = -0.1; p.mouth.scale.y = 2 + Math.abs(Math.sin(t * 6)) * 0.8; p.eyes.forEach((e) => (e.scale.y = 0.55)); CANE.visible = false; } }
  { const H = THIEF.hatG; if (H) { H.visible = t < HIT2(); H.position.set(0, 0.13, -0.005); H.rotation.set(-0.08, 0, 0.06); } HATW.visible = t > HIT2() && s.n !== "drone"; if (HATW.visible) { const [p, r] = hatPos(t); HATW.position.set(...p); HATW.rotation.set(...r); } }
  { const d = t - HIT2(), on = THIEF.g.visible && d > 0.15 && d < 3.2; STARS.forEach((st, k) => { st.visible = on; if (!on) return; const h = headPos(THIEF), a = t * 7 + k * Math.PI * 2 / STARS.length; st.position.set(h.x + Math.cos(a) * 0.3, h.y + 0.32 + 0.04 * Math.sin(a * 2), h.z + Math.sin(a) * 0.3); st.rotation.set(t * 5, t * 3 + k, 0); st.scale.setScalar(0.07 * (1 - ramp(d, 2.8, 3.2))); }); }
  // Du (Außensicht)
  const M = MEFULL; resetP(M); M.g.visible = !isPov(s) && s.n !== "news" && s.n !== "gclose" && s.n !== "spree" && (s.n !== "drone" || t > 4.0); if (!M.g.visible) return; const m = meAt(t); M.g.rotation.order = "YXZ";
  if (t < GRIP()) { M.g.position.set(m[0], m[1] - E - 0.05, m[2]); const h0 = meAt(t - 0.12), h1 = meAt(t + 0.12), dx = h1[0] - h0[0], dz = h1[2] - h0[2]; M.g.rotation.y = Math.hypot(dx, dz) > 0.08 ? Math.atan2(dx, dz) : t < 18.3 ? Math.PI + 0.3 : Math.PI;
    let jy = null; for (const [a, b] of JUMPS()) { const r = jumpAnim(M, t, a, b); if (r !== null) { jy = r; break; } } if (jy !== null) M.g.position.y += jy; else if (t > T.ruck) panic(M, t); else if (t > 5.3) M.g.position.y += walkP(M, t); if (s.n === "feet") { M.legs[0].rotation.x = 0.25 * Math.sin(t * 14); M.legs[1].rotation.x = -0.25 * Math.sin(t * 14); M.g.position.y += Math.abs(Math.sin(t * 14)) * 0.05; } return; }
  // an der Weltzeituhr
  M.g.rotation.y = Math.PI / 2; M.g.position.set(GEYE[0] + 0.05, GEYE[1] - 1.75, GEYE[2]); M.g.rotation.x = 0.22;
  M.arms.forEach((a, k) => { a.rotation.x = -2.8; a.rotation.z = (k ? -1 : 1) * 0.35; }); M.legs[0].rotation.x = Math.sin(t * 2.4) * 0.35 - 0.3; M.legs[1].rotation.x = -Math.sin(t * 2.4) * 0.35 - 0.1; M.head.rotation.x = t > T.s15 ? -0.2 : 0.3; M.mouth.scale.y = t > T.gerettet ? 1.2 : 2.6;
  if (t > T.gerettet) { M.arms[0].rotation.set(-2.5 + 0.3 * Math.sin(t * 9), 0, 0.6); }
}
// ---------- Welt-Update ----------
function updateWorld(t, s) {
  updLava(t, s);
  for (const v of ROADV) { const tw = Math.min(t, T.ruck), br = t > T.ruck ? v.v * (1 - Math.exp(-(t - T.ruck) * 1.6)) / 1.6 : 0; v.g.position.set(v.x, -v.sink * ramp(t, T.ruck + 1, T.ruck + 10), v.z + v.v * tw + br); v.g.rotation.set(0, v.ry, 0); }
  for (const o of SMALL) { const d = Math.max(0, t - T.ruck - 1); o.g.position.set(o.x, -Math.min(1.6, d * o.sp), o.z); o.g.rotation.set(Math.min(0.4, d * o.sp * 0.5), o.ry, 0); o.g.visible = d * o.sp < 1.5; }
  for (const g of PCARS) g.position.y = pcarY(t); HCK.position.y = pcarY(t);
  MEB.position.y = benchY(t); HC.forEach((g, k) => (g.position.y = carY(k, t)));
  BUSA.position.y = busAY(t); BUSB.position.y = busBY(t);
  // Spree kocht
  WATER.position.y = -1.2 + 0.08 * Math.sin(t * 9) * lavaOn(t) * (1 - coolU(t)); WATERM.color.set(lavaOn(t) > 0.5 && coolU(t) < 1 ? "#4a7a8a" : "#2f6f9a");
  updPuffs(t, s); updLife(t);
  { const A = ANCHOR; resetP(A); A.arms.forEach((a, k) => { a.rotation.x = -0.75; a.rotation.z = (k ? -1 : 1) * 0.12; }); A.mouth.scale.y = talkM(t, T.n1 + 0.05, T.s6 - 0.15, 2.2); A.head.rotation.x = 0.05 * Math.sin(t * 2.2); A.head.rotation.y = 0.06 * Math.sin(t * 1.3); }
  // Handy
  const pp = phonePos(t); PHONE.visible = !!pp; if (pp) { PHONE.position.set(pp[0], pp[1], pp[2]); if (t < HIT2() && t > HOOK() + 0.6) PHONE.rotation.set(-0.4, THIEF.g.rotation.y + Math.PI, 0); else PHONE.rotation.set(t * 1.7, t * 1.1, t * 0.6); }
  phoneDraw(t > T.piept - 0.05 ? 1 : 0, cdAt(t));
}
function updLife(t) {
  BIRDS.forEach(({ g, w, f, k }) => { const sg = f % 2 ? 1 : -1, a = t * 0.11 * sg + f * 2.1 + k * 0.035 * sg, R = 55 + f * 18 + (k % 3) * 2.5, c = [[0, -10], [-20, 20], [10, -40]][f];
    g.position.set(c[0] + Math.cos(a) * R + (k % 3) * 1.5, 28 + f * 9 + Math.sin(t * 0.7 + k) * 1.2 + (k % 3), c[1] + Math.sin(a) * R + Math.floor(k / 3) * 1.6); g.rotation.set(0, Math.atan2(-Math.sin(a) * sg, Math.cos(a) * sg), 0); g.scale.setScalar(2.2); const fl = Math.sin(t * 13 + k * 1.7) * 0.6; w[0].rotation.z = fl; w[1].rotation.z = -fl; });
  PIGEONS.forEach(({ g, w, x, z, k }) => { const tf = T.ruck + 0.1 + rnd(k, 331) * 0.4, d = t - tf; if (d < 0) { const px = x + Math.sin(t * 0.4 + k) * 0.4, pz = z + Math.cos(t * 0.33 + k * 2) * 0.4; g.position.set(px, 0, pz); g.rotation.set(Math.max(0, Math.sin(t * 6 + k * 3)) * 0.5, k + Math.sin(t * 0.5 + k) * 1.2, 0); w.forEach((q) => (q.rotation.z = 0)); g.visible = true; return; }
    const a = Math.atan2(z - FTC[1], x - FTC[0]) + (rnd(k, 332) - 0.5) * 1.6, sp = 5 + rnd(k, 333) * 3; g.position.set(x + Math.cos(a) * sp * d, d * 3.5 + d * d * 0.8, z + Math.sin(a) * sp * d); g.rotation.set(-0.4, Math.atan2(Math.cos(a), Math.sin(a)), 0); const fl = Math.sin(t * 30 + k) * 0.9; w[0].rotation.z = fl; w[1].rotation.z = -fl; g.visible = d < 8; });
  { const a = t * 0.17 + 1.2, R = 46; HELI.position.set(Math.cos(a) * R, 46 + Math.sin(t * 0.5) * 1.5, -10 + Math.sin(a) * R); HELI.rotation.set(0.08, Math.atan2(-Math.sin(a), Math.cos(a)) + Math.PI, 0.18, "YXZ"); HELI.userData.rot.rotation.y = t * 42; HELI.userData.tr.rotation.x = t * 60; HELI.userData.blink.visible = (t * 1.4) % 1 < 0.18; } }
// Countdown 10 … 0
function cdAt(t) { if (t < T.zehn10) return 10; if (t < T.drei) return 10 - Math.min(6, Math.floor((t - T.zehn10) / ((T.drei - T.zehn10) / 7))); if (t < T.zwei) return 3; if (t < T.eins) return 2; if (t < TF()) return 1; return 0; }
// ---------- Hände ----------
function hp(k, x, y, z, rx, ry = 0, rz = 0) { const h = HAND[k].g; h.visible = true; h.position.set(x, y, z); h.rotation.set(rx, ry, rz); }
const P_IDLE = (k, t) => { const sd = k ? 1 : -1; hp(k, sd * 0.17, -0.33 + Math.sin(t * 2.5 + k) * 0.006, -0.42, 0.25, -sd * 0.15, sd * 0.1); };
const P_FLOAT = (k, t, a = 1) => { const sd = k ? 1 : -1, w = Math.sin(t * 2.2 + k * 2.3); hp(k, sd * (0.27 + 0.05 * w * a), -0.24 + 0.06 * w * a, -0.42, 0.6 + 0.3 * w * a, -sd * 0.3, sd * (0.5 + 0.3 * w * a)); };
const P_REACH = (k, e, x = 0.1, y = -0.1) => { const sd = k ? 1 : -1; hp(k, lerp(sd * 0.2, x, e), lerp(-0.28, y, e), lerp(-0.42, -0.72, e), lerp(0.4, 1.35, e), 0, 0); };
const P_PLANT = (k, e = 1) => { const sd = k ? 1 : -1; hp(k, sd * 0.2, lerp(-0.3, -0.42, e), lerp(-0.45, -0.58, e), lerp(0.3, -0.5, e), 0, sd * 0.15); };
const P_JUMP = (k, u) => { const sd = k ? 1 : -1, a = Math.sin(Math.PI * u); hp(k, sd * lerp(0.24, 0.3, a), lerp(-0.36, -0.1, a), lerp(-0.42, -0.5, a), lerp(0.2, 1.1, a), -sd * 0.2, sd * lerp(0.2, 0.6, a)); };
const P_FIST = (k, e) => { const sd = k ? 1 : -1; hp(k, sd * 0.15 * (1 - e) + sd * 0.03, -0.25 + 0.1 * e, -0.4 - 0.25 * e, 0.6 + 0.5 * e, 0, 0); };
const P_GRIP = (k, t) => { const sd = k ? 1 : -1; hp(k, sd * 0.13, -0.1 + sd * 0.05 + Math.sin(t * 3 + k) * 0.01, -0.5, 0.95, -sd * 0.3, -sd * 0.15); };
const P_PHONE = (t) => { HPHONE.visible = true; hp(1, 0.08, -0.2 + 0.005 * Math.sin(t * 3), -0.36, 1.05, 0, 0); };
function hands(t, s) { HAND.forEach((h) => (h.g.visible = false)); HPHONE.visible = false; HANDS.visible = isPov(s); if (!HANDS.visible) return; const both = (f) => { f(0); f(1); };
  if (t < T.ruck) return both((k) => P_IDLE(k, t));
  if (t >= GRIP() - 0.25) { if (t < GRIP()) return both((k) => P_REACH(k, eout(ramp(t, GRIP() - 0.25, GRIP())), (k ? 1 : -1) * 0.1, -0.06)); return both((k) => P_GRIP(k, t)); }
  if (t > PUSHB() && t < CATCH() - 0.5) {
    if (t < RAM() - 0.3) { both((k) => P_FIST(k, 0.2)); return; }
    if (t < RAM() + 0.1) { const e = eout(ramp(t, RAM() - 0.3, RAM())); P_FIST(1, e); P_FIST(0, 0.25); return; }
    if (t < HIT2() + 0.18) { const e = eout(ramp(t, HIT2() - 0.2, HIT2())), r = 1 - eio(ramp(t, RAM() + 0.1, RAM() + 0.3)); P_FIST(1, r); P_FIST(0, e); HAND[0].g.position.y += 0.1 * e - 0.06; HAND[0].g.rotation.x += 0.4 * e; return; }
    return both((k) => P_FLOAT(k, t, 0.5)); }
  for (const [a, b] of JUMPS()) if (t > a - 0.15 && t < b + 0.15) { const u = clamp((t - a) / (b - a)); if (t > b) return both((k) => P_PLANT(k, 1 - ramp(t, b, b + 0.15))); return both((k) => P_JUMP(k, u)); }
  if (t > 25.14 && t < HOOK()) { P_FLOAT(0, t, 0.3); P_PHONE(t); return; }
  if (t >= HOOK() && t < HOOK() + 0.9) { P_FLOAT(0, t, 0.3); P_REACH(1, eout(ramp(t, HOOK(), HOOK() + 0.4)), 0.12, -0.12); return; }
  if (t > CATCH() - 0.5 && t < T.s12) { P_FLOAT(0, t, 0.4); if (t > CATCH()) P_PHONE(t); else P_REACH(1, eout(ramp(t, CATCH() - 0.5, CATCH())), 0.08, -0.2); return; }
  return both((k) => P_FLOAT(k, t, 0.6));
}
// ---------- Rendern ----------
let ready = false, pending = 0;
let HOOKF = 0, HOOKW = 0;
const HOOKC = [0.7, 1.35, 2.05];
function hookMap(t) { if (t >= T.s1) return null; if (t < 0.7) return lerp(7.15, 7.8, t / 0.7); if (t < 1.35) return lerp(RAM() - 0.15, RAM() + 0.5, (t - 0.7) / 0.65); if (t < 2.05) return lerp(LANDG() - 0.75, LANDG() + 0.2, (t - 1.35) / 0.7); return lerp(43.3, 44.8, (t - 2.05) / (T.s1 - 2.05)); }
const HOOKS = () => [[0, "erupt", 6.83, 7.9], [0.7, "pov", 0, 0], [1.35, "splash", T.s9, 33.5], [2.05, "grip", T.s13, TF() + 0.5]];
function renderAt(t) { for (const h of [T.ramm, T.ramm + 0.32]) if (t > h && t < h + 0.09) t = h + 0.001; const hm = hookMap(t); if (hm != null) { HOOKF = 1; HOOKW = Math.max(0, 1 - Math.min(...HOOKC.map((c) => Math.abs(t - c))) / 0.09) * 0.8; const H_ = HOOKS().filter((h) => t >= h[0]).pop(); renderCore(hm, H_[1] === "pov" ? { n: "pov", a: 0, b: 0 } : { n: H_[1], a: H_[2], b: H_[3] }); HOOKF = 0; return; } renderCore(t); }
function renderCore(t, sOver) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; RED = 0;
  const s = sOver || sceneAt(t); updateWorld(t, s); updatePeople(t, s); setupCamera(t, s); lights(t, s); updateWorld(t, s); updatePeople(t, s); hands(t, s); CAM.updateMatrixWorld(true);
  if (s.n === "news") { NCAM.position.set(-26, 22, 40); NCAM.lookAt(8, 2, 2); R3.setRenderTarget(NRT); R3.render(SC, NCAM); R3.setRenderTarget(null); }
  const src = render3D();
  const spd = isPov(s) && jumping(t) ? 0.5 : s.n === "drone" ? 0.3 * ramp(t, 3.2, 4.0) * (1 - ramp(t, 4.6, 5.2)) : 0, h = heatAt(t);
  composite(src, { tint: `rgba(255,${Math.round(lerp(175, 150, h))},${Math.round(lerp(110, 90, h))},${lerp(0.24, 0.22, h)})`, vig: s.n === "grip" || s.n === "below" ? 0.55 : 0.36, soft: 0.08, bloom: lerp(0.25, 0.38, h), blur: isPov(s) ? 5 : 8, mid0: 0.24, mid1: isPov(s) ? 0.9 : 0.8, speed: spd });
  screen();
  for (const [t0, k, d] of [[T.ruck, 0.3, 0.25], [RAM(), 0.35, 0.15], [HIT2(), 0.35, 0.18], [TF(), 0.45, 0.4]]) if (t > t0 && t < t0 + d) WHITE = Math.max(WHITE, k * (1 - (t - t0) / d));
  if (!HOOKF) for (const c of CUTS()) if (Math.abs(t - c) < 0.07) BLACK = Math.max(BLACK, 0.5 * (1 - Math.abs(t - c) / 0.07));
  RED = Math.max(0.45 * pulse(t, RAM(), 0.02, 0.5), 0.25 * ramp(t, T.drei, T.eins) * (t < TF() + 0.3 ? 1 : 0));
  if (HOOKF) WHITE = Math.max(WHITE, HOOKW);
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (RED > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, 380, W / 2, H / 2, 1150); g.addColorStop(0, "rgba(255,0,0,0)"); g.addColorStop(1, `rgba(200,0,0,${RED})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  if (!HOOKF) hud(t, s);
  if (THIEF.g.visible) for (const [hh, w, c] of [[RAM(), "BAM!", "#ffe11a"], [HIT2(), "POW!", "#ff4a3a"], [LANDG(), "PLATSCH!", "#4ab8ff"]]) if (t > hh - 0.01 && t < hh + 0.55 && (w !== "PLATSCH!" || s.n === "splash")) comicBurst(t - hh, w, c, THIEF);
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();

// Kampf: Comic-Treffer + Schwindel-Sterne
const STARS = []; { const g = new THREE.OctahedronGeometry(1, 0); for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(g, MATS("#ffd21a", { emissive: "#ffb400", emissiveIntensity: 0.9 })); m.visible = false; SC.add(m); STARS.push(m); } }
function comicBurst(d, word, col, P) { const h = headPos(P).project(CAM); if (h.z > 1) return; const x = clamp((h.x * 0.5 + 0.5) * W, 300, W - 300), y = clamp((-h.y * 0.5 + 0.5) * H, 420, 900) - 60, sc = (d < 0.12 ? back(d / 0.12) : 1) * (1 + 0.08 * d) * (word.length > 5 ? 0.8 : 1), a = 1 - ramp(d, 0.4, 0.55);
  screen(); ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(word === "POW!" ? 0.18 : -0.15); ctx.scale(sc, sc);
  ctx.beginPath(); for (let k = 0; k < 28; k++) { const r = k % 2 ? 120 : 200 + 20 * Math.sin(k * 7.3), an = k / 28 * Math.PI * 2; ctx.lineTo(Math.cos(an) * r * (word.length > 5 ? 1.5 : 1.15), Math.sin(an) * r * 0.8); } ctx.closePath();
  ctx.fillStyle = "#fff"; ctx.strokeStyle = "#1a0f10"; ctx.lineWidth = 14; ctx.lineJoin = "round"; ctx.stroke(); ctx.fill();
  ctx.font = "900 118px Nunito"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 18; ctx.strokeText(word, 0, 6); ctx.fillStyle = col; ctx.fillText(word, 0, 6); ctx.restore(); }
