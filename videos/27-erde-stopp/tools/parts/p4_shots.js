// ===== Video 27: Was passiert, wenn die Erde aufhört, sich zu drehen? – Zeitraffer, Meer wandert zu den Polen, Günther im Schwan-Tretboot =====
let BLACK = 0, WHITE = 0, RED = 0;
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, -(tz - z));
const pitTo = (x, y, z, tx, ty, tz) => Math.atan2(ty - y, Math.hypot(tx - x, tz - z));
const L = (t, x, y, z, tx, ty, tz, fov) => [t, x, y, z, yawTo(x, z, tx, tz), pitTo(x, y, z, tx, ty, tz), fov];
const _v = V3(), _w = V3();
const headPos = (p) => p.head.getWorldPosition(_v.set(0, 0, 0)).clone();
const pl = (K, x) => { if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) return lerp(K[i - 1][1], K[i][1], (x - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };
const plE = (K, x) => { if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) return lerp(K[i - 1][1], K[i][1], eio((x - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
// ---------- Zeit ----------
const ZR = () => [[T.tag1 - 0.05, T.monat - 0.05], [T.monat + 0.1, T.mitter + 0.3], [T.flut + 0.05, T.jeden - 0.15], [T.jstill - 0.2, T.hell - 0.25], [T.hell - 0.25, T.hurri - 0.05]];
const inZR = (t) => ZR().some(([a, b]) => t > a && t < b);
// Kalender-Stunden seit Montag 0 Uhr
const HK = () => [[T.s1, 17.0], [T.tag1, 17.3], [T.monat - 0.05, 41.4], [T.monat, 740], [T.mitter, 744.0], [T.mitter + 0.3, 744.1], [T.x1, 747.0], [T.n1, 747.1], [T.meer, 747.2], [T.flut, 1440], [T.jeden - 0.15, 2160], [T.dach, 2162], [T.jahr, 2175], [T.jstill - 0.2, 2180], [T.hell - 0.25, 8766], [T.hurri, 9500], [T.ende, 9600]];
let _HK = null; const HRS = (t) => pl(_HK || (_HK = HK()), t);
// Sonnenstand (Sonnenzeit in Stunden, stetig)
const SK = () => [[T.s1, 17.6], [T.tag1, 17.9], [T.monat - 0.05, 41.85], [T.monat, 41.75], [T.mitter, 43.1], [T.x1 - 0.01, 43.15], [T.x1, 39.5], [T.n1, 39.6], [T.flut, 33.0], [T.jeden - 0.15, 37.5], [T.dach, 38.0], [T.jahr, 38.6], [T.hell - 0.25, 37.0], [T.hell + 0.4, 37.5], [T.hurri - 0.05, 47.0], [T.kont, 47.0], [T.berlin, 36.0], [T.s10, 36.0], [T.s10 + 0.01, 41.4], [T.ende, 41.7]];
let _SK = null; const SH = (t) => pl(_SK || (_SK = SK()), t);
const WS = (t) => t + 29 * ZR().reduce((s, [a, b]) => s + clamp(t - a, 0, b - a), 0);
const LAT = 52.5 * Math.PI / 180, DEC = 12 * Math.PI / 180;
function sunDir(sh) { const Hh = ((sh % 24) - 12) * Math.PI / 12; const up = Math.sin(LAT) * Math.sin(DEC) + Math.cos(LAT) * Math.cos(DEC) * Math.cos(Hh), east = -Math.cos(DEC) * Math.sin(Hh), north = Math.cos(LAT) * Math.sin(DEC) - Math.sin(LAT) * Math.cos(DEC) * Math.cos(Hh); return V3(east, up, -north).normalize(); }
// Tageslänge (für das HUD) in Stunden
const DLEN = (t) => pl([[0, 24], [T.tag1, 24], [T.minuten, 24.05], [T.monat, 24.05], [T.mitter, 48], [T.n1, 48], [T.h72, 72], [T.flut, 72], [T.jeden, 400], [T.jahr, 700], [T.jstill + 0.4, 8766], [1e9, 8766]], t);
// ---------- Orte ----------
const MEB_P = [5.6, 9.6], SEATY = 0.49;
const RB = (() => { const c = BLDS.filter((b) => b.z1 === 50 && b.h < 40); return c.sort((a, b) => Math.abs((a.x0 + a.x1) / 2 + 4) - Math.abs((b.x0 + b.x1) / 2 + 4))[0] || BLDS[0]; })();
const RX = (RB.x0 + RB.x1) / 2, RTOP = RB.h + 1.1, WLR = RB.h - 2.6;
const TWR = [FTC[0], FTC[1]];
const BP0 = [RX + 14, 38], BP1 = [RX + 1.0, 45.6];   // Boot kommt an
const P_DIR = (() => { const d = [TWR[0] - BP1[0], TWR[1] - BP1[1]], n = Math.hypot(d[0], d[1]); return [d[0] / n, d[1] / n]; })();
const P_HIT = [TWR[0] - P_DIR[0] * (FTR(WLR) + 1.9), TWR[1] - P_DIR[1] * (FTR(WLR) + 1.9)], P_ST = [P_HIT[0] - P_DIR[0] * 34, P_HIT[1] - P_DIR[1] * 34];
const HIT = () => T.knallt + 0.05;
function WL(t, s) { const n = s ? s.n : "";
  if (n === "top" || n === "end") return 222; if (n === "deep") return 30; if (n === "daynight") return 70;
  if (t < T.flut) return -9; if (t < T.jeden - 0.1) return plE([[T.flut, -0.6], [T.jeden - 0.1, 3.2]], t); if (t < T.dach) return pl([[T.jeden - 0.1, 3.2], [T.dach, 6.2]], t); return WLR; }
const GLOBES = ["globe1", "globe2", "globe3a", "globe3", "globe4", "hurri", "globe5"];
const isGlobe = (s) => GLOBES.includes(s.n);
// ---------- Szenen (Endzeit, Name) ----------
const SCN = () => [[T.tausend - 0.1, "drone"], [T.stopp, "globe1"], [T.ploetz + 0.35, "street"], [T.glueck - 0.1, "fly"], [T.tag1, "globe2"], [T.monat, "lapse1"], [T.x1, "sunset"], [T.n1, "kumpel"], [T.meer, "news"], [T.dreh - 0.1, "globe3a"], [T.flut, "globe3"], [T.jeden - 0.1, "flood1"], [T.dach, "flood2"], [T.boot - 0.1, "roofs"], [T.d1, "boat"], [T.crash, "gclose"], [T.knallt - 0.25, "pedal"], [T.jahr, "crash"], [T.hell - 0.25, "globe4"], [T.hurri, "daynight"], [T.kont, "hurri"], [T.berlin - 0.15, "globe5"], [T.s10, "deep"], [T.s11, "top"], [1e9, "end"]];
let _SCN = null; function sceneAt(t) { const S = _SCN || (_SCN = SCN()); for (let i = 0; i < S.length; i++) if (t < S[i][0]) return { n: S[i][1], a: i ? S[i - 1][0] : 0, b: S[i][0] }; }
const CUTS = () => (_SCN || (_SCN = SCN())).slice(0, -1).map((s) => s[0]);
const sceneIn = (s, ...n) => n.includes(s.n);
// ---------- Plötzlicher Stopp: alles fliegt nach Osten (+x) ----------
const FLY0 = () => T.ploetz + 0.45;
function flyOff(t, k, base) { const d = t - FLY0() - rnd(k, 901) * 0.25; if (d <= 0) return null; const a = 26 + rnd(k, 902) * 22; return { dx: 0.5 * a * d * d, dy: (3 + rnd(k, 903) * 5) * d - 4.9 * d * d * 0.35 + 0.5 * a * d * d * 0.12, rx: d * (3 + rnd(k, 904) * 5), rz: -d * (2 + rnd(k, 905) * 6) }; }
// ---------- Boot + Günther ----------
function boatState(t, s) { // {p:[x,z], yaw, mode}
  if (sceneIn(s, "top", "end")) return { p: [TWR[0] + 3.1, TWR[1] + 0.3], y: 241.05, yaw: 1.5, mode: "top" };
  if (t < T.boot - 0.3 || t > T.jahr + 0.2) return null;
  if (t < T.d1 - 0.1) { const u = eout(clamp((t - (T.boot - 0.3)) / (T.d1 - 0.1 - T.boot + 0.3))); return { p: [lerp(BP0[0], BP1[0], u), lerp(BP0[1], BP1[1], u)], yaw: Math.atan2(BP1[0] - BP0[0], BP1[1] - BP0[1]) * (1 - u) + (Math.PI * 1.05) * u, mode: "pedal", sp: 1 - u }; }
  if (t < T.crash) return { p: [BP1[0] + 0.15 * Math.sin(t * 1.3), BP1[1]], yaw: Math.PI * 1.05 + 0.08 * Math.sin(t * 1.1), mode: "shout" };
  const ps = T.crash + 0.15, yaw = Math.atan2(P_DIR[0], P_DIR[1]);
  if (t < ps) return { p: BP1, yaw: lerp(Math.PI * 1.05, yaw + 2 * Math.PI * 0, clamp((t - T.crash) / 0.15)), mode: "pedal", sp: 1.4 };
  if (t < HIT()) { const u = (t - ps) / (HIT() - ps), q = [lerp(P_ST[0], P_HIT[0], u), lerp(P_ST[1], P_HIT[1], u)]; return { p: q, yaw, mode: "pedal", sp: 2.6 }; }
  const d = t - HIT(), bk = 2.4 * (1 - Math.exp(-d * 5)); return { p: [P_HIT[0] - P_DIR[0] * bk, P_HIT[1] - P_DIR[1] * bk], yaw: yaw + 0.5 * (1 - Math.exp(-d * 3)) + 0.15 * Math.exp(-d * 2) * Math.sin(d * 20), mode: "hit", d }; }
// ---------- Kamera ----------
const GC = () => GLO.position;
function gcam(t, el, az, dist, fov, ty = 0) { dist *= 1.65; const g = GC(), c = Math.cos(el); return L(t, g.x + Math.sin(az) * c * dist, g.y + Math.sin(el) * dist, g.z + Math.cos(az) * c * dist, g.x, g.y + ty, g.z, fov); }
function camFor(s, t) {
  const u = eio(ramp(t, s.a, s.b)), lu = ramp(t, s.a, s.b);
  switch (s.n) {
    case "drone": return L(t, lerp(70, 40, u), lerp(70, 34, u), lerp(80, 52, u), FTC[0], lerp(120, 70, u), FTC[1], 56);
    case "globe1": return gcam(t, lerp(0.5, 0.62, u), lerp(-0.25, 0.1, u), lerp(150, 128, u), 46);
    case "street": return L(t, lerp(2.2, 2.7, u), 1.9, lerp(15.8, 15.2, u), 6.2, 1.0, 9.6, 54);
    case "fly": return L(t, lerp(-6, -2, u), lerp(7, 8.5, u), lerp(30, 32, u), lerp(8, 18, u), 1.6, 4, 64);
    case "globe2": return gcam(t, 0.55, 0.1, lerp(132, 120, u), 46);
    case "lapse1": return L(t, lerp(14, 16, lu), 2.4, lerp(-40, -38, lu), 8, 26, 60, 68);
    case "sunset": return L(t, lerp(40, 37, u), lerp(12, 12.5, u), lerp(-9, -10, u), -25, 24, -44, 62);
    case "kumpel": { const h = headPos(KUMPEL); return L(t, h.x + lerp(0.9, 0.6, u), h.y - lerp(0.45, 0.3, u), h.z + lerp(2.3, 1.7, u), h.x, h.y + 0.12, h.z, 50); }
    case "news": return L(t, lerp(0.4, 0.15, u), -200 + 1.38, lerp(3.0, 2.3, u), 0, -200 + 1.08, -0.8, 40);
    case "globe3a": return gcam(t, lerp(0.05, 0.1, u), lerp(0.5, 0.42, u), 135, 44);
    case "globe3": return gcam(t, lerp(0.12, 0.75, u), lerp(0.42, 0.15, u), lerp(138, 130, u), 46);
    case "flood1": return L(t, lerp(42, 36, lu), lerp(30, 27, lu), lerp(34, 30, lu), -6, 2, -14, 60);
    case "flood2": return L(t, lerp(14.5, 13.0, u), 6.6, lerp(-0.5, -2.5, u), 4, 4.2, -14, 60);
    case "roofs": return L(t, RX + lerp(-6, -3, u), WLR + 1.7, lerp(34, 37, u), RX, RTOP + 1.6, 50, 58);
    case "boat": { const b = boatState(t, s), q = b ? b.p : BP1; return L(t, RX + 9, WLR + 4.5, 33, q[0] - 1, WLR + 1.8, q[1] + 1, 54); }
    case "gclose": { const h = headPos(THIEF); return L(t, h.x + lerp(1.6, 1.2, u), h.y + 0.25, h.z - lerp(3.0, 2.4, u), h.x, h.y + 0.35, h.z, 50); }
    case "pedal": { const b = boatState(t, s), q = b ? b.p : P_ST, sd = [-P_DIR[1], P_DIR[0]]; return L(t, q[0] - P_DIR[0] * 4.5 + sd[0] * 3.2, WLR + 2.4, q[1] - P_DIR[1] * 4.5 + sd[1] * 3.2, q[0] + P_DIR[0] * 6, WLR + 1.2, q[1] + P_DIR[1] * 6, 58); }
    case "crash": { const sd = [-P_DIR[1], P_DIR[0]], c = [P_HIT[0] - P_DIR[0] * 3, P_HIT[1] - P_DIR[1] * 3], tg = [P_HIT[0] + P_DIR[0] * 1.5, P_HIT[1] + P_DIR[1] * 1.5]; return L(t, c[0] + sd[0] * lerp(7.5, 6.5, u), WLR + lerp(2.4, 2.8, u), c[1] + sd[1] * lerp(7.5, 6.5, u), tg[0], WLR + 1.8, tg[1], 56); }
    case "globe4": return gcam(t, 0.45, lerp(-0.15, 0.15, u), lerp(175, 165, u), 50);
    case "daynight": return L(t, lerp(70, 60, u), lerp(96, 92, u), lerp(110, 100, u), FTC[0], 120, FTC[1], 60);
    case "hurri": return gcam(t, 0.38, lerp(0.05, -0.05, u), lerp(92, 80, u), 42);
    case "globe5": return gcam(t, lerp(0.0, 0.92, u), lerp(-0.4, 0.0, u), lerp(140, 92, u * u), lerp(48, 40, u));
    case "deep": return L(t, lerp(14, 12, u), lerp(8, 7, u), lerp(10, 6, lu), 3.5, 2.2, -10, 64);
    case "top": { const c = [TWR[0] + 3.1, 241.6, TWR[1] + 0.3]; return L(t, c[0] + lerp(2.2, 1.4, u), 241.25, c[2] + lerp(6.2, 4.6, u), c[0] - 0.2, c[1] + 1.0, c[2], 52); }
    case "end": { const w = eio(ramp(t, s.a, T.ende)), c = [TWR[0] + 3.1, 241.6, TWR[1] + 0.3]; return L(t, c[0] + lerp(1.4, 14, w), lerp(241.25, 250, w), c[2] + lerp(4.6, 60, w), c[0] - 0.2, c[1] + lerp(1.0, 4, w), c[2], lerp(52, 58, w)); }
  }
  return L(t, 10, 5, 20, 0, 0, 0, 60); }
function shakeAmp(t) { let a = 0; for (const [t0, k, d] of [[HIT(), 2.2, 0.6], [FLY0(), 1.2, 1.4]]) if (t > t0 && t < t0 + d) a += k * (1 - (t - t0) / d) ** 2; return a; }
function setupCamera(t, s) { const [, x, y, z, yaw, pitch, fov, roll = 0] = camFor(s, t), a = shakeAmp(t);
  CAM.position.set(x + noise(t * 28, 1) * 0.04 * a, y + noise(t * 28, 2) * 0.04 * a, z); CAM.fov = fov; CAM.near = isGlobe(s) ? 1 : 0.1; CAM.far = 20000; CAM.updateProjectionMatrix(); CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch + noise(t * 24, 3) * 0.02 * a, -yaw + noise(t * 24, 4) * 0.02 * a, roll + Math.sin(t * 0.45) * 0.006 + noise(t * 20, 5) * 0.03 * a); CAM.updateMatrixWorld(true); }
// ---------- Licht + Himmel ----------
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
const mixC = (c, a, b, k) => c.set(a).lerp(_c2.set(b), clamp(k));
function focusOf(t, s) { switch (s.n) { case "drone": case "lapse1": return V3(0, 0, 0); case "street": case "kumpel": case "fly": return V3(5.6, 0, 9.6); case "sunset": return V3(CLK[0], 0, CLK[1]); case "flood1": case "flood2": return V3(4, 0, -8); case "roofs": case "boat": case "gclose": return V3(RX, WLR, 47); case "pedal": case "crash": return V3(P_HIT[0], WLR, P_HIT[1]); case "news": return V3(0, -200, 0); case "deep": return V3(4, 0, -6); case "top": case "end": return V3(TWR[0], 241, TWR[1]); case "daynight": return V3(FTC[0], 60, FTC[1]); } return V3(0, 0, 0); }
function lights(t, s) {
  const glob = isGlobe(s), sd = sunDir(SH(t)), e = sd.y, day = clamp((e + 0.05) / 0.3), gold = clamp(1 - Math.abs(e - 0.06) / 0.16), night = clamp(-e / 0.12);
  const wl = WL(t, s), deep = s.n === "deep";
  SKY.visible = !glob; CITY.visible = !glob; GBIG.visible = !glob; CLOUDS.forEach((c) => (c.visible = !glob && !deep)); GLO.visible = glob; SUNSP.visible = !glob && e > -0.05 && !deep; SUNSP2.visible = glob && s.n === "globe4";
  // Himmel
  mixC(skyU.top.value, "#02050e", "#2f6ec0", day); skyU.top.value.lerp(_c1.set("#3a4a8a"), gold * 0.5);
  mixC(skyU.hor.value, "#121a36", "#cfe2f2", day); skyU.hor.value.lerp(_c1.set("#ffa060"), gold * 0.75);
  skyU.sunD.value.copy(sd); skyU.sunK.value = clamp(e * 8 + 0.6); skyU.dark.value = 0;
  STARM.forEach((m, k) => (m.opacity = glob ? (k ? 0.5 : 1) : clamp(night * 1.2) * (k ? 0.55 : 1))); STARF.visible = glob || night > 0.02; STARF.quaternion.setFromAxisAngle(POLE, -SH(t) * Math.PI / 12);
  SUNSP.position.copy(CAM.position).addScaledVector(sd, 5000); SUNSP.material.opacity = clamp((e + 0.05) * 10);
  CLOUDS.forEach((c) => { c.material.color.set("#ffffff").lerp(_c1.set("#ffb080"), gold * 0.7).lerp(_c2.set("#20263a"), night); });
  // Nebel
  FOG.color.copy(skyU.hor.value); FOG.near = 80; FOG.far = 900; if (s.n === "daynight" || s.n === "top" || s.n === "end") { FOG.near = 300; FOG.far = 3200; } if (s.n === "drone" || s.n === "flood1") FOG.far = 1300;
  if (deep) { FOG.color.set("#0e5a70"); FOG.near = 2; FOG.far = 46; }
  SC.fog = glob ? null : FOG; GBM.color.copy(FOG.color);
  // Licht
  HEMI.color.set("#c8daff").lerp(_c1.set("#ffd0b0"), gold * 0.5); HEMI.groundColor.set("#6a5a4a"); HEMI.intensity = glob ? 0.15 : lerp(0.22, 1.0, day) + 0.15 * gold;
  SUNL.color.set("#fff2dc").lerp(_c1.set("#ffa050"), gold); SUNL.intensity = glob ? 0 : 3.0 * day; R3.toneMappingExposure = glob ? 1.0 : lerp(1.1, 0.95, day);
  if (deep) { HEMI.color.set("#8ae8ff"); HEMI.groundColor.set("#0a3040"); HEMI.intensity = 1.1; SUNL.intensity = 0.8; SUNL.color.set("#bff4ff"); }
  if (s.n === "news") { HEMI.intensity = 0.6; SUNL.intensity = 0.6; }
  const F = focusOf(t, s), r = sceneIn(s, "drone", "flood1", "lapse1", "daynight") ? 60 : 26; Object.assign(SUNL.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 20, far: 300 }); SUNL.shadow.camera.updateProjectionMatrix();
  const sl = e > 0.03 ? sd : V3(sd.x, 0.03, sd.z).normalize(); SUNL.position.set(F.x + sl.x * 120, F.y + sl.y * 120, F.z + sl.z * 120); SUNL.target.position.copy(F);
  FACMS.forEach((m) => (m.emissiveIntensity = 0.95 * night)); BGM.forEach((m) => (m.emissiveIntensity = 0.95 * night)); SHOPMS.forEach((m) => (m.emissiveIntensity = 0.2 + 0.6 * night)); LAMPS.forEach((l) => (l.material.emissiveIntensity = 2.4 * night));
  if (CLKR) CLKR.rotation.y = -HRS(t) * Math.PI / 12;
  // Flut
  FLOOD.visible = wl > -5 && !glob; FLOOD.position.y = wl; FLOODU.visible = deep; FLOODU.position.y = wl - 0.02; RIPT.offset.set(t * 0.004, t * 0.006);
  FLOODM.color.set("#ffffff").lerp(_c1.set("#ffd8b0"), gold * 0.6).lerp(_c2.set("#2a3450"), night * 0.8); FLOODM.opacity = wl > 100 ? 0.97 : 0.9;
  WATER.visible = !glob && wl < -1;
  UWL.intensity = deep ? 30 : 0; UWL.position.set(CAM.position.x, wl - 3, CAM.position.z);
  RAYS.forEach((m, k) => { m.visible = deep; if (!deep) return; m.position.set(-4 + k * 1.7 + 2 * Math.sin(k * 3.1), wl - 18, -14 + (k % 5) * 3.5); m.rotation.set(0.25 * Math.sin(k), 0.8 + 0.3 * Math.sin(k * 2), 0.18); m.material.opacity = 0.35 + 0.25 * Math.sin(t * 1.5 + k * 1.7); });
  // Globus
  if (glob) globeUpdate(t, s); }
// ---------- Globus ----------
const B_LON = 13.4 * Math.PI / 180, FACE = (lonRad) => -(Math.PI / 2 + lonRad);
let GSPIN = 0;
function globeUpdate(t, s) { const g = GLO; let spin = 0, uf = 0, sy = 1, sun = V3(0.55, 0.35, 0.76).normalize(), amb = 0.14, arrows = 0, hur = 0;
  // Kamera schaut aus Richtung +z (az ≈ 0) → Berlin nach vorne drehen
  const base = FACE(B_LON);
  if (s.n === "globe1") { spin = base + (t - T.stopp) * 1.25; arrows = 1; sy = 0.9; }
  else if (s.n === "globe2") { const d = t - s.a, w0 = 1.25, k = 1.6; spin = base + (T.stopp - s.a) * -1.25 + 0; spin = base + (w0 / k) * (1 - Math.exp(-k * d)) - 0.55; arrows = Math.exp(-k * d); sy = lerp(0.9, 0.93, ramp(t, s.a, s.b)); }
  else if (s.n === "globe3a") { spin = base - 1.6 + (t - s.a) * 0.08; sy = 0.86; }
  else if (s.n === "globe3") { spin = base - 1.6 + (t - T.meer) * 0.08 + 1.2 * eio(ramp(t, T.aeq, T.polen + 0.3)); uf = eio(ramp(t, T.aeq - 0.2, T.polen + 0.25)); sy = lerp(0.86, 1, eio(ramp(t, T.dreh, T.aeq + 0.6))); }
  else if (s.n === "globe4") { spin = base; uf = 1; const a = lerp(-0.3, Math.PI * 1.05, eio(ramp(t, T.jstill - 0.2, T.hell - 0.3))); sun = V3(Math.sin(a), 0.25, Math.cos(a)).normalize(); amb = 0.08; }
  else if (s.n === "hurri") { spin = FACE(-62 * Math.PI / 180); hur = 1; sun = V3(0.85, 0.45, 0.28).normalize(); }
  else if (s.n === "globe5") { spin = base + lerp(1.4, 0, eio(ramp(t, s.a, s.b - 0.2))); uf = 1; }
  GLOBE.rotation.set(0, spin, 0); GLOBE.scale.set(1, sy, 1); GLOU.uF.value = uf; GLOU.uSun.value.copy(sun); GLOU.uAmb.value = amb;
  SPIN.visible = arrows > 0.03; SPIN.rotation.y = spin * 1.0; SPIN.children.forEach((c) => (c.material.opacity = 0.95 * clamp(arrows * 1.4)));
  SUNSP2.position.copy(GLO.position).addScaledVector(sun, 2600); SUNSP2.material.opacity = 1;
  const hg = GLO.userData.hurG; hg.visible = false; if (hur) { const k = T.hurr + 0.95, f = 1 - eio(ramp(t, k, k + 1.2)); HURR.rotation.z = t < k ? t * 2.4 : k * 2.4 + (1 - Math.exp(-(t - k) * 1.5)) * 1.2; HURR.material.opacity = f; HURR.scale.setScalar(24 * (1 + 0.6 * (1 - f))); }
  BPIN.visible = !sceneIn(s, "hurri", "globe3a"); BPIN.scale.setScalar(1 + 0.25 * Math.abs(Math.sin(t * 5))); }
// 2D-Beschriftungen am Globus
function proj(v) { const p = v.clone().project(CAM); return p.z > 1 ? null : [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H]; }
function tag2d(x, y, str, col, sz = 46, bg = "#0c1420E0") { ctx.save(); ctx.font = `900 ${sz}px Nunito`; const w = ctx.measureText(str).width + 44; rrect(x - w / 2, y - sz * 0.75, w, sz * 1.5, 20, bg, { lw: 5, stroke: col }); text(str, x, y + 2, sz, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
function globeLabels(t, s) { if (!isGlobe(s)) return; GLOBE.updateMatrixWorld(true);
  const bp = BPIN.getWorldPosition(_w.set(0, 0, 0)).clone(), toCam = CAM.position.clone().sub(GLO.position).normalize(), front = bp.clone().sub(GLO.position).normalize().dot(toCam) > 0.15;
  const q = proj(bp); const a = (t0) => back(clamp((t - t0) / 0.3));
  if (q && front && BPIN.visible) { const k = s.n === "globe1" ? a(s.a + 0.3) : s.n === "globe5" ? a(T.berlin - 1.2) : s.n === "globe4" ? 1 : a(s.a + 0.2); if (k > 0.01) { ctx.save(); screen(); ctx.translate(q[0], q[1] - 70); ctx.scale(k, k); tag2d(0, 0, "BERLIN", "#ff5a4a", 40); ctx.restore(); } }
  if (s.n === "globe1") { const k = a(T.tausend); if (k > 0.01 && q) { ctx.save(); screen(); ctx.translate(540, 1150); ctx.scale(k, k); tag2d(0, 0, "≈ 1.000 km/h", "#ffd21a", 76); ctx.restore(); } }
  if (s.n === "globe2") { const k = a(s.a + 0.1); ctx.save(); screen(); ctx.translate(540, 1150); ctx.scale(k, k); tag2d(0, 0, "🐢 BREMST AB", "#9fd8ff", 66); ctx.restore(); }
  if (s.n === "globe3a" || (s.n === "globe3" && t < T.aeq + 0.8)) { const eq = proj(GLO.position.clone().add(V3(Math.sin(0.42) * 0 + 0, 0, 0)).add(CAM.getWorldDirection(_v).clone().cross(V3(0, 1, 0)).normalize().multiplyScalar(GR * 1.02))); const o = 1 - ramp(t, T.aeq + 0.4, T.aeq + 0.8); if (eq) { ctx.save(); screen(); ctx.globalAlpha = o; ctx.strokeStyle = "#ffd21a"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(eq[0] - 6, eq[1]); ctx.lineTo(eq[0] + 70, eq[1]); ctx.stroke(); ctx.restore(); ctx.save(); ctx.globalAlpha = o; const k = a(T.dreh - 0.05); ctx.translate(Math.min(eq[0] + 10, 860), eq[1] + 110); ctx.scale(k, k); tag2d(0, 0, "+21 km", "#ffd21a", 56); ctx.restore(); } }
  if (s.n === "hurri") { const hg = GLO.userData.hurG; hg.updateMatrixWorld(true); const hp = proj(hg.getWorldPosition(_v.set(0, 0, 0)).clone()); const k = T.hurr + 0.95, f = 1 - eio(ramp(t, k, k + 1.2)), rot = t < k ? t * 2.6 : k * 2.6 + (1 - Math.exp(-(t - k) * 1.5)) * 1.2;
    if (hp && f > 0.01) { screen(); ctx.save(); ctx.translate(hp[0], hp[1]); ctx.scale(1 + 0.5 * (1 - f), (1 + 0.5 * (1 - f)) * 0.8); ctx.rotate(-rot); ctx.globalAlpha = f; ctx.lineCap = "round"; for (const [lw, col] of [[34, "rgba(30,60,120,0.35)"], [22, "rgba(255,255,255,0.95)"]]) for (let k2 = 0; k2 < 3; k2++) { ctx.save(); ctx.rotate(k2 * 2.094); ctx.beginPath(); for (let an = 0; an < 6.5; an += 0.05) { const r = 14 + an * 26 * (1 + 0.8 * (1 - f)); ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.strokeStyle = col; ctx.lineWidth = lw * (0.5 + 0.5 * f); ctx.stroke(); ctx.restore(); } ctx.fillStyle = "#1a3a7a"; ctx.beginPath(); ctx.arc(0, 0, 14, 0, 7); ctx.fill(); ctx.restore();
      if (t > k + 0.2) { ctx.save(); screen(); const kk = back(clamp((t - k - 0.2) / 0.3)); ctx.translate(540, 1150); ctx.scale(kk, kk); tag2d(0, 0, "KEINE HURRIKANS MEHR", "#9fd8ff", 56); ctx.restore(); } } }
  if (s.n === "globe4") { const k = a(T.jstill); ctx.save(); screen(); ctx.translate(540, 1150); ctx.scale(k, k); tag2d(0, 0, "1 TAG = 1 JAHR", "#ffd21a", 70); ctx.restore(); }
  if (s.n === "globe3" && t > T.polen - 0.6) { const k = a(T.polen - 0.6); ctx.save(); screen(); ctx.translate(540, 1150); ctx.scale(k, k); tag2d(0, 0, "🌊 MEER → POLE", "#6ad0ff", 62); ctx.restore(); }
  if (s.n === "globe5" && t < T.berlin - 0.9) { const k = a(T.kontinent - 0.1); if (t > T.kontinent - 0.1) { ctx.save(); screen(); ctx.translate(540, 1150); ctx.scale(k, k); tag2d(0, 0, "NEUER KONTINENT", "#ffd27a", 62); ctx.restore(); } } }
// ---------- Partikel (Spritzer, Kielwasser) ----------
let _pj = 0;
function emit(t, E_) { const { p, t0, t1, rate, life, size, rise = 1.2, col = "#e8e4de", spread = 0.3, op = 0.75, key = 0, vel = [0, 0, 0] } = E_; const n0 = Math.max(0, Math.floor((t - life - t0) * rate)), n1 = Math.floor((Math.min(t, t1) - t0) * rate);
  for (let n = n0; n <= n1 && _pj < PUFFS.length; n++) { const ts = t0 + n / rate, d = t - ts; if (d < 0 || d > life) continue; const u = d / life, q = p(ts), s = PUFFS[_pj++]; s.visible = true; s.material.color.set(col); s.material.opacity = op * Math.sin(Math.PI * Math.min(1, u * 1.3 + 0.08));
    const a = rnd(n + key, 81) * 6.283, r = spread * rnd(n + key, 82); s.position.set(q[0] + Math.cos(a) * r + d * vel[0], q[1] + d * rise + d * vel[1] - (E_.grav ? 4.9 * d * d : 0), q[2] + Math.sin(a) * r + d * vel[2]); s.scale.setScalar(size * (0.6 + 0.9 * eout(u))); } }
function updPuffs(t, s) { _pj = 0; const wl = WL(t, s);
  const b = boatState(t, s); if (b && b.mode === "pedal" && TBOAT.visible) { const bk = [b.p[0] - Math.sin(b.yaw) * 1.6, wl + 0.15, b.p[1] - Math.cos(b.yaw) * 1.6]; emit(t, { p: (ts) => { const q = boatState(ts, s); return q ? [q.p[0] - Math.sin(q.yaw) * 1.6, wl + 0.15, q.p[1] - Math.cos(q.yaw) * 1.6] : bk; }, t0: T.boot - 0.3, t1: HIT(), rate: 18, life: 0.9, size: 0.5 + 0.3 * (b.sp || 0), rise: 0.6, col: "#ffffff", spread: 0.35, op: 0.85, key: 2000 }); }
  if (t > HIT() - 0.05 && t < HIT() + 1.6 && sceneIn(s, "crash")) emit(t, { p: () => [P_HIT[0] + P_DIR[0] * 1.3, wl + 0.4, P_HIT[1] + P_DIR[1] * 1.3], t0: HIT(), t1: HIT() + 0.2, rate: 60, life: 1.2, size: 0.8, rise: 5, col: "#ffffff", spread: 1.2, op: 0.95, key: 2100, grav: 1 });
  if (sceneIn(s, "flood1", "flood2")) for (let k = 0; k < 4; k++) emit(t, { p: () => [[4, 2, -14, 3.5][k] + 3 * Math.sin(k), wl + 0.1, [-8, 6, -10, -13][k]], t0: T.flut, t1: T.dach, rate: 6, life: 1.4, size: 0.9, rise: 0.4, col: "#ffffff", spread: 2.5, op: 0.7, key: 2200 + k * 50 });
  if (s.n === "deep") for (let k = 0; k < 10; k++) emit(t, { p: () => [-2 + k * 1.6, 1 + rnd(k, 931) * 4, -12 + rnd(k, 932) * 12], t0: s.a - 2, t1: s.b, rate: 2.5, life: 3.5, size: 0.12, rise: 2.2, col: "#e8fbff", spread: 0.3, op: 0.8, key: 2400 + k * 60 });
  for (; _pj < PUFFS.length; _pj++) PUFFS[_pj].visible = false; }
// ---------- Figuren ----------
const talkM = (t, a, b, k = 2.5) => (t > a && t < b ? 1 + Math.abs(Math.sin(t * 11)) * k : 1);
function resetP(p) { p.g.rotation.set(0, 0, 0); p.legs.forEach((l) => { l.rotation.set(0, 0, 0); if (l.knee) l.knee.rotation.set(0, 0, 0); }); p.arms.forEach((a) => a.rotation.set(0, 0, 0)); p.head.rotation.set(0, 0, 0); p.mouth.scale.y = 1; if (p.eyes) p.eyes.forEach((e) => (e.scale.y = 1)); }
function flail(p, t, k = 1) { const i = p.seed || p.i || 0; p.arms[0].rotation.set(-1.6 + Math.sin(t * 9.2 + i) * 0.9 * k, 0, -0.9 - Math.sin(t * 7.1 + i) * 0.4); p.arms[1].rotation.set(-1.6 + Math.sin(t * 9.0 + i + 1) * 0.9 * k, 0, 0.9 + Math.sin(t * 7.4 + i) * 0.4); p.legs[0].rotation.x = Math.sin(t * 11 + i) * 0.6 * k; p.legs[1].rotation.x = -Math.sin(t * 11 + i) * 0.6 * k; p.mouth.scale.y = 2 + Math.abs(Math.sin(t * 5 + i)) * 1.5; }
function walkP(p, t, f = 6, amp = 0.45) { const ph = t * f + (p.seed || 0) * 1.7, a = Math.sin(ph) * amp; p.legs[0].rotation.x = a; p.legs[1].rotation.x = -a; if (p.legs[0].knee) { p.legs[0].knee.rotation.x = Math.max(0, Math.sin(ph + 1.3)) * 0.8 * amp / 0.45; p.legs[1].knee.rotation.x = Math.max(0, -Math.sin(ph + 1.3)) * 0.8 * amp / 0.45; } p.arms[0].rotation.x = -a; p.arms[1].rotation.x = a; return Math.abs(Math.cos(ph)) * 0.04 * amp / 0.45; }
function sitP(p) { p.legs.forEach((l) => { l.rotation.x = -1.5; if (l.knee) l.knee.rotation.x = 1.45; }); return -0.42; }
function panic(p, t) { const i = p.seed || 0; p.arms[0].rotation.set(-0.4 + Math.sin(t * 7 + i) * 0.5, 0, -1.2 - Math.sin(t * 5 + i) * 0.3); p.arms[1].rotation.set(-0.4 + Math.sin(t * 6.3 + i) * 0.5, 0, 1.2 + Math.sin(t * 5.5 + i) * 0.3); p.mouth.scale.y = 2.4 + Math.abs(Math.sin(t * 4 + i)); }
function wave(p, t) { const i = p.seed || 0; p.arms[1].rotation.set(-2.7 + 0.35 * Math.sin(t * 9 + i), 0, 0.35 * Math.sin(t * 9 + i)); p.arms[0].rotation.set(-0.3, 0, 0.3); p.mouth.scale.y = 2 + Math.abs(Math.sin(t * 6 + i)); }
const place = (p, x, y, z, yaw) => { p.g.visible = true; p.g.position.set(x, y, z); p.g.rotation.order = "YXZ"; p.g.rotation.y = yaw; };
const faceTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
function applyFly(o, t, k) { const f = flyOff(t, k); if (!f) return; o.position.x += f.dx; o.position.y += f.dy; o.rotation.x += f.rx; o.rotation.z += f.rz; }
function updatePeople(t, s) {
  ALL.forEach((p) => (p.g.visible = false)); MEFULL.g.visible = false; SHADES.visible = false; CANE.visible = false; HATW.visible = false; const ws = WS(t), glob = isGlobe(s), city = !glob && s.n !== "news", early = t < T.flut && city;
  const flying = s.n === "fly";
  // Passanten
  if (early && !sceneIn(s, "kumpel")) for (const p of WALKERS) { resetP(p); let x, z, ry; const Lp = 110, q = ((p.dir * 1.2 * ws + 1000 * Lp) % Lp); if (p.row) { x = p.x0; z = -60 + (p.dir > 0 ? q : Lp - q); ry = p.dir > 0 ? 0 : Math.PI; } else { x = -46 + (p.dir > 0 ? q * 0.6 : (Lp - q) * 0.6); z = p.z0; ry = p.dir > 0 ? Math.PI / 2 : -Math.PI / 2; } place(p, x, 0, z, ry); p.g.position.y += walkP(p, ws); if (flying) { flail(p, t); applyFly(p.g, t, p.seed); } }
  // Menge
  CROWD.forEach((p, k) => { resetP(p);
    if (early && !sceneIn(s, "kumpel", "sunset")) { const A = [-30 + rnd(k, 601) * 40, -40 + rnd(k, 602) * 70], B = [-30 + rnd(k, 603) * 40, -40 + rnd(k, 604) * 70], len = Math.hypot(B[0] - A[0], B[1] - A[1]); if (Math.hypot(A[0] - 5, A[1] - 9) < 6 || Math.hypot(B[0] - 5, B[1] - 9) < 6) return; const ph = (ws * 1.3 / len + rnd(k, 605)) % 2, u = ph < 1 ? ph : 2 - ph, q = [lerp(A[0], B[0], u), lerp(A[1], B[1], u)];
      place(p, q[0], 0, q[1], ph < 1 ? faceTo(A, B) : faceTo(B, A)); p.g.position.y += walkP(p, ws); if (flying) { flail(p, t); applyFly(p.g, t, p.seed); } return; }
    if (sceneIn(s, "roofs", "boat", "gclose") && k < 11) { const x = RB.x0 + 1.6 + (k / 10) * (RB.x1 - RB.x0 - 3.2), z = 50.7 + (k % 3) * 0.7; if (Math.abs(x - RX) < 1.3) return; place(p, x, RTOP, z, Math.PI + 0.3 * Math.sin(k * 2.3)); if (k % 3 === 0) wave(p, t); else panic(p, t); p.g.position.y += Math.abs(Math.sin(t * 6 + k)) * 0.06; } });
  // Kumpel
  { const p = KUMPEL; resetP(p);
    if (early && t < T.n1 && !sceneIn(s, "sunset", "lapse1")) { const q = [7.3, 11.3]; place(p, q[0], 0, q[1], -2.6); SHADES.visible = s.n === "kumpel";
      if (s.n === "kumpel") { p.arms[0].rotation.set(-2.4 + 0.25 * Math.sin(t * 9), 0, -0.7); p.arms[1].rotation.set(-2.4 - 0.25 * Math.sin(t * 9), 0, 0.7); p.head.rotation.x = -0.25; p.g.rotation.y = 0.35 + 0.3 * Math.sin(t * 1.6); p.mouth.scale.y = talkM(t, T.x1, T.n1 - 0.1, 3.4) * 1.3; }
      if (flying) { flail(p, t); applyFly(p.g, t, 77); } }
    else if (sceneIn(s, "roofs", "boat", "gclose")) { place(p, RX + 1.6, RTOP, 50.8, Math.PI - 0.2); panic(p, t); } }
  // Du
  { const M = MEFULL; resetP(M);
    if (early && t < T.n1 && !sceneIn(s, "lapse1", "sunset")) { place(M, MEB_P[0], SEATY, MEB_P[1] + 0.05, 0.15); M.g.position.y += sitP(M); M.arms.forEach((a, k) => a.rotation.set(-0.95, 0, (k ? -1 : 1) * 0.22)); if (s.n === "kumpel") { M.head.rotation.y = 0.7; M.head.rotation.x = -0.1; } if (flying) { flail(M, t); applyFly(M.g, t, 1); } }
    else if (sceneIn(s, "roofs", "boat", "gclose")) { place(M, RX - 0.2, RTOP, 50.6, Math.PI); if (s.n === "gclose" || t > T.g1) { M.arms.forEach((a, k) => a.rotation.set(-1.9 + 0.2 * Math.sin(t * 7 + k), 0, (k ? -1 : 1) * 0.2)); M.g.rotation.x = 0.25; M.mouth.scale.y = 2.2; } else wave(M, t); } }
  // Günther im Tretboot
  { const p = THIEF, b = boatState(t, s); resetP(p); TBOAT.visible = false;
    if (b && !glob && s.n !== "news") { const wl = b.y != null ? b.y : WL(t, s), by = b.y != null ? b.y : wl - 0.06 + 0.06 * Math.sin(t * 2.1); TBOAT.visible = true; TBOAT.position.set(b.p[0], by, b.p[1]); TBOAT.rotation.set(0.03 * Math.sin(t * 1.7) + (b.mode === "hit" ? -0.25 * Math.exp(-b.d * 3) * Math.cos(b.d * 14) : 0), b.yaw, 0.04 * Math.sin(t * 1.3) + (b.mode === "top" ? 0.12 : 0));
      TBOAT.userData.wheel.rotation.x = -(b.mode === "pedal" ? t * (8 + 14 * (b.sp || 0)) : b.mode === "shout" ? t * 3 : 0);
      TBOAT.updateMatrixWorld(true); const seat = TBOAT.localToWorld(_w.set(0, 0.26, -0.28)); place(p, seat.x, seat.y, seat.z, b.yaw); p.g.rotation.x = TBOAT.rotation.x; p.g.rotation.z = TBOAT.rotation.z; sitP(p);
      const pf = b.mode === "pedal" ? 9 + 16 * (b.sp || 0) : b.mode === "shout" ? 4 : 0; p.legs[0].rotation.x = -1.5 + 0.45 * Math.sin(t * pf); p.legs[1].rotation.x = -1.5 - 0.45 * Math.sin(t * pf); if (p.legs[0].knee) { p.legs[0].knee.rotation.x = 1.45 + 0.4 * Math.cos(t * pf); p.legs[1].knee.rotation.x = 1.45 - 0.4 * Math.cos(t * pf); }
      if (b.mode === "pedal") { p.arms.forEach((a, k) => a.rotation.set(-1.0 + 0.2 * Math.sin(t * pf + k * 3), 0, (k ? -1 : 1) * 0.3)); p.g.rotation.x += 0.18 * (b.sp || 0); p.mouth.scale.y = 1.6 + (b.sp > 1 ? 1.2 : 0); p.head.rotation.x = -0.1; }
      else if (b.mode === "shout") { p.arms[0].rotation.set(-2.6 + 0.3 * Math.sin(t * 8), 0, -0.4); p.arms[1].rotation.set(-1.0, 0, 0.3); p.head.rotation.x = -0.35; p.mouth.scale.y = t > T.d1 && t < T.crash ? talkM(t, T.d1, T.crash - 0.15, 3.2) * 1.3 : 1.8; }
      else if (b.mode === "hit") { const d = b.d; if (d < 0.35) { p.g.rotation.x += 0.9 * Math.sin(Math.PI * d / 0.35); } p.arms.forEach((a, k) => a.rotation.set(-0.5, 0, (k ? -1 : 1) * (0.9 + 0.2 * Math.sin(t * 6)))); p.head.rotation.z = 0.3 * Math.sin(t * 4); p.eyes.forEach((e) => (e.scale.y = 0.35)); p.mouth.scale.y = 2.2; }
      else if (b.mode === "top") { p.arms[1].rotation.set(-2.6 + 0.3 * Math.sin(t * 6), 0, 0.3); p.arms[0].rotation.set(-0.3, 0, 0.4); p.head.rotation.z = 0.2 * Math.sin(t * 2); p.mouth.scale.y = t > T.tretboot - 0.2 ? 2.4 : 1.3; const bl = Math.floor(t * 0.6) % 5 === 0 && (t * 0.6) % 1 < 0.12; p.eyes.forEach((e) => (e.scale.y = bl ? 0.1 : 1)); } } }
  { const on = THIEF.g.visible && ((s.n === "crash" && t > HIT() + 0.15) || s.n === "top"); STARS.forEach((st, k) => { st.visible = on; if (!on) return; const hh = headPos(THIEF), a = t * 7 + k * Math.PI * 2 / STARS.length; st.position.set(hh.x + Math.cos(a) * 0.32, hh.y + 0.42 + 0.04 * Math.sin(a * 2), hh.z + Math.sin(a) * 0.32); st.rotation.set(t * 5, t * 3 + k, 0); st.scale.setScalar(0.07); }); }
}
// ---------- Welt-Update ----------
const BUSP = new Map();
function updateWorld(t, s) { const ws = WS(t), flying = s.n === "fly", glob = isGlobe(s);
  for (let i = 0; i < ROADV.length; i++) { const v = ROADV[i], Lr = 200; let z = v.z + v.v * ws; z = -100 + (((z + 100) % Lr) + Lr) % Lr; v.g.visible = t < T.flut; v.g.position.set(v.x, 0, z); v.g.rotation.set(0, v.ry, 0); if (flying) applyFly(v.g, t, 300 + i); }
  for (const [b, z, k] of [[BUSA, -8.0, 501], [BUSB, -13.0, 502]]) { b.position.set(3.5, 0, z); b.rotation.set(0, Math.PI / 2, 0); if (flying) applyFly(b, t, k); }
  MEB.position.set(5.6, 0, 9.6); MEB.rotation.set(0, 0.15, 0); if (flying) applyFly(MEB, t, 503);
  PCARS.forEach((c, i) => { if (!c.userData.p0) c.userData.p0 = [c.position.x, c.position.y, c.position.z, c.rotation.x, c.rotation.y, c.rotation.z]; const q = c.userData.p0; c.position.set(q[0], q[1], q[2]); c.rotation.set(q[3], q[4], q[5]); if (flying) applyFly(c, t, 600 + i); });
  PHONE.visible = false;
  // Fische (unter Wasser)
  FISH.forEach((f, k) => { const on = s.n === "deep"; f.g.visible = on; if (!on) return; const a = t * (0.3 + 0.08 * (k % 3)) * (k % 2 ? 1 : -1) + k * 0.8, R = 3 + (k % 4) * 1.6, c = [3 + (k % 3) * 3 - 3, -6 - (k % 4) * 2.2]; f.g.position.set(c[0] + Math.cos(a) * R, 3 + (k % 5) * 1.1 + 0.2 * Math.sin(t * 2 + k), c[1] + Math.sin(a) * R * 0.7); f.g.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a) * 0.7) * (k % 2 ? 1 : -1) + (k % 2 ? 0 : Math.PI); f.tail.rotation.y = 0.5 * Math.sin(t * 9 + k); });
  RING.visible = s.n === "crash" && t > HIT(); if (RING.visible) { const d = t - HIT(); RING.position.set(P_HIT[0] + P_DIR[0] * 1.5, WLR + 0.05, P_HIT[1] + P_DIR[1] * 1.5); RING.scale.setScalar(1 + d * 9); RINGM.opacity = 0.8 * (1 - ramp(d, 0.2, 1.2)); }
  updPuffs(t, s);
  { const A = ANCHOR; resetP(A); A.arms.forEach((a, k) => { a.rotation.x = -0.75; a.rotation.z = (k ? -1 : 1) * 0.12; }); A.mouth.scale.y = talkM(t, T.n1 + 0.05, T.meer - 0.15, 2.2); A.head.rotation.x = 0.05 * Math.sin(t * 2.2); A.head.rotation.y = 0.06 * Math.sin(t * 1.3); }
}
// ---------- Rendern ----------
let ready = false, pending = 0, HOOKF = 0, HOOKW = 0;
const HOOKC = [0.76, 1.52];
function hookMap(t) { if (t >= T.s1) return null; if (t < 0.76) return lerp(T.knallt - 0.45, T.knallt + 0.45, t / 0.76); if (t < 1.52) return lerp(T.d1 + 0.2, T.d1 + 1.0, (t - 0.76) / 0.76); return lerp(T.polen - 1.6, T.polen, (t - 1.52) / (T.s1 - 1.52)); }
const HOOKS = () => [[0, "crash", T.knallt - 0.25, T.jahr], [0.76, "gclose", T.d1, T.crash], [1.52, "globe3", T.dreh - 0.1, T.flut]];
function renderAt(t) { const hm = hookMap(t); if (hm != null) { HOOKF = 1; HOOKW = Math.max(0, 1 - Math.min(...HOOKC.map((c) => Math.abs(t - c))) / 0.09) * 0.8; const H_ = HOOKS().filter((x) => t >= x[0]).pop(); renderCore(hm, { n: H_[1], a: H_[2], b: H_[3] }); HOOKF = 0; return; } renderCore(t); }
function renderCore(t, sOver) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; RED = 0;
  const s = sOver || sceneAt(t); updatePeople(t, s); updateWorld(t, s); setupCamera(t, s); lights(t, s); updatePeople(t, s); updateWorld(t, s); HANDS.visible = false; CAM.updateMatrixWorld(true);
  R3.setClearColor(0x000000, 1);
  if (s.n === "news") { const cv = CITY.visible; NCAM.position.set(60, 40, 60); NCAM.lookAt(FTC[0], 60, FTC[1]); R3.setRenderTarget(NRT); R3.render(SC, NCAM); R3.setRenderTarget(null); }
  const src = render3D();
  composite(src, { tint: s.n === "deep" ? "rgba(60,200,220,0.28)" : s.n === "fly" ? "rgba(255,80,60,0.22)" : isGlobe(s) ? "rgba(140,170,255,0.08)" : "rgba(255,190,130,0.14)", vig: s.n === "fly" ? 0.65 : 0.4, soft: 0.06, bloom: s.n === "news" ? 0.2 : isGlobe(s) ? 0.5 : 0.36, blur: 7, mid0: 0.22, mid1: 0.8, speed: inZR(t) ? 0.35 : s.n === "fly" && t > FLY0() ? 0.6 : 0 });
  screen();
  for (const [t0, k, d] of [[HIT(), 0.5, 0.2], [T.s1, 0.5, 0.2], [T.glueck - 0.1, 0.6, 0.3]]) if (t > t0 && t < t0 + d) WHITE = Math.max(WHITE, k * (1 - (t - t0) / d));
  if (!HOOKF) for (const c of CUTS()) if (Math.abs(t - c) < 0.07) BLACK = Math.max(BLACK, 0.5 * (1 - Math.abs(t - c) / 0.07));
  if (HOOKF) WHITE = Math.max(WHITE, HOOKW);
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  globeLabels(t, s);
  if (!HOOKF) hud(t, s);
  if (s.n === "fly" && !HOOKF) { screen(); ctx.save(); const k = back(clamp((t - s.a) / 0.3)); ctx.translate(540, 560); ctx.scale(k, k); ctx.rotate(-0.04); tag2d(0, 0, "⚠ PLÖTZLICHER STOPP", "#ff5a4a", 64, "#1a0608E8"); ctx.restore(); }
  if (THIEF.g.visible && (s.n === "crash")) { const d = t - HIT(); if (d > -0.01 && d < 0.6) comicBurst(d, "BONK!", "#ffe11a", { pos: V3(P_HIT[0] + P_DIR[0] * 1.2, WLR + 2.6, P_HIT[1] + P_DIR[1] * 1.2) }); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); try { await document.fonts.load('40px "Noto Color Emoji"', "🌍🌊🌀🗺️💡⚠🐢"); } catch (e) {} await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
// Comic-Treffer + Schwindel-Sterne
const STARS = []; { const g = new THREE.OctahedronGeometry(1, 0); for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(g, MATS("#ffd21a", { emissive: "#ffb400", emissiveIntensity: 0.9 })); m.visible = false; SC.add(m); STARS.push(m); } }
function comicBurst(d, word, col, P) { const h = (P.pos ? P.pos.clone() : headPos(P)).project(CAM); if (h.z > 1) return; const x = clamp((h.x * 0.5 + 0.5) * W, 300, W - 300), y = clamp((-h.y * 0.5 + 0.5) * H, 420, 900) - 60, sc = (d < 0.12 ? back(d / 0.12) : 1) * (1 + 0.08 * d) * (word.length > 5 ? 0.8 : 1);
  screen(); ctx.save(); ctx.globalAlpha = 1 - ramp(d, 0.4, 0.55); ctx.translate(x, y); ctx.rotate(-0.15); ctx.scale(sc, sc);
  ctx.beginPath(); for (let k = 0; k < 28; k++) { const r = k % 2 ? 120 : 200 + 20 * Math.sin(k * 7.3), an = k / 28 * Math.PI * 2; ctx.lineTo(Math.cos(an) * r * (word.length > 5 ? 1.5 : 1.15), Math.sin(an) * r * 0.8); } ctx.closePath();
  ctx.fillStyle = "#fff"; ctx.strokeStyle = "#1a0f10"; ctx.lineWidth = 14; ctx.lineJoin = "round"; ctx.stroke(); ctx.fill();
  ctx.font = "900 118px Nunito"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 18; ctx.strokeText(word, 0, 6); ctx.fillStyle = col; ctx.fillText(word, 0, 6); ctx.restore(); }
