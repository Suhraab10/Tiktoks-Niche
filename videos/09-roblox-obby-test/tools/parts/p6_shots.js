
// =====================================================================
// Figuren-Bewegung (reine Funktion von t)
// =====================================================================
const G = 30;                       // „Roblox-Schwerkraft“
const EDGE = -1.8;                  // Absprungkante von P0
function jumpPath(t, t0, p0, v, g = G) { const u = t - t0; return V(p0.x + v.x * u, p0.y + v.y * u - 0.5 * g * u * u, p0.z + v.z * u); }
// Spieler
const PJ = { run: T.jump + 0.05, take: T.jump + 0.6 };          // Anlauf, Absprung
const PSTART = V(-0.3, TOP, -0.2), PTAKE = V(-0.2, TOP, EDGE), PV = V(0, 6.5, -5.6);
const LAVA_T = PJ.take + (PV.y + Math.sqrt(PV.y * PV.y + 2 * G * TOP)) / G; // Zeitpunkt Lava
const PRESPAWN = V(CP.position.x, TOP, CP.position.z);
// Noob
const NJ0 = { t: T.noob + 0.25, p: V(1.5, TOP, 7.6), v: V(-0.9, 9, -11) };   // Sprung auf P0
const NJ0_LAND = NJ0.t + 2 * 9 / G;
const NSTAND = V(1.3, TOP, -0.6);
const NJ1 = { run: T.rueber + 0.1, take: T.rueber + 0.55, v: V(-0.6, 11.5, 0) }; NJ1.v.z = -(12.8 - 0) / (2 * 11.5 / G);
const NJ1_LAND = NJ1.take + 2 * NJ1.v.y / G;
function playerAt(t) {
  const c = PL; resetPose(c); c.root.visible = true; c.root.rotation.order = "YXZ"; c.expr = "fear";
  let p = PSTART.clone(), yaw = Math.PI;
  if (t < PJ.run) { POSE.pockets(c); c.neck.rotation.x = t > T.lava - 0.2 ? 0.55 : 0.1; c.expr = t < T.tode ? "neutral" : "fear"; c.neck.rotation.y = Math.sin(t * 1.3) * 0.15; }
  else if (t < PJ.take) { const u = (t - PJ.run) / (PJ.take - PJ.run); p.lerpVectors(PSTART, PTAKE, u * u); walkPose(c, t * 16, 1.2, 1.2); c.expr = "squint"; }
  else if (t < LAVA_T) { p = jumpPath(t, PJ.take, PTAKE, PV); const u = t - PJ.take; c.legs[0].rotation.x = -0.9; c.legs[1].rotation.x = 0.4; c.arms.forEach((a, i) => a.rotation.set(-2.6 + Math.sin(t * 20 + i) * 0.6, 0, (i ? -1 : 1) * 0.5)); c.expr = u > 0.35 ? "shock" : "squint"; c.root.rotation.x = Math.min(0.5, u * 0.6); }
  else if (t < T.respawn) { c.root.visible = false; }
  else { p = PRESPAWN.clone(); POSE.pockets(c); c.expr = t < T.rueber ? "squint" : "shock"; yaw = Math.PI;
    if (t < T.respawn + 0.6) { const k = smooth(T.respawn, T.respawn + 0.5, t); c.root.scale.setScalar(0.62 * (0.4 + 0.6 * k)); } else c.root.scale.setScalar(0.62);
    // schaut zum Noob, wenn er kommt, dann zum Ziel
    if (t > T.noob && t < T.rueber + 0.4) yaw = Math.PI + lerp(0, 2.4, smooth(T.noob, T.noob + 0.6, t)) * (1 - smooth(T.kopf + 1.2, T.rueber + 0.2, t)) * 0.9;
    if (t > T.ohne) { c.arms[0].rotation.set(-2.0, 0, 0.5); c.arms[1].rotation.set(-2.0, 0, -0.5); c.neck.rotation.x = -0.15; }
    if (t > T.admin) { c.expr = "fear"; c.root.position.z += 0; } }
  c.root.position.copy(p); c.root.rotation.y = yaw;
  faceUpdate(c, t);
}
function noobAt(t) {
  const c = NOOB; resetPose(c); c.root.rotation.order = "YXZ"; c.expr = "smile"; c.root.visible = t > T.noob - 0.3;
  let p = NJ0.p.clone(), yaw = Math.PI;
  if (t < NJ0.t) { walkPose(c, t * 12, 1, 1); p.z += (NJ0.t - t) * 3; }
  else if (t < NJ0_LAND) { p = jumpPath(t, NJ0.t, NJ0.p, NJ0.v); c.legs[0].rotation.x = -0.8; c.arms.forEach((a, i) => a.rotation.set(-2.8, 0, (i ? -1 : 1) * 0.3)); }
  else if (t < NJ1.run) { const land = jumpPath(NJ0_LAND, NJ0.t, NJ0.p, NJ0.v); land.y = TOP; const u = smooth(NJ0_LAND, NJ0_LAND + 0.9, t); p.lerpVectors(land, NSTAND, u); if (u < 1) walkPose(c, t * 12, 1 - u, 1 - u);
    yaw = Math.PI + lerp(0, -0.9, smooth(T.kopf - 0.2, T.kopf + 0.3, t)) * (1 - smooth(T.kopf + 1.6, T.rueber, t)); }
  else if (t < NJ1.take) { const u = (t - NJ1.run) / (NJ1.take - NJ1.run); p.lerpVectors(NSTAND, V(NSTAND.x, TOP, EDGE), u * u); walkPose(c, t * 16, 1.2, 1.2); }
  else if (t < NJ1_LAND) { p = jumpPath(t, NJ1.take, V(NSTAND.x, TOP, EDGE), NJ1.v); c.legs[0].rotation.x = -0.9; c.legs[1].rotation.x = 0.3; c.arms.forEach((a, i) => a.rotation.set(-2.9, 0, (i ? -1 : 1) * 0.25)); }
  else { const land = jumpPath(NJ1_LAND, NJ1.take, V(NSTAND.x, TOP, EDGE), NJ1.v); p.set(land.x, TOP, land.z); const sq = 1 - 0.2 * Math.exp(-(t - NJ1_LAND) * 12) * Math.sin((t - NJ1_LAND) * 30); c.root.scale.set(0.62, 0.62 * sq, 0.62);
    // dreht sich um (Gesicht zur Kamera/zum Spieler)
    yaw = lerp(Math.PI, 0, ease.io(smooth(T.dreht + 0.4, T.dreht + 1.6, t)));
    if (t > T.ez - 0.1 && t < T.dreht) { c.talk = Math.abs(Math.sin((t - T.ez) * 14)) * 0.5; c.arms[1].rotation.set(-0.4, 0, -0.9); }
    if (t > T.admin) { c.expr = "neutral"; c.brows.forEach((b) => (b.position.y = 0.2)); }
    if (t > T.folg - 0.3) { const u = smooth(T.folg - 0.3, T.folg + 0.4, t); c.arms[1].rotation.set(lerp(0, -3.0, u), 0, -0.15); } }
  if (t < NJ1_LAND) c.root.scale.setScalar(0.62);
  c.root.position.copy(p); c.root.rotation.y = yaw; faceUpdate(c, t);
  // Augenbrauen „böse“ ab Admin
  if (t > T.admin) c.brows.forEach((b, i) => (b.rotation.z = (i ? -1 : 1) * 0.35));
}
// =====================================================================
// Kamera-Helfer
// =====================================================================
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
const head = (c) => { c.neck.updateMatrixWorld(true); return c.neck.localToWorld(V(0, 0.44, 0)); };
// =====================================================================
// Shots (Perspektive wechselt bei jedem Schnitt)
// =====================================================================
const S = []; const shot = (s, e, f) => S.push({ s, e, f });
const ST0 = { pov: false, red: 0, shake: 0 };
const st = { ...ST0 };
// 1) Drohne: Sturzflug über den Obby-Parcours bis hinter den Spieler
shot(0, T.dive, (lt, t, d) => camSpline(lt, d, [V(34, 46, 60), V(14, 26, 22), V(2.5, TOP + 3.2, 7.5)], [V(0, TOP, -6), V(0, TOP, -8), V(0, TOP + 1, -10)], ease.io, 58, 52));
// 2) Über die Schulter: die Lücke und das goldene Ziel
shot(T.dive, T.tode, (lt, t, d) => { camSpline(lt, d, [V(1.6, TOP + 2.3, 4.0), V(1.1, TOP + 2.1, 2.9)], [V(0, TOP + 0.5, -12), V(0, TOP + 0.8, -14)], ease.sine, 50, 46); hand(t, 0.02); });
// 3) Nahaufnahme Gesicht: 99 Tode
shot(T.tode, T.lava, (lt, t, d) => { const h = head(PL); camSpline(lt, d, [h.clone().add(V(0.9, 0.15, -2.2)), h.clone().add(V(0.6, 0.1, -1.6))], [h.clone().add(V(0, 0.02, 0))], ease.sine, 44, 40); hand(t, 0.01); });
// 4) Ego: Blick runter in die Lava
shot(T.lava, T.jump, (lt, t, d) => { const h = head(PL); camera.position.copy(h).add(V(0, 0.1, -0.35 - 1.3 * smooth(0, 0.8, lt))); camera.up.set(0, 1, 0); camera.lookAt(h.x + Math.sin(t * 0.8) * 0.4, lerp(TOP - 6, 0, smooth(0, d, lt)), h.z - lerp(7, 4.5, lt / d)); camera.fov = lerp(62, 54, lt / d); camera.updateProjectionMatrix(); hand(t, 0.015); st.pov = true; });
// 5) Seitlich: Anlauf und Sprung
shot(T.jump, T.fall, (lt, t, d) => { const p = PL.root.position; camSpline(lt, d, [V(9, TOP + 2.2, 1.5), V(9, TOP + 2.6, -2.5)], [V(p.x, TOP + 1, p.z - 1)], ease.sine, 48, 50); camera.lookAt(p.x, TOP + 1.0, p.z - 1.5); });
// 6) Von oben: er fällt in die Lava
shot(T.fall, T.respawn, (lt, t, d) => { const p = PL.root.visible ? PL.root.position.clone() : jumpPath(LAVA_T, PJ.take, PTAKE, PV); camera.position.set(p.x + 3.5, Math.max(p.y + 7.5, 7.5), p.z + 4.5); camera.up.set(0, 1, 0); camera.lookAt(p.x, Math.max(p.y - 1, 0), p.z - 0.5); camera.fov = 56; camera.updateProjectionMatrix(); if (t > LAVA_T) { shakeCam(t, 0.12); st.red = 1 - smooth(LAVA_T, LAVA_T + 0.4, t) * 0.5; } });
// 7) Respawn am Checkpoint (frustriert)
shot(T.respawn, T.noob, (lt, t, d) => { const h = head(PL); camSpline(lt, d, [h.clone().add(V(2.4, 0.6, -3.2)), h.clone().add(V(1.6, 0.3, -2.4))], [h.clone().add(V(0, -0.4, 0))], ease.out, 50, 46); });
// 8) Froschperspektive: der Noob kommt angesprungen
shot(T.noob, T.kopf, (lt, t, d) => { const p = NOOB.root.position; camSpline(lt, d, [V(-2.6, TOP + 0.4, -1.2), V(-2.2, TOP + 0.5, -0.4)], [V(p.x, p.y + 1.6, p.z)], ease.sine, 56, 54); camera.lookAt(p.x, p.y + 1.3, p.z); });
// 9) Nahaufnahme Noob: gelber Kopf, null Robux
shot(T.kopf, T.rueber, (lt, t, d) => { const h = head(NOOB); const fw = V(Math.sin(NOOB.root.rotation.y), 0, Math.cos(NOOB.root.rotation.y)); camSpline(lt, d, [h.clone().add(fw.clone().multiplyScalar(2.3)).add(V(0.4, 0.1, 0)), h.clone().add(fw.clone().multiplyScalar(1.6)).add(V(0.3, 0.05, 0))], [h.clone().add(V(0, 0.0, 0))], ease.sine, 44, 40); });
// 10) Orbit: der Noob springt einfach rüber
shot(T.rueber, T.ohne, (lt, t, d) => { const p = NOOB.root.position; const a = lerp(0.9, 2.3, ease.sine(lt / d)); camera.position.set(p.x + Math.cos(a) * 9, TOP + 3.5, -6 + Math.sin(a) * 9 * 0.6 + 2); camera.up.set(0, 1, 0); camera.lookAt(p.x, Math.max(TOP + 1, p.y + 1), p.z); camera.fov = 52; camera.updateProjectionMatrix(); });
// 11) Über die Schulter des Spielers: Noob jubelt am Ziel, Konfetti
shot(T.ohne, T.ez, (lt, t, d) => { const h = head(PL); camSpline(lt, d, [h.clone().add(V(-0.9, 0.6, 2.2)), h.clone().add(V(-0.6, 0.5, 1.6))], [V(0, TOP + 1.6, -13.4)], ease.sine, 42, 36); });
// 12) Noob: „Ez.“ (Teleobjektiv über die Lücke)
shot(T.ez, T.dreht, (lt, t, d) => { const h = head(NOOB); camSpline(lt, d, [h.clone().add(V(-1.3, 0.35, -2.6)), h.clone().add(V(-1.0, 0.3, -2.1))], [h.clone()], ease.sine, 42, 38); });
// 13) Er dreht sich langsam um (Push-in von vorn)
shot(T.dreht, T.admin, (lt, t, d) => { const h = head(NOOB); camSpline(lt, d, [h.clone().add(V(0.2, 0.4, 6.5)), h.clone().add(V(0.1, 0.2, 3.6))], [h.clone().add(V(0, -0.2, 0))], ease.io, 40, 38); });
// 14) Froschperspektive: ADMIN erscheint, Himmel verdunkelt sich
shot(T.admin, T.folg, (lt, t, d) => { const p = NOOB.root.position; camSpline(lt, d, [V(p.x + 2.4, TOP + 0.3, p.z + 4.2), V(p.x + 1.9, TOP + 0.25, p.z + 3.6)], [V(p.x, TOP + 2.4, p.z)], ease.sine, 54, 50); camera.lookAt(p.x, TOP + 2.5, p.z); if (lt < 0.4) shakeCam(t, 0.04 * (1 - lt / 0.4)); });
// 15) Er starrt in die Kamera, hebt den Bann-Hammer
shot(T.folg, DURATION + 1, (lt, t, d) => { const h = head(NOOB); camSpline(lt, d, [h.clone().add(V(0, 0.3, 4.6)), h.clone().add(V(0, 0.2, 3.3))], [h.clone().add(V(0, 0.35, 0))], ease.sine, 48, 44); });
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  Object.assign(st, ST0);
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.12; g.warm.value = 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.32;
  playerAt(t); noobAt(t); OBBY.updateMatrixWorld(true);
  s.f(lt, t, d);
  // POV: eigenen Kopf ausblenden
  PL.neck.visible = !st.pov;
  // Welt-Animation
  lavaTex.offset.set(t * 0.004, t * 0.006); lava.material.emissiveIntensity = 0.55 + Math.sin(t * 2) * 0.05;
  BUBBLES.forEach((b) => { const u = b.userData; const k = ((t * 0.8 + u.ph) % 2.2) / 2.2; b.position.set(u.x, -0.2 + Math.sin(k * Math.PI) * 0.4, u.z); b.scale.setScalar(u.s * Math.sin(k * Math.PI) + 0.01); });
  SPIN.rotation.y = t * 1.8; WIN.userData.cup.rotation.y = t * 1.2;
  splash.visible = t > LAVA_T && t < LAVA_T + 1.2; if (splash.visible) updateSplash(jumpPath(LAVA_T, PJ.take, PTAKE, PV).setY(0.2), t - LAVA_T, 1.2);
  SPARK.visible = t > T.respawn - 0.1 && t < T.respawn + 1.2; if (SPARK.visible) SPARK.children.forEach((sp) => { const u = sp.userData, k = t - T.respawn; sp.position.set(PRESPAWN.x + Math.cos(u.a + k * 3) * 0.8, TOP + ((u.h + k * 2.5 * u.s) % 3), PRESPAWN.z + Math.sin(u.a + k * 3) * 0.8); sp.material.opacity = 0.9 * (1 - smooth(T.respawn + 0.6, T.respawn + 1.2, t)); });
  confetti.visible = t > NJ1_LAND && t < NJ1_LAND + 3.2; if (confetti.visible) updateConfetti(V(0, TOP + 2, -13.5), t - NJ1_LAND);
  // Admin
  ADMIN.visible = t > T.admin; CROWN.visible = t > T.admin; HAMMER.visible = t > T.folg - 0.4;
  if (ADMIN.visible) { const h = head(NOOB); const pop = ease.out(smooth(T.admin, T.admin + 0.35, t)); ADMIN.position.copy(h).add(V(0, 0.95 + Math.sin(t * 3) * 0.04, 0)); ADMIN.scale.setScalar(Math.max(0.01, pop * (1 + 0.25 * Math.exp(-(t - T.admin) * 6)))); }
  const dark = smooth(T.admin, T.admin + 0.8, t);
  hemi.intensity = lerp(1.1, 0.45, dark); sun.intensity = lerp(2.6, 0.9, dark); sun.color.set(dark > 0.5 ? "#ffb08a" : "#fff4e0"); OBBY.fog.color.copy(SKYC).lerp(new THREE.Color("#3a1820"), dark * 0.8);
  OBBY.userData.sky.material.color.setScalar(lerp(1, 0.38, dark)); lavaUp.intensity = 20 + dark * 60;
  g.flash.value = t > T.admin && t < T.admin + 0.25 ? (1 - (t - T.admin) / 0.25) * 0.5 : 0; g.flashCol.value.set("#fff2b0");
  if (st.red) { g.flash.value = st.red * 0.45; g.flashCol.value.set("#ff2a10"); }
  camera.near = st.pov ? 0.05 : 0.1; camera.far = 2000; camera.updateProjectionMatrix();
  bloom.strength = 0.3; bloom.threshold = 0.96;
  rpass.scene = OBBY; camera.updateMatrixWorld(true);
  composer.render();
}
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(OBBY, camera); ready = true; renderAt(pending); })();
