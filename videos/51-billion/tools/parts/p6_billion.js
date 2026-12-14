// =====================================================================
// Video 51 „1 Billion an einem Tag“ – Figuren, Kamera, Rendern (reine Funktion von t)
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
const S3 = (x, y, z) => V(700 + x, UGY + y, z), A3 = (x, y, z) => V(800 + x, UGY + y, z);
const night = (t) => t >= T.nacht && t < T.cut;
const cheer = (c) => c.arms.forEach((a, i) => a.rotation.set(-0.2, 0, i ? 2.5 : -2.5));
function cast(t) {
  ALL.forEach((c) => { c.root.visible = false; }); TEARS.forEach((d) => (d.visible = false));
  [FORM, NEWS, CLIP, PROTEST, PILE, CNTM, RAIN, CAR, BALLOT].forEach((o) => (o.visible = false));
  SOLD.visible = false; CARD.visible = false; HELI.visible = false; BALL2.visible = false; ICH.phone.visible = false;
  const b = ICH; let n = 0;
  // Passanten auf dem Platz (morgens / Loop)
  if (t < T.lambo || t >= T.cut) CROWD.slice(0, 10).forEach((c, i) => { const x = -10 + i * 2.3 + Math.sin(i) * 0.6, z = i % 2 ? 1.0 : 6.6; const p = at(c, x, 0, z, 0); if (t < T.konto) { walkPose(p, t * 5 + i, 0.8, 0.8); p.root.position.x += ((t * 1.2 + i * 3) % 10) - 5; p.root.rotation.y = Math.PI / 2; } else { face(p, ICHP.x, ICHP.z); p.expr = "shock"; } });
  if (t < T.lambo) { at(b, ICHP.x, 0, ICHP.z, 0.2); b.expr = t > T.konto ? "laugh" : "neutral"; b.arms[1].rotation.set(-1.2, 0, -0.2); b.phone.visible = t < T.konto; if (t > T.konto) cheer(b); }
  else if (t < T.fuenfzig) { walkTo(b, V(AUT.x - 3, 0, AUT.z + 20), V(AUT.x, 0, AUT.z + 14.5), T.lambo, T.autohaus, t, 7); b.expr = t > T.autohaus ? "laugh" : "smile"; if (t > T.autohaus) { face(b, AUT.x, AUT.z + 20); cheer(b); SOLD.visible = true; SOLD.position.set(AUT.x, 4.2, AUT.z + 3); SOLD.lookAt(camera.position); SOLD.scale.setScalar(4 * (1 + 0.5 * Math.max(0, 1 - (t - T.autohaus) * 5))); }
    const d = at(CROWD[11], AUT.x + 1.5, 0, AUT.z + 13.5, -0.6); d.expr = "shock"; }
  else if (t < T.hyper) { at(b, AUT.x, 0, AUT.z + 14.5, 0); b.expr = "squint"; b.neck.rotation.x = -0.45; }
  else if (t < T.jets) { at(b, 700 - 1.8, UGY, 5.5, 0.9); b.expr = t > T.alle ? "laugh" : "smile"; if (t > T.alle) cheer(b); HYPER.forEach((c, i) => (c.rotation.y = (i / 5) * Math.PI * 2 + Math.PI / 2 + t * 0.4)); }
  else if (t < T.yacht) { walkTo(b, V(AIR.x - 14, 0, AIR.z + 12), V(AIR.x + 6, 0, AIR.z + 12), T.jets, T.yacht, t, 7); b.expr = "laugh"; }
  else if (t < T.warb) { const q = V(SEA.x - 6, 0, SEA.z + 22); at(b, q.x, 0, q.z, Math.PI); b.expr = "laugh";
    HELI.visible = true; const u = smooth(T.heli - 1.0, T.heli + 1.4, t); const y0 = YACHTS[0]; HELI.position.set(y0.position.x - 5.6 * 1.4, lerp(14, 3.7, u), y0.position.z + lerp(-10, 0, u)); HELI.userData.rot.rotation.y = t * 30;
    if (t >= T.abo) { at(b, q.x, 0, q.z, 0); const k = smooth(T.abo, T.abo + 0.5, t); b.expr = "smile"; b.arms[1].rotation.set(-1.55 * k, 0, -0.15); b.neck.rotation.set(-0.05, 0, 0.08 * Math.sin(t * 3)); } }
  else if (t < T.real) { at(b, 800, UGY, 2.2, 0); b.expr = "laugh"; BALL2.visible = true; const bh = Math.abs(Math.sin(t * 5.5)); BALL2.position.set(0.45, 0.24 + bh * 0.75, 2.45); b.arms[1].rotation.set(-0.5 - bh * 0.3, 0, -0.15);
    PLAYERS.forEach((p, i) => { const k = [T.warriors, T.lakers, T.celtics, T.bulls][i]; at(p, 800 - 7.5 + i * 5, UGY, -9, 0); p.expr = t > k + 0.5 ? "laugh" : "neutral"; if (t > k + 0.5) cheer(p); });
    if (t > T.gekauft) { cheer(b); BALL2.position.y = 3.5 + Math.sin(t * 3) * 0.3; } }
  else if (t < T.nacht) { at(b, PITCH.x, 0, PITCH.z + 2, 0); b.expr = "laugh"; if (t > T.ach) { cheer(b); b.root.rotation.y = Math.sin(t * 2) * 0.4; }
    CROWD.slice(12, 20).forEach((c, i) => { const p = at(c, PITCH.x - 10 + i * 2.8, 1.0 + (i % 2), PITCH.z - 11.6 - (i % 2) * 1.4, 0); p.expr = "laugh"; cheer(p); }); }
  else if (t < T.firma) { sitAt(b, BENCH.x, seatY(b, 0.5), BENCH.z, 0); b.expr = "fear"; b.arms.forEach((a, i) => a.rotation.set(-2.6, 0, i ? -0.75 : 0.75)); b.neck.rotation.x = 0.25; if (t > T.wie) { b.expr = "shock"; b.neck.rotation.y = Math.sin(t * 9) * 0.3; } }
  else if (t < T.schulden) { walkTo(b, V(41, 0, 7), V(41, 0, 4.2), T.firma, T.apple, t, 7); b.expr = t > T.apple ? "laugh" : "angry"; if (t > T.apple && t < T.moment) cheer(b); if (t >= T.moment) { at(b, 41, 0, 4.2, 0); b.expr = "fear"; b.neck.rotation.x = 0.15; } }
  else if (t < T.cut) { sitAt(b, 36, seatY(b, 0.05), 1.3, 0.25); b.legs.forEach((l) => (l.rotation.x = -1.5)); b.expr = "fear"; b.neck.rotation.x = 0.3; b.arms.forEach((a, i) => a.rotation.set(-1.0, 0, i ? -0.25 : 0.25));
    CARD.visible = true; const h = handW(b, 1).lerp(handW(b, 0), 0.5); CARD.position.copy(h).add(V(0, 0.05, 0.08)); CARD.rotation.set(-0.1, b.root.rotation.y, 0); tears(b, t); if (t >= T.anruf && t < T.frage) { CARD.visible = false; b.arms[1].rotation.set(-2.5, 0, -0.65); b.phone.visible = true; b.phone.rotation.set(0, 0, 0); b.phone.position.set(-0.05, -1.12, 0.12); b.expr = "fear"; } if (t >= T.frage) { b.neck.rotation.x = 0; b.expr = "neutral"; } }
  else { at(b, ICHP.x, 0, ICHP.z, 0.2); b.expr = "smile"; }
  b.talk = talkWho(t, "N");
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
// Wischschwenk: Kamera fährt langsam, Blickziel reißt in 0,25 s vom alten zum neuen Ziel
const whip = (p0, p1, from, to, fov0 = 46, fov1 = 42) => (lt, t, d) => { const u = ease.sine(clamp(lt / d)), w = ease.out(clamp(lt / 0.25)); camera.position.copy(p0.clone().lerp(p1, u)); camera.up.set(0, 1, 0); camera.lookAt(from().clone().lerp(to(), w)); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); };
const TW = { town: 1 }, IN1 = { hall: 1 }, NT = { town: 1, night: 1 };
const DRONE = (lt, t, d) => camSpline(lt, d, [V(-46, 24, 8), V(-26, 14, 8.5), V(-8, 6.0, 9.0)], [V(-20, 0, 7), V(-8, 0, 6), V(ICHP.x, 1.0, ICHP.z)], ease.io, 60, 50);
// 0) Hook: Drohne → Push-in auf mich mit Handy
shot(0, T.aber, DRONE, TW);
shot(T.aber, T.acht, (lt, t, d) => { const h = headW(ICH); camSpline(lt, d, [V(-8, 6.0, 9.0), h.clone().add(V(0.8, 0.5, 3.2)), h.clone().add(V(0.5, 0.0, 1.7))], [h.clone().add(V(0, -0.3, 0))], ease.io, 50, 44); }, TW);
// 1) 8 Uhr, Konto voll – Orbit, ich jubel
shot(T.acht, T.lambo, (lt, t, d) => { const h = headW(ICH); const a = -0.6 + ease.sine(clamp(lt / d)) * 1.3; camera.position.copy(h.clone().add(V(Math.sin(a) * 2.6, -0.45, Math.cos(a) * 2.6))); camera.up.set(0, 1, 0); camera.lookAt(h.clone().add(V(0, -0.2, 0))); camera.fov = 50; camera.updateProjectionMatrix(); }, TW);
// 2) Autohaus – Tracking, dann Kran über alle Autos mit VERKAUFT
shot(T.lambo, T.autohaus, (lt, t, d) => { const p = ICH.root.position; camera.position.copy(p.clone().add(V(2.2, 1.0, 2.6))); camera.up.set(0, 1, 0); camera.lookAt(p.clone().add(V(-0.4, 1.0, -4))); camera.fov = 52; camera.updateProjectionMatrix(); hand(t, 0.03); }, TW);
shot(T.autohaus, T.fuenfzig, fixed(V(AUT.x + 6, 3, AUT.z + 22), V(AUT.x + 3, 16, AUT.z + 24), V(AUT.x, 0, AUT.z - 3), 52, 56), TW);
// 3) „Der Balken bewegt sich … kaum“ – ich schau hoch (zum Balken)
shot(T.fuenfzig, T.hyper, (lt, t, d) => { const h = headW(ICH); camSpline(lt, d, [h.clone().add(V(0.3, 1.2, 1.6)), h.clone().add(V(0.2, 0.9, 1.15))], [h.clone().add(V(0, 0.1, 0))], ease.sine, 48, 42); }, TW);
// 4) Hypercar-Showroom – Orbit ums goldene Auto, dann weit
shot(T.hyper, T.alle, (lt, t, d) => { const a = 0.3 + ease.sine(clamp(lt / d)) * 1.2; camera.position.copy(S3(Math.sin(a) * 4.2, 1.3, 4 + Math.cos(a) * 4.2)); camera.up.set(0, 1, 0); camera.lookAt(S3(0, 0.6, 4)); camera.fov = 48; camera.updateProjectionMatrix(); }, IN1);
shot(T.alle, T.jets, fixed(S3(4, 3, 10.2), S3(2.6, 2.5, 9.4), S3(-1.6, 1.1, 4), 56, 50), IN1);
// 5) Jets – Bodenfahrt entlang der Flotte, dann Drohne
shot(T.jets, T.flotte, (lt, t, d) => { const u = ease.sine(clamp(lt / d)); camera.position.set(AIR.x - 18 + u * 12, 0.6, AIR.z + 16); camera.up.set(0, 1, 0); camera.lookAt(V(AIR.x - 6 + u * 12, 2.2, AIR.z + 4)); camera.fov = 54; camera.updateProjectionMatrix(); }, TW);
shot(T.flotte, T.yacht, fixed(V(AIR.x + 30, 14, AIR.z + 28), V(AIR.x + 18, 22, AIR.z + 26), V(AIR.x - 3, 0, AIR.z), 54, 50), TW);
// 6) Yachten – über das Wasser, Hubschrauber landet
shot(T.yacht, T.heli, fixed(V(SEA.x + 12, 1.2, SEA.z + 20), V(SEA.x + 6, 1.6, SEA.z + 16), V(SEA.x - 8, 3, SEA.z + 6), 52, 48), TW);
shot(T.heli, T.insel, (lt, t, d) => { camSpline(lt, d, [V(SEA.x - 2, 8, SEA.z + 22), V(SEA.x - 6, 9, SEA.z + 19)], [HELI.position.clone()], ease.sine, 46, 42); }, TW);
// 7) 4. Wand: Freeze, ich dreh mich zur Kamera
shot(T.insel, T.abo, fixed(V(SEA.x + 32, 14, SEA.z + 8), V(SEA.x + 28, 9, SEA.z + 2), V(SEA.x + 20, 0.8, SEA.z - 8), 50, 44), TW);
shot(T.abo, T.warb, (lt, t, d) => faceCam(ICH, 2.3, 0, 0.15, 46, 42, 0.05)(lt, t, d), { town: 1, freeze: 1 });
// 8) Basketball – Dolly auf mich mit Ball, dann Wischschwenks zu den Bannern
shot(T.warb, T.warriors, fixed(A3(0.6, 1.4, 8), A3(0.4, 1.3, 5.6), A3(0, 1.1, 2.2), 52, 46), IN1);
const ban = (i) => () => BANNERS[i].getWorldPosition(V(0, 0, 0)).add(V(0, -1.0, 0));
[[T.warriors, T.lakers, 0], [T.lakers, T.celtics, 1], [T.celtics, T.bulls, 2], [T.bulls, T.gekauft, 3]].forEach(([a, b2, i]) => shot(a, b2, whip(A3(-7.5 + i * 5 + 1.2, 2.2, -2), A3(-7.5 + i * 5 + 0.6, 2.4, -3), i ? ban(i - 1) : () => headW(ICH), ban(i), 50, 44), IN1));
shot(T.gekauft, T.real, fixed(A3(0, 1.0, 9), A3(0, 4, 10), A3(0, 3.0, -6), 58, 62), IN1);
// 9) Fußball – Flug übers Feld zu Real Madrid / Barcelona
shot(T.real, T.barca, fixed(V(PITCH.x - 8, 3, PITCH.z + 6), V(PITCH.x - 6, 4.5, PITCH.z - 4), V(PITCH.x - 5, 4.5, PITCH.z - 16.6), 50, 44), TW);
shot(T.barca, T.ach, whip(V(PITCH.x + 3, 4.0, PITCH.z - 6), V(PITCH.x + 4, 4.2, PITCH.z - 7), () => V(PITCH.x - 5, 4.5, PITCH.z - 16.6), () => V(PITCH.x + 5, 4.5, PITCH.z - 16.6), 48, 44), TW);
// 10) Alle 50 Vereine – großer Kran raus
shot(T.ach, T.fuenfzig2, (lt, t, d) => { const h = headW(ICH); camSpline(lt, d, [h.clone().add(V(0.4, -0.3, 2.4)), h.clone().add(V(0.6, 0.2, 3.6))], [h.clone().add(V(0, -0.1, 0))], ease.sine, 48, 52); }, TW);
shot(T.fuenfzig2, T.nacht, fixed(V(PITCH.x, 3, PITCH.z + 14), V(PITCH.x, 14, PITCH.z + 24), V(PITCH.x, 5, PITCH.z - 14), 52, 58), TW);
// 11) Nacht, verzweifelt auf der Bank
shot(T.nacht, T.wie, fixed(V(BENCH.x + 3.5, 1.6, BENCH.z + 5), V(BENCH.x + 2.4, 1.3, BENCH.z + 3.6), V(BENCH.x, 0.9, BENCH.z), 50, 46), NT);
shot(T.wie, T.lambos, (lt, t, d) => { faceCam(ICH, 1.6, 0.1, 0.0, 44, 38)(lt, t, d); shakeCam(t, 0.012); }, NT);
// 12) Die teuerste Firma der Welt – Heldenshot von unten, Blitz
shot(T.lambos, T.firma, fixed(V(BENCH.x - 2, 2.2, BENCH.z + 6), V(BENCH.x - 6, 9, BENCH.z + 14), V(BENCH.x, 0.8, BENCH.z), 52, 58), NT);
shot(T.firma, T.apple, (lt, t, d) => { const p = ICH.root.position; camera.position.copy(p.clone().add(V(1.3, 1.1, 2.4))); camera.up.set(0, 1, 0); camera.lookAt(V(41, 3.2, -6)); camera.fov = 56; camera.updateProjectionMatrix(); hand(t, 0.03); }, NT);
shot(T.apple, T.moment, fixed(V(42.5, 0.4, 7.5), V(42, 0.35, 6.6), V(41, 5.2, -2.5), 60, 56), NT);
// 13) „Moment … über vier Billionen“ – ganz langsamer Push-in aufs Gesicht
shot(T.moment, T.schulden, (lt, t, d) => faceCam(ICH, 1.9, 0, 0.05, 44, 34, 0, 0.6)(lt, t, d), { town: 1, night: 1, quiet: 1 });
// 14) Schulden – auf der Straße mit Pappschild, Kran runter
shot(T.schulden, T.anruf, (lt, t, d) => { const h = headW(ICH); camSpline(lt, d, [h.clone().add(V(0.8, 4.0, 4.5)), h.clone().add(V(0.4, 0.4, 2.2))], [h.clone().add(V(0, -0.4, 0))], ease.sine, 50, 46); }, NT);
// 15) Frage an dich → harter Schnitt zurück zum Anfang
shot(T.anruf, T.frage, (lt, t, d) => { faceCam(ICH, 1.7, 0.4, 0.05, 44, 38)(lt, t, d); shakeCam(t, 0.006); }, NT);
shot(T.frage, T.cut, (lt, t, d) => faceCam(ICH, 1.6, 0, 0.05, 44, 40)(lt, t, d), NT);
shot(T.cut, DURATION + 1, DRONE, TW);
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.12; g.warm.value = 0.04; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.3; g.grain.value = 0.012;
  cast(t);
  const hall = !!s.hall, nt = !!s.night;
  sunAt(ICH.root.position.x, ICH.root.position.z, 45); sun.intensity = hall ? 0 : nt ? 0.12 : 2.1; sun.color.set(nt ? "#8fa8ff" : "#fff3dc"); hemi.intensity = hall ? 0.5 : nt ? 0.22 : 0.8; hemi.color.set(nt ? "#4a5a9a" : "#e4f2ff"); TOWN.environmentIntensity = hall ? 0.3 : nt ? 0.08 : 0.3;
  TOWN.userData.sky.material.color.set(nt ? "#1b2550" : "#ffffff"); TOWN.fog.color.set(nt ? "#141c38" : "#cfe8ff"); HQ.userData.L.intensity = nt ? 14 : 0;
  drawClock(BCLK, 8 * 60, false); BELL.rotation.z = 0;
  if (nt) { g.sat.value = 0.95; g.vig.value = 0.5; g.dark.value = 0.05; }
  if (s.quiet) { g.sat.value = 0.7; }
  if (s.freeze) { g.sat.value = 0.25; g.vig.value = 0.5; }
  TOWN.updateMatrixWorld(true);
  s.f(lt, t, d);
  const fl = (t0, dur, k, col) => { if (t > t0 - 0.02 && t < t0 + dur) { g.flash.value = Math.max(g.flash.value, k * (1 - (t - t0) / dur)); g.flashCol.value.set(col); } };
  for (const k of [T.autohaus, T.alle, T.flotte, T.heli, T.real, T.barca, T.fuenfzig2]) fl(k, 0.15, 0.35, "#fff3c0");
  fl(T.abo, 0.2, 0.5, "#ffffff"); fl(T.warb, 0.2, 0.5, "#ffffff"); fl(T.apple, 0.25, 0.6, "#ffffff"); fl(T.schulden, 0.3, 0.45, "#ff2040"); fl(T.cut, 0.12, 0.6, "#ffffff");
  camera.near = 0.03; camera.far = 2000; camera.updateProjectionMatrix();
  bloom.strength = nt ? 0.4 : 0.25; bloom.threshold = nt ? 0.75 : 0.9;
  rpass.scene = TOWN; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(TOWN, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
