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
// ---------- Cartoon-Animationshelfer: Ausholen, Überschwingen, weiche Übergänge ----------
const backOut = (u) => { const c1 = 1.70158, c3 = c1 + 1; u = clamp(u); return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const sm2 = (a, b, t) => smooth(a, b, t);
function setArm(c, i, x, y, z) { c.arms[i].rotation.set(x, y, z); }
function mixArm(c, i, A, B, u) { c.arms[i].rotation.set(lerp(A[0], B[0], u), lerp(A[1], B[1], u), lerp(A[2], B[2], u)); }
// Schnipsen: Arm hoch (Ausholen), kurz zurück, Flick nach vorn mit Überschwingen, dann sinkt er weich
function snapPose(c, t, ts, rest = [-1.0, 0, -0.1]) { const u = t - ts; if (u < -0.6 || u > 1.3) return false;
  const UP = [-2.05, 0, -0.55], BACK = [-2.35, 0, -0.75], FLICK = [-1.75, 0, -0.35];
  if (u < -0.15) mixArm(c, 1, rest, UP, ease.io(clamp((u + 0.6) / 0.45)));
  else if (u < 0) mixArm(c, 1, UP, BACK, ease.out(clamp((u + 0.15) / 0.15)));
  else if (u < 0.5) mixArm(c, 1, BACK, FLICK, backOut(clamp(u / 0.18)));
  else mixArm(c, 1, FLICK, rest, ease.io(clamp((u - 0.5) / 0.8)));
  const sq = u > 0 && u < 0.35 ? Math.sin(u / 0.35 * PI) : 0; c.root.scale.y *= 1 - 0.05 * sq; c.neck.rotation.x += -0.12 * sq + (u < 0 && u > -0.15 ? 0.08 : 0);
  c.expr = u < 0 ? "squint" : "smile"; return true; }
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); NOTE.visible = false; PEN.visible = false;
  const tf = TF(t), fr = FR(t);
  CLASS.forEach(([i, x, r]) => { const c = sit(EXTRA[i], x, seatZ(r)); write(c, tf + i, x - 0.05, ROWS[r] + 0.1, 0.6); if (i === 2 && tf < T.schnipp) c.neck.rotation.y = 0.3; });
  EXTRA[3].arms[1].rotation.set(-2.6, 0, -0.2); EXTRA[3].neck.rotation.set(0, 0.2, 0); EXTRA[3].expr = "smile";
  // Lehrer: holt Luft zum Niesen (eingefroren), niest nach dem Zurückschnippen
  { const L = at(LEHRER, -0.6, 0, -3.9, 0.15); const pre = smooth(T.s0 + 1.0, T.schnipp, tf); L.arms[1].rotation.set(-2.2 + pre * 0.5, 0, -0.3); L.arms[0].rotation.set(-0.4 - pre * 1.0, 0, 0.4);
    L.neck.rotation.x = -0.35 * pre; L.expr = pre > 0.3 ? "squint" : "angry"; L.closed = pre * 0.8;
    const sneeze = T.schnipp2 + 0.7; if (t >= sneeze && !fr) { const k = clamp((t - sneeze) / 0.4); L.neck.rotation.x = -0.35 + 0.9 * Math.sin(PI * k); L.root.rotation.x = 0.15 * Math.sin(PI * k); L.expr = k < 1 ? "shock" : "neutral"; L.closed = k < 1 ? 1 : 0; } }
  // Marie: eingefroren mitten im Lachen; findet den Zettel, dreht sich weich um, lächelt
  { const m = sit(MARIE, 1.45, seatZ(1)); m.expr = "laugh"; m.neck.rotation.set(0.05, 0.55, 0); m.arms[0].rotation.set(-1.0, 0, 0.3); m.arms[1].rotation.set(-1.3, 0, -0.2);
    if (IN(T.nein, T.s8, t)) m.expr = "laugh";
    if (t >= T.s11 && !fr) { const f = smooth(T.findet - 0.2, T.findet + 0.5, t), d = smooth(T.dreht - 0.1, T.dreht + 0.7, t);
      m.arms[1].rotation.set(-1.3 - 0.45 * f * (1 - d), 0, -0.2); m.neck.rotation.set(0.35 * f * (1 - d), lerp(0.55, 2.2, ease.io(d)), 0); m.root.rotation.y = PI + 0.9 * backOut(d) * (d > 0 ? 1 : 0);
      m.expr = t > T.laechelt ? "smile" : f > 0.5 ? "shock" : "neutral"; m.closed = t > T.laechelt ? 0.35 : 0; }
    if (t >= T.s12 && !fr) { m.root.rotation.y = PI + 0.9; m.neck.rotation.set(0, 2.2, 0); m.expr = "smile"; m.closed = 0.3; } }
  // Sitznachbar: tut eingefroren, aber seine Augen folgen dir (für Zweitgucker), am Ende beugt er sich rüber
  { const n = sit(NB, 2.55, seatZ(3)); write(n, tf + 0.7, 2.5, 2.62, 1); n.expr = "smile";
    if (fr && t < T.s10) { const dp = DU.root.position; n.neck.rotation.y = clamp(Math.atan2(dp.x - 2.55, dp.z - seatZ(3)) - PI, -0.9, 0.9) * smooth(T.s4, T.s5, t); }
    if (t >= T.s12 && t < T.erauch) { const l = backOut(smooth(T.s12 + 0.4, T.fluestert + 0.3, t)); n.arms.forEach((a, i) => a.rotation.set(-0.6, 0, i ? -0.2 : 0.2)); n.root.rotation.z = 0.35 * l; n.root.position.x -= 0.18 * l; n.neck.rotation.set(0, -0.9 * l, 0.2 * l); n.expr = t > T.nie ? "smile" : "squint"; n.closed = t > T.nie ? 0.3 : 0; }
    if (t >= T.s16) { n.arms.forEach((a, i) => a.rotation.set(-0.6, 0, i ? -0.2 : 0.2)); n.neck.rotation.set(0, -0.6, 0); snapPose(n, t, T.erauch, [-0.6, 0, -0.2]); n.expr = "smile"; } }
  // Du
  const d = DU, home = [1.45, seatZ(3)];
  const walking = IN(T.crush, T.s9 + 0.9, t);
  if (!walking) {
    sit(d, ...home); const P = write(d, t, 1.4, 2.62, t < T.s1 ? 0.3 : 1); d.expr = "fear";
    if (t < T.s1) { const dr = smooth(T.nichts - 0.2, T.nichts + 0.3, t); d.neck.rotation.x = 0.45 + 0.25 * dr; d.closed = 0.3 * dr; }
    if (IN(T.s1, T.crush, t)) { d.arms[0].rotation.set(-1.05, 0, 0.35); d.neck.rotation.set(0.1, 0, 0); const lr = smooth(T.steht, T.steht + 0.6, t); d.expr = "smile";
      if (!snapPose(d, t, T.schnipp)) d.arms[1].rotation.set(-1.0, 0, -0.1); d.neck.rotation.y = lr * Math.sin((t - T.steht) * 1.4) * 0.6;
      if (IN(T.loesungen - 0.1, T.crush, t)) { const w = smooth(T.loesungen, T.loesungen + 0.3, t); d.neck.rotation.set(0.4 * w, 0, 0); d.arms[1].rotation.set(-1.0 - 0.8 * Math.sin(PI * clamp((t - T.loesungen - 0.4) / 0.5)), 0, -0.1 - 0.6 * Math.sin(PI * clamp((t - T.loesungen - 0.4) / 0.5))); } }
    if (t >= T.s9 + 0.9 && t < T.s10) { // Turbo-Abschreiben
      const fz = (t - T.s9) * 3; d.arms[1].rotation.x += Math.sin(t * 40) * 0.12; d.neck.rotation.set(0.45 + Math.sin(t * 20) * 0.04, Math.sin(t * 9) * 0.15, 0); d.expr = "squint"; PEN.visible = true; PEN.position.copy(P).add(V(0, 0.08, 0)); PEN.rotation.set(0.4, 0, 0.3 + Math.sin(t * 40) * 0.3);
      if (t > T.fertig) { const up = backOut(smooth(T.fertig, T.fertig + 0.35, t)); d.arms.forEach((a, i) => a.rotation.set(-2.7 * up - 0.5 * (1 - up), 0, i ? -0.4 : 0.4)); d.neck.rotation.set(-0.15, 0, 0); d.expr = "laugh"; PEN.visible = false; } }
    if (IN(T.s10, T.s12, t)) { d.arms[0].rotation.set(-1.05, 0, 0.35); d.expr = "smile"; if (!snapPose(d, t, T.schnipp2)) d.arms[1].rotation.set(-1.0, 0, -0.1);
      if (t >= T.s11) { d.neck.rotation.set(0, 0, 0); d.expr = t > T.laechelt ? "laugh" : "smile"; d.closed = t > T.laechelt ? 0.4 : 0; } }
    if (IN(T.s12, T.s15, t)) { const sh = smooth(T.gesehen - 0.3, T.gesehen + 0.1, t); d.arms.forEach((a, i) => a.rotation.set(-0.7, 0, i ? -0.1 : 0.1)); d.neck.rotation.set(0, 0.2 + 0.7 * backOut(sh), 0); d.expr = sh > 0.5 ? (t > T.nie ? "fear" : "shock") : "smile"; d.root.position.y += 0.03 * Math.sin(PI * clamp((t - T.gesehen) / 0.3)); }
    if (IN(T.s15, T.s16, t)) { d.arms.forEach((a, i) => a.rotation.set(-0.7, 0, i ? -0.1 : 0.1)); d.neck.rotation.set(0, 0.6, 0); d.expr = "squint"; }
    if (t >= T.s16) { d.arms[0].rotation.set(-1.05, 0, 0.35); d.expr = "smile"; if (!snapPose(d, t, T.woche + 1.6)) d.arms[1].rotation.set(-1.0, 0, -0.1); if (t > T.erauch) { d.expr = "shock"; d.neck.rotation.y = 0.8 * backOut(smooth(T.erauch, T.erauch + 0.4, t)); } }
  } else {
    const side = V(0.5, 0, -0.05);   // neben Marie (Gang)
    if (t < T.s9) { const u = walkTo(d, t, T.crush, T.s5 - 0.15, [V(1.45, 0, 3.5), V(0.45, 0, 3.0), V(0.45, 0, 0.8), side]);
      if (u >= 1) { d.root.position.copy(side); d.root.rotation.y = PI / 2; d.expr = "smile";
        if (IN(T.s5, T.s6, t)) { const tc = backOut(smooth(T.s5, T.s5 + 0.5, t)); d.root.rotation.y = lerp(PI / 2, -0.25, tc); d.expr = "squint"; d.brows.forEach((b) => (b.position.y += 0.02)); const pt = smooth(T.jungs, T.jungs + 0.3, t); d.arms[1].rotation.set(-1.6 * pt, 0, -0.1); if (t > T.machen) { d.expr = "smile"; d.closed = 0.5; } }
        if (IN(T.s6, T.s7, t)) { const lean = ease.io(smooth(T.naeher - 0.2, T.nah + 0.8, t)); d.root.rotation.x = 0.38 * lean; d.root.position.x += 0.12 * lean; d.expr = "neutral"; d.closed = 0.75 * lean; d.mouth.scale.x = 0.5; d.arms.forEach((a, i) => a.rotation.set(-0.4 - 0.3 * lean, 0, i ? -0.2 : 0.2)); }
        if (IN(T.s7, T.s8, t)) { const b = smooth(T.nein - 0.05, T.nein + 0.35, t); d.root.rotation.x = 0.38 * (1 - backOut(b)); d.root.position.x -= 0.25 * backOut(b); d.expr = "angry"; d.neck.rotation.y = Math.sin((t - T.nein) * 18) * 0.4 * clamp(1 - (t - T.nein) / 1.0); d.arms.forEach((a, i) => a.rotation.set(-2.3 * b, 0, i ? -0.9 : 0.9)); }
        if (IN(T.s8, T.s9, t)) { d.root.rotation.y = PI / 2 + 0.6; d.expr = "smile"; const ins = smooth(T.zettel, T.zettel + 0.9, t); const Pc = CASE.position.clone().add(V(0, 0.12 + 0.2 * (1 - ease.io(ins)), 0)); aimArm(d, 1, Pc); NOTE.visible = t > T.zettel - 0.6; NOTE.position.copy(Pc); NOTE.rotation.set(0, 0.2, 0.3 * (1 - ins)); } } }
    else { walkTo(d, t, T.s9, T.s9 + 0.9, [side, V(0.45, 0, 1.2), V(0.45, 0, 3.0), V(1.45, 0, 3.5)], ease.out); d.expr = "laugh"; }
  }
  if (speaking("B", t)) NB.talk = 0.15 + Math.abs(Math.sin(t * 12)) * 0.35;
  ALL.forEach((c) => { c.blob.visible = c.root.visible; c.blob.position.set(c.root.position.x, 0.006, c.root.position.z); c.blob.scale.setScalar(c.sc * 1.3); if (c.root.visible) faceUpdate(c, c === DU || c === NB ? t : tf); });
}
function handW(c) { c.root.updateMatrixWorld(true); return c.arms[1].localToWorld(V(0, -1.0, 0)); }
function fx(t) {
  const tf = TF(t), fr = FR(t), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  { const s = 15 * 60 + 8 * 3600 + tf * 6; const U = CLOCK.userData; U.s.rotation.z = -(s % 60) / 60 * Math.PI * 2; U.m.rotation.z = -(s / 60 % 60) / 60 * Math.PI * 2; U.h.rotation.z = -(s / 3600 % 12) / 12 * Math.PI * 2; }
  paperDraw(smooth(T.s9 + 1.0, T.fertig, t));
  { const t0 = T.schnipp - 0.28, u = Math.max(0, tf - t0); const y = Math.max(0.02, 1.55 - 4.9 * u * u); CHALK.position.set(-0.2 + u * 0.3, y, -3.55 + u * 0.4); CHALK.rotation.set(u * 9, u * 5, 0); CHALK.visible = true; if (t < t0) CHALK.position.set(-0.32, 1.55, -3.55); }
  { const a = tf * 7; FLY.position.set(1.45 + Math.cos(a) * 0.45, 1.55 + Math.sin(tf * 3) * 0.12, seatZ(1) - 0.1 + Math.sin(a) * 0.45); FLY.rotation.y = -a; FLY.children.slice(1).forEach((w, i) => (w.rotation.z = (i ? -1 : 1) * (0.4 + (fr ? 0 : Math.sin(t * 90) * 0.5)))); }
  { const u = ((tf + 1.5) * 0.22) % 1.4; PLANE.visible = u > 0 && u < 1; PLANE.position.set(lerp(-2.6, 3.8, u), 2.0 + Math.sin(u * 3.1) * 0.5, lerp(2.0, -2.2, u)); PLANE.rotation.set(0, Math.atan2(6.4, -4.2), Math.sin(u * 6) * 0.3); }
  { const u = t - T.schnipp2 - 0.75; for (let i = 0; i < 40; i++) { const r = mulberry32(i + 3), a = (r() - 0.5) * 1.2, b = (r() - 0.3) * 0.6, sp = 2 + r() * 3; const on = u > 0 && u < 1.2 && !fr;
      m4.compose(V(-0.55 + Math.sin(a) * sp * u, 2.05 + b * sp * u - 2 * u * u, -3.6 + Math.cos(a) * sp * u), q, V(on ? 0.012 : 0, on ? 0.012 : 0, on ? 0.012 : 0)); DROPS.setMatrixAt(i, m4); } DROPS.instanceMatrix.needsUpdate = true; }
  { const r = mulberry32(31); for (let i = 0; i < 160; i++) { const p = V(-4.5 + r() * 9, 0.4 + r() * 2.8, -4.5 + r() * 9); p.x += Math.sin(tf * 0.4 + i) * 0.15; p.y += Math.sin(tf * 0.3 + i * 2) * 0.1; const s = (fr ? 0.012 : 0.008); m4.compose(p, q, V(s, s, s)); DUSTP.setMatrixAt(i, m4); } DUSTP.instanceMatrix.needsUpdate = true; DUSTP.material.opacity = fr ? 0.9 : 0.5; }
  DON.forEach((g) => (g.visible = false)); COINS.forEach((c) => (c.visible = false));
  // Schnipp-Ring + Zeitwelle (Freeze: Welle wächst; Zurückschnippen: Welle zieht sich zusammen)
  SNAPRING.material.opacity = 0; WAVE.material.opacity = 0; SPARK.forEach((s) => (s.material.opacity = 0));
  for (const [ts, who, dir] of [[T.schnipp, DU, 1], [T.schnipp2, DU, -1], [T.woche + 1.6, DU, 0], [T.erauch, NB, 1]]) { const u = t - ts; if (u < 0 || u > 1.6) continue; const H = handW(who);
    if (u < 0.5) { const k = ease.out(u / 0.5); SNAPRING.position.copy(H); SNAPRING.quaternion.copy(camera.quaternion); SNAPRING.scale.setScalar(0.04 + 0.5 * k); SNAPRING.material.opacity = 1 - k; SPARK.forEach((s, i) => { const a = i / SPARK.length * 6.28; s.position.copy(H).add(V(Math.cos(a), Math.sin(a), 0).applyQuaternion(camera.quaternion).multiplyScalar(0.05 + 0.35 * k)); s.material.opacity = 1 - k; s.scale.setScalar(0.12 * (1 - k)); }); }
    if (dir !== 0) { const k = clamp(u / 1.4); const R = dir > 0 ? 0.2 + 14 * ease.out(k) : 14 * (1 - ease.in(k)) + 0.2; WAVE.position.copy(H); WAVE.scale.setScalar(R); WAVE.material.opacity = 0.28 * Math.sin(PI * k); } }
}
// =====================================================================
// Shots
// =====================================================================
const S = []; const shot = (s, e, f, o = {}) => S.push({ s, e, f, sunP: o.sun || [0, 0, 0], fill: o.fill ?? 0.8, r: o.r || 8 });
const CL = { sun: [0, 0, 0], fill: 0.9, r: 7 };
const LK = (x, y, z) => V(x, y, z);
function orbit(lt, d, c, az0, az1, D0, D1, el = 0.3, fov = 50) { const u = ease.io(clamp(lt / d)), a = lerp(az0, az1, u), D = lerp(D0, D1, ease.out(clamp(lt / d)));
  camera.position.set(c.x + Math.sin(a) * D * Math.cos(el), c.y + Math.sin(el) * D, c.z + Math.cos(a) * D * Math.cos(el)); camera.up.set(0, 1, 0); camera.lookAt(c); camera.fov = fov; camera.updateProjectionMatrix(); }
const DUC = () => LK(1.45, 1.05, 3.1), MAC = () => LK(1.1, 1.0, 0.0), NBC = () => LK(2.0, 1.05, 3.1);
const sg = (k, t, t0, ny = 0.62, f = 0.6) => { if (t > t0) camSign(SIGNS[k], 0, ny, f, (t - t0) / 0.3); };
const punch = (t, ts, k = 9) => { if (IN(ts - 0.05, ts + 0.5, t)) { camera.fov -= k * Math.sin(PI * clamp((t - ts + 0.05) / 0.55)); camera.updateProjectionMatrix(); } };
// 0) Hook: Flug über die Klasse auf dich
shot(0, T.s1, (lt, t, d) => { camSpline(lt, d, [LK(-3.5, 3.2, -3.5), LK(-0.6, 2.6, -0.2), LK(0.4, 2.1, 1.0)], [LK(0, 1.2, 0), LK(1.45, 1.0, 2.8), DUC()], ease.io, 62, 52); hand(t, 0.006); sg("crash", t, T.nichts, 0.66, 0.5); }, CL);
// 1) Schnipp: Halbtotale von vorn, Punch-in beim Schnipsen
shot(T.s1, T.s2, (lt, t, d) => { orbit(lt, d, DUC(), PI + 0.45, PI + 0.25, 2.9, 2.6, 0.28, 50); punch(t, T.schnipp); if (IN(T.schnipp, T.schnipp + 0.25, t)) shakeCam(t, 0.015); sg("stop", t, T.steht, 0.66, 0.66); }, CL);
// 2) Frage-Banner: Kamera steigt über die eingefrorene Klasse
shot(T.s2, T.s3, (lt, t, d) => camSpline(lt, d, [LK(1.0, 2.6, 4.6), LK(0.5, 3.4, 3.5)], [DUC(), LK(0.3, 0.8, 0)], ease.io, 52, 60), CL);
// 3) Eingefroren: Kreide in der Luft, Lehrer im Niesen; „gleich“ → kurzer Blick auf den Nachbarn
shot(T.s3, T.s4, (lt, t, d) => { if (t < T.gleich) camSpline(t - T.s3, T.gleich - T.s3, [LK(1.9, 1.4, -0.9), LK(1.0, 1.5, -1.3)], [LK(-0.4, 1.3, -3.7)], ease.out, 44, 48); else camSpline(t - T.gleich, T.s4 - T.gleich, [LK(3.6, 1.6, 1.0), LK(3.4, 1.5, 2.2)], [NBC(), NBC()], ease.out, 46, 40); }, CL);
// 4) Lösungen? Später → du stehst auf und gehst zu Marie (Kamera fährt mit)
shot(T.s4, T.s5, (lt, t, d) => { if (t < T.crush) orbit(t - T.s4, T.crush - T.s4, DUC(), PI + 0.6, PI + 0.4, 2.8, 2.6, 0.3, 50); else camSpline(t - T.crush, T.s5 - T.crush, [LK(-0.8, 2.3, 3.6), LK(-1.0, 2.0, 1.4)], [LK(0.6, 1.0, 2.6), LK(1.0, 1.0, 0.1)], ease.io, 54, 50);
  sg("later", t, T.loesungen, 0.66, 0.6); if (t > T.crush) { SIGNS.later.visible = false; sg("crush", t, T.crush + 0.2, 0.66, 0.5); } }, CL);
// 5) „Jungs …“: Kamera direkt vor dir, du schaust rein
shot(T.s5, T.s6, (lt, t, d) => { orbit(lt, d, LK(0.6, 1.0, 0.0), -0.3, -0.15, 2.9, 2.6, 0.22, 48); sg("jungs", t, T.jungs, 0.66, 0.45); }, CL);
// 6) Näher … : Seitenprofil, langsamer Push
shot(T.s6, T.s7, (lt, t, d) => orbit(lt, d, LK(1.0, 1.0, 0.0), PI - 0.75, PI - 0.45, 3.0, 2.5, 0.35, 50), CL);
// 7) Nein!: schneller Rückzug der Kamera mit Ruck
shot(T.s7, T.s8, (lt, t, d) => { orbit(lt, d, LK(0.9, 1.0, 0.0), -2.6, -2.8, 2.6, 3.3, 0.2, 50); if (IN(T.nein, T.nein + 0.3, t)) shakeCam(t, 0.02); sg("nein", t, T.nein, 0.66, 0.42); }, CL);
// 8) Zettel ins Mäppchen: Detail von oben
shot(T.s8, T.s9, (lt, t, d) => { camSpline(lt, d, [LK(0.4, 1.8, -2.0), LK(0.6, 1.7, -1.8)], [LK(0.9, 0.95, -0.4)], ease.sine, 50, 46); sg("zettel", t, T.reihe - 0.3, 0.62, 0.62); }, CL);
// 9) Turbo-Abschreiben: Draufsicht aufs Blatt, „10 Sek.“
shot(T.s9, T.s10, (lt, t, d) => { if (t < T.s9 + 0.9) camSpline(t - T.s9, 0.9, [LK(-0.6, 2.2, 1.2), LK(-0.4, 2.1, 2.0)], [LK(0.5, 1.0, 1.8), LK(1.45, 0.9, 2.9)], ease.io, 54, 50);
  else { const c = LK(1.42, 0.8, 2.75); const a = lerp(-0.3, 0.5, ease.io(clamp((t - T.s9 - 0.9) / (T.s10 - T.s9 - 0.9)))); camera.position.set(c.x + Math.sin(a) * 0.8, 2.05, c.z - 1.85 + Math.cos(a) * 0.1); camera.up.set(0, 1, 0); camera.lookAt(c); camera.fov = 48; camera.updateProjectionMatrix(); hand(t, 0.01); }
  sg("sek", t, T.fertig, 0.62, 0.45); }, CL);
// 10) Zurück + Schnipp: Totale, Zeit läuft
shot(T.s10, T.s11, (lt, t, d) => { orbit(lt, d, DUC(), PI - 0.9, PI - 0.5, 3.4, 3.0, 0.3, 52); punch(t, T.schnipp2); if (IN(T.schnipp2, T.schnipp2 + 0.25, t)) shakeCam(t, 0.015); }, CL);
// 11) Marie findet den Zettel, dreht sich, lächelt
shot(T.s11, T.s12, (lt, t, d) => camSpline(lt, d, [LK(0.3, 1.7, -2.9), LK(0.5, 1.8, -3.1)], [MAC(), LK(1.3, 1.0, 1.4)], ease.io, 52, 56), CL);
// 12) Alles perfekt … Nachbar beugt sich rüber
shot(T.s12, T.s13, (lt, t, d) => orbit(lt, d, LK(2.0, 1.05, 3.1), -2.45, -2.6, 3.4, 3.0, 0.4, 50), CL);
// 13) „Ich hab alles gesehen.“: Gegenschuss auf den Nachbarn
shot(T.s13, T.s14, (lt, t, d) => orbit(lt, d, NBC(), -2.3, -2.45, 3.6, 3.3, 0.15, 48), CL);
// 14) Er war nie eingefroren: Froschperspektive, rotes Schild
shot(T.s14, T.s15, (lt, t, d) => { orbit(lt, d, NBC(), -2.75, -2.6, 3.4, 3.1, 0.12, 56); shakeCam(t, 0.006); sg("nie", t, T.nie, 0.62, 0.68); }, CL);
// 15) Kommentarfrage: hohe Totale
shot(T.s15, T.s16, (lt, t, d) => camSpline(lt, d, [LK(4.0, 3.1, 4.6), LK(3.2, 3.2, 3.2)], [LK(0.3, 0.8, 0.5)], ease.sine, 60, 58), CL);
// 16) Loop: beide schnippen – Freeze
shot(T.s16, T.s17, (lt, t, d) => { orbit(lt, d, NBC(), -2.5, -2.8, 3.4, 3.0, 0.2, 50); punch(t, T.erauch); if (IN(T.erauch, T.erauch + 0.25, t)) shakeCam(t, 0.02); }, CL);
// 17) Outro: raus durch die Tür
shot(T.s17, T.ende + 1, (lt, t, d) => camSpline(lt, d, [LK(4.6, 2.4, 4.4), LK(6.4, 2.4, 4.0), LK(9.5, 2.6, 3.6)], [LK(1.9, 1.0, 2.9), LK(1.6, 1.1, 2.6), LK(2.0, 1.4, 2.8)], ease.io, 50, 56), CL);
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.1; g.warm.value = 0.08; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.38;
  Object.values(SIGNS).forEach((x) => (x.visible = false));
  cast(t);
  const fr = FR(t);
  ZONE.background.set("#bcd8f0"); ZONE.fog.color.set(fr ? "#c8d8f0" : "#efe6d8"); ZONE.fog.density = 0.006;
  sunAt(s.sunP[0], s.sunP[1], s.sunP[2], s.r); sun.intensity = 3.4; hemi.intensity = 0.45; rim.intensity = 1.4;
  s.f(lt, t, d);
  { const w = 1 - ease.out(clamp(lt / 0.45)); camera.fov += w * 10; camera.rotateZ(Math.sin(t * 0.7) * 0.01 + w * 0.03 * (S.indexOf(s) % 2 ? 1 : -1)); camera.updateProjectionMatrix(); }
  if (window.CAMOVR) { const o = window.CAMOVR; camera.position.set(...o.p); camera.up.set(0, 1, 0); camera.lookAt(...o.l); camera.fov = o.f || 50; camera.updateProjectionMatrix(); }
  camera.updateMatrixWorld(true); fx(t);
  camFill.intensity = s.fill; camFill.position.copy(camera.position).add(V(0, 0.4, 0));
  if (fr) { g.sat.value = 0.5; g.warm.value = -0.45; g.vig.value = 0.55; }
  if (IN(T.s6, T.s7, t)) { g.vig.value = 0.6; g.warm.value = 0.25; g.sat.value = 0.75; }   // „Näher …“: rosa-warm, Vignette
  for (const k of [T.schnipp, T.schnipp2, T.erauch]) if (IN(k, k + 0.3, t)) { g.flash.value = 0.75 * (1 - (t - k) / 0.3); g.flashCol.value.set("#d8ecff"); g.rgb.value = 0.6 * (1 - (t - k) / 0.3); }
  if (IN(T.nein, T.nein + 0.25, t)) { g.flash.value = 0.4 * (1 - (t - T.nein) / 0.25); g.flashCol.value.set("#ffffff"); }
  if (IN(T.nie, T.nie + 0.25, t)) { g.flash.value = 0.5 * (1 - (t - T.nie) / 0.25); g.flashCol.value.set("#ff6060"); }
  camera.near = 0.02; camera.far = 400; camera.updateProjectionMatrix();
  bloom.strength = 0.3; bloom.threshold = 0.9; renderer.toneMappingExposure = 1.0;
  rpass.scene = ZONE; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(ZONE, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
