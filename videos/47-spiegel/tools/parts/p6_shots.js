// =====================================================================
// Video 47 „Spiegel“ – Figuren, Kamera, Rendern (reine Funktion von t)
// =====================================================================
const lip = (t) => ENVV[Math.min(ENVV.length - 1, Math.max(0, Math.floor(t * 30)))] || 0;
const talkWho = (t, who) => (TALK.some((q) => q.who === who && t >= q.s && t < q.e + 0.05) ? 0.05 + lip(t) * 0.75 : 0);
const LEA0 = makeLea();   // die echte Lea am ersten Abend (normal, nicht gespiegelt)
const ALL = [...blocks.filter((c) => c !== LADY)];
function show(c) { c.root.visible = true; resetPose(c); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); if (c.mir) c.root.scale.x = -c.sc; c.closed = 0; return c; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
function sitAt(c, x, y, z, yaw) { at(c, x, y, z, yaw); c.legs.forEach((l) => (l.rotation.x = -1.45)); return c; }
const seatY = (c, seat) => seat - 0.84 * c.sc;
function walkTo(c, a, b, t0, t1, t, sp = 7) { const u = clamp((t - t0) / (t1 - t0)); const p = a.clone().lerp(b, u); const d = b.clone().sub(a); at(c, p.x, p.y, p.z, Math.atan2(d.x, d.z)); if (u > 0 && u < 1) walkPose(c, t * sp + c.o.seed, 0.9, 0.9); return u; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const handW = (c, i = 1) => { c.root.updateMatrixWorld(true); return c.arms[i].localToWorld(V(0, -1.0, 0.05)); };
const IN = (a, b, t) => t >= a && t < b;
const face = (c, x, z) => (c.root.rotation.y = Math.atan2(x - c.root.position.x, z - c.root.position.z));
const UG = UGY;
const W3 = (x, y, z) => V(BR + x, UG + y, z), K3 = (x, y, z) => V(400 + x, UG + y, z);
// Spiegelbild: kopiert die Pose des Jungen in die Spiegelwelt (gleiche Raumkoordinaten, MW spiegelt)
function mirrorPose(src, dst) { show(dst); dst.root.position.set(src.root.position.x - BR, src.root.position.y - UG, src.root.position.z); dst.root.rotation.copy(src.root.rotation);
  dst.legs.forEach((l, i) => l.rotation.copy(src.legs[i].rotation)); dst.arms.forEach((a, i) => a.rotation.copy(src.arms[i].rotation)); dst.neck.rotation.copy(src.neck.rotation); dst.expr = src.expr; dst.closed = src.closed; }
const MIRP = [MX, ZW + 1.0];   // Platz vor dem Spiegel
const atMirror = (c, dz = 1.0) => at(c, BR + MIRP[0], UG, ZW + dz, Math.PI);
const inBed = (c) => sitAt(c, BR - 1.9, UG + seatY(c, BTOP + 0.04), 1.25, Math.PI);
function lieBed(c) { at(c, BR - 1.9, UG + BTOP + 0.13, 0.14, Math.PI); c.root.rotation.x = -Math.PI / 2; c.arms.forEach((a, i) => a.rotation.set(0, 0, i ? -0.08 : 0.08)); c.closed = 1; return c; }
const fearIdle = (c, t) => { c.expr = "fear"; c.root.position.y += Math.sin(t * 11) * 0.004; };
// ---------- Tuch: Zustand über die Zeit ----------
function clothAt(t) {
  CLOTH.visible = true; CRUMPLE.visible = false; CLOTH.rotation.set(0, 0, 0); CLOTH.scale.setScalar(1); CLOTH.position.copy(CLOTH_HANG);
  const throwOn = (t0) => { const u = ease.out(smooth(t0, t0 + 0.8, t)); const h = handW(ICH, 1).sub(BRG.position); CLOTH.position.lerpVectors(h, CLOTH_HANG, u); CLOTH.rotation.x = lerp(-1.3, 0, u); CLOTH.scale.setScalar(lerp(0.45, 1, u)); };
  if (t < T.ich + 0.2) { CLOTH.visible = false; return; }
  if (t < T.ich + 1.0) return throwOn(T.ich + 0.2);
  const s0 = T.rutsch + 0.3;
  if (t >= s0 && t < T.sE7 + 0.3) { const u = ease.in(clamp((t - s0) / Math.max(1.7, T.rE - 0.5 - s0)));  // "ganz langsam" if (u >= 1) { CLOTH.visible = false; CRUMPLE.visible = true; CRUMPLE.position.set(MX, 0, ZW + 0.45); return; }
    CLOTH.position.y -= u * 1.9; CLOTH.position.z += u * 0.35; CLOTH.rotation.x = u * 1.1; CLOTH.scale.y = 1 - u * 0.5; return; }
  if (t >= T.sE7 + 0.3 && t < T.sE7 + 1.1) return throwOn(T.sE7 + 0.3);
  const r0 = T.reisse + 0.25;
  if (t >= r0) { const u = ease.out(clamp((t - r0) / 0.7)); if (u >= 1) { CLOTH.visible = false; CRUMPLE.visible = true; CRUMPLE.position.set(MX + 1.15, 0, ZW + 0.9); return; }
    CLOTH.position.x += u * 1.3; CLOTH.position.y -= u * u * 1.9; CLOTH.position.z += u * 0.8; CLOTH.rotation.set(u * 1.3, -u * 1.2, u * 0.8); }
}
// ---------- Stadt: Passanten ----------
const LANES = [[0.6, 1], [3.2, -1], [12.7, 1], [14.6, -1]];
function walkers(t, keep = () => true, sp = 1.15) {
  EXTRA.forEach((c, i) => { const [z, dir] = LANES[i % 4]; const x0 = -27 + Math.floor(i / 4) * 9.2 + (i % 4) * 2.6; const x = ((x0 + dir * sp * t + 30) % 74 + 74) % 74 - 30;
    if (!keep(x, z, i)) return; at(c, x, 0, z, dir > 0 ? Math.PI / 2 : -Math.PI / 2); walkPose(c, t * 5.5 * sp + i, 0.85, 0.85); c.expr = sp > 1.5 ? "fear" : "neutral"; });
}
const bx = (t) => -10 + 1.1 * t;
// ---------- Besetzung ----------
function cast(t) {
  ALL.forEach((c) => { c.root.visible = false; });
  PENCIL.visible = false; SBAG.visible = t > T.zu; GLASS.visible = true; setCracks(0); ROOMA.bl.position.set(-1.9, 0.6, 0.35); ROOMB.bl.position.copy(ROOMA.bl.position);
  // 1) Stadt bei Nacht
  if (t < T.ich) { const x = Math.min(bx(t), 1.8); const m = at(ICH, x, 0, 2.0, Math.PI / 2); if (bx(t) < 1.8) walkPose(m, t * 6, 0.85, 0.85); m.expr = "neutral";
    if (t > T.zu) { const u = smooth(T.zu, T.zu + 0.9, t); SBAG.position.y = lerp(3.8, 2.85, u); SBAG.scale.setScalar(lerp(0.75, 1, u)); }
    if (t > T.keiner) walkers(t, (xx, z) => !(z < 4 && Math.abs(xx - x) < 2), 2.1); else walkers(t, (xx, z) => !(z < 4 && Math.abs(xx - x) < 2));
    if (IN(T.zu - 0.4, T.keiner + 0.5, t)) { const w = at(WORKER, 2.5, 0, 4.35, 0); face(w, 3.0, 3.6); w.arms.forEach((a, i) => a.rotation.set(-2.7 + smooth(T.zu + 0.8, T.zu + 1.4, t) * 1.6, 0, i ? -0.25 : 0.25)); w.neck.rotation.x = -0.4; w.expr = "neutral"; }
    if (t > T.aber) { m.neck.rotation.y = -0.7 * smooth(T.aber, T.aber + 0.4, t); m.expr = "squint"; } }
  // 2) Kinderzimmer, Abend: Tuch drüber, Lea sagt gute Nacht
  if (IN(T.ich - 0.1, T.rutsch, t)) { const m = atMirror(ICH); m.expr = "neutral";
    const u = smooth(T.ich + 0.2, T.ich + 0.9, t); m.arms.forEach((a, i) => a.rotation.set(lerp(-2.5, -0.3, u), 0, i ? -0.2 : 0.2));
    if (t > T.gn - 0.3) { const k = smooth(T.gn - 0.3, T.gn + 0.3, t); m.neck.rotation.y = 1.2 * k; m.expr = "smile"; }
    const l = at(LEA0, BR + 2.15, UG, 1.1, -Math.PI / 2); l.expr = "smile"; l.talk = talkWho(t, "L"); if (t > T.gn) POSE.wave(l, t); }
  // 3) Nacht: Tuch rutscht, Junge wacht auf
  if (IN(T.rutsch - 0.1, T.bild, t)) { if (t < T.rE + 0.6) { lieBed(ICH); ROOMA.bl.position.set(-1.9, 0.82, 0.55); } else { const m = inBed(ICH); m.expr = "shock"; m.arms.forEach((a) => a.rotation.set(-0.8, 0, 0)); ROOMA.bl.position.set(-1.9, 0.66, 0.4); } }
  // 4) Spiegelbild bewegt sich nicht mit … und lächelt
  if (IN(T.bild - 0.1, T.morgen, t)) { const m = atMirror(ICH, 1.5); fearIdle(m, t);
    if (t > T.hebe && t < T.steht) { m.arms[1].rotation.set(-1.75 * smooth(T.hebe, T.hebe + 0.3, t), 0, -0.45 + Math.sin(t * 9) * 0.3); }
    if (t > T.sE7 + 0.1) { const u = smooth(T.sE7 + 0.1, T.sE7 + 0.5, t); m.arms.forEach((a, i) => a.rotation.set(lerp(-0.2, -2.4, u) + smooth(T.sE7 + 0.6, T.sE7 + 1.0, t) * 2.0, 0, i ? -0.2 : 0.2)); m.expr = "shock"; } }
  // Spiegelbild (Doppelgänger)
  if (IN(T.ich - 0.1, T.morgen, t) && ICH.root.visible && ICH.root.position.x > BR - 10) { mirrorPose(ICH, DOUBLE);
    if (t > T.bild + 0.5 && t < T.morgen) { resetPose(DOUBLE); DOUBLE.expr = "neutral"; DOUBLE.closed = 0; DOUBLE.root.rotation.set(0, Math.PI, 0); DOUBLE.root.position.set(MIRP[0], 0, ZW + 1.5);
      if (t > T.lae) { const k = smooth(T.lae, T.lae + 0.8, t); DOUBLE.expr = "smile"; DOUBLE.closed = 0.3 * k; DOUBLE.neck.rotation.z = 0.18 * k; DOUBLE.neck.rotation.x = 0.12 * k; } } }
  // 5) Küche am Morgen
  if (IN(T.morgen - 0.1, T.nacht2, t)) {
    const l = sitAt(LEA, 400 + 0.05, UG + seatY(LEA, 0.48), 1.45, Math.PI); l.expr = "neutral"; l.neck.rotation.x = 0.35; l.arms[1].rotation.set(-0.7, 0, 0.1);
    const wr = l.arms[0]; wr.rotation.set(-1.05 + Math.sin(t * 9) * 0.06, Math.sin(t * 5) * 0.1, -0.15); const h = handW(l, 0); PENCIL.visible = true; PENCIL.position.copy(h).add(V(0, 0.05, 0)); PENCIL.rotation.set(0.5, 0, -0.4);
    if (t > T.immer - 0.4) { const u = smooth(T.immer - 0.4, T.immer + 0.6, t); l.neck.rotation.set(lerp(0.35, -0.05, u), 0, 0.28 * u); l.expr = "smile"; l.closed = 0.25 * u; l.talk = talkWho(t, "L"); }
    if (t > T.mE + 0.2) { l.neck.rotation.set(-0.05, 0.25, 0.3); l.expr = "smile"; l.closed = 0.2; }
    const b = sitAt(ICH, 400 + 0.3, UG + seatY(ICH, 0.48), -0.25, 0); b.expr = t > T.links ? "fear" : "neutral"; b.arms.forEach((a) => a.rotation.set(-1.1, 0, 0));
    const a = at(MAMA, 400 - 1.2, UG, -1.5, Math.PI); a.arms.forEach((q, i) => q.rotation.set(-1.0, 0, i ? 0.2 : -0.2)); a.expr = "smile";
    if (IN(T.mama - 0.4, T.merkt + 0.6, t)) { const u = smooth(T.mama - 0.4, T.mama, t); face(a, 400.05, 1.45); a.root.rotation.y = lerp(Math.PI, a.root.rotation.y, u); a.talk = talkWho(t, "M"); a.arms[1].rotation.set(-1.4, 0, -0.3); }
    if (t > T.merkt + 0.6) { a.neck.rotation.z = Math.sin(t * 2) * 0.08; } }
  // 6) Nacht 2: Lea vor dem Spiegel
  if (IN(T.nacht2 - 0.1, T.wissen, t)) { const m = inBed(ICH); m.expr = "fear"; m.arms.forEach((a) => a.rotation.set(-0.7, 0, 0)); ROOMA.bl.position.set(-1.9, 0.66, 0.4);
    if (t < T.baldE + 0.3) { const l = at(LEA, BR + MX, UG, ZW + 0.42, Math.PI); l.expr = "neutral"; l.closed = 0.15; l.arms.forEach((a, i) => a.rotation.set(0.05, 0, i ? -0.06 : 0.06));
      if (IN(T.fl, T.bald, t)) { l.neck.rotation.x = -0.1; l.talk = 0.1 + Math.abs(Math.sin(t * 13)) * 0.12; }
      if (t > T.bald - 0.2) { const u = smooth(T.bald - 0.2, T.baldE, t); l.neck.rotation.y = -2.3 * u; l.expr = "smile"; l.closed = 0.35; l.talk = talkWho(t, "L"); } }
    else { const l = LEA; walkTo(l, W3(MX, 0, ZW + 0.42), W3(2.6, 0, 1.1), T.baldE + 0.3, T.wissen - 0.2, t, 5); l.expr = "smile"; l.neck.rotation.y = 0.0; } }
  // 7) Er reißt das Tuch weg – die echte Lea im Spiegel
  if (t >= T.wissen - 0.1) { const m = ICH;
    if (t < T.reisse) { const u = walkTo(m, W3(-1.3, 0, 1.2), W3(MIRP[0], 0, MIRP[1]), T.wissen, T.reisse - 0.1, t, 7); m.expr = "fear"; if (u >= 1) m.root.rotation.y = Math.PI; }
    else { atMirror(m, lerp(1.0, 1.5, ease.out(smooth(T.da - 0.05, T.da + 0.5, t)))); fearIdle(m, t); const r = smooth(T.reisse, T.reisse + 0.25, t) - smooth(T.reisse + 0.35, T.reisse + 0.8, t); m.arms[1].rotation.set(-2.2 * r - 0.3, 0, -0.9 * r); if (t > T.da) { m.expr = "shock"; m.arms.forEach((a) => a.rotation.set(-0.35, 0, 0)); } }
    if (t > T.da - 0.05) { const l = at(LEAR, MX, 0, ZW + 0.42, Math.PI); l.expr = "fear"; tears(l, t); l.arms.forEach((a, i) => a.rotation.set(-2.3, 0, i ? -0.45 : 0.45));
      if (t > T.haemmert) { const ph = ((t - T.haemmert) * 2.3) % 1; const hit = ph < 0.25 ? 1 - ph / 0.25 : smooth(0.4, 1, ph); l.arms.forEach((a, i) => a.rotation.set(-2.0 - 0.7 * hit, 0, i ? -0.4 : 0.4)); l.root.position.z += 0.05 * (1 - hit); l.expr = "shock"; l.talk = 0.6 + Math.abs(Math.sin(t * 7)) * 0.4;
        setCracks(Math.min(5, Math.floor((t - T.haemmert) * 2.3) + 1)); }
      if (t > T.hE) setCracks(5);
      if (t > T.knarrt) { const u = smooth(T.knarrt, T.knarrt + 0.6, t); l.root.position.x = MX - 0.45 * u; l.arms[1].rotation.set(-1.7, 0, -0.5 * u); l.arms[0].rotation.set(-0.3, 0, 0.3); l.expr = "shock"; } }
    if (t > T.knarrt + 0.2) { const u = walkTo(LEA, W3(2.6, 0, 1.1), W3(MIRP[0] + 0.45, 0, ZW + 1.92), T.knarrt + 0.2, T.jetzt - 0.1, t, 4.5); LEA.expr = "smile"; LEA.closed = 0.3;
      if (u >= 1) { LEA.root.rotation.y = Math.PI + 0.5; LEA.neck.rotation.set(-0.35, -0.3, 0.2); LEA.talk = talkWho(t, "L"); LEA.arms[0].rotation.set(-1.9, 0, 0.3); } } }
  if (t > T.reisse) mirrorPose(ICH, DOUBLE);
  if (t > T.knarrt + 0.2 && LEA.root.visible) { mirrorPose(LEA, LEAM); LEAM.talk = LEA.talk; }
  LADY.root.visible = true; resetPose(LADY); LADY.arms[1].rotation.set(-2.9, 0, -0.15); LADY.arms[0].rotation.set(-0.2, 0, 0.25); LADY.expr = "neutral";
  ALL.forEach((c) => { if (c.root.visible) faceUpdate(c, t); });
}
const TEARM2 = new THREE.MeshStandardMaterial({ color: "#7fd0ff", roughness: 0.05, emissive: "#2a7fbf", emissiveIntensity: 0.5 });
const TEARS = [0, 1, 2, 3].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), TEARM2); d.scale.set(0.7, 1.2, 0.6); d.visible = false; return d; });
function tears(c, t) { TEARS.forEach((d, i) => { c.mouth.parent.add(d); d.visible = true; const ph = (t * 0.8 + i * 0.27) % 1; d.position.set(i % 2 ? 0.17 : -0.17, -0.02 - ph * 0.3, 0.42 - ph * 0.04); }); }
// =====================================================================
// Kamera
// =====================================================================
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
const S = []; const shot = (s, e, f, o = {}) => { if (e > s) S.push({ s, e, f, ...o }); };
const faceCam = (c, dist, ang, dy, fov0 = 44, fov1 = 40, lookDy = 0, push = 0.85) => (lt, t, d) => { const h = headW(c); const yaw = c.root.rotation.y + c.neck.rotation.y * (c.mir ? -1 : 1); const dir = V(Math.sin(yaw + ang), 0, Math.cos(yaw + ang)); camSpline(lt, d, [h.clone().addScaledVector(dir, dist).add(V(0, dy, 0)), h.clone().addScaledVector(dir, dist * push).add(V(0, dy * 0.9, 0))], [h.clone().add(V(0, lookDy, 0))], ease.sine, fov0, fov1); };
const lookHead = (c, from0, from1, fov0, fov1, dy = 0, e = ease.sine) => (lt, t, d) => camSpline(lt, d, [from0, from1], [headW(c).add(V(0, dy, 0))], e, fov0, fov1);
const pov = (c, tgt, amp = 1, off = 1.15, fov = 56) => (lt, t, d) => { const h = headW(c), f = tgt.clone().sub(h).normalize(); camera.position.copy(h).addScaledVector(f, HR * c.sc * off); camera.position.y += Math.sin(t * 4.4) * 0.012 * amp;
  camera.up.set(0, 1, 0); camera.lookAt(tgt); hand(t, 0.008 * amp, 3); shakeCam(t, 0.0022 * amp); camera.fov = fov; camera.updateProjectionMatrix(); };
const TW = { town: 1 }, EVE = { room: "eve" }, NIGHT = { room: "night" }, KM = { kitchen: 1 };
// 1) Luftbild über die nächtliche Stadt → Sturzflug zum Jungen
shot(0, 2.7, (lt, t, d) => { const x = bx(t); camSpline(lt, d, [V(-48, 38, 9), V(-24, 13, 8), V(x - 2.5, 2.6, 8.0)], [V(-10, 4, 0), V(-8, 1.5, 2), V(x + 0.5, 1.3, 2.0)], ease.io, 60, 48); }, TW);
shot(2.7, T.glocke, (lt, t, d) => { const h = headW(ICH); camSpline(lt, d, [h.clone().add(V(2.6, 0.1, 1.4)), h.clone().add(V(2.0, 0.15, 1.1))], [h.clone().add(V(0, 0.05, 0))], ease.sine, 46, 42); }, TW);
// 2) Glocke, Uhr springt auf 22:00
shot(T.glocke, T.zu, (lt, t, d) => camSpline(lt, d, [V(PRI.gx + 5, 3.5, 10), V(PRI.gx + 3.6, 4.5, 8)], [V(PRI.gx, 12.6, -3.4), V(PRI.gx, 13.2, -3.4)], ease.out, 40, 32), { ...TW, clock: 1 });
// 3) Arbeiter deckt den Verkehrsspiegel zu
shot(T.zu, T.keiner, (lt, t, d) => camSpline(lt, d, [V(6.2, 1.4, 7.6), V(5.6, 1.6, 7.0)], [V(3.0, 2.6, 3.8)], ease.sine, 48, 44), TW);
// 4) Alle eilen nach Hause (Froschperspektive), dann der Junge schaut hin
shot(T.keiner, T.aber, (lt, t, d) => camSpline(lt, d, [V(4.6, 0.35, 5.8), V(4.2, 0.4, 5.4)], [V(0.5, 2.6, 2.0)], ease.sine, 58, 54), TW);
shot(T.aber, T.jemand, faceCam(ICH, 2.0, 0.6, 0.12, 42, 38, 0.05), TW);
shot(T.jemand, T.danach, (lt, t, d) => camSpline(lt, d, [V(-2, 15, 14), V(1, 11, 10)], [V(0, 0, 2), V(1.5, 0, 2.5)], ease.sine, 50, 46), TW);
shot(T.danach, T.ich, (lt, t, d) => camSpline(lt, d, [V(4.4, 0.6, 7.4), V(3.6, 1.2, 5.6)], [V(3.0, 2.4, 3.7)], ease.in, 44, 30), TW);
// 5) Kinderzimmer: Tuch drüber (Spiegelbild macht noch mit)
shot(T.ich, T.gn - 0.3, (lt, t, d) => camSpline(lt, d, [W3(MX + 1.35, 1.9, ZW + 2.4), W3(MX + 1.15, 1.85, ZW + 2.2)], [W3(MX - 0.1, 1.1, ZW - 0.4)], ease.sine, 52, 48), EVE);
shot(T.gn - 0.3, T.rutsch, faceCam(LEA0, 1.9, 0.0, 0.05, 44, 40, 0.0), EVE);
// 6) Nacht: Tuch rutscht, Uhr, Aufwachen
shot(T.ganz, T.rE + 0.1, (lt, t, d) => camSpline(lt, d, [W3(MX + 1.0, 0.75, ZW + 2.4), W3(MX + 0.8, 0.8, ZW + 2.1)], [W3(MX, 1.3, ZW), W3(MX, 1.05, ZW)], ease.sine, 46, 40), NIGHT);
shot(T.rutsch, T.ganz, (lt, t, d) => camSpline(lt, d, [W3(MX - 1.0, 1.15, ZW + 2.4), W3(MX - 0.7, 1.1, ZW + 2.1)], [W3(MX, 1.0, ZW)], ease.sine, 48, 44), NIGHT);
shot(T.rE + 0.1, T.rE + 0.75, (lt, t, d) => { camera.position.copy(W3(1.3, 2.2, -1.5)); camera.lookAt(W3(2.49, 2.3, -1.5)); camera.fov = 30 - lt * 3; camera.updateProjectionMatrix(); }, { ...NIGHT, roomClock: 23 * 60 + 47 });
shot(T.rE + 0.75, T.bild, lookHead(ICH, W3(-1.75, 1.45, -0.3), W3(-1.8, 1.4, -0.05), 46, 40), NIGHT);
// 7) Er winkt – das Spiegelbild nicht
shot(T.bild, T.hebe, (lt, t, d) => camSpline(lt, d, [W3(MX + 0.95, 1.8, ZW + 2.9), W3(MX + 0.8, 1.75, ZW + 2.7)], [W3(MX - 0.3, 1.15, ZW + 0.2)], ease.sine, 52, 48), NIGHT);
shot(T.hebe, T.steht, pov(ICH, W3(MX - 0.1, 1.0, ZW), 1, 1.15, 66), NIGHT);   // Ego: er hebt die Hand – das Spiegelbild nicht
shot(T.steht, T.sE7 + 0.3, (lt, t, d) => { const h = headW(DOUBLE); camSpline(lt, d, [W3(MX + 0.08, 1.52, ZW + 0.55), W3(MX + 0.05, 1.5, ZW + 0.25)], [h], ease.sine, 44, 36); }, NIGHT);
shot(T.sE7 + 0.3, T.morgen, (lt, t, d) => camSpline(lt, d, [W3(-1.6, 1.6, ZW + 2.7), W3(-1.4, 1.55, ZW + 2.5)], [W3(MX, 1.1, ZW + 0.6)], ease.sine, 52, 48), NIGHT);
// 8) Küche
shot(T.morgen, T.links, (lt, t, d) => camSpline(lt, d, [K3(-2.3, 2.2, 2.2), K3(-2.0, 2.0, 2.0)], [K3(0.1, 0.9, 0.5)], ease.sine, 50, 46), KM);
shot(T.links, T.spange, (lt, t, d) => { const h = handW(LEA, 0); camSpline(lt, d, [h.clone().add(V(0.35, 0.55, -0.6)), h.clone().add(V(0.28, 0.48, -0.5))], [h.clone().add(V(0, -0.02, 0))], ease.sine, 42, 38); }, KM);
shot(T.spange, T.mama, faceCam(LEA, 2.0, 0.85, 0.15, 40, 36, 0.12), KM);
shot(T.mama, T.immer, faceCam(MAMA, 2.0, -0.8, 0.05, 44, 40, 0.05), KM);
shot(T.immer, T.merkt, faceCam(LEA, 1.9, -0.15, -0.1, 42, 36, 0.02, 0.8), KM);
shot(T.aber12, T.mE + 0.3, faceCam(LEA, 1.7, 0.15, 0.0, 40, 32, 0.02, 0.8), KM);
shot(T.merkt, T.aber12, (lt, t, d) => camSpline(lt, d, [K3(1.85, 2.1, -1.95), K3(1.7, 2.05, -1.8)], [K3(0.05, 0.95, 1.45)], ease.sine, 50, 46), KM);
shot(T.mE + 0.3, T.nacht2, faceCam(LEA, 2.3, 0.6, 0.05, 44, 36, 0.02, 0.7), KM);
// 9) Nacht 2: Lea vor dem verhängten Spiegel
shot(T.nacht2, T.barfuss, (lt, t, d) => { camSpline(lt, d, [W3(-1.75, 1.32, 0.95), W3(-1.65, 1.3, 0.8)], [W3(MX, 0.85, ZW + 0.4)], ease.sine, 48, 42); hand(t, 0.006); }, { ...NIGHT, hideIch: 1 });
shot(T.barfuss, T.drei, (lt, t, d) => camSpline(lt, d, [W3(MX - 0.55, 0.22, ZW + 1.25), W3(MX - 0.45, 0.2, ZW + 1.05)], [W3(MX, 0.1, ZW + 0.42)], ease.sine, 44, 40), NIGHT);
shot(T.drei, T.fl, (lt, t, d) => { camera.position.copy(W3(1.3, 2.2, -1.5)); camera.lookAt(W3(2.49, 2.3, -1.5)); camera.fov = 30 - lt * 3; camera.updateProjectionMatrix(); }, { ...NIGHT, roomClock: 3 * 60 });
shot(T.fl, T.bald, lookHead(LEA, W3(MX - 1.35, 1.12, ZW + 0.1), W3(MX - 1.25, 1.12, ZW + 0.12), 52, 48, 0), NIGHT);
shot(T.bald, T.baldE + 0.3, lookHead(LEA, W3(MX - 1.0, 1.2, ZW + 1.75), W3(MX - 0.7, 1.15, ZW + 1.35), 46, 38, 0), NIGHT);
shot(T.baldE + 0.3, T.wissen, (lt, t, d) => camSpline(lt, d, [W3(-0.6, 1.9, 2.3), W3(-0.4, 1.85, 2.2)], [W3(1.4, 0.9, 0.4)], ease.sine, 54, 50), NIGHT);
// 10) Tuch weg – die echte Lea
shot(T.wissen, T.reisse - 0.3, pov(ICH, W3(MX, 1.2, ZW), 1.3, 0.75, 60), NIGHT);   // Ego: zitternd zum verhängten Spiegel
shot(T.reisse - 0.3, T.da, (lt, t, d) => { camSpline(lt, d, [W3(MX - 1.5, 1.35, ZW + 2.0), W3(MX - 1.35, 1.35, ZW + 1.85)], [W3(MX + 0.45, 1.1, ZW + 0.35)], ease.out, 52, 48); shakeCam(t, 0.004 * Math.exp(-(t - T.reisse - 0.25) * 3)); }, NIGHT);
shot(T.da, T.haemmert, (lt, t, d) => camSpline(lt, d, [W3(MX + 1.3, 1.8, ZW + 2.3), W3(MX + 1.05, 1.65, ZW + 2.0)], [W3(MX, 1.0, ZW - 0.4)], ease.out, 50, 44), NIGHT);
shot(T.haemmert, T.knarrt, (lt, t, d) => { camSpline(lt, d, [W3(MX + 0.05, 1.05, ZW + 0.55), W3(MX + 0.03, 1.08, ZW + 0.42)], [headW(LEAR).add(V(0, 0.05, 0))], ease.sine, 46, 40); const ph = ((t - T.haemmert) * 2.3) % 1; shakeCam(t, ph < 0.15 ? 0.004 : 0); }, NIGHT);
// 11) Hinter mir knarrt der Boden …
shot(T.knarrt, T.jetzt, pov(ICH, W3(MX + 0.15, 1.0, ZW), 1.7), NIGHT);   // Ego: im Spiegel taucht sie hinter ihm auf
shot(T.jetzt, T.jE + 0.6, (lt, t, d) => { const h = headW(ICH), l = headW(LEA); camera.fov = 58; camSpline(lt, d, [W3(MX + 0.95, 1.3, ZW + 0.22), W3(MX + 0.85, 1.3, ZW + 0.3)], [h.clone().lerp(l, 0.5)], ease.sine, 58, 52); }, NIGHT);
shot(T.jE + 0.6, DURATION + 1, (lt, t, d) => camSpline(lt, d, [W3(MX + 1.3, 1.9, ZW + 3.2), W3(MX, 2.3, ZW + 3.4), W3(MX - 1.3, 2.5, ZW + 3.2)], [W3(MX, 1.1, ZW - 0.2)], ease.io, 52, 56), { ...NIGHT, fadeEnd: 1 });
// =====================================================================
// Rendern
// =====================================================================
const SKYMOON = glow("#e8f0ff", 70, 0.9); SKYMOON.position.set(-260, 210, -520); TOWN.add(SKYMOON);
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.05; g.warm.value = 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.45;
  cast(t); clothAt(t);
  const ug = !s.town; const town = !!s.town;
  // Nachtstadt
  sunAt(0, 2, 30); sun.intensity = town ? 0.35 : 0.2; sun.color.set("#9fb4ff"); hemi.intensity = town ? 0.18 : 0.25; hemi.color.set("#8aa0e0"); TOWN.environmentIntensity = town ? 0.12 : 0.1;
  TOWN.userData.sky.material.color.set("#1a2552"); TOWN.fog.color.set("#0c1330"); SKYMOON.visible = town;
  BLD.forEach((b) => (b.nightM.emissiveIntensity = 1.25)); LAMPS.forEach((L) => (L.l.intensity = town ? 9 : 0));
  // Uhrturm: 21:59 → 22:00
  drawClock(BCLK, t < T.glocke + 0.3 ? 21 * 60 + 59 : 22 * 60, true); BELL.rotation.z = t > T.glocke + 0.3 && t < T.keiner + 1 ? Math.sin((t - T.glocke) * 6) * 0.35 * Math.exp(-(t - T.glocke) * 0.4) : 0;
  // Zimmerlicht
  const night = s.room === "night", eve = s.room === "eve";
  for (const R of [ROOMA, ROOMB]) { R.ceil.intensity = eve ? 5 : 0; R.lampL.intensity = eve ? 2.5 : night ? 0.35 : 0; R.moonL.intensity = night ? 3.2 : eve ? 0.8 : 0; R.win.material.color.set(night || eve ? "#16224e" : "#ffe6b0"); R.moon.visible = true; ROOMB.bl.position.copy(ROOMA.bl.position); }
  setClock(s.roomClock || 23 * 60 + 47);
  if (night) { g.vig.value = 0.62; g.sat.value = 0.85; g.dark.value = 0.12; }
  if (s.kitchen) { g.warm.value = 0.12; g.vig.value = 0.35; }
  if (town) { g.vig.value = 0.5; g.dark.value = 0.1; g.sat.value = 0.9; }
  if (s.fadeEnd) g.dark.value = lerp(0.12, 0.55, smooth(T.jE + 1.5, DURATION, t));
  // Doppelgänger nur zwischen Tuch-Szene und Morgen sichtbar
  if (!IN(T.ich - 0.1, T.morgen, t) && t <= T.reisse) DOUBLE.root.visible = false;
  if (s.hideIch) ICH.root.visible = false;
  TOWN.updateMatrixWorld(true);
  s.f(lt, t, d);
  const fl = (t0, dur, k, col) => { if (t > t0 - 0.02 && t < t0 + dur) { g.flash.value = Math.max(g.flash.value, k * (1 - (t - t0) / dur)); g.flashCol.value.set(col); } };
  fl(T.da, 0.25, 0.35, "#ffffff"); fl(T.jetzt, 0.2, 0.25, "#ff2040");
  camera.near = 0.03; camera.far = 2000; camera.updateProjectionMatrix();
  bloom.strength = town ? 0.55 : 0.3; bloom.threshold = 0.85;
  rpass.scene = TOWN; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(TOWN, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
