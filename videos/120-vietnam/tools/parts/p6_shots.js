// =====================================================================
// Video 120 „Die Fallen im Vietnamkrieg“ – Figuren, Effekte, Kamera (reine Funktion von t)
// =====================================================================
const ALL = [PL, SARGE, G2, G3, BIG, RAT, ...VC, TOUR];
function show(c) { c.root.visible = true; resetPose(c); c.neck.scale.setScalar(c.o.headScale || 1.32); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); c.closed = 0; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
function walkTo(c, a, b, t0, t1, t, sp = 7) { const u = clamp((t - t0) / (t1 - t0)); const p = a.clone().lerp(b, u); const d = b.clone().sub(a); at(c, p.x, p.y, p.z, Math.atan2(d.x, d.z)); if (u > 0 && u < 1) walkPose(c, t * sp + c.o.seed, 0.9, 0.9); return u; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const handW = (c, i = 1) => { c.root.updateMatrixWorld(true); return c.arms[i].localToWorld(V(0, -1.0, 0.05)); };
const IN = (a, b, t) => t >= a && t < b;
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
const P3 = (z, dx = 0, y = 0) => V(pathX(z) + dx, y, z);
const UG = (t) => IN(T.s2 + 0.001, T.s3, t) && t >= T.unter || IN(T.s10, T.s12, t) || IN(T.s13, T.s15, t);
const rifle = (c) => { c.arms[0].rotation.set(-1.1, 0, 0.45); c.arms[1].rotation.set(-0.9, 0, -0.25); };
const crawl = (c, t) => { c.root.rotation.x = 1.42; c.arms.forEach((a, i) => a.rotation.set(-2.9 + Math.sin(t * 6 + i * 3.1) * 0.35, 0, i ? -0.15 : 0.15)); c.legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 6 + i * 3.1) * 0.3)); c.neck.rotation.x = -0.9; };
// Trupp: läuft den Pfad entlang (−z), Abstand 2,6 m
function squad(t, z0, sp = 0.9, list = [SARGE, PL, G2, G3]) { list.forEach((c, i) => { const z = z0 - sp * t + i * 2.6, a = P3(z + 0.4, (i % 2 ? 0.25 : -0.25)), b = P3(z, (i % 2 ? 0.25 : -0.25)); at(c, b.x, 0, b.z, Math.atan2(b.x - a.x, b.z - a.z)); walkPose(c, t * 5.5 + i, 0.7, 0.5); rifle(c); c.expr = "squint"; c.neck.rotation.y = Math.sin(t * 0.9 + i * 2) * 0.5; }); }
const EXPL = new THREE.Group(); { const f = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: "#ffb040", transparent: true, toneMapped: false })); EXPL.add(f); EXPL.userData.fire = f;
  EXPL.userData.smoke = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), new THREE.MeshStandardMaterial({ color: "#5a5248", roughness: 1, transparent: true })); EXPL.add(m); return m; });
  EXPL.userData.dirt = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), new THREE.MeshStandardMaterial({ color: "#5a3a22", roughness: 1 })); EXPL.add(m); return m; }); EXPL.visible = false; ZONE.add(EXPL); }
const BAND = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.3, 14), new THREE.MeshStandardMaterial({ color: "#f2efe6", roughness: 0.9 })); BAND.position.set(0, -0.62, 0); G3.legs[0].add(BAND);
const thrown = (c, k, dir = 1) => { c.root.rotation.x = -1.45 * k * dir; c.root.position.y += 0.22 * k; c.arms.forEach((a, i) => a.rotation.set(-2.4 * k, 0, (i ? -0.9 : 0.9) * k)); c.legs.forEach((l, i) => (l.rotation.x = (i ? 0.3 : -0.4) * k)); c.expr = "fear"; c.closed = 0.5 * k; };
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); EXPL.visible = false; BAND.visible = IN(T.s6, T.s7, t); FLASH.visible = PISTOL.visible = false; spot.intensity = 0; flashP.intensity = 0;
  // 0–3) Trupp im Dschungel
  if (t < T.s4) { squad(t, 9.5); if (t < T.s1) { const p = SARGE; p.arms[1].rotation.set(-1.55 + (t > T.pic ? Math.sin(t * 8) * 0.12 : 0), 0, -0.1); p.expr = t > T.pic ? "angry" : "squint"; p.neck.rotation.y = 0; if (t > T.sergeant) { p.talk = 0.2 + Math.abs(Math.sin(t * 13)) * 0.3; p.root.rotation.y += Math.PI * smooth(T.sergeant, T.sergeant + 0.4, t); } } }
  if (IN(T.s2, T.s3, t) && t >= T.unter) { const R = ROOM.l1a; const v = at(VC[1], R.cx + 2, UGY + R.y0, -0.5, 0.6); v.legs.forEach((l) => (l.rotation.x = -1.4)); v.root.position.y += 0.0; v.neck.rotation.x = -0.6; v.expr = "squint"; v.arms[1].rotation.set(-2.8, 0, -0.2);
    walkTo(G3, V(R.cx - 3, UGY, -0.8), V(R.cx + 6, UGY, -0.8), T.unter, T.s3 + 2, t, 5.5); rifle(G3); }
  // 4) Punji-Grube
  if (IN(T.s4, T.s5, t)) { const u = walkTo(PL, P3(PIT.z + 4.5, 0.6), P3(PIT.z + 1.15, 0.6), T.s4, T.boden, t, 6); rifle(PL); PL.expr = "squint"; if (t > T.boden) { const k = smooth(T.boden, T.boden + 0.3, t); PL.expr = "shock"; PL.root.rotation.x = -0.25 * k; PL.legs[1].rotation.x = -1.1 * k; PL.arms.forEach((a, i) => a.rotation.set(-2.2 * k, 0, (i ? -0.6 : 0.6) * k)); PL.root.position.z += 0.25 * k; }
    if (t > T.stuerzt) { const kf = smooth(T.stuerzt, T.stuerzt + 0.35, t); PL.root.position.lerp(V(PIT.x, PL.root.position.y, PIT.z), kf); PL.root.position.y = -0.8 * kf * kf; PL.root.rotation.x = 0; PL.legs.forEach((l) => (l.rotation.x = 0)); PL.arms.forEach((a, i) => a.rotation.set(-2.9 + Math.sin(t * 9 + i) * 0.15, 0, (i ? -0.4 : 0.4))); PL.expr = t > T.stiefel ? "fear" : "shock"; PL.neck.rotation.x = -0.35; if (t > T.stiefel) PL.root.position.y += Math.sin(t * 30) * 0.008; }
    const g = at(G2, P3(PIT.z + 6.2).x + 1.1, 0, PIT.z + 6.2, Math.PI); rifle(g); g.expr = t > T.boden ? "shock" : "squint"; }
  // 6) Verletzter wird getragen
  if (IN(T.s6, T.s7, t)) { const z0 = -2 - (t - T.s6) * 0.7; const c0 = P3(z0); [[SARGE, -0.95], [G2, 0.95]].forEach(([c, dx], i) => { at(c, c0.x + dx, 0, z0, Math.PI); walkPose(c, t * 5 + i * 3, 0.5, 0.2); c.arms[i ? 0 : 1].rotation.set(-2.5, 0, i ? 0.35 : -0.35); c.arms[i ? 1 : 0].rotation.set(-0.8, 0, 0); c.expr = "fear"; });
    const w = at(G3, c0.x, 0.2, z0 + 0.45, Math.PI); w.arms.forEach((a, i) => a.rotation.set(-0.2, 0, i ? 1.4 : -1.4)); w.legs[0].rotation.x = 0.5; w.legs[1].rotation.x = -0.2; w.neck.rotation.x = 0.4; w.expr = "fear"; w.closed = 0.6; }
  // 7) Stolperdraht
  if (IN(T.s7, T.s8, t)) { walkTo(G2, P3(WZ + 4.5, 0.2), P3(WZ + 0.35, 0.2), T.s7, T.beruehrt + 0.15, t, 6); rifle(G2); G2.expr = t > T.beruehrt + 0.2 ? "shock" : "squint";
    walkTo(PL, P3(WZ + 7.2, -0.2), P3(WZ + 3.1, -0.2), T.s7, T.beruehrt + 0.15, t, 6); rifle(PL); PL.expr = t > T.beruehrt + 0.2 ? "fear" : "squint"; if (t > T.beruehrt + 0.3 && t < T.boom) { PL.arms.forEach((a, i) => a.rotation.set(-2.2, 0, i ? -0.5 : 0.5)); }
    if (t > T.boom) { const k = smooth(T.boom, T.boom + 0.35, t); G2.root.position.add(V(-0.6, 0, 1.6).multiplyScalar(k)); thrown(G2, k); PL.root.position.z += 0.7 * k; thrown(PL, k * 0.8); PL.closed = 0;
      const e = t - T.boom, g = GREN.position; EXPL.visible = true; EXPL.position.copy(g); const F = EXPL.userData.fire; F.scale.setScalar(0.2 + 2.6 * ease.out(clamp(e / 0.35))); F.material.opacity = 1 - clamp(e / 0.5);
      EXPL.userData.smoke.forEach((m, i) => { const a = i * 0.7; m.position.set(Math.cos(a) * e * 1.1, 0.3 + e * (0.9 + (i % 3) * 0.3), Math.sin(a) * e * 1.1); m.scale.setScalar(0.4 + e * 1.4); m.material.opacity = 0.85 * (1 - clamp(e / 3.5)); });
      EXPL.userData.dirt.forEach((m, i) => { const a = i * 2.39, v = 2.5 + (i % 4); m.position.set(Math.cos(a) * v * 0.35 * e, Math.max(-0.2, v * e - 4.9 * e * e), Math.sin(a) * v * 0.35 * e); m.rotation.set(e * 9 + i, e * 7, 0); }); } }
  // 8) Stachelkugel
  if (IN(T.s8, T.s9, t)) { const p = walkTo(PL, P3(MZ + 4.5), P3(MZ + 0.1), T.s8, T.kugel, t, 6); rifle(PL); const hit = T.kugel + 0.71; if (t > hit) { const k = smooth(hit, hit + 0.3, t); PL.root.position.x += 1.6 * k; thrown(PL, k); PL.root.rotation.z = -0.4 * k; } else if (t > T.kugel) { const k = smooth(T.kugel, T.kugel + 0.4, t); PL.expr = "shock"; PL.root.position.y -= 0.55 * k; PL.legs.forEach((l) => (l.rotation.x = -1.2 * k)); PL.arms.forEach((a, i) => a.rotation.set(-2.6 * k, 0, (i ? -0.5 : 0.5) * k)); PL.neck.rotation.x = -0.5 * k; } }
  // 9) Patronenfalle – nur der Stiefel
  if (IN(T.s9, T.s10, t)) { const k = smooth(T.drauftritt - 0.5, T.drauftritt, t); const p = at(PL, CX + 0.05, 0, CZ + lerp(1.4, 0.18, k), Math.PI); walkPose(p, t * 5, 0.8 * (1 - k), 0.3); p.legs[0].rotation.x = lerp(-0.6, 0, k); rifle(p); if (t > T.feuert) { const k2 = smooth(T.feuert, T.feuert + 0.2, t); p.legs[0].rotation.x = -1.4 * k2; p.arms[0].rotation.set(-0.6 * k2, 0, 0.2); p.arms[1].rotation.set(-0.5, 0, -0.2); p.root.rotation.x = 0.35 * k2; p.root.position.y += Math.abs(Math.sin(t * 9)) * 0.14 * k2; p.expr = "fear"; p.talk = 0.6 * k2; } }
  // 11) Diorama bewohnt
  if (IN(T.s10, T.s12, t)) { const Rs = ROOM.sleep, Rk = ROOM.kitchen, Rh = ROOM.hosp;
    const a = at(VC[1], Rs.cx + 1.2, Rs.cy - 0.55, -1.2, 0); a.neck.scale.setScalar(1); a.root.rotation.z = Math.PI / 2; a.root.rotation.x = 0; a.closed = 1; a.root.position.y += Math.sin(t * 1.2) * 0.03;
    const b = at(VC[0], Rk.cx - 1.2, UGY + Rk.y0, -1.3, 0.9); b.arms[1].rotation.set(-1.2 + Math.sin(t * 5) * 0.3, 0, -0.3); b.neck.rotation.x = 0.4;
    const c = at(VC[2], Rh.cx + 1.3, Rh.cy - 0.1, -1.4, 0); c.root.rotation.z = Math.PI / 2; c.closed = 0.7; c.neck.scale.setScalar(1); c.expr = "fear";
    const r = walkTo(RAT, V(ROOM.l2.x0 + 1, UGY + ROOM.l2.y0, -0.5), V(ROOM.l2.x0 + 5, UGY + ROOM.l2.y0, -0.5), T.s10, T.s12, t, 4); if (t > T.s10) { RAT.root.position.y += 0.12; RAT.root.rotation.y = Math.PI / 2; crawl(RAT, t); } }
  // 12) Falltür
  if (IN(T.s12, T.s13, t)) { const k = smooth(T.s12 + 0.2, T.falltueren + 0.3, t); const v = at(VC[0], DOOR.x, -2.0 * k, DOOR.z, 0.4); v.arms[1].rotation.set(-2.9, 0, -0.1); v.expr = "squint";
    if (t > T.eng - 0.6) { const b = walkTo(BIG, V(DOOR.x - 3.5, 0, DOOR.z - 2.5), V(DOOR.x - 1.0, 0, DOOR.z - 0.9), T.eng - 0.6, T.amerikaner, t, 6); rifle(BIG); BIG.expr = t > T.amerikaner ? "shock" : "squint"; if (t > T.amerikaner) { BIG.neck.rotation.x = 0.6; BIG.arms.forEach((a, i) => a.rotation.set(-0.4, 0, i ? -0.9 : 0.9)); } } }
  // 13–14) Tunnelratte in Ebene 3
  if (IN(T.s13, T.s15, t)) { const R = ROOM.l3, x = lerp(-9.5, -5.6, smooth(T.s13, T.skorpione, t)); const r = at(RAT, x, UGY + R.y0 + 0.12, -0.5, Math.PI / 2); crawl(RAT, t < T.schlangen ? t : T.schlangen); r.expr = t > T.schlangen ? "fear" : "squint";
    if (t > T.schlangen) { r.arms[1].rotation.set(-2.2, 0, -0.1); r.neck.rotation.x = -1.0; }
    FLASH.visible = true; const h = handW(r, 1); FLASH.position.copy(h); FLASH.rotation.set(0, Math.PI / 2, 0); spot.intensity = 30; flashP.intensity = 0.7; flashP.position.set(h.x + 0.35, UGY + R.y0 + 0.5, -0.5); spot.position.set(h.x, UGY + R.y0 + 0.45, -0.5); spot.target.position.set(h.x + 4, h.y - 0.1, h.z); PISTOL.visible = true; PISTOL.position.copy(handW(r, 0)); PISTOL.rotation.set(0, Math.PI / 2, 0); }
  // 16) Kommentarfrage: du am offenen Eingang
  if (IN(T.s16, T.s17, t)) { const p = at(PL, DOOR.x + 0.2, 0, DOOR.z + 1.4, 0.15); rifle(p); p.expr = "squint"; p.neck.rotation.x = -0.1; }
  // 17) Heute: Touristin kriecht hinein
  if (IN(T.s17, T.ende + 1, t) && t < T.s18) { const k = smooth(T.tourist, T.tourist + 2.4, t); const v = at(TOUR, DOOR.x, -1.6 * k, DOOR.z + 0.1, Math.PI); v.arms.forEach((a, i) => a.rotation.set(-2.7, 0, i ? -0.2 : 0.2)); v.expr = "laugh"; }
  ALL.forEach((c) => { if (c.root.visible) faceUpdate(c, t); });
}
function fx(t) {
  MIST.forEach((s, i) => { const u = s.userData; s.position.set(u.x + Math.sin(t * 0.12 + u.ph) * 3, u.y + Math.sin(t * 0.3 + u.ph) * 0.3, u.z + Math.cos(t * 0.1 + u.ph) * 2); s.scale.setScalar(u.s); });
  BUGS.forEach((g) => { const u = g.userData; g.position.set(u.x + Math.sin(t * 1.3 + u.ph) * 1.2, u.y + Math.sin(t * 2.1 + u.ph) * 0.4, u.z + Math.cos(t * 1.1 + u.ph) * 1.2); });
  RAYS.forEach((r, i) => (r.material.opacity = 0.06 + Math.sin(t * 0.5 + i) * 0.015));
  // Grube: Laubdecke fällt
  const kc = t < T.s1 ? smooth(0.15, 0.7, t) : smooth(T.boden, T.boden + 0.55, t); COVER.visible = t < 1.2 || IN(T.s1, T.boden + 0.9, t) || t > T.s15; if (t <= T.s15) { COVER.position.y = 0.01 - 1.9 * kc * kc; COVER.rotation.set(0.5 * kc, 0, 0.35 * kc); } else { COVER.position.y = 0.01; COVER.rotation.set(0, 0, 0); }
  FLIES.forEach((f, i) => f.position.set(PIT.x + Math.sin(t * (3 + i) + i) * 0.5, -1.0 + Math.sin(t * (4 + i * 0.7)) * 0.35, PIT.z + Math.cos(t * (2.5 + i) + i * 2) * 0.5));
  // Granate: Stift raus
  const kr = smooth(T.beruehrt + 0.1, T.beruehrt + 0.4, t); GREN.userData.ring.position.set(0.06 - 0.25 * kr, 0.1 - 0.06 * kr, 0.02 + 0.1 * kr); WIRE.position.z = WZ - 0.12 * smooth(T.beruehrt, T.beruehrt + 0.2, t);
  // Stachelkugel: hängt oben, schwingt ab T.kugel
  const ks = t - T.kugel, th = ks < 0 ? -1.05 : -1.05 * Math.cos(Math.min(ks, 6) * 2.2) * Math.exp(-ks * 0.25); const L = 7.6;
  MACE.position.set(MPIV.x + Math.sin(th) * L, MPIV.y - Math.cos(th) * L, MPIV.z); MACE.rotation.set(0, t * 0.6, th); ROPE.position.copy(MPIV); ROPE.scale.set(1, L - 0.55, 1); ROPE.rotation.set(0, 0, th);
  SPARK.visible = IN(T.feuert, T.feuert + 0.35, t); SPARK.position.set(CX, 0.12, CZ); SPARK.scale.setScalar(0.4 + 2.4 * (1 - (t - T.feuert) / 0.35));
  // Falltür: offen bis VC unten
  const kl = smooth(T.falltueren - 0.1, T.falltueren + 0.5, t); LID.rotation.x = (t < T.s12 ? 0 : -1.9 * (1 - kl)) + (IN(T.s16, T.s18, t) ? -1.9 : 0);
  // Diorama
  const fl = 0.85 + Math.sin(t * 9) * 0.1 + Math.sin(t * 23) * 0.05; FIRE.material.opacity = fl; LAMPS.forEach((g, i) => (g.material.opacity = 0.75 + Math.sin(t * 7 + i * 2) * 0.12));
  USMOKE.forEach((s, i) => { const u = ((t * 0.18 + i / USMOKE.length) % 1); const n = 8, k = Math.min(n - 1, Math.floor(u * n)), f = u * n - k; const R = ROOM[`smoke${k}`], R2 = ROOM[`smoke${Math.min(n - 1, k + 1)}`];
    const x = lerp(R.cx, R2.cx, f), y = lerp(R.cy, R2.cy, f); if (u > 0.94) { s.position.set(ROOM.smoke7.x1 + (u - 0.94) * 12, UGY + 0.4 + (u - 0.94) * 14, -0.3); s.material.opacity = 0.35 * (1 - (u - 0.94) / 0.06); s.scale.setScalar(0.6 + (u - 0.94) * 20); } else { s.position.set(x, y, -0.3); s.material.opacity = 0.32; s.scale.setScalar(0.45); } });
  SIGN200.visible = t > T.km && t < T.s12; LVL.forEach((s, i) => (s.visible = t > T.ebenen + i * 0.2 && t < T.s12)); LID2.rotation.z = 0;
  // Schlange + Skorpione
  SNAKE.children.forEach((s, i) => { const x = -3.2 + i * 0.07, w = Math.sin(t * 4 - i * 0.5) * 0.08; s.position.set(x + (t > T.schlangen ? 0.15 * Math.sin(t * 2) : 0), UGY + ROOM.l3.y0 + 0.07, -0.5 + w); }); SNAKE.children[SNAKE.children.length - 1].position.x = -3.28 + (t > T.schlangen ? 0.15 * Math.sin(t * 2) : 0);
  SCORP.forEach((g, i) => { g.position.set(-3.6 + i * 0.3, UGY + ROOM.l3.y0 + 0.25 + i * 0.2, -0.98); g.rotation.set(Math.PI / 2, 0, 1.2 + i + Math.sin(t * 3 + i) * 0.2); });
  // Lichtung
  const k10 = smooth(T.zehnte, T.zehnte + 0.6, t); HELMS[6].material.emissiveIntensity = 1.6 * k10; RED.material.opacity = k10 * (0.8 + Math.sin(t * 5) * 0.15); ONE10.visible = t > T.zehnte;
  CCSIGN.visible = t > T.s17;
}
// =====================================================================
// Shots
const TUL = new THREE.PointLight("#ffc890", 0, 7, 1.4); ZONE.add(TUL);
// =====================================================================
const S = []; const shot = (s, e, f, o = {}) => S.push({ s, e, f, sunP: o.sun || [0, 0, 0], fill: o.fill ?? 0, r: o.r || 30 });
const SQ = (t, i = 1) => [SARGE, PL, G2, G3][i].root.position.clone();
// 0) Drohne übers Blätterdach → Sturz auf den Trupp
shot(0, T.s1, (lt, t, d) => { if (t < T.jahr) { camSpline(t, T.jahr, [V(PIT.x + 0.2, 1.9, PIT.z + 0.4), V(PIT.x + 0.1, 0.9, PIT.z + 0.15), V(PIT.x, 0.25, PIT.z)], [V(PIT.x, -1.9, PIT.z - 0.05)], ease.in, 72, 44); shakeCam(t, 0.012 + 0.03 * smooth(T.jahr - 0.8, T.jahr, t)); camera.rotateZ(Math.sin(t * 2.4) * 0.12); return; }
  const p = SQ(t, 1); camSpline(t - T.jahr, T.s1 - T.jahr, [P3(p.z + 26, 0.8, 4.2), P3(p.z + 11, 1.2, 4.2), V(p.x + 3.8, 3.4, p.z + 5.0)], [P3(p.z + 14, 0, 1.6), P3(p.z, 0, 1.6), V(p.x - 0.2, 1.2, p.z - 2)], ease.out, 58, 48); }, { sun: [0, 0, 2], r: 24 });
// 1) Bodenkamera zwischen Farnen
shot(T.s1, T.s2, (lt, t, d) => { const h = headW(PL); if (t < T.tausende) { camSpline(lt, T.tausende - T.s1, [h.clone().add(V(-4.2, -0.2, -2.2)), h.clone().add(V(-3.5, -0.2, -1.8))], [h.clone().add(V(0, -0.5, 0))], ease.out, 48, 46); hand(t, 0.01); return; }
  const u = smooth(T.tausende, T.s2, t), a = -2.0 + u * 1.0; camera.position.set(h.x + Math.sin(a) * 4.3, h.y + 0.4, h.z - Math.cos(a) * 4.3); camera.lookAt(h.x, h.y - 0.5, h.z); camera.fov = 52; camera.updateProjectionMatrix(); }, { sun: [0, 0, 2], fill: 1.5, r: 14 });
// 2) „Weil sie unter dir sind“ – Stiefel, dann Erdschnitt
shot(T.s2, T.s3, (lt, t, d) => { if (t < T.unter) { const p = PL.root.position; camSpline(t - T.s2, T.unter - T.s2, [V(p.x + 2.8, 2.8, p.z + 3.8), V(p.x + 2.1, 2.2, p.z + 2.9)], [V(p.x, 0.8, p.z - 0.3)], ease.out, 50, 44); }
  else { const R = ROOM.l1a; camSpline(t - T.unter, T.s3 - T.unter, [V(R.cx + 3.5, UGY - 0.6, 9.0), V(R.cx + 2.6, UGY - 1.2, 6.8)], [V(R.cx + 2.0, UGY - 1.4, -0.5), V(R.cx + 2.0, UGY - 1.8, -0.5)], ease.sine, 50, 46); } }, { sun: [0, 0, 0], fill: 2, r: 14 });
// 3) Frage: hohe Schräge über den Pfad
shot(T.s3, T.s4, (lt, t, d) => { const p = SQ(t, 0); camSpline(lt, d, [P3(p.z - 10, 0, 6.5), P3(p.z - 8.5, 0, 5.5)], [V(p.x, 1, p.z + 2)], ease.sine, 46, 44); }, { sun: [0, 0, -2], r: 20 });
// 4) Grube: hinter den Stiefeln, dann aus der Grube nach oben
shot(T.s4, T.s5, (lt, t, d) => { if (t < T.boden) camSpline(t - T.s4, T.boden - T.s4, [P3(PIT.z + 7.5, -1.0, 1.1), P3(PIT.z + 4.8, -0.8, 0.8)], [PL.root.position.clone().add(V(0, 0.7, -1.2))], ease.out, 58, 46);
  else if (t < T.punji) { camSpline(t - T.boden, T.punji - T.boden, [V(PIT.x + 1.2, 2.6, PIT.z - 4.4), V(PIT.x + 0.8, 2.2, PIT.z - 3.8)], [V(PIT.x, 0.0, PIT.z)], ease.out, 52, 50); shakeCam(t, 0.01 * Math.exp(-(t - T.boden) * 3)); }
  else camSpline(t - T.punji, T.s5 - T.punji, [V(PIT.x + 2.8, 3.0, PIT.z - 2.8), V(PIT.x + 2.4, 2.8, PIT.z - 2.4)], [V(PIT.x, -0.1, PIT.z)], ease.sine, 50, 48); }, { sun: [PIT.x, 0, PIT.z], fill: 1.5, r: 8 });
// 5) Makro auf die Spitzen
shot(T.s5, T.s6, (lt, t, d) => { const a = 0.4 + ease.io(clamp(lt / d)) * 2.4, r = lerp(0.6, 0.4, lt / d); camera.position.set(PIT.x + Math.sin(a) * r, lerp(1.3, 0.45, ease.io(clamp(lt / d))), PIT.z + Math.cos(a) * r); camera.lookAt(PIT.x, -1.5, PIT.z); camera.fov = lerp(52, 40, lt / d); camera.updateProjectionMatrix(); }, { sun: [PIT.x, 0, PIT.z], fill: 2.2, r: 6 });
// 6) Getragen – Kamera fährt rückwärts vor ihnen
shot(T.s6, T.s7, (lt, t, d) => { const h = headW(G3); camSpline(lt, d, [h.clone().add(V(2.4, 1.0, -6.2)), h.clone().add(V(-1.2, 0.6, -4.9))], [h.clone().add(V(0, -0.5, 0))], ease.io, 50, 44); hand(t, 0.012); }, { sun: [0, 0, -4], fill: 1.4, r: 10 });
// 7) Draht entlang zur Granate
shot(T.s7, T.s8, (lt, t, d) => { if (t < T.kumpel) camSpline(lt, T.kumpel - T.s7, [V(WX - 0.9, 0.26, WZ - 1.3), V(WX + 0.1, 0.24, WZ - 1.15), V(WX + 0.85, 0.3, WZ - 1.0)], [V(WX - 0.6, 0.16, WZ), V(WX + 1.0, 0.17, WZ), V(WX + 1.65, 0.22, WZ + 0.06)], ease.sine, 44, 36); else camSpline(t - T.kumpel, T.s8 - T.kumpel, [V(WX - 5.2, 2.4, WZ + 5.2), V(WX - 6.2, 3.0, WZ + 6.4)], [V(WX + 0.4, 0.8, WZ + 1.6)], ease.out, 50, 54); }, { sun: [WX, 0, WZ], fill: 1.2, r: 6 });
// 8) Froschperspektive: Kugel schwingt herab
shot(T.s8, T.s9, (lt, t, d) => { camSpline(lt, d, [P3(MZ - 3.5, 1.8, 0.45), P3(MZ - 3.0, 1.6, 0.5)], [V(MX, 6.5, MZ + 0.5), V(MX, 2.4, MZ + 1)], ease.sine, 62, 58); camera.lookAt(MACE.position.clone().lerp(V(MX, 2.2, MZ), 0.35)); }, { sun: [MX, 0, MZ], fill: 1.2, r: 14 });
// 9) Makro Patrone
shot(T.s9, T.s10, (lt, t, d) => { camSpline(lt, d, [V(CX + 2.8, 2.2, CZ - 4.0), V(CX + 2.4, 1.9, CZ - 3.5)], [V(CX, 1.0, CZ)], ease.out, 50, 42); if (t > T.feuert) shakeCam(t, 0.02 * Math.exp(-(t - T.feuert) * 5)); }, { sun: [CX, 0, CZ], fill: 1.5, r: 5 });
// 10) Erdschnitt: Rückfahrt über das ganze Diorama
shot(T.s10, T.s11, (lt, t, d) => camSpline(lt, d, [V(-14, UGY + 1.0, 4), V(-6, UGY - 2, 18), V(0, UGY - 4.5, 30)], [V(-15, UGY - 2, 0), V(-6, UGY - 4, 0), V(0, UGY - 5.5, 0)], ease.io, 44, 46), { sun: [0, UGY, 0], r: 30 });
// 11) Fahrt durch die Räume → Rauch tritt weit weg aus
shot(T.s11, T.s12, (lt, t, d) => { const k = (t < T.lazarett ? 0 : t < T.kuechen ? 1 : t < T.rauch ? 2 : 3); const X = [ROOM.sleep.cx, ROOM.hosp.cx, ROOM.kitchen.cx, 14][k], Y = [ROOM.sleep.cy, ROOM.hosp.cy, ROOM.kitchen.cy, UGY - 1.2][k];
  const s0 = [T.s11, T.lazarett, T.kuechen, T.rauch][k], s1 = [T.lazarett, T.kuechen, T.rauch, T.s12][k]; camSpline(t - s0, s1 - s0, [V(X - 1.2, Y + 0.8, k === 3 ? 12 : 5.2), V(X + 0.6, Y + 0.5, k === 3 ? 10 : 4.2)], [V(X, Y - 0.2, -1.2), V(X + 1, Y - 0.1, -1.2)], ease.sine, 44, 40); }, { sun: [4, UGY, 0], fill: 1.5, r: 16 });
// 12) Falltür
shot(T.s12, T.s13, (lt, t, d) => camSpline(lt, d, [V(DOOR.x + 4.6, 3.4, DOOR.z + 4.4), V(DOOR.x + 4.0, 3.6, DOOR.z + 5.0)], [V(DOOR.x, 0.2, DOOR.z), V(DOOR.x - 0.4, 1.2, DOOR.z + 0.3)], ease.sine, 56, 54), { sun: [DOOR.x, 0, DOOR.z], fill: 1.2, r: 8 });
// 13) Tunnelratte kriecht auf uns zu
shot(T.s13, T.s14, (lt, t, d) => { const R = ROOM.l3, p = RAT.root.position; camSpline(lt, d, [V(p.x + 1.9, UGY + R.y0 + 0.6, 6.6), V(p.x + 1.2, UGY + R.y0 + 0.55, 5.9)], [V(p.x + 0.8, UGY + R.y0 + 0.4, -0.5)], ease.out, 42, 40); hand(t, 0.006); TUL.position.set(p.x, UGY + R.y0 + 0.7, 0.6); TUL.intensity = 5; }, { sun: [0, UGY, 0], fill: 2.2, r: 10 });
// 14) Über die Schulter: Lichtkegel erfasst Schlange + Skorpione
shot(T.s14, T.s15, (lt, t, d) => { const R = ROOM.l3, p = RAT.root.position; camSpline(lt, d, [V(-4.2, UGY + R.y0 + 0.6, 6.6), V(-4.9, UGY + R.y0 + 0.55, 5.9)], [V(-4.9, UGY + R.y0 + 0.4, -0.5)], ease.sine, 42, 40); hand(t, 0.008); TUL.position.set(-4.4, UGY + R.y0 + 0.7, 0.6); TUL.intensity = 5; }, { sun: [0, UGY, 0], fill: 1.6, r: 10 });
// 15) Lichtung im Abendlicht: 10 Helme
shot(T.s15, T.s16, (lt, t, d) => camSpline(lt, d, [V(CLR.x - 2.6, 1.6, CLR.z + 7.8), V(CLR.x - 1.2, 1.7, CLR.z + 6.8)], [V(CLR.x, 1.3, CLR.z), V(CLR.x + 0.6, 1.5, CLR.z)], ease.sine, 46, 42), { sun: [CLR.x, 0, CLR.z], fill: 1, r: 10 });
// 16) Kommentarfrage: Push-in auf dich am Eingang
shot(T.s16, T.s17, (lt, t, d) => { const h = headW(PL); camSpline(lt, d, [h.clone().add(V(1.0, 0.0, 5.2)), h.clone().add(V(0.6, -0.05, 4.2))], [h.clone().add(V(0, -0.5, 0))], ease.out, 46, 44); }, { sun: [DOOR.x, 0, DOOR.z], fill: 2, r: 8 });
// 17) Heute: Touristin, Schild, dann runter auf den Pfad (Loop)
shot(T.s17, T.s18, (lt, t, d) => { if (t < T.pass) camSpline(t - T.s17, T.pass - T.s17, [V(DOOR.x + 1.5, 3.4, DOOR.z + 3.8), V(DOOR.x + 1.0, 2.5, DOOR.z + 2.7)], [V(DOOR.x - 0.1, 0.8, DOOR.z + 0.2)], ease.sine, 52, 50);
  else camSpline(t - T.pass, T.s18 - T.pass, [P3(PIT.z + 4, 0.4, 1.4), P3(PIT.z + 2.4, 0.3, 0.9)], [P3(PIT.z, 0, 0)], ease.out, 48, 44); }, { sun: [DOOR.x, 0, DOOR.z], fill: 0.6, r: 12 });
// 18) Outro: Steigflug übers Blätterdach
shot(T.s18, T.ende + 1, (lt, t, d) => camSpline(lt, d, [P3(10, 0, 4), V(pathX(24) + 2, 72, 40)], [P3(-10, 0, 2), V(pathX(-40), 6, -40)], ease.sine, 50, 52), { sun: [0, 0, 0], r: 40 });
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) { TUL.intensity = 0;
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.12; g.warm.value = 0.08; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.42;
  cast(t); fx(t);
  const ug = UG(t), dusk = IN(T.s15, T.s16, t), today = IN(T.s17, T.s18, t);
  skyU.warm.value = dusk ? 1 : 0; ZONE.fog.color.set(dusk ? "#c89a78" : ug ? "#2a2018" : "#9fb59a"); ZONE.fog.density = ug ? 0.004 : dusk ? 0.014 : 0.009;
  sunAt(s.sunP[0], s.sunP[1], s.sunP[2], s.r);
  const tun = IN(T.s13, T.s15, t);
  sun.intensity = tun ? 0 : dusk ? 1.4 : today ? 2.6 : 2.2; sun.color.set(dusk ? "#ff9a5a" : "#fff0d0"); hemi.intensity = tun ? 0.18 : ug ? 0.7 : 0.9; ZONE.environmentIntensity = tun ? 0.02 : 0.3;
  ugL.forEach((l, i) => (l.intensity = ug ? (i === 3 ? (tun ? 0 : 4) : 7) * (0.9 + Math.sin(t * 8 + i) * 0.1) : 0));
  ZONE.updateMatrixWorld(true);
  s.f(lt, t, d);
  { const w = 1 - ease.out(clamp(lt / 0.5)); camera.fov += w * 12; camera.rotateZ(Math.sin(t * 0.7) * 0.012 + w * 0.03 * (S.indexOf(s) % 2 ? 1 : -1)); camera.updateProjectionMatrix(); }
  camFill.intensity = s.fill; camFill.position.copy(camera.position).add(V(0, 0.4, 0));
  if (IN(T.s5, T.s6, t) && t > T.gleich) g.dark.value = 0.35 * smooth(T.gleich, T.gleich + 0.5, t);
  if (IN(T.feuert, T.feuert + 0.3, t)) { g.flash.value = 0.55 * (1 - (t - T.feuert) / 0.3); g.flashCol.value.set("#ff3a2a"); }
  const hitF = (t0, a, col, dur = 0.35) => { if (IN(t0, t0 + dur, t)) { g.flash.value = a * (1 - (t - t0) / dur); g.flashCol.value.set(col); } };
  hitF(T.stuerzt + 0.3, 0.5, "#ff3a2a"); hitF(T.stiefel, 0.35, "#ff3a2a"); hitF(T.boom, 0.95, "#ffb050", 0.5); hitF(T.kugel + 0.71, 0.6, "#ff3a2a");
  if (IN(T.boom, T.boom + 1.2, t)) shakeCam(t, 0.05 * Math.exp(-(t - T.boom) * 3)); if (IN(T.kugel + 0.71, T.kugel + 1.3, t)) shakeCam(t, 0.03 * Math.exp(-(t - T.kugel - 0.71) * 4));
  if (dusk) { g.warm.value = 0.45; g.vig.value = 0.55; }
  if (tun) g.vig.value = 0.7;
  if (today) { g.sat.value = 1.2; g.warm.value = 0; }
  camera.near = 0.02; camera.far = 6000; camera.updateProjectionMatrix();
  bloom.strength = tun ? 0.28 : ug ? 0.5 : 0.22; bloom.threshold = 0.9;
  rpass.scene = ZONE; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(ZONE, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
window.DBGPOS = () => { const r = (v) => [v.x, v.y, v.z].map((x) => +x.toFixed(2)); return { pl: r(headW(PL)), all: ALL.filter(c=>c.root.visible).map(c=>r(headW(c))) }; };
