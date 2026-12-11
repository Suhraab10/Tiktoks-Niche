// =====================================================================
// Video 45 „Kony vs. Tätowierer“ – Figuren, Kampf, Kamera, Rendern (reine Funktion von t)
// =====================================================================
function talkAmt(t, who) { const w = TALK.find((q) => q.who === who && t >= q.s && t < q.e); if (!w) return 0; return 0.15 + Math.abs(Math.sin(t * 15 + Math.sin(t * 7) * 2)) * 0.45; }
const ALL = [...OLD, KONY, KONYR, TATT, TATTR, REF, ...FANS];
function show(c) { c.root.visible = true; resetPose(c); c.root.rotation.order = "YXZ"; const w = c.wide || 1; c.root.scale.set(c.sc * w, c.sc, c.sc * w); c.closed = 0; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
function walkTo(c, a, b, t0, t1, t, sp = 7) { const u = clamp((t - t0) / (t1 - t0)); const p = a.clone().lerp(b, u); const d = b.clone().sub(a); at(c, p.x, p.y, p.z, Math.atan2(d.x, d.z)); if (u > 0 && u < 1) walkPose(c, t * sp + c.o.seed, 0.9, 0.9); return u; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const handW = (c, i = 1) => { c.root.updateMatrixWorld(true); return c.arms[i].localToWorld(V(0, -1.05, 0.05)); };
const browW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC + 0.5, 0.42)); };
const IN = (a, b, t) => t >= a && t < b;
const UG = -200;
const RX = AX, RY = AY + RH;   // Ringmitte / Ringboden
// ---------- Box-Posen ----------
function guard(c, t, k = 0) { c.arms[0].rotation.set(-2.25 + Math.sin(t * 5 + k) * 0.06, 0, 0.55); c.arms[1].rotation.set(-2.2 + Math.sin(t * 5 + k + 1) * 0.06, 0, -0.55); c.neck.rotation.x = 0.18; c.expr = "angry"; c.root.position.y += Math.abs(Math.sin(t * 6 + k)) * 0.03; c.legs[0].rotation.x = 0.25; c.legs[1].rotation.x = -0.2; }
function punch(c, i, u) { const a = c.arms[i], s = i ? -1 : 1; a.rotation.x = lerp(a.rotation.x, -1.6, u); a.rotation.z = lerp(a.rotation.z, s * 0.12, u); c.root.rotation.y += s * 0.22 * u; }
const jabU = (t, t0, d = 0.22) => { const x = (t - t0) / d; return x < 0 || x > 1 ? 0 : Math.sin(x * Math.PI); };
function hitBack(c, u) { c.neck.rotation.x -= 0.5 * u; c.root.rotation.x -= 0.12 * u; c.expr = u > 0.2 ? "shock" : c.expr; }
function starAt(i, p, t, t0, size = 0.5) { const s = STAR[i]; if (t < t0 || t > t0 + 0.28) return; const u = (t - t0) / 0.28; s.visible = true; s.position.copy(p); s.scale.setScalar(size * (0.6 + u)); s.material.opacity = 1 - u; s.material.rotation = u * 1.2 + i; }
function drops(p, t, t0, dir) { if (t < t0 || t > t0 + 0.6) return; const u = t - t0; SWEATD.forEach((d, i) => { d.visible = true; const a = i * 2.39; d.position.set(p.x + dir.x * u * (1 + (i % 3) * 0.4) + Math.sin(a) * u * 0.6, p.y + u * 1.2 - u * u * 3 + Math.cos(a) * 0.1, p.z + dir.z * u + Math.cos(a) * u * 0.6); }); }
function lie(c, x, z, yaw, u) { c.root.position.set(x, RY + 0.22 * u, z); c.root.rotation.y = yaw; c.root.rotation.x = -1.5 * u; c.arms[0].rotation.set(-2.6 * u, 0, 0.6 * u); c.arms[1].rotation.set(-2.7 * u, 0, -0.5 * u); c.legs[0].rotation.x = -0.3 * u; c.legs[1].rotation.x = 0.2 * u; c.closed = u; c.expr = "neutral"; }
// Kampf-Choreografie: Positionen beider Boxer zur Zeit t
const KX0 = RX - 0.68, TX0 = RX + 0.68;
function fighters(t) {
  const k = at(KONYR, KX0, RY, 0, Math.PI / 2), b = at(TATTR, TX0, RY, 0, -Math.PI / 2); TATTR.root.scale.multiplyScalar(0.94);
  if (t < T.freiE) { k.root.position.x = RX - 2.2; b.root.position.x = RX + 2.2; k.expr = "smile"; b.expr = "angry"; guard(k, t, 0); guard(b, t, 2); k.expr = "laugh"; k.arms[1].rotation.set(-2.9, 0, -0.4); return { k, b }; }
  const circ = Math.sin(t * 0.9) * 0.25; k.root.position.z = circ; b.root.position.z = circ;
  guard(k, t, 0); guard(b, t, 2);
  if (t < T.tack) { // Abtasten: Jabs hin und her
    [[33.0, b, 0, k], [33.6, k, 1, b], [34.2, b, 1, k], [34.7, k, 0, b], [35.1, b, 0, k]].forEach(([t0, a, i, o]) => { const u = jabU(t, t0); if (u) { punch(a, i, u); } const h = jabU(t, t0 + 0.08, 0.3); if (h) hitBack(o, h * 0.5); }); }
  else if (t < T.chill) { // Tattoomaschine: schnelle Schlagserie, Kony deckt sich, rückwärts in die Seile
    const u = smooth(T.tack, T.chill, t); k.root.position.x = KX0 - 1.4 * u; b.root.position.x = TX0 - 1.4 * u;
    POSE.shield(k, t, 1); k.expr = "fear"; const f = t * 9; const i = Math.floor(f) % 2; punch(b, i, Math.abs(Math.sin(f * Math.PI)) * 0.95); b.expr = "angry";
    hitBack(k, Math.abs(Math.sin(f * Math.PI)) * 0.25);
    for (const [j, t0] of [[0, T.tack1], [1, T.tack1 + 0.25], [2, T.tack1 + 0.5]]) { const hh = jabU(t, t0, 0.3); if (hh) { punch(b, j % 2, hh); hitBack(k, hh); } } }
  else if (t < T.move) { k.root.position.x = KX0 - 1.4; b.root.position.x = TX0 - 1.4 + 0.3 * smooth(T.chill, T.move, t); POSE.shield(k, t, 1); k.expr = "fear"; k.talk = talkAmt(t, "K"); k.neck.rotation.x = 0.1; k.root.rotation.x = -0.12; b.expr = "smile"; b.arms[0].rotation.x = -1.6; }
  else if (t < T.fa) { // „Move, den keiner kennt“: Kony richtet sich auf
    k.root.position.x = KX0 - 1.4; b.root.position.x = TX0 - 1.1; const u = smooth(T.move, T.move + 0.8, t); k.arms.forEach((a, i) => a.rotation.set(lerp(-2.4, -0.4, u), 0, (i ? -1 : 1) * lerp(0.5, 0.9, u))); k.expr = "squint"; k.neck.rotation.x = -0.1 * u; b.expr = "shock"; }
  else if (t < T.lacht) { // Forehead Attack: Kopf runter, Stirn nach vorn
    const u = smooth(T.fa, T.fa + 0.5, t); k.root.position.x = lerp(KX0 - 1.4, TX0 - 1.1 - 1.45, u); b.root.position.x = TX0 - 1.1; k.neck.rotation.x = 0.55 * u; k.root.rotation.x = 0.35 * u; k.arms.forEach((a, i) => a.rotation.set(0.5, 0, (i ? -1 : 1) * 0.5)); k.expr = "angry"; k.talk = talkAmt(t, "K");
    b.expr = t > T.sieht ? "squint" : "shock"; b.neck.rotation.x = -0.1; }
  else if (t < T.schlag) { // Tätowierer lacht, Deckung weg; Kony holt aus
    const kx = TX0 - 1.1 - 1.2; k.root.position.x = kx; b.root.position.x = TX0 - 1.1; POSE.laugh(b, t); b.arms[1].rotation.set(-0.4, 0, -0.2); b.arms[0].rotation.set(-0.3, 0, 0.5); b.root.rotation.x = -0.15 + Math.sin(t * 14) * 0.04;
    guard(k, t); const w = smooth(T.deckung, T.schlag, t); k.arms[1].rotation.set(lerp(-2.2, -0.6, w), 0, lerp(-0.55, -1.3, w)); k.root.rotation.y += -0.35 * w; k.expr = "angry"; }
  else { // Doppel-K.o.: gleichzeitiger Schlag (Zeitlupe), dann beide zu Boden
    const kx = TX0 - 1.1 - 1.2, bx = TX0 - 1.1; const u = smooth(T.schlag + 0.1, T.gleich + 0.15, t); const fall = smooth(T.boden, T.boden + 0.9, t);
    if (fall <= 0) { k.root.position.x = kx; b.root.position.x = bx; guard(k, t); guard(b, t, 2); punch(k, 1, u); punch(b, 0, u); if (t > T.gleich + 0.12) { hitBack(k, 1); hitBack(b, 1); k.closed = b.closed = 1; } }
    else { lie(k, kx + 0.3 * fall, k.root.position.z, Math.PI / 2, fall); lie(b, bx - 0.3 * fall, b.root.position.z, -Math.PI / 2, fall); if (t > T.frage + 2.2) { const tw = Math.max(0, Math.sin((t - T.frage) * 5)) * smooth(T.frage + 2.2, T.frage + 2.6, t); k.neck.rotation.x = -0.25 * tw; b.arms[1].rotation.x -= 0.4 * tw; } } }
  return { k, b };
}
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); [TMACH, PHONEB, BELL].forEach((o) => (o.visible = false)); BELL.visible = true; STAR.forEach((s) => (s.visible = false)); SWEATD.forEach((d) => (d.visible = false)); POVG.forEach((g) => (g.visible = false));
  BAG.rotation.set(0, 0, 0);
  // 1) Hook: Kony läuft in der Stadt
  if (t < T.k1) { walkTo(KONY, V(-3.5, 0, 2.4), V(1.5, 0, 2.4), -0.5, 2.0, t, 6.5); KONY.expr = "smile"; if (t > T.stirn) { at(KONY, KONY.root.position.x, 0, 2.4, 0.15); KONY.expr = "smile"; KONY.neck.rotation.x = -0.12; } }
  // 2) Studio: Kony zeigt auf seine Stirn
  if (IN(T.k1 - 0.1, T.tatt, t)) { const c = at(KONY, 79.4, UG, 0.7, 0.1); c.talk = talkAmt(t, "K"); c.expr = "laugh";
    if (t < T.wallah1) { c.arms[0].rotation.set(-2.85, 0, 0.42); c.arms[1].rotation.set(-2.85, 0, -0.42); c.expr = "smile"; } else { c.arms[0].rotation.set(-2.6, 0, 1.0 + Math.sin(t * 9) * 0.2); c.arms[1].rotation.set(-2.6, 0, -1.0 - Math.sin(t * 9 + 1) * 0.2); c.root.position.y += Math.abs(Math.sin(t * 9)) * 0.05; } }
  // 3) Der Tätowierer
  if (IN(T.tatt - 0.1, T.live, t)) { const c = at(TATT, 80.7, UG, -0.4, -0.15); c.expr = "squint"; c.arms[0].rotation.set(-1.35, 0, 1.0); c.arms[1].rotation.set(-1.0, 0, -0.5); TMACH.visible = true; const p = handW(TATT, 1); TMACH.position.copy(p); TMACH.rotation.set(0.4, 0, Math.sin(t * 60) * 0.03);
    if (t > T.legende) { c.expr = "smile"; c.neck.rotation.x = Math.sin((t - T.legende) * 6) * 0.08; } }
  // 4) Kony live im Zimmer
  if (IN(T.live - 0.1, T.views, t)) { const c = at(KONY, 120, UG, -0.5, 0); c.talk = talkAmt(t, "K"); POSE.talk(c, t); c.talk = talkAmt(t, "K"); c.expr = "smile";
    if (t < T.chat) { POSE.wave(c, t); } else if (t > T.null) { c.expr = "laugh"; c.arms[1].rotation.set(-1.7, 0.3, -0.3); c.neck.rotation.y = -0.2; } }
  // 5) Tätowierer schaut aufs Handy
  if (IN(T.views - 0.1, T.ring, t)) { const c = at(TATT, 80.4, UG, 0.2, 0.2); POSE.phoneLook(c, t); c.phone.visible = false; c.expr = t < T.schaut + 0.3 ? "neutral" : "angry"; PHONEB.visible = true; c.root.updateMatrixWorld(true);
    const hp = handW(c, 1).lerp(handW(c, 0), 0.5); PHONEB.position.copy(hp).add(V(0, 0.18, 0.05)); PHONEB.rotation.set(-0.45, c.root.rotation.y, 0);
    if (t > T.tnull) { PHONEB.visible = false; c.talk = talkAmt(t, "T"); c.neck.rotation.x = 0; c.arms[0].rotation.set(-1.5, 0, 0.6); c.arms[1].rotation.set(-1.5, 0, -0.6); const cr = Math.abs(Math.sin(t * 3)) * 0.15; c.arms[0].rotation.z += cr; c.arms[1].rotation.z -= cr; c.expr = "angry"; } }
  // 6) Kony lacht am Handy, trainiert
  if (IN(T.deal - 0.1, T.ttrain, t)) { const c = at(KONY, 120, UG, -0.5, 0);
    if (t < T.train) { POSE.selfie(c, t); c.expr = "laugh"; c.talk = talkAmt(t, "K"); }
    else { guard(c, t); const f = t * (t > T.sheesh ? 11 : 5); punch(c, Math.floor(f) % 2, Math.abs(Math.sin(f * Math.PI))); c.expr = t > T.sheesh ? "laugh" : "angry"; c.talk = talkAmt(t, "K"); c.root.position.x += Math.sin(t * 3) * 0.15; } }
  // 7) Tätowierer im Gym mit Sandsack
  if (IN(T.ttrain - 0.1, T.sams, t)) { const c = at(TATT, 160, UG, 0.35, Math.PI); guard(c, t);
    if (t < T.bag) { const f = t * 3.2; const u = Math.abs(Math.sin(f * Math.PI)); punch(c, Math.floor(f) % 2, u); BAG.rotation.x = -0.12 * Math.max(0, Math.sin(f * Math.PI - 0.6)); }
    else if (t < T.konysg) { c.arms[1].rotation.set(-1.55, 0, -0.05); c.arms[0].rotation.set(-1.3, 0, 0.3); c.expr = "squint"; c.neck.rotation.x = 0.1; TMACH.visible = true; TMACH.position.copy(handW(c, 1)); TMACH.rotation.set(-1.4, 0, Math.sin(t * 60) * 0.03); }
    else { at(TATT, 161.0, UG, 0.7, -2.4); guard(c, t); c.expr = "laugh"; POSE.laugh(c, t); const sw = Math.sin((t - T.konysg) * 4) * Math.exp(-(t - T.konysg) * 1.2); BAG.rotation.x = -0.35 * sw; if (t < T.konysg + 0.25) punch(c, 1, jabU(t, T.konysg, 0.25)); } }
  // 8) Arena
  if (t >= T.sams - 0.1) {
    FANS.forEach((c, i) => { const side = i % 4, n = Math.floor(i / 4), row = n % 3; const a = side * Math.PI / 2; const off = -4.8 + n * 1.6 + (row % 2) * 0.5; const d = 7.2 + row * 1.25;
      const x = RX + Math.sin(a) * d + Math.cos(a) * off, z = Math.sin(a) * -off + Math.cos(a) * d; const p = at(c, x, AY + 0.5 + row * 0.5, z, Math.atan2(RX - x, -z));
      const hype = t < T.frei || IN(T.gleich, T.zahl, t) || IN(T.fa, T.sieht, t); p.expr = hype ? "laugh" : (IN(T.tack, T.chill, t) ? "shock" : "smile");
      p.arms[i % 2].rotation.set(-2.6 - Math.sin(t * 7 + i) * 0.3, 0, (i % 2 ? -0.3 : 0.3)); if (hype) { p.arms[1 - (i % 2)].rotation.set(-2.7, 0, i % 2 ? 0.3 : -0.3); p.root.position.y += Math.abs(Math.sin(t * 7 + i)) * 0.08; } });
    if (t >= T.frei - 0.2) { fighters(t);
      const r = at(REF, RX, RY, -1.6, 0); r.expr = "neutral";
      if (t < T.freiE + 0.4) { r.arms[1].rotation.set(-2.9, 0, -0.2); r.arms[0].rotation.set(-2.9, 0, 0.2); r.talk = talkAmt(t, "R"); r.root.position.z = -0.9; }
      if (t > T.boden) { r.root.position.set(RX - 1.2, RY, -1.5); r.root.rotation.y = 0; r.talk = talkAmt(t, "R"); const c2 = Math.sin((t - T.zahl) * Math.PI / 0.5); r.arms[1].rotation.set(-1.6 - Math.max(0, c2) * 0.9, 0, -0.2); r.expr = "shock"; }
    } else { // Einlauf: beide in ihrer Ecke
      at(KONYR, RX - 2.3, RY, 2.3, Math.PI * 0.75); guard(KONYR, t); KONYR.expr = "laugh"; KONYR.arms[1].rotation.set(-2.9, 0, -0.5 + Math.sin(t * 6) * 0.2);
      at(TATTR, RX + 2.3, RY, -2.3, -Math.PI * 0.25); guard(TATTR, t, 2); TATTR.expr = "angry"; }
  }
  LADY.root.visible = true; resetPose(LADY); LADY.arms[1].rotation.set(-2.9, 0, -0.15); LADY.arms[0].rotation.set(-0.2, 0, 0.25); LADY.expr = "smile";
  ALL.forEach((c) => { if (c.root.visible) faceUpdate(c, t); });
}
// =====================================================================
// Kamera
// =====================================================================
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
const S = []; const shot = (s, e, f, sunP = [0, -6, 26]) => S.push({ s, e, f, sunP });
const near = (c, off, fov0 = 44, fov1 = 40, e = ease.sine, look = V(0, -0.05, 0), k = 0.75) => (lt, t, d) => { const h = headW(c); const o2 = off.clone().multiplyScalar(1.9); camSpline(lt, d, [h.clone().add(o2), h.clone().add(o2.clone().multiplyScalar(k))], [h.clone().add(look)], e, fov0, fov1); };
// POV eines Boxers: Kamera im Kopf, eigene Handschuhe vorne im Bild
function pov(me, other, col, t, punches = [0, 0], tgtOff = V(0, 0, 0), fov = 62, back = 0.1) {
  const h = headW(me), o = headW(other).add(tgtOff); const dir = o.clone().sub(h).normalize(); me.root.visible = false;
  camera.position.copy(h).addScaledVector(dir, back); camera.up.set(0, 1, 0); camera.lookAt(o); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  const R = V(1, 0, 0).applyQuaternion(camera.quaternion), U = V(0, 1, 0).applyQuaternion(camera.quaternion), F = V(0, 0, -1).applyQuaternion(camera.quaternion);
  POVG.forEach((g, i) => { g.visible = true; g.mat.color.set(col); const s = i ? 1 : -1, ex = punches[i]; g.position.copy(camera.position).addScaledVector(R, s * lerp(0.2, 0.06, ex)).addScaledVector(U, lerp(-0.19, -0.04, ex) + Math.sin(t * 5 + i) * 0.01).addScaledVector(F, 0.36 + ex * 0.45); g.quaternion.copy(camera.quaternion); });
}
// 1) Luftbild → Kony auf der Straße → Stirn-Tattoo
shot(0, T.stirn, (lt, t, d) => camSpline(lt, d, [V(26, 24, 26), V(10, 9, 12), V(1.0, 2.0, 5.6)], [V(0, 0, -4), V(0, 1.6, 2.4), V(KONY.root.position.x, 1.75, 2.4)], ease.io, 56, 46), [0, 2, 30]);
shot(T.stirn, T.k1, (lt, t, d) => { const h = headW(KONY); camSpline(lt, d, [h.clone().add(V(0.15, 0.55, 1.5)), h.clone().add(V(0.05, 0.42, 0.95))], [h.clone().add(V(0, 0.38, 0))], ease.out, 40, 34); }, [0, 3, 20]);
// 2) Studio: Kony zeigt aufs Tattoo
shot(T.k1, T.wallah1, (lt, t, d) => { /*UG*/ near(KONY, V(0.1, 0.05, 1.2), 46, 40, ease.sine, V(0, 0.1, 0))(lt, t, d); hand(t, 0.006); });
shot(T.wallah1, T.tatt, (lt, t, d) => camSpline(lt, d, [V(81.6, UG + 1.2, 2.7), V(81.2, UG + 1.15, 2.5)], [V(79.5, UG + 1.4, 0.6)], ease.sine, 50, 46));
// 3) Tätowierer: Froschperspektive, Details, Legende
shot(T.tatt, T.glatze, (lt, t, d) => camSpline(lt, d, [V(81.2, UG + 0.4, 1.6), V(81.0, UG + 0.45, 1.3)], [V(80.6, UG + 1.9, -0.4)], ease.sine, 54, 50));
shot(T.glatze, T.legende, (lt, t, d) => { /*UG*/ const h = headW(TATT); camSpline(lt, d, [h.clone().add(V(0.4, 0.5, 2.3)), h.clone().add(V(0.4, -0.3, 2.2)), h.clone().add(V(0.4, -0.75, 2.1))], [h.clone().add(V(0, 0.4, 0)), h.clone().add(V(0, -0.35, 0)), h.clone().add(V(0, -0.75, 0))], ease.io, 42, 42); });
shot(T.legende, T.live, (lt, t, d) => { /*UG*/ near(TATT, V(-0.6, -0.5, 1.3), 48, 44, ease.out, V(0, 0, 0))(lt, t, d); });
// 4) Kony geht live
shot(T.live, T.chat, (lt, t, d) => camSpline(lt, d, [V(122.2, UG + 2.3, 2.4), V(121.8, UG + 2.1, 2.2)], [V(120, UG + 1.2, -0.3)], ease.sine, 54, 50));
shot(T.chat, T.views, (lt, t, d) => { /*UG*/ const h = headW(KONY); camSpline(lt, d, [V(120, UG + 1.55, 1.22), V(120, UG + 1.55, 1.12)], [h.clone().add(V(0, -0.2, 0))], ease.sine, 50, 46); hand(t, 0.004); });
// 5) Tätowierer sieht das Video
shot(T.views, T.schaut, (lt, t, d) => { /*UG*/ PHONEB.updateMatrixWorld(true); const p = PHONEB.position.clone(); const n = V(0, 0, 1).applyQuaternion(PHONEB.quaternion); camSpline(lt, d, [p.clone().addScaledVector(n, 0.95), p.clone().addScaledVector(n, 0.75)], [p], ease.out, 46, 44); });
shot(T.schaut, T.tnull, (lt, t, d) => { /*UG*/ near(TATT, V(0.35, 0.05, 1.25), 44, 38, ease.sine, V(0, 0, 0))(lt, t, d); });
shot(T.tnull, T.ring, (lt, t, d) => { /*UG*/ near(TATT, V(-0.3, -0.15, 1.1), 42, 36, ease.sine, V(0, -0.05, 0))(lt, t, d); hand(t, 0.005); });
shot(T.ring, T.deal, (lt, t, d) => { const c = V(-7.2, 3.4, -5.5), n = V(Math.sin(0.45), 0, Math.cos(0.45)); camSpline(lt, d, [c.clone().addScaledVector(n, 6.5).add(V(0, -1.2, 0)), c.clone().addScaledVector(n, 4.6).add(V(0, -0.6, 0))], [c], ease.out, 50, 48); }, [-4, 3, 14]);
// 6) Kony: „Deal, Bro!“ + Training
shot(T.deal, T.train, (lt, t, d) => { /*UG*/ near(KONY, V(-0.7, 0.1, 1.1), 46, 42)(lt, t, d); });
shot(T.train, T.sheesh, (lt, t, d) => camSpline(lt, d, [V(118.0, UG + 1.4, 2.4), V(118.5, UG + 1.3, 2.2)], [V(120, UG + 1.2, -0.4)], ease.sine, 52, 50));
shot(T.sheesh, T.ttrain, (lt, t, d) => { /*UG*/ near(KONY, V(-0.5, -0.2, 1.1), 46, 40, ease.out)(lt, t, d); shakeCam(t, 0.006); });
// 7) Gym
shot(T.ttrain, T.bag, (lt, t, d) => camSpline(lt, d, [V(162.6, UG + 1.3, 1.6), V(162.3, UG + 1.3, 1.3)], [V(160, UG + 1.4, -0.2)], ease.sine, 52, 48));
shot(T.bag, T.konysg, (lt, t, d) => camSpline(lt, d, [V(158.0, UG + 1.6, -0.6), V(158.2, UG + 1.6, -0.5)], [V(160, UG + 1.5, -0.1)], ease.sine, 46, 42));
shot(T.konysg, T.sams, (lt, t, d) => { /*UG*/ const p = BAG.localToWorld(V(0, -0.95, 0)); camSpline(lt, d, [p.clone().add(V(-0.9, 0.1, 2.0)), p.clone().add(V(-0.7, 0.1, 1.7))], [p], ease.out, 46, 42); });
// 8) Arena
shot(T.sams, T.halle, (lt, t, d) => camSpline(lt, d, [V(RX + 12, AY + 11, 14), V(RX + 8, AY + 8, 10)], [V(RX, RY, 0)], ease.sine, 56, 52));
shot(T.halle, T.frei, (lt, t, d) => camSpline(lt, d, [V(RX - 6.2, AY + 3.6, 6.2), V(RX - 4.6, AY + 3.0, 6.6)], [V(RX + 1, RY + 0.8, -1), V(RX + 1.5, RY + 0.8, -1.5)], ease.sine, 52, 50));
shot(T.frei, T.freiE + 0.6, (lt, t, d) => camSpline(lt, d, [V(RX, RY + 1.2, 4.6), V(RX, RY + 1.3, 3.8)], [V(RX, RY + 1.4, -1.0)], ease.sine, 52, 48));
shot(T.freiE + 0.6, 34.0, (lt, t, d) => { /*UG*/ const a = lerp(-0.4, 0.6, ease.sine(clamp(lt / d))); camera.position.set(RX + Math.sin(a) * 3.4, RY + 1.6, Math.cos(a) * 3.4); camera.lookAt(RX, RY + 1.3, 0); camera.fov = 50; camera.updateProjectionMatrix(); });
shot(34.0, T.tack, (lt, t, d) => { /*UG*/ const k = KONYR, b = TATTR; let pu = [jabU(t, 34.7), jabU(t, 33.6)]; pov(k, b, "#d81e2c", t, pu, V(0, -0.1, 0), 62, -0.25); if (jabU(t, 34.28, 0.2)) shakeCam(t, 0.02); });
shot(T.tack, T.tack1, (lt, t, d) => { /*UG*/ const h = headW(TATTR); camSpline(lt, d, [h.clone().add(V(-1.3, -0.3, 1.2)), h.clone().add(V(-1.3, -0.25, 0.9))], [h.clone().add(V(-0.6, -0.2, 0))], ease.sine, 50, 46); shakeCam(t, 0.008); });
shot(T.tack1, T.chill, (lt, t, d) => { /*UG*/ const f = t * 9; pov(KONYR, TATTR, "#d81e2c", t, [0.15, 0.15], V(0, 0, 0), 64, -0.32); POVG.forEach((g) => g.mat.color.set("#d81e2c"));
  const hb = TATTR.gl[Math.floor(f) % 2].localToWorld(V(0, 0, 0)); shakeCam(t, 0.012 + (IN(T.tack1, T.tack1 + 0.8, t) ? 0.02 : 0)); });
shot(T.chill, T.move, (lt, t, d) => { /*UG*/ near(KONYR, V(0.9, 0.05, 1.0), 44, 40)(lt, t, d); });
shot(T.move, T.fa, (lt, t, d) => { /*UG*/ near(KONYR, V(0.4, -0.35, 1.2), 46, 32, ease.io, V(0, 0.1, 0))(lt, t, d); });
shot(T.fa, T.sieht, (lt, t, d) => { /*UG*/ pov(TATTR, KONYR, "#2350e0", t, [0, 0], V(0, 0.15, 0), lerp(62, 50, smooth(T.fa, T.faE, t)), -0.38); });
shot(T.sieht, T.lacht, (lt, t, d) => { /*UG*/ const p = browW(KONYR); const h = headW(TATTR); const dir = p.clone().sub(h).normalize(); TATTR.root.visible = false; camSpline(lt, d, [p.clone().addScaledVector(dir, -0.9), p.clone().addScaledVector(dir, -0.55)], [p.clone().add(V(0, 0.03, 0))], ease.sine, 40, 34); });
shot(T.lacht, T.deckung, (lt, t, d) => { /*UG*/ near(TATTR, V(-0.9, 0.0, 0.9), 44, 40)(lt, t, d); shakeCam(t, 0.004); });
shot(T.deckung, T.schlag, (lt, t, d) => { /*UG*/ const h = headW(KONYR); camSpline(lt, d, [h.clone().add(V(-0.6, 0.1, -1.4)), h.clone().add(V(-0.4, 0.05, -1.2))], [h.clone().add(V(0.8, -0.1, 0))], ease.sine, 50, 46); });
shot(T.schlag, T.boden, (lt, t, d) => { /*UG*/ const c = headW(KONYR).lerp(headW(TATTR), 0.5); const a = lerp(-1.2, 0.2, ease.sine(clamp(lt / d))); camera.position.set(c.x + Math.sin(a) * 2.2, c.y + 0.1, c.z + Math.cos(a) * 2.2); camera.lookAt(c); camera.fov = 46; camera.updateProjectionMatrix(); if (IN(T.gleich + 0.1, T.gleich + 0.5, t)) shakeCam(t, 0.03); });
shot(T.boden, T.zahl, (lt, t, d) => camSpline(lt, d, [V(RX + 2.6, RY + 2.4, 0.9), V(RX + 2.2, RY + 2.8, 0.7)], [V(RX - 1.0, RY + 0.2, 0)], ease.sine, 54, 52));
shot(T.zahl, T.frage, (lt, t, d) => { /*UG*/ const h = headW(KONYR); camSpline(lt, d, [h.clone().add(V(0, 0.1, 0)), h.clone().add(V(0, 0.12, 0))], [headW(REF).add(V(0, 0.3, 0))], ease.sine, 64, 60); KONYR.root.visible = false; hand(t, 0.012); });
shot(T.frage, DURATION + 1, (lt, t, d) => { /*UG*/ const c = V(RX - 1.0, RY, 0.1); const u = ease.out(clamp(lt / 6)); camera.position.set(c.x + 0.01, c.y + lerp(3.6, 6.4, u), c.z + 0.6); camera.up.set(-1, 0, 0); camera.lookAt(c); camera.up.set(0, 1, 0); camera.fov = 50; camera.updateProjectionMatrix(); });
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.12; g.warm.value = 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.3;
  cast(t);
  TOWN.updateMatrixWorld(true);
  s.f(lt, t, d);
  const ug = camera.position.y < -100; sunAt(s.sunP[0], s.sunP[1], s.sunP[2]); sun.intensity = ug ? 0.35 : 2.1; hemi.intensity = ug ? 0.35 : 0.8; TOWN.environmentIntensity = ug ? 0.15 : 0.3;
  const arena = ug && camera.position.x > 250; if (arena) { hemi.intensity = 0.2; TOWN.environmentIntensity = 0.12; g.vig.value = 0.45; }
  // Treffer-Effekte im Ring
  if (t > T.frei) { const kh = headW(KONYR), bh = headW(TATTR);
    for (const [t0, p, i] of [[33.08, kh, 0], [33.68, bh, 1], [34.28, kh, 2], [34.78, bh, 0], [T.tack1 + 0.08, kh, 0], [T.tack1 + 0.33, kh, 1], [T.tack1 + 0.58, kh, 2], [T.gleich + 0.12, kh, 0], [T.gleich + 0.12, bh, 1]]) starAt(i, p.clone().add(V(0, 0.05, 0)), t, t0, 0.7);
    drops(kh, t, T.tack1 + 0.6, V(-1, 0, 0.3)); if (t > T.gleich) drops(bh, t, T.gleich + 0.12, V(1, 0, -0.3)); }
  const fl = (t0, dur, k, col) => { if (t > t0 - 0.02 && t < t0 + dur) { g.flash.value = Math.max(g.flash.value, k * (1 - (t - t0) / dur)); g.flashCol.value.set(col); } };
  fl(T.freiE, 0.25, 0.3, "#ffffff"); for (const t0 of [T.tack1 + 0.08, T.tack1 + 0.33, T.tack1 + 0.58]) fl(t0, 0.15, 0.35, "#ffffff"); fl(T.gleich + 0.12, 0.3, 0.45, "#ffffff"); fl(T.faE - 0.1, 0.2, 0.3, "#ffe0a0");
  if (t > T.gleich + 0.12 && t < T.gleich + 0.5) g.rgb.value = 0.8 * (1 - (t - T.gleich - 0.12) / 0.38);
  if (IN(T.move, T.fa, t)) { g.dark.value = 0.35 * smooth(T.move, T.move + 0.6, t); g.warm.value = 0.2; }
  if (IN(T.zahl, T.frage, t)) { g.vig.value = 0.7; g.rgb.value = 0.15; }
  if (t >= T.teil) { const u = smooth(T.teil, T.teil + 0.4, t); g.sat.value = lerp(1.12, 0.25, u); g.dark.value = 0.25 * u; }
  camera.near = 0.03; camera.far = 2000; camera.updateProjectionMatrix();
  bloom.strength = 0.3; bloom.threshold = 0.95;
  rpass.scene = TOWN; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(TOWN, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
