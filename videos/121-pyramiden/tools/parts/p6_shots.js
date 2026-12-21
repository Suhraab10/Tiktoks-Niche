// =====================================================================
// Video 121 „Wie wurden die Pyramiden gebaut?“ – Figuren, Effekte, Kamera (reine Funktion von t)
// =====================================================================
const ALL = [PL, BOSS, ...WK, DOC, MERER, BAK];
function show(c) { c.root.visible = true; resetPose(c); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); c.closed = 0; c.talk = 0; c.expr = "neutral"; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const handW = (c, i = 1) => { c.root.updateMatrixWorld(true); return c.arms[i].localToWorld(V(0, -1.0, 0.05)); };
const IN = (a, b, t) => t >= a && t < b;
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function orbit(lt, d, c, R, y, a0, a1, fov = 50) { const a = lerp(a0, a1, ease.sine(clamp(lt / d))); camera.position.set(c.x + Math.sin(a) * R, y, c.z + Math.cos(a) * R); camera.up.set(0, 1, 0); camera.lookAt(c); camera.fov = fov; camera.updateProjectionMatrix(); }
// Schild vor der Kamera: ndc-Position, Anteil der Bildbreite; nie über dem Titel (ndcY ≤ 0.3) oder auf den Untertiteln (ndcY ≥ 0.02)
function camSign(s, nx, ny, frac, pop = 1) { camera.updateMatrixWorld(true); const d = 6; const p = V(nx, ny, 0.5).unproject(camera).sub(camera.position).normalize();
  const fwd = V(0, 0, -1).applyQuaternion(camera.quaternion); const dist = d / p.dot(fwd); s.position.copy(camera.position).addScaledVector(p, dist); s.quaternion.copy(camera.quaternion);
  const visW = 2 * d * Math.tan(camera.fov * Math.PI / 360) * camera.aspect; const w = s.geometry.parameters.width; const k = 1 + 0.25 * Math.sin(Math.PI * clamp(pop)) * (pop < 1 ? 1 : 0); s.scale.setScalar(frac * visW / w * Math.min(1, pop * 1.4) * k); s.visible = pop > 0; }
// ---------- Schlitten-Mannschaft ----------
const TEAM = [PL, WK[0], WK[1], WK[2], WK[3], WK[4], WK[5], WK[6]];
const SP_ = 0.55;
function sledTeam(t, sled, z0, t0, o = {}) { const z = z0 - SP_ * (t - t0); sled.position.set(LANE, 0, z); sled.rotation.set(0, 0, 0); sled.visible = true;
  const front = V(LANE, 0.55, z - 1.8);
  TEAM.forEach((c, i) => { const row = i % 2, rank = Math.floor(i / 2), x = LANE + (row ? 0.75 : -0.75), zz = z - 3.4 - rank * 1.35; at(c, x, 0, zz, Math.PI); walkPose(c, t * 4.2 + i * 1.3, 0.55, 0); c.root.rotation.x = 0.32; c.arms.forEach((a, k) => a.rotation.set(-1.25 + Math.sin(t * 4.2 + i) * 0.08, 0, k ? -0.12 : 0.12)); c.neck.rotation.x = -0.25; c.expr = "squint"; });
  ROPES.forEach((r, k) => { const x = LANE + (k ? 0.75 : -0.75); ropeBetween(r, V(LANE + (k ? 0.4 : -0.4), 0.55, z - 1.85), V(x, 1.15, z - 3.4 - 3 * 1.35 - 0.3)); });
  // Wassergießer steht vorne auf dem Schlitten
  const w = at(WK[8], LANE, 0.36, z - 1.25, Math.PI); w.legs[0].rotation.x = -0.15; const pour = o.pour ? smooth(o.pour, o.pour + 0.5, t) : 0; w.root.rotation.x = 0.25 * pour; w.arms.forEach((a, k) => a.rotation.set(-1.0 - 0.5 * pour, 0, k ? -0.3 : 0.3)); w.neck.rotation.x = 0.4 * pour; w.expr = "neutral";
  const hp = handW(w, 0).add(handW(w, 1)).multiplyScalar(0.5); POURJAR.visible = true; POURJAR.position.copy(hp).add(V(0, -0.05, -0.15)); POURJAR.rotation.set(-2.0 * pour, 0, 0);
  const mouth = POURJAR.position.clone().add(V(0, 0.5 * Math.cos(2.0 * pour), -0.6 * Math.sin(2.0 * pour)));
  DROPS.forEach((d, i) => { const u = (t * 1.6 + i / DROPS.length) % 1; d.visible = pour > 0.6; d.position.set(mouth.x + Math.sin(i * 7.1) * 0.08, lerp(mouth.y, 0.02, u * u), mouth.z - 0.25 - u * 0.5 + Math.cos(i * 3.3) * 0.05); });
  WET.visible = pour > 0; WET.position.set(LANE, 0.02, z - 1.9); WET.scale.set(1, 1, 0.2 + 2.6 * pour);
  // Staub hinter den Füßen
  DUST.forEach((s, i) => { const u = (t * 0.35 + i / DUST.length) % 1, ri = i % 8; s.visible = true; s.position.set(LANE + (ri % 2 ? 0.75 : -0.75) + Math.sin(i * 5.3) * 0.6, 0.15 + u * 0.9, z - 3.2 - Math.floor(ri / 2) * 1.35 + u * 1.2); s.scale.setScalar(0.6 + u * 1.6); s.material.opacity = 0.32 * (1 - u); });
  return z; }
function bossYell(t, z, t0, t1) { const b = at(BOSS, LANE - 2.5, 0, z - 4.4, 2.5); const yell = IN(t0, t1, t); b.expr = yell ? "angry" : "squint"; b.talk = yell ? 0.25 + Math.abs(Math.sin(t * 13)) * 0.35 : 0;
  b.arms[1].rotation.set(-2.2 + (yell ? Math.sin(t * 9) * 0.35 : 0), 0, -0.25); b.arms[0].rotation.set(-0.3, 0, 0.5); STICK.visible = true; const h = handW(b, 1); STICK.position.copy(h).add(V(0, 0.55, 0)); STICK.rotation.set(0, 0, 0.25 + (yell ? Math.sin(t * 9) * 0.3 : 0));
  if (yell) { PL.neck.rotation.y = 0.7; PL.expr = "fear"; } return b; }
// ---------- Menge (instanziert, fern) ----------
const CROWD_N = 140;
const CR = (() => { const body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.22, 0.55, 4, 8), M("#a86a42"), CROWD_N), kilt = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25, 0.3, 0.42, 8), M("#f4efe2"), CROWD_N), head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.19, 10, 8), M("#9a5e3a"), CROWD_N);
  [body, kilt, head].forEach((m) => { m.castShadow = true; m.frustumCulled = false; ZONE.add(m); }); return { body, kilt, head }; })();
const CRD = (() => { const r = mulberry32(91); return Array.from({ length: CROWD_N }, (_, i) => ({ kind: i < 60 ? "ramp" : i < 95 ? "top" : "ground", ph: r(), sp: 0.01 + r() * 0.012, x: (r() - 0.5), z: r(), dir: r() > 0.3 ? 1 : -1 })); })();
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V(1, 1, 1);
function crowd(t, vis, top = TOPY) { const { body, kilt, head } = CR; body.visible = kilt.visible = head.visible = vis; if (!vis) return;
  CRD.forEach((c, i) => { let x, y, z, yaw = 0;
    if (c.kind === "ramp" && !RAMP.visible) { x = 0; y = -60; z = 0; } else if (c.kind === "ramp") { const u = c.dir > 0 ? (c.ph + t * c.sp) % 1 : 1 - (c.ph + t * c.sp) % 1; z = lerp(RZ0 - 1, TOPH + 1, u); y = rampY(z); x = c.x * (RW - 1.5); yaw = c.dir > 0 ? Math.PI : 0; }
    else if (c.kind === "top") { const hh = half(top / LH) - 1.5; x = Math.sin(c.ph * 40 + t * c.sp * 6) * hh * 0.9; z = Math.cos(c.ph * 23 + t * c.sp * 5) * hh * 0.9; y = top; yaw = c.ph * 6 + t * 0.3; }
    else { x = (c.ph - 0.5) * 90; z = 50 + c.z * 70 + Math.sin(t * c.sp * 8 + i) * 2; if (Math.abs(x - LANE) < 3) x += 6; y = 0; yaw = c.ph * 6; }
    const bob = Math.abs(Math.sin(t * 6 + i)) * 0.05; _q.setFromAxisAngle(V(0, 1, 0), yaw);
    _m.compose(V(x, y + 0.85 + bob, z), _q, _s); body.setMatrixAt(i, _m); _m.compose(V(x, y + 0.55 + bob, z), _q, _s); kilt.setMatrixAt(i, _m); _m.compose(V(x, y + 1.42 + bob, z), _q, _s); head.setMatrixAt(i, _m); });
  body.instanceMatrix.needsUpdate = kilt.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = true; }
// ---------- Figuren pro Szene ----------
let SZ = 0; // aktuelle Schlitten-z (für Kamera)
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); [SLED, SLED2, SLED3].forEach((s) => (s.visible = false)); ROPES.forEach((r) => (r.visible = false));
  STICK.visible = POURJAR.visible = WET.visible = SPLINT.visible = BREAD.visible = MUG.visible = PAPY.visible = false; DROPS.forEach((d) => (d.visible = false)); DUST.forEach((d) => (d.visible = false)); HAMMERS.forEach((h) => (h.visible = false)); CHIPS.forEach((c) => (c.visible = false));
  // 0–1) Schlitten-Team, Aufseher brüllt
  if (t < T.s2) { SZ = sledTeam(t, SLED, 112, 0); bossYell(t, SZ, T.aufseher, T.s1 + 0.4); }
  // 2–3) Mythos + Totale: Team weiter hinten
  if (IN(T.s2, T.s4, t)) { SZ = sledTeam(t, SLED, 112, 0); }
  // 4–5) Dorf: Bäckerin, Esser, Arzt
  if (IN(T.s4, T.s6, t)) { const b = at(BAK, VX - 4, 0, VZ - 3.2, Math.PI); b.arms.forEach((a, k) => a.rotation.set(-1.3 + Math.sin(t * 3 + k) * 0.2, 0, k ? -0.3 : 0.3)); b.neck.rotation.x = 0.35;
    const eat = [[PL, -2.8, 0.9], [WK[0], -0.6, 0.9], [WK[1], 0.9, 0.8], [WK[2], -4.4, 0.7]]; eat.forEach(([c, dx, dz], i) => { const e = at(c, VX + dx, 0, VZ + dz, Math.PI); e.expr = i % 2 ? "laugh" : "smile"; e.arms[1].rotation.set(-1.6 + Math.sin(t * 2.4 + i) * 0.45, 0, -0.15); e.talk = Math.abs(Math.sin(t * 7 + i)) * 0.25; e.neck.rotation.y = Math.sin(t * 0.8 + i) * 0.3; });
    BREAD.visible = true; BREAD.position.copy(handW(PL, 1)).add(V(0, 0.1, 0.05)); MUG.visible = true; MUG.position.copy(handW(WK[1], 1)).add(V(0, -0.05, 0.05));
    const d = at(DOC, VX + 4.2, 0, VZ + 1.2, -Math.PI / 2); d.arms.forEach((a, k) => a.rotation.set(-1.4 + Math.sin(t * 2.5 + k) * 0.1, 0, k ? 0.3 : -0.3)); d.neck.rotation.x = 0.3; d.expr = "squint";
    const p = at(WK[4], VX + 2.9, 0, VZ + 1.2, Math.PI / 2); p.arms[0].rotation.set(-1.45, 0, 0.1); p.expr = t > T.knochen ? "smile" : "fear"; SPLINT.visible = t > T.knochen - 0.3; SPLINT.position.copy(p.arms[0].localToWorld(V(0, -0.55, 0))); SPLINT.quaternion.copy(p.arms[0].getWorldQuaternion(new THREE.Quaternion())); SPLINT.scale.setScalar(0.62); }
  // 6) Steinbruch
  if (IN(T.s6, T.s7, t)) { [WK[0], WK[1], WK[2], WK[3]].forEach((c, i) => { const x = QX - 14 + i * 5 + 0.2, z = QZ - 6.4; const w = at(c, x, 0, z, Math.PI); const hit = Math.sin(t * 7 + i * 1.7); w.arms[1].rotation.set(-1.6 - hit * 1.1, 0, -0.1); w.arms[0].rotation.set(-0.9, 0, 0.2); w.root.rotation.x = 0.2; w.neck.rotation.x = 0.35; w.expr = "squint";
      const h = HAMMERS[i]; h.visible = true; h.position.copy(handW(w, 1)); if (hit < -0.85) CHIPS.slice(i * 7, i * 7 + 7).forEach((ch, k) => { ch.visible = true; const u = (t * 7 + i * 1.7) % 1; ch.position.set(x - 0.3 + Math.sin(k * 2.1) * 0.5 * (1 + u), 0.95 + Math.sin(u * 3) * 0.4 + k * 0.03, z - 0.9 + Math.cos(k * 1.7) * 0.4); }); });
    const o = at(PL, QX - 4, 0, QZ - 3.5, Math.PI + 0.6); o.arms.forEach((a, k) => a.rotation.set(-0.9, 0, k ? -0.2 : 0.2)); o.root.rotation.x = 0.2; o.expr = "squint"; }
  // 7) Granit-Boot: Ruderer
  if (IN(T.s7, T.s8, t)) { const bz = BOAT.position.z; [WK[5], WK[6], WK[7], WK[8]].forEach((c, i) => { const r = at(c, NILE_X + (i % 2 ? 1.2 : -1.2), 0.1, bz - 3 + Math.floor(i / 2) * 3.2, Math.PI); r.arms.forEach((a) => a.rotation.set(-1.2 + Math.sin(t * 3 + i) * 0.5, 0, 0)); r.root.rotation.x = 0.2 + Math.sin(t * 3 + i) * 0.15; r.expr = "squint"; }); }
  // 8) Merer mit Papyrus auf Boot 2
  if (IN(T.s8, T.s9, t)) { const b = BOAT2.position; const m = at(MERER, b.x, 0.1, b.z + 5.2, Math.PI); m.arms.forEach((a, k) => a.rotation.set(-1.25, 0, k ? 0.3 : -0.3)); m.neck.rotation.x = 0.35; m.expr = "squint"; m.talk = Math.abs(Math.sin(t * 5)) * 0.12;
    PAPY.visible = true; PAPY.position.copy(headW(MERER)).add(V(0, -0.85, -0.55)); PAPY.rotation.set(-0.35, Math.PI, 0);
    [WK[5], WK[6]].forEach((c, i) => { const r = at(c, b.x + (i ? 1.2 : -1.2), 0.1, b.z - 2, Math.PI); r.arms.forEach((a) => a.rotation.set(-1.2 + Math.sin(t * 3 + i) * 0.5, 0, 0)); }); }
  // 9–10) Schlitten + Wasser
  if (IN(T.s9, T.s11, t)) { SZ = sledTeam(t, SLED, 104, T.s9, { pour: T.wasser }); TEAM.forEach((c) => (c.expr = t > T.halb ? "smile" : "squint")); }
  // 11) Rampe: zwei Schlitten fahren hinauf
  if (IN(T.s11, T.s12, t)) { [[SLED2, 0.32, [WK[0], WK[1], WK[2], WK[3]]], [SLED3, 0.12, [WK[4], WK[5], WK[6], WK[7]]]].forEach(([s, u0, crew]) => { const u = u0 + (t - T.s11) * 0.012, z = lerp(RZ0 - 3, TOPH + 4, u), y = rampY(z); s.visible = true; s.position.set(0, y, z); s.rotation.set(RANG, 0, 0);
      crew.forEach((c, i) => { const zz = z - 3.2 - Math.floor(i / 2) * 1.3; const w = at(c, i % 2 ? 0.7 : -0.7, rampY(zz), zz, Math.PI); walkPose(w, t * 4 + i, 0.6, 0); w.root.rotation.x = 0.4; w.arms.forEach((a) => a.rotation.set(-1.3, 0, 0)); }); }); }
  // 12) Graffiti: zwei lachende Arbeiter mit Bier
  if (IN(T.s12, T.s13, t)) { const g = GRAF.position; [[WK[0], -1.9, 0.6], [WK[1], 1.9, -0.5]].forEach(([c, dx, yaw], i) => { const w = at(c, g.x + dx, 0, g.z + 1.4, yaw); w.expr = "laugh"; w.arms[1].rotation.set(-2.1 + Math.sin(t * 3 + i) * 0.2, 0, -0.2); w.root.rotation.z = Math.sin(t * 1.8 + i) * 0.08; w.closed = 0.35; });
    MUG.visible = true; MUG.position.copy(handW(WK[0], 1)); }
  // 15) Kommentarfrage
  if (IN(T.s15, T.s16, t)) { const p = at(PL, LANE - 0.6, 0, 70, 0.25); p.expr = "smile"; p.arms[1].rotation.set(-0.5, 0, -0.3); p.neck.rotation.x = -0.06; }
  // 16) Loop: wieder am Schlitten, Aufseher brüllt
  if (IN(T.s16, T.s17, t)) { SZ = sledTeam(t, SLED, 112 - SP_ * T.aufseher + SP_ * (T.aufseher2 - T.s16), T.s16); bossYell(t, SZ, T.aufseher2, T.ende + 1); }
  ALL.forEach((c) => { if (c.root.visible) faceUpdate(c, t); });
}
function fx(t) {
  Object.values(SIGNS).forEach((s) => (s.visible = false)); XS.visible = false; UFO.visible = false; CHAIN.visible = false; ZIG.visible = SPIRAL.visible = false;
  // Nil, Boote
  waterTex.offset.y = -t * 0.01;
  BOAT.position.set(NILE_X, 0.35, 80 - (t - T.s7) * 2.2); BOAT2.position.set(NILE_X + 12, 0.35, 40 - (t - T.s8) * 1.6); BOAT3.position.set(NILE_X - 14, 0.35, 220 - t * 1.2);
  [BOAT, BOAT2, BOAT3].forEach((b, i) => { b.rotation.z = Math.sin(t * 0.9 + i) * 0.025; b.position.y = 0.35 + Math.sin(t * 1.1 + i * 2) * 0.06; (b.userData.oars || []).forEach((o, k) => (o.rotation.x = Math.sin(t * 3 + i) * 0.45)); });
  // Ofen-Feuer und Rauch
  OVENS.forEach((o, i) => { const f = 0.85 + Math.sin(t * 9 + i * 2) * 0.1 + Math.sin(t * 23 + i) * 0.05; o.scale.setScalar(1.4 * f); o.userData.l.intensity = IN(T.s4, T.s6, t) ? 6 * f : 0; });
  OSMOKE.forEach((s, i) => { const u = (t * 0.12 + i / OSMOKE.length) % 1, o = Math.floor(i % 4); s.position.set(VX - 9 + o * 5 + Math.sin(t * 0.4 + i) * 0.4 * u * 4, 1.3 + u * 9, VZ - 5 + u * 3); s.scale.setScalar(1 + u * 4); s.material.opacity = 0.42 * (1 - u); });
  // Vögel (Ibisse)
  BIRDS.forEach((b, i) => { const a = t * 0.06 + i * 0.12; b.position.set(-90 + Math.cos(a) * 120 + (i % 3) * 3, 38 + Math.sin(t * 0.5 + i) * 2 + (i % 4), 100 + Math.sin(a) * 120 + Math.floor(i / 3) * 3); b.rotation.y = -a; b.userData.w.forEach((w, k) => (w.rotation.z = (k ? -1 : 1) * Math.sin(t * 9 + i) * 0.5)); });
  // Pyramide: Bauzustand
  let n = NB; if (IN(T.s13, T.s14, t)) n = Math.round(lerp(NB, NL, smooth(T.s13 + 0.3, T.s14 - 0.4, t)));
  const done = IN(T.s14, T.s15, t) || t >= T.s17; buildTo(done ? 0 : n); CASING.visible = done; RAMP.visible = !done && !IN(T.s13, T.s14, t);
  crowd(t, !done && !IN(T.s5, T.s9, t), IN(T.s13, T.s14, t) ? n * LH : TOPY);
  // 2) Mythos: Ketten, Ufo, rotes X
  if (IN(T.s2, T.s3, t)) { if (t > T.sklaven) { CHAIN.visible = true; } if (t > T.aliens) { UFO.visible = true; const k = smooth(T.aliens, T.aliens + 1.2, t); UFO.position.set(0, lerp(110, 66, k) + Math.sin(t * 2) * 0.6, 10); UFO.rotation.y = t * 1.4; UFO.userData.beam.material.opacity = 0.16 * k; if (t > T.mythos + 1.6) UFO.position.y += Math.pow(t - T.mythos - 1.6, 2) * 40; } }
}
// =====================================================================
// Shots
// =====================================================================
const S = []; const shot = (s, e, f, o = {}) => S.push({ s, e, f, sunP: o.sun || [0, 0, 0], fill: o.fill ?? 0, r: o.r || 30 });
const tz = (z) => V(LANE, 1.5, z);
// 0) Drohne über Nil + Wüste → Sturz auf das Schlitten-Team, Aufseher brüllt
// Kamera vom Gruppen-Mittelpunkt weiter weg schieben (Figuren komplett im Bild)
const far = (c, b, h) => { const tg = b.clone().lerp(h, 0.5); return c.clone().sub(tg).multiplyScalar(2.0).add(tg); };
shot(0, T.s1, (lt, t, d) => { const z = SZ; if (t < T.aufseher - 0.3) camSpline(t, T.aufseher - 0.3, [V(-230, 95, 260), V(-120, 70, 200), V(-30, 34, 150), V(LANE + 6, 6, z - 12), V(LANE - 0.6, 2.8, z - 9.6)], [V(-40, 15, 40), V(0, 18, 40), V(LANE, 4, z), V(LANE, 1.4, z - 4), V(LANE - 1.6, 1.8, z - 4)], ease.io, 52, 44);
  else { const b = headW(BOSS), h = headW(PL); camSpline(t - T.aufseher + 0.3, T.s1 - T.aufseher + 0.3, [far(V(LANE - 0.6, 2.8, z - 9.6), b, h), far(V(LANE - 1.3, 2.4, z - 8.2), b, h)], [b.clone().lerp(h, 0.5).add(V(0, -0.5, 0))], ease.out, 54, 50); hand(t, 0.015); } }, { sun: [LANE, 0, 100], fill: 0.8, r: 22 });
// 1) Bodenkamera am Block, 2,3 Mio. Blöcke
shot(T.s1, T.s2, (lt, t, d) => { const z = SZ; camSpline(lt, d, [V(LANE - 5.5, 0.8, z + 6.5), V(LANE - 4.2, 1.0, z + 3.5)], [V(LANE, 1.4, z), V(LANE, 1.4, z - 1)], ease.sine, 50, 44); if (t > T.millionen) camSign(SIGNS.mio, 0, 0.2, 0.86, (t - T.millionen) / 0.35); }, { sun: [LANE, 0, 100], fill: 1.0, r: 14 });
// 2) Mythos: Froschperspektive auf die Pyramide, Ketten, Ufo
shot(T.s2, T.s3, (lt, t, d) => { camSpline(lt, d, [V(LANE - 14, 2.4, 76), V(LANE - 18, 3.2, 70)], [V(0, 24, 10), V(0, 30, 10)], ease.sine, 56, 54);
  CHAIN.position.copy(camera.position).add(V(0, 0, 0)); { const f = V(0, 0, -1).applyQuaternion(camera.quaternion); CHAIN.position.addScaledVector(f, 2.6).add(V(0, -0.9 + Math.sin(t * 2) * 0.05, 0)); CHAIN.rotation.set(0.2, camera.rotation.y + 0.9, Math.sin(t * 1.5) * 0.1); CHAIN.visible = t > T.sklaven && t < T.aliens + 0.6; }
  if (t > T.sklaven && t < T.aliens) camSign(SIGNS.skl, -0.3, 0.2, 0.5, (t - T.sklaven) / 0.35); if (t > T.aliens) camSign(SIGNS.ali, 0.25, 0.25, 0.5, (t - T.aliens) / 0.35);
  if (t > T.mythos + 0.9) camSign(XS, 0.25, 0.25, 0.42, (t - T.mythos - 0.9) / 0.3); }, { sun: [0, 0, 40], fill: 0, r: 60 });
// 3) Totale der Baustelle (Frage-Banner)
shot(T.s3, T.s4, (lt, t, d) => orbit(lt, d, V(0, 10, 40), 105, 38, -0.1, 0.75, 50), { sun: [0, 0, 30], r: 90 });
// 4) Flug über das Arbeiterdorf
shot(T.s4, T.s5, (lt, t, d) => camSpline(lt, d, [V(VX + 34, 30, VZ + 42), V(VX + 14, 13, VZ + 20), V(VX + 3, 5.5, VZ + 9)], [V(VX - 6, 0, VZ - 6), V(VX - 4, 1, VZ - 4), V(VX - 3, 1.2, VZ - 2)], ease.io, 50, 46), { sun: [VX, 0, VZ], fill: 0.6, r: 30 });
// 5) Brot, Bier, Arzt
shot(T.s5, T.s6, (lt, t, d) => { if (t < T.knochen - 0.2) camSpline(t - T.s5, T.knochen - 0.2 - T.s5, [V(VX - 5.5, 2.2, VZ + 6.5), V(VX - 1.4, 1.9, VZ + 5.0)], [V(VX - 2.2, 1.5, VZ + 0.6), V(VX - 0.6, 1.5, VZ + 0.6)], ease.sine, 44, 40);
  else camSpline(t - T.knochen + 0.2, T.s6 - T.knochen + 0.2, [V(VX + 3.8, 2.6, VZ + 5.4), V(VX + 3.6, 2.4, VZ + 4.8)], [V(VX + 3.4, 1.1, VZ + 1.2)], ease.sine, 56, 54); }, { sun: [VX, 0, VZ], fill: 1.2, r: 10 });
// 6) Steinbruch
shot(T.s6, T.s7, (lt, t, d) => camSpline(lt, d, [V(QX - 4, 6, QZ + 8), V(QX - 8, 3.2, QZ + 2.5)], [V(QX - 7, 0.6, QZ - 8), V(QX - 7, 1.1, QZ - 7)], ease.io, 48, 44), { sun: [QX, 0, QZ], fill: 0.6, r: 22 });
// 7) Boot mit rotem Granit auf dem Nil
shot(T.s7, T.s8, (lt, t, d) => { const b = BOAT.position; camSpline(lt, d, [V(b.x + 16, 4, b.z - 14), V(b.x + 9, 2.2, b.z - 4)], [V(b.x, 1.5, b.z), V(b.x, 1.3, b.z + 1)], ease.sine, 46, 44); if (t > T.assuan) camSign(SIGNS.km, 0, 0.22, 0.9, (t - T.assuan) / 0.35); }, { sun: [NILE_X, 0, 60], fill: 0, r: 24 });
// 8) Merer und sein Papyrus
shot(T.s8, T.s9, (lt, t, d) => { const p = PAPY.position; camSpline(lt, d, [p.clone().add(V(0.6, 0.6, -3.2)), p.clone().add(V(2.6, 1.4, -6.2))], [p.clone(), p.clone().add(V(0, 0.5, 0.3))], ease.io, 40, 46); }, { sun: [NILE_X, 0, 40], fill: 1.2, r: 14 });
// 9) Schlitten + Wasser (Seite)
shot(T.s9, T.s10, (lt, t, d) => { const z = SZ; camSpline(lt, d, [V(LANE - 8.5, 3.2, z + 4.5), V(LANE - 6.5, 2.6, z - 5.5)], [V(LANE, 1.0, z - 2.5), V(LANE, 0.8, z - 2.2)], ease.sine, 46, 42); }, { sun: [LANE, 0, 100], fill: 0.8, r: 14 });
// 10) Bodenkamera an den Kufen: nasser Sand
shot(T.s10, T.s11, (lt, t, d) => { const z = SZ; camSpline(lt, d, [V(LANE - 4.4, 2.0, z - 5.4), V(LANE - 3.8, 1.8, z - 4.6)], [V(LANE - 0.6, 0.8, z - 1.2), V(LANE - 0.6, 0.8, z - 1.0)], ease.sine, 50, 46); if (t > T.halb) camSign(SIGNS.kraft, 0, 0.22, 0.62, (t - T.halb) / 0.35); }, { sun: [LANE, 0, 100], fill: 1.0, r: 8 });
// 11) Orbit um Pyramide + Rampe, Theorien
shot(T.s11, T.s12, (lt, t, d) => { orbit(lt, d, V(0, 14, 16), 112, 44, 0.2, 1.5, 48);
  if (t > T.gerade && t < T.zickzack) camSign(SIGNS.ger, 0, 0.22, 0.4, (t - T.gerade) / 0.3);
  if (t > T.zickzack && t < T.spirale) { ZIG.visible = true; camSign(SIGNS.zig, 0, 0.22, 0.48, (t - T.zickzack) / 0.3); } if (t > T.spirale) { SPIRAL.visible = true; camSign(SIGNS.spi, 0, 0.22, 0.44, (t - T.spirale) / 0.3); } }, { sun: [0, 0, 20], r: 80 });
// 12) Graffiti „Betrunkene des Mykerinos“
shot(T.s12, T.s13, (lt, t, d) => { const g = GRAF.position; camSpline(lt, d, [V(g.x + 0.9, 1.7, g.z + 8.2), V(g.x + 0.2, 1.3, g.z + 6.6)], [V(g.x, 1.0, g.z + 1), V(g.x, 0.95, g.z + 1)], ease.sine, 46, 40); }, { sun: [g0().x, 0, 20], fill: 1.0, r: 10 });
function g0() { return GRAF.position; }
// 13) Zeitraffer: Pyramide wächst
shot(T.s13, T.s14, (lt, t, d) => camSpline(lt, d, [V(120, 22, 80), V(95, 34, 105), V(45, 44, 120)], [V(0, 18, 0), V(0, 24, 0), V(0, 26, 0)], ease.sine, 46, 46), { sun: [0, 0, 0], r: 70 });
// 14) Fertig: Froschperspektive, 146 m
shot(T.s14, T.s15, (lt, t, d) => { camSpline(lt, d, [V(34, 1.5, PB + 46), V(22, 1.2, PB + 34)], [V(0, 30, 0), V(0, 40, 0)], ease.sine, 60, 62); if (t > T.meter) camSign(SIGNS.h146, 0, 0.24, 0.5, (t - T.meter) / 0.35); }, { sun: [0, 0, PB], r: 60 });
// 15) Kommentarfrage: Arbeiter schaut in die Kamera
shot(T.s15, T.s16, (lt, t, d) => { const h = headW(PL); camSpline(lt, d, [h.clone().add(V(1.0, 0.1, 5.2)), h.clone().add(V(0.7, 0.05, 4.4))], [h.clone().add(V(0, -0.6, 0))], ease.sine, 46, 44); hand(t, 0.01); }, { sun: [LANE, 0, 70], fill: 1.2, r: 10 });
// 16) Loop: Kran-Fahrt runter zum Aufseher
shot(T.s16, T.s17, (lt, t, d) => { const z = SZ; if (t < T.aufseher2 - 0.3) camSpline(t - T.s16, T.aufseher2 - 0.3 - T.s16, [V(LANE - 40, 40, z + 40), V(LANE + 10, 10, z - 14), V(LANE - 0.6, 2.8, z - 9.6)], [V(0, 12, 20), V(LANE, 2, z - 3), V(LANE - 1.6, 1.8, z - 4)], ease.io, 52, 44);
  else { const b = headW(BOSS), h = headW(PL); camSpline(t - T.aufseher2 + 0.3, T.s17 - T.aufseher2 + 0.3, [far(V(LANE - 0.6, 2.8, z - 9.6), b, h), far(V(LANE - 1.3, 2.4, z - 8.2), b, h)], [b.clone().lerp(h, 0.5).add(V(0, -0.5, 0))], ease.out, 54, 50); hand(t, 0.015); } }, { sun: [LANE, 0, 100], fill: 0.8, r: 22 });
// 17) Outro: Steigflug, fertige Pyramide im Abendlicht
shot(T.s17, T.ende + 1, (lt, t, d) => camSpline(lt, d, [V(60, 8, 140), V(40, 60, 200)], [V(0, 20, 0), V(0, 25, 0)], ease.sine, 50, 52), { sun: [0, 0, 0], r: 80 });
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.14; g.warm.value = 0.12; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.4;
  const lapse = IN(T.s13, T.s14, t), dusk = t >= T.s17;
  if (lapse) { const a = (t - T.s13) * 2.2; SUNDIR = V(Math.cos(a) * 80, 40 + Math.abs(Math.sin(a)) * 40, Math.sin(a) * 60); } else SUNDIR = dusk ? V(-90, 26, 40) : V(-55, 62, 48);
  cast(t); fx(t);
  skyU.warm.value = dusk ? 0.8 : lapse ? 0.3 + 0.3 * Math.sin((t - T.s13) * 2.2) : 0.05; ZONE.fog.color.set(dusk ? "#e8b886" : "#ead6ae");
  sunAt(s.sunP[0], s.sunP[1], s.sunP[2], s.r);
  sun.intensity = dusk ? 2.0 : 2.7; sun.color.set(dusk ? "#ffb070" : "#ffe6bc");
  ZONE.updateMatrixWorld(true);
  s.f(lt, t, d);
  { const w = 1 - ease.out(clamp(lt / 0.5)); camera.fov += w * 12; camera.rotateZ(Math.sin(t * 0.7) * 0.012 + w * 0.03 * (S.indexOf(s) % 2 ? 1 : -1)); camera.updateProjectionMatrix(); } // Schnitt-Punch + Schwebe-Roll
  camFill.intensity = s.fill; camFill.position.copy(camera.position).add(V(0, 0.4, 0));
  if (IN(T.s5, T.s6, t) && t > T.gleich) g.dark.value = 0.35 * smooth(T.gleich, T.gleich + 0.5, t);
  if (dusk) { g.warm.value = 0.4; g.vig.value = 0.5; }
  if (IN(T.s2, T.s3, t) && t > T.aliens) { g.flash.value = 0.25 * (1 - smooth(T.aliens, T.aliens + 0.4, t)); g.flashCol.value.set("#9fffd8"); }
  camera.near = 0.05; camera.far = 6000; camera.updateProjectionMatrix();
  bloom.strength = 0.2; bloom.threshold = 0.9;
  rpass.scene = ZONE; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(ZONE, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
