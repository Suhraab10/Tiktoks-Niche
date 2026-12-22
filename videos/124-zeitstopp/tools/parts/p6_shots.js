// =====================================================================
// Video 124 „Zeit stoppen“ – Figuren, Effekte, Kamera (reine Funktion von t)
// Klasse: Tafel bei z −5, du sitzt Reihe 4 (x 1.45, z 3.2), Marie Reihe 2 (x 1.45, z 0), Pausenverkauf im Flur bei x ≈ 19.
// =====================================================================
const ALL = [DU, NB, LEHRER, MARIE, VERK, ...EXTRA];
function show(c) { c.root.visible = true; resetPose(c); c.neck.scale.setScalar(c.o.headScale || 1.32); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); c.closed = 0; c.talk = 0; c.expr = "neutral"; c.phone.visible = false; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const IN = (a, b, t) => t >= a && t < b;
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
function aimArm(c, i, P) { c.root.updateMatrixWorld(true); const S = c.arms[i].getWorldPosition(V(0, 0, 0)); const d = P.clone().sub(S); const q = c.root.getWorldQuaternion(new THREE.Quaternion()).invert(); d.applyQuaternion(q).normalize(); c.arms[i].quaternion.setFromUnitVectors(V(0, -1, 0), d); }
const speaking = (who, t) => TALK.some((w) => w.who === who && t >= w.s && t <= w.e + 0.05);
// Zeit: eingefroren zwischen Schnipp (s4) und Schnipp zurück; im Loop (s25 „und er auch“) friert es wieder ein
const FR = (t) => IN(T.schnipp, T.schnipp2, t) || t >= T.erauch;
const TF = (t) => (IN(T.schnipp, T.schnipp2, t) ? T.schnipp : t >= T.erauch ? T.erauch : t - (t >= T.schnipp2 ? T.schnipp2 - T.schnipp : 0));   // Welt-Uhr der Eingefrorenen
const PI = Math.PI;
// Sitzen: Hüfte auf dem Stuhl (Sitzfläche 0.5), Beine nach vorne unter den Tisch
function sit(c, x, z, yaw = PI) { show(c); c.root.position.set(x, 0.5 - 0.8 * c.sc, z); c.root.rotation.y = yaw; c.legs.forEach((l, i) => (l.rotation.x = -1.42 + (i ? 0.06 : 0))); return c; }
const seatZ = (r) => ROWS[r] + 0.58;
const tipOn = (x, z) => V(x, 0.81, z);
function write(c, t, x, z, k = 1) { const P = tipOn(x + Math.sin(t * 9) * 0.05 * k, z + Math.sin(t * 5.3) * 0.03 * k); aimArm(c, 1, P); c.arms[0].rotation.set(-1.05, 0, 0.35); c.neck.rotation.x = 0.45; return P; }
const CLASS = [[0, -2.55, 0], [1, -1.45, 1], [2, 2.55, 1], [3, -2.55, 2], [4, 1.45, 0], [5, -1.45, 3]];   // [Extra, x, Reihe]
function walkTo(c, t, t0, t1, pts, base = 0) { const u = clamp((t - t0) / (t1 - t0)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const p = P.getPoint(ease.io(u)), tg = P.getTangent(Math.min(0.999, ease.io(u) + 0.001));
  show(c); c.root.position.set(p.x, base, p.z); c.root.rotation.y = Math.atan2(tg.x, tg.z); if (u > 0 && u < 1) walkPose(c, t * 11, 1); return u; }
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); NOTE.visible = false; PEN.visible = false;
  const tf = TF(t), fr = FR(t), kiosk = IN(T.s14, T.s19, t);
  // ---------- Klasse ----------
  if (!kiosk) {
    CLASS.forEach(([i, x, r]) => { const c = sit(EXTRA[i], x, seatZ(r)); write(c, tf + i, x - 0.05, ROWS[r] + 0.1, 0.6); if (i === 2 && tf < T.schnipp) c.neck.rotation.y = 0.3; });
    // Papierflieger-Werfer (Extra 3) hat den Arm oben
    EXTRA[3].arms[1].rotation.set(-2.6, 0, -0.2); EXTRA[3].neck.rotation.set(0, 0.2, 0); EXTRA[3].expr = "smile";
    // Lehrer an der Tafel: hebt Kreide, holt Luft zum Niesen, niest erst nach dem Zurückschnippen
    { const L = at(LEHRER, -0.6, 0, -3.9, 0.15); const pre = smooth(T.s3, T.schnipp, tf); const sneeze = T.niest; L.arms[1].rotation.set(-2.2 + pre * 0.5, 0, -0.3); L.arms[0].rotation.set(-0.4 - pre * 1.0, 0, 0.4);
      L.neck.rotation.x = -0.35 * pre; L.expr = pre > 0.3 ? "squint" : "neutral"; L.closed = pre * 0.8;
      if (tf < T.s1) { L.expr = "angry"; L.neck.rotation.set(0.1, 0.25, 0); }
      if (t >= sneeze && !fr) { const k = clamp((t - sneeze) / 0.35); L.neck.rotation.x = -0.35 + 0.9 * Math.sin(Math.PI * k); L.expr = k < 1 ? "shock" : "neutral"; L.closed = k < 1 ? 1 : 0; } }
    // Marie: eingefroren mitten im Lachen; am Ende dreht sie sich um und lächelt
    { const m = sit(MARIE, 1.45, seatZ(1)); m.expr = "laugh"; m.neck.rotation.set(0.05, 0.55, 0); m.arms[0].rotation.set(-1.0, 0, 0.3); m.arms[1].rotation.set(-1.3, 0, -0.2);
      if (fr) m.expr = "laugh";
      if (t >= T.s20 && !fr) { m.expr = "neutral"; const f = smooth(T.findet, T.findet + 0.5, t), d = smooth(T.dreht, T.dreht + 0.6, t); m.arms[1].rotation.set(-1.3 - 0.4 * f, 0, -0.2); m.neck.rotation.set(0.4 * f * (1 - d), 0.55 * (1 - d) + 2.2 * d, 0); m.root.rotation.y = PI + 0.9 * d; if (t > T.laechelt) m.expr = "smile"; }
      if (t >= T.s21 && !fr) { m.root.rotation.y = PI + 0.9; m.neck.rotation.set(0, 2.2, 0); m.expr = "smile"; } }
    // Sitznachbar (Piç): schreibt, grinst – im Freeze „eingefroren“ (er spielt nur), am Ende beugt er sich rüber
    { const n = sit(NB, 2.55, seatZ(3)); write(n, tf + 0.7, 2.5, 2.62, 1); n.expr = "smile";
      if (IN(T.s1, T.s3, t)) { n.neck.rotation.set(0.35, -0.3, 0); n.expr = "smile"; }
      if (t >= T.s21 && t < T.erauch) { const l = smooth(T.s21, T.fluestert, t); n.arms.forEach((a, i) => a.rotation.set(-0.6, 0, i ? -0.2 : 0.2)); n.root.rotation.z = 0.35 * l; n.root.position.x -= 0.18 * l; n.neck.rotation.set(0, -0.9 * l, 0.2 * l); n.expr = t > T.nie ? "smile" : "squint"; }
      if (t >= T.s25) { n.arms[1].rotation.set(-2.5, 0, -0.3); n.neck.rotation.set(0, -0.6, 0); n.expr = "smile"; } }
    // Du
    const d = DU; const home = [1.45, seatZ(3)];
    if (t < T.s11 || IN(T.s19, 1e9, t)) {
      sit(d, ...home); const P = write(d, t, 1.4, 2.62, t < T.s3 ? 0.3 : 1); d.expr = t < T.s4 ? "fear" : "neutral";
      if (IN(T.s2, T.s3, t)) { d.expr = "fear"; d.arms.forEach((a, i) => a.rotation.set(-2.7 + Math.sin(t * 9 + i) * 0.15, 0, i ? -0.5 : 0.5)); d.neck.rotation.x = 0.1; }
      if (IN(T.s3, T.s4, t)) { d.expr = "squint"; d.arms[1].rotation.set(-1.9, 0, -0.6); d.neck.rotation.set(0.1, 0, 0); }
      if (IN(T.s4, T.s5, t)) { d.expr = "smile"; d.arms[1].rotation.set(-2.2 + (t < T.stille ? 0.3 * Math.sin(Math.PI * clamp((t - T.s4) / 0.4)) : 0), 0, -0.6); d.neck.rotation.set(0.05, 0.4, 0); }
      if (IN(T.s5, T.s6, t)) { d.expr = "shock"; d.neck.rotation.set(-0.1, -0.2, 0); d.arms[1].rotation.set(-0.3, 0, -0.1); }
      if (IN(T.s6, T.s7, t)) { d.expr = "smile"; d.phone.visible = true; d.arms[1].rotation.set(-1.6, 0, -0.2); d.phone.rotation.set(-1.6, 0, 0); d.neck.rotation.x = 0.4; }
      if (IN(T.s7, T.s9, t)) { PEN.visible = true; PEN.position.copy(P).add(V(0, 0.08, 0)); PEN.rotation.set(0.4, 0, 0.3); d.expr = t < T.s8 ? "squint" : "smile"; if (t >= T.s8) { d.arms[1].rotation.set(-2.5, 0, -0.4); d.neck.rotation.x = -0.1; PEN.visible = false; } }
      if (IN(T.s9, T.s11, t)) { d.expr = "smile"; d.neck.rotation.set(-0.05, 0, 0); d.arms.forEach((a) => a.rotation.set(-0.5, 0, 0)); }
      if (IN(T.s19, T.s20, t)) { d.expr = "smile"; d.arms[1].rotation.set(-2.2, 0, -0.6); }
      if (IN(T.s20, T.s21, t)) { d.expr = t > T.laechelt ? "smile" : "neutral"; d.neck.rotation.set(-0.05, 0, 0); d.arms.forEach((a) => a.rotation.set(-0.6, 0, 0)); }
      if (IN(T.s21, T.s25, t)) { d.expr = t > T.nette ? "shock" : "smile"; d.neck.rotation.set(0, t > T.nette ? 0.9 : 0.2, 0); d.arms.forEach((a, i) => a.rotation.set(-0.6, 0, 0)); }
      if (t >= T.s25) { d.expr = "smile"; d.arms[1].rotation.set(-2.3, 0, -0.6); d.neck.rotation.set(0, 0.2, 0); }
      if (t >= T.s20 && t < T.s25) { d.root.position.y -= 0; }
    } else if (IN(T.s11, T.s14, t)) {
      // zu Marie: aufstehen, Gang (x 0.45) nach vorn, neben ihr stehen bleiben
      const u = walkTo(d, t, T.s11, T.naeher - 0.1, [V(1.45, 0, 3.5), V(0.45, 0, 3.0), V(0.45, 0, 0.6), V(0.55, 0, 0.0)]);
      if (u >= 1) { d.root.rotation.y = PI / 2; const lean = t < T.s12 ? smooth(T.naeher, T.stoppst, t) * 0.3 : (1 - smooth(T.s12, T.s12 + 0.6, t)) * 0.3; d.root.rotation.x = lean; d.expr = t < T.stoppst ? "smile" : "shock";
        if (IN(T.s12, T.s13, t)) { d.expr = "angry"; d.neck.rotation.y = Math.sin(t * 9) * 0.35 * (t < T.s12 + 1.2 ? 1 : 0); d.root.position.x = 0.45; }
        if (IN(T.s13, T.s14, t)) { d.root.position.x = 0.45; d.root.rotation.y = PI / 2 + 0.6; d.expr = "smile"; const ins = smooth(T.zettel, T.zettel + 0.8, t); const P = CASE.position.clone().add(V(0, 0.12 + 0.2 * (1 - ins), 0)); aimArm(d, 1, P); NOTE.visible = true; NOTE.position.copy(P); NOTE.rotation.set(0, 0.2, 0.3 * (1 - ins)); } } }
  } else {
    // ---------- Pausenverkauf ----------
    [6, 7, 8].forEach((i, k) => { const c = at(EXTRA[i], 15.6 + k * 1.1, 0, 3.4, PI / 2); c.expr = ["neutral", "smile", "squint"][k]; if (k === 1) { c.phone.visible = true; c.arms[1].rotation.set(-1.5, 0, -0.2); c.neck.rotation.x = 0.4; } if (k === 2) c.arms[1].rotation.set(-1.9, 0, -0.1); });
    const v = at(VERK, 20.45, 0, 3.4, -PI / 2); v.expr = "smile"; v.arms[1].rotation.set(-1.4, 0, -0.2); v.arms[0].rotation.set(-0.8, 0, 0.3);
    const d = DU;
    if (t < T.donuts) { const u = walkTo(d, t, T.s14, T.donuts - 0.2, [V(5.6, 0, 2.7), V(10, 0, 2.0), V(16, 0, 1.9), V(18.95, 0, 2.2)]); d.expr = "smile"; }
    else { at(d, 18.95, 0, 2.2, t < T.s16 ? 0.9 : PI / 2); d.expr = "smile";
      if (t < T.s16) { const k = Math.floor((t - T.donuts) * 2.2); d.arms[1].rotation.set(-1.3 - 0.8 * Math.abs(Math.sin(t * 4.4)), 0, -0.3); d.talk = 0.2 + Math.abs(Math.sin(t * 13)) * 0.4; d.expr = k % 2 ? "laugh" : "smile"; }
      if (IN(T.s16, T.s17, t)) { const k = smooth(T.knacken, T.knacken + 0.25, t); d.neck.rotation.set(0, -1.1 * k, 0); d.expr = t > T.knacken ? "fear" : "smile"; }
      if (IN(T.s17, T.s18, t)) { const k = smooth(T.drehst, T.drehst + 0.5, t); d.root.rotation.y = PI / 2 + PI * k; d.expr = "fear"; }
      if (IN(T.s18, T.s19, t)) { d.root.rotation.y = PI / 2; const g = smooth(T.geld, T.geld + 0.6, t); d.arms[0].rotation.set(-1.2 - 0.3 * g, 0, 0.2); d.expr = "smile"; d.root.position.y = 0; } }
    // der Sitznachbar späht kurz um die Ecke an der Klassentür („Knacken“), weg bevor du dich umdrehst
    if (IN(T.knacken - 0.3, T.drehst + 0.15, t)) { const n = at(NB, 5.75, 0, 2.05, PI / 2); n.root.rotation.z = -0.25; n.expr = "smile"; }
  }
  // Mund + Gesichter (eingefrorene Figuren mit Welt-Uhr → kein Blinzeln)
  if (speaking("B", t)) NB.talk = 0.15 + Math.abs(Math.sin(t * 12)) * 0.35;
  ALL.forEach((c) => { c.blob.visible = c.root.visible; c.blob.position.set(c.root.position.x, 0.006, c.root.position.z); c.blob.scale.setScalar(c.sc * 1.3); if (c.root.visible) faceUpdate(c, c === DU || c === NB ? t : tf); });
}
function fx(t) {
  const tf = TF(t), fr = FR(t), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  // Uhr: 8:15 + Zeit, Sekundenzeiger steht im Freeze
  { const s = 15 * 60 + 8 * 3600 + tf * 6; const U = CLOCK.userData; U.s.rotation.z = -(s % 60) / 60 * Math.PI * 2; U.m.rotation.z = -(s / 60 % 60) / 60 * Math.PI * 2; U.h.rotation.z = -(s / 3600 % 12) / 12 * Math.PI * 2; }
  // Testblatt füllt sich
  paperDraw(smooth(T.loesung, T.fertig, t));
  // Kreide: fällt dem Lehrer kurz vor dem Schnipp aus der Hand, hängt in der Luft, fällt danach zu Boden
  { const t0 = T.schnipp - 0.28, u = Math.max(0, tf - t0); const y = Math.max(0.02, 1.55 - 4.9 * u * u); CHALK.position.set(-0.2 + u * 0.3, y, -3.55 + u * 0.4); CHALK.rotation.set(u * 9, u * 5, 0); CHALK.visible = tf > t0 - 0.01 || t < T.s3; if (t < T.schnipp - 0.28) CHALK.position.set(-0.32, 1.55, -3.55); }
  // Fliege kreist um Maries Kopf
  { const a = tf * 7; FLY.position.set(1.45 + Math.cos(a) * 0.45, 1.55 + Math.sin(tf * 3) * 0.12, seatZ(1) - 0.1 + Math.sin(a) * 0.45); FLY.rotation.y = -a; FLY.children.slice(1).forEach((w, i) => (w.rotation.z = (i ? -1 : 1) * (0.4 + (fr ? 0 : Math.sin(t * 90) * 0.5)))); }
  // Papierflieger quer durch die Klasse
  { const u = ((tf - 2) * 0.22) % 1.4; PLANE.visible = u > 0 && u < 1; PLANE.position.set(lerp(-2.6, 3.8, u), 2.0 + Math.sin(u * 3.1) * 0.5, lerp(2.0, -2.2, u)); PLANE.rotation.set(0, Math.atan2(6.4, -4.2), Math.sin(u * 6) * 0.3); }
  // Nies-Tröpfchen: erst nach dem Zurückschnippen
  { const u = t - T.niest; for (let i = 0; i < 40; i++) { const r = mulberry32(i + 3), a = (r() - 0.5) * 1.2, b = (r() - 0.3) * 0.6, sp = 2 + r() * 3; const on = u > 0 && u < 1.2 && !FR(t);
      m4.compose(V(-0.55 + Math.sin(a) * sp * u, 2.05 + b * sp * u - 2 * u * u, -3.6 + Math.cos(a) * sp * u), q, V(on ? 0.012 : 0, on ? 0.012 : 0, on ? 0.012 : 0)); DROPS.setMatrixAt(i, m4); } DROPS.instanceMatrix.needsUpdate = true; }
  // Staub im Sonnenlicht: schwebt, steht im Freeze
  { const r = mulberry32(31); for (let i = 0; i < 160; i++) { const p = V(-4.5 + r() * 9, 0.4 + r() * 2.8, -4.5 + r() * 9); p.x += Math.sin(tf * 0.4 + i) * 0.15; p.y += Math.sin(tf * 0.3 + i * 2) * 0.1; const s = (fr ? 0.012 : 0.008); m4.compose(p, q, V(s, s, s)); DUSTP.setMatrixAt(i, m4); } DUSTP.instanceMatrix.needsUpdate = true; DUSTP.material.opacity = fr ? 0.9 : 0.5; }
  // Donuts: fliegen nacheinander zu dir
  DON.forEach((g, i) => { g.position.copy(g.userData.home); g.rotation.set(0, i, 0); g.visible = true; if (IN(T.donuts, T.s16, t) || t >= T.s16) { const k = (t - T.donuts) * 2.2 - i * 0.9; if (i < 12 && k > 0) { if (k >= 1) g.visible = false; else { const m = headW(DU).add(V(0.1, -0.15, 0)); g.position.lerp(m, ease.io(k)); g.position.y += Math.sin(Math.PI * k) * 0.3; g.rotation.x = k * 6; } } } });
  COINS.forEach((c, i) => (c.visible = t > T.geld + 0.3 + i * 0.08 && IN(T.s18, T.s19 + 99, t)));
}
// =====================================================================
// Shots
// =====================================================================
const S = []; const shot = (s, e, f, o = {}) => S.push({ s, e, f, sunP: o.sun || [0, 0, 0], fill: o.fill ?? 0.8, r: o.r || 8 });
const CL = { sun: [0, 0, 0], fill: 0.9, r: 7 }, KI = { sun: [17, 0, 3], fill: 0.4, r: 6 };
const LK = (x, y, z) => V(x, y, z);
function orbit(lt, d, c, az0, az1, D0, D1, el = 0.3, fov = 50) { const u = ease.io(clamp(lt / d)), a = lerp(az0, az1, u), D = lerp(D0, D1, ease.out(clamp(lt / d)));
  camera.position.set(c.x + Math.sin(a) * D * Math.cos(el), c.y + Math.sin(el) * D, c.z + Math.cos(a) * D * Math.cos(el)); camera.up.set(0, 1, 0); camera.lookAt(c); camera.fov = fov; camera.updateProjectionMatrix(); }
const DUC = () => LK(1.45, 1.05, 3.1), MAC = () => LK(1.1, 1.0, 0.0), NBC = () => LK(2.0, 1.05, 3.1);
const sg = (k, t, t0, ny = 0.62, f = 0.6) => { if (t > t0) camSign(SIGNS[k], 0, ny, f, (t - t0) / 0.3); };
// 0) Hook: schneller Flug über die Klasse auf dich herunter
shot(0, T.s1, (lt, t, d) => { camSpline(lt, d, [LK(-3.5, 3.2, -3.5), LK(-0.6, 2.6, -0.2), LK(0.2, 2.0, 1.2)], [LK(0, 1.2, 0), LK(1.45, 1.0, 2.8), DUC()], ease.io, 62, 52); hand(t, 0.006); }, CL);
// 1) Uhr → Lehrer → Nachbar: seitlicher Dolly die Reihe entlang (Nachbar + du komplett im Bild)
shot(T.s1, T.s2, (lt, t, d) => { if (t < T.seite - 0.2) camSpline(t - T.s1, T.seite - 0.2 - T.s1, [LK(3.2, 2.6, -1.4), LK(1.6, 2.2, -1.2)], [LK(3.9, 2.9, -4.9), LK(-0.6, 1.5, -3.9)], ease.io, 44, 50);
  else orbit(t - T.seite + 0.2, T.s2 - T.seite + 0.2, NBC(), PI - 0.75, PI - 0.5, 3.2, 2.9, 0.3, 50); sg("x3", t, 1e9); }, CL);
// 2) Krise: Froschperspektive von vorn, Wackelkamera
shot(T.s2, T.s3, (lt, t, d) => { orbit(lt, d, DUC(), PI - 0.45, PI - 0.25, 2.7, 2.4, 0.16, 56); shakeCam(t, 0.01); sg("crash", t, T.krise); }, CL);
// 3) Frage (Banner): Kamera fliegt hoch über die Klasse
shot(T.s3, T.s4, (lt, t, d) => camSpline(lt, d, [LK(1.0, 2.6, 4.6), LK(0.5, 3.4, 3.5)], [DUC(), LK(0.3, 0.8, 0)], ease.io, 52, 60), CL);
// 4) Schnipp: Nah-Totale auf dich (Kopf bis Stuhl), Ruck + Freeze
shot(T.s4, T.s5, (lt, t, d) => { orbit(lt, d, DUC(), PI + 0.55, PI + 0.3, 2.8, 2.5, 0.3, 50); if (t > T.schnipp && t < T.schnipp + 0.25) shakeCam(t, 0.02); sg("stop", t, T.friert); }, CL);
// 5) Kreide in der Luft, Lehrer im Niesen – langsamer Orbit (Freeze-Kamerafahrt)
shot(T.s5, T.s6, (lt, t, d) => { if (t < T.niesen) camSpline(t - T.s5, T.niesen - T.s5, [LK(1.4, 1.3, -1.8), LK(0.6, 1.4, -2.4)], [LK(-0.2, 1.4, -3.5)], ease.out, 42, 46); else orbit(t - T.niesen, T.s6 - T.niesen, LK(-0.5, 1.4, -3.8), 0.6, -0.4, 3.4, 3.2, 0.12, 52);
  if (t > T.gleich) { camSpline(t - T.gleich, T.s6 - T.gleich, [LK(3.6, 1.6, 1.2), LK(3.4, 1.5, 2.4)], [NBC(), NBC()], ease.out, 46, 40); } }, CL);
// 6) Handy: über die Schulter auf Tisch + Handy
shot(T.s6, T.s7, (lt, t, d) => { camSpline(lt, d, [LK(-0.6, 2.0, 1.2), LK(-0.4, 1.95, 1.4)], [LK(1.45, 1.0, 2.9)], ease.sine, 50, 46); sg("x3", t, T.loesung, 0.6, 0.45); }, CL);
// 7) Maschine: Draufsicht aufs Blatt (Blatt + Hände), dreht sich
shot(T.s7, T.s8, (lt, t, d) => { const c = LK(1.42, 0.8, 2.75); const a = lerp(-0.3, 0.5, ease.io(clamp(lt / d))); camera.position.set(c.x + Math.sin(a) * 0.8, 2.05, c.z - 1.85 + Math.cos(a) * 0.1); camera.up.set(0, 1, 0); camera.lookAt(c); camera.fov = 48; camera.updateProjectionMatrix(); }, CL);
// 8) Fertig: die ganze Klasse steht still (Totale von vorne, Tafel-Ecke)
shot(T.s8, T.s9, (lt, t, d) => { camSpline(lt, d, [LK(3.8, 2.9, -4.4), LK(3.2, 2.6, -3.8)], [LK(0.3, 0.9, 1.5)], ease.sine, 60, 56); sg("sek", t, T.sekunde, 0.62, 0.62); }, CL);
// 9) Marie: über deine Schulter zwei Reihen nach vorn, dann auf sie
shot(T.s9, T.s10, (lt, t, d) => { camSpline(lt, d, [LK(2.0, 2.4, 4.4), LK(0.2, 2.7, 1.4), LK(-0.3, 2.2, -2.4)], [MAC(), MAC()], ease.io, 50, 56); sg("marie", t, T.marie, 0.62, 0.5); }, CL);
// 10) Vierte Wand: Kamera direkt vor dir, dann Schwenk auf Marie
shot(T.s10, T.s11, (lt, t, d) => { if (t < T.schwarm) { orbit(t - T.s10, T.schwarm - T.s10, DUC(), PI - 0.05, PI + 0.05, 2.4, 2.2, 0.25, 48); } else camSpline(t - T.schwarm, T.s11 - T.schwarm, [LK(1.45, 1.7, 1.0), LK(0.3, 1.6, 1.5)], [DUC(), MAC()], ease.io, 48, 44); }, CL);
// 11) Näher … noch näher: Seitenprofil, Kamera schiebt mit
shot(T.s11, T.s12, (lt, t, d) => orbit(lt, d, LK(0.9, 1.0, 0.3), PI - 0.75, PI - 0.4, 3.0, 2.7, 0.45, 50), CL);
// 12) Nein: Gegenschuss von vorn (beide ganz im Bild)
shot(T.s12, T.s13, (lt, t, d) => orbit(lt, d, LK(0.9, 1.0, 0.0), -2.6, -2.85, 3.3, 3.0, 0.2, 48), CL);
// 13) Zettel ins Mäppchen: Detail von oben, Zettel-Karte
shot(T.s13, T.s14, (lt, t, d) => { camSpline(lt, d, [LK(0.4, 1.8, -2.0), LK(0.6, 1.7, -1.8)], [LK(0.9, 0.95, -0.4)], ease.sine, 50, 46); sg("zettel", t, T.zettel + 0.3, 0.62, 0.62); }, CL);
// 14) Pausenverkauf: Fahrt durch den Flur an der eingefrorenen Schlange vorbei
shot(T.s14, T.s15, (lt, t, d) => { camSpline(lt, d, [LK(7.0, 2.4, 4.6), LK(12.5, 1.9, 1.5), LK(16.0, 1.9, 1.4)], [LK(10, 1.0, 2.6), LK(16.5, 1.0, 3.0), LK(19.0, 1.0, 3.0)], ease.io, 58, 50); }, KI);
// 15) Donuts: halbnah auf dich an der Theke, Orbit
shot(T.s15, T.s16, (lt, t, d) => camSpline(lt, d, [LK(17.7, 1.7, 4.8), LK(18.3, 1.6, 4.7)], [LK(19.0, 0.95, 2.4)], ease.sine, 54, 50), KI);
// 16) Knacken: Blick über deine Schulter zurück den Flur entlang – an der Tür späht jemand
shot(T.s16, T.s17, (lt, t, d) => { camSpline(lt, d, [LK(19.7, 1.7, 1.7), LK(19.9, 1.6, 1.8)], [LK(5.8, 1.2, 2.2)], ease.out, 40, 30); if (t > T.knacken) { shakeCam(t, 0.006); sg("knack", t, T.knacken, 0.5, 0.42); } }, KI);
// 17) Umdrehen: Flur leer, nur die Schlange
shot(T.s17, T.s18, (lt, t, d) => camSpline(lt, d, [LK(9.0, 1.8, 2.0), LK(10.0, 1.7, 2.2)], [LK(18.0, 1.0, 2.6)], ease.out, 50, 46), KI);
// 18) Geld: Detail Theke, Münzen
shot(T.s18, T.s19, (lt, t, d) => { camSpline(lt, d, [LK(16.6, 2.0, 1.2), LK(17.0, 1.9, 1.4)], [LK(19.2, 0.9, 2.4)], ease.sine, 52, 48); sg("geld", t, T.geld + 0.4, 0.62, 0.55); }, KI);
// 19) Zurück + Schnipp: Totale Klasse, Zeit läuft
shot(T.s19, T.s20, (lt, t, d) => { orbit(lt, d, DUC(), PI - 0.9, PI - 0.5, 3.4, 3.0, 0.3, 52); if (t > T.schnipp2 && t < T.schnipp2 + 0.25) shakeCam(t, 0.02); }, CL);
// 20) Lehrer niest, Marie findet den Zettel, dreht sich um, lächelt
shot(T.s20, T.s21, (lt, t, d) => { if (t < T.findet) orbit(t - T.s20, T.findet - T.s20, LK(-0.6, 1.3, -3.9), 0.4, 0.2, 3.3, 3.1, 0.15, 50); else camSpline(t - T.findet, T.s21 - T.findet, [LK(0.3, 1.7, -2.9), LK(0.5, 1.8, -3.1)], [MAC(), LK(1.3, 1.0, 1.4)], ease.io, 52, 56); }, CL);
// 21) Alles perfekt … bis der Nachbar sich rüberbeugt: langsamer Push von vorn auf euch beide
shot(T.s21, T.s22, (lt, t, d) => orbit(lt, d, LK(2.0, 1.05, 3.1), -2.45, -2.6, 3.4, 3.0, 0.4, 50), CL);
// 22) Nette Donuts: Gegenschuss über deine Schulter auf den Nachbarn
shot(T.s22, T.s23, (lt, t, d) => orbit(lt, d, NBC(), -2.3, -2.45, 3.6, 3.3, 0.15, 48), CL);
// 23) Er war nie eingefroren: Froschperspektive, Wackeln, rotes Schild
shot(T.s23, T.s24, (lt, t, d) => { orbit(lt, d, NBC(), -2.75, -2.6, 3.4, 3.1, 0.12, 56); shakeCam(t, 0.008); sg("nie", t, T.nie, 0.62, 0.68); }, CL);
// 24) Kommentarfrage: hohe Totale über die ganze Klasse
shot(T.s24, T.s25, (lt, t, d) => camSpline(lt, d, [LK(4.0, 3.1, 4.6), LK(3.2, 3.2, 3.2)], [LK(0.3, 0.8, 0.5)], ease.sine, 60, 58), CL);
// 25) Loop: beide schnippen – Freeze
shot(T.s25, T.s26, (lt, t, d) => { orbit(lt, d, NBC(), -2.5, -2.8, 3.4, 3.0, 0.2, 50); if (t > T.erauch && t < T.erauch + 0.25) shakeCam(t, 0.02); }, CL);
// 26) Outro: raus durch die Tür in den Flur
shot(T.s26, T.ende + 1, (lt, t, d) => camSpline(lt, d, [LK(3.5, 1.9, 2.6), LK(5.6, 1.9, 2.9), LK(9.5, 2.2, 3.2)], [DUC(), LK(1.5, 1.2, 2.6), LK(2.0, 1.4, 2.8)], ease.io, 50, 56), CL);
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.1; g.warm.value = 0.08; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.38;
  Object.values(SIGNS).forEach((x) => (x.visible = false));
  cast(t); fx(t);
  const fr = FR(t), kiosk = IN(T.s14, T.s19, t);
  ZONE.background.set("#bcd8f0"); ZONE.fog.color.set(fr ? "#c8d8f0" : "#efe6d8"); ZONE.fog.density = kiosk ? 0.012 : 0.006;
  sunAt(s.sunP[0], s.sunP[1], s.sunP[2], s.r); sun.intensity = kiosk ? 1.2 : 3.4; hemi.intensity = kiosk ? 0.45 : 0.45; rim.intensity = 1.4;
  s.f(lt, t, d);
  { const w = 1 - ease.out(clamp(lt / 0.45)); camera.fov += w * 10; camera.rotateZ(Math.sin(t * 0.7) * 0.01 + w * 0.03 * (S.indexOf(s) % 2 ? 1 : -1)); camera.updateProjectionMatrix(); }
  if (window.CAMOVR) { const o = window.CAMOVR; camera.position.set(...o.p); camera.up.set(0, 1, 0); camera.lookAt(...o.l); camera.fov = o.f || 50; camera.updateProjectionMatrix(); }
  camFill.intensity = s.fill; camFill.position.copy(camera.position).add(V(0, 0.4, 0));
  // Freeze-Look: entsättigt, kühl, Staub hängt; Schnipp = Lichtwelle
  if (fr) { g.sat.value = 0.5; g.warm.value = -0.45; g.vig.value = 0.55; }
  for (const k of [T.schnipp, T.schnipp2, T.erauch]) if (IN(k, k + 0.3, t)) { g.flash.value = 0.75 * (1 - (t - k) / 0.3); g.flashCol.value.set("#d8ecff"); g.rgb.value = 0.6 * (1 - (t - k) / 0.3); }
  if (IN(T.nie, T.nie + 0.25, t)) { g.flash.value = 0.5 * (1 - (t - T.nie) / 0.25); g.flashCol.value.set("#ff6060"); }
  if (IN(T.knacken, T.knacken + 0.15, t)) { g.flash.value = 0.25; g.flashCol.value.set("#ffffff"); }
  camera.near = 0.02; camera.far = 400; camera.updateProjectionMatrix();
  bloom.strength = 0.3; bloom.threshold = 0.9; renderer.toneMappingExposure = kiosk ? 0.8 : 1.0;
  rpass.scene = ZONE; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
window.DBGPOS = () => { const r = (v) => [v.x, v.y, v.z].map((x) => +x.toFixed(2)); return { du: r(headW(DU)), nb: r(headW(NB)), marie: r(headW(MARIE)), duFeet: r(DU.legs[0].localToWorld(V(0, -0.9, 0))) }; };
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(ZONE, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
