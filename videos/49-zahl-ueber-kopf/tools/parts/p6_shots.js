// =====================================================================
// Video 49 „Die Zahl über meinem Kopf“ – Figuren, Kamera, Rendern (reine Funktion von t)
// =====================================================================
const lip = (t) => ENVV[Math.min(ENVV.length - 1, Math.max(0, Math.floor(t * 30)))] || 0;
const talkWho = (t, who) => (TALK.some((q) => q.who === who && t >= q.s && t < q.e + 0.05) ? 0.05 + lip(t) * 0.75 : 0);
const ALL = [...blocks.filter((c) => c !== LADY)];
function show(c) { c.root.visible = true; resetPose(c); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); c.closed = 0; return c; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
function sitAt(c, x, y, z, yaw) { at(c, x, y, z, yaw); c.legs.forEach((l) => (l.rotation.x = -1.45)); return c; }
const seatY = (c, seat) => seat - 0.84 * c.sc;
function walkTo(c, a, b, t0, t1, t, sp = 7) { const u = clamp((t - t0) / (t1 - t0)); const p = a.clone().lerp(b, u); const d = b.clone().sub(a); at(c, p.x, p.y, p.z, Math.atan2(d.x, d.z)); if (u > 0 && u < 1) walkPose(c, t * sp + c.o.seed, 0.9, 0.9); return u; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const handW = (c, i = 1) => { c.root.updateMatrixWorld(true); return c.arms[i].localToWorld(V(0, -1.0, 0.05)); };
const IN = (a, b, t) => t >= a && t < b;
const face = (c, x, z) => (c.root.rotation.y = Math.atan2(x - c.root.position.x, z - c.root.position.z));
const UG = UGY;
const C3 = (x, y, z) => V(x, UG + y, z), K3 = (x, y, z) => V(400 + x, UG + y, z), O3 = (x, y, z) => V(500 + x, UG + y, z);
const TEARM2 = new THREE.MeshStandardMaterial({ color: "#7fd0ff", roughness: 0.05, emissive: "#2a7fbf", emissiveIntensity: 0.5 });
const TEARS = [0, 1, 2, 3].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), TEARM2); d.scale.set(0.7, 1.2, 0.6); d.visible = false; return d; });
function tears(c, t) { TEARS.forEach((d, i) => { c.mouth.parent.add(d); d.visible = true; const ph = (t * 0.8 + i * 0.27) % 1; d.position.set(i % 2 ? 0.17 : -0.17, -0.02 - ph * 0.3, 0.42 - ph * 0.04); }); }
// ---------- Passanten mit Zahlen ----------
const LANES = [[0.9, 1], [2.9, -1], [13.0, 1], [14.8, -1]];  // Gehwege; Fahrbahn z 5–11
function walkers(t, keep = () => true, sp = 1.0, tags = true) {
  CROWD.forEach((c, i) => { const [z, dir] = LANES[i % 4]; const x0 = -27 + Math.floor(i / 4) * 8 + (i % 4) * 2.3; const x = ((x0 + dir * sp * t + 30) % 80 + 80) % 80 - 30;
    if (!keep(x, z, i)) return; at(c, x, 0, z, dir > 0 ? Math.PI / 2 : -Math.PI / 2); walkPose(c, t * 5.5 * sp + i, 0.85, 0.85); if (tags) numTag(c, crowdNum(i)); });
}
const ICHP = V(2.0, 0, 3.7);   // Hauptfigur auf dem Platz vor dem Rathaus
// ---------- Besetzung ----------
const BAEP = V(-1.7, 0, 15.2), LEHP = V(6.5, 0, 14.6), NACP = V(12, 0, 14.4), FREP = V(-6.5, 0, 14.6);
const W3 = (x, y, z) => V(BR + x, UG + y, z);
const MIRP = [MX, ZW + 1.0];   // Platz vor dem Spiegel
function mirrorPose(src, dst) { show(dst); dst.root.position.set(src.root.position.x - BR, src.root.position.y - UG, src.root.position.z); dst.root.rotation.copy(src.root.rotation);
  dst.legs.forEach((l, i) => l.rotation.copy(src.legs[i].rotation)); dst.arms.forEach((a, i) => a.rotation.copy(src.arms[i].rotation)); dst.neck.rotation.copy(src.neck.rotation); dst.expr = src.expr; dst.closed = src.closed; }
const pop = (t, t0) => smooth(t0, t0 + 0.35, t);
const nope = (c, t) => { c.neck.rotation.y = Math.sin(t * 11 + c.o.seed) * 0.45; c.arms.forEach((a, i) => a.rotation.set(-1.5, 0, i ? -0.6 : 0.6)); c.expr = "fear"; };
const noCrowdNear = (P, r = 1.8) => (x, z) => !(Math.abs(x - P.x) < r && Math.abs(z - P.z) < r);
const myNum = (t) => (t < T.mE + 0.45 ? 0 : t < T.zwei + 0.2 ? 1 : t < T.fuenf + 0.2 ? 2 : t < T.zwanzig + 0.2 ? 5 : t < T.springt ? 20 : 21);
const DANN = () => T.dann;  // ab „Dann jeden …“ wieder in der Stadt
function cast(t) {
  ALL.forEach((c) => { c.root.visible = false; }); DOUBLE.root.visible = false; hideTags(); TEARS.forEach((d) => (d.visible = false));
  [FORM, NEWS, CLIP, PROTEST, PILE, CNTM, RAIN, CAR, BALLOT].forEach((o) => (o.visible = false));
  const town = t < T.spiegel || t >= T.dann;
  if (town) {
    const tt = IN(T.abo, T.warb, t) ? T.abo : t;   // 4. Wand: die Stadt friert ein
    const keep = (x, z) => noCrowdNear(ICHP)(x, z) && noCrowdNear(BAEP)(x, z) && noCrowdNear(LEHP)(x, z) && noCrowdNear(NACP)(x, z) && noCrowdNear(FREP)(x, z);
    if (!IN(T.morgen, T.abo, t) && !IN(T.schwoer, T.spiegel, t) && !IN(T.beneid, T.morgen, t)) walkers(tt, keep);
    if (IN(T.jemehr, T.spiegel, t)) CROWD.slice(10, 22).forEach((c, i) => { const p = at(c, -7 + i * 1.5, 0, i % 2 ? 0.6 : 3.3, 0); face(p, ICH.root.position.x, ICH.root.position.z); p.expr = i % 3 ? "squint" : "angry"; numTag(p, crowdNum(i + 10)); });
    // Verdächtige / Zahlen-Träger
    const bk = at(BAECKER, BAEP.x, 0, BAEP.z, Math.PI); bk.expr = "smile"; numTag(bk, 3, { pop: t < T.baecker + 0.4 ? 0 : t < T.lehrerin ? pop(t, T.baecker + 0.45) : 1 });
    const le = at(LEHRERIN, LEHP.x, 0, LEHP.z, Math.PI); le.expr = "squint"; numTag(le, 12, { pop: t < T.lehrerin + 0.4 ? 0 : t < T.nachbar ? pop(t, T.lehrerin + 0.45) : 1 });
    const na = at(NACHBAR, NACP.x, 0, NACP.z, Math.PI); na.expr = "angry"; numTag(na, 47, { pop: t < T.nachbar + 0.5 ? 0 : t < T.mir ? pop(t, T.nachbar + 0.55) : 1 });
    const fr = at(FREUND, FREP.x, 0, FREP.z, Math.PI); fr.expr = "smile"; numTag(fr, 2);
    // ich
    const b = at(ICH, ICHP.x, 0, ICHP.z, 0.35); b.expr = "neutral"; b.neck.rotation.y = Math.sin(t * 0.8) * 0.15;
    let n = myNum(t), glow = 1.6, size = 1, pp = 1;
    if (IN(T.mir, T.morgen, t)) { glow = 2.2 + Math.sin(t * 6) * 0.4; size = 1.15; b.expr = t > T.null ? "laugh" : "smile"; b.neck.rotation.x = -0.15; }
    if (IN(T.beneid, T.morgen, t)) { b.expr = "laugh"; b.arms.forEach((a, i) => a.rotation.set(-0.3, 0, i ? -1.1 : 1.1)); b.root.position.y += Math.abs(Math.sin(t * 4)) * 0.03;
      CROWD.slice(0, 9).forEach((c, i) => { const ang = -1.3 + i * 0.33, r = 2.6 + (i % 3) * 0.7; const p = at(c, ICHP.x + Math.sin(ang) * r, 0, ICHP.z + Math.cos(ang) * r, 0); face(p, ICHP.x, ICHP.z); p.expr = i % 2 ? "squint" : "angry"; p.arms.forEach((a, k) => a.rotation.set(-0.4, 0, k ? -0.7 : 0.7)); numTag(p, crowdNum(i)); }); }
    if (IN(T.morgen, T.eins, t)) { b.expr = "neutral"; b.root.rotation.y = 0.2; if (t > T.mE + 0.45) { pp = pop(t, T.mE + 0.45); b.expr = "fear"; } }
    if (IN(T.eins, T.abo, t)) { b.expr = "shock"; b.arms.forEach((a, i) => a.rotation.set(-2.9, 0, i ? -0.5 : 0.5)); glow = 2.0 + Math.sin(t * 14) * 0.6; size = 1.15; }
    if (IN(T.abo, T.warb, t)) { b.expr = "smile"; const u = smooth(T.abo, T.abo + 0.5, t); b.root.rotation.y = lerp(0.35, -1.25, u); b.arms[1].rotation.set(-1.55 * u, 0, -0.15); b.neck.rotation.set(-0.05, 0, 0.08 * Math.sin(t * 3)); }
    if (IN(T.warb, T.schwoer, t)) { glow = 1.8; const tgt = t < T.bfreund ? BAEP : t < T.nachb2 ? FREP : NACP; const P = tgt.clone().add(V(0.2, 0, -1.25));
      const t0 = t < T.bfreund ? T.warb : t < T.nachb2 ? T.bfreund : T.nachb2; walkTo(ICH, P.clone().add(V(-1.8, 0, -1.4)), P, t0, t0 + 0.45, t, 9); if (t > t0 + 0.45) face(ICH, tgt.x, tgt.z); b.expr = "angry"; b.arms[1].rotation.set(-1.6, 0, -0.1);
      const sus = t < T.bfreund ? bk : t < T.nachb2 ? fr : na; if (t > t0 + 0.35) nope(sus, t); }
    if (IN(T.schwoer, T.tag, t)) { b.expr = "fear"; b.neck.rotation.x = 0.35; b.arms.forEach((a, i) => a.rotation.set(0.05, 0, i ? -0.12 : 0.12)); }
    if (IN(T.tag, T.jemehr, t)) { b.expr = t > T.zwanzig ? "shock" : "fear"; glow = 2.0; const k = [T.zwei, T.fuenf, T.zwanzig].find((x) => t > x + 0.2 && t < x + 0.55); if (k) pp = pop(t, k + 0.2); if (t > T.zwanzig) b.arms.forEach((a, i) => a.rotation.set(-2.9, 0, i ? -0.5 : 0.5)); }
    if (IN(T.jemehr, T.spiegel, t)) { walkTo(ICH, V(-7, 0, 1.95), V(9, 0, 1.95), T.jemehr, T.spiegel, t, 6); b.expr = t > T.traue ? "angry" : "squint"; b.neck.rotation.y = Math.sin(t * 2.2) * 0.7; }
    if (IN(T.dann, T.nach47, t)) { const k = Math.min(3, Math.floor((t - T.dann) / ((T.nach47 - T.dann) / 3))); const P = [BAEP, FREP, NACP][k]; at(ICH, P.x + 0.2, 0, P.z - 1.25, 0); b.expr = "angry"; b.arms[1].rotation.set(-1.6, 0, -0.1); n = 20 + k; glow = 2.0; }
    if (IN(T.nach47, T.frage, t)) { b.root.visible = false; na.expr = "angry"; na.arms[1].rotation.set(-2.6 + Math.sin(t * 12) * 0.25, 0, -0.4); na.arms[0].rotation.set(-0.3, 0, 0.5); na.neck.rotation.y = Math.sin(t * 3) * 0.2; }
    if (t >= T.frage) { at(ICH, ICHP.x, 0, ICHP.z, 0.35); b.expr = "neutral"; n = 21; glow = 1.6; }
    numTag(b, n, { glow, size, pop: pp });
  } else {
    // Zimmer mit Spiegel (abends)
    const b = ICH; const u = walkTo(b, W3(3.6, 0, 1.1), W3(MIRP[0], 0, MIRP[1]), T.spiegel - 0.1, T.spiegel + 1.6, t, 6); if (u >= 1) { b.root.rotation.y = Math.PI; }
    b.expr = "fear"; b.neck.rotation.x = 0.05;
    let n = 21, glow = 1.6, pp = 1;
    if (IN(T.springt, T.genau, t)) { n = 20 + Math.floor(t * 7) % 2; glow = 2.2; }
    if (IN(T.genau, T.mensch, t)) { pp = 0.4 + 0.6 * pop(t, T.genau); glow = 2.4; b.expr = "shock"; }
    if (t >= T.mensch) { b.expr = "fear"; tears(b, t); glow = 1.2 + (Math.sin(t * 23) > 0.2 ? 1.2 : 0); b.neck.rotation.x = 0.2; b.arms.forEach((a, i) => a.rotation.set(0.05, 0, i ? -0.1 : 0.1)); }
    if (t >= T.versteh) { b.expr = "shock"; tears(b, t); }
    if (t >= T.dich) { b.expr = "fear"; b.neck.rotation.x = 0; }
    numTag(b, n, { glow, pop: pp });
    mirrorPose(b, DOUBLE); numTag(DOUBLE, n, { glow, pop: pp });
  }
  LADY.root.visible = true; resetPose(LADY); LADY.arms[1].rotation.set(-2.9, 0, -0.15); LADY.arms[0].rotation.set(-0.2, 0, 0.25); LADY.expr = "neutral";
  ALL.forEach((c) => { if (c.root.visible) faceUpdate(c, t); }); if (DOUBLE.root.visible) faceUpdate(DOUBLE, t);
}
// =====================================================================
// Kamera
// =====================================================================
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
const S = []; const shot = (s, e, f, o = {}) => { if (e > s) S.push({ s, e, f, ...o }); };
const faceCam = (c, dist, ang, dy, fov0 = 44, fov1 = 40, lookDy = 0, push = 0.85) => (lt, t, d) => { const h = headW(c); const yaw = c.root.rotation.y + c.neck.rotation.y; const dir = V(Math.sin(yaw + ang), 0, Math.cos(yaw + ang)); camSpline(lt, d, [h.clone().addScaledVector(dir, dist).add(V(0, dy, 0)), h.clone().addScaledVector(dir, dist * push).add(V(0, dy * 0.9, 0))], [h.clone().add(V(0, lookDy, 0))], ease.sine, fov0, fov1); };
const fixed = (p0, p1, tg, fov0 = 50, fov1 = fov0, e = ease.sine) => (lt, t, d) => camSpline(lt, d, [p0, p1], [tg], e, fov0, fov1);
const TW = { town: 1 }, IN_ = { room: 1 }, EVE = { room: 1, eve: 1 };
// Wischschwenk: Kamera fährt langsam, Blickziel reißt in 0,25 s vom alten zum neuen Ziel
const whip = (p0, p1, from, to, fov0 = 46, fov1 = 42) => (lt, t, d) => { const u = ease.sine(clamp(lt / d)), w = ease.out(clamp(lt / 0.25)); camera.position.copy(p0.clone().lerp(p1, u)); camera.up.set(0, 1, 0); camera.lookAt(from().clone().lerp(to(), w)); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); };
const DRONE = (lt, t, d) => camSpline(lt, d, [V(-46, 24, 8), V(-26, 14, 8.5), V(-8, 6.5, 9.5)], [V(-20, 0, 7), V(-6, 0, 6), V(ICHP.x, 1.0, ICHP.z)], ease.io, 60, 50);
// 1) Drohnenflug über die Stadt → schneller Push-in auf mich
shot(0, T.wie, DRONE, TW);
shot(T.wie, T.baecker, (lt, t, d) => { const h = headW(ICH); camSpline(lt, d, [V(-8, 6.5, 9.5), h.clone().add(V(-1.2, 1.0, 5.0)), h.clone().add(V(0.6, 0.3, 2.2))], [V(ICHP.x, 1.0, ICHP.z), h.clone().add(V(0, 0.35, 0))], ease.io, 50, 40); }, TW);
// 2) Bäcker / Lehrerin / Nachbar – Wischschwenks, Zahlen ploppen auf
const top = (c) => () => headW(c).add(V(0, 0.45, 0));
shot(T.baecker, T.lehrerin, whip(V(-0.8, 1.6, 11.4), V(-1.2, 1.55, 12.2), () => headW(ICH), top(BAECKER), 44, 40), TW);
shot(T.lehrerin, T.nachbar, whip(V(5.6, 1.6, 11.6), V(6.0, 1.55, 12.3), top(BAECKER), top(LEHRERIN), 44, 40), TW);
shot(T.nachbar, T.mir, whip(V(11.0, 1.6, 11.4), V(11.5, 1.55, 12.2), top(LEHRERIN), top(NACHBAR), 44, 38), TW);
// 3) „Null“ – Heldenshot von unten
shot(T.mir, T.beneid, (lt, t, d) => { const h = headW(ICH); camSpline(lt, d, [h.clone().add(V(0.5, -1.05, 2.0)), h.clone().add(V(0.3, -1.0, 1.55))], [h.clone().add(V(0, 0.55, 0))], ease.sine, 52, 46); }, TW);
// 4) Alle beneiden mich – Orbit
shot(T.beneid, T.morgen, (lt, t, d) => { const u = ease.sine(clamp(lt / d)); const a = -0.6 + u * 1.5, h = headW(ICH); camera.position.set(ICHP.x + Math.sin(a) * 4.2, 2.1 - u * 0.4, ICHP.z + Math.cos(a) * 4.2); camera.up.set(0, 1, 0); camera.lookAt(h.clone().add(V(0, 0.2, 0))); camera.fov = 48; camera.updateProjectionMatrix(); }, TW);
// 5) „Bis heute Morgen“ – ruhiger Push-in, Ding, Crash-Zoom auf die Zahl
shot(T.morgen, T.mE + 0.4, (lt, t, d) => { const h = headW(ICH); camSpline(lt, d, [h.clone().add(V(1.6, 0.5, 3.6)), h.clone().add(V(1.3, 0.45, 3.0))], [h.clone().add(V(0, 0.3, 0))], ease.sine, 46, 44); }, { ...TW, quiet: 1 });
shot(T.mE + 0.4, T.eins, (lt, t, d) => { const h = headW(ICH), g = h.clone().add(V(0, ICH.sc * 1.45, 0)); camSpline(lt, d, [h.clone().add(V(0.6, 0.6, 3.0)), g.clone().add(V(0.05, 0.02, 0.85))], [g], (x) => ease.out(clamp(x * 3)), 46, 40); }, { ...TW, quiet: 1 });
// 6) „EINS?! WER WAR DAS?!“ – Nahaufnahme mit Wackeln
shot(T.eins, T.abo, (lt, t, d) => { faceCam(ICH, 1.9, 0.15, 0.25, 50, 44, 0.25, 0.85)(lt, t, d); shakeCam(t, 0.012); }, TW);
// 6b) 4. Wand: Stadt friert ein, ich rede mit dir
shot(T.abo, T.warb, (lt, t, d) => { const h = headW(ICH); camSpline(lt, d, [h.clone().add(V(-2.4, 0.15, 1.0)), h.clone().add(V(-1.9, 0.12, 0.8))], [h.clone().add(V(0, 0.05, 0))], ease.sine, 44, 40); }, { ...TW, freeze: 1 });
// 7) Verdächtige – Handheld-Verfolgung über die Schulter, Wischschwenks
const susCam = (P, prev) => whip(P.clone().add(V(-1.0, 1.45, -3.6)), P.clone().add(V(-0.6, 1.4, -2.9)), prev, () => headW(ICH).lerp(P.clone().add(V(0, 1.3, 0)), 0.75), 48, 44);
shot(T.warb, T.bfreund, (lt, t, d) => { susCam(BAEP, () => headW(ICH))(lt, t, d); hand(t, 0.03); }, TW);
shot(T.bfreund, T.nachb2, (lt, t, d) => { susCam(FREP, () => BAEP.clone().add(V(0, 1.3, 0)))(lt, t, d); hand(t, 0.03, 2); }, TW);
shot(T.nachb2, T.schwoer, (lt, t, d) => { susCam(NACP, () => FREP.clone().add(V(0, 1.3, 0)))(lt, t, d); hand(t, 0.03, 3); }, TW);
// 8) Alle schwören – Top-down, allein auf dem Platz
shot(T.schwoer, T.tag, (lt, t, d) => { const u = ease.sine(clamp(lt / d)); camera.position.set(ICHP.x + 0.01, 6 + u * 10, ICHP.z + 0.3); camera.up.set(Math.sin(u * 1.2), 0, -Math.cos(u * 1.2)); camera.lookAt(V(ICHP.x, 0, ICHP.z)); camera.fov = 50; camera.updateProjectionMatrix(); }, TW);
// 8a) Zwei. Fünf. Zwanzig. – Zoom-Stöße auf die Zahl
shot(T.tag, T.jemehr, (lt, t, d) => { const h = headW(ICH); const kick = [T.zwei, T.fuenf, T.zwanzig].reduce((a, x) => a + (t > x + 0.2 ? Math.exp(-(t - x - 0.2) * 5) : 0), 0) + [T.zwei, T.fuenf, T.zwanzig].filter((x) => t > x + 0.2).length * 0.35;
  camSpline(lt, d, [h.clone().add(V(0.4, 0.55, 2.9)), h.clone().add(V(0.3, 0.5, 2.5))], [h.clone().add(V(0, 0.55, 0))], ease.sine, 50 - kick * 7, 50 - kick * 7); shakeCam(t, 0.004 * kick); }, { ...TW, quiet: 1 });
// 8b) Ich traue keinem mehr – Handheld vor mir her, alle starren
shot(T.jemehr, T.spiegel, (lt, t, d) => { const h = headW(ICH); camera.position.copy(h.clone().add(V(2.6, 0.35, 0.9))); camera.up.set(0, 1, 0); camera.lookAt(h.clone().add(V(-0.6, -0.1, 0))); camera.fov = 52; camera.updateProjectionMatrix(); hand(t, 0.04); }, TW);
// 9) Abends vorm Spiegel – Fahrt durch die Tür
shot(T.spiegel, T.springt, fixed(W3(2.75, 1.55, 1.2), W3(1.6, 1.5, 1.6), W3(MX, 1.1, ZW), 56, 48), EVE);
// 10) Die Zahl springt – Vertigo auf das Spiegelbild
shot(T.springt, T.mensch, (lt, t, d) => { const u = ease.io(clamp(lt / d)); const h = headW(DOUBLE); const f = lerp(26, 41, u); const dist = 4.0 * Math.tan(13 * Math.PI / 180) / Math.tan(f / 2 * Math.PI / 180);
  camera.position.copy(V(BR + MX + 0.9, UG + 1.5, ZW - 1.0 + dist)); camera.up.set(0, 1, 0); camera.lookAt(h); camera.fov = f; camera.updateProjectionMatrix(); }, EVE);
// 11) „… bin ich“ – zieht langsam raus
shot(T.mensch, T.versteh, (lt, t, d) => { const h = headW(DOUBLE); camSpline(lt, d, [h.clone().add(V(0.15, 0.05, 1.15)), W3(MX + 0.5, 1.6, 1.9)], [h.clone(), W3(MX, 1.1, ZW)], ease.sine, 40, 50); }, EVE);
// 12) Twist: „Und dann verstehe ich es“ – schneller Push-in aufs Spiegelbild
shot(T.versteh, T.dich, (lt, t, d) => { const h = headW(DOUBLE); camSpline(lt, d, [W3(MX + 0.85, 1.5, 0.2), W3(MX + 0.7, 1.45, -0.4)], [h.clone()], ease.out, 42, 34); }, EVE);
// 13) „… wie viele DU hasst“ – Orbit um mich im Zimmer
shot(T.dich, T.erst, (lt, t, d) => { const u = ease.sine(clamp(lt / d)); const h = headW(ICH); const a = 0.5 - u * 1.2; camera.position.copy(h.clone().add(V(Math.sin(a) * 1.9, 0.3, Math.cos(a) * 1.9))); camera.up.set(0, 1, 0); camera.lookAt(h.clone().add(V(0, 0.15, 0))); camera.fov = 48; camera.updateProjectionMatrix(); }, EVE);
// 14) „Erst mich selbst“ – Gesicht im Spiegel
shot(T.erst, T.dann, (lt, t, d) => { const h = headW(DOUBLE); camSpline(lt, d, [W3(MX + 0.75, 1.5, -0.2), W3(MX + 0.6, 1.48, -0.6)], [h.clone()], ease.sine, 40, 36); }, EVE);
// 15) „Dann jeden, den ich verdächtigt habe“ – Wischschwenks, meine Zahl steigt
const sus3 = (k) => (lt, t, d) => { const P = [BAEP, FREP, NACP][k]; const prev = k ? [BAEP, FREP][k - 1].clone().add(V(0, 1.3, 0)) : headW(ICH); susCam(P, () => prev)(lt, t, d); };
{ const L = (T.nach47 - T.dann) / 3; for (let k = 0; k < 3; k++) shot(T.dann + k * L, T.dann + (k + 1) * L, sus3(k), TW); }
// 16) Der Nachbar hasst einfach jeden – Nahaufnahme
shot(T.nach47, T.frage, faceCam(NACHBAR, 2.4, 0.1, 0.35, 48, 42, 0.3), TW);
// 17) Frage an dich – Blick in die Kamera, harter Schnitt zurück zum Anfang (Loop)
shot(T.frage, T.frage + 1.9, (lt, t, d) => { const h = headW(ICH); faceCam(ICH, 2.3, 0.0, 0.35, 46, 40, 0.3, 0.8)(lt, t, d); }, TW);
shot(T.frage + 1.9, DURATION + 1, DRONE, TW);
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.12; g.warm.value = 0.04; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.3;
  cast(t);
  const town = !!s.town;
  // Tag (Regen: grau)
  sunAt(0, 2, 45); sun.intensity = s.room ? 0 : s.rain ? 0.7 : 2.1; sun.color.set("#fff3dc"); hemi.intensity = s.room ? 0.3 : s.rain ? 0.6 : 0.8; hemi.color.set("#e4f2ff"); TOWN.environmentIntensity = s.room ? 0.12 : 0.3;
  TOWN.userData.sky.material.color.set(s.rain ? "#8a929e" : "#ffffff"); TOWN.fog.color.set(s.rain ? "#8a929e" : "#cfe8ff");
  drawClock(BCLK, 12 * 60, false); BELL.rotation.z = 0;
  if (s.rain) { g.sat.value = 0.7; g.dark.value = 0.12; g.vig.value = 0.45; }
  if (s.room) { g.warm.value = 0.08; g.vig.value = 0.3; }
  if (s.freeze) { g.sat.value = 0.25; g.vig.value = 0.5; }
  if (s.quiet) { g.sat.value = 0.85; g.warm.value = 0.1; }
  for (const R of [ROOMA, ROOMB]) { R.ceil.intensity = 1.6; R.lampL.intensity = 5; }
  if (s.eve) { g.warm.value = 0.22; g.dark.value = 0.06; KSUN.color.set("#ffb070"); } else KSUN.color.set("#ffe2b0");
  TOWN.updateMatrixWorld(true);
  s.f(lt, t, d); tagsForCam();
  const fl = (t0, dur, k, col) => { if (t > t0 - 0.02 && t < t0 + dur) { g.flash.value = Math.max(g.flash.value, k * (1 - (t - t0) / dur)); g.flashCol.value.set(col); } };
  fl(T.eins, 0.25, 0.4, "#ff2040"); fl(T.abo, 0.2, 0.5, "#ffffff"); fl(T.warb, 0.2, 0.5, "#ffffff"); fl(T.frage + 1.9, 0.15, 0.6, "#ffffff");
    camera.near = 0.03; camera.far = 2000; camera.updateProjectionMatrix();
  bloom.strength = 0.25; bloom.threshold = 0.9;
  rpass.scene = TOWN; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(TOWN, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
