// ===== Video 29: Was passiert, wenn der Mond plötzlich verschwindet? – Nächte, Gezeiten, Korallen, Finsternis, Erdachse, Günthers Balkon =====
let BLACK = 0, WHITE = 0, RED = 0;
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, -(tz - z));
const pitTo = (x, y, z, tx, ty, tz) => Math.atan2(ty - y, Math.hypot(tx - x, tz - z));
const L = (t, x, y, z, tx, ty, tz, fov) => [t, x, y, z, yawTo(x, z, tx, tz), pitTo(x, y, z, tx, ty, tz), fov];
const LD = (t, x, y, z, d, fov) => L(t, x, y, z, x + d.x, y + d.y, z + d.z, fov);
const _v = V3(), _w = V3();
const headPos = (p) => p.head.getWorldPosition(_v.set(0, 0, 0)).clone();
const pl = (K, x) => { if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) return lerp(K[i - 1][1], K[i][1], (x - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };
// ---------- Zeit ----------
const ZR = () => [[T.s1 + 0.05, T.fturm - 0.1], [T.meer + 0.3, T.klein - 0.05], [T.nordsee - 0.1, T.tiere - 0.05], [T.mio - 0.1, T.jahres - 0.05]];
const inZR = (t) => ZR().some(([a, b]) => t > a && t < b);
const HK = () => [[T.s1, 18.4], [T.fturm - 0.1, 21.8], [T.x1 + 3, 21.9], [T.flut, 22.0], [T.meer + 0.3, 30.0], [T.klein - 0.05, 36.3], [T.nordsee - 0.1, 702.0], [T.tiere - 0.05, 708.3], [T.finster, 2076.5], [T.achse, 2076.6], [T.wer, 2087.2], [T.ende, 2087.4]];
let _HK = null; const HRS = (t) => pl(_HK || (_HK = HK()), t);
const POP = () => T.pl + 0.12;
// ---------- Himmelsrichtungen ----------
const C_RISE = [95, 3.5, 95];
const MAZ = (() => { const d = V3(FTC[0] + 6 - C_RISE[0], 0, FTC[1] - 10 - C_RISE[2]).normalize(); return d; })();
function moonDir(t) { const el = (t < T.fturm ? lerp(14, 44, eio(ramp(t, T.s1, T.fturm))) : 44) * Math.PI / 180; return V3(MAZ.x * Math.cos(el), Math.sin(el), MAZ.z * Math.cos(el)).normalize(); }
const moonOn = (t) => t < POP();
// ---------- Orte ----------
const MEB_P = [5.6, 9.6], SEATY = 0.49, KUP = [7.3, 11.3];
const GLOBES = ["gtide", "gtide2", "gaxis", "gtilt", "gice"];
const isGlobe = (s) => GLOBES.includes(s.n);
const isNord = (s) => s.n === "nord0" || s.n === "nord";
const isReef = (s) => ["reef1", "spawn", "chaos"].includes(s.n);
const isDay = (s) => ["eclipse", "sunmoon"].includes(s.n) || isNord(s);
// ---------- Szenen (Endzeit, Name) ----------
const SCN = () => [[T.fturm - 0.1, "drone"], [T.pl - 0.15, "rise"], [T.weg + 0.35, "plopp"], [T.x1, "street"], [T.dunkel, "kumpel"], [T.dafuer - 0.1, "split"], [T.flut, "stars"], [T.meer + 0.3, "gtide"], [T.klein, "nord0"], [T.nordsee - 0.1, "gtide2"], [T.tiere, "nord"], [T.nacht - 0.3, "reef1"], [T.verpassen - 0.5, "spawn"], [T.finster, "chaos"], [T.denn - 0.1, "eclipse"], [T.achse, "sunmoon"], [T.mio - 0.1, "gaxis"], [T.jahres, "gtilt"], [T.wer, "gice"], [T.frag - 0.1, "wer"], [T.s10, "gbal"], [T.s11, "read"], [1e9, "end"]];
let _SCN = null; function sceneAt(t) { const S = _SCN || (_SCN = SCN()); for (let i = 0; i < S.length; i++) if (t < S[i][0]) return { n: S[i][1], a: i ? S[i - 1][0] : 0, b: S[i][0] }; }
const CUTS = () => (_SCN || (_SCN = SCN())).slice(0, -1).map((s) => s[0]);
const sceneIn = (s, ...n) => n.includes(s.n);
// ---------- Gezeiten ----------
const TIDEH = (t, s) => { if (s.n === "nord0") { const u = ramp(t, s.a, s.b); return -1.5 + 1.5 * (1 - Math.cos(u * Math.PI * 2.0 + 0.2)) ; } const u = ramp(t, s.a, s.b); return -1.5 + 0.5 * (1 - Math.cos(u * Math.PI * 2.0 + 0.2)); };
// ---------- Kamera ----------
const GC = () => GLO.position;
function gcam(t, el, az, dist, fov, ty = 0, tx = 0) { dist *= 1.65; const g = GC(), c = Math.cos(el); return L(t, g.x + Math.sin(az) * c * dist, g.y + Math.sin(el) * dist, g.z + Math.cos(az) * c * dist, g.x + tx, g.y + ty, g.z, fov); }
const BALW = () => BALC.localToWorld(V3(0, 0, 0));
function camFor(s, t) {
  const u = eio(ramp(t, s.a, s.b)), lu = ramp(t, s.a, s.b), ox = NORD.position.x, rx = REEF.position.x;
  switch (s.n) {
    case "drone": return L(t, lerp(170, 120, u), lerp(120, 80, u), lerp(190, 140, u), FTC[0], lerp(120, 150, u), FTC[1], 52);
    case "rise": { const m = moonDir(t).add(V3(0, lerp(-0.2, -0.08, u), 0)); return LD(t, C_RISE[0] - 6, C_RISE[1] + 1, C_RISE[2] - 6, m, lerp(52, 34, u)); }
    case "plopp": { const m = moonDir(t); return LD(t, C_RISE[0] - 6, C_RISE[1] + 1, C_RISE[2] - 6, m.clone().add(V3(0, -0.06, 0)), lerp(30, 26, u)); }
    case "street": return L(t, lerp(17, 16, u), lerp(2.6, 2.2, u), lerp(21, 19, u), 0, 3.6, 2, 56);
    case "kumpel": { const h = headPos(KUMPEL), y = KUMPEL.g.rotation.y, f = [Math.sin(y), Math.cos(y)], d = lerp(2.3, 1.7, u); return L(t, h.x + f[0] * d + f[1] * 0.6, h.y - lerp(0.5, 0.35, u), h.z + f[1] * d - f[0] * 0.6, h.x, h.y + 0.15, h.z, 50); }
    case "split": return L(t, lerp(46, 40, u), lerp(34, 30, u), lerp(70, 62, u), -20, 18, -40, 60);
    case "stars": return L(t, 4, 24, 30, lerp(60, 70, u), lerp(30, 160, eio(lu)), lerp(90, 110, u), 64);
    case "gtide": return gcam(t, lerp(0.75, 0.68, u), lerp(-0.25, 0.05, u), lerp(140, 132, u), 46, 0, 8);
    case "nord0": return L(t, ox + lerp(5, 3, u), lerp(4.5, 4.0, u), lerp(-11, -9.5, u), ox - 3, 0.3, -1.5, 50);
    case "gtide2": return gcam(t, 0.7, lerp(0.05, -0.15, u), lerp(132, 126, u), 46, 0, 8);
    case "nord": return L(t, ox + lerp(-9, -7, u), lerp(4.5, 4.0, u), lerp(-10, -9, u), ox - 3, 0.3, -1.5, 50);
    case "reef1": return L(t, rx + lerp(-10, -5, u), lerp(3.5, 3.0, u), lerp(16, 11, u), rx, lerp(3, 5, u), -6, 62);
    case "spawn": return L(t, rx + lerp(7, 8, u), lerp(4.5, 5, u), lerp(9, 8, u), rx, lerp(3, 5, u), -5, 62);
    case "chaos": return L(t, rx + lerp(-4, -7, u), lerp(4, 5, u), lerp(10, 12, u), rx, 3, -6, 62);
    case "eclipse": return L(t, lerp(3.6, 4.2, u), lerp(0.9, 1.1, u), lerp(17.2, 16.4, u), 6.0, 2.6, 9.8, 54);
    case "sunmoon": { const sd = sunDirFor(s, t); return LD(t, 6, 1.6, 12, sd, lerp(26, 20, u)); }
    case "gaxis": return gcam(t, 0.18, lerp(-0.3, -0.1, u), lerp(140, 128, u), 46);
    case "gtilt": return gcam(t, 0.12, -0.1, lerp(128, 140, u), 48);
    case "gice": return gcam(t, lerp(0.75, 0.82, u), 0.18, lerp(120, 100, u), 42);
    case "wer": { const b = BALW(); return L(t, b.x + lerp(-26, -12, u), lerp(7, 10, u), b.z - lerp(26, 20, u), b.x - 1.5, b.y + 1.6, b.z, 50); }
    case "gbal": { const b = BALW(); return L(t, b.x + lerp(3.6, 3.0, u), b.y + 1.9, b.z - lerp(6.5, 5.6, u), b.x - 0.3, b.y + 1.5, b.z - 1.2, 52); }
    case "read": { const b = BALW(); return L(t, b.x + lerp(-1.0, 1.6, u), b.y + lerp(2.2, 2.0, u), b.z - lerp(4.6, 4.0, u), b.x + 0.1, b.y + 1.15, b.z - 0.9, 52); }
    case "end": { const b = BALW(), w = eio(ramp(t, s.a, T.ende)); return L(t, b.x + lerp(1.6, 30, w), b.y + lerp(2.2, 30, w), b.z - lerp(3.6, 60, w), b.x - 1, b.y + lerp(1, 0, w), b.z - 1, lerp(52, 58, w)); }
  }
  return L(t, 10, 5, 20, 0, 0, 0, 60); }
function shakeAmp(t) { let a = 0; for (const [t0, k, d] of [[POP(), 0.6, 0.4]]) if (t > t0 && t < t0 + d) a += k * (1 - (t - t0) / d) ** 2; return a; }
function setupCamera(t, s) { const [, x, y, z, yaw, pitch, fov, roll = 0] = camFor(s, t), a = shakeAmp(t);
  CAM.position.set(x + noise(t * 28, 1) * 0.04 * a, y + noise(t * 28, 2) * 0.04 * a, z); CAM.fov = fov; CAM.near = isGlobe(s) ? 1 : 0.1; CAM.far = 20000; CAM.updateProjectionMatrix(); CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch + noise(t * 24, 3) * 0.02 * a, -yaw + noise(t * 24, 4) * 0.02 * a, roll + Math.sin(t * 0.45) * 0.006 + noise(t * 20, 5) * 0.03 * a); CAM.updateMatrixWorld(true); }
// ---------- Licht + Himmel ----------
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
const mixC = (c, a, b, k) => c.set(a).lerp(_c2.set(b), clamp(k));
function sunDirFor(s, t) { if (sceneIn(s, "eclipse", "sunmoon")) return V3(0.35, 0.8, 0.5).normalize(); if (isNord(s)) return V3(0.5, 0.55, -0.66).normalize();
  if (s.n === "drone") { const el = lerp(6, -8, ramp(t, T.s1, T.fturm)) * Math.PI / 180; return V3(-MAZ.x * Math.cos(el), Math.sin(el), -MAZ.z * Math.cos(el)).normalize(); }
  return V3(-MAZ.x, -0.3, -MAZ.z).normalize(); }
function focusOf(t, s) { switch (s.n) { case "street": case "kumpel": case "eclipse": case "sunmoon": return V3(5.6, 0, 9.6); case "nord0": case "nord": return V3(NORD.position.x - 3, 0, -2); case "wer": case "gbal": case "read": case "end": return BALW(); } return V3(0, 0, 0); }
let SPLITDARK = 0;
function lights(t, s) {
  const glob = isGlobe(s), nord = isNord(s), reef = isReef(s), city = !glob && !nord && !reef;
  const sd = sunDirFor(s, t), e = sd.y, day = clamp((e + 0.05) / 0.3), gold = clamp(1 - Math.abs(e - 0.06) / 0.16), night = clamp(-e / 0.12);
  const mOn = s.n === "split" ? !SPLITDARK : moonOn(t) && city, md = moonDir(t);
  SKY.visible = !glob && !reef; CITY.visible = city; GBIG.visible = city; NORD.visible = nord; REEF.visible = reef; CLOUDS.forEach((c) => (c.visible = (city || nord) && day > 0.3)); GLO.visible = glob; SUNSP.visible = !glob && !reef && e > -0.05; SUNSP2.visible = glob;
  // Himmel
  mixC(skyU.top.value, "#03060f", "#2f6ec0", day); skyU.top.value.lerp(_c1.set("#3a4a8a"), gold * 0.5);
  mixC(skyU.hor.value, "#0e1428", "#cfe2f2", day); skyU.hor.value.lerp(_c1.set("#ff9a5a"), gold * 0.75);
  if (mOn && night > 0.3) { skyU.top.value.lerp(_c1.set("#13254a"), 0.7 * night); skyU.hor.value.lerp(_c1.set("#2a3c66"), 0.65 * night); }
  skyU.sunD.value.copy(sd); skyU.sunK.value = clamp(e * 8 + 0.6); skyU.dark.value = 0;
  const starK = glob ? 1 : city ? clamp(night * 1.2) * (mOn ? 0.18 : 1.0) * (s.n === "stars" ? 1.6 : 1) : 0;
  STARM.forEach((m, k) => (m.opacity = clamp(starK) * (k ? 0.7 : 1))); STARF.visible = starK > 0.02; STARF.quaternion.setFromAxisAngle(POLE, -t * 0.01);
  SUNSP.position.copy(CAM.position).addScaledVector(sd, 5000); SUNSP.material.opacity = clamp((e + 0.05) * 10); SUNSP.scale.setScalar(s.n === "sunmoon" ? 700 : 1300);
  CLOUDS.forEach((c) => { c.material.color.set("#ffffff").lerp(_c1.set("#ffb080"), gold * 0.7).lerp(_c2.set("#20263a"), night); });
  // Mond am Himmel
  const pd = t - POP(), mvis = city && (mOn || (pd >= 0 && pd < 0.12));
  SKYMOON.visible = mvis; MHALO.visible = mvis; if (mvis) { const ms = 160 * (pd < 0 ? 1 : pd < 0.05 ? 1 + 2.4 * pd : lerp(1.12, 0, (pd - 0.05) / 0.07)); SKYMOON.position.copy(CAM.position).addScaledVector(md, 3000); SKYMOON.scale.setScalar(Math.max(0.01, ms)); SKYMOON.rotation.set(0.2, 2.4, 0); MHALO.position.copy(SKYMOON.position); MHALO.scale.setScalar(ms * 5.5); MHALO.material.opacity = 0.85; }
  // Funken
  SPARK.forEach((sp, k) => { const on = city && pd > 0 && pd < 0.9 && sceneIn(s, "plopp"); sp.visible = on; if (!on) return; const a = rnd(k, 61) * 6.283, b = (rnd(k, 62) - 0.5) * 2, dir = V3(Math.cos(a), b * 0.6, Math.sin(a)).normalize(), c = CAM.position.clone().addScaledVector(md, 3000); sp.position.copy(c).addScaledVector(dir, 160 + pd * (300 + 400 * rnd(k, 63))); sp.scale.setScalar(110 * (1 - pd / 0.9)); sp.material.opacity = 1 - pd / 0.9; });
  // Nebel
  FOG.color.copy(skyU.hor.value); FOG.near = 80; FOG.far = 900; if (sceneIn(s, "drone", "split", "end", "wer")) { FOG.near = 200; FOG.far = 2000; }
  if (nord) { FOG.near = 60; FOG.far = 500; }
  if (reef) { FOG.color.set("#0b4a66"); FOG.near = 3; FOG.far = 48; }
  SC.fog = glob ? null : FOG; GBM.color.copy(FOG.color);
  // Licht
  HEMI.color.set("#c8daff").lerp(_c1.set("#ffd0b0"), gold * 0.5); HEMI.groundColor.set("#6a5a4a"); HEMI.intensity = glob ? 0.15 : lerp(0.2, 1.0, day) + 0.15 * gold;
  SUNL.color.set("#fff2dc").lerp(_c1.set("#ffa050"), gold); SUNL.intensity = glob ? 0 : 3.0 * day; R3.toneMappingExposure = glob ? 1.0 : lerp(1.1, 0.95, day);
  MOONL.intensity = city && mOn ? 2.2 * night : 0; MOONL.position.copy(focusOf(t, s)).addScaledVector(md, 150); MOONL.target.position.copy(focusOf(t, s));
  if (city && night > 0.5) { HEMI.intensity = mOn ? 0.85 : 0.12; HEMI.color.set(mOn ? "#9ab4ff" : "#6a78a8"); if (s.n === "split") R3.toneMappingExposure = SPLITDARK ? 0.65 : 1.1; }
  SC.environmentIntensity = city ? lerp(mOn ? 0.5 : 0.18, 1, day) * (s.n === "split" && SPLITDARK ? 0.6 : 1) : 1; MLAMPL.distance = 14;
  if (reef) { HEMI.color.set("#8ae8ff"); HEMI.groundColor.set("#0a3040"); HEMI.intensity = 1.0; SUNL.intensity = 0.7; SUNL.color.set("#bff4ff"); }
  const F = focusOf(t, s), r = sceneIn(s, "drone", "split") ? 60 : 26; Object.assign(SUNL.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 20, far: 300 }); SUNL.shadow.camera.updateProjectionMatrix();
  const sl = e > 0.03 ? sd : reef ? V3(0.2, 1, 0.1).normalize() : V3(sd.x, 0.03, sd.z).normalize(); SUNL.position.set(F.x + sl.x * 120, F.y + sl.y * 120, F.z + sl.z * 120); SUNL.target.position.copy(F);
  FACMS.forEach((m) => (m.emissiveIntensity = 0.95 * night)); BGM.forEach((m) => (m.emissiveIntensity = 0.95 * night)); SHOPMS.forEach((m) => (m.emissiveIntensity = 0.2 + 0.6 * night)); LAMPS.forEach((l) => (l.material.emissiveIntensity = 2.4 * night));
  if (CLKR) CLKR.rotation.y = -HRS(t) * Math.PI / 12;
  WATER.visible = city;
  // Mond-Lampe am Balkon
  const lampOn = sceneIn(s, "wer", "gbal", "read", "end") || (s.n === "hook3"); MLAMP.visible = lampOn; MHALO2.visible = lampOn; MLAMPL.intensity = lampOn ? 2.5 : 0;
  // Nordsee
  if (nord) { const h = TIDEH(t, s); NSEA.position.y = h; NWT.offset.set(t * 0.01, t * 0.004); GHOSTL.visible = s.n === "nord" && t > T.meter - 0.6; }
  // Riff
  UWL.intensity = reef ? 30 : 0; UWL.position.set(CAM.position.x, 10, CAM.position.z);
  RAYS.forEach((m, k) => { m.visible = reef; if (!reef) return; m.position.set(REEF.position.x - 8 + k * 1.7 + 2 * Math.sin(k * 3.1), -4, -16 + (k % 5) * 3.5); m.rotation.set(0.25 * Math.sin(k), 0.8 + 0.3 * Math.sin(k * 2), 0.18); m.material.opacity = 0.3 + 0.2 * Math.sin(t * 1.5 + k * 1.7); });
  if (glob) globeUpdate(t, s); }
// ---------- Globus ----------
const B_LON = 13.4 * Math.PI / 180, FACE = (lonRad) => -(Math.PI / 2 + lonRad);
const GM_DIR = V3(0.42, 0.84, 0.34).normalize(), GS_DIR = V3(-0.92, 0.25, 0.3).normalize(), GM_D = 78;
function tiltAt(t, s) { if (s.n === "gaxis") return 23.4 + 0.9 * Math.sin((t - s.a) * 2.2); if (s.n === "gtilt") { const u = ramp(t, s.a, s.b); return 23.4 + 42 * Math.sin(u * 9.0) * Math.min(1, u * 3) + 14 * noise(u * 14, 5); } if (s.n === "gice") return 23.4; return 0; }
function globeUpdate(t, s) { let spin = FACE(B_LON) + 0.3, sun = V3(0.55, 0.35, 0.76).normalize(), amb = 0.14, ice = 78, hot = 0, tide = 0, tdir = GM_DIR, moon = false;
  if (s.n === "gtide") { moon = true; tide = 0.17; spin += (t - s.a) * 0.25; sun = V3(0.3, 0.45, 0.84).normalize(); }
  else if (s.n === "gtide2") { const k = eio(ramp(t, T.sonne - 0.35, T.sonne + 0.5)); tide = lerp(0.17, 0.06, eio(ramp(t, T.sonne - 0.2, T.drittel + 0.2))); tdir = GM_DIR.clone().lerp(GS_DIR, k).normalize(); sun = V3(-0.75, 0.3, 0.6).normalize(); spin += (t - s.a) * 0.25 + 1.2; }
  else if (s.n === "gaxis" || s.n === "gtilt") { spin += (t - s.a) * (s.n === "gtilt" ? 9 : 0.8); sun = V3(0.45, 0.25, 0.86).normalize(); amb = 0.18; }
  else if (s.n === "gice") { spin = FACE(B_LON) + 0.05; const a = eio(ramp(t, T.eis - 0.9, T.eis + 0.3)), b = eio(ramp(t, T.hitze - 0.8, T.hitze + 0.2)); ice = lerp(lerp(78, 46, a), 88, b); hot = b; sun = V3(0.35, 0.6, 0.72).normalize(); amb = 0.2; }
  GTILT.rotation.set(0, 0, -tiltAt(t, s) * Math.PI / 180); GLOBE.rotation.set(0, spin, 0); GLOU.uSun.value.copy(sun); GLOU.uAmb.value = amb; GLOU.uIce.value = ice; GLOU.uHot.value = hot;
  AXIS.visible = sceneIn(s, "gaxis", "gtilt");
  GMOON.visible = moon; GMOON.position.copy(GM_DIR).multiplyScalar(GM_D); GMOON.rotation.y = t * 0.2; GMU.uSun.value.copy(sun);
  TIDE.visible = tide > 0; TIDE.quaternion.setFromUnitVectors(V3(1, 0, 0), tdir); TIDE.scale.set(1 + tide * 1.6, 1 - tide * 0.3, 1 - tide * 0.3); TIDE.material.uniforms.uO.value = 1.0;
  SUNSP2.visible = false;
  BPIN.visible = sceneIn(s, "gice", "gaxis"); BPIN.scale.setScalar(1 + 0.25 * Math.abs(Math.sin(t * 5))); }
// 2D-Beschriftungen
function proj(v) { const p = v.clone().project(CAM); return p.z > 1 ? null : [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H]; }
function tag2d(x, y, str, col, sz = 46, bg = "#0c1420E0") { ctx.save(); ctx.font = `900 ${sz}px Nunito`; const w = ctx.measureText(str).width + 44; rrect(x - w / 2, y - sz * 0.75, w, sz * 1.5, 20, bg, { lw: 5, stroke: col }); text(str, x, y + 2, sz, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
const popIn = (t, t0) => back(clamp((t - t0) / 0.3));
function tagAt(t, t0, x, y, str, col, sz = 62, t1 = 1e9) { if (t < t0 || t > t1) return; const k = popIn(t, t0) * (1 - ramp(t, t1 - 0.2, t1)); if (k < 0.01) return; screen(); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); tag2d(0, 0, str, col, sz); ctx.restore(); }
function dashCircle(x, y, r, col, lw = 8) { screen(); ctx.save(); ctx.setLineDash([22, 16]); ctx.lineDashOffset = -TNOW * 60; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); }
function arrow2d(x0, y0, x1, y1, col, lw = 12) { screen(); ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); const a = Math.atan2(y1 - y0, x1 - x0); ctx.beginPath(); ctx.moveTo(x1 + Math.cos(a) * 18, y1 + Math.sin(a) * 18); ctx.lineTo(x1 + Math.cos(a + 2.4) * 34, y1 + Math.sin(a + 2.4) * 34); ctx.lineTo(x1 + Math.cos(a - 2.4) * 34, y1 + Math.sin(a - 2.4) * 34); ctx.fill(); ctx.restore(); }
function labels(t, s) { GLO.updateMatrixWorld(true);
  const gp = proj(GLO.position.clone()), mp = proj(GLO.position.clone().addScaledVector(GM_DIR, GM_D));
  if (s.n === "gtide") { if (mp) tagAt(t, s.a + 0.2, mp[0], mp[1] - 150, "🌕 MOND", "#fff2c0", 50); if (mp && gp && t > T.zieht - 0.1) { const k = clamp((t - T.zieht + 0.1) / 0.4), q = [lerp(gp[0], mp[0], 0.55), lerp(gp[1], mp[1], 0.55)]; screen(); ctx.save(); ctx.globalAlpha = k; arrow2d(q[0], q[1], lerp(q[0], mp[0], 0.45), lerp(q[1], mp[1], 0.45), "#ffd21a"); ctx.restore(); } tagAt(t, T.meer - 0.1, 540, 470, "🌊 FLUTBERG", "#6ad0ff", 62); }
  if (s.n === "gtide2") { if (mp) { dashCircle(mp[0], mp[1], 95, "#ffffffb0"); tagAt(t, s.a + 0.1, mp[0], mp[1], "❌", "#ff5a4a", 54); } screen(); ctx.save(); ctx.globalAlpha = clamp((t - T.sonne + 0.5) / 0.3); ctx.font = '120px "Noto Color Emoji"'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("☀️", 110, gp ? gp[1] - 60 : 900); ctx.restore(); if (gp && t > T.sonne - 0.2) { const k = clamp((t - T.sonne + 0.2) / 0.4); screen(); ctx.save(); ctx.globalAlpha = k; arrow2d(gp[0] - 330, gp[1] - 40, 190, gp[1] - 55, "#ffd21a"); ctx.restore(); } tagAt(t, T.drittel - 0.1, 540, 470, "GEZEITEN −⅔", "#ffd21a", 70); }
  if (s.n === "gaxis") { tagAt(t, T.erdachse - 0.1, 540, 470, "ERDACHSE 23,4°", "#ffd21a", 64); }
  if (s.n === "gtilt") { tagAt(t, s.a + 0.15, 540, 470, "⚠ ACHSE KIPPT", "#ff5a4a", 66); }
  if (s.n === "gice") { const bp = BPIN.getWorldPosition(_w.set(0, 0, 0)).clone(), q = proj(bp); if (q) tagAt(t, s.a + 0.2, q[0], q[1] - 70, "BERLIN", "#ff5a4a", 40); tagAt(t, T.eis - 0.2, 540, 470, "❄️ MONATELANG EIS", "#bfe8ff", 60, T.hitze - 0.6); tagAt(t, T.hitze - 0.3, 540, 470, "🔥 MONATELANG HITZE", "#ff9a4a", 60); }
  if (s.n === "split") { screen(); ctx.save(); ctx.fillStyle = "#ffffff"; ctx.fillRect(W / 2 - 4, 0, 8, H); ctx.restore(); tagAt(t, s.a + 0.1, 270, 470, "🌕 MIT MOND", "#fff2c0", 46); tagAt(t, s.a + 0.3, 810, 470, "🌑 OHNE MOND", "#9fb0e0", 46); }
  if (isNord(s)) tagAt(t, s.a + 0.1, 540, 470, s.n === "nord0" ? "🌕 MIT MOND" : "🌑 OHNE MOND", s.n === "nord0" ? "#fff2c0" : "#9fb0e0", 54);
  if (s.n === "nord" && t > T.meter - 0.6) { const g = proj(NORD.localToWorld(V3(5, 1.5, -1.7))); if (g) tagAt(t, T.meter - 0.5, Math.min(860, g[0] + 60), g[1] - 60, "FRÜHER: 3 m", "#ff5a4a", 44); }
  if (s.n === "reef1") tagAt(t, s.a + 0.2, 540, 470, "🪸 GREAT BARRIER REEF", "#6ad0ff", 52);
  if (s.n === "spawn") tagAt(t, s.a + 0.2, 540, 470, "🌕 KURZ NACH VOLLMOND", "#fff2c0", 52);
  if (s.n === "chaos") tagAt(t, s.a + 0.15, 540, 470, "❌ KEIN TAKT MEHR", "#ff5a4a", 56);
  if (s.n === "sunmoon") { const sp = proj(CAM.position.clone().addScaledVector(sunDirFor(s, t), 5000)); if (sp) { const r = 150, u = eio(ramp(t, s.a + 0.2, s.b - 0.5)); const rr = 150; dashCircle(sp[0] + lerp(-420, 0, u), sp[1] + lerp(260, 0, u), rr, "#ffffffd0"); tagAt(t, s.a + 0.4, 540, 470, "🌑 KEIN MOND = KEINE FINSTERNIS", "#ffd21a", 44); } }
}
// ---------- Partikel (Spritzer, Kielwasser) ----------
let _pj = 0;
function emit(t, E_) { const { p, t0, t1, rate, life, size, rise = 1.2, col = "#e8e4de", spread = 0.3, op = 0.75, key = 0, vel = [0, 0, 0] } = E_; const n0 = Math.max(0, Math.floor((t - life - t0) * rate)), n1 = Math.floor((Math.min(t, t1) - t0) * rate);
  for (let n = n0; n <= n1 && _pj < PUFFS.length; n++) { const ts = t0 + n / rate, d = t - ts; if (d < 0 || d > life) continue; const u = d / life, q = p(ts), s = PUFFS[_pj++]; s.visible = true; s.material.color.set(col); s.material.opacity = op * Math.sin(Math.PI * Math.min(1, u * 1.3 + 0.08));
    const a = rnd(n + key, 81) * 6.283, r = spread * rnd(n + key, 82); s.position.set(q[0] + Math.cos(a) * r + d * vel[0], q[1] + d * rise + d * vel[1] - (E_.grav ? 4.9 * d * d : 0), q[2] + Math.sin(a) * r + d * vel[2]); s.scale.setScalar(size * (0.6 + 0.9 * eout(u))); } }
const REEFM = new THREE.Sprite(new THREE.SpriteMaterial({ map: HALOT, color: "#fff6d8", transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending })); REEF.add(REEFM); REEFM.position.set(0, 21, -14); REEFM.scale.setScalar(26);
const REEFM2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: MOONTEX, color: "#ffffff", transparent: true, opacity: 0.8, depthWrite: false, fog: false, toneMapped: false })); REEF.add(REEFM2); REEFM2.position.copy(REEFM.position); REEFM2.scale.setScalar(6);
function updPuffs(t, s) { _pj = 0;
  for (; _pj < PUFFS.length; _pj++) PUFFS[_pj].visible = false;
  // Korallen-Eier
  const reef = isReef(s), TB = T.nacht - 0.25, n = REEF_TIPS.length;
  EGGS.forEach((e, k) => { e.visible = false; if (!reef) return; let tk, tip;
    if (s.n === "chaos") { if (k > 26) return; tk = s.a + 0.1 + rnd(k, 701) * (s.b - s.a); tip = REEF_TIPS[(k * 37) % n]; }
    else { if (s.n !== "spawn") return; tk = TB + rnd(k, 702) * 0.6; tip = REEF_TIPS[k % n]; }
    const d = t - tk; if (d < 0) return; const v = 0.7 + rnd(k, 703) * 0.9; e.visible = true; e.position.set(tip.x + Math.sin(d * 2 + k) * 0.15 * d + (rnd(k, 704) - 0.5) * 0.3, tip.y + d * v, tip.z + Math.cos(d * 1.7 + k) * 0.15 * d); e.scale.setScalar(0.32 + rnd(k, 705) * 0.2); e.material.opacity = Math.min(1, d * 6); });
  const mOn = s.n !== "chaos"; REEFM.visible = reef && mOn; REEFM2.visible = reef && mOn; if (reef) { REEFM.material.opacity = 0.75 + 0.2 * Math.sin(t * 3); REEFM2.material.opacity = 0.55 + 0.15 * Math.sin(t * 2.3); } }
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
function lookUp(p, t, k) { p.head.rotation.x = -0.55 - 0.05 * Math.sin(t * 1.3 + k); }
function pointUp(p, t) { p.arms[1].rotation.set(-2.9 + 0.08 * Math.sin(t * 3), 0, 0.15); }
function updatePeople(t, s) {
  ALL.forEach((p) => (p.g.visible = false)); MEFULL.g.visible = false; SHADES.visible = false; CANE.visible = false; HATW.visible = false; EGL.forEach((g) => (g.visible = false)); PAPER.visible = false;
  const ws = t, city = CITY.visible || sceneIn(s, "drone", "rise", "plopp", "street", "kumpel", "split", "stars", "eclipse", "sunmoon", "wer", "gbal", "read", "end");
  const night1 = sceneIn(s, "drone", "rise", "plopp", "street", "kumpel", "split");
  // Passanten
  if (sceneIn(s, "drone", "rise", "split")) for (const p of WALKERS) { resetP(p); let x, z, ry; const Lp = 110, q = ((p.dir * 1.2 * ws + 1000 * Lp) % Lp); if (p.row) { x = p.x0; z = -60 + (p.dir > 0 ? q : Lp - q); ry = p.dir > 0 ? 0 : Math.PI; } else { x = -46 + (p.dir > 0 ? q * 0.6 : (Lp - q) * 0.6); z = p.z0; ry = p.dir > 0 ? Math.PI / 2 : -Math.PI / 2; } place(p, x, 0, z, ry); p.g.position.y += walkP(p, ws); }
  // Menge
  const CAMP = [CAM.position.x, CAM.position.z];
  CROWD.forEach((p, k) => { resetP(p);
    if (sceneIn(s, "drone", "rise", "split")) { const A = [-30 + rnd(k, 601) * 40, -40 + rnd(k, 602) * 70], B = [-30 + rnd(k, 603) * 40, -40 + rnd(k, 604) * 70], len = Math.hypot(B[0] - A[0], B[1] - A[1]); if (Math.hypot(A[0] - 5, A[1] - 9) < 6 || Math.hypot(B[0] - 5, B[1] - 9) < 6) return; const ph = (ws * 1.3 / len + rnd(k, 605)) % 2, u = ph < 1 ? ph : 2 - ph, q = [lerp(A[0], B[0], u), lerp(A[1], B[1], u)]; place(p, q[0], 0, q[1], ph < 1 ? faceTo(A, B) : faceTo(B, A)); p.g.position.y += walkP(p, ws); return; }
    if (sceneIn(s, "street", "plopp")) { const q = [-6 + (k % 6) * 2.4 + rnd(k, 611) * 1.2, -2 + Math.floor(k / 6) * 2.6 + rnd(k, 612)]; place(p, q[0], 0, q[1], faceTo(q, [FTC[0] + 20, FTC[1]]) + 0.4 * (rnd(k, 613) - 0.5)); lookUp(p, t, k); if (k % 3 === 0) pointUp(p, t); if (k % 4 === 1) { p.arms[0].rotation.set(-0.6, 0, -0.9); p.arms[1].rotation.set(-0.6, 0, 0.9); } p.mouth.scale.y = 1.8; return; }
    if (s.n === "eclipse" && k < 10) { const a = -1.0 + (k / 9) * 2.0, q = [5.6 + Math.sin(a) * (4.5 + (k % 2) * 1.6), 9.4 - Math.cos(a) * (4.5 + (k % 2) * 1.6)]; place(p, q[0], 0, q[1], faceTo(q, CAMP) + 0.3 * (rnd(k, 621) - 0.5)); lookUp(p, t, k); EGL[2 + k].visible = true; p.arms[1].rotation.set(-1.9, 0, 0.35); p.arms[1].rotation.x += 0.1 * Math.sin(t * 2 + k); return; } });
  // Kumpel + Du
  { const p = KUMPEL, M = MEFULL; resetP(p); resetP(M);
    if (sceneIn(s, "street", "kumpel")) { place(p, KUP[0], 0, KUP[1], -2.6); place(M, MEB_P[0], SEATY, MEB_P[1] + 0.05, 0.15); M.g.position.y += sitP(M); M.arms.forEach((a, k) => a.rotation.set(-0.95, 0, (k ? -1 : 1) * 0.22)); lookUp(M, t, 1);
      if (s.n === "kumpel") { p.g.rotation.y = -2.9 + 0.25 * Math.sin(t * 1.4); lookUp(p, t, 2); p.arms[0].rotation.set(-0.5, 0, -1.0); p.arms[1].rotation.set(-0.5, 0, 1.0); p.head.rotation.z = 0.15 * Math.sin(t * 2.2); p.mouth.scale.y = talkM(t, T.x1, T.dunkel - 0.1, 3.2) * 1.2; } else { lookUp(p, t, 3); pointUp(p, t); } }
    if (s.n === "eclipse") { const q1 = [6.9, 11.6], q2 = [5.0, 11.2]; place(p, q1[0], 0, q1[1], faceTo(q1, CAMP) - 0.2); place(M, q2[0], 0, q2[1], faceTo(q2, CAMP) + 0.2); lookUp(p, t, 4); lookUp(M, t, 5); EGL[0].visible = true; EGL[1].visible = true; p.arms[1].rotation.set(-1.95, 0, 0.35); M.arms[0].rotation.set(-1.95, 0, -0.35); if (t > T.nie + 0.3) { p.head.rotation.x = -0.2; p.arms[0].rotation.set(-0.3, 0, -0.6); p.mouth.scale.y = 1.6; } } }
  // Günther auf dem Balkon
  { const p = THIEF; resetP(p);
    if (sceneIn(s, "wer", "gbal")) { const b = BALW(), q = [b.x + 0.4, b.z - 1.1]; place(p, q[0], BAL_Y, q[1], Math.PI + 0.15); if (s.n === "gbal") { p.arms[0].rotation.set(-1.3 + 0.3 * Math.sin(t * 7), 0, -0.6); p.arms[1].rotation.set(-0.9, 0, 1.1 + 0.2 * Math.sin(t * 6)); p.head.rotation.x = -0.1; p.mouth.scale.y = t > T.d1 - 0.05 && t < T.s10 ? talkM(t, T.d1, T.s10 - 0.15, 3.2) * 1.3 : 1; p.g.rotation.y = Math.PI + 0.35 + 0.1 * Math.sin(t * 2); } else { p.arms[1].rotation.set(-1.2, 0.2, 0.5); p.head.rotation.y = 0.6; } }
    if (sceneIn(s, "read", "end")) { const b = BALW(); place(p, b.x + 0.2, BAL_Y + 0.5, b.z - 0.95, Math.PI); p.g.position.y += sitP(p); p.g.rotation.x = -0.32; p.arms.forEach((a, k) => a.rotation.set(-0.95, 0, (k ? 1 : -1) * 0.12)); p.head.rotation.x = 0.2; const bl = (t * 0.6) % 1 < 0.06; p.eyes.forEach((e) => (e.scale.y = bl ? 0.1 : 1));
      p.g.updateMatrixWorld(true); PAPER.visible = true; PAPER.position.copy(p.g.localToWorld(V3(0, 0.82, 0.55))); PAPER.rotation.set(0, Math.PI + p.g.rotation.y, 0); PAPER.rotation.order = "YXZ"; PAPER.rotation.x = 0.35; PAPER.position.y += 0.01 * Math.sin(t * 1.5); } }
}
// ---------- Welt-Update ----------
function updateWorld(t, s) { const ws = t;
  for (let i = 0; i < ROADV.length; i++) { const v = ROADV[i], Lr = 200; let z = v.z + v.v * ws; z = -100 + (((z + 100) % Lr) + Lr) % Lr; v.g.visible = true; v.g.position.set(v.x, 0, z); v.g.rotation.set(0, v.ry, 0); }
  for (const [b, z] of [[BUSA, -8.0], [BUSB, -13.0]]) { b.position.set(3.5, 0, z); b.rotation.set(0, Math.PI / 2, 0); }
  MEB.position.set(5.6, 0, 9.6); MEB.rotation.set(0, 0.15, 0); PHONE.visible = false;
  FISH.forEach((f, k) => { const on = isReef(s); f.g.visible = on; if (!on) return; const a = t * (0.3 + 0.08 * (k % 3)) * (k % 2 ? 1 : -1) + k * 0.8, R = 3 + (k % 4) * 1.6, c = [REEF.position.x + (k % 3) * 3 - 3, -6 - (k % 4) * 2.2]; f.g.position.set(c[0] + Math.cos(a) * R, 2.5 + (k % 5) * 1.1 + 0.2 * Math.sin(t * 2 + k), c[1] + Math.sin(a) * R * 0.7); f.g.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a) * 0.7) * (k % 2 ? 1 : -1) + (k % 2 ? 0 : Math.PI); f.tail.rotation.y = 0.5 * Math.sin(t * 9 + k); });
  updPuffs(t, s);
  if (typeof ANCHOR !== "undefined") ANCHOR.g.visible = false;
}
// ---------- Rendern ----------
let ready = false, pending = 0, HOOKF = 0, HOOKW = 0;
const HOOKC = [0.76, 1.52];
function hookMap(t) { if (t >= T.s1) return null; if (t < 0.76) return lerp(POP() - 0.45, POP() + 0.3, t / 0.76); if (t < 1.52) return lerp(T.nacht - 0.1, T.nacht + 0.7, (t - 0.76) / 0.76); return lerp(T.balkon - 0.7, T.balkon + 0.35, (t - 1.52) / (T.s1 - 1.52)); }
const HOOKS = () => [[0, "plopp", T.pl - 0.15, T.weg + 0.35], [0.76, "spawn", T.nacht - 0.3, T.verpassen - 0.5], [1.52, "gbal", T.frag - 0.1, T.s10]];
function renderAt(t) { const hm = hookMap(t); if (hm != null) { HOOKF = 1; HOOKW = Math.max(0, 1 - Math.min(...HOOKC.map((c) => Math.abs(t - c))) / 0.09) * 0.8; const H_ = HOOKS().filter((x) => t >= x[0]).pop(); renderCore(hm, { n: H_[1], a: H_[2], b: H_[3] }); HOOKF = 0; return; } renderCore(t); }
const splitC = document.createElement("canvas"); splitC.width = W; splitC.height = H; const sctx = splitC.getContext("2d");
function renderCore(t, sOver) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; RED = 0;
  const s = sOver || sceneAt(t); SPLITDARK = 0; lights(t, s); updatePeople(t, s); updateWorld(t, s); setupCamera(t, s); lights(t, s); updatePeople(t, s); updateWorld(t, s); HANDS.visible = false; CAM.updateMatrixWorld(true);
  R3.setClearColor(isReef(s) ? 0x0b4a66 : 0x000000, 1);
  let src = render3D();
  if (s.n === "split") { sctx.drawImage(src, 0, 0, W, H); SPLITDARK = 1; lights(t, s); src = render3D(); sctx.drawImage(src, W / 2, 0, W / 2, H, W / 2, 0, W / 2, H); src = splitC; SPLITDARK = 0; }
  composite(src, { tint: isReef(s) ? "rgba(60,200,220,0.24)" : isGlobe(s) ? "rgba(140,170,255,0.08)" : isDay(s) ? "rgba(255,210,160,0.12)" : "rgba(120,150,255,0.14)", vig: 0.4, soft: 0.06, bloom: isGlobe(s) ? 0.5 : 0.36, blur: 7, mid0: 0.22, mid1: 0.8, speed: inZR(t) ? 0.35 : 0 });
  screen();
  for (const [t0, k, d] of [[T.s1, 0.5, 0.2], [POP(), 0.55, 0.25]]) if (t > t0 && t < t0 + d) WHITE = Math.max(WHITE, k * (1 - (t - t0) / d));
  if (!HOOKF) for (const c of CUTS()) if (Math.abs(t - c) < 0.07) BLACK = Math.max(BLACK, 0.5 * (1 - Math.abs(t - c) / 0.07));
  if (HOOKF) WHITE = Math.max(WHITE, HOOKW);
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  labels(t, s);
  if (!HOOKF) hud(t, s);
  if (s.n === "plopp") { const d = t - POP(); if (d > -0.01 && d < 0.6) comicBurst(d, "PLOPP!", "#ffe11a", { pos: CAM.position.clone().addScaledVector(moonDir(t), 3000) }); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); try { await document.fonts.load('40px "Noto Color Emoji"', "🌕🌑🌊🪸❌☀️❄️🔥⚠📅💡"); } catch (e) {} await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
function comicBurst(d, word, col, P) { const h = (P.pos ? P.pos.clone() : headPos(P)).project(CAM); if (h.z > 1) return; const x = clamp((h.x * 0.5 + 0.5) * W, 300, W - 300), y = clamp((-h.y * 0.5 + 0.5) * H, 420, 900) - 60, sc = (d < 0.12 ? back(d / 0.12) : 1) * (1 + 0.08 * d) * (word.length > 5 ? 0.8 : 1);
  screen(); ctx.save(); ctx.globalAlpha = 1 - ramp(d, 0.4, 0.55); ctx.translate(x, y); ctx.rotate(-0.15); ctx.scale(sc, sc);
  ctx.beginPath(); for (let k = 0; k < 28; k++) { const r = k % 2 ? 120 : 200 + 20 * Math.sin(k * 7.3), an = k / 28 * Math.PI * 2; ctx.lineTo(Math.cos(an) * r * (word.length > 5 ? 1.5 : 1.15), Math.sin(an) * r * 0.8); } ctx.closePath();
  ctx.fillStyle = "#fff"; ctx.strokeStyle = "#1a0f10"; ctx.lineWidth = 14; ctx.lineJoin = "round"; ctx.stroke(); ctx.fill();
  ctx.font = "900 118px Nunito"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 18; ctx.strokeText(word, 0, 6); ctx.fillStyle = col; ctx.fillText(word, 0, 6); ctx.restore(); }
