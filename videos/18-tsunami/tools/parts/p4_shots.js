// ===== Video 18: Kamera (Ich-Perspektive) + Szenen-Update =====
let BLACK = 0, RED = 0, WHITE = 0, GREY = 0;
// Keyframes: [t, x, z, yaw, pitch, fov] – yaw 0 = Blick nach vorn (-z), +π/2 = zur Seite, von der die Welle kommt
const KF = () => [
  [0, 1, 34, 0.0, 0.02, 62], [T.s1, 1, 26, 0.05, 0.0, 62],
  [T.s2 - 0.3, 6, 22, 1.25, -0.05, 62], [T.n1 - 0.4, 13, 20, 1.5, -0.22, 60],
  [T.arsch - 0.6, 8, 14, -0.55, -0.08, 58], [T.s3 - 0.3, 8, 13, -0.6, -0.1, 58],
  [T.s3 + 0.6, 7, 10, -0.3, 0.42, 52], [T.s4 - 0.3, 7, 9, -0.27, 0.36, 52],
  [T.s4 + 0.6, 10, 6, 1.45, 0.02, 60], [T.s5 + 0.3, 11, 4, 1.3, 0.3, 60], [T.s6, 11, 2, 1.15, 0.2, 60],
  [T.s6 + 0.8, 3, 0, 0.15, 0.0, 62], [T.s7 - 0.2, 3, -6, 0.3, 0.0, 62],
  [T.s7 + 0.5, 8, -8, 1.5, 0.05, 55], [T.s8 + 1.0, 11, -9, 1.55, 0.06, 44], [T.s9, 12, -10, 1.55, 0.08, 52], [T.s10 - 0.2, 12.5, -10, 1.55, 0.22, 62],
  [T.s10 + 0.5, 9, -12, -0.4, 0.0, 64], [T.n2 + 0.5, 6, -16, -0.9, -0.05, 62], [T.s11, 5, -20, -0.5, 0.05, 62],
  [T.s12 - 0.2, 6, -22, 0.8, 0.2, 64], [T.s12 + 0.6, 7, -22, 1.45, 0.62, 80], [T.n3, 7, -22, 1.3, 0.55, 80], [T.n3 + 1.0, 6, -24, 0.4, 0.1, 66],
  [T.s13, 4, -28, 0.0, 0.0, 66], [T.s13 + 1.6, 1, -40, -0.1, 0.0, 66], [T.s14, 0, -44, 2.2, 0.6, 80], [T.hit, 0, -45, 1.75, 0.85, 82]];
function camAt(t) { const K = KF(); let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1]; const u = eio(clamp((t - A[0]) / Math.max(0.01, B[0] - A[0]))); return A.map((v, k) => lerp(v, B[k], u)); }
const walking = (t) => (t < T.s1 ? 1 : t > T.s6 + 0.8 && t < T.s7 - 0.2 ? 1 : 0), running = (t) => (t > T.s10 + 0.5 && t < T.s11 ? 0.6 : t > T.s13 && t < T.s14 + 0.3 ? 1 : 0);
function setupCamera(t) {
  const [, x, z, yaw, pitch, fov] = camAt(t), w = walking(t), r = running(t);
  const bob = w * Math.sin(t * 9) * 0.05 + r * Math.sin(t * 15) * 0.12, sway = w * Math.sin(t * 4.5) * 0.012 + r * Math.sin(t * 7.5) * 0.04;
  const heel = t > T.s11 && t < T.n3 ? Math.sin((t - T.s11) * 2.2) * 0.06 : 0, quake = t > T.s12 ? 0.004 * Math.sin(t * 37) * (1 + 2 * ramp(t, T.s13, T.hit)) : 0;
  CAM.position.set(x, 1.65 + bob, z); CAM.fov = fov; CAM.updateProjectionMatrix();
  CAM.rotation.order = "YXZ"; CAM.rotation.set(pitch + quake, -yaw, sway + heel + Math.sin(t * 0.5) * 0.006);
  return { x, z };
}
// ---------- Szene pro Zeitpunkt ----------
const _v = V3(0, 0, 0);
function updateScene(t, cp) {
  const under = t >= T.hit;
  updateSea(t); SEAM.position.x = Math.round(cp.x / 34) * 34; SEAM.position.z = Math.round(cp.z / 34) * 34;
  // Licht (Schatten der Welle)
  const shade = Math.max(ramp(t, T.n3 - 0.2, T.n3 + 1.2), 0.5 * ramp(t, T.s12, T.n3));
  SUNL.position.copy(V3(cp.x, 0, cp.z).addScaledVector(SUNDIR, 150)); SUNL.target.position.set(cp.x, 0, cp.z);
  SUNL.intensity = lerp(2.8, 0.6, shade); HEMI.intensity = lerp(1.0, 0.7, shade); skyU.dark.value = 0.35 * shade; R3.toneMappingExposure = lerp(1.05, 0.9, shade);
  // Möwen
  for (const g of GULLS) { const d = g.userData, a = d.o + t * d.s; g.position.set(d.cx + Math.cos(a) * d.r, d.h + Math.sin(t * 0.7 + d.o) * 1.5, d.cz + Math.sin(a) * d.r); g.rotation.y = -a; const f = Math.sin(t * 7 + d.o) * 0.5; d.wl.rotation.z = f; d.wr.rotation.z = -f; g.visible = !under && t < T.s12; }
  // Flugzeug
  PLANE.visible = t > T.s5 - 0.6 && t < T.s6 + 1.2; if (PLANE.visible) { const u = ramp(t, T.s5 - 0.6, T.s6 + 1.2); PLANE.position.set(1700, 650, lerp(2600, -2600, u)); PLANE.rotation.y = Math.PI / 2; }
  // Menschen
  const panic = t > T.s10 + 0.3;
  for (const p of PEOPLE) { let mode = p.mode, x = p.x, z = p.z;
    if (panic) { const tt = t - T.s10 - 0.3; mode = "run"; if (p.mode === "lie") { x = p.x - 1.2; } z = p.z - tt * 5.2 * p.sp; x += -Math.sign(p.x || 1) * Math.min(4, tt * 1.2); p.g.rotation.y = Math.PI; }
    else if (mode === "walk") { z = -110 + ((p.z + 110 + p.dir * t * 1.3 * p.sp) % 160 + 160) % 160; }
    posePerson(p, t, mode); p.mouth.scale.y = panic ? 4 : 1; if (panic) p.g.rotation.y = Math.PI; else if (mode === "walk") p.g.rotation.y = p.dir > 0 ? 0 : Math.PI;
    p.g.position.x = x; p.g.position.z = z; p.g.visible = !under && z > -140; }
  // Arschbombe
  { const a = T.arsch - 0.45, b = T.arsch + 0.15; BOMBER.g.visible = t < b && !under;
    if (t < a) { posePerson(BOMBER, t, "stand"); BOMBER.g.position.set(-3.6, 0.25, -12); BOMBER.g.rotation.y = -Math.PI / 2; }
    else if (t < b) { const u = (t - a) / (b - a); BOMBER.g.position.set(lerp(-3.6, -9, u), 0.25 + Math.sin(u * Math.PI) * 2.6 - u * 1.2, lerp(-12, -13, u)); BOMBER.legs.forEach((l) => (l.rotation.x = -1.6)); BOMBER.arms.forEach((l) => (l.rotation.x = -1.2)); BOMBER.g.rotation.set(0.4 * u, -Math.PI / 2, 0); }
    SPL.visible = t > b && t < b + 1.4 && !under; if (SPL.visible) { const dt = t - b; for (let i = 0; i < 60; i++) { const ang = rnd(i, 1) * 6.28, v = 1 + rnd(i, 2) * 2.4, vy = 3 + rnd(i, 3) * 5; _p.set(-9 + Math.cos(ang) * v * dt, 0.2 + vy * dt - 4.9 * dt * dt, -13 + Math.sin(ang) * v * dt); _s.setScalar(Math.max(0, (0.6 + rnd(i, 4)) * (1 - dt / 1.4))); _m4.compose(_p, _q, _s); SPL.setMatrixAt(i, _m4); } _s.set(1, 1, 1); SPL.instanceMatrix.needsUpdate = true; } }
  // Buffet-Typ mit Teller
  { const a = T.n2 - 0.4, b = T.n2 + 2.8; PLATE.g.visible = t > a && t < b && !under; if (PLATE.g.visible) { const u = (t - a) / (b - a); posePerson(PLATE, t, "run"); PLATE.arms.forEach((l) => (l.rotation.x = -1.3)); PLATE.g.position.set(lerp(6, -7, u), PLATE.g.position.y, lerp(-27, -17, u)); PLATE.g.rotation.y = Math.atan2(-13, 10); } }
  // Welle
  const hw = under ? 0 : waveH(t), xw = waveX(t); updateWave(t, xw, hw, 0.15 + 0.85 * ramp(t, T.s9, T.s14));
  SHIP.position.y = t > T.s12 && !under ? Math.sin(t * 1.4) * 0.6 * ramp(t, T.s12, T.hit) : 0;
  // Unterwasser
  SKY.visible = SEAM.visible = SEAFAR.visible = CLOUDS.visible = !under; BUB.visible = under;
  for (const d of DEB) d.visible = under;
  if (under) { const u = t - T.hit; SC.fog = UNDERFOG; SC.background = UCOL; HEMI.intensity = 0.9; HEMI.color.set("#9fe8e0"); SUNL.intensity = 0.6;
    CAM.position.set(0, -2 - u * 0.6, -45); CAM.rotation.set(0.25 + Math.sin(u * 0.8) * 0.15, -1.75 + u * 0.12, Math.sin(u * 0.6) * 0.25); CAM.fov = 70; CAM.updateProjectionMatrix();
    for (let i = 0; i < 220; i++) { const y = -10 + ((rnd(i, 3) * 14 + u * (1.2 + rnd(i, 4) * 2.5)) % 14); _p.set(CAM.position.x + (rnd(i, 1) - 0.5) * 16 + Math.sin(u * 2 + i) * 0.2, CAM.position.y + y, CAM.position.z + (rnd(i, 2) - 0.5) * 16); _s.setScalar(0.03 + rnd(i, 5) * 0.12); _m4.compose(_p, _q, _s); BUB.setMatrixAt(i, _m4); } _s.set(1, 1, 1); BUB.instanceMatrix.needsUpdate = true;
    DEB.forEach((d, i) => { d.position.set(CAM.position.x + 5 * Math.cos(i * 1.3) + Math.sin(u * 0.5 + i) * 1.5, CAM.position.y + (rnd(i, 7) - 0.5) * 8 + u * (0.3 - rnd(i, 8) * 0.6), CAM.position.z + 5 * Math.sin(i * 1.3) - 3); d.rotation.set(u * (0.5 + rnd(i, 9)), u * 0.7 + i, u * 0.3); }); }
  else { SC.fog = SC_FOG; SC.background = null; HEMI.color.set("#cfe2ff"); }
}
const UNDERFOG = new THREE.Fog("#0e4f55", 1, 45), UCOL = new THREE.Color("#0e4f55");
// ---------- Rendern ----------
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; RED = 0; BLACK = 0; GREY = 0; WHITE = 0;
  const cp = setupCamera(t); updateScene(t, cp); CAM.updateMatrixWorld(true);
  const src = render3D();
  const under = t >= T.hit;
  composite(src, under ? { tint: "rgba(60,200,190,0.25)", vig: 0.6, blur: 6 } : {});
  if (t > T.hit - 0.05 && t < T.hit + 0.5) WHITE = 0.9 * (1 - clamp((t - T.hit) / 0.5));
  if (under) crack(t, ramp(t, T.hit + 0.9, T.hit + 1.0));
  if (t > T.s15 - 0.3) BLACK = 0.55 * ramp(t, T.s15 - 0.3, T.s15 + 0.6);
  screen();
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = WHITE; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  hud(t);
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = "none"; main.drawImage(buf, 0, 0);
}
window.renderAt = renderAt; window.DBG = () => ({ p: CAM.position.toArray(), r: CAM.rotation.toArray(), fov: CAM.fov, n: SC.children.length, sky: SKY.visible, ship: SHIP.position.toArray() });
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("900 40px Nunito"); await document.fonts.ready; R3.compile(SC, CAM); ready = true; renderAt(pending); })();
