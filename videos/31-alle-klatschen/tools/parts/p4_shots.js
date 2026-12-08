// ===== Video 31: Was passiert, wenn alle Menschen gleichzeitig klatschen? – Countdown, Klatschen, Schallwellen, Tauben, Globus, Stille, Günther =====
let BLACK = 0, WHITE = 0, RED = 0;
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, -(tz - z));
const pitTo = (x, y, z, tx, ty, tz) => Math.atan2(ty - y, Math.hypot(tx - x, tz - z));
const L = (t, x, y, z, tx, ty, tz, fov) => [t, x, y, z, yawTo(x, z, tx, tz), pitTo(x, y, z, tx, ty, tz), fov];
const _v = V3(), _w = V3();
const headPos = (p) => p.head.getWorldPosition(_v.set(0, 0, 0)).clone();
const pl = (K, x) => { if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) return lerp(K[i - 1][1], K[i][1], (x - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };
// ---------- Zeit ----------
const ZR = () => [[T.s1 + 0.05, T.handy - 0.1], [T.s10 + 0.05, T.s11 - 0.05]];
const inZR = (t) => ZR().some(([a, b]) => t > a && t < b);
const SEC = 1 / 3600;
const HK = () => [[T.s1, 11 + 40 / 60], [T.handy - 0.1, 12 - (T.spr - T.handy + 0.1) * SEC], [T.spr, 12], [T.s10 + 0.05, 12 + (T.s10 + 0.05 - T.spr) * SEC], [T.s11 - 0.05, 12.5], [T.ende, 12.5 + 3 * SEC]];
let _HK = null; const HRS = (t) => pl(_HK || (_HK = HK()), t);
// ---------- Klatschen ----------
const CL0 = () => T.spr, CLE = () => T.hoeren + 0.05;
function clapK(t, ph, rate = 4.4, end = CLE()) { const on = ramp(t, CL0() - 0.5, CL0() - 0.25) * (1 - ramp(t, end, end + 0.35)); if (on <= 0) return { on: 0, c: 0 };
  if (t < CL0()) return { on, c: Math.pow(ramp(t, CL0() - 0.14, CL0()), 2) };
  const x = (t - CL0()) * rate + ph * ramp(t, CL0() + 0.3, CL0() + 1.8); return { on, c: Math.pow(0.5 + 0.5 * Math.cos(2 * Math.PI * x), 3) }; }
const gClap = (t) => clapK(t, 0.3, 2.6, T.s10 + 0.2);
// ---------- Orte ----------
const C0 = [-8, -4], KUP = [6.0, 10.2], KYAW = Math.atan2(C0[0] - KUP[0], C0[1] - KUP[1]);
const GI = (() => { let b = 0, bd = 1e9; MSP.forEach((p, i) => { const d = Math.hypot(p.x + 5, p.z - 3); if (d < bd) { bd = d; b = i; } }); return b; })();
const GP = [MSP[GI].x, MSP[GI].z];
const CRP = []; for (let k = 0; CRP.length < 16 && k < 200; k++) { const a = rnd(k, 1201) * 6.283, r = 1.3 + rnd(k, 1202) * 1.4, x = KUP[0] + Math.sin(a) * r, z = KUP[1] + Math.cos(a) * r; let da = Math.abs(((a - KYAW + 9.42) % 6.283) - 3.14); if (da < 0.75 && r < 2.6) continue; if (CRP.some((q) => Math.hypot(q[0] - x, q[1] - z) < 0.85)) continue; CRP.push([x, z]); }
const TCAM = [23.6, 18.5], TLOOK = [23.4, 8];
const GLOBES = ["gall1", "gall2"];
const isGlobe = (s) => GLOBES.includes(s.n);
const isLab = () => false, isNight = () => false;
const isWer = (s) => sceneIn(s, "wer", "gtalk");
// ---------- Szenen (Endzeit, Name) ----------
const SCN = () => [[T.kurz - 0.1, "drone"], [T.handy - 0.1, "fill"], [T.x1, "phone"], [T.cd, "kumpel"], [T.spr - 0.05, "count"], [T.spr + 1.35, "clap"], [T.schall, "air"], [T.schallw - 0.1, "riese"], [T.welle, "speed"], [T.ende_p - 0.4, "ohr"], [T.donner, "vogel"], [T.tauben, "stadt"], [T.hunde - 0.15, "taub1"], [T.all, "taub2"], [T.nichts - 0.3, "gall1"], [T.stille, "gall2"], [T.totale - 0.15, "stille1"], [T.wer, "stille2"], [T.d1, "wer"], [T.s10, "gtalk"], [T.s11, "fazit"], [1e9, "end"]];
let _SCN = null; function sceneAt(t) { const S = _SCN || (_SCN = SCN()); for (let i = 0; i < S.length; i++) if (t < S[i][0]) return { n: S[i][1], a: i ? S[i - 1][0] : 0, b: S[i][0] }; }
const CUTS = () => (_SCN || (_SCN = SCN())).slice(0, -1).map((s) => s[0]);
const sceneIn = (s, ...n) => n.includes(s.n);
// ---------- Kamera ----------
const GC = () => GLO.position;
function gcam(t, el, az, dist, fov, ty = 0, tx = 0) { dist *= 1.65; const g = GC(), c = Math.cos(el); return L(t, g.x + Math.sin(az) * c * dist, g.y + Math.sin(el) * dist, g.z + Math.cos(az) * c * dist, g.x + tx, g.y + ty, g.z, fov); }
function faceCam(p, t, u, d0, d1, side, fov = 50, dy = 0, ty = 0.05) { const h = headPos(p), y = p.g.rotation.y, f = [Math.sin(y), Math.cos(y)], d = lerp(d0, d1, u); return L(t, h.x + f[0] * d + f[1] * side, h.y - 0.25 + dy, h.z + f[1] * d - f[0] * side, h.x, h.y + ty, h.z, fov); }
function otsCam(t, u) { const h = headPos(KUMPEL), ph = PHONE.position.clone(), d = h.clone().sub(ph).normalize(), c = ph.clone().addScaledVector(d, lerp(0.6, 0.5, u)); return L(t, c.x, c.y + 0.04, c.z, ph.x, ph.y, ph.z, 46); }
const FZ = (u) => { const a = lerp(0.9, 1.5, u), R = lerp(40, 36, u); return [OC[0] + Math.sin(a) * R, lerp(14, 20, u), OC[1] + Math.cos(a) * R]; };
function camFor(s, t) {
  const u = eio(ramp(t, s.a, s.b)), G = GP;
  switch (s.n) {
    case "drone": return L(t, lerp(150, 62, u), lerp(110, 40, u), lerp(170, 62, u), lerp(-14, -6, u), lerp(30, 0, u), lerp(-24, -6, u), 52);
    case "fill": return L(t, lerp(30, 24, u), lerp(27, 22, u), lerp(34, 27, u), -8, 0, -7, 55);
    case "phone": return otsCam(t, u);
    case "kumpel": return faceCam(KUMPEL, t, u, 2.0, 1.5, 0.55, 50);
    case "count": return L(t, lerp(10.2, 9.6, u), 1.1, lerp(15.0, 14.4, u), -8, 4.0, -12, 62);
    case "clap": return faceCam(KUMPEL, t, u, 1.9, 1.5, -0.35, 52, -0.45, -0.35);
    case "air": { const a = lerp(0.55, 1.0, u), R = 34; return L(t, C0[0] + Math.sin(a) * R, lerp(13, 16, u), C0[1] + Math.cos(a) * R, C0[0], 0.6, C0[1] - 2, 54); }
    case "riese": return faceCam(KUMPEL, t, u, 1.8, 1.45, -0.5, 50, 0.05);
    case "speed": return L(t, KUP[0] + lerp(15, 11, u), lerp(21, 17, u), KUP[1] + lerp(15, 11, u), KUP[0] - 2, 0, KUP[1] - 2, 55);
    case "ohr": return faceCam(KUMPEL, t, u, 3.0, 2.4, 0.9, 52, 0.2);
    case "vogel": return L(t, C0[0] + lerp(3, 1, u), lerp(82, 72, u), C0[1] + lerp(9, 6, u), C0[0], 0, C0[1], 55);
    case "stadt": return L(t, lerp(240, 205, u), lerp(300, 265, u), lerp(320, 275, u), -20, 0, -20, 55);
    case "taub1": { const k = eio(ramp(t, T.tauben + 0.3, T.tauben + 2.0)); return L(t, TCAM[0], lerp(0.5, 0.7, u), TCAM[1], TLOOK[0], lerp(0.4, 5.0, k), TLOOK[1], 58); }
    case "taub2": return L(t, -6, 1.6, lerp(0.5, -1, u), OC[0], lerp(14, 17, u), OC[1], 64);
    case "gall1": return gcam(t, 0.25, lerp(-0.35, 0.15, u), lerp(150, 132, u), 46);
    case "gall2": return gcam(t, lerp(0.35, 0.5, u), 0.0, lerp(132, 105, u), 44, -6);
    case "stille1": return L(t, lerp(15, 12.5, u), lerp(3.4, 4.2, u), lerp(17, 14.5, u), -6, 1.6, -6, 55);
    case "stille2": return faceCam(KUMPEL, t, u, 2.0, 1.7, 0.5, 50);
    case "wer": return L(t, G[0] + lerp(17, 4.2, u), lerp(14, 2.6, u), G[1] + lerp(19, 4.8, u), G[0], lerp(0.8, 1.6, u), G[1], 50);
    case "gtalk": return faceCam(THIEF, t, u, 2.0, 1.6, -0.5, 50, 0.05);
    case "fazit": { const p = FZ(u); return L(t, p[0], p[1], p[2], OC[0], 14, OC[1], 58); }
    case "end": { const w = eio(ramp(t, s.a, T.ende)), p = FZ(1); return L(t, lerp(p[0], p[0] + 30, w), lerp(p[1], 80, w), lerp(p[2], p[2] + 40, w), OC[0], lerp(10, 0, w), OC[1], 55); }
  }
  return L(t, 10, 5, 20, 0, 0, 0, 60); }
function shakeAmp(t) { let a = 0; for (const [t0, k, d] of [[T.spr, 0.3, 0.3]]) if (t > t0 && t < t0 + d) a += k * (1 - (t - t0) / d) ** 2; return a; }
function setupCamera(t, s) { const [, x, y, z, yaw, pitch, fov, roll = 0] = camFor(s, t), a = shakeAmp(t);
  CAM.position.set(x + noise(t * 28, 1) * 0.06 * a, y + noise(t * 28, 2) * 0.06 * a, z); CAM.fov = fov; CAM.near = isGlobe(s) ? 1 : 0.05; CAM.far = 20000; CAM.updateProjectionMatrix(); CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch + noise(t * 24, 3) * 0.02 * a, -yaw + noise(t * 24, 4) * 0.02 * a, roll + Math.sin(t * 0.45) * 0.006 + noise(t * 20, 5) * 0.03 * a); CAM.updateMatrixWorld(true); }
// ---------- Licht + Himmel ----------
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
const mixC = (c, a, b, k) => c.set(a).lerp(_c2.set(b), clamp(k));
const WIDE = ["drone", "fazit", "end", "air", "vogel", "stadt", "taub2", "fill", "speed"];
function sunDirFor(s, t) { if (s.n === "drone") return V3(0.35, lerp(0.6, 0.8, ramp(t, s.a, s.b)), 0.5).normalize(); if (sceneIn(s, "fazit", "end")) return V3(0.35, lerp(0.8, 0.35, ramp(t, T.s10, T.ende)), 0.5).normalize(); return V3(0.35, 0.8, 0.5).normalize(); }
function focusOf(t, s) { switch (s.n) { case "phone": case "kumpel": case "ohr": case "riese": case "clap": case "count": case "stille2": case "speed": return V3(KUP[0] - 3, 0, KUP[1] - 3); case "wer": case "gtalk": return V3(GP[0], 0, GP[1]); case "taub1": return V3(TLOOK[0], 0, TLOOK[1]); case "taub2": case "fazit": case "end": return V3(OC[0], 0, OC[1]); case "stille1": return V3(2, 0, 4); } return V3(C0[0], 0, C0[1]); }
function lights(t, s) {
  const glob = isGlobe(s), city = !glob;
  const sd = sunDirFor(s, t), e = sd.y, day = clamp((e + 0.05) / 0.3), gold = clamp(1 - Math.abs(e - 0.06) / 0.16), night = clamp(-e / 0.12);
  SKY.visible = city; CITY.visible = city; GBIG.visible = city; LAB.visible = false; CLOUDS.forEach((c) => (c.visible = city && day > 0.3)); GLO.visible = glob; SUNSP.visible = city && e > -0.05; SUNSP2.visible = false;
  mixC(skyU.top.value, "#03060f", "#2f6ec0", day); skyU.top.value.lerp(_c1.set("#3a4a8a"), gold * 0.5);
  mixC(skyU.hor.value, "#0e1428", "#cfe2f2", day); skyU.hor.value.lerp(_c1.set("#ff9a5a"), gold * 0.75);
  if (s.n === "stadt") { skyU.top.value.lerp(_c1.set("#3a4258"), 0.5); skyU.hor.value.lerp(_c1.set("#8a92a6"), 0.4); }
  skyU.sunD.value.copy(sd); skyU.sunK.value = clamp(e * 8 + 0.6); skyU.dark.value = 0;
  const starK = glob ? 1 : 0;
  STARM.forEach((m, k) => (m.opacity = clamp(starK) * (k ? 0.7 : 1))); STARF.visible = starK > 0.02; STARF.quaternion.setFromAxisAngle(POLE, -t * 0.01);
  SUNSP.position.copy(CAM.position).addScaledVector(sd, 5000); SUNSP.material.opacity = clamp((e + 0.05) * 10); SUNSP.scale.setScalar(1300);
  CLOUDS.forEach((c) => { c.material.color.set("#ffffff").lerp(_c1.set("#ffb080"), gold * 0.7).lerp(_c2.set("#20263a"), night); });
  FOG.color.copy(skyU.hor.value); FOG.near = 90; FOG.far = 900; if (sceneIn(s, ...WIDE)) { FOG.near = 200; FOG.far = 2000; }
  SC.fog = city ? FOG : null; GBM.color.copy(FOG.color);
  HEMI.color.set("#c8daff").lerp(_c1.set("#ffd0b0"), gold * 0.5); HEMI.groundColor.set("#6a5a4a"); HEMI.intensity = glob ? 0.15 : lerp(0.2, 1.0, day) + 0.15 * gold;
  SUNL.color.set("#fff2dc").lerp(_c1.set("#ffa050"), gold); SUNL.intensity = glob ? 0 : 3.0 * day; R3.toneMappingExposure = glob ? 1.0 : lerp(1.1, 0.95, day);
  if (s.n === "stadt") SUNL.intensity *= 0.75;
  SC.environmentIntensity = city ? lerp(0.25, 1, day) : 1;
  LABL.intensity = 0;
  const F = focusOf(t, s), r = sceneIn(s, ...WIDE) ? 60 : 24; Object.assign(SUNL.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 20, far: 300 }); SUNL.shadow.camera.updateProjectionMatrix();
  const sl = e > 0.03 ? sd : V3(sd.x, 0.03, sd.z).normalize(); SUNL.position.set(F.x + sl.x * 120, F.y + sl.y * 120, F.z + sl.z * 120); SUNL.target.position.copy(F);
  FACMS.forEach((m) => (m.emissiveIntensity = 0.95 * night)); BGM.forEach((m) => (m.emissiveIntensity = 0.95 * night)); SHOPMS.forEach((m) => (m.emissiveIntensity = 0.2 + 0.6 * night)); LAMPS.forEach((l) => (l.material.emissiveIntensity = 2.4 * night));
  if (CLKR) CLKR.rotation.y = -HRS(t) * Math.PI / 12;
  WATER.visible = city;
  if (glob) globeUpdate(t, s); }
// ---------- Globus ----------
const B_LON = 13.4 * Math.PI / 180, FACE = (lonRad) => -(Math.PI / 2 + lonRad);
function globeUpdate(t, s) { let spin = FACE(B_LON) + (s.n === "gall1" ? (t - s.a) * 0.12 - 0.2 : 0), sun = V3(0.45, 0.35, 0.82).normalize();
  GTILT.rotation.set(0, 0, 0); GLOBE.rotation.set(0, spin, 0); GLOU.uSun.value.copy(sun); GLOU.uAmb.value = 0.16; GLOU.uIce.value = 78; GLOU.uHot.value = 0;
  gdots(0); GDOTS.visible = true;
  BPIN.visible = s.n === "gall2"; NYPIN.visible = SYDPIN.visible = false; BPIN.scale.setScalar(1 + 0.2 * Math.abs(Math.sin(t * 4))); }
// ---------- 2D-Beschriftungen ----------
function proj(v) { const p = v.clone().project(CAM); return p.z > 1 ? null : [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H]; }
function tag2d(x, y, str, col, sz = 46, bg = "#0c1420E0") { ctx.save(); ctx.font = `900 ${sz}px Nunito`; const w = ctx.measureText(str).width + 44; rrect(x - w / 2, y - sz * 0.75, w, sz * 1.5, 20, bg, { lw: 5, stroke: col }); text(str, x, y + 2, sz, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
const popIn = (t, t0) => back(clamp((t - t0) / 0.3));
function tagAt(t, t0, x, y, str, col, sz = 62, t1 = 1e9) { if (t < t0 || t > t1) return; const k = popIn(t, t0) * (1 - ramp(t, t1 - 0.2, t1)); if (k < 0.01) return; screen(); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); tag2d(0, 0, str, col, sz); ctx.restore(); }
function arrow2d(x0, y0, x1, y1, col, lw = 12) { screen(); ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); const a = Math.atan2(y1 - y0, x1 - x0); ctx.beginPath(); ctx.moveTo(x1 + Math.cos(a) * 18, y1 + Math.sin(a) * 18); ctx.lineTo(x1 + Math.cos(a + 2.4) * 34, y1 + Math.sin(a + 2.4) * 34); ctx.lineTo(x1 + Math.cos(a - 2.4) * 34, y1 + Math.sin(a - 2.4) * 34); ctx.fill(); ctx.restore(); }
function bigNum(t, t0, str, col = "#ffe11a") { const d = t - t0; if (d < 0 || d > 0.75) return; const k = (d < 0.18 ? back(d / 0.18) : 1) * (1 + 0.15 * d), a = 1 - ramp(d, 0.55, 0.75); screen(); ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 700); ctx.scale(k, k); ctx.font = "900 380px Nunito"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.lineWidth = 34; ctx.strokeStyle = "#1a0f10"; ctx.strokeText(str, 0, 0); ctx.fillStyle = col; ctx.fillText(str, 0, 0); ctx.restore(); }
function ringsAt(t, t0, x, y, col = "#ffffff") { if (t < t0) return; screen(); ctx.save(); ctx.lineWidth = 10; for (let k = 0; k < 4; k++) { const u = ((t - t0) * 0.9 + k / 4) % 1; ctx.strokeStyle = col; ctx.globalAlpha = (1 - u) * 0.7; ctx.beginPath(); ctx.arc(x, y, 60 + u * 420, 0, 7); ctx.stroke(); } ctx.restore(); }
function muteDraw(t, t0, x, y) { const d = t - t0; if (d < 0) return; const k = back(clamp(d / 0.35)); screen(); ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.fillStyle = "#0c1420F0"; ctx.strokeStyle = "#ff5a4a"; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 170, 0, 7); ctx.fill(); ctx.stroke();
  ctx.font = '170px "Noto Color Emoji"'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("🔇", 0, 10); ctx.restore(); }
function labels(t, s) { GLO.updateMatrixWorld(true);
  if (s.n === "count") { bigNum(t, T.drei - 0.05, "3"); bigNum(t, T.zwei - 0.05, "2"); bigNum(t, T.eins - 0.05, "1", "#ff5a4a"); }
  if (s.n === "air") tagAt(t, s.a + 0.1, 540, 470, "👏 8 MRD. MENSCHEN", "#ffd21a", 58);
  if (s.n === "riese") tagAt(t, T.riesen - 0.1, 540, 470, "💥 RIESENKNALL? NÖ.", "#ff5a4a", 56);
  if (s.n === "speed") { tagAt(t, s.a + 0.1, 540, 450, "🔊 SCHALL", "#ffffff", 52); tagAt(t, T.meter - 0.2, 540, 560, "🐌 NUR 340 m/s", "#ffd21a", 60); }
  if (s.n === "ohr") tagAt(t, T.zuerst - 0.1, 540, 470, "👂 ZUERST: DIE NACHBARN", "#ffffff", 48);
  if (s.n === "vogel") { const q = proj(V3(KUP[0], 2, KUP[1])); if (q) tagAt(t, s.a + 0.1, q[0], q[1] - 70, "👂 DU", "#ffd21a", 44); const f = proj(V3(C0[0] - 20, 2, C0[1] - 30)); if (f) tagAt(t, T.ende_p - 0.1, Math.min(840, Math.max(270, f[0])), f[1], "ANDERES ENDE", "#9fd8ff", 40); tagAt(t, T.spaeter - 0.5, 540, 470, "⏱️ FAST 1 SEKUNDE SPÄTER", "#ffd21a", 50); }
  if (s.n === "stadt") { tagAt(t, s.a + 0.1, 540, 450, "🔊 GANZ BERLIN KLATSCHT", "#ffffff", 50); tagAt(t, T.gewitter - 0.3, 540, 560, "🌩️ WIE EIN GEWITTER", "#ffd21a", 56); }
  if (s.n === "taub1") tagAt(t, T.taubw - 0.2, 540, 470, "🐦 TAUSENDE TAUBEN", "#ffffff", 56);
  if (s.n === "taub2") { tagAt(t, s.a + 0.05, 540, 450, "🐕 HUNDE BELLEN", "#ffb36a", 50); tagAt(t, T.babys - 0.1, 540, 560, "👶 BABYS: WACH", "#ffb0d0", 50); }
  if (s.n === "gall1") tagAt(t, s.a + 0.15, 540, 450, "🚀 IM WELTALL …", "#ffffff", 52);
  if (s.n === "gall2") { muteDraw(t, s.a + 0.1, 540, 700); tagAt(t, s.a + 0.2, 540, 430, "NICHTS ZU HÖREN", "#ff5a4a", 54); tagAt(t, T.luft - 0.2, 540, 1000, "KEINE LUFT = KEIN SCHALL", "#9fd8ff", 46); }
  if (s.n === "stille1" || s.n === "stille2") tagAt(t, Math.max(s.a + 0.1, T.totale - 0.2), 540, 470, "🤫 TOTALE STILLE", "#ffffff", 58);
  if (s.n === "wer" && t > T.weiter - 0.3) { const q = proj(headPos(THIEF).add(V3(0, 0.7, 0))); if (q) tagAt(t, T.weiter - 0.2, q[0], q[1] - 40, "GÜNTHER", "#5dd84a", 44); }
  if (s.n === "gtalk") tagAt(t, s.a + 0.1, 540, 470, "👏 KLATSCHT IMMER NOCH", "#ffd21a", 48);
  if (s.n === "fazit") { tagAt(t, T.kein - 0.2, 540, 430, "💥 KEIN RIESENKNALL", "#9fd8ff", 50); tagAt(t, T.therapie - 0.9, 540, 530, "🐦 TAUBEN: THERAPIE NÖTIG", "#ffd21a", 46); }
}
// ---------- Figuren ----------
const talkM = (t, a, b, k = 2.5) => (t > a && t < b ? 1 + Math.abs(Math.sin(t * 11)) * k : 1);
function resetP(p) { p.g.rotation.set(0, 0, 0); p.legs.forEach((l) => { l.rotation.set(0, 0, 0); if (l.knee) l.knee.rotation.set(0, 0, 0); }); p.arms.forEach((a) => a.rotation.set(0, 0, 0)); p.head.rotation.set(0, 0, 0); p.mouth.scale.y = 1; if (p.eyes) p.eyes.forEach((e) => (e.scale.y = 1)); }
const place = (p, x, y, z, yaw) => { p.g.visible = true; p.g.position.set(x, y, z); p.g.rotation.order = "YXZ"; p.g.rotation.y = yaw; };
const faceTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
function earsPose(p) { p.arms[0].rotation.set(-0.4, 0, -2.3); p.arms[1].rotation.set(-0.4, 0, 2.3); p.mouth.scale.y = 1.6; p.eyes && p.eyes.forEach((e) => (e.scale.y = 0.25)); }
function shrugPose(p, t) { p.arms[0].rotation.set(-0.7, 0, -0.75); p.arms[1].rotation.set(-0.7, 0, 0.75); p.head.rotation.z = 0.18; p.mouth.scale.y = 0.6; }
const CLX = -1.45, CLOP = 0.12, CLCL = 0.72;
function clapPose(p, k) { if (k.on <= 0) return; const z = lerp(0.2, 1.0, k.c); p.arms[0].rotation.set(lerp(p.arms[0].rotation.x, CLX, k.on), 0, lerp(p.arms[0].rotation.z, z, k.on)); p.arms[1].rotation.set(lerp(p.arms[1].rotation.x, CLX, k.on), 0, lerp(p.arms[1].rotation.z, -z, k.on)); p.mouth.scale.y = Math.max(p.mouth.scale.y, 1 + 0.8 * k.on); }
function phonePose(p, t) { p.arms[1].rotation.set(-1.25, 0.15, 0.35); p.head.rotation.x = 0.35; }
function attachPhone(p, scale = 1.6) { p.g.updateMatrixWorld(true); PHONE.visible = true; PHONE.scale.setScalar(scale); PHONE.position.copy(p.arms[1].localToWorld(V3(0, -0.5, 0.1))); PHONE.lookAt(headPos(p)); }
// Menge (instanziert)
function massState(p, t, s) {
  if (p.k === GI) return null;
  let x = p.x, z = p.z, y = 0, yaw = faceTo([x, z], [FTC[0], FTC[1]]) + p.yaw * 1.6, aL = [0.05 * Math.sin(t * 1.3 + p.k), -0.12], aR = [-0.05 * Math.sin(t * 1.3 + p.k), 0.12], lL = 0, lR = 0, lean = 0, hx = 0;
  if (s.n === "drone" || s.n === "fill") { const ta = T.s1 + 0.2 + p.app * (T.handy - 0.6 - T.s1), uu = ramp(t, ta, ta + 0.6); if (uu <= 0) return null; z += (1 - eout(uu)) * 9; const w = Math.sin(t * 9 + p.k) * 0.5 * (1 - uu); lL = w; lR = -w; }
  const wer = isWer(s);
  if (!wer) { const k = clapK(t, p.ex, 3.8 + p.sc * 3); if (k.on > 0) { const zz = lerp(CLOP, CLCL, k.c); aL = [lerp(aL[0], CLX, k.on), lerp(aL[1], zz, k.on)]; aR = [lerp(aR[0], CLX, k.on), lerp(aR[1], -zz, k.on)]; y = 0.03 * k.c * k.on; } }
  if (sceneIn(s, "taub2", "fazit", "end")) hx = -0.35;
  if (wer) yaw = faceTo([x, z], GP) + p.yaw * 0.2;
  return { x, y, z, yaw, aL, aR, lL, lR, lean, hx, phone: false, sc: p.sc }; }
function updateMass(t, s) { const city = CITY.visible; if (!city) { flushMass(false); return; } const cx = CAM.position.x, cz = CAM.position.z, low = CAM.position.y < 3;
  for (const p of MSP) { let st = massState(p, t, s); if (st && low && Math.hypot(st.x - cx, st.z - cz) < 2.0) st = null; setMass(p.k, st); } flushMass(true); }
function updatePeople(t, s) {
  ALL.forEach((p) => (p.g.visible = false)); MEFULL.g.visible = false; SHADES.visible = false; CANE.visible = false; HATW.visible = false; PHONE.visible = false; CROWD.forEach((p) => (p.g.visible = false)); KUMPEL.g.visible = false; THIEF.g.visible = false;
  if (!CITY.visible) return;
  const wer = isWer(s);
  { const p = KUMPEL; resetP(p); place(p, KUP[0], 0, KUP[1], KYAW);
    if (s.n === "phone") { phonePose(p, t); attachPhone(p); phoneScr("cd", Math.max(0, Math.ceil(T.spr - t))); }
    if (s.n === "kumpel") { p.head.rotation.x = -0.1; p.arms[0].rotation.set(-0.6, 0, -0.9); p.arms[1].rotation.set(-0.6, 0, 0.9); p.head.rotation.z = 0.12 * Math.sin(t * 2.2); p.mouth.scale.y = talkM(t, T.x1, T.cd - 0.1, 3.2) * 1.2; }
    if (s.n === "riese") { if (t < T.riesen + 0.35) earsPose(p); else shrugPose(p, t); }
    else if (!wer) { clapPose(p, clapK(t, 0, 4.4)); if (s.n === "ohr") { p.head.rotation.z = 0.25; p.head.rotation.y = 0.3 * Math.sin(t * 1.5); } }
    if (sceneIn(s, "stille1", "stille2")) { p.head.rotation.y = 0.5 * Math.sin((t - T.stille) * 1.6); }
    if (wer) p.g.rotation.y = faceTo(KUP, GP); }
  CROWD.forEach((p, k) => { resetP(p); const q = CRP[k]; if (!q) return;
    let yaw = faceTo(q, [FTC[0], FTC[1]]) + 0.6 * (rnd(k, 1402) - 0.5); if (wer) yaw = faceTo(q, GP); place(p, q[0], 0, q[1], yaw);
    if (!wer) clapPose(p, clapK(t, rnd(k, 1403) * 2 - 1, 3.8 + rnd(k, 1404) * 1.5)); });
  { const p = THIEF; resetP(p); const yaw = wer ? faceTo(GP, [GP[0] + 3, GP[1] + 3]) : faceTo(GP, [FTC[0], FTC[1]]); place(p, GP[0], 0, GP[1], yaw);
    clapPose(p, gClap(t)); if (s.n === "gtalk") { p.mouth.scale.y = talkM(t, T.d1, T.s10 - 0.15, 3.2) * 1.3; p.head.rotation.z = 0.1 * Math.sin(t * 3); }
    if (s.n === "wer") p.mouth.scale.y = 1.8; }
  updateMass(t, s);
}
// ---------- Welt-Update ----------
const RSRC = (() => { const o = []; for (let k = 0; o.length < 12 && k < 400; k++) { const p = MSP[Math.floor(rnd(k, 1601) * MSP.length)]; if (o.some((q) => Math.hypot(q[0] - p.x, q[1] - p.z) < 12)) continue; o.push([p.x, p.z]); } return o; })();
const DIST = [[-180, -150], [120, -200], [210, 60], [-60, 190], [-250, 40], [60, 20], [-120, -40], [170, 220], [-220, 230], [260, -120]];
function updRings(t, s) { ringsReset(); if (!CITY.visible) return;
  if (s.n === "air") { RSRC.forEach((q, k) => waves(t, q[0], 2.4, q[1], T.spr + k * 0.03, 13, 1.2, 20, 0.5)); waves(t, KUP[0], 2.4, KUP[1], T.spr, 13, 1.2, 20, 0.5); }
  if (s.n === "clap") waves(t, KUP[0], 1.45, KUP[1], T.spr, 3.2, 0.45, 2.6, 0.9);
  if (s.n === "speed") waves(t, KUP[0], 2.3, KUP[1], s.a - 0.6, 6, 1.4, 22, 0.9, "#ffe58a");
  if (s.n === "ohr") CRP.slice(0, 7).forEach((q, k) => waves(t, q[0], 1.75, q[1], s.a - 0.3 + k * 0.17, 3.2, 1.1, 4.5, 0.55));
  if (s.n === "vogel") { RSRC.forEach((q, k) => waves(t, q[0], 2.4, q[1], s.a + 0.2, 16, 2.5, 48, 0.55)); waves(t, KUP[0], 2.4, KUP[1], s.a + 0.2, 16, 2.5, 48, 0.8, "#ffe58a"); }
  if (s.n === "stadt") DIST.forEach((q, k) => waves(t, q[0], 45, q[1], s.a + k * 0.12, 75, 1.6, 160, 0.95, k % 2 ? "#ffe58a" : "#8fe0ff")); }
function updateWorld(t, s) {
  for (const v of ROADV) { const Lr = 200; let z = v.z + v.v * t; z = -100 + (((z + 100) % Lr) + Lr) % Lr; v.g.visible = true; v.g.position.set(v.x, 0, z); v.g.rotation.set(0, v.ry, 0); }
  for (const [b, z] of [[BUSA, -8.0], [BUSB, -13.0]]) { b.position.set(3.5, 0, z); b.rotation.set(0, Math.PI / 2, 0); }
  MEB.position.set(5.6, 0, 9.6); MEB.rotation.set(0, 0.15, 0); MEB.visible = false;
  SMALL.forEach((o) => (o.g.visible = false)); PCARS.forEach((g) => (g.visible = false)); for (const p of PUFFS) p.visible = false;
  updatePigeons(t, CITY.visible); updRings(t, s);
  if (typeof ANCHOR !== "undefined") ANCHOR.g.visible = false; }
// ---------- Rendern ----------
let ready = false, pending = 0, HOOKF = 0, HOOKW = 0;
const HOOKC = [1.2, 2.4];
function hookMap(t) { if (t >= T.s1) return null; if (t < 1.2) return lerp(T.spr - 0.25, T.spr + 1.0, t / 1.2); if (t < 2.4) return lerp(T.tauben + 0.15, T.tauben + 1.6, (t - 1.2) / 1.2); return lerp(T.g1 - 0.5, T.g1 + 0.5, (t - 2.4) / (T.s1 - 2.4)); }
const HOOKS = () => [[0, "air", T.spr + 1.35, T.schall], [1.2, "taub1", T.tauben, T.hunde - 0.15], [2.4, "wer", T.wer, T.d1]];
function renderAt(t) { const hm = hookMap(t); if (hm != null) { HOOKF = 1; HOOKW = Math.max(0, 1 - Math.min(...HOOKC.map((c) => Math.abs(t - c))) / 0.09) * 0.8; const H_ = HOOKS().filter((x) => t >= x[0]).pop(); renderCore(hm, { n: H_[1], a: H_[2], b: H_[3] }); HOOKF = 0; return; } renderCore(t); }
function renderCore(t, sOver) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; RED = 0;
  const s = sOver || sceneAt(t); lights(t, s); updatePeople(t, s); updateWorld(t, s); setupCamera(t, s); lights(t, s); updatePeople(t, s); updateWorld(t, s); HANDS.visible = false; CAM.updateMatrixWorld(true);
  R3.setClearColor(0x000000, 1);
  const src = render3D();
  composite(src, { tint: isGlobe(s) ? "rgba(140,170,255,0.08)" : s.n === "stadt" ? "rgba(140,160,220,0.14)" : "rgba(255,210,160,0.1)", vig: 0.4, soft: 0.06, bloom: isGlobe(s) ? 0.5 : 0.3, blur: 7, mid0: 0.22, mid1: 0.8, speed: inZR(t) ? 0.35 : 0, gray: 0 });
  screen();
  for (const [t0, k, d] of [[T.s1, 0.5, 0.2], [T.spr + 0.02, 0.35, 0.15]]) if (t > t0 && t < t0 + d) WHITE = Math.max(WHITE, k * (1 - (t - t0) / d));
  if (!HOOKF) for (const c of CUTS()) if (Math.abs(t - c) < 0.07) BLACK = Math.max(BLACK, 0.5 * (1 - Math.abs(t - c) / 0.07));
  if (HOOKF) WHITE = Math.max(WHITE, HOOKW);
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  labels(t, s);
  if (!HOOKF) hud(t, s);
  if (s.n === "clap") { const d = t - T.spr; if (d > -0.01 && d < 0.6) comicBurst(d, "KLATSCH!", "#ffe11a", { pos: headPos(KUMPEL).add(V3(0, -0.5, 0)) }); }
  if (s.n === "taub1") { const d = t - (T.tauben + 0.3); if (d > -0.01 && d < 0.6) comicBurst(d, "FLATTER!", "#9fd8ff", { pos: V3(TLOOK[0], 1.2, TLOOK[1]) }); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray() });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); try { await document.fonts.load('40px "Noto Color Emoji"', "👏💥🔊🐌👂⏱️🌩️🐦🐕👶🚀🔇🤫🏛️⚡🏟️"); } catch (e) {} await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
function comicBurst(d, word, col, P) { const h = (P.pos ? P.pos.clone() : headPos(P)).project(CAM); if (h.z > 1) return; const x = clamp((h.x * 0.5 + 0.5) * W, 300, W - 300), y = clamp((-h.y * 0.5 + 0.5) * H, 420, 900) - 60, sc = (d < 0.12 ? back(d / 0.12) : 1) * (1 + 0.08 * d) * (word.length > 5 ? 0.8 : 1);
  screen(); ctx.save(); ctx.globalAlpha = 1 - ramp(d, 0.4, 0.55); ctx.translate(x, y); ctx.rotate(-0.15); ctx.scale(sc, sc);
  ctx.beginPath(); for (let k = 0; k < 28; k++) { const r = k % 2 ? 120 : 200 + 20 * Math.sin(k * 7.3), an = k / 28 * Math.PI * 2; ctx.lineTo(Math.cos(an) * r * (word.length > 5 ? 1.5 : 1.15), Math.sin(an) * r * 0.8); } ctx.closePath();
  ctx.fillStyle = "#fff"; ctx.strokeStyle = "#1a0f10"; ctx.lineWidth = 14; ctx.lineJoin = "round"; ctx.stroke(); ctx.fill();
  ctx.font = "900 118px Nunito"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 18; ctx.strokeText(word, 0, 6); ctx.fillStyle = col; ctx.fillText(word, 0, 6); ctx.restore(); }
