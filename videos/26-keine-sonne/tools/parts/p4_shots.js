// ===== Video 26: Was passiert, wenn die Sonne nie wieder aufgeht? – Zeitraffer durch die ewige Nacht, Günther klaut den Generator =====
let BLACK = 0, WHITE = 0, RED = 0;
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, -(tz - z));
const pitTo = (x, y, z, tx, ty, tz) => Math.atan2(ty - y, Math.hypot(tx - x, tz - z));
const L = (t, x, y, z, tx, ty, tz, fov) => [t, x, y, z, yawTo(x, z, tx, tz), pitTo(x, y, z, tx, ty, tz), fov];
function kf(K, t, yi = 4) { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1] || A; const u = eio(clamp((t - A[0]) / Math.max(0.01, B[0] - A[0]))); return A.map((v, k) => { let w = B[k]; if (k === yi) { while (w - v > Math.PI) w -= 2 * Math.PI; while (w - v < -Math.PI) w += 2 * Math.PI; } return lerp(v, w, u); }); }
const bump = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
const _v = V3(), _w = V3();
const headPos = (p) => p.head.getWorldPosition(_v.set(0, 0, 0)).clone();
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const pl = (K, x) => { if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) return lerp(K[i - 1][1], K[i][1], (x - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };
// ---------- Weltzeit: Stunden seit Montag 0 Uhr ----------
const ZR = () => [[T.acht - 0.15, T.nacht + 0.3], [T.tag3 - 0.08, T.f15 + 0.25], [T.w2 - 0.08, T.v40 + 0.25], [T.m2 - 0.08, T.s70 + 0.25], [T.jahr - 0.08, T.j73 + 0.25]];
const inZR = (t) => ZR().some(([a, b]) => t > a && t < b);
const HK = () => [[T.s1, 6.0], [T.s2, 6.35], [T.acht, 8], [T.zehn, 10], [T.zwoelf, 12], [T.nacht + 0.3, 13.6], [T.n1, 14.0], [T.s3, 14.4], [T.s4, 15.6], [T.tag3, 50], [T.f15, 60], [T.s5, 61], [T.s7, 62.4], [T.w2, 68], [T.v40, 400], [T.s8, 402], [T.m2, 410], [T.s70, 1440], [T.s9, 1442], [T.jahr, 1450], [T.j73, 8760], [T.ende, 8770]];
let _HK = null; const HRS = (t) => pl(_HK || (_HK = HK()), t);
const WS = (t) => t + 29 * ZR().reduce((s, [a, b]) => s + clamp(t - a, 0, b - a), 0);  // „Weltsekunden“ (Zeitraffer = 30×)
const tempAt = (h) => pl([[0, 9], [6, 7], [13, 5], [16, 3], [30, -4], [60, -15], [100, -18], [400, -25], [1440, -45], [8760, -73], [1e6, -73]], h);
const snowAt = (h) => 0.85 * clamp((h - 22) / 28) + 0.15 * clamp((h - 60) / 300);
const depthAt = (h) => pl([[60, 0], [62, 0.06], [400, 0.32], [1440, 0.56], [8760, 0.85], [1e6, 0.85]], h);
const iceAt = (h) => clamp((h - 45) / 200);
const winAt = (h) => pl([[0, 1], [30, 1], [60, 0.32], [400, 0.1], [1440, 0.04], [8760, 0.0], [1e6, 0]], h);
const fallAt = (h) => (h < 20 ? 0 : h < 26 ? (h - 20) / 6 : h < 420 ? 1 : h < 900 ? lerp(1, 0.25, (h - 420) / 480) : 0.25);
// ---------- Orte ----------
const MEB_P = [5.6, 9.6], SEATY = 0.49;
const CAMP = { me: [2.1, 3.9], ku: [3.8, 4.8], c1: [2.0, 2.4], c2: [3.5, 2.1] };
const G0P = [9.6, -2.2], GGRAB = [5.4, 1.75], G1 = [7.6, 4.0], ME2 = [3.0, 4.0], ME3 = [6.0, 12.6];
const GRAB = () => T.schnapp, YANK = () => T.kabel + 0.35, FALLG = () => YANK() + 0.12, SLIDE0 = () => YANK() + 0.45, HIT = () => T.sberg, POP = () => T.sberg + 0.4;
const GENFLY = () => [YANK() + 0.05, YANK() + 0.6];
// ---------- Szenen ----------
const SCN = () => [[4.15, "drone"], [5.25, "alarm"], [T.s2, "dark"], [T.zwoelf - 0.08, "lapse1"], [T.mond - 0.08, "lapse2"], [T.x1, "sky"], [T.n1, "kumpel"], [T.s3, "news"], [T.kerzen - 0.12, "rush"], [T.s4, "spati"], [T.f15 + 0.55, "freeze"], [T.pflanz - 0.2, "frost"], [T.s5, "plant"], [T.schnapp - 0.3, "camp"], [T.d1, "grab"], [T.s6, "gclose"], [T.rutsch - 0.1, "yank"], [T.sberg - 0.3, "slip"], [T.s7, "poof"], [T.spree - 0.55, "week"], [T.fisch, "spree"], [T.decke - 0.25, "under"], [T.s8, "under2"], [T.atem - 0.75, "month"], [T.s9, "breath"], [T.tief, "ubahn"], [T.heizt - 0.4, "platform"], [T.jahr, "platform2"], [T.luft - 0.3, "year"], [T.s10, "airsnow"], [T.s11, "eis"], [1e9, "end"]];
let _SCN = null; function sceneAt(t) { const S = _SCN || (_SCN = SCN()); for (let i = 0; i < S.length; i++) if (t < S[i][0]) return { n: S[i][1], a: i ? S[i - 1][0] : 0, b: S[i][0] }; }
const CUTS = () => (_SCN || (_SCN = SCN())).slice(0, -1).map((s) => s[0]);
const UNDER = (s) => s.n === "platform" || s.n === "platform2"; const WET = (s) => s.n === "under" || s.n === "under2";
// ---------- Günther ----------
function slidePath(u) { const a = [G1[0] + 0.3, 0, G1[1] + 0.1], b = [SB[0] - 0.4, 0, SB[1] - 0.2]; const p = lerp3(a, b, u); return p; }
function thiefState(t) { // {p:[x,y,z], yaw, mode}
  const toMe = (q) => Math.atan2(ME2[0] - q[0], ME2[1] - q[2]);
  if (t < T.s5) return null;
  if (t < GRAB()) { const u = clamp((t - T.s5) / (GRAB() - 0.1 - T.s5)); const q = [lerp(G0P[0], GGRAB[0], u), 0, lerp(G0P[1], GGRAB[1], u)]; return { p: q, yaw: Math.atan2(GENP[0] - q[0], GENP[1] - q[2]), mode: u < 1 ? "sneak" : "reach" }; }
  if (t < GRAB() + 0.3) return { p: [GGRAB[0], 0, GGRAB[1]], yaw: Math.atan2(GENP[0] - GGRAB[0], GENP[1] - GGRAB[1]), mode: "lift" };
  if (t < GRAB() + 1.0) { const u = eio(ramp(t, GRAB() + 0.3, GRAB() + 1.0)); const q = [lerp(GGRAB[0], G1[0], u), 0, lerp(GGRAB[1], G1[1], u)]; return { p: q, yaw: u < 0.8 ? Math.atan2(G1[0] - GGRAB[0], G1[1] - GGRAB[1]) : lerp(Math.atan2(G1[0] - GGRAB[0], G1[1] - GGRAB[1]), toMe(q), (u - 0.8) / 0.2), mode: "run" }; }
  if (t < YANK()) { const q = [G1[0] + 0.25 * ramp(t, T.d1, T.s6), 0, G1[1] + 0.08 * ramp(t, T.d1, T.s6)]; return { p: q, yaw: toMe(q), mode: "hold" }; }
  if (t < SLIDE0()) { const q = [G1[0] + 0.25 + 0.15 * ramp(t, YANK(), SLIDE0()), 0.25 * Math.sin(Math.PI * ramp(t, FALLG(), SLIDE0())), G1[1] + 0.08]; return { p: q, yaw: toMe(q), mode: "fall", u: ramp(t, YANK(), SLIDE0()) }; }
  if (t < HIT()) { const u = (t - SLIDE0()) / (HIT() - SLIDE0()), e = 1 - Math.pow(1 - u, 1.25) * 0 , q = slidePath(Math.pow(u, 1.15)); return { p: q, yaw: toMe([G1[0], 0, G1[1]]) + Math.PI * eio(clamp(u * 1.3)) * 1.0 + 2 * Math.PI * eio(clamp(u * 1.3)), mode: "slide", u }; }
  if (t < POP()) return { p: [SB[0], -0.6, SB[1]], yaw: -2.2, mode: "hidden" };
  const d = t - POP(), y = d < 0.3 ? lerp(-0.6, 0.98, back(d / 0.3)) : 0.98 - 0.13 * ramp(t, T.s7, T.s7 + 0.5);
  return { p: [SB[0], y, SB[1]], yaw: -2.25 + 0.15 * Math.sin(t * 1.3) * (t < T.s7 ? 1 : 0), mode: t > T.s7 ? "frozen" : "stuck" }; }
const GHOLD = () => { const st = thiefState(TNOW); return st && (st.mode === "hold" || st.mode === "run" || (st.mode === "lift" && TNOW > GRAB() + 0.12)); };
function genPos(t) { // [x,y,z, rx, ry]
  const st = thiefState(t);
  if (t < GRAB() + 0.12 || !st) return [GENP[0], 0, GENP[1], 0, 0.2];
  if (t < GENFLY()[0]) { THIEF.g.updateWorldMatrix(true, true); const a = handW(THIEF, 0, -0.6), b = handW(THIEF, 1, -0.6); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.35, (a[2] + b[2]) / 2, 0, st.yaw]; }
  const [a0, a1] = GENFLY(), u = clamp((t - a0) / (a1 - a0)), A = [G1[0], 1.0, G1[1]], B = [ME2[0] + 1.3, 0, ME2[1] - 0.6]; const p = lerp3(A, B, u); p[1] += 1.8 * Math.sin(Math.PI * u); const bo = t > a1 ? 0.12 * Math.exp(-(t - a1) * 7) * Math.abs(Math.sin((t - a1) * 18)) : 0;
  return [p[0], p[1] + bo, p[2], u < 1 ? u * 7 : 0, st.yaw + (u < 1 ? u * 4 : 4)]; }
function handW(p, k, dy = -0.6) { p.arms[k].updateWorldMatrix(true, false); const h = p.arms[k].localToWorld(_w.set(0, dy, 0.1)); return [h.x, h.y, h.z]; }
// ---------- Kamera ----------
function camFor(s, t) {
  const u = eio(ramp(t, s.a, s.b)), lu = ramp(t, s.a, s.b);
  switch (s.n) {
    case "drone": return kf([L(T.s1, 58, 78, 64, FTC[0], 150, FTC[1], 52), L(3.45, 32, 30, 38, 0, 24, -20, 56), L(4.15, 9.6, 2.9, 15.2, 5.6, 1.0, 9.6, 58)], t);
    case "alarm": { const h = headPos(MEFULL), ph = PHONE.position; return L(t, h.x + lerp(0.78, 0.62, u), h.y + 0.38, h.z - lerp(0.8, 0.62, u), ph.x, ph.y, ph.z, lerp(40, 34, u)); }
    case "dark": return L(t, lerp(4.4, 4.7, u), lerp(0.45, 0.6, u), lerp(13.4, 12.8, u), 5.2, lerp(2.4, 3.2, u), 8.6, 62);
    case "lapse1": return L(t, 24.5, lerp(10, 9, u), lerp(5, -1, lu), 4, 2.5, -15, 60);
    case "lapse2": return L(t, 25.5, lerp(1.2, 1.7, u), lerp(25, 22.5, lu), 2, 36, -40, 64);
    case "kumpel": { const h = headPos(KUMPEL); return L(t, h.x + lerp(0.9, 0.6, u), h.y - lerp(0.45, 0.3, u), h.z + lerp(2.3, 1.7, u), h.x, h.y + 0.12, h.z, 50); }
    case "news": return L(t, lerp(0.4, 0.15, u), -200 + 1.38, lerp(3.0, 2.3, u), 0, -200 + 1.08, -0.8, 40);
    case "rush": return L(t, lerp(1.5, 4.5, u), lerp(4.8, 3.6, u), lerp(27, 25.2, u), 14, 1.4, 22, 58);
    case "spati": return L(t, lerp(10.8, 11.4, u), lerp(2.3, 2.0, u), lerp(21.0, 21.6, u), 14.4, 1.25, 22.1, 54);
    case "freeze": { const a = lerp(0.28, 0.75, lu), R = 46; return L(t, 2 + Math.cos(a) * R, lerp(36, 31, u), Math.sin(a) * R, 2, 0, -4, 60); }
    case "frost": return L(t, lerp(10.2, 9.4, u), lerp(3.9, 3.4, u), lerp(-16.4, -17.0, u), FOUNT[0], 1.2, FOUNT[1], 54);
    case "camp": return L(t, lerp(-0.9, -0.4, u), lerp(2.1, 1.9, u), lerp(6.4, 5.8, u), 3.6, 0.95, 2.6, 52);
    case "grab": return L(t, lerp(7.6, 7.9, u), 1.35, lerp(-0.4, 0.2, u), lerp(5.0, 6.4, u), 0.8, lerp(1.9, 2.8, u), 56);
    case "gclose": { const h = headPos(THIEF), d = [ME2[0] - h.x, 0, ME2[1] - h.z], n = Math.hypot(d[0], d[2]) || 1, side = [-d[2] / n, 0, d[0] / n], R = lerp(1.9, 1.4, u); return L(t, h.x + d[0] / n * R + side[0] * 0.6, h.y + 0.12, h.z + d[2] / n * R + side[2] * 0.6, h.x, h.y - 0.05, h.z, 50); }
    case "yank": return L(t, lerp(5.3, 5.5, u), lerp(1.9, 1.7, u), lerp(13.8, 13.2, u), 5.45, 0.95, 4.0, 60);
    case "slip": { const st = thiefState(t), q = st ? st.p : [G1[0], 0, G1[1]], dir = [0.905, 0.426], per = [-0.426, 0.905]; return L(t, q[0] + per[0] * 5.2 + dir[0] * 0.4, 1.5, q[2] + per[1] * 5.2 + dir[1] * 0.4, q[0] + dir[0] * 0.6, 0.4, q[2] + dir[1] * 0.6, 56); }
    case "poof": return L(t, SB[0] - lerp(5.2, 4.4, u), lerp(2.0, 2.4, u), SB[1] + lerp(4.6, 3.9, u), SB[0], 1.7, SB[1], 54);
    case "week": return L(t, lerp(98, 92, u), lerp(60, 52, u), lerp(26, 8, lu), 18, 30, -30, 62);
    case "spree": return L(t, 60.5, lerp(1.5, 1.2, u), lerp(26, 18, lu), 59, 0.2, -30, 62);
    case "month": return L(t, lerp(15, 13, u), lerp(2.9, 2.5, u), lerp(31, 28.5, lu), -10, 9, -30, 62);
    case "breath": { const h = headPos(MEFULL); return L(t, h.x - lerp(1.05, 0.9, u), h.y + 0.04, h.z + lerp(1.15, 0.95, u), h.x - 0.25, h.y - 0.05, h.z, 46); }
    case "ubahn": return L(t, lerp(7.0, 5.6, u), lerp(2.6, 2.3, u), lerp(27.4, 26.4, u), -3.8, 1.4, 23, 54);
    case "platform": return L(t, 4.6, -100 + lerp(1.8, 1.6, u), lerp(-34, -27, lu), 2.2, -100 + 0.9, -14, 58);
    case "sky": return L(t, lerp(-2, -1.5, u), 1.2, lerp(16, 15, u), MOONP.x, MOONP.y, MOONP.z, lerp(56, 50, u));
    case "sky2": return L(t, lerp(-4, -6, u), lerp(1.4, 2.2, u), lerp(6, 3, u), FTC[0], lerp(150, 200, u), FTC[1], 60);
    case "plant": return L(t, lerp(14.6, 15.6, u), lerp(2.2, 2.6, u), lerp(2.6, 1.6, u), 23.2, lerp(3.2, 3.6, u), -6, 50);
    case "under": return L(t, lerp(58.5, 59.5, u), -3.6, lerp(16, 12, lu), 60, -1.4, -2, 66);
    case "under2": return L(t, 62.5, lerp(-3.2, -2.8, u), lerp(4, 2.5, lu), 59.5, -2.2, -6, 58);
    case "platform2": return L(t, lerp(-1.8, -1.4, u), -100 + 1.4, lerp(-6, -10, lu), 4, -100 + 0.8, -18, 56);
    case "year": { const a = lerp(0.6, 0.95, lu); return L(t, 2 + Math.cos(a) * 60, lerp(46, 40, u), Math.sin(a) * 60, -6, 20, -14, 60); }
    case "airsnow": return L(t, lerp(-1, -0.5, u), lerp(1.4, 1.7, u), lerp(17, 16, u), -8, lerp(9, 14, u), -14, 62);
    case "eis": { const h = [SB[0], 2.72, SB[1]]; return L(t, h[0] - lerp(3.4, 1.55, u), lerp(2.6, 2.85, u), h[2] + lerp(2.6, 1.25, u), h[0], h[1], h[2], lerp(52, 46, u)); }
    case "end": { const w = eio(ramp(t, s.a, T.ende)), a = 2.4 + w * 0.5, R = lerp(2.2, 42, w * w), h = lerp(2.8, 36, w * w); return L(t, SB[0] + Math.cos(a) * R, h, SB[1] + Math.sin(a) * R, lerp(SB[0], -10, w), lerp(2.7, 30, w), lerp(SB[1], -20, w), lerp(48, 62, w)); }
  }
  return L(t, 10, 5, 20, 0, 0, 0, 60); }
function shakeAmp(t) { let a = 0; for (const [t0, k, d] of [[YANK(), 1.4, 0.35], [HIT(), 1.8, 0.5], [POP(), 0.6, 0.25]]) if (t > t0 && t < t0 + d) a += k * (1 - (t - t0) / d) ** 2; return a; }
function setupCamera(t, s) { const [, x, y, z, yaw, pitch, fov, roll = 0] = camFor(s, t), a = shakeAmp(t);
  CAM.position.set(x + noise(t * 28, 1) * 0.03 * a, y + noise(t * 28, 2) * 0.03 * a, z); CAM.fov = fov; CAM.updateProjectionMatrix(); CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch + noise(t * 24, 3) * 0.02 * a, -yaw + noise(t * 24, 4) * 0.02 * a, roll + Math.sin(t * 0.45) * 0.006 + noise(t * 20, 5) * 0.03 * a); CAM.updateMatrixWorld(true); }
// ---------- Licht ----------
const MOONDIR = V3(0.35, 0.85, 0.42).normalize();
function focusOf(t, s) { switch (s.n) { case "drone": return t < 3.6 ? V3(10, 0, 10) : V3(5.6, 0, 9.6); case "alarm": case "dark": case "kumpel": return V3(5.8, 0, 10); case "lapse1": return V3(8, 0, -4); case "lapse2": return V3(24, 0, 18); case "rush": case "spati": return V3(12, 0, 22); case "freeze": return V3(2, 0, -2); case "frost": return V3(FOUNT[0], 0, FOUNT[1]);
  case "camp": case "grab": case "gclose": case "yank": return V3(4.5, 0, 3.5); case "sky": case "airsnow": return V3(0, 0, 10); case "sky2": return V3(-8, 0, -4); case "plant": return V3(23, 0, -4); case "under": case "under2": return V3(60, -3, 6); case "platform2": return V3(1, -100, -12); case "year": return V3(0, 0, 0); case "slip": case "poof": case "eis": case "end": return V3(SB[0] - 2, 0, SB[1]); case "week": return V3(40, 0, 0); case "spree": return V3(60, 0, 10); case "month": return V3(2, 0, 10); case "breath": return V3(ME3[0], 0, ME3[1]); case "ubahn": return V3(0, 0, 23); case "news": return V3(0, -200, 0); case "platform": return V3(2, -100, -22); } return V3(0, 0, 0); }
const _lp = V3();
function lights(t, s) { const h = HRS(t), F = focusOf(t, s), und = UNDER(s);
  skyU.top.value.set("#02050e"); skyU.hor.value.set(h > 300 ? "#1a2240" : "#141c3a"); skyU.sunK.value = 0; skyU.dark.value = 0;
  FOG.color.set(WET(s) ? "#0a2a3c" : h > 300 ? "#1a2238" : "#0f1630"); FOG.near = WET(s) ? 2 : h > 300 ? 34 : 45; FOG.far = WET(s) ? 26 : h > 300 ? 300 : 420; SC.fog = FOG;
  HEMI.color.set(und ? "#8a7a6a" : "#6a7cc8"); HEMI.groundColor.set(und ? "#3a2a1a" : "#20222e"); HEMI.intensity = und ? 0.55 : 0.34 + 0.12 * snowAt(h);
  SUNL.color.set("#a6b8ff"); SUNL.intensity = und ? 0 : 0.42 + 0.1 * snowAt(h); R3.toneMappingExposure = s.n === "news" ? 1.0 : 1.0;
  const r = s.n === "freeze" || s.n === "week" ? 60 : s.n === "month" || s.n === "lapse1" || s.n === "rush" ? 34 : 22; Object.assign(SUNL.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 30, far: 160 }); SUNL.shadow.camera.updateProjectionMatrix();
  SUNL.position.set(F.x + MOONDIR.x * 90, F.y + MOONDIR.y * 90, F.z + MOONDIR.z * 90); SUNL.target.position.copy(F);
  const w = winAt(h); FACMS.forEach((m) => (m.emissiveIntensity = 0.95 * w)); BGM.forEach((m) => (m.emissiveIntensity = 0.95 * w)); SHOPMS.forEach((m) => (m.emissiveIntensity = h < 30 ? 0.8 : 0.08));
  const lampOn = h < 420 ? 1 : 0.55; LAMPS.forEach((l) => (l.material.emissiveIntensity = 2.4 * lampOn));
  const near = LAMPS.map((l) => [l, Math.hypot(l.position.x - F.x, l.position.z - F.z)]).sort((a, b) => a[1] - b[1]); LPOOL.forEach((L_, k) => { const l = near[k][0]; L_.position.set(l.position.x, 5.4, l.position.z); L_.intensity = und ? 0 : 12 * lampOn; });
  const fire = h > 50 && h < 5000 && !und ? 1 : 0; MOON.material.opacity = 1 - ramp(t, T.mond + 0.25, T.anstr - 1.0); MOON.visible = s.n === "sky"; LEAFM.color.set("#4f9a4a").lerp(_c1.set("#7a5a34"), clamp((t - T.pflanz - 0.3) / (T.sterben - T.pflanz - 0.2))); UWL.intensity = WET(s) ? 6 : 0; PLL.intensity = s.n === "plant" ? 4 : 0; UWL.position.set(CAM.position.x, -2, CAM.position.z); FIREL.intensity = fire * (15 + 5 * noise(t * 9, 41) + 3 * noise(t * 23, 42)); FIREL.position.set(FB[0], 1.5 + 0.1 * noise(t * 7, 43), FB[1]);
  const wl = h > 50 && h < 70 && t < T.rutsch + 0.15 ? (t > T.rutsch - 0.25 ? (Math.floor(t * 30) % 3 ? 1 : 0.2) : 1) : 0; WLIGHT.intensity = 9 * wl * (und ? 0 : 1); WLAMP.userData.face.material.color.set(wl > 0.5 ? "#fff6dc" : "#2a2a30"); WLAMP.userData.hd.getWorldPosition(_lp); WLIGHT.position.set(_lp.x + 0.5, _lp.y, _lp.z + 0.3);
  UBL.intensity = h > 300 && !und ? 14 : 0; UBL.position.set(UBP[0] + 1.2, 1.6, UBP[1]);
  PHL.intensity = (s.n === "alarm" || s.n === "dark") ? 2.2 : 0; PHL.position.copy(PHONE.position).add(V3(0, 0.05, 0)); if (s.n === "breath") { const hp = headPos(MEFULL); PHL.position.set(hp.x - 0.5, hp.y + 0.3, hp.z + 0.6); PHL.intensity = 3.5; PHL.distance = 4; } else PHL.distance = 2.5;
  FTBLINK.forEach((b) => (b.visible = (t * 0.9) % 1 < 0.55));
  STARF.quaternion.setFromAxisAngle(POLE, -(h < 16 ? h : 16 + (WS(t) - WS(T.s4)) * 0.02) * Math.PI / 12);
  SNOWU.uSnow.value = und ? 0 : snowAt(h); SNOWU.uFrost.value = und ? 0 : 0.35 * clamp((h - 30) / 500);
  const ic = iceAt(h); WATERM.color.set("#2a5a7a").lerp(_c1.set("#cfe6f4"), ic); WATERM.roughness = lerp(0.12, 0.35, ic); WATERM.emissive.set("#3a5a80"); WATERM.emissiveIntensity = 0.6 * ic; WATERM.opacity = lerp(0.92, 1, ic); FOUNTW.material.color.set("#2a6a9a").lerp(_c1.set("#d8eef8"), ic); }
const _c1 = new THREE.Color();
// ---------- Schneefall, Dampf, Atem ----------
function updFlakes(t, s) { const h = HRS(t); const k = UNDER(s) || WET(s) || s.n === "news" ? 0 : s.n === "airsnow" || s.n === "year" ? 1 : fallAt(h); FLAKES.visible = k > 0.01; if (!FLAKES.visible) return; const c = CAM.position, n = Math.floor(NFL * k), lf = inZR(t) ? 4 : 1, B = 22, Hh = 14;
  for (let i = 0; i < NFL; i++) { if (i >= n) { FLP[i * 3 + 1] = -9999; continue; } const sp = 1.1 + rnd(i, 501) * 0.8, ws = t * lf; let x = rnd(i, 502) * B * 2 + Math.sin(ws * 0.6 + i) * 0.4 + ws * 0.5, y = rnd(i, 503) * Hh - ws * sp, z = rnd(i, 504) * B * 2 + Math.cos(ws * 0.5 + i * 1.3) * 0.4;
    x = c.x - B + (((x - c.x + B) % (2 * B)) + 2 * B) % (2 * B); y = c.y - Hh / 2 + (((y - c.y + Hh / 2) % Hh) + Hh) % Hh; z = c.z - B + (((z - c.z + B) % (2 * B)) + 2 * B) % (2 * B); FLP[i * 3] = x; FLP[i * 3 + 1] = y; FLP[i * 3 + 2] = z; }
  FLG.attributes.position.needsUpdate = true; FLM.size = s.n === "freeze" || s.n === "week" || s.n === "year" ? 0.24 : s.n === "airsnow" ? 0.11 : 0.075; FLM.opacity = h > 900 ? 0.6 : 0.9; }
let _pj = 0;
function emit(t, E_) { const { p, t0, t1, rate, life, size, rise = 1.2, col = "#e8e4de", spread = 0.3, op = 0.75, key = 0, vel = [0, 0, 0] } = E_; const n0 = Math.max(0, Math.floor((t - life - t0) * rate)), n1 = Math.floor((Math.min(t, t1) - t0) * rate);
  for (let n = n0; n <= n1 && _pj < PUFFS.length; n++) { const ts = t0 + n / rate, d = t - ts; if (d < 0 || d > life) continue; const u = d / life, q = p(ts), s = PUFFS[_pj++]; s.visible = true; s.material.color.set(col); s.material.opacity = op * Math.sin(Math.PI * Math.min(1, u * 1.3 + 0.08));
    const a = rnd(n + key, 81) * 6.283, r = spread * rnd(n + key, 82); s.position.set(q[0] + Math.cos(a) * r + d * vel[0], q[1] + d * rise + d * vel[1], q[2] + Math.sin(a) * r + d * vel[2]); s.scale.setScalar(size * (0.6 + 0.9 * eout(u))); } }
const mouthW = (p, fw = 0.2) => { const h = headPos(p), y = p.g.rotation.y; return [h.x + Math.sin(y) * fw, h.y - 0.09, h.z + Math.cos(y) * fw]; };
function breathOf(t, p, key, per = 2.2, fwd = 0.5) { if (!p.g.visible) return; const y = p.g.rotation.y, q = mouthW(p); emit(t, { p: () => q, t0: 0, t1: 1e9, rate: 1 / per * 3, life: 0.9, size: 0.16, rise: 0.08, col: "#eef4ff", spread: 0.02, op: 0.5 * (0.5 + 0.5 * Math.sin(t * 2.8 + key)), key, vel: [Math.sin(y) * fwd, 0, Math.cos(y) * fwd] }); }
function updPuffs(t, s) { _pj = 0; const h = HRS(t);
  if (h > 20 && !UNDER(s) && !WET(s) && s.n !== "news") { for (const [p, k] of [[MEFULL, 11], [KUMPEL, 12], [THIEF, 13], ...CROWD.slice(0, 4).map((c, i) => [c, 20 + i])]) if (p.g.visible && p.g.position.distanceTo(CAM.position) < 12 && s.n !== "breath") breathOf(t, p, k * 100); }
  if (s.n === "breath") { const q = mouthW(MEFULL, 0.18), y = MEFULL.g.rotation.y; for (const [t0, k] of [[T.atem - 0.25, 0], [T.gefr + 0.25, 1]]) emit(t, { p: () => q, t0, t1: t0 + 0.4, rate: 14, life: 1.1, size: 0.13, rise: 0.05, col: "#f4f8ff", spread: 0.04, op: 0.75 * (k ? 1 - ramp(t, T.gefr + 0.4, T.gefr + 0.8) : 1), key: 3000 + k * 100, vel: [Math.sin(y) * 0.7, 0, Math.cos(y) * 0.7] }); }
  if (h > 50 && !UNDER(s) && s.n !== "news") emit(t, { p: () => [FB[0], 1.25, FB[1]], t0: 0, t1: 1e9, rate: 3, life: 2.4, size: 0.9, rise: 1.4, col: "#4a4650", spread: 0.15, op: 0.45, key: 900 });
  if (t > HIT() - 0.1 && t < HIT() + 2.5) emit(t, { p: () => [SB[0] - 0.8, 1.4, SB[1] - 0.3], t0: HIT(), t1: HIT() + 0.3, rate: 40, life: 1.6, size: 1.8, rise: 0.9, col: "#ffffff", spread: 1.9, op: 0.95, key: 1200 });
  if (t > POP() - 0.05 && t < POP() + 1.5) emit(t, { p: () => [SB[0], 2.5, SB[1]], t0: POP(), t1: POP() + 0.15, rate: 40, life: 0.9, size: 0.7, rise: 1.2, col: "#ffffff", spread: 0.5, op: 0.9, key: 1300 });
  if (t > SLIDE0() && t < HIT() + 0.2) { emit(t, { p: (ts) => { const st = thiefState(ts); return st ? [st.p[0], 0.15, st.p[2]] : [0, -50, 0]; }, t0: SLIDE0(), t1: HIT(), rate: 16, life: 0.7, size: 0.45, rise: 0.4, col: "#f4f8ff", spread: 0.25, op: 0.8, key: 1400 }); }
  if (t > GENFLY()[1] - 0.05 && t < GENFLY()[1] + 1.2) emit(t, { p: () => [ME2[0] + 1.3, 0.2, ME2[1] - 0.6], t0: GENFLY()[1], t1: GENFLY()[1] + 0.15, rate: 40, life: 0.9, size: 0.55, rise: 0.6, col: "#ffffff", spread: 0.35, op: 0.85, key: 1500 });
  if (s.n === "plant") for (let k = 0; k < 6; k++) emit(t, { p: () => [23.2 + (rnd(k, 701) - 0.5) * 2.4, 4.4, -6 + (rnd(k, 702) - 0.5) * 2.4], t0: T.pflanz, t1: T.s5, rate: 2.2, life: 2.6, size: 0.12, rise: -1.4, col: "#8a6034", spread: 0.6, op: 0.95, key: 4000 + k * 100, vel: [0.4 * Math.sin(k), 0, 0.3] });
  for (; _pj < PUFFS.length; _pj++) PUFFS[_pj].visible = false;
  // Glitzernde Eiskristalle (gefrorener Atem)
  const on = s.n === "breath" && t > T.gefr; GLITS.forEach((g, k) => { g.visible = on; if (!on) return; const q = mouthW(MEFULL, 0.18), y = MEFULL.g.rotation.y, d = t - T.gefr - rnd(k, 511) * 0.35; if (d < 0) { g.visible = false; return; } const f = 0.25 + rnd(k, 512) * 0.5; g.position.set(q[0] + Math.sin(y) * f + (rnd(k, 513) - 0.5) * 0.2, q[1] + (rnd(k, 514) - 0.5) * 0.12 - d * 0.35, q[2] + Math.cos(y) * f + (rnd(k, 515) - 0.5) * 0.2); g.material.opacity = (0.6 + 0.4 * Math.sin(t * 20 + k)) * (1 - ramp(d, 1.2, 1.8)); g.scale.setScalar(0.025 + 0.02 * Math.abs(Math.sin(t * 9 + k))); }); }
// ---------- Figuren ----------
const talkM = (t, a, b, k = 2.5) => (t > a && t < b ? 1 + Math.abs(Math.sin(t * 11)) * k : 1);
function resetP(p) { p.g.rotation.set(0, 0, 0); p.legs.forEach((l) => { l.rotation.set(0, 0, 0); if (l.knee) l.knee.rotation.set(0, 0, 0); }); p.arms.forEach((a) => a.rotation.set(0, 0, 0)); p.head.rotation.set(0, 0, 0); p.mouth.scale.y = 1; if (p.eyes) p.eyes.forEach((e) => (e.scale.y = 1)); }
function flail(p, t, k = 1) { const i = p.seed || p.i; p.arms[0].rotation.set(-1.6 + Math.sin(t * 9.2 + i) * 0.9 * k, 0, -0.9 - Math.sin(t * 7.1 + i) * 0.4); p.arms[1].rotation.set(-1.6 + Math.sin(t * 9.0 + i + 1) * 0.9 * k, 0, 0.9 + Math.sin(t * 7.4 + i) * 0.4); p.legs[0].rotation.x = Math.sin(t * 11 + i) * 0.6 * k; p.legs[1].rotation.x = -Math.sin(t * 11 + i) * 0.6 * k; p.mouth.scale.y = 2 + Math.abs(Math.sin(t * 5 + i)) * 1.5; }
function walkP(p, t, f = 6, amp = 0.45) { const ph = t * f + (p.seed || 0) * 1.7, a = Math.sin(ph) * amp; p.legs[0].rotation.x = a; p.legs[1].rotation.x = -a; p.legs[0].knee.rotation.x = Math.max(0, Math.sin(ph + 1.3)) * 0.8 * amp / 0.45; p.legs[1].knee.rotation.x = Math.max(0, -Math.sin(ph + 1.3)) * 0.8 * amp / 0.45; p.arms[0].rotation.x = -a; p.arms[1].rotation.x = a; return Math.abs(Math.cos(ph)) * 0.04 * amp / 0.45; }
const runP = (p, t) => { const y = walkP(p, t, 11, 0.9); p.g.rotation.x = 0.12; return y * 1.6; };
function sitP(p) { p.legs.forEach((l) => { l.rotation.x = -1.5; l.knee.rotation.x = 1.45; }); return -0.42; }
function shiver(p, t) { const i = p.seed || 0, s = Math.sin(t * 38 + i) * 0.03; p.arms[0].rotation.set(-0.5 + s, 0, 0.55); p.arms[1].rotation.set(-0.5 - s, 0, -0.55); p.head.rotation.z = s * 0.6; p.g.rotation.z = s * 0.15; }
function warmHands(p, t) { const i = p.seed || 0; p.arms.forEach((a, k) => { a.rotation.x = -1.15 + 0.08 * Math.sin(t * 2 + i + k); a.rotation.z = (k ? -1 : 1) * 0.15; }); p.head.rotation.x = 0.15; }
function panic(p, t) { const i = p.seed || 0; p.arms[0].rotation.set(-0.4 + Math.sin(t * 7 + i) * 0.5, 0, -1.2 - Math.sin(t * 5 + i) * 0.3); p.arms[1].rotation.set(-0.4 + Math.sin(t * 6.3 + i) * 0.5, 0, 1.2 + Math.sin(t * 5.5 + i) * 0.3); p.mouth.scale.y = 2.4 + Math.abs(Math.sin(t * 4 + i)); }
function grabA(p, t) { const i = p.seed || 0; p.arms[0].rotation.set(-1.5 + Math.sin(t * 8 + i) * 0.5, 0, -0.1); p.arms[1].rotation.set(-1.5 - Math.sin(t * 8 + i) * 0.5, 0, 0.1); p.g.rotation.x = 0.15; p.mouth.scale.y = 2 + Math.abs(Math.sin(t * 6 + i)); }
function carryA(p) { p.arms.forEach((a, k) => { a.rotation.x = -0.55; a.rotation.z = (k ? -1 : 1) * 0.32; }); }
const place = (p, x, y, z, yaw) => { p.g.visible = true; p.g.position.set(x, y, z); p.g.rotation.order = "YXZ"; p.g.rotation.y = yaw; };
const faceTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
const sceneIn = (s, ...n) => n.includes(s.n);
function updatePeople(t, s) {
  ALL.forEach((p) => (p.g.visible = false)); MEFULL.g.visible = false; const h = HRS(t), ws = WS(t), D = depthAt(h);
  // Passanten an den Fassaden (nur am ersten Tag; im Zeitraffer flitzen sie)
  if (h < 16) for (const p of WALKERS) { resetP(p); let x, z, ry; const Lp = 110, q = ((p.dir * 1.2 * ws + 1000 * Lp) % Lp); if (p.row) { x = p.x0; z = -60 + (p.dir > 0 ? q : Lp - q); ry = p.dir > 0 ? 0 : Math.PI; } else { x = -46 + (p.dir > 0 ? q * 0.6 : (Lp - q) * 0.6); z = p.z0; ry = p.dir > 0 ? Math.PI / 2 : -Math.PI / 2; } place(p, x, 0, z, ry); p.g.position.y += walkP(p, ws); }
  // Menge
  CROWD.forEach((p, k) => { resetP(p);
    if (t < T.s3 - 0.7 && h < 16 && !sceneIn(s, "alarm", "kumpel")) { // läuft kreuz und quer über den Platz
      const A = [-30 + rnd(k, 601) * 40, -40 + rnd(k, 602) * 70], B = [-30 + rnd(k, 603) * 40, -40 + rnd(k, 604) * 70], len = Math.hypot(B[0] - A[0], B[1] - A[1]); if (Math.hypot(A[0] - 5, A[1] - 9) < 6 || Math.hypot(B[0] - 5, B[1] - 9) < 6) return; const ph = (ws * 1.3 / len + rnd(k, 605)) % 2, u = ph < 1 ? ph : 2 - ph, q = [lerp(A[0], B[0], u), lerp(A[1], B[1], u)];
      place(p, q[0], 0, q[1], ph < 1 ? faceTo(A, B) : faceTo(B, A)); p.g.position.y += walkP(p, ws); return; }
    if (sceneIn(s, "rush", "spati")) { // stürmen den Späti
      const S0 = [-8 + rnd(k, 611) * 14, 10 + rnd(k, 612) * 22], side = k % 2 ? 1 : -1, R = [12.6 - rnd(k, 613) * 2.2 - (k % 4) * 0.4, 22 + side * (1.25 + rnd(k, 614) * 1.6)], ta = T.s3 - 0.6, tb = T.sturm + 0.4 + rnd(k, 615) * 0.9, u = clamp((t - ta) / (tb - ta));
      if (s.n === "spati") { if (side < 0) { R[0] = 13.3 - rnd(k, 616) * 0.7; R[1] = 19.5 - rnd(k, 617) * 0.9; } else R[1] = Math.max(R[1], 23.5); }
      const q = [lerp(S0[0], R[0], eio(u)), lerp(S0[1], R[1], eio(u))]; place(p, q[0] + (u >= 1 ? 0.1 * Math.sin(t * 5 + k) : 0), 0, q[1], u < 1 ? faceTo(S0, R) : faceTo(R, [14.4, 22]) + 0.15 * Math.sin(t * 3 + k));
      if (u < 1) { p.g.position.y += runP(p, t); panic(p, t); p.arms.forEach((a) => (a.rotation.x = -1.2 + Math.sin(t * 11 + k) * 0.5)); } else grabA(p, t); return; }
    if (sceneIn(s, "camp", "grab", "gclose", "yank") && k < 2) { const c = k ? CAMP.c2 : CAMP.c1; place(p, c[0], 0, c[1], faceTo(c, FB)); if (t < GRAB() + 0.2) { warmHands(p, t); shiver(p, t); } else { p.g.rotation.y = faceTo(c, [G1[0], G1[1]]); panic(p, t); } return; }
    if (s.n === "spree" && k >= 2 && k < 6) { const x = [57.2, 59.4, 62.4, 64.6][k - 2], z0 = [13, 7, 16, 9][k - 2], dir = k % 2 ? -1 : 1, z = z0 + dir * 1.0 * (t - s.a); place(p, x, -1.15, z, dir > 0 ? 0 : Math.PI); p.g.position.y += walkP(p, t, 5, 0.35); p.arms.forEach((a, i) => (a.rotation.z = (i ? 1 : -1) * 0.35)); return; }
    if (s.n === "ubahn" && k < 12) { const lane = (k % 3) - 1, d0 = 1.2 + k * 0.95, sp = 1.25, x = UBP[0] + 1.6 + d0 - sp * (t - s.a + 0.6), z = UBP[1] + lane * 0.9 + 0.2 * Math.sin(k); if (x < UBP[0] - 0.6) return; place(p, x, -0.12, z, -Math.PI / 2); p.g.position.y += walkP(p, t * 0.9 + k, 6, 0.4); shiver(p, t); p.arms[0].rotation.x = p.arms[1].rotation.x = -0.6; return; }
  });
  // Kumpel
  { const p = KUMPEL; resetP(p);
    if (h < 16 && t < T.s3) { const q = [7.3, 11.3]; place(p, q[0], 0, q[1], -2.6); if (s.n === "kumpel" || (t > T.x1 - 0.3 && t < T.n1)) { p.arms[0].rotation.set(-2.4 + 0.25 * Math.sin(t * 9), 0, -0.7); p.arms[1].rotation.set(-2.4 - 0.25 * Math.sin(t * 9), 0, 0.7); p.head.rotation.x = -0.45; p.g.rotation.y = 0.35 + 0.3 * Math.sin(t * 1.6); p.mouth.scale.y = talkM(t, T.x1, T.n1 - 0.1, 3.4) * 1.3; } else { p.head.rotation.x = -0.25 * ramp(t, T.aber, T.dunkel); p.arms[0].rotation.x = -0.15; if (inZR(t)) p.g.rotation.y = -2.6 + 1.2 * Math.sin(ws * 0.4); } }
    else if (sceneIn(s, "camp", "grab", "gclose", "yank", "slip")) { place(p, CAMP.ku[0], 0, CAMP.ku[1], faceTo(CAMP.ku, FB)); if (t < GRAB() + 0.2) { warmHands(p, t); shiver(p, t); } else { p.g.rotation.y = faceTo(CAMP.ku, G1); panic(p, t); if (t > HIT()) { p.arms.forEach((a, k) => { a.rotation.x = -2.8 + 0.2 * Math.sin(t * 9 + k); }); p.mouth.scale.y = 2.6; } } }
    else if (s.n === "ubahn") { const x = UBP[0] + 1.6 + 0.5 - 1.25 * (t - s.a + 0.6) + 2.6; if (x > UBP[0] - 0.6) { place(p, x, -0.12, UBP[1] - 1.2, -Math.PI / 2); p.g.position.y += walkP(p, t, 6, 0.4); } }
    else if (UNDER(s)) { place(p, 3.0, -100, -22.3, -Math.PI / 2 - 0.5); p.g.position.y += sitP(p); p.arms[0].rotation.set(-0.7, 0, 0.3); p.arms[1].rotation.set(-1.9 + 0.3 * Math.sin(t * 3), 0, -0.2); p.mouth.scale.y = 1.6 + Math.abs(Math.sin(t * 5)) * 0.8; } }
  // Günther
  { const p = THIEF, st = thiefState(t); resetP(p); CANE.visible = false; ICEB.visible = false;
    if (st && st.mode !== "hidden" && !UNDER(s) && s.n !== "news") { place(p, st.p[0], st.p[1], st.p[2], st.yaw); const m = st.mode;
      if (m === "sneak") { p.g.position.y += walkP(p, t, 7, 0.3) - 0.12; p.legs.forEach((l) => { l.rotation.x -= 0.5; l.knee.rotation.x += 0.7; }); p.g.rotation.x = 0.35; p.arms.forEach((a, k) => (a.rotation.set(-0.6, 0, (k ? -1 : 1) * 0.2))); p.head.rotation.x = -0.3; }
      else if (m === "reach" || m === "lift") { const e = m === "lift" ? eout(ramp(t, GRAB(), GRAB() + 0.3)) : 0; p.g.rotation.x = 0.6 * (1 - e); p.legs.forEach((l) => { l.rotation.x = -0.6 * (1 - e); l.knee.rotation.x = 0.9 * (1 - e); }); p.g.position.y -= 0.2 * (1 - e); p.arms.forEach((a, k) => a.rotation.set(-1.4 + 0.35 * e, 0, (k ? -1 : 1) * 0.28)); p.mouth.scale.y = 1.8; }
      else if (m === "run") { p.g.position.y += runP(p, t); carryA(p); p.mouth.scale.y = 2.4; }
      else if (m === "hold") { carryA(p); p.arms.forEach((a) => (a.rotation.x = -0.55 + 0.08 * Math.sin(t * 7))); p.mouth.scale.y = t > T.d1 && t < T.s6 ? talkM(t, T.d1, T.s6 - 0.1, 3.2) * 1.3 : 2.0; p.head.rotation.x = -0.1; p.g.rotation.x = -0.08 + 0.05 * Math.sin(t * 6); p.legs[0].rotation.x = 0.15; p.legs[1].rotation.x = -0.25; if (t > T.d1 && t < T.s6) p.head.rotation.y = 0.15 * Math.sin(t * 5); }
      else if (m === "fall") { const u = eio(st.u); p.g.rotation.x = -1.45 * u; p.legs[0].rotation.x = -1.7 * u; p.legs[1].rotation.x = -1.2 * u; flail(p, t, 1.4); p.eyes.forEach((e) => (e.scale.y = 1.4)); p.mouth.scale.y = 3.4; }
      else if (m === "slide") { p.g.rotation.x = -1.45; p.legs[0].rotation.x = -0.4 + 0.3 * Math.sin(t * 14); p.legs[1].rotation.x = -0.2 - 0.3 * Math.sin(t * 14); p.arms[0].rotation.set(-2.9 + 0.3 * Math.sin(t * 12), 0, -0.4); p.arms[1].rotation.set(-2.9 - 0.3 * Math.sin(t * 12), 0, 0.4); p.mouth.scale.y = 3.6; p.g.position.y += 0.18; }
      else if (m === "stuck") { p.head.rotation.z = 0.25 * Math.sin(t * 4); p.mouth.scale.y = 2.2; p.eyes.forEach((e) => (e.scale.y = 0.35)); p.arms.forEach((a, k) => a.rotation.set(0, 0, (k ? -1 : 1) * 0.1)); }
      else if (m === "frozen") { ICEB.visible = true; const hp = headPos(p); ICEB.position.set(hp.x, hp.y - 0.28, hp.z); ICEB.scale.set(1.2, 1.6, 1.2); ICEB.rotation.set(0, st.yaw + 0.3, 0); p.mouth.scale.y = 2.8; p.head.rotation.x = -0.15; const bl = t > T.eisb + 0.1 && t < T.eisb + 0.28; p.eyes.forEach((e) => (e.scale.y = bl ? 0.1 : 1.3)); } } }
  { const d = t - POP(), on = THIEF.g.visible && d > 0.1 && d < 2.6 && s.n === "poof"; STARS.forEach((st, k) => { st.visible = on; if (!on) return; const hh = headPos(THIEF), a = t * 7 + k * Math.PI * 2 / STARS.length; st.position.set(hh.x + Math.cos(a) * 0.32, hh.y + 0.42 + 0.04 * Math.sin(a * 2), hh.z + Math.sin(a) * 0.32); st.rotation.set(t * 5, t * 3 + k, 0); st.scale.setScalar(0.07 * (1 - ramp(d, 2.2, 2.6))); }); }
  // Du
  const M = MEFULL; resetP(M);
  if (h < 16 && t < T.s3 && !sceneIn(s, "news")) { place(M, MEB_P[0], SEATY, MEB_P[1] + 0.05, 0.15); M.g.position.y += sitP(M); M.arms.forEach((a, k) => a.rotation.set(-0.95, 0, (k ? -1 : 1) * 0.22)); M.head.rotation.x = s.n === "alarm" || t < T.aber ? 0.42 : -0.55 * eio(ramp(t, T.aber, T.aber + 0.6)); if (inZR(t)) { M.head.rotation.y = 0.5 * Math.sin(ws * 0.35); M.head.rotation.x = -0.3; } if (s.n === "kumpel") { M.head.rotation.y = 0.7; M.head.rotation.x = -0.1; } }
  else if (sceneIn(s, "camp", "grab", "gclose", "yank", "slip")) { const yk = YANK(), w = eio(ramp(t, T.d1 + 0.4, T.s6)), q = [lerp(CAMP.me[0], ME2[0], w), lerp(CAMP.me[1], ME2[1], w)]; place(M, q[0], 0, q[1], t < GRAB() + 0.2 ? faceTo(q, FB) : faceTo(q, G1)); if (w > 0 && w < 1) M.g.position.y += walkP(M, t, 7, 0.35);
    if (t < GRAB() + 0.2) { warmHands(M, t); shiver(M, t); } else if (t < T.kabel - 0.1) { M.arms[0].rotation.set(-1.2, 0, 0.3); M.arms[1].rotation.set(-0.4, 0, -0.2); M.mouth.scale.y = 2.0; M.head.rotation.x = -0.05; }
    else { const g = eout(ramp(t, T.kabel - 0.1, T.kabel + 0.15)), y2 = eout(ramp(t, yk - 0.1, yk + 0.12)) * (1 - 0.6 * ramp(t, yk + 0.4, yk + 1.2)); M.arms.forEach((a, k) => a.rotation.set(lerp(-0.4, -1.25, g) + 0.55 * y2, 0, (k ? -1 : 1) * 0.12)); M.g.rotation.x = -0.32 * y2; M.legs[0].rotation.x = 0.45 * y2; M.legs[1].rotation.x = -0.2 * y2; M.mouth.scale.y = 1.6 + 1.6 * y2; } }
  else if (s.n === "breath") { place(M, ME3[0], -0.08, ME3[1], -Math.PI / 2); M.arms.forEach((a, k) => a.rotation.set(-0.35, 0, (k ? -1 : 1) * 0.5)); shiver(M, t); M.mouth.scale.y = t > T.atem - 0.3 && t < T.gefr + 0.6 ? 2.6 : 1.2; M.head.rotation.x = -0.05; }
  else if (s.n === "ubahn") { const x = UBP[0] + 1.6 + 1.1 - 1.25 * (t - s.a + 0.6) + 1.2; if (x > UBP[0] - 0.6) { place(M, x, -0.12, UBP[1] + 1.1, -Math.PI / 2); M.g.position.y += walkP(M, t, 6, 0.4); } }
  else if (UNDER(s)) { place(M, 3.4, -100, -24.0, -Math.PI / 2 + 0.6); M.g.position.y += sitP(M); M.arms.forEach((a, k) => a.rotation.set(-0.9, 0, (k ? -1 : 1) * 0.3)); M.head.rotation.y = -0.3; }
  // U-Bahnhof
  PLATP.forEach((p) => { resetP(p); p.g.position.y = sitP(p); p.arms.forEach((a, k) => a.rotation.set(-0.8 + 0.1 * Math.sin(t * 1.5 + p.k + k), 0, (k ? -1 : 1) * 0.25)); p.head.rotation.y = 0.3 * Math.sin(t * 0.7 + p.k); if (p.k % 3 === 0) p.mouth.scale.y = 1.4 + Math.abs(Math.sin(t * 6 + p.k)) * 0.9; });
}
// ---------- Welt-Update ----------
function updateWorld(t, s) { const h = HRS(t), ws = WS(t), zr = inZR(t);
  for (let i = 0; i < ROADV.length; i++) { const v = ROADV[i], tr = TRAILS[i], Lr = 200; let z = v.z + v.v * ws; z = -100 + (((z + 100) % Lr) + Lr) % Lr; const on = h < 16; v.g.visible = on && !zr; tr.visible = on && zr; v.g.position.set(v.x, 0, z); v.g.rotation.set(0, v.ry, 0); if (tr.visible) { tr.position.set(v.x, 0, z); tr.scale.set(1, 1, Math.abs(v.v) * 1.1); } }
  MEB.visible = h < 40; SNOWD.position.y = depthAt(h); SNOWD.visible = depthAt(h) > 0.01;
  SBERG.visible = h > 40; SBERG.scale.setScalar(clamp((h - 40) / 15)); ICICLES.visible = h > 100; ICICLES.scale.y = 1; FBAR.visible = h > 50; FLAMES.forEach((f, k) => { const a = k * 2.4, r = k < 3 ? 0.05 : 0.16, fl = 0.75 + 0.35 * noise(t * 8 + k * 3, 50 + k); f.position.set(Math.cos(a) * r, 0.95 + (k < 3 ? 0.25 : 0.18) * fl, Math.sin(a) * r); f.scale.set(k < 3 ? 0.13 : 0.18, (k < 3 ? 0.55 : 0.45) * fl, k < 3 ? 0.13 : 0.18); f.rotation.set(0.15 * noise(t * 5, k), 0, 0.15 * noise(t * 5, k + 9)); });
  GEN.visible = WLAMP.visible = h > 50 && h < 80; if (GEN.visible) { const g = genPos(t); GEN.position.set(g[0], g[1], g[2]); GEN.rotation.set(g[3], g[4], 0); }
  if (GEN.visible && sceneIn(s, "camp", "grab", "gclose", "yank", "slip")) { const ga = [GEN.position.x, GEN.position.y + 0.4, GEN.position.z]; if (t < T.kabel + 0.05) { WLAMP.updateWorldMatrix(true, true); cableSet(ga, [WLP[0], 0.05, WLP[1]], 0.35, GHOLD() ? clamp(Math.hypot(ga[0] - WLP[0], ga[2] - WLP[1]) / 7) : 0); } else { const hd = handW(MEFULL, 1, -0.62); cableSet(ga, hd, 0.4, t > YANK() - 0.1 && t < GENFLY()[1] ? 1 : 0); } CABLE.visible = true; } else if (CABLE) CABLE.visible = false;
  if (CLKR) CLKR.rotation.y = -h * Math.PI / 12;
  // Späti: Waren verschwinden, „AUSVERKAUFT“
  WARES.forEach((w) => { const tk = lerp(T.kerzen - 0.1, T.weg - 0.1, rnd(w.k, 621)); const d = t - tk; w.o.visible = d < 0.15 && h < 30; w.o.position.y = 1.1 + (d > 0 ? d * 3 : 0); w.o.scale.setScalar(d > 0 ? 1 - d / 0.15 : 1); });
  SOLD.visible = t > T.weg - 0.05 && h < 400; SOLD.scale.setScalar(t < T.weg + 0.25 ? back(clamp((t - T.weg + 0.05) / 0.3)) : 1); SOLD.rotation.z = t < T.weg + 0.6 ? 0.08 * Math.sin((t - T.weg) * 18) * (1 - ramp(t, T.weg, T.weg + 0.6)) : 0.04;
  // Handy (Wecker)
  PHONE.visible = (s.n === "alarm" || s.n === "dark" || s.n === "drone") && t < T.s2 + 0.2; if (PHONE.visible) { const a = handW(MEFULL, 0, -0.62), b = handW(MEFULL, 1, -0.62), hp = headPos(MEFULL); const p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.06, (a[2] + b[2]) / 2]; const vib = t > T.wecker - 0.2 && t < T.aber + 0.3 ? 0.012 : 0; PHONE.position.set(p[0] + noise(t * 60, 61) * vib, p[1], p[2] + noise(t * 60, 62) * vib); PHONE.lookAt(hp.x, hp.y, hp.z); PHONE.rotateZ(noise(t * 50, 63) * vib * 8); phoneDraw(0, Math.floor(t * 6) % 2); }
  FISH.forEach((f, k) => { const a = t * (0.35 + 0.1 * (k % 3)) * (k % 2 ? 1 : -1) + k * 0.8, R = 2.2 + (k % 4) * 0.8, c = [59.5 + (k % 3) - 1, 7 - (k % 4) * 2.5]; f.g.position.set(c[0] + Math.cos(a) * R * 0.6, -2.4 - (k % 3) * 0.6 + 0.1 * Math.sin(t * 2 + k), c[1] + Math.sin(a) * R); f.g.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a) * 0.6) * (k % 2 ? 1 : -1) + (k % 2 ? 0 : Math.PI); f.tail.rotation.y = 0.5 * Math.sin(t * 9 + k); f.g.visible = WET(s); });
  updPuffs(t, s); updFlakes(t, s);
  { const A = ANCHOR; resetP(A); A.arms.forEach((a, k) => { a.rotation.x = -0.75; a.rotation.z = (k ? -1 : 1) * 0.12; }); A.mouth.scale.y = talkM(t, T.n1 + 0.05, T.s3 - 0.15, 2.2); A.head.rotation.x = 0.05 * Math.sin(t * 2.2); A.head.rotation.y = 0.06 * Math.sin(t * 1.3); }
}
// ---------- Rendern ----------
let ready = false, pending = 0, HOOKF = 0, HOOKW = 0;
const HOOKC = [0.82, 1.64];
function hookMap(t) { if (t >= T.s1) return null; if (t < 0.82) return lerp(T.eisb - 0.7, T.eisb + 0.25, t / 0.82); if (t < 1.64) return lerp(SLIDE0() + 0.1, HIT() - 0.6, (t - 0.82) / 0.82); return lerp(T.s70 - 0.6, T.s70 + 0.4, (t - 1.64) / (T.s1 - 1.64)); }
const HOOKS = () => [[0, "eis", T.s10 + 0.4, T.s11], [0.82, "slip", T.sberg - 1.6, T.sberg], [1.64, "month", T.s8, T.atem]];
function renderAt(t) { const hm = hookMap(t); if (hm != null) { HOOKF = 1; HOOKW = Math.max(0, 1 - Math.min(...HOOKC.map((c) => Math.abs(t - c))) / 0.09) * 0.8; const H_ = HOOKS().filter((x) => t >= x[0]).pop(); renderCore(hm, { n: H_[1], a: H_[2], b: H_[3] }); HOOKF = 0; return; } renderCore(t); }
function renderCore(t, sOver) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; RED = 0;
  const s = sOver || sceneAt(t); updatePeople(t, s); updateWorld(t, s); setupCamera(t, s); lights(t, s); updatePeople(t, s); updateWorld(t, s); HANDS.visible = false; CAM.updateMatrixWorld(true);
  if (s.n === "news") { const sv = SNOWU.uSnow.value; NCAM.position.set(-26, 22, 40); NCAM.lookAt(8, 6, 2); R3.setRenderTarget(NRT); R3.render(SC, NCAM); R3.setRenderTarget(null); SNOWU.uSnow.value = sv; }
  const src = render3D(), warm = sceneIn(s, "camp", "grab", "gclose", "yank", "platform", "platform2", "ubahn") ? 1 : 0;
  composite(src, { tint: WET(s) ? "rgba(60,200,220,0.28)" : warm ? "rgba(255,190,130,0.16)" : "rgba(130,160,255,0.16)", vig: s.n === "eis" || s.n === "breath" ? 0.6 : 0.45, soft: 0.06, bloom: s.n === "news" ? 0.2 : 0.42, blur: 7, mid0: 0.22, mid1: 0.8, speed: inZR(t) ? 0.35 : 0 });
  screen();
  for (const [t0, k, d] of [[YANK(), 0.25, 0.15], [HIT(), 0.45, 0.25], [T.s1, 0.5, 0.2]]) if (t > t0 && t < t0 + d) WHITE = Math.max(WHITE, k * (1 - (t - t0) / d));
  if (!HOOKF) for (const c of CUTS()) if (Math.abs(t - c) < 0.07) BLACK = Math.max(BLACK, 0.5 * (1 - Math.abs(t - c) / 0.07));
  if (HOOKF) WHITE = Math.max(WHITE, HOOKW);
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  // Frost-Rand bei großer Kälte
  { const fr = UNDER(s) || WET(s) || s.n === "news" ? 0 : clamp((HRS(t) - 300) / 1100) * 0.55; if (fr > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, 520, W / 2, H / 2, 1200); g.addColorStop(0, "rgba(210,235,255,0)"); g.addColorStop(1, `rgba(210,235,255,${fr})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); } }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  if (!HOOKF) hud(t, s);
  if (THIEF.g.visible || s.n === "poof") for (const [hh, w, c] of [[YANK(), "RUCK!", "#ffe11a"], [HIT(), "PLUMPS!", "#6ad0ff"]]) if (t > hh - 0.01 && t < hh + 0.55 && (w !== "PLUMPS!" || s.n === "poof")) comicBurst(t - hh, w, c, w === "PLUMPS!" ? { pos: V3(SB[0], 2.2, SB[1]) } : THIEF);
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); try { await document.fonts.load('40px "Noto Color Emoji"', "🌙🌱🧊🌋❄️💡"); } catch (e) {} await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
// Comic-Treffer + Schwindel-Sterne
const STARS = []; { const g = new THREE.OctahedronGeometry(1, 0); for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(g, MATS("#ffd21a", { emissive: "#ffb400", emissiveIntensity: 0.9 })); m.visible = false; SC.add(m); STARS.push(m); } }
function comicBurst(d, word, col, P) { const h = (P.pos ? P.pos.clone() : headPos(P)).project(CAM); if (h.z > 1) return; const x = clamp((h.x * 0.5 + 0.5) * W, 300, W - 300), y = clamp((-h.y * 0.5 + 0.5) * H, 420, 900) - 60, sc = (d < 0.12 ? back(d / 0.12) : 1) * (1 + 0.08 * d) * (word.length > 5 ? 0.8 : 1);
  screen(); ctx.save(); ctx.globalAlpha = 1 - ramp(d, 0.4, 0.55); ctx.translate(x, y); ctx.rotate(word === "RUCK!" ? 0.18 : -0.15); ctx.scale(sc, sc);
  ctx.beginPath(); for (let k = 0; k < 28; k++) { const r = k % 2 ? 120 : 200 + 20 * Math.sin(k * 7.3), an = k / 28 * Math.PI * 2; ctx.lineTo(Math.cos(an) * r * (word.length > 5 ? 1.5 : 1.15), Math.sin(an) * r * 0.8); } ctx.closePath();
  ctx.fillStyle = "#fff"; ctx.strokeStyle = "#1a0f10"; ctx.lineWidth = 14; ctx.lineJoin = "round"; ctx.stroke(); ctx.fill();
  ctx.font = "900 118px Nunito"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 18; ctx.strokeText(word, 0, 6); ctx.fillStyle = col; ctx.fillText(word, 0, 6); ctx.restore(); }
