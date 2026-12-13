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
function cast(t) {
  ALL.forEach((c) => { c.root.visible = false; }); hideTags(); TEARS.forEach((d) => (d.visible = false));
  [FORM, NEWS, CLIP, PROTEST, PILE, CNTM, RAIN, CAR, BALLOT].forEach((o) => (o.visible = false));
  // 1) Regel: Stadt voller Zahlen, Push-in auf mich
  if (t < T.baecker) { walkers(t, (x, z) => !(Math.abs(x - ICHP.x) < 1.6 && Math.abs(z - ICHP.z) < 1.6));
    const b = at(ICH, ICHP.x, 0, ICHP.z, 0.35); b.expr = "neutral"; b.neck.rotation.y = Math.sin(t * 0.8) * 0.15; numTag(b, 0, { glow: 1.6 }); }
  LADY.root.visible = true; resetPose(LADY); LADY.arms[1].rotation.set(-2.9, 0, -0.15); LADY.arms[0].rotation.set(-0.2, 0, 0.25); LADY.expr = "neutral";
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
const TW = { town: 1 }, IN_ = { room: 1 }, EVE = { room: 1, eve: 1 };
// 1) Drohnenflug über die Stadt → schneller Push-in auf mich
shot(0, T.wie, (lt, t, d) => camSpline(lt, d, [V(-46, 24, 8), V(-26, 14, 8.5), V(-8, 6.5, 9.5)], [V(-20, 0, 7), V(-6, 0, 6), V(ICHP.x, 1.0, ICHP.z)], ease.io, 60, 50), TW);
shot(T.wie, T.baecker, (lt, t, d) => { const h = headW(ICH); camSpline(lt, d, [V(-8, 6.5, 9.5), h.clone().add(V(-1.2, 1.0, 5.0)), h.clone().add(V(0.6, 0.3, 2.2))], [V(ICHP.x, 1.0, ICHP.z), h.clone().add(V(0, 0.35, 0))], ease.io, 50, 40); }, TW);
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
  if (s.eve) { g.warm.value = 0.22; g.dark.value = 0.06; KSUN.color.set("#ffb070"); } else KSUN.color.set("#ffe2b0");
  TOWN.updateMatrixWorld(true);
  s.f(lt, t, d); tagsForCam();
  const fl = (t0, dur, k, col) => { if (t > t0 - 0.02 && t < t0 + dur) { g.flash.value = Math.max(g.flash.value, k * (1 - (t - t0) / dur)); g.flashCol.value.set(col); } };
    camera.near = 0.03; camera.far = 2000; camera.updateProjectionMatrix();
  bloom.strength = 0.25; bloom.threshold = 0.9;
  rpass.scene = TOWN; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(TOWN, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
