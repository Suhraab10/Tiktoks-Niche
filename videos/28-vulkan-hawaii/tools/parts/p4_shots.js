// ===== Video 28: Was passiert, wenn auf Hawaii der Vulkan ausbricht? – POV am Strand, Surferstadt, Lava, Günther grillt =====
let BLACK = 0, WHITE = 0, RED = 0;
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, -(tz - z));
const pitTo = (x, y, z, tx, ty, tz) => Math.atan2(ty - y, Math.hypot(tx - x, tz - z));
const L = (t, x, y, z, tx, ty, tz, fov) => [t, x, y, z, yawTo(x, z, tx, tz), pitTo(x, y, z, tx, ty, tz), fov];
const _v = V3(), _w = V3();
const headPos = (p) => p.head.getWorldPosition(_v.set(0, 0, 0)).clone();
const pl = (K, x) => { if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) return lerp(K[i - 1][1], K[i][1], (x - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };
const plE = (K, x) => { if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) return lerp(K[i - 1][1], K[i][1], eio((x - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
const memo = (f) => { let c = null; return (t) => pl(c || (c = f()), t); };
// ---------- Zeit ----------
const ZR = () => [[T.s1 + 0.05, T.unten - 0.1], [T.zr + 0.05, T.flucht - 0.1], [T.groesser - 0.3, T.vorbei - 0.1], [T.vorbei + 0.05, T.weg - 0.1]];
const inZR = (t) => ZR().some(([a, b]) => t > a && t < b);
const HRS = memo(() => { const [z1, z2, z3, z4] = ZR(); return [[T.s1, 10.0], [z1[0], 10.0], [z1[1], 15.0], [T.beben, 15.1], [T.x1, 15.15], [T.bum, 15.2], [T.n1, 15.3], [T.heiss, 15.6], [z2[0], 16.0], [z2[1], 41.75], [T.d1, 41.9], [T.grill, 42.0], [T.meer, 42.3], [T.land, 42.45], [z3[0], 42.5], [z3[1], 203.0], [z4[0], 203.2], [z4[1], 953.5], [T.super, 953.6], [T.s10, 954.0], [T.ende, 954.3]]; });
const LAT = 19.5 * Math.PI / 180, DEC = 15 * Math.PI / 180;
function sunDir(h) { const Hh = ((h % 24) - 12) * Math.PI / 12; const up = Math.sin(LAT) * Math.sin(DEC) + Math.cos(LAT) * Math.cos(DEC) * Math.cos(Hh), east = -Math.cos(DEC) * Math.sin(Hh), north = Math.cos(LAT) * Math.sin(DEC) - Math.sin(LAT) * Math.cos(DEC) * Math.cos(Hh); return V3(east, up, -north).normalize(); }
// ---------- Lava-Ablauf ----------
const Z_TOWN = SHORE(-31) - 100;
const F1 = memo(() => [[T.reisst, 0], [T.n1, 22], [T.heiss, 34], [T.aber, 42], [T.zr + 0.05, 46], [T.flucht - 0.1, sAtZ(-40)], [T.d1, sAtZ(23)], [T.grill, sAtZ(33)], [T.meer, sAtZ(SHORE(-29) - 3)], [T.meer1, LTOT - 8], [T.zischt, LTOT], [1e9, LTOT]]);
const DR = memo(() => [[T.meer1, 0], [T.wolke, 6], [T.land, 10], [T.groesser - 0.3, 12], [T.vorbei - 0.1, 42], [T.vorbei + 0.05, 44], [T.weg - 0.1, 62], [1e9, 62]]);
const F2 = memo(() => [[T.vorbei + 0.05, 0], [T.weg - 0.1, 1], [1e9, 1]]);
const COOL = memo(() => [[T.land, 0], [T.groesser - 0.3, 0.05], [T.vorbei - 0.1, 0.4], [T.weg - 0.1, 1], [1e9, 1]]);
const FOUNT = (t) => t < T.reisst ? 0 : t < T.lava1 ? 0.35 * ramp(t, T.reisst, T.lava1) + 0.65 * ramp(t, T.lava1 - 0.15, T.lava1) : t < T.zr ? 1 : t < T.meer ? 0.7 : t < T.vorbei ? 0.4 : 0.15;
// Rauschen wie im Shader (Kanal R der LAVAT-Textur, wiederholt)
const LNOISE = (() => { const c = LAVAT.userData.c, d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, w = c.width, h = c.height; return (u, v) => { const x = ((Math.floor(u * w) % w) + w) % w, y = ((Math.floor((1 - v) * h) % h) + h) % h; return d[(y * w + x) * 4] / 255; }; })();
function inLava(x, z, f1) { let best = 1e9, bs = 0; for (let i = 1; i < LPATH.length; i++) { const a = LPATH[i - 1], b = LPATH[i], ab = [b[0] - a[0], b[1] - a[1]], u = clamp(((x - a[0]) * ab[0] + (z - a[1]) * ab[1]) / (ab[0] * ab[0] + ab[1] * ab[1])), d = Math.hypot(x - a[0] - ab[0] * u, z - a[1] - ab[1] * u); if (d < best) { best = d; bs = lerp(LS[i - 1], LS[i], u); } }
  const n1 = LNOISE(x * 0.013, z * 0.013), w = LWID(bs) * (0.8 + 0.45 * n1); return best < w && bs < f1; }
const edgeX = (z) => { for (let x = -31; x < 20; x += 0.25) if (!inLava(x, z, LTOT)) return x; return 0; };
const G_Z = SHORE(-10) - 17, G_EX = edgeX(G_Z), G_P = [G_EX + 2.2, G_Z];
const GEND = [12, SHORE(12) - 62];
// ---------- Szenen (Endzeit, Name) ----------
const SCN = () => [[T.unten - 0.05, "pov"], [T.hinter - 0.05, "town"], [T.beben, "volc1"], [T.erdb - 0.1, "quake1"], [T.x1, "quake2"], [T.bum, "kumpel"], [T.lava1 - 0.1, "erupt"], [T.n1, "fount"], [T.heiss, "news"], [T.aber - 0.1, "flowc"], [T.zr, "walk"], [T.flucht, "lapse"], [T.nur - 0.1, "flee"], [T.d1, "gstay"], [T.grill, "gclose"], [T.zack - 0.1, "grill1"], [T.latschen - 0.1, "grill2"], [T.meer, "feet"], [T.wolke - 0.1, "sea1"], [T.land, "laze"], [T.vorbei, "land"], [T.weg - 0.15, "weeks"], [T.super, "black"], [T.s10, "globeS"], [T.s11, "gend"], [1e9, "end"]];
let _SCN = null; function sceneAt(t) { const S = _SCN || (_SCN = SCN()); for (let i = 0; i < S.length; i++) if (t < S[i][0]) return { n: S[i][1], a: i ? S[i - 1][0] : 0, b: S[i][0] }; }
const CUTS = () => (_SCN || (_SCN = SCN())).slice(0, -1).map((s) => s[0]);
const sceneIn = (s, ...n) => n.includes(s.n);
const isGlobe = (s) => s.n === "globeS";
// ---------- Kamera ----------
const ME_DIR = (() => { const d = [1, 0.1], n = Math.hypot(d[0], d[1]); return [d[0] / n, d[1] / n]; })();
const CRAT = () => V3(VX, VTOP - 20, VZ);
const SEAE = () => [DCEN[0], DCEN[1] + 6];
function camFor(s, t) {
  const u = eio(ramp(t, s.a, s.b)), lu = ramp(t, s.a, s.b), gh = (x, z) => HGT(x, z);
  switch (s.n) {
    case "pov": { const h = headPos(MEFULL); return L(t, h.x - ME_DIR[0] * 0.25, h.y + 0.32, h.z - ME_DIR[1] * 0.25, h.x + ME_DIR[0] * 10, h.y - lerp(1.9, 1.3, u), h.z + ME_DIR[1] * 10 + lerp(0, 2.5, u), 66); }
    case "town": return L(t, lerp(-40, -2, u), lerp(26, 15, u), lerp(78, 66, u), lerp(40, 58, u), 2, lerp(-6, -12, u), 58);
    case "volc1": { const w = eout(clamp((t - s.a) / 0.35)), y0 = yawTo(-88, 44, -30, 90), y1 = yawTo(-88, 44, VX, VZ); const c = L(t, -88, 15, 44, VX, VTOP * 0.5, VZ, lerp(52, 44, u)); c[4] = lerp(y0 + 2 * Math.PI * 0, y1, w); c[5] = lerp(-0.1, c[5], w); return c; }
    case "quake1": return L(t, -100.2 + lerp(0.6, 0.3, u), gh(-100, 25.6) + 0.55, 25.6 + lerp(1.4, 1.0, u), -101.8, gh(-101.8, 24) + 0.3, 24, 58);
    case "quake2": return L(t, lerp(28, 34, u), lerp(4.5, 5.5, u), SHORE(30) - lerp(4, 6, u), lerp(40, 44, u), 30, -200, 58);
    case "kumpel": { const h = headPos(KUMPEL), sit = t > T.x1 + 0.2; return L(t, KU_SPOT[0] + ME_DIR[0] * lerp(2.1, 1.7, u) + 0.6, gh(KU_SPOT[0], KU_SPOT[1]) + lerp(1.0, 1.25, u), KU_SPOT[1] + ME_DIR[1] * lerp(2.1, 1.7, u) + 0.2, h.x, sit ? h.y + 0.05 : h.y + 0.25, h.z, 52); }
    case "erupt": return L(t, lerp(14, 18, u), lerp(16, 18, u), SHORE(16) + lerp(6, 4, u), VX, VTOP + 40, VZ, 40);
    case "fount": { const c = CRAT(); return L(t, c.x + lerp(240, 205, u), c.y + 35, c.z + lerp(190, 160, u), c.x, c.y + 32, c.z, 46); }
    case "news": return L(t, lerp(0.4, 0.15, u), -200 + 1.38, lerp(3.0, 2.3, u), 0, -200 + 1.08, -0.8, 40);
    case "flowc": { const f = F1(t), p = pathAt(f - 2), q = pathAt(f + 30), dx = q[0] - p[0], dz = q[1] - p[1], n = Math.hypot(dx, dz), sd = [dz / n, -dx / n]; const c = [p[0] + dx / n * 12 + sd[0] * 16, p[1] + dz / n * 12 + sd[1] * 16]; return L(t, c[0], gh(c[0], c[1]) + lerp(9, 7.5, u), c[1], p[0], gh(p[0], p[1]) + 0.6, p[1], 54); }
    case "walk": { const f = F1(t), p = pathAt(f), q = pathAt(f + 30), dx = q[0] - p[0], dz = q[1] - p[1], n = Math.hypot(dx, dz), fw = [dx / n, dz / n], sd = [-fw[1], fw[0]]; const c = [p[0] + fw[0] * 14 - sd[0] * 24, p[1] + fw[1] * 14 - sd[1] * 24]; const tg = [p[0] - fw[0] * 4 - sd[0] * 4, p[1] - fw[1] * 4 - sd[1] * 4]; return L(t, c[0], gh(c[0], c[1]) + 9, c[1], tg[0], gh(tg[0], tg[1]) + 1, tg[1], 58); }
    case "lapse": return L(t, lerp(70, 55, lu), lerp(230, 210, lu), lerp(190, 160, lu), lerp(10, 0, lu), 70, -330, 52);
    case "flee": { const x = lerp(32, 28, u); return L(t, x, 3.4 + gh(x, ROADZ(x)), ROADZ(x) + 10, -30, 3, ROADZ(-30) - 4, 60); }
    case "gstay": return L(t, G_P[0] + lerp(5, 3.5, u), HGT(G_P[0], G_P[1]) + lerp(3.6, 2.6, u), G_P[1] + lerp(11, 8, u), G_P[0] - 1.6, HGT(G_P[0], G_P[1]) + 1.2, G_P[1] - 1, 54);
    case "gclose": { const h = headPos(THIEF); return L(t, h.x - lerp(0.4, 0.2, u) + 0.6, h.y + 0.05, h.z + lerp(2.6, 2.0, u), h.x, h.y + 0.12, h.z, 50); }
    case "grill1": { const h = headPos(THIEF); return L(t, G_P[0] + lerp(1.2, 0.6, u), h.y - 0.5, G_P[1] + lerp(5.2, 4.6, u), G_P[0] - 1.6, h.y - 1.1, G_P[1] - 0.4, 54); }
    case "grill2": { const w = WURST.getWorldPosition(_w.set(0, 0, 0)).clone(), h = headPos(THIEF), m = w.clone().add(h).multiplyScalar(0.5), k = lerp(1.0, 0.85, u); return L(t, m.x + 0.9 * k, m.y + 0.45, m.z + 3.9 * k, m.x + 0.55, m.y, m.z, 52); }
    case "feet": { const gp = THIEF.g.position; return L(t, G_P[0] + lerp(2.4, 2.0, u), HGT(G_P[0], G_P[1]) + 0.7, G_P[1] + lerp(2.2, 1.9, u), gp.x, gp.y + 0.35, gp.z + 0.4, 58); }
    case "sea1": { const e = SEAE(); return L(t, e[0] + lerp(34, 28, u), lerp(7, 6, u), e[1] + lerp(44, 36, u), e[0] - 2, 6, e[1] - 6, 56); }
    case "laze": { const e = SEAE(); return L(t, e[0] + lerp(13, 11, u), 3.2, e[1] + lerp(16, 13, u), e[0] - 4, 9, e[1] - 4, 60); }
    case "land": { const e = SEAE(); return L(t, e[0] + lerp(40, 30, lu), lerp(85, 105, lu), e[1] + lerp(80, 70, lu), e[0] + 8, 0, e[1] + 4, 52); }
    case "weeks": return L(t, lerp(120, 110, lu), lerp(130, 120, lu), lerp(160, 150, lu), 40, 0, -40, 54);
    case "black": return L(t, lerp(-92, -84, u), lerp(15, 13, u), lerp(100, 96, u), lerp(-14, -6, u), 0, 40, 54);
    case "globeS": return L(t, 0, 3000 + lerp(38, 30, u), lerp(150, 122, u), 0, 3000 + 6, 0, 44);
    case "gend": { const h = headPos(THIEF); return L(t, GEND[0] + lerp(3.4, 2.6, u), HGT(...GEND) + lerp(2.0, 1.7, u), GEND[1] + lerp(3.6, 2.8, u), h.x - 0.2, h.y - 0.55, h.z, 52); }
    case "end": { const w = eio(ramp(t, s.a, T.ende)), h = headPos(THIEF); return L(t, GEND[0] + lerp(2.6, 40, w), HGT(...GEND) + lerp(1.7, 70, w), GEND[1] + lerp(2.8, 120, w), lerp(h.x, VX, w * w), lerp(h.y - 0.55, 120, w), lerp(h.z, VZ, w * w), lerp(52, 56, w)); }
  }
  return L(t, 10, 5, 20, 0, 0, 0, 60); }
const QUAKE = (t) => (t > T.zittert - 0.1 && t < T.x1 + 0.6 ? 0.7 + 0.3 * Math.sin(t * 3) : 0) + (t > T.reisst - 0.05 && t < T.reisst + 1.2 ? 2.2 * (1 - (t - T.reisst) / 1.2) ** 2 : 0);
function shakeAmp(t, s) { let a = QUAKE(t) * (sceneIn(s, "quake1", "quake2", "kumpel", "erupt", "pov", "volc1") ? 1 : 0.3); if (s.n === "sea1" && t > T.zischt - 0.2 && t < T.zischt + 0.8) a += 0.8; return a; }
function setupCamera(t, s) { const [, x, y, z, yaw, pitch, fov, roll = 0] = window.CAMOV ? L(t, ...window.CAMOV) : camFor(s, t), a = shakeAmp(t, s);
  CAM.position.set(x + noise(t * 28, 1) * 0.04 * a, y + noise(t * 28, 2) * 0.04 * a, z); CAM.fov = fov; CAM.near = isGlobe(s) ? 1 : s.n === "pov" ? 0.05 : 0.1; CAM.far = 20000; CAM.updateProjectionMatrix(); CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch + noise(t * 24, 3) * 0.02 * a, -yaw + noise(t * 24, 4) * 0.02 * a, roll + Math.sin(t * 0.45) * 0.006 + noise(t * 20, 5) * 0.03 * a); CAM.updateMatrixWorld(true); }
// ---------- Licht + Himmel ----------
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
const mixC = (c, a, b, k) => c.set(a).lerp(_c2.set(b), clamp(k));
function focusOf(t, s) { switch (s.n) { case "pov": case "volc1": case "quake1": case "kumpel": return V3(-99, 5, 24); case "town": case "quake2": case "erupt": case "flee": return V3(30, 2, 10); case "flowc": case "walk": { const p = pathAt(F1(t)); return V3(p[0], HGT(p[0], p[1]), p[1]); } case "gstay": case "gclose": case "grill1": case "grill2": case "feet": return V3(G_P[0], HGT(...G_P), G_P[1]); case "sea1": case "laze": case "land": case "black": return V3(DCEN[0], 0, DCEN[1]); case "gend": case "end": return V3(GEND[0], HGT(...GEND), GEND[1]); case "news": return V3(0, -200, 0); } return V3(20, 0, 0); }
function lights(t, s) {
  const glob = isGlobe(s), h = HRS(t), sd = sunDir(h), e = sd.y, day = clamp((e + 0.05) / 0.3), gold = clamp(1 - Math.abs(e - 0.06) / 0.16), night = clamp(-e / 0.12);
  SKY.visible = !glob; CITY.visible = !glob; SEA.visible = !glob; FOAM.visible = !glob; LAVA.visible = !glob; CLOUDS.forEach((c) => (c.visible = !glob)); GLO.visible = glob; SUNSP.visible = !glob && e > -0.05; SUNSP2.visible = glob;
  mixC(skyU.top.value, "#02050e", "#2a7ad8", day); skyU.top.value.lerp(_c1.set("#3a4a8a"), gold * 0.5);
  mixC(skyU.hor.value, "#121a36", "#bfe8ff", day); skyU.hor.value.lerp(_c1.set("#ffa060"), gold * 0.8);
  const ash = clamp(FOUNT(t)) * (t > T.reisst ? 1 : 0) * 0.25; skyU.hor.value.lerp(_c1.set("#8a7a70"), ash * day);
  skyU.sunD.value.copy(sd); skyU.sunK.value = clamp(e * 8 + 0.6); skyU.dark.value = 0;
  STARM.forEach((m, k) => (m.opacity = glob ? (k ? 0.5 : 1) : clamp(night * 1.2) * (k ? 0.55 : 1))); STARF.visible = glob || night > 0.02;
  SUNSP.position.copy(CAM.position).addScaledVector(sd, 5000); SUNSP.material.opacity = clamp((e + 0.05) * 10);
  CLOUDS.forEach((c) => { c.material.color.set("#ffffff").lerp(_c1.set("#ffb080"), gold * 0.7).lerp(_c2.set("#20263a"), night); });
  FOG.color.copy(skyU.hor.value); FOG.near = 300; FOG.far = 4200; if (sceneIn(s, "laze")) { FOG.color.set("#9a908a").lerp(_c1.set("#5a3a30"), night * 0.6 + gold * 0.3); FOG.near = 10; FOG.far = 160; }
  SC.fog = glob ? null : FOG;
  HEMI.color.set("#d0e4ff").lerp(_c1.set("#ffd0b0"), gold * 0.5); HEMI.groundColor.set("#8a7a5a"); HEMI.intensity = glob ? 0.15 : lerp(0.25, 1.05, day) + 0.15 * gold;
  SUNL.color.set("#fff4e0").lerp(_c1.set("#ffa050"), gold); SUNL.intensity = glob ? 0 : 2.5 * day; R3.toneMappingExposure = glob ? 1.0 : lerp(1.15, 0.95, day);
  if (s.n === "news") { HEMI.intensity = 0.6; SUNL.intensity = 0.6; }
  const F = focusOf(t, s), r = sceneIn(s, "town", "quake2", "erupt", "lapse", "weeks", "land", "end") ? 70 : 24; Object.assign(SUNL.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 20, far: 400 }); SUNL.shadow.camera.updateProjectionMatrix();
  const sl = e > 0.03 ? sd : V3(sd.x, 0.03, sd.z).normalize(); SUNL.position.set(F.x + sl.x * 150, F.y + sl.y * 150, F.z + sl.z * 150); SUNL.target.position.copy(F);
  // Meer
  SEAM.color.set("#d8fbff").lerp(_c1.set("#ffd8b0"), gold * 0.5).lerp(_c2.set("#203050"), night * 0.85); RIPW.offset.set(t * 0.002, t * 0.004); FOAMU.uT.value = WSs(t); FOAMU.uK.value = lerp(1, 0.35, night);
  // Lava
  const f1 = F1(t); LU.uF1.value = f1; LU.uF2.value = F2(t); LU.uD.value = DR(t); LU.uCool.value = COOL(t); LU.uT.value = WSs(t) * (inZR(t) ? 0.2 : 1); LU.uGlow.value = sceneIn(s, "gend", "end") ? 0.9 : s.n === "black" ? 0.25 : 1;
  LU.uSun.value.copy(sl); LU.uSunC.value.copy(SUNL.color).multiplyScalar(SUNL.intensity / 2.5); LU.uAmb.value.copy(HEMI.color).multiplyScalar(HEMI.intensity * 0.6);
  const fr = pathAt(Math.max(0, f1 - 8)); LAVAL.position.set(fr[0], HGT(fr[0], fr[1]) + 6, fr[1]); LAVAL.intensity = f1 > 5 && LU.uCool.value < 0.9 ? 60 * (0.4 + 0.6 * night + 0.3 * gold) : 0; LAVAL.distance = 90;
  if (sceneIn(s, "gend", "end")) { LAVAL.position.set(GEND[0], HGT(...GEND) + 3, GEND[1]); LAVAL.intensity = 14; LAVAL.distance = 30; }
  CRATL.intensity = FOUNT(t) * (2500 + 6000 * night);
  if (glob) globeUpdate(t, s); }
const WSs = (t) => t + 29 * ZR().reduce((s, [a, b]) => s + clamp(t - a, 0, b - a), 0);
// ---------- Globus (Supervulkan) ----------
const FACE = (lonRad) => -(Math.PI / 2 + lonRad);
function globeUpdate(t, s) { const lon = -110.6 * Math.PI / 180, spin = FACE(lon) + lerp(0.5, -0.9, eio(ramp(t, s.a, s.b))); GLOBE.rotation.set(0.3, spin, 0); GLOBE.scale.set(1, 1, 1);
  const ar = eio(ramp(t, T.asche - 0.3, T.sommer + 0.6)); ASH.visible = true; ASHU.uR.value = lerp(0, 2.6, ar) + (t > T.supv ? 0.12 * ramp(t, T.supv, T.supv + 0.4) : 0);
  GLOU.uF.value = 0; GLOU.uSun.value.copy(V3(0.55, 0.35, 0.76).normalize()); GLOU.uAmb.value = lerp(0.14, 0.06, ar); SUNSP2.position.copy(GLO.position).addScaledVector(GLOU.uSun.value, 2600); SUNSP2.material.opacity = lerp(1, 0.45, ar);
  SPIN.visible = false; HURR.visible = false; BPIN.visible = true; BPIN.scale.setScalar(1 + 0.3 * Math.abs(Math.sin(t * 5))); }
// 2D-Beschriftungen
function proj(v) { const p = v.clone().project(CAM); return p.z > 1 ? null : [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H]; }
function tag2d(x, y, str, col, sz = 46, bg = "#0c1420E0") { ctx.save(); ctx.font = `900 ${sz}px Nunito`; const w = ctx.measureText(str).width + 44; rrect(x - w / 2, y - sz * 0.75, w, sz * 1.5, 20, bg, { lw: 5, stroke: col }); text(str, x, y + 2, sz, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
function tagAt(t, t0, x, y, str, col, sz, bg) { const k = back(clamp((t - t0) / 0.3)); if (k < 0.01) return; screen(); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); tag2d(0, 0, str, col, sz, bg); ctx.restore(); }
function tag3d(t, t0, pos, str, col, sz = 44, dy = -70) { const q = proj(pos); if (!q) return; tagAt(t, t0, clamp(q[0], 260, W - 260), clamp(q[1] + dy, 330, 1300), str, col, sz); }
function labels(t, s) {
  if (s.n === "pov") tagAt(t, s.a + 0.1, 540, 560, "POV: DU AM STRAND 🌴", "#ffffff", 50);
  if (s.n === "volc1") tagAt(t, s.a + 0.35, 540, 560, "🌋 MAUNA LOA", "#ffb36a", 56);
  if (s.n === "quake2") tagAt(t, T.wacht - 0.1, 540, 560, "⚠ VULKAN WACHT AUF", "#ff5a4a", 52);
  if (s.n === "fount") { const c = CRAT(), a = proj(c.clone().add(V3(-28, 0, 0))), b = proj(c.clone().add(V3(-28, 50, 0))); const k = clamp((t - (T.fuenfzig - 0.3)) / 0.35); if (a && b && k > 0) { screen(); ctx.save(); ctx.strokeStyle = "#ffd21a"; ctx.lineWidth = 8; ctx.lineCap = "round"; const yb = lerp(a[1], b[1], eout(k)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], yb); ctx.moveTo(a[0] - 24, a[1]); ctx.lineTo(a[0] + 24, a[1]); ctx.moveTo(b[0] - 24, yb); ctx.lineTo(b[0] + 24, yb); ctx.stroke(); ctx.restore(); tagAt(t, T.fuenfzig - 0.1, a[0] - 150, (a[1] + yb) / 2, "50 m", "#ffd21a", 60); } }
  if (s.n === "flowc") tagAt(t, T.tausend - 0.1, 540, 560, "🔥 1.150 °C", "#ffb36a", 70);
  if (s.n === "walk") tagAt(t, T.gehst - 0.4, 540, 560, "🚶 ≈ 5 km/h", "#ffffff", 64);
  if (s.n === "laze") tagAt(t, T.saeure - 0.15, 540, 560, "⚠ SÄURE + GLASSPLITTER", "#ff5a4a", 52, "#1a0608E8");
  if (s.n === "land" && t > T.groesser - 0.2) { const a = DR(t), km = (Math.PI * a * a * 0.5 * 30 * 30 / 1e6 * 0.9); tagAt(t, T.groesser - 0.2, 540, 560, "🏝️ + " + km.toFixed(1).replace(".", ",") + " km² NEUES LAND", "#9fffb0", 52); }
  if (s.n === "black") tagAt(t, T.schwarz - 0.1, 540, 560, "SCHWARZER SAND 🖤", "#ffffff", 56);
  if (s.n === "globeS") { GLOBE.updateMatrixWorld(true); const bp = BPIN.getWorldPosition(_w.set(0, 0, 0)).clone(); const q = proj(bp); if (q) tagAt(t, s.a + 0.2, clamp(q[0], 220, 860), clamp(q[1] - 80, 420, 1300), "SUPERVULKAN", "#ff5a4a", 40); tagAt(t, T.tausendm - 0.05, 540, 1150, "× 1.000 STÄRKER", "#ffd21a", 70); if (t > T.sommer - 0.2) tagAt(t, T.sommer - 0.2, 540, 560, "❄️ KEIN SOMMER", "#9fd8ff", 66); }
}
// ---------- Partikel ----------
let _pj = 0, _ej = 0;
function emit(t, E_) { const { p, t0, t1, rate, life, size, rise = 1.2, col = "#e8e4de", spread = 0.3, op = 0.75, key = 0, vel = [0, 0, 0] } = E_; const n0 = Math.max(0, Math.floor((t - life - t0) * rate)), n1 = Math.floor((Math.min(t, t1) - t0) * rate);
  for (let n = n0; n <= n1 && _pj < PUFFS.length; n++) { const ts = t0 + n / rate, d = t - ts; if (d < 0 || d > life) continue; const u = d / life, q = p(ts), s = PUFFS[_pj++]; s.visible = true; s.material.color.set(col); s.material.opacity = op * Math.sin(Math.PI * Math.min(1, u * 1.3 + 0.08));
    const a = rnd(n + key, 81) * 6.283, r = spread * rnd(n + key, 82); s.position.set(q[0] + Math.cos(a) * r + d * vel[0], q[1] + d * rise + d * vel[1] - (E_.grav ? 4.9 * d * d : 0), q[2] + Math.sin(a) * r + d * vel[2]); s.scale.setScalar(size * (0.6 + 0.9 * eout(u))); s.material.rotation = rnd(n + key, 83) * 6; } }
// Glut: Fontäne (ballistisch) + Feuer
function ember(x, y, z, sz, op) { if (_ej >= EMB.length) return; const s = EMB[_ej++]; s.visible = true; s.position.set(x, y, z); s.scale.setScalar(sz); s.material.opacity = op; }
function fountain(t, k0, n, A) { if (A <= 0.01) return; const c = CRAT(), Hm = 50 * A, P = 2 * Math.sqrt(2 * Hm / 9.8) + 0.6;
  for (let k = 0; k < n; k++) { const ph = (t / P + k / n) % 1, a = ph * P, v0 = Math.sqrt(2 * 9.8 * Hm) * (0.7 + 0.4 * rnd(k + k0, 501)), an = rnd(k + k0, 502) * 6.283, lat = 2 + 7 * rnd(k + k0, 503); const y = c.y + v0 * a - 4.9 * a * a; if (y < c.y - 30) continue;
    ember(c.x + Math.cos(an) * lat * a, y, c.z + Math.sin(an) * lat * a, (3 + 5 * rnd(k, 504)) * (0.6 + 0.6 * A), clamp(1.2 - a / P)); }
  ember(c.x, c.y + Hm * 0.35, c.z, Hm * 1.3, 0.55 * A); ember(c.x, c.y + 4, c.z, 40 * A, 0.8); }
function fire(t, p, sz, n, key) { for (let k = 0; k < n; k++) { const ph = (t * (1.6 + rnd(k + key, 511)) + rnd(k + key, 512)) % 1; ember(p.x + (rnd(k + key, 513) - 0.5) * sz * 0.6 * (1 - ph), p.y + ph * sz * 1.4, p.z + (rnd(k + key, 514) - 0.5) * sz * 0.6 * (1 - ph), sz * (0.9 - 0.6 * ph) * (0.7 + 0.5 * rnd(k + key, 515)), 1 - ph); } }
function updParticles(t, s) { _pj = 0; _ej = 0; const glob = isGlobe(s); if (glob || s.n === "news") { for (const x of PUFFS) x.visible = false; for (const x of EMB) x.visible = false; return; }
  const c = CRAT(), A = FOUNT(t), ws = WSs(t);
  fountain(ws, 0, sceneIn(s, "fount", "erupt") ? 260 : 140, A);
  // Rauchsäule
  const zr = inZR(t);
  if (t > T.wacht - 1) emit(ws, { p: () => [c.x, c.y + 10, c.z], t0: T.wacht - 1, t1: 1e9, rate: t > T.reisst ? 3.2 : 1.2, life: 18, size: t > T.reisst ? 150 : 70, rise: t > T.reisst ? 22 : 10, col: t > T.reisst ? "#6a625c" : "#dcd8d2", spread: 30, op: t > T.reisst ? 0.75 : 0.45, key: 100, vel: [14, 0, 6] });
  // Dampf am Meer
  if (t > T.meer1 - 0.3) { const e = SEAE(), big = t < T.land ? 1 : 0.6; emit(ws, { p: (ts) => [e[0] + (rnd(Math.floor(ts * 7), 91) - 0.5) * 12, 1, e[1] - 2], t0: T.meer1 - 0.3, t1: 1e9, rate: 12 * big, life: 6, size: 7 * big + 2, rise: 6, col: "#e6e2dc", spread: 9, op: 0.42, key: 300, vel: [1.5, 0, 1] }); }
  // Feuer: Häuser, Wurst, Füße
  for (const h of HOUSES) if (t > h.burn && t < h.burn + 0.6) fire(ws, V3(h.x, h.y0 + 3, h.z), 6, 6, h.k * 7);
  const wb = t > T.zack - 0.05 && t < T.mit; if (wb && sceneIn(s, "grill2", "grill1", "feet")) { const w = WURST.getWorldPosition(_w.set(0, 0, 0)).clone(); fire(t, w.add(V3(0, -0.05, 0)), 0.8, 16, 700); FIREL.position.copy(w); FIREL.intensity = 4; } else FIREL.intensity = 0;
  if (t > T.latschen - 0.2 && t < T.meer + 0.5 && sceneIn(s, "feet", "grill2")) for (const lg of THIEF.legs) { const p = lg.knee.getWorldPosition(_w.set(0, -0.46, 0)).clone(); fire(t, p, 0.22, 4, 800 + lg.id); emit(t, { p: () => [p.x, p.y, p.z], t0: T.latschen - 0.2, t1: T.meer + 0.5, rate: 8, life: 1, size: 0.35, rise: 1.2, col: "#9a948e", spread: 0.1, op: 0.6, key: 900 + lg.id }); }
  if (sceneIn(s, "gend", "end")) for (let k = 0; k < 3; k++) emit(t, { p: () => [GEND[0] - 0.6 + k * 0.3, HGT(...GEND) + 1.0, GEND[1] + 0.5], t0: s.a - 2, t1: 1e9, rate: 3, life: 2.2, size: 0.4, rise: 0.9, col: "#e8e4de", spread: 0.1, op: 0.5, key: 1000 + k * 30 });
  if (s.n === "laze") for (let k = 0; k < 30; k++) { const ph = (t * 0.4 + rnd(k, 531)) % 1, e = SEAE(); ember(e[0] + (rnd(k, 532) - 0.5) * 18, 1 + ph * 12, e[1] - 4 + (rnd(k, 533) - 0.5) * 10, 0.12, (Math.sin(t * 20 + k) * 0.5 + 0.5) * (1 - ph)); }
  for (; _pj < PUFFS.length; _pj++) PUFFS[_pj].visible = false; for (; _ej < EMB.length; _ej++) EMB[_ej].visible = false; }
// ---------- Figuren ----------
const talkM = (t, a, b, k = 2.5) => (t > a && t < b ? 1 + Math.abs(Math.sin(t * 11)) * k : 1);
function resetP(p) { p.g.rotation.set(0, 0, 0); p.legs.forEach((l) => { l.rotation.set(0, 0, 0); if (l.knee) l.knee.rotation.set(0, 0, 0); }); p.arms.forEach((a) => a.rotation.set(0, 0, 0)); p.head.rotation.set(0, 0, 0); p.mouth.scale.y = 1; if (p.eyes) p.eyes.forEach((e) => (e.scale.y = 1)); }
function walkP(p, t, f = 6, amp = 0.45) { const ph = t * f + (p.seed || 0) * 1.7, a = Math.sin(ph) * amp; p.legs[0].rotation.x = a; p.legs[1].rotation.x = -a; if (p.legs[0].knee) { p.legs[0].knee.rotation.x = Math.max(0, Math.sin(ph + 1.3)) * 0.8 * amp / 0.45; p.legs[1].knee.rotation.x = Math.max(0, -Math.sin(ph + 1.3)) * 0.8 * amp / 0.45; } p.arms[0].rotation.x = -a; p.arms[1].rotation.x = a; return Math.abs(Math.cos(ph)) * 0.04 * amp / 0.45; }
function panic(p, t) { const i = p.seed || 0; p.arms[0].rotation.set(-0.4 + Math.sin(t * 7 + i) * 0.5, 0, -1.2 - Math.sin(t * 5 + i) * 0.3); p.arms[1].rotation.set(-0.4 + Math.sin(t * 6.3 + i) * 0.5, 0, 1.2 + Math.sin(t * 5.5 + i) * 0.3); p.mouth.scale.y = 2.4 + Math.abs(Math.sin(t * 4 + i)); }
const place = (p, x, y, z, yaw) => { p.g.visible = true; p.g.position.set(x, y, z); p.g.rotation.order = "YXZ"; p.g.rotation.y = yaw; };
const faceTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
function lie(p, x, z, yaw) { const dx = Math.sin(yaw), dz = Math.cos(yaw); place(p, x + dx * 0.85, HGT(x, z) + 0.16, z + dz * 0.85, yaw); p.g.rotation.x = -Math.PI / 2; p.arms.forEach((a, k) => a.rotation.set(0, 0, (k ? -1 : 1) * 0.25)); }
function sitGround(p, x, z, yaw) { place(p, x, HGT(x, z) - 0.83, z, yaw); p.legs.forEach((l) => { l.rotation.x = -1.45; if (l.knee) l.knee.rotation.x = 0.15; }); }
// Badekleidung: Unterschenkel + Unterarme in Hautfarbe
function beachwear(p, skin) { const m = MATS(skin); p.legs.forEach((l) => { if (l.knee && l.knee.children[0]) l.knee.children[0].material = m; }); p.arms.forEach((a) => { const lo = a.children.find((c) => c.isGroup); if (lo && lo.children[0]) lo.children[0].material = m; }); }
CROWD.forEach((p, k) => beachwear(p, SKINS[k % 6])); beachwear(MEFULL, ME_OPT.skin); beachwear(KUMPEL, SKINS[1]);
const SURFB = []; for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(PG.cap, MATS(["#ff5a5a", "#ffd21a", "#3ab0ff", "#f4f2ee"][k], { roughness: 0.4 })); b.scale.set(0.3, 1.0, 0.06); b.rotation.order = "YXZ"; b.castShadow = true; SC.add(b); SURFB.push(b); }
const KHEAD = () => { const yaw = faceTo([0, 0], ME_DIR); return [KU_SPOT[0] - Math.sin(yaw) * 0.85, KU_SPOT[1] - Math.cos(yaw) * 0.85]; };
function cocoState(t) { const t0 = T.x1 - 0.45, t1 = T.x1 + 0.08; if (t < t0) return null; KPALM.top.updateMatrixWorld(true); const top = KPALM.top.getWorldPosition(_w.set(0, -0.3, 0)).clone(), kh = KHEAD(), hit = V3(kh[0], HGT(kh[0], kh[1]) + 0.35, kh[1]);
  if (t < t1) { const u = (t - t0) / (t1 - t0); return V3(lerp(top.x, hit.x, u), lerp(top.y, hit.y, u * u), lerp(top.z, hit.z, u)); } const d = t - t1; return V3(hit.x + 0.6 * Math.min(d, 0.5) * 1.4, Math.max(HGT(hit.x, hit.z) + 0.17, hit.y + 2.2 * d - 6 * d * d), hit.z + 0.4 * Math.min(d, 0.5)); }
function gState(t) { // Günther: Position + Modus
  if (t > T.s10 - 0.5) return { p: GEND, mode: "end" };
  if (t < T.flucht - 0.5 || t > T.meer + 0.6) return null;
  if (t < T.mit - 0.35) return { p: G_P, mode: t < T.grill ? (t < T.d1 ? "stand" : "shout") : t < T.latschen - 0.1 ? "fork" : "hot" };
  const d = t - (T.mit - 0.35); return { p: [G_P[0] + d * 1.2, G_P[1] + d * 5.5], mode: "run", d }; }
function updatePeople(t, s) {
  ALL.forEach((p) => (p.g.visible = false)); MEFULL.g.visible = false; SHADES.visible = false; COCO.visible = false; SURFB.forEach((b) => (b.visible = false)); GRILL.visible = false;
  const ws = WSs(t), glob = isGlobe(s), news = s.n === "news"; if (glob || news) return;
  const life = t < T.hauen, flee = t >= T.reisst && t < T.nur;
  // Menschen am Strand / in der Stadt
  CROWD.forEach((p, k) => { resetP(p);
    if (life && t < T.reisst) { if (k < 8) { const x = 1.2 + k * 16 + rnd(k, 92) * 4, z = SHORE(x) - 17 + rnd(k, 93) * 8; lie(p, x + 1.2, z + 1.2, 2.6 + rnd(k, 641)); if (t > T.zittert) { resetP(p); sitGround(p, x + 1.2, z + 1.2, Math.PI + 0.4 * Math.sin(k)); p.head.rotation.x = -0.15; if (t > T.erdb) panic(p, t); } return; }
      if (k < 14) { const Lp = 120, q = ((k % 2 ? 1 : -1) * 1.2 * ws + rnd(k, 651) * Lp + 1000 * Lp) % Lp, x = -10 + q, z = SHORE(x) - 8 - (k % 3) * 2.5; place(p, x, HGT(x, z), z, k % 2 ? Math.PI / 2 : -Math.PI / 2); if (k % 2 === 0) p.g.position.x = -10 + Lp - q; p.g.position.y += walkP(p, ws); if (t > T.erdb) { p.g.rotation.y = Math.PI; panic(p, t); } return; }
      if (k < 18) { const j = k - 14, x = 10 + j * 22 + 4 * Math.sin(ws * 0.3 + j), z = SHORE(x) + 16 + 6 * Math.sin(ws * 0.2 + j * 2), by = 0.08 + 0.12 * Math.sin(ws * 1.7 + j); const b = SURFB[j]; b.visible = true; b.position.set(x, by, z); b.rotation.set(Math.PI / 2, 1.2 + j, 0); place(p, x, by + 0.03, z, 1.2 + j + Math.PI / 2); p.legs[0].rotation.set(-0.3, 0, -0.35); p.legs[1].rotation.set(0.3, 0, 0.35); p.arms[0].rotation.z = -1.1; p.arms[1].rotation.z = 1.1; p.g.rotation.z = 0.08 * Math.sin(ws * 1.7 + j); return; }
      const j = k - 18, Lp = 140, q = ((j % 2 ? 1 : -1) * 1.3 * ws + rnd(k, 661) * Lp + 1000 * Lp) % Lp, x = -10 + q, z = ROADZ(x) - 5 - j % 2; place(p, x, HGT(x, z), z, j % 2 ? Math.PI / 2 : -Math.PI / 2); p.g.position.y += walkP(p, ws); return; }
    if (flee) { const st = sceneIn(s, "flee") ? T.flucht - 1.2 : T.reisst, d = t - st, x0 = -6 + rnd(k, 671) * 40, x = x0 + d * (4.5 + rnd(k, 672) * 2), z = (sceneIn(s, "flee") ? ROADZ(x) + 2 + (k % 4) * 1.2 : SHORE(x0) - 12 - (k % 6) * 3); if (k >= 14 && k < 18 && !sceneIn(s, "flee")) return; place(p, x, HGT(x, z), z, Math.PI / 2); p.g.position.y += walkP(p, ws * 1.8 + k, 8, 0.9); p.arms[0].rotation.x = -1.2 + Math.sin(ws * 14 + k) * 0.6; p.mouth.scale.y = 2.2; return; } });
  // Wanderer neben der Lava
  if (s.n === "walk") { const p = HIKER; resetP(p); const f = F1(t), pp = pathAt(f), q = pathAt(f + 20), dx = q[0] - pp[0], dz = q[1] - pp[1], n = Math.hypot(dx, dz), fw = [dx / n, dz / n], sd = [-fw[1], fw[0]], w = LWID(f) + 6; const x = pp[0] - sd[0] * w + fw[0] * 1, z = pp[1] - sd[1] * w + fw[1] * 1; place(p, x, HGT(x, z), z, Math.atan2(fw[0], fw[1])); p.g.position.y += walkP(p, t, 5.5, 0.45); p.head.rotation.y = 0.5; }
  // Du + Kumpel auf der Düne
  if (t < T.bum || sceneIn(s, "volc1")) { const yaw = faceTo([0, 0], ME_DIR); { const M = MEFULL; resetP(M); lie(M, ME_SPOT[0], ME_SPOT[1], yaw); M.g.rotation.x = -Math.PI / 2 + 0.3; M.g.position.y += 0.05; M.arms.forEach((a, k) => a.rotation.set(0.5, 0, (k ? -1 : 1) * 0.35)); M.legs[0].rotation.y = 0.08; const legsOnly = s.n === "pov"; M.g.children.forEach((c) => (c.visible = !legsOnly || M.legs.includes(c))); }
    { const p = KUMPEL; resetP(p); SHADES.visible = true; const hit = T.x1 + 0.08;
      if (t < hit) { lie(p, KU_SPOT[0], KU_SPOT[1], yaw); p.arms[1].rotation.set(-2.9, 0, -0.2); p.arms[0].rotation.set(-2.9, 0, 0.2); }
      else { const u = eout(clamp((t - hit) / 0.35)); sitGround(p, KU_SPOT[0] - Math.sin(yaw) * 0.0, KU_SPOT[1], yaw); p.g.rotation.x = -Math.PI / 2 * (1 - u); p.g.position.y = HGT(KU_SPOT[0], KU_SPOT[1]) + lerp(0.16, -0.83, u); p.legs.forEach((l) => (l.rotation.x = -1.45 * u)); p.arms[1].rotation.set(-2.6 - 0.2 * Math.sin(t * 9), 0, -0.6); p.arms[0].rotation.set(-0.9 + 0.5 * Math.sin(t * 7), 0, 0.4); p.head.rotation.set(-0.15, 0.25 * Math.sin(t * 2.2), 0.12 * Math.sin(t * 5)); p.g.rotation.y = yaw + 0.5 + 0.2 * Math.sin(t * 1.4); p.mouth.scale.y = talkM(t, T.x1, T.bum - 0.1, 3.4) * 1.3; } }
    const cp = cocoState(t); if (cp && t < T.bum + 0.5) { COCO.visible = true; COCO.position.copy(cp); COCO.rotation.set(t * 9, t * 5, 0); } }
  // Günther
  { const p = THIEF, g = gState(t); resetP(p); FORK.visible = false; WURST.visible = true; WURST.material = MATS("#c86a4a", { roughness: 0.5 });
    if (g) { const gy = sceneIn(s, "gend", "end") ? HGT(...g.p) + 0.78 : HGT(...g.p); const yaw = g.mode === "run" ? faceTo([0, 0], [0.2, 1]) : g.mode === "end" ? -0.6 : -Math.PI / 2 + 0.35; place(p, g.p[0], gy, g.p[1], yaw);
      GRILL.visible = g.mode !== "end"; GRILL.position.set(G_P[0] + 0.9, HGT(...G_P), G_P[1] - 0.9); GRILL.rotation.y = 0.4;
      if (g.mode === "stand") { p.arms[1].rotation.set(-0.9, 0, 0.3); FORK.visible = true; FORK.rotation.x = 0.6; p.head.rotation.y = -0.4 + 0.3 * Math.sin(t * 1.3); p.g.rotation.y = -0.3; }
      else if (g.mode === "shout") { p.g.rotation.y = 0.25; p.arms[0].rotation.set(-2.5 + 0.3 * Math.sin(t * 8), 0, -0.4); p.arms[1].rotation.set(-1.0, 0, 0.3); FORK.visible = true; FORK.rotation.x = 0.7; p.head.rotation.x = -0.2; p.mouth.scale.y = talkM(t, T.d1, T.grill - 0.15, 3.2) * 1.3; }
      else if (g.mode === "fork" || g.mode === "hot") { FORK.visible = true; FORK.rotation.x = 0.05; p.arms[1].rotation.set(-1.15, 0, 0.1); p.arms[0].rotation.set(-0.4, 0, -0.3); p.g.rotation.x = 0.12; const burnt = t > T.brennt - 0.1; if (burnt) WURST.material = MATS("#1a1210", { roughness: 0.9 }); if (g.mode === "hot" || t > T.zack) { p.eyes.forEach((e) => (e.scale.y = 1.5)); p.mouth.scale.y = 2.6; p.head.rotation.x = 0.1; }
        if (g.mode === "hot" && t > T.latschen) { const j = Math.abs(Math.sin(t * 14)); p.g.position.y += j * 0.25; p.legs[0].rotation.x = -0.6 * j; p.legs[1].rotation.x = -0.6 * (1 - j); p.arms[0].rotation.set(-2.6, 0, -0.6); p.mouth.scale.y = 3; } }
      else if (g.mode === "run") { p.g.position.y += walkP(p, t, 14, 1.0) * 2; p.arms[0].rotation.set(-2.8, 0, -0.5); p.arms[1].rotation.set(-2.8, 0, 0.5); p.mouth.scale.y = 3; FORK.visible = false; const wd = HGT(p.g.position.x, p.g.position.z); if (wd < 0) p.g.position.y = wd * 0.6; }
      else if (g.mode === "end") { FORK.visible = true; FORK.rotation.x = 0.25; p.arms[1].rotation.set(-1.1, 0, 0.2); p.arms[0].rotation.set(-2.7 + 0.25 * Math.sin(t * 6), 0, -0.3); p.head.rotation.z = 0.15 * Math.sin(t * 2); p.mouth.scale.y = t > T.kohle - 0.2 ? 2.4 : 1.3; WURST.material = MATS("#a8502e"); }
      // Füße (Badelatschen schmelzen)
      const melt = ramp(t, T.latschen - 0.1, T.mit); p.legs.forEach((l) => { const f = l.knee && l.knee.children[1]; if (f) { f.scale.y = 0.075 * (1 - 0.7 * melt); f.material = MATS(melt > 0.4 ? "#c83a7a" : "#ff4fa0"); } }); } }
  { const p = THIEF; if (p.g.visible && sceneIn(s, "gend", "end")) { RACK.visible = true; RACK.position.set(GEND[0] - 0.75, HGT(...GEND) + 0.82, GEND[1] + 0.55); } else RACK.visible = false; }
  { const on = false; STARS.forEach((st, k) => { st.visible = on; if (!on) return; const hh = headPos(KUMPEL), a = t * 7 + k * Math.PI * 2 / STARS.length; st.position.set(hh.x + Math.cos(a) * 0.32, hh.y + 0.42 + 0.04 * Math.sin(a * 2), hh.z + Math.sin(a) * 0.32); st.rotation.set(t * 5, t * 3 + k, 0); st.scale.setScalar(0.07); }); }
}
// Grillrost direkt auf der Lava (Ende)
const RACK = new THREE.Group(); SC.add(RACK); RACK.visible = false; { const m = MATS("#9a9aa2", { metalness: 0.6, roughness: 0.35 }); for (let k = 0; k < 7; k++) PM(PG.cyl, m, 0.012, 0.9, 0.012, -0.35 + k * 0.12, 0, 0, RACK, Math.PI / 2); for (const z of [-0.42, 0.42]) PM(PG.cyl, m, 0.015, 0.84, 0.015, 0.01, 0, z, RACK, 0, Math.PI / 2); for (let k = 0; k < 4; k++) PM(PG.cap, MATS(k % 2 ? "#b8502e" : "#c86a4a"), 0.05, 0.13, 0.05, -0.25 + k * 0.17, 0.04, 0, RACK, Math.PI / 2); }
// ---------- Welt-Update ----------
function updateWorld(t, s) { const ws = WSs(t), glob = isGlobe(s); if (glob) return;
  // Palmen: Wind + Beben
  const q = QUAKE(t); PALMS.forEach((P, k) => { P.sway.rotation.z = 0.03 * Math.sin(ws * 1.1 + k) + q * 0.06 * Math.sin(t * 17 + k); P.sway.rotation.x = 0.02 * Math.sin(ws * 0.9 + k * 2) + q * 0.04 * Math.sin(t * 13 + k * 3); P.top.rotation.y = 0.05 * Math.sin(ws * 1.4 + k); });
  if (KPALM.cocos[0]) KPALM.cocos[0].visible = t < T.x1 - 0.45;
  // Lava frisst Häuser/Palmen/Strandkram (Wochen später)
  const f2 = F2(t), fzAt = (x) => lerp(-130, SHORE(x) + 10, f2) - 14 * LNOISE(x * 0.013, 0);
  const [za, zb] = ZR()[3];
  for (const h of HOUSES) { if (h.tc == null) { const f2c = (h.z + 2 + 14 * LNOISE(h.x * 0.013, 0) + 130) / (SHORE(h.x) + 10 + 130); h.tc = lerp(za, zb, clamp(f2c)); h.burn = h.tc; }
    const k = clamp((t - h.tc) / 0.25); h.g.visible = t < h.tc + 0.25; h.g.position.y = h.y0 - k * 2; }
  for (const P of PALMS) { const lav = (f2 > 0 && P.x > -50 && fzAt(P.x) > P.z) || inLava(P.x, P.z, F1(t)); P.g.visible = !lav; }
  BEACH.visible = f2 <= 0; BEACH.children.forEach((c) => { c.visible = !inLava(c.position.x, c.position.z, F1(t)); });
  // Autos
  CARS.forEach((c, k) => { const fl = t > T.reisst, on = t < T.nur && (!fl || sceneIn(s, "flee", "erupt")); c.g.visible = on; if (!on) return; const dir = fl ? 1 : (c.lane ? 1 : -1), x = fl ? c.x0 + (t - T.reisst) * 14 : -40 + (((c.x0 + 40 + dir * ws * 8) % 200) + 200) % 200, z = ROADZ(x) + (c.lane ? -1.8 : 1.8); c.g.position.set(x, HGT(x, z) + 0.05, z); c.g.rotation.set(0, -dir * Math.PI / 2, 0); });
  updParticles(t, s);
  { const A = ANCHOR; resetP(A); A.arms.forEach((a, k) => { a.rotation.x = -0.75; a.rotation.z = (k ? -1 : 1) * 0.12; }); A.mouth.scale.y = talkM(t, T.n1 + 0.05, T.heiss - 0.15, 2.2); A.head.rotation.x = 0.05 * Math.sin(t * 2.2); A.head.rotation.y = 0.06 * Math.sin(t * 1.3); }
}
// ---------- Rendern ----------
let ready = false, pending = 0, HOOKF = 0, HOOKW = 0;
const HOOKC = [0.76, 1.52];
function hookMap(t) { if (t >= T.s1) return null; if (t < 0.76) return lerp(T.fuenfzig - 0.4, T.fuenfzig + 0.4, t / 0.76); if (t < 1.52) return lerp(T.brennt - 0.35, T.brennt + 0.45, (t - 0.76) / 0.76); return lerp(T.zischt - 0.5, T.zischt + 0.35, (t - 1.52) / (T.s1 - 1.52)); }
const HOOKS = () => [[0, "fount", T.lava1 - 0.1, T.n1], [0.76, "grill2", T.zack - 0.1, T.latschen - 0.1], [1.52, "sea1", T.meer, T.wolke - 0.1]];
function renderAt(t) { const hm = hookMap(t); if (hm != null) { HOOKF = 1; HOOKW = Math.max(0, 1 - Math.min(...HOOKC.map((c) => Math.abs(t - c))) / 0.09) * 0.8; const H_ = HOOKS().filter((x) => t >= x[0]).pop(); renderCore(hm, { n: H_[1], a: H_[2], b: H_[3] }); HOOKF = 0; return; } renderCore(t); }
function renderCore(t, sOver) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; RED = 0;
  const s = sOver || sceneAt(t); updatePeople(t, s); setupCamera(t, s); updatePeople(t, s); updateWorld(t, s); lights(t, s); CAM.updateMatrixWorld(true);
  R3.setClearColor(0x000000, 1);
  if (s.n === "news") { NCAM.position.set(60, 40, 90); NCAM.lookAt(VX, VTOP + 30, VZ); R3.setRenderTarget(NRT); R3.render(SC, NCAM); R3.setRenderTarget(null); }
  const src = render3D();
  const lava = sceneIn(s, "fount", "flowc", "walk", "gstay", "gclose", "grill1", "grill2", "feet", "sea1", "laze", "gend");
  composite(src, { tint: s.n === "laze" ? "rgba(255,120,60,0.2)" : isGlobe(s) ? "rgba(140,170,255,0.08)" : lava ? "rgba(255,140,80,0.16)" : "rgba(255,200,140,0.12)", vig: 0.4, soft: s.n === "laze" ? 0.2 : 0.06, bloom: s.n === "news" ? 0.2 : lava ? 0.55 : 0.36, blur: 7, mid0: 0.22, mid1: 0.8, speed: inZR(t) ? 0.35 : 0 });
  screen();
  for (const [t0, k, d] of [[T.reisst, 0.75, 0.35], [T.s1, 0.5, 0.2], [T.zischt - 0.1, 0.4, 0.25]]) if (t > t0 && t < t0 + d) WHITE = Math.max(WHITE, k * (1 - (t - t0) / d));
  if (!HOOKF) for (const c of CUTS()) if (Math.abs(t - c) < 0.07) BLACK = Math.max(BLACK, 0.5 * (1 - Math.abs(t - c) / 0.07));
  if (HOOKF) WHITE = Math.max(WHITE, HOOKW);
  if (WHITE > 0) { ctx.fillStyle = s.n === "erupt" ? "#ffd8a0" : "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  if (!HOOKF) labels(t, s);
  if (!HOOKF) hud(t, s);
  if (s.n === "kumpel") { const d = t - (T.x1 + 0.08); if (d > -0.01 && d < 0.6) comicBurst(d, "BONK!", "#ffe11a", { pos: headPos(KUMPEL).add(V3(0, 0.7, 0)) }); }
  if (s.n === "grill2") { const d = t - (T.zack + 0.05); if (d > -0.01 && d < 0.6) comicBurst(d, "ZISCH!", "#ff7a2a", { pos: WURST.getWorldPosition(_w.set(0, 0, 0)).clone() }); }
  if (s.n === "feet") { const d = t - (T.mit - 0.3); if (d > -0.01 && d < 0.6) comicBurst(d, "AUA!", "#ff4a4a", THIEF); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.CAMOV = null; window.DBG2 = () => ({ G_P, G_EX, G_Z, w: WURST.getWorldPosition(V3()).toArray(), th: THIEF.g.position.toArray(), vis: THIEF.g.visible, cam: CAM.position.toArray() }); window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); try { await document.fonts.load('40px "Noto Color Emoji"', "🌋🌴🔥🚶🏝️🖤❄️💨🌍⚠"); } catch (e) {} await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
// Comic-Treffer + Schwindel-Sterne
const STARS = []; { const g = new THREE.OctahedronGeometry(1, 0); for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(g, MATS("#ffd21a", { emissive: "#ffb400", emissiveIntensity: 0.9 })); m.visible = false; SC.add(m); STARS.push(m); } }
function comicBurst(d, word, col, P) { const h = (P.pos ? P.pos.clone() : headPos(P)).project(CAM); if (h.z > 1) return; const x = clamp((h.x * 0.5 + 0.5) * W, 300, W - 300), y = clamp((-h.y * 0.5 + 0.5) * H, 420, 900) - 60, sc = (d < 0.12 ? back(d / 0.12) : 1) * (1 + 0.08 * d) * (word.length > 5 ? 0.8 : 1);
  screen(); ctx.save(); ctx.globalAlpha = 1 - ramp(d, 0.4, 0.55); ctx.translate(x, y); ctx.rotate(-0.15); ctx.scale(sc, sc);
  ctx.beginPath(); for (let k = 0; k < 28; k++) { const r = k % 2 ? 120 : 200 + 20 * Math.sin(k * 7.3), an = k / 28 * Math.PI * 2; ctx.lineTo(Math.cos(an) * r * (word.length > 5 ? 1.5 : 1.15), Math.sin(an) * r * 0.8); } ctx.closePath();
  ctx.fillStyle = "#fff"; ctx.strokeStyle = "#1a0f10"; ctx.lineWidth = 14; ctx.lineJoin = "round"; ctx.stroke(); ctx.fill();
  ctx.font = "900 118px Nunito"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 18; ctx.strokeText(word, 0, 6); ctx.fillStyle = col; ctx.fillText(word, 0, 6); ctx.restore(); }
