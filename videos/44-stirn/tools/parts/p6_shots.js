
// =====================================================================
// Video 44 „Stirn“ – Figuren, Kamera, Rendern (reine Funktion von t)
// =====================================================================
function talkAmt(t, who) { const w = TALK.find((q) => q.who === who && t >= q.s && t < q.e); if (!w) return 0; return 0.15 + Math.abs(Math.sin(t * 15 + Math.sin(t * 7) * 2)) * 0.45; }
const talkIn = (t, a, b) => (t >= a && t < b ? 0.15 + Math.abs(Math.sin(t * 15 + Math.sin(t * 7) * 2)) * 0.45 : 0);
const ALL = [...OLD, ...WALK, SCRUB, PAPA, MAMA, HORST, HORSTB, ...TYP, ...TYPB, SIS, WALKW, CHEFIN, DATEW, MUTTER, ICHM, LENA, ...CROWD];
function show(c) { c.root.visible = true; resetPose(c); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); c.closed = 0; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
function sitAt(c, x, y, z, yaw) { at(c, x, y, z, yaw); c.legs.forEach((l) => (l.rotation.x = -1.45)); return c; }
function walkTo(c, a, b, t0, t1, t, sp = 7) { const u = clamp((t - t0) / (t1 - t0)); const p = a.clone().lerp(b, u); const d = b.clone().sub(a); at(c, p.x, p.y, p.z, Math.atan2(d.x, d.z)); if (u > 0 && u < 1) walkPose(c, t * sp + c.o.seed, 0.9, 0.9); return u; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const handW = (c, i = 1) => { c.root.updateMatrixWorld(true); return c.arms[i].localToWorld(V(0, -1.0, 0.05)); };
const IN = (a, b, t) => t >= a && t < b;
const laughP = (c, t, k = 0) => { c.expr = "laugh"; c.arms[0].rotation.set(-0.5, 0, 0.5); c.arms[1].rotation.set(-1.5, 0, -0.2); c.neck.rotation.x = -0.25 + Math.sin(t * 14 + k) * 0.05; };
const shout = (c, t) => { c.expr = "laugh"; c.arms[1].rotation.set(-2.2, 0, -0.5); c.arms[0].rotation.set(-1.0, 0, 0.3); c.neck.rotation.x = -0.15; };
const handMouth = (c) => { c.arms[1].rotation.set(-2.55, 0, 0.55); c.neck.rotation.x = 0.1; c.expr = "fear"; };
// Stirn-Schrift einblenden (mit Pop)
function txtOn(c, t0, t) { const m = c.txt; if (!m) return; m.visible = t >= t0; const u = clamp((t - t0) / 0.18); m.scale.setScalar(t < t0 + 0.4 ? lerp(1.6, 1, ease.out(u)) : 1); }
const UG = -200, UGY = -200;
function cast(t) {
  ALL.forEach((c) => { c.root.visible = false; (c.brows2 || []).forEach((m) => (m.visible = false)); });
  SPONGE.visible = FOAM.visible = ICE.visible = PHONE2.visible = false; HEARTS.forEach((h) => (h.visible = false)); SWEAT.forEach((d) => d.parent && d.parent.remove(d));
  // 1) Passanten mit Sätzen auf der Stirn
  if (t < T.wort) WALK.forEach((c, i) => { const z = i % 2 ? 3.2 : 2.0, dir = i % 2 ? -1 : 1, x0 = [-5, 7, -9, 3][i]; walkTo(c, V(x0, 0, z), V(x0 + dir * 8, 0, z), -0.5, 3.5, t, 6.5); c.expr = i === 1 ? "fear" : "smile"; txtOn(c, -1, t); });
  // 2) Schrubben im Bad
  if (IN(T.wort - 0.1, T.papa, t)) { const c = at(SCRUB, 80, UG, -1.2, 0); c.expr = "angry"; const k = Math.sin(t * 16); c.arms[1].rotation.set(-2.7, 0, 0.45 + k * 0.12); c.arms[0].rotation.set(-0.3, 0, 0.2); txtOn(c, -1, t);
    SPONGE.visible = FOAM.visible = true; const h = headW(c); SPONGE.position.set(h.x + 0.36 + k * 0.06, h.y + 0.16, h.z + 0.4); SPONGE.rotation.set(0, 0, k * 0.3); FOAM.position.set(h.x + 0.3, h.y + 0.08, h.z + 0.44); }
  // 3) Papa & Mama in der Küche
  if (IN(T.papa - 0.1, T.mayor, t)) { const p = at(PAPA, 119.0, UG, 0.6, Math.PI / 2); p.expr = "smile"; p.talk = talkAmt(t, "O"); txtOn(p, T.liebeE - 0.05, t);
    const m = at(MAMA, 120.3, UG, 0.6, -Math.PI / 2); m.expr = "smile"; if (t > T.liebeE) { m.arms.forEach((a, i) => a.rotation.set(-1.4, 0, i ? 0.3 : -0.3)); }
    if (t > T.mama2) { const u = smooth(T.mama2, T.mama2 + 0.4, t); m.root.position.x -= 0.35 * u; m.root.rotation.x = 0.2 * u; m.neck.rotation.x = -0.35 * u; m.closed = u; p.closed = u * 0.8; p.neck.rotation.x = 0.15 * u;
      HEARTS.forEach((hh, i) => { const ph = (t * 0.7 + i / 8) % 1; hh.visible = true; const h = headW(p); hh.position.set(h.x + 0.6 + Math.sin(i * 2.1) * 0.3, h.y + 0.5 + ph * 1.2, h.z + Math.cos(i * 1.7) * 0.3); hh.material.opacity = 1 - ph; }); } }
  // 4) Wahlkampf
  if (IN(T.mayor - 0.1, T.mutze, t)) { const h = at(HORST, 0, 0.72, -8.4, 0); h.talk = talkAmt(t, "B"); txtOn(h, T.senkeE - 0.05, t);
    if (t < T.gestieg) { h.expr = "laugh"; h.arms[1].rotation.set(-2.8, 0, -0.2 + Math.sin(t * 5) * 0.15); h.arms[0].rotation.set(-0.8, 0, 0.4); }
    else { h.expr = "fear"; h.arms[0].rotation.set(-2.5, 0, 0.5); h.neck.rotation.x = 0.1; SWEAT.forEach((d, i) => { h.mouth.parent.add(d); const ph = (t * 1.2 + i * 0.27) % 1; d.position.set(-0.32 + i * 0.2, 0.3 - ph * 0.4, 0.42 - ph * 0.08); }); }
    CROWD.forEach((c, i) => { const x = -4 + (i % 5) * 2.0 + (i > 4 ? 1 : 0), z = -3.5 + Math.floor(i / 5) * 1.6; const p = at(c, x, 0, z, Math.atan2(-x, -8.4 - z)); if (t < T.gestieg) { p.expr = "smile"; p.arms[i % 2].rotation.set(-2.6, 0, i % 2 ? -0.3 : 0.3); p.root.position.y += Math.abs(Math.sin(t * 6 + i)) * 0.06; } else { p.expr = "angry"; p.arms.forEach((a, k) => a.rotation.set(-0.9, 0, k ? 0.6 : -0.6)); } }); }
  // 5) Mütze im Sommer
  if (IN(T.mutze - 0.1, T.uberleg, t)) { const h = walkTo(HORSTB, V(2, 0, 2.8), V(9, 0, 2.8), T.mutze - 0.2, T.uberleg + 0.5, t, 5); HORSTB.expr = "fear"; txtOn(HORSTB, -1, t);
    SWEAT.forEach((d, i) => { HORSTB.mouth.parent.add(d); const ph = (t * 1.3 + i * 0.27) % 1; d.position.set(-0.3 + i * 0.2, 0.22 - ph * 0.4, 0.44 - ph * 0.08); });
    if (t > T.sommer) { ICE.visible = true; HORSTB.arms[1].rotation.set(-1.3, 0, 0.1); const p = handW(HORSTB, 1); ICE.position.set(p.x, p.y + 0.15, p.z + 0.1); } }
  // 6) Männer halten sich den Mund zu
  if (IN(T.uberleg - 0.1, T.fast, t)) [0, 1, 2].forEach((i) => { const c = WALK[i]; walkTo(c, V(-2 + i * 3, 0, 2.2 + (i % 2)), V(4 + i * 3, 0, 2.2 + (i % 2)), T.uberleg - 0.3, T.fast + 1, t, 6); handMouth(c); txtOn(c, -1, t); });
  // 7) Bushaltestelle
  if (IN(T.fast - 0.1, T.job, t)) {
    const t0 = at(TYP[0], BUS.x - 0.9, 0, BUS.z - 0.6, Math.PI + 0.15), t1 = sitAt(TYP[1], BUS.x + 0.4, 0.42, BUS.z + 0.25, Math.PI), t2 = at(TYP[2], BUS.x + 1.6, 0, BUS.z - 0.3, Math.PI - 0.5);
    [t0, t1, t2].forEach((c, i) => { c.expr = "smile"; c.neck.rotation.y = Math.sin(t * 0.7 + i) * 0.2; });
    t2.arms[0].rotation.set(-1.2, 0, 0.6); t0.arms.forEach((a, i) => a.rotation.set(0.2, 0, i ? -0.25 : 0.25));
    if (IN(T.ruft - 0.3, T.zack, t)) { shout(t0, t); t0.talk = talkAmt(t, "M"); t0.root.rotation.y = Math.PI - 0.6; }
    if (t >= T.zack) { t0.root.rotation.y = Math.PI + 0.15; t0.expr = t < T.kumpel ? "shock" : "fear"; t0.arms[0].rotation.set(-2.3, 0, 0.4); }
    txtOn(t0, T.ruftE - 0.02, t);
    if (t >= T.kumpel) { laughP(t1, t, 1); laughP(t2, t, 2); }
    if (t >= T.rufen) { shout(t1, t); shout(t2, t); t1.talk = 0.2 + Math.abs(Math.sin(t * 13)) * 0.4; t2.talk = 0.2 + Math.abs(Math.sin(t * 11 + 1)) * 0.4; }
    if (t >= T.dreien) { [t1, t2].forEach((c) => { resetPose(c); c.expr = "fear"; c.arms[1].rotation.set(-2.5, 0, 0.5); }); t1.legs.forEach((l) => (l.rotation.x = -1.45)); }
    txtOn(t1, T.rufen + 0.5, t); txtOn(t2, T.rufen + 0.85, t);
    // Schwester läuft vorbei, dreht sich um, lacht
    const s = walkTo(SIS, V(-14, 0, 13.0), V(12, 0, 13.0), T.schw - 0.6, T.dreien + 2.5, t, 6.5); SIS.expr = "neutral";
    if (t > T.ruftE && t < T.kumpel) { resetPose(SIS); SIS.root.rotation.y = -Math.PI / 2 - 0.2; SIS.expr = "angry"; SIS.root.position.x = lerp(-14, 12, clamp((T.ruftE - T.schw + 0.6) / (T.dreien + 2.5 - T.schw + 0.6))); }
    if (t >= T.kumpel) { laughP(SIS, t); SIS.neck.rotation.y = -1.0; } }
  // 8) Vorstellungsgespräch
  if (IN(T.job - 0.1, T.date, t)) { const c = sitAt(TYP[0], 160, UG + 0.45, 0.6, Math.PI); c.expr = t > T.tur ? "fear" : "smile"; txtOn(c, -1, t); c.arms.forEach((a) => a.rotation.set(-0.9, 0, 0));
    const f = sitAt(CHEFIN, 160, UG + 0.45, -1.9, 0); f.arms.forEach((a) => a.rotation.set(-1.0, 0, 0)); f.expr = t > T.chefin ? "squint" : "neutral"; if (t > T.chefin) f.neck.rotation.x = -0.1;
    if (t > T.tur) { at(CHEFIN, 160.3, UG, -1.7, 0.2); f.expr = "angry"; f.arms[0].rotation.set(-1.6, 0, 1.25); walkTo(TYP[0], V(160, UG, 0.9), V(156.9, UG, 1.2), T.tur + 0.2, T.date, t, 6); TYP[0].expr = "fear"; } }
  // 9) Date im Café
  if (IN(T.date - 0.1, T.dritte, t)) { const c = sitAt(TYP[1], OPAT.x - 0.85, 0.45, OPAT.z, Math.PI / 2); c.expr = "smile"; txtOn(c, -1, t); c.arms.forEach((a) => a.rotation.set(-1.2, 0, 0));
    const d = sitAt(DATEW, OPAT.x + 0.85, 0.45, OPAT.z, -Math.PI / 2); d.expr = "smile"; d.arms.forEach((a) => a.rotation.set(-1.1, 0, 0));
    if (t > T.taxi) { d.expr = "squint"; d.neck.rotation.x = -0.12; } if (t > T.taxi + 0.7) { at(DATEW, OPAT.x + 1.2, 0, OPAT.z + 0.3, 0.6); DATEW.expr = "angry"; POSE.phoneEar(DATEW, t); c.expr = "fear"; } }
  // 10) Der Dritte bei Mama
  if (IN(T.dritte - 0.1, T.haube, t)) { const c = walkTo(TYP[2], V(13.5, 0, 12.6), V(13.5, 0, 15.0), T.dritte - 0.1, T.mutter, t, 6); txtOn(TYP[2], -1, t); TYP[2].expr = t > T.mutter ? "fear" : "smile";
    if (t > T.mutter - 0.1) { const m = at(MUTTER, 13.5, 0, 16.15, Math.PI); m.expr = "angry"; m.arms.forEach((a, i) => a.rotation.set(0.3, 0, i ? 1.1 : -1.1)); m.arms[1].rotation.set(-2.2, 0, -0.2); m.talk = 0.2 + Math.abs(Math.sin(t * 14)) * 0.5; } }
  // 11) Sturmhauben
  if (IN(T.haube - 0.1, T.ich, t)) { TYPB.forEach((c, i) => { const p = at(c, BUS.x - 1.2 + i * 1.2, 0, BUS.z - 0.4 + (i === 1 ? 0.3 : 0), Math.PI); p.expr = "fear"; if (t > T.keiner + 0.3) { p.neck.rotation.x = 0.45; p.neck.rotation.y = 0; } else p.neck.rotation.y = Math.sin(t + i) * 0.15; });
    walkTo(WALKW, V(-10, 0, 13.0), V(8, 0, 13.0), T.keiner - 0.6, T.ich + 0.8, t, 6); WALKW.expr = "smile"; }
  // 12) Klassenzimmer: ich und Lena
  if (IN(T.ich - 0.1, T.heute, t)) { const m = sitAt(ICHM, 0, UG + 0.45, -0.25, Math.PI); m.arms.forEach((a) => a.rotation.set(-1.1, 0, 0)); m.expr = "neutral"; m.neck.rotation.x = 0.1; }
  if (t >= T.heute - 0.1) { const fr = t >= T.frage - 0.1; const m = at(ICHM, -0.7, UG, 3.2, fr ? 2.88 : Math.PI / 2); m.expr = t < T.satz2 ? "fear" : "smile"; m.talk = talkIn(t, T.satz2, T.satz2E); txtOn(m, T.satz2E - 0.02, t);
    if (t < T.satz2) { m.arms.forEach((a, i) => a.rotation.set(0.15, 0, i ? -0.1 : 0.1)); m.neck.rotation.x = 0.15; }
    const l = walkTo(LENA, V(3.8, UG, 3.7), V(0.7, UG, 3.2), T.heute - 0.2, T.heute + 1.2, t, 6); if (t > T.heute + 1.2) { at(LENA, 0.7, UG, 3.2, -Math.PI / 2); LENA.expr = "smile"; LENA.arms[0].rotation.set(-0.4, 0, -0.3); }
    if (t > T.satz2E) LENA.expr = "shock"; if (t > T.lacht) laughP(LENA, t);
    if (t > T.kuss && !fr) { const u = smooth(T.kuss + 0.1, T.kuss + 0.5, t) * (1 - smooth(T.kuss + 1.4, T.kuss + 1.7, t)); resetPose(LENA); LENA.root.rotation.y = -Math.PI / 2; LENA.root.position.x = 0.7 - 0.3 * u; LENA.root.rotation.x = 0.28 * u; LENA.neck.rotation.x = -0.25 * u; LENA.closed = u; LENA.expr = "smile";
      LENA.arms.forEach((a, i) => a.rotation.set(-1.3 * u, 0, i ? 0.3 : -0.3)); m.closed = u; m.expr = "laugh";
      HEARTS.forEach((hh, i) => { const ph = (t * 0.6 + i / 8) % 1; hh.visible = true; const h = headW(ICHM); hh.position.set(h.x + 0.5 + Math.sin(i * 2.1) * 0.35, h.y + 0.4 + ph * 1.3, h.z + Math.cos(i * 1.7) * 0.35); hh.material.opacity = 1 - ph; }); }
    if (fr) { at(LENA, 0.6, UG, 3.15, -2.97); LENA.expr = "smile"; LENA.neck.rotation.z = -0.2; LENA.arms[0].rotation.set(-1.4, 0, -0.9); m.expr = "smile"; m.arms[1].rotation.set(-0.3, 0, -0.1); } }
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
// 1) Luftbild → Straße mit Passanten
shot(0, T.walk, (lt, t, d) => camSpline(lt, d, [V(-34, 24, 8), V(-16, 10, 8), V(-7, 2.6, 6.5)], [V(0, 0, 0), V(0, 1.5, 2.6), V(0, 1.6, 2.6)], ease.io, 56, 50), [0, 2, 30]);
shot(T.walk, T.wort, near(WALK[0], V(1.7, 0.05, -0.35), 46, 42, ease.out), [0, 2, 20]);
// 2) Bad: abschrubben klappt nicht
shot(T.wort, T.papa, (lt, t, d) => { /*UG*/ near(SCRUB, V(0.35, 0.05, 1.6), 46, 40)(lt, t, d); hand(t, 0.006); });
// 3) Küche
shot(T.papa, T.liebe, (lt, t, d) => camSpline(lt, d, [V(121.9, UG + 2.2, 2.6), V(121.5, UG + 2.0, 2.3)], [V(119.6, UG + 1.2, 0.6)], ease.sine, 54, 50));
shot(T.liebe, T.seit, (lt, t, d) => { /*UG*/ near(PAPA, V(1.4, 0.05, 0.9), 44, 40)(lt, t, d); });
shot(T.seit, T.mama2, (lt, t, d) => { /*UG*/ near(PAPA, V(0.95, 0.25, 0.35), 32, 28, ease.sine, V(0, 0.28, 0))(lt, t, d); });
shot(T.mama2, T.mayor, (lt, t, d) => camSpline(lt, d, [V(119.65, UG + 1.55, 2.85), V(119.65, UG + 1.5, 2.7)], [V(119.65, UG + 1.4, 0.6)], ease.sine, 50, 46));
// 4) Wahlkampf
shot(T.mayor, T.senke, (lt, t, d) => camSpline(lt, d, [V(2.0, 3.2, -0.5), V(1.2, 3.0, -1.8)], [V(0, 2.2, -8.4)], ease.sine, 50, 46), [0, -4, 20]);
shot(T.senke, T.gestieg, near(HORST, V(0.6, -0.7, 2.3), 48, 44, ease.out, V(0, 0.1, 0)), [0, -6, 14]);
shot(T.gestieg, T.satz, (lt, t, d) => camSpline(lt, d, [V(-10.4, 2.4, 6.4), V(-10.9, 2.5, 5.4)], [V(-12.2, 2.6, 1.6)], ease.out, 48, 44), [-12, 1, 12]);
shot(T.satz, T.mutze, near(HORST, V(-0.5, 0.05, 1.6), 42, 38), [0, -6, 14]);
shot(T.mutze, T.sommer, near(HORSTB, V(1.6, -1.1, 1.4), 50, 46, ease.sine, V(0, 0.15, 0)), [5, 3, 14]);
shot(T.sommer, T.uberleg, (lt, t, d) => { const h = headW(HORSTB); camSpline(lt, d, [h.clone().add(V(3.2, 0.6, 4.2)), h.clone().add(V(2.6, 0.5, 3.4))], [h.clone().add(V(0, -0.4, 0))], ease.sine, 50, 46); }, [7, 3, 14]);
// 5) Männer denken nach
shot(T.uberleg, T.fast, (lt, t, d) => camSpline(lt, d, [V(9.0, 1.6, 5.0), V(8.6, 1.55, 4.8)], [V(3, 1.4, 2.6), V(5, 1.4, 2.6)], ease.sine, 42, 40), [4, 3, 14]);
shot(T.fast, T.bus, (lt, t, d) => camSpline(lt, d, [V(-2, 2.2, 6.2), V(-2, 1.7, 9.8)], [V(-2, 1.3, 15)], ease.io, 52, 50), [-2, 14, 14]);
// 6) Bushaltestelle
shot(T.bus, T.schw, (lt, t, d) => camSpline(lt, d, [V(3.2, 4.6, 8.4), V(2.4, 4.0, 8.8)], [V(-2, 0.8, 14.8)], ease.sine, 50, 48), [-2, 14, 14]);
shot(T.schw, T.ruft, near(SIS, V(2.4, 0.05, -1.1), 48, 44, ease.sine, V(0, -0.2, 0)), [-6, 13, 14]);
shot(T.ruft, T.zack, near(TYP[0], V(0.9, 0.0, -1.9), 46, 42), [-2, 14, 12]);
shot(T.zack, T.riesig, (lt, t, d) => { near(TYP[0], V(0.2, 0.12, -1.25), 40, 36, ease.out, V(0, 0.15, 0))(lt, t, d); shakeCam(t, 0.02 * Math.exp(-(t - T.zack) * 5)); }, [-2, 14, 12]);
shot(T.riesig, T.kumpel, (lt, t, d) => { const h = headW(TYP[0]); camSpline(lt, d, [V(h.x - 0.4, 0.45, h.z - 2.1), V(h.x - 0.3, 0.55, h.z - 1.8)], [h.clone().add(V(0, 0.2, 0))], ease.sine, 50, 46); }, [-2, 14, 12]);
shot(T.kumpel, T.rufen, (lt, t, d) => camSpline(lt, d, [V(-1.5, 1.6, 10.6), V(-1.6, 1.6, 11.2)], [V(-1.6, 1.3, 14.9)], ease.sine, 52, 50), [-2, 14, 14]);
shot(T.rufen, T.dreien, (lt, t, d) => camSpline(lt, d, [V(1.2, 1.6, 12.2), V(0.9, 1.6, 12.5)], [V(-0.4, 1.3, 15.1)], ease.sine, 46, 44), [-2, 14, 14]);
shot(T.dreien, T.job, (lt, t, d) => camSpline(lt, d, [V(-3.4, 1.75, 11.6), V(0.2, 1.75, 11.8)], [V(-2.9, 1.5, 15), V(-0.2, 1.4, 15)], ease.sine, 40, 40), [-2, 14, 12]);
// 7) Vorstellungsgespräch
shot(T.job, T.chefin, (lt, t, d) => camSpline(lt, d, [V(162.6, UG + 2.2, 2.4), V(162.2, UG + 2.0, 2.1)], [V(160, UG + 1.0, -0.6)], ease.sine, 52, 48));
shot(T.chefin, T.tur, (lt, t, d) => { /*UG*/ near(CHEFIN, V(0.35, 0.0, 1.35), 42, 38)(lt, t, d); });
shot(T.tur, T.date, (lt, t, d) => camSpline(lt, d, [V(162.9, UG + 1.9, 2.5), V(162.6, UG + 1.85, 2.3)], [V(158.6, UG + 1.0, -0.1)], ease.sine, 56, 52));
// 8) Date
shot(T.date, T.taxi, (lt, t, d) => camSpline(lt, d, [V(OPAT.x + 0.4, 1.6, OPAT.z + 3.4), V(OPAT.x + 0.2, 1.5, OPAT.z + 2.8)], [V(OPAT.x, 1.05, OPAT.z)], ease.sine, 50, 46), [34, 2, 10]);
shot(T.taxi, T.dritte, (lt, t, d) => { const h = headW(TYP[1]); camSpline(lt, d, [V(OPAT.x + 0.9, 1.6, OPAT.z + 2.4), V(OPAT.x + 0.7, 1.55, OPAT.z + 2.1)], [h.clone().add(V(0, 0.1, 0))], ease.sine, 46, 42); }, [34, 2, 10]);
// 9) Der Dritte zu Hause
shot(T.dritte, T.mutter, (lt, t, d) => camSpline(lt, d, [V(16.6, 1.8, 10.2), V(16.2, 1.75, 10.8)], [V(13.5, 1.2, 13.6), V(13.5, 1.3, 14.6)], ease.sine, 50, 48), [13, 14, 12]);
shot(T.mutter, T.haube, (lt, t, d) => { const h = headW(MUTTER); camSpline(lt, d, [V(15.1, 1.75, 14.5), V(14.95, 1.7, 14.65)], [V(13.6, 1.35, 15.7)], ease.out, 48, 44); shakeCam(t, 0.004); }, [13, 14, 12]);
// 10) Sturmhauben
shot(T.haube, T.keiner, (lt, t, d) => camSpline(lt, d, [V(-2, 1.5, 11.6), V(-2, 1.55, 12.4)], [V(-2, 1.3, 14.9)], ease.sine, 50, 46), [-2, 14, 12]);
shot(T.keiner, T.ich, (lt, t, d) => camSpline(lt, d, [V(4.6, 1.3, 11.8), V(4.0, 1.4, 12.0)], [V(-2.2, 1.0, 14.6), V(-1.5, 1.0, 14.4)], ease.sine, 50, 48), [-2, 14, 14]);
// 11) Klassenzimmer
shot(T.ich, T.leer, (lt, t, d) => camSpline(lt, d, [V(2.6, UG + 2.6, -3.8), V(2.0, UG + 2.3, -3.4)], [V(0, UG + 0.9, -0.25)], ease.sine, 54, 50));
shot(T.leer, T.heute, (lt, t, d) => { /*UG*/ near(ICHM, V(0.25, 0.1, -1.3), 42, 38)(lt, t, d); });
shot(T.heute, T.sage, (lt, t, d) => camSpline(lt, d, [V(3.9, UG + 2.4, 0.4), V(3.5, UG + 2.2, 0.8)], [V(0.6, UG + 1.1, 3.3)], ease.sine, 50, 46));
shot(T.sage, T.satz2, (lt, t, d) => { /*UG*/ near(ICHM, V(1.3, 0.25, -0.35), 46, 42)(lt, t, d); hand(t, 0.006); });
shot(T.satz2, T.jetzt, (lt, t, d) => { /*UG*/ const h = headW(ICHM); camSpline(lt, d, [V(0.9, UG + 1.2, 2.0), V(0.8, UG + 1.22, 2.15)], [h.clone().add(V(0, 0.05, 0))], ease.sine, 42, 38); });
shot(T.jetzt, T.lacht, (lt, t, d) => { /*UG*/ near(ICHM, V(0.6, 0.2, -0.05), 46, 42, ease.out, V(0, 0.28, 0))(lt, t, d); });
shot(T.lacht, T.kuss, (lt, t, d) => { /*UG*/ near(LENA, V(-0.5, 0.0, -0.9), 44, 40)(lt, t, d); });
shot(T.kuss, T.frage, (lt, t, d) => { const a = lerp(0.2, 1.1, ease.sine(clamp(lt / d))); const c = V(0, UG + 1.45, 3.2); camera.position.set(c.x + Math.sin(a - 0.65) * 2.4, c.y + 0.1, c.z - Math.cos(a - 0.65) * 2.4); camera.lookAt(c); camera.fov = 46; camera.updateProjectionMatrix(); });
shot(T.frage, DURATION + 1, (lt, t, d) => { /*UG*/ camSpline(lt, d, [V(0.0, UG + 2.0, 0.0), V(-0.1, UG + 1.95, 0.4)], [V(-0.15, UG + 1.2, 3.2)], ease.out, 54, 50); });
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.12; g.warm.value = 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.3;
  cast(t);
  sunAt(s.sunP[0], s.sunP[1], s.sunP[2]); const ug = s.f.toString().includes("UG"); sun.intensity = ug ? 0.35 : 2.1; hemi.intensity = ug ? 0.35 : 0.8; TOWN.environmentIntensity = ug ? 0.15 : 0.3;
  TOWN.updateMatrixWorld(true);
  s.f(lt, t, d);
  const fl = (t0, dur, k, col) => { if (t > t0 - 0.02 && t < t0 + dur) { g.flash.value = Math.max(g.flash.value, k * (1 - (t - t0) / dur)); g.flashCol.value.set(col); } };
  fl(T.ruftE, 0.25, 0.4, "#ffffff"); fl(T.senkeE, 0.2, 0.25, "#ffffff"); fl(T.satz2E, 0.3, 0.3, "#ffe0f0");
  if (t > T.ruftE && t < T.ruftE + 0.3) g.rgb.value = 0.7 * (1 - (t - T.ruftE) / 0.3);
  if (IN(T.mutze, T.uberleg, t)) { g.warm.value = 0.35; g.heat.value = 0.5; }
  if (IN(T.kuss, T.frage, t)) g.warm.value = 0.15;
  camera.near = 0.05; camera.far = 2000; camera.updateProjectionMatrix();
  bloom.strength = 0.3; bloom.threshold = 0.95;
  rpass.scene = TOWN; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(TOWN, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
