// =====================================================================
// Video 50 v2 „Keiner geht ins Gym“ – Figuren, Kamera, Rendern (reine Funktion von t)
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
// ---------- Besetzung ----------
const ICHP = V(0, 0, 3.4);
const HALLT = (t) => (t >= T.halle && t < T.abo) || (t >= T.hart && t < T.bus) || (t >= T.pump && t < T.letzt) || (t >= T.abo && t < T.warb);
// Muskel-Kurve: wächst in Schüben (pro Wiederholung ein „Plopp“ mit Überschwingen)
function grow(t, t0, t1, m0, m1, per) { if (t < t0) return m0; const n = Math.max(1, Math.round((t1 - t0) / per)), k = Math.min((t - t0) / per, n), f = Math.floor(k), fr = k - f;
  const pop = f >= n ? 0 : 1 - Math.pow(1 - clamp(fr * 4), 3); const wob = f >= n ? 0 : Math.sin(clamp(fr * 4) * Math.PI) * 0.25;
  return m0 + (m1 - m0) * (Math.min(n, f + pop) + wob / n) / n; }
function mOf(t) { if (t < T.huss) return 0; if (t < T.komisch) return grow(t, T.huss, T.hussE, 0, 0.8, 0.42);
  if (t < T.bank) return grow(t, T.komisch, T.bank, 0.8, 1.6, 0.5); if (t < T.knie) return grow(t, T.bank, T.knie, 1.6, 2.3, 0.45); if (t < T.abo) return grow(t, T.knie, T.abo, 2.3, 2.7, 0.6);
  if (t < T.hart) return 2.7; if (t < T.bus) return t < T.brust ? 2.7 : t < T.ruecken ? grow(t, T.brust, T.ruecken, 2.7, 3.05, T.ruecken - T.brust) : t < T.schult ? grow(t, T.ruecken, T.schult, 3.05, 3.4, T.schult - T.ruecken) : grow(t, T.schult, T.bus, 3.4, 3.8, T.bus - T.schult);
  if (t < T.pump) return 3.8; if (t < T.letzt) return grow(t, T.pump, T.letzt, 3.8, 4.4, 0.7); if (t < T.ab) return grow(t, T.letzt, T.ab, 4.4, 5.0, 0.45); return 5.0 + 0.08 * Math.sin(t * 2); }
const press = (t, per = 0.42) => 0.5 + 0.5 * Math.cos(t * Math.PI * 2 / per);
function lieOnBench(b, t, per) { const p = G3(0, 0.75, 0.75); b.root.position.copy(p); b.root.rotation.set(-Math.PI / 2, 0, 0);
  b.legs.forEach((l) => l.rotation.set(1.45, 0, 0)); const k = press(t, per); b.arms.forEach((a, i) => { a.rotation.set(-Math.PI / 2, 0, i ? -0.12 : 0.12); a.scale.set(1, 0.55 + 0.45 * k, 1); });
  BAR.visible = true; BAR.position.set(0, 2.0 + 0.12 * mOf(t), (1.02 * (0.55 + 0.45 * k) + 0.06) * 1); b.expr = "angry"; }
function curl(b, t, per = 0.5) { DB.forEach((d) => (d.visible = true)); b.arms.forEach((a, i) => { const k = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 / per + i * Math.PI); a.rotation.set(-0.2 - 2.2 * k, 0, i ? -0.25 : 0.25); }); b.expr = "angry"; }
const spread = (b, m) => b.arms.forEach((a, i) => (a.rotation.z += (i ? -1 : 1) * Math.min(0.9, 0.12 * m)));
function cast(t) {
  ALL.forEach((c) => { c.root.visible = false; c.arms.forEach((a) => a.scale.set(1, 1, 1)); }); TEARS.forEach((d) => (d.visible = false));
  [FORM, NEWS, CLIP, PROTEST, PILE, CNTM, RAIN, CAR, BALLOT].forEach((o) => (o.visible = false));
  BAR.visible = false; BAG.visible = false; DB.forEach((d) => (d.visible = false)); RAGS.forEach((r) => (r.visible = false)); BUS.visible = false;
  const m = mOf(t), bare = t > T.bank + 0.7; muscle(m, bare);
  const b = ICH; const big = (c) => c.root.scale.setScalar(c.sc * (1 + 0.12 * m));
  // Sofa-Stadt immer bevölkert (auch aus der Luft zu sehen)
  const lookAtMe = t >= T.warb && t < T.hart || t >= T.schweb;
  SOFAS.forEach((s, i) => { const ry = s.g.rotation.y; const c = sitAt(s.c, s.g.position.x, seatY(s.c, SEAT), s.g.position.z + Math.cos(ry) * 0.12, ry);
    c.neck.rotation.x = 0.22; c.arms[1].rotation.set(-1.35 - 0.35 * Math.max(0, Math.sin(t * 2.1 + i)), 0, -0.1); c.closed = 0.45; c.expr = "neutral";
    if (lookAtMe) { c.closed = 0; c.expr = "shock"; c.neck.rotation.x = t >= T.schweb ? -0.7 : 0; if (t < T.schweb) c.neck.rotation.y = clamp((b.root.position.x - s.g.position.x) * 0.12 * Math.cos(ry), -0.9, 0.9); } });
  const bk = sitAt(BAECKER, BAEP.x, seatY(BAECKER, SEAT), BAEP.z - 0.12, Math.PI); bk.expr = "smile"; bk.arms[1].rotation.set(-1.9 - 0.4 * Math.max(0, Math.sin(t * 3)), 0, -0.25); bk.closed = 0.3;
  CROI.position.y = -1.1; if (t >= T.croi && t < T.hart) { bk.expr = "shock"; bk.closed = 0; bk.arms[1].rotation.set(-1.9, 0, -0.25); const u = Math.max(0, t - T.croi - 0.6); CROI.position.y = -1.1 - Math.min(1.3, 4.9 * u * u); }
  const na = sitAt(NACHBAR, NACP.x, seatY(NACHBAR, SEAT) - 0.05, NACP.z - 0.05, Math.PI); na.expr = "neutral"; na.closed = 0.6; na.neck.rotation.set(0.35, 0.2, 0.1); na.arms.forEach((a, i) => a.rotation.set(-0.2, 0, i ? -0.4 : 0.4)); if (t >= T.kopf && t < T.hart) { const u = smooth(T.kopf + 0.4, T.kopf + 1.6, t); na.neck.rotation.set(0.35 * (1 - u), lerp(0.2, -1.0, u), 0.1 * (1 - u)); na.closed = 0.6 * (1 - u); if (u > 0.5) na.expr = "shock"; }
  if (t < T.halle) {
    BAG.visible = true;
    if (t < T.rund) { walkTo(b, V(-9, 0, ICHP.z), V(2, 0, ICHP.z), 0, T.baeck + 1.0, t, 7); b.expr = "smile"; }
    else { at(b, 22, 0.5, 1.6, 0); b.expr = t > T.fuenf ? "laugh" : "smile"; b.arms[1].rotation.set(-2.9, 0, -0.35); b.neck.rotation.x = -0.12; }
  } else if (t < T.huss) { walkTo(b, G3(0, 0, 9), G3(0, 0, 3), T.halle, T.keine, t, 7); if (t > T.keine) { b.arms.forEach((a, i) => a.rotation.set(-0.2, 0, i ? 2.4 : -2.4)); b.expr = "laugh"; b.root.rotation.y = (t - T.keine) * 2.2; } else b.expr = "smile"; }
  else if (t < T.komisch) { show(b); lieOnBench(b, t, 0.42); }
  else if (t < T.bank) { at(b, GX, UGY, 2.5, 0); curl(b, t); if (t < T.wachs) { b.expr = "shock"; b.neck.rotation.x = 0.35; b.neck.rotation.y = -0.5; } }
  else if (t < T.knie) { show(b); lieOnBench(b, t, 0.45); const tb = T.bank + 0.7; if (t > tb - 0.05) { b.expr = t < tb + 1 ? "shock" : "laugh"; }
    RAGS.forEach((r, i) => { const u = t - tb; if (u < 0 || u > 1.4) return; r.visible = true; const a = i * 2.4, sp = 1.6 + (i % 4) * 0.5; r.position.copy(G3(Math.cos(a) * sp * u, 1.4 + 3 * u - 4.5 * u * u, 0.75 + Math.sin(a) * sp * u)); r.rotation.set(u * 9 + i, u * 7, i); }); }
  else if (t < T.abo) { const sq = T.knie + (T.abo - T.knie) * 0.42;
    if (t < sq) { at(b, GX + 4, UGY, 9, 0); const k = 0.5 + 0.5 * Math.cos((t - T.knie) * Math.PI * 2 / 0.6); b.root.position.y -= 0.55 * (1 - k) * b.sc; b.legs.forEach((l) => (l.rotation.x = -1.2 * (1 - k))); b.root.rotation.x = 0.25 * (1 - k);
      b.arms.forEach((a, i) => a.rotation.set(-2.6, 0, i ? -0.7 : 0.7)); BAR.visible = true; BAR.position.set(0, 2.45 + 0.12 * m, -0.35); b.expr = "angry"; }
    else { at(b, GX + DOORX, UGY, DOORZ + 0.55, Math.PI); b.root.position.z -= Math.max(0, Math.sin(t * 9)) * 0.08; walkPose(b, t * 9, 0.5, 0); b.expr = t > sq + 0.8 ? "fear" : "angry"; b.neck.rotation.x = 0.1; } }
  else if (t < T.warb) { at(b, GX, UGY, 3, 0); const u = smooth(T.abo, T.abo + 0.5, t); b.expr = "smile"; b.arms[1].rotation.set(-1.55 * u, 0, -0.15); b.neck.rotation.set(-0.05, 0, 0.08 * Math.sin(t * 3)); }
  else if (t < T.hart) { walkTo(b, V(-30, 0, 4.4), V(-6, 0, 4.4), T.warb, T.hart + 0.5, t, 4.5); b.expr = "smile"; }
  else if (t < T.bus) {
    if (t < T.ruecken) { show(b); lieOnBench(b, t, 0.38); if (t < T.brust) b.expr = "angry"; }
    else if (t < T.schult) { at(b, GX + 7.5 - 1.6, UGY, -12.5, -Math.PI / 2); b.arms.forEach((a, i) => { const k = 0.5 + 0.5 * Math.sin(t * 9); a.rotation.set(-2.4 + 1.4 * k, 0, i ? -0.5 - 0.6 * k : 0.5 + 0.6 * k); }); b.expr = "angry"; }
    else { at(b, GX, UGY, 2.5, 0); DB.forEach((d) => (d.visible = true)); const k = 0.5 + 0.5 * Math.sin(t * 9); b.arms.forEach((a, i) => a.rotation.set(0, 0, (i ? -1 : 1) * (1.6 + 1.3 * k))); b.expr = "angry"; }
  }
  else if (t < T.pump) { BUS.visible = true; BUS.position.set(24, 0, 6.5); BUS.rotation.y = -Math.PI / 2; at(b, 28.6, 0, 11.6, 0); b.expr = "laugh"; spread(b, m); }
  else if (t < T.letzt) { at(b, GX, UGY, 3, 0); b.root.position.y += 0.08 + 0.14 * (0.5 + 0.5 * Math.sin(t * 3.2)); b.legs.forEach((l, i) => (l.rotation.x = 0.15 * Math.sin(t * 3.2 + i * 3))); spread(b, m); b.arms.forEach((a, i) => (a.rotation.z = (i ? -1 : 1) * 0.95)); b.expr = "shock"; }
  else if (t < T.schweb) { at(b, 22, 0, 3.6, 0); if (t < T.ab) { curl(b, t, 0.45); DB[0].visible = false; b.arms[0].rotation.set(0, 0, 0.9); } else { const u = t - T.ab; b.root.position.y = 0.6 * u * u + 0.4 * u; b.arms.forEach((a, i) => a.rotation.set(-0.3, 0, (i ? -1 : 1) * 1.1)); b.legs.forEach((l, i) => (l.rotation.x = 0.25 * Math.sin(t * 4 + i * 3))); b.expr = "shock"; } }
  else { const u = t - T.schweb; at(b, 22 - u * 1.6, 26 + Math.sin(t * 0.9) * 0.4, 3.6 + u * 0.4, -0.3); b.arms.forEach((a, i) => a.rotation.set(-0.3, 0, (i ? -1 : 1) * 1.15)); b.legs.forEach((l, i) => (l.rotation.x = 0.3 * Math.sin(t * 2 + i * 3))); b.root.rotation.z = Math.sin(t * 0.8) * 0.08; b.expr = t > T.ehrlich ? "laugh" : "smile"; if (t >= T.frage) b.expr = "smile"; }
  if (b.root.visible) big(b);
  b.talk = 0;
  ALL.forEach((c) => { if (c.root.visible) faceUpdate(c, t); });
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
const whip = (p0, p1, from, to, fov0 = 46, fov1 = 42) => (lt, t, d) => { const u = ease.sine(clamp(lt / d)), w = ease.out(clamp(lt / 0.25)); camera.position.copy(p0.clone().lerp(p1, u)); camera.up.set(0, 1, 0); camera.lookAt(from().clone().lerp(to(), w)); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); };
// Kamera folgt mir (Zielpunkt = Brust), Abstand wächst mit der Größe
const follow = (off0, off1, dy = 0, fov0 = 50, fov1 = fov0) => (lt, t, d) => { const s = 1 + 0.3 * mOf(t); const c = ICH.root.position.clone().add(V(0, (1.6 + dy) * ICH.sc * (1 + 0.12 * mOf(t)), 0)); camSpline(lt, d, [c.clone().addScaledVector(off0, s), c.clone().addScaledVector(off1, s)], [c], ease.sine, fov0, fov1); };
const TW = { town: 1 }, DAWN = { town: 1, dawn: 1 }, HL = { hall: 1 };
const DRONE = (lt, t, d) => camSpline(lt, d, [V(-46, 24, 8), V(-26, 14, 8.5), V(-10, 6.5, 9.0)], [V(-20, 0, 7), V(-8, 0, 6), V(ICH.root.position.x, 1.0, ICHP.z)], ease.io, 60, 50);
const top = (c) => () => headW(c).add(V(0, 0.1, 0));
// 1) Drohne über die Sofa-Stadt → ich mit Sporttasche
shot(0, T.ausser, DRONE, TW);
shot(T.ausser, T.baeck, (lt, t, d) => { const h = headW(ICH); camSpline(lt, d, [V(-10, 6.5, 9.0), h.clone().add(V(0.6, 0.9, 4.2)), h.clone().add(V(0.9, 0.1, 2.1))], [h.clone().add(V(0, -0.15, 0))], ease.io, 50, 44); }, TW);
shot(T.baeck, T.nach, whip(V(-5.4, 1.5, 11.0), V(-5.9, 1.4, 11.7), () => headW(ICH), top(BAECKER), 44, 40), TW);
shot(T.nach, T.hat, whip(V(8.4, 1.5, 11.0), V(8.9, 1.4, 11.7), top(BAECKER), top(NACHBAR), 44, 40), TW);
shot(T.hat, T.rund, fixed(V(11.2, 0.45, 11.6), V(10.7, 0.55, 12.1), V(9.5, 0.75, 13.7), 50, 44), TW);
// 2) Die ganze Stadt wird runder – Kran über die Sofareihe
shot(T.rund, T.ich, fixed(V(-34, 9, 7.5), V(-14, 6, 7.5), V(-20, 0.5, 13), 54, 50), TW);
shot(T.ich, T.fuenf, fixed(V(22.5, 0.25, 4.6), V(22.3, 0.2, 4.1), V(22, 5.0, 0.6), 66, 62), DAWN);
shot(T.fuenf, T.halle, fixed(V(22.0, 2.4, 7.0), V(22.0, 3.5, 3.4), V(22, 3.62, 0.14), 46, 30, ease.out), DAWN);
// 3) Volles Gym, keiner da
shot(T.halle, T.keine, fixed(G3(-9, 7.5, 18), G3(-3, 5, 13), G3(0, 1, -6), 62, 54), HL);
shot(T.keine, T.huss, (lt, t, d) => { const a = -0.6 + ease.sine(clamp(lt / d)) * 1.2; camera.position.copy(G3(Math.sin(a) * 4.5, 0.5, 3 + Math.cos(a) * 4.5)); camera.up.set(0, 1, 0); camera.lookAt(G3(0, 1.6, 3)); camera.fov = 60; camera.updateProjectionMatrix(); }, HL);
// 4) HUSS – von oben aufs Gesicht, dann seitlich: Brust und Arme ploppen
{ const h = (T.huss + T.hussE) / 2;
  shot(T.huss, h, (lt, t, d) => { const hw = headW(ICH); camera.position.copy(hw.clone().add(V(0.05, 1.35, 0.2))); camera.up.set(0, 0, -1); camera.lookAt(hw.clone().add(V(0, 0, 0.25))); camera.fov = 52; camera.updateProjectionMatrix(); shakeCam(t, 0.006); }, HL);
  shot(h, T.komisch, fixed(G3(2.8, 1.6, 1.4), G3(2.5, 1.5, 1.0), G3(0, 0.9, 0.3), 54, 50), HL); }
// 5) „Was Komisches“ – Gesicht, dann Orbit bei Curls, Crash-Zoom auf den Bizeps
shot(T.komisch, T.wachs, faceCam(ICH, 2.0, 0.3, 0.1, 46, 42), HL);
shot(T.wachs, T.sek, (lt, t, d) => { const a = 0.2 + ease.sine(clamp(lt / d)) * 1.4; const r = 4 + 0.8 * mOf(t); camera.position.copy(G3(Math.sin(a) * r, 2.2, 2.5 + Math.cos(a) * r)); camera.up.set(0, 1, 0); camera.lookAt(G3(0, 1.6, 2.5)); camera.fov = 52; camera.updateProjectionMatrix(); }, HL);
shot(T.sek, T.bank, (lt, t, d) => { const u = ease.out(clamp(lt / 0.35)); const tg = handW(ICH, 1).add(V(0, 0.5, 0)); camera.position.copy(tg.clone().add(V(-1.2 + 0.6 * u, 0.4, 3.4 - 1.6 * u))); camera.up.set(0, 1, 0); camera.lookAt(tg); camera.fov = lerp(50, 40, u); camera.updateProjectionMatrix(); shakeCam(t, 0.01 * (1 - u)); }, HL);
// 6) T-Shirt platzt, dann Kniebeugen + Tür
shot(T.bank, T.knie, (lt, t, d) => { fixed(G3(3.2, 2.0, 2.6), G3(2.8, 1.9, 2.2), G3(0, 0.9, 0.2), 52, 48)(lt, t, d); shakeCam(t, IN(T.bank + 0.65, T.bank + 1.0, t) ? 0.04 : 0); }, HL);
{ const sq = T.knie + (T.abo - T.knie) * 0.42;
  shot(T.knie, sq, fixed(G3(4 + 4.5, 1.2, 9 + 4.2), G3(4 + 4.0, 1.0, 9 + 3.6), G3(4, 1.6, 9), 56, 52), HL);
  shot(sq, T.abo, (lt, t, d) => { fixed(G3(DOORX - 1.2, 1.9, DOORZ - 5.5), G3(DOORX - 0.9, 1.8, DOORZ - 4.6), G3(DOORX, 1.7, DOORZ), 50, 46)(lt, t, d); shakeCam(t, 0.008); }, HL); }
// 4. Wand: Bild friert ein, ich dreh mich zur Kamera – Abo + Like
shot(T.abo, T.warb, (lt, t, d) => faceCam(ICH, 3.4, 0, 0.3, 50, 46, -0.2)(lt, t, d), { hall: 1, freeze: 1 });
// 7) Stadt starrt mich an
shot(T.warb, T.mund, follow(V(-2.5, 0.6, 4.5), V(-1.5, 0.4, 4.0), 0, 54, 50), TW);
shot(T.mund, T.keiner, faceCam(LAZY[12], 1.6, 0.25, 0.1, 44, 40), TW);
shot(T.keiner, T.croi, fixed(V(-6, 3.5, -2.2), V(-9, 3.2, -2.0), V(-16, 1.2, 3.4), 58, 54), TW);
shot(T.croi, T.kopf, (lt, t, d) => fixed(V(-5.5, 1.55, 11.0), V(-5.8, 1.5, 11.6), headW(BAECKER).add(V(0, -0.35, 0)), 46, 42)(lt, t, d), TW);
shot(T.kopf, T.hart, (lt, t, d) => fixed(V(8.4, 1.55, 11.0), V(8.8, 1.5, 11.6), headW(NACHBAR).add(V(0, -0.15, 0)), 46, 42)(lt, t, d), TW);
// 8) Noch härter: Brust – Rücken – Schultern – Bus
shot(T.hart, T.brust, fixed(G3(0.6, 3.6, 3.6), G3(0.5, 3.0, 3.0), G3(0, 0.9, 0.4), 54, 50), HL);
shot(T.brust, T.ruecken, (lt, t, d) => { fixed(G3(-2.8, 1.4, 1.8), G3(-2.4, 1.3, 1.4), G3(0, 1.0, 0.2), 52, 48)(lt, t, d); shakeCam(t, 0.01); }, HL);
shot(T.ruecken, T.schult, fixed(G3(7.5 - 6.5, 2.6, -12.5 + 1.2), G3(7.5 - 5.6, 2.4, -12.5 + 0.9), G3(7.5 - 1.6, 2.2, -12.5), 54, 50), HL);
shot(T.schult, T.bus, follow(V(0.6, -0.6, 3.0), V(0.4, -0.7, 2.6), 0.2, 56, 52), HL);
shot(T.bus, T.pump, fixed(V(31.5, 2.2, 19.5), V(31, 2.3, 18.5), V(26.5, 2.4, 10), 56, 52), TW);
// 9) Füße heben ab – Bodenkamera
shot(T.pump, T.letzt, fixed(G3(2.2, 0.25, 8.6), G3(1.8, 0.25, 8.0), G3(0, 1.3, 3), 60, 56), HL);
// 10) Letzte Wiederholung draußen → Abheben (Untersicht)
shot(T.letzt, T.ab, follow(V(1.2, -0.5, 3.2), V(0.9, -0.55, 2.7), 0, 56, 52), TW);
shot(T.ab, T.schweb, (lt, t, d) => { const c = ICH.root.position.clone().add(V(0, 3, 0)); camera.position.set(22 + 2.5, 0.6, 3.6 + 9); camera.up.set(0, 1, 0); camera.lookAt(c); camera.fov = 62; camera.updateProjectionMatrix(); }, TW);
// 11) Über der Stadt
shot(T.schweb, T.unter, (lt, t, d) => { const p = ICH.root.position; camSpline(lt, d, [V(p.x + 9, p.y + 3, p.z + 12), V(p.x + 6, p.y + 2, p.z + 9)], [V(p.x, p.y + 2, p.z)], ease.sine, 58, 54); }, TW);
shot(T.unter, T.ehrlich, (lt, t, d) => { const p = ICH.root.position; camSpline(lt, d, [V(p.x + 1.5, p.y + 9, p.z - 3), V(p.x + 1, p.y + 7, p.z - 2.2)], [V(p.x - 4, 0, 10)], ease.sine, 62, 58); }, TW);
shot(T.ehrlich, T.frage, faceCam(ICH, 3.8, 0.4, 0.6, 46, 42, -0.3), TW);
shot(T.frage, T.cut, faceCam(ICH, 3.4, 0, 0.3, 46, 40, -0.2), TW);
shot(T.cut, DURATION + 1, DRONE, TW);
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.12; g.warm.value = 0.04; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.3;
  cast(t);
  const hall = !!s.hall;
  sunAt(s.dawn ? 22 : 0, 2, 45); sun.intensity = hall ? 0 : s.dawn ? 1.7 : 2.1; sun.color.set(s.dawn ? "#ffb070" : "#fff3dc"); hemi.intensity = hall ? 0.45 : 0.8; hemi.color.set(s.dawn ? "#ffd2b0" : "#e4f2ff"); TOWN.environmentIntensity = hall ? 0.25 : 0.3;
  TOWN.userData.sky.material.color.set("#ffffff"); TOWN.fog.color.set(s.dawn ? "#ffc9a0" : "#cfe8ff"); SUNRISE.visible = !!s.dawn;
  drawClock(BCLK, 5 * 60, false); BELL.rotation.z = 0;
  if (s.dawn) { g.warm.value = 0.32; g.vig.value = 0.4; }
  if (hall) { g.warm.value = 0.02; g.sat.value = 1.08; }
  if (s.freeze) { g.sat.value = 0.25; g.vig.value = 0.5; }
  g.grain.value = 0.012;
  TOWN.updateMatrixWorld(true);
  s.f(lt, t, d);
  const fl = (t0, dur, k, col) => { if (t > t0 - 0.02 && t < t0 + dur) { g.flash.value = Math.max(g.flash.value, k * (1 - (t - t0) / dur)); g.flashCol.value.set(col); } };
  fl(T.bank + 0.7, 0.2, 0.55, "#ffffff"); for (const k of [T.brust, T.ruecken, T.schult, T.bus, T.ab]) fl(k, 0.12, 0.4, "#ffffff"); fl(T.abo, 0.2, 0.5, "#ffffff"); fl(T.warb, 0.2, 0.5, "#ffffff"); fl(T.cut, 0.12, 0.6, "#ffffff");
  camera.near = 0.03; camera.far = 2000; camera.updateProjectionMatrix();
  bloom.strength = 0.25; bloom.threshold = 0.9;
  rpass.scene = TOWN; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(TOWN, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
