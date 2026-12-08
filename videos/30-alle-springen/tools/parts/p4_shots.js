// ===== Video 30: Was passiert, wenn alle Menschen gleichzeitig springen? – Countdown, Zeitlupe, Globus, Landung, Beben, Stau, Günther =====
let BLACK = 0, WHITE = 0, RED = 0;
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, -(tz - z));
const pitTo = (x, y, z, tx, ty, tz) => Math.atan2(ty - y, Math.hypot(tx - x, tz - z));
const L = (t, x, y, z, tx, ty, tz, fov) => [t, x, y, z, yawTo(x, z, tx, tz), pitTo(x, y, z, tx, ty, tz), fov];
const _v = V3(), _w = V3();
const headPos = (p) => p.head.getWorldPosition(_v.set(0, 0, 0)).clone();
const pl = (K, x) => { if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) return lerp(K[i - 1][1], K[i][1], (x - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };
// ---------- Zeit ----------
const ZR = () => [[T.s1 + 0.05, T.handy - 0.1], [T.hause - 0.1, T.busse - 0.1], [T.s10 + 0.05, T.s11 - 0.05]];
const inZR = (t) => ZR().some(([a, b]) => t > a && t < b);
const SEC = 1 / 3600;
const HK = () => [[T.s1, 11 + 40 / 60], [T.handy - 0.1, 12 - (T.spr - T.handy + 0.1) * SEC], [T.spr, 12], [T.knall, 12 + SEC], [T.hause - 0.1, 12 + 14 * SEC], [T.busse - 0.1, 12.75], [T.wer - 0.01, 12 + 46.5 / 60], [T.wer, 12 + SEC], [T.s10 - 0.01, 12 + 4 * SEC], [T.s10, 12.8], [T.s10 + 0.05, 12.8], [T.s11 - 0.05, 16.5], [T.ende, 16.52]];
let _HK = null; const HRS = (t) => pl(_HK || (_HK = HK()), t);
const JT0 = () => T.spr + 0.06, JT1 = () => T.knall;
const inBullet = (t) => t > JT0() + 0.3 && t < JT1() - 0.2;
// ---------- Orte ----------
const C0 = [-8, -4], KUP = [6.0, 10.2], KYAW = Math.atan2(C0[0] - KUP[0], C0[1] - KUP[1]);
const GI = (() => { let b = 0, bd = 1e9; MSP.forEach((p, i) => { const d = Math.hypot(p.x + 5, p.z - 3); if (d < bd) { bd = d; b = i; } }); return b; })();
const GP = [MSP[GI].x, MSP[GI].z];
const CRP = []; for (let k = 0; CRP.length < 16 && k < 200; k++) { const a = rnd(k, 1201) * 6.283, r = 1.3 + rnd(k, 1202) * 1.4, x = KUP[0] + Math.sin(a) * r, z = KUP[1] + Math.cos(a) * r; let da = Math.abs(((a - KYAW + 9.42) % 6.283) - 3.14); if (da < 0.75 && r < 2.6) continue; if (CRP.some((q) => Math.hypot(q[0] - x, q[1] - z) < 0.85)) continue; CRP.push([x, z]); }
const GLOBES = ["gerde", "gatom", "gnacht"];
const isGlobe = (s) => GLOBES.includes(s.n);
const isLab = (s) => s.n === "lab1" || s.n === "lab2";
const isNight = (s) => s.n === "sydney";
// ---------- Szenen (Endzeit, Name) ----------
const SCN = () => [[T.kurz - 0.1, "drone"], [T.handy - 0.1, "fill"], [T.x1, "phone"], [T.cd, "kumpel"], [T.spr - 0.05, "count"], [T.abw - 0.1, "jump"], [T.erde, "air"], [T.atom, "gerde"], [T.nacht, "gatom"], [T.sydney + 0.9, "gnacht"], [T.land, "sydney"], [T.knall - 0.05, "fall"], [T.laut, "boom"], [T.erdb + 1.3, "lab1"], [T.mini - 0.1, "lab2"], [T.danach, "ohren"], [T.strassen - 0.1, "jam"], [T.busse - 0.1, "jam2"], [T.netz, "bus"], [T.netzw - 0.1, "netz"], [T.wer, "netz2"], [T.g1 - 0.1, "wer"], [T.d1, "gjump"], [T.s10, "gtalk"], [T.s11, "fazit"], [1e9, "end"]];
let _SCN = null; function sceneAt(t) { const S = _SCN || (_SCN = SCN()); for (let i = 0; i < S.length; i++) if (t < S[i][0]) return { n: S[i][1], a: i ? S[i - 1][0] : 0, b: S[i][0] }; }
const CUTS = () => (_SCN || (_SCN = SCN())).slice(0, -1).map((s) => s[0]);
const sceneIn = (s, ...n) => n.includes(s.n);
// ---------- Sprung ----------
function jumpH(t, jt = 0, H = 0.5) { const a = JT0() + jt, b = JT1() + jt * 0.3; if (t < a - 0.25 || t > b + 0.4) return 0; if (t < a) return -0.1 * Math.sin(Math.PI * ramp(t, a - 0.25, a)); if (t > b) return -0.1 * Math.sin(Math.PI * ramp(t, b, b + 0.4)); const up = eout(ramp(t, a, a + 0.45)), dn = 1 - Math.pow(ramp(t, b - 0.4, b), 2); return H * up * dn * (1 + 0.05 * Math.sin(t * 1.7 + jt * 40)); }
const airK = (t) => (t > JT0() && t < JT1() ? 1 - ramp(t, JT1() - 0.25, JT1()) : 0) * ramp(t, JT0(), JT0() + 0.2);
const GJ0 = () => T.spaet + 0.1, GJ1 = () => T.d1 - 0.05;
function gJumpH(t) { if (t < GJ0() - 0.2 || t > GJ1() + 0.35) return 0; if (t < GJ0()) return -0.1 * Math.sin(Math.PI * ramp(t, GJ0() - 0.2, GJ0())); if (t > GJ1()) return -0.12 * Math.sin(Math.PI * ramp(t, GJ1(), GJ1() + 0.35)); return 0.55 * eout(ramp(t, GJ0(), GJ0() + 0.4)) * (1 - Math.pow(ramp(t, GJ1() - 0.35, GJ1()), 2)); }
// ---------- Kamera ----------
const GC = () => GLO.position;
function gcam(t, el, az, dist, fov, ty = 0, tx = 0) { dist *= 1.65; const g = GC(), c = Math.cos(el); return L(t, g.x + Math.sin(az) * c * dist, g.y + Math.sin(el) * dist, g.z + Math.cos(az) * c * dist, g.x + tx, g.y + ty, g.z, fov); }
function faceCam(p, t, u, d0, d1, side, fov = 50, dy = 0) { const h = headPos(p), y = p.g.rotation.y, f = [Math.sin(y), Math.cos(y)], d = lerp(d0, d1, u); return L(t, h.x + f[0] * d + f[1] * side, h.y - 0.25 + dy, h.z + f[1] * d - f[0] * side, h.x, h.y + 0.05, h.z, fov); }
function otsCam(t, u) { const h = headPos(KUMPEL), ph = PHONE.position.clone(), d = h.clone().sub(ph).normalize(), c = ph.clone().addScaledVector(d, lerp(0.6, 0.5, u)); return L(t, c.x, c.y + 0.04, c.z, ph.x, ph.y, ph.z, 46); }
function camFor(s, t) {
  const u = eio(ramp(t, s.a, s.b)), G = GP;
  switch (s.n) {
    case "drone": return L(t, lerp(150, 62, u), lerp(110, 40, u), lerp(170, 62, u), lerp(-14, -6, u), lerp(30, 0, u), lerp(-24, -6, u), 52);
    case "fill": return L(t, lerp(30, 24, u), lerp(27, 22, u), lerp(34, 27, u), -8, 0, -7, 55);
    case "phone": case "netz": return otsCam(t, u);
    case "kumpel": return faceCam(KUMPEL, t, u, 2.0, 1.5, 0.55, 50);
    case "count": return L(t, lerp(10.2, 9.6, u), 1.1, lerp(15.0, 14.4, u), -8, 4.0, -12, 62);
    case "jump": return L(t, 2.4, 0.22, lerp(6.6, 6.0, u), lerp(-1.5, -2.5, u), 5.2, lerp(-2.5, -3.5, u), 74);
    case "air": { const a = lerp(0.55, 1.15, u), R = 34; return L(t, C0[0] + Math.sin(a) * R, lerp(13, 16, u), C0[1] + Math.cos(a) * R, C0[0], 0.6, C0[1] - 2, 54); }
    case "gerde": return gcam(t, 0.25, lerp(-0.35, 0.15, u), lerp(150, 132, u), 46);
    case "gatom": return gcam(t, lerp(0.35, 0.5, u), 0.0, lerp(132, 105, u), 44, -6);
    case "gnacht": { const k = eio(ramp(t, T.sydney - 1.3, T.sydney + 0.1)); return gcam(t, lerp(0.3, -0.35, k), lerp(-0.75, 2.35, k), 140, 46); }
    case "sydney": return L(t, lerp(13, 11.5, u), 4.2, lerp(15, 13.5, u), -4, 1.2, -6, 56);
    case "fall": return L(t, lerp(4.0, 3.6, u), 0.45, lerp(7.8, 7.3, u), -10, lerp(1.4, 0.9, u), -14, 58);
    case "boom": return L(t, C0[0] + lerp(30, 34, u), lerp(30, 36, u), C0[1] + lerp(34, 38, u), C0[0], 0, C0[1], 60);
    case "lab1": { const o = LAB.position.x; return L(t, o + lerp(2.4, 1.9, u), lerp(2.4, 2.25, u), lerp(2.6, 2.2, u), o - 0.7, 1.75, -1.2, 54); }
    case "lab2": { const o = LAB.position.x; return L(t, o + lerp(0.95, 0.75, u), lerp(1.95, 1.9, u), lerp(0.25, 0.1, u), o + 0.05, 1.58, -0.6, 48); }
    case "ohren": return faceCam(KUMPEL, t, u, 3.2, 2.6, 0.9, 52, 0.2);
    case "jam": return L(t, lerp(72, 64, u), lerp(34, 30, u), lerp(46, 36, u), 26, 0, lerp(-20, -28, u), 55);
    case "jam2": return L(t, 29.0, 1.7, lerp(22, 20.5, u), 29.4, 1.3, -40, 50);
    case "bus": return L(t, lerp(10.5, 9.6, u), 1.9, lerp(-1.6, -2.3, u), 3.5, 1.5, -8, 54);
    case "netz2": return L(t, lerp(15, 12.5, u), lerp(3.4, 4.2, u), lerp(17, 14.5, u), -6, 1.6, -6, 55);
    case "wer": return L(t, G[0] + lerp(17, 7.5, u), lerp(14, 5.5, u), G[1] + lerp(19, 8.5, u), G[0], lerp(0.8, 1.7, u), G[1], 50);
    case "gjump": return L(t, G[0] + lerp(2.3, 1.9, u), 0.4, G[1] + lerp(2.1, 1.7, u), G[0], 2.4, G[1], 66);
    case "gtalk": return faceCam(THIEF, t, u, 2.0, 1.6, -0.5, 50, 0.05);
    case "fazit": return L(t, lerp(42, 60, u), lerp(20, 46, u), lerp(42, 62, u), lerp(10, 18, u), 0, -20, 55);
    case "end": { const w = eio(ramp(t, s.a, T.ende)); return L(t, lerp(60, 90, w), lerp(46, 90, w), lerp(62, 110, w), 18, 0, -20, lerp(55, 58, w)); }
  }
  return L(t, 10, 5, 20, 0, 0, 0, 60); }
function shakeAmp(t) { let a = 0; for (const [t0, k, d] of [[T.knall, 0.9, 0.7], [GJ1(), 0.25, 0.3]]) if (t > t0 && t < t0 + d) a += k * (1 - (t - t0) / d) ** 2; return a; }
function setupCamera(t, s) { const [, x, y, z, yaw, pitch, fov, roll = 0] = camFor(s, t), a = shakeAmp(t);
  CAM.position.set(x + noise(t * 28, 1) * 0.06 * a, y + noise(t * 28, 2) * 0.06 * a, z); CAM.fov = fov; CAM.near = isGlobe(s) ? 1 : 0.05; CAM.far = 20000; CAM.updateProjectionMatrix(); CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch + noise(t * 24, 3) * 0.02 * a, -yaw + noise(t * 24, 4) * 0.02 * a, roll + Math.sin(t * 0.45) * 0.006 + noise(t * 20, 5) * 0.03 * a); CAM.updateMatrixWorld(true); }
// ---------- Licht + Himmel ----------
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
const mixC = (c, a, b, k) => c.set(a).lerp(_c2.set(b), clamp(k));
function sunDirFor(s, t) { if (isNight(s)) return V3(0.3, -0.35, 0.5).normalize(); if (s.n === "drone") return V3(0.35, lerp(0.6, 0.8, ramp(t, s.a, s.b)), 0.5).normalize(); if (sceneIn(s, "fazit", "end")) return V3(0.35, lerp(0.8, 0.35, ramp(t, T.s10, T.ende)), 0.5).normalize(); return V3(0.35, 0.8, 0.5).normalize(); }
function focusOf(t, s) { switch (s.n) { case "phone": case "kumpel": case "netz": case "ohren": case "count": return V3(KUP[0] - 3, 0, KUP[1] - 3); case "jump": case "fall": return V3(0, 0, 2); case "wer": case "gjump": case "gtalk": return V3(GP[0], 0, GP[1]); case "bus": return V3(4, 0, -6); case "jam": case "jam2": case "fazit": case "end": return V3(26, 0, -10); case "sydney": return V3(2, 0, 4); } return V3(C0[0], 0, C0[1]); }
function lights(t, s) {
  const glob = isGlobe(s), lab = isLab(s), city = !glob && !lab;
  const sd = sunDirFor(s, t), e = sd.y, day = clamp((e + 0.05) / 0.3), gold = clamp(1 - Math.abs(e - 0.06) / 0.16), night = clamp(-e / 0.12);
  SKY.visible = city; CITY.visible = city; GBIG.visible = city; LAB.visible = lab; CLOUDS.forEach((c) => (c.visible = city && day > 0.3)); GLO.visible = glob; SUNSP.visible = city && e > -0.05; SUNSP2.visible = false;
  mixC(skyU.top.value, "#03060f", "#2f6ec0", day); skyU.top.value.lerp(_c1.set("#3a4a8a"), gold * 0.5);
  mixC(skyU.hor.value, "#0e1428", "#cfe2f2", day); skyU.hor.value.lerp(_c1.set("#ff9a5a"), gold * 0.75);
  skyU.sunD.value.copy(sd); skyU.sunK.value = clamp(e * 8 + 0.6); skyU.dark.value = 0;
  const starK = glob ? 1 : city ? clamp(night * 1.2) : 0;
  STARM.forEach((m, k) => (m.opacity = clamp(starK) * (k ? 0.7 : 1))); STARF.visible = starK > 0.02; STARF.quaternion.setFromAxisAngle(POLE, -t * 0.01);
  SUNSP.position.copy(CAM.position).addScaledVector(sd, 5000); SUNSP.material.opacity = clamp((e + 0.05) * 10); SUNSP.scale.setScalar(1300);
  CLOUDS.forEach((c) => { c.material.color.set("#ffffff").lerp(_c1.set("#ffb080"), gold * 0.7).lerp(_c2.set("#20263a"), night); });
  FOG.color.copy(skyU.hor.value); FOG.near = 90; FOG.far = 900; if (sceneIn(s, "drone", "fazit", "end", "jam", "boom", "air")) { FOG.near = 200; FOG.far = 2000; }
  SC.fog = city ? FOG : null; GBM.color.copy(FOG.color);
  HEMI.color.set("#c8daff").lerp(_c1.set("#ffd0b0"), gold * 0.5); HEMI.groundColor.set("#6a5a4a"); HEMI.intensity = glob ? 0.15 : lerp(0.2, 1.0, day) + 0.15 * gold;
  SUNL.color.set("#fff2dc").lerp(_c1.set("#ffa050"), gold); SUNL.intensity = glob ? 0 : 3.0 * day; R3.toneMappingExposure = glob ? 1.0 : lerp(1.1, 0.95, day);
  if (city && night > 0.5) { HEMI.intensity = 0.5; HEMI.color.set("#8a9ad8"); }
  SC.environmentIntensity = city ? lerp(0.25, 1, day) : lab ? 0.7 : 1;
  LABL.intensity = lab ? 9 : 0;
  if (lab) { HEMI.intensity = 0.9; HEMI.color.set("#fff4e0"); HEMI.groundColor.set("#5a4a3a"); SUNL.intensity = 0; R3.toneMappingExposure = 1.05; }
  const F = focusOf(t, s), r = sceneIn(s, "drone", "air", "boom", "jam", "fazit", "end", "fill") ? 60 : 24; Object.assign(SUNL.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 20, far: 300 }); SUNL.shadow.camera.updateProjectionMatrix();
  const sl = e > 0.03 ? sd : V3(sd.x, 0.03, sd.z).normalize(); SUNL.position.set(F.x + sl.x * 120, F.y + sl.y * 120, F.z + sl.z * 120); SUNL.target.position.copy(F);
  FACMS.forEach((m) => (m.emissiveIntensity = 0.95 * night)); BGM.forEach((m) => (m.emissiveIntensity = 0.95 * night)); SHOPMS.forEach((m) => (m.emissiveIntensity = 0.2 + 0.6 * night)); LAMPS.forEach((l) => (l.material.emissiveIntensity = 2.4 * night));
  if (CLKR) CLKR.rotation.y = -HRS(t) * Math.PI / 12;
  WATER.visible = city;
  if (lab) { seisDraw(t); monDraw(t); }
  if (glob) globeUpdate(t, s); }
// ---------- Globus ----------
const B_LON = 13.4 * Math.PI / 180, FACE = (lonRad) => -(Math.PI / 2 + lonRad);
const DEC = -23.4 * Math.PI / 180, SUN_NOON = V3(0, Math.sin(DEC), Math.cos(DEC)).normalize();
function globeUpdate(t, s) { let spin = FACE(B_LON), sun = V3(0.45, 0.35, 0.82).normalize(), amb = 0.16;
  if (s.n === "gerde") spin += (t - s.a) * 0.12 - 0.2;
  if (s.n === "gnacht") { sun = SUN_NOON.clone(); amb = 0.1; }
  GTILT.rotation.set(0, 0, 0); GLOBE.rotation.set(0, spin, 0); GLOU.uSun.value.copy(sun); GLOU.uAmb.value = amb; GLOU.uIce.value = 78; GLOU.uHot.value = 0;
  const lift = airK(t) > 0 || sceneIn(s, "gerde", "gatom", "gnacht") ? 1 : 0; gdots(lift * (0.9 + 0.1 * Math.sin(t * 2))); GDOTS.visible = true;
  BPIN.visible = sceneIn(s, "gatom", "gnacht"); NYPIN.visible = SYDPIN.visible = s.n === "gnacht"; for (const p of [BPIN, NYPIN, SYDPIN]) p.scale.setScalar(1 + 0.2 * Math.abs(Math.sin(t * 4))); }
// ---------- 2D-Beschriftungen ----------
function proj(v) { const p = v.clone().project(CAM); return p.z > 1 ? null : [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H]; }
function tag2d(x, y, str, col, sz = 46, bg = "#0c1420E0") { ctx.save(); ctx.font = `900 ${sz}px Nunito`; const w = ctx.measureText(str).width + 44; rrect(x - w / 2, y - sz * 0.75, w, sz * 1.5, 20, bg, { lw: 5, stroke: col }); text(str, x, y + 2, sz, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
const popIn = (t, t0) => back(clamp((t - t0) / 0.3));
function tagAt(t, t0, x, y, str, col, sz = 62, t1 = 1e9) { if (t < t0 || t > t1) return; const k = popIn(t, t0) * (1 - ramp(t, t1 - 0.2, t1)); if (k < 0.01) return; screen(); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); tag2d(0, 0, str, col, sz); ctx.restore(); }
function arrow2d(x0, y0, x1, y1, col, lw = 12) { screen(); ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); const a = Math.atan2(y1 - y0, x1 - x0); ctx.beginPath(); ctx.moveTo(x1 + Math.cos(a) * 18, y1 + Math.sin(a) * 18); ctx.lineTo(x1 + Math.cos(a + 2.4) * 34, y1 + Math.sin(a + 2.4) * 34); ctx.lineTo(x1 + Math.cos(a - 2.4) * 34, y1 + Math.sin(a - 2.4) * 34); ctx.fill(); ctx.restore(); }
function bigNum(t, t0, str, col = "#ffe11a") { const d = t - t0; if (d < 0 || d > 0.75) return; const k = (d < 0.18 ? back(d / 0.18) : 1) * (1 + 0.15 * d), a = 1 - ramp(d, 0.55, 0.75); screen(); ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 700); ctx.scale(k, k); ctx.font = "900 380px Nunito"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.lineWidth = 34; ctx.strokeStyle = "#1a0f10"; ctx.strokeText(str, 0, 0); ctx.fillStyle = col; ctx.fillText(str, 0, 0); ctx.restore(); }
function atomDraw(t, t0, x, y) { const d = t - t0; if (d < 0) return; const k = back(clamp(d / 0.35)); screen(); ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.fillStyle = "#0c1420F0"; ctx.strokeStyle = "#ffd21a"; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 200, 0, 7); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 5; ctx.strokeStyle = "#6ad0ff"; for (let k2 = 0; k2 < 3; k2++) { ctx.save(); ctx.rotate(k2 * Math.PI / 3 + 0.2); ctx.beginPath(); ctx.ellipse(0, 0, 150, 52, 0, 0, 7); ctx.stroke(); const a = t * 3.2 + k2 * 2.1; ctx.fillStyle = "#9fe8ff"; ctx.beginPath(); ctx.arc(Math.cos(a) * 150, Math.sin(a) * 52, 13, 0, 7); ctx.fill(); ctx.restore(); }
  for (let j = 0; j < 7; j++) { const a = j * 2.4, r = j ? 20 : 0; ctx.fillStyle = j % 2 ? "#ff5a4a" : "#5a8aff"; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 17, 0, 7); ctx.fill(); }
  ctx.restore(); }
function ringsAt(t, t0, x, y, col = "#ffffff") { if (t < t0) return; screen(); ctx.save(); ctx.lineWidth = 10; for (let k = 0; k < 4; k++) { const u = ((t - t0) * 0.9 + k / 4) % 1; ctx.strokeStyle = col; ctx.globalAlpha = (1 - u) * 0.7; ctx.beginPath(); ctx.arc(x, y, 60 + u * 420, 0, 7); ctx.stroke(); } ctx.restore(); }
function labels(t, s) { GLO.updateMatrixWorld(true);
  const gp = proj(GLO.position.clone());
  if (s.n === "count") { bigNum(t, T.drei - 0.05, "3"); bigNum(t, T.zwei - 0.05, "2"); bigNum(t, T.eins - 0.05, "1", "#ff5a4a"); }
  if (s.n === "air") { tagAt(t, s.a + 0.1, 540, 470, "🌍 8 MRD. MENSCHEN", "#ffd21a", 56, T.tonnen - 0.4); tagAt(t, T.tonnen - 0.3, 540, 470, "⚖️ 400 MIO. TONNEN", "#ffd21a", 60); }
  if (s.n === "gerde") { tagAt(t, s.a + 0.15, 540, 430, "🧍 WIR: 400 MIO. t", "#ffffff", 50); tagAt(t, T.erdew - 0.1, 540, 530, "🌍 ERDE: 6 TRILLIARDEN t", "#6ad0ff", 50); tagAt(t, T.bill - 0.1, 540, 1500, "15 BILLIONEN × SCHWERER", "#ffd21a", 58); }
  if (s.n === "gatom") { if (gp && t > T.wegg - 0.3) { const k = clamp((t - T.wegg + 0.3) / 0.3); screen(); ctx.save(); ctx.globalAlpha = k; arrow2d(gp[0] - 330, gp[1] - 120, gp[0] - 330, gp[1] + 40, "#ff5a4a"); ctx.restore(); tagAt(t, T.wegg - 0.2, gp[0] - 150, gp[1] + 130, "↓ 0,00000000000003 m", "#ff9a8a", 40, T.atomw); }
    atomDraw(t, T.atomw - 0.35, 540, 720); tagAt(t, T.atomw - 0.1, 540, 470, "WENIGER ALS 1 ATOM ⚛️", "#ffd21a", 56); }
  if (s.n === "gnacht") { const pin = (P, t0, str, col) => { const q = proj(P.getWorldPosition(_w.set(0, 0, 0)).clone()); if (q && (P.getWorldPosition(_w).clone().sub(GLO.position).normalize().dot(CAM.position.clone().sub(GLO.position).normalize()) > 0.15)) tagAt(t, t0, Math.min(860, Math.max(220, q[0])), q[1] - 75, str, col, 40); };
    pin(BPIN, s.a + 0.2, "☀️ BERLIN 12:00", "#ffd21a"); pin(NYPIN, T.ny - 0.1, "🌅 NEW YORK 06:00", "#ffb36a"); pin(SYDPIN, T.sydney - 0.2, "🌙 SYDNEY 22:00", "#9fd8ff"); }
  if (s.n === "sydney") { tagAt(t, s.a + 0.1, 540, 470, "🌙 SYDNEY · 22:00", "#9fd8ff", 56); tagAt(t, T.schlaf - 0.15, 540, 590, "😴 IM SCHLAFANZUG", "#ffb0d0", 50); }
  if (s.n === "lab1") tagAt(t, s.a + 0.3, 540, 470, "📈 WELTWEIT AUSSCHLAG", "#ff5a4a", 54);
  if (s.n === "lab2") tagAt(t, s.a + 0.1, 540, 470, "⚠️ MINI-BEBEN", "#ffd21a", 60);
  if (s.n === "ohren") { const h = proj(headPos(KUMPEL)); if (h) ringsAt(t, s.a, h[0], h[1]); tagAt(t, T.lautw - 0.2, 540, 470, "🔊 RICHTIG LAUT", "#ffd21a", 60); }
  if (s.n === "jam") tagAt(t, T.hause - 0.1, 540, 470, "🏠 ALLE GLEICHZEITIG HEIM", "#ffffff", 48);
  if (s.n === "jam2") tagAt(t, s.a + 0.1, 540, 470, "🚗 STAU", "#ff5a4a", 70);
  if (s.n === "bus") tagAt(t, s.a + 0.1, 540, 470, "🚌 BUS: VOLL", "#ffd21a", 60);
  if (s.n === "netz2") tagAt(t, s.a + 0.1, 540, 470, "📵 NETZ ÜBERLASTET", "#ff5a4a", 56);
  if (s.n === "wer" && t > T.spaet - 0.2) { const q = proj(headPos(THIEF).add(V3(0, 0.7, 0))); if (q) tagAt(t, T.spaet - 0.1, q[0], q[1] - 40, "GÜNTHER", "#5dd84a", 44); }
  if (s.n === "gjump") tagAt(t, s.a + 0.1, 540, 470, "⏱️ 1 SEKUNDE ZU SPÄT", "#ffd21a", 54);
  if (s.n === "fazit") { tagAt(t, T.merkt - 0.2, 540, 430, "🌍 ERDE: MERKT NICHTS", "#6ad0ff", 50); tagAt(t, T.stau - 0.4, 540, 530, "🚗 BERLIN: STUNDENLANG STAU", "#ff5a4a", 46); }
}
// ---------- Staub-Ring bei der Landung ----------
const SHOCK = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 128), new THREE.MeshBasicMaterial({ color: "#fff6e0", transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); SHOCK.rotation.x = -Math.PI / 2; SC.add(SHOCK); SHOCK.visible = false;
function updPuffs(t, s) { for (const p of PUFFS) p.visible = false; SHOCK.visible = false; const d = t - T.knall; if (d < 0 || d > 2.2 || !CITY.visible) return;
  if (s.n === "boom" || s.n === "fall" || HOOKF) { const R = lerp(3, 46, eout(clamp(d / 1.6))), o = 1 - clamp(d / 2.2); SHOCK.visible = true; SHOCK.position.set(C0[0], 2.3, C0[1]); SHOCK.scale.setScalar(R * 1.05); SHOCK.material.opacity = 0.9 * o;
    PUFFS.forEach((p, k) => { if (k >= 90) return; const a = k / 90 * 6.283 + rnd(k, 1301) * 0.07, r = R * (0.9 + 0.2 * rnd(k, 1302)); p.visible = true; p.position.set(C0[0] + Math.sin(a) * r, 2.0 + rnd(k, 1303) * 0.8, C0[1] + Math.cos(a) * r); p.scale.setScalar(5 + 3 * d); p.material.color.set("#b89870"); p.material.opacity = 0.9 * o; });
    if (s.n === "fall") for (let k = 90; k < PUFFS.length; k++) { const p = PUFFS[k], a = rnd(k, 1311) * 6.283, r = 0.8 + rnd(k, 1312) * 5, q = [CAM.position.x - 4 + Math.sin(a) * r, CAM.position.z - 4 + Math.cos(a) * r]; p.visible = true; p.position.set(q[0] + d * Math.sin(a), 0.15 + d * 0.3, q[1] + d * Math.cos(a)); p.scale.setScalar(0.5 + d * 1.2); p.material.color.set("#d8ccb8"); p.material.opacity = 0.6 * (1 - clamp(d / 1)); } } }
// ---------- Figuren ----------
const talkM = (t, a, b, k = 2.5) => (t > a && t < b ? 1 + Math.abs(Math.sin(t * 11)) * k : 1);
function resetP(p) { p.g.rotation.set(0, 0, 0); p.legs.forEach((l) => { l.rotation.set(0, 0, 0); if (l.knee) l.knee.rotation.set(0, 0, 0); }); p.arms.forEach((a) => a.rotation.set(0, 0, 0)); p.head.rotation.set(0, 0, 0); p.mouth.scale.y = 1; if (p.eyes) p.eyes.forEach((e) => (e.scale.y = 1)); }
function walkP(p, t, f = 6, amp = 0.45) { const ph = t * f + (p.seed || 0) * 1.7, a = Math.sin(ph) * amp; p.legs[0].rotation.x = a; p.legs[1].rotation.x = -a; if (p.legs[0].knee) { p.legs[0].knee.rotation.x = Math.max(0, Math.sin(ph + 1.3)) * 0.8 * amp / 0.45; p.legs[1].knee.rotation.x = Math.max(0, -Math.sin(ph + 1.3)) * 0.8 * amp / 0.45; } p.arms[0].rotation.x = -a; p.arms[1].rotation.x = a; return Math.abs(Math.cos(ph)) * 0.04 * amp / 0.45; }
const place = (p, x, y, z, yaw) => { p.g.visible = true; p.g.position.set(x, y, z); p.g.rotation.order = "YXZ"; p.g.rotation.y = yaw; };
const faceTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
function jumpPose(p, t, h, k = 1) { if (h > 0.05) { const i = p.seed || 0; p.arms[0].rotation.set(-0.2 + 0.15 * Math.sin(t * 3 + i), 0, -2.65 * k); p.arms[1].rotation.set(-0.2 + 0.15 * Math.sin(t * 3.3 + i), 0, 2.65 * k); p.legs.forEach((l, j) => { l.rotation.x = -0.45 - 0.1 * j; if (l.knee) l.knee.rotation.x = 0.9; }); p.mouth.scale.y = 2.4; } else if (h < -0.02) { p.legs.forEach((l) => { l.rotation.x = -0.5; if (l.knee) l.knee.rotation.x = 1.0; }); p.arms.forEach((a, j) => a.rotation.set(0.6, 0, j ? 0.2 : -0.2)); } }
function earsPose(p) { p.arms[0].rotation.set(-0.4, 0, -2.3); p.arms[1].rotation.set(-0.4, 0, 2.3); p.mouth.scale.y = 2.2; p.eyes && p.eyes.forEach((e) => (e.scale.y = 0.25)); }
function phonePose(p, t) { p.arms[1].rotation.set(-1.25, 0.15, 0.35); p.head.rotation.x = 0.35; }
function attachPhone(p, scale = 1.6) { p.g.updateMatrixWorld(true); PHONE.visible = true; PHONE.scale.setScalar(scale); PHONE.position.copy(p.arms[1].localToWorld(V3(0, -0.5, 0.1))); PHONE.lookAt(headPos(p)); }
// Menge (instanziert)
const PH_ON = (t) => t > T.hast - 0.2 && t < T.wer;
function massState(p, t, s) {
  if (p.k === GI) return null;
  let x = p.x, z = p.z, y = 0, yaw = faceTo([x, z], [FTC[0], FTC[1]]) + p.yaw * 1.6, aL = [0.05 * Math.sin(t * 1.3 + p.k), -0.12], aR = [-0.05 * Math.sin(t * 1.3 + p.k), 0.12], lL = 0, lR = 0, lean = 0, hx = 0, phone = false;
  if (s.n === "drone" || s.n === "fill") { const ta = T.s1 + 0.2 + p.app * (T.handy - 0.6 - T.s1), uu = ramp(t, ta, ta + 0.6); if (uu <= 0) return null; z += (1 - eout(uu)) * 9; const w = Math.sin(t * 9 + p.k) * 0.5 * (1 - uu); lL = w; lR = -w; }
  const wer = sceneIn(s, "wer", "gjump", "gtalk");
  if (!wer) { const h = jumpH(t, p.jt, p.hj); y = h; if (h > 0.05) { aL = [-0.2 + 0.2 * Math.sin(t * 2.6 + p.k), -2.7]; aR = [-0.2 + 0.2 * Math.sin(t * 2.9 + p.k), 2.7]; lL = -0.35; lR = -0.25; hx = -0.15; } else if (h < -0.02) { aL = [0.7, -0.2]; aR = [0.7, 0.2]; lean = 0.2; } }
  if (!wer && t > T.mini - 0.3 && t < T.danach + 0.3 && t > T.knall + 0.4) { aL = [-0.6, -2.2]; aR = [-0.6, 2.2]; }
  if (!wer && t > T.danach) { const wt = Math.max(0, Math.min(t, T.netz) - T.danach) + (inZR(t) ? (t - ZR()[1][0]) * 6 : t > ZR()[1][1] ? (ZR()[1][1] - ZR()[1][0]) * 6 : 0), dz = p.z > -8 ? 1 : -1, dx = p.x > 8 ? 0.4 : -0.15; const mv = Math.min(7, wt * 1.3); x = Math.min(22.5, x + dx * mv); z += dz * mv; yaw = Math.atan2(dx, dz); if (t < T.netz || inZR(t)) { const w = Math.sin(t * (inZR(t) ? 30 : 7) + p.k) * 0.5; lL = w; lR = -w; aL = [-w * 0.6, -0.12]; aR = [w * 0.6, 0.12]; } if (Math.abs(z) > 70 || Math.hypot(x - FTC[0], z - FTC[1]) < 9) return null; }
  if (PH_ON(t) && !wer) { aR = [-2.3, 0.1]; phone = true; hx = -0.3; }
  if (wer) { yaw = faceTo([x, z], GP) + p.yaw * 0.2; if (t > T.g1 - 0.3) hx = -0.25 * airK2(t); }
  if (isNight(s) && !MPJ) { MPAL(true); MPJ = true; } if (!isNight(s) && MPJ && !HOOKF) { MPAL(false); MPJ = false; }
  return { x, y, z, yaw, aL, aR, lL, lR, lean, hx, phone, sc: p.sc }; }
const airK2 = (t) => clamp(gJumpH(t) / 0.3);
function updateMass(t, s) { const city = CITY.visible; if (!city) { flushMass(false); return; } const cx = CAM.position.x, cz = CAM.position.z, low = CAM.position.y < 3;
  for (const p of MSP) { let st = massState(p, t, s); if (st && low && Math.hypot(st.x - cx, st.z - cz) < 2.0) st = null; setMass(p.k, st); } flushMass(true); }
function updatePeople(t, s) {
  ALL.forEach((p) => (p.g.visible = false)); MEFULL.g.visible = false; SHADES.visible = false; CANE.visible = false; HATW.visible = false; PHONE.visible = false; CROWD.forEach((p) => (p.g.visible = false)); KUMPEL.g.visible = false; THIEF.g.visible = false;
  if (!CITY.visible) return;
  const wer = sceneIn(s, "wer", "gjump", "gtalk");
  // Kumpel + Leute drumherum
  { const p = KUMPEL; resetP(p); place(p, KUP[0], 0, KUP[1], KYAW); const h = wer ? 0 : jumpH(t, 0, 0.55); p.g.position.y += h; jumpPose(p, t, h);
    if (sceneIn(s, "phone", "netz")) { phonePose(p, t); attachPhone(p); phoneScr(s.n === "phone" ? "cd" : "chat", s.n === "phone" ? Math.max(0, Math.ceil(T.spr - t)) : (t > T.netzw - 0.3 ? 1 : 0)); }
    if (s.n === "kumpel") { p.head.rotation.x = -0.1; p.arms[0].rotation.set(-0.6, 0, -0.9); p.arms[1].rotation.set(-0.6, 0, 0.9); p.head.rotation.z = 0.12 * Math.sin(t * 2.2); p.mouth.scale.y = talkM(t, T.x1, T.cd - 0.1, 3.2) * 1.2; }
    if (t > T.knall + 0.4 && t < T.danach + 0.2 && !wer) earsPose(p);
    if (PH_ON(t) && !wer && s.n !== "netz") { p.arms[1].rotation.set(-2.3, 0, 0.1); p.head.rotation.x = -0.3; }
    if (wer) { p.g.rotation.y = faceTo(KUP, GP); } }
  CROWD.forEach((p, k) => { resetP(p); const q = CRP[k]; if (!q) return; if (s.n === "bus") { const bx = 0.6 + k * 0.42, bz = -6.05 + (k % 2) * 0.55; place(p, bx, 0, bz, Math.PI + 0.2 * (rnd(k, 1401) - 0.5)); p.arms.forEach((a, j) => a.rotation.set(-1.4, 0, j ? 0.2 : -0.2)); p.g.rotation.x = 0.12; return; }
    let yaw = faceTo(q, [FTC[0], FTC[1]]) + 0.6 * (rnd(k, 1402) - 0.5); if (wer) yaw = faceTo(q, GP); place(p, q[0], 0, q[1], yaw); const h = wer ? 0 : jumpH(t, (rnd(k, 1403) - 0.5) * 0.1, 0.45 + rnd(k, 1404) * 0.15); p.g.position.y += h; jumpPose(p, t, h);
    if (t > T.knall + 0.4 && t < T.danach + 0.2 && !wer) earsPose(p);
    if (t > T.danach && !wer && t < T.wer) { const dz = q[1] > -8 ? 1 : -1, wt = Math.max(0, Math.min(t, T.netz) - T.danach) * 1.3 + (t > ZR()[1][0] ? Math.min(t - ZR()[1][0], ZR()[1][1] - ZR()[1][0]) * 7.8 : 0); p.g.position.z += dz * wt; p.g.rotation.y = dz > 0 ? 0 : Math.PI; if (t < T.netz) p.g.position.y += walkP(p, t); }
    if (PH_ON(t) && !wer) { p.arms[1].rotation.set(-2.3, 0, 0.1); p.head.rotation.x = -0.3; } });
  // Günther
  { const p = THIEF; resetP(p); const yaw = faceTo(GP, [FTC[0], FTC[1]]); place(p, GP[0], 0, GP[1], yaw);
    if (wer) { const h = gJumpH(t); p.g.position.y += h; jumpPose(p, t, h); if (s.n === "gtalk") { p.g.rotation.y = faceTo(GP, [GP[0] + 3, GP[1] + 3]); p.arms[0].rotation.set(-1.1 + 0.3 * Math.sin(t * 7), 0, -0.5); p.arms[1].rotation.set(-0.8, 0, 0.9 + 0.2 * Math.sin(t * 6)); p.mouth.scale.y = talkM(t, T.d1, T.s10 - 0.15, 3.2) * 1.3; } }
    else if (airK(t) > 0.5) { p.head.rotation.x = -0.5; p.head.rotation.y = 0.4 * Math.sin(t * 2); p.mouth.scale.y = 1.6; }
    else if (t > T.danach && t < T.wer) p.g.visible = false; }
  updateMass(t, s);
}
// ---------- Welt-Update ----------
const LANE = (() => { const m = {}; ROADV.forEach((v) => { (m[v.x] = m[v.x] || []).push(v); }); const o = new Map(); for (const k in m) m[k].sort((a, b) => a.z - b.z).forEach((v, j) => o.set(v, j)); return o; })();
function updateWorld(t, s) { const jam = t > T.danach && !sceneIn(s, "wer", "gjump", "gtalk");
  for (const v of ROADV) { let z; if (jam) { z = -95 + LANE.get(v) * 6.6 + (v.x * 7) % 3 + Math.min(1, (t - T.danach) * 0.05) * 2 * Math.sign(v.v); } else { const Lr = 200; z = v.z + v.v * t; z = -100 + (((z + 100) % Lr) + Lr) % Lr; } v.g.visible = true; v.g.position.set(v.x, 0, z); v.g.rotation.set(0, v.ry, 0); }
  for (const [b, z] of [[BUSA, -8.0], [BUSB, -13.0]]) { b.position.set(3.5, 0, z); b.rotation.set(0, Math.PI / 2, 0); }
  MEB.position.set(5.6, 0, 9.6); MEB.rotation.set(0, 0.15, 0); MEB.visible = false;
  SMALL.forEach((o) => (o.g.visible = false)); PCARS.forEach((g) => (g.visible = false));
  updPuffs(t, s);
  if (typeof ANCHOR !== "undefined") ANCHOR.g.visible = false; }
// ---------- Rendern ----------
let ready = false, pending = 0, HOOKF = 0, HOOKW = 0;
const HOOKC = [0.76, 1.52];
function hookMap(t) { if (t >= T.s1) return null; if (t < 0.76) return lerp(T.tonnen - 0.6, T.tonnen + 0.15, t / 0.76); if (t < 1.52) return lerp(T.knall - 0.2, T.knall + 0.55, (t - 0.76) / 0.76); return lerp(T.g1 - 0.35, T.g1 + 0.3, (t - 1.52) / (T.s1 - 1.52)); }
const HOOKS = () => [[0, "air", T.abw - 0.1, T.erde], [0.76, "boom", T.knall - 0.4, T.laut], [1.52, "gjump", T.g1 - 0.1, T.d1]];
function renderAt(t) { const hm = hookMap(t); if (hm != null) { HOOKF = 1; HOOKW = Math.max(0, 1 - Math.min(...HOOKC.map((c) => Math.abs(t - c))) / 0.09) * 0.8; const H_ = HOOKS().filter((x) => t >= x[0]).pop(); renderCore(hm, { n: H_[1], a: H_[2], b: H_[3] }); HOOKF = 0; return; } renderCore(t); }
function renderCore(t, sOver) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; RED = 0;
  const s = sOver || sceneAt(t); lights(t, s); updatePeople(t, s); updateWorld(t, s); setupCamera(t, s); lights(t, s); updatePeople(t, s); updateWorld(t, s); HANDS.visible = false; CAM.updateMatrixWorld(true);
  R3.setClearColor(isLab(s) ? 0x2a2a30 : 0x000000, 1);
  const src = render3D();
  composite(src, { tint: isGlobe(s) ? "rgba(140,170,255,0.08)" : isNight(s) ? "rgba(120,150,255,0.14)" : isLab(s) ? "rgba(255,220,170,0.08)" : "rgba(255,210,160,0.1)", vig: 0.4, soft: 0.06, bloom: isGlobe(s) ? 0.5 : 0.3, blur: 7, mid0: 0.22, mid1: 0.8, speed: inZR(t) ? 0.35 : 0, gray: 0 });
  screen();
  for (const [t0, k, d] of [[T.s1, 0.5, 0.2], [T.knall, 0.5, 0.2], [T.spr + 0.05, 0.3, 0.15]]) if (t > t0 && t < t0 + d) WHITE = Math.max(WHITE, k * (1 - (t - t0) / d));
  if (!HOOKF) for (const c of CUTS()) if (Math.abs(t - c) < 0.07) BLACK = Math.max(BLACK, 0.5 * (1 - Math.abs(t - c) / 0.07));
  if (HOOKF) WHITE = Math.max(WHITE, HOOKW);
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  labels(t, s);
  if (!HOOKF) hud(t, s);
  if (s.n === "jump") { const d = t - T.spr; if (d > -0.01 && d < 0.6) comicBurst(d, "SPRING!", "#ffe11a", { pos: V3(-2, 5.5, -4) }); }
  if (s.n === "boom") { const d = t - T.knall; if (d > -0.01 && d < 0.6) comicBurst(d, "BUMM!", "#ff7a3a", { pos: V3(C0[0], 2, C0[1]) }); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray() });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); try { await document.fonts.load('40px "Noto Color Emoji"', "🌍⚖️🧍⚛️☀️🌅🌙😴📈⚠️🔊🏠🚗🚌📵⏱️👶🦘🕐🏈📱"); } catch (e) {} await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
function comicBurst(d, word, col, P) { const h = (P.pos ? P.pos.clone() : headPos(P)).project(CAM); if (h.z > 1) return; const x = clamp((h.x * 0.5 + 0.5) * W, 300, W - 300), y = clamp((-h.y * 0.5 + 0.5) * H, 420, 900) - 60, sc = (d < 0.12 ? back(d / 0.12) : 1) * (1 + 0.08 * d) * (word.length > 5 ? 0.8 : 1);
  screen(); ctx.save(); ctx.globalAlpha = 1 - ramp(d, 0.4, 0.55); ctx.translate(x, y); ctx.rotate(-0.15); ctx.scale(sc, sc);
  ctx.beginPath(); for (let k = 0; k < 28; k++) { const r = k % 2 ? 120 : 200 + 20 * Math.sin(k * 7.3), an = k / 28 * Math.PI * 2; ctx.lineTo(Math.cos(an) * r * (word.length > 5 ? 1.5 : 1.15), Math.sin(an) * r * 0.8); } ctx.closePath();
  ctx.fillStyle = "#fff"; ctx.strokeStyle = "#1a0f10"; ctx.lineWidth = 14; ctx.lineJoin = "round"; ctx.stroke(); ctx.fill();
  ctx.font = "900 118px Nunito"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 18; ctx.strokeText(word, 0, 6); ctx.fillStyle = col; ctx.fillText(word, 0, 6); ctx.restore(); }
