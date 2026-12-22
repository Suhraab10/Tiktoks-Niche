// =====================================================================
// Video 125 „Autobahn-Mythos“ – Figuren, Effekte, Kamera (reine Funktion von t)
// =====================================================================
const ALL = [DU, ONKEL, TANTE, OMA, COUSIN, ADEN, WOMAN, ...HIST, ...SOLD];
function show(c) { c.root.visible = true; resetPose(c); c.neck.scale.setScalar(c.o.headScale || 1.32); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); c.closed = 0; c.talk = 0; c.expr = "neutral"; c.phone.visible = false; if (c.cardM) { c.cardM.visible = false; c.shovel.visible = false; } }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const IN = (a, b, t) => t >= a && t < b;
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
const speaking = (who, t) => TALK.some((w) => w.who === who && t >= w.s && t <= w.e + 0.05);
function sit(c, x, z, yaw) { show(c); c.root.position.set(x, 0.49 - 0.8 * c.sc, z); c.root.rotation.y = yaw; c.legs.forEach((l, i) => (l.rotation.x = -1.42 + (i ? 0.06 : 0))); return c; }
function walkTo(c, t, t0, t1, pts, e = ease.io) { const u = clamp((t - t0) / (t1 - t0)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const p = P.getPoint(e(u)), tg = P.getTangent(Math.min(0.999, e(u) + 0.001));
  show(c); c.root.position.set(p.x, 0, p.z); c.root.rotation.y = Math.atan2(tg.x, tg.z); if (u > 0 && u < 1) walkPose(c, t * 10 + c.o.seed, 1); return u; }
const NSEG = TALK.length; const segAt = (t) => { let k = 0; for (let i = 0; i < NSEG; i++) if (t >= T[`s${i}`]) k = i; return k; };
const SET = (k) => [0, 1, 2, 3, 6, 22, 23, 24].includes(k) ? "garden" : [4, 13, 14, 18, 20].includes(k) ? "map" : [5, 7, 8, 9].includes(k) ? "street" : [10, 11].includes(k) ? "car" : k === 21 ? "mem" : "road";
const SC = { garden: V(0, 0, 0), map: MAPC, street: STC, car: CARC, road: RDC, mem: MEMC };
// ---------- Figuren ----------
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); const k = segAt(t), set = SET(k);
  if (set === "garden") {
    const o = k === 23 ? at(ONKEL, TABLE.x + 2.2, 0, TABLE.z + 0.6, -PI / 2) : at(ONKEL, GRILL.x, 0, GRILL.z + 0.85, PI); o.expr = "smile"; o.arms[0].rotation.set(-0.9, 0, 0.2); o.arms[1].rotation.set(-1.0 + Math.sin(t * 3) * 0.15, 0, -0.2);
    if (speaking("B", t) || (k === 23 && t > T.wieder)) { o.talk = 0.2 + Math.abs(Math.sin(t * 12)) * 0.45; o.expr = "laugh"; o.arms[1].rotation.set(-2.0 + Math.sin(t * 6) * 0.2, 0, -0.4); o.neck.rotation.set(-0.1, 0.2, 0); }
    if (k === 6) { const w = t > T.warte; o.arms.forEach((a, i) => a.rotation.set(w ? -2.6 : -2.8 + Math.sin(t * 8 + i) * 0.2, 0, i ? -0.3 : 0.3)); o.expr = "laugh"; }
    const s1 = sit(OMA, TABLE.x - 1.3, TABLE.z - 0.95, 0), s2 = sit(TANTE, TABLE.x, TABLE.z - 0.95, 0), s3 = sit(COUSIN, TABLE.x + 1.2, TABLE.z - 0.95, 0);
    [s1, s2, s3].forEach((c, i) => { c.arms.forEach((a) => a.rotation.set(-1.1, 0, 0)); c.neck.rotation.set(0, 0.45 + Math.sin(t * 0.8 + i) * 0.08, 0); c.expr = i === 0 ? "squint" : "smile"; });
    if (speaking("B", t)) { s1.expr = "angry"; s2.expr = "squint"; s3.expr = "laugh"; }
    const d = sit(DU, TABLE.x + 0.2, TABLE.z + 0.95, PI); d.arms.forEach((a) => a.rotation.set(-1.0, 0, 0)); d.neck.rotation.set(0, -0.5, 0); d.expr = "neutral";
    if (k <= 2) { d.expr = k === 0 ? "shock" : "squint"; if (k === 2) { d.neck.rotation.set(-0.25, 0, 0); d.closed = 0.3; } }
    if (k === 6) { d.expr = t > T.warte ? "angry" : "squint"; if (t > T.warte) { d.arms[1].rotation.set(-1.8, 0, -0.3); d.neck.rotation.set(0, 0, 0); } }
    if (k === 22) { d.neck.rotation.set(0, 0, 0); d.expr = "smile"; d.arms[1].rotation.set(-2.2, 0, -0.3); }
    if (k >= 23) { const f = smooth(T.wieder, T.wieder + 0.4, t); d.arms[1].rotation.set(-1.0 - 1.9 * f, 0, -0.55 * f); d.neck.rotation.set(0.25 * f, -0.5 * (1 - f), 0); d.expr = f > 0.5 ? "squint" : "neutral"; d.closed = f * 0.7; }
  }
  if (set === "map") {
    const P0 = V(MAPC.x + 7.5, 0, MAPC.z + 5);
    if (k === 4) { const u = walkTo(DU, t, T.s4, T.faktencheck + 0.6, [V(MAPC.x + 10.5, 0, MAPC.z + 8), V(MAPC.x + 9, 0, MAPC.z + 6.5), P0]); if (u >= 1) { DU.root.rotation.y = -0.9; DU.expr = "smile"; DU.arms[1].rotation.set(-2.4, 0, -0.3); if (t > T.drei) DU.arms[0].rotation.set(-2.6, 0, 0.3); } else DU.expr = "smile"; }
    else { const d = at(DU, P0.x, 0, P0.z, -0.9); d.expr = k === 14 ? "shock" : k === 18 ? "angry" : k === 20 ? "squint" : "smile";
      if (k === 13) { const pr = smooth(T.verein, T.basel + 0.6, t); d.root.rotation.y = -0.9 - 0.6 * pr; d.arms[1].rotation.set(-1.6, 0, -0.5); }
      if (k === 14) d.arms.forEach((a, i) => a.rotation.set(-0.5, 0, i ? -1.0 : 1.0));
      if (k === 18) { d.arms[1].rotation.set(-1.6, 0, -0.5); d.neck.rotation.set(0, 0.3, 0); }
      if (k === 20) { d.arms.forEach((a, i) => a.rotation.set(-1.3, 0, i ? 0.9 : -0.9)); d.root.rotation.y = -0.4; } }
  }
  if (set === "street") {
    const after = t > T.j1938 + 0.3;
    HIST.slice(0, 12).forEach((c, i) => { const qz = STC.z - 0.8 + i * 1.0, qx = STC.x - 5.4 + (i % 2) * 0.12;
      if (k === 5 && !after) { at(c, qx, 0, qz, PI); c.expr = i % 3 ? "neutral" : "squint"; c.neck.rotation.set(0.25, (i % 2 ? 0.2 : -0.2), 0); c.arms.forEach((a) => a.rotation.set(0.05, 0, 0)); c.closed = 0.25; }
      else { const t0 = k === 5 ? T.j1938 + 0.3 + i * 0.12 : T.s5; const u = walkTo(c, k === 5 ? t : t + 6, t0, t0 + 9, [V(qx, 0, qz), V(STC.x - 2 + (i % 3), 0, qz + 4), V(STC.x - 1.5 + (i % 3) * 1.5, 0, qz + 26)], ease.lin); c.shovel.visible = true; c.arms[1].rotation.x = -0.3; c.expr = "smile"; if (k >= 8) c.root.visible = false; } });
    if (k === 8) { const u = walkTo(WOMAN, t, T.frauen - 0.2, T.frauen + 4.5, [V(STC.x - 7.2, 0, STC.z - 2), V(STC.x - 5, 0, STC.z - 1.2), V(STC.x - 3.5, 0, STC.z + 6)], ease.lin); WOMAN.expr = "fear"; WOMAN.arms.forEach((a, i) => a.rotation.set(-1.3, 0, i ? 0.25 : -0.25)); }
    if (k >= 8) SOLD.forEach((c, i) => { const t0 = k === 8 ? T.wehr - 0.5 : T.wehr - 0.5; const z = STC.z - 26 + (t - t0) * 1.6 + Math.floor(i / 2) * 1.3; at(c, STC.x - 0.9 + (i % 2) * 1.8, 0, z, 0); walkPose(c, (t - t0) * 9, 1.1, 1.4); c.expr = "neutral"; c.root.visible = t > t0 - 1 && z < STC.z + 30; });
  }
  if (set === "car") {
    HIST.slice(0, 8).forEach((c, i) => { const a = -1.0 + i * 0.29, r = 5.2 + (i % 2) * 0.9; at(c, CARC.x + Math.sin(a) * r, 0, CARC.z + Math.cos(a) * r, a + PI); c.cardM.visible = true; c.arms[1].rotation.set(-1.4, 0, -0.1); c.neck.rotation.x = -0.1; c.expr = "smile";
      if (k === 11 && t > T.kein) { c.expr = i % 2 ? "shock" : "fear"; c.arms[0].rotation.set(-2.4 + Math.sin(t * 7 + i) * 0.1, 0, 0.3); }
      if (k === 11 && t > T.weg) { c.expr = "angry"; c.cardM.visible = false; c.arms[1].rotation.set(-0.3, 0, -0.1); } });
  }
  if (set === "road") {
    if (k === 15 || k === 16 || k === 17) {
      const a = at(ADEN, RDC.x + 4.75, 0, RDC.z - 0.75, 0); a.expr = "smile"; a.arms[1].rotation.set(-1.25, 0, -0.15); a.arms[0].rotation.set(-0.2, 0, 0.1); a.sc2.visible = true;
      if (t > T.konrad + 0.6) { const c2 = smooth(T.konrad + 0.6, T.konrad + 1.0, t); a.arms[1].rotation.set(-1.25 + 1.0 * c2, 0, -0.15); if (t > T.konrad + 1.4) { a.arms[0].rotation.set(-2.6, 0, 0.3); a.expr = "laugh"; } }
      HIST.slice(0, 12).forEach((c, i) => { const x = RDC.x + 1.6 + (i % 6) * 1.3, z = RDC.z - 2.6 - Math.floor(i / 6) * 1.2; at(c, x + (i % 2) * 0.3, 0, z, 0); c.expr = "smile"; c.neck.rotation.y = (RDC.x + 4.75 - x) * 0.12;
        if (t > T.konrad + 1.0) { c.arms.forEach((ar, j) => ar.rotation.set(-2.5 + Math.sin(t * 9 + i + j) * 0.25, 0, j ? -0.3 : 0.3)); c.expr = "laugh"; } });
      if (k === 17) { ADEN.root.visible = false; HIST.forEach((c) => (c.root.visible = false)); }
    }
    if (k === 19) HIST.slice(0, 14).forEach((c, i) => { const x = RDC.x + (i % 2 ? 1 : -1) * (2.0 + (i % 4) * 1.4), z = RDC.z + 66 + i * 3.1; at(c, x, 0, z, (i % 2 ? -1 : 1) * 1.2); c.shovel.visible = true; const dig = Math.sin(t * 3.2 + i); c.arms[1].rotation.set(-0.9 - 0.6 * dig, 0, 0); c.arms[0].rotation.set(-0.9 - 0.6 * dig, 0, 0.3); c.neck.rotation.x = 0.3; c.root.rotation.x = 0.25 + 0.12 * dig; c.expr = t > T.zwang ? "fear" : "squint"; c.closed = 0.3; });
  }
  if (set === "mem") { const d = at(DU, MEMC.x + 2.3, 0, MEMC.z + 1.4, -2.2); d.neck.rotation.x = 0.35; d.closed = 0.6; d.expr = "neutral"; d.arms.forEach((a, i) => a.rotation.set(-0.15, 0, i ? 0.15 : -0.15)); }
  ALL.forEach((c) => { c.blob.visible = c.root.visible; c.blob.position.set(c.root.position.x, 0.006 + (set === "map" ? 0.03 : 0), c.root.position.z); c.blob.scale.setScalar(c.sc * 1.3); if (c.root.visible) faceUpdate(c, t); });
}
// ---------- Effekte ----------
function fx(t) {
  const k = segAt(t), set = SET(k), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  // Grill-Rauch
  SMOKE.forEach((s, i) => { const u = ((t * 0.35 + i / SMOKE.length) % 1); s.position.set(GRILL.x + Math.sin(t + i) * 0.2 * u, 1.2 + u * 2.4, GRILL.z + Math.cos(t * 0.7 + i) * 0.2 * u); s.scale.setScalar(0.3 + u * 1.2); s.material.opacity = 0.35 * Math.sin(u * PI); });
  WURST.forEach((w, i) => (w.rotation.x = Math.floor(t * 0.5 + i) * 1.6));
  // Karte: Linien
  mapDraw({ hb: k >= 13 ? Math.round(smooth(T.hamburg, T.basel + 0.4, t) * 30) / 30 : 0, kb: k >= 18 ? 1 : 0, avus: k >= 13 ? 1 : 0, year: k === 4 ? "" : k === 13 ? "1926" : k === 14 ? "1932" : k === 18 ? "1933" : k === 20 ? "" : "" });
  PINS["Köln"].visible = PINS["Bonn"].visible = k >= 18 || (k === 4 && t > T.gleich); PINS.Hamburg.visible = PINS.Frankfurt.visible = PINS.Basel.visible = k >= 13; PINS.Berlin.visible = k >= 13;
  Object.values(PINS).forEach((p, i) => (p.children[0].position.y = 0.9 + Math.sin(t * 3 + i) * 0.06));
  // Schuldenberg
  { const n = k === 9 ? Math.floor(smooth(T.pump - 0.2, T.s10 - 0.3, t) * 360) : 0; BILLP.forEach(([p, r], i) => { const s = i < n ? 1 : 0; m4.compose(p, q.setFromAxisAngle(V(0, 1, 0), r), V(s, s, s)); BILLS.setMatrixAt(i, m4); }); BILLS.instanceMatrix.needsUpdate = true; PUMP.visible = k === 9 && t > T.pump; }
  TRUCKS.forEach((g, i) => { const z = STC.z + 30 - (t - T.aufr + 1) * 6 - i * 7; g.position.set(STC.x + 1.9, 0, z); g.rotation.y = PI; g.visible = k === 9 && z < STC.z + 32 && z > STC.z - 30; g.userData.wheels.forEach((w) => (w.rotation.x = -t * 10)); });
  // Auto: Drehbühne, Puff, Militärwagen, Münzen
  { const spin = t * 0.4; const gone = smooth(T.kein, T.kein + 0.35, t) * (k === 11 ? 1 : 0); VCAR.rotation.y = spin; VCAR.scale.setScalar(1 - gone + 1e-3); VCAR.visible = gone < 1;
    const jin = k === 11 ? ease.out(smooth(T.kein + 0.3, T.kein + 0.8, t)) : 0; JEEP.rotation.y = spin; JEEP.scale.setScalar(jin * 1.0 + 1e-3); JEEP.visible = jin > 0;
    POOF.forEach((p, i) => { const u = clamp((t - T.kein) / 0.9); const on = k === 11 && u > 0 && u < 1; const a = i / POOF.length * 6.28; p.position.set(CARC.x + Math.cos(a) * (0.5 + u * 2.5), 0.8 + Math.sin(i * 3.1) * 0.5 + u * 0.6, CARC.z + Math.sin(a) * (0.5 + u * 2.5)); p.scale.setScalar(1.2 + u * 1.5); p.material.opacity = on ? 0.8 * (1 - u) : 0; });
    COINP.forEach(([p, r, ph], i) => { const lost = k === 11 ? clamp((t - T.weg + 0.2) * 1.4 - (1 - i / 300)) : 0; const pp = p.clone(); pp.y += lost * 6; pp.x += Math.sin(ph) * lost * 2; const s = lost < 1 ? 1 : 0; m4.compose(pp, q.setFromEuler(new THREE.Euler(r + lost * 6, ph, 0)), V(s, s, s)); COINS.setMatrixAt(i, m4); }); COINS.instanceMatrix.needsUpdate = true; }
  // Autobahn: Rennwagen (AVUS), Band, Verkehr, Schilder
  { const u = (t - T.s12) / (T.s13 - T.s12); RACE.position.set(RDC.x + 4.75, 0, RDC.z - 175 + u * 120); RACE.visible = k === 12; RACE.userData.wheels.forEach((w) => (w.rotation.x = t * 30));
    const cut = t > T.konrad + 0.95 && (k === 16 || k === 17) ? smooth(T.konrad + 0.95, T.konrad + 1.5, t) : k === 17 ? 1 : 0; RIB[0].rotation.z = -1.3 * cut; RIB[1].rotation.z = 1.3 * cut;
    TRAFFIC.forEach((g, i) => { const go = k === 16 ? Math.max(0, t - T.konrad - 1.6) : k === 17 ? t - T.s17 + 4 : -1; const z = RDC.z - 12 - i * 9 + Math.max(0, go) * 9; g.position.set(RDC.x + (i % 2 ? 3.0 : 6.5), 0, z); g.visible = (k === 15 || k === 16 || k === 17) && z < RDC.z + 60; g.userData.wheels.forEach((w) => (w.rotation.x = go > 0 ? t * 12 : 0)); });
    const sw = k > 17 || (k === 17 && t > T.landstr); SIGNA.visible = !sw; SIGNL.visible = sw; }
  // Kerzen flackern
  if (set === "mem") { CANDP.forEach(([p, h, ph], i) => { const f = 0.035 + 0.01 * Math.sin(t * 13 + ph) + 0.006 * Math.sin(t * 31 + ph * 2); m4.compose(V(p.x, h + 0.05, p.z), q.identity(), V(f * 0.7, f * 1.6, f * 0.7)); FLAME.setMatrixAt(i, m4); }); FLAME.instanceMatrix.needsUpdate = true; }
}
// =====================================================================
// Shots
// =====================================================================
const S = []; const shot = (s, e, f) => S.push({ s, e, f });
const LK = (x, y, z) => V(x, y, z);
function orbit(lt, d, c, az0, az1, D0, D1, el = 0.3, fov = 50) { const u = ease.io(clamp(lt / d)), a = lerp(az0, az1, u), D = lerp(D0, D1, ease.out(clamp(lt / d)));
  camera.position.set(c.x + Math.sin(a) * D * Math.cos(el), c.y + Math.sin(el) * D, c.z + Math.cos(a) * D * Math.cos(el)); camera.up.set(0, 1, 0); camera.lookAt(c); camera.fov = fov; camera.updateProjectionMatrix(); }
const sg = (k, t, t0, ny = 0.62, f = 0.6) => { if (t > t0) camSign(SIGNS[k], 0, ny, f, (t - t0) / 0.3); };
const ONC = () => LK(GRILL.x, 1.05, GRILL.z + 0.85), DUG = () => LK(TABLE.x + 0.2, 0.95, TABLE.z + 0.95), TBL = () => LK(TABLE.x, 0.9, TABLE.z);
const MDU = () => LK(MAPC.x + 7.5, 0.8, MAPC.z + 5);
// 0) Hook: Sturzflug von oben in den Garten auf den Onkel am Grill
shot(0, T.s1, (lt, t, d) => { camSpline(lt, d, [LK(-6, 9, -2), LK(-1.5, 4.5, 0.2), LK(1.2, 1.9, 0.6)], [TBL(), LK(1.8, 1.0, 2.2), ONC()], ease.io, 62, 50); hand(t, 0.006); });
// 1) Familienfeier: seitlicher Dolly an der Tafel vorbei
shot(T.s1, T.s2, (lt, t, d) => { if (t < T.grill) camSpline(t - T.s1, T.grill - T.s1, [LK(-4.2, 1.8, -1.2), LK(-3.2, 1.6, -1.4)], [TBL()], ease.sine, 50, 46); else orbit(t - T.grill, T.s2 - T.grill, ONC(), PI + 0.9, PI + 0.65, 4.4, 4.0, 0.2, 50); });
// 2) Du (vorne) rollst die Augen, der Onkel im Hintergrund
shot(T.s2, T.s3, (lt, t, d) => camSpline(lt, d, [LK(TABLE.x + 0.9, 2.5, TABLE.z - 1.5), LK(TABLE.x + 0.6, 2.35, TABLE.z - 1.2)], [LK(TABLE.x + 0.3, 1.0, TABLE.z + 1.3)], ease.sine, 50, 46));
// 3) Frage-Banner: Kamera steigt hoch über den Garten
shot(T.s3, T.s4, (lt, t, d) => camSpline(lt, d, [LK(3.5, 2.0, 5.5), LK(2.5, 6.5, 6.5)], [ONC(), TBL()], ease.io, 50, 60));
// 4) Faktencheck: über die Karte, du läufst drauf; „gleich“ → Push auf Köln
shot(T.s4, T.s5, (lt, t, d) => { if (t < T.gleich) camSpline(t - T.s4, T.gleich - T.s4, [LK(MAPC.x + 4, 9, MAPC.z + 15), LK(MAPC.x + 8.5, 3.0, MAPC.z + 10.5)], [LK(MAPC.x, 0, MAPC.z), MDU()], ease.io, 56, 50);
  else camSpline(t - T.gleich, T.s5 - T.gleich, [LK(MAPC.x - 3.5, 4.0, MAPC.z + 4.5), LK(MAPC.x - 4.6, 2.6, MAPC.z + 2.6)], [GEO2(...CITY.Köln)], ease.out, 50, 40);
  sg("check", t, T.faktencheck, 0.66, 0.66); if (t > T.drei && t < T.gleich) { SIGNS.check.visible = false; sg("drei", t, T.drei, 0.66, 0.55); } if (t > T.gleich) { SIGNS.check.visible = SIGNS.drei.visible = false; sg("q", t, T.gleich + 0.3, 0.5, 0.25); } });
// 5) Mythos 1: Schlange vor dem Arbeitsamt, dann laufen alle los
shot(T.s5, T.s6, (lt, t, d) => { camSpline(lt, d, [LK(STC.x - 1.5, 3.0, STC.z + 16), LK(STC.x - 1.8, 2.0, STC.z + 9)], [LK(STC.x - 5.4, 1.0, STC.z + 4), LK(STC.x - 5, 1.0, STC.z + 3)], ease.sine, 50, 52);
  sg("m1", t, T.myth1, 0.66, 0.62); if (t > T.sechs) { SIGNS.m1.visible = false; sg("sechs", t, T.sechs, 0.66, 0.62); } if (t > T.j1938) { SIGNS.sechs.visible = false; sg("y38", t, T.j1938, 0.66, 0.6); } });
// 6) Punkt für den Onkel? – Jubel, dann „Warte“ (Ruck)
shot(T.s6, T.s7, (lt, t, d) => { orbit(lt, d, ONC(), PI - 0.95, PI - 0.7, 4.4, 4.0, 0.22, 50); sg("punkt", t, T.punkt, 0.66, 0.5); if (t > T.warte) { SIGNS.punkt.visible = false; sg("warte", t, T.warte, 0.62, 0.55); if (t < T.warte + 0.25) shakeCam(t, 0.03); } });
// 7) Weltwirtschaft: Straße hoch, Leute gehen zur Arbeit
shot(T.s7, T.s8, (lt, t, d) => { camSpline(lt, d, [LK(STC.x + 2.5, 1.6, STC.z + 4), LK(STC.x + 1.5, 2.6, STC.z + 12)], [LK(STC.x - 1, 1.2, STC.z + 14), LK(STC.x, 1.4, STC.z + 22)], ease.sine, 54, 50); sg("welt", t, T.welt, 0.66, 0.6); if (t > T.programme) { SIGNS.welt.visible = false; sg("prog", t, T.programme, 0.66, 0.66); } });
// 8) Frauen raus, Statistik, Wehrpflicht: Arbeitsamt-Tür, dann marschierende Soldaten
shot(T.s8, T.s9, (lt, t, d) => { if (t < T.wehr) camSpline(t - T.s8, T.wehr - T.s8, [LK(STC.x - 1.2, 1.6, STC.z + 3.5), LK(STC.x - 1.8, 1.5, STC.z + 5)], [LK(STC.x - 5.5, 1.1, STC.z - 0.5), LK(STC.x - 3.8, 1.0, STC.z + 3)], ease.sine, 50, 50);
  else camSpline(t - T.wehr, T.s9 - T.wehr, [LK(STC.x + 3.2, 0.5, STC.z - 4), LK(STC.x + 3.4, 0.6, STC.z - 1)], [LK(STC.x, 1.4, STC.z - 12)], ease.sine, 46, 50);
  sg("frauen", t, T.frauen, 0.66, 0.55); if (t > T.juden) { SIGNS.frauen.visible = false; sg("statistik", t, T.juden, 0.66, 0.6); } if (t > T.wehr) { SIGNS.statistik.visible = false; sg("wehr", t, T.wehr + 0.1, 0.66, 0.55); } });
// 9) Auf Pump: Schuldenberg wächst, Militär-Lkw rollen vorbei
shot(T.s9, T.s10, (lt, t, d) => orbit(lt, d, LK(STC.x + 1.2, 2.2, STC.z - 16), 0.6, 1.1, 11, 9.5, 0.2, 52));
// 10) Mythos 2: Auto auf der Drehbühne, Sparer drum herum
shot(T.s10, T.s11, (lt, t, d) => { camSpline(lt, d, [LK(CARC.x + 7, 3.2, CARC.z + 9), LK(CARC.x + 2, 2.2, CARC.z + 8.5)], [LK(CARC.x, 0.9, CARC.z)], ease.io, 50, 48); sg("m2", t, T.myth2, 0.66, 0.62); if (t > T.marke - 0.6) { SIGNS.m2.visible = false; sg("sparer", t, T.marke - 0.6, 0.66, 0.6); if (t > T.marke + 0.4) { SIGNS.sparer.visible = false; sg("karte", t, T.marke + 0.4, 0.4, 0.42); } } });
// 11) Kein einziges: Puff → Militärwagen, Münzen fliegen weg
shot(T.s11, T.s12, (lt, t, d) => { orbit(lt, d, LK(CARC.x + 1, 1.0, CARC.z + 0.5), -0.5, 0.15, 8.5, 8.0, 0.22, 50); if (IN(T.kein, T.kein + 0.3, t)) shakeCam(t, 0.03); sg("null", t, T.kein + 0.2, 0.66, 0.5); if (t > T.weg) { SIGNS.null.visible = false; sg("weg", t, T.weg, 0.66, 0.5); } });
// 12) Mythos 3: AVUS 1921 – Rennwagen rast unter dem Bogen durch
shot(T.s12, T.s13, (lt, t, d) => { const z = RDC.z - 175 + ((t - T.s12) / (T.s13 - T.s12)) * 120; camSpline(lt, d, [LK(RDC.x + 11, 1.4, RDC.z - 112), LK(RDC.x + 10, 2.0, RDC.z - 104)], [LK(RDC.x + 4.75, 1.4, Math.min(z, RDC.z - 106))], ease.lin, 50, 52); sg("m3", t, T.myth3, 0.66, 0.68); if (t > T.avus) SIGNS.m3.visible = false; });
// 13) 1926: Linie Hamburg → Basel wächst, du zeigst darauf
shot(T.s13, T.s14, (lt, t, d) => { camSpline(lt, d, [LK(MAPC.x + 7, 6.5, MAPC.z - 12), LK(MAPC.x + 7, 8, MAPC.z + 9)], [GEO2(...CITY.Hamburg), GEO2(...CITY.Basel)], ease.io, 54, 56); sg("y1926", t, T.verein, 0.66, 0.4); });
// 14) Hitlers Partei: dagegen (Stempel)
shot(T.s14, T.s15, (lt, t, d) => { orbit(lt, d, MDU(), -0.7, -1.1, 4.4, 3.8, 0.35, 50); sg("dagegen", t, T.dagegen, 0.62, 0.62); if (IN(T.dagegen, T.dagegen + 0.25, t)) shakeCam(t, 0.02); });
// 15) 1932: Eröffnung – Totale über die Autobahn, Band + Menge von hinten
shot(T.s15, T.s16, (lt, t, d) => { camSpline(lt, d, [LK(RDC.x - 14, 11, RDC.z - 26), LK(RDC.x - 6, 5, RDC.z - 11)], [LK(RDC.x + 4.75, 1, RDC.z + 10), LK(RDC.x + 4.75, 1.2, RDC.z)], ease.io, 54, 50); sg("y1932", t, T.j1932, 0.66, 0.4); });
// 16) Enthüllung: Orbit nach vorne auf Konrad Adenauer, Band wird durchgeschnitten
shot(T.s16, T.s17, (lt, t, d) => { orbit(lt, d, LK(RDC.x + 4.75, 1.15, RDC.z - 0.75), 1.1, 0.12, 4.6, 3.6, 0.15, 48); if (t > T.konrad) sg("aden", t, T.konrad + 0.2, 0.68, 0.62); if (t > T.macht - 0.6) { SIGNS.aden.visible = false; sg("vorher", t, T.macht - 0.6, 0.68, 0.62); } });
// 17) Dreist: Schild AUTOBAHN → LANDSTRASSE
shot(T.s17, T.s18, (lt, t, d) => { camSpline(lt, d, [LK(RDC.x + 8.6, 2.0, RDC.z - 18), LK(RDC.x + 8.9, 2.4, RDC.z - 12)], [LK(RDC.x + 10.0, 3.0, RDC.z + 6)], ease.out, 50, 46); sg("dreist", t, T.dreist, 0.7, 0.5); if (t > T.landstr) { SIGNS.dreist.visible = false; if (t < T.landstr + 0.25) shakeCam(t, 0.025); } });
// 18) Alte Pläne als eigene Idee: Karte von oben, Stempel GEKLAUT
shot(T.s18, T.s19, (lt, t, d) => { orbit(lt, d, LK(MAPC.x - 1, 0, MAPC.z), 0.2, -0.3, 19, 17, 1.2, 50); sg("geklaut", t, T.plaene, 0.62, 0.62); if (IN(T.plaene, T.plaene + 0.25, t)) shakeCam(t, 0.03); });
// 19) Baustelle: Arbeiter schuften, es wird dunkler
shot(T.s19, T.s20, (lt, t, d) => { camSpline(lt, d, [LK(RDC.x - 4, 2.2, RDC.z + 66), LK(RDC.x - 3, 1.7, RDC.z + 74)], [LK(RDC.x + 1, 1.0, RDC.z + 74), LK(RDC.x + 1, 1.0, RDC.z + 84)], ease.sine, 52, 50); sg("lohn", t, T.lohn, 0.66, 0.55); if (t > T.zwang) { SIGNS.lohn.visible = false; sg("zwang", t, T.zwang, 0.66, 0.6); } });
// 20) Fazit: Karte, Stempel MYTHOS ✗ → PROPAGANDA
shot(T.s20, T.s21, (lt, t, d) => { orbit(lt, d, MDU(), -1.3, -0.6, 4.6, 4.0, 0.3, 50); sg("mythos", t, T.erfunden, 0.66, 0.6); if (t > T.propaganda) { SIGNS.mythos.visible = false; sg("propa", t, T.propaganda, 0.66, 0.66); if (t < T.propaganda + 0.25) shakeCam(t, 0.02); } });
// 21) Gedenken: Kerzenmeer, Kamera steigt langsam
shot(T.s21, T.s22, (lt, t, d) => { camSpline(lt, d, [LK(MEMC.x + 1.6, 1.5, MEMC.z + 8.5), LK(MEMC.x + 1.0, 4.5, MEMC.z + 11)], [LK(MEMC.x + 0.9, 0.9, MEMC.z + 1), LK(MEMC.x + 0.6, 0.3, MEMC.z - 2)], ease.sine, 48, 56); sg("sechzig", t, T.sechzig, 0.68, 0.62); if (t > T.juden21 - 0.3) { SIGNS.sechzig.visible = false; sg("juden", t, T.juden21 - 0.3, 0.68, 0.68); } });
// 22) Kommentarfrage: zurück am Tisch, du schaust in die Kamera
shot(T.s22, T.s23, (lt, t, d) => camSpline(lt, d, [LK(TABLE.x - 0.6, 2.9, TABLE.z - 1.6), LK(TABLE.x - 0.2, 2.8, TABLE.z - 1.4)], [LK(TABLE.x + 0.2, 0.95, TABLE.z + 1.2)], ease.sine, 50, 46));
// 23) Loop: der Onkel holt wieder Luft – du greifst dir an die Stirn
shot(T.s23, T.s24, (lt, t, d) => camSpline(lt, d, [LK(3.9, 1.9, -1.9), LK(3.4, 1.8, -1.5)], [LK(0.6, 1.0, 1.2)], ease.sine, 50, 46));
// 24) Outro: hoch über den Garten
shot(T.s24, T.ende + 1, (lt, t, d) => camSpline(lt, d, [LK(-2, 2.2, -3.5), LK(-4, 7, -4.5)], [TBL(), LK(0.5, 0.5, 2)], ease.io, 52, 60));
// =====================================================================
// Rendern
// =====================================================================
const ENVS = { garden: { bg: "#8fc4ee", fog: "#efe0c8", fd: 0.012, sun: 3.4, sunC: "#ffd8a0", hemi: 0.5, sat: 1.1, warm: 0.12, vig: 0.38, exp: 1.0, r: 9 },
  map: { bg: "#1a1410", fog: "#1a1410", fd: 0.02, sun: 1.8, sunC: "#ffe0b0", hemi: 0.35, sat: 0.95, warm: 0.12, vig: 0.6, exp: 1.0, r: 14 },
  street: { bg: "#d8ccb4", fog: "#d0c4ac", fd: 0.02, sun: 2.8, sunC: "#ffe6c0", hemi: 0.55, sat: 0.5, warm: 0.32, vig: 0.55, exp: 1.0, r: 18 },
  car: { bg: "#141016", fog: "#141016", fd: 0.03, sun: 0.4, sunC: "#ffe6c0", hemi: 0.35, sat: 0.62, warm: 0.25, vig: 0.6, exp: 1.0, r: 9 },
  road: { bg: "#b8d0e8", fog: "#dde4ea", fd: 0.006, sun: 3.2, sunC: "#ffe6c0", hemi: 0.55, sat: 0.62, warm: 0.28, vig: 0.45, exp: 1.0, r: 16 },
  mem: { bg: "#04050a", fog: "#04050a", fd: 0.035, sun: 0, sunC: "#ffffff", hemi: 0.06, sat: 0.8, warm: 0.05, vig: 0.6, exp: 1.0, r: 10 } };
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s; const k = segAt(t), set = SET(k), E = ENVS[set];
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = E.sat; g.warm.value = E.warm; g.dark.value = 0; g.heat.value = 0; g.vig.value = E.vig; g.grain.value = set === "street" || set === "car" || set === "road" ? 0.028 : 0.012;
  Object.values(SIGNS).forEach((x) => (x.visible = false));
  cast(t); fx(t);
  ZONE.background.set(E.bg); ZONE.fog.color.set(E.fog); ZONE.fog.density = E.fd;
  const c = SC[set]; let sc = c; if (set === "road") sc = V(RDC.x + 4, 0, k === 12 ? RDC.z - 110 : k === 19 ? RDC.z + 78 : RDC.z); if (set === "street") sc = V(STC.x, 0, k === 9 ? STC.z - 12 : STC.z + 4); if (set === "map") sc = V(MAPC.x - 2, 0, MAPC.z);
  sunAt(sc.x, sc.y, sc.z, E.r); sun.intensity = E.sun; sun.color.set(E.sunC); hemi.intensity = E.hemi; rim.intensity = set === "mem" ? 0.2 : 1.4; grillL.intensity = set === "garden" ? 2.5 : 0; memL.forEach((l, i) => (l.intensity = set === "mem" ? 7 + Math.sin(t * 9 + i * 2) * 0.8 : 0));
  if (k === 19) { const z = smooth(T.zwang - 0.5, T.zwang + 0.8, t); sun.intensity = lerp(1.6, 0.7, z); g.sat.value = lerp(0.45, 0.25, z); g.dark.value = 0.2 * z; ZONE.background.set("#9aa0a8"); ZONE.fog.color.set("#a8acb0"); ZONE.fog.density = 0.014; }
  if (k === 6 && t > T.warte) { g.sat.value = 0.25; g.vig.value = 0.6; }
  s.f(lt, t, d);
  { const w = 1 - ease.out(clamp(lt / 0.45)); camera.fov += w * 10; camera.rotateZ(Math.sin(t * 0.7) * 0.01 + w * 0.03 * (S.indexOf(s) % 2 ? 1 : -1)); camera.updateProjectionMatrix(); }
  if (window.CAMOVR) { const o = window.CAMOVR; camera.position.set(...o.p); camera.up.set(0, 1, 0); camera.lookAt(...o.l); camera.fov = o.f || 50; camera.updateProjectionMatrix(); }
  camFill.intensity = set === "mem" ? 0.3 : set === "garden" ? 0.8 : 1.0; camFill.position.copy(camera.position).add(V(0, 0.4, 0));
  for (const m of [T.warte, T.dagegen, T.landstr, T.plaene, T.propaganda]) if (IN(m, m + 0.25, t)) { g.flash.value = 0.45 * (1 - (t - m) / 0.25); g.flashCol.value.set("#ff6060"); g.rgb.value = 0.5 * (1 - (t - m) / 0.25); }
  if (IN(T.kein, T.kein + 0.25, t)) { g.flash.value = 0.6 * (1 - (t - T.kein) / 0.25); g.flashCol.value.set("#ffffff"); }
  if (IN(T.konrad, T.konrad + 0.3, t)) { g.flash.value = 0.5 * (1 - (t - T.konrad) / 0.3); g.flashCol.value.set("#fff6d8"); }
  camera.near = 0.03; camera.far = 600; camera.updateProjectionMatrix();
  bloom.strength = set === "mem" ? 0.8 : 0.3; bloom.threshold = set === "mem" ? 0.6 : 0.9; renderer.toneMappingExposure = E.exp;
  rpass.scene = ZONE; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(ZONE, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
