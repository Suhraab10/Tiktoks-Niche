// ===== Video 19: Szenenablauf, Kamera (Ich-Perspektive), Rendern =====
let BLACK = 0, WHITE = 0, REDF = 0;
const SCN = () => [[T.bonk, "party"], [T.a1, "ground"], [T.s5, "day1"], [T.a2, "dream"], [T.s7, "day3"], [T.k3, "week3"], [T.a3, "phone"], [T.s10, "week5"], [T.a4, "tube"], [T.s11, "ctrl"], [T.a5, "tennis"], [T.k4, "ctrl2"], [1e9, "week6"]];
function sceneAt(t) { const L = SCN(); for (let i = 0; i < L.length; i++) if (t < L[i][0]) return { n: L[i][1], a: i ? L[i - 1][0] : 0, b: L[i][0] }; }
// Keyframes je Szene: [t, x, y, z, yaw, pitch, fov] in Set-Koordinaten
function kf(K, t) { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1] || A; const u = eio(clamp((t - A[0]) / Math.max(0.01, B[0] - A[0]))); return A.map((v, k) => lerp(v, B[k], u)); }
const BEDCAM = [0, 1.3, 1.5];
function camFor(s, t) {
  const E = 7.65;
  switch (s.n) {
    case "party": {
      if (t < T.jump) return kf([[0, 0, E, 5.0, -0.97, -0.16, 58], [T.k1 + 1.6, 0, E, 4.9, -0.9, -0.14, 56], [T.s1 + 0.2, 0, E, 4.6, -0.1, -0.45, 64], [T.s1 + 1.6, 0.4, E, 4.2, 0.35, -0.3, 64], [T.s2 - 0.3, 0, E, 3.7, 0, -0.5, 64], [T.jump, 0, E + 0.1, 3.55, 0, -0.45, 66]], t);
      const u = clamp((t - T.jump) / (T.bonk - T.jump)); return [0, 0, E + 0.1 + 1.2 * u - 8.6 * u * u, lerp(3.55, -2.35, eout(u)), Math.sin(u * 3) * 0.08, lerp(-0.4, -1.25, u * u), 66]; }
    case "ground": return kf([[s.a, 0.3, 0.32, -1.4, 0.1, 1.05, 78], [s.b, 0.3, 0.3, -1.4, 0.25, 1.15, 74]], t);
    case "day1": return kf([[s.a, ...BEDCAM, 0.62, 0.12, 60], [T.s4, ...BEDCAM, 0.6, 0.1, 60], [T.m1 - 0.2, ...BEDCAM, -0.95, 0.18, 60], [s.b, ...BEDCAM, -0.98, 0.16, 58]], t);
    case "dream": return kf([[s.a, -5.6, 1.3, 3.42, 0.0, -0.14, 62], [T.kippt, -5.6, 1.3, 3.42, 0.25, -0.08, 62], [s.b, -5.6, 1.3, 3.42, 0.1, -0.1, 54]], t);
    case "day3": return kf([[s.a, ...BEDCAM, 0.05, 0.1, 60], [T.s6, ...BEDCAM, 0.1, 0.05, 56], [s.b, ...BEDCAM, 0.55, -0.08, 44]], t);
    case "week3": return kf([[s.a, ...BEDCAM, 0.0, -0.25, 62], [T.open + 1.0, ...BEDCAM, -0.1, -0.2, 62], [s.b - 0.6, ...BEDCAM, -0.75, -0.25, 60], [s.b, ...BEDCAM, -0.7, -0.25, 60]], t);
    case "phone": return kf([[s.a, ...BEDCAM, 0.7, -0.4, 52], [s.a + 1.2, ...BEDCAM, 0.98, -0.46, 34], [s.b, ...BEDCAM, 0.98, -0.47, 30]], t);
    case "week5": return kf([[s.a, ...BEDCAM, 0.15, -0.2, 58], [T.m2, ...BEDCAM, -0.3, -0.05, 58], [T.s9, ...BEDCAM, -0.4, -0.02, 54], [s.b, ...BEDCAM, 0.0, -0.18, 48]], t);
    case "tube": return kf([[s.a, 0, 0.98, -1.25, 0, 0.0, 70], [s.b, 0, 0.98, -1.25, 0.15, 0.0, 70]], t);
    case "ctrl": return kf([[s.a, 1.3, 1.5, -2.6, -0.25, 0.0, 52], [s.b, 1.0, 1.5, -3.2, -0.18, 0.0, 44]], t);
    case "tennis": return kf([[s.a, 0.6, 1.65, 11.5, 0, -0.04, 64], [s.b, 0.3, 1.65, 11.2, -0.05, -0.02, 64]], t);
    case "ctrl2": return kf([[s.a, 0.5, 1.65, -6.9, -0.08, -0.05, 56], [T.s12, 0.1, 1.6, -7.5, 0, -0.02, 46], [s.b, 0, 1.5, -8.6, 0, -0.02, 34]], t);
    case "week6": return kf([[s.a, ...BEDCAM, 0.68, 0.1, 60], [T.m3 - 0.3, ...BEDCAM, 0.6, 0.08, 60], [T.m3 + 0.4, ...BEDCAM, -0.72, 0.1, 60], [T.s13 + 1.6, ...BEDCAM, -0.6, 0.02, 60], [s.b, ...BEDCAM, 0.1, -0.05, 54]], t);
  }
}
const SETOF = { party: "ROOF", ground: "ROOF", dream: "ROOF", tube: "MRI", ctrl: "MRI", ctrl2: "MRI", tennis: "TEN" };
function setupCamera(t, s) {
  const [, x, y, z, yaw, pitch, fov] = camFor(s, t), set = SETS[SETOF[s.n] || "HOSP"];
  const bed = !SETOF[s.n] || s.n === "dream", breath = bed ? Math.sin(t * 1.4) * 0.006 : 0;
  const shake = s.n === "party" && t > T.k1 - 0.2 && t < T.jump ? Math.sin(t * 5) * 0.004 : 0;
  CAM.position.set(set.position.x + x, y + breath, set.position.z + z); CAM.fov = fov; CAM.updateProjectionMatrix();
  CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch + breath * 2 + shake, -yaw, Math.sin(t * 0.45) * 0.008);
}
// Augen auf/zu pro Zeitpunkt
function eyeOpen(s, t) {
  const blink = (t0) => 1 - Math.max(0, 1 - Math.abs(t - t0) / 0.12);
  switch (s.n) {
    case "ground": return 1 - ramp(t, T.s3 + 0.6, T.a1 - 0.3) * 1 + (t > T.s3 + 1.2 && t < T.s3 + 1.6 ? 0.25 * Math.sin((t - T.s3 - 1.2) / 0.4 * Math.PI) : 0);
    case "day1": if (t < T.s4) return 0.34 + 0.06 * Math.sin(t * 3); if (t < T.m1) return 0; return 0.32 * ramp(t, T.m1, T.m1 + 0.6);
    case "dream": return ramp(t, s.a, s.a + 0.5) * blink(T.kippt - 0.05);
    case "day3": return 0.5;
    case "week3": return t < T.open ? 0 : Math.min(ramp(t, T.open, T.open + 0.25), blink(T.open + 0.6), blink(T.open + 1.1));
    case "tube": return ramp(t, s.a, s.a + 0.4);
    default: return 1;
  }
}
// ---------- Szene pro Zeitpunkt ----------
const _col = new THREE.Color();
function lightsFor(s, t) {
  SC.background = null; SKY.visible = STARS.visible = true; SC.fog = FOG; R3.toneMappingExposure = 1.15; TENSUN.intensity = 0; SUNL.intensity = 0; HEMI.intensity = 0.5;
  if (s.n === "party" || s.n === "ground" || s.n === "dream") { skyU.top.value.set("#0b1433"); skyU.hor.value.set("#6a4a8a"); FOG.color.set("#2a2450"); FOG.near = 120; FOG.far = 1600; HEMI.color.set("#8a9aff"); HEMI.groundColor.set("#3a2a40"); HEMI.intensity = 0.9;
    SUNL.intensity = 0.7; SUNL.color.set("#b8c4ff"); SUNL.position.set(CAM.position.x + 20, 40, CAM.position.z + 10); SUNL.target.position.set(CAM.position.x, 0, CAM.position.z - 10); R3.toneMappingExposure = 1.3; return; }
  if (s.n === "tennis") { skyU.top.value.set("#6aa8f0"); skyU.hor.value.set("#fff6ea"); FOG.color.set("#f0f0f4"); FOG.near = 60; FOG.far = 900; STARS.visible = false; HEMI.color.set("#e8f0ff"); HEMI.groundColor.set("#6a8a60"); HEMI.intensity = 1.1; TENSUN.intensity = 2.6; R3.toneMappingExposure = 1.25; return; }
  if (SETOF[s.n] === "MRI") { SKY.visible = STARS.visible = false; SC.background = _col.set("#20242a"); FOG.near = 100; FOG.far = 400; HEMI.color.set("#e8f0ff"); HEMI.groundColor.set("#5a6068"); HEMI.intensity = 0.9; return; }
  // Krankenhaus
  STARS.visible = false; SC.background = null; const night = s.n === "day3" || s.n === "day1", sunset = s.n === "week6";
  skyU.top.value.set(night ? "#0b1433" : sunset ? "#6a7ab8" : "#8ab4e8"); skyU.hor.value.set(night ? "#3a3a6a" : sunset ? "#ffb070" : "#f4f0ea"); FOG.color.set(night ? "#1a2040" : sunset ? "#e8a070" : "#dfe6ee"); FOG.near = 150; FOG.far = 1200;
  HSKY_N.visible = night; HSKY_D.visible = !night; STARS.visible = night;
  HEMI.color.set(night ? "#7a8ac8" : "#f0f4ff"); HEMI.groundColor.set("#6a6a70"); HEMI.intensity = night ? 0.45 : 0.85; ROOML.intensity = night ? 4 : 18; CEIL_L.material.emissiveIntensity = night ? 0.1 : 1.2;
  SUNL.intensity = night ? 0 : sunset ? 2.2 : 1.2; SUNL.color.set(sunset ? "#ffb070" : "#fff4e0"); SUNL.position.set(HOSP.position.x + 4, 6, -30); SUNL.target.position.set(HOSP.position.x, 0, 1);
  R3.toneMappingExposure = night ? 1.0 : 1.15;
}
function drawPhone(t, n) { redraw(PHONETEX, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#2a3a7a"); g.addColorStop(1, "#7a3a6a"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = "#fff"; c.textAlign = "center"; c.font = "700 26px Nunito"; c.fillText("Donnerstag, 14. November", w / 2, 70); c.font = "900 92px Nunito"; c.fillText("15:42", w / 2, 160); c.textAlign = "left";
  const N = [["MURAT", "Sprachnachricht (0:04)"], ["JUNGS (37)", "bro wach auf amk"], ["LENA", "ich vermiss dich"], ["JUNGS (38)", "wir warten auf dich"], ["MAMA", "Bin um 14 Uhr da. Hab dich lieb"]];
  for (let k = 0; k < Math.min(n, N.length); k++) { const y = 210 + k * 96, a = clamp((n - k) * 3); c.globalAlpha = a; c.fillStyle = "rgba(255,255,255,0.88)"; c.beginPath(); c.roundRect(16, y, w - 32, 84, 18); c.fill(); c.fillStyle = "#3ac060"; c.fillRect(30, y + 16, 26, 26); c.fillStyle = "#222"; c.font = "900 22px Nunito"; c.fillText(N[k][0], 66, y + 36); c.font = "700 22px Nunito"; c.fillStyle = "#444"; c.fillText(N[k][1], 30, y + 70); c.globalAlpha = 1; } }); }
function placeP(p, set, x, z, ry, mode, t) { posePerson(p, t, mode); p.g.position.x = x; p.g.position.z = z; p.g.rotation.y = ry; p.g.visible = true; }
function facing(p, cx, cz) { return Math.atan2(cx - p.g.position.x, cz - p.g.position.z); }
function updateScene(t, s) {
  showSet(SETOF[s.n] || "HOSP"); lightsFor(s, t); RACK.visible = false;
  // --- Dach ---
  if (SETS.ROOF.visible) { const bad = s.n === "dream" ? ramp(t, T.kippt, T.kippt + 0.6) : 0;
    for (const p of CROWD) { posePerson(p, t, bad > 0.5 && p.mode !== "swim" ? "stand" : p.mode); if (p.mode === "swim") p.g.position.y = -1.25 + Math.sin(t * 2 + p.i) * 0.05; p.mouth.scale.y = p.mode === "dance" ? 2 + Math.sin(t * 8 + p.i) : 1;
      if (bad > 0.5) { const cx = CAM.position.x, cz = CAM.position.z; p.g.rotation.y = Math.atan2(cx - p.g.position.x, cz - p.g.position.z); p.mouth.scale.y = 0.6; } }
    POOLLIGHT.color.set(bad > 0.5 ? "#ff2a2a" : "#3ad6ff"); POOLW.material.emissive.set(bad > 0.5 ? "#a01020" : "#18a8c8"); POOLW.material.color.set(bad > 0.5 ? "#c83040" : "#2fd2e6");
    for (const b of BULBS) b.material.color.set(bad > 0.5 ? "#ff3030" : "#ffe0a0"); skyU.dark.value = 0.5 * bad; if (bad > 0.5) skyU.hor.value.set("#6a1020");
    LASERS.forEach((l, k) => { l.rotation.z = Math.sin(t * 0.8 + k * 1.3) * 0.6; l.rotation.x = -0.3 + Math.cos(t * 0.6 + k) * 0.3; l.visible = bad < 0.5; });
    ROOF.userData.fl.rotation.y = t * 0.2; ROOF.userData.fl.position.y = -0.15 + Math.sin(t * 1.5) * 0.04;
    // Kumpel
    posePerson(BRO, t, "stand"); BRO.g.rotation.y = 0.97; BRO.g.position.set(-1.6, 6.0, 3.9); BRO.mouth.scale.y = t < T.s1 ? 3 + 1.5 * Math.sin(t * 14) : 1.5; BRO.head.rotation.x = Math.sin(t * 9) * 0.05 * (t < T.s1 ? 1 : 0);
    BRO.arms[1].rotation.x = t > T.k1 && t < T.s1 + 0.5 ? -2.2 + Math.sin(t * 10) * 0.4 : 0; BRO.arms[0].rotation.x = t > T.k1 && t < T.s1 ? -1.0 : 0;
    BRO.g.visible = BRO2.g.visible = s.n === "party"; posePerson(BRO2, t, "dance");
    // nach dem Sturz: Gesichter von oben
    LOOKERS.forEach((p, k) => { p.g.visible = s.n === "ground"; if (!p.g.visible) return; posePerson(p, t, "stand"); const a = -1.0 + k * 0.7, r = 1.7;
      p.g.position.set(0.3 + Math.sin(a) * r, 0, -1.4 - Math.cos(a) * r + 0.2); p.g.rotation.y = facing(p, 0.3, -1.4); p.g.rotation.x = 0.4; p.mouth.scale.y = k === 0 ? 2.5 + Math.sin(t * 12) * 1.5 : 2.5; p.arms[0].rotation.x = -0.8; });
    GROUNDL.intensity = s.n === "ground" ? 10 : 0; DBED.visible = DMON.visible = s.n === "dream"; if (s.n === "dream") drawECG(t, bad > 0.5 ? 140 : 78, bad);
  }
  // --- Krankenhaus ---
  if (SETS.HOSP.visible) {
    drawECG(t, s.n === "day3" ? 62 : 74, 0);
    redraw(HOSP.userData.clock, (c, w, h) => { c.fillStyle = "#fff"; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.strokeStyle = "#222"; c.lineWidth = 6; c.stroke(); const hh = (t * 0.3) % 12, mm = (t * 3.6) % 60; c.lineWidth = 7; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.sin(hh / 12 * 6.283) * 30, 64 - Math.cos(hh / 12 * 6.283) * 30); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.sin(mm / 60 * 6.283) * 48, 64 - Math.cos(mm / 60 * 6.283) * 48); c.stroke(); });
    MOM.g.visible = DOC.g.visible = BROH.g.visible = false; PEN.intensity = 0; PENTIP.visible = false; MOM.tears.forEach((x) => (x.visible = false)); BROH.tears.forEach((x) => (x.visible = false));
    const cx = BEDCAM[0], cz = BEDCAM[2];
    if (s.n === "day1") { placeP(DOC, HOSP, 0.95, 0.35, 0, "stand", t); DOC.g.rotation.y = facing(DOC, cx, cz); DOC.g.rotation.x = 0.2; DOC.arms[1].rotation.x = -1.3; DOC.mouth.scale.y = t < T.s4 ? 1 + Math.abs(Math.sin(t * 11)) * 2 : 1;
      PEN.intensity = t > T.pen - 0.4 && t < T.s4 ? 1.5 : 0; PENTIP.visible = PEN.intensity > 0; PENTIP.position.set(0.45, 1.3, 0.85); PEN.position.copy(PENTIP.position);
      if (t > T.m1 - 0.3) { DOC.g.visible = false; placeP(MOM, HOSP, -1.1, 0.45, 0, "stand", t); MOM.g.rotation.y = facing(MOM, cx, cz); MOM.g.rotation.x = 0.3; MOM.arms[0].rotation.x = -2.3; MOM.tears.forEach((x) => (x.visible = true)); MOM.mouth.scale.y = 1 + Math.abs(Math.sin(t * 9)) * 2; } }
    if (s.n === "day3") { placeP(DOC, HOSP, 0.55, -1.3, 0, "stand", t); placeP(MOM, HOSP, -0.55, -1.25, 0, "stand", t); DOC.g.rotation.y = facing(DOC, -0.55, -1.25); MOM.g.rotation.y = facing(MOM, 0.55, -1.3); DOC.mouth.scale.y = t < T.s6 ? 1 + Math.abs(Math.sin(t * 10)) * 2 : 1; MOM.arms[0].rotation.x = t > T.s6 ? -2.4 : -0.3; MOM.tears.forEach((x) => (x.visible = t > T.s6)); }
    if (s.n === "week3" || s.n === "phone") { placeP(MOM, HOSP, -1.25, 0.25, 0, "sit", t); MOM.g.rotation.y = facing(MOM, 0, -1); MOM.g.position.y = 0.05; MOM.head.rotation.x = 0.4; MOM.eyes.forEach((e) => (e.scale.y = 0.15)); }
    else MOM.eyes.forEach((e) => (e.scale.y = 1));
    if (s.n === "phone") { const n = clamp((t - s.a - 0.6) / 0.7, 0, 5); drawPhone(t, n); const buzz = Math.sin(t * 60) * 0.004 * (Math.sin(t * 3) > 0 ? 1 : 0); PHONE.position.x = 1.02 + buzz; PHONE.rotation.z = -1.0 + buzz * 4; }
    else drawPhone(t, 0);
    if (s.n === "week5") { placeP(DOC, HOSP, 0.45, -1.35, 0, "stand", t); DOC.g.rotation.y = facing(DOC, -0.7, 0.4); DOC.mouth.scale.y = t < T.m2 ? 1 + Math.abs(Math.sin(t * 10)) * 2 : 1; DOC.head.rotation.x = 0.15;
      placeP(MOM, HOSP, -1.0, -0.2, 0, "stand", t); MOM.g.rotation.y = t < T.m2 ? facing(MOM, 0.45, -1.35) : facing(MOM, cx, cz); MOM.tears.forEach((x) => (x.visible = true)); MOM.mouth.scale.y = t > T.m2 && t < T.s9 ? 1 + Math.abs(Math.sin(t * 10)) * 3 : 1; if (t > T.m2) { MOM.g.rotation.x = 0.2; MOM.arms[0].rotation.x = -0.6; } }
    if (s.n === "week6") { placeP(BROH, HOSP, 1.1, 0.0, 0, "stand", t); BROH.g.rotation.y = facing(BROH, cx, cz); BROH.g.rotation.x = 0.25; BROH.mouth.scale.y = t < T.m3 ? 1 + Math.abs(Math.sin(t * 10)) * 2.5 : 1.5; BROH.arms[0].rotation.x = t < T.m3 ? -2.4 : -0.3; BROH.tears.forEach((x) => (x.visible = t > T.m3));
      placeP(MOM, HOSP, -1.15, -0.1, 0, "stand", t); MOM.g.rotation.y = facing(MOM, cx, cz); MOM.g.rotation.x = 0.15; MOM.tears.forEach((x) => (x.visible = true)); const r = ramp(t, T.hand - 0.5, T.hand + 0.4); MOM.arms[0].rotation.x = MOM.arms[1].rotation.x = -0.7 * r; MOM.mouth.scale.y = t > T.m3 && t < T.s13 ? 1 + Math.abs(Math.sin(t * 9)) * 2 : 1.2; }
  }
  // --- MRT ---
  if (SETS.MRI.visible) { const act = s.n === "ctrl2" ? ramp(t, T.macht - 0.6, T.macht + 0.4) : 0; drawBrain(act, t); drawECG(t, 80, 0);
    posePerson(DOC2, t, "stand"); posePerson(MOM2, t, "stand"); DOC2.g.position.set(-0.6, 0, -0.6); MOM2.g.position.set(0.9, 0, -0.2);
    if (s.n === "ctrl") { DOC2.g.rotation.y = 0.15; MOM2.g.rotation.y = -0.1; DOC2.g.rotation.x = 0.25; DOC2.arms[1].rotation.x = -1.4; DOC2.mouth.scale.y = 1 + Math.abs(Math.sin(t * 10)) * 2; }
    else { DOC2.g.rotation.y = Math.PI + 0.2; MOM2.g.rotation.y = Math.PI - 0.3; DOC2.arms[1].rotation.x = t > T.macht ? -1.5 : -0.4; MOM2.arms[0].rotation.x = t > T.macht + 0.5 ? -2.5 : 0; MOM2.arms[1].rotation.x = t > T.macht + 0.5 ? -2.5 : 0; DOC2.mouth.scale.y = t < T.s12 ? 1 + Math.abs(Math.sin(t * 10)) * 2 : 1; }
    MOM2.tears.forEach((x) => (x.visible = s.n === "ctrl2")); }
  // --- Tennis ---
  if (SETS.TEN.visible) { RACK.visible = true; const u = t - s.a, per = 1.15, k = Math.floor(u / per), f = (u % per) / per;
    // Ball fliegt vom Gegner zu dir, du schlägst zurück
    const A = V3(1.5, 1.2, -11), B = V3(0.75, 1.15, 10.6); const back2 = f > 0.55; const g = back2 ? (f - 0.55) / 0.45 : f / 0.55;
    if (!back2) BALL.position.set(lerp(A.x, B.x, g), lerp(A.y, B.y, g) + Math.sin(g * Math.PI) * 2.2 - (g > 0.75 ? (g - 0.75) * 2.5 : 0), lerp(A.z, B.z, g)); else BALL.position.set(lerp(B.x, A.x - 1 + k % 2 * 2, g), lerp(B.y, 1.0, g) + Math.sin(g * Math.PI) * 2.6, lerp(B.z, A.z - 2, g));
    const sw = clamp((f - 0.42) / 0.2); RACK.position.set(0.3 - sw * 0.55, -0.24 + Math.sin(sw * Math.PI) * 0.1, -0.5); RACK.rotation.set(0.5, 0.7 - sw * 2.0, -0.4 - sw * 0.5);
    posePerson(OPP, t, f > 0.8 || f < 0.1 ? "run" : "stand"); OPP.g.position.x = 1.5 + Math.sin(t * 1.3) * 1.2; OPP.g.rotation.y = 0; OPP.arms[1].rotation.x = f < 0.08 ? -2.0 : -0.6; }
}
// ---------- Rendern ----------
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; REDF = 0;
  const s = sceneAt(t); setupCamera(t, s); updateScene(t, s); CAM.updateMatrixWorld(true);
  const src = render3D();
  const dreamy = s.n === "dream" || s.n === "tennis", night = s.n === "day1" || s.n === "day3";
  composite(src, { soft: s.n === "day1" ? 0.8 : s.n === "ground" ? 0.5 : dreamy ? 0.35 : s.n === "day3" ? 0.25 : 0, tint: s.n === "dream" && t > T.kippt ? "rgba(255,40,40,0.35)" : night ? "rgba(90,120,255,0.2)" : s.n === "week6" ? "rgba(255,170,90,0.3)" : s.n === "tennis" ? "rgba(255,255,240,0.3)" : undefined, vig: night ? 0.6 : s.n === "ground" ? 0.7 : 0.32 });
  lids(eyeOpen(s, t));
  screen();
  if (t > T.bonk - 0.02 && t < T.bonk + 0.35) WHITE = 0.95 * (1 - clamp((t - T.bonk) / 0.35));
  if (s.n === "ground") REDF = 0.05 + 0.03 * Math.sin(t * 7);
  for (const c of [[T.a1, 0.4], [T.s5, 0.35], [T.a2, 0.35], [T.s10, 0.3], [T.a5, 0.3], [T.k4, 0.3], [T.s11, 0.3], [T.a4, 0.25], [T.k3, 0.2], [T.s7, 0.25], [T.a3, 0.2]]) if (t > c[0] - c[1] && t < c[0] + c[1]) BLACK = Math.max(BLACK, 1 - Math.abs(t - c[0]) / c[1]);
  if (s.n === "tennis" || (s.n === "dream" && t < T.s5 + 0.4)) WHITE = Math.max(WHITE, 0.6 * (1 - clamp((t - s.a) / 0.5)));
  if (t > T.s13 + 2.6) BLACK = Math.max(BLACK, 0.55 * ramp(t, T.s13 + 2.6, T.s13 + 3.4));
  if (REDF > 0) { ctx.fillStyle = `rgba(160,0,0,${REDF})`; ctx.fillRect(0, 0, W, H); }
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  hud(t);
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
