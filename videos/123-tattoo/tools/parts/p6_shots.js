// =====================================================================
// Video 123 „Was passiert bei einem Tattoo?“ – Figuren, Effekte, Kamera (reine Funktion von t)
// =====================================================================
const ALL = [KONY, AMINA];
function show(c) { c.root.visible = true; resetPose(c); c.neck.scale.setScalar(c.o.headScale || 1.32); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); c.closed = 0; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const IN = (a, b, t) => t >= a && t < b;
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
const SV = (x, y, z) => V(SKX + x, y, z);   // Haut-Welt-Koordinaten
const kFace = KONY.neck.children.find((o) => o.isGroup && o.scale.x > 1.2 && o.position.y > 0.5);
const FORE = () => { KONY.root.updateMatrixWorld(true); return kFace.localToWorld(V(0, 0.4, 0.33)); };
const FOREN = () => { KONY.root.updateMatrixWorld(true); const a = kFace.localToWorld(V(0, 0.4, 0.33)), b = kFace.localToWorld(V(0, 0.2, 0)); return a.sub(b).normalize(); };
const speaking = (who, t) => TALK.some((w) => w.who === who && t >= w.s && t <= w.e + 0.05);
const SKIN = (t) => IN(T.s4, T.s12, t) || IN(T.s13, T.s14, t);
// Kony im Stuhl (zurückgelehnt), Amina steht daneben
function seatKony(t, lean = 1.1) { const c = at(KONY, 0, 0, 0, 0); c.root.rotation.x = -lean; c.root.position.set(0, 0.36 - 0.6 * Math.cos(lean), -1.05 + 0.6 * Math.sin(lean));
  c.legs.forEach((l, i) => (l.rotation.x = -1.5 + lean * 0.75 + (i ? 0.08 : 0))); c.arms.forEach((a, i) => a.rotation.set(-0.2, 0, i ? -0.35 : 0.35)); c.neck.rotation.x = 0.55; return c; }
function aimArm(c, i, P) { c.root.updateMatrixWorld(true); const S = c.arms[i].getWorldPosition(V(0, 0, 0)); const d = P.clone().sub(S); const q = c.root.getWorldQuaternion(new THREE.Quaternion()).invert(); d.applyQuaternion(q).normalize(); c.arms[i].quaternion.setFromUnitVectors(V(0, -1, 0), d); }
function tattooing(t, buzz = 1, laser = false) { const a = at(AMINA, 1.05, 0, -1.3, -2.2); a.root.rotation.x = 0.1; a.expr = "squint"; a.neck.rotation.set(0.45, -0.25, 0);
  const F = FORE(), n = FOREN(); const tip = F.clone().addScaledVector(n, 0.02 + (buzz ? 0.012 * (Math.sin(t * 90) + 1) : 0.08)); aimArm(a, 0, tip); a.root.updateMatrixWorld(true); const grip = a.arms[0].localToWorld(V(0, -0.98, 0.05));
  MACH.visible = true; MACH.position.copy(grip); MACH.lookAt(tip); a.arms[1].rotation.set(-1.4, 0, -0.5); MACH.userData.needle.visible = !laser; MACH.userData.laser.material.opacity = 0;
  if (laser) { LASERB.visible = true; LASERB.position.copy(tip.clone().addScaledVector(n, 0.25)); LASERB.quaternion.setFromUnitVectors(V(0, 1, 0), n.clone().negate()); LASERB.scale.set(1, 0.25, 1); MACH.userData.laser.material.opacity = 0.9; MACH.userData.laser.scale.setScalar(0.25 + Math.sin(t * 30) * 0.05); }
  return a; }
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); MACH.visible = false; LASERB.visible = false;
  const studio = !SKIN(t);
  if (studio) { const K = seatKony(t); K.expr = "smile";
    if (t < T.s3) { tattooing(t, t > T.pic - 0.3); K.expr = t < T.s1 ? "smile" : "neutral"; }
    if (IN(T.s1, T.s2, t)) { K.expr = "squint"; K.neck.rotation.y = 0.35; K.arms[0].rotation.set(-1.4 + Math.sin(t * 5) * 0.2, 0, 0.5); }
    if (IN(T.s2, T.s3, t)) { AMINA.expr = "angry"; AMINA.neck.rotation.set(0.05, -0.5, 0); }
    if (IN(T.s3, T.s4, t)) tattooing(t, true);
    if (IN(T.s12, T.s13, t)) { tattooing(t, false); AMINA.arms[1].rotation.set(-0.3, 0, -0.2); MACH.visible = false; }
    if (t >= T.s14) { const done = t < T.s18; const a = at(AMINA, 0.95, 0, -0.55, -Math.PI / 2 - 0.25); a.expr = "smile";
      if (IN(T.s14, T.s15, t)) { K.expr = "squint"; K.arms[1].rotation.set(-2.6, 0, -0.4); K.neck.rotation.y = 0.3; }
      if (IN(T.s15, T.s16, t)) { a.expr = "laugh"; a.neck.rotation.set(0, -0.4, 0); a.arms[1].rotation.set(-1.9, 0, -0.3); K.expr = "neutral"; }
      if (IN(T.s16, T.s17, t)) { K.expr = "shock"; K.arms.forEach((ar, i) => ar.rotation.set(-2.6 + Math.sin(t * 12 + i) * 0.25, 0, i ? -0.6 : 0.6)); K.root.position.y += Math.abs(Math.sin(t * 10)) * 0.03; a.expr = "laugh"; }
      if (IN(T.s17, T.s18, t)) { K.expr = "angry"; K.neck.rotation.x = 0.15; }
      if (t >= T.s18) { tattooing(t, false, true); K.expr = "fear"; } }
    if (speaking("K", t)) KONY.talk = 0.15 + Math.abs(Math.sin(t * 12)) * 0.35; if (speaking("A", t)) AMINA.talk = 0.15 + Math.abs(Math.sin(t * 11 + 1)) * 0.35; }
  // Stirn-Tattoo: wächst während des Stechens (Hook + Studio-Szenen), weg beim Weglasern
  const u = t < T.s14 ? smooth(T.pic, T.s13, t) * 0.75 : t < T.weglasern2 ? 1 : 1 - smooth(T.weglasern2, T.weglasern2 + 2.5, t) * 0.6; tatDraw(u); KONY.tat.material.opacity = t >= T.s18 ? 1 - smooth(T.weglasern2, T.weglasern2 + 2.5, t) * 0.55 : 1;
  ALL.forEach((c) => { if (c.root.visible) faceUpdate(c, t); });
}
function fx(t) {
  // Haut-Welt
  const nU = (Math.sin(t * 22) + 1) / 2; const stab = IN(T.s4, T.s7, t) || IN(T.s3, T.s4, t);
  NEEDLE.visible = stab; const depth = t < T.oberste ? -1.35 : t < T.leder ? -0.55 : -1.75; NEEDLE.position.y = lerp(1.6, depth + 0.2, Math.pow(nU, 0.6)); NEEDLE.position.x = Math.sin(t * 0.7) * 0.6;
  const reveal = clamp((t - T.zoom) / Math.max(0.1, (T.s7 - T.zoom))) * (t < T.oberste ? 0.25 : 1); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); const red = IN(T.rot, T.s12, t);
  const lasered = IN(T.laser, T.s14, t) ? smooth(T.laser + 0.2, T.laser + 1.6, t) : 0;
  INKP.forEach((k, i) => { const on = i / INKN < reveal || t >= T.s7; let p = k.p.clone(); p.y += Math.sin(t * 1.3 + k.ph) * 0.01; let s = on ? k.s * (1 - lasered * 0.85) : 0;
    if (t > T.schlucken && i % 5 === 0 && IN(T.s8, T.s10, t)) s = 0; m4.compose(p, q, V(s, s, s)); INK.setMatrixAt(i, m4); INK.setColorAt(i, new THREE.Color(red && k.red ? "#d8202c" : red && i % 3 === 1 ? "#2050c0" : "#15172c")); });
  INK.instanceMatrix.needsUpdate = true; INK.instanceColor.needsUpdate = true;
  { const r = mulberry32(9); for (let i = 0; i < 400; i++) { const k = INKP[i % INKN]; const p = k.p.clone().add(V((r() - 0.5) * 0.4 * lasered, (r() - 0.5) * 0.4 * lasered, (r() - 0.5) * 0.2 * lasered)); const s = lasered > 0.05 ? 0.014 + r() * 0.012 : 0; m4.compose(p, q, V(s, s, s)); DUST.setMatrixAt(i, m4); } DUST.instanceMatrix.needsUpdate = true; }
  // Oberhaut erneuert sich: Hornschicht wandert nach oben, Schuppen lösen sich (nur Effekt in Szene 5)
  // Blut fließt
  RBC.forEach((d, i) => { const x = ((t * 0.9 + i * 0.75) % 12) - 6; d.position.set(x, -2.5 + Math.sin(i * 2.1) * 0.12, 0.02 + Math.cos(i * 1.7) * 0.08); d.rotation.x = t * 1.5 + i; });
  // Alarm (rotes Glühen) bei Wunde, Entzündung
  const alarm = IN(T.wunde, T.s8, t) ? 0.35 + Math.sin(t * 8) * 0.15 : IN(T.entz, T.laser, t) ? 0.6 + Math.sin(t * 6) * 0.2 : red && IN(T.allergie, T.s12, t) ? 0.5 + Math.sin(t * 7) * 0.2 : 0; SKGLOW.forEach((g) => (g.material.opacity = alarm));
  // Fresszellen
  const macOn = IN(T.fress - 0.5, T.s11, t); MACS.forEach((g, i) => { g.visible = macOn; if (!macOn) return; const side = i % 2 ? 1 : -1; const k = smooth(T.fress - 0.4, T.fress + 1.6, t); const tgt = V((i - 1.5) * 0.8, -1.45 - (i % 2) * 0.35, 0.35);
    const st = V(side * 5.2, -1.5 - (i % 2) * 0.6, 0.35); g.position.copy(st.lerp(tgt, ease.out(k))); g.position.y += Math.sin(t * 2.4 + i) * 0.04; const wob = 1 + Math.sin(t * 5 + i * 2) * 0.05; g.scale.set(wob, 2 - wob, wob);
    const eat = smooth(T.schlucken, T.stecken, t); g.userData.eaten.forEach((s, j) => (s.visible = eat > j / 7)); const stuck = t > T.stecken;
    g.userData.eyes.forEach((e) => { e.scale.y = stuck ? 0.55 : 1; e.rotation.z = stuck ? (e.position.x > 0 ? -0.25 : 0.25) : 0; }); g.userData.mouth.scale.set(t > T.schlucken && t < T.stecken ? 1.6 : 1.2, t > T.schlucken && t < T.stecken ? 1.6 + Math.abs(Math.sin(t * 10)) : 0.5, 0.4);
    if (IN(T.aufgegeben, T.s11, t)) { g.rotation.z = Math.sin(t * 1.5 + i) * 0.08; g.position.y -= 0.05; } else g.rotation.z = 0; });
  // Lymphe → Knoten färbt sich
  const ly = IN(T.s10, T.s11, t); LYMINK.forEach((s, i) => { s.visible = ly; const u = ((t - T.s10) * 0.35 + i / LYMINK.length) % 1; s.position.set(lerp(-2.0, 4.6, u), -3.55 + Math.sin(u * 20 + i) * 0.06, 0.04 + Math.cos(i) * 0.06); });
  NODE.material.color.set("#b8dc6a").lerp(new THREE.Color("#3a3d5a"), t >= T.s10 ? smooth(T.faerben - 0.8, T.faerben + 0.6, t) : 0);
  BOTTLES.forEach((b, i) => { b.rotation.z = IN(T.s12, T.s13, t) && t > T.verboten && [0, 3, 6, 9].includes(i) ? 0.0 : 0; b.visible = !(IN(T.s12, T.s13, t) && t > T.verboten + 0.4 && [0, 6, 9].includes(i)); });
}
// =====================================================================
// Shots
// =====================================================================
const S = []; const shot = (s, e, f, o = {}) => S.push({ s, e, f, sunP: o.sun || [0, 0, 0], fill: o.fill ?? 0, r: o.r || 10 });
const STU = { sun: [0, 0, -1], fill: 1.2, r: 6 }, SKO = { sun: [SKX, -1.5, 0], fill: 0.8, r: 8 };
// 0) Hook: Flug durch die Studiotür auf Kony, dann Nah aufs Stechen
shot(0, T.s1, (lt, t, d) => { const h = headW(KONY), F = FORE(), n = FOREN(); if (t < T.pic) camSpline(t, T.pic, [V(0.3, 1.9, 9.5), V(0, 1.8, 4.6), V(-0.7, 2.1, 0.9)], [V(0, 1.5, -1), h.clone()], ease.io, 56, 46);
  else if (t < T.name + 0.6) camSpline(t - T.pic, T.name + 0.6 - T.pic, [h.clone().add(V(-1.7, 2.4, 2.7)), h.clone().add(V(-1.3, 2.1, 2.2))], [h.clone().add(V(0, 0.2, 0))], ease.out, 46, 42);
  else camSpline(t - T.name - 0.6, T.s1 - T.name - 0.6, [F.clone().addScaledVector(n, 1.7).add(V(-0.7, 0, 0.4)), F.clone().addScaledVector(n, 1.2).add(V(-0.45, 0, 0.3))], [F], ease.out, 44, 40);
  if (IN(T.name - 0.1, T.stirn0, t)) camSign(SIGNS.name, 0, 0.3, 0.62, (t - T.name + 0.1) / 0.3); if (t > T.pic) hand(t, 0.006); }, STU);
// 1) Kony fragt (Untersicht neben dem Stuhl)
shot(T.s1, T.s2, (lt, t, d) => { const h = headW(KONY); camSpline(lt, d, [h.clone().add(V(-2.32, 1.59, 2.75)), h.clone().add(V(-1.59, 1.38, 2.10))], [h.clone().add(V(0.14, 0.36, 0.00))], ease.out, 46, 42); hand(t, 0.008); }, STU);
// 2) Amina: Nah, über Konys Kopf
shot(T.s2, T.s3, (lt, t, d) => { const h = headW(AMINA); camSpline(lt, d, [h.clone().add(V(-2.4, 0.5, -1.7)), h.clone().add(V(-2.0, 0.4, -1.4))], [h.clone().add(V(0, -0.15, 0))], ease.out, 48, 44); }, STU);
// 3) Frage: Sturz in die Stirn hinein
shot(T.s3, T.s4, (lt, t, d) => { const F = FORE(), n = FOREN(); const u = ease.in(clamp(lt / d)); camera.position.copy(F.clone().addScaledVector(n, lerp(1.4, 0.03, u)).add(V(lerp(0.5, 0, u), 0, lerp(0.4, 0, u)))); camera.up.set(0, 1, 0); camera.lookAt(F); camera.fov = lerp(48, 70, u); camera.updateProjectionMatrix(); }, STU);
// 4) Haut: Kamera taucht von oben auf die Schnittfläche, Nadel hämmert
shot(T.s4, T.s5, (lt, t, d) => { if (t < T.nah) camSpline(t - T.s4, T.nah - T.s4, [SV(0.2, 5, 2.5), SV(0.4, 1.6, 4.8)], [SV(0, 0, 0), SV(0, -0.8, 0)], ease.out, 60, 52); else camSpline(t - T.nah, T.s5 - T.nah, [SV(1.9, 0.4, 4.4), SV(1.1, -0.3, 3.6)], [SV(0, -0.6, 0), SV(0, -0.9, 0)], ease.sine, 52, 46);
  if (t > T.k3000) camSign(SIGNS.k3000, 0, 0.3, 0.7, (t - T.k3000) / 0.3); hand(t, 0.01); }, SKO);
// 5) Oberhaut: seitlich über die Zellschichten
shot(T.s5, T.s6, (lt, t, d) => { camSpline(lt, d, [SV(-3.2, 0.5, 2.6), SV(-1.6, 0.0, 2.2)], [SV(-1.6, -0.45, 0), SV(0, -0.5, 0)], ease.sine, 50, 46); if (t > T.oberste) camSign(SIGNS.ober, 0, 0.3, 0.5, (t - T.oberste) / 0.3); }, SKO);
// 6) Lederhaut: runterfahren, Nadel tief
shot(T.s6, T.s7, (lt, t, d) => { camSpline(lt, d, [SV(1.8, -0.2, 3.6), SV(0.8, -1.6, 3.4)], [SV(0, -0.8, 0), SV(0, -1.6, 0)], ease.io, 50, 50); if (t > T.leder && t < T.gleich) camSign(SIGNS.leder, 0, 0.3, 0.8, (t - T.leder) / 0.3); if (t > T.gleich) shakeCam(t, 0.008); }, SKO);
// 7) Wunde: rotes Pulsieren, Fresszellen rollen an (Totale)
shot(T.s7, T.s8, (lt, t, d) => { camSpline(lt, d, [SV(0, -0.6, 7.2), SV(0.4, -1.0, 5.6)], [SV(0, -1.4, 0)], ease.sine, 52, 48); if (t > T.fress) camSign(SIGNS.fress, 0, 0.3, 0.6, (t - T.fress) / 0.3); }, SKO);
// 8) Schlucken: Nah an einer Fresszelle
shot(T.s8, T.s9, (lt, t, d) => { const m = MACS[1].position.clone().add(SK.position); camSpline(lt, d, [m.clone().add(V(1.4, 0.4, 2.0)), m.clone().add(V(0.6, 0.2, 1.4))], [m.clone().add(V(-0.2, 0, 0))], ease.out, 48, 42); }, SKO);
// 9) Aufgegeben: Orbit um die vollgefressenen Zellen
shot(T.s9, T.s10, (lt, t, d) => { const c = SV(0, -1.6, 0.35); const a = -0.6 + ease.io(clamp(lt / d)) * 1.0; camera.position.set(c.x + Math.sin(a) * 3.0, c.y + 0.6, c.z + Math.cos(a) * 3.0); camera.lookAt(c); camera.fov = 48; camera.updateProjectionMatrix(); if (t > T.lost) camSign(SIGNS.lost, 0, 0.3, 0.42, (t - T.lost) / 0.3); }, SKO);
// 10) Lymphe: Fahrt das Gefäß entlang zum Knoten
shot(T.s10, T.s11, (lt, t, d) => { camSpline(lt, d, [SV(-1.5, -2.6, 2.6), SV(2.2, -3.0, 2.8), SV(4.2, -3.2, 3.0)], [SV(-0.5, -3.5, 0), SV(3, -3.5, 0), SV(5.1, -3.55, 0)], ease.io, 52, 46); if (t > T.lymph) camSign(SIGNS.lymph, 0, 0.3, 0.62, (t - T.lymph) / 0.3); }, SKO);
// 11) Was ist drin: Farbkörner in Farbe, Rot glüht
shot(T.s11, T.s12, (lt, t, d) => { camSpline(lt, d, [SV(-1.2, -0.9, 2.6), SV(0.6, -1.2, 1.9)], [SV(0, -1.5, 0.1)], ease.sine, 46, 40); if (t > T.allergie) camSign(SIGNS.rot, 0, 0.3, 0.86, (t - T.allergie) / 0.3); }, SKO);
// 12) EU: Regal mit Farben, Flaschen verschwinden
shot(T.s12, T.s13, (lt, t, d) => { camSpline(lt, d, [V(1.6, 1.7, -1.6), V(2.2, 1.6, -2.4)], [V(2.6, 1.5, -3.7)], ease.out, 50, 44); if (t > T.eu) camSign(SIGNS.eu, 0, 0.3, 0.9, (t - T.eu) / 0.3); }, STU);
// 13) Nachteile: Entzündung, dann Laser zerschießt Farbe
shot(T.s13, T.s14, (lt, t, d) => { camSpline(lt, d, [SV(-1.4, 0.4, 3.6), SV(0.9, -0.6, 3.0)], [SV(0, -1.4, 0)], ease.sine, 50, 46); if (t > T.laser) { LASERB.visible = true; LASERB.position.copy(SV(0, -1.5, 0.2)); LASERB.quaternion.identity(); LASERB.scale.set(14, 5, 14); camSign(SIGNS.laser, 0, 0.3, 0.86, (t - T.laser) / 0.3); shakeCam(t, 0.006); } }, SKO);
// 14) Kony: „Was steht auf meiner Stirn?“
shot(T.s14, T.s15, (lt, t, d) => { const h = headW(KONY); camSpline(lt, d, [h.clone().add(V(-2.61, 2.03, 2.03)), h.clone().add(V(-1.89, 1.74, 1.59))], [h.clone().add(V(0.00, 0.36, 0.00))], ease.out, 46, 42); }, STU);
// 15) Amina lacht, Push-in auf die Stirn: SUCUK
shot(T.s15, T.s16, (lt, t, d) => { if (t < T.sucuk) { const h = headW(AMINA); camSpline(t - T.s15, T.sucuk - T.s15, [h.clone().add(V(-2.4, 0.5, -1.4)), h.clone().add(V(-2.0, 0.4, -1.1))], [h.clone().add(V(0, -0.15, 0))], ease.out, 48, 44); }
  else { const F = FORE(), n = FOREN(); camSpline(t - T.sucuk, T.s16 - T.sucuk, [F.clone().addScaledVector(n, 1.9).add(V(0.15, 0, 0)), F.clone().addScaledVector(n, 1.3)], [F], ease.out, 40, 36); } }, STU);
// 16) Kony flippt aus: Froschperspektive
shot(T.s16, T.s17, (lt, t, d) => { const h = headW(KONY); camSpline(lt, d, [h.clone().add(V(-2.75, 0.51, 1.45)), h.clone().add(V(-2.17, 0.43, 1.16))], [h.clone().add(V(0.00, 0.36, 0.00))], ease.out, 54, 50); shakeCam(t, 0.008); }, STU);
// 17) Kommentarfrage: Push-in Gesicht (Tattoo sichtbar)
shot(T.s17, T.s18, (lt, t, d) => { const h = headW(KONY); camSpline(lt, d, [h.clone().add(V(-0.9, 1.75, 1.9)), h.clone().add(V(-0.6, 1.45, 1.45))], [h.clone().add(V(0, 0.25, 0))], ease.out, 44, 40); }, STU);
// 18) Loop: Weglasern – zurück zur Hook-Einstellung
shot(T.s18, T.s19, (lt, t, d) => { const F = FORE(); camSpline(lt, d, [F.clone().add(V(-1.2, 1.3, 1.6)), F.clone().add(V(-0.8, 1.0, 1.1))], [F], ease.sine, 46, 40); }, STU);
// 19) Outro: raus durch die Tür
shot(T.s19, T.ende + 1, (lt, t, d) => camSpline(lt, d, [V(0.3, 1.8, 1.4), V(0, 1.9, 4.4), V(0, 2.6, 10)], [V(0, 1.4, -1.2), V(0, 1.6, -1), V(0, 2.4, 0)], ease.io, 48, 54), STU);
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.12; g.warm.value = 0.05; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.42;
  Object.values(SIGNS).forEach((x) => (x.visible = false));
  cast(t); fx(t);
  const sk = SKIN(t);
  ZONE.background.set(sk ? "#3a1220" : "#120e18"); ZONE.fog.color.set(sk ? "#5a1a2a" : "#1a1420"); ZONE.fog.density = sk ? 0.03 : 0.012;
  sunAt(s.sunP[0], s.sunP[1], s.sunP[2], s.r); sun.intensity = sk ? 2.4 : 1.2; sun.color.set(sk ? "#fff0f0" : "#fff0e0"); hemi.intensity = sk ? 1.1 : 0.7; hemi.color.set(sk ? "#ffd8e0" : "#ffe8f0");
  [pinkL, cyanL, ringL, streetL].forEach((l) => (l.visible = !sk));
  s.f(lt, t, d);
  { const w = 1 - ease.out(clamp(lt / 0.5)); camera.fov += w * 10; camera.rotateZ(Math.sin(t * 0.7) * 0.012 + w * 0.03 * (S.indexOf(s) % 2 ? 1 : -1)); camera.updateProjectionMatrix(); }
  if (window.CAMOVR) { const o = window.CAMOVR; camera.position.set(...o.p); camera.up.set(0, 1, 0); camera.lookAt(...o.l); camera.fov = o.f || 50; camera.updateProjectionMatrix(); }
  camFill.intensity = s.fill; camFill.position.copy(camera.position).add(V(0, 0.4, 0));
  if (IN(T.s3, T.s4, t)) { const u = smooth(T.s4 - 0.35, T.s4, t); g.flash.value = u; g.flashCol.value.set("#ffd0d8"); }
  if (IN(T.s4, T.s4 + 0.3, t)) { g.flash.value = 1 - (t - T.s4) / 0.3; g.flashCol.value.set("#ffd0d8"); }
  if (IN(T.laser, T.laser + 0.25, t)) { g.flash.value = 0.5 * (1 - (t - T.laser) / 0.25); g.flashCol.value.set("#c8ffd0"); }
  if (IN(T.sucuk, T.sucuk + 0.2, t)) { g.flash.value = 0.4 * (1 - (t - T.sucuk) / 0.2); g.flashCol.value.set("#ffffff"); }
  camera.near = 0.02; camera.far = 600; camera.updateProjectionMatrix();
  bloom.strength = sk ? 0.25 : 0.4; bloom.threshold = 0.85;
  rpass.scene = ZONE; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
window.DBGPOS = () => { const r = (v) => [v.x, v.y, v.z].map((x) => +x.toFixed(2)); return { kh: r(headW(KONY)), ah: r(headW(AMINA)), fore: r(FORE()), n: r(FOREN()), mach: r(MACH.position), hand: r(AMINA.arms[0].localToWorld(V(0, -1.0, 0.05))) }; };
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(ZONE, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
