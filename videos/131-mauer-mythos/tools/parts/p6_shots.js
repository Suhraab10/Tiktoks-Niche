// =====================================================================
// Video 131 „Mauer-Mythos“ – Figuren, Effekte, Kamera (reine Funktion von t)
// =====================================================================
const ALL = [DU, ASTRO2, TOUR];
const SET = (k) => [4, 5, 10].includes(k) ? "wall" : [3, 8, 9, 11, 12].includes(k) ? "iss" : "moon";
const SC = { moon: MOON, wall: WALLZ, iss: ISS };
const ENVS = { moon: { bg: "#020308", fog: "#020308", fd: 0.0008, sun: 2.2, sunC: "#ffffff", hemi: 0.25, sat: 1.1, warm: 0.0, vig: 0.5, r: 10, bloom: 0.45, thr: 0.8 },
  wall: { bg: "#8ac4f0", fog: "#b8d8f0", fd: 0.0035, sun: 3.2, sunC: "#fff0d0", hemi: 0.7, sat: 1.12, warm: 0.08, vig: 0.4, r: 60 },
  iss: { bg: "#020308", fog: "#020308", fd: 0.0003, sun: 3.2, sunC: "#ffffff", hemi: 0.3, sat: 1.12, warm: 0.0, vig: 0.45, r: 16, bloom: 0.4, thr: 0.85 } };
const FLASH = [[T.falsch, "#ff6060", 0.45], [T.chance, "#ff6060", 0.25]];
const EYAW = Math.atan2(EARTH.position.x - MOON.x, EARTH.position.z - MOON.z);
const handW = (c, i) => { c.root.updateMatrixWorld(true); return c.arms[i].localToWorld(V(0, -1.05, 0.05)); };
function cast(t) {
  STAMP.visible = false; LUPE.visible = false; COIN.visible = false;  // vor den Shots zurücksetzen (Shots blenden Stempel/Lupe ein, fx läuft danach)
  ALL.forEach((c) => (c.root.visible = false)); const k = segAt(t), set = SET(k);
  if (set === "moon" && ![6, 7].includes(k)) { const d = at(DU, MOON.x, 0, MOON.z, EYAW); d.root.position.y = 0.04 * Math.sin(t * 1.6); d.expr = "smile"; d.neck.rotation.set(-0.3, 0, 0); d.arms.forEach((a, i) => a.rotation.set(-0.15, 0, i ? -0.2 : 0.2));
    if (k === 1) { d.expr = "squint"; d.arms.forEach((a, i) => a.rotation.set(-2.5, 0, i ? 0.35 : -0.35)); }
    if (k === 13) { d.expr = "shock"; d.root.rotation.y = EYAW + 0.4; }
    if (k === 14) { d.root.rotation.y = 0.3; d.neck.rotation.set(0, 0, 0); d.expr = "smile"; d.arms.forEach((a, i) => a.rotation.set(-0.6, 0, (i ? -1 : 1) * 0.9)); }
    if (k === 15) { const u = smooth(T.s15 + 1.4, T.s15 + 2.0, t); d.root.rotation.y = lerp(0.3, EYAW, u); d.neck.rotation.set(-0.3 * u, 0, 0); if (u < 0.5) POSE.wave(d, t); } }
  if (set === "wall") { const u = 0.5 + (t - T.s4) * 0.0035; const p = wallAt(u); const q = WSEG[Math.floor(u * WSEG.length)].q; const d = at(TOUR, p.x, p.y, p.z, 0); d.root.quaternion.copy(q); d.root.rotateY(PI / 2); if (k === 4) walkPose(d, t * 6, 0.7); d.expr = "smile"; d.root.visible = k !== 10; }
  if (set === "iss") { const d = at(DU, ISS.x + 4.6, 6.6 + 0.12 * Math.sin(t * 0.9), ISS.z + 4.2, 0.4); d.root.rotation.z = 0.15 * Math.sin(t * 0.7); d.expr = "smile"; d.legs.forEach((l, i) => (l.rotation.x = 0.3 * Math.sin(t + i))); d.arms.forEach((a, i) => a.rotation.set(-0.8 + 0.2 * Math.sin(t * 1.1 + i), 0, (i ? -1 : 1) * 0.6));
    if (k === 9) { d.neck.rotation.set(0.5, 0, 0); d.expr = "squint"; }
    if (k === 11) { d.root.visible = false; const a = at(ASTRO2, ISS.x + 4.6, 6.7 + 0.1 * Math.sin(t), ISS.z + 4.2, 0.68); a.root.rotation.z = 0.1 * Math.sin(t * 0.8); a.expr = t > T.ich11 ? "neutral" : "smile"; a.arms.forEach((q, i) => q.rotation.set(-0.7, 0, (i ? -1 : 1) * (0.9 + 0.2 * Math.sin(t * 3)))); a.talk = 0; } }
  ALL.forEach((c) => { c.blob.visible = c.root.visible && set === "moon"; c.blob.position.set(c.root.position.x, 0.02, c.root.position.z); c.blob.scale.setScalar(c.sc * 1.3); if (c.root.visible) faceUpdate(c, t); });
}
function fx(t) {
  const k = segAt(t), set = SET(k); TAPE.visible = false;
  STARF.visible = set !== "wall"; STARF.position.copy(SC[set]); EARTH.rotation.y = t * 0.05; BIGE.rotation.y = 0.2 + t * 0.004; moonL.intensity = set === "moon" ? 3 : 0; issL.intensity = set === "iss" ? 2.5 : 0;
  const night = k === 12 && t < T.tags - 0.1; earthMat.map = night ? ETEX.night : ETEX.day; earthMat.emissiveIntensity = night ? 1.6 : 0; earthMat.color.set(night ? "#202638" : "#ffffff"); ATM.material.opacity = night ? 0.06 : 0.18;
  STATION.rotation.y = 0.3 + t * 0.01;
  if (k === 4 && t > T.breit4) { const d = TOUR.root.position, q = WSEG[Math.floor((0.5 + (t - T.s4) * 0.0035) * WSEG.length)].q; TAPE.visible = true; TAPE.position.set(d.x, d.y + 0.08, d.z); TAPE.quaternion.copy(q); TAPE.rotateY(PI / 2); TAPE.scale.set(ease.out(clamp((t - T.breit4) / 0.5)), 1, 1); }
}
// =====================================================================
// Shots
// =====================================================================
const EP = EARTH.position;
// 0) Hook: Astronaut auf dem Mond blickt auf die Erde
shot(0, T.s1, (lt, t, d) => camSpline(lt, d, [LK(-1.6, 0.5, 5.2), LK(-1.0, 0.6, 4.4)], [LK(0.6, 2.1, -5)], ease.out, 54, 50));
shot(T.s1, T.s2, (lt, t, d) => { orbit(lt, d, LK(0, 1.0, 0), 2.4, 2.0, 4.4, 4.0, 0.05, 50); sg("nurmauer", t, T.mond1 + 0.2, 0.66, 0.65); });
// 2) Frage: Kamera steigt Richtung Erde
shot(T.s2, T.s3, (lt, t, d) => camSpline(lt, d, [LK(1.2, 1.0, 3.6), LK(0.6, 3.0, 6.5)], [LK(0, 1.0, 0), LK(EP.x * 0.5, EP.y * 0.5, EP.z * 0.5)], ease.io, 52, 58));
// 3) Teaser: Anflug auf die Raumstation
shot(T.s3, T.s4, (lt, t, d) => camSpline(lt, d, [LK(ISS.x + 34, 22, ISS.z + 46), LK(ISS.x + 12, 11, ISS.z + 16)], [LK(ISS.x, 6, ISS.z)], ease.out, 50, 54));
// 4–5) Mauer
shot(T.s4, T.s5, (lt, t, d) => { const p = TOUR.root.position; camSpline(lt, d, [LK(p.x + 14, p.y + 12, p.z + 18), LK(p.x + 10, p.y + 8, p.z + 12)], [LK(p.x, p.y + 0.8, p.z)], ease.io, 52, 50); sg("lang", t, T.lang4 - 0.3, 0.68, 0.55); if (t > T.breit4) { SIGNS.lang.visible = false; sg("breit", t, T.breit4, 0.68, 0.55); } });
shot(T.s5, T.s6, (lt, t, d) => { const p = TOUR.root.position, u = ease.io(clamp(lt / d)); camera.position.set(p.x + 1, p.y + lerp(6, 70, u), p.z + 0.5); camera.up.set(0, 0, -1); camera.lookAt(p); camera.fov = 50; camera.updateProjectionMatrix(); sg("breitzaehlt", t, T.breit5 - 0.2, 0.68, 0.75); });
// 6–7) POV vom Mond: Münze am ausgestreckten Arm, Teleblick
const EYE = () => V(MOON.x, 1.62, MOON.z);
shot(T.s6, T.s7, (lt, t, d) => { const e = EYE(), dir = EP.clone().sub(e).normalize(); look(e, EP, 40); sg("km384", t, T.km6, 0.68, 0.5);
  if (t > T.muenze - 0.6) { SIGNS.km384.visible = false; const u = ease.out(clamp((t - T.muenze + 0.6) / 0.7)); COIN.visible = true; const side = V(dir.z, 0, -dir.x).normalize(); COIN.position.copy(e).addScaledVector(dir, 0.75).addScaledVector(side, (1 - u) * 0.5).add(V(0, -(1 - u) * 0.35, 0)); COIN.lookAt(e); COIN.rotateX(PI / 2); } });
shot(T.s7, T.s8, (lt, t, d) => { look(EYE(), EP, lerp(14, 9, ease.out(clamp(lt / d)))); sg("chance", t, T.chance - 0.3, 0.68, 0.65); });
// 8–9) Raumstation
shot(T.s8, T.s9, (lt, t, d) => { orbit(lt, d, LK(ISS.x + 3.4, 6.9, ISS.z + 3.2), 0.9, 0.3, 9, 7.5, 0.15, 52); sg("km400", t, T.raum8 + 0.6, 0.68, 0.6); });
shot(T.s9, T.s10, (lt, t, d) => { camSpline(lt, d, [LK(ISS.x + 6.6, 7.6, ISS.z + 7.4), LK(ISS.x + 6.0, 7.0, ISS.z + 6.6)], [LK(ISS.x + 3, -6, ISS.z - 4)], ease.io, 54, 50); if (t > T.s9 + 0.5) { LUPE.visible = true; camSign(LUPE, 0, -0.05, 0.75, (t - T.s9 - 0.5) / 0.3); } sg("farbe", t, T.farbe, 0.68, 0.8); });
// 10) Haar-Vergleich: Drohne ganz hoch über der Mauer
shot(T.s10, T.s11, (lt, t, d) => { const p = wallAt(0.5), u = ease.io(clamp(lt / d)); camera.position.set(p.x + 4, p.y + lerp(40, 240, u), p.z + lerp(30, 60, u)); camera.up.set(0, 1, 0); camera.lookAt(p); camera.fov = 50; camera.updateProjectionMatrix(); sg("haar", t, T.haar - 0.2, 0.68, 0.65); });
// 11–12) Astronaut-Zitat, Lichter
shot(T.s11, T.s12, (lt, t, d) => { camSpline(lt, d, [LK(ISS.x + 7.4, 7.3, ISS.z + 7.6), LK(ISS.x + 6.8, 7.1, ISS.z + 7.0)], [LK(ISS.x + 4.6, 7.2, ISS.z + 4.2)], ease.sine, 50, 48); sg("yang", t, T.astronaut - 0.2, 0.72, 0.7); if (t > T.ich11) { SIGNS.yang.visible = false; sg("zitat", t, T.ich11, 0.66, 0.8); } });
shot(T.s12, T.s13, (lt, t, d) => { camSpline(lt, d, [LK(ISS.x - 6, 12, ISS.z + 14), LK(ISS.x - 3, 10, ISS.z + 9)], [LK(ISS.x, -20, ISS.z - 20)], ease.io, 54, 52); sg("lichter", t, T.nachts, 0.68, 0.6); if (t > T.tags) { SIGNS.lichter.visible = false; sg("glas", t, T.tags, 0.68, 0.65); } });
// 13–15) Urteil, Kommentare, Outro (endet wie der Anfang)
shot(T.s13, T.s14, (lt, t, d) => { camSpline(lt, d, [LK(2.4, 1.0, 4.6), LK(1.6, 1.0, 3.8)], [LK(0.2, 1.2, -1)], ease.io, 54, 50); punch(t, T.falsch, 9); if (IN(T.falsch, T.falsch + 0.3, t)) shakeCam(t, 0.02); if (t > T.falsch) camSign(STAMP, 0, 0.62, 0.8, (t - T.falsch) / 0.25); });
shot(T.s14, T.s15, (lt, t, d) => camSpline(lt, d, [LK(1.2, 1.1, 4.0), LK(0.9, 1.0, 3.4)], [LK(0, 0.9, 0)], ease.sine, 50, 48));
shot(T.s15, T.ende + 1, (lt, t, d) => camSpline(lt, d, [LK(0.9, 1.0, 3.6), LK(-0.4, 0.7, 4.6), LK(-1.6, 0.5, 5.2)], [LK(0, 0.9, 0), LK(0.6, 2.1, -5)], ease.io, 50, 54));
