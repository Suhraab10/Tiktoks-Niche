// Video 122 „Area 51“ – Figuren, Effekte, Kamera (reine Funktion von t)
function show(c) { c.root.visible = true; resetPose(c); c.neck.scale.setScalar(c.o.headScale || 1.32); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); c.closed = 0; c.talk = 0; c.expr = "neutral"; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const handW = (c, i = 1) => { c.root.updateMatrixWorld(true); return c.arms[i].localToWorld(V(0, -1.0, 0.05)); };
const IN = (a, b, t) => t >= a && t < b;
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
function orbit(lt, d, c, R, y, a0, a1, fov = 50) { const a = lerp(a0, a1, ease.sine(clamp(lt / d))); camera.position.set(c.x + Math.sin(a) * R, y, c.z + Math.cos(a) * R); camera.up.set(0, 1, 0); camera.lookAt(c); camera.fov = fov; camera.updateProjectionMatrix(); }
// Schild vor der Kamera: ndc-Position, Anteil der Bildbreite; nie über dem Titel (ndcY ≤ 0.3) oder auf den Untertiteln (ndcY ≥ 0.02)
function camSign(s, nx, ny, frac, pop = 1) { camera.updateMatrixWorld(true); const d = 6; const p = V(nx, ny, 0.5).unproject(camera).sub(camera.position).normalize();
  const fwd = V(0, 0, -1).applyQuaternion(camera.quaternion); const dist = d / p.dot(fwd); s.position.copy(camera.position).addScaledVector(p, dist); s.quaternion.copy(camera.quaternion);
  const visW = 2 * d * Math.tan(camera.fov * Math.PI / 360) * camera.aspect; const w = s.geometry.parameters.width; const k = 1 + 0.25 * Math.sin(Math.PI * clamp(pop)) * (pop < 1 ? 1 : 0); s.scale.setScalar(frac * visW / w * Math.min(1, pop * 1.4) * k); s.visible = pop > 0; }
// ---------- Orte ----------
const CP = V(0, 600, 0); // Cockpit (Pilotenauge) hoch über der Wüste, Flug Richtung −z
const seatPL = CP.clone().add(V(-0.55, 0, 0.3)), seatCOP = CP.clone().add(V(0.75, 0, 0.3));
function worldSign(s, p, w) { s.position.copy(p); s.quaternion.copy(camera.quaternion); s.scale.setScalar(w / s.geometry.parameters.width); s.visible = true; }
function cockpit(t) { COCK.visible = true; COCK.position.copy(CP); COCK.rotation.set(0, 0, Math.sin(t * 0.6) * 0.02);
  const p = at(PL, seatPL.x, seatPL.y - 1.62, seatPL.z, Math.PI); p.arms.forEach((a, k) => a.rotation.set(-1.25, 0, k ? -0.15 : 0.15)); p.legs.forEach((l) => (l.rotation.x = -1.4)); p.root.position.y += 0.45;
  const c = at(COP, seatCOP.x, seatCOP.y - 1.62, seatCOP.z, Math.PI); c.arms.forEach((a, k) => a.rotation.set(-1.2, 0, k ? -0.15 : 0.15)); c.legs.forEach((l) => (l.rotation.x = -1.4)); c.root.position.y += 0.45; }
// ---------- Figuren pro Szene ----------
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); COCK.visible = false; MIC.visible = false; FANSIGN.visible = false; TRUCKS.forEach((v) => (v.visible = false)); DUSTP.forEach((d) => (d.visible = false));
  if (t < T.s2 || IN(T.s15, T.s17, t)) { cockpit(t);
    if (IN(T.s1, T.s2, t) || IN(T.s15, T.s16, t)) { // PL dreht sich, Funkgerät am Mund
      PL.neck.rotation.y = IN(T.s15, T.s16, t) ? 0.5 : 0.25; PL.arms[1].rotation.set(-2.4, 0, -0.5); MIC.visible = true; MIC.position.copy(handW(PL, 1)).add(V(0, 0.08, -0.05)); PL.talk = IN(T.s1, T.s2, t) ? 0.15 + Math.abs(Math.sin(t * 12)) * 0.3 : 0; PL.expr = IN(T.s15, T.s16, t) ? "smile" : "shock";
      COP.neck.rotation.y = -0.6; COP.expr = "laugh"; }
    else { PL.root.visible = false; PL.expr = t > T.silbernes || t > T.glaenzt && t > T.s16 ? "shock" : "neutral"; COP.expr = "smile"; } }
  // 2) Alien im Strahl (Nacht)
  if (IN(T.s2, T.s3, t)) { const k = smooth(T.aliens, T.aliens + 1.4, t); const a = at(ALIEN, HX - 8, lerp(5, 0, k), 30, -Math.PI / 2); a.arms.forEach((q, i) => q.rotation.set(-0.5, 0, i ? -0.9 : 0.9)); a.expr = "smile"; a.root.rotation.y = -Math.PI / 2 + Math.sin(t) * 0.2; }
  // 6) Wachen + Pick-ups
  if (IN(T.s6, T.s7, t)) { const v = TRUCKS[0]; v.visible = true; const k = smooth(T.pickups - 1.5, T.pickups + 1.5, t); v.position.set(lerp(-30, 14, k), 0, GZ + 46); v.rotation.y = Math.PI / 2;
    DUSTP.forEach((d, i) => { const u = (t * 0.7 + i / DUSTP.length) % 1; d.visible = true; d.position.set(v.position.x - 2.5 - u * 6, 0.4 + u * 1.5, GZ + 46 + Math.sin(i * 3.3) * 1.2); d.scale.setScalar(1 + u * 3); d.material.opacity = 0.4 * (1 - u) * (k < 1 ? 1 : 0.3); });
    const g = at(GUARD[0], 12, 0, GZ + 43.6, Math.PI * 0.95); g.expr = "squint"; g.arms.forEach((a, i) => a.rotation.set(-0.3, 0, i ? -0.3 : 0.3)); TRUCKS[1].visible = true; TRUCKS[1].position.set(18, 0, GZ - 6); TRUCKS[1].rotation.y = 0.4; }
  // 7) Janet: Arbeiter steigen aus
  if (IN(T.s7, T.s8, t)) { [GUARD[1], COP, AGENT].forEach((c, i) => { const u = clamp((t - T.janet - i * 0.4) / 3); const w = at(c, RWX - 10 + u * 6, 0, -40 + i * 1.6, Math.PI / 2); if (u > 0 && u < 1) walkPose(w, t * 6 + i, 0.8, 0.8); }); }
  // 11) Agent: psst + Schublade
  if (IN(T.s11, T.s12, t)) { const a = at(AGENT, 3.0, UGY, -1.6, -0.5); a.expr = "squint"; const k = smooth(T.s11 + 0.4, T.s11 + 1.0, t); a.arms[1].rotation.set(-2.6 * k, 0, 0.35 * k); a.neck.rotation.x = 0.05; a.closed = 0.2; }
  // 14) Storm Area 51: kleine Gruppe am Tor
  if (IN(T.s14, T.s15, t)) { FANS.forEach((c, i) => { const naruto = i % 3 === 0; const x = -6 + i * 2.2, z = GZ + 7 + (i % 2) * 1.5 - (naruto ? smooth(T.gekommen, T.s15, t) * 2 : 0); const f = at(c, x, 0, z, Math.PI + Math.sin(i) * 0.3); f.expr = i % 2 ? "laugh" : "smile";
      if (naruto) { f.root.rotation.x = 0.5; f.arms.forEach((a) => a.rotation.set(1.2, 0, 0)); walkPose(f, t * 9 + i, 0.9, 0); f.arms.forEach((a) => a.rotation.set(1.2, 0, 0)); } else f.arms[1].rotation.set(-2.6 + Math.sin(t * 5 + i) * 0.3, 0, -0.2); });
    FANSIGN.visible = true; FANSIGN.position.copy(handW(FANS[1], 1)).add(V(0, 0.45, 0)); FANSIGN.rotation.set(0, Math.PI, 0);
    const g = at(GUARD[1], 9, 0, GZ - 4, 0); g.expr = "squint"; g.arms.forEach((a, i) => a.rotation.set(-0.2, 0, i ? -0.25 : 0.25)); }
  ALL.forEach((c) => { if (c.root.visible) faceUpdate(c, t); });
}
const ALL = [PL, COP, AGENT, ...GUARD, ALIEN, ...FANS];
function fx(t) {
  Object.values(SIGNS).forEach((s) => (s.visible = false)); XS.visible = false; UFO.visible = false; STAMP1.visible = STAMP2.visible = false;
  // U-2 hoch oben (Himmelsszenen) / am Boden
  U2.visible = false; U2.userData.glint.material.opacity = 0; AIRLINER.visible = false; JANET.visible = false; STEALTH.visible = false;
  if (t < T.s2 || IN(T.s16, T.s17, t)) { U2.visible = true; U2.position.set(CP.x - 60 + (t % 40) * 2.5, CP.y + 380, CP.z - 1400); U2.rotation.set(0, Math.PI / 2 - 0.3, 0); const g = 0.65 + 0.35 * Math.sin(t * 2.3); U2.userData.glint.material.opacity = g; U2.userData.glint.scale.setScalar(70 + 30 * Math.sin(t * 3.1)); }
  SENSOR.userData.l.material.opacity = 0.4 + 0.6 * (Math.sin(t * 6) > 0 ? 1 : 0);
  RLIGHTS.forEach((g, i) => (g.material.opacity = NIGHT(t) ? 0.9 : 0));
  // Papiere
  PAPERS.forEach((p, i) => { p.visible = IN(T.s10, T.s11, t); if (!p.visible) return; const u = clamp((t - T.s10) * 0.35 + (i % 7) * 0.06); const a = i * 2.4 + t * 1.5; p.position.set(Math.sin(a) * (1.8 - u * 1.2) + (i % 3) * 0.2 - 0.3, UGY + 4 - u * 2.9 + (i % 5) * 0.12, Math.cos(a) * (1.2 - u * 0.8)); p.rotation.set(-Math.PI / 2 * u + Math.sin(a) * 0.6 * (1 - u), a * (1 - u), Math.cos(a) * 0.5 * (1 - u)); });
  // Schublade + Stempel
  DRAWER.position.z = -3.0 + 0.6 * (IN(T.s11, T.s12, t) ? smooth(T.schwieg, T.schwieg + 0.5, t) - smooth(T.mythos2, T.mythos2 + 0.5, t) : 0);
  if (IN(T.s5, T.s6, t)) { STAMP1.visible = true; STAMP1.position.copy(FILE.position).add(V(0.05, 0.012, -0.25)); STAMP1.rotation.set(0, 0.15 - 0.2, 0); STAMP1.scale.setScalar(1 + 2 * (1 - smooth(T.s5, T.s5 + 0.25, t)));
    if (t > T.zugegeben) { STAMP2.visible = true; STAMP2.position.copy(FILE.position).add(V(0.05, 0.014, 0.25)); STAMP2.rotation.set(0, 0.15 + 0.1, 0); STAMP2.scale.setScalar(1 + 2 * (1 - smooth(T.zugegeben, T.zugegeben + 0.25, t))); } }
  // Hangar-Tor 1 geht auf (U-2)
  HANG.forEach((h, i) => (h.userData.door.position.y = 5.5 + (i === 1 && IN(T.s8, T.s9, t) ? 10.5 * smooth(T.s8 - 0.2, T.s8 + 0.6, t) : 0)));
  if (IN(T.s8, T.s9, t)) { U2.visible = true; const k = smooth(T.s8 + 0.8, T.s9, t); U2.position.set(HANG[1].position.x + 2 - k * 30, 1.2, HANG[1].position.z); U2.rotation.set(0, -Math.PI / 2, 0); }
  // 9) Höhenvergleich: Diagramm-Maßstab
  if (IN(T.s9, T.s10, t)) { AIRLINER.visible = true; AIRLINER.scale.setScalar(30); AIRLINER.position.set(-200 + (t - T.s9) * 30, 600, 0); AIRLINER.rotation.set(0, -Math.PI / 2, 0); U2.visible = true; U2.scale.setScalar(36); U2.position.set(200 - (t - T.s9) * 40, 2000, 0); U2.rotation.set(0, Math.PI / 2, 0);
    U2.userData.glint.material.opacity = t > T.glaenzte ? 0.9 : 0.2; U2.userData.glint.scale.setScalar(t > T.glaenzte ? 26 + Math.sin(t * 4) * 6 : 10); } else { U2.scale.setScalar(1); AIRLINER.scale.setScalar(1); }
  // 7) Janet landet
  if (IN(T.s7, T.s8, t)) { JANET.visible = true; const k = smooth(T.s7, T.janet + 0.3, t); JANET.position.set(RWX, lerp(30, 2.3, k), lerp(200, -20, ease.out(clamp((t - T.s7) / (T.s8 - T.s7))))); JANET.rotation.set(-0.06 * (1 - k), 0, 0); }
  // 12) Tarnkappenjet
  if (IN(T.s12, T.s13, t)) { STEALTH.visible = true; const u = (t - T.s12) / (T.s13 - T.s12); STEALTH.position.set(HX - 30 + u * 10, 26 - u * 6, 120 - u * 180); STEALTH.rotation.set(0.05, 0, Math.sin(t) * 0.05); }
  // 2) Ufo über der Basis + 17) Outro-Licht
  if (IN(T.s2, T.s3, t)) { UFO.visible = true; const k = smooth(T.s2, T.aliens + 0.6, t); UFO.position.set(HX - 8, lerp(120, 34, k) + Math.sin(t * 2) * 0.6, 30); UFO.rotation.y = t * 1.4; UFO.userData.beam.material.opacity = 0.18 * smooth(T.aliens - 0.3, T.aliens + 0.3, t); UFO.userData.l.intensity = 900 * k;
    if (t > T.mythos + 1.4) UFO.position.y += Math.pow(t - T.mythos - 1.4, 2) * 60; }
}
const NIGHT = (t) => IN(T.s2, T.s3, t) || IN(T.s12, T.s13, t) || t >= T.s17;
const DUSK = (t) => t < T.s2 || IN(T.s9, T.s10, t) || IN(T.s15, T.s17, t);
const OFFICE = (t) => IN(T.s5, T.s6, t) || IN(T.s10, T.s12, t) || IN(T.s13, T.s14, t);
// =====================================================================
// Shots
// =====================================================================
const S = []; const shot = (s, e, f, o = {}) => S.push({ s, e, f, sunP: o.sun || [0, 0, 0], fill: o.fill ?? 0, r: o.r || 30 });
const eye = (dx = 0, dy = 0, dz = 0) => seatPL.clone().add(V(dx, dy, dz));
// 0) Cockpit-POV: Blick nach vorn, Zoom auf das Glänzen
shot(0, T.s1, (lt, t, d) => { const g = U2.position; const k = smooth(0.3, T.hoch, t); camSpline(lt, d, [eye(0.05, 0.05, 0.35), eye(0, 0.02, 0.1)], [eye(0.3, -0.25, -5), g.clone()], ease.sine, 62, 62);
  camera.lookAt(eye(0.3, -0.25, -5).lerp(g, ease.io(k))); camera.fov = lerp(62, 14, ease.io(k)); camera.rotateZ(Math.sin(t * 1.3) * 0.05); camera.updateProjectionMatrix(); hand(t, 0.006); if (t > T.hoch) shakeCam(t, 0.004); }, { sun: [0, 600, 0], fill: 0.6, r: 10 });
// 1) Pilot funkt: Gegenschuss vom Armaturenbrett
shot(T.s1, T.s2, (lt, t, d) => { const h = headW(PL); camSpline(lt, d, [h.clone().add(V(1.9, -0.3, -3.4)), h.clone().add(V(1.0, -0.2, -2.5))], [h.clone().add(V(0.15, -0.1, 0)), h.clone().add(V(0.3, -0.1, 0))], ease.out, 54, 44); if (t > T.ufo) camSign(SIGNS.ufo, 0.2, 0.33, 0.45, (t - T.ufo) / 0.3); hand(t, 0.01); }, { sun: [0, 600, 0], fill: 1.4, r: 8 });
// 2) Nacht: Ufo über der Basis, Alien im Strahl
shot(T.s2, T.s3, (lt, t, d) => { camSpline(lt, d, [V(HX - 26, 1.2, 62), V(HX - 22, 2.4, 50)], [V(HX - 8, 10, 30), V(HX - 8, 24, 30)], ease.sine, 58, 52); if (t > T.aliens) camSign(SIGNS.ali, 0, 0.24, 0.5, (t - T.aliens) / 0.3); if (t > T.mythos + 0.9) camSign(XS, 0, 0.12, 0.42, (t - T.mythos - 0.9) / 0.3); }, { sun: [HX, 0, 30], fill: 0, r: 40 });
// 3) Totale: Drohne um die Basis
shot(T.s3, T.s4, (lt, t, d) => camSpline(lt, d, [V(HX - 60, 40, 80), V(HX - 25, 26, 58)], [V(HX + 10, 3, 0), V(HX + 14, 4, -10)], ease.sine, 50, 46), { sun: [HX, 0, 0], r: 120 });
// 4) Tiefflug über den Salzsee zur Startbahn
shot(T.s4, T.s5, (lt, t, d) => { camSpline(lt, d, [V(-260, 18, -140), V(-120, 6, -50), V(RWX - 10, 8, 10), V(HX - 30, 30, 60)], [V(-80, 0, -20), V(RWX, 2, 0), V(HX, 4, 0), V(HX, 4, -10)], ease.io, 54, 48); if (t > T.cia) camSign(SIGNS.y55, 0, 0.24, 0.4, (t - T.cia) / 0.3); }, { sun: [0, 0, 0], r: 120 });
// 5) Akte: GEHEIM → 2013 freigegeben
shot(T.s5, T.s6, (lt, t, d) => { const f = FILE.position; camSpline(lt, d, [f.clone().add(V(0.6, 1.9, 1.4)), f.clone().add(V(0.1, 1.35, 0.55))], [f.clone(), f.clone()], ease.out, 50, 44); }, { sun: [0, UGY, 0], fill: 1.4, r: 6 });
// 6) Tor: Warnschild → Sensor → Pick-up
shot(T.s6, T.s7, (lt, t, d) => { if (t < T.sensoren - 0.2) camSpline(t - T.s6, T.sensoren - 0.2 - T.s6, [V(-1, 2.2, GZ + 19), V(-3.0, 2.4, GZ + 14.5)], [V(-4.5, 2.3, GZ + 8)], ease.out, 54, 50);
  else camSpline(t - T.sensoren + 0.2, T.s7 - T.sensoren + 0.2, [V(1.0, 1.8, GZ + 24), V(5, 2.2, GZ + 28), V(4, 3.2, GZ + 33)], [V(3.5, 0.5, GZ + 18), V(8, 0.8, GZ + 30), V(12, 1.4, GZ + 46)], ease.io, 50, 46); }, { sun: [5, 0, GZ + 25], fill: 0.4, r: 30 });
// 7) Janet landet
shot(T.s7, T.s8, (lt, t, d) => { const j = JANET.position; camSpline(lt, d, [V(RWX - 22, 3, 150), V(RWX - 18, 2.2, 10)], [j.clone(), j.clone()], ease.sine, 46, 44); camera.lookAt(j); if (t > T.janet) camSign(SIGNS.janet, 0, 0.24, 0.4, (t - T.janet) / 0.3); }, { sun: [RWX, 0, 40], r: 60 });
// 8) U-2 rollt aus dem Hangar
shot(T.s8, T.s9, (lt, t, d) => { const h = HANG[1].position; camSpline(lt, d, [V(h.x - 48, 4, h.z + 4), V(h.x - 30, 2.4, h.z + 1)], [V(h.x - 5, 5, h.z), U2.position.clone()], ease.sine, 54, 46); if (t > T.spion) camSign(SIGNS.u2, 0, 0.24, 0.82, (t - T.spion) / 0.3); }, { sun: [HX, 0, 0], fill: 0, r: 40 });
// 9) Höhenvergleich im Abendlicht
shot(T.s9, T.s10, (lt, t, d) => { camSpline(lt, d, [V(0, 1000, 1900), V(0, 1200, 1700)], [V(0, 1250, 0), V(0, 1350, 0)], ease.sine, 60, 56); if (t > T.sechs) worldSign(SIGNS.k6, AIRLINER.position.clone().add(V(0, -180, 0)), 520); if (t > T.glaenzte - 0.6) worldSign(SIGNS.k20, U2.position.clone().add(V(0, 200, 0)), 520); }, { sun: [0, 1200, 0], r: 400 });
// 10) Ufo-Meldungen regnen auf den Schreibtisch
shot(T.s10, T.s11, (lt, t, d) => { camSpline(lt, d, [V(1.8, UGY + 2.6, 3.4), V(1.0, UGY + 2.0, 2.4)], [V(0, UGY + 1.5, 0), V(0, UGY + 1.1, 0)], ease.out, 54, 48); if (t > T.haelfte) camSign(SIGNS.half, 0, 0.24, 0.9, (t - T.haelfte) / 0.3); }, { sun: [0, UGY, 0], fill: 1.2, r: 8 });
// 11) Agent: psst
shot(T.s11, T.s12, (lt, t, d) => { const h = headW(AGENT); camSpline(lt, d, [h.clone().add(V(-2.4, -0.2, 3.0)), h.clone().add(V(-1.1, -0.1, 2.0))], [h.clone().add(V(0, -0.3, 0)), h.clone().add(V(0, -0.15, 0))], ease.io, 50, 44); }, { sun: [0, UGY, 0], fill: 1.2, r: 8 });
// 12) Tarnkappenjet zieht über die Kamera
shot(T.s12, T.s13, (lt, t, d) => { const s = STEALTH.position; camera.position.set(HX - 26, 1.4, 20 - lt * 3); camera.up.set(0, 1, 0); camera.lookAt(s); camera.fov = 52; camera.updateProjectionMatrix(); }, { sun: [HX, 0, 0], r: 60 });
// 13) Fernseher 1989
shot(T.s13, T.s14, (lt, t, d) => { const p = TV.position; camSpline(lt, d, [p.clone().add(V(1.6, 0.3, 3.8)), p.clone().add(V(0.8, 0.1, 2.7))], [p.clone(), p.clone()], ease.out, 46, 44); if (t > T.beweise) camSign(SIGNS.lazar, 0, 0.24, 0.62, (t - T.beweise) / 0.3); }, { sun: [0, UGY, 0], fill: 0.6, r: 8 });
// 14) Storm Area 51: Kran von hoch oben auf das Häufchen am Tor
shot(T.s14, T.s15, (lt, t, d) => { camSpline(lt, d, [V(-30, 60, GZ + 90), V(-8, 12, GZ + 30), V(-1, 2.2, GZ + 14)], [V(0, 0, GZ + 10), V(0, 1, GZ + 8), V(-0.5, 1.4, GZ + 7)], ease.io, 54, 46); if (t > T.millionen && t < T.gekommen) camSign(SIGNS.mio, 0, 0.24, 0.8, (t - T.millionen) / 0.3); if (t > T.gekommen) camSign(SIGNS.real, 0, 0.24, 0.86, (t - T.gekommen) / 0.3); }, { sun: [0, 0, GZ + 8], fill: 0.4, r: 24 });
// 15) Kommentarfrage: Pilot schaut in die Kamera
shot(T.s15, T.s16, (lt, t, d) => { const h = headW(PL); camSpline(lt, d, [h.clone().add(V(1.8, 0, -3.3)), h.clone().add(V(1.1, -0.05, -2.5))], [h.clone().add(V(0, -0.1, 0))], ease.sine, 46, 40); hand(t, 0.008); }, { sun: [0, 600, 0], fill: 1.4, r: 8 });
// 16) Loop: zurück im Cockpit, das Glänzen
shot(T.s16, T.s17, (lt, t, d) => { const g = U2.position; const k = smooth(T.glaenzt - 0.6, T.s17, t); camera.position.copy(eye(0, 0.03, 0.2)); camera.up.set(0, 1, 0); camera.lookAt(eye(0.3, -0.25, -5).lerp(g, ease.io(k))); camera.fov = lerp(62, 22, ease.io(k)); camera.updateProjectionMatrix(); hand(t, 0.006); }, { sun: [0, 600, 0], fill: 0.6, r: 10 });
// 17) Outro: Nachtflug über die Basis
shot(T.s17, T.ende + 1, (lt, t, d) => camSpline(lt, d, [V(HX - 60, 10, 120), V(HX - 100, 70, 220)], [V(HX + 10, 4, 0), V(HX, 0, -40)], ease.sine, 50, 54), { sun: [HX, 0, 0], r: 120 });
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.14; g.warm.value = 0.08; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.42;
  const night = NIGHT(t), dusk = DUSK(t), off = OFFICE(t);
  SUNDIR = night ? V(-40, 60, 30) : dusk ? V(-200, 16, -60) : V(-55, 62, 48);
  cast(t); fx(t);
  skyU.warm.value = dusk ? 1 : 0; skyU.night.value = night ? 1 : 0; skyU.t.value = t;
  ZONE.fog.color.set(night ? "#0c1222" : dusk ? "#c87a52" : "#e2c9a4"); ZONE.fog.density = dusk ? 0.0007 : night ? 0.002 : 0.0016;
  sunAt(s.sunP[0], s.sunP[1], s.sunP[2], s.r);
  sun.intensity = off ? 0 : night ? 0.35 : dusk ? 2.4 : 2.6; sun.color.set(night ? "#8aa4ff" : dusk ? "#ff9a5a" : "#ffe6bc");
  hemi.intensity = off ? 0.35 : night ? 0.28 : dusk ? 0.55 : 0.95; hemi.color.set(night ? "#4a5a8a" : "#fff1d6"); hemi.groundColor.set(night ? "#10141e" : dusk ? "#4a2a22" : "#b08a5a"); ZONE.environmentIntensity = night || off ? 0.06 : 0.35;
  offL.intensity = off ? (IN(T.s13, T.s14, t) ? 18 : 40) : 0;
  ZONE.updateMatrixWorld(true);
  s.f(lt, t, d);
  { const w = 1 - ease.out(clamp(lt / 0.5)); camera.fov += w * 12; camera.rotateZ(Math.sin(t * 0.7) * 0.012 + w * 0.03 * (S.indexOf(s) % 2 ? 1 : -1)); camera.updateProjectionMatrix(); } // Schnitt-Punch + Schwebe-Roll
  camFill.intensity = s.fill; camFill.position.copy(camera.position).add(V(0, 0.4, 0));
  if (IN(T.s5, T.s6, t) && t > T.gleich) g.dark.value = 0.35 * smooth(T.gleich, T.gleich + 0.5, t);
  if (dusk) { g.warm.value = 0.35; g.vig.value = 0.5; } if (night) { g.sat.value = 1.2; g.vig.value = 0.55; }
  if (IN(T.s2, T.s3, t) && t > T.aliens) { g.flash.value = 0.3 * (1 - smooth(T.aliens, T.aliens + 0.4, t)); g.flashCol.value.set("#9fffd8"); }
  if (IN(T.s5, T.s6, t) && t > T.zugegeben && t < T.zugegeben + 0.2) { g.flash.value = 0.25; g.flashCol.value.set("#ffffff"); }
  camera.near = 0.05; camera.far = 9000; camera.updateProjectionMatrix();
  bloom.strength = night ? 0.45 : 0.22; bloom.threshold = 0.85;
  rpass.scene = ZONE; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(ZONE, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
